import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const container = document.getElementById('app');
const btnExplode = document.getElementById('btn-explode');
const btnFinish = document.getElementById('btn-finish');
const finishLabel = btnFinish.querySelector('.lbl');
const explodeLabel = btnExplode.querySelector('.lbl');

// Scene & Renderer — Warm Architectural Gallery
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdad5cc);
scene.fog = new THREE.FogExp2(0xdad5cc, 0.055);

const cameraRig = new THREE.Group();
scene.add(cameraRig);
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 50);
cameraRig.add(camera);
camera.position.set(0.65, 1.38, 1.85);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.xr.enabled = true;
container.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1.06, -1.15);
controls.minDistance = 0.75;
controls.maxDistance = 4.6;
controls.update();

// Studio Gallery Lighting
scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c5, 1.0));

const keyLight = new THREE.DirectionalLight(0xfff6e8, 2.8);
keyLight.position.set(2.8, 4.5, 2.8);
keyLight.castShadow = true;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xdce6f5, 1.6);
rimLight.position.set(-2.8, 2.4, -1.6);
scene.add(rimLight);

// Architectural Plinth Stage
const stageGroup = new THREE.Group();
stageGroup.position.set(0, 0, -1.15);
scene.add(stageGroup);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 18),
  new THREE.MeshStandardMaterial({ color: 0xc9c2b8, roughness: 0.78, metalness: 0.02 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
stageGroup.add(floor);

const plinth = new THREE.Mesh(
  new THREE.BoxGeometry(0.92, 0.74, 0.62),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.04 })
);
plinth.position.y = 0.37;
plinth.castShadow = true;
plinth.receiveShadow = true;
stageGroup.add(plinth);

const plinthTrim = new THREE.Mesh(
  new THREE.BoxGeometry(0.94, 0.012, 0.64),
  new THREE.MeshStandardMaterial({ color: 0x9a7441, metalness: 0.9, roughness: 0.25 })
);
plinthTrim.position.y = 0.745;
stageGroup.add(plinthTrim);

// Finish Presets
const finishes = [
  {
    name: 'Rose Gold',
    metal: 0xc98f63, body: 0x262523, accent: 0xe3c28d, woofer: 0x18181a,
    specs: ['Anodized rose-copper grille & bezel', 'Matte obsidian acoustic enclosure', 'Brushed champagne brass trim']
  },
  {
    name: 'Brushed Steel',
    metal: 0xbec4ce, body: 0xd8d6d0, accent: 0xe6e9ef, woofer: 0x2a2d34,
    specs: ['Bead-blasted aluminum top plate', 'Warm stone-grey composite shell', 'Silver-satin woofer surround']
  },
  {
    name: 'Matte Onyx',
    metal: 0x2b2d33, body: 0x141416, accent: 0xd4ad6a, woofer: 0x0e0e10,
    specs: ['Stealth anodized charcoal chassis', 'Soft-touch acoustic baffle', '24k-tone gold indicator & trim']
  },
];
let finishIndex = 0;

const metalMat = new THREE.MeshStandardMaterial({ color: finishes[0].metal, metalness: 0.94, roughness: 0.22 });
const bodyMat = new THREE.MeshStandardMaterial({ color: finishes[0].body, metalness: 0.12, roughness: 0.62 });
const accentMat = new THREE.MeshStandardMaterial({ color: finishes[0].accent, metalness: 0.92, roughness: 0.18 });
const wooferMat = new THREE.MeshStandardMaterial({ color: finishes[0].woofer, metalness: 0.2, roughness: 0.48 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0x4e3627, metalness: 0.04, roughness: 0.72 });
const ledMat = new THREE.MeshBasicMaterial({ color: 0xffd089 });

// Studio Speaker Assembly (seated cleanly ON the plinth at y = 0.751)
const speakerGroup = new THREE.Group();
speakerGroup.position.set(0, 0.751, 0);
stageGroup.add(speakerGroup);

const explodableLayers = [];
function addLayer(obj, explodedY, explodedZ = 0) {
  obj.userData.homePos = obj.position.clone();
  obj.userData.explodedPos = new THREE.Vector3(
    obj.position.x,
    obj.position.y + explodedY,
    obj.position.z + explodedZ
  );
  speakerGroup.add(obj);
  explodableLayers.push(obj);
  return obj;
}

// 1. Solid Walnut Base Foot
const baseFoot = new THREE.Group();
const footDisc = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.42), woodMat);
footDisc.position.y = 0.0225;
footDisc.castShadow = true;
footDisc.receiveShadow = true;
baseFoot.add(footDisc);

const footRing = new THREE.Mesh(new THREE.BoxGeometry(0.448, 0.008, 0.428), accentMat);

footRing.position.y = 0.045;
baseFoot.add(footRing);
addLayer(baseFoot, 0, 0);

// 2. Main Acoustic Cube Cabinet (flat front face so drivers sit cleanly flush)
const coreBody = new THREE.Group();
const shell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.40), bodyMat);
shell.position.y = 0.27;
shell.castShadow = true;
shell.receiveShadow = true;
coreBody.add(shell);

// Subtle metallic trim frame around the front face
const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.432, 0.452, 0.012), accentMat);
frontTrim.position.set(0, 0.27, 0.201);
coreBody.add(frontTrim);

// Inset dark front baffle plate inside the trim
const bafflePlate = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.42, 0.014), bodyMat);
bafflePlate.position.set(0, 0.27, 0.204);
coreBody.add(bafflePlate);
addLayer(coreBody, 0.05, 0);

// 3. Front Woofer + Tweeter Driver Assembly
const driverGroup = new THREE.Group();
driverGroup.position.set(0, 0.23, 0.215);

const wooferRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 16, 48), metalMat);
driverGroup.add(wooferRing);

const wooferCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.038, 48, 1, true), new THREE.MeshStandardMaterial({ color: finishes[0].woofer, metalness: 0.2, roughness: 0.48, side: THREE.DoubleSide }));
wooferCone.rotation.x = -Math.PI / 2;
wooferCone.position.z = -0.012;
driverGroup.add(wooferCone);

const dustCap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 24, 16), accentMat);
dustCap.scale.z = 0.45;
dustCap.position.z = -0.008;
driverGroup.add(dustCap);

const tweeterRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 12, 32), metalMat);
tweeterRing.position.set(0, 0.165, 0);
driverGroup.add(tweeterRing);

const tweeterDome = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 16), wooferMat);
tweeterDome.scale.z = 0.5;
tweeterDome.position.set(0, 0.165, 0.002);
driverGroup.add(tweeterDome);
addLayer(driverGroup, 0.05, 0.24);

// 4. Front Protective Grille Ring
const grilleGroup = new THREE.Group();
grilleGroup.position.set(0, 0.23, 0.242);
const outerGrilleRing = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.006, 12, 48), accentMat);
grilleGroup.add(outerGrilleRing);
for (let i = -3; i <= 3; i++) {
  const barY = i * 0.032;
  const halfW = Math.sqrt(Math.max(0, 0.122 * 0.122 - barY * barY));
  if (halfW > 0.01) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.004, 0.004), accentMat);
    bar.position.y = barY;
    grilleGroup.add(bar);
  }
}
addLayer(grilleGroup, 0.05, 0.42);

// 5. Top Machined Control Cap & Illuminated Volume Ring
const topCap = new THREE.Group();
topCap.position.y = 0.506;

const capPlate = new THREE.Mesh(new THREE.BoxGeometry(0.424, 0.032, 0.404), metalMat);
capPlate.castShadow = true;
topCap.add(capPlate);

const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.005, 12, 48), ledMat);
ledRing.rotation.x = Math.PI / 2;
ledRing.position.y = 0.018;
topCap.add(ledRing);

const volumeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.074, 0.028, 48), bodyMat);
volumeDial.position.y = 0.028;
topCap.add(volumeDial);

const dialIndicator = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.006, 0.026), accentMat);
dialIndicator.position.set(0, 0.044, 0.032);
topCap.add(dialIndicator);
addLayer(topCap, 0.22, 0);

// Interaction State
let isExploded = false;
let explodeProgress = 0;

function toggleExplode() {
  isExploded = !isExploded;
  btnExplode.classList.toggle('active', isExploded);
  explodeLabel.textContent = isExploded ? 'Assemble Speaker' : 'Exploded View';
  vrExplodeBtn.userData.redraw(isExploded ? '01  ASSEMBLE SPEAKER' : '01  EXPLODED VIEW', isExploded);
}

// 3D Floating Finish Card (visible inside VR headsets & WebXR Emulator)
const panelCanvas = document.createElement('canvas');
panelCanvas.width = 512;
panelCanvas.height = 300;
const panelCtx = panelCanvas.getContext('2d');
const panelTexture = new THREE.CanvasTexture(panelCanvas);
panelTexture.colorSpace = THREE.SRGBColorSpace;

const vrUIGroup = new THREE.Group();
vrUIGroup.visible = false;
vrUIGroup.position.set(0.80, 0, 0.16);
vrUIGroup.rotation.y = -0.32;
stageGroup.add(vrUIGroup);

const vrInfoPanel = new THREE.Mesh(
  new THREE.PlaneGeometry(0.56, 0.33),
  new THREE.MeshBasicMaterial({ map: panelTexture, transparent: true, side: THREE.DoubleSide })
);
vrInfoPanel.position.set(0, 1.18, 0);

vrUIGroup.add(vrInfoPanel);

function drawVRInfoPanel(f) {
  panelCtx.clearRect(0, 0, 512, 300);

  // Dark translucent card background
  panelCtx.fillStyle = 'rgba(20, 20, 24, 0.88)';
  panelCtx.beginPath();
  panelCtx.roundRect(8, 8, 496, 284, 22);
  panelCtx.fill();

  panelCtx.strokeStyle = 'rgba(212, 173, 106, 0.55)';
  panelCtx.lineWidth = 3;
  panelCtx.stroke();

  // Header tag
  panelCtx.fillStyle = '#d4ad6a';
  panelCtx.font = '600 18px system-ui, sans-serif';
  panelCtx.fillText('ACTIVE FINISH', 36, 56);

  // Finish title
  panelCtx.fillStyle = '#f4f2ee';
  panelCtx.font = '700 40px system-ui, sans-serif';
  panelCtx.fillText(f.name, 36, 108);

  // Feature bullets
  panelCtx.fillStyle = 'rgba(244, 242, 238, 0.9)';
  panelCtx.font = '400 22px system-ui, sans-serif';
  f.specs.forEach((line, i) => {
    panelCtx.fillText('•  ' + line, 36, 166 + i * 40);
  });

  panelTexture.needsUpdate = true;
}

drawVRInfoPanel(finishes[finishIndex]);
// 3D Clickable VR Buttons (work with either controller ray)
function createVRButton(label, yOffset, action) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.11),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  mesh.position.set(0, yOffset, 0);
  
  mesh.userData.onClick = action;
  vrUIGroup.add(mesh);

  mesh.userData.redraw = (text, active = false) => {
    ctx.clearRect(0, 0, 512, 100);
    ctx.fillStyle = active ? 'rgba(212, 173, 106, 0.92)' : 'rgba(30, 30, 34, 0.90)';
    ctx.beginPath();
    ctx.roundRect(6, 6, 500, 88, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 173, 106, 0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = active ? '#161618' : '#f4f2ee';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 52);
    tex.needsUpdate = true;
  };

  mesh.userData.redraw(label, false);
  return mesh;
}

// --- Web Audio API Ambient Groove (No external MP3 required) ---
const btnMusic = document.getElementById('btn-music');
const musicLabel = btnMusic ? btnMusic.querySelector('.lbl') : null;
const volSlider = document.getElementById('vol-slider');
const volVal = document.getElementById('vol-val');

let audioCtx = null;
let masterGain = null;
let isPlayingMusic = false;
let musicVolume = 0.5;
let beatTimer = null;

function initAudio() {
  if (audioCtx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioCtx();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = musicVolume * 0.45;
  masterGain.connect(audioCtx.destination);
}

function playKick(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(125, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
  gain.gain.setValueAtTime(0.85, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(time);
  osc.stop(time + 0.3);
}

function playPadChord(time, notes) {
  notes.forEach((freq) => {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.14, time + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 2.0);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start(time);
    osc.stop(time + 2.05);
  });
}

const chords = [
  [174.61, 220.0, 261.63], // Fmaj
  [164.81, 196.0, 246.94], // Em
  [146.83, 174.61, 220.0], // Dm
  [130.81, 196.0, 246.94], // Cmaj7
];
let step = 0;

function updateAudioUI() {
  const pct = Math.round(musicVolume * 100);
  if (musicLabel) musicLabel.textContent = isPlayingMusic ? 'Pause Music' : 'Play Music';
  if (btnMusic) btnMusic.classList.toggle('active', isPlayingMusic);
  if (volSlider) volSlider.value = String(pct);
  if (volVal) volVal.textContent = `${pct}%`;
  if (typeof vrMusicBtn !== 'undefined') {
    vrMusicBtn.userData.redraw(isPlayingMusic ? `03  PAUSE  (${pct}%)` : `03  PLAY   (${pct}%)`, isPlayingMusic);
  }
}

function setVolume(newVol) {
  musicVolume = Math.max(0, Math.min(1, newVol));
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(musicVolume * 0.45, audioCtx.currentTime, 0.04);
  }
  updateAudioUI();
}

function toggleMusic() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  isPlayingMusic = !isPlayingMusic;

  if (isPlayingMusic) {
    beatTimer = setInterval(() => {
      const now = audioCtx.currentTime;
      playKick(now);
      if (step % 4 === 0) {
        playPadChord(now, chords[(step / 4) % chords.length]);
      }
      step++;
    }, 520);
  } else {
    clearInterval(beatTimer);
    beatTimer = null;
  }
  updateAudioUI();
}

renderer.xr.addEventListener('sessionstart', () => {
  vrUIGroup.visible = true;
});

renderer.xr.addEventListener('sessionend', () => {
  vrUIGroup.visible = false;
  if (isPlayingMusic) toggleMusic();
});

if (btnMusic) btnMusic.addEventListener('click', toggleMusic);
if (volSlider) {
  volSlider.addEventListener('input', (e) => setVolume(Number(e.target.value) / 100));
}
const vrExplodeBtn = createVRButton('01  EXPLODED VIEW', 0.92, toggleExplode);
const vrFinishBtn = createVRButton('02  NEXT FINISH', 0.79, cycleFinish);
const vrMusicBtn = createVRButton('03  PLAY   (50%)', 0.66, toggleMusic);

function createMiniVRButton(label, xOffset, yOffset, action) {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.10),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
  );
  mesh.position.set(xOffset, yOffset, 0);
  
  mesh.userData.onClick = action;
  vrUIGroup.add(mesh);

  ctx.fillStyle = 'rgba(30, 30, 34, 0.90)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 228, 84, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 173, 106, 0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f4f2ee';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 120, 50);
  tex.needsUpdate = true;
  return mesh;
}

const vrVolDownBtn = createMiniVRButton('VOL  -', -0.15, 0.53, () => setVolume(musicVolume - 0.15));
const vrVolUpBtn = createMiniVRButton('VOL  +', 0.15, 0.53, () => setVolume(musicVolume + 0.15));
const vrButtons = [vrExplodeBtn, vrFinishBtn, vrMusicBtn, vrVolDownBtn, vrVolUpBtn];

// Subtle hover glow for 3D VR buttons when pointed at by either controller
const hoveredVRButtons = new Set();

function updateVRButtonHover() {
  hoveredVRButtons.clear();
  if (!vrUIGroup.visible) return;

  [controller0, controller1].forEach((controller) => {
    tempMatrix.identity().extractRotation(controller.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
    const hits = raycaster.intersectObjects(vrButtons, false);
    if (hits.length > 0) {
      hoveredVRButtons.add(hits[0].object);
    }
  });

  vrButtons.forEach((btn) => {
    const isHovered = hoveredVRButtons.has(btn);
    const targetScale = isHovered ? 1.055 : 1.0;
    btn.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.22);

    if (isHovered) {
      btn.material.color.setRGB(1.32, 1.24, 1.05); // Warm subtle gold-white glow
    } else {
      btn.material.color.setRGB(1, 1, 1);
    }
  });
}

function handleVRButtonClick(controller) {
  tempMatrix.identity().extractRotation(controller.matrixWorld);
  raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
  raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
  const hits = raycaster.intersectObjects(vrButtons, false);
  if (hits.length > 0 && hits[0].object.userData.onClick) {
    hits[0].object.userData.onClick();
    return true;
  }
  return false;
}
const finishCard = document.getElementById('finish-card');
const finishNameEl = document.getElementById('finish-name');
const finishSpecsEl = document.getElementById('finish-specs');

function updateFinishCard(f) {
  if (!finishNameEl || !finishSpecsEl) return;
  finishNameEl.textContent = f.name;
  finishSpecsEl.innerHTML = f.specs.map((item) => `<li>${item}</li>`).join('');
  if (finishCard) {
    finishCard.classList.remove('pulse');
    void finishCard.offsetWidth;
    finishCard.classList.add('pulse');
  }
}

function cycleFinish() {
  finishIndex = (finishIndex + 1) % finishes.length;
  const f = finishes[finishIndex];
  metalMat.color.setHex(f.metal);
  bodyMat.color.setHex(f.body);
  accentMat.color.setHex(f.accent);
  wooferMat.color.setHex(f.woofer);
  plinthTrim.material.color.setHex(f.accent);
  finishLabel.textContent = f.name;
  updateFinishCard(f);
  drawVRInfoPanel(f);
  vrFinishBtn.userData.redraw('02  ' + f.name.toUpperCase(), false);
}

btnExplode.addEventListener('click', toggleExplode);
btnFinish.addEventListener('click', cycleFinish);

// Solid 3D laser beam for both VR controllers (replaces 1px WebGL Line)
const rayGeo = new THREE.CylinderGeometry(0.0025, 0.0025, 3.5, 8);
rayGeo.rotateX(Math.PI / 2);
rayGeo.translate(0, 0, -1.75);
const rayMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.85 });

const controller0 = renderer.xr.getController(0);
controller0.add(new THREE.Mesh(rayGeo, rayMat));
function isPointingAtSpeaker(controller) {
  tempMatrix.identity().extractRotation(controller.matrixWorld);
  raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
  raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
  return raycaster.intersectObjects([speakerGroup], true).length > 0;
}

controller0.addEventListener('select', () => {
  if (!handleVRButtonClick(controller0) && isPointingAtSpeaker(controller0)) toggleExplode();
});
cameraRig.add(controller0);

const controller1 = renderer.xr.getController(1);
controller1.add(new THREE.Mesh(rayGeo, rayMat));
controller1.addEventListener('select', () => {
  if (!handleVRButtonClick(controller1) && isPointingAtSpeaker(controller1)) cycleFinish();
});
cameraRig.add(controller1);

// Raycaster to detect what the controller ray hits (speaker / floor)
const raycaster = new THREE.Raycaster();
const tempMatrix = new THREE.Matrix4();
const hitDot = new THREE.Mesh(
  new THREE.SphereGeometry(0.015, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffd089 })
);
hitDot.visible = false;
scene.add(hitDot);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  const target = isExploded ? 1 : 0;
  explodeProgress += (target - explodeProgress) * Math.min(1, dt * 6);
  explodableLayers.forEach((layer) => {
    layer.position.lerpVectors(layer.userData.homePos, layer.userData.explodedPos, explodeProgress);
  });

  const pulse = isPlayingMusic ? 1 + Math.abs(Math.sin(t * 6.0)) * (0.045 * musicVolume) : 1 + Math.sin(t * 2.0) * 0.008;
  wooferCone.scale.set(pulse, pulse, 1);
  speakerGroup.rotation.y = Math.sin(t * 0.3) * 0.28;

  // WebXR thumbstick locomotion (left stick = walk, right stick = snap turn)
  if (renderer.xr.isPresenting) {
    const session = renderer.xr.getSession();
    if (session) {
      const moveSpeed = 1.4;
      for (const src of session.inputSources) {
        if (!src.gamepad || src.gamepad.axes.length < 4) continue;
        const x = src.gamepad.axes[2];
        const y = src.gamepad.axes[3];
        if (src.handedness === 'left' && (Math.abs(x) > 0.12 || Math.abs(y) > 0.12)) {
          const dir = new THREE.Vector3();
          camera.getWorldDirection(dir);
          dir.y = 0;
          dir.normalize();
          const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
          cameraRig.position.addScaledVector(dir, -y * moveSpeed * dt);
          cameraRig.position.addScaledVector(right, x * moveSpeed * dt);
        } else if (src.handedness === 'right' && Math.abs(x) > 0.6) {
          cameraRig.rotation.y -= x * 1.6 * dt;
        }
      }
    }
  }

  // Update controller raycast hit dot
  if (renderer.xr.isPresenting) {
    tempMatrix.identity().extractRotation(controller0.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(controller0.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
    const hits = raycaster.intersectObjects([speakerGroup, floor, ...vrButtons], true);
    if (hits.length > 0) {
      hitDot.position.copy(hits[0].point);
      hitDot.visible = true;
    } else {
      hitDot.visible = false;
    }
  } else {
    hitDot.visible = false;
  }

  controls.update();
  if (typeof updateVRButtonHover === 'function') updateVRButtonHover();
  renderer.render(scene, camera);
});