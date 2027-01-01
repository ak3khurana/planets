// EP006 shot list, part E: the Steward Challenge (Sammy in his ghost sheet: "Boo! I'm a ghost tag!"), the Seed Recap
// (Professor Hoot perched on the board as guest host, the acorns in tiny reading glasses), the Memory Verse Song
// (Joshua 24:15, a stomp-and-clap anthem in the meadow), the open loop at Benny's Berry-ade in the late afternoon,
// the NEXT TIME teaser for Episode 7 ("The Three Jars: Give, Save, Spend"), the Grown-Ups' Moment in the library at
// dusk and the end at the stand at sunset (TILL: 1) with the Little Oak end card.
// Pacing: calm, breathing shots; the teaser cuts every 2-5 s. Cameras only drift, ease, push in on a feeling or follow
// a gaze. Brightness: bright day sets, no dimming washes or vignettes; evening and sunset keep their real colour.
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e6) return;
  const E6 = SETS.e6, PAL2 = STYLE.PAL;

  // ═════════════ shared bits for this part (the style-2 kit of Episodes 2-5) ═════════════
  const CREAM = PAL2.milk, INK = PAL2.ink, BROWN = '#4e2f22', TEAL = '#38636b', GOLD = PAL2.honeyLit, TERRA = PAL2.coralDk;
  const DEEP = '#3a2214', CHALK = '#f4f1e6', CHALKY = '#ffe9a0';
  const EB = x => x <= 0 ? 0 : x >= 1 ? 1 : Ease.back(x);
  const dk = (h, k) => STYLE.dk(h, k), lt = (h, k) => STYLE.lit(h, k);
  const lune = (cx, cy, rx, ry, a1, a2, col, ex) => STYLE.lune(cx, cy, rx, ry, a1, a2, col, ex);
  const lookTo = (sx, f, tx, ty) => look(sx, f, tx, ty);
  const SHD2 = '#3a2117';
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const clipIn = (d, inner) => { const id = uid('e6e'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const ell = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const GT = (x, y, s, inner, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''} scale(${f2(s)})">${inner}</g>`;
  const OP = (o, inner) => o >= .999 ? inner : o <= 0 ? '' : `<g opacity="${f2(o)}">${inner}</g>`;
  const hop = (t, t0, d = .4, h = 1) => { const a = t - t0; return a > 0 && a < d ? Math.sin(a / d * Math.PI) * h : 0; };
  const PS = p => popScale(Math.min(1, Math.max(0, p)));
  const fontsReady = () => typeof document === 'undefined' || !document.fonts || (document.fonts.check('900 64px "Fraunces"') && document.fonts.check('700 48px "Caveat"') && document.fonts.check('900 40px "Nunito"'));
  // sound-effect times from the timeline (more exact than the word timestamps for pops, clinks and the till)
  const SFX = (name, a = -Infinity, b = Infinity) => (TL.sfx || []).filter(x => x.name === name && x.t >= a && x.t < b).map(x => x.t).sort((p, q) => p - q);
  const sfxN = (name, a, b, fb) => { const l = SFX(name, a, b); return l.length === fb.length ? l : fb; };
  // word time that accepts Whisper's other spellings (and says so once in the console when none is found)
  const _miss = new Set();
  function WW(id, alts, nth = 0, fb) {
    const list = Array.isArray(alts) ? alts : [alts];
    const ws = TL.words && TL.words[id];
    if (ws) {
      const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who), toks = ws[who] || [];
      if (clip) for (const word of list) {
        let n = 0; const target = word.toLowerCase();
        for (const [tok, a] of toks) { const k = tok.toLowerCase().replace(/[^a-z0-9']/g, ''); if (k.startsWith(target)) { if (n === nth) return clip.start + a; n++; } }
      }
    }
    const key = id + ':' + list[0] + ':' + nth;
    if (!_miss.has(key)) { _miss.add(key); if (typeof console !== 'undefined') console.warn('shots_e: no word cue ' + key); }
    return fb !== undefined ? fb : S(id) + (En(id) - S(id)) * .5;
  }
  const heart = (x, y, k, c) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" d="M0 9C-5 4 -12 0 -12 -5C-12 -10 -8 -12 -5 -12C-2.5 -12 -0.8 -10.5 0 -8.5C0.8 -10.5 2.5 -12 5 -12C8 -12 12 -10 12 -5C12 0 5 4 0 9Z" fill="${c}"/>`;
  const check = (x, y, k, c = PAL2.mossDk, w = 8) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" d="M-20 0l12 14l28 -32" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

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
  // a pill with lettering, sized to its words (measured at frame time, after the fonts load); o.icon: SVG at its left
  function pillText(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900;
    const op = o.op === undefined ? 1 : o.op; if (op <= 0) return '';
    const icon = o.icon ? (o.iconW || 64) : 0, pad = o.pad || 64;
    const tw = textW(text, size, font, wt, o.ls || 0, o.italic), w = tw + pad + icon, h = size * 1.62;
    let g = pill2(x, y, w, h, { bg: o.bg === DEEP ? undefined : o.bg, dark: o.bg === DEEP, frame: o.frame });
    g += txt(x + icon / 2, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic });
    if (icon) g += GT(x - w / 2 + pad / 2 + icon / 2 - 4, y, 1, o.icon);
    return `<g opacity="${f2(Math.min(1, op))}">${g}</g>`;
  }
  // a round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(PS(p))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${seal2(r, o.bg)}${inner}</g>`;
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
  // a friendly "say it out loud" bubble with an acorn countdown (the viewer's pause); o.tail 'L' | 'R' (default none)
  function sayBubble(x, y, prompt, fr, p, o = {}) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(PS(p) * (o.s || 1))})">`;
    const bub = rr(-350, -80, 700, 160, 42), tail = o.tail === 'R' ? 'M262 70L298 122L206 70Z' : o.tail === 'L' ? 'M-262 70L-298 122L-206 70Z' : '';
    s += `<g transform="translate(8 10)" opacity=".22">${fl(bub, SHD2)}${tail ? fl(tail, SHD2) : ''}</g>` + fl(bub, PAL2.milk) + (tail ? fl(tail, PAL2.paper2) : '') + clipIn(bub, fl('M-360 50H360V92H-360Z', PAL2.paper2));
    s += `<path d="${rr(-341, -71, 682, 142, 34)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    s += txt(-44, -6, prompt, { size: 54, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 500 });
    s += txt(-44, 52, o.sub || 'Say it out loud!', { size: 40, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, max: 500 });
    for (let k = 0; k < 3; k++) s += `<g transform="translate(256 ${-44 + k * 44}) scale(.31)" opacity="${fr > (k + 1) / 3 ? .22 : 1}">${acorn(0, 0, 1)}</g>`;
    return s + `</g>`;
  }
  // a coloured tag with a darker lower bevel (the WHEN / I WILL tags)
  const tag = (x, y, w, col) => fl(rr(x, y, w, 66, 33), dk(col, .24)) + fl(rr(x, y, w, 61, 30.5), col);

  // ───── little icons for this part (flat planes, about +-50 px; no people) ─────
  function muffinIcon() {
    const cup = 'M-34 0L-26 40H26L34 0Z';
    let g = fl(cup, PAL2.coral) + clipIn(cup, [-24, -8, 8, 24].map(x => fl(`M${x - 3} -4L${f1(x * 1.15 - 3)} 44H${f1(x * 1.15 + 3)}L${x + 3} -4Z`, PAL2.coralDk, 'opacity=".55"')).join(''));
    const top = 'M-40 4Q-46 -22 -24 -30Q-14 -48 6 -42Q30 -46 38 -22Q46 -4 40 4Z';
    g += fl(top, PAL2.ochre) + clipIn(top, fl('M6 -60H60V10H14Z', PAL2.ochreDk, 'opacity=".7"') + fl('M-44 -30Q-30 -40 -12 -36V-24Q-30 -28 -44 -16Z', PAL2.ochreLit, 'opacity=".8"'));
    [[-18, -14], [4, -24], [20, -8], [-4, -4]].forEach(([x, y]) => g += ell(x, y, 4, 5, PAL2.plum));
    return g;
  }
  function gameIcon() {
    let g = fl(rr(-46, -36, 92, 72, 7), PAL2.wood) + fl(rr(-46, 28, 92, 8, 4), PAL2.woodDk) + fl(rr(-40, -30, 80, 58, 3), PAL2.milk);
    for (let i = 0; i < 6; i++) g += fl(rr(-38 + i * 12.8, -28, 10.5, 10.5, 2), i % 2 ? PAL2.teal : PAL2.coral) + fl(rr(-38 + i * 12.8, 15, 10.5, 10.5, 2), i % 2 ? PAL2.coral : PAL2.teal);
    const die = fl(rr(-15, -15, 30, 30, 7), PAL2.milk) + fl(rr(-15, 9, 30, 6, 3), PAL2.paper3) + circ(-7, -7, 3.2, INK) + circ(0, 0, 3.2, INK) + circ(7, 7, 3.2, INK);
    return g + GT(16, -2, 1, fl(rr(-14, -12, 32, 32, 7), SHD2, 'opacity=".2"') + die, 14) + GT(-16, 2, .7, fl(rr(-12, -20, 24, 30, 10), PAL2.verm) + circ(0, -22, 9, PAL2.verm));
  }
  function sunIcon() {
    let g = '';
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g += fl(`M${f1(Math.cos(a - .22) * 20)} ${f1(Math.sin(a - .22) * 20)}L${f1(Math.cos(a) * 34)} ${f1(Math.sin(a) * 34)}L${f1(Math.cos(a + .22) * 20)} ${f1(Math.sin(a + .22) * 20)}Z`, PAL2.ochre); }
    return g + circ(0, 0, 21, PAL2.honeyLit) + lune(0, 0, 21, 21, 320, 130, PAL2.honey);
  }
  // "a Saturday": a sun and a kite on its string
  const saturdayIcon = () => GT(-14, -12, .9, sunIcon()) + `<path d="M22 14Q14 30 24 44" stroke="${PAL2.woodDk}" stroke-width="2.6" fill="none"/>` + fl('M28 -26L46 -4L28 18L12 -4Z', PAL2.verm) + fl('M28 -26L46 -4L28 -4Z', PAL2.vermLit) + fl('M28 -4L28 18L12 -4Z', PAL2.vermDk);
  // an open eye ("with your eyes open")
  const eyeIcon = () => fl('M-44 0Q0 -40 44 0Q0 40 -44 0Z', PAL2.milk) + `<path d="M-44 0Q0 -40 44 0Q0 40 -44 0Z" fill="none" stroke="${PAL2.tealDk}" stroke-width="5"/>` + circ(0, 0, 17, PAL2.teal) + circ(0, 0, 8, INK) + circ(5, -6, 4, '#ffffff') + [-30, -15, 0, 15, 30].map(x => `<path d="M${x} ${-Math.round(27 - Math.abs(x) * .3)}l${f1(x * .12)} -10" stroke="${PAL2.tealDk}" stroke-width="4" stroke-linecap="round"/>`).join('');
  // the golden cup and the palace (the treasures of Egypt: objects only)
  function cupIcon() {
    const b = 'M-30 -40H30Q30 -6 8 2V24Q8 30 20 34V40H-20V34Q-8 30 -8 24V2Q-30 -6 -30 -40Z';
    return fl(b, PAL2.gold) + clipIn(b, fl('M4 -50H40V50H2Z', PAL2.goldDk) + fl('M-30 -28H30V-22H-30Z', PAL2.teal, 'opacity=".8"')) + ell(0, -40, 30, 6, PAL2.goldLit) + circ(-14, -14, 4, '#fff3c4', 'opacity=".8"');
  }
  function palaceIcon() {
    let g = fl('M-52 40H52V32H-52Z', PAL2.ochreDk) + fl('M-44 32L-38 -34H-14L-10 32Z', PAL2.ochreLit) + fl('M44 32L38 -34H14L10 32Z', PAL2.ochre) + fl('M-10 32V-6H10V32Z', PAL2.woodDk);
    g += fl('M-42 -34H-10V-42H-42Z M10 -34H42V-42H10Z', PAL2.teal) + fl('M-12 -6Q0 -22 12 -6Z', PAL2.ochreDk) + fl('M-46 -42H46V-48H-46Z', PAL2.gold);
    return g + circ(0, -30, 6, PAL2.gold);
  }
  // a shield with a check ("it guards them")
  const shieldIcon = () => { const d = 'M0 -46Q24 -34 42 -36Q44 14 0 46Q-44 14 -42 -36Q-24 -34 0 -46Z'; return fl(d, PAL2.teal) + clipIn(d, fl('M0 -60H60V60H0Z', PAL2.tealDk)) + fl('M0 -34Q18 -26 32 -27Q32 8 0 34Q-32 8 -32 -27Q-18 -26 0 -34Z', PAL2.milk) + check(0, 4, .9, PAL2.mossDk, 8); };
  // a bell (subscribe)
  const bellIcon = () => fl('M-22 14Q-22 -22 0 -24Q22 -22 22 14L28 20H-28Z', PAL2.honey) + fl('M0 -24Q22 -22 22 14L28 20H4Z', PAL2.ochre) + circ(0, 26, 6, PAL2.ochreDk) + circ(0, -27, 4, PAL2.ochreDk);
  // a cottage with a heart: "a family" (a home, not people)
  const cottage = () => fl(rr(-40, 27, 80, 6, 3), PAL2.sage) + fl('M16 -36H26V-14H16Z', PAL2.woodDk) + fl('M-30 -6H30V30H-30Z', PAL2.roseLit) + fl('M14 -6H30V30H14Z', dk(PAL2.roseLit, .14)) + fl('M-40 -2L0 -36L40 -2Z', PAL2.coral) + fl('M0 -36L40 -2L0 -2Z', PAL2.coralDk) + fl(rr(-10, 6, 18, 24, 7), PAL2.plum) + fl('M-26 2H-16V12H-26Z', PAL2.honey) + heart(20, 12, .62, PAL2.verm);
  // a clay pot with a sprout in it (keep the seeds growing), g 0..1 grows it
  const potSprout = g => GT(0, 8, .5 + .7 * g, sprout2(1)) + fl('M-30 8H30L24 44H-24Z', PAL2.coral) + fl('M8 8H30L24 44H10Z', PAL2.coralDk) + fl(rr(-34, 2, 68, 12, 4), PAL2.coralLit);
  // a small ghost tag for chips, pans and pages (the real PROP, quiet: no glow, no string, no "Ooooo")
  const miniGhost = (t, s, o = {}) => PROP.ghostPriceTag(Object.assign({ t, s, oo: 0, glow: 0, string: false }, o));

  // ═════════════ STEWARD CHALLENGE: Sammy's ghost tag costume (the Old Oak, a bright morning) ═════════════
  const K0 = S('k00');
  const HZ = { x: 740, y: 940 }, GS = 1.12, GHY = 846, SAMX = 1030;
  const oakDay = (t, c, inner) => world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + inner]]);
  const tBadge = sfxN('badge', K0 - .2, S('k01'), [K0 + .4])[0];
  const tBoo = WW('k01', ['boo'], 0, S('k01'));
  const tGig = WW('k01', ["i'm", 'im'], 0, tBoo + .66);
  const tGhost1 = WW('k01', ['ghost'], 0, frac('k01', .3));
  const tSteward = WW('k01', ['steward'], 0, frac('k01', .72));
  const tChal = WW('k01', ['challenge'], 0, frac('k01', .85));
  const SC2 = S('k02') - .12;
  const tChoose = WW('k02', ['choose'], 0, frac('k02', .05)), tSnack = WW('k02', ['snack'], 0, frac('k02', .24)), tGame = WW('k02', ['game'], 0, frac('k02', .34));
  const tSat = WW('k02', ['saturday'], 0, frac('k02', .5)), tSay = WW('k02', ['say'], 0, frac('k02', .62)), tGhost2 = WW('k02', ['ghost'], 0, frac('k02', .73)), tGiving = WW('k02', ['giving', 'give'], 0, frac('k02', .93));
  const SC3 = S('k04') - .15;
  const tWorth = WW('k04', ['worth'], 0, frac('k04', .12)), tYes = WW('k04', ['yes'], 0, frac('k04', .37)), tBad = WW('k04', ['bad'], 0, frac('k04', .61)), tEyes = WW('k04', ['eyes'], 0, frac('k04', .91));
  const SC4 = S('k05') - .25;
  const tGrown = WW('k05', ['grown'], 0, frac('k05', .3)), tPage = WW('k05', ['page'], 0, frac('k05', .5)), tJournal = WW('k05', ['journal'], 0, frac('k05', .88));
  const tDraw = WW('k05', ['draw'], 0, S('k05') + .05);
  const SC5 = S('k06') - .15;
  const tSwish = sfxN('swish', S('k06') - .1, En('k06'), [S('k06') + .2])[0];
  const tAny = WW('k07', ['anything'], 0, frac('k07', .2)), tIs = WW('k07', ['is'], 0, frac('k07', .65));
  const tTurn = tAny + .5, tBump = (tAny + tIs) / 2 + .12;
  // Sammy in the ghost sheet: where he floats, how he leans and squashes
  function ghostSam(t) {
    let x = lerp(1260, 1090, prog(t, K0 - .3, K0 + 1.8, Ease.out)), y = GHY + Math.sin(t * 2.2) * 8, rot = Math.sin(t * 1.6) * 4, sx = 1, sy = 1, f = -1;
    let mood = 'happy', lk = [.3, .05], slip = 0;
    if (t < SC2) {
      // Boo: anticipation (rise, lean back), the lunge toward Hazel (stretch), the settle; then the giggle
      const an = prog(t, tBoo - .42, tBoo - .06, Ease.sine) * (1 - prog(t, tBoo - .06, tBoo + .08, Ease.out));
      const lu = prog(t, tBoo - .06, tBoo + .12, Ease.out), k = hop(t, tBoo - .06, .4, 1);
      y -= 22 * an; rot += 9 * an - 11 * k; sy += .06 * an - .08 * k; sx += -.04 * an + .1 * k;
      x -= 66 * lu;
      const gg = env(t, tGig - .05, tGig + .9, .1, .3);
      rot += Math.sin((t - tGig) * 21) * 3.5 * gg; y -= Math.abs(Math.sin((t - tGig) * 14)) * 5 * gg;
      mood = t > tBoo - .45 && t < tBoo + .3 ? 'determined' : t > tBoo + .3 ? 'joy' : 'happy';
      if (t > tGig + .9) mood = 'excited';
      lk = [.4, .05];
      if (t > tSteward - .2) lk = [-.2, -.1];
      return { x, y, rot, sx, sy, f, mood, look: lk, slip };
    }
    x = SAMX; f = 1; lk = [.5, -.2];
    if (t < SC5) {
      // reading the card, then the balance; to the camera on "eyes open"; to the viewer for the journal
      if (t >= SC3 && t < SC4) {
        lk = [.6, .1];
        if (t > tYes - .1) { mood = 'joy'; y -= hop(t, tYes, .4, 14); }
        if (t > tBad - .1) { mood = 'happy'; lk = [.6, 0]; }
        if (t > tEyes - .15) { mood = 'wonder'; lk = [-.15, 0]; sy += .06 * hop(t, tEyes - .1, .3, 1); }
      } else if (t >= SC4) {
        mood = 'excited'; lk = [-.15, 0];
        y -= hop(t, tPage - .05, .4, 12);
        if (t > tPage + .2) lk = [.6, -.4];
        if (t > tJournal - .1) lk = [-.1, 0];
      } else if (t > tSay) lk = [.6, -.5];
      return { x, y, rot, sx, sy, f, mood, look: lk, slip };
    }
    // the sheet slips down over his eyes; he wobbles, turns about blindly and bumps into Hazel
    slip = prog(t, tSwish - .1, tSwish + .16, Ease.in) - .12 * hop(t, tSwish + .16, .3, 1);
    mood = 'wonder';
    const wob = prog(t, tSwish + .2, tSwish + .6);
    rot += Math.sin(t * 4.2) * 7 * wob; x += Math.sin(t * 2.6) * 10 * wob;
    y -= hop(t, tSwish + .1, .35, 10);
    const tk = clamp((t - tTurn) / .24); // the turn: a quick squash, the facing flips at its middle
    if (tk > 0) { f = tk < .5 ? 1 : -1; sx *= 1 - .55 * Math.sin(tk * Math.PI); }
    const dr = prog(t, tTurn + .2, tBump, Ease.in), back = prog(t, tBump, tBump + .45, Ease.out);
    x += -176 * dr + 52 * back;
    const bk = hop(t, tBump, .32, 1);
    sx *= 1 - .16 * bk; sy *= 1 + .1 * bk; rot += 10 * bk;
    if (t > tIs - .2) { rot += -6 * prog(t, tIs - .2, tIs + .2); mood = 'happy'; }
    return { x, y, rot, sx, sy, f, mood, look: [.2, -.3], slip };
  }
  // Hazel: startled by the Boo, laughs; explains; steadies the blind little ghost
  function hazelC(t, g) {
    let pose = 'clip', mood = 'happy', lk = lookTo(HZ.x, 1, g.x, -.25), y = HZ.y, rot = 0, sy = 1, headDy = 0;
    if (t < SC2) {
      const sc = prog(t, tBoo - .02, tBoo + .08, Ease.out) * (1 - prog(t, tBoo + .55, tBoo + .85));
      if (sc > .3) { pose = 'gasp'; mood = 'gasp'; }
      y -= hop(t, tBoo, .34, 24); rot = -7 * sc; sy = 1 + .07 * hop(t, tBoo, .3, 1) - .05 * hop(t, tBoo + .34, .2, 1);
      if (t > tBoo + .6) { mood = 'joy'; headDy = Math.abs(Math.sin((t - tBoo) * 13)) * 4 * (1 - prog(t, tGig + 1.2, tGig + 1.8)); }
      if (t > tSteward - .3) { mood = 'joy'; lk = [.5, -.4]; }
    } else if (t < SC3) {
      lk = [.15, -.05];
      if (t > tSnack - .3) lk = [.7, -.5];
      if (t > tSay - .15 && t < tGiving + .6) { pose = 'point'; lk = [.8, -.6]; }
      if (t > S('k03') - .1) { pose = 'tap'; lk = [.7, -.5]; headDy = hop(t, S('k03') + .5, .4, 5) + hop(t, S('k03') + 1.6, .4, 5); }
    } else if (t < SC4) {
      lk = [.6, -.2];
      if (t > tYes - .1 && t < tBad - .3) { mood = 'joy'; y -= hop(t, tYes, .4, 12); }
      if (t > tEyes - .15) { pose = 'gasp'; mood = 'wonder'; lk = [0, 0]; }
    } else if (t < SC5) {
      lk = lookTo(HZ.x, 1, g.x, -.3);
      headDy = hop(t, tGrown, .4, 5) + hop(t, tPage, .4, 5) + hop(t, tJournal, .4, 5);
      if (t > tPage - .2) mood = 'joy';
    } else {
      lk = lookTo(HZ.x, 1, g.x, -.3);
      const bk = prog(t, tBump - .04, tBump + .1, Ease.out) * (1 - prog(t, tBump + .6, tBump + 1.0));
      rot = -6 * bk; if (bk > .3) { pose = 'gasp'; mood = 'gasp'; }
      if (t > tBump + .7) { mood = 'joy'; headDy = Math.abs(Math.sin((t - tBump) * 12)) * 4; }
      if (t < tBump - .2 && t > tSwish) mood = 'wonder';
    }
    return A('hazel', t, { x: HZ.x, y, s: 1, rot, sy, pose, mood, look: lk, headDy });
  }
  function chalCast(t) {
    const g = ghostSam(t);
    let s = hazelC(t, g);
    s += A('sammy', t, { coin: false, x: g.x, y: g.y, s: GS, f: g.f, sx: g.sx, sy: g.sy, rot: g.rot, pose: 'hover', sheet: 1, slip: g.slip, mood: g.mood, look: g.look, wind: .5 });
    return s;
  }
  trans(K0, 'leaf', 1.1, { seed: 61 });
  // SC1 (k00-k01): the challenge badge; the little ghost floats in and says "Boo!"; a ghost tag pops up beside him
  cut(K0, t => {
    const c = camKF(t, [[K0, [1040, 640, 1.18]], [tBoo, [1030, 648, 1.2]], [SC2, [1010, 660, 1.24]]]);
    let inner = chalCast(t);
    const gp = prog(t, tGhost1 - .15, tGhost1 + .5, Ease.lin);
    if (gp > 0) inner += PROP.ghostPriceTag({ x: 1190, y: 600, s: .5, t, p: gp, oo: 0, mood: 'smile' }) + (gp < 1 ? FX.sparkles(t, 1190, 600, 80, 4, 21, '#fff3c4') : '');
    let s = oakDay(t, c, inner);
    const p = prog(t, tBadge - .1, tBadge + .5, Ease.lin), out = prog(t, tChal + .35, tChal + .75, Ease.in);
    if (p > 0 && out < 1) {
      const bump = .06 * hop(t, tSteward - .05, .4, 1);
      s += `<g transform="translate(700 290) scale(${f2(.88 * (1 - out) * (1 + bump))})">${FX.badge(0, 0, '', 'STEWARD CHALLENGE', p, t)}${OP(clamp(p * 2 - 1), txt(0, -50, 'THIS WEEK’S', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 2, max: 250 }))}</g>`;
      if (out < .3 && t > tSteward - .1) s += FX.sparkles(t, 700, 290, 300, 9, 23, '#fff3c4');
    }
    return s;
  });
  // the challenge card (screen space, right): a snack, a game, a Saturday; the ghost tag; then WHEN / I WILL
  function challengeCard(t) {
    const p = pop(t, SC2 + .05, .55);
    if (p <= 0) return '';
    let g = OP(pop(t, tChoose - .1, .4), txt(0, -236, 'When you choose…', { size: 46, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 760 }));
    const items = [[tSnack, muffinIcon(), 'a snack'], [tGame, gameIcon(), 'a game'], [tSat, saturdayIcon(), 'a Saturday']];
    const k3 = prog(t, S('k03') - .35, S('k03') + .1);
    items.forEach(([ta, ic, lab], i) => {
      const q = pop(t, ta - .15, .45); if (q <= 0) return;
      const x = -270 + i * 270, dim = i && t > tSay ? .55 + .45 * (1 - prog(t, tSay, tSay + .4)) : 1;
      let c = chip(x, -124, 64, ic, q) + OP(clamp((q - .4) / .4), txt(x, -22, lab, { size: 36, font: 'Nunito', weight: 900, fill: INK, stroke: false, max: 240 }));
      if (i === 0) {
        const ring = prog(t, tSay - .05, tSay + .35, EB);
        if (ring > 0) c += `<circle cx="${x}" cy="-124" r="${f1(76 * ring)}" fill="none" stroke="${PAL2.honey}" stroke-width="8"/>` + OP(clamp(ring * 2 - 1), check(x + 52, -70, 1.1));
      }
      g += OP(dim, c);
    });
    // the ghost tag floats out of the game chip: the thing you give up
    const gq = prog(t, tGhost2 - .2, tGhost2 + .55, Ease.io), row = 1 - k3;
    if (gq > 0 && row > 0) {
      const gx = lerp(0, -250, gq), gy = lerp(-124, 110, gq) - Math.sin(gq * Math.PI) * 60;
      g += OP(row, miniGhost(t, .6, { x: gx, y: gy, p: clamp(gq * 2), mood: 'smile', glow: .6 }));
      const tq = pop(t, tGhost2 + .1, .45);
      if (tq > 0) g += OP(Math.min(tq, row), txt(-70, 102, 'your ghost tag', { size: 48, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, anchor: 'start', max: 460 }));
      const eq = pop(t, tGiving - .25, .45);
      if (eq > 0) g += OP(Math.min(eq, row), txt(-70, 162, '= the thing you give up', { size: 38, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, anchor: 'start', max: 460 }));
    }
    // k03: WHEN I make a choice, I WILL name my ghost tag out loud.
    const r1 = pop(t, S('k03') - .1, .45), r2 = pop(t, S('k03') + .45, .45), L = -400;
    if (r1 > 0) g += OP(r1, tag(L, 44, 176, TEAL) + txt(L + 88, 88, 'WHEN', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 }) + txt(L + 198, 92, 'I make a choice,', { size: 46, font: 'Fraunces', weight: 800, anchor: 'start', fill: INK, stroke: false, max: 580 }));
    if (r2 > 0) g += OP(r2, tag(L, 150, 196, TERRA) + txt(L + 98, 194, 'I WILL', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 }) + txt(L + 218, 198, 'name my ghost tag', { size: 46, font: 'Fraunces', weight: 800, anchor: 'start', fill: INK, stroke: false, max: 560 }) + txt(L + 218, 252, 'out loud.', { size: 46, font: 'Fraunces', weight: 800, anchor: 'start', fill: INK, stroke: false, max: 560 }));
    if (r2 > .5) g += OP(clamp((r2 - .5) * 2), miniGhost(t, .34, { x: 330, y: 236, mood: 'smile' }));
    return FX.parch(1440, 400, 880, 620, g, p, { _raw: true });
  }
  // SC2 (k02-k03): Hazel says the challenge; the card builds on her words
  cut(SC2, t => {
    const c = camKF(t, [[SC2, [1120, 660, 1.12]], [S('k03'), [1128, 664, 1.14]], [SC3, [1132, 666, 1.15]]]);
    let s = oakDay(t, c, chalCast(t)) + challengeCard(t);
    const tk = pop(t, S('k03') + .9, .5);
    if (tk > 0) s += `<g transform="translate(1110 716) rotate(-6) scale(${f2(PS(tk))})">${pillText(0, 0, 'This week!', { size: 40, bg: GOLD })}</g>`;
    return s;
  });
  // SC3 (k04): was it worth it? A balance on the grass: the snack against its ghost tag; yes, it was
  cut(SC3, t => {
    const c = camKF(t, [[SC3, [1100, 700, 1.3]], [tEyes - .6, [1106, 702, 1.33]], [SC4, [1112, 704, 1.36]]]);
    const ay = Math.max(0, t - tYes), tip = -1 * prog(t, tYes - .1, tYes + .5, EB) + (t > tYes ? .25 * Math.sin(ay * 3) * Math.exp(-ay * 2) : 0);
    const gh = hop(t, tBad - .05, .4, 1);
    const right = `<g transform="translate(0 ${f1(-34 - 26 * gh)})">${miniGhost(t, .3, { mood: t > tBad - .1 ? 'smile' : 'oo' })}</g>`;
    const left = GT(0, -40, .74, muffinIcon());
    let inner = chalCast(t) + PROP.balance6({ x: 1470, y: 936, s: 1.25, tip, left, right, t });
    if (t > tBad - .05 && t < tBad + 1.2) inner += OP(1 - prog(t, tBad + .7, tBad + 1.2), heart(1470 + 116 * 1.25, 936 - 250 - 20 * prog(t, tBad, tBad + 1.2), 1.6, PAL2.verm));
    let s = oakDay(t, c, inner);
    s += pillText(1450, 300, 'Was it worth it?', { size: 52, op: pop(t, tWorth - .15, .45) });
    const yq = pop(t, tYes - .05, .4);
    if (yq > 0) s += `<g transform="translate(1196 410) rotate(-8) scale(${f2(PS(yq))})">${pillText(0, 0, 'Yes!', { size: 52, bg: GOLD, icon: check(0, 4, .9, PAL2.mossDk, 8), iconW: 50 })}</g>`;
    const e = pop(t, tEyes - .2, .45);
    if (e > 0) s += `<g transform="translate(960 112) scale(${f2(PS(e))})">${pillText(0, 0, 'Choose with your eyes open!', { size: 50, icon: GT(0, 0, .62, eyeIcon()), iconW: 70 })}</g>`;
    return s;
  });
  // the Steward's Seed Journal, page six: My Ghost Tags
  function journal6(t) {
    const cover = 'M-344 -180Q-170 -206 0 -178Q170 -206 344 -180V196Q170 172 0 198Q-170 172 -344 196Z';
    let b = fl(cover, SHD2, 'opacity=".22" transform="translate(9 11)"') + fl(cover, PAL2.slate) + clipIn(cover, fl('M-360 -220H-120V220H-360Z', PAL2.slateLit) + fl('M120 -220H360V220H120Z', PAL2.slateDk));
    b += fl('M-330 170Q-170 146 0 172Q170 146 330 170L330 184Q170 160 0 186Q-170 160 -330 184Z', PAL2.paper3);
    b += fl('M-330 -170Q-170 -196 0 -168Q170 -196 330 -170V170Q170 146 0 172Q-170 146 -330 170Z', PAL2.milk);
    b += fl('M-40 -172Q-16 -170 0 -168V172Q-16 168 -40 170Z', PAL2.paper2) + fl('M0 -168Q14 -170 30 -172V170Q14 168 0 172Z', PAL2.paper) + fl('M-1.6 -168H1.6V172H-1.6Z', PAL2.paper3);
    b += txt(-166, -104, 'My Ghost', { size: 48, font: 'Caveat', weight: 700, fill: BROWN, stroke: false }) + txt(-166, -56, 'Tags', { size: 48, font: 'Caveat', weight: 700, fill: BROWN, stroke: false });
    b += miniGhost(t, .62, { x: -166, y: 50, mood: 'smile' });
    const rows = [['I chose:', GT(0, 0, .5, muffinIcon())], ['I gave up:', miniGhost(t, .22, {})], ['Worth it?', check(0, 0, 1.2)]];
    rows.forEach(([lab, ic], i) => { const y = -96 + i * 84; b += GT(72, y - 8, 1, ic) + txt(124, y + 6, lab, { size: 44, font: 'Caveat', weight: 700, fill: INK, stroke: false, anchor: 'start', max: 190 }) + `<path d="M124 ${y + 20}h184" stroke="${PAL2.paper3}" stroke-width="4" stroke-linecap="round"/>`; });
    b += txt(170, 148, 'page 6', { size: 44, font: 'Caveat', weight: 700, fill: TEAL, stroke: false });
    return b;
  }
  // SC4 (k05): Sammy to the viewer: draw your ghost tags with a grown-up; the Journal opens on page six
  cut(SC4, t => {
    const c = camKF(t, [[SC4, [1010, 702, 1.42]], [SC5, [1000, 706, 1.47]]]);
    let s = oakDay(t, c, chalCast(t));
    const gu = pop(t, tGrown - .15, .45);
    if (gu > 0) s += `<g transform="translate(1450 616) rotate(3) scale(${f2(PS(gu))})">${pillText(0, 0, 'with a grown-up', { size: 40, font: 'Nunito', icon: GT(0, 0, .62, cottage()), iconW: 54 })}</g>`;
    const j = pop(t, tDraw - .1, .6), jp = pop(t, tPage - .2, .45);
    if (j > 0) {
      s += `<g transform="translate(1440 330) rotate(${f2((1 - Math.min(1, j)) * -8)}) scale(${f2(.74 * PS(j))})">${journal6(t)}</g>`;
      if (jp > 0) s += `<g transform="translate(1440 92) scale(${f2(PS(jp))})">${pillText(0, 0, 'Steward’s Seed Journal · page 6', { size: 40, font: 'Nunito' })}</g>`;
      if (t > tPage - .2 && t < tPage + 1.6) s += OP(1 - prog(t, tPage + 1, tPage + 1.6), FX.sparkles(t, 1440, 330, 260, 7, 27, '#fff3c4'));
    }
    return s;
  });
  // SC5 (k06-k07): the sheet slips over his eyes; "I can't see anything." He bumps into Hazel. "Is this the unseen?"
  cut(SC5, t => {
    const c = camKF(t, [[SC5, [910, 700, 1.3]], [tBump, [890, 702, 1.33]], [S('q00'), [880, 704, 1.36]]]);
    let s = oakDay(t, c, chalCast(t));
    const sh = shake(t, tBump, 3, .25);
    if (sh[0]) s = `<g transform="translate(${f1(sh[0])} ${f1(sh[1])})">${s}</g>`;
    return s;
  });

  // ═════════════ SEED RECAP: Professor Hoot, guest host, perched on the board; acorns in tiny reading glasses ═════════════
  const Q0 = S('q00');
  const OW = { x: 1488, y: 123, s: .64 }, BX = 900;
  const AC = [252, 382, 512, 642].map(y => [1562, y]);
  const KID = { sammy: 640, hazel: 900, benny: 1170, y: 1040 };
  const tDing = sfxN('ding', Q0 - .2, S('q01'), [Q0 + .3])[0];
  const tQ1 = WW('q01', ['question'], 0, frac('q01', .4));
  const RQ = [
    { q: 'q01', pause: 'q02', a: 'q03', n: 'QUESTION 1', lines: ['What do we call the next-best thing', 'you give up when you choose?'], prompt: 'What’s it called?' },
    { q: 'q04', pause: 'q05', a: 'q06', n: 'QUESTION 2', lines: ['What was the ghost tag', 'on Felix’s kit?'], prompt: 'What was it?' },
    { q: 'q07', pause: 'q08', a: 'q09', n: 'QUESTION 3', lines: ['What treasure did Moses give up', 'to stand with God’s people?'], prompt: 'What did he give up?' },
  ];
  RQ.forEach((r, i) => { r.t0 = i === 0 ? tQ1 - .2 : WW(r.q, ['question'], 0, S(r.q)) - .15; });
  const tPast = WW('q10', ['past'], 0, frac('q10', .25)), tMoney = WW('q10', ['money'], 0, frac('q10', .38)), tTerr = WW('q10', ['terrible'], 0, frac('q10', .74));
  const tServ = WW('q12', ['servant'], 0, frac('q12', .1)), tMast = WW('q12', ['master'], 0, frac('q12', .55)), tSplen = WW('q12', ['splendid'], 0, frac('q12', .85));
  const RC = [Q0, S('q04') - .3, S('q07') - .3, S('q10') - .25];
  // which acorn is "current" (0-3), and when each is answered
  const curQ = t => t < RC[1] ? 0 : t < RC[2] ? 1 : t < RC[3] ? 2 : 3;
  const answered = k => [S('q03'), S('q06'), S('q09'), tSplen - .05][k];
  function acorns(t) {
    let s = '';
    const cq = curQ(t);
    AC.forEach(([x, y], k) => {
      const gl = hop(t, tDing + k * .16, .45, 1), done = t >= answered(k);
      const bob = Math.sin(t * 2 + k) * 2 + hop(t, answered(k), .4, 10);
      if (k === cq && !done && t > Q0 + 1.2) s += `<circle cx="${x}" cy="${y}" r="58" fill="none" stroke="${PAL2.honey}" stroke-width="5" stroke-dasharray="14 10" transform="rotate(${f1(t * 40)} ${x} ${y})" opacity=".9"/>`;
      s += PROP.specsAcorn6({ x, y: y - bob, s: .9, lit: done, glint: Math.max(gl, done ? hop(t, answered(k), .6, 1) : 0) });
      if (done) s += OP(prog(t, answered(k), answered(k) + .3), check(x + 34, y + 30, .9, PAL2.honeyLit, 7));
    });
    return s;
  }
  // the owl perched on the board's top edge (facing left, over the board)
  function recapOwl(t) {
    const r = RQ.find(q => t >= S(q.q) - .2 && t < S(q.a) + .2), inPause = RQ.some(q => between(t, S(q.pause) - .1, S(q.a))) || between(t, S('q11') - .1, S('q12'));
    let pose = 'gesture', mood = 'happy', lk = [.6, .55], extra = {};
    if (t < Q0 + .9) { pose = 'idle'; lk = [0, .1]; }
    else if (t < tQ1 - .2) { pose = 'present'; mood = 'joy'; lk = [0, .05]; }
    if (r && t > r.t0 - .1 && t < r.t0 + 1.2) { pose = 'point'; lk = [.7, .5]; }
    if (inPause) { pose = 'idle'; lk = [0, .05]; extra = { tilt: -6 }; }
    if (RQ.some(q => between(t, S(q.a), S(q.a) + 1.1))) { pose = 'present'; mood = 'joy'; lk = [0, .1]; }
    if (between(t, tPast - .3, tPast + 1.0)) { pose = 'present'; lk = [.5, .5]; }
    if (t > tSplen - .1) { pose = 'wink'; mood = 'joy'; lk = [0, .05]; extra = { wink: 1 }; }
    const perch = hop(t, Q0 + .35, .4, 1);
    return A('owl', t, Object.assign({ x: OW.x, y: OW.y, s: OW.s, f: -1, sy: 1 - .06 * perch, pose, mood, look: lk }, extra));
  }
  // the three friends at the front of the stage: they answer in the pauses and cheer the answers
  function frontRow(t) {
    const inPause = RQ.some(q => between(t, S(q.pause) - .1, S(q.a))) || between(t, S('q11') - .1, S('q12'));
    const cheerT = RQ.map(q => S(q.a)).concat([tServ, tSplen]).find(a => between(t, a, a + 1.3));
    let s = '';
    const up0 = [.55, -.75];
    // Sammy
    let sp = 'stand', sm = 'happy', up = 0, sl = up0;
    if (inPause) { sp = 'raise'; sm = 'excited'; sl = [.2, -.4]; up = Math.abs(Math.sin(t * 7)) * 4; }
    else if (cheerT !== undefined) { sm = 'joy'; up = hop(t, cheerT + .02, .38, 24); }
    else if (t < Q0 + 1.0) { sm = 'excited'; up = hop(t, tDing - .05, .4, 16); }
    s += A('sammy', t, { coin: false, x: KID.sammy, y: KID.y - up, s: 1.0, f: 1, pose: sp, mood: sm, look: sl, lift: 1 });
    // Hazel
    let hp = 'clip', hm = 'happy', hu = 0, hl = up0;
    if (inPause) { hp = 'tap'; hm = 'happy'; hl = [.3, -.5]; }
    else if (cheerT !== undefined) { hp = 'gasp'; hm = 'joy'; hu = hop(t, cheerT + .1, .38, 16); }
    s += A('hazel', t, { x: KID.hazel, y: KID.y - hu, s: .95, f: 1, pose: hp, mood: hm, look: hl });
    // Benny
    let bp = 'idle', bm = 'happy', bu = 0, bl = up0;
    if (inPause) { bp = 'think'; bm = 'happy'; bl = [.3, -.6]; }
    else if (cheerT !== undefined) { bp = 'excited'; bm = 'joy'; bu = hop(t, cheerT + .16, .38, 16); }
    s += A('benny', t, { x: KID.benny, y: KID.y - bu, s: .9, f: 1, pose: bp, mood: bm, look: bl });
    return s;
  }
  // the board: the questions, the pauses and the answers, chalked in
  function qBoard(t, i) {
    let b = '';
    if (i === 0) { const w = pop(t, Q0 + .5, .6) * (1 - prog(t, tQ1 - .55, tQ1 - .2)); if (w > 0) b += OP(w, txt(BX, 450, 'A guest Seed Recap!', { size: 96, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 1100 })); }
    const r = RQ[i], p = pop(t, r.t0, .5);
    if (p <= 0) return b;
    let q = txt(BX, 236, r.n, { size: 38, font: 'Nunito', weight: 900, fill: CHALKY, stroke: false, ls: 5 });
    q += txt(BX, 320, r.lines[0], { size: 68, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 1120 }) + txt(BX, 396, r.lines[1], { size: 68, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 1120 });
    const pa = B(r.pause), fr = clamp((t - pa.start) / (pa.end - pa.start));
    const bq = pop(t, pa.start - .15, .4) * (1 - prog(t, S(r.a) - .12, S(r.a) + .06));
    if (bq > 0) q += sayBubble(BX, 566, r.prompt, fr, bq);
    const a = pop(t, S(r.a) - .1, .5);
    if (a > 0) {
      const k = PS(a);
      if (i === 0) {
        const tg = WW('q03', ['ghost'], 0, frac('q03', .7));
        q += `<g transform="translate(${BX + 110} 560) scale(${f2(k)})">${txt(0, 0, 'Opportunity cost!', { size: 92, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false, max: 760 })}</g>`;
        q += miniGhost(t, .62, { x: BX - 400, y: 560, p: a, mood: 'smile', glow: .5 });
        q += OP(prog(t, tg - .25, tg + .15), txt(BX + 110, 646, 'the ghost tag', { size: 48, font: 'Nunito', weight: 900, fill: CHALK, stroke: false, max: 700 }));
      } else if (i === 1) {
        const tn = WW('q06', ['never'], 0, frac('q06', .6));
        q += GT(BX - 390, 640, 1.35 * k, PROP.berryStandModel({}));
        q += miniGhost(t, .4, { x: BX - 390, y: 440, p: a, faint: .35 });
        q += `<g transform="translate(${BX + 110} 548) scale(${f2(k)})">${txt(0, 0, 'The berry-ade stand', { size: 78, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false, max: 780 })}</g>`;
        q += OP(prog(t, tn - .5, tn - .1), txt(BX + 110, 636, 'Benny would never build!', { size: 64, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 780 }));
      } else {
        const tp = WW('q09', ['palace'], 0, frac('q09', .8));
        q += GT(BX - 460, 570, 1.05 * k, cupIcon()) + FX.sparkles(t, BX - 460, 540, 60, 3, 31, '#fff3c4');
        const pq = pop(t, tp - .2, .45);
        if (pq > 0) q += GT(BX - 320, 570, 1.05 * PS(pq), palaceIcon());
        q += `<g transform="translate(${BX + 130} 548) scale(${f2(k)})">${txt(0, 0, 'The treasures of Egypt', { size: 74, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false, max: 760 })}</g>`;
        q += OP(prog(t, tp - .45, tp - .05), txt(BX + 130, 636, 'and the palace!', { size: 64, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 760 }));
      }
      if (t < S(r.a) + 1.2) q += FX.sparkles(t, BX + 100, 560, 420, 9, 71 + i, '#fff3c4');
    }
    return b + OP(p, q);
  }
  // the Seed from the Past (Episode 3): Money is a good ____, but a terrible ____?
  let _blank = null;
  function blankLayout() {
    if (_blank) return _blank;
    const sz = 72, bw = 270;
    const L = [['Money is a good', ',', 388], ['but a terrible', '?', 480]].map(([a, z, y]) => {
      const wa = textW(a + ' ', sz, 'Caveat', 700), wz = textW(z, sz, 'Caveat', 700), tot = wa + bw + wz, x0 = BX + 120 - tot / 2;
      return { a, z, y, x0, bx: x0 + wa };
    });
    const out = { sz, bw, L };
    if (fontsReady()) _blank = out;
    return out;
  }
  function seedBoard(t) {
    let b = OP(pop(t, S('q10') - .1, .5), txt(BX, 236, 'A SEED FROM THE PAST', { size: 38, font: 'Nunito', weight: 900, fill: CHALKY, stroke: false, ls: 5 }));
    // (the card pops once the camera has eased out from the owl far enough to show it whole)
    const ep = pop(t, Math.max(tPast - .2, tMoney + .2), .5);
    if (ep > 0) b += `<g transform="translate(${BX - 500} 470) rotate(-4) scale(${f2(PS(ep))})">${card2(210, 230, 12)}${txt(0, -64, 'Episode 3', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, max: 180 })}${coin(0, 26, 48, { glow: .3 })}</g>`;
    const { sz, bw, L } = blankLayout();
    const ans = [[tServ, 'servant'], [tMast, 'master']];
    L.forEach((l, i) => {
      const q = pop(t, i ? tTerr - .3 : tMoney - .2, .45); if (q <= 0) return;
      let g = txt(l.x0, l.y, l.a, { size: sz, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, anchor: 'start' }) + txt(l.bx + bw + 4, l.y, l.z, { size: sz, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, anchor: 'start' });
      g += `<path d="M${f1(l.bx + 8)} ${l.y + 10}H${f1(l.bx + bw - 8)}" stroke="${CHALK}" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
      const w = prog(t, ans[i][0] - .1, ans[i][0] + .45, Ease.sine);
      if (w > 0) g += clipIn(`M${f1(l.bx)} ${l.y - 80}H${f1(l.bx + bw * w)}V${l.y + 24}H${f1(l.bx)}Z`, txt(l.bx + bw / 2, l.y - 4, ans[i][1], { size: 76, font: 'Caveat', weight: 700, fill: GOLD, stroke: false, max: bw - 10 }));
      b += OP(q, g);
    });
    const pa = B('q11'), bq = pop(t, pa.start - .15, .4) * (1 - prog(t, S('q12') - .12, S('q12') + .06));
    if (bq > 0) b += sayBubble(BX + 120, 606, 'Fill in the blanks!', clamp((t - pa.start) / (pa.end - pa.start)), bq, { sub: 'Say them out loud!' });
    const sp = pop(t, tSplen - .1, .45);
    if (sp > 0) b += `<g transform="translate(${BX + 120} 630) rotate(-3) scale(${f2(PS(sp))})">${txt(0, 0, 'Splendid!', { size: 90, font: 'Caveat', weight: 700, fill: GOLD, stroke: false })}</g>` + FX.sparkles(t, BX + 120, 560, 480, 10, 85, '#fff3c4');
    const ok = SFX('correct', S('q12') - .1, En('q12'))[0];
    if (ok && t > ok && t < ok + 1.4) b += FX.sparkles(t, BX + 120, 430, 520, 9, 87, '#fff3c4');
    return b;
  }
  // (the recap stage measures near M 75 with the chalkboard on it: a light cream veil (.12) over the plate and the board,
  // under the acorns and the cast, plus a slightly lower saturation in the grade, as the square's cuts do)
  const RC_VEIL = `<rect x="-2400" y="-1600" width="7200" height="4400" fill="#fbf1da" opacity=".12"/>`;
  const recapScene = (t, c, board) => ({ svg: world(c, [[1, P('recap') + board + RC_VEIL + acorns(t) + recapOwl(t) + frontRow(t)]]), grade: 'saturate(.88)' });
  const WIDE_R = [960, 505, .92], OWL_R = [1300, 330, 1.3];
  trans(Q0, 'leaf', 1.1, { seed: 63 });
  // R1-R3: each question starts on the owl, eases out to the whole board as she reads it, breathes in the pause
  RQ.forEach((r, i) => {
    const a = RC[i];
    const keys = i === 0 ? [[a, OWL_R], [tQ1 - .5, [1290, 336, 1.28]], [tQ1 + .9, WIDE_R]] : [[a, [1280, 340, 1.24]], [r.t0 + .1, [1270, 344, 1.22]], [r.t0 + 1.5, WIDE_R]];
    keys.push([S(r.pause) - .3, WIDE_R], [S(r.pause) + 1.2, [956, 500, .95]], [S(r.a) + .5, WIDE_R]);
    cut(a, t => recapScene(t, camKF(t, keys), qBoard(t, i)));
  });
  // R4 (q10-q12): the Seed from the Past
  cut(RC[3], t => recapScene(t, camKF(t, [[RC[3], [1280, 340, 1.24]], [tPast - .2, [1270, 344, 1.22]], [tMoney + .6, WIDE_R], [S('q11') - .3, WIDE_R], [S('q11') + 1.2, [956, 500, .95]], [S('q12') + .4, WIDE_R], [tSplen - .3, WIDE_R], [En('q12') + .8, [1000, 480, .97]]]), seedBoard(t)));

  // ═════════════ MEMORY VERSE SONG: Joshua 24:15, a stomp-and-clap anthem in D at 96 BPM (the meadow) ═════════════
  const SBT = 60 / 96, M0 = S('m00');
  const bt = b => M0 + b * SBT;
  const STOMPS = [0, 1, 4, 5, 12, 13, 28, 29, 74, 75].map(bt), CLAPS = [2, 6, 20, 21, 36, 37].map(bt), LCLAPS = [65, 67, 69, 71, 73].map(bt);
  const tLORD = bt(50), tBIG = bt(76);
  // [text with a row break ' / ', who leads, fallback start (beats), fallback length (beats)] (the lyric captions' text)
  const SONG = [
    ['Choose you this day!', 'sammy', 8, 4],
    ['Whom ye will serve!', 'sammy', 16, 4],
    ['Choose you this day!', 'all', 24, 4],
    ['Whom ye will serve!', 'all', 32, 4],
    ['But as for me and my house, / we will serve the LORD!', 'all', 38, 17],
    ['Joshua twenty-four, fifteen!', 'sammy', 56, 7.5],
    ['Joshua twenty-four, fifteen!', 'all', 64, 10],
  ];
  let _times = null, _lines = null;
  function songTimes() {
    if (_times) return _times;
    const sw = (TL.sungwords || []).filter(l => l.beat === 'm00');
    _times = SONG.map(([raw, who, fb, fd], i) => {
      const rows = raw.split(' / ').map(r => r.split(' ')), words = rows.flat(), l = sw[i];
      let start, end, at;
      if (l && l.words.length === words.length) { start = l.start; end = l.end; at = l.words; }
      else { start = bt(fb); end = bt(fb + fd); at = words.map((w, k) => start + (end - start) * .8 * k / words.length); }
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
  // a small, low puff of dust at the feet on a stomp (two little clouds sliding out to each side, gone in .6 s)
  function stompPuff(t, t0, x, y, i) {
    const dt = t - t0; if (dt < 0 || dt > .6) return '';
    const k = Ease.out(dt / .6), o = .5 * (1 - dt / .6);
    let g = '';
    [-1, 1].forEach((d, j) => {
      const px = x + d * (34 + 46 * k + (i + j) % 2 * 8), py = y - 6 - 10 * k, r = 9 + 9 * k;
      g += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r)}" fill="${PAL2.milk}"/><circle cx="${f1(px - d * r * .8)}" cy="${f1(py + 3)}" r="${f1(r * .7)}" fill="${PAL2.milk}"/>`;
    });
    return `<g opacity="${f2(o)}">${g}</g>`;
  }
  const SGP = { grandpa: 380, hazel: 800, benny: 1090, sammy: 1510, y: 900, top: 800 };
  // the stomp: a lift on the upbeat, the slam on the beat (a squash and a puff of dust)
  function stompAt(t, list) {
    let up = 0, sq = 0, last = null;
    for (const tb of list) {
      const a = t - tb;
      if (a > -.26 && a < 0) up = Math.max(up, Math.sin((a + .26) / .26 * Math.PI / 2));
      if (a >= 0 && a < .24) sq = Math.max(sq, Math.sin(a / .24 * Math.PI));
      if (a >= 0 && a < .7) last = tb;
    }
    return { up, sq, last };
  }
  // the clap: hands apart just before the beat, together on it (k 0 apart .. 1 together)
  function clapAt(t, list) {
    for (const tb of list) { const a = t - tb; if (a > -.3 && a < .22) return { k: a < 0 ? 0 : 1, on: true, tb, apart: a < 0 ? Math.sin((a + .3) / .3 * Math.PI / 2) : 1 - a / .22 }; }
    return { k: 0, on: false };
  }
  function songCast(t) {
    const L = songLines(), l4 = L[4];
    const hymn = t >= l4.at[0] - .3 && t < l4.end + .3;
    const line = songLineAt(t), singing = line && t >= line.at[0] - .3 && t < line.end + .15;
    const solo = singing && line.who === 'sammy';
    const st = stompAt(t, STOMPS), cl = clapAt(t, CLAPS.concat([tBIG])), lc = clapAt(t, LCLAPS);
    const big = hop(t, tBIG, .5, 1);
    const beatPh = (t - M0) / SBT, sway = hymn || t < M0 + .2 ? 0 : Math.sin(beatPh * Math.PI) * 2.5;
    const lift = st.up * 14, sqz = st.sq * .07;
    let s = '';
    // Grandpa: nods on the beat, sings; stomps with them
    s += A('grandpa', t, { x: SGP.grandpa, y: SGP.y - lift * .5, s: .85, sy: 1 - sqz * .6, smile: true, lid: hymn ? .78 : .3, headDy: hymn ? 2 : Math.abs(Math.sin(beatPh * Math.PI)) * 4, look: solo ? [.8, -.25] : [.3, -.1] });
    // Hazel: a clap = paws apart (gasp), then together (pray)
    let hp = 'clip', hm = 'joy';
    const hc = cl.on ? cl : lc;
    if (hc.on) hp = hc.k ? 'pray' : 'gasp';
    if (hymn) { hp = 'pray'; hm = 'happy'; }
    if (t > tBIG + .22) { hp = 'gasp'; hm = 'joy'; }
    s += A('hazel', t, { x: SGP.hazel, y: SGP.y - lift - big * 30, rot: sway, sy: 1 - sqz, pose: hp, mood: hm, look: solo ? [.8, -.35] : [.2, -.1] });
    // Benny: hands apart and together for a clap; folded for the hymn line
    let bo = { pose: 'idle', mood: 'joy' };
    if (hc.on) { const ap = hc.k ? 0 : hc.apart; bo = { mood: 'joy', handN: [lerp(14, 74, ap), lerp(-150, -170, ap)], handF: [lerp(6, -56, ap), lerp(-150, -166, ap)] }; }
    if (hymn) bo = { pose: 'pray', mood: 'pray' };
    if (t > tBIG + .22) bo = { pose: 'excited', mood: 'joy' };
    s += A('benny', t, Object.assign({ x: SGP.benny, y: SGP.y - lift - big * 30, s: .95, rot: -sway, sy: 1 - sqz, f: -1, look: solo ? [-.8, -.4] : [-.2, -.1] }, bo));
    // dust at their feet on each stomp
    if (st.last !== null) [SGP.grandpa, SGP.hazel, SGP.benny].forEach((x, i) => { s += stompPuff(t, st.last, x, SGP.y, i); });
    // Sammy on his stump: sings (eyes closed), hops with the stomps, wings up on the claps
    s += stump(SGP.sammy, SGP.top, 180, 100);
    let sp = singing && !hymn ? 'sing' : 'stand';
    if ((hc.on && hc.k) || (t > tBIG && t < tBIG + .7)) sp = 'raise';
    if (hymn) sp = 'sing';
    s += A('sammy', t, { coin: false, x: SGP.sammy, y: SGP.top + 6 - st.up * 18 - big * 40, s: 1.12, sy: 1 - st.sq * .08, f: -1, pose: sp, notes: solo, mood: hymn ? 'pray' : 'joy', look: [-.3, -.1], lift: 1 });
    if (singing && !solo && !hymn) s += FX.notes(t, line.at[0], 1560, 680, 3, 40);
    if (t > tBIG && t < tBIG + 1.6) s += FX.sparkles(t, 960, 620, 620, 12, 91, '#fff3c4');
    return s;
  }
  const meadowShot = (t, c, inner, over = '') => world(c, [[1, P('meadow') + inner]]) + over;
  const sgB = songTimes()[2].at[0] - .65, sgH = songTimes()[4].at[0] - .6, sgC = songTimes()[5].at[0] - .65;
  trans(M0, 'leaf', 1.1, { seed: 65 });
  // SG1: the stomp-clap intro (title card) and Sammy's two lines, pushing in on him
  cut(M0, t => {
    const L = songTimes();
    const c = camKF(t, [[M0, [960, 620, 1.0]], [M0 + 2.9, [960, 620, 1.0]], [L[0].at[0] + .3, [1270, 660, 1.2]], [L[1].end, [1280, 664, 1.22]], [sgB, [1282, 664, 1.22]]]);
    let s = meadowShot(t, c, songCast(t));
    const ti = env(t, M0 + .3, M0 + 4.1, .5, .5);
    if (ti > 0) s += OP(ti, FX.parch(960, 280, 780, 200, txt(0, -26, 'MEMORY VERSE SONG', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4 }) + txt(0, 50, 'Joshua 24:15', { size: 76, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }), pop(t, M0 + .3, .6), { _raw: true }));
    s += pillText(960, 92, 'Joshua 24:15', { size: 44, op: pop(t, M0 + 3.8, .5) });
    return s + songLyrics(t);
  });
  // SG2: everyone sings the call and answer; big stomps and claps in the gaps
  trans(sgB, 'fade', .7);
  cut(sgB, t => {
    const c = camKF(t, [[sgB, [960, 630, 1.04]], [sgH, [950, 636, 1.08]]]);
    return meadowShot(t, c, songCast(t)) + pillText(960, 92, 'Joshua 24:15', { size: 44 }) + songLyrics(t);
  });
  // SG3: the hymn line, sung still and reverent; a golden glow on "the LORD"
  trans(sgH, 'fade', .8);
  cut(sgH, t => {
    const l4 = songLines()[4];
    const c = camKF(t, [[sgH, [960, 640, 1.0]], [tLORD, [960, 610, 1.06]], [sgC, [962, 606, 1.08]]]);
    const gl = prog(t, tLORD - .3, tLORD + 1.0, Ease.sine) * (1 - prog(t, l4.end - .2, l4.end + 1.0, Ease.sine));
    let over = '';
    if (gl > 0) over = `<g opacity="${f2(gl)}"><circle cx="960" cy="120" r="660" fill="url(#stGlow)" opacity=".5"/>${[-2, -1, 0, 1, 2].map(k => fl(`M${960 + k * 40} 40L${960 + k * 230 - 90} 1080H${960 + k * 230 + 90}Z`, '#fff4c8', 'opacity=".1"')).join('')}</g>` + FX.sparkles(t, 960, 360, 620, 10, 93, '#fff3c4');
    return meadowShot(t, c, songCast(t), over) + pillText(960, 92, 'Joshua 24:15', { size: 44 }) + songLyrics(t);
  });
  // SG4: "Joshua twenty-four, fifteen!" twice (the reference builds on the words); the verse card on the button
  trans(sgC, 'fade', .7);
  // (exactly as the Ring Window's page in part C has it: KJV, two portions, each omission marked with an ellipsis)
  const KJV = '…choose you this day whom ye will serve; …but as for me and my house, we will serve the LORD.';
  cut(sgC, t => {
    const L = songLines(), l5 = L[5].at, l6 = L[6].at, vAt = L[6].end - .1;
    const c = camKF(t, [[sgC, [1300, 670, 1.2]], [l6[0] - .4, [1306, 672, 1.22]], [l6[0] + 1.2, [960, 630, 1.0]], [vAt - .2, [960, 630, 1.0]], [vAt + .9, [960, 560, 1.0]]]);
    let s = meadowShot(t, c, songCast(t));
    const gone = 1 - prog(t, vAt - .4, vAt);
    if (gone > 0) {
      const hit = tt => { const a = t - tt; return a < 0 ? 0 : a < .45 ? EB(a / .45) : 1; };
      const bump = tt => { const a = t - tt; return a < 0 || a > .5 ? 0 : Math.sin(a / .5 * Math.PI) * .12; };
      const jv = hit(l5[0]), n1 = hit(l5[1]), n2 = hit(l5[2]), bm = [bump(l6[0]), bump(l6[1]), bump(l6[2])];
      const big = (x, y, str, size) => print2(x, y, str, { size, font: 'Fraunces', weight: 900, fill: BROWN, under: PAL2.ochre, underOp: 1, off: size * .05 });
      let g = '';
      if (jv > 0) g += `<g transform="translate(960 220) scale(${f2(jv * (1 + bm[0]))})">${pillText(0, 0, 'JOSHUA', { size: 60, ls: 6 })}</g>`;
      if (n1 > 0) g += `<g transform="translate(840 390) scale(${f2(n1 * (1 + bm[1]))}) rotate(-4)">${big(0, 46, '24', 150)}</g>` + OP(clamp(n2 * 2), big(960, 426, ':', 130));
      if (n2 > 0) g += `<g transform="translate(1086 390) scale(${f2(n2 * (1 + bm[2]))}) rotate(4)">${big(0, 46, '15', 150)}</g>`;
      s += OP(gone, g);
    }
    // the memory verse (KJV, exact, marked as a portion) and its meaning in kid words
    const v = pop(t, vAt, .6);
    if (v > 0) s += pillText(960, 88, 'MEMORY VERSE', { size: 40, font: 'Nunito', ls: 4, col: TEAL, op: v }) + FX.verse(960, 284, 1300, KJV, 'Joshua 24:15 (portion)', v, undefined, { size: 50 }) + (v > .5 ? FX.sparkles(t, 960, 284, 520, 8, 95, '#fff3c4') : '');
    const kw = pop(t, vAt + 1.0, .6);
    if (kw > 0) s += FX.parch(960, 522, 1000, 140, txt(0, -16, 'Every day we choose who we’ll follow.', { size: 40, font: 'Nunito', weight: 800, fill: INK, stroke: false, max: 920 }) + txt(0, 40, 'My family and I choose God!', { size: 40, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, max: 920 }), kw, { _raw: true });
    return s + (t < vAt + .6 ? songLyrics(t) : '');
  });

  // ═════════════ OPEN LOOP: Benny's Berry-ade, late afternoon; Sammy wipes the counter, humming; Mrs. Turnip stops ═════════════
  const E0 = S('e00');
  const standAft = (t, c, live, front) => world(c, [[.45, P('e6_stand_back_aft')], [1, P('e6_stand_aft') + P('e6_stand_rear_aft') + P('e6_stand_front_aft') + E6.standLive(t, Object.assign({ time: 'aft' }, live)) + front]]);
  const WIPE = sfxN('e6_wipe', E0, En('e00'), [E0 + .4, E0 + 2.6]);
  const HUM = (TL.sungwords || []).find(l => l.beat === 'e00');
  const humA = HUM ? HUM.start - .3 : E0 + .4, humZ = HUM ? HUM.end + .3 : E0 + 5.8;
  const tSam = WW('e01', ['sammy', 'sami', 'sam'], 0, S('e01') + .1), tVoice = WW('e01', ['voice'], 0, frac('e01', .33)), tScarf = WW('e01', ['scarf'], 0, frac('e01', .53));
  const tSing = WW('e01', ['sing'], 0, frac('e01', .76));
  const tSing2 = WW('e02', ['sing'], 0, S('e02')), tStore = WW('e02', ['store'], 0, frac('e02', .27)), tWhy = WW('e02', ['why'], 0, frac('e02', .56));
  const TU = { x0: -170, x1: 430, y: 1010, s: .9 }, tArrive = humZ - .6;
  const SAMC = { x: 892, y: 826, s: .82 };
  // Sammy skates along the counter on his wiping cloth (one stroke per wipe sound), humming
  function samWipe(t) {
    const per = WIPE[1] - WIPE[0] || 2.2, amp = 48 * prog(t, E0 - .5, WIPE[0] - .2) * (1 - prog(t, humZ - 1.2, humZ + .4));
    const ph = (t - WIPE[0]) / per * Math.PI * 2;
    return { x: SAMC.x + Math.sin(ph) * amp, lean: -Math.cos(ph) * 7 * amp / 48 };
  }
  const turnipX = t => lerp(TU.x0, TU.x1, prog(t, E0 + .5, tArrive, Ease.out));
  function loopSammy(t) {
    const w = samWipe(t);
    let f = 1, pose = 'stand', mood = 'happy', lk = [.2, .3], rot = w.lean, up = 0, extra = {};
    if (t >= humA && t < humZ) pose = 'sing';
    if (t > tSam + .05) { f = -1; lk = lookTo(w.x, -1, turnipX(t), .6); up = hop(t, tSam + .05, .35, 12); rot = 0; }
    if (t > tVoice - .1) mood = 'wonder';
    if (t > tScarf - .15 && t < tScarf + 1.4) { mood = 'happy'; lk = [.35, .85]; extra = { blush: 1, tilt: 8 }; }
    if (t > tSing - .15) { mood = 'wonder'; lk = lookTo(w.x, -1, turnipX(t), .6); extra = {}; }
    if (t > tSing2 - .15) { mood = 'excited'; up = hop(t, tSing2 - .1, .4, 18); pose = 'raise'; }
    if (t > tStore - .1) { pose = 'stand'; mood = 'wonder'; extra = { tilt: -6 }; rot = -5 * prog(t, tStore - .1, tStore + .2); }
    if (t > tWhy - .15) { pose = 'think'; mood = 'worried'; extra = { tilt: 10 }; rot = 0; }
    if (t > S('e03') + .1) { pose = 'stand'; mood = 'worried'; f = -1; lk = [0, 0]; extra = { tilt: -12 + Math.sin((t - S('e03')) * 2) * 3 }; }
    return A('sammy', t, Object.assign({ coin: false, x: w.x, y: SAMC.y - up, s: SAMC.s, f, rot, pose, mood, look: lk, lift: 1 }, extra));
  }
  function loopTurnip(t) {
    const x = turnipX(t), walking = t < tArrive - .05;
    const bob = walking ? Math.abs(Math.sin(t * 8)) * 8 : 0, rot = walking ? Math.sin(t * 8) * 3 : 0;
    let mood = 'happy', lid = 0, lk = [.6, -.5];
    if (!walking && t < S('e01')) { lid = .55; lk = [.5, -.6]; }
    if (t > S('e03') - .1) mood = 'joy';
    return A('turnip', t, { x, y: TU.y - bob, s: TU.s, rot, mood, lid, look: lk, hold: PROP.berryBasket6({ y: 40, s: .5, cloth: true }) });
  }
  const loopFront = t => loopSammy(t) + loopTurnip(t) + (t > humA && t < humZ + 1 ? FX.notes(t, humA, samWipe(t).x - 40, SAMC.y - 150, 4, humZ - humA + 1.5) : '');
  const loopLive = t => ({ till: { n: 0 }, cloth: { x: samWipe(t).x, p: prog(t, E0, E0 + 2) } });
  trans(E0, 'leaf', 1.1, { seed: 67 });
  const ST2 = Math.max(tSam + .9, S('e01') + 1.4), ST3 = S('e02') - .2;
  // ST1 (e00): the wide corner: Sammy hums and skates the cloth along the counter; Mrs. Turnip walks in and stops
  cut(E0, t => standAft(t, camKF(t, [[E0, [960, 600, 1.05]], [ST2, [930, 630, 1.1]]]), loopLive(t), loopFront(t)));
  // ST2 (e01): the two-shot: "Sammy, dear..." (she looks up at him; he glances at his mended scarf)
  cut(ST2, t => standAft(t, camKF(t, [[ST2, [700, 790, 1.45]], [tSing, [712, 784, 1.5]], [ST3, [716, 782, 1.52]]]), loopLive(t), loopFront(t)));
  // ST3 (e02-e03): Sammy: "Sing? At the STORE?" Push in as he turns to us, completely puzzled (Mrs. Turnip, smiling, slides out at the left)
  cut(ST3, t => {
    const c = camKF(t, [[ST3, [800, 740, 1.7]], [S('e03'), [948, 702, 2.05]], [S('e04'), [965, 699, 2.13]]]);
    let s = standAft(t, c, loopLive(t), loopFront(t));
    const q = pop(t, S('e03') + .3, .45);
    if (q > 0) s += `<g transform="translate(1150 330) rotate(${f2(Math.sin(t * 3) * 6)}) scale(${f2(PS(q))})">${txt(0, 0, '?', { size: 150, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false })}</g>`;
    return { svg: s, grade: 'saturate(.93)' };
  });

  // ═════════════ NEXT TIME on LITTLE OAK: glimpses of Episode 7, "The Three Jars: Give, Save, Spend" ═════════════
  const N_G2 = S('n02') - .15, N_G3 = S('n03') - .15;
  // the ribbon banner swoops in on the pop, then stays at the top through the glimpses
  const tPopN = sfxN('pop', S('e04') - .1, S('n01'), [S('e04') + .1])[0];
  function ribbon(t) {
    const a = t - (tPopN - .08); if (a < 0) return '';
    const u = Ease.out(clamp(a / 1.0)), set = EB(clamp((a - .55) / .5));
    const x = lerp(-560, 960, u), y = lerp(-80, 62, u) - Math.sin(u * Math.PI) * 40, rot = lerp(-14, 0, u) + (1 - set) * 2;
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
  // (the square's plates measure near M 70: the same light cream veil (.12) over the back wall and the buildings, under
  // the cast and props, and a slightly lower saturation in the grade, as part B's square cuts have)
  const SQ_VEIL = `<rect x="-2400" y="-1600" width="7200" height="4400" fill="#fbf1da" opacity=".12"/>`;
  const squareSet = (t, c, back, mid) => world(c, [[.35, P('sq_back') + back], [1, P('sq_mid') + SETS.squareLive(t) + SQ_VEIL + mid], [1.25, P('sq_front')]]);
  trans(S('e04'), 'dip', .8, { col: '#1a0f06' });
  // G1 (e04 + n01): market day at the Trading Post: Sammy sings on an upturned barrel, eyes closed; clink, clink, clink
  const CLK = sfxN('clink', S('n01'), En('n01') + .5, [S('n01') + 2.0, S('n01') + 2.5, S('n01') + 3.0]);
  const tSingN = WW('n01', ['sing', 'sink'], 0, frac('n01', .9));
  const BAR = { x: 560, y: 1000, s: 1.0 };
  cut(S('e04'), t => {
    const c = camKF(t, [[S('e04'), [640, 760, 1.3]], [N_G2, [660, 752, 1.36]]]);
    const drop = CLK.map(tc => clamp((t - (tc - .42)) / .42)).find(d => d > 0 && d < 1) || 0;
    const coins = CLK.filter(tc => t >= tc).length;
    let mid = PROP.barrel6({ x: BAR.x, y: BAR.y, s: BAR.s }) + PROP.acornCap6({ x: BAR.x + 120, y: BAR.y + 4, s: 1.1, coins, drop });
    CLK.forEach(tc => { if (t > tc && t < tc + .6) mid += FX.sparkles(t, BAR.x + 120, BAR.y - 40, 40, 3, 41, '#fff3c4'); });
    const open = t > tSingN - .1;
    const talk = open ? mouth('SAMMY', t) : Math.abs(Math.sin(t * 7.5)) * .7;
    mid += CH.sammy({ t, talk, blink: blinkOf('SAMMY', t), coin: false, x: BAR.x, y: BAR.y - 140 * BAR.s, s: 1.0, f: 1, pose: open ? 'stand' : 'sing', notes: !open, mood: open ? 'excited' : 'happy', look: [.3, .4], lift: 1 });
    if (open) mid += `<g transform="translate(${BAR.x + 70} ${BAR.y - 380}) scale(${f2(PS(pop(t, tSingN - .1, .4)))})">${txt(0, 0, '!', { size: 110, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, stroke: false })}</g>`;
    mid += CH.mouse({ t, x: BAR.x - 190, y: BAR.y + 10, s: 1.1, f: 1, pose: 'idle', look: [.6, -.6] });
    // Mrs. Turnip listens in her shop doorway, swaying happily
    const tur = A('turnip', t, { x: 300, y: 806, s: .6, rot: Math.sin(t * 2.2) * 3, mood: 'joy', lid: .45, look: [.7, -.2] });
    return { svg: squareSet(t, c, '', tur + mid) + filmFrame() + ribbon(t), grade: 'saturate(.88)' };
  });
  // G2 (n02): Felix peeks around the Old Oak's trunk, his sign on a stick: "Psst! Kid!"
  const tPsst = WW('n02', ['psst', 'pist', 'pst'], 0, S('n02')), tKid = WW('n02', ['kid'], 0, frac('n02', .2)), tOne = WW('n02', ['coin'], 0, frac('n02', .5)), tTwo = WW('n02', ['two'], 0, frac('n02', .85));
  cut(N_G2, t => {
    const c = camKF(t, [[N_G2, [1240, 700, 1.45]], [N_G3, [1250, 696, 1.5]]]);
    const peek = prog(t, tPsst - .25, tPsst + .15, Ease.out), lean = peek * 60 + 8 * hop(t, tKid, .4, 1);
    const fel = A('felix', t, { x: 1150 + lean, y: 930, s: .95, f: 1, rot: 9 * peek, pose: t > tOne - .2 ? 'present' : 'rub', mood: t > tTwo - .1 ? 'smug' : 'sly', look: [-.2, 0] });
    const clip = 'M1204 -200C1196 200 1200 500 1214 800C1226 860 1260 892 1320 902L2400 902V-200Z';
    let inner = clipIn(clip, fel);
    inner += PROP.fundSign6({ x: 1470, y: 944, s: 1.45, rot: 4 });
    const c1 = pop(t, tOne - .1, .35), c2 = pop(t, tTwo - .1, .35);
    if (c1 > 0 && c2 <= 0) inner += GT(1300, 620, PS(c1), coin(0, 0, 24, { glow: .5 }));
    if (c2 > 0) inner += GT(1276, 620, PS(c2), coin(0, 0, 24, { glow: .6 })) + GT(1330, 612, PS(c2), coin(0, 0, 24, { glow: .6 })) + FX.sparkles(t, 1300, 610, 70, 4, 43, '#fff3c4');
    return oakDay(t, c, inner) + filmFrame() + ribbon(t);
  });
  // G3 (n03): three glowing jars, GIVE, SAVE, SPEND; Sammy hovers over them with one coin, straining
  const tJars = WW('n03', ['jars'], 0, frac('n03', .2)), tFirst = WW('n03', ['first'], 0, frac('n03', .85));
  const jarScene = (t, c, wob) => {
    const jx = 960, jy = 930, js = 1.5;
    let inner = PROP.threeJars6({ x: jx, y: jy, s: js, t, glow: .6 + .4 * Math.sin(t * 2) });
    const over = prog(t, N_G3 + .2, tJars + .6, Ease.io), gx = lerp(1160, jx - 140 * js, over);
    const lk = t < tJars ? [-.5, .6] : t < tFirst - .2 ? [.6, .7] : [-.1, .9];
    inner += A('sammy', t, { coin: true, coinGlow: .8, x: gx, y: jy - 250 - Math.sin(t * 3) * 6, s: 1.0, f: -1, pose: 'hover', mood: 'determined', look: lk, shudder: .25 * wob });
    return oakDay(t, c, inner);
  };
  cut(N_G3, t => jarScene(t, camKF(t, [[N_G3, [960, 740, 1.32]], [S('n04'), [958, 734, 1.36]]]), 1) + filmFrame() + ribbon(t));
  // n04: the title card over the jars (no wash)
  trans(S('n04'), 'fade', .5);
  const tSpark = sfxN('sparkle', S('n04') - .1, En('n04'), [S('n04') + .2])[0];
  cut(S('n04'), t => {
    let s = jarScene(t, [958, 734, 1.36], 0) + filmFrame();
    const p = pop(t, tSpark - .1, .55);
    let inner = txt(0, -86, 'EPISODE 7', { size: 38, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 6 });
    inner += txt(0, 4, 'The Three Jars:', { size: 84, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 840 });
    inner += txt(0, 100, 'Give, Save, Spend', { size: 84, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, stroke: false, max: 840 });
    // the card sits to the right, clear of Sammy (left, over the GIVE jar) and above the jars
    s += FX.parch(1270, 450, 940, 330, inner, p, { _raw: true });
    const lg = pop(t, tSpark + .05, .6);
    if (lg > 0) s += `<g transform="translate(1270 272) scale(${f2(PS(lg) * .52)})">${leafEmblem(1)}</g>`;
    return s + (p > .5 ? FX.sparkles(t, 1270, 450, 360, 7, 101, '#fff3c4') : '');
  });

  // ═════════════ GROWN-UPS' MOMENT: the library at dusk; Professor Hoot sets down her ghost sheet ═════════════
  const E5T = S('e05');
  const libDusk = (t, c, inner) => world(c, [[1, P('lib_back') + P('lib_desk') + E6.duskOver(1, { glow: [960, 300] }) + inner]]);
  const OWG = { x: 520, y: 846, s: 1.25 }, HEAP = { x: 800, y: 848 };
  const tPages = sfxN('pages', E5T - .1, En('e05'), [E5T + .6])[0];
  const tUnseenG = WW('e06', ['unseen'], 0, frac('e06', .2)), tValu = WW('e06', ['valuable'], 0, frac('e06', .45)), tGuards = WW('e06', ['guards'], 0, frac('e06', .7)), tQuick = WW('e06', ['quick', 'rich'], 0, frac('e06', .95));
  const tKind = WW('e07', ['kind'], 0, frac('e07', .14)), tParent = WW('e07', ['parent'], 0, frac('e07', .23)), tSub = WW('e07', ['subscription'], 0, frac('e07', .33));
  const tEpis = WW('e07', ['episode'], 0, frac('e07', .45)), tSeeds = WW('e07', ['seeds'], 0, frac('e07', .66)), tLit2 = WW('e07', ['little'], 1, frac('e07', .78));
  const tMust = WW('e08', ['mustard'], 0, frac('e08', .3)), tGrows = WW('e08', ['grows'], 0, frac('e08', .6));
  function libCast(t) {
    let s = '';
    // the sheet: held up in her wing, set down onto the desk (a heap on the pages sound)
    const set = prog(t, E5T - .2, tPages, Ease.io);
    if (t < tPages) s += PROP.ghostSheet6({ x: lerp(OWG.x + 140, HEAP.x, set), y: lerp(560, HEAP.y - 190, set), s: .8, t, rot: lerp(-8, 0, set) });
    else s += PROP.ghostSheet6({ x: HEAP.x, y: HEAP.y, s: .9, heap: 1, t });
    // the mustard seed sprouts on the desk at "mustard seed grows"
    const mg = prog(t, tMust - .2, tGrows + 1.0, Ease.out);
    if (mg > 0) s += GT(1040, 848, lerp(.3, .95, mg), mustard(0, 0, t, 1)) + (mg > .4 && mg < 1 ? FX.sparkles(t, 1040, 740, 80, 4, 61, '#fff3c4') : '');
    let pose = 'gesture', mood = 'happy', lk = [0, .05], extra = {};
    if (t < tPages + .1) { pose = 'present'; lk = [.6, .2]; }
    if (between(t, tUnseenG - .2, tQuick + .6)) pose = 'present';
    if (between(t, tLit2 - .2, En('e07') + .4)) { pose = 'idle'; extra = { lid: .45 }; }
    if (t > S('e08') - .1) { pose = 'idle'; mood = 'joy'; lk = [.5, .3]; }
    s += A('owl', t, Object.assign({ x: OWG.x, y: OWG.y, s: OWG.s, f: 1, pose, mood, look: lk }, extra));
    return s;
  }
  trans(E5T, 'fade', 1.0);
  // GU1 (e05-e06): she sets down the sheet, looks at us; the unseen cost, a lifelong gift, a guard against "get rich quick"
  const GU2 = S('e07') - .2;
  cut(E5T, t => {
    const c = camKF(t, [[E5T, [760, 620, 1.35]], [S('e06'), [740, 630, 1.38]], [GU2, [730, 636, 1.42]]]);
    let s = libDusk(t, c, libCast(t));
    const hd = pin(t, S('e06') - .2, En('e08') + 2, .5);
    if (hd > 0) s += pillText(300, 92, 'For Grown-Ups', { size: 40, op: hd });
    const cp = pop(t, tUnseenG - .35, .5), out = 1 - prog(t, GU2 - .5, GU2 - .1);
    if (cp > 0 && out > 0) {
      const items = [[tUnseenG - .15, miniGhost(t, .34, { mood: 'smile' }), ['see the', 'unseen cost']], [tValu - .15, ICON.gift(1.0), ['a lifelong', 'gift']], [tGuards - .15, shieldIcon(), ['guards against', '“get rich quick”']]];
      let g = '';
      items.forEach(([ta, ic, lab], i) => {
        const q = pop(t, ta, .45); if (q <= 0) return;
        const x = -292 + i * 292;
        g += chip(x, -56, 72, ic, q) + OP(clamp((q - .4) / .4), txt(x, 66, lab[0], { size: 36, font: 'Nunito', weight: 900, fill: INK, stroke: false, max: 280 }) + txt(x, 110, lab[1], { size: 36, font: 'Nunito', weight: 900, fill: INK, stroke: false, max: 280 }));
        if (i) g += OP(q, `<path d="M${x - 196} -56h92" stroke="${PAL2.ochreDk}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 112} -68l14 12l-14 12" stroke="${PAL2.ochreDk}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      });
      s += OP(out, FX.parch(1370, 400, 940, 380, g, cp, { _raw: true }));
    }
    return s;
  });
  // GU2 (e07-e08): a kind word to another parent, a subscription; keep the seeds growing; the mustard seed
  cut(GU2, t => {
    const c = camKF(t, [[GU2, [760, 610, 1.2]], [tLit2 - .4, [740, 620, 1.24]], [En('e07'), [640, 640, 1.42]], [En('e08') + .6, [660, 636, 1.44]]]);
    let s = libDusk(t, c, libCast(t));
    s += pillText(300, 92, 'For Grown-Ups', { size: 40, op: 1 - prog(t, En('e08') + .2, En('e08') + .7) });
    const f1o = 1 - prog(t, tSeeds - .5, tSeeds - .1);
    if (f1o > 0) {
      const h1 = pop(t, tKind - .15, .45), h2 = pop(t, tParent - .15, .45), ar = prog(t, tParent - .3, tParent + .4);
      let g = chip(1240, 250, 74, GT(0, 0, 1.1, cottage()), h1) + chip(1610, 250, 74, GT(0, 0, 1.1, cottage()), h2);
      if (ar > 0) g += arrow(1334, 250, 1516, 250, PAL2.ochreDk, 8, ar) + (ar > .6 ? heart(1425, 212, 1.4, PAL2.verm) : '');
      if (h2 > 0) g += pillText(1425, 380, 'a kind word to another parent', { size: 36, font: 'Nunito', op: clamp((h2 - .3) / .4) });
      const sb = pop(t, tSub - .2, .5);
      if (sb > 0) g += `<g transform="translate(1425 520) scale(${f2(PS(sb))})">${pillText(0, 0, 'Subscribe', { size: 50, icon: GT(0, 0, 1.2, bellIcon()), iconW: 60 })}</g>`;
      const ep = pop(t, tEpis - .2, .45);
      if (ep > 0) g += pillText(1425, 626, 'so you don’t miss an episode', { size: 36, font: 'Nunito', op: ep });
      s += OP(f1o, g);
    }
    const sd = pop(t, tSeeds - .15, .5) * (1 - prog(t, tLit2 - .3, tLit2 + .1));
    if (sd > 0) s += OP(sd, chip(1425, 320, 92, potSprout(prog(t, tSeeds, tSeeds + 1.0, EB)), sd) + pillText(1425, 470, 'keep the seeds growing', { size: 38, font: 'Nunito', op: clamp((sd - .4) / .4) }));
    const ll = pop(t, tLit2 - .2, .7) * (1 - prog(t, S('e08') - .3, S('e08') + .1));
    if (ll > 0) s += pillText(900, 972, 'Little by little, faithful and true...', { size: 58, font: 'Caveat', weight: 700, bg: DEEP, col: '#fff7e6', op: ll });
    const ms = pop(t, S('e08') - .05, .5);
    if (ms > 0) s += pillText(960, 130, '...that’s how a mustard seed grows!', { size: 62, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: ms });
    return s;
  });

  // ═════════════ END: sunset at Benny's Berry-ade; the sign swings; his first coin in the till (TILL: 1); the end card ═════════════
  const Z0 = S('z00');
  const tTill = sfxN('e6_till', Z0, En('z00'), [Z0 + 3.2])[0], tCrick = sfxN('crickets', Z0, En('z00') + .5, [Z0 + 4.6])[0];
  const BNZ = { x: 890, y: 928, s: .9 };
  const tLow = tTill - 1.3, tRel = tTill - .3, tLogo = tTill + 2.2;
  // the hand comes down to just above the jar's mouth (the jar sits at x ~770 on the counter; its lid top is y ~741), the arm
  // reaching over the lid's right edge so it reads clearly; the shoulder is behind the TILL tag
  const HAND_UP = [64, -262], HAND_JAR = [(BNZ.x - 784) / BNZ.s, (722 - BNZ.y) / BNZ.s];
  function endBenny(t) {
    const lw = prog(t, tLow, tRel - .05, Ease.io);
    const hand = [lerp(HAND_UP[0], HAND_JAR[0], lw), lerp(HAND_UP[1], HAND_JAR[1], lw)];
    const joy = t > tTill + .05;
    const up = hop(t, tTill + .1, .45, 16);
    const o = { x: BNZ.x, y: BNZ.y - up, s: BNZ.s, f: -1, mood: joy ? 'joy' : 'happy', look: t < tLow ? [-.1, -.9] : [.5, .4] };
    if (joy) o.pose = 'excited';
    else Object.assign(o, { handN: hand, handF: [-50, -80], holdN: t < tRel ? coin(hand[0], hand[1] - 16, 15, { glow: .7 }) : '' });
    return A('benny', t, o);
  }
  function endCoin(t) {
    if (t < tRel || t > tTill) return '';
    const u = clamp((t - tRel) / (tTill - tRel)), x0 = BNZ.x - HAND_JAR[0] * BNZ.s, y0 = BNZ.y + (HAND_JAR[1] - 16) * BNZ.s;
    return coin(x0, lerp(y0, 812, Ease.in(u)), 12);
  }
  cut(Z0, t => {
    // (the push-in frames the counter with the price sign clearly out at the right, and the cricket clear of the watermark)
    const c = camKF(t, [[Z0, [960, 560, 1.0]], [Z0 + .5, [960, 560, 1.0]], [tLow + .3, [776, 765, 2.05]], [tTill + .9, [776, 765, 2.05]], [tLogo + .3, [960, 560, 1.0]]]);
    const drop = t < tTill ? 0 : Math.min(1.3, 1 + (t - tTill));
    let inner = P('e6_stand_sun') + P('e6_stand_rear_sun') + endBenny(t) + P('e6_stand_front_sun') + endCoin(t);
    inner += E6.standLive(t, { time: 'sunset', swing: 6, open: 'closed', till: { n: 0, drop } });
    const ck = t > tCrick - .2 ? Math.max(0, Math.sin((t - tCrick) * 9)) : 0;
    inner += CH.cricket({ t, x: 990, y: 1000, s: 1.0, f: -1, chirp: ck, mood: 'happy' });
    let s = world(c, [[.45, P('e6_stand_back_sun')], [1, inner]]);
    if (t > tTill && t < tTill + 1.2) s += FX.sparkles(t, 960 + (770 - c[0]) * c[2], 540 + (700 - c[1]) * c[2], 60 * c[2], 5, 111, '#fff3c4');
    const lg = pop(t, tLogo, .9);
    if (lg > 0) {
      let card = `<g transform="translate(0 -176) scale(.56)">${leafEmblem(1)}</g>`;
      card += print2(0, 6, 'LITTLE OAK', { size: 96, font: 'Fraunces', weight: 900, fill: BROWN, under: PAL2.ochre, underOp: .9, off: 4, ls: 4 });
      const n = prog(t, tLogo + .8, tLogo + 1.4);
      if (n > 0) card += OP(n, txt(0, 86, 'NEXT TIME · EPISODE 7', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4, max: 880 }) + txt(0, 146, 'The Three Jars: Give, Save, Spend', { size: 46, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, stroke: false, max: 880 }) + txt(0, 222, 'Little by little, faithful and true.', { size: 50, font: 'Caveat', weight: 700, fill: BROWN, stroke: false, max: 880 }));
      s += FX.parch(960, 500, 980, 560, card, lg, { _raw: true });
    }
    const out = prog(t, En('z00') - 1.0, En('z00'), Ease.sine);
    if (out > 0) s += `<rect width="1920" height="1080" fill="#140d09" opacity="${f2(out)}"/>`;
    // (the sunset awning close-up runs a touch over M 60: trimmed a little in the grade; the colour stays warm)
    return { svg: s, grade: 'saturate(.92)' };
  });
  trans(Z0, 'fade', 1.2);
})();
