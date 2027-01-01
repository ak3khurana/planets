// EP003 shot list, part B: COLD OPEN (c00–c14), TITLE STING (t00–t01), ACT ONE: Benny's Big Polish (a00–a36).
// Benny's dream (the Coin Crows boss a tiny Benny about), the title swoop and the coin-roll card gag, then three days
// earlier at the Old Oak: Benny on his stump fort, polishing; Sammy, Hazel and Grandpa; the yawn, the dream, the jolt.
// Art style 2 only (shots_a.js shows the fallback card in style 1).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e3) return;

  const E3 = SETS.e3, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mix = STYLE.mix, lune = STYLE.lune;
  const PER = E3.at.dream.perch, CS = E3.at.dream.crowScale || 1.3;
  const SEAT = E3.at.stump.seat;                                // Benny's count pose sits here (1270,806)
  const SH = '#3a2117', DEEP = PAL.barkDk, BROWN = '#5a3420';

  // ───────── small helpers ─────────
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  const scr = (c, wx, wy) => [(wx - c[0]) * c[2] + 960, (wy - c[1]) * c[2] + 540];
  // integral of a speed curve (so a rig's idle clock can speed up, slow and stop without jumping)
  function integ(speed, t0, t) { let s = 0; for (let u = t0; u < t; u += .02) { const d = Math.min(.02, t - u); s += speed(u + d / 2) * d; } return s; }
  // a squash-and-stretch hop around t0 (anticipation .1 s, then a .42 s hop and landing): hides a pose change at t0
  function hopK(t, t0, h = 22) {
    const a = t - t0;
    if (a < -.1 || a > .42) return { sx: 1, sy: 1, dy: 0 };
    if (a < 0) { const k = Ease.sine((a + .1) / .1); return { sx: 1 + .1 * k, sy: 1 - .14 * k, dy: 0 }; }
    const u = a / .42, up = Math.sin(Math.PI * Math.min(1, u / .75)), land = u > .75 ? Math.sin(Math.PI * (u - .75) / .25) : 0;
    return { sx: 1 - .06 * up + .08 * land, sy: 1 + .12 * up - .1 * land, dy: -h * up };
  }
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ring = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
  const split = GEO.split;

  // a printed paper pill: flat shadow, teal frame band, cream face, ochre rule; text fitted to o.max
  function pill(x, y, text, size, o = {}) {
    const fam = o.font || 'Fraunces', wt = o.weight || 900;
    const sz = o.max ? fitSize(text, o.max, size, fam, wt) : size;
    const w = textW(text, sz, fam, wt, 0, o.italic) + (o.pad || 60), h = sz * 1.5, r = h / 2, T = Math.max(4.5, Math.min(8, h * .085)), F = o.frame || PAL.tealDk;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(o.k === undefined ? 1 : popScale(o.k))})">`;
    if (o.shadow !== false) g += fl(rr(-w / 2 + 6, -h / 2 + 8, w, h, r), SH, 'opacity=".22"');
    g += fl(rr(-w / 2, -h / 2, w, h, r), dk(F, .24)) + fl(rr(-w / 2, -h / 2, w, h - T * .9, r), F) + fl(rr(-w / 2 + r * .5, -h / 2, w - r, 2.5, 1), lit(F, .2));
    g += fl(rr(-w / 2 + T, -h / 2 + T, w - 2 * T, h - 2 * T, r - T), o.face || PAL.milk) + `<path d="${rr(-w / 2 + T - 1, -h / 2 + T - 1, w - 2 * T + 2, h - 2 * T + 2, r - T + 1)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return g + txt(0, sz * .34, text, { size: sz, font: fam, weight: wt, fill: o.fill || BROWN, stroke: false, italic: o.italic }) + `</g>`;
  }
  // the sing-along line: milk lettering on a deep-brown band with an inset ochre rule
  function lyric(x, y, l, size) {
    const w = textW(l, size, 'Nunito', 900) + 72, h = size * 1.42, y0 = y - size * .34 - h / 2;
    return fl(rr(x - w / 2, y0, w, h, h / 2), DEEP, 'opacity=".84"') + `<path d="${rr(x - w / 2 + 6, y0 + 6, w - 12, h - 12, h / 2 - 6)}" fill="none" stroke="${PAL.ochre}" stroke-width="2" opacity=".75"/>` + txt(x, y, l, { size, font: 'Nunito', weight: 900, fill: PAL.milk, stroke: false });
  }
  // a title letter in folk wood type (honey face, deep-brown extrusion, oak sprig)
  function letter(ch, sz) {
    const id = uid('bTL'), T = (dx, dy, c) => txt(dx, dy, ch, { size: sz, fill: c, stroke: c, sw: sz * .05, shadow: false });
    let s = T(sz * .045, sz * .06, DEEP) + T(sz * .03, sz * .04, DEEP) + T(sz * .015, sz * .02, DEEP) + T(0, 0, PAL.honey);
    s += `<clipPath id="${id}"><rect x="${-sz}" y="${-sz * 1.2}" width="${2 * sz}" height="${f1(sz * .95)}"/></clipPath><g clip-path="url(#${id})">${T(0, 0, PAL.honeyLit)}</g>`;
    return s + GEO.leaf(-15, -153, .5, -40, PAL.sage) + GEO.leaf(9, -152, .46, 45, PAL.moss);
  }
  // a cream thought cloud (flat shadow, paper shade band, two tail puffs toward (tx,ty) in bubble radii)
  function thought(x, y, r, inner, k, tx = -.8, ty = 1.4) {
    if (k <= 0) return '';
    let d = '';
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; d += ring(Math.cos(a) * r * .72, Math.sin(a) * r * .62, r * (.42 + (i % 2) * .08)); }
    d += `M${f1(-r * .8)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(r * 1.6)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(-r * 1.6)} 0`;
    const Pf = [[tx * r * .95, ty * r * .8, r * .14], [tx * r * 1.25, ty * r * 1.12, r * .085]];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">`;
    s += `<g transform="translate(8 10)" fill="${SH}" opacity=".18"><path d="${d}"/>${Pf.map(([px, py, pr]) => `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}"/>`).join('')}</g>`;
    Pf.forEach(([px, py, pr]) => { s += circ(px, py, pr, PAL.milk) + lune(px, py, pr, pr, 330, 150, PAL.paper2); });
    s += fl(d, PAL.milk) + split(d, `M${f1(-2 * r)} ${f1(r * .42)}H${f1(2 * r)}V${f1(2 * r)}H${f1(-2 * r)}Z`, PAL.paper2);
    return s + inner + `</g>`;
  }
  // a little stack of coins seen from the side (n coins, base centre (x,y)); o.glint 0..1 puts a star on the top coin
  function stack(x, y, n, s = 1, o = {}) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"><ellipse cx="3" cy="3" rx="19" ry="6" fill="${SH}" opacity=".22"/>`;
    for (let i = 0; i < n; i++) {
      const yy = -i * 7, dx = [0, 1.5, -1, 2, -.5][i % 5];
      g += `<path d="M${f1(dx - 15)} ${f1(yy - 5)}V${f1(yy)}A15 5 0 0 0 ${f1(dx + 15)} ${f1(yy)}V${f1(yy - 5)}Z" fill="${PAL.ochreDk}"/>`;
      g += `<path d="M${f1(dx - 15)} ${f1(yy - 3)}H${f1(dx + 15)}" stroke="${PAL.ochre}" stroke-width="1.6"/>`;
      g += `<ellipse cx="${f1(dx)}" cy="${f1(yy - 5)}" rx="15" ry="5" fill="${PAL.honey}"/><ellipse cx="${f1(dx - 3)}" cy="${f1(yy - 6)}" rx="7" ry="2" fill="${PAL.honeyLit}"/>`;
    }
    if (o.glint > 0) g += FX.star(4, -n * 7 - 4, 7 + 9 * o.glint, clamp(o.glint));
    if (o.tint > 0) g += `<ellipse cx="0" cy="${f1(-n * 3.5)}" rx="20" ry="${f1(n * 4 + 6)}" fill="${PAL.plum}" opacity="${f2(.35 * o.tint)}"/>`;
    return g + `</g>`;
  }
  const rot = (r, s) => Math.abs(r) > .01 ? `<g transform="rotate(${f2(r)} 960 540)">${s}</g>` : s;

  // ═════════════ COLD OPEN: BENNY'S DREAM ═════════════
  const CLOTH = sfxAt('e3_cloth_drop', S('c09'), frac('c09', .3));
  const STAND = S('c09') + .35;               // he stops scrubbing and gets up, the cloth still in his hand
  const LOOM = sfxAt('e3_loom', S('c08'), frac('c08', .3));
  const TING1 = sfxAt('ting', S('c11'), frac('c11', .15)), TING2 = sfxAt('ting', TING1 + .05, frac('c11', .35));
  const RATTLE = sfxAt('e3_rattle_shelves', S('c12') - .1, S('c12'));
  const YOU = W('c10', 'you'), ME = W('c10', 'me');
  // how hard the crows' lines land (the crow beats' word lists don't match their clips, so they are timed by fraction)
  const EDGES = frac('c05', .64), SPARROW = frac('c07', .5), SHINE = frac('c07', .84);

  function crowOpts(t) {
    const L = { pose: 'perch', mood: 'stern', f: 1 }, C = { pose: 'perch', mood: 'stern', f: -1 }, R = { pose: 'perch', mood: 'stern', f: -1 };
    const boom = env(t, S('c01') - .15, En('c01') + .2, .25, .45);
    for (const o of [L, C, R]) { o.puff = boom * .8; o.lean = boom * .3; }
    if (t < S('c01')) for (const o of [L, C, R]) o.tilt = Math.sin(t * .8) * 2;
    // c03: the fussy one points at the spot
    if (t >= S('c03') - .3 && t < S('c05')) { const k = env(t, S('c03') - .3, S('c05'), .3, .3); L.pose = 'point'; L.pointA = 22; L.lean = .55 * k; L.mood = 'pompous'; }
    // c05: the head crow wags a wing, puffs up on "EDGES"
    if (t >= S('c05') - .2 && t < En('c05') + .3) { C.pose = 'wag'; C.mood = 'pompous'; C.puff = .3 + .7 * env(t, EDGES - .25, EDGES + .7, .2, .4); C.lean = .2; }
    // c07: the head crow leans down over him; every medallion glints on "SHINE"
    if (t >= S('c07') - .2 && t < S('c08')) { C.pose = 'loom'; C.lean = .55 * lin(t, S('c07') - .2, S('c07') + .6); C.mood = 'stern'; }
    const sh = env(t, SHINE - .1, SHINE + .6, .12, .4);
    if (sh > 0) for (const o of [L, C, R]) o.glint = sh;
    // c08: all three loom in (the loom sting), until Benny talks back
    const lm = prog(t, LOOM - .15, LOOM + .45, Ease.back) * (1 - prog(t, YOU - .15, YOU + .3, Ease.io));
    if (lm > 0.001) for (const o of [L, C, R]) { o.pose = 'loom'; o.lean = lm; o.mood = t > S('c09') ? 'smug' : 'stern'; o.puff = 0; }
    // c10 "YOU": taken aback
    if (t >= YOU - .1 && t < S('c11')) for (const o of [L, C, R]) { o.pose = 'fold'; o.mood = 'surprised'; o.lean = 0; o.puff = .2; }
    // c11: the glances on the tings
    if (t >= S('c11') - .1 && t < RATTLE - .05) {
      L.pose = 'perch'; C.pose = 'perch'; R.pose = 'perch'; L.lean = C.lean = R.lean = 0;
      L.mood = t > TING1 - .05 ? 'glance' : 'surprised'; L.turn = 0; L.glint = env(t, TING1 - .03, TING1 + .4, .05, .3);
      R.mood = t > TING2 - .05 ? 'glance' : 'surprised'; R.turn = 0; R.glint = env(t, TING2 - .03, TING2 + .4, .05, .3);
      C.mood = 'glance'; C.turn = t > TING1 && t < TING2 + .2 ? 1 : 0;
    }
    // c12 onward: HO HO HO
    if (t >= RATTLE - .05) for (const o of [L, C, R]) { o.pose = 'laugh'; o.mood = 'laugh'; o.lean = 0; o.puff = undefined; o.turn = 0; }
    // the dream comes back in Act One (a28): all three loom right at us
    if (t >= S('t00')) for (const o of [L, C, R]) { o.pose = 'loom'; o.mood = 'stern'; o.lean = prog(t, S('a28') - .1, S('a28') + .4, Ease.back); o.puff = .6; o.glint = 0; }
    return { L, C, R };
  }
  function crows(t, o = {}) {
    const k = crowOpts(t), x = o.dx || 0;
    return A('crow2', t, Object.assign({ x: PER.L[0] + x, y: PER.L[1], s: CS }, k.L)) + A('crow3', t, Object.assign({ x: PER.R[0] + x, y: PER.R[1], s: CS }, k.R)) + A('crow', t, Object.assign({ x: PER.C[0] + x, y: PER.C[1], s: CS }, k.C));
  }
  // the scrub speed (e3_scrub bursts; the sharpening on "Edges!"; stops in c09)
  const C09 = S('c09'), C06 = S('c06') - .1, C06E = En('c06') + .2, SCRUB = sfxAt('e3_scrub', S('c00'), frac('c00', .45));
  const scrubSpeed = u => u > C09 ? Math.max(0, 2 * (1 - (u - C09) / .6)) : u > C06 && u < C06E ? 4 : u > SCRUB ? 2 : 1.3;
  const flinch = (t, t0) => { const a = t - t0; return a < 0 || a > .45 ? 0 : Math.sin(Math.PI * a / .45); };
  // tiny Benny in his lamp pool; sitting and scrubbing until the cloth drops, then on his feet
  function dreamBenny(t) {
    const X = 960, Y = 900, s = .42;
    const bl = blinkOf('BENNY', t), talk = mouth('BENNY', t);
    if (t >= S('t00')) return A('benny', t, { t: t * 2.2, x: X, y: Y, s, pose: 'count', mood: 'worried', look: [0, -1], blink: bl, talk: 0, row: 2 });
    if (t < STAND) {
      const rt = integ(scrubSpeed, 0, t);
      let look = null, mood = 'worried';
      if (t >= S('c01') - .1 && t < S('c02') - .2) look = [0, -1];
      if (t >= S('c02') - .2 && t < W('c02', '1') - .2) { look = [.2, -1]; mood = 'excited'; }
      if (t >= S('c03') - .1 && t < En('c04') + .2) look = [-.8, -.8];
      if (t >= S('c05') && t < S('c06')) look = [0, -1];
      if (t >= S('c07') && t < S('c09')) { look = t < LOOM ? [.1, -1] : [0, -.2]; mood = t < W('c08', 'best') + .3 ? 'happy' : 'worried'; }
      if (t >= S('c09') + .2) look = [.9, .25];
      const fk = Math.max(flinch(t, S('c01')), flinch(t, S('c04')), flinch(t, LOOM));
      const shrink = prog(t, LOOM, LOOM + .6, Ease.out) * (1 - prog(t, S('c09') + .3, S('c09') + 1.5, Ease.sine));
      const row = (t > W('c02', '1') ? 1 : 0) + (t > W('c02', '2') ? 1 : 0);
      return A('benny', t, { t: rt, x: X, y: Y, s, pose: 'count', mood, look, blink: bl, talk, row, sx: 1 + .08 * fk + .08 * shrink, sy: 1 - .14 * fk - .16 * shrink });
    }
    // on his feet: the counted coins on the floor; the cloth in his hand, then dropped
    let g = STYLE.coin(X + 118 * s, Y - 4, 4, { glow: .3 }) + STYLE.coin(X + 146 * s, Y - 4, 4, { glow: .3 }) + STYLE.coin(X + 172 * s, Y - 3, 4, { glow: .5 });
    let pose = 'idle', mood = 'worried', look = [.3, .6], front = '';
    const hx = X + 70 * s, hy = Y - 120 * s;
    if (t < CLOTH) { pose = 'hold'; look = [.75, .35]; front = PROP.goldCloth(hx + 2, hy, .16, { t, rot: 8 + Math.sin(t * 2) * 4 }); }
    else {
      const u = lin(t, CLOTH, CLOTH + .6), fx = X + 110 * s;
      g += u < 1 ? PROP.goldCloth(lerp(hx + 2, fx, u) + Math.sin(u * 8) * 3, lerp(hy, Y - 6, u * u), .16, { t, rot: 8 + u * 60 + Math.sin(u * 7) * 20, wave: 1 }) : PROP.goldCloth(fx, Y - 1, .12, { blanket: true, t });
      look = t < CLOTH + .9 ? [.6, .9] : [0, -1];
      if (t > CLOTH + .6 && t < CLOTH + 1.6) g += `<g transform="translate(${f1(fx)} ${Y - 2}) scale(.22)">${FX.dust(t, CLOTH + .6, 0, 0, 5, 7, '#b7a2c8')}</g>`;
    }
    if (t < STAND + .42) { const hk0 = hopK(t, STAND, 10); return g + A('benny', t, { x: X, y: Y + hk0.dy, s, pose, mood, look, blink: bl, talk, sx: hk0.sx, sy: hk0.sy }) + front; }
    if (t >= S('c10')) { mood = t < W('c10', 'aren') ? 'skeptic' : 'determined'; look = [0, -1]; }
    if (t >= YOU - .12 && t < ME - .1) pose = 'point';
    if (t >= ME - .1 && t < S('c11')) pose = 'think';
    if (t >= S('c11') - .1 && t < RATTLE) { mood = 'skeptic'; look = t < TING1 ? [0, -1] : t < TING2 ? [-.8, -.8] : [.8, -.8]; }
    let hk = { sx: 1, sy: 1, dy: 0 };
    if (t >= RATTLE) { mood = 'worried'; pose = 'goalie'; look = [0, -1]; hk = hopK(t, RATTLE + .05, 26); }
    if (t >= S('c13') - .3) { mood = t > W('c13', 'out') - .15 ? 'surprised' : 'worried'; look = [0, 0]; pose = t > W('c13', 'out') - .15 ? 'excited' : t > W('c13', 'how') - .1 ? 'shrug' : 'idle'; }
    if (pose !== 'idle' && t < S('c11')) hk = hopK(t, pose === 'point' ? YOU - .12 : ME - .1, 10);
    if (t >= S('c14') - .1) { pose = 'excited'; mood = 'surprised'; }
    return g + A('benny', t, { x: X, y: Y + hk.dy, s, pose, mood, look, blink: bl, talk, sx: hk.sx, sy: hk.sy }) + front;
  }
  // "that sparrow": a thought cloud with Sammy in it over Benny, popped by "Friends don't SHINE"
  function sparrowThought(t) {
    const k = lin(t, SPARROW - .2, SPARROW + .25) * (1 - lin(t, SHINE - .05, SHINE + .2));
    if (k <= 0) return '';
    return thought(1030, 790, 44, CH.sammy({ x: 4, y: 28, s: .34, t, mood: 'happy', look: [-.5, 0] }), k, -1, 1.2);
  }
  function dream(t, c, o = {}) {
    const rat = t > S('t00') ? .5 : RATTLE < t ? Math.max(.25, env(t, RATTLE - .05, RATTLE + 2.2, .05, 1.2)) : 0;
    const screw = lin(t, RATTLE + .35, RATTLE + 1.1);
    const [sx, sy] = shake(t, RATTLE, 7, .5);
    const cc = [c[0] - sx / c[2], c[1] - sy / c[2], c[2]];
    const inner = crows(t) + dreamBenny(t) + sparrowThought(t) + (o.extra || '');
    return rot(o.r || 0, world(cc, [[1, P('e3_dream_back') + E3.dreamLive(t, { rattle: rat, screw, shimmer: .65 }) + inner + P('e3_dream_front')]]));
  }
  // a shadow falls over tiny Benny (the crows bending over him)
  const looming = (k) => k > 0 ? `<ellipse cx="960" cy="880" rx="${f1(120 + 160 * k)}" ry="${f1(40 + 30 * k)}" fill="#1c1024" opacity="${f2(.38 * k)}"/>` : '';

  // the dream fades in out of the dark
  trans(S('c00'), 'dip', 1.2, { col: '#1c1024' });
  // c00–c01: the crooked, purple dream workshop. Three huge crows on the shelves; tiny Benny scrubs. "POLISH THE COINS!"
  cut(S('c00'), t => {
    const c = camKF(t, [[S('c00'), [960, 488, .95]], [S('c01'), [960, 496, .99]], [S('c02'), [960, 504, 1.03]]]);
    return dream(t, c, { r: -2 });
  });
  // c02: high and close on tiny Benny: "Yes, sir! Right away, sir! One... two..."; the head crow's shadow slides over him
  cut(S('c02') - .1, t => {
    const c = camKF(t, [[S('c02') - .1, [965, 810, 2.35]], [S('c03'), [968, 820, 2.5]]]);
    const sh = lin(t, S('c02') + .2, S('c02') + 1.6);
    return dream(t, c, { r: -5, extra: looming(sh * .8) });
  });
  // c03–c04: the fussy crow (monocle) leans off his shelf and points: "You missed a spot!" ... "Sorry, sir!"
  cut(S('c03') - .1, t => {
    // held on him until "Sorry, sir!", then along his pointing wing down to Benny
    const c = camKF(t, [[S('c03') - .1, [560, 430, 1.55]], [S('c04') - .3, [575, 440, 1.6]], [S('c04') + .4, [920, 790, 2.1]], [S('c05') - .2, [925, 795, 2.15]]], Ease.sine);
    let s = dream(t, c, { r: 3 });
    // the monocle flashes once as he leans
    const gl = env(t, S('c03') + .3, S('c03') + .9, .1, .35);
    if (gl > 0) { const [mx, my] = scr(c, PER.L[0] + 117, PER.L[1] - 294); s += FX.star(mx, my, 14 * gl, gl); }
    return s;
  });
  // c05: low angle on the head crow, wagging: "And polish the edges! Coins have EDGES, you know!"
  cut(S('c05') - .2, t => {
    const c = camKF(t, [[S('c05') - .2, [960, 400, 1.42]], [En('c05'), [960, 380, 1.5]]]);
    return dream(t, c, { r: 5 });
  });
  // c06–c07: Benny sharpens the coin's edge ("Edges! Yes, sir!"), then the camera tilts up the shelves to the crow
  cut(S('c06') - .1, t => {
    const c = camKF(t, [[S('c06') - .1, [968, 838, 2.7]], [S('c07') + .2, [968, 836, 2.7]], [S('c07') + 2.2, [960, 560, 1.2]], [S('c08'), [960, 555, 1.18]]]);
    let s = dream(t, c, { r: -3 });
    // shavings of gold fly off the rim while he sharpens
    const sp = env(t, S('c06'), En('c06') + .2, .2, .3);
    if (sp > 0) { const [hx, hy] = scr(c, 960 + 40 * .42, 900 - 116 * .42); s += FX.sparkles(t, hx + 10, hy, 50 * c[2] / 2.7, 6, 31); }
    return s;
  });
  // c08: "But Sammy's my best—" the crows lean in (the loom sting) and Benny shrinks. "...yes, sir."
  cut(S('c08') - .2, t => {
    const c = camKF(t, [[S('c08') - .2, [960, 515, 1.0]], [LOOM, [960, 520, 1.02]], [LOOM + .8, [960, 545, 1.1]], [S('c09') + .1, [960, 560, 1.14]]], Ease.sine);
    const sh = prog(t, LOOM - .1, LOOM + .5, Ease.out);
    return dream(t, c, { r: -4, extra: looming(sh) });
  });
  // c09–c10: close: he stops, gets up, looks at the cloth... drops it, looks up. "Wait a second. Aren't YOU supposed to
  // work for ME?" (the camera pulls back on "YOU" to the crows)
  cut(S('c09') + .1, t => {
    const c = camKF(t, [[S('c09') + .1, [968, 815, 2.6]], [S('c10'), [965, 810, 2.7]], [YOU - .1, [965, 805, 2.72]], [YOU + 1.1, [960, 520, 1.04]], [S('c11'), [960, 515, 1.02]]], Ease.sine);
    return dream(t, c, { r: 2 * lin(t, S('c10'), YOU) });
  });
  // c11–c12: wide. The crows glance at each other (ting, ting)... HO HO HO! The shelves rattle; a screw drops
  cut(S('c11') - .1, t => {
    const c = camKF(t, [[S('c11') - .1, [960, 505, 1.0]], [RATTLE, [960, 508, 1.01]], [S('c13'), [960, 520, 1.05]]]);
    return dream(t, c);
  });
  // c13: Benny to camera: "Okay. How did I get here? And how do I get OUT?!"
  cut(S('c13') - .3, t => {
    const c = camKF(t, [[S('c13') - .3, [965, 830, 2.8]], [En('c13'), [965, 820, 2.95]]]);
    return dream(t, c);
  });
  // c14: ON-SCREEN TEXT "When did the coins become the BOSS?" over the frozen, darkened dream
  cut(S('c14') - .1, t => {
    const T0 = S('c14') - .1, ft = T0 + .02;
    let s = `<g style="filter:saturate(.4)">${dream(ft, [960, 505, 1.0])}</g><rect width="1920" height="1080" fill="#1c1024" opacity="${f2(.5 * lin(t, T0, T0 + .5))}"/>`;
    const pp = sfxAt('pop', S('c14') - .05, S('c14') + .1);
    const p = prog(t, pp - .05, pp + .5, Ease.lin);
    // a coin wearing a crown
    const k = prog(t, pp + .25, pp + .8, Ease.lin);
    // a coin wearing a crown, right over tiny Benny
    if (k > 0) s += `<g transform="translate(960 730) scale(${f2(popScale(k))})">${STYLE.coin(0, 0, 66, { glow: .6 })}<g transform="translate(0 -88) rotate(${f2(Math.sin(t * 2) * 4)}) scale(1.05)">${ICON.crown(1)}</g></g>`;
    s += FX.headline(960, 380, ['When did the coins', 'become the BOSS?'], p, { size: 96, fills: ['#fff7e6', '#ffd84a'] });
    return s;
  });

  // ═════════════ TITLE STING ═════════════
  const TITLE_LETTERS = 'LITTLE OAK';
  const TITLE_ADV = { L: .62, I: .40, T: .64, E: .62, O: .80, A: .76, K: .74, ' ': .34 };
  const LYR = [[.6, 'Small seeds! (Small seeds!)'], [2.6, 'Faithful hands! (Faithful hands!)'], [4.6, 'God gives the growth...'], [6.6, '...in LITTLE OAK!']];
  cut(S('t00'), t => {
    const lt = t - S('t00');
    // the swoop: Trading Post, Honeycomb Bank, Ant Hill Works, then up the Old Oak to the logo
    const c = camKF(lt, [[0, [530, 620, 1.05]], [2.2, [1500, 600, 1.0]], [4.2, [2800, 620, 1.0]], [6.0, [4500, 500, .85]], [7.7, [4700, -620, .78]], [11, [4700, -660, .8]]]);
    let inner = '';
    const tl0 = 7.1; let title = '';
    const letters = TITLE_LETTERS.split(''), SZ = 200, TRACK = 10;
    const adv = letters.map(ch => TITLE_ADV[ch] * SZ + TRACK), W0 = adv.reduce((a, b) => a + b, 0) - TRACK;
    const xs = []; { let x = 4700 - W0 / 2; letters.forEach((ch, i) => { xs.push(x + adv[i] / 2 - TRACK / 2); x += adv[i]; }); }
    const un = x => (x - (4700 - W0 / 2)) / W0;
    const arcY = x => -600 - Math.sin(Math.PI * clamp(un(x))) * 70, arcR = x => -Math.cos(Math.PI * clamp(un(x))) * 12;
    const gl = prog(lt, tl0 - .2, tl0 + 1, Ease.sine);
    if (gl > 0) title += `<ellipse cx="4700" cy="-680" rx="900" ry="300" fill="url(#stGlow)" opacity="${f2(gl * .45)}"/>`;
    let k = 0;
    letters.forEach((ch, i) => {
      if (ch === ' ') return;
      const p = prog(lt, tl0 + k * .09, tl0 + k * .09 + .45, Ease.back); k++;
      if (p <= 0) return;
      const x = xs[i], y = arcY(x);
      title += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(arcR(x) + (1 - p) * -30)}) scale(${f2(p)})">${letter(ch, SZ)}</g>`;
    });
    inner += title;
    // Sammy flies the whole swoop carrying the acorn ball; over the logo he lets it go and it lands by the K
    const pu = clamp(lt / 7.3);
    const pipX = lerp(200, 4600, Ease.sine(pu)) + Math.sin(lt * 2) * 60, pipY = lerp(600, -560, Ease.in(pu)) + Math.sin(lt * 3) * 40;
    const REL = 8.0, LAND = 8.55, ax = xs[9] + 116, ay = arcY(xs[9]) - 30;
    if (lt < REL) inner += CH.sammy({ x: pipX, y: pipY, s: 1.1, t, pose: 'fly', wind: 1, mood: 'excited', talk: mouth('SAMMY', t) }) + PROP.acornBall(pipX + 6, pipY + 4, 1.0, { spin: Math.sin(lt * 3) * 10 });
    else {
      const u = clamp((lt - REL) / 1.6);
      const sx0 = lerp(200, 4600, Ease.sine(clamp(REL / 7.3))) + Math.sin(REL * 2) * 60, sy0 = lerp(600, -560, 1) + Math.sin(REL * 3) * 40;
      inner += CH.sammy({ x: sx0 + u * 700, y: sy0 - 60 - Math.sin(u * Math.PI * .5) * 260, s: 1.1, t, pose: 'fly', wind: 1, mood: 'joy' });
      // the ball drops in an arc and bounces twice to rest by the K
      const bx0 = sx0 + 6, by0 = sy0 + 4;
      let bx, by;
      if (lt < LAND) { const v = (lt - REL) / (LAND - REL); bx = lerp(bx0, ax, v); by = lerp(by0, ay, v * v) - Math.sin(v * Math.PI) * 60; }
      else { const a = lt - LAND, b1 = Math.max(0, Math.sin(Math.min(a / .32, 1) * Math.PI)) * 34, b2 = a > .32 ? Math.max(0, Math.sin(Math.min((a - .32) / .2, 1) * Math.PI)) * 10 : 0; bx = ax; by = ay - b1 - b2; }
      inner += PROP.acornBall(bx, by, 1.6, { spin: lt < LAND ? (lt - REL) * 400 : 14 });
      if (lt > LAND) inner += `<g transform="translate(${f1(ax)} ${f1(ay + 30)}) scale(.45)">${FX.dust(t, S('t00') + LAND, 0, 0, 5, 3)}</g>`;
    }
    let ui = '';
    LYR.forEach(([a, l], i) => { const b = i < 3 ? LYR[i + 1][0] : 10.4; const p = env(lt, a, b, .2, .2); if (p > 0) ui += `<g opacity="${f2(p)}">${lyric(960, 1000, l, 52)}</g>`; });
    return { svg: world(c, [[1, P('pano') + inner]]) + ui };
  });
  trans(S('t00'), 'dip', .5, { col: '#fff4d6' });

  // t01: the episode card over the golden meadow. A coin rolls in under the title (the letters hop as it passes),
  // Benny chasing it; a huge, slow, wrinkled tortoise foot comes down and the coin rolls to a stop against it.
  cut(S('t01'), t => {
    const lt = t - S('t01');
    const roll = sfxAt('e3_coin_roll', S('t01') - .05, S('t01')) - S('t01'), tap = sfxAt('e3_tap_stop', S('t01'), S('t01') + 2) - S('t01');
    const c = [1000, 560 - lt * 4, 1.0];
    let s = world(c, [[1, P('meadow')]]);
    const GY = 1010, FX0 = 1560;                             // the ground line on screen; the foot's toe line
    // the card
    const p = prog(lt, 0, .5, Ease.lin);
    const T = 'Good Servant, Terrible Master', SZ = fitSize(T, 1040, 80, 'Fraunces', 900), CX = 880, CY = 300, BASE = 36;
    const full = textW(T, SZ, 'Fraunces', 900), x0 = -full / 2;
    // the coin's path (screen): rolls in from the left along the ground, faster than Benny, and stops against the toe
    const hit = tap + .12;
    const cx = lt < hit ? lerp(-60, FX0 - 26, Ease.sine(clamp((lt - roll) / (hit - roll)))) : FX0 - 26 - 30 * Math.sin(clamp((lt - hit) / .3) * Math.PI) * Math.exp(-(lt - hit) * 3);
    let inner = txt(0, -58, 'EPISODE 3', { size: 40, font: 'Nunito', fill: PAL.tealDk, stroke: false, ls: 6 });
    // each letter hops as the coin passes under it (one text element, a positioned span per letter)
    let x = x0, spans = '';
    for (const ch of T) {
      const w = textW(ch, SZ, 'Fraunces', 900), lx = CX + x + w / 2, d = (cx - lx) / 70;
      const hopY = Math.abs(d) < 1 ? -Math.cos(d * Math.PI / 2) * 16 : 0;
      spans += ch === ' ' ? ' ' : `<tspan x="${f1(x + w / 2)}" y="${f1(BASE + hopY)}">${esc(ch)}</tspan>`;
      x += w;
    }
    inner += `<text text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(SZ)}" fill="${BROWN}">${spans}</text>`;
    inner += `<g transform="translate(0 92)">${[-1, 1].map(k => GEO.leaf(k * (full / 2 + 40), 0, .5, k * 90, k > 0 ? PAL.sage : PAL.moss)).join('')}</g>`;
    s += FX.parch(CX, CY, Math.max(1160, full + 120), 290, inner, p, { _raw: true });
    // the foot (Grandpa's), lowered slowly from above the frame
    const low = prog(lt, tap - .75, tap, Ease.sine);
    if (low > 0) s += PROP.tortoiseFoot(FX0 + 215, GY + 18, 1.85, { lower: low });
    if (lt > tap) s += `<g transform="translate(${FX0 - 40} ${GY + 6}) scale(.55)">${FX.dust(t, S('t01') + tap, 0, 0, 7, 11)}</g>`;
    // the coin: spins as it rolls (edge-on squash), then wobbles flat
    const flat = prog(lt, hit + .1, hit + .9, Ease.out);
    const wob = lt > hit ? Math.sin((lt - hit) * 22) * (1 - flat) : 0;
    if (lt > roll) {
      const ry = lerp(1, .32, flat), r = 30;
      s += `<g transform="translate(${f1(cx)} ${f1(GY - r * ry)}) rotate(${f2(lt < hit ? 0 : wob * 14)}) scale(${f2(lt < hit ? .9 + .1 * Math.cos(lt * 14) : 1)} ${f2(ry)})">${STYLE.coin(0, 0, r, { glow: .5, spin: lt < hit ? lt * 6 : 0 })}</g>`;
      if (lt < hit) s += FX.sparkles(t, cx - 30, GY - 30, 24, 3, 9);
    }
    // Benny chases it in a hop-run, skids to a stop and looks up... and up
    const bx = lt < tap + .35 ? lerp(-240, FX0 - 330, Ease.sine(clamp((lt - roll - .25) / (tap + .35 - roll - .25)))) : FX0 - 330 + 14 * Math.sin(clamp((lt - tap - .35) / .3) * Math.PI / 2);
    const running = lt < tap + .35;
    const hopY = running ? Math.abs(Math.sin(lt * 10)) * 26 : 0;
    const skid = lt > tap + .2 && lt < tap + .7 ? env(lt, tap + .2, tap + .7, .1, .3) : 0;
    s += A('benny', t, { x: bx, y: GY - hopY, s: .82, f: 1, rot: running ? 6 : -6 * skid, pose: running ? 'reach' : 'idle', mood: running ? 'determined' : 'surprised', look: running ? [.8, .4] : [.5, -1], talk: 0 });
    if (skid > 0) s += `<g transform="translate(${f1(bx + 40)} ${GY}) scale(.5)">${FX.dust(t, S('t01') + tap + .25, 0, 0, 5, 5)}</g>`;
    return s;
  });

  // ═════════════ ACT ONE: BENNY'S BIG POLISH ═════════════
  // places (oak_tree world): Benny's stump (1270,806); Sammy on the stump's right rim; Hazel left of the moat; Grandpa
  // comes from the right; the kids play acorn-ball on the right meadow (goal at 2440); the low branch tip (1590,555).
  const SAM = [1398, 814], SAMI = [1456, 946], HAZ = [870, 936], GRX = 1930, GRY = 936, BR = [1520, 560];
  const FREEZE0 = sfxAt('scratch', S('a13') - .05, S('a13')), FREEZE1 = En('a13');
  const frz = t => t > FREEZE0 && t < FREEZE1 ? FREEZE0 : t;              // clock for everyone who freezes
  const FLY = sfxAt('flutter', S('a00'), frac('a00', .9));                 // Sammy swoops off the game to Benny
  const LANDS = FLY + .85;
  const LEAVE = sfxAt('flutter', S('a15'), frac('a15', .1));              // Sammy flutters away
  const SHUF = sfxAt('e3_shuffle', S('a22') - .05, S('a22'));
  const YAWN = sfxAt('e3_yawn', S('a27'), frac('a27', .05)), DIN = sfxAt('e3_dream_in', S('a27'), frac('a27', .5));
  const JOLT = sfxAt('e3_jolt', S('a29') - .05, frac('a29', .05));
  const LEAVES = sfxAt('e3_leaves', S('a35') - .05, S('a35')), ZOOM = sfxAt('e3_zoom', S('a36') - .05, frac('a36', .06));

  // the acorn-ball game: three kids and the ball (bounces land every 1.1 s from the acorn_bounce sound)
  const BOUNCE = sfxAt('e3_acorn_bounce', S('a00'), frac('a00', .3));
  function ballAt(t) {
    // before Sammy takes it: keep-up between the kids; after: Sammy has it, then it rests on the island
    const ph = (t - BOUNCE) / 1.1, i = Math.floor(ph), u = ph - i;
    const spots = [1880, 2120, 1990, 2260, 1940, 2180];
    const a = spots[((i % 6) + 6) % 6], b = spots[(((i + 1) % 6) + 6) % 6];
    return [lerp(a, b, u), 912 - Math.sin(u * Math.PI) * 190];
  }
  function kids(t, o = {}) {
    const ft = frz(t), kidT = ft;
    const game = t < FLY + .2;
    const [bx] = ballAt(ft);
    const K = [
      { kind: 'bunny', x: 1900, f: 1 }, { kind: 'chipmunk', x: 2150, f: -1 }, { kind: 'radish', x: 2300, f: -1 },
    ];
    let s = PROP.goal(2440, 930, .78, { t: kidT });
    K.forEach((k, i) => {
      let pose = 'stand', mood = 'happy', x = k.x, f = k.f, look = [0, 0];
      if (game) { const near = Math.abs(bx - (x + 20 * f)) < 110; pose = near ? (i === 0 ? 'kick' : 'catch') : (i === 2 ? 'cheer' : 'run'); x += Math.sin(kidT * 1.3 + i * 2) * 40; f = bx > x ? 1 : -1; mood = 'excited'; }
      else { pose = i === 1 ? 'wave' : 'stand'; f = -1; look = [.6, -.1]; }
      if (t > FREEZE0 && t < FREEZE1 + 2.5) { mood = 'surprised'; f = -1; look = [1, 0]; if (!game) pose = 'stand'; }
      s += CH.oakKid({ x, y: 934 + i * 3, s: .82, f, t: kidT + i * .7, kind: k.kind, pose, mood, look });
    });
    if (game) { const [x, y] = ballAt(ft); s += PROP.acornBall(x, y, .9, { spin: ft * 300 }); }
    return s;
  }
  // Benny's clock for the polishing cloth
  const RIGHT = W('a04', 'right'), THERE = W('a04', 'there');
  const POL = sfxAt('e3_polish', THERE - .1, THERE + .5);
  const DILI = W('a17', 'diligent'), A17E = En('a17');
  const polishSpeed = u => (u > RIGHT - .1 && u < POL - .15) ? .05 : (u > POL - .15 && u < POL + .25) ? 2.6 : (u > DILI - .2 && u < A17E + .3) ? .45 : (u > YAWN && u < JOLT) ? 0 : 1;
  const bRig = t => integ(polishSpeed, S('a00') - 1, t);
  // Benny's pose timeline (sitting = count pose on the stump; standing = on the stump top)
  const DONT = S('a12'), INTR = W('a20', 'intruder'), GUARD = W('a24', 'guard'), MMH = S('a25') + .4;
  const ALARM = sfxAt('e3_alarm', S('a20'), INTR + .3);
  function bennyState(t) {
    const st = { pose: 'count', mood: 'happy', look: null, f: 1, hop: null };
    if (t >= S('a00') && t < S('a01')) st.mood = 'happy';
    if (t >= S('a04') && t < En('a04')) { st.mood = t > RIGHT - .1 && t < POL + .3 ? 'skeptic' : 'happy'; }
    if (t >= S('a06') - .1 && t < En('a06') + .2) { st.mood = 'cocky'; st.look = [.9, -.15]; }
    if (t >= S('a07') && t < S('a08')) st.look = t > W('a07', '47') - .2 ? [-1, .1] : null;
    if (t >= S('a08') && t < En('a08') + .2) { st.mood = t > W('a08', 'start') - .2 ? 'worried' : 'cocky'; st.look = t < W('a08', 'start') ? [-1, 0] : null; }
    if (t >= S('a09') && t < S('a10')) { st.look = [-1, -.05]; st.mood = 'worried'; }
    if (t >= S('a10') && t < En('a10') + .2) { st.look = t < W('a10', 'eyes') - .1 ? [-1, 0] : [.7, .6]; st.mood = t < W('a10', 'eyes') - .1 ? 'determined' : 'surprised'; }
    if (t >= S('a11') && t < DONT) { st.look = null; st.mood = 'happy'; }
    // "DON'T TOUCH THEM!": on his feet, guarding
    if (t >= DONT - .05 && t < S('a17') - .15) { st.pose = 'goalie'; st.mood = t < En('a12') + .3 ? 'determined' : 'worried'; st.look = [.9, .1]; st.hop = DONT - .05; if (t > FREEZE1 + .1) { st.pose = 'count'; st.mood = 'happy'; st.look = null; st.hop = FREEZE1 + .1; } }
    if (t >= S('a16') && t < S('a17')) { st.look = [-1, .1]; st.mood = 'skeptic'; }
    if (t >= S('a17') && t < En('a17') + .4) { st.mood = t > W('a17', 'diligent') - .1 ? 'joy' : 'cocky'; st.look = t < W('a17', 'diligent') ? [-1, 0] : null; }
    if (t >= S('a19') && t < S('a20')) st.look = [-1, .05];
    if (t >= S('a20') && t < S('a22') + .3) { st.look = [-1, .1]; st.mood = 'cocky'; if (t > INTR - .1) { st.pose = 'point'; st.f = beetleAt(INTR)[0] < SEAT[0] ? -1 : 1; st.mood = 'determined'; st.look = [.6, .8]; st.hop = INTR - .1; } }
    if (t >= S('a22') + .3 && t < S('a23')) { st.pose = 'count'; st.look = null; st.hop = S('a22') + .3; }
    if (t >= S('a22') + .3 && t < S('a23')) st.look = t > SHUF + 1.2 ? [.9, -.1] : null;
    if (t >= S('a23') && t < S('a24')) { st.look = [1, -.1]; }
    if (t >= S('a24') && t < MMH) { st.look = [1, -.1]; st.mood = t < W('a24', 'entrusted') ? 'excited' : 'determined'; if (t > GUARD - .1) { st.pose = 'goalie'; st.hop = GUARD - .1; } }
    if (t >= MMH && t < S('a26')) { st.look = [1, -.1]; st.mood = t > W('a25', 'or') ? 'worried' : 'skeptic'; st.hop = MMH; }
    if (t >= S('a26') && t < YAWN - .1) { st.look = [1, -.15]; st.mood = 'skeptic'; }
    // the yawn (arms up), then nodding off
    if (t >= YAWN - .1 && t < JOLT) {
      const y1 = YAWN + 1.2;
      if (t < y1) { st.pose = 'excited'; st.mood = 'sleep'; st.hop = YAWN - .1; st.yawn = env(t, YAWN, y1, .3, .3); }
      else { st.pose = 'count'; st.mood = 'sleep'; st.hop = y1; st.nod = t; }
    }
    if (t >= JOLT - .02) { st.pose = 'excited'; st.mood = 'surprised'; st.look = [1, -.1]; st.hop = JOLT - .02; st.jolt = t - JOLT; }
    if (t >= S('a30') + .3) { st.pose = t > W('a30', 'bossing') - .2 ? 'shrug' : 'idle'; st.mood = 'worried'; st.look = [1, -.1]; st.hop = null; }
    if (t >= S('a31')) { st.pose = 'idle'; st.mood = 'worried'; }
    if (t >= S('a32') - .1) { st.pose = 'trophy'; st.mood = 'worried'; st.hop = S('a32') - .1; st.holding = true; }
    if (t >= S('a33') - .05) { st.mood = 'surprised'; st.look = [-1, 0]; }
    if (t >= S('a34') + .2) { st.pose = 'hold'; st.mood = 'worried'; st.look = [1, -.1]; st.hop = null; st.holding = false; }
    if (t >= W('a34', 'sammy') + .2) { st.pose = 'idle'; st.mood = 'surprised'; st.look = [.6, -1]; }
    if (t >= LEAVES + .2) { st.mood = 'excited'; }
    return st;
  }
  function benny(t, bulbs = 0) {
    const st = bennyState(t);
    const talk = mouth('BENNY', t), bl = t > FREEZE0 && t < FREEZE1 ? 0 : blinkOf('BENNY', t);
    const sit = st.pose === 'count';
    const hk = st.hop !== null && st.hop !== undefined ? hopK(t, st.hop, sit ? 12 : 20) : { sx: 1, sy: 1, dy: 0 };
    let x = SEAT[0], y = sit ? SEAT[1] : 812, r = 0;
    if (st.jolt !== undefined && st.jolt < .9) r = Math.sin(st.jolt * 26) * 7 * Math.exp(-st.jolt * 4);
    if (st.nod) r = Math.sin((t - YAWN) * 2.2) * 3;
    const o = { t: t > FREEZE0 && t < FREEZE1 ? FREEZE0 : (sit ? bRig(t) : t), x, y: y + hk.dy, s: .9, f: st.f, pose: st.pose, mood: st.mood, look: st.look, blink: bl, talk: st.yawn ? Math.max(talk, st.yawn) : talk, sx: hk.sx, sy: hk.sy, rot: r };
    if (st.holding) o.holding = stack(0, 14, 5, 1.15);
    if (bulbs > 0) o.bulbs = bulbs;
    return A('benny', t, o);
  }
  // the coins: two little stacks on the stump's front rim (the fifth is in his hand while he sits)
  function coins(t, o = {}) {
    const g1 = o.glint1 || 0, g2 = o.glint2 || 0, tint = o.tint || 0;
    if (bennyState(t).holding) return '';
    const stand = bennyState(t).pose !== 'count';
    return stack(1196, 826, stand ? 3 : 2, .95, { glint: g1, tint }) + stack(1352, 824, 2, .95, { glint: g2, tint });
  }
  // Sammy
  function sammy(t) {
    const talk = mouth('SAMMY', t), bl = blinkOf('SAMMY', t);
    const ball = PROP.acornBall(0, 0, .9, { spin: -10 });
    if (t < FLY) {
      // hovering over the game as a flying goalie; the ball flies up to him just before he swoops
      const x = 1980 + Math.sin(t * 1.1) * 90, y = 720 + Math.sin(t * 2.3) * 20;
      return A('sammy', t, { x, y, s: .95, f: -1, pose: 'hover', mood: 'excited', flapRate: 14 });
    }
    if (t < LANDS) {
      // the swoop: down and across to the island under Benny's stump, the ball in his feet
      const u = Ease.io(lin(t, FLY, LANDS)), x0 = 1980 + Math.sin(FLY * 1.1) * 90, y0 = 720 + Math.sin(FLY * 2.3) * 20;
      const x = lerp(x0, SAMI[0], u), y = lerp(y0, SAMI[1], u) - Math.sin(u * Math.PI) * 60;
      return A('sammy', t, { x, y, s: 1, f: -1, pose: 'fly', mood: 'excited', wind: 1 }) + PROP.acornBall(x - 4, y + 4, .9, { spin: t * 200 });
    }
    const HOP0 = S('a05') - .6, HOP1 = S('a05') - .1;
    if (t < HOP0) {
      // on the island below the stump, holding the ball up to Benny
      const ld = hopK(t, LANDS, 0);
      const o = { x: SAMI[0], y: SAMI[1], s: 1, f: -1, pose: 'present', item: ball, lift: .45 + .4 * env(t, W('a01', 'captain') - .3, S('a02') + .3, .2, .4), mood: t > W('a01', 'captain') - .2 && t < S('a02') + .2 ? 'excited' : 'happy', look: [.25, -.7], sx: ld.sx, sy: ld.sy, talk, blink: bl };
      if (t >= S('a02') && t < S('a04')) { o.mood = t < S('a03') ? 'worried' : 'think'; o.tilt = 8 * lin(t, S('a02'), S('a02') + .4); o.lift = .3; }
      if (t >= S('a04')) { o.mood = 'think'; o.tilt = 10; o.lift = .2; }
      return A('sammy', t, o);
    }
    if (t < HOP1) {
      // a flutter up onto the stump's rim for a closer look
      const u = Ease.io(lin(t, HOP0, HOP1));
      return A('sammy', t, { x: lerp(SAMI[0], SAM[0], u), y: lerp(SAMI[1], SAM[1], u) - Math.sin(u * Math.PI) * 50, s: 1, f: -1, pose: 'fly', mood: 'think', talk, blink: bl });
    }
    const ld = hopK(t, HOP1, 0);
    let o = { x: SAM[0], y: SAM[1], s: 1, f: -1, pose: 'stand', mood: 'happy', look: [0, -.1], sx: ld.sx, sy: ld.sy, talk, blink: bl };
    const BALLDOWN = HOP1;
    // a05: leans right in to the coin and squints
    if (t >= BALLDOWN && t < S('a07')) {
      const lean = env(t, S('a05') - .3, S('a06') + .5, .35, .5);
      o.rot = -14 * lean; o.x = SAM[0] - 14 * lean; o.lid = .55 * lean; o.mood = t < S('a06') + .2 ? 'think' : 'worried'; o.look = [.6, -.4]; o.tilt = -6 * lean;
    }
    if (t >= S('a07') && t < S('a11')) { o.mood = 'happy'; o.look = [-.4, -.1]; }
    // a11: reaches a wingtip toward the shiniest coin
    const REACH0 = S('a11') + .4, REACH1 = DONT;
    if (t >= S('a11') && t < DONT + .15) { o.pose = 'hold'; o.coin = false; o.lift = lerp(0, .92, Ease.sine(lin(t, REACH0, REACH1 - .3))); o.mood = 'wonder'; o.look = [.4, .5]; o.rot = -8 * lin(t, REACH0, REACH1); }
    // a12–a14: recoils, then droops
    if (t >= DONT + .15 && t < LEAVE) {
      const back = env(t, DONT + .1, DONT + 1.2, .12, .6);
      o.x = SAM[0] + 10 * back; o.rot = 10 * back; o.gasp = t < En('a12') ? 1 : 0; o.mood = t < FREEZE0 ? 'worried' : 'sad';
      o.headDy = 8 * lin(t, FREEZE0 + .3, FREEZE1); o.look = t > W('a14', 'never') - .2 ? [-.6, .6] : [.5, -.1]; o.wingA = 20 * lin(t, FREEZE0, FREEZE1);
    }
    // a15: flutters away, low and slow, off to the right
    if (t >= LEAVE) {
      const u = lin(t, LEAVE, LEAVE + 3.1);
      if (u >= 1) return '';
      return A('sammy', t, { x: lerp(SAM[0], 2350, Ease.in(u)), y: SAM[1] - 40 - Math.sin(u * Math.PI) * 60 - u * 80, s: 1, f: 1, pose: 'fly', mood: 'sad', flapRate: 11, wind: .6, headDy: 6 });
    }
    return A('sammy', t, o);
  }
  // the ball Sammy leaves on the island when he flutters up to the rim
  function islandBall(t) {
    const B0 = S('a05') - .6;
    if (t < B0 || t > S('a22')) return '';
    const u = lin(t, B0, B0 + .3), x = lerp(SAMI[0] - 70, 1400, u), y = lerp(SAMI[1] - 84, 934, u * u) - (u >= 1 ? Math.abs(Math.sin(clamp((t - B0 - .3) / .4) * Math.PI)) * 12 * (1 - clamp((t - B0 - .3) / .4)) : 0);
    return PROP.acornBall(x, y, .9, { spin: u * 200 });
  }
  // Sammy in the oak's low branch (a35–a36): peeks out of the leaves, then zooms down out of frame
  function sammyBranch(t) {
    if (t < LEAVES - .1) return '';
    const pk = prog(t, LEAVES, LEAVES + .4, Ease.back);
    const talk = mouth('SAMMY', t), bl = blinkOf('SAMMY', t);
    let s = '';
    if (t < ZOOM - .1) {
      s += A('sammy', t, { x: BR[0], y: BR[1] + 40 * (1 - pk), s: .95, f: -1, pose: 'stand', mood: t > W('a35', 'house') - .2 ? 'excited' : 'wonder', look: [.2, .5], talk, blink: bl, gasp: t < W('a35', 'me') + .3 ? 1 : 0, sy: 1 + .12 * (1 - pk) });
    } else {
      const u = lin(t, ZOOM - .1, ZOOM + .55);
      if (u < 1) s += A('sammy', t, { x: lerp(BR[0], 980, Ease.in(u)), y: lerp(BR[1], 1150, Ease.in(u)), s: .95, f: -1, pose: 'fly', mood: 'excited', wind: 1, rot: -20 * u, sx: 1 + .25 * u, sy: 1 - .12 * u });
    }
    // leaves in front of him, rustling as he pops out
    const rs = env(t, LEAVES - .1, LEAVES + .8, .1, .5);
    [[-58, -40, .9, -30], [-10, -70, .8, 20], [44, -30, .95, 40], [-40, 8, .85, -60], [30, 10, .8, 70]].forEach(([dx, dy, k, a], i) => {
      s += GEO.leaf(BR[0] + dx + Math.sin(t * 20 + i) * 6 * rs, BR[1] + dy + 20 + (i < 3 ? 40 * pk : 0), k, a + Math.sin(t * 16 + i) * 14 * rs, i % 2 ? PAL.sage : PAL.moss);
    });
    return s;
  }
  // Hazel: walks up from the left in a07
  function hazel(t) {
    const ft = frz(t);
    const talk = mouth('HAZEL', t), bl = t > FREEZE0 && t < FREEZE1 ? 0 : blinkOf('HAZEL', t);
    const ARR = S('a07') - .8;
    if (t < ARR) return '';
    const u = lin(t, ARR, S('a07') + .3), x = lerp(HAZ[0] - 420, HAZ[0], Ease.out(u)), hy = u < 1 ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    let o = { t: ft, x, y: HAZ[1] - hy, s: 1, f: 1, pose: 'clip', mood: 'happy', look: [.9, -.3], talk, blink: bl };
    if (t >= S('a07') - .05 && t < W('a07', '47')) o.pose = 'tap';
    if (t >= S('a09') && t < En('a09')) { o.pose = t > W('a09', '14') - .1 && t < W('a09', '14') + .6 ? 'tap' : 'clip'; o.mood = 'happy'; }
    if (t >= S('a10') && t < S('a11')) { o.mood = 'worried'; }
    if (t >= S('a11') && t < FREEZE1) { o.look = [1, -.2]; o.mood = t > DONT ? 'gasp' : 'happy'; }
    if (t >= LEAVE && t < S('a16')) { o.look = [1, -.35]; o.mood = 'worried'; }
    if (t >= S('a16') && t < En('a16') + .3) { o.mood = 'happy'; o.pose = t > W('a16', 'except') - .3 && t < W('a16', 'stump') + .3 ? 'point' : 'clip'; o.look = [1, -.3]; }
    if (t >= S('a18') && t < S('a19')) { o.look = [.7, .8]; o.mood = 'wonder'; }
    if (t >= S('a19') && t < S('a20')) { o.look = [1, -.2]; o.mood = 'worried'; o.pose = 'point'; }
    if (t >= S('a20') && t < S('a21')) { o.look = [1, -.2]; o.mood = t > INTR ? 'gasp' : 'worried'; }
    if (t >= S('a21') && t < En('a21') + .3) {
      // to camera, deadpan; a little eyelid twitch (never more than 2 a second)
      o.look = [-.15, 0]; o.mood = 'happy'; o.pose = 'hug';
      const tw = (t - S('a21')) % 1.1; o.blink = Math.max(bl, tw > .5 && tw < .62 ? .45 : 0);
    }
    if (t >= S('a22') && t < S('a33')) { o.look = [1, -.1]; o.mood = 'happy'; }
    if (t >= S('a33') - .12 && t < S('a34') + .3) { o.pose = 'gasp'; o.mood = 'gasp'; const hk = hopK(t, S('a33') - .12, 14); o.y += hk.dy; o.sx = hk.sx; o.sy = hk.sy; }
    if (t >= S('a34') + .3) { o.mood = 'happy'; o.look = t > W('a34', 'sammy') ? [.6, -1] : [1, -.1]; }
    return A('hazel', t, o);
  }
  // Grandpa: shuffles in from the right in a22 and stays
  function grandpa(t) {
    if (t < SHUF - .1) return '';
    const talk = mouth('GRANDPA', t), bl = blinkOf('GRANDPA', t);
    const u = lin(t, SHUF - .1, SHUF + 3.0), walking = u < 1;
    const x = lerp(GRX + 420, GRX, Ease.out(u));
    let o = { x, y: GRY, s: .8, f: -1, pose: walking ? 'walk' : 'idle', walkPhase: t * 1.4, look: [.6, -.1], smile: .5, talk, blink: bl };
    // he looks at Benny, the coins, then the empty rim where Sammy was
    if (t >= SHUF + 1.2 && t < S('a23')) { const k = t - SHUF; o.look = k < 2.0 ? [.8, -.3] : k < 2.8 ? [.6, .3] : [.2, .1]; o.smile = k > 2.8 ? .2 : .5; }
    if (t >= S('a23')) { o.look = [.8, -.25]; o.smile = .55; o.browLift = env(t, W('a23', 'whose') - .2, En('a23') + .3, .2, .3); }
    if (t >= S('a25')) { o.browLift = env(t, W('a25', 'or') - .2, En('a25') + .2, .2, .4); o.smile = .6; }
    if (t >= S('a27') && t < S('a30')) { o.smile = .8; o.look = [.8, -.2]; }
    if (t >= S('a31') - .1 && t < S('a32')) { o.smile = 1; o.happy = t < En('a31'); }
    if (t >= S('a32') && t < S('a34')) { o.smile = .3; o.browLift = .6; }
    if (t >= S('a34') - .1 && t < W('a34', 'sammy') - .1) { o.smile = 1; o.happy = t > S('a34') + .3 && t < W('a34', 'nobody') - .1; }
    if (t >= W('a34', 'sammy') - .1) { o.look = [-.3, -1]; o.smile = .9; o.headRot = -10; }
    return A('grandpa', t, o);
  }
  // the moat beetle
  function beetleAt(t) { const u = ((t - S('a00')) * .018) % 1; return [lerp(1060, 1480, .5 - .5 * Math.cos(u * Math.PI * 2)), Math.sin(u * Math.PI * 2) > 0 ? 1 : -1]; }
  function beetle(t) {
    const [x, f] = beetleAt(t);
    const st = t > ALARM - .05 && t < ALARM + 2.5;
    return CH.beetle({ x: st ? x - 60 * Ease.out(lin(t, ALARM, ALARM + 1)) * f : x, y: 968, s: 1, f, t, mood: st ? 'startled' : t > S('a18') && t < S('a20') ? 'happy' : 'calm' });
  }
  function oakW(t, c, inner, o = {}) {
    return world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + P('e3_stump') + E3.stumpLive(t) + inner]]);
  }
  function meadow(t, c, o = {}) {
    const g1 = o.glint1 || 0, g2 = o.glint2 || 0;
    const inner = kids(t) + grandpa(t) + hazel(t) + beetle(t) + islandBall(t) + benny(t, o.bulbs || 0) + coins(t, { glint1: g1, glint2: g2, tint: o.tint || 0 }) + sammy(t) + sammyBranch(t) + (o.extra || '');
    const [sx, sy] = o.shake ? shake(t, o.shake, 6, .35) : [0, 0];
    return oakW(t, [c[0] - sx / c[2], c[1] - sy / c[2], c[2]], inner);
  }

  // a00: THREE DAYS EARLIER. The Old Oak meadow: kids play acorn-ball; Benny hunches on his stump over his coins
  trans(S('a00'), 'leaf', 1.2, { seed: 7 });
  cut(S('a00'), t => {
    const c = camKF(t, [[S('a00'), [1380, 600, .82]], [W('a01', 'we'), [1400, 612, .86]]]);
    const pol = sfxAt('e3_polish', S('a00'), frac('a00', .54));
    let s = meadow(t, c, { glint2: env(t, pol - .05, pol + .5, .1, .3) });
    const nm = pin(t, S('a00') + .2, W('a01', 'we') - .3);
    if (nm > 0) s += `<g opacity="${f2(nm)}">${pill(420, 96, 'Three days earlier...', 46, { font: 'IM Fell English', weight: 400, italic: true, pad: 90 })}</g>`;
    s += `<g transform="translate(0 -150)">${FX.segCard('Act One', "Benny's Big Polish", prog(t, S('a00') + .5, FLY - .2, Ease.lin))}</g>`;
    return s;
  });
  // a01–a03: Sammy lands on the stump's rim with the ball. "Benny! We need one more... You can be captain!" "Can't. Busy."
  cut(W('a01', 'we') - .1, t => {
    const c = camKF(t, [[W('a01', 'we') - .1, [1335, 735, 1.5]], [S('a04') - .15, [1330, 730, 1.58]]]);
    return meadow(t, c);
  });
  // a04: close on Benny: "Polishing. This one has a smudge. Right... there." (a twinkle on the polish)
  cut(S('a04') - .15, t => {
    const c = camKF(t, [[S('a04') - .15, [1292, 700, 2.3]], [En('a04') + .3, [1296, 690, 2.45]]]);
    let s = meadow(t, c);
    const tw = env(t, POL - .05, POL + .55, .08, .35);
    if (tw > 0) { const [x, y] = scr(c, SEAT[0] + 38 * .9, SEAT[1] + (-150 + 34) * .9); s += FX.star(x - 10, y - 14, 16 * tw, tw); }
    return s;
  });
  // a05–a06: Sammy squints, beak almost on the coin. "I don't see anything." "Exactly. Because I polished it."
  const A05 = En('a04') + .33;
  cut(A05, t => {
    const c = camKF(t, [[A05, [1335, 730, 2.05]], [S('a06'), [1330, 722, 2.15]], [S('a07') - .1, [1330, 725, 2.1]]]);
    let s = meadow(t, c);
    const g = sfxAt('glint', S('a06') - .1, W('a06', 'exactly') + .4), gk = env(t, g - .05, g + .6, .08, .4);
    if (gk > 0) { const [x, y] = scr(c, SEAT[0] + 38 * .9, SEAT[1] + (-150 + 34) * .9); s += FX.star(x - 8, y - 10, 24 * gk, gk) + FX.sparkles(t, x, y, 40, 4, 12); }
    return s;
  });
  // a07: Hazel walks up with her clipboard: "Benny, you've counted those coins forty-seven times today."
  const N47 = W('a07', '47'), N48 = W('a08', '48');
  const tally = (t, x, y) => {
    const k = pop(t, N47 - .1, .4);
    if (k <= 0) return '';
    const flip = prog(t, N48 - .05, N48 + .3, Ease.lin), n = flip > .5 ? '48' : '47';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(1 ${f2(Math.abs(Math.cos(flip * Math.PI)))})">${pill(0, 0, n, 64, { k, font: 'Nunito' })}</g>`;
  };
  cut(S('a07') - .1, t => {
    const c = camKF(t, [[S('a07') - .1, [1150, 700, 1.22]], [S('a08') - .15, [1160, 705, 1.28]]]);
    let s = meadow(t, c);
    const [x, y] = scr(c, HAZ[0] + 20, HAZ[1] - 330);
    return s + tally(t, x, y);
  });
  // a08: Benny: "Forty-eight. And now I have to start over. One..." (ting on the first coin)
  cut(S('a08') - .15, t => {
    const c = camKF(t, [[S('a08') - .15, [1282, 705, 2.15]], [S('a09') - .1, [1282, 700, 2.25]]]);
    const tg = sfxAt('ting', S('a08'), W('a08', '1', 1) + .2);
    let s = meadow(t, c, { glint1: env(t, tg - .04, tg + .45, .06, .3) });
    return s + tally(t, 380, 180);
  });
  // a09: Hazel: "What happened to your fourteen BEAN-iant ideas for making them grow?"
  const N14 = W('a09', '14');
  cut(S('a09') - .1, t => {
    const c = camKF(t, [[S('a09') - .1, [1040, 700, 1.62]], [S('a10') - .15, [1050, 700, 1.68]]]);
    let s = meadow(t, c);
    const k = pop(t, N14 - .1, .45), out = 1 - lin(t, En('a09') + .05, En('a09') + .3);
    if (k > 0 && out > 0) {
      let inner = '';
      for (let i = 0; i < 14; i++) { const kk = clamp((k * 1.6 - i * .04)); if (kk <= 0) continue; const cx = -252 + (i % 7) * 84, cy = -44 + Math.floor(i / 7) * 74; inner += `<g transform="translate(${cx} ${cy}) scale(${f2(popScale(kk) * .5)})"><path d="M-20 -8A26 26 0 1 1 20 -8C14 2 12 8 12 18H-12C-12 8 -14 2 -20 -8Z" fill="${PAL.honeyLit}"/><path d="M4 -34A26 26 0 0 1 20 -8C14 2 12 8 12 18H4Z" fill="${PAL.honey}"/><rect x="-12" y="20" width="24" height="12" rx="4" fill="${PAL.slate}"/></g>`; }
      inner += txt(0, 110, '14 BEAN-iant ideas', { size: 44, font: 'Nunito', weight: 900, fill: BROWN, stroke: false, max: 600 });
      s += `<g opacity="${f2(out)}">${FX.parch(560, 250, 680, 300, inner, k, { _raw: true })}</g>`;
    }
    return s;
  });
  // a10: Benny: "No time! If I build something, I'd have to take my eyes off them!" (his idea bulbs pop and vanish)
  cut(S('a10') - .15, t => {
    const c = camKF(t, [[S('a10') - .15, [1282, 700, 2.15]], [S('a11') - .1, [1286, 706, 2.3]]]);
    const bk = lin(t, S('a10') - .15, S('a10') + .3) * (1 - lin(t, W('a10', 'time') - .05, W('a10', 'time') + .45));
    return meadow(t, c, { bulbs: bk * 1.2 });
  });
  // a11: low and close: Sammy reaches a wingtip toward the shiniest coin (glint)
  cut(S('a11') - .1, t => {
    const c = camKF(t, [[S('a11') - .1, [1345, 770, 2.35]], [DONT, [1350, 772, 2.5]]]);
    const g = sfxAt('glint', S('a11'), frac('a11', .45));
    return meadow(t, c, { glint2: .3 + .7 * env(t, g - .05, g + .9, .1, .5) });
  });
  // a12: Benny leaps up, guarding: "DON'T TOUCH THEM! Your wings are sticky!"
  cut(DONT - .08, t => {
    const c = camKF(t, [[DONT - .08, [1320, 715, 1.85]], [FREEZE0, [1322, 712, 1.9]]]);
    return meadow(t, c, { shake: DONT + .05 });
  });
  // a13: record scratch. Everyone freezes (the kids, the ball in mid-air); only Sammy moves, pulling back, drooping
  cut(FREEZE0, t => {
    const c = [1500, 640, .88];
    return meadow(t, c);
  });
  // a14: Sammy, small and sad: "I just wanted to see. Never mind."
  cut(S('a14') - .15, t => {
    const c = camKF(t, [[S('a14') - .15, [1398, 730, 2.5]], [S('a15') - .2, [1400, 735, 2.62]]]);
    return meadow(t, c);
  });
  // a15: Sammy flutters away, low and slow; Benny keeps polishing
  cut(S('a15') - .2, t => {
    const c = camKF(t, [[S('a15') - .2, [1400, 680, 1.15]], [S('a16') - .1, [1520, 660, 1.1]]], Ease.sine);
    return meadow(t, c);
  });
  // a16: Hazel: "Benny, money's a go-between, remember? It's meant to go somewhere."
  const GOB = W('a16', 'go'), GO2 = W('a16', 'meant'), YOURS = W('a16', 'yours'), AROUND = W('a16', 'around');
  cut(S('a16') - .1, t => {
    const c = camKF(t, [[S('a16') - .1, [1000, 720, 1.55]], [YOURS - .25, [1010, 718, 1.62]]]);
    let s = meadow(t, c);
    const k = pop(t, GOB - .15, .45);
    if (k > 0) {
      // honey on one side, a seed cake on the other: the coin is the go-between, hopping across
      const u = lin(t, GO2, GO2 + 1.1), v = (t > GO2 + 1.1) ? ((t - GO2 - 1.1) % 1.6) / 1.6 : 0;
      const w = u < 1 ? u : v < .5 ? 1 - v * 2 : (v - .5) * 2;
      const cx = lerp(-190, 190, Ease.io(w)), cy = -10 - Math.sin(w * Math.PI) * 70;
      let inner = `<g transform="translate(-250 62)">${honeyJar(0, 0, 1.7)}</g><g transform="translate(250 34)">${ICON.seedcake(1.5)}</g>`;
      inner += `<path d="M-190 -4Q0 -110 190 -4" fill="none" stroke="${PAL.ochre}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
      inner += STYLE.coin(cx, cy, 32, { glow: .5 });
      inner += txt(0, 118, 'a go-between', { size: 44, font: 'Nunito', weight: 900, fill: BROWN, stroke: false, max: 560 });
      s += FX.parch(580, 225, 720, 310, inner, k, { _raw: true });
    }
    return s;
  });
  // a16 (cont.): "Yours isn't going anywhere. Except around and around your stump." (a coin's orbit round the stump)
  cut(YOURS - .25, t => {
    const c = camKF(t, [[YOURS - .25, [1240, 770, 1.28]], [S('a17') - .15, [1250, 775, 1.34]]]);
    let s = meadow(t, c);
    const k = lin(t, AROUND - .1, AROUND + .5);
    if (k > 0) {
      const [ox, oy] = scr(c, 1270, 870), rx = 250 * c[2], ry = 80 * c[2];
      const out = 1 - lin(t, En('a16') + .2, En('a16') + .5);
      s += `<g opacity="${f2(out)}"><ellipse cx="${f1(ox)}" cy="${f1(oy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${PAL.milk}" stroke-width="6" stroke-dasharray="6 16" stroke-linecap="round" opacity="${f2(.9 * k)}"/>`;
      const a = (t - AROUND) * 3.2;
      s += STYLE.coin(ox + Math.cos(a) * rx, oy + Math.sin(a) * ry, 20, { glow: .6 }) + `</g>`;
    }
    return s;
  });
  // a17: Benny: "I'm not obsessed. I'm... diligent." (a dainty little polish)
  cut(S('a17') - .15, t => {
    const c = camKF(t, [[S('a17') - .15, [1285, 695, 2.25]], [S('a18') - .15, [1288, 700, 2.35]]]);
    let s = meadow(t, c);
    const p2 = sfxAt('e3_polish', S('a17'), En('a17') + .2), tw = env(t, p2 - .05, p2 + .5, .08, .3);
    if (tw > 0) { const [x, y] = scr(c, SEAT[0] + 38 * .9, SEAT[1] + (-150 + 34) * .9); s += FX.star(x - 10, y - 14, 16 * tw, tw); }
    return s;
  });
  // a18: low on the moat: a beetle paddles by on a leaf
  cut(S('a18') - .15, t => {
    const c = camKF(t, [[S('a18') - .15, [1080, 985, 3.0]], [S('a19') - .1, [1200, 985, 3.0]]], Ease.sine);
    return meadow(t, c);
  });
  // a19: Hazel: "Benny. Did you dig a moat around your stump?"
  cut(S('a19') - .1, t => {
    const c = camKF(t, [[S('a19') - .1, [1080, 730, 1.25]], [S('a20') - .15, [1090, 728, 1.3]]]);
    return meadow(t, c);
  });
  // a20: Benny: "It's a vault. A vault needs a moat. INTRUDER!" (up on his feet, pointing; the alarm; the beetle jumps)
  cut(S('a20') - .15, t => {
    const c = camKF(t, [[S('a20') - .15, [1275, 740, 1.85]], [INTR - .2, [1270, 745, 1.9]], [INTR + .3, [1240, 760, 1.62]]], Ease.sine);
    return meadow(t, c, { shake: INTR });
  });
  // a21: Hazel, to camera, deadpan: "This is fine. Everything is fine."
  cut(S('a21') - .15, t => {
    const c = camKF(t, [[S('a21') - .15, [892, 800, 2.35]], [S('a22') - .2, [892, 796, 2.5]]]);
    return meadow(t, c);
  });
  // a22: Grandpa shuffles up; looks at Benny, at the coins, at the empty rim where Sammy was
  cut(S('a22') - .2, t => {
    const c = camKF(t, [[S('a22') - .2, [1520, 650, .92]], [S('a23') - .15, [1540, 660, .98]]]);
    return meadow(t, c);
  });
  // a23: "Benny, son... whose coins are those?"
  cut(S('a23') - .15, t => {
    const c = camKF(t, [[S('a23') - .15, [1520, 715, 1.38]], [S('a24') - .15, [1500, 712, 1.45]]]);
    return meadow(t, c);
  });
  // a24: Benny: "God's! Entrusted to me. That's why I have to guard them every second!"
  const GODS = W('a24', 'gods');
  cut(S('a24') - .15, t => {
    const c = camKF(t, [[S('a24') - .15, [1290, 700, 2.0]], [GUARD - .2, [1290, 700, 2.05]], [GUARD + .4, [1290, 690, 1.9]]], Ease.sine);
    let s = meadow(t, c);
    const k = pop(t, GODS - .1, .45), out = 1 - lin(t, GUARD - .3, GUARD);
    if (k > 0 && out > 0) { const [x, y] = scr(c, 1140, 700); s += `<g opacity="${f2(out)}">${godTag(x, y, 1.45 * popScale(k), -8 + Math.sin(t * 3) * 4, { string: false })}</g>`; }
    return s;
  });
  // a25: "Mm-hmm. And tell me: are you looking after the coins... or are the coins looking after you?"
  const ORW = W('a25', 'or');
  cut(S('a25') - .2, t => {
    const c = camKF(t, [[S('a25') - .2, [1530, 705, 1.28]], [En('a25'), [1440, 712, 1.5]]], Ease.sine);
    return meadow(t, c, { tint: env(t, ORW, En('a25') + .6, .6, .4) });
  });
  // a26–a27: "What's the difference?" ... a huge yawn; he nods off, and the dream creeps back in
  cut(S('a26') - .2, t => {
    const c = camKF(t, [[S('a26') - .2, [1285, 705, 2.0]], [YAWN, [1285, 700, 2.05]], [S('a28'), [1282, 690, 2.4]]], Ease.sine);
    let s = meadow(t, c);
    const d = prog(t, DIN - .2, S('a28') - .05, Ease.sine);
    if (d > 0) {
      const pu = .55 + .45 * Math.sin((t - DIN) * 5);
      s += `<rect width="1920" height="1080" fill="#3a2350" opacity="${f2(.42 * d * pu)}"/>` + FX.vignette(f2(.9 * d));
      // the crows' shadows on the edges of the frame
      s += `<g opacity="${f2(.5 * d)}">` + CH.coinCrow({ x: 180, y: 1180, s: 1.6, t, variant: 'fussy', pose: 'loom', glow: 0, shadow: false }) + CH.coinCrow({ x: 1760, y: 1180, s: 1.6, f: -1, t, variant: 'head', pose: 'loom', shadow: false }) + `</g>`;
    }
    return s;
  });
  // a28: the dream again, and closer: "COUNT THEM AGAIN!"
  cut(S('a28') - .1, t => {
    const c = camKF(t, [[S('a28') - .1, [960, 520, 1.12]], [S('a29'), [960, 470, 1.4]]], Ease.sine);
    return dream(t, c, { r: -4 }) + FX.vignette(.6);
  });
  // a29–a31: JOLT! Awake on the stump: "AAH! Grandpa! I just had the worst dream!" ... "Were they, now?"
  cut(S('a29') - .05, t => {
    const c = camKF(t, [[S('a29') - .05, [1520, 700, 1.22]], [S('a32') - .2, [1505, 705, 1.28]]]);
    return meadow(t, c, { shake: JOLT });
  });
  // a32–a33: "Are coins BAD? Should I throw them in the creek?!" "NO!"
  cut(S('a32') - .2, t => {
    const c = camKF(t, [[S('a32') - .2, [1330, 680, 1.02]], [S('a34') - .2, [1320, 685, 1.06]]]);
    return meadow(t, c);
  });
  // a34: Grandpa chuckles: "Easy, now. Nobody's throwing anything in any creek."
  const SAMW = W('a34', 'sammy');
  cut(S('a34') - .2, t => {
    const c = camKF(t, [[S('a34') - .2, [1850, 725, 1.85]], [SAMW - .6, [1840, 725, 1.92]]]);
    return meadow(t, c);
  });
  // a34–a36: "Sammy? Would you host the Seed Lab today?" up the trunk to the low branch: "ME?! I'm the HOST?!"... ZOOM
  cut(SAMW - .6, t => {
    const c = camKF(t, [[SAMW - .6, [1520, 690, 1.18]], [SAMW + .2, [1520, 690, 1.18]], [SAMW + 2.4, [1500, 560, 1.3]], [LEAVES + .5, [1505, 555, 1.34]], [ZOOM, [1495, 570, 1.3]], [S('s00'), [1420, 640, 1.2]]], Ease.sine);
    return meadow(t, c);
  });
})();
