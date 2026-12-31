// EP002 shot list, part E: Steward Challenge, Seed Recap, the Memory Verse Song (Proverbs 16:16, a waltz),
// the night workshop + the NEXT TIME teaser for Episode 3, the Grown-Ups' Moment, and the end card.
// Pacing: calm (average shot well over 4 s; the teaser cuts every 2-3 s); cameras only drift and ease.
(function () {
  'use strict';

  // ═════════════ shared bits for this part ═════════════
  const CREAM = '#fff7e2', INK = '#3b2719', BROWN = '#6b3f12', TEAL = '#2f6b8f', GOLD = '#ffe08a', TERRA = '#b8582e';
  const ramp = (t, a, d = .5, e = Ease.io) => prog(t, a, a + d, e);
  // Ease.back is a hair above 0 at x = 0 (floating point), which would show things before their time: pin the ends
  const EB = x => x <= 0 ? 0 : x >= 1 ? 1 : Ease.back(x);
  // cream pill with dark lettering, sized to its words
  function pillText(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900;
    const w = textW(text, size, font, wt, o.ls || 0, o.italic) + (o.pad || 64), h = size * 1.62;
    const op = o.op === undefined ? 1 : o.op; if (op <= 0) return '';
    return `<g opacity="${f2(op)}"><rect x="${f1(x - w / 2 + 5)}" y="${f1(y - h / 2 + 7)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${OUT}" opacity=".25"/><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${o.bg || CREAM}" stroke="${OUT}" stroke-width="5"/>${txt(x, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}><circle cy="6" r="${r}" fill="${OUT}" opacity=".22"/><circle r="${r}" fill="${o.bg || CREAM}" stroke="${OUT}" stroke-width="5"/><circle r="${r - 9}" fill="none" stroke="#e6cf9e" stroke-width="3"/>${inner}</g>`;
  }
  // the Little Oak leaf emblem (Episode 1's end card)
  function leafEmblem(s = 1) {
    return `<g transform="scale(${s})"><circle r="120" fill="url(#gGold)" stroke="${OUT}" stroke-width="7"/><circle r="100" fill="#fbf1d6" stroke="#c9961e" stroke-width="4"/>` +
      `<g transform="translate(-6 -6) rotate(-18)"><path d="M0 70 V-74" stroke="#4f7a32" stroke-width="7"/><path d="M0 -84 C16 -84 22 -70 16 -60 C34 -64 42 -48 30 -38 C48 -38 54 -18 38 -10 C56 -6 58 16 40 20 C52 30 46 50 26 44 C22 56 8 62 0 60 C-8 62 -22 56 -26 44 C-46 50 -52 30 -40 20 C-58 16 -56 -6 -38 -10 C-54 -18 -48 -38 -30 -38 C-42 -48 -34 -64 -16 -60 C-22 -70 -16 -84 0 -84Z" fill="#7ab85a" stroke="${OUT}" stroke-width="4.5"/><path d="M0 -60 V56 M0 -30 L22 -44 M0 -30 L-22 -44 M0 0 L28 -10 M0 0 L-28 -10 M0 26 L22 18 M0 26 L-22 18" stroke="#4f7a32" stroke-width="3.5" fill="none"/></g><g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g></g>`;
  }
  // a sawn tree stump: (x, y) = centre of the top face
  function stump(x, y, w = 200, h = 130) {
    const ry = w * .17;
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">${shadow(0, h + 4, w * .72, 16, .6)}`;
    s += `<path d="M${-w / 2} 0 V${h - 10} Q${-w / 2 - 26} ${h + 6} ${-w / 2 - 34} ${h + 8} H${w / 2 + 34} Q${w / 2 + 26} ${h + 6} ${w / 2} ${h - 10} V0Z" fill="#8a5a34" stroke="${OUT}" stroke-width="5"/>`;
    s += `<path d="M${-w * .3} ${ry} V${h - 6} M${-w * .05} ${ry + 4} V${h} M${w * .22} ${ry + 2} V${h - 4}" stroke="#6e4426" stroke-width="5"/><path d="M${-w / 2 + 10} 10 V${h - 14}" stroke="#b07a44" stroke-width="6" opacity=".6"/>`;
    s += `<ellipse rx="${w / 2}" ry="${f1(ry)}" fill="#e0b47a" stroke="${OUT}" stroke-width="5"/><ellipse rx="${f1(w * .33)}" ry="${f1(ry * .64)}" fill="none" stroke="#b9854c" stroke-width="3"/><ellipse rx="${f1(w * .17)}" ry="${f1(ry * .33)}" fill="none" stroke="#b9854c" stroke-width="3"/>`;
    return s + `</g>`;
  }

  // ═════════════ STEWARD CHALLENGE (Turnip's Trading Post steps, morning) ═════════════
  const ST = { hazel: [640, 1000], benny: [960, 944], sammy: [1240, 882], door: 1100 };
  const tDoor = W('k04', 'honest') - .25;              // Mrs. Turnip opens the door on "honest shopkeepers"
  const tSock = S('k01') + 3.4;                       // the sock lands (plop)
  function stepsShot(t, c, inner, front = '') {
    const open = prog(t, tDoor, tDoor + .5, Ease.out);
    return SETS.ep2.scene('steps', t, c, inner, { open, ring: t > tDoor ? t - tDoor : undefined, front });
  }
  function chalCast(t) {
    const cast = { hazel: ST.hazel[0], benny: ST.benny[0], sammy: ST.sammy[0] };
    const lm = lookMap(t, cast);
    let s = '';
    // Mrs. Turnip peeks out of the open door, beaming, on "honest shopkeepers"
    const tp = prog(t, tDoor + .15, tDoor + .65, EB);
    if (tp > 0) s += A('turnip', t, { x: ST.door, y: 822 + (1 - tp) * 30, s: .92, look: [0, .1] }) + (t < tDoor + 1.6 ? FX.sparkles(t, ST.door, 640, 120, 5, 41) : '');
    // Hazel (street): points at the card while she explains, ticks her clipboard during the card hold
    const hz = between(t, S('k02') - .2, W('k02', 'ask')) ? 'point' : between(t, S('k03'), En('k03')) ? 'tap' : 'clip';
    const hm = between(t, W('k04', 'string'), W('k04', 'string') + 1.1) ? 'joy' : between(t, W('k05', 'just') - .1, En('k05') + .6) ? 'worried' : 'happy';
    s += A('hazel', t, { x: ST.hazel[0], y: ST.hazel[1], s: 1.05, pose: hz, mood: hm, look: hz === 'tap' ? [.4, .5] : lm.hazel });
    // Benny (first step): holds up the tag, the sock and a coin, drops the sock, then gives thanks
    let bp = 'idle', bm = 'happy';
    const raised = between(t, S('k01') - .25, En('k01') + .25);
    if (raised) { bp = 'goalie'; bm = t > W('k01', 'no') - .1 ? 'cocky' : 'happy'; }
    if (between(t, S('k04'), W('k04', 'coins') - .1)) { bp = 'pray'; bm = 'joy'; }
    else if (between(t, W('k04', 'coins') - .1, W('k04', 'page') - .3)) bp = 'point';
    else if (between(t, W('k04', 'page') - .3, En('k04') + .2)) { bp = 'excited'; bm = 'joy'; }
    if (t > S('k05')) { bp = t > W('k05', 'just') + .15 ? 'shrug' : 'idle'; bm = 'skeptic'; }
    const bl = t > S('k05') ? look(ST.benny[0], 1, ST.sammy[0], -.1) : (bp === 'pray' || bp === 'excited') ? [0, 0] : lm.benny;
    s += A('benny', t, { x: ST.benny[0], y: ST.benny[1], s: .95, pose: bp, mood: bm, look: bl });
    if (raised) {
      const k = .95, nh = [ST.benny[0] + 84 * k, ST.benny[1] - 192 * k], fh = [ST.benny[0] - 80 * k, ST.benny[1] - 190 * k];
      s += PROP.priceTag(nh[0] + 4, nh[1] - 4, .46, '3\nCOINS', { t, string: 54 }) + coin(nh[0] - 6, nh[1] - 16, 15, { glow: .5 });
      if (t < tSock - .38) s += PROP.sock(fh[0] - 8, fh[1] + 6, .5, -16 + Math.sin(t * 3) * 6);
    }
    // the dropped sock tumbles onto the step and stays there
    if (t >= tSock - .38 && t < S('k02') + 30) {
      const u = clamp((t - (tSock - .38)) / .38), k = .95;
      const x0 = ST.benny[0] - 80 * k - 8, y0 = ST.benny[1] - 190 * k + 6, x1 = ST.benny[0] - 150, y1 = ST.benny[1] - 10;
      s += PROP.sock(lerp(x0, x1, u), lerp(y0, y1, u * u), .5, lerp(-16, 96, u));
      if (t >= tSock && t < tSock + 1.2) s += FX.dust(t, tSock, x1, y1 + 10, 4, 12);
    }
    // Sammy (second step): faces Benny; in k05 he presents his pebble, one more time
    let sp = 'stand', sm = 'happy', sl = lm.sammy, item = null, lift = .3, lid = 0, tilt = 0;
    if (t > S('k04')) sm = 'excited';
    if (t > S('k05') - .1) {
      sp = 'present'; item = `<g transform="translate(6 -6)">${ICON.pebble(.62)}</g>`; sm = 'determined';
      lift = .2 + .5 * prog(t, W('k05', 'pebble') - .3, W('k05', 'pebble') + .3, EB);
      sl = [.1, -.1];
      if (t > W('k05', 'just') - .1) { sm = 'happy'; lid = .34; sl = [-.25, 0]; tilt = -6; }
    }
    s += A('sammy', t, { x: ST.sammy[0], y: ST.sammy[1], s: 1.05, f: -1, pose: sp, mood: sm, look: sl, item, lift, lid, tilt });
    return s;
  }
  trans(S('k00'), 'leaf', 1.1, { seed: 12 });
  // k00-k01: the challenge badge, then Benny shows the No-Money Game kit
  cut(S('k00'), t => {
    const c = camKF(t, [[S('k00'), [1060, 548, 1.0]], [S('k01') - .2, [1060, 552, 1.0]], [S('k01') + 2.2, [990, 700, 1.32]], [En('k01') + .4, [985, 705, 1.36]]]);
    let s = stepsShot(t, c, chalCast(t));
    // the badge pops big, then tucks into the corner while Benny talks
    const p = prog(t, S('k00') + .1, S('k00') + .7, Ease.lin), mv = prog(t, S('k01') - .1, S('k01') + .7, Ease.io);
    if (p > 0) s += `<g transform="translate(${f1(lerp(960, 1610, mv))} ${f1(lerp(480, 200, mv))}) scale(${f2(lerp(1, .46, mv))})">${FX.badge(0, 0, 'THIS WEEK\'S', 'STEWARD CHALLENGE', p, t)}</g>` + (mv < .5 ? FX.sparkles(t, 960, 480, 380, 12, 61) : '');
    // "the No-Money Game" title tag under Benny's kit
    const g = pop(t, W('k01', 'no') - .15, .5);
    if (g > 0) s += `<g transform="translate(900 1002) rotate(-2) scale(${f2(popScale(g))})">${pillText(0, 0, 'The No-Money Game', { size: 46, col: BROWN })}</g>`;
    return s;
  });
  // k02-k03: Hazel's WHEN / I WILL card (implementation intention)
  function whenCard(t) {
    const X = 1420, p = pop(t, W('k02', 'when') - .25, .55);
    if (p <= 0) return '';
    let inner = '';
    const L = -400;  // card-local left edge of the text column
    const r1 = pop(t, W('k02', 'when') - .1, .45), r2 = pop(t, W('k02', 'ask') - .2, .45), r3 = pop(t, W('k02', 'if') - .15, .45), r4 = pop(t, W('k02', 'trade') - .2, .5);
    if (r1 > 0) inner += `<g opacity="${f2(r1)}"><rect x="${L}" y="-238" width="178" height="66" rx="33" fill="${TEAL}" stroke="${OUT}" stroke-width="4"/>${txt(L + 89, -193, 'WHEN', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 })}${txt(L + 200, -191, 'I see a price tag,', { size: 44, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 420 })}</g>` + PROP.priceTag(330, -290, .34, '?', { t, string: 40 });
    if (r2 > 0) inner += `<g opacity="${f2(r2)}"><rect x="${L}" y="-138" width="200" height="66" rx="33" fill="${TERRA}" stroke="${OUT}" stroke-width="4"/>${txt(L + 100, -93, 'I WILL', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 })}${txt(L + 222, -91, 'ask my grown-up:', { size: 44, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 400 })}</g>`;
    if (r3 > 0) inner += `<g opacity="${f2(r3)}">${txt(0, 6, '“What would we trade', { size: 54, font: 'Fraunces', weight: 800, fill: BROWN, stroke: false, max: 780 })}${txt(0, 74, 'if there were no money?”', { size: 54, font: 'Fraunces', weight: 800, fill: BROWN, stroke: false, max: 780 })}</g>`;
    if (r4 > 0) {
      // barter goods: what we could trade instead
      const goods = [PROP.acornPile(0, 0, .36, 5), PROP.berryBasket(0, 0, .34), PROP.featherBundle(0, 0, .3)];
      goods.forEach((g, i) => { const q = popScale(clamp(r4 * 2.2 - i * .5)); if (q > 0) inner += `<g transform="translate(${-220 + i * 220} 196) scale(${f2(q)})">${g}</g>`; });
      if (r4 > .6) inner += txt(-110, 170, '?', { size: 54, font: 'Fraunces', fill: '#c9961e', stroke: false }) + txt(110, 170, '?', { size: 54, font: 'Fraunces', fill: '#c9961e', stroke: false });
    }
    return FX.parch(X, 430, 880, 640, inner, p);
  }
  cut(S('k02'), t => {
    const c = camKF(t, [[S('k02'), [1300, 545, 1.0]], [En('k03'), [1290, 548, 1.03]]], Ease.sine);
    let s = stepsShot(t, c, chalCast(t)) + whenCard(t);
    // the card's hold: a tick appears, "this week!"
    const tk = pop(t, S('k03') + .2, .5);
    if (tk > 0) s += `<g transform="translate(1690 680) rotate(-8) scale(${f2(popScale(tk))})">${pillText(0, 0, 'This week!', { size: 38, bg: GOLD, col: BROWN })}</g>`;
    return s;
  });
  // k04: thank God together for coins, honest shopkeepers, and never needing string; journal page 2
  cut(S('k04'), t => {
    const c = camKF(t, [[S('k04'), [1080, 640, 1.14]], [En('k04'), [1060, 630, 1.2]]], Ease.sine);
    let s = stepsShot(t, c, chalCast(t));
    const fade = 1 - prog(t, W('k04', 'page') - .55, W('k04', 'page') - .15);
    if (fade > 0) {
      const h = pop(t, W('k04', 'thank') - .1, .5);
      if (h > 0) s += pillText(960, 88, 'Thank God together for...', { size: 56, font: 'Caveat', weight: 700, bg: '#3a2214', col: GOLD, op: Math.min(h, fade) });
      const items = [
        ['coins', 'coins', coin(0, 0, 36, { glow: .3 })],
        ['honest', 'honest shopkeepers', `<g transform="translate(0 44)">${CH.turnip({ x: 0, y: 0, s: .36, t })}</g>`],
        ['string', 'never needing string!', PROP.stringBall(0, -4, .82, { end: false })],
      ];
      items.forEach(([w, lab, ic], i) => {
        const q = pop(t, W('k04', w) - .15, .45); if (q <= 0) return;
        const x = 520 + i * 440;
        s += `<g opacity="${f2(fade)}">${chip(x, 236, 74, ic, q)}${pillText(x, 360, lab, { size: 34, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) })}</g>`;
      });
    }
    // the Steward's Seed Journal, page two
    const j = pop(t, W('k04', 'page') - .3, .6);
    if (j > 0) {
      let b = `<path d="M-330 -170 Q-170 -196 0 -168 Q170 -196 330 -170 V170 Q170 146 0 172 Q-170 146 -330 170Z" fill="#fff7e2" stroke="${OUT}" stroke-width="6"/><path d="M0 -168 V172" stroke="${OUT}" stroke-width="4"/><path d="M-330 170 Q-170 146 0 172 Q170 146 330 170 L330 186 Q170 162 0 188 Q-170 162 -330 186Z" fill="#c98f5a" stroke="${OUT}" stroke-width="4"/>`;
      b += txt(-166, -110, 'The No-Money', { size: 40, font: 'Caveat', weight: 700, fill: BROWN, stroke: false }) + txt(-166, -66, 'Game', { size: 40, font: 'Caveat', weight: 700, fill: BROWN, stroke: false });
      b += PROP.priceTag(-166, -40, .4, '?', { string: 30 });
      [[-90], [-20], [50]].forEach(([y], i) => b += `<rect x="48" y="${y - 22}" width="36" height="36" rx="6" fill="#fff" stroke="${OUT}" stroke-width="3.5"/><path d="M104 ${y} h${[170, 150, 120][i]}" stroke="#c9b48a" stroke-width="5"/>`);
      b += `<path d="M54 ${-108} l10 14 l20 -26" stroke="#4f8a3e" stroke-width="7" fill="none" opacity="${f2(prog(t, W('k04', 'journal') - .1, W('k04', 'journal') + .3))}"/>`;
      b += txt(166, 118, 'page 2', { size: 38, font: 'Caveat', weight: 700, fill: TEAL, stroke: false });
      s += `<g transform="translate(960 330) rotate(${f2((1 - Math.min(1, j)) * -8)}) scale(${f2(.86 * popScale(Math.min(1, j)))})">${b}</g>`;
      if (j > .6) s += pillText(960, 104, 'Steward’s Seed Journal · page 2', { size: 40, font: 'Nunito', op: clamp((j - .6) / .3) }) + FX.sparkles(t, 960, 330, 300, 8, 77);
    }
    return s;
  });
  // k05: Sammy, one more barter try with his pebble ("Just to be sure.")
  cut(S('k05'), t => {
    const c = camKF(t, [[S('k05'), [1150, 720, 1.3]], [W('k05', 'just') - .2, [1158, 722, 1.33]], [W('k05', 'just') + 1.4, [1170, 726, 1.38]]], Ease.sine);
    return stepsShot(t, c, chalCast(t));
  });

  // ═════════════ SEED RECAP (the recap stage; Hazel conducts from a podium) ═════════════
  const RQ = [
    { q: 'q01', pause: 'q02', a: 'q03', tap: S('q01') + 1.4, n: 'Question 1', lines: ['What do we call trading stuff', 'for stuff, with no money?'], prompt: 'What’s it called?' },
    { q: 'q04', pause: 'q05', a: 'q06', tap: S('q04') + .2, n: 'Question 2', lines: ['Why wouldn’t Mrs. Turnip', 'take Sammy’s pebble?'], prompt: 'Why not?' },
    { q: 'q07', pause: 'q08', a: 'q09', tap: S('q07') + .2, n: 'Question 3', lines: ['What does Proverbs say', 'is better than gold?'], prompt: 'Better than gold?' },
  ];
  const AC = [[372, 270], [372, 400], [372, 530]], SEEDP = [372, 650];   // acorn column on the board + the Seed from the Past
  const POD = { x: 212, top: 712 };                                       // Hazel's conductor's podium
  const BX = 1070;                                                        // centre of the board's writing area
  const qEnd = i => i < 2 ? S(RQ[i + 1].q) : S('q10');
  function podium() {
    const { x, top } = POD;
    let s = `<path d="M${x - 92} ${top} H${x + 92} L${x + 104} 1000 H${x - 104}Z" fill="#a8743f" stroke="${OUT}" stroke-width="6"/><path d="M${x - 92} ${top} H${x + 92} V${top + 22} H${x - 92}Z" fill="#c98f5a" stroke="${OUT}" stroke-width="5"/>`;
    s += `<path d="M${x - 86} ${top + 110} H${x + 86} M${x - 90} ${top + 200} H${x + 90}" stroke="#8a5a30" stroke-width="5"/>`;
    s += `<g transform="translate(${x} ${top + 160}) scale(.62)">${acorn(0, 0, 1)}</g>` + shadow(x, 1002, 120, 14, .6);
    return s;
  }
  // Hazel's giant pencil, used as a conductor's baton. Returns [svg, tip]
  function baton(t, hand, target, tapAt) {
    let ang, len;
    if (target) {
      const dx = target[0] - hand[0], dy = target[1] - hand[1], d = Math.hypot(dx, dy);
      const tap = tapAt !== undefined ? Math.exp(-Math.pow((t - tapAt) * 7, 2)) : 0;   // one gentle tap
      ang = Math.atan2(dy, dx) - tap * .12 + .06 * (1 - tap); len = Math.min(330, d - 46);
    } else { ang = -1.0 + Math.sin(t * 2.1) * .08; len = 250; }
    const ex = hand[0] + Math.cos(ang) * len, ey = hand[1] + Math.sin(ang) * len, deg = ang * 180 / Math.PI;
    const s = `<g transform="translate(${f1(hand[0])} ${f1(hand[1])}) rotate(${f2(deg)})"><rect x="-6" y="-8" width="${f1(len - 30)}" height="16" rx="3" fill="#f2c23a" stroke="${OUT}" stroke-width="3.5"/><path d="M${f1(len - 30)} -8 L${f1(len)} 0 L${f1(len - 30)} 8Z" fill="#f3dcb4" stroke="${OUT}" stroke-width="3"/><path d="M${f1(len - 9)} -3 L${f1(len)} 0 L${f1(len - 9)} 3Z" fill="${INK}"/><rect x="-18" y="-9" width="16" height="18" rx="4" fill="#e8a0a0" stroke="${OUT}" stroke-width="3"/><path d="M4 -2 H${f1(len - 40)}" stroke="#fff6c0" stroke-width="3" opacity=".6"/></g>`;
    return [s, [ex, ey]];
  }
  function recapCast(t, o = {}) {
    let s = podium();
    // Hazel on the podium: the baton taps the current acorn, rests between questions
    const hx = POD.x, hy = POD.top, hand = [hx + 76, hy - 126];
    const cur = RQ.findIndex((r, i) => t >= S(r.q) - .3 && t < qEnd(i) - .2);
    const grandpaTurn = t >= S('q10') - .2;
    let bat = '';
    if (!grandpaTurn) {
      const tgt = cur >= 0 && between(t, RQ[cur].tap - .7, S(RQ[cur].a) + 1.4) ? AC[cur] : (t < S('q01') ? AC[0] : null);
      const tapAt = cur >= 0 && t < RQ[cur].tap + .8 ? RQ[cur].tap : (cur >= 0 && t >= S(RQ[cur].a) - .1 && t < S(RQ[cur].a) + .8 ? S(RQ[cur].a) : (t < S('q01') ? S('q00') + .9 : undefined));
      bat = baton(t, hand, tgt, tapAt)[0];
    }
    const sp = speakerAt(t);
    const hm = cur >= 0 && t >= S(RQ[cur].a) - .1 && t < S(RQ[cur].a) + 1.2 ? 'joy' : 'happy';
    s += A('hazel', t, { x: hx, y: hy, s: 1.0, pose: grandpaTurn ? 'clip' : 'point', mood: hm, look: grandpaTurn ? [.7, .3] : (sp === 'HAZEL' && t % 6 > 3.5 ? [-.1, 0] : [.6, -.4]) });
    s += bat;
    // the front row: Sammy, Benny, Grandpa
    const inPause = RQ.some(r => between(t, S(r.pause) - .1, S(r.a))) || between(t, S('q11') - .1, S('q12'));
    const cheer = RQ.some(r => between(t, S(r.a), S(r.a) + 1.4)) || between(t, W('q12', 'steward') - .05, W('q12', 'steward') + 1.3);
    // Sammy: sheepish about his pebble in question 2
    let sp2 = 'stand', sm = 'happy', item = null, lift = .3, blush = 0;
    if (inPause) { sp2 = 'think'; sm = 'think'; }
    if (cheer) { sm = 'joy'; }
    if (between(t, W('q04', 'pebble') - .4, S('q06') + 1.6)) { sp2 = 'present'; item = `<g transform="translate(6 -6)">${ICON.pebble(.62)}</g>`; sm = t < S('q06') ? 'worried' : 'happy'; blush = 1; lift = t < S('q06') ? .55 : .15; }
    const atGp = grandpaTurn && t < W('q10', 'last') + .6;   // Grandpa opens the Seed from the Past: the front row turns to him
    s += A('sammy', t, { x: 700, y: 1010, s: 1.1, pose: sp2, mood: sm, look: sp2 === 'present' ? [.3, -.2] : atGp ? [1, -.05] : inPause ? [0, -.1] : [.3, -.5], item, lift, blush });
    s += A('benny', t, { x: 1010, y: 1012, s: 1.0, f: -1, pose: cheer ? 'excited' : inPause ? 'think' : 'idle', mood: cheer ? 'joy' : 'happy', look: atGp ? look(1010, -1, 1500, -.05) : inPause ? [0, -.1] : [-.2, -.6] });
    s += A('grandpa', t, { x: 1500, y: 1045, s: .62, f: -1, look: grandpaTurn ? [.1, -.1] : [.2, -.5], smile: true });
    return s;
  }
  // the three acorns (+ the Seed from the Past sprout) down the left of the board
  function acornColumn(t) {
    let s = '';
    RQ.forEach((r, i) => {
      const open = prog(t, S(r.a), S(r.a) + .5, EB), cur = t >= S(r.q) - .3 && t < qEnd(i) - .2;
      const tapK = Math.exp(-Math.pow((t - r.tap - .05) * 6, 2)) + Math.exp(-Math.pow((t - S(r.a) - .05) * 6, 2));
      const sc = (cur ? 1.0 : .82) * (1 + tapK * .1);
      s += `<g transform="translate(${AC[i][0]} ${AC[i][1]}) scale(${f2(sc)}) rotate(${f2(tapK * 8 * Math.sin(t * 20))})">${acorn(0, 0, .82, open)}${open > .5 ? `<path d="M-14 0 l10 12 l20 -26" stroke="#7ab85a" stroke-width="8" fill="none"/>` : ''}</g>`;
      if (cur) s += `<circle cx="${AC[i][0]}" cy="${AC[i][1]}" r="62" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${AC[i][0]} ${AC[i][1]})"/>`;
    });
    // the Seed from the Past: a little sprout that grows when Grandpa's question is answered
    const sp = prog(t, W('q12', 'steward') - .1, W('q12', 'steward') + .6, EB), on = t >= S('q10') - .3;
    s += `<g transform="translate(${SEEDP[0]} ${SEEDP[1]}) scale(${f2(on ? 1 : .82)})"><ellipse cx="0" cy="18" rx="30" ry="9" fill="#6a4a2a"/><ellipse cx="0" cy="10" rx="16" ry="20" fill="#c98a3a" stroke="${OUT}" stroke-width="3.5"/>`;
    if (sp > 0) s += `<g transform="translate(0 -6) scale(${f2(sp)})"><path d="M0 0 V-40" stroke="#5f9a3c" stroke-width="6"/><path d="M0 -30 C-22 -36 -30 -54 -26 -62 C-10 -58 -2 -46 0 -30Z M0 -36 C20 -46 30 -60 28 -68 C10 -64 2 -52 0 -36Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>`;
    s += `</g>`;
    if (on && t < S('m00')) s += `<circle cx="${SEEDP[0]}" cy="${SEEDP[1]}" r="58" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${SEEDP[0]} ${SEEDP[1]})"/>`;
    return s;
  }
  // a friendly "say it out loud" bubble with an acorn countdown (viewer-response pause)
  function sayBubble(x, y, prompt, fr, p) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${x} ${y}) scale(${f2(popScale(Math.min(1, p)))})">`;
    s += `<rect x="-330" y="-74" width="660" height="148" rx="40" fill="${CREAM}" stroke="${OUT}" stroke-width="5"/><path d="M-250 70 L-286 118 L-200 72" fill="${CREAM}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M-246 66 H-204" stroke="${CREAM}" stroke-width="8"/>`;
    s += txt(-40, -8, prompt, { size: 50, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 470 });
    s += txt(-40, 48, 'Say it out loud!', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false });
    for (let k = 0; k < 3; k++) s += `<g transform="translate(${236 + (k - 1) * 0} ${-42 + k * 42}) scale(.3)" opacity="${fr > (k + 1) / 3 ? .22 : 1}">${acorn(0, 0, 1)}</g>`;
    return s + `</g>`;
  }
  function recapBoard(t) {
    let s = acornColumn(t);
    const i = RQ.findIndex((r, k) => t >= S(r.q) - .3 && t < qEnd(k) - .25);
    if (i < 0) {
      // before question one: a welcome line on the board
      const w = pop(t, S('q00') + .3, .6) * (1 - prog(t, S('q01') + .6, S('q01') + 1.0));
      if (w > 0) s += `<g opacity="${f2(Math.min(1, w))}">${txt(BX, 420, 'Ready? Let’s remember!', { size: 70, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false })}</g>`;
      return s;
    }
    const r = RQ[i], p = pop(t, S(r.q) - .2, .5), out = 1 - prog(t, qEnd(i) - .55, qEnd(i) - .25);
    let b = txt(BX, 226, r.n.toUpperCase(), { size: 36, font: 'Nunito', weight: 900, fill: '#ffe9a0', stroke: false, ls: 5 });
    b += txt(BX, 312, r.lines[0], { size: 66, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false, max: 1080 }) + txt(BX, 384, r.lines[1], { size: 66, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false, max: 1080 });
    const pa = B(r.pause), fr = clamp((t - pa.start) / (pa.end - pa.start));
    if (t > pa.start - .15 && t < S(r.a)) b += sayBubble(BX + 20, 540, r.prompt, fr, pop(t, pa.start - .15, .4));
    const a = pop(t, S(r.a) - .1, .5);
    if (a > 0) {
      const k = popScale(Math.min(1, a));
      if (i === 0) {
        b += `<g transform="translate(${BX} 540) scale(${f2(k)})">${PROP.arrowsTriangle(-330, -4, 74, 1, { style: 'chalk', board: '#2f4a3a', q: 0, t })}${txt(90, 34, 'Barter!', { size: 104, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
        b += `<g opacity="${f2(prog(t, S(r.a) + .4, S(r.a) + .9))}">${txt(BX, 660, 'trading things for things, with no money', { size: 38, font: 'Nunito', weight: 800, fill: '#f4f1e6', stroke: false, max: 1060 })}</g>`;
      } else if (i === 1) {
        b += `<g transform="translate(${BX} 478) scale(${f2(k)})"><g transform="translate(-440 -18)">${ICON.pebble(1.1)}</g>${txt(50, 0, 'Anyone can pick one up!', { size: 62, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false, max: 800 })}</g>`;
        const gm = pop(t, W('q06', 'good') - .2, .4), l1 = pop(t, W('q06', 'limited') - .2, .45), l2 = pop(t, W('q06', 'accept') - .2, .45);
        if (gm > 0) b += `<g opacity="${f2(gm)}">${txt(BX - 330, 610, 'Good money is', { size: 44, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false })}</g>`;
        if (l1 > 0) b += PROP.trait('limited', BX - 60, 596, .62, { chalk: true, pop: l1 }) + `<g opacity="${f2(l1)}">${txt(BX + 10, 612, 'limited', { size: 44, font: 'Nunito', weight: 900, anchor: 'start', fill: '#ffe9a0', stroke: false })}</g>`;
        if (l2 > 0) b += PROP.trait('accepted', BX + 250, 596, .62, { chalk: true, pop: l2 }) + `<g opacity="${f2(l2)}">${txt(BX + 320, 612, 'accepted', { size: 44, font: 'Nunito', weight: 900, anchor: 'start', fill: '#ffe9a0', stroke: false })}</g>`;
      } else {
        b += `<g transform="translate(${BX} 540) scale(${f2(k)})"><g transform="translate(-380 -20)">${ICON.scroll(1.2)}</g>${txt(-290, 0, '>', { size: 70, font: 'Fraunces', weight: 900, fill: '#f4f1e6', stroke: false })}${coin(-210, -22, 30)}${txt(110, 30, 'Wisdom!', { size: 110, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
        b += `<g opacity="${f2(prog(t, S(r.a) + .3, S(r.a) + .8))}">${txt(BX + 110, 650, 'Proverbs 16:16', { size: 44, font: 'Fraunces', weight: 700, fill: '#f4f1e6', stroke: false, italic: true })}</g>`;
      }
      b += FX.sparkles(t, BX, 540, 420, 9, 71 + i, '#fff3c4');
    }
    s += `<g opacity="${f2(Math.min(p, out))}">${b}</g>`;
    return s;
  }
  // the Seed from the Past board: the word for someone trusted with what belongs to someone else
  function seedBoard(t) {
    let b = '';
    const k0 = pop(t, S('q10') - .1, .5);
    b += `<g opacity="${f2(k0)}">${txt(BX, 226, 'A SEED FROM THE PAST', { size: 36, font: 'Nunito', weight: 900, fill: '#ffe9a0', stroke: false, ls: 5 })}</g>`;
    const ep = pop(t, W('q10', 'last') - .2, .5);
    if (ep > 0) b += `<g transform="translate(${BX - 410} 380) rotate(-4) scale(${f2(popScale(Math.min(1, ep)))})"><rect x="-86" y="-96" width="172" height="192" rx="10" fill="#fbf1d6" stroke="${OUT}" stroke-width="5"/>${ICON.gloves(1.05)}${godTag(4, 70, .46, -6)}<text x="0" y="-60" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="28" fill="${TEAL}">Episode 1</text></g>`;
    const tr = pop(t, W('q10', 'trusted') - .3, .5);
    if (tr > 0) b += `<g opacity="${f2(tr)}">${txt(BX + 120, 340, 'someone trusted to take care', { size: 52, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false, max: 720 })}${txt(BX + 120, 400, 'of what belongs to someone else', { size: 52, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false, max: 720 })}</g>`;
    // the word puzzle: S _ _ _ _ _ _, then the letters flip over one by one
    const tz = pop(t, W('q10', 'what') - .2, .5);
    if (tz > 0) {
      const word = 'STEWARD', w = 82, g = 12, x0 = BX - (7 * w + 6 * g) / 2 + w / 2, ta = W('q12', 'steward') - .05;
      for (let i = 0; i < 7; i++) {
        const fl = prog(t, ta + i * .09, ta + i * .09 + .25, Ease.io), shown = i === 0 || fl > .5, sy = Math.abs(Math.cos(fl * Math.PI));
        const x = x0 + i * (w + g);
        b += `<g transform="translate(${f1(x)} 540) scale(${f2(popScale(clamp(tz * 1.6 - i * .08)))} ${f2(i === 0 ? 1 : Math.max(.06, sy))})"><rect x="${-w / 2}" y="-48" width="${w}" height="96" rx="12" fill="${shown && i > 0 ? GOLD : CREAM}" stroke="${OUT}" stroke-width="4"/>${shown ? txt(0, 24, word[i], { size: 64, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }) : `<path d="M-22 26 H22" stroke="#b89a70" stroke-width="6"/>`}</g>`;
      }
      if (t > S('q11') - .15 && t < S('q12')) { const pa = B('q11'), fr = clamp((t - pa.start) / (pa.end - pa.start)), q = pop(t, pa.start - .15, .4); b += `<g opacity="${f2(q)}">${txt(BX - 60, 660, 'Say it out loud!', { size: 46, font: 'Caveat', weight: 700, fill: GOLD, stroke: false })}${[0, 1, 2].map(k => `<g transform="translate(${BX + 170 + k * 60} 646) scale(.34)" opacity="${fr > (k + 1) / 3 ? .22 : 1}">${acorn(0, 0, 1)}</g>`).join('')}</g>`; }
    }
    const gd = pop(t, W('q12', 'whose') - .2, .45), gg = pop(t, W('q12', 'gods') - .15, .5);
    if (gd > 0) b += `<g opacity="${f2(gd)}">${txt(BX - 120, 664, 'Whose things?', { size: 50, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false })}</g>`;
    if (gg > 0) b += `<g transform="translate(${BX + 250} 650) scale(${f2(popScale(Math.min(1, gg)))})"><g transform="translate(-102 -14) scale(.6)">${ICON.crown(1)}</g>${txt(40, 14, 'God’s!', { size: 66, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>` + FX.sparkles(t, BX + 200, 640, 180, 6, 83, '#fff3c4');
    if (t > W('q12', 'steward')) b += FX.sparkles(t, BX, 540, 360, 7, 85, '#fff3c4');
    return acornColumn(t) + b;
  }
  const recapScene = (t, c, board) => world(c, [[1, P('recap') + board + recapCast(t)]]);
  trans(S('q00'), 'leaf', 1.1, { seed: 15 });
  // one continuous, breathing shot of the stage: the camera leans in a touch for each pause, settles back for each answer
  const breathe = [];
  RQ.forEach(r => { breathe.push([S(r.pause) - .4, [960, 540, 1.0]], [S(r.pause) + 1.2, [956, 534, 1.035]], [S(r.a) + .5, [960, 540, 1.0]]); });
  cut(S('q00'), t => recapScene(t, camKF(t, [[S('q00'), [960, 540, 1.0]], ...breathe], Ease.sine), recapBoard(t)));
  // Grandpa's Seed from the Past: open on him, then ease back to the whole board as the Episode 1 card appears
  cut(S('q10'), t => recapScene(t, camKF(t, [[S('q10'), [1190, 742, 1.6]], [W('q10', 'last') - .3, [1196, 738, 1.56]], [W('q10', 'last') + 2.2, [960, 540, 1.0]], [S('q11') - .4, [960, 540, 1.0]], [S('q11') + 1.2, [956, 534, 1.035]], [S('q12') + .5, [960, 540, 1.0]]], Ease.sine), seedBoard(t)));

  // ═════════════ MEMORY VERSE SONG: Proverbs 16:16, a 3/4 waltz at 96 BPM (the meadow at golden hour) ═════════════
  const BEAT = 60 / 96, WBAR = BEAT * 3, M0 = S('m00');
  // [text with a row break '/', who sings, fallback start, fallback length] (seconds after m00)
  const SONG = [
    ['How much better is it / to get wisdom than gold!', 'all', 4.375, 8.475],
    ['And to get understanding / rather to be chosen than silver!', 'all', 12.5, 12.225],
    ['Wisdom’s better, better than gold!', 'sammy', 24.375, 7.85],
    ['Proverbs sixteen, sixteen!', 'all', 31.875, 5.975],
    ['Proverbs sixteen, sixteen!', 'all', 37.5, 6.287],
  ];
  // timing (safe at load time: no text measuring) and layout (measured lazily, once the fonts are ready)
  let _times = null, _lines = null;
  function songTimes() {
    if (_times) return _times;
    const sw = (TL.sungwords || []).filter(l => l.beat === 'm00');
    _times = SONG.map(([raw, who, fs, fd], i) => {
      const rows = raw.split(' / ').map(r => r.split(' '));
      const words = rows.flat();
      const l = sw[i];
      let start, end, at;
      if (l && l.words.length === words.length) { start = l.start; end = l.end; at = l.words; }
      else { start = M0 + fs; end = start + fd; at = words.map((w, k) => start + fd * .8 * k / words.length); }
      return { who, rowsW: rows, words, rows: rows.length, start, end, at };
    });
    return _times;
  }
  function songLines() {
    if (_lines) return _lines;
    const ready = typeof document === 'undefined' || !document.fonts || document.fonts.check('900 64px "Fraunces"');
    const L = songTimes().map(T => {
      // layout: every row fits 1040 px (the pill stays clear of the corner watermark); the gap allows for the outline
      let size = 64;
      const gapW = sz => textW(' ', sz, 'Fraunces', 900) + sz * .2;
      for (const r of T.rowsW) { const w = r.reduce((a, x) => a + textW(x, 64, 'Fraunces', 900), 0) + gapW(64) * (r.length - 1); if (w > 1040) size = Math.min(size, 64 * 1040 / w); }
      const sp = gapW(size);
      const pos = []; let wi = 0;
      const rowW = T.rowsW.map((r, ri) => {
        const ww = r.map(w => textW(w, size, 'Fraunces', 900)), total = ww.reduce((a, b) => a + b, 0) + sp * (r.length - 1);
        let x = 960 - total / 2;
        r.forEach((w, k) => { pos[wi++] = { row: ri, x, cx: x + ww[k] / 2, w: ww[k], text: w }; x += ww[k] + sp; });
        return total;
      });
      return Object.assign({}, T, { size, pos, rowW });
    });
    if (ready) _lines = L;
    return L;
  }
  function songLineAt(t) {
    const L = songLines(); let cur = null;
    for (let i = 0; i < L.length; i++) {
      const nxt = L[i + 1] ? L[i + 1].at[0] - .5 : Infinity;
      if (t >= L[i].at[0] - .6 && t < Math.min(nxt, L[i].end + 1.0)) cur = L[i];
    }
    return cur;
  }
  // waltz motion: weight on beat 1 of every bar, a two-bar side-to-side sway
  function waltz(t) {
    const b = Math.max(0, (t - M0) / BEAT), bar = b / 3, inBar = b % 3;
    return { b, bar, sway: Math.cos(Math.PI * bar), dip: Math.exp(-inBar * 2.4) * (t > M0 + 1.5 ? 1 : 0) };
  }
  // fireflies drifting in the golden light (slow, soft pulses)
  function fireflies(t, n = 10, seed = 5) {
    const r = R(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const bx = -100 + r() * 2100, by = 360 + r() * 520, ph = r() * 6.28, sp = .12 + r() * .1;
      const x = bx + Math.sin(t * sp * 2 + ph) * 60, y = by + Math.cos(t * sp * 1.6 + ph) * 34, k = .35 + .45 * (.5 + .5 * Math.sin(t * 1.4 + ph));
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#gGlow)" opacity="${f2(k)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3.5" fill="#fff6c8" opacity="${f2(k)}"/>`;
    }
    return s;
  }
  const SAM = { x: 1400, top: 884 };   // Sammy's stump stage in the meadow
  function songCast(t, o = {}) {
    const w = waltz(t), line = songLineAt(t), solo = line && line.who === 'sammy' && t >= line.at[0] - .4 && t < line.end + .3;
    const singing = t > M0 + 3.6 && t < M0 + 44.5;
    let s = '';
    // Grandpa: a slow, smiling nod on every downbeat
    s += A('grandpa', t, { x: 380 + w.sway * 4, y: 1000, s: .8, smile: true, look: solo ? [.5, -.25] : [.2, -.15], lid: .35, headDy: w.dip * 7, headRot: w.sway * 3 });
    // Hazel and Benny sway toward each other and apart, in three
    const hzPose = singing && !solo ? 'hug' : 'clip';
    s += A('hazel', t, { x: 870 + w.sway * 10, y: 1010 - w.dip * 9, s: 1.0, pose: hzPose, mood: solo ? 'wonder' : 'joy', tilt: w.sway * 6, look: solo ? [.8, -.4] : [0, 0] });
    s += A('benny', t, { x: 1130 - w.sway * 10, y: 1015 - w.dip * 9, s: .98, f: -1, pose: solo ? 'idle' : (singing ? 'shrug' : 'idle'), mood: solo ? 'happy' : 'joy', tilt: -w.sway * 6, look: solo ? [-.8, -.5] : [0, 0] });
    // Sammy on his stump; his solo turns him to us with notes floating up
    s += stump(SAM.x, SAM.top, 190, 120);
    s += A('sammy', t, { x: SAM.x + w.sway * 6, y: SAM.top + 6 - w.dip * (solo ? 14 : 8), s: 1.12, f: -1, pose: singing ? 'sing' : 'stand', notes: solo, mood: 'joy', tilt: w.sway * (solo ? 7 : 5), look: [0, 0] });
    // little music notes rise on the downbeats while everyone sings
    if (singing && !solo) s += FX.notes(t, M0 + 4, 1500, 800, 3, 40);
    return s;
  }
  function songLyrics(t) {
    let s = pillText(960, 92, 'Proverbs 16:16', { size: 44, op: pop(t, M0 + 3.4, .5) });
    const cur = songLineAt(t);
    if (!cur) return s;
    const { words, pos, size, rows, rowW, at } = cur;
    const base = rows === 1 ? [1004] : [906, 1002];
    const maxW = Math.max(...rowW), y0 = base[0] - size * .9 - 20, y1 = base[rows - 1] + size * .3 + 18;
    const fi = prog(t, at[0] - .6, at[0] - .25) * (1 - prog(t, cur.end + .6, cur.end + 1.0));
    if (fi <= 0) return s;
    let g = `<rect x="${f1(960 - maxW / 2 - 54)}" y="${f1(y0)}" width="${f1(maxW + 108)}" height="${f1(y1 - y0)}" rx="${f1(Math.min(60, (y1 - y0) / 2))}" fill="#2a1a10" opacity=".62"/>`;
    let curW = -1; words.forEach((w, i) => { if (t >= at[i] - .06) curW = i; });
    const lit = cur.who === 'sammy' ? '#ffd0a0' : GOLD;
    for (let ri = 0; ri < rows; ri++) {
      let tx = `<text y="${base[ri]}" font-family="Fraunces" font-weight="900" font-size="${f1(size)}" stroke="${OUT}" stroke-width="10" paint-order="stroke">`;
      words.forEach((w, i) => { if (pos[i].row === ri) tx += `<tspan x="${f1(pos[i].x)}" fill="${i <= curW ? lit : '#fff7e6'}">${esc(w)}</tspan>`; });
      g += tx + `</text>`;
    }
    if (cur.who === 'sammy') g += txt(960, y0 - 22, '♪ Sammy’s solo ♪', { size: 36, font: 'Nunito', weight: 900, fill: '#ffd0a0', sw: 7 });
    // the acorn hops from word to word, landing as each one is sung
    const k = Math.max(0, curW), nx = Math.min(words.length - 1, k + 1);
    const t0 = curW >= 0 ? at[k] : at[0] - .5, t1 = curW >= 0 && curW + 1 < words.length ? at[curW + 1] : cur.end;
    const u = clamp((t - t0) / Math.max(.15, t1 - t0)), glide = Ease.sine(clamp((u - .5) / .5));
    const p0 = pos[curW >= 0 ? k : 0], p1 = curW >= 0 && curW + 1 < words.length ? pos[nx] : p0;
    let bx, by, aop = 1;
    if (p0.row === p1.row) {
      bx = lerp(curW >= 0 ? p0.cx : p0.cx - 110, p1.cx, glide);
      by = base[p0.row] - size * .88 - Math.sin(Math.PI * glide) * 30;
    } else {
      // changing rows: hop up and fade at the end of row one, reappear over the first word of row two (never across the words)
      const q = glide < .5 ? glide * 2 : (glide - .5) * 2, pp = glide < .5 ? p0 : p1;
      bx = pp.cx; by = base[pp.row] - size * .88 - (glide < .5 ? q : 1 - q) * 26; aop = glide < .5 ? 1 - q : q;
    }
    g += `<g transform="translate(${f1(bx)} ${f1(by - 4)}) scale(.3)" opacity="${f2(aop)}">${acorn(0, 0, 1)}</g>`;
    return s + `<g opacity="${f2(fi)}">${g}</g>`;
  }
  // golden-hour meadow with the song's lighting
  function meadowShot(t, c, inner, o = {}) {
    let s = world(c, [[1, P('meadow') + inner]]);
    s += `<rect width="1920" height="1080" fill="url(#gWarm)" opacity=".55"/>`;
    return s;
  }
  trans(S('m00'), 'leaf', 1.1, { seed: 18 });
  // A: intro + the first two lines
  const songB = songTimes()[2].at[0] - .7, songC = songTimes()[3].at[0] - .75;
  cut(S('m00'), t => {
    const lt = t - M0;
    const c = camKF(lt, [[0, [960, 600, 1.0]], [3.6, [960, 600, 1.0]], [9.5, [950, 760, 1.24]], [23, [985, 770, 1.3]]], Ease.sine);
    let s = meadowShot(t, c, fireflies(t, 9, 5) + songCast(t));
    // a title card for the song during the intro
    const ti = env(t, M0 + .3, M0 + 4.1, .5, .5);
    if (ti > 0) s += `<g opacity="${f2(ti)}">${FX.parch(960, 300, 760, 190, txt(0, -24, 'MEMORY VERSE SONG', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4 }) + txt(0, 48, 'Proverbs 16:16', { size: 70, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }), pop(t, M0 + .3, .6))}</g>`;
    return s + songLyrics(t);
  });
  // B: Sammy's solo, in a warm spotlight
  trans(songB, 'fade', .8);
  cut(songB, t => {
    const c = camKF(t, [[songB, [1354, 720, 1.5]], [songC, [1346, 726, 1.56]]], Ease.sine);
    const k = prog(t, songB + .1, songB + 1.0, Ease.sine) * (1 - prog(t, songC - .6, songC, Ease.sine));
    // the light pool that follows Sammy (world space)
    const glow = `<ellipse cx="${SAM.x}" cy="${SAM.top + 10}" rx="210" ry="44" fill="#fff0c0" opacity="${f2(.45 * k)}"/><path d="M${SAM.x - 70} 180 L${SAM.x + 120} 180 L${SAM.x + 230} ${SAM.top + 10} L${SAM.x - 210} ${SAM.top + 10}Z" fill="#fff3c8" opacity="${f2(.16 * k)}"/>`;
    let s = meadowShot(t, c, fireflies(t, 9, 5) + glow + songCast(t));
    // everything outside the spotlight dims a little
    const sx = 960 + (SAM.x - c[0]) * c[2], sy = 540 + (SAM.top - 90 - c[1]) * c[2];
    s += `<defs><radialGradient id="eSpot" gradientUnits="userSpaceOnUse" cx="${f1(sx)}" cy="${f1(sy)}" r="760"><stop offset=".28" stop-color="#1a0c04" stop-opacity="0"/><stop offset="1" stop-color="#1a0c04" stop-opacity=".5"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#eSpot)" opacity="${f2(k)}"/>`;
    return s + songLyrics(t);
  });
  // C: Proverbs sixteen, sixteen! (twice), then the MEMORY VERSE badge
  trans(songC, 'fade', .8);
  cut(songC, t => {
    const lt = t - M0;
    const c = camKF(t, [[songC, [960, 640, 1.06]], [M0 + 41.5, [960, 620, 1.1]], [M0 + 44, [960, 600, 1.04]]], Ease.sine);
    let s = meadowShot(t, c, fireflies(t, 9, 5) + songCast(t));
    // the reference, built word by word as it is sung: PROVERBS, 16 : 16
    const L = songLines(), badgeAt = M0 + 42.3, gone = 1 - prog(t, badgeAt - .5, badgeAt);
    if (gone > 0) {
      const hit = (tt) => { const a = t - tt; return a < 0 ? 0 : a < .45 ? EB(a / .45) : 1; };
      const bump = (tt) => { const a = t - tt; return a < 0 || a > .5 ? 0 : Math.sin(a / .5 * Math.PI) * .12; };
      const l4 = L[3].at, l5 = L[4].at;
      const pv = hit(l4[0]), n1 = hit(l4[1]), n2 = hit(l4[2]);
      const bmp = [bump(l5[0]), bump(l5[1]), bump(l5[2])];
      let g = '';
      if (pv > 0) g += `<g transform="translate(960 250) scale(${f2(pv * (1 + bmp[0]))})">${pillText(0, 0, 'PROVERBS', { size: 60, ls: 6, bg: CREAM })}</g>`;
      if (n1 > 0) g += `<g transform="translate(800 400) scale(${f2(n1 * (1 + bmp[1]))}) rotate(-4)">${txt(0, 40, '16', { size: 150, font: 'Fraunces', weight: 900, fill: GOLD, sw: 16 })}</g>`;
      if (n1 > 0) g += `<g opacity="${f2(clamp(n1))}">${txt(960, 440, ':', { size: 130, font: 'Fraunces', weight: 900, fill: GOLD, sw: 14 })}</g>`;
      if (n2 > 0) g += `<g transform="translate(1120 400) scale(${f2(n2 * (1 + bmp[2]))}) rotate(4)">${txt(0, 40, '16', { size: 150, font: 'Fraunces', weight: 900, fill: GOLD, sw: 16 })}</g>`;
      s += `<g opacity="${f2(gone)}">${g}</g>`;
    }
    if (t > badgeAt - .1) s += FX.badge(960, 450, 'MEMORY VERSE', 'Proverbs 16:16', pop(t, badgeAt, .55), t) + FX.sparkles(t, 960, 450, 360, 10, 91, '#fff3c4');
    const kid = pop(t, badgeAt + 1.0, .6);
    if (kid > 0) s += pillText(960, 1000, 'Getting wisdom is way better than getting gold!', { size: 40, font: 'Nunito', op: kid });
    return s + (t < badgeAt ? songLyrics(t) : '');
  });

  // ═════════════ NIGHT: Benny's workshop, counting his five coins by candlelight ═════════════
  const WK = { bx: 1000, by: 899, coins: [1150, 1182, 1214, 1246, 1278], cy: 893 };
  const tings = [0, 1, 2, 3, 4].map(i => S('e01') + .1 + i);
  const tRe = W('e01', 'once') - .1;                  // "Okay. Once more. One..."
  const tPop = S('e02') + .2;                         // Sammy's head pops in at the window
  function countCoins(t) {
    let s = '';
    WK.coins.forEach((x, i) => {
      const first = tings[i], again = i === 0 ? W('e01', '1', 1) : Infinity;
      const a = t - first, b = t - again;
      const hop = (a > 0 && a < .4 ? Math.sin(a / .4 * Math.PI) * 10 : 0) + (b > 0 && b < .4 ? Math.sin(b / .4 * Math.PI) * 10 : 0);
      const shine = t > S('e04') && t < En('e04') ? .4 + .3 * Math.sin(t * 2.2 + i) : .25;
      s += coin(x, WK.cy - 10 - hop, 13, { glow: shine });
      if ((a > 0 && a < .7) || (b > 0 && b < .7)) s += FX.star(x + 8, WK.cy - 30 - hop, 7, 1 - Math.min(a > 0 && a < .7 ? a : 9, b > 0 && b < .7 ? b : 9) / .7, '#fff3c4');
    });
    // the counted numbers float up, softly, so little ones can count along
    const nums = [];
    tings.forEach((tt, i) => { if (t < tRe) nums.push([i, tt]); });
    if (t >= W('e01', '1', 1) - .05) nums.push([0, W('e01', '1', 1)]);
    nums.forEach(([i, tt]) => {
      const a = t - tt; if (a < 0 || a > 2.2) return;
      const k = clamp(a * 4) * clamp((2.2 - a) * 1.4);
      s += `<g opacity="${f2(k)}">${txt(WK.coins[i], WK.cy - 50 - a * 34, String(i + 1), { size: 54, font: 'Caveat', weight: 700, fill: '#ffe9b0', sw: 7 })}</g>`;
    });
    return s;
  }
  function wsBenny(t, o = {}) {
    const lookUp = false;
    let s = countCoins(t);
    s += A('benny', t, { x: WK.bx, y: WK.by, s: 1.0, pose: 'count', look: lookUp ? [0, 0] : [.65, .5], mood: 'happy' });
    if (t > S('e04') && t < En('e04') + .4) s += FX.sparkles(t, 1210, 860, 70, 4, 31, '#fff3c4');
    return s;
  }
  function wsSammy(t, o = {}) {
    const rise = prog(t, tPop, tPop + .55, EB);
    if (rise <= 0) return '';
    const turn = prog(t, S('e05') + .15, En('e05') - .1, Ease.io);
    const lk = [lerp(.8, -.12, turn), lerp(.55, 0, turn)];
    return A('sammy', t, { x: 1480, y: lerp(800, 640, rise), s: 1.3, f: -1, mood: t > S('e06') - .3 ? 'sleepy' : 'sleepy', scarfAskew: true, look: lk, tilt: lerp(0, -8, turn), lid: lerp(.5, .38, turn) });
  }
  const wsShot = (t, c) => SETS.ep2.scene('workshop', t, c, wsBenny(t), { window: wsSammy(t) });
  trans(S('e00'), 'fade', 1.4);
  cut(S('e00'), t => {
    const c = camKF(t, [[S('e00'), [960, 560, 1.0]], [S('e01') + .5, [1000, 620, 1.12]], [S('e02'), [1090, 740, 1.42]]], Ease.sine);
    let s = wsShot(t, c);
    const nm = pin(t, S('e00') - .1, S('e01') + 1.8, .5);
    if (nm > 0) s += `<g opacity="${f2(nm)}"><rect x="700" y="62" width="520" height="84" rx="42" fill="#1a0f08" opacity=".6"/>${txt(960, 118, 'That night...', { size: 46, font: 'IM Fell English', weight: 400, fill: '#fff7e6', stroke: false, italic: true })}</g>`;
    return s;
  });
  cut(S('e02'), t => wsShot(t, camKF(t, [[S('e02'), [1250, 600, 1.16]], [S('e04'), [1260, 605, 1.2]]], Ease.sine)));
  cut(S('e04'), t => wsShot(t, camKF(t, [[S('e04'), [1120, 760, 1.66]], [En('e04') + .4, [1140, 770, 1.78]]], Ease.sine)));
  // over Benny's shoulder: Sammy, worried, at the window
  cut(S('e05'), t => wsShot(t, camKF(t, [[S('e05'), [1350, 520, 1.55]], [S('e07'), [1368, 504, 1.68]]], Ease.sine)));

  // ═════════════ NEXT TIME on LITTLE OAK: a teaser for Episode 3, "Good Servant, Terrible Master" ═════════════
  const N_G2 = Wq('n01', 'around', .9) - .3;           // glimpse 2 starts as Sammy says "around"
  const N_G3 = S('n03') - .15;
  // the ribbon banner: swoops in during e07, then stays at the top through the glimpses
  function ribbon(t) {
    const a = t - S('e07'); if (a < 0) return '';
    const u = Ease.out(clamp(a / 1.0)), set = EB(clamp((a - .55) / .5));
    const x = lerp(-560, 960, u), y = lerp(-80, 78, u) - Math.sin(u * Math.PI) * 40, rot = lerp(-14, 0, u) + (1 - set) * 2;
    const w = 860, h = 96;
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
    s += `<path d="M${-w / 2 - 60} -30 L${-w / 2 + 10} -30 L${-w / 2 + 10} 50 L${-w / 2 - 60} 50 L${-w / 2 - 34} 10Z" fill="#c9961e" stroke="${OUT}" stroke-width="5"/><path d="M${w / 2 + 60} -30 L${w / 2 - 10} -30 L${w / 2 - 10} 50 L${w / 2 + 60} 50 L${w / 2 + 34} 10Z" fill="#c9961e" stroke="${OUT}" stroke-width="5"/>`;
    s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="${CREAM}" stroke="${OUT}" stroke-width="6"/><rect x="${-w / 2 + 10}" y="${-h / 2 + 10}" width="${w - 20}" height="${h - 20}" rx="9" fill="none" stroke="#e0b870" stroke-width="3"/>`;
    const w1 = textW('NEXT TIME on ', 36, 'Nunito', 900, 3), w2 = textW('LITTLE OAK', 54, 'Fraunces', 900, 2), x0 = -(w1 + w2) / 2;
    s += txt(x0, 13, 'NEXT TIME on', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, anchor: 'start', ls: 3 }) + txt(x0 + w1, 19, 'LITTLE OAK', { size: 54, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, anchor: 'start', ls: 2 });
    s += `<g transform="translate(${-w / 2 + 2} -2) rotate(-20) scale(.18)">${leafEmblem(1)}</g>`;
    return s + `</g>`;
  }
  // filmic frame for the glimpses: letterbox, a soft vignette and a thin gold line
  const filmFrame = () => FX.letterbox(1) + `<rect width="1920" height="1080" fill="url(#gVig)" opacity=".7"/><rect x="0" y="110" width="1920" height="860" fill="none" stroke="#c9961e" stroke-width="3" opacity=".55"/>`;
  const oakDay = (t, c, inner) => world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + inner]]);
  // Episode 3, Act One: Benny on his stump in the meadow, coins stacked like a vault, a moat dug all round
  const TS = { x: 1270, top: 800 };
  function moatStump(t, o = {}) {
    let s = '';
    // the moat: a ring of dew-water around the stump, with a beetle paddling across on a leaf
    s += `<ellipse cx="${TS.x}" cy="944" rx="300" ry="54" fill="#6f9ab0" stroke="${OUT}" stroke-width="5"/><ellipse cx="${TS.x}" cy="940" rx="276" ry="42" fill="#9cc6d6"/><ellipse cx="${TS.x}" cy="942" rx="170" ry="24" fill="#7fb35a" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < 4; i++) { const a = t * .5 + i * 1.6; s += `<path d="M${f1(TS.x + Math.cos(a) * 230)} ${f1(944 + Math.sin(a) * 34)} h28" stroke="#fff" stroke-width="3" opacity=".6"/>`; }
    const bx = TS.x - 250 + ((t * 14) % 120), by = 958 + Math.sin(t * 2) * 2;
    s += `<g transform="translate(${f1(bx)} ${f1(by)})"><path d="M-30 4 C-10 -10 20 -10 34 2 C18 12 -12 12 -30 4Z" fill="#6fae48" stroke="${OUT}" stroke-width="3"/><ellipse cx="2" cy="-6" rx="12" ry="9" fill="#3b2a4a" stroke="${OUT}" stroke-width="2.5"/><circle cx="13" cy="-9" r="5" fill="#3b2a4a" stroke="${OUT}" stroke-width="2"/><path d="M-4 -14 V0 M-12 -2 l-6 4 M14 -2 l6 4" stroke="${OUT}" stroke-width="2"/></g>`;
    s += stump(TS.x, TS.top, 230, 130);
    return s;
  }
  function vault(t) {
    // five coins in two neat towers, guarded
    return PROP.coinStack(TS.x - 70, TS.top + 8, .9, 3) + PROP.coinStack(TS.x - 18, TS.top + 12, .9, 2) + FX.sparkles(t, TS.x - 44, TS.top - 26, 40, 3, 17, '#fff3c4');
  }
  trans(S('e07'), 'dip', .8, { col: '#1a0f06' });
  // glimpse 1 (e07 + n01): the banner swoops in; Benny polishes coin number 48
  cut(S('e07'), t => {
    const c = camKF(t, [[S('e07'), [1220, 740, 1.42]], [N_G2, [1240, 750, 1.6]]], Ease.sine);
    let inner = moatStump(t) + A('benny', t, { x: TS.x + 70, y: TS.top + 6, s: .95, f: -1, pose: 'count', look: [.6, .55] }) + vault(t);
    // the tally slate: COUNT 48
    inner += `<g transform="translate(${TS.x + 210} 905) rotate(8)"><rect x="-70" y="-110" width="140" height="110" rx="10" fill="#3a4a3a" stroke="#8a5a34" stroke-width="10"/>${txt(0, -64, 'count', { size: 30, font: 'Patrick Hand', weight: 400, fill: '#f4f1e6', stroke: false })}${txt(0, -18, '48', { size: 50, font: 'Patrick Hand', weight: 400, fill: '#ffe9a0', stroke: false })}</g>`;
    let s = oakDay(t, c, inner) + filmFrame();
    s += `<rect width="1920" height="1080" fill="#1a0f06" opacity="${f2(.5 * (1 - prog(t, S('e07') + .3, S('e07') + 1.2)))}"/>`;
    return s + ribbon(t);
  });
  // glimpse 2 (n02): "DON'T TOUCH THEM!" Benny shields the coins from Sammy's curious wing
  cut(N_G2, t => {
    const c = camKF(t, [[N_G2, [1130, 700, 1.62]], [N_G3, [1140, 705, 1.72]]], Ease.sine);
    const yell = t > S('n02') - .05;
    const sh = shake(t, S('n02'), 4, .3);
    let inner = moatStump(t) + vault(t);
    const back = prog(t, S('n02') + .05, S('n02') + .5, Ease.out);   // Sammy's wing pulls back from the shout
    inner += A('sammy', t, { x: 960 - back * 50, y: 760 + Math.sin(t * 3) * 4 - back * 10, s: 1.1, pose: yell ? 'hover' : 'offer', coin: false, mood: yell ? 'worried' : 'wonder', look: [.6, .2], wind: .5 });
    inner += A('benny', t, { x: TS.x + 20 + sh[0], y: TS.top + 6, s: .95, f: -1, pose: yell ? 'reach' : 'count', mood: yell ? 'determined' : 'happy', look: yell ? [.8, .1] : [.6, .55] });
    let s = oakDay(t, c, inner) + filmFrame() + ribbon(t);
    // the shout, in a few big words
    const yp = pop(t, S('n02') - .02, .3);
    if (yp > 0) s += `<g transform="translate(${f1(1180 + sh[0])} ${f1(226 + sh[1])}) rotate(-4) scale(${f2(popScale(Math.min(1, yp)))})">${txt(0, 0, 'DON’T TOUCH THEM!', { size: 78, font: 'Fraunces', weight: 900, fill: CREAM, sw: 14, max: 900 })}</g>`;
    return s;
  });
  // glimpse 3 (n03): a hammer and a birdhouse in the Seed Lab, then Sammy to camera
  function birdhouse(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 90, 10, .6)}<rect x="-70" y="-130" width="140" height="130" rx="6" fill="#d9a060" stroke="${OUT}" stroke-width="5"/><path d="M-70 -100 H70 M-70 -66 H70 M-70 -32 H70" stroke="#b07a44" stroke-width="3"/><path d="M-92 -122 L0 -200 L92 -122" fill="#c8644a" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="-78" r="26" fill="#3a2414" stroke="${OUT}" stroke-width="4"/><path d="M-6 -40 H-46" stroke="${OUT}" stroke-width="7"/><circle cx="-50" cy="-40" r="6" fill="#8a5a34" stroke="${OUT}" stroke-width="3"/></g>`;
  }
  function hammer(x, y, s = 1, rot = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(0, 4, 110, 10, .5)}<rect x="-110" y="-16" width="170" height="20" rx="8" fill="#c8955a" stroke="${OUT}" stroke-width="4"/><path d="M-100 -10 H40" stroke="#e8c08a" stroke-width="4" opacity=".7"/><rect x="56" y="-46" width="46" height="62" rx="8" fill="#8a949c" stroke="${OUT}" stroke-width="4"/><path d="M102 -40 Q130 -38 132 -20 L102 -14Z" fill="#8a949c" stroke="${OUT}" stroke-width="4"/><path d="M62 -36 V6" stroke="#d6dde2" stroke-width="5" opacity=".7"/></g>`;
  }
  cut(N_G3, t => {
    const c = camKF(t, [[N_G3, [880, 640, 1.55]], [N_G3 + .7, [880, 640, 1.55]], [En('n03') + .2, [1150, 610, 1.6]]], Ease.io);
    const turn = t > Wq('n03', 'turn', .55) - .2;
    let inner = hammer(780, 758, 1.1, 0) + birdhouse(1010, 760, .95);
    inner += A('sammy', t, { x: 1250, y: 760, s: 1.2, f: -1, pose: turn ? 'stand' : 'think', mood: turn ? 'wonder' : 'think', look: turn ? [-.1, 0] : [.8, .3], tilt: turn ? -5 : 0 });
    return world(c, [[.85, P('lab_back')], [1, P('lab_bench') + inner]]) + filmFrame() + ribbon(t);
  });
  // n04: the title card
  cut(S('n04'), t => {
    const a = t - S('n04');
    const c = [1150, 610, 1.6];
    let s = `<g style="filter:blur(6px)">${world(c, [[.85, P('lab_back')], [1, P('lab_bench') + hammer(780, 758, 1.1, 0) + birdhouse(1010, 760, .95)]])}</g><rect width="1920" height="1080" fill="#2a1408" opacity=".5"/>`;
    const p = pop(t, S('n04') - .05, .55);
    let inner = txt(0, -78, 'EPISODE 3', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 6 });
    inner += txt(0, 6, 'Good Servant...', { size: 78, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 940 });
    inner += txt(0, 96, '...or Terrible Master?', { size: 78, font: 'Fraunces', weight: 900, fill: '#8a3a1e', stroke: false, max: 940 });
    s += FX.parch(960, 560, 1080, 330, inner, p);
    const lg = pop(t, S('n04') + .15, .6);
    if (lg > 0) s += `<g transform="translate(960 370) scale(${f2(popScale(Math.min(1, lg)) * .62)})">${leafEmblem(1)}</g>`;
    s += FX.sparkles(t, 960, 560, 520, 8, 101, '#fff3c4');
    return s;
  });

  // ═════════════ GROWN-UPS' MOMENT (the library at dusk) ═════════════
  const OWL = { x: 520, y: 846 };
  const tClack = S('e08') + .6;
  function owlDesk(t, o = {}) {
    let s = '';
    // the book Professor Hoot closes (clack)
    const cl = prog(t, tClack - .35, tClack, Ease.in);
    s += `<g transform="translate(860 846)">${shadow(0, 2, 150, 12, .5)}`;
    s += `<path d="M-120 0 L-112 -22 Q-60 -34 0 -20 L0 0 Q-60 -12 -120 0Z" fill="#fbf1d6" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M-120 0 L-120 8 H120 V0" fill="#2f6b8f" stroke="${OUT}" stroke-width="4"/>`;
    const sx = Math.cos(cl * Math.PI);  // right half folds over onto the left
    s += `<g transform="scale(${f2(Math.abs(sx) < .04 ? .04 * Math.sign(sx || 1) : sx)} 1)"><path d="M0 -20 Q60 -34 112 -22 L120 0 Q60 -12 0 0Z" fill="${sx > 0 ? '#fbf1d6' : '#2f6b8f'}" stroke="${OUT}" stroke-width="4"/></g>`;
    if (cl >= 1) s += `<path d="M-120 0 L-116 -24 H-4 L0 0Z" fill="#2f6b8f" stroke="${OUT}" stroke-width="4"/><path d="M-100 -14 H-20" stroke="#e8c56a" stroke-width="4"/>`;
    s += `</g>`;
    if (t > tClack && t < tClack + 1.4) s += FX.dust(t, tClack, 860, 830, 4, 51, '#f3e6cc');
    // candle in a holder (warm, gentle flicker)
    s += PROP.candle(1340, 846, .62, t, { halo: true });
    // the flower pot where a mustard seed will be planted
    s += `<g transform="translate(1150 846)">${shadow(0, 2, 70, 9, .5)}<path d="M-50 -70 H50 L40 0 H-40Z" fill="#c8704a" stroke="${OUT}" stroke-width="5"/><rect x="-58" y="-84" width="116" height="20" rx="6" fill="#d9845a" stroke="${OUT}" stroke-width="5"/><ellipse cx="0" cy="-82" rx="48" ry="7" fill="#5a3a20"/></g>`;
    const seed = W('e10', 'plant') - .1, fall = prog(t, seed, seed + .45, Ease.in);
    if (fall > 0 && fall < 1) s += `<ellipse cx="1150" cy="${f1(lerp(620, 760, fall))}" rx="7" ry="9" fill="#c9961e" stroke="${OUT}" stroke-width="2.5"/>`;
    const sprout = prog(t, seed + .5, seed + 1.1, EB), grow = prog(t, S('e11') - .1, S('e11') + 1.6, Ease.out);
    if (sprout > 0 && grow < .05) s += `<g transform="translate(1150 762) scale(${f2(sprout)})"><path d="M0 0 V-34" stroke="#5f9a3c" stroke-width="5"/><path d="M0 -26 C-18 -30 -24 -44 -22 -50 C-8 -48 -2 -38 0 -26Z M0 -30 C16 -38 24 -50 22 -56 C8 -52 2 -42 0 -30Z" fill="#7ab85a" stroke="${OUT}" stroke-width="2.5"/></g>`;
    if (grow > 0) s += `<g transform="translate(1150 762) scale(${f2(lerp(.35, 1.5, grow))})">${mustard(0, 0, t, 1)}</g>` + (grow > .5 ? FX.sparkles(t, 1150, 600, 120, 6, 61, '#fff3c4') : '');
    return s;
  }
  function owl(t, o = {}) {
    const pose = t < tClack ? 'book' : (o.pose || 'gesture');
    return A('owl', t, { x: OWL.x, y: OWL.y, s: 1.25, pose, look: t < tClack ? [.6, .5] : [0, 0] });
  }
  const libShot = (t, c, inner) => SETS.ep2.scene('libDusk', t, c, inner);
  // little icons for the Grown-Ups' Moment
  const mortarboard = `<g><path d="M-46 -10 L0 -30 L46 -10 L0 10Z" fill="#3a3448" stroke="${OUT}" stroke-width="4"/><path d="M-26 0 V20 Q0 32 26 20 V0" fill="#4a4458" stroke="${OUT}" stroke-width="4"/><path d="M0 -10 L34 2 V24" stroke="#d9b048" stroke-width="4" fill="none"/><circle cx="34" cy="28" r="6" fill="#d9b048" stroke="${OUT}" stroke-width="2.5"/></g>`;
  const apple = `<g><path d="M0 -24 C-24 -38 -46 -18 -40 8 C-36 30 -14 42 0 34 C14 42 36 30 40 8 C46 -18 24 -38 0 -24Z" fill="#c8644a" stroke="${OUT}" stroke-width="4"/><path d="M-22 -16 C-30 -8 -30 6 -26 14" stroke="#e8a088" stroke-width="5" fill="none"/><path d="M0 -24 Q2 -38 10 -44" stroke="${OUT}" stroke-width="4" fill="none"/><path d="M6 -36 C16 -48 30 -46 32 -40 C22 -32 12 -32 6 -36Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>`;
  const family = `<g><circle cx="-24" cy="-26" r="12" fill="#e8b890" stroke="${OUT}" stroke-width="3"/><path d="M-40 26 V-4 Q-24 -16 -8 -4 V26Z" fill="#2f6b8f" stroke="${OUT}" stroke-width="3"/><circle cx="18" cy="-20" r="11" fill="#c8945e" stroke="${OUT}" stroke-width="3"/><path d="M4 26 V2 Q18 -10 32 2 V26Z" fill="#c8644a" stroke="${OUT}" stroke-width="3"/><circle cx="-2" cy="2" r="8" fill="#e8c8a0" stroke="${OUT}" stroke-width="3"/><path d="M-12 28 V18 Q-2 10 8 18 V28Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>`;
  const classroom = `<g><rect x="-40" y="-32" width="80" height="54" rx="4" fill="#2f4a3a" stroke="#8a5a34" stroke-width="6"/><text x="0" y="4" text-anchor="middle" font-family="Patrick Hand" font-size="28" fill="#f4f1e6">ABC</text><path d="M-30 30 L-36 40 M30 30 L36 40" stroke="${OUT}" stroke-width="4"/></g>`;
  const coop = `<g>${[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 - Math.PI / 4; return `<circle cx="${f1(Math.cos(a) * 24)}" cy="${f1(Math.sin(a) * 24)}" r="12" fill="${['#c8644a', '#2f6b8f', '#7ab85a', '#d9a62a'][i]}" stroke="${OUT}" stroke-width="3"/>`; }).join('')}<circle r="34" fill="none" stroke="#c9961e" stroke-width="4" stroke-dasharray="6 6"/><path d="M-6 0 C-6 -8 6 -8 6 0 C6 6 0 10 0 10 C0 10 -6 6 -6 0Z" fill="#c8644a"/></g>`;
  const shareIcon = `<path d="M-20 14 C-18 -4 -4 -10 6 -10 V-20 L22 -4 L6 12 V2 C-4 2 -14 6 -20 14Z" fill="#3f8f86" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  trans(S('e08'), 'leaf', 1.1, { seed: 21 });
  // e08-e09: Professor Hoot closes her book and makes a confession to the grown-ups
  cut(S('e08'), t => {
    const c = camKF(t, [[S('e08'), [960, 560, 1.0]], [S('e09') + 1.5, [900, 590, 1.1]], [S('e10'), [880, 600, 1.14]]], Ease.sine);
    let s = libShot(t, c, owl(t) + owlDesk(t));
    const hd = pin(t, S('e08') + .3, S('e09') + 5.5, .5);
    if (hd > 0) s += pillText(330, 92, 'For Grown-Ups', { size: 40, op: hd, col: BROWN });
    const p1 = pop(t, W('e09', 'university') - .3, .5), p2 = pop(t, W('e09', 'before') - .25, .5);
    if (p1 > 0) {
      let inner = `<g transform="translate(-190 -40)">${chip(0, 0, 80, `<g transform="scale(1.25)">${mortarboard}</g>`, p1)}</g>` + `<g opacity="${f2(p1)}">${txt(-190, 96, 'at university', { size: 38, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
      if (p2 > 0) inner += arrow(-70, -40, 60, -40, '#c9961e', 8, clamp(p2 * 2)) + `<g transform="translate(190 -40)">${chip(0, 0, 80, `<g transform="scale(1.2)">${apple}</g>`, p2)}</g>` + `<g opacity="${f2(p2)}">${txt(190, 96, 'before lunch!', { size: 38, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
      s += FX.parch(1360, 430, 720, 360, inner, p1);
    }
    return s;
  });
  // e10-e11: share Little Oak; a mustard seed is planted, and grows
  cut(S('e10'), t => {
    const c = camKF(t, [[S('e10'), [900, 600, 1.12]], [S('e11') - .4, [960, 600, 1.14]], [S('z00'), [1080, 640, 1.34]]], Ease.sine);
    let s = libShot(t, c, owl(t, { pose: t > W('e10', 'sharing') - .2 && t < W('e10', 'little', 1) ? 'present' : 'gesture' }) + owlDesk(t));
    const fade = 1 - prog(t, W('e10', 'little', 1) - .5, W('e10', 'little', 1));
    if (fade > 0) {
      [['family', 'family', family], ['classroom', 'classroom', classroom], ['co', 'co-op', coop]].forEach(([w, lab, ic], i) => {
        const q = pop(t, W('e10', w) - .15, .45); if (q <= 0) return;
        const x = 1060 + i * 260, y = 210;
        s += `<g opacity="${f2(fade)}">${chip(x, y, 76, `<g transform="scale(1.25)">${ic}</g>`, q)}${pillText(x, y + 124, lab, { size: 34, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) })}</g>`;
      });
      const sh = pop(t, W('e10', 'sharing') - .2, .5);
      if (sh > 0) s += `<g opacity="${f2(fade)}" transform="translate(1320 520) scale(${f2(popScale(Math.min(1, sh)))})"><rect x="-330" y="-60" width="660" height="120" rx="60" fill="${CREAM}" stroke="${OUT}" stroke-width="5"/><g transform="translate(-262 0) scale(1.3)">${shareIcon}</g>${txt(30, 14, 'Share Little Oak', { size: 46, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 470 })}</g>`;
    }
    const ll = pop(t, W('e10', 'little', 1) - .2, .7) * (1 - prog(t, S('e11') - .3, S('e11') + .1));
    if (ll > 0) s += pillText(900, 952, 'Little by little, faithful and true...', { size: 58, font: 'Caveat', weight: 700, bg: '#3a2214', col: '#fff7e6', op: ll });
    const ms = pop(t, S('e11') - .05, .5);
    if (ms > 0) s += pillText(940, 140, '...that’s how a mustard seed grows!', { size: 62, font: 'Caveat', weight: 700, bg: '#3a2214', col: GOLD, op: ms });
    return s;
  });

  // ═════════════ END: the Trading Post at sunset; a stray Fox Buck lands in the puddle; the end card ═════════════
  const Z0 = S('z00'), tLand = Z0 + 3.3;
  cut(Z0, t => {
    const lt = t - Z0;
    const c = camKF(lt, [[0, [1150, 790, 1.6]], [4.6, [960, 540, 1.0]]], Ease.io);
    // the bill drifts past the right window, flutters, and lands in the puddle
    let bill = '';
    const u = clamp((t - (Z0 + .3)) / (tLand - Z0 - .3));
    if (t < tLand) {
      const x = lerp(1330, 1236, u) + Math.sin(u * Math.PI * 3) * 70, y = lerp(470, 976, Ease.sine(u)), rot = Math.sin(u * Math.PI * 4) * 28;
      bill = PROP.bill(x, y, .62, rot, { flip: Math.cos(u * Math.PI * 3), curl: .3 });
    } else bill = `<g transform="translate(1236 978) scale(1 .42)">${PROP.bill(0, 0, .62, -8, { op: .82 })}</g>`;
    let s = SETS.ep2.scene('sunset', t, c, bill, { ripple: t > tLand ? t - tLand : undefined, rx: 1236, ry: 980 });
    const lg = pop(t, Z0 + 4.9, .9);
    if (lg > 0) {
      s += `<rect width="1920" height="1080" fill="#2a1408" opacity="${f2(Math.min(1, lg) * .55)}"/>`;
      s += `<g transform="translate(960 400) scale(${f2(popScale(Math.min(1, lg)))})">${leafEmblem(1)}`;
      const w1 = textW('LITTLE', 132), w2 = textW('OAK', 132), gap = 46, x0 = -(w1 + gap + w2) / 2;
      s += txt(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: '#ffe28a', sw: 18 }) + txt(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: '#ffe28a', sw: 18 });
      s += `</g>`;
      const n = pop(t, Z0 + 6.1, .6);
      if (n > 0) s += `<g opacity="${f2(n)}">${txt(960, 860, 'Next: Episode 3 · Good Servant... or Terrible Master?', { size: 42, font: 'Nunito', weight: 900, fill: '#fff7e6', sw: 7, max: 1300 })}${txt(960, 930, 'Little by little, faithful and true.', { size: 44, font: 'Caveat', weight: 700, fill: '#ffe9a0', sw: 6 })}</g>`;
    }
    const out = prog(t, En('z00') - 1.2, En('z00'), Ease.sine);
    if (out > 0) s += `<rect width="1920" height="1080" fill="#000" opacity="${f2(out)}"/>`;
    return s;
  });
})();
