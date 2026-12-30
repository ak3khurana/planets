// The gym roof after the storm (S01E02 Scarlet Thread): a flat grey membrane roof shining with puddles, a low brick
// parapet with a metal coping along the front edge, humming HVAC units, vent stacks, two skylight domes and a roof
// hatch. Beyond the parapet: treetops, a few rooftops and a steeple, and far blue hills. Above: a huge rinsed-blue sky
// full of big, slow, white cumulus clouds. One puddle is a true mirror (ripples in the wind; glass-still on cue).
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bakeStatic, canvasTex, rbox, rng, shadowAll, std } from '../kit.js';

export const ROOF = {
  edgeZ: 2.0,                      // inner face of the front parapet
  selah: [0.0, 1.38],              // where Selah sits, by the parapet
  puddle: [0.85, 0.62], puddleR: 0.62,
  baxter: [-6.3, -2.2], hvac: [-6.9, -3.2],
  sun: new THREE.Vector3(0.45, 0.78, -0.43).normalize(),
};

function skyDome(sun) {
  return new THREE.Mesh(new THREE.SphereGeometry(330, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: sun }, top: { value: new THREE.Color('#2c6fd0') }, mid: { value: new THREE.Color('#6aa8ea') },
      hor: { value: new THREE.Color('#d4e6f6') } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 sun, top, mid, hor; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float y = clamp(d.y, -0.3, 1.0); float s = max(0.0, dot(d, sun));
        vec3 c = mix(hor, mid, smoothstep(-0.02, 0.2, y)); c = mix(c, top, smoothstep(0.2, 0.85, y));
        c += vec3(1.0, 0.95, 0.85) * (pow(s, 8.0) * 0.25 + pow(s, 80.0) * 0.6);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
}

// A cartoon cumulus: a heap of smooth balls on a flattened base, merged into one mesh
function cumulus(seed, s = 1) {
  const r = rng(seed), geos = [];
  const add = (x, y, z, rad, sy = 1) => { const g = new THREE.IcosahedronGeometry(rad, 3); g.scale(1, sy, 1); g.translate(x, y, z); geos.push(g); };
  const n = 5 + Math.floor(r() * 3), span = 2.6 + r() * 1.4;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5, rad = (1.0 - Math.abs(u) * 1.0) * (0.95 + r() * 0.4) + 0.45;
    add(u * span * 2, rad * 0.55, (r() - 0.5) * 0.8, rad);
    if (Math.abs(u) < 0.35 && r() < 0.8) add(u * span * 1.6 + (r() - 0.5) * 0.4, rad * 1.25 + 0.4, (r() - 0.5) * 0.5, rad * 0.8);
  }
  add(0, 0.2, 0, span * 0.72, 0.34);
  const g = mergeGeometries(geos); g.scale(s, s, s);
  return g;
}

function membraneTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    const r = rng(41);
    g.fillStyle = '#8e9398'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '30,34,40'},${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
    // wet patches: darker, soft-edged blotches
    for (let i = 0; i < 10; i++) {
      const x = r() * w, y = r() * h, rad = 120 + r() * 200;
      const gr = g.createRadialGradient(x, y, rad * 0.2, x, y, rad); gr.addColorStop(0, 'rgba(40,46,56,0.13)'); gr.addColorStop(1, 'rgba(40,46,56,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad, rad * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill();
    }
    // the seams of the membrane sheets
    for (let y = 0; y < h; y += 256) { g.fillStyle = 'rgba(210,214,220,0.55)'; g.fillRect(0, y, w, 6); g.fillStyle = 'rgba(40,44,50,0.35)'; g.fillRect(0, y + 6, w, 3); }
  }, { repeat: [7, 5] });
}

function brickTex() {
  return canvasTex(512, 256, (g, w, h) => {
    const r = rng(5);
    g.fillStyle = '#d9cdbb'; g.fillRect(0, 0, w, h);
    const bw = 64, bh = 32;
    for (let row = 0; row < h / bh; row++) for (let i = -1; i < w / bw + 1; i++) {
      const x = i * bw + (row % 2) * bw / 2, y = row * bh;
      const c = new THREE.Color('#a8583e').offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
      g.fillStyle = '#' + c.getHexString(); g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }, { repeat: [26 / 1.0, 1] });
}

function louverTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c7ccd2'; g.fillRect(0, 0, w, h);
    for (let y = 18; y < h - 14; y += 14) { g.fillStyle = '#7d848c'; g.fillRect(16, y, w - 32, 6); g.fillStyle = '#e6e9ec'; g.fillRect(16, y + 6, w - 32, 2); }
    g.strokeStyle = '#9aa1a8'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  });
}

function hvac(w, d, h) {
  const g = new THREE.Group();
  const body = rbox(w, h, d, 0.04, new THREE.MeshStandardMaterial({ map: louverTex(), roughness: 0.55, metalness: 0.2 }));
  body.position.y = h / 2 + 0.1; g.add(body);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, d + 0.1), std('#6c7177', 0.8)); curb.position.y = 0.05; g.add(curb);
  for (const s of [-1, 1]) {   // two fans on top, each in a black grille ring
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w, d) * 0.3, Math.min(w, d) * 0.3, 0.08, 28, 1, true), std('#2c3036', 0.6, { side: THREE.DoubleSide }));
    ring.position.set(s * w * 0.24, h + 0.14, 0); g.add(ring);
    const grille = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, d) * 0.3, 28), std('#24282d', 0.5)); grille.rotation.x = -Math.PI / 2; grille.position.set(s * w * 0.24, h + 0.17, 0); g.add(grille);
    const fan = new THREE.Group(); fan.position.set(s * w * 0.24, h + 0.13, 0); g.add(fan);
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.5, 0.01, 0.08), std('#4c5259', 0.4)); b.rotation.y = k * Math.PI / 4; fan.add(b); }
    g.userData[s < 0 ? 'fanA' : 'fanB'] = fan;
  }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 10), std('#3a3f45', 0.5)); pipe.rotation.z = Math.PI / 2; pipe.position.set(-w / 2 - 0.55, 0.2, 0); g.add(pipe);
  return shadowAll(g);
}

function ventStack(h = 0.7, r = 0.07) {
  const g = new THREE.Group(), m = std('#9aa0a6', 0.4, { metalness: 0.5 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), m); p.position.y = h / 2; g.add(p);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 2.1, r * 1.3, 16), m); cap.position.y = h + r * 0.9; g.add(cap);
  const boot = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.4, r * 2.2, 0.12, 16), std('#2e3237', 0.8)); boot.position.y = 0.06; g.add(boot);
  return shadowAll(g);
}

function skylight(w, d) {
  const g = new THREE.Group();
  const curb = rbox(w + 0.16, 0.3, d + 0.16, 0.03, std('#b8bcc0', 0.6)); curb.position.y = 0.15; g.add(curb);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55 }));
  dome.scale.set(w, 0.55, d); dome.position.y = 0.3; g.add(dome);
  shadowAll(curb);
  return g;
}

const PuddleShader = {
  name: 'PuddleShader',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uTime: { value: 0 }, uAmp: { value: 1 }, uTint: { value: new THREE.Color('#4a5866') } },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vL;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() { vUv = textureMatrix * vec4(position, 1.0); vL = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 color, uTint; uniform sampler2D tDiffuse; uniform float uTime, uAmp; varying vec4 vUv; varying vec2 vL;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec2 p = vL - 0.5;
      // the wind on the water: three travelling ripple trains (uAmp 0 = glass-still)
      vec2 d = vec2(1.0, 0.3) * sin(dot(vL, vec2(46.0, 13.0)) - uTime * 6.0)
             + vec2(-0.4, 1.0) * sin(dot(vL, vec2(-11.0, 52.0)) - uTime * 7.1)
             + vec2(0.7, -0.7) * 0.7 * sin(dot(vL, vec2(31.0, -37.0)) - uTime * 8.3);
      d *= uAmp;
      vec4 q = vUv; q.xy += d * 0.014 * q.w;
      vec3 refl = texture2DProj(tDiffuse, q).rgb;
      vec3 c = mix(uTint, refl, 0.86);
      float a = atan(p.y, p.x), e = length(p * 2.0) + 0.06 * sin(a * 5.0) + 0.04 * sin(a * 11.0 + 1.0);
      gl_FragColor = vec4(c, 1.0 - smoothstep(0.8, 0.98, e));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export async function buildRoof(stage) {
  const root = new THREE.Group(), stat = new THREE.Group(); root.add(stat);
  const scene = stage.scene, r = rng(17), R = ROOF;
  scene.background = new THREE.Color('#a9cdef');
  scene.fog = new THREE.Fog('#cfe2f3', 70, 330);
  const sky = skyDome(R.sun); sky.frustumCulled = false; root.add(sky);

  // ---------------------------------------------------------------- the clouds
  const clouds = new THREE.Group(); root.add(clouds);
  const cloudM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: new THREE.Color('#b9c9df'), emissiveIntensity: 0.55, fog: false });
  const CL = [[-70, 30, 150, 11], [10, 42, 190, 15], [85, 26, 140, 10], [140, 38, 120, 12], [-140, 34, 110, 12], [40, 52, 110, 8], [-30, 70, 95, 6],
    [-95, 62, 55, 7], [70, 90, 30, 6], [-10, 105, -20, 6], [110, 48, -60, 12], [-120, 46, -70, 12], [20, 36, 260, 16], [-200, 30, 180, 15], [200, 30, 200, 15]];
  CL.forEach(([x, y, z, s], i) => {
    const m = new THREE.Mesh(cumulus(100 + i * 7, s), cloudM);
    m.position.set(x, y, z); m.rotation.y = Math.atan2(-x, -z) + Math.PI + (r() - 0.5) * 0.4; m.userData.x0 = x; clouds.add(m);
  });

  // ---------------------------------------------------------------- the roof: membrane, parapets, coping
  const X0 = -13, X1 = 13, Z0 = -15, Z1 = R.edgeZ;
  const mem = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), new THREE.MeshStandardMaterial({ map: membraneTex(), roughness: 0.42, metalness: 0.05 }));
  mem.rotation.x = -Math.PI / 2; mem.position.set(0, 0, (Z0 + Z1) / 2); mem.receiveShadow = true; root.add(mem);
  const brickM = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.9 }), copeM = std('#b7bcc2', 0.35, { metalness: 0.45 });
  const parapet = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(len, 0.3, 0.3), brickM); wall.position.set(cx, 0.15, cz); wall.rotation.y = -ang; stat.add(wall);
    const cope = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.05, 0.42), copeM); cope.position.set(cx, 0.325, cz); cope.rotation.y = -ang; stat.add(cope);
    // the outside face drops away to the ground (the school is two storeys)
    const drop = new THREE.Mesh(new THREE.BoxGeometry(len, 7.5, 0.3), brickM); drop.position.set(cx, -3.75, cz); drop.rotation.y = -ang; stat.add(drop);
  };
  parapet(X0, Z1 + 0.15, X1, Z1 + 0.15); parapet(X0 - 0.15, Z0, X0 - 0.15, Z1 + 0.3); parapet(X1 + 0.15, Z0, X1 + 0.15, Z1 + 0.3); parapet(X0, Z0 - 0.15, X1, Z0 - 0.15);
  // a scupper (overflow) through the front parapet, still trickling
  const scup = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.5), std('#8b9096', 0.4, { metalness: 0.5 })); scup.position.set(3.6, 0.07, Z1 + 0.15); stat.add(scup);

  // ---------------------------------------------------------------- equipment
  const unitA = hvac(1.5, 1.0, 0.95); unitA.position.set(R.hvac[0], 0, R.hvac[1]); unitA.rotation.y = 0.1; root.add(unitA);
  const unitB = hvac(2.0, 1.3, 1.15); unitB.position.set(6.2, 0, -6.4); unitB.rotation.y = -0.15; root.add(unitB);
  const unitC = hvac(1.3, 0.9, 0.85); unitC.position.set(-2.8, 0, -9.6); root.add(unitC);
  for (const [x, z, h] of [[-3.4, -1.6, 0.6], [2.6, -2.4, 0.8], [4.9, 0.4, 0.5], [-9.8, -4.8, 0.75], [9.4, -1.8, 0.65], [-1.2, -5.2, 0.55]]) {
    const v = ventStack(h); v.position.set(x, 0, z); stat.add(v);
  }
  const sk1 = skylight(1.6, 1.6); sk1.position.set(3.4, 0, -4.2); root.add(sk1);
  const sk2 = skylight(1.6, 1.6); sk2.position.set(-3.9, 0, -6.4); root.add(sk2);
  // the roof hatch Mr. Baxter came up through, propped open
  const hatch = new THREE.Group();
  const hc = rbox(0.95, 0.42, 0.95, 0.02, std('#9ea4aa', 0.5, { metalness: 0.4 })); hc.position.y = 0.21; hatch.add(hc);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), std('#15181c', 0.9)); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.425; hatch.add(hole);
  const lid = rbox(0.95, 0.05, 0.95, 0.02, std('#a9afb5', 0.5, { metalness: 0.4 })); lid.position.set(0, 0.42 + 0.46, -0.5); lid.rotation.x = -1.4; hatch.add(lid);
  for (const s of [-1, 1]) { const rail = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 20, Math.PI), std('#e0b81e', 0.5)); rail.position.set(s * 0.36, 0.42, 0); rail.rotation.y = Math.PI / 2; hatch.add(rail); }
  shadowAll(hatch); hatch.position.set(-8.8, 0, -1.2); root.add(hatch);
  // conduit on little blocks, running from the units to the hatch
  const cm = std('#7d838a', 0.4, { metalness: 0.5 }), bm = std('#3a3d42', 0.9);
  const conduit = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 8), cm); c.rotation.z = Math.PI / 2; c.rotation.y = -ang;
    c.position.set((x0 + x1) / 2, 0.11, (z0 + z1) / 2); stat.add(c);
    for (let k = 0; k <= len; k += 1.6) { const u = k / len, b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.16), bm); b.position.set(x0 + (x1 - x0) * u, 0.045, z0 + (z1 - z0) * u); b.rotation.y = -ang; stat.add(b); }
  };
  conduit(-6.2, -3.2, -8.3, -1.2); conduit(5.1, -6.4, -1.9, -9.6); conduit(-1.9, -9.6, -6.2, -3.6);

  // ---------------------------------------------------------------- puddles: a few cheap sky-coloured ones, and the mirror
  const pudM = new THREE.MeshBasicMaterial({ color: '#a9c9ec', transparent: true, opacity: 0.5, depthWrite: false,
    alphaMap: canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.25, w / 2, w / 2, w / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, { srgb: false }) });
  for (const [x, z, sx, sz] of [[-2.2, -0.6, 1.4, 0.8], [3.1, -1.3, 0.9, 0.6], [-4.8, -3.6, 1.8, 1.0], [1.4, -6.8, 2.2, 1.1], [7.6, -2.8, 1.2, 0.7], [-9.2, -6.6, 2.0, 1.2], [-0.9, 0.9, 0.7, 0.45]]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), pudM); p.rotation.x = -Math.PI / 2; p.rotation.z = r() * 3; p.scale.set(sx, sz, 1); p.position.set(x, 0.003, z); root.add(p);
  }
  const mirror = new Reflector(new THREE.PlaneGeometry(R.puddleR * 2, R.puddleR * 1.5), { textureWidth: 768, textureHeight: 432, clipBias: 0.003, shader: PuddleShader });
  mirror.material.transparent = true; mirror.material.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(R.puddle[0], 0.004, R.puddle[1]); root.add(mirror);
  // a cheap stand-in for the mirror when it is far from camera
  const mirrorLite = new THREE.Mesh(new THREE.PlaneGeometry(R.puddleR * 2, R.puddleR * 1.5), pudM); mirrorLite.rotation.x = -Math.PI / 2; mirrorLite.position.copy(mirror.position);
  root.add(mirrorLite);

  // ---------------------------------------------------------------- the town below and the hills
  const town = new THREE.Group(); root.add(town);
  const GY = -7.5;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), std('#7da55a', 0.95)); ground.rotation.x = -Math.PI / 2; ground.position.y = GY; town.add(ground);
  const leafG = (rad, seed) => {
    const g = new THREE.IcosahedronGeometry(rad, 2), P = g.attributes.position, rr = rng(seed), v = new THREE.Vector3(), off = new Map();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = v.toArray().map(a => a.toFixed(3)).join(); if (!off.has(k)) off.set(k, 0.84 + rr() * 0.28); v.multiplyScalar(off.get(k)); P.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  };
  const treeCols = ['#4f8a3a', '#5f9a44', '#3f7a32', '#6aa24a'];
  for (let i = 0; i < 70; i++) {
    const a = (r() - 0.5) * Math.PI * 1.3, d = 14 + r() * 70, x = Math.sin(a) * d * 1.3, z = Z1 + 6 + Math.cos(a) * d;
    if (z < Z1 + 5) continue;
    const s = 2.2 + r() * 2.2, th = 3 + r() * 4;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, th, 6), std('#6a4a32', 0.9)); trunk.position.set(x, GY + th / 2, z); town.add(trunk);
    const crown = new THREE.Mesh(leafG(s, 300 + i), std(treeCols[i % 4], 0.85, { flatShading: true })); crown.position.set(x, GY + th + s * 0.7, z); crown.scale.y = 0.85; town.add(crown);
  }
  const roofCols = ['#8a4a3a', '#5a6a7a', '#6a5a4a', '#3a4a5a', '#9a6a4a'], wallCols = ['#efe4cf', '#dfe8ef', '#f0dcc0', '#e8d6d0', '#d8e0c8'];
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 120, z = Z1 + 18 + r() * 70, w = 6 + r() * 4, d = 5 + r() * 3, h = 3 + r() * 2.5;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(wallCols[i % 5], 0.9)); body.position.set(x, GY + h / 2, z); body.rotation.y = (r() - 0.5) * 0.3; town.add(body);
    const rs = new THREE.Shape(); rs.moveTo(-d / 2 - 0.4, 0); rs.lineTo(0, 2.2); rs.lineTo(d / 2 + 0.4, 0); rs.closePath();
    const rg = new THREE.ExtrudeGeometry(rs, { depth: w + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.6) / 2); rg.rotateY(Math.PI / 2);
    const rf = new THREE.Mesh(rg, std(roofCols[i % 5], 0.8)); rf.position.set(x, GY + h, z); rf.rotation.y = body.rotation.y; town.add(rf);
  }
  // the steeple of the church down the street
  const ch = new THREE.Group(), white = std('#f4f1ea', 0.8);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3, 12, 3), white); tower.position.y = 6; ch.add(tower);
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3, 2.4), white); belfry.position.y = 13.5; ch.add(belfry);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.7, 7, 4), std('#5a6a7a', 0.6)); spire.position.y = 18.5; spire.rotation.y = Math.PI / 4; ch.add(spire);
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 0.18), std('#d8b45a', 0.4, { metalness: 0.6 })); cv.position.y = 22.7; ch.add(cv);
  const chh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.18), cv.material); chh.position.y = 23.0; ch.add(chh);
  const nave = new THREE.Mesh(new THREE.BoxGeometry(7, 6, 12), white); nave.position.set(0, 3, 7); ch.add(nave);
  ch.position.set(26, GY, Z1 + 46); ch.rotation.y = -0.4; town.add(ch);
  // far hills
  const hillCols = ['#7f9fb0', '#8eaaba', '#9bb5c4'];
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * Math.PI * 1.4, d = 220 + r() * 50;
    const h = new THREE.Mesh(new THREE.SphereGeometry(60 + r() * 40, 24, 12), std(hillCols[i % 3], 1));
    h.scale.set(1.4, 0.22 + r() * 0.12, 1); h.position.set(Math.sin(a) * d, GY - 4, Math.cos(a) * d * 0.9 + 20); town.add(h);
  }

  // ---------------------------------------------------------------- light: a high, clean afternoon sun behind camera-left
  const hemi = new THREE.HemisphereLight('#d6e7ff', '#7c8088', 0.95); root.add(hemi);
  const sun = new THREE.DirectionalLight('#fff2dc', 2.5); sun.position.copy(R.sun).multiplyScalar(30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 70 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  root.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#bcd2ff', 0.55); fill.position.set(-6, 5, 8); root.add(fill);
  const rim = new THREE.DirectionalLight('#ffffff', 0.6); rim.position.set(0, 4, 12); root.add(rim);

  bakeStatic(stat);
  const set = {
    root, obstacles: [[R.hvac[0] - 0.85, 0, R.hvac[1] - 0.6, R.hvac[0] + 0.85, 1.2, R.hvac[1] + 0.6]],
    lights: { hemi, sun, fill, rim }, clouds, town, sky, mirror, mirrorLite, units: [unitA, unitB, unitC],
    state: { t: 0, ripple: 1, mirror: 0 },
    update(t) {
      const s = set.state; s.t = t;
      for (const c of clouds.children) c.position.x = c.userData.x0 + t * 0.35;
      for (const u of set.units) { u.userData.fanA.rotation.y = t * 9; u.userData.fanB.rotation.y = t * 9 + 0.4; }
      mirror.material.uniforms.uTime.value = t;
      mirror.material.uniforms.uAmp.value = s.ripple;
      mirror.visible = s.mirror > 0.5; mirrorLite.visible = !mirror.visible;
    },
  };
  return set;
}
