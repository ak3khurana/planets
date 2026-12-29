// 2D faces drawn onto the 3D-rendered sprites: pupils, lids, brows, mouths, blush.
// All coordinates are sprite pixels (the actor transform is already on the context).
const { clamp, lerp, shade, rgba, hex2rgb, rgb2hex } = require('./core');

// emotion -> face parameters
const EMO = {
  neutral:  { lid: 0.12, tilt: 0, lower: 0.0, raise: 0.0, btilt: 0.0, smile: 0.25, blush: 0.0, pupil: 1.0 },
  happy:    { lid: 0.18, tilt: 0, lower: 0.28, raise: 0.25, btilt: -0.1, smile: 1.0, blush: 0.55, pupil: 1.05 },
  joy:      { lid: 0.0, tilt: 0, lower: 0.42, raise: 0.5, btilt: -0.2, smile: 1.0, blush: 0.75, pupil: 1.1 },
  warm:     { lid: 0.22, tilt: 0, lower: 0.25, raise: 0.1, btilt: -0.15, smile: 0.7, blush: 0.35, pupil: 1.05 },
  gentle:   { lid: 0.25, tilt: 0, lower: 0.2, raise: 0.15, btilt: -0.25, smile: 0.5, blush: 0.25, pupil: 1.05 },
  teasing:  { lid: 0.3, tilt: 0.15, lower: 0.25, raise: 0.35, btilt: 0.25, smile: 0.85, blush: 0.2, pupil: 1.0 },
  loud:     { lid: 0.0, tilt: 0.1, lower: 0.0, raise: 0.45, btilt: 0.2, smile: 0.6, blush: 0.1, pupil: 0.95 },
  proud:    { lid: 0.42, tilt: 0.05, lower: 0.1, raise: 0.4, btilt: 0.1, smile: 0.7, blush: 0.0, pupil: 0.95 },
  excited:  { lid: 0.0, tilt: 0, lower: 0.15, raise: 0.7, btilt: -0.2, smile: 1.0, blush: 0.6, pupil: 1.15 },
  small:    { lid: 0.25, tilt: -0.5, lower: 0.0, raise: 0.35, btilt: -0.7, smile: -0.2, blush: 0.15, pupil: 1.05 },
  sad:      { lid: 0.4, tilt: -0.7, lower: 0.05, raise: 0.4, btilt: -0.9, smile: -0.8, blush: 0.0, pupil: 1.1 },
  sniff:    { lid: 0.35, tilt: -0.7, lower: 0.2, raise: 0.45, btilt: -1.0, smile: -0.9, blush: 0.3, pupil: 1.15 },
  scared:   { lid: 0.0, tilt: -0.3, lower: 0.0, raise: 0.9, btilt: -0.6, smile: -0.6, blush: 0.0, pupil: 0.72 },
  surprised:{ lid: 0.0, tilt: 0, lower: 0.0, raise: 1.0, btilt: 0.0, smile: 0.0, blush: 0.0, pupil: 0.85 },
  angry:    { lid: 0.32, tilt: 0.9, lower: 0.1, raise: -0.35, btilt: 1.0, smile: -0.7, blush: 0.0, pupil: 0.9 },
  shout:    { lid: 0.1, tilt: 0.7, lower: 0.0, raise: -0.1, btilt: 0.9, smile: -0.2, blush: 0.2, pupil: 0.9 },
  booming:  { lid: 0.25, tilt: 0.8, lower: 0.0, raise: -0.2, btilt: 0.9, smile: 0.4, blush: 0.0, pupil: 0.9 },
  mock:     { lid: 0.35, tilt: 0.4, lower: 0.3, raise: 0.45, btilt: 0.6, smile: 1.0, blush: 0.0, pupil: 0.9 },
  dazed:    { lid: 0.5, tilt: -0.2, lower: 0.0, raise: 0.1, btilt: -0.3, smile: 0.1, blush: 0.0, pupil: 1.0, dizzy: 1 },
  giggle:   { lid: 0.1, tilt: 0, lower: 0.5, raise: 0.4, btilt: -0.1, smile: 1.0, blush: 0.6, pupil: 1.05 },
  laugh:    { lid: 0.1, tilt: 0, lower: 0.55, raise: 0.45, btilt: -0.1, smile: 1.0, blush: 0.4, pupil: 1.0 },
  awe:      { lid: 0.0, tilt: 0, lower: 0.0, raise: 0.8, btilt: -0.3, smile: 0.35, blush: 0.4, pupil: 1.25 },
  solemn:   { lid: 0.32, tilt: -0.1, lower: 0.1, raise: 0.05, btilt: -0.2, smile: 0.1, blush: 0.0, pupil: 1.0 },
  brave:    { lid: 0.15, tilt: 0.45, lower: 0.1, raise: 0.1, btilt: 0.55, smile: 0.55, blush: 0.2, pupil: 1.0 },
  sorry:    { lid: 0.42, tilt: -0.6, lower: 0.1, raise: 0.35, btilt: -0.8, smile: -0.4, blush: 0.5, pupil: 1.1 },
  sleepy:   { lid: 0.62, tilt: -0.1, lower: 0.15, raise: 0.0, btilt: -0.2, smile: 0.4, blush: 0.2, pupil: 1.0 },
  love:     { lid: 0.3, tilt: 0, lower: 0.35, raise: 0.3, btilt: -0.3, smile: 0.9, blush: 0.8, pupil: 1.25 },
  wonder:   { lid: 0.0, tilt: 0, lower: 0.1, raise: 0.6, btilt: -0.2, smile: 0.6, blush: 0.4, pupil: 1.2 },
};

function emo(name) { return EMO[name] || EMO.neutral; }
function blendEmo(a, b, u) {
  const A = emo(a), B = emo(b), o = {};
  for (const k of Object.keys(EMO.neutral)) o[k] = lerp(A[k] || 0, B[k] || 0, u);
  o.dizzy = u < 0.5 ? (A.dizzy || 0) : (B.dizzy || 0);
  return o;
}

function ellipsePath(ctx, rx, ry) { ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); }

// eye: {c, rx, ry, ang, front}; side: -1 for the screen-left eye, +1 for the right
function drawEye(ctx, eye, side, f, skin, t) {
  const { rx, ry } = eye;
  ctx.save();
  ctx.translate(eye.c[0], eye.c[1]);
  ctx.rotate((eye.ang || 0) * Math.PI / 180);
  ellipsePath(ctx, rx, ry);
  ctx.clip();
  // pupil position: the eyeball's front point + look direction
  const fx = eye.front[0] - eye.c[0], fy = eye.front[1] - eye.c[1];
  let lx = clamp(f.look[0], -1, 1), ly = clamp(f.look[1], -1, 1);
  if (f.cross) lx = -side * 0.55;
  let px = fx * 0.6 + lx * rx * 0.36, py = fy * 0.6 + ly * ry * 0.3 + ry * 0.04;
  const ir = Math.min(rx, ry) * 0.6;
  const sq = 1 - 0.22 * Math.abs(lx);
  ctx.save();
  ctx.translate(px, py);
  if (f.dizzy) ctx.rotate(t * 6 * side);
  ctx.scale(sq, 1);
  const g = ctx.createRadialGradient(-ir * 0.2, -ir * 0.25, ir * 0.1, 0, 0, ir);
  g.addColorStop(0, f.irisLight || '#6b4426'); g.addColorStop(0.65, f.iris || '#3a2212'); g.addColorStop(1, '#170b05');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, ir, 0, Math.PI * 2); ctx.fill();
  const pr = ir * 0.56 * f.pupil;
  ctx.fillStyle = '#080404';
  ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2); ctx.fill();
  if (f.dizzy) { // spiral eyes
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = ir * 0.09; ctx.beginPath();
    for (let a = 0; a < 12; a += 0.2) { const r = ir * 0.07 * a; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.ellipse(-ir * 0.34, -ir * 0.38, ir * 0.27, ir * 0.24, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.arc(ir * 0.34, ir * 0.3, ir * 0.11, 0, Math.PI * 2); ctx.fill();
  if (f.sparkle) { // love/awe: extra star glint
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(ir * 0.05, -ir * 0.62, ir * 0.08, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // upper lid
  const close = clamp(Math.max(f.lid, f.blink));
  const inner = side < 0 ? 1 : -1; // +x is towards the face centre for the left eye
  if (close > 0.015) {
    const yl = -ry + 2 * ry * close;
    const tiltY = f.tilt * ry * 0.45 * (1 - f.blink);
    const yIn = yl + tiltY, yOut = yl - tiltY * 0.6;
    const xIn = inner * (rx + 3), xOut = -inner * (rx + 3);
    ctx.beginPath();
    ctx.moveTo(xOut, -ry - 4); ctx.lineTo(xIn, -ry - 4); ctx.lineTo(xIn, yIn);
    ctx.quadraticCurveTo(0, (yIn + yOut) / 2 + ry * 0.32 * (1 - close * 0.6), xOut, yOut);
    ctx.closePath();
    const lg = ctx.createLinearGradient(0, -ry, 0, yl + ry * 0.3);
    lg.addColorStop(0, shade(skin, 0.12)); lg.addColorStop(1, shade(skin, -0.18));
    ctx.fillStyle = lg; ctx.fill();
    ctx.beginPath(); ctx.moveTo(xIn, yIn);
    ctx.quadraticCurveTo(0, (yIn + yOut) / 2 + ry * 0.32 * (1 - close * 0.6), xOut, yOut);
    ctx.strokeStyle = shade(skin, -0.55); ctx.lineWidth = ry * 0.075; ctx.lineCap = 'round'; ctx.stroke();
  }
  // lower lid (smile squint)
  const low = clamp(f.lower * (1 - f.blink));
  if (low > 0.02) {
    const yb = ry - 2 * ry * low * 0.42;
    ctx.beginPath();
    ctx.moveTo(-rx - 3, ry + 4); ctx.lineTo(rx + 3, ry + 4); ctx.lineTo(rx + 3, yb + ry * 0.1);
    ctx.quadraticCurveTo(0, yb - ry * 0.3, -rx - 3, yb + ry * 0.1); ctx.closePath();
    const lg2 = ctx.createLinearGradient(0, yb - ry * 0.2, 0, ry);
    lg2.addColorStop(0, shade(skin, 0.06)); lg2.addColorStop(1, skin);
    ctx.fillStyle = lg2; ctx.fill();
    ctx.beginPath(); ctx.moveTo(rx + 3, yb + ry * 0.1); ctx.quadraticCurveTo(0, yb - ry * 0.3, -rx - 3, yb + ry * 0.1);
    ctx.strokeStyle = shade(skin, -0.22); ctx.lineWidth = ry * 0.04; ctx.stroke();
  }
  ctx.restore();
}

function drawBrow(ctx, eye, side, f, color, gap = 1.3) {
  const { rx, ry } = eye;
  const inner = side < 0 ? 1 : -1;
  const cx = eye.c[0] + inner * rx * 0.05, cy = eye.c[1] - ry * gap - f.raise * ry * 0.32;
  const L = rx * 1.15, th = ry * 0.19;
  const tilt = f.btilt * 0.42; // + : inner end down (angry)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(inner * tilt);
  ctx.beginPath();
  ctx.moveTo(-L / 2, th * 0.4);
  ctx.quadraticCurveTo(0, -th * 1.2 - f.raise * th * 0.6, L / 2, th * 0.4);
  ctx.strokeStyle = color; ctx.lineWidth = th; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

// mouth at anchor m, width from anchors L/R; v = {open, round}
function drawMouth(ctx, m, L, R, f, skin) {
  const Wm = Math.hypot(R[0] - L[0], R[1] - L[1]) * (f.mouthScale || 1.2);
  const ang = Math.atan2(R[1] - L[1], R[0] - L[0]);
  const o = clamp(f.open), rd = clamp(f.round), s = clamp(f.smile, -1, 1);
  const hw = (Wm / 2) * (1 - 0.42 * rd * Math.min(1, o * 2.5)) * (1 + 0.12 * Math.max(0, s));
  const cy = -s * Wm * 0.1;
  const Hm = Wm * (0.78 + 0.25 * rd);
  const line = shade(skin, -0.62);
  ctx.save();
  ctx.translate(m[0], m[1]);
  ctx.rotate(ang);
  if (o < 0.07) {
    ctx.beginPath();
    ctx.moveTo(-hw, cy);
    ctx.quadraticCurveTo(0, cy + s * Wm * 0.32 + 1, hw, cy);
    ctx.strokeStyle = line; ctx.lineWidth = Wm * 0.065; ctx.lineCap = 'round'; ctx.stroke();
    if (s > 0.6) { // dimples
      ctx.lineWidth = Wm * 0.04;
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * (hw + Wm * 0.02), cy - Wm * 0.02, Wm * 0.05, sx < 0 ? 0.3 : Math.PI - 1.4, sx < 0 ? 1.4 : Math.PI - 0.3); ctx.stroke(); }
    }
  } else {
    const up = cy - o * Hm * 0.22 + s * Wm * 0.06;
    const lo = cy + o * Hm * 0.95 + s * Wm * 0.22;
    const path = () => {
      ctx.beginPath(); ctx.moveTo(-hw, cy);
      ctx.bezierCurveTo(-hw * 0.6, up, hw * 0.6, up, hw, cy);
      ctx.bezierCurveTo(hw * (0.9 - 0.3 * rd), lo, -hw * (0.9 - 0.3 * rd), lo, -hw, cy);
      ctx.closePath();
    };
    path();
    const g = ctx.createLinearGradient(0, up, 0, lo);
    g.addColorStop(0, '#2a0808'); g.addColorStop(1, '#5a1414');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip();
    if (o > 0.22) { ctx.fillStyle = '#fbf6ee'; ctx.fillRect(-hw, up - 2, hw * 2, (lo - up) * 0.2 + 2); }
    ctx.fillStyle = '#e06a74';
    ctx.beginPath(); ctx.ellipse(0, lo - (lo - up) * 0.12, hw * 0.62, (lo - up) * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    path(); ctx.strokeStyle = line; ctx.lineWidth = Wm * 0.045; ctx.lineJoin = 'round'; ctx.stroke();
  }
  ctx.restore();
}

function drawBlush(ctx, c, r, a) {
  if (a <= 0.01 || !c) return;
  const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
  g.addColorStop(0, `rgba(255,96,120,${0.42 * a})`); g.addColorStop(1, 'rgba(255,96,120,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c[0], c[1], r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
}

module.exports = { EMO, emo, blendEmo, drawEye, drawBrow, drawMouth, drawBlush };
