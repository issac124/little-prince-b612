import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { PLANETS } from './planets.js';
import { musicBox } from './audio.js';

// ---------------------------------------------------------------------------
// DOM Elements
// ---------------------------------------------------------------------------
const container = document.getElementById('canvas-container');
const loadingScreen = document.getElementById('loading-screen');
const loadingStatus = document.getElementById('loading-status');
const loadingFill = document.getElementById('loading-fill');
const tooltipEl = document.getElementById('planet-tooltip');

const hudCode = document.getElementById('hud-code');
const hudTitle = document.getElementById('hud-title');
const hudSubtitle = document.getElementById('hud-subtitle');
const quoteCard = document.getElementById('quote-card');
const quoteZh = document.getElementById('quote-zh');
const quoteFr = document.getElementById('quote-fr');
const storyNote = document.getElementById('story-note');

const btnOverview = document.getElementById('btn-overview');
const btnSpecial = document.getElementById('btn-special');
const btnSpecialLabel = document.getElementById('btn-special-label');
const btnMusic = document.getElementById('btn-music');
const btnQuote = document.getElementById('btn-quote');
const flightBanner = document.getElementById('flight-banner');
const flightText = document.getElementById('flight-text');
const planetNav = document.getElementById('planet-nav');

// ---------------------------------------------------------------------------
// Renderer, Scene, Camera, Post-Processing
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0c112b, 0.0065);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 450);
camera.position.set(5.8, 4.2, 6.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3.2;
controls.maxDistance = 68;
controls.rotateSpeed = 0.72;
controls.panSpeed = 0.6;

// Post-processing (soft dreamy storybook bloom)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.42, // strength
  0.65, // radius
  0.76  // threshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------------------
// Storybook Starry Twilight Sky Dome (GLSL Shader)
// ---------------------------------------------------------------------------
const skyUniforms = {
  uTopColor: { value: new THREE.Color(PLANETS[0].skyTop) },
  uMidColor: { value: new THREE.Color(PLANETS[0].skyMid) },
  uHorizonColor: { value: new THREE.Color(PLANETS[0].skyHorizon) },
  uTime: { value: 0 },
};

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: /* glsl */ `
    varying vec3 vWorldDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uHorizonColor;
    uniform float uTime;
    varying vec3 vWorldDir;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }

    void main() {
      vec3 d = normalize(vWorldDir);
      float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.18, 0.55, h));
      col = mix(col, uTopColor, smoothstep(0.52, 0.92, h));

      // Soft painterly nebula clouds
      float n1 = noise(d * 3.5 + vec3(uTime * 0.015, 0.0, 0.0));
      float n2 = noise(d * 7.2 - vec3(0.0, uTime * 0.01, 0.0));
      float nebula = smoothstep(0.45, 0.85, n1 * 0.65 + n2 * 0.35);
      col += mix(uHorizonColor, vec3(0.95, 0.78, 0.55), 0.35) * nebula * 0.18;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 24), skyMat);
scene.add(skyDome);

// ---------------------------------------------------------------------------
// Lighting Rig (Dynamic per-planet + Sunset rotation)
// ---------------------------------------------------------------------------
const hemiLight = new THREE.HemisphereLight(0xb8c8ff, 0x2a1d3d, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffd49e, 2.35);
keyLight.position.set(14, 16, 12);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);
scene.add(keyLight.target);

const rimLight = new THREE.DirectionalLight(0x7da6ff, 1.05);
rimLight.position.set(-14, -6, -12);
scene.add(rimLight);
scene.add(rimLight.target);

// Warm local accent light (tracks active planet hero props like Rose / Streetlamp)
const accentLight = new THREE.PointLight(0xffb86b, 1.8, 14, 1.6);
scene.add(accentLight);

// ---------------------------------------------------------------------------
// Starfield, Shooting Stars, Constellation Lines & Stardust
// ---------------------------------------------------------------------------
function createStarfield() {
  const count = 3400;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const palette = [
    new THREE.Color('#fff6dc'),
    new THREE.Color('#ffd68a'),
    new THREE.Color('#c8deff'),
    new THREE.Color('#ffbfd4'),
  ];

  for (let i = 0; i < count; i++) {
    const r = 62 + Math.random() * 140;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
    sizes[i] = 0.6 + Math.random() * 1.9;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute vec3 color;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      void main() {
        vColor = color;
        vTwinkle = 0.65 + 0.35 * sin(uTime * 1.8 + position.x * 0.3 + position.y * 0.5);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (210.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.2);
        gl_FragColor = vec4(vColor, glow * vTwinkle);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return { points, mat };
}
const starfield = createStarfield();

// Dotted Golden Constellation Routes connecting all 8 planets in story order
const constellationGroup = new THREE.Group();
scene.add(constellationGroup);
const routeMaterials = [];
for (let i = 0; i < PLANETS.length - 1; i++) {
  const p1 = new THREE.Vector3(...PLANETS[i].position);
  const p2 = new THREE.Vector3(...PLANETS[i + 1].position);
  const mid = p1.clone().add(p2).multiplyScalar(0.5);
  mid.y += 2.6;
  const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
  const pts = curve.getPoints(48);
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineDashedMaterial({
    color: 0xf5d27a,
    dashSize: 0.45,
    gapSize: 0.45,
    transparent: true,
    opacity: 0.22,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  constellationGroup.add(line);
  routeMaterials.push(mat);
}

// Shooting Star
const shootingStarGeo = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(-4.5, 1.4, -2.0),
]);
const shootingStarMat = new THREE.LineBasicMaterial({
  color: 0xfff3c4,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
});
const shootingStar = new THREE.Line(shootingStarGeo, shootingStarMat);
scene.add(shootingStar);
const shootingState = { active: false, timer: 2.5, life: 0, pos: new THREE.Vector3(), vel: new THREE.Vector3() };

// Floating Golden Fireflies / Stardust around active planet
const fireflyCount = 85;
const fireflyPos = new Float32Array(fireflyCount * 3);
const fireflyPhase = new Float32Array(fireflyCount);
for (let i = 0; i < fireflyCount; i++) {
  const r = 3.2 + Math.random() * 4.5;
  const th = Math.random() * Math.PI * 2;
  const ph = Math.acos(2 * Math.random() - 1);
  fireflyPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
  fireflyPos[i * 3 + 1] = r * Math.cos(ph);
  fireflyPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  fireflyPhase[i] = Math.random() * Math.PI * 2;
}
const fireflyGeo = new THREE.BufferGeometry();
fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
const fireflyMat = new THREE.PointsMaterial({
  color: 0xffe494,
  size: 0.14,
  transparent: true,
  opacity: 0.78,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const fireflies = new THREE.Points(fireflyGeo, fireflyMat);
scene.add(fireflies);

// Flight Stardust Trail Particles
const trailMax = 140;
const trailPositions = new Float32Array(trailMax * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
const trailMat = new THREE.PointsMaterial({
  color: 0xffdf7d,
  size: 0.24,
  transparent: true,
  opacity: 0.0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const flightTrail = new THREE.Points(trailGeo, trailMat);
scene.add(flightTrail);
let trailHistory = [];

// Flock of 7 Golden Origami Migrating Birds (accompany the Little Prince during flight!)
const birdFlock = new THREE.Group();
birdFlock.visible = false;
scene.add(birdFlock);
const birds = [];
const birdMat = new THREE.MeshStandardMaterial({
  color: 0xfff0c2,
  emissive: 0xffc857,
  emissiveIntensity: 0.9,
  roughness: 0.35,
  side: THREE.DoubleSide,
});
for (let i = 0; i < 7; i++) {
  const bGroup = new THREE.Group();
  const wingGeo = new THREE.BufferGeometry();
  const verts = new Float32Array([
    0, 0, 0.16,
    0, 0, -0.14,
    0.34, 0.06, -0.02,
  ]);
  wingGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  wingGeo.computeVertexNormals();
  const leftWing = new THREE.Mesh(wingGeo, birdMat);
  const rightWing = new THREE.Mesh(wingGeo, birdMat);
  rightWing.scale.x = -1;
  bGroup.add(leftWing, rightWing);
  const offset = new THREE.Vector3(
    (Math.random() - 0.5) * 2.4,
    0.55 + Math.random() * 1.1,
    (Math.random() - 0.5) * 2.2
  );
  bGroup.userData = { leftWing, rightWing, offset, phase: i * 1.1 };
  birdFlock.add(bGroup);
  birds.push(bGroup);
}

// ---------------------------------------------------------------------------
// Atmospheric Fresnel Glow Helper for Each Planet
// ---------------------------------------------------------------------------
function createAtmosphereMesh(radius, colorHex) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = clamp(1.0 - abs(dot(vNormal, vViewDir)), 0.0, 1.0);
        float intensity = pow(rim, 2.6) * 0.62;
        gl_FragColor = vec4(uColor, intensity);
      }
    `,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.16, 32, 24), mat);
}

// ---------------------------------------------------------------------------
// Load All 9 Blender-Generated GLB Models
// ---------------------------------------------------------------------------
const loader = new GLTFLoader();
const planetObjects = []; // { data, group, model, animRefs, clickSphere }
const clickableMeshes = [];
let littlePrince = null;
let lpScarf = null;

function enhanceMaterials(root, planetId) {
  const refs = {
    smokePuffs: [],
    crown: null,
    topHat: null,
    armillary: null,
    clouds: [],
    lanternCore: null,
    capturedStars: [],
    wheatGroup: null,
    roseGroup: null,
  };

  root.traverse((child) => {
    if (child.name === 'King_Crown') refs.crown = child;
    if (child.name === 'Vain_TopHat') refs.topHat = child;
    if (child.name === 'Geo_Armillary') refs.armillary = child;
    if (child.name === 'Earth_WheatField') refs.wheatGroup = child;
    if (child.name === 'B612_RoseGroup') refs.roseGroup = child;
    if (child.name.startsWith('Earth_Cloud_')) refs.clouds.push(child);
    if (child.name.includes('_Smoke_')) {
      refs.smokePuffs.push({ mesh: child, basePos: child.position.clone() });
    }
    if (child.name.startsWith('Captured_Star_')) {
      refs.capturedStars.push({ mesh: child, basePos: child.position.clone() });
    }

    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;

    const mat = child.material;
    if (!mat) return;

    // Enhance crystal-clear glass domes & jars
    if (child.name === 'Rose_GlassDome' || child.name === 'Jar_Glass') {
      child.castShadow = false;
      child.material = new THREE.MeshPhysicalMaterial({
        color: 0xeef8ff,
        roughness: 0.06,
        metalness: 0.0,
        transmission: 0.0,
        transparent: true,
        opacity: 0.24,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: false,
      });
    } else if (child.name.includes('_Smoke_')) {
      child.castShadow = false;
      mat.transparent = true;
      mat.opacity = 0.62;
      mat.depthWrite = false;
    } else if (child.name === 'Lantern_GlowCore') {
      refs.lanternCore = child;
    } else if (child.name.includes('Bottle_') && mat.opacity < 0.99) {
      mat.transparent = true;
      mat.roughness = 0.12;
    }
  });

  // Add dedicated warm point light on Lamplighter's streetlamp
  if (planetId === 'lamplighter') {
    const lampLight = new THREE.PointLight(0xffc966, 3.2, 9, 1.5);
    lampLight.position.set(0, 3.45, 0);
    root.add(lampLight);
    refs.lampLight = lampLight;
  }

  return refs;
}

async function loadAllAssets() {
  const total = PLANETS.length + 1;
  let loaded = 0;

  const updateProgress = (label) => {
    loaded++;
    const pct = Math.round((loaded / total) * 100);
    loadingFill.style.width = `${pct}%`;
    loadingStatus.textContent = label;
  };

  for (let i = 0; i < PLANETS.length; i++) {
    const pData = PLANETS[i];
    const gltf = await loader.loadAsync(pData.modelPath);
    const group = new THREE.Group();
    group.position.set(...pData.position);

    const model = gltf.scene;
    const animRefs = enhanceMaterials(model, pData.id);
    group.add(model);

    // Fresnel atmospheric halo
    const halo = createAtmosphereMesh(pData.radius, pData.atmosphere);
    group.add(halo);

    // Invisible click sphere for easy planet selection from afar
    const hitGeo = new THREE.SphereGeometry(pData.radius * 1.25, 16, 12);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.userData.planetIndex = i;
    group.add(hitMesh);
    clickableMeshes.push(hitMesh);

    scene.add(group);
    planetObjects.push({ data: pData, group, model, animRefs, hitMesh });
    updateProgress(`已載入 ${pData.shortCode} · ${pData.name} (${loaded}/${total})`);
  }

  // Load The Little Prince character
  const lpGltf = await loader.loadAsync('./models/little_prince.glb');
  littlePrince = new THREE.Group();
  const lpModel = lpGltf.scene;
  lpModel.scale.setScalar(0.88);
  lpModel.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
    if (c.name === 'LP_ScarfTail') lpScarf = c;
  });
  littlePrince.add(lpModel);
  scene.add(littlePrince);
  updateProgress('小王子已就位，準備啟程！');

  // Place Little Prince on B612
  placePrinceOnPlanet(0, PLANETS[0].spawnTheta, PLANETS[0].spawnPhi);
  selectPlanetUI(0);
  snapCameraToPlanet(0);

  requestAnimationFrame(() => {
    loadingScreen.classList.add('fade-out');
  });
}

// ---------------------------------------------------------------------------
// State: Current Planet, Walking, Hopping, Jumping Between Planets, Overview
// ---------------------------------------------------------------------------
let currentPlanetIndex = 0;
let isOverview = false;
let sunsetSpeed = 0.0;
let sunsetAngle = 0.7;
let lampLit = true;
let specialBoost = 0;

// Prince surface spherical coordinates on current planet
const princeState = {
  theta: PLANETS[0].spawnTheta,
  phi: PLANETS[0].spawnPhi,
  heading: 0,
  hopY: 0,
  hopVel: 0,
  walkPhase: 0,
};

// Planet-to-planet parabolic flight state
const flight = {
  active: false,
  t: 0,
  duration: 2.15,
  fromIndex: 0,
  toIndex: 0,
  p0: new THREE.Vector3(),
  p1: new THREE.Vector3(),
  p2: new THREE.Vector3(),
  camStart: new THREE.Vector3(),
  camEnd: new THREE.Vector3(),
  targetStart: new THREE.Vector3(),
  targetEnd: new THREE.Vector3(),
};

// Smooth camera transition (for Overview toggle)
const camLerp = {
  active: false,
  t: 0,
  duration: 1.25,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
};

// Target sky colors for smooth crossfade
const targetSky = {
  top: new THREE.Color(PLANETS[0].skyTop),
  mid: new THREE.Color(PLANETS[0].skyMid),
  horizon: new THREE.Color(PLANETS[0].skyHorizon),
  key: new THREE.Color(PLANETS[0].keyLight),
  rim: new THREE.Color(PLANETS[0].rimLight),
};

function getSurfacePoint(planetIdx, theta, phi, extraHeight = 0) {
  const p = PLANETS[planetIdx];
  const r = p.radius + extraHeight;
  // Y-up spherical coordinates (phi=0 is +Y North Pole)
  const local = new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
  return local.add(new THREE.Vector3(...p.position));
}

function placePrinceOnPlanet(planetIdx, theta, phi, extraHeight = 0) {
  if (!littlePrince) return;
  const p = PLANETS[planetIdx];
  const center = new THREE.Vector3(...p.position);
  const pos = getSurfacePoint(planetIdx, theta, phi, extraHeight);
  littlePrince.position.copy(pos);

  // Align local +Y radially outward from planet center
  const up = pos.clone().sub(center).normalize();
  const baseQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  const spinQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), princeState.heading);
  littlePrince.quaternion.copy(baseQuat).multiply(spinQuat);
}

function getIdealCameraForPlanet(idx) {
  const p = PLANETS[idx];
  const target = new THREE.Vector3(...p.position);
  const offset = new THREE.Vector3(p.cameraDist * 0.68, p.cameraDist * 0.48, p.cameraDist * 0.72);
  return { pos: target.clone().add(offset), target };
}

function snapCameraToPlanet(idx) {
  const { pos, target } = getIdealCameraForPlanet(idx);
  camera.position.copy(pos);
  controls.target.copy(target);
  controls.update();
}

function selectPlanetUI(idx) {
  const p = PLANETS[idx];
  hudCode.textContent = p.code;
  hudTitle.textContent = p.title;
  hudSubtitle.textContent = p.subtitle;
  quoteZh.textContent = p.quoteZh;
  quoteFr.textContent = p.quoteFr;
  storyNote.textContent = p.storyNote;
  btnSpecialLabel.textContent = p.specialLabel;

  targetSky.top.set(p.skyTop);
  targetSky.mid.set(p.skyMid);
  targetSky.horizon.set(p.skyHorizon);
  targetSky.key.set(p.keyLight);
  targetSky.rim.set(p.rimLight);

  document.querySelectorAll('.planet-node').forEach((el, i) => {
    el.classList.toggle('active', i === idx);
  });
}

// ---------------------------------------------------------------------------
// Jump to Any Planet!
// ---------------------------------------------------------------------------
function jumpToPlanet(targetIdx) {
  if (targetIdx < 0 || targetIdx >= PLANETS.length) return;
  if (flight.active) return;

  // Exit overview if active
  if (isOverview) {
    isOverview = false;
    btnOverview.classList.remove('active');
  }

  if (targetIdx === currentPlanetIndex) {
    // Re-center camera nicely on current planet
    const { pos, target } = getIdealCameraForPlanet(targetIdx);
    camLerp.active = true;
    camLerp.t = 0;
    camLerp.startPos.copy(camera.position);
    camLerp.endPos.copy(pos);
    camLerp.startTarget.copy(controls.target);
    camLerp.endTarget.copy(target);
    return;
  }

  const dest = PLANETS[targetIdx];
  flight.active = true;
  flight.t = 0;
  flight.fromIndex = currentPlanetIndex;
  flight.toIndex = targetIdx;

  // Start & end points on the planet surfaces
  flight.p0.copy(littlePrince.position);
  flight.p2.copy(getSurfacePoint(targetIdx, dest.spawnTheta, dest.spawnPhi, 0.02));

  // High graceful parabolic arc through the starry sky
  flight.p1.copy(flight.p0).add(flight.p2).multiplyScalar(0.5);
  const dist = flight.p0.distanceTo(flight.p2);
  flight.p1.y += Math.max(5.5, dist * 0.34);

  const ideal = getIdealCameraForPlanet(targetIdx);
  flight.camStart.copy(camera.position);
  flight.camEnd.copy(ideal.pos);
  flight.targetStart.copy(controls.target);
  flight.targetEnd.copy(ideal.target);

  flight.duration = Math.min(2.6, Math.max(1.6, dist * 0.075));
  trailHistory = [];
  trailMat.opacity = 0.92;
  birdFlock.visible = true;

  flightText.textContent = `跟隨候鳥飛往 ${dest.shortCode} · ${dest.name}…`;
  flightBanner.classList.remove('hidden');

  selectPlanetUI(targetIdx);
  musicBox.playJumpChime();
}

function toggleOverview() {
  if (flight.active) return;
  isOverview = !isOverview;
  btnOverview.classList.toggle('active', isOverview);

  camLerp.active = true;
  camLerp.t = 0;
  camLerp.startPos.copy(camera.position);
  camLerp.startTarget.copy(controls.target);

  if (isOverview) {
    camLerp.endPos.set(4, 24, 38);
    camLerp.endTarget.set(1.5, -0.5, -1.5);
  } else {
    const ideal = getIdealCameraForPlanet(currentPlanetIndex);
    camLerp.endPos.copy(ideal.pos);
    camLerp.endTarget.copy(ideal.target);
  }
}

// ---------------------------------------------------------------------------
// Build Bottom Constellation Navigation Bar
// ---------------------------------------------------------------------------
PLANETS.forEach((p, idx) => {
  const btn = document.createElement('button');
  btn.className = 'planet-node' + (idx === 0 ? ' active' : '');
  btn.style.setProperty('--orb-color', p.orbColor);
  btn.style.setProperty('--orb-light', p.orbLight);
  btn.style.setProperty('--orb-glow', p.orbGlow);
  btn.innerHTML = `
    <span class="node-orb">✦</span>
    <span class="node-code">${p.shortCode}</span>
    <span class="node-name">${p.name}</span>
  `;
  btn.addEventListener('click', () => jumpToPlanet(idx));
  planetNav.appendChild(btn);
});

// HUD Button Listeners
btnOverview.addEventListener('click', toggleOverview);

btnSpecial.addEventListener('click', () => {
  const id = PLANETS[currentPlanetIndex].id;
  if (id === 'lamplighter') {
    lampLit = !lampLit;
    btnSpecial.classList.toggle('active', lampLit);
  } else if (id === 'b612' || id === 'king') {
    sunsetSpeed = sunsetSpeed > 0 ? 0 : 0.75;
    btnSpecial.classList.toggle('active', sunsetSpeed > 0);
  } else {
    specialBoost = 3.2;
    musicBox.playHopSparkle();
  }
});

btnMusic.addEventListener('click', () => {
  const playing = musicBox.toggle();
  btnMusic.classList.toggle('active', playing);
});

btnQuote.addEventListener('click', () => {
  const collapsed = quoteCard.classList.toggle('collapsed');
  btnQuote.classList.toggle('active', !collapsed);
});

// ---------------------------------------------------------------------------
// Keyboard Controls (WASD / Arrows walk, Space hop, 1-8 jump planet, O overview)
// ---------------------------------------------------------------------------
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Space' && !flight.active && princeState.hopY <= 0.001) {
    e.preventDefault();
    princeState.hopVel = 3.2;
    musicBox.playHopSparkle();
  }
  if (e.key >= '1' && e.key <= '8') {
    jumpToPlanet(parseInt(e.key, 10) - 1);
  }
  if (e.code === 'KeyO') toggleOverview();
  if (e.code === 'KeyM') btnMusic.click();
  if (e.code === 'KeyE') btnSpecial.click();
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// ---------------------------------------------------------------------------
// Raycasting: Hover & Click Any 3D Planet in the Starry Sky to Jump There!
// ---------------------------------------------------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, false);

  if (hits.length > 0 && !flight.active) {
    const idx = hits[0].object.userData.planetIndex;
    if (idx !== currentPlanetIndex || isOverview) {
      const p = PLANETS[idx];
      tooltipEl.textContent = `✦ 點擊跳往 ${p.shortCode} · ${p.name}`;
      tooltipEl.style.left = `${e.clientX}px`;
      tooltipEl.style.top = `${e.clientY}px`;
      tooltipEl.classList.remove('hidden');
      renderer.domElement.style.cursor = 'pointer';
      return;
    }
  }
  tooltipEl.classList.add('hidden');
  renderer.domElement.style.cursor = 'grab';
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  if (Math.hypot(dx, dy) > 6) return; // was an orbit drag

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  if (hits.length > 0) {
    const idx = hits[0].object.userData.planetIndex;
    if (idx !== currentPlanetIndex || isOverview) {
      jumpToPlanet(idx);
    }
  }
});

// ---------------------------------------------------------------------------
// Animation Loop
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  skyUniforms.uTime.value = elapsed;
  starfield.mat.uniforms.uTime.value = elapsed;
  starfield.points.rotation.y = elapsed * 0.004;

  // Smoothly crossfade sky & light colors to current planet's mood
  const colorLerp = Math.min(1, dt * 2.2);
  skyUniforms.uTopColor.value.lerp(targetSky.top, colorLerp);
  skyUniforms.uMidColor.value.lerp(targetSky.mid, colorLerp);
  skyUniforms.uHorizonColor.value.lerp(targetSky.horizon, colorLerp);
  keyLight.color.lerp(targetSky.key, colorLerp);
  rimLight.color.lerp(targetSky.rim, colorLerp);

  // Constellation routes glow brighter in Overview mode
  const targetRouteOp = isOverview || flight.active ? 0.62 : 0.16;
  routeMaterials.forEach((m) => {
    m.opacity += (targetRouteOp - m.opacity) * Math.min(1, dt * 3);
  });

  // Sunset / Lamplighter rapid day-night sun orbit
  const activeId = PLANETS[currentPlanetIndex].id;
  if (activeId === 'lamplighter') {
    sunsetAngle += dt * 0.65; // Canonically rapid day/night!
  } else if (sunsetSpeed > 0) {
    sunsetAngle += dt * sunsetSpeed;
  }

  const activeCenter = new THREE.Vector3(...PLANETS[currentPlanetIndex].position);
  keyLight.position.set(
    activeCenter.x + Math.cos(sunsetAngle) * 18,
    activeCenter.y + 10 + Math.sin(sunsetAngle * 0.7) * 6,
    activeCenter.z + Math.sin(sunsetAngle) * 18
  );
  keyLight.target.position.copy(activeCenter);
  rimLight.position.set(
    activeCenter.x - Math.cos(sunsetAngle) * 14,
    activeCenter.y - 5,
    activeCenter.z - Math.sin(sunsetAngle) * 14
  );
  rimLight.target.position.copy(activeCenter);
  accentLight.position.set(activeCenter.x, activeCenter.y + PLANETS[currentPlanetIndex].radius + 1.8, activeCenter.z);

  // Keep fireflies orbiting active planet
  fireflies.position.lerp(activeCenter, Math.min(1, dt * 3.5));
  fireflies.rotation.y = elapsed * 0.12;

  // Decay special action boost
  if (specialBoost > 0) specialBoost = Math.max(0, specialBoost - dt);

  // Per-planet living storybook animations
  planetObjects.forEach(({ data, group, animRefs }, idx) => {
    // Subtle celestial floating bob for distant planets (keep active planet steady for walking)
    const targetY = data.position[1] + (idx === currentPlanetIndex ? 0 : Math.sin(elapsed * 0.7 + idx) * 0.28);
    group.position.y += (targetY - group.position.y) * Math.min(1, dt * 3);

    // B612 volcano smoke puffs & rose breathing
    if (animRefs.smokePuffs.length > 0) {
      animRefs.smokePuffs.forEach((sp, si) => {
        const wave = (elapsed * 0.55 + si * 0.7) % 1.0;
        sp.mesh.position.y = sp.basePos.y + Math.sin(elapsed * 1.5 + si) * 0.08;
        sp.mesh.scale.setScalar(0.88 + 0.22 * Math.sin(elapsed * 1.4 + si));
      });
    }
    if (animRefs.roseGroup) {
      animRefs.roseGroup.rotation.z = Math.sin(elapsed * 1.2) * 0.025;
    }

    // King: Floating Golden Crown levitation
    if (animRefs.crown) {
      animRefs.crown.position.y = 1.56 + Math.sin(elapsed * 1.8) * 0.09;
      animRefs.crown.rotation.y = elapsed * 0.65;
    }

    // Vain Man: Top Hat tipping applause
    if (animRefs.topHat) {
      const tip = specialBoost > 0 ? Math.sin(elapsed * 10) * 0.28 : Math.sin(elapsed * 1.6) * 0.06;
      animRefs.topHat.rotation.z = -0.22 + tip;
    }

    // Businessman: Captured stars pulsing & floating inside jar
    if (animRefs.capturedStars.length > 0) {
      animRefs.capturedStars.forEach((cs, ci) => {
        const amp = specialBoost > 0 ? 0.08 : 0.03;
        cs.mesh.position.y = cs.basePos.y + Math.sin(elapsed * 2.4 + ci * 1.3) * amp;
      });
    }

    // Lamplighter: Streetlamp lantern glow
    if (animRefs.lampLight) {
      const autoNight = Math.sin(sunsetAngle) < 0.15;
      const isOn = lampLit || autoNight;
      const targetInt = isOn ? 3.5 + Math.sin(elapsed * 7) * 0.25 : 0.15;
      animRefs.lampLight.intensity += (targetInt - animRefs.lampLight.intensity) * Math.min(1, dt * 6);
      if (animRefs.lanternCore && animRefs.lanternCore.material) {
        animRefs.lanternCore.material.emissiveIntensity = isOn ? 3.8 : 0.2;
      }
    }

    // Geographer: Rotating Brass Armillary Sphere
    if (animRefs.armillary) {
      const spd = specialBoost > 0 ? 2.4 : 0.35;
      animRefs.armillary.rotation.y += dt * spd;
    }

    // Earth: Drifting clouds & swaying golden wheat
    if (animRefs.clouds.length > 0) {
      animRefs.clouds.forEach((cl, ci) => {
        cl.rotation.y += dt * (0.08 + ci * 0.02);
      });
    }
    if (animRefs.wheatGroup) {
      const sway = specialBoost > 0 ? 0.16 : 0.045;
      animRefs.wheatGroup.rotation.z = Math.sin(elapsed * 2.2) * sway;
    }
  });

  // Animate Little Prince flowing scarf
  if (lpScarf) {
    const flutterSpeed = flight.active ? 11.0 : 3.2;
    const flutterAmp = flight.active ? 0.18 : 0.06;
    lpScarf.rotation.z = Math.sin(elapsed * flutterSpeed) * flutterAmp;
    lpScarf.rotation.x = Math.cos(elapsed * flutterSpeed * 0.8) * flutterAmp * 0.7;
  }

  // Planet-to-Planet Parabolic Flight
  if (flight.active && littlePrince) {
    flight.t += dt / flight.duration;
    const rawT = Math.min(1, flight.t);
    const t = easeInOutCubic(rawT);

    // Quadratic Bezier position
    const inv = 1 - t;
    const pos = new THREE.Vector3()
      .addScaledVector(flight.p0, inv * inv)
      .addScaledVector(flight.p1, 2 * inv * t)
      .addScaledVector(flight.p2, t * t);
    littlePrince.position.copy(pos);

    // Tangent direction so Little Prince leans gracefully forward into the starlight!
    const tangent = new THREE.Vector3()
      .addScaledVector(flight.p1.clone().sub(flight.p0), 2 * inv)
      .addScaledVector(flight.p2.clone().sub(flight.p1), 2 * t)
      .normalize();
    const lookTarget = pos.clone().add(tangent);
    littlePrince.lookAt(lookTarget);

    // Migrating Birds fly alongside him!
    birdFlock.position.copy(pos);
    birdFlock.lookAt(lookTarget);
    birds.forEach((b) => {
      const { leftWing, rightWing, offset, phase } = b.userData;
      b.position.copy(offset);
      b.position.y += Math.sin(elapsed * 6 + phase) * 0.16;
      const flap = Math.sin(elapsed * 14 + phase) * 0.65;
      leftWing.rotation.z = flap;
      rightWing.rotation.z = -flap;
    });

    // Record golden stardust trail
    trailHistory.unshift(pos.clone());
    if (trailHistory.length > trailMax) trailHistory.pop();
    for (let i = 0; i < trailMax; i++) {
      const p = trailHistory[Math.min(i, trailHistory.length - 1)] || pos;
      trailPositions[i * 3] = p.x + (Math.random() - 0.5) * 0.12;
      trailPositions[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.12;
      trailPositions[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.12;
    }
    trailGeo.attributes.position.needsUpdate = true;

    // Smooth cinematic camera glide
    camera.position.lerpVectors(flight.camStart, flight.camEnd, t);
    controls.target.lerpVectors(flight.targetStart, flight.targetEnd, t);

    if (rawT >= 1) {
      flight.active = false;
      currentPlanetIndex = flight.toIndex;
      const dest = PLANETS[currentPlanetIndex];
      princeState.theta = dest.spawnTheta;
      princeState.phi = dest.spawnPhi;
      princeState.hopY = 0;
      princeState.hopVel = 0;
      placePrinceOnPlanet(currentPlanetIndex, princeState.theta, princeState.phi);
      birdFlock.visible = false;
      flightBanner.classList.add('hidden');
    }
  } else if (littlePrince) {
    // Fade out stardust trail after landing
    if (trailMat.opacity > 0.005) {
      trailMat.opacity = Math.max(0, trailMat.opacity - dt * 1.1);
    }

    // On-planet WASD / Arrow surface walking
    let dPhi = 0;
    let dTheta = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dPhi -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dPhi += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dTheta -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dTheta += 1;

    if (dPhi !== 0 || dTheta !== 0) {
      const speed = 1.05 / (PLANETS[currentPlanetIndex].radius * 0.45);
      princeState.phi = Math.max(0.22, Math.min(Math.PI - 0.22, princeState.phi + dPhi * speed * dt));
      princeState.theta += (dTheta * speed * dt) / Math.max(0.35, Math.sin(princeState.phi));
      princeState.heading = Math.atan2(dTheta, dPhi);
      princeState.walkPhase += dt * 11;
    } else {
      princeState.walkPhase *= 0.88;
    }

    // Hop physics
    if (princeState.hopY > 0 || princeState.hopVel > 0) {
      princeState.hopY += princeState.hopVel * dt;
      princeState.hopVel -= 9.5 * dt;
      if (princeState.hopY < 0) {
        princeState.hopY = 0;
        princeState.hopVel = 0;
      }
    }

    const walkBob = Math.abs(Math.sin(princeState.walkPhase)) * 0.06;
    placePrinceOnPlanet(currentPlanetIndex, princeState.theta, princeState.phi, princeState.hopY + walkBob);
  }

  // Smooth overview / recenter camera transition
  if (camLerp.active) {
    camLerp.t += dt / camLerp.duration;
    const t = easeInOutCubic(Math.min(1, camLerp.t));
    camera.position.lerpVectors(camLerp.startPos, camLerp.endPos, t);
    controls.target.lerpVectors(camLerp.startTarget, camLerp.endTarget, t);
    if (camLerp.t >= 1) camLerp.active = false;
  }

  // Occasional Shooting Star across the cosmos
  shootingState.timer -= dt;
  if (!shootingState.active && shootingState.timer <= 0) {
    shootingState.active = true;
    shootingState.life = 0;
    shootingState.pos.set(
      (Math.random() - 0.5) * 90,
      25 + Math.random() * 35,
      -40 - Math.random() * 45
    );
    shootingState.vel.set(28 + Math.random() * 14, -10 - Math.random() * 8, 8);
    shootingStar.position.copy(shootingState.pos);
  }
  if (shootingState.active) {
    shootingState.life += dt;
    shootingStar.position.addScaledVector(shootingState.vel, dt);
    shootingStarMat.opacity = Math.sin(Math.min(1, shootingState.life / 1.1) * Math.PI) * 0.9;
    if (shootingState.life >= 1.1) {
      shootingState.active = false;
      shootingStarMat.opacity = 0;
      shootingState.timer = 4 + Math.random() * 6;
    }
  }

  controls.update();
  composer.render();
}

// Resize handler
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

// Clean helper hook for testing/inspection
window.__LP_WORLD__ = {
  jumpToPlanet,
  toggleOverview,
  getState: () => ({
    currentPlanetIndex,
    planetId: PLANETS[currentPlanetIndex].id,
    isOverview,
    loadedPlanets: planetObjects.length,
    hasLittlePrince: Boolean(littlePrince),
  }),
};

loadAllAssets().then(() => {
  animate();
}).catch((err) => {
  console.error('Failed to load Little Prince world:', err);
  loadingStatus.textContent = '載入模型時發生錯誤，請檢查 console。';
});
