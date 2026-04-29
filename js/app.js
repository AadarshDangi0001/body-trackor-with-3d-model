import { initThree } from './threeScene.js';
import { drawOverlay } from './overlay.js';
import { createPose, startCameraFor } from './poseEngine.js';

const dot = id => document.getElementById(id);
let poseResults = null;

const video = document.getElementById('video');
const overlay = document.getElementById('overlay');
const threeCanvas = document.getElementById('three');
const startBtn = document.getElementById('start-btn');

const three = initThree(threeCanvas);
window.addEventListener('resize', () => three.resize());

let frameCount = 0, lastFpsTime = performance.now();

function updateUIForResults(results) {
  if (results?.poseLandmarks) dot('pose-dot').className = 'dot active';
  const conf = results?.poseLandmarks ? [11,12,13,14,15,16,23,24].reduce((s,i)=>s+(results.poseLandmarks[i]?.visibility||0),0)/8 : 0;
  document.getElementById('conf-fill').style.width = (conf*100).toFixed(0) + '%';
}

function onResults(results) {
  poseResults = results;
  updateUIForResults(results);
}

async function startCamera() {
  document.getElementById('cam-placeholder').style.display = 'none';
  const pose = await createPose(onResults);
  try {
    // make video visible when camera starts
    video.style.opacity = '0.85';
    await startCameraFor(video, pose);
    dot('cam-dot').className = 'dot active';
  } catch (e) {
    alert('Camera access denied or unavailable: ' + e.message);
    document.getElementById('cam-placeholder').style.display = 'flex';
  }
}

startBtn.addEventListener('click', startCamera);

function animate() {
  requestAnimationFrame(animate);
  three.render(poseResults);
  // overlay and fps
  drawOverlay(poseResults, video, overlay);
  frameCount++;
  const now = performance.now();
  if (now - lastFpsTime > 1000) { document.getElementById('fps-counter').textContent = frameCount + ' FPS'; frameCount = 0; lastFpsTime = now; }
}
animate();
dot('avatar-dot').className = 'dot active';
