// EP004 shot list, part E: STEWARD CHALLENGE (k00–k05) on the frosty Trading Post steps, SEED RECAP (q00–q15) with
// Grandpa Moss and his very slow pointer, the MEMORY VERSE SONG (m00: 1 Timothy 6:8, a 6/8 lullaby by the library
// hearth), Hazel's night of plans (e00–e05), the NEXT TIME teaser for Episode 5 (n01–n04), the GROWN-UPS' MOMENT
// (e06–e09) and the END (z00: Sammy asleep in his striped scarf; the oak-leaf logo).
// Pacing: calm (average shot well over 4 s; the teaser glimpses run 1-3 s); cameras only drift and ease.
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e4) return;      // Episode 4 is drawn in art style 2 only (style 1 shows the base's fallback)
  const E4 = SETS.e4, PAL2 = STYLE.PAL, E5 = SETS.e5 || null;

  // ═════════════ shared bits for this part (style 2: flat planes, no outlines, cream paper cards) ═════════════
  const CREAM = PAL2.milk, INK = PAL2.ink, BROWN = '#4e2f22', TEAL = '#38636b', GOLD = PAL2.honeyLit, TERRA = PAL2.coralDk;
  const DEEP = '#3a2214';                               // the deep-brown backing of gold or cream lettering
  const CHALK = '#f4f1e6', CHALKY = '#ffe9a0';          // chalk on the recap board
  const SHD2 = '#3a2117';                               // flat offset shadows (warm, never black)
  const ramp = (t, a, d = .5, e = Ease.io) => prog(t, a, a + d, e);
  // Ease.back is a hair above 0 at x = 0 (floating point), which would show things before their time: pin the ends
  const EB = x => x <= 0 ? 0 : x >= 1 ? 1 : Ease.back(x);
  const hit = (t, t0, d = .45) => EB(clamp((t - t0) / d));                     // a back-eased pop that stays at 1
  const bump = (t, t0, d = .5, k = .12) => { const a = t - t0; return a < 0 || a > d ? 0 : Math.sin(a / d * Math.PI) * k; };
  const dk = (h, k) => STYLE.dk(h, k), lt = (h, k) => STYLE.lit(h, k), mixc = (a, b, k) => STYLE.mix(a, b, k);
  const lune = (cx, cy, rx, ry, a1, a2, col, ex) => STYLE.lune(cx, cy, rx, ry, a1, a2, col, ex);
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const clipIn = (d, inner) => { const id = uid('ec'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const ell = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const tx = (x, y, s, o = {}) => txt(x, y, s, Object.assign({}, o, { stroke: false }));
  const G = (x, y, s, inner, rot = 0, op) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}"${op !== undefined && op < 1 ? ` opacity="${f2(op)}"` : ''}>${inner}</g>`;
  const opq = (o, inner) => o >= .999 ? inner : o <= .001 ? '' : `<g opacity="${f2(o)}">${inner}</g>`;
  const star4 = (x, y, r, col = PAL2.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  // world point (parallax depth d) → screen, for camera c = [x, y, zoom]
  const scr = (c, wx, wy, d = 1) => [(wx - (c[0] * d + 960 * (1 - d))) * c[2] + 960, (wy - (c[1] * d + 540 * (1 - d))) * c[2] + 540];
  // when a sound effect from the mix lands (falls back to a beat-relative time)
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  // a spoken word's time, trying several spellings (Whisper hears "wants" as "warts" or "once"); else a fraction of the line
  function Wx(id, words, frc) {
    const ws = TL.words && TL.words[id];
    if (ws) {
      const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who);
      for (const word of words) for (const [tok, a] of (ws[who] || [])) { if (tok.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(word)) return clip.start + a; }
    }
    return S(id) + (En(id) - S(id)) * frc;
  }
  // squash and stretch about a foot point
  const squash = (svg, x, y, sx, sy) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(sx)} ${f2(sy)}) translate(${f1(-x)} ${f1(-y)})">${svg}</g>`;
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
  // cream pill with dark lettering, sized to its words (bg DEEP: a dark pill)
  function pillText(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900;
    const w = textW(text, size, font, wt, o.ls || 0, o.italic) + (o.pad || 64), h = size * 1.62;
    const op = o.op === undefined ? 1 : o.op; if (op <= 0) return '';
    return `<g opacity="${f2(op)}">${pill2(x, y, w, h, { bg: o.bg === DEEP ? undefined : o.bg, dark: o.bg === DEEP })}${txt(x, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${seal2(r, o.bg)}${inner}</g>`;
  }
  // the NEED (house on sage) and WANT (star on rose) icons with a flat shadow, popping in with p
  function nw(kind, x, y, s, p, o = {}) {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p)) * s * (1 + (o.bump || 0));
    let g = circ(5, 7, 50, SHD2, 'opacity=".24"');
    if (o.glow) g = `<circle r="${f1(50 + 30 * o.glow)}" fill="url(#stGlow)" opacity="${f2(.9 * o.glow)}"/>` + g;
    g += kind === 'need' ? ICON.need(1) : ICON.want(1);
    if (o.check) g += `<g opacity="${f2(o.check)}">${circ(34, 30, 17, PAL2.mossDk)}<path d="M26 30l6 7l11 -14" stroke="${PAL2.milk}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return G(x, y, k, g, o.rot || 0, o.op);
  }
  // the Little Oak leaf emblem (Episode 1's end card): a planar gold seal, a two-tone oak leaf and an acorn
  function leafEmblem(s = 1) {
    let g = `<g transform="scale(${s})">` + circ(7, 9, 120, SHD2, 'opacity=".25"') + circ(0, 0, 120, PAL2.ochre) + lune(0, 0, 120, 120, 315, 135, PAL2.ochreDk) + lune(0, 0, 120, 120, 165, 280, PAL2.ochreLit);
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; g += circ(Math.cos(a) * 110.5, Math.sin(a) * 110.5, 2.6, PAL2.honeyLit); }
    g += circ(0, 0, 100, PAL2.milk) + lune(0, 0, 100, 100, 330, 150, PAL2.paper) + `<circle r="100" fill="none" stroke="${PAL2.ochreDk}" stroke-width="3"/>`;
    g += `<g transform="translate(-6 -4) rotate(-18)">${GEO.leaf(0, 4, 2.15, 0, PAL2.moss)}<path d="M-1.3 -70H1.3V52H-1.3Z M0 -34L20 -48L21 -46L1 -31Z M0 -34L-20 -48L-21 -46L-1 -31Z M0 -4L26 -14L27 -12L1 -1Z M0 -4L-26 -14L-27 -12L-1 -1Z M0 22L20 14L21 16L1 25Z M0 22L-20 14L-21 16L-1 25Z" fill="${lt(PAL2.moss, .35)}" opacity=".7"/></g>`;
    return g + `<g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g></g>`;
  }
  // a small framed paper card centred on 0,0 (teal frame, cream face, ochre rule)
  const card2 = (w, h, r) => fl(rr(-w / 2 + 7, -h / 2 + 9, w, h, r), SHD2, 'opacity=".25"') + fl(rr(-w / 2, -h / 2, w, h, r), PAL2.tealDk) + fl(rr(-w / 2, -h / 2 + h - 5, w, 5, 2), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, Math.max(2, r - 4)), PAL2.milk) + `<path d="${rr(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, Math.max(2, r - 3))}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.2"/>`;
  // a framed picture window (a 1920×1080 Ring Window plate shrunk into a teal-framed card), centred on 0,0
  function picWin(w, plate, live = '') {
    const k = (w - 20) / 1920, ih = 1080 * k, d = rr(-w / 2 + 10, -ih / 2, w - 20, ih, 6);
    return card2(w, ih + 20, 10) + clipIn(d, `<g transform="translate(${f1(-w / 2 + 10)} ${f1(-ih / 2)}) scale(${f2(k)})">${P(plate)}${live}</g>`);
  }
  // two little coins and a label: the price tag on a plan
  function coinTag(x, y, label, p, o = {}) {
    if (p <= 0) return '';
    const w = textW(label, 34, 'Nunito', 900) + 112;
    let g = pill2(0, 0, w, 58, { bg: o.bg || PAL2.honeyLit, frame: PAL2.ochreDk });
    g += STYLE.coin(-w / 2 + 34, 0, 14) + STYLE.coin(-w / 2 + 58, -2, 14) + tx(-w / 2 + 80, 12, label, { size: 34, font: 'Nunito', weight: 900, fill: BROWN, anchor: 'start' });
    return G(x, y, popScale(Math.min(1, p)), g, o.rot || 0);
  }

  // ═════════════ STEWARD CHALLENGE (Turnip's Trading Post steps, a frosty morning) ═════════════
  // Hazel (street) holds up the two paper grocery bags: house = NEED, star = WANT. Benny on the first step, Sammy (new
  // scarf with the gold Steward Stripe) on the second. The challenge card, the grocery sort, the journal page, the stripe.
  const ST = { hazel: [610, 1000], benny: [930, 944], sammy: [1262, 882] };
  const tBadge = sfxAt('badge', S('k00'), S('k00') + .4);
  const tBag1 = sfxAt('e4_paperbag', S('k00'), S('k00') + 1.4), tBag2 = sfxAt('e4_paperbag', S('k04'), S('k04') + 1.6);
  const tShine = sfxAt('sparkle', S('k05'), S('k05') + 3.9);
  const kC2 = S('k02') - .25, kC3 = S('k04') - .2, kC4 = S('k05') - .2;
  const postScene = (t, c, inner) => world(c, [[.6, P('post_back_fr')], [1, P('post_mid_fr') + E4.postScarf(t, { sold: 0 }) + E4.frostLive(t, { x0: -200, x1: 2600, y0: 880, y1: 1060 }) + inner + P('post_front_fr')]]);
  function chalCast(t) {
    const cast = { hazel: ST.hazel[0], benny: ST.benny[0], sammy: ST.sammy[0] };
    const lm = lookMap(t, cast);
    let s = '';
    // Hazel: hoists the bags on each rustle (a quick lift, then settles); tells us the family part to camera
    const hoist = bump(t, tBag1 - .06, .55, 1) + bump(t, tBag2 - .06, .55, 1);
    let hm = 'happy', hl = lm.hazel;
    if (between(t, W('k01', 'game') - .15, S('k02') + .3) || between(t, S('k03'), En('k03')) || t > tShine - .1) hm = 'joy';
    if (between(t, S('k04') - .15, En('k04') + .2)) hl = [0, 0];
    if (between(t, S('k03'), En('k03'))) hl = [.3, -.6];
    s += A('hazel', t, { x: ST.hazel[0], y: ST.hazel[1] - hoist * 16, s: 1.05, bags: true, mood: hm, look: hl });
    // Benny: cheers the game, points up at the card, sketches a little house of needs during the grocery sort
    let bp = 'idle', bm = 'happy', bl = lm.benny, sk = 0;
    if (between(t, W('k01', 'game') - .1, W('k01', 'game') + 1.3)) { bp = 'excited'; bm = 'joy'; }
    if (between(t, S('k03') + .1, En('k03'))) { bp = 'point'; bl = [.25, -.7]; }
    if (between(t, W('k04', 'sort') - .25, W('k04', 'page') - .35)) { sk = Math.max(.02, prog(t, W('k04', 'sort'), W('k04', 'chart'), Ease.lin)); bl = [.15, .55]; }
    if (t > tShine - .2) { bm = 'joy'; bl = look(ST.benny[0], 1, ST.sammy[0], -.15); }
    s += A('benny', t, { x: ST.benny[0], y: ST.benny[1], s: .95, pose: bp, mood: bm, look: bl, sketch: sk > 0 ? sk : undefined, sketchArt: 'house' });
    // Sammy: the pledge to camera; then shows off his mended scarf (anticipation dip, a proud little hop, the glint)
    let sp = 'stand', sm = 'happy', sl = lm.sammy, tilt = 0, lift = .3;
    if (between(t, S('k02') - .1, En('k03'))) { sl = [0, 0]; sm = 'determined'; }
    if (t > S('k05') - .15) { sm = 'excited'; sl = [0, 0]; }
    const show = prog(t, tShine - .35, tShine + .1, EB);
    if (t > tShine - .35) { sp = 'present'; lift = lerp(.2, .8, show); sm = 'joy'; tilt = -6 * show; }
    const glint = Math.max(env(t, tShine - .05, tShine + 1.4, .2, .6), t > tShine + 1.4 ? .35 + .25 * Math.sin(t * 2.2) : 0);
    const dip = bump(t, tShine - .42, .3, 1), hop = bump(t, tShine - .12, .45, 1);
    const sv = A('sammy', t, { x: ST.sammy[0], y: ST.sammy[1] - hop * 26, s: 1.05, f: -1, pose: sp, mood: sm, look: sl, tilt, lift, stripe: true, glint });
    s += squash(sv, ST.sammy[0], ST.sammy[1] - hop * 26, 1 + dip * .07 - hop * .04, 1 - dip * .08 + hop * .06);
    if (t > tShine - .1 && t < tShine + 1.6) s += FX.sparkles(t, ST.sammy[0] - 10, ST.sammy[1] - 100, 110, 7, 23);
    return s;
  }
  // the game's name and its two icons: house = NEED, star = WANT (screen space)
  function gameTitle(t) {
    const g = pop(t, W('k01', 'it') - .12, .5);
    if (g <= 0) return '';
    const label = 'The Need-or-Want Game!', size = 50, w = textW(label, size, 'Fraunces', 900) + 64, X = 760, Y = 126;
    let s = `<g transform="translate(${X} ${Y}) rotate(-1.5) scale(${f2(popScale(Math.min(1, g)))})">${pillText(0, 0, label, { size, col: BROWN })}</g>`;
    s += nw('need', X - w / 2 - 66, Y, .8, pop(t, W('k01', 'need') - .1, .4), { bump: bump(t, W('k01', 'need'), .5) });
    s += nw('want', X + w / 2 + 66, Y, .8, pop(t, W('k01', 'want') - .1, .4), { bump: bump(t, W('k01', 'want'), .5) });
    return s;
  }
  trans(S('k00'), 'leaf', 1.1, { seed: 14 });
  // k00-k01: the challenge badge pops, then tucks into the corner as Hazel names the game
  cut(S('k00'), t => {
    const c = camKF(t, [[S('k00'), [1000, 566, .9]], [S('k01') - .2, [996, 570, .92]], [S('k01') + 2.2, [880, 672, 1.18]], [kC2, [874, 676, 1.2]]]);
    let s = postScene(t, c, chalCast(t));
    const p = pop(t, tBadge - .06, .55), mv = prog(t, S('k01') - .15, S('k01') + .65, Ease.io);
    if (p > 0) s += `<g transform="translate(${f1(lerp(960, 1640, mv))} ${f1(lerp(450, 196, mv))}) scale(${f2(lerp(1, .42, mv))})">${FX.badge(0, 0, 'THIS WEEK’S', 'STEWARD CHALLENGE', p, t)}</g>` + (mv < .5 ? FX.sparkles(t, 960, 450, 380, 12, 61) : '');
    return s + gameTitle(t);
  });
  // k02-k03: Sammy's pledge, built on a card above the steps as he says it (WHEN ... I WILL ...)
  function pledgeCard(t) {
    const p = pop(t, W('k02', 'when') - .3, .55);
    if (p <= 0) return '';
    const r1 = pop(t, W('k02', 'when') - .1, .45), r2 = pop(t, W('k02', 'will') - .2, .45), r3 = pop(t, W('k02', 'is') - .15, .45);
    const tag = (x, y, w, col) => fl(rr(x, y, w, 66, 33), dk(col, .24)) + fl(rr(x, y, w, 61, 30.5), col);
    const L = -470;
    let inner = '';
    if (r1 > 0) inner += opq(r1, tag(L, -156, 178, TEAL) + tx(L + 89, -111, 'WHEN', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, ls: 2 }) + tx(L + 202, -109, 'I want to buy something,', { size: 50, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, max: 700 }));
    if (r2 > 0) inner += opq(r2, tag(L, -66, 200, TERRA) + tx(L + 100, -21, 'I WILL', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, ls: 2 }) + tx(L + 224, -19, 'ask:', { size: 50, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK }));
    if (r3 > 0) {
      const Q = '“Is this a need or a want?”', size = 66, qw = textW(Q, size, 'Fraunces', 900), x0 = -qw / 2;
      inner += opq(r3, tx(0, 86, Q, { size, font: 'Fraunces', weight: 900, fill: BROWN }));
      // the house and the star hang under the card, right below their words
      const xn = x0 + textW('“Is this a ', size, 'Fraunces', 900) + textW('need', size, 'Fraunces', 900) / 2;
      const xw = x0 + textW('“Is this a need or a ', size, 'Fraunces', 900) + textW('want', size, 'Fraunces', 900) / 2;
      inner += fl(rr(xn - 2, 100, 4, 60, 2), PAL2.ochreDk) + nw('need', xn, 200, .7, pop(t, W('k02', 'need') - .12, .4), { bump: bump(t, W('k02', 'need'), .5) });
      inner += fl(rr(xw - 2, 100, 4, 60, 2), PAL2.ochreDk) + nw('want', xw, 200, .7, pop(t, W('k02', 'want') - .12, .4), { bump: bump(t, W('k02', 'want'), .5) });
    }
    return FX.parch(960, 268, 1080, 370, inner, p);
  }
  cut(kC2, t => {
    const c = camKF(t, [[kC2, [960, 654, .98]], [En('k03'), [956, 650, 1.02]]]);
    let s = postScene(t, c, chalCast(t)) + pledgeCard(t);
    // the card's hold: "This week!" tag on its corner
    const tk = pop(t, S('k03') + .2, .5);
    if (tk > 0) s += `<g transform="translate(1440 100) rotate(7) scale(${f2(popScale(Math.min(1, tk)))})">${pillText(0, 0, 'This week!', { size: 38, bg: GOLD, col: BROWN })}</g>`;
    return s;
  });
  // k04: with a grown-up, sort the family's grocery list into needs (house) and wants (star); the journal, page four
  const GROC = [
    { n: 'bread', k: 'need' }, { n: 'sweets', k: 'want' }, { n: 'milk', k: 'need' }, { n: 'berry-pop', k: 'want' }, { n: 'apples', k: 'need' },
  ];
  function grocIcon(n, t) {
    const P2 = PAL2;
    switch (n) {
      case 'bread': { const d = 'M-34 10C-40 -14 -22 -30 0 -30C22 -30 40 -14 34 10Z'; return fl(d, P2.ochre) + clipIn(d, fl('M6 -40H50V20H6Z', P2.ochreDk) + fl('M-44 -40H-18V20H-44Z', P2.ochreLit)) + `<path d="M-16 -22l8 14M0 -26l8 16M16 -22l7 12" stroke="${P2.ochreLit}" stroke-width="4" stroke-linecap="round"/>`; }
      case 'milk': { const d = 'M-18 24V-10L-10 -22V-32H10V-22L18 -10V24Z'; return fl(d, P2.milk) + fl('M4 24V-22H10V-22L18 -10V24Z', P2.paper3) + fl(rr(-12, -38, 24, 8, 3), P2.teal) + fl('M-18 0H18V12H-18Z', P2.tealLit) + circ(0, 6, 4, P2.milk); }
      case 'apples': return [[-12, 6], [12, 4]].map(([x, y]) => { const b = `M${x} ${y - 14}C${x - 14} ${y - 22} ${x - 24} ${y - 8} ${x - 20} ${y + 6}C${x - 16} ${y + 20} ${x - 6} ${y + 22} ${x} ${y + 18}C${x + 6} ${y + 22} ${x + 16} ${y + 20} ${x + 20} ${y + 6}C${x + 24} ${y - 8} ${x + 14} ${y - 22} ${x} ${y - 14}Z`; return fl(b, P2.coral) + clipIn(b, fl(`M${x + 4} ${y - 30}H${x + 30}V${y + 30}H${x + 4}Z`, P2.coralDk)) + fl(`M${x - 1.5} ${y - 14}l2 -10l3 0l-2 10Z`, P2.barkDk) + fl(`M${x + 2} ${y - 20}c6 -8 14 -6 15 -3c-6 4 -11 5 -15 3Z`, P2.sage); }).join('');
      case 'sweets': return `<path d="M0 30V-6" stroke="${P2.paper3}" stroke-width="5"/>` + circ(0, -14, 20, P2.rose) + `<path d="M0 -14m-14 0a14 14 0 0 1 14 -14a9 9 0 0 1 9 9a5 5 0 0 1 -5 5a2 2 0 0 1 -2 -2" stroke="${P2.roseLit}" stroke-width="4" fill="none"/>`;
      case 'berry-pop': return PROP.berryPop(0, 28, .5, { t, fizz: .3 });
    }
    return '';
  }
  function grocerySort(t, fade) {
    const p = pop(t, W('k04', 'grocery') - .35, .55);
    if (p <= 0 || fade <= 0) return '';
    const CX = 400, CY = 478, W0 = 700, H0 = 580;     // the card, screen space, left of Hazel
    let inner = tx(0, -222, 'Our grocery list', { size: 48, font: 'Caveat', weight: 700, fill: TEAL });
    const hN = pop(t, W('k04', 'needs') - .15, .4), hW = pop(t, Wx('k04', ['wants', 'warts'], .45) - .15, .4);
    // the two columns: NEED under the house, WANT under the star
    const colX = { need: -168, want: 168 };
    if (hN > 0) inner += nw('need', colX.need, -136, .72, hN) + opq(hN, tx(colX.need, -58, 'NEED', { size: 36, font: 'Nunito', weight: 900, fill: PAL2.sageDk, ls: 3 }));
    if (hW > 0) inner += nw('want', colX.want, -136, .72, hW) + opq(hW, tx(colX.want, -58, 'WANT', { size: 36, font: 'Nunito', weight: 900, fill: PAL2.plumDk, ls: 3 }));
    if (hN > 0 || hW > 0) inner += opq(Math.max(hN, hW), fl(rr(-2, -176, 4, 420, 2), PAL2.paper3));
    // each item starts on the list slip (centre), then hops into its column as the sorting happens
    const t0 = W('k04', 'needs') - .1, t1 = Wx('k04', ['wants', 'warts'], .45) + .45, cnt = { need: 0, want: 0 };
    GROC.forEach((g, i) => {
      const a = pop(t, W('k04', 'grocery') - .1 + i * .12, .35); if (a <= 0) return;
      const ts = lerp(t0, t1, i / (GROC.length - 1)), u = prog(t, ts, ts + .5, Ease.io);
      const row = cnt[g.k]++, sx = -40, sy = -128 + i * 66, ex = colX[g.k] - 44, ey = 14 + row * 80;
      const x = lerp(sx, ex, u), y = lerp(sy, ey, u) - Math.sin(u * Math.PI) * 50;
      const lab = tx(40, 13, g.n, { size: 40, font: 'Caveat', weight: 700, fill: INK, anchor: 'start' });
      inner += G(x, y, popScale(Math.min(1, a)), G(0, 0, .95, grocIcon(g.n, t)) + lab);
    });
    return `<g opacity="${f2(fade)}">${FX.parch(CX, CY, W0, H0, inner, p)}</g>`;
  }
  function journal(t, x, y, k) {
    // a slate cover (lit on the left), cream pages with a soft gutter, a page-stack edge, flat offset shadow
    const cover = 'M-344 -180Q-170 -206 0 -178Q170 -206 344 -180V196Q170 172 0 198Q-170 172 -344 196Z';
    let b = fl(cover, SHD2, 'opacity=".22" transform="translate(9 11)"') + fl(cover, PAL2.slate) + clipIn(cover, fl('M-360 -220H-120V220H-360Z', PAL2.slateLit) + fl('M120 -220H360V220H120Z', PAL2.slateDk));
    b += fl('M-330 170Q-170 146 0 172Q170 146 330 170L330 184Q170 160 0 186Q-170 160 -330 184Z', PAL2.paper3);
    b += fl('M-330 -170Q-170 -196 0 -168Q170 -196 330 -170V170Q170 146 0 172Q-170 146 -330 170Z', PAL2.milk);
    b += fl('M-40 -172Q-16 -170 0 -168V172Q-16 168 -40 170Z', PAL2.paper2) + fl('M0 -168Q14 -170 30 -172V170Q14 168 0 172Z', PAL2.paper) + fl('M-1.6 -168H1.6V172H-1.6Z', PAL2.paper3);
    // left page: the title and the two bags; right page: the sorting chart (NEED / WANT columns with empty rows)
    b += tx(-166, -112, 'Need or Want?', { size: 50, font: 'Caveat', weight: 700, fill: BROWN, max: 280 });
    b += G(-238, 118, .78, PROP.groceryBag(0, 0, 1, { icon: 'house' })) + G(-96, 118, .78, PROP.groceryBag(0, 0, 1, { icon: 'star' }));
    b += nw('need', 92, -112, .48, 1) + nw('want', 240, -112, .48, 1) + fl(rr(164, -146, 3, 280, 1.5), PAL2.paper3);
    [['bread', 'milk', 'apples'], ['sweets', 'berry-pop']].forEach((col, ci) => col.forEach((n, ri) => { b += G(70 + ci * 148, -38 + ri * 58, .5, grocIcon(n, t)) + `<path d="M${98 + ci * 148} ${-34 + ri * 58}h${ci ? 44 : 44}" stroke="${PAL2.paper3}" stroke-width="4"/>`; }));
    b += tx(166, 146, 'page 4', { size: 38, font: 'Caveat', weight: 700, fill: TEAL });
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2((1 - Math.min(1, k)) * -8)}) scale(${f2(.86 * popScale(Math.min(1, k)))})">${b}</g>`;
  }
  cut(kC3, t => {
    const c = camKF(t, [[kC3, [700, 650, 1.2]], [En('k04'), [690, 660, 1.24]]]);
    let s = postScene(t, c, chalCast(t));
    // "with a grown-up": a little cottage-with-a-heart chip (home, together)
    const tPage = W('k04', 'page') - .05, fade = 1 - prog(t, tPage - .35, tPage);
    const gu = pop(t, W('k04', 'grown') - .15, .45) * fade;
    if (gu > 0) s += pillText(400, 104, 'with a grown-up', { size: 44, font: 'Caveat', weight: 700, op: Math.min(1, gu) });
    s += grocerySort(t, fade);
    const j = pop(t, tPage, .6);
    if (j > 0) {
      s += journal(t, 410, 450, j);
      if (j > .6) s += pillText(410, 158, 'Steward’s Seed Journal · page 4', { size: 38, font: 'Nunito', op: clamp((j - .6) / .3) }) + (t < tPage + 1.8 ? FX.sparkles(t, 410, 450, 300, 8, 77) : '');
    }
    return s;
  });
  // k05: bonus points for mending instead of replacing; Sammy shows off his Steward Stripe
  cut(kC4, t => {
    const c = camKF(t, [[kC4, [1190, 748, 1.86]], [tShine - .3, [1200, 752, 1.92]], [tShine + .9, [1236, 776, 2.2]], [S('q00'), [1240, 778, 2.22]]]);
    let s = postScene(t, c, chalCast(t));
    const bo = pop(t, W('k05', 'bonus') - .15, .5), md = pop(t, W('k05', 'mend') - .2, .5), out = 1 - prog(t, W('k05', 'stuart') - .5, W('k05', 'stuart') - .1);
    if (bo > 0 && out > 0) s += `<g opacity="${f2(out)}">` + `<g transform="translate(430 140) rotate(-3) scale(${f2(popScale(Math.min(1, bo)))})">${pillText(0, 0, 'Bonus points!', { size: 50, bg: GOLD, col: BROWN })}</g>` +
      (md > 0 ? FX.parch(470, 330, 660, 200, chip(-222, 0, 72, G(0, 0, 1, ICON.mend(1)), 1) + tx(-128, -14, 'Mend it', { size: 58, font: 'Caveat', weight: 700, fill: BROWN, anchor: 'start' }) + tx(-128, 48, 'instead of replacing!', { size: 48, font: 'Caveat', weight: 700, fill: TEAL, anchor: 'start', max: 430 }), md) : '') + `</g>`;
    const sp = pop(t, W('k05', 'stuart') - .15, .5);
    if (sp > 0) s += `<g transform="translate(620 250) rotate(-4) scale(${f2(popScale(Math.min(1, sp)))})">${pillText(0, 0, 'Steward Stripe!', { size: 62, bg: DEEP, col: GOLD })}</g>`;
    return s;
  });

  // ═════════════ SEED RECAP (the recap stage; Grandpa Moss points at the acorn row with a long reed) ═════════════
  const BX = 812;                                          // centre of the board's writing column (x ~400..1224)
  const AC = [[1262, 654], [1366, 654], [1470, 654]], SEEDP = [1574, 654];   // the acorn row + the Seed from the Past
  const PIC = [1418, 388];                                 // the picture spot, top right of the board
  const GP = { x: 1700, y: 1042, s: .8 };                  // Grandpa, stage right, facing the board (f -1)
  const FRONT = { hazel: [430, 1022], benny: [720, 1024], sammy: [1010, 1018] };
  const RQ = [
    { q: 'q03', pause: 'q04', a: 'q05', from: S('q00'), tap: sfxAt('acorn_pop', S('q00'), S('q00') + 1.5) },
    { q: 'q06', pause: 'q07', a: 'q08', from: S('q06') + .3, tap: sfxAt('acorn_pop', S('q06') - .2, S('q06')) },
    { q: 'q09', pause: 'q10', a: 'q11', from: S('q09') - .3, tap: sfxAt('acorn_pop', S('q09') - .2, S('q09')) },
    { q: 'q12', pause: 'q13', a: 'q14', from: S('q12') - .05, tap: sfxAt('acorn_pop', S('q12') - .2, S('q12')) },
  ];
  const qEnd = i => i < 3 ? RQ[i + 1].from : S('q15') + .8;   // the last question stays up until the cut to Sammy's watch
  const curQ = t => RQ.findIndex((r, i) => t >= r.from && t < qEnd(i));
  // the acorn that Grandpa's pointer is on (it moves with each tap, a moment before the board changes)
  const ringQ = t => { if (t < RQ[0].from || t >= qEnd(3)) return -1; let k = 0; RQ.forEach((q, j) => { if (t >= q.tap - .1) k = j; }); return k; };
  const qTarget = i => i < 3 ? [AC[i][0], AC[i][1] + 32] : [SEEDP[0], SEEDP[1] + 30];
  // Grandpa's raised front foot (pose 'hold', reach r), in world space: the reed pointer is held there
  function gpFoot(r) {
    const a = lerp(0, -88, r) * Math.PI / 180, lx = 176 + (2 * Math.cos(a) - 72 * Math.sin(a)), ly = -62 + (2 * Math.sin(a) + 72 * Math.cos(a));
    return [GP.x - lx * GP.s, GP.y + ly * GP.s];
  }
  // how far the pointer is raised: very... slowly at the start, lowered after the last answer
  const gpAim = t => Ease.io(clamp((t - (S('q00') + .1)) / (RQ[0].tap - .05 - S('q00') - .1))) * (1 - prog(t, S('q15') - .2, S('q15') + .7, Ease.io));
  // the pointer: a long honey reed with a dark tip (upright like a staff at rest, swung down onto the acorn to point)
  function pointer(t) {
    const w = gpAim(t), r = lerp(.3, 1, w), [fx, fy] = gpFoot(r);
    // which acorn: glide from one to the next just before each tap
    let i = 0; RQ.forEach((q, k) => { if (t >= q.tap - .75) i = k; });
    const blend = i > 0 ? prog(t, RQ[i].tap - .75, RQ[i].tap - .1, Ease.io) : 1;
    const [ax, ay] = qTarget(i), [bx, by] = i > 0 ? qTarget(i - 1) : [ax, ay];
    const aimA = (p => Math.atan2(p[1] - fy, p[0] - fx))([lerp(bx, ax, blend), lerp(by, ay, blend)]);
    const aimL = Math.hypot(lerp(bx, ax, blend) - fx, lerp(by, ay, blend) - fy);
    const tapK = RQ.reduce((m, q) => Math.max(m, Math.exp(-Math.pow((t - q.tap + .04) * 8, 2))), 0);
    const rest = -96 * Math.PI / 180, ang = lerp(rest, aimA, w), L = lerp(380, aimL, w) + tapK * 14 * w;
    const deg = ang * 180 / Math.PI;
    let g = `<g transform="translate(${f1(fx)} ${f1(fy)}) rotate(${f2(deg)})">`;
    g += fl(`M-46 -4.6L${f1(L - 10)} -2.6L${f1(L - 10)} 2.6L-46 4.6Z`, PAL2.woodLit) + fl(`M-46 0L${f1(L - 10)} 0L${f1(L - 10)} 2.6L-46 4.6Z`, PAL2.wood);
    g += fl(`M${f1(L - 12)} -3.4L${f1(L)} -1.6Q${f1(L + 3)} 0 ${f1(L)} 1.6L${f1(L - 12)} 3.4Z`, PAL2.barkDk);
    g += [.3, .62].map(k => fl(rr(L * k - 3, -4.2, 6, 8.4, 2), PAL2.woodDk)).join('');
    return g + `</g>`;
  }
  function recapCast(t, o = {}) {
    let s = '';
    const i = curQ(t), r = i >= 0 ? RQ[i] : null;
    const inPause = RQ.some(q => between(t, S(q.pause) - .1, S(q.a)));
    const cheer = RQ.some(q => between(t, S(q.a) - .05, S(q.a) + 1.5));
    const slow = between(t, W('q01', 'recap') - .2, S('q02') + .15);
    // the front row, all facing Grandpa and the board
    let hp = 'clip', hm = 'happy', hl = [.5, -.6];
    if (slow) { hp = 'tap'; hm = 'worried'; hl = [.8, -.2]; }
    if (inPause) { hm = 'wonder'; hl = [.2, -.7]; }
    if (cheer) hm = 'joy';
    s += A('hazel', t, { x: FRONT.hazel[0], y: FRONT.hazel[1], s: 1.0, pose: hp, mood: hm, look: hl });
    let bp = 'idle', bm = 'happy', bl = [.4, -.7];
    if (slow && t > W('q01', 'question') - .2) { bm = 'sleep'; bl = [0, .3]; }
    if (between(t, S('q02') + .05, S('q02') + 1.0)) { bm = 'surprised'; bl = [.6, -.2]; }
    if (inPause) { bp = 'think'; bl = [.1, -.7]; }
    if (cheer) { bp = 'excited'; bm = 'joy'; }
    s += A('benny', t, { x: FRONT.benny[0], y: FRONT.benny[1], s: 1.0, pose: bp, mood: bm, look: bl });
    // Sammy and his pocket watch: checks it during the slow start and at the end
    const watchOn = t < S('q03') - .2 || t > S('q15') - .45;
    let sp = watchOn ? 'present' : 'stand', sm = 'happy', sl = [.4, -.6], lift = .5;
    if (slow) { sm = 'worried'; sl = [.6, .35]; }
    if (between(t, S('q02') - .2, En('q02') + .2)) { sm = 'excited'; sl = [.9, -.3]; lift = .95; }
    if (inPause) { sp = 'think'; sm = 'think'; sl = [.1, -.6]; }
    if (cheer) sm = 'joy';
    if (t > S('q15') - .45) { sm = t > W('q15', 'new') - .1 ? 'joy' : 'excited'; sl = [0, 0]; lift = lerp(.5, 1, prog(t, S('q15') - .45, S('q15') + .1, EB)); }
    const item = sp === 'present' ? `<g transform="translate(6 -6) rotate(${f2(Math.sin(t * 3) * 3 + bump(t, W('q02', '30'), .35, 14) + bump(t, sfxAt('stopwatch', S('q15') - .1, S('q15')), .3, 12))})">${PROP.pocketWatch(0, 0, .5, { t })}</g>` : null;
    const hop = bump(t, W('q15', 'new') - .05, .45, 1);
    s += A('sammy', t, { x: FRONT.sammy[0], y: FRONT.sammy[1] - hop * 24, s: 1.1, pose: sp, mood: sm, look: sl, item, lift, stripe: true });
    // Grandpa Moss (f -1): unhurried; looks at the acorn as he taps, at us in the pauses
    const pointing = r && (t < S(r.q) + .6 || between(t, S(r.a) - .1, S(r.a) + .8));
    let gl = pointing ? [.55, -.6] : inPause ? [0, 0] : [.5, .25];
    const gsp = talking('GRANDPA', t);
    s += A('grandpa', t, { x: GP.x, y: GP.y, s: GP.s, f: -1, pose: 'hold', reach: lerp(.3, 1, gpAim(t)), look: gl, smile: inPause || cheer ? 1 : .6, lid: slow ? .42 : .26, headDy: gsp ? Math.sin(t * 2.2) * 3 : 0, bow: cheer ? .12 : 0 });
    s += pointer(t);
    return s;
  }
  // the acorn row: each acorn opens with a check on its answer; a dashed gold ring turns round the current one
  function acornRow(t) {
    let s = '';
    const cur = ringQ(t);
    for (let i = 0; i < 3; i++) {
      const r = RQ[i], open = prog(t, S(r.a), S(r.a) + .5, EB), isCur = cur === i;
      const tapK = Math.exp(-Math.pow((t - r.tap - .05) * 6, 2));
      const sc = (isCur ? 1.24 : 1.04) * (1 + tapK * .14);
      s += `<g transform="translate(${AC[i][0]} ${AC[i][1]}) scale(${f2(sc)}) rotate(${f2(tapK * 9 * Math.sin(t * 22))})">${acorn(0, 0, .82, open)}${open > .5 ? `<path d="M-14 0l10 12l20 -26" stroke="${PAL2.mossDk}" stroke-width="8" fill="none" stroke-linecap="round"/>` : ''}</g>`;
      if (isCur) s += `<circle cx="${AC[i][0]}" cy="${AC[i][1]}" r="56" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${AC[i][0]} ${AC[i][1]})"/>`;
    }
    // the Seed from the Past: a little seed that sprouts when its question is answered
    const sp = prog(t, S('q14') + .1, S('q14') + .8, EB), on = cur === 3, tapK = Math.exp(-Math.pow((t - RQ[3].tap - .05) * 6, 2));
    s += `<g transform="translate(${SEEDP[0]} ${SEEDP[1]}) scale(${f2((on ? 1.24 : 1.04) * (1 + tapK * .14))})">` + ell(0, 18, 30, 9, PAL2.barkDk) + ell(0, 10, 16, 20, PAL2.ochre) + lune(0, 10, 16, 20, 320, 120, PAL2.ochreDk) + lune(0, 10, 16, 20, 170, 265, PAL2.ochreLit);
    if (sp > 0) s += `<g transform="translate(0 -6) scale(${f2(sp)})">${sprout2(1)}</g>`;
    s += `</g>`;
    if (on) s += `<circle cx="${SEEDP[0]}" cy="${SEEDP[1]}" r="56" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${SEEDP[0]} ${SEEDP[1]})"/>`;
    return s;
  }
  // a friendly "say it out loud" bubble with an acorn countdown (viewer-response pause)
  function sayBubble(x, y, prompt, fr, p) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${x} ${y}) scale(${f2(popScale(Math.min(1, p)))})">`;
    const bub = rr(-330, -74, 660, 148, 40), tail = 'M-252 66L-288 118L-196 66Z';
    s += `<g transform="translate(8 10)" opacity=".22">${fl(bub, SHD2)}${fl(tail, SHD2)}</g>` + fl(bub, PAL2.milk) + fl(tail, PAL2.paper2) + clipIn(bub, fl('M-340 46H340V90H-340Z', PAL2.paper2));
    s += `<path d="${rr(-321, -65, 642, 130, 32)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    s += tx(-40, -8, prompt, { size: 50, font: 'Fraunces', weight: 900, fill: BROWN, max: 470 });
    s += tx(-40, 48, 'Say it out loud!', { size: 34, font: 'Nunito', weight: 900, fill: TEAL });
    for (let k = 0; k < 3; k++) s += `<g transform="translate(236 ${-42 + k * 42}) scale(.3)" opacity="${fr > (k + 1) / 3 ? .22 : 1}">${acorn(0, 0, 1)}</g>`;
    return s + `</g>`;
  }
  const chalk = (x, y, s, size, o = {}) => tx(x, y, s, { size, font: o.font || 'Caveat', weight: o.weight || 700, fill: o.fill || CHALK, max: o.max || 780, anchor: o.anchor, ls: o.ls, italic: o.italic });
  // chalk that writes itself on, left to right (reveal 0..1)
  function chalkOn(x, y, s, size, rv, o = {}) {
    if (rv <= 0) return '';
    const w = Math.min(o.max || 780, textW(s, size, o.font || 'Caveat', o.weight || 700, o.ls || 0)) + 20;
    return clipIn(`M${f1(x - w / 2)} ${f1(y - size)}H${f1(x - w / 2 + w * clamp(rv))}V${f1(y + size * .4)}H${f1(x - w / 2)}Z`, chalk(x, y, s, size, o));
  }
  // the question label: "QUESTION 1" etc.
  const qLabel = (s, op = 1) => opq(op, chalk(BX, 226, s, 36, { font: 'Nunito', weight: 900, fill: CHALKY, ls: 5 }));
  // the need / want pair under a question (with a chalk "or"), and the answer row: [icon] A need!
  function nwPair(t, y, pn, pw, o = {}) {
    let s = nw('need', BX - 150, y, .78, pn, { op: o.dimN, glow: o.glowN, check: o.checkN, bump: o.bumpN }) + nw('want', BX + 150, y, .78, pw, { op: o.dimW, glow: o.glowW, check: o.checkW, bump: o.bumpW });
    if (Math.min(pn, pw) > 0) s += opq(Math.min(1, pw) * (o.orOp === undefined ? 1 : o.orOp), chalk(BX, y + 16, 'or', 50));
    return s;
  }
  function answerRow(t, kind, word, t0, y = 540) {
    const a = pop(t, t0 - .1, .5);
    if (a <= 0) return '';
    const size = 92, w = textW(word, size, 'Fraunces', 900), x0 = BX - (w + 130) / 2;
    return nw(kind, x0 + 50, y - 30, .9, a, { glow: .6 + .3 * Math.sin(t * 3), check: prog(t, t0 + .3, t0 + .6) }) + G(x0 + 130 + w / 2, y, popScale(Math.min(1, a)), tx(0, 0, word, { size, font: 'Fraunces', weight: 900, fill: GOLD })) + FX.sparkles(t, BX, y - 30, 360, 8, 71 + t0 % 7, '#fff3c4');
  }
  function boardQ(t, i) {
    const r = RQ[i], pa = B(r.pause), fr = clamp((t - pa.start) / (pa.end - pa.start));
    const bub = t > pa.start - .15 && t < S(r.a) ? sayBubble(BX, i === 1 ? 596 : 582, pa.prompt || 'Need, or want?', fr, pop(t, pa.start - .15, .4)) : '';
    const ans = t >= S(r.a) - .1;
    let b = '';
    if (i === 0) {
      // before question one: "Seed... Recap..." writes itself on, as slowly as Grandpa says it
      const sr = 1 - prog(t, W('q01', 'question') - .4, W('q01', 'question'));
      if (sr > 0) b += opq(sr, chalkOn(BX - 150, 380, 'Seed...', 84, prog(t, W('q01', 'seed') - .05, W('q01', 'seed') + 1.0, Ease.lin)) + chalkOn(BX + 170, 380, 'Recap...', 84, prog(t, W('q01', 'recap') - .05, W('q01', 'recap') + .9, Ease.lin)));
      const lab = prog(t, W('q01', 'question') - .05, W('q01', '1') - .1, Ease.lin);
      if (lab > 0) b += chalkOn(BX - 20, 226, 'QUESTION', 36, lab, { font: 'Nunito', weight: 900, fill: CHALKY, ls: 5 }) + G(BX + 138, 226, hit(t, W('q01', '1') - .05), chalk(0, 0, '1', 40, { font: 'Nunito', weight: 900, fill: CHALKY }));
      const wa = pop(t, W('q03', 'water') - .15, .45);
      if (wa > 0) b += G(BX, 318, popScale(Math.min(1, wa)), chalk(0, 0, 'Water.', 100));
      if (!ans) b += nwPair(t, 448, pop(t, W('q03', 'need') - .12, .4), pop(t, W('q03', 'want') - .12, .4), { bumpN: bump(t, W('q03', 'need'), .5), bumpW: bump(t, W('q03', 'want'), .5) });
      b += bub + answerRow(t, 'need', 'A need!', S(r.a));
    } else if (i === 1) {
      b += qLabel('QUESTION 2', pop(t, S('q06') - .15, .4));
      const l1 = pop(t, W('q06', 'light') - .15, .45), l2 = pop(t, W('q06', 'play') - .15, .45);
      if (l1 > 0) b += opq(l1, chalk(BX, 312, 'Light-up boots', 70));
      if (l2 > 0) b += opq(l2, chalk(BX, 384, 'that play a song?', 70));
      if (!ans) b += nwPair(t, 480, pop(t, pa.start - .45, .4), pop(t, pa.start - .3, .4));
      b += bub + answerRow(t, 'want', 'A want!', W('q08', 'want'), 528);
      const e1 = pop(t, W('q08', 'warm') - .15, .45), e2 = pop(t, W('q08', 'lights') - .15, .45);
      if (e1 > 0) b += opq(e1, chalk(BX, 622, 'Warm boots are the need;', 52));
      if (e2 > 0) b += opq(e2, chalk(BX, 680, 'the lights and music are extras.', 52));
    } else if (i === 2) {
      b += qLabel('QUESTION 3', pop(t, S('q09') - .15, .4));
      const l1 = pop(t, W('q09', 'what') - .15, .45), l2 = pop(t, W('q09', 'every') - .15, .45);
      if (l1 > 0) b += opq(l1, chalk(BX, 312, 'What did God send His people', 66));
      if (l2 > 0) b += opq(l2, chalk(BX, 384, 'every morning in the wilderness?', 66));
      b += bub;
      const m = pop(t, W('q11', 'man') - .12, .5);
      if (m > 0) b += G(BX, 510, popScale(Math.min(1, m)), tx(0, 0, 'Manna!', { size: 104, font: 'Fraunces', weight: 900, fill: GOLD })) + FX.sparkles(t, BX, 480, 340, 8, 73, '#fff3c4');
      const e1 = pop(t, W('q11', 'bred') - .12, .45), e2 = pop(t, W('q11', 'and') - .1, .45);
      if (e1 > 0) b += opq(e1, chalk(BX, 604, 'Bread from heaven', 58));
      if (e2 > 0) b += opq(e2, chalk(BX, 672, 'and their clothes didn’t wear out!', 52));
    } else {
      b += opq(pop(t, W('q12', 'seed') - .25, .4), chalk(BX, 226, 'A SEED FROM THE PAST', 36, { font: 'Nunito', weight: 900, fill: CHALKY, ls: 5 }));
      const l1 = pop(t, W('q12', 'who') - .12, .45), l2 = pop(t, W('q12', 'whole') - .15, .45);
      if (l1 > 0) b += opq(l1, chalk(BX, 326, 'Who owns everything', 76));
      if (l2 > 0) b += opq(l2, chalk(BX, 402, 'in the whole world?', 76));
      b += bub;
      const gd = pop(t, W('q14', 'god') - .12, .5);
      if (gd > 0) b += G(BX, 520, popScale(Math.min(1, gd)), G(-196, -32, .62, ICON.crown(1)) + tx(56, 0, 'God does!', { size: 96, font: 'Fraunces', weight: 900, fill: GOLD })) + FX.sparkles(t, BX, 490, 360, 8, 83, '#fff3c4');
      const v = pop(t, W('q14', 'earth') - .35, .5);
      if (v > 0) b += opq(v, tx(BX, 622, '“The earth is the LORD’s.”', { size: 58, font: 'IM Fell English', weight: 400, fill: CHALK, max: 780 }) + tx(BX, 680, '— Psalm 24:1', { size: 36, font: 'Fraunces', weight: 700, fill: CHALKY, italic: true }));
    }
    return b;
  }
  // the pictures, top right of the board
  function boardPic(t, i) {
    let s = '';
    if (i === 0) {
      const p = pop(t, W('q03', 'water') - .2, .5);
      if (p > 0) s += G(PIC[0], PIC[1], popScale(Math.min(1, p)), card2(300, 300, 14) + G(0, 96, 2.3, PROP.waterCup(0, 0, 1, { t })));
    } else if (i === 1) {
      const p = pop(t, W('q06', 'light') - .2, .5), wm = pop(t, W('q08', 'warm') - .2, .5), sl = prog(t, W('q08', 'warm') - .2, W('q08', 'warm') + .4, Ease.io);
      if (p > 0) {
        let g = card2(lerp(300, 420, sl), 300, 14);
        g += G(lerp(0, 96, sl), 96, lerp(1.9, 1.35, sl), PROP.boots(0, 0, 1, { kind: 'lightup', t, on: prog(t, W('q06', 'light'), W('q06', 'light') + .4) }));
        if (wm > 0) g += G(-96, 96, 1.35 * popScale(Math.min(1, wm)), PROP.boots(0, 0, 1, { kind: 'warm', t }));
        const ic = prog(t, W('q08', 'need') - .1, W('q08', 'need') + .3), ic2 = prog(t, W('q08', 'extras') - .25, W('q08', 'extras') + .15);
        if (ic > 0) g += nw('need', -96, -80, .5, ic);
        if (ic2 > 0) g += nw('want', 96, -80, .5, ic2);
        s += G(PIC[0], PIC[1], popScale(Math.min(1, p)), g);
      }
    } else if (i === 2) {
      const p = pop(t, W('q09', 'morning') - .3, .55), rb = prog(t, W('q11', 'clothes') - .25, W('q11', 'clothes') + .35, Ease.io);
      if (p > 0) s += G(PIC[0], PIC[1] - 20, popScale(Math.min(1, p)), picWin(440, 'rw_e4camp', RW.e4CampLive ? RW.e4CampLive(t, { glitter: 1 }) : ''), -2);
      if (rb > 0) s += G(lerp(PIC[0] + 80, PIC[0] + 10, rb), PIC[1] + 60, lerp(.6, 1, rb), picWin(400, 'rw_e4robe', RW.e4RobeLive ? RW.e4RobeLive(t, {}) : ''), 3, rb);
    } else {
      const p = pop(t, W('q12', 'first') - .25, .5);
      if (p > 0) s += `<g transform="translate(${PIC[0]} ${PIC[1]}) rotate(-4) scale(${f2(popScale(Math.min(1, p)))})">${card2(200, 222, 12)}${G(0, 6, 1.15, ICON.gloves(1))}${godTag(6, 76, .5, -6)}${tx(0, -70, 'Episode 1', { size: 30, font: 'Nunito', weight: 900, fill: TEAL })}</g>`;
    }
    return s;
  }
  function recapBoard(t, noQ) {
    let s = acornRow(t);
    const i = curQ(t);
    if (i < 0 || noQ) return s;
    const inA = pop(t, RQ[i].from + (i ? .05 : 0), .4), out = 1 - prog(t, qEnd(i) - .4, qEnd(i) - .1);
    s += opq(Math.min(i ? inA : 1, out), boardQ(t, i) + boardPic(t, i));
    return s;
  }
  // a soft warm-grey veil over the teal wall and the ochre floor (not the chalk face) keeps this stage calm under the grade
  // (a little stronger in the close-ups, where the floor and wall fill the frame)
  const recapVeil = c => `<path d="M-400 -300H2320V1380H-400ZM270 150V710H1650V150Z" fill="#b49c80" fill-rule="evenodd" opacity="${f2(.24 + .18 * clamp((c[2] - 1) / .8))}"/>`;
  const recapScene = (t, c, noQ) => world(c, [[1, P('recap') + recapVeil(c) + recapBoard(t, noQ) + recapCast(t)]]);
  // a slow lean toward the board for each pause, back for each answer
  const lean = (qs, base, k) => { const out = []; qs.forEach(q => { out.push([S(q.pause) - .4, base], [S(q.pause) + 1.2, [base[0] - 4, base[1] - 6, base[2] * k]], [S(q.a) + .5, base]); }); return out; };
  trans(S('q00'), 'leaf', 1.1, { seed: 15 });
  const R2 = S('q02') - .3, R3 = S('q03') - .35, R4 = S('q09') - .3, R5 = S('q12') - .3, R6 = S('q15') + .3;
  // q00-q01: the whole stage; Grandpa raises his pointer... very... slowly
  cut(S('q00'), t => recapScene(t, camKF(t, [[S('q00'), [960, 540, 1.0]], [RQ[0].tap, [990, 548, 1.03]], [R2, [1060, 560, 1.1]]])));
  // q02: Sammy and his pocket watch: "we only have thirty seconds!"
  cut(R2, t => recapScene(t, camKF(t, [[R2, [1060, 842, 1.74]], [R3, [1066, 838, 1.8]]])));
  // q03-q08: questions one and two on the board
  cut(R3, t => recapScene(t, camKF(t, [[R3, [960, 540, 1.0]], ...lean(RQ.slice(0, 2), [960, 540, 1.0], 1.035)])));
  // q09-q11: question three, a little closer on the board and Grandpa
  cut(R4, t => recapScene(t, camKF(t, [[R4, [1060, 520, 1.12]], ...lean(RQ.slice(2, 3), [1060, 520, 1.12], 1.03)])));
  // q12-q14: the Seed from the Past: open on Grandpa, ease back to the board as the Episode 1 card appears
  cut(R5, t => recapScene(t, camKF(t, [[R5, [1400, 780, 1.7]], [W('q12', 'first') - .5, [1392, 776, 1.68]], [W('q12', 'first') + 1.6, [960, 540, 1.0]], ...lean(RQ.slice(3), [960, 540, 1.0], 1.035)])));
  // q15: "Fifty-eight seconds. New record!"
  cut(R6, t => {
    const c = camKF(t, [[R6, [1090, 834, 1.8]], [W('q15', 'new') + .4, [1100, 826, 1.74]], [S('m00'), [1104, 824, 1.72]]]);
    let s = recapScene(t, c, true);
    const a = pop(t, Math.max(R6 + .05, W('q15', '58') - .15), .45), b = pop(t, W('q15', 'new') - .12, .45);
    if (a > 0) s += `<g transform="translate(760 210) rotate(-3) scale(${f2(popScale(Math.min(1, a)))})">${pillText(0, 0, '58 seconds!', { size: 56, col: BROWN })}</g>`;
    if (b > 0) s += `<g transform="translate(820 340) rotate(2) scale(${f2(popScale(Math.min(1, b)))})">${pillText(0, 0, 'New record!', { size: 60, bg: DEEP, col: GOLD })}</g>` + FX.sparkles(t, 820, 330, 300, 9, 95, '#fff3c4');
    return s;
  });

  // ═════════════ MEMORY VERSE SONG: 1 Timothy 6:8, a 6/8 lullaby (dotted quarter 72) by the library hearth ═════════════
  const BEAT = 60 / 72, BAR = BEAT * 2, M0 = S('m00');
  // [text with a row break ' / ', who sings, fallback start, fallback length] (seconds after m00)
  const SONG = [
    ['And having food... and raiment...', 'all', 3.889, 5.0],
    ['Let us be therewith content!', 'all', 10.0, 5.0],
    ['Food to eat and clothes to wear,', 'sammy', 16.667, 3.166],
    ['thank You, God, for every care!', 'all', 20.0, 3.333],
    ['And having food... and raiment...', 'all', 23.889, 5.0],
    ['Let us be therewith content!', 'all', 30.0, 5.0],
    ['First Timothy six, verse eight!', 'all', 36.667, 4.722],
    ['First Timothy six, verse eight!', 'all', 41.667, 4.794],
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
      // every row fits 1040 px (the panel stays clear of the corner watermark)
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
  // lullaby motion in six: weight on each big beat (two per bar), a slow two-bar side-to-side rock
  function rock(t) {
    const b = Math.max(0, (t - M0) / BEAT), bar = b / 2, inB = b % 1;
    return { b, bar, sway: Math.cos(Math.PI * bar), dip: Math.exp(-inB * 2.6) * (t > M0 + 1.2 ? 1 : 0) };
  }
  // the hearth corner: Sammy perches on the arm of Professor Hoot's chair; Grandpa by the books; Hazel and Benny on
  // the rug in the firelight
  const SG = { gp: [262, 986, .74], sam: [800, 748, 1.05], hz: [1078, 986, .95], bn: [1252, 988, .95] };
  const hearthScene = (t, c, inner, front = '', glow = 1) => world(c, [[1, P('e4_hearth') + E4.hearthLive(t, { glow }) + inner + P('e4_hearth_front') + front]]);
  function songCast(t) {
    const w = rock(t), line = songLineAt(t), solo = line && line.who === 'sammy' && t >= line.at[0] - .4 && t < line.end + .3;
    const singing = t > M0 + 3.3 && t < M0 + 47.6;
    let s = '', f = '';
    s += A('grandpa', t, { x: SG.gp[0] + w.sway * 4, y: SG.gp[1], s: SG.gp[2], smile: true, look: solo ? [.7, -.35] : [.3, -.15], lid: .36, headDy: w.dip * 6, headRot: w.sway * 3 });
    s += A('hazel', t, { x: SG.hz[0] + w.sway * 8, y: SG.hz[1] - w.dip * 7, s: SG.hz[2], f: -1, pose: singing && !solo ? 'hug' : 'clip', mood: solo ? 'wonder' : 'joy', tilt: w.sway * 5, look: solo ? [.9, -.5] : [.15, -.1] });
    s += A('benny', t, { x: SG.bn[0] - w.sway * 8, y: SG.bn[1] - w.dip * 7, s: SG.bn[2], f: -1, pose: solo ? 'idle' : (singing ? 'shrug' : 'idle'), mood: solo ? 'happy' : 'joy', tilt: -w.sway * 5, look: solo ? [.9, -.5] : [.1, -.1] });
    // Sammy (drawn over the chair's front arm): sings with the others, then his solo, notes floating up
    f += A('sammy', t, { x: SG.sam[0] + w.sway * 5, y: SG.sam[1] - w.dip * (solo ? 10 : 6), s: SG.sam[2], f: 1, pose: singing ? 'sing' : 'stand', notes: solo, mood: 'joy', tilt: w.sway * (solo ? 6 : 4), look: solo ? [0, 0] : [.3, .1], stripe: true, glint: .3 + .2 * Math.sin(t * 1.3) });
    if (singing && !solo) s += FX.notes(t, M0 + 4, 1160, 760, 3, 40);
    return [s, f];
  }
  function songLyrics(t, pillOp = 1) {
    let s = pillOp > 0 ? pillText(960, 92, '1 Timothy 6:8', { size: 44, op: pop(t, M0 + 3.4, .5) * pillOp }) : '';
    const cur = songLineAt(t);
    if (!cur) return s;
    const { words, pos, size, rows, rowW, at } = cur;
    const base = rows === 1 ? [1004] : [906, 1002];
    const maxW = Math.max(...rowW), y0 = base[0] - size * .9 - 20, y1 = base[rows - 1] + size * .3 + 18;
    const fi = prog(t, at[0] - .6, at[0] - .25) * (1 - prog(t, cur.end + .6, cur.end + 1.0));
    if (fi <= 0) return s;
    const px0 = 960 - maxW / 2 - 54, pw = maxW + 108, ph = y1 - y0, prx = Math.min(60, ph / 2);
    // a deep-brown printed panel with an ochre rule; the words carry no outline
    let g = fl(rr(px0, y0, pw, ph, prx), '#2e1d14', 'opacity=".86"') + `<path d="${rr(px0 + 7, y0 + 7, pw - 14, ph - 14, prx - 7)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4" opacity=".7"/>`;
    let curW = -1; words.forEach((w, i) => { if (t >= at[i] - .06) curW = i; });
    const lit = cur.who === 'sammy' ? PAL2.coralLit : PAL2.honey, unlit = PAL2.milk;
    for (let ri = 0; ri < rows; ri++) {
      let tt = `<text y="${base[ri]}" font-family="Fraunces" font-weight="900" font-size="${f1(size)}">`;
      words.forEach((w, i) => { if (pos[i].row === ri) tt += `<tspan x="${f1(pos[i].x)}" fill="${i <= curW ? lit : unlit}">${esc(w)}</tspan>`; });
      g += tt + `</text>`;
    }
    if (cur.who === 'sammy') g += pillText(960, y0 - 40, '♪ Sammy’s solo ♪', { size: 36, font: 'Nunito', bg: DEEP, col: PAL2.coralLit, pad: 48 });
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
      const q = glide < .5 ? glide * 2 : (glide - .5) * 2, pp = glide < .5 ? p0 : p1;
      bx = pp.cx; by = base[pp.row] - size * .88 - (glide < .5 ? q : 1 - q) * 26; aop = glide < .5 ? 1 - q : q;
    }
    g += `<g transform="translate(${f1(bx)} ${f1(by - 4)}) scale(.3)" opacity="${f2(aop)}">${acorn(0, 0, 1)}</g>`;
    return s + `<g opacity="${f2(fi)}">${g}</g>`;
  }
  // the fire's slow breathing light on the room
  const emberGlow = t => `<rect width="1920" height="1080" fill="#ffb060" opacity="${f2(.035 + .015 * Math.sin(t * 1.7) * Math.sin(t * 2.9))}"/>`;
  function songShot(t, c, o = {}) {
    const [back, front] = songCast(t);
    return hearthScene(t, c, back + (o.under || ''), front) + emberGlow(t);
  }
  const songB = () => songTimes()[2].at[0] - .7, songC = () => songTimes()[4].at[0] - .75, songD = () => songTimes()[6].at[0] - .75;
  const tSB = songB(), tSC = songC(), tSD = songD();
  trans(M0, 'leaf', 1.1, { seed: 18 });
  // A: the intro title card, then the first two lines; a slow push in to the singers
  cut(M0, t => {
    const c = camKF(t, [[M0, [960, 560, 1.0]], [M0 + 3.6, [960, 560, 1.0]], [M0 + 10, [890, 650, 1.18]], [tSB, [884, 656, 1.22]]]);
    let s = songShot(t, c);
    const ti = env(t, M0 + .3, M0 + 4.1, .5, .5);
    if (ti > 0) s += `<g opacity="${f2(ti)}">${FX.parch(960, 300, 760, 190, tx(0, -24, 'MEMORY VERSE SONG', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, ls: 4 }) + tx(0, 48, '1 Timothy 6:8', { size: 70, font: 'Fraunces', weight: 900, fill: BROWN }), pop(t, M0 + .3, .6))}</g>`;
    return s + songLyrics(t);
  });
  // B: Sammy's solo, in a warm pool of firelight; everyone joins again on "thank You, God"
  trans(tSB, 'fade', .8);
  cut(tSB, t => {
    const c = camKF(t, [[tSB, [820, 666, 1.56]], [tSC, [812, 672, 1.62]]]);
    const L = songTimes()[2], k = prog(t, tSB + .1, tSB + .9, Ease.sine) * (1 - prog(t, L.end + .1, L.end + .9, Ease.sine));
    const [back, front] = songCast(t);
    let s = hearthScene(t, c, back, front) + emberGlow(t);
    const [sx, sy] = scr(c, SG.sam[0], SG.sam[1] - 90);
    s += `<defs><radialGradient id="eSpot" gradientUnits="userSpaceOnUse" cx="${f1(sx)}" cy="${f1(sy)}" r="760"><stop offset=".28" stop-color="#1a0c04" stop-opacity="0"/><stop offset="1" stop-color="#1a0c04" stop-opacity=".5"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#eSpot)" opacity="${f2(k)}"/>`;
    return s + songLyrics(t);
  });
  // C: the verse again, by the fire: Hazel and Benny rocking in the glow
  trans(tSC, 'fade', .8);
  cut(tSC, t => songShot(t, camKF(t, [[tSC, [1060, 690, 1.32]], [tSD, [1020, 680, 1.28]]])) + songLyrics(t));
  // D: "First Timothy six, verse eight!" (twice): the reference builds word by word; the MEMORY VERSE badge
  trans(tSD, 'fade', .8);
  cut(tSD, t => {
    const c = camKF(t, [[tSD, [960, 600, 1.04]], [M0 + 46, [960, 590, 1.08]], [M0 + 49, [960, 570, 1.03]]]);
    let s = songShot(t, c);
    const L = songLines(), l7 = L[6].at, l8 = L[7].at, badgeAt = L[7].end - .2, gone = 1 - prog(t, badgeAt - .5, badgeAt);
    if (gone > 0) {
      const bm = k => bump(t, l8[k], .5);
      const big = (x, y, str, size) => print2(x, y, str, { size, font: 'Fraunces', weight: 900, fill: BROWN, under: PAL2.ochre, underOp: 1, off: size * .05 });
      let g = '';
      const h0 = hit(t, l7[0]), h1 = hit(t, l7[1]), h2 = hit(t, l7[2]), h3 = hit(t, l7[3]), h4 = hit(t, l7[4]);
      if (h0 > 0) g += G(690, 250, h0 * (1 + bm(0)), seal2(62) + tx(0, 24, '1', { size: 70, font: 'Fraunces', weight: 900, fill: BROWN }));
      if (h1 > 0) g += G(1010, 250, h1 * (1 + bm(1)), pillText(0, 0, 'TIMOTHY', { size: 62, ls: 6, bg: CREAM }));
      if (h2 > 0) g += G(810, 420, h2 * (1 + bm(2)), big(0, 50, '6', 160), -4);
      if (h3 > 0) g += opq(clamp(h3), G(960, 420, 1 + bm(3), big(0, 44, ':', 140)));
      if (h4 > 0) g += G(1110, 420, h4 * (1 + bm(4)), big(0, 50, '8', 160), 4);
      s += opq(gone, g);
    }
    if (t > badgeAt - .1) s += FX.badge(960, 430, 'MEMORY VERSE', '1 Timothy 6:8', pop(t, badgeAt, .55), t) + FX.sparkles(t, 960, 430, 360, 10, 91, '#fff3c4');
    const kid = pop(t, badgeAt + 1.1, .6);
    if (kid > 0) s += `<g opacity="${f2(kid)}">${FX.parch(960, 958, 1060, 150, tx(0, -12, 'If we have food to eat and clothes to wear,', { size: 40, font: 'Nunito', weight: 800, fill: INK, max: 960 }) + tx(0, 40, 'we can be happy and thankful.', { size: 40, font: 'Nunito', weight: 800, fill: INK, max: 960 }), kid)}</g>`;
    return s + songLyrics(t, 1 - prog(t, l7[0] - .5, l7[0] - .1));
  });

  // ═════════════ NIGHT: Hazel's home in a hollow branch; six coins of plans, two coins of coins ═════════════
  const HZA = E4.at.hazel, HZP = HZA.hazel;             // Hazel [980, 905, 1.15] behind her desk (top y 840)
  const tScr = [[1.6, 2.0], [4.3, 4.7], [7.0, 7.4]].map(([a, d]) => sfxAt('scribble', S('e01') + a, S('e01') + d));
  const tEr1 = sfxAt('erase', S('e03'), S('e03') + .2), tScr2 = sfxAt('scribble', S('e03') + .5, S('e03') + 1.0), tEr2 = sfxAt('erase', S('e03') + 1.2, S('e03') + 1.6), tSnap = sfxAt('snap', S('e03') + 2.0, S('e03') + 2.4);
  const tInhale = sfxAt('inhale', S('e04') + 1.2, S('e04') + 1.85);
  const hzScene = (t, c, inner, front = '') => world(c, [[1, P('e4_hazel') + E4.hazelLive(t) + inner + P('e4_hazel_desk') + front]]);
  function deskCoins(t, glint = 0) {
    return HZA.coins.map(([x, y], i) => STYLE.coin(x, y - 14, 16, { glow: glint * (.5 + .5 * Math.sin(t * 3 + i)) })).join('') + (glint > .3 ? star4(HZA.coins[1][0] + 10, HZA.coins[1][1] - 26, 12 * glint, PAL2.goldLit, glint) : '');
  }
  function hzHazel(t) {
    let pose = 'clip', mood = 'determined', look = [.35, .6], tilt = 0, dy = 0, sx = 1, sy = 1;
    const cm = lerp(.2, 1, prog(t, S('e00'), S('e03') + .5, Ease.lin));
    // writing "two coins" after each plan; reading the plans in between
    const writing = tScr.some(a => between(t, a - .12, a + .95));
    if (writing) { pose = 'tap'; look = [.4, .7]; }
    else if (between(t, S('e01') - .2, En('e01'))) look = [.1, -.5];
    if (between(t, S('e02') - .1, W('e02', '2') - .2)) { look = [.1, -.5]; mood = 'worried'; }
    if (between(t, W('e02', '2') - .2, S('e03'))) { look = [-.25, .75]; mood = 'worried'; }
    // erase, add, erase, SNAP
    const rub = a => between(t, a - .05, a + .6);
    if (rub(tEr1) || rub(tEr2)) { pose = 'tap'; tilt = Math.sin(t * 40) * 2; mood = 'worried'; look = [.4, .7]; }
    if (between(t, tScr2 - .1, tScr2 + .5)) { pose = 'tap'; mood = 'determined'; look = [.4, .7]; }
    const snap = prog(t, tSnap - .02, tSnap + .28, Ease.out);
    if (t > tSnap - .05) { pose = 'clip'; mood = t < tSnap + .9 ? 'gasp' : 'worried'; look = [.35, .65]; }
    // okay, okay, okay: three small nods; a deep breath in, and out; "why is there never enough?"
    if (t > S('e04') - .1) {
      mood = 'worried'; look = [.1, .2];
      ['okay', 'okay', 'okay'].forEach((w, k) => { dy += bump(t, W('e04', 'okay', k) - .02, .3, 7); });
      const br = env(t, tInhale - .15, tInhale + 1.2, .6, .6);
      sy += br * .045; sx -= br * .015;
      if (t > W('e04', 'why') - .2) { mood = 'sad'; look = [-.2, .75]; }
    }
    const hv = A('hazel', t, { x: HZP[0], y: HZP[1] + dy, s: HZP[2], pose, mood, look, tilt, clipMath: cm, pencilSnap: snap > 0 ? snap : undefined });
    return squash(hv, HZP[0], HZP[1], sx, sy);
  }
  // a plan card floating up over Hazel's head: an icon, its name and its price
  function planCard(t, x, y, icon, l1, l2, tIn, tPrice) {
    const p = pop(t, tIn - .2, .5);
    if (p <= 0) return '';
    const bob = Math.sin(t * 1.3 + x) * 5;
    let inner = G(0, -50, 1, icon) + tx(0, 42, l1, { size: 36, font: 'Caveat', weight: 700, fill: INK, max: 250 }) + tx(0, 80, l2, { size: 32, font: 'Caveat', weight: 700, fill: TEAL, max: 250 });
    return FX.parch(x, y + bob, 290, 250, inner, p) + coinTag(x + 24, y + bob + 136, '2 coins', pop(t, tPrice - .1, .4), { rot: -3 });
  }
  const mask = () => { const d = 'M-52 -14C-30 -30 -10 -22 0 -12C10 -22 30 -30 52 -14C54 8 36 22 18 18C8 16 4 8 0 8C-4 8 -8 16 -18 18C-36 22 -54 8 -52 -14Z'; return fl(d, PAL2.coral) + clipIn(d, fl('M0 -40H60V30H0Z', PAL2.coralDk)) + ell(-24, -4, 11, 8, '#3c2a20') + ell(24, -4, 11, 8, '#3c2a20') + fl('M40 -20C52 -50 70 -60 78 -58C70 -44 56 -30 46 -14Z', PAL2.ochre) + fl('M46 -24C56 -44 66 -54 74 -56', 'none', `stroke="${PAL2.ochreDk}" stroke-width="3"`); };
  const seeds = () => fl(rr(-38, -46, 76, 92, 6), PAL2.paper2) + fl(rr(-38, 30, 76, 16, 4), PAL2.paper3) + [[-14, -14, PAL2.verm], [14, -20, PAL2.plumLit], [0, 6, PAL2.ochre]].map(([x, y, c]) => [0, 1, 2, 3, 4].map(k => circ(x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 6, c)).join('') + circ(x, y, 4, PAL2.honeyLit)).join('') + `<path d="M-14 -6V26M14 -12V26M0 14V26" stroke="${PAL2.moss}" stroke-width="3"/>`;
  trans(S('e00'), 'fade', 1.0);
  const H2 = S('e02') - .3, H3 = S('e04') - .2;
  // e00-e01: that night. Hazel at her desk, lantern, jars; three plans, two coins each
  cut(S('e00'), t => {
    const c = camKF(t, [[S('e00'), [960, 560, 1.0]], [S('e00') + 2.4, [962, 580, 1.05]], [H2, [980, 640, 1.26]]]);
    let s = hzScene(t, c, hzHazel(t), deskCoins(t));
    const tn = env(t, S('e00') + .2, S('e01') + .4, .5, .6);
    if (tn > 0) s += pillText(300, 100, 'That night...', { size: 50, font: 'Caveat', weight: 700, bg: DEEP, col: CREAM, op: tn });
    s += planCard(t, 520, 250, G(0, 0, 1, mask()), 'Harvest Parade', 'costume', W('e01', 'costume'), W('e01', 'two', 0));
    s += planCard(t, 960, 200, G(0, 0, .9, ICON.gift(1)), 'Thank-you gift', 'for Grandpa', W('e01', 'thank'), W('e01', 'two', 1));
    s += planCard(t, 1400, 250, G(0, 0, .9, seeds()), 'Wildflower seeds', 'for the Old Oak', Wx('e01', ['while', 'wild', 'flower'], .7), W('e01', 'two', 2));
    return s;
  });
  // e02-e03: six coins of plans... and two coins of coins; erase, add, erase, snap
  cut(H2, t => {
    const c = camKF(t, [[H2, [960, 660, 1.36]], [S('e03'), [972, 676, 1.44]], [H3, [976, 690, 1.5]]]);
    let s = hzScene(t, c, hzHazel(t), deskCoins(t, env(t, W('e02', '2') - .1, S('e03'), .2, .4)) + (t > tEr1 - .05 && t < tEr2 + 1.2 ? [tEr1, tEr2].map(a => FX.dust(t, a, HZP[0] + 40, HZP[1] - 90, 4, 31, PAL2.rose)).join('') : ''));
    const p = pop(t, W('e02', '6') - .3, .5), out = 1 - prog(t, S('e03') + .1, S('e03') + .5);
    if (p > 0 && out > 0) {
      let inner = '';
      for (let i = 0; i < 6; i++) { const q = pop(t, W('e02', '6') - .1 + i * .07, .3); if (q > 0) inner += G(-250 + i * 74, -40, popScale(Math.min(1, q)), `<circle r="27" fill="${PAL2.paper2}" stroke="${PAL2.ochreDk}" stroke-width="3.2" stroke-dasharray="7 6"/>` + tx(0, 10, '?', { size: 30, font: 'Fraunces', weight: 900, fill: PAL2.ochreDk })); }
      inner += opq(pop(t, W('e02', 'plants') - .2, .4), tx(230, -28, 'plans', { size: 44, font: 'Caveat', weight: 700, fill: TEAL, anchor: 'start' }));
      const two = pop(t, W('e02', '2') - .12, .4);
      for (let i = 0; i < 2; i++) if (two > 0) inner += G(-250 + i * 74, 48, popScale(clamp(two * 1.4 - i * .3)), STYLE.coin(0, 0, 27, { glow: .4 }));
      inner += opq(pop(t, W('e02', 'coins', 1) - .2, .4), tx(-90, 60, 'coins', { size: 44, font: 'Caveat', weight: 700, fill: TEAL, anchor: 'start' }));
      s += `<g opacity="${f2(out)}">${FX.parch(960, 240, 700, 250, inner, p)}</g>`;
    }
    if (t > tSnap - .05 && t < tSnap + .9) s += pillText(1240, 330, 'snap!', { size: 44, font: 'Caveat', weight: 700, op: env(t, tSnap - .05, tSnap + .9, .12, .3) });
    return s;
  });
  // e04-e05: okay, okay, okay. Deep breath. Why is there never enough? (a long still hold on the two coins)
  const tE05 = S('e05');
  function ribbon(t) {
    const a = t - tE05; if (a < 0) return '';
    const u = Ease.out(clamp(a / 1.0)), set = EB(clamp((a - .55) / .5));
    const x = lerp(-560, 960, u), y = lerp(-80, 78, u) - Math.sin(u * Math.PI) * 40, rot = lerp(-14, 0, u) + (1 - set) * 2;
    const w = 860, h = 96;
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
    const tl = k => { const e = k * w / 2, d = `M${e + k * 60} -30L${e - k * 10} -30L${e - k * 10} 50L${e + k * 60} 50L${e + k * 34} 10Z`; return fl(d, PAL2.ochre) + clipIn(d, fl(`M${e - 80} 12H${e + 80}V60H${e - 80}Z`, PAL2.ochreDk) + fl(`M${e - k * 10} -40H${e + k * 6}V60H${e - k * 10}Z`, dk(PAL2.ochreDk, .2))); };
    s += tl(-1) + tl(1) + fl(rr(-w / 2 + 8, -h / 2 + 10, w, h, 14), SHD2, 'opacity=".24"');
    s += fl(rr(-w / 2, -h / 2, w, h, 14), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2, -h / 2, w, h - 6, 14), PAL2.tealDk) + fl(rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8), PAL2.milk) + `<path d="${rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 9)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    const w1 = textW('NEXT TIME on ', 36, 'Nunito', 900, 3), w2 = textW('LITTLE OAK', 54, 'Fraunces', 900, 2), x0 = -(w1 + w2) / 2;
    s += tx(x0, 13, 'NEXT TIME on', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, anchor: 'start', ls: 3 }) + tx(x0 + w1, 19, 'LITTLE OAK', { size: 54, font: 'Fraunces', weight: 900, fill: BROWN, anchor: 'start', ls: 2 });
    s += `<g transform="translate(${-w / 2 + 2} -2) rotate(-20) scale(.18)">${leafEmblem(1)}</g>`;
    return s + `</g>`;
  }
  cut(H3, t => {
    const c = camKF(t, [[H3, [970, 690, 1.48]], [W('e04', 'why') - .3, [966, 724, 1.62]], [En('e04') + .3, [960, 744, 1.72]], [S('n01'), [960, 748, 1.74]]]);
    return hzScene(t, c, hzHazel(t), deskCoins(t, .25)) + ribbon(t);
  });

  // ═════════════ NEXT TIME on LITTLE OAK: a teaser for Episode 5, "Scarcity: Why We Can't Have Everything" ═════════════
  // (glimpses drawn from SETS.e5 when it exists: the want cards, Hazel's paper bag, the willow roots at dusk)
  const HAS5 = !!(E5 && E5.BOX && E5.BOX.roots && typeof E5.rootsBack === 'function' && typeof E5.rootsFront === 'function' && typeof E5.digLive === 'function' && typeof CH.hazelPaws === 'function');
  const HAS5L = !!(E5 && typeof E5.labCards === 'function'), HAS5B = !!(E5 && typeof E5.bubbleSwarm === 'function');
  const safe = (f, dflt = '') => { try { return f(); } catch (e) { return dflt; } };
  if (HAS5) {
    definePlate('e_roots_back', E5.BOX.roots, () => safe(() => E5.rootsBack({ time: 'dusk' }), `<rect x="-200" y="-200" width="2320" height="1480" fill="#5a4a5e"/>`), 1.2);
    definePlate('e_roots_front', E5.BOX.roots, () => safe(() => E5.rootsFront({ time: 'dusk' })), 1.2);
  }
  const filmFrame = () => FX.letterbox(1) + `<rect width="1920" height="1080" fill="url(#stFxVig)" opacity=".7"/><rect x="0" y="110" width="1920" height="860" fill="none" stroke="${PAL2.ochre}" stroke-width="3" opacity=".55"/>`;
  const N1b = Wx('n01', ['and'], .62) - .12, N2 = S('n02') - .1, N3 = HAS5 ? S('n03') - .15 : N2, N3b = W('n03', 'everything') - .14;
  // glimpse 1a: the Seed Lab bench: fifteen want cards, and only ten acorns to go round (Sammy counts, worried)
  function fallbackCards(t, n) {
    let s = fl('M420 760H1520V748H420Z', PAL2.woodDk) + fl('M420 748H1520V744H420Z', PAL2.woodLit);
    for (let i = 0; i < 15; i++) { const x = 452 + i * 72; s += G(x, 752, .6, fl('M-55 0V-140H55V0Z', PAL2.milk) + fl('M-47 -132H47V-24H-47Z', 'none', `stroke="${PAL2.paper3}" stroke-width="2"`) + G(0, -80, .5, ICON.want(1)) + (i < n ? G(0, -28, .32, acorn(0, 0, 1)) : ''), (i - 7) * .6); }
    return s;
  }
  cut(S('n01') - .1, t => {
    const c = camKF(t, [[S('n01') - .1, [900, 640, 1.34]], [N1b, [916, 648, 1.4]]]);
    const n = Math.floor(lerp(0, 10.99, prog(t, W('n01', 'too') - .6, N1b - .1, Ease.lin)));
    const cards = HAS5L ? safe(() => E5.labCards(t, { placed: n }), fallbackCards(t, n)) : fallbackCards(t, n);
    const tW = Wx('n01', ['wants', 'warts'], .4), worry = prog(t, tW - .2, tW + .4);
    const sm = A('sammy', t, { x: 300, y: 762, s: 1, f: 1, pose: 'think', mood: worry > .5 ? 'worried' : 'wonder', look: [lerp(.5, .9, worry), .1], stripe: true, tilt: lerp(0, 5, worry) });
    return world(c, [[.85, P('lab_back')], [1, P('lab_bench') + cards + sm]]) + filmFrame() + ribbon(t);
  });
  // glimpse 1b: one very worried squirrel: thought bubbles crowd round her head; she breathes into a paper bag
  cut(N1b, t => {
    const c = camKF(t, [[N1b, [990, 700, 1.55]], [N2, [980, 706, 1.6]]]);
    const hx = HZP[0], hy = HZP[1];
    let hz;
    if (HAS5B) hz = safe(() => A('hazel', t, { x: hx, y: hy, s: HZP[2], pose: 'bag', bag: .5 + .5 * Math.sin(t * 5), mood: 'panic', look: [0, 0] }), '');
    if (!hz) hz = A('hazel', t, { x: hx, y: hy, s: HZP[2], pose: 'gasp', mood: 'worried', look: [0, 0] });
    const n = lerp(2, 9, prog(t, N1b, N2 - .3, Ease.lin));
    let bub = '';
    if (HAS5B) bub = safe(() => E5.bubbleSwarm(t, { x: hx + 10, y: hy - 200, s: .9, n, crowd: prog(t, N1b, N2, Ease.lin) }));
    else for (let i = 0; i < Math.floor(n); i++) { const a = -Math.PI / 2 + (i - 4) * .42, r = 190; bub += G(hx + Math.cos(a) * r, hy - 200 + Math.sin(a) * r * .8, .9, circ(0, 0, 46, PAL2.milk) + G(0, 0, .6, i % 2 ? ICON.want(1) : STYLE.coin(0, 0, 26))); }
    return world(c, [[1, P('e4_hazel') + E4.hazelLive(t) + hz + P('e4_hazel_desk') + bub]]) + filmFrame() + ribbon(t);
  });
  // glimpse 2: dusk under the willow: two small paws bury two coins; a pinecone on top ("Nobody can see...")
  if (HAS5) cut(N2, t => {
    const c = camKF(t, [[N2, [960, 748, 1.3]], [N3, [960, 770, 1.4]]]);
    const a = S('n02'), tPush = a + .45, tPat = W('n02', 'nobody', 1) - .15, tCone = W('n02', 'know') - .1;
    let act = 'place', p = prog(t, a - .1, tPush, Ease.io);
    if (t > tPush) { act = 'push'; p = prog(t, tPush, tPat - .1, Ease.io); }
    if (t > tPat) { act = 'pat'; p = 1; }
    if (t > tCone - .2) { act = 'scurry'; p = prog(t, tCone - .2, tCone + .9, Ease.in); }
    const coins = [{ p: prog(t, a - .3, a + .25, Ease.in) }, { p: prog(t, a - .15, a + .4, Ease.in) }];
    const live = safe(() => E5.digLive(t, { time: 'dusk', hole: 1, fill: prog(t, tPush, tPat - .1, Ease.io), flat: prog(t, tPat, tCone - .1, Ease.io), coins, pinecone: t > tCone - .35 ? { drop: prog(t, tCone - .35, tCone + .1, Ease.out), rot: -12 } : false }));
    const paws = safe(() => CH.hazelPaws({ x: E5.at.roots.paws[0], y: E5.at.roots.paws[1], s: 1, t, act, p }));
    return world(c, [[1, P('e_roots_back') + live + paws], [1.25, P('e_roots_front')]]) + filmFrame() + ribbon(t);
  });
  // glimpse 3a: an old flour barrel and a clay bowl with the last handful of flour (objects only)
  cut(N3, t => {
    const f = RW.FOCUS4.bowl;
    const c = camKF(t, [[N3, [1000, 600, 1.08]], [N3b, [lerp(1000, f[0], .5), lerp(600, f[1], .5), 1.3]]]);
    return world(c, [[1, P('rw_e4barrel') + RW.e4BarrelLive(t)]]) + filmFrame() + ribbon(t);
  });
  // glimpse 3b: Sammy to camera at the frosty Old Oak: "Why can't we have... EVERYTHING?"
  const oakFr = (t, c, inner) => world(c, [[.4, P('oak_back_fr')], [1, P('oak_tree_fr') + inner]]);
  const tEv = W('n03', 'everything');
  const sammyEv = t => A('sammy', t, { x: 1060, y: 880, s: 1.25, f: -1, pose: t > tEv - .15 ? 'raise' : 'think', lift: prog(t, tEv - .15, tEv + .2, EB), mood: t > tEv - .15 ? 'excited' : 'wonder', look: [0, 0], stripe: true, tilt: t > tEv - .15 ? -4 : 3 });
  cut(N3b, t => {
    const c = camKF(t, [[N3b, [1040, 760, 1.9]], [S('n04'), [1040, 744, 1.78]]]);
    return oakFr(t, c, sammyEv(t)) + filmFrame() + ribbon(t);
  });
  // n04: the title card
  cut(S('n04') - .05, t => {
    const c = [1040, 744, 1.78];
    let s = `<g style="filter:blur(6px)">${oakFr(t, c, sammyEv(t))}</g><rect width="1920" height="1080" fill="#2a1408" opacity=".5"/>`;
    const p = pop(t, S('n04') - .05, .55);
    let inner = tx(0, -78, 'NEXT TIME · EPISODE 5', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, ls: 6, max: 900 });
    inner += tx(0, 8, 'Scarcity:', { size: 82, font: 'Fraunces', weight: 900, fill: BROWN, max: 940 });
    inner += tx(0, 98, 'Why We Can’t Have Everything', { size: 66, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, max: 940 });
    s += FX.parch(960, 560, 1080, 330, inner, p);
    const lg = pop(t, S('n04') + .15, .6);
    if (lg > 0) s += `<g transform="translate(960 370) scale(${f2(popScale(Math.min(1, lg)) * .62)})">${leafEmblem(1)}</g>`;
    return s + FX.sparkles(t, 960, 560, 520, 8, 101, '#fff3c4');
  });

  // ═════════════ GROWN-UPS' MOMENT (Professor Hoot in her chair by the library hearth) ═════════════
  const OW = E4.at.hearth.owl;                          // [760, 830, 1.15]
  const tClack = sfxAt('clack', S('e06'), S('e06') + .7);
  const POT = [1252, 976];                              // a flower pot on the hearth stone, left of the fire
  function owlBook(t) {
    // the book in her lap closes with a clack; she looks up
    return A('owl', t, { x: OW[0], y: OW[1], s: OW[2], pose: t < tClack ? 'book' : (t > W('e08', 'sharing') - .2 && t < W('e08', 'little', 1) - .3 ? 'present' : 'gesture'), look: t < tClack - .1 ? [.5, .55] : [0, 0] });
  }
  function mustardPot(t) {
    const pot = 'M-50 -70H50L40 0H-40Z';
    let s = `<g transform="translate(${POT[0]} ${POT[1]})">${shadow(0, 2, 70, 9, .5)}` + fl(pot, PAL2.coral) + clipIn(pot, fl('M18 -80H60V10H18Z', dk(PAL2.coral, .2)) + fl('M-60 -80H-30V10H-60Z', lt(PAL2.coral, .12)) + STYLE.pat(pot, 'dots', 'l', .18));
    s += fl(rr(-58, -84, 116, 20, 6), PAL2.coralLit) + fl(rr(-58, -72, 116, 8, 4), dk(PAL2.coralLit, .2)) + ell(0, -82, 48, 7, PAL2.barkDk) + `</g>`;
    const seed = W('e08', 'little', 1) - .1, fall = prog(t, seed, seed + .45, Ease.in);
    if (fall > 0 && fall < 1) s += ell(POT[0], lerp(POT[1] - 300, POT[1] - 86, fall), 7, 9, PAL2.ochre) + lune(POT[0], lerp(POT[1] - 300, POT[1] - 86, fall), 7, 9, 320, 120, PAL2.ochreDk);
    const sprout = prog(t, W('e08', 'faithful') - .2, W('e08', 'faithful') + .4, EB), grow = prog(t, S('e09') - .1, S('e09') + 1.6, Ease.out);
    if (sprout > 0 && grow < .05) s += `<g transform="translate(${POT[0]} ${POT[1] - 84}) scale(${f2(sprout)})">${sprout2(.83)}</g>`;
    if (grow > 0) s += `<g transform="translate(${POT[0]} ${POT[1] - 84}) scale(${f2(lerp(.35, 1.4, grow))})">${mustard(0, 0, t, 1)}</g>` + (grow > .5 && t < S('z00') ? FX.sparkles(t, POT[0], POT[1] - 240, 110, 6, 61, '#fff3c4') : '');
    return s;
  }
  const cottage = () => { const P3 = PAL2, heart = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-5 4 -12 0 -12 -5C-12 -10 -8 -12 -5 -12C-2.5 -12 -0.8 -10.5 0 -8.5C0.8 -10.5 2.5 -12 5 -12C8 -12 12 -10 12 -5C12 0 5 4 0 9Z" fill="${c}"/>`; return fl(rr(-40, 27, 80, 6, 3), P3.sage) + fl('M16 -36H26V-14H16Z', P3.woodDk) + fl('M-30 -6H30V30H-30Z', P3.roseLit) + fl('M14 -6H30V30H14Z', dk(P3.roseLit, .14)) + fl('M-40 -2L0 -36L40 -2Z', P3.coral) + fl('M0 -36L40 -2L0 -2Z', P3.coralDk) + fl(rr(-10, 6, 18, 24, 7), P3.plum) + fl(rr(1, 6, 7, 24, 3), P3.plumDk) + fl('M-26 2H-16V12H-26Z', P3.honey) + heart(20, 12, .62, P3.verm); };
  const bell = () => fl('M-24 20Q-24 -26 0 -28Q24 -26 24 20L30 26H-30Z', PAL2.ochre) + fl('M0 -28Q24 -26 24 20L30 26H4Z', PAL2.ochreDk) + circ(0, 32, 7, PAL2.ochreDk) + circ(0, -30, 5, PAL2.ochreDk);
  const shareIc = () => fl('M-20 14C-18 -4 -4 -10 6 -10V-20L22 -4L6 12V2C-4 2 -14 6 -20 14Z', PAL2.teal) + fl('M22 -4L6 12V2C-4 2 -14 6 -20 14C-16 4 -6 -2 6 -2V-4Z', dk(PAL2.teal, .2));
  const G1 = S('e06'), G2 = S('e08') - .2;
  trans(G1, 'leaf', 1.1, { seed: 21 });
  // e06-e07: Professor Hoot closes her book and looks up; telling needs from wants, the most useful sorting skill
  cut(G1, t => {
    const c = camKF(t, [[G1, [960, 560, 1.0]], [S('e07') + 1.5, [900, 590, 1.1]], [G2, [884, 600, 1.14]]]);
    let s = hearthScene(t, c, owlBook(t) + mustardPot(t)) + emberGlow(t);
    if (t > tClack && t < tClack + 1.4) s += FX.dust(t, tClack, ...scr(c, OW[0] + 30, OW[1] - 90), 4, 51, '#f3e6cc');
    const hd = pin(t, G1 + .4, G2 + .4, .5);
    if (hd > 0) s += pillText(330, 92, 'For Grown-Ups', { size: 40, op: hd, col: BROWN });
    const p1 = pop(t, W('e07', 'needs') - .2, .45), p2 = pop(t, Wx('e07', ['wants', 'once', 'warts'], .2) - .15, .45), p3 = pop(t, W('e07', 'useful') - .2, .5), p4 = pop(t, W('e07', 'still') - .2, .5);
    if (p1 > 0) {
      let inner = nw('need', -140, -82, 1.15, p1) + opq(p1, tx(-140, 30, 'needs', { size: 44, font: 'Nunito', weight: 900, fill: PAL2.sageDk }));
      if (p2 > 0) inner += nw('want', 140, -82, 1.15, p2) + opq(p2, tx(140, 30, 'wants', { size: 44, font: 'Nunito', weight: 900, fill: PAL2.plumDk }));
      if (p3 > 0) inner += opq(p3, tx(0, 106, 'the most useful sorting skill', { size: 52, font: 'Caveat', weight: 700, fill: BROWN, max: 600 }));
      if (p4 > 0) inner += opq(p4, tx(0, 160, '...and we’re all still practicing!', { size: 44, font: 'Caveat', weight: 700, fill: TEAL, max: 600 }));
      s += FX.parch(1400, 360, 680, 400, inner, p1);
    }
    return s;
  });
  // e08-e09: practise together at home; subscribe and share; a mustard seed is planted, and grows
  cut(G2, t => {
    const c = camKF(t, [[G2, [884, 600, 1.14]], [W('e08', 'little', 1) - .6, [930, 640, 1.16]], [S('z00'), [1010, 700, 1.26]]]);
    let s = hearthScene(t, c, owlBook(t) + mustardPot(t)) + emberGlow(t);
    const fade = 1 - prog(t, W('e08', 'little', 1) - .5, W('e08', 'little', 1));
    if (fade > 0) {
      [['household', 'at home, together', cottage()], ['subscribing', 'subscribe', bell()], ['sharing', 'share', shareIc()]].forEach(([w, lab, ic], i) => {
        const q = pop(t, W('e08', w) - .15, .45); if (q <= 0) return;
        const x = 990 + i * 315, y = 220;
        s += `<g opacity="${f2(fade)}">${chip(x, y, 76, `<g transform="scale(1.25)">${ic}</g>`, q)}${pillText(x, y + 124, lab, { size: 34, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) })}</g>`;
      });
    }
    const ll = pop(t, W('e08', 'little', 1) - .2, .7) * (1 - prog(t, S('e09') - .3, S('e09') + .1));
    if (ll > 0) s += pillText(900, 952, 'Little by little, faithful and true...', { size: 58, font: 'Caveat', weight: 700, bg: DEEP, col: '#fff7e6', op: ll });
    const ms = pop(t, S('e09') - .05, .5);
    if (ms > 0) s += pillText(900, 140, '...that’s how a mustard seed grows!', { size: 62, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: ms });
    return s;
  });

  // ═════════════ END: Sammy asleep in his nest, wrapped in his striped scarf; moonlight on the gold stripe; the logo ═════════════
  const Z0 = S('z00'), NS = E4.at.nest.sammy;
  trans(Z0, 'fade', 1.2);
  cut(Z0, t => {
    const lt0 = t - Z0;
    const c = camKF(lt0, [[0, [NS[0] + 10, NS[1] - 60, 1.9]], [1.2, [NS[0] + 10, NS[1] - 62, 1.88]], [5.0, [960, 540, 1.0]]]);
    const glint = env(t, Z0 + 1.3, Z0 + 3.6, .5, 1.0);
    const sam = A('sammy', t, { x: NS[0], y: NS[1], s: 1.1, mood: 'sleep', snug: true, stripe: true, glint });
    let s = world(c, [[1, P('e4_nest_back') + E4.nestNightLive(t) + sam + P('e4_nest_front')]]);
    if (glint > .05) { const [gx, gy] = scr(c, NS[0] + 12, NS[1] - 60); s += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="${f1(90 * c[2] * glint)}" fill="url(#stGlow)" opacity="${f2(.55 * glint)}"/>`; }
    const lg = pop(t, Z0 + 4.9, .9);
    if (lg > 0) {
      s += `<rect width="1920" height="1080" fill="#140d14" opacity="${f2(Math.min(1, lg) * .55)}"/>`;
      s += `<g transform="translate(960 310) scale(${f2(popScale(Math.min(1, lg)))})">${leafEmblem(1)}`;
      const w1 = textW('LITTLE', 132), w2 = textW('OAK', 132), gap = 46, x0 = -(w1 + gap + w2) / 2;
      s += print2(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 }) + print2(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 });
      s += `</g>`;
      const n = pop(t, Z0 + 6.1, .6);
      if (n > 0) s += `<g opacity="${f2(n)}">${print2(960, 860, 'Next: Episode 5 · Scarcity: Why We Can’t Have Everything', { size: 42, font: 'Nunito', weight: 900, fill: PAL2.milk, under: '#1e120c', underOp: .8, off: 3, max: 1300 })}${print2(960, 930, 'Little by little, faithful and true.', { size: 44, font: 'Caveat', weight: 700, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 3 })}</g>`;
    }
    const out = prog(t, En('z00') - 1.2, En('z00'), Ease.sine);
    if (out > 0) s += `<rect width="1920" height="1080" fill="#140d09" opacity="${f2(out)}"/>`;
    return s;
  });
})();
