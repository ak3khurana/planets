// EP005 shot list, part E: Steward Challenge (the Ranking Ladder), Seed Recap (Sammy hops the acorn stones), the
// Memory Verse Song (Philippians 4:19, a march), the open loop in the square + the NEXT TIME teaser for Episode 6
// ("Opportunity Cost: The Hidden Price Tag"), the Grown-Ups' Moment under the Old Oak at evening, and the end at the
// night creek with the Little Oak end card.
// Pacing: calm (long, breathing shots; the teaser cuts every 2-5 s); cameras only drift, ease and follow a gaze.
// Brightness: bright day sets; no dimming washes, vignettes or grade overrides (night only at the very end).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e5) return;
  const E5 = SETS.e5, PAL2 = STYLE.PAL;

  // ═════════════ shared bits for this part (the style-2 kit of Episodes 2 and 3) ═════════════
  const CREAM = PAL2.milk, INK = PAL2.ink, BROWN = '#4e2f22', TEAL = '#38636b', GOLD = PAL2.honeyLit, TERRA = PAL2.coralDk;
  const DEEP = '#3a2214', CHALK = '#f4f1e6', CHALKY = '#ffe9a0';
  const EB = x => x <= 0 ? 0 : x >= 1 ? 1 : Ease.back(x);
  const dk = (h, k) => STYLE.dk(h, k), lt = (h, k) => STYLE.lit(h, k);
  const lune = (cx, cy, rx, ry, a1, a2, col, ex) => STYLE.lune(cx, cy, rx, ry, a1, a2, col, ex);
  const SHD2 = '#3a2117';
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const clipIn = (d, inner) => { const id = uid('e5e'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const ell = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const G = (x, y, s, inner, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''} scale(${f2(s)})">${inner}</g>`;
  const OP = (o, inner) => o >= .999 ? inner : o <= 0 ? '' : `<g opacity="${f2(o)}">${inner}</g>`;
  const hop = (t, t0, d = .4, h = 1) => { const a = t - t0; return a > 0 && a < d ? Math.sin(a / d * Math.PI) * h : 0; };
  const fontsReady = () => typeof document === 'undefined' || !document.fonts || (document.fonts.check('900 64px "Fraunces"') && document.fonts.check('700 48px "Caveat"') && document.fonts.check('900 40px "Nunito"'));
  // sound-effect times from the timeline (more exact than the word timestamps for the pops, hops and bursts)
  const SFX = (name, a = -Infinity, b = Infinity) => (TL.sfx || []).filter(x => x.name === name && x.t >= a && x.t < b).map(x => x.t).sort((p, q) => p - q);
  const sfxN = (name, a, b, fb) => { const l = SFX(name, a, b); return l.length === fb.length ? l : fb; };
  const heart = (x, y, k, c) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" d="M0 9C-5 4 -12 0 -12 -5C-12 -10 -8 -12 -5 -12C-2.5 -12 -0.8 -10.5 0 -8.5C0.8 -10.5 2.5 -12 5 -12C8 -12 12 -10 12 -5C12 0 5 4 0 9Z" fill="${c}"/>`;

  // a printed paper pill (flat offset shadow, frame band with a darker bevel, cream face, ochre rule); dark: deep brown
  function pill2(x, y, w, h, o = {}) {
    const r = h / 2, x0 = x - w / 2, y0 = y - h / 2;
    let s = fl(rr(x0 + 6, y0 + 8, w, h, r), SHD2, `opacity="${o.dark ? .3 : .22}"`);
    if (o.dark) {
      const face = o.bg || '#3d2519';
      return s + fl(rr(x0, y0, w, h, r), face) + fl(rr(x0, y0 + h * .62, w, h * .38, r), dk(face, .25), 'opacity=".5"') + `<path d="${rr(x0 + 6, y0 + 6, w - 12, h - 12, r - 6)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4" opacity=".8"/>`;
    }
    const F = o.frame || PAL2.tealDk, T = Math.max(4.5, Math.min(9, h * .085));
    s += fl(rr(x0, y0, w, h, r), dk(F, .24)) + fl(rr(x0, y0, w, h - T * .9, r), F) + fl(rr(x0 + r * .5, y0, w - r, 2.5, 1), lt(F, .2));
    s += fl(rr(x0 + T, y0 + T, w - 2 * T, h - 2 * T, r - T), o.bg || PAL2.milk);
    s += `<path d="${rr(x0 + T - 1, y0 + T - 1, w - 2 * T + 2, h - 2 * T + 2, r - T + 1)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    return s;
  }
  // a printed round seal: teal ring, cream face, a ring of ochre seed dots
  function seal2(r, bg) {
    let s = circ(6, 8, r, SHD2, 'opacity=".22"') + circ(0, 0, r, PAL2.tealDk) + lune(0, 0, r, r, 315, 135, dk(PAL2.tealDk, .22));
    s += circ(0, 0, r - 6, bg || PAL2.milk) + lune(0, 0, r - 6, r - 6, 330, 150, PAL2.paper);
    const n = Math.round(r * .36);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; s += circ(Math.cos(a) * (r - 12.5), Math.sin(a) * (r - 12.5), 2.1, PAL2.ochre); }
    return s;
  }
  // lettering printed without an outline: an offset darker print underneath, then the colour
  function print2(x, y, s, o) {
    const off = o.off || o.size * .05;
    return txt(x + off, y + off * 1.3, s, Object.assign({}, o, { fill: o.under || SHD2, stroke: false })).replace('<text ', `<text opacity="${o.underOp || .55}" `) + txt(x, y, s, Object.assign({}, o, { stroke: false }));
  }
  // a little sprout: two leaves on a stem
  function sprout2(s = 1) {
    const L = 'M0 -30C-22 -36 -30 -54 -26 -62C-10 -58 -2 -46 0 -30Z', Lh = 'M0 -30C-12 -40 -20 -50 -26 -62C-10 -58 -2 -46 0 -30Z';
    const Rr = 'M0 -36C20 -46 30 -60 28 -68C10 -64 2 -52 0 -36Z', Rh = 'M0 -36C12 -48 22 -58 28 -68C10 -64 2 -52 0 -36Z';
    return `<g transform="scale(${f2(s)})"><path d="M-2.6 0V-40H2.6V0Z" fill="${PAL2.moss}"/>${fl(L, PAL2.sageLit)}${fl(Lh, PAL2.sage)}${fl(Rr, PAL2.sage)}${fl(Rh, PAL2.sageDk)}</g>`;
  }
  // a pill with lettering, sized to its words (measured at frame time, after the fonts load)
  function pillText(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900;
    const op = o.op === undefined ? 1 : o.op; if (op <= 0) return '';
    const w = textW(text, size, font, wt, o.ls || 0, o.italic) + (o.pad || 64), h = size * 1.62;
    return `<g opacity="${f2(Math.min(1, op))}">${pill2(x, y, w, h, { bg: o.bg === DEEP ? undefined : o.bg, dark: o.bg === DEEP })}${txt(x, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // a round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${seal2(r, o.bg)}${inner}</g>`;
  }
  // the Little Oak leaf emblem (the series' end-card seal)
  function leafEmblem(s = 1) {
    let g = `<g transform="scale(${f2(s)})">` + circ(7, 9, 120, SHD2, 'opacity=".25"') + circ(0, 0, 120, PAL2.ochre) + lune(0, 0, 120, 120, 315, 135, PAL2.ochreDk) + lune(0, 0, 120, 120, 165, 280, PAL2.ochreLit);
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; g += circ(Math.cos(a) * 110.5, Math.sin(a) * 110.5, 2.6, PAL2.honeyLit); }
    g += circ(0, 0, 100, PAL2.milk) + lune(0, 0, 100, 100, 330, 150, PAL2.paper) + `<circle r="100" fill="none" stroke="${PAL2.ochreDk}" stroke-width="3"/>`;
    g += `<g transform="translate(-6 -4) rotate(-18)">${GEO.leaf(0, 4, 2.15, 0, PAL2.moss)}<path d="M-1.3 -70H1.3V52H-1.3Z M0 -34L20 -48L21 -46L1 -31Z M0 -34L-20 -48L-21 -46L-1 -31Z M0 -4L26 -14L27 -12L1 -1Z M0 -4L-26 -14L-27 -12L-1 -1Z M0 22L20 14L21 16L1 25Z M0 22L-20 14L-21 16L-1 25Z" fill="${lt(PAL2.moss, .35)}" opacity=".7"/></g>`;
    return g + `<g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g></g>`;
  }
  // a small framed paper card centred on 0,0
  const card2 = (w, h, r) => fl(rr(-w / 2 + 7, -h / 2 + 9, w, h, r), SHD2, 'opacity=".25"') + fl(rr(-w / 2, -h / 2, w, h, r), PAL2.tealDk) + fl(rr(-w / 2, -h / 2 + h - 5, w, 5, 2), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, Math.max(2, r - 4)), PAL2.milk) + `<path d="${rr(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, Math.max(2, r - 3))}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.2"/>`;
  // a warm golden light with a small heart: "God" (the series' symbol for God; no figure)
  function godLight(s = 1) {
    let g = circ(0, 0, 46, 'url(#stGlow)', 'opacity=".9"');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r1 = 22, r2 = i % 2 ? 40 : 48; g += fl(`M${f1(Math.cos(a - .12) * r1)} ${f1(Math.sin(a - .12) * r1)}L${f1(Math.cos(a) * r2)} ${f1(Math.sin(a) * r2)}L${f1(Math.cos(a + .12) * r1)} ${f1(Math.sin(a + .12) * r1)}Z`, i % 2 ? PAL2.ochre : PAL2.honey); }
    g += circ(0, 0, 24, PAL2.honeyLit) + lune(0, 0, 24, 24, 320, 130, PAL2.honey) + heart(0, 2, 1.05, PAL2.verm);
    return `<g transform="scale(${f2(s)})">${g}</g>`;
  }
  // a friendly "say it out loud" bubble with an acorn countdown (the viewer's pause); tailR puts the tail on the right
  function sayBubble(x, y, prompt, fr, p, o = {}) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})">`;
    const bub = rr(-340, -76, 680, 152, 40), tail = o.tailR ? 'M252 66L288 118L196 66Z' : 'M-252 66L-288 118L-196 66Z';
    s += `<g transform="translate(8 10)" opacity=".22">${fl(bub, SHD2)}${fl(tail, SHD2)}</g>` + fl(bub, PAL2.milk) + fl(tail, PAL2.paper2) + clipIn(bub, fl('M-350 48H350V90H-350Z', PAL2.paper2));
    s += `<path d="${rr(-331, -67, 662, 134, 32)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    s += txt(-44, -8, prompt, { size: 48, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 480 });
    s += txt(-44, 48, 'Say it out loud!', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, max: 480 });
    for (let k = 0; k < 3; k++) s += `<g transform="translate(244 ${-42 + k * 42}) scale(.3)" opacity="${fr > (k + 1) / 3 ? .22 : 1}">${acorn(0, 0, 1)}</g>`;
    return s + `</g>`;
  }
  // a numbered disc (the same 1-2-3 as the ladder)
  const num = (x, y, n, p, s = 1.8) => PROP.hopCount({ x, y, n, p, s });
  // a coloured tag with a darker lower bevel (the WHEN / I WILL tags)
  const tag = (x, y, w, col) => fl(rr(x, y, w, 66, 33), dk(col, .24)) + fl(rr(x, y, w, 61, 30.5), col);

  // ───── little icons for this part (flat planes, about +-50 px; no people) ─────
  function pancakeIcon() {
    let g = ell(0, 34, 56, 11, PAL2.paper3) + ell(0, 30, 52, 10, PAL2.milk);
    [20, 6, -8].forEach(y => { g += ell(0, y + 5, 42, 11, PAL2.ochreDk) + ell(0, y, 42, 11, PAL2.ochreLit); });
    g += fl('M-32 -10Q-12 -2 0 -12Q14 0 32 -10Q36 0 28 8Q16 2 6 10Q-8 4 -20 10Q-36 2 -32 -10Z', PAL2.honey);
    return g + fl(rr(-10, -26, 20, 12, 3), '#f3e2a6') + fl(rr(-10, -18, 20, 4, 2), PAL2.honey);
  }
  function gameIcon() {
    let g = fl(rr(-46, -36, 92, 72, 7), PAL2.wood) + fl(rr(-46, 28, 92, 8, 4), PAL2.woodDk) + fl(rr(-40, -30, 80, 58, 3), PAL2.milk);
    for (let i = 0; i < 6; i++) g += fl(rr(-38 + i * 12.8, -28, 10.5, 10.5, 2), i % 2 ? PAL2.teal : PAL2.coral) + fl(rr(-38 + i * 12.8, 15, 10.5, 10.5, 2), i % 2 ? PAL2.coral : PAL2.teal);
    const die = fl(rr(-15, -15, 30, 30, 7), PAL2.milk) + fl(rr(-15, 9, 30, 6, 3), PAL2.paper3) + circ(-7, -7, 3.2, INK) + circ(0, 0, 3.2, INK) + circ(7, 7, 3.2, INK);
    return g + G(16, -2, 1, fl(rr(-14, -12, 32, 32, 7), SHD2, 'opacity=".2"') + die, 14) + G(-16, 2, .7, fl(rr(-12, -20, 24, 30, 10), PAL2.verm) + circ(0, -22, 9, PAL2.verm));
  }
  function picnicIcon() {
    let g = `<path d="M-30 -6Q0 -58 30 -6" stroke="${PAL2.woodDk}" stroke-width="7" fill="none"/>`;
    const body = 'M-46 -6H46L38 36H-38Z';
    g += fl(body, PAL2.woodLit) + clipIn(body, fl('M14 -10H60V40H10Z', PAL2.wood) + [4, 16, 28].map(y => fl(`M-50 ${y}H50V${y + 3}H-50Z`, PAL2.woodDk, 'opacity=".45"')).join(''));
    const cloth = 'M-42 -6L-30 -24L-12 -10L4 -26L22 -10L38 -22L46 -6Z';
    g += fl(cloth, PAL2.verm) + clipIn(cloth, [-34, -18, -2, 14, 30].map(x => fl(`M${x} -30H${x + 8}V0H${x}Z`, PAL2.milk, 'opacity=".75"')).join(''));
    return g + circ(24, -24, 9, PAL2.coral) + fl('M24 -33q2 -6 7 -8', 'none') + fl('M24 -33Q30 -42 36 -38Q30 -32 24 -33Z', PAL2.sage);
  }
  // the widow's flour jar (full to the brim) and her little jug of oil
  function jarIcon() {
    const body = 'M-30 -30Q-46 -4 -38 24Q-32 44 0 46Q32 44 38 24Q46 -4 30 -30Z';
    let g = fl(body, PAL2.coral) + clipIn(body, fl('M10 -40Q40 0 20 50H60V-40Z', PAL2.coralDk) + fl('M-46 -6H46V2H-46Z', PAL2.coralLit, 'opacity=".7"'));
    return g + fl(rr(-32, -38, 64, 10, 4), PAL2.coralDk) + ell(0, -40, 30, 9, PAL2.milk) + ell(-4, -46, 20, 9, '#fffaf0') + circ(14, -50, 4, '#fffaf0');
  }
  function jugIcon() {
    const body = 'M-24 -8Q-38 18 -24 40H24Q38 18 24 -8Z';
    let g = `<path d="M22 -2Q44 4 34 28" stroke="${PAL2.woodDk}" stroke-width="7" fill="none"/>` + fl(body, PAL2.ochre) + clipIn(body, fl('M8 -20Q30 10 14 50H50V-20Z', PAL2.ochreDk));
    g += fl('M-11 -8V-26H11V-8Z', PAL2.ochreDk) + fl('M-15 -32H15V-24H-15Z', PAL2.woodDk);
    return g + fl('M-4 -40Q0 -52 4 -40Q4 -34 0 -34Q-4 -34 -4 -40Z', PAL2.honey) + circ(-10, 10, 5, PAL2.ochreLit);
  }
  function sunIcon() {
    let g = '';
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g += fl(`M${f1(Math.cos(a - .22) * 20)} ${f1(Math.sin(a - .22) * 20)}L${f1(Math.cos(a) * 34)} ${f1(Math.sin(a) * 34)}L${f1(Math.cos(a + .22) * 20)} ${f1(Math.sin(a + .22) * 20)}Z`, PAL2.ochre); }
    return g + circ(0, 0, 21, PAL2.honeyLit) + lune(0, 0, 21, 21, 320, 130, PAL2.honey);
  }
  // a cottage with a heart: "a family" (a home, not people)
  const cottage = () => fl(rr(-40, 27, 80, 6, 3), PAL2.sage) + fl('M16 -36H26V-14H16Z', PAL2.woodDk) + fl('M-30 -6H30V30H-30Z', PAL2.roseLit) + fl('M14 -6H30V30H14Z', dk(PAL2.roseLit, .14)) + fl('M-40 -2L0 -36L40 -2Z', PAL2.coral) + fl('M0 -36L40 -2L0 -2Z', PAL2.coralDk) + fl(rr(-10, 6, 18, 24, 7), PAL2.plum) + fl('M-26 2H-16V12H-26Z', PAL2.honey) + heart(20, 12, .62, PAL2.verm);
  const shareIcon = () => fl('M-22 16C-20 -4 -6 -11 6 -11V-22L24 -4L6 14V2C-6 2 -16 7 -22 16Z', PAL2.teal) + fl('M6 2C-6 2 -16 7 -22 16C-18 8 -8 5 6 5Z', PAL2.tealDk);
  // Benny's marching drum (origin: the middle of its top; hangs at his near hand)
  function drum(x, top, s = 1) {
    const w = 36, h = 44, body = `M${-w} 0V${h}Q0 ${h + 10} ${w} ${h}V0Z`;
    let g = fl(body, PAL2.verm) + clipIn(body, fl(`M10 -4H${w + 4}V${h + 14}H10Z`, PAL2.vermDk) + fl(`M${-w - 4} -4H-22V${h + 14}H${-w - 4}Z`, PAL2.vermLit, 'opacity=".7"'));
    g += `<path d="M${-w} 6L-18 ${h - 4}L0 6L18 ${h - 4}L${w} 6" stroke="${PAL2.milk}" stroke-width="3" fill="none" opacity=".9"/>`;
    g += ell(0, h + 1, w, 6, PAL2.ochreDk) + ell(0, 0, w + 2, 9, PAL2.ochreDk) + ell(0, -1, w, 8, PAL2.milk) + lune(0, -1, w, 8, 340, 160, PAL2.paper2);
    return G(x, top, s, g);
  }

  // ═════════════ STEWARD CHALLENGE: the Ranking Ladder (the Old Oak, a bright morning) ═════════════
  const OK = { hazel: 860, benny: 1150, sammy: 1420, y: 935 };
  const oakDay = (t, c, inner) => world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + inner]]);
  const tBadge = sfxN('badge', S('k00') - .2, S('k01'), [S('k00') + .4])[0];
  const tRaise = S('k00') + 1.25;                          // Benny lifts the ladder card
  const tRung = W('k01', 'ladder') - .1;                    // the rungs draw in on "Ranking Ladder"
  const P123 = sfxN('pop', S('k02'), En('k02'), [W('k02', '1'), W('k02', '2'), W('k02', '3')]);
  const tChoose = W('k02', 'choose') - .1, tNum1 = W('k02', 'number'), tThank = W('k02', 'thank') - .1;
  const tScared = W('k05', 'scared'), tGods = W('k05', 'god') - .1;
  const cardSet = S('k04') - .2;                            // from the k04 shot on, the card leans on the root
  const BN_S = .95;
  function chalCast(t) {
    const cast = { hazel: OK.hazel, benny: OK.benny, sammy: OK.sammy };
    const lm = lookMap(t, cast, { sammy: -1 });
    let s = '';
    // the ladder card, leaning against the root once Benny has set it down
    if (t >= cardSet) s += PROP.ladderCard({ x: 1005, y: 872, s: .5, rot: -8, p: 1 });
    // Hazel: clipboard; copies the ladder onto her plan board during the card hold; rueful at "scared", bright after
    const writing = between(t, S('k03') - .1, En('k03') + .35);
    let hm = 'happy';
    if (between(t, tScared - .3, S('k05') + 3.5)) hm = 'worried';
    if (t > tGods + .2) hm = 'joy';
    const hzNod = P123.reduce((a, p) => a + hop(t, p + .02, .3, 5), 0);
    s += A('hazel', t, { x: OK.hazel, y: OK.y, s: 1, pose: writing ? 'write' : 'clip', board: { ladder: 1 }, speed: .8, mood: hm, headDy: hzNod, look: writing ? [.4, .5] : (hm === 'worried' ? [.3, .6] : lm.hazel) });
    // Benny
    let bp = 'idle', bm = 'happy', bl = lm.benny, sy = 1, holdCard = false;
    if (t < S('k02') - .2) {
      const ant = prog(t, tRaise - .4, tRaise - .12, Ease.sine) * (1 - prog(t, tRaise - .12, tRaise + .05));
      sy = 1 - .06 * ant + .05 * hop(t, tRaise, .35);
      if (t >= tRaise) { bp = 'point'; holdCard = true; bm = t > tRung ? 'joy' : 'happy'; bl = [.5, -.35]; }
      else bl = t < tBadge + .4 ? [.5, -.5] : [0, 0];
    } else if (t < cardSet) { bp = 'hold'; holdCard = true; bl = lm.benny; }
    else if (t < S('k05') - .25) {
      bl = [0, 0]; bm = 'happy';
      if (t < W('k04', 'list') - .15) bp = 'wave';
      else if (t < W('k04', 'ladder') - .35) { bp = 'point'; bl = [.4, -.5]; }
      else { bp = 'excited'; bm = 'joy'; bl = [.5, -.4]; }
    } else {
      bm = between(t, tScared - .2, tScared + 1.0) ? 'worried' : t > tGods + .1 ? 'joy' : 'happy';
    }
    const bnNod = P123.reduce((a, p) => a + hop(t, p + .06, .3, 4), 0);
    // the card in his raised paw (drawn first, so the paw overlaps its lower corner)
    if (holdCard) {
      const pt = bp === 'point', h = pt ? [92, -170] : [70, -120];
      const hx = OK.benny + h[0] * BN_S, hy = OK.y + h[1] * BN_S * sy;
      s += PROP.ladderCard({ x: hx + (pt ? 40 : 44), y: hy - (pt ? 62 : 44), s: pt ? .6 : .5, rot: pt ? 6 : 10, p: pt ? prog(t, tRung, tRung + .7, Ease.lin) : 1 });
    }
    s += A('benny', t, { x: OK.benny, y: OK.y, s: BN_S, sy, pose: bp, mood: bm, look: bl, tilt: bnNod });
    // Sammy (faces left, to the others): counts with a hop on each pop, raises a wing for "number one"
    let sp = 'stand', sm = 'happy', sl = lm.sammy, sh = 0, up = 0;
    if (t < S('k02') - .2) { sm = t > tRung ? 'excited' : 'happy'; up = hop(t, tRung + .1, .4, 18); }
    else if (t < En('k02') + .2) {
      sm = 'excited'; sl = [-.3, -.1];
      up = P123.reduce((a, p) => a + hop(t, p - .12, .34, 16), 0);
      if (between(t, tChoose, tThank)) sp = 'raise';
      if (t >= tThank) { sm = 'pray'; sp = 'stand'; }
    } else if (t < S('k04') - .2) { sm = 'happy'; sl = [-.6, -.3]; up = Math.abs(Math.sin((t - S('k03')) * 3.2)) * 3; }
    else if (t < S('k05') - .25) { sm = 'happy'; up = hop(t, W('k04', 'rank') - .05, .34, 14) + hop(t, W('k04', 'together'), .34, 14); }
    else {
      sm = 'happy'; sl = [-.2, 0];
      sh = prog(t, tScared - .2, tScared + .05) * (1 - prog(t, tScared + .6, tScared + .95));
      if (sh > 0) sm = 'worried';
      if (t > tGods - .1) { sp = 'raise'; sm = 'joy'; up = hop(t, W('k05', 'got') - .05, .4, 20); }
    }
    s += A('sammy', t, { coin: false, x: OK.sammy, y: OK.y - 5 - up, s: 1.1, f: -1, pose: sp, mood: sm, look: sl, shudder: sh });
    return s;
  }
  // the WHEN / I WILL card (implementation intention): rank 1-2-3, then choose
  function whenCard(t) {
    const p = pop(t, S('k02') - .15, .55);
    if (p <= 0) return '';
    let g = '';
    const L = -400;
    const r1 = pop(t, W('k02', 'when') - .1, .45), r2 = pop(t, W('k02', 'will') - .15, .45), r4 = pop(t, tChoose, .45);
    if (r1 > 0) g += OP(r1, tag(L, -236, 178, TEAL) + txt(L + 89, -191, 'WHEN', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 }) + txt(L + 200, -188, 'I want more than I can have,', { size: 44, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 590 }));
    if (r2 > 0) g += OP(r2, tag(L, -130, 200, TERRA) + txt(L + 100, -85, 'I WILL', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 }) + txt(L + 222, -82, 'rank my wants', { size: 48, font: 'Fraunces', weight: 800, anchor: 'start', fill: INK, stroke: false, max: 560 }));
    // 1 - 2 - 3 (one per pop), a gold ring on number one, then God's light beside it on "thank God"
    const xs = [-180, 20, 220];
    P123.forEach((tp, i) => {
      const q = prog(t, tp - .06, tp + .3, Ease.lin);
      if (q > 0 && i) g += OP(clamp(q * 2), `<path d="M${xs[i - 1] + 62} 44H${xs[i] - 62}" stroke="${PAL2.paper3}" stroke-width="7" stroke-linecap="round"/>`);
      g += num(xs[i], 44, i + 1, q, 1.9);
    });
    const ring = prog(t, tNum1 - .05, tNum1 + .35, EB);
    if (ring > 0) g += `<circle cx="${xs[0]}" cy="44" r="${f1(66 * ring)}" fill="none" stroke="${PAL2.honey}" stroke-width="8"/>` + OP(clamp(ring * 2 - 1), `<path d="M${xs[0] + 40} 86l12 14l26 -32" stroke="${PAL2.mossDk}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
    const gl = pop(t, tThank, .5);
    if (gl > 0) g += G(-330, 44, popScale(Math.min(1, gl)) * 1.05, godLight(1));
    if (r4 > 0) g += `<g transform="translate(0 204) scale(${f2(popScale(Math.min(1, r4)))})">${txt(0, 0, 'and choose.', { size: 64, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 700 })}</g>`;
    return FX.parch(560, 420, 880, 600, g, p);
  }
  trans(S('k00'), 'leaf', 1.1, { seed: 51 });
  // the challenge's name on a pill (ladder icon); it stays on through Sammy's rule
  function ladderPill(x, y, sc) {
    const w = textW('The Ranking Ladder', 46, 'Fraunces', 900) + 150;
    return `<g transform="translate(${x} ${y}) rotate(-2) scale(${f2(sc)})">${pill2(0, 0, w, 75)}${txt(34, 16, 'The Ranking Ladder', { size: 46, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false })}${G(-w / 2 + 58, 0, .56, ICON.ladder(1))}</g>`;
  }
  // SC1 (k00-k01): the challenge badge; Benny lifts the card and the rungs draw in on "Ranking Ladder"
  cut(S('k00'), t => {
    const c = camKF(t, [[S('k00'), [1130, 650, 1.2]], [S('k01'), [1138, 658, 1.23]], [En('k01') + .3, [1160, 690, 1.34]]]);
    let s = oakDay(t, c, chalCast(t));
    const p = prog(t, tBadge - .1, tBadge + .5, Ease.lin), mv = prog(t, S('k01') + 1.0, S('k01') + 1.7, Ease.io);
    if (p > 0) s += `<g transform="translate(${f1(lerp(960, 1655, mv))} ${f1(lerp(330, 150, mv))}) scale(${f2(lerp(.9, .42, mv))})">${FX.badge(0, 0, 'THIS WEEK\'S', 'STEWARD CHALLENGE', p, t)}</g>` + (mv < .5 && p > .5 ? FX.sparkles(t, 960, 330, 340, 10, 61) : '');
    const g = pop(t, W('k01', 'ranking') - .1, .5);
    if (g > 0) s += ladderPill(760, 1000, popScale(Math.min(1, g)));
    return s;
  });
  // SC2 (k02-k03): Sammy says the rule; the card builds WHEN / I WILL / 1-2-3 / and choose.
  cut(S('k02') - .2, t => {
    const c = camKF(t, [[S('k02') - .2, [760, 560, 1.08]], [En('k03'), [772, 566, 1.12]]]);
    let s = oakDay(t, c, chalCast(t)) + whenCard(t) + ladderPill(560, 1000, 1);
    const tk = pop(t, S('k03') + .25, .5);
    if (tk > 0) s += `<g transform="translate(800 712) rotate(-6) scale(${f2(popScale(Math.min(1, tk)))})">${pillText(0, 0, 'This week!', { size: 38, bg: GOLD })}</g>`;
    return s;
  });
  // SC3 (k04): Benny to the grown-ups: list three family plans, rank them together; the Journal, page five
  cut(cardSet, t => {
    const c = camKF(t, [[cardSet, [1150, 735, 1.55]], [En('k04'), [1152, 745, 1.62]]]);
    let s = oakDay(t, c, chalCast(t));
    const fade = 1 - prog(t, W('k04', 'ladder') - .45, W('k04', 'ladder') - .05);
    if (fade > 0) {
      s += pillText(960, 90, 'With a grown-up:', { size: 56, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: Math.min(pop(t, S('k04') - .05, .45), fade) });
      const items = [['pancakes', pancakeIcon()], ['game night', gameIcon()], ['park picnic', picnicIcon()]];
      const t3 = W('k04', 'three') - .1, rank = [2, 3, 1], tr = [W('k04', 'rank') - .05, W('k04', 'them', 0) - .02, W('k04', 'together') + .05];
      items.forEach(([lab, ic], i) => {
        const q = pop(t, t3 + i * .32, .45); if (q <= 0) return;
        const x = 560 + i * 400;
        let g = chip(x, 236, 74, ic, q) + pillText(x, 360, lab, { size: 34, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) });
        const r = rank[i];
        g += num(x + 64, 178, r, prog(t, tr[r - 1], tr[r - 1] + .35, Ease.lin), 1.35);
        s += OP(fade, g);
      });
    }
    // the Steward's Seed Journal, page five (opens on the flip)
    const tFlip = sfxN('flip', S('k04'), En('k04'), [W('k04', 'page') - .05])[0];
    const j = pop(t, tFlip - .3, .6);
    if (j > 0) {
      const cover = 'M-344 -180Q-170 -206 0 -178Q170 -206 344 -180V196Q170 172 0 198Q-170 172 -344 196Z';
      let b = fl(cover, SHD2, 'opacity=".22" transform="translate(9 11)"') + fl(cover, PAL2.slate) + clipIn(cover, fl('M-360 -220H-120V220H-360Z', PAL2.slateLit) + fl('M120 -220H360V220H120Z', PAL2.slateDk));
      b += fl('M-330 170Q-170 146 0 172Q170 146 330 170L330 184Q170 160 0 186Q-170 160 -330 184Z', PAL2.paper3);
      b += fl('M-330 -170Q-170 -196 0 -168Q170 -196 330 -170V170Q170 146 0 172Q-170 146 -330 170Z', PAL2.milk);
      b += fl('M-40 -172Q-16 -170 0 -168V172Q-16 168 -40 170Z', PAL2.paper2) + fl('M0 -168Q14 -170 30 -172V170Q14 168 0 172Z', PAL2.paper) + fl('M-1.6 -168H1.6V172H-1.6Z', PAL2.paper3);
      b += txt(-166, -104, 'My Ranking', { size: 44, font: 'Caveat', weight: 700, fill: BROWN, stroke: false }) + txt(-166, -58, 'Ladder', { size: 44, font: 'Caveat', weight: 700, fill: BROWN, stroke: false });
      b += G(-166, 50, .5, PROP.ladderCard({ p: 1 }));
      [[-90], [-10], [70]].forEach(([y], i) => { b += num(76, y, i + 1, 1, 1.05) + `<path d="M116 ${y + 6}h${[170, 150, 130][i]}" stroke="${PAL2.paper3}" stroke-width="5" stroke-linecap="round"/>`; });
      b += txt(166, 136, 'page 5', { size: 40, font: 'Caveat', weight: 700, fill: TEAL, stroke: false });
      s += `<g transform="translate(1380 330) rotate(${f2((1 - Math.min(1, j)) * -8)}) scale(${f2(.72 * popScale(Math.min(1, j)))})">${b}</g>`;
      if (j > .6) s += pillText(1380, 92, 'Steward’s Seed Journal · page 5', { size: 38, font: 'Nunito', op: clamp((j - .6) / .3) }) + FX.sparkles(t, 1380, 330, 260, 7, 77);
    }
    return s;
  });
  // SC4 (k05): Sammy: not because you're scared, because God's got you (a slow push-in; God's light rises)
  cut(S('k05') - .25, t => {
    const c = camKF(t, [[S('k05') - .25, [1200, 740, 1.45]], [tGods - .3, [1238, 750, 1.52]], [En('k05') + .3, [1270, 755, 1.62]]]);
    let s = oakDay(t, c, chalCast(t));
    const gl = prog(t, tGods - .1, tGods + .7, Ease.out);
    if (gl > 0) s += `<g opacity="${f2(Math.min(1, gl * 1.5))}">${circ(1040, 250 - gl * 30, 170, 'url(#stGlow)', 'opacity=".55"')}${G(1040, 250 - gl * 30, 1.5 * popScale(Math.min(1, gl * 1.3)), godLight(1))}</g>` + (gl > .3 ? FX.sparkles(t, 1040, 240, 200, 8, 83, '#fff3c4') : '');
    return s;
  });

  // ═════════════ SEED RECAP: Sammy hops from acorn stone to acorn stone under the board ═════════════
  const ST = E5.at.recap.stones, BX = 960, SMS = 1.5;
  const LAND = sfxN('e5_hop', S('q00'), En('q12'), [S('q01') + 1.2, S('q04') + .1, S('q07') + .1, S('q10') + .1]);
  const tIn = S('q00') + 1.25;                               // Sammy lands on the first stone
  const HOPD = .45;
  const RQ = [
    { q: 'q01', pause: 'q02', a: 'q03', n: 'QUESTION 1', lines: ['What’s it called when there isn’t enough', 'of everything for everyone to have all they want?'], prompt: 'What’s it called?', bx: 1000, tailR: false },
    { q: 'q04', pause: 'q05', a: 'q06', n: 'QUESTION 2', lines: ['Could Hazel get all three of her wants', 'with two coins?'], prompt: 'Could she?', bx: 860, tailR: true },
    { q: 'q07', pause: 'q08', a: 'q09', n: 'QUESTION 3', lines: ['What happened to the widow’s', 'flour and oil?'], prompt: 'What happened?', bx: 1200, tailR: true },
  ];
  const qEnd = i => i < 2 ? S(RQ[i + 1].q) : En('q09') + .4;
  // where Sammy is: flying in, on a stone, or mid-hop (a .45 s arc that lands on the hop thump)
  function samAt(t) {
    if (t < tIn) {
      const u = clamp((t - (S('q00') - .3)) / (tIn - S('q00') + .3));
      return { x: lerp(-170, ST[0][0], Ease.out(u)), y: lerp(560, ST[0][1], Ease.io(u)) - Math.sin(u * Math.PI) * 50, air: true, i: 0 };
    }
    let i = 0; while (i < LAND.length && t >= LAND[i] - HOPD) i++;
    if (i > 0 && t < LAND[i - 1]) {
      const u = (t - (LAND[i - 1] - HOPD)) / HOPD, a = ST[i - 1], b = ST[i];
      return { x: lerp(a[0], b[0], Ease.sine(u)), y: lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 150, air: true, i };
    }
    return { x: ST[i][0], y: ST[i][1], air: false, i };
  }
  const tAll6 = W('q12', 'said') - .05, tShow = W('q12', 'show') - .05;
  function recapSammy(t) {
    const p = samAt(t);
    // anticipation before each take-off, a squash on each landing
    let sq = 0;
    LAND.concat([tIn]).forEach(L => { sq += -.1 * prog(t, L - HOPD - .18, L - HOPD - .02, Ease.sine) * (1 - prog(t, L - HOPD - .02, L - HOPD + .04)); sq += .12 * hop(t, L, .24, 1); });
    const inPause = RQ.some(r => between(t, S(r.pause) - .1, S(r.a))) || between(t, S('q11') - .1, S('q12'));
    const cheer = RQ.some(r => between(t, S(r.a), S(r.a) + 1.2));
    let pose = p.air ? 'fly' : 'stand', mood = 'happy', look = [.5, -.4], extra = {}, up = 0;
    if (!p.air) {
      if (inPause) { pose = 'raise'; mood = 'wonder'; look = [0, 0]; }
      else if (cheer) { mood = 'joy'; up = RQ.reduce((a, r) => a + hop(t, S(r.a) + .02, .36, 22), 0); }
      else if (between(t, S('q12') - .05, S('q12') + 4.3)) { mood = 'excited'; look = [-.4, -.5]; }
      else if (between(t, tAll6, tShow - .2)) { pose = 'raise'; mood = 'joy'; extra = { sx: 1.05 }; up = hop(t, tAll6 + .05, .4, 16); }
      else if (t >= tShow - .2) { mood = 'happy'; extra = { lid: .5, blush: 1, tilt: Math.sin((t - tShow) * 16) * 7 * (1 - prog(t, tShow + .4, tShow + 1.0)) }; look = [0, .3]; }
    }
    const f = p.i >= 4 && !p.air ? -1 : 1;
    if (f < 0 && !inPause && look[0] > 0) look = [-look[0], look[1]];
    return A('sammy', t, Object.assign({ coin: false, x: p.x, y: p.y - up, s: SMS, f, sy: 1 - sq, pose, mood, look, wind: p.air ? .9 : undefined }, extra));
  }
  function stones(t) {
    const p = samAt(t), squash = [0, 0, 0, 0, 0];
    LAND.forEach((L, k) => { squash[k + 1] = hop(t, L, .26, 1); });
    squash[0] = hop(t, tIn, .26, 1);
    return E5.acornStones(t, { lit: p.air ? -1 : p.i, squash });
  }
  // the questions and answers, chalked on the board
  function recapBoard(t) {
    let s = '';
    const i = RQ.findIndex((r, k) => t >= S(r.q) - .3 && t < qEnd(k) - .25);
    if (i < 0) {
      const w = pop(t, S('q00') + .5, .6) * (1 - prog(t, S('q01') + 1.0, S('q01') + 1.4));
      if (w > 0) s += OP(Math.min(1, w), txt(BX, 430, 'Let’s remember!', { size: 80, font: 'Caveat', weight: 700, fill: CHALK, stroke: false }));
      return s;
    }
    const r = RQ[i], p = pop(t, S(r.q) - .2, .5), out = 1 - prog(t, qEnd(i) - .55, qEnd(i) - .25);
    let b = txt(BX, 232, r.n, { size: 36, font: 'Nunito', weight: 900, fill: CHALKY, stroke: false, ls: 5 });
    b += txt(BX, 312, r.lines[0], { size: 62, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 1300 }) + txt(BX, 384, r.lines[1], { size: 62, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 1300 });
    const pa = B(r.pause), fr = clamp((t - pa.start) / (pa.end - pa.start));
    if (t > pa.start - .15 && t < S(r.a)) b += sayBubble(r.bx, 530, r.prompt, fr, pop(t, pa.start - .15, .4), { tailR: r.tailR });
    const a = pop(t, S(r.a) - .1, .5);
    if (a > 0) {
      const k = popScale(Math.min(1, a));
      if (i === 0) {
        b += `<g transform="translate(${BX} 522) scale(${f2(k)})">${G(-250, -10, 1.35, ICON.scarcity(1))}${txt(70, 34, 'Scarcity!', { size: 104, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
        b += OP(prog(t, S(r.a) + .45, S(r.a) + .9), txt(BX, 640, 'not enough of everything for everyone', { size: 40, font: 'Nunito', weight: 800, fill: CHALK, stroke: false, max: 1060 }));
      } else if (i === 1) {
        b += `<g transform="translate(540 510) scale(${f2(k)})">${txt(0, 30, 'Nope!', { size: 96, font: 'Fraunces', weight: 900, fill: CHALKY, stroke: false })}</g>`;
        const t6 = W('q06', 'six') - .05, t2 = W('q06', 'two') - .05;
        for (let c = 0; c < 6; c++) { const q = prog(t, t6 + c * .11, t6 + c * .11 + .3, EB); if (q > 0) b += G(820 + c * 58, 486, q, coin(0, 0, 24)); }
        b += OP(prog(t, W('q06', 'plans') - .2, W('q06', 'plans') + .2), txt(965, 566, '6 coins of plans', { size: 46, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 380 }));
        b += OP(prog(t, t2 - .1, t2 + .3), txt(1218, 500, 'vs', { size: 46, font: 'Caveat', weight: 700, fill: CHALKY, stroke: false }));
        for (let c = 0; c < 2; c++) { const q = prog(t, t2 + c * .14, t2 + c * .14 + .3, EB); if (q > 0) b += G(1330 + c * 58, 486, q, coin(0, 0, 24, { glow: .4 })); }
        b += OP(prog(t, W('q06', 'coins', 2) - .2, W('q06', 'coins', 2) + .2), txt(1359, 566, '2 coins', { size: 46, font: 'Caveat', weight: 700, fill: CHALK, stroke: false }));
        const ch = pop(t, W('q06', 'choose') - .15, .45);
        if (ch > 0) b += `<g transform="translate(880 640) scale(${f2(popScale(Math.min(1, ch)))})">${G(-170, -14, .62, ICON.ladder(1))}${txt(30, 18, 'Choose one!', { size: 58, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
      } else {
        b += `<g transform="translate(${BX} 520) scale(${f2(k)})">${G(-480, -10, 1.15, jarIcon())}${txt(0, 28, 'They never ran out!', { size: 80, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false, max: 760 })}${G(480, -10, 1.15, jugIcon())}</g>`;
        const te = W('q09', 'enough') - .15, td = W('q09', 'every') - .05;
        b += OP(prog(t, te, te + .35), txt(BX - 110, 650, 'enough every day', { size: 46, font: 'Caveat', weight: 700, fill: CHALK, stroke: false }));
        for (let c = 0; c < 3; c++) { const q = prog(t, td + c * .16, td + c * .16 + .35, EB); if (q > 0) b += G(BX + 110 + c * 74, 634, q * .85, sunIcon()); }
      }
      b += FX.sparkles(t, BX, 540, 420, 9, 71 + i, '#fff3c4');
    }
    s += OP(Math.min(p, out), b);
    return s;
  }
  // the Seed from the Past: the six traits of good money (Episode 2)
  const P6 = sfxN('pop', S('q12') - .1, S('q12') + 4.2, ['durable', 'portable', 'divisible', 'uniform', 'limited', 'accepted'].map(w => W('q12', w)));
  function seedBoard(t) {
    let b = OP(pop(t, S('q10') - .1, .5), txt(BX, 232, 'A SEED FROM THE PAST', { size: 36, font: 'Nunito', weight: 900, fill: CHALKY, stroke: false, ls: 5 }));
    const qOut = 1 - prog(t, S('q12') - .35, S('q12') - .05);
    const ep = pop(t, W('q10', 'past') - .2, .5);
    if (ep > 0 && qOut > 0) b += OP(qOut, `<g transform="translate(${BX - 470} 420) rotate(-4) scale(${f2(popScale(Math.min(1, ep)))})">${card2(180, 200, 10)}${txt(0, -58, 'Episode 2', { size: 30, font: 'Nunito', weight: 900, fill: TEAL, stroke: false })}${coin(0, 12, 40, { glow: .3 })}</g>`);
    const qq = pop(t, W('q10', 'can') - .2, .5);
    if (qq > 0 && qOut > 0) b += OP(Math.min(qq, qOut), txt(BX + 110, 372, 'Can you name one of the six', { size: 62, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 760 }) + txt(BX + 110, 444, 'traits of good money?', { size: 62, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 760 }));
    const pa = B('q11');
    if (t > pa.start - .15 && t < S('q12')) b += sayBubble(1380, 585, 'Name one!', clamp((t - pa.start) / (pa.end - pa.start)), pop(t, pa.start - .15, .4), { tailR: true });
    // the six traits pop in one by one, on the pops (Sammy at top speed)
    PROP.TRAITS.forEach((n, k) => {
      const q = prog(t, P6[k] - .05, P6[k] + .35, Ease.lin);
      if (q > 0) b += PROP.trait(n, 410 + k * 220, 420, .82, { pop: q, label: true, labelFill: CHALK });
    });
    const a6 = pop(t, tAll6, .45);
    if (a6 > 0) b += `<g transform="translate(${BX} 636) rotate(-3) scale(${f2(popScale(Math.min(1, a6)))})">${txt(0, 0, 'All six!', { size: 76, font: 'Caveat', weight: 700, fill: GOLD, stroke: false })}</g>` + FX.sparkles(t, BX, 600, 260, 7, 85, '#fff3c4');
    const ok = SFX('correct', S('q12'), En('q12') + .5)[0];
    if (ok && t > ok && t < ok + 1.6) b += FX.sparkles(t, BX, 440, 560, 10, 87, '#fff3c4');
    return b;
  }
  const recapScene = (t, c, board) => world(c, [[1, P('recap') + board + stones(t) + recapSammy(t)]]);
  trans(S('q00'), 'leaf', 1.1, { seed: 53 });
  const R2 = LAND[3] - HOPD - .1;                             // cut on the action: the last hop starts the next shot
  const breathe = [];
  RQ.forEach(r => { breathe.push([S(r.pause) - .4, [960, 540, 1.0]], [S(r.pause) + 1.2, [956, 536, 1.035]], [S(r.a) + .5, [960, 540, 1.0]]); });
  // R1: one breathing wide shot of the stage for the three questions
  cut(S('q00'), t => recapScene(t, camKF(t, [[S('q00'), [960, 540, 1.0]], ...breathe.filter(k => k[0] < R2)]), recapBoard(t)));
  // R2: follow the last hop, ease back to the whole board for the six traits, then in on "Show-off."
  cut(R2, t => recapScene(t, camKF(t, [[R2, [1500, 740, 1.45]], [LAND[3] + .1, [1640, 730, 1.45]], [LAND[3] + 1.9, [960, 540, 1.0]], [S('q11') - .4, [960, 540, 1.0]], [S('q11') + 1.2, [956, 536, 1.035]], [S('q12') + .3, [960, 540, 1.0]], [tAll6 - .1, [960, 540, 1.0]], [tShow - .4, [1590, 700, 1.5]], [En('q12') + 1, [1600, 700, 1.52]]]), seedBoard(t)));

  // ═════════════ MEMORY VERSE SONG: Philippians 4:19, a march in C at 104 BPM (the hill by the Old Oak) ═════════════
  const BEAT = 60 / 104, M0 = S('m00');
  // [text with a row break ' / ', who leads, fallback start (s after m00), fallback length] (the lyric captions' text)
  const SONG = [
    ['But my God shall supply!', 'sammy', 4.038, 4.965],
    ['My God shall supply!', 'all', 8.942, 4.677],
    ['All your need, all your need!', 'sammy', 13.846, 4.677],
    ['According to His riches / in glory by Christ Jesus!', 'all', 18.173, 9.292],
    ['Philippians four, nineteen!', 'sammy', 27.404, 4.677],
    ['Philippians four, nineteen!', 'all', 32.019, 5.254],
  ];
  let _times = null, _lines = null;
  function songTimes() {
    if (_times) return _times;
    const sw = (TL.sungwords || []).filter(l => l.beat === 'm00');
    _times = SONG.map(([raw, who, fs, fd], i) => {
      const rows = raw.split(' / ').map(r => r.split(' ')), words = rows.flat(), l = sw[i];
      let start, end, at;
      if (l && l.words.length === words.length) { start = l.start; end = l.end; at = l.words; }
      else { start = M0 + fs; end = start + fd; at = words.map((w, k) => start + fd * .8 * k / words.length); }
      return { who, rowsW: rows, words, rows: rows.length, start, end, at };
    });
    return _times;
  }
  // layout (measured only once the fonts are ready; cached then): every row fits 1000 px
  function songLines() {
    if (_lines) return _lines;
    const L = songTimes().map(T => {
      let size = 64;
      const gapW = sz => textW(' ', sz, 'Fraunces', 900) + sz * .2;
      for (const r of T.rowsW) { const w = r.reduce((a, x) => a + textW(x, 64, 'Fraunces', 900), 0) + gapW(64) * (r.length - 1); if (w > 1000) size = Math.min(size, 64 * 1000 / w); }
      const sp = gapW(size), pos = []; let wi = 0;
      const rowW = T.rowsW.map((r, ri) => {
        const ww = r.map(w => textW(w, size, 'Fraunces', 900)), total = ww.reduce((a, b) => a + b, 0) + sp * (r.length - 1);
        let x = 960 - total / 2;
        r.forEach((w, k) => { pos[wi++] = { row: ri, x, cx: x + ww[k] / 2, w: ww[k] }; x += ww[k] + sp; });
        return total;
      });
      return Object.assign({}, T, { size, pos, rowW });
    });
    if (fontsReady()) _lines = L;
    return L;
  }
  function songLineAt(t) {
    const L = songLines(); let cur = null;
    for (let i = 0; i < L.length; i++) { const nxt = L[i + 1] ? L[i + 1].at[0] - .5 : Infinity; if (t >= L[i].at[0] - .6 && t < Math.min(nxt, L[i].end + .9)) cur = L[i]; }
    return cur;
  }
  // the karaoke panel: deep-brown printed panel, words light up as sung, an acorn hops from word to word
  function songLyrics(t) {
    const cur = songLineAt(t);
    if (!cur) return '';
    const { words, pos, size, rows, rowW, at } = cur;
    const base = rows === 1 ? [1004] : [906, 1002];
    const maxW = Math.max(...rowW), y0 = base[0] - size * .9 - 20, y1 = base[rows - 1] + size * .3 + 18;
    const fi = prog(t, at[0] - .6, at[0] - .25) * (1 - prog(t, cur.end + .5, cur.end + .9));
    if (fi <= 0) return '';
    const px0 = 960 - maxW / 2 - 54, pw = maxW + 108, ph = y1 - y0, prx = Math.min(60, ph / 2);
    let g = fl(rr(px0, y0, pw, ph, prx), '#2e1d14', 'opacity=".88"') + `<path d="${rr(px0 + 7, y0 + 7, pw - 14, ph - 14, prx - 7)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4" opacity=".7"/>`;
    let curW = -1; words.forEach((w, i) => { if (t >= at[i] - .06) curW = i; });
    const lit = cur.who === 'sammy' ? PAL2.coralLit : PAL2.honey, unlit = PAL2.milk;
    for (let ri = 0; ri < rows; ri++) {
      let tx = `<text y="${base[ri]}" font-family="Fraunces" font-weight="900" font-size="${f1(size)}">`;
      words.forEach((w, i) => { if (pos[i].row === ri) tx += `<tspan x="${f1(pos[i].x)}" fill="${i <= curW ? lit : unlit}">${esc(w)} </tspan>`; });
      g += tx + `</text>`;
    }
    g += pillText(960, y0 - 58, cur.who === 'sammy' ? '♪ Sammy ♪' : '♪ Everyone! ♪', { size: 36, font: 'Nunito', bg: DEEP, col: cur.who === 'sammy' ? PAL2.coralLit : PAL2.honey, pad: 48 });
    const k = Math.max(0, curW), nx = Math.min(words.length - 1, k + 1);
    const t0 = curW >= 0 ? at[k] : at[0] - .5, t1 = curW >= 0 && curW + 1 < words.length ? at[curW + 1] : cur.end;
    const u = clamp((t - t0) / Math.max(.15, t1 - t0)), glide = Ease.sine(clamp((u - .5) / .5));
    const p0 = pos[curW >= 0 ? k : 0], p1 = curW >= 0 && curW + 1 < words.length ? pos[nx] : p0;
    let bx, by, aop = 1;
    if (p0.row === p1.row) { bx = lerp(curW >= 0 ? p0.cx : p0.cx - 110, p1.cx, glide); by = base[p0.row] - size * .88 - Math.sin(Math.PI * glide) * 30; }
    else { const q = glide < .5 ? glide * 2 : (glide - .5) * 2, pp = glide < .5 ? p0 : p1; bx = pp.cx; by = base[pp.row] - size * .88 - (glide < .5 ? q : 1 - q) * 26; aop = glide < .5 ? 1 - q : q; }
    g += `<g transform="translate(${f1(bx)} ${f1(by - 4)}) scale(.3)" opacity="${f2(aop)}">${acorn(0, 0, 1)}</g>`;
    return OP(fi, g);
  }
  // a sawn stump for Sammy to sing from ((x, y) = the middle of its top face)
  function stump(x, y, w = 180, h = 100) {
    const ry = w * .17, body = `M${-w / 2} 0V${h - 10}Q${-w / 2 - 26} ${h + 6} ${-w / 2 - 34} ${h + 8}H${w / 2 + 34}Q${w / 2 + 26} ${h + 6} ${w / 2} ${h - 10}V0Z`;
    let g = `<g transform="translate(${f1(x)} ${f1(y)})">${shadow(0, h + 4, w * .72, 16, .6)}` + fl(body, PAL2.wood);
    g += clipIn(body, fl(`M${-w / 2 - 40} -10H${f1(-w * .26)}V${h + 20}H${-w / 2 - 40}Z`, lt(PAL2.wood, .14)) + fl(`M${f1(w * .2)} -10H${w / 2 + 40}V${h + 20}H${f1(w * .2)}Z`, dk(PAL2.wood, .2)));
    g += ell(0, 3, w / 2, ry, dk(PAL2.woodLit, .2)) + ell(0, 0, w / 2 - 3, ry - 3, PAL2.woodLit);
    g += `<ellipse rx="${f1(w * .33)}" ry="${f1(ry * .64)}" fill="none" stroke="${dk(PAL2.woodLit, .16)}" stroke-width="2.6"/><ellipse rx="${f1(w * .17)}" ry="${f1(ry * .33)}" fill="none" stroke="${dk(PAL2.woodLit, .16)}" stroke-width="2.6"/>`;
    return g + `</g>`;
  }
  const SG = { grandpa: 330, hazel: 820, benny: 1090, sammy: 1400, y: 900, top: 800, bs: .95 };
  // everyone marches in place on the beat (feet down on each beat); "by Christ Jesus!" is sung still, hands folded
  function songCast(t) {
    const L = songLines(), l4 = L[3];
    const bph = Math.max(0, (t - M0) / BEAT), step = Math.abs(Math.sin(Math.PI * bph));
    const rev = t >= l4.at[7] - .12 && t < l4.end - .35;
    const marching = t > M0 + .4 && t < En('m00') - .3 && !rev;
    const line = songLineAt(t), singing = line && t >= line.at[0] - .3 && t < line.end + .15;
    const solo = singing && line.who === 'sammy';
    const up = marching ? step * 8 : 0, tm = (t - M0) * .6806, td = (t - M0) * .3889;
    let s = '';
    s += A('grandpa', t, { x: SG.grandpa, y: SG.y - up * .4, s: .85, smile: true, lid: rev ? .75 : .3, headDy: marching ? step * 5 : 2, look: solo ? [.7, -.2] : [.3, -.1] });
    s += A('hazel', t, { t: tm, x: SG.hazel, y: SG.y - up, pose: rev ? 'pray' : marching ? 'march' : 'clip', mood: rev ? 'happy' : 'joy', look: solo ? [.8, -.3] : [.2, -.1] });
    s += A('benny', t, { t: rev ? t : td, x: SG.benny, y: SG.y - up, s: SG.bs, f: -1, pose: rev ? 'pray' : marching ? 'drum' : 'idle', mood: rev ? 'pray' : 'joy', look: solo ? [-.8, -.4] : [-.2, -.1] });
    s += drum(SG.benny - 62 * SG.bs, SG.y - up - 84 * SG.bs, SG.bs * .9);
    s += stump(SG.sammy, SG.top, 180, 100);
    s += A('sammy', t, { coin: false, x: SG.sammy, y: SG.top + 6 - (marching ? step * (solo ? 12 : 7) : 0), s: 1.12, f: -1, pose: singing && !rev ? 'sing' : 'stand', notes: solo, mood: rev ? 'pray' : 'joy', look: [-.3, -.1] });
    if (singing && !solo && !rev) s += FX.notes(t, line.at[0], 1500, 700, 3, 40);
    return s;
  }
  // the hill: the Old Oak's bright morning landscape without the tree, with tufts and flowers in front
  const HILL_FRONT = (() => {
    let g = '';
    [[90, 1010, 1.2, 3], [300, 1040, 1, 7], [560, 1000, .9, 11], [1240, 1030, 1.1, 5], [1500, 1010, .9, 9], [1700, 1045, 1.2, 13], [1860, 1000, 1, 2]].forEach(([x, y, s, seed]) => g += GEO.tuft(x, y, s, { seed }));
    [[200, 990, 9, PAL2.coralLit], [470, 1030, 8, PAL2.milk], [660, 1050, 8, PAL2.honeyLit], [1350, 1060, 9, PAL2.roseLit], [1620, 990, 8, PAL2.milk], [1790, 1030, 9, PAL2.coralLit]].forEach(([x, y, r, col]) => g += GEO.flower(x, y, r, col, { center: PAL2.ochre }));
    return g;
  })();
  const hillShot = (t, c, inner, over = '') => world(c, [[.4, P('oak_back')], [1, inner + HILL_FRONT]]) + over;
  const sgB = songTimes()[2].at[0] - .65, sgC = songTimes()[4].at[0] - .65;
  trans(S('m00'), 'leaf', 1.1, { seed: 55 });
  // SG1: the intro (title card) and the first two lines
  cut(S('m00'), t => {
    const c = camKF(t, [[M0, [960, 560, 1.0]], [M0 + 3.0, [960, 560, 1.0]], [songTimes()[0].at[0] - .2, [958, 640, 1.08]], [songTimes()[1].end, [944, 650, 1.15]], [sgB, [946, 652, 1.16]]]);
    let s = hillShot(t, c, songCast(t));
    const ti = env(t, M0 + .3, M0 + 4.0, .5, .5);
    if (ti > 0) s += OP(ti, FX.parch(960, 280, 760, 190, txt(0, -24, 'MEMORY VERSE SONG', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4 }) + txt(0, 48, 'Philippians 4:19', { size: 70, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }), pop(t, M0 + .3, .6)));
    s += pillText(960, 92, 'Philippians 4:19', { size: 44, op: pop(t, M0 + 3.7, .5) });
    return s + songLyrics(t);
  });
  // SG2: Sammy's "All your need!" up close, then everyone: a golden glow on "glory", stillness on "Christ Jesus"
  trans(sgB, 'fade', .7);
  cut(sgB, t => {
    const l4 = songLines()[3], t4 = songTimes()[3].at[0];
    const c = camKF(t, [[sgB, [1330, 700, 1.45]], [t4 - .5, [1336, 704, 1.47]], [t4 + 1.4, [980, 740, 1.1]], [sgC, [972, 736, 1.12]]]);
    const gl = prog(t, l4.at[5] - .2, l4.at[5] + 1.2, Ease.sine) * (1 - prog(t, l4.end - .2, l4.end + 1.0, Ease.sine));
    let over = '';
    if (gl > 0) over = `<g opacity="${f2(gl)}"><circle cx="960" cy="150" r="640" fill="url(#stGlow)" opacity=".5"/>${[-2, -1, 0, 1, 2].map(k => fl(`M${960 + k * 40} 60L${960 + k * 230 - 90} 1080H${960 + k * 230 + 90}Z`, '#fff4c8', 'opacity=".1"')).join('')}</g>` + FX.sparkles(t, 960, 380, 620, 10, 93, '#fff3c4');
    let s = hillShot(t, c, songCast(t), over);
    s += pillText(960, 92, 'Philippians 4:19', { size: 44 });
    return s + songLyrics(t);
  });
  // SG3: "Philippians four, nineteen!" twice (the reference builds on the words), then the verse card
  trans(sgC, 'fade', .7);
  const KJV = 'But my God shall supply all your need according to his riches in glory by Christ Jesus.';
  cut(sgC, t => {
    const L = songLines(), l5 = L[4].at, l6 = L[5].at, vAt = L[5].end + .25;
    const c = camKF(t, [[sgC, [960, 630, 1.05]], [vAt - .4, [960, 622, 1.06]], [vAt + .8, [960, 520, 1.0]]]);
    let s = hillShot(t, c, songCast(t));
    const gone = 1 - prog(t, vAt - .4, vAt);
    if (gone > 0) {
      const hit = tt => { const a = t - tt; return a < 0 ? 0 : a < .45 ? EB(a / .45) : 1; };
      const bump = tt => { const a = t - tt; return a < 0 || a > .5 ? 0 : Math.sin(a / .5 * Math.PI) * .12; };
      const pv = hit(l5[0]), n1 = hit(l5[1]), n2 = hit(l5[2]), bm = [bump(l6[0]), bump(l6[1]), bump(l6[2])];
      const big = (x, y, str, size) => print2(x, y, str, { size, font: 'Fraunces', weight: 900, fill: BROWN, under: PAL2.ochre, underOp: 1, off: size * .05 });
      let g = '';
      if (pv > 0) g += `<g transform="translate(960 230) scale(${f2(pv * (1 + bm[0]))})">${pillText(0, 0, 'PHILIPPIANS', { size: 60, ls: 6 })}</g>`;
      if (n1 > 0) g += `<g transform="translate(850 400) scale(${f2(n1 * (1 + bm[1]))}) rotate(-4)">${big(0, 46, '4', 150)}</g>` + OP(clamp(n2 * 2), big(960, 436, ':', 130));
      if (n2 > 0) g += `<g transform="translate(1100 400) scale(${f2(n2 * (1 + bm[2]))}) rotate(4)">${big(0, 46, '19', 150)}</g>`;
      s += OP(gone, g);
    }
    // the memory verse (KJV, exact) and its meaning in kid words
    const v = pop(t, vAt, .6);
    if (v > 0) s += pillText(960, 112, 'MEMORY VERSE', { size: 40, font: 'Nunito', ls: 4, col: TEAL, op: v }) + FX.verse(960, 300, 1300, KJV, 'Philippians 4:19', v, undefined, { size: 50 }) + (v > .5 ? FX.sparkles(t, 960, 300, 520, 8, 95, '#fff3c4') : '');
    const kw = pop(t, vAt + 1.0, .6);
    if (kw > 0) s += FX.parch(960, 560, 1140, 150, txt(0, -16, 'God will give you everything you truly need,', { size: 40, font: 'Nunito', weight: 800, fill: INK, stroke: false, max: 1060 }) + txt(0, 38, 'from His never-ending riches.', { size: 40, font: 'Nunito', weight: 800, fill: INK, stroke: false, max: 1060 }), kw);
    return s + (t < vAt + .6 ? songLyrics(t) : '');
  });

  // ═════════════ OPEN LOOP: the town square, next morning (Felix's Get Rich Quick Kit) ═════════════
  const SQ = { benny: 720, felix0: 1330, felix1: 1120, y: 1010, cart: 1560, cs: .88 };
  const tVel = sfxN('e5_velvet', S('e00'), En('e00'), [S('e00') + .6])[0];
  const tFw = sfxN('e5_fireworks', S('e00'), En('e00'), [S('e00') + 1.0])[0];
  const BURST = [0, .35, .75, 1.05].map(d => tFw + d);
  const tStop = BURST[0];                                     // Benny freezes mid-step on the first burst
  const tTurn = S('e00') + 2.3;                               // Felix spots Benny and sidles over
  const tFast = W('e03', 'fast') - .05, tClink = sfxN('clinks1', S('e04'), En('e04'), [S('e04') + 1.3])[0];
  function squareSet(t, c, inner) { return world(c, [[.35, P('sq_back')], [.75, ''], [1, P('sq_mid') + SETS.squareLive(t) + inner], [1.25, P('sq_front')]]); }
  function felixX(t) { return lerp(SQ.felix0, SQ.felix1, prog(t, tTurn, tTurn + .8, Ease.io)) - 60 * prog(t, S('e03') - .1, S('e03') + .4, Ease.out); }
  function squareCast(t) {
    let s = '';
    // the fireworks behind the cart (mid-tone colours so they read on the pale sky)
    const FWP = [[1340, 250, PAL2.verm], [1730, 200, PAL2.plum], [1540, 320, PAL2.tealDk], [1850, 300, PAL2.coralDk]];
    BURST.forEach((tb, k) => { const p = (t - (tb - .27)) / .9; if (p > 0 && p < 1) s += PROP.firework({ x: FWP[k][0], y: FWP[k][1], s: 1.5, p, col: FWP[k][2] }); });
    const cs = SQ.cs, kitX = SQ.cart + 62 * cs, top = SQ.y - 250 * cs;
    s += cart({ x: SQ.cart, y: SQ.y, s: cs, t, noSwing: true, noPlacard: true });
    s += PROP.richKit({ x: kitX, y: top + 2, s: .82, cloth: prog(t, tVel - .05, tVel + .36, Ease.lin), t });
    s += E5.goldBunting(SQ.cart - 290 * cs, SQ.y - 600 * cs, SQ.cart + 300 * cs, SQ.y - 600 * cs, t);
    if (t > tVel + .2 && t < tVel + 2.2) s += FX.sparkles(t, kitX, top - 60, 120, 6, 31, '#fff3c4');
    // Felix: rubs his paws, whips the cloth away (a flourish), turns to Benny and pitches; leans in for "act FAST!"
    const fx = felixX(t);
    let fp = 'rub', fm = 'sly', ff = 1, ftilt = 0;
    if (t >= tVel - .08) fp = 'flip';
    if (t >= tTurn) { ff = -1; fp = 'idle'; fm = 'happy'; }
    if (t >= S('e01') - .1) fp = 'shrug';
    if (t >= W('e01', 'opportunity') - .1) fp = 'flip';
    if (t >= W('e01', '5') - .2) { fp = 'present'; fm = 'sly'; }
    if (t >= S('e02') - .1) { fp = 'present'; fm = 'smug'; }
    if (t >= S('e03') - .1) { fp = 'lean'; fm = 'sly'; ftilt = -6 * prog(t, S('e03'), S('e03') + .4); }
    if (t >= En('e03') + .3) { fp = 'idle'; fm = 'smug'; ftilt = 0; }
    const fb = hop(t, tTurn, .4, 6) + hop(t, tTurn + .4, .4, 6);
    s += A('felix', t, { x: fx, y: SQ.y - fb, f: ff, pose: fp, mood: fm, tilt: ftilt, look: ff < 0 ? [.6, 0] : [.5, .2] });
    // the pitch placard (world space, so its lettering never mirrors): 5 COINS IN -> 500 OUT!
    // held up on a stick from Felix's paw, the card out to the side, above both heads (clear of Felix's face)
    const pl = pop(t, W('e01', '5') - .2, .45) * (1 - prog(t, S('e03') - .3, S('e03') + .05));
    if (pl > 0) {
      const hx = fx - 104, hy = SQ.y - 170, o5 = pop(t, W('e01', '500') - .15, .4), cx = -108, cy = -225;
      let g = `<path d="M0 44V${cy - 60}" stroke="${PAL2.woodDk}" stroke-width="9" stroke-linecap="round"/>`;
      g += `<g transform="translate(${cx} ${cy})">` + fl(rr(-128, -75, 256, 150, 14), SHD2, 'opacity=".2" transform="translate(7 9)"') + fl(rr(-128, -75, 256, 150, 14), BROWN) + fl(rr(-120, -67, 240, 134, 9), CREAM) + `<path d="${rr(-113, -60, 226, 120, 6)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
      g += txt(0, -29, '5 COINS IN', { size: 32, font: 'Nunito', weight: 900, fill: INK, stroke: false, ls: 1 });
      if (o5 > 0) g += `<g transform="translate(0 31) scale(${f2(popScale(Math.min(1, o5)))})">${txt(0, 18, '500 OUT!', { size: 52, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, stroke: false, max: 220 })}</g>`;
      g += `</g>`;
      s += `<g transform="translate(${f1(hx)} ${f1(hy)}) scale(${f2(popScale(Math.min(1, pl)))})">${g}</g>` + (o5 > .5 ? FX.sparkles(t, hx + cx, hy + cy, 150, 6, 35, '#fff3c4') : '');
    }
    // the hourglass on "act FAST!" (the sand runs)
    const hg = pop(t, tFast - .1, .4) * (1 - prog(t, S('e04') - .1, S('e04') + .2));
    if (hg > 0) s += G(fx - 40, SQ.y - 380, popScale(Math.min(1, hg)) * 1.1, ICON.hourglass(1), Math.sin(t * 6) * 6);
    // Benny: strolls in whistling, freezes mid-step on the burst, gawps; "Five... HUNDRED?"
    const walkU = prog(t, S('e00') - .5, tStop, Ease.lin);
    const bx = lerp(380, SQ.benny, walkU), walking = t < tStop;
    let bp = walking ? 'whistle' : 'idle', bm = walking ? 'happy' : 'surprised', sy = 1, bl = walking ? [.3, -.2] : [.7, -.4], rot = 0;
    if (walking) rot = Math.sin(t * 9) * 3;
    else sy = 1 + .07 * prog(t, tStop, tStop + .12) * (1 - prog(t, tStop + .3, tStop + .6)) ;
    if (t >= S('e01') - .1) { bl = look(bx, 1, felixX(t), -.2); bm = 'surprised'; }
    if (t >= W('e01', '5') - .1) bl = [.7, -.5];
    if (t >= S('e02') - .05) { bm = 'surprised'; bl = [.7, -.5]; }
    const tHun = S('e02') + .75;
    if (t >= tHun - .05 && t < En('e02') + .35) { bp = 'excited'; sy = 1 + .1 * hop(t, tHun, .5, 1); }
    if (t >= S('e03') - .1) { bp = 'idle'; bm = 'worried'; bl = look(bx, 1, felixX(t), -.2); }
    if (t >= S('e04')) {
      bm = 'worried';
      bl = t < S('e04') + .65 ? [.8, -.15] : t < tClink + .65 ? [.35, .8] : [0, 0];
    }
    const bob = walking ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    s += A('benny', t, { x: bx, y: SQ.y - bob, s: .95, sy, rot, pose: bp, mood: bm, look: bl });
    // his coin pouch at the hip (under the idle paw); it jiggles and clinks when he squeezes it
    const jig = hop(t, tClink - .06, .3, 1);
    s += PROP.coinPouch5({ x: bx + 58 * .95, y: SQ.y - 70 * .95 - bob - jig * 6, s: .7, rot: Math.sin(t * 30) * 8 * jig, coins: 2 });
    if (t > tClink && t < tClink + .9) s += FX.sparkles(t, bx + 58, SQ.y - 92, 34, 3, 37, '#fff3c4');
    return s;
  }
  trans(S('e00'), 'leaf', 1.1, { seed: 57 });
  // SQ1 (e00): the cloth whips off, small fireworks; Benny strolls in and freezes
  const sq2 = W('e01', 'opportunity') - .3;
  cut(S('e00'), t => squareSet(t, camKF(t, [[S('e00'), [1180, 590, 1.0]], [tStop + .3, [1170, 600, 1.0]], [sq2, [1110, 650, 1.08]]]), squareCast(t)));
  // SQ2 (e01-e03): the pitch, a two-shot; a slow push-in as Felix leans in for "act FAST!"
  cut(sq2, t => squareSet(t, camKF(t, [[sq2, [900, 740, 1.4]], [S('e03') - .1, [910, 746, 1.45]], [S('e04'), [900, 740, 1.58]]]), squareCast(t)));
  // SQ3 (e04): close on Benny: his eyes go to the kit, down to the pouch (clink), then to us, torn
  cut(S('e04'), t => squareSet(t, camKF(t, [[S('e04'), [740, 800, 2.0]], [S('e04') + .6, [740, 800, 2.0]], [tClink - .1, [748, 872, 2.0]], [tClink + .6, [748, 872, 2.0]], [tClink + 1.3, [736, 792, 2.05]]]), squareCast(t)));

  // ═════════════ NEXT TIME on LITTLE OAK: glimpses of Episode 6, "Opportunity Cost: The Hidden Price Tag" ═════════════
  const N_G2 = S('n02') - .16, N_G3 = S('n03') - .17;
  // the ribbon banner swoops in on the pop, then stays at the top through the glimpses
  function ribbon(t) {
    const a = t - (S('e05') + .02); if (a < 0) return '';
    const u = Ease.out(clamp(a / 1.0)), set = EB(clamp((a - .55) / .5));
    const x = lerp(-560, 960, u), y = lerp(-80, 74, u) - Math.sin(u * Math.PI) * 40, rot = lerp(-14, 0, u) + (1 - set) * 2;
    const w = 860, h = 96;
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
    const tl = k => { const e = k * w / 2, d = `M${e + k * 60} -30L${e - k * 10} -30L${e - k * 10} 50L${e + k * 60} 50L${e + k * 34} 10Z`; return fl(d, PAL2.ochre) + clipIn(d, fl(`M${e - 80} 12H${e + 80}V60H${e - 80}Z`, PAL2.ochreDk)); };
    s += tl(-1) + tl(1) + fl(rr(-w / 2 + 8, -h / 2 + 10, w, h, 14), SHD2, 'opacity=".24"');
    s += fl(rr(-w / 2, -h / 2, w, h, 14), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2, -h / 2, w, h - 6, 14), PAL2.tealDk) + fl(rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8), PAL2.milk) + `<path d="${rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 9)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    const w1 = textW('NEXT TIME on ', 36, 'Nunito', 900, 3), w2 = textW('LITTLE OAK', 54, 'Fraunces', 900, 2), x0 = -(w1 + w2) / 2;
    s += txt(x0, 13, 'NEXT TIME on', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, anchor: 'start', ls: 3 }) + txt(x0 + w1, 19, 'LITTLE OAK', { size: 54, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, anchor: 'start', ls: 2 });
    s += `<g transform="translate(${-w / 2 + 2} -2) rotate(-20) scale(.18)">${leafEmblem(1)}</g>`;
    return s + `</g>`;
  }
  // the glimpses' frame: letterbox bars and a thin gold line (no vignette)
  const filmFrame = () => FX.letterbox(1) + `<rect x="0" y="110" width="1920" height="860" fill="none" stroke="${PAL2.ochre}" stroke-width="3" opacity=".55"/>`;
  const labShot = (c, inner) => world(c, [[.85, P('lab_back')], [1, P('lab_bench') + inner]]);
  trans(S('e05'), 'dip', .8, { col: '#1a0f06' });
  // G1 (e05 + n01): the tiny Get Rich Quick Kit on the Seed Lab bench; a ghost price tag floats up out of it
  const tGhost = W('n01', 'ghost') - .25;
  cut(S('e05'), t => {
    const c = camKF(t, [[S('e05'), [1020, 640, 1.55]], [N_G2, [1030, 632, 1.62]]]);
    const gp = prog(t, tGhost, tGhost + .8, Ease.out);
    let inner = PROP.richKit({ x: 880, y: 762, s: 2.2, mini: true, t });
    if (gp > 0) inner += PROP.ghostTag({ x: 880, y: 640, s: .9, t, p: gp });
    if (t > tGhost - .3 && t < tGhost + .6) inner += FX.sparkles(t, 880, 690, 80, 5, 41, '#fff3c4');
    const wonder = t > tGhost - .1;
    inner += A('sammy', t, { coin: false, x: 1250, y: 762, s: 1.25, f: -1, pose: wonder ? 'raise' : 'stand', mood: wonder ? 'wonder' : 'happy', look: wonder ? [-.6, -.6] : [-.5, .1], tilt: wonder ? -6 : 0 });
    return labShot(c, inner) + filmFrame() + ribbon(t);
  });
  // G2 (n02): Benny shakes his pouch upside down: "ALL of them." A moth flutters out
  const tMoth = W('n02', 'all', 1) - .1;
  cut(N_G2, t => {
    const c = camKF(t, [[N_G2, [1180, 760, 1.9]], [N_G3, [1186, 754, 1.98]]]);
    const bx = 1150, by = 935, k = .95;
    const shake = between(t, W('n02', 'spent') - .1, tMoth + .2) ? Math.sin(t * 28) * 12 : 0;
    const hx = bx + 70 * k, hy = by - 120 * k;
    let inner = A('benny', t, { x: bx, y: by, s: k, pose: 'hold', mood: t > tMoth - .15 ? 'surprised' : 'worried', look: t > tMoth ? [.6, -.6] : [.4, -.5], sy: 1 + .05 * hop(t, tMoth - .1, .4, 1) });
    inner += PROP.coinPouch5({ x: hx + 4, y: hy + 26 + Math.abs(shake) * .4, s: .9, rot: 180 + shake });
    const mu = clamp((t - tMoth) / 1.2);
    if (mu > 0) inner += PROP.moth({ x: hx + 4 + mu * 160 + Math.sin(mu * 9) * 18, y: hy + 52 - mu * 260, s: 1.3, t });
    return oakDay(t, c, inner) + filmFrame() + ribbon(t);
  });
  // G3 (n03): two chalk paths fork on the bench: the kit one way, a berry-ade stand the other; Benny (small) between
  function benchFork(t) {
    const p = prog(t, N_G3 + .2, N_G3 + 1.0, Ease.io), Lx = 700, Rx = 1320, cx = 1010;
    const d = `M${cx} 800C${cx} 796 ${cx} 794 ${cx} 792M${cx} 792C${cx - 90} 786 ${Lx + 120} 776 ${Lx + 40} 771M${cx} 792C${cx + 90} 786 ${Rx - 120} 776 ${Rx - 40} 771`;
    if (p <= 0) return '';
    const half = 20 + p * 330;
    return clipIn(`M${f1(cx - half)} 740H${f1(cx + half)}V830H${f1(cx - half)}Z`, `<path d="${d}" stroke="#f1ece0" stroke-width="7" stroke-dasharray="20 12" fill="none" opacity=".92"/>`);
  }
  const forkProps = (t, wob) => {
    // Benny, small, at the fork: he looks to the kit, then to the stand, and hops on "choose" and "right"
    const lk = t < W('n03', 'choose') - .1 ? [-.7, .1] : t < W('n03', 'right') - .2 ? [.7, .1] : [0, -.3];
    return PROP.richKit({ x: 700, y: 772, s: 2.0, mini: true, t }) + PROP.berryStandModel({ x: 1320, y: 772, s: 1.25 }) + A('benny', t, { x: 1010, y: 794 - wob * 14, s: .5, pose: 'think', mood: 'worried', look: lk, sy: 1 + wob * .04 });
  };
  cut(N_G3, t => {
    const c = camKF(t, [[N_G3, [1010, 700, 1.65]], [S('n04'), [1010, 700, 1.72]]]);
    const wob = hop(t, W('n03', 'choose') - .1, .6, 1) + hop(t, W('n03', 'right') - .05, .6, 1);
    let inner = benchFork(t) + forkProps(t, wob);
    const q = pop(t, W('n03', 'right') - .1, .4);
    if (q > 0) inner += `<g transform="translate(1010 640) scale(${f2(popScale(Math.min(1, q)))})">${txt(0, 0, '?', { size: 90, font: 'Caveat', weight: 700, fill: '#f1ece0', stroke: false })}</g>`;
    return labShot(c, inner) + filmFrame() + ribbon(t);
  });
  // n04: the title card over the Seed Lab (a light cream wash, not a dark one)
  trans(S('n04'), 'fade', .5);
  cut(S('n04'), t => {
    let s = labShot([1010, 700, 1.72], benchFork(t) + forkProps(t, 0)) + `<rect width="1920" height="1080" fill="${PAL2.paper}" opacity=".45"/>`;
    const p = pop(t, S('n04') + .1, .55);
    let inner = txt(0, -80, 'EPISODE 6', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 6 });
    inner += txt(0, 6, 'Opportunity Cost:', { size: 80, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 940 });
    inner += txt(0, 100, 'The Hidden Price Tag', { size: 80, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, stroke: false, max: 940 });
    s += FX.parch(960, 580, 1080, 340, inner, p);
    const lg = pop(t, S('n04') + .25, .6);
    if (lg > 0) s += `<g transform="translate(960 385) scale(${f2(popScale(Math.min(1, lg)) * .6)})">${leafEmblem(1)}</g>`;
    if (p > .6) s += PROP.ghostTag({ x: 1560, y: 470, s: .7, t, p: clamp((p - .6) * 2.5) });
    return s + FX.sparkles(t, 960, 580, 520, 8, 101, '#fff3c4');
  });

  // ═════════════ GROWN-UPS' MOMENT: Grandpa beneath the Old Oak, golden evening; the far willow sways ═════════════
  const GP = { x: 560, y: 935 };
  const oakEve = (t, c, inner) => world(c, [[.4, P('oak_back_ev') + `<g transform="${E5.farWillowSway(t)}">${P('e5_farwillow_ev')}</g>`], [1, P('oak_tree_ev') + SETS.oakLive(t, { rays: .5, evening: 1 }) + inner]]);
  const tGrow = S('e09') - .1;
  function gpCast(t) {
    const grow = prog(t, tGrow, tGrow + 1.6, Ease.out);
    let s = '';
    if (grow > 0) s += G(1120, GP.y, lerp(.35, 1.35, grow), mustard(0, 0, t, 1)) + (grow > .5 ? FX.sparkles(t, 1120, GP.y - 150, 110, 5, 61, '#fff3c4') : '');
    const lk = t > tGrow ? [.7, .35] : [.15, -.05];
    s += A('grandpa', t, { x: GP.x, y: GP.y, s: 1, smile: true, lid: .28, look: lk, headDy: t > tGrow ? 6 : 0 });
    return s;
  }
  trans(S('e06'), 'fade', 1.2);
  // GU1 (e06-e07): choose calmly, and trust God out loud
  cut(S('e06'), t => {
    const c = camKF(t, [[S('e06'), [960, 560, 1.0]], [S('e07'), [945, 585, 1.05]], [En('e07') + .2, [870, 635, 1.18]]]);
    let s = oakEve(t, c, gpCast(t));
    const hd = pin(t, S('e06') + .8, S('e08') + 6, .5);
    if (hd > 0) s += pillText(300, 92, 'For Grown-Ups', { size: 40, op: hd });
    const cp = pop(t, W('e07', 'never') - .35, .5), out = 1 - prog(t, En('e07') - .1, En('e07') + .3);
    if (cp > 0 && out > 0) {
      const items = [[W('e07', 'never') - .15, ICON.scarcity(.95), ['“never', 'enough”']], [W('e07', 'choose') - .15, ICON.ladder(.9), ['choose', 'calmly']], [W('e07', 'trust') - .15, godLight(1.1), ['trust God', 'out loud']]];
      let g = '';
      items.forEach(([ta, ic, lab], i) => {
        const q = pop(t, ta, .45); if (q <= 0) return;
        const x = -260 + i * 260;
        g += chip(x, -50, 72, ic, q) + OP(clamp((q - .4) / .4), txt(x, 70, lab[0], { size: 36, font: 'Nunito', weight: 900, fill: INK, stroke: false, max: 240 }) + txt(x, 112, lab[1], { size: 36, font: 'Nunito', weight: 900, fill: INK, stroke: false, max: 240 }));
        if (i) g += OP(q, `<path d="M${x - 180} -50h80" stroke="${PAL2.ochreDk}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 108} -62l14 12l-14 12" stroke="${PAL2.ochreDk}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      });
      s += OP(out, FX.parch(1360, 380, 820, 380, g, cp));
    }
    return s;
  });
  // GU2 (e08-e09): tell another family; a friend's word is the best seed; the mustard seed grows
  cut(S('e08') - .2, t => {
    const c = camKF(t, [[S('e08') - .2, [1120, 640, 1.15]], [S('e09'), [1080, 655, 1.2]], [En('e09') + .6, [1070, 660, 1.24]]]);
    let s = oakEve(t, c, gpCast(t));
    const tTell = W('e08', 'tell') - .1, tWord = W('e08', 'word') - .15, tSeed = W('e08', 'seed', 0) - .1, tLit = W('e08', 'little') - .2;
    const f1o = 1 - prog(t, tWord - .4, tWord);
    if (f1o > 0) {
      const h1 = pop(t, tTell, .45), h2 = pop(t, W('e08', 'another') - .05, .45), ar = prog(t, W('e08', 'another') - .2, W('e08', 'family', 1) + .1);
      let g = chip(1240, 280, 80, G(0, 0, 1.2, cottage()), h1) + chip(1620, 280, 80, G(0, 0, 1.2, cottage()), h2);
      if (ar > 0) g += arrow(1340, 280, 1520, 280, PAL2.ochreDk, 8, ar) + (ar > .6 ? heart(1430, 244, 1.4, PAL2.verm) : '');
      if (h2 > 0) g += pillText(1430, 410, 'tell another family', { size: 36, font: 'Nunito', op: clamp((h2 - .3) / .4) });
      const sh = pop(t, W('e08', 'about') - .2, .5);
      if (sh > 0) g += `<g transform="translate(1430 520) scale(${f2(popScale(Math.min(1, sh)))})">${pill2(0, 0, 560, 110)}${G(-212, 0, 1.3, shareIcon())}${txt(30, 14, 'Share Little Oak', { size: 46, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 400 })}</g>`;
      s += OP(f1o, g);
    }
    const sd = pop(t, tWord, .5) * (1 - prog(t, tLit - .3, tLit + .1));
    if (sd > 0) {
      const sp = prog(t, tSeed, tSeed + .6, EB);
      const inner = (sp < .05 ? ell(0, 18, 10, 13, PAL2.ochre) + lune(0, 18, 10, 13, 320, 120, PAL2.ochreDk) : G(0, 38, .5 + .6 * sp, sprout2(1))) + ell(0, 40, 44, 8, PAL2.wood);
      s += OP(sd, chip(1430, 300, 92, inner, sd) + pillText(1430, 450, 'the best kind of seed', { size: 38, font: 'Nunito', op: clamp((sd - .4) / .4) }));
      if (sp > .2 && sp < 1) s += FX.sparkles(t, 1430, 290, 70, 4, 63, '#fff3c4');
    }
    const ll = pop(t, tLit, .7) * (1 - prog(t, S('e09') - .3, S('e09') + .1));
    if (ll > 0) s += pillText(900, 980, 'Little by little, faithful and true...', { size: 58, font: 'Caveat', weight: 700, bg: DEEP, col: '#fff7e6', op: ll });
    const ms = pop(t, S('e09') - .05, .5);
    if (ms > 0) s += pillText(960, 130, '...that’s how a mustard seed grows!', { size: 62, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: ms });
    return s;
  });

  // ═════════════ END: night at Willow Creek; a pinecone drifts past a sleeping frog; the end card ═════════════
  const Z0 = S('z00');
  const croaks = (() => { const f = sfxN('e5_frog', Z0, En('z00'), [Z0 + 3.4])[0]; return [f, f + .7]; })();
  const tLogo = croaks[1] + 1.0;
  cut(Z0, t => {
    const c = camKF(t, [[Z0, [1150, 700, 1.45]], [croaks[1] + .3, [1160, 700, 1.45]], [tLogo + .6, [960, 560, 1.0]]]);
    const u = .45 + (t - Z0) * .047, d = E5.at.creek.drift(u);
    const awake = between(t, croaks[0] - .15, croaks[1] + .8);
    const ck = hop(t, croaks[0], .3, 1) + hop(t, croaks[1], .3, 1);
    const [fx, fy] = E5.at.creek.frog;
    let inner = E5.creekNightLive(t);
    inner += CH.frog({ x: fx, y: fy, t, night: 1, mood: awake ? 'wake' : 'sleep', look: [-.6, .2], sx: 1 - .03 * ck, sy: 1 + .08 * ck });
    croaks.forEach(tc => { const a = t - tc; if (a > 0 && a < 1.2) inner += `<ellipse cx="${fx}" cy="${fy + 4}" rx="${f1(60 + a * 90)}" ry="${f1(12 + a * 18)}" fill="none" stroke="#e7ecf6" stroke-width="2.4" opacity="${f2(.5 * (1 - a / 1.2))}"/>`; });
    inner += PROP.pinecone({ x: d.x, y: d.y, s: d.s, rot: d.rot, float: true, wet: 1, t });
    let s = world(c, [[1, P('e5_creek') + inner], [1.25, P('e5_creek_front')]]);
    const lg = pop(t, tLogo, .9);
    if (lg > 0) {
      s += `<rect width="1920" height="1080" fill="#1c1630" opacity="${f2(Math.min(1, lg) * .2)}"/>`;
      s += `<g transform="translate(960 390) scale(${f2(popScale(Math.min(1, lg)))})">${leafEmblem(1)}`;
      const w1 = textW('LITTLE', 132), w2 = textW('OAK', 132), gap = 46, x0 = -(w1 + gap + w2) / 2;
      s += print2(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 }) + print2(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 });
      s += `</g>`;
      const n = pop(t, tLogo + .8, .6);
      if (n > 0) s += OP(n, print2(960, 850, 'Next: Episode 6 · Opportunity Cost: The Hidden Price Tag', { size: 42, font: 'Nunito', weight: 900, fill: PAL2.milk, under: '#1e120c', underOp: .8, off: 3, max: 1300 }) + print2(960, 922, 'Little by little, faithful and true.', { size: 44, font: 'Caveat', weight: 700, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 3 }));
    }
    const out = prog(t, En('z00') - 1.0, En('z00'), Ease.sine);
    if (out > 0) s += `<rect width="1920" height="1080" fill="#140d09" opacity="${f2(out)}"/>`;
    return s;
  });
  trans(Z0, 'fade', 1.4);
})();
