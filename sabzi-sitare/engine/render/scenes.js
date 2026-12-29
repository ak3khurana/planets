// Scene drawers for every section of an episode.
const C = require('./core');
const { W, H, createCanvas, clamp, lerp, prog, smooth, easeOut, easeBack, easeInOut, pop, rand, shade, mix, rgba, lum,
  rrect, star, ellipse, text, measure, emoji, wrap, karaoke } = C;
const { V, drawVeg, drawVegBody, drawParrot, leaf, fillStroke, linGrad } = require('./chars');
const BG = require('./bg');

const HOST_COL = '#2e7d32';
const OPT_LABELS = ['क', 'ख', 'ग'];
const OPT_COLS = ['#e53935', '#1e88e5', '#fb8c00'];

// ------------------------------------------------------------------ shared UI
function chip(ctx, str, x, y, o = {}) {
  const size = o.size || 46;
  const w = measure(ctx, str, size) + size * 1.2 + (o.icon ? size * 1.2 : 0), h = size * 1.55;
  const sc = o.scale !== undefined ? o.scale : 1;
  if (sc <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const ax = o.align === 'left' ? 0 : -w / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; rrect(ctx, ax + 4, -h / 2 + 7, w, h, h / 2); ctx.fill();
  rrect(ctx, ax, -h / 2, w, h, h / 2); ctx.fillStyle = o.bg || '#fff'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = o.border || 'rgba(255,255,255,0.9)'; ctx.stroke();
  let tx = ax + w / 2;
  if (o.icon) { emoji(ctx, o.icon, ax + size * 0.95, 0, size * 0.95); tx += size * 0.55; }
  text(ctx, str, tx, size * 0.04, { size, color: o.color || '#333', shadow: false });
  ctx.restore();
  return w;
}
function card(ctx, x, y, w, h, o = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; rrect(ctx, x - w / 2 + 6, y - h / 2 + 10, w, h, o.r || 36); ctx.fill();
  rrect(ctx, x - w / 2, y - h / 2, w, h, o.r || 36); ctx.fillStyle = o.bg || '#fff'; ctx.fill();
  ctx.lineWidth = o.lw || 7; ctx.strokeStyle = o.border || '#fff'; ctx.stroke();
  ctx.restore();
}
function banner(ctx, str, x, y, w, col, size = 90, sc = 1) {
  if (sc <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const h = size * 1.7, dk = shade(col, -0.35);
  // ribbon tails
  for (const sd of [-1, 1]) {
    ctx.fillStyle = dk; ctx.beginPath();
    ctx.moveTo(sd * (w / 2 - 30), -h / 2 + 30); ctx.lineTo(sd * (w / 2 + 70), -h / 2 + 30); ctx.lineTo(sd * (w / 2 + 30), 0 + 30);
    ctx.lineTo(sd * (w / 2 + 70), h / 2 + 30); ctx.lineTo(sd * (w / 2 - 30), h / 2 + 30); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rrect(ctx, -w / 2 + 6, -h / 2 + 10, w, h, 26); ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, shade(col, 0.2)); g.addColorStop(1, shade(col, -0.15));
  rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke();
  text(ctx, str, 0, 6, { size, color: '#fff', stroke: shade(col, -0.5), strokeW: size * 0.16, maxW: w - 80 });
  ctx.restore();
}
function confetti(ctx, t, t0, o = {}) {
  const dt = t - t0;
  if (dt < 0 || dt > (o.life || 3.5)) return;
  const n = o.n || 70, cols = o.cols || ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ff9100'];
  for (let i = 0; i < n; i++) {
    const r1 = rand(i + (o.seed || 0)), r2 = rand(i * 3 + 1 + (o.seed || 0)), r3 = rand(i * 7 + 2 + (o.seed || 0));
    let x, y;
    if (o.from) { // burst
      const a = r1 * Math.PI * 2, sp = 500 + r2 * 900;
      x = o.from[0] + Math.cos(a) * sp * dt * 0.9; y = o.from[1] + Math.sin(a) * sp * dt * 0.9 - 300 * dt + 900 * dt * dt;
    } else { // rain
      x = r1 * W + Math.sin(dt * 3 + i) * 30; y = -50 + (160 + r2 * 260) * dt + r3 * -400;
    }
    const a = Math.min(1, ((o.life || 3.5) - dt) * 2);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(dt * (4 + r3 * 6) + i);
    ctx.fillStyle = cols[i % cols.length];
    if (i % 3 === 0) { star(ctx, 0, 0, 13, 6, 5); ctx.fill(); } else ctx.fillRect(-9, -5, 18, 10);
    ctx.restore();
  }
}
function sparkles(ctx, t, x, y, r, n = 8, col = '#fff59d') {
  for (let i = 0; i < n; i++) {
    const a = i * Math.PI * 2 / n + t * 0.8, k = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1);
    ctx.fillStyle = col; star(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 6 + 12 * k, 3 + 3 * k, 4); ctx.fill();
  }
}
function drawTinted(ctx, fn, color, o = {}) {
  const cv = drawTinted.cv || (drawTinted.cv = createCanvas(W, H));
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  fn(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.blur || 40; }
  if (o.outline) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.drawImage(cv, Math.cos(a) * o.outline, Math.sin(a) * o.outline); } }
  else ctx.drawImage(cv, 0, 0);
  ctx.restore();
}

// ------------------------------------------------------------------ subtitles
function currentSeg(F, kinds) {
  let best = null;
  for (const s of F.tl.subs) {
    if (!s.show) continue;
    if (kinds && !kinds.includes(s.kind)) continue;
    if (F.t >= s.start - 0.05 && F.t < s.end + 0.45) { if (!best || s.start > best.start) best = s; }
  }
  return best;
}
function subtitle(ctx, F, o = {}) {
  const seg = currentSeg(F, o.kinds || ['line', 'riddle', 'chant']);
  if (!seg) return;
  const isHost = seg.spk === 'host';
  const ep = F.ep;
  const accent = isHost ? HOST_COL : shade(ep.color, ep.key === 'mooli' || ep.key === 'phoolgobhi' ? -0.6 : -0.15);
  const size = o.size || 54;
  const a = clamp(Math.min((F.t - seg.start + 0.05) / 0.15, (seg.end + 0.45 - F.t) / 0.2));
  ctx.save(); ctx.globalAlpha = a;
  const lines = wrap(ctx, seg.text, size, 1560).length;
  const tw = Math.min(1640, Math.max(...wrap(ctx, seg.text, size, 1560).map(l => measure(ctx, l, size))) + 100);
  const h = lines * size * 1.3 + 44, y = (o.y || 1000) - (lines - 1) * size * 0.32;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rrect(ctx, W / 2 - tw / 2 + 5, y - h / 2 + 8, tw, h, 30); ctx.fill();
  rrect(ctx, W / 2 - tw / 2, y - h / 2, tw, h, 30); ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = accent; ctx.stroke();
  // speaker tag
  const name = isHost ? 'मिट्ठू' : ep.hi;
  const nw = measure(ctx, name, 34) + 40;
  rrect(ctx, W / 2 - tw / 2 + 26, y - h / 2 - 26, nw, 48, 24); ctx.fillStyle = accent; ctx.fill();
  text(ctx, name, W / 2 - tw / 2 + 26 + nw / 2, y - h / 2 - 1, { size: 34, color: '#fff', shadow: false });
  karaoke(ctx, seg, F.t, W / 2, y + 4, { size, maxW: 1560, color: '#3a3a3a', hi: accent });
  ctx.restore();
}

// ------------------------------------------------------------------ helpers for characters
function mouthAt(F, who) {
  const arr = F.tl.mouth[who]; const f = Math.round(F.t * F.tl.fps);
  const v = ((arr[f - 1] || 0) + 2 * (arr[f] || 0) + (arr[f + 1] || 0)) / 400;
  return v;
}
function veg(ctx, F, o = {}) { drawVeg(ctx, F.ep.key, { t: F.t, mouth: mouthAt(F, 'veg'), ...o }); }
function host(ctx, F, o = {}) { drawParrot(ctx, { t: F.t, mouth: mouthAt(F, 'host'), ...o }); }
function speaking(F, who) { return mouthAt(F, who) > 0.05; }
function header(ctx, F, str, icon, t0) {
  chip(ctx, str, 60, 80, { size: 50, icon, align: 'left', bg: '#fff', color: shade(F.ep.color, F.ep.key === 'mooli' || F.ep.key === 'phoolgobhi' ? -0.6 : -0.3), border: F.ep.key === 'mooli' ? '#90a4ae' : F.ep.color, scale: pop(F.t, t0 + 0.25, 0.5) });
}
function vegName(F) { return F.ep.hi; }
const accentOf = (ep) => (ep.key === 'mooli' || ep.key === 'phoolgobhi') ? '#78909c' : ep.color;

// ------------------------------------------------------------------ scenes
const S = {};

S.riddle = (ctx, F, sc) => {
  const t = F.t, rv = sc.reveal;
  const after = t >= rv;
  const ra = prog(t, rv, 0.5);
  BG.night(ctx, t, after ? ra : 0);
  if (after) { ctx.save(); ctx.globalAlpha = ra; BG.burst(ctx, t, accentOf(F.ep)); ctx.restore(); }
  chip(ctx, after ? 'सही जवाब!' : 'पहेली — बूझो तो जानें?', W / 2, 90, { size: 54, icon: after ? '🎉' : '🤔', bg: after ? '#fff' : '#ffd54f', color: '#4a2a00', scale: pop(t, 0.3, 0.5) });
  const vx = 960, vy = 830;
  const vegS = 1.05 * (F.ep.key === 'kaddu' ? 0.92 : 1);
  if (!after) {
    const bob = Math.sin(t * 1.6) * 8;
    drawTinted(ctx, (c) => drawVeg(c, F.ep.key, { x: vx, y: vy + bob, s: vegS, t, still: true, faceless: true, noLimbs: true }), '#120a2e', { glow: 'rgba(180,140,255,0.9)', blur: 45 });
    for (let i = 0; i < 4; i++) {
      const a = t * 0.7 + i * Math.PI / 2;
      text(ctx, '?', vx + Math.cos(a) * 330, 520 + Math.sin(a) * 120 + Math.sin(t * 3 + i) * 10, { size: 110 + 15 * Math.sin(t * 2 + i), color: ['#ffd54f', '#ff8a80', '#80d8ff', '#b9f6ca'][i], stroke: '#2a1450', strokeW: 14 });
    }
  } else {
    const sp = easeBack(prog(t, rv, 0.6));
    veg(ctx, F, { x: vx, y: vy, s: vegS * (0.6 + 0.4 * sp), pose: t < rv + 2.2 ? 'cheer' : 'wave', mood: t < rv + 1 ? 'wow' : null });
    confetti(ctx, t, rv, { from: [vx, 500], n: 90, life: 3 });
    const nm = pop(t, rv + 0.25, 0.6);
    banner(ctx, F.ep.hi + '!', W / 2, 250, Math.max(560, measure(ctx, F.ep.hi, 120) + 200), accentOf(F.ep), 120, nm);
  }
  // countdown
  const cd = sc.countdown;
  if (t >= cd && t < rv) {
    const k = Math.floor(t - cd), f = (t - cd) % 1, n = 3 - k;
    const s = 1 + 0.35 * (1 - easeOut(f * 2.5));
    ctx.save(); ctx.translate(960, 520); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ellipse(ctx, 0, 0, 170, 170); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 170, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f)); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke();
    text(ctx, String(n), 0, 18, { size: 260, color: '#ffd54f', stroke: '#3b1d6e', strokeW: 26 });
    ctx.restore();
  }
  if (t >= rv && t < rv + 0.35) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - (t - rv) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
  host(ctx, F, { x: 270, y: 900, s: 0.95, pose: after && t < rv + 1.5 ? 'cheer' : 'idle' });
  subtitle(ctx, F);
};

S.title = (ctx, F, sc) => {
  const t = F.t, lt = t - sc.start, col = accentOf(F.ep);
  BG.burst(ctx, t, col, { speed: 0.25 });
  confetti(ctx, t, sc.start + 0.2, { n: 80, life: 6 });
  // logo
  const ls = pop(t, sc.start + 0.15, 0.6);
  if (ls > 0.01) {
    ctx.save(); ctx.translate(W / 2, 190); ctx.scale(ls, ls); ctx.rotate(Math.sin(lt * 3) * 0.02);
    text(ctx, 'सब्ज़ी सितारे', 0, 0, { size: 140, color: '#fff', stroke: '#5d2a00', strokeW: 26, shadowColor: 'rgba(0,0,0,0.35)' });
    for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 470, -10); ctx.rotate(lt * sd * 1.5); star(ctx, 0, 0, 62, 28, 5); fillStroke(ctx, '#ffd740', '#c77800', 8); ctx.restore(); }
    ctx.restore();
  }
  chip(ctx, `एपिसोड ${F.ep.num}`, W / 2, 330, { size: 44, bg: '#fff', color: shade(col, -0.45), scale: pop(t, sc.start + 0.6, 0.4) });
  banner(ctx, F.ep.title, W / 2, 520, 1480, shade(col, -0.1), 92, pop(t, sc.start + 1.2, 0.6));
  const vy = lerp(1500, 1020, easeBack(prog(t, sc.start + 0.5, 0.7)));
  veg(ctx, F, { x: 1250, y: vy, s: 0.78, pose: 'cheer' });
  host(ctx, F, { x: 640, y: lerp(1400, 1010, easeBack(prog(t, sc.start + 0.8, 0.7))), s: 0.75, pose: 'cheer', flap: true });
};

S.intro = (ctx, F, sc) => {
  const t = F.t;
  BG.garden(ctx, t);
  host(ctx, F, { x: 330, y: 880, s: 0.95, pose: speaking(F, 'host') ? 'idle' : 'idle' });
  const vi = sc.vegIn;
  if (t > vi - 0.1) {
    const p = prog(t, vi, 0.9);
    const x = lerp(2250, 1250, easeOut(p));
    const hop = p < 1 ? Math.abs(Math.sin(p * Math.PI * 3)) * 120 * (1 - p) : 0;
    const firstVeg = F.tl.subs.find(s => s.spk === 'veg' && s.start >= vi - 0.5);
    const waving = firstVeg && t >= firstVeg.start && t < firstVeg.end;
    veg(ctx, F, { x, y: 890, s: 1.15, hop, pose: waving ? 'wave' : speaking(F, 'veg') ? 'idle' : 'idle' });
    // name plate
    const np = pop(t, vi + 0.9, 0.5);
    if (np > 0.01) {
      ctx.save(); ctx.translate(1250, 150); ctx.scale(np, np);
      const w = Math.max(460, measure(ctx, F.ep.hi, 110) + 140);
      card(ctx, 0, 0, w, 170, { border: accentOf(F.ep), lw: 9 });
      text(ctx, F.ep.hi, 0, 12, { size: 110, color: shade(accentOf(F.ep), -0.2), shadow: false });
      ctx.restore();
    }
    const ep2 = pop(t, sc.enT, 0.5);
    chip(ctx, F.ep.en, 1250, 285, { size: 56, bg: shade(accentOf(F.ep), -0.15), color: '#fff', scale: ep2 });
  }
  subtitle(ctx, F);
};

S.spell = (ctx, F, sc) => {
  const t = F.t, parts = sc.parts;
  BG.garden(ctx, t);
  // chalkboard
  const bw = 1360, bh = 560, bx = W / 2, by = 390;
  const bs = pop(t, sc.start + 0.1, 0.5);
  ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rrect(ctx, -bw / 2 + 8, -bh / 2 + 12, bw, bh, 30); ctx.fill();
  rrect(ctx, -bw / 2, -bh / 2, bw, bh, 30); ctx.fillStyle = '#8d5a2b'; ctx.fill();
  rrect(ctx, -bw / 2 + 24, -bh / 2 + 24, bw - 48, bh - 48, 16); ctx.fillStyle = '#2f5d3a'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < 12; i++) { ellipse(ctx, -500 + rand(i) * 1000, -200 + rand(i + 4) * 400, 80, 20, rand(i) * 3); ctx.fill(); }
  text(ctx, 'चलो पढ़ें!', 0, -bh / 2 + 75, { size: 54, color: '#fff9c4', shadow: false });
  const n = parts.length, tw = Math.min(220, (bw - 160 - (n - 1) * 30) / n), gap = 30;
  const total = n * tw + (n - 1) * gap;
  const cols = ['#ef5350', '#ffa726', '#66bb6a', '#42a5f5', '#ab47bc', '#ec407a'];
  parts.forEach((p, i) => {
    const pt = sc.partT[i];
    const s = pop(t, pt - 0.1, 0.45);
    if (s < 0.01) return;
    const active = t >= pt && t < pt + 0.6;
    const wave = t > sc.wordT ? Math.sin((t - sc.wordT) * 8 - i * 0.8) * 14 * Math.max(0, 1 - (t - sc.wordT) / 2) : 0;
    const x = -total / 2 + tw / 2 + i * (tw + gap), y = -30 - (active ? 18 * Math.sin((t - pt) / 0.6 * Math.PI) : 0) + wave;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (active ? 1.1 : 1), s * (active ? 1.1 : 1));
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rrect(ctx, -tw / 2 + 5, -tw / 2 + 9, tw, tw, 28); ctx.fill();
    rrect(ctx, -tw / 2, -tw / 2, tw, tw, 28); ctx.fillStyle = cols[i % cols.length]; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
    text(ctx, p, 0, 10, { size: tw * 0.6, color: '#fff', stroke: shade(cols[i % cols.length], -0.45), strokeW: 10, maxW: tw - 24 });
    ctx.restore();
    if (i < n - 1 && t > sc.partT[i + 1] - 0.1) text(ctx, '+', x + tw / 2 + gap / 2, -30, { size: 50, color: '#fff9c4', shadow: false });
  });
  const ws = pop(t, sc.wordT, 0.6);
  if (ws > 0.01) {
    ctx.save(); ctx.translate(0, 175); ctx.scale(ws, ws);
    text(ctx, '= ' + sc.word, 0, 0, { size: 120, color: '#ffeb3b', stroke: '#1b3d22', strokeW: 14 });
    ctx.restore();
    sparkles(ctx, t, 0, 175, 300, 10);
  }
  ctx.restore();
  host(ctx, F, { x: 230, y: 960, s: 0.8, pose: t > sc.wordT && t < sc.wordT + 1.5 ? 'cheer' : 'idle' });
  veg(ctx, F, { x: 1690, y: 960, s: 0.82, pose: t > sc.wordT && t < sc.wordT + 2.5 ? 'cheer' : 'idle' });
  subtitle(ctx, F);
};

S.song = (ctx, F, sc) => {
  const t = F.t, bpm = sc.bpm, beatLen = 60 / bpm;
  const b = t >= sc.groove ? (t - sc.beat0) / beatLen : (t - sc.start) * 1.5;
  BG.stage(ctx, t, F.ep.color, b);
  const playing = t >= sc.groove;
  veg(ctx, F, { x: 1060, y: 900, s: 1.2, pose: playing ? 'dance' : 'idle', beat: b });
  host(ctx, F, { x: 420, y: 905, s: 0.9, pose: playing ? 'dance' : 'idle', beat: b + 0.5, perch: true });
  // floating notes
  if (playing) for (let i = 0; i < 8; i++) {
    const ph = ((t - sc.groove) * 0.35 + rand(i)) % 1;
    emoji(ctx, i % 2 ? '🎵' : '🎶', 200 + rand(i + 3) * 1520 + Math.sin(t * 2 + i) * 30, 820 - ph * 600, 54 + 20 * rand(i), Math.sin(ph * Math.PI));
  }
  if (t < sc.lines[0] - 0.1) chip(ctx, 'गाना टाइम!', W / 2, 300, { size: 70, icon: '🎤', bg: '#ffd740', color: '#4a2a00', scale: pop(t, sc.start + 0.2, 0.5) });
  // lyrics
  const seg = currentSeg(F, ['song']);
  if (seg) {
    const a = clamp(Math.min((t - seg.start + 0.1) / 0.15, (seg.end + 0.6 - t) / 0.2));
    ctx.save(); ctx.globalAlpha = a;
    const size = 76, tw = Math.min(1700, measure(ctx, seg.text, size) + 140);
    const y = 300;
    ctx.fillStyle = 'rgba(20,0,40,0.55)'; rrect(ctx, W / 2 - tw / 2, y - 70, tw, 140, 40); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,215,64,0.9)'; ctx.stroke();
    karaoke(ctx, seg, t, W / 2, y + 4, { size, maxW: 1600, color: '#ffffff', hi: '#ffd740', stroke: '#2a0a4a', strokeW: 10 });
    ctx.restore();
  }
  if (playing && t > sc.lines[7] + 0.3) confetti(ctx, t, sc.lines[7] + 0.3, { n: 60, life: 4 });
  subtitle(ctx, F);
};

S.pehchan = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, ac = accentOf(ep);
  BG.soft(ctx, t, ep.key === 'mooli' ? '#90caf9' : ep.color);
  header(ctx, F, `${ep.hi} की पहचान`, '🔍', sc.start);
  const pointing = t > sc.cards[0];
  veg(ctx, F, { x: 330, y: 900, s: 1.05, pose: pointing ? 'point' : 'wave' });
  const labels = ['रंग', 'आकार', 'स्वाद'];
  const ks = ['rang', 'aakar', 'swad'];
  const cw = 370, ch = 480, x0 = 680;
  ks.forEach((k, i) => {
    const ct = sc.cards[i];
    const s = pop(t, ct - 0.15, 0.5);
    if (s < 0.01) return;
    const next = i < 2 ? sc.cards[i + 1] : sc.end;
    const active = t >= ct && t < next - 0.2;
    const x = x0 + i * (cw + 30) + cw / 2, y = 470 + (active ? -12 : 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (active ? 1.05 : 1), s * (active ? 1.05 : 1));
    card(ctx, 0, 0, cw, ch, { border: active ? '#ffd740' : '#fff', lw: active ? 12 : 7 });
    rrect(ctx, -cw / 2, -ch / 2, cw, 90, 36); ctx.fillStyle = ac; ctx.fill();
    ctx.fillRect(-cw / 2, -ch / 2 + 50, cw, 40);
    text(ctx, labels[i], 0, -ch / 2 + 48, { size: 54, color: '#fff', stroke: shade(ac, -0.5), strokeW: 8 });
    const d = ep.pehchan[k];
    if (k === 'rang') {
      const g = ctx.createRadialGradient(-30, -20, 10, 0, 10, 110);
      g.addColorStop(0, shade(d.hex, 0.45)); g.addColorStop(1, d.hex);
      ellipse(ctx, 0, 10, 105, 105); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = shade(d.hex, -0.4); ctx.stroke();
      emoji(ctx, '🖌️', 90, 90, 64);
    } else if (k === 'aakar') {
      const v = V[ep.key];
      const sz = 230 / v.h;
      ctx.save();
      ctx.setLineDash([14, 10]);
      drawTinted(ctx, (c) => {
        const m = ctx.getTransform(); c.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
        drawVeg(c, ep.key, { x: 0, y: 10 + v.h * sz * 0.5, s: sz, t: 0, still: true, faceless: true, noLimbs: true });
      }, ac, { outline: 6 });
      drawTinted(ctx, (c) => {
        const m = ctx.getTransform(); c.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
        drawVeg(c, ep.key, { x: 0, y: 10 + v.h * sz * 0.5, s: sz, t: 0, still: true, faceless: true, noLimbs: true });
      }, shade(ac, 0.85));
      ctx.restore();
    } else {
      const bob = Math.sin(t * 4) * 6;
      emoji(ctx, d.emoji, 0, 10 + bob, 150);
    }
    text(ctx, d.label, 0, ch / 2 - 72, { size: 60, color: shade(ac, -0.35), shadow: false, maxW: cw - 40 });
    ctx.restore();
  });
  subtitle(ctx, F);
};

// ---- growth animations
function flowerCol(key) { return { tamatar: '#ffeb3b', baingan: '#b388ff', bhindi: '#fff59d', shimla: '#ffffff', mirch: '#ffffff', kaddu: '#ffca28', kheera: '#ffeb3b', karela: '#ffeb3b', lauki: '#ffffff', matar: '#f8f8ff' }[key] || '#fff176'; }
function tinyFlower(ctx, x, y, r, col) {
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ellipse(ctx, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, r * 0.55); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ff9800'; ellipse(ctx, x, y, r * 0.35, r * 0.35); ctx.fill();
}
function seed(ctx, x, y, s = 1) { ellipse(ctx, x, y, 16 * s, 11 * s, -0.4); fillStroke(ctx, '#a1745a', '#4e342e', 3); }
function grow(ctx, F, sc) {
  const t = F.t, key = F.ep.key, type = sc.gtype;
  const st = sc.stageT, n = st.length;
  const end = st[n - 1] + 2.5;
  const p = clamp((t - st[0]) / (end - st[0]));
  const stage = st.filter(x => t >= x).length; // 0..n
  const gx = 760;
  const fc = flowerCol(key);
  const ease = (a, b) => smooth(clamp((p - a) / (b - a)));
  if (type === 'underground') {
    const gy = 600;
    // soil cross-section
    const sg = ctx.createLinearGradient(0, gy, 0, H);
    sg.addColorStop(0, '#8d6e4f'); sg.addColorStop(1, '#5d4030');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(280, gy); ctx.lineTo(1240, gy); ctx.lineTo(1240, 1080); ctx.lineTo(280, 1080); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7cb342'; ctx.fillRect(270, gy - 18, 980, 24);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 30; i++) { ellipse(ctx, 300 + rand(i) * 920, gy + 40 + rand(i + 3) * 420, 10 + rand(i + 1) * 12, 7); ctx.fill(); }
    // worm
    ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const x = 1080 + i * 14 + Math.sin(t * 2) * 10, y = 930 + Math.sin(i + t * 4) * 8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const sprout = ease(0.12, 0.45), big = ease(0.45, 0.95);
    if (p < 0.2) seed(ctx, gx, gy + 120);
    const root = ['gajar', 'mooli', 'chukandar', 'pyaz'].includes(key);
    if (sprout > 0) {
      // roots
      ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 4;
      for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(gx, gy + 100); ctx.quadraticCurveTo(gx + d * 40, gy + 160, gx + d * 70 * sprout, gy + 100 + 120 * sprout); ctx.stroke(); }
      // stem + leaves above ground
      const h = 60 + 220 * sprout;
      ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(gx, gy + 100); ctx.lineTo(gx, gy - h * 0.6); ctx.stroke();
      if (!root || big < 0.3) {
        const nl = Math.round(2 + 4 * sprout);
        for (let i = 0; i < nl; i++) leaf(ctx, gx, gy - h * 0.6 * (i / nl) - 10, 60 + 90 * sprout, 22 + 20 * sprout, i % 2 ? -0.6 - i * 0.08 : -2.5 + i * 0.08, '#66bb6a', '#2e7d32');
      }
    }
    if (big > 0) {
      if (root) {
        const s = 0.25 + 0.55 * big, v = V[key];
        // place so the leafy top pokes above the ground
        const topY = -v.h * 0.78 * s;
        drawVegBody(ctx, key, gx, gy - topY + 40, s, t, stage < n);
      } else {
        for (const [dx, dy, k] of [[-120, 180, 0.9], [110, 220, 1], [0, 330, 0.8], [-60, 420, 0.7]]) {
          drawVegBody(ctx, key, gx + dx, gy + dy + 60 * big, 0.08 + 0.2 * big * k, t, true);
        }
      }
    }
  } else if (type === 'plant' || type === 'stalk') {
    const gy = 860;
    ctx.fillStyle = '#795548'; ellipse(ctx, gx, gy + 10, 200, 40); ctx.fill();
    if (p < 0.2) seed(ctx, gx, gy);
    const g1 = ease(0.1, 0.6), g2 = ease(0.4, 0.7), g3 = ease(0.65, 0.98);
    const hmax = type === 'stalk' ? 720 : 520, h = 40 + hmax * g1;
    if (g1 > 0) {
      ctx.strokeStyle = type === 'stalk' ? '#7cb342' : '#558b2f'; ctx.lineWidth = type === 'stalk' ? 26 : 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 20 * Math.sin(t), gy - h / 2, gx, gy - h); ctx.stroke();
      const nl = Math.round(2 + 7 * g1);
      for (let i = 0; i < nl; i++) {
        const y = gy - (i + 1) * h / (nl + 1);
        if (type === 'stalk') leaf(ctx, gx, y, 120 + 120 * g1, 22, i % 2 ? -0.35 : Math.PI + 0.35, '#7cb342', '#33691e', true, i % 2 ? 30 : -30);
        else leaf(ctx, gx, y, 60 + 70 * g1, 26 + 12 * g1, i % 2 ? -0.5 + Math.sin(t * 2 + i) * 0.04 : Math.PI + 0.5, '#66bb6a', '#2e7d32');
      }
      if (type === 'stalk') {
        if (g2 > 0) { ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 6; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(gx, gy - h); ctx.quadraticCurveTo(gx + i * 15, gy - h - 40 * g2, gx + i * 30, gy - h - 60 * g2 + Math.abs(i) * 10); ctx.stroke(); } }
        if (g3 > 0) for (const [dy, sd] of [[0.45, 1], [0.62, -1]]) {
          ctx.save(); ctx.translate(gx + sd * 30, gy - h * dy); ctx.rotate(sd * 0.45);
          drawVegBody(ctx, 'bhutta', 0, 40, 0.1 + 0.22 * g3, t, true); ctx.restore();
        }
      } else {
        const spots = [[-1, 0.35], [1, 0.5], [-1, 0.65], [1, 0.8]];
        spots.forEach(([sd, k], i) => {
          const x = gx + sd * (50 + 70 * g1), y = gy - h * k;
          if (g2 > 0 && g3 < 0.5) tinyFlower(ctx, x, y, 14 * g2 + 4, fc);
          if (g3 > 0) {
            ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx, y - 20); ctx.lineTo(x, y); ctx.stroke();
            const s = 0.05 + 0.15 * g3 * (key === 'baingan' || key === 'shimla' ? 1 : 0.9);
            if (key === 'tamatar' && g3 < 0.7) {
              drawTinted(ctx, (c) => drawVegBody(c, key, x, y + V[key].h * s * 0.9, s, t, true), mix('#7cb342', '#e53935', g3 / 0.7));
            } else drawVegBody(ctx, key, x, y + V[key].h * s * 0.95, s, t, true);
          }
        });
      }
    }
  } else if (type === 'vine') {
    const gy = 860;
    // trellis
    ctx.fillStyle = '#a1887f'; ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4;
    for (const x of [400, 1150]) { ctx.fillRect(x - 10, 360, 20, gy - 360); ctx.strokeRect(x - 10, 360, 20, gy - 360); }
    ctx.fillRect(390, 350, 780, 18); ctx.strokeRect(390, 350, 780, 18);
    if (p < 0.2) seed(ctx, 400, gy);
    const g1 = ease(0.1, 0.7), g2 = ease(0.45, 0.75), g3 = ease(0.7, 0.98);
    if (g1 > 0) {
      // climb up left pole then across
      const L = g1 * 1300;
      const pts = [];
      for (let d = 0; d <= L; d += 12) {
        let x, y;
        if (d < 500) { x = 400 + Math.sin(d / 40) * 16; y = gy - d; } else { x = 400 + (d - 500); y = 360 + Math.sin(d / 50) * 14; }
        pts.push([x, y]);
      }
      ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
      pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      pts.forEach(([x, y], i) => {
        if (i % 6 === 3) leaf(ctx, x, y, 70, 32, i % 12 === 3 ? -0.9 : Math.PI + 0.9, '#66bb6a', '#2e7d32');
        if (i % 9 === 5) { ctx.strokeStyle = '#7cb342'; ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 12; a += 0.4) { const r = 4 + a * 1.6; ctx.lineTo(x + 10 + Math.cos(a) * r, y + 10 + Math.sin(a) * r); } ctx.stroke(); }
        if (g2 > 0 && i % 14 === 10 && g3 < 0.6) tinyFlower(ctx, x, y + 26, 18 * g2, fc);
      });
      if (g3 > 0) {
        const hang = key !== 'kaddu';
        const xs = hang ? [560, 780, 1000] : [560, 860];
        xs.forEach((x, i) => {
          if (x > 400 + L - 500) return;
          if (hang) {
            const s = (key === 'matar' ? 0.12 : 0.1) + (key === 'lauki' ? 0.22 : 0.2) * g3;
            ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, 365); ctx.lineTo(x, 400); ctx.stroke();
            drawVegBody(ctx, key, x, 400 + V[key].h * s * 1.0, s, t, true);
          } else {
            ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 365); ctx.quadraticCurveTo(x + 40, 600, x, gy - 60); ctx.stroke();
            drawVegBody(ctx, key, x, gy + 10, 0.12 + 0.3 * g3, t, true);
          }
        });
      }
    }
  } else if (type === 'leafy') {
    const gy = 860;
    ctx.fillStyle = '#795548'; ellipse(ctx, gx, gy + 10, 260, 45); ctx.fill();
    if (p < 0.2) seed(ctx, gx, gy);
    const g1 = ease(0.1, 0.75), g3 = ease(0.55, 0.98);
    if (g1 > 0) {
      const nl = Math.round(3 + 6 * g1);
      for (let i = 0; i < nl; i++) {
        const a = -Math.PI / 2 + (i - (nl - 1) / 2) * (2.6 / Math.max(1, nl - 1));
        leaf(ctx, gx, gy - 10, 90 + 200 * g1 * (1 - Math.abs(a + Math.PI / 2) * 0.25), 40 + 40 * g1, a + Math.sin(t * 2 + i) * 0.03, i % 2 ? '#66bb6a' : '#43a047', '#1b5e20');
      }
      if (g3 > 0 && key !== 'palak') drawVegBody(ctx, key, gx, gy + 20, 0.15 + 0.4 * g3, t, true);
      if (g3 > 0 && key === 'palak') { for (let i = 0; i < 5; i++) leaf(ctx, gx, gy - 10, 220 + 60 * g3, 70, -Math.PI / 2 + (i - 2) * 0.4, '#4caf50', '#1b5e20'); }
    }
  }
}
S.grow = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, ac = accentOf(ep);
  BG.garden(ctx, t);
  const hdr = ep.gender === 'm' ? `${ep.hi} कैसे उगता है?` : `${ep.hi} कैसे उगती है?`;
  header(ctx, F, hdr, '🌱', sc.start);
  grow(ctx, F, sc);
  // stage chips
  const stg = sc.stages, n = stg.length;
  const ws = stg.map(s => measure(ctx, s, 40) + 60);
  const total = ws.reduce((a, b) => a + b, 0) + (n - 1) * 70;
  let x = W / 2 - total / 2 + 200;
  stg.forEach((s, i) => {
    const on = t >= sc.stageT[i];
    const sp = pop(t, sc.stageT[i], 0.4);
    const sc2 = on ? (0.9 + 0.1 * sp) : 0.85;
    ctx.save(); ctx.globalAlpha = on ? 1 : 0.45;
    chip(ctx, s, x + ws[i] / 2, 200, { size: 40, bg: on ? '#ffffff' : '#e0e0e0', color: on ? shade(ac, -0.3) : '#757575', border: on ? '#ffd740' : '#fff', scale: sc2 });
    ctx.restore();
    if (i < n - 1) text(ctx, '➜', x + ws[i] + 35, 200, { size: 44, color: t >= sc.stageT[i + 1] ? '#ffffff' : 'rgba(255,255,255,0.5)', stroke: 'rgba(0,0,0,0.25)', strokeW: 6, shadow: false });
    x += ws[i] + 70;
  });
  veg(ctx, F, { x: 1580, y: 900, s: 0.95, pose: speaking(F, 'veg') ? 'point' : 'idle', flip: true });
  host(ctx, F, { x: 1780, y: 560, s: 0.55, pose: 'idle', flip: true });
  subtitle(ctx, F);
};

S.power = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, ac = accentOf(ep);
  BG.burst(ctx, t, ac, { cx: 520, cy: 620, speed: 0.18 });
  header(ctx, F, `${ep.hi} की सुपर पावर!`, '💪', sc.start);
  const capeCol = ['#e53935', '#c62828', '#d81b60', '#ad1457', '#b71c1c'].some(c => c === ep.color) || ep.key === 'tamatar' || ep.key === 'chukandar' || ep.key === 'shakarkand' ? '#1e88e5' : '#e53935';
  const lastItem = sc.items.filter(x => t >= x).pop();
  const cheer = lastItem !== undefined && t - lastItem < 1.4;
  veg(ctx, F, { x: 500, y: 920, s: 1.15, pose: cheer ? 'cheer' : 'hips', cape: capeCol, mask: capeCol });
  sparkles(ctx, t, 500, 620, 260, 10, '#ffffff');
  ep.power.forEach((it, i) => {
    const it0 = sc.items[i];
    const p = easeBack(prog(t, it0 - 0.25, 0.55));
    if (p <= 0.001) return;
    const active = t >= it0 && t < (sc.items[i + 1] || sc.end) - 0.2;
    const x = lerp(2300, 1340, p), y = 330 + i * 230;
    ctx.save(); ctx.translate(x, y); const k = active ? 1.04 + 0.02 * Math.sin(t * 6) : 1; ctx.scale(k, k);
    card(ctx, 0, 0, 900, 200, { border: active ? '#ffd740' : '#fff', lw: active ? 12 : 7, r: 100 });
    ellipse(ctx, -350, 0, 82, 82); ctx.fillStyle = shade(ac, 0.75); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ac; ctx.stroke();
    emoji(ctx, it.emoji, -350, 0, 100);
    text(ctx, it.label, 60, -32, { size: 64, color: shade(ac, -0.45), shadow: false, maxW: 600 });
    chip(ctx, it.nut, 60, 50, { size: 38, bg: ac, color: lum(ac) > 0.7 ? '#333' : '#fff', border: shade(ac, -0.2) });
    ctx.restore();
  });
  subtitle(ctx, F);
};

S.funfact = (ctx, F, sc) => {
  const t = F.t, ep = F.ep;
  BG.wonder(ctx, t);
  // bulb
  const bs = pop(t, sc.start + 0.2, 0.6);
  ctx.save(); ctx.translate(W / 2, 330); ctx.scale(bs, bs);
  const glow = 0.5 + 0.5 * Math.sin(t * 4);
  const g = ctx.createRadialGradient(0, 0, 40, 0, 0, 330);
  g.addColorStop(0, `rgba(255,241,118,${0.55 + 0.25 * glow})`); g.addColorStop(1, 'rgba(255,241,118,0)');
  ctx.fillStyle = g; ellipse(ctx, 0, 0, 330, 330); ctx.fill();
  ctx.save(); ctx.rotate(t * 0.3); ctx.fillStyle = 'rgba(255,255,200,0.35)';
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.fillRect(-6, -290, 12, 70); } ctx.restore();
  ellipse(ctx, 0, -10, 175, 175); fillStroke(ctx, linGrad(ctx, 0, -190, 0, 160, [[0, '#fffde7'], [1, '#ffee58']]), '#f9a825', 9);
  rrect(ctx, -70, 150, 140, 70, 18); fillStroke(ctx, '#b0bec5', '#607d8b', 6);
  ctx.strokeStyle = '#607d8b'; ctx.lineWidth = 5; for (const y of [172, 196]) { ctx.beginPath(); ctx.moveTo(-66, y); ctx.lineTo(66, y); ctx.stroke(); }
  emoji(ctx, ep.funfact.emoji, 0, -10 + Math.sin(t * 3) * 6, 150);
  ctx.restore();
  text(ctx, 'क्या आप जानते हैं?', W / 2, 640, { size: 84, color: '#ffeb3b', stroke: '#311b92', strokeW: 14, maxW: 1200 });
  veg(ctx, F, { x: 380, y: 920, s: 1.0, pose: speaking(F, 'veg') ? 'point' : 'idle' });
  host(ctx, F, { x: 1560, y: 900, s: 0.92, flip: true, pose: sc.wowT && t > sc.wowT && t < sc.wowT + 1.6 ? 'cheer' : 'idle' });
  if (sc.wowT && t > sc.wowT) {
    const s = pop(t, sc.wowT, 0.5) * (1 + 0.05 * Math.sin(t * 10));
    ctx.save(); ctx.translate(1560, 470); ctx.scale(s, s); ctx.rotate(-0.08);
    star(ctx, 0, 0, 140, 95, 12); fillStroke(ctx, '#ff5252', '#fff', 8);
    text(ctx, 'वाह!', 0, 8, { size: 84, color: '#fff', stroke: '#b71c1c', strokeW: 10 });
    ctx.restore();
  }
  subtitle(ctx, F);
};

S.kitchen = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, ac = accentOf(ep);
  BG.kitchen(ctx, t);
  header(ctx, F, 'रसोई में', '🍳', sc.start);
  veg(ctx, F, { x: 330, y: 790, s: 0.92, pose: speaking(F, 'veg') ? 'point' : 'idle', hat: 'chef' });
  host(ctx, F, { x: 1760, y: 300, s: 0.55, flip: true, perch: false });
  sc.dishes.forEach((d, i) => {
    const dt = sc.dishT[i];
    const s = pop(t, dt - 0.1, 0.5);
    if (s < 0.01) return;
    const x = 860 + i * 380, y = 620;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ellipse(ctx, 0, 140, 170, 30); ctx.fill();
    ellipse(ctx, 0, 110, 165, 48); fillStroke(ctx, '#ffffff', '#b0bec5', 5);
    ellipse(ctx, 0, 106, 120, 32); ctx.strokeStyle = '#e0e0e0'; ctx.lineWidth = 4; ctx.stroke();
    emoji(ctx, d.emoji, 0, 20 + Math.sin(t * 3 + i) * 4, 150);
    // steam
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      const ph = (t * 0.8 + k * 0.3 + i) % 1;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.8;
      ctx.beginPath(); ctx.moveTo(k * 40, -60 - ph * 80);
      ctx.bezierCurveTo(k * 40 + 20, -80 - ph * 80, k * 40 - 20, -110 - ph * 80, k * 40, -130 - ph * 80); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    chip(ctx, d.name, 0, 225, { size: 46, bg: ac, color: lum(ac) > 0.7 ? '#333' : '#fff', border: '#fff' });
    ctx.restore();
  });
  subtitle(ctx, F);
};

S.quiz = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, q = sc.q, ac = accentOf(ep);
  BG.quiz(ctx, t);
  header(ctx, F, 'क्विज़ टाइम!', '❓', sc.qi === 0 ? sc.start : sc.start - 1);
  chip(ctx, `सवाल ${sc.qi + 1} / 3`, W - 230, 80, { size: 44, bg: '#ffd740', color: '#4a2a00', scale: pop(t, sc.start + 0.3, 0.4) });
  // question panel
  const qs = pop(t, sc.qT - 0.1, 0.5);
  if (qs > 0.01) {
    ctx.save(); ctx.translate(W / 2, 270); ctx.scale(qs, qs);
    const lines = wrap(ctx, q.q, 64, 1500).length;
    const h = 60 + lines * 82;
    card(ctx, 0, 0, 1660, h, { border: '#ffd740', lw: 9 });
    const seg = F.tl.subs.find(s => s.kind === 'q' && Math.abs(s.start - sc.qT) < 0.5);
    if (seg) karaoke(ctx, seg, t, 0, 4, { size: 64, maxW: 1500, color: '#263238', hi: '#1565c0' });
    ctx.restore();
  }
  const revealed = t >= sc.revealT;
  q.opts.forEach((o, i) => {
    const s = pop(t, sc.optT[i] - 0.1, 0.45);
    if (s < 0.01) return;
    const correct = i === q.ans;
    const x = 400 + i * 560, y = 600;
    const reading = t >= sc.optT[i] && t < sc.optT[i] + 1.2 && !revealed;
    let k = s * (reading ? 1.06 : 1);
    if (revealed && correct) k *= 1.08 + 0.04 * Math.sin((t - sc.revealT) * 8) * Math.max(0, 1 - (t - sc.revealT) / 2);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (revealed && !correct) ctx.globalAlpha = 0.35;
    card(ctx, 0, 0, 480, 300, { border: revealed && correct ? '#00e676' : reading ? '#ffd740' : OPT_COLS[i], lw: revealed && correct ? 16 : 10, bg: revealed && correct ? '#e8f5e9' : '#fff' });
    ellipse(ctx, -190, -110, 52, 52); fillStroke(ctx, OPT_COLS[i], '#fff', 6);
    text(ctx, OPT_LABELS[i], -190, -104, { size: 62, color: '#fff', shadow: false });
    emoji(ctx, (q.emojis || [])[i] || '', 0, -42, 110);
    text(ctx, o, 0, 90, { size: 56, color: '#263238', shadow: false, maxW: 430 });
    if (revealed && correct) {
      const cs = pop(t, sc.revealT, 0.4);
      ctx.save(); ctx.translate(190, -120); ctx.scale(cs, cs);
      ellipse(ctx, 0, 0, 54, 54); fillStroke(ctx, '#00c853', '#fff', 7);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-6, 22); ctx.lineTo(26, -18); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  });
  if (revealed) confetti(ctx, t, sc.revealT, { from: [400 + q.ans * 560, 560], n: 70, life: 2.5, seed: sc.qi * 31 });
  // countdown
  const cd = sc.cdT;
  if (t >= cd - 0.2 && t < sc.revealT) {
    const f = clamp((t - cd) / 5), n = Math.max(1, 5 - Math.floor(t - cd));
    const s = pop(t, cd - 0.2, 0.3) * (1 + 0.12 * Math.pow(1 - ((t - cd) % 1), 4));
    ctx.save(); ctx.translate(W / 2, 900); ctx.scale(s, s);
    ellipse(ctx, 0, 0, 105, 105); fillStroke(ctx, '#ffffff', '#ffd740', 10);
    ctx.beginPath(); ctx.arc(0, 0, 84, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f)); ctx.strokeStyle = n <= 2 ? '#ff5252' : '#2979ff'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.stroke();
    text(ctx, String(n), 0, 10, { size: 110, color: '#263238', shadow: false });
    ctx.restore();
    text(ctx, 'सोचो... सोचो...', W / 2, 1035, { size: 48, color: '#fff', stroke: '#0a1f5c', strokeW: 8 });
  }
  host(ctx, F, { x: 210, y: 1010, s: 0.72, pose: revealed && t < sc.revealT + 1.5 ? 'cheer' : 'idle' });
  veg(ctx, F, { x: 1720, y: 1010, s: 0.72, pose: revealed && t < sc.revealT + 2 ? 'cheer' : (t > cd && !revealed ? 'think' : 'idle'), mood: t > cd && !revealed ? 'wow' : null });
  subtitle(ctx, F);
};

S.habit = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, ac = accentOf(ep);
  BG.habit(ctx, t, ac);
  header(ctx, F, 'आज की अच्छी आदत', '⭐', sc.start);
  const ms = pop(t, sc.start + 0.4, 0.6);
  ctx.save(); ctx.translate(W / 2 + 80, 430); ctx.scale(ms, ms);
  ctx.save(); ctx.rotate(t * 0.4);
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); star(ctx, 0, -300, 26, 12, 5); ctx.fillStyle = '#ffd740'; ctx.fill(); }
  ctx.restore();
  ellipse(ctx, 0, 0, 230, 230); fillStroke(ctx, '#ffffff', ac, 14);
  ellipse(ctx, 0, 0, 200, 200); ctx.strokeStyle = shade(ac, 0.6); ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
  emoji(ctx, sc.emoji, 0, 0 + Math.sin(t * 2.5) * 8, 190);
  ctx.restore();
  const stamp = pop(t, sc.habitT + 2.0, 0.5);
  if (stamp > 0.01) { ctx.save(); ctx.translate(W / 2 + 300, 260); ctx.scale(stamp, stamp); ctx.rotate(0.2); star(ctx, 0, 0, 80, 40, 5); fillStroke(ctx, '#ffca28', '#e65100', 7); text(ctx, '👍', 0, 6, { size: 1, shadow: false }); emoji(ctx, '👍', 0, 6, 60); ctx.restore(); }
  veg(ctx, F, { x: 330, y: 930, s: 1.0, pose: speaking(F, 'veg') ? 'point' : 'idle' });
  host(ctx, F, { x: 1650, y: 900, s: 0.85, flip: true });
  subtitle(ctx, F);
};

S.outro = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, ac = accentOf(ep);
  BG.garden(ctx, t);
  const chanting = sc.chantT.some(c => t >= c && t < c + 2.6);
  const bye = t >= sc.byeT;
  const teaser = t >= sc.teaserT;
  // characters
  veg(ctx, F, { x: teaser ? 1420 : 1180, y: 900, s: teaser ? 0.95 : 1.15, pose: bye ? 'wave' : chanting ? 'cheer' : 'idle' });
  host(ctx, F, { x: teaser ? 450 : 650, y: 890, s: 0.9, pose: chanting ? 'cheer' : 'idle', flap: bye });
  // chant banner
  sc.chantT.forEach((c, i) => {
    if (t < c || t > c + 2.8 || teaser) return;
    const s = pop(t, c, 0.4) * (1 + 0.06 * Math.abs(Math.sin((t - c) * 5)));
    banner(ctx, 'सब्ज़ी खाओ, ताक़त पाओ!', W / 2, 250, 1500, i ? '#ff7043' : '#43a047', 100, s);
  });
  if (!teaser && t > sc.chantT[0]) confetti(ctx, t, sc.chantT[1] || sc.chantT[0], { n: 70, life: 4 });
  // teaser TV
  if (teaser) {
    const s = pop(t, sc.teaserT, 0.6);
    ctx.save(); ctx.translate(W / 2 - 20, 400); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; rrect(ctx, -340 + 8, -250 + 12, 680, 500, 40); ctx.fill();
    rrect(ctx, -340, -250, 680, 500, 40); ctx.fillStyle = '#ff7043'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke();
    rrect(ctx, -300, -175, 600, 390, 24); ctx.fillStyle = '#1a1040'; ctx.fill();
    for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,230,${0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`; ellipse(ctx, -280 + rand(i) * 560, -160 + rand(i + 3) * 360, 2.5, 2.5); ctx.fill(); }
    text(ctx, 'अगली बार...', 0, -212, { size: 54, color: '#fff', stroke: '#bf360c', strokeW: 8 });
    ctx.restore();
    if (s > 0.6) {
      const nk = ep.next;
      if (nk && V[nk]) {
        const v = V[nk], sz = 300 / v.h;
        ctx.save();
        ctx.beginPath(); rrect(ctx, W / 2 - 20 - 300, 400 - 175, 600, 390, 24); ctx.clip();
        drawTinted(ctx, (c) => drawVeg(c, nk, { x: W / 2 - 20, y: 400 + 200 + Math.sin(t * 2) * 6, s: sz, t, still: true, faceless: true, noLimbs: true }), '#2a1a5e', { glow: 'rgba(255,220,120,0.95)', blur: 35 });
        ctx.restore();
        text(ctx, '?', W / 2 + 200, 330 + Math.sin(t * 3) * 10, { size: 140, color: '#ffd54f', stroke: '#2a1450', strokeW: 14 });
      } else {
        // season finale: fruits hint
        ['🍎', '🍌', '🥭', '🍇'].forEach((e, i) => emoji(ctx, e, W / 2 - 20 - 210 + i * 140, 410 + Math.sin(t * 3 + i) * 14, 110, 0.9));
        text(ctx, '?', W / 2 - 20, 300, { size: 110, color: '#ffd54f', stroke: '#2a1450', strokeW: 12 });
      }
    }
  }
  if (bye) {
    const s = pop(t, sc.byeT, 0.5);
    banner(ctx, 'बाय-बाय!', W / 2 - 20, 780, 560, '#ec407a', 90, s);
  }
  subtitle(ctx, F);
};

S.endcard = (ctx, F, sc) => {
  const t = F.t, ep = F.ep, lt = t - sc.start;
  BG.burst(ctx, t, '#7e57c2', { speed: 0.2 });
  const s = pop(t, sc.start + 0.1, 0.6);
  ctx.save(); ctx.translate(W / 2, 260); ctx.scale(s, s);
  text(ctx, 'सब्ज़ी सितारे', 0, 0, { size: 150, color: '#fff', stroke: '#311b92', strokeW: 26 });
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 500, -10); ctx.rotate(lt * sd * 1.5); star(ctx, 0, 0, 64, 28, 5); fillStroke(ctx, '#ffd740', '#c77800', 8); ctx.restore(); }
  ctx.restore();
  banner(ctx, 'फिर मिलेंगे!', W / 2, 470, 760, '#ff7043', 96, pop(t, sc.start + 0.6, 0.5));
  // parade
  const keys = Object.keys(V);
  const idx = keys.indexOf(ep.key);
  const parade = [-2, -1, 0, 1, 2].map(d => keys[(idx + d + keys.length) % keys.length]);
  parade.forEach((k, i) => {
    const x = 380 + i * 290;
    const hop = Math.abs(Math.sin(t * 5 + i)) * 30;
    drawVeg(ctx, k, { x, y: 1030 - hop, s: 0.55, t: t + i, pose: 'cheer' });
  });
  confetti(ctx, t, sc.start, { n: 90, life: 5 });
};

// ------------------------------------------------------------------ transitions
function transition(ctx, F, scenes) {
  const t = F.t, d = 0.38;
  for (let i = 1; i < scenes.length; i++) {
    const B = scenes[i].start;
    if (Math.abs(t - B) < d) {
      if (scenes[i].type === 'quiz' && scenes[i - 1].type === 'quiz') { // quick slide between questions
        const k = 1 - Math.abs(t - B) / d;
        ctx.fillStyle = `rgba(10,31,92,${k})`; ctx.fillRect(0, 0, W, H);
        return;
      }
      const k = Math.abs(t - B) / d; // 0 at boundary
      const r = easeInOut(k) * 1250;
      const col = i % 2 ? accentOf(F.ep) : '#ffca28';
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, H);
      if (i % 3 === 1) star(ctx, W / 2, H / 2, r * 1.3, r * 0.65, 5, -Math.PI / 2 + t);
      else { ctx.moveTo(W / 2 + r, H / 2); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2, true); }
      ctx.fillStyle = col; ctx.fill('evenodd');
      ctx.restore();
      if (r < 60) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }
      return;
    }
  }
}

function drawFrame(ctx, F) {
  const scenes = F.tl.scenes;
  let sc = scenes[0];
  for (const s of scenes) if (F.t >= s.start) sc = s;
  F.sc = sc;
  ctx.save();
  (S[sc.type] || S.endcard)(ctx, F, sc);
  ctx.restore();
  transition(ctx, F, scenes);
  // fade in/out of the whole video
  const T = F.tl.duration;
  const a = Math.max(1 - F.t / 0.5, (F.t - (T - 0.8)) / 0.8);
  if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(a)})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { drawFrame, S, chip, banner, card, confetti, drawTinted };
