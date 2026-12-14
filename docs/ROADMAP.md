# Roadmap: prototype

Status values: `todo` · `in-progress` · `in-review` · `merged` · `blocked`. Updated by the human or strategic AI after each decision brief. The full, long-term list is in `ROADMAP_FULL.md` (reference only).

| WO | Title | Depends on | Status |
|---|---|---|---|
| WO-001 | Monorepo scaffold, core schemas, i18n helper, CI | none | merged |
| WO-001b | Land CI, move constitution/docs to repo root, update handoff | WO-001 | in-review |
| WO-002 | Viewer: viewport, renderer, local image, pan/zoom, Playwright smoke | WO-001 | todo |
| WO-003 | Core commands, undo/redo, hit testing, editor store | WO-001 | todo |
| WO-004 | Drawing and editing tools on canvas | WO-002, WO-003 | todo |
| WO-005 | Groups, layer tree, naming, label classes, inspector | WO-004 | todo |
| WO-006 | Back end, persistence, server images, autosave | WO-001 (server part may run after WO-003) | todo |
| WO-007 | Export, e2e demo path, README, polish | WO-005, WO-006 | todo |

Parallelism: after WO-001 is merged, WO-002 and WO-003 touch different packages and may run in parallel in separate VMs/checkouts; WO-006's server half may also start. Everything else is sequential.

Cut list and schedule: `docs/PROTOTYPE.md`.
