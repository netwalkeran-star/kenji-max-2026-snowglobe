import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { MusicBoxAudio } from "./musicbox.js";
import {
  createTreeDetailOrnaments,
  createSnowman,
  createWoodenCabin,
  createFlyingSantaSleigh
} from "./miniatures.js";
import { createStudyDeskEnvironment } from "./environments.js";

// ============================================================
// Scene, Camera, Renderer + Post-Processing Bloom
// ============================================================
const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  34,
  window.innerWidth / window.innerHeight,
  0.1,
  60
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: "high-performance"
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Selective golden photographic bloom (high threshold so snow & mug never blow out!)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.34, // refined golden glow strength
  0.52, // soft radius
  0.94  // threshold: ONLY true emissive stars, LEDs & windows bloom!
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Studio reflections for brass & crystal
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.65;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1.25, 0);
controls.minDistance = 4.2;
controls.maxDistance = 15.0;
controls.minPolarAngle = 0.25;
controls.maxPolarAngle = Math.PI * 0.54;

let defaultCamPos = new THREE.Vector3();
let introAnim = { active: false, t: 0, duration: 2.3, startPos: new THREE.Vector3(), endPos: new THREE.Vector3() };

function getIdealCameraPos() {
  const aspect = window.innerWidth / window.innerHeight;
  const baseDist = aspect < 1.0 ? 8.2 / Math.max(aspect, 0.52) : 8.4;
  const clampedDist = Math.min(13.8, Math.max(7.8, baseDist));
  const dir = new THREE.Vector3(0.18, 0.17, 1.0).normalize();
  return controls.target.clone().addScaledVector(dir, clampedDist);
}

function fitCameraToViewport() {
  const aspect = window.innerWidth / window.innerHeight;
  defaultCamPos = getIdealCameraPos();
  if (!introAnim.active) {
    camera.position.copy(defaultCamPos);
  }
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  controls.update();
}
fitCameraToViewport();

// ============================================================
// Lighting & Seamless Dark Studio Floor
// ============================================================
scene.add(new THREE.AmbientLight(0xffe9cc, 0.42));

const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.6);
keyLight.position.set(3.5, 6.2, 4.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.85);
rimLight.position.set(-4.5, 4.0, -3.5);
scene.add(rimLight);

const treeWarmLight = new THREE.PointLight(0xffbe55, 2.2, 5.2, 1.8);
treeWarmLight.position.set(0, 1.35, 0.25);
scene.add(treeWarmLight);

// Helper: soft radial glow sprite texture
function createSoftGlowTexture(innerColor, midColor, outerColor = "rgba(0,0,0,0)") {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================
// Root Globe Assembly & Inner Turntable
// ============================================================
const globeRoot = new THREE.Group();
scene.add(globeRoot);

const turntableGroup = new THREE.Group();
globeRoot.add(turntableGroup);

// ============================================================
// Ornate Walnut & Antique Brass Music Box Base
// ============================================================
const walnutMat = new THREE.MeshStandardMaterial({
  color: 0x331a10,
  roughness: 0.28,
  metalness: 0.12
});

const brassMat = new THREE.MeshStandardMaterial({
  color: 0xe6bb68,
  roughness: 0.2,
  metalness: 0.92
});

const brassHoverMat = new THREE.MeshStandardMaterial({
  color: 0xffe4a0,
  roughness: 0.15,
  metalness: 0.95,
  emissive: 0x6b470c,
  emissiveIntensity: 0.45
});

const basePoints = [
  new THREE.Vector2(0.0, -0.62),
  new THREE.Vector2(1.56, -0.62),
  new THREE.Vector2(1.60, -0.55),
  new THREE.Vector2(1.54, -0.43),
  new THREE.Vector2(1.42, -0.35),
  new THREE.Vector2(1.44, -0.14),
  new THREE.Vector2(1.37, -0.06),
  new THREE.Vector2(1.35, 0.02),
  new THREE.Vector2(0.0, 0.02)
];
const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePoints, 72), walnutMat);
baseMesh.castShadow = true;
baseMesh.receiveShadow = true;
globeRoot.add(baseMesh);

const trimRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.022, 16, 72), brassMat);
trimRing1.rotation.x = Math.PI / 2;
trimRing1.position.y = -0.35;
globeRoot.add(trimRing1);

const trimRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.365, 0.024, 16, 72), brassMat);
trimRing2.rotation.x = Math.PI / 2;
trimRing2.position.y = 0.01;
globeRoot.add(trimRing2);

// Brushed antique-brass engraved nameplate on front of base
function createEngravedPlaqueTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "#b98a38");
  grad.addColorStop(0.5, "#f0cf80");
  grad.addColorStop(1, "#b98a38");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  // Fine brushed metal grain
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 1.5);
    ctx.lineTo(512, i * 1.5);
    ctx.stroke();
  }

  // Engraved border & serif lettering
  ctx.strokeStyle = "#4d320d";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 104);

  ctx.fillStyle = "#3a2206";
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("MERRY CHRISTMAS · 2026", 256, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const plaqueMat = new THREE.MeshStandardMaterial({
  map: createEngravedPlaqueTexture(),
  roughness: 0.24,
  metalness: 0.88
});

const plaqueMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(1.448, 1.448, 0.16, 32, 1, true, -0.34, 0.68),
  plaqueMat
);
plaqueMesh.position.y = -0.24;
globeRoot.add(plaqueMesh);

// ============================================================
// Interactive 3D Brass Wind-Up Key (發條)
// ============================================================
const windKeyPivot = new THREE.Group();
const keyAngle = Math.PI * 0.2;
windKeyPivot.position.set(Math.cos(keyAngle) * 1.42, -0.24, Math.sin(keyAngle) * 1.42);
windKeyPivot.rotation.y = -keyAngle;
globeRoot.add(windKeyPivot);

const windKeySpinner = new THREE.Group();
windKeyPivot.add(windKeySpinner);

const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.06, 24), brassMat);
collar.rotation.z = Math.PI / 2;
windKeyPivot.add(collar);

const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 20), brassMat);
shaft.rotation.z = Math.PI / 2;
shaft.position.x = 0.2;
windKeySpinner.add(shaft);

const wingGeo = new THREE.TorusGeometry(0.13, 0.03, 16, 32);
const wingTop = new THREE.Mesh(wingGeo, brassMat);
wingTop.position.set(0.4, 0.13, 0);
wingTop.scale.set(0.85, 1.05, 0.75);
windKeySpinner.add(wingTop);

const wingBot = new THREE.Mesh(wingGeo, brassMat);
wingBot.position.set(0.4, -0.13, 0);
wingBot.scale.set(0.85, 1.05, 0.75);
windKeySpinner.add(wingBot);

const keyHitMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.46, 16, 16),
  new THREE.MeshBasicMaterial({ visible: false })
);
keyHitMesh.position.set(0.3, 0, 0);
keyHitMesh.userData.interactive = "windKey";
windKeyPivot.add(keyHitMesh);

const keyVisualMeshes = [shaft, wingTop, wingBot, collar];

// ============================================================
// Sculpted Snow Mound & Miniature Glowing Pearl Bulbs
// ============================================================
const snowMoundGeo = new THREE.CylinderGeometry(1.16, 1.23, 0.14, 64, 6);
const smPos = snowMoundGeo.attributes.position;
for (let i = 0; i < smPos.count; i++) {
  const x = smPos.getX(i);
  const y = smPos.getY(i);
  const z = smPos.getZ(i);
  if (y > 0) {
    const r = Math.hypot(x, z);
    const mound = Math.cos(Math.min(1, r / 1.23) * Math.PI * 0.5) * 0.14;
    const ripple = Math.sin(x * 4.5) * Math.cos(z * 4.5) * 0.02;
    smPos.setY(i, y + mound + ripple);
  }
}
snowMoundGeo.computeVertexNormals();

const snowMound = new THREE.Mesh(
  snowMoundGeo,
  new THREE.MeshStandardMaterial({
    color: 0xb6c2d6,
    roughness: 0.88,
    metalness: 0.05
  })
);
snowMound.position.y = 0.05;
snowMound.receiveShadow = true;
turntableGroup.add(snowMound);

// Miniature glowing pearl-bulb rods around the tree base (from Photo 2)
const pearlGroup = new THREE.Group();
turntableGroup.add(pearlGroup);

const rodMat = new THREE.MeshStandardMaterial({ color: 0xb89d72, metalness: 0.85, roughness: 0.25 });
const bulbGeo = new THREE.SphereGeometry(0.025, 12, 12);
const bulbWarmMat = new THREE.MeshStandardMaterial({
  color: 0xffe4aa,
  emissive: 0xffc866,
  emissiveIntensity: 1.5
});
const bulbBlushMat = new THREE.MeshStandardMaterial({
  color: 0xffd0c4,
  emissive: 0xffa690,
  emissiveIntensity: 1.35
});

for (let i = 0; i < 28; i++) {
  const a = (i / 28) * Math.PI * 2;
  const r = 0.77 + (i % 2) * 0.11;
  const px = Math.cos(a) * r;
  const pz = Math.sin(a) * r;
  // Leave cozy clearings for the Snowman (front-left) and Wooden Cabin (front-right)
  if (Math.hypot(px - (-0.82), pz - 0.48) < 0.24) continue;
  if (Math.hypot(px - 0.80, pz - 0.42) < 0.28) continue;

  const h = 0.15 + ((i * 7) % 5) * 0.032;

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, h, 6), rodMat);
  rod.position.set(px, 0.15 + h * 0.5, pz);
  pearlGroup.add(rod);

  const bulb = new THREE.Mesh(bulbGeo, i % 3 === 0 ? bulbBlushMat : bulbWarmMat);
  bulb.position.set(px, 0.15 + h, pz);
  pearlGroup.add(bulb);
}

// ============================================================
// Festive Miniatures: Snowman, Wooden Cabin & Flying Santa!
// ============================================================
const snowman = createSnowman();
snowman.position.set(-0.82, 0.18, 0.48);
snowman.rotation.y = 0.55;
snowman.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
turntableGroup.add(snowman);

const woodenCabin = createWoodenCabin();
woodenCabin.position.set(0.80, 0.18, 0.42);
woodenCabin.rotation.y = -0.58;
woodenCabin.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
turntableGroup.add(woodenCabin);

const flyingSanta = createFlyingSantaSleigh();
flyingSanta.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
globeRoot.add(flyingSanta.group);

// ============================================================
// Load Textures
// ============================================================
const loader = new THREE.TextureLoader();
function loadTex(path, srgb = true) {
  const t = loader.load(path);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

const coneAlbedoTex = loadTex("assets/textures/tree_cone_albedo.jpg", true);
coneAlbedoTex.wrapS = THREE.RepeatWrapping;
const coneBumpTex = loadTex("assets/textures/tree_cone_bump.jpg", false);
coneBumpTex.wrapS = THREE.RepeatWrapping;
const coneEmissiveTex = loadTex("assets/textures/tree_cone_emissive.jpg", true);
coneEmissiveTex.wrapS = THREE.RepeatWrapping;

// ============================================================
// Helper: 3D Faceted 8-Point Star Ornament Geometry
// ============================================================
function create8PointStarMesh(scale = 1.0, emissiveStrength = 1.65) {
  const shape = new THREE.Shape();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i++) {
    const isOuter = i % 2 === 0;
    const isCardinal = i % 4 === 0;
    const radius = (isOuter ? (isCardinal ? 0.24 : 0.16) : 0.042) * scale;
    const angle = (i / (spikes * 2)) * Math.PI * 2 + Math.PI / 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02 * scale,
    bevelEnabled: true,
    bevelThickness: 0.012 * scale,
    bevelSize: 0.008 * scale,
    bevelSegments: 2
  });
  geo.center();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff0cc,
    emissiveIntensity: emissiveStrength,
    roughness: 0.15,
    metalness: 0.45
  });

  return new THREE.Mesh(geo, mat);
}

// ============================================================
// MODE 4: Lush 3D Projected Christmas Tree + 3D Foliage + 3D Stars
// ============================================================
const mode4Group = new THREE.Group();
turntableGroup.add(mode4Group);

const coneHeight = 2.28;
const coneBaseR = 0.72;
const coneGeo = new THREE.CylinderGeometry(0.018, coneBaseR, coneHeight, 96, 56, true);

// Organic evergreen silhouette undulation
const cPos = coneGeo.attributes.position;
for (let i = 0; i < cPos.count; i++) {
  const x = cPos.getX(i);
  const y = cPos.getY(i);
  const z = cPos.getZ(i);
  const r = Math.hypot(x, z);
  if (r > 0.02) {
    const theta = Math.atan2(z, x);
    const v = (coneHeight * 0.5 - y) / coneHeight;
    // Tiered pine-branch ribs + fine irregular needles
    const tier = 1.0 + 0.036 * Math.sin(v * 42.0) * (0.4 + 0.6 * v);
    const radial = 1.0 + 0.022 * Math.sin(theta * 14.0 + v * 20.0) * v;
    cPos.setX(i, x * tier * radial);
    cPos.setZ(i, z * tier * radial);
  }
}
coneGeo.computeVertexNormals();

// Deep, rich golden-pine contrast (NO chalky over-bright washout!)
const coneMat = new THREE.MeshStandardMaterial({
  color: 0xc9b082,
  map: coneAlbedoTex,
  bumpMap: coneBumpTex,
  bumpScale: 0.06,
  emissive: new THREE.Color(0xffcf78),
  emissiveMap: coneEmissiveTex,
  emissiveIntensity: 0.55,
  roughness: 0.62,
  metalness: 0.18
});

const treeConeMesh = new THREE.Mesh(coneGeo, coneMat);
treeConeMesh.rotation.y = -Math.PI;
treeConeMesh.position.y = 0.18 + coneHeight * 0.5;
treeConeMesh.castShadow = true;
treeConeMesh.receiveShadow = true;
mode4Group.add(treeConeMesh);

// Add 160+ lush 3D golden-pine branch tufts around the silhouette so it breaks up the smooth cone!
{
  const tuftGeo = new THREE.ConeGeometry(0.065, 0.18, 5);
  tuftGeo.rotateX(Math.PI * 0.58);
  const tuftMat = new THREE.MeshStandardMaterial({
    color: 0x8f713f,
    emissive: 0x4a3310,
    emissiveIntensity: 0.45,
    roughness: 0.72,
    metalness: 0.22
  });

  const tuftCount = 190;
  const instancedTufts = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < tuftCount; i++) {
    // Golden-angle spiral distribution avoiding the front MERRY CHRISTMAS text zone
    const v = 0.12 + Math.pow((i + 0.5) / tuftCount, 0.68) * 0.86;
    const angle = i * 2.39996;
    // Keep front text region clean (v in 0.28..0.44, angle near +Z = PI/2 in atan2 or 0)
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);
    const isFrontText = v > 0.26 && v < 0.44 && cosA > 0.68;

    const r = (0.018 + v * coneBaseR) * (isFrontText ? 0.82 : 0.99);
    const y = 0.18 + (1 - v) * coneHeight;

    dummy.position.set(sinA * r, y, cosA * r);
    dummy.lookAt(sinA * (r + 1), y - 0.32, cosA * (r + 1));
    const s = (0.55 + v * 0.9) * (0.8 + (i % 5) * 0.08);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    instancedTufts.setMatrixAt(i, dummy.matrix);
  }
  instancedTufts.instanceMatrix.needsUpdate = true;
  mode4Group.add(instancedTufts);
}

// Add 10 true 3D protruding 8-point crystal star ornaments around the tree!
const ornamentStarSpecs = [
  // [v (0=top..1=bot), azimuthDeg (0=front), scale]
  [0.64, -18, 0.72],
  [0.84, 24, 0.78],
  [0.54, 34, 0.52],
  [0.72, -62, 0.68],
  [0.44, -95, 0.56],
  [0.78, -128, 0.74],
  [0.58, 115, 0.66],
  [0.82, 165, 0.72],
  [0.46, 150, 0.52],
  [0.66, -165, 0.62]
];
ornamentStarSpecs.forEach(([v, deg, sc]) => {
  const rad = (deg * Math.PI) / 180;
  const r = (0.018 + v * coneBaseR) * 1.035;
  const y = 0.18 + (1 - v) * coneHeight;
  const star = create8PointStarMesh(sc, 1.35);
  star.position.set(Math.sin(rad) * r, y, Math.cos(rad) * r);
  star.lookAt(Math.sin(rad) * (r + 2), y + 0.45, Math.cos(rad) * (r + 2));
  mode4Group.add(star);
});

// Add dark metallic mirror stars & pearl/gold/silver baubles from user's close-up photos!
const treeMicroOrnaments = createTreeDetailOrnaments(coneHeight, coneBaseR);
mode4Group.add(treeMicroOrnaments);

// 3D Glowing 8-Point Star Topper
const starTopperGroup = new THREE.Group();
const topStarA = create8PointStarMesh(1.05, 1.9);
const topStarB = create8PointStarMesh(1.05, 1.9);
topStarB.rotation.y = Math.PI / 2;
topStarA.castShadow = true;
topStarB.castShadow = true;
starTopperGroup.add(topStarA, topStarB);
starTopperGroup.position.y = 0.18 + coneHeight + 0.13;
mode4Group.add(starTopperGroup);

// 420 Sparkling Individual Golden-White Fairy LEDs (triggering real UnrealBloom!)
const ledCount = 420;
const ledPos = new Float32Array(ledCount * 3);
const ledCol = new Float32Array(ledCount * 3);
const ledPhase = new Float32Array(ledCount);
for (let i = 0; i < ledCount; i++) {
  const v = 0.05 + Math.pow(Math.random(), 0.68) * 0.93;
  const r = (0.018 + v * coneBaseR) * (1.02 + Math.random() * 0.04);
  const a = Math.random() * Math.PI * 2;
  ledPos[i * 3] = Math.sin(a) * r;
  ledPos[i * 3 + 1] = 0.18 + (1 - v) * coneHeight;
  ledPos[i * 3 + 2] = Math.cos(a) * r;
  ledPhase[i] = Math.random() * Math.PI * 2;

  const isWhite = Math.random() > 0.65;
  ledCol[i * 3] = 1.0;
  ledCol[i * 3 + 1] = isWhite ? 0.96 : 0.82;
  ledCol[i * 3 + 2] = isWhite ? 0.88 : 0.46;
}
const ledGeo = new THREE.BufferGeometry();
ledGeo.setAttribute("position", new THREE.BufferAttribute(ledPos, 3));
ledGeo.setAttribute("color", new THREE.BufferAttribute(ledCol, 3));
const ledMat = new THREE.PointsMaterial({
  size: 0.062,
  map: createSoftGlowTexture("rgba(255,255,255,1)", "rgba(255,215,125,0.6)"),
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
mode4Group.add(new THREE.Points(ledGeo, ledMat));

// ============================================================
// Physics-Driven 3D Snowflakes inside Bell Jar
// ============================================================
const DOME_RADIUS = 1.26;
const DOME_CYL_HEIGHT = 1.94;
const SNOW_FLOOR_Y = 0.2;

const snowCount = 1500;
const snowPositions = new Float32Array(snowCount * 3);
const snowVel = new Float32Array(snowCount * 3);
const snowMeta = new Float32Array(snowCount * 3);

function initSnowflake(i) {
  const angle = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * (DOME_RADIUS - 0.09);
  let fx = Math.cos(angle) * r;
  let fz = Math.sin(angle) * r;
  let fy = SNOW_FLOOR_Y + 0.1 + Math.random() * (DOME_CYL_HEIGHT + DOME_RADIUS - 0.55);

  if (fy > DOME_CYL_HEIGHT) {
    const dy = fy - DOME_CYL_HEIGHT;
    const maxR = Math.sqrt(Math.max(0.02, (DOME_RADIUS - 0.09) ** 2 - dy * dy));
    const curR = Math.hypot(fx, fz);
    if (curR > maxR) {
      fx *= maxR / curR;
      fz *= maxR / curR;
    }
  }
  snowPositions[i * 3] = fx;
  snowPositions[i * 3 + 1] = fy;
  snowPositions[i * 3 + 2] = fz;
  snowVel[i * 3] = (Math.random() - 0.5) * 0.1;
  snowVel[i * 3 + 1] = -0.16 - Math.random() * 0.22;
  snowVel[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  snowMeta[i * 3] = Math.random() * Math.PI * 2;
  snowMeta[i * 3 + 1] = 0.08 + Math.random() * 0.16;
  snowMeta[i * 3 + 2] = 0.22 + Math.random() * 0.24;
}
for (let i = 0; i < snowCount; i++) initSnowflake(i);

const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
const snowPoints = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    size: 0.108,
    map: createSoftGlowTexture("rgba(255,255,255,1)", "rgba(230,242,255,0.6)"),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
snowPoints.renderOrder = 2;
globeRoot.add(snowPoints);

let snowTurbulence = 0.55;

function triggerSnowStorm(strength = 1.0) {
  snowTurbulence = Math.min(2.4, snowTurbulence + 1.45 * strength);
  for (let i = 0; i < snowCount; i++) {
    const ix = i * 3;
    const angle = Math.atan2(snowPositions[ix + 2], snowPositions[ix]) + (Math.random() - 0.5) * 0.8;
    const swirl = (0.7 + Math.random() * 1.1) * strength;
    snowVel[ix] += -Math.sin(angle) * swirl + (Math.random() - 0.5) * 0.85;
    snowVel[ix + 1] += (1.15 + Math.random() * 1.85) * strength;
    snowVel[ix + 2] += Math.cos(angle) * swirl + (Math.random() - 0.5) * 0.85;
    if (snowPositions[ix + 1] < SNOW_FLOOR_Y + 0.12) {
      snowPositions[ix + 1] += 0.08 + Math.random() * 0.25;
    }
  }
}

// ============================================================
// Crystal-Clear Museum Glass Bell Jar (ZERO milky haze!)
// ============================================================
const domeProfile = [
  new THREE.Vector2(DOME_RADIUS + 0.03, 0.01),
  new THREE.Vector2(DOME_RADIUS + 0.03, DOME_CYL_HEIGHT)
];
for (let i = 1; i <= 28; i++) {
  const t = (i / 28) * (Math.PI * 0.5);
  domeProfile.push(
    new THREE.Vector2(
      Math.max(0.001, Math.cos(t) * (DOME_RADIUS + 0.03)),
      DOME_CYL_HEIGHT + Math.sin(t) * (DOME_RADIUS + 0.03)
    )
  );
}
const domeGeo = new THREE.LatheGeometry(domeProfile, 72);

// Physical blown-glass bell jar shader:
// True Schlick Fresnel + elongated vertical studio window reflections via reflect(-V, N)
// (NO fake round Blinn-Phong dots! Glides naturally as you orbit the camera!)
const crystalGlassMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.FrontSide,
  uniforms: {
    uRimColor: { value: new THREE.Color(0xd8ecff) },
    uWarmSpec: { value: new THREE.Color(0xfff2dc) },
    uSpotColor: { value: new THREE.Color(0xff6b9d) },
    uSpotStrength: { value: 1.0 }
  },
  vertexShader: `
    varying vec3 vNormalW;
    varying vec3 vViewW;
    varying vec3 vWorldPos;
    void main() {
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewW = normalize(cameraPosition - worldPos.xyz);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: `
    uniform vec3 uRimColor;
    uniform vec3 uWarmSpec;
    uniform vec3 uSpotColor;
    uniform float uSpotStrength;
    varying vec3 vNormalW;
    varying vec3 vViewW;
    varying vec3 vWorldPos;

    void main() {
      vec3 N = normalize(vNormalW);
      vec3 V = normalize(vViewW);
      float ndv = clamp(dot(N, V), 0.0, 1.0);

      // Physical Schlick Fresnel for clear glass (IOR ~ 1.52 -> F0 = 0.04)
      float fresnel = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);

      // Thin crisp outer glass wall thickness edge
      float outerEdge = smoothstep(0.62, 0.96, 1.0 - ndv) * 0.42;
      float innerEdge = smoothstep(0.45, 0.72, 1.0 - ndv) * (1.0 - smoothstep(0.72, 0.88, 1.0 - ndv)) * 0.14;

      // Live ROG SpotLight specular reflection & colored rim wash hitting the left-upper glass curve!
      vec3 Lspot = normalize(vec3(-5.0, 4.75, 2.15) - vWorldPos);
      vec3 Hspot = normalize(Lspot + V);
      float spotFacing = clamp(dot(N, Lspot), 0.0, 1.0);
      // Elongated curved specular highlight along the left shoulder of the bell jar
      float spotGlint = pow(max(dot(N, Hspot), 0.0), 42.0) * 0.68 * uSpotStrength;
      // Rich colored Fresnel edge where the upper-left spotlight grazes the glass wall
      float spotRim = pow(1.0 - ndv, 2.8) * pow(spotFacing, 0.85) * 0.72 * uSpotStrength;

      // Reflected world ray for curved window strips
      vec3 R = reflect(-V, N);
      float az = atan(R.x, R.z);
      float el = R.y;

      float strip1Az = smoothstep(0.28, 0.04, abs(az + 0.85));
      float strip1El = smoothstep(-0.35, 0.05, el) * (1.0 - smoothstep(0.55, 0.88, el));
      float mullionGap = 1.0 - 0.55 * smoothstep(0.06, 0.015, abs(el - 0.24));
      float winReflect1 = strip1Az * strip1El * mullionGap * 0.36;

      float strip2Az = smoothstep(0.34, 0.06, abs(az - 1.15));
      float strip2El = smoothstep(-0.25, 0.1, el) * (1.0 - smoothstep(0.48, 0.82, el));
      float winReflect2 = strip2Az * strip2El * 0.16;

      float topArc = smoothstep(0.72, 0.94, el) * (1.0 - smoothstep(0.94, 0.995, el)) * 0.14;
      float lowerBounce = smoothstep(0.75, 0.08, vWorldPos.y) * (1.0 - ndv) * 0.12;

      vec3 reflColor =
        uRimColor * (outerEdge + innerEdge + topArc) +
        mix(uRimColor, uSpotColor, 0.72 * uSpotStrength) * winReflect1 +
        uSpotColor * (spotGlint + spotRim) +
        uWarmSpec * (winReflect2 + lowerBounce);

      float alpha = clamp(
        fresnel * 0.55 +
        outerEdge * 0.42 +
        spotGlint * 0.75 +
        spotRim * 0.78 +
        winReflect1 * (0.45 + 0.55 * fresnel) +
        winReflect2 * (0.35 + 0.65 * fresnel) +
        topArc * 0.48,
        0.0,
        0.82
      );

      gl_FragColor = vec4(reflColor, alpha);
    }
  `
});

const glassDome = new THREE.Mesh(domeGeo, crystalGlassMat);
glassDome.renderOrder = 4;
glassDome.userData.interactive = "glassDome";
globeRoot.add(glassDome);

// Subtle crystal glass wall-thickness lip where the bell jar meets the wooden base
const glassBaseLip = new THREE.Mesh(
  new THREE.TorusGeometry(DOME_RADIUS + 0.025, 0.018, 16, 72),
  new THREE.MeshPhysicalMaterial({
    color: 0xe6f2ff,
    transparent: true,
    opacity: 0.42,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
    depthWrite: false
  })
);
glassBaseLip.rotation.x = Math.PI / 2;
glassBaseLip.position.y = 0.032;
glassBaseLip.renderOrder = 5;
globeRoot.add(glassBaseLip);

const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 24), crystalGlassMat);
finial.position.y = DOME_CYL_HEIGHT + DOME_RADIUS + 0.11;
finial.renderOrder = 5;
globeRoot.add(finial);

// ============================================================
// Music Box & Interaction Logic
// ============================================================
const musicBox = new MusicBoxAudio();

let springTension = 0.0;
let keyWindAnim = 0.0;
let shakeRotX = 0, shakeRotZ = 0, shakeVelX = 0, shakeVelZ = 0;

function triggerShake(strength = 1.0) {
  musicBox.playShakeSound();
  triggerSnowStorm(strength);
  shakeVelZ += (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 0.5) * strength;
  shakeVelX += (Math.random() - 0.5) * 1.0 * strength;
}

function triggerWindUp() {
  musicBox.playWindUpSound();
  springTension = Math.min(1.0, springTension + 0.42);
  keyWindAnim += Math.PI * 2.0;
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
let hoveredTarget = null;

function updatePointer(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointermove", (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([keyHitMesh, glassDome], false);
  const hit = hits.length > 0 ? hits[0].object.userData.interactive : null;
  if (hit !== hoveredTarget) {
    hoveredTarget = hit;
    renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    const m = hit === "windKey" ? brassHoverMat : brassMat;
    keyVisualMeshes.forEach((mesh) => (mesh.material = m));
  }
});

renderer.domElement.addEventListener("pointerup", (e) => {
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 7) return;
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([keyHitMesh, glassDome], false);
  if (hits.length === 0) return;
  if (hits[0].object.userData.interactive === "windKey") triggerWindUp();
  else if (hits[0].object.userData.interactive === "glassDome") triggerShake(1.0);
});

// Late-Night Study Desk Environment
const studyDesk = createStudyDeskEnvironment(scene, {
  rimLight,
  keyLight,
  glassUniforms: crystalGlassMat.uniforms
});

// UI Wiring
const cardIntro = document.getElementById("card-intro");
const btnOpenCard = document.getElementById("btn-open-card");
const btnReplayCard = document.getElementById("btn-replay-card");
const tensionFill = document.getElementById("tension-fill");
const tensionPct = document.getElementById("tension-pct");
const btnMute = document.getElementById("btn-mute");
const btnRgb = document.getElementById("btn-rgb");

function openGreetingCard() {
  if (!cardIntro || cardIntro.classList.contains("is-open")) return;
  cardIntro.classList.add("is-open");

  // Unlock Web Audio + sparkling opening chime
  musicBox.playCardOpenChime();

  // Cinematic 3D camera pullback reveal from dramatic close-up to full desk view
  const idealEnd = getIdealCameraPos();
  introAnim.startPos.copy(controls.target).add(new THREE.Vector3(-0.9, 0.55, 4.3));
  introAnim.endPos.copy(idealEnd);
  introAnim.t = 0;
  introAnim.active = true;
  camera.position.copy(introAnim.startPos);

  // Automatically bring the snow globe alive (gentle snowstorm + spin + music!)
  setTimeout(() => {
    triggerSnowStorm(1.1);
    springTension = Math.max(springTension, 0.72);
    keyWindAnim += Math.PI * 2.5;
  }, 550);
}

function replayGreetingCard() {
  if (!cardIntro) return;
  cardIntro.classList.remove("is-open");
  springTension = 0;
  introAnim.active = false;
}

if (btnOpenCard) btnOpenCard.addEventListener("click", openGreetingCard);
if (btnReplayCard) btnReplayCard.addEventListener("click", replayGreetingCard);

document.getElementById("btn-shake").addEventListener("click", () => triggerShake(1.0));
document.getElementById("btn-wind").addEventListener("click", () => triggerWindUp());
document.querySelectorAll('input[name="melody"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    musicBox.setSong(parseInt(radio.value, 10));
    if (springTension < 0.2) triggerWindUp();
  });
});
if (btnRgb) {
  btnRgb.addEventListener("click", () => {
    const isRgb = studyDesk.toggleRgbLight();
    btnRgb.textContent = isRgb ? "燈光：RGB 流光" : "燈光：暖金聚光";
  });
}
btnMute.addEventListener("click", () => {
  musicBox.setMuted(!musicBox.muted);
  btnMute.textContent = musicBox.muted ? "開啟聲音" : "關閉聲音";
});

// ============================================================
// Animation Loop
// ============================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Spring & Turntable Rotation
  if (springTension > 0) {
    springTension = Math.max(0, springTension - dt * 0.036);
    const rotSpeed = 0.25 + 0.65 * Math.min(1, springTension * 2.2);
    turntableGroup.rotation.y += rotSpeed * dt;
    windKeySpinner.rotation.x -= rotSpeed * 1.45 * dt;
  }
  musicBox.update(springTension);

  if (keyWindAnim > 0.01) {
    const step = keyWindAnim * Math.min(1, dt * 10);
    windKeySpinner.rotation.x += step;
    keyWindAnim -= step;
  }

  const pct = Math.round(springTension * 100);
  tensionFill.style.width = `${pct}%`;
  tensionPct.textContent = `${pct}%`;

  // Elastic Wobble
  shakeVelX += (-95 * shakeRotX - 5.2 * shakeVelX) * dt;
  shakeVelZ += (-95 * shakeRotZ - 5.2 * shakeVelZ) * dt;
  shakeRotX += shakeVelX * dt;
  shakeRotZ += shakeVelZ * dt;
  globeRoot.rotation.x = shakeRotX;
  globeRoot.rotation.z = shakeRotZ;

  // Flying Santa & Reindeer Sleigh + Live Study Desk Clock & Cocoa Steam
  flyingSanta.update(dt, elapsed, springTension);
  studyDesk.update(dt, elapsed);

  // Warm Fairy Light Twinkle
  const twinkle = 0.5 + 0.14 * Math.sin(elapsed * 3.0) + 0.08 * Math.sin(elapsed * 7.2);
  coneMat.emissiveIntensity = twinkle;
  ledMat.opacity = 0.72 + 0.28 * Math.sin(elapsed * 4.2);
  treeWarmLight.intensity = 2.0 + 0.4 * Math.sin(elapsed * 2.5);

  // Snowflakes Physics
  snowTurbulence = Math.max(0, snowTurbulence - dt * 0.22);
  const posAttr = snowGeo.attributes.position;
  const maxInteriorR = DOME_RADIUS - 0.07;

  for (let i = 0; i < snowCount; i++) {
    const ix = i * 3;
    let x = snowPositions[ix], y = snowPositions[ix + 1], z = snowPositions[ix + 2];
    let vx = snowVel[ix], vy = snowVel[ix + 1], vz = snowVel[ix + 2];
    const phase = snowMeta[ix], drift = snowMeta[ix + 1], fallSpeed = snowMeta[ix + 2];

    const floorAtR = SNOW_FLOOR_Y + Math.cos(Math.min(1, Math.hypot(x, z) / 1.23) * Math.PI * 0.5) * 0.11;
    if (y <= floorAtR && vy <= 0 && snowTurbulence < 0.05) {
      snowPositions[ix + 1] = floorAtR;
      snowVel[ix] = snowVel[ix + 1] = snowVel[ix + 2] = 0;
      continue;
    }

    const drag = Math.pow(0.28, dt);
    vx *= drag;
    vz *= drag;
    vy += (-fallSpeed - vy) * Math.min(1, dt * 1.45);

    const flutterX = Math.sin(elapsed * 1.4 + phase + y * 2.2) * drift;
    const flutterZ = Math.cos(elapsed * 1.2 + phase * 1.3 + y * 2.0) * drift;

    if (snowTurbulence > 0.02) {
      const swirlAngle = Math.atan2(z, x);
      vx += -Math.sin(swirlAngle) * snowTurbulence * 0.55 * dt;
      vz += Math.cos(swirlAngle) * snowTurbulence * 0.55 * dt;
    }

    x += (vx + flutterX) * dt;
    y += vy * dt;
    z += (vz + flutterZ) * dt;

    if (y < floorAtR) {
      y = floorAtR;
      vy = 0;
      vx *= 0.2;
      vz *= 0.2;
    }
    if (y > DOME_CYL_HEIGHT) {
      const dy = y - DOME_CYL_HEIGHT;
      const dist3 = Math.hypot(x, dy, z);
      if (dist3 > maxInteriorR) {
        const s = maxInteriorR / dist3;
        x *= s;
        y = DOME_CYL_HEIGHT + dy * s;
        z *= s;
        vy = Math.min(vy, -0.05);
      }
    } else {
      const r2 = Math.hypot(x, z);
      if (r2 > maxInteriorR) {
        x *= maxInteriorR / r2;
        z *= maxInteriorR / r2;
        vx *= -0.4;
        vz *= -0.4;
      }
    }

    snowPositions[ix] = x;
    snowPositions[ix + 1] = y;
    snowPositions[ix + 2] = z;
    snowVel[ix] = vx;
    snowVel[ix + 1] = vy;
    snowVel[ix + 2] = vz;
  }
  posAttr.needsUpdate = true;

  // Smooth cinematic camera reveal when greeting card opens
  if (introAnim.active) {
    introAnim.t += dt / introAnim.duration;
    if (introAnim.t >= 1) {
      camera.position.copy(introAnim.endPos);
      introAnim.active = false;
    } else {
      // Ease-out cubic glide
      const ease = 1 - Math.pow(1 - introAnim.t, 3);
      camera.position.lerpVectors(introAnim.startPos, introAnim.endPos, ease);
    }
  }

  controls.update();
  composer.render();
}
animate();

window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  fitCameraToViewport();
});
