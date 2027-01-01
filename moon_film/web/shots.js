// ============================================================================
//  shots.js — the film, shot by shot, and the director (transitions/post)
// ============================================================================
const FX = {};
function toScreen(ctx, x, y) { const m = ctx.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))]; }
const FAM = { mama: [410, 1036], papa: [650, 1046], sister: [890, 1036], little: [1120, 1034], big: [1350, 1036] };
const word = (id, i) => TL.lines.find(l => l.id === id).words[i].t;
const wave = (t, a, f = 7) => Math.sin(t * f) * a;
// 2-bone IK in a character's local space: returns {a, e}
function ik(key, side, S, tx, ty, bend = 1, hand = 'hold') {
  const C = CAST[key], s = S.s || 1; const lx = (tx - S.x) / s, ly = (ty - S.y) / s;
  const shY = -C.leg - C.torso + 12, sx = side * C.sh / 2 * .86;
  const UA = C.torso * .6, FA = C.torso * .56; let dx = lx - sx, dy = ly - shY; let d = Math.hypot(dx, dy); d = Math.min(d, UA + FA - 1);
  const th0 = Math.atan2(dx, dy); const al = Math.acos(clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1)); const be = Math.acos(clamp((UA * UA + FA * FA - d * d) / (2 * UA * FA), -1, 1));
  const a = th0 + bend * al; return { a, e: -bend * (Math.PI - be), hand };
}
// ----------------------------------------------------------------- props
const propBallMark = (ctx, P, hr, S) => { const a = -P.b; const [sx, sy, sc] = toScreen(ctx, P.wx + Math.sin(P.b) * hr * .2, P.wy + Math.cos(P.b) * hr * .2 - hr * 2.4); FX.ball = { x: sx, y: sy, r: hr * 2.3 * sc }; };
const propFlash = (ctx, P, hr, S) => { const ang = Math.PI / 2 - P.b; propFlashlight(ctx, P.wx, P.wy, ang, hr * 2.2, S.flashOn);
  const [hx, hy] = toScreen(ctx, P.wx + Math.cos(ang) * hr * 2.2 * 1.42, P.wy + Math.sin(ang) * hr * 2.2 * 1.42); FX.beam = { x: hx, y: hy, ang }; };
const propNote = (page) => (ctx, P, hr) => propNotebook(ctx, P.wx + 6, P.wy - hr * .8, -.1, hr * 3.2, page);
const propPencil = (ctx, P, hr, S) => { ctx.save(); ctx.translate(P.wx, P.wy + hr * .4); ctx.rotate(-P.b + .9); ctx.fillStyle = '#e8c36a'; ctx.fillRect(-3, -hr * 2.6, 6, hr * 2.6); ctx.fillStyle = '#f4d7b0'; poly(ctx, [[-3, 0], [3, 0], [0, hr * .6]]); ctx.fill(); ctx.restore(); };
function phasePage(ctx, s, n) { // little brother's sketch of phases
  for (let i = 0; i < 3; i++) { if (i >= n) break; const px = -s * .62 + i * s * .62, py = -s * .1;
    ctx.strokeStyle = '#3a3a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, s * .2, 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(px, py); moonPath(ctx, s * .2, [.12, .25, .5][i]); ctx.fillStyle = '#e8b84a'; ctx.fill(); ctx.restore(); }
}
function galPage(ctx, s) {
  ctx.strokeStyle = '#3a3a5a'; ctx.lineWidth = 3; ctx.save(); ctx.translate(-s * .5, s * .2); ctx.rotate(-.5); ctx.strokeRect(0, -6, s * .9, 12); ctx.strokeRect(s * .9, -9, s * .25, 18); ctx.restore();
  ctx.fillStyle = '#7a2f3c'; ctx.font = `700 ${s * .34}px Cinzel`; ctx.textAlign = 'center'; ctx.fillText('1610', s * .5, -s * .25);
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(s * .25 + i * s * .25, s * .25); moonPath(ctx, s * (.05 + i * .03), [.45, .3, .12][i]); ctx.fillStyle = '#e8b84a'; ctx.fill(); ctx.restore(); }
}
// ============================================================================
//  SHOTS (t = global film time)
// ============================================================================
function shotOpen(ctx, t) { // 0 - 3.45  hook: crane from crescent moon down to the family
  const C = camK(t, [[0, { x: 1240, y: -420, z: 1.25 }], [1.95, { x: 900, y: 590, z: 1.0 }], [3.45, { x: 840, y: 650, z: 1.3 }]]);
  terraceEnv(ctx, C, t);
  fireflies(ctx, C, t, 14, [0, 820, 1900, 200]);
  familyWide(ctx, C, t, 'open');
  drawLayer(ctx, 'tFG', C);
  applyCam(ctx, C, 1.15);
  const hoot = Math.max(win(t, .02, .1, .28, .36), win(t, .45, .5, .6, .66), win(t, .72, .78, .98, 1.1));
  drawOwl(ctx, { x: 1592, y: -340, s: 1.0, t, turn: K(t, [[0, .9], [.9, .9], [1.3, 0]]), blink: blinkAt(9, t), hoot });
  rst(ctx);
}
function familyWide(ctx, C, t, mode) {
  applyCam(ctx, C, 1);
  const lookMoon = [.45, -.85];
  // lamb munching by the vegetable crate
  drawLamb(ctx, { x: 330, y: 1062, s: .92, t, chew: 1, leaf: 1, look: [-.5, .3], blink: blinkAt(21, t), earImp: mode === 'integrity' ? 34.75 : null });
  P(ctx, 'mama', t, { x: FAM.mama[0], y: FAM.mama[1], s: .92, turn: .3, look: lookMoon, smile: .5, armR: { a: .3, e: -.5, hand: 'open' } });
  const sisterTurn = K(t, [[0, .35], [1.3, .35], [1.6, -.35]]);
  const sArmR = K(t, [[0, { a: .15, e: -.1, hand: 'open' }], [.7, { a: .15, e: -.1, hand: 'open' }], [.95, { a: 2.75, e: .15, hand: 'point' }], [3.2, { a: 2.7, e: .2, hand: 'point' }]], ease.back);
  P(ctx, 'papa', t, { x: FAM.papa[0], y: FAM.papa[1], s: .92, turn: K(t, [[0, .3], [.66, .3], [.9, .45]]), look: t > .7 ? [.6, .35] : lookMoon, smile: .55, armL: { a: -.15, e: .1 } });
  P(ctx, 'sister', t, { x: FAM.sister[0], y: FAM.sister[1], s: .92, turn: sisterTurn, look: t > 1.4 ? [-.7, -.55] : lookMoon, smile: .15, worry: .6, armR: sArmR });
  P(ctx, 'little', t, { x: FAM.little[0], y: FAM.little[1], s: .92, turn: .2, look: lookMoon, smile: .3, armL: { a: -.15, e: 1.45, hand: 'open', prop: propNote(null) } });
  P(ctx, 'big', t, { x: FAM.big[0], y: FAM.big[1], s: .92, turn: .1, look: lookMoon, smile: .3, armR: { a: .25, e: .2 }, armL: { a: -.2, e: -.3 } });
  drawPuppy(ctx, { x: 1570, y: 1048, s: .8, t, look: [.5, -.6], blink: blinkAt(13, t) });
  rst(ctx);
}
function shotPapa1(ctx, t) { // 3.45 - 8.95  Papa kneels to her eye level
  const C = camK(t, [[3.45, { x: 770, y: 700, z: 1.9 }], [8.95, { x: 775, y: 705, z: 2.06 }]]);
  terraceEnv(ctx, C, t);
  applyCam(ctx, C, 1);
  const circ = win(t, 6.1, 6.3, 7.1, 7.35); const ca = t * 7;
  let armR = K(t, [[3.45, { a: .2, e: .2, hand: 'open' }], [3.75, { a: .5, e: 1.6, hand: 'open' }], [5.4, { a: .55, e: 1.5, hand: 'open' }], [5.7, { a: .45, e: 1.8, hand: 'open' }]], ease.back);
  if (circ > 0) armR = { a: .5 + Math.sin(ca) * .16 * circ, e: 1.75 + Math.cos(ca) * .3 * circ, hand: 'point' };
  if (t > 7.95) armR = K(t, [[7.95, { a: .45, e: 1.8, hand: 'point' }], [8.15, { a: .3, e: 2.65, hand: 'point' }]], ease.back);
  P(ctx, 'papa', t, { x: 660, y: 1205, s: .92, turn: .45, look: [.65, .35], smile: .6, lean: .06, armR, armL: { a: -.2, e: .3 } });
  const surprise = ease.io(inv(6.4, 6.8, t));
  P(ctx, 'sister', t, { x: 900, y: 1036, s: .92, turn: -.38, look: [-.65, -.35], smile: lerp(.1, .35, surprise), worry: lerp(.7, 0, surprise), brow: surprise * .8 + (t > 8.1 ? .6 : 0), armR: { a: .1, e: -.1 }, armL: { a: -.25, e: .3 },
    mouth: t > 8.2 ? VIS.F : VIS.X, blinks: [6.5] });
  rst(ctx);
}
function shotBoys(ctx, t) { // 8.95 - 9.9  "Wait... what?!"
  const shake = springImp(t, 9.63, 9, 9) * 10;
  const C = camK(t, [[8.95, { x: 1240, y: 730, z: 1.9 }], [9.62, { x: 1240, y: 730, z: 1.96 }], [9.74, { x: 1240, y: 705, z: 2.25 }]], ease.o);
  C.x += shake; C.y += shake * .5;
  terraceEnv(ctx, C, t);
  applyCam(ctx, C, 1);
  const pop = springStep(t, 9.63, 2.6, 7), ant = win(t, 8.9, 9.05, 9.45, 9.6);
  const sq = 1 - ant * .05 + (t > 9.63 ? springImp(t, 9.63, 3, 6) * .09 : 0);
  P(ctx, 'little', t, { x: 1120, y: 1034, s: .92, turn: -.25, look: [-.3 + pop * .3, -.1], brow: .4 + pop * 1.2, smile: .1, headSq: sq, headDY: springImp(t, 9.63, 3, 6) * -10, blink: 0,
    armL: K(t, [[8.95, { a: -.3, e: -.2 }], [9.63, { a: -.3, e: -.2 }], [9.8, { a: -1.1, e: -1.4, hand: 'open' }]], ease.back), armR: K(t, [[8.95, { a: .3, e: .2 }], [9.63, { a: .3, e: .2 }], [9.8, { a: 1.1, e: 1.4, hand: 'open' }]], ease.back) });
  P(ctx, 'big', t, { x: 1350, y: 1036, s: .92, turn: -.3, look: [-.4 + pop * .4, -.1], brow: .4 + pop * 1.3, smile: .1, headSq: sq, lean: -ant * .04, blink: 0,
    armR: K(t, [[8.95, { a: .25, e: .2 }], [9.63, { a: .25, e: .2 }], [9.8, { a: 2.55, e: 1.95, hand: 'open' }]], ease.back) });
  drawPuppy(ctx, { x: 1570, y: 1048, s: .8, t, tilt: springStep(t, 9.65, 1.5, 6) * .35, earImp: 9.63, brow: pop, look: [-.5, 0], tongue: t > 9.6 ? 0 : 1, blink: blinkAt(13, t) });
  rst(ctx);
}
function shotTitle(ctx, t) { // 9.9 - 11.9
  const C = { x: 960, y: -250 + (t - 9.9) * 20, z: 1.0 };
  terraceSky(ctx, C, t, { moon: { screen: 1, x: 960, y: 430, r: 190, phase: .17, ang: .5, es: .2 + .3 * inv(10.3, 11.3, t), outline: 0 } });
  // golden outline drawing itself around the crescent (foreshadowing)
  const k = ease.io(inv(10.35, 11.3, t));
  if (k > 0) { ctx.save(); ctx.strokeStyle = '#ffd873'; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.arc(960, 430, 202, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke(); ctx.restore(); glow(ctx, 960, 430, 330, '#ffd873', .2 * k); }
  // title letters pop in
  const l1 = 'THE MOON THAT', l2 = 'NEVER CHANGED';
  const drawLine = (str, y, size, t0, wgt) => {
    ctx.font = `${wgt} ${size}px "Cinzel Decorative"`; let wd = 0; for (const ch of str) wd += ch === ' ' ? size * .42 : ctx.measureText(ch).width; let x = 960 - wd / 2;
    for (let i = 0; i < str.length; i++) { const ch = str[i]; const cw = ch === ' ' ? size * .42 : ctx.measureText(ch).width; const e = ease.back(inv(t0 + i * .035, t0 + i * .035 + .3, t));
      if (e > 0) { ctx.save(); ctx.translate(x + cw / 2, y); ctx.scale(e, e); textFx(ctx, ch, 0, 0, size, { font: '"Cinzel Decorative"', weight: wgt, color: '#ffe08a', stroke: '#2a1640', strokeW: size * .12, alpha: clamp(e) }); ctx.restore(); }
      x += cw; }
  };
  drawLine(l1, 780, 66, 10.05, 700); drawLine(l2, 900, 112, 10.3, 900);
  // greek-key frame
  const fk = ease.io(inv(9.95, 10.6, t));
  ctx.save(); ctx.globalAlpha = fk; ctx.beginPath(); ctx.rect(30, 30, 1860, 34); ctx.rect(30, 1016, 1860, 34); fillPattern(ctx, 'greekKey', ['#1b2548', '#d9a94a'], new DOMMatrix().translate(30, 30).scale(.85)); ctx.restore();
}
function shotStudyWide(ctx, t) { // 11.9 - 15.95
  const C = camK(t, [[11.9, { x: 960, y: 545, z: 1.03 }], [15.95, { x: 1010, y: 565, z: 1.13 }]]);
  const click = 13.28, dark = .55 * ease.o(inv(click, click + .25, t));
  studyEnv(ctx, C, t, 1 - dark / .55 * .85);
  applyCam(ctx, C, 1);
  drawPuppy(ctx, { x: 180, y: 955, s: 1.05, t, look: [.8, -.3], blink: blinkAt(13, t), earImp: click });
  const flashOn = t >= click;
  P(ctx, 'big', t, { x: 420, y: 1190, s: 1.3, turn: .35, look: [.5, 0], smile: .5, flashOn, armR: { a: .75, e: .75, hand: 'hold', prop: propFlash }, armL: { a: -.2, e: .2 } });
  const pL = K(t, [[11.9, { a: -.2, e: .1, hand: 'open' }], [12.25, { a: -1.25, e: -.25, hand: 'open' }], [13.9, { a: -1.2, e: -.3, hand: 'open' }], [14.2, { a: -.2, e: .1, hand: 'open' }]], ease.back);
  const pR = K(t, [[14.1, { a: .2, e: -.1, hand: 'open' }], [14.4, { a: 1.2, e: .2, hand: 'open' }]], ease.back);
  P(ctx, 'papa', t, { x: 780, y: 1300, s: 1.3, turn: K(t, [[11.9, -.45], [13.95, -.45], [14.25, .45]]), look: t < 14.1 ? [-.7, .1] : [.7, .2], smile: .6, armL: pL, armR: pR, blinks: [14.15] });
  const lift = ease.back(inv(15.15, 15.6, t));
  P(ctx, 'sister', t, { x: 1170, y: 1110, s: 1.3, turn: -.3, look: t < 14.2 ? [-.6, 0] : [-.5, -.1], smile: .3 + lift * .5, brow: lift * .8,
    armL: { a: lerp(-.9, -2.2, lift), e: lerp(-.9, -.4, lift), hand: 'open', prop: propBallMark }, armR: { a: .2, e: -.2 } });
  P(ctx, 'little', t, { x: 1450, y: 1150, s: 1.3, turn: -.3, look: [-.6, 0], smile: .4, armL: { a: -.15, e: 1.45, hand: 'open', prop: propNote(null) }, armR: { a: .3, e: -1.5, hand: 'hold', prop: propPencil } });
  P(ctx, 'mama', t, { x: 1730, y: 1280, s: 1.3, turn: -.35, look: [-.6, 0], smile: .55, armR: { a: .2, e: -.4 }, armL: { a: -.3, e: -.5 } });
  rst(ctx);
  drawLayer(ctx, 'sTable', C);
  studyDark(ctx, t, dark, flashOn, .5 + .5 * lift);
}
// darkness overlay + flashlight beam + lit ball (the sun lighting the moon)
function studyDark(ctx, t, dark, on, frac, lightAngOverride) {
  if (dark > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(30,38,90,${dark})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (on && FX.beam) {
    const b = FX.beam, tgt = FX.ball || { x: b.x + 600, y: b.y };
    const ang = Math.atan2(tgt.y - b.y, tgt.x - b.x), len = 2600, spread = .2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, len * .6); g.addColorStop(0, 'rgba(255,244,200,.55)'); g.addColorStop(.25, 'rgba(255,236,180,.22)'); g.addColorStop(1, 'rgba(255,230,170,0)');
    ctx.fillStyle = g; poly(ctx, [[b.x, b.y - 8], [b.x + Math.cos(ang - spread) * len, b.y + Math.sin(ang - spread) * len], [b.x + Math.cos(ang + spread) * len, b.y + Math.sin(ang + spread) * len], [b.x, b.y + 8]]); ctx.fill();
    // dust motes (Brownian drift) inside the beam
    const r = RNG(61);
    for (let i = 0; i < 70; i++) { const d = r() * 1100, off = (r() - .5) * 2 * spread * d * .8; const px = b.x + Math.cos(ang) * d - Math.sin(ang) * off + fbm(t * .5 + i) * 20, py = b.y + Math.sin(ang) * d + Math.cos(ang) * off + fbm(t * .4 + i + 40) * 20;
      ctx.fillStyle = `rgba(255,245,210,${.25 + .35 * r()})`; ctx.beginPath(); ctx.arc(px, py, 1 + r() * 2, 0, TAU); ctx.fill(); }
    glow(ctx, b.x, b.y, 60, '#fff6d0', .9);
    ctx.restore();
  }
  if (FX.ball) { const B = FX.ball; const la = lightAngOverride ?? (FX.beam ? Math.atan2(FX.beam.y - B.y, FX.beam.x - B.x) : Math.PI);
    if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, B.x, B.y, B.r * 2.2, '#fff2c8', .25); ctx.restore(); }
    litBall(ctx, B.x, B.y, B.r, la, on ? frac : .0, { dark: on ? '#262b48' : '#e9e2d4' });
    if (!on) { ctx.save(); ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(B.x, B.y, B.r, 0, TAU); ctx.fillStyle = '#efe8dc'; ctx.fill(); ctx.restore(); }
    // painted star on the ball (so we can see it's the same ball)
    star4(ctx, B.x + B.r * .3 * Math.cos(t * 1.2), B.y - B.r * .2, B.r * .22, '#d9a94a', .8, .25);
  }
}
function shotDemo(ctx, t) { // 15.95 - 19.0  crescent / half / full
  const C = camK(t, [[15.95, { x: 1300, y: 700, z: 1.55 }], [19.0, { x: 1250, y: 700, z: 1.62 }]]);
  studyEnv(ctx, C, t, .15);
  applyCam(ctx, C, 1);
  const ph = K(t, [[15.95, .02], [16.35, .02], [16.6, .16], [17.3, .16], [17.55, .5], [18.0, .5], [18.25, 1.0]], ease.o);
  const sx = K(t, [[15.95, 1560], [16.6, 1500], [17.55, 1420], [18.25, 1370], [19, 1360]]);
  P(ctx, 'big', t, { x: 640, y: 1190, s: 1.3, turn: .35, look: [.6, 0], smile: .5, flashOn: true, armR: { a: .8, e: .7, hand: 'hold', prop: propFlash } });
  P(ctx, 'sister', t, { x: sx, y: 1110, s: 1.3, turn: -.3, look: [-.3, -.6], smile: .6, brow: .5, stepL: Math.sin(t * 8) * 8 * (t < 18.3 ? 1 : 0), armL: { a: -2.3, e: -.3, hand: 'open', prop: propBallMark }, armR: { a: .3, e: -.2 } });
  const n = t > word('L05', 2) ? 3 : t > word('L05', 1) ? 2 : t > word('L05', 0) ? 1 : 0;
  P(ctx, 'little', t, { x: 1100, y: 1230, s: 1.45, turn: .25, look: [.6, -.5], smile: .6, brow: .4,
    armL: { a: -.1, e: 1.5, hand: 'open', prop: propNote((c, s) => phasePage(c, s, n)) }, armR: { a: .25, e: -1.75 + Math.sin(t * 14) * .08, hand: 'hold', prop: propPencil } });
  rst(ctx);
  drawLayer(ctx, 'sTable', C);
  studyDark(ctx, t, .55, true, ph, Math.PI + .25);
  // inset: geometry card + phase labels
  phaseCard(ctx, t, ph);
}
function phaseCard(ctx, t, ph) {
  const a = ease.o(inv(15.95, 16.3, t));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(60, 60);
  ctx.fillStyle = 'rgba(244,232,207,.94)'; ctx.beginPath(); ctx.roundRect(0, 0, 520, 300, 22); ctx.fill();
  ctx.beginPath(); ctx.rect(0, 0, 520, 18); fillPattern(ctx, 'greekKey', ['#f4e8cf', '#b8553e'], new DOMMatrix().scale(.45));
  const labels = ['CRESCENT', 'HALF', 'FULL'], fr = [.16, .5, 1];
  labels.forEach((lb, i) => { const tw = word('L05', i); const e = ease.back(inv(tw - .05, tw + .25, t)); if (e <= 0) return;
    const px = 95 + i * 165, py = 140; ctx.save(); ctx.translate(px, py); ctx.scale(e, e);
    litBall(ctx, 0, 0, 56, 0, fr[i], { dark: '#2a2f4a', lit: '#fff6dc' });
    ctx.restore(); textFx(ctx, lb, px, 250, 34, { font: 'Nunito', weight: 900, color: '#7a2f3c', shadow: false, alpha: clamp(e) }); });
  ctx.restore();
}
function shotSisterBall(ctx, t) { // 19.0 - 21.15 "But the ball never changed!"
  const C = camK(t, [[19.0, { x: 1330, y: 700, z: 2.0 }], [21.15, { x: 1330, y: 700, z: 2.12 }]]);
  studyEnv(ctx, C, t, .15);
  applyCam(ctx, C, 1);
  P(ctx, 'sister', t, { x: 1360, y: 1110, s: 1.3, turn: -.1, look: [-.4, -.35], smile: .75, brow: .9, armL: { a: -.55, e: -1.9, hand: 'open', prop: propBallMark }, armR: { a: .5, e: 1.75, hand: 'open' }, blinks: [20.9] });
  rst(ctx);
  FX.beam = { x: -200, y: 300 };
  drawLayer(ctx, 'sTable', C);
  studyDark(ctx, t, .55, true, 1, Math.PI + .6);
}
function shotMama1(ctx, t) { // 21.15 - 25.4  Mama explains: half is always lit
  const C = camK(t, [[21.15, { x: 1350, y: 640, z: 1.5 }], [25.4, { x: 1370, y: 640, z: 1.56 }]]);
  studyEnv(ctx, C, t, .15);
  applyCam(ctx, C, 1);
  const gest = K(t, [[21.2, { a: -.3, e: -.4, hand: 'open' }], [21.5, { a: -1.35, e: -.25, hand: 'open' }], [23.0, { a: -1.3, e: -.3, hand: 'open' }], [23.4, { a: -1.0, e: -1.0, hand: 'point' }], [25.4, { a: -1.05, e: -1.0, hand: 'point' }]], ease.back);
  P(ctx, 'mama', t, { x: 1660, y: 1290, s: 1.3, turn: -.3, look: K(t, [[21.2, [-.5, 0]], [22.9, [-.5, 0]], [23.2, [0, 0]]]), smile: .6, armL: gest, armR: { a: .3, e: -.6 }, lightSide: 1, rim: [-1, '#ffe8b0'] });
  rst(ctx);
  drawLayer(ctx, 'sTable', C);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(30,38,90,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  orbitDiagram(ctx, t);
}
function orbitDiagram(ctx, t) {
  const a = ease.o(inv(21.2, 21.8, t)); if (a <= 0) return;
  const cx = 560, cy = 520, R = 270;
  ctx.save(); ctx.globalAlpha = a;
  // sun rays from the left
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const y = cy - 320 + i * 80; const off = ((t * 220 + i * 60) % 120);
    ctx.strokeStyle = 'rgba(255,210,110,.55)'; ctx.lineWidth = 4; ctx.setLineDash([40, 80]); ctx.lineDashOffset = -t * 220 - i * 30; ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(980, y); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
  sunburst(ctx, 30, cy, 90, t, {});
  // orbit
  ctx.strokeStyle = 'rgba(255,240,210,.6)'; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  // earth
  glow(ctx, cx, cy, 80, '#6ab0ff', .4); ctx.fillStyle = '#3a7ac0'; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5aa05a'; ctx.beginPath(); ctx.ellipse(cx - 12, cy - 8, 18, 12, .6, 0, TAU); ctx.ellipse(cx + 16, cy + 14, 12, 8, -.4, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,40,.45)'; ctx.beginPath(); ctx.arc(cx, cy, 44, -Math.PI / 2, Math.PI / 2); ctx.fill();
  // 8 moons: the sun-facing half is ALWAYS lit
  const pulse = win(t, 21.95, 22.1, 22.7, 23.0);
  for (let i = 0; i < 8; i++) { const th = i / 8 * TAU; const mx = cx + Math.cos(th) * R, my = cy + Math.sin(th) * R; const e = ease.back(inv(21.4 + i * .06, 21.7 + i * .06, t)); if (e <= 0) continue;
    if (pulse > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, mx - 10, my, 70, '#ffd873', .55 * pulse); ctx.restore(); }
    litBall(ctx, mx, my, 30 * e, Math.PI, .5, { dark: '#1a1e38', lit: '#fff4d6' }); }
  // the traveling eye-line: we see different sides
  const k = ease.io(inv(23.15, 25.2, t));
  if (k > 0) { const th = lerp(Math.PI * .9, Math.PI * 2.05, k); const mx = cx + Math.cos(th) * R, my = cy + Math.sin(th) * R;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(cx + Math.cos(th) * 50, cy + Math.sin(th) * 50); ctx.lineTo(mx, my); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, mx, my, 60, '#ffffff', .5); ctx.restore();
    litBall(ctx, mx, my, 34, Math.PI, .5, { dark: '#1a1e38', lit: '#ffffff' });
    // eye on earth
    ctx.save(); ctx.translate(cx + Math.cos(th) * 52, cy + Math.sin(th) * 52); ctx.rotate(th); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 10, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(4, 0, 5, 0, TAU); ctx.fill(); ctx.restore();
    // what we see
    const frac = (1 - Math.cos(th)) / 2; // th=pi: between earth & sun? sun is left => th=pi -> moon on sun side -> new
    const seen = 1 - frac;
    const ix = 1010, iy = 300;
    ctx.fillStyle = 'rgba(244,232,207,.92)'; ctx.beginPath(); ctx.arc(ix, iy, 96, 0, TAU); ctx.fill();
    litBall(ctx, ix, iy, 70, Math.sin(th) > 0 ? 0 : Math.PI, clamp(seen, .02, 1), { dark: '#2a2f4a', lit: '#fff6dc' });
    textFx(ctx, 'WHAT WE SEE', ix, iy + 136, 28, { weight: 900, color: '#fff2c4', stroke: '#2a1640', strokeW: 6 });
  }
  const lab = ease.o(inv(22.05, 22.4, t));
  if (lab > 0) textFx(ctx, 'HALF IS ALWAYS LIT', cx, cy + R + 95, 48, { weight: 900, color: '#ffe08a', stroke: '#2a1640', strokeW: 9, alpha: lab });
  ctx.restore();
}
function shotLittleGal(ctx, t) { // 25.4 - 26.75
  const C = camK(t, [[25.4, { x: 1400, y: 700, z: 1.85 }], [26.75, { x: 1400, y: 690, z: 2.05 }]]);
  studyEnv(ctx, C, t, .15);
  applyCam(ctx, C, 1);
  const push = win(t, 25.42, 25.6, 25.8, 26.0);
  const st = P(ctx, 'little', t, { x: 1400, y: 1150, s: 1.3, turn: -.08, look: [0, -.05], smile: .8, brow: .9,
    armR: push > 0 ? { a: lerp(.3, 2.75, push), e: lerp(-.3, .9, push), hand: 'point' } : { a: .3, e: -.3 },
    armL: { a: -.35, e: -2.45, hand: 'open', prop: propNote(galPage) }, headDY: -push * 4 });
  rst(ctx);
  drawLayer(ctx, 'sTable', C);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(30,38,90,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  // remember where his glasses are for the iris
  const Cc = CAST.little, hy = 1150 - (Cc.leg + Cc.torso + Cc.neck * .7 + Cc.headH * .46 - Cc.headH * .03) * 1.3;
  const m = camT(C, 1); FX.iris = [m[0] * (1400 + Cc.headW * .21 * 1.3) + m[4], m[3] * hy + m[5]];
}
function shotGalileo(ctx, t) { // 26.75 - 32.55
  const C = camK(t, [[26.6, { x: 860, y: 600, z: 1.18 }], [29.4, { x: 940, y: 560, z: 1.06 }], [30.6, { x: 1060, y: 160, z: 1.0 }], [32.6, { x: 1080, y: 120, z: 1.0 }]]);
  drawLayer(ctx, 'gSky', C); drawLayer(ctx, 'gCity', C); drawLayer(ctx, 'gBalc', C);
  applyCam(ctx, C, 1);
  // telescope from his eye toward the evening sky
  const tA = -.5 + Math.sin(t * .8) * .01, ex = 482, ey = 446;
  const gS = { x: 430, y: 1000, s: 1.0 };
  const along = d => [ex + Math.cos(tA) * d, ey + Math.sin(tA) * d];
  const [hx1, hy1] = along(70), [hx2, hy2] = along(175);
  P(ctx, 'galileo', t, { x: 430, y: 1000, s: 1.0, turn: .85, look: [1, -.6], smile: .2, brow: .4 + (t > 27 ? .3 : 0),
    armR: ik('galileo', 1, gS, hx2, hy2 + 10, -1), armL: ik('galileo', -1, gS, hx1, hy1 + 10, -1) });
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(tA);
  ctx.fillStyle = '#6a3a22'; ctx.beginPath(); ctx.moveTo(10, -11); ctx.lineTo(380, -19); ctx.lineTo(380, 19); ctx.lineTo(10, 11); ctx.closePath(); ctx.fill(); texturize(ctx, 1, .8);
  ctx.fillStyle = '#d9a94a'; for (const px of [10, 130, 250, 368]) ctx.fillRect(px, -14 - px * .014, 14, 28 + px * .028); ctx.fillStyle = '#4a2a18'; ctx.fillRect(-6, -8, 18, 16);
  ctx.restore();
  // hands over the tube
  for (const [hx, hy] of [[hx1, hy1], [hx2, hy2]]) { ctx.fillStyle = CAST.galileo.skin; ctx.beginPath(); ctx.ellipse(hx, hy + 4, 13, 11, tA, 0, TAU); ctx.fill(); }
  rst(ctx);
  // Venus phases (small & full -> large crescent) and the year
  const sky = camT(C, .2); ctx.setTransform(...sky);
  ctx.globalAlpha = 1 - ease.io(inv(29.9, 30.5, t)); venusSeq(ctx, t, 26.9, 1060, 260);
  const vl = ease.o(inv(27.6, 28.0, t)) * ctx.globalAlpha; if (vl > 0) textFx(ctx, 'VENUS', 1360, 360, 34, { font: 'Cinzel', weight: 800, color: '#fff2c4', stroke: '#1a1030', strokeW: 6, alpha: vl, letterSpacing: 8 });
  ctx.globalAlpha = 1; rst(ctx);
  const y = ease.back(inv(28.0, 28.45, t)), yo = 1 - ease.io(inv(29.6, 30.2, t));
  if (y > 0 && yo > 0) { ctx.save(); ctx.globalAlpha = yo; ctx.translate(1230, 560); ctx.scale(y, y);
    ctx.fillStyle = 'rgba(14,20,48,.82)'; ctx.beginPath(); ctx.arc(0, -40, 160, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -40, 150, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -40, 136, 0, TAU); ctx.stroke();
    textFx(ctx, '1610', 0, 0, 120, { font: '"Cinzel Decorative"', weight: 900, color: '#ffe08a', stroke: '#2a1640', strokeW: 14 });
    textFx(ctx, 'GALILEO · PADUA', 0, 60, 30, { font: 'Cinzel', weight: 700, color: '#fff4d6', stroke: '#2a1640', strokeW: 6 });
    ctx.restore(); }
  // rise into the heliocentric heavens
  const sa = ease.io(inv(29.9, 30.8, t));
  if (sa > 0) { ctx.save(); ctx.fillStyle = `rgba(8,14,36,${sa * .82})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    const spd = .55 + 1.6 * ease.io(inv(31.3, 31.9, t));
    solarSystem(ctx, (t - 29.9) * spd + 2, 960, 560, 1.45 + .1 * sa, sa, 1.0);
    const lab = ease.o(inv(31.5, 31.9, t)); if (lab > 0) textFx(ctx, 'THE PLANETS CIRCLE THE SUN', 960, 150, 56, { font: 'Cinzel', weight: 800, color: '#ffe08a', stroke: '#1a1030', strokeW: 9, alpha: lab }); }
}
function moonScreen(t, base, o = {}) { return Object.assign({ screen: 1, x: 1400, y: 290, r: 150, phase: .17, ang: .5, es: .12, outline: 0 }, base, o); }
function shotIntegrity(ctx, t) { // 32.55 - 39.3
  const C = camK(t, [[32.55, { x: 620, y: 700, z: 1.52 }], [39.3, { x: 640, y: 700, z: 1.62 }]]);
  const w = ease.io(inv(34.35, 35.0, t));
  const mo = moonScreen(t, { x: 1420, y: 300, r: 155, es: lerp(.12, .6, w), outline: w });
  terraceSky(ctx, C, t, { moon: mo, clouds: [] });
  // passing cloud: seen... unseen... the same
  const cx = lerp(900, 1900, inv(36.9, 38.9, t));
  if (t > 36.9 && t < 39) { for (const [dx, dy, sc] of [[-420, 170, 2.0], [-330, 250, 2.3], [-460, 330, 2.1], [-360, 410, 1.8]]) spiralCloud(ctx, cx + dx, dy, 380, sc, '#c9c7ea', .97); }
  drawLayer(ctx, 'tHills', C); drawLayer(ctx, 'tTrees', C); drawLayer(ctx, 'tTerrace', C);
  applyCam(ctx, C, 1); ctx.globalCompositeOperation = 'lighter'; for (const px of [140, 660, 1180]) glow(ctx, px, 620, 150, '#ffb04a', .28); ctx.globalCompositeOperation = 'source-over';
  drawLamb(ctx, { x: 300, y: 1062, s: .92, t, chew: t > 34.7 ? 1 : .3, leaf: 1, look: [-.5, .3], blink: blinkAt(21, t), earImp: 34.75 });
  const circ = win(t, 34.3, 34.5, 35.0, 35.2), ca = (t - 34.3) * 8;
  const heart = ease.io(inv(37.0, 37.3, t));
  let armR = { a: .3, e: -.5, hand: 'open' };
  if (circ > 0) armR = { a: 2.2 + Math.sin(ca) * .22 * circ, e: .25 + Math.cos(ca) * .35 * circ, hand: 'point' };
  else if (t > 35.2 && t < 37) armR = K(t, [[35.2, { a: 2.2, e: .25, hand: 'point' }], [35.5, { a: .5, e: 1.7, hand: 'open' }]]);
  if (heart > 0) armR = { a: lerp(.5, .3, heart), e: lerp(1.7, 2.5, heart), hand: 'open' };
  P(ctx, 'mama', t, { x: 480, y: 1036, s: .92, turn: K(t, [[32.6, .35], [35.9, .35], [36.2, .05]]), look: t < 36 ? [.55, -.2] : [0, 0], smile: .6, armR, armL: { a: -.25, e: .3 }, blinks: [36.05] });
  P(ctx, 'sister', t, { x: 780, y: 1036, s: .92, turn: .35, look: [.6, -.7], smile: .45 + w * .5, brow: w * .6, armR: { a: .2, e: -.1 }, armL: { a: -.2, e: .1 } });
  rst(ctx);
  fireflies(ctx, C, t, 10, [0, 820, 1300, 200]);
  drawLayer(ctx, 'tFG', C);
  // integrity word card
  const a = ease.o(inv(36.1, 36.6, t));
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 20);
    textFx(ctx, 'in·teg·ri·ty', 800, 150, 80, { font: 'Garamond', weight: 600, color: '#ffe08a', stroke: '#1a1030', strokeW: 10 });
    ctx.font = 'italic 500 40px Garamond';
    textFx(ctx, 'from Latin integer: “whole, complete”', 800, 215, 42, { font: 'Garamond', weight: 500, color: '#fff4d6', stroke: '#1a1030', strokeW: 7 });
    ctx.restore(); }
}
function shotPapaReflect(ctx, t) { // 39.3 - 43.05
  const C = camK(t, [[39.3, { x: 760, y: 700, z: 1.72 }], [43.05, { x: 770, y: 700, z: 1.82 }]]);
  const dim = win(t, 40.8, 41.0, 41.75, 42.05);
  const mo = moonScreen(t, { x: 1440, y: 280, r: 140, es: .6 - dim * .4, outline: 1 - dim * .7 });
  terraceSky(ctx, C, t, { moon: mo, clouds: [] });
  if (dim > 0) { ctx.save(); ctx.globalAlpha = dim * .85; ctx.fillStyle = '#141a3a'; ctx.beginPath(); ctx.arc(mo.x, mo.y, mo.r + 2, 0, TAU); ctx.fill(); ctx.restore(); }
  // the sun, below the horizon, lights the moon; moonlight falls on us
  const sunA = ease.io(inv(41.6, 42.0, t));
  if (false) { ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,200,100,.9)'; ctx.lineWidth = 6; ctx.setLineDash([30, 26]); ctx.lineDashOffset = -t * 400;
    for (const d of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(1900 + d, 760); ctx.lineTo(mo.x + 60 + d * .5, mo.y + 80); ctx.stroke(); }
    const sil = ease.io(inv(42.1, 42.5, t)); if (sil > 0) { ctx.strokeStyle = `rgba(220,235,255,${.8 * sil})`; ctx.lineDashOffset = -t * 400;
      for (const d of [-40, 0, 40]) { ctx.beginPath(); ctx.moveTo(mo.x - 60 + d, mo.y + 90); ctx.lineTo(760 + d * 2, 560); ctx.stroke(); } }
    ctx.restore(); }
  drawLayer(ctx, 'tHills', C); drawLayer(ctx, 'tTrees', C); drawLayer(ctx, 'tTerrace', C);
  applyCam(ctx, C, 1); ctx.globalCompositeOperation = 'lighter'; for (const px of [140, 660, 1180]) glow(ctx, px, 620, 150, '#ffb04a', .28); ctx.globalCompositeOperation = 'source-over';
  const pt = ease.back(inv(41.55, 41.85, t));
  P(ctx, 'papa', t, { x: 700, y: 1046, s: .92, turn: .2, look: t > 41.5 ? [.7, -.6] : [.1, 0], smile: .55,
    armR: pt > 0 ? { a: lerp(.2, 2.05, pt), e: lerp(-.1, .12, pt), hand: 'point' } : { a: .25, e: .1 }, armL: { a: -.25, e: .2 }, rim: sunA > 0 ? [1, '#dfe8ff'] : null });
  rst(ctx);
  drawLayer(ctx, 'tFG', C);
  if (sunA > 0) { ctx.save(); ctx.globalAlpha = sunA; ctx.globalCompositeOperation = 'lighter'; glow(ctx, 1880, 660, 560, '#ffb347', .75); ctx.restore();
    ctx.save(); ctx.globalAlpha = sunA; sunburst(ctx, 1930, 660, 135, t, {}); ctx.restore();
    ctx.save(); ctx.globalAlpha = sunA; ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 7; ctx.setLineDash([34, 24]); ctx.lineDashOffset = -t * 420;
    ctx.strokeStyle = 'rgba(255,200,100,.95)';
    for (const d of [-36, 0, 36]) { ctx.beginPath(); ctx.moveTo(1850, 600 + d); ctx.lineTo(mo.x + 80, mo.y + 60 + d * .6); ctx.stroke(); }
    const sil = ease.io(inv(42.1, 42.5, t)); if (sil > 0) { ctx.strokeStyle = `rgba(220,235,255,${.9 * sil})`;
      for (const d of [-44, 0, 44]) { ctx.beginPath(); ctx.moveTo(mo.x - 70 + d * .5, mo.y + 100); ctx.lineTo(900 + d * 2, 470); ctx.stroke(); } }
    ctx.restore(); }
}
function shotSisterGlow(ctx, t) { // 43.05 - 45.4
  const C = camK(t, [[43.05, { x: 890, y: 760, z: 2.3 }], [45.4, { x: 890, y: 755, z: 2.48 }]]);
  terraceEnv(ctx, C, t, { moon: moonScreen(t, { x: 1500, y: 200, r: 120, es: .6, outline: 1 }), clouds: [] });
  const burst = ease.o(inv(44.55, 45.1, t));
  if (burst > 0) { applyCam(ctx, C, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, 890, 760, 600 * burst, '#ffd37a', .55 * burst);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .3; ctx.strokeStyle = `rgba(255,220,140,${.35 * burst})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(890 + Math.cos(a) * 160, 740 + Math.sin(a) * 160); ctx.lineTo(890 + Math.cos(a) * (200 + 300 * burst), 740 + Math.sin(a) * (200 + 300 * burst)); ctx.stroke(); }
    ctx.restore(); rst(ctx); }
  applyCam(ctx, C, 1);
  const open = ease.back(inv(44.5, 44.85, t));
  const clasp = { a: -.6, e: 1.6, hand: 'fist' }, claspR = { a: .6, e: -1.6, hand: 'fist' };
  P(ctx, 'sister', t, { x: 890, y: 1036, s: .92, turn: .05, look: [0, -.05], smile: .85, brow: .7,
    armL: open > 0 ? K(open, [[0, clasp], [1, { a: -1.9, e: -.3, hand: 'open' }]], x => x) : clasp, armR: open > 0 ? K(open, [[0, claspR], [1, { a: 1.9, e: .3, hand: 'open' }]], x => x) : claspR, rim: burst > 0 ? [0, '#ffd37a'] : null });
  rst(ctx);
  // golden sparkles drifting up
  if (burst > 0) { const r = RNG(5); for (let i = 0; i < 40; i++) { const px = r() * W, py = H - ((t - 44.55) * (120 + r() * 200) + r() * 700) % H; star4(ctx, px, py, 6 + r() * 10, '#ffe9a8', .8 * burst); } }
}
function shotShine(ctx, t) { // 45.4 - 49.6  "Let your light so shine."
  const C = camK(t, [[45.4, { x: 900, y: 610, z: 1.08 }], [46.9, { x: 900, y: 590, z: 1.03 }], [49.6, { x: 900, y: 360, z: 1.0 }]]);
  terraceEnv(ctx, C, t, { moon: { outline: 1, es: .6 } });
  // fireflies rise and become stars
  fireflies(ctx, C, t, 46, [0, 760, 1900, 300], 1, 46.7);
  applyCam(ctx, C, 1);
  drawLamb(ctx, { x: 330, y: 1062, s: .92, t, hop: Math.max(0, Math.sin((t - 47.4) * 9)) * 18 * win(t, 47.4, 47.5, 48.4, 48.6), look: [.5, -.8], blink: blinkAt(21, t) });
  const up = [.3, -.9];
  P(ctx, 'mama', t, { x: FAM.mama[0], y: FAM.mama[1], s: .92, turn: .25, look: t > 46.8 ? up : [.5, 0], smile: .7 });
  P(ctx, 'papa', t, { x: FAM.papa[0], y: FAM.papa[1], s: .92, turn: .15, look: t > 46.8 ? up : [.1, 0], smile: .6, armR: K(t, [[46.4, { a: .25, e: .1, hand: 'open' }], [46.75, { a: 2.2, e: .3, hand: 'open' }]], ease.back), armL: { a: -.3, e: .2 } });
  P(ctx, 'sister', t, { x: FAM.sister[0], y: FAM.sister[1], s: .92, turn: -.1, look: t > 46.8 ? up : [-.5, 0], smile: .9, brow: .6 });
  P(ctx, 'little', t, { x: FAM.little[0], y: FAM.little[1], s: .92, turn: -.15, look: t > 46.8 ? up : [-.6, 0], smile: .8, brow: .5 });
  P(ctx, 'big', t, { x: FAM.big[0], y: FAM.big[1], s: .92, turn: -.2, look: t > 46.8 ? up : [-.6, 0], smile: .7 });
  drawPuppy(ctx, { x: 1570, y: 1048, s: .8, t, look: [-.3, -.8], wag: 1, wagF: 14, blink: blinkAt(13, t) });
  rst(ctx);
  drawLayer(ctx, 'tFG', C);
  // scripture
  const a = ease.o(inv(47.15, 47.9, t));
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(6,10,30,.7)'); g.addColorStop(1, 'rgba(6,10,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 330);
    textFx(ctx, '“Let your light so shine before men, that they may see', 960, 112, 52, { font: 'Garamond', weight: 600, color: '#fff2c8', stroke: '#140c28', strokeW: 6 });
    textFx(ctx, 'your good works, and glorify your Father which is in heaven.”', 960, 178, 52, { font: 'Garamond', weight: 600, color: '#fff2c8', stroke: '#140c28', strokeW: 6 });
    textFx(ctx, 'MATTHEW 5:16', 960, 240, 32, { font: 'Cinzel', weight: 800, color: '#ffd873', stroke: '#140c28', strokeW: 5, letterSpacing: 6 });
    ctx.restore(); }
}
function shotStayWhole(ctx, t) { // 49.6 - 52.95
  const C = camK(t, [[49.6, { x: 830, y: 770, z: 2.05 }], [52.95, { x: 830, y: 760, z: 2.15 }]]);
  terraceEnv(ctx, C, t, { moon: moonScreen(t, { x: 1500, y: 190, r: 110, es: .6, outline: 1 }), clouds: [] });
  applyCam(ctx, C, 1);
  const bleat = win(t, 50.72, 50.8, 51.35, 51.5);
  drawLamb(ctx, { x: 700, y: 1068, s: 1.0, flip: -1, t, look: [.6, -.5], tilt: -bleat * .35, hop: Math.max(0, Math.sin((t - 51.5) * 10)) * 16 * win(t, 51.5, 51.55, 52.0, 52.2), blink: blinkAt(21, t), earImp: 50.75, chew: bleat });
  const ring = ease.back(inv(49.85, 50.25, t)), ringOff = ease.io(inv(51.1, 51.4, t));
  const pointUp = ease.back(inv(51.35, 51.7, t));
  let armL = { a: -.2, e: .1 }, armR = { a: .2, e: -.1 };
  const Cs = CAST.sister, sS = { x: 900, y: 1036, s: .92 }, chestY = 1036 + (-Cs.leg - Cs.torso * .45) * .92;
  if (ring > 0 && ringOff < 1) { const k = ring * (1 - ringOff);
    const hl = ik('sister', -1, sS, 900 - 10, chestY, -1, 'open'), hr = ik('sister', 1, sS, 900 + 10, chestY, 1, 'open');
    armL = { a: lerp(-.2, hl.a, k), e: lerp(.1, hl.e, k), hand: 'open' }; armR = { a: lerp(.2, hr.a, k), e: lerp(-.1, hr.e, k), hand: 'open' }; }
  if (pointUp > 0) armR = { a: lerp(.2, 2.6, pointUp), e: lerp(-.1, .2, pointUp), hand: 'point' };
  P(ctx, 'sister', t, { x: 900, y: 1036, s: .92, turn: 0, look: pointUp > .5 ? [.5, -.7] : [0, 0], smile: .9, brow: .6 + ring * .3, armL, armR });
  rst(ctx);
  if (ring > 0 && ringOff < 1) { // golden ring echo around her "whole moon" arms
    const C2 = camT(C, 1); ctx.setTransform(...C2); ctx.strokeStyle = `rgba(255,216,115,${.7 * ring * (1 - ringOff)})`; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.arc(900, chestY - 6, 150 * ring, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, 900, chestY - 6, 160 * ring, '#ffd873', .3 * ring * (1 - ringOff)); ctx.globalCompositeOperation = 'source-over'; rst(ctx); }
}
function shotShare(ctx, t) { // 52.95 - 55.2
  const C = camK(t, [[52.95, { x: 590, y: 660, z: 1.78 }], [55.2, { x: 590, y: 660, z: 1.86 }]]);
  terraceEnv(ctx, C, t, { moon: moonScreen(t, { x: 1500, y: 200, r: 120, es: .6, outline: 1 }), clouds: [] });
  applyCam(ctx, C, 1);
  const reach = ease.back(inv(53.3, 53.7, t));
  const heart = ease.io(inv(53.0, 53.3, t)), offer = ease.back(inv(53.75, 54.15, t));
  P(ctx, 'mama', t, { x: 470, y: 1036, s: .92, turn: .12, look: [0, 0], smile: .75,
    armR: { a: lerp(.25, .3, heart), e: lerp(-.3, 2.5, heart), hand: 'open' },
    armL: { a: lerp(-.25, -.6, offer), e: lerp(.3, -.5, offer), hand: 'open' } });
  const Cm = CAST.mama, shX = 470 + Cm.sh / 2 * .86 * .92, shY = 1036 + (-Cm.leg - Cm.torso + 16) * .92;
  const hug = ik('papa', -1, { x: 700, y: 1046, s: .92 }, shX + 6, shY + 4, 1, 'open');
  P(ctx, 'papa', t, { x: 700, y: 1046, s: .92, turn: -.12, look: [-.3, 0], smile: .75, nod: springImp(t, 54.4, 1.6, 3) * 2,
    armL: { a: lerp(-.25, hug.a, reach), e: lerp(.15, hug.e, reach), hand: 'open' } });
  rst(ctx);
}
function shotEnd(ctx, t) { // 55.2 - 60  end card
  const C = camK(t, [[55.2, { x: 960, y: 540, z: 1.0 }], [60, { x: 960, y: 530, z: .97 }]]);
  terraceEnv(ctx, C, t, { moon: { outline: 1, es: .6, x: 1395, y: 445, r: 88 } });
  fireflies(ctx, C, t, 20, [0, 800, 1900, 200]);
  applyCam(ctx, C, 1);
  drawLamb(ctx, { x: 330, y: 1062, s: .92, t, hop: Math.max(0, Math.sin((t - 57.5) * 10)) * 20 * win(t, 57.5, 57.55, 58.1, 58.3), look: [.5, -.2], blink: blinkAt(21, t), earImp: 57.5 });
  const wv = (sd, ph) => ({ a: sd * (2.6 + Math.sin(t * 7 + ph) * .18), e: sd * (.35 + Math.sin(t * 7 + ph + 1) * .35), hand: 'open' });
  P(ctx, 'mama', t, { x: FAM.mama[0], y: FAM.mama[1], s: .92, turn: .05, look: [0, 0], smile: .8, armR: t > 55.5 ? wv(1, 0) : { a: .3, e: -.4 } });
  P(ctx, 'papa', t, { x: FAM.papa[0], y: FAM.papa[1], s: .92, turn: .05, look: [0, 0], smile: .8, armL: t > 55.4 ? wv(-1, 1) : { a: -.2, e: .1 } });
  P(ctx, 'sister', t, { x: FAM.sister[0], y: FAM.sister[1], s: .92, turn: 0, look: [0, 0], smile: .95, armR: t > 55.3 ? wv(1, 2) : { a: .2, e: -.1 }, armL: t > 55.3 ? wv(-1, 2.5) : { a: -.2, e: .1 } });
  P(ctx, 'little', t, { x: FAM.little[0], y: FAM.little[1], s: .92, turn: 0, look: [0, 0], smile: .9, armR: t > 55.6 ? wv(1, 3) : { a: .2, e: -.1 } });
  P(ctx, 'big', t, { x: FAM.big[0], y: FAM.big[1], s: .92, turn: -.05, look: [0, 0], smile: .85, armL: t > 55.7 ? wv(-1, 4) : { a: -.2, e: .1 } });
  // puppy leaps to ring the bell
  const jp = win(t, 55.95, 56.25, 56.35, 56.7);
  drawPuppy(ctx, { x: 1570, y: 1048, s: .8, t, jump: Math.sin(clamp(inv(55.95, 56.7, t)) * Math.PI) * 235, look: [.2, -1], wag: 1, wagF: 15, earImp: 56.3, blink: blinkAt(13, t) });
  rst(ctx);
  drawLayer(ctx, 'tFG', C);
  applyCam(ctx, C, 1.15);
  drawOwl(ctx, { x: 1600, y: 168, s: .85, t, turn: K(t, [[55.2, .8], [56.6, .8], [56.9, 0]]), blink: blinkAt(9, t), hoot: Math.max(win(t, 56.9, 56.95, 57.15, 57.22), win(t, 57.3, 57.35, 57.7, 57.8)) });
  rst(ctx);
  // title + call to action
  const ta = ease.o(inv(55.3, 55.9, t));
  ctx.save(); ctx.globalAlpha = ta;
  const g = ctx.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(6,10,30,.55)'); g.addColorStop(1, 'rgba(6,10,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 420);
  textFx(ctx, 'THE MOON THAT NEVER CHANGED'.replace(/ /g, '\u2002'), 900, 126, 56, { font: '"Cinzel Decorative"', weight: 900, color: '#ffe08a', stroke: '#1a1030', strokeW: 10, letterSpacing: 2 });
  textFx(ctx, 'Stay whole.  Reflect the light.', 900, 186, 40, { font: 'Garamond', weight: 600, color: '#fff4d6', stroke: '#1a1030', strokeW: 6 });
  ctx.restore();
  ctaBadges(ctx, t);
  const fo = inv(59.25, 60, t); if (fo > 0) { ctx.fillStyle = `rgba(4,4,14,${ease.io(fo)})`; ctx.fillRect(0, 0, W, H); }
}
function ctaBadges(ctx, t) {
  const items = [['LIKE', 55.35, 620, '#e0653e'], ['SUBSCRIBE', 55.62, 900, '#c8373b'], ['SHARE', 55.89, 1180, '#2f7a73']];
  for (const [lab, t0, x, col] of items) {
    const e = ease.back(inv(t0, t0 + .35, t)); if (e <= 0) continue;
    const y = 300, w = lab === 'SUBSCRIBE' ? 300 : 220, h = 86;
    ctx.save(); ctx.translate(x, y); ctx.scale(e, e);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 43); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 43); ctx.fill(); texturize(ctx, 0, .6);
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.stroke();
    // icons
    ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ix = -w / 2 + 48;
    if (lab === 'LIKE') { ctx.beginPath(); ctx.roundRect(ix - 16, -8, 10, 28, 3); ctx.fill(); ctx.beginPath(); ctx.moveTo(ix - 2, -6); ctx.lineTo(ix + 6, -22); ctx.quadraticCurveTo(ix + 14, -26, ix + 12, -12); ctx.lineTo(ix + 10, -6); ctx.lineTo(ix + 22, -6); ctx.quadraticCurveTo(ix + 28, -4, ix + 24, 4); ctx.lineTo(ix + 20, 18); ctx.quadraticCurveTo(ix + 18, 22, ix + 12, 22); ctx.lineTo(ix - 2, 22); ctx.closePath(); ctx.fill(); }
    if (lab === 'SHARE') { ctx.beginPath(); ctx.moveTo(ix - 14, 16); ctx.quadraticCurveTo(ix - 12, -8, ix + 10, -8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ix + 4, -20); ctx.lineTo(ix + 20, -8); ctx.lineTo(ix + 4, 4); ctx.fill(); }
    if (lab === 'SUBSCRIBE') { poly(ctx, [[ix - 12, -14], [ix + 14, 0], [ix - 12, 14]]); ctx.fill(); }
    textFx(ctx, lab, 18 + (lab === 'SUBSCRIBE' ? 8 : 0), 13, 36, { weight: 900, color: '#fff6e0', shadow: false, letterSpacing: 2 });
    ctx.restore();
  }
  // bell (the puppy rings it)
  const e = ease.back(inv(55.75, 56.05, t));
  if (e > 0) { const bx = 1570, by = 588; const sw = springImp(t, 56.3, 3.2, 3) * .6;
    ctx.save(); ctx.translate(bx, by - 40); ctx.scale(e, e); ctx.rotate(sw);
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.moveTo(-38, 50); ctx.quadraticCurveTo(-34, -10, 0, -14); ctx.quadraticCurveTo(34, -10, 38, 50); ctx.closePath(); ctx.fill(); texturize(ctx, 0, .6);
    ctx.fillRect(-46, 46, 92, 12); ctx.beginPath(); ctx.arc(0, 66, 10, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -18, 7, 0, TAU); ctx.fill();
    ctx.restore();
    const ring = inv(56.3, 57.0, t); if (ring > 0 && ring < 1) { ctx.save(); ctx.strokeStyle = `rgba(255,224,138,${1 - ring})`; ctx.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * (70 + ring * 40), by - 20 + Math.sin(a) * (70 + ring * 40)); ctx.lineTo(bx + Math.cos(a) * (95 + ring * 70), by - 20 + Math.sin(a) * (95 + ring * 70)); ctx.stroke(); } ctx.restore(); } }
}

// ============================================================================
//  CAPTIONS (karaoke)
// ============================================================================
function captions(ctx, t) {
  for (const L of TL.lines) {
    if (L.id === 'L03b') continue;
    const a0 = L.start - .2, a1 = L.end + .35; if (t < a0 || t > a1) continue;
    const disp = L.text.replace(/\.\.\./g, '…').split(/\s+/);
    ctx.save(); ctx.font = '900 54px Nunito'; ctx.letterSpacing = '1px';
    const sp = ctx.measureText(' ').width; const ws = disp.map(s => ctx.measureText(s).width);
    // split into phrase chunks that fit (break after punctuation when possible)
    const chunks = []; let cur = [], cw = 0;
    disp.forEach((s, i) => { const w = ws[i] + (cur.length ? sp : 0);
      if (cur.length && (cw + w > 1250 || (cw > 420 && /[.,!?…]$/.test(disp[cur[cur.length - 1]])))) { chunks.push(cur); cur = []; cw = 0; }
      cur.push(i); cw += ws[i] + (cur.length > 1 ? sp : 0); });
    if (cur.length) chunks.push(cur);
    const wt = i => L.words[Math.min(i, L.words.length - 1)].t;
    let ci = 0; for (let k = 0; k < chunks.length; k++) if (t >= wt(chunks[k][0]) - .12) ci = k;
    const ch = chunks[ci];
    const c0 = ci === 0 ? a0 : wt(ch[0]) - .12, c1 = ci === chunks.length - 1 ? a1 : wt(chunks[ci + 1][0]) - .12;
    const al = Math.min(1, (t - c0) / .12, (c1 - t) / .12, (t - a0) / .15, (a1 - t) / .2);
    const tot = ch.reduce((a, i) => a + ws[i], 0) + sp * (ch.length - 1);
    let x = 960 - tot / 2; const y = 1014;
    ctx.fillStyle = `rgba(10,8,30,${.4 * al})`; ctx.beginPath(); ctx.roundRect(x - 32, y - 58, tot + 64, 80, 40); ctx.fill();
    ch.forEach((i, j) => {
      const s = disp[i]; const on = t >= wt(i) - .03; const isCur = on && (i === disp.length - 1 || t < wt(i + 1) - .03);
      const pop = isCur ? 1 + .1 * (1 - clamp((t - wt(i)) / .15)) : 1;
      ctx.save(); ctx.translate(x + ws[i] / 2, y); ctx.scale(pop, pop);
      textFx(ctx, s, 0, 0, 54, { weight: 900, color: isCur ? '#ffd873' : on ? '#ffffff' : '#cfc9e0', stroke: '#140c28', strokeW: 10, alpha: al, shadow: false });
      ctx.restore(); x += ws[i] + sp;
    });
    ctx.restore();
  }
}

// ============================================================================
//  DIRECTOR
// ============================================================================
const SHOTS = [
  [0, 3.45, shotOpen], [3.45, 8.95, shotPapa1], [8.95, 9.9, shotBoys], [9.9, 11.9, shotTitle],
  [11.9, 15.95, shotStudyWide], [15.95, 19.0, shotDemo], [19.0, 21.15, shotSisterBall], [21.15, 25.4, shotMama1],
  [25.4, 26.75, shotLittleGal], [26.75, 32.55, shotGalileo], [32.55, 39.3, shotIntegrity], [39.3, 43.05, shotPapaReflect],
  [43.05, 45.4, shotSisterGlow], [45.4, 49.6, shotShine], [49.6, 52.95, shotStayWhole], [52.95, 55.2, shotShare], [55.2, 60.1, shotEnd],
];
const WHIPS = [9.9, 11.9, 32.55];
let BUF = null, BUF2 = null;
function renderShot(ctx, t, forceIdx) {
  let idx = forceIdx ?? SHOTS.findIndex(s => t >= s[0] && t < s[1]); if (idx < 0) idx = SHOTS.length - 1;
  FX.ball = null; FX.beam = null;
  ctx.save(); SHOTS[idx][2](ctx, t); ctx.restore(); rst(ctx); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (NIGHT.has(SHOTS[idx][2]) && !FX.noGrade) nightGrade(ctx);
}
const NIGHT = new Set([shotOpen, shotPapa1, shotBoys, shotIntegrity, shotPapaReflect, shotSisterGlow, shotShine, shotStayWhole, shotShare, shotEnd]);
function nightGrade(ctx) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c3c4ea'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(40,50,120,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function director(ctx, t) {
  if (!BUF) { BUF = mk(W, H); BUF2 = mk(W, H); }
  renderShot(ctx, t);
  // whip-pan transitions (motion-blur smear)
  for (const T of WHIPS) {
    const d = .17, u = (t - T) / d; if (Math.abs(u) >= 1) continue;
    const amt = 1 - Math.abs(u), shift = (u < 0 ? -1 : 1) * Math.pow(amt, 1.5) * 380, smear = amt * 260;
    const b = BUF.getContext('2d'); b.clearRect(0, 0, W, H); b.drawImage(ctx.canvas, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const N = 10; for (let k = 0; k < N; k++) { ctx.globalAlpha = 1 / (k + 1); const x = -shift + (k / (N - 1) - .5) * smear;
      ctx.drawImage(BUF, x, 0); ctx.save(); ctx.scale(-1, 1); ctx.drawImage(BUF, -x, 0); ctx.drawImage(BUF, -(x + 2 * W), 0); ctx.restore(); } // mirror-padded edges
    ctx.globalAlpha = 1;
  }
  // iris: through the little brother's glasses into 1610
  if (t >= 26.35 && t < 27.15) {
    if (t < 26.75) { const k = ease.i(inv(26.35, 26.75, t)); const [ex, ey] = FX.iris || [960, 540]; const rad = lerp(1300, 0, k);
      const b = BUF.getContext('2d'); b.clearRect(0, 0, W, H); b.drawImage(ctx.canvas, 0, 0);
      ctx.fillStyle = '#05050f'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, rad, 0, TAU); ctx.clip(); ctx.drawImage(BUF, 0, 0); ctx.restore();
      ctx.strokeStyle = '#d9a94a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(ex, ey, rad, 0, TAU); ctx.stroke(); }
    else { const k = ease.o(inv(26.75, 27.15, t)); const rad = lerp(0, 1300, k);
      const b = BUF.getContext('2d'); b.clearRect(0, 0, W, H); b.drawImage(ctx.canvas, 0, 0);
      ctx.fillStyle = '#05050f'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.arc(960, 540, rad, 0, TAU); ctx.clip(); ctx.drawImage(BUF, 0, 0); ctx.restore();
      ctx.strokeStyle = '#d9a94a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(960, 540, rad, 0, TAU); ctx.stroke(); }
  }
  // post
  vignette(ctx, .5);
  captions(ctx, t);
  grain(ctx, Math.round(t * FPS), .075);
  const fi = 1 - inv(0, .35, t); if (fi > 0) { ctx.fillStyle = `rgba(0,0,0,${fi})`; ctx.fillRect(0, 0, W, H); }
}
function buildScenes() { buildTerrace(); buildStudy(); buildGalileo(); }
