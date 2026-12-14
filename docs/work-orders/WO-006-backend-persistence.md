# WO-006: Back end, persistence, server images, autosave

## Governing instructions
- Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md` §4.3, §5, §7 (design only).
- Verify live state; report differences.

## Current verified state
- WO-001 to WO-005 merged (UI complete for editing; server has only health/version).

## Goal
Images and annotations are stored on the server; the app can open images from the server, autosave edits with a visible status, and survive a server restart without losing edits.

## Scope
1. **Server (Fastify + better-sqlite3):** tables `projects`, `label_classes`, `images`, `annotations`, `schema_migrations` per `docs/ARCHITECTURE.md` §5.2; a tiny migration runner (forward-only, numbered SQL files, applied at start); repository interface so storage can change later; content-addressed image files under a configurable data directory.
2. **Endpoints** (`/api/v1`, bodies validated with `core` zod schemas, errors as `application/problem+json`):
   - `POST/GET /projects`, `GET /projects/:id` (with classes), `PUT /projects/:id/classes`
   - `POST /projects/:id/images` (multipart; verify magic bytes PNG/JPEG/WebP; read dimensions; size limit configurable; sha256), `GET /projects/:id/images`, `GET /images/:id/file` (immutable cache headers), `PATCH /images/:id` (status)
   - `GET /images/:id/annotations` → `{revision, doc}` (empty document if none), `PUT /images/:id/annotations` with `If-Match: <revision>`; `409` on mismatch; `updated_by` taken from an `X-Annotator` header (free text, length-limited).
3. **Web:** simple project/image list (upload button, list, click to open); open from server loads image + annotations + classes; **autosave** (about 1 s debounce, whole document, If-Match), status indicator (saved / saving / offline-retrying / conflict), retry with exponential backoff and jitter on network errors and 502/503, in-memory only (no IndexedDB in the prototype), `beforeunload` warning while unsaved; on 409 show a calm message offering "reload from server" (discarding local) or "keep editing, save as copy" (creates a duplicate image record sharing the file); annotator name field stored in `localStorage`.
4. Graceful shutdown: on SIGTERM stop accepting connections, finish in-flight requests (30 s), close DB.
5. Dev experience: `pnpm dev` runs both; `pnpm start` serves the built web assets from the server (single process) for the demo.

## Non-goals
- No authentication, no blue/green, no Docker, no backups, no PostgreSQL, no IndexedDB queue, no real-time updates.

## Required behaviour
- A stale `If-Match` never overwrites newer data. Invalid documents are rejected by schema validation with a problem+json error and do not corrupt stored data.
- Uploading a non-image or oversized file is rejected before it is stored. File names are never used as paths.
- Killing and restarting the server while the editor is open: the status shows offline-retrying, then saved, and no edits are lost (the latest document is sent after recovery).

## Tests required
- Server integration tests on a temporary database and data directory: CRUD, upload validation (valid PNG/JPEG/WebP, wrong magic bytes, oversized), revision conflict 409, schema rejection, migration runner idempotence.
- Web unit tests for the autosave state machine with fake timers and a fake API (success, failure then recovery, conflict).
- Playwright e2e: upload, reload, open from server, edit, reload and confirm persistence; simulate server restart mid-edit if feasible, otherwise report "not run" with reason.

## Local setup allowed
Native build tooling for better-sqlite3 and any dev tooling inside the VM; document in README.

## Documentation
README: API overview, data directory, backup note (copy the SQLite file and image directory while stopped; automated backup not built), limitations.

## Workflow
Branch `wo-006-backend`; PR; do not merge. The server half may be delivered first as its own PR if the size budget requires; say so in the report.

## Final report
`docs/templates/AGENT_REPORT.md`.
