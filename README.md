# Annotool

Browser-based image annotation tool for computer vision projects: named,
overlapping, hierarchically grouped regions (rectangle, circle/ellipse,
polygon, polyline, point) with a small back end that stores images and
annotations on our own server.

**Status: functional prototype — not a release.** The current scope is
`docs/PROTOTYPE.md`; the project constitution for agents is `AGENTS.md`.

## Requirements

- **Node.js LTS** (tested with Node 24)
- **pnpm 12** (activate with `corepack enable`)

## Install

```sh
pnpm install
```

On a fresh machine without pnpm (e.g. the disposable CI/agent VMs):

```sh
corepack enable
corepack prepare pnpm@12.29.0 --activate
```

## Run

```sh
pnpm dev
```

Starts both workspaces in parallel:

- API on `http://127.0.0.1:3000` — `GET /healthz`, `GET /api/v1/version`
- Web on `http://localhost:5173` (Vite dev server, proxies `/api` and `/healthz` to the API)

Server environment variables (defaults in parentheses):

| Variable    | Default     | Meaning                                |
| ----------- | ----------- | -------------------------------------- |
| `PORT`      | `3000`      | API port                               |
| `HOST`      | `127.0.0.1` | API bind host                          |
| `LOG_LEVEL` | `info`      | pino level (`fatal`…`silent`)          |
| `APP_BUILD` | `dev`       | Build id reported by `/api/v1/version` |

Production-like run (built server only):

```sh
pnpm build
pnpm --filter @annotool/server start
```

## Check and test

```sh
pnpm typecheck   # tsc --noEmit in every package
pnpm lint        # ESLint (typescript-eslint) over the whole repo
pnpm test        # Vitest unit tests (core, server, web)
pnpm build       # core (tsc), web (Vite), server (tsup bundle)
pnpm e2e         # placeholder: no e2e yet (Playwright arrives in WO-007), exits 0
```

## Repository layout

```
packages/core    PURE TypeScript: zod schemas for the annotation document,
                 parse/serialize, UUIDv7 id generation, API response schemas
apps/web         React SPA (UI chrome + future canvas); i18n helper (English)
apps/server      Fastify API: /healthz, /api/v1/version, graceful shutdown
scripts/         small helper scripts (e2e placeholder)
.github/         CI workflow
```

Dependency direction: `web → core`, `server → core`; `web` and `server`
never import each other; `core` has no DOM/Node/I-O dependencies.

## Prototype status

**Done (WO-001):** pnpm monorepo scaffold (strict TypeScript, shared base
tsconfig, ESLint + Prettier); zod schemas for the v1 annotation document
(`AnnotationDocument`, `Node` = Group | Region, all six `Shape` kinds,
`LabelClass`) with deterministic serialization, injectable UUIDv7 id
generation and a schema-version migration hook; Fastify app with
`/healthz`, `/api/v1/version`, env config and graceful shutdown; web page
showing the app name and the server version fetched through the dev proxy;
i18n helper (`t(key)`) with an English dictionary and a missing-key test;
GitHub Actions CI (install, typecheck, lint, test, build on pull requests).

**Not done yet (later work orders):** image viewer with pan/zoom (WO-002),
drawing/editing tools and undo/redo (WO-003/WO-004), groups and the layer
tree (WO-005), persistence and autosave (WO-006), export, e2e and demo
polish (WO-007). See `docs/PROTOTYPE.md` for the full scope and cut list.

## Known limitations (honest list)

- No canvas, no image loading, no tools, no undo/redo yet — the web page
  only shows the app name and server status.
- No database, no uploads, no authentication, no Docker/deploy yet.
- No e2e tests yet (unit tests only).
- UI is English only (by design for the prototype).
