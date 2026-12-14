# Roadmap: MVP

Status legend: `todo` · `ready` · `in-progress` · `in-review` · `done` · `blocked`
Owner of this file: orchestrator agent (status column only); scope changes need human approval.

Strategy: build the **front end as a vertical slice first** against an in-memory document and local image, then add the thin back end. The editor must be usable by an expert before persistence exists.

## M0: Foundation
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-001 | Monorepo scaffold: pnpm workspaces, TS strict, ESLint/Prettier, Vitest, CI workflow, scripts from AGENTS.md §12 | N-07 | todo |
| T-002 | `core`: zod schemas for AnnotationDocument v1 (§6 of architecture), ID generation, schema version/migration hook | §7 | todo |
| T-003 | i18n layer and central shortcut registry (with conflict check and cheat-sheet data) | N-08, F-16 | todo |

## M1: Canvas and viewport
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-010 | Viewport module (screen↔image transform, zoom about cursor, fit/100%) with property tests | F-03 | todo |
| T-011 | Canvas renderer: image layer, `Renderer` interface, pixel grid at high zoom, status bar coordinates | F-03, N-01 | todo |
| T-012 | Load local image (open dialog, drag-and-drop, paste); ImageBitmap pipeline; graceful failure on oversized files | F-01, N-02 | todo |
| T-013 | Display adjustments (brightness/contrast/gamma/invert), annotation opacity toggle | §4.1 | todo |

## M2: Document model and tools
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-020 | `core` commands + undo/redo: create/move/resize/delete region, set name/class/attributes; invertibility property tests | F-11 | todo |
| T-021 | Editor store (Zustand + immer patches), selection model, tool state-machine framework | F-04 | todo |
| T-022 | Rectangle and circle/ellipse tools with handles, move/resize/rotate | F-04, F-05 | todo |
| T-023 | Polygon, polyline and point tools; vertex add/move/delete; close/open | F-04, F-06 | todo |
| T-024 | Hit testing: rbush index + exact tests; topmost pick; Alt+click cycling through overlaps | F-07 | todo |
| T-025 | Rubber-band and multi-select; nudge; copy/paste/duplicate; optional snapping | §4.1 | todo |
| T-026 | Performance scenario (2,000 regions) and `pnpm perf` budget gate | N-01 | todo |

## M3: Hierarchy, naming, classes
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-030 | `core` group commands: group, ungroup, reparent, reorder (z-order), cascade of visible/locked; property tests (geometry and order preserved) | F-09, F-10 | todo |
| T-031 | Layer tree panel (virtualised): select-sync with canvas, drag-and-drop reparent, inline rename (F2), visibility/lock toggles | F-08, F-09 | todo |
| T-032 | "Enter group" focus mode with dimmed context | §4.1 | todo |
| T-033 | Label class manager and palette (colour, digit hotkey), apply-to-selection and active-class-for-new-regions | F-08 | todo |
| T-034 | Inspector panel: name, class, attributes | F-08 | todo |

## M4: Minimal back end and persistence
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-040 | Server skeleton: Fastify, config, logger, `/healthz`, `/api/v1/version`, graceful shutdown with drain, problem+json errors | N-09, F-14 | todo |
| T-041 | SQLite repositories + migration runner (expand/contract convention), schema from architecture §5.2 | §5 | todo |
| T-042 | Projects, classes, image upload (magic-byte check, sha256, dimensions) and image file endpoint | F-02 | todo |
| T-043 | Annotation GET/PUT with `If-Match` revision and 409 handling; server-side zod validation | F-13 | todo |
| T-044 | Web API client, project/image browser, image queue with preloading and status | F-02, §4.1 | todo |
| T-045 | Autosave: debounce, IndexedDB queue, retry/backoff, status indicator, `beforeunload` guard | F-12, N-03 | todo |
| T-046 | Conflict resolution view (keep mine / take theirs / save as copy) | F-13 | todo |

## M5: Export and hardening
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-050 | Export: native JSON and COCO in `core`, endpoint, deterministic output tests | F-15 | todo |
| T-051 | Keyboard cheat-sheet (`?`), ergonomics pass (cursor states, hover feedback, theme), colour-blind-safe default palette | F-16, N-05 | todo |
| T-052 | e2e suite for critical paths (draw each shape, group/ungroup, undo, reload recovery, conflict) | all | todo |

## M6: Operations
| ID | Task | Spec refs | Status |
|---|---|---|---|
| T-060 | Docker images, Compose (blue/green API), Caddyfile with health checks. **Human-approved.** | N-09 | todo |
| T-061 | `deploy.sh` / `rollback.sh`, version banner in web app. **Human-approved.** | F-14 | todo |
| T-062 | e2e "deploy during edit": kill/restart API mid-session, assert no data loss and no reload | F-14, N-03 | todo |
| T-063 | Backup script and documented, tested restore | §7.8 | todo |

## MVP acceptance
See PRODUCT_SPEC §8. The maintainer runs the acceptance session with a real domain expert and records findings as new task cards.

## Suggested parallelism
After T-001/T-002: M1 (viewport/renderer) and M4's server skeleton (T-040/T-041) can proceed in parallel since they only share `core` schemas. M2 depends on M1; M3 depends on M2 (T-020/T-021); T-044/T-045 depend on M2 and T-043.
