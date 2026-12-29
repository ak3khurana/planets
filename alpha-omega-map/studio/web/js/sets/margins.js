// The Margins: golden border-country at the edge of every page of the Map. Hand-painted golden hills, giant faded
// letters standing like ancient ruins, warm light everywhere, and a spinning golden globe whose continents light up
// as the Ark Crew call out where they're from.
// The Light Lab: a laboratory made of light, with glass benches, a huge crystal prism, the globe, floating screens.
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { std, glowSprite, lerp, clamp, smooth } from '../kit.js';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const D2R = Math.PI / 180;

function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- the globe
const CONT = {
  'North America': [[-168, 65], [-140, 70], [-100, 72], [-80, 63], [-62, 52], [-70, 44], [-76, 35], [-81, 25], [-90, 29], [-97, 19], [-88, 15], [-83, 9], [-95, 16], [-106, 23], [-118, 33], [-124, 42], [-125, 50], [-140, 59], [-160, 59]],
  'South America': [[-79, 9], [-62, 10], [-50, 2], [-35, -6], [-39, -16], [-48, -26], [-57, -36], [-65, -42], [-68, -55], [-74, -50], [-73, -37], [-70, -18], [-81, -5]],
  Europe: [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [3, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [42, 67], [50, 60], [50, 47], [40, 44], [28, 41], [24, 36], [16, 38], [12, 44], [4, 43]],
  Africa: [[-17, 15], [-16, 22], [-9, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 24], [43, 12], [51, 11], [42, -2], [40, -15], [35, -24], [27, -34], [18, -34], [12, -18], [13, -6], [8, 4], [-4, 5], [-13, 8]],
  Asia: [[50, 47], [50, 60], [42, 67], [60, 70], [80, 73], [100, 77], [130, 71], [150, 72], [170, 67], [160, 59], [143, 50], [135, 43], [127, 39], [122, 31], [118, 23], [108, 21], [109, 12], [103, 2], [98, 8], [92, 22], [80, 15], [77, 8], [72, 21], [66, 25], [57, 26], [52, 37], [45, 41]],
  'Middle East': [[35, 32], [36, 36], [45, 37], [48, 30], [56, 26], [59, 22], [52, 16], [44, 13], [39, 21], [34, 28]],
  Australia: [[114, -22], [122, -17], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -34], [129, -32], [115, -34]],
  Antarctica: [[-180, -70], [-120, -72], [-60, -66], [0, -69], [60, -67], [120, -66], [180, -70], [180, -90], [-180, -90]],
};
export const CONTINENTS = Object.keys(CONT);

function drawCont(g, W, H, pts) {
  g.beginPath();
  pts.forEach(([lo, la], i) => { const x = (lo + 180) / 360 * W, y = (90 - la) / 180 * H; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
  g.closePath(); g.fill();
}

export function globe(radius = 1.0) {
  const g = new THREE.Group();
  const W = 1024, H = 512;
  const base = canvasTex(W, H, (c) => {
    const sea = c.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#2d5fa0'); sea.addColorStop(0.5, '#3f7fc4'); sea.addColorStop(1, '#2d5fa0');
    c.fillStyle = sea; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,240,200,0.25)'; c.lineWidth = 1.5;
    for (let lo = 0; lo < W; lo += W / 12) { c.beginPath(); c.moveTo(lo, 0); c.lineTo(lo, H); c.stroke(); }
    for (let la = 0; la < H; la += H / 6) { c.beginPath(); c.moveTo(0, la); c.lineTo(W, la); c.stroke(); }
    c.fillStyle = '#e9cf8a';
    for (const pts of Object.values(CONT)) drawCont(c, W, H, pts);
  });
  const masks = {};
  for (const [name, pts] of Object.entries(CONT)) masks[name] = canvasTex(W, H, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; drawCont(c, W, H, pts); });
  const mat = new THREE.MeshStandardMaterial({ map: base, roughness: 0.45, metalness: 0.1, emissive: new THREE.Color('#ffcf5a'), emissiveIntensity: 0, emissiveMap: masks.Africa });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 32), mat); ball.castShadow = true; g.add(ball);
  const gold = new THREE.MeshStandardMaterial({ color: '#d8aa4a', roughness: 0.25, metalness: 0.85 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.12, radius * 0.03, 10, 64), gold); ring.rotation.y = Math.PI / 2; g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.12, radius * 0.025, 10, 64), gold); ring2.rotation.x = Math.PI / 2; ring2.rotation.y = 0.41; g.add(ring2);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.05, radius * 0.07, radius * 1.2, 12), gold); stem.position.y = -radius * 1.55; g.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.55, radius * 0.12, 32), gold); foot.position.y = -radius * 2.15; g.add(foot);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const halo = glowSprite('#ffd36a', radius * 3.2, 0); g.add(halo);
  // lon of each continent's middle, to turn it toward the camera
  const mid = {}, midLat = {};
  for (const [n, pts] of Object.entries(CONT)) { mid[n] = pts.reduce((a, p) => a + p[0], 0) / pts.length; midLat[n] = pts.reduce((a, p) => a + p[1], 0) / pts.length; }
  midLat.Antarctica = -72; mid.Antarctica = 30;
  g.userData.update = (t, { spin = 0, lit = null, amt = 0, face = null } = {}) => {
    if (lit && masks[lit]) mat.emissiveMap = masks[lit];
    mat.emissiveIntensity = amt * (0.75 + 0.25 * Math.sin(t * 9));
    halo.material.opacity = amt * 0.35;
    // spin, or turn the lit continent to face a world direction (radians, yaw)
    ball.rotation.y = face !== null && lit ? face - (mid[lit] + 90) * D2R : spin;
    ball.rotation.x = face !== null && lit ? midLat[lit] * 0.75 * D2R : 0;
    ring2.rotation.z = t * 0.4;
  };
  g.userData.ball = ball;
  return g;
}

// ---------------------------------------------------------------- shared: painted sky
function skyDome(top, hor, glow) {
  return new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(hor) }, glow: { value: new THREE.Color(glow) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 top, hor, glow; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float y = clamp(d.y, -0.2, 1.0);
        vec3 c = mix(hor, top, smoothstep(-0.02, 0.6, y));
        float cl = sin(d.x * 7.0) * sin(d.z * 5.0 + d.x * 2.0) * 0.5 + 0.5;
        c += vec3(1.0, 0.92, 0.75) * smoothstep(0.66, 0.92, cl) * smoothstep(0.05, 0.22, y) * smoothstep(0.55, 0.25, y) * 0.22;
        c += glow * pow(max(0.0, dot(d, normalize(vec3(-0.4, 0.25, -1.0)))), 6.0) * 0.6;
        gl_FragColor = vec4(c, 1.0); }`,
  }));
}

let fontP = null;
function loadFont() { return fontP || (fontP = new Promise((res) => new FontLoader().load('/node_modules/three/examples/fonts/gentilis_bold.typeface.json', res))); }

// ---------------------------------------------------------------- the Margins
export async function buildMargins(stage) {
  const root = new THREE.Group();
  const scene = stage.scene;
  scene.background = new THREE.Color('#f3d9a0');
  scene.fog = new THREE.Fog('#f0d49a', 18, 70);
  const sky = skyDome('#4f8fd6', '#f2d9a8', '#fff0c0'); sky.frustumCulled = false; root.add(sky);
  const r = rng(5);
  // rolling golden ground, flat where the cast stands
  const geo = new THREE.PlaneGeometry(140, 140, 160, 160); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3);
  const cA = new THREE.Color(), cB = new THREE.Color('#8fb04a'), cC = new THREE.Color('#e2bf68'), cD = new THREE.Color('#c99a4a');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z);
    const hill = (Math.sin(x * 0.11) * Math.cos(z * 0.09) * 2.2 + Math.sin(x * 0.05 + 1) * 3 + Math.cos(z * 0.04) * 2) * smooth(7, 22, d);
    P.setY(i, Math.max(0, hill + smooth(16, 40, d) * 3));
    const n = Math.sin(x * 0.7) * Math.sin(z * 0.6) * 0.5 + 0.5;
    cA.copy(cC).lerp(cB, Math.min(1, smooth(0.45, 0.95, n) * 0.6 + (1 - smooth(5, 16, d)) * 0.45)).lerp(cD, smooth(2, 7, P.getY(i)) * 0.35);
    col[i * 3] = cA.r; col[i * 3 + 1] = cA.g; col[i * 3 + 2] = cA.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  ground.receiveShadow = true; root.add(ground);
  // painted grass clumps: curved blades, dark at the root, sunlit at the tip
  const blades = [], bcol = [];
  const lo = new THREE.Color('#5d7a2a'), hi = new THREE.Color('#d6d27a');
  for (let b = 0; b < 6; b++) {
    const a = b / 6 * Math.PI * 2 + 0.3, lean = 0.35 + (b % 3) * 0.12, h = 0.22 + (b % 2) * 0.1, w = 0.028;
    const ca = Math.cos(a), sa = Math.sin(a), SEG = 4;
    for (let k = 0; k < SEG; k++) {
      const u0 = k / SEG, u1 = (k + 1) / SEG;
      const P = (u, side) => { const ww = w * (1 - u) * side; const o = lean * u * u * h; return [ca * o - sa * ww, h * u, sa * o + ca * ww]; };
      const q = [P(u0, -1), P(u0, 1), P(u1, 1), P(u1, -1)];
      for (const i of [0, 1, 2, 0, 2, 3]) { blades.push(...q[i]); const u = i < 2 ? u0 : u1; const c = lo.clone().lerp(hi, u); bcol.push(c.r, c.g, c.b); }
    }
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(bcol, 3)); bg.computeVertexNormals();
  const NT = 2200;
  const tufts = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), NT);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), tc = new THREE.Color();
  for (let i = 0; i < NT; i++) {
    const a = r() * Math.PI * 2, d = 2.2 + Math.pow(r(), 0.8) * 24;
    p3.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    q.setFromEuler(new THREE.Euler(0, r() * 6, 0)); s3.setScalar(0.8 + r() * 1.1);
    tufts.setMatrixAt(i, m4.compose(p3, q, s3));
    tufts.setColorAt(i, tc.setHSL(0.17 + r() * 0.08, 0.45, 0.55 + r() * 0.25));
  }
  tufts.castShadow = false; tufts.receiveShadow = true;
  root.add(tufts);
  // flowers: little bright heads on thin stems
  const NF = 520;
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 1).translate(0, 0.2, 0), new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.08 }), NF);
  const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.008, 0.2, 4).translate(0, 0.1, 0), new THREE.MeshStandardMaterial({ color: '#4f7a2a', roughness: 0.9 }), NF);
  const FC = ['#ffffff', '#fff27a', '#ff8fb0', '#8fc4ff', '#ffb35a', '#e2344a'];
  for (let i = 0; i < NF; i++) {
    const a = r() * Math.PI * 2, d = 2.5 + Math.pow(r(), 0.9) * 18;
    p3.set(Math.cos(a) * d, 0, Math.sin(a) * d); q.identity(); s3.setScalar(0.8 + r() * 0.7);
    m4.compose(p3, q, s3); fl.setMatrixAt(i, m4); stem.setMatrixAt(i, m4);
    fl.setColorAt(i, tc.set(FC[Math.floor(r() * FC.length)]));
  }
  root.add(fl, stem);
  // giant faded letters standing like ancient ruins
  const font = await loadFont();
  const letterM = new THREE.MeshStandardMaterial({ color: '#d9c08a', roughness: 0.85 });
  const letters = [];
  const LET = [['A', -7.5, -9, 0.4, 0], ['Ω', 8.5, -10, -0.5, 0], ['B', -13, -4, 0.9, 0.15], ['O', 4.6, -4.6, -0.35, 0], ['T', 13, -3, -0.9, -0.1], ['G', -4, -14, 0.1, 0], ['L', 2, -15, -0.1, 0.3], ['W', -11, 5, 1.6, 0], ['M', 12, 6, -1.7, 0]];
  for (const [ch, x, z, ry, tilt] of LET) {
    let g;
    try { g = new TextGeometry(ch, { font, size: 3.2, depth: 0.7, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2 }); }
    catch (e) { g = new THREE.BoxGeometry(2, 3, 0.7); }
    g.computeBoundingBox(); const bb = g.boundingBox; g.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -0.35);
    const m = new THREE.Mesh(g, letterM); m.position.set(x, -0.15, z); m.rotation.set(0, ry, tilt);
    m.castShadow = true; m.receiveShadow = true; root.add(m); letters.push(m);
  }
  // the globe on its stand
  const gb = globe(1.0); gb.position.set(0, 2.25, -3.2); root.add(gb);
  // light
  const hemi = new THREE.HemisphereLight('#fff2d0', '#b8954a', 1.0); root.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d0', 2.3); sun.position.set(-6, 10, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  root.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#ffd9a0', 0.9); rim.position.set(4, 5, -9); root.add(rim);
  const motes = []; for (let i = 0; i < 40; i++) { const s = glowSprite('#fff0b0', 0.12, 0.6); s.userData = { x: (r() - 0.5) * 16, z: (r() - 0.5) * 14 - 2, y: 0.5 + r() * 3, sp: 0.2 + r() * 0.4 }; root.add(s); motes.push(s); }
  const set = {
    root, globe: gb, letters, obstacles: [], lights: { hemi, sun, rim },
    state: { t: 0, lit: null, litAmt: 0, spin: 0, face: null },
    update(t) {
      const s = set.state; s.t = t;
      gb.userData.update(t, { spin: s.spin, lit: s.lit, amt: s.litAmt, face: s.face });
      for (const m of motes) { const u = m.userData; m.position.set(u.x + Math.sin(t * u.sp + u.z) * 0.6, u.y + Math.sin(t * u.sp * 1.3 + u.x) * 0.3, u.z); }
    },
  };
  return set;
}

// ---------------------------------------------------------------- the Light Lab
export async function buildLab(stage) {
  const root = new THREE.Group();
  const scene = stage.scene;
  scene.background = new THREE.Color('#1a1d3a');
  scene.fog = null;
  const r = rng(9);
  // round room: glowing floor grid, curved walls of soft light panels
  const floorTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#20264a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(126,200,242,0.55)'; g.lineWidth = 3;
    for (let i = 0; i <= 16; i++) { const p = i * w / 16; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); rg.addColorStop(0, 'rgba(255,220,150,0.35)'); rg.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35, metalness: 0.2, emissive: new THREE.Color('#ffffff'), emissiveMap: floorTex, emissiveIntensity: 0.35 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  const panelTex = canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a4a8a'); gr.addColorStop(0.5, '#6a8ad0'); gr.addColorStop(1, '#2a3366');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,240,200,0.7)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  });
  const panelM = new THREE.MeshStandardMaterial({ map: panelTex, emissive: new THREE.Color('#ffffff'), emissiveMap: panelTex, emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide });
  const panelGold = new THREE.MeshStandardMaterial({ map: canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a5a3a'); gr.addColorStop(0.5, '#d8b46a'); gr.addColorStop(1, '#5a4a2a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,245,215,0.8)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  }), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.5, roughness: 0.6, side: THREE.DoubleSide });
  panelGold.emissiveMap = panelGold.map;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.12 && Math.cos(a) > 0) continue;   // the doorway
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5), i % 4 === 2 ? panelGold : panelM); p.position.set(Math.cos(a) * 8.6, 2.5, Math.sin(a) * 8.6); p.lookAt(0, 2.5, 0); root.add(p);
  }
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: '#1c2244', emissive: new THREE.Color('#2a3a7a'), emissiveIntensity: 0.4, side: THREE.DoubleSide }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = 5.2; root.add(ceil);
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.06, 8, 80), new THREE.MeshBasicMaterial({ color: '#ffe7a8' })); ringL.rotation.x = Math.PI / 2; ringL.position.y = 5.1; root.add(ringL);
  // a room made of light: alternating gold panels, slow rings of light overhead, drifting orbs, the Margins glowing
  // through the doorway
  const halo = [];
  for (const [rr, y, c] of [[3.2, 4.35, '#fff0c0'], [2.2, 4.0, '#9fe0ff'], [1.3, 3.7, '#ffd0f0']]) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.035, 8, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.y = y; m.rotation.x = Math.PI / 2; root.add(m); halo.push(m);
  }
  const orbs = [];
  for (let i = 0; i < 46; i++) {
    const c = ['#fff0b0', '#9fe0ff', '#ffc0e8', '#c0ffd8'][i % 4];
    const s = glowSprite(c, 0.12 + r() * 0.18, 0.55 + r() * 0.35);
    const a = r() * Math.PI * 2, d = 2.5 + r() * 5;
    s.userData = { a, d, y: 1.6 + r() * 3.0, sp: 0.04 + r() * 0.08, ph: r() * 6 };
    root.add(s); orbs.push(s);
  }
  const door = glowSprite('#ffd98a', 7, 0.9); door.position.set(10.5, 1.6, 0); root.add(door);
  const doorL = new THREE.PointLight('#ffd98a', 6, 9, 1.6); doorL.position.set(8.2, 2.0, 0); root.add(doorL);
  // glass benches
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', roughness: 0.08, transmission: 0.0, transparent: true, opacity: 0.35, metalness: 0.0 });
  const edgeM = new THREE.MeshBasicMaterial({ color: '#9fdcff' });
  const bench = (x, z, ry, w = 2.2) => {
    const b = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 0.8), glassM); top.position.y = 0.9; b.add(top);
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, 0.015), edgeM); e1.position.set(0, 0.93, 0.4); b.add(e1);
    const e2 = e1.clone(); e2.position.z = -0.4; b.add(e2);
    for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.7), glassM); leg.position.set(sx * (w / 2 - 0.1), 0.45, 0); b.add(leg); }
    b.position.set(x, 0, z); b.rotation.y = ry; root.add(b); return b;
  };
  const B1 = bench(-1.6, -2.2, 0.25), B2 = bench(2.0, -2.0, -0.3), B3 = bench(-3.4, 0.6, 1.2, 1.8);
  // the huge crystal prism
  const prismG = new THREE.CylinderGeometry(0.75, 0.75, 1.6, 3, 1); prismG.rotateZ(Math.PI / 2);
  const prism = new THREE.Mesh(prismG, new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.45, clearcoat: 1, emissive: new THREE.Color('#bfe6ff'), emissiveIntensity: 0.15 }));
  prism.position.set(2.0, 1.55, -2.0); prism.rotation.y = -0.3; root.add(prism);
  const prismEdges = new THREE.LineSegments(new THREE.EdgesGeometry(prismG), new THREE.LineBasicMaterial({ color: '#ffffff' })); prism.add(prismEdges);
  // white beam in, rainbow fan out
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }));
  beam.rotation.z = Math.PI / 2; root.add(beam);
  const fanCols = ['#ff3030', '#ff9a20', '#ffe830', '#40d040', '#3080ff', '#4a30c0', '#9a40e0'];
  const fan = new THREE.Group(); root.add(fan);
  fanCols.forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.16), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.geometry.translate(3, 0, 0); m.rotation.z = (i - 3) * 0.06; m.position.y = (i - 3) * 0.02; fan.add(m);
  });
  fan.position.copy(prism.position).add(new THREE.Vector3(0.6, 0, 0.2)); fan.rotation.y = -0.9;
  // a light bulb on a bench and the big DARK switch
  const bulb = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: new THREE.Color('#ffe9a0'), emissiveIntensity: 2.5 })); glass.position.y = 0.18; bulb.add(glass);
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), std('#9aa0a8', 0.3, { metalness: 0.8 })); sock.position.y = 0.06; bulb.add(sock);
  const bulbL = new THREE.PointLight('#ffe2a0', 2.5, 4, 1.8); bulbL.position.y = 0.2; bulb.add(bulbL);
  const bulbG = glowSprite('#fff0b0', 0.6, 0.6); bulbG.position.y = 0.18; bulb.add(bulbG);
  bulb.position.set(-1.95, 0.93, -2.25); root.add(bulb);
  const swBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.12), std('#2a2f45', 0.5)); swBox.position.set(-1.0, 1.18, -2.25); root.add(swBox);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.06), std('#c0161d', 0.4)); lever.geometry.translate(0, 0.13, 0); lever.position.set(-1.0, 1.18, -2.17); root.add(lever);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 76, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe7a8'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DARK', w / 2, h / 2 + 2); }) }));
  label.position.set(-1.0, 1.48, -2.185); root.add(label);
  // the pitch-black glass box with a tiny candle
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: '#05060c', roughness: 0.15, transparent: true, opacity: 0.92 }));
  box.position.set(-2.55, 1.18, -2.0); root.add(box);
  const boxGlow = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), new THREE.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: 0, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  boxGlow.position.copy(box.position); root.add(boxGlow);
  const flame = glowSprite('#ffcf6a', 0.3, 0); flame.position.copy(box.position).add(new THREE.Vector3(0, -0.06, 0)); root.add(flame);
  const candleM = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 12), new THREE.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.6, emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0 }));
  candleM.position.copy(box.position).add(new THREE.Vector3(0, -0.19, 0)); root.add(candleM);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0 }));
  core.scale.set(1, 1.8, 1); core.position.copy(box.position).add(new THREE.Vector3(0, -0.105, 0)); root.add(core);
  const candleL = new THREE.PointLight('#ffb050', 0, 3.2, 1.6); candleL.position.copy(box.position).add(new THREE.Vector3(0, -0.08, 0.0)); root.add(candleL);
  // the globe and a beam of light that whips around it
  const gb = globe(0.55); gb.position.set(-3.3, 1.85, 0.6); root.add(gb);
  const trail = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.018, 6, 96, Math.PI * 2), new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  trail.position.copy(gb.position); trail.rotation.x = Math.PI / 2 - 0.4; root.add(trail);
  const runner = glowSprite('#ffffff', 0.25, 0); root.add(runner);
  // floating glowing screens
  const screens = [];
  const scr = (x, y, z, ry, draw) => {
    const t = canvasTex(512, 300, draw);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.userData.y0 = y; m.rotation.y = ry; root.add(m); screens.push(m); return m;
  };
  const frame = (g, w, h, title) => { g.fillStyle = 'rgba(18,30,70,0.85)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7EC8F2'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#ffe7a8'; g.font = 'bold 34px sans-serif'; g.fillText(title, 22, 46); };
  scr(-0.4, 3.0, -3.6, 0.05, (g, w, h) => { frame(g, w, h, 'LIGHT SPEED'); g.fillStyle = '#fff'; g.font = 'bold 64px sans-serif'; g.fillText('299,792', 22, 150); g.font = '30px sans-serif'; g.fillText('km every second', 26, 200); g.strokeStyle = '#E8C56A'; g.lineWidth = 4; g.beginPath(); for (let x = 22; x < w - 20; x += 4) g.lineTo(x, 250 + Math.sin(x * 0.12) * 18); g.stroke(); });
  scr(2.3, 3.1, -3.2, -0.35, (g, w, h) => { frame(g, w, h, 'RED + GREEN + BLUE'); const c = [['#ff2a2a', 190, 170], ['#2aff5a', 260, 170], ['#2a6aff', 225, 225]]; g.globalCompositeOperation = 'lighter'; for (const [cc, x, y] of c) { g.fillStyle = cc; g.beginPath(); g.arc(x, y, 62, 0, 7); g.fill(); } });
  scr(-2.8, 3.0, -2.6, 0.6, (g, w, h) => { frame(g, w, h, 'WHAT TRUTH SEES'); const cols = ['#e03a2a', '#f0a030', '#f2e040', '#4ac04a', '#3a7ae0', '#8a4ad0']; const dog = ['#7a6a3a', '#a89a4a', '#e8d84a', '#b8b07a', '#3a6ae0', '#4a5ad0']; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(28 + i * 76, 80, 70, 80); g.fillStyle = dog[i]; g.fillRect(28 + i * 76, 180, 70, 80); }); g.fillStyle = '#fff'; g.font = '22px sans-serif'; g.fillText('you', 28, 76); g.fillText('Truth', 28, 280); });
  // lights
  const hemi = new THREE.HemisphereLight('#cfe0ff', '#2a2a4a', 1.0); root.add(hemi);
  const key = new THREE.DirectionalLight('#fff4e0', 1.6); key.position.set(3, 6, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
  root.add(key, key.target);
  const rim = new THREE.DirectionalLight('#9fd0ff', 1.0); rim.position.set(-4, 4, -6); root.add(rim);
  const show = new THREE.PointLight('#ff4ab0', 0, 12, 1.5); show.position.set(0, 4, 0); root.add(show);
  const set = {
    root, globe: gb, prism, bulb, lever, box, fan, beam, benches: [B1, B2, B3], screens,
    obstacles: [], lights: { hemi, key, rim, show },
    // state: lever 0..1 (up/down), candle 0..1, beamRun 0..1 (around the globe), fan 0..1, white 0..1 (beam in),
    // show 0..1 (game-show lights), lit / litAmt (globe)
    state: { t: 0, lever: 0, candle: 0, beamRun: -1, fan: 0, white: 0, show: 0, lit: null, litAmt: 0 },
    update(t) {
      const s = set.state; s.t = t;
      lever.rotation.x = lerp(-0.6, 0.6, s.lever);
      const fl = 0.9 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29);
      boxGlow.material.opacity = s.candle * 0.7 * fl;
      candleL.intensity = s.candle * 3.2 * fl; core.material.opacity = s.candle; candleM.material.emissiveIntensity = s.candle * 0.35;
      box.material.color.set(s.candle > 0.05 ? '#3a2410' : '#05060c');
      box.material.emissive.set('#ff9a3a'); box.material.emissiveIntensity = s.candle * 0.45 * fl; box.material.opacity = 0.92 - 0.2 * s.candle;
      flame.material.opacity = s.candle; flame.scale.set(0.16 + 0.02 * Math.sin(t * 23), 0.24 + 0.03 * Math.sin(t * 19), 1);
      gb.userData.update(t, { spin: t * 0.5, lit: s.lit, amt: s.litAmt });
      const run = s.beamRun;
      trail.material.opacity = run >= 0 && run <= 1 ? 0.8 * (1 - run * 0.3) : 0;
      runner.material.opacity = run >= 0 && run <= 1 ? 1 : 0;
      if (run >= 0 && run <= 1) { const a = run * Math.PI * 2 * 7.5; const v = new THREE.Vector3(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72).applyEuler(trail.rotation); runner.position.copy(gb.position).add(v); }
      beam.material.opacity = s.white * 0.85;
      beam.position.copy(prism.position).add(new THREE.Vector3(-2.0 * Math.cos(0.3), 0, -2.0 * Math.sin(0.3)));
      beam.rotation.set(0, -0.3, Math.PI / 2);
      fan.children.forEach((m, i) => { m.material.opacity = s.fan * 0.75; m.scale.x = 0.2 + 0.8 * s.fan; });
      show.intensity = s.show * (14 + 10 * Math.sin(t * 9));
      show.color.setHSL((t * 0.4) % 1, 0.8, 0.6);
      screens.forEach((m, i) => { m.position.y = m.userData.y0 + Math.sin(t * 0.8 + i) * 0.03; });
      halo.forEach((m, i) => { m.rotation.z = t * (0.08 + i * 0.05) * (i % 2 ? -1 : 1); m.rotation.x = Math.PI / 2 + Math.sin(t * 0.3 + i) * 0.05; });
      for (const o of orbs) { const u = o.userData, a = u.a + t * u.sp; o.position.set(Math.cos(a) * u.d, u.y + Math.sin(t * 0.5 + u.ph) * 0.15, Math.sin(a) * u.d); }
    },
  };
  return set;
}
