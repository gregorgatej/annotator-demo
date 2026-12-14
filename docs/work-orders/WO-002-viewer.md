# WO-002: Viewer: viewport, renderer, local image, pan/zoom

## Governing instructions
- Read `AGENTS.md`, `docs/HANDOFF.md`, `docs/PROTOTYPE.md`, `docs/ARCHITECTURE.md` §4.
- Verify live state; report differences.

## Current verified state
- WO-001 merged: monorepo, `core` schemas, server health, web shell, CI.

## Goal
A user can open an image from their computer and pan and zoom it smoothly, with coordinates shown.

## Scope
1. **Viewport module** in `apps/web` (pure functions or small class, no DOM): screen↔image transforms, zoom about a screen point, pan, fit-to-screen, 100%, zoom limits 1%–3200%.
2. **`Renderer` interface** and a Canvas 2D implementation: draws the image from an `ImageBitmap`, handles device pixel ratio and resize, requestAnimationFrame-based redraw only when dirty, nearest-neighbour sampling above 400% zoom, pixel grid above 1600% zoom.
3. **Image loading:** file picker, drag-and-drop, clipboard paste; decode via `createImageBitmap`; PNG/JPEG/WebP; images over ~100 megapixels or undecodable files show a clear, calm error (no crash).
4. **Input:** wheel zoom about cursor, trackpad pinch (ctrl+wheel), space+drag and middle-mouse pan, keys `F` (fit), `1` (100%), `+`/`-`.
5. **Status bar:** image coordinates under the cursor (2 decimals), zoom %, image size.
6. Playwright set up with one smoke e2e: load a generated test image, zoom, assert status bar values change.
7. Add a script that generates synthetic test images into `fixtures/` (gitignored if large): 800×600, 4000×3000, and one ~50 MP image.

## Non-goals
- No annotation tools, no regions drawn, no document store, no back end calls, no display adjustments (brightness etc.).

## Files to inspect
- `packages/core` schemas (do not change them); `apps/web` shell.

## Required behaviour
- The point under the cursor stays fixed while zooming.
- Pan/zoom stays at 60 fps on the 4000×3000 image on a mid-range laptop (report measured frame times from a scripted run; if you cannot measure, report "not measured").

## Tests required
- Viewport unit + property tests: `toImage(toScreen(p)) ≈ p`; zoom about point keeps that point fixed; limits respected; fit works for extreme aspect ratios.
- Playwright smoke as above.

## Local setup allowed
Install Playwright browsers and any dev tooling inside the VM; document in `README.md`.

## Documentation
README: how to run the viewer, shortcuts list.

## Workflow
Branch `wo-002-viewer` from `main`; PR; do not merge.

## Final report
`docs/templates/AGENT_REPORT.md`, plus measured frame-time figures and a screenshot.
