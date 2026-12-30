// Frame renderer.  node render.js <timeline.json> <start_frame> <end_frame> [--png dir]
// Writes raw RGBA frames to stdout (pipe into ffmpeg) or PNGs.
const fs = require('fs');
const path = require('path');
const C = require('./lib/core');
const A = require('./lib/assets');
const ACT = require('./lib/actor');
const S = require('./lib/scene');
const P = require('./lib/props');

const { W, H, FPS, clamp, lerp, smooth, easeInOut, track } = C;

function indexBy(list, key = 'actor') {
  const o = {};
  for (const e of list || []) (o[e[key]] = o[e[key]] || []).push(e);
  for (const k of Object.keys(o)) o[k].sort((a, b) => (a.t ?? a.t0) - (b.t ?? b.t0));
  return o;
}

async function load(tl, t0 = -Infinity, t1 = Infinity) {
  // only what the frames in [t0, t1) need (plus the previous shot, for transitions) — keeps each worker small
  const sprites = new Set(), plates = new Set();
  const shots = tl.shots.filter((s, i) => s.t1 >= t0 - 2 && s.t0 <= t1 + 0.1);
  for (const s of shots) {
    if (s.set) plates.add(s.set);
    for (const a of s.actors || []) sprites.add(a.sprite || a.id);
    if (s.card && s.card.actors) for (const a of s.card.actors) sprites.add(a.sprite || a.id);
    if (s.card && s.card.plate) plates.add(s.card.plate);
    if (s.card && s.card.inner) { plates.add(s.card.inner.set); for (const a of s.card.inner.actors || []) sprites.add(a.sprite || a.id); }
  }
  const R = { sprites: {}, plates: {}, images: {} };
  for (const s of shots) if (s.card && s.card.image && !R.images[s.card.image]) R.images[s.card.image] = await C.loadImage(s.card.image);
  for (const n of sprites) R.sprites[n] = await A.loadSprite(n);
  for (const n of plates) {
    try { R.plates[n] = await A.loadPlate(n); } catch (e) { if (!process.env.ALLOW_MISSING) throw e; console.error('missing plate', n); }
  }
  return R;
}

// ---------------------------------------------------------------- camera
function actorWorld(a, t) {
  const k = a.keys || {};
  return [track(k.x, t, a.x), track(k.d, t, a.d), track(k.z, t, a.z || 0)];
}

function actorBox(R, plate, a, t) {
  const sp = R.sprites[a.sprite || a.id];
  const [x, d, z] = actorWorld(a, t);
  const p = plate.cam.project([x, d, z]);
  const pg = z ? plate.cam.project([x, d, 0]) : p;
  const view = track((a.keys || {}).view, t, a.view || 'f');
  const v = sp.views[view] || sp.views.f;
  const kp = (p.scale / sp.meta.ppu) * (a.scale || 1);
  const ey = v.eyes && v.eyes.length ? v.eyes.reduce((s, e) => s + e.c[1], 0) / v.eyes.length : v.h * 0.45;
  return { gx: p.x, gy: p.y, sgx: pg.x, sgy: pg.y, lifted: !!z, kp, depth: p.depth, view, v, eye: p.y - (v.ground[1] - ey) * kp,
    l: p.x - v.ground[0] * kp, r: p.x + (v.w - v.ground[0]) * kp, top: p.y - v.ground[1] * kp, bot: p.y + (v.h - v.ground[1]) * kp };
}

function resolveKey(R, shot, plate, key) {
  const PW = plate.cam.width, PH = plate.cam.height;
  let cx, cy, vw;
  if (key.on && key.on.length) {
    const boxes = shot.actors.filter((a) => key.on.includes(a.id)).map((a) => actorBox(R, plate, a, key.t));
    const l = Math.min(...boxes.map((b) => b.l)), r = Math.max(...boxes.map((b) => b.r));
    const top = Math.min(...boxes.map((b) => b.top)), bot = Math.max(...boxes.map((b) => b.gy));
    const hgt = bot - top;
    const fit = key.fit || 'medium';
    // feet sit low in frame (full: 85% down, medium: 93%) so the lawn never dominates the picture
    if (fit === 'full') { vw = Math.max((hgt / 0.66) * 16 / 9, (r - l) * 1.3); cy = bot - 0.35 * vw * 9 / 16; }
    else if (fit === 'medium') { vw = Math.max((hgt / 0.84) * 16 / 9, (r - l) * 1.16); cy = bot - 0.43 * vw * 9 / 16; }
    // close-ups frame on the eyes: eye line ~42% down the frame (close), ~45% (extreme close)
    else if (fit === 'close') { const face = Math.max(...boxes.map((b) => (b.bot - b.top) * 0.62)); vw = Math.max((face / 0.86) * 16 / 9, (r - l) * 1.1); const eye = Math.min(...boxes.map((b) => b.eye)); cy = eye + 0.08 * vw * 9 / 16; }
    else if (fit === 'xclose') { const face = Math.max(...boxes.map((b) => (b.bot - b.top) * 0.4)); vw = (face / 0.8) * 16 / 9; cy = boxes[0].eye + 0.05 * vw * 9 / 16; }
    else if (fit === 'wide') { vw = key.vw || PW; cy = PH / 2; }
    cx = (l + r) / 2;
    if (key.zoom) vw /= key.zoom;
    cx += (key.dx || 0) * vw; cy += (key.dy || 0) * vw * 9 / 16;
  } else {
    vw = key.vw || PW; cx = key.cx != null ? key.cx * PW : PW / 2; cy = key.cy != null ? key.cy * PH : PH / 2;
  }
  vw = clamp(vw, 620, PW);
  const vh = vw * 9 / 16;
  cx = clamp(cx, vw / 2, PW - vw / 2); cy = clamp(cy, vh / 2, PH * (key.on && key.on.length ? A.PLATE_EXT : 1) - vh / 2);
  return [cx, cy, vw];
}

function camAt(R, shot, plate, t) {
  if (!shot._keys) shot._keys = (shot.cam || [{ t: shot.t0, fit: 'wide', on: [] }]).map((k) => [k.t, resolveKey(R, shot, plate, k), k.ease || 'inout']);
  return track(shot._keys, t, shot._keys[0][1]);
}

function fxLevel(fx, kind, t, def = 0) {
  let v = def;
  for (const f of fx) {
    if (f.kind !== kind || t < f.t0 - (f.fade || 0.4) || t > f.t1 + (f.fade || 0.4)) continue;
    const fd = f.fade || 0.4;
    v = Math.max(v, (f.k == null ? 1 : f.k) * clamp((t - f.t0 + fd) / fd) * clamp((f.t1 + fd - t) / fd));
  }
  return v;
}

// ---------------------------------------------------------------- shot rendering
function renderSet(ctx, R, TL, G, shot, t) {
  const plate = R.plates[shot.set];
  if (!plate) { ctx.fillStyle = '#556'; ctx.fillRect(0, 0, W, H); return; }
  let [cx, cy, vw] = camAt(R, shot, plate, t);
  const sk = fxLevel(TL.fx, 'shake', t);
  if (sk > 0) { cx += (C.hash(Math.floor(t * 30)) - 0.5) * vw * 0.03 * sk; cy += (C.hash(Math.floor(t * 30) + 7) - 0.5) * vw * 0.02 * sk; }
  const vh = vw * 9 / 16, sc = W / vw, x0 = cx - vw / 2, y0 = cy - vh / 2;
  if (plate.meta.transparent) S.drawSky(ctx, shot.sky || 'day', t, cx * sc);
  const dof = shot.dof != null ? shot.dof : vw < plate.cam.width * 0.5;
  const img = dof ? A.blurred(plate.img, shot.set, vw < plate.cam.width * 0.32 ? 10 : 5) : plate.img;
  const ks = img.width / plate.cam.width;
  ctx.drawImage(img, x0 * ks, y0 * ks, vw * ks, vh * ks, 0, 0, W, H);
  // actors
  const items = [];
  for (const a of shot.actors || []) {
    if (a.t0 != null && (t < a.t0 || t > a.t1)) continue;
    const b = actorBox(R, plate, a, t);
    const gx = (b.gx - x0) * sc, gy = (b.gy - y0) * sc;
    G.screenPos[a.id] = [gx, gy - b.v.h * b.kp * sc * 0.6];
    items.push({ a, b, gx, gy, k: b.kp * sc });
  }
  items.sort((p, q) => q.b.depth - p.b.depth);
  for (const it of items) {
    const sp = R.sprites[it.a.sprite || it.a.id];
    const ev = ACT.evalActor(it.a, t, G, it.b.v.h);
    P.drawProps(ctx, shot, it, ev, t, 'back');
    ACT.drawActor(ctx, sp, it.b.view, ev, it.gx, it.gy, it.k, shot.preset || 'day',
      { tweak: it.a.tweak, t, silhouette: shot.silhouette ? A.silhouette(it.b.v.img, `${sp.meta.name}_${it.b.view}`) : null });
    P.drawProps(ctx, shot, it, ev, t, 'front');
  }
  P.drawFree(ctx, shot, t, (wx, wd, wz) => { const p = plate.cam.project([wx, wd, wz || 0]); return [(p.x - x0) * sc, (p.y - y0) * sc, p.scale * sc]; });
  if (plate.fg) {
    const fi = dof ? A.blurred(plate.fg, shot.set + '_fg', 12) : plate.fg;
    const kf = fi.width / plate.cam.width;
    ctx.drawImage(fi, x0 * kf, y0 * kf, vw * kf, vh * kf, 0, 0, W, H);
  }
  S.particles(ctx, shot.particles, t, shot.pdensity || 1);
  const gl = fxLevel(TL.fx, 'glory', t);
  if (gl > 0) S.glory(ctx, gl, t);
  S.vignette(ctx, shot.vignette == null ? 0.28 : shot.vignette);
}

function renderShot(ctx, R, TL, G, shot, t) {
  ctx.save();
  if (shot.card) P.drawCard(ctx, R, TL, G, shot, t, renderSet);
  else renderSet(ctx, R, TL, G, shot, t);
  ctx.restore();
}

// ---------------------------------------------------------------- main
async function main() {
  const [tlPath, f0s, f1s, ...rest] = process.argv.slice(2);
  const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  TL.fx = TL.fx || [];
  const pngDir = rest[0] === '--png' ? rest[1] : null;
  const R = await load(TL, parseInt(f0s, 10) / FPS, parseInt(f1s, 10) / FPS);
  const G = { perfByActor: indexBy(TL.perfs), emoByActor: indexBy(TL.emotions), actByActor: indexBy(TL.actions), lookByActor: indexBy(TL.looks), screenPos: {} };
  const cv = C.createCanvas(W, H), ctx = cv.getContext('2d');
  const cv2 = C.createCanvas(W, H), ctx2 = cv2.getContext('2d');
  const f0 = parseInt(f0s, 10), f1 = Math.min(parseInt(f1s, 10), Math.ceil(TL.duration * FPS));
  let si = 0;
  for (let fr = f0; fr < f1; fr++) {
    const t = fr / FPS;
    if (global.gc && fr % 4 === 0) global.gc();   // canvas snapshots live outside the JS heap: collect them often
    while (si < TL.shots.length - 1 && t >= TL.shots[si].t1) si++;
    while (si > 0 && t < TL.shots[si].t0) si--;
    const shot = TL.shots[si];
    const draw = () => {
      G.screenPos = {};
      renderShot(ctx, R, TL, G, shot, t);
      const tr = shot.trans;
      if (tr && si > 0 && t < shot.t0 + tr.dur && tr.type !== 'cut') {
        const u = smooth((t - shot.t0) / tr.dur);
        G.screenPos = {};
        renderShot(ctx2, R, TL, G, TL.shots[si - 1], t);
        P.transition(ctx, cv, ctx2, cv2, tr.type, u, t);
      }
      // overlays
      let lyr = null;
      for (const cap of TL.captions || []) if (cap.kind === 'lyric' && t >= cap.t0 - 0.25 && t <= cap.t1 + 0.35 && (!lyr || cap.t0 > lyr.t0)) lyr = cap;
      for (const cap of TL.captions || []) {
        if (t < cap.t0 - 0.5 || t > cap.t1 + 0.5) continue;
        if (cap.kind === 'lyric') { if (cap === lyr) S.lyric(ctx, cap, t); }
        else if (cap.kind === 'verse') S.verseCaption(ctx, cap, t);
        else if (cap.kind === 'big') S.bigText(ctx, cap, t);
      }
      const lb = fxLevel(TL.fx, 'letterbox', t);
      S.letterbox(ctx, lb);
      const fl = fxLevel(TL.fx, 'flash', t);
      if (fl > 0) { ctx.fillStyle = `rgba(255,255,245,${fl})`; ctx.fillRect(0, 0, W, H); }
      const fb = fxLevel(TL.fx, 'black', t);
      if (fb > 0) { ctx.fillStyle = `rgba(0,0,0,${fb})`; ctx.fillRect(0, 0, W, H); }
      if (!TL.noWatermark) {
        // fade out over picture cards (the thumbnail title card, the end card): they show the logo themselves
        let k = 1;
        for (const s of TL.shots) if (s.card && (s.card.type === 'image' || s.card.type === 'end')) k = Math.min(k, clamp(Math.max(s.t0 - t, t - s.t1) / 0.5));
        S.watermark(ctx, t, TL.duration, k);
      }
    };
    draw();
    while (await A.settle()) draw();   // a variant frozen during this frame was not decoded yet: draw it again
    if (pngDir) fs.writeFileSync(path.join(pngDir, `f${String(fr).padStart(6, '0')}.png`), cv.toBuffer('image/png'));
    else {
      // canvas.data() is the raw RGBA frame; getImageData() leaks ~8 MB per call in this canvas library
      if (!process.stdout.write(Buffer.from(cv.data()))) await new Promise((r) => process.stdout.once('drain', r));
    }
  }
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { load, renderShot, indexBy, resolveKey, actorBox, camAt };
