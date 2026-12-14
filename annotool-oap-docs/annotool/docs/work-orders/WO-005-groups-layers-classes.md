# WO-005: Groups, layer tree, naming, label classes, inspector

## Governing instructions
- Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md` §4, §6.
- Verify live state; report differences.

## Current verified state
- WO-001 to WO-004 merged: viewer, commands/history, hit testing, drawing and editing tools, shortcut registry.

## Goal
Regions can be named, classified and organised in a nested hierarchy, edited from both the canvas and a layer tree.

## Scope
1. **`core` group commands:** `Group` (selected nodes → new group at the position of the topmost selected node, preserving relative order), `Ungroup`, `Reparent` (move node(s) into a group or to root at an index), cascade helpers for visible/locked (use the WO-003 helper). Moving a group moves all descendants (already handled by `MoveNodes`).
2. **Layer tree panel** (React, virtualised once over ~200 rows): shows the node tree with class colour swatch, name, visibility (eye) and lock toggles; click selects (sync with canvas selection both ways), shift/ctrl multi-select, expand/collapse, inline rename on F2 or double-click, delete via Delete key; **drag-and-drop re-parenting and reordering** (if cut, provide Group/Ungroup/Reorder via buttons and hotkeys only; report the cut).
3. **Hotkeys:** Ctrl+G group, Ctrl+Shift+G ungroup, F2 rename, H hide toggle, Shift+L lock toggle. "Enter group" mode (double-click group on canvas or Enter): children become editable, everything else dimmed; Esc exits.
4. **Label classes:** class manager panel (add, rename, recolour, delete with reassign prompt-free behaviour: deleting a class unsets it on nodes, undoable); digit hotkeys 1–9 set the active class for new regions and, if a selection exists, change the class of the selection; default palette that is distinguishable for common colour-vision deficiencies. Classes live in the project object in the store (persisted in WO-006).
5. **Inspector panel:** name, class, visible, locked, and free key-value attributes of the selected node (single selection), geometry numeric fields read-only for now.
6. Tests: core group/ungroup/reparent unit + property tests; Playwright e2e for group, nest, hide, lock, ungroup, rename, class change, undo of each.

## Non-goals
- No server persistence (WO-006). No export (WO-007). No group transforms (groups carry no geometry). No rotation.

## Required behaviour
- `ungroup(group(S))` restores the original structure and z-order of S; geometry of descendants never changes by group/ungroup/reparent.
- Locked/hidden cascade from ancestors; a locked ancestor blocks edits to descendants everywhere.
- Every operation is a single undo step.
- Tree and canvas selection never disagree.

## Tests required
- Property tests: group∘ungroup identity; reparent preserves descendant geometry; undo of any sequence restores the original tree.
- e2e as above.

## Local setup allowed
Any virtualisation helper must be small and mainstream; list it in the report with justification.

## Documentation
README: panels, hotkeys, hierarchy semantics.

## Workflow
Branch `wo-005-groups`; PR; do not merge. If size exceeds budget, deliver core + tree without drag-drop first and report.

## Final report
`docs/templates/AGENT_REPORT.md`, plus screenshots of the tree with nested groups.
