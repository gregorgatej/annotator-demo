# WO-007: Export, end-to-end demo path, README, polish

## Governing instructions
- Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/PROTOTYPE.md` (including the acceptance demo script and cut list).
- Verify live state; report differences.

## Current verified state
- WO-001 to WO-006 merged: full editor, groups, classes, persistence, autosave.

## Goal
The prototype can be demonstrated end to end by following the acceptance script in `docs/PROTOTYPE.md`, and its output can be exported.

## Scope
1. **Export in `core`:** native JSON (the stored document plus project classes and image metadata) and COCO. COCO mapping: each Region becomes one annotation; rect → bbox + 4-point polygon segmentation, polygon → segmentation + bbox, ellipse/circle → polygon approximation with a documented segment count, point and polyline → exported with a `keypoints`-free custom field or skipped with a warning list in the export summary (choose, document, test); groups are flattened with the group path stored in a custom `attributes.group_path` field; label classes become COCO categories. Output must be deterministic (sorted keys, stable IDs derived from node IDs/order).
2. **Endpoint** `GET /api/v1/projects/:id/export?format=native|coco` and an Export button in the UI (downloads the file).
3. **Demo path hardening:** walk through every step of the acceptance script, fix defects found **only if small and within existing features**; list larger defects as proposed work orders in the report.
4. **Ergonomic pass limited to:** cursor states per tool, hover highlight consistency, no layout shift when panels update, light and dark theme following the OS setting, panels remain usable at 1366×768.
5. **Playwright "demo" e2e** that performs the acceptance script as far as automation allows.
6. **README final:** install, run, test, demo, shortcuts, architecture summary, honest limitations ("prototype: no accounts, single host, no offline queue, no backups automation, images over ~100 MP rejected").
7. Cut list items (display adjustments, snapping, copy/paste, rotation) only if everything above is done and the size budget allows; otherwise list them as not done.

## Non-goals
- No new architecture, no auth, no deployment automation, no PostgreSQL, no new tools.

## Required behaviour
- Exporting an unchanged project twice produces byte-identical output.
- COCO output validates against the documented structure (images, annotations, categories); verify with a small independent check (for example loading with `pycocotools` if available in the VM, otherwise a schema check you write) and say which.

## Tests required
- Unit tests for both exporters with nested groups, overlapping regions, every shape kind; determinism test; endpoint integration test.
- Demo e2e. Full suite: report exact results of `pnpm typecheck`, `lint`, `test`, `e2e`, `build`.

## Local setup allowed
Any dev tooling in the VM; `pycocotools` optional for verification only.

## Documentation
README as above; `docs/EXPORT.md` describing both formats and the mapping.

## Workflow
Branch `wo-007-export-demo`; PR; do not merge.

## Final report
`docs/templates/AGENT_REPORT.md`, plus a table: acceptance script step → result (passed / failed / not run) with evidence.
