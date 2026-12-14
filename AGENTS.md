# AGENTS.md: Project Constitution

Binding rules for every coding agent in this repository (Codex CLI, Claude Code CLI or similar). `CLAUDE.md` imports this file; this is the single source of truth. Read it fully before every task. If a work order conflicts with this file, this file wins: stop and report the conflict.

## Mission

annotool is a professional, browser-based image annotation tool for computer vision projects. Domain experts annotate images with named, overlapping, hierarchically grouped regions (rectangle, circle/ellipse, polygon, polyline, point). It must be fast and ergonomic for long daily sessions, and must never lose an annotator's work.

**Current phase: functional prototype, 2 days.** Scope is `docs/PROTOTYPE.md`. Do not build beyond it. Do not describe the result as "production-ready", "stable" or "complete"; call it "prototype".

## Discovery summary

- **Domain problem:** humans (domain experts) produce annotation data for CV models; they need a precise vector-editor-like tool in the browser, with a small back end that stores images and annotations on our own server.
- **Product shape:** single-page web app + small stateless HTTP API + SQLite + image files on disk.
- **Architecture and stack:** `docs/ARCHITECTURE.md` (TypeScript everywhere, pnpm monorepo, React + Vite for UI chrome, custom Canvas 2D renderer, Zustand + immer, zod schemas, Fastify, SQLite via better-sqlite3).
- **Alternatives rejected:** Konva/SVG for the canvas (editing thousands of vertices), Next.js (no SSR need), PostgreSQL/microservices (ops cost, not needed now).
- **First release scope:** `docs/PROTOTYPE.md`. Full product intent: `docs/PRODUCT_SPEC.md`.
- **Explicit non-goals now:** user accounts, review workflow, real-time co-editing, model-assisted annotation, brush/mask, tiling, multi-host deployment, blue/green deployment (designed in the architecture, built after the prototype).

## Domain vocabulary

- **Region**: one annotated shape. **Group**: a named container of regions and/or groups (any depth). **Node**: group or region.
- **Label class**: name + colour + digit hotkey; assigned to nodes.
- **Annotation document**: the full node tree for one image, versioned (`schemaVersion`, `revision`).
- Children order is z-order (last = top). Regions may overlap freely.
- Coordinates are **image-pixel floats**, origin top-left.

## Architecture rules (non-negotiable)

1. `packages/core` is pure TypeScript: no DOM, no Node APIs, no I/O, no React. Dependency direction: `web → core`, `server → core`; `web` and `server` never import each other.
2. All data shapes that cross a boundary are zod schemas in `core`. Never hand-duplicate them.
3. Every document change is an undoable command in `core`. UI code never mutates the document directly.
4. All screen↔image coordinate conversion lives in one viewport module.
5. Tools are state machines consuming normalised events and emitting commands; they do not touch the DOM or canvas APIs.
6. Canvas APIs are used only inside the `Renderer` implementation.
7. The server is stateless; API under `/api/v1` is additive-only; DB changes are backward-compatible (expand/contract).
8. All user-visible strings go through the i18n helper once it exists (WO-001 creates it).
9. Do not add a framework, state library, UI kit or build tool that is not in `docs/ARCHITECTURE.md`.

## Security and secrets

- Never commit secrets, keys, tokens or real images. Use fake placeholders and synthetic test images.
- Validate all external input with zod; verify uploaded files by magic bytes; never build file paths from user input.
- No third-party network calls, telemetry or external CDN assets at runtime.
- Never print secrets in logs or test output. If a secret appears anywhere, stop and report.
- Fail closed: unsupported or unknown input is rejected with a clear error, not passed through.

## Forbidden actions

- Merging, pushing to `main`, force-pushing shared branches, or changing branch protection.
- Editing `AGENTS.md`, `CLAUDE.md`, `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/PROTOTYPE.md` or any work order other than yours. Propose changes in the report instead.
- Weakening, skipping or deleting a test to make a build pass. Lowering lint or coverage thresholds.
- Touching anything outside the repository, production systems, or `deploy/` unless the work order says so.
- Adding runtime dependencies beyond those named in `docs/ARCHITECTURE.md` without listing the justification (need, alternatives, size, licence) in the report and keeping the choice small and mainstream. Dev tooling (test, lint, build) may be added freely.
- Scope expansion: no neighbouring features, no broad refactors or renames, no reformatting of untouched files.

## Workflow

- One work order → one branch (`wo-NNN-short-slug`) from current `main` → one pull request. Do not merge.
- Commit only related files, with Conventional Commit messages.
- Before starting, verify the live repository matches the work order's "current verified state". If it differs, report the difference and continue only if safe.
- Prefer a thin working slice over a broad half-finished one. If time or size is running out, cut features in the order given in `docs/PROTOTYPE.md`; never cut tests for what you did build.
- PR size: aim for a coherent, reviewable change (about 600 changed lines or fewer, excluding lockfiles and generated files). If the order cannot fit, stop at the largest working slice and report what is left.

## Local setup (anti-pilot rule)

You run inside a disposable, hardened VM with no production secrets. **Install and configure whatever you need locally** (packages, browsers for Playwright, native libraries) and document the commands in the report and in `README.md` where they are durable project knowledge. Do not ask the human to run setup commands, install dependencies, or paste logs unless a safety boundary blocks you. If you are blocked by something only a human can decide, stop and report it as `BLOCKED` with options and a recommendation.

## Tests

- Commands (keep them working): `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm e2e`, `pnpm build`, `pnpm dev`.
- Geometry, commands and tree operations need unit tests; use property-based tests where an invariant exists (undo∘do = identity; group∘ungroup preserves order and geometry).
- Bug fixes include a regression test that fails without the fix.
- Tests must be deterministic (inject clocks and ID generators). Test data is synthetic.
- **A skipped test is not a passing test. A test that was not run is not evidence.** Report the exact command and result for each run. Never write "all tests pass" unless the full relevant suite literally ran and passed.
- Distinguish in reports: passed, failed, skipped, not run, blocked, out of scope.

## Documentation

- Keep `README.md` current: how to install, run, test, and what the prototype can and cannot do.
- If behaviour, API or commands change, update the relevant doc in the same PR (except protected docs; see Forbidden actions).
- State limitations honestly. Prototype means prototype.

## Final report (required, as the last message and in the PR description)

Use `docs/templates/AGENT_REPORT.md`. Mandatory content: branch, commit, PR URL (never invent one), summary, files changed, exact test commands and results, local tools installed, docs changed, deviations from the work order, skipped/not-run items, risks, safety confirmations, recommended follow-ups.

## Strategic layer (for context)

The human lead works through a strategic AI that writes work orders, reviews your report against evidence, and prepares decision briefs (`docs/templates/DECISION_BRIEF.md`). Your report is the interface: make it precise enough that the strategic layer can verify claims without reconstructing your work. Project continuity lives in the repository: `docs/HANDOFF.md`, `docs/work-orders/`, `docs/adr/`, `docs/LEARNINGS.md`. You do not carry memory between tasks; read them.
