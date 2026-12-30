// Pemba's ice shelf: a new corner of the Margins. A bright white shelf of ice at the edge of the golden border-country,
// with dark, cold water lapping below it. Pale blue sky, a low polar sun, wind that throws spindrift across the snow.
//
// Layout: the cast stands on the shelf around the origin. The front edge (an ice cliff about 1.3 m tall) runs
// along z = EDGE (negative z, toward the open sea). Out on the water: floes and, far off, flat-topped icebergs.
// Behind the cast (+z) the snow thins into the golden grass and hills of the Margins.
//
// state: wind 0..1 (spindrift and snow), crack 0..1 (Act Three: a dark crack across the shelf), shadow 0..1 (Act
// Three: a shape moving under the ice), seal 0..1 (the crack closing), door 0..1 (the door home glowing).
import * as THREE from 'three';
import { glowSprite, smooth, lerp } from '../kit.js';

export const EDGE = -3.2;
// Act Three's ice path: a narrow ridge of ice out over open water (top at y = 0, centred on z = ridgeZ(x)), the door home at x = DX
export const RZ = -8.0, RW = 0.8, DX = 9.0;
export const ridgeZ = (x) => RZ + 0.25 * Math.sin(x * 0.31 + 1.1);
export const edgeZ = (x) => EDGE + 0.35 * Math.sin(x * 0.45 + 0.6) + 0.18 * Math.sin(x * 1.37);
const WATER_Y = -1.3;

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const NOISE = /* glsl */`
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }`;

const SUN_DIR = new THREE.Vector3(-0.55, 0.42, 0.72).normalize();

export function buildIce(stage, { path = false } = {}) {
  const root = new THREE.Group();
  const scene = stage.scene;
  const HOR = new THREE.Color('#dcebf5'), GLOOM_BG = new THREE.Color('#3a3e4c');
  scene.background = HOR.clone();
  scene.fog = new THREE.Fog('#d2e2f0', 30, 170);
  const r = rng(41);

  // ---------------------------------------------------------------- sky: pale polar blue, a low sun, thin high streaks
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN_DIR }, uT: { value: 0 }, uGloom: { value: 0 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: NOISE + `uniform vec3 uSun; uniform float uT; uniform float uGloom; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float y = clamp(d.y, -0.2, 1.0);
        vec3 c = mix(vec3(0.8, 0.88, 0.95), vec3(0.27, 0.5, 0.82), smoothstep(0.0, 0.42, y));
        // thin wind-combed streaks of high cloud
        vec2 q = d.xz / max(0.12, d.y) * 0.6;
        float st = fbm(vec2(q.x * 0.35 + uT * 0.004, q.y * 1.6));
        c = mix(c, vec3(0.97, 0.98, 1.0), smoothstep(0.55, 0.85, st) * smoothstep(0.04, 0.2, y) * 0.55);
        float s = max(0.0, dot(d, uSun));
        c += vec3(1.0, 0.93, 0.8) * (pow(s, 600.0) * 3.0 + pow(s, 24.0) * 0.35 + pow(s, 4.0) * 0.08) * (1.0 - uGloom);
        // gloom: heavy, bruised storm cloud rolls over the whole sky (Drakon's lie), and clears again
        float hv = fbm(q * 0.5 + vec2(uT * 0.03, 0.0)) * 0.7 + fbm(q * 1.3 - vec2(uT * 0.05, uT * 0.02)) * 0.4;
        vec3 storm = mix(vec3(0.17, 0.18, 0.24), vec3(0.42, 0.43, 0.5), smoothstep(0.35, 0.8, hv));
        c = mix(c, storm * (0.75 + 0.25 * smoothstep(-0.1, 0.3, y)), uGloom * smoothstep(-0.05, 0.12, y + 0.08));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  sky.frustumCulled = false; root.add(sky);

  // ---------------------------------------------------------------- the shelf top: snow with wind ripples, thinning to gold
  const top = new THREE.PlaneGeometry(90, 70, 220, 170); top.rotateX(-Math.PI / 2); top.translate(0, 0, 31);
  {
    const P = top.attributes.position, col = new Float32Array(P.count * 3);
    const snow = new THREE.Color('#f4f8fc'), blue = new THREE.Color('#cfe0ef'), gold = new THREE.Color('#e2bf68'), green = new THREE.Color('#9fb25a'), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i), z = P.getZ(i);
      const ez = edgeZ(x);
      if (z < ez) { z = ez; P.setZ(i, z); }
      const d = Math.hypot(x, z - 2);
      // sastrugi: low ridges the wind carves across the snow, plus soft hummocks further off
      const rip = Math.sin(x * 2.2 + Math.sin(z * 0.7) * 1.6) * 0.012 + Math.sin(x * 5.3 + z * 1.1) * 0.006;
      const hum = (Math.sin(x * 0.21) * Math.cos(z * 0.17) * 0.5 + 0.5) * smooth(6, 20, d) * 1.1;
      const hills = smooth(26, 48, z) * (2.5 + Math.sin(x * 0.12) * 2.0 + Math.cos(x * 0.07 + z * 0.05) * 2.0);
      P.setY(i, rip + hum + hills - smooth(0.0, 0.5, ez + 0.5 - z) * 0.04);
      const g = smooth(18, 34, z + Math.sin(x * 0.3) * 3);
      c.copy(snow).lerp(blue, (Math.sin(x * 2.2 + Math.sin(z * 0.7) * 1.6) * 0.5 + 0.5) * 0.35 * (1 - g));
      c.lerp(gold, g).lerp(green, g * smooth(0.4, 0.9, Math.sin(x * 0.4) * Math.sin(z * 0.3) * 0.5 + 0.5) * 0.4);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    top.setAttribute('color', new THREE.BufferAttribute(col, 3)); top.computeVertexNormals();
  }
  const snowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
  // a sparkle in the snow: tiny glints that catch the sun
  snowMat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = { value: 0 }; snowMat.userData.sh = sh;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uT;\nfloat h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 17351.7); }')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { vec2 cell = floor(vWp.xz * 38.0); float g = step(0.9988, h21(cell)) * smoothstep(7.0, 1.5, length(vWp - cameraPosition));
          float tw = pow(0.5 + 0.5 * sin(uT * 5.0 + h21(cell) * 40.0), 6.0);
          gl_FragColor.rgb += vec3(1.0, 0.97, 0.9) * g * tw * 0.9 * step(vWp.z, 16.0); }`);
  };
  const shelf = new THREE.Mesh(top, snowMat); shelf.receiveShadow = true; root.add(shelf);

  // ---------------------------------------------------------------- the ice cliff: white at the lip, deep blue at the waterline
  const NX = 240, NY = 16, X0 = -45, X1 = 45;
  const cg = new THREE.BufferGeometry(), cp = [], cc = [], ci = [];
  {
    const c = new THREE.Color(), lip = new THREE.Color('#f2f7fb'), mid = new THREE.Color('#9fd2ec'), deep = new THREE.Color('#2f7fae');
    for (let j = 0; j <= NY; j++) {
      const v = j / NY, y = lerp(0.0, WATER_Y - 0.6, v);
      for (let i = 0; i <= NX; i++) {
        const x = lerp(X0, X1, i / NX);
        // the face bulges and is fluted in vertical grooves; a slight overhang at the lip
        const flute = Math.sin(x * 3.1) * 0.05 + Math.sin(x * 7.7 + 1.3) * 0.025;
        const bulge = Math.sin(v * Math.PI) * (0.12 + 0.08 * Math.sin(x * 0.8)) - (v < 0.12 ? (0.12 - v) * 0.6 : 0);
        cp.push(x, y, edgeZ(x) + flute + bulge * -1);
        const streak = Math.sin(x * 3.1) * 0.5 + 0.5;
        c.copy(lip).lerp(mid, smooth(0.04, 0.45, v)).lerp(deep, smooth(0.5, 0.95, v) * (0.75 + 0.25 * streak));
        cc.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1;
      ci.push(a, d, b, b, d, e);
    }
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    cg.setIndex(ci); cg.computeVertexNormals();
  }
  const cliff = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0, emissive: new THREE.Color('#2a7fb0'), emissiveIntensity: 0.18, side: THREE.DoubleSide }));
  cliff.receiveShadow = true; root.add(cliff);
  // icicles along the lip
  const icM = new THREE.MeshStandardMaterial({ color: '#dff3ff', roughness: 0.15, transparent: true, opacity: 0.9, emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: 0.15 });
  const NI = 140, ic = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 1, 6).rotateX(Math.PI).translate(0, -0.5, 0), icM, NI);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < NI; i++) { const x = -14 + r() * 28; p.set(x, -0.03, edgeZ(x) - 0.05); s.set(0.6 + r() * 0.8, 0.08 + Math.pow(r(), 2) * 0.32, 0.6 + r() * 0.8); ic.setMatrixAt(i, m.compose(p, q, s)); } }
  root.add(ic);

  // ---------------------------------------------------------------- the sea: dark, cold, lapping at the cliff foot
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 300, 1, 1), new THREE.ShaderMaterial({
    fog: false, transparent: false,
    uniforms: { uT: { value: 0 }, uSun: { value: SUN_DIR }, uWind: { value: 0.3 }, uGloom: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: NOISE + `uniform float uT, uWind, uGloom; uniform vec3 uSun; varying vec3 vW;
      float edgeZ(float x){ return ${EDGE.toFixed(2)} + 0.35 * sin(x * 0.45 + 0.6) + 0.18 * sin(x * 1.37); }
      void main(){
        vec2 p = vW.xz;
        // normal from layered moving noise: small chop
        float e = 0.08;
        float k = 0.6 + 0.6 * uWind;
        vec2 dr = vec2(uT * 0.35, uT * 0.12);
        float h0 = fbm(p * 0.9 + dr) + 0.5 * fbm(p * 2.6 - dr * 1.7);
        float hx = fbm((p + vec2(e, 0.0)) * 0.9 + dr) + 0.5 * fbm((p + vec2(e, 0.0)) * 2.6 - dr * 1.7);
        float hz = fbm((p + vec2(0.0, e)) * 0.9 + dr) + 0.5 * fbm((p + vec2(0.0, e)) * 2.6 - dr * 1.7);
        vec3 n = normalize(vec3(-(hx - h0) / e * 0.22 * k, 1.0, -(hz - h0) / e * 0.22 * k));
        vec3 v = normalize(cameraPosition - vW);
        float fr = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(n, v)), 5.0);
        vec3 rd = reflect(-v, n);
        vec3 skyc = mix(vec3(0.8, 0.88, 0.95), vec3(0.27, 0.5, 0.82), smoothstep(0.0, 0.42, rd.y));
        vec3 deep = vec3(0.012, 0.05, 0.085);
        vec3 c = mix(deep, skyc * 0.72, fr);
        float s = max(0.0, dot(rd, uSun));
        c += vec3(1.0, 0.95, 0.85) * (pow(s, 260.0) * 4.0 + pow(s, 30.0) * 0.12);
        // foam and slush where the water slaps the foot of the cliff
        float dz = vW.z - edgeZ(vW.x);
        float foam = smoothstep(-1.1, 0.0, dz) * (0.55 + 0.45 * sin(uT * 1.8 + vW.x * 1.3 + dz * 6.0)) * smoothstep(0.35, 0.65, fbm(p * 3.0 + vec2(uT * 0.2, 0.0)));
        c = mix(c, vec3(0.88, 0.95, 1.0), clamp(foam, 0.0, 1.0) * 0.8);
        // a pale blue glow under the water near the ice (the submerged foot of the shelf)
        c += vec3(0.05, 0.22, 0.3) * smoothstep(-3.0, 0.0, dz) * 0.6;
        // haze to the horizon
        float dist = length(vW.xz - cameraPosition.xz);
        c = mix(c, vec3(0.8, 0.88, 0.95), 1.0 - exp(-pow(dist * 0.009, 1.5)));
        c = mix(c, c * vec3(0.42, 0.45, 0.52), uGloom); gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, WATER_Y, -140); root.add(water);

  // floes and far-off tabular bergs
  const floeM = new THREE.MeshStandardMaterial({ color: '#f2f8fc', roughness: 0.6, emissive: new THREE.Color('#bfe2f5'), emissiveIntensity: 0.12 });
  const floes = [];
  for (let i = 0; i < 16; i++) {
    const rad = 0.35 + r() * 1.1;
    const g = new THREE.CylinderGeometry(rad, rad * 1.05, 0.22, 7 + Math.floor(r() * 4), 1);
    const P = g.attributes.position; for (let k = 0; k < P.count; k++) { const s = 0.75 + 0.5 * Math.abs(Math.sin(Math.atan2(P.getZ(k), P.getX(k)) * 3 + i)); P.setX(k, P.getX(k) * s); P.setZ(k, P.getZ(k) * s); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, floeM);
    const x = (r() - 0.5) * 34; let z = EDGE - 2.2 - Math.pow(r(), 0.8) * 26;
    if (path && Math.abs(z - RZ) < 4.6) z = RZ - 4.6 - r() * 5;
    m.position.set(x, WATER_Y + 0.04, z); m.rotation.y = r() * 6; m.castShadow = true; m.receiveShadow = true;
    m.userData = { x, z, ph: r() * 6 };
    root.add(m); floes.push(m);
  }
  const bergM = new THREE.MeshStandardMaterial({ color: '#eef6fb', roughness: 0.7, emissive: new THREE.Color('#a8d4ee'), emissiveIntensity: 0.2 });
  for (const [x, z, w, h, d, ry] of [[-38, -95, 26, 7, 10, 0.2], [24, -120, 40, 9, 14, -0.15], [62, -80, 14, 5, 8, 0.5], [-8, -150, 30, 6, 10, 0.05]]) {
    const g = new THREE.BoxGeometry(w, h, d, 8, 3, 3);
    const P = g.attributes.position; for (let k = 0; k < P.count; k++) { const y = P.getY(k); if (y > 0) P.setX(k, P.getX(k) * 0.97); P.setZ(k, P.getZ(k) + Math.sin(P.getX(k) * 0.6) * 0.4); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, bergM); m.position.set(x, WATER_Y + h / 2 - 1, z); m.rotation.y = ry; root.add(m);
  }

  // ---------------------------------------------------------------- spindrift and falling snow
  const flake = glowSprite('#ffffff', 1, 1).material.map;
  const ND = 420, dg = new THREE.BufferGeometry(), dp = new Float32Array(ND * 3), dseed = [];
  for (let i = 0; i < ND; i++) dseed.push([r(), r(), r(), r()]);
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const drift = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.09, map: flake, color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true }));
  drift.frustumCulled = false; root.add(drift);
  const NF = 260, fg = new THREE.BufferGeometry(), fp = new Float32Array(NF * 3), fseed = [];
  for (let i = 0; i < NF; i++) fseed.push([r(), r(), r(), r()]);
  fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const falling = new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.05, map: flake, color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }));
  falling.frustumCulled = false; root.add(falling);

  // ---------------------------------------------------------------- Act Three: the crack, the shadow under the ice, the door home
  const crackTex = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d');
    g.clearRect(0, 0, 1024, 128); g.lineCap = 'round'; g.lineJoin = 'round';
    const path = []; let y = 64; for (let x = 0; x <= 1024; x += 16) { y += (r() - 0.5) * 22; y = Math.max(30, Math.min(98, y)); path.push([x, y]); }
    g.strokeStyle = 'rgba(40,110,160,0.55)'; g.lineWidth = 22; g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = '#06131d'; g.lineWidth = 9; g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    for (let k = 0; k < 18; k++) { const [x, y] = path[Math.floor(r() * path.length)]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 50); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(8, 1), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  crack.rotation.x = -Math.PI / 2; crack.position.set(0, 0.012, 0); crack.visible = false; root.add(crack);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), new THREE.MeshBasicMaterial({ map: glowSprite('#000000', 1, 1).material.map, color: '#0a1a2a', transparent: true, opacity: 0, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, 0.008, 0); root.add(shadow);
  const sealGlow = glowSprite('#bfe8ff', 3, 0); sealGlow.position.set(0, 0.15, 0); root.add(sealGlow);

  // ---------------------------------------------------------------- Act Three: the ice path (a ridge over open water) and the door home
  let ridge = null, door = null, doorFillM = null, doorGlow = null, doorL = null;
  if (path) {
    // a swept cross-section: a flat snowy top, rounded shoulders, fluted blue walls down into the sea
    const prof = [[-2.4, -1.75], [-1.7, -1.0], [-1.25, -0.45], [-1.0, -0.14], [-0.88, -0.04], [-RW, 0], [-0.4, 0.008], [0, 0.012], [0.4, 0.008], [RW, 0], [0.88, -0.04], [1.0, -0.14], [1.25, -0.45], [1.7, -1.0], [2.4, -1.75]];
    const X0 = -34, X1 = DX + 4, NX = 260, NP = prof.length;
    const pos = new Float32Array(NX * NP * 3), col = new Float32Array(NX * NP * 3), idx = [];
    const white = new THREE.Color('#f4f8fc'), ice = new THREE.Color('#9fcbe8'), deep = new THREE.Color('#2c6d9e'), cc = new THREE.Color();
    for (let i = 0; i < NX; i++) {
      const x = X0 + (X1 - X0) * i / (NX - 1), zc = ridgeZ(x);
      for (let j = 0; j < NP; j++) {
        const [dz, y] = prof[j], wall = Math.abs(dz) > RW + 0.05;
        const flute = wall ? 0.06 * Math.sin(x * 7.3 + j) + 0.04 * Math.sin(x * 2.1 + j * 2.3) : 0;
        const k = (i * NP + j) * 3;
        pos[k] = x; pos[k + 1] = y + (wall ? 0 : 0.008 * Math.sin(x * 4.1) * Math.sin(dz * 6)); pos[k + 2] = zc + dz * (1 + flute);
        const dd = smooth(-0.02, -1.5, y);
        cc.copy(white).lerp(ice, smooth(0.0, 0.35, dd)).lerp(deep, smooth(0.35, 1.0, dd));
        col[k] = cc.r; col[k + 1] = cc.g; col[k + 2] = cc.b;
      }
    }
    for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NP - 1; j++) { const a = i * NP + j, b = a + NP; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.BufferAttribute(col, 3)); rg.setIndex(idx); rg.computeVertexNormals();
    ridge = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color('#1c4a6e'), emissiveIntensity: 0.12, side: THREE.DoubleSide }));
    ridge.castShadow = true; ridge.receiveShadow = true; root.add(ridge);
    // a lip of foam where the sea slaps the ridge
    for (const sd of [-1, 1]) {
      const fpts = []; for (let i = 0; i <= 120; i++) { const x = X0 + (X1 - X0) * i / 120; fpts.push(new THREE.Vector3(x, 0, ridgeZ(x) + sd * 1.92)); }
      const foam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fpts), 240, 0.09, 5, false), new THREE.MeshBasicMaterial({ color: '#e6f4ff', transparent: true, opacity: 0.55 }));
      foam.scale.y = 0.25; foam.position.y = WATER_Y + 0.02; root.add(foam);
    }
    // the door home: gold posts and an arch, filled with light
    door = new THREE.Group(); door.position.set(DX, 0, ridgeZ(DX)); root.add(door);
    const goldM = new THREE.MeshStandardMaterial({ color: '#e8c56a', roughness: 0.35, metalness: 0.6, emissive: new THREE.Color('#ffcf6a'), emissiveIntensity: 0.4 });
    for (const sd of [-1, 1]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.3, 0.22), goldM); pl.position.set(0, 1.15, sd * 0.68); pl.castShadow = true; door.add(pl); }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.11, 12, 40, Math.PI), goldM); arch.position.y = 2.3; arch.rotation.y = Math.PI / 2; door.add(arch);
    doorFillM = new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const fs = new THREE.Shape(); fs.moveTo(-0.58, 0); fs.lineTo(0.58, 0); fs.lineTo(0.58, 2.3); fs.absarc(0, 2.3, 0.58, 0, Math.PI, false); fs.lineTo(-0.58, 0);
    const fill = new THREE.Mesh(new THREE.ShapeGeometry(fs, 24), doorFillM); fill.rotation.y = Math.PI / 2; door.add(fill);
    doorGlow = glowSprite('#fff0c0', 5, 0.7); doorGlow.position.set(-0.2, 1.5, 0); door.add(doorGlow);
    doorL = new THREE.PointLight('#fff0c8', 6, 9, 1.5); doorL.position.set(-0.6, 1.4, 0); door.add(doorL);
  }

  // ---------------------------------------------------------------- light: a low sun, a big blue sky fill, snow bounce
  const hemi = new THREE.HemisphereLight('#c4dcff', '#ffffff', 1.0); root.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4e4', 2.5);
  sun.position.copy(SUN_DIR).multiplyScalar(20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  root.add(sun, sun.target);
  const bounce = new THREE.DirectionalLight('#e8f2ff', 0.45); bounce.position.set(2, -3, 4); root.add(bounce);

  const set = {
    root, obstacles: [], lights: { hemi, sun, bounce }, crack, shadow, ridge, door,
    state: { t: 0, wind: 0.5, crack: 0, shadow: 0, shadowX: 0, shadowZ: 0, seal: 0, crackX: 0, crackZ: 0, crackRot: 0, gloom: 0, door: 1 },
    update(t) {
      const s = set.state; s.t = t;
      sky.material.uniforms.uT.value = t;
      water.material.uniforms.uT.value = t; water.material.uniforms.uWind.value = s.wind;
      if (snowMat.userData.sh) snowMat.userData.sh.uniforms.uT.value = t;
      for (const f of floes) { const u = f.userData; f.position.y = WATER_Y + 0.03 + Math.sin(t * 0.9 + u.ph) * 0.03; f.rotation.z = Math.sin(t * 0.7 + u.ph) * 0.02; f.position.x = u.x + t * 0.03; }
      // spindrift skims low along the snow, downwind (+x); some lifts and swirls
      const w = s.wind;
      for (let i = 0; i < ND; i++) {
        const [a, b, c, d] = dseed[i];
        const sp = (2.5 + 4 * d) * (0.3 + w);
        const x = ((a * 24 + t * sp) % 24) - 12;
        const lift = Math.pow(b, 3) * 0.9 * (0.5 + w) + 0.02;
        dp[i * 3] = x; dp[i * 3 + 1] = lift + Math.sin(t * 3 + i) * 0.03; dp[i * 3 + 2] = -2.6 + c * 10 + Math.sin(t * 1.3 + i * 0.7) * 0.2;
      }
      dg.attributes.position.needsUpdate = true;
      drift.material.opacity = 0.25 + 0.6 * w;
      for (let i = 0; i < NF; i++) {
        const [a, b, c, d] = fseed[i];
        const y = 4 - ((b * 4 + t * (0.25 + d * 0.2)) % 4);
        fp[i * 3] = ((a * 16 + t * (0.4 + 2.4 * w)) % 16) - 8 + Math.sin(t + i) * 0.1; fp[i * 3 + 1] = y; fp[i * 3 + 2] = -3 + c * 9;
      }
      fg.attributes.position.needsUpdate = true;
      // Act Three
      crack.visible = s.crack > 0.001;
      if (crack.visible) {
        crack.position.set(s.crackX, 0.012, s.crackZ); crack.rotation.z = s.crackRot;
        crack.scale.set(Math.max(0.001, s.crack), 1, 1);
        crack.material.opacity = 1 - s.seal;
      }
      shadow.material.opacity = 0.55 * s.shadow; shadow.position.x = s.shadowX; shadow.position.z = s.shadowZ;
      sealGlow.position.set(s.crackX, 0.15, s.crackZ); sealGlow.material.opacity = Math.sin(Math.PI * Math.min(1, s.seal)) * 0.9;
      // the gloom: the sky darkens, the sun goes in, the sea turns to slate
      sky.material.uniforms.uGloom.value = s.gloom; water.material.uniforms.uGloom.value = s.gloom;
      hemi.intensity = lerp(1.0, 0.55, s.gloom); sun.intensity = lerp(2.5, 0.5, s.gloom); bounce.intensity = lerp(0.45, 0.2, s.gloom);
      scene.background.copy(HOR).lerp(GLOOM_BG, s.gloom); scene.fog.color.set('#d2e2f0').lerp(GLOOM_BG, s.gloom);
      if (door) { doorFillM.opacity = 0.9 * s.door; doorL.intensity = 6 * s.door; doorGlow.material.opacity = 0.7 * s.door; }
      stage.bloom.strength = 0.18; stage.bloom.threshold = 1.0;
    },
  };
  set.update(0);
  return set;
}
