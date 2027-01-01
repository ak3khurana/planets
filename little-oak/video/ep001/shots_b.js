// EP001 shot list, part B: Act One (flashback + return) and the Seed Lab.
'use strict';

// ───────── shared scene: THE OLD OAK ─────────
function oakScene(t, c, inner, o = {}) {
  const ev = o.ev ? '_ev' : '';
  let s = world(c, [[.4, P('oak_back' + ev)], [1, P('oak_tree' + ev) + SETS.oakLive(t, { rays: o.rays || 0, evening: o.ev }) + inner + (o.front || '')]]);
  if (o.flash) s += `<rect width="1920" height="1080" fill="url(#gWarm)"/>`;
  return s;
}
const OAK = { gx: 560, gy: 925, gs: .8, hx: 1190, bx: 1390, kidY: 935 };
function basket(x, y, full = 1) { return `<g transform="translate(${x} ${y})"><path d="M-46 0 L-38 -40 H38 L46 0Z" fill="#c8955a" stroke="${OUT}" stroke-width="4"/><path d="M-42 -14 H42 M-40 -28 H40" stroke="#8a5a30" stroke-width="3"/>${full ? pouch(-18, -46, .8) + pouch(4, -50, .75, '#9fb6d8') + pouch(24, -44, .7, '#e0a0a0') : ''}<path d="M-34 -40 Q0 -90 34 -40" stroke="#8a5a30" stroke-width="6" fill="none"/></g>`; }
// pouch flight from Grandpa's foot to a kid
function pouchArc(t, t0, from, to, col) { const u = clamp((t - t0) / .7); if (u <= 0 || u >= 1) return ''; return pouch(lerp(from[0], to[0], Ease.io(u)), lerp(from[1], to[1], Ease.io(u)) - Math.sin(u * Math.PI) * 140, .9, col, u * 360); }
function coinRow(x, y, n, p, size = 22) { let s = ''; for (let i = 0; i < n; i++) { const k = popScale(clamp(p * n - i)); if (k > 0) s += `<g transform="translate(${f1(x + (i - (n - 1) / 2) * size * 2.1)} ${y}) scale(${f2(k)})">${coin(0, 0, size)}</g>`; } return s; }

function actOneCast(t, o = {}) {
  const tReach = S('a05'), tGot = S('a06');
  const reach = t < tReach ? 0 : t < tGot ? Ease.sine(clamp((t - tReach) / 5.2)) : 1;
  const gave = [W('a09', 'five') + .2, W('a11', 'two') + .2, W('a13', 'one') + .2];
  const footPos = [OAK.gx + 230, OAK.gy - 60];
  // Sammy: on the branch until "MONEY?!", then swoops down to the grass
  const pipDown = prog(t, S('a08') + .1, S('a08') + .8, Ease.io);
  const zoomOff = t > S('a21') + .25;
  const cast = { grandpa: OAK.gx + 250, hazel: OAK.hx, benny: OAK.bx, sammy: lerp(1520, 1010, pipDown) };
  const lm = lookMap(t, cast, { hazel: -1, benny: -1, sammy: -1 });
  let s = '';
  const walking = t > S('a22') + 1.5;
  const gWalk = walking ? (t - (S('a22') + 1.5)) : 0;
  // Grandpa
  const holding = reach > .96 && t < gave[2] + .2 ? [pouch(-26, 0, 1.1), pouch(0, -6, 1.05, '#9fb6d8'), pouch(26, 0, 1, '#e0a0a0')].filter((_, i) => t < gave[i]).join('') : '';
  const gpose = walking ? 'walk' : (reach > 0 && t < gave[2] + .8) ? 'reach' : 'idle';
  s += basket(OAK.gx + 270, OAK.gy - 2, t < tGot);
  s += A('grandpa', t, { x: OAK.gx + gWalk * 18, y: OAK.gy, s: OAK.gs, pose: gpose, reach: gpose === 'reach' ? (t < gave[2] + .3 ? Math.max(reach, .2) : 1 - prog(t, gave[2] + .3, gave[2] + .8)) : 0, holding, walkPhase: gWalk * 1.4, look: o.gLook || (t > S('a05') && t < tGot ? [.8, .4] : lm.grandpa), lid: t > S('a22') && t < S('a22') + .9 ? .9 * env(t, S('a22'), S('a22') + .9, .4, .4) + .22 : undefined, browLift: o.browLift || 0 });
  // Hazel
  const hPose = t > gave[1] ? (t > S('a16') && t < En('a16') ? 'clip' : 'coins') : (t > S('a05') + 1.2 && t < tGot ? 'tap' : 'clip');
  s += A('hazel', t, { x: OAK.hx, y: OAK.kidY, s: .95, f: -1, pose: hPose, look: t > S('a05') + 1 && t < tGot ? [.6, .5] : lm.hazel, mood: t > S('a12') && t < En('a12') ? 'worried' : 'happy' });
  // Benny
  const bPose = t > S('a05') + 1 && t < tGot ? 'drum' : (t > S('a03') && t < En('a03')) ? 'excited' : (t > S('a10') && t < En('a10')) ? 'excited' : 'idle';
  s += A('benny', t, { x: OAK.bx, y: OAK.kidY + 4, s: .9, f: -1, pose: bPose, look: lm.benny, mood: bPose === 'drum' ? 'skeptic' : 'happy' });
  // Sammy
  if (!zoomOff) {
    const asleep = t > S('a05') + 2.4 && t < S('a08');
    const px = cast.sammy, py = lerp(556, OAK.kidY, pipDown) - (pipDown > 0 && pipDown < 1 ? Math.sin(pipDown * Math.PI) * 120 : 0);
    const holdingCoin = t > gave[2] + .6;
    const staring = t > S('a18') && t < S('a20');
    s += A('sammy', t, { x: px, y: py, s: lerp(.85, 1, pipDown), f: -1, pose: pipDown > 0 && pipDown < 1 ? 'fly' : holdingCoin ? 'hold' : 'stand', lift: .8, mood: asleep ? 'sleep' : (t > S('a14') && t < En('a14')) ? 'sad' : (t > S('a08') && t < En('a08') + .5) ? 'excited' : staring ? 'wonder' : 'happy', look: staring ? [.9, .2] : (t > S('a14') && t < En('a14')) ? [-.8, 0] : lm.sammy, glyph: staring || (t > S('a19') && t < En('a19')) ? 'swing' : undefined, coinGlow: staring ? 1.2 : .5, coin: holdingCoin });
  } else {
    const u = clamp((t - (S('a21') + .25)) / .5);
    if (u < 1) s += CH.sammy({ x: lerp(1010, 1900, Ease.in(u)), y: lerp(OAK.kidY, 200, Ease.in(u)), s: 1, t, pose: 'fly', wind: 1, mood: 'excited' });
    s += FX.feathers(t, S('a21') + .3, 1010, 860, 7, 21);
  }
  // coin tallies (dual coding: 5, 2, 1)
  if (t > gave[0] && t < S('a18')) s += coinRow(OAK.bx, OAK.kidY - 300, 5, prog(t, gave[0] + .3, gave[0] + 1.3, Ease.lin));
  if (t > gave[1] && t < S('a18')) s += coinRow(OAK.hx, OAK.kidY - 290, 2, prog(t, gave[1] + .3, gave[1] + .9, Ease.lin));
  if (t > gave[2] && t < S('a18')) s += coinRow(cast.sammy, OAK.kidY - 190, 1, prog(t, gave[2] + .3, gave[2] + .6, Ease.lin));
  s += pouchArc(t, gave[0] - .5, footPos, [OAK.bx - 40, OAK.kidY - 120]) + pouchArc(t, gave[1] - .5, footPos, [OAK.hx - 20, OAK.kidY - 100], '#9fb6d8') + pouchArc(t, gave[2] - .5, footPos, [cast.sammy, OAK.kidY - 60], '#e0a0a0');
  return s;
}

trans(S('a00'), 'leaf', 1.2, { seed: 2 });
cut(S('a00'), t => {
  // crane down from the crown of the Old Oak to the morning scene
  const c = camKF(t, [[S('a00') - .4, [980, 140, .82]], [En('a00') + .3, [980, 560, 1.0]]], Ease.io);
  return { svg: oakScene(t, c, actOneCast(t), { flash: 1 }) + FX.segCard('Earlier this morning...', 'Three Little Pouches', prog(t, S('a00') - .1, En('a00') + .2, Ease.lin)) };
});
cut(S('a01'), t => oakScene(t, camKF(t, [[S('a01'), [980, 560, 1.0]], [En('a01'), [860, 640, 1.25]]]), actOneCast(t), { flash: 1 }));
cut(S('a02'), t => oakScene(t, camKF(t, [[S('a02'), [1290, 720, 1.45]], [En('a03'), [1300, 730, 1.55]]]), actOneCast(t), { flash: 1 }));
cut(S('a04') - 1.3, t => oakScene(t, camKF(t, [[S('a04') - 1.3, [780, 700, 1.7]], [En('a04'), [800, 690, 1.85]]]), actOneCast(t, { gLook: t < S('a04') ? [.3, -.8] : undefined }), { flash: 1 }));
// the five-second reach (wide: everybody waits)
cut(S('a05'), t => {
  let s = oakScene(t, camKF(t, [[S('a05'), [1000, 600, 1.05]], [En('a05'), [1010, 590, 1.1]]]), actOneCast(t), { flash: 1 });
  // little "...." patience dots over Grandpa
  const n = Math.floor(clamp((t - S('a05')) / 1.2) * 4);
  const dots = Math.max(1, n % 5);
  s += `<g opacity="${f2(env(t, S('a05') + .4, En('a05') - .2, .3, .3))}">${STYLE_V2 ? [...Array(dots)].map((_, i) => { const x = 560 + (i - (dots - 1) / 2) * 28; return `<circle cx="${f1(x + 2)}" cy="293" r="9" fill="${V2K.PAL.barkDk}" opacity=".35"/>` + GEO.seedDot(x, 290, 9, V2K.PAL.milk); }).join('') : txt(560, 300, '.'.repeat(dots), { size: 90, fill: '#fff7e6', sw: 10 })}</g>`;
  return s;
});
cut(S('a06'), t => oakScene(t, camKF(t, [[S('a06'), [790, 820, 2.4]], [En('a06'), [790, 810, 2.6]]]), actOneCast(t), { flash: 1 }));
cut(S('a07'), t => {
  let s = oakScene(t, camKF(t, [[S('a07'), [850, 700, 1.5]], [En('a07'), [900, 690, 1.45]]]), actOneCast(t), { flash: 1 });
  const p = prog(t, W('a07', 'entrust') - .1, W('a07', 'entrust') + .4, Ease.lin) * (1 - prog(t, En('a08') + 1.2, En('a08') + 1.6));
  s += FX.vocab(1430, 300, 'ENTRUST', 'to hand something to someone because you trust them', ICON.give(1), p, { w: 640 });
  return s;
});
cut(S('a08'), t => oakScene(t, camKF(t, [[S('a08'), [1450, 520, 1.8]], [S('a08') + .9, [1150, 700, 1.3]]]), actOneCast(t), { flash: 1 }) + FX.vocab(1430, 300, 'ENTRUST', 'to hand something to someone because you trust them', ICON.give(1), 1 - prog(t, En('a08') + 1.2, En('a08') + 1.6), { w: 640 }));
cut(S('a09'), t => oakScene(t, camKF(t, [[S('a09'), [1080, 660, 1.2]], [En('a13'), [1060, 650, 1.25]]]), actOneCast(t), { flash: 1 }));
cut(S('a14'), t => oakScene(t, camKF(t, [[S('a14'), [1030, 780, 2.0]], [En('a14'), [1030, 770, 2.15]]]), actOneCast(t), { flash: 1 }));
cut(S('a15'), t => {
  // mustard plant close-up in the middle of the line
  const cu = env(t, W('a15', 'mustard') - .5, W('a15', 'become') + .9, .7, .7);
  const c = mix([800, 700, 1.5], [570, 610, 3.2], cu);
  let s = oakScene(t, c, actOneCast(t), { flash: 1 });
  const lab = prog(t, W('a15', 'smallest') - .3, W('a15', 'smallest') + .2, Ease.lin) * (1 - prog(t, W('a15', 'become') + .4, W('a15', 'become') + .9));
  s += FX.parch(1380, 820, 620, 150, `<circle cx="-230" cy="0" r="7" fill="#c9961e" stroke="${OUT}" stroke-width="2"/><path d="M-230 -20 V-46" stroke="#c9961e" stroke-width="3"/>` + txt(40, -12, 'a mustard seed:', { size: 34, font: 'Nunito', fill: '#3b2719', stroke: false }) + txt(40, 34, 'one of the smallest seeds', { size: 34, font: 'Nunito', fill: '#6b3f12', stroke: false }), lab);
  return s;
});
cut(S('a16'), t => {
  let s = oakScene(t, camKF(t, [[S('a16'), [1200, 700, 1.35]], [En('a17'), [1180, 700, 1.4]]]), actOneCast(t), { flash: 1 });
  const p = prog(t, W('a16', 'five') - .2, W('a16', 'eight') + .3, Ease.lin);
  if (p > 0 && STYLE_V2) { // style 2: the sum is written on a printed card (ink on cream), the total in vermilion
    const parts = ['5', '+', '2', '+', '1', '=', '8']; let x = 960 - 3 * 90;
    s += `<g transform="translate(960 262) scale(${f2(popScale(clamp(p * 7)))}) translate(-960 -262)">${V2K.card(960, 262, 720, 224)}</g>`;
    parts.forEach((ch, i) => { const k = popScale(clamp(p * 7 - i)); if (k > 0) s += `<g transform="translate(${x + i * 90} 240) scale(${f2(k)})">${V2K.T(0, 0, ch, { size: 110, font: 'Caveat', fill: ch === '8' ? V2K.C.verm : V2K.C.brown })}</g>`; });
    s += `<g opacity="${f2(prog(t, W('a16', 'trust') - .2, W('a16', 'trust') + .3))}">${V2K.T(960, 330, 'coins entrusted', { size: 40, font: 'Nunito', fill: V2K.C.teal })}</g>`;
  } else if (p > 0) { const parts = ['5', '+', '2', '+', '1', '=', '8']; let x = 960 - 3 * 90; parts.forEach((ch, i) => { const k = popScale(clamp(p * 7 - i)); if (k > 0) s += `<g transform="translate(${x + i * 90} 240) scale(${f2(k)})">${txt(0, 0, ch, { size: 110, font: 'Caveat', fill: ch === '8' ? '#ffd84a' : '#fff7e6', sw: 12 })}</g>`; }); s += `<g opacity="${f2(prog(t, W('a16', 'trust') - .2, W('a16', 'trust') + .3))}">${txt(960, 330, 'coins entrusted', { size: 40, font: 'Nunito', fill: '#fff7e6', sw: 7 })}</g>`; }
  return s;
});
cut(S('a18'), t => oakScene(t, camKF(t, [[S('a18'), [1010, 760, 2.3]], [En('a19'), [1005, 760, 2.55]]]), actOneCast(t), { flash: 1 }) + FX.sparkles(t, 960, 760, 60, 5, 31));
cut(S('a20'), t => oakScene(t, camKF(t, [[S('a20'), [900, 680, 1.3]], [En('a21') + .4, [980, 620, 1.15]]]), actOneCast(t), { flash: 1 }));
cut(S('a22'), t => {
  let s = oakScene(t, camKF(t, [[S('a22'), [880, 650, 1.3]], [En('a24'), [960, 620, 1.1]]]), actOneCast(t), { flash: 1 });
  const p = env(t, S('a22') + 1.6, S('a22') + 3.3, .3, .3);
  const cv = (x, y, w) => STYLE_V2 ? V2K.slip(x, y, w, { size: 64, font: 'Caveat', weight: 700 }) : txt(x, y, w, { size: 64, font: 'Caveat', fill: '#fff7e6', sw: 8 });
  if (p > 0) s += `<g opacity="${f2(p)}">${cv(700, 360, 'Very.')}${t > S('a22') + 2.3 ? cv(880, 400, 'Slowly.') : ''}</g>`;
  return s;
});

// ───────── back to the present (square) ─────────
function presentCast(t, o = {}) {
  const arrive = prog(t, S('a25') + .2, S('a25') + 1.6, Ease.out);
  const gx = lerp(300, 820, arrive);
  const cast = { grandpa: gx + 240, sammy: 1200, felix: FEN_X, hazel: 540, benny: 400 };
  const lm = lookMap(t, cast, { felix: -1 });
  let s = '';
  s += A('benny', t, { x: lerp(-100, 400, arrive), y: 1015, s: .95, pose: o.bPose || 'idle', look: lm.benny });
  s += A('hazel', t, { x: lerp(60, 560, arrive), y: 1020, s: 1.0, pose: 'coins', look: t > S('a28') && t < En('a28') ? [-.8, 0] : lm.hazel, mood: 'happy', tilt: t > S('a28') && t < En('a28') ? -8 : 0 });
  const glint = env(t, S('a27') + 2.8, S('a27') + 3.5, .1, .4);
  s += A('grandpa', t, { x: gx, y: 1030, s: .85, pose: arrive < 1 ? 'walk' : 'idle', walkPhase: t * 1.4, pant: arrive >= 1 ? env(t, S('a26') - 1, S('a26') + 1.5, .2, .6) : 0, look: lm.grandpa, headDy: 0 });
  // twig and leaf from the "shortcut"
  if (arrive > .5) s += `<g transform="translate(${gx + 312 * .85 + 30} ${1030 - 196 * .85 - 80}) rotate(20)">${STYLE_V2 ? `<path d="M0 0 L30 -26 M14 -12 l10 6" stroke="${V2K.PAL.bark}" stroke-width="5" stroke-linecap="round"/>` + GEO.leaf(40, -34, .4, 52, V2K.PAL.sage) : `<path d="M0 0 L30 -26 M14 -12 l10 6" stroke="#6a4a2e" stroke-width="5"/><path d="M30 -26 q14 -16 26 -4 q-12 14 -26 4z" fill="#7ab85a" stroke="${OUT}" stroke-width="2.5"/>`}</g>`;
  if (glint > 0) s += FX.star(gx + 312 * .85 + 30, 1030 - 196 * .85 - 20, 14 * glint, glint);
  const pipPose = o.pipPose || (t > S('a30') && t < En('a30') ? 'hold' : 'offer');
  s += A('felix', t, { x: FEN_X, y: 1010, s: 1.05, f: -1, pose: o.fPose || (t > S('a33') && t < En('a33') ? 'lean' : 'paw'), mood: o.fMood || 'sly', look: lm.felix });
  s += A('sammy', t, { x: 1200, y: 1010, s: 1.05, pose: pipPose, lift: 1, look: lm.sammy, mood: o.pipMood || 'happy', coinGlow: .8, gasp: o.gasp || 0 });
  return s;
}
trans(S('a25'), 'fade', .8);
cut(S('a25'), t => {
  const lt = t - S('a25');
  const c = camKF(t, [[S('a25'), [1310, 880, 2.4]], [S('a25') + 1.2, [1310, 880, 2.4]], [En('a25'), [1150, 760, 1.15]]]);
  let s = squareScene(t, c, presentCast(t), { cart: { swingSpin: t } });
  // a shadow falls across the cart
  s += `<rect width="1920" height="1080" fill="#1a1006" opacity="${f2(.25 * env(lt, .2, 1.4, .4, .5))}"/>`;
  return s;
});
cut(S('a26'), t => squareScene(t, camKF(t, [[S('a26'), [1300, 740, 1.2]], [En('a26'), [1340, 740, 1.3]]]), presentCast(t), { cart: { swingSpin: t } }));
cut(S('a27'), t => squareScene(t, camKF(t, [[S('a27'), [1000, 760, 1.4]], [En('a28'), [900, 780, 1.35]]]), presentCast(t), { cart: { swingSpin: t } }));
cut(S('a29'), t => {
  const push = prog(t, W('a29', 'whose') - 1.2, W('a29', 'whose') + .4, Ease.io);
  let s = squareScene(t, mix([1000, 760, 1.3], [1100, 740, 1.75], push), presentCast(t), { cart: { swingSpin: t } });
  const q = env(t, W('a29', 'whose'), En('a29') + .8, .25, .4);
  if (q > 0) { const qw = textW('Whose coin is that?', 60, 'Fraunces', 900) + 80; s += `<g transform="translate(720 210) rotate(-2) scale(${f2(popScale(q))})">${STYLE_V2 ? V2K.chip(0, -8, qw, 100, { T: 8, r: 24 }) : `<rect x="${f1(-qw / 2)}" y="-58" width="${f1(qw)}" height="100" rx="50" fill="#fbf1d6" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/>`}${txt(0, 12, 'Whose coin is that?', { size: 60, fill: '#6b3f12', stroke: false })}</g>`; }
  return s;
});
cut(S('a30'), t => squareScene(t, camKF(t, [[S('a30'), [1230, 820, 1.9]], [En('a30'), [1230, 820, 2.0]]]), presentCast(t, { pipMood: 'excited' }), { cart: { swingSpin: t } }));
cut(S('a31'), t => {
  let s = squareScene(t, camKF(t, [[S('a31'), [1050, 760, 1.3]], [En('a32'), [1080, 760, 1.35]]]), presentCast(t, { pipMood: t > S('a32') - .9 ? 'think' : 'happy', gasp: t > S('a32') - .9 && t < S('a32') ? (Math.sin((t - S('a32')) * 12) > 0 ? .6 : 0) : 0 }), { cart: { swingSpin: t } });
  // learning visual: GIVE vs GIVE TO LOOK AFTER
  const p1 = prog(t, W('a31', 'give') - .1, W('a31', 'give') + .4, Ease.lin), p2 = prog(t, W('a31', 'after') - .4, W('a31', 'after') + .1, Ease.lin);
  const out = 1 - prog(t, En('a32') + .3, En('a32') + .7);
  s += FX.parch(560, 260, 640, 260, `<g transform="translate(-220 0)">${ICON.gift(1)}</g>` + txt(60, -40, 'GIVE it to you', { size: 44, fill: '#6b3f12', stroke: false }) + txt(60, 30, "→ it's yours", { size: 40, font: 'Nunito', fill: '#3b2719', stroke: false }), p1 * out);
  s += FX.parch(1360, 260, 700, 260, `<g transform="translate(-250 0)">${ICON.gloves(1)}</g>` + txt(60, -50, 'GIVE it to you', { size: 40, fill: '#6b3f12', stroke: false }) + txt(60, -4, 'TO LOOK AFTER', { size: 40, fill: '#2a86b8', stroke: false }) + txt(60, 54, "→ you take care of it", { size: 36, font: 'Nunito', fill: '#3b2719', stroke: false }), p2 * out);
  return s;
});
cut(S('a33'), t => {
  let s = squareScene(t, camKF(t, [[S('a33'), [1500, 740, 1.35]], [En('a33'), [1560, 740, 1.45]]]), presentCast(t), { cart: { swingSpin: t } });
  const p = prog(t, W('a33', 'possession') - .1, W('a33', 'possession') + .4, Ease.lin) * (1 - prog(t, En('a33') + .2, En('a33') + .6));
  s += FX.parch(700, 260, 760, 200, txt(0, -18, STYLE_V2 ? '“If it’s in my hands...' : "\"If it's in my hands...", { size: 46, fill: '#6b3f12', stroke: false, italic: true }) + txt(0, 46, STYLE_V2 ? '...it must be mine.”  Hmm?' : "...it must be mine.\"  Hmm?", { size: 46, fill: '#6b3f12', stroke: false, italic: true }), p, { rot: -2 });
  return s;
});
cut(S('a34'), t => squareScene(t, camKF(t, [[S('a34'), [1000, 760, 1.3]], [En('a34'), [960, 740, 1.15]]]), presentCast(t), { cart: { swingSpin: t } }));
cut(S('a35'), t => { // Benny to camera
  const c = [520, 760, 1.6];
  return squareScene(t, c, presentCast(t, { bPose: 'point' }).replace(/<g transform="translate\(400 1015\)/, '$&'), { cart: { swingSpin: t } });
});

// ═════════════ THE SEED LAB ═════════════
const LAB = { hx: 760, bx: 1090, py: 762, px: 520, kidY: 800, board: [1500, 380] };
function labScene(t, c, inner, front = '') { if (Array.isArray(inner)) { front = inner[1] + front; inner = inner[0]; } return world(c, [[.85, P('lab_back')], [1, inner + P('lab_bench') + front]]); }
function chalkText(x, y, s, size, reveal, o = {}) {
  if (reveal <= 0) return '';
  const id = uid('ck');
  const w = s.length * size * .55 + 40;
  const x0 = o.anchor === 'start' ? x : x - w / 2;
  return `<clipPath id="${id}"><rect x="${f1(x0 - 10)}" y="${f1(y - size * 1.1)}" width="${f1((w + 20) * clamp(reveal))}" height="${f1(size * 1.5)}"/></clipPath><g clip-path="url(#${id})"><text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Patrick Hand" font-size="${size}" fill="${o.col || '#f4f1e6'}" opacity=".93">${esc(s)}</text></g>`;
}
// style 2: the icon is redrawn in chalk tones of the label's colour (no CSS filter); style 1 keeps the grey filter
function chalkIcon(svg, reveal, tint) { return reveal <= 0 ? '' : STYLE_V2 ? `<g opacity="${f2(clamp(reveal))}">${V2K.chalk(svg, tint)}</g>` : `<g opacity="${f2(clamp(reveal))}" style="filter:grayscale(1) brightness(2.2) contrast(.8)">${svg}</g>`; }
const CK_OWN = STYLE_V2 ? STYLE.mix(STYLE.PAL.honeyLit, STYLE.PAL.milk, .35) : '#ffe9a0', CK_STW = STYLE_V2 ? STYLE.mix(STYLE.PAL.tealLit, STYLE.PAL.milk, .5) : '#bfe6ff';
function boardContent(t) {
  const flipT = S('s12') + 1.1;
  if (t < flipT + .25) {
    const r1 = prog(t, W('s01', 'today') - .2, W('s01', 'experiment') + .3, Ease.lin), r2 = prog(t, W('s01', 'owner') - .1, W('s01', 'steward') + .4, Ease.lin);
    return chalkText(0, -70, "Today's experiment:", 46, r1) + chalkText(0, 20, 'OWNER', 70, r2 * 2, { col: CK_OWN }) + chalkText(0, 80, 'or', 40, r2 * 2 - .6) + chalkText(0, 146, 'STEWARD?', 70, r2 * 2 - 1, { col: CK_STW });
  }
  const a = prog(t, flipT + .3, flipT + 1.4, Ease.lin), b = prog(t, flipT + 1.6, flipT + 3.2, Ease.lin);
  let s = `<path d="M0 -150 V160" stroke="#f4f1e6" stroke-width="3" opacity=".5"/>`;
  s += chalkIcon(`<g transform="translate(-130 -92)">${ICON.crown(1)}</g>`, a * 2, CK_OWN) + chalkText(-130, -10, 'OWNER', 52, a * 2 - .4, { col: CK_OWN });
  s += chalkText(-130, 40, 'the one it truly', 30, a * 2.4 - 1) + chalkText(-130, 74, 'belongs to', 30, a * 2.4 - 1.2);
  s += chalkIcon(`<g transform="translate(130 -92)">${ICON.gloves(1)}</g>`, b * 2, CK_STW) + chalkText(130, -10, 'STEWARD', 52, b * 2 - .4, { col: CK_STW });
  s += chalkText(130, 36, 'someone trusted to', 27, b * 2.6 - 1) + chalkText(130, 66, 'take care of what', 27, b * 2.6 - 1.15) + chalkText(130, 96, 'belongs to', 27, b * 2.6 - 1.3) + chalkText(130, 126, 'someone else', 27, b * 2.6 - 1.45);
  // goalie doodle
  const g = prog(t, S('s15'), S('s15') + 1.2, Ease.lin);
  if (g > 0) s += `<g opacity="${f2(g)}" transform="translate(-130 136)"><path d="M-30 -30 v40 M-15 -30 v40 M0 -30 v40 M15 -30 v40 M30 -30 v40 M-44 -16 h88 M-44 -2 h88" stroke="#f4f1e6" stroke-width="1.5" opacity=".55" fill="none"/><path d="M-46 12 V-32 H46 V12" stroke="#f4f1e6" stroke-width="4" fill="none"/><circle cx="24" cy="2" r="12" fill="#2f4a3a" stroke="#f4f1e6" stroke-width="3"/><path d="M24 -4 l5 3.5 -2 6 h-6 l-2 -6z" fill="#f4f1e6"/></g>`;
  return s;
}
// style 2: the mud tray as flat planes (wood box, lit rim, shaded right side, a wet mud top with a sheen)
function mudTrayV2() {
  const { PAL, dk, lit } = V2K, bx = 'M-90 0 L-80 -26 H80 L90 0Z';
  return `<g transform="translate(1260 768)"><path d="${bx}" fill="${PAL.wood}"/><path d="M40 0 L50 -26 H80 L90 0Z" fill="${dk(PAL.wood, .18)}"/><path d="M-90 0 L-80 -26 H-66 L-74 0Z" fill="${lit(PAL.wood, .12)}"/><path d="M-84 -20 H84 L82 -26 H-82Z" fill="${lit(PAL.wood, .22)}"/>` +
    `<ellipse cx="0" cy="-26" rx="78" ry="10" fill="${PAL.barkDk}"/><ellipse cx="-14" cy="-28" rx="40" ry="4" fill="${lit(PAL.bark, .12)}" opacity=".7"/></g>`;
}
function labCast(t, o = {}) {
  const cast = { hazel: LAB.hx, benny: LAB.bx, sammy: LAB.px, grandpa: 330 };
  const lm = lookMap(t, cast, { hazel: 1, benny: -1, sammy: 1 });
  let s = '';
  // chalkboard
  const flipT = S('s12') + 1.1;
  const flip = clamp((t - flipT) / .5);
  s += chalkboard(LAB.board[0], LAB.board[1], 600, 380, flip > .5 || flip === 0 ? boardContent(t) : '', flip > 0 && flip < 1 ? flip : 0);
  s += brassBell(400, 762, t > S('s00') + .1 && t < S('s00') + 2 ? t - (S('s00') + .1) : 0, 1);
  // mud tray on the bench
  s += STYLE_V2 ? mudTrayV2() : `<g transform="translate(1260 768)"><path d="M-90 0 L-80 -26 H80 L90 0Z" fill="#8a5a30" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-26" rx="78" ry="10" fill="#5a3a20"/></g>`;
  // Hazel (goggles for no reason)
  const hPose = t > S('s05') && t < S('s06') + .7 ? 'book' : t > S('s06') + .7 && t < En('s07') + 1 ? 'hug' : t > S('s18') ? 'clip' : 'point';
  s += A('hazel', t, { x: LAB.hx, y: LAB.kidY, s: 1.0, pose: hPose, goggles: true, look: lm.hazel, mood: t > S('s06') + .6 && t < En('s07') ? 'gasp' : (t > S('s18') ? 'wonder' : 'happy') });
  // Benny + whistle juggling
  const jt = t - S('s03');
  let wh = '', bPose = t > S('s02') && t < S('s03') ? 'whistle' : (jt > 0 && jt < 3) ? 'whistle' : t > S('s04') && t < En('s04') ? 'shrug' : t > S('s06') && t < S('s06') + .8 ? 'reach' : t > S('s15') && t < En('s15') ? 'goalie' : 'idle';
  if (jt > 0 && jt < 3) {
    const hand = [LAB.bx + 64, LAB.kidY - 150];
    const p = kf(jt, [[0, hand], [.7, [hand[0] - 20, 420]], [1.0, hand], [1.6, [hand[0] + 10, hand[1] - 40]], [2.0, [LAB.bx - 60, LAB.kidY - 120]], [2.4, [1270, 740]], [3, [1270, 745]]]);
    const rot = jt * 720 * (jt < 2.4 ? 1 : 0);
    wh = `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f2(rot)})">${ICON.whistle(.7)}</g>`;
    if (jt > 2.4) wh += `<g transform="translate(1260 742)">${[...Array(8)].map((_, i) => { const a = -Math.PI * (i + .5) / 8, d = (jt - 2.4) * 160; return `<circle cx="${f1(Math.cos(a) * d)}" cy="${f1(Math.sin(a) * d * .8 + (jt - 2.4) * (jt - 2.4) * 300)}" r="7" fill="${STYLE_V2 ? V2K.PAL.barkDk : '#5a3a20'}" opacity="${f2(1 - (jt - 2.4) * 1.5)}"/>`; }).join('')}</g>`;
  }
  const behind = jt > 1.6 && jt < 2.1;
  if (behind) s += wh;
  s += A('benny', t, { x: LAB.bx, y: LAB.kidY + 6, s: .98, f: -1, pose: bPose, prop: !(jt > 0 && jt < 3) && t < S('s04'), look: lm.benny, mood: bPose === 'shrug' ? 'cocky' : 'happy', bulbs: 0 });
  if (!behind) s += wh;
  // muddy whistle resting in the tray afterwards
  if (jt >= 3) s += `<g transform="translate(1270 748) rotate(70)">${ICON.whistle(.6)}</g><path d="M1250 740 q10 -8 20 0" stroke="${STYLE_V2 ? V2K.PAL.barkDk : '#5a3a20'}" stroke-width="6"${STYLE_V2 ? ' stroke-linecap="round"' : ''}/>`;
  // Sammy on the bench
  s += A('sammy', t, { x: LAB.px, y: LAB.py, s: 1.0, pose: 'hold', lift: .7, coinGlow: .6, look: lm.sammy, mood: t > S('s19') && t < En('s19') ? 'wonder' : t > S('s11') && t < En('s11') ? 'think' : 'happy', tagOnCoin: t > S('s18') + 1.4 ? 1 : 0, tagOnBeak: t > S('s18') + 5.4 ? 1 : 0 });
  // Grandpa at the left
  const fr = A('grandpa', t, { x: 20, y: 1090, s: .72, look: o.gLook || (t > S('s08') && t < En('s10') ? [0, 0] : lm.grandpa) });
  return [s, fr];
}
trans(S('s00'), 'leaf', 1.2, { seed: 4 });
cut(S('s00'), t => labScene(t, [960, 600, 1.0], labCast(t)) + FX.segCard('Experiment time', 'The Seed Lab', prog(t, S('s00') - .1, En('s00') + .2, Ease.lin)));
cut(S('s01'), t => labScene(t, camKF(t, [[S('s01'), [1100, 560, 1.12]], [En('s01'), [1200, 520, 1.25]]]), labCast(t)));
cut(S('s02'), t => labScene(t, camKF(t, [[S('s02'), [1080, 620, 1.4]], [En('s04'), [1120, 600, 1.35]]]), labCast(t)));
cut(S('s05'), t => labScene(t, camKF(t, [[S('s05'), [640, 640, 1.6]], [En('s05'), [660, 640, 1.75]]]), labCast(t)));
cut(S('s06'), t => labScene(t, camKF(t, [[S('s06'), [1010, 610, 1.1]], [En('s07'), [1010, 610, 1.12]]]), labCast(t)));
// style 2: while the two question cards are up (s08-s10) the camera pulls back a little and lifts, so the kids' heads sit
// below the cards (style 1's framing put Hazel's face behind the "Library book" card); its right edge stops short of the
// chalkboard's writing, and the THINK cloud sits over the bench front instead of over the kids
const QCAM = [536, 612, 1.29];
cut(S('s08'), t => {
  let s = labScene(t, STYLE_V2 ? camKF(t, [[S('s08'), [420, 760, 1.6]], [W('s08', 'whistle') - 1.3, [432, 754, 1.58]], [W('s08', 'whistle') + .15, QCAM], [En('s08'), [538, 611, 1.29]]]) : camKF(t, [[S('s08'), [420, 760, 1.6]], [En('s08'), [460, 740, 1.5]]]), labCast(t));
  const p = prog(t, W('s08', 'whistle') - .3, W('s08', 'whistle') + .2, Ease.lin), p2 = prog(t, W('s08', 'library') - .3, W('s08', 'library') + .2, Ease.lin);
  s += qPanels(t, p, p2, 0);
  return s;
});
function qPanels(t, p, p2, ans) {
  let s = '';
  const mud = STYLE_V2 ? `<ellipse cx="0" cy="40" rx="120" ry="26" fill="${V2K.PAL.bark}"/><ellipse cx="0" cy="34" rx="100" ry="18" fill="${V2K.lit(V2K.PAL.bark, .1)}"/><ellipse cx="-30" cy="30" rx="44" ry="5" fill="${V2K.lit(V2K.PAL.bark, .24)}" opacity=".7"/>` : `<ellipse cx="0" cy="40" rx="120" ry="26" fill="#6a4426"/><ellipse cx="0" cy="34" rx="100" ry="18" fill="#7a5434"/>`;
  s += FX.parch(560, 250, 480, 300, mud + `<g transform="translate(0 6) rotate(70)">${ICON.whistle(.8)}</g>` + txt(0, -96, "Benny's whistle", { size: 38, fill: '#6b3f12', stroke: false }) + (ans > 0 ? `<g opacity="${f2(ans)}">${`<g transform="translate(-150 112) scale(.4)">${ICON.crown(1)}</g>`}${txt(20, 124, "Owner: Benny", { size: 34, font: 'Nunito', fill: '#2a86b8', stroke: false })}</g>` : ''), p);
  s += FX.parch(1360, 250, 480, 300, mud + `<g transform="translate(0 4) rotate(-80) scale(.8)">${ICON.book(1)}</g>` + txt(0, -96, 'Library book', { size: 38, fill: '#6b3f12', stroke: false }) + (ans > 0 ? `<g opacity="${f2(ans)}">${`<g transform="translate(-170 112) scale(.4)">${ICON.crown(1)}</g>`}${txt(20, 124, 'Owner: the library', { size: 34, font: 'Nunito', fill: '#2a86b8', stroke: false })}</g>` : ''), p2);
  return s;
}
cut(S('s09'), t => {
  let s = labScene(t, STYLE_V2 ? [538, 611, 1.29] : [460, 740, 1.5], labCast(t));
  s += qPanels(t, 1, 1, 0);
  const fr = (t - S('s09')) / (En('s09') - S('s09'));
  s += FX.think(STYLE_V2 ? 1040 : 960, STYLE_V2 ? 900 : 760, B('s09').prompt, prog(t, S('s09'), S('s09') + .4, Ease.lin), fr);
  return s;
});
cut(S('s10'), t => {
  let s = labScene(t, camKF(t, STYLE_V2 ? [[S('s10'), [538, 611, 1.29]], [En('s10'), [542, 606, 1.28]]] : [[S('s10'), [460, 740, 1.5]], [En('s10'), [520, 720, 1.4]]]), labCast(t));
  const out = 1 - prog(t, En('s10') - .1, En('s10') + .4);
  s += qPanels(t, out, out, prog(t, W('s10', 'whistle') - .1, W('s10', 'library') + .3, Ease.lin));
  return s;
});
cut(S('s11'), t => labScene(t, camKF(t, [[S('s11'), [640, 640, 1.6]], [En('s12'), [1000, 600, 1.1]]]), labCast(t)));
// the board flips: OWNER / STEWARD (hold to read twice)
cut(S('s12') + 1.0, t => labScene(t, camKF(t, [[S('s12') + 1.0, [1300, 520, 1.3]], [S('s12') + 2.0, [1500, 400, 1.75]], [En('s13'), [1500, 400, 1.8]]]), labCast(t)));
cut(S('s14'), t => {
  let s = labScene(t, camKF(t, [[S('s14'), [700, 640, 1.2]], [En('s14'), [740, 620, 1.25]]]), labCast(t));
  const p = prog(t, W('s14', 'hands') - .2, W('s14', 'hands') + .3, Ease.lin) * (1 - prog(t, En('s14') - .2, En('s14') + .3));
  s += FX.parch(560, 220, 700, 170, txt(0, -10, 'In my hands  ≠  mine', { size: 52, fill: '#6b3f12', stroke: false }) + txt(0, 46, '(I might be the STEWARD)', { size: 32, font: 'Nunito', fill: '#2a86b8', stroke: false }), p);
  return s;
});
cut(S('s15'), t => labScene(t, camKF(t, [[S('s15'), [1250, 560, 1.3]], [En('s16'), [1300, 540, 1.35]]]), labCast(t)));
cut(S('s17'), t => labScene(t, camKF(t, [[S('s17'), [700, 640, 1.35]], [En('s17'), [960, 560, 1.0]]]), labCast(t)));
// tags fall everywhere: lab → whole town → Sammy
function tagRain(t, t0, seed, n, area, land) {
  let s = ''; const r = R(seed);
  for (let i = 0; i < n; i++) {
    const x0 = area[0] + r() * area[2], delay = r() * 2.2, dur = 2.4 + r() * 1.2, sw = r() * 6.28;
    const u = clamp((t - t0 - delay) / dur); if (u <= 0) continue;
    const y = area[1] - 80 + u * (area[3] + 160), x = x0 + Math.sin(u * 6 + sw) * 50;
    s += godTag(x, y, .55, Math.sin(u * 8 + sw) * 25, { op: clamp(u * 5) * (1 - clamp((u - .9) * 10)) });
  }
  for (const [x, y, sc, at, rot] of land) { const u = prog(t, t0 + at - .6, t0 + at, Ease.out); if (u > 0) s += godTag(x, y - (1 - u) * 200, sc, rot + (1 - u) * 30, { op: clamp(u * 3) }); }
  return s;
}
cut(S('s18'), t => {
  const lt = t - S('s18');
  if (lt < 2.6) {
    let s = labScene(t, [900, 600, 1.05], labCast(t), tagRain(t, S('s18'), 3, 12, [0, -100, 1900, 1000], [[LAB.hx + 40, LAB.kidY - 110, .5, 1.6, -10], [LAB.bx + 10, LAB.kidY - 260, .45, 2.2, 12]]));
    return s;
  }
  if (lt < 5.2) {
    const c = camKF(lt, [[2.6, [1100, 520, 1.05]], [5.2, [1100, 560, .82]]]);
    const land = [[1460, 520, .9, 3.0, 8], [380, 200, .9, 3.4, -6], [520, 620, .8, 3.8, 10], [1720, 560, .8, 4.2, -8], [200, 120, .8, 4.6, 0], [900, 160, .9, 4.4, 6]];
    return world(c, [[1, P('sq_back') + P('sq_mid') + tagRain(t, S('s18') + 2.4, 7, 22, [-300, -200, 2600, 1200], land.map(([x, y, s2, a, r2]) => [x, y, s2, a - 2.4 + .3, r2]))], [1.25, P('sq_front')]]);
  }
  return labScene(t, camKF(lt, [[5.2, [560, 640, 1.8]], [6, [560, 650, 2.0]]]), labCast(t));
});
cut(S('s19'), t => labScene(t, camKF(t, [[S('s19'), [560, 650, 2.0]], [En('s19'), [560, 650, 2.15]]]), labCast(t)));
cut(S('s20'), t => labScene(t, camKF(t, [[S('s20'), [420, 700, 1.4]], [En('s20'), [380, 700, 1.5]]]), labCast(t)));
