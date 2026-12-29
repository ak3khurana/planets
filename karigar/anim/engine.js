// कारीगर के खिलौने — 2.5D toy-diorama engine.
// Sets are Cycles-rendered layer plates with a fitted perspective; characters are
// Cycles-rendered sprite rigs placed in the same world, with painted faces drawn live.
// Every frame is a pure function of time, so frames can render in any order.
'use strict';
const W = 1920, H = 1080, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const E = {
  inOut: t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  out: t => 1 - Math.pow(1 - clamp(t), 3),
  in: t => Math.pow(clamp(t), 3),
  back: t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: t => { t = clamp(t); return t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1; },
};
const seg = (t, a, b) => clamp((t - a) / (b - a));
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
const deg = d => d * Math.PI / 180;

// ------------------------------------------------------------------ assets
const IMG = {};
function loadImg(src) {
  if (IMG[src]) return Promise.resolve(IMG[src]);
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => { IMG[src] = im; res(im); }; im.onerror = () => rej(src); im.src = src; });
}
const CAST_DIR = '../assets/cast/', SET_DIR = '../assets/sets/';
async function loadAll(plates, chars) {
  const L = [];
  for (const k of plates) for (const l of DATA.sets[k].layers) L.push(loadImg(SET_DIR + l.file));
  for (const c of chars) for (const p of Object.values(DATA.cast[c].parts)) L.push(loadImg(CAST_DIR + p.file));
  await Promise.all(L);
  await document.fonts.load('800 60px "Baloo 2"'); await document.fonts.load('700 60px "Baloo 2"');
  await document.fonts.load('400 60px "Yatra One"'); await document.fonts.load('700 40px "Kalam"');
}

// ------------------------------------------------------------------ plates (sets)
const PLATES = {};
class Plate {
  constructor(key) {
    const m = DATA.sets[key]; this.key = key; this.W = m.W; this.H = m.H;
    const s0 = m.stage, s8 = m.stage_y8, p0 = s0.ppu, p8 = s8.ppu;
    this.a = 1 / p0; this.b = (1 / p8 - 1 / p0) / 8;
    this.cz = (s0.y0 - s8.y0) / (p0 - p8); this.hy = s0.y0 - this.cz * p0;
    this.camx = (s8.x0 - s0.x0) / (p0 - p8); this.cx = s0.x0 + this.camx * p0;
    this.layers = {}; for (const l of m.layers) this.layers[l.name] = IMG[SET_DIR + l.file];
  }
  ppu(Y) { return 1 / (this.a + this.b * Y); }
  proj(X, Y, Z) { const p = this.ppu(Y); return [this.cx + (X - this.camx) * p, this.hy + (this.cz - Z) * p, p]; }
}
const plate = k => PLATES[k] || (PLATES[k] = new Plate(k));

// camera: {plate, x, y (world point it looks at, X and Z at depth Y), zoom, rot}
function camXform(P, cam) {
  const zoom = Math.max(cam.zoom || 1, W / (P.W * H / P.H) + 1e-3);
  const s = H / P.H * zoom;
  const [fx, fy] = P.proj(cam.X || 0, cam.Y || 0, cam.Z || 0);
  const hw = W / 2 / s, hh = H / 2 / s;
  const x = clamp(fx + (cam.dx || 0), hw, P.W - hw), y = clamp(fy + (cam.dy || 0), hh, P.H - hh);
  return { s, x, y, ox: W / 2 - x * s, oy: H / 2 - y * s, rot: cam.rot || 0 };
}
function applyCam(ctx, C, par = 1) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (C.rot) { ctx.translate(W / 2, H / 2); ctx.rotate(C.rot); ctx.translate(-W / 2, -H / 2); }
  // parallax: layers further away slide less when the camera leaves the plate centre
  const px = (C.x - C.P.W / 2) * (1 - par);
  ctx.translate(C.ox + px * C.s, C.oy); ctx.scale(C.s, C.s);
}

// ------------------------------------------------------------------ rigs
// pivots: part -> anchor it rotates about. follow: part -> parent part whose transform it inherits.
const RIGS = {
  horse: { pivots: { head: 'neck', tail: 'tail' }, follow: {}, face: 'head' },
  elephant: { pivots: { head: 'neck', trunk: 'trunk', nearear: 'ear', farear: 'farear' }, follow: { trunk: 'head', nearear: 'head', farear: 'head' }, face: 'head' },
  parrot: { pivots: { body: 'feet', head: 'neck', nearwing: 'wing', farwing: 'farwing' }, follow: { head: 'body', nearwing: 'body', farwing: 'body' }, face: 'head' },
  doll: { pivots: { head: 'neck', arm: 'shoulder', shawl: 'neck' }, follow: { pig_far: 'head', pig_near: 'head' }, face: 'head' },
};
const KIND = { chandu: 'horse', chandu_silver: 'horse', turbo: 'horse', golu: 'elephant', mitthu: 'parrot' };
// painted-face styles
const FACE = {
  chandu: { eye: 0.15, lid: '#c8341f', brow: '#2b140b', mouthW: 0.2, cheek: '#ff6f61', iris: '#3b1d0e' },
  golu: { eye: 0.13, lid: '#2d64c8', brow: '#14204a', mouthW: 0.17, cheek: '#ff7aa8', iris: '#1d1430', eye2: 0.62 },
  mitthu: { eye: 0.1, lid: '#279a3e', brow: '#0e3a17', mouthW: 0.1, cheek: '#ffb03a', iris: '#2a1a0a' },
  doll: { eye: 0.15, lid: '#c98552', brow: '#2a1709', mouthW: 0.32, cheek: '#ff7b7b', iris: '#2a160c' },
  dada: { eye: 0.13, lid: '#c98552', brow: '#f4f1ea', mouthW: 0.3, cheek: '#f08a6a', iris: '#2a160c', stache: true, specs: true },
};

class Toy {
  constructor(name, sprite) {
    this.name = name; this.sprite = sprite || name; this.m = DATA.cast[this.sprite];
    this.kind = KIND[this.sprite] || 'doll'; this.rig = RIGS[this.kind];
    this.face = FACE[this.name] || FACE[this.sprite] || FACE[this.kind === 'doll' ? 'doll' : 'chandu'];
    this.order = this.m.order;
    this.reset();
  }
  reset() {
    Object.assign(this, {
      X: 0, Y: 0, Z: 0, dir: 1, scale: 1, sx: 1, sy: 1, rock: 0, rockAt: null, alpha: 1, visible: true, layer: 'main',
      rot: {}, off: {}, scl: {}, hide: [], wheel: 0, shadow: 1,
      eyes: 1, look: [0, 0], brow: 0, browTilt: 0, mouth: 0, mouthShape: 0, smile: 0.6, happyEyes: 0, yaw: 0.45,
      blush: 0.35, glow: 0, tint: null, brush: 0,
    });
    if (this.kind === 'doll' && this.m.anchors.shoulder_dx) this.off.arm = [this.m.anchors.shoulder_dx * 0.55, 0];
    if (this.sprite === 'munni') {   // hair puff sits at the back of the head, not on the face
      this.order = ['pig_far', 'body', 'head', 'arm']; this.off.pig_far = [-420, -40];
    }
    if (this.kind === 'horse') this.face = Object.assign({}, this.face, { mouthW: 0.3 });
  }
}

// ------------------------------------------------------------------ drawing a toy
const OC = document.createElement('canvas'); OC.width = W; OC.height = H; const octx = OC.getContext('2d');

function partTransform(ctx, c, part) {
  const m = c.m, piv = c.rig.pivots[part];
  const chain = [];
  let p = part; while (p) { chain.unshift(p); p = c.rig.follow[p]; }
  for (const q of chain) {
    const pv = c.rig.pivots[q]; const o = c.off[q], r = c.rot[q], s = c.scl[q];
    if (o) ctx.translate(o[0], o[1]);
    if ((r || s) && pv) {
      const [ax, ay] = m.anchors[pv];
      ctx.translate(ax, ay); if (r) ctx.rotate(r); if (s) ctx.scale(s[0], s[1]); ctx.translate(-ax, -ay);
    }
  }
  return piv;
}

function drawToy(ctx, C, c, grade) {
  if (!c.visible || c.alpha <= 0) return;
  const P = C.P, m = c.m;
  const [gx, gy, ppu] = P.proj(c.X, c.Y, c.Z);
  const k = ppu / m.ppu * c.scale;
  // contact shadow on the ground
  if (c.shadow > 0) {
    const [sx_, sy_] = P.proj(c.X, c.Y, 0);
    const lift = clamp(1 - c.Z / 3, 0.25, 1);
    const wpx = (m.parts.body ? m.parts.body.w : m.W * 0.4) * k * 0.5 * lift;
    applyCam(ctx, C);
    const g = ctx.createRadialGradient(sx_, sy_, 0, sx_, sy_, wpx);
    g.addColorStop(0, `rgba(10,5,0,${0.42 * c.shadow * lift * c.alpha})`); g.addColorStop(1, 'rgba(10,5,0,0)');
    ctx.save(); ctx.translate(sx_, sy_); ctx.scale(1, 0.2); ctx.translate(-sx_, -sy_);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx_, sy_, wpx, 0, TAU); ctx.fill(); ctx.restore();
  }
  // character into the offscreen buffer (for tinting)
  const o = octx; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H);
  applyCam(o, C);
  o.translate(gx, gy); o.scale(c.dir * k * c.sx, k * c.sy);
  const [ax, ay] = m.anchors.ground;
  if (c.rock) {
    const [rx, ry] = c.rockAt ? m.anchors[c.rockAt] || c.rockAt : [ax, ay];
    o.translate(rx - ax, ry - ay); o.rotate(c.rock); o.translate(ax - rx, ay - ry);
  }
  o.translate(-ax, -ay);
  for (const part of c.order) {
    const p = m.parts[part]; if (!p || c.hide.includes(part)) continue;
    o.save(); partTransform(o, c, part);
    o.drawImage(IMG[CAST_DIR + p.file], p.x, p.y);
    if (part === 'nearwheels') drawWheelStuds(o, c, ['wheel2', 'wheel3']);
    if (part === 'farwheels') drawWheelStuds(o, c, ['wheel0', 'wheel1']);
    if (part === c.rig.face) drawFace(o, c);
    if (part === 'arm' && c.brush) drawBrush(o, c);
    if (part === 'arm' || (part === 'body' && !m.parts.arm)) c._hand = handPoint(o, c);
    o.restore();
  }
  if (c.kind === 'horse') { o.save(); c._string = o.getTransform().transformPoint(new DOMPoint(...m.anchors.string)); o.restore(); }
  // grade: tint toward the set light, glow for magic
  o.setTransform(1, 0, 0, 1, 0, 0);
  if (grade && grade.tint) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = grade.tint; o.fillRect(0, 0, W, H); }
  if (c.tint) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = c.tint; o.fillRect(0, 0, W, H); }
  if (grade && grade.rim) {
    o.globalCompositeOperation = 'source-atop';
    const g = o.createLinearGradient(0, 0, W, 0); g.addColorStop(0, grade.rim[0]); g.addColorStop(1, grade.rim[1]);
    o.fillStyle = g; o.fillRect(0, 0, W, H);
  }
  o.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (c.glow > 0) { ctx.save(); ctx.globalAlpha = c.glow * c.alpha; ctx.filter = 'blur(18px) brightness(1.8)'; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(OC, 0, 0); ctx.restore(); }
  ctx.globalAlpha = c.alpha; ctx.drawImage(OC, 0, 0); ctx.globalAlpha = 1;
}

function handPoint(o, c) {
  const a = c.m.anchors.hand || c.m.anchors.mouth || c.m.anchors.ground;
  return o.getTransform().transformPoint(new DOMPoint(a[0], a[1]));
}

function drawWheelStuds(o, c, ks) {
  const wb = c.m.wheels; if (!wb) return;
  for (const k of ks) {
    const w = wb[k]; if (!w) continue;
    o.save(); o.transform(w.u[0], w.u[1], w.v[0], w.v[1], w.o[0], w.o[1]);
    // u,v span 0.3 world units: the painted wheel face has radius ~1.15 in this frame
    for (let i = 0; i < 6; i++) {
      const a = c.wheel + i * TAU / 6;
      o.fillStyle = i % 2 ? '#fff3c9' : '#1c1c1c';
      o.beginPath(); o.arc(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.085, 0, TAU); o.fill();
    }
    o.restore();
  }
}

function drawBrush(o, c) {
  const a = c.m.anchors.hand; if (!a) return;
  o.save(); o.translate(a[0], a[1]); o.rotate(-0.5);
  o.lineCap = 'round'; o.strokeStyle = '#d6b07a'; o.lineWidth = 22; o.beginPath(); o.moveTo(0, 0); o.lineTo(0, 210); o.stroke();
  o.fillStyle = '#c0392b'; o.beginPath(); o.ellipse(0, 230, 16, 34, 0, 0, TAU); o.fill();
  o.restore();
}

// ------------------------------------------------------------------ painted faces
function eye(o, r, c, s, lookx, looky, far) {
  const F = c.face, open = clamp(c.eyes), happy = c.happyEyes;
  o.save(); o.scale(far ? F.eye2 || 0.6 : 1, 1);
  if (happy > 0.5) {   // ^ ^ closed happy eyes
    o.strokeStyle = '#1a0d06'; o.lineWidth = r * 0.28; o.lineCap = 'round';
    o.beginPath(); o.arc(0, -r * 0.35, r * 0.8, deg(20), deg(160)); o.stroke(); o.restore(); return;
  }
  const ry = r * 1.18;
  o.beginPath(); o.ellipse(0, 0, r * 0.92, ry, 0, 0, TAU);
  o.fillStyle = '#fffdf6'; o.fill();
  o.lineWidth = r * 0.12; o.strokeStyle = '#1a0d06'; o.stroke();
  o.save(); o.clip();
  const ix = lookx * r * 0.32, iy = looky * r * 0.3 - r * 0.05;
  const g = o.createRadialGradient(ix, iy, 0, ix, iy, r * 0.7);
  g.addColorStop(0, '#6b3a1c'); g.addColorStop(0.55, F.iris); g.addColorStop(1, '#0b0603');
  o.fillStyle = g; o.beginPath(); o.arc(ix, iy, r * 0.68, 0, TAU); o.fill();
  o.fillStyle = '#050302'; o.beginPath(); o.arc(ix, iy, r * 0.36, 0, TAU); o.fill();
  o.fillStyle = '#ffffff'; o.beginPath(); o.arc(ix - r * 0.24, iy + r * 0.3, r * 0.2, 0, TAU); o.fill();
  o.beginPath(); o.arc(ix + r * 0.2, iy - r * 0.18, r * 0.09, 0, TAU); o.fill();
  // eyelid (blink / sleepy / sad)
  const lid = 1 - open;
  if (lid > 0.01) {
    o.fillStyle = F.lid; o.fillRect(-r * 1.2, ry - 2 * ry * lid, r * 2.4, 2 * ry * lid + r);
    o.strokeStyle = '#1a0d06'; o.lineWidth = r * 0.14;
    o.beginPath(); o.moveTo(-r, ry - 2 * ry * lid); o.lineTo(r, ry - 2 * ry * lid); o.stroke();
  }
  o.restore();
  // lashes
  o.strokeStyle = '#1a0d06'; o.lineWidth = r * 0.1; o.lineCap = 'round';
  const ly = ry - 2 * ry * lid;
  for (const a of [-0.55, 0, 0.55]) { o.beginPath(); o.moveTo(r * 0.75 + a * 0.2 * r, ly * 0.9); o.lineTo(r * 1.08 + a * 0.3 * r, ly * 0.9 + r * (0.25 + a * 0.3)); o.stroke(); }
  o.restore();
}

function brow(o, r, c, side, far) {
  const F = c.face;
  o.save(); o.scale(far ? F.eye2 || 0.6 : 1, 1);
  o.translate(0, r * 1.62 + c.brow * r * 0.5); o.rotate((c.browTilt) * side * 0.5);
  o.strokeStyle = F.brow; o.lineWidth = r * (F.stache ? 0.34 : 0.24); o.lineCap = 'round';
  o.beginPath(); o.moveTo(-r * 0.75, -r * 0.05); o.quadraticCurveTo(0, r * 0.28, r * 0.75, -r * 0.05); o.stroke();
  o.restore();
}

function mouth(o, w, c) {
  const open = clamp(c.mouth), sh = c.mouthShape;   // sh: 0 'aa' wide ... 1 'oo' round
  o.lineCap = 'round'; o.lineJoin = 'round';
  if (open < 0.06) {
    o.strokeStyle = '#5a140c'; o.lineWidth = w * 0.13;
    o.beginPath(); o.moveTo(-w / 2, 0); o.quadraticCurveTo(0, -w * 0.55 * c.smile, w / 2, 0); o.stroke();
    return;
  }
  const mw = w * lerp(0.95, 0.5, sh) * (0.8 + 0.2 * open), mh = w * lerp(0.75, 0.85, sh) * open;
  o.beginPath();
  o.moveTo(-mw / 2, 0);
  o.quadraticCurveTo(0, w * 0.18 * c.smile, mw / 2, 0);          // top lip line (slight smile)
  o.quadraticCurveTo(mw * 0.45, -mh, 0, -mh);
  o.quadraticCurveTo(-mw * 0.45, -mh, -mw / 2, 0);
  o.closePath();
  o.fillStyle = '#5b0f12'; o.fill();
  o.save(); o.clip();
  o.fillStyle = '#ff7f8f'; o.beginPath(); o.ellipse(0, -mh * 0.95, mw * 0.34, mh * 0.42, 0, 0, TAU); o.fill();
  o.fillStyle = '#ffffff'; o.fillRect(-mw * 0.32, -w * 0.02, mw * 0.64, -mh * 0.18);
  o.restore();
  o.strokeStyle = '#3a0a08'; o.lineWidth = w * 0.06; o.stroke();
}

function drawFace(o, c) {
  const m = c.m, F = c.face, fr = m.frames.head;
  if (!fr) return;
  const look = c.look;
  if (c.kind === 'doll') {
    // turned dolls are round: slide the painted face around the head (yaw)
    const [hx, hy] = m.anchors.headc || fr.o, R = (m.anchors.head_r || 300) / m.ppu;
    o.save(); o.translate(hx, hy); o.scale(m.ppu, -m.ppu);
    const yaw = c.yaw;
    const feat = (dphi, dy, fn) => {
      const phi = yaw + dphi; if (Math.cos(phi) < 0.12) return;
      const rr = Math.sqrt(Math.max(0, R * R - dy * dy));
      o.save(); o.translate(Math.sin(phi) * rr, dy); o.scale(Math.cos(phi), 1); fn(); o.restore();
    };
    o.globalAlpha = c.blush;
    for (const s of [-1, 1]) feat(0.62 * s, -0.36 * R, () => { o.fillStyle = F.cheek; o.beginPath(); o.ellipse(0, 0, 0.15 * R, 0.085 * R, 0, 0, TAU); o.fill(); });
    o.globalAlpha = 1;
    for (const s of [-1, 1]) feat(0.4 * s, -0.02 * R, () => { eye(o, F.eye * R, c, s, look[0], look[1]); brow(o, F.eye * R, c, s); });
    if (F.specs) for (const s of [-1, 1]) feat(0.4 * s, -0.02 * R, () => { o.strokeStyle = '#3b2a1a'; o.lineWidth = 0.03; o.beginPath(); o.arc(0, 0, F.eye * R * 1.6, 0, TAU); o.stroke(); });
    feat(0, -0.5 * R, () => mouth(o, F.mouthW * R, c));
    if (F.stache) feat(0, -0.33 * R, () => {
      o.fillStyle = '#f7f4ee'; o.strokeStyle = '#b9b2a6'; o.lineWidth = 0.012;
      for (const s of [-1, 1]) { o.beginPath(); o.ellipse(s * 0.14 * R, 0, 0.16 * R, 0.07 * R, s * 0.28, 0, TAU); o.fill(); o.stroke(); }
    });
    o.restore(); return;
  }
  // animal toys: eyes painted on the head frame
  const [ex, ey] = m.anchors.eye;
  o.save(); o.transform(fr.u[0], fr.u[1], fr.v[0], fr.v[1], ex, ey);
  if (c.blush > 0) { o.globalAlpha = c.blush; o.fillStyle = F.cheek; o.beginPath(); o.ellipse(0.12, -0.27, 0.12, 0.07, 0, 0, TAU); o.fill(); o.globalAlpha = 1; }
  eye(o, F.eye, c, 1, look[0], look[1]); brow(o, F.eye, c, 1);
  o.restore();
  if (m.anchors.eye2 && c.kind === 'elephant') {
    const [e2x, e2y] = m.anchors.eye2;
    o.save(); o.transform(fr.u[0], fr.u[1], fr.v[0], fr.v[1], e2x, e2y); eye(o, F.eye, c, -1, look[0], look[1], true); brow(o, F.eye, c, -1, true); o.restore();
  }
  const mo = m.anchors.mouth;
  if (mo) {
    o.save(); o.transform(fr.u[0], fr.u[1], fr.v[0], fr.v[1], mo[0], mo[1]);
    if (c.kind === 'parrot') {   // the lower beak drops open
      const a = clamp(c.mouth) * 0.5;
      o.rotate(-0.3); o.fillStyle = '#5b0f12'; o.beginPath(); o.moveTo(-0.08, 0); o.lineTo(0.12, -0.02); o.lineTo(0.05, -0.08 - a * 0.18); o.closePath(); o.fill();
      o.fillStyle = '#f2a516'; o.beginPath(); o.moveTo(-0.08, -0.03 - a * 0.1); o.lineTo(0.1, -0.06 - a * 0.2); o.lineTo(-0.02, -0.12 - a * 0.22); o.closePath(); o.fill();
    } else {
      if (c.kind === 'horse') o.rotate(-0.35);
      mouth(o, F.mouthW, c);
    }
    o.restore();
  }
}

// ------------------------------------------------------------------ particles (stateless)
// emit(seed, t0, t1, rate, life, t, fn): fn(i, age01, ageSec, rnd) for each live particle
function emit(seed, t0, t1, rate, life, t, fn) {
  if (t < t0 || t > t1 + life) return;
  const iA = Math.max(0, Math.floor((t - life - t0) * rate)), iB = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let i = iA; i <= iB; i++) {
    const born = t0 + i / rate, age = t - born; if (age < 0 || age > life) continue;
    fn(i, age / life, age, k => hash(seed * 1000 + i * 7.13 + k * 3.1));
  }
}
function star(ctx, x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function sparkleBurst(ctx, seed, x, y, t, t0, n = 26, spread = 260, cols = ['#fff6b0', '#ffd23f', '#ffffff', '#ffb3e6']) {
  const a = t - t0; if (a < 0 || a > 1.6) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const r = k => hash(seed + i * 13.7 + k), ang = r(1) * TAU, sp = spread * (0.4 + r(2));
    const e = E.out(a / 1.3), px = x + Math.cos(ang) * sp * e, py = y + Math.sin(ang) * sp * e * 0.8 + 60 * a * a;
    ctx.globalAlpha = clamp(1 - a / 1.6) * (0.6 + 0.4 * Math.sin(a * 20 + i));
    ctx.fillStyle = cols[i % cols.length]; star(ctx, px, py, 9 + 14 * r(3), a * 3 + i);
  }
  ctx.restore();
}
function floatingNotes(ctx, seed, x, y, t, t0, t1, col = '#ffe066') {
  emit(seed, t0, t1, 1.6, 2.4, t, (i, u, age, r) => {
    const px = x + (r(1) - 0.5) * 80 + Math.sin(age * 3 + i) * 30, py = y - age * 110;
    ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.95; ctx.fillStyle = col; ctx.strokeStyle = '#5a2a0a'; ctx.lineWidth = 5;
    ctx.font = `800 ${46 + r(2) * 26}px "Baloo 2"`; ctx.translate(px, py); ctx.rotate(Math.sin(age * 2 + i) * 0.3);
    const g = r(3) > 0.5 ? '♪' : '♫'; ctx.strokeText(g, 0, 0); ctx.fillText(g, 0, 0); ctx.restore();
  });
}
function confetti(ctx, seed, t, t0, t1, rate = 60) {
  const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#4361ee', '#f72585', '#ff9f1c', '#80ed99'];
  emit(seed, t0, t1, rate, 4, t, (i, u, age, r) => {
    const x = r(1) * W + Math.sin(age * 2 + i) * 40, y = -40 + age * (180 + r(2) * 160);
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * (2 + r(3) * 4) + i); ctx.scale(1, Math.cos(age * 6 + i));
    ctx.globalAlpha = clamp((1 - u) * 3); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
  });
}
function fireflies(ctx, seed, t, n = 30, area = [0, 0, W, H * 0.7]) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const r = k => hash(seed + i * 9.1 + k);
    const x = area[0] + (r(1) * area[2] + Math.sin(t * 0.4 + i) * 60 + noise1(t * 0.3 + i * 5) * 80) % area[2];
    const y = area[1] + r(2) * area[3] + Math.cos(t * 0.5 + i * 2) * 40;
    const a = 0.5 + 0.5 * Math.sin(t * (1.5 + r(3)) + i * 3);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
    g.addColorStop(0, `rgba(255,244,170,${0.9 * a})`); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function fireworks(ctx, seed, t, t0, t1, rate = 1.3, area = [200, 80, 1500, 380]) {
  const cols = ['#ff4d6d', '#ffd23f', '#72efdd', '#c77dff', '#ff9f1c', '#80ffdb'];
  emit(seed, t0, t1, rate, 2.2, t, (i, u, age, r) => {
    const cx = area[0] + r(1) * area[2], cy = area[1] + r(2) * area[3], col = cols[i % cols.length];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (age < 0.45) {   // rising shell
      const k = age / 0.45; ctx.fillStyle = '#fff2c0'; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(cx, cy + (1 - E.out(k)) * 420, 4, 0, TAU); ctx.fill();
    } else {
      const k = (age - 0.45) / 1.75;
      for (let j = 0; j < 36; j++) {
        const a = j / 36 * TAU, d = E.out(k) * (170 + r(3) * 120);
        ctx.globalAlpha = (1 - k) * 0.95; ctx.fillStyle = j % 3 ? col : '#ffffff';
        const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d + 40 * k * k;
        ctx.beginPath(); ctx.arc(px, py, 6.5 * (1 - k * 0.5), 0, TAU); ctx.fill();
        ctx.globalAlpha = (1 - k) * 0.35; ctx.beginPath(); ctx.arc(px, py, 16 * (1 - k * 0.4), 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  });
}
function dustPuff(ctx, x, y, t, t0, scale = 1) {
  const a = t - t0; if (a < 0 || a > 0.9) return;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const k = a / 0.9, px = x + (i - 2) * 22 * scale * (0.5 + k), py = y - k * 30 * scale;
    ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = '#e9d8b4';
    ctx.beginPath(); ctx.arc(px, py, (12 + 26 * k) * scale, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ screen grade
function vignette(ctx, amt = 0.45, col = '0,0,0') {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${amt})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function wash(ctx, col, alpha, mode = 'source-over') {
  if (alpha <= 0) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = alpha;
  ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function godRays(ctx, x, y, t, alpha = 0.25, col = '255,236,170') {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = -0.4 + i * 0.12 + Math.sin(t * 0.3 + i) * 0.02, len = 1400;
    const g = ctx.createLinearGradient(x, y, x + Math.sin(a) * len, y + Math.cos(a) * len);
    g.addColorStop(0, `rgba(${col},${alpha * (0.5 + 0.5 * Math.sin(t * 0.7 + i * 1.7))})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(a - 0.035) * len, y + Math.cos(a - 0.035) * len); ctx.lineTo(x + Math.sin(a + 0.035) * len, y + Math.cos(a + 0.035) * len);
    ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ scene renderer
// scene = {cam, grade, chars:[Toy], over(ctx,C), under(ctx,C), screen(ctx)}
function renderScene(ctx, S) {
  const P = plate(S.cam.plate), C = camXform(P, S.cam); C.P = P;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const L = P.layers, blur = S.cam.blur || 0;
  const drawL = (name, par) => { const im = L[name]; if (!im) return; applyCam(ctx, C, par); ctx.drawImage(im, 0, 0, P.W, P.H); };
  if (blur) ctx.filter = `blur(${blur}px)`;
  drawL('bg', 0.93); drawL('mid', 0.97);
  ctx.filter = 'none';
  const chars = (S.chars || []).filter(c => c.visible);
  for (const c of chars.filter(c => c.layer === 'back').sort((a, b) => b.Y - a.Y)) drawToy(ctx, C, c, S.grade);
  if (S.underFloor) { applyCam(ctx, C); S.underFloor(ctx, C); }
  drawL('floor', 1);
  if (S.under) { applyCam(ctx, C); S.under(ctx, C); }
  for (const c of chars.filter(c => c.layer !== 'back').sort((a, b) => b.Y - a.Y)) drawToy(ctx, C, c, S.grade);
  if (S.over) { applyCam(ctx, C); S.over(ctx, C); }
  if (!S.cam.nofg) drawL('fg', 1.08);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (S.screen) S.screen(ctx, C);
  return C;
}
// world -> screen helper (after camXform)
function toScreen(C, X, Y, Z) { const [x, y] = C.P.proj(X, Y, Z); return [C.ox + x * C.s, C.oy + y * C.s]; }
