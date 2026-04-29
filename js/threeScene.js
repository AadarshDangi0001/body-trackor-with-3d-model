// threeScene.js - encapsulates Three.js avatar scene
let renderer, scene, camera3d;
const joints = {};
const bones = [];
const smoothed = {};
let initialized = false;

export function initThree(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setClearColor(0x060609, 1);

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x060609, 8, 20);

  camera3d = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera3d.position.set(0, 1.2, 4.5);
  camera3d.lookAt(0, 0.8, 0);

  const ambLight = new THREE.AmbientLight(0x7c5cff, 0.4);
  scene.add(ambLight);
  const keyLight = new THREE.DirectionalLight(0x00ffcc, 0.8);
  keyLight.position.set(2, 4, 3);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x7c5cff, 0.5);
  rimLight.position.set(-2, 2, -2);
  scene.add(rimLight);

  const gridHelper = new THREE.GridHelper(6, 20, 0x1a1a2e, 0x1a1a2e);
  scene.add(gridHelper);

  const jointMat = new THREE.MeshPhongMaterial({ color: 0x00ffcc, emissive: 0x004433 });
  const boneMat = new THREE.MeshPhongMaterial({ color: 0x7c5cff, emissive: 0x220044, transparent: true, opacity: 0.85 });

  function makeSphere(r = 0.06) { return new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), jointMat.clone()); }
  function makeBone() { const geo = new THREE.CylinderGeometry(0.025, 0.025, 1, 8); return new THREE.Mesh(geo, boneMat.clone()); }

  const jointNames = [
    'head','neck','lShoulder','rShoulder','lElbow','rElbow','lWrist','rWrist','lHip','rHip','lKnee','rKnee','lAnkle','rAnkle'
  ];

  jointNames.forEach(n => { const s = makeSphere(n === 'head' ? 0.1 : 0.055); scene.add(s); joints[n] = s; });

  const boneLinks = [
    ['neck','head'],['neck','lShoulder'],['neck','rShoulder'],['lShoulder','lElbow'],['lElbow','lWrist'],['rShoulder','rElbow'],['rElbow','rWrist'],['neck','lHip'],['neck','rHip'],['lHip','rHip'],['lHip','lKnee'],['lKnee','lAnkle'],['rHip','rKnee'],['rKnee','rAnkle']
  ];

  boneLinks.forEach(([a,b]) => { const m = makeBone(); scene.add(m); bones.push({ mesh: m, from: a, to: b }); });

  const defaultPose = {
    head:[0,2.1,0],neck:[0,1.8,0],lShoulder:[-0.4,1.7,0],rShoulder:[0.4,1.7,0],lElbow:[-0.8,1.3,0],rElbow:[0.8,1.3,0],lWrist:[-1.1,0.9,0],rWrist:[1.1,0.9,0],lHip:[-0.2,1.0,0],rHip:[0.2,1.0,0],lKnee:[-0.2,0.5,0],rKnee:[0.2,0.5,0],lAnkle:[-0.2,0,0],rAnkle:[0.2,0,0]
  };

  Object.keys(defaultPose).forEach(k => { smoothed[k] = new THREE.Vector3(...defaultPose[k]); joints[k].position.copy(smoothed[k]); });

  function updateBones() {
    bones.forEach(({ mesh, from, to }) => {
      const a = joints[from].position, b = joints[to].position;
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      mesh.position.copy(mid);
      const len = a.distanceTo(b);
      mesh.scale.y = len;
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3().subVectors(b,a).normalize());
    });
  }

  function mpTo3D(lm, scale = 2.0, yOffset = 1.05) {
    if (!lm || lm.visibility < 0.15) return null;
    return new THREE.Vector3(
      -(lm.x - 0.5) * scale,
       -(lm.y - 0.5) * scale + yOffset,
      -lm.z * scale * 0.5
    );
  }

  const LERP = 0.18;
  function setJoint(name, v3) { if (v3) smoothed[name].lerp(v3, LERP); joints[name].position.copy(smoothed[name]); }

  function applyPose(landmarks) {
    if (!landmarks) return;
    const L = landmarks; const l = i => L[i];
    const lSh = mpTo3D(l(11)); const rSh = mpTo3D(l(12));
    const lEl = mpTo3D(l(13)); const rEl = mpTo3D(l(14));
    const lWr = mpTo3D(l(15)); const rWr = mpTo3D(l(16));
    const lHp = mpTo3D(l(23)); const rHp = mpTo3D(l(24));
    const lKn = mpTo3D(l(25)); const rKn = mpTo3D(l(26));
    const lAn = mpTo3D(l(27)); const rAn = mpTo3D(l(28));
    const nose = mpTo3D(l(0));

    setJoint('lShoulder', lSh); setJoint('rShoulder', rSh);
    setJoint('lElbow', lEl); setJoint('rElbow', rEl);
    setJoint('lWrist', lWr); setJoint('rWrist', rWr);
    setJoint('lHip', lHp); setJoint('rHip', rHp);
    setJoint('lKnee', lKn); setJoint('rKnee', rKn);
    setJoint('lAnkle', lAn); setJoint('rAnkle', rAn);

    if (lSh && rSh) {
      const neckPos = new THREE.Vector3().addVectors(lSh, rSh).multiplyScalar(0.5);
      neckPos.y += 0.15; setJoint('neck', neckPos);
      const headPos = neckPos.clone(); headPos.y += 0.32;
      if (nose) { headPos.x = nose.x * 0.3 + neckPos.x * 0.7; headPos.z = nose.z * 0.4; }
      setJoint('head', headPos);
    }
  }

  function resizeThree() {
    const panel = document.querySelector('.avatar-panel');
    const w = panel.offsetWidth, h = panel.offsetHeight;
    renderer.setSize(w, h, false);
    camera3d.aspect = w / h;
    camera3d.updateProjectionMatrix();
  }

  initialized = true;
  return { render, resize: resizeThree };

  function render(poseResults) {
    if (!initialized) return;
    if (!poseResults) {
      // idle motion
      const t = performance.now() * 0.001;
      const idle = Math.sin(t) * 0.04;
      joints['lElbow'].position.y = smoothed['lElbow'].y + idle;
      joints['rElbow'].position.y = smoothed['rElbow'].y - idle;
      joints['head'].position.x = Math.sin(t * 0.5) * 0.03;
    } else {
      applyPose(poseResults.poseLandmarks);
    }
    updateBones();
    renderer.render(scene, camera3d);
  }
}
