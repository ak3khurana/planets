// The Deep, before the first day: an endless dark ocean under a velvet sky with no stars, no moon and no
// horizon. The Map floats on it as a raft of glowing parchment.
//
// Design rules this set keeps:
//  - Dark is never black: the sky is deep blue and the Map glows up into the kids' faces.
//  - "Let there be light" has NO source: the whole sky brightens at once. There is no sun, lamp or beam.
//  - The Spirit of God is shown ONLY as a moving golden shimmer of light and wind on the water. No face,
//    no figure, no creature.
//  - When God divides the light from the darkness it is ordered, not a fight: the dark draws calmly to one
//    side of the sky like a curtain.
//
// state: light 0..1 (the flood), divide 0..1 (dark gathered to the +X half of the sky), shim [x, z, amt, dir°]
// (the golden shimmer), under 0..1 (water glowing gold right under the Map), flash 0..1 (whiteout).
import * as THREE from 'three';
import { mapScroll, MAP_LEN, MAP_W } from '../props.js';
import { glowSprite } from '../kit.js';

export const RAFT = 2.4;                 // the Map is scaled up so the kids can stand on it
export const RAFT_L = MAP_LEN * RAFT, RAFT_W = MAP_W * RAFT;

const SKY = /* glsl */`
uniform float uLight, uDivide, uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
// how much of the sky in direction d belongs to the gathered dark (0..1)
float darkMask(vec3 d) {
  vec2 h = normalize(d.xz + vec2(1e-4));
  float ang = acos(clamp(h.x, -1.0, 1.0));                 // 0 toward +X, pi toward -X
  float edge = uDivide * 1.62 + 0.06 * sin(d.y * 9.0 + h.y * 4.0) * uDivide;   // soft curtain folds
  return 1.0 - smoothstep(edge - 0.22, edge + 0.22, ang);
}
vec3 skyCol(vec3 d) {
  float y = clamp(d.y, -0.3, 1.0);
  float cl = fbm(vec2(atan(d.x, -d.z) * 2.2, y * 3.0) + uTime * 0.012);
  vec3 darkTop = vec3(0.012, 0.016, 0.06), darkHor = vec3(0.045, 0.055, 0.15);
  vec3 dark = mix(darkHor, darkTop, smoothstep(-0.05, 0.6, y)) * (0.8 + 0.45 * cl);
  // the lit sky: radiant from every side at once (no sun, no single source). A blazing gold-white band all
  // round the horizon, warm cream above it, a pale luminous blue at the top; slow veils of gold drifting
  // across it, and soft columns of brighter light standing all the way round like a cathedral of light.
  float az = atan(d.x, -d.z);
  vec3 litHor = vec3(1.05, 0.68, 0.3), litMid = vec3(0.72, 0.44, 0.36), litTop = vec3(0.14, 0.28, 0.7);
  vec3 lit = mix(litHor, litMid, smoothstep(0.0, 0.2, y));
  lit = mix(lit, litTop, smoothstep(0.14, 0.7, y));
  float vn = fbm(vec2(az * 2.6 + uTime * 0.045, y * 5.0 - uTime * 0.07));
  float veil = smoothstep(0.5, 0.86, vn) * smoothstep(0.03, 0.3, y) * (1.0 - smoothstep(0.7, 1.0, y));
  lit += vec3(1.0, 0.72, 0.36) * veil * 0.6;
  float col = 0.5 + 0.5 * sin(az * 19.0 + fbm(vec2(az * 3.0, uTime * 0.08)) * 7.0);
  col = col * col; col = col * col; col = col * col;                       // pow 8 without pow()
  lit += vec3(0.9, 0.78, 0.55) * col * smoothstep(0.0, 0.35, y) * (1.0 - smoothstep(0.45, 0.9, y)) * 0.22;
  lit *= 0.93 + 0.14 * cl;
  float Lc = clamp(uLight, 0.0, 1.0);
  float L = Lc * (1.0 - darkMask(d) * 0.97);
  vec3 c = mix(dark, lit, L);
  // the first instant overshoots: the whole sky blazes white, then settles into gold
  c += vec3(1.1, 1.0, 0.85) * clamp(uLight - 1.0, 0.0, 1.0) * (1.0 - darkMask(d));
  // the edge of the dark curtain glows faintly where the light meets it
  float m = darkMask(d);
  c += vec3(0.8, 0.6, 0.35) * uDivide * Lc * m * (1.0 - m) * 1.2;
  return c;
}`;

export function buildDeep(stage) {
  const root = new THREE.Group();
  const scene = stage.scene;
  scene.background = new THREE.Color('#05071a');
  const uni = {
    uLight: { value: 0 }, uDivide: { value: 0 }, uTime: { value: 0 },
    uShim: { value: new THREE.Vector4(0, 0, 0, 0) }, uUnder: { value: 0 },
    uRaft: { value: new THREE.Vector2(RAFT_L / 2, RAFT_W / 2) },
  };

  // ---------------------------------------------------------------- sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 64, 32), new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: SKY + `varying vec3 vDir; void main(){ gl_FragColor = vec4(skyCol(normalize(vDir)), 1.0); }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false;
  root.add(sky);

  // ---------------------------------------------------------------- ocean: dense near the raft, sparse far away
  const N = 260, geo = new THREE.PlaneGeometry(2, 2, N, N);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = (u) => Math.sign(u) * (0.6 * Math.abs(u) * 14 + 290 * Math.pow(Math.abs(u), 2.6));
    p.setXYZ(i, f(p.getX(i)), 0, f(p.getZ(i)));
  }
  geo.computeBoundingSphere();
  const WAVES = /* glsl */`
uniform vec4 uShim; uniform float uUnder; uniform vec2 uRaft;
const int NW = 6;
vec4 W[NW];   // dir.x, dir.y, wavelength, amplitude
void setW() {
  W[0] = vec4(0.96, 0.28, 11.0, 0.075); W[1] = vec4(0.64, -0.77, 6.3, 0.05); W[2] = vec4(-0.3, 0.95, 3.7, 0.032);
  W[3] = vec4(0.88, 0.47, 2.1, 0.016); W[4] = vec4(-0.7, -0.7, 1.15, 0.008); W[5] = vec4(0.2, -0.98, 0.62, 0.004);
}
// height and gradient; geometry uses only the long waves (count), shading uses all of them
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
  const ocean = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: uni, fog: false,
    vertexShader: `uniform float uTime;` + WAVES + `
      varying vec3 vW;
      void main(){ setW();
        vec3 P = position;
        // the sea is calmer right next to the raft so it never laps over the parchment
        vec2 q = max(abs(P.xz) - uRaft, 0.0); float near = smoothstep(0.0, 1.4, length(q));
        P.y = -0.22 + waves(P.xz, uTime, 3, 0.35 + 0.65 * near).x;
        vec4 w = modelMatrix * vec4(P, 1.0); vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: SKY + WAVES + `
      varying vec3 vW;
      void main(){ setW();
        vec2 q = max(abs(vW.xz) - uRaft, 0.0); float dr = length(q); float near = smoothstep(0.0, 1.4, dr);
        // the shimmer: an elongated patch of gold that moves like wind across the water
        float sa = radians(uShim.w); vec2 sd = vec2(cos(sa), sin(sa));
        vec2 rel = vW.xz - uShim.xy; vec2 loc = vec2(dot(rel, sd), dot(rel, vec2(-sd.y, sd.x)));
        float shim = uShim.z * exp(-(loc.x * loc.x) / 40.0 - (loc.y * loc.y) / 7.0);
        vec3 wv = waves(vW.xz + sd * shim * 0.3, uTime * (1.0 + shim * 0.8), NW, 0.35 + 0.65 * near);
        vec2 g = wv.yz * (1.0 + shim * 1.5);
        vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 V = normalize(cameraPosition - vW);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        float fr = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        float dm = darkMask(normalize(vec3(vW.x, 0.0, vW.z)));
        float L = clamp(uLight, 0.0, 1.0) * (1.0 - dm * 0.97);
        vec3 deep = mix(vec3(0.004, 0.008, 0.03), vec3(0.02, 0.2, 0.26), L);
        vec3 c = deep * (1.0 - fr) + skyCol(R) * fr;
        // the lit sea twinkles: tiny glints that flash on and off all over the water
        vec2 cell = floor(vW.xz * 5.0);
        float tw = hash(cell + floor(uTime * 2.5 + hash(cell) * 7.0));
        float glint = step(0.965, tw) * smoothstep(0.55, 1.0, R.y) * (0.6 + 0.4 * sin(uTime * 9.0 + hash(cell) * 40.0));
        c += vec3(2.2, 1.8, 1.1) * glint * L * near;
        // gold rippled light on the water where the Spirit moves
        float rip = 0.55 + 0.45 * sin(loc.x * 5.0 - uTime * 5.0 + noise(vW.xz * 2.0) * 3.0);
        c += vec3(2.6, 1.7, 0.6) * shim * rip * (1.0 - 0.6 * L);
        // the Map's glow on the water around it, and the gold rising right under it
        c += vec3(0.55, 0.38, 0.12) * exp(-dr / 0.7) * (0.35 + 2.5 * uUnder) * (1.0 - 0.8 * L);
        // distance haze into the sky color (there is no horizon line)
        float dist = length(vW - cameraPosition);
        vec3 hz = skyCol(normalize(vec3(-V.x, 0.015, -V.z)));
        c = mix(c, hz, 1.0 - exp(-dist * mix(0.018, 0.007, L)));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  ocean.frustumCulled = false;
  root.add(ocean);

  // ---------------------------------------------------------------- the Map as a raft
  const map = mapScroll();
  map.scale.setScalar(RAFT);
  map.position.set(-RAFT_L / 2, -0.035, 0);
  map.userData.update(0, { u: 1 });
  root.add(map);
  // a soft glow under the raft so its edge reads against the water
  const halo = glowSprite('#ffcf6a', 1, 0.35); halo.scale.set(RAFT_L * 1.4, RAFT_W * 2.2, 1);
  halo.material.depthWrite = false;
  const haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(RAFT_L * 1.5, RAFT_W * 3), new THREE.MeshBasicMaterial({
    map: halo.material.map, color: '#ffcf6a', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  haloPlane.rotation.x = -Math.PI / 2; haloPlane.position.y = -0.06; root.add(haloPlane);

  // gold motes that lift off the water where the shimmer passes
  const NM = 90, mg = new THREE.BufferGeometry(), mp = new Float32Array(NM * 3), seeds = [];
  for (let i = 0; i < NM; i++) seeds.push([Math.random(), Math.random(), Math.random()]);
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ size: 0.09, map: halo.material.map, color: '#ffd77a', transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  motes.frustumCulled = false; root.add(motes);

  // glory specks: hundreds of tiny lights hanging in the air all around, drifting up and twinkling once the light comes
  const NG = 420, gg = new THREE.BufferGeometry(), gp = new Float32Array(NG * 3), gseed = [];
  for (let i = 0; i < NG; i++) {
    const a = Math.random() * Math.PI * 2, r = 2.5 + Math.pow(Math.random(), 0.7) * 34;
    gseed.push([Math.cos(a) * r, Math.sin(a) * r, Math.random(), Math.random()]);
  }
  gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  const glory = new THREE.Points(gg, new THREE.PointsMaterial({ size: 0.16, map: halo.material.map, color: '#fff0c2', transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glory.frustumCulled = false; root.add(glory);

  // ---------------------------------------------------------------- lights (for the characters and the raft)
  const hemi = new THREE.HemisphereLight('#3346a0', '#7a5a24', 0.9); root.add(hemi);
  const glow = new THREE.PointLight('#ffc860', 3.2, 9, 1.6); glow.position.set(0, 0.25, 0); root.add(glow);
  const under = new THREE.PointLight('#ffb84a', 0, 6, 1.5); under.position.set(0, -0.15, 0.9); root.add(under);
  const rim = new THREE.DirectionalLight('#7f9bff', 1.3); rim.position.set(-2, 3, -6); root.add(rim);
  const top = new THREE.DirectionalLight('#fff4dc', 0.2); top.position.set(0.4, 8, 1.2);
  top.castShadow = true; top.shadow.mapSize.set(1024, 1024);
  Object.assign(top.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: 1, far: 14 });
  top.shadow.bias = -0.0006; top.shadow.normalBias = 0.02; top.shadow.radius = 8;
  root.add(top, top.target);
  const fill = new THREE.DirectionalLight('#fff1d6', 0); fill.position.set(1, 2.5, 6); root.add(fill);

  const lerp = THREE.MathUtils.lerp;
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const set = {
    root, map, sky, ocean, motes,
    obstacles: [],
    lights: { hemi, glow, under, rim, top, fill },
    state: { t: 0, light: 0, divide: 0, shim: [0, 0, 0, 0], under: 0, flash: 0, mapPulse: 0 },
    update(t) {
      const s = set.state; s.t = t;
      const L = Math.min(1, s.light);
      uni.uTime.value = t; uni.uLight.value = s.light; uni.uDivide.value = s.divide; uni.uUnder.value = s.under;
      uni.uShim.value.set(...s.shim);
      map.userData.update(t, { u: 1, pulse: s.mapPulse, egg: 1 });
      hemi.color.copy(c1.set('#3346a0').lerp(c2.set('#e2e9ff'), L));
      hemi.groundColor.copy(c1.set('#7a5a24').lerp(c2.set('#ffc45a'), L));
      hemi.intensity = lerp(0.9, 0.95, L) * (1 - 0.35 * s.divide * L);
      glow.intensity = lerp(3.2, 0.6, L);
      under.intensity = s.under * 9;
      rim.color.copy(c1.set('#7f9bff').lerp(c2.set('#ffd49a'), L)); rim.intensity = lerp(1.3, 1.7, L);
      top.intensity = lerp(0.2, 1.45, L);
      fill.intensity = lerp(0, 0.3, L);
      haloPlane.material.opacity = 0.35 * (1 - 0.7 * L) + 0.4 * s.under;
      stage.grade.uniforms.flash.value = s.flash;
      stage.bloom.strength = lerp(0.35, 0.26, L) + 0.3 * Math.max(0, s.light - 1); stage.bloom.threshold = lerp(0.9, 1.05, L);
      for (let i = 0; i < NG; i++) {
        const [x, z, r3, r4] = gseed[i];
        const life = (t * 0.06 + r3) % 1;
        gp[i * 3] = x + Math.sin(t * 0.3 + r4 * 9) * 0.3; gp[i * 3 + 1] = -0.1 + life * 9 + r4 * 2; gp[i * 3 + 2] = z;
      }
      gg.attributes.position.needsUpdate = true;
      glory.material.opacity = L * (1 - 0.6 * s.divide) * 0.9;
      // motes
      const [sx, sz, sa, sd] = s.shim, a = sd * Math.PI / 180;
      for (let i = 0; i < NM; i++) {
        const [r1, r2, r3] = seeds[i];
        const life = (t * 0.35 + r3) % 1;
        const along = (r1 - 0.5) * 9, across = (r2 - 0.5) * 3.2;
        mp[i * 3] = sx + Math.cos(a) * along - Math.sin(a) * across;
        mp[i * 3 + 1] = -0.15 + life * 1.6;
        mp[i * 3 + 2] = sz + Math.sin(a) * along + Math.cos(a) * across;
      }
      mg.attributes.position.needsUpdate = true;
      motes.material.opacity = Math.min(1, sa) * 0.8;
    },
  };
  set.update(0);
  return set;
}
