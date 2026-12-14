# WO-001: Monorepo scaffold, core schemas, i18n helper, CI

You are working in repository `annotool`.

## Governing instructions
- Read `AGENTS.md` first, then `docs/HANDOFF.md`, `docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md`.
- If the live repository differs from "Current verified state", report the difference.

## Current verified state
- `main` contains documentation only. No code, no CI, no `package.json`.

## Goal
A working empty shell: `pnpm install && pnpm dev` starts a web page and an API health endpoint; the annotation document schema exists in `core` with tests; CI runs the checks.

## Scope
1. pnpm workspace: `packages/core`, `apps/web` (Vite + React + TS), `apps/server` (Fastify + TS). TypeScript strict, shared base tsconfig, ESLint (typescript-eslint) + Prettier.
2. Root scripts exactly as in `AGENTS.md` (`dev`, `typecheck`, `lint`, `test`, `e2e` (placeholder that exits 0 with a clear "no e2e yet" message), `build`).
3. `packages/core`: zod schemas for `AnnotationDocument` v1, `Node` (Group | Region), `Shape` (rect, circle, ellipse, polygon, polyline, point), `LabelClass`, per `docs/ARCHITECTURE.md` §6; exported TS types inferred from schemas; `parseDocument` / `serializeDocument`; `createEmptyDocument(imageId)`; ID generation behind an injectable `IdGenerator` (UUIDv7); a `schemaVersion` + migration hook (no-op for v1).
4. `apps/server`: Fastify app factory, `GET /healthz`, `GET /api/v1/version`; graceful shutdown on SIGTERM; config from environment with defaults; structured logger.
5. `apps/web`: page showing app name and server version fetched from `/api/v1/version` (dev proxy to server); i18n helper (`t(key)`) with an English dictionary and a test that fails on missing keys.
6. GitHub Actions workflow running install, typecheck, lint, test, build on pull requests.
7. `README.md` with install/run/test instructions and a "Prototype status" section.

## Non-goals
- No database, no upload, no canvas, no tools, no tree operations, no commands/undo.
- No Docker or deploy files. No authentication.

## Files to inspect
- `docs/ARCHITECTURE.md` §3 (layout), §5, §6 (schema sketch)

## Required behaviour
- Schemas reject: unknown shape kind, non-finite numbers, polygon with fewer than 3 points, ellipse/circle with non-positive radius, duplicate node IDs in one document, wrong `schemaVersion`.
- Document round-trips parse → serialize → parse to an equal value; serialization key order is deterministic.

## Tests required
- `core`: valid/invalid fixtures for every shape and the rejection rules above; round-trip; deterministic serialization; ID generator is injectable.
- `server`: `/healthz` and `/api/v1/version` via Fastify inject.
- `web`: i18n missing-key test.

## Local setup allowed
Install Node (LTS), pnpm, and any dev tooling inside the VM. Document commands in `README.md`. Do not ask the human to install anything.

## Documentation
`README.md` as above. Propose (do not make) changes to protected docs in the report.

## Workflow
Branch `wo-001-scaffold`, from `main`. Commit only related files. Push, open PR, do not merge.

## Final report
Use `docs/templates/AGENT_REPORT.md`.
