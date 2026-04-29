# Body Motion Mirror — Project Structure and Explanation

This project was split from a single-file demo into modular components for easier development.

Files
- `body-tracker.html`: Minimal HTML shell. Loads `css/styles.css`, external CDNs, and `js/app.js` (ES module).
- `css/styles.css`: All styling extracted from the original file.
- `js/app.js`: Entry module. Wires UI, starts camera, runs render loop.
- `js/threeScene.js`: Encapsulates Three.js scene, avatar joints, bones, and rendering.
- `js/overlay.js`: 2D overlay drawing for pose landmarks.
- `js/poseEngine.js`: Sets up MediaPipe `Pose` and the `Camera` helper.

How it works (high-level)
- `body-tracker.html` contains the DOM and links to CDNs for MediaPipe and Three.js.
- User clicks "Initialize Camera" which triggers `startCamera()` in `app.js`.
- `app.js` creates the MediaPipe `Pose` instance (via `poseEngine`) and starts the camera stream.
- On each MediaPipe result, `app.js` stores the latest `poseResults`.
- The animation loop in `app.js` calls `threeScene.render(poseResults)` and `overlay.drawOverlay(...)` to update visuals.

Developer notes
- The code uses ES modules — serve the folder via a local HTTP server (e.g., `python -m http.server`) to avoid CORS/module loading issues when opening `body-tracker.html`.
- CDN versions are kept the same as the original; to upgrade, update the script URLs in `body-tracker.html`.
- To extend: move joint mapping logic into a dedicated mapper, add GUI controls, or swap the avatar for a skinned mesh.

Quick start
1. In the project folder run:
```
python -m http.server
```
2. Open http://localhost:8000/body-tracker.html in Chrome/Edge/Firefox and allow camera access.
