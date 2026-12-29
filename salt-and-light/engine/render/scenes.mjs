// Scene painters. Each takes (g, scene, t, ctx) and paints a full 1920x1080 frame.
import {
  W, H, C, F, clamp, lerp, ease, prog, rng, hash, rgba, mix, shade, rr, circle, ellipse, linGrad, radGrad,
  wrap, text, paragraph, cue, cueP, vignette, stars, glowCircle, lightRays, particles, hologramGrid, scanlines,
  holoText, holoPanel, phoneFrame, stamp, counterFmt, drawLighthouse,
} from './lib.mjs';
import { CHARS, drawCharacter, drawSpark, blinkAt, listenerEmotion, nameTag } from './characters.mjs';
import { getBackground, animateBackground } from './backgrounds.mjs';

const lc = (s) => s.toLowerCase();

// ------------------------------------------------------------------ helpers
function badge(g, label, color, t, sc) {
  const p = ease.out(prog(t, sc.start, 0.5));
  g.save(); g.globalAlpha *= p;
  g.font = F.title(30); const w = g.measureText(label).width + 60;
  rr(g, 40, 36, w, 56, 28); g.fillStyle = rgba('#000000', 0.35); g.fill();
  g.strokeStyle = color; g.lineWidth = 3; g.stroke();
  circle(g, 66, 64, 8); g.fillStyle = color; g.fill();
  text(g, label, 84, 65, { font: F.title(30), color: '#FFFFFF', align: 'left' });
  g.restore();
}

function townSilhouette(g, t, { night = true, lit = 0.5, seed = 2, y0 = 760 } = {}) {
  const r = rng(seed);
  const houses = [];
  let x = -40;
  while (x < W + 40) {
    const w = 90 + r() * 120, h = 90 + r() * 160;
    houses.push({ x, w, h, roof: r() < 0.6, win: [] });
    x += w + 6 + r() * 14;
  }
  for (const hs of houses) {
    g.fillStyle = night ? '#141B3A' : '#3A3F6A';
    g.fillRect(hs.x, y0 - hs.h, hs.w, hs.h + 400);
    if (hs.roof) { g.beginPath(); g.moveTo(hs.x - 8, y0 - hs.h); g.lineTo(hs.x + hs.w / 2, y0 - hs.h - 50); g.lineTo(hs.x + hs.w + 8, y0 - hs.h); g.closePath(); g.fill(); }
    for (let wy = y0 - hs.h + 24; wy < y0 - 30; wy += 46) for (let wx = hs.x + 16; wx < hs.x + hs.w - 30; wx += 40) {
      const on = r() < lit;
      g.fillStyle = on ? (night ? '#FFD27A' : '#FFE9B8') : rgba('#000000', 0.25);
      g.fillRect(wx, wy, 22, 26);
      if (on && night) glowCircle(g, wx + 11, wy + 13, 26, '#FFD27A', 0.25);
    }
  }
  return houses;
}

function nightSky(g, t, dawn = 0) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, mix('#060B24', '#3B4FA0', dawn)], [0.6, mix('#18244F', '#FF9E7A', dawn)], [1, mix('#2A2F5E', '#FFD7A0', dawn)]]);
  g.fillRect(0, 0, W, H);
  stars(g, t, 180, 7, H * 0.6, 1 - dawn);
  glowCircle(g, 1500, 180, 160, '#FFF3C4', 0.25 * (1 - dawn));
  circle(g, 1500, 180, 52); g.fillStyle = rgba('#FFF6D8', 1 - dawn * 0.8); g.fill();
}

function river(g, t, y = 790, night = true) {
  g.fillStyle = linGrad(g, 0, y, 0, H, [[0, night ? '#1A2A5C' : '#5FA8D3'], [1, night ? '#0B1230' : '#2F6E9A']]);
  g.fillRect(0, y, W, H - y);
  g.strokeStyle = rgba('#FFFFFF', night ? 0.12 : 0.25); g.lineWidth = 2;
  for (let k = 0; k < 14; k++) {
    const yy = y + 20 + k * 22, off = (t * 30 + k * 97) % 300;
    for (let x = -300 + off; x < W; x += 300) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 90 + (k % 3) * 20, yy); g.stroke(); }
  }
}

// ------------------------------------------------------------- subtitles
export function subtitles(g, ctx, t, small = false, left = false) {
  const ln = ctx.lineAt(t);
  if (!ln) return;
  const fs = small ? 34 : 42;
  g.font = F.body(fs);
  const maxW = left ? 820 : 1460;
  const CX = left ? 520 : W / 2;
  const chunks = ctx.chunks(ln, g, maxW, fs);
  const total = chunks.reduce((a, c) => a + c.len, 0);
  const rel = (t - ln.start) / Math.max(0.01, ln.end - ln.start);
  let acc = 0, ch = chunks[chunks.length - 1];
  for (const c of chunks) { acc += c.len / total; if (rel <= acc) { ch = c; break; } }
  const lines = ch.lines;
  const lh = fs * 1.28;
  const boxH = lines.length * lh + 34;
  const y0 = H - 40 - boxH;
  let boxW = 0; for (const l of lines) boxW = Math.max(boxW, g.measureText(l).width);
  boxW += 70;
  const spk = ln.speaker;
  const col = CHARS[lc(spk)]?.color || (spk === 'NARRATOR' ? '#FFC24B' : spk === 'WHISPER' ? '#B46CFF' : '#CCCCCC');
  g.save();
  rr(g, CX - boxW / 2, y0, boxW, boxH, 20); g.fillStyle = 'rgba(8,12,30,0.72)'; g.fill();
  if (spk !== 'NARRATOR') {
    const name = spk === 'RUTH' ? 'MS. RUTH' : spk === 'RAJ' ? 'UNCLE RAJ' : spk;
    g.font = F.title(26); const nw = g.measureText(name).width + 36;
    rr(g, CX - boxW / 2 + 24, y0 - 22, nw, 40, 14); g.fillStyle = col; g.fill();
    text(g, name, CX - boxW / 2 + 24 + nw / 2, y0 - 1, { font: F.title(26), color: '#10142A' });
  }
  lines.forEach((l, i) => text(g, l, CX, y0 + 17 + lh / 2 + i * lh, { font: F.body(fs), color: spk === 'NARRATOR' ? '#FFF4D6' : '#FFFFFF' }));
  g.restore();
}

// ------------------------------------------------------------ story scene
const SLOTS = { 1: [960], 2: [640, 1280], 3: [470, 960, 1450], 4: [380, 760, 1160, 1540] };

function storyLayout(chars) {
  const people = chars.filter((c) => c !== 'spark');
  const xs = SLOTS[Math.min(4, people.length)] || [960];
  const pos = {};
  people.forEach((c, i) => { pos[c] = { x: xs[i] ?? 960, y: 1130, s: 1.25 }; });
  if (chars.includes('spark')) {
    if (people.length === 0) pos.spark = { x: 960, y: 520, s: 1.6 };
    else {
      const anchor = pos[people[0]];
      pos.spark = { x: people.length === 1 ? anchor.x + 470 : anchor.x + 260, y: 360, s: 1.1 };
      if (people.length === 1) anchor.x -= 160;
    }
  }
  return pos;
}

function story(g, sc, t, ctx) {
  const chars = sc.params.chars.split(',').map((s) => s.trim());
  const mood = sc.params.mood || '';
  const bgName = sc.params.bg;
  const pos = storyLayout(chars);
  const freezeT = cue(sc, 'freeze');
  const tt = Math.min(t, freezeT + 0.05);
  const ln = ctx.lineAt(tt);
  const speaker = ln && chars.includes(lc(ln.speaker)) ? lc(ln.speaker) : null;
  // camera: drift toward recent speakers (smoothed by sampling the past)
  let fx = 0, n = 0;
  for (let k = 0; k < 8; k++) {
    const l2 = ctx.lineAt(tt - k * 0.12);
    const sp = l2 && pos[lc(l2.speaker)] ? pos[lc(l2.speaker)].x : 960;
    fx += sp; n++;
  }
  fx /= n;
  const sp = prog(t, sc.start, Math.max(1, sc.end - sc.start));
  let zoom = 1.02 + 0.05 * ease.inOut(sp);
  let camX = (960 - fx) * 0.18;
  if (t > freezeT) zoom += 0.12 * ease.out(prog(t, freezeT, 0.5));
  // background (parallax)
  g.save();
  g.translate(W / 2, H / 2); g.scale(1 + (zoom - 1) * 0.6, 1 + (zoom - 1) * 0.6); g.translate(-W / 2 + camX * 0.4, -H / 2);
  g.drawImage(getBackground(bgName, mood), 0, 0);
  animateBackground(g, bgName, mood, t);
  g.restore();
  // characters
  g.save();
  g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2 + camX, -H / 2);
  const order = chars.filter((c) => c !== speaker).concat(speaker ? [speaker] : []);
  for (const id of order) {
    const p = pos[id]; if (!p) continue;
    let emo = 'neutral', amp = 0, look = 0;
    if (id === speaker) {
      emo = ln.emotion; amp = ctx.ampAt(ln, tt);
      const others = chars.filter((c) => c !== id && pos[c]);
      if (others.length) look = Math.sign(pos[others[0]].x - p.x) * 0.8;
    } else {
      const last = ctx.lastEmotion(id, tt, sc.start);
      emo = ln && speaker ? listenerEmotion(ln.emotion) : (last || (mood === 'tense' ? 'worried' : 'neutral'));
      if (last && !speaker) emo = last;
      if (speaker) look = Math.sign(pos[speaker].x - p.x);
    }
    if (mood === 'tense' && emo === 'neutral') emo = id === 'arjun' ? 'sad' : 'worried';
    const st = { t: tt, amp, emotion: emo, look, blink: blinkAt(id, tt) };
    if (id === 'spark') drawSpark(g, p.x, p.y, p.s, st);
    else drawCharacter(g, id, p.x, p.y, p.s, st);
  }
  g.restore();
  // speaker spotlight glow at the bottom
  if (mood === 'night' || mood === 'tense') vignette(g, 0.55);
  else vignette(g, 0.25);
  if (mood === 'flashback') {
    vignette(g, 0.5, '60,40,10');
    text(g, '3 DAYS EARLIER', 70, 90, { font: F.hand(64), color: '#FFF1D0', align: 'left', shadow: { color: 'rgba(0,0,0,0.5)', blur: 10 } });
  }
  if (mood === 'golden') { g.fillStyle = 'rgba(255,190,90,0.07)'; g.fillRect(0, 0, W, H); }
  // name tags on a character's first appearance
  for (const id of chars) {
    const first = ctx.firstAppearance[id];
    if (first === sc.start) {
      const p = ctx.tagProgress(id, t);
      if (p > 0 && p < 1) nameTag(g, id, 70, 150, p);
    }
  }
  if (t > freezeT) {
    const fp = prog(t, freezeT, 0.4);
    g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${0.85 * fp})`; g.fillRect(0, 0, W, H); g.restore();
    g.fillStyle = `rgba(120,0,20,${0.25 * fp})`; g.fillRect(0, 0, W, H);
    const words = ['His', 'family', 'just', 'had', 'some', 'problems.'];
    const t0 = freezeT + 2.6;
    g.font = F.title(84);
    const widths = words.map((w) => g.measureText(w + ' ').width);
    let x = W / 2 - widths.reduce((a, b) => a + b, 0) / 2;
    words.forEach((w, i) => {
      const p = ease.outBack(prog(t, t0 + i * 0.32, 0.4));
      if (p > 0) text(g, w, x + widths[i] / 2, 300, { font: F.title(84), color: '#FFFFFF', alpha: clamp(p), stroke: '#8A0F24', strokeW: 10 });
      x += widths[i];
    });
    text(g, '6 WORDS', W / 2, 190, { font: F.bebas(70), color: '#FFC24B', alpha: fp, spacing: 6 });
  }
  const clueT = cue(sc, 'clue');
  if (t > clueT) clueCard(g, t - clueT);
}

function clueCard(g, dt) {
  const p = ease.outBack(clamp(dt / 0.6));
  g.save(); g.translate(1560, 250); g.rotate(0.05); g.scale(p, p);
  g.fillStyle = '#FFF3B0'; g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 20; g.fillRect(-230, -150, 460, 300); g.shadowBlur = 0;
  g.fillStyle = C.red; circle(g, 0, -135, 12); g.fill();
  text(g, 'CLUE BOARD #1', 0, -82, { font: F.bebas(54), color: '#B3262C', spacing: 3 });
  text(g, 'Whisper uses', 0, -20, { font: F.hand(52), color: '#222' });
  text(g, 'semicolons ;', 0, 40, { font: F.hand(58), color: '#222' });
  text(g, '(correctly!)', 0, 98, { font: F.hand(40), color: '#555' });
  g.restore();
}

// ------------------------------------------------------------ cold open
function nightTown(g, sc, t, ctx) {
  const d = t - sc.start;
  const zoom = 1 + 0.06 * ease.inOut(prog(t, sc.start, sc.end - sc.start));
  g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
  nightSky(g, t);
  drawLighthouse(g, 1720, 790, 520, t, { beamAlpha: 0.35 });
  townSilhouette(g, t, { lit: 0.1, seed: 4 });
  river(g, t);
  const pc = cue(sc, 'phone');
  if (t > pc) {
    const p = prog(t, pc, 0.5);
    const x = 642, y = 640;
    glowCircle(g, x, y, 220 * ease.out(p), '#8FC7FF', 0.6);
    g.fillStyle = '#CFE6FF'; g.fillRect(x - 13, y - 15, 26, 30);
    // ripple rings
    for (let k = 0; k < 3; k++) {
      const rp = ((t - pc) * 0.8 + k / 3) % 1;
      g.strokeStyle = rgba('#9FD0FF', 0.6 * (1 - rp)); g.lineWidth = 3; circle(g, x, y, 30 + rp * 160); g.stroke();
    }
  }
  g.restore();
  vignette(g, 0.5);
  const a = ease.out(prog(t, sc.start + 1.0, 1.2));
  text(g, 'HARBOR HILL', 90, 100, { font: F.bebas(64), color: '#FFFFFF', align: 'left', alpha: a, spacing: 10 });
  text(g, 'SUNDAY · 11:47 PM', 92, 160, { font: F.body(34), color: '#FFC24B', align: 'left', alpha: a });
}

function postCard(g, x, y, w, sc, t, ctx) {
  const p = sc.params;
  const postT = cue(sc, 'post');
  const pp = ease.out(prog(t, postT, 0.5));
  // header
  circle(g, x + 56, y + 56, 40); g.fillStyle = '#2B2F45'; g.fill();
  text(g, '?', x + 56, y + 58, { font: F.title(50), color: '#B46CFF' });
  text(g, p.handle || '@whisper', x + 112, y + 40, { font: F.title(36), color: '#FFFFFF', align: 'left' });
  text(g, 'anonymous · ' + (p.time || ''), x + 112, y + 80, { font: F.body2(26), color: '#8C93B0', align: 'left' });
  if (pp <= 0) {
    // typing dots
    for (let k = 0; k < 3; k++) { circle(g, x + 60 + k * 30, y + 150, 9); g.fillStyle = rgba('#FFFFFF', 0.3 + 0.7 * Math.abs(Math.sin(t * 5 + k))); g.fill(); }
    return;
  }
  g.save(); g.globalAlpha *= pp; g.translate(0, (1 - pp) * 30);
  const n = paragraph(g, p.text || '', x + 24, y + 150, w - 48, 52, { font: F.body(40), color: '#FFFFFF', align: 'left' });
  let yy = y + 150 + n * 52;
  if (p.photo === 'passport') {
    const ph = ease.outBack(prog(t, cue(sc, 'photo'), 0.6));
    if (ph > 0) passportPhoto(g, x + w / 2, yy + 190, ph);
    yy += 400 * clamp(ph);
  }
  // stats
  const views = p.views ? Number(p.views) : Math.min(6, 1 + Math.floor((t - postT) * 1.5));
  const v = p.views ? views * ease.out(prog(t, postT, 2.5)) : views;
  g.strokeStyle = rgba('#FFFFFF', 0.12); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 20, yy + 30); g.lineTo(x + w - 20, yy + 30); g.stroke();
  text(g, `👁  ${counterFmt(v)} views`, x + 24, yy + 72, { font: F.body(30), color: '#B9C0DA', align: 'left' });
  text(g, '↻ share', x + w - 24, yy + 72, { font: F.body(30), color: '#FF6FA8', align: 'right' });
  g.restore();
}

function passportPhoto(g, cx, cy, p) {
  g.save(); g.translate(cx, cy); g.rotate(-0.04); g.scale(p, p);
  rr(g, -230, -170, 460, 340, 14); g.fillStyle = '#F1E6CC'; g.fill();
  g.strokeStyle = '#B9A77E'; g.lineWidth = 3; g.stroke();
  // photo
  rr(g, -205, -140, 140, 170, 8); g.fillStyle = '#C9B48F'; g.fill();
  circle(g, -135, -82, 38); g.fillStyle = '#7A5A43'; g.fill();
  g.fillStyle = '#3E3A3A'; g.beginPath(); g.arc(-135, -96, 40, Math.PI, 0); g.fill();
  rr(g, -185, -40, 100, 70, 30); g.fillStyle = '#4C6B8A'; g.fill();
  text(g, 'PASSPORT', 60, -130, { font: F.bebas(36), color: '#3B4A6B', spacing: 4 });
  text(g, 'ALVAREZ', -40, -78, { font: F.type(32), color: '#222', align: 'left' });
  text(g, 'RUTH M.', -40, -38, { font: F.type(30), color: '#222', align: 'left' });
  text(g, 'NURSE', -40, 2, { font: F.type(24), color: '#555', align: 'left' });
  // stamp
  g.save(); g.translate(110, 92); g.rotate(-0.25);
  g.strokeStyle = '#C0392B'; g.lineWidth = 5; circle(g, 0, 0, 62); g.stroke(); circle(g, 0, 0, 48); g.stroke();
  text(g, 'INDIA', 0, -10, { font: F.bebas(34), color: '#C0392B' });
  text(g, '1985', 0, 22, { font: F.bebas(28), color: '#C0392B' });
  g.restore();
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(-230, -170, 460, 60);
  g.restore();
}

function phonePost(g, sc, t, ctx) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#120A2A'], [1, '#05060F']]); g.fillRect(0, 0, W, H);
  const r = rng(12);
  for (let i = 0; i < 24; i++) { const x = r() * W, y = r() * H, s = 40 + r() * 120; glowCircle(g, x + Math.sin(t * 0.3 + i) * 30, y, s, ['#6C3CFF', '#FF4FA0', '#3FE0FF'][i % 3], 0.12); }
  const zoom = 1 + 0.05 * ease.inOut(prog(t, sc.start, sc.end - sc.start));
  g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
  const tall = sc.params.photo ? 1240 : 1060;
  const sh = sc.params.photo ? Math.max(0, ease.inOut(prog(t, cue(sc, 'photo'), 1.2)) * 250) : 0;
  const scr = phoneFrame(g, W / 2, 600 - sh, 680, tall + 80, '#0E1124');
  postCard(g, scr.x + 10, scr.y + 90, scr.w - 20, sc, t, ctx);
  g.restore();
  glowCircle(g, W / 2, H / 2, 700, '#B46CFF', 0.08);
}

function nightSpread(g, sc, t, ctx) {
  const s1 = cue(sc, 's1'), s2 = cue(sc, 's2'), s3 = cue(sc, 's3');
  const dawn = ease.inOut(prog(t, s3 + 1.5, 6));
  nightSky(g, t, dawn);
  drawLighthouse(g, 1720, 790, 520, t, { beamAlpha: 0.35 * (1 - dawn) });
  townSilhouette(g, t, { lit: 0.06, seed: 4 });
  river(g, t);
  // network of homes
  const r = rng(77);
  const nodes = [];
  for (let i = 0; i < 150; i++) nodes.push({ x: 60 + r() * 1800, y: 330 + r() * 640 });
  nodes[0] = { x: 642, y: 640 };
  // spread order: by distance from source
  const order = nodes.map((nd, i) => [i, Math.hypot(nd.x - 642, nd.y - 640) + r() * 260]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
  const parent = {};
  order.forEach((idx, k) => { if (k === 0) return; let best = order[0], bd = 1e9; for (let j = Math.max(0, k - 30); j < k; j++) { const o = nodes[order[j]]; const d = Math.hypot(o.x - nodes[idx].x, o.y - nodes[idx].y); if (d < bd) { bd = d; best = order[j]; } } parent[idx] = best; });
  const target = (tt) => {
    const steps = [[sc.start, 1], [sc.start + 0.8, 6], [s1, 6], [s1 + 1.2, 30], [s2, 30], [s2 + 1.5, 95], [s3, 95], [s3 + 3, 150]];
    for (let i = steps.length - 1; i >= 0; i--) if (tt >= steps[i][0]) { const [a, va] = steps[i]; const nx = steps[i + 1]; if (!nx || !isFinite(nx[0])) return va; return lerp(va, nx[1], ease.inOut(clamp((tt - a) / Math.max(0.01, nx[0] - a)))); }
    return 1;
  };
  const lit = target(t);
  const col = mix('#FF4F7B', '#FF9E5A', dawn);
  g.lineWidth = 2.5;
  order.forEach((idx, k) => {
    if (k >= lit) return;
    const a = clamp(lit - k);
    const nd = nodes[idx];
    if (k > 0) { const pr = nodes[parent[idx]]; g.strokeStyle = rgba(col, 0.45 * a); g.beginPath(); g.moveTo(pr.x, pr.y); g.lineTo(lerp(pr.x, nd.x, a), lerp(pr.y, nd.y, a)); g.stroke(); }
    glowCircle(g, nd.x, nd.y, 34 * a, col, 0.6);
    circle(g, nd.x, nd.y, 7 * a); g.fillStyle = '#FFE1EA'; g.fill();
  });
  vignette(g, 0.45);
  const real = (() => { const v = lit; if (v <= 6) return v; if (v <= 30) return lerp(6, 41, (v - 6) / 24); if (v <= 95) return lerp(41, 312, (v - 30) / 65); return lerp(312, 1180, (v - 95) / 55); })();
  const clock = t < s1 ? '11:48 PM' : t < s2 ? '11:52 PM' : t < s3 ? '12:06 AM' : (t < s3 + 3 ? '3:30 AM' : '6:42 AM');
  rr(g, 70, 70, 520, 190, 24); g.fillStyle = 'rgba(8,10,30,0.7)'; g.fill();
  text(g, clock, 110, 125, { font: F.body(40), color: '#FFC24B', align: 'left' });
  text(g, counterFmt(real), 110, 200, { font: F.title(84), color: '#FFFFFF', align: 'left' });
  text(g, 'have seen it', 120 + Math.max(160, String(counterFmt(real)).length * 46), 205, { font: F.body(32), color: '#C9CFEA', align: 'left' });
}

function buildingExterior(g, t, { dusk = false, zoom = 1, sleepy = true } = {}) {
  g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
  if (dusk) {
    g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#3B2E7A'], [0.5, '#C2577A'], [1, '#FFAE73']]); g.fillRect(0, 0, W, H);
    stars(g, t, 40, 3, H * 0.3, 0.5);
  } else nightSky(g, t);
  // neighbors
  g.fillStyle = dusk ? '#3A2D55' : '#121836';
  g.fillRect(0, 300, 520, 800); g.fillRect(1400, 260, 520, 840);
  for (const [x, y] of [[80, 380], [260, 380], [80, 540], [1480, 360], [1680, 520]]) { g.fillStyle = '#FFCE7A'; g.fillRect(x, y, 90, 110); }
  // laundromat building
  g.fillStyle = dusk ? '#8A5A4A' : '#3B2E3E'; g.fillRect(520, 200, 880, 900);
  g.fillStyle = dusk ? '#7A4A3C' : '#33263A'; for (let y = 220; y < 1080; y += 40) g.fillRect(520, y, 880, 3);
  // upstairs window
  rr(g, 820, 300, 280, 240, 10); g.fillStyle = '#FFD58A'; g.fill();
  glowCircle(g, 960, 420, 300, '#FFC46B', 0.35);
  if (sleepy) {
    g.fillStyle = '#C98F5A'; g.fillRect(820, 470, 280, 70);
    g.fillStyle = '#6C6FB8'; g.beginPath(); g.moveTo(840, 480); g.quadraticCurveTo(960, 420, 1080, 480); g.lineTo(1080, 540); g.lineTo(840, 540); g.closePath(); g.fill();
    circle(g, 870, 470, 26); g.fillStyle = '#1C120D'; g.fill();
    for (let k = 0; k < 3; k++) { const zp = ((t * 0.4 + k / 3) % 1); text(g, 'z', 900 + zp * 80, 440 - zp * 120, { font: F.title(30 + zp * 30), color: '#FFFFFF', alpha: 1 - zp }); }
  }
  g.fillStyle = '#E86F51'; g.fillRect(812, 300, 30, 240); g.fillRect(1078, 300, 30, 240);
  g.strokeStyle = '#2A1E24'; g.lineWidth = 12; rr(g, 820, 300, 280, 240, 10); g.stroke();
  g.beginPath(); g.moveTo(960, 300); g.lineTo(960, 540); g.stroke();
  // shop front
  rr(g, 580, 700, 760, 380, 8); g.fillStyle = '#1A2238'; g.fill();
  for (let i = 0; i < 4; i++) { circle(g, 680 + i * 180, 900, 60); g.fillStyle = '#5A6E8A'; g.fill(); circle(g, 680 + i * 180, 900, 46); g.fillStyle = '#9FC3E8'; g.fill(); }
  const flick = (Math.sin(t * 17) > 0.92 || Math.sin(t * 3.3) > 0.985) ? 0.35 : 1;
  rr(g, 600, 600, 720, 90, 16); g.fillStyle = '#12142A'; g.fill();
  text(g, "RAJ'S LAUNDROMAT", 960, 648, { font: F.title(58), color: '#FFE3F0', alpha: flick, shadow: { color: '#FF4FA0', blur: 34 } });
  text(g, 'OPEN', 1250, 760, { font: F.title(40), color: '#D8FFF0', alpha: flick, shadow: { color: '#3FFFB0', blur: 24 } });
  g.restore();
}

function arjunWindow(g, sc, t, ctx) {
  const z = 1 + 0.18 * ease.inOut(prog(t, sc.start, sc.end - sc.start));
  buildingExterior(g, t, { zoom: z });
  vignette(g, 0.55);
}

function streetDusk(g, sc, t, ctx) {
  const z = 1.02 + 0.06 * ease.inOut(prog(t, sc.start, sc.end - sc.start));
  buildingExterior(g, t, { dusk: true, zoom: z, sleepy: false });
  vignette(g, 0.35);
}

// ------------------------------------------------------------- title + cards
function title(g, sc, t, ctx) {
  const d = t - sc.start;
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#0B1030'], [0.55, '#3A2A6A'], [0.8, '#D9607A'], [1, '#FFB070']]);
  g.fillRect(0, 0, W, H);
  stars(g, t, 120, 9, H * 0.5, 1);
  // sea
  g.fillStyle = linGrad(g, 0, 820, 0, H, [[0, '#2B2A60'], [1, '#14163A']]); g.fillRect(0, 820, W, H - 820);
  // cliff
  g.fillStyle = '#121433';
  g.beginPath(); g.moveTo(1200, 820); g.quadraticCurveTo(1350, 700, 1600, 690); g.lineTo(W, 680); g.lineTo(W, 830); g.closePath(); g.fill();
  drawLighthouse(g, 1640, 700, 460, d * 1.4 + 2, { beamAlpha: 0.55 });
  particles(g, t, { n: 50, color: '#FFE7A3', size: 2.5, speed: 25, alpha: 0.5 });
  // logo
  const lp = ease.outBack(prog(d, 1.6, 1.0));
  if (lp > 0) {
    g.save(); g.translate(760, 430); g.scale(lp, lp);
    lightRays(g, 0, 0, t, '#FFE7A3', 16, 900, 0.10 * lp, 0.1);
    g.font = F.title(210); const wS = g.measureText('SALT').width;
    g.font = F.title(150); const wA = g.measureText('&').width;
    const tot = wS + 36 + wA;
    text(g, 'SALT', -tot / 2 + wS / 2, 0, { font: F.title(210), color: '#FFFFFF', shadow: { color: '#FFC24B', blur: 40 } });
    text(g, '&', -tot / 2 + wS + 36 + wA / 2, 10, { font: F.title(150), color: '#FFC24B', shadow: { color: '#FFC24B', blur: 40 } });
    text(g, 'LIGHT', 0, 190, { font: F.title(210), color: '#FFF2C9', shadow: { color: '#FFC24B', blur: 50 } });
    g.restore();
  }
  // sparkle sweep across logo
  const sw = prog(d, 2.8, 1.2);
  if (sw > 0 && sw < 1) glowCircle(g, lerp(380, 1150, sw), 430 + Math.sin(sw * 3) * 60, 120, '#FFFFFF', 0.6 * Math.sin(sw * Math.PI));
  const tg = ease.out(prog(d, 4.2, 0.8));
  text(g, 'Be the light. Change the world.', 760, 720, { font: F.med(52), color: '#FFFFFF', alpha: tg * (1 - prog(d, 7.6, 0.6)) });
  const sp = ease.out(prog(d, 8.2, 0.8));
  if (sp > 0) {
    const m = ctx.meta;
    text(g, `SEASON ${m.season} · ${String(m.season_title || '').toUpperCase()}`, 760, 700, { font: F.bebas(64), color: '#FFC24B', alpha: sp, spacing: 6 });
    const ep = ease.out(prog(d, 9.6, 0.8));
    text(g, `EPISODE ${m.episode}: ${String(m.title || '').toUpperCase()}`, 760, 790, { font: F.title(72), color: '#FFFFFF', alpha: ep, shadow: { color: '#000000', blur: 20 } });
  }
  const fadeIn = clamp(d / 0.6); const fadeOut = clamp((sc.end - t) / 0.6);
  g.fillStyle = `rgba(0,0,0,${1 - Math.min(fadeIn, fadeOut)})`; g.fillRect(0, 0, W, H);
}

function card(g, sc, t, ctx) {
  const d = t - sc.start, dur = sc.end - sc.start;
  g.fillStyle = linGrad(g, 0, 0, W, H, [[0, '#0E1B3D'], [1, '#1E2F66']]); g.fillRect(0, 0, W, H);
  // sweeping beam
  const bp = d / dur;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = linGrad(g, 0, 0, W, 0, [[0, 'rgba(255,214,107,0)'], [clamp(bp - 0.1), 'rgba(255,214,107,0)'], [clamp(bp), 'rgba(255,214,107,0.35)'], [clamp(bp + 0.1), 'rgba(255,214,107,0)'], [1, 'rgba(255,214,107,0)']]);
  g.fillRect(0, 0, W, H); g.restore();
  particles(g, t, { n: 30, color: '#FFE7A3', size: 2, speed: 40, alpha: 0.4 });
  const pin = ease.outBack(prog(d, 0.1, 0.5)), pout = ease.in(prog(d, dur - 0.45, 0.45));
  g.save(); g.translate(W / 2 + pout * 1400, H / 2); g.scale(pin, pin);
  text(g, sc.params.label || '', 0, -30, { font: F.title(170), color: '#FFFFFF', shadow: { color: '#FFC24B', blur: 30 } });
  g.fillStyle = C.gold; g.fillRect(-220, 70, 440, 8);
  text(g, sc.params.sub || '', 0, 140, { font: F.med(56), color: '#FFC24B' });
  g.restore();
}

// --------------------------------------------------------------------- chat
function memeDrawing(g, cx, cy, s, p) {
  // a doodle of a masked kid sneaking off with backpacks; p = 0..1 drawn progress
  g.save(); g.translate(cx, cy); g.scale(s, s);
  rr(g, -180, -130, 360, 260, 14); g.fillStyle = '#FFFFFF'; g.fill();
  g.strokeStyle = '#1D2340'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  const strokes = [
    () => { circle(g, -40, -40, 34); g.stroke(); },
    () => { g.fillStyle = '#1D2340'; rr(g, -76, -54, 72, 22, 8); g.fill(); },
    () => { g.beginPath(); g.moveTo(-40, -6); g.lineTo(-30, 60); g.stroke(); },
    () => { g.beginPath(); g.moveTo(-30, 60); g.lineTo(-70, 100); g.moveTo(-30, 60); g.lineTo(10, 96); g.stroke(); },
    () => { g.beginPath(); g.moveTo(-36, 20); g.lineTo(20, 0); g.moveTo(-36, 20); g.lineTo(-80, 30); g.stroke(); },
    () => { g.fillStyle = '#FF7A45'; rr(g, 20, -40, 56, 70, 12); g.fill(); g.stroke(); },
    () => { g.fillStyle = '#4F81BD'; rr(g, 60, -10, 56, 70, 12); g.fill(); g.stroke(); },
    () => { g.fillStyle = '#9BBB59'; rr(g, 96, -50, 56, 70, 12); g.fill(); g.stroke(); },
    () => { g.beginPath(); g.moveTo(-130, 80); g.lineTo(-150, 80); g.moveTo(-120, 60); g.lineTo(-150, 50); g.stroke(); },
  ];
  const k = Math.floor(p * strokes.length * 1.0001);
  for (let i = 0; i < Math.min(k, strokes.length); i++) strokes[i]();
  if (p > 0.95) text(g, 'NEW KID SPEEDRUN', 0, -100, { font: F.title(30), color: '#1D2340' });
  g.restore();
}

function chat(g, sc, t, ctx) {
  g.fillStyle = linGrad(g, 0, 0, W, H, [[0, '#1B2350'], [1, '#3A1E5C']]); g.fillRect(0, 0, W, H);
  particles(g, t, { n: 26, color: '#9F8CFF', size: 4, speed: 15, alpha: 0.35 });
  const drawT = cue(sc, 'draw');
  const memeMsg = sc.chats.find((m) => m.meme);
  // left side: sketchbook (first chat) or Eli
  if (isFinite(drawT)) {
    const endT = memeMsg ? memeMsg.t : drawT + 6;
    const p = clamp((t - drawT) / Math.max(0.5, endT - drawT - 0.3));
    const ap = ease.out(prog(t, drawT - 0.6, 0.6));
    g.save(); g.globalAlpha *= ap; g.translate(560, 540); g.rotate(-0.05);
    rr(g, -330, -300, 660, 600, 20); g.fillStyle = '#F4EEDC'; g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0;
    for (let y = -250; y < 300; y += 44) { g.strokeStyle = 'rgba(80,120,200,0.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-300, y); g.lineTo(300, y); g.stroke(); }
    memeDrawing(g, 0, 20, 1.5, p);
    // pencil
    if (p < 1 && t > drawT) { const a = t * 9; g.save(); g.translate(Math.cos(a) * 80, 20 + Math.sin(a * 1.3) * 60); g.rotate(0.7); g.fillStyle = '#FFC24B'; g.fillRect(0, -10, 150, 20); g.fillStyle = '#F2D2A9'; g.beginPath(); g.moveTo(0, -10); g.lineTo(-30, 0); g.lineTo(0, 10); g.fill(); g.restore(); }
    text(g, 'ELI\'S SKETCHBOOK', 0, -255, { font: F.hand(44), color: '#555' });
    g.restore();
  } else {
    const ln = ctx.lineAt(t);
    const speaking = ln && ln.speaker === 'ELI';
    drawCharacter(g, 'eli', 520, 1180, 1.25, { t, amp: speaking ? ctx.ampAt(ln, t) : 0, emotion: speaking ? ln.emotion : 'serious', look: 1, blink: blinkAt('eli', t) });
  }
  // phone
  const scr = phoneFrame(g, 1300, 560, 640, 1040, '#F3F5FA');
  g.save(); rr(g, scr.x, scr.y, scr.w, scr.h, 50); g.clip();
  g.fillStyle = '#FFFFFF'; g.fillRect(scr.x, scr.y, scr.w, 170);
  text(g, sc.params.title || 'Group', scr.x + 140, scr.y + 92, { font: F.title(36), color: '#1D2340', align: 'left' });
  text(g, `${sc.params.members || 0} members`, scr.x + 140, scr.y + 134, { font: F.body2(26), color: '#7A819C', align: 'left' });
  circle(g, scr.x + 80, scr.y + 110, 40); g.fillStyle = '#FF7A45'; g.fill();
  text(g, 'HH', scr.x + 80, scr.y + 112, { font: F.title(30), color: '#FFFFFF' });
  g.fillStyle = '#E3E6EF'; g.fillRect(scr.x, scr.y + 170, scr.w, 3);
  // messages laid out bottom-up
  const visible = sc.chats.filter((m) => t >= m.t);
  const bw = 380;
  const items = visible.map((m) => {
    g.font = F.body(30);
    const lines = wrap(g, m.text, bw - 40);
    const h = 34 + lines.length * 40 + (m.meme ? 290 : 0) + 30;
    return { m, lines, h };
  });
  let y = scr.y + scr.h - 40;
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    y -= it.h + 16;
    if (y + it.h < scr.y + 170) break;
    const mine = it.m.from === 'Eli';
    const pp = ease.outBack(prog(t, it.m.t, 0.4));
    const bx = mine ? scr.x + scr.w - 30 - bw : scr.x + 90;
    g.save(); g.translate(bx + (mine ? bw : 0), y + it.h); g.scale(pp, pp); g.translate(-(bx + (mine ? bw : 0)), -(y + it.h));
    if (!mine) {
      const cc = { Lily: '#FF6FA8', Kayden: '#3A7BFF', Jess: '#FFB347', Marcus: '#4CC38A' }[it.m.from] || '#999';
      circle(g, scr.x + 50, y + it.h - 30, 26); g.fillStyle = cc; g.fill();
      text(g, it.m.from[0], scr.x + 50, y + it.h - 28, { font: F.title(26), color: '#FFF' });
    }
    rr(g, bx, y, bw, it.h, 26); g.fillStyle = mine ? '#3A7BFF' : '#FFFFFF'; g.fill();
    if (!mine) { g.strokeStyle = '#E1E4EC'; g.lineWidth = 2; g.stroke(); }
    text(g, it.m.from, bx + 22, y + 26, { font: F.title(22), color: mine ? '#D6E4FF' : '#8A90A8', align: 'left' });
    it.lines.forEach((l, k) => text(g, l, bx + 22, y + 64 + k * 40, { font: F.body(30), color: mine ? '#FFFFFF' : '#1D2340', align: 'left' }));
    if (it.m.meme) memeDrawing(g, bx + bw / 2, y + 64 + it.lines.length * 40 + 120, 0.92, 1);
    g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- SPARK LAB
function labTitle(g, sc, t, ctx) {
  hologramGrid(g, t);
  const d = t - sc.start;
  const p = ease.outBack(prog(d, 0.1, 0.8));
  glowCircle(g, W / 2, 380, 420 * p, C.cyan, 0.25);
  for (let k = 0; k < 3; k++) { g.strokeStyle = rgba(C.cyan, 0.5 - k * 0.12); g.lineWidth = 3; circle(g, W / 2, 380, (160 + k * 70) * p + Math.sin(t * 2 + k) * 6); g.stroke(); }
  const ln = ctx.lineAt(t);
  drawSpark(g, W / 2, 380, 1.6 * p, { t, amp: ln && ln.speaker === 'SPARK' ? ctx.ampAt(ln, t) : 0, emotion: 'excited', look: 0, blink: blinkAt('spark', t) });
  holoText(g, 'SPARK LAB', W / 2, 690, 140, t, { alpha: ease.out(prog(d, 0.5, 0.6)) });
  text(g, 'How does a whisper become a wildfire?', W / 2, 800, { font: F.med(50), color: '#BFF6FF', alpha: ease.out(prog(d, 1.5, 0.8)) });
  scanlines(g, 0.04);
}

function labNetwork(g, sc, t, ctx) {
  const truth = sc.params.mode === 'truth';
  hologramGrid(g, t, truth ? C.gold : C.cyan);
  badge(g, truth ? 'TRUTH CASCADE' : 'SPARK LAB', truth ? C.gold : C.cyan, t, sc);
  const col = truth ? '#FFD66B' : '#FF5A7A';
  const gens = truth ? 4 : 0;
  const lvl = (name) => isFinite(cue(sc, name)) ? cue(sc, name) : Infinity;
  let shown = truth ? lerp(1, 4, ease.inOut(prog(t, sc.start, 3))) : 0;
  if (!truth) {
    shown = 0;
    if (t >= sc.start + 0.3) shown = 0.2;
    for (const [nm, v] of [['g1', 1], ['g2', 2], ['g3', 3], ['g4', 4], ['g10', 7], ['g20', 8]]) if (t >= lvl(nm)) shown = Math.max(shown, Math.min(v, (v - 1) + ease.out(prog(t, lvl(nm), 0.8))));
  }
  const cx = W / 2, cy = 560;
  // radial binary tree up to 4 visible generations, then a starfield for more
  const maxG = Math.min(4, Math.ceil(shown));
  const pts = [[{ x: cx, y: cy, a: 0 }]];
  for (let gn = 1; gn <= 4; gn++) {
    const prev = pts[gn - 1]; const cur = [];
    const n = 2 ** gn; const rad = 105 * gn;
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2 - Math.PI / 2; cur.push({ x: cx + Math.cos(a) * rad * 1.35, y: cy + Math.sin(a) * rad, a, parent: prev[Math.floor(i / 2)] }); }
    pts.push(cur);
  }
  for (let gn = 1; gn <= maxG; gn++) {
    const a = clamp(shown - (gn - 1));
    for (const p of pts[gn]) {
      g.strokeStyle = rgba(col, 0.6 * a); g.lineWidth = 3;
      g.beginPath(); g.moveTo(p.parent.x, p.parent.y); g.lineTo(lerp(p.parent.x, p.x, a), lerp(p.parent.y, p.y, a)); g.stroke();
      glowCircle(g, p.x, p.y, 30 * a, col, 0.5);
      personIcon(g, lerp(p.parent.x, p.x, a), lerp(p.parent.y, p.y, a), 14 * a, '#FFFFFF');
    }
  }
  glowCircle(g, cx, cy, 60, col, 0.7); personIcon(g, cx, cy, 22, '#FFFFFF');
  if (shown > 4) {
    const extra = clamp((shown - 4) / 4);
    const r = rng(3);
    const n = Math.floor(900 * extra);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, rr2 = 470 + r() * 520; const x = cx + Math.cos(a) * rr2 * 1.3, y = cy + Math.sin(a) * rr2 * 0.75; if (y < 120 || y > 1000) continue; g.fillStyle = rgba(col, 0.5 + r() * 0.5); g.fillRect(x, y, 3, 3); }
  }
  const counts = [1, 3, 7, 15, 31, 63, 127, 1023, 1048575];
  let num;
  if (shown <= 4) num = [1, 3, 7, 15, 31][Math.floor(shown)] || 1;
  else if (shown < 7) num = 31;
  else if (shown < 8) num = lerp(31, 1023, ease.out(shown - 7)) | 0;
  else num = lerp(1023, 1048575, ease.out(clamp(shown - 7.9 / 1))) | 0;
  if (truth) num = Math.round(lerp(1, 15, clamp((shown - 1) / 3)));
  if (truth && t >= cue(sc, 'g4')) num = Math.round(lerp(15, 214, ease.out(prog(t, cue(sc, 'g4'), 2.5))));
  holoPanel(g, 1440, 100, 420, 200, 1, truth ? C.gold : C.cyan);
  text(g, truth ? 'TRUTH REACHED' : 'PEOPLE WHO KNOW', 1650, 150, { font: F.body(30), color: truth ? '#FFE7A3' : '#BFF6FF' });
  text(g, counterFmt(num), 1650, 230, { font: F.title(84), color: '#FFFFFF', shadow: { color: truth ? C.gold : C.cyan, blur: 20 } });
  if (!truth) {
    const step = shown >= 8 ? 20 : shown >= 7 ? 10 : Math.floor(shown);
    holoPanel(g, 60, 120, 520, 140, 1);
    text(g, `SHARING STEP: ${step}`, 320, 168, { font: F.body(34), color: '#BFF6FF' });
    text(g, 'each person tells 2 more', 320, 218, { font: F.body2(28), color: '#8FE9FF' });
  }
  scanlines(g, 0.035);
}

function personIcon(g, x, y, s, color) {
  if (s <= 0.5) return;
  g.fillStyle = color;
  circle(g, x, y - s * 0.55, s * 0.45); g.fill();
  g.beginPath(); g.ellipse(x, y + s * 0.5, s * 0.75, s * 0.55, 0, Math.PI, 0); g.fill();
}

function labBartlett(g, sc, t, ctx) {
  hologramGrid(g, t); badge(g, 'SPARK LAB', C.cyan, t, sc);
  const bp = ease.outBack(prog(t, cue(sc, 'book'), 0.6));
  if (bp > 0) {
    g.save(); g.translate(330, 330); g.scale(bp, bp); g.rotate(-0.06);
    rr(g, -170, -220, 340, 440, 12); g.fillStyle = '#7A3B2E'; g.fill();
    g.strokeStyle = '#E8C27A'; g.lineWidth = 4; rr(g, -150, -200, 300, 400, 8); g.stroke();
    text(g, 'REMEMBERING', 0, -100, { font: F.royal(38), color: '#F6E2B0' });
    text(g, 'F. C. Bartlett', 0, -40, { font: F.serif(32), color: '#F6E2B0' });
    text(g, '1932', 0, 120, { font: F.royal(54), color: '#E8C27A' });
    g.restore();
    text(g, '"The War of the Ghosts"', 330, 620, { font: F.serif(40), color: '#BFF6FF', alpha: bp });
  }
  const cp = prog(t, cue(sc, 'chain'), 4);
  const xs = [760, 950, 1140, 1330, 1520, 1710];
  xs.forEach((x, i) => {
    const a = clamp(cp * 6 - i);
    if (a <= 0) return;
    glowCircle(g, x, 520, 70, C.cyan, 0.3 * a);
    personIcon(g, x, 540, 50 * a, '#E8FDFF');
    // story bubble shrinking along the chain
    const lines = Math.max(1, 6 - i);
    const bw = 150, bh = 30 + lines * 22;
    holoPanel(g, x - bw / 2, 440 - bh - 20, bw, bh, a, i >= 4 ? C.coral : C.cyan);
    for (let k = 0; k < lines; k++) { g.fillStyle = rgba(i >= 4 ? C.coral : C.cyan, 0.8 * a); g.fillRect(x - 55, 440 - bh - 2 + k * 22, (k === lines - 1 ? 50 : 110) - (i % 2) * 10, 8); }
    if (i < xs.length - 1) { g.strokeStyle = rgba(C.cyan, 0.6 * a); g.lineWidth = 4; g.beginPath(); g.moveTo(x + 50, 560); g.lineTo(x + 140, 560); g.stroke(); g.beginPath(); g.moveTo(x + 140, 560); g.lineTo(x + 126, 550); g.lineTo(x + 126, 570); g.closePath(); g.fillStyle = rgba(C.cyan, 0.6 * a); g.fill(); }
  });
  if (cp > 0) text(g, 'PERSON 1  →  PERSON 6', 1235, 650, { font: F.body(34), color: '#8FE9FF', alpha: clamp(cp * 2) });
  const rp = prog(t, cue(sc, 'result'), 0.5);
  ['SHORTER', 'DETAILS LOST', 'DETAILS INVENTED', 'BENT TO FIT EXPECTATIONS'].forEach((s, i) => {
    const a = ease.outBack(clamp(rp * 1 - i * 0.0) * prog(t, cue(sc, 'result') + i * 1.6, 0.5));
    if (a <= 0) return;
    const x = 380 + i * 400;
    g.save(); g.translate(x, 790); g.scale(a, a);
    holoPanel(g, -185, -50, 370, 100, 1, C.coral);
    text(g, s, 0, 2, { font: F.title(s.length > 14 ? 28 : 38), color: '#FFE1E1' });
    g.restore();
  });
  scanlines(g, 0.035);
}

function labLSA(g, sc, t, ctx) {
  hologramGrid(g, t); badge(g, 'SPARK LAB', C.cyan, t, sc);
  text(g, 'Allport & Postman, The Psychology of Rumor (1947)', W / 2, 140, { font: F.body(40), color: '#BFF6FF', alpha: ease.out(prog(t, sc.start, 0.8)) });
  const cards = [
    ['c1', 'LEVELING', 'The story gets shorter. Key details drop out.', C.cyan],
    ['c2', 'SHARPENING', 'A few dramatic details get bigger and louder.', C.gold],
    ['c3', 'ASSIMILATION', 'The story bends to fit what we already believe.', C.coral],
  ];
  cards.forEach(([cn, ttl, desc, col], i) => {
    const p = ease.outBack(prog(t, cue(sc, cn), 0.6));
    if (p <= 0) return;
    const x = 360 + i * 600, y = 560;
    g.save(); g.translate(x, y); g.scale(p, p);
    holoPanel(g, -260, -320, 520, 640, 1, col);
    text(g, String(i + 1), 0, -250, { font: F.title(70), color: col });
    text(g, ttl, 0, -170, { font: F.title(56), color: '#FFFFFF', shadow: { color: col, blur: 18 } });
    // icon animation
    const k = t - cue(sc, cn);
    if (i === 0) for (let r2 = 0; r2 < 5; r2++) { const w = 340 * (1 - clamp((k - r2 * 0.3) / 2.5) * (r2 / 5)); g.fillStyle = rgba(col, r2 < 5 - Math.floor(clamp(k / 3) * 3) ? 0.8 : 0.15); g.fillRect(-170, -70 + r2 * 34, w, 16); }
    if (i === 1) { const s = 1 + 0.6 * ease.outElastic(clamp(k / 1.2)); text(g, 'thief', 0, 10, { font: F.title(50 * s), color: col, shadow: { color: col, blur: 20 } }); text(g, 'took?', -120, -60, { font: F.body(30), color: rgba('#FFFFFF', 0.4) }); text(g, 'maybe', 120, 80, { font: F.body(30), color: rgba('#FFFFFF', 0.4) }); }
    if (i === 2) {
      const m = ease.inOut(clamp(k / 2));
      g.strokeStyle = col; g.lineWidth = 6;
      g.strokeRect(-60, 30, 120, 90);
      g.fillStyle = rgba(col, 0.6);
      g.beginPath(); g.moveTo(-60, -90 + m * 120); g.lineTo(60, -90 + m * 120); g.lineTo(lerp(60, 60, m), lerp(-20, 30, m) + m * 0); g.lineTo(lerp(-80, -60, m), lerp(-10, 30, m)); g.closePath(); g.fill();
      circle(g, lerp(-20, 0, m), lerp(-110, -30, m), 26); g.fill();
    }
    paragraph(g, desc, 0, 170, 440, 50, { font: F.body(36), color: '#E8FDFF' });
    g.restore();
  });
  scanlines(g, 0.035);
}

function labChain(g, sc, t, ctx) {
  hologramGrid(g, t); badge(g, 'SPARK LAB · RUMOR TRACKER', C.cyan, t, sc);
  const msgs = [
    ['m1', '12:10 PM', '"His family had some problems."', '#BFF6FF'],
    ['m2', '12:20 PM', '"His family is in trouble."', '#FFE7A3'],
    ['m3', '12:40 PM', '"His family is in trouble with the police."', '#FFB38A'],
    ['m4', '1:15 PM', '"His whole family are criminals. That\'s why they ran away to Harbor Hill."', '#FF8A8A'],
  ];
  let y = 130;
  msgs.forEach(([cn, tm, s, col], i) => {
    g.font = F.body(40);
    const nl = wrap(g, s, 1320).length;
    const ph = 96 + nl * 48;
    const p = ease.out(prog(t, cue(sc, cn), 0.5));
    if (p > 0) {
      const shake = i === 3 ? Math.sin(t * 40) * 4 * clamp(1 - (t - cue(sc, cn)) / 1.5) : 0;
      g.save(); g.globalAlpha *= p; g.translate((1 - p) * -200 + shake, 0);
      holoPanel(g, 260, y, 1400, ph, 1, i === 3 ? C.coral : C.cyan);
      text(g, tm, 300, y + 36, { font: F.body(30), color: '#8FE9FF', align: 'left' });
      paragraph(g, s, 300, y + 86, 1320, 48, { font: F.body(40), color: col, align: 'left' });
      g.restore();
      if (i > 0) { g.fillStyle = rgba(C.cyan, 0.6 * p); g.beginPath(); g.moveTo(960, y - 4); g.lineTo(940, y - 22); g.lineTo(980, y - 22); g.closePath(); g.fill(); }
    }
    y += ph + 30;
  });
  const fp = prog(t, cue(sc, 'm4') + 2.5, 0.6);
  if (fp > 0) stamp(g, 'FALSE', 1640, 150, fp, '#FF5A6A', 110);
  scanlines(g, 0.035);
}

function labMIT(g, sc, t, ctx) {
  hologramGrid(g, t); badge(g, 'SPARK LAB', C.cyan, t, sc);
  const ip = ease.out(prog(t, cue(sc, 'intro'), 0.6));
  const raceT = cue(sc, 'race'), brainT = cue(sc, 'brain');
  const fadeIntro = 1 - ease.out(prog(t, cue(sc, 'bar1') - 0.3, 0.5));
  if (ip > 0 && fadeIntro > 0) {
    g.save(); g.globalAlpha *= ip * fadeIntro;
    holoPanel(g, 360, 200, 1200, 600);
    text(g, 'Vosoughi, Roy & Aral (2018)', W / 2, 290, { font: F.title(64), color: '#FFFFFF' });
    text(g, 'Science · "The spread of true and false news online"', W / 2, 370, { font: F.body2(36), color: '#8FE9FF' });
    [['~126,000', 'stories'], ['~3 million', 'people'], ['11', 'years']].forEach(([n, l], i) => {
      const a = ease.outBack(prog(t, cue(sc, 'intro') + 2 + i * 1.6, 0.5));
      text(g, n, 560 + i * 400, 560, { font: F.title(86 * Math.max(0.01, a)), color: C.cyan, shadow: { color: C.cyan, blur: 20 } });
      text(g, l, 560 + i * 400, 650, { font: F.body(40), color: '#E8FDFF', alpha: clamp(a) });
    });
    g.restore();
  }
  const bp = ease.out(prog(t, cue(sc, 'bar1'), 1.4));
  const barFade = 1 - ease.out(prog(t, brainT - 0.3, 0.5));
  if (bp > 0 && barFade > 0) {
    g.save(); g.globalAlpha *= clamp(bp * 3) * barFade;
    text(g, 'CHANCE OF BEING SHARED', 520, 210, { font: F.body(40), color: '#BFF6FF' });
    const base = 820, unit = 330;
    [['TRUE', 1, C.cyan], ['FALSE', 1.7, C.coral]].forEach(([l, v, col], i) => {
      const x = 330 + i * 380, h = unit * v * bp;
      g.fillStyle = linGrad(g, 0, base - h, 0, base, [[0, col], [1, rgba(col, 0.3)]]);
      rr(g, x, base - h, 200, h, 14); g.fill();
      text(g, l, x + 100, base + 50, { font: F.title(44), color: col });
    });
    text(g, '+70%', 810, 820 - 330 * 1.7 * bp - 50, { font: F.title(76), color: '#FFFFFF', alpha: clamp(bp * 2 - 1), shadow: { color: C.coral, blur: 20 } });
    // race to 1,500 people
    const rp = prog(t, raceT, 9);
    if (rp > 0) {
      text(g, 'RACE TO 1,500 PEOPLE', 1440, 210, { font: F.body(40), color: '#BFF6FF' });
      [['FALSE', C.coral, 1], ['TRUE', C.cyan, 1 / 6]].forEach(([l, col, sp], i) => {
        const y = 400 + i * 230;
        holoPanel(g, 1080, y - 70, 760, 140, 1, col);
        const x = 1120 + 660 * clamp(rp * 1.6 * sp * (i === 0 ? 1 : 1.6));
        g.strokeStyle = rgba(col, 0.4); g.setLineDash([12, 12]); g.lineWidth = 3; g.beginPath(); g.moveTo(1120, y); g.lineTo(1800, y); g.stroke(); g.setLineDash([]);
        glowCircle(g, x, y, 50, col, 0.6); personIcon(g, x, y + 6, 26, '#FFFFFF');
        text(g, l, 1120, y - 40, { font: F.title(30), color: col, align: 'left' });
      });
      text(g, 'Truth took ~6× longer', 1460, 780, { font: F.title(54), color: '#FFFFFF', alpha: ease.out(prog(t, raceT + 3, 0.6)) });
    }
    g.restore();
  }
  const brp = ease.out(prog(t, brainT, 0.8));
  if (brp > 0) {
    g.save(); g.globalAlpha *= brp;
    brain(g, W / 2, 470, 1.4, t);
    ['NEW!', 'SHOCKING!', 'SURPRISE!'].forEach((s, i) => {
      const a = ease.outBack(prog(t, brainT + 0.8 + i * 0.7, 0.5));
      const ang = -2.2 + i * 1.1;
      text(g, s, W / 2 + Math.cos(ang) * 430, 470 + Math.sin(ang) * 260, { font: F.title(58 * Math.max(0.01, a)), color: C.gold, shadow: { color: C.gold, blur: 20 } });
    });
    text(g, 'Lies run. Truth walks.', W / 2, 880, { font: F.title(72), color: '#FFFFFF', alpha: ease.out(prog(t, brainT + 7, 0.8)), shadow: { color: C.cyan, blur: 24 } });
    g.restore();
  }
  scanlines(g, 0.035);
}

function brain(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  glowCircle(g, 0, 0, 260, C.cyan, 0.2);
  g.strokeStyle = C.cyan; g.lineWidth = 6; g.shadowColor = C.cyan; g.shadowBlur = 16;
  g.beginPath();
  g.moveTo(-180, 40); g.bezierCurveTo(-230, -60, -160, -170, -60, -160); g.bezierCurveTo(-20, -200, 60, -200, 90, -160); g.bezierCurveTo(190, -170, 240, -60, 190, 30); g.bezierCurveTo(200, 110, 120, 150, 60, 120); g.lineTo(40, 170); g.lineTo(0, 170); g.lineTo(10, 120); g.bezierCurveTo(-80, 150, -200, 130, -180, 40);
  g.stroke();
  g.lineWidth = 4;
  for (const [a, b, c, d] of [[-120, -100, -60, -40], [-40, -150, 0, -60], [60, -120, 120, -60], [-100, 20, -20, 60], [40, 0, 130, 40]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 30, (b + d) / 2 - 30, c, d); g.stroke(); }
  // sparkling neurons
  const r = rng(5);
  for (let i = 0; i < 16; i++) { const px = -150 + r() * 300, py = -140 + r() * 230; glowCircle(g, px, py, 14, C.gold, 0.4 + 0.6 * Math.max(0, Math.sin(t * 4 + i))); }
  g.restore();
}

function labBrain(g, sc, t, ctx) {
  hologramGrid(g, t); badge(g, 'SPARK LAB · BONUS DATA', C.cyan, t, sc);
  const talkT = cue(sc, 'talk'), rewT = cue(sc, 'reward'), testT = cue(sc, 'test');
  const pp = ease.out(prog(t, talkT, 1.5));
  const f1 = 1 - ease.out(prog(t, testT - 0.2, 0.5));
  if (pp > 0 && f1 > 0) {
    g.save(); g.globalAlpha *= f1;
    const cx = 560, cy = 540, R = 260;
    circle(g, cx, cy, R); g.fillStyle = rgba(C.cyan, 0.1); g.fill();
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.65 * pp); g.closePath();
    g.fillStyle = rgba(C.gold, 0.85); g.fill();
    text(g, '~2/3', cx, cy - 10, { font: F.title(96), color: '#FFFFFF', alpha: pp });
    text(g, 'of conversation is', cx, cy + 60, { font: F.body(30), color: '#FFFFFF', alpha: pp });
    text(g, 'about social topics', cx, cy + 96, { font: F.body(30), color: '#FFFFFF', alpha: pp });
    text(g, 'Dunbar, Marriott & Duncan (1997)', cx, 900, { font: F.body2(32), color: '#8FE9FF', alpha: pp });
    const rp = ease.out(prog(t, rewT, 1));
    if (rp > 0) {
      const pts = [[1180, 380], [1440, 300], [1700, 400], [1260, 640], [1560, 620], [1440, 840]];
      g.strokeStyle = rgba(C.gold, 0.6 * rp); g.lineWidth = 4;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if ((i + j) % 2) { g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[j]); g.stroke(); }
      pts.forEach(([x, y], i) => { glowCircle(g, x, y, 60 * rp, C.gold, 0.4); personIcon(g, x, y + 8, 34 * rp, '#FFFFFF'); });
      text(g, 'CONNECTED · IMPORTANT · IN THE KNOW', 1440, 960, { font: F.body(32), color: '#FFE7A3', alpha: rp });
    }
    g.restore();
  }
  const tp = ease.out(prog(t, testT, 0.8));
  if (tp > 0) {
    g.save(); g.globalAlpha *= tp;
    holoPanel(g, 260, 120, 1400, 740, 1, C.gold);
    text(g, 'THE STANDING-RIGHT-HERE TEST', W / 2, 205, { font: F.title(60), color: '#FFE7A3' });
    paragraph(g, '"Would I say this exact thing if they were standing right next to me?"', W / 2, 320, 1200, 70, { font: F.serif(56), color: '#FFFFFF' });
    personIcon(g, 760, 610, 110, rgba('#FFFFFF', 0.9));
    g.setLineDash([10, 10]); g.strokeStyle = rgba(C.gold, 0.9); g.lineWidth = 5; g.beginPath(); g.arc(1160, 590, 120, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    personIcon(g, 1160, 610, 110, rgba(C.gold, 0.35 + 0.25 * Math.sin(t * 3)));
    text(g, 'NO?  →  it\'s probably gossip', W / 2, 790, { font: F.title(46), color: '#FFFFFF', alpha: ease.out(prog(t, testT + 5, 0.6)) });
    g.restore();
  }
  scanlines(g, 0.035);
}

function labFormula(g, sc, t, ctx) {
  hologramGrid(g, t); badge(g, 'SPARK LAB', C.cyan, t, sc);
  const ip = ease.out(prog(t, sc.start, 1));
  const zeroT = cue(sc, 'zero'), askT = cue(sc, 'ask');
  const amb = 1 - ease.inOut(prog(t, zeroT + 0.4, 2.0));
  const imp = 0.85;
  holoText(g, 'RUMOR  =  IMPORTANCE  ×  AMBIGUITY', W / 2, 170, 72, t, { alpha: ip });
  text(g, 'R ≈ i × a   (Allport & Postman, 1947)', W / 2, 245, { font: F.body2(34), color: '#8FE9FF', alpha: ip });
  const slider = (label, v, y, col, p, hint) => {
    if (p <= 0) return;
    g.save(); g.globalAlpha *= p;
    text(g, label, 330, y, { font: F.title(48), color: col, align: 'left' });
    rr(g, 720, y - 22, 700, 44, 22); g.fillStyle = rgba(col, 0.15); g.fill();
    rr(g, 720, y - 22, Math.max(44, 700 * v), 44, 22); g.fillStyle = col; g.fill();
    text(g, `${Math.round(v * 100)}%`, 1480, y, { font: F.title(44), color: '#FFFFFF', align: 'left' });
    if (hint) text(g, hint, 720, y + 56, { font: F.body2(30), color: rgba('#FFFFFF', 0.75), align: 'left' });
    g.restore();
  };
  slider('IMPORTANCE', imp, 370, C.gold, ease.out(prog(t, cue(sc, 'imp'), 0.6)), 'someone we know · scary · juicy');
  slider('AMBIGUITY', amb, 510, C.cyan, ease.out(prog(t, cue(sc, 'amb'), 0.6)), amb < 0.05 ? 'facts are clear!' : 'who posted it? nobody asked him');
  // fog over ambiguity
  const ap = ease.out(prog(t, cue(sc, 'amb'), 0.6));
  if (ap > 0 && amb > 0.02) { const r = rng(8); for (let i = 0; i < 12; i++) glowCircle(g, 720 + r() * 700 + Math.sin(t + i) * 30, 510 + (r() - 0.5) * 80, 70, '#C9D6E8', 0.12 * amb * ap); }
  const rv = imp * amb;
  const rp = ease.out(prog(t, cue(sc, 'imp'), 0.6));
  if (rp > 0) {
    text(g, 'RUMOR STRENGTH', 330, 660, { font: F.title(48), color: C.coral, align: 'left', alpha: rp });
    rr(g, 720, 638, 700, 44, 22); g.fillStyle = rgba(C.coral, 0.15); g.fill();
    rr(g, 720, 638, Math.max(44, 700 * rv * (t > cue(sc, 'amb') ? 1 : 0.5)), 44, 22); g.fillStyle = C.coral; g.fill();
  }
  const zp = ease.outBack(prog(t, zeroT + 2.2, 0.6));
  if (zp > 0) text(g, '0 × anything = 0', W / 2, 790, { font: F.title(70 * Math.max(0.01, zp)), color: '#FFFFFF', shadow: { color: C.cyan, blur: 20 } });
  const kp = ease.outBack(prog(t, askT, 0.6));
  if (kp > 0) {
    g.save(); g.translate(1690, 510); g.scale(kp, kp);
    glowCircle(g, 0, 0, 200, C.gold, 0.4 + 0.2 * Math.sin(t * 4));
    rr(g, -130, -70, 260, 140, 70); g.fillStyle = C.gold; g.fill();
    text(g, 'ASK', 0, 4, { font: F.title(84), color: '#2A1E00' });
    g.restore();
  }
  scanlines(g, 0.035);
}

// -------------------------------------------------------------- act 2 bits
function locker(g, sc, t, ctx) {
  const d = t - sc.start;
  const z = 1.0 + 0.1 * ease.inOut(prog(t, sc.start, sc.end - sc.start)) + (t > cue(sc, 'reveal') ? 0.08 * ease.out(prog(t, cue(sc, 'reveal'), 0.4)) : 0);
  g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  g.fillStyle = '#2E5E93'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) {
    const x = 160 + i * 560;
    g.fillStyle = linGrad(g, x, 0, x + 520, 0, [[0, '#3F7FBF'], [1, '#2F67A2']]); g.fillRect(x, -20, 520, 1120);
    g.strokeStyle = '#21497A'; g.lineWidth = 8; g.strokeRect(x, -20, 520, 1120);
    for (let k = 0; k < 6; k++) { g.fillStyle = '#21497A'; rr(g, x + 120, 90 + k * 34, 280, 14, 7); g.fill(); }
    rr(g, x + 430, 520, 40, 160, 16); g.fillStyle = '#C9D3DE'; g.fill();
    text(g, String(216 + i), x + 260, 380, { font: F.title(60), color: rgba('#FFFFFF', 0.5) });
  }
  const np = prog(t, cue(sc, 'note'), 0.4);
  if (np > 0) {
    const s = lerp(2.2, 1, ease.out(np));
    g.save(); g.translate(980, 600); g.rotate(0.06); g.scale(s, s); g.globalAlpha *= clamp(np * 3);
    g.fillStyle = '#FFE45C'; g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 24; g.fillRect(-170, -170, 340, 340); g.shadowBlur = 0;
    g.fillStyle = '#F2D23C'; g.beginPath(); g.moveTo(170, 120); g.lineTo(120, 170); g.lineTo(170, 170); g.closePath(); g.fill();
    // marker writing
    const wp = clamp((t - cue(sc, 'reveal')) / 0.9);
    if (wp > 0) { g.save(); g.beginPath(); g.rect(-170, -170, 340 * wp, 340); g.clip(); text(g, 'THIEF', 0, 10, { font: F.hand(130), color: '#111' }); g.restore(); }
    g.restore();
  }
  g.restore();
  vignette(g, 0.7);
  if (t > cue(sc, 'reveal')) { g.fillStyle = `rgba(80,0,10,${0.18 * prog(t, cue(sc, 'reveal'), 0.5)})`; g.fillRect(0, 0, W, H); }
}

function lighthouseExt(g, sc, t, ctx) {
  const p = ease.inOut(prog(t, sc.start, sc.end - sc.start));
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#7EC8FF'], [1, '#E6F6FF']]); g.fillRect(0, 0, W, H);
  glowCircle(g, 400, 200, 260, '#FFFFFF', 0.6); circle(g, 400, 200, 70); g.fillStyle = '#FFFCE8'; g.fill();
  const r = rng(6);
  for (let i = 0; i < 6; i++) { const x = ((r() * W + t * 12 * (0.5 + r())) % (W + 400)) - 200, y = 100 + r() * 250; g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy, rr2] of [[0, 0, 50], [50, -15, 60], [100, 0, 45]]) { circle(g, x + dx, y + dy, rr2); g.fill(); } }
  g.save(); g.translate(0, -p * 60);
  g.fillStyle = '#7FC6E8'; g.fillRect(0, 760, W, 400);
  river(g, t, 800, false);
  g.fillStyle = '#6DBB63'; g.beginPath(); g.moveTo(700, 820); g.quadraticCurveTo(1100, 680, 1600, 700); g.lineTo(W, 720); g.lineTo(W, 860); g.lineTo(700, 860); g.fill();
  drawLighthouse(g, 1180, 760, 640, t, { beam: false, day: true });
  // little building + garden
  g.fillStyle = '#F2E6D0'; g.fillRect(1320, 640, 260, 130); g.fillStyle = '#C0504D'; g.beginPath(); g.moveTo(1300, 640); g.lineTo(1450, 570); g.lineTo(1600, 640); g.closePath(); g.fill();
  text(g, 'THE LIGHTHOUSE', 1450, 700, { font: F.title(30), color: '#2B2F45' });
  // birds
  for (let i = 0; i < 4; i++) { const x = 300 + ((t * 60 + i * 140) % 1400), y = 300 + Math.sin(t + i) * 30 + i * 20; g.strokeStyle = '#2B2F45'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 18, y); g.quadraticCurveTo(x - 8, y - 10 * Math.abs(Math.sin(t * 6 + i)), x, y); g.quadraticCurveTo(x + 8, y - 10 * Math.abs(Math.sin(t * 6 + i)), x + 18, y); g.stroke(); }
  g.restore();
  vignette(g, 0.2);
}

// --------------------------------------------------------------- HERO FILE
function paperBg(g, t, tone = '#EAD9B5') {
  g.fillStyle = linGrad(g, 0, 0, W, H, [[0, shade(tone, 0.05)], [1, shade(tone, -0.08)]]); g.fillRect(0, 0, W, H);
  const r = rng(14);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(90,60,20,${r() * 0.06})`; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
  g.fillStyle = radGrad(g, W / 2, H / 2, H * 0.3, H, [[0, 'rgba(90,60,20,0)'], [1, 'rgba(90,60,20,0.35)']]); g.fillRect(0, 0, W, H);
}

function heroTitle(g, sc, t, ctx) {
  paperBg(g, t);
  const d = t - sc.start;
  stamp(g, 'HERO FILE', W / 2, 430, prog(d, 0.2, 0.5), '#8A2A1E', 180, -0.08);
  const s = 'CASE: THE NIGHT OF THE MARTIANS · OCTOBER 30, 1938';
  const n = Math.floor(clamp((d - 0.8) / 1.8) * s.length);
  text(g, s.slice(0, n), W / 2, 700, { font: F.type(48), color: '#2A2018' });
}

function radioSet(g, x, y, s, on, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#6B3E1E';
  g.beginPath(); g.moveTo(-220, 260); g.lineTo(-220, -60); g.bezierCurveTo(-220, -300, 220, -300, 220, -60); g.lineTo(220, 260); g.closePath(); g.fill();
  g.strokeStyle = '#3E2210'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#C9A46A'; g.beginPath(); g.moveTo(-160, 120); g.lineTo(-160, -40); g.bezierCurveTo(-160, -220, 160, -220, 160, -40); g.lineTo(160, 120); g.closePath(); g.fill();
  g.strokeStyle = '#6B3E1E'; g.lineWidth = 8; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 40, -170 + Math.abs(k) * 14); g.lineTo(k * 40, 120); g.stroke(); }
  circle(g, 0, 190, 40); g.fillStyle = on ? '#FFD66B' : '#8A7A5A'; g.fill();
  if (on) glowCircle(g, 0, 190, 100, '#FFD66B', 0.5);
  for (const sx of [-130, 130]) { circle(g, sx, 200, 24); g.fillStyle = '#3E2210'; g.fill(); }
  g.restore();
}

function heroRadio(g, sc, t, ctx) {
  paperBg(g, t, '#E5D2AA');
  const onT = cue(sc, 'onair');
  const on = t > onT;
  radioSet(g, 560, 560, 1.4, on, t);
  if (on) {
    for (let k = 0; k < 5; k++) {
      const p = ((t - onT) * 0.5 + k / 5) % 1;
      g.strokeStyle = `rgba(110,60,20,${0.5 * (1 - p)})`; g.lineWidth = 6;
      g.beginPath(); g.arc(560, 400, 260 + p * 500, -0.6, 0.6); g.stroke();
    }
    const mp = ease.out(prog(t, onT + 1, 1.5));
    g.save(); g.globalAlpha *= mp;
    glowCircle(g, 1420, 380, 260, '#E8553A', 0.25);
    circle(g, 1420, 380, 150); g.fillStyle = radGrad(g, 1370, 330, 20, 170, [[0, '#F08A5D'], [1, '#9C3B22']]); g.fill();
    g.fillStyle = 'rgba(80,20,10,0.35)'; for (const [x, y, r] of [[1380, 340, 30], [1470, 420, 22], [1440, 320, 14]]) { circle(g, x, y, r); g.fill(); }
    text(g, 'MARS', 1420, 590, { font: F.type(54), color: '#5A2A14' });
    g.restore();
    rr(g, 1180, 760, 480, 110, 16); g.fillStyle = 'rgba(160,30,20,0.9)'; g.fill();
    text(g, 'ON THE AIR', 1420, 818, { font: F.bebas(80), color: '#FFF1E0', alpha: 0.75 + 0.25 * Math.sin(t * 6), spacing: 6 });
  } else {
    text(g, 'CBS RADIO · 8:00 PM', 1380, 540, { font: F.type(56), color: '#3A2A1A', alpha: ease.out(prog(t, sc.start, 1)) });
  }
  text(g, 'Grovers Mill, New Jersey', 1420, 680, { font: F.type(38), color: '#5A4A3A', alpha: ease.out(prog(t, onT + 6, 1)) });
}

function newspaper(g, x, y, s, rot, headline, sub) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#F4EEDC'; g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 30; g.fillRect(-420, -300, 840, 600); g.shadowBlur = 0;
  text(g, 'THE DAILY HERALD', 0, -250, { font: F.royal(48), color: '#1A1A1A' });
  g.fillStyle = '#1A1A1A'; g.fillRect(-390, -215, 780, 4); g.fillRect(-390, -205, 780, 2);
  text(g, 'MONDAY, OCTOBER 31, 1938', 0, -180, { font: F.type(22), color: '#333' });
  paragraph(g, headline, 0, -110, 780, 76, { font: F.bebas(84), color: '#111' });
  text(g, sub, 0, 70, { font: F.serif(28), color: '#333' });
  g.fillStyle = 'rgba(0,0,0,0.35)';
  for (let c = 0; c < 3; c++) for (let l = 0; l < 7; l++) g.fillRect(-380 + c * 260, 110 + l * 24, 230 - (l === 6 ? 90 : 0), 8);
  g.restore();
}

function heroNewspaper(g, sc, t, ctx) {
  paperBg(g, t, '#D9C49C');
  const d = t - sc.start;
  const sp = ease.out(prog(d, 0.2, 1.0));
  newspaper(g, W / 2, 540, lerp(0.1, 1.05, sp), (1 - sp) * 8 - 0.04, 'RADIO LISTENERS IN PANIC', 'Martian "invasion" broadcast blamed for fear (dramatized)');
  const mt = cue(sc, 'more');
  [['FAKE RADIO WAR STIRS TERROR', -0.2, 420, 300], ['MARS "ATTACK" SCARE!', 0.15, 1500, 760], ['NATION IN HYSTERIA?', 0.08, 1500, 300]].forEach(([h, r, x, y], i) => {
    const p = ease.out(prog(t, mt + i * 0.7, 0.8));
    if (p > 0) newspaper(g, x, y, lerp(0.1, 0.55, p), r + (1 - p) * 6, h, '(dramatized headline)');
  });
}

function heroChart(g, sc, t, ctx) {
  paperBg(g, t, '#E5D2AA');
  const d = t - sc.start;
  text(g, 'C. E. HOOPER RATINGS SURVEY · THAT NIGHT', W / 2, 110, { font: F.type(46), color: '#2A2018', alpha: ease.out(prog(d, 0.2, 0.8)) });
  text(g, '5,000 homes asked: "What are you listening to?"', W / 2, 180, { font: F.serif(36), color: '#4A3A2A', alpha: ease.out(prog(d, 1, 0.8)) });
  const cols = 25, rows = 4, s = 54;
  const x0 = W / 2 - (cols * s) / 2, y0 = 300;
  for (let i = 0; i < 100; i++) {
    const p = ease.outBack(prog(d, 1.6 + i * 0.03, 0.4));
    if (p <= 0) continue;
    const cx = x0 + (i % cols) * s + s / 2, cy = y0 + Math.floor(i / cols) * s * 1.6 + s / 2;
    const hot = i === 37 || i === 62;
    const pulse = hot ? 1 + 0.15 * Math.sin(t * 5) : 1;
    g.save(); g.translate(cx, cy); g.scale(p * pulse, p * pulse);
    g.fillStyle = hot ? '#C0392B' : '#5B6E8A';
    g.beginPath(); g.moveTo(-18, 6); g.lineTo(0, -14); g.lineTo(18, 6); g.lineTo(18, 22); g.lineTo(-18, 22); g.closePath(); g.fill();
    g.restore();
  }
  const lp = ease.out(prog(d, 5.5, 0.8));
  g.save(); g.globalAlpha *= lp;
  g.fillStyle = '#C0392B'; g.fillRect(420, 690, 40, 40);
  text(g, '≈ 2% said the Orson Welles play', 480, 712, { font: F.serif(40), color: '#2A2018', align: 'left' });
  g.fillStyle = '#5B6E8A'; g.fillRect(420, 770, 40, 40);
  text(g, 'most were listening to other shows', 480, 792, { font: F.serif(40), color: '#2A2018', align: 'left' });
  g.restore();
  const np = ease.out(prog(t, cue(sc, 'note'), 0.8));
  if (np > 0) {
    g.save(); g.translate(1480, 730); g.rotate(0.04); g.globalAlpha *= np;
    g.fillStyle = '#FFF6C8'; g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 16; g.fillRect(-300, -120, 600, 240); g.shadowBlur = 0;
    paragraph(g, 'Some were scared. A nationwide panic? The evidence isn\'t there.', 0, -60, 540, 50, { font: F.hand(46), color: '#222' });
    g.restore();
  }
  text(g, 'Source: Pooley & Socolow (2013); Hooper survey data, Oct 30, 1938', W / 2, 1040, { font: F.body2(26), color: '#5A4A3A', alpha: lp });
}

function heroFeathers(g, sc, t, ctx) {
  const d = t - sc.start;
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#4B5FA8'], [0.6, '#E89A8A'], [1, '#FFD3A0']]); g.fillRect(0, 0, W, H);
  // far town
  g.fillStyle = '#5A4E7A'; for (let i = 0; i < 18; i++) { const x = 900 + i * 60, h = 40 + (i * 37) % 70; g.fillRect(x, 820 - h, 50, h); }
  g.fillStyle = '#7A9EC4'; g.fillRect(800, 820, 1120, 260);
  // hill
  g.fillStyle = '#3E6B4A'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, 700); g.quadraticCurveTo(300, 560, 700, 640); g.quadraticCurveTo(900, 690, 1000, H); g.closePath(); g.fill();
  // man silhouette
  g.fillStyle = '#1D2340';
  circle(g, 420, 520, 28); g.fill();
  g.beginPath(); g.moveTo(390, 550); g.lineTo(450, 550); g.lineTo(470, 660); g.lineTo(370, 660); g.closePath(); g.fill();
  const cutT = cue(sc, 'cut'), gatherT = cue(sc, 'gather');
  // pillow
  if (t < cutT + 0.3) { g.fillStyle = '#FFFFFF'; rr(g, 450, 560, 110, 70, 30); g.fill(); }
  if (t > cutT) {
    const r = rng(42);
    for (let i = 0; i < 160; i++) {
      const delay = r() * 1.5, sp = 120 + r() * 260, ang = -0.7 + r() * 0.9, fall = r() * 40;
      const k = Math.max(0, t - cutT - delay);
      const x = 500 + Math.cos(ang) * sp * k + k * k * 18;
      const y = 590 + Math.sin(ang) * sp * k * 0.6 + fall * k + Math.sin(k * 2 + i) * 30;
      if (k === 0 || x > W + 50) continue;
      g.save(); g.translate(x, y); g.rotate(k * 2 + i);
      g.fillStyle = 'rgba(255,255,255,0.92)'; ellipse(g, 0, 0, 14, 5); g.fill();
      g.strokeStyle = 'rgba(200,200,220,0.9)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke();
      g.restore();
    }
  }
  const sp2 = ease.out(prog(t, gatherT + 5.5, 1.2));
  if (sp2 > 0) text(g, 'So are your words.', 1300, 300, { font: F.serif(96), color: '#FFFFFF', alpha: sp2, shadow: { color: 'rgba(0,0,0,0.4)', blur: 20 } });
  vignette(g, 0.4);
}

// -------------------------------------------------------------- WORD VAULT
function vaultBg(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#0A0E2A'], [1, '#1A1440']]); g.fillRect(0, 0, W, H);
  lightRays(g, W / 2, H + 100, t, '#FFD66B', 18, 1500, 0.07, 0.02);
  particles(g, t, { n: 60, color: '#FFD66B', size: 2.4, speed: 18, alpha: 0.55 });
}

function vaultTitle(g, sc, t, ctx) {
  vaultBg(g, t);
  const d = t - sc.start;
  const p = ease.out(prog(d, 0.1, 1.2));
  // vault door opening
  g.save(); g.translate(W / 2, 520);
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * 760 * p, 0); g.globalAlpha *= 1 - 0.6 * p;
    rr(g, s > 0 ? 0 : -330, -330, 330, 660, 20); g.fillStyle = '#2A2650'; g.fill(); g.strokeStyle = '#C9A04A'; g.lineWidth = 6; g.stroke();
    circle(g, s * 165, 0, 80); g.strokeStyle = '#C9A04A'; g.lineWidth = 8; g.stroke();
    g.restore();
  }
  glowCircle(g, 0, 0, 500 * p, '#FFD66B', 0.6 * p);
  g.restore();
  text(g, 'WORD VAULT', W / 2, 520, { font: F.royal(150), color: '#FFE7A3', alpha: ease.out(prog(d, 0.8, 0.8)), shadow: { color: '#FFB800', blur: 40 } });
  text(g, 'What God\'s Word says', W / 2, 660, { font: F.serif(48), color: '#FFF4D6', alpha: ease.out(prog(d, 1.4, 0.8)) });
}

function verse(g, sc, t, ctx) {
  vaultBg(g, t);
  const d = t - sc.start, dur = sc.end - sc.start;
  const txt = sc.params.text || '';
  const reveal = clamp(d / Math.max(2, Math.min(dur * 0.7, txt.length / 22)));
  // scroll
  g.save(); g.globalAlpha *= ease.out(prog(d, 0, 0.5));
  rr(g, 180, 150, 1560, 760, 30); g.fillStyle = 'rgba(255,230,170,0.06)'; g.fill();
  g.strokeStyle = rgba('#FFD66B', 0.5); g.lineWidth = 3; g.stroke();
  g.restore();
  text(g, sc.params.ref || '', W / 2, 240, { font: F.royal(64), color: '#FFD66B', alpha: ease.out(prog(d, 0.1, 0.6)), shadow: { color: '#FFB800', blur: 20 } });
  g.font = F.serif(txt.length > 170 ? 48 : 58);
  const fs = txt.length > 170 ? 48 : 58;
  const lines = wrap(g, '"' + txt + '"', 1380);
  const lh = fs * 1.45;
  const y0 = 560 - ((lines.length - 1) * lh) / 2;
  let shown = Math.floor(reveal * ('"' + txt + '"').length);
  lines.forEach((l, i) => {
    const part = l.slice(0, Math.max(0, shown));
    shown -= l.length + 1;
    if (part) text(g, part, W / 2 - g.measureText(l).width / 2, y0 + i * lh, { font: F.serif(fs), color: '#FFF8E6', align: 'left', shadow: { color: 'rgba(255,200,80,0.5)', blur: 14 } });
  });
  text(g, 'World English Bible', W / 2, 870, { font: F.body2(28), color: rgba('#FFE7A3', 0.7), alpha: ease.out(prog(d, 1, 0.6)) });
}

function vaultPeter(g, sc, t, ctx) {
  const d = t - sc.start;
  const denT = cue(sc, 'denials'), sunT = cue(sc, 'sunrise'), resT = cue(sc, 'restore');
  const split = ease.inOut(prog(t, sunT, 1.5));
  // left: night fire
  const night = (x0, w) => {
    g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip();
    g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#070A20'], [1, '#1C1838']]); g.fillRect(x0, 0, w, H);
    stars(g, t, 60, 4, H * 0.5);
    const fx = x0 + w / 2;
    fire(g, fx, 800, 1.2, t);
    g.fillStyle = '#0A0A18'; circle(g, fx - 200, 640, 34); g.fill(); g.beginPath(); g.moveTo(fx - 240, 680); g.lineTo(fx - 160, 680); g.lineTo(fx - 150, 860); g.lineTo(fx - 250, 860); g.closePath(); g.fill();
    ['"I don\'t know the man."', '"I don\'t know the man."', '"I don\'t know the man."'].forEach((s, i) => {
      const p = ease.outBack(prog(t, denT + i * 1.3, 0.5));
      if (p <= 0) return;
      const y = 200 + i * 140;
      g.save(); g.translate(fx, y); g.scale(p, p);
      rr(g, -300, -50, 600, 100, 30); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
      text(g, s, 0, 2, { font: F.serif(40), color: '#3A1418' });
      text(g, '✕', 330, 0, { font: F.title(60), color: C.coral });
      g.restore();
    });
    g.restore();
  };
  const dawn = (x0, w) => {
    g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip();
    g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#FFB38A'], [0.5, '#FFE0A8'], [0.62, '#8FC9E8'], [1, '#4A86B8']]); g.fillRect(x0, 0, w, H);
    const fx = x0 + w / 2;
    glowCircle(g, fx + 200, 640, 260, '#FFF2C0', 0.7); circle(g, fx + 200, 660, 90); g.fillStyle = '#FFF6D8'; g.fill();
    g.fillStyle = '#4A86B8'; g.fillRect(x0, 670, w, H);
    g.fillStyle = '#E8CF9A'; g.beginPath(); g.moveTo(x0, 860); g.quadraticCurveTo(fx, 780, x0 + w, 850); g.lineTo(x0 + w, H); g.lineTo(x0, H); g.fill();
    fire(g, fx, 900, 1.0, t);
    g.fillStyle = '#B8B8C8'; for (const dx of [-40, 0, 40]) { ellipse(g, fx + dx, 880, 26, 9); g.fill(); }
    ['"Do you love me?"', '"Do you love me?"', '"Do you love me?"'].forEach((s, i) => {
      const p = ease.outBack(prog(t, resT + i * 0.7, 0.5));
      if (p <= 0) return;
      const y = 200 + i * 140;
      g.save(); g.translate(fx, y); g.scale(p, p);
      rr(g, -280, -50, 560, 100, 30); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
      text(g, s, 0, 2, { font: F.serif(40), color: '#1D2340' });
      text(g, '♥', 310, 0, { font: F.title(56), color: '#FF5A7A' });
      g.restore();
    });
    g.restore();
  };
  const wl = lerp(W, W / 2, split);
  night(0, wl);
  if (split > 0) dawn(wl, W - wl);
  if (split > 0) { g.fillStyle = '#FFD66B'; g.fillRect(wl - 3, 0, 6, H); }
  text(g, 'JOHN 18', wl / 2, 80, { font: F.royal(40), color: '#FFE7A3', alpha: 0.8 });
  if (split > 0.5) text(g, 'JOHN 21', wl + (W - wl) / 2, 80, { font: F.royal(40), color: '#1D2340', alpha: split });
  const rp = ease.out(prog(t, resT + 3, 1));
  if (rp > 0) { rr(g, W / 2 - 520, 690 - 60, 1040, 120, 30); g.fillStyle = `rgba(14,27,61,${0.85 * rp})`; g.fill(); text(g, '3 denials. 3 chances to be restored.', W / 2, 690, { font: F.title(54), color: '#FFE7A3', alpha: rp }); }
}

function fire(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  glowCircle(g, 0, -40, 220, '#FF8A3D', 0.45 + 0.08 * Math.sin(t * 9));
  for (let i = 0; i < 6; i++) {
    const h = 110 + 30 * Math.sin(t * 7 + i * 1.7), w = 34 + 6 * Math.sin(t * 5 + i);
    const dx = (i - 2.5) * 20;
    g.fillStyle = ['#FFD66B', '#FF9E3D', '#FF6B3D'][i % 3];
    g.beginPath(); g.moveTo(dx - w, 0); g.quadraticCurveTo(dx - w * 0.6, -h * 0.6, dx + Math.sin(t * 6 + i) * 10, -h); g.quadraticCurveTo(dx + w * 0.6, -h * 0.6, dx + w, 0); g.closePath(); g.fill();
  }
  g.fillStyle = '#4A2A1A'; for (const a of [-0.3, 0.3]) { g.save(); g.rotate(a); rr(g, -90, -6, 180, 20, 8); g.fill(); g.restore(); }
  g.restore();
}

// ----------------------------------------------------------------- MISSION
function mission(g, sc, t, ctx) {
  g.fillStyle = linGrad(g, 0, 0, W, H, [[0, '#FF8A3D'], [1, '#FF4F7B']]); g.fillRect(0, 0, W, H);
  lightRays(g, W / 2, H / 2, t, '#FFF0C9', 20, 1600, 0.10, 0.06);
  const d = t - sc.start;
  const cp = ease.outBack(prog(d, 0.1, 0.7));
  g.save(); g.translate(W / 2, 540); g.scale(cp, cp); g.rotate(-0.015);
  rr(g, -780, -470, 1560, 940, 40); g.fillStyle = '#FFFBF2'; g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 50; g.fill(); g.shadowBlur = 0;
  rr(g, -780, -470, 1560, 140, 40); g.fillStyle = '#0E1B3D'; g.fill(); g.fillRect(-780, -380, 1560, 50);
  text(g, 'MISSION CARD #1', -720, -400, { font: F.title(62), color: '#FFC24B', align: 'left' });
  text(g, 'THE 4 RULES OF WORDS', 720, -400, { font: F.bebas(54), color: '#FFFFFF', align: 'right', spacing: 3 });
  const rules = [['r1', 'Before you believe it, ASK it.'], ['r2', 'Before you share it, CHECK it.  (THINK)'], ['r3', 'If you started it, STOP it.'], ['r4', 'If you hurt someone, OWN it.']];
  rules.forEach(([cn, s], i) => {
    const p = ease.out(prog(t, cue(sc, cn), 0.4));
    if (p <= 0) return;
    const y = -240 + i * 110;
    g.save(); g.globalAlpha *= p; g.translate((1 - p) * -60, 0);
    rr(g, -700, y - 36, 72, 72, 16); g.fillStyle = ['#3FB0FF', '#4CC38A', '#FFB020', '#FF5A7A'][i]; g.fill();
    text(g, String(i + 1), -664, y + 2, { font: F.title(50), color: '#FFFFFF' });
    text(g, s, -590, y + 2, { font: F.title(54), color: '#1D2340', align: 'left' });
    const ck = ease.outBack(prog(t, cue(sc, cn) + 1.2, 0.4));
    if (ck > 0) text(g, '✓', 690, y + 4, { font: F.title(70 * ck), color: '#4CC38A' });
    g.restore();
  });
  const tk = ease.out(prog(t, cue(sc, 'r2') + 2.5, 0.5));
  if (tk > 0 && t < cue(sc, 'r3') + 0.2) {
    ['True?', 'Helpful?', 'Inspiring?', 'Necessary?', 'Kind?'].forEach((w, i) => {
      const a = ease.outBack(prog(t, cue(sc, 'r2') + 2.5 + i * 0.6, 0.4));
      if (a > 0) { g.save(); g.translate(-560 + i * 290, 280); g.scale(a, a); rr(g, -130, -50, 260, 100, 24); g.fillStyle = '#0E1B3D'; g.fill(); text(g, w[0], -84, 2, { font: F.title(60), color: '#FFC24B' }); text(g, w.slice(1), 20, 4, { font: F.body(32), color: '#FFFFFF' }); g.restore(); }
    });
  }
  const chp = ease.out(prog(t, cue(sc, 'challenge'), 0.5));
  if (chp > 0) {
    g.save(); g.globalAlpha *= chp;
    rr(g, -700, 200, 1180, 200, 26); g.fillStyle = '#FFF0C9'; g.fill(); g.strokeStyle = '#FFB020'; g.lineWidth = 5; g.setLineDash([16, 12]); g.stroke(); g.setLineDash([]);
    text(g, "THIS WEEK'S CHALLENGE", -110, 248, { font: F.bebas(48), color: '#C26A00', spacing: 4 });
    text(g, 'Sit with someone who sits alone.', -110, 312, { font: F.title(50), color: '#1D2340' });
    text(g, 'Ask a question. Really listen.', -110, 368, { font: F.title(42), color: '#3A4060' });
    g.restore();
  }
  g.restore();
  stamp(g, 'ACCEPTED', 1600, 820, prog(t, cue(sc, 'stamp'), 0.5), '#2E9E5B', 96, -0.2);
}

// ------------------------------------------------------------ NEXT TIME
function radar(g, sc, t, ctx) {
  hologramGrid(g, t, C.coral);
  const cx = W / 2, cy = 540, R = 420;
  g.strokeStyle = rgba(C.coral, 0.5); g.lineWidth = 3;
  for (let k = 1; k <= 4; k++) { circle(g, cx, cy, (R * k) / 4); g.stroke(); }
  g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
  // map blocks
  const r = rng(19);
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = r() * R * 0.95; g.fillStyle = rgba(C.coral, 0.18); g.fillRect(cx + Math.cos(a) * d - 20, cy + Math.sin(a) * d - 14, 40, 28); }
  const ang = t * 2.2;
  g.save(); g.translate(cx, cy); g.rotate(ang);
  g.fillStyle = linGrad(g, 0, 0, R, 0, [[0, rgba(C.coral, 0.5)], [1, rgba(C.coral, 0)]]);
  g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -0.35, 0); g.closePath(); g.fill();
  g.restore();
  const lockT = cue(sc, 'lock');
  const tx = cx + 170, ty = cy - 120;
  const lp = ease.out(prog(t, lockT, 0.6));
  glowCircle(g, tx, ty, 60 + 20 * Math.sin(t * 8), C.coral, 0.6);
  if (lp > 0) {
    const s = lerp(3, 1, lp);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 5;
    g.save(); g.translate(tx, ty); g.scale(s, s); g.rotate((1 - lp) * 2);
    circle(g, 0, 0, 70); g.stroke();
    for (const a of [0, 1, 2, 3]) { g.save(); g.rotate(a * Math.PI / 2); g.beginPath(); g.moveTo(0, -95); g.lineTo(0, -50); g.stroke(); g.restore(); }
    g.restore();
    rr(g, tx + 110, ty - 60, 600, 120, 20); g.fillStyle = `rgba(30,6,14,${0.85 * lp})`; g.fill();
    text(g, 'SIGNAL ORIGIN', tx + 140, ty - 22, { font: F.body(30), color: '#FFB3BF', align: 'left', alpha: lp });
    text(g, 'HARBOR HILL MIDDLE SCHOOL', tx + 140, ty + 26, { font: F.title(42), color: '#FFFFFF', align: 'left', alpha: lp });
  }
  holoText(g, 'TRACING @whisper.hh …', 360, 110, 46, t, { color: '#FFE1E6', glow: C.coral });
  scanlines(g, 0.05);
}

function nextCard(g, sc, t, ctx) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#060B24'], [1, '#22184A']]); g.fillRect(0, 0, W, H);
  stars(g, t, 120, 31, H, 1);
  const d = t - sc.start;
  text(g, 'NEXT TIME ON', W / 2, 150, { font: F.bebas(70), color: '#FFC24B', alpha: ease.out(prog(d, 0.1, 0.6)), spacing: 8 });
  text(g, 'SALT & LIGHT', W / 2, 240, { font: F.title(96), color: '#FFFFFF', alpha: ease.out(prog(d, 0.4, 0.6)), shadow: { color: '#FFC24B', blur: 30 } });
  [['q1', 'What secret is Ms. Ruth hiding?'], ['q2', 'Who is behind the whisper?'], ['q3', 'Can a promise survive when the whole school is watching?']].forEach(([cn, s], i) => {
    const p = ease.out(prog(t, cue(sc, cn), 0.5));
    const fade = 1 - ease.out(prog(t, cue(sc, 'ep') - 0.2, 0.4));
    if (p > 0) text(g, s, W / 2, 440 + i * 110, { font: F.med(56), color: '#E8ECFF', alpha: p * fade });
  });
  const ep = ease.outBack(prog(t, cue(sc, 'ep'), 0.7));
  if (ep > 0) {
    g.save(); g.translate(W / 2, 640); g.scale(ep, ep);
    // diary with lock
    rr(g, -150, -190, 300, 380, 20); g.fillStyle = '#5A2E6E'; g.fill(); g.strokeStyle = '#C9A04A'; g.lineWidth = 6; g.stroke();
    rr(g, -40, -30, 80, 70, 12); g.fillStyle = '#C9A04A'; g.fill();
    g.strokeStyle = '#C9A04A'; g.lineWidth = 12; g.beginPath(); g.arc(0, -30, 30, Math.PI, 0); g.stroke();
    g.restore();
    text(g, 'EPISODE 2: THE LOCKED DIARY', W / 2, 930, { font: F.title(80), color: '#FFFFFF', alpha: clamp(ep), shadow: { color: '#B46CFF', blur: 30 } });
  }
}

function credits(g, sc, t, ctx) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#060B24'], [1, '#1A1440']]); g.fillRect(0, 0, W, H);
  stars(g, t, 160, 41, H * 0.7, 1);
  drawLighthouse(g, 1650, 960, 520, t, { beamAlpha: 0.4 });
  g.fillStyle = '#0B0F26'; g.fillRect(0, 960, W, 120);
  const d = t - sc.start, dur = sc.end - sc.start;
  const lines = [
    ['SALT & LIGHT', 'h'], ['Season 1 · Episode 1 · "The Whisper"', 's'], ['', ''],
    ['Be the light. Change the world.', 's'], ['', ''],
    ['STARRING', 'k'], ['Eli Brooks · Maya Okafor · Arjun Mehta', 'v'], ['Lily Chen · Ms. Ruth Alvarez · SPARK', 'v'], ['', ''],
    ['SCIENCE IN THIS EPISODE', 'k'], ['Bartlett, F. C. (1932). Remembering.', 'v'], ['Allport, G. & Postman, L. (1947). The Psychology of Rumor.', 'v'],
    ['Dunbar, R., Marriott, A. & Duncan, N. (1997). Human Nature.', 'v'], ['Vosoughi, S., Roy, D. & Aral, S. (2018). Science 359.', 'v'], ['', ''],
    ['HISTORY', 'k'], ['Pooley, J. & Socolow, M. (2013), on the 1938 broadcast', 'v'], ['Headlines shown are dramatized.', 'v'], ['', ''],
    ['SCRIPTURE', 'k'], ['World English Bible (public domain)', 'v'], ['', ''],
    ['If a secret means someone is in danger, tell a trusted adult.', 's'], ['', ''],
    ['Music & sound: original, procedurally composed', 'v'], ['', ''], ['See you next time!', 'h'],
  ];
  const lh = 64, total = lines.length * lh + H;
  const y0 = H - (d / dur) * total + 100;
  lines.forEach(([s, k], i) => {
    const y = y0 + i * lh;
    if (y < -60 || y > H + 60) return;
    const font = k === 'h' ? F.title(80) : k === 'k' ? F.bebas(46) : k === 's' ? F.med(44) : F.body2(38);
    const col = k === 'k' ? '#FFC24B' : '#FFFFFF';
    text(g, s, 760, y, { font, color: col, spacing: k === 'k' ? 4 : 0 });
  });
}

export const SCENES = {
  story, night_town: nightTown, phone_post: phonePost, night_spread: nightSpread, arjun_window: arjunWindow, street_dusk: streetDusk,
  title, card, chat, lab_title: labTitle, lab_network: labNetwork, lab_bartlett: labBartlett, lab_lsa: labLSA, lab_chain: labChain,
  lab_mit: labMIT, lab_brain: labBrain, lab_formula: labFormula, locker, lighthouse_ext: lighthouseExt,
  hero_title: heroTitle, hero_radio: heroRadio, hero_newspaper: heroNewspaper, hero_chart: heroChart, hero_feathers: heroFeathers,
  vault_title: vaultTitle, verse, vault_peter: vaultPeter, mission, radar, next_card: nextCard, credits,
};

export const NO_SUBS = new Set(['title', 'card', 'next_card', 'credits', 'vault_title', 'hero_title']);
export const SMALL_SUBS = new Set(['verse', 'mission', 'lab_chain', 'vault_peter']);
export const LEFT_SUBS = new Set(['chat']);
export const BADGES = {
  hero_radio: ['HERO FILE', '#C9844A'], hero_newspaper: ['HERO FILE', '#C9844A'], hero_chart: ['HERO FILE', '#C9844A'], hero_feathers: ['HERO FILE', '#C9844A'],
  verse: ['WORD VAULT', '#FFC24B'], vault_peter: ['WORD VAULT', '#FFC24B'],
};
export { badge };
