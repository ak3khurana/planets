// ============================================================================
//  lib.js — utilities, textures and storybook drawing primitives
//  Style study: mid-century geometric picture-book (flat shapes, translucent
//  facets, stipple/airbrush grain, spiral clouds, stacked-triangle trees).
// ============================================================================
const W = 1920, H = 1080, FPS = 30;
const TAU = Math.PI * 2;

// ---------- math / easing ---------------------------------------------------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const ease = {
  io: t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  o: t => 1 - Math.pow(1 - clamp(t), 3),
  i: t => Math.pow(clamp(t), 3),
  o5: t => 1 - Math.pow(1 - clamp(t), 5),
  back: t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => { t = clamp(t); if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1; },
  sine: t => .5 - .5 * Math.cos(Math.PI * clamp(t)),
};
// window: rises a..b, holds, falls c..d
const win = (t, a, b, c, d) => t < a || t > d ? 0 : t < b ? ease.io(inv(a, b, t)) : t <= c ? 1 : 1 - ease.io(inv(c, d, t));
// damped spring response to an impulse at t0 (0 before)
const springImp = (t, t0, f = 3, z = 4) => t < t0 ? 0 : Math.exp(-(t - t0) * z) * Math.sin((t - t0) * f * TAU);
// damped step: goes 0->1 with overshoot after t0
const springStep = (t, t0, f = 2.2, z = 5) => t < t0 ? 0 : 1 - Math.exp(-(t - t0) * z) * Math.cos((t - t0) * f * TAU);

// ---------- deterministic random & noise -----------------------------------
function RNG(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i) => { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i) * 2 - 1, hash(i + 1) * 2 - 1, u); }
const fbm = (x) => noise1(x) * .6 + noise1(x * 2.1 + 7) * .3 + noise1(x * 4.3 + 13) * .1;

// ---------- colour -----------------------------------------------------------
function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function rgb2hex(r) { return '#' + r.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function mixc(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => lerp(v, B[i], t))); }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
const shade = (h, t) => t > 0 ? mixc(h, '#ffffff', t) : mixc(h, '#0b0a1a', -t);

const PAL = {
  night0: '#0d1633', night1: '#17234d', night2: '#24386e', night3: '#3a4f8a',
  teal0: '#143f45', teal1: '#1f5d5c', teal2: '#2f7f73', teal3: '#58a58a',
  green0: '#173f2c', green1: '#245f3b', green2: '#3c8a4c', green3: '#7cb65a', lime: '#b9d466',
  mustard: '#e8b43d', yellow: '#f5d56b', cream: '#f4e8cf', paper: '#efe3c8',
  coral: '#ea6a40', orange: '#f29043', red: '#c9383a', wine: '#8f2437', magenta: '#b33b78',
  purple: '#6a3a7c', plum: '#4a2859', ink: '#15121f', stone: '#c9a57a', stone2: '#a8825b',
  moon: '#f6ecd0', moonShade: '#d9c79b', gold: '#f2c14e', navyCloth: '#1f2d5c',
};

// ---------- canvas helpers --------------------------------------------------
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
function poly(ctx, pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
// smooth closed curve through points (Catmull-Rom -> Bezier)
function blob(ctx, pts, close = true, tension = 1) {
  const n = pts.length; ctx.beginPath();
  const P = i => pts[close ? (i + n) % n : clamp(i, 0, n - 1)];
  ctx.moveTo(P(0)[0], P(0)[1]);
  const m = close ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6 * tension, p1[1] + (p2[1] - p0[1]) / 6 * tension,
      p2[0] - (p3[0] - p1[0]) / 6 * tension, p2[1] - (p3[1] - p1[1]) / 6 * tension, p2[0], p2[1]);
  }
  if (close) ctx.closePath();
}
function glow(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(.35, rgba(col, a * .35)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- textures --------------------------------------------------------
const TEX = {};
function buildTextures() {
  // film/paper grain (3 frames for "boil")
  TEX.grain = [];
  for (let k = 0; k < 3; k++) {
    const c = mk(W, H), x = c.getContext('2d'); const id = x.createImageData(W, H); const r = RNG(99 + k);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 70; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); TEX.grain.push(c);
  }
  // facet tile: translucent overlapping triangles (the book's signature)
  TEX.facet = [];
  for (let k = 0; k < 3; k++) {
    const s = 360, c = mk(s, s), x = c.getContext('2d'), r = RNG(500 + k);
    for (let i = 0; i < 38; i++) {
      const cx = r() * s, cy = r() * s, L = 40 + r() * 160, a0 = r() * TAU;
      x.fillStyle = r() < .5 ? `rgba(255,255,255,${.04 + r() * .07})` : `rgba(10,5,30,${.04 + r() * .08})`;
      for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
        poly(x, [[cx + ox, cy + oy], [cx + ox + Math.cos(a0) * L, cy + oy + Math.sin(a0) * L], [cx + ox + Math.cos(a0 + .5 + r() * .6) * L * .8, cy + oy + Math.sin(a0 + .5 + r() * .6) * L * .8]]); x.fill();
      }
    }
    TEX.facet.push(c);
  }
  // stipple/speckle tile
  { const s = 256, c = mk(s, s), x = c.getContext('2d'), r = RNG(77);
    for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? `rgba(255,255,255,${r() * .16})` : `rgba(0,0,20,${r() * .2})`; x.fillRect(r() * s, r() * s, 1 + r() * 1.6, 1 + r() * 1.6); }
    TEX.speck = c; }
}
let _patCache = new Map();
function pat(ctx, canvas, key) { if (!_patCache.has(key)) _patCache.set(key, ctx.createPattern(canvas, 'repeat')); return _patCache.get(key); }
// fill current path with facets + speckle (call after ctx.fill of base colour)
function texturize(ctx, k = 0, strength = 1, scale = 1) {
  ctx.save(); ctx.globalAlpha = strength;
  const p = pat(ctx, TEX.facet[k % 3], 'facet' + (k % 3)); p.setTransform(new DOMMatrix().scale(scale));
  ctx.fillStyle = p; ctx.fill();
  const q = pat(ctx, TEX.speck, 'speck'); ctx.fillStyle = q; ctx.globalAlpha = strength * .8; ctx.fill();
  ctx.restore();
}
function fillTex(ctx, col, k = 0, strength = 1, scale = 1) { ctx.fillStyle = col; ctx.fill(); texturize(ctx, k, strength, scale); }

// airbrush stipple: dots scattered with a density ramp (pre-render only)
function stipple(ctx, x0, y0, w, h, col, n, dir = 'down', r = RNG(3), size = 1.6) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    let u = r(), v = r();
    let d = dir === 'down' ? v : dir === 'up' ? 1 - v : dir === 'radial' ? 1 - Math.hypot(u - .5, v - .5) * 2 : 1;
    if (r() > Math.pow(clamp(d), 1.6)) continue;
    const s = size * (.5 + r());
    ctx.fillRect(x0 + u * w, y0 + v * h, s, s);
  }
}

// ---------- pattern tiles for fabrics ---------------------------------------
function tile(w, h, fn) { const c = mk(w, h); fn(c.getContext('2d'), w, h); return c; }
const TILES = {};
function buildTiles() {
  TILES.zigzag = (bg, fg) => tile(36, 24, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 16); x.lineTo(9, 6); x.lineTo(18, 16); x.lineTo(27, 6); x.lineTo(36, 16); x.stroke(); });
  TILES.diamond = (bg, fg, fg2) => tile(40, 40, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; poly(x, [[20, 4], [34, 20], [20, 36], [6, 20]]); x.fill(); if (fg2) { x.fillStyle = fg2; poly(x, [[20, 13], [27, 20], [20, 27], [13, 20]]); x.fill(); } });
  TILES.floral = (bg, petal, leaf) => tile(64, 64, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h);
    const fl = (cx, cy, s) => { x.fillStyle = leaf; x.beginPath(); x.ellipse(cx + 6 * s, cy + 5 * s, 5 * s, 2.5 * s, .6, 0, TAU); x.fill(); x.fillStyle = petal; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.beginPath(); x.ellipse(cx + Math.cos(a) * 3.2 * s, cy + Math.sin(a) * 3.2 * s, 2.6 * s, 1.8 * s, a, 0, TAU); x.fill(); } x.fillStyle = PAL.mustard; x.beginPath(); x.arc(cx, cy, 1.4 * s, 0, TAU); x.fill(); };
    fl(16, 16, 1.2); fl(48, 46, 1.2); fl(50, 12, .8); fl(14, 50, .8); });
  TILES.starDiamond = (bg, fg, acc) => tile(56, 56, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg;
    const st = (cx, cy, s) => { poly(x, [[cx, cy - s], [cx + s * .28, cy - s * .28], [cx + s, cy], [cx + s * .28, cy + s * .28], [cx, cy + s], [cx - s * .28, cy + s * .28], [cx - s, cy], [cx - s * .28, cy - s * .28]]); x.fill(); };
    st(14, 14, 9); st(42, 42, 9); x.fillStyle = acc; poly(x, [[42, 8], [48, 14], [42, 20], [36, 14]]); x.fill(); poly(x, [[14, 36], [20, 42], [14, 48], [8, 42]]); x.fill(); });
  TILES.stripes = (bg, fg, w0 = 10) => tile(w0 * 2, 8, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.fillRect(0, 0, w0, h); });
  TILES.knit = (bg, fg) => tile(28, 28, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 2.5; for (let j = 0; j < 2; j++) { x.beginPath(); x.moveTo(2, 4 + j * 14); x.lineTo(7, 11 + j * 14); x.lineTo(12, 4 + j * 14); x.moveTo(16, 4 + j * 14); x.lineTo(21, 11 + j * 14); x.lineTo(26, 4 + j * 14); x.stroke(); } });
  TILES.greekKey = (bg, fg) => tile(40, 40, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 4; x.lineCap = 'square'; x.beginPath(); x.moveTo(4, 36); x.lineTo(4, 4); x.lineTo(32, 4); x.lineTo(32, 28); x.lineTo(14, 28); x.lineTo(14, 14); x.lineTo(22, 14); x.stroke(); x.beginPath(); x.moveTo(4, 36); x.lineTo(40, 36); x.stroke(); });
}
const _tileCache = new Map();
function fab(ctx, name, ...args) { const key = name + args.join(','); if (!_tileCache.has(key)) _tileCache.set(key, TILES[name](...args)); return pat(ctx, _tileCache.get(key), 'T' + key); }
function fillPattern(ctx, name, args, m) { const p = fab(ctx, name, ...args); p.setTransform(m || new DOMMatrix()); ctx.fillStyle = p; ctx.fill(); }

// ---------- storybook primitives -------------------------------------------
// spiral cloud strand (book-style): a wavy ribbon with curled ends
function spiralCloud(ctx, x, y, len, s, col, a = .85) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = rgba(col, a); ctx.lineCap = 'round';
  const curl = (cx, cy, r, dir) => { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, ang = dir * t * TAU * 1.6, rr = r * (1 - t * .85); const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); };
  ctx.lineWidth = 7;
  // body band
  ctx.fillStyle = rgba(col, a * .55);
  ctx.beginPath(); ctx.moveTo(0, 0);
  const n = Math.max(2, Math.round(len / 60));
  for (let i = 0; i < n; i++) { ctx.quadraticCurveTo(i * 60 + 30, -26, i * 60 + 60, 0); }
  ctx.lineTo(n * 60, 18); for (let i = n; i > 0; i--) ctx.quadraticCurveTo(i * 60 - 30, 40, i * 60 - 60, 18); ctx.closePath(); ctx.fill();
  for (let i = 0; i < n; i++) curl(i * 60 + 30, 6, 20, i % 2 ? 1 : -1);
  ctx.restore();
}
// stacked-triangle conifer (chevrons)
function chevronTree(ctx, x, y, w, h, c1, c2, tiers = 4) {
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers, ty = y - h * t0, tw = w * (1 - t0 * .55), th = h / tiers * 1.6;
    ctx.fillStyle = c1; poly(ctx, [[x, ty - th], [x + tw / 2, ty], [x - tw / 2, ty]]); ctx.fill();
    ctx.strokeStyle = c2; ctx.lineWidth = Math.max(1.5, w * .035);
    for (let k = 1; k <= 3; k++) { const f = k / 4; ctx.beginPath(); ctx.moveTo(x - tw / 2 * f, ty - th * (1 - f) * .2 - 2); ctx.lineTo(x, ty - th * f * .9); ctx.lineTo(x + tw / 2 * f, ty - th * (1 - f) * .2 - 2); ctx.stroke(); }
  }
}
// cypress / flame tree with stripes
function cypress(ctx, x, y, w, h, c1, c2) {
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.bezierCurveTo(x + w * .7, y - h * .6, x + w * .6, y - h * .1, x + w * .12, y);
  ctx.lineTo(x - w * .12, y); ctx.bezierCurveTo(x - w * .6, y - h * .1, x - w * .7, y - h * .6, x, y - h); ctx.closePath();
  ctx.fillStyle = c1; ctx.fill(); texturize(ctx, 1, .8);
  ctx.save(); ctx.clip(); ctx.strokeStyle = c2; ctx.lineWidth = w * .05;
  for (let i = 0; i < 9; i++) { const yy = y - h * (i + .5) / 9; ctx.beginPath(); ctx.moveTo(x - w, yy + w * .35); ctx.lineTo(x, yy); ctx.lineTo(x + w, yy + w * .35); ctx.stroke(); }
  ctx.restore();
}
// lollipop tree with stipple crown
function roundTree(ctx, x, y, r, trunkH, c1, c2, r0 = RNG(5)) {
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = r * .09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - trunkH); ctx.moveTo(x, y - trunkH * .55); ctx.lineTo(x + r * .35, y - trunkH * .85); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - trunkH - r * .6, r, 0, TAU); ctx.fillStyle = c1; ctx.fill();
  ctx.save(); ctx.clip(); stipple(ctx, x - r, y - trunkH - r * 1.6, r * 2, r * 2, c2, r * r * .9, 'radial', r0, 1.8); ctx.restore();
}
// big leaf (pointed ellipse) with midrib
function leaf(ctx, x, y, len, wid, ang, col, rib) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * .5, -wid, len, 0); ctx.quadraticCurveTo(len * .5, wid, 0, 0); ctx.fillStyle = col; ctx.fill();
  if (rib) { ctx.strokeStyle = rib; ctx.lineWidth = Math.max(1, wid * .12); ctx.beginPath(); ctx.moveTo(len * .08, 0); ctx.lineTo(len * .85, 0); ctx.stroke(); }
  ctx.restore();
}
// five-petal flower
function flower(ctx, x, y, r, col, center = PAL.mustard, rot = 0) {
  ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) { const a = rot + i / 5 * TAU; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .55, r * .33, a, 0, TAU); ctx.fill(); }
  ctx.fillStyle = center; ctx.beginPath(); ctx.arc(x, y, r * .22, 0, TAU); ctx.fill();
}
// 4-point twinkle star
function star4(ctx, x, y, r, col, a = 1, thin = .18) {
  ctx.fillStyle = rgba(col, a);
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r * thin, y - r * thin, x + r, y); ctx.quadraticCurveTo(x + r * thin, y + r * thin, x, y + r);
  ctx.quadraticCurveTo(x - r * thin, y + r * thin, x - r, y); ctx.quadraticCurveTo(x - r * thin, y - r * thin, x, y - r); ctx.fill();
}
// sunburst (book-style): disc + alternating rays + faceted hexagon core
function sunburst(ctx, x, y, r, t, opts = {}) {
  const c1 = opts.c1 || PAL.coral, c2 = opts.c2 || PAL.yellow, core = opts.core || '#d9433f';
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .08);
  glow(ctx, 0, 0, r * 2.2, '#ffb347', .55);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = c1; ctx.fill(); texturize(ctx, 2, .8);
  ctx.fillStyle = c2; const n = 24;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, w = TAU / n * .32, r0 = r * .38, r1 = r * (i % 2 ? .86 : .97);
    poly(ctx, [[Math.cos(a - w * .4) * r0, Math.sin(a - w * .4) * r0], [Math.cos(a - w) * r1, Math.sin(a - w) * r1], [Math.cos(a + w) * r1, Math.sin(a + w) * r1], [Math.cos(a + w * .4) * r0, Math.sin(a + w * .4) * r0]]); ctx.fill(); }
  const hx = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; hx.push([Math.cos(a) * r * .36, Math.sin(a) * r * .36]); }
  poly(ctx, hx); ctx.fillStyle = core; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; poly(ctx, [[0, 0], hx[0], hx[1]]); ctx.fill(); poly(ctx, [[0, 0], hx[3], hx[4]]); ctx.fill();
  ctx.fillStyle = 'rgba(60,0,40,.25)'; poly(ctx, [[0, 0], hx[1], hx[2]]); ctx.fill(); poly(ctx, [[0, 0], hx[4], hx[5]]); ctx.fill();
  star4(ctx, 0, 0, r * .2, '#7a2a8a', .9, .12);
  ctx.restore();
}

// ---------- the Moon --------------------------------------------------------
// phase: 0 new .. 0.5 full .. 1 new (waxing lit on side `ang` direction)
// opts.earthshine: 0..1 faint glow of unlit part ; opts.outline: golden dashed full circle
function moonPath(ctx, r, phase) {
  const ph = phase * TAU; const k = r * Math.cos(ph); // terminator half-width
  const waxing = phase <= .5;
  ctx.beginPath();
  if (waxing) { ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); ctx.ellipse(0, 0, Math.abs(k), r, 0, Math.PI / 2, -Math.PI / 2, k > 0); }
  else { ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5, false); ctx.ellipse(0, 0, Math.abs(k), r, 0, -Math.PI / 2, Math.PI / 2, k > 0); }
  ctx.closePath();
}
const MOON_MARIA = (() => { const r = RNG(12), a = []; for (let i = 0; i < 9; i++) a.push([r() * 1.2 - .6, r() * 1.2 - .6, .12 + r() * .22, r() * TAU]); return a; })();
function moonSurface(ctx, r, lit = true) {
  // maria & craters as flat shapes, book-like
  ctx.fillStyle = lit ? 'rgba(170,150,110,.35)' : 'rgba(255,255,255,.025)';
  for (const [x, y, s, a] of MOON_MARIA) { ctx.beginPath(); ctx.ellipse(x * r, y * r, s * r, s * r * .7, a, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = lit ? 'rgba(150,120,80,.35)' : 'rgba(255,255,255,.02)'; ctx.lineWidth = r * .015;
  const rr = RNG(31); for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc((rr() * 1.5 - .75) * r, (rr() * 1.5 - .75) * r, r * (.03 + rr() * .06), 0, TAU); ctx.stroke(); }
}
function drawMoon(ctx, x, y, r, phase, ang = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const litFrac = .5 - .5 * Math.cos(phase * TAU);
  if (o.halo !== false) { glow(ctx, 0, 0, r * (2.4 + litFrac), '#fff3c4', .28 + litFrac * .25); }
  // unlit disc (earthshine)
  const es = o.earthshine || 0;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = rgba(mixc('#1a2550', '#5a6ea8', es), o.dark == null ? .9 : o.dark); ctx.fill();
  if (es > 0) { ctx.save(); ctx.clip(); moonSurface(ctx, r, false); glow(ctx, r * .2, 0, r * 1.3, '#9fb4ff', es * .25); ctx.restore(); }
  // lit part
  moonPath(ctx, r, phase); ctx.save(); ctx.clip();
  const g = ctx.createRadialGradient(r * .3, -r * .3, r * .1, 0, 0, r * 1.1); g.addColorStop(0, '#fffaf0'); g.addColorStop(.7, PAL.moon); g.addColorStop(1, PAL.moonShade);
  ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); texturize(ctx, 0, .5, r / 200);
  moonSurface(ctx, r, true); ctx.restore();
  if (o.outline > 0) {
    ctx.save(); ctx.strokeStyle = rgba('#ffd873', o.outline); ctx.lineWidth = Math.max(2, r * .035); ctx.setLineDash([r * .09, r * .07]);
    ctx.lineDashOffset = -(o.t || 0) * r * .3; ctx.beginPath(); ctx.arc(0, 0, r * 1.06, 0, TAU); ctx.stroke(); ctx.restore();
    glow(ctx, 0, 0, r * 1.6, '#ffd873', o.outline * .25);
  }
  ctx.restore();
}
// lit sphere seen under a directional light (for study ball & diagrams): lightAng = direction TO the light in screen plane,
// viewPhase: 0..1 how much of lit hemisphere faces viewer (0.5 = half-lit side view, 1 = full)
function litBall(ctx, x, y, r, lightAng, frac, opts = {}) {
  // frac: illuminated fraction seen (0..1). Convert to phase angle for moonPath; lit side toward lightAng.
  const phase = Math.acos(clamp(1 - 2 * frac, -1, 1)) / TAU; // 0..0.5
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = opts.dark || '#2a2f4a'; ctx.fill();
  ctx.rotate(lightAng); moonPath(ctx, r, phase); ctx.save(); ctx.clip(); ctx.rotate(-lightAng);
  const g = ctx.createRadialGradient(Math.cos(lightAng) * r * .5, Math.sin(lightAng) * r * .5, r * .05, 0, 0, r * 1.05);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.6, opts.lit || '#f3ecdf'); g.addColorStop(1, opts.litEdge || '#cfc3ad');
  ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  ctx.rotate(-lightAng);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = Math.max(1, r * .04); ctx.strokeStyle = 'rgba(20,20,40,.35)'; ctx.stroke();
  ctx.restore();
}

// ---------- text ------------------------------------------------------------
function textFx(ctx, str, x, y, size, o = {}) {
  ctx.save(); ctx.font = `${o.weight || 800} ${size}px ${o.font || 'Nunito'}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  if (o.letterSpacing) ctx.letterSpacing = o.letterSpacing + 'px';
  if (o.shadow !== false) { ctx.fillStyle = rgba('#0b0820', .55 * (o.alpha ?? 1)); ctx.fillText(str, x + size * .04, y + size * .06); }
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.strokeW || size * .14; ctx.strokeStyle = rgba(o.stroke, o.alpha ?? 1); ctx.strokeText(str, x, y); }
  ctx.fillStyle = rgba(o.color || '#ffffff', o.alpha ?? 1); ctx.fillText(str, x, y);
  ctx.restore();
}
