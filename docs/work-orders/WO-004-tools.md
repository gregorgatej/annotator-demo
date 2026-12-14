# WO-004: Drawing and editing tools on the canvas

## Governing instructions
- Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md` §4.
- Verify live state; report differences.

## Current verified state
- WO-001, WO-002 (viewer) and WO-003 (commands, history, hit testing, store) are merged.

## Goal
A user can draw regions on the image, select them, move and resize them, and undo/redo, using mouse and keyboard.

## Scope
1. **Tool framework** in `apps/web`: a `Tool` is a state machine taking normalised events (pointer down/move/up in image coordinates, key events, with modifiers and the current zoom) and emitting commands/overlay state. Tools never touch the DOM or canvas.
2. **Tools:** Select (click, shift-click, rubber band, move, resize with 8 handles for rect/ellipse/circle, polygon/polyline vertex move), Rectangle (drag), Ellipse (drag), Circle (drag from centre), Polygon (click points, Enter or double-click or click first point to close, Esc cancels, Backspace removes last point), Polyline (same, open), Point (click). Hotkeys: V select, R rect, E ellipse, C circle, P polygon, L polyline, O point; shown in a tool palette with tooltips.
3. **Renderer additions:** draw regions with class colour (fallback colour if none), semi-transparent fill + crisp outline whose width is constant in screen pixels, selection outline and handles of constant screen size, hover highlight, in-progress shape preview.
4. **Editing keys:** Delete, arrows nudge (1 px; Shift 10 px), Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z, Esc clears selection or cancels the current drawing, Alt+click cycles through overlapping regions under the cursor, `]` / `[` forward/back, Ctrl+`]` / Ctrl+`[` to front/back.
5. Shortcuts are registered in one central shortcut registry (create it if WO-001 did not) with a conflict check test; `?` opens a read-only cheat sheet generated from the registry.
6. Playwright e2e: draw each of the shapes, move one, undo/redo, delete.

## Non-goals
- No groups, layer tree, naming UI, class management UI (WO-005), no saving to server, no rotation, no snapping, no copy/paste.

## Required behaviour
- Drawing starts on pointer down and commits as one undoable command; dragging a selection produces one history entry.
- Dragging outside the canvas or releasing outside the window does not leave a tool stuck.
- Hit tolerance is a constant number of screen pixels regardless of zoom.
- Locked and hidden nodes cannot be selected or edited on the canvas.

## Tests required
- Tool state machines: unit tests driving event sequences and asserting emitted commands.
- Shortcut registry conflict test.
- Playwright e2e as above. Report measured frame time while dragging with 500 generated regions (or "not measured").

## Local setup allowed
Any dev tooling inside the VM; document in README.

## Documentation
README: tools and shortcuts table.

## Workflow
Branch `wo-004-tools`; PR; do not merge. If the size budget is exceeded, stop at the largest working slice in this order: Select+Rect, Ellipse/Circle, Polygon/Polyline/Point, vertex editing, Alt-cycling; report what is left.

## Final report
`docs/templates/AGENT_REPORT.md`, plus a short screen recording or screenshots.
