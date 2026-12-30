// The waters on the second day (Genesis 1:6-8). Before: a world inside a cloud that is sitting on the sea. Water
// below, a thick, bright, rolling mist pressing down just overhead, no sky and no horizon. After "Let there be a
// firmament": the mist lifts away like a lid, opening from straight overhead outward, and the expanse spreads
// between the waters out to a horizon in every direction. Then wind, then evening, then morning.
//
// Design rules this set keeps:
//  - No sun yet (that comes on Day Four). The light is everywhere, soft and sourceless, as on Day One.
//  - God is never shown as a figure or a hand. The lid lifts because God said so; nothing pushes it.
//  - The waters above stay: after the lift they are a high, pale, luminous cloud ceiling far overhead.
//
// state: lift 0..1, wind 0..1, tod 0..3 (0 day, 1 gold, 2 dusk blue, 3 morning), flash 0..1, mapPulse 0..1
import * as THREE from 'three';
import { mapScroll, MAP_LEN, MAP_W } from '../props.js';
import { glowSprite } from '../kit.js';

export const RAFT = 2.4;
export const RAFT_L = MAP_LEN * RAFT, RAFT_W = MAP_W * RAFT;

const NOISE = /* glsl */`
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }`;

const SKY = NOISE + /* glsl */`
uniform float uLift, uTime;
uniform vec3 uZen, uHor, uMist, uHi;
// how open the sky is in direction d: the lid opens from straight overhead, outward to the horizon
float openAmt(vec3 d) {
  float hl = 2.6 + pow(uLift, 1.6) * 46.0 - cameraPosition.y;
  float R = pow(uLift, 1.3) * 110.0 - 6.0;
  float o = 0.0;
  if (d.y > 0.002 && hl > 0.0) {
    vec2 hit = cameraPosition.xz + d.xz / d.y * hl;
    o = smoothstep(R + 8.0, R - 8.0, length(hit));
  }
  return max(o, smoothstep(0.62, 0.95, uLift));
}
vec3 skyCol(vec3 d) {
  float y = d.y;
  vec3 open = mix(uHor, uZen, smoothstep(-0.02, 0.6, y));
  // the waters above, seen from below: a high, soft, luminous layer, thinning toward the horizon
  vec2 q = d.xz / max(y, 0.06);
  float cl = fbm(q * 0.55 + vec2(uTime * 0.006, 0.0));
  float hi = smoothstep(0.03, 0.4, y) * smoothstep(0.38, 0.78, cl);
  open = mix(open, uHi, hi * 0.7);
  // a pale band where sea and sky meet
  open = mix(open, uHor * 1.04, exp(-abs(y) * 22.0) * 0.6);
  // the rolling mist, before the lift
  float m = fbm(vec2(atan(d.x, -d.z) * 2.5, y * 4.0) + uTime * 0.03);
  vec3 mist = uMist * (0.9 + 0.12 * m + 0.1 * smoothstep(-0.1, 0.5, y));
  return mix(mist, open, openAmt(d));
}`;

const WAVES = /* glsl */`
uniform float uWind; uniform vec2 uRaft;
const int NW = 6;
vec4 W[NW];
void setW() {
  W[0] = vec4(0.96, 0.28, 11.0, 0.075); W[1] = vec4(0.64, -0.77, 6.3, 0.05); W[2] = vec4(-0.3, 0.95, 3.7, 0.032);
  W[3] = vec4(0.88, 0.47, 2.1, 0.016); W[4] = vec4(-0.7, -0.7, 1.15, 0.008); W[5] = vec4(0.2, -0.98, 0.62, 0.004);
}
vec3 waves(vec2 x, float t, int count, float calm) {
  float h = 0.0; vec2 g = vec2(0.0);
  for (int i = 0; i < NW; i++) {
    if (i >= count) break;
    float k = 6.2832 / W[i].z, w = sqrt(9.8 * k) * 0.55;
    float a = W[i].w * calm;
    float ph = dot(W[i].xy, x) * k + t * w + float(i) * 1.7;
    h += a * sin(ph);
    g += a * k * cos(ph) * W[i].xy;
  }
  return vec3(h, g);
}`;

// colours by time of day: day, gold, dusk blue, morning
const TOD = {
  zen: ['#7fa9d6', '#7b8fbf', '#18204a', '#93bde3'],
  hor: ['#e6eeee', '#ffd59c', '#5d6390', '#f7d9cb'],
  hi: ['#f4f7f7', '#ffe3b8', '#353c69', '#fbefe7'],
  sea: ['#2c5650', '#4a4330', '#0e1730', '#2f5656'],
  hemiSky: ['#eef3f6', '#ffe2b4', '#4e5a92', '#f4e6de'],
  hemiGround: ['#5f7268', '#6b5a3c', '#1b2440', '#6c7a70'],
  key: ['#fff8ee', '#ffcf8a', '#8a9ad8', '#ffe8d8'],
  lum: [1.0, 0.95, 0.42, 0.95],
};
const MIST = ['#e3e9e8', '#efdcb4', '#4c5686', '#eee2da'];

export function buildWaters(stage) {
  const root = new THREE.Group();
  const scene = stage.scene;
  scene.background = new THREE.Color(MIST[0]);
  scene.fog = new THREE.FogExp2(MIST[0], 0.08);
  const C = (h) => new THREE.Color(h);
  const uni = {
    uLift: { value: 0 }, uTime: { value: 0 }, uWind: { value: 0 },
    uZen: { value: C(TOD.zen[0]) }, uHor: { value: C(TOD.hor[0]) }, uMist: { value: C(MIST[0]) }, uHi: { value: C(TOD.hi[0]) },
    uSea: { value: C(TOD.sea[0]) }, uDens: { value: 0.08 }, uLum: { value: 1 },
    uRaft: { value: new THREE.Vector2(RAFT_L / 2, RAFT_W / 2) },
  };

  // ---------------------------------------------------------------- sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 64, 32), new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: SKY + `uniform float uLum; varying vec3 vDir; void main(){ gl_FragColor = vec4(skyCol(normalize(vDir)) * uLum, 1.0); }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false;
  root.add(sky);

  // ---------------------------------------------------------------- the sea
  const N = 260, geo = new THREE.PlaneGeometry(2, 2, N, N);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = (u) => Math.sign(u) * (0.6 * Math.abs(u) * 14 + 290 * Math.pow(Math.abs(u), 2.6));
    p.setXYZ(i, f(p.getX(i)), 0, f(p.getZ(i)));
  }
  geo.computeBoundingSphere();
  const ocean = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: uni, fog: false,
    vertexShader: `uniform float uTime;` + WAVES + `
      varying vec3 vW;
      void main(){ setW();
        vec3 P = position;
        vec2 q = max(abs(P.xz) - uRaft, 0.0); float near = smoothstep(0.0, 1.4, length(q));
        float calm = (0.45 + 1.1 * uWind) * (0.35 + 0.65 * near);
        P.y = -0.22 + waves(P.xz, uTime * (1.0 + 0.6 * uWind), 3, calm).x;
        vec4 w = modelMatrix * vec4(P, 1.0); vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: SKY + WAVES + `
      uniform vec3 uSea; uniform float uDens, uLum;
      varying vec3 vW;
      void main(){ setW();
        vec2 q = max(abs(vW.xz) - uRaft, 0.0); float dr = length(q); float near = smoothstep(0.0, 1.4, dr);
        float calm = (0.45 + 1.1 * uWind) * (0.35 + 0.65 * near);
        vec3 wv = waves(vW.xz, uTime * (1.0 + 0.6 * uWind), NW, calm);
        // wind ripples: fine, fast cat's-paws running downwind
        float dcam = length(vW.xz - cameraPosition.xz);
        float cat = (noise(vW.xz * vec2(1.6, 4.0) - vec2(uTime * 3.0, 0.0)) * 0.6 + noise(vW.xz * vec2(0.7, 1.9) + vec2(uTime * 1.7, 3.0)) * 0.4) * uWind * exp(-dcam * 0.09);
        vec2 g = wv.yz + vec2(cat * 0.25, cat * 0.12);
        vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 V = normalize(cameraPosition - vW);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        float fr = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        vec3 c = uSea * (1.0 - fr) + skyCol(R) * fr * 0.72;
        // white caps on the crests when the wind blows
        float capMask = smoothstep(0.6, 0.85, noise(vW.xz * vec2(2.6, 1.3) + vec2(uTime * 0.8, 0.0))) * smoothstep(0.35, 0.7, noise(vW.xz * 0.21 + 3.1));
        c += vec3(0.75) * smoothstep(0.11, 0.16, wv.x) * capMask * uWind * 0.24 * exp(-dcam * 0.05);
        // the Map's warm glow on the water right around it
        c += vec3(0.42, 0.3, 0.1) * exp(-dr / 0.6) * 0.35;
        float dist = length(vW - cameraPosition);
        vec3 hz = skyCol(normalize(vec3(-V.x, 0.01, -V.z)));
        c = mix(c, hz, 1.0 - exp(-pow(dist * uDens, 1.3)));
        gl_FragColor = vec4(c * uLum, 1.0);
      }`,
  }));
  ocean.frustumCulled = false;
  root.add(ocean);

  // ---------------------------------------------------------------- the lid: stacked slices of rolling mist overhead
  const slices = [];
  const NS = 14;
  for (let i = 0; i < NS; i++) {
    const f = i / (NS - 1);
    const y0 = 2.15 + 1.7 * Math.pow(f, 1.4);
    const su = { uK: { value: i * 1.37 }, uDen: { value: 0.28 + 0.72 * Math.pow(f, 0.7) }, uY: { value: y0 } };
    const m = new THREE.ShaderMaterial({
      uniforms: { ...uni, ...su }, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false,
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: NOISE + `
        uniform float uTime, uLift, uWind, uK, uDen, uLum; uniform vec3 uMist, uHor;
        varying vec3 vW;
        void main(){
          vec2 p = vW.xz;
          vec2 drift = vec2(uTime * (0.05 + 0.6 * uWind), uTime * 0.02);
          float n = fbm(p * 0.55 + drift + uK * 7.1);
          float n2 = fbm(p * 1.8 - drift * 1.3 + uK * 3.3);
          float d = n * 0.65 + n2 * 0.5;
          float a = smoothstep(0.3, 0.72, d) * uDen * 0.6;
          // it opens from straight overhead, outward, as it rises
          float hole = uLift < 0.001 ? 1.0 : smoothstep(0.0, 6.0, length(p) - (pow(uLift, 1.3) * 110.0 - 6.0));
          a *= hole;
          float r = length(p - cameraPosition.xz);
          a *= 1.0 - smoothstep(22.0, 60.0, r);
          a *= 1.0 - smoothstep(0.75, 1.0, uLift);
          // thin edges glow with the light behind them; thick billows are dark-bellied, like a low stratus deck
          vec3 c = mix(uMist * 1.22, uMist * 0.42, smoothstep(0.38, 0.82, d));
          gl_FragColor = vec4(c * uLum, clamp(a, 0.0, 1.0));
        }`,
    });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), m);
    s.rotation.x = -Math.PI / 2; s.position.y = y0; s.frustumCulled = false;
    s.userData.y0 = y0;
    root.add(s); slices.push(s);
  }

  // ---------------------------------------------------------------- the Map as a raft
  const map = mapScroll();
  map.scale.setScalar(RAFT);
  map.position.set(-RAFT_L / 2, -0.035, 0);
  map.userData.update(0, { u: 1 });
  root.add(map);
  const halo = glowSprite('#ffcf6a', 1, 0.3);
  const haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(RAFT_L * 1.4, RAFT_W * 2.6), new THREE.MeshBasicMaterial({
    map: halo.material.map, color: '#ffcf6a', transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  haloPlane.rotation.x = -Math.PI / 2; haloPlane.position.y = -0.06; root.add(haloPlane);

  // ---------------------------------------------------------------- wind: wisps of mist and spray running past
  const NM = 160, wg = new THREE.BufferGeometry(), wp = new Float32Array(NM * 3), seeds = [];
  for (let i = 0; i < NM; i++) seeds.push([Math.random(), Math.random(), Math.random(), Math.random()]);
  wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
  const wisps = new THREE.Points(wg, new THREE.PointsMaterial({ size: 0.55, map: halo.material.map, color: '#ffffff', transparent: true,
    opacity: 0, depthWrite: false, fog: true }));
  wisps.frustumCulled = false; root.add(wisps);

  const NL = 70, lg = new THREE.BufferGeometry(), lp = new Float32Array(NL * 3), lseeds = [];
  for (let i = 0; i < NL; i++) lseeds.push([Math.random(), Math.random(), Math.random()]);
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lowMist = new THREE.Points(lg, new THREE.PointsMaterial({ size: 1.1, map: halo.material.map, color: '#ffffff', transparent: true,
    opacity: 0.15, depthWrite: false, fog: false }));
  lowMist.frustumCulled = false; root.add(lowMist);

  // ---------------------------------------------------------------- lights: soft and from everywhere; no sun
  const hemi = new THREE.HemisphereLight(TOD.hemiSky[0], TOD.hemiGround[0], 1.35); root.add(hemi);
  const key = new THREE.DirectionalLight(TOD.key[0], 1.0); key.position.set(1.5, 8, 3);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: 1, far: 16 });
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 10;
  root.add(key, key.target);
  const fill = new THREE.DirectionalLight('#dfe8ff', 0.4); fill.position.set(-3, 2, -5); root.add(fill);
  const glow = new THREE.PointLight('#ffc860', 0.6, 5, 1.6); glow.position.set(0, 0.3, 0); root.add(glow);

  const lerp = THREE.MathUtils.lerp;
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const tod = (arr, s, out) => {
    const i = Math.min(arr.length - 2, Math.floor(s)), f = THREE.MathUtils.clamp(s - i, 0, 1);
    return out.copy(c1.set(arr[i])).lerp(c2.set(arr[i + 1]), f);
  };
  const todN = (arr, s) => { const i = Math.min(arr.length - 2, Math.floor(s)), f = THREE.MathUtils.clamp(s - i, 0, 1); return lerp(arr[i], arr[i + 1], f); };
  const mistC = new THREE.Color();
  const set = {
    root, map, sky, ocean, slices, wisps,
    obstacles: [],
    lights: { hemi, key, fill, glow },
    state: { t: 0, lift: 0, wind: 0, tod: 0, flash: 0, mapPulse: 0 },
    update(t) {
      const s = set.state; s.t = t;
      const L = s.lift, T = s.tod;
      uni.uTime.value = t; uni.uLift.value = L; uni.uWind.value = s.wind;
      tod(TOD.zen, T, uni.uZen.value); tod(TOD.hor, T, uni.uHor.value); tod(TOD.hi, T, uni.uHi.value); tod(TOD.sea, T, uni.uSea.value);
      tod(MIST, T, mistC); uni.uMist.value.copy(mistC);
      const lum = todN(TOD.lum, T); uni.uLum.value = lum;
      uni.uDens.value = lerp(0.085, 0.0045, Math.pow(L, 0.7));
      // fog for the characters and props: the mist colour, then the horizon colour as it clears
      scene.fog.color.copy(mistC).lerp(uni.uHor.value, L).multiplyScalar(lum);
      scene.fog.density = lerp(0.06, 0.0025, Math.pow(L, 0.7));
      scene.background.copy(scene.fog.color);
      for (const sl of slices) sl.position.y = sl.userData.y0 + Math.pow(L, 1.6) * 46;
      map.userData.update(t, { u: 1, pulse: s.mapPulse });
      tod(TOD.hemiSky, T, hemi.color); tod(TOD.hemiGround, T, hemi.groundColor);
      hemi.intensity = lerp(1.35, 1.15, L) * lum;
      tod(TOD.key, T, key.color); key.intensity = lerp(0.55, 1.15, L) * lum;
      fill.intensity = 0.4 * lum;
      glow.intensity = lerp(0.6, 0.3, L) + (T > 1.5 && T < 2.6 ? 0.9 : 0);
      haloPlane.material.opacity = 0.18 + (T > 1.5 && T < 2.6 ? 0.2 : 0);
      stage.grade.uniforms.flash.value = s.flash;
      stage.bloom.strength = 0.2; stage.bloom.threshold = 1.05;
      // wisps run downwind (+X) past the raft
      const w = s.wind;
      for (let i = 0; i < NM; i++) {
        const [r1, r2, r3, r4] = seeds[i];
        const sp = 6 + 8 * r4;
        const x = ((r1 * 24 + t * sp * w) % 24) - 12;
        wp[i * 3] = x; wp[i * 3 + 1] = 0.1 + r2 * 2.6; wp[i * 3 + 2] = (r3 - 0.5) * 16;
      }
      wg.attributes.position.needsUpdate = true;
      wisps.material.opacity = 0.32 * w;
      wisps.material.color.copy(mistC).multiplyScalar(lum * 1.1);
      for (let i = 0; i < NL; i++) {
        const [r1, r2, r3] = lseeds[i];
        lp[i * 3] = ((r1 * 30 + t * (0.12 + 3 * w)) % 30) - 15; lp[i * 3 + 1] = 1.35 + r2 * 0.9 + L * 30; lp[i * 3 + 2] = (r3 - 0.5) * 30;
      }
      lg.attributes.position.needsUpdate = true;
      lowMist.material.opacity = 0.15 * (1 - Math.min(1, L * 3));
      lowMist.material.color.copy(mistC).multiplyScalar(lum * 1.08);
    },
  };
  set.update(0);
  return set;
}
