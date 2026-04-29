// poseEngine.js - wraps MediaPipe Pose setup and camera
export async function createPose(onResults) {
  const pose = new Pose({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}` });
  pose.setOptions({ modelComplexity: 1, smoothLandmarks: true, enableSegmentation: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
  pose.onResults(onResults);
  return pose;
}

export async function startCameraFor(videoEl, pose) {
  const mpCamera = new Camera(videoEl, { onFrame: async () => { await pose.send({ image: videoEl }); }, width: 640, height: 480 });
  await mpCamera.start();
  return mpCamera;
}
