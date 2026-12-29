// Core drawing helpers: canvas, fonts, easing, colour, text, emoji.
const path = require('path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const W = 1920, H = 1080;
const FONT_DIR = path.join(__dirname, '..', '..', 'assets', 'fonts');
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Baloo2.ttf'), 'Baloo');
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Mukta-ExtraBold.ttf'), 'Mukta');
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 'Emoji');

// ------------------------------------------------------------------ math / easing
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, t0, d) => clamp((t - t0) / d);
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = (x) => Math.pow(clamp(x), 3);
const easeInOut = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeBack = (x) => { x = clamp(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeElastic = (x) => { x = clamp(x); if (x === 0 || x === 1) return x; return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1; };
const pop = (t, t0, d = 0.45) => easeBack(prog(t, t0, d));
// deterministic pseudo random
function rand(seed) { let s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); }

// ------------------------------------------------------------------ colour
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function shade(h, amt) { // amt -1..1: darker..lighter
  const [r, g, b] = hex2rgb(h);
  if (amt < 0) return rgb2hex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  return rgb2hex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
}
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
function lum(h) { const [r, g, b] = hex2rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

// ------------------------------------------------------------------ shapes
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function star(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n;
    i ? ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)) : ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); }

// ------------------------------------------------------------------ text
const FONT = 'Baloo';
function font(size, weight = 800, fam = FONT) { return `${weight} ${Math.round(size)}px ${fam}`; }

// Draw outlined text with optional drop shadow; auto-shrinks to maxW.
function text(ctx, str, x, y, o = {}) {
  let size = o.size || 60;
  ctx.save();
  ctx.font = font(size, o.weight || 800, o.family);
  if (o.maxW) {
    const w = ctx.measureText(str).width;
    if (w > o.maxW) { size *= o.maxW / w; ctx.font = font(size, o.weight || 800, o.family); }
  }
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = o.baseline || 'middle';
  ctx.lineJoin = 'round';
  if (o.shadow !== false) {
    ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,0.25)';
    if (o.stroke) { ctx.lineWidth = (o.strokeW || size * 0.16); ctx.strokeStyle = ctx.fillStyle; ctx.strokeText(str, x, y + size * 0.07); }
    ctx.fillText(str, x, y + size * 0.07);
  }
  if (o.stroke) { ctx.lineWidth = o.strokeW || size * 0.16; ctx.strokeStyle = o.stroke; ctx.strokeText(str, x, y); }
  ctx.fillStyle = o.color || '#fff';
  ctx.fillText(str, x, y);
  ctx.restore();
  return size;
}
function measure(ctx, str, size, weight = 800, fam) { ctx.save(); ctx.font = font(size, weight, fam); const w = ctx.measureText(str).width; ctx.restore(); return w; }

function emoji(ctx, ch, x, y, size, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${Math.round(size)}px Emoji`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, x, y + size * 0.05);
  ctx.restore();
}

// wrap a string into lines that fit maxW at given size
function wrap(ctx, str, size, maxW, weight = 800) {
  const words = str.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (measure(ctx, t, size, weight) > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Tokenise subtitle text and attach word timings (by order).
const norm = (s) => s.replace(/[।,!?.—\-–"'“”‘’:;()…]/g, '').trim();
function tokens(seg) {
  const toks = seg.text.split(/\s+/).filter(Boolean);
  const words = seg.words || [];
  let wi = 0;
  return toks.map((tk) => {
    const n = norm(tk);
    if (!n || wi >= words.length) return { t: tk, t0: null, t1: null };
    // find the next word that matches (allow skipping 1-2 mismatches)
    let j = wi;
    for (let k = wi; k < Math.min(words.length, wi + 3); k++) {
      const wn = norm(words[k][2]);
      if (wn && (wn === n || n.includes(wn) || wn.includes(n))) { j = k; break; }
    }
    const w = words[j]; wi = j + 1;
    // hyphenated tokens may span several TTS words
    let t1 = w[1];
    while (wi < words.length && n.includes(norm(words[wi][2])) && norm(words[wi][2]).length > 1 && !norm(tk).startsWith(norm(words[wi][2]) + norm(words[wi][2]))) {
      if (n === norm(w[2])) break;
      t1 = words[wi][1]; wi++;
    }
    return { t: tk, t0: w[0], t1 };
  });
}

// Karaoke line(s): words turn to `hi` colour as they are spoken; current word bounces.
function karaoke(ctx, seg, t, cx, cy, o = {}) {
  const size = o.size || 54, maxW = o.maxW || 1500, lh = size * (o.lh || 1.28);
  const toks = tokens(seg);
  ctx.save();
  ctx.font = font(size);
  const sp = Math.max(measure(ctx, ' ', size), size * 0.3);
  // layout
  const lines = []; let cur = [], cw = 0;
  for (const tk of toks) {
    const w = measure(ctx, tk.t, size);
    if (cw + w > maxW && cur.length) { lines.push({ items: cur, w: cw - sp }); cur = []; cw = 0; }
    cur.push({ ...tk, w }); cw += w + sp;
  }
  if (cur.length) lines.push({ items: cur, w: cw - sp });
  const y0 = cy - (lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => {
    let x = cx - ln.w / 2;
    for (const it of ln.items) {
      const said = it.t0 !== null && t >= it.t0;
      const active = it.t0 !== null && t >= it.t0 && t < (it.t1 || it.t0 + 0.3) + 0.05;
      const k = active ? 1 + 0.08 * Math.sin(Math.PI * clamp((t - it.t0) / Math.max(0.15, (it.t1 - it.t0)))) : 1;
      ctx.save();
      ctx.translate(x + it.w / 2, y0 + li * lh);
      ctx.scale(k, k);
      ctx.translate(0, active ? -size * 0.06 : 0);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      if (o.stroke) { ctx.lineWidth = o.strokeW || size * 0.18; ctx.strokeStyle = o.stroke; ctx.strokeText(it.t, 0, 0); }
      ctx.fillStyle = said ? (o.hi || '#e53935') : (o.color || '#333');
      ctx.fillText(it.t, 0, 0);
      ctx.restore();
      x += it.w + sp;
    }
  });
  ctx.restore();
  return lines.length;
}

module.exports = {
  W, H, createCanvas, clamp, lerp, prog, smooth, easeOut, easeIn, easeInOut, easeBack, easeElastic, pop, rand,
  hex2rgb, rgb2hex, shade, mix, rgba, lum, rrect, star, ellipse, font, text, measure, emoji, wrap, tokens, karaoke,
};
