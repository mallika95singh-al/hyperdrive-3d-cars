(() => {
  'use strict';

  // --- Car Definitions ---
  const CARS = {
    aether: {
      name: 'Aether White EV',
      bodyColor: 0xf4f7fb,
      secondaryColor: 0x162032,
      accentColor: 0x00f0ff,
      headlightColor: 0xffd166,
      metalness: 0.55,
      roughness: 0.18,
      maxSpeed: 335,
      accelRate: 62,
      isHover: false,
      baseFreq: 95,
      aeroLabel: 'ACTIVE AERO'
    },
    mirage: {
      name: 'Mirage Chrome Hover',
      bodyColor: 0xdbe7f3,
      secondaryColor: 0x334155,
      accentColor: 0x72efdd,
      headlightColor: 0xe0f7ff,
      metalness: 0.96,
      roughness: 0.06,
      maxSpeed: 360,
      accelRate: 68,
      isHover: true,
      baseFreq: 130,
      aeroLabel: 'MAG-LEV HOVER'
    },
    aurelia: {
      name: 'Aurelia Gold Luxury',
      bodyColor: 0xf8fafc,
      secondaryColor: 0x090b10,
      accentColor: 0xffaa00,
      headlightColor: 0xffbe3b,
      metalness: 0.72,
      roughness: 0.15,
      maxSpeed: 345,
      accelRate: 64,
      isHover: false,
      baseFreq: 72,
      aeroLabel: 'TWIN-VORTEX'
    }
  };

  const GEAR_RATIOS = {
    P: 0, R: -0.45, N: 0, D: 1.0,
    '1': 0.28, '2': 0.46, '3': 0.64, '4': 0.80, '5': 0.94, '6': 1.08
  };

  const TRACKS = [
    { title: 'Synthwave Overdrive // 128 BPM', notes: [110, 130.81, 146.83, 164.81] },
    { title: 'Neon Horizon // 118 BPM', notes: [98, 123.47, 146.83, 196] },
    { title: 'Aether Pulse // 134 BPM', notes: [130.81, 155.56, 174.61, 196] }
  ];

  // --- Simulation State ---
  const state = {
    carId: 'aether',
    camMode: 'cockpit', // 'cockpit' | 'chase'
    engineRunning: false,
    transMode: 'auto', // 'auto' | 'manual'
    gear: 'P',
    speed: 0, // km/h (can be negative in R)
    rpm: 0,
    battery: 98,
    distanceKm: 0,
    steerAngle: 0, // -1 to 1
    lateralX: 0, // -5.5 to 5.5
    pedals: { clutch: false, brake: false, accel: false },
    keys: {},
    musicPlaying: false,
    trackIndex: 0,
    volume: 0.65,
    climate: { temp: 21, fan: 3, ac: true, dual: true },
    neonColor: 0x00f0ff
  };

  // --- DOM Elements ---
  const canvas = document.getElementById('sim-canvas');
  const speedValEl = document.getElementById('speed-value');
  const rpmValEl = document.getElementById('rpm-value');
  const speedArcEl = document.getElementById('speed-arc');
  const rpmArcEl = document.getElementById('rpm-arc');
  const gearDisplayEl = document.getElementById('gear-display');
  const transModeTagEl = document.getElementById('trans-mode-tag');
  const engineBtn = document.getElementById('engine-btn');
  const engineBtnText = document.getElementById('engine-btn-text');
  const batteryFillEl = document.getElementById('battery-fill');
  const batteryPctEl = document.getElementById('battery-pct');
  const steerWheelEl = document.getElementById('steering-wheel');
  const steerReadoutEl = document.getElementById('steer-readout');
  const gearWarningEl = document.getElementById('gear-warning');
  const camToggleBtn = document.getElementById('cam-toggle-btn');
  const camLabelEl = document.getElementById('cam-label');
  const eqLeftEl = document.getElementById('eq-left');
  const eqRightEl = document.getElementById('eq-right');
  const audioStatusEl = document.getElementById('audio-status');
  const musicToggleBtn = document.getElementById('music-toggle');
  const mediaPlayBtn = document.getElementById('media-play-btn');
  const volumeSlider = document.getElementById('volume-slider');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const minimapCtx = minimapCanvas.getContext('2d');

  // --- Web Audio API Engine & Synth Music ---
  let audioCtx = null;
  let masterGain = null;
  let engineOsc = null;
  let engineSubOsc = null;
  let engineGain = null;
  let musicInterval = null;
  let musicStep = 0;

  function initAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = state.volume;
    masterGain.connect(audioCtx.destination);

    engineGain = audioCtx.createGain();
    engineGain.gain.value = 0;
    engineGain.connect(masterGain);

    engineOsc = audioCtx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 80;

    engineSubOsc = audioCtx.createOscillator();
    engineSubOsc.type = 'triangle';
    engineSubOsc.frequency.value = 40;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    engineOsc.connect(filter);
    engineSubOsc.connect(filter);
    filter.connect(engineGain);

    engineOsc.start();
    engineSubOsc.start();
  }

  function playClickSound(freq = 520, dur = 0.06) {
    initAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    g.gain.setValueAtTime(0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  }

  function updateEngineAudio() {
    if (!audioCtx || !engineGain) return;
    const car = CARS[state.carId];
    if (!state.engineRunning) {
      engineGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
      return;
    }
    const rpmNorm = Math.min(1, state.rpm / 9000);
    const freq = car.baseFreq + rpmNorm * 240;
    engineOsc.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.05);
    engineSubOsc.frequency.setTargetAtTime(freq * 0.5, audioCtx.currentTime, 0.05);
    engineGain.gain.setTargetAtTime(0.06 + rpmNorm * 0.14, audioCtx.currentTime, 0.05);
  }

  function toggleMusic() {
    initAudio();
    state.musicPlaying = !state.musicPlaying;
    if (state.musicPlaying) {
      musicToggleBtn.textContent = '⏸ Pause Synth';
      audioStatusEl.textContent = 'PLAYING';
      eqLeftEl.classList.add('active');
      eqRightEl.classList.add('active');
      startMusicLoop();
    } else {
      musicToggleBtn.textContent = '▶ Synth Music';
      audioStatusEl.textContent = state.engineRunning ? 'ENGINE' : 'STANDBY';
      eqLeftEl.classList.remove('active');
      eqRightEl.classList.remove('active');
      if (musicInterval) clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  function startMusicLoop() {
    if (musicInterval) clearInterval(musicInterval);
    musicInterval = setInterval(() => {
      if (!audioCtx || !state.musicPlaying) return;
      const track = TRACKS[state.trackIndex];
      const baseNote = track.notes[musicStep % track.notes.length];
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = musicStep % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(baseNote * (musicStep % 4 === 3 ? 2 : 1), audioCtx.currentTime);
      g.gain.setValueAtTime(0.11, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.34);
      osc.connect(g);
      g.connect(masterGain);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.36);
      musicStep++;
    }, 240);
  }

  // --- Three.js 3D Highway World ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040711);
  scene.fog = new THREE.FogExp2(0x050a18, 0.0085);

  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 600);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lights
  const ambientLight = new THREE.AmbientLight(0x6b8cae, 0.85);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
  dirLight.position.set(18, 35, 20);
  scene.add(dirLight);
  const neonPointLight = new THREE.PointLight(0x00f0ff, 2.2, 45);
  neonPointLight.position.set(0, 4, -8);
  scene.add(neonPointLight);

  // Starfield Sky
  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 900; i++) {
    starPos.push((Math.random() - 0.5) * 450, Math.random() * 140 + 15, (Math.random() - 0.5) * 500);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xaad8ff, size: 0.7 }));
  scene.add(stars);

  // Infinite Road Surface
  const roadGeo = new THREE.PlaneGeometry(18, 500);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.4, metalness: 0.3 });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.z = -180;
  scene.add(road);

  // Scrolling Road Segments (Lane dashes, neon pillars, cyber buildings)
  const worldObjects = [];
  const pillarMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  const laneMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0e172a, roughness: 0.5, metalness: 0.6 });

  for (let i = 0; i < 36; i++) {
    const zPos = -i * 14;
    const segGroup = new THREE.Group();
    segGroup.position.z = zPos;

    // Center & Side Lane Dashes
    const dashL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 5.5), laneMat);
    dashL.position.set(-3, 0.02, 0);
    const dashR = dashL.clone();
    dashR.position.set(3, 0.02, 0);
    segGroup.add(dashL, dashR);

    // Edge Neon Rails
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 14), pillarMat);
    railL.position.set(-8.8, 0.08, 0);
    const railR = railL.clone();
    railR.position.set(8.8, 0.08, 0);
    segGroup.add(railL, railR);

    // Glowing Neon Pillars
    if (i % 2 === 0) {
      const pL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.5, 0.35), pillarMat);
      pL.position.set(-9.5, 3.75, 0);
      const pR = pL.clone();
      pR.position.set(9.5, 3.75, 0);
      segGroup.add(pL, pR);
    }

    // Cyber-city Buildings on Horizon
    const hL = 12 + (i % 5) * 7;
    const bL = new THREE.Mesh(new THREE.BoxGeometry(9, hL, 9), bldgMat);
    bL.position.set(-19 - (i % 3) * 4, hL / 2, 0);
    const hR = 14 + ((i + 2) % 5) * 6;
    const bR = new THREE.Mesh(new THREE.BoxGeometry(9, hR, 9), bldgMat);
    bR.position.set(19 + ((i + 1) % 3) * 4, hR / 2, 0);
    segGroup.add(bL, bR);

    scene.add(segGroup);
    worldObjects.push(segGroup);
  }

  // --- Player Hypercar 3D Model ---
  const carGroup = new THREE.Group();
  scene.add(carGroup);

  let bodyMat, secMat, accentMat, headMat;
  const wheels = [];
  const hoverRings = [];

  function buildCarModel(carId) {
    while (carGroup.children.length > 0) {
      carGroup.remove(carGroup.children[0]);
    }
    wheels.length = 0;
    hoverRings.length = 0;

    const cfg = CARS[carId];
    bodyMat = new THREE.MeshStandardMaterial({
      color: cfg.bodyColor, metalness: cfg.metalness, roughness: cfg.roughness
    });
    secMat = new THREE.MeshStandardMaterial({
      color: cfg.secondaryColor, metalness: 0.7, roughness: 0.25
    });
    accentMat = new THREE.MeshBasicMaterial({ color: cfg.accentColor });
    headMat = new THREE.MeshBasicMaterial({ color: cfg.headlightColor });

    // Main sculpted lower chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.52, 4.6), bodyMat);
    chassis.position.set(0, 0.55, 0);
    carGroup.add(chassis);

    // Aerodynamic Hood Slope (visible in Cockpit View!)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.26, 1.9), bodyMat);
    hood.position.set(0, 0.78, -1.25);
    hood.rotation.x = 0.09;
    carGroup.add(hood);

    // Cockpit Canopy
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.48, 1.9), secMat);
    cabin.position.set(0, 1.02, 0.25);
    carGroup.add(cabin);

    // Wraparound Headlights
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.09, 0.14), headMat);
    hlL.position.set(-0.68, 0.65, -2.31);
    const hlR = hlL.clone();
    hlR.position.x = 0.68;
    carGroup.add(hlL, hlR);

    // Side Glow / Intakes
    const intakeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.4), accentMat);
    intakeL.position.set(-1.1, 0.56, 0);
    const intakeR = intakeL.clone();
    intakeR.position.x = 1.1;
    carGroup.add(intakeL, intakeR);

    // Rear Wing
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.42), secMat);
    wing.position.set(0, 1.1, 2.05);
    carGroup.add(wing);

    // Wheels or Hover Thrusters
    const wheelPositions = [
      [-1.08, 0.36, -1.45], [1.08, 0.36, -1.45],
      [-1.08, 0.36, 1.45], [1.08, 0.36, 1.45]
    ];

    wheelPositions.forEach(([wx, wy, wz]) => {
      if (cfg.isHover) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 24), accentMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(wx, 0.22, wz);
        carGroup.add(ring);
        hoverRings.push(ring);
      } else {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 20), secMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, wy, wz);
        carGroup.add(w);
        wheels.push(w);
      }
    });
  }

  buildCarModel(state.carId);

  // --- UI & Controls Wiring ---
  function showGearWarning() {
    gearWarningEl.classList.remove('hidden');
    playClickSound(220, 0.15);
    clearTimeout(showGearWarning._t);
    showGearWarning._t = setTimeout(() => gearWarningEl.classList.add('hidden'), 2000);
  }

  function setGear(newGear) {
    if (state.transMode === 'manual' && !state.pedals.clutch && newGear !== state.gear) {
      showGearWarning();
      return;
    }
    state.gear = newGear;
    gearDisplayEl.textContent = newGear;
    document.querySelectorAll('.gear-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.gear === newGear);
    });
    playClickSound(440, 0.07);
  }

  function setTransMode(mode) {
    state.transMode = mode;
    transModeTagEl.textContent = mode.toUpperCase();
    document.getElementById('mode-auto').classList.toggle('active', mode === 'auto');
    document.getElementById('mode-manual').classList.toggle('active', mode === 'manual');
    document.getElementById('auto-gear-grid').classList.toggle('hidden', mode !== 'auto');
    document.getElementById('manual-gear-grid').classList.toggle('hidden', mode !== 'manual');
    state.gear = mode === 'auto' ? 'P' : 'N';
    gearDisplayEl.textContent = state.gear;
    document.querySelectorAll('.gear-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.gear === state.gear);
    });
    playClickSound(580, 0.07);
  }

  function toggleEngine() {
    initAudio();
    state.engineRunning = !state.engineRunning;
    engineBtn.classList.toggle('running', state.engineRunning);
    engineBtnText.textContent = state.engineRunning ? 'STOP' : 'START';
    if (state.engineRunning) {
      playClickSound(320, 0.18);
      if (!state.musicPlaying) audioStatusEl.textContent = 'ENGINE';
    } else {
      playClickSound(180, 0.2);
      if (!state.musicPlaying) audioStatusEl.textContent = 'STANDBY';
    }
  }

  // Car Selector
  document.querySelectorAll('.car-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.carId = btn.dataset.car;
      document.querySelectorAll('.car-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      buildCarModel(state.carId);
      document.getElementById('diag-aero').textContent = CARS[state.carId].aeroLabel;
      playClickSound(640, 0.08);
    });
  });

  // Camera Toggle
  function toggleCamera() {
    state.camMode = state.camMode === 'cockpit' ? 'chase' : 'cockpit';
    camLabelEl.textContent = state.camMode === 'cockpit' ? 'Cockpit View' : 'Chase Cam';
    playClickSound(500, 0.06);
  }
  camToggleBtn.addEventListener('click', toggleCamera);

  // Help Toggle
  document.getElementById('help-toggle-btn').addEventListener('click', () => {
    document.getElementById('controls-toast').classList.toggle('hidden');
  });
  document.getElementById('close-help-btn').addEventListener('click', () => {
    document.getElementById('controls-toast').classList.add('hidden');
  });

  // Engine & Transmission
  engineBtn.addEventListener('click', toggleEngine);
  document.getElementById('mode-auto').addEventListener('click', () => setTransMode('auto'));
  document.getElementById('mode-manual').addEventListener('click', () => setTransMode('manual'));
  document.querySelectorAll('.gear-btn').forEach(btn => {
    btn.addEventListener('click', () => setGear(btn.dataset.gear));
  });

  // Pedals (Mouse & Touch)
  function bindPedal(id, key) {
    const el = document.getElementById(id);
    const down = (e) => {
      e.preventDefault();
      state.pedals[key] = true;
      el.classList.add('pressed');
      playClickSound(key === 'accel' ? 420 : key === 'brake' ? 260 : 350, 0.04);
    };
    const up = () => {
      state.pedals[key] = false;
      el.classList.remove('pressed');
    };
    el.addEventListener('mousedown', down);
    el.addEventListener('touchstart', down, { passive: false });
    window.addEventListener('mouseup', up);
    window.addEventListener('touchend', up);
  }
  bindPedal('pedal-clutch', 'clutch');
  bindPedal('pedal-brake', 'brake');
  bindPedal('pedal-accel', 'accel');

  // Steering Wheel Drag
  const steerContainer = document.getElementById('steering-container');
  let draggingSteer = false;
  let steerStartX = 0;

  steerContainer.addEventListener('mousedown', (e) => {
    draggingSteer = true;
    steerStartX = e.clientX;
  });
  steerContainer.addEventListener('touchstart', (e) => {
    draggingSteer = true;
    steerStartX = e.touches[0].clientX;
  }, { passive: true });

  window.addEventListener('mousemove', (e) => {
    if (!draggingSteer) return;
    const dx = e.clientX - steerStartX;
    state.steerAngle = Math.max(-1, Math.min(1, dx / 75));
  });
  window.addEventListener('touchmove', (e) => {
    if (!draggingSteer) return;
    const dx = e.touches[0].clientX - steerStartX;
    state.steerAngle = Math.max(-1, Math.min(1, dx / 75));
  }, { passive: true });
  window.addEventListener('mouseup', () => { draggingSteer = false; });
  window.addEventListener('touchend', () => { draggingSteer = false; });

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    state.keys[k] = true;
    if (k === 'w' || e.key === 'ArrowUp') {
      state.pedals.accel = true;
      document.getElementById('pedal-accel').classList.add('pressed');
    }
    if (k === 's' || e.key === 'ArrowDown') {
      state.pedals.brake = true;
      document.getElementById('pedal-brake').classList.add('pressed');
    }
    if (k === 'c') {
      state.pedals.clutch = true;
      document.getElementById('pedal-clutch').classList.add('pressed');
    }
    if (k === 'enter') toggleEngine();
    if (k === 'v') toggleCamera();
    if (k === 'm') toggleMusic();

    if (k === 'e' || e.key === 'Shift') {
      const order = state.transMode === 'auto' ? ['P', 'R', 'N', 'D'] : ['R', 'N', '1', '2', '3', '4', '5', '6'];
      const idx = order.indexOf(state.gear);
      if (idx < order.length - 1) setGear(order[idx + 1]);
    }
    if (k === 'q') {
      const order = state.transMode === 'auto' ? ['P', 'R', 'N', 'D'] : ['R', 'N', '1', '2', '3', '4', '5', '6'];
      const idx = order.indexOf(state.gear);
      if (idx > 0) setGear(order[idx - 1]);
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    state.keys[k] = false;
    if (k === 'w' || e.key === 'ArrowUp') {
      state.pedals.accel = false;
      document.getElementById('pedal-accel').classList.remove('pressed');
    }
    if (k === 's' || e.key === 'ArrowDown') {
      state.pedals.brake = false;
      document.getElementById('pedal-brake').classList.remove('pressed');
    }
    if (k === 'c') {
      state.pedals.clutch = false;
      document.getElementById('pedal-clutch').classList.remove('pressed');
    }
  });

  // Audio & Infotainment Controls
  musicToggleBtn.addEventListener('click', toggleMusic);
  mediaPlayBtn.addEventListener('click', toggleMusic);
  volumeSlider.addEventListener('input', (e) => {
    state.volume = Number(e.target.value) / 100;
    if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(state.volume, audioCtx.currentTime, 0.05);
  });

  document.getElementById('prev-track').addEventListener('click', () => {
    state.trackIndex = (state.trackIndex - 1 + TRACKS.length) % TRACKS.length;
    document.getElementById('track-title').textContent = TRACKS[state.trackIndex].title;
  });
  document.getElementById('next-track').addEventListener('click', () => {
    state.trackIndex = (state.trackIndex + 1) % TRACKS.length;
    document.getElementById('track-title').textContent = TRACKS[state.trackIndex].title;
  });

  // Infotainment App Tabs
  document.querySelectorAll('.app-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.app-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.app-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`app-${tab.dataset.app}`).classList.add('active');
      playClickSound(600, 0.04);
    });
  });

  // Climate App
  document.getElementById('temp-down').addEventListener('click', () => {
    state.climate.temp = Math.max(16, state.climate.temp - 1);
    document.getElementById('temp-val').textContent = `${state.climate.temp}°C`;
  });
  document.getElementById('temp-up').addEventListener('click', () => {
    state.climate.temp = Math.min(28, state.climate.temp + 1);
    document.getElementById('temp-val').textContent = `${state.climate.temp}°C`;
  });
  document.getElementById('fan-slider').addEventListener('input', (e) => {
    state.climate.fan = Number(e.target.value);
    document.getElementById('fan-val').textContent = state.climate.fan;
  });
  document.getElementById('ac-toggle').addEventListener('click', (e) => {
    state.climate.ac = !state.climate.ac;
    e.target.classList.toggle('active', state.climate.ac);
    e.target.textContent = state.climate.ac ? 'A/C ON' : 'A/C OFF';
  });
  document.getElementById('dual-toggle').addEventListener('click', (e) => {
    state.climate.dual = !state.climate.dual;
    e.target.classList.toggle('active', state.climate.dual);
  });

  // Lighting / Neon Mode App
  const THEME_HEX = {
    cyan: 0x00f0ff,
    gold: 0xffbe3b,
    chrome: 0xd8ecff,
    amber: 0xff7b00
  };
  document.querySelectorAll('.neon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      document.body.className = `theme-${theme}`;
      document.querySelectorAll('.neon-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const hex = THEME_HEX[theme] || 0x00f0ff;
      pillarMat.color.setHex(hex);
      neonPointLight.color.setHex(hex);
      playClickSound(700, 0.06);
    });
  });

  // Mini-map Renderer
  function drawMinimap() {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    minimapCtx.clearRect(0, 0, w, h);

    // Road lanes
    minimapCtx.fillStyle = '#0c1629';
    minimapCtx.fillRect(45, 0, 80, h);
    minimapCtx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
    minimapCtx.setLineDash([8, 6]);
    minimapCtx.lineDashOffset = -(state.distanceKm * 400) % 14;
    minimapCtx.beginPath();
    minimapCtx.moveTo(w / 2, 0);
    minimapCtx.lineTo(w / 2, h);
    minimapCtx.stroke();
    minimapCtx.setLineDash([]);

    // Player Car Arrow
    const cx = w / 2 + (state.lateralX / 6) * 32;
    const cy = h - 24;
    minimapCtx.save();
    minimapCtx.translate(cx, cy);
    minimapCtx.rotate(state.steerAngle * 0.35);
    minimapCtx.fillStyle = '#00f0ff';
    minimapCtx.beginPath();
    minimapCtx.moveTo(0, -10);
    minimapCtx.lineTo(7, 8);
    minimapCtx.lineTo(-7, 8);
    minimapCtx.closePath();
    minimapCtx.fill();
    minimapCtx.restore();
  }

  // --- Main Physics & Render Loop ---
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Steering Input
    if (!draggingSteer) {
      if (state.keys['a'] || state.keys['arrowleft']) {
        state.steerAngle = Math.max(-1, state.steerAngle - dt * 2.8);
      } else if (state.keys['d'] || state.keys['arrowright']) {
        state.steerAngle = Math.min(1, state.steerAngle + dt * 2.8);
      } else {
        state.steerAngle *= Math.pow(0.04, dt);
      }
    }

    const car = CARS[state.carId];
    const ratio = GEAR_RATIOS[state.gear] || 0;

    // Acceleration & Braking Physics
    if (state.engineRunning && state.gear !== 'P' && state.gear !== 'N' && !state.pedals.clutch) {
      if (state.pedals.accel) {
        const targetMax = car.maxSpeed * Math.abs(ratio);
        if (ratio > 0) {
          state.speed = Math.min(targetMax, state.speed + car.accelRate * dt);
        } else if (ratio < 0) {
          state.speed = Math.max(-85, state.speed - 45 * dt);
        }
      } else {
        // Aerodynamic drag
        state.speed *= Math.pow(0.68, dt);
        if (Math.abs(state.speed) < 0.4) state.speed = 0;
      }
    } else {
      state.speed *= Math.pow(0.6, dt);
      if (Math.abs(state.speed) < 0.4) state.speed = 0;
    }

    if (state.pedals.brake) {
      const decel = 140 * dt;
      if (state.speed > 0) state.speed = Math.max(0, state.speed - decel);
      else if (state.speed < 0) state.speed = Math.min(0, state.speed + decel);
    }

    // RPM Calculation
    if (!state.engineRunning) {
      state.rpm = Math.max(0, state.rpm - 5000 * dt);
    } else if (state.gear === 'P' || state.gear === 'N' || state.pedals.clutch) {
      const targetRpm = state.pedals.accel ? 7800 : 950;
      state.rpm += (targetRpm - state.rpm) * Math.min(1, dt * 6);
    } else {
      const speedNorm = Math.abs(state.speed) / (car.maxSpeed * Math.max(0.25, Math.abs(ratio)));
      const targetRpm = Math.min(9000, 1100 + speedNorm * 7600);
      state.rpm += (targetRpm - state.rpm) * Math.min(1, dt * 8);
    }

    // Lateral Movement
    const speedFactor = Math.min(1, Math.abs(state.speed) / 45);
    state.lateralX = Math.max(-5.8, Math.min(5.8, state.lateralX + state.steerAngle * speedFactor * dt * 7.5));
    state.distanceKm += Math.abs(state.speed) * (dt / 3600);

    // Battery drain & regen
    if (state.engineRunning && state.pedals.accel && Math.abs(state.speed) > 5) {
      state.battery = Math.max(5, state.battery - dt * 0.08);
    } else if (state.pedals.brake && Math.abs(state.speed) > 10) {
      state.battery = Math.min(100, state.battery + dt * 0.05);
    }

    // Move 3D World Objects
    const worldSpeed = state.speed * 0.24 * dt;
    worldObjects.forEach(obj => {
      obj.position.z += worldSpeed;
      if (obj.position.z > 20) obj.position.z -= 36 * 14;
      if (obj.position.z < -36 * 14 + 20) obj.position.z += 36 * 14;
    });

    // Update Car Position & Hover Bobbing
    carGroup.position.x = state.lateralX;
    carGroup.rotation.y = -state.steerAngle * 0.12;
    carGroup.rotation.z = -state.steerAngle * 0.04;
    if (car.isHover) {
      carGroup.position.y = 0.28 + Math.sin(now * 0.004) * 0.08;
      hoverRings.forEach(r => { r.rotation.z += dt * 4; });
    } else {
      carGroup.position.y = 0;
      wheels.forEach(w => { w.rotation.x -= worldSpeed * 1.4; });
    }

    // Update Camera
    if (state.camMode === 'cockpit') {
      camera.position.set(carGroup.position.x, carGroup.position.y + 1.24, 0.15);
      camera.lookAt(carGroup.position.x + state.steerAngle * 2.2, carGroup.position.y + 0.95, -24);
    } else {
      camera.position.set(carGroup.position.x * 0.85, carGroup.position.y + 2.6, 6.2);
      camera.lookAt(carGroup.position.x, carGroup.position.y + 0.8, -12);
    }

    // Update UI Readouts
    const absSpeed = Math.round(Math.abs(state.speed));
    speedValEl.textContent = absSpeed;
    rpmValEl.textContent = (state.rpm / 1000).toFixed(1);
    speedArcEl.style.strokeDashoffset = 142 - (Math.min(absSpeed, 360) / 360) * 142;
    rpmArcEl.style.strokeDashoffset = 142 - (Math.min(state.rpm, 9000) / 9000) * 142;

    steerWheelEl.style.transform = `rotate(${Math.round(state.steerAngle * 115)}deg)`;
    steerReadoutEl.textContent = `${Math.round(state.steerAngle * 35)}°`;

    batteryFillEl.style.width = `${state.battery.toFixed(1)}%`;
    batteryPctEl.textContent = `${Math.round(state.battery)}%`;

    document.getElementById('nav-distance').textContent = `${state.distanceKm.toFixed(2)} km`;
    document.getElementById('nav-heading').textContent = `N ${String(Math.round((state.steerAngle * 35 + 360) % 360)).padStart(3, '0')}°`;
    document.getElementById('diag-temp').textContent = `${Math.round(38 + (state.rpm / 9000) * 34)}°C`;
    document.getElementById('diag-downforce').textContent = `${Math.round(absSpeed * 1.85)} kg`;

    updateEngineAudio();
    drawMinimap();
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  requestAnimationFrame(animate);
})();
