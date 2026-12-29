// Shared drawing helpers for the SALT & LIGHT renderer.
import { GlobalFonts } from '@napi-rs/canvas';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const W = 1920, H = 1080;
const here = path.dirname(fileURLToPath(import.meta.url));
const fontDir = path.join(here, '..', 'assets', 'fonts');
for (const [file, fam] of [
  ['Fredoka-Bold.ttf', 'Fredoka Bold'], ['Fredoka-Medium.ttf', 'Fredoka Medium'],
  ['Nunito-ExtraBold.ttf', 'Nunito ExtraBold'], ['Nunito-SemiBold.ttf', 'Nunito SemiBold'],
  ['Lora-Medium.ttf', 'Lora Medium'], ['Caveat-Bold.ttf', 'Caveat Bold'], ['Cinzel-Bold.ttf', 'Cinzel Bold'],
  ['SpecialElite.ttf', 'Special Elite'], ['BebasNeue.ttf', 'Bebas Neue'],
]) GlobalFonts.registerFromPath(path.join(fontDir, file), fam);

export const F = {
  title: (s) => `${s}px "Fredoka Bold"`,
  med: (s) => `${s}px "Fredoka Medium"`,
  body: (s) => `${s}px "Nunito ExtraBold"`,
  body2: (s) => `${s}px "Nunito SemiBold"`,
  serif: (s) => `${s}px "Lora Medium"`,
  hand: (s) => `${s}px "Caveat Bold"`,
  royal: (s) => `${s}px "Cinzel Bold"`,
  type: (s) => `${s}px "Special Elite"`,
  bebas: (s) => `${s}px "Bebas Neue"`,
};

export const C = {
  gold: '#FFC24B', navy: '#0E1B3D', cyan: '#3FE0FF', green: '#4CC38A', coral: '#FF6B6B',
  ink: '#1D2340', paper: '#F4E9D4', white: '#FFFFFF', red: '#E8484F',
};

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outElastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};
export const prog = (t, start, dur) => clamp((t - start) / dur);

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hash(n) { const r = rng(n * 9301 + 49297); r(); return r(); }

export function rgba(hex, a = 1) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function mix(h1, h2, t) {
  const p = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const a = p(h1), b = p(h2);
  const c = a.map((v, i) => Math.round(lerp(v, b[i], t)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
export function shade(hex, amt) { return amt >= 0 ? mix(hex, '#ffffff', amt) : mix(hex, '#000000', -amt); }

export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
export function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); }
export function ellipse(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); }

export function linGrad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  return gr;
}
export function radGrad(g, x, y, r0, r1, stops) {
  const gr = g.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  return gr;
}

export function wrap(g, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function text(g, str, x, y, { font = F.body(40), color = '#fff', align = 'center', base = 'middle', alpha = 1, shadow = null, stroke = null, strokeW = 0, spacing = 0 } = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = font; g.textAlign = align; g.textBaseline = base;
  if (spacing) { try { g.letterSpacing = `${spacing}px`; } catch { /* unsupported */ } }
  if (shadow) { g.shadowColor = shadow.color; g.shadowBlur = shadow.blur; g.shadowOffsetX = shadow.x || 0; g.shadowOffsetY = shadow.y || 0; }
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = strokeW; g.strokeText(str, x, y); }
  g.fillStyle = color; g.fillText(str, x, y);
  g.restore();
}

export function paragraph(g, str, x, y, maxW, lineH, opts = {}) {
  g.save(); g.font = opts.font || F.body(40);
  const lines = wrap(g, str, maxW); g.restore();
  const y0 = opts.valign === 'middle' ? y - ((lines.length - 1) * lineH) / 2 : y;
  lines.forEach((l, i) => text(g, l, x, y0 + i * lineH, opts));
  return lines.length;
}

export function cue(scene, name) {
  const c = scene.cues.find((q) => q.name === name);
  return c ? c.t : Infinity;
}
export function cueP(scene, name, t, dur = 0.6, fn = ease.out) { return fn(prog(t, cue(scene, name), dur)); }

export function vignette(g, strength = 0.55, color = '0,0,0') {
  g.fillStyle = radGrad(g, W / 2, H / 2, H * 0.35, H * 1.05, [[0, `rgba(${color},0)`], [1, `rgba(${color},${strength})`]]);
  g.fillRect(0, 0, W, H);
}

export function stars(g, t, n = 160, seed = 1, yMax = H * 0.65, alpha = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * yMax, s = r() * 2.2 + 0.4, ph = r() * 6.28, sp = 0.5 + r() * 2;
    const a = (0.45 + 0.55 * Math.sin(t * sp + ph)) * alpha;
    g.fillStyle = `rgba(255,250,235,${a})`;
    circle(g, x, y, s); g.fill();
  }
}

export function glowCircle(g, x, y, r, color, a = 1) {
  g.fillStyle = radGrad(g, x, y, 0, r, [[0, rgba(color, a)], [1, rgba(color, 0)]]);
  circle(g, x, y, r); g.fill();
}

export function lightRays(g, x, y, t, color = '#FFE7A3', n = 14, len = 1400, alpha = 0.18, speed = 0.05) {
  g.save(); g.translate(x, y); g.rotate(t * speed);
  for (let i = 0; i < n; i++) {
    g.rotate((Math.PI * 2) / n);
    g.fillStyle = linGrad(g, 0, 0, len, 0, [[0, rgba(color, alpha)], [1, rgba(color, 0)]]);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(len, -len * 0.09); g.lineTo(len, len * 0.09); g.closePath(); g.fill();
  }
  g.restore();
}

export function particles(g, t, { n = 40, seed = 3, color = '#FFE7A3', size = 3, speed = 20, alpha = 0.6, area = [0, 0, W, H], drift = 1 } = {}) {
  const r = rng(seed);
  const [ax, ay, aw, ah] = area;
  for (let i = 0; i < n; i++) {
    const x0 = r() * aw, y0 = r() * ah, s = size * (0.4 + r()), sp = speed * (0.5 + r()), ph = r() * 6.28;
    const y = ay + ((y0 - t * sp) % ah + ah) % ah;
    const x = ax + x0 + Math.sin(t * 0.6 * drift + ph) * 20;
    const a = alpha * (0.4 + 0.6 * Math.sin(t * 1.5 + ph) ** 2);
    glowCircle(g, x, y, s * 3, color, a);
  }
}

export function hologramGrid(g, t, color = C.cyan) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#071029'], [0.6, '#0B1A3F'], [1, '#081230']]);
  g.fillRect(0, 0, W, H);
  g.save();
  g.strokeStyle = rgba(color, 0.08); g.lineWidth = 1;
  const off = (t * 20) % 60;
  for (let x = -60 + off; x < W + 60; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = -60 + off; y < H + 60; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // perspective floor
  g.strokeStyle = rgba(color, 0.12);
  for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(W / 2 + i * 40, H * 0.72); g.lineTo(W / 2 + i * 260, H); g.stroke(); }
  for (let k = 0; k < 7; k++) { const y = H * 0.72 + Math.pow(k / 6, 1.8) * H * 0.28; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.restore();
  g.fillStyle = radGrad(g, W / 2, H * 0.45, 50, W * 0.6, [[0, rgba(color, 0.10)], [1, rgba(color, 0)]]);
  g.fillRect(0, 0, W, H);
}

export function scanlines(g, alpha = 0.05) {
  g.fillStyle = `rgba(0,0,0,${alpha})`;
  for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
}

export function holoText(g, str, x, y, size, t, opts = {}) {
  const flick = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3);
  text(g, str, x, y, { font: opts.font || F.title(size), color: opts.color || '#E8FDFF', alpha: (opts.alpha ?? 1) * flick, shadow: { color: opts.glow || C.cyan, blur: 24 }, align: opts.align || 'center' });
}

export function holoPanel(g, x, y, w, h, alpha = 1, color = C.cyan) {
  g.save(); g.globalAlpha *= alpha;
  rr(g, x, y, w, h, 22);
  g.fillStyle = rgba(color, 0.08); g.fill();
  g.shadowColor = color; g.shadowBlur = 18;
  g.strokeStyle = rgba(color, 0.75); g.lineWidth = 3; g.stroke();
  g.restore();
}

export function phoneFrame(g, cx, cy, w, h, screenFill = '#0D1226') {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 60; g.shadowOffsetY = 20;
  rr(g, cx - w / 2, cy - h / 2, w, h, 64); g.fillStyle = '#1A1C24'; g.fill();
  g.restore();
  rr(g, cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, 60); g.strokeStyle = '#3A3D4A'; g.lineWidth = 3; g.stroke();
  rr(g, cx - w / 2 + 16, cy - h / 2 + 16, w - 32, h - 32, 50); g.fillStyle = screenFill; g.fill();
  rr(g, cx - 70, cy - h / 2 + 30, 140, 34, 17); g.fillStyle = '#000'; g.fill();
  return { x: cx - w / 2 + 16, y: cy - h / 2 + 16, w: w - 32, h: h - 32 };
}

export function stamp(g, str, x, y, p, color = C.red, size = 90, rot = -0.18) {
  if (p <= 0) return;
  const s = lerp(2.4, 1, ease.out(clamp(p * 1.6)));
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.globalAlpha *= clamp(p * 3);
  g.font = F.bebas(size);
  const w = g.measureText(str).width + 50;
  rr(g, -w / 2, -size * 0.62, w, size * 1.2, 14);
  g.strokeStyle = color; g.lineWidth = 8; g.stroke();
  text(g, str, 0, 4, { font: F.bebas(size), color, spacing: 4 });
  g.restore();
}

export function counterFmt(n) { return Math.round(n).toLocaleString('en-US'); }

export function drawLighthouse(g, x, baseY, h, t, { beam = true, beamAlpha = 0.5, day = false } = {}) {
  const w0 = h * 0.16, w1 = h * 0.10;
  // tower
  g.save();
  g.beginPath(); g.moveTo(x - w0 / 2, baseY); g.lineTo(x - w1 / 2, baseY - h * 0.78); g.lineTo(x + w1 / 2, baseY - h * 0.78); g.lineTo(x + w0 / 2, baseY); g.closePath();
  g.fillStyle = day ? '#F7F3EA' : '#D9D6E8'; g.fill();
  g.clip();
  for (let k = 0; k < 4; k++) { g.fillStyle = day ? '#E2504C' : '#B9434A'; g.fillRect(x - w0, baseY - h * (0.12 + k * 0.19), w0 * 2, h * 0.08); }
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, baseY - h, w0, h);
  g.restore();
  // gallery + lantern
  const ly = baseY - h * 0.78;
  g.fillStyle = '#2B2F45'; g.fillRect(x - w1 * 0.85, ly - h * 0.025, w1 * 1.7, h * 0.03);
  g.fillStyle = radGrad(g, x, ly - h * 0.07, 2, h * 0.09, [[0, '#FFF7D6'], [0.5, '#FFD66B'], [1, '#F2A93B']]);
  g.fillRect(x - w1 * 0.45, ly - h * 0.12, w1 * 0.9, h * 0.095);
  g.strokeStyle = '#2B2F45'; g.lineWidth = Math.max(2, h * 0.006);
  for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * w1 * 0.3, ly - h * 0.12); g.lineTo(x + k * w1 * 0.3, ly - h * 0.025); g.stroke(); }
  g.fillStyle = '#C23B3B';
  g.beginPath(); g.moveTo(x - w1 * 0.6, ly - h * 0.12); g.lineTo(x, ly - h * 0.2); g.lineTo(x + w1 * 0.6, ly - h * 0.12); g.closePath(); g.fill();
  glowCircle(g, x, ly - h * 0.075, h * 0.25, '#FFD66B', day ? 0.25 : 0.6);
  if (beam) {
    const ang = t * 0.9;
    for (const dir of [0, Math.PI]) {
      const a = ang + dir;
      const vis = Math.max(0, Math.cos(a));
      const side = Math.sin(a) >= 0 ? 1 : -1;
      g.save(); g.translate(x, ly - h * 0.075); g.scale(side, 1);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = linGrad(g, 0, 0, W * 1.2, 0, [[0, `rgba(255,236,170,${beamAlpha * (0.25 + 0.75 * vis)})`], [1, 'rgba(255,236,170,0)']]);
      const spread = 0.05 + 0.12 * (1 - vis);
      g.beginPath(); g.moveTo(0, -h * 0.02); g.lineTo(W * 1.2, -W * 1.2 * spread); g.lineTo(W * 1.2, W * 1.2 * spread); g.lineTo(0, h * 0.02); g.closePath(); g.fill();
      g.restore();
    }
  }
}
