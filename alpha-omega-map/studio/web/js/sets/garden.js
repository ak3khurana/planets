// The family garden, morning: real sunrise after the storm. The house and its porch with the red front door, a stone
// path down to a white picket fence and the street (where the utility truck pulls away), Eternity's greenhouse (the
// Fruit of the Spirit Garden) with the little PEACE pear tree inside, and a dark hedge along the side of the yard.
import * as THREE from 'three';
import { bakeStatic, canvasTex, glowSprite, rbox, rng, shadowAll, std } from '../kit.js';
import { drakonEyes } from '../props.js';
import { loadFonts } from '../gfx.js';

const D2R = Math.PI / 180;
export const GARDEN = {
  porchY: 0.42, door: [-2.5, -5.0], steps: [-2.5, -3.05],
  gh: { x0: 2.7, x1: 5.7, z0: -4.2, z1: -1.2 }, tree: [4.2, -3.1], pear: [4.06, 1.1, -2.86], tag: [4.42, 1.04, -2.84],
  hedgeX: 7.2, eye: [6.62, 0.6, 0.9],
  sun: new THREE.Vector3(0.55, 0.16, 0.82).normalize(),
};

function skyDome(sun) {
  return new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      sun: { value: sun }, top: { value: new THREE.Color('#5d93d6') }, mid: { value: new THREE.Color('#b9d0ea') },
      hor: { value: new THREE.Color('#ffd2a6') }, warm: { value: new THREE.Color('#ffb27a') },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 sun, top, mid, hor, warm; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float y = clamp(d.y, -0.2, 1.0); float s = max(0.0, dot(d, sun));
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, y)); c = mix(c, top, smoothstep(0.18, 0.75, y));
        c = mix(c, warm, pow(s, 3.0) * (1.0 - smoothstep(0.0, 0.45, y)) * 0.65);
        float cl = sin(d.x * 9.0 + d.z * 3.0) * sin(d.z * 6.0 - d.x * 2.0) * 0.5 + 0.5;
        c = mix(c, mix(vec3(1.0, 0.93, 0.88), warm, pow(s, 2.0)), smoothstep(0.72, 0.95, cl) * smoothstep(0.04, 0.12, y) * smoothstep(0.42, 0.16, y) * 0.4);
        c += vec3(1.0, 0.86, 0.62) * pow(s, 60.0) * 0.7 + vec3(1.0, 0.97, 0.88) * smoothstep(0.9988, 0.9994, s) * 1.6;
        gl_FragColor = vec4(c, 1.0); }`,
  }));
}

function textTex(text, { w = 512, h = 256, bg = '#c89a5a', ink = '#3a2412', font = 'bold 150px Fredoka, sans-serif', grain = true } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (grain) { const r = rng(text.length * 31); g.strokeStyle = 'rgba(90,50,20,0.25)'; for (let i = 0; i < 30; i++) { g.lineWidth = 1 + r() * 3; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 8, w * 0.7, y - 8, w, y + 4); g.stroke(); } }
    g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 8);
  });
}

// a leafy clump: an icosphere with its vertices pushed in and out
function leafy(radius, color, seed, detail = 2) {
  const g = new THREE.IcosahedronGeometry(radius, detail), P = g.attributes.position, r = rng(seed), v = new THREE.Vector3();
  const off = new Map();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const k = v.toArray().map(a => a.toFixed(4)).join();
    if (!off.has(k)) off.set(k, 0.82 + r() * 0.3);
    v.multiplyScalar(off.get(k)); P.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, std(color, 0.85, { flatShading: true }));
}

function tree(x, z, s, seed, colors = ['#4f8a3a', '#5f9a44', '#3f7a32']) {
  const g = new THREE.Group(), r = rng(seed);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 2.6 * s, 8), std('#6a4a32', 0.9)); trunk.position.y = 1.3 * s; g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const c = leafy((0.9 + r() * 0.6) * s, colors[i % colors.length], seed * 7 + i);
    c.position.set((r() - 0.5) * 1.6 * s, (2.6 + r() * 1.3) * s, (r() - 0.5) * 1.6 * s); g.add(c);
  }
  g.position.set(x, 0, z);
  return shadowAll(g, true, false);
}

function house(w, d, h, color, roofColor, seed) {
  const g = new THREE.Group(), r = rng(seed);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, 0.85)); body.position.y = h / 2; g.add(body);
  const run = d / 2 + 0.3, ang = 32 * D2R, rise = Math.tan(ang) * run;
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.12, run / Math.cos(ang)), std(roofColor, 0.8));
    p.position.set(0, h + rise / 2, s * run / 2); p.rotation.x = s * ang; g.add(p);
  }
  const tri = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, Math.tan(ang) * d / 2)]);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), std(color, 0.85, { side: THREE.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.set(s * w / 2, h, 0); g.add(m); }
  for (let i = 0; i < Math.floor(w / 2.2); i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), std('#ffe2b0', 0.4, { emissive: '#ffcf8a', emissiveIntensity: 0.25 + r() * 0.3 }));
    win.position.set(-w / 2 + 1.1 + i * 2.2, h * 0.55, d / 2 + 0.01); g.add(win);
  }
  return shadowAll(g, true, true);
}

export async function buildGarden(stage) {
  if (!document.fonts.check('bold 40px Fredoka')) await loadFonts();
  const root = new THREE.Group(), stat = new THREE.Group(); root.add(stat);
  const scene = stage.scene, r = rng(11), G = GARDEN;
  scene.background = new THREE.Color('#ffd9b4');
  scene.fog = new THREE.Fog('#f4dcc8', 30, 110);
  const sky = skyDome(G.sun); sky.frustumCulled = false; root.add(sky);

  // ---------------------------------------------------------------- the lawn
  const geo = new THREE.PlaneGeometry(160, 160, 120, 120); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), cA = new THREE.Color(), lawn = new THREE.Color('#6fa046'), lawn2 = new THREE.Color('#8db556'), dry = new THREE.Color('#9aa65a');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z * 0.7);
    if (d > 40) P.setY(i, (Math.sin(x * 0.05) + Math.cos(z * 0.04)) * 3 * Math.min(1, (d - 40) / 20));
    const n = Math.sin(x * 1.3) * Math.sin(z * 1.1) * 0.5 + 0.5;
    cA.copy(lawn).lerp(lawn2, n * 0.6).lerp(dry, Math.min(1, Math.max(0, (d - 30) / 40)) * 0.6);
    col[i * 3] = cA.r; col[i * 3 + 1] = cA.g; col[i * 3 + 2] = cA.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); ground.receiveShadow = true; root.add(ground);
  // grass tufts, kept off the path, the porch, the greenhouse floor and the street
  const blades = [], bcol = [], lo = new THREE.Color('#3f6a24'), hi = new THREE.Color('#a8c860');
  for (let b = 0; b < 5; b++) {
    const a = b / 5 * Math.PI * 2 + 0.3, lean = 0.3 + (b % 3) * 0.1, h = 0.12 + (b % 2) * 0.06, w = 0.02;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < 3; k++) {
      const u0 = k / 3, u1 = (k + 1) / 3;
      const Q = (u, side) => { const ww = w * (1 - u) * side, o = lean * u * u * h; return [ca * o - sa * ww, h * u, sa * o + ca * ww]; };
      const q = [Q(u0, -1), Q(u0, 1), Q(u1, 1), Q(u1, -1)];
      for (const i of [0, 1, 2, 0, 2, 3]) { blades.push(...q[i]); const c = lo.clone().lerp(hi, i < 2 ? u0 : u1); bcol.push(c.r, c.g, c.b); }
    }
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(bcol, 3)); bg.computeVertexNormals();
  const NT = 1800, tufts = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), NT);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), tc = new THREE.Color();
  const free = (x, z) => !(Math.abs(x - G.steps[0]) < 0.6 && z > -3.2 && z < 7.4) && !(z < -3.3 && x > -4.6 && x < -0.5) && !(x > G.gh.x0 - 0.1 && x < G.gh.x1 + 0.1 && z > G.gh.z0 - 0.1 && z < G.gh.z1 + 0.1) && z < 7.3 && x < 6.6;
  for (let i = 0, n = 0; i < NT && n < 20000; n++) {
    const x = (r() - 0.5) * 22, z = -5 + r() * 12.4;
    if (!free(x, z)) continue;
    p3.set(x, 0, z); q.setFromEuler(new THREE.Euler(0, r() * 6, 0)); s3.setScalar(0.8 + r() * 0.9);
    tufts.setMatrixAt(i, m4.compose(p3, q, s3)); tufts.setColorAt(i, tc.setHSL(0.24 + r() * 0.06, 0.45, 0.45 + r() * 0.2)); i++;
  }
  tufts.receiveShadow = true; root.add(tufts);

  // ---------------------------------------------------------------- the house, porch and red door
  const H = { x0: -7.5, x1: 2.0, z0: -11, z1: -5.0, h: 3.4, base: 0.45 };
  const hw = H.x1 - H.x0, hd = H.z1 - H.z0, hcx = (H.x0 + H.x1) / 2, hcz = (H.z0 + H.z1) / 2;
  const siding = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#efe4cf'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(120,100,70,0.22)'; g.fillRect(0, y + 28, w, 4); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y, w, 3); }
  }, { repeat: [hw / 2, H.h / 2] });
  const body = new THREE.Mesh(new THREE.BoxGeometry(hw, H.h, hd), new THREE.MeshStandardMaterial({ map: siding, roughness: 0.85 }));
  body.position.set(hcx, H.base + H.h / 2, hcz); stat.add(body);
  const found = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.08, H.base, hd + 0.08), std('#a39a90', 0.95)); found.position.set(hcx, H.base / 2, hcz); stat.add(found);
  const run = hd / 2 + 0.45, ang = 30 * D2R, rise = Math.tan(ang) * run, roofY = H.base + H.h;
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.7, 0.16, run / Math.cos(ang)), std('#5a4a4e', 0.8));
    p.position.set(hcx, roofY + rise / 2 - 0.1, hcz + s * run / 2); p.rotation.x = s * ang; stat.add(p);
  }
  const gable = new THREE.Shape([new THREE.Vector2(-hd / 2, 0), new THREE.Vector2(hd / 2, 0), new THREE.Vector2(0, Math.tan(ang) * hd / 2)]);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(gable), new THREE.MeshStandardMaterial({ map: siding, roughness: 0.85, side: THREE.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.set(s > 0 ? H.x1 : H.x0, roofY, hcz); stat.add(m); }
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.7), std('#9a5a44', 0.9)); chim.position.set(H.x0 + 1.6, roofY + 1.6, hcz - 0.8); stat.add(chim);
  // windows: white frames, shutters, warm light inside (the power is back on)
  const glassM = std('#ffe6bf', 0.3, { emissive: '#ffcf8a', emissiveIntensity: 0.45 }), frameM = std('#fbf8f2', 0.6), shutM = std('#3e6a72', 0.7);
  const windowAt = (x, y, w = 1.1, h = 1.35) => {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM); gl.position.set(x, y, H.z1 + 0.012); stat.add(gl);
    for (const [fx, fy, fw, fh] of [[0, h / 2, w + 0.14, 0.08], [0, -h / 2, w + 0.2, 0.1], [-w / 2, 0, 0.08, h], [w / 2, 0, 0.08, h], [0, 0, 0.04, h], [0, 0, w, 0.04]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.06), frameM); f.position.set(x + fx, y + fy, H.z1 + 0.03); stat.add(f);
    }
    for (const s of [-1, 1]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.42, h + 0.1, 0.04), shutM); sh.position.set(x + s * (w / 2 + 0.3), y, H.z1 + 0.03); stat.add(sh); }
  };
  windowAt(-5.6, 1.95); windowAt(-4.1, 1.95); windowAt(-0.9, 1.95); windowAt(0.8, 1.95);
  for (const x of [-5.6, -2.5, 0.0]) windowAt(x, 3.15 + 0.2, 0.9, 0.75);
  // porch deck, steps, posts, rail and roof
  const deckM = std('#9a7656', 0.85), trimM = std('#fbf8f2', 0.6);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.0, G.porchY, 1.75), deckM); deck.position.set(-2.5, G.porchY / 2, -4.12); stat.add(deck);
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.4, G.porchY * (3 - i) / 3, 0.3), deckM); st.position.set(-2.5, G.porchY * (3 - i) / 6, -3.1 + i * 0.3 - 0.15); stat.add(st); }
  for (const x of [-4.4, -3.3, -1.7, -0.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.55, 0.12), trimM); p.position.set(x, G.porchY + 1.27, -3.35); stat.add(p); }
  for (const [x0, x1] of [[-4.4, -3.3], [-1.7, -0.6]]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.06, 0.08), trimM); rail.position.set((x0 + x1) / 2, G.porchY + 0.85, -3.35); stat.add(rail);
    for (let x = x0 + 0.12; x < x1; x += 0.14) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.04), trimM); b.position.set(x, G.porchY + 0.42, -3.35); stat.add(b); }
  }
  const proof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 2.0), std('#5a4a4e', 0.8)); proof.position.set(-2.5, G.porchY + 2.62, -4.05); proof.rotation.x = 8 * D2R; stat.add(proof);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.06), trimM); fascia.position.set(-2.5, G.porchY + 2.5, -3.06); stat.add(fascia);
  // the red front door, hinged on its left
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.25, 0.08), trimM); doorFrame.position.set(G.door[0], G.porchY + 1.1, H.z1 + 0.02); stat.add(doorFrame);
  const doorDark = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.1), std('#5a3a2a', 0.9, { emissive: '#ffcf8a', emissiveIntensity: 0.12 })); doorDark.position.set(G.door[0], G.porchY + 1.05, H.z1 + 0.065); stat.add(doorDark);
  const door = new THREE.Group(); door.position.set(G.door[0] - 0.49, G.porchY, H.z1 + 0.09);
  const slab = rbox(0.98, 2.08, 0.06, 0.015, std('#a8322a', 0.5)); slab.position.set(0.49, 1.04, 0); door.add(slab);
  for (const [py, ph] of [[0.55, 0.7], [1.5, 0.7]]) for (const px of [0.27, 0.71]) { const pn = rbox(0.32, ph, 0.03, 0.01, std('#952a24', 0.5)); pn.position.set(px, py, 0.03); door.add(pn); }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshStandardMaterial({ color: '#d4ac4c', metalness: 0.9, roughness: 0.3 })); knob.position.set(0.86, 1.0, 0.06); door.add(knob);
  shadowAll(door); root.add(door);
  // flower beds along the front of the house
  const FC = ['#ff8fb0', '#ffd34a', '#ffffff', '#c78cff', '#ff6a4a'];
  for (let x = -7.2; x < 1.8; x += 0.38) {
    if (x > -4.6 && x < -0.4) continue;
    const b = leafy(0.26 + r() * 0.1, r() < 0.5 ? '#4f8a3a' : '#5f9a44', 400 + Math.floor(x * 10), 1); b.position.set(x, 0.2, -4.7 + r() * 0.15); stat.add(b);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), std(FC[Math.floor(r() * FC.length)], 0.6, { emissive: '#ffffff', emissiveIntensity: 0.06 })); f.position.set(x + (r() - 0.5) * 0.4, 0.3 + r() * 0.16, -4.6 + r() * 0.3); stat.add(f); }
  }
  // stone path from the steps to the gate
  const stoneM = std('#bdb3a2', 0.95);
  for (let z = -2.7; z < 7.2; z += 0.58) { const s = rbox(0.62 + r() * 0.15, 0.05, 0.42 + r() * 0.08, 0.04, stoneM); s.position.set(G.steps[0] + (r() - 0.5) * 0.12, 0.02, z); s.rotation.y = (r() - 0.5) * 0.25; stat.add(s); }

  // ---------------------------------------------------------------- picket fence, sidewalk, street
  const picket = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.9, 0.03), trimM, 140); let pi = 0;
  for (let x = -11; x < 11; x += 0.16) { if (x > -3.2 && x < -1.8) continue; picket.setMatrixAt(pi++, m4.compose(p3.set(x, 0.45, 7.3), q.identity(), s3.setScalar(1))); if (pi >= 140) break; }
  picket.count = pi; picket.castShadow = true; root.add(picket);
  for (const y of [0.25, 0.7]) for (const [x0, x1] of [[-11, -3.2], [-1.8, 11]]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.06, 0.04), trimM); rl.position.set((x0 + x1) / 2, y, 7.27); stat.add(rl); }
  const gate = new THREE.Group(); gate.position.set(-3.2, 0, 7.3);
  for (let x = 0.1; x < 1.4; x += 0.16) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.85, 0.03), trimM); p.position.set(x, 0.45, 0); gate.add(p); }
  gate.rotation.y = -70 * D2R; stat.add(gate);
  const mailbox = new THREE.Group(); const mb = rbox(0.22, 0.24, 0.48, 0.1, std('#2a4a6a', 0.5)); mb.position.y = 1.1; mailbox.add(mb);
  const mp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), std('#7a5a3a', 0.8)); mp.position.y = 0.5; mailbox.add(mp); mailbox.position.set(-1.25, 0, 7.6); stat.add(mailbox);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(80, 0.06, 1.5), std('#c9c2b6', 0.95)); walk.position.set(0, 0.03, 8.35); stat.add(walk);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(80, 0.14, 0.18), std('#b0aaa0', 0.9)); curb.position.set(0, 0.07, 9.15); stat.add(curb);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 6.6), std('#55565c', 0.92)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 12.55); road.receiveShadow = true; root.add(road);
  const dashM = std('#f2d36a', 0.7);
  for (let x = -39; x < 40; x += 3) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.12), dashM); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.016, 12.55); stat.add(d); }
  const walk2 = walk.clone(); walk2.position.z = 16.6; stat.add(walk2);
  // the neighbours' houses across the street, and trees
  const NB = [[-12, 23, '#d9b8a0', '#6a4a44'], [-3, 22.5, '#b8cfe0', '#4a4a5a'], [6.5, 23, '#e9dfa8', '#6a5a44'], [15, 22.5, '#c8d8b8', '#4a5a4a']];
  NB.forEach(([x, z, c, rc], i) => { const hs = house(7, 6, 3.2, c, rc, 50 + i); hs.position.set(x, 0, z); hs.rotation.y = Math.PI; stat.add(hs); });
  for (const [x, z, s, sd] of [[-9.5, -1.5, 1.25, 3], [10, -7, 1.4, 5], [-14, 6, 1.1, 7], [-5, 19, 0.9, 9], [11, 19.5, 1.0, 13], [1.5, 19.2, 0.8, 17], [-17, -6, 1.5, 19], [16, 2, 1.2, 21]]) stat.add(tree(x, z, s, sd));

  // ---------------------------------------------------------------- the greenhouse: the Fruit of the Spirit Garden
  const gh = G.gh, gw = gh.x1 - gh.x0, gd = gh.z1 - gh.z0, gcx = (gh.x0 + gh.x1) / 2, gcz = (gh.z0 + gh.z1) / 2, wallH = 2.0, ridge = 2.75;
  const ghFrame = new THREE.Group(), barM = std('#f4f4f0', 0.5);
  const bar = (a, b, th = 0.045) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const m = new THREE.Mesh(new THREE.BoxGeometry(th, L, th), barM); m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); ghFrame.add(m);
  };
  const xs = [0, 0.25, 0.5, 0.75, 1].map(u => gh.x0 + u * gw), zs = [0, 1 / 3, 2 / 3, 1].map(u => gh.z0 + u * gd);
  for (const z of zs) {
    bar([gh.x0, 0, z], [gh.x0, wallH, z]); bar([gh.x1, 0, z], [gh.x1, wallH, z]);
    bar([gh.x0, wallH, z], [gcx, ridge, z]); bar([gh.x1, wallH, z], [gcx, ridge, z]);
  }
  for (const x of xs) { bar([x, 0, gh.z0], [x, wallH, gh.z0]); if (x < gcx - 0.6 || x > gcx + 0.6) bar([x, 0, gh.z1], [x, wallH, gh.z1]); }
  for (const y of [0.05, 0.9, wallH]) {
    bar([gh.x0, y, gh.z0], [gh.x0, y, gh.z1]); bar([gh.x1, y, gh.z0], [gh.x1, y, gh.z1]); bar([gh.x0, y, gh.z0], [gh.x1, y, gh.z0]);
    bar([gh.x0, y, gh.z1], [gcx - 0.6, y, gh.z1]); bar([gcx + 0.6, y, gh.z1], [gh.x1, y, gh.z1]);
  }
  bar([gcx - 0.6, 0, gh.z1], [gcx - 0.6, wallH, gh.z1]); bar([gcx + 0.6, 0, gh.z1], [gcx + 0.6, wallH, gh.z1]); bar([gcx - 0.6, wallH, gh.z1], [gcx + 0.6, wallH, gh.z1]);
  bar([gcx, ridge, gh.z0], [gcx, ridge, gh.z1]);
  shadowAll(ghFrame, true, false); stat.add(ghFrame);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#e6f4ff', transparent: true, opacity: 0.12, roughness: 0.08, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  const pane = (w, h, pos, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat); m.position.set(...pos); m.rotation.set(rx, ry, 0); root.add(m); };
  pane(gw, wallH, [gcx, wallH / 2, gh.z0]); pane(gd, wallH, [gh.x0, wallH / 2, gcz], Math.PI / 2); pane(gd, wallH, [gh.x1, wallH / 2, gcz], Math.PI / 2);
  pane(gw / 2 - 0.6, wallH, [gh.x0 + (gw / 2 - 0.6) / 2, wallH / 2, gh.z1]); pane(gw / 2 - 0.6, wallH, [gh.x1 - (gw / 2 - 0.6) / 2, wallH / 2, gh.z1]);
  const slope = Math.hypot(gw / 2, ridge - wallH), sa = Math.atan2(ridge - wallH, gw / 2);
  for (const k of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(slope, gd), glassMat); m.rotation.x = -Math.PI / 2; m.position.set(gcx + k * gw / 4, (wallH + ridge) / 2, gcz); m.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -k * sa); root.add(m); }
  for (const s of [-1, 1]) { const tri = new THREE.Shape([new THREE.Vector2(-gw / 2, 0), new THREE.Vector2(gw / 2, 0), new THREE.Vector2(0, ridge - wallH)]); const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), glassMat); m.position.set(gcx, wallH, s > 0 ? gh.z1 : gh.z0); root.add(m); }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.04, gd), std('#b89e82', 0.95)); floor.position.set(gcx, 0.02, gcz); stat.add(floor);
  // raised beds along the side walls, with hand-painted stakes
  const bedM = std('#8a5e3a', 0.85), soilM = std('#4a3424', 1);
  const STAKES = [['LOVE', gh.x0 + 0.35, gh.z1 - 0.6], ['JOY', gh.x0 + 0.35, gh.z0 + 0.9], ['PATIENCE', gh.x1 - 0.35, gh.z1 - 0.6], ['KINDNESS', gh.x1 - 0.35, gh.z0 + 0.9]];
  for (const s of [-1, 1]) {
    const bx = s < 0 ? gh.x0 + 0.33 : gh.x1 - 0.33;
    const bed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, gd - 0.4), bedM); bed.position.set(bx, 0.225, gcz); stat.add(bed);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.02, gd - 0.48), soilM); soil.position.set(bx, 0.45, gcz); stat.add(soil);
    for (let z = gh.z0 + 0.45; z < gh.z1 - 0.3; z += 0.32) { const p = leafy(0.11 + r() * 0.06, r() < 0.5 ? '#5f9a44' : '#78b050', 900 + Math.floor(z * 50) + s, 1); p.position.set(bx + (r() - 0.5) * 0.15, 0.52, z); stat.add(p); }
  }
  for (const [txt, x, z] of STAKES) {
    const st = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.4, 0.015), std('#a07a50', 0.8)); stick.position.y = 0.2; st.add(stick);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.08), new THREE.MeshStandardMaterial({ map: textTex(txt, { font: `bold ${txt.length > 5 ? 74 : 120}px Fredoka, sans-serif`, bg: '#e8d2a6' }), roughness: 0.8 }));
    plate.position.set(0, 0.38, 0.01); st.add(plate);
    st.position.set(x, 0.44, z); st.rotation.y = x < gcx ? 0.5 : -0.5; stat.add(st);
  }
  // the little pear tree in its pot
  const tree0 = new THREE.Group(); tree0.position.set(G.tree[0], 0, G.tree[1]);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 20), std('#c0603a', 0.8)); pot.position.y = 0.21; tree0.add(pot);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 24), std('#b05530', 0.8)); potRim.rotation.x = Math.PI / 2; potRim.position.y = 0.42; tree0.add(potRim);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(0.23, 20), soilM); dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.4; tree0.add(dirt);
  const bark = std('#6a4a32', 0.9);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.8, 8), bark); trunk.position.y = 0.8; tree0.add(trunk);
  for (const [rx, rz, l] of [[0.5, 0.3, 0.42], [-0.4, -0.5, 0.38], [0.2, -0.6, 0.35], [-0.5, 0.4, 0.4]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, l, 6), bark); b.position.y = 1.08; b.rotation.set(rx, 0, rz); b.translateY(l / 2); tree0.add(b);
  }
  const canopy = [[0, 1.42, 0, 0.3], [0.22, 1.32, 0.05, 0.22], [-0.22, 1.34, -0.03, 0.23], [0.05, 1.3, 0.2, 0.2], [-0.05, 1.33, -0.2, 0.21], [0.1, 1.58, -0.05, 0.2]];
  canopy.forEach(([x, y, z, rad], i) => { const c = leafy(rad, ['#5a9a40', '#4a8a36', '#68a84a'][i % 3], 300 + i); c.position.set(x, y, z); tree0.add(c); });
  const pearGeo = new THREE.LatheGeometry([[0, -0.05], [0.028, -0.046], [0.04, -0.03], [0.038, -0.005], [0.024, 0.018], [0.018, 0.035], [0.01, 0.048], [0, 0.052]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
  for (const [x, y, z] of [[0.24, 1.16, 0.1], [-0.2, 1.18, 0.16], [0.08, 1.2, -0.25]]) { const p = new THREE.Mesh(pearGeo, std('#a8c050', 0.55)); p.position.set(x, y, z); tree0.add(p); }
  shadowAll(tree0, true, true); root.add(tree0);
  const pearM = new THREE.MeshStandardMaterial({ color: '#ffcf4a', roughness: 0.35, emissive: new THREE.Color('#ffb020'), emissiveIntensity: 0.6 });
  const pear = new THREE.Mesh(pearGeo, pearM); pear.scale.setScalar(1.25); pear.position.set(...G.pear); pear.castShadow = true; root.add(pear);
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 4), bark); stalk.position.set(G.pear[0], G.pear[1] + 0.09, G.pear[2]); root.add(stalk);
  const pearGlow = glowSprite('#ffd36a', 0.32, 0.3); pearGlow.position.set(...G.pear); root.add(pearGlow);
  const pearLight = new THREE.PointLight('#ffc860', 0.6, 2.2, 2); pearLight.position.set(G.pear[0], G.pear[1], G.pear[2] + 0.12); root.add(pearLight);
  // the PEACE tag, hand-painted, hanging from a branch on a string
  const tag = new THREE.Group(); tag.position.set(...G.tag);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.14, 4), std('#efe6d0', 0.9)); string.position.y = 0.07; tag.add(string);
  const tagM = new THREE.MeshStandardMaterial({ map: textTex('PEACE', { w: 512, h: 220, bg: '#e9d2a0', ink: '#2f5a8a', font: 'bold 140px Fredoka, sans-serif' }), roughness: 0.8, side: THREE.DoubleSide });
  const plaque = rbox(0.17, 0.075, 0.008, 0.01, std('#e9d2a0', 0.8)); tag.add(plaque);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.165, 0.071), tagM); face.position.z = 0.005; tag.add(face);
  tag.rotation.y = -0.15; root.add(tag);

  // ---------------------------------------------------------------- the hedge, and what hides in it
  const hedge = new THREE.Group(), hx = G.hedgeX;
  const core = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.25, 13), std('#2e4a22', 0.95)); core.position.set(hx + 0.05, 0.62, 0.5); hedge.add(core);
  const clumpGeo = new THREE.IcosahedronGeometry(0.26, 1), clumps = new THREE.InstancedMesh(clumpGeo, std('#ffffff', 0.9, { flatShading: true }), 520);
  let ci = 0;
  for (let z = -6; z < 7; z += 0.2) for (let y = 0.1; y < 1.35; y += 0.24) for (const side of [-1, 1]) {
    if (ci >= 520) break;
    if (side < 0 && Math.hypot(y - G.eye[1], z - G.eye[2]) < 0.42) continue;
    p3.set(hx + side * (0.45 + r() * 0.08), y + (r() - 0.5) * 0.08, z + (r() - 0.5) * 0.1);
    s3.setScalar(0.8 + r() * 0.5); q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0));
    clumps.setMatrixAt(ci, m4.compose(p3, q, s3)); clumps.setColorAt(ci, tc.setHSL(0.27 + r() * 0.05, 0.42, 0.2 + r() * 0.13)); ci++;
  }
  clumps.count = ci; clumps.castShadow = true; clumps.receiveShadow = true; hedge.add(clumps);
  for (let z = -6; z < 7; z += 0.55) { const t = leafy(0.32, '#3a5e2a', 700 + Math.floor(z * 10), 1); t.position.set(hx + (r() - 0.5) * 0.4, 1.3 + r() * 0.08, z); hedge.add(t); }
  root.add(hedge);
  // a pocket of shade in the leaves, where the eye opens
  const hollow = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), new THREE.MeshBasicMaterial({ color: '#16220f' })); hollow.position.set(G.eye[0] - 0.01, G.eye[1], G.eye[2]); hollow.rotation.y = -Math.PI / 2; hollow.scale.set(1, 0.75, 1); root.add(hollow);
  const eye = drakonEyes({ spacing: 0, size: 0.2 }); eye.position.set(G.eye[0] - 0.04, G.eye[1], G.eye[2]); eye.rotation.y = -Math.PI / 2; root.add(eye);
  eye.userData.update(0, { open: 0 });

  // ---------------------------------------------------------------- the utility truck (pulls away down the street)
  const truck = new THREE.Group();
  const white = std('#f2f0ea', 0.45), orange = std('#f08a2a', 0.5), dark = std('#2a2a2e', 0.7), glassT = std('#2a3a4a', 0.15, { metalness: 0.4 });
  const cab = rbox(1.7, 1.55, 2.0, 0.12, white); cab.position.set(2.3, 1.25, 0); truck.add(cab);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.65), glassT); ws.position.set(3.16, 1.6, 0); ws.rotation.y = Math.PI / 2; truck.add(ws);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), glassT); sw.position.set(2.4, 1.6, s * 1.01); if (s < 0) sw.rotation.y = Math.PI; truck.add(sw); }
  const bed = rbox(3.6, 1.2, 2.1, 0.06, white); bed.position.set(-0.5, 1.1, 0); truck.add(bed);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.16, 2.14), orange); stripe.position.set(0.35, 0.82, 0); truck.add(stripe);
  const boomBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.35, 12), white); boomBase.position.set(-1.6, 1.85, 0); truck.add(boomBase);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 0.16), white); boom.position.set(0.0, 2.15, 0); boom.rotation.z = -0.1; truck.add(boom);
  const bucket = rbox(0.6, 0.7, 0.6, 0.05, orange); bucket.position.set(1.75, 2.15, 0); truck.add(bucket);
  const lightbar = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.1, 1.2), std('#ffb020', 0.4, { emissive: '#ffa020', emissiveIntensity: 1.2 })); lightbar.position.set(2.3, 2.08, 0); truck.add(lightbar);
  for (const x of [2.3, -1.2, -1.9]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18), dark); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, s * 0.92); truck.add(w); }
  shadowAll(truck); truck.position.set(1.5, 0, 11.4); root.add(truck);

  // ---------------------------------------------------------------- light: a low warm sun over the street
  const hemi = new THREE.HemisphereLight('#cfe0f5', '#6f8a4a', 0.95); root.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd7a8', 2.6); sun.position.copy(G.sun).multiplyScalar(24); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  root.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#b8c8ff', 0.45); fill.position.set(-8, 6, -4); root.add(fill);

  bakeStatic(stat);
  const set = {
    root, obstacles: [], lights: { hemi, sun, fill }, door, truck, eye, pear, pearGlow, pearLight, pearM, tag, gate,
    state: { t: 0, truckX: 1.5, door: 0, eye: 0, eyeLook: 0, pear: 0.6 },
    update(t) {
      const s = set.state; s.t = t;
      truck.position.x = s.truckX;
      door.rotation.y = s.door * 100 * D2R;
      eye.userData.update(t, { open: s.eye, look: s.eyeLook, slit: 0.15, glow: 1 });
      const p = s.pear * (0.92 + 0.08 * Math.sin(t * 2.3));
      pearM.emissiveIntensity = 0.22 + 0.4 * p; pearGlow.material.opacity = 0.12 + 0.26 * p; pearLight.intensity = 0.2 + 0.45 * p;
      tag.rotation.z = Math.sin(t * 0.9) * 0.06;
    },
  };
  return set;
}
