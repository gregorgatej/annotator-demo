# WO-003: Core commands, undo/redo, hit testing, editor store

## Governing instructions
- Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md` §4.1, §6.
- Verify live state; report differences.

## Current verified state
- WO-001 merged. WO-002 may be merged or in review; this order touches `packages/core` and a new store module only, not the viewer.

## Goal
The document model can be edited only through undoable commands, and the app can answer "which region is under this point?" quickly and correctly. No visible UI change is required.

## Scope
1. **`packages/core` commands** (pure, immutable document in → document + inverse out; or immer patches with inverse patches): `CreateRegion`, `DeleteNodes`, `MoveNodes` (translates descendants' geometry), `ResizeRegion` (rect/ellipse/circle), `SetVertices` (polygon/polyline), `SetName`, `SetClass`, `SetAttributes`, `SetVisible`, `SetLocked`, `Reorder` (to front/back, forward/back one step within the same parent). A `History` object: `do`, `undo`, `redo`, with merging of consecutive drags into one entry.
2. **Hit testing in `core`**: exact geometry tests for every shape with a screen-pixel tolerance parameter; `pickAt(doc, point, tolerance)` returns the topmost visible, unlocked node under the point; `pickAllAt` returns the stack top-to-bottom (for Alt+click cycling); rbush spatial index built from bounding boxes and rebuilt or updated incrementally on document change.
3. **Editor store** in `apps/web` (Zustand + immer): holds document, selection (set of node IDs), active class, active tool ID, history; actions call commands only. No rendering and no tools yet.
4. Selection helpers in `core`: `selectionBounds`, ids → nodes, pruning of selection after deletes.

## Non-goals
- No group/ungroup/reparent commands (WO-005). No tools or pointer handling (WO-004). No server calls.

## Required behaviour
- Locked nodes cannot be moved/edited by commands that act on selection; hidden nodes are never picked. Locks and visibility cascade from ancestors (write the helper now, used by WO-005).
- Geometry stays finite; commands reject invalid input (e.g. negative radius) by returning an error result, not throwing in normal use.

## Tests required
- Property tests: for random sequences of commands, `undo` everything returns the original document (deep equal); `redo` restores the final state.
- Hit testing: each shape inside/outside/edge cases with tolerance; overlap order; hidden/locked behaviour; index results equal brute force on random scenes.
- Benchmark script (not a gating test) reporting `pickAt` time on 2,000 regions; include the numbers in the report.

## Local setup allowed
Install `rbush`, `fast-check`, `zustand`, `immer` (all named in the architecture).

## Documentation
Short `docs/` note in `packages/core/README.md` listing commands and invariants.

## Workflow
Branch `wo-003-commands`; PR; do not merge.

## Final report
`docs/templates/AGENT_REPORT.md`, plus benchmark numbers.
