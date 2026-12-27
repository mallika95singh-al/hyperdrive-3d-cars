// HYPERDRIVE 3D - Interactive Three.js Hypercar Showroom
const CAR_MODELS = {
  phantom: {
    name: 'PHANTOM X9',
    subtitle: 'Quantum Aero Hypercar',
    speed: 428, accel: '1.85', hp: '1,850', range: '780',
    bars: { speed: 95, accel: 96, hp: 94, range: 82 },
    bodyScale: [1, 1, 1],
    wingHeight: 0.92,
    wingWidth: 2.05,
    cabinOffset: -0.15
  },
  cybervortex: {
    name: 'CYBERVORTEX GT',
    subtitle: 'Track-Spec Ground-Effect Beast',
    speed: 405, accel: '1.98', hp: '1,680', range: '690',
    bars: { speed: 88, accel: 90, hp: 86, range: 72 },
    bodyScale: [1.06, 0.92, 1.04],
    wingHeight: 1.06,
    wingWidth: 2.25,
    cabinOffset: -0.25
  },
  solaris: {
    name: 'SOLARIS EV-R',
    subtitle: 'Graphene Solar Endurance Hypercar',
    speed: 392, accel: '2.10', hp: '1,520', range: '920',
    bars: { speed: 84, accel: 85, hp: 80, range: 98 },
    bodyScale: [0.98, 1.02, 1.06],
    wingHeight: 0.82,
    wingWidth: 1.85,
    cabinOffset: -0.05
  }
};

const LIGHTING_PRESETS = {
  cyberpunk: {
    bg: 0x05070e,
    fog: 0x05070e,
    ambient: 0x1e293b,
    ambientInt: 1.1,
    keyColor: 0x00f3ff,
    keyInt: 3.2,
    fillColor: 0xff007f,
    fillInt: 2.6,
    rimColor: 0x8b5cf6,
    rimInt: 2.2
  },
  studio: {
    bg: 0x141824,
    fog: 0x141824,
    ambient: 0xffffff,
    ambientInt: 1.8,
    keyColor: 0xffffff,
    keyInt: 3.0,
    fillColor: 0xdbeafe,
    fillInt: 2.0,
    rimColor: 0x93c5fd,
    rimInt: 1.8
  },
  sunset: {
    bg: 0x1a0b1c,
    fog: 0x1a0b1c,
    ambient: 0x4c1d24,
    ambientInt: 1.2,
    keyColor: 0xff6b2b,
    keyInt: 3.4,
    fillColor: 0xff007f,
    fillInt: 2.2,
    rimColor: 0xfbbf24,
    rimInt: 2.4
  }
};

const CAMERA_VIEWS = {
  orbit: { theta: 0.72, phi: 1.18, radius: 7.4 },
  front: { theta: 0.0, phi: 1.32, radius: 6.4 },
  rear:  { theta: Math.PI, phi: 1.30, radius: 6.5 },
  side:  { theta: Math.PI / 2, phi: 1.38, radius: 7.2 },
  top:   { theta: 0.01, phi: 0.28, radius: 8.6 }
};

// State
let currentModelKey = 'phantom';
let currentPaintColor = new THREE.Color('#00f3ff');
let targetPaintColor = new THREE.Color('#00f3ff');
let autoRotate = true;

// Orbit Camera State with Smooth Damping
const camState = {
  theta: CAMERA_VIEWS.orbit.theta,
  phi: CAMERA_VIEWS.orbit.phi,
  radius: CAMERA_VIEWS.orbit.radius,
  targetTheta: CAMERA_VIEWS.orbit.theta,
  targetPhi: CAMERA_VIEWS.orbit.phi,
  targetRadius: CAMERA_VIEWS.orbit.radius
};

// Scene Setup
const canvas = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(LIGHTING_PRESETS.cyberpunk.bg);
scene.fog = new THREE.FogExp2(LIGHTING_PRESETS.cyberpunk.fog, 0.032);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 120);

// Lights
const ambientLight = new THREE.AmbientLight(0x1e293b, 1.1);
scene.add(ambientLight);

const keyLight = new THREE.SpotLight(0x00f3ff, 3.2, 40, Math.PI / 4, 0.5, 1);
keyLight.position.set(6, 8, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const fillLight = new THREE.PointLight(0xff007f, 2.6, 25);
fillLight.position.set(-6, 3.5, -4);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0x8b5cf6, 2.2, 25);
rimLight.position.set(0, 5, -7);
scene.add(rimLight);

// Reflective Floor & Neon Grid
const floorGeo = new THREE.CircleGeometry(32, 64);
const floorMat = new THREE.MeshStandardMaterial({
  color: 0x070b14,
  metalness: 0.85,
  roughness: 0.22
});
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const gridHelper = new THREE.GridHelper(48, 48, 0x00f3ff, 0x162447);
gridHelper.position.y = 0.01;
gridHelper.material.opacity = 0.35;
gridHelper.material.transparent = true;
scene.add(gridHelper);

// Turntable Platform
const turntableGroup = new THREE.Group();
scene.add(turntableGroup);

const discGeo = new THREE.CylinderGeometry(3.5, 3.7, 0.12, 64);
const discMat = new THREE.MeshStandardMaterial({
  color: 0x0d1324,
  metalness: 0.9,
  roughness: 0.2
});
const turntableDisc = new THREE.Mesh(discGeo, discMat);
turntableDisc.position.y = 0.06;
turntableDisc.receiveShadow = true;
turntableGroup.add(turntableDisc);

const ringGeo = new THREE.TorusGeometry(3.52, 0.035, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
const turntableRing = new THREE.Mesh(ringGeo, ringMat);
turntableRing.rotation.x = Math.PI / 2;
turntableRing.position.y = 0.12;
turntableGroup.add(turntableRing);

// Floating Starfield / Particles
const particleCount = 450;
const particleGeo = new THREE.BufferGeometry();
const particlePos = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  particlePos[i * 3] = (Math.random() - 0.5) * 42;
  particlePos[i * 3 + 1] = Math.random() * 14 + 0.5;
  particlePos[i * 3 + 2] = (Math.random() - 0.5) * 42;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0x00f3ff,
  size: 0.07,
  transparent: true,
  opacity: 0.65
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// Procedural Futuristic Hypercar Builder
const carGroup = new THREE.Group();
carGroup.position.y = 0.12;
turntableGroup.add(carGroup);

const bodyPaintMat = new THREE.MeshPhysicalMaterial({
  color: currentPaintColor,
  metalness: 0.78,
  roughness: 0.18,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08
});

const carbonMat = new THREE.MeshStandardMaterial({
  color: 0x111827,
  metalness: 0.6,
  roughness: 0.45
});

const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x0b132b,
  metalness: 0.2,
  roughness: 0.05,
  transparent: true,
  opacity: 0.78,
  clearcoat: 1.0
});

const headlightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
const underglowMat = new THREE.MeshBasicMaterial({
  color: 0x00f3ff,
  transparent: true,
  opacity: 0.45,
  side: THREE.DoubleSide
});

const wheels = [];
let spoilerGroup;
let cabinMesh;

function buildHypercar() {
  // Lower Aero Chassis
  const chassisGeo = new THREE.BoxGeometry(2.05, 0.42, 4.65);
  const chassis = new THREE.Mesh(chassisGeo, bodyPaintMat);
  chassis.position.set(0, 0.48, 0);
  chassis.castShadow = true;
  carGroup.add(chassis);

  // Sculpted Front Nose Slope
  const noseGeo = new THREE.BoxGeometry(1.92, 0.28, 1.35);
  const nose = new THREE.Mesh(noseGeo, bodyPaintMat);
  nose.position.set(0, 0.41, 1.85);
  nose.rotation.x = 0.18;
  nose.castShadow = true;
  carGroup.add(nose);

  // Front Carbon Splitter
  const splitterGeo = new THREE.BoxGeometry(2.14, 0.06, 0.55);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.23, 2.38);
  carGroup.add(splitter);

  // Side Skirts
  [-1.04, 1.04].forEach((xPos) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.7), carbonMat);
    skirt.position.set(xPos, 0.26, 0);
    carGroup.add(skirt);
  });

  // Cockpit Glass Canopy
  const cabinGeo = new THREE.BoxGeometry(1.42, 0.46, 2.15);
  cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.position.set(0, 0.84, -0.15);
  cabinMesh.castShadow = true;
  carGroup.add(cabinMesh);

  // Roof Aero Spine
  const spineGeo = new THREE.BoxGeometry(0.18, 0.1, 1.3);
  const spine = new THREE.Mesh(spineGeo, bodyPaintMat);
  spine.position.set(0, 1.08, -0.55);
  carGroup.add(spine);

  // Rear Diffuser
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.22, 0.45), carbonMat);
  diffuser.position.set(0, 0.29, -2.28);
  carGroup.add(diffuser);

  // Active Rear Spoiler
  spoilerGroup = new THREE.Group();
  spoilerGroup.position.set(0, 0.92, -2.18);
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 0.38), carbonMat);
  wingBlade.rotation.x = 0.12;
  wingBlade.castShadow = true;
  spoilerGroup.add(wingBlade);

  [-0.65, 0.65].forEach((xPos) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.22), carbonMat);
    strut.position.set(xPos, -0.16, 0.05);
    spoilerGroup.add(strut);
  });
  carGroup.add(spoilerGroup);

  // Glowing LED Headlights
  [-0.68, 0.68].forEach((xPos) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.12), headlightMat);
    hl.position.set(xPos, 0.49, 2.46);
    hl.rotation.y = xPos > 0 ? -0.18 : 0.18;
    carGroup.add(hl);
  });

  // Full-Width Neon Taillight Bar
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.08), taillightMat);
  tailBar.position.set(0, 0.58, -2.35);
  carGroup.add(tailBar);

  // Underglow Neon Plane & Light
  const underglow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.1), underglowMat);
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.04;
  carGroup.add(underglow);

  const underLight = new THREE.PointLight(0x00f3ff, 1.5, 4.5);
  underLight.position.set(0, 0.15, 0);
  carGroup.add(underLight);

  // 4 Spinning Alloy Wheels with Brake Discs
  const wheelPositions = [
    [-1.02, 0.38, 1.48],
    [1.02, 0.38, 1.48],
    [-1.02, 0.38, -1.48],
    [1.02, 0.38, -1.48]
  ];

  wheelPositions.forEach(([wx, wy, wz]) => {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(wx, wy, wz);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.28, 32),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 })
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelPivot.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.29, 16),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.15 })
    );
    rim.rotation.z = Math.PI / 2;
    wheelPivot.add(rim);

    const brakeDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.30, 16),
      new THREE.MeshBasicMaterial({ color: 0x00f3ff })
    );
    brakeDisc.rotation.z = Math.PI / 2;
    wheelPivot.add(brakeDisc);

    carGroup.add(wheelPivot);
    wheels.push(wheelPivot);
  });
}

buildHypercar();

// Pointer & Touch Orbit Controls
let isDragging = false;
let prevX = 0;
let prevY = 0;

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  prevX = e.clientX;
  prevY = e.clientY;
  camState.targetTheta -= dx * 0.007;
  camState.targetPhi = Math.max(0.22, Math.min(1.48, camState.targetPhi - dy * 0.006));
});

window.addEventListener('pointerup', () => { isDragging = false; });

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  camState.targetRadius = Math.max(4.5, Math.min(12.5, camState.targetRadius + e.deltaY * 0.005));
}, { passive: false });

// UI Interaction Handlers
function selectCarModel(key) {
  const data = CAR_MODELS[key];
  if (!data) return;
  currentModelKey = key;

  document.getElementById('car-title').textContent = data.name;
  document.getElementById('car-subtitle').textContent = data.subtitle;
  document.getElementById('spec-speed').textContent = data.speed;
  document.getElementById('spec-accel').textContent = data.accel;
  document.getElementById('spec-hp').textContent = data.hp;
  document.getElementById('spec-range').textContent = data.range;

  document.getElementById('bar-speed').style.width = `${data.bars.speed}%`;
  document.getElementById('bar-accel').style.width = `${data.bars.accel}%`;
  document.getElementById('bar-hp').style.width = `${data.bars.hp}%`;
  document.getElementById('bar-range').style.width = `${data.bars.range}%`;

  document.querySelectorAll('.model-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.model === key);
  });

  // Smoothly update car geometry proportions
  carGroup.scale.set(...data.bodyScale);
  if (spoilerGroup) {
    spoilerGroup.position.y = data.wingHeight;
    spoilerGroup.scale.x = data.wingWidth / 2.05;
  }
  if (cabinMesh) {
    cabinMesh.position.z = data.cabinOffset;
  }
}

document.querySelectorAll('.model-btn').forEach((btn) => {
  btn.addEventListener('click', () => selectCarModel(btn.dataset.model));
});

document.querySelectorAll('.car-card').forEach((card) => {
  card.addEventListener('click', () => {
    selectCarModel(card.dataset.selectModel);
    document.getElementById('showroom').scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelectorAll('.swatch').forEach((swatch) => {
  swatch.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    swatch.classList.add('active');
    targetPaintColor.set(swatch.dataset.color);
    underglowMat.color.set(swatch.dataset.color);
    ringMat.color.set(swatch.dataset.color);
  });
});

document.querySelectorAll('.light-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.light-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const p = LIGHTING_PRESETS[btn.dataset.light];
    scene.background.setHex(p.bg);
    scene.fog.color.setHex(p.fog);
    ambientLight.color.setHex(p.ambient);
    ambientLight.intensity = p.ambientInt;
    keyLight.color.setHex(p.keyColor);
    keyLight.intensity = p.keyInt;
    fillLight.color.setHex(p.fillColor);
    fillLight.intensity = p.fillInt;
    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimInt;
  });
});

document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const view = CAMERA_VIEWS[btn.dataset.view];
    camState.targetTheta = view.theta;
    camState.targetPhi = view.phi;
    camState.targetRadius = view.radius;
  });
});

const autoRotateBtn = document.getElementById('auto-rotate-btn');
autoRotateBtn.addEventListener('click', () => {
  autoRotate = !autoRotate;
  autoRotateBtn.classList.toggle('active', autoRotate);
  autoRotateBtn.setAttribute('aria-pressed', String(autoRotate));
});

// Comparison Table Metric Filter
document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const metric = btn.dataset.metric;
    document.querySelectorAll('.compare-table tbody tr').forEach((row) => {
      const show = metric === 'all' || row.dataset.cat === metric;
      row.classList.toggle('hidden-row', !show);
    });
  });
});

// Window Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  // Smooth Paint Transition
  currentPaintColor.lerp(targetPaintColor, 0.08);
  bodyPaintMat.color.copy(currentPaintColor);

  // Turntable & Wheel Spin
  if (autoRotate && !isDragging) {
    turntableGroup.rotation.y += dt * 0.35;
  }
  wheels.forEach((w) => {
    w.rotation.x += dt * 2.2;
  });

  // Particle Drift
  particles.rotation.y += dt * 0.03;

  // Smooth Camera Damping
  camState.theta += (camState.targetTheta - camState.theta) * 0.08;
  camState.phi += (camState.targetPhi - camState.phi) * 0.08;
  camState.radius += (camState.targetRadius - camState.radius) * 0.08;

  camera.position.x = camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
  camera.position.y = camState.radius * Math.cos(camState.phi) + 0.55;
  camera.position.z = camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
  camera.lookAt(0, 0.65, 0);

  renderer.render(scene, camera);
}

animate();
