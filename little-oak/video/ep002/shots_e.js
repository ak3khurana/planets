// EP002 shot list, part E: Steward Challenge, Seed Recap, the Memory Verse Song (Proverbs 16:16, a waltz),
// the night workshop + the NEXT TIME teaser for Episode 3, the Grown-Ups' Moment, and the end card.
// Pacing: calm (average shot well over 4 s; the teaser cuts every 2-3 s); cameras only drift and ease.
(function () {
  'use strict';

  // ═════════════ shared bits for this part ═════════════
  // Style 2 ("folk-modern", the default): flat colour planes, no outlines, planar shading lit from the upper left, the
  // STYLE palette, cream paper cards with teal frames. Every style-2 change in this file sits behind V2, so style 1
  // draws exactly as before; STYLE is only read when V2 is on.
  const V2 = STYLE_V2, PAL2 = V2 ? STYLE.PAL : null;
  const CREAM = V2 ? PAL2.milk : '#fff7e2', INK = V2 ? PAL2.ink : '#3b2719', BROWN = V2 ? '#4e2f22' : '#6b3f12', TEAL = V2 ? '#38636b' : '#2f6b8f', GOLD = V2 ? PAL2.honeyLit : '#ffe08a', TERRA = V2 ? PAL2.coralDk : '#b8582e';
  const DEEP = '#3a2214';                               // the deep-brown backing of gold or cream lettering
  const ramp = (t, a, d = .5, e = Ease.io) => prog(t, a, a + d, e);
  // Ease.back is a hair above 0 at x = 0 (floating point), which would show things before their time: pin the ends
  const EB = x => x <= 0 ? 0 : x >= 1 ? 1 : Ease.back(x);
  // ───── style-2 drawing kit (used only when V2) ─────
  const dk = (h, k) => STYLE.dk(h, k), lt = (h, k) => STYLE.lit(h, k), mixc = (a, b, k) => STYLE.mix(a, b, k);
  const lune = (cx, cy, rx, ry, a1, a2, col, ex) => STYLE.lune(cx, cy, rx, ry, a1, a2, col, ex);
  const SHD2 = '#3a2117';                               // flat offset shadows (warm, never black)
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const clipIn = (d, inner) => { const id = uid('ec'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const ell = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const BOARD2 = V2 ? mixc(PAL2.slateDk, PAL2.mossDk, .45) : '#2f4a3a';   // the recap chalkboard's face (v2 recap stage)
  // a printed paper pill: flat offset shadow, a frame band (darker along the bottom: a bevel), the face, an ochre rule.
  // Dark pills (deep-brown face) carry only an inset ochre rule.
  function pill2(x, y, w, h, o = {}) {
    const r = h / 2, x0 = x - w / 2, y0 = y - h / 2;
    let s = fl(rr(x0 + 6, y0 + 8, w, h, r), SHD2, `opacity="${o.dark ? .3 : .22}"`);
    if (o.dark) {
      const face = o.bg || '#3d2519';
      return s + fl(rr(x0, y0, w, h, r), face) + fl(rr(x0, y0 + h * .62, w, h * .38, r), dk(face, .25), 'opacity=".5"') + `<path d="${rr(x0 + 6, y0 + 6, w - 12, h - 12, r - 6)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4" opacity=".8"/>`;
    }
    const F = o.frame || PAL2.tealDk, T = o.T || Math.max(4.5, Math.min(9, h * .085));
    s += fl(rr(x0, y0, w, h, r), dk(F, .24)) + fl(rr(x0, y0, w, h - T * .9, r), F) + fl(rr(x0 + r * .5, y0, w - r, 2.5, 1), lt(F, .2));
    s += fl(rr(x0 + T, y0 + T, w - 2 * T, h - 2 * T, r - T), o.bg || PAL2.milk);
    s += `<path d="${rr(x0 + T - 1, y0 + T - 1, w - 2 * T + 2, h - 2 * T + 2, r - T + 1)}" fill="none" stroke="${o.rule || PAL2.ochre}" stroke-width="2.4"/>`;
    return s;
  }
  // a printed round seal: teal ring (shade on the lower right), cream face, a ring of ochre seed dots
  function seal2(r, bg) {
    let s = circ(6, 8, r, SHD2, 'opacity=".22"') + circ(0, 0, r, PAL2.tealDk) + lune(0, 0, r, r, 315, 135, dk(PAL2.tealDk, .22));
    s += circ(0, 0, r - 6, bg || PAL2.milk) + lune(0, 0, r - 6, r - 6, 330, 150, PAL2.paper);
    const n = Math.round(r * .36);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; s += circ(Math.cos(a) * (r - 12.5), Math.sin(a) * (r - 12.5), 2.1, PAL2.ochre); }
    return s;
  }
  // lettering printed without an outline: an offset darker print underneath, then the colour (big display words)
  function print2(x, y, s, o) {
    const off = o.off || o.size * .05;
    return txt(x + off, y + off * 1.3, s, Object.assign({}, o, { fill: o.under || SHD2, stroke: false })).replace('<text ', `<text opacity="${o.underOp || .55}" `) + txt(x, y, s, Object.assign({}, o, { stroke: false }));
  }
  // a little sprout: two leaves on a stem, each leaf split along its midrib (lit / shade)
  function sprout2(s = 1) {
    const L = 'M0 -30C-22 -36 -30 -54 -26 -62C-10 -58 -2 -46 0 -30Z', Lh = 'M0 -30C-12 -40 -20 -50 -26 -62C-10 -58 -2 -46 0 -30Z';
    const Rr = 'M0 -36C20 -46 30 -60 28 -68C10 -64 2 -52 0 -36Z', Rh = 'M0 -36C12 -48 22 -58 28 -68C10 -64 2 -52 0 -36Z';
    return `<g transform="scale(${s})"><path d="M-2.6 0V-40H2.6V0Z" fill="${PAL2.moss}"/>${fl(L, PAL2.sageLit)}${fl(Lh, PAL2.sage)}${fl(Rr, PAL2.sage)}${fl(Rh, PAL2.sageDk)}</g>`;
  }
  // cream pill with dark lettering, sized to its words
  function pillText(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900;
    const w = textW(text, size, font, wt, o.ls || 0, o.italic) + (o.pad || 64), h = size * 1.62;
    const op = o.op === undefined ? 1 : o.op; if (op <= 0) return '';
    if (V2) return `<g opacity="${f2(op)}">${pill2(x, y, w, h, { bg: o.bg === DEEP ? undefined : o.bg, dark: o.bg === DEEP })}${txt(x, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
    return `<g opacity="${f2(op)}"><rect x="${f1(x - w / 2 + 5)}" y="${f1(y - h / 2 + 7)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${OUT}" opacity=".25"/><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${o.bg || CREAM}" stroke="${OUT}" stroke-width="5"/>${txt(x, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    if (V2) return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${seal2(r, o.bg)}${inner}</g>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}><circle cy="6" r="${r}" fill="${OUT}" opacity=".22"/><circle r="${r}" fill="${o.bg || CREAM}" stroke="${OUT}" stroke-width="5"/><circle r="${r - 9}" fill="none" stroke="#e6cf9e" stroke-width="3"/>${inner}</g>`;
  }
  // the Little Oak leaf emblem (Episode 1's end card)
  function leafEmblem(s = 1) {
    if (V2) {
      // a planar gold seal with a ring of cream dots, a cream face, a two-tone oak leaf and an acorn
      let g = `<g transform="scale(${s})">` + circ(7, 9, 120, SHD2, 'opacity=".25"') + circ(0, 0, 120, PAL2.ochre) + lune(0, 0, 120, 120, 315, 135, PAL2.ochreDk) + lune(0, 0, 120, 120, 165, 280, PAL2.ochreLit);
      for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; g += circ(Math.cos(a) * 110.5, Math.sin(a) * 110.5, 2.6, PAL2.honeyLit); }
      g += circ(0, 0, 100, PAL2.milk) + lune(0, 0, 100, 100, 330, 150, PAL2.paper) + `<circle r="100" fill="none" stroke="${PAL2.ochreDk}" stroke-width="3"/>`;
      g += `<g transform="translate(-6 -4) rotate(-18)">${GEO.leaf(0, 4, 2.15, 0, PAL2.moss)}<path d="M-1.3 -70H1.3V52H-1.3Z M0 -34L20 -48L21 -46L1 -31Z M0 -34L-20 -48L-21 -46L-1 -31Z M0 -4L26 -14L27 -12L1 -1Z M0 -4L-26 -14L-27 -12L-1 -1Z M0 22L20 14L21 16L1 25Z M0 22L-20 14L-21 16L-1 25Z" fill="${lt(PAL2.moss, .35)}" opacity=".7"/></g>`;
      return g + `<g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g></g>`;
    }
    return `<g transform="scale(${s})"><circle r="120" fill="url(#gGold)" stroke="${OUT}" stroke-width="7"/><circle r="100" fill="#fbf1d6" stroke="#c9961e" stroke-width="4"/>` +
      `<g transform="translate(-6 -6) rotate(-18)"><path d="M0 70 V-74" stroke="#4f7a32" stroke-width="7"/><path d="M0 -84 C16 -84 22 -70 16 -60 C34 -64 42 -48 30 -38 C48 -38 54 -18 38 -10 C56 -6 58 16 40 20 C52 30 46 50 26 44 C22 56 8 62 0 60 C-8 62 -22 56 -26 44 C-46 50 -52 30 -40 20 C-58 16 -56 -6 -38 -10 C-54 -18 -48 -38 -30 -38 C-42 -48 -34 -64 -16 -60 C-22 -70 -16 -84 0 -84Z" fill="#7ab85a" stroke="${OUT}" stroke-width="4.5"/><path d="M0 -60 V56 M0 -30 L22 -44 M0 -30 L-22 -44 M0 0 L28 -10 M0 0 L-28 -10 M0 26 L22 18 M0 26 L-22 18" stroke="#4f7a32" stroke-width="3.5" fill="none"/></g><g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g></g>`;
  }
  // a sawn tree stump: (x, y) = centre of the top face
  function stump(x, y, w = 200, h = 130) {
    const ry = w * .17;
    if (V2) {
      // planar bark (lit strip on the left, shade on the right, tone-on-tone stripes), a sawn top with growth rings
      const body = `M${-w / 2} 0V${h - 10}Q${-w / 2 - 26} ${h + 6} ${-w / 2 - 34} ${h + 8}H${w / 2 + 34}Q${w / 2 + 26} ${h + 6} ${w / 2} ${h - 10}V0Z`;
      let g = `<g transform="translate(${f1(x)} ${f1(y)})">${shadow(0, h + 4, w * .72, 16, .6)}` + fl(body, PAL2.wood);
      g += clipIn(body, fl(`M${-w / 2 - 40} -10H${f1(-w * .26)}V${h + 20}H${-w / 2 - 40}Z`, lt(PAL2.wood, .14)) + fl(`M${f1(w * .2)} -10H${w / 2 + 40}V${h + 20}H${f1(w * .2)}Z`, dk(PAL2.wood, .2)) + STYLE.pat(body, 'stripes', 'd', .12));
      g += [[-.3, ry, h - 6], [-.05, ry + 4, h], [.22, ry + 2, h - 4]].map(([k, a, b]) => fl(`M${f1(w * k - 2.5)} ${f1(a)}L${f1(w * k + 2.5)} ${f1(a)}L${f1(w * k + 1.5)} ${f1(b)}L${f1(w * k - 1.5)} ${f1(b)}Z`, PAL2.bark, 'opacity=".55"')).join('');
      g += ell(0, 3, w / 2, ry, dk(PAL2.woodLit, .2)) + ell(0, 0, w / 2 - 3, ry - 3, PAL2.woodLit) + lune(0, 0, w / 2 - 3, ry - 3, 340, 160, dk(PAL2.woodLit, .07));
      g += `<ellipse rx="${f1(w * .33)}" ry="${f1(ry * .64)}" fill="none" stroke="${dk(PAL2.woodLit, .16)}" stroke-width="2.6"/><ellipse rx="${f1(w * .17)}" ry="${f1(ry * .33)}" fill="none" stroke="${dk(PAL2.woodLit, .16)}" stroke-width="2.6"/>` + ell(0, 0, 4, 2.4, dk(PAL2.woodLit, .22));
      return g + `</g>`;
    }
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
    // a coloured tag (style 2: flat, with a darker lower bevel)
    const tag = (x, y, w, col) => V2 ? fl(rr(x, y, w, 66, 33), dk(col, .24)) + fl(rr(x, y, w, 61, 30.5), col) : `<rect x="${x}" y="${y}" width="${w}" height="66" rx="33" fill="${col}" stroke="${OUT}" stroke-width="4"/>`;
    if (r1 > 0) inner += `<g opacity="${f2(r1)}">${tag(L, -238, 178, TEAL)}${txt(L + 89, -193, 'WHEN', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 })}${txt(L + 200, -191, 'I see a price tag,', { size: 44, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 420 })}</g>` + PROP.priceTag(330, -290, .34, '?', { t, string: 40 });
    if (r2 > 0) inner += `<g opacity="${f2(r2)}">${tag(L, -138, 200, TERRA)}${txt(L + 100, -93, 'I WILL', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 })}${txt(L + 222, -91, 'ask my grown-up:', { size: 44, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 400 })}</g>`;
    if (r3 > 0) inner += `<g opacity="${f2(r3)}">${txt(0, 6, '“What would we trade', { size: 54, font: 'Fraunces', weight: 800, fill: BROWN, stroke: false, max: 780 })}${txt(0, 74, 'if there were no money?”', { size: 54, font: 'Fraunces', weight: 800, fill: BROWN, stroke: false, max: 780 })}</g>`;
    if (r4 > 0) {
      // barter goods: what we could trade instead
      const goods = [PROP.acornPile(0, 0, .36, 5), PROP.berryBasket(0, 0, .34), PROP.featherBundle(0, 0, .3)];
      goods.forEach((g, i) => { const q = popScale(clamp(r4 * 2.2 - i * .5)); if (q > 0) inner += `<g transform="translate(${-220 + i * 220} 196) scale(${f2(q)})">${g}</g>`; });
      const qc = V2 ? PAL2.ochreDk : '#c9961e';
      if (r4 > .6) inner += txt(-110, 170, '?', { size: 54, font: 'Fraunces', fill: qc, stroke: false }) + txt(110, 170, '?', { size: 54, font: 'Fraunces', fill: qc, stroke: false });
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
      if (h > 0) s += pillText(960, 88, 'Thank God together for...', { size: 56, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: Math.min(h, fade) });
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
      let b;
      if (V2) {
        // a slate cover (lit on the left), cream pages with a soft gutter, a page-stack edge, flat offset shadow
        const cover = 'M-344 -180Q-170 -206 0 -178Q170 -206 344 -180V196Q170 172 0 198Q-170 172 -344 196Z';
        b = fl(cover, SHD2, 'opacity=".22" transform="translate(9 11)"') + fl(cover, PAL2.slate) + clipIn(cover, fl('M-360 -220H-120V220H-360Z', PAL2.slateLit) + fl('M120 -220H360V220H120Z', PAL2.slateDk));
        b += fl('M-330 170Q-170 146 0 172Q170 146 330 170L330 184Q170 160 0 186Q-170 160 -330 184Z', PAL2.paper3);
        b += fl('M-330 -170Q-170 -196 0 -168Q170 -196 330 -170V170Q170 146 0 172Q-170 146 -330 170Z', PAL2.milk);
        b += fl('M-40 -172Q-16 -170 0 -168V172Q-16 168 -40 170Z', PAL2.paper2) + fl('M0 -168Q14 -170 30 -172V170Q14 168 0 172Z', PAL2.paper) + fl('M-1.6 -168H1.6V172H-1.6Z', PAL2.paper3);
        [[-90], [-20], [50]].forEach(([y], i) => b += fl(rr(48, y - 22, 36, 36, 6), PAL2.paper3) + fl(rr(48, y - 22, 36, 32, 6), PAL2.paper2) + `<path d="M104 ${y} h${[170, 150, 120][i]}" stroke="${PAL2.paper3}" stroke-width="5"/>`);
      } else {
        b = `<path d="M-330 -170 Q-170 -196 0 -168 Q170 -196 330 -170 V170 Q170 146 0 172 Q-170 146 -330 170Z" fill="#fff7e2" stroke="${OUT}" stroke-width="6"/><path d="M0 -168 V172" stroke="${OUT}" stroke-width="4"/><path d="M-330 170 Q-170 146 0 172 Q170 146 330 170 L330 186 Q170 162 0 188 Q-170 162 -330 186Z" fill="#c98f5a" stroke="${OUT}" stroke-width="4"/>`;
      }
      b += txt(-166, -110, 'The No-Money', { size: 40, font: 'Caveat', weight: 700, fill: BROWN, stroke: false }) + txt(-166, -66, 'Game', { size: 40, font: 'Caveat', weight: 700, fill: BROWN, stroke: false });
      b += PROP.priceTag(-166, -40, .4, '?', { string: 30 });
      if (!V2) [[-90], [-20], [50]].forEach(([y], i) => b += `<rect x="48" y="${y - 22}" width="36" height="36" rx="6" fill="#fff" stroke="${OUT}" stroke-width="3.5"/><path d="M104 ${y} h${[170, 150, 120][i]}" stroke="#c9b48a" stroke-width="5"/>`);
      b += `<path d="M54 ${-108} l10 14 l20 -26" stroke="${V2 ? PAL2.mossDk : '#4f8a3e'}" stroke-width="7" fill="none" opacity="${f2(prog(t, W('k04', 'journal') - .1, W('k04', 'journal') + .3))}"/>`;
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
    if (V2) {
      // planar wood: lit strip left, shade right, a recessed panel for the acorn emblem, a cap and a dark plinth
      const body = `M${x - 92} ${top}H${x + 92}L${x + 104} 1000H${x - 104}Z`;
      let g = shadow(x, 1002, 130, 16, .7) + fl(body, PAL2.wood) + clipIn(body, fl(`M${x - 120} ${top}H${x - 62}V1010H${x - 120}Z`, lt(PAL2.wood, .12)) + fl(`M${x + 54} ${top}H${x + 120}V1010H${x + 54}Z`, dk(PAL2.wood, .2)) + STYLE.pat(body, 'stripes', 'd', .1));
      g += fl(`M${x - 80} ${top + 106}H${x + 80}V${top + 208}H${x - 80}Z`, dk(PAL2.wood, .1)) + fl(`M${x - 80} ${top + 106}H${x + 80}V${top + 113}H${x - 73}V${top + 208}H${x - 80}Z`, dk(PAL2.wood, .26));
      g += fl(`M${x - 108} 984H${x + 108}V1002H${x - 108}Z`, PAL2.woodDk);
      g += fl(`M${x - 102} ${top - 8}H${x + 102}V${top + 22}H${x - 102}Z`, PAL2.woodLit) + fl(`M${x - 102} ${top + 13}H${x + 102}V${top + 22}H${x - 102}Z`, dk(PAL2.woodLit, .22)) + fl(`M${x - 102} ${top - 8}H${x + 102}V${top - 5}H${x - 102}Z`, lt(PAL2.woodLit, .2));
      return g + `<g transform="translate(${x} ${top + 160}) scale(.62)">${acorn(0, 0, 1)}</g>`;
    }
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
    if (V2) {
      // a faceted ochre pencil (lit, base and shade facets), a wood tip with its shade half, a grey ferrule, a rose eraser
      const L = len;
      let g = `<g transform="translate(${f1(hand[0])} ${f1(hand[1])}) rotate(${f2(deg)})">` + fl(`M-6 -8H${f1(L - 30)}V-2.7H-6Z`, PAL2.ochreLit) + fl(`M-6 -2.7H${f1(L - 30)}V2.7H-6Z`, PAL2.ochre) + fl(`M-6 2.7H${f1(L - 30)}V8H-6Z`, PAL2.ochreDk);
      g += fl(`M${f1(L - 30)} -8L${f1(L)} 0L${f1(L - 30)} 8Z`, PAL2.paper3) + fl(`M${f1(L - 30)} 0L${f1(L)} 0L${f1(L - 30)} 8Z`, dk(PAL2.paper3, .16)) + fl(`M${f1(L - 9)} -3L${f1(L)} 0L${f1(L - 9)} 3Z`, PAL2.ink);
      g += fl('M-10 -9H-2V9H-10Z', PAL2.greyL) + fl('M-10 3H-2V9H-10Z', PAL2.grey) + fl(rr(-24, -9, 16, 18, 4), PAL2.rose) + fl(rr(-24, 1, 16, 8, 3), dk(PAL2.rose, .16));
      return [g + `</g>`, [ex, ey]];
    }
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
      s += `<g transform="translate(${AC[i][0]} ${AC[i][1]}) scale(${f2(sc)}) rotate(${f2(tapK * 8 * Math.sin(t * 20))})">${acorn(0, 0, .82, open)}${open > .5 ? `<path d="M-14 0 l10 12 l20 -26" stroke="${V2 ? PAL2.mossDk : '#7ab85a'}" stroke-width="8" fill="none"/>` : ''}</g>`;
      if (cur) s += `<circle cx="${AC[i][0]}" cy="${AC[i][1]}" r="62" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${AC[i][0]} ${AC[i][1]})"/>`;
    });
    // the Seed from the Past: a little sprout that grows when Grandpa's question is answered
    const sp = prog(t, W('q12', 'steward') - .1, W('q12', 'steward') + .6, EB), on = t >= S('q10') - .3;
    if (V2) {
      s += `<g transform="translate(${SEEDP[0]} ${SEEDP[1]}) scale(${f2(on ? 1 : .82)})">` + ell(0, 18, 30, 9, PAL2.barkDk) + ell(0, 10, 16, 20, PAL2.ochre) + lune(0, 10, 16, 20, 320, 120, PAL2.ochreDk) + lune(0, 10, 16, 20, 170, 265, PAL2.ochreLit);
      if (sp > 0) s += `<g transform="translate(0 -6) scale(${f2(sp)})">${sprout2(1)}</g>`;
    } else {
    s += `<g transform="translate(${SEEDP[0]} ${SEEDP[1]}) scale(${f2(on ? 1 : .82)})"><ellipse cx="0" cy="18" rx="30" ry="9" fill="#6a4a2a"/><ellipse cx="0" cy="10" rx="16" ry="20" fill="#c98a3a" stroke="${OUT}" stroke-width="3.5"/>`;
    if (sp > 0) s += `<g transform="translate(0 -6) scale(${f2(sp)})"><path d="M0 0 V-40" stroke="#5f9a3c" stroke-width="6"/><path d="M0 -30 C-22 -36 -30 -54 -26 -62 C-10 -58 -2 -46 0 -30Z M0 -36 C20 -46 30 -60 28 -68 C10 -64 2 -52 0 -36Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>`;
    }
    s += `</g>`;
    if (on && t < S('m00')) s += `<circle cx="${SEEDP[0]}" cy="${SEEDP[1]}" r="58" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${SEEDP[0]} ${SEEDP[1]})"/>`;
    return s;
  }
  // a friendly "say it out loud" bubble with an acorn countdown (viewer-response pause)
  function sayBubble(x, y, prompt, fr, p) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${x} ${y}) scale(${f2(popScale(Math.min(1, p)))})">`;
    if (V2) {
      // a paper speech bubble: flat offset shadow, a shade band along its foot, an ochre rule, a tail
      const bub = rr(-330, -74, 660, 148, 40), tail = 'M-252 66L-288 118L-196 66Z';
      s += `<g transform="translate(8 10)" opacity=".22">${fl(bub, SHD2)}${fl(tail, SHD2)}</g>` + fl(bub, PAL2.milk) + fl(tail, PAL2.paper2) + clipIn(bub, fl('M-340 46H340V90H-340Z', PAL2.paper2));
      s += `<path d="${rr(-321, -65, 642, 130, 32)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    } else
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
        b += `<g transform="translate(${BX} 540) scale(${f2(k)})">${PROP.arrowsTriangle(-330, -4, 74, 1, { style: 'chalk', board: BOARD2, q: 0, t })}${txt(90, 34, 'Barter!', { size: 104, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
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
  // style 2: a letter tile (flat shadow, darker lower bevel, lit top edge) and a small framed paper card, centred on 0,0
  const tile2 = (w, face) => fl(rr(-w / 2 + 5, -41, w, 96, 12), SHD2, 'opacity=".28"') + fl(rr(-w / 2, -48, w, 96, 12), dk(face, .2)) + fl(rr(-w / 2, -48, w, 89, 12), face) + fl(rr(-w / 2 + 10, -48, w - 20, 3, 1.5), lt(face, .35));
  const card2 = (w, h, r) => fl(rr(-w / 2 + 7, -h / 2 + 9, w, h, r), SHD2, 'opacity=".25"') + fl(rr(-w / 2, -h / 2, w, h, r), PAL2.tealDk) + fl(rr(-w / 2, -h / 2 + h - 5, w, 5, 2), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, Math.max(2, r - 4)), PAL2.milk) + `<path d="${rr(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, Math.max(2, r - 3))}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.2"/>`;
  // the Seed from the Past board: the word for someone trusted with what belongs to someone else
  function seedBoard(t) {
    let b = '';
    const k0 = pop(t, S('q10') - .1, .5);
    b += `<g opacity="${f2(k0)}">${txt(BX, 226, 'A SEED FROM THE PAST', { size: 36, font: 'Nunito', weight: 900, fill: '#ffe9a0', stroke: false, ls: 5 })}</g>`;
    const ep = pop(t, W('q10', 'last') - .2, .5);
    if (ep > 0) b += `<g transform="translate(${BX - 410} 380) rotate(-4) scale(${f2(popScale(Math.min(1, ep)))})">${V2 ? card2(172, 192, 10) : `<rect x="-86" y="-96" width="172" height="192" rx="10" fill="#fbf1d6" stroke="${OUT}" stroke-width="5"/>`}${ICON.gloves(1.05)}${godTag(4, 70, .46, -6)}<text x="0" y="-60" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="28" fill="${TEAL}">Episode 1</text></g>`;
    const tr = pop(t, W('q10', 'trusted') - .3, .5);
    if (tr > 0) b += `<g opacity="${f2(tr)}">${txt(BX + 120, 340, 'someone trusted to take care', { size: 52, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false, max: 720 })}${txt(BX + 120, 400, 'of what belongs to someone else', { size: 52, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false, max: 720 })}</g>`;
    // the word puzzle: S _ _ _ _ _ _, then the letters flip over one by one
    const tz = pop(t, W('q10', 'what') - .2, .5);
    if (tz > 0) {
      const word = 'STEWARD', w = 82, g = 12, x0 = BX - (7 * w + 6 * g) / 2 + w / 2, ta = W('q12', 'steward') - .05;
      for (let i = 0; i < 7; i++) {
        const fl = prog(t, ta + i * .09, ta + i * .09 + .25, Ease.io), shown = i === 0 || fl > .5, sy = Math.abs(Math.cos(fl * Math.PI));
        const x = x0 + i * (w + g);
        b += `<g transform="translate(${f1(x)} 540) scale(${f2(popScale(clamp(tz * 1.6 - i * .08)))} ${f2(i === 0 ? 1 : Math.max(.06, sy))})">${V2 ? tile2(w, shown && i > 0 ? GOLD : CREAM) : `<rect x="${-w / 2}" y="-48" width="${w}" height="96" rx="12" fill="${shown && i > 0 ? GOLD : CREAM}" stroke="${OUT}" stroke-width="4"/>`}${shown ? txt(0, 24, word[i], { size: 64, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }) : `<path d="M-22 26 H22" stroke="${V2 ? PAL2.paper3 : '#b89a70'}" stroke-width="6"/>`}</g>`;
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
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#${V2 ? 'stGlow' : 'gGlow'})" opacity="${f2(k)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3.5" fill="#fff6c8" opacity="${f2(k)}"/>`;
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
    const px0 = 960 - maxW / 2 - 54, pw = maxW + 108, ph = y1 - y0, prx = Math.min(60, ph / 2);
    // style 2: a deep-brown printed panel with an ochre rule; the words carry no outline
    let g = V2 ? fl(rr(px0, y0, pw, ph, prx), '#2e1d14', 'opacity=".86"') + `<path d="${rr(px0 + 7, y0 + 7, pw - 14, ph - 14, prx - 7)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4" opacity=".7"/>`
      : `<rect x="${f1(px0)}" y="${f1(y0)}" width="${f1(pw)}" height="${f1(ph)}" rx="${f1(prx)}" fill="#2a1a10" opacity=".62"/>`;
    let curW = -1; words.forEach((w, i) => { if (t >= at[i] - .06) curW = i; });
    const lit = cur.who === 'sammy' ? (V2 ? PAL2.coralLit : '#ffd0a0') : (V2 ? PAL2.honey : GOLD), unlit = V2 ? PAL2.milk : '#fff7e6';
    for (let ri = 0; ri < rows; ri++) {
      let tx = `<text y="${base[ri]}" font-family="Fraunces" font-weight="900" font-size="${f1(size)}"${V2 ? '' : ` stroke="${OUT}" stroke-width="10" paint-order="stroke"`}>`;
      words.forEach((w, i) => { if (pos[i].row === ri) tx += `<tspan x="${f1(pos[i].x)}" fill="${i <= curW ? lit : unlit}">${esc(w)}</tspan>`; });
      g += tx + `</text>`;
    }
    if (cur.who === 'sammy') g += V2 ? pillText(960, y0 - 40, '♪ Sammy’s solo ♪', { size: 36, font: 'Nunito', bg: DEEP, col: PAL2.coralLit, pad: 48 }) : txt(960, y0 - 22, '♪ Sammy’s solo ♪', { size: 36, font: 'Nunito', weight: 900, fill: '#ffd0a0', sw: 7 });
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
    // (style 2: the folk meadow is already warm and pale, so the golden-hour wash is lighter, to keep its contrast)
    s += `<rect width="1920" height="1080" fill="url(#gWarm)" opacity="${V2 ? '.22' : '.55'}"/>`;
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
      // style 2: deep-brown numerals printed over an ochre offset (no outline)
      const big = (x, y, str, size, sw) => V2 ? print2(x, y, str, { size, font: 'Fraunces', weight: 900, fill: BROWN, under: PAL2.ochre, underOp: 1, off: size * .05 }) : txt(x, y, str, { size, font: 'Fraunces', weight: 900, fill: GOLD, sw });
      if (n1 > 0) g += `<g transform="translate(800 400) scale(${f2(n1 * (1 + bmp[1]))}) rotate(-4)">${big(0, 40, '16', 150, 16)}</g>`;
      if (n1 > 0) g += `<g opacity="${f2(clamp(n1))}">${big(960, 440, ':', 130, 14)}</g>`;
      if (n2 > 0) g += `<g transform="translate(1120 400) scale(${f2(n2 * (1 + bmp[2]))}) rotate(4)">${big(0, 40, '16', 150, 16)}</g>`;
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
      s += `<g opacity="${f2(k)}">${V2 ? print2(WK.coins[i], WK.cy - 50 - a * 34, String(i + 1), { size: 54, font: 'Caveat', weight: 700, fill: PAL2.honeyLit, under: '#1e120c', underOp: .75, off: 3 }) : txt(WK.coins[i], WK.cy - 50 - a * 34, String(i + 1), { size: 54, font: 'Caveat', weight: 700, fill: '#ffe9b0', sw: 7 })}</g>`;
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
    if (nm > 0) s += `<g opacity="${f2(nm)}">${V2 ? pill2(960, 104, 520, 84, { dark: true, bg: '#24160f' }) : `<rect x="700" y="62" width="520" height="84" rx="42" fill="#1a0f08" opacity=".6"/>`}${txt(960, 118, 'That night...', { size: 46, font: 'IM Fell English', weight: 400, fill: '#fff7e6', stroke: false, italic: true })}</g>`;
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
    if (V2) {
      // ochre swallow tails (shade on the lower half, a dark fold by the card), then a printed teal-framed card
      const tl = k => { const e = k * w / 2, d = `M${e + k * 60} -30L${e - k * 10} -30L${e - k * 10} 50L${e + k * 60} 50L${e + k * 34} 10Z`; return fl(d, PAL2.ochre) + clipIn(d, fl(`M${e - 80} 12H${e + 80}V60H${e - 80}Z`, PAL2.ochreDk) + fl(`M${e - k * 10} -40H${e + k * 6}V60H${e - k * 10}Z`, dk(PAL2.ochreDk, .2))); };
      s += tl(-1) + tl(1) + fl(rr(-w / 2 + 8, -h / 2 + 10, w, h, 14), SHD2, 'opacity=".24"');
      s += fl(rr(-w / 2, -h / 2, w, h, 14), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2, -h / 2, w, h - 6, 14), PAL2.tealDk) + fl(rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8), PAL2.milk) + `<path d="${rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 9)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    } else {
    s += `<path d="M${-w / 2 - 60} -30 L${-w / 2 + 10} -30 L${-w / 2 + 10} 50 L${-w / 2 - 60} 50 L${-w / 2 - 34} 10Z" fill="#c9961e" stroke="${OUT}" stroke-width="5"/><path d="M${w / 2 + 60} -30 L${w / 2 - 10} -30 L${w / 2 - 10} 50 L${w / 2 + 60} 50 L${w / 2 + 34} 10Z" fill="#c9961e" stroke="${OUT}" stroke-width="5"/>`;
    s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="${CREAM}" stroke="${OUT}" stroke-width="6"/><rect x="${-w / 2 + 10}" y="${-h / 2 + 10}" width="${w - 20}" height="${h - 20}" rx="9" fill="none" stroke="#e0b870" stroke-width="3"/>`;
    }
    const w1 = textW('NEXT TIME on ', 36, 'Nunito', 900, 3), w2 = textW('LITTLE OAK', 54, 'Fraunces', 900, 2), x0 = -(w1 + w2) / 2;
    s += txt(x0, 13, 'NEXT TIME on', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, anchor: 'start', ls: 3 }) + txt(x0 + w1, 19, 'LITTLE OAK', { size: 54, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, anchor: 'start', ls: 2 });
    s += `<g transform="translate(${-w / 2 + 2} -2) rotate(-20) scale(.18)">${leafEmblem(1)}</g>`;
    return s + `</g>`;
  }
  // filmic frame for the glimpses: letterbox, a soft vignette and a thin gold line
  const filmFrame = () => FX.letterbox(1) + `<rect width="1920" height="1080" fill="url(#${V2 ? 'stFxVig' : 'gVig'})" opacity=".7"/><rect x="0" y="110" width="1920" height="860" fill="none" stroke="${V2 ? PAL2.ochre : '#c9961e'}" stroke-width="3" opacity=".55"/>`;
  const oakDay = (t, c, inner) => world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + inner]]);
  // Episode 3, Act One: Benny on his stump in the meadow, coins stacked like a vault, a moat dug all round
  const TS = { x: 1270, top: 800 };
  function moatStump(t, o = {}) {
    let s = '';
    if (V2) {
      // the moat in flat planes: a muddy bank, the water (darker near the far bank), the grass island with its shade
      s += ell(TS.x, 949, 308, 58, dk(PAL2.sageDk, .14)) + ell(TS.x, 944, 300, 54, PAL2.tealLit) + ell(TS.x, 941, 280, 43, mixc(PAL2.sky, PAL2.tealLit, .45)) + ell(TS.x, 942, 170, 24, PAL2.sage) + lune(TS.x, 942, 170, 24, 0, 180, PAL2.sageDk);
      for (let i = 0; i < 4; i++) { const a = t * .5 + i * 1.6; s += `<path d="M${f1(TS.x + Math.cos(a) * 230)} ${f1(944 + Math.sin(a) * 34)} h28" stroke="${PAL2.milk}" stroke-width="3" opacity=".7"/>`; }
      const bx = TS.x - 250 + ((t * 14) % 120), by = 958 + Math.sin(t * 2) * 2;
      s += `<g transform="translate(${f1(bx)} ${f1(by)})">` + fl('M-30 4C-10 -10 20 -10 34 2C18 12 -12 12 -30 4Z', PAL2.sage) + fl('M-30 4C-10 7 18 7 34 2C18 12 -12 12 -30 4Z', PAL2.moss);
      s += ell(2, -6, 12, 9, PAL2.plum) + lune(2, -6, 12, 9, 330, 140, PAL2.plumDk) + lune(2, -6, 12, 9, 190, 270, PAL2.plumLit) + circ(13, -9, 5, PAL2.plumDk);
      s += `<path d="M2 -14V1M-12 -2l-6 4M14 -2l6 4" stroke="${PAL2.inkSoft}" stroke-width="2"/></g>`;
      return s + stump(TS.x, TS.top, 230, 130);
    }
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
    inner += `<g transform="translate(${TS.x + 210} 905) rotate(8)">${V2 ? shadow(0, 4, 84, 10, .5) + fl(rr(-75, -115, 150, 120, 14), PAL2.wood) + fl(rr(-75, -10, 150, 15, 6), dk(PAL2.wood, .22)) + fl(rr(-70, -115, 140, 4, 2), lt(PAL2.wood, .2)) + fl(rr(-65, -105, 130, 100, 6), BOARD2) : `<rect x="-70" y="-110" width="140" height="110" rx="10" fill="#3a4a3a" stroke="#8a5a34" stroke-width="10"/>`}${txt(0, -64, 'count', { size: 30, font: 'Patrick Hand', weight: 400, fill: '#f4f1e6', stroke: false })}${txt(0, -18, '48', { size: 50, font: 'Patrick Hand', weight: 400, fill: '#ffe9a0', stroke: false })}</g>`;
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
    // (style 2: the words printed on a slate folk ribbon, the engine's headline; it lands at -4 degrees like style 1)
    if (yp > 0) s += V2 ? FX.headline(1180 + sh[0], 226 + sh[1], ['DON’T TOUCH THEM!'], Math.min(1, yp), { size: Math.min(78, fitSize('DON’T TOUCH THEM!', 900, 78, 'Fraunces', 900)), rot: -4 / .7 })
      : `<g transform="translate(${f1(1180 + sh[0])} ${f1(226 + sh[1])}) rotate(-4) scale(${f2(popScale(Math.min(1, yp)))})">${txt(0, 0, 'DON’T TOUCH THEM!', { size: 78, font: 'Fraunces', weight: 900, fill: CREAM, sw: 14, max: 900 })}</g>`;
    return s;
  });
  // glimpse 3 (n03): a hammer and a birdhouse in the Seed Lab, then Sammy to camera
  function birdhouse(x, y, s = 1) {
    if (V2) {
      // planar birdhouse: board walls (shade side on the right), a two-plane coral roof, a dark round door, a perch
      const body = 'M-70 -130H70V0H-70Z', roof = 'M-92 -122L0 -200L92 -122L80 -112L0 -180L-80 -112Z';
      let g = `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 90, 10, .6)}` + fl(body, PAL2.woodLit) + clipIn(body, fl('M30 -140H80V10H30Z', dk(PAL2.woodLit, .18)) + STYLE.pat(body, 'hstripes', 'd', .14)) + fl('M-70 -10H70V0H-70Z', dk(PAL2.woodLit, .26));
      g += fl('M-70 -130L0 -190L70 -130Z', dk(PAL2.woodLit, .1)) + fl(roof, PAL2.coral) + fl('M0 -200L92 -122L80 -112L0 -180Z', PAL2.coralDk) + fl('M-92 -122L0 -200L0 -194L-86 -120Z', PAL2.coralLit);
      g += circ(0, -78, 26, dk(PAL2.barkDk, .3)) + lune(0, -78, 26, 26, 20, 160, PAL2.barkDk);
      g += fl('M-6 -44H-46V-36H-6Z', PAL2.wood) + fl('M-6 -40H-46V-36H-6Z', PAL2.woodDk) + circ(-50, -40, 6, PAL2.woodDk) + lune(-50, -40, 6, 6, 160, 280, PAL2.wood);
      return g + `</g>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 90, 10, .6)}<rect x="-70" y="-130" width="140" height="130" rx="6" fill="#d9a060" stroke="${OUT}" stroke-width="5"/><path d="M-70 -100 H70 M-70 -66 H70 M-70 -32 H70" stroke="#b07a44" stroke-width="3"/><path d="M-92 -122 L0 -200 L92 -122" fill="#c8644a" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="-78" r="26" fill="#3a2414" stroke="${OUT}" stroke-width="4"/><path d="M-6 -40 H-46" stroke="${OUT}" stroke-width="7"/><circle cx="-50" cy="-40" r="6" fill="#8a5a34" stroke="${OUT}" stroke-width="3"/></g>`;
  }
  function hammer(x, y, s = 1, rot = 0) {
    if (V2) {
      // wood handle (lit top facet, shade bottom facet), a warm-grey steel head with a claw, both planar
      const st = mixc(PAL2.grey, PAL2.slateLit, .35);
      let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${shadow(0, 4, 110, 10, .5)}` + fl(rr(-110, -16, 170, 20, 8), PAL2.wood) + fl(rr(-110, -16, 170, 6, 3), PAL2.woodLit) + fl(rr(-110, -3, 170, 7, 3), PAL2.woodDk);
      g += fl('M102 -40Q130 -38 132 -20L102 -14Z', st) + fl('M102 -26Q124 -26 132 -20L102 -14Z', dk(st, .2)) + fl(rr(56, -46, 46, 62, 8), st) + fl(rr(80, -46, 22, 62, 6), dk(st, .2)) + fl(rr(60, -42, 9, 50, 4), lt(st, .3));
      return g + `</g>`;
    }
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
    inner += txt(0, 96, '...or Terrible Master?', { size: 78, font: 'Fraunces', weight: 900, fill: V2 ? PAL2.vermDk : '#8a3a1e', stroke: false, max: 940 });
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
    const sx = Math.cos(cl * Math.PI);  // right half folds over onto the left
    if (V2) {
      // flat cream pages (a soft gutter shade, a page-stack edge) on a slate cover; the closing half shows the cover
      s += fl('M-120 0L-120 8H120V0Z', PAL2.slate) + fl('M-120 5H120V8H-120Z', PAL2.slateDk);
      s += fl('M-120 0L-112 -22Q-60 -34 0 -20L0 0Q-60 -12 -120 0Z', PAL2.milk) + fl('M-26 -24Q-12 -22 0 -20V0Q-12 -2 -26 -4Z', PAL2.paper2) + fl('M-120 0Q-60 -12 0 0V3Q-60 -9 -120 3Z', PAL2.paper3);
      const fx = Math.abs(sx) < .04 ? .04 * Math.sign(sx || 1) : sx;
      s += `<g transform="scale(${f2(fx)} 1)">${sx > 0 ? fl('M0 -20Q60 -34 112 -22L120 0Q60 -12 0 0Z', PAL2.milk) + fl('M0 -20Q12 -22 24 -24V-4Q12 -2 0 0Z', PAL2.paper) + fl('M0 0Q60 -12 120 0V3Q60 -9 0 3Z', PAL2.paper3) : fl('M0 -20Q60 -34 112 -22L120 0Q60 -12 0 0Z', PAL2.slate) + fl('M0 -6Q60 -18 116 -8L120 0Q60 -12 0 0Z', PAL2.slateDk)}</g>`;
      if (cl >= 1) s += fl('M-120 0L-116 -24H-4L0 0Z', PAL2.slate) + fl('M-116 -24H-4L-3.4 -20H-116.6Z', PAL2.slateLit) + fl('M-120 0L-119.4 -5H-.8L0 0Z', PAL2.slateDk) + fl('M-100 -16H-20V-12H-100Z', PAL2.honeyLit);
    } else {
    s += `<path d="M-120 0 L-112 -22 Q-60 -34 0 -20 L0 0 Q-60 -12 -120 0Z" fill="#fbf1d6" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M-120 0 L-120 8 H120 V0" fill="#2f6b8f" stroke="${OUT}" stroke-width="4"/>`;
    s += `<g transform="scale(${f2(Math.abs(sx) < .04 ? .04 * Math.sign(sx || 1) : sx)} 1)"><path d="M0 -20 Q60 -34 112 -22 L120 0 Q60 -12 0 0Z" fill="${sx > 0 ? '#fbf1d6' : '#2f6b8f'}" stroke="${OUT}" stroke-width="4"/></g>`;
    if (cl >= 1) s += `<path d="M-120 0 L-116 -24 H-4 L0 0Z" fill="#2f6b8f" stroke="${OUT}" stroke-width="4"/><path d="M-100 -14 H-20" stroke="#e8c56a" stroke-width="4"/>`;
    }
    s += `</g>`;
    if (t > tClack && t < tClack + 1.4) s += FX.dust(t, tClack, 860, 830, 4, 51, '#f3e6cc');
    // candle in a holder (warm, gentle flicker)
    s += PROP.candle(1340, 846, .62, t, { halo: true });
    // the flower pot where a mustard seed will be planted
    if (V2) {
      const pot = 'M-50 -70H50L40 0H-40Z';
      s += `<g transform="translate(1150 846)">${shadow(0, 2, 70, 9, .5)}` + fl(pot, PAL2.coral) + clipIn(pot, fl('M18 -80H60V10H18Z', dk(PAL2.coral, .2)) + fl('M-60 -80H-30V10H-60Z', lt(PAL2.coral, .12)) + STYLE.pat(pot, 'dots', 'l', .18));
      s += fl(rr(-58, -84, 116, 20, 6), PAL2.coralLit) + fl(rr(-58, -72, 116, 8, 4), dk(PAL2.coralLit, .2)) + ell(0, -82, 48, 7, PAL2.barkDk) + `</g>`;
    } else
    s += `<g transform="translate(1150 846)">${shadow(0, 2, 70, 9, .5)}<path d="M-50 -70 H50 L40 0 H-40Z" fill="#c8704a" stroke="${OUT}" stroke-width="5"/><rect x="-58" y="-84" width="116" height="20" rx="6" fill="#d9845a" stroke="${OUT}" stroke-width="5"/><ellipse cx="0" cy="-82" rx="48" ry="7" fill="#5a3a20"/></g>`;
    const seed = W('e10', 'plant') - .1, fall = prog(t, seed, seed + .45, Ease.in);
    if (fall > 0 && fall < 1) s += V2 ? ell(1150, lerp(620, 760, fall), 7, 9, PAL2.ochre) + lune(1150, lerp(620, 760, fall), 7, 9, 320, 120, PAL2.ochreDk) : `<ellipse cx="1150" cy="${f1(lerp(620, 760, fall))}" rx="7" ry="9" fill="#c9961e" stroke="${OUT}" stroke-width="2.5"/>`;
    const sprout = prog(t, seed + .5, seed + 1.1, EB), grow = prog(t, S('e11') - .1, S('e11') + 1.6, Ease.out);
    if (sprout > 0 && grow < .05 && V2) s += `<g transform="translate(1150 762) scale(${f2(sprout)})">${sprout2(.83)}</g>`;
    else if (sprout > 0 && grow < .05) s += `<g transform="translate(1150 762) scale(${f2(sprout)})"><path d="M0 0 V-34" stroke="#5f9a3c" stroke-width="5"/><path d="M0 -26 C-18 -30 -24 -44 -22 -50 C-8 -48 -2 -38 0 -26Z M0 -30 C16 -38 24 -50 22 -56 C8 -52 2 -42 0 -30Z" fill="#7ab85a" stroke="${OUT}" stroke-width="2.5"/></g>`;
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
  // style 2 versions of the icons: planar, no outlines. "family" becomes a cottage with a heart (home), so no
  // people appear (the cast is animals, birds, fruits and vegetables).
  const ICON2 = V2 ? (() => {
    const P = PAL2, heart = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-5 4 -12 0 -12 -5C-12 -10 -8 -12 -5 -12C-2.5 -12 -0.8 -10.5 0 -8.5C0.8 -10.5 2.5 -12 5 -12C8 -12 12 -10 12 -5C12 0 5 4 0 9Z" fill="${c}"/>`;
    const mortarboard = fl('M-26 0V20Q0 32 26 20V0Z', P.slateDk) + fl('M-26 0V20Q-13 27 0 28V2Z', P.slate) + fl('M-46 -10L0 10L46 -10L46 -5L0 15L-46 -5Z', dk(P.slateDk, .2)) + fl('M-46 -10L0 -30L46 -10L0 10Z', P.slate) + fl('M-46 -10L0 -30L0 10Z', P.slateLit) + `<path d="M0 -10L34 2V24" stroke="${P.ochre}" stroke-width="4" fill="none"/>` + circ(0, -10, 4, P.ochre) + circ(34, 28, 6, P.ochre) + lune(34, 28, 6, 6, 330, 150, P.ochreDk);
    const body = 'M0 -24C-24 -38 -46 -18 -40 8C-36 30 -14 42 0 34C14 42 36 30 40 8C46 -18 24 -38 0 -24Z';
    const apple = fl(body, P.coral) + clipIn(body, fl('M8 -40C30 -22 32 18 12 46H60V-40Z', P.coralDk) + ell(-22, -6, 9, 17, lt(P.coral, .22))) + fl('M-1.6 -24Q0 -38 8 -45L11 -42Q4 -36 2 -24Z', P.barkDk) + fl('M6 -36C16 -48 30 -46 32 -40C22 -32 12 -32 6 -36Z', P.sage) + fl('M6 -36C16 -40 26 -41 32 -40C22 -32 12 -32 6 -36Z', P.moss);
    const family = fl(rr(-40, 27, 80, 6, 3), P.sage) + fl('M16 -36H26V-14H16Z', P.woodDk) + fl('M-30 -6H30V30H-30Z', P.roseLit) + fl('M14 -6H30V30H14Z', dk(P.roseLit, .14)) + fl('M-40 -2L0 -36L40 -2Z', P.coral) + fl('M0 -36L40 -2L0 -2Z', P.coralDk) + fl(rr(-10, 6, 18, 24, 7), P.plum) + fl(rr(1, 6, 7, 24, 3), P.plumDk) + fl('M-26 2H-16V12H-26Z', P.honey) + heart(20, 12, .62, P.verm);
    const classroom = fl('M-30 22L-38 40H-33L-25 22Z', P.woodDk) + fl('M30 22L38 40H33L25 22Z', P.woodDk) + fl(rr(-43, -35, 86, 60, 5), P.wood) + fl(rr(-43, 18, 86, 7, 3), dk(P.wood, .22)) + fl(rr(-37, -29, 74, 47, 3), BOARD2) + `<text x="0" y="4" text-anchor="middle" font-family="Patrick Hand" font-size="28" fill="#f4f1e6">ABC</text>`;
    let coop = '';
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; coop += circ(Math.cos(a) * 34, Math.sin(a) * 34, 2.2, P.ochre); }
    [P.coral, P.teal, P.sage, P.ochre].forEach((c, i) => { const a = i * Math.PI / 2 - Math.PI / 4, x = Math.cos(a) * 24, y = Math.sin(a) * 24; coop += circ(x, y, 12, c) + lune(x, y, 12, 12, 315, 135, dk(c, .2)); });
    coop += heart(0, 0, .5, P.verm);
    const share = fl('M-20 14C-18 -4 -4 -10 6 -10V-20L22 -4L6 12V2C-4 2 -14 6 -20 14Z', P.teal) + fl('M22 -4L6 12V2C-4 2 -14 6 -20 14C-16 4 -6 -2 6 -2V-4Z', dk(P.teal, .2));
    return { mortarboard: `<g>${mortarboard}</g>`, apple: `<g>${apple}</g>`, family: `<g>${family}</g>`, classroom: `<g>${classroom}</g>`, coop: `<g>${coop}</g>`, share };
  })() : null;
  trans(S('e08'), 'leaf', 1.1, { seed: 21 });
  // e08-e09: Professor Hoot closes her book and makes a confession to the grown-ups
  cut(S('e08'), t => {
    const c = camKF(t, [[S('e08'), [960, 560, 1.0]], [S('e09') + 1.5, [900, 590, 1.1]], [S('e10'), [880, 600, 1.14]]], Ease.sine);
    let s = libShot(t, c, owl(t) + owlDesk(t));
    const hd = pin(t, S('e08') + .3, S('e09') + 5.5, .5);
    if (hd > 0) s += pillText(330, 92, 'For Grown-Ups', { size: 40, op: hd, col: BROWN });
    const p1 = pop(t, W('e09', 'university') - .3, .5), p2 = pop(t, W('e09', 'before') - .25, .5);
    if (p1 > 0) {
      let inner = `<g transform="translate(-190 -40)">${chip(0, 0, 80, `<g transform="scale(1.25)">${V2 ? ICON2.mortarboard : mortarboard}</g>`, p1)}</g>` + `<g opacity="${f2(p1)}">${txt(-190, 96, 'at university', { size: 38, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
      if (p2 > 0) inner += arrow(-70, -40, 60, -40, V2 ? PAL2.ochreDk : '#c9961e', 8, clamp(p2 * 2)) + `<g transform="translate(190 -40)">${chip(0, 0, 80, `<g transform="scale(1.2)">${V2 ? ICON2.apple : apple}</g>`, p2)}</g>` + `<g opacity="${f2(p2)}">${txt(190, 96, 'before lunch!', { size: 38, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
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
      [['family', 'family', V2 ? ICON2.family : family], ['classroom', 'classroom', V2 ? ICON2.classroom : classroom], ['co', 'co-op', V2 ? ICON2.coop : coop]].forEach(([w, lab, ic], i) => {
        const q = pop(t, W('e10', w) - .15, .45); if (q <= 0) return;
        const x = 1060 + i * 260, y = 210;
        s += `<g opacity="${f2(fade)}">${chip(x, y, 76, `<g transform="scale(1.25)">${ic}</g>`, q)}${pillText(x, y + 124, lab, { size: 34, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) })}</g>`;
      });
      const sh = pop(t, W('e10', 'sharing') - .2, .5);
      if (sh > 0) s += `<g opacity="${f2(fade)}" transform="translate(1320 520) scale(${f2(popScale(Math.min(1, sh)))})">${V2 ? pill2(0, 0, 660, 120) : `<rect x="-330" y="-60" width="660" height="120" rx="60" fill="${CREAM}" stroke="${OUT}" stroke-width="5"/>`}<g transform="translate(-262 0) scale(1.3)">${V2 ? ICON2.share : shareIcon}</g>${txt(30, 14, 'Share Little Oak', { size: 46, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 470 })}</g>`;
    }
    const ll = pop(t, W('e10', 'little', 1) - .2, .7) * (1 - prog(t, S('e11') - .3, S('e11') + .1));
    if (ll > 0) s += pillText(900, 952, 'Little by little, faithful and true...', { size: 58, font: 'Caveat', weight: 700, bg: DEEP, col: '#fff7e6', op: ll });
    const ms = pop(t, S('e11') - .05, .5);
    if (ms > 0) s += pillText(940, 140, '...that’s how a mustard seed grows!', { size: 62, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: ms });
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
      // style 2: the wordmark printed in honey over a deep-brown offset, no outline
      if (V2) s += print2(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 }) + print2(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 });
      else s += txt(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: '#ffe28a', sw: 18 }) + txt(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: '#ffe28a', sw: 18 });
      s += `</g>`;
      const n = pop(t, Z0 + 6.1, .6);
      if (n > 0 && V2) s += `<g opacity="${f2(n)}">${print2(960, 860, 'Next: Episode 3 · Good Servant, Terrible Master', { size: 42, font: 'Nunito', weight: 900, fill: PAL2.milk, under: '#1e120c', underOp: .8, off: 3, max: 1300 })}${print2(960, 930, 'Little by little, faithful and true.', { size: 44, font: 'Caveat', weight: 700, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 3 })}</g>`;
      else if (n > 0) s += `<g opacity="${f2(n)}">${txt(960, 860, 'Next: Episode 3 · Good Servant, Terrible Master', { size: 42, font: 'Nunito', weight: 900, fill: '#fff7e6', sw: 7, max: 1300 })}${txt(960, 930, 'Little by little, faithful and true.', { size: 44, font: 'Caveat', weight: 700, fill: '#ffe9a0', sw: 6 })}</g>`;
    }
    const out = prog(t, En('z00') - 1.2, En('z00'), Ease.sine);
    if (out > 0) s += `<rect width="1920" height="1080" fill="${V2 ? '#140d09' : '#000'}" opacity="${f2(out)}"/>`;
    return s;
  });
})();
