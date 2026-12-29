// Core helpers: canvas, fonts, maths, easing, deterministic noise, colour.
const path = require('path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

const W = 1920, H = 1080, FPS = 24;
const ROOT = path.join(__dirname, '..', '..');
const FONT_DIR = path.join(ROOT, 'assets', 'fonts');
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Baloo2.ttf'), 'Baloo');
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Mukta-ExtraBold.ttf'), 'Mukta');

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, t0, d) => clamp((t - t0) / d);
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = (x) => Math.pow(clamp(x), 3);
const easeInOut = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeBack = (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeElastic = (x) => { x = clamp(x); if (x === 0 || x === 1) return x; return Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1; };
const EASE = { linear: (x) => clamp(x), smooth, smoother, out: easeOut, in: easeIn, inout: easeInOut, back: easeBack, elastic: easeElastic };

// deterministic hash noise
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); }
function hash2(a, b) { return hash(a * 57.0 + b * 131.0); }
function vnoise(x, seed = 0) { // smooth 1D value noise in [-1,1]
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 101.3), hash(i + 1 + seed * 101.3), u) * 2 - 1;
}
function fbm(x, seed = 0) { return 0.6 * vnoise(x, seed) + 0.3 * vnoise(x * 2.03, seed + 7) + 0.1 * vnoise(x * 4.1, seed + 13); }

// keyframe track: [[t, value, ease?], ...] -> value at t (numbers or arrays)
function track(keys, t, def) {
  if (!keys || !keys.length) return def;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      const u = (EASE[e || 'inout'] || easeInOut)((t - t0) / Math.max(1e-6, t1 - t0));
      if (Array.isArray(v0)) return v0.map((a, k) => lerp(a, v1[k], u));
      if (typeof v0 === 'number') return lerp(v0, v1, u);
      return u < 0.5 ? v0 : v1;
    }
  }
  return keys[keys.length - 1][1];
}

function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''); }
function shade(h, amt) { const [r, g, b] = hex2rgb(h); if (amt < 0) return rgb2hex(r * (1 + amt), g * (1 + amt), b * (1 + amt)); return rgb2hex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt); }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
function mix(h1, h2, t) { const a = hex2rgb(h1), b = hex2rgb(h2); return rgb2hex(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)); }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

module.exports = { W, H, FPS, ROOT, createCanvas, loadImage, clamp, lerp, prog, smooth, smoother, easeOut, easeIn, easeInOut, easeBack, easeElastic, EASE,
  hash, hash2, vnoise, fbm, track, hex2rgb, rgb2hex, shade, rgba, mix, roundRect };
