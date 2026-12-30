// Skies, particles, sacred light, grades, captions, cards, logo + watermark.
const { W, H, createCanvas, clamp, lerp, smooth, hash, hash2, vnoise, fbm, rgba, shade, roundRect, easeOut, easeInOut } = require('./core');

const TAU = Math.PI * 2;
const BRAND = { leaf: '#2E7D32', sprout: '#7CB342', sun: '#FFC107', sky: '#4FC3F7', clay: '#D86A3D', cream: '#FFF8E7' };

// ------------------------------------------------------------------ skies
const SKIES = {
  day:   { stops: [[0, '#3f9be8'], [0.55, '#8fcaf5'], [1, '#d8f0ff']], sun: [0.18, 0.16, '#fffbe6', 0.9], clouds: '#ffffff', cshade: '#c7d9ee' },
  dawn:  { stops: [[0, '#5b6cc4'], [0.45, '#e59bb0'], [0.8, '#ffc79a'], [1, '#ffe2b0']], sun: [0.22, 0.62, '#fff0c8', 1.2], clouds: '#ffe0d0', cshade: '#c9879b' },
  dusk:  { stops: [[0, '#2e3480'], [0.45, '#b4639c'], [0.8, '#ff9e6a'], [1, '#ffc98a']], sun: [0.8, 0.66, '#ffe0a0', 1.3], clouds: '#ffc2a8', cshade: '#8a4f86' },
  night: { stops: [[0, '#070b26'], [0.6, '#162657'], [1, '#2b4580']], moon: [0.8, 0.16], stars: true, clouds: '#3a4a80', cshade: '#1c2550' },
  gold:  { stops: [[0, '#f6c26b'], [0.6, '#ffe3a3'], [1, '#fff4d6']], sun: [0.5, 0.3, '#fffaf0', 1.6], clouds: '#fff3dc', cshade: '#e8b77a' },
};

const cloudCache = {};
function cloudSprite(i, col, sh) {
  const k = i + col + sh;
  if (cloudCache[k]) return cloudCache[k];
  const w = 620, h = 260, c = createCanvas(w, h), x = c.getContext('2d');
  const n = 9 + (i % 4);
  const puffs = [];
  for (let j = 0; j < n; j++) {
    const u = j / (n - 1);
    puffs.push([w * (0.15 + 0.7 * u), h * (0.62 - 0.28 * Math.sin(u * Math.PI) * (0.7 + 0.5 * hash(i * 13 + j))), 50 + 60 * Math.sin(u * Math.PI) * (0.6 + 0.6 * hash(i * 7 + j))]);
  }
  for (const [px, py, r] of puffs) { // shadow side
    const g = x.createRadialGradient(px, py + r * 0.25, r * 0.2, px, py + r * 0.2, r * 1.05);
    g.addColorStop(0, sh); g.addColorStop(1, rgba(sh, 0));
    x.fillStyle = g; x.beginPath(); x.arc(px, py + r * 0.2, r * 1.05, 0, TAU); x.fill();
  }
  for (const [px, py, r] of puffs) {
    const g = x.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.1, px, py, r);
    g.addColorStop(0, col); g.addColorStop(0.75, col); g.addColorStop(1, rgba(col, 0));
    x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
  }
  cloudCache[k] = c;
  return c;
}

function drawSky(ctx, name, t, panX = 0) {
  const S = SKIES[name] || SKIES.day;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [o, c] of S.stops) g.addColorStop(o, c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (S.stars) {
    for (let i = 0; i < 220; i++) {
      const x = ((hash(i) * W * 1.3 - panX * 0.05) % W + W) % W, y = hash(i + 0.5) * H * 0.65;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i + 2) * 3) + i);
      ctx.fillStyle = `rgba(255,250,230,${0.25 + 0.6 * tw * hash(i + 3)})`;
      const r = 0.8 + hash(i + 4) * 1.8;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
  if (S.sun) {
    const [sx, sy, col, k] = S.sun;
    const X = sx * W - panX * 0.04, Y = sy * H;
    const gg = ctx.createRadialGradient(X, Y, 0, X, Y, 420 * k);
    gg.addColorStop(0, rgba(col, 0.95)); gg.addColorStop(0.12, rgba(col, 0.75)); gg.addColorStop(0.4, rgba(col, 0.22)); gg.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgba('#ffffff', 0.95); ctx.beginPath(); ctx.arc(X, Y, 46 * k, 0, TAU); ctx.fill();
  }
  if (S.moon) {
    const [mx, my] = S.moon, X = mx * W - panX * 0.04, Y = my * H;
    const gg = ctx.createRadialGradient(X, Y, 0, X, Y, 260);
    gg.addColorStop(0, 'rgba(220,230,255,0.45)'); gg.addColorStop(1, 'rgba(220,230,255,0)');
    ctx.fillStyle = gg; ctx.fillRect(X - 260, Y - 260, 520, 520);
    ctx.fillStyle = '#f4f1dc'; ctx.beginPath(); ctx.arc(X, Y, 52, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(200,195,170,0.5)';
    for (const [dx, dy, r] of [[-14, -10, 10], [12, 8, 7], [-4, 18, 6], [18, -16, 5]]) { ctx.beginPath(); ctx.arc(X + dx, Y + dy, r, 0, TAU); ctx.fill(); }
  }
  for (let i = 0; i < 6; i++) {
    const cs = cloudSprite(i % 4, S.clouds, S.cshade);
    const sc = 0.55 + 0.6 * hash(i + 20);
    const speed = 6 + 10 * hash(i + 30);
    const x = ((hash(i + 40) * (W + 900) + t * speed - panX * 0.08) % (W + 900)) - 600;
    const y = H * (0.06 + 0.28 * hash(i + 50));
    ctx.globalAlpha = name === 'night' ? 0.35 : 0.92;
    ctx.drawImage(cs, x, y, cs.width * sc, cs.height * sc);
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ particles & light
function particles(ctx, kind, t, density = 1) {
  if (!kind) return;
  const n = Math.round({ fireflies: 40, dust: 60, sparkle: 70, petals: 46, embers: 50, leaves: 14, glitter: 120 }[kind] * density);
  for (let i = 0; i < n; i++) {
    const s = i * 1.618;
    let x, y, r, col, a;
    if (kind === 'fireflies') {
      x = (hash(s) * W + 60 * fbm(t * 0.2 + i, i)) % W; y = H * (0.3 + 0.6 * hash(s + 1)) + 40 * fbm(t * 0.25 + i * 3, i + 5);
      a = Math.max(0, Math.sin(t * (0.8 + hash(s + 2)) + i * 2.1)); r = 3 + 2 * hash(s + 3); col = '255,236,140';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
      g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 6, 0, TAU); ctx.fill(); continue;
    }
    if (kind === 'dust') {
      x = (hash(s) * W + t * (8 + 10 * hash(s + 4))) % W; y = (hash(s + 1) * H - t * (4 + 6 * hash(s + 5)) + H * 10) % H;
      r = 1.2 + 2 * hash(s + 2); a = 0.25 + 0.3 * Math.sin(t + i); col = '255,250,220';
    } else if (kind === 'sparkle' || kind === 'glitter') {
      const life = 1.6, ph = (t / life + hash(s + 7)) % 1;
      x = hash(s + Math.floor(t / life + hash(s + 7)) * 3.1) * W; y = hash(s + 1 + Math.floor(t / life + hash(s + 7)) * 5.7) * H * 0.9;
      a = Math.sin(ph * Math.PI); r = (kind === 'glitter' ? 2 : 4) + 5 * hash(s + 2) * a; col = '255,236,170';
      ctx.save(); ctx.translate(x, y); ctx.rotate(t + i);
      ctx.fillStyle = `rgba(${col},${a})`;
      ctx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.3 : r * 1.6; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr, Math.sin(k * Math.PI / 4) * rr); } ctx.fill();
      ctx.restore(); continue;
    } else if (kind === 'petals') {
      x = (hash(s) * W * 1.2 + t * 40 + 80 * Math.sin(t * 0.7 + i)) % (W * 1.2) - W * 0.1; y = (hash(s + 1) * H + t * (60 + 40 * hash(s + 2))) % (H + 60) - 30;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i)));
      ctx.fillStyle = i % 3 === 0 ? '#ffb300' : i % 3 === 1 ? '#ff7a00' : '#ffd54f';
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); continue;
    } else if (kind === 'embers') {
      x = (hash(s) * W + 30 * Math.sin(t + i)) % W; y = H - ((t * (50 + 50 * hash(s + 2)) + hash(s + 1) * H) % H);
      r = 1.5 + 2 * hash(s + 3); a = 0.6 * (y / H); col = '255,170,80';
    } else if (kind === 'leaves') {
      x = (hash(s) * W * 1.3 + t * 50) % (W * 1.3) - W * 0.15; y = (hash(s + 1) * H + t * (40 + 30 * hash(s + 2))) % (H + 80) - 40;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.5 + i) * 1.2);
      ctx.fillStyle = i % 2 ? '#6aa84f' : '#93c47d'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); continue;
    }
    ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
}

// God's presence: never a figure, only light (series bible, sacred-content rule 1)
function glory(ctx, k, t, cx = W / 2, top = -80) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = -0.5 + i / 8 + 0.04 * Math.sin(t * 0.6 + i);
    const len = H * 1.4, w0 = 30, w1 = 260 + 80 * Math.sin(t * 0.8 + i * 2);
    ctx.save(); ctx.translate(cx, top); ctx.rotate(a * 0.9);
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, `rgba(255,236,170,${0.17 * k})`); g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w0, 0); ctx.lineTo(w0, 0); ctx.lineTo(w1, len); ctx.lineTo(-w1, len); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const gg = ctx.createRadialGradient(cx, top + 60, 0, cx, top + 60, 700);
  gg.addColorStop(0, `rgba(255,246,210,${0.38 * k})`); gg.addColorStop(1, 'rgba(255,246,210,0)');
  ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function vignette(ctx, k = 0.35, color = '#000000') {
  if (k <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, rgba(color, 0)); g.addColorStop(1, rgba(color, k));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function letterbox(ctx, k) {
  if (k <= 0) return;
  const h = H * 0.11 * k;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
}

// ------------------------------------------------------------------ logo & watermark
function drawLogoMark(ctx, cx, cy, r, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.fillStyle = BRAND.cream; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.lineWidth = r * 0.1; ctx.strokeStyle = BRAND.leaf; ctx.stroke();
  // rising sun
  const sg = ctx.createRadialGradient(r * 0.18, r * 0.05, 0, r * 0.18, r * 0.05, r * 0.62);
  sg.addColorStop(0, '#FFE082'); sg.addColorStop(1, BRAND.sun);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, TAU); ctx.clip();
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(r * 0.18, r * 0.2, r * 0.52, Math.PI, 0); ctx.fill();
  ctx.fillStyle = BRAND.sprout; ctx.beginPath(); ctx.ellipse(0, r * 0.95, r * 1.2, r * 0.62, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // आ
  ctx.fillStyle = BRAND.leaf; ctx.font = `800 ${r * 1.15}px Mukta`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('आ', -r * 0.04, r * 0.12);
  // sprout from the headline stroke
  ctx.strokeStyle = BRAND.leaf; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r * 0.02, -r * 0.4); ctx.quadraticCurveTo(r * 0.05, -r * 0.62, r * 0.0, -r * 0.72); ctx.stroke();
  ctx.fillStyle = BRAND.sprout;
  ctx.beginPath(); ctx.ellipse(-r * 0.15, -r * 0.7, r * 0.16, r * 0.08, -0.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.15, -r * 0.76, r * 0.18, r * 0.085, 0.45, 0, TAU); ctx.fill();
  ctx.restore();
}

function watermark(ctx, t, dur, k = 1) {
  // bible spec: top-right, 72% opacity, 5.5% of frame height, 3.5% margin, hidden first 5 s / last 20 s
  // k: extra fade (0 over full-frame picture cards, which carry their own logo)
  const a = clamp((t - 5) / 0.6) * clamp((dur - 20 - t) / 0.6) * k;
  if (a <= 0) return;
  const r = H * 0.055 / 2, m = H * 0.035;
  drawLogoMark(ctx, W - m - r, m + r, r, 0.72 * a);
}

// ------------------------------------------------------------------ text
function outlinedText(ctx, text, x, y, size, fill, stroke, font = 'Baloo', weight = '800', lw = 0.16) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

// karaoke lyric bar; cap = {t0, t1, words: [[t, word]]}
function lyric(ctx, cap, t) {
  const a = clamp((t - cap.t0 + 0.25) / 0.25) * clamp((cap.t1 + 0.35 - t) / 0.3);
  if (a <= 0) return;
  const size = 62;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `800 ${size}px Baloo`;
  const words = cap.words;
  const gap = size * 0.32;
  const widths = words.map((w) => ctx.measureText(w[1]).width);
  const total = widths.reduce((s, w) => s + w, 0) + gap * (words.length - 1);
  const y = H - 92;
  const bw = total + 90, bh = size * 1.45;
  roundRect(ctx, W / 2 - bw / 2, y - bh * 0.68, bw, bh, bh / 2);
  ctx.fillStyle = 'rgba(20,40,20,0.42)'; ctx.fill();
  let x = W / 2 - total / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  words.forEach(([tw, w], i) => {
    const on = t >= tw - 0.02;
    const pop = on ? Math.max(0, 1 - (t - tw) / 0.25) : 0;
    ctx.save();
    ctx.translate(x + widths[i] / 2, y);
    ctx.scale(1 + 0.12 * pop, 1 + 0.12 * pop);
    outlinedText(ctx, w, -widths[i] / 2, 0, size, on ? BRAND.sun : '#ffffff', '#1b3a1b');
    ctx.restore();
    x += widths[i] + gap;
  });
  ctx.restore();
}

// scripture caption (lower third, parchment) — for the key verses
function verseCaption(ctx, cap, t) {
  const a = clamp((t - cap.t0) / 0.4) * clamp((cap.t1 - t) / 0.4);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const lines = cap.text.split('\n');
  const size = 50;
  ctx.font = `800 ${size}px Baloo`;
  const wmax = Math.max(...lines.map((l) => ctx.measureText(l).width), 300);
  const bw = wmax + 120, bh = lines.length * size * 1.25 + (cap.ref ? 62 : 30) + 20;
  const x = W / 2 - bw / 2, y = cap.top ? 70 : H - bh - 60;
  roundRect(ctx, x, y, bw, bh, 26);
  const g = ctx.createLinearGradient(0, y, 0, y + bh);
  g.addColorStop(0, 'rgba(255,248,231,0.94)'); g.addColorStop(1, 'rgba(250,232,196,0.94)');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = BRAND.sun; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  lines.forEach((l, i) => { ctx.fillStyle = '#3a2410'; ctx.font = `800 ${size}px Baloo`; ctx.fillText(l, W / 2, y + 26 + i * size * 1.25); });
  if (cap.ref) { ctx.fillStyle = BRAND.leaf; ctx.font = `700 36px Baloo`; ctx.fillText('— ' + cap.ref, W / 2, y + 30 + lines.length * size * 1.25); }
  ctx.restore();
}

function bigText(ctx, cap, t) {
  const u = (t - cap.t0) / Math.max(0.01, cap.t1 - cap.t0);
  if (u < 0 || u > 1) return;
  const k = easeOut(clamp(u / 0.18)) * (1 + 0.25 * Math.max(0, 1 - u / 0.25));
  const a = clamp((1 - u) / 0.2);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cap.pos[0] * W, cap.pos[1] * H); ctx.scale(k, k);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (cap.sub) {   // a Hindi numeral with the same number in digits beneath it
    outlinedText(ctx, cap.text, 0, -34, 170, cap.color || BRAND.sun, '#3a2410', 'Baloo', '800', 0.14);
    outlinedText(ctx, cap.sub, 0, 104, 84, '#FFF8E7', '#3a2410', 'Baloo', '800', 0.16);
  } else outlinedText(ctx, cap.text, 0, 0, 170, cap.color || BRAND.sun, '#3a2410', 'Baloo', '800', 0.14);
  ctx.restore();
}

module.exports = { BRAND, bigText, SKIES, drawSky, particles, glory, vignette, letterbox, drawLogoMark, watermark, outlinedText, lyric, verseCaption };
