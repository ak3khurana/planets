// The family living room on a stormy night: big window onto the city, Eternity's workbench,
// couch, bookshelves, Grandpa's cedar chest, Truth's bed, and the Sunrise Lamp.
import * as THREE from 'three';
import { bakeStatic, canvasTex, glowSprite, lerp, rbox, rng, rugTex, shadowAll, smooth, std, wallpaper, woodFloor } from '../kit.js';

export const ROOM = { x0: -3.6, x1: 3.6, z0: -2.6, z1: 3.2, h: 2.7, win: { x0: -2.5, x1: 0.15, y0: 0.72, y1: 2.38 } };
export const SPOTS = {
  bench: new THREE.Vector3(1.45, 0, -1.95), benchTop: 0.88, lamp: new THREE.Vector3(1.15, 0.88, -1.9),
  eternity: new THREE.Vector3(1.35, 0, -1.25), grace: new THREE.Vector3(2.45, 0, -1.55), dad: new THREE.Vector3(-2.55, 0, 0.25),
  mom: new THREE.Vector3(-3.25, 0, -1.25), blessing: new THREE.Vector3(-0.55, 0, -0.35), truth: new THREE.Vector3(0.45, 0, -0.25),
  chest: new THREE.Vector3(-1.15, 0, -2.18), couch: new THREE.Vector3(-2.75, 0, 0.25),
};

function bookshelf(w, h) {
  const g = new THREE.Group();
  const wood = std('#6b4428', 0.6);
  const back = rbox(w, h, 0.04, 0.01, std('#4e301c', 0.8)); back.position.set(0, h / 2, -0.15); g.add(back);
  for (const sx of [-1, 1]) { const s = rbox(0.05, h, 0.34, 0.01, wood); s.position.set(sx * (w / 2 - 0.025), h / 2, 0); g.add(s); }
  const r = rng(21);
  const colors = ['#8c2f39', '#2a6f97', '#e8c56a', '#3c6e47', '#b5651d', '#5b3a7a', '#d9a42b', '#1d3354', '#c0161d', '#e3d5b8'];
  const shelves = 5;
  for (let i = 0; i <= shelves; i++) {
    const y = 0.04 + i * (h - 0.08) / shelves;
    const sh = rbox(w - 0.06, 0.035, 0.32, 0.008, wood); sh.position.set(0, y, 0); g.add(sh);
    if (i === shelves) break;
    let x = -w / 2 + 0.08;
    while (x < w / 2 - 0.14) {
      const bw = 0.025 + r() * 0.035, bh = 0.18 + r() * 0.12;
      if (r() < 0.08) { x += 0.06; continue; }
      const b = rbox(bw, bh, 0.2 + r() * 0.06, 0.004, std(colors[Math.floor(r() * colors.length)], 0.65), 1);
      b.position.set(x + bw / 2, y + 0.018 + bh / 2, 0.02);
      b.rotation.z = r() < 0.07 ? 0.15 : 0;
      g.add(b); x += bw + 0.003;
    }
  }
  return shadowAll(g);
}

function couch() {
  const g = new THREE.Group();
  const fab = new THREE.MeshPhysicalMaterial({ color: '#4f7a6a', roughness: 0.9, sheen: 0.8, sheenColor: new THREE.Color('#bfe6d6') });
  const base = rbox(2.1, 0.42, 0.95, 0.1, fab); base.position.set(0, 0.27, 0); g.add(base);
  const back = rbox(2.1, 0.55, 0.26, 0.12, fab); back.position.set(0, 0.68, -0.36); back.rotation.x = -0.12; g.add(back);
  for (const sx of [-1, 1]) { const arm = rbox(0.26, 0.5, 0.95, 0.12, fab); arm.position.set(sx * 1.0, 0.45, 0); g.add(arm); }
  for (const sx of [-0.45, 0.45]) { const c = rbox(0.86, 0.16, 0.7, 0.07, fab); c.position.set(sx, 0.53, 0.06); g.add(c); }
  const pillow = rbox(0.42, 0.38, 0.14, 0.07, new THREE.MeshPhysicalMaterial({ color: '#e8c56a', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#fff2c0') }));
  pillow.position.set(-0.68, 0.76, -0.18); pillow.rotation.set(-0.25, 0.3, 0.15); g.add(pillow);
  const legM = std('#3a2414', 0.5);
  for (const sx of [-0.95, 0.95]) for (const sz of [-0.38, 0.38]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.08, 10), legM); l.position.set(sx, 0.04, sz); g.add(l);
  }
  return shadowAll(g);
}

function workbench() {
  const g = new THREE.Group();
  const top = rbox(1.75, 0.07, 0.7, 0.02, std('#a8743f', 0.55)); top.position.set(0, 0.845, 0); g.add(top);
  const leg = std('#4a4f57', 0.5, { metalness: 0.5 });
  for (const sx of [-0.82, 0.82]) for (const sz of [-0.3, 0.3]) {
    const l = rbox(0.05, 0.82, 0.05, 0.01, leg); l.position.set(sx, 0.41, sz); g.add(l);
  }
  const shelf = rbox(1.65, 0.03, 0.6, 0.01, std('#8a5a30', 0.6)); shelf.position.set(0, 0.22, 0); g.add(shelf);
  const r = rng(3);
  for (let i = 0; i < 5; i++) {
    const b = rbox(0.28, 0.16, 0.3, 0.02, std(['#c0392b', '#2a6f97', '#e8c56a', '#3c6e47', '#888'][i], 0.5));
    b.position.set(-0.65 + i * 0.32, 0.32, (r() - 0.5) * 0.1); g.add(b);
  }
  // pegboard with tools
  const pb = rbox(1.55, 0.95, 0.025, 0.01, std('#c9a77c', 0.8)); pb.position.set(0, 1.55, -0.33); g.add(pb);
  const dots = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshStandardMaterial({
    map: canvasTex(512, 320, (c, w, h) => { c.fillStyle = '#c9a77c'; c.fillRect(0, 0, w, h); c.fillStyle = '#6b5236'; for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } }),
    roughness: 0.85 }));
  dots.position.set(0, 1.55, -0.316); g.add(dots);
  const toolM = [std('#c0392b', 0.4), std('#2b2b2b', 0.4), std('#e8c56a', 0.4), std('#9aa3ad', 0.3, { metalness: 0.8 })];
  for (let i = 0; i < 9; i++) {
    const x = -0.62 + i * 0.155;
    const handle = rbox(0.035, 0.13, 0.03, 0.012, toolM[i % 3]); handle.position.set(x, 1.62 + (i % 2) * 0.22, -0.29);
    const shaft = rbox(0.012, 0.16, 0.012, 0.005, toolM[3]); shaft.position.set(x, 1.47 + (i % 2) * 0.22, -0.29);
    g.add(handle, shaft);
  }
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 30), std('#2a6f97', 0.5)); coil.position.set(0.55, 1.25, -0.29); g.add(coil);
  // desk lamp with a warm cone
  const arm = rbox(0.03, 0.5, 0.03, 0.01, std('#2b2b2b', 0.4)); arm.position.set(0.72, 1.12, -0.2); arm.rotation.z = 0.3; g.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 20, 1, true), std('#C8642B', 0.5, { side: THREE.DoubleSide }));
  shade.position.set(0.62, 1.35, -0.12); shade.rotation.z = 0.5; g.add(shade);
  return shadowAll(g);
}

function cedarChest() {
  const g = new THREE.Group();
  const wood = new THREE.MeshPhysicalMaterial({ color: '#8b4a2b', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3,
    map: canvasTex(512, 256, (c, w, h) => { const r = rng(17); c.fillStyle = '#9a5634'; c.fillRect(0, 0, w, h); c.globalAlpha = 0.25; for (let i = 0; i < 60; i++) { c.strokeStyle = r() < 0.5 ? '#5a2a14' : '#c98a5a'; c.lineWidth = 1 + r() * 3; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 30, w * 0.7, y + (r() - 0.5) * 30, w, y); c.stroke(); } }) });
  wood.color.set('#ffffff');
  const body = rbox(1.0, 0.42, 0.48, 0.03, wood); body.position.y = 0.23; g.add(body);
  const lid = rbox(1.04, 0.1, 0.52, 0.04, wood); lid.position.y = 0.48; g.add(lid);
  const brass = new THREE.MeshStandardMaterial({ color: '#c9a24b', roughness: 0.3, metalness: 0.9 });
  for (const sx of [-0.5, 0.5]) for (const sy of [0.06, 0.49]) {
    const c = rbox(0.09, 0.09, 0.53, 0.015, brass); c.position.set(sx * 0.96, sy, 0); g.add(c);
  }
  const lock = rbox(0.1, 0.12, 0.03, 0.01, brass); lock.position.set(0, 0.39, 0.245); g.add(lock);
  // light leaking from the seams when the Map glows
  const seam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.012, 0.5), new THREE.MeshBasicMaterial({ color: '#ffd47a', transparent: true, opacity: 0 }));
  seam.position.y = 0.435; g.add(seam);
  g.userData.seam = seam; g.userData.lid = lid;
  return shadowAll(g);
}

function dogBed() {
  const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color: '#c0392b', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#ffb0a0') });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.09, 14, 36), m); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.09; g.add(ring);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 32), std('#e3d5b8', 0.95)); pad.position.y = 0.04; g.add(pad);
  return shadowAll(g);
}

function floorLamp(withLight = true) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 10), std('#2b2b2b', 0.4, { metalness: 0.6 })); pole.position.y = 0.75; g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24), std('#2b2b2b', 0.4, { metalness: 0.6 })); base.position.y = 0.02; g.add(base);
  const shadeM = new THREE.MeshStandardMaterial({ color: '#f3e3bd', emissive: '#ffcf7a', emissiveIntensity: 0.75, roughness: 0.9, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 28, 1, true), shadeM); shade.position.y = 1.55; g.add(shade);
  const light = new THREE.PointLight('#ffb867', withLight ? 16 : 0, 9, 1.6); light.position.y = 1.5; if (withLight) g.add(light);
  const glow = glowSprite('#ffcf7a', 0.7, 0.2); glow.position.y = 1.55; g.add(glow);
  g.userData = { shadeM, light, glow };
  return g;
}

// ---------------------------------------------------------------- the city outside
function city() {
  const g = new THREE.Group();
  const r = rng(77);
  const buildings = [];
  const winTex = (seed) => canvasTex(128, 256, (c, w, h) => {
    const rr = rng(seed);
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    for (let y = 8; y < h - 8; y += 22) for (let x = 8; x < w - 8; x += 20) {
      if (rr() < 0.45) { const warm = rr(); c.fillStyle = warm < 0.7 ? '#ffd48a' : warm < 0.9 ? '#fff1c8' : '#9fd0ff'; c.globalAlpha = 0.45 + rr() * 0.55; c.fillRect(x, y, 10, 12); }
    }
    c.globalAlpha = 1;
  }, { srgb: true });
  const texes = [winTex(1), winTex(2), winTex(3), winTex(4)];
  for (let i = 0; i < 90; i++) {
    const d = 38 + r() * 140;
    const x = (r() - 0.5) * 260;
    const w = 6 + r() * 14, h = 8 + r() * (d > 80 ? 70 : 32), dd = 6 + r() * 12;
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color('#1c2236').offsetHSL(0, 0, (r() - 0.5) * 0.04), roughness: 0.9,
      emissive: '#ffffff', emissiveMap: texes[i % 4], emissiveIntensity: 1.6 });
    m.emissiveMap = m.emissiveMap.clone(); m.emissiveMap.needsUpdate = true; m.emissiveMap.repeat.set(Math.max(1, Math.round(w / 9)), Math.max(1, Math.round(h / 14)));
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), m);
    b.position.set(x, h / 2 - 3, -d);
    g.add(b);
    buildings.push({ mesh: b, mat: m, order: (x + 130) / 260 + r() * 0.08, base: 1.5 * (1 - (d - 38) / 220) });
  }
  // street lights along the road below
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffd28a' });
  for (let i = 0; i < 22; i++) {
    const x = -45 + i * 4.3;
    const s = glowSprite('#ffc068', 1.1, 0.8); s.position.set(x, 1.2, -12); g.add(s);
    buildings.push({ sprite: s, order: (x + 130) / 260, base: 0.9 });
  }
  // sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide,
    map: canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0d1f'); gr.addColorStop(0.45, '#1b2140'); gr.addColorStop(0.55, '#2f3763'); gr.addColorStop(1, '#151832'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }) }));
  g.add(sky);
  g.userData = { buildings, sky };
  return g;
}

// Rain streaks falling outside the window.
function rainOutside() {
  const N = 2600;
  const pos = new Float32Array(N * 6);
  const r = rng(5);
  const seeds = [];
  for (let i = 0; i < N; i++) seeds.push([(r() - 0.5) * 14 - 1, r() * 12, -3 - r() * 12, 0.7 + r() * 0.6]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: '#9fb4d8', transparent: true, opacity: 0.16 });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  lines.userData.update = (t) => {
    for (let i = 0; i < N; i++) {
      const [x, y0, z, sp] = seeds[i];
      const y = 9 - ((y0 + t * 9 * sp) % 12);
      pos.set([x - 0.03, y, z, x, y - 0.35, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return lines;
}

// Water running down the glass.
function glassMaterial() {
  const tex = canvasTex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = rng(12);
    for (let i = 0; i < 70; i++) {
      const x = r() * w, len = 60 + r() * 200, y = r() * h;
      const gr = c.createLinearGradient(x, y, x, y + len);
      gr.addColorStop(0, 'rgba(200,220,255,0)'); gr.addColorStop(0.8, 'rgba(200,220,255,0.35)'); gr.addColorStop(1, 'rgba(230,240,255,0.6)');
      c.strokeStyle = gr; c.lineWidth = 1.5 + r() * 2; c.beginPath(); c.moveTo(x, y);
      c.bezierCurveTo(x + (r() - 0.5) * 8, y + len * 0.3, x + (r() - 0.5) * 8, y + len * 0.6, x + (r() - 0.5) * 6, y + len); c.stroke();
    }
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(220,235,255,${0.2 + r() * 0.35})`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); c.fill(); }
  });
  tex.repeat.set(2, 1.3);
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
}

// ---------------------------------------------------------------- the Sunrise Lamp
export function sunriseLamp() {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: '#c9a24b', roughness: 0.28, metalness: 0.9 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.05, 32), brass); base.position.y = 0.025; g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 10, 32), brass); ring.rotation.x = Math.PI / 2; ring.position.y = 0.055; g.add(ring);
  const board = rbox(0.07, 0.012, 0.05, 0.003, std('#1f7a4a', 0.5)); board.position.y = 0.066; g.add(board);
  const coreM = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffb347', emissiveIntensity: 0, roughness: 0.4 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), coreM); core.position.y = 0.11; g.add(core);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.22,
    clearcoat: 1, emissive: '#ffcf7a', emissiveIntensity: 0 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), glassM); dome.position.y = 0.06; dome.scale.y = 1.25; g.add(dome);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.025, 20), brass); cap.position.y = 0.155; g.add(cap);
  const wireM = std('#c0392b', 0.5);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 0.06, 0.06, Math.sin(a) * 0.04), new THREE.Vector3(Math.cos(a) * 0.04, 0.1, Math.sin(a) * 0.03), new THREE.Vector3(0, 0.11, 0)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0025, 6), i === 1 ? std('#2a6f97', 0.5) : wireM));
  }
  const light = new THREE.PointLight('#ffb35c', 0, 6, 1.8); light.position.y = 0.11; g.add(light);
  const halo = glowSprite('#ffc26b', 0.6, 0); halo.position.y = 0.11; g.add(halo);
  // the rainbow: a projector light throwing spectral rings across the ceiling and walls
  const rb = new THREE.SpotLight('#ffffff', 0, 12, 0.95, 0.35, 1.2);
  rb.map = canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, w);
    const cols = ['#ff2a2a', '#ff8a00', '#ffe600', '#2fd34a', '#1e9bff', '#3a3aff', '#a23cff'];
    const ctr = [w * 0.5, w * 0.95];
    cols.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 22; c.globalAlpha = 0.95; c.beginPath(); c.arc(ctr[0], ctr[1], w * 0.30 + i * 20, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
    c.filter = 'blur(8px)'; c.drawImage(c.canvas, 0, 0); c.filter = 'none';
  });
  rb.castShadow = true; rb.shadow.mapSize.set(512, 512);
  rb.position.set(0, 0.14, 0);
  g.add(rb, rb.target);
  rb.target.position.set(0, 2, 0.4);
  // sparks and the smoke puff (a question mark for one frame)
  const sparks = new THREE.Group(); g.add(sparks);
  for (let i = 0; i < 14; i++) { const s = glowSprite(i % 2 ? '#ffe9a8' : '#ffb347', 0.05, 0); sparks.add(s); }
  const smoke = new THREE.Group(); g.add(smoke);
  const qTex = canvasTex(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = 'rgba(200,200,205,0.9)'; c.lineWidth = 26; c.lineCap = 'round'; c.filter = 'blur(6px)'; c.beginPath(); c.arc(128, 90, 52, Math.PI * 1.05, Math.PI * 2.35); c.lineTo(128, 175); c.stroke(); c.beginPath(); c.arc(128, 222, 8, 0, 7); c.stroke(); });
  const puffTex = canvasTex(128, 128, (c, w) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(190,190,195,0.8)'); gr.addColorStop(1, 'rgba(190,190,195,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
  const qm = new THREE.SpriteMaterial({ map: qTex, transparent: true, opacity: 0, depthWrite: false });
  const q = new THREE.Sprite(qm); q.scale.set(0.22, 0.22, 1); q.position.y = 0.3; smoke.add(q);
  const puffs = [];
  for (let i = 0; i < 8; i++) { const pm = new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0, depthWrite: false }); const p = new THREE.Sprite(pm); smoke.add(p); puffs.push(p); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  core.castShadow = false; dome.castShadow = false;
  g.userData = { coreM, glassM, light, halo, rb, sparks, q, puffs };
  // state: glow 0..1, rainbow 0..1, sweep (radians), spark 0..1 (time since pop), smoke 0..1
  g.userData.set = ({ glow = 0, rainbow = 0, sweep = 0, spark = -1, smoke = -1, flicker = 0, t = 0 }) => {
    const f = flicker > 0 ? 1 - flicker * (0.5 + 0.5 * Math.sin(t * 61) * Math.sin(t * 23)) : 1;
    const k = glow * f;
    coreM.emissiveIntensity = k * 6; glassM.emissiveIntensity = k * 0.6; glassM.opacity = 0.22 + k * 0.25;
    light.intensity = k * 0.9; halo.material.opacity = k * 0.32; halo.scale.setScalar(0.12 + k * 0.14);
    rb.intensity = rainbow * 120 * f; rb.visible = rainbow > 0.001; light.visible = k > 0.001;
    rb.target.position.set(Math.sin(sweep) * 1.6, 2.2, 0.5 + Math.cos(sweep) * 0.9);
    sparks.children.forEach((s, i) => {
      if (spark < 0 || spark > 1) { s.material.opacity = 0; return; }
      const a = i * 2.39, sp = 0.25 + (i % 5) * 0.08;
      s.position.set(Math.cos(a) * sp * spark, 0.12 + sp * spark * 1.2 - 0.9 * spark * spark, Math.sin(a) * sp * spark);
      s.material.opacity = (1 - spark) * 1.2; s.scale.setScalar(0.04 + 0.03 * (1 - spark));
    });
    if (smoke < 0 || smoke > 1) { q.material.opacity = 0; puffs.forEach(p => (p.material.opacity = 0)); }
    else {
      q.material.opacity = smoke > 0.08 && smoke < 0.28 ? 0.85 : Math.max(0, 0.5 - smoke) * 0.4;
      q.position.y = 0.26 + smoke * 0.25;
      puffs.forEach((p, i) => {
        const tt = THREE.MathUtils.clamp(smoke * 1.3 - i * 0.04, 0, 1);
        p.position.set(Math.sin(i * 1.7) * 0.05 * tt, 0.15 + tt * 0.5, Math.cos(i * 1.3) * 0.04 * tt);
        p.scale.setScalar(0.06 + tt * 0.25); p.material.opacity = (1 - tt) * 0.55;
      });
    }
  };
  g.userData.set({});
  return g;
}

export function flashlight() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 20), std('#2a6f97', 0.4));
  body.rotation.z = Math.PI / 2; g.add(body);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.045, 20), std('#2b2b2b', 0.35, { metalness: 0.5 }));
  head.rotation.z = Math.PI / 2; head.position.x = 0.1; g.add(head);
  return shadowAll(g);
}

export function solderingIron() {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.11, 16), std('#e8c56a', 0.5)); handle.position.y = 0.055; g.add(handle);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0015, 0.09, 10), std('#b0b6bd', 0.25, { metalness: 0.9 })); tip.position.y = 0.155; g.add(tip);
  const hot = glowSprite('#ff7a2a', 0.03, 0.9); hot.position.y = 0.2; g.add(hot);
  return shadowAll(g);
}

export function booklet() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#C8642B'; c.fillRect(0, 0, w, 60); c.fillStyle = '#fff'; c.font = 'bold 30px sans-serif'; c.fillText('SUNRISE LAMP', 18, 42); c.fillStyle = '#333'; for (let i = 0; i < 9; i++) c.fillRect(20, 90 + i * 22, 140 + (i % 3) * 30, 8); c.strokeStyle = '#c0161d'; c.lineWidth = 4; c.beginPath(); c.arc(190, 260, 30, 0, 7); c.stroke(); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.006), [std('#eee'), std('#eee'), std('#eee'), std('#eee'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), std('#ddd')]);
  g.add(m);
  return shadowAll(g);
}

export function towel() {
  const m = new THREE.MeshPhysicalMaterial({ color: '#d9534f', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#ffd0c8'),
    map: canvasTex(128, 128, (c, w) => { c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, w); c.fillStyle = '#c0392b'; c.fillRect(0, 20, w, 14); c.fillRect(0, 94, w, 14); c.fillRect(20, 0, 14, w); c.fillRect(94, 0, 14, w); }) });
  m.color.set('#ffffff');
  const geo = new THREE.SphereGeometry(0.13, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * 1.4 + 0.01 * Math.sin(p.getX(i) * 60)); }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = true;
  return mesh;
}

// ---------------------------------------------------------------- the room
export function buildLivingRoom(stage) {
  const { scene } = stage;
  const root = new THREE.Group();
  scene.add(root);
  const { x0, x1, z0, z1, h, win } = ROOM;
  const W = x1 - x0, D = z1 - z0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: woodFloor(), roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); floor.receiveShadow = true; root.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-0.4, 0.004, 0.1); rug.receiveShadow = true; root.add(rug);
  const wallM = new THREE.MeshStandardMaterial({ map: wallpaper('#d6bd96', '#c4a47a'), roughness: 0.9 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: '#dccaa9', roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); ceil.receiveShadow = true; root.add(ceil);
  // back wall with the window cut out (four panels around it)
  const back = new THREE.Group();
  const panel = (px0, px1, py0, py1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(px1 - px0, py1 - py0), wallM);
    m.position.set((px0 + px1) / 2, (py0 + py1) / 2, z0); m.receiveShadow = true; back.add(m);
  };
  panel(x0, win.x0, 0, h); panel(win.x1, x1, 0, h); panel(win.x0, win.x1, 0, win.y0); panel(win.x0, win.x1, win.y1, h);
  root.add(back);
  for (const [x, ry] of [[x0, Math.PI / 2], [x1, -Math.PI / 2]]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(D, h), wallM);
    wall.position.set(x, h / 2, (z0 + z1) / 2); wall.rotation.y = ry; wall.receiveShadow = true; root.add(wall);
  }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, h), wallM);
  front.position.set((x0 + x1) / 2, h / 2, z1); front.rotation.y = Math.PI; root.add(front);
  // baseboards and crown
  const trimM = std('#f6efe2', 0.6);
  for (const [w, x, z, ry] of [[W, 0, z0 + 0.01, 0], [D, x0 + 0.01, (z0 + z1) / 2, Math.PI / 2], [D, x1 - 0.01, (z0 + z1) / 2, -Math.PI / 2]]) {
    const b = rbox(w, 0.12, 0.02, 0.005, trimM); b.position.set(x, 0.06, z); b.rotation.y = ry; root.add(b);
    const c = rbox(w, 0.08, 0.03, 0.01, trimM); c.position.set(x, h - 0.04, z); c.rotation.y = ry; root.add(c);
  }
  // window frame, sill and mullions
  const frameM = std('#f6efe2', 0.5);
  const fw = 0.07;
  const frame = new THREE.Group();
  const bar = (w, hh, x, y) => { const b = rbox(w, hh, 0.12, 0.012, frameM); b.position.set(x, y, z0 + 0.02); frame.add(b); };
  bar(win.x1 - win.x0 + fw * 2, fw, (win.x0 + win.x1) / 2, win.y1 + fw / 2);
  bar(win.x1 - win.x0 + fw * 2, fw, (win.x0 + win.x1) / 2, win.y0 - fw / 2);
  bar(fw, win.y1 - win.y0, win.x0 - fw / 2, (win.y0 + win.y1) / 2);
  bar(fw, win.y1 - win.y0, win.x1 + fw / 2, (win.y0 + win.y1) / 2);
  bar(0.04, win.y1 - win.y0, (win.x0 + win.x1) / 2, (win.y0 + win.y1) / 2);
  bar(win.x1 - win.x0, 0.035, (win.x0 + win.x1) / 2, win.y0 + (win.y1 - win.y0) * 0.62);
  const sill = rbox(win.x1 - win.x0 + 0.3, 0.05, 0.26, 0.015, frameM); sill.position.set((win.x0 + win.x1) / 2, win.y0 - 0.07, z0 + 0.1); frame.add(sill);
  root.add(shadowAll(frame, true, true));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(win.x1 - win.x0, win.y1 - win.y0), glassMaterial());
  glass.position.set((win.x0 + win.x1) / 2, (win.y0 + win.y1) / 2, z0 + 0.005); root.add(glass);
  // curtains
  const curtM = new THREE.MeshPhysicalMaterial({ color: '#2a6f97', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#9fd0ff'), side: THREE.DoubleSide });
  for (const [x, sgn] of [[win.x0 - 0.25, 1], [win.x1 + 0.25, -1]]) {
    const geo = new THREE.PlaneGeometry(0.55, 2.25, 24, 4);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 28) * 0.035);
    geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, curtM); c.position.set(x, 1.45, z0 + 0.09); c.castShadow = true; c.receiveShadow = true; root.add(c);
  }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, win.x1 - win.x0 + 1.4, 10), std('#2b2b2b', 0.4, { metalness: 0.6 }));
  rod.rotation.z = Math.PI / 2; rod.position.set((win.x0 + win.x1) / 2, 2.55, z0 + 0.1); root.add(rod);
  // furniture
  const bench = workbench(); bench.position.copy(SPOTS.bench); root.add(bench);
  const sofa = couch(); sofa.position.copy(SPOTS.couch); sofa.rotation.y = Math.PI / 2 - 0.25; root.add(sofa);
  const shelf = bookshelf(1.5, 2.1); shelf.position.set(x1 - 0.2, 0, 0.6); shelf.rotation.y = -Math.PI / 2; root.add(shadowAll(shelf, false, true));
  const shelf2 = bookshelf(1.2, 2.1); shelf2.position.set(x0 + 0.2, 0, 1.9); shelf2.rotation.y = Math.PI / 2; root.add(shadowAll(shelf2, false, true));
  const chest = cedarChest(); chest.position.copy(SPOTS.chest); root.add(chest);
  const bed = dogBed(); bed.position.set(-0.05, 0, -1.9); root.add(bed);
  const lampL = floorLamp(); lampL.position.set(-3.15, 0, 1.15); root.add(lampL);
  const lampR = floorLamp(false); lampR.position.set(3.15, 0, -2.2); root.add(lampR);
  // kitchen doorway on the left wall with warm light beyond
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.15), new THREE.MeshBasicMaterial({ color: '#ffcf8a' }));
  door.position.set(x0 + 0.012, 1.075, -1.3); door.rotation.y = Math.PI / 2; root.add(door);
  const doorFrame = new THREE.Group();
  for (const [w, hh, y, z] of [[0.08, 2.2, 1.1, -1.84], [0.08, 2.2, 1.1, -0.76], [1.16, 0.08, 2.19, -1.3]]) {
    const b = rbox(0.06, hh, w, 0.01, frameM); b.position.set(x0 + 0.03, y, z); doorFrame.add(b);
  }
  root.add(doorFrame);
  const kitchenLight = { intensity: 0 };  // the doorway glow is painted; a real light here costs too much
  // picture frames
  for (const [x, y, w, hh, col] of [[2.0, 2.15, 0.5, 0.36, '#7EC8F2'], [-3.0, 1.75, 0.4, 0.5, '#E8C56A']]) {
    const f = rbox(w, hh, 0.03, 0.01, std('#3a2414', 0.5)); f.position.set(x, y, z0 + 0.02); root.add(f);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, hh - 0.06), std(col, 0.8)); p.position.set(x, y, z0 + 0.04); root.add(p);
  }
  // a plant
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 20), std('#b5651d', 0.6)); pot.position.set(0.55, 0.15, -2.3); root.add(pot);
  const leafM = std('#3c7a3a', 0.6);
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), leafM); l.scale.set(0.5, 1.4, 0.2);
    l.position.set(0.55 + Math.sin(i * 2.3) * 0.12, 0.45 + (i % 3) * 0.12, -2.3 + Math.cos(i * 2.3) * 0.1);
    l.rotation.set(Math.cos(i) * 0.6, i, Math.sin(i * 1.3) * 0.6); l.castShadow = true; root.add(l);
  }
  // props
  const lamp = sunriseLamp(); lamp.position.copy(SPOTS.lamp); root.add(lamp);
  const torch = flashlight(); torch.position.set(1.75, 0.91, -1.82); torch.rotation.y = 0.4; root.add(torch);
  const iron = solderingIron(); iron.position.set(1.55, 0.88, -2.05); iron.rotation.z = 0.9; root.add(iron);
  const cloth = towel(); cloth.position.copy(SPOTS.lamp); root.add(cloth);
  shadowAll(bench); shadowAll(sofa);

  // outside
  const town = city(); root.add(town);
  const rain = rainOutside(); root.add(rain);
  const bolt = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0,
    map: canvasTex(128, 512, (c, w, hh) => { c.strokeStyle = '#fff'; c.lineWidth = 6; c.shadowColor = '#9fd0ff'; c.shadowBlur = 18; c.beginPath(); let x = 64; c.moveTo(x, 0); for (let y = 0; y < hh; y += 40) { x += (Math.sin(y * 0.37) * 30); c.lineTo(x, y); } c.stroke(); }), depthWrite: false, blending: THREE.AdditiveBlending }));
  bolt.scale.set(12, 45, 1); bolt.position.set(-18, 22, -70); root.add(bolt);

  // lighting
  const hemi = new THREE.HemisphereLight('#ffd2a0', '#3a2a20', 0.32); root.add(hemi);
  const key = new THREE.DirectionalLight('#ffc68a', 2.3);
  key.position.set(-2.4, 3.2, 2.6); key.target.position.set(0.2, 0.6, -1.2);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 3.5, bottom: -2.5, near: 0.5, far: 12 });
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; key.shadow.radius = 5;
  root.add(key, key.target);
  const windowLight = new THREE.DirectionalLight('#7f9bd6', 0.35);
  windowLight.position.set(-1, 2.5, -6); windowLight.target.position.set(0, 0.8, 0); root.add(windowLight, windowLight.target);
  const rim = new THREE.DirectionalLight('#9fb8ff', 0.5); rim.position.set(2, 3, -5); root.add(rim);

  // merge everything that never changes into a few meshes
  bakeStatic(root, new Set([lamp, torch, iron, cloth, chest, town, rain, glass, bolt, lampL, lampR, door]));
  const set = {
    root, lamp, torch, iron, cloth, chest, bench, town, rain, glass,
    // boxes the camera must not sit in or look through: [x0, y0, z0, x1, y1, z1]
    obstacles: [[0.55, 0, -2.35, 2.35, 0.93, -1.58], [-3.35, 0, -0.85, -2.15, 0.95, 1.35], [-1.65, 0, -2.5, -0.65, 0.62, -1.88],
      [3.15, 0, -0.2, 3.6, 2.1, 1.4], [-3.6, 0, 1.25, -3.15, 2.1, 2.55], [-3.4, 0, 0.9, -2.9, 1.7, 1.4], [2.9, 0, -2.45, 3.4, 1.7, -1.95]],
    lights: { hemi, key, windowLight, rim, kitchenLight, lampL, lampR },
    // power: 1 = house lights on, 0 = blackout; flash: lightning 0..1; cityOn: per-building 0..1 via blackout time
    state: { power: 1, flash: 0, blackoutT: -1, t: 0 },
    update(t) {
      const s = set.state;
      s.t = t;
      rain.userData.update(t);
      glass.material.map.offset.y = -t * 0.05;
      const p = s.power;
      hemi.intensity = lerp(0.42, 0.32, p);
      hemi.color.set(p > 0.5 ? '#ffd2a0' : '#5a6cc0'); hemi.groundColor.set(p > 0.5 ? '#3a2a20' : '#1c1a3a');
      key.intensity = lerp(0.0, 2.3, p);
      for (const L of [lampL, lampR]) { L.userData.light.intensity = (L === lampL ? 7 : 0) * p; L.userData.shadeM.emissiveIntensity = 0.75 * p; L.userData.glow.material.opacity = 0.2 * p; }
      kitchenLight.intensity = 6 * p;
      door.material.color.set(p > 0.5 ? '#ffcf8a' : '#2a3150');
      windowLight.intensity = lerp(1.7, 0.3, p) + s.flash * 6;
      windowLight.color.set(s.flash > 0.05 ? '#e8f0ff' : '#7f9bd6');
      rim.intensity = lerp(0.75, 0.45, p);
      bolt.material.opacity = s.flash > 0.3 ? s.flash : 0;
      stage.grade.uniforms.flash.value = s.flash * 0.35;
      // the city goes dark street by street
      for (const b of town.userData.buildings) {
        let on = 1;
        if (s.blackoutT >= 0) {
          const dt = s.blackoutT - b.order * 1.6;
          on = dt < 0 ? 1 : dt < 0.12 ? (Math.sin(dt * 200) > 0 ? 0.6 : 0.1) : 0.0;
        }
        if (b.mat) b.mat.emissiveIntensity = b.base * on;
        if (b.sprite) b.sprite.material.opacity = b.base * on;
      }
    },
  };
  return set;
}
