# Product Specification: annotool (working name)

> **Prototype note (2026-12-14):** the 2-day prototype implements only the subset in `docs/PROTOTYPE.md`. Requirements F-/N- below describe the full MVP; the prototype's roadmap is `docs/ROADMAP.md`.

Status: Draft v0.1 · Owner: human maintainer · Change control: agents may not edit this file without human approval (see AGENTS.md §3).

## 1. Purpose

annotool is a professional, browser-based image annotation tool for computer vision projects. Domain experts use it to mark up images with named, overlapping, hierarchically grouped regions. Its output is training and evaluation data for CV models.

The tool behaves like a lightweight vector-drawing program, specialised for annotation. It runs on our own server and is used daily, for long sessions, by non-programmers.

## 2. Users

| User | Needs |
|---|---|
| **Annotator (domain expert)**, primary | Speed, low fatigue, keyboard-driven workflow, precision, no data loss. Is an expert in the image content, not in software. |
| **Reviewer** (post-MVP) | Inspect and correct others' work, accept or reject. |
| **Project admin** (post-MVP) | Define label classes, load images, assign work, export data. |
| **ML engineer** | Clean, documented export formats. |

## 3. Product principles

1. **Ergonomics first.** Common actions must take one keystroke or one drag. Nothing that interrupts the flow (no modal confirmations for reversible actions; everything is undoable).
2. **Never lose work.** Autosave, crash-safe, and tolerant of short server outages and backend deploys.
3. **Precision.** Coordinates are stored as floats in image-pixel space. Zoom must be fine enough for single-pixel placement.
4. **Predictable, not clever.** Behaviour matches what users know from vector editors (selection, handles, z-order, groups).
5. **Operable by a small team.** Simple deployment, few moving parts, and backend updates without user-visible disruption.

## 4. Scope

### 4.1 MVP (this specification's focus)

Most of the front end, plus a deliberately minimal back end.

**Canvas and viewing**
- Show a raster image (PNG, JPEG, WebP; TIFF post-MVP) as the bottom layer.
- Image sources: (a) opened from the user's computer in the browser, or (b) fetched from the back-end database/storage.
- Smooth pan (space+drag, middle mouse, trackpad) and zoom (wheel, pinch, keys) centred on the cursor. Fit-to-screen and 100% shortcuts. Pixel grid visible at high zoom.
- Display adjustments that do not alter data: brightness, contrast, gamma, invert, and a toggle of annotation opacity. Useful for expert reading of difficult images (e.g. X-ray, microscopy).
- Cursor coordinates and zoom level in a status bar.

**Annotation tools (palette)**
- Select / move / resize / rotate (where meaningful).
- Rectangle, circle, ellipse, polygon, polyline, point. (Freehand brush/mask is post-MVP.)
- Polygon/polyline vertex editing: add, move, delete vertices; close/open.
- Every tool has a hotkey, shown in the palette and tooltips.

**Regions and overlay**
- Regions may freely overlap. Z-order is explicit and editable (bring forward/back, to front/back).
- Every region and group has a **name** (editable inline, F2), a **label class**, optional key-value **attributes**, **visible** and **locked** flags.
- Label classes have name, colour and a numeric hotkey. Selecting a class before drawing applies it to new regions; changing class on a selection is one keystroke.

**Hierarchy and grouping**
- Annotations form a tree: groups may contain regions and other groups, to any depth.
- Group (Ctrl+G), ungroup (Ctrl+Shift+G), drag-and-drop re-parenting in the layer tree, reorder.
- Operations on a group (move, hide, lock, delete, duplicate, change class) apply to all descendants.
- "Enter group" mode to edit children directly while the rest of the scene is dimmed.
- Multi-select by click, shift-click, rubber band, and by tree selection.

**Editing ergonomics**
- Unlimited undo/redo over a whole session (command history).
- Copy, paste, duplicate, nudge with arrows (Shift = larger step), snap to vertices/edges (toggle).
- Context-sensitive cursor and handles; hover highlights; selecting from the tree highlights on canvas and vice versa.
- Image queue navigation: next/previous image (hotkeys), status per image (todo, in progress, done).
- Preloading of the next image so switching is instant.
- Autosave with visible but unobtrusive status ("saved", "saving", "offline, retrying").

**Back end (minimal)**
- Store projects, label classes, images, and one annotation document per image.
- Serve images and the annotation document; accept saves with optimistic concurrency.
- Export one project to a documented JSON format and to COCO.
- Single-process API with a simple database (see ARCHITECTURE.md).

**Operations**
- Runs on our server behind a reverse proxy.
- **The back end can be updated without interrupting the front end or losing unsaved edits** (see ARCHITECTURE.md §7).

### 4.2 Explicitly out of scope for MVP
Real-time multi-user co-editing; model-assisted annotation (SAM, auto-polygons); video; 3D/point clouds; mobile/touch-first UI; fine-grained roles and review workflows; brush/mask tools; cloud object storage; load balancing across hosts.

### 4.3 Planned after MVP (design must not block these)
Users and roles; review workflow and task assignment; mask/brush tool; model-assisted pre-annotation; more import/export formats (YOLO, Pascal VOC); PostgreSQL; tiled/deep-zoom for very large images; audit history per image; multi-language UI (English first, Slovenian next).

## 5. Functional requirements (numbered, testable)

| ID | Requirement |
|---|---|
| F-01 | The user can load a local image and annotate it without any server round-trip. |
| F-02 | The user can open an image from the server by project and image list. |
| F-03 | Pan and zoom keep the point under the cursor fixed; zoom range at least 1% to 3200%. |
| F-04 | Each tool in §4.1 creates a region with correct geometry in image-pixel coordinates. |
| F-05 | A region can be selected, moved, resized, and (rect/ellipse) rotated via on-canvas handles. |
| F-06 | Polygon vertices can be added, moved and removed after creation. |
| F-07 | Regions overlap; the topmost region under the cursor is picked, and Alt+click cycles through regions beneath it. |
| F-08 | Regions and groups can be named, assigned a class, and given attributes. |
| F-09 | Groups nest arbitrarily; group/ungroup/reparent/reorder work from canvas selection and from the layer tree. |
| F-10 | Hide/lock apply per node and cascade to descendants. |
| F-11 | Undo/redo covers every document-changing action; view changes (pan/zoom) are not undoable. |
| F-12 | Annotations autosave; closing the tab with unsaved changes triggers a warning. |
| F-13 | A save conflict (another session saved first) is detected and surfaced; nothing is silently overwritten. |
| F-14 | A back-end restart or deploy during editing causes no data loss and no forced page reload. |
| F-15 | Export produces the native JSON and COCO for a project; export of an unchanged project is byte-stable. |
| F-16 | All frequent actions are reachable by keyboard; a shortcut cheat-sheet is available with `?`. |

## 6. Non-functional requirements

| ID | Requirement |
|---|---|
| N-01 | **Performance.** 60 fps pan/zoom/drag with 2,000 regions (average 20 vertices) on a 4096×4096 image on a mid-range office laptop. Input-to-visual latency under 50 ms for drawing. |
| N-02 | **Image size.** Support images up to 100 MP in MVP (tiling later). Larger images must fail gracefully with a clear message. |
| N-03 | **Reliability.** Zero lost edits on network interruption up to 10 minutes (local queue in IndexedDB). |
| N-04 | **Browsers.** Latest two versions of Chrome, Edge, Firefox. Safari best effort. |
| N-05 | **Accessibility and ergonomics.** Full keyboard operation of non-geometric actions; dark and light themes; colour choices distinguishable for common colour-vision deficiencies; UI scalable. |
| N-06 | **Security.** All traffic over HTTPS; input validated against schemas on server; uploaded files verified as images; no secrets in repo. |
| N-07 | **Maintainability.** TypeScript strict; ≥80% line coverage on `packages/core`; every shared data shape defined once as a schema. |
| N-08 | **Internationalisation.** All user-visible strings go through an i18n layer from day one. |
| N-09 | **Operability.** One command to deploy, one to roll back, health endpoint, structured logs. |

## 7. Data model (conceptual)

- **Project**: name, label classes.
- **LabelClass**: name, colour, hotkey (digit), order.
- **Image**: file reference, width, height, sha256, status.
- **AnnotationDocument** (one per image): `schemaVersion`, `revision`, and a tree of nodes.
- **Node** = **Group** (name, class?, attributes, flags, children) or **Region** (name, class?, attributes, flags, shape).
- **Shape** = rect | circle | ellipse | polygon | polyline | point. Children order is z-order (last = top).
- Groups carry no geometric transform in MVP; moving a group rewrites descendant geometry. This keeps exports flat and simple.

The exact JSON schema lives in `packages/core/src/schema/` and is the single source of truth.

## 8. Acceptance of the MVP

The MVP is accepted when a domain expert, after a 10-minute introduction, can annotate a batch of 50 images with named, grouped, overlapping regions; close the browser mid-session and resume without loss; and the maintainer can deploy a new back-end version during that session without the annotator noticing. All F-/N- items above pass in the automated suite or in a documented manual check.

## 9. Open questions for the human owner

1. Product name (annotool is a placeholder).
2. Authentication in MVP: reverse-proxy basic auth plus a free-text annotator name, or minimal local accounts?
3. Typical and maximum image size and format in your real projects (drives the tiling decision).
4. Required export formats beyond native JSON and COCO.
5. Hosting: bare-metal or VM, and which reverse proxy is already in use.
6. UI language at launch: English only, or English plus Slovenian?
