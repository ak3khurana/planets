// ============================================================================
//  chars.js — character rigs: people (with viseme lip-sync), puppy, lamb, owl
// ============================================================================

// ---------- visemes (Preston-Blair / Rhubarb set) ---------------------------
// w: width, h: opening, rd: roundness, tt/tb: teeth top/bottom, tg: tongue, pr: lip press
const VIS = {
  X: { w: .80, h: .00, rd: 0, tt: 0, tb: 0, tg: 0, pr: 0 },
  A: { w: .72, h: .00, rd: 0, tt: 0, tb: 0, tg: 0, pr: 1 },
  B: { w: .95, h: .20, rd: 0, tt: 1, tb: .8, tg: 0, pr: 0 },
  C: { w: .92, h: .46, rd: .15, tt: .8, tb: .2, tg: .25, pr: 0 },
  D: { w: 1.0, h: .82, rd: .25, tt: .6, tb: .1, tg: .45, pr: 0 },
  E: { w: .66, h: .56, rd: .65, tt: .3, tb: 0, tg: .25, pr: 0 },
  F: { w: .42, h: .30, rd: 1.0, tt: 0, tb: 0, tg: 0, pr: 0 },
  G: { w: .88, h: .16, rd: 0, tt: 1, tb: 0, tg: 0, pr: 0, fv: 1 },
  H: { w: .88, h: .50, rd: .2, tt: .6, tb: 0, tg: 1, pr: 0 },
};
const VKEYS = ['w', 'h', 'rd', 'tt', 'tb', 'tg', 'pr', 'fv'];
function mixVis(a, b, t) { const o = {}; for (const k of VKEYS) o[k] = lerp(a[k] || 0, b[k] || 0, t); return o; }

// precompute speech data per line
const SPEECH = {};
function prepSpeech() {
  for (const L of TL.lines) {
    // word emphasis from envelope
    const env = L.env, e0 = L.envStart;
    const envAt = t => { const i = (t - e0) * 30; const a = Math.floor(i); if (a < 0 || a >= env.length - 1) return 0; return lerp(env[a], env[a + 1], i - a); };
    L.envAt = envAt;
    const peaks = L.words.map(w => { let m = 0; for (let t = w.t; t < w.t + w.d; t += 1 / 60) m = Math.max(m, envAt(t)); return m * Math.min(1, w.d / .25); });
    const sorted = [...peaks].sort((a, b) => b - a); const thr = sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(sorted.length * .35)))];
    L.emph = L.words.filter((w, i) => peaks[i] >= thr && w.w.length > 2).map(w => w.t);
    (SPEECH[L.spk] = SPEECH[L.spk] || []).push(L);
  }
}
// mouth + speech-driven motion for a speaker at time t
function speech(spk, t) {
  const lines = SPEECH[spk] || []; const lead = 0.035; const tt = t + lead;
  let L = null; for (const l of lines) if (tt >= l.start - .25 && tt <= l.end + .25) { L = l; break; }
  const out = { mouth: VIS.X, talking: 0, env: 0, nod: 0, brow: 0 };
  if (!L) return out;
  const cues = L.cues; let i = -1; for (let k = 0; k < cues.length; k++) if (cues[k].t <= tt) i = k;
  const cur = i >= 0 ? VIS[cues[i].v] || VIS.X : VIS.X;
  const prev = i > 0 ? VIS[cues[i - 1].v] || VIS.X : VIS.X;
  const since = i >= 0 ? tt - cues[i].t : 1;
  out.mouth = mixVis(prev, cur, ease.sine(since / .06));
  out.talking = clamp(Math.min(tt - L.start + .3, L.end + .3 - tt) / .3);
  out.env = L.envAt(t);
  for (const e of L.emph) { out.nod += springImp(t, e - .04, 2.4, 7) * .9; out.brow += Math.exp(-Math.max(0, t - e) * 5) * (t >= e - .05 ? 1 : 0); }
  out.brow = clamp(out.brow) * .8;
  return out;
}
// natural blinking: pseudo-random interval per character + forced blinks
function blinkAt(seed, t, forced = []) {
  let b = 0;
  const f = (t0) => { const d = t - t0; if (d < 0 || d > .2) return 0; return d < .06 ? d / .06 : d < .09 ? 1 : 1 - (d - .09) / .11; };
  let s = seed * 1.7 % 3, k = 0;
  while (s < t + .3 && k < 60) { b = Math.max(b, f(s)); s += 2.4 + hash(seed * 31 + k) * 2.8; k++; }
  for (const x of forced) b = Math.max(b, f(x));
  return clamp(b);
}

// ---------- character specs --------------------------------------------------
const CAST = {
  papa: { skin: '#a8714c', hair: '#1c1416', lipC: 1, headW: 104, headH: 124, neck: 20, sh: 158, torso: 212, hip: 118, leg: 285, eye: 1.02, beard: true, kind: 'man',
    shirt: PAL.cream, jacket: '#58683a', jacket2: '#46562c', pants: '#2b2a38', shoe: '#3a2418', lip: '#c06a5c' },
  mama: { skin: '#b98058', hair: '#1a1215', headW: 98, headH: 120, neck: 22, sh: 130, torso: 196, hip: 120, leg: 262, eye: 1.12, kind: 'woman',
    top: '#efe0c2', skirt: '#7e2436', shawl: '#b8303a', lip: '#a3434a' },
  big: { skin: '#b57a52', hair: '#181214', headW: 100, headH: 118, neck: 16, sh: 118, torso: 160, hip: 92, leg: 200, eye: 1.2, kind: 'boy',
    jacket: '#22305f', tee: '#f1ead9', pants: '#2c3350', shoe: '#e9e2d0', lip: '#8a4a3e' },
  little: { skin: '#bb8258', hair: '#1a1316', headW: 102, headH: 118, neck: 14, sh: 106, torso: 138, hip: 84, leg: 165, eye: 1.22, kind: 'boy', glasses: true,
    sweater: '#e2a936', pants: '#6b4630', shoe: '#3b2a20', lip: '#8d4b3f' },
  sister: { skin: '#c08960', hair: '#1b1316', headW: 108, headH: 122, neck: 12, sh: 96, torso: 116, hip: 86, leg: 136, eye: 1.36, kind: 'girl',
    dress: '#f2e6cc', lip: '#b24e52' },
  galileo: { skin: '#c49a78', hair: '#d9d4cc', headW: 100, headH: 122, neck: 18, sh: 150, torso: 210, hip: 126, leg: 280, eye: .9, beard: true, kind: 'sage',
    robe: '#2a2440', lip: '#c07a6a' },
};

// ---------- mouth ------------------------------------------------------------
function drawMouth(ctx, x, y, W0, m, smile, C) {
  const w = W0 * m.w, h = W0 * .78 * m.h, rd = m.rd;
  const lipC = C.lip, inner = '#3e1020';
  ctx.save(); ctx.translate(x, y);
  const cornerLift = -smile * W0 * .12 * (1 - m.h * .6);
  if (h < W0 * .04) {
    // closed: gentle smile line (pressed = thicker, narrower)
    ctx.strokeStyle = C.beard ? '#5a2a2a' : shade(C.skin, -.55); ctx.lineCap = 'round'; ctx.lineWidth = W0 * (.08 + m.pr * .05);
    ctx.beginPath(); ctx.moveTo(-w / 2, cornerLift); ctx.quadraticCurveTo(0, W0 * .1 * (smile * .9 + .1) - m.pr * W0 * .04, w / 2, cornerLift); ctx.stroke();
    ctx.fillStyle = rgba(lipC, .7); ctx.beginPath(); ctx.ellipse(0, W0 * .13 + m.pr * W0 * .02, w * .3, W0 * .065, 0, 0, TAU); ctx.fill();
    ctx.restore(); return;
  }
  // open mouth path: top edge + bottom edge; roundness pulls corners in
  const cw = w / 2 * (1 - rd * .2);
  const topY = -h * .38, botY = h * .62;
  const mp = () => {
    ctx.beginPath(); ctx.moveTo(-cw, cornerLift * .5);
    ctx.bezierCurveTo(-cw * (.75 - rd * .35), topY * 1.33, cw * (.75 - rd * .35), topY * 1.33, cw, cornerLift * .5);
    ctx.bezierCurveTo(cw * (.8 - rd * .25), botY * 1.33, -cw * (.8 - rd * .25), botY * 1.33, -cw, cornerLift * .5);
    ctx.closePath();
  };
  mp(); ctx.fillStyle = inner; ctx.fill();
  ctx.save(); ctx.clip();
  if (m.tg > .02) { ctx.fillStyle = '#c4485a'; ctx.beginPath(); ctx.ellipse(0, botY * (1.05 - m.tg * .25), cw * .72, h * (.18 + m.tg * .18), 0, 0, TAU); ctx.fill(); }
  if (m.tt > .02) { ctx.fillStyle = '#fbf6ee'; ctx.fillRect(-cw, topY * 1.4, cw * 2, (h * .22 + W0 * .04) * m.tt + (topY * -.4)); }
  if (m.tb > .02) { ctx.fillStyle = '#efe8dc'; ctx.fillRect(-cw, botY - h * .2 * m.tb, cw * 2, h); }
  ctx.restore();
  // lips
  mp(); ctx.strokeStyle = lipC; ctx.lineWidth = W0 * .075; ctx.lineJoin = 'round'; ctx.stroke();
  if (m.fv) { ctx.fillStyle = lipC; ctx.beginPath(); ctx.ellipse(0, botY * .8, cw * .8, W0 * .06, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ---------- eye ---------------------------------------------------------------
function drawEye(ctx, x, y, ew, eh, lookX, lookY, blink, C, lash, glint = 1, side = 1) {
  ctx.save(); ctx.translate(x, y);
  if (blink > .85) {
    ctx.strokeStyle = '#1a0f12'; ctx.lineWidth = eh * .28; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-ew, 0); ctx.quadraticCurveTo(0, eh * .55, ew, 0); ctx.stroke();
    if (lash) { ctx.beginPath(); ctx.moveTo(side * ew * .9, 0); ctx.lineTo(side * ew * 1.25, -eh * .2); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.beginPath(); ctx.ellipse(0, 0, ew, eh, 0, 0, TAU); ctx.fillStyle = '#fbf7f0'; ctx.fill();
  ctx.save(); ctx.clip();
  const ir = eh * .92, px = lookX * ew * .38, py = lookY * eh * .3;
  ctx.fillStyle = '#3a2216'; ctx.beginPath(); ctx.arc(px, py, ir, 0, TAU); ctx.fill();
  ctx.fillStyle = '#120809'; ctx.beginPath(); ctx.arc(px, py, ir * .55, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(px - ir * .35, py - ir * .38, ir * .3 * glint, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(px + ir * .32, py + ir * .3, ir * .13 * glint, 0, TAU); ctx.fill();
  // eyelid (blink)
  if (blink > 0) { ctx.fillStyle = shade(C.skin, -.08); ctx.fillRect(-ew * 1.2, -eh * 1.2, ew * 2.4, eh * 2.4 * blink); }
  ctx.restore();
  // upper lash line
  ctx.strokeStyle = '#150c10'; ctx.lineCap = 'round'; ctx.lineWidth = eh * .22;
  const ly = -eh * 1.05 + eh * 2 * blink * .95;
  ctx.beginPath(); ctx.moveTo(-ew * 1.04, ly * .4 + eh * .1); ctx.quadraticCurveTo(0, ly * 1.32, ew * 1.04, ly * .4 + eh * .1); ctx.stroke();
  if (lash) { ctx.lineWidth = eh * .14; ctx.beginPath(); ctx.moveTo(side * ew * .95, ly * .45); ctx.lineTo(side * ew * 1.26, ly * .45 - eh * .28); ctx.stroke(); }
  ctx.restore();
}

// ---------- hands & arms ----------------------------------------------------------
function drawHand(ctx, x, y, ang, r, type, skin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = skin; ctx.strokeStyle = shade(skin, -.25); ctx.lineWidth = r * .12;
  if (type === 'point') {
    ctx.beginPath(); ctx.ellipse(0, r * .5, r * .8, r * .75, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-r * .28, r * .6, r * .5, r * 1.6, r * .25); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * .65, r * .4, r * .3, r * .5, -.5, 0, TAU); ctx.fill();
  } else if (type === 'fist' || type === 'hold') {
    ctx.beginPath(); ctx.ellipse(0, r * .6, r * .82, r * .78, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * .5, r * .45); ctx.lineTo(r * .5, r * .45); ctx.stroke();
  } else { // open
    ctx.beginPath(); ctx.ellipse(0, r * .75, r * .75, r * 1.0, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * .7, r * .45, r * .28, r * .55, -.7, 0, TAU); ctx.fill();
    ctx.strokeStyle = shade(skin, -.2); ctx.lineWidth = r * .08;
    for (const dx of [-.3, 0, .3]) { ctx.beginPath(); ctx.moveTo(dx * r, r * 1.2); ctx.lineTo(dx * r * 1.1, r * 1.65); ctx.stroke(); }
  }
  ctx.restore();
}
// arm: shoulder (sx,sy), angles a (upper, 0=down, +=toward +x), e (elbow bend added)
function armPts(sx, sy, a, e, UA, FA) {
  const ex = sx + Math.sin(a) * UA, ey = sy + Math.cos(a) * UA;
  const b = a + e; const wx = ex + Math.sin(b) * FA, wy = ey + Math.cos(b) * FA;
  return { ex, ey, wx, wy, b };
}
function drawArm(ctx, sx, sy, arm, UA, FA, wU, wF, sleeveU, sleeveF, skin, cuff, handR) {
  const P = armPts(sx, sy, arm.a, arm.e, UA, FA);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = sleeveF; ctx.lineWidth = wF; ctx.beginPath(); ctx.moveTo(P.ex, P.ey); ctx.lineTo(P.wx - Math.sin(P.b) * handR * .3, P.wy - Math.cos(P.b) * handR * .3); ctx.stroke();
  ctx.strokeStyle = sleeveU; ctx.lineWidth = wU; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(P.ex, P.ey); ctx.stroke();
  // facet shading on sleeve
  ctx.strokeStyle = 'rgba(0,0,30,.12)'; ctx.lineWidth = wU * .35; ctx.beginPath(); ctx.moveTo(sx + wU * .2, sy); ctx.lineTo(P.ex + wU * .15, P.ey); ctx.stroke();
  if (cuff) { ctx.strokeStyle = cuff; ctx.lineWidth = wF * 1.05; const cx = P.wx - Math.sin(P.b) * handR * .55, cy = P.wy - Math.cos(P.b) * handR * .55; ctx.beginPath(); ctx.moveTo(cx - Math.sin(P.b) * 3, cy - Math.cos(P.b) * 3); ctx.lineTo(cx, cy); ctx.stroke(); }
  drawHand(ctx, P.wx, P.wy, -P.b, handR, arm.hand || 'open', skin);
  return P;
}

// ---------- props ---------------------------------------------------------------
function propFlashlight(ctx, x, y, ang, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = '#2f3a4a'; ctx.beginPath(); ctx.roundRect(-s * .6, -s * .22, s * 1.7, s * .44, s * .1); ctx.fill();
  ctx.fillStyle = '#c9a44a'; ctx.beginPath(); ctx.roundRect(s * .95, -s * .34, s * .45, s * .68, s * .08); ctx.fill();
  ctx.fillStyle = on ? '#fffbe0' : '#9aa6b0'; ctx.beginPath(); ctx.ellipse(s * 1.4, 0, s * .07, s * .3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-s * .5, -s * .18, s * 1.4, s * .1);
  ctx.restore();
}
function propNotebook(ctx, x, y, ang, s, page) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = '#7a2f3c'; ctx.fillRect(-s * 1.05, -s * .72, s * 2.1, s * 1.44);
  ctx.fillStyle = '#f7efdc'; ctx.fillRect(-s, -s * .66, s * 2, s * 1.32);
  ctx.strokeStyle = 'rgba(120,100,80,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -s * .66); ctx.lineTo(0, s * .66); ctx.stroke();
  if (page) page(ctx, s);
  ctx.restore();
}

// ---------- hair --------------------------------------------------------------------
function curlMass(ctx, pts, r, col, hi) {
  ctx.fillStyle = col; for (const [x, y, k] of pts) { ctx.beginPath(); ctx.arc(x, y, r * (k || 1), 0, TAU); ctx.fill(); }
  if (hi) { ctx.strokeStyle = hi; ctx.lineWidth = r * .18; ctx.lineCap = 'round'; for (const [x, y, k] of pts) { ctx.beginPath(); ctx.arc(x, y, r * (k || 1) * .55, -2.4, -.9); ctx.stroke(); } }
}

// ============================================================================
//  PERSON
// ============================================================================
function defaultArm(side) { return { a: side * .12, e: side * -.08, hand: 'open' }; }
function drawPerson(ctx, key, S) {
  const C = CAST[key]; const t = S.t || 0;
  const s = S.s || 1;
  ctx.save(); ctx.translate(S.x, S.y); ctx.scale(s * (S.flip || 1), s * (S.sq || 1));
  // --- skeleton
  const breath = Math.sin(t * TAU / 3.6 + (S.seed || 0)) * 2.2;
  const hipY = -C.leg; const shY = hipY - C.torso - breath * .5 + (S.crouch || 0);
  const lean = S.lean || 0;
  const bodyTop = (y) => [Math.sin(lean) * (hipY - y) * -1, y];
  const [nx] = bodyTop(shY);
  const headTilt = (S.tilt || 0) + (S.nod || 0) * .06;
  const hcx = nx + Math.sin(lean + headTilt) * -C.neck * .4 + (S.headDX || 0), hcy = shY - C.neck * .7 - C.headH * .46 + (S.nod || 0) * 3 + (S.headDY || 0);
  const hw = C.headW / 2, hh = C.headH / 2;
  const turn = S.turn || 0;
  const skin = S.skinTint ? mixc(C.skin, S.skinTint[0], S.skinTint[1]) : C.skin;
  const CC = Object.assign({}, C, { skin });
  const shL = [nx - C.sh / 2 * .86, shY + 12], shR = [nx + C.sh / 2 * .86, shY + 12];
  const UA = C.torso * .6, FA = C.torso * .56, armW = C.sh * .19, handR = C.sh * .092;
  const armL = S.armL || defaultArm(-1), armR = S.armR || defaultArm(1);

  // --- back hair (long)
  if (key === 'mama' || key === 'sister') {
    ctx.save(); ctx.translate(hcx, hcy); ctx.rotate(headTilt);
    const L = key === 'mama' ? C.headH * 1.55 : C.headH * 1.25; const sway = Math.sin(t * 1.3) * 4;
    ctx.fillStyle = C.hair;
    blob(ctx, [[-hw * 1.08, -hh * .4], [-hw * 1.25, hh * .6], [-hw * 1.35 + sway, L * .75], [-hw * .9 + sway, L], [0, L * .92], [hw * .9 + sway, L], [hw * 1.35 + sway, L * .75], [hw * 1.25, hh * .6], [hw * 1.08, -hh * .4], [0, -hh * 1.1]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,150,.35)'; ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * hw * .3, hh * .2); ctx.bezierCurveTo(i * hw * .45 + 10, L * .4, i * hw * .3 - 10, L * .6, i * hw * .4 + sway, L * .9); ctx.stroke(); }
    ctx.restore();
  }
  // --- arms behind body
  if (armL.behind) drawPersonArm(ctx, key, CC, shL, armL, UA, FA, armW, handR, -1, S);
  if (armR.behind) drawPersonArm(ctx, key, CC, shR, armR, UA, FA, armW, handR, 1, S);

  // --- legs
  const legW = C.hip * .36, stepL = S.stepL || 0, stepR = S.stepR || 0;
  const drawLeg = (lx, st, col, shoe) => {
    ctx.strokeStyle = col; ctx.lineWidth = legW; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(lx, hipY + 10); ctx.lineTo(lx + st, -14 - Math.max(0, st) * .1); ctx.stroke();
    ctx.fillStyle = shoe; ctx.beginPath(); ctx.ellipse(lx + st + legW * .25, -10, legW * .72, legW * .36, 0, 0, TAU); ctx.fill();
  };
  if (C.kind === 'man' || C.kind === 'boy') {
    drawLeg(-C.hip * .22, stepL, C.pants, C.shoe); drawLeg(C.hip * .22, stepR, C.pants, C.shoe);
    ctx.strokeStyle = 'rgba(0,0,20,.18)'; ctx.lineWidth = legW * .3; ctx.beginPath(); ctx.moveTo(C.hip * .3, hipY + 14); ctx.lineTo(C.hip * .3 + stepR, -20); ctx.stroke();
  }
  // --- torso / outfit
  const tx0 = nx, top = shY, hy = hipY;
  ctx.save();
  if (key === 'papa') {
    // shirt
    poly(ctx, [[tx0 - C.sh * .3, top], [tx0 + C.sh * .3, top], [C.hip * .4, hy + 20], [-C.hip * .4, hy + 20]]); fillTex(ctx, C.shirt, 0, .6);
    // jacket halves (open)
    const jl = [[tx0 - C.sh / 2, top + 8], [tx0 - C.sh * .12, top - 2], [tx0 - C.sh * .04, top + C.torso * .45], [-C.hip * .12, hy + 40], [-C.hip * .58, hy + 44], [tx0 - C.sh * .52, top + 40]];
    const jr = jl.map(([x, y]) => [2 * tx0 - x + (x - tx0) * 0 + (tx0 - tx0), y]).map(([x, y], i) => [tx0 + (tx0 - jl[i][0]), y]);
    blob(ctx, jl, true, .6); fillTex(ctx, C.jacket, 1, 1);
    blob(ctx, jr, true, .6); fillTex(ctx, C.jacket2, 2, 1);
    // lapels
    ctx.fillStyle = shade(C.jacket, -.2); poly(ctx, [[tx0 - C.sh * .12, top - 2], [tx0 - C.sh * .22, top + 30], [tx0 - C.sh * .05, top + C.torso * .42]]); ctx.fill();
    ctx.fillStyle = shade(C.jacket2, -.2); poly(ctx, [[tx0 + C.sh * .12, top - 2], [tx0 + C.sh * .22, top + 30], [tx0 + C.sh * .05, top + C.torso * .42]]); ctx.fill();
    ctx.fillStyle = '#e8c46a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(tx0 + C.sh * .08, top + C.torso * (.5 + i * .14), 3.5, 0, TAU); ctx.fill(); }
    // pocket square
    ctx.fillStyle = PAL.coral; poly(ctx, [[tx0 - C.sh * .36, top + 52], [tx0 - C.sh * .26, top + 44], [tx0 - C.sh * .22, top + 54]]); ctx.fill();
  } else if (key === 'mama') {
    // skirt (to floor)
    poly(ctx, [[-C.hip * .5, hy - 10], [C.hip * .5, hy - 10], [C.hip * .78, -6], [-C.hip * .78, -6]]); fillTex(ctx, C.skirt, 1, 1);
    ctx.fillStyle = PAL.gold; poly(ctx, [[-C.hip * .78, -6], [C.hip * .78, -6], [C.hip * .76, -26], [-C.hip * .76, -26]]); ctx.fill();
    ctx.save(); poly(ctx, [[-C.hip * .76, -26], [C.hip * .76, -26], [C.hip * .74, -44], [-C.hip * .74, -44]]); fillPattern(ctx, 'zigzag', [C.skirt, PAL.gold]); ctx.restore();
    ctx.fillStyle = '#2a1a16'; ctx.beginPath(); ctx.ellipse(-18 + (S.stepL || 0), -4, 18, 7, 0, 0, TAU); ctx.ellipse(18 + (S.stepR || 0), -4, 18, 7, 0, 0, TAU); ctx.fill();
    // kurta top
    blob(ctx, [[tx0 - C.sh / 2, top + 10], [tx0, top - 4], [tx0 + C.sh / 2, top + 10], [C.hip * .6, hy + 30], [0, hy + 40], [-C.hip * .6, hy + 30]], true, .5);
    ctx.save(); fillPattern(ctx, 'floral', [C.top, '#d36a5a', '#6a9a62'], new DOMMatrix().scale(.8)); texturize(ctx, 0, .5); ctx.restore();
    // neckline
    ctx.fillStyle = shade(skin, -.05); ctx.beginPath(); ctx.moveTo(tx0 - 22, top - 2); ctx.quadraticCurveTo(tx0, top + 34, tx0 + 22, top - 2); ctx.fill();
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx0 - 24, top); ctx.quadraticCurveTo(tx0, top + 38, tx0 + 24, top); ctx.stroke();
    // shawl (dupatta) across body from left shoulder
    const sw = Math.sin(t * 1.1) * 3;
    poly(ctx, [[tx0 - C.sh * .55, top + 6], [tx0 - C.sh * .18, top - 2], [C.hip * .62 + sw, hy + 30], [C.hip * .45 + sw, hy + 70], [C.hip * .12, hy + 50]]);
    ctx.save(); fillPattern(ctx, 'starDiamond', [C.shawl, '#f1d9b0', PAL.gold], new DOMMatrix().scale(.7).rotate(-30)); texturize(ctx, 1, .7); ctx.restore();
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx0 - C.sh * .18, top - 2); ctx.lineTo(C.hip * .62 + sw, hy + 30); ctx.stroke();
    // shawl hanging down behind left side
    poly(ctx, [[tx0 - C.sh * .55, top + 6], [tx0 - C.sh * .62 + sw, hy + 120], [tx0 - C.sh * .35 + sw, hy + 130], [tx0 - C.sh * .3, top + 30]]);
    ctx.save(); fillPattern(ctx, 'starDiamond', [shade(C.shawl, -.15), '#f1d9b0', PAL.gold], new DOMMatrix().scale(.7)); ctx.restore();
  } else if (key === 'big') {
    poly(ctx, [[tx0 - C.sh * .28, top], [tx0 + C.sh * .28, top], [C.hip * .38, hy + 24], [-C.hip * .38, hy + 24]]); fillTex(ctx, C.tee, 0, .5);
    const jl = [[tx0 - C.sh / 2, top + 6], [tx0 - C.sh * .1, top - 2], [tx0 - C.sh * .08, hy + 30], [-C.hip * .58, hy + 34]];
    const jr = jl.map(([x, y]) => [2 * tx0 - x, y]);
    poly(ctx, jl); ctx.save(); fillPattern(ctx, 'zigzag', [C.jacket, '#dfe6f2'], new DOMMatrix().scale(.9)); texturize(ctx, 1, .7); ctx.restore();
    poly(ctx, jr); ctx.save(); fillPattern(ctx, 'zigzag', [shade(C.jacket, -.08), '#dfe6f2'], new DOMMatrix().scale(.9)); texturize(ctx, 2, .7); ctx.restore();
    ctx.fillStyle = C.jacket; poly(ctx, [[tx0 - C.sh * .5, hy + 18], [tx0 - C.sh * .1, hy + 20], [tx0 - C.sh * .1, hy + 34], [tx0 - C.sh * .5, hy + 34]]); ctx.fill();
    ctx.fillStyle = C.jacket; poly(ctx, [[tx0 + C.sh * .5, hy + 18], [tx0 + C.sh * .1, hy + 20], [tx0 + C.sh * .1, hy + 34], [tx0 + C.sh * .5, hy + 34]]); ctx.fill();
  } else if (key === 'little') {
    blob(ctx, [[tx0 - C.sh / 2, top + 8], [tx0, top - 4], [tx0 + C.sh / 2, top + 8], [C.hip * .6, hy + 30], [0, hy + 34], [-C.hip * .6, hy + 30]], true, .5);
    ctx.save(); fillPattern(ctx, 'knit', [C.sweater, shade(C.sweater, -.1)]); texturize(ctx, 0, .7); ctx.clip();
    ctx.beginPath(); ctx.rect(-200, top + C.torso * .32, 400, 26); fillPattern(ctx, 'zigzag', ['#8a3b2e', '#f4e6c4'], new DOMMatrix().scale(.75));
    ctx.fillStyle = shade(C.sweater, -.18); ctx.fillRect(-200, hy + 18, 400, 20);
    ctx.restore();
    ctx.fillStyle = '#f4e6c4'; ctx.beginPath(); ctx.moveTo(tx0 - 18, top); ctx.lineTo(tx0, top + 18); ctx.lineTo(tx0 + 18, top); ctx.fill();
  } else if (key === 'sister') {
    // dress to ankles
    blob(ctx, [[tx0 - C.sh * .46, top + 8], [tx0, top - 4], [tx0 + C.sh * .46, top + 8], [C.hip * .5, hy], [C.hip * .95, -16], [0, -12], [-C.hip * .95, -16], [-C.hip * .5, hy]], true, .45);
    ctx.save(); fillPattern(ctx, 'floral', [C.dress, '#cf4b4b', '#4f8f5a'], new DOMMatrix().scale(.62)); texturize(ctx, 0, .45); ctx.restore();
    ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.roundRect(-C.hip * .5, hy - 6, C.hip, 14, 5); ctx.fill();
    ctx.fillStyle = '#2a1a16'; ctx.beginPath(); ctx.ellipse(-14, -6, 14, 7, 0, 0, TAU); ctx.ellipse(14, -6, 14, 7, 0, 0, TAU); ctx.fill();
  } else if (key === 'galileo') {
    blob(ctx, [[tx0 - C.sh / 2, top + 10], [tx0, top - 6], [tx0 + C.sh / 2, top + 10], [C.hip * .62, hy], [C.hip * .9, -8], [-C.hip * .9, -8], [-C.hip * .62, hy]], true, .4);
    fillTex(ctx, C.robe, 1, 1.4);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(120,90,160,.35)'; poly(ctx, [[-60, top], [40, top], [-30, -10], [-160, -10]]); ctx.fill();
    ctx.fillStyle = 'rgba(230,180,90,.25)'; poly(ctx, [[20, top + 40], [120, hy], [60, -8]]); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#f1e7d2'; ctx.beginPath(); ctx.moveTo(tx0 - 30, top); ctx.quadraticCurveTo(tx0, top + 26, tx0 + 30, top); ctx.lineTo(tx0 + 36, top - 6); ctx.quadraticCurveTo(tx0, top + 14, tx0 - 36, top - 6); ctx.fill();
  }
  ctx.restore();

  // --- neck
  ctx.fillStyle = shade(skin, -.12); ctx.beginPath(); ctx.roundRect(nx - hw * .32 + Math.sin(headTilt) * 6, shY - C.neck * 1.2, hw * .64, C.neck * 1.5, 6); ctx.fill();

  // --- HEAD
  ctx.save(); ctx.translate(hcx, hcy); ctx.rotate(headTilt);
  const sq = S.headSq || 1; ctx.scale(1 / Math.sqrt(sq), sq);
  const M = S.mouth || VIS.X; const jaw = M.h * hh * .12;
  const fx = turn * hw * .3;
  // ears
  ctx.fillStyle = shade(skin, -.06);
  const earY = hh * .12;
  if (turn < .55) { ctx.beginPath(); ctx.ellipse(-hw * .98 - turn * hw * .12, earY, hw * .16, hh * .2, 0, 0, TAU); ctx.fill(); }
  if (turn > -.55) { ctx.beginPath(); ctx.ellipse(hw * .98 - turn * hw * .12, earY, hw * .16, hh * .2, 0, 0, TAU); ctx.fill(); }
  // face shape
  const fl = 1 - Math.max(0, -turn) * .12, fr = 1 - Math.max(0, turn) * .12;
  const cx = turn * hw * .14;
  blob(ctx, [[0, -hh], [hw * .86 * fr, -hh * .78], [hw * fr, -hh * .08], [hw * .9 * fr, hh * .45], [cx + hw * .5, hh * .86 + jaw], [cx, hh + jaw], [cx - hw * .5, hh * .86 + jaw], [-hw * .9 * fl, hh * .45], [-hw * fl, -hh * .08], [-hw * .86 * fl, -hh * .78]]);
  ctx.fillStyle = skin; ctx.fill(); texturize(ctx, 0, .35, .6);
  // soft shading on the side away from light
  ctx.save(); ctx.clip(); const lightSide = S.lightSide || -1;
  const g = ctx.createLinearGradient(-hw * lightSide, 0, hw * lightSide, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,10,40,.22)');
  ctx.fillStyle = g; ctx.fillRect(-hw * 1.2, -hh * 1.2, hw * 2.4, hh * 2.5);
  if (S.rim) { const gr = ctx.createLinearGradient(hw * S.rim[0], 0, hw * S.rim[0] * .55, 0); gr.addColorStop(0, rgba(S.rim[1], .5)); gr.addColorStop(1, rgba(S.rim[1], 0)); ctx.fillStyle = gr; ctx.fillRect(-hw * 1.2, -hh * 1.2, hw * 2.4, hh * 2.5); }
  ctx.restore();
  // beard (behind mouth)
  if (C.beard) {
    const bc = C.hair; ctx.fillStyle = bc;
    const bl = key === 'galileo' ? hh * 1.0 : hh * .42;
    blob(ctx, [[-hw * .98 * fl, -hh * .05], [-hw * .92 * fl, hh * .45], [cx - hw * .55, hh * .9 + jaw], [cx, hh + bl + jaw], [cx + hw * .55, hh * .9 + jaw], [hw * .92 * fr, hh * .45], [hw * .98 * fr, -hh * .05], [hw * .7 * fr, hh * .25], [cx + hw * .3, hh * .72], [cx - hw * .3, hh * .72], [-hw * .7 * fl, hh * .25]], true, .8);
    ctx.fill(); texturize(ctx, 1, .5);
    if (key === 'galileo') { ctx.strokeStyle = 'rgba(150,140,130,.6)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 10, hh * .8); ctx.quadraticCurveTo(cx + i * 12, hh * 1.3, cx + i * 7, hh + bl * .9); ctx.stroke(); } }
  }
  // blush
  ctx.fillStyle = 'rgba(232,96,96,.22)';
  ctx.beginPath(); ctx.ellipse(fx - hw * .52, hh * .36, hw * .17, hh * .09, 0, 0, TAU); ctx.ellipse(fx + hw * .52, hh * .36, hw * .17, hh * .09, 0, 0, TAU); ctx.fill();
  // eyes
  const es = C.eye, ew = hw * .2 * es, eh = hw * (C.kind === 'man' || C.kind === 'woman' || C.kind === 'sage' ? .16 : .175) * es, ey = hh * .06;
  const lk = S.look || [0, 0], bl = S.blink || 0;
  const lash = C.kind === 'woman' || C.kind === 'girl';
  const eL = fx - hw * .42 * (1 - turn * .18), eR = fx + hw * .42 * (1 + turn * .18);
  const sL = 1 - Math.max(0, turn) * .22, sR = 1 - Math.max(0, -turn) * .22;
  ctx.save(); ctx.translate(eL, ey); ctx.scale(sL, 1); drawEye(ctx, 0, 0, ew, eh, lk[0], lk[1], bl, CC, lash, 1, -1); ctx.restore();
  ctx.save(); ctx.translate(eR, ey); ctx.scale(sR, 1); drawEye(ctx, 0, 0, ew, eh, lk[0], lk[1], bl, CC, lash); ctx.restore();
  // glasses
  if (C.glasses) {
    ctx.strokeStyle = '#2b1f1a'; ctx.lineWidth = 4.5; const gr = ew * 1.45;
    ctx.beginPath(); ctx.ellipse(eL, ey, gr * sL, gr, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(eR, ey, gr * sR, gr, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(eL + gr * sL, ey - 3); ctx.quadraticCurveTo(fx, ey - 10, eR - gr * sR, ey - 3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(eL, ey, gr * .72, -2.6, -1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(eR, ey, gr * .72, -2.6, -1.9); ctx.stroke();
  }
  // nose
  const nsx = fx + turn * hw * .16, nsy = hh * .36, sg = turn >= 0 ? 1 : -1;
  ctx.fillStyle = shade(skin, -.2);
  poly(ctx, [[nsx - sg * 2, nsy - hh * .22], [nsx + sg * hw * .12, nsy + hh * .02], [nsx - sg * hw * .04, nsy + hh * .05]]); ctx.fill();
  ctx.fillStyle = shade(skin, -.35); ctx.beginPath(); ctx.ellipse(nsx + sg * hw * .02, nsy + hh * .03, hw * .05, hh * .022, 0, 0, TAU); ctx.fill();
  // mustache
  const mx = fx + turn * hw * .1, my = hh * .58 + (S.mouthDY || 0);
  if (C.beard) {
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.moveTo(mx - hw * .36, my + 2); ctx.quadraticCurveTo(mx - hw * .2, my - hh * .2, mx, my - hh * .1); ctx.quadraticCurveTo(mx + hw * .2, my - hh * .2, mx + hw * .36, my + 2); ctx.quadraticCurveTo(mx, my - hh * .02, mx - hw * .36, my + 2); ctx.fill();
  }
  // mouth
  if (C.beard) { ctx.fillStyle = shade(skin, -.1); ctx.beginPath(); ctx.ellipse(mx, my + hh * .1 + jaw * .5, hw * .3, hh * .13 + jaw * .4, 0, 0, TAU); ctx.fill(); }
  drawMouth(ctx, mx, my + (C.beard ? hh * .06 : 0), hw * .6 * (C.kind === 'girl' ? .92 : 1), M, S.smile ?? .4, CC);
  // front hair & accessories
  drawHairFront(ctx, key, C, hw, hh, turn, t, S);
  // brows
  const adult = C.kind === 'man' || C.kind === 'woman' || C.kind === 'sage'; const br = (S.brow || 0), by = ey - eh * (adult ? 2.15 : 1.78) - br * hh * .07;
  ctx.strokeStyle = C.kind === 'sage' ? '#cfc7bc' : adult ? C.hair : shade(C.hair, .12); ctx.lineCap = 'round'; ctx.lineWidth = hw * (C.kind === 'man' || C.kind === 'sage' ? .1 : .06);
  const worry = S.worry || 0;
  ctx.beginPath(); ctx.moveTo(eL - ew * .95, by + eh * .25); ctx.quadraticCurveTo(eL, by - eh * .55, eL + ew * .85, by + eh * .05 - worry * eh * .7 - br * eh * .3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(eR - ew * .85, by + eh * .05 - worry * eh * .7 - br * eh * .3); ctx.quadraticCurveTo(eR, by - eh * .55, eR + ew * .95, by + eh * .25); ctx.stroke();
  ctx.restore(); // head

  // --- arms in front
  if (!armL.behind) drawPersonArm(ctx, key, CC, shL, armL, UA, FA, armW, handR, -1, S);
  if (!armR.behind) drawPersonArm(ctx, key, CC, shR, armR, UA, FA, armW, handR, 1, S);
  ctx.restore();
}
function drawPersonArm(ctx, key, C, sh, arm, UA, FA, armW, handR, side, S) {
  let su, sf, cuff = null;
  switch (key) {
    case 'papa': su = C.jacket; sf = side < 0 ? C.jacket : C.jacket2; cuff = C.shirt; break;
    case 'mama': su = C.top; sf = C.skin; cuff = PAL.gold; break;
    case 'big': su = C.jacket; sf = C.jacket; cuff = '#dfe6f2'; break;
    case 'little': su = C.sweater; sf = C.sweater; cuff = shade(C.sweater, -.18); break;
    case 'sister': su = C.dress; sf = C.skin; break;
    case 'galileo': su = C.robe; sf = C.robe; cuff = '#f1e7d2'; break;
  }
  const P = drawArm(ctx, sh[0], sh[1], arm, UA, FA, armW, armW * .82, su, sf, C.skin, cuff, handR);
  if (arm.prop) arm.prop(ctx, P, handR, S);
  if (key === 'mama' && side > 0) { ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; const bx = P.wx - Math.sin(P.b) * handR * .8, by = P.wy - Math.cos(P.b) * handR * .8; ctx.beginPath(); ctx.ellipse(bx, by, armW * .5, 5, -P.b, 0, TAU); ctx.stroke(); }
  return P;
}

function drawHairFront(ctx, key, C, hw, hh, turn, t, S) {
  const h = C.hair, hi = 'rgba(110,120,170,.35)';
  const fx = turn * hw * .2;
  if (key === 'papa') {
    ctx.fillStyle = h;
    blob(ctx, [[-hw * 1.02, -hh * .05], [-hw * 1.06, -hh * .6], [-hw * .6, -hh * 1.12], [fx, -hh * 1.2], [hw * .6, -hh * 1.12], [hw * 1.06, -hh * .6], [hw * 1.02, -hh * .05], [hw * .9, -hh * .45], [fx + hw * .45, -hh * .62], [fx, -hh * .72], [fx - hw * .35, -hh * .58], [-hw * .9, -hh * .45]], true, .9);
    ctx.fill(); texturize(ctx, 2, .5);
    ctx.strokeStyle = hi; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(fx - hw * .6 + i * hw * .38, -hh * .85, hw * .2, 3.6, 5.6); ctx.stroke(); }
  } else if (key === 'mama') {
    ctx.fillStyle = h;
    // centre part curtains
    blob(ctx, [[fx, -hh * 1.06], [-hw * .7, -hh * .95], [-hw * 1.08, -hh * .35], [-hw * 1.12, hh * .5], [-hw * .9, hh * .3], [-hw * .82, -hh * .3], [-hw * .4, -hh * .7], [fx - 2, -hh * .78]], true, .8); ctx.fill();
    blob(ctx, [[fx, -hh * 1.06], [hw * .7, -hh * .95], [hw * 1.08, -hh * .35], [hw * 1.12, hh * .5], [hw * .9, hh * .3], [hw * .82, -hh * .3], [hw * .4, -hh * .7], [fx + 2, -hh * .78]], true, .8); ctx.fill();
    ctx.strokeStyle = hi; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx - 6, -hh * .95); ctx.quadraticCurveTo(-hw * .8, -hh * .7, -hw, hh * .2); ctx.moveTo(fx + 6, -hh * .95); ctx.quadraticCurveTo(hw * .8, -hh * .7, hw, hh * .2); ctx.stroke();
    // bindi
    ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.arc(fx + turn * hw * .08, -hh * .2, hw * .055, 0, TAU); ctx.fill();
    // jhumka earrings with pendulum swing
    const sw = Math.sin(t * 3.1) * .18 + (S.nod || 0) * .2;
    for (const sd of [-1, 1]) { if ((sd < 0 && turn > .55) || (sd > 0 && turn < -.55)) continue;
      const ex = sd * hw * .98 - turn * hw * .12, ey = hh * .3;
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(sw); ctx.fillStyle = PAL.gold;
      ctx.beginPath(); ctx.arc(0, 6, 5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, 26); ctx.quadraticCurveTo(0, 6, 10, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(0, 30, 3, 0, TAU); ctx.fill(); ctx.restore(); }
  } else if (key === 'big' || key === 'little') {
    const r = key === 'big' ? hw * .26 : hw * .25;
    const pts = [];
    const rr = RNG(key === 'big' ? 4 : 9);
    for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI; pts.push([Math.cos(a) * hw * .92 + fx * .5 + (rr() - .5) * 8, Math.sin(a) * hh * .95 - hh * .12 + (rr() - .5) * 8, .9 + rr() * .35]); }
    for (let i = 0; i < 6; i++) pts.push([(i / 5 - .5) * hw * 1.3 + fx, -hh * .78 + (rr() - .5) * 10, 1 + rr() * .3]);
    curlMass(ctx, pts, r, h, hi);
    ctx.fillStyle = h; ctx.beginPath(); ctx.ellipse(-hw * .95, -hh * .1, hw * .14, hh * .25, 0, 0, TAU); ctx.ellipse(hw * .95, -hh * .1, hw * .14, hh * .25, 0, 0, TAU); ctx.fill();
  } else if (key === 'sister') {
    ctx.fillStyle = h;
    blob(ctx, [[-hw * 1.05, hh * .1], [-hw * 1.08, -hh * .6], [-hw * .5, -hh * 1.12], [fx + hw * .2, -hh * 1.14], [hw * .8, -hh * .9], [hw * 1.08, -hh * .4], [hw * 1.05, hh * .2], [hw * .85, -hh * .3], [fx + hw * .5, -hh * .55], [fx - hw * .1, -hh * .5], [-hw * .7, -hh * .3], [-hw * .9, hh * .1]], true, .9);
    ctx.fill();
    ctx.strokeStyle = hi; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-hw * .6, -hh * .9); ctx.quadraticCurveTo(fx, -hh * .8, hw * .6, -hh * .75); ctx.stroke();
    // braid over the right shoulder
    const bs = Math.sin(t * 2) * 3;
    for (let i = 0; i < 8; i++) { const bx = hw * (1.02 - i * .03) + bs * i / 7, byy = hh * .3 + i * hh * .19, k = 1 - i * .06;
      ctx.fillStyle = h; ctx.beginPath(); ctx.ellipse(bx - hw * .06 * k, byy, hw * .15 * k, hh * .12, .55, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2c232c'; ctx.beginPath(); ctx.ellipse(bx + hw * .06 * k, byy + hh * .09, hw * .15 * k, hh * .12, -.55, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(120,130,180,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx - hw * .06 * k, byy, hw * .09 * k, hh * .06, .55, 3.4, 5.2); ctx.stroke(); }
    ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.ellipse(hw * .8 + bs, hh * .3 + 8 * hh * .19, 9, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = h; poly(ctx, [[hw * .76 + bs, hh * .3 + 8 * hh * .19 + 3], [hw * .9 + bs, hh * .3 + 8 * hh * .19 + 3], [hw * .83 + bs, hh * .3 + 8.9 * hh * .19]]); ctx.fill();
    // white flower (frangipani) above left ear
    ctx.save(); ctx.translate(-hw * .78, -hh * .62); ctx.rotate(t * .2);
    for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(hw * .12, 0, hw * .14, hw * .07, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = PAL.mustard; ctx.beginPath(); ctx.arc(0, 0, hw * .06, 0, TAU); ctx.fill(); ctx.restore();
  } else if (key === 'galileo') {
    ctx.fillStyle = '#d9d4cc'; ctx.beginPath(); ctx.ellipse(-hw * .95, hh * .05, hw * .2, hh * .35, 0, 0, TAU); ctx.ellipse(hw * .95, hh * .05, hw * .2, hh * .35, 0, 0, TAU); ctx.fill();
    // scholar's cap
    ctx.fillStyle = '#1e1a2e'; blob(ctx, [[-hw * 1.02, -hh * .45], [-hw * .8, -hh * 1.1], [0, -hh * 1.22], [hw * .8, -hh * 1.1], [hw * 1.02, -hh * .45], [0, -hh * .6]], true, .8); ctx.fill(); texturize(ctx, 1, .6);
    ctx.fillStyle = PAL.mustard; ctx.fillRect(-hw * 1.0, -hh * .58, hw * 2, hh * .08);
  }
}

// ============================================================================
//  ANIMALS
// ============================================================================
// golden puppy, sitting. S: {x,y,s,t,tilt,tongue,wag,blink,look,ears(impulse time),jump}
function drawPuppy(ctx, S) {
  const t = S.t, s = S.s || 1;
  ctx.save(); ctx.translate(S.x, S.y - (S.jump || 0)); ctx.scale(s * (S.flip || 1), s);
  const gold = '#d99a3e', gold2 = '#e9b965', cream = '#f3dcaa', dark = '#a8672a';
  // tail (wag)
  const wag = Math.sin(t * (S.wagF || 9)) * (S.wag ?? .6);
  ctx.save(); ctx.translate(58, -30); ctx.rotate(-1.0 + wag);
  ctx.fillStyle = gold2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -40, 14, -78); ctx.quadraticCurveTo(0, -40, -10, -6); ctx.fill(); ctx.restore();
  // body
  blob(ctx, [[-50, -10], [-56, -70], [-20, -120], [30, -118], [62, -60], [66, -8], [0, 0]], true, .9); fillTex(ctx, gold, 1, 1);
  ctx.fillStyle = cream; blob(ctx, [[-22, -20], [-26, -90], [0, -110], [20, -90], [18, -20]], true); ctx.fill();
  // legs/paws
  ctx.fillStyle = gold2; ctx.beginPath(); ctx.roundRect(-34, -60, 22, 60, 10); ctx.roundRect(10, -60, 22, 60, 10); ctx.fill();
  ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(-23, -4, 15, 8, 0, 0, TAU); ctx.ellipse(21, -4, 15, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(50, -6, 22, 10, 0, 0, TAU); ctx.fill();
  // collar
  ctx.strokeStyle = PAL.red; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-34, -112); ctx.quadraticCurveTo(0, -96, 36, -112); ctx.stroke();
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(2, -98, 7, 0, TAU); ctx.fill();
  // head
  ctx.save(); ctx.translate(0, -150); ctx.rotate((S.tilt || 0) + Math.sin(t * 1.7) * .04);
  const earK = (S.earImp != null ? springImp(t, S.earImp, 3, 4) : 0) + Math.sin(t * 2.1) * .05;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 48, -24); ctx.rotate(sd * (.25 + earK * .6));
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-14 * sd, 0); ctx.quadraticCurveTo(sd * 22, 10, sd * 14, 66); ctx.quadraticCurveTo(0, 74, -8 * sd, 50); ctx.closePath(); ctx.fill(); ctx.restore(); }
  blob(ctx, [[-52, -10], [-44, -52], [0, -64], [44, -52], [52, -10], [40, 30], [0, 42], [-40, 30]], true, .9); fillTex(ctx, gold, 2, 1);
  ctx.fillStyle = cream; ctx.beginPath(); ctx.ellipse(0, 18, 30, 24, 0, 0, TAU); ctx.fill();
  // tongue (panting)
  const pant = (S.tongue ?? 1) * (.6 + .4 * Math.sin(t * 11));
  if (pant > .1) { ctx.fillStyle = '#e0707a'; ctx.beginPath(); ctx.ellipse(4, 40 + pant * 8, 11, 10 + pant * 9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#b84a58'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, 36); ctx.lineTo(4, 48 + pant * 8); ctx.stroke(); }
  ctx.strokeStyle = '#3a2218'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-14, 28); ctx.quadraticCurveTo(0, 38, 0, 26); ctx.quadraticCurveTo(0, 38, 14, 28); ctx.stroke();
  ctx.fillStyle = '#231414'; ctx.beginPath(); ctx.ellipse(0, 12, 11, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-3, 9, 4, 2, 0, 0, TAU); ctx.fill();
  const lk = S.look || [0, 0], bl = S.blink || 0;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 22, -14);
    if (bl > .8) { ctx.strokeStyle = '#231414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -2, 9, .3, Math.PI - .3); ctx.stroke(); }
    else { ctx.fillStyle = '#231414'; ctx.beginPath(); ctx.ellipse(lk[0] * 2, lk[1] * 2, 10, 11 * (1 - bl), 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(lk[0] * 2 - 3, lk[1] * 2 - 4, 3.6, 0, TAU); ctx.fill(); }
    ctx.restore(); }
  ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, -34 - (S.brow || 0) * 6); ctx.lineTo(-16, -38 - (S.brow || 0) * 8); ctx.moveTo(30, -34 - (S.brow || 0) * 6); ctx.lineTo(16, -38 - (S.brow || 0) * 8); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
// fluffy lamb. S: {x,y,s,t,chew(0..1),leaf:bool,earImp,hop,look,blink}
function drawLamb(ctx, S) {
  const t = S.t, s = S.s || 1;
  ctx.save(); ctx.translate(S.x, S.y - (S.hop || 0)); ctx.scale(s * (S.flip || 1), s);
  const wool = '#f7f1e6', woolSh = '#d9cfc0', face = '#3b3340';
  // legs
  ctx.fillStyle = face; for (const lx of [-40, -18, 22, 44]) { ctx.beginPath(); ctx.roundRect(lx - 7, -46 + (S.hop ? Math.sin(lx) * 4 : 0), 14, 46, 6); ctx.fill(); }
  // wool body: cluster of spiral puffs (like the book's clouds)
  const puffs = [[-50, -70, 26], [-24, -86, 30], [8, -90, 30], [38, -82, 28], [58, -62, 24], [40, -46, 26], [8, -44, 28], [-26, -46, 28], [-56, -50, 22], [0, -68, 34]];
  ctx.fillStyle = woolSh; for (const [x, y, r] of puffs) { ctx.beginPath(); ctx.arc(x + 3, y + 4, r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = wool; for (const [x, y, r] of puffs) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(160,150,140,.55)'; ctx.lineWidth = 2.5;
  for (const [x, y, r] of puffs) { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 1.3, rr = r * .55 * (1 - i / 40); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  // tail
  ctx.fillStyle = wool; ctx.beginPath(); ctx.arc(74, -72 + Math.sin(t * 8) * 3, 12, 0, TAU); ctx.fill();
  // head
  ctx.save(); ctx.translate(-70, -96); ctx.rotate((S.tilt || 0) + Math.sin(t * 1.3) * .03);
  const ek = S.earImp != null ? springImp(t, S.earImp, 3.5, 4) : 0;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 24, -14); ctx.rotate(sd * (1.2 - ek * .9)); ctx.fillStyle = face; ctx.beginPath(); ctx.ellipse(0, 18, 8, 20, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e59aa0'; ctx.beginPath(); ctx.ellipse(0, 18, 4, 13, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = face; blob(ctx, [[-26, -20], [0, -30], [26, -20], [22, 20], [0, 38], [-22, 20]], true, .9); ctx.fill();
  ctx.fillStyle = wool; for (const [x, y, r] of [[-14, -30, 13], [2, -36, 14], [17, -29, 12]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  const lk = S.look || [0, 0], bl = S.blink || 0;
  for (const sd of [-1, 1]) { if (bl > .8) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sd * 11, -4, 5, .3, Math.PI - .3); ctx.stroke(); continue; }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sd * 11, -4, 7, 7.5 * (1 - bl), 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(sd * 11 + lk[0] * 2.5, -3 + lk[1] * 2, 4.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 11 + lk[0] * 2.5 - 1.5, -5, 1.6, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#e59aa0'; ctx.beginPath(); ctx.ellipse(0, 20, 7, 5, 0, 0, TAU); ctx.fill();
  const chew = S.chew || 0; const jawO = chew > 0 ? (.5 + .5 * Math.sin(t * 14)) * chew : 0;
  ctx.strokeStyle = '#1a1620'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-7, 28 + jawO * 3); ctx.quadraticCurveTo(0, 32 + jawO * 5, 7, 28 + jawO * 3); ctx.stroke();
  if (S.leaf) { ctx.save(); ctx.translate(6, 31 + jawO * 4); ctx.rotate(.5 + jawO * .2); leaf(ctx, 0, 0, 44 * S.leaf, 14 * S.leaf, 0, '#6fb04f', '#d9efb0'); ctx.restore(); }
  // red collar + bell
  ctx.restore();
  ctx.strokeStyle = PAL.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-84, -70); ctx.quadraticCurveTo(-66, -60, -48, -72); ctx.stroke();
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(-64, -58, 7, 0, TAU); ctx.fill();
  ctx.restore();
}
// owl on a branch. S: {x,y,s,t,turn(rad head rotation), blink, hoot(0..1)}
function drawOwl(ctx, S) {
  const t = S.t, s = S.s || 1;
  ctx.save(); ctx.translate(S.x, S.y); ctx.scale(s, s);
  const b1 = '#7a5a3a', b2 = '#a57e50', cr = '#ecd9b0';
  // body
  blob(ctx, [[-40, 0], [-46, -60], [-30, -100], [30, -100], [46, -60], [40, 0], [0, 10]], true, .9); fillTex(ctx, b1, 1, 1);
  ctx.save(); ctx.clip(); ctx.fillStyle = cr; ctx.beginPath(); ctx.ellipse(0, -30, 28, 46, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = b2; ctx.lineWidth = 3; for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) { const x = c * 11 + (r % 2) * 5, y = -60 + r * 12; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y + 5); ctx.lineTo(x + 4, y); ctx.stroke(); }
  ctx.restore();
  // wings (chevron feathers)
  for (const sd of [-1, 1]) { ctx.fillStyle = '#5e4229'; ctx.beginPath(); ctx.moveTo(sd * 40, -80); ctx.quadraticCurveTo(sd * 60, -30, sd * 30, 6); ctx.quadraticCurveTo(sd * 36, -40, sd * 28, -80); ctx.fill();
    ctx.strokeStyle = cr; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(sd * 34, -66 + k * 16); ctx.lineTo(sd * 44, -60 + k * 16); ctx.stroke(); } }
  // feet
  ctx.fillStyle = PAL.mustard; for (const fx of [-14, 14]) { ctx.beginPath(); ctx.ellipse(fx, 6, 9, 5, 0, 0, TAU); ctx.fill(); }
  // head (swivels)
  ctx.save(); ctx.translate(0, -112); const tr = S.turn || 0; ctx.rotate(Math.sin(tr) * .12);
  const sx = Math.cos(tr);
  ctx.fillStyle = b1; blob(ctx, [[-44, 0], [-42, -30], [-26, -46], [26, -46], [42, -30], [44, 0], [20, 26], [-20, 26]], true, .9); ctx.fill(); texturize(ctx, 2, 1);
  // ear tufts
  ctx.fillStyle = '#5e4229'; poly(ctx, [[-36, -34], [-46, -66], [-20, -42]]); ctx.fill(); poly(ctx, [[36, -34], [46, -66], [20, -42]]); ctx.fill();
  // facial disc
  const off = Math.sin(tr) * 20;
  ctx.fillStyle = cr; ctx.beginPath(); ctx.ellipse(off - 17 * sx, -4, 17 * Math.abs(sx) + 4, 19, 0, 0, TAU); ctx.ellipse(off + 17 * sx, -4, 17 * Math.abs(sx) + 4, 19, 0, 0, TAU); ctx.fill();
  const bl = S.blink || 0;
  for (const sd of [-1, 1]) { const ex = off + sd * 17 * sx;
    ctx.fillStyle = '#f2a23a'; ctx.beginPath(); ctx.ellipse(ex, -4, 11 * Math.abs(sx) + 1, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex, -4, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 2, -7, 2, 0, TAU); ctx.fill();
    if (bl > 0) { ctx.fillStyle = b1; ctx.beginPath(); ctx.rect(ex - 13, -16, 26, 24 * bl); ctx.fill(); } }
  ctx.fillStyle = '#e0b040'; const ho = S.hoot || 0; poly(ctx, [[off - 6, 6], [off + 6, 6], [off, 18 + ho * 4]]); ctx.fill();
  if (ho > .1) { ctx.fillStyle = '#3a1a10'; ctx.beginPath(); ctx.ellipse(off, 14, 3, 3 * ho, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
}
