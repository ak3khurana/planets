// "टगडम-टगडम" — music video direction. Every shot is a function of song time.
'use strict';
const ctx = document.getElementById('c').getContext('2d');
const BUF = document.createElement('canvas'); BUF.width = W; BUF.height = H; const bctx = BUF.getContext('2d');
const SONG = DATA.song, U = SONG.unit, BAR = SONG.bar;
const SEC = {}; for (const s of SONG.sections) SEC[s.name] = s;
const END_CARD = 9.0;
const VIDEO_DUR = SONG.dur + END_CARD;
window.VIDEO_DUR = VIDEO_DUR;
const PLATE_KEYS = ['bench_night_lamp_dada', 'bench_night_lamp_wide', 'bench_night_lamp_close', 'bench_night_moon_wide',
  'bench_night_moon_close', 'road_morning_wide', 'fields_golden_wide', 'slope_afternoon_wide', 'slope_afternoon_close',
  'mela_day_wide', 'mela_day_close', 'window_night_moon_wide'];
const CHAR_KEYS = ['chandu', 'golu', 'mitthu', 'dada', 'munni', 'kid0', 'kid1', 'kid2', 'kid3'];
window.ready = loadAll(PLATE_KEYS, CHAR_KEYS);

// ------------------------------------------------------------------ music helpers
const LINES = SONG.lines;
const VOICES = { CHANDU: ['chandu'], GOLU: ['golu'], MITTHU: ['mitthu'], DADA: ['dada'], MUNNI: ['munni'],
  CHOIR: ['chandu', 'golu', 'mitthu', 'munni', 'kid0', 'kid1', 'kid2', 'kid3'],
  GRAND: ['chandu', 'golu', 'mitthu', 'munni', 'kid0', 'kid1', 'kid2', 'kid3', 'dada'] };
function lineAt(t) { for (const l of LINES) if (t >= l.t0 && t < l.t1) return l; return null; }
// mouth / head from the melody notes the character is singing now
function singing(c, t) {
  let best = null;
  for (const l of LINES) {
    if (t < l.notes[0].t - 0.1 || t > l.notes[l.notes.length - 1].t + l.notes[l.notes.length - 1].d + 0.2) continue;
    if (!VOICES[l.voice].includes(c.name)) continue;
    best = l; break;
  }
  if (!best) return 0;
  const lead = best.voice !== 'CHOIR' && best.voice !== 'GRAND';
  for (let i = 0; i < best.notes.length; i++) {
    const n = best.notes[i], a = t - n.t;
    if (a < -0.04 || a > n.d) continue;
    const k = a / n.d;
    const att = clamp((a + 0.04) / 0.07), rel = clamp((1 - k) / 0.22);
    let open = att * lerp(0.35, 1, rel) * (0.82 + 0.18 * Math.sin(a * 31));
    if (n.d > 0.55) open *= 0.9 + 0.1 * Math.sin(a * 36);
    c.mouth = Math.max(c.mouth, open * (lead ? 1 : 0.75));
    c.mouthShape = hash(i * 3.7 + best.t0) * 0.8;
    // nod on each new syllable, lift the chin on long notes
    c.rot.head = (c.rot.head || 0) + (c.kind === 'doll' ? 0.05 : 0.07) * Math.exp(-a * 9) - (n.d > 0.55 ? 0.12 * smooth(a / 0.4) : 0);
    if (n.d > 0.8 && a > 0.25) c.eyes = Math.min(c.eyes, lerp(1, 0.25, smooth((a - 0.25) / 0.3)));
    return lead ? 2 : 1;
  }
  return 0.5;
}
const beatPh = t => t / U;                       // eighth-note phase
const pulse = (t, every = 3) => { const p = (t / U) / every; return Math.exp(-(p - Math.floor(p)) * every * 1.6); };
function blink(c, t, seed) {
  const per = 3.1 + hash(seed) * 2, ph = ((t + hash(seed + 1) * per) % per) / per * per;
  if (ph < 0.14) c.eyes = Math.min(c.eyes, Math.abs(ph - 0.07) / 0.07);
}
function breathe(c, t, seed) { c.sy *= 1 + 0.012 * Math.sin(t * 2.4 + seed); c.rot.head = (c.rot.head || 0) + 0.02 * noise1(t * 0.7 + seed * 9); }

// beat dance, per kind of toy; amt 0..1
function dance(c, t, amt = 1, seed = 0) {
  const p = beatPh(t), b3 = (p / 3) % 1, b6 = (p / 6) % 1;
  const hop = Math.abs(Math.sin(Math.PI * b3));
  if (c.kind === 'horse') {
    c.Z += 0.22 * amt * hop; c.rock += 0.07 * amt * Math.sin(TAU * b6);
    c.rot.head = (c.rot.head || 0) + 0.12 * amt * Math.sin(TAU * b6 + 1); c.rot.tail = 0.4 * amt * Math.sin(TAU * b6 * 2);
    c.sy *= 1 - 0.05 * amt * (1 - hop); c.sx *= 1 + 0.03 * amt * (1 - hop);
  } else if (c.kind === 'elephant') {
    c.rock += 0.06 * amt * Math.sin(TAU * b6); c.Z += 0.12 * amt * hop;
    c.rot.trunk = (c.rot.trunk || 0) - 0.35 * amt * hop; c.scl.nearear = [1 - 0.25 * amt * hop, 1]; c.scl.farear = [1 - 0.2 * amt * hop, 1];
    c.rot.head = (c.rot.head || 0) + 0.06 * amt * Math.sin(TAU * b6 + 0.5);
  } else if (c.kind === 'parrot') {
    c.off.body = [0, -60 * amt * hop]; c.rot.body = 0.08 * amt * Math.sin(TAU * b6);
    c.rot.head = (c.rot.head || 0) + 0.18 * amt * Math.sin(TAU * b3); c.rot.nearwing = -0.5 * amt * hop;
  } else {
    c.Z += 0.25 * amt * hop * (c.name === 'dada' ? 0.3 : 1); c.rock += 0.07 * amt * Math.sin(TAU * b6 + seed);
    c.rot.arm = (c.rot.arm || 0) - (0.4 + 1.2 * amt) * (0.5 + 0.5 * Math.sin(TAU * b6 + seed));
    c.rot.head = (c.rot.head || 0) + 0.08 * amt * Math.sin(TAU * b6 + 1 + seed);
  }
}
// horse galloping from X0 to X1 between t0 and t1 (speed eased)
function gallopTo(c, t, t0, t1, X0, X1, ease = E.inOut) {
  const k = ease(seg(t, t0, t1)); c.X = lerp(X0, X1, k); c.dir = X1 >= X0 ? 1 : -1;
  const moving = t > t0 && t < t1 ? 1 : 0.25;
  const g = (t / (BAR / 2)) % 1;
  c.Z += 0.28 * moving * Math.abs(Math.sin(Math.PI * g)); c.rock += 0.09 * moving * Math.sin(TAU * g);
  c.rot.head = (c.rot.head || 0) + 0.1 * moving * Math.sin(TAU * g + 1.2); c.rot.tail = 0.5 * Math.sin(TAU * g * 2);
  return moving;
}
function rollWheels(c) { c.wheel = -c.X * c.dir / 0.32; }
function waddleTo(c, t, t0, t1, X0, X1) {
  const k = E.inOut(seg(t, t0, t1)); c.X = lerp(X0, X1, k);
  if (X1 !== X0 && t > t0 && t < t1) {
    c.dir = X1 > X0 ? 1 : -1; const g = (t / (BAR / 2)) % 1;
    c.rock += 0.08 * Math.sin(TAU * g); c.Z += 0.15 * Math.abs(Math.sin(TAU * g));
    if (c.kind === 'elephant') { c.rot.trunk = (c.rot.trunk || 0) + 0.15 * Math.sin(TAU * g); }
  }
}
function flap(c, t, speed = 1) {
  c.hide = ['stand']; const w = Math.sin(t * 26 * speed);
  c.rot.nearwing = -0.9 - 0.7 * w; c.rot.farwing = 0.5 + 0.6 * w; c.rot.body = -0.15;
}
function lookAt(c, o) { const d = Math.sign(o.X - c.X) || 1; c.look = [d * c.dir * 0.8, 0.1]; if (c.kind === 'doll') c.yaw = 0.5 * d * c.dir; }
function cheer(c, t, t0) { const a = t - t0; if (a < 0 || a > 0.8) return; c.happyEyes = 1; c.Z += 0.5 * Math.sin(Math.PI * a / 0.8); }

// ------------------------------------------------------------------ cast factory
function cast(...names) { const o = {}; for (const n of names) o[n] = new Toy(n); return o; }
function base(C, t) {     // shared life: blink + breath
  let i = 0; for (const c of Object.values(C)) { blink(c, t, i * 7 + 1); breathe(c, t, i * 3); i++; }
}
function common(C, t) {   // sing + wheels
  for (const c of Object.values(C)) { singing(c, t); if (c.kind === 'horse') rollWheels(c); }
}

// ------------------------------------------------------------------ grades per light
const G = {
  lamp: { tint: 'rgba(255,150,60,0.10)' },
  moon: { tint: 'rgba(40,70,170,0.13)', rim: ['rgba(120,160,255,0.10)', 'rgba(255,255,255,0)'] },
  day: null,
  gold: { tint: 'rgba(255,170,80,0.10)' },
  sunset: { tint: 'rgba(255,120,40,0.16)', rim: ['rgba(255,255,255,0)', 'rgba(255,170,90,0.16)'] },
  dusk: { tint: 'rgba(70,50,140,0.25)', rim: ['rgba(255,255,255,0)', 'rgba(255,150,80,0.12)'] },
};

// ------------------------------------------------------------------ title, lyrics, watermark
function outlined(ctx, txt, x, y, size, fill, stroke = '#3a1606', lw = 0.16, font = '800', fam = '"Baloo 2"') {
  ctx.font = `${font} ${size}px ${fam}`; ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}
function lyrics(ctx, t) {
  const l = lineAt(t); if (!l || t > SONG.dur - 2.6) return;
  const words = l.hi.split(' '), syl = l.syl ? l.syl.split(' ').map(Number) : null;
  // word timing from the notes
  const notes = l.notes; let k = 0; const wt = [];
  for (let i = 0; i < words.length; i++) {
    const n = syl ? syl[i] : 1, a = notes[Math.min(k, notes.length - 1)], b = notes[Math.min(k + n - 1, notes.length - 1)];
    wt.push([a.t, b.t + b.d]); k += n;
  }
  const fade = clamp((t - l.t0 + 0.25) / 0.25) * clamp((l.t1 - t) / 0.15 + 0.3);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(fade);
  const size = 74; ctx.font = `800 ${size}px "Baloo 2"`;
  const sp = size * 0.28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + words.slice(0, -1).reduce((a, w) => a + (w.endsWith('-') ? sp * 0.15 : sp), 0);
  let x = W / 2 - tot / 2; const y = H - 78;
  // soft backing for legibility
  const g = ctx.createLinearGradient(0, H - 210, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 210, W, 210);
  for (let i = 0; i < words.length; i++) {
    const gap = words[i].endsWith('-') ? sp * 0.15 : sp;
    const on = t >= wt[i][0] - 0.03, pop = on ? 1 + 0.12 * Math.exp(-(t - wt[i][0]) * 7) : 1;
    ctx.save(); ctx.translate(x + ws[i] / 2, y); ctx.scale(pop, pop);
    outlined(ctx, words[i], 0, 0, size, on ? '#ffd93b' : '#ffffff', '#3a1606', 0.17);
    ctx.restore(); x += ws[i] + gap;
  }
  ctx.restore();
}
function logoBadge(ctx, x, y, r, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  const rings = ['#c8341f', '#f2b705', '#1f8a4c', '#2d64c8', '#c8341f', '#f2b705'];
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = r * 0.25; ctx.shadowOffsetY = r * 0.06;
  ctx.fillStyle = '#6b3a1c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  for (let i = 0; i < rings.length; i++) { ctx.fillStyle = rings[i]; ctx.beginPath(); ctx.arc(0, 0, r * (0.94 - i * 0.075), 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  outlined(ctx, 'का', 0, r * 0.2, r * 0.62, '#c8341f', '#fff4dc', 0.0, '400', '"Yatra One"');
  ctx.restore();
}
function watermark(ctx, t) {
  const a = clamp((t - 9.5) / 1) * clamp((SONG.dur - 1.5 - t) / 1);
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.82 * a;
  logoBadge(ctx, W - 92, 88, 46);
  ctx.globalAlpha = 0.82 * a; outlined(ctx, 'कारीगर के खिलौने', W - 255, 98, 30, '#fff4dc', 'rgba(58,22,6,0.85)', 0.2, '400', '"Yatra One"');
  ctx.restore();
}
function titleCard(ctx, t) {
  const a = t - 1.4; if (a < 0 || t > 9.2) return;
  const out = clamp((9.2 - t) / 0.6);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = out;
  const words = ['टगडम-', 'टगडम!'];
  ctx.font = '800 190px "Baloo 2"';
  const w0 = ctx.measureText(words[0]).width, w1 = ctx.measureText(words[1]).width, tot = w0 + w1 + 30;
  const TX = 640, xs = [TX - (w0 + w1) / 2 + w0 / 2, TX + (w0 + w1) / 2 - w1 / 2];
  for (let i = 0; i < 2; i++) {
    const k = E.elastic(seg(a, i * 0.45, i * 0.45 + 0.9)); if (k <= 0) continue;
    const wob = Math.sin((t * 2.4 + i) * Math.PI) * 0.03;
    ctx.save(); ctx.translate(xs[i], 330); ctx.rotate(wob); ctx.scale(k, k);
    const g = ctx.createLinearGradient(0, -150, 0, 20); g.addColorStop(0, '#fff27a'); g.addColorStop(0.5, '#ffb703'); g.addColorStop(1, '#fb5607');
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    outlined(ctx, words[i], 0, 0, 190, g, '#4a1503', 0.14);
    ctx.restore();
  }
  const s = E.back(seg(a, 1.2, 1.9));
  if (s > 0) {
    ctx.save(); ctx.translate(TX, 440); ctx.scale(s, s);
    outlined(ctx, 'चंदू — लकड़ी का घोड़ा', 0, 0, 72, '#ffffff', '#4a1503', 0.16, '700');
    ctx.restore();
  }
  const c = clamp((a - 2.0) / 0.6);
  if (c > 0) {
    ctx.globalAlpha = out * c; logoBadge(ctx, TX - 220, 545, 40);
    outlined(ctx, 'कारीगर के खिलौने', TX + 30, 560, 46, '#fff4dc', '#4a1503', 0.18, '400', '"Yatra One"');
  }
  ctx.restore();
}

// ------------------------------------------------------------------ helpers for shots
const cam = (plate, X, Z, zoom = 1, extra = {}) => Object.assign({ plate, X, Y: 0, Z, zoom }, extra);
function camLerp(a, b, k) { return Object.assign({}, b, { X: lerp(a.X, b.X, k), Z: lerp(a.Z, b.Z, k), Y: lerp(a.Y || 0, b.Y || 0, k), zoom: lerp(a.zoom, b.zoom, k), rot: lerp(a.rot || 0, b.rot || 0, k) }); }
function shake(c, t, amt) { c.dx = (c.dx || 0) + noise1(t * 13) * amt; c.dy = (c.dy || 0) + noise1(t * 11 + 5) * amt; return c; }
function handheld(c, t, amt = 6) { c.dx = (c.dx || 0) + noise1(t * 0.6) * amt; c.dy = (c.dy || 0) + noise1(t * 0.5 + 3) * amt * 0.6; return c; }
function scr(Cx, c, dz = 0) { return toScreen(Cx, c.X, c.Y, c.Z + dz); }

// ================================================================== SHOTS
// Each returns a scene description for renderScene, plus optional screen fx.

// ---- INTRO: the toymaker paints Chandu by lamplight
function shotIntro(t) {
  const C = cast('chandu', 'dada'); base(C, t);
  const { chandu: ch, dada: da } = C;
  da.layer = 'back'; da.X = 6.0; da.Y = 15.5; da.Z = -9.2; da.scale = 2.15; da.dir = -1; da.yaw = -0.25; da.look = [0.5, -0.6]; da.smile = 0.9;
  da.brush = t < 7.6 ? 1 : 0;
  const stroke = Math.sin(t * 5.2);
  da.rot.arm = t < 7.6 ? -0.95 + 0.1 * stroke : lerp(-0.95, -0.2, seg(t, 7.6, 8.4));
  da.rot.head = 0.12 + 0.03 * Math.sin(t * 1.3);
  if (t > 6.6 && t < 7.4) { da.happyEyes = 1; da.rot.head -= 0.08 * Math.sin((t - 6.6) * 8); }   // he chuckles
  ch.X = 1.8; ch.Y = 7; ch.eyes = 0; ch.smile = 0.3; ch.blush = 0;
  ch.glow = t > 8.9 ? 0.6 * Math.sin(Math.PI * seg(t, 8.9, 10.2)) : 0;
  const k = E.inOut(seg(t, 0, 10));
  const cm = camLerp(cam('bench_night_lamp_dada', 2.2, 3.6, 1.55, { Y: 8 }), cam('bench_night_lamp_dada', 2.8, 2.2, 2.0, { Y: 8 }), k);
  return {
    cam: handheld(cm, t, 4), grade: G.lamp, chars: [ch, da],
    over: (x, Cx) => {
      if (da.brush && t < 7.6) {   // paint sparkles where the brush touches
        const [px, py] = Cx.P.proj(ch.X + 0.6, ch.Y, 1.3);
        emit(11, 0, 7.6, 6, 0.9, t, (i, u, age, r) => { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = (1 - u) * 0.8; x.fillStyle = ['#ffd23f', '#ff6b6b', '#7bed9f'][i % 3]; star(x, px + (r(1) - 0.5) * 60, py - age * 50 + (r(2) - 0.5) * 40, 6 + r(3) * 6, age * 4); x.restore(); });
      }
    },
    screen: (x) => {
      const out = seg(t, 8.7, 9.5);                     // the lamp goes out ... moonlight
      wash(x, '#0b1640', 0.55 * out);
      titleCard(x, t);
      vignette(x, 0.5);
    },
  };
}

// ---- VERSE 1: moonlight wakes the horse; friends arrive
function shotVerse1(t) {
  const s = SEC.verse1, lt = t - s.t0, L = i => s.t0 + i * 2 * BAR;
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  ch.X = -0.3; ch.Y = 1.5; go.X = -9; go.Y = 2.2; mi.X = 3.6; mi.Y = 2.6; mi.dir = -1;
  go.visible = t > L(4) - 0.6; mi.visible = t > L(5) - 0.2;
  // waking
  ch.eyes = t < L(1) + 0.3 ? 0 : Math.min(1, smooth((t - L(1) - 0.3) / 0.25)) * (t < L(1) + 0.9 && t > L(1) + 0.6 ? 0.2 : 1);
  if (t < L(1) + 1.3) { ch.look = [0, 0]; ch.brow = 0.6; }
  if (t > L(1) + 1.2 && t < L(1) + 2.4) cheer(ch, t, L(1) + 1.5);
  ch.glow = 0.5 * clamp(1 - Math.abs(t - L(1)) / 1.2);
  if (t > L(2) && t < L(3)) { ch.X = -0.3 + 0.9 * Math.sin((t - L(2)) * 2.6); ch.dir = Math.cos((t - L(2)) * 2.6) >= 0 ? 1 : -1; }
  if (t > L(3) && t < L(4)) { ch.rock = -0.22 * Math.sin(Math.PI * seg(t, L(3) + 0.1, L(4) - 0.3)); ch.rockAt = 'wheel3'; ch.happyEyes = t > L(3) + 0.8 && t < L(4) - 0.4 ? 1 : 0; }
  waddleTo(go, t, L(4) - 0.6, L(4) + 1.6, -9, -3.6);
  if (t > L(4) && t < L(5)) go.rot.trunk = -0.9 + 0.3 * Math.sin(t * 8);          // "आओ यार" wave
  // mitthu flies in and lands
  if (t < L(5) + 1.4) {
    const k = E.out(seg(t, L(5) - 0.2, L(5) + 1.4)); mi.X = lerp(8, 3.6, k); mi.Z = lerp(5, 0, k); flap(mi, t);
    if (k > 0.98) mi.hide = [];
  }
  if (t > L(6)) { dance(ch, t, 0.8); dance(go, t, 0.7, 1); dance(mi, t, 0.7, 2); }
  for (const c of [go, mi]) if (c.visible) lookAt(c, ch);
  if (t > L(4) - 0.5) lookAt(ch, t < L(5) ? go : mi);
  if (t > L(6)) ch.look = [0.2, 0.3];
  common(C, t);
  // camera
  let cm;
  if (t < L(1)) cm = camLerp(cam('bench_night_moon_wide', 0, 9.5, 1.55), cam('bench_night_moon_wide', 0, 1.4, 1.6), E.inOut(seg(t, s.t0 + 0.2, L(1) + 0.1)));
  else if (t < L(2)) cm = camLerp(cam('bench_night_moon_close', -0.3, 1.2, 1.25), cam('bench_night_moon_close', -0.3, 1.1, 1.4), seg(t, L(1), L(2)));
  else if (t < L(3)) cm = cam('bench_night_moon_close', -0.3, 0.7, 1.35);
  else if (t < L(4)) cm = camLerp(cam('bench_night_moon_close', -0.3, 1.2, 1.2), cam('bench_night_moon_close', -0.2, 1.3, 1.45), E.inOut(seg(t, L(3), L(4))));
  else if (t < L(5)) cm = camLerp(cam('bench_night_moon_close', -2.0, 1.2, 1.15), cam('bench_night_moon_close', -1.6, 1.2, 1.2), seg(t, L(4), L(5)));
  else if (t < L(6)) cm = camLerp(cam('bench_night_moon_close', 1.5, 1.6, 1.15), cam('bench_night_moon_close', 1.8, 1.3, 1.22), seg(t, L(5), L(6)));
  else cm = camLerp(cam('bench_night_moon_wide', -0.4, 1.4, 1.75), cam('bench_night_moon_wide', -0.4, 1.4, 2.05), seg(t, L(6), s.t1));
  return {
    cam: handheld(cm, t, 3), grade: G.moon, chars: [ch, go, mi],
    over: (x, Cx) => {
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 1.2);
      sparkleBurst(x, 21, px, py, t, L(1) - 0.2, 34, 3.2 * Cx.P.ppu(0));
      if (t > L(3) && t < L(4)) sparkleBurst(x, 37, px, py - 40, t, L(3) + 0.5, 22, 2.2 * Cx.P.ppu(0), ['#ff5252', '#ffd23f', '#4caf50', '#40c4ff']);
    },
    screen: (x, Cx) => {
      if (t < L(1) + 1) godRays(x, W * 0.5, -80, t, 0.16 * (1 - seg(t, L(1), L(1) + 1)), '170,200,255');
      if (t > L(6)) fireflies(x, 5, t, 26);
      wash(x, '#0b1640', 0.55 * (1 - seg(t, s.t0, s.t0 + 0.8)));
      wash(x, '#2a3d7a', 0.22, 'screen'); vignette(x, 0.4, '5,10,40');
    },
  };
}

// ---- CHORUS 1: the first gallop across the workbench
function shotChorus1(t) {
  const s = SEC.chorus1, L = i => s.t0 + i * 2 * BAR;
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  go.X = -4.2; go.Y = 3.2; mi.X = 4.6; mi.Y = 3.6; mi.dir = -1; ch.Y = 0.5;
  let cm;
  if (t < L(1)) { gallopTo(ch, t, L(0), L(1) - 0.2, -7, 6); cm = cam('bench_night_moon_wide', ch.X * 0.8, 1.6, 1.7); }
  else if (t < L(2)) { gallopTo(ch, t, L(1), L(2) - 0.2, 6, -2); cm = cam('bench_night_moon_wide', ch.X * 0.8, 1.6, 1.8); }
  else if (t < L(4)) {
    ch.X = 0.4; ch.dir = 1; dance(ch, t, 0.6); go.X = -3.4; mi.X = 4.1;
    if (t > L(3)) { ch.rock = -0.35 * Math.sin(Math.PI * seg(t, L(3), L(4) - 0.2)); ch.rockAt = 'wheel3'; }
    cm = camLerp(cam('bench_night_moon_close', 0.3, 1.4, 1.1), cam('bench_night_moon_close', 0.4, 1.4, 1.3), seg(t, L(2), L(4)));
  } else if (t < L(5)) {
    ch.X = 0.4; ch.dir = 1; go.X = -3.4; mi.X = 4.1; const p = (t - L(4)) / U;     // "हिन-हिन ... ता-धिन-ता"
    ch.rot.head = -0.35 * Math.abs(Math.sin(p * Math.PI / 1.5)); dance(ch, t, 0.5);
    cm = cam('bench_night_moon_close', 0.3, 1.3, 1.05);
  } else if (t < L(6)) {                                  // "जैसे उड़ता बादल-सा" — he flies
    const k = seg(t, L(5), L(6)); ch.X = lerp(0.4, 4.5, E.inOut(k)); ch.Z = 3.2 * Math.sin(Math.PI * k); ch.dir = 1; ch.rock = -0.15 * Math.cos(Math.PI * k);
    ch.happyEyes = k > 0.2 && k < 0.8 ? 1 : 0;
    cm = cam('bench_night_moon_wide', ch.X * 0.7, 1.5 + ch.Z * 0.6, 1.75);
  } else {
    ch.X = lerp(4.5, 0.5, E.out(seg(t, L(6), L(6) + 1))); ch.dir = -1; dance(ch, t, 1);
    if (t > L(7)) ch.dir = 1;
    cm = camLerp(cam('bench_night_moon_wide', 0, 1.4, 1.6), cam('bench_night_moon_wide', 0, 1.4, 1.85), seg(t, L(6), s.t1));
  }
  dance(go, t, 0.9, 1); dance(mi, t, 0.9, 2);
  lookAt(go, ch); lookAt(mi, ch);
  if (t > L(4) && t < L(5)) { go.rot.trunk = -1.0 * Math.abs(Math.sin((t - L(4)) * 6)); }
  common(C, t); if (t < L(2)) { rollWheels(ch); }
  return {
    cam: handheld(cm, t, 3), grade: G.moon, chars: [ch, go, mi],
    under: (x, Cx) => {
      if (t < L(2)) for (let k = 0; k < 6; k++) { const t0 = Math.floor(t / (BAR / 2)) * (BAR / 2) - k * BAR / 2; const xx = ch.X - (t - t0) * 2 * ch.dir; const [px, py] = Cx.P.proj(xx, ch.Y, 0); dustPuff(x, px, py, t, t0, 0.9); }
    },
    over: (x, Cx) => {
      if (t > L(5) && t < L(6) + 0.5) {                   // cloud puffs trailing the flight
        emit(51, L(5), L(6), 14, 0.9, t, (i, u, age, r) => {
          const kk = seg(L(5) + i / 14, L(5), L(6)); const X = lerp(0.4, 4.5, E.inOut(kk)) - 0.6, Z = 3.2 * Math.sin(Math.PI * kk) + 0.5;
          const [px, py] = Cx.P.proj(X, 0.5, Z); x.save(); x.globalAlpha = (1 - u) * 0.8; x.fillStyle = '#ffffff';
          x.beginPath(); x.arc(px + (r(1) - 0.5) * 30, py + (r(2) - 0.5) * 30, (14 + 30 * u) * Cx.P.ppu(0) / 83, 0, TAU); x.fill(); x.restore();
        });
      }
      if (t > L(3) && t < L(4)) { const [px, py] = Cx.P.proj(ch.X, ch.Y, 2); sparkleBurst(x, 61, px, py, t, L(3) + 0.6, 26, 400); }
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 3); floatingNotes(x, 71, px, py, t, s.t0, s.t1);
    },
    screen: (x) => { fireflies(x, 9, t, 22); wash(x, '#2a3d7a', 0.22, 'screen'); vignette(x, 0.4, '5,10,40'); },
  };
}

// ---- INTER: whoosh out into the morning
function shotInter(t) {
  const s = SEC.inter, k = seg(t, s.t0, s.t1);
  if (t < s.t0 + 2.2) {
    const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
    const { chandu: ch, golu: go, mitthu: mi } = C;
    gallopTo(ch, t, s.t0, s.t0 + 2.2, 0, 14, E.in); go.Y = 3.2; mi.Y = 3.4;
    waddleTo(go, t, s.t0 + 0.3, s.t0 + 2.4, -4.2, 9); flap(mi, t); mi.X = lerp(4.6, 14, E.in(seg(t, s.t0 + 0.2, s.t0 + 2.2))); mi.Z = 1.5; mi.dir = 1;
    common(C, t); rollWheels(ch);
    const cm = cam('bench_night_moon_wide', lerp(0, 8, E.in(seg(t, s.t0 + 0.8, s.t0 + 2.2))), 1.5, 1.6);
    return { cam: cm, grade: G.moon, chars: [ch, go, mi], screen: (x) => { wash(x, '#2a3d7a', 0.22, 'screen'); vignette(x, 0.4, '5,10,40'); } };
  }
  // sunrise over the road, rooster time
  const cm = camLerp(cam('road_morning_wide', -14, 9, 1.4), cam('road_morning_wide', -14, 2.0, 1.25), E.inOut(seg(t, s.t0 + 2.2, s.t1 + 0.3)));
  return {
    cam: cm, chars: [], screen: (x) => {
      const [sx, sy] = [W * 0.62, lerp(520, 260, E.out(seg(t, s.t0 + 2.2, s.t1)))];
      sun(x, sx, sy, 1); godRays(x, sx, sy, t, 0.22);
      wash(x, '#ffffff', 1 - seg(t, s.t0 + 2.2, s.t0 + 2.7));
    },
  };
}
function sun(x, X, Y, a = 1) {
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'screen';
  const g = x.createRadialGradient(X, Y, 0, X, Y, 360); g.addColorStop(0, `rgba(255,248,210,${a})`); g.addColorStop(0.18, `rgba(255,225,140,${0.9 * a})`); g.addColorStop(1, 'rgba(255,190,90,0)');
  x.fillStyle = g; x.fillRect(X - 360, Y - 360, 720, 720); x.restore();
}

// ---- VERSE 2: the morning ride
function shotVerse2(t) {
  const s = SEC.verse2, L = i => s.t0 + i * 2 * BAR;
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  const onFields = t >= L(1) && t < L(3);
  const pk = onFields ? 'fields_golden_wide' : 'road_morning_wide';
  const t0 = onFields ? L(1) : (t < L(1) ? s.t0 : L(3));
  const run = (t - t0);
  // everybody travels to the right; camera tracks Chandu
  ch.Y = 1; go.Y = 2.5; mi.Y = 1.5;
  const baseX = onFields ? -18 : (t < L(1) ? -20 : -20);
  const speed = 2.6;
  gallopTo(ch, t, t0, t0 + 30, baseX + 2, baseX + 2 + speed * 30, x => x);
  ch.X = baseX + 2 + speed * run;
  const goLag = t < L(4) ? 4.5 : (t < L(5) ? 5.5 : 3.2);
  go.X = ch.X - goLag; go.dir = 1; { const g = (t / (BAR / 2)) % 1; go.rock = 0.08 * Math.sin(TAU * g); go.Z = 0.18 * Math.abs(Math.sin(TAU * g)); }
  flap(mi, t, 0.9); mi.X = ch.X - 2 + Math.sin(t * 1.3) * 0.8; mi.Z = 2.6 + Math.sin(t * 2.1) * 0.4; mi.dir = 1;
  if (t > L(4) && t < L(6)) { go.rot.trunk = -0.7 + 0.25 * Math.sin(t * 9); go.happyEyes = 0; go.brow = 0.8; go.mouth = Math.max(go.mouth, 0.2); }
  if (t > L(5) && t < L(6)) { mi.X = go.X + 0.5; mi.Z = 3.2; mi.dir = 1; }
  ch.look = [0.6, 0.2];
  if (t > L(4) && t < L(6)) { ch.look = [-0.8, 0]; ch.rot.head = (ch.rot.head || 0) - 0.06; }
  common(C, t);
  let cm;
  if (t < L(1)) cm = camLerp(cam(pk, ch.X + 2, 4.5, 1.3), cam(pk, ch.X + 1.5, 1.6, 1.45), E.inOut(seg(t, s.t0, L(1))));
  else if (onFields) cm = cam(pk, ch.X + 1.0, 1.5, t < L(2) ? 1.35 : 1.55);
  else if (t < L(4)) cm = cam(pk, ch.X + 0.5, 1.3, 1.9);
  else if (t < L(6)) cm = cam(pk, (ch.X + go.X) / 2, 1.8, 1.7);
  else cm = cam(pk, ch.X - 1.5, 1.6, 1.45);
  return {
    cam: handheld(cm, t, 5), grade: onFields ? G.gold : G.day, chars: [ch, go, mi],
    under: (x, Cx) => { for (let k = 0; k < 4; k++) { const tt = Math.floor(t / (BAR / 2)) * (BAR / 2) - k * BAR / 2; const [px, py] = Cx.P.proj(baseX + 2 + speed * (tt - t0) - 0.8, ch.Y, 0); dustPuff(x, px, py, t, tt, 1); } },
    over: (x, Cx) => {
      if (t > L(4) && t < L(6)) {      // Golu puffing: sweat drops
        const [px, py] = Cx.P.proj(go.X + 0.8, go.Y, 2.6);
        emit(81, L(4), L(6), 3, 0.7, t, (i, u, age, r) => { x.save(); x.globalAlpha = 1 - u; x.fillStyle = '#9fd8ff'; x.beginPath(); x.ellipse(px + (r(1) - 0.3) * 40 + age * 40, py + age * 60, 7, 11, 0, 0, TAU); x.fill(); x.restore(); });
      }
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 3); floatingNotes(x, 91, px, py, t, s.t0, s.t1);
    },
    screen: (x) => {
      if (t < L(1)) { sun(x, W * 0.62, 260 + 300 * E.inOut(seg(t, s.t0, L(1))), 0.9); }
      vignette(x, 0.3);
    },
  };
}

// ---- CHORUS 2: travel montage — road, fields, the rock leap, toward the fair
function shotChorus2(t) {
  const s = SEC.chorus2, L = i => s.t0 + i * 2 * BAR;
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  const part = t < L(2) ? 0 : t < L(4) ? 1 : t < L(6) ? 2 : 3;
  const pk = ['road_morning_wide', 'fields_golden_wide', 'slope_afternoon_wide', 'road_morning_wide'][part];
  const t0 = [s.t0, L(2), L(4), L(6)][part], run = t - t0;
  ch.Y = 1; go.Y = 2.6; mi.Y = 1.5;
  const X0 = [-22, -16, -9, -6][part], speed = [3.0, 2.4, 1.6, 3.2][part];
  ch.X = X0 + speed * run; ch.dir = 1; gallopTo(ch, t, t0 - 1, t0 + 20, ch.X, ch.X + 1, x => x); ch.X = X0 + speed * run;
  go.X = ch.X - 3.6; { const g = (t / (BAR / 2)) % 1; go.rock = 0.08 * Math.sin(TAU * g); go.Z = 0.18 * Math.abs(Math.sin(TAU * g)); }
  flap(mi, t); mi.X = ch.X + 1.6 + Math.sin(t * 1.7) * 0.6; mi.Z = 2.8 + Math.sin(t * 2.3) * 0.3; mi.dir = 1;
  let leapFx = null;
  if (part === 2) {     // the grey rock on the slope sits at X ~ 3.3: leap over it on "जैसे उड़ता बादल-सा"
    const k = seg(t, L(5) + 0.1, L(5) + 1.6);
    ch.Z += 2.6 * Math.sin(Math.PI * k); if (k > 0 && k < 1) { ch.rock = -0.25 * Math.cos(Math.PI * k); ch.happyEyes = 1; }
    const k2 = seg(t, L(5) + 0.7, L(5) + 2.2); go.Z += 1.4 * Math.sin(Math.PI * k2);
    leapFx = k;
  }
  if (part === 1 && t > L(3)) { ch.happyEyes = 1; }
  common(C, t);
  const zoom = [1.55, 1.3, 1.5, 1.4][part];
  const cm = cam(pk, ch.X + (part === 3 ? 2 : 0.8), 1.6 + (part === 2 ? ch.Z * 0.4 : 0), zoom + 0.08 * seg(t, t0, t0 + 5));
  return {
    cam: handheld(cm, t, 5), grade: part === 1 ? G.gold : G.day, chars: [ch, go, mi],
    under: (x, Cx) => { for (let k = 0; k < 4; k++) { const tt = Math.floor(t / (BAR / 2)) * (BAR / 2) - k * BAR / 2; if (tt < t0) continue; const [px, py] = Cx.P.proj(X0 + speed * (tt - t0) - 0.8, ch.Y, 0); dustPuff(x, px, py, t, tt, 1); } },
    over: (x, Cx) => {
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 3 + ch.Z); floatingNotes(x, 101, px, py, t, s.t0, s.t1);
      if (leapFx !== null && leapFx > 0.4) { const [qx, qy] = Cx.P.proj(ch.X, ch.Y, 0); sparkleBurst(x, 103, qx, qy, t, L(5) + 1.6, 18, 200); }
    },
    screen: (x) => vignette(x, 0.3),
  };
}

// ---- the fair: kids and Munni
function fairKids(t, amt = 1) {
  const K = cast('munni', 'kid0', 'kid1', 'kid2', 'kid3');
  const spots = { munni: [3.4, 1.2], kid0: [-6.6, 4.2], kid1: [6.8, 3.6], kid2: [-2.6, 5.6], kid3: [10.2, 5.2] };
  let i = 0;
  for (const [n, c] of Object.entries(K)) { c.X = spots[n][0]; c.Y = spots[n][1]; c.scale = n === 'munni' ? 0.8 : 0.78; c.dir = c.X > 1 ? -1 : 1; blink(c, t, 40 + i); breathe(c, t, i); if (amt > 0) dance(c, t, amt, i * 1.3); i++; }
  return K;
}
function shotDance(t) {
  const s = SEC.dance;
  const K = fairKids(t, 0.5);
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  gallopTo(ch, t, s.t0, s.t0 + 3.2, -14, -1.5, E.out); waddleTo(go, t, s.t0 + 0.3, s.t0 + 3.8, -17, -4.6); go.Y = 1.6;
  flap(mi, t); mi.X = lerp(-15, 0.8, E.out(seg(t, s.t0, s.t0 + 3.5))); mi.Z = 3.6; mi.dir = 1; mi.Y = 1;
  for (const k of Object.values(K)) { lookAt(k, ch); if (t > s.t0 + 2.5) cheer(k, t, s.t0 + 2.6 + hash(k.X) * 0.4); }
  common(C, t); common(K, t);
  const cm = camLerp(cam('mela_day_wide', -2, 6, 1.12), cam('mela_day_wide', 0, 2.2, 1.3), E.inOut(seg(t, s.t0, s.t1)));
  return {
    cam: cm, grade: G.day, chars: [ch, go, mi, ...Object.values(K)],
    screen: (x) => { confetti(x, 3, t, s.t0 + 2.5, s.t1 + 30, 26); vignette(x, 0.25); },
  };
}

// ---- VERSE 3: at the fair
function shotVerse3(t) {
  const s = SEC.verse3, L = i => s.t0 + i * 2 * BAR;
  const K = fairKids(t, 0.6);
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  ch.X = -1.2; ch.Y = 0.2; go.X = -4.4; go.Y = 0.8; mi.X = 1.2; mi.Y = 0.6; flap(mi, t, 0.7); mi.Z = 3.4 + Math.sin(t * 2) * 0.3;
  dance(ch, t, 0.8);
  // "ढम-ढम ढोलक": Golu drums with his trunk on every beat
  go.rot.trunk = -0.2 - 0.8 * pulse(t, 3);
  if (t > L(3)) { const k = seg(t, L(3) + 0.2, L(3) + 1.4); ch.Z += 1.6 * Math.sin(Math.PI * k); ch.X = lerp(-1.5, 0.6, E.inOut(k)); ch.happyEyes = k > 0 && k < 1 ? 1 : 0; }
  const mu = K.munni;
  if (t > L(1) && t < L(2) + 0.2) { mu.rock = 0.18 * Math.sin((t - L(1)) * 3.5); mu.rot.arm = -2.0 + 0.4 * Math.sin(t * 7); mu.happyEyes = 1; }
  common(C, t); common(K, t);
  let cm;
  if (t < L(1)) cm = camLerp(cam('mela_day_close', -2.5, 3.4, 1.05), cam('mela_day_close', -1.5, 2.2, 1.15), seg(t, s.t0, L(1)));
  else if (t < L(2)) cm = cam('mela_day_close', 1.8, 2.4, 1.2);
  else if (t < L(3)) cm = cam('mela_day_close', -3.4, 1.6, 1.25);
  else cm = camLerp(cam('mela_day_close', 0, 2.0, 1.1), cam('mela_day_wide', 0, 2.0, 1.5), E.inOut(seg(t, L(3) + 1.2, s.t1)));
  return {
    cam: handheld(cm, t, 4), grade: G.day, chars: [ch, go, mi, ...Object.values(K)],
    over: (x, Cx) => {
      if (t > L(2) && t < L(3)) { const [px, py] = Cx.P.proj(go.X + 1.6, go.Y, 0.6); const p = pulse(t, 3); x.save(); x.globalAlpha = p; x.strokeStyle = '#fff'; x.lineWidth = 6; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(px, py, 30 + i * 22 + 30 * (1 - p), -2.2, -0.9); x.stroke(); } x.restore(); }
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 3); floatingNotes(x, 111, px, py, t, s.t0, s.t1);
    },
    screen: (x) => { confetti(x, 3, t, SEC.dance.t0 + 2.5, s.t1 + 30, 22); vignette(x, 0.25); },
  };
}

// ---- CHORUS 3: everybody dances; Munni takes Chandu by the string
function shotChorus3(t) {
  const s = SEC.chorus3, L = i => s.t0 + i * 2 * BAR;
  const K = fairKids(t, 1);
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi } = C;
  const mu = K.munni;
  // circle dance: Munni and Chandu go round in a loop (depth changes their size)
  const ang = (t - s.t0) / (8 * BAR) * TAU;
  mu.X = 1.6 + 2.6 * Math.cos(ang); mu.Y = 2.0 + 1.5 * Math.sin(ang); mu.dir = -Math.sign(Math.sin(ang)) || 1;
  ch.X = mu.X + 2.1 * mu.dir; ch.Y = mu.Y - 0.3; ch.dir = mu.dir; mu.rot.arm = -0.9;
  { const g = (t / (BAR / 2)) % 1; ch.Z += 0.22 * Math.abs(Math.sin(Math.PI * g)); ch.rock = 0.08 * Math.sin(TAU * g); ch.rot.tail = 0.5 * Math.sin(TAU * g * 2); }
  ch.wheel = -ang * 9;
  go.X = -5.4; go.Y = 0.4; dance(go, t, 1); mi.X = -3.0; mi.Y = 0; flap(mi, t); mi.Z = 3.0 + Math.sin(t * 3) * 0.4;
  if (t > L(5) && t < L(6)) { const k = seg(t, L(5), L(6)); ch.Z += 2.4 * Math.sin(Math.PI * k); ch.happyEyes = 1; }
  K.kid0.X = -8.4; K.kid2.X = -1.4; K.kid2.Y = 6.4; K.kid1.X = 7.6; K.kid3.X = 10.8;
  common(C, t); common(K, t);
  let cm;
  const part = Math.floor((t - s.t0) / (4 * BAR));
  if (part === 0) cm = camLerp(cam('mela_day_wide', 0, 2.2, 1.35), cam('mela_day_wide', 0, 2.2, 1.55), seg(t, s.t0, L(2)));
  else if (part === 1) cm = cam('mela_day_wide', 0.5, 2.4, 1.75);
  else if (part === 2) cm = cam('mela_day_wide', ch.X * 0.6, 2.6 + ch.Z * 0.4, 1.7);
  else cm = camLerp(cam('mela_day_close', 0, 2.4, 1.0), cam('mela_day_wide', 0, 3, 1.2), E.inOut(seg(t, L(6), s.t1)));
  return {
    cam: handheld(cm, t, 4), grade: G.day, chars: [ch, go, mi, ...Object.values(K)],
    over: (x, Cx) => {
      // the string from Munni's hand to Chandu's collar
      if (mu._hand && ch._string) {
        x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.strokeStyle = '#f5e6c8'; x.lineWidth = 3 * Cx.s * Cx.P.ppu(mu.Y) / 74; x.lineCap = 'round';
        const a = mu._hand, b = ch._string; x.beginPath(); x.moveTo(a.x, a.y); x.quadraticCurveTo((a.x + b.x) / 2, Math.max(a.y, b.y) + 40, b.x, b.y); x.stroke(); x.restore();
      }
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 3); floatingNotes(x, 121, px, py, t, s.t0, s.t1);
    },
    screen: (x) => { confetti(x, 3, t, SEC.dance.t0 + 2.5, s.t1 - 1, 30); vignette(x, 0.25); },
  };
}

// ---- SUNSET: the day is done
function sunsetWash(x, t, k) {   // k: 0 golden .. 1 dusk
  wash(x, '#ff9a3c', lerp(0.42, 0.3, k), 'overlay');
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply';
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${Math.round(lerp(255, 90, k))},${Math.round(lerp(200, 80, k))},${Math.round(lerp(170, 170, k))},1)`); g.addColorStop(0.6, `rgba(255,${Math.round(lerp(230, 170, k))},${Math.round(lerp(200, 190, k))},1)`); g.addColorStop(1, 'rgba(255,240,225,1)');
  x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
}
function lantern(x, X, Y, s, t) {
  x.save(); x.translate(X, Y); x.scale(s, s);
  const fl = 0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 7.3);
  x.globalCompositeOperation = 'lighter';
  const g = x.createRadialGradient(0, 40, 0, 0, 40, 300); g.addColorStop(0, `rgba(255,190,90,${0.6 * fl})`); g.addColorStop(1, 'rgba(255,150,60,0)');
  x.fillStyle = g; x.fillRect(-300, -260, 600, 600);
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = '#3a2a1a'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 14); x.stroke();
  x.fillStyle = '#2f2f2f'; x.fillRect(-20, 14, 40, 10); x.fillRect(-22, 84, 44, 10);
  const gg = x.createRadialGradient(0, 54, 2, 0, 54, 26); gg.addColorStop(0, '#fffbe0'); gg.addColorStop(0.5, '#ffc04a'); gg.addColorStop(1, '#d9761c');
  x.fillStyle = gg; x.beginPath(); x.ellipse(0, 54, 19, 32, 0, 0, TAU); x.fill();
  x.restore();
}
function shotSunset(t) {
  const s = SEC.sunset;
  const C = cast('chandu'); base(C, t); const ch = C.chandu;
  gallopTo(ch, t, s.t0 - 0.2, s.t0 + 3.2, -9, -1.2, E.out); ch.Y = 0.8; rollWheels(ch);
  if (t > s.t0 + 3.2) { ch.rot.head = 0.15 * smooth(seg(t, s.t0 + 3.2, s.t1)); ch.eyes = 0.7; }
  const cm = camLerp(cam('slope_afternoon_wide', -6, 4, 1.25), cam('slope_afternoon_wide', -1, 1.8, 1.45), E.inOut(seg(t, s.t0, s.t1)));
  return {
    cam: cm, grade: G.sunset, chars: [ch],
    screen: (x) => { sunsetWash(x, t, 0); sun(x, W * 0.78, 330 + 60 * seg(t, s.t0, s.t1), 0.8); godRays(x, W * 0.78, 330, t, 0.15, '255,190,120'); vignette(x, 0.45, '40,10,0'); },
  };
}

// ---- VERSE 4: remembering the Maker's hands
let MEMO = null;
function memory(t, k) {   // a soft dream bubble: Dada painting by lamplight
  if (!MEMO) { MEMO = document.createElement('canvas'); MEMO.width = W; MEMO.height = H; }
  const S = shotIntro(4 + (t % 3.4));
  S.screen = (x) => { wash(x, '#ffb36b', 0.18, 'multiply'); };
  renderScene(MEMO.getContext('2d'), S);
  return MEMO;
}
function shotVerse4(t) {
  const s = SEC.verse4, L = i => s.t0 + i * 2 * BAR;
  const C = cast('chandu', 'golu', 'mitthu', 'dada'); base(C, t);
  const { chandu: ch, golu: go, mitthu: mi, dada: da } = C;
  const dusk = seg(t, s.t0, s.t1);
  ch.X = -0.6; ch.Y = 0.8; ch.dir = 1;
  ch.sy *= 0.97; ch.rot.head = 0.18; ch.eyes = Math.min(ch.eyes, 0.75); ch.smile = 0.3; ch.brow = -0.3; ch.browTilt = -0.3;
  if (t < L(1)) { ch.rot.head = -0.2; ch.look = [0.3, 0.9]; ch.eyes = 1; }                // looks at the sky
  if (t > L(1) && t < L(2)) { ch.Z = -0.05; ch.sy *= 0.94; const y = seg(t, L(1) + 1.0, L(1) + 1.8); ch.mouth = Math.max(ch.mouth, 0.8 * Math.sin(Math.PI * y)); ch.eyes = Math.min(ch.eyes, 1 - 0.8 * Math.sin(Math.PI * y)); }
  if (t > L(2) && t < L(4)) { ch.eyes = 0.15; ch.smile = 0.8; ch.rot.head = 0.05; ch.blush = 0.6; }  // dreaming
  go.visible = t > L(4) - 1; waddleTo(go, t, L(4) - 1, L(4) + 1, -8, -3.4); go.Y = 1.6;
  if (t > L(4) + 1) { go.rot.trunk = -0.35; lookAt(go, ch); go.smile = 0.9; }
  mi.visible = t > L(6) - 1; if (mi.visible) { const k = E.out(seg(t, L(6) - 1, L(6) + 0.6)); mi.X = lerp(5, 2.0, k); mi.Z = lerp(4, 0, k); mi.Y = 1.8; mi.dir = -1; if (k < 0.98) flap(mi, t); }
  // Dada comes up the path with his lantern
  da.visible = t > L(5) - 1.6; da.Y = 6.5; da.scale = 0.92; da.dir = -1; da.yaw = -0.4; da.smile = 1;
  waddleTo(da, t, L(5) - 1.6, L(5) + 0.4, 9.5, 3.4); da.dir = -1;
  if (t > L(5) + 0.4) { da.rot.head = 0.15; da.look = [0.6, -0.6]; da.rot.arm = -0.5; }
  if (t > L(5)) { ch.eyes = 1; ch.look = [0.7, 0.4]; ch.rot.head = -0.1; ch.smile = 1; ch.brow = 0.3; ch.browTilt = 0; }
  if (t > L(7)) {      // Dada lifts Chandu into his arms
    const k = E.inOut(seg(t, L(7), L(7) + 1.6));
    ch.X = lerp(-0.6, 2.2, k); ch.Y = lerp(0.8, 5.4, k); ch.Z = lerp(0, 2.4, k); ch.happyEyes = k > 0.6 ? 1 : 0; da.rot.arm = lerp(-0.5, -1.25, k);
    ch.rock = -0.1 * k;
  }
  if (t > L(6)) { for (const c of [ch, go, mi]) dance(c, t, 0.25); }
  common(C, t);
  const pk = 'slope_afternoon_close';
  let cm;
  const nofg = true;
  if (t < L(1)) cm = camLerp(cam(pk, -0.6, 3.5, 1.15), cam(pk, -0.6, 1.4, 1.3), E.inOut(seg(t, s.t0, L(1))));
  else if (t < L(2)) cm = cam(pk, -0.6, 1.2, 1.4);
  else if (t < L(4)) cm = camLerp(cam(pk, -0.6, 1.6, 1.2), cam(pk, -0.6, 1.8, 1.3), seg(t, L(2), L(4)));
  else if (t < L(5)) cm = cam(pk, -2.0, 1.4, 1.2);
  else if (t < L(6)) cm = camLerp(cam(pk, 1.2, 2.6, 1.05), cam(pk, 0.8, 2.4, 1.12), seg(t, L(5), L(6)));
  else cm = camLerp(cam(pk, 0, 2.2, 1.02), cam(pk, 0.6, 2.6, 1.1), seg(t, L(6), s.t1));
  return {
    cam: Object.assign(handheld(cm, t, 3), { nofg }), grade: dusk > 0.5 ? G.dusk : G.sunset, chars: [ch, go, mi, da],
    over: (x, Cx) => {
      if (da.visible) {   // lantern glow
        const h = da._hand; if (h) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); lantern(x, h.x, h.y + 20, Cx.s * Cx.P.ppu(da.Y) / 150, t); x.restore(); }
      }
      if (t > L(6)) {     // hearts rise
        const [px, py] = Cx.P.proj(0.4, 1.5, 3);
        emit(141, L(6), s.t1, 2.2, 3, t, (i, u, age, r) => { x.save(); x.globalAlpha = Math.sin(Math.PI * u) * 0.9; x.translate(px + (r(1) - 0.5) * 700 + Math.sin(age * 2 + i) * 30, py - age * 120); x.scale(0.8 + r(2) * 0.6, 0.8 + r(2) * 0.6); heart(x, '#ff5d8f'); x.restore(); });
      }
    },
    screen: (x, Cx) => {
      sunsetWash(x, t, dusk);
      if (dusk > 0.4) { x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const a = clamp((dusk - 0.4) * 3 - hash(i) * 0.8) * (0.6 + 0.4 * Math.sin(t * 3 + i)); x.globalAlpha = a; x.fillStyle = '#fff'; star(x, hash(i + 1) * W, hash(i + 2) * H * 0.35, 3 + hash(i + 3) * 4, 0); } x.restore(); }
      if (t > L(2) && t < L(4) + 0.5) {          // the memory bubble
        const a = clamp((t - L(2)) / 0.6) * clamp((L(4) + 0.5 - t) / 0.6);
        const m = memory(t, a), bx = W * 0.66, by = H * 0.33, rx = 430, ry = 245;
        x.save(); x.globalAlpha = a; x.beginPath(); x.ellipse(bx, by, rx, ry, 0, 0, TAU); x.clip();
        x.drawImage(m, W / 2 - rx * 1.25, H * 0.42 - ry * 1.25, rx * 2.5, ry * 2.5, bx - rx, by - ry, rx * 2, ry * 2);
        const g = x.createRadialGradient(bx, by, ry * 0.6, bx, by, rx); g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(1, 'rgba(255,230,180,0.85)');
        x.fillStyle = g; x.fillRect(bx - rx, by - ry, rx * 2, ry * 2); x.restore();
        x.save(); x.globalAlpha = a * 0.9; x.fillStyle = '#fff1d6';
        for (const [dx, dy, r] of [[-430, 230, 26], [-500, 300, 16], [-545, 345, 10]]) { x.beginPath(); x.arc(bx + dx, by + dy, r, 0, TAU); x.fill(); }
        x.restore();
      }
      vignette(x, 0.5, '30,10,20');
    },
  };
}
function heart(x, col) {
  x.fillStyle = col; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath();
  x.moveTo(0, 12); x.bezierCurveTo(-30, -8, -18, -34, 0, -18); x.bezierCurveTo(18, -34, 30, -8, 0, 12); x.fill(); x.stroke();
}

// ---- BUILD + CHORUS 4 + TAG: home, fireworks, the Maker's love
function homeCast(t) {
  const C = cast('chandu', 'golu', 'mitthu'); base(C, t);
  return C;
}
function shotFinale(t) {
  const s = SEC.chorus4, L = i => s.t0 + i * 2 * BAR, bt = SEC.build.t0, tg = SEC.tag.t0;
  const C = homeCast(t); const { chandu: ch, golu: go, mitthu: mi } = C;
  let pk, cm, chars = [ch, go, mi], fw = false, dadaOn = false;
  const part = t < s.t0 ? -1 : t >= tg ? 9 : Math.floor((t - s.t0) / (4 * BAR));
  const onWindow = part === -1 || part === 0 || part === 2 || part >= 9;
  if (onWindow) {
    pk = 'window_night_moon_wide'; fw = t > s.t0 - 0.2;
    ch.X = 0; ch.Y = 0.4; go.X = -3.8; go.Y = 1.2; mi.X = 3.6; mi.Y = 1.2; mi.dir = -1;
    dance(ch, t, 1); dance(go, t, 1, 1); dance(mi, t, 1, 2);
    if (part === 2 && t > L(5)) {                    // he flies across the moon
      const k = seg(t, L(5), L(6)); ch.X = lerp(-3, 6, E.inOut(k)); ch.Z = 5.5 * Math.sin(Math.PI * k); ch.happyEyes = 1; ch.rock = -0.15;
    }
    if (part === -1) { cm = camLerp(cam(pk, 4.5, 12, 1.6), cam(pk, 0, 2.2, 1.25), E.inOut(seg(t, bt, s.t0))); }
    else if (part >= 9) { cm = camLerp(cam(pk, 0, 2.2, 1.2), cam(pk, 0, 2.0, 1.55), E.inOut(seg(t, tg, tg + 2.5))); ch.Z += 0; if (t > tg + 1.6) { ch.rock = -0.3 * smooth(seg(t, tg + 1.6, tg + 2.2)); ch.rockAt = 'wheel3'; } }
    else cm = cam(pk, ch.X * 0.4, 2.0 + ch.Z * 0.4, part === 2 && t > L(5) ? 1.15 : 1.3);
  } else {
    pk = part === 3 ? 'bench_night_lamp_close' : 'bench_night_lamp_dada'; dadaOn = pk === 'bench_night_lamp_dada';
    ch.X = 0.2; ch.Y = 7; go.X = -3.6; go.Y = 7.5; mi.X = 3.0; mi.Y = 8; mi.dir = -1;
    if (pk === 'bench_night_lamp_close') { ch.Y = 0.8; go.Y = 1.8; mi.Y = 2; go.X = -3.6; mi.X = 3.4; }
    dance(ch, t, 1); dance(go, t, 1, 1); dance(mi, t, 1, 2);
    if (dadaOn) {
      const da = new Toy('dada'); blink(da, t, 77); da.layer = 'back'; da.X = 5.4; da.Y = 15.5; da.Z = -9.2; da.scale = 2.15; da.dir = -1; da.yaw = -0.3; da.smile = 1;
      da.rot.arm = -0.9 - 0.5 * pulse(t, 3); da.rot.head = 0.08 * Math.sin(t * 4); singing(da, t);
      if (part >= 6) { da.happyEyes = 1; da.rot.arm = -1.3; }
      chars.push(da);
      cm = part >= 6 ? camLerp(cam(pk, 1.4, 2.6, 1.7, { Y: 8 }), cam(pk, 1.6, 2.4, 2.0, { Y: 8 }), seg(t, L(6), s.t1)) : cam(pk, 1.2, 2.8, 1.75, { Y: 8 });
    } else cm = cam(pk, -0.2, 1.4, 1.1);
  }
  common(C, t);
  return {
    cam: handheld(cm, t, 3), grade: onWindow ? G.moon : G.lamp, chars,
    over: (x, Cx) => {
      const [px, py] = Cx.P.proj(ch.X, ch.Y, 3 + ch.Z); floatingNotes(x, 151, px, py, t, s.t0, s.t1);
      if (part >= 9) { const [qx, qy] = Cx.P.proj(0, 0.4, 1.5); sparkleBurst(x, 161, qx, qy, t, tg + 1.9, 60, 700); sparkleBurst(x, 162, qx, qy, t, tg + 2.6, 40, 500); }
    },
    underFloor: fw ? (x, Cx) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); fireworks(x, 171, t, s.t0 - 0.3, SONG.dur, 2.0, [150, 30, 1600, 330]); x.restore(); } : null,
    screen: (x) => {
      if (!onWindow) { godRays(x, W * 0.3, -60, t, 0.12); fireflies(x, 13, t, 18); }
      if (t > SEC.build.t0 && t < s.t0) wash(x, '#ffffff', 0.9 * Math.pow(seg(t, s.t0 - 0.35, s.t0), 2));
      if (t > s.t0 && t < s.t0 + 0.4) wash(x, '#ffffff', 0.9 * (1 - seg(t, s.t0, s.t0 + 0.4)));
      if (part !== 2 || !onWindow) confetti(x, 7, t, s.t0, SONG.dur - 1, 28);
      if (onWindow) wash(x, '#2a3d7a', 0.18, 'screen');
      vignette(x, 0.4, '5,10,40');
    },
  };
}

// ---- END CARD
function endCard(t) {
  const a = t - SONG.dur + 1.2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, '#ffcf70'); g.addColorStop(0.55, '#e07a1f'); g.addColorStop(1, '#5a1e05');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // turned rings, slowly spinning like a lathe
  ctx.save(); ctx.translate(W / 2, H * 0.44); ctx.rotate(t * 0.15);
  for (let i = 0; i < 14; i++) { ctx.strokeStyle = ['rgba(255,255,255,0.07)', 'rgba(120,30,0,0.08)'][i % 2]; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 0, 120 + i * 70, 0, TAU); ctx.stroke(); }
  ctx.restore();
  // the cast waves goodbye
  const P = { P: { proj: (X, Y, Z) => [960 + X * 100, 690 - Z * 100, 100], ppu: () => 100 }, s: 1, ox: 0, oy: 0, x: W / 2, rot: 0 };
  const C = cast('golu', 'chandu', 'mitthu', 'munni', 'dada');
  const spots = { golu: -5.2, chandu: -1.6, mitthu: 1.6, munni: 4.2, dada: 7.0 };
  let i = 0;
  for (const [n, c] of Object.entries(C)) {
    blink(c, t, i * 5); c.X = spots[n]; c.scale = n === 'dada' ? 0.62 : n === 'munni' ? 0.75 : 1; c.dir = c.X > 0 ? -1 : 1;
    const k = E.back(seg(a, 0.2 + i * 0.15, 0.8 + i * 0.15)); c.sy *= k; c.sx *= k;
    dance(c, t, 0.5, i); c.happyEyes = Math.sin(t * 1.3 + i) > 0.6 ? 1 : 0; c.smile = 1;
    if (c.kind === 'doll') c.rot.arm = -2.3 + 0.35 * Math.sin(t * 8 + i);
    i++;
  }
  const fakeCam = { P: { W, H, proj: P.P.proj, ppu: P.P.ppu }, s: 1, ox: 0, oy: 0, x: W / 2, y: H / 2, rot: 0 };
  for (const c of Object.values(C)) drawToy(ctx, fakeCam, c, null);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const s1 = E.back(seg(a, 0.6, 1.3));
  ctx.save(); ctx.translate(W / 2, 170); ctx.scale(s1, s1); logoBadge(ctx, -420, -10, 62);
  outlined(ctx, 'कारीगर के खिलौने', 60, 18, 96, '#fff4dc', '#4a1503', 0.16, '400', '"Yatra One"'); ctx.restore();
  const s2 = E.elastic(seg(a, 1.2, 2.2));
  ctx.save(); ctx.translate(W / 2, 330); ctx.scale(s2, s2);
  outlined(ctx, 'फिर मिलेंगे! टगडम-टगडम!', 0, 0, 84, '#ffe45c', '#4a1503', 0.17); ctx.restore();
  ctx.globalAlpha = clamp((a - 2.2) / 0.8);
  outlined(ctx, '“मैं अद्भुत रीति से रचा गया हूँ।”  — भजन संहिता 139:14', W / 2, H - 70, 44, '#fff4dc', 'rgba(74,21,3,0.9)', 0.16, '700', '"Kalam"');
  ctx.globalAlpha = 1;
  wash(ctx, '#000', 1 - clamp((t - SONG.dur + 1.2) / 0.5));
  wash(ctx, '#000', seg(t, VIDEO_DUR - 0.8, VIDEO_DUR));
}

// ================================================================== dispatcher
function sceneAt(t) {
  if (t < SEC.verse1.t0) return shotIntro(t);
  if (t < SEC.chorus1.t0) return shotVerse1(t);
  if (t < SEC.inter.t0) return shotChorus1(t);
  if (t < SEC.verse2.t0) return shotInter(t);
  if (t < SEC.chorus2.t0) return shotVerse2(t);
  if (t < SEC.dance.t0) return shotChorus2(t);
  if (t < SEC.verse3.t0) return shotDance(t);
  if (t < SEC.chorus3.t0) return shotVerse3(t);
  if (t < SEC.sunset.t0) return shotChorus3(t);
  if (t < SEC.verse4.t0) return shotSunset(t);
  if (t < SEC.build.t0) return shotVerse4(t);
  return shotFinale(t);
}
// dissolves between sections that change place
const DISSOLVES = [[SEC.dance.t0, 0.5], [SEC.sunset.t0, 0.8], [SEC.verse4.t0, 0.6], [SEC.build.t0, 0.5]];
window.renderFrame = (t) => {
  if (t >= SONG.dur - 1.2) {
    endCard(t);
    if (t < SONG.dur - 0.6) { renderScene(bctx, sceneAt(t)); ctx.globalAlpha = 1 - seg(t, SONG.dur - 1.2, SONG.dur - 0.6); ctx.drawImage(BUF, 0, 0); ctx.globalAlpha = 1; }
    return;
  }
  const S = sceneAt(t);
  renderScene(ctx, S);
  for (const [td, d] of DISSOLVES) {
    if (t >= td && t < td + d) {
      renderScene(bctx, sceneAt(td - 0.001 - (t - td) * 0)); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1 - E.inOut((t - td) / d); ctx.drawImage(BUF, 0, 0); ctx.globalAlpha = 1;
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  lyrics(ctx, t);
  watermark(ctx, t);
};
