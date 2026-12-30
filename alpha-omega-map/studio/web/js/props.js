// Props and effects for the episode: candles, a phone torch, Drakon's eyes in the window, ink smoke,
// the Alpha & Omega Map scroll, swirling light and golden hoofprints. Each has userData.update(...)
// that is a pure function of time and its controls, so any frame can be rendered on its own.
import * as THREE from 'three';
import { canvasTex, glowSprite, glowTexture, rng, std, clamp, lerp, smooth } from './kit.js';
import { noise } from './acting.js';

// ---------------------------------------------------------------- candle
let flameTex = null;
function flameTexture() {
  if (flameTex) return flameTex;
  flameTex = canvasTex(64, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.68, 2, w / 2, h * 0.6, h * 0.5);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,226,140,0.95)');
    gr.addColorStop(0.55, 'rgba(255,150,40,0.6)'); gr.addColorStop(1, 'rgba(255,90,10,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(w / 2, 4);
    g.bezierCurveTo(w * 0.95, h * 0.55, w * 0.9, h * 0.95, w / 2, h - 4);
    g.bezierCurveTo(w * 0.1, h * 0.95, w * 0.05, h * 0.55, w / 2, 4); g.fill();
  });
  return flameTex;
}

export function candle({ h = 0.12, r = 0.032, color = '#e6cfa0', light = 3.0, seed = 1, holder = true, lightY = 0.32 , decay = 2 } = {}) {
  const g = new THREE.Group();
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, h, 24), std(color, 0.6, { emissive: new THREE.Color('#ff8a30'), emissiveIntensity: 0.06 }));
  wax.position.y = h / 2; wax.castShadow = true; g.add(wax);
  const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 20), std('#f0dcaa', 0.4, { emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0.35 }));
  top.rotation.x = -Math.PI / 2; top.position.y = h - 0.004; g.add(top);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.014, 6), std('#1a1410', 0.8));
  wick.position.y = h + 0.006; g.add(wick);
  if (holder) {
    const brass = new THREE.MeshStandardMaterial({ color: '#c9a24b', roughness: 0.3, metalness: 0.9 });
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.1, r * 2.3, 0.012, 28), brass); dish.position.y = 0.006; dish.receiveShadow = true; g.add(dish);
  }
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  flame.center.set(0.5, 0.05); flame.position.y = h + 0.004; g.add(flame);
  const halo = glowSprite('#ffae55', 0.16, 0.3); halo.position.y = h + 0.03; g.add(halo);
  const pl = new THREE.PointLight('#ffa24a', light, 0, decay); pl.position.y = h + lightY; g.add(pl);
  g.userData.update = (t, lit = 1) => {
    const f = 0.86 + 0.07 * noise(t * 7, seed) + 0.05 * noise(t * 19, seed + 3) + 0.02 * Math.sin(t * 41 + seed);
    flame.visible = halo.visible = lit > 0.01;
    flame.scale.set(0.022 * lit, 0.055 * lit * (0.9 + 0.15 * noise(t * 9, seed + 7)), 1);
    flame.material.rotation = 0.06 * noise(t * 3, seed + 1);
    halo.material.opacity = 0.26 * lit * f;
    pl.intensity = light * lit * f;
    pl.position.x = 0.004 * noise(t * 5, seed + 9);
  };
  g.userData.light = pl;
  g.userData.update(0, 1);
  return g;
}

// ---------------------------------------------------------------- phone with its flashlight on
export function phoneTorch({ intensity = 14 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.15, 0.009), std('#1d2230', 0.35, { metalness: 0.3 }));
  g.add(body);
  const lens = glowSprite('#f2f6ff', 0.05, 0.9); lens.position.set(0.02, 0.06, 0.008); g.add(lens);
  const sp = new THREE.SpotLight('#eef3ff', intensity, 9, 0.55, 0.65, 2);
  sp.position.set(0.02, 0.06, 0.01); g.add(sp);
  sp.target.position.set(0.02, 0.06, 1.0); g.add(sp.target);   // the light shines along +Z: aim it with lookAt()
  g.userData.update = (on = 1) => { sp.intensity = intensity * on; lens.visible = on > 0.01; };
  g.userData.light = sp;
  return g;
}

// ---------------------------------------------------------------- Drakon's eyes outside the glass
function eyeTexture() {
  return canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // almond shape
    g.save(); g.beginPath(); g.moveTo(8, h / 2);
    g.bezierCurveTo(w * 0.3, -h * 0.12, w * 0.7, -h * 0.12, w - 8, h / 2 - 10);
    g.bezierCurveTo(w * 0.7, h * 1.05, w * 0.3, h * 1.1, 8, h / 2); g.closePath(); g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.5);
    gr.addColorStop(0, '#fff6a8'); gr.addColorStop(0.35, '#e9d63a'); gr.addColorStop(0.7, '#b39a12'); gr.addColorStop(1, '#4a3a08');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // iris fibres
    const r = rng(5);
    g.globalAlpha = 0.25;
    for (let i = 0; i < 140; i++) { const a = r() * Math.PI * 2, l = 40 + r() * 140; g.strokeStyle = r() < 0.5 ? '#7a5a00' : '#fffbd0'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 30, h / 2 + Math.sin(a) * 18); g.lineTo(w / 2 + Math.cos(a) * l, h / 2 + Math.sin(a) * l * 0.6); g.stroke(); }
    g.globalAlpha = 1;
    // dark lid rim
    g.lineWidth = 22; g.strokeStyle = 'rgba(20,10,40,0.9)';
    g.beginPath(); g.moveTo(8, h / 2); g.bezierCurveTo(w * 0.3, -h * 0.12, w * 0.7, -h * 0.12, w - 8, h / 2 - 10); g.stroke();
    g.restore();
  }, { repeat: [1, 1] });
}

export function drakonEyes({ spacing = 1.05, size = 0.42 } = {}) {
  const g = new THREE.Group();
  const tex = eyeTexture();
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group();
    e.position.x = s * spacing / 2;
    const glow = glowSprite('#d8c62a', size * 2.4, 0.0); glow.position.z = -0.05; e.add(glow);
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.5, 1.4, 0.9) });
    const ball = new THREE.Mesh(new THREE.PlaneGeometry(size, size / 2), m);
    if (s < 0) ball.scale.x = -1;   // mirrored pair
    e.add(ball);
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: '#07040c', transparent: true, depthWrite: false }));
    pupil.position.z = 0.002; e.add(pupil);
    g.add(e);
    eyes.push({ e, ball, pupil, glow, s });
  }
  // open: 0..1 (lids), look: -1..1 (pupils left/right), slit: 0 thin .. 1 round, glow: 0..1
  g.userData.update = (t, { open = 1, look = 0, slit = 0.2, glow = 1 } = {}) => {
    g.visible = open > 0.01;
    for (const k of eyes) {
      const o = clamp(open, 0, 1);
      k.e.scale.set(1, Math.max(0.02, o * (1 - 0.06 * Math.max(0, Math.sin(t * 0.7 + k.s)))), 1);
      k.pupil.scale.set(size * lerp(0.05, 0.22, slit), size * 0.44, 1);
      k.pupil.position.x = look * size * 0.22;
      k.glow.material.opacity = 0.45 * glow * o;
    }
  };
  return g;
}

// ---------------------------------------------------------------- smoke (ink on the glass, or Drakon's breath)
let smokeTex = null;
function smokeTexture() {
  if (smokeTex) return smokeTex;
  smokeTex = canvasTex(256, 256, (g, w) => {
    const r = rng(23);
    for (let i = 0; i < 26; i++) {
      const x = w / 2 + (r() - 0.5) * w * 0.5, y = w / 2 + (r() - 0.5) * w * 0.5, rad = w * (0.12 + r() * 0.2);
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    }
  });
  return smokeTex;
}

export function inkSmoke({ n = 14, color = '#2a1a44', area = [2.6, 1.4], seed = 3, size = 0.9 } = {}) {
  const g = new THREE.Group();
  const r = rng(seed);
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: smokeTexture(), color, transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(m);
    g.add(s);
    puffs.push({ s, x: (r() - 0.5) * area[0], y: (r() - 0.5) * area[1], ph: r() * 10, sp: 0.05 + r() * 0.08, sz: size * (0.6 + r() * 0.8), rot: (r() - 0.5) * 0.4 });
  }
  // amt 0..1 how much smoke; drift moves it sideways (meters)
  g.userData.update = (t, amt = 1, drift = 0) => {
    g.visible = amt > 0.01;
    for (const p of puffs) {
      const x = p.x + drift + Math.sin(t * p.sp + p.ph) * 0.25 + t * p.sp * 0.6;
      const wrapX = ((x + area[0] / 2) % area[0] + area[0]) % area[0] - area[0] / 2;
      p.s.position.set(wrapX, p.y + Math.sin(t * 0.3 + p.ph) * 0.08, Math.sin(p.ph) * 0.05);
      p.s.scale.setScalar(p.sz * (1 + 0.15 * Math.sin(t * 0.4 + p.ph)));
      p.s.material.rotation = p.ph + t * p.rot;
      const edge = 1 - Math.pow(Math.abs(wrapX) / (area[0] / 2), 4);
      p.s.material.opacity = 0.75 * amt * edge;
    }
  };
  return g;
}

// ---------------------------------------------------------------- the Alpha & Omega Map
export const MAP_LEN = 2.8, MAP_W = 0.78;
// waypoints along the Map (fraction of its length, fraction across)
export const WAYPOINTS = [[0.06, 0.5], [0.15, 0.42], [0.25, 0.6], [0.36, 0.4], [0.47, 0.58], [0.58, 0.42], [0.68, 0.56], [0.78, 0.44], [0.87, 0.55], [0.95, 0.5]];

function mapTexture() {
  const Wt = 3072, Ht = 856, SC = 4 / 3;   // drawn in 3072x856 units on a 4096-wide canvas
  const cv = document.createElement('canvas'); cv.width = Wt * SC; cv.height = Math.round(Ht * SC);
  const g = cv.getContext('2d'); g.scale(SC, SC);
  const r = rng(41);
  // parchment
  const pg = g.createLinearGradient(0, 0, 0, Ht); pg.addColorStop(0, '#e9d4a0'); pg.addColorStop(0.5, '#f4e4bc'); pg.addColorStop(1, '#e4cb92');
  g.fillStyle = pg; g.fillRect(0, 0, Wt, Ht);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,80,30' : '255,250,230'},${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * Wt, r() * Ht, 1 + r() * 7, 0, 7); g.fill(); }
  const X = (f) => f * Wt, Y = (f) => f * Ht;
  const M = 70;   // margin band (top and bottom) where notes are written
  // painted landscape band
  g.save(); g.beginPath(); g.rect(0, M, Wt, Ht - 2 * M); g.clip();
  const sky = g.createLinearGradient(0, 0, Wt, 0);
  sky.addColorStop(0, '#141432'); sky.addColorStop(0.09, '#2a2e66'); sky.addColorStop(0.16, '#8fb4d8'); sky.addColorStop(0.75, '#a9cde6'); sky.addColorStop(0.9, '#f7dc8a'); sky.addColorStop(1, '#fff3c4');
  g.fillStyle = sky; g.fillRect(0, 0, Wt, Ht);
  // the dark sea at the start
  g.fillStyle = '#0f1a3a'; g.fillRect(0, Y(0.55), X(0.12), Ht);
  g.strokeStyle = 'rgba(140,170,230,0.35)'; g.lineWidth = 4;
  for (let y = Y(0.58); y < Ht; y += 26) { g.beginPath(); for (let x = 0; x < X(0.12); x += 12) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 5); g.stroke(); }
  // rolling land
  const hill = (x0, x1, base, amp, col) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(X(x0), Ht);
    for (let x = X(x0); x <= X(x1); x += 16) g.lineTo(x, Y(base) - Math.abs(Math.sin(x * 0.004 + base * 9)) * amp - Math.sin(x * 0.013) * amp * 0.25);
    g.lineTo(X(x1), Ht); g.fill();
  };
  hill(0.11, 1.0, 0.62, 70, '#6fa860'); hill(0.11, 1.0, 0.72, 50, '#4f8a4a');
  // garden trees
  for (let i = 0; i < 9; i++) { const x = X(0.14 + i * 0.012), y = Y(0.58) + (i % 3) * 18; g.fillStyle = '#2f6b34'; g.beginPath(); g.arc(x, y - 30, 26 + (i % 2) * 8, 0, 7); g.fill(); g.fillStyle = '#6b4424'; g.fillRect(x - 4, y - 8, 8, 30); }
  // the ark on the water
  g.fillStyle = '#3a6fa8'; g.fillRect(X(0.22), Y(0.62), X(0.08), Y(0.2));
  g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(X(0.235), Y(0.6)); g.lineTo(X(0.29), Y(0.6)); g.lineTo(X(0.28), Y(0.67)); g.lineTo(X(0.245), Y(0.67)); g.fill();
  g.fillRect(X(0.25), Y(0.54), X(0.025), Y(0.06));
  // rainbow over it
  ['#e04040', '#f0a030', '#f0e050', '#50b050', '#4080e0', '#8050c0'].forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = 0.45; g.lineWidth = 7; g.beginPath(); g.arc(X(0.262), Y(0.66), 150 - i * 7, Math.PI, 0); g.stroke(); });
  g.globalAlpha = 1;
  // the mountain with fire on top
  g.fillStyle = '#8a7a6a'; g.beginPath(); g.moveTo(X(0.33), Y(0.66)); g.lineTo(X(0.37), Y(0.3)); g.lineTo(X(0.41), Y(0.66)); g.fill();
  g.fillStyle = '#f0a030'; g.beginPath(); g.arc(X(0.37), Y(0.31), 22, 0, 7); g.fill();
  // the sea opened (two walls of water)
  g.fillStyle = '#3d7fc0'; g.fillRect(X(0.44), Y(0.5), X(0.025), Y(0.3)); g.fillRect(X(0.485), Y(0.5), X(0.025), Y(0.3));
  g.fillStyle = '#d9c08a'; g.fillRect(X(0.465), Y(0.6), X(0.02), Y(0.3));
  // the walls of a city and a crown
  g.fillStyle = '#b89a6a'; for (let i = 0; i < 6; i++) g.fillRect(X(0.54 + i * 0.008), Y(0.48 + (i % 2) * 0.03), X(0.007), Y(0.2));
  // Bethlehem star
  const star = (x, y, rr, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? rr * 0.4 : rr; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  star(X(0.66), Y(0.22), 34, '#fff2a0');
  g.fillStyle = '#7a5a3a'; g.fillRect(X(0.65), Y(0.5), X(0.025), Y(0.08)); g.beginPath(); g.moveTo(X(0.645), Y(0.5)); g.lineTo(X(0.662), Y(0.44)); g.lineTo(X(0.68), Y(0.5)); g.fill();
  // the hill with the cross
  g.fillStyle = '#7d8a4a'; g.beginPath(); g.moveTo(X(0.72), Y(0.66)); g.quadraticCurveTo(X(0.75), Y(0.38), X(0.78), Y(0.66)); g.fill();
  g.fillStyle = '#4a2e18'; g.fillRect(X(0.748), Y(0.33), 10, 90); g.fillRect(X(0.748) - 26, Y(0.38), 62, 10);
  // the empty tomb with the stone rolled away
  g.fillStyle = '#9a8f80'; g.beginPath(); g.arc(X(0.82), Y(0.62), 70, Math.PI, 0); g.fill();
  g.fillStyle = '#2a241e'; g.beginPath(); g.arc(X(0.82), Y(0.63), 34, Math.PI, 0); g.fill();
  g.fillStyle = '#b8ae9e'; g.beginPath(); g.arc(X(0.845), Y(0.62), 36, 0, 7); g.fill();
  // the radiant city at the end
  const glow = g.createRadialGradient(X(0.95), Y(0.45), 10, X(0.95), Y(0.45), 360);
  glow.addColorStop(0, 'rgba(255,250,220,1)'); glow.addColorStop(1, 'rgba(255,230,150,0)');
  g.fillStyle = glow; g.fillRect(X(0.8), 0, X(0.2), Ht);
  g.fillStyle = '#f2c75a';
  for (let i = 0; i < 9; i++) { const x = X(0.905 + i * 0.011), hh = 110 + Math.sin(i * 1.7) * 60 + (i === 4 ? 80 : 0); g.fillRect(x, Y(0.6) - hh, X(0.009), hh); }
  g.restore();
  // ornamental border
  g.strokeStyle = '#a8792a'; g.lineWidth = 6; g.strokeRect(18, 18, Wt - 36, Ht - 36);
  g.lineWidth = 2; g.strokeRect(34, 34, Wt - 68, Ht - 68);
  g.strokeStyle = '#a8792a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, M); g.lineTo(Wt, M); g.moveTo(0, Ht - M); g.lineTo(Wt, Ht - M); g.stroke();
  // the title along the top margin
  g.fillStyle = '#8a5a12'; g.font = 'italic 600 40px Lora'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('"I am Alpha and Omega, the beginning and the end, the first and the last."  Revelation 22:13', Wt / 2, M / 2 + 2);
  // the scarlet thread winding through every waypoint
  g.strokeStyle = '#C0161D'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(80,0,0,0.35)'; g.shadowBlur = 6;
  g.beginPath();
  WAYPOINTS.forEach(([fx, fy], i) => { const x = X(fx), y = Y(fy); if (i === 0) g.moveTo(x, y); else { const [px, py] = WAYPOINTS[i - 1]; g.bezierCurveTo(X(px) + 90, Y(py) + 80, x - 90, y - 80, x, y); } });
  g.stroke(); g.shadowBlur = 0;
  // waypoints
  for (const [fx, fy] of WAYPOINTS) {
    const x = X(fx), y = Y(fy);
    g.fillStyle = '#fff5d0'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill();
    g.strokeStyle = '#a8792a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke();
    g.fillStyle = '#E8C56A'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
  }
  // a note in the margin beside the first waypoint, in an old hand
  g.save(); g.translate(X(0.06) + 10, Ht - M / 2 + 2); g.rotate(-0.03);
  g.fillStyle = '#4a2a10'; g.font = 'italic 500 48px Lora'; g.textAlign = 'left'; g.fillText('Light.', 0, -2);
  g.font = 'italic 400 32px Lora'; g.fillText('1958', 150, 4);
  g.restore();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function mapScroll() {
  const g = new THREE.Group();          // local +X runs along the Map, +Z across it, lying on the floor
  const tex = mapTexture();
  const segs = 72;
  const geo = new THREE.PlaneGeometry(1, 1, segs, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide,
    emissive: new THREE.Color('#ffd98a'), emissiveMap: tex, emissiveIntensity: 0.18 });
  const sheet = new THREE.Mesh(geo, mat); sheet.receiveShadow = true; g.add(sheet);
  const cedar = std('#7a3f22', 0.45);
  const brass = new THREE.MeshStandardMaterial({ color: '#d4ac4c', roughness: 0.25, metalness: 0.9 });
  const rod = () => {
    const r = new THREE.Group();
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, MAP_W + 0.12, 16), cedar); c.rotation.x = Math.PI / 2; r.add(c);
    for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), brass); k.position.z = s * (MAP_W / 2 + 0.07); r.add(k); }
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, MAP_W, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#efdcae', roughness: 0.8, emissive: new THREE.Color('#ffd98a'), emissiveIntensity: 0.15 }));
    roll.rotation.x = Math.PI / 2; r.add(roll);
    r.userData.roll = roll;
    r.traverse(o => { o.castShadow = true; });
    return r;
  };
  const rodA = rod(), rodB = rod(); g.add(rodA, rodB);
  // glowing waypoints
  const dots = WAYPOINTS.map(() => { const s = glowSprite('#ffd36a', 0.1, 0); g.add(s); return s; });
  const runner = glowSprite('#ff4a3a', 0.12, 0); g.add(runner);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const base = []; for (let i = 0; i < pos.count; i++) base.push([pos.getX(i) + 0.5, pos.getZ(i)]);
  const R0 = 0.06;   // radius of the full roll
  // u 0..1 unrolled; pulse 0..1 first waypoint heartbeat; blaze 0..1 the first waypoint flares; race 0..1 thread glint
  g.userData.update = (t, { u = 0, pulse = 0, blaze = 0, race = -1, egg = 1, pulseAt = 0 } = {}) => {
    const L = Math.max(0.0005, u * MAP_LEN);
    const rB = Math.max(0.024, R0 * Math.sqrt(Math.max(0, 1 - u))), rA = 0.024 + 0.004;
    for (let i = 0; i < pos.count; i++) {
      const [fx, z] = base[i];
      const x = fx * L;
      // the paper lifts a little where it leaves the rolls
      const lift = 0.013 + 0.012 * Math.exp(-x / 0.06) + 0.02 * Math.exp(-(L - x) / 0.05) * (u < 1 ? 1 : 0);
      pos.setXYZ(i, x, lift, z * MAP_W);
      uv.setXY(i, fx * u, uv.getY(i));
    }
    pos.needsUpdate = true; uv.needsUpdate = true; geo.computeVertexNormals();
    sheet.scale.set(1, 1, 1);
    rodA.position.set(-0.01, rA, 0); rodA.userData.roll.scale.set(rA, 1, rA);
    rodB.position.set(L + rB * 0.4, rB, 0); rodB.userData.roll.scale.set(rB, 1, rB);
    rodB.rotation.z = -L / Math.max(0.03, rB);
    WAYPOINTS.forEach(([fx, fy], i) => {
      const s = dots[i], x = fx * MAP_LEN;
      const shown = x < L - 0.05;
      let a = shown ? 0.25 : 0;
      if (i === pulseAt) a = shown ? 0.3 + 0.7 * pulse * (0.5 + 0.5 * Math.sin(t * 6.3)) + (i === 0 ? blaze * 2 : 0) : 0;
      if (i === 8) a = shown ? 0.35 * egg * (0.6 + 0.4 * Math.sin(t * 1.3)) : 0;   // the Lamb on the throne
      s.position.set(x, 0.02, (fy - 0.5) * MAP_W);
      s.material.opacity = Math.min(1, a);
      s.scale.setScalar(0.09 + (i === pulseAt ? 0.12 * pulse : 0) + (i === 0 ? 1.6 * blaze : 0));
    });
    runner.visible = race >= 0 && race <= 1;
    if (runner.visible) {
      const k = race * (WAYPOINTS.length - 1), i = Math.min(WAYPOINTS.length - 2, Math.floor(k)), f = k - i;
      const [ax, ay] = WAYPOINTS[i], [bx, by] = WAYPOINTS[i + 1];
      runner.position.set(lerp(ax, bx, f) * MAP_LEN, 0.03, (lerp(ay, by, f) - 0.5) * MAP_W);
      runner.material.opacity = 0.9 * Math.min(1, (L - runner.position.x) * 10);
    }
  };
  g.userData.update(0, {});
  g.userData.dots = dots;
  return g;
}

// ---------------------------------------------------------------- swirling light (Selah's arrival, the passage)
export function swirl({ n = 70, color = '#ffd36a', radius = 0.35, height = 0.9, seed = 9 } = {}) {
  const g = new THREE.Group();
  const r = rng(seed), parts = [];
  for (let i = 0; i < n; i++) {
    const s = glowSprite(i % 5 === 0 ? '#ffffff' : color, 0.04, 0); g.add(s);
    parts.push({ s, a: r() * Math.PI * 2, h: r(), sp: 1.5 + r() * 2.5, sz: 0.02 + r() * 0.05, rr: 0.5 + r() * 0.5 });
  }
  // k 0..1: rise and gather; amt overall brightness
  g.userData.update = (t, k = 0, amt = 1) => {
    g.visible = amt > 0.01;
    for (const p of parts) {
      const hh = ((p.h + t * 0.35) % 1) * height * (0.4 + 0.6 * k);
      const rad = radius * p.rr * (1 - 0.7 * k) * (1 - 0.4 * hh / height);
      const a = p.a + t * p.sp;
      p.s.position.set(Math.cos(a) * rad, hh, Math.sin(a) * rad);
      p.s.scale.setScalar(p.sz * (1 + k));
      p.s.material.opacity = amt * (0.35 + 0.65 * Math.sin(Math.PI * hh / height));
    }
  };
  return g;
}

// ---------------------------------------------------------------- golden hoofprints that fade
export function hoofprints(steps) {
  // steps: [{x, z, yaw, t}] in world space
  const g = new THREE.Group();
  const tex = canvasTex(64, 64, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(w / 2, w / 2, w * 0.32, w * 0.45, 0, 0, 7); c.fill(); });
  const prints = steps.map((st) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.055), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    m.rotation.set(-Math.PI / 2, 0, st.yaw || 0); m.position.set(st.x, 0.012, st.z); g.add(m);
    return { m, t: st.t };
  });
  g.userData.update = (t) => { for (const p of prints) { const u = t - p.t; p.m.visible = u > 0 && u < 3.5; p.m.material.opacity = u < 0.1 ? u / 0.1 : 1 - smooth(0.5, 3.5, u); } };
  return g;
}

export { flameTexture, smokeTexture };
