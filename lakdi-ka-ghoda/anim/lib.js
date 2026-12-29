// ---------------------------------------------------------------- utils --
const W = 1920, H = 1080;
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const easeOutBack = (u) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const easeInOut = (u) => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const easeOut = (u) => 1 - Math.pow(1 - u, 3);
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); }
function hash2(a, b) { return hash(a * 57.31 + b * 113.17); }
function vnoise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); }
function fbm(x, oct = 4) { let a = 0.5, s = 0, n = 0; for (let k = 0; k < oct; k++) { s += a * vnoise(x); n += a; x *= 2.03; a *= 0.5; } return s / n; }
function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
function mixc(a, b, u) { const A = hex(a), B = hex(b); return `rgb(${Math.round(lerp(A[0], B[0], u))},${Math.round(lerp(A[1], B[1], u))},${Math.round(lerp(A[2], B[2], u))})`; }
function rgba(c, a) { const A = hex(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; }
function hsl(h, s, l, a = 1) { return `hsla(${h},${s}%,${l}%,${a})`; }

// ------------------------------------------------------------- timeline --
const SONGD = window.SONG, EVENTS = window.EVENTS;
const EIGHTH = SONGD.eighth, BARD = SONGD.bar, BEAT = EIGHTH * 3;
const SECT = {}; SONGD.sections.forEach(s => SECT[s.name] = s);
const VIDEO_DUR = SONGD.duration + 3.0;
function sectionAt(t) { let r = SONGD.sections[0]; for (const s of SONGD.sections) if (t >= s.t0) r = s; return r; }
const beatPhase = (t) => ((t / BEAT) % 1 + 1) % 1;
const barPhase = (t) => ((t / BARD) % 1 + 1) % 1;

// horse speed profile (world px / s) -> world x by integration
const SPEED_KEYS = [
  [0, 0], [4.8, 0], [6.0, 380], [10, 360], [30, 360], [31.2, 720], [50, 720], [51, 560], [60, 520], [60.8, 380],
  [80, 360], [81, 640], [100, 620], [101.2, 220], [110, 200], [111, 0], [112.4, 0], [113.2, 700], [137.5, 700],
  [139.5, 260], [141, 0], [200, 0]];
function speedAt(t) {
  for (let i = 0; i < SPEED_KEYS.length - 1; i++) {
    const [a, va] = SPEED_KEYS[i], [b, vb] = SPEED_KEYS[i + 1];
    if (t >= a && t < b) return lerp(va, vb, easeInOut((t - a) / (b - a)));
  }
  return 0;
}
const WX_DT = 1 / 240, WX = [0];
for (let i = 1; i < (VIDEO_DUR + 2) / WX_DT; i++) WX.push(WX[i - 1] + speedAt(i * WX_DT) * WX_DT);
function worldX(t) { const f = clamp(t / WX_DT, 0, WX.length - 2), i = Math.floor(f); return lerp(WX[i], WX[i + 1], f - i); }

// events helpers
const evOf = (kind) => EVENTS.filter(e => e.kind === kind);

// --------------------------------------------------------- draw helpers --
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); }
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); }
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(0.35, rgba(color, a * 0.45)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); return g;
}
function star4(ctx, x, y, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function sparkle(ctx, x, y, r, a, color = '#fff6d0') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; glow(ctx, x, y, r * 2.2, color, 0.6);
  ctx.fillStyle = '#ffffff'; star4(ctx, x, y, r, 0); ctx.fill(); ctx.restore();
}
// make an offscreen canvas
function off(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
