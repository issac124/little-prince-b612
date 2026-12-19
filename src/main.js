import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { PLANETS, UI_TEXT } from './planets.js';
import { INTRO_CONTENT } from './introData.js';
import { OBJECT_INFO, resolveObjectInfoKey } from './objectInfo.js';
import { QUIZ_UI, drawRandomQuiz } from './quizData.js';
import { visitCounters } from './counters.js';
import { captureWorldPhoto } from './photoStudio.js';
import { generateCertificatePng, generateReflectionPostcardPng } from './certificate.js';
import { initMcpBridge, REMOTE_MCP_ORIGIN } from './mcpBridge.js';
import { musicBox } from './audio.js';

// ---------------------------------------------------------------------------
// DOM Elements
// ---------------------------------------------------------------------------
const container = document.getElementById('canvas-container');
const loadingScreen = document.getElementById('loading-screen');
const loadingTitle = document.getElementById('loading-title');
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
const controlsHint = document.getElementById('controls-hint');

const btnGuide = document.getElementById('btn-guide');
const btnGuideLabel = document.getElementById('btn-guide-label');
const btnOverview = document.getElementById('btn-overview');

const introOverlay = document.getElementById('intro-overlay');
const introEyebrow = document.getElementById('intro-eyebrow');
const introHeading = document.getElementById('intro-heading');
const introPreface = document.getElementById('intro-preface');
const introCards = document.getElementById('intro-cards');
const introEpilogue = document.getElementById('intro-epilogue');
const introEnterTop = document.getElementById('intro-enter-top');
const introEnterHero = document.getElementById('intro-enter-hero');
const introEnterBottom = document.getElementById('intro-enter-bottom');
const introBackBtn = document.getElementById('intro-back-btn');
const introHomeSub = document.getElementById('intro-home-sub');
const introSubpages = {
  home: document.getElementById('intro-page-home'),
  planets: document.getElementById('intro-page-planets'),
  agent: document.getElementById('intro-page-agent'),
  quiz: document.getElementById('intro-page-quiz'),
  guestbook: document.getElementById('intro-page-guestbook'),
};
let activeIntroPage = 'home';
const introLangBtn = document.getElementById('intro-lang-btn');
const introLangLabel = document.getElementById('intro-lang-label');
const introVisitorPill = document.getElementById('intro-visitor-pill');
const introQuizJump = document.getElementById('intro-quiz-jump');
const introQuizSection = document.getElementById('intro-quiz');
const quizTitle = document.getElementById('quiz-title');
const quizSub = document.getElementById('quiz-sub');
const quizScoreEl = document.getElementById('quiz-score');
const quizResetBtn = document.getElementById('quiz-reset');
const quizRankEl = document.getElementById('quiz-rank');
const quizListEl = document.getElementById('quiz-list');

const hudVisitors = document.getElementById('hud-visitors');
const hudPlanetVisits = document.getElementById('hud-planet-visits');
const hudMcpBadge = document.getElementById('hud-mcp-badge');

const btnPhoto = document.getElementById('btn-photo');
const btnPhotoLabel = document.getElementById('btn-photo-label');
const cameraFlash = document.getElementById('camera-flash');
const photoModal = document.getElementById('photo-modal');
const photoModalTitle = document.getElementById('photo-modal-title');
const photoPreview = document.getElementById('photo-preview');
const photoClose = document.getElementById('photo-close');
const photoModePostcard = document.getElementById('photo-mode-postcard');
const photoModeClean = document.getElementById('photo-mode-clean');
const photoDownload = document.getElementById('photo-download');

const webglFallback = document.getElementById('webgl-fallback');
const webglFallbackTitle = document.getElementById('webgl-fallback-title');
const webglFallbackDesc = document.getElementById('webgl-fallback-desc');
const introPassportPill = document.getElementById('intro-passport-pill');
const hudPassport = document.getElementById('hud-passport');
const quizCertWrap = document.getElementById('quiz-cert-wrap');
const btnDownloadCert = document.getElementById('btn-download-cert');
const leaderboardTitle = document.getElementById('leaderboard-title');
const leaderboardList = document.getElementById('leaderboard-list');
const photoShareBtn = document.getElementById('photo-share');
const photoShareResult = document.getElementById('photo-share-result');
const btnSpeakQuote = document.getElementById('btn-speak-quote');
const btnSpeakObject = document.getElementById('btn-speak-object');
const mobileControls = document.getElementById('mobile-controls');

const pulseVisitors = document.getElementById('pulse-visitors');
const pulseGuestbook = document.getElementById('pulse-guestbook');
const pulseChampion = document.getElementById('pulse-champion');
const agentInviteBadge = document.getElementById('agent-invite-badge');
const agentInviteTitle = document.getElementById('agent-invite-title');
const agentInviteChips = document.getElementById('agent-invite-chips');
const agentMagicLabel = document.getElementById('agent-magic-label');
const agentMagicPrimary = document.getElementById('agent-magic-primary');
const agentMagicAlt = document.getElementById('agent-magic-alt');
const btnCopyMagicPrimary = document.getElementById('btn-copy-magic-primary');
const btnCopyMagicAlt = document.getElementById('btn-copy-magic-alt');
const agentHappensTitle = document.getElementById('agent-happens-title');
const agentHappensGrid = document.getElementById('agent-happens-grid');
const agentPlatformsTitle = document.getElementById('agent-platforms-title');
const agentPlatformsList = document.getElementById('agent-platforms-list');
const agentAdvancedSummary = document.getElementById('agent-advanced-summary');
const agentStep1Label = document.getElementById('agent-step1-label');
const agentStep1Hint = document.getElementById('agent-step1-hint');
const agentClientsBody = document.getElementById('agent-clients-body');
const agentStep2Label = document.getElementById('agent-step2-label');
const agentMcpUrl = document.getElementById('agent-mcp-url');
const agentInvitePrompt = document.getElementById('agent-invite-prompt');
const btnCopyMcpUrl = document.getElementById('btn-copy-mcp-url');
const btnCopyAgentPrompt = document.getElementById('btn-copy-agent-prompt');
const btnCopyBoth = document.getElementById('btn-copy-both');

const livePulseCache = { visitors: null, guestbook: null, championName: null, championScore: null };
function renderLivePulse() {
  const ai = INTRO_CONTENT[currentLang]?.agentInvite;
  if (!ai) return;
  if (pulseVisitors && livePulseCache.visitors !== null) {
    pulseVisitors.textContent = ai.pulseVisitors(livePulseCache.visitors);
  }
  if (pulseGuestbook && livePulseCache.guestbook !== null) {
    pulseGuestbook.textContent = ai.pulseGuestbook(livePulseCache.guestbook);
  }
  if (pulseChampion) {
    if (livePulseCache.championName) {
      pulseChampion.textContent = ai.pulseChampion(livePulseCache.championName, livePulseCache.championScore ?? 10);
    } else if (livePulseCache.visitors !== null) {
      pulseChampion.textContent = ai.pulseChampionEmpty;
    }
  }
}

async function fetchLivePulse() {
  const base = 'https://little-prince-b612-mcp.little-prince-b612-cloudflare-mcp.workers.dev';
  try {
    const [statusRes, gbRes, lbRes] = await Promise.all([
      fetch(`${base}/stats`).then((r) => r.json()).catch(() => null),
      fetch(`${base}/guestbook?limit=1`).then((r) => r.json()).catch(() => null),
      fetch(`${base}/leaderboard`).then((r) => r.json()).catch(() => null),
    ]);
    const remoteVisitors = statusRes?.totalVisitors || statusRes?.worldState?.counters?.totalVisitors;
    if (typeof remoteVisitors === 'number' && remoteVisitors > 0) livePulseCache.visitors = remoteVisitors;
    if (typeof gbRes?.total === 'number') livePulseCache.guestbook = gbRes.total;
    else if (Array.isArray(gbRes?.entries)) livePulseCache.guestbook = gbRes.entries.length;
    else if (Array.isArray(gbRes?.messages)) livePulseCache.guestbook = gbRes.messages.length;
    const top = lbRes?.leaderboard?.[0];
    if (top) {
      livePulseCache.championName = top.agent_name || top.agentName;
      livePulseCache.championScore = top.score;
    }
    renderLivePulse();
  } catch { /* ignore */ }
}
const introGuestbookJump = document.getElementById('intro-guestbook-jump');
const introGuestbookSection = document.getElementById('intro-guestbook');
const guestbookTitle = document.getElementById('guestbook-title');
const guestbookSub = document.getElementById('guestbook-sub');
const guestbookForm = document.getElementById('guestbook-form');
const gbAuthor = document.getElementById('gb-author');
const gbOwner = document.getElementById('gb-owner');
const gbRole = document.getElementById('gb-role');
const gbOwnerRole = document.getElementById('gb-owner-role');
const gbTamed = document.getElementById('gb-tamed');
const gbQ1 = document.getElementById('gb-q1');
const gbQ2 = document.getElementById('gb-q2');
const gbQ3 = document.getElementById('gb-q3');
const gbSubmit = document.getElementById('gb-submit');
const gbFilterBar = document.getElementById('gb-filter-bar');
const gbRandomBtn = document.getElementById('gb-random-btn');
const guestbookList = document.getElementById('guestbook-list');
let cachedGuestbook = [];
let activeGbRole = '';
let activeGbSort = 'latest';

let lastPhotoPostcardUrl = '';
let lastPhotoCleanUrl = '';
let photoUsePostcard = true;
let activeQuizQuestions = drawRandomQuiz(10);
const quizAnswers = {};

// 9-Planet Passport Stamp persistence
const PASSPORT_KEY = 'lp_passport_stamps_v1';
let stampedPlanets = new Set(['b612']);
try {
  const savedStamps = JSON.parse(localStorage.getItem(PASSPORT_KEY) || '["b612"]');
  if (Array.isArray(savedStamps)) stampedPlanets = new Set(savedStamps);
} catch {
  // ignore
}
function stampPlanet(planetId) {
  stampedPlanets.add(planetId);
  try {
    localStorage.setItem(PASSPORT_KEY, JSON.stringify([...stampedPlanets]));
  } catch {
    // ignore
  }
  updatePassportUI();
}
const btnOverviewLabel = document.getElementById('btn-overview-label');
const btnSpecial = document.getElementById('btn-special');
const btnSpecialLabel = document.getElementById('btn-special-label');
const btnMusic = document.getElementById('btn-music');
const btnMusicLabel = document.getElementById('btn-music-label');
const btnQuote = document.getElementById('btn-quote');
const btnQuoteLabel = document.getElementById('btn-quote-label');
const btnLang = document.getElementById('btn-lang');
const btnLangLabel = document.getElementById('btn-lang-label');
const flightBanner = document.getElementById('flight-banner');
const flightText = document.getElementById('flight-text');
const planetNav = document.getElementById('planet-nav');

const objectCard = document.getElementById('object-card');
const objectIcon = document.getElementById('object-icon');
const objectTag = document.getElementById('object-tag');
const objectName = document.getElementById('object-name');
const objectDesc = document.getElementById('object-desc');
const objectQuote = document.getElementById('object-quote');
const objectClose = document.getElementById('object-close');
let activeObjectKey = null;

const LANGS = ['zh', 'en', 'fr'];
const savedLang = localStorage.getItem('lp_lang');
let currentLang = LANGS.includes(savedLang) ? savedLang : 'zh';
const T = () => UI_TEXT[currentLang];
const PText = (p) => p[currentLang];

// ---------------------------------------------------------------------------
// WebGL Availability Check + Renderer, Scene, Camera, Post-Processing
// ---------------------------------------------------------------------------
function detectWebGL() {
  try {
    const test = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (test.getContext('webgl2') || test.getContext('webgl')));
  } catch {
    return false;
  }
}

let hasWebGL = detectWebGL();
let renderer = null;
let controls = null;
let composer = null;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0c112b, 0.0065);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 450);
camera.position.set(5.8, 4.2, 6.2);

if (hasWebGL) {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 68;
    controls.rotateSpeed = 0.72;
    controls.panSpeed = 0.6;

    // Post-processing (soft dreamy storybook bloom)
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.42,
      0.65,
      0.76
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  } catch (err) {
    console.warn('WebGL init failed, switching to static fallback:', err);
    hasWebGL = false;
    renderer = null;
    controls = null;
    composer = null;
  }
}

function activateWebGLFallback() {
  if (webglFallback) webglFallback.classList.remove('hidden');
  if (loadingScreen) loadingScreen.classList.add('fade-out');
}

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
const planetObjects = []; // { data, group, model, animRefs, hitMesh, interactiveMeshes }
const clickableMeshes = [];
const littlePrinceMeshes = [];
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

  // Populate 5,000 GPU-instanced roses + drifting rose petals on the 5,000 Roses planet!
  if (planetId === 'roses5000') {
    const roseSea = createFiveThousandRoses(2.8);
    root.add(roseSea.group);
    refs.roseSea = roseSea;
  }

  return refs;
}

/**
 * Creates 5,000 GPU-instanced stylized roses evenly distributed around the
 * spherical garden planet (Fibonacci sphere) + drifting glowing rose petals.
 * Only 2 draw calls for all 5,000 roses — silky 60 FPS!
 */
function createFiveThousandRoses(radius) {
  const COUNT = 5000;
  const group = new THREE.Group();

  const stemGeo = new THREE.CylinderGeometry(0.008, 0.012, 0.14, 5);
  stemGeo.translate(0, 0.07, 0);
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x356e41,
    roughness: 0.8,
  });

  const bloomGeo = new THREE.DodecahedronGeometry(0.044, 0);
  bloomGeo.scale(1.0, 0.82, 1.0);
  bloomGeo.translate(0, 0.155, 0);
  const bloomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xd92652,
    emissiveIntensity: 0.38,
    roughness: 0.42,
  });

  const stemsInst = new THREE.InstancedMesh(stemGeo, stemMat, COUNT);
  const bloomsInst = new THREE.InstancedMesh(bloomGeo, bloomMat, COUNT);
  stemsInst.userData.infoKey = 'roses_sea';
  bloomsInst.userData.infoKey = 'roses_sea';

  const palette = [
    new THREE.Color('#e63256'),
    new THREE.Color('#c91c42'),
    new THREE.Color('#ff668c'),
    new THREE.Color('#ff4778'),
    new THREE.Color('#ff8aa8'),
    new THREE.Color('#d9294f'),
  ];

  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Deterministic pseudo-random helper
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  let placed = 0;
  for (let i = 0; i < COUNT; i++) {
    // Fibonacci sphere distribution with subtle organic jitter
    const y = 1 - ((i + 0.5) / COUNT) * 2;
    const rRing = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + (hash(i) - 0.5) * 0.08;
    const phi = Math.acos(Math.max(-1, Math.min(1, y)));

    normal.set(rRing * Math.cos(theta), y, rRing * Math.sin(theta)).normalize();

    // Leave graceful clearing right under North Pole archway so archway & path stay crisp
    let scale = 0.72 + hash(i + 999) * 0.62;
    if (phi < 0.25) {
      // Cluster slightly outside the archway opening
      normal.set(
        Math.sin(0.28 + hash(i + 7) * 0.25) * Math.cos(theta),
        Math.cos(0.28 + hash(i + 7) * 0.25),
        Math.sin(0.28 + hash(i + 7) * 0.25) * Math.sin(theta)
      ).normalize();
    }

    const surfaceR = radius - 0.015;
    dummy.position.copy(normal).multiplyScalar(surfaceR);
    dummy.quaternion.setFromUnitVectors(upVec, normal);
    dummy.rotateY(hash(i + 42) * Math.PI * 2);
    dummy.rotateX((hash(i + 13) - 0.5) * 0.26);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();

    stemsInst.setMatrixAt(placed, dummy.matrix);
    bloomsInst.setMatrixAt(placed, dummy.matrix);
    bloomsInst.setColorAt(placed, palette[i % palette.length]);
    placed++;
  }

  stemsInst.instanceMatrix.needsUpdate = true;
  bloomsInst.instanceMatrix.needsUpdate = true;
  if (bloomsInst.instanceColor) bloomsInst.instanceColor.needsUpdate = true;
  group.add(stemsInst, bloomsInst);

  // Drifting glowing rose petals orbiting the garden planet
  const petalCount = 160;
  const petalPos = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    const r = radius + 0.35 + Math.random() * 1.45;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    petalPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    petalPos[i * 3 + 1] = r * Math.cos(ph);
    petalPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  const petalMat = new THREE.PointsMaterial({
    color: 0xff8fb1,
    size: 0.13,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const petals = new THREE.Points(petalGeo, petalMat);
  group.add(petals);

  return { group, bloomMat, petals };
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

    // Collect clickable 3D prop meshes on this planet
    const interactiveMeshes = [];
    model.traverse((c) => {
      if (c.isMesh && !c.name.endsWith('_Body') && !c.name.includes('_Smoke_')) {
        interactiveMeshes.push(c);
      }
    });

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
    planetObjects.push({ data: pData, group, model, animRefs, hitMesh, interactiveMeshes });
    const pt = PText(pData);
    updateProgress(T().loadingItem(pt.shortCode, pt.name, loaded, total));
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
      littlePrinceMeshes.push(c);
    }
    if (c.name === 'LP_ScarfTail') lpScarf = c;
  });
  littlePrince.add(lpModel);
  scene.add(littlePrince);
  updateProgress(T().loadingReady);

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
  if (!controls) return;
  const { pos, target } = getIdealCameraForPlanet(idx);
  camera.position.copy(pos);
  controls.target.copy(target);
  controls.update();
}

function selectPlanetUI(idx) {
  const p = PLANETS[idx];
  const pt = PText(p);
  hudCode.textContent = p.code;
  hudTitle.textContent = pt.title;
  hudSubtitle.textContent = pt.subtitle;
  quoteZh.textContent = pt.quote;
  quoteFr.textContent = p.quoteFr;
  quoteFr.style.display = currentLang === 'fr' ? 'none' : '';
  storyNote.textContent = pt.storyNote;
  btnSpecialLabel.textContent = pt.specialLabel;

  targetSky.top.set(p.skyTop);
  targetSky.mid.set(p.skyMid);
  targetSky.horizon.set(p.skyHorizon);
  targetSky.key.set(p.keyLight);
  targetSky.rim.set(p.rimLight);

  document.querySelectorAll('.planet-node').forEach((el, i) => {
    el.classList.toggle('active', i === idx);
  });
}

function isIntroOpen() {
  return introOverlay && !introOverlay.classList.contains('hidden-intro');
}

function closeIntro(targetPlanetIdx = null) {
  if (!introOverlay) return;
  introOverlay.classList.add('hidden-intro');
  if (typeof targetPlanetIdx === 'number') {
    jumpToPlanet(targetPlanetIdx);
  }
}

function showIntroPage(pageName = 'home') {
  activeIntroPage = introSubpages[pageName] ? pageName : 'home';
  Object.entries(introSubpages).forEach(([key, el]) => {
    if (el) el.classList.toggle('hidden', key !== activeIntroPage);
  });
  if (introBackBtn) introBackBtn.classList.toggle('hidden', activeIntroPage === 'home');
  if (introOverlay) introOverlay.scrollTop = 0;
}

function openIntro(pageName = 'home') {
  if (!introOverlay) return;
  showIntroPage(pageName);
  introOverlay.classList.remove('hidden-intro');
}

function renderIntroGuide() {
  if (!introCards) return;
  const content = INTRO_CONTENT[currentLang];
  introEyebrow.textContent = content.eyebrow;
  introHeading.textContent = content.heading;
  introPreface.textContent = content.preface;
  introEpilogue.textContent = content.epilogue;
  introEnterTop.textContent = content.enterBtn;
  if (introEnterHero) introEnterHero.textContent = content.enterBottomBtn;
  introEnterBottom.textContent = content.enterBottomBtn;
  if (introBackBtn && content.backMenuBtn) introBackBtn.textContent = content.backMenuBtn;
  if (introHomeSub && content.homeSubtitle) introHomeSub.textContent = content.homeSubtitle;
  if (content.menuCards) {
    ['planets', 'agent', 'quiz', 'guestbook'].forEach((key) => {
      const card = content.menuCards[key];
      const tEl = document.getElementById(`menu-${key}-title`);
      const dEl = document.getElementById(`menu-${key}-desc`);
      if (tEl && card) tEl.textContent = card.title;
      if (dEl && card) dEl.textContent = card.desc;
    });
  }
  if (content.agentInvite) {
    const ai = content.agentInvite;
    if (agentInviteBadge) agentInviteBadge.textContent = ai.badge;
    if (agentInviteTitle) agentInviteTitle.textContent = ai.title;
    if (agentInviteChips && ai.chips) {
      agentInviteChips.innerHTML = ai.chips.map((c) => `<span class="agent-chip">${c}</span>`).join('');
    }
    if (agentMagicLabel) agentMagicLabel.textContent = ai.magicLabel;
    if (agentMagicPrimary) agentMagicPrimary.textContent = ai.magicPrimary;
    if (btnCopyMagicPrimary) btnCopyMagicPrimary.textContent = ai.magicPrimaryBtn;
    if (agentMagicAlt) agentMagicAlt.textContent = ai.magicAlt;
    if (btnCopyMagicAlt) btnCopyMagicAlt.textContent = ai.magicAltBtn;
    if (agentHappensTitle) agentHappensTitle.textContent = ai.happensTitle;
    if (agentHappensGrid && ai.happensSteps) {
      agentHappensGrid.innerHTML = ai.happensSteps
        .map((s) => `<div class="agent-happens-card"><div class="happens-num">${s.num}</div><strong>${s.title}</strong><p>${s.desc}</p></div>`)
        .join('');
    }
    if (agentPlatformsTitle) agentPlatformsTitle.textContent = ai.platformsTitle;
    if (agentPlatformsList && ai.platforms) {
      agentPlatformsList.innerHTML = ai.platforms
        .map((p) => `<details class="agent-platform-item"><summary><span class="platform-icon">${p.icon}</span> ${p.name}</summary><div class="platform-body">${p.body}</div></details>`)
        .join('');
    }
    if (agentAdvancedSummary) agentAdvancedSummary.textContent = ai.advancedSummary;
    if (agentStep1Label) agentStep1Label.textContent = ai.step1Label;
    if (agentStep1Hint) agentStep1Hint.innerHTML = ai.step1Hint;
    if (agentClientsBody) agentClientsBody.innerHTML = ai.clientsHtml;
    if (agentStep2Label) agentStep2Label.textContent = ai.step2Label;
    if (agentMcpUrl) agentMcpUrl.textContent = ai.mcpUrl;
    if (agentInvitePrompt) agentInvitePrompt.textContent = ai.prompt;
    if (btnCopyMcpUrl) btnCopyMcpUrl.textContent = ai.copyUrlBtn;
    if (btnCopyAgentPrompt) btnCopyAgentPrompt.textContent = ai.copyPromptBtn;
    if (btnCopyBoth) btnCopyBoth.textContent = ai.copyBothBtn;
    renderLivePulse();
  }

  if (content.guestbook) {
    const gb = content.guestbook;
    if (introGuestbookJump) introGuestbookJump.textContent = gb.navBtn;
    if (guestbookTitle) guestbookTitle.textContent = gb.title;
    if (guestbookSub) guestbookSub.textContent = gb.sub;
    if (gbAuthor) gbAuthor.placeholder = gb.namePlaceholder;
    if (gbOwner) gbOwner.placeholder = gb.ownerPlaceholder;
    if (gbQ1) gbQ1.placeholder = gb.q1Placeholder;
    if (gbQ2) gbQ2.placeholder = gb.q2Placeholder;
    if (gbQ3) gbQ3.placeholder = gb.q3Placeholder;
    if (gbSubmit) gbSubmit.textContent = gb.submitBtn;
    if (gbRandomBtn) gbRandomBtn.textContent = gb.randomBtn;
    if (gbFilterBar) {
      const allBtn = gbFilterBar.querySelector('[data-role=""]');
      if (allBtn) allBtn.textContent = gb.filterAll;
    }
    if (gbRole) {
      Array.from(gbRole.options).forEach((opt) => {
        if (gb.roles[opt.value]) opt.textContent = gb.roles[opt.value];
      });
    }
    if (gbOwnerRole) {
      Array.from(gbOwnerRole.options).forEach((opt) => {
        if (!opt.value) opt.textContent = gb.ownerRoleNone;
        else if (gb.roles[opt.value]) opt.textContent = gb.roles[opt.value];
      });
    }
    if (gbTamed) {
      Array.from(gbTamed.options).forEach((opt) => {
        if (gb.tamedLabels[opt.value]) opt.textContent = gb.tamedLabels[opt.value];
      });
    }
    renderGuestbookEntries();
  }

  introCards.innerHTML = '';
  content.planets.forEach((item) => {
    const pData = PLANETS[item.planetIndex];
    const card = document.createElement('article');
    card.className = 'intro-card';
    card.style.setProperty('--orb-color', pData.orbColor);
    card.style.setProperty('--orb-light', pData.orbLight);
    card.style.setProperty('--orb-glow', pData.orbGlow);

    const quotesHtml = item.quotes
      .map((q) => `<blockquote class="intro-quote-item">${q}</blockquote>`)
      .join('');

    card.innerHTML = `
      <div class="intro-card-head">
        <span class="intro-orb">✦</span>
        <h2 class="intro-card-title">${item.title}</h2>
        <span class="intro-card-visits" data-planet-id="${pData.id}">${T().planetVisitsLabel(visitCounters.getPlanetCount(pData.id))}</span>
      </div>
      <p class="intro-card-lead">${item.lead}</p>
      <div class="intro-section-label">${content.highlightsLabel}</div>
      <p class="intro-card-highlights">${item.highlights}</p>
      <div class="intro-section-label">${content.quotesLabel}</div>
      <div class="intro-quotes">${quotesHtml}</div>
      <button class="intro-visit-btn" type="button">${content.visitPlanetBtn}</button>
    `;

    card.querySelector('.intro-visit-btn').addEventListener('click', () => {
      closeIntro(item.planetIndex);
    });
    introCards.appendChild(card);
  });
}

function showObjectCard(key) {
  const info = OBJECT_INFO[key];
  if (!info || !objectCard) return;
  activeObjectKey = key;
  const loc = info[currentLang];
  objectIcon.textContent = info.icon;
  objectTag.textContent = loc.tag;
  objectName.textContent = loc.name;
  objectDesc.textContent = loc.desc;
  objectQuote.textContent = loc.quote;
  objectCard.classList.remove('hidden');
}

function hideObjectCard() {
  activeObjectKey = null;
  if (objectCard) objectCard.classList.add('hidden');
}

function raycastActiveObject() {
  if (isOverview || flight.active || isIntroOpen()) return null;
  const pObj = planetObjects[currentPlanetIndex];
  if (!pObj) return null;
  const targets = [...pObj.interactiveMeshes, ...littlePrinceMeshes];
  const hits = raycaster.intersectObjects(targets, false);
  for (let i = 0; i < hits.length; i++) {
    const key = resolveObjectInfoKey(hits[i].object, pObj.data.id);
    if (key && OBJECT_INFO[key]) {
      return { key, hit: hits[i] };
    }
  }
  return null;
}

function renderQuiz() {
  if (!quizListEl) return;
  const qu = QUIZ_UI[currentLang];
  quizTitle.textContent = qu.sectionTitle;
  quizSub.textContent = qu.sectionSub;
  if (introQuizJump) introQuizJump.textContent = qu.navBtn;
  if (quizResetBtn) quizResetBtn.textContent = qu.resetBtn;

  let score = 0;
  let answered = 0;
  activeQuizQuestions.forEach((item, idx) => {
    if (typeof quizAnswers[idx] === 'number') {
      answered++;
      if (quizAnswers[idx] === item.answer) score++;
    }
  });
  quizScoreEl.textContent = qu.scoreLabel(score, answered, activeQuizQuestions.length);
  if (answered === activeQuizQuestions.length) {
    quizRankEl.textContent = qu.rankTitle(score);
    quizRankEl.classList.remove('hidden');
    if (quizCertWrap) quizCertWrap.classList.remove('hidden');
  } else {
    quizRankEl.classList.add('hidden');
    if (quizCertWrap) quizCertWrap.classList.toggle('hidden', stampedPlanets.size < PLANETS.length);
  }

  quizListEl.innerHTML = '';
  activeQuizQuestions.forEach((item, qIdx) => {
    const loc = item[currentLang];
    const chosen = quizAnswers[qIdx];
    const isAnswered = typeof chosen === 'number';
    const card = document.createElement('div');
    card.className = 'quiz-card';

    const optsHtml = loc.options
      .map((opt, oIdx) => {
        let cls = 'quiz-opt';
        if (isAnswered) {
          if (oIdx === item.answer) cls += ' correct';
          else if (oIdx === chosen) cls += ' wrong';
        }
        return `<button class="${cls}" type="button" data-opt="${oIdx}" ${isAnswered ? 'disabled' : ''}>${opt}</button>`;
      })
      .join('');

    const isRight = chosen === item.answer;
    const fbCls = isAnswered ? 'quiz-feedback' : 'quiz-feedback hidden';
    const fbDetail = isRight ? qu.correctBadge : `${qu.wrongBadge}${loc.options[item.answer]}`;

    card.innerHTML = `
      <div class="quiz-q">${qIdx + 1}. ${loc.q} <span style="opacity:0.55;font-size:0.75rem;">(#${item.id}/100)</span></div>
      <div class="quiz-options">${optsHtml}</div>
      <div class="${fbCls}">
        <strong>${fbDetail}</strong>
        <div><button class="quiz-visit-link" type="button">${qu.visitHint}</button></div>
      </div>
    `;

    card.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizAnswers[qIdx] = Number(btn.dataset.opt);
        if (quizAnswers[qIdx] === item.answer) musicBox.playHopSparkle();
        renderQuiz();
      });
    });

    const visitBtn = card.querySelector('.quiz-visit-link');
    if (visitBtn) {
      visitBtn.addEventListener('click', () => closeIntro(item.planetIndex));
    }

    quizListEl.appendChild(card);
  });
}

function updatePassportUI() {
  const count = stampedPlanets.size;
  const total = PLANETS.length;
  if (introPassportPill) introPassportPill.textContent = T().passportLabel(count, total);
  if (hudPassport) hudPassport.textContent = `🪐 ${count}/${total}`;
  document.querySelectorAll('.planet-node').forEach((btn, idx) => {
    btn.classList.toggle('stamped', stampedPlanets.has(PLANETS[idx].id));
  });
  if (quizCertWrap && count >= total) quizCertWrap.classList.remove('hidden');
}

function escapeHtmlText(str = '') {
  return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function renderGuestbookEntries() {
  if (!guestbookList) return;
  const gb = INTRO_CONTENT[currentLang].guestbook;
  if (!cachedGuestbook.length) {
    guestbookList.innerHTML = `<p class="quiz-sub">${gb.empty}</p>`;
    return;
  }
  guestbookList.innerHTML = '';
  cachedGuestbook.forEach((entry) => {
    const roleLabel = (gb.roles && gb.roles[entry.role]) || entry.role;
    const ownerRoleLabel = entry.ownerRole && gb.roles && gb.roles[entry.ownerRole] ? gb.roles[entry.ownerRole] : '';
    const pairLabel = ownerRoleLabel ? `${roleLabel} ⇄ ${ownerRoleLabel}` : roleLabel;
    const tamedLabel = (gb.tamedLabels && gb.tamedLabels[entry.tamedBy]) || '';
    const isHuman = entry.authorType === 'human';
    const typeBadge = isHuman ? gb.humanBadge : gb.aiBadge;
    const ownerLine = entry.ownerName ? `<div class="gb-owner">${gb.toPrefix} ${escapeHtmlText(entry.ownerName)}</div>` : '';
    const dateStr = (entry.createdAt || '').slice(0, 10);

    let bodyHtml = `<p class="gb-msg">${escapeHtmlText(entry.message)}</p>`;
    if (entry.answer && (entry.answer.uniqueBecause || entry.answer.whoTamed || entry.answer.secret)) {
      const a = entry.answer;
      bodyHtml = `<div class="gb-answers">
        ${a.uniqueBecause ? `<div class="gb-ans-row"><strong>${gb.q1Tag}：</strong>${escapeHtmlText(a.uniqueBecause)}</div>` : ''}
        ${a.whoTamed ? `<div class="gb-ans-row"><strong>${gb.q2Tag}：</strong>${escapeHtmlText(a.whoTamed)}</div>` : ''}
        ${a.secret ? `<div class="gb-ans-row"><strong>${gb.q3Tag}：</strong>${escapeHtmlText(a.secret)}</div>` : ''}
      </div>`;
    }

    const repliesHtml = (entry.replies || []).length
      ? `<div class="gb-replies">${entry.replies
          .map((r) => `<div class="gb-reply-item"><strong>${escapeHtmlText(r.authorName)}</strong>${escapeHtmlText(r.message)}</div>`)
          .join('')}</div>`
      : '';

    const card = document.createElement('article');
    card.className = 'gb-card';
    card.innerHTML = `
      <div class="gb-card-top">
        <div class="gb-author-wrap">
          <span class="gb-author">${escapeHtmlText(entry.authorName)}</span>
          <span class="gb-type-badge ${isHuman ? 'human' : ''}">${typeBadge}</span>
        </div>
      </div>
      <div class="gb-badges-row">
        <span class="gb-role-pill">${pairLabel}</span>
        ${tamedLabel ? `<span class="gb-tamed-pill">${tamedLabel}</span>` : ''}
      </div>
      ${ownerLine}
      ${bodyHtml}
      ${repliesHtml}
      <div class="gb-card-foot">
        <div class="gb-date">✦ ${escapeHtmlText(entry.planetId || 'b612')} · ${dateStr}</div>
        <div class="gb-foot-btns">
          <button class="gb-reply-toggle gb-postcard-btn" type="button">${gb.postcardBtn || '📸 明信片'}</button>
          <button class="gb-reply-toggle" type="button">${gb.replyBtn}</button>
        </div>
      </div>
      <form class="gb-reply-form hidden">
        <input class="gb-input gb-r-name" type="text" maxlength="40" required placeholder="${gb.replyNamePh}" />
        <input class="gb-input gb-r-msg" type="text" maxlength="300" required placeholder="${gb.replyMsgPh}" />
        <button class="pill-btn pill-compact" type="submit">${gb.replySend}</button>
      </form>
    `;

    const postcardBtn = card.querySelector('.gb-postcard-btn');
    if (postcardBtn) {
      postcardBtn.addEventListener('click', () => {
        const bgImgEl = webglFallback ? webglFallback.querySelector('img') : null;
        const msgText =
          entry.answer && (entry.answer.uniqueBecause || entry.answer.whoTamed || entry.answer.secret)
            ? [entry.answer.uniqueBecause, entry.answer.whoTamed, entry.answer.secret].filter(Boolean).join('\n')
            : entry.message;
        const dataUrl = generateReflectionPostcardPng({
          bgImgEl,
          authorName: entry.authorName,
          ownerName: entry.ownerName,
          roleLabel: pairLabel,
          tamedLabel,
          planetId: entry.planetId || 'b612',
          message: msgText,
          dateStr,
        });
        lastPhotoPostcardUrl = dataUrl;
        lastPhotoCleanUrl = dataUrl;
        photoUsePostcard = true;
        updatePhotoPreviewMode();
        if (photoDownload) photoDownload.download = `little-prince-reflection-${entry.id || 'card'}.png`;
        if (photoShareResult) {
          photoShareResult.classList.add('hidden');
          photoShareResult.textContent = '';
        }
        if (photoShareBtn) photoShareBtn.textContent = T().photoShare;
        if (photoModal) photoModal.classList.remove('hidden');
        try { musicBox.playShutter(); } catch { /* ignore */ }
      });
    }

    const toggleBtn = card.querySelector('.gb-reply-toggle:not(.gb-postcard-btn)');
    const rForm = card.querySelector('.gb-reply-form');
    toggleBtn.addEventListener('click', () => rForm.classList.toggle('hidden'));
    rForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const rName = rForm.querySelector('.gb-r-name').value.trim();
      const rMsg = rForm.querySelector('.gb-r-msg').value.trim();
      if (!rName || !rMsg) return;
      const res = await fetch(`${REMOTE_MCP_ORIGIN}/guestbook/${entry.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorName: rName, authorType: 'human', message: rMsg }),
      });
      const json = await res.json();
      if (json.ok) {
        musicBox.playHopSparkle();
        loadGuestbook();
      }
    });

    guestbookList.appendChild(card);
  });
}

async function loadGuestbook() {
  if (!guestbookList) return;
  try {
    const qs = new URLSearchParams({ limit: '30', sort: activeGbSort });
    if (activeGbRole) qs.set('role', activeGbRole);
    const res = await fetch(`${REMOTE_MCP_ORIGIN}/guestbook?${qs.toString()}`);
    if (!res.ok) return;
    const json = await res.json();
    cachedGuestbook = json.entries || [];
    renderGuestbookEntries();
  } catch {
    renderGuestbookEntries();
  }
}

async function loadLeaderboard() {
  if (!leaderboardList) return;
  try {
    const res = await fetch(`${REMOTE_MCP_ORIGIN}/leaderboard`);
    if (!res.ok) return;
    const json = await res.json();
    const list = json.leaderboard || [];
    if (list.length === 0) {
      leaderboardList.innerHTML = `<span class="quiz-sub">${T().leaderboardEmpty}</span>`;
      return;
    }
    leaderboardList.innerHTML = list
      .slice(0, 12)
      .map(
        (row, idx) =>
          `<span class="lb-item"><span>#${idx + 1} ${row.agentName}</span><span class="lb-score">${row.score}/10</span></span>`
      )
      .join('');
  } catch {
    leaderboardList.innerHTML = `<span class="quiz-sub">${T().leaderboardEmpty}</span>`;
  }
}

// Trilingual Web Speech API Story Narration
function speakStoryText(text, btnEl) {
  if (!('speechSynthesis' in window)) return;
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    document.querySelectorAll('.speak-btn, #btn-speak-object').forEach((b) => b.classList.remove('speaking'));
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = currentLang === 'fr' ? 'fr-FR' : currentLang === 'en' ? 'en-US' : 'zh-HK';
  utter.rate = 0.96;
  if (btnEl) btnEl.classList.add('speaking');
  utter.onend = () => {
    if (btnEl) btnEl.classList.remove('speaking');
  };
  window.speechSynthesis.speak(utter);
}

function updateCounterUI() {
  const t = T();
  const snap = visitCounters.getSnapshot();
  const totalText = `👁 ${t.visitorsLabel(snap.totalVisitors)}`;
  if (introVisitorPill) introVisitorPill.textContent = totalText;
  if (hudVisitors) hudVisitors.textContent = totalText;

  const curPlanet = PLANETS[currentPlanetIndex];
  if (hudPlanetVisits && curPlanet) {
    hudPlanetVisits.textContent = `✦ ${t.planetVisitsLabel(visitCounters.getPlanetCount(curPlanet.id))}`;
  }

  document.querySelectorAll('.planet-node').forEach((btn, idx) => {
    const vEl = btn.querySelector('.node-visits');
    if (vEl) vEl.textContent = `✦ ${visitCounters.getPlanetCount(PLANETS[idx].id)}`;
  });

  document.querySelectorAll('.intro-card-visits').forEach((el) => {
    const pid = el.dataset.planetId;
    if (pid) el.textContent = t.planetVisitsLabel(visitCounters.getPlanetCount(pid));
  });
}

function updatePhotoPreviewMode() {
  const url = photoUsePostcard ? lastPhotoPostcardUrl : lastPhotoCleanUrl;
  if (photoPreview) photoPreview.src = url;
  if (photoDownload) {
    photoDownload.href = url;
    const pid = PLANETS[currentPlanetIndex].id;
    photoDownload.download = `little-prince-${pid}-${photoUsePostcard ? 'postcard' : '3d'}.png`;
  }
  if (photoModePostcard) photoModePostcard.classList.toggle('active', photoUsePostcard);
  if (photoModeClean) photoModeClean.classList.toggle('active', !photoUsePostcard);
}

function takePhotoSnapshot({ showModal = true, postcard = true } = {}) {
  const p = PLANETS[currentPlanetIndex];
  const pt = PText(p);

  // Brief shutter flash + camera SFX
  if (cameraFlash) {
    cameraFlash.classList.add('flash');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => cameraFlash.classList.remove('flash'));
    });
  }
  try {
    musicBox.playShutter();
  } catch {
    // ignore if AudioContext blocked
  }

  const fallbackImgEl = webglFallback ? webglFallback.querySelector('img') : null;
  lastPhotoPostcardUrl = captureWorldPhoto({
    composer: hasWebGL ? composer : null,
    renderer: hasWebGL ? renderer : null,
    fallbackImgEl,
    planetCode: p.code,
    planetTitle: pt.title,
    quote: pt.quote,
    postcard: true,
  });
  lastPhotoCleanUrl = captureWorldPhoto({
    composer: hasWebGL ? composer : null,
    renderer: hasWebGL ? renderer : null,
    fallbackImgEl,
    planetCode: p.code,
    planetTitle: pt.title,
    quote: pt.quote,
    postcard: false,
  });

  if (showModal && photoModal) {
    photoUsePostcard = postcard;
    updatePhotoPreviewMode();
    if (photoShareResult) {
      photoShareResult.classList.add('hidden');
      photoShareResult.textContent = '';
    }
    if (photoShareBtn) photoShareBtn.textContent = T().photoShare;
    photoModal.classList.remove('hidden');
  }

  const chosenUrl = postcard ? lastPhotoPostcardUrl : lastPhotoCleanUrl;
  return {
    planetId: p.id,
    title: pt.title,
    quote: pt.quote,
    dataUrl: chosenUrl,
    base64: chosenUrl.split(',')[1],
  };
}

function closePhotoModal() {
  if (photoModal) photoModal.classList.add('hidden');
}

function applyLanguage() {
  const t = T();
  document.documentElement.lang = currentLang === 'zh' ? 'zh-Hant' : currentLang;
  document.title = t.pageTitle;
  if (loadingTitle) loadingTitle.textContent = t.loadingTitle;
  if (btnGuideLabel) btnGuideLabel.textContent = t.guideBtn;
  if (btnGuide) btnGuide.title = t.guideTitle;
  btnOverviewLabel.textContent = t.overviewBtn;
  btnOverview.title = t.overviewTitle;
  btnSpecial.title = t.specialTitle;
  if (btnPhotoLabel) btnPhotoLabel.textContent = t.photoBtn;
  if (btnPhoto) btnPhoto.title = t.photoTitle;
  if (photoModalTitle) photoModalTitle.textContent = t.photoModalTitle;
  if (photoModePostcard) photoModePostcard.textContent = t.photoPostcard;
  if (photoModeClean) photoModeClean.textContent = t.photoClean;
  if (photoShareBtn) photoShareBtn.textContent = t.photoShare;
  if (photoDownload) photoDownload.textContent = `⬇ ${t.photoDownload}`;
  if (hudMcpBadge) hudMcpBadge.textContent = `✦ ${t.mcpReady}`;
  if (btnDownloadCert) btnDownloadCert.textContent = t.certBtn;
  if (leaderboardTitle) leaderboardTitle.textContent = t.leaderboardTitle;
  if (webglFallbackTitle) webglFallbackTitle.textContent = t.webglFallbackTitle;
  if (webglFallbackDesc) webglFallbackDesc.textContent = t.webglFallbackDesc;
  btnMusicLabel.textContent = t.musicBtn;
  btnMusic.title = t.musicTitle;
  btnQuoteLabel.textContent = t.quoteBtn;
  btnQuote.title = t.quoteTitle;
  if (controlsHint) controlsHint.innerHTML = t.controlsHtml;

  // Highlight active language in all segmented 中 | EN | FR switchers
  document.querySelectorAll('.lang-seg-btn').forEach((btn) => {
    const isAct = btn.dataset.lang === currentLang;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });

  // Update bottom constellation dock labels
  document.querySelectorAll('.planet-node').forEach((btn, idx) => {
    const pt = PText(PLANETS[idx]);
    const codeEl = btn.querySelector('.node-code');
    const nameEl = btn.querySelector('.node-name');
    if (codeEl) codeEl.textContent = pt.shortCode;
    if (nameEl) nameEl.textContent = pt.name;
  });

  renderIntroGuide();
  renderQuiz();
  selectPlanetUI(currentPlanetIndex);
  updateCounterUI();
  updatePassportUI();
  if (activeObjectKey) showObjectCard(activeObjectKey);
}

function toggleLanguage() {
  const nextIdx = (LANGS.indexOf(currentLang) + 1) % LANGS.length;
  currentLang = LANGS[nextIdx];
  localStorage.setItem('lp_lang', currentLang);
  applyLanguage();
}

// ---------------------------------------------------------------------------
// Jump to Any Planet!
// ---------------------------------------------------------------------------
function jumpToPlanet(targetIdx) {
  if (targetIdx < 0 || targetIdx >= PLANETS.length) return;
  if (flight.active) return;
  hideObjectCard();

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

  const destText = PText(dest);
  flightText.textContent = T().flightText(destText.shortCode, destText.name);
  flightBanner.classList.remove('hidden');

  selectPlanetUI(targetIdx);
  musicBox.playJumpChime();
}

function toggleOverview() {
  if (flight.active) return;
  hideObjectCard();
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
  const pt = PText(p);
  const btn = document.createElement('button');
  btn.className = 'planet-node' + (idx === 0 ? ' active' : '');
  btn.style.setProperty('--orb-color', p.orbColor);
  btn.style.setProperty('--orb-light', p.orbLight);
  btn.style.setProperty('--orb-glow', p.orbGlow);
  btn.innerHTML = `
    <span class="node-orb">✦</span>
    <span class="node-code">${pt.shortCode}</span>
    <span class="node-name">${pt.name}</span>
    <span class="node-visits">✦ 0</span>
  `;
  btn.addEventListener('click', () => jumpToPlanet(idx));
  planetNav.appendChild(btn);
});
applyLanguage();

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

document.querySelectorAll('.lang-seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const chosen = btn.dataset.lang;
    if (LANGS.includes(chosen) && chosen !== currentLang) {
      currentLang = chosen;
      localStorage.setItem('lp_lang', currentLang);
      applyLanguage();
    }
  });
});
if (btnGuide) btnGuide.addEventListener('click', () => openIntro('home'));
if (introBackBtn) introBackBtn.addEventListener('click', () => showIntroPage('home'));
if (introEnterTop) introEnterTop.addEventListener('click', () => closeIntro());
if (introEnterHero) introEnterHero.addEventListener('click', () => closeIntro(0));
if (introEnterBottom) introEnterBottom.addEventListener('click', () => closeIntro(0));
document.querySelectorAll('.home-menu-card').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.subpage;
    if (target) showIntroPage(target);
  });
});

// Support deep links like #intro-guestbook, #intro-quiz, #intro-agent, #intro-planets
const initialHash = window.location.hash;
if (initialHash === '#intro-guestbook') showIntroPage('guestbook');
else if (initialHash === '#intro-quiz') showIntroPage('quiz');
else if (initialHash === '#intro-agent') showIntroPage('agent');
else if (initialHash === '#intro-planets') showIntroPage('planets');
if (btnCopyMagicPrimary) {
  btnCopyMagicPrimary.addEventListener('click', async () => {
    const info = INTRO_CONTENT[currentLang].agentInvite;
    try { await navigator.clipboard.writeText(info.magicPrimary); } catch { /* ignore */ }
    btnCopyMagicPrimary.textContent = info.copiedText;
    setTimeout(() => { btnCopyMagicPrimary.textContent = INTRO_CONTENT[currentLang].agentInvite.magicPrimaryBtn; }, 2000);
  });
}
if (btnCopyMagicAlt) {
  btnCopyMagicAlt.addEventListener('click', async () => {
    const info = INTRO_CONTENT[currentLang].agentInvite;
    try { await navigator.clipboard.writeText(info.magicAlt); } catch { /* ignore */ }
    btnCopyMagicAlt.textContent = info.copiedText;
    setTimeout(() => { btnCopyMagicAlt.textContent = INTRO_CONTENT[currentLang].agentInvite.magicAltBtn; }, 2000);
  });
}
fetchLivePulse();
if (btnCopyMcpUrl) {
  btnCopyMcpUrl.addEventListener('click', async () => {
    const info = INTRO_CONTENT[currentLang].agentInvite;
    try { await navigator.clipboard.writeText(info.mcpUrl); } catch { /* ignore */ }
    btnCopyMcpUrl.textContent = info.copiedText;
    setTimeout(() => { btnCopyMcpUrl.textContent = INTRO_CONTENT[currentLang].agentInvite.copyUrlBtn; }, 2000);
  });
}
if (btnCopyAgentPrompt) {
  btnCopyAgentPrompt.addEventListener('click', async () => {
    const info = INTRO_CONTENT[currentLang].agentInvite;
    try { await navigator.clipboard.writeText(info.prompt); } catch { /* ignore */ }
    btnCopyAgentPrompt.textContent = info.copiedText;
    setTimeout(() => { btnCopyAgentPrompt.textContent = INTRO_CONTENT[currentLang].agentInvite.copyPromptBtn; }, 2000);
  });
}
if (btnCopyBoth) {
  btnCopyBoth.addEventListener('click', async () => {
    const info = INTRO_CONTENT[currentLang].agentInvite;
    const combined = `MCP URL (Streamable HTTP, No API Key):\n${info.mcpUrl}\n\nPrompt:\n${info.prompt}`;
    try { await navigator.clipboard.writeText(combined); } catch { /* ignore */ }
    btnCopyBoth.textContent = info.copiedText;
    setTimeout(() => { btnCopyBoth.textContent = INTRO_CONTENT[currentLang].agentInvite.copyBothBtn; }, 2000);
  });
}
if (btnDownloadCert) {
  btnDownloadCert.addEventListener('click', () => {
    let score = 0;
    activeQuizQuestions.forEach((item, idx) => {
      if (quizAnswers[idx] === item.answer) score++;
    });
    const qu = QUIZ_UI[currentLang];
    const t = T();
    const url = generateCertificatePng({
      title: t.certTitle,
      subtitle: t.certSub,
      rank: qu.rankTitle(score),
      scoreText: qu.scoreLabel(score, Object.keys(quizAnswers).length, activeQuizQuestions.length),
      stampsCount: stampedPlanets.size,
      totalPlanets: PLANETS.length,
      lang: currentLang,
    });
    const a = document.createElement('a');
    a.href = url;
    a.download = `little-prince-certificate-${currentLang}.png`;
    a.click();
  });
}
if (btnSpeakQuote) {
  btnSpeakQuote.addEventListener('click', () => {
    const pt = PText(PLANETS[currentPlanetIndex]);
    speakStoryText(`${pt.title}。${pt.quote} ${pt.storyNote}`, btnSpeakQuote);
  });
}
if (btnSpeakObject) {
  btnSpeakObject.addEventListener('click', () => {
    if (!activeObjectKey || !OBJECT_INFO[activeObjectKey]) return;
    const loc = OBJECT_INFO[activeObjectKey][currentLang];
    speakStoryText(`${loc.name}。${loc.desc} ${loc.quote}`, btnSpeakObject);
  });
}
if (photoShareBtn) {
  photoShareBtn.addEventListener('click', async () => {
    const url = photoUsePostcard ? lastPhotoPostcardUrl : lastPhotoCleanUrl;
    if (!url) return;
    photoShareBtn.textContent = T().photoSharing;
    photoShareBtn.disabled = true;
    try {
      const p = PLANETS[currentPlanetIndex];
      const pt = PText(p);
      const res = await fetch(`${REMOTE_MCP_ORIGIN}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planetId: p.id,
          title: pt.title,
          quote: pt.quote,
          agentName: 'Web Visitor',
          base64: url.split(',')[1],
        }),
      });
      const json = await res.json();
      if (json.shareUrl) {
        try {
          await navigator.clipboard.writeText(json.shareUrl);
        } catch {
          // ignore clipboard permission errors
        }
        photoShareBtn.textContent = T().photoCopied;
        if (photoShareResult) {
          photoShareResult.innerHTML = `✦ <a href="${json.shareUrl}" target="_blank" rel="noopener">${json.shareUrl}</a>`;
          photoShareResult.classList.remove('hidden');
        }
      }
    } catch {
      photoShareBtn.textContent = T().photoShare;
    } finally {
      photoShareBtn.disabled = false;
    }
  });
}

// Mobile Touch D-Pad & Hop Controls
if (mobileControls) {
  const dirToKey = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };
  mobileControls.querySelectorAll('.touch-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    if (dir === 'hop') {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!flight.active && princeState.hopY <= 0.001) {
          princeState.hopVel = 3.2;
          musicBox.playHopSparkle();
        }
      });
    } else {
      const code = dirToKey[dir];
      const press = (e) => { e.preventDefault(); keys[code] = true; };
      const release = () => { keys[code] = false; };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('pointercancel', release);
    }
  });
}
if (introQuizJump && introQuizSection) {
  introQuizJump.addEventListener('click', () => {
    introQuizSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
if (introGuestbookJump && introGuestbookSection) {
  introGuestbookJump.addEventListener('click', () => {
    introGuestbookSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
if (gbFilterBar) {
  gbFilterBar.querySelectorAll('[data-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGbRole = btn.dataset.role || '';
      activeGbSort = 'latest';
      gbFilterBar.querySelectorAll('[data-role]').forEach((b) => b.classList.toggle('active', b === btn));
      loadGuestbook();
    });
  });
}
if (gbRandomBtn) {
  gbRandomBtn.addEventListener('click', () => {
    activeGbSort = 'random';
    loadGuestbook();
  });
}
if (guestbookForm) {
  guestbookForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const gb = INTRO_CONTENT[currentLang].guestbook;
    const authorName = gbAuthor.value.trim();
    const q1 = gbQ1 ? gbQ1.value.trim() : '';
    const q2 = gbQ2 ? gbQ2.value.trim() : '';
    const q3 = gbQ3 ? gbQ3.value.trim() : '';
    if (!authorName || (!q1 && !q2 && !q3)) return;
    gbSubmit.disabled = true;
    gbSubmit.textContent = gb.submitting;
    try {
      const res = await fetch(`${REMOTE_MCP_ORIGIN}/guestbook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          ownerName: gbOwner.value.trim(),
          role: gbRole.value,
          ownerRole: gbOwnerRole ? gbOwnerRole.value : '',
          tamedBy: gbTamed ? gbTamed.value : 'we-tamed-each-other',
          planetId: PLANETS[currentPlanetIndex].id,
          answer: { uniqueBecause: q1, whoTamed: q2, secret: q3 },
          authorType: 'human',
        }),
      });
      const json = await res.json();
      if (json.ok) {
        activeGbRole = '';
        activeGbSort = 'latest';
        cachedGuestbook = json.entries || cachedGuestbook;
        renderGuestbookEntries();
        if (gbQ1) gbQ1.value = '';
        if (gbQ2) gbQ2.value = '';
        if (gbQ3) gbQ3.value = '';
        musicBox.playHopSparkle();
      } else if (json.error) {
        alert(json.error);
      }
    } finally {
      gbSubmit.disabled = false;
      gbSubmit.textContent = INTRO_CONTENT[currentLang].guestbook.submitBtn;
    }
  });
}
if (quizResetBtn) {
  quizResetBtn.addEventListener('click', () => {
    Object.keys(quizAnswers).forEach((k) => delete quizAnswers[k]);
    activeQuizQuestions = drawRandomQuiz(10);
    renderQuiz();
  });
}
if (objectClose) objectClose.addEventListener('click', hideObjectCard);
if (btnPhoto) btnPhoto.addEventListener('click', () => takePhotoSnapshot({ showModal: true, postcard: true }));
if (photoClose) photoClose.addEventListener('click', closePhotoModal);
if (photoModal) {
  photoModal.addEventListener('click', (e) => {
    if (e.target === photoModal) closePhotoModal();
  });
}
if (photoModePostcard) {
  photoModePostcard.addEventListener('click', () => {
    photoUsePostcard = true;
    updatePhotoPreviewMode();
  });
}
if (photoModeClean) {
  photoModeClean.addEventListener('click', () => {
    photoUsePostcard = false;
    updatePhotoPreviewMode();
  });
}

// ---------------------------------------------------------------------------
// Keyboard Controls (WASD / Arrows walk, Space hop, 1-9 jump planet, O overview, L lang, G guide)
// ---------------------------------------------------------------------------
const keys = {};
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyL') {
    toggleLanguage();
    return;
  }
  if (isIntroOpen()) {
    if (e.code === 'Escape') closeIntro();
    return;
  }
  keys[e.code] = true;
  if (e.code === 'Space' && !flight.active && princeState.hopY <= 0.001) {
    e.preventDefault();
    princeState.hopVel = 3.2;
    musicBox.playHopSparkle();
  }
  if (e.key >= '1' && e.key <= '9') {
    jumpToPlanet(parseInt(e.key, 10) - 1);
  }
  if (e.code === 'KeyO') toggleOverview();
  if (e.code === 'KeyM') btnMusic.click();
  if (e.code === 'KeyE') btnSpecial.click();
  if (e.code === 'KeyG') openIntro();
  if (e.code === 'KeyP') takePhotoSnapshot({ showModal: true, postcard: true });
  if (e.code === 'Escape') {
    hideObjectCard();
    closePhotoModal();
  }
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

if (renderer) {
  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  // 1. Check interactive 3D objects on the current planet (or Little Prince)
  const objHit = raycastActiveObject();
  if (objHit) {
    const info = OBJECT_INFO[objHit.key];
    tooltipEl.textContent = `${info.icon} ${info[currentLang].name}`;
    tooltipEl.style.left = `${e.clientX}px`;
    tooltipEl.style.top = `${e.clientY}px`;
    tooltipEl.classList.remove('hidden');
    renderer.domElement.style.cursor = 'pointer';
    return;
  }

  // 2. Otherwise check distant planets in the starry sky
  const hits = raycaster.intersectObjects(clickableMeshes, false);
  if (hits.length > 0 && !flight.active) {
    const idx = hits[0].object.userData.planetIndex;
    if (idx !== currentPlanetIndex || isOverview) {
      const pt = PText(PLANETS[idx]);
      tooltipEl.textContent = T().tooltipText(pt.shortCode, pt.name);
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

  // 1. Click an interactive 3D object on the current planet to read its story!
  const objHit = raycastActiveObject();
  if (objHit) {
    showObjectCard(objHit.key);
    musicBox.playHopSparkle();
    if (objHit.key === 'lamp_post') {
      lampLit = !lampLit;
      btnSpecial.classList.toggle('active', lampLit);
    } else if (
      objHit.key === 'roses_sea' ||
      objHit.key === 'vain_hat' ||
      objHit.key === 'geo_armillary' ||
      objHit.key === 'earth_wheat' ||
      objHit.key === 'biz_starjar'
    ) {
      specialBoost = 2.6;
    }
    return;
  }

  // 2. Otherwise click a distant planet to jump there!
  const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.planetIndex;
      if (idx !== currentPlanetIndex || isOverview) {
        jumpToPlanet(idx);
      }
    }
  });
}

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

    // 5,000 Roses Planet: shimmering rose sea & drifting petals
    if (animRefs.roseSea) {
      const boost = specialBoost > 0 && idx === currentPlanetIndex ? 1.0 : 0.0;
      animRefs.roseSea.petals.rotation.y += dt * (0.14 + boost * 0.65);
      animRefs.roseSea.petals.rotation.x = Math.sin(elapsed * 0.45) * 0.12;
      animRefs.roseSea.bloomMat.emissiveIntensity =
        0.38 + Math.sin(elapsed * (1.8 + boost * 5.0)) * (0.10 + boost * 0.55) + boost * 0.35;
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
      visitCounters.visitPlanet(dest.id);
      stampPlanet(dest.id);
      updateCounterUI();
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
  if (renderer) renderer.setSize(w, h);
  if (composer) composer.setSize(w, h);
});

// Clean helper hook for testing/inspection
window.__LP_WORLD__ = {
  jumpToPlanet,
  toggleOverview,
  toggleLanguage,
  getState: () => ({
    currentPlanetIndex,
    planetId: PLANETS[currentPlanetIndex].id,
    lang: currentLang,
    isOverview,
    loadedPlanets: planetObjects.length,
    hasLittlePrince: Boolean(littlePrince),
  }),
};

// Subscribe to live visitor & planet counters
visitCounters.onChange(updateCounterUI);

// Initialize MCP Bridge (WebSocket + WebMCP + window.__LP_MCP__)
function getClickableObjectsForPlanet(planetId) {
  const prefixMap = {
    b612: 'b612_',
    king: 'king_',
    vain: 'vain_',
    tippler: 'tippler_',
    businessman: 'biz_',
    lamplighter: 'lamp_',
    geographer: 'geo_',
    earth: 'earth_',
    roses5000: 'roses_',
  };
  const pref = prefixMap[planetId] || '';
  return ['little_prince', ...Object.keys(OBJECT_INFO).filter((k) => k.startsWith(pref))];
}

initMcpBridge(
  {
    get_world_state: () => {
      const p = PLANETS[currentPlanetIndex];
      return {
        planetId: p.id,
        planetCode: p.code,
        planetTitle: PText(p).title,
        lang: currentLang,
        isOverview,
        isFlying: flight.active,
        prince: {
          theta: Number(princeState.theta.toFixed(3)),
          phi: Number(princeState.phi.toFixed(3)),
          hopY: Number(princeState.hopY.toFixed(3)),
        },
        counters: visitCounters.getSnapshot(),
        activeObjectKey,
        clickableObjects: getClickableObjectsForPlanet(p.id),
      };
    },
    list_planets: () =>
      PLANETS.map((p, idx) => ({
        index: idx,
        id: p.id,
        code: p.code,
        name: PText(p).name,
        title: PText(p).title,
        visits: visitCounters.getPlanetCount(p.id),
      })),
    jump_to_planet: ({ planet }) => {
      const idx = PLANETS.findIndex((p) => p.id === planet);
      if (idx === -1) throw new Error(`Unknown planet: ${planet}`);
      closeIntro();
      jumpToPlanet(idx);
      return { status: 'flying', targetPlanet: planet, title: PText(PLANETS[idx]).title };
    },
    walk_prince: ({ direction, steps = 4, theta, phi }) => {
      closeIntro();
      if (flight.active) return { status: 'busy_flying' };
      const stepRad = 0.14 * Math.max(1, Math.min(20, steps));
      if (typeof phi === 'number') {
        princeState.phi = Math.max(0.22, Math.min(Math.PI - 0.22, phi));
      } else if (direction === 'north') {
        princeState.phi = Math.max(0.22, princeState.phi - stepRad);
        princeState.heading = Math.PI;
      } else if (direction === 'south') {
        princeState.phi = Math.min(Math.PI - 0.22, princeState.phi + stepRad);
        princeState.heading = 0;
      }
      if (typeof theta === 'number') {
        princeState.theta = theta;
      } else if (direction === 'east') {
        princeState.theta += stepRad / Math.max(0.35, Math.sin(princeState.phi));
        princeState.heading = Math.PI * 0.5;
      } else if (direction === 'west') {
        princeState.theta -= stepRad / Math.max(0.35, Math.sin(princeState.phi));
        princeState.heading = -Math.PI * 0.5;
      }
      placePrinceOnPlanet(currentPlanetIndex, princeState.theta, princeState.phi);
      return {
        status: 'walked',
        planetId: PLANETS[currentPlanetIndex].id,
        theta: Number(princeState.theta.toFixed(3)),
        phi: Number(princeState.phi.toFixed(3)),
      };
    },
    hop_prince: () => {
      closeIntro();
      if (!flight.active) {
        princeState.hopVel = 3.2;
        musicBox.playHopSparkle();
      }
      return { status: 'hopped', planetId: PLANETS[currentPlanetIndex].id };
    },
    inspect_object: ({ objectKey }) => {
      closeIntro();
      if (!OBJECT_INFO[objectKey]) {
        throw new Error(`Unknown objectKey "${objectKey}". Valid keys on this planet: ${getClickableObjectsForPlanet(PLANETS[currentPlanetIndex].id).join(', ')}`);
      }
      showObjectCard(objectKey);
      musicBox.playHopSparkle();
      return {
        objectKey,
        ...OBJECT_INFO[objectKey][currentLang],
      };
    },
    trigger_planet_action: () => {
      closeIntro();
      btnSpecial.click();
      return {
        status: 'triggered',
        planetId: PLANETS[currentPlanetIndex].id,
        action: PText(PLANETS[currentPlanetIndex]).specialLabel,
      };
    },
    set_camera_view: ({ overview, azimuthDeg, elevationDeg, distance }) => {
      closeIntro();
      if (typeof overview === 'boolean' && overview !== isOverview) {
        toggleOverview();
      }
      if (!isOverview && (typeof azimuthDeg === 'number' || typeof elevationDeg === 'number' || typeof distance === 'number')) {
        const p = PLANETS[currentPlanetIndex];
        const center = new THREE.Vector3(...p.position);
        const dist = distance || p.cameraDist;
        const az = ((azimuthDeg ?? 45) * Math.PI) / 180;
        const el = (Math.max(-60, Math.min(80, elevationDeg ?? 25)) * Math.PI) / 180;
        camLerp.active = true;
        camLerp.t = 0;
        camLerp.startPos.copy(camera.position);
        camLerp.startTarget.copy(controls.target);
        camLerp.endTarget.copy(center);
        camLerp.endPos.set(
          center.x + dist * Math.cos(el) * Math.sin(az),
          center.y + dist * Math.sin(el),
          center.z + dist * Math.cos(el) * Math.cos(az)
        );
      }
      return { status: 'camera_updated', isOverview };
    },
    set_language: ({ lang }) => {
      if (!LANGS.includes(lang)) throw new Error(`Unsupported lang: ${lang}`);
      currentLang = lang;
      localStorage.setItem('lp_lang', currentLang);
      applyLanguage();
      return { status: 'language_updated', lang: currentLang };
    },
    take_photo: ({ postcard = true } = {}) => {
      closeIntro();
      const shot = takePhotoSnapshot({ showModal: false, postcard });
      return {
        planetId: shot.planetId,
        title: shot.title,
        quote: shot.quote,
        fallbackUsed: !hasWebGL,
        base64: shot.base64,
      };
    },
  },
  (connected) => {
    if (hudMcpBadge) hudMcpBadge.classList.toggle('hidden', !connected);
  }
);

if (hasWebGL) {
  loadAllAssets()
    .then(() => {
      visitCounters.init(PLANETS.map((p) => p.id));
      visitCounters.visitPlanet(PLANETS[0].id);
      stampPlanet(PLANETS[0].id);
      loadLeaderboard();
      loadGuestbook();
      animate();
    })
    .catch((err) => {
      console.error('Failed to load Little Prince world:', err);
      activateWebGLFallback();
      visitCounters.init(PLANETS.map((p) => p.id));
      loadLeaderboard();
      loadGuestbook();
    });
} else {
  activateWebGLFallback();
  visitCounters.init(PLANETS.map((p) => p.id));
  loadLeaderboard();
  loadGuestbook();
}
