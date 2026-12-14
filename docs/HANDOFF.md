# Project Handoff

Snapshot for the next strategic session. **Not authoritative: verify the live repository first.**
Last updated: 2026-12-14

## Current truth
- Main branch: constitution and docs at the repo root, plus the WO-001 scaffold (`packages/core`, `apps/web`, `apps/server`).
- Open PRs: WO-001b (CI + repo layout housekeeping) in review. Merged PRs: #1 (docs), #2 (WO-001).
- CI: GitHub Actions running install/typecheck/lint/test/build on pull requests and on push to main (landed by WO-001b). Branch protection NOT enabled yet - the human enables it after the first green CI run.

## Product goal
- annotool: browser image annotation tool for CV projects (see `docs/PRODUCT_SPEC.md`).
- Current milestone: 2-day functional prototype (`docs/PROTOTYPE.md`).
- Human lead: domain expert / owner; works through the strategic AI. Decisions at gates: merge, scope cuts, release language.

## Decisions taken (assumptions pending human confirmation)
- TypeScript monorepo; React + Vite UI chrome; custom Canvas 2D renderer; Zustand + immer; zod; Fastify; SQLite (better-sqlite3).
- Annotation document: one versioned JSON per image; group/region tree; coordinates in image pixels.
- No auth in prototype; annotator name is free text.
- Blue/green deploy, IndexedDB queue, backups: designed in `ARCHITECTURE.md`, postponed.

## Implemented
- WO-001 (merged, PR #2): pnpm monorepo scaffold (strict TypeScript, ESLint + Prettier); core v1 annotation-document schemas (Group|Region, 6 shape kinds, LabelClass) with deterministic serialization, injectable UUIDv7 ids and a schema-version migration hook; server `GET /healthz` + `GET /api/v1/version` with env config and graceful shutdown; web app shell showing the server build via dev proxy, with an English i18n helper (missing-key test); 43 unit tests; README with prototype status.
- WO-001b (in review): CI workflow on pull requests and push to main (Node 24, pnpm 12.29.0); constitution + docs moved from `annotool-oap-docs/annotool/` to the repo root; HANDOFF/ROADMAP updated; stray test `.txt` files removed.

## Missing
- Everything in `docs/PROTOTYPE.md` "In scope".

## Non-negotiable rules
- See `AGENTS.md`. Highlights: skipped ≠ passed; no secrets; one work order per PR; executor never merges; protected docs changed only by human; prototype language only.

## Open questions for the human
1. Which executor and platform (Codex CLI or Claude Code; WSL2, Hyper-V or other VM)?
2. Product name (annotool is a placeholder).
3. Real image sizes and formats (decides when tiling becomes necessary).
4. Export formats needed beyond native JSON and COCO.
5. Authentication for the first real users.

## Next recommended task
- Human: enable branch protection on `main` requiring the CI check (once WO-001b's CI is green), then merge WO-001b.
- Then run WO-002 (viewer: viewport, renderer, local image, pan/zoom, Playwright smoke).

## Do not do next
- Do not start WO-004+ before WO-001 is merged. Do not add accounts, review workflow or model assistance.
