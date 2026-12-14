# Prototype scope (2 days)

Goal: a **basic functional prototype** that a domain expert can try: open an image, draw and edit named, overlapping, grouped regions, undo mistakes, save to our server, reload, and export. It proves the architecture and the ergonomics. It is not a release.

## Assumptions made (human may overrule)
- No authentication: reverse proxy or localhost; annotator name is a free-text field stored with saves.
- SQLite + image files on disk. Single `docker compose`-free `pnpm dev` / `pnpm start` run is enough; no blue/green yet.
- English UI only (strings still go through the i18n helper).
- Latest Chrome/Edge/Firefox. Mouse + keyboard.
- Test on synthetic images only.

## In scope (must work)
1. **Viewer:** open a local image (picker, drag-drop, paste) or an image from the server; smooth pan/zoom about the cursor; fit / 100%; status bar with image coordinates and zoom; pixel grid at high zoom.
2. **Tools:** select/move/resize, rectangle, circle, ellipse, polygon, point; polygon vertex move. Hotkeys for each tool, shown in the palette.
3. **Overlap and z-order:** regions overlap; topmost is picked; Alt+click cycles beneath; bring forward/back.
4. **Naming and classes:** inline rename (F2); label classes with colour and digit hotkey; class applied to new regions and to selection.
5. **Hierarchy:** group (Ctrl+G), ungroup (Ctrl+Shift+G), nested groups, layer tree panel with select-sync, drag-drop re-parenting, hide/lock cascading.
6. **Undo/redo** for every document change.
7. **Persistence:** minimal API + SQLite; upload and list images; load/save annotation document per image with revision check (409 on conflict is surfaced as a clear message); autosave with a visible status indicator; retry on failure.
8. **Export:** native JSON and COCO.
9. **README** with run/test instructions and an honest limitations list.

## Cut list (drop in this order if time runs out)
1. COCO export (keep native JSON)
2. Display adjustments (brightness/contrast/gamma), snapping, copy/paste
3. Alt+click cycling, polygon vertex add/delete (keep vertex move)
4. Drag-drop re-parenting in the tree (keep Group/Ungroup/reorder via buttons and hotkeys)
5. Server image browser polish (keep a simple list)
6. Rotation of rectangles/ellipses

Never cut: undo/redo, autosave, tests for what was built, the README limitations list.

## Out of scope (unchanged)
Accounts and roles, review workflow, co-editing, model-assisted annotation, brush/mask, tiling for very large images (images over ~100 MP get a clear error), IndexedDB offline queue (prototype uses in-memory retry only), blue/green deployment, backups, i18n beyond English.

## Schedule
| When | Work orders | Outcome |
|---|---|---|
| Day 1 morning | WO-001, WO-002 | Scaffold + schemas; image viewer with pan/zoom |
| Day 1 afternoon | WO-003, WO-004 | Commands/undo/hit-test; drawing and editing tools |
| Day 2 morning | WO-005, WO-006 | Groups, layer tree, classes; back end + persistence + autosave |
| Day 2 afternoon | WO-007 | Export, e2e smoke, README, demo run |
| Day 2 end | Human acceptance | Demo script below |

Each cycle: strategic AI writes/updates the work order → executor builds one PR → strategic AI reviews report and prepares decision brief → human merges. Run WO-001 first; WO-002 may start in parallel only after WO-001 is merged.

## Acceptance demo script (human, 10 minutes)
1. Start the app; open a local 4000×3000 test image; pan and zoom smoothly.
2. Draw a rectangle, ellipse, circle, polygon and point; move and resize them; undo/redo five steps.
3. Create classes "A" and "B" with hotkeys; draw regions with each; rename two regions with F2.
4. Overlap three regions; pick the one underneath; send one to back.
5. Select four regions, group them, nest that group inside another; hide, lock and ungroup.
6. Upload the image to the server; reload the page; open it from the server; confirm annotations are restored.
7. Edit, see "saved" status; stop and restart the server during editing; confirm no edits are lost and the status recovers.
8. Export native JSON (and COCO if present) and open the file.
Acceptance is "prototype accepted" only if all steps pass; failures become new work orders.
