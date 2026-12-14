# Architecture

> **Prototype note (2026-12-14):** blue/green deployment (§7), the IndexedDB save queue (§4.3) and backups are designed here but postponed past the prototype; see `docs/PROTOTYPE.md`.

Status: Draft v0.1. Decisions below are recorded as lightweight ADRs; changing one requires a new ADR in `docs/adr/` and human approval.

## 1. Overview

```
Browser (SPA)                         Server (one host, Docker Compose)
┌──────────────────────────┐          ┌───────────────────────────────────────┐
│ React UI chrome          │  HTTPS   │ Caddy reverse proxy                   │
│  (palette, layer tree,   │ ───────► │   /            → static web assets    │
│   inspector, status)     │          │   /api/v1/*    → active API instance  │
│ Canvas renderer          │          │                                       │
│ Editor state + commands  │          │  api-blue ┐  (one active, one idle)   │
│ @annotool/core (pure TS) │          │  api-green┘  Fastify, stateless       │
│ IndexedDB save queue     │          │        │                              │
└──────────────────────────┘          │   SQLite (WAL) + image files on disk  │
                                      └───────────────────────────────────────┘
```

## 2. Technology choices

| Concern | Choice | Why |
|---|---|---|
| Language | **TypeScript (strict) everywhere** | One language for UI, core logic and API. Shared types and schemas. Agents work well in it. |
| Repo layout | **pnpm workspaces monorepo** | Clear package boundaries that agents can be restricted to. |
| UI chrome | **React 19 + Vite** | Mainstream, fast dev loop. UI chrome only, not the canvas. |
| Editor state | **Zustand + immer patches** | Small store. Immer patches give cheap undo/redo and a save diff. |
| Canvas | **Custom Canvas 2D renderer** behind a `Renderer` interface | Konva/SVG struggle with thousands of editable vertices; we need full control of hit testing, handles and pixel-exact zoom. The interface lets us swap in WebGL/PixiJS later. |
| Hit testing | **rbush** spatial index plus exact geometry tests | Keeps picking fast with thousands of regions. |
| Schemas | **zod** (generates TS types and JSON Schema) | One definition used by client, server and tests. |
| API | **Fastify** + zod type provider | Fast, schema-first, graceful shutdown support. |
| Database | **SQLite (WAL) via better-sqlite3 + Kysely**, behind a repository interface | Minimal ops for MVP. Repository interface and portable SQL keep a PostgreSQL move cheap. |
| Image storage | **Files on disk**, content-addressed (`sha256`) | Simple, dedup, easy to back up. Interface allows S3 later. |
| Tests | **Vitest** (unit, property tests with fast-check for geometry), **Playwright** (e2e) | Standard. |
| Lint/format | ESLint (typescript-eslint strict), Prettier | Enforced in CI and pre-commit. |
| Delivery | **Docker Compose + Caddy** | One-host deployment, automatic TLS, graceful config reload. |
| CI | GitHub Actions: typecheck, lint, unit, e2e, build | Merge gate for agents. |

Rejected: Next.js (SSR gives nothing for this app), Konva (see above), a heavyweight ORM, microservices, PostgreSQL in MVP (extra ops, not needed yet), Electron (browser delivery is a requirement).

## 3. Repository layout

```
annotool/
├─ AGENTS.md            # the constitution (CLAUDE.md points here)
├─ docs/                # spec, architecture, roadmap, adr/, tasks/
├─ packages/
│  ├─ core/             # PURE TS, no DOM, no I/O: schemas, node tree ops, geometry,
│  │                    #   commands, undo, export (COCO). Most logic and tests live here.
│  └─ ui-kit/           # (optional) shared React components
├─ apps/
│  ├─ web/              # React SPA: canvas renderer, tools, panels, API client, save queue
│  └─ server/           # Fastify API, repositories, migrations, export endpoints
├─ deploy/              # compose files, Caddyfile, deploy/rollback scripts
└─ e2e/                 # Playwright tests
```

**Dependency rule:** `core` depends on nothing in the repo. `web` and `server` may depend on `core`. `web` never imports from `server` and vice versa.

## 4. Front-end design

### 4.1 Layers inside `apps/web`
1. **Document layer** (`@annotool/core`): the node tree, commands (`CreateRegion`, `MoveNodes`, `Group`, `Ungroup`, `Reparent`, `SetClass`, …). Every change is a command that produces immer patches. Commands are pure and fully unit-tested.
2. **Editor state**: document, selection, active tool, active class, viewport, undo stack. View state (pan/zoom) is separate from the document and not undoable.
3. **Tools**: each tool is a state machine (`idle → drawing → committed`) consuming normalised pointer/keyboard events and emitting commands. Tools never touch the DOM.
4. **Renderer**: draws image, regions, selection handles and overlays from state. Redraws only dirty areas or on animation frame; image drawn from an `ImageBitmap`; the display adjustments (brightness, contrast, etc.) run as GPU-accelerated canvas filters or a shader, never altering stored pixels.
5. **UI chrome (React)**: palette, layer tree (virtualised), inspector, class manager, image queue, status bar, shortcut sheet.

### 4.2 Coordinates
Single canonical space: **image pixels, float64**, origin top-left. Screen↔image transforms live in one module; no other code does coordinate maths.

### 4.3 Saving and resilience
- Edits are batched (debounce about 1 s) into a save of the whole annotation document with `If-Match: <revision>`.
- Unsent saves are mirrored to **IndexedDB**, so reload, crash or backend outage loses nothing.
- Failed requests (network, 502/503 during deploy) retry with exponential backoff and jitter; the UI shows "offline, retrying", never an error dialog.
- `409 Conflict` opens a non-destructive resolve view (keep mine, take theirs, or save mine as a copy).
- Whole-document saves are acceptable at MVP scale (documents are tens to hundreds of KB). Patch-based saves are a later optimisation.

## 5. Back-end design

### 5.1 API (versioned `/api/v1`)
```
GET    /healthz                       readiness (DB reachable, version)
GET    /api/v1/version                {apiVersion, build}
GET    /api/v1/projects               list
POST   /api/v1/projects               create
GET    /api/v1/projects/:id           with label classes
PUT    /api/v1/projects/:id/classes   replace label classes
GET    /api/v1/projects/:id/images    paged list with status
POST   /api/v1/projects/:id/images    upload (multipart), validates it is an image
GET    /api/v1/images/:id/file        image bytes (immutable cache headers)
GET    /api/v1/images/:id/annotations {revision, doc}
PUT    /api/v1/images/:id/annotations body {doc}, header If-Match: revision → {revision}
PATCH  /api/v1/images/:id             status
GET    /api/v1/projects/:id/export?format=native|coco
```
Rules: all request/response bodies validated by zod schemas from `core`; errors use RFC 9457 problem+json; no endpoint is removed or changes meaning within `v1`. Additive changes only.

### 5.2 Database (MVP)
```
projects(id, name, created_at)
label_classes(id, project_id, name, color, hotkey, ordinal)
images(id, project_id, name, sha256, width, height, status, created_at)
annotations(image_id PK, revision, schema_version, doc_json, updated_at, updated_by)
schema_migrations(version, applied_at)
```
Annotations are stored as one JSON document per image. This is deliberately simple; the document schema is versioned (`schemaVersion`) and upgraded by pure migration functions in `core`. Relational decomposition of regions is a post-MVP option if querying across annotations is needed.
`updated_by` is a plain string (annotator name) in MVP, so adding real users later is not a schema break.

## 6. Annotation document schema v1 (sketch)

```ts
type Node = Group | Region;
interface Base { id: string; name: string; classId?: string;
                 attributes: Record<string, string | number | boolean>;
                 visible: boolean; locked: boolean; }
interface Group  extends Base { type: "group";  children: Node[]; }   // order = z-order, last on top
interface Region extends Base { type: "region"; shape: Shape; }
type Shape =
  | { kind: "rect";     x: number; y: number; w: number; h: number; rotation?: number }
  | { kind: "circle";   cx: number; cy: number; r: number }
  | { kind: "ellipse";  cx: number; cy: number; rx: number; ry: number; rotation?: number }
  | { kind: "polygon";  points: [number, number][] }
  | { kind: "polyline"; points: [number, number][] }
  | { kind: "point";    x: number; y: number };
interface AnnotationDocument { schemaVersion: 1; imageId: string; revision: number; root: Group; }
```
IDs are client-generated UUIDv7 (stable across saves, allows offline creation). The authoritative definition is the zod schema in `packages/core`.

## 7. Updating the back end without disruption

Goal: deploy a new API version while annotators keep working.

1. **Stateless API.** All state is in SQLite and files; no in-memory sessions. Any instance can serve any request.
2. **Blue/green on one host.** Compose runs `api-blue` and `api-green`; Caddy proxies to the active one with health checks. `deploy/deploy.sh`: build image → start the idle colour → apply migrations → wait for `/healthz` → switch upstream (graceful Caddy reload) → send SIGTERM to the old instance, which stops accepting connections, finishes in-flight requests (drain timeout 30 s) and exits.
3. **Expand/contract migrations.** A migration must be compatible with both the old and new API code (add columns/tables first; remove only in a later release). SQLite WAL mode lets both instances share the database file during the overlap.
4. **Compatibility window.** The API supports clients from the previous front-end build. Breaking change means a new `/api/v2`, never an edit of `/v1`.
5. **Client tolerance.** Retry/backoff and the IndexedDB queue (§4.3) absorb any residual blips.
6. **Front-end assets.** Built files have content hashes and `immutable` caching; `index.html` is `no-cache`. The app polls `/api/v1/version`; on a new front-end build it shows a non-blocking "update available" banner and reloads only when there are no unsaved changes and the user agrees.
7. **Rollback.** `deploy/rollback.sh` flips the upstream back to the previous colour; migrations are forward-only and backward-compatible, so rollback is safe.
8. **Backups.** Nightly SQLite online backup (`VACUUM INTO`) plus rsync of the image directory; restore procedure documented and tested.

Out of scope for MVP: multiple hosts and a load balancer. The design (stateless API, repository interface) does not prevent adding them.

## 8. Testing strategy

- `core`: unit and property-based tests (geometry, tree operations, undo/redo invertibility, export determinism). Target ≥80% coverage.
- `server`: integration tests against a temporary SQLite database, including conflict (409) and migration tests.
- `web`: component tests for panels; **Playwright e2e** for the critical paths (draw each shape, group/ungroup, undo, autosave, reload recovery, conflict, deploy-during-edit simulation by killing the API mid-session).
- Performance budget test: scripted scene with 2,000 regions must hold the frame budget in CI (tracked, fails on regression over 20%).

## 9. Security and privacy notes

HTTPS only; strict Content-Security-Policy; upload size limits and magic-byte verification of images; file names never used as paths; rate limiting on uploads; images may be sensitive (medical, industrial), so no third-party analytics and no external CDN assets at runtime.
