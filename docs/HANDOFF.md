# Project Handoff

Snapshot for the next strategic session. **Not authoritative: verify the live repository first.**
Last updated: 2026-12-14

## Current truth
- Main branch: documentation only, no code yet. Constitution and work orders written, none executed.
- Open PRs: none. Merged PRs: none. CI: not set up (WO-001 creates it).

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
- Nothing.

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
- Complete `docs/PREFLIGHT.md`, then run WO-001.

## Do not do next
- Do not start WO-004+ before WO-001 is merged. Do not add accounts, review workflow or model assistance.
