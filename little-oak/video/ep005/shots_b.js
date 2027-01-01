// EP005 shot list, part B: COLD OPEN (c00–c09), TITLE STING (t00–t01), ACT ONE: Six Coins of Plans (a00–a30).
// Dusk under the weeping willow at Willow Creek: two small paws bury two coins and mark them with a pinecone; the
// pinecone wobbles; "Why would anyone BURY their money?"; the picture rewinds to the morning. The title swoop (Sammy
// carries Hazel's pencil) and the card gag (Hazel crams the title onto one clipboard; the W falls off). Then the Old
// Oak that morning: tired Hazel's three-column plan (6 coins of plans, 2 coins of coins), the panic spiral and the
// paper bag, Grandpa on his root bench, and the very... slow... start for the Trading Post.
// Art style 2 only (shots_a.js shows the fallback card in style 1).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e5) return;

  const E5 = SETS.e5, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mixC = STYLE.mix, lune = STYLE.lune;
  const SH = '#3a2117', DEEP = PAL.barkDk, BROWN = '#5a3420';
  const split = GEO.split;

  // ───────── plates only this part needs: the willow by day (the rewind lands on it) ─────────
  definePlate('b_willow_day_back', E5.BOX.willow, () => E5.willowBack({ time: 'day' }), .8);
  definePlate('b_willow_day_mid', E5.BOX.willow, () => E5.willowMid({ time: 'day' }), .9);

  // ───────── small helpers ─────────
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  const scr = (c, wx, wy, d = 1) => [(wx - (c[0] * d + 960 * (1 - d))) * c[2] + 960, (wy - (c[1] * d + 540 * (1 - d))) * c[2] + 540];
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
  const ellD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  const ring = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
  const Gt = (x, y, s, rot, inner) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}">${inner}</g>`;
  const coin = (x, y, r, o) => STYLE.coin(x, y, r, o || {});

  // a printed paper pill: flat shadow, teal frame band, cream face, ochre rule; text fitted to o.max
  function pill(x, y, text, size, o = {}) {
    const fam = o.font || 'Fraunces', wt = o.weight || 900;
    const sz = o.max ? fitSize(text, o.max, size, fam, wt, 0, o.italic) : size;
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
  // a printed seal (teal ring, cream face, a ring of ochre seed dots) holding an icon
  function medal(x, y, r, inner, k = 1, o = {}) {
    if (k <= 0) return '';
    const face = o.bg ? mixC(o.bg, PAL.milk, .3) : PAL.milk, T = Math.max(5, r * .085), n = Math.round(r * .36);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">` + circ(6, 8, r, SH, 'opacity=".2"');
    g += circ(0, 0, r, o.ring || PAL.tealDk) + lune(0, 0, r, r, 315, 135, dk(o.ring || PAL.tealDk, .22)) + circ(0, 0, r - T, face) + lune(0, 0, r - T, r - T, 330, 150, dk(face, .05));
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; g += circ(Math.cos(a) * (r - T - 6.5), Math.sin(a) * (r - T - 6.5), Math.max(1.6, r * .028), PAL.ochre); }
    return g + inner + `</g>`;
  }

  // Hazel's pencil, big (origin: the graphite point; it points down-left along -x; rot turns it): ochre body with a
  // lit and a shade face, cut-wood cone, grey ferrule, rose eraser
  function pencil(x, y, s = 1, rot = 0) {
    let g = fl('M0 0L34 -10L34 10Z', PAL.woodLit) + fl('M0 0L34 2L34 10Z', PAL.wood) + fl('M0 0L12 -3.6L12 3.6Z', PAL.inkSoft);
    g += fl('M34 -10H214V10H34Z', PAL.ochre) + fl('M34 -10H214V-4H34Z', PAL.ochreLit) + fl('M34 4H214V10H34Z', PAL.ochreDk);
    g += fl('M214 -11H236V11H214Z', PAL.greyL) + fl('M214 3H236V11H214Z', PAL.grey) + fl('M220 -11H222V11H220ZM228 -11H230V11H228Z', PAL.greyD);
    g += fl(rr(236, -11, 24, 22, 6), PAL.rose) + fl('M236 3H254Q260 3 260 5V5Q260 11 254 11H236Z', dk(PAL.rose, .16));
    return Gt(x, y, s, rot, g);
  }

  // ───────── the three wants (one icon each, used the same way everywhere in the episode's part B) ─────────
  // fabric for the parade costume: a bolt of plum cloth with ochre dots, unrolling; a gift for Grandpa (the series'
  // gift icon); wildflower seeds: a paper packet with a flower printed on it and seeds spilling. All ~±50 px at s 1.
  function iconCostume(s = 1) {
    const C = PAL.plum, roll = 'M-44 -30H30V30H-44Z';
    let g = fl('M-30 24L40 24L52 44L-18 44Z', dk(C, .12)) + fl('M-30 24L40 24L44 32L-26 32Z', lit(C, .1));
    g += fl(roll, C) + STYLE.pat(roll, 'dots', 'l', .32) + fl('M-44 14H30V30H-44Z', dk(C, .14)) + fl('M-44 -30H30V-22H-44Z', lit(C, .14));
    g += `<ellipse cx="30" cy="0" rx="12" ry="30" fill="${dk(C, .22)}"/><ellipse cx="30" cy="0" rx="6" ry="15" fill="${PAL.woodDk}"/><ellipse cx="-44" cy="0" rx="12" ry="30" fill="${lit(C, .08)}"/>`;
    g += fl('M-10 -30V30', PAL.ochre) + `<path d="M-14 -30V30" stroke="${PAL.honeyLit}" stroke-width="5"/>`;
    return `<g transform="scale(${s})">${g}</g>`;
  }
  const iconGift = (s = 1) => ICON.gift(s * .9);
  function iconSeeds(s = 1) {
    const pk = 'M-30 -40H30L34 40H-34Z';
    let g = fl(pk, PAL.paper2) + split(pk, 'M14 -50H60V50H14Z', dk(PAL.paper2, .1)) + fl('M-30 -40H30L31 -26H-31Z', PAL.sage) + fl('M-30 -40H30L30.4 -34H-30.4Z', PAL.sageLit);
    g += `<path d="M0 22V-2" stroke="${PAL.mossDk}" stroke-width="3"/>` + GEO.leaf(-8, 10, .28, -50, PAL.moss) + GEO.flower(0, -6, 11, PAL.coral, { center: PAL.ochreDk });
    g += [[-16, 48], [-4, 52], [10, 50], [22, 46]].map(([sx, sy], i) => `<ellipse cx="${sx}" cy="${sy}" rx="4" ry="2.6" transform="rotate(${i * 30} ${sx} ${sy})" fill="${PAL.woodDk}"/>`).join('');
    return `<g transform="scale(${s})">${g}</g>`;
  }
  const WANTS = [['COSTUME', iconCostume, PAL.plumLit], ['GIFT', iconGift, PAL.tealLit], ['SEEDS', iconSeeds, PAL.sageLit]];
  // a row of n coins (screen space), popping in one after another from k 0..1
  function coinRow(x, y, n, k, r = 24, gap = 2.15) {
    let s = '';
    for (let i = 0; i < n; i++) { const q = popScale(clamp(k * n - i)); if (q > 0) s += Gt(x + (i - (n - 1) / 2) * r * gap, y, q, 0, coin(0, 0, r, { glow: .25 })); }
    return s;
  }

  /* ═════════════════════════════ COLD OPEN ═════════════════════════════ */
  // Dusk at the willow. Everything among the roots is a pure function of time, so every close-up agrees.
  const RT = E5.at.roots, DIG = RT.dig;                           // the hole at (960,842) in the roots set
  const DIG1 = S('c01') + .2, DIG2 = En('c01') - .2;                    // digging
  const GLINT = sfxAt('glint', S('c01'), frac('c01', .6));
  const PL1 = sfxAt('e5_plink', S('c03'), frac('c03', .1)), PL2 = sfxAt('e5_plink', PL1 + .05, PL1 + .45);
  const PUSH = sfxAt('e5_dig', S('c03'), frac('c03', .35)), PAT = sfxAt('e5_pat', S('c03'), frac('c03', .6));
  const PINE = sfxAt('e5_pinecone', S('c04'), frac('c04', .4));
  const SCUR = sfxAt('e5_scurry', S('c06'), frac('c06', .04)), GUST = sfxAt('e5_rustle', S('c06'), frac('c06', .3));
  const WOB = sfxAt('e5_wobble', S('c07'), frac('c07', .15));
  const RWD = sfxAt('e5_rewind', S('c09'), S('c09') + .1);
  // the state of the hole, the coins and the pinecone at time t
  function digState(t) {
    const st = { hole: lin(t, DIG1, DIG2), fill: 0, flat: 0, coins: [], clods: t > DIG1 && t < DIG2 ? t : false };
    const drop = i => lin(t, (i ? PL2 : PL1) - .3, i ? PL2 : PL1);
    if (t > PL1 - .32) st.coins = [{ p: drop(0) }, { p: drop(1) }];
    st.fill = prog(t, PUSH - .25, PUSH + .55, Ease.io);
    st.flat = prog(t, PAT - .05, PAT + 1.0, Ease.sine);
    return st;
  }
  // the paws: dig, hold the coins up (with small glances), release, push the soil back, pat, place the pinecone, rest,
  // scurry away. Returns SVG (roots-set world), drawn over the hole.
  const C02 = S('c02'), C02E = En('c02');
  function paws(t) {
    if (t < S('c01') - .5) return '';
    const P0 = RT.paws;
    let act = 'idle', p = 0, dx = 0, dy = 0, rot = 0, tt = t, coins = 0;
    if (t < DIG2 + .15) act = 'dig';
    else if (t < PL1 - .3) {
      // holding the two coins up over the hole: quick glances left and right on "see" and "know", then the slow lowering
      act = 'hold'; coins = 2;
      const g1 = W('c02', 'see'), g2 = W('c02', 'now');
      rot = -7 * env(t, g1 - .15, g1 + .75, .18, .3) + 7 * env(t, g2 - .15, g2 + .8, .18, .3);
      dy = -26 * env(t, C02, W('c02', 'just') - .2, .5, .6) + 120 * prog(t, W('c02', 'just') - .1, PL1 - .35, Ease.sine);
      dy += Math.sin(t * 3.1) * 3;
      if (t < C02 - .1) dy += lerp(150, 0, prog(t, DIG2 + .15, C02 - .1, Ease.out));
    } else if (t < PUSH - .3) {
      // letting go: the coins drop (one, then the other) and the empty paws lift a little after them
      act = 'hold'; coins = 0; dy = 120 - 20 * prog(t, PL1 - .3, PL2, Ease.out);
    } else if (t < PAT - .2) { act = 'push'; p = prog(t, PUSH - .3, PUSH + .5, Ease.io); }
    else if (t < PINE - 1.05) { act = 'pat'; tt = t - PAT + Math.PI / 7 * 10; }
    else if (t < PINE + .1) { act = 'place'; p = prog(t, PINE - 1.05, PINE, Ease.io); }
    else if (t < SCUR - .08) {
      // turn it a little, one pat, then the paws rest either side of it (breathing), a last tender touch on "you"
      act = 'place'; p = 1;
      dy = -30 * prog(t, PINE + .9, PINE + 1.4, Ease.sine) + Math.sin(t * 2.2) * 3;
      const tap = env(t, PINE + 1.5, PINE + 1.95, .12, .22) + env(t, W('c05', 'you') - .2, W('c05', 'you') + .45, .15, .25) * .8;
      dy += 34 * tap;
      dx = 0;
    } else { act = 'scurry'; p = lin(t, SCUR - .08, SCUR + .5); if (p >= 1) return ''; }
    const body = CH.hazelPaws({ x: P0[0] + dx, y: P0[1] + dy, t: tt, act, p, coins });
    return rot ? `<g transform="rotate(${f2(rot)} ${P0[0]} ${P0[1] - 700})">${body}</g>` : body;
  }
  // the two coins falling from the paws into the hole (screen drawing in roots world)
  function fallingCoins(t) {
    let s = '';
    [PL1, PL2].forEach((T, i) => {
      const u = lin(t, T - .3, T);
      if (u <= 0 || u >= 1) return;
      const x0 = DIG[0] - 18 + i * 36, y0 = DIG[1] + 120 - 262, x1 = DIG[0] - 30 + i * 58, y1 = DIG[1] + 6 - i * 2;
      s += coin(lerp(x0, x1, u), lerp(y0, y1, u * u), 18 + 2 * (1 - u), { spin: t * 9 + i, glow: .35 });
    });
    return s;
  }
  // the pinecone (roots world): carried down between the paws, set on the mound, turned, then resting; c07 wobble
  function pinecone(t) {
    if (t < PINE - 1.05) return '';
    const p = prog(t, PINE - 1.05, PINE, Ease.io);
    const rest = DIG[1] - 8 - 14 * (1 - .85);
    const y = p < 1 ? DIG[1] - 60 - (1 - p) * 120 + 44 : rest;
    const turn = 9 * prog(t, PINE + .35, PINE + .95, Ease.io);
    const wob = env(t, WOB - .15, WOB + 1.45, .1, .6);
    const gust = t > S('c06') && t < S('c07') ? env(t, GUST - .3, GUST + 1.6, .4, .8) : 0;
    const rot = turn + Math.sin((t - WOB) * 13) * 11 * wob * (1 - clamp((t - WOB) / 1.6)) + Math.sin(t * 9) * 2.5 * gust;
    const lift = wob > 0 ? Math.max(0, Math.sin((t - WOB) * 13)) * 5 * wob : 0;
    return PROP.pinecone({ x: DIG[0], y: (p < 1 ? Math.min(y, rest) : rest) - lift, s: 1.4, rot, t });
  }
  // the two coins waiting on a broad willow leaf beside the hole while the paws dig (the glint)
  function waitingCoins(t) {
    if (t > DIG2 + .2) return '';
    const x = 1190, y = 906;
    let s = GEO.leaf(x - 10, y + 6, 1.5, -12, mixC(PAL.moss, PAL.sage, .5));
    s += coin(x - 24, y - 4, 17, { spin: .3 }) + coin(x + 14, y - 8, 17, { spin: .5 });
    const g = env(t, GLINT - .08, GLINT + .7, .08, .45);
    if (g > 0) s += FX.star(x + 18, y - 22, 16 * g, g) + `<circle cx="${x + 10}" cy="${y - 14}" r="${f1(60 * g)}" fill="url(#stGlow)" opacity="${f2(g * .8)}"/>`;
    return s;
  }
  // the roots close-up: camera c over the roots set (back d 1, front d 1.25); o.wind for the strands' sway
  function roots(t, c, o = {}) {
    const st = digState(t);
    let inner = P('e5_roots');
    inner += waitingCoins(t) + E5.digLive(t, { hole: st.hole, fill: st.fill, flat: st.flat, coins: st.coins.map(q => ({ p: q.p >= 1 ? 1 : 0 })), clods: st.clods }) + pinecone(t) + paws(t) + fallingCoins(t);
    const lv = leaves(t, o.wind || 1);
    return world(c, [[1, inner + lv], [1.25, P('e5_roots_front')]]);
  }
  // a few willow leaves drifting down through the close-up (roots world)
  function leaves(t, wind = 1) {
    let s = '';
    const n = Math.round(5 * wind);
    for (let i = 0; i < n; i++) { const ph = (t * (.06 + hash(i + 3) * .05) * wind + hash(i * 5)) % 1, x = 300 + hash(i * 9) * 1400 + Math.sin(t * .9 + i) * 60 + ph * 160 * wind, y = lerp(200, 1100, ph), rot = t * 80 * (i % 2 ? 1 : -1) + i * 40; s += `<g opacity="${f2(Math.sin(ph * Math.PI) * .9)}">${Gt(x, y, 1.6, rot, fl('M-9 0Q0 -4 9 0Q0 4 -9 0Z', i % 2 ? mixC(PAL.sage, PAL.ochreLit, .3) : mixC(PAL.moss, PAL.sage, .45)))}</g>`; }
    return s;
  }
  // the willow at dusk (back d .4, mid d 1, live, front d 1.2); o.day 0..1 crossfades to the day plates; o.wind; o.pine
  // draws the pinecone on its mound at the dig spot; o.sun [x,y] a climbing sun (the rewind) behind the tree
  function willow(t, c, o = {}) {
    const wind = o.wind || 1, day = o.day || 0;
    let back = P('e5_willow_back');
    if (day > 0) back += `<g opacity="${f2(day)}">${P('b_willow_day_back')}</g>`;
    if (o.sun) back += `<circle cx="${f1(o.sun[0])}" cy="${f1(o.sun[1])}" r="${f1(o.sun[2] * 5)}" fill="url(#stGlow)" opacity=".8"/>` + GEO.sun(o.sun[0], o.sun[1], o.sun[2], { col: o.sun[3] || '#f7d38c' });
    let mid = P('e5_willow_mid');
    if (day > 0) mid += `<g opacity="${f2(day)}">${P('b_willow_day_mid')}</g>`;
    const W0 = E5.at.willow.dig;
    if (o.pine) {
      const pr = o.pineRot || 0;
      mid += `<ellipse cx="${W0[0]}" cy="${W0[1] + 3}" rx="34" ry="8" fill="${dk(mixC(PAL.wood, PAL.paper3, .45), .1)}"/>` + PROP.pinecone({ x: W0[0], y: W0[1] - 3, s: .5, rot: pr, t });
    }
    mid += E5.willowLive(t, { time: day > .5 ? 'day' : 'dusk', wind, fireflies: .7 * (1 - day) }) + (o.inner || '');
    return world(c, [[.4, back], [1, mid], [1.2, P('e5_willow_front')]]);
  }

  // c00: dusk. The great weeping willow by Willow Creek, its strands trailing in the water; a slow, low push to the roots
  trans(S('c00'), 'dip', 1.6, { col: '#1e1418' });
  cut(S('c00'), t => {
    const c = kf(t, [[S('c00'), [960, 560, 1.0]], [En('c00') + .2, [875, 770, 1.62]]], Ease.sine);
    const gust = 1 + .5 * env(t, S('c00') + 2.1, S('c00') + 4.6, .6, 1.2);
    // at the very end a few clods of soil flick up at the foot of the tree (someone is there)
    let clods = '';
    const W0 = E5.at.willow.dig, k = lin(t, S('c00') + 5.6, En('c00'));
    if (k > 0) for (let i = 0; i < 6; i++) { const ph = ((t - S('c00') - 5.6) * 1.5 + i / 6) % 1, sd = i % 2 ? 1 : -1; if ((t - S('c00') - 5.6) * 1.5 < i / 6) continue; clods += circ(W0[0] + sd * (8 + ph * 70), W0[1] - 4 - Math.sin(ph * Math.PI) * (44 + hash(i) * 30), 4.5 + hash(i * 3) * 3,mixC(PAL.wood, PAL.paper3, .3), `opacity="${f2(1 - ph * .5)}"`); }
    return willow(t, c, { wind: gust, inner: clods });
  });
  // c01: low among the roots: two small, careful paws digging; soil flies; something glints
  cut(S('c01'), t => {
    const c = kf(t, [[S('c01'), [990, 770, 1.42]], [En('c01'), [1010, 760, 1.5]]], Ease.sine);
    return roots(t, c);
  });
  // c02: "Nobody can see. Nobody can know. Just to be safe..." The paws hold the two coins up over the hole
  cut(En('c01'), t => {
    const c = kf(t, [[En('c01'), [960, 640, 1.12]], [W('c02', 'just'), [960, 660, 1.24]], [C02E + .3, [960, 690, 1.34]]], Ease.sine);
    return roots(t, c);
  });
  // c03: plink, plink. The soil pushed back, patted flat
  cut(C02E + .15, t => {
    const c = kf(t, [[C02E + .15, [960, 770, 1.62]], [En('c03'), [960, 790, 1.72]]], Ease.sine);
    return roots(t, c);
  });
  // c04–c05 (+ the scurry): the pinecone set on top, just so. "There. Now nothing can happen to you."
  const C06B = SCUR + .95;
  cut(S('c04'), t => {
    const c = kf(t, [[S('c04'), [960, 740, 1.55]], [PINE + .3, [960, 760, 1.6]], [En('c05'), [960, 770, 1.86]], [C06B, [960, 760, 1.8]]], Ease.sine);
    return roots(t, c, { wind: t > SCUR ? 1.6 : 1 });
  });
  // c06: the paws are gone. The willow sways; a breeze rustles. (The pinecone sits on its little mound.)
  const C07 = S('c07') - .3;
  cut(C06B, t => {
    const c = kf(t, [[C06B, [860, 700, 1.32]], [C07, [850, 716, 1.4]]], Ease.sine);
    const wind = 1 + 1.1 * env(t, GUST - .4, GUST + 2.6, .6, 1.2);
    return willow(t, c, { wind, pine: true, pineRot: Math.sin(t * 8) * 4 * env(t, GUST, GUST + 2, .3, .8) });
  });
  // c07: close on the pinecone: it wobbles... but stays. For now.
  cut(C07, t => {
    const c = kf(t, [[C07, [960, 760, 2.15]], [En('c07'), [960, 772, 2.45]]], Ease.sine);
    return roots(t, c, { wind: 1.4 });
  });
  // c08–c09: "Why would anyone BURY their money?" over the darkening willow; then the picture rewinds (the light
  // comes back, the sun climbs back up out of the creek) to the morning: EARLIER THAT DAY
  cut(S('c08'), t => {
    const rw = prog(t, RWD - .05, En('c09') - .45, Ease.io);
    const c = kf(t, [[S('c08'), [960, 600, 1.12]], [RWD, [960, 590, 1.06]], [En('c09'), [960, 540, 1.0]]], Ease.sine);
    // the sun: from the dusk sun low on the right, climbing up and over to the morning sun upper left (behind the crown)
    const SD = E5.TOD.dusk.sun, SU = E5.TOD.day.sun;
    const su = rw > 0 && rw < 1 ? [lerp(SD[0], SU[0], rw), lerp(SD[1], SU[1], rw) - Math.sin(rw * Math.PI) * 260, lerp(SD[2], SU[2], rw), rw < .5 ? '#f7d38c' : PAL.honeyLit] : null;
    // the strands swing backwards in the rewind (wind reversed and quick)
    let s = willow(rw > 0 && rw < 1 ? S('c08') + 10 - (t - RWD) * 6 : t, c, { day: prog(rw, .25, .85, Ease.sine), sun: su, wind: rw > 0 && rw < 1 ? 1.8 : 1, pine: rw < .5 });
    // the dark of evening (lifting as it rewinds)
    const dark = .15 * prog(t, S('c08'), S('c08') + 1.4, Ease.sine) * (1 - prog(rw, 0, .45, Ease.sine));
    if (dark > 0) s += `<rect width="1920" height="1080" fill="#4a2a38" opacity="${f2(dark)}"/>`;
    // the question (it shrinks away as the picture rewinds)
    const q = prog(t, S('c08') + .5, S('c08') + 1.1, Ease.lin) * (1 - prog(t, RWD - .1, RWD + .3, Ease.in));
    if (q > 0) s += FX.headline(960, 330, ['Why would anyone', 'BURY their money?'], q, { size: 92, fills: ['#fff7e6', '#ffd84a'], rot: -2 });
    // the rewind: soft tape streaks sliding up the frame, and a small rewind mark in the corner
    const rk = env(t, RWD - .05, En('c09') - .35, .15, .35);
    if (rk > 0) {
      for (let i = 0; i < 5; i++) { const ph = ((t - RWD) * 1.6 + i / 5) % 1, y = 1080 - ph * 1180; s += `<rect x="0" y="${f1(y)}" width="1920" height="${f1(10 + (i % 3) * 8)}" fill="#fff4dc" opacity="${f2(rk * .1)}"/>`; }
      s += `<g opacity="${f2(rk)}" transform="translate(150 120)">${fl(rr(-74, -44, 148, 88, 44), DEEP, 'opacity=".7"')}${fl('M-6 -24L-42 0L-6 24Z', PAL.milk)}${fl('M34 -24L-2 0L34 24Z', PAL.milk)}</g>`;
    }
    const ed = prog(t, En('c09') - 1.75, En('c09') - 1.35, Ease.lin);
    if (ed > 0) s += pill(960, 880, 'EARLIER THAT DAY', 60, { k: ed, font: 'Fraunces', pad: 110 });
    return s;
  });

  /* ═════════════════════════════ TITLE STING ═════════════════════════════ */
  const TITLE_LETTERS = 'LITTLE OAK';
  const TITLE_ADV = { L: .62, I: .40, T: .64, E: .62, O: .80, A: .76, K: .74, ' ': .34 };
  const LYR = [[.6, 'Small seeds! (Small seeds!)'], [2.6, 'Faithful hands! (Faithful hands!)'], [4.6, 'God gives the growth...'], [6.6, '...in LITTLE OAK!']];
  trans(S('t00'), 'dip', .5, { col: '#fff4d6' });
  // t00: the swoop through Little Oak with the chant; Sammy flies it carrying Hazel's pencil, which he lets go of over
  // the logo (it tumbles down out of frame: Hazel catches it in the next shot)
  cut(S('t00'), t => {
    const lt = t - S('t00');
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
    const pu = clamp(lt / 7.3);
    const pipX = lerp(200, 4600, Ease.sine(pu)) + Math.sin(lt * 2) * 60, pipY = lerp(600, -560, Ease.in(pu)) + Math.sin(lt * 3) * 40;
    const REL = 8.2;
    if (lt < REL) inner += pencil(pipX + 70, pipY + 34, .62, 180 + Math.sin(lt * 3) * 4) + CH.sammy({ x: pipX, y: pipY, s: 1.1, t, pose: 'fly', wind: 1, mood: 'excited', talk: mouth('SAMMY', t) });
    else {
      const u = clamp((lt - REL) / 1.6);
      const sx0 = lerp(200, 4600, Ease.sine(clamp(REL / 7.3))) + Math.sin(REL * 2) * 60, sy0 = lerp(600, -560, 1) + Math.sin(REL * 3) * 40;
      inner += CH.sammy({ x: sx0 + u * 700, y: sy0 - 60 - Math.sin(u * Math.PI * .5) * 260, s: 1.1, t, pose: 'fly', wind: 1, mood: 'joy' });
      // the pencil tumbles end over end, down past the letters and out of the bottom of frame
      const v = lt - REL;
      inner += pencil(sx0 + 70 + v * 90, sy0 + 34 + v * v * 420, .62, 180 + v * 420);
    }
    let ui = '';
    LYR.forEach(([a, l], i) => { const b = i < 3 ? LYR[i + 1][0] : 10.4; const p = env(lt, a, b, .2, .2); if (p > 0) ui += `<g opacity="${f2(p)}">${lyric(960, 1000, l, 52)}</g>`; });
    return { svg: world(c, [[1, P('pano') + inner]]) + ui };
  });
  // t01: the episode card. Hazel's paw crams every letter of the title onto one clipboard (the pencil flies); the "W"
  // squeezed at the edge tips off and drops out of frame; Hazel pops up at the side and follows it down, sheepish
  const SCRIB = sfxAt('e5_scribble', S('t01'), S('t01') + .1), LFALL = sfxAt('e5_letterfall', S('t01'), S('t01') + 1.6);
  cut(S('t01'), t => {
    const lt = t - S('t01');
    const c = [4700, -660 + lt * 6, .8];
    let s = world(c, [[1, P('pano')]]);
    const BX = 900, BY = 560, BS = 2.05;
    const wp = lin(t, SCRIB + .05, LFALL - .12);          // how much is written
    const wf = prog(t, LFALL - .05, LFALL + .7, Ease.in);   // the W's fall
    const inn = prog(lt, 0, .35, Ease.back);
    s += `<g transform="translate(${BX} ${BY}) scale(${f2(inn)}) translate(${-BX} ${-BY})">${PROP.titleClip({ x: BX, y: BY, s: BS, p: wp, wFall: wf })}</g>`;
    s += `<g opacity="${f2(prog(lt, .15, .45))}">${pill(BX, 152, 'EPISODE 5', 40, { font: 'Nunito', pad: 70, frame: PAL.tealDk })}</g>`;
    // the writing paw and pencil: the point rides the writing line, with a fast scribble jiggle
    const line = Math.min(2, Math.floor(wp * 3)), fr = clamp(wp * 3 - line), ly = [-42, 28, 104][line] - 12;
    const away = prog(t, LFALL - .1, LFALL + .35, Ease.in);
    let px = BX + BS * (-190 + 380 * fr), py = BY + BS * ly;
    if (wp >= 1) { px = BX + BS * 190; py = BY + BS * 92; }
    px += Math.sin(t * 46) * 10 * (wp < 1 ? 1 : 0) + away * 600; py += Math.cos(t * 39) * 7 * (wp < 1 ? 1 : 0) + away * 200;
    if (lt > .2 && away < 1) {
      const ax = px + 250, ay = py + 60;
      s += `<path d="M${f1(ax)} ${f1(ay)}Q${f1(ax + 240)} ${f1(ay + 60)} 2080 ${f1(ay + 220)}L2080 ${f1(ay + 310)}Q${f1(ax + 230)} ${f1(ay + 120)} ${f1(ax)} ${f1(ay + 46)}Z" fill="#b95f37"/>`;
      s += pencil(px, py, 1.15, 200);
      s += circ(ax, ay + 20, 34, '#c96c3f') + lune(ax, ay + 20, 34, 34, 330, 140, '#a65534') + lune(ax, ay + 20, 30, 30, 170, 260, '#db8857');
    }
    // the W falls past the board edge; Hazel pops up at the right and looks down after it
    const up = prog(t, LFALL + .35, LFALL + .8, Ease.back);
    if (up > 0) {
      const hx = 1470, hy = lerp(1500, 1175, up);
      const lk = t < LFALL + 1.1 ? [-.9, .8] : [-.2, .1];
      s += A('hazel', t, { x: hx, y: hy, s: 1.7, f: -1, pose: 'hug', mood: t < LFALL + 1.1 ? 'gasp' : 'bright', look: lk, talk: 0, tired: 0 });
    }
    return { svg: s };
  });

  /* ═════════════════════════════ ACT ONE: SIX COINS OF PLANS ═════════════════════════════ */
  // The Old Oak that morning. Places (oak_tree world): Grandpa on his root bench (eyes shut: everyone thinks he is
  // dozing; he has been listening all along), Hazel on the meadow right of the trunk with her clipboard, Sammy and
  // Benny beside her on the right, facing her. The perch branch tip (1520,556).
  const GB = [820, 822, .8], HZ0 = [1380, 936], SM0 = [1625, 936], BN0 = [1850, 940, .86], PERCH = [1520, 556];
  const HZG = 1005;                                                      // where Hazel stands by Grandpa (a29–a30)
  const A00 = S('a00'), HOPOFF = A00 + .7, LAND = frac('a00', .55), BEN0 = A00 + .3, BEN_IN = frac('a00', .86);
  const TAP = sfxAt('tap_pencil', S('a01'), frac('a01', .45));
  const TING = sfxAt('ting', S('a06'), frac('a06', .12));
  const GL18 = sfxAt('glint', S('a18'), frac('a18', .12));
  const SHUD = sfxAt('e5_shudder', S('a21'), frac('a21', .1));
  const BP1 = sfxAt('pop', S('a23') + .6, frac('a23', .46)), BP2 = sfxAt('pop', BP1 + .1, BP1 + .6), BP3 = sfxAt('pop', BP2 + .1, BP2 + .4);
  const BAG = sfxAt('e5_bag', S('a26'), frac('a26', .05)), BREATH = sfxAt('e5_breath', S('a27'), frac('a27', .6));
  const CR1 = sfxAt('e5_creak', S('a30'), frac('a30', .05)), CR2 = sfxAt('e5_creak', CR1 + .1, CR1 + 1.6), STEPS = sfxAt('e5_steps', S('a30'), frac('a30', .62));
  const FREEZE = S('a25') + .15;                                          // a25: Hazel freezes, eyes wide
  const WALK0 = S('a29') + .2, WALK1 = S('a29') + 2.3;                    // Hazel goes to Grandpa
  const TOUCH = W('a29', 'feeling') - .6, UNTOUCH = W('a29', "let's") - .2;
  const bagK = t => { const u = (t - BAG) / 1.9; return u < 0 ? 0 : u < 2 ? .5 - .5 * Math.cos(u * Math.PI * 2) : 0; };

  // the column words: [column named, the want named, "two coins"]
  const COLT = [[W('a03', 'column'), W('a03', 'fabric'), W('a03', '2')], [W('a04', 'column'), W('a04', 'gift'), W('a04', 'two')], [W('a05', 'column'), W('a05', 'wildflower'), W('a05', '2')]];

  // ───────── Grandpa Moss ─────────
  function grandpa(t) {
    const [x, y, s] = GB;
    const q = { x, y, s, f: 1, pose: 'idle', closed: true, smile: .35, headDy: 16, bow: .12, look: [.6, .2] };
    if (t >= S('a11') - .5) {
      // one eye... both eyes open (he was listening), then the chuckle
      Object.assign(q, { closed: false, lid: .5, headDy: 16 - 16 * prog(t, S('a11') - .5, S('a11') + .2, Ease.out), bow: .12 * (1 - prog(t, S('a11') - .5, S('a11') + .2)), smile: .8 });
      const ch = env(t, S('a11') - .05, En('a11') + .25, .1, .2);
      if (ch > 0) { q.happy = true; q.smile = 1; q.headDy += -3 * Math.abs(Math.sin((t - S('a11')) * 11.8)) * ch; q.sy = 1 + .015 * Math.abs(Math.sin((t - S('a11')) * 11.8)) * ch; }
    }
    if (t >= En('a11') + .25) Object.assign(q, { happy: false, lid: .22, smile: .7, headDy: 0, bow: 0, look: [.9, .1] });
    if (t >= S('a13')) { q.smile = .55; q.look = [.9, .25]; }
    if (t >= S('a24') && t < S('a28')) { q.smile = .15; q.browLift = .7; }
    if (t >= S('a28') && t < S('a29')) { q.smile = .85; q.look = [1, .1]; }
    if (t >= S('a29') && t < S('a30')) {
      // he lifts his head over her and lays a foreleg on her shoulder
      const up = prog(t, S('a29') + .6, WALK1, Ease.io), r = prog(t, TOUCH, TOUCH + .7, Ease.io) * (1 - prog(t, UNTOUCH, UNTOUCH + .6, Ease.io));
      Object.assign(q, { headDy: -62 * up, headRot: 16 * up, look: [.3, .9 * up], smile: .6 + .3 * prog(t, W('a29', 'tilly') - .4, W('a29', 'tilly')), browLift: .3 * up });
      if (r > 0) { q.pose = 'touch'; q.reach = .22 * r; }
    }
    if (t >= S('a30')) {
      // rising from his bench... very... slowly: the neck first (creak), then the shell (creak), then one step
      const n1 = prog(t, CR1 - .1, CR1 + 1.1, Ease.io), n2 = prog(t, CR2 - .1, CR2 + 1.3, Ease.io);
      Object.assign(q, { headDy: -62 + 30 * prog(t, S('a30'), CR1 - .2, Ease.io) - 52 * n1, headRot: 16 * (1 - n1) - 4 * n1, look: [.9, -.1], smile: .5, lid: .3 - .08 * n1, sy: .96 + .07 * n2, sx: 1.02 - .03 * n2, pant: n2 > 0 && n2 < 1 ? .5 : 0 });
      if (t > STEPS) { q.pose = 'walk'; q.walkPhase = (t - STEPS) * .9; q.x = x + (t - STEPS) * 14; }
    }
    return A('grandpa', t, q);
  }

  // ───────── Hazel ─────────
  // o.frozen: the time her rig is frozen at (a25); everything else from the beat times
  function hazel(t) {
    let x = HZ0[0], y = HZ0[1], f = 1, tt = t;
    const lkS = look(x, 1, SM0[0], -.1), lkB = look(x, 1, BN0[0], -.1);
    const q = { s: 1, pose: 'board', mood: 'tired', smudge: true, look: lkS };
    let hk = { sx: 1, sy: 1, dy: 0 };
    const H = (t0, h = 16) => { const k = hopK(t, t0, h); if (k.dy || k.sx !== 1) hk = k; };
    if (t < S('a01')) {
      // scribbling away, too tired to notice the others arrive; she looks up when Benny is there
      q.pose = 'write'; q.speed = .35; q.look = [.35, .7];
      if (t > BEN_IN - .3) { q.pose = 'board'; q.look = lkS; H(BEN_IN - .3, 10); }
    } else if (t < S('a03')) {
      q.look = lkS;
      if (t > TAP - .25 && t < TAP + .2) { q.pose = 'write'; q.speed = 1.2; q.look = [.35, .7]; }
      if (t > TAP + .2) { q.mood = 'bright'; q.twitch = .4; q.tired = .9; }
      const th = W('a02', 'three');
      if (t > th - .12) { H(th, 24); q.mood = 'bright'; q.twitch = .7; }
    } else if (t < S('a06')) {
      q.mood = 'happy'; q.tired = .9; q.lids = .25; q.look = t < S('a04') ? lkS : lkB;
      const g = W('a04', 'grandpa');
      if (t > g - .15 && t < g + .7) { q.look = [-1, -.1]; q.lids = .1; }    // a glance back at the "sleeping" Grandpa
      if (t > W('a05', 'around') - .3 && t < W('a05', '2') - .3) { q.look = [-.2, -1]; q.mood = 'wonder'; H(W('a05', 'around') - .2, 12); }
    } else if (t < S('a07')) { q.mood = 'happy'; q.tired = .9; q.look = lkB; }
    else if (t < S('a08')) { q.look = lkS; q.mood = t > W('a07', "grandpa's") - .2 ? 'worried' : 'tired'; }
    else if (t < S('a09')) { q.mood = 'bright'; q.tired = .9; q.lean = -5; H(S('a08'), 14); }
    else if (t < S('a10')) { q.mood = t > W('a09', 'library', 1) - .2 ? 'rueful' : 'worried'; q.tired = .9; }
    else if (t < S('a11')) { q.mood = 'rueful'; q.tired = .9; q.look = [.2, .7]; q.headDy = 5; }
    else if (t < S('a14') - .1) {
      // she turns round to Grandpa on his bench
      const tu = S('a11') + .2; H(tu, 14);
      if (t > tu) { f = -1; q.look = [.9, -.35]; q.mood = t < En('a11') + .4 ? 'gasp' : 'happy'; q.tired = .9; }
      else { q.mood = 'rueful'; q.look = [-.9, -.2]; }
      if (t > W('a12', "i'm") - .2) q.mood = 'worried';
      if (t > S('a13') - .1) {
        const sw = frac('a13', .55);
        if (t < sw) { q.pose = 'holdUp'; q.look = [.5, .1]; q.mood = 'worried'; H(S('a13') - .1, 6); }
        else { q.pose = 'board'; q.look = [.35, .7]; q.mood = 'worried'; H(sw, 6); }
      }
    } else if (t < S('a16')) {
      H(S('a14') - .1, 12); q.look = lkB; q.mood = 'tired';
      if (t >= S('a15')) {
        q.look = lkS;
        if (t < W('a15', 'good') - .1) { q.mood = 'gasp'; q.tired = .9; q.jump = 26 * Math.sin(Math.PI * clamp((t - S('a15') + .05) / .4)); }
        else { q.mood = t > W('a15', 'hard') - .5 ? 'sad' : 'worried'; q.tired = .9; q.lean = t > W('a15', 'hard') - .5 ? 6 : 0; }
      }
    } else if (t < S('a17') - .1) { q.mood = 'sad'; q.tired = .9; }
    else if (t < S('a19')) {
      q.pose = 'holdUp'; q.mood = 'rueful'; q.look = t < S('a18') ? lkS : [.55, .05]; H(S('a17') - .1, 6);
    } else if (t < S('a23')) {
      q.mood = 'rueful'; H(S('a19'), 4);
      q.look = t < S('a20') ? lkS : t < S('a21') ? lkB : t < S('a22') ? lkS : lkB;
    } else if (t < S('a26')) {
      // the spiral: the pencil faster and faster, higher and higher; then small and scared; then frozen
      const sp = lerp(1, 4, prog(t, S('a23'), W('a24', 'just'), Ease.in));
      q.pose = t < W('a24', 'just') - .1 ? 'write' : 'board'; q.speed = sp; q.look = [.35, .75]; q.mood = 'worried'; q.tired = .9;
      const pan = prog(t, W('a24', 'wrong') - .4, W('a24', 'wrong') + .2);
      if (pan > 0) { q.mood = 'panic'; q.bristle = pan; q.look = [.2, -.2]; }
      if (t > W('a24', 'just') - .1) { q.mood = 'scared'; q.look = [0, -.3]; q.lids = 0; }
      if (t > FREEZE - .1) { q.mood = 'panic'; q.bristle = 1; tt = FREEZE; q.look = [0, -.2]; H(FREEZE - .1, 5); }
    } else if (t < S('a27')) { q.pose = 'bag'; q.bag = bagK(t); q.mood = 'worried'; q.tired = .9; q.look = [.2, 0]; q.bristle = 1 - prog(t, BAG, BAG + 3.6); }
    else if (t < S('a28')) {
      q.mood = 'worried'; q.tired = .9; q.look = [.1, .2];
      const br = env(t, BREATH - .2, BREATH + 1.4, .6, .8);
      if (t > W('a27', 'deep') - .1) { q.lids = .15 + .85 * br; q.mood = 'tired'; }
      hk = { sx: 1 - .02 * br, sy: 1 + .045 * br, dy: 0 };
    } else if (t < S('a29')) {
      q.mood = 'happy'; q.tired = .9; q.look = lkS;
      const b = W('a28', 'breather'); if (t > b) { H(b + .1, 8); q.mood = 'joy'; }
    } else if (t < S('a30')) {
      // over to Grandpa: turn, walk, stop under his chin and look up at him
      const u = prog(t, WALK0, WALK1, Ease.lin);
      f = t > WALK0 - .15 ? -1 : 1; x = lerp(HZ0[0], HZG, Ease.io(u)); H(WALK0 - .15, 8);
      if (u > 0 && u < 1) { q.pose = 'walk'; q.walkPhase = (t - WALK0) * 7; }
      q.look = u < 1 ? [.6, 0] : [-.35, -1]; q.mood = 'worried'; q.tired = .9; q.lean = u >= 1 ? -4 : 0;
      if (t > W('a29', 'runs') - .2) q.mood = 'wonder';
      if (t > W('a29', 'tilly') - .1) { q.mood = 'joy'; H(W('a29', 'tilly') + .2, 14); }
    } else {
      // waiting for Grandpa to get up (and waiting), then off down the lane
      x = HZG; f = 1; q.mood = 'happy'; q.tired = .9; q.look = [-1, -.6];
      const tu = S('a30') + .25; H(tu, 10); if (t < tu) f = -1;
      if (t > CR1 + 1.2 && t < STEPS) { q.mood = 'tired'; q.look = [-1, -.5]; H(CR2 + 1.3, 6); }
      if (t > STEPS - .2) { q.pose = 'walk'; q.walkPhase = (t - STEPS) * 7; x = HZG + Math.max(0, t - STEPS) * 170; q.look = [.6, 0]; q.mood = 'happy'; }
    }
    return A('hazel', tt, Object.assign(q, { x, y: y + hk.dy, f, sx: hk.sx, sy: hk.sy }));
  }

  // ───────── Sammy ─────────
  function sammy(t) {
    let x = SM0[0], y = SM0[1], f = -1;
    const lkH = [.9, -.15];
    const q = { s: 1, pose: 'stand', mood: 'happy', look: lkH };
    let hk = { sx: 1, sy: 1, dy: 0 };
    const H = (t0, h = 16) => { const k = hopK(t, t0, h); if (k.dy || k.sx !== 1) hk = k; };
    if (t < LAND) {
      // on the perch branch, then a hop off and a fluttering swoop down beside Hazel
      if (t < HOPOFF) { x = PERCH[0]; y = PERCH[1]; q.mood = 'excited'; q.look = [.5, .8]; H(HOPOFF - .05, 10); }
      else {
        const u = prog(t, HOPOFF, LAND, Ease.io);
        x = lerp(PERCH[0], SM0[0], u); y = lerp(PERCH[1], SM0[1], u) - Math.sin(u * Math.PI) * 90;
        q.pose = u > .8 ? 'hover' : 'fly'; q.wind = .8; q.mood = 'excited';
      }
    } else if (t < S('a07')) {
      H(LAND, 8);
      q.mood = t < S('a01') ? 'excited' : 'wonder'; q.tilt = 6;
      const g = W('a04', 'grandpa');
      if (t > g - .1 && t < En('a05')) { q.tilt = 14; q.mood = 'think'; }
      if (t > TING - .05 && t < S('a07')) { q.mood = 'excited'; H(TING, 10); }
    } else if (t < S('a08')) { q.pose = t < W('a07', 'you') ? 'think' : 'stand'; q.mood = t > W('a07', "grandpa's") - .2 ? 'worried' : 'think'; q.tilt = 16; }
    else if (t < S('a09')) { q.mood = 'think'; q.tilt = 10; }
    else if (t < S('a10')) { q.pose = 'present'; q.mood = 'happy'; }
    else if (t < S('a11')) { q.mood = 'happy'; }
    else if (t < S('a14')) { q.look = [1, -.35]; q.mood = 'wonder'; }
    else if (t < S('a15')) {
      q.mood = 'happy'; q.look = look(x, -1, BN0[0], -.1);
      const sc = W('a14', 'scarf'); if (t > sc - .1) { q.look = [.2, .9]; q.mood = 'joy'; hk = { sx: 1 + .04 * env(t, sc - .1, En('a14') + .3, .2, .3), sy: 1 + .05 * env(t, sc - .1, En('a14') + .3, .2, .3), dy: 0 }; }
    } else if (t < S('a16')) { q.mood = t < W('a15', 'good') ? 'worried' : 'sad'; q.gasp = t < W('a15', 'good') ? 1 : 0; }
    else if (t < S('a17')) { q.mood = 'wonder'; q.tilt = 10; }
    else if (t < S('a19')) { q.mood = 'sad'; q.look = [.7, .3]; }
    else if (t < S('a20')) { q.pose = 'raise'; q.mood = 'excited'; H(S('a19'), 18); }
    else if (t < S('a23')) {
      // he turns to Benny; at "Fox Bucks" every feather stands on end
      f = 1; H(S('a20') - .1, 8); q.look = [.9, -.1]; q.mood = 'wonder';
      const sh = env(t, SHUD - .05, SHUD + 1.25, .08, .35);
      if (t > SHUD - .1) { q.shudder = sh; q.mood = 'worried'; q.gasp = sh > .3 ? 1 : 0; }
      if (t > S('a22')) q.mood = 'happy';
    } else if (t < S('a27')) { H(S('a23'), 6); q.mood = 'worried'; q.look = [.9, -.1]; q.gasp = t > S('a25') && t < S('a26') ? 1 : 0; }
    else if (t < S('a28')) { q.mood = 'wonder'; }
    else if (t < S('a29')) {
      q.pose = 'present'; q.mood = 'happy';
      const b = W('a28', 'breather'), pf = env(t, b - .35, En('a28') + .5, .3, .4);
      hk = { sx: 1 + .06 * pf, sy: 1 + .09 * pf, dy: 0 };
      if (pf > .2) q.mood = 'joy';
    } else if (t < S('a30')) { q.look = [1, -.2]; q.mood = 'wonder'; }
    else {
      // ready to go long before Grandpa is: hop, hop... then off he flies
      f = 1; q.look = [-1, -.3]; q.mood = 'happy'; H(S('a30') + .2, 8);
      [CR1 + .9, CR2 + .6, CR2 + 1.5].forEach(h => H(h, 12));
      if (t > STEPS - .1) { const u = Math.max(0, t - STEPS + .1); x += u * 260; y -= Math.min(80, u * 160); q.pose = 'fly'; q.wind = 1; q.look = [.6, 0]; q.mood = 'excited'; }
    }
    return A('sammy', t, Object.assign(q, { x, y: y + hk.dy, f, sx: hk.sx, sy: hk.sy }));
  }

  // ───────── Benny ─────────
  function benny(t) {
    let x = BN0[0], f = -1;
    const lkH = look(x, -1, HZ0[0], -.1), lkS = [.8, -.1];
    const q = { s: BN0[2], pose: 'idle', mood: 'happy', look: lkH };
    let hk = { sx: 1, sy: 1, dy: 0 };
    const H = (t0, h = 14) => { const k = hopK(t, t0, h); if (k.dy || k.sx !== 1) hk = k; };
    if (t < BEN_IN) { const u = prog(t, BEN0, BEN_IN, Ease.out); x = lerp(2420, BN0[0], u); q.pose = u < 1 ? 'walk' : 'idle'; q.look = [.6, 0]; }
    else if (t < S('a07')) { q.mood = t > TING - .05 ? 'surprised' : 'happy'; if (t > TING - .05) H(TING, 8); }
    else if (t < S('a09')) { q.look = lkS; q.mood = t > W('a07', "grandpa's") - .2 ? 'skeptic' : 'happy'; }
    else if (t < S('a11')) { q.mood = t > S('a10') ? 'happy' : 'skeptic'; q.look = t < S('a10') ? lkS : lkH; }
    else if (t < S('a14') - .2) { q.look = [1, -.3]; q.mood = 'happy'; }
    else if (t < S('a15')) {
      q.mood = 'determined'; q.look = lkH;
      const sm = W('a14', 'sammy'); if (t > sm - .25) { q.pose = 'point'; q.look = lkS; q.mood = 'happy'; }
    } else if (t < S('a17')) { q.mood = t < W('a15', 'good') ? 'surprised' : 'worried'; if (t < S('a15') + .6) H(S('a15'), 8); }
    else if (t < S('a20')) { q.mood = 'worried'; q.look = t < S('a19') ? lkH : lkS; }
    else if (t < S('a21')) { q.pose = 'point'; q.mood = 'excited'; q.look = lkS; }
    else if (t < S('a22')) { q.mood = 'surprised'; q.look = lkS; }
    else if (t < S('a23')) { q.mood = 'skeptic'; q.look = [.2, .2]; if (t > W('a22', 'no') - .1) q.pose = 'shrug'; }
    else if (t < S('a27')) { q.mood = 'worried'; q.look = lkH; }
    else if (t < S('a29')) { q.mood = 'happy'; q.look = t < S('a28') ? lkH : lkS; }
    else if (t < S('a30')) { q.look = [1, -.3]; q.mood = 'happy'; }
    else {
      q.look = [1, -.4]; q.mood = t > CR2 ? 'skeptic' : 'happy';
      if (t > STEPS + .15) { f = 1; q.pose = 'walk'; x += (t - STEPS - .15) * 160; q.look = [.6, 0]; q.mood = 'happy'; H(STEPS + .15, 8); }
    }
    return A('benny', t, Object.assign(q, { x, y: BN0[1] + hk.dy, f, sx: hk.sx, sy: hk.sy }));
  }

  // Hazel's daydream in a05: wildflowers bloom all around the Old Oak (a dreamy halo tells us they are imagined)
  const BLOOM = [[330, 948], [470, 968], [612, 940], [700, 1000], [860, 964], [1010, 990], [1160, 958], [1250, 1010], [1520, 986], [1720, 1000], [1980, 960], [2120, 990], [560, 905], [1120, 900]];
  function daydream(t) {
    if (t < S('a05') || t > S('a06') + .05) return '';
    const a = W('a05', 'wildflower'), b = W('a05', 'oak') + .3;
    let s = '';
    BLOOM.forEach(([x, y], i) => {
      const t0 = lerp(a, b, i / (BLOOM.length - 1)), k = popScale(clamp((t - t0) / .4));
      if (k <= 0) return;
      const col = [PAL.coral, PAL.ochreLit, PAL.plumLit, PAL.milk, PAL.roseLit][i % 5], sw = Math.sin(t * 2 + i) * 4;
      s += `<circle cx="${x}" cy="${y - 40}" r="${f1(70 * k)}" fill="url(#stGlow)" opacity=".45"/>`;
      s += Gt(x, y, k, sw, `<path d="M0 0V-46" stroke="${PAL.mossDk}" stroke-width="4"/>` + GEO.leaf(-10, -18, .4, -50, PAL.moss) + GEO.leaf(10, -28, .36, 50, PAL.sage) + GEO.flower(0, -52, 13, col, { center: PAL.ochreDk }));
    });
    return s;
  }
  function oakW(t, c, inner) { return world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + inner]]); }
  // a29: his toes resting on her shoulder (the foreleg passes behind her head): Grandpa again, clipped to that patch
  function gpToes(t) {
    if (t < TOUCH + .3 || t > UNTOUCH + .3) return '';
    const [x, y, s] = GB, id = uid('bGT');
    return `<clipPath id="${id}"><rect x="${f1(x + 169 * s)}" y="${f1(y - 5 * s)}" width="${f1(93 * s)}" height="${f1(52 * s)}"/></clipPath><g clip-path="url(#${id})">${grandpa(t)}</g>`;
  }
  const cast = (t, extra = '') => grandpa(t) + daydream(t) + hazel(t) + gpToes(t) + sammy(t) + benny(t) + extra;

  // ───────── the plan card (screen space; 920 x 640 at k 1, x,y its top-left): three columns, each with its icon and
  // its two coins, written in as she reads them out ─────────
  function planCard(t, x, y, k = 1) {
    const w = 920, h = 640, cw = (w - 32) / 3, inn = popScale(prog(t, COLT[0][0] - .35, COLT[0][0] + .05, Ease.lin));
    if (inn <= 0) return '';
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k * inn)})">`;
    s += fl(rr(10, 14, w, h, 26), SH, 'opacity=".2"') + fl(rr(0, 0, w, h, 26), PAL.wood) + fl(rr(0, h - 14, w, 14, 7), PAL.woodDk) + fl(rr(16, 16, w - 32, h - 32, 14), PAL.milk) + `<path d="${rr(28, 28, w - 56, h - 56, 10)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    s += fl(rr(w / 2 - 70, -20, 140, 44, 10), PAL.greyL) + fl(rr(w / 2 - 70, 10, 140, 14, 6), PAL.grey);
    COLT.forEach(([a, b, c], i) => {
      const cx = 16 + cw * (i + .5), hk = prog(t, a - .1, a + .25, Ease.out), ik = clamp((t - b + .05) / .45), ck = clamp((t - c + .05) / .5);
      if (i > 0) s += fl(`M${f1(16 + cw * i - 1.5)} 64H${f1(16 + cw * i + 1.5)}V${h - 64}H${f1(16 + cw * i - 1.5)}Z`, PAL.greyL);
      // the column being read gets a soft honey wash
      const on = t > a - .1 && (i === 2 || t < COLT[i + 1][0] - .1) ? env(t, a - .1, (i < 2 ? COLT[i + 1][0] : c + 1.6) - .1, .2, .25) : 0;
      if (on > 0) s += fl(rr(cx - cw / 2 + 12, 40, cw - 24, h - 80, 12), PAL.honeyLit, `opacity="${f2(on * .35)}"`);
      if (hk > 0) s += `<g opacity="${f2(hk)}" transform="translate(0 ${f1((1 - hk) * 14)})">` + txt(cx, 108, WANTS[i][0], { size: 46, font: 'Nunito', weight: 900, fill: BROWN, stroke: false, max: cw - 40 }) + fl(rr(cx - 80, 126, 160, 5, 2.5), PAL.ochre) + `</g>`;
      if (ik > 0) s += medal(cx, 268, 96, Gt(0, 0, 1.3, 0, WANTS[i][1](1)), ik, { bg: WANTS[i][2] });
      if (ck > 0) s += coinRow(cx, 452, 2, ck, 32, 2.3) + `<g opacity="${f2(clamp(ck * 2 - .6))}">${txt(cx, 552, '2 COINS', { size: 46, font: 'Nunito', weight: 900, fill: PAL.tealDk, stroke: false, max: cw - 40 })}</g>`;
    });
    return s + `</g>`;
  }
  // a cream pill label that pops in from k
  const tag = (x, y, text, size, k, o = {}) => k > 0 ? pill(x, y, text, size, Object.assign({ k }, o)) : '';
  // a thought bubble of worry with one icon: the want icons, a coin, a question mark, an empty pouch (world or screen)
  function worryIcon(kind) {
    if (kind === 'costume') return iconCostume(.78);
    if (kind === 'gift') return iconGift(.82);
    if (kind === 'seeds') return iconSeeds(.78);
    if (kind === 'coin') return coin(0, 0, 30, { glow: .2 });
    if (kind === 'q') return PROP.questionMark(0, 14, .52, { spin: 0 });
    return Gt(0, 6, 1, 0, fl('M-26 -12C-40 -4 -42 24 -24 32H24C42 24 40 -4 26 -12Z', PAL.teal) + split('M-26 -12C-40 -4 -42 24 -24 32H24C42 24 40 -4 26 -12Z', 'M4 -30H60V40H4Z', dk(PAL.teal, .18)) + fl('M-16 -22C-10 -14 10 -14 16 -22L20 -14C10 -6 -10 -6 -20 -14Z', lit(PAL.teal, .1)) + `<path d="M-14 -14Q0 -8 14 -14" stroke="${PAL.milk}" stroke-width="3" fill="none"/>`);
  }
  // the panic spiral's bubbles: [time, icon]; they gather round her head and crowd in as the list grows
  const WORRY = [[BP1, 'coin'], [BP2, 'q'], [BP3, 'pouch'], [W('a24', 'costume'), 'costume'], [W('a24', 'gift'), 'gift'], [W('a24', 'seeds'), 'seeds'], [W('a24', 'parade'), 'costume'], [W('a24', 'me') - .1, 'q'], [W('a24', 'wrong'), 'q'], [W('a24', 'coins'), 'coin'], [W('a24', 'never'), 'pouch']];
  function worries(t, cx, cy, s = 1) {
    let out = '';
    const n = WORRY.filter(w => t > w[0] - .05).length;
    if (!n) return '';
    const crowd = prog(t, W('a24', 'costume'), S('a25') + .3, Ease.in), calm = t > S('a26') ? prog(t, BAG + .2, BAG + 3.6) : 0;
    WORRY.forEach(([t0, ic], i) => {
      let k = clamp((t - t0 + .05) / .35);
      const gone = clamp(calm * WORRY.length - (WORRY.length - 1 - i));
      if (k <= 0 || gone >= 1) return;
      const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (.35 + Math.floor(i / 2) * .42) + (i > 7 ? .2 : 0);
      const r = lerp(230, 150, crowd) + (i % 3) * 18, jig = crowd * (t > FREEZE - .1 && t < S('a26') ? 0 : 5);
      const bx = cx + Math.cos(a) * r * s + Math.sin(t * 13 + i) * jig, by = cy + Math.sin(a) * r * .78 * s + Math.cos(t * 11 + i) * jig;
      const rad = lerp(58, 50, crowd) * s * (1 - gone);
      out += thought(bx, by, rad, Gt(0, 0, rad / 58, 0, worryIcon(ic)), k, -Math.cos(a) * .7, -Math.sin(a) * .9);
    });
    return out;
  }

  // A1 a00: the Old Oak, morning. Sammy flutters down off his branch; Benny strolls up; they lean in to Hazel.
  trans(A00, 'fade', 1.0);                                              // (a leaf wipe would push colourfulness past the limit)
  cut(A00, t => {
    const c = kf(t, [[A00, [1400, 400, 1.0]], [LAND + .3, [1430, 610, 1.06]], [S('a01'), [1440, 620, 1.08]]], Ease.sine);
    return { svg: oakW(t, c, cast(t)) + `<g transform="translate(0 -150)">${FX.segCard('Act One', 'Six Coins of Plans', prog(t, A00 + .5, S('a01') + .1, Ease.lin))}</g>` };
  });
  // A2 a01–a02: on Hazel: dark circles, smudges, the three-column clipboard. Tap. "Twenty-eight days..." "Three plans."
  cut(S('a01'), t => {
    const c = kf(t, [[S('a01'), [1625, 800, 2.0]], [S('a03'), [1605, 790, 2.2]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const d = W('a02', '28'), hv = W('a02', 'harvest'), th = W('a02', 'three');
    const out = 1 - prog(t, th - .2, th + .2, Ease.in);
    if (out > 0) {
      s += `<g opacity="${f2(out)}">` + medal(1150, 170, 92, Gt(0, 6, 1.4, 0, ICON.calendar(1)), clamp((t - d + .1) / .4), { bg: PAL.coralLit });
      s += tag(1150, 318, '28 DAYS', 54, clamp((t - d - .1) / .4)) + tag(1150, 408, 'to the Harvest Fair', 38, clamp((t - hv + .05) / .4), { font: 'Nunito', weight: 800 }) + `</g>`;
    }
    // "Three plans": her three wants pop up one after another (the icons of the columns to come)
    WANTS.forEach(([, ic, bg], i) => { const k = clamp((t - th - i * .12) / .4); if (k > 0) s += medal(970 + i * 180, 200, 78, Gt(0, 0, 1.05, 0, ic(1)), k, { bg }); });
    return s;
  });
  // A3 a03–a04: the plan, column by column (the card covers the bench: Grandpa, "asleep", is out of frame)
  cut(S('a03'), t => {
    const c = kf(t, [[S('a03'), [1130, 770, 1.65]], [S('a05'), [1150, 765, 1.72]]], Ease.sine);
    return oakW(t, c, cast(t)) + planCard(t, 66, 196, 1);
  });
  // A5 a05: "...wildflower seeds to plant all around the Old Oak": her daydream blooms round the tree; the card, smaller
  cut(S('a05'), t => {
    const c = kf(t, [[S('a05'), [1200, 650, 1.08]], [S('a06'), [1180, 630, 1.04]]], Ease.sine);
    return oakW(t, c, cast(t)) + planCard(t, 36, 44, .62);
  });
  // A6 a06: the whole clipboard: 2 + 2 + 2 = 6 COINS (ting)
  cut(S('a06'), t => {
    let s = oakW(t, [1400, 760, 1.5], cast(t)) + `<rect width="1920" height="1080" fill="${PAL.milk}" opacity=".32"/>`;
    const k = prog(t, S('a06') - .05, S('a06') + .4, Ease.out), bs = 2.3;
    s += Gt(960, 560 + (1 - k) * 700, 1, -2 * (1 - k) + 1.5, PROP.planBoard({ x: 0, y: 0, s: bs }));
    // "= 6 COINS" circled in red pencil on the ting
    const rg = prog(t, TING - .1, TING + .45, Ease.out);
    if (rg > 0) {
      const cy = 560 + 92 * bs - 14, L = 2 * Math.PI * 190;
      s += `<ellipse cx="962" cy="${f1(cy)}" rx="190" ry="62" fill="none" stroke="${PAL.verm}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${f1(L * rg)} ${f1(L)}" transform="rotate(-3 962 ${f1(cy)})"/>`;
      s += FX.sparkles(t, 962, cy, 230, 5, 17);
    }
    return s;
  });
  // A7 a07–a08: "Wait. You want to buy Grandpa a present... with Grandpa's money?" "It's the thought that counts!"
  cut(S('a07'), t => {
    const c = kf(t, [[S('a07'), [1500, 790, 1.8]], [S('a09'), [1505, 785, 1.86]]], Ease.sine);
    const m = W('a07', 'money'), qk = clamp((t - m + .05) / .35) * (1 - prog(t, S('a08') + .1, S('a08') + .4));
    return oakW(t, c, cast(t, qk > 0 ? Gt(1586, 730, popScale(qk), 0, PROP.questionMark(0, 0, .55, { t, spin: Math.sin(t * 3) * .4 })) : ''));
  });
  // A9 a09: "That's like the library book checking itself out... to the library." (the book walks out, and back in)
  cut(S('a09'), t => {
    const c = kf(t, [[S('a09'), [1640, 770, 2.0]], [En('a09') + .3, [1650, 765, 2.08]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const k = prog(t, W('a09', 'like') - .2, W('a09', 'like') + .25, Ease.lin) * (1 - prog(t, En('a09') + .05, En('a09') + .3));
    if (k > 0) {
      const out = prog(t, W('a09', 'checking') - .1, W('a09', 'out') + .4, Ease.io), back = prog(t, W('a09', 'library', 1) - .25, W('a09', 'library', 1) + .9, Ease.io);
      const bx = lerp(-70, 66, out) - 136 * back, dir = back > 0 && back < 1 ? -1 : 1, step = Math.sin(t * 14);
      // the library: a little arched door in a stone front
      let g = fl('M-150 60V-44H-34V60Z', PAL.paper2) + fl('M-150 -44L-92 -84L-34 -44Z', PAL.coral) + fl('M-132 60V-6A26 26 0 0 1 -80 -6V60Z', PAL.woodDk) + fl('M-150 52H-34V60H-150Z', dk(PAL.paper2, .14));
      g += fl('M-118 -60H-66V-52H-118Z', PAL.ochre);
      const bookIn = back >= 1 ? 0 : 1;
      if (bookIn) g += Gt(bx, 28 + Math.abs(step) * -4, 1, dir > 0 ? 0 : 0, `<g transform="scale(${dir} 1)">` + `<path d="M-8 22L${f1(-12 + step * 6)} 44M8 22L${f1(12 - step * 6)} 44" stroke="${PAL.inkSoft}" stroke-width="4" stroke-linecap="round"/>` + Gt(0, 0, .75, 0, ICON.book(1)) + `</g>`);
      s += thought(800, 250, 190, Gt(30, 0, 1.3, 0, g), k, .25, 1.35);
    }
    return s;
  });
  // A10 a10: "...Okay, that one's awkward."
  cut(En('a09') + .3, t => oakW(t, kf(t, [[En('a09') + .3, [1410, 790, 2.25]], [En('a10') + .45, [1405, 796, 2.38]]], Ease.sine), cast(t)));
  // A11 a11–a12: the camera finds Grandpa Moss on his bench. He has been listening the whole time. "Heh heh heh."
  cut(En('a10') + .45, t => oakW(t, kf(t, [[En('a10') + .45, [1030, 700, 2.1]], [W('a12', 'use') - .15, [1050, 705, 2.0]]], Ease.sine), cast(t)));
  // A12 a12–a13: Grandpa and Hazel. "Use them the way a wise steward would..." She looks at her two coins, then the plan
  cut(W('a12', 'use') - .15, t => oakW(t, kf(t, [[W('a12', 'use') - .15, [1200, 760, 1.55]], [S('a13'), [1220, 764, 1.6]], [En('a13'), [1330, 800, 1.95]]], Ease.sine), cast(t)));
  // A14 a14: "Are any of them needs? Like Sammy's scarf?" (his scarf is a need: Episode 4)
  cut(S('a14') - .2, t => {
    const c = kf(t, [[S('a14') - .2, [1740, 790, 1.9]], [S('a15'), [1745, 790, 1.96]]], Ease.sine);
    const sc = W('a14', 'sammy') + .15, k = clamp((t - sc + .05) / .4);
    let s = oakW(t, c, cast(t));
    if (k > 0) { const [nx, ny] = scr(c, SM0[0] - 14, SM0[1] - 92); s += `<path d="M${f1(nx - 30)} ${f1(ny - 30)}Q${f1(nx - 120)} ${f1(ny - 120)} ${f1(nx - 160)} 470" stroke="${PAL.tealDk}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round" fill="none" opacity="${f2(k)}"/>` + tag(nx - 180, 420, 'A NEED', 52, k); }
    return s;
  });
  // A15 a15: "No! They're all GOOD wants. That's what makes it so hard!"
  cut(S('a15'), t => {
    const c = kf(t, [[S('a15'), [1610, 790, 2.1]], [S('a16'), [1605, 796, 2.24]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const g = W('a15', 'good');
    WANTS.forEach(([, ic, bg], i) => { const k = clamp((t - g - i * .1) / .4); if (k > 0) s += medal(1000 + i * 180, 190, 80, Gt(0, 0, 1.05, 0, ic(1)), k, { bg }); });
    s += tag(1180, 345, 'GOOD WANTS', 52, clamp((t - g - .2) / .4));
    return s;
  });
  // A16 a16–a17: "So... how many coins do you have?" "Two."
  cut(S('a16') - .2, t => oakW(t, kf(t, [[S('a16') - .2, [1600, 760, 1.3]], [W('a17', '6') - .35, [1590, 765, 1.36]]], Ease.sine), cast(t)));
  // A17 a17–a18: "Six coins of plans... and two coins of coins." The two coins glint in her paw.
  cut(W('a17', '6') - .35, t => {
    const c = kf(t, [[W('a17', '6') - .35, [1545, 760, 2.2]], [S('a19'), [1530, 745, 2.5]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const k6 = clamp((t - W('a17', '6') + .1) / .8), k2 = clamp((t - W('a17', '2', 1) + .1) / .4);
    if (k6 > 0) s += fl(rr(110, 120, 700, 250, 30), PAL.milk, `opacity="${f2(Math.min(1, k6 * 3) * .9)}"`) + coinRow(460, 205, 6, k6, 34, 2.3) + tag(460, 318, 'PLANS', 46, clamp(k6 * 3 - 1.4), { font: 'Nunito', shadow: false });
    if (k2 > 0) s += fl(rr(1240, 120, 470, 250, 30), PAL.milk, `opacity="${f2(Math.min(1, k2 * 2) * .9)}"`) + coinRow(1475, 205, 2, k2, 34, 2.3) + tag(1475, 318, 'I HAVE', 46, clamp(k2 * 2 - .6), { font: 'Nunito', shadow: false, frame: PAL.verm });
    if (k2 > 0) s += txt(1025, 240, '>', { size: 110, font: 'Nunito', weight: 900, fill: PAL.vermDk, stroke: false });
    const g = env(t, GL18 - .08, GL18 + .8, .1, .5);
    if (g > 0) { const [gx, gy] = scr(c, HZ0[0] + 56, HZ0[1] - 172); s += FX.star(gx, gy, 30 * g, g) + FX.star(gx + 30, gy + 16, 18 * g, g * .8); }
    return s;
  });
  // A19 a19–a22: "Can't you just get more?" "Like Felix's Fox Bucks?" (Sammy shudders) "Yeah. No."
  cut(S('a19'), t => {
    const c = kf(t, [[S('a19'), [1735, 780, 1.8]], [S('a23'), [1742, 780, 1.86]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const fb = W('a20', 'foxbox'), no = W('a22', 'no'), k = clamp((t - fb + .15) / .4) * (1 - prog(t, no - .05, no + .2, Ease.in));
    if (k > 0) s += thought(1380, 300, 150, Gt(0, 0, 1.5, -8, PROP.bill(0, 0, 1, 0, {})) + Gt(34, 30, 1.2, 10, PROP.bill(0, 0, 1, 0, {})), k, -.6, 1.3);
    return s;
  });
  // A23 a23–a24: the pencil faster; little worries pop up round her head
  cut(S('a23'), t => {
    const c = kf(t, [[S('a23'), [1610, 780, 2.1]], [W('a24', 'gift', 1) - .2, [1600, 770, 2.3]]], Ease.sine);
    return oakW(t, c, cast(t, worries(t, HZ0[0] + 8, HZ0[1] - 176, .85)));
  });
  // A24 a24: "If I pick the gift... the seeds... What if I pick WRONG?" (Sammy and Benny watch, worried)
  cut(W('a24', 'gift', 1) - .2, t => {
    const c = kf(t, [[W('a24', 'gift', 1) - .2, [1540, 730, 1.42]], [W('a24', 'wrong') - .4, [1470, 760, 1.75]]], Ease.sine);
    return oakW(t, c, cast(t, worries(t, HZ0[0] + 8, HZ0[1] - 176, .85)));
  });
  // A25 a24–a25: "What if there's just... never enough?" The bubbles jam together; she freezes, eyes wide.
  cut(W('a24', 'wrong') - .4, t => {
    const c = kf(t, [[W('a24', 'wrong') - .4, [1395, 770, 2.5]], [W('a24', 'never'), [1392, 765, 3.0]], [S('a26'), [1392, 765, 3.08]]], Ease.sine);
    return oakW(t, c, cast(t, worries(t, HZ0[0] + 8, HZ0[1] - 176, .85)));
  });
  // A26 a26: into the paper bag: it inflates and deflates, twice (the worries float away)
  cut(S('a26'), t => {
    const c = kf(t, [[S('a26'), [1530, 770, 1.52]], [S('a27'), [1515, 772, 1.58]]], Ease.sine);
    return oakW(t, c, cast(t, worries(t, HZ0[0] + 8, HZ0[1] - 176, .85)));
  });
  // A27 a27: "Okay, okay, okay. Deep breath." (in... and out)
  cut(S('a27'), t => oakW(t, kf(t, [[S('a27'), [1400, 790, 2.2]], [S('a28'), [1400, 786, 2.34]]], Ease.sine), cast(t)));
  // A28 a28: "Want me to breathe for you? I'm a really good breather."
  cut(S('a28'), t => oakW(t, kf(t, [[S('a28'), [1600, 800, 2.1]], [S('a29'), [1606, 795, 2.2]]], Ease.sine), cast(t)));
  // A29 a29: "Hazel." She goes to him; a foreleg on her shoulder. "What you're feeling has a name."
  const A29B = W('a29', 'wisest') - .4;
  cut(S('a29'), t => oakW(t, kf(t, [[S('a29'), [1230, 700, 1.18]], [A29B, [1140, 715, 1.42]]], Ease.sine), cast(t)));
  // A29b: "...the wisest person I know about not enough... runs the Trading Post. Let's go see Tilly."
  cut(A29B, t => {
    const c = kf(t, [[A29B, [1060, 700, 1.9]], [S('a30'), [1075, 708, 1.98]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const r = W('a29', 'runs'), k = clamp((t - r + .2) / .45) * (1 - prog(t, En('a29') + .1, En('a29') + .4));
    if (k > 0) {
      const id = uid('bTP');
      let g = `<clipPath id="${id}"><circle r="150"/></clipPath><g clip-path="url(#${id})"><rect x="-200" y="-200" width="400" height="400" fill="#cfe0dc"/><g transform="scale(.5) translate(-330 -700)">${P('sq_mid')}</g>`;
      g += A('turnip', t, { x: 70, y: 120, s: .5, f: -1, mood: 'happy', talk: 0 }) + `</g>`;
      s += thought(1480, 310, 200, g, k, -1.0, 1.1);
    }
    return s;
  });
  // A30 a30: Grandpa rises from his bench... very... slowly. The kids wait (and wait). Then off they all go.
  cut(S('a30'), t => {
    const c = kf(t, [[S('a30'), [1250, 650, 1.08]], [STEPS, [1290, 655, 1.08]], [S('s00'), [1340, 655, 1.1]]], Ease.sine);
    let s = oakW(t, c, cast(t));
    const v1 = env(t, CR1 + .05, STEPS + .4, .3, .4), v2 = env(t, CR2 + .05, STEPS + .4, .3, .4);
    if (v1 > 0) s += tag(560, 250, 'Very...', 60, Math.min(1, v1 * 1.5), { italic: true, rot: -4 });
    if (v2 > 0) s += tag(860, 350, '...slowly.', 60, Math.min(1, v2 * 1.5), { italic: true, rot: 3 });
    return s;
  });
})();
