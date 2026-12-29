// Actors: body acting (squash/stretch, hops, sways), face state, and drawing.
const { clamp, lerp, hash, vnoise, fbm, track, easeOut, easeInOut, smooth, hex2rgb, rgb2hex } = require('./core');
const F = require('./face');
const { graded, gradedCanvas, GRADES } = require('./assets');

const TAU = Math.PI * 2;

// --- blink schedule (deterministic per actor)
function blinkAt(id, t) {
  const seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  let tb = hash(seed) * 2;
  let k = 0;
  while (tb < t - 0.3 && k < 100000) { tb += 2.0 + hash(seed + k * 7.31) * 3.2; k++; }
  const u = (t - tb) / 0.16;
  if (u < 0 || u > 1) return 0;
  return u < 0.45 ? smooth(u / 0.45) : 1 - smooth((u - 0.45) / 0.55);
}

// --- actions: return partial body transform {dx, dy (sprite px), rot (rad), sx, sy, alpha}
function actionXform(a, t, H) {
  const u = (t - a.t) / a.dur;
  if (u < 0 || u > 1) return null;
  const amp = a.amp == null ? 1 : a.amp;
  const o = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  switch (a.kind) {
    case 'hop': { // anticipation squash, airborne stretch, landing squash
      if (u < 0.18) { const k = Math.sin(u / 0.18 * Math.PI); o.sy = 1 - 0.14 * k * amp; o.sx = 1 + 0.08 * k * amp; }
      else if (u < 0.78) { const v = (u - 0.18) / 0.6; o.dy = -H * 0.28 * amp * 4 * v * (1 - v); o.sy = 1 + 0.1 * amp * (1 - Math.abs(2 * v - 1)); o.sx = 1 - 0.05 * amp * (1 - Math.abs(2 * v - 1)); }
      else { const k = Math.sin((u - 0.78) / 0.22 * Math.PI); o.sy = 1 - 0.16 * k * amp; o.sx = 1 + 0.1 * k * amp; }
      break;
    }
    case 'hops': case 'bounce': { // repeated happy hops
      const n = a.n || Math.max(1, Math.round(a.dur * 2.6));
      const v = (u * n) % 1;
      o.dy = -H * 0.12 * amp * 4 * v * (1 - v);
      const land = v < 0.12 ? Math.sin(v / 0.12 * Math.PI) : 0;
      o.sy = 1 + 0.06 * amp * Math.sin(v * Math.PI) - 0.1 * land * amp;
      o.sx = 1 - 0.03 * amp * Math.sin(v * Math.PI) + 0.06 * land * amp;
      break;
    }
    case 'shake': o.rot = Math.sin(u * TAU * (a.n || 4)) * 0.12 * amp * (1 - u); break;
    case 'nod': o.sy = 1 - 0.06 * amp * Math.abs(Math.sin(u * Math.PI * (a.n || 2))); o.dy = H * 0.02 * amp * Math.abs(Math.sin(u * Math.PI * (a.n || 2))); break;
    case 'tremble': o.dx = Math.sin(t * 70) * H * 0.012 * amp; o.sy = 1 - 0.02 * amp; break;
    case 'boing': { const k = Math.exp(-u * 5) * Math.cos(u * 18); o.sy = 1 + 0.22 * amp * k; o.sx = 1 - 0.12 * amp * k; break; }
    case 'slump': { const k = smooth(Math.min(1, u * 4)) * (u > 0.85 ? 1 - smooth((u - 0.85) / 0.15) : 1); o.sy = 1 - 0.08 * amp * k; o.sx = 1 + 0.04 * amp * k; o.rot = 0.06 * amp * k * (a.dir || 1); break; }
    case 'puff': { const k = smooth(Math.min(1, u * 4)) * (u > 0.85 ? 1 - smooth((u - 0.85) / 0.15) : 1); o.sy = 1 + 0.07 * amp * k; o.sx = 1 + 0.05 * amp * k; o.rot = -0.04 * amp * k * (a.dir || 1); break; }
    case 'lean': { const k = smooth(Math.min(1, u * 5)) * (u > 0.85 ? 1 - smooth((u - 0.85) / 0.15) : 1); o.rot = (a.angle || 0.12) * k; break; }
    case 'shrink': { const k = smooth(Math.min(1, u * 4)) * (u > 0.85 ? 1 - smooth((u - 0.85) / 0.15) : 1); o.sx = o.sy = 1 - 0.15 * amp * k; break; }
    case 'spin': { o.sx = Math.cos(u * TAU * (a.n || 1)); o.dy = -H * 0.15 * Math.sin(u * Math.PI); break; }
    case 'fall': { // topple sideways like a felled tree, bounce once
      const dir = a.dir || 1;
      const k = u < 0.7 ? easeOut(Math.pow(u / 0.7, 1.6)) : 1 - 0.06 * Math.sin((u - 0.7) / 0.3 * Math.PI);
      o.rot = dir * (Math.PI / 2) * k;
      o.sy = 1 - 0.05 * (u > 0.7 ? Math.sin((u - 0.7) / 0.3 * Math.PI) : 0);
      break;
    }
    case 'pop': { // pop up from below the ground (theme intro)
      const k = clamp(u / 0.6);
      o.dy = H * (1 - easeOut(k)) * 1.1;
      const b = u > 0.5 ? Math.exp(-(u - 0.5) * 8) * Math.sin((u - 0.5) * 30) : 0;
      o.sy = 1 + 0.15 * b; o.sx = 1 - 0.08 * b;
      break;
    }
    case 'sink': { o.dy = H * easeInOut(u) * 1.2; break; }
    case 'flyin': { o.dy = -H * 2 * (1 - easeOut(u)); break; }
    case 'wobble': o.rot = Math.sin(u * TAU * 3) * 0.08 * amp * (1 - u); break;
    case 'jitter': o.dx = (hash(Math.floor(t * 24)) - 0.5) * H * 0.04 * amp; o.dy = (hash(Math.floor(t * 24) + 9) - 0.5) * H * 0.02 * amp; break;
    case 'fade': o.alpha = a.to != null ? lerp(a.from == null ? 1 : a.from, a.to, smooth(u)) : 1; break;
    default: return null;
  }
  return o;
}

function holdAfter(a) { return a.kind === 'fall' || (a.kind === 'fade' && a.hold); }

// Evaluate an actor at time t.  spec: the actor's entry in a shot; G: global timeline index
function evalActor(spec, t, G, H) {
  const id = spec.id;
  const st = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, alpha: 1 };
  // performance (talk / sing)
  let perf = null;
  for (const p of (G.perfByActor[id] || [])) { if (t >= p.t0 && t < p.t1) { perf = p; break; } }
  let open = 0, round = 0;
  if (perf && perf.v) {
    const i = Math.floor((t - perf.t0) * (perf.fps || 24));
    const v = perf.v[Math.max(0, Math.min(perf.v.length - 1, i))] || [0, 0];
    open = v[0]; round = v[1];
  }
  // emotion with crossfade
  const ems = G.emoByActor[id] || [];
  let e0 = spec.emotion || 'neutral', e1 = e0, eu = 1;
  for (let i = 0; i < ems.length; i++) {
    if (ems[i].t <= t) { e0 = i > 0 ? ems[i - 1].e : (spec.emotion || 'neutral'); e1 = ems[i].e; eu = clamp((t - ems[i].t) / 0.25); }
  }
  const f = F.blendEmo(e0, e1, eu);
  // body: idle breathing + talk bob + sing sway
  const ph = hash([...id].reduce((a, c) => a + c.charCodeAt(0), 0)) * TAU;
  st.sy *= 1 + 0.012 * Math.sin(t * TAU * 0.33 + ph);
  st.sx *= 1 - 0.006 * Math.sin(t * TAU * 0.33 + ph);
  st.rot += 0.012 * fbm(t * 0.4, ph);
  if (perf) {
    const k = perf.kind === 'sing' ? 1.0 : 0.7;
    st.sy *= 1 + 0.035 * open * k;
    st.sx *= 1 - 0.018 * open * k;
    st.rot += 0.035 * fbm(t * 1.3, ph + 3) * k;
    if (perf.kind === 'sing' && perf.bpm) {
      const beat = (t - perf.t0) * perf.bpm / 60;
      st.rot += 0.045 * Math.sin(beat * Math.PI) * (perf.sway == null ? 1 : perf.sway);
      st.dy += -H * 0.012 * Math.abs(Math.sin(beat * Math.PI));
    }
  }
  // actions
  for (const a of (G.actByActor[id] || [])) {
    let o = actionXform(a, t, H);
    if (!o && holdAfter(a) && t > a.t + a.dur) {
      // a fall is held until the actor gets up again (flyin / pop / reset) or for a.hold seconds (default 15)
      const acts = G.actByActor[id];
      const up = acts.find((b) => b.t > a.t && ['flyin', 'pop', 'reset'].includes(b.kind));
      const until = Math.min(up ? up.t : Infinity, a.t + a.dur + (a.hold != null ? a.hold : 15));
      if (t < until) o = actionXform(a, a.t + a.dur - 1e-4, H);
    }
    if (!o) continue;
    st.dx += o.dx; st.dy += o.dy; st.rot += o.rot; st.sx *= o.sx; st.sy *= o.sy;
    if (o.alpha != null) st.alpha *= o.alpha;
  }
  // look target
  let look = [0, 0.05];
  const lk = (G.lookByActor[id] || []).filter((l) => l.t <= t).pop();
  const tgt = lk ? lk.target : spec.look;
  if (Array.isArray(tgt)) look = tgt;
  else if (tgt && tgt !== 'cam' && G.screenPos[tgt] && G.screenPos[id]) {
    const dx = G.screenPos[tgt][0] - G.screenPos[id][0], dy = G.screenPos[tgt][1] - G.screenPos[id][1];
    look = [clamp(dx / 300, -1, 1) * 0.95, clamp(dy / 500, -0.6, 0.6)];
  }
  // micro saccades
  const sk = Math.floor(t / 1.3 + ph);
  look = [look[0] + (hash(sk + ph) - 0.5) * 0.12, look[1] + (hash(sk + 3.3 + ph) - 0.5) * 0.08];
  const blink = f.dizzy ? 0 : blinkAt(id, t);
  const face = { ...f, look, blink, open, round,
    smile: perf ? lerp(f.smile, Math.max(f.smile, 0.2), 0.5) : f.smile,
    sparkle: ['awe', 'love', 'wonder', 'excited', 'joy'].includes(e1) };
  return { st, face, perf };
}

// Draw at screen position (gx, gy) of the ground point with screen-px-per-sprite-px scale k.
function drawActor(ctx, sprite, viewKey, ev, gx, gy, k, preset, opts = {}) {
  const v = sprite.views[viewKey] || sprite.views.f;
  const m = sprite.meta;
  const { st, face } = ev;
  const img = graded(v.img, preset, `${m.name}_${viewKey}`);
  const over = v.over ? graded(v.over, preset, `${m.name}_${viewKey}_over`) : null;
  let skin = m.skin;
  const g = GRADES[preset];
  if (g) { const a = hex2rgb(skin), b = hex2rgb(g[0]); skin = rgb2hex(a[0] * b[0] / 255, a[1] * b[1] / 255, a[2] * b[2] / 255); }
  ctx.save();
  ctx.globalAlpha *= st.alpha * (opts.alpha == null ? 1 : opts.alpha);
  // contact shadow (stays on the ground; shrinks as the actor rises)
  if (!opts.noShadow) {
    const air = clamp(-st.dy / (v.h * 0.6));
    const sw = v.w * 0.42 * k * (1 - 0.4 * air), sh = sw * 0.16;
    const sg = ctx.createRadialGradient(gx, gy, 0, gx, gy, sw);
    sg.addColorStop(0, `rgba(20,14,8,${0.34 * (1 - 0.6 * air)})`); sg.addColorStop(1, 'rgba(20,14,8,0)');
    ctx.save(); ctx.translate(gx, gy); ctx.scale(1, sh / sw); ctx.translate(-gx, -gy);
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(gx, gy, sw, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.translate(gx + st.dx * k, gy + st.dy * k);
  ctx.rotate(st.rot);
  ctx.scale(k * st.sx * (opts.flip ? -1 : 1), k * st.sy);
  ctx.translate(-v.ground[0], -v.ground[1]);
  if (opts.silhouette) { ctx.drawImage(opts.silhouette, 0, 0); ctx.restore(); return; }
  ctx.drawImage(img, 0, 0);
  const A = v.anchors;
  const eyes = v.eyes;
  const tweak = opts.tweak || {};
  F.drawBlush(ctx, A.CheekL, eyes[0] ? eyes[0].rx * 0.75 : 30, Math.max(face.blush, tweak.blush || 0));
  F.drawBlush(ctx, A.CheekR, eyes[0] ? eyes[0].rx * 0.75 : 30, Math.max(face.blush, tweak.blush || 0));
  // lids take the colour of the rendered skin just below each eye, so they melt into the 3D shading
  v._lid = v._lid || {};
  if (!v._lid[preset]) {
    const gx2 = gradedCanvas(v.img, preset, `${m.name}_${viewKey}`).getContext('2d');
    v._lid[preset] = eyes.map((e) => {
      if (!gx2) return skin;
      const px = Math.round(e.c[0]), py = Math.round(e.c[1] + e.ry * 1.45);
      const d = gx2.getImageData(Math.max(0, px - 3), Math.max(0, py - 3), 7, 7).data;
      let r = 0, gg = 0, bb = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; }
      return n ? rgb2hex(r / n, gg / n, bb / n) : skin;
    });
  }
  eyes.forEach((e, i) => F.drawEye(ctx, e, i === 0 ? -1 : 1, { ...face, iris: tweak.iris, irisLight: tweak.irisLight }, v._lid[preset][i] || skin, opts.t || 0));
  if (A.Mouth && A.MouthL && A.MouthR) F.drawMouth(ctx, A.Mouth, A.MouthL, A.MouthR, face, skin);
  if (over) ctx.drawImage(over, 0, 0);
  if (!tweak.noBrows) eyes.forEach((e, i) => F.drawBrow(ctx, e, i === 0 ? -1 : 1, face, m.brow, tweak.browGap || 1.3));
  ctx.restore();
}

module.exports = { evalActor, drawActor, actionXform };
