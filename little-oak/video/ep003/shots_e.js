// EP003 shot list, part E: the Steward Challenge ("Open Hands!"), the Seed Recap, the Memory Verse Song (Matthew 6:24,
// a gospel-folk two-step), the open loop at frosty dawn + the NEXT TIME teaser for Episode 4 ("Needs vs. Wants: Cozy or
// Shiny?"), the Grown-Ups' Moment under the frosty Old Oak, and the end tag (the forgotten polishing cloth) + end card.
// Style 2 only (Episode 3's sets and props live in engine/s1/ep003.js). Pacing: calm; cameras only drift and ease.
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e3) return;
  const E3 = SETS.e3, PAL2 = STYLE.PAL;

  // ═════════════ shared bits for this part ═════════════
  const CREAM = PAL2.milk, INK = PAL2.ink, BROWN = '#4e2f22', TEAL = '#38636b', GOLD = PAL2.honeyLit;
  const DEEP = '#3a2214';                               // the deep-brown backing of gold or cream lettering
  const SHD2 = '#3a2117';                               // flat offset shadows (warm, never black)
  const CHALK = '#f4f1e6', CHALKY = '#ffe9a0';
  const BOARD2 = STYLE.mix(PAL2.slateDk, PAL2.mossDk, .45);
  const BHC = { hand: '#b0d184', lit: '#c6e0a2', dk: '#93b86a', crease: '#6f9450' };   // Benny's bean-green hands
  // Ease.back is a hair above 0 at x = 0 (floating point), which would show things before their time: pin the ends
  const EB = x => x <= 0 ? 0 : x >= 1 ? 1 : Ease.back(x);
  const dk = (h, k) => STYLE.dk(h, k), lt = (h, k) => STYLE.lit(h, k), mixc = (a, b, k) => STYLE.mix(a, b, k);
  const lune = (cx, cy, rx, ry, a1, a2, col, ex) => STYLE.lune(cx, cy, rx, ry, a1, a2, col, ex);
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const clipIn = (d, inner) => { const id = uid('ec'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const ell = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const G = (x, y, s, inner, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''} scale(${f2(s)})">${inner}</g>`;
  const OP = (o, inner) => o >= .999 ? inner : o <= 0 ? '' : `<g opacity="${f2(o)}">${inner}</g>`;
  const hop = (t, t0, d = .4, h = 1) => { const a = t - t0; return a > 0 && a < d ? Math.sin(a / d * Math.PI) * h : 0; };
  // fonts are measured only once they are ready (the layouts below cache only then)
  const fontsReady = () => typeof document === 'undefined' || !document.fonts || (document.fonts.check('900 64px "Fraunces"') && document.fonts.check('700 48px "Caveat"') && document.fonts.check('900 40px "Nunito"'));
  // a printed paper pill: flat offset shadow, a teal frame band (darker along the bottom), the cream face, an ochre rule.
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
  // cream pill with dark lettering, sized to its words (o.bg DEEP: a deep-brown pill)
  function pillText(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900;
    const w = textW(text, size, font, wt, o.ls || 0, o.italic) + (o.pad || 64), h = size * 1.62;
    const op = o.op === undefined ? 1 : o.op; if (op <= 0) return '';
    return `<g opacity="${f2(op)}">${pill2(x, y, w, h, { bg: o.bg === DEEP ? undefined : o.bg, dark: o.bg === DEEP })}${txt(x, y + size * .34, text, { size, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // round cream seal holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${seal2(r, o.bg)}${inner}</g>`;
  }
  // a small framed paper card, centred on 0,0
  const card2 = (w, h, r) => fl(rr(-w / 2 + 7, -h / 2 + 9, w, h, r), SHD2, 'opacity=".25"') + fl(rr(-w / 2, -h / 2, w, h, r), PAL2.tealDk) + fl(rr(-w / 2, -h / 2 + h - 5, w, 5, 2), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, Math.max(2, r - 4)), PAL2.milk) + `<path d="${rr(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, Math.max(2, r - 3))}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.2"/>`;
  // the Little Oak leaf emblem: a planar gold seal, a cream face, a two-tone oak leaf and an acorn
  function leafEmblem(s = 1) {
    let g = `<g transform="scale(${s})">` + circ(7, 9, 120, SHD2, 'opacity=".25"') + circ(0, 0, 120, PAL2.ochre) + lune(0, 0, 120, 120, 315, 135, PAL2.ochreDk) + lune(0, 0, 120, 120, 165, 280, PAL2.ochreLit);
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; g += circ(Math.cos(a) * 110.5, Math.sin(a) * 110.5, 2.6, PAL2.honeyLit); }
    g += circ(0, 0, 100, PAL2.milk) + lune(0, 0, 100, 100, 330, 150, PAL2.paper) + `<circle r="100" fill="none" stroke="${PAL2.ochreDk}" stroke-width="3"/>`;
    g += `<g transform="translate(-6 -4) rotate(-18)">${GEO.leaf(0, 4, 2.15, 0, PAL2.moss)}<path d="M-1.3 -70H1.3V52H-1.3Z M0 -34L20 -48L21 -46L1 -31Z M0 -34L-20 -48L-21 -46L-1 -31Z M0 -4L26 -14L27 -12L1 -1Z M0 -4L-26 -14L-27 -12L-1 -1Z M0 22L20 14L21 16L1 25Z M0 22L-20 14L-21 16L-1 25Z" fill="${lt(PAL2.moss, .35)}" opacity=".7"/></g>`;
    return g + `<g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g></g>`;
  }
  // a sawn tree stump: (x, y) = centre of the top face (planar bark, a sawn top with growth rings)
  function stump(x, y, w = 200, h = 130) {
    const ry = w * .17;
    const body = `M${-w / 2} 0V${h - 10}Q${-w / 2 - 26} ${h + 6} ${-w / 2 - 34} ${h + 8}H${w / 2 + 34}Q${w / 2 + 26} ${h + 6} ${w / 2} ${h - 10}V0Z`;
    let g = `<g transform="translate(${f1(x)} ${f1(y)})">${shadow(0, h + 4, w * .72, 16, .6)}` + fl(body, PAL2.wood);
    g += clipIn(body, fl(`M${-w / 2 - 40} -10H${f1(-w * .26)}V${h + 20}H${-w / 2 - 40}Z`, lt(PAL2.wood, .14)) + fl(`M${f1(w * .2)} -10H${w / 2 + 40}V${h + 20}H${f1(w * .2)}Z`, dk(PAL2.wood, .2)) + STYLE.pat(body, 'stripes', 'd', .12));
    g += ell(0, 3, w / 2, ry, dk(PAL2.woodLit, .2)) + ell(0, 0, w / 2 - 3, ry - 3, PAL2.woodLit) + lune(0, 0, w / 2 - 3, ry - 3, 340, 160, dk(PAL2.woodLit, .07));
    g += `<ellipse rx="${f1(w * .33)}" ry="${f1(ry * .64)}" fill="none" stroke="${dk(PAL2.woodLit, .16)}" stroke-width="2.6"/><ellipse rx="${f1(w * .17)}" ry="${f1(ry * .33)}" fill="none" stroke="${dk(PAL2.woodLit, .16)}" stroke-width="2.6"/>`;
    return g + `</g>`;
  }
  // Benny's open hand, palm to us, fingers up (bean-green mitten; the same hand as the journal trace and the icons);
  // (0,0) = the middle of the palm, ~90 wide and ~130 tall at s 1
  function openHand(x, y, s = 1, rot = 0) {
    const palm = 'M-34 40C-42 12 -40 -12 -30 -22H30C40 -12 42 12 34 40Q0 52 -34 40Z';
    let g = fl(palm, BHC.hand) + clipIn(palm, fl('M14 -30H50V60H16Z', BHC.dk));
    [[-24, -20, 14, 40], [-8, -24, 15, 50], [9, -23, 15, 47], [25, -18, 13, 36]].forEach(([fx, fy, w, L], i) => {
      const d = `M${fx - w / 2} ${fy + 6}V${fy - L + w / 2}A${w / 2} ${w / 2} 0 0 1 ${fx + w / 2} ${fy - L + w / 2}V${fy + 6}Z`;
      g += fl(d, i === 3 ? BHC.dk : BHC.hand) + fl(`M${fx - w / 2 + 2} ${fy - L + w / 2}A${w / 2 - 2} ${w / 2 - 2} 0 0 1 ${fx} ${fy - L + 2}V${fy - L + w}H${fx - w / 2 + 2}Z`, BHC.lit, 'opacity=".8"');
    });
    g += `<g transform="translate(-34 8) rotate(-42)">` + fl('M-9 4V-30A9 9 0 0 1 9 -30V4Z', BHC.hand) + fl('M-7 -30A7 7 0 0 1 0 -37V-22H-7Z', BHC.lit, 'opacity=".8"') + `</g>`;
    g += `<path d="M-22 12Q0 20 22 10M-18 28Q0 34 18 26" stroke="${BHC.crease}" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>`;
    return G(x, y, s, g, rot);
  }
  // a warm golden light with a small heart: "for God" (the series' symbol for God is the warm golden light; no figure)
  function godLight(s = 1) {
    let g = circ(0, 0, 46, 'url(#stGlow)', 'opacity=".9"');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r1 = 22, r2 = i % 2 ? 40 : 48; g += fl(`M${f1(Math.cos(a - .12) * r1)} ${f1(Math.sin(a - .12) * r1)}L${f1(Math.cos(a) * r2)} ${f1(Math.sin(a) * r2)}L${f1(Math.cos(a + .12) * r1)} ${f1(Math.sin(a + .12) * r1)}Z`, i % 2 ? PAL2.ochre : PAL2.honey); }
    g += circ(0, 0, 24, PAL2.honeyLit) + lune(0, 0, 24, 24, 320, 130, PAL2.honey);
    g += `<path transform="translate(0 2) scale(1.05)" d="M0 9C-5 4 -12 0 -12 -5C-12 -10 -8 -12 -5 -12C-2.5 -12 -0.8 -10.5 0 -8.5C0.8 -10.5 2.5 -12 5 -12C8 -12 12 -10 12 -5C12 0 5 4 0 9Z" fill="${PAL2.verm}"/>`;
    return `<g transform="scale(${f2(s)})">${g}</g>`;
  }
  const heart = (x, y, k, c) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" d="M0 9C-5 4 -12 0 -12 -5C-12 -10 -8 -12 -5 -12C-2.5 -12 -0.8 -10.5 0 -8.5C0.8 -10.5 2.5 -12 5 -12C8 -12 12 -10 12 -5C12 0 5 4 0 9Z" fill="${c}"/>`;
  // an allowance: a small envelope with a coin peeking out
  function envelopeIcon(s = 1) {
    const env = 'M-44 -28H44V30H-44Z';
    let g = coin(10, -30, 16) + fl(env, PAL2.paper2) + fl('M-44 30L0 0L44 30Z', PAL2.paper3) + fl('M-44 -28L0 8L44 -28Z', PAL2.milk) + fl('M0 8L44 -28V-22L0 14Z', PAL2.paper3, 'opacity=".6"');
    g += circ(0, 6, 7, PAL2.verm) + lune(0, 6, 7, 7, 320, 130, PAL2.vermDk);
    return `<g transform="scale(${f2(s)})">${g}</g>`;
  }
  // a coin you find: a coin lying in a tuft of grass
  const foundCoin = (s = 1) => `<g transform="scale(${f2(s)})">${ell(0, 26, 46, 9, PAL2.sageDk)}${GEO.tuft(-24, 28, 1.1, { seed: 3 })}${coin(4, 6, 22, { glow: .5 })}${GEO.tuft(26, 30, .9, { seed: 7 })}${GEO.tuft(-4, 32, .8, { seed: 11 })}</g>`;
  // a red knitted scarf (the "cozy" choice): a loop that goes round a neck, two striped tails with fringes, ~110 tall
  function scarfIcon(s = 1) {
    const loop = 'M-44 -36C-44 -58 44 -58 44 -36C44 -14 -44 -14 -44 -36ZM-30 -36C-30 -26 30 -26 30 -36C30 -46 -30 -46 -30 -36Z';
    const tl = (x, r) => `<g transform="translate(${x} -24) rotate(${r})">` + fl('M-13 0H13L15 66H-11Z', PAL2.verm) + fl('M2 0H13L15 66H4Z', PAL2.vermDk) + fl('M-12 18H14V26H-12ZM-11 42H14V50H-11Z', PAL2.milk, 'opacity=".8"') + [0, 1, 2, 3, 4].map(i => fl(`M${-10 + i * 6} 66h3v12h-3Z`, PAL2.verm)).join('') + `</g>`;
    const g = tl(12, -8) + fl(loop, PAL2.verm, 'fill-rule="evenodd"') + clipIn(loop, fl('M-50 -36H50V-10H-50Z', PAL2.vermDk)) + tl(-10, 10);
    return `<g transform="scale(${f2(s)})">${g}</g>`;
  }
  // the "shiny" choice: the Sparkle Swing 2.0 in miniature
  const swingIcon = (t, s = 1) => `<g transform="scale(${f2(s)})">${PROP.sparkleSwing2(0, 58, .42, { t })}</g>`;
  // word layout for the karaoke lines: cached once the fonts are ready
  const _rows = new Map();
  function rowLayout(words, size, font, wt, maxW) {
    const key = `${words.join('|')}~${size}~${font}~${wt}~${maxW}`;
    if (_rows.has(key)) return _rows.get(key);
    const gap = sz => textW(' ', sz, font, wt) + sz * .12;
    const total = sz => words.reduce((a, w) => a + textW(w, sz, font, wt), 0) + gap(sz) * (words.length - 1);
    const w0 = total(size), sz = w0 > maxW ? size * maxW / w0 : size;
    const ws = words.map(w => textW(w, sz, font, wt)), g = gap(sz), tot = ws.reduce((a, b) => a + b, 0) + g * (words.length - 1);
    let x = -tot / 2;
    const pos = ws.map(w => { const p = { x, cx: x + w / 2, w }; x += w + g; return p; });
    const L = { size: sz, pos, width: tot };
    if (fontsReady()) _rows.set(key, L);
    return L;
  }
  // a spoken line printed on a pill, the words inking in (brown -> vermilion) as they are said, a hopping acorn above
  function karaoke(cx, cy, words, times, t, o = {}) {
    const p = o.p === undefined ? 1 : o.p; if (p <= 0) return '';
    const size = o.size || 60, font = o.font || 'Fraunces', wt = o.weight || 900;
    const L = rowLayout(words, size, font, wt, o.maxW || 1300);
    const h = L.size * 1.72, w = L.width + (o.pad || 70) * 2;
    let cur = -1; times.forEach((tt, i) => { if (t >= tt - .05) cur = i; });
    let s = pill2(cx, cy, w, h, o.dark ? { dark: true } : {});
    const on = o.dark ? GOLD : PAL2.vermDk, off = o.dark ? CREAM : BROWN;
    // one <text> (so the line reads as one line), each word a tspan that bobs as it is said
    s += `<text font-family="${font}" font-weight="${wt}" font-size="${f1(L.size)}">` + words.map((wd, i) => `<tspan x="${f1(cx + L.pos[i].x)}" y="${f1(cy + L.size * .35 - hop(t, times[i] - .05, .32, 10))}" fill="${i <= cur ? on : off}">${esc(wd)}${i < words.length - 1 ? ' ' : ''}</tspan>`).join('') + `</text>`;
    if (o.acorn !== false) {
      const k = Math.max(0, cur), t0 = cur >= 0 ? times[k] : times[0] - .5, t1 = cur + 1 < words.length ? times[cur + 1] : t0 + .6;
      const u = Ease.sine(clamp((t - t0) / Math.max(.15, t1 - t0)));
      const a = L.pos[cur >= 0 ? k : 0], b = cur >= 0 && cur + 1 < words.length ? L.pos[cur + 1] : a;
      const ax = cx + lerp(cur >= 0 ? a.cx : a.cx - 90, b.cx, u), ay = cy - h / 2 - 20 - Math.sin(Math.PI * u) * 24;
      s += G(ax, ay, .3, acorn(0, 0, 1));
    }
    return `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(${f2(popScale(Math.min(1, p)))}) translate(${f1(-cx)} ${f1(-cy)})">${s}</g>`;
  }
  // a friendly "say it out loud" bubble with an acorn countdown (viewer-response pause)
  function sayBubble(x, y, prompt, fr, p, o = {}) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${x} ${y}) scale(${f2(popScale(Math.min(1, p)))})">`;
    const bub = rr(-340, -76, 680, 152, 40), tail = o.tailR ? 'M252 66L288 118L196 66Z' : 'M-252 66L-288 118L-196 66Z';
    s += `<g transform="translate(8 10)" opacity=".22">${fl(bub, SHD2)}${fl(tail, SHD2)}</g>` + fl(bub, PAL2.milk) + fl(tail, PAL2.paper2) + clipIn(bub, fl('M-350 48H350V90H-350Z', PAL2.paper2));
    s += `<path d="${rr(-331, -67, 662, 134, 32)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    s += txt(-44, -8, prompt, { size: 48, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 480 });
    s += txt(-44, 48, o.sub || 'Say it out loud!', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, max: 480 });
    for (let k = 0; k < 3; k++) s += `<g transform="translate(244 ${-42 + k * 42}) scale(.3)" opacity="${fr > (k + 1) / 3 ? .22 : 1}">${acorn(0, 0, 1)}</g>`;
    return s + `</g>`;
  }

  // a thought cloud (puffs round an oval, a shade band along its foot), centred on 0,0; two small puffs lead to (tx, ty)
  function thoughtCloud(w, h, tx, ty) {
    let d = '';
    const circle = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; d += circle(Math.cos(a) * w * .42, Math.sin(a) * h * .34, h * (.2 + .04 * Math.sin(i * 2.3))); }
    d += `M${f1(-w * .45)} 0a${f1(w * .45)} ${f1(h * .4)} 0 1 0 ${f1(w * .9)} 0a${f1(w * .45)} ${f1(h * .4)} 0 1 0 ${f1(-w * .9)} 0`;
    let g = fl(d, SHD2, 'opacity=".18" transform="translate(8 10)"') + fl(d, PAL2.milk) + clipIn(d, fl(`M${-w} ${f1(h * .26)}H${w}V${h}H${-w}Z`, PAL2.paper2));
    if (tx !== undefined) [[.62, 20], [.82, 12]].forEach(([k, r]) => { const x = lerp(0, tx, k), y = lerp(h * .45, ty, k); g += circ(x + 5, y + 6, r, SHD2, 'opacity=".18"') + circ(x, y, r, PAL2.milk); });
    return g;
  }

  // ═════════════ STEWARD CHALLENGE: "Open Hands!" (Benny's workshop corner, by day) ═════════════
  // Sammy stands on Benny's closed work box (so his face is near Benny's); the forgotten Golden Polishing Cloth already
  // lies in the corner (the end tag pays it off), glinting when Benny says "polishing".
  const WK = { box: [900, 900], sammy: [900, 754], benny: [1170, 900], cloth: [300, 912] };
  const SS = 1.3;                                          // Sammy's scale in the workshop
  const tOpenSay = W('k02', 'open');                       // "open your hand flat"
  const tPolish = W('k08', 'polishing'), tStage = W('k08', 'stage');
  function wsShot(t, c, inner, o = {}) {
    let s = world(c, [[1, P('e3_ws') + E3.workshopLive(t) + inner]]);
    if (o.blur) s = `<g style="filter:blur(${o.blur}px)">${s}</g><rect width="1920" height="1080" fill="#231a13" opacity="${o.dim || .25}"/>`;
    return s;
  }
  // the cloth in the corner: a faint glint now and then, a big one when Benny remembers it
  function cornerCloth(t) {
    let s = PROP.goldCloth(WK.cloth[0], WK.cloth[1], 1, { t, blanket: true, glitter: .25 });
    const g = prog(t, tPolish, tPolish + .35) * (1 - prog(t, tPolish + 1.2, tPolish + 1.8));
    if (g > 0) s += FX.star(WK.cloth[0] + 30, WK.cloth[1] - 34, 26 * g, g) + FX.sparkles(t, WK.cloth[0], WK.cloth[1] - 20, 70, 4, 23, '#fff3c4');
    return s;
  }
  function chalCast(t, o = {}) {
    const [sx, sy] = WK.sammy, [bx, by] = WK.benny;
    let s = PROP.workBox(WK.box[0], WK.box[1], 1, {});
    const sp = speakerAt(t), tOH = W('k01', 'open');
    // Sammy: both wings held out flat (k00), then a happy hop on "Open Hands!"; he listens to Benny, nodding
    let sPose = 'stand', sMood = 'happy', sLook = look(sx, 1, bx, -.15), lift = .3, jump = 0, headDy = 0, tilt = 0;
    if (t < S('k01') + .3) { sPose = 'present'; sMood = 'excited'; sLook = [.15, -.05]; lift = 1; }
    if (between(t, S('k01') + .3, tOH - .35)) { sMood = 'excited'; sLook = [.2, -.05]; }
    if (between(t, tOH - .35, En('k01') + .5)) { sPose = 'present'; sMood = 'joy'; sLook = [.1, -.05]; lift = 1; jump = hop(t, tOH - .12, .5, 34); }
    if (t > tOH - .45 && t < tOH - .12) jump = -7 * Math.sin((t - tOH + .45) / .33 * Math.PI);   // anticipation: a little crouch
    if (t > S('k02')) { sMood = 'happy'; sLook = look(sx, 1, bx, -.2); headDy = sp === 'BENNY' ? 3 * Math.max(0, Math.sin(t * 4.4)) : 0; tilt = 4; }
    if (o.k08 && t > tPolish + .2) { sLook = look(sx, 1, WK.cloth[0], .35); sMood = 'worried'; tilt = 0; headDy = 0; }
    if (o.k08 && t > tStage + .2) { sMood = 'determined'; sLook = [.12, -.05]; headDy = hop(t, tStage + .55, .35, 7); }
    s += A('sammy', t, { x: sx, y: sy - Math.max(0, jump), s: SS, pose: sPose, mood: sMood, look: sLook, lift, tilt, headDy, sy: jump < 0 ? 1 + jump / 70 : 1, sx: jump < 0 ? 1 - jump / 100 : 1 });
    // Benny: an open hand held out (k00), listens, then explains with his hands (k02)
    let bPose = 'idle', bMood = 'happy', bLook = look(bx, -1, sx, -.15), hand = false;
    if (t < S('k01') + .2) { bPose = 'reach'; hand = true; bLook = [-.25, 0]; }
    if (between(t, tOH - .3, En('k01') + .4)) { bPose = 'excited'; bMood = 'joy'; }
    if (t > S('k02') - .1) {
      bMood = 'happy'; bLook = [-.12, 0];
      if (between(t, W('k02', 'allowance') - .4, W('k02', 'find') + .5)) bPose = 'point';
      else if (t > W('k02', 'find') + .5) { bPose = 'reach'; hand = true; }
    }
    if (o.k03) {
      bPose = t < W('k03', 'god') - .3 ? 'think' : 'shrug'; bLook = [-.2, -.5]; hand = false; bMood = 'happy';
      if (t > o.k03 - .2) { bPose = 'idle'; bLook = [.1, 0]; }
    }
    if (o.k08) {
      bPose = 'idle'; bLook = [-.15, 0]; hand = false; bMood = 'happy';
      if (t > tPolish - .1) { bLook = look(bx, -1, WK.cloth[0], .5); bMood = 'worried'; }
      if (t > tStage - .25) { bLook = [0, 0]; bMood = 'skeptic'; bPose = 'shrug'; }
    }
    s += A('benny', t, { x: bx, y: by, s: .95, f: -1, pose: bPose, mood: bMood, look: bLook });
    if (hand) s += openHand(bx - 96 * .95, by - 136 * .95 - 16, .42, -12);
    return s;
  }
  trans(S('k00'), 'leaf', 1.1, { seed: 31 });
  // SC1 (k00-k02): the badge; "Open Hands!"; Benny lists the ways money comes to a kid
  const SC2 = tOpenSay - .3;
  cut(S('k00'), t => {
    const c = camKF(t, [[S('k00'), [960, 640, 1.2]], [S('k01') + .3, [966, 646, 1.22]], [S('k01') + 2.6, [1030, 700, 1.62]], [SC2, [1036, 702, 1.66]]], Ease.io);
    let s = wsShot(t, c, cornerCloth(t) + chalCast(t));
    // the badge pops big, then tucks into the corner while Sammy talks
    const p = prog(t, S('k00') + .25, S('k00') + .85, Ease.lin), mv = prog(t, S('k01') - .1, S('k01') + .7, Ease.io);
    if (p > 0) s += `<g transform="translate(${f1(lerp(960, 1720, mv))} ${f1(lerp(470, 140, mv))}) scale(${f2(lerp(1, .42, mv))})">${FX.badge(0, 0, 'THIS WEEK\'S', 'STEWARD CHALLENGE', p, t)}</g>` + (mv < .5 ? FX.sparkles(t, 960, 470, 380, 12, 61) : '');
    // "Open Hands!": the challenge's name, with its icon (Benny's open hand)
    const oh = pop(t, W('k01', 'open') - .1, .5) * (1 - prog(t, W('k02', 'allowance') - .7, W('k02', 'allowance') - .3));
    if (oh > 0) s += `<g transform="translate(960 150) scale(${f2(popScale(Math.min(1, oh)))})">${pill2(0, 0, 580, 124)}${openHand(-200, 8, .64, -8)}${txt(50, 24, 'Open Hands!', { size: 70, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false })}</g>`;
    // the three ways money comes: an allowance, a gift, a coin you find
    const items = [['allowance', 'an allowance', envelopeIcon(1.05)], ['gift', 'a gift', ICON.gift(1.05)], ['coin', 'a coin you find', foundCoin(1.1)]];
    items.forEach(([w, lab, ic], i) => {
      const q = pop(t, W('k02', w) - .15, .45); if (q <= 0) return;
      const x = 560 + i * 400, y = 160;
      s += chip(x, y, 74, ic, q) + pillText(x, y + 118, lab, { size: 36, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) });
    });
    return s;
  });
  // SC2 (k02 end): the key image, Benny's fist uncurling; "You're my tool, not my boss!"
  const SC3 = S('k03') - .15;
  const SAYW = ['You’re', 'my', 'tool,', 'not', 'my', 'boss!'];
  const sayT = id => [W(id, "you're"), W(id, 'my'), W(id, 'tool'), W(id, 'not'), W(id, 'my', 1), W(id, 'boss')];
  cut(SC2, t => {
    const c = camKF(t, [[SC2, [1150, 640, 1.7]], [SC3, [1160, 630, 1.78]]], Ease.sine);
    let s = wsShot(t, c, cornerCloth(t) + chalCast(t), { blur: 7, dim: .24 });
    const op = prog(t, tOpenSay - .05, W('k02', 'flat') + .85, Ease.io);
    const rise = prog(t, SC2, SC2 + .6, Ease.out);
    s += PROP.bennyFist(960, 1130 - rise * 70, 1.55, { open: op, tremble: op > 0 ? 0 : 1, t });
    if (op >= 1) s += FX.sparkles(t, 960, 720, 240, 6, 17, '#fff3c4');
    const tt = sayT('k02');
    s += karaoke(960, 130, SAYW, tt, t, { size: 66, p: pop(t, tt[0] - .45, .4) });
    return s;
  });
  // SC3 (k03-k04): one good thing it could do, for God or for someone else; then the WHEN / I WILL card
  const SC4 = S('k05') - .15;
  const tCard = W('k03', 'someone') + .75;
  function whenCard(t) {
    const p = pop(t, tCard - .2, .55); if (p <= 0) return '';
    const r1 = pop(t, tCard, .45), r2 = pop(t, tCard + .7, .45), r3 = pop(t, tCard + 1.4, .5);
    const tag = (x, y, w, col) => fl(rr(x, y, w, 66, 33), dk(col, .24)) + fl(rr(x, y, w, 61, 30.5), col);
    const L = -410;
    let inner = '';
    if (r1 > 0) inner += OP(r1, tag(L, -206, 178, TEAL) + txt(L + 89, -161, 'WHEN', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 }) + txt(L + 204, -159, 'I hold money,', { size: 46, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 580 }));
    if (r2 > 0) inner += OP(r2, tag(L, -106, 200, PAL2.coralDk) + txt(L + 100, -61, 'I WILL', { size: 38, font: 'Nunito', weight: 900, fill: CREAM, stroke: false, ls: 2 }) + txt(L + 226, -59, 'open my hand and say,', { size: 46, font: 'Fraunces', weight: 700, anchor: 'start', fill: INK, stroke: false, max: 590 }));
    if (r3 > 0) inner += OP(r3, txt(-90, 64, '“You’re my tool,', { size: 56, font: 'Fraunces', weight: 800, fill: BROWN, stroke: false, max: 600 }) + txt(-90, 136, 'not my boss!”', { size: 56, font: 'Fraunces', weight: 800, fill: BROWN, stroke: false, max: 600 })) + G(300, 96, popScale(r3) * 1.5, ICON.fistOpen(1));
    return FX.parch(1330, 500, 960, 500, inner, p);
  }
  cut(SC3, t => {
    const c = camKF(t, [[SC3, [1036, 700, 1.6]], [tCard - .5, [1040, 696, 1.58]], [tCard + .6, [1330, 700, 1.36]], [SC4, [1336, 700, 1.36]]], Ease.io);
    let s = wsShot(t, c, cornerCloth(t) + chalCast(t, { k03: tCard }));
    // Benny's thought: one good thing, for God or for someone else
    const th = pop(t, W('k03', 'good') - .25, .5) * (1 - prog(t, tCard - .6, tCard - .2));
    if (th > 0) {
      const g1 = pop(t, W('k03', 'god') - .15, .45), g2 = pop(t, W('k03', 'someone') - .15, .45);
      let inner = thoughtCloud(820, 330, 150, 250);
      inner += OP(clamp(th * 2) * (1 - clamp(g1 * 2)), txt(0, 18, 'one good thing...', { size: 56, font: 'Caveat', weight: 700, fill: BROWN, stroke: false }));
      inner += chip(-180, -26, 74, godLight(1.2), g1) + (g1 > 0 ? pillText(-180, 88, 'for God', { size: 36, font: 'Nunito', pad: 44, op: clamp((g1 - .4) / .4) }) : '');
      inner += chip(180, -26, 74, ICON.gift(1.1), g2) + (g2 > 0 ? pillText(180, 88, 'for someone else', { size: 36, font: 'Nunito', pad: 44, op: clamp((g2 - .4) / .4) }) : '');
      s += `<g transform="translate(1000 230) scale(${f2(popScale(Math.min(1, th)))})">${inner}</g>`;
    }
    return s + whenCard(t);
  });
  // SC4 (k05-k06): the participation moment. Sammy and Benny turn to us, open their hands flat, and say it with us
  const SC5 = S('k07') - .2;
  cut(SC4, t => {
    const c = camKF(t, [[SC4, [1040, 690, 1.62]], [W('k05', 'open'), [1040, 700, 1.66]], [S('k06'), [1040, 712, 1.74]], [SC5, [1040, 716, 1.78]]], Ease.sine);
    const [sx, sy] = WK.sammy, [bx, by] = WK.benny;
    const tO = W('k05', 'open') - .15, opened = t > tO;
    let inner = PROP.workBox(WK.box[0], WK.box[1], 1, {});
    const burst = hop(t, S('k06') - .1, .45, 14);
    inner += A('sammy', t, { x: sx, y: sy - burst, s: SS, pose: opened ? 'present' : 'stand', mood: t > S('k06') ? 'joy' : 'excited', look: [0, -.05], lift: opened ? .85 + .15 * Math.sin(t * 3) : .3, tilt: opened ? 0 : -4 });
    inner += A('benny', t, { x: bx, y: by, s: .95, f: -1, pose: opened ? 'shrug' : 'idle', mood: t > S('k06') ? 'joy' : 'happy', look: [0, 0] });
    if (opened) {
      const k = prog(t, tO, tO + .35, EB) * .5;
      inner += openHand(bx + 74 * .95, by - 150 * .95 - 12, k, 10) + openHand(bx - 78 * .95, by - 152 * .95 - 12, k, -10);
    }
    let s = wsShot(t, c, cornerCloth(t) + inner);
    // the prompt: open your hand flat (the same open hand), then "Say it with me!"
    const q1 = pop(t, tO, .5) * (1 - prog(t, S('k06') - .45, S('k06') - .15));
    if (q1 > 0) {
      const q2 = pop(t, W('k05', 'say') - .15, .45);
      let g = pill2(0, 0, 840, 156) + G(-322, 8, .8 + .04 * Math.sin(t * 4), openHand(0, 0, 1, -8 + 6 * Math.sin(t * 3)));
      g += txt(50, q2 > 0 ? -8 : 22, 'Open your hand flat!', { size: 60, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 600 });
      if (q2 > 0) g += OP(q2, txt(50, 48, 'Say it with me!', { size: 42, font: 'Nunito', weight: 900, fill: TEAL, stroke: false }));
      s += `<g transform="translate(960 140) scale(${f2(popScale(Math.min(1, q1)))})">${g}</g>`;
    }
    // k06: the line, big, slow enough to join in
    const tt = sayT('k06');
    const kp = pop(t, S('k06') - .35, .4);
    if (kp > 0) s += karaoke(960, 140, SAYW, tt, t, { size: 78, p: kp, maxW: 1240 });
    if (t > tt[5] - .05 && t < tt[5] + 1.6) s += FX.sparkles(t, 960, 140, 560, 10, 45, '#fff3c4');
    return s;
  });
  // SC5 (k07): page three of the Steward's Seed Journal: trace your open hand, write your good idea inside it
  const SC6 = S('k08') - .15;
  cut(SC5, t => {
    const c = camKF(t, [[SC5, [1380, 560, 1.35]], [SC6, [1360, 566, 1.38]]], Ease.sine);
    let s = wsShot(t, c, '', { blur: 8, dim: .22 });
    const j = pop(t, SC5 + .1, .6);
    const trace = prog(t, W('k07', 'open') - .1, W('k07', 'journal') + .2, Ease.sine);
    const words = prog(t, W('k07', 'journal') + .3, W('k07', 'journal') + .9);
    let pg = PROP.handTrace(0, 0, 1, { trace, words });
    // with a grown-up: the good idea, written inside the traced palm
    const gi = prog(t, W('k07', 'write') - .1, W('k07', 'inside') + .3);
    if (gi > 0) {
      pg += OP(clamp(gi * 3), txt(-14, 10, 'My good idea:', { size: 34, font: 'Caveat', weight: 700, fill: TEAL, stroke: false }));
      const id = uid('ei');
      pg += `<clipPath id="${id}"><rect x="-110" y="20" width="${f1(220 * clamp((gi - .25) / .6))}" height="130"/></clipPath><g clip-path="url(#${id})">${txt(-14, 62, 'share with', { size: 38, font: 'Caveat', weight: 700, fill: PAL2.plumDk, stroke: false })}${txt(-14, 104, 'a friend', { size: 38, font: 'Caveat', weight: 700, fill: PAL2.plumDk, stroke: false })}</g>`;
      if (gi > .9) pg += heart(-14, 140, 1.3 * popScale(clamp((gi - .9) / .1)), PAL2.verm);
    }
    s += `<g transform="translate(880 580) rotate(${f2(-3 + (1 - Math.min(1, j)) * -8)}) scale(${f2(1.12 * popScale(Math.min(1, j)))})">${pg}</g>`;
    if (j > .6) s += pillText(880, 86, 'Steward’s Seed Journal · page 3', { size: 40, font: 'Nunito', op: clamp((j - .6) / .3) });
    // Sammy leans in from the right, pointing at the page as he explains
    const lean = prog(t, SC5 + .2, SC5 + .9, Ease.out);
    const pres = t > W('k07', 'grown') - .2 && t < W('k07', 'inside') + .4;
    s += A('sammy', t, { x: 1540 - lean * 70, y: 930, s: 2.6, f: -1, pose: pres ? 'present' : 'hover', mood: 'excited', look: [.6, .2], lift: .9, coin: false });
    return s;
  });
  // SC6 (k08): "...if you ever catch me polishing anything..." Benny's eyes slide to the cloth. "Stage an intervention."
  cut(SC6, t => {
    const c = camKF(t, [[SC6, [760, 690, 1.42]], [tPolish, [750, 694, 1.42]], [tStage - .2, [760, 700, 1.46]], [S('q00'), [860, 706, 1.56]]], Ease.sine);
    return wsShot(t, c, cornerCloth(t) + chalCast(t, { k08: true }));
  });

  // ═════════════ SEED RECAP (the recap stage; Benny hosts from the podium, tapping the acorns with his wrench) ═════════════
  const RQ = [
    { q: 'q01', pause: 'q02', a: 'q03', at: W('q01', 'question') - .25, tap: S('q01') + 1.2, n: 'QUESTION 1', lines: ['Is money good or bad?'], prompt: 'Good or bad?' },
    { q: 'q04', pause: 'q05', a: 'q06', at: S('q04'), tap: S('q04') + .2, n: 'QUESTION 2', lines: ['Why did the young man walk', 'away from Jesus so sad?'], prompt: 'Why was he so sad?' },
    { q: 'q07', pause: 'q08', a: 'q09', at: S('q07') + .05, tap: S('q07') + .2, n: 'QUESTION 3', lines: ['Finish Jesus’ words:', '“No man can serve two...”'], prompt: 'No man can serve two...' },
  ];
  const SEEDCUT = W('q10', 'past') - .3, GAG = W('q12', 'still') - .3, TAPSEED = S('q10') + .2;
  const qEnd = i => i < 2 ? RQ[i + 1].at : SEEDCUT;
  const AC = [[372, 400], [372, 505], [372, 610]], SEEDP = [372, 694];   // acorn column on the board + the Seed from the Past
  const POD = { x: 196, top: 740 };                                       // Benny's podium
  const BX = 1075;                                                        // centre of the board's writing area
  const BS = .85, HAND = [POD.x + 96 * BS, POD.top - 136 * BS];           // Benny's scale on the podium, his reaching hand
  function podium() {
    const { x, top } = POD;
    const body = `M${x - 92} ${top}H${x + 92}L${x + 104} 1000H${x - 104}Z`;
    let g = shadow(x, 1002, 130, 16, .7) + fl(body, PAL2.wood) + clipIn(body, fl(`M${x - 120} ${top}H${x - 62}V1010H${x - 120}Z`, lt(PAL2.wood, .12)) + fl(`M${x + 54} ${top}H${x + 120}V1010H${x + 54}Z`, dk(PAL2.wood, .2)) + STYLE.pat(body, 'stripes', 'd', .1));
    g += fl(`M${x - 80} ${top + 70}H${x + 80}V${top + 190}H${x - 80}Z`, dk(PAL2.wood, .1)) + fl(`M${x - 80} ${top + 70}H${x + 80}V${top + 77}H${x - 73}V${top + 190}H${x - 80}Z`, dk(PAL2.wood, .26));
    g += fl(`M${x - 108} 984H${x + 108}V1002H${x - 108}Z`, PAL2.woodDk);
    g += fl(`M${x - 102} ${top - 8}H${x + 102}V${top + 22}H${x - 102}Z`, PAL2.woodLit) + fl(`M${x - 102} ${top + 13}H${x + 102}V${top + 22}H${x - 102}Z`, dk(PAL2.woodLit, .22)) + fl(`M${x - 102} ${top - 8}H${x + 102}V${top - 5}H${x - 102}Z`, lt(PAL2.woodLit, .2));
    return g + `<g transform="translate(${x} ${top + 134}) scale(.6)">${acorn(0, 0, 1)}</g>`;
  }
  // the wrench from Benny's hand: it points at the current acorn and gives it one tap on the wrench sound
  function wrenchAt(t, target, tapAt) {
    let ang, sc;
    if (target) {
      const dx = target[0] - HAND[0], dy = target[1] - HAND[1], d = Math.hypot(dx, dy);
      const tap = tapAt !== undefined ? Math.exp(-Math.pow((t - tapAt) * 7, 2)) : 0;
      ang = Math.atan2(dy, dx) - tap * .16 + .08 * (1 - tap); sc = clamp((d - 30) / 140, .62, 1.55);
    } else { ang = -1.05 + Math.sin(t * 2.1) * .06; sc = 1.1; }
    return PROP.wrench(HAND[0], HAND[1], sc, { rot: ang * 180 / Math.PI + 90 });
  }
  function recapCast(t, o = {}) {
    let s = podium();
    const cur = RQ.findIndex((r, i) => t >= r.at && t < qEnd(i) - .2);
    const seed = t >= SEEDCUT - .2;
    let tgt = null, tapAt;
    if (cur >= 0 && between(t, RQ[cur].tap - .7, S(RQ[cur].a) + 1.4)) { tgt = AC[cur]; tapAt = t < RQ[cur].tap + .8 ? RQ[cur].tap : S(RQ[cur].a); }
    if (seed && t < S('q12') + 1.4) { tgt = SEEDP; tapAt = t < TAPSEED + 1 ? TAPSEED : S('q12'); }
    if (t >= S('q10') - .3 && t < SEEDCUT) { tgt = SEEDP; tapAt = TAPSEED; }
    const gag = o.gag;
    const inAns = RQ.some(r => between(t, S(r.a) - .1, S(r.a) + 1.3)) || between(t, S('q12') - .1, S('q12') + 1.2);
    const bPose = gag ? 'reach' : (inAns && !tgt ? 'excited' : 'reach');
    const bm = gag ? 'cocky' : inAns ? 'joy' : 'happy';
    const bl = gag ? [.2, -.1] : tgt ? [.5, -.35] : [.6, .2];
    s += A('benny', t, { x: POD.x, y: POD.top, s: BS, pose: bPose, mood: bm, look: bl });
    if (gag) {
      const up = prog(t, GAG, GAG + .45, EB);
      s += backScratcher(HAND[0] + 6, HAND[1] + 8, 1.25, lerp(20, -30, up)) + (up > .8 ? FX.sparkles(t, HAND[0] + 90, HAND[1] - 110, 60, 4, 91, '#fff3c4') + FX.star(HAND[0] + 96, HAND[1] - 124, 18 * clamp((t - GAG - .4) * 3), 1) : '');
    } else if (bPose === 'reach') s += wrenchAt(t, tgt, tapAt);
    // the front row: Sammy, Hazel, Grandpa
    const inPause = RQ.some(r => between(t, S(r.pause) - .1, S(r.a))) || between(t, S('q11') - .1, S('q12'));
    const cheer = RQ.some(r => between(t, S(r.a), S(r.a) + 1.4)) || between(t, S('q12'), S('q12') + 1.3);
    const sad = between(t, W('q04', 'sad') - .15, S('q05') + .4);
    let sp = 'stand', sm = 'happy', lift = .3;
    if (inPause) { sp = 'think'; sm = 'think'; }
    if (cheer) { sm = 'joy'; sp = 'present'; lift = 1; }
    if (sad) sm = 'sad';
    const gagLook = gag || between(t, GAG, S('m00'));
    s += A('sammy', t, { x: 720, y: 1010, s: 1.2, pose: sp, mood: sm, look: gagLook ? [-1, -.2] : inPause ? [0, -.15] : [-.3, -.6], lift, coin: false, headDy: hop(t, S('q03') + .1, .4, 6) + hop(t, S('q06') + .1, .4, 6) + hop(t, S('q09') + .1, .4, 6) });
    const hp = cheer ? 'gasp' : inPause ? 'tap' : 'clip';
    s += A('hazel', t, { x: 1020, y: 1012, s: 1.0, f: -1, pose: hp, mood: cheer ? 'joy' : sad ? 'worried' : gagLook ? 'smug' : 'happy', look: gagLook ? [1, -.2] : [.4, -.6] });
    s += A('grandpa', t, { x: 1460, y: 1045, s: .62, f: -1, look: gagLook ? [1, -.2] : [.4, -.5], smile: true, lid: inPause ? .3 : 0, headDy: cheer ? 4 * Math.sin(t * 7) : 0 });
    return s;
  }
  // the three acorns (+ the Seed from the Past) down the left of the board; each opens with a tick when answered
  function acornColumn(t) {
    let s = '';
    RQ.forEach((r, i) => {
      const open = prog(t, S(r.a), S(r.a) + .5, EB), cur = t >= r.at && t < qEnd(i) - .2;
      const tapK = Math.exp(-Math.pow((t - r.tap - .05) * 6, 2)) + Math.exp(-Math.pow((t - S(r.a) - .05) * 6, 2));
      const sc = (cur ? 1.0 : .82) * (1 + tapK * .1);
      s += `<g transform="translate(${AC[i][0]} ${AC[i][1]}) scale(${f2(sc)}) rotate(${f2(tapK * 8 * Math.sin(t * 20))})">${acorn(0, 0, .82, open)}${open > .5 ? `<path d="M-14 0 l10 12 l20 -26" stroke="${PAL2.mossDk}" stroke-width="8" fill="none"/>` : ''}</g>`;
      if (cur) s += `<circle cx="${AC[i][0]}" cy="${AC[i][1]}" r="56" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${AC[i][0]} ${AC[i][1]})"/>`;
    });
    // the Seed from the Past: a little sprout grows when it is answered
    const sp = prog(t, S('q12') - .05, S('q12') + .6, EB), on = t >= SEEDCUT - .3;
    const tapK = Math.exp(-Math.pow((t - TAPSEED - .05) * 6, 2));
    s += `<g transform="translate(${SEEDP[0]} ${SEEDP[1]}) scale(${f2((on ? 1 : .82) * (1 + tapK * .12))})">` + ell(0, 18, 30, 9, PAL2.barkDk) + ell(0, 10, 16, 20, PAL2.ochre) + lune(0, 10, 16, 20, 320, 120, PAL2.ochreDk) + lune(0, 10, 16, 20, 170, 265, PAL2.ochreLit);
    if (sp > 0) s += `<g transform="translate(0 -6) scale(${f2(sp)})">${sprout2(1)}</g>`;
    s += `</g>`;
    if (on && t < S('m00')) s += `<circle cx="${SEEDP[0]}" cy="${SEEDP[1] - 8}" r="52" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="10 12" opacity=".7" transform="rotate(${f1(t * 20)} ${SEEDP[0]} ${SEEDP[1] - 8})"/>`;
    return s;
  }
  const chalk = (x, y, str, size, o = {}) => txt(x, y, str, Object.assign({ size, font: 'Caveat', weight: 700, fill: CHALK, stroke: false, max: 1080 }, o));
  function recapBoard(t) {
    let s = acornColumn(t);
    const i = RQ.findIndex((r, k) => t >= r.at && t < qEnd(k) - .25);
    if (i < 0) {
      const w = pop(t, S('q00') + .3, .6) * (1 - prog(t, RQ[0].at - .4, RQ[0].at - .05));
      if (w > 0 && t < RQ[0].at) s += OP(Math.min(1, w), chalk(BX, 440, 'Ready? Let’s remember!', 72));
      return s;
    }
    const r = RQ[i], p = pop(t, r.at, .5), out = 1 - prog(t, qEnd(i) - .55, qEnd(i) - .25);
    let b = txt(BX, 226, r.n, { size: 36, font: 'Nunito', weight: 900, fill: CHALKY, stroke: false, ls: 5 });
    if (r.lines.length === 1) b += chalk(BX, 330, r.lines[0], 74);
    else b += chalk(BX, 312, r.lines[0], 66) + chalk(BX, 384, r.lines[1], 66);
    const pa = B(r.pause), fr = clamp((t - pa.start) / (pa.end - pa.start));
    if (t > pa.start - .15 && t < S(r.a)) b += sayBubble(BX + 20, 560, r.prompt, fr, pop(t, pa.start - .15, .4));
    const a = pop(t, S(r.a) - .1, .5);
    if (a > 0) {
      const k = popScale(Math.min(1, a));
      if (i === 0) {
        // Trick question! It's a tool (a coin = a hammer). The heart decides how it's used.
        b += `<g transform="translate(${BX} 470) scale(${f2(k)})">${txt(0, 0, 'Trick question!', { size: 62, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
        const tl = pop(t, W('q03', 'tool') - .2, .45), hr = pop(t, W('q03', 'heart') - .2, .45);
        if (tl > 0) b += `<g transform="translate(${BX} 566) scale(${f2(popScale(Math.min(1, tl)))})">${coin(-300, -14, 34)}${txt(-226, 8, '=', { size: 64, font: 'Fraunces', weight: 900, fill: CHALK, stroke: false })}${G(-140, -14, .78, ICON.hammer(1))}${txt(-60, 14, 'a tool!', { size: 60, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false, anchor: 'start' })}</g>`;
        if (hr > 0) b += OP(hr, heart(BX - 380, 652, 2.6, PAL2.vermLit) + chalk(BX - 330, 668, 'The heart decides how it’s used.', 52, { anchor: 'start', max: 820 }));
      } else if (i === 1) {
        // great possessions, and they'd become his master (the money heap gets a crown: the crown means MASTER)
        const cr = prog(t, W('q06', 'master') - .2, W('q06', 'master') + .25, EB);
        b += `<g transform="translate(${BX - 380} 580) scale(${f2(k)})">${ICON.mammon(1.25)}${cr > 0 ? `<g transform="translate(0 ${f1(lerp(-160, -78, cr))}) scale(.62)">${ICON.crown(1)}</g>` : ''}</g>`;
        b += OP(clamp(a * 1.5), chalk(BX + 90, 540, 'He had great possessions,', 58, { max: 820 }));
        const l2 = pop(t, W('q06', 'and') - .2, .45);
        if (l2 > 0) b += OP(l2, chalk(BX + 90, 620, 'and they’d become his master.', 58, { max: 820, fill: GOLD }));
      } else {
        b += `<g transform="translate(${BX} 556) scale(${f2(k)})">${txt(0, 0, 'MASTERS!', { size: 118, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false })}</g>`;
        b += OP(prog(t, S(r.a) + .25, S(r.a) + .7), txt(BX, 652, 'Matthew 6:24', { size: 46, font: 'Fraunces', weight: 700, fill: CHALK, stroke: false, italic: true }));
      }
      b += FX.sparkles(t, BX, 540, 420, 9, 71 + i, '#fff3c4');
    }
    s += OP(Math.min(p, out), b);
    return s;
  }
  // the Seed from the Past: Benny's Back Scratchers (Episode 2's barter) and why coins fixed it
  function seedBoard(t) {
    let b = '';
    b += OP(pop(t, SEEDCUT + .05, .5), txt(BX, 226, 'A SEED FROM THE PAST', { size: 36, font: 'Nunito', weight: 900, fill: CHALKY, stroke: false, ls: 5 }));
    const ep = pop(t, W('q10', 'past') + .1, .5);
    if (ep > 0) b += `<g transform="translate(${BX - 420} 372) rotate(-4) scale(${f2(popScale(Math.min(1, ep)))})">${card2(176, 196, 10)}${backScratcher(-6, 66, .78, -20)}<text x="0" y="-62" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="30" fill="${TEAL}">Episode 2</text></g>`;
    const qn = pop(t, W('q10', 'why') - .2, .5);
    if (qn > 0) b += OP(qn, chalk(BX + 110, 334, 'Why wouldn’t anyone trade', 58, { max: 740 }) + chalk(BX + 110, 404, 'for Benny’s Back Scratchers?', 58, { max: 740 }));
    if (t > S('q11') - .15 && t < S('q12')) { const pa = B('q11'), fr = clamp((t - pa.start) / (pa.end - pa.start)); b += sayBubble(BX + 60, 574, 'Why not?', fr, pop(t, pa.start - .15, .4)); }
    const an = pop(t, S('q12') - .1, .5);
    if (an > 0) {
      const coinK = prog(t, W('q12', 'coins') - .15, W('q12', 'coins') + .3, EB);
      // a back scratcher and a basket of berries: each side must want the other's stuff (two arrows, two little hearts)
      b += `<g transform="translate(${BX - 330} 560) scale(${f2(popScale(Math.min(1, an)))})">${backScratcher(0, 50, 1.0, -30)}</g>`;
      b += `<g transform="translate(${BX + 330} 590) scale(${f2(popScale(Math.min(1, an)))})">${PROP.berryBasket(0, 0, .62)}</g>`;
      const both = pop(t, W('q12', 'both') - .15, .45) * (1 - coinK);
      if (both > 0) b += OP(both, arrow(BX - 190, 520, BX + 190, 520, CHALK, 7, clamp(both * 1.6)) + arrow(BX + 190, 596, BX - 190, 596, CHALK, 7, clamp(both * 1.6 - .3)) + heart(BX - 330, 446, 1.6 * popScale(both), PAL2.vermLit) + heart(BX + 330, 470, 1.6 * popScale(both), PAL2.vermLit) + chalk(BX, 690, 'Both must want it!', 54));
      if (coinK > 0) b += `<g transform="translate(${BX} 552) scale(${f2(coinK)})">${coin(0, 0, 58, { glow: .6 })}</g>` + arrow(BX - 80, 552, BX - 200, 552, CHALK, 7, coinK) + arrow(BX + 80, 552, BX + 200, 552, CHALK, 7, coinK) + OP(coinK, txt(BX, 690, 'Coins fixed it!', { size: 60, font: 'Fraunces', weight: 900, fill: GOLD, stroke: false }));
      if (t > S('q12')) b += FX.sparkles(t, BX, 560, 360, 7, 85, '#fff3c4');
    }
    return acornColumn(t) + b;
  }
  // the wings of the puppet theatre sit in a soft shadow (keeps the rose curtains calm when the camera comes in close)
  const WINGS = `<defs><linearGradient id="eWing" gradientUnits="userSpaceOnUse" x1="-400" y1="0" x2="230" y2="0"><stop offset="0" stop-color="#22120a" stop-opacity=".36"/><stop offset=".55" stop-color="#22120a" stop-opacity=".26"/><stop offset="1" stop-color="#22120a" stop-opacity="0"/></linearGradient><linearGradient id="eWingR" gradientUnits="userSpaceOnUse" x1="2400" y1="0" x2="1690" y2="0"><stop offset="0" stop-color="#22120a" stop-opacity=".36"/><stop offset=".55" stop-color="#22120a" stop-opacity=".26"/><stop offset="1" stop-color="#22120a" stop-opacity="0"/></linearGradient></defs><rect x="-400" y="-300" width="630" height="1180" fill="url(#eWing)"/><rect x="1690" y="-300" width="710" height="1180" fill="url(#eWingR)"/>`;
  const recapScene = (t, c, board, o) => world(c, [[1, P('recap') + WINGS + board + recapCast(t, o)]]);
  trans(S('q00'), 'leaf', 1.1, { seed: 33 });
  // one continuous, breathing shot of the stage: the camera leans in a touch for each pause, settles back for each answer
  const breathe = [];
  RQ.forEach(r => { breathe.push([S(r.pause) - .4, [960, 540, 1.0]], [S(r.pause) + 1.2, [980, 520, 1.05]], [S(r.a) + .5, [960, 540, 1.0]]); });
  cut(S('q00'), t => recapScene(t, camKF(t, [[S('q00'), [940, 560, 1.04]], [RQ[0].at, [960, 540, 1.0]], ...breathe], Ease.sine), recapBoard(t)));
  // the Seed from the Past: open on Benny, then ease back to the board
  cut(SEEDCUT, t => recapScene(t, camKF(t, [[SEEDCUT, [300, 540, 1.8]], [W('q10', 'why') - .2, [306, 540, 1.76]], [W('q10', 'why') + 1.8, [960, 540, 1.0]], [S('q11') - .4, [960, 540, 1.0]], [S('q11') + 1.2, [980, 520, 1.05]], [S('q12') + .5, [960, 540, 1.0]]], Ease.sine), seedBoard(t)));
  // "Still a great product, though." Benny holds up a Back Scratcher, proudly; the front row looks over
  // a comic spotlight: the stage lights dim around Benny's proud moment (the front row stays in the pool of light)
  const GAGSPOT = `<defs><radialGradient id="eSpotG" cx=".44" cy=".46" r=".62"><stop offset=".42" stop-color="#1c140e" stop-opacity="0"/><stop offset="1" stop-color="#1c140e" stop-opacity=".46"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#eSpotG)"/>`;
  cut(GAG, t => recapScene(t, camKF(t, [[GAG, [610, 720, 1.28]], [S('m00'), [620, 714, 1.32]]], Ease.sine), acornColumn(t), { gag: true }) + GAGSPOT);

  // ═════════════ MEMORY VERSE SONG: Matthew 6:24, a gospel-folk two-step at 108 BPM (the square on a sunny morning) ═════════════
  // Sammy, Hazel and Benny sing and clap (claps on 2 and 4); Grandpa sits this one out at the side, nodding along.
  const BEAT = 60 / 108, M0 = S('m00');
  // [text with a row break ' / ', who sings, fallback start (beats after m00), fallback length (beats)]
  const SONG = [
    ['No man can serve two masters!', 'all', 7.5, 7],
    ['(No man! No man!)', 'all', 15.5, 4.5],
    ['For either he will hate the one, / and love the other;', 'all', 23.5, 11],
    ['or else he will hold to the one, / and despise the other.', 'all', 35.5, 11],
    ['Ye cannot serve God and mammon!', 'all', 47.5, 8.5],
    ['Only God is a good Boss!', 'sammy', 60, 7.5],
    ['Matthew six, twenty-four!', 'all', 68, 7.5],
    ['Matthew six, twenty-four!', 'all', 76, 10],
  ];
  // timing (safe at load time: no text measuring) and layout (measured lazily, cached only once the fonts are ready)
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
      else { start = M0 + fs * BEAT; end = start + fd * BEAT; at = words.map((w, k) => start + fd * BEAT * .8 * k / words.length); }
      return { who, rowsW: rows, words, rows: rows.length, start, end, at };
    });
    return _times;
  }
  function songLines() {
    if (_lines) return _lines;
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
    if (fontsReady()) _lines = L;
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
  // two-step motion: a bounce on every beat, a side step every two beats, a clap on 2 and 4
  function twoStep(t) {
    const b = Math.max(0, (t - M0) / BEAT), on = t > M0 + .2 ? 1 : 0;
    const ph = b % 2;
    return { b, bounce: Math.abs(Math.sin(Math.PI * b)) * on, step: Math.sin(Math.PI * b / 2) * on, clap: on && ph > .86 && ph < 1.14 };
  }
  const SQ = { hazel: [690, 1020], sammy: [960, 895], benny: [1240, 1025], grandpa: [300, 1035] };
  function songCast(t, o = {}) {
    const m = twoStep(t), line = songLineAt(t), solo = line && line.who === 'sammy' && t >= line.at[0] - .4 && t < line.end + .3;
    const singing = t > M0 + 3.6 && t < M0 + 48.5;
    let s = '';
    // the little Oaks in the back row, clapping along (and a bounce)
    [['bunny', 520, 948, .6, 1, 0], ['chipmunk', 1420, 952, .62, -1, .5], ['radish', 1600, 946, .58, -1, 1], ['chipmunk', 380, 946, .56, 1, 1.5]].forEach(([kind, x, y, k, f, ph], i) => {
      const bb = Math.abs(Math.sin(Math.PI * (m.b + ph * .5))) * (t > M0 + .2 ? 1 : 0);
      s += CH.oakKid({ x, y: y - bb * 8, s: k, f, t, kind, pose: m.clap || (i % 2 && bb > .8) ? 'cheer' : 'stand', mood: 'happy', look: [f * .3, -.1], blink: (t + i * 1.3) % 3.7 < .12 ? 1 : 0 });
    });
    // Grandpa: sits this one out by the planter, eyes half closed, a slow nod on every other beat
    s += A('grandpa', t, { x: SQ.grandpa[0], y: SQ.grandpa[1], s: .72, smile: true, lid: .45, look: solo ? [.6, -.25] : [.4, -.1], headDy: Math.pow(Math.abs(Math.sin(Math.PI * m.b / 2)), 3) * 7 });
    // Hazel and Benny step side to side toward each other, clapping on 2 and 4
    const hzPose = !singing ? 'clip' : (m.clap ? 'pray' : 'gasp');
    s += A('hazel', t, { x: SQ.hazel[0] + m.step * 10, y: SQ.hazel[1] - m.bounce * 8, s: 1.0, pose: solo ? 'pray' : hzPose, mood: solo ? 'wonder' : 'joy', tilt: m.step * 5, look: solo ? [.8, -.4] : [.15, -.05] });
    s += A('benny', t, { x: SQ.benny[0] - m.step * 10, y: SQ.benny[1] - m.bounce * 8, s: .98, f: -1, pose: solo ? 'idle' : (singing ? (m.clap ? 'pray' : 'shrug') : 'idle'), mood: solo ? 'happy' : 'joy', look: solo ? [-.8, -.5] : [-.15, -.05] });
    // Sammy on an upturned stump in the middle; his solo turns him to us with notes floating up
    s += stump(SQ.sammy[0], SQ.sammy[1], 190, 120);
    s += A('sammy', t, { x: SQ.sammy[0] + m.step * 5, y: SQ.sammy[1] + 6 - m.bounce * (solo ? 14 : 9), s: 1.2, f: 1, pose: singing ? 'sing' : 'stand', notes: solo, mood: 'joy', tilt: m.step * (solo ? 7 : 4), look: [0, 0] });
    if (singing && !solo) s += FX.notes(t, M0 + 4, 1500, 760, 3, 40);
    return s;
  }
  function songLyrics(t) {
    let s = pillText(960, 92, 'Matthew 6:24', { size: 44, op: pop(t, M0 + 3.4, .5) });
    const cur = songLineAt(t);
    if (!cur) return s;
    const { words, pos, size, rows, rowW, at } = cur;
    const base = rows === 1 ? [1004] : [906, 1002];
    const maxW = Math.max(...rowW), y0 = base[0] - size * .9 - 20, y1 = base[rows - 1] + size * .3 + 18;
    const fi = prog(t, at[0] - .6, at[0] - .25) * (1 - prog(t, cur.end + .6, cur.end + 1.0));
    if (fi <= 0) return s;
    const px0 = 960 - maxW / 2 - 54, pw = maxW + 108, ph = y1 - y0, prx = Math.min(60, ph / 2);
    // a deep-brown printed panel with an ochre rule; the words carry no outline
    let g = fl(rr(px0, y0, pw, ph, prx), '#2e1d14', 'opacity=".88"') + `<path d="${rr(px0 + 7, y0 + 7, pw - 14, ph - 14, prx - 7)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4" opacity=".7"/>`;
    let curW = -1; words.forEach((w, i) => { if (t >= at[i] - .06) curW = i; });
    const lit = cur.who === 'sammy' ? PAL2.coralLit : PAL2.honey, unlit = PAL2.milk;
    for (let ri = 0; ri < rows; ri++) {
      let tx = `<text y="${base[ri]}" font-family="Fraunces" font-weight="900" font-size="${f1(size)}">`;
      // a trailing space inside each tspan (except a row's last word) keeps the line readable as text; the x positions set the layout
      words.forEach((w, i) => { if (pos[i].row === ri) tx += `<tspan x="${f1(pos[i].x)}" fill="${i <= curW ? lit : unlit}">${esc(w)}${i + 1 < words.length && pos[i + 1].row === ri ? ' ' : ''}</tspan>`; });
      g += tx + `</text>`;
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
      // changing rows: hop up and fade at the end of row one, reappear over the first word of row two
      const q = glide < .5 ? glide * 2 : (glide - .5) * 2, pp = glide < .5 ? p0 : p1;
      bx = pp.cx; by = base[pp.row] - size * .88 - (glide < .5 ? q : 1 - q) * 26; aop = glide < .5 ? 1 - q : q;
    }
    g += `<g transform="translate(${f1(bx)} ${f1(by - 4)}) scale(.3)" opacity="${f2(aop)}">${acorn(0, 0, 1)}</g>`;
    return s + `<g opacity="${f2(fi)}">${g}</g>`;
  }
  // a light warm haze on the far layers while the song plays (aerial depth: the busy backdrop stays calm and the singers read first)
  const HAZE_B = `<rect x="-2400" y="-2000" width="7000" height="5000" fill="#f5e6c6" opacity=".22"/>`;
  const HAZE_M = `<defs><linearGradient id="eHazeM" gradientUnits="userSpaceOnUse" x1="0" y1="-600" x2="0" y2="860"><stop offset="0" stop-color="#f5e6c6" stop-opacity=".16"/><stop offset=".8" stop-color="#f5e6c6" stop-opacity=".12"/><stop offset="1" stop-color="#f5e6c6" stop-opacity="0"/></linearGradient></defs><rect x="-2400" y="-600" width="7000" height="1460" fill="url(#eHazeM)"/>`;
  const sqDay = (t, c, inner) => world(c, [[.35, P('sq_back') + HAZE_B], [1, P('sq_mid') + HAZE_M + SETS.squareLive(t) + inner], [1.25, P('sq_front')]]);
  trans(S('m00'), 'leaf', 1.1, { seed: 35 });
  const ST = songTimes();
  const songB = ST[2].at[0] - .7, songC = ST[4].at[0] - .7, songD = ST[5].at[0] - .7, songE = ST[6].at[0] - .7;
  // A: the intro (title card) + "No man can serve two masters!" + the echo
  cut(S('m00'), t => {
    const lt = t - M0;
    const c = camKF(lt, [[0, [960, 600, 1.0]], [3.6, [960, 600, 1.0]], [9.5, [960, 720, 1.22]], [songB - M0, [975, 730, 1.27]]], Ease.sine);
    let s = sqDay(t, c, songCast(t));
    const ti = env(t, M0 + .3, M0 + 4.0, .5, .5);
    if (ti > 0) s += OP(ti, FX.parch(960, 300, 760, 190, txt(0, -24, 'MEMORY VERSE SONG', { size: 34, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4 }) + txt(0, 48, 'Matthew 6:24', { size: 70, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }), pop(t, M0 + .3, .6)));
    return s + songLyrics(t);
  });
  // B: the two matched middle lines: closer on Hazel and Benny harmonising, Sammy leading between them
  trans(songB, 'fade', .8);
  cut(songB, t => {
    const c = camKF(t, [[songB, [965, 770, 1.42]], [songC, [960, 760, 1.48]]], Ease.sine);
    return sqDay(t, c, songCast(t)) + songLyrics(t);
  });
  // C: "Ye cannot serve God and mammon!" A warm golden light on "God"; the money heap pops up on "mammon", then shrinks away
  trans(songC, 'fade', .8);
  cut(songC, t => {
    const c = camKF(t, [[songC, [960, 640, 1.1]], [songD, [960, 620, 1.06]]], Ease.sine);
    const L = songLines()[4], tGod = L.at[3], tMam = L.at[5];
    const g = prog(t, tGod - .2, tGod + .5, Ease.out) * (1 - .45 * prog(t, tMam + .8, songD, Ease.sine));
    let rays = '';
    if (g > 0) { for (let i = 0; i < 6; i++) rays += fl(`M${820 + i * 40} -200L${f1(300 + i * 260)} 1100L${f1(420 + i * 260)} 1100Z`, '#fff1c2', `opacity="${f2(.12 * g)}"`); }
    let s = sqDay(t, c, rays + songCast(t));
    if (g > 0) s += `<rect width="1920" height="1080" fill="url(#gWarm)" opacity="${f2(.25 * g)}"/>`;
    const gp = pop(t, tGod - .15, .45);
    if (gp > 0) s += chip(600, 300, 86, godLight(1.45), gp) + pillText(600, 432, 'God', { size: 40, font: 'Nunito', op: clamp((gp - .4) / .4) });
    const mp = pop(t, tMam - .15, .45), gone = prog(t, tMam + 1.1, tMam + 1.9, Ease.in);
    if (mp > 0 && gone < 1) s += OP(1 - gone, chip(1320, 300, 86 * (1 - .4 * gone), G(0, 4, 1.1, ICON.mammon(1)), mp) + pillText(1320, 432, 'mammon', { size: 36, font: 'Nunito', pad: 44, op: clamp((mp - .4) / .4) }));
    return s + songLyrics(t);
  });
  // D: Sammy's solo, "Only God is a good Boss!", in a warm spotlight
  trans(songD, 'fade', .8);
  cut(songD, t => {
    const [sx, sy] = SQ.sammy;
    const c = camKF(t, [[songD, [960, 720, 1.55]], [songE, [960, 726, 1.62]]], Ease.sine);
    const k = prog(t, songD + .1, songD + 1.0, Ease.sine) * (1 - prog(t, songE - .6, songE, Ease.sine));
    const glow = `<ellipse cx="${sx}" cy="${sy + 10}" rx="210" ry="44" fill="#fff0c0" opacity="${f2(.45 * k)}"/><path d="M${sx - 70} 160L${sx + 120} 160L${sx + 230} ${sy + 10}L${sx - 210} ${sy + 10}Z" fill="#fff3c8" opacity="${f2(.16 * k)}"/>`;
    let s = sqDay(t, c, glow + songCast(t));
    const scx = 960 + (sx - c[0]) * c[2], scy = 540 + (sy - 90 - c[1]) * c[2];
    s += `<defs><radialGradient id="eSpot3" gradientUnits="userSpaceOnUse" cx="${f1(scx)}" cy="${f1(scy)}" r="760"><stop offset=".28" stop-color="#1a0c04" stop-opacity="0"/><stop offset="1" stop-color="#1a0c04" stop-opacity=".5"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#eSpot3)" opacity="${f2(k)}"/>`;
    return s + songLyrics(t);
  });
  // E: "Matthew six, twenty-four!" (twice): the reference builds word by word, then the MEMORY VERSE badge and the verse
  trans(songE, 'fade', .8);
  const L7 = () => songLines()[6].at, L8 = () => songLines()[7].at;
  const BADGE = ST[7].at[2] + 1.0, VERSE = ST[7].end + .25;
  cut(songE, t => {
    const c = camKF(t, [[songE, [960, 650, 1.08]], [BADGE, [960, 630, 1.12]], [S('e00'), [960, 610, 1.06]]], Ease.sine);
    let s = sqDay(t, c, songCast(t));
    const gone = 1 - prog(t, BADGE - .5, BADGE);
    if (gone > 0) {
      const hit = tt => { const a = t - tt; return a < 0 ? 0 : a < .45 ? EB(a / .45) : 1; };
      const bump = tt => { const a = t - tt; return a < 0 || a > .5 ? 0 : Math.sin(a / .5 * Math.PI) * .12; };
      const l7 = L7(), l8 = L8();
      const mt = hit(l7[0]), n1 = hit(l7[1]), n2 = hit(l7[2]);
      const bmp = [bump(l8[0]), bump(l8[1]), bump(l8[2])];
      let g = '';
      if (n1 > 0) g += `<g transform="translate(960 410) scale(${f2(popScale(Math.min(1, n1)))})">${card2(620, 230, 26)}</g>`;
      if (mt > 0) g += `<g transform="translate(960 250) scale(${f2(mt * (1 + bmp[0]))})">${pillText(0, 0, 'MATTHEW', { size: 60, ls: 6 })}</g>`;
      const big = (x, y, str, size) => print2(x, y, str, { size, font: 'Fraunces', weight: 900, fill: BROWN, under: PAL2.ochre, underOp: 1, off: size * .05 });
      if (n1 > 0) g += `<g transform="translate(790 400) scale(${f2(n1 * (1 + bmp[1]))}) rotate(-4)">${big(0, 50, '6', 160)}</g>`;
      if (n2 > 0) g += OP(clamp(n2), big(930, 440, ':', 130)) + `<g transform="translate(1110 400) scale(${f2(n2 * (1 + bmp[2]))}) rotate(4)">${big(0, 50, '24', 160)}</g>`;
      s += OP(gone, g);
    }
    const bo = 1 - prog(t, VERSE - .3, VERSE + .2);
    if (t > BADGE - .1 && bo > 0) s += OP(bo, FX.badge(960, 450, 'MEMORY VERSE', 'Matthew 6:24', pop(t, BADGE, .55), t) + FX.sparkles(t, 960, 450, 360, 10, 91, '#fff3c4'));
    // the verse itself, word for word (KJV), to read together
    const vp = pop(t, VERSE - .1, .55);
    if (vp > 0) s += FX.verse(960, 470, 1560, 'No man can serve two masters: for either he will hate the one, and love the other; or else he will hold to the one, and despise the other. Ye cannot serve God and mammon.', 'Matthew 6:24', vp, undefined, { size: 48 });
    return s + (t < BADGE ? songLyrics(t) : '');
  });

  // ═════════════ OPEN LOOP: dawn, a week later. Frost on the Old Oak; Sammy's scarf has a hole in it ═════════════
  const NS = [960, 770];                                   // Sammy's seat in the nest (his lower body hidden by the bowl's rim)
  const nestShot = (t, c, inner, o = {}) => world(c, [[1, P('e3_nest_back') + E3.nestLive(t, { gust: o.gust || 0 }) + inner + P('e3_nest_front') + (o.front || '')]]);
  // Sammy in the nest with the scarf-hole overlay (drawn with the same placement options)
  function nestSammy(t, o) {
    const opts = Object.assign({ t, coin: false }, o), id = uid('en');
    // clipped at the bowl's inside, so he can sink out of sight into the nest
    return `<clipPath id="${id}"><rect x="-300" y="-300" width="2600" height="1100"/></clipPath><g clip-path="url(#${id})">${A('sammy', t, opts)}${PROP.scarfHole(Object.assign({ size: 1.7 }, opts))}</g>`;
  }
  const tPopUp = S('e00') + .55;
  const shiver = (t, k = 1) => Math.sin(t * 57) * 2.4 * k;
  const gustE0 = t => env(t, S('e00') + 1.6, S('e00') + 3.2, .3, .6), gustE4 = t => env(t, S('e04') + 1.1, S('e04') + 2.6, .25, .6);
  trans(S('e00'), 'fade', 1.4);
  // O1 (e00-e01): the frosty nest; Sammy pops up, shivers. "B-b-b-brrr! When did it get so COLD?"
  const O2 = S('e02') - .1;
  cut(S('e00'), t => {
    const c = camKF(t, [[S('e00'), [960, 600, 1.0]], [tPopUp + .6, [960, 620, 1.12]], [O2, [960, 650, 1.42]]], Ease.sine);
    const rise = prog(t, tPopUp, tPopUp + .5, EB);
    const cold = t > S('e01') - .2, sk = cold ? 1 : .5 * prog(t, tPopUp + .6, tPopUp + 1.2);
    const inner = nestSammy(t, { x: NS[0] + shiver(t, sk), y: NS[1] + (1 - rise) * 250, s: 1.55, pose: cold ? 'present' : 'stand', lift: 0, mood: cold ? 'worried' : 'wonder', look: cold ? [.05, -.05] : [.5, -.3], tilt: cold ? -4 : 0, blush: cold ? .6 : 0 });
    let s = nestShot(t, c, inner, { gust: gustE0(t) });
    const nm = pin(t, S('e00') + .2, S('e01') + .8, .5);
    if (nm > 0) s += OP(nm, pill2(960, 104, 560, 88, { dark: true, bg: '#24160f' }) + txt(960, 120, 'A week later...', { size: 48, font: 'IM Fell English', weight: 400, fill: CREAM, stroke: false, italic: true }));
    return s;
  });
  // O2 (e02-e03): the frosty square. Felix pushes in his cart, draped in tinsel: the Sparkle Swing 2.0!
  const O3 = S('e04') - .1;
  const CT = { x: 1260, y: 1010, s: .88 }, tStop = S('e02') + 2.0;
  const frostSq = (t, c, inner) => world(c, [[.35, P('sq_back_fr')], [1, P('sq_mid_fr') + SETS.squareLive(t) + E3.frostLive(t, { x0: -200, x1: 2400, y0: 960, y1: 1080 }) + inner], [1.25, P('sq_front_fr')]]);
  function cartIn(t) {
    const u = prog(t, S('e02'), tStop, Ease.out);
    const x = lerp(-380, CT.x, u), wr = (x - CT.x) / (58 * CT.s) * 57.3;
    const o = { x, y: CT.y, s: CT.s, t, wheelRot: wr };
    let s = cart(Object.assign({}, o, { noSwing: true })) + PROP.cartDressing(o);
    if (t > S('e02') + 1.5 && t < S('e02') + 3.2) s += FX.sparkles(t, x + 70 * CT.s, CT.y - 380, 130, 7, 29, '#fff3c4');
    // Felix pushes from behind, then steps out to present it
    const fx = x - 300, step = prog(t, tStop + .1, tStop + .8, Ease.io);
    const present = t > S('e03') - .2;
    s = A('felix', t, { x: lerp(fx, CT.x - 470, step), y: 1016, s: .92, f: 1, pose: u < 1 ? 'walk' : present ? 'present' : 'idle', mood: 'sly', look: present ? [-.1, -.05] : [.6, 0] }) + s;
    return s;
  }
  cut(O2, t => {
    const c = camKF(t, [[O2, [900, 700, 1.15]], [tStop, [1040, 700, 1.24]], [O3, [1050, 690, 1.3]]], Ease.sine);
    let s = frostSq(t, c, cartIn(t));
    const nw = pop(t, W('e03', 'new') - .15, .45), one = pop(t, W('e03', 'one') - .15, .45);
    if (nw > 0) s += `<g transform="translate(560 180) rotate(-3) scale(${f2(popScale(Math.min(1, nw)))})">${pillText(0, 0, 'New & improved!', { size: 46, bg: GOLD })}</g>`;
    if (one > 0) s += chip(560, 330, 70, coin(0, 0, 34, { glow: .5 }), one) + pillText(560, 440, 'just one coin', { size: 36, font: 'Nunito', pad: 44, op: clamp((one - .4) / .4) });
    return s;
  });
  // O3 (e04-e07): back at the nest. "Ooh! Shiny!" ...a gust... "Ooh. Cold." The coin, the scarf hole, the swing. To us:
  // "Cozy... or shiny?" (then a pause to think it over)
  cut(O3, t => {
    const c = camKF(t, [[O3, [960, 650, 1.42]], [S('e06') - .3, [960, 650, 1.45]], [S('e07'), [960, 660, 1.72]], [S('e08'), [960, 660, 1.74]]], Ease.sine);
    const shiny = between(t, W('e04', 'shiny') - .2, S('e04') + 1.3);
    const cold = t > S('e04') + 1.3;
    let pose = 'stand', mood = 'excited', lk = [.8, .15], lift = 0, sparkle = 0, tilt = 0, hd = 0, item;
    if (shiny) { mood = 'wonder'; sparkle = 1; lk = [1, .2]; tilt = 6; hd = -hop(t, W('e04', 'shiny') - .1, .5, 14); }
    if (cold) { pose = 'present'; mood = 'worried'; lk = [.1, 0]; }
    const e5 = S('e05');
    if (t > e5) { pose = 'hold'; mood = 'think'; lk = [.35, .55]; item = true; }                 // his one coin
    if (t > e5 + .85) { pose = 'hold'; lk = [-.25, .7]; }                                        // his scarf hole
    if (t > e5 + 1.7) { lk = [1, .2]; tilt = 5; }                                                 // the swing, far below
    if (t > S('e06') - .25) { pose = 'hold'; mood = 'wonder'; lk = [0, 0]; tilt = lerp(-6, 6, prog(t, W('e06', 'or') - .2, W('e06', 'shiny'), Ease.io)); }
    if (t > S('e07') + .1) { pose = 'think'; mood = 'think'; lk = [.2, -.35]; tilt = 0; }
    const sk = cold && t < e5 ? 1 : 0;
    const inner = nestSammy(t, { x: NS[0] + shiver(t, sk), y: NS[1] + hd, s: 1.55, pose, mood, look: lk, lift, sparkle, tilt, coin: !!item, coinGlow: item ? .6 : 0, blush: cold ? .5 : 0 });
    let s = nestShot(t, c, inner, { gust: gustE4(t) });
    // the pause: cozy or shiny? (the scarf means COZY, the swing means SHINY, here and in the teaser)
    const pa = B('e07'), fr = clamp((t - pa.start) / (pa.end - pa.start)), pp = pop(t, pa.start - .15, .45);
    if (pp > 0) {
      s += chip(560, 330, 96, scarfIcon(1.3), pp) + pillText(560, 480, 'cozy', { size: 44, op: clamp((pp - .4) / .4) });
      s += chip(1360, 330, 96, swingIcon(t, 1.2), pp) + pillText(1360, 480, 'shiny', { size: 44, op: clamp((pp - .4) / .4) });
      s += pillText(960, 334, 'or', { size: 46, font: 'Fraunces', bg: DEEP, col: CREAM, pad: 50, op: clamp((pp - .3) / .4) });
      s += sayBubble(960, 880, 'Cozy... or shiny?', fr, pp, { sub: 'What would you pick?' });
    }
    return s;
  });

  // ═════════════ NEXT TIME on LITTLE OAK: a teaser for Episode 4, "Needs vs. Wants: Cozy or Shiny?" ═════════════
  const N2 = W('n01', 'one') - .35, N3 = S('n02') - .12, N4 = S('n03') - .68;
  // the ribbon banner: swoops in on e08, then stays at the top through the glimpses
  function ribbon(t) {
    const a = t - S('e08'); if (a < 0) return '';
    const u = Ease.out(clamp(a / 1.0)), set = EB(clamp((a - .55) / .5));
    const x = lerp(-560, 960, u), y = lerp(-80, 78, u) - Math.sin(u * Math.PI) * 40, rot = lerp(-14, 0, u) + (1 - set) * 2;
    const w = 860, h = 96;
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
    const tl = k => { const e = k * w / 2, d = `M${e + k * 60} -30L${e - k * 10} -30L${e - k * 10} 50L${e + k * 60} 50L${e + k * 34} 10Z`; return fl(d, PAL2.ochre) + clipIn(d, fl(`M${e - 80} 12H${e + 80}V60H${e - 80}Z`, PAL2.ochreDk) + fl(`M${e - k * 10} -40H${e + k * 6}V60H${e - k * 10}Z`, dk(PAL2.ochreDk, .2))); };
    s += tl(-1) + tl(1) + fl(rr(-w / 2 + 8, -h / 2 + 10, w, h, 14), SHD2, 'opacity=".24"');
    s += fl(rr(-w / 2, -h / 2, w, h, 14), dk(PAL2.tealDk, .22)) + fl(rr(-w / 2, -h / 2, w, h - 6, 14), PAL2.tealDk) + fl(rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8), PAL2.milk) + `<path d="${rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 9)}" fill="none" stroke="${PAL2.ochre}" stroke-width="2.4"/>`;
    const w1 = textW('NEXT TIME on ', 36, 'Nunito', 900, 3), w2 = textW('LITTLE OAK', 54, 'Fraunces', 900, 2), x0 = -(w1 + w2) / 2;
    s += txt(x0, 13, 'NEXT TIME on', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, anchor: 'start', ls: 3 }) + txt(x0 + w1, 19, 'LITTLE OAK', { size: 54, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, anchor: 'start', ls: 2 });
    s += `<g transform="translate(${-w / 2 + 2} -2) rotate(-20) scale(.18)">${leafEmblem(1)}</g>`;
    return s + `</g>`;
  }
  // filmic frame for the glimpses: letterbox, a soft vignette and a thin gold line
  const filmFrame = () => FX.letterbox(1) + `<rect width="1920" height="1080" fill="url(#stFxVig)" opacity=".7"/><rect x="0" y="110" width="1920" height="860" fill="none" stroke="${PAL2.ochre}" stroke-width="3" opacity=".55"/>`;
  const oakFrost = (t, c, inner) => world(c, [[.4, P('oak_back_fr')], [1, P('oak_tree_fr') + E3.frostLive(t, { x0: -200, x1: 2400, y0: 900, y1: 1100 }) + inner]]);
  trans(S('e08'), 'dip', .8, { col: '#1a0f06' });
  // glimpse 1 (e08 + n01): Sammy's scarf snags, and unravels into a giant red web under the Old Oak
  cut(S('e08'), t => {
    const c = camKF(t, [[S('e08'), [1420, 640, 1.3]], [N2, [1440, 650, 1.42]]], Ease.sine);
    const web = prog(t, S('e08') + .5, N2 - .3, Ease.sine);
    const x = lerp(1900, 1320, prog(t, S('e08') + .3, N2 - .2, Ease.sine)), y = 560 + Math.sin(t * 2.2) * 26;
    let inner = PROP.yarnWeb(1200, 420, 1760, 860, { p: web, t });
    inner += `<path d="M1480 640Q${f1((x + 1480) / 2)} ${f1(y - 120)} ${f1(x + 20)} ${f1(y - 96)}" stroke="${PAL2.verm}" stroke-width="5" fill="none"/>`;
    inner += A('sammy', t, { x, y, s: 1.35, f: -1, pose: 'fly', mood: 'worried', look: [.6, .3], wind: .6 });
    const s = oakFrost(t, c, inner) + filmFrame();
    return s + `<rect width="1920" height="1080" fill="#1a0f06" opacity="${f2(.5 * (1 - prog(t, S('e08') + .3, S('e08') + 1.1)))}"/>` + ribbon(t);
  });
  // glimpse 2 (n01 end): Sammy in a leaf shawl, one coin in his wing: two choices (cozy or shiny)
  cut(N2, t => {
    const c = camKF(t, [[N2, [1250, 760, 1.5]], [N3, [1250, 760, 1.56]]], Ease.sine);
    const o = { x: 1250, y: 960, s: 1.7, f: -1, t, pose: 'hold', coin: true, coinGlow: .6, mood: 'think', look: [.2, -.3], tilt: 4 * Math.sin(t * 1.5) };
    let s = oakFrost(t, c, A('sammy', t, o) + PROP.leafShawl(o)) + filmFrame() + ribbon(t);
    const ch = pop(t, W('n01', 'two') - .1, .45);
    if (ch > 0) s += chip(560, 420, 90, scarfIcon(1.2), ch) + chip(1360, 420, 90, swingIcon(t, 1.1), pop(t, W('n01', 'choices') - .1, .45)) + pillText(960, 424, 'or', { size: 46, font: 'Fraunces', bg: DEEP, col: CREAM, pad: 50, op: clamp((ch - .3) / .4) });
    return s;
  });
  // glimpse 3 (n02): the Great Basket Sort in the Seed Lab. Hazel holds up a scarf: "Need... or want?"
  cut(N3, t => {
    const c = camKF(t, [[N3, [1060, 650, 1.95]], [N4, [1070, 650, 2.02]]], Ease.sine);
    const up = prog(t, N3 + .1, N3 + .5, EB);
    let inner = PROP.needBasket(810, 760, .95, { kind: 'need' }) + PROP.needBasket(1070, 760, .95, { kind: 'want' });
    const hx = 1330, hy = 760, hs = .85, tw = W('n02', 'want');
    const lk = t < tw - .2 ? [-.6, .3] : [-1, .3];
    inner += A('hazel', t, { x: hx, y: hy, s: hs, f: -1, pose: 'point', mood: 'wonder', look: lk, tilt: t < tw ? -6 : 6 });
    inner += `<g transform="translate(${f1(hx - 76 * hs)} ${f1(hy - 126 * hs - up * 10)}) rotate(${f2(6 * Math.sin(t * 2))})">${scarfIcon(.8)}</g>`;
    return world(c, [[.85, P('lab_back')], [1, P('lab_bench') + inner]]) + filmFrame() + ribbon(t);
  });
  // glimpse 4 (n03): Glitz plops onto the Sparkle Swing 2.0... and straight through the seatless frame
  const tThud = S('n03') - .35;
  cut(N4, t => {
    const sh = shake(t, tThud, 5, .3);
    const c = camKF(t, [[N4, [1100, 800, 1.6]], [S('n04'), [1100, 806, 1.66]]], Ease.sine);
    const fall = prog(t, N4, tThud, Ease.in), land = t - tThud;
    let inner = PROP.sparkleSwing2(1100, 1010, 1.0, { t, seat: false });
    const y = lerp(420, 1010, fall);
    const sq = land > 0 && land < .35 ? 1 - .3 * Math.sin(land / .35 * Math.PI) : 1;
    const gl = A('glitz', t, { x: 0, y: 0, s: 1.3, f: -1, look: land > .3 ? [.2, -1] : [0, -.2], lean: land > .3 ? -8 : 0 });
    inner += `<g transform="translate(1100 ${f1(y)}) scale(${f2(2 - sq)} ${f2(sq)}) rotate(${f2(land < 0 ? Math.sin(t * 30) * 10 : 0)})">${gl}</g>`;
    if (land > 0 && land < 1.2) inner += FX.dust(t, tThud, 1100, 1010, 6, 41, '#eef1f2');
    return `<g transform="translate(${f1(sh[0])} ${f1(sh[1])})">${frostSq(t, c, inner)}</g>` + filmFrame() + ribbon(t);
  });
  // n04: the title card
  cut(S('n04'), t => {
    let s = `<g style="filter:blur(6px)">${frostSq(t, [1100, 800, 1.6], PROP.sparkleSwing2(1100, 1010, 1.0, { t, seat: false }))}</g><rect width="1920" height="1080" fill="#231a13" opacity=".3"/>`;
    const p = pop(t, S('n04') - .05, .55);
    let inner = txt(0, -78, 'EPISODE 4', { size: 36, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 6 });
    inner += txt(0, 6, 'Needs vs. Wants:', { size: 78, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 940 });
    inner += txt(0, 96, 'Cozy or Shiny?', { size: 78, font: 'Fraunces', weight: 900, fill: PAL2.vermDk, stroke: false, max: 940 });
    s += FX.parch(960, 580, 1080, 330, inner, p);
    const lg = pop(t, S('n04') + .15, .6);
    if (lg > 0) s += `<g transform="translate(960 380) scale(${f2(popScale(Math.min(1, lg)) * .62)})">${leafEmblem(1)}</g>`;
    return s + FX.sparkles(t, 960, 560, 520, 8, 101, '#fff3c4');
  });

  // ═════════════ GROWN-UPS' MOMENT: Grandpa Moss by his bench beneath the frosty Old Oak ═════════════
  const GP = { x: 700, y: 935, s: .9 }, GARDEN = [1040, 990];
  const tThree = W('e10', 'these');
  const G2 = S('e11') - .2, G3 = S('e12') - .3;
  // the three peek over the back of the bench, one by one, on "These three certainly watch me"
  function peekers(t) {
    let s = '';
    [['sammy', 560, 800, 1.15, 0], ['hazel', 745, 790, .9, .28], ['benny', 900, 840, .72, .56]].forEach(([n, x, y, k, d], i) => {
      const r = prog(t, tThree + d, tThree + d + .45, EB) * (1 - prog(t, W('e11', 'little') - .4 + d * .5, W('e11', 'little') + d * .5, Ease.in));
      if (r <= 0) return;
      const o = { x, y: y + (1 - r) * 220, s: k, f: 1, mood: 'joy', look: [.3, -.1] };
      if (n === 'sammy') Object.assign(o, { pose: 'stand', coin: false });
      if (n === 'hazel') Object.assign(o, { pose: 'hug' });
      if (n === 'benny') Object.assign(o, { pose: 'wave' });
      s += A(n, t, o);
    });
    return s;
  }
  function grandpaSet(t, o = {}) {
    let s = peekers(t);
    s += A('grandpa', t, { x: GP.x, y: GP.y, s: GP.s, smile: true, look: o.look || [.15, -.05], lid: o.lid || 0, headDy: o.headDy || 0 });
    s += PROP.shellGarden(GARDEN[0], GARDEN[1], 1, { frost: 1 });
    return s;
  }
  const gust9 = t => env(t, S('e09'), S('e09') + 1.8, .3, .7);
  function gustLeaves(t, g) {
    if (g <= 0) return '';
    let s = '';
    for (let i = 0; i < 8; i++) { const ph = (t * .8 + i / 8) % 1, x = lerp(-150, 2100, ph), y = 240 + hash(i * 5.3) * 560 + Math.sin(ph * 9 + i) * 50; s += OP(g, GEO.leaf(x, y, 1.2, ph * 720 + i * 40, i % 2 ? PAL2.ochre : PAL2.sage)); }
    return s;
  }
  trans(S('e09'), 'leaf', 1.1, { seed: 37 });
  // G1 (e09-e10): clenched fists or open hands; these three certainly watch me
  cut(S('e09'), t => {
    const c = camKF(t, [[S('e09'), [960, 560, 1.0]], [S('e10'), [900, 640, 1.18]], [G2, [880, 660, 1.26]]], Ease.sine);
    let s = oakFrost(t, c, grandpaSet(t, { look: t > tThree + .2 ? [-.5, -.3] : [.15, -.05] })) + gustLeaves(t, gust9(t));
    s += pillText(330, 92, 'For Grown-Ups', { size: 40, op: pin(t, S('e09') + .3, G2 - .3, .5) });
    const p1 = pop(t, W('e10', 'clenched') - .25, .5), p2 = pop(t, W('e10', 'open') - .2, .5);
    const out = 1 - prog(t, tThree - .4, tThree);
    if (p1 > 0 && out > 0) {
      let inner = chip(-190, -40, 92, G(0, 64, .3, PROP.bennyFist(0, 0, 1, { open: 0, t, arm: false })), p1) + OP(p1, txt(-190, 112, 'clenched fists', { size: 38, font: 'Nunito', weight: 900, fill: INK, stroke: false }));
      if (p2 > 0) inner += arrow(-80, -40, 74, -40, PAL2.ochreDk, 8, clamp(p2 * 2)) + chip(190, -40, 92, G(0, 64, .3, PROP.bennyFist(0, 0, 1, { open: 1, t, arm: false })), p2) + OP(p2, txt(190, 112, 'open hands', { size: 38, font: 'Nunito', weight: 900, fill: INK, stroke: false }));
      s += OP(out, FX.parch(1400, 400, 720, 380, inner, p1));
    }
    return s;
  });
  // little icons: share, a friend (two acorns and a heart), the church family (a chapel with a heart window)
  const shareIcon = fl('M-20 14C-18 -4 -4 -10 6 -10V-20L22 -4L6 12V2C-4 2 -14 6 -20 14Z', PAL2.teal) + fl('M22 -4L6 12V2C-4 2 -14 6 -20 14C-16 4 -6 -2 6 -2V-4Z', dk(PAL2.teal, .2));
  const friendIcon = () => G(-24, 14, .62, acorn(0, 0, 1)) + G(24, 14, .62, acorn(0, 0, 1)) + heart(0, -34, 1.3, PAL2.verm);
  const chapelIcon = () => fl('M-34 36V-6L0 -30L34 -6V36Z', PAL2.milk) + fl('M8 -24L34 -6V36H8Z', PAL2.paper3) + fl('M-44 -2L0 -36L44 -2L38 4L0 -26L-38 4Z', PAL2.coral) + fl('M0 -36L44 -2L38 4L0 -26Z', PAL2.coralDk) + fl('M-6 -36V-58H6V-36Z', PAL2.milk) + fl('M-2 -70V-50H2V-70ZM-8 -64H8V-60H-8Z', PAL2.ochreDk) + fl(rr(-10, 12, 20, 24, 9), PAL2.woodDk) + heart(0, -8, .7, PAL2.verm);
  // G2 (e11): pass it along to a friend or your church family; that's how seeds get scattered. Little by little...
  cut(G2, t => {
    const c = camKF(t, [[G2, [880, 660, 1.26]], [W('e11', 'little') - .5, [920, 700, 1.38]], [G3, [940, 720, 1.44]]], Ease.sine);
    let s = oakFrost(t, c, grandpaSet(t, { look: [.1, -.05], lid: t > W('e11', 'little') ? .3 : 0 }));
    const fade = 1 - prog(t, W('e11', 'little') - .5, W('e11', 'little'));
    if (fade > 0) {
      const sh = pop(t, W('e11', 'pass') - .2, .5);
      if (sh > 0) s += OP(fade, `<g transform="translate(1340 190) scale(${f2(popScale(Math.min(1, sh)))})">${pill2(0, 0, 640, 116)}${G(-250, 0, 1.3, shareIcon)}${txt(30, 14, 'Share Little Oak', { size: 46, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false, max: 460 })}</g>`);
      [['friend', 'a friend', friendIcon()], ['church', 'your church family', chapelIcon()]].forEach(([w, lab, ic], i) => {
        const q = pop(t, W('e11', w) - .15, .45); if (q <= 0) return;
        const x = 1180 + i * 330, y = 400;
        s += OP(fade, chip(x, y, 80, G(0, 0, 1.2, ic), q) + pillText(x, y + 124, lab, { size: 34, font: 'Nunito', pad: 44, op: clamp((q - .4) / .4) }));
      });
      // seeds scatter from the pills, in little arcs, down over the meadow
      const sc = prog(t, W('e11', 'scattered') - .2, W('e11', 'scattered') + 1.3);
      if (sc > 0 && sc < 1) for (let i = 0; i < 12; i++) { const a = (i / 12 - .5) * 2.4, u = Ease.out(sc), x = 1340 + Math.sin(a) * 560 * u, y = 460 + u * 380 * (.6 + .4 * hash(i * 3.1)) - Math.sin(u * Math.PI) * 120; s += OP(1 - sc * .6, ell(x, y, 7, 9, PAL2.ochre) + lune(x, y, 7, 9, 320, 120, PAL2.ochreDk)); }
    }
    const ll = pop(t, W('e11', 'little') - .2, .7);
    if (ll > 0) s += pillText(900, 950, 'Little by little, faithful and true...', { size: 56, font: 'Caveat', weight: 700, bg: DEEP, col: CREAM, op: ll });
    return s;
  });
  // G3 (e12, all off-screen): "...that's how a mustard seed grows!" A sprout pushes up through the frost in the shell garden
  cut(G3, t => {
    const c = camKF(t, [[G3, [985, 860, 1.72]], [S('z00'), [990, 866, 1.8]]], Ease.sine);
    const gr = prog(t, S('e12') - .1, S('e12') + 1.4, Ease.out);
    let s = oakFrost(t, c, grandpaSet(t, { look: [.6, .5] }) + (gr > 0 ? `<g transform="translate(${GARDEN[0]} ${GARDEN[1] - 20}) scale(${f2(lerp(.2, .9, gr))})">${sprout2(1)}</g>` : '') + (gr > .4 ? FX.sparkles(t, GARDEN[0], GARDEN[1] - 60, 70, 5, 61, '#fff3c4') : ''));
    s += pillText(960, 150, '...that’s how a mustard seed grows!', { size: 60, font: 'Caveat', weight: 700, bg: DEEP, col: GOLD, op: pop(t, S('e12') - .05, .5) });
    return s;
  });

  // ═════════════ END: Benny's workshop at dusk. The polishing cloth lies forgotten; a mouse sleeps under it. The end card ═════════════
  const Z0 = S('z00');
  trans(Z0, 'fade', 1.2);
  cut(Z0, t => {
    const lt = t - Z0;
    const c = camKF(lt, [[0, [330, 840, 2.2]], [1.2, [330, 840, 2.2]], [4.8, [960, 540, 1.0]]], Ease.io);
    let s = world(c, [[1, P('e3_ws_dusk') + E3.workshopLive(t, { dusk: 1 }) + PROP.goldCloth(300, 912, 1.15, { t, blanket: true, mouse: true })]]);
    const lg = pop(t, Z0 + 5.0, .9);
    if (lg > 0) {
      s += `<rect width="1920" height="1080" fill="#231a13" opacity="${f2(Math.min(1, lg) * .3)}"/>`;
      s += `<g transform="translate(960 400) scale(${f2(popScale(Math.min(1, lg)))})">${leafEmblem(1)}`;
      const w1 = textW('LITTLE', 132), w2 = textW('OAK', 132), gap = 46, x0 = -(w1 + gap + w2) / 2;
      s += print2(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 }) + print2(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 7 });
      s += `</g>`;
      const n = pop(t, Z0 + 6.1, .6);
      if (n > 0) s += OP(n, `<defs><radialGradient id="eEndBand"><stop offset=".3" stop-color="#1e140e" stop-opacity=".55"/><stop offset="1" stop-color="#1e140e" stop-opacity="0"/></radialGradient></defs><ellipse cx="960" cy="880" rx="820" ry="120" fill="url(#eEndBand)"/>` + print2(960, 860, 'Next: Episode 4 · Needs vs. Wants: Cozy or Shiny?', { size: 42, font: 'Nunito', weight: 900, fill: PAL2.milk, under: '#1e120c', underOp: .8, off: 3, max: 1300 }) + print2(960, 930, 'Little by little, faithful and true.', { size: 44, font: 'Caveat', weight: 700, fill: PAL2.honeyLit, under: '#1e120c', underOp: .8, off: 3 }));
    }
    const out = prog(t, En('z00') - 1.2, En('z00'), Ease.sine);
    if (out > 0) s += `<rect width="1920" height="1080" fill="#15110e" opacity="${f2(out)}"/>`;
    return s;
  });
})();
