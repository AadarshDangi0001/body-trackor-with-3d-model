// overlay.js - draws 2D overlay of pose landmarks
export function drawOverlay(results, videoEl, overlayCanvas) {
  const ctx2d = overlayCanvas.getContext('2d');
  const { videoWidth: vw, videoHeight: vh } = videoEl;
  const panel = document.getElementById('cam-panel');
  overlayCanvas.width = panel.offsetWidth;
  overlayCanvas.height = panel.offsetHeight;

  ctx2d.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
  if (!results?.poseLandmarks) return;

  const scx = overlayCanvas.width / vw;
  const scy = overlayCanvas.height / vh;
  const lm = results.poseLandmarks;

  const toCanv = (pt) => ({ x: pt.x * vw * scx, y: pt.y * vh * scy });

  const POSE_CONNECTIONS = [
    [11,12],[11,13],[13,15],[12,14],[14,16],
    [11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],
    [0,11],[0,12]
  ];

  ctx2d.strokeStyle = '#00ffcc'; ctx2d.lineWidth = 2; ctx2d.shadowColor = '#00ffcc'; ctx2d.shadowBlur = 6;

  POSE_CONNECTIONS.forEach(([i, j]) => {
    const a = lm[i], b = lm[j];
    if (!a || !b || a.visibility < 0.2 || b.visibility < 0.2) return;
    const pa = toCanv(a), pb = toCanv(b);
    ctx2d.beginPath(); ctx2d.moveTo(pa.x, pa.y); ctx2d.lineTo(pb.x, pb.y); ctx2d.stroke();
  });

  ctx2d.shadowBlur = 0;
  lm.forEach((pt, i) => {
    if (pt.visibility < 0.25) return;
    const p = toCanv(pt);
    ctx2d.beginPath(); ctx2d.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx2d.fillStyle = i === 0 ? '#ffffff' : '#00ffcc'; ctx2d.fill();
  });
}
