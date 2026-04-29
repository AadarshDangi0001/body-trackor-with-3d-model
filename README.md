# Body Tracker with 3D Model

Lightweight browser demo that tracks a person's pose from the webcam and renders a simple 3D model overlaid on the tracked joints.

## Overview

This project demonstrates real-time body tracking in the browser and maps pose data to a 3D scene. It uses WebRTC `getUserMedia` for webcam access and client-side JavaScript modules to detect pose landmarks and render a Three.js scene.

Files of interest

- `body-tracker.html` — demo page and entrypoint.
- `js/app.js` — application initialization and UI glue code.
- `js/poseEngine.js` — pose detection / processing logic.
- `js/threeScene.js` — Three.js scene setup and 3D model rendering.
- `js/overlay.js` — 2D overlay drawing (debug visuals).
- `css/styles.css` — basic styling.
- `docs/EXPLANATION.md` — project notes and technical explanation.

## Features

- Live webcam pose tracking
- 3D model overlay that follows detected joints
- Simple debug overlay to visualize keypoints and skeleton

## Prerequisites

- A modern browser with `getUserMedia` support (Chrome, Edge, Firefox, Safari).
- For webcam access, open the demo from `localhost` or an HTTPS origin.

## Run locally

Serve the project directory and open the demo page in your browser. From the project root run:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/body-tracker.html
```

Allow the page to access your webcam when prompted.

## Usage tips

- If the model doesn't detect poses, move into a well-lit area and ensure your whole upper body is visible.
- Use the debug overlay (toggle in the UI) to see keypoints and skeleton lines while tuning.

## Extending this project

- Swap in a different pose detection backend (e.g., MediaPipe, TensorFlow.js models) by adapting `js/poseEngine.js`.
- Replace the placeholder 3D model in `js/threeScene.js` with a glTF or custom mesh.

## License & Attribution

This repository is provided as-is for experimentation and learning. See `docs/EXPLANATION.md` for implementation notes and credits.

