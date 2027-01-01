// EP005 shot list, part D: ACT TWO: The Willow (b00–b34) and THE OWL'S DEEP DIVE (o00–o14).
// The Old Oak: Hazel ranks her plan on a three-rung ladder (seeds, gift, costume) and Grandpa names the trade-off.
// The Trading Post: no seeds till the Fair; Felix in the doorway with every worry and a Fort-in-a-Box; the magpies
// at the window. The lane home at golden hour (every rustle makes her jump) and her honest whispered prayer. Dusk at
// the willow: seven hops from the flat stone, the coins buried, the pinecone set on top... and the wind takes it into
// Willow Creek. The next morning: "Somewhere very, very safe." Then Professor Hoot's Deep Dive: Robbins' definition
// (ends and scarce means), Sowell's first lesson, scarcity is not poverty, the Oaks' page, the Sprouts' squirrel
// secret, and a gray squirrel in the library window who also forgets where things are.
// Art style 2 only (shots_a.js shows the fallback card in style 1).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e5) return;

  const E5 = SETS.e5, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit;
  const SH = '#3a2117', BROWN = '#5a3420', INK = PAL.ink, CHALK = '#f1ece0';

  // ───────── small helpers ─────────
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ellD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const Gt = (x, y, s, rot, inner, ex = '') => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${(Math.round(s * 1000) / 1000)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const ln = (d, col, w, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex ? ' ' + ex : ''}/>`;
  // a line drawn on over p 0..1
  const drawOn = (d, col, w, p) => p <= 0 ? '' : `<path d="${d}" pathLength="100" stroke-dasharray="100 300" stroke-dashoffset="${f1(100 * (1 - clamp(p)))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // inner revealed left to right across the box (x0,y0,w,h)
  function wipe(x0, y0, w, h, p, inner) {
    if (p <= 0) return ''; if (p >= 1) return inner;
    const id = uid('dW');
    return `<clipPath id="${id}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w * p)}" height="${f1(h)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  }
  const clipTo = (d, inner) => { const id = uid('dC'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const T = (x, y, s, size, o = {}) => txt(x, y, s, { size, font: o.font || 'Nunito', weight: o.weight || 900, fill: o.fill || INK, stroke: false, max: o.max, anchor: o.anchor, italic: o.italic, ls: o.ls });
  const card = (x, y, w, h, inner, p, o = {}) => FX.parch(x, y, w, h, inner, p, { _raw: true, rot: o.rot || 0, _frame: o.frame ? { col: o.frame } : {} });
  // in (popping) at a, out (shrinking) over [b, b+.3]
  const inOut = (t, a, b, d = .45) => Math.min(pop(t, a, d), 1 - lin(t, b, b + .3));
  // a squash-and-stretch hop around t0 (anticipation .1 s, a .42 s hop and landing)
  function hopK(t, t0, h = 22) {
    const a = t - t0;
    if (a < -.1 || a > .42) return { sx: 1, sy: 1, dy: 0 };
    if (a < 0) { const k = Ease.sine((a + .1) / .1); return { sx: 1 + .08 * k, sy: 1 - .1 * k, dy: 0 }; }
    const u = a / .42, up = Math.sin(Math.PI * Math.min(1, u / .75)), land = u > .75 ? Math.sin(Math.PI * (u - .75) / .25) : 0;
    return { sx: 1 - .05 * up + .07 * land, sy: 1 + .1 * up - .08 * land, dy: -h * up };
  }
  // a short pulse 0→1→0 centred on t0
  const pulse = (t, t0, w = .3) => Math.max(0, 1 - Math.abs(t - t0) / w);
  // a printed paper pill (teal band, cream face, ochre rule), text fitted to o.max; o.icon drawn at its left
  function pill(x, y, text, size, o = {}) {
    const fam = o.font || 'Nunito', wt = o.weight || 900;
    const sz = o.max ? fitSize(text, o.max, size, fam, wt, 0, o.italic) : size;
    const iw = o.icon ? sz * 1.3 : 0;
    const w = textW(text, sz, fam, wt, 0, o.italic) + 64 + iw, h = sz * 1.55, r = h / 2, Tb = Math.max(5, Math.min(8, h * .085)), F = o.frame || PAL.tealDk;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(o.k === undefined ? 1 : popScale(o.k))})">`;
    g += fl(rr(-w / 2 + 6, -h / 2 + 8, w, h, r), SH, 'opacity=".22"');
    g += fl(rr(-w / 2, -h / 2, w, h, r), dk(F, .24)) + fl(rr(-w / 2, -h / 2, w, h - Tb * .9, r), F);
    g += fl(rr(-w / 2 + Tb, -h / 2 + Tb, w - 2 * Tb, h - 2 * Tb, r - Tb), o.face || PAL.milk) + `<path d="${rr(-w / 2 + Tb - 1, -h / 2 + Tb - 1, w - 2 * Tb + 2, h - 2 * Tb + 2, r - Tb + 1)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    if (o.icon) g += Gt(-w / 2 + 32 + iw * .4, 0, sz / 60, 0, o.icon);
    return g + txt(iw / 2, sz * .34, text, { size: sz, font: fam, weight: wt, fill: o.fill || BROWN, stroke: false, italic: o.italic }) + `</g>`;
  }
  // chalk writing, wiped on left to right (Patrick Hand, chalk white)
  function chalk(x, y, s, size, p, o = {}) {
    if (p <= 0) return '';
    const fam = 'Patrick Hand', sz = o.max ? fitSize(s, o.max, size, fam, 400) : size, w = textW(s, sz, fam, 400);
    const x0 = o.anchor === 'start' ? x : o.anchor === 'end' ? x - w : x - w / 2;
    return wipe(x0 - 8, y - sz * 1.05, w + 16, sz * 1.45, p, txt(x, y, s, { size: sz, font: fam, weight: 400, fill: o.fill || CHALK, stroke: false, anchor: o.anchor }));
  }
  // the chalk stick and a puff of dust at the writing head (x,y)
  const chalkHead = (x, y, t, on) => on ? Gt(x + 6, y - 10, 1, -35, fl('M-5 -26H5V4H-5Z', PAL.milk) + fl('M1 -26H5V4H1Z', PAL.paper2)) + circ(x - 4 + Math.sin(t * 40) * 3, y + 4, 5, CHALK, 'opacity=".5"') + circ(x - 12, y + 10 + Math.sin(t * 31) * 2, 3, CHALK, 'opacity=".35"') : '';
  // a lower-left source card (an open book on a teal band; the title line 34 px, the detail line 28 px)
  function sourceCard(t, a, b, l1, l2) {
    const p = inOut(t, a, b, .5); if (p <= 0) return '';
    const w1 = textW(l1, 34, 'Nunito', 900), w2 = textW(l2, 28, 'Nunito', 800, 0, true), w = Math.max(w1, w2) + 200, h = 132;
    const slide = (1 - Ease.out(clamp(p))) * -(w + 60);
    let s = `<g transform="translate(${f1(slide)} 0)">`;
    s += fl(rr(48, 858, w, h, 14), SH, 'opacity=".22"') + fl(rr(40, 850, w, h, 14), PAL.tealDk) + fl(rr(40, 850 + h - 10, w, 10, 5), dk(PAL.tealDk, .2));
    s += fl(rr(160, 860, w - 132, h - 20, 8), PAL.milk) + `<path d="${rr(158.5, 858.5, w - 129, h - 17, 9)}" fill="none" stroke="${PAL.ochre}" stroke-width="3"/>`;
    // an open book on the band
    s += Gt(100, 914, 1.3, 0, fl('M-28 -18Q-14 -24 0 -18V20Q-14 14 -28 20Z', PAL.milk) + fl('M28 -18Q14 -24 0 -18V20Q14 14 28 20Z', PAL.paper2) + `<path d="M-22 -9H-7M-22 -1H-7M-22 7H-9M7 -9H22M7 -1H22M7 7H19" stroke="${PAL.woodLit}" stroke-width="2.6"/>`);
    s += T(186, 906, l1, 34, { anchor: 'start', fill: INK }) + T(186, 950, l2, 28, { anchor: 'start', fill: BROWN, weight: 800, italic: true });
    return s + `</g>`;
  }
  // a book cover (the thinkers appear only as their books): title lines, author, year
  function bookCover(x, y, s, rot, o) {
    const w = 400, h = 540, col = o.col || PAL.slateDk, band = o.band || PAL.ochre;
    let g = fl(rr(-w / 2 + 14, -h / 2 + 16, w, h, 10), SH, 'opacity=".25"');
    g += fl(rr(-w / 2 - 10, -h / 2 + 6, w, h, 8), PAL.paper2) + fl(rr(-w / 2, -h / 2, w, h, 8), col) + fl(rr(-w / 2, -h / 2, 30, h, 6), dk(col, .2));
    g += fl(`M${-w / 2 + 46} ${-h / 2 + 30}H${w / 2 - 20}V${-h / 2 + 38}H${-w / 2 + 46}ZM${-w / 2 + 46} ${h / 2 - 38}H${w / 2 - 20}V${h / 2 - 30}H${-w / 2 + 46}Z`, band);
    const lines = o.title, n = lines.length, lh = o.size * 1.18, y0 = -h / 2 + 100;
    lines.forEach((l, i) => g += txt(15, y0 + i * lh, l, { size: o.size, font: 'Fraunces', weight: 800, fill: PAL.milk, stroke: false, max: w - 90 }));
    const yA = Math.max(y0 + n * lh + 40, h / 2 - 140);
    g += fl(`M-40 ${yA - 34}H70`, 'none') + `<path d="M-30 ${f1(yA - 40)}H60" stroke="${band}" stroke-width="3"/>`;
    g += txt(15, yA + 10, o.author, { size: 30, font: 'Nunito', weight: 900, fill: lit(band, .25), stroke: false, max: w - 90, ls: 2 });
    g += txt(15, yA + 70, o.year, { size: 40, font: 'Fraunces', weight: 800, fill: PAL.milk, stroke: false });
    return Gt(x, y, s, rot, g);
  }
  // words coloured as they are spoken: words = [[text, time, key?], ...] laid on lines (each a list of word indices)
  function spokenLines(t, x, y, words, lines, size, lh, o = {}) {
    let s = '';
    lines.forEach((idx, li) => {
      let spans = '';
      idx.forEach((wi, k) => { const [w, tw, key] = words[wi]; const on = t >= tw; const col = on ? (key ? PAL.vermDk : INK) : '#8b6f5e'; spans += `<tspan fill="${col}">${esc(w)}${k < idx.length - 1 ? ' ' : ''}</tspan>`; });
      s += `<text x="${f1(x)}" y="${f1(y + li * lh)}" text-anchor="${o.anchor || 'start'}" font-family="${o.font || 'Nunito'}" font-weight="${o.weight || 800}" font-size="${size}">${spans}</text>`;
    });
    return s;
  }
  // a soft imagination cloud (milk scallops) at (x,y) with bubbles trailing to (tx,ty); p pops it
  function dreamCloud(x, y, w, h, p, inner, tx, ty) {
    if (p <= 0) return '';
    const k = popScale(p);
    let d = '';
    const n = 11;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, cx = Math.cos(a) * w * .44, cy = Math.sin(a) * h * .4, r = h * .3 + (i % 3) * h * .04; d += ellD(cx, cy, r, r); }
    d += ellD(0, 0, w * .46, h * .44);
    let s = `<g transform="translate(9 11)" opacity=".16">${fl(d, SH)}</g>` + fl(d, PAL.milk) + clipTo(d, fl(rr(-w, h * .18, 2 * w, h, 0), PAL.paper));
    const dx = tx - x, dy = ty - y;
    s += circ(dx * .72, dy * .72, 16, PAL.milk) + circ(dx * .88, dy * .88, 9, PAL.milk);
    return Gt(x, y, k, 0, s + inner);
  }

  // ═════════════════════ THE OLD OAK, MORNING (b00–b07) ═════════════════════
  const K1 = {
    breath: sfxAt('e5_breath', S('b00'), S('b00') + .1), scrib: sfxAt('e5_scribble', S('b00'), S('b00') + 1.5),
    okay: W('b01', 'okay'), rank: W('b01', 'ranking'), pop1: sfxAt('pop', S('b01'), S('b01') + 2.1), wild: W('b01', 'wild'), seeds: W('b01', 'seeds'),
    grow: W('b01', 'grow'), bloom: W('b01', 'bloom'), happy: W('b01', 'happy'),
    gpa: W('b02', 'grandpa'), gift: W('b02', 'gift'), ring: W('b02', 'ring'), oak: W('b02', 'oak'),
    like: W('b03', 'like'),
    pop2: sfxAt('pop', S('b04'), S('b04') + .1), gift2: W('b04', 'gift'), solved: W('b04', 'solved'), pop3: sfxAt('pop', S('b04') + 1, S('b04') + 2.5),
    costume: W('b04', 'costume'), cross: sfxAt('e5_crossout', S('b04'), S('b04') + 4.3), ill: W('b04', "i'll"), squirrel: W('b04', 'squirrel'),
    bold: S('b05'), very: S('b06'),
    wise: W('b07', 'wise'), gave: W('b07', 'gave'), better: W('b07', 'better'), steward: W('b07', 'steward'),
  };
  K1.c2 = K1.rank + .75; K1.c3 = W('b01', "they'll") - .1; K1.c4 = S('b02') - .15; K1.c5 = S('b03') - .1;
  K1.c6 = S('b04') - .12; K1.c7 = K1.cross + .5; K1.c8 = S('b07') - .2;
  // the ink on Hazel's page (shared by the close-ups and the small board in her paws)
  const ink = t => ({
    rails: lin(t, K1.scrib, K1.scrib + 1.0), rungs: lin(t, K1.scrib + .95, K1.scrib + 1.75),
    n1: lin(t, K1.pop1 - .05, K1.pop1 + .3), w1: lin(t, K1.wild - .1, K1.seeds + .35), fl1: lin(t, K1.seeds + .3, K1.seeds + .8),
    n2: lin(t, K1.pop2 - .05, K1.pop2 + .3), w2: lin(t, K1.gift2 - .12, K1.gift2 + .4), ck: lin(t, K1.solved, K1.solved + .35),
    n3: lin(t, K1.pop3 - .05, K1.pop3 + .3), w3: lin(t, K1.costume - .12, K1.costume + .6), x3: lin(t, K1.cross, K1.cross + .4),
  });
  const ROWS = [['1', 'SEEDS', -60], ['2', 'GIFT', 20], ['3', 'COSTUME', 100]];
  // the Act Two ladder in PROP.planBoard's page coordinates (300 x 380 board); big: real lettering, else scribbles
  function ladderInk(t, big) {
    const k = ink(t); let s = '';
    s += drawOn('M-100 -130V150', PAL.tealDk, 7, k.rails * 2) + drawOn('M-40 -130V150', PAL.tealDk, 7, k.rails * 2 - 1);
    ROWS.forEach(([n, w, y], i) => {
      s += drawOn(`M-100 ${y}H-40`, PAL.tealDk, 7, k.rungs * 3 - i);
      const pn = [k.n1, k.n2, k.n3][i], pw = [k.w1, k.w2, k.w3][i];
      if (big) {
        s += wipe(-86, y - 40, 34, 36, pn, T(-70, y - 10, n, 30, { fill: PAL.vermDk, weight: 1000 }));
        s += wipe(-24, y - 20, 160, 40, pw, T(-20, y + 10, w, 30, { fill: PAL.inkSoft, anchor: 'start', max: 140 }));
      } else {
        s += drawOn(`M-78 ${y - 30}l8 -6v26`, PAL.vermDk, 7, pn);
        s += drawOn(`M-20 ${y}q12 -10 24 0t24 0t24 0${i === 2 ? 't24 0t24 0' : ''}`, PAL.inkSoft, 8, pw);
      }
    });
    if (k.fl1 > .02) s += GEO.flower(112, -58, 12 * popScale(k.fl1), PAL.coralLit, { center: PAL.ochre });
    s += drawOn('M92 14l10 10l20 -24', PAL.tealDk, 6, k.ck) + drawOn('M-24 102L126 92', PAL.verm, 6, k.x3);
    return s;
  }
  // where the pencil point is on the page (board coords) and whether it is writing
  function tipAt(t) {
    const tw = w => textW(w, 30, 'Nunito', 900);
    const strokes = [
      [K1.pop1 - .05, K1.pop1 + .3, -76, -92, -66, -70], [K1.wild - .1, K1.seeds + .35, -20, -58, -20 + tw('SEEDS'), -58], [K1.seeds + .3, K1.seeds + .8, 100, -60, 122, -56],
      [K1.pop2 - .05, K1.pop2 + .3, -76, -12, -64, 10], [K1.gift2 - .12, K1.gift2 + .4, -20, 22, -20 + tw('GIFT'), 22], [K1.solved, K1.solved + .35, 92, 14, 122, -10],
      [K1.pop3 - .05, K1.pop3 + .3, -76, 68, -64, 90], [K1.costume - .12, K1.costume + .6, -20, 102, -20 + Math.min(140, tw('COSTUME')), 102], [K1.cross, K1.cross + .4, -24, 102, 126, 92],
    ];
    let prev = [60, 160], next = null;
    for (const [a, b, x0, y0, x1, y1] of strokes) {
      if (t >= a && t <= b) { const u = (t - a) / (b - a); return [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * 40) * 3, 1]; }
      if (t > b) prev = [x1, y1]; else if (!next) next = [a, x0, y0];
    }
    if (next && next[0] - t < .35) { const u = 1 - (next[0] - t) / .35; return [lerp(prev[0], next[1], Ease.sine(u)), lerp(prev[1], next[2], Ease.sine(u)) - Math.sin(u * Math.PI) * 26, 0]; }
    return [prev[0] + 10, prev[1] - 18, 0];
  }
  // a big pencil, point at (0,0), body up and to the right
  const bigPencil = (x, y, a) => Gt(x, y, 1, a, fl('M0 0L26 -8L26 8Z', PAL.woodLit) + fl('M0 0L9 -3L9 3Z', PAL.inkSoft) + fl('M26 -8H170V8H26Z', PAL.ochre) + fl('M26 1H170V8H26Z', PAL.ochreDk) + fl('M170 -8H184V8H170Z', PAL.greyL) + fl('M184 -8H198Q204 0 198 8H184Z', PAL.rose));
  const HZF = { fur: '#c96c3f', furDk: '#a65534', furLit: '#db8857', arm: '#b95f37', armDk: '#94472b' };
  const bigPawV = (x, y, r, rot = 0) => Gt(x, y, 1, rot, circ(0, 0, r, HZF.fur) + STYLE.lune(0, 0, r, r, 330, 140, HZF.furDk) + STYLE.lune(0, 0, r * .9, r * .9, 170, 260, HZF.furLit) + ln(`M${f1(-r * .3)} ${f1(r * .75)}l2 -8M${f1(r * .25)} ${f1(r * .8)}l0 -8`, '#8a442a', 2.4));
  // a furry forearm from (x0,y0) (off frame) to the wrist (x1,y1): a tapered plane with a shaded underside
  function forearm(x0, y0, x1, y1, w0, w1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const P = (x, y, k) => `${f1(x + nx * k)} ${f1(y + ny * k)}`;
    // a soft highlight down the lit side, so the arm reads as rounded fur rather than a flat plank
    return fl(`M${P(x0, y0, w0)}L${P(x1, y1, w1)}L${P(x1, y1, -w1)}L${P(x0, y0, -w0)}Z`, HZF.arm) + fl(`M${P(x0, y0, w0)}L${P(x1, y1, w1)}L${P(x1, y1, w1 * .35)}L${P(x0, y0, w0 * .35)}Z`, HZF.armDk)
      + fl(`M${P(x0, y0, -w0 * .5)}L${P(x1, y1, -w1 * .5)}L${P(x1, y1, -w1 * .75)}L${P(x0, y0, -w0 * .75)}Z`, lit(HZF.arm, .22), 'opacity=".7"') + circ(x1, y1, w1, HZF.arm);
  }
  // a paw gripping the board's edge (fingers curled over the front)
  const gripPaw = (x, y, r, sd) => bigPawV(x - sd * 8, y, r, 0) + [-1, 0, 1].map(i => circ(x + sd * 10, y + i * r * .6, r * .36, HZF.fur) + STYLE.lune(x + sd * 10, y + i * r * .6, r * .36, r * .36, 330, 140, HZF.furDk)).join('');
  // the close-up of her page: the board big in frame, her paws, the pencil writing
  function boardInsert(t, rot, sc) {
    const bob = Math.sin(t * 1.3) * 4, [px, py, on] = tipAt(t);
    const bg = world([880, 700, 2.4], [[.4, P('oak_back')], [1, P('oak_tree')]]) + `<rect width="1920" height="1080" fill="${PAL.milk}" opacity=".3"/>`;
    let b = forearm(-420, 470, -168, 86, 40, 28) + PROP.planBoard({ ladder: 1e-3 }) + ladderInk(t, true) + gripPaw(-150, 80, 30, 1);
    const jx = on ? Math.sin(t * 38) * 2 : 0, pxx = px + jx, pyy = py - (on ? 0 : 6), a = -58 + (on ? Math.sin(t * 23) * 3 : 0);
    const hx = pxx + Math.cos(a * Math.PI / 180) * 62, hy = pyy + Math.sin(a * Math.PI / 180) * 62;
    b += bigPencil(pxx, pyy, a) + forearm(hx + 330, hy + 380, hx + 14, hy + 16, 40, 26) + bigPawV(hx + 6, hy + 8, 27, -30);
    return bg + Gt(960, 560 + bob, sc, rot, b);
  }
  const OAK = { gpa: [400, 930], hz: [880, 828], sam: [1040, 826], ben: [1270, 940] };
  const oakWorld = (c, t, mid) => world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: .5 }) + mid]]);
  // Hazel on the root bench with her clipboard: the rig (blank page) plus the ladder ink laid over its page
  function hazelBoard(t, o) {
    const s = o.s || 1, f = o.f || 1, br = Math.sin(t * 2.4) * 1.5;
    return A('hazel', t, Object.assign({}, o, { board: { blank: true } })) +
      `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2(f * s * (o.sx || 1))} ${f2(s * (o.sy || 1))}) translate(0 ${f2(br)}) translate(30 -82) rotate(-8) scale(.62) translate(0 3) scale(.27)">${ladderInk(t, false)}</g>`;
  }
  const gpaA = (t, o = {}) => A('grandpa', t, Object.assign({ x: OAK.gpa[0], y: OAK.gpa[1], s: .62, look: [.6, -.15], smile: .5 }, o));
  const samA = (t, o = {}) => A('sammy', t, Object.assign({ x: OAK.sam[0], y: OAK.sam[1], f: -1 }, o));
  const benA = (t, o = {}) => A('benny', t, Object.assign({ x: OAK.ben[0], y: OAK.ben[1], s: .9, f: -1 }, o));

  trans(S('b00'), 'leaf', 1.2, { seed: 5 });
  // 1. Wide: the Old Oak in the morning; Hazel on the root bench takes a deep breath and starts her ladder
  cut(S('b00'), t => {
    const c = kf(t, [[S('b00'), [960, 560, 1]], [K1.c2, [900, 650, 1.14], Ease.sine]]);
    const inh = env(t, K1.breath, K1.breath + 1.35, .65, .6);
    const pose = t >= K1.scrib && t < K1.scrib + 1.8 ? 'write' : 'board';
    const nod = 5 * env(t, K1.rank, K1.rank + .4, .15, .25);
    const hz = hazelBoard(t, { x: OAK.hz[0], y: OAK.hz[1], s: .95, f: -1, pose, mood: 'tired', tired: .45, smudge: true, lids: .3 + .5 * inh, sx: 1 - .02 * inh, sy: 1 + .035 * inh, headDy: -3 * inh + nod, look: t < K1.okay ? [.3, .5] : [0, -.1] });
    const mid = gpaA(t, { look: [.55, -.1], smile: .45 }) + hz + samA(t, { look: [.5, .1] }) + benA(t, { look: [.4, 0] });
    return oakWorld(c, t, mid) + `<g transform="translate(0 -170)">${FX.segCard('Act Two', 'The Willow', lin(t, S('b00') + .2, S('b00') + 3.9))}</g>`;
  });
  // 2. Insert: the ladder; "Number one: the wildflower seeds"
  cut(K1.c2, t => boardInsert(t, -3 + Math.sin(t * .7) * .6, 1.85));
  // 3. Hazel, dreamy: they'll grow, and bloom, and make everybody happy
  cut(K1.c3, t => {
    const c = kf(t, [[K1.c3, [830, 660, 2.0]], [K1.c4, [815, 650, 2.15], Ease.sine]]);
    const hz = hazelBoard(t, { x: OAK.hz[0], y: OAK.hz[1], s: .95, f: -1, pose: 'board', mood: t > K1.grow - .2 ? 'happy' : 'tired', tired: .35, smudge: true, look: [.35, -.55], tilt: 4 * env(t, K1.bloom, K1.c4, .4, .3) });
    const mid = gpaA(t) + hz + samA(t, { look: [.5, -.2] });
    // the daydream: three wildflowers rise and open, then little hearts float up
    const gw = [0, 1, 2].map(i => prog(t, K1.grow + i * .12, K1.grow + .6 + i * .12, Ease.out));
    const bl = [0, 1, 2].map(i => pop(t, K1.bloom + i * .14, .45));
    let dream = fl(rr(-230, 60, 460, 60, 30), PAL.sageLit) + fl(rr(-230, 84, 460, 36, 18), PAL.sage);
    const FC = [PAL.coralLit, PAL.honeyLit, PAL.roseLit];
    [-130, 0, 130].forEach((x, i) => {
      const h = 130 * gw[i] * (i === 1 ? 1.15 : 1), sw = Math.sin(t * 1.6 + i) * 4 * gw[i];
      if (gw[i] > 0) dream += ln(`M${x} 80Q${x + sw} ${80 - h * .5} ${x + sw * 1.5} ${80 - h}`, PAL.moss, 7) + GEO.leaf(x + sw * .6 + 10, 80 - h * .45, .5 * gw[i], 30, PAL.sage);
      if (bl[i] > 0) dream += GEO.flower(x + sw * 1.5, 80 - h, 30 * popScale(bl[i]), FC[i], { center: PAL.ochre });
    });
    for (let i = 0; i < 5; i++) { const a = t - K1.happy - i * .12; if (a > 0 && a < 1.6) { const u = a / 1.6; dream += Gt(-170 + i * 85 + Math.sin(u * 9 + i) * 10, -40 - u * 110, .9 + .3 * Math.sin(u * Math.PI), 0, fl('M0 8C-14 -2 -12 -14 -4 -14C0 -14 0 -10 0 -8C0 -10 0 -14 4 -14C12 -14 14 -2 0 8Z', PAL.coral), `opacity="${f2(Math.sin(u * Math.PI))}"`); } }
    return oakWorld(c, t, mid) + dreamCloud(560, 300, 620, 380, pop(t, K1.c3 + .15, .5), dream, 900, 520);
  });
  // the imagined ring of wildflowers round the Oak (world coords, around the trunk's foot)
  function flowerRing(t) {
    let s = ''; const n = 24, cx = 990, cy = 918, rx = 640, ry = 60;
    const FC = [PAL.coralLit, PAL.honeyLit, PAL.roseLit, PAL.milk, PAL.plumLit || PAL.roseLit];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1 - i / (n - 1)), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry * .4 + (i % 2) * 14;
      const p = pop(t, K1.ring + .1 + i * .07, .4); if (p <= 0) continue;
      const k = popScale(p), h = 46 + (i % 3) * 12, sw = Math.sin(t * 1.8 + i) * 3;
      s += ln(`M${f1(x)} ${f1(y)}q${f1(sw)} ${f1(-h * .5 * k)} ${f1(sw * 1.4)} ${f1(-h * k)}`, PAL.moss, 5) + GEO.flower(x + sw * 1.4, y - h * k, 15 * k, FC[i % FC.length], { center: PAL.ochre });
    }
    const gl = env(t, K1.ring, K1.ring + 99, .6);
    return `<g opacity="${f2(.95 * gl)}">${s}</g><g opacity="${f2(gl * .8)}">${FX.sparkles(t, 990, 860, 520, 7, 17, PAL.honeyLit)}</g>`;
  }
  // 4. Hazel to Grandpa: "they can be your gift!"; the camera eases back to see the ring she imagines
  cut(K1.c4, t => {
    const c = kf(t, [[K1.c4, [640, 720, 1.7]], [K1.ring - .2, [645, 718, 1.75]], [K1.oak + .2, [960, 580, 1.02], Ease.sine]]);
    const gl = lookMap(t, { grandpa: 593, hazel: 866 }, { grandpa: 1, hazel: -1 });
    const hz = hazelBoard(t, { x: OAK.hz[0], y: OAK.hz[1], s: .95, f: -1, pose: 'board', mood: t > K1.gift - .2 ? 'joy' : 'happy', tired: .3, smudge: true, look: t > K1.ring + .2 ? [.2, -.5] : [.7, -.45], tilt: 5 * pulse(t, K1.gift, .5) });
    const mid = flowerRing(t) + gpaA(t, { look: t > K1.ring + .3 ? [.2, .3] : gl.grandpa, smile: lerp(.5, .9, prog(t, K1.gift, K1.gift + .6)), browLift: .4 * env(t, K1.gift, K1.oak + .5, .3, .4) }) + hz + samA(t, { look: [.4, .2], mood: t > K1.ring + .3 ? 'wonder' : undefined }) + benA(t, { look: [.3, .1] });
    return oakWorld(c, t, mid);
  });
  // 5. Grandpa, touched: "Hazel... I'd like that very much."
  cut(K1.c5, t => {
    const c = kf(t, [[K1.c5, [700, 760, 2.2]], [K1.c6, [706, 764, 2.36], Ease.sine]]);
    const tear = prog(t, K1.like - .3, K1.like + .8);
    const mid = gpaA(t, { look: [.75, -.2], smile: lerp(.45, 1, prog(t, K1.like - .2, K1.like + .6)), lid: .28 + .12 * tear, tear, browLift: .35, headDy: 2 * Math.sin(t * .9) }) +
      hazelBoard(t, { x: OAK.hz[0], y: OAK.hz[1], s: .95, f: -1, pose: 'board', mood: 'joy', tired: .3, look: [.7, -.4] });
    return oakWorld(c, t, mid);
  });
  // 6. Insert: number two, the gift (solved); number three, the costume... crossed out
  cut(K1.c6, t => boardInsert(t, 2 + Math.sin(t * .6) * .6, lerp(1.85, 1.98, lin(t, K1.c6, K1.c7))));
  // 7. Three-shot: "I'll go to the parade as... a squirrel." "Bold choice." "Very realistic!"
  cut(K1.c7, t => {
    const c = kf(t, [[K1.c7, [1070, 700, 1.55]], [K1.c8, [1080, 705, 1.62], Ease.sine]]);
    const shrug = t > K1.squirrel - .12 && t < K1.bold + .4;
    const hk = hopK(t, K1.squirrel - .05, 6);
    const hzLook = t < K1.squirrel ? [.2, .6] : t < K1.bold ? [0, -.1] : t < K1.very ? [.8, 0] : [.5, -.1];
    const hz = shrug ? A('hazel', t, { x: OAK.hz[0], y: OAK.hz[1] + hk.dy, s: .95, f: 1, pose: 'shrug', mood: 'bright', sx: hk.sx, sy: hk.sy, look: hzLook, tired: .25 })
      : hazelBoard(t, { x: OAK.hz[0], y: OAK.hz[1], s: .95, f: 1, pose: 'board', mood: t < K1.squirrel ? 'rueful' : t < K1.very ? 'sad' : 'happy', tired: .3, look: hzLook });
    const sk = hopK(t, K1.very + .15, 18);
    const mid = gpaA(t, { look: [.9, -.1] }) + hz +
      samA(t, { y: OAK.sam[1] + sk.dy, sx: sk.sx, sy: sk.sy, look: t < K1.very ? [.9, -.1] : [.4, -.2], mood: t > K1.very - .1 ? 'excited' : 'wonder', sparkle: t > K1.very, wingA: t > K1.very ? .5 + .5 * Math.sin(t * 14) : 0 }) +
      benA(t, { look: t < K1.bold ? [.9, -.1] : [.4, 0], mood: t > K1.bold - .2 ? 'skeptic' : 'happy', lid: t > K1.bold - .2 ? .4 : 0 });
    return oakWorld(c, t, mid);
  });
  // 8. Grandpa and Hazel: "You gave up something good to get something better." (the trade-off card)
  cut(K1.c8, t => {
    const c = kf(t, [[K1.c8, [660, 700, 1.42]], [S('b08'), [680, 705, 1.55], Ease.sine]]);
    const proud = t > K1.steward - .2;
    const mid = gpaA(t, { look: [.8, -.2], smile: .8, browLift: .2 * pulse(t, K1.gave, .6) }) +
      hazelBoard(t, { x: OAK.hz[0], y: OAK.hz[1], s: .95, f: -1, pose: 'board', mood: proud ? 'joy' : 'happy', tired: .25, look: [.7, -.45], tilt: proud ? 4 : 0 }) + (proud ? FX.sparkles(t, 860, 640, 90, 5, 9, PAL.honeyLit) : '');
    const p = inOut(t, K1.gave - .25, S('b08') - .45);
    let inner = Gt(-330, 0, 1.55, 0, ICON.tradeoff());
    inner += T(-200, -60, 'TRADE-OFF', 30, { anchor: 'start', fill: PAL.tealDk, ls: 3 });
    inner += wipe(-204, -40, 560, 60, lin(t, K1.gave - .1, K1.gave + .5), T(-200, 0, 'Give up something good', 42, { anchor: 'start', max: 540 }));
    inner += wipe(-204, 20, 560, 60, lin(t, K1.better - .6, K1.better + .3), T(-200, 62, 'to get something better', 42, { anchor: 'start', fill: PAL.vermDk, max: 540 }));
    return oakWorld(c, t, mid) + card(1090, 230, 900, 250, inner, p, { rot: -1 });
  });

  // ═════════════════════ THE TRADING POST (b08–b20) ═════════════════════
  const K2 = {
    steps: sfxAt('e5_steps', S('b08'), S('b08') + .1), bell: sfxAt('shop_bell', S('b08'), S('b08') + 1.3), clink: sfxAt('clinks2', S('b09'), S('b09') + 2.6),
    mrs: W('b09', 'mrs'), please: W('b09', 'please'),
    oh: W('b10', 'oh'), seed: W('b10', 'seed'), wagon: W('b10', 'wagon'), fair: W('b10', 'fair'), wild: W('b10', 'wildflowers'), frost: W('b10', 'frost'), sleep: W('b10', 'sleep'),
    bloom: W('b10', 'bloom'), hold: W('b10', 'hold'), coins: W('b10', 'coins'),
    gulp: sfxAt('e5_gulp', S('b11') - 1, S('b11') - .5), hold2: W('b11', 'hold'), three: W('b11', 'three'), weeks: W('b11', 'weeks'),
    bell2: sfxAt('shop_bell', S('b11'), S('b12') - .2), holes: W('b12', 'holes'), coinG: W('b12', 'coin'), weev: W('b12', 'weevils'), mag: W('b12', 'magpies'), steal: W('b12', 'steal'),
    swoop: sfxAt('swoop', S('b13') - .1, S('b13')), rude: W('b14', 'rude'), ring: W('b15', 'ring'), swoop2: sfxAt('swoop', S('b15'), S('b15') + 1.4),
    what: W('b16', 'what'), young: W('b16', 'young'), felixs: W('b16', 'felix'), fort: W('b16', 'fort'), sparkle: sfxAt('sparkle', S('b16'), S('b16') + 3),
    unbr: W('b16', 'unbreakable'), lock: sfxAt('e5_lock', S('b16'), S('b16') + 5.6), only: W('b16', 'only'),
    spend: W('b17', 'spend'), coins17: W('b17', 'coins'), protect: W('b17', 'protect'),
    peace: W('b18', 'peace'), sweet: W('b18', 'sweetheart'), extra: W('b18', 'extra'), no: S('b19'), swish: sfxAt('swish', S('b20'), S('b20') + .4),
  };
  K2.c3 = S('b10') - .1; K2.c4 = K2.wild - .1; K2.c5 = K2.gulp - .5; K2.c6 = K2.bell2 - .05; K2.c7 = K2.swoop - .07; K2.c8 = S('b16') - .1;
  K2.c9 = S('b17') - .15; K2.c10 = S('b18') - .1; K2.c11 = S('b19') - .14;
  const SHOP = { tur: [1000, 760], hz: [1215, 736], fx: [1905, 1000] };
  const DOORCLIP = `${E5.at.shopDoor.opening}M-400 -300H1806V1400H-400Z`;
  // the shop: back wall (d .85) with the window, the doorway and whoever stands in it; Turnip, the counter and Hazel (d 1)
  function shopWorld(c, t, o) {
    let back = P('shop_back');
    if (o.win) back += E5.shopWindowGlass(o.win);
    back += P('e5_shopdoor') + (o.door ? clipTo(DOORCLIP, o.door) : '') + E5.shopDoorLive(t, { ring: o.ring });
    const mid = (o.tur || '') + P('shop_counter') + (o.front || '');
    return world(c, [[.85, back], [1, mid]]);
  }
  const ringAt = t => (t >= K2.bell2 - .02 ? t - K2.bell2 : t - K2.bell);
  const turA = (t, o = {}) => A('turnip', t, Object.assign({ x: SHOP.tur[0], y: SHOP.tur[1] }, o));
  const felA = (t, o = {}) => A('felix', t, Object.assign({ x: SHOP.fx[0], y: SHOP.fx[1], f: -1 }, o));
  // Felix's Fort-in-a-Box without its tiny baked tag text (the readable tags are drawn at full size)
  const fortBox = o => PROP.fortBox(o).replace(/<text[\s\S]*?<\/text>/g, '');
  // a hang tag (origin: the string's knot), text fitted; both lines at least 24 px in world units
  function hangTag(x, y, lines, p, rot, sc = 1) {
    if (p <= 0) return '';
    const w = 250, h = 40 + lines.length * 36;
    let s = ln(`M0 0Q-10 24 0 40`, PAL.inkSoft, 2.4) + fl(`M-${w / 2} 40H${w / 2 - 20}L${w / 2} ${40 + h / 2}L${w / 2 - 20} ${40 + h}H-${w / 2}Z`, PAL.milk) + fl(`M-${w / 2} ${40 + h - 8}H${w / 2 - 20}L${w / 2 - 12} ${40 + h - 4}L${w / 2 - 20} ${40 + h}H-${w / 2}Z`, PAL.paper2) + circ(w / 2 - 26, 40 + h / 2, 5, PAL.paper3);
    lines.forEach(([l, col], i) => s += T(-14, 80 + i * 36, l, 26, { fill: col, max: w - 50 }));
    return Gt(x, y, popScale(p) * sc, rot, s);
  }
  // Hazel through the Trading Post: in at the door, a hop up onto the counter's end, a march along its top
  function hzShop(t) {
    const tIn = K2.bell - .55, tUp = K2.bell + .2, tLand = tUp + .42, tStop = tLand + 1.15;
    if (t < tIn) return null;
    if (t < tUp) { const u = Ease.out(lin(t, tIn, tUp)); return { x: lerp(1915, 1880, u), y: lerp(982, 1000, u), s: lerp(.6, .95, u), pose: 'march', clip: true }; }
    if (t < tLand) { const u = (t - tUp) / .42; return { x: lerp(1880, 1690, Ease.sine(u)), y: lerp(1000, SHOP.hz[1], Ease.out(u)), s: .95, pose: 'hopTuck', hop: u * .999, hopH: 70 }; }
    if (t < tStop) { const u = lin(t, tLand, tStop); return { x: lerp(1690, SHOP.hz[0], Ease.io(u)), y: SHOP.hz[1], s: .95, pose: u < .95 ? 'march' : 'idle' }; }
    return { x: SHOP.hz[0], y: SHOP.hz[1], s: .95, pose: 'idle' };
  }
  // the two coins on the counter (after she sets them down, until she takes them back)
  function counterCoins(t) {
    if (t < K2.clink - .05 || t > K2.coins + .62) return '';
    const dx = 36 * prog(t, K2.coins - .2, K2.coins + .35);
    return STYLE.coin(1142 + dx, 733, 11) + STYLE.coin(1166 + dx, 734, 11);
  }
  const hzShopPose = t => t > K2.clink - .45 && t < K2.clink + .25 ? 'place' : t > K2.coins + .55 ? 'holdUp' : 'idle';

  trans(S('b08'), 'leaf', 1.0, { seed: 7 });
  // B1. Wide: the bell; Hazel marches in, hops onto the counter and puts down her two coins
  cut(S('b08'), t => {
    const c = kf(t, [[S('b08'), [960, 560, .94]], [K2.bell + 1.1, [960, 560, .94]], [K2.clink - .3, [1120, 600, 1.38], Ease.sine]]);
    const h = hzShop(t);
    const hz = h ? A('hazel', t, { x: h.x, y: h.y, s: h.s, f: -1, pose: hzShopPose(t) || h.pose, item: 'coins', hop: h.hop, hopH: h.hopH, mood: t > K2.mrs - .1 ? 'bright' : 'determined', look: t > K2.mrs ? [.2, -.2] : [0, 0] }) : '';
    const tur = turA(t, { look: [1, -.1], mood: 'happy', f: 1 });
    return shopWorld(c, t, { ring: ringAt(t), tur, front: counterCoins(t) + (h && h.clip ? clipTo(E5.at.shopDoor.opening, hz) : hz) });
  });
  // the seed wagon: a little cart of seed sacks
  const wagonIcon = () => fl('M-60 -10H60L52 20H-52Z', PAL.wood) + fl('M-60 -10H60V-2H-60Z', PAL.woodLit) + fl(ellD(-28, -22, 24, 18), PAL.paper2) + fl(ellD(14, -26, 26, 20), PAL.milk) + fl(ellD(44, -18, 18, 14), PAL.paper2) + circ(14, -28, 4, PAL.ochre) + circ(-30, -22, 3, PAL.moss) +
    circ(-34, 24, 16, PAL.woodDk) + circ(-34, 24, 6, PAL.ochre) + circ(36, 24, 16, PAL.woodDk) + circ(36, 24, 6, PAL.ochre) + ln('M60 -4L88 -20', PAL.woodDk, 5);
  // B3. Turnip: "Oh, dear. The seed wagon doesn't come until the week of the Fair."
  cut(K2.c3, t => {
    const c = kf(t, [[K2.c3, [1090, 600, 1.95]], [K2.c4, [1080, 596, 2.05], Ease.sine]]);
    const tur = turA(t, { mood: t < K2.seed - .3 ? 'worried' : 'happy', look: [.6, -.05], f: 1 });
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1], s: .95, f: -1, pose: 'idle', mood: t < K2.oh + .5 ? 'bright' : t < K2.fair ? 'worried' : 'rueful', look: [.5, -.05] });
    const p = inOut(t, K2.seed - .2, K2.c4 - .35);
    const inner = Gt(-330, 8, 1.2, 0, wagonIcon()) + T(-220, -18, 'SEED WAGON', 28, { anchor: 'start', fill: PAL.tealDk, ls: 3 }) + T(-220, 36, 'comes the week of the Fair', 40, { anchor: 'start', max: 560 });
    return shopWorld(c, t, { tur, front: counterCoins(t) + hz }) + card(960, 160, 880, 190, inner, p);
  });
  // B4. "sown after the first hard frost, so they can sleep through winter and bloom in spring. Hold on to your coins."
  cut(K2.c4, t => {
    const c = kf(t, [[K2.c4, [1110, 575, 1.55]], [K2.hold, [1120, 585, 1.6], Ease.sine], [K2.c5, [1150, 600, 1.75], Ease.sine]]);
    const tur = turA(t, { mood: t > K2.hold - .2 ? 'worried' : 'happy', look: [.6, -.05], f: 1 });
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1], s: .95, f: -1, pose: hzShopPose(t), mood: t < K2.hold ? 'rueful' : 'sad', look: t < K2.hold ? [.1, -.6] : [.4, .2] });
    const p = inOut(t, K2.wild - .05, K2.hold - .3);
    const steps = [[K2.frost, 'first hard frost'], [K2.sleep, 'sleep through winter'], [K2.bloom, 'bloom in spring']];
    let inner = T(0, -82, 'WILDFLOWERS', 28, { fill: PAL.tealDk, ls: 4 });
    steps.forEach(([tw, lab], i) => {
      const x = -440 + i * 440, q = pop(t, tw - .15, .45); if (q <= 0) return;
      let ic = '';
      if (i === 0) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ic += ln(`M0 0L${f1(Math.cos(a) * 40)} ${f1(Math.sin(a) * 40)}M${f1(Math.cos(a) * 24 - Math.sin(a) * 10)} ${f1(Math.sin(a) * 24 + Math.cos(a) * 10)}L${f1(Math.cos(a) * 30)} ${f1(Math.sin(a) * 30)}L${f1(Math.cos(a) * 24 + Math.sin(a) * 10)} ${f1(Math.sin(a) * 24 - Math.cos(a) * 10)}`, PAL.slate, 6); } ic += circ(0, 0, 8, PAL.slateLit); }
      if (i === 1) ic = fl('M-60 30Q0 10 60 30V44H-60Z', PAL.paper2) + fl('M-60 18Q0 -6 60 18V30Q0 10 -60 30Z', PAL.milk) + fl(ellD(0, 30, 11, 8), PAL.wood) + T(24, -12, 'z', 34, { fill: PAL.slate }) + T(48, -40, 'z', 30, { fill: PAL.slate });
      if (i === 2) ic = ln('M0 40V-6', PAL.moss, 6) + GEO.leaf(10, 18, .55, 30, PAL.sage) + GEO.flower(0, -14, 28, PAL.coralLit, { center: PAL.ochre });
      inner += Gt(x, -12, popScale(q), 0, ic) + Gt(x, 72, popScale(q), 0, T(0, 0, lab, 34, { max: 380 }));
      if (i < 2) inner += op(pop(t, steps[i + 1][0] - .3, .4), ln(`M${x + 150} -12H${x + 290}M${x + 274} -26L${x + 292} -12L${x + 274} 2`, PAL.ochreDk, 6));
    });
    return shopWorld(c, t, { tur, front: counterCoins(t) + hz }) + card(960, 185, 1400, 270, inner, p);
  });
  // B5. Hazel, close: the gulp; "Hold on to them. For three whole weeks."
  cut(K2.c5, t => {
    const c = kf(t, [[K2.c5, [1195, 610, 2.6]], [K2.c6, [1190, 604, 2.8], Ease.sine]]);
    const g = pulse(t, K2.gulp + .05, .25);
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1], s: .95, f: -1, pose: 'holdUp', mood: t < K2.three ? 'worried' : 'sad', sy: 1 - .03 * g, headDy: 5 * g, look: t < K2.three - .2 ? [.45, -.55] : [-.2, -.2], lids: t > K2.weeks ? .35 : undefined, tilt: -4 * prog(t, K2.weeks, K2.weeks + .5) });
    const tur = turA(t, { mood: 'worried', look: [.7, 0], f: 1 });
    const cal = PROP.thoughtBubble({ x: 480, y: 250, s: 2.5, icon: 'calendar', p: pop(t, K2.three - .1, .5), tail: [70, 50] });
    return shopWorld(c, t, { tur, front: hz }) + cal + (t > K2.three + .2 ? pill(480, 430, '3 whole weeks', 40, { k: pop(t, K2.three + .2, .45), frame: PAL.slate }) : '');
  });
  // Felix in the doorway: slides in at the bell, slinks out on the swish
  function felixIn(t) { return lerp(2080, SHOP.fx[0], Ease.out(lin(t, K2.bell2 - .1, K2.bell2 + .45))) + lerp(0, 190, Ease.in(lin(t, K2.swish - .1, K2.swish + .7))); }
  // B6. Felix appears in the doorway: holes in pockets, coin-gobbling weevils, and MAGPIES
  cut(K2.c6, t => {
    const c = kf(t, [[K2.c6, [1560, 600, 1.2]], [K2.c7, [1520, 590, 1.28], Ease.sine]]);
    const turn = t > K2.bell2 + .25;
    const hk = hopK(t, K2.bell2 + .2, 14);
    const mood = t < K2.holes ? 'worried' : t < K2.mag ? 'worried' : t < K2.steal ? 'scared' : 'panic';
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1] + hk.dy, s: .95, f: turn ? 1 : -1, sx: hk.sx, sy: hk.sy, pose: turn ? 'pouch' : 'holdUp', mood, look: turn ? [.6, -.15] : [.4, -.4] });
    const fp = t < K2.holes ? 'lean' : t < K2.weev ? 'paw' : t < K2.mag ? 'rub' : t < K2.steal ? 'point' : 'shrug';
    const fel = felA(t, { x: felixIn(t), pose: fp, mood: t < K2.mag ? 'sly' : 'smug', look: [.8, -.1], tilt: fp === 'point' ? -6 : 0 });
    const tur = turA(t, { mood: 'worried', look: turn ? [1, -.1] : [.6, 0], f: 1 });
    const bub = [[K2.holes, 'hole', 1080, 440], [K2.coinG, 'weevil', 1250, 372], [K2.mag, 'magpie', 1420, 430]].map(([tw, ic, x, y], i) => PROP.thoughtBubble({ x: x + Math.sin(t * 2 + i) * 4, y: y + Math.cos(t * 1.7 + i) * 4, s: .95 + i * .12, icon: ic, p: pop(t, tw - .1, .5), tail: [(1230 - x) * .5, 70] })).join('');
    return shopWorld(c, t, { ring: ringAt(t), door: fel, tur, front: hz + bub });
  });
  // magpies at the window (d .85 coords; sill y 418): swoop in, perch, swoop off
  function magpies(t) {
    let s = '';
    [['glitz', 1432, 0], ['glam', 1566, .12]].forEach(([n, x, d]) => {
      const a = lin(t, K2.swoop + d - .05, K2.swoop + d + .5), b = lin(t, K2.swoop2 + d * .5, K2.swoop2 + d * .5 + .55);
      const px = lerp(1230, x, Ease.out(a)) + lerp(0, 380, Ease.in(b)), py = lerp(230, 418, Ease.out(a)) - Math.sin(Math.PI * a) * 30 + lerp(0, -260, Ease.in(b));
      const fly = (a > 0 && a < 1) || b > 0;
      const talkLean = n === 'glitz' ? -10 * env(t, K2.rude, K2.rude + .5, .1, .3) : 0;
      s += A(n, t, { x: px, y: py, s: 1, f: 1, lean: fly ? -18 : talkLean, look: [.7, .3], phone: n === 'glam' });
      if (fly) s += ln(`M${f1(px - 110)} ${f1(py - 40)}h60M${f1(px - 130)} ${f1(py - 20)}h70`, PAL.milk, 4, 'opacity=".6"');
      if (n === 'glam') { const r = env(t, K2.ring - .1, K2.swoop2, .25, .2); if (r > 0) s += `<circle cx="${f1(px + 30)}" cy="${f1(py - 62)}" r="${f1(14 + 2 * Math.sin(t * 6))}" fill="none" stroke="${PAL.honeyLit}" stroke-width="5" opacity="${f2(r)}"/><circle cx="${f1(px + 30)}" cy="${f1(py - 62)}" r="34" fill="url(#stGlow)" opacity="${f2(r * .7)}"/>`; }
    });
    return s;
  }
  // B7. The window: Glitz and Glam swoop in: "Rude! That's a total myth, actually." "We're only into ring lights."
  cut(K2.c7, t => {
    const c = kf(t, [[K2.c7, [1560, 560, 1.15]], [K2.c8, [1572, 552, 1.2], Ease.sine]]);
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1], s: .95, f: 1, pose: 'pouch', mood: t < K2.rude + .3 ? 'scared' : 'worried', look: [.5, -.9] });
    const fel = felA(t, { x: felixIn(t), pose: t > K2.rude && t < S('b15') ? 'shrug' : 'idle', mood: t > K2.rude ? 'oops' : 'smug', look: [.6, -.8] });
    const tur = turA(t, { mood: 'surprised', look: [1, -.8], f: 1 });
    return shopWorld(c, t, { win: magpies(t), door: fel, tur, front: hz });
  });
  // the fort's flight from behind Felix's back to his paw (d .85 coords)
  function fortAt(t, hand) {
    const u = lin(t, K2.felixs - .15, K2.felixs + .25);
    const x = lerp(SHOP.fx[0] + 70, hand[0], Ease.out(u)), y = lerp(hand[1] - 40, hand[1], Ease.out(u)) - Math.sin(Math.PI * u) * 90;
    const tap = pulse(t, K2.unbr + .05, .18) * 6, jig = t > K2.lock - .05 && t < K2.lock + .45 ? Math.sin((t - K2.lock) * 50) * 4 * (1 - (t - K2.lock) / .5) : 0;
    return { x: x + jig, y: y + tap, rot: (1 - u) * -40 + jig, u };
  }
  // B8. Felix's pitch: "What you need, young lady, is Felix's Fort-in-a-Box! Unbreakable! Unpickable! Only two coins!"
  cut(K2.c8, t => {
    const c0 = (1860 - 144) / .85, c1 = (850 - 81) / .85;
    const c = kf(t, [[K2.c8, [c0, c1, 2.25]], [K2.c9, [c0 + 10, c1 - 6, 2.4], Ease.sine]]);
    const pose = t < K2.what - .1 ? 'paw' : t < K2.felixs - .2 ? 'lean' : 'present';
    const hand = [SHOP.fx[0] - 104 - 66, SHOP.fx[1] - 150];
    let door = felA(t, { pose, mood: t < K2.felixs ? 'smug' : 'sly', look: [.9, -.1], hatTip: env(t, K2.young - .1, K2.young + .6, .15, .25), toothGlint: t > K2.fort && t < K2.fort + .6 });
    if (t > K2.felixs - .15) {
      const b = fortAt(t, hand);
      door += fortBox({ x: b.x, y: b.y, s: .72, rot: b.rot, t, sparkle: t > K2.sparkle && t < K2.sparkle + 1.6 });
      if (t > K2.unbr && t < K2.unbr + .5) door += FX.star(b.x - 30, b.y - 80, 20 * Math.sin(Math.PI * (t - K2.unbr) / .5), 1, PAL.honeyLit);
      door += hangTag(b.x - 52, b.y - 46, [['ONLY', PAL.vermDk], ['2 COINS!', PAL.vermDk]], pop(t, K2.only - .1, .45), -8 + Math.sin(t * 3) * 3, .62);
    }
    return shopWorld(c, t, { door });
  });
  // B9. Hazel: "You want me to spend my two coins... to protect my two coins?"
  cut(K2.c9, t => {
    const c = kf(t, [[K2.c9, [1215, 600, 2.2]], [K2.c10, [1222, 596, 2.35], Ease.sine]]);
    const up = t > K2.spend - .2;
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1], s: .95, f: 1, pose: up ? 'holdUp' : 'pouch', mood: t < K2.protect ? 'worried' : 'gasp', look: t < K2.coins17 ? [.6, -.1] : t < K2.protect ? [.3, -.6] : [.7, -.1], tilt: t > K2.protect ? -6 : 0, lean: t > K2.protect ? 6 : 0 });
    const tur = turA(t, { mood: 'worried', look: [1, 0], f: 1 });
    return shopWorld(c, t, { tur, front: hz });
  });
  // B10. Felix, oily: "It's called peace of mind, sweetheart. Peace of mind costs extra."
  cut(K2.c10, t => {
    const c0 = (1850 - 144) / .85, c1 = (860 - 81) / .85;
    const c = kf(t, [[K2.c10, [c0, c1, 2.3]], [K2.c11, [c0 - 8, c1 + 4, 2.45], Ease.sine]]);
    let door = felA(t, { pose: 'lean', mood: 'sly', look: [.9, 0], tilt: -4 * env(t, K2.sweet - .2, K2.c11, .3, .2), toothGlint: t > K2.sweet && t < K2.sweet + .5 });
    door += fortBox({ x: 1770, y: 1000, s: .62, rot: 0, t });
    door += hangTag(1712, 946, [['PEACE OF MIND', INK], ['costs EXTRA', PAL.vermDk]], pop(t, K2.extra - .1, .45), -6 + Math.sin(t * 3) * 2, .62);
    return shopWorld(c, t, { door });
  });
  // B11. "No, thank you!" Felix slinks off; Hazel clamps her paw over the pouch
  cut(K2.c11, t => {
    const c = kf(t, [[K2.c11, [1300, 630, 1.6]], [K2.swish - .5, [1320, 625, 1.62]], [K2.swish + .6, [1540, 600, 1.2], Ease.sine]]);
    const hk = hopK(t, K2.no + .02, 8);
    const hz = A('hazel', t, { x: SHOP.hz[0], y: SHOP.hz[1] + hk.dy, s: .95, f: 1, sx: hk.sx, sy: hk.sy, pose: 'pouch', mood: t < K2.swish ? 'determined' : 'rueful', look: t < K2.swish + .5 ? [.6, -.15] : [.1, .4] });
    const fel = felA(t, { x: felixIn(t), pose: t < K2.swish - .1 ? 'idle' : 'shrug', mood: t < K2.no + .2 ? 'sly' : 'shock', look: [.8, -.1] });
    const tur = turA(t, { mood: t > K2.swish ? 'happy' : 'surprised', look: [1, -.1], f: 1 });
    return shopWorld(c, t, { door: fel, tur, front: hz });
  });

  // ═════════════════════ THE LANE HOME, GOLDEN HOUR (b21–b22) ═════════════════════
  const K3 = {
    rustle: sfxAt('e5_rustle', S('b21'), S('b21') + .3), st1: sfxAt('e5_startle', S('b21'), S('b21') + .6), leaf: sfxAt('e5_leaf', S('b21'), S('b21') + 1.6),
    st2: sfxAt('e5_startle', S('b21') + 1, S('b21') + 2), beetle: sfxAt('e5_beetle', S('b21'), S('b21') + 2.9), st3: sfxAt('e5_startle', S('b21') + 2.5, S('b21') + 3.3),
    god: W('b22', 'god'), ido: W('b22', 'do'), mostly: W('b22', 'mostly'), help: W('b22', 'help'),
  };
  K3.shadow = K3.st3 + .55;
  // her walk: trotting left in stretches between the three startles; x(t)
  function laneX(t) {
    const segs = [[S('b21'), K3.st1 - .05, 2800, 2690], [K3.st1 + .55, K3.st2 - .08, 2690, 2570], [K3.st2 + .5, K3.st3 - .12, 2570, 2450], [K3.st3 + .45, K3.shadow - .05, 2450, 2410]];
    let x = 2800;
    for (const [a, b, x0, x1] of segs) { if (t >= a) x = lerp(x0, x1, lin(t, a, b)); }
    return x;
  }
  const walking = t => [[S('b21'), K3.st1 - .05], [K3.st1 + .55, K3.st2 - .08], [K3.st2 + .5, K3.st3 - .12], [K3.st3 + .45, K3.shadow - .05]].some(([a, b]) => t >= a && t < b);
  function laneHazel(t, o = {}) {
    const x = laneX(t), y = E5.at.lane.ground(x);
    const jumps = [[K3.st1, 50], [K3.st2, 40], [K3.st3, 44], [K3.shadow + .12, 18]];
    let jump = 0, startled = false;
    for (const [t0, h] of jumps) { const u = (t - t0) / .45; if (u > 0 && u < 1) { jump = Math.sin(Math.PI * u) * h; startled = true; } if (t - t0 > 0 && t - t0 < 1) startled = true; }
    const walk = walking(t);
    const opts = Object.assign({ x, y, s: 1, f: -1, pose: startled && jump > 0 ? 'startle' : 'pouch', mood: startled ? 'scared' : 'worried', jump, hop: walk ? (t * 2.7) % 1 : undefined, hopH: 10 }, o);
    if (t > K3.shadow - .1 && t < K3.shadow + 1) opts.look = [-.9, .6];
    return CH.hazelShadow(Object.assign({}, opts, { t })) + A('hazel', t, opts);
  }
  // her own leaf: drifts down onto her head at the second startle, then flutters away
  function laneLeaf(t) {
    const a = K3.leaf - .1, b = K3.st2, x0 = laneX(b);
    if (t < a || t > b + 1.4) return '';
    let x, y, r;
    if (t < b) { const u = lin(t, a, b); x = x0 - 60 + Math.sin(u * 7) * 50; y = lerp(360, 716, Ease.sine(u)); r = Math.sin(u * 8) * 40; }
    else { const u = lin(t, b, b + 1.4); x = x0 - 10 - u * 160; y = 716 - Math.sin(u * Math.PI) * 120 + u * 180; r = u * 300; }
    return Gt(x, y, 1.6, r, GEO.leaf(0, 0, .8, 0, PAL.ochre));
  }
  function laneBeetle(t) {
    const a = K3.beetle - .2, b = K3.beetle + .9;
    if (t < a - .1 || t > b + 1) return '';
    const u = lin(t, a, b), x = lerp(2390, 2300, u), y = lerp(992, 912, u);
    return A('beetle', t, { x, y, s: 1.2, f: -1, boat: false, mood: t > K3.st3 ? 'startled' : 'calm' });
  }
  const laneWorld = (c, t, mid) => world(c, [[.45, P('e5_lane_back')], [1, P('e5_lane') + E5.laneLive(t, { rustle: env(t, K3.rustle - .05, K3.rustle + .7, .1, .3) }) + mid], [1.25, P('e5_lane_front')]]);

  trans(S('b21'), 'leaf', 1.0, { seed: 11 });
  // C1. The walk home: every rustle makes her jump (the bush, a falling leaf, a beetle... her own shadow)
  cut(S('b21'), t => {
    const cx = lerp(2650, 2300, Ease.sine(lin(t, S('b21'), S('b22'))));
    const c = [cx, 790, 1.55];
    return laneWorld(c, t, laneBeetle(t) + laneHazel(t) + laneLeaf(t));
  });
  // C2. Her whispered prayer: "God, I believe You'll supply what I need. I do. Mostly. Help me with the mostly."
  cut(S('b22'), t => {
    const x = laneX(S('b22'));
    const c = kf(t, [[S('b22'), [x + 30, 770, 2.2]], [S('b23'), [x + 20, 760, 2.6], Ease.sine]]);
    const phase = t < K3.mostly - .1 ? 0 : t < K3.help - .1 ? 1 : 2;
    const nod = 5 * env(t, K3.ido - .05, K3.ido + .45, .12, .25);
    const o = { x, y: E5.at.lane.ground(x), s: 1, f: -1, len: 1.4, pose: 'pray', mood: phase === 0 ? 'pray' : phase === 1 ? 'rueful' : 'wonder', headDy: nod + (phase === 0 ? 3 : 0), look: phase === 1 ? [.3, .4] : phase === 2 ? [.25, -.75] : [0, 0], tilt: phase === 1 ? -5 : 0, t };
    return laneWorld(c, t, CH.hazelShadow(o) + A('hazel', t, o));
  });

  // ═════════════════════ THE WILLOW AT DUSK (b23–b27) ═════════════════════
  const WIL = E5.at.willow, HOPS = WIL.hops, gY = WIL.ground;
  const HOPT = (TL.sfx || []).filter(x => x.name === 'e5_hop' && x.t >= S('b24') - .05 && x.t < En('b24')).map(x => x.t).slice(0, 7);
  while (HOPT.length < 7) HOPT.push(S('b24') + [0, .74, 1.6, 2.72, 3.54, 4.35, 5.5][HOPT.length]);
  const K4 = {
    creek: S('b23'), just: W('b24', 'just'), comes: W('b24', 'comes'), just2: W('b24', 'just', 1), safe: W('b24', 'safe'), stone: W('b24', 'stone'),
    dig: sfxAt('e5_dig', S('b25'), S('b25') + .2), pl1: sfxAt('e5_plink', S('b25'), S('b25') + 1.7), pl2: sfxAt('e5_plink', S('b25') + 1.9, S('b25') + 2.1),
    pat: sfxAt('e5_pat', S('b25'), S('b25') + 2.9), pine: sfxAt('e5_pinecone', S('b25'), S('b25') + 3.9), scurry: sfxAt('e5_scurry', S('b25'), S('b25') + 4.5),
    gust: sfxAt('e5_gust', S('b26'), S('b26')), roll: sfxAt('e5_roll', S('b26'), S('b26') + 2.4), splash: sfxAt('e5_splash', S('b26'), S('b26') + 4.2),
  };
  K4.up = K4.creek + 2.75; K4.onStone = K4.up + .45; K4.turn = K4.onStone + 1.0; K4.d2 = HOPT[0] - .6; K4.d3 = HOPT[6] + .75; K4.d4 = K4.dig + .3; K4.d5 = K4.scurry + .38; K4.d6 = K4.splash + 1.0;
  const STONE = [WIL.stone.x, WIL.stone.top], DIGP = HOPS[7];
  // Hazel at the willow: along the bank to the flat stone, up onto it, then the seven hops to the dig spot
  function wilHazel(t) {
    if (t < K4.up) { const u = lin(t, K4.creek + .1, K4.up), x = lerp(1060, 1320, u); return { x, y: gY(x), f: 1, walk: u < 1 }; }
    if (t < K4.onStone) { const u = (t - K4.up) / .45; return { x: lerp(1320, STONE[0], Ease.sine(u)), y: lerp(gY(1320), STONE[1], Ease.out(u)), f: 1, hop: u, pose: 'hopTuck' }; }
    if (t < K4.turn) { const [x, y] = HOPS[0]; return { x, y, f: 1, land: K4.onStone }; }
    for (let i = 0; i < 7; i++) {
      const land = HOPT[i], off = land - .42;
      if (t < off) { const [x, y] = HOPS[i]; return { x, y, f: -1, land: i ? HOPT[i - 1] : K4.onStone }; }
      if (t < land) { const u = (t - off) / .42; return { x: lerp(HOPS[i][0], HOPS[i + 1][0], u), y: lerp(HOPS[i][1], HOPS[i + 1][1], u), f: -1, hop: u, pose: 'hopTuck' }; }
    }
    return { x: DIGP[0], y: DIGP[1], f: -1, land: HOPT[6] };
  }
  function wilHazelSvg(t, o = {}) {
    const h = wilHazel(t);
    let sy = 1, sx = 1;
    const tk = hopK(t, K4.turn - .02, 10); if (tk.dy) { h.y += tk.dy; sx = tk.sx; sy = tk.sy; }
    if (h.land !== undefined) { const a = t - h.land; if (a >= 0 && a < .25) { const k = Math.sin(Math.PI * a / .25); sy = 1 - .1 * k; sx = 1 + .06 * k; } }
    return A('hazel', t, Object.assign({ x: h.x, y: h.y, s: WIL.hazelScale, f: h.f, pose: h.pose || 'pouch', mood: 'worried', hop: h.hop !== undefined ? h.hop * .999 : h.walk ? (t * 2.4) % 1 : undefined, hopH: h.hop !== undefined ? 46 : 8, sx, sy }, o));
  }
  // the pinecone's journey: wobble in the gust, tip, roll down the bank, plop, drift away
  function pineU(t) {
    const w0 = K4.gust + .35;
    if (t < w0) return 0;
    if (t < K4.roll) return .1 * lin(t, w0, K4.roll);
    const fall = K4.splash - .27;
    if (t < fall) return .1 + .32 * lin(t, K4.roll, fall);
    if (t < K4.splash) return .42 + .06 * lin(t, fall, K4.splash);
    return .48 + .52 * lin(t, K4.splash, K4.splash + 5.6);
  }
  function pineconeSvg(t) {
    const pc = E5.pineconeAt(pineU(t));
    let s = PROP.pinecone({ x: pc.x, y: pc.y, rot: pc.rot, s: pc.s, wet: pc.wet, float: pc.float, t });
    if (pc.out) s = `<g opacity="${f2(1 - pc.out)}">${s}</g>`;
    const sp = pc.splash || 0;
    if (sp > 0 && sp < 1) {
      const [px, py] = WIL.plop; let d = '';
      for (let i = 0; i < 7; i++) { const a = -Math.PI * (.15 + .7 * i / 6), r = 20 + sp * 70, hgt = Math.sin(Math.PI * sp) * 50; d += circ(px + Math.cos(a) * r, py - 10 + Math.sin(a) * hgt, 5 * (1 - sp) + 1.5, PAL.milk); }
      d += `<ellipse cx="${px}" cy="${py + 4}" rx="${f1(20 + sp * 80)}" ry="${f1(5 + sp * 16)}" fill="none" stroke="${PAL.milk}" stroke-width="3" opacity="${f2(1 - sp)}"/>`;
      s += `<g opacity="${f2(.85)}">${d}</g>`;
    }
    return s;
  }
  const windAt = t => 1 + .9 * env(t, K4.gust, K4.splash + 1.5, .8, 1.5);
  const wilWorld = (c, t, mid) => world(c, [[.4, P('e5_willow_back')], [1, P('e5_willow_mid') + E5.willowLive(t, { wind: windAt(t) }) + mid], [1.2, P('e5_willow_front')]]);

  trans(S('b23'), 'fade', 1.6);
  // D1. Dusk at the willow: Hazel, anxious and determined, climbs onto the big flat stone
  cut(S('b23'), t => {
    const c = kf(t, [[S('b23'), [960, 560, 1]], [K4.up - .4, [1020, 600, 1.08]], [K4.d2, [1180, 760, 1.45], Ease.sine]]);
    const lk = t < K4.onStone + .2 ? [0, 0] : t < K4.turn ? [-.8, .1] : t < K4.turn + .8 ? [.8, 0] : [.2, .3];
    return wilWorld(c, t, wilHazelSvg(t, { look: lk, mood: t > K4.onStone + 1.8 ? 'determined' : 'worried', sweat: t > K4.onStone }));
  });
  // D2. "One, two, three, four, five, six... seven hops from the flat stone." (a numeral pops on each landing)
  cut(K4.d2, t => {
    const c = kf(t, [[K4.d2, [1180, 760, 1.45]], [K4.d3, [1010, 770, 1.45], Ease.sine]]);
    let nums = '';
    for (let i = 0; i < 7; i++) { const [x, y] = HOPS[i + 1]; nums += PROP.hopCount({ x, y: y - 205, s: .92, n: i + 1, p: lin(t, HOPT[i] - .04, HOPT[i] + .3) }); }
    return wilWorld(c, t, wilHazelSvg(t, { mood: 'determined', look: [0, .35] }) + nums);
  });
  // clods flung up behind her while she digs (world coords at the dig spot)
  function clods(t, a, b, x, y) {
    if (t < a || t > b + .8) return '';
    let s = '';
    for (let i = 0; i < 8; i++) { const ph = ((t - a) * 1.5 + i / 8) % 1, born = a + (i / 8) / 1.5; if (t < born || t - ph / 1.5 > b) continue; const sd = i % 2 ? 1 : -1; s += circ(x + sd * (20 + ph * 90), y - 10 - Math.sin(ph * Math.PI) * (60 + hash(i) * 50), 4 + hash(i * 3) * 4, i % 3 ? '#8a6a4a' : '#6e5238'); }
    return s;
  }
  // D3. At the dig spot: "Just until the seed wagon comes. Just to be safe." Then she digs.
  cut(K4.d3, t => {
    const c = kf(t, [[K4.d3, [930, 760, 2.05]], [K4.d4, [905, 770, 2.3], Ease.sine]]);
    const digging = t > K4.dig - .05;
    const turnBack = t > HOPT[6] + .9 && t < K4.just2 - .2;
    const hk = hopK(t, HOPT[6] + .85, 8);
    const lk = turnBack ? [.9, -.1] : t < K4.just2 + .5 ? [-.7, .05] : t < K4.just2 + 1.1 ? [.7, .05] : t < K4.dig - .4 ? [0, .5] : [0, .6];
    const mood = t < K4.just ? 'determined' : t < K4.just2 ? 'worried' : t < K4.dig - .5 ? 'scared' : 'determined';
    const o = { x: DIGP[0], y: DIGP[1] + hk.dy, s: WIL.hazelScale, f: turnBack ? 1 : -1, sx: hk.sx, sy: hk.sy, pose: digging ? 'dig' : 'pouch', mood, look: lk, lean: digging ? 14 : 4 * pulse(t, K4.comes, .4) };
    return wilWorld(c, t, A('hazel', t, o) + clods(t, K4.dig, K4.d4, DIGP[0] - 60, DIGP[1]));
  });
  // D4. Among the roots: plink, plink; she pushes the soil back, pats it flat, sets the pinecone on top; she scurries off
  cut(K4.d4, t => {
    const c = kf(t, [[K4.d4, [960, 700, 1]], [K4.d5, [960, 716, 1.07], Ease.sine]]);
    const coins = [{ p: lin(t, K4.pl1 - .36, K4.pl1) }, { p: lin(t, K4.pl2 - .36, K4.pl2) }];
    const live = E5.digLive(t, {
      hole: prog(t, K4.dig, K4.dig + 1.1, Ease.out), coins, fill: prog(t, K4.pl2 + .15, K4.pat - .05), flat: prog(t, K4.pat, K4.pine - .4),
      clods: t < K4.pl1 - .6 ? t : undefined, glint: .6 * env(t, K4.pl1, K4.pl2 + .5, .08, .3),
      pinecone: t > K4.pine - .4 ? { drop: prog(t, K4.pine - .4, K4.pine) } : undefined,
    });
    let act = 'dig', p = 0, n = 0;
    if (t > K4.pl1 - .7) { act = 'hold'; n = t < K4.pl1 - .36 ? 2 : t < K4.pl2 - .36 ? 1 : 0; }
    if (t > K4.pl2 + .15) { act = 'push'; p = lin(t, K4.pl2 + .15, K4.pat - .05); }
    if (t > K4.pat - .05) act = 'pat';
    if (t > K4.pine - .4) { act = 'place'; p = prog(t, K4.pine - .4, K4.pine); }
    if (t > K4.pine + .05) { act = 'idle'; }
    if (t > K4.scurry - .02) { act = 'scurry'; p = lin(t, K4.scurry - .02, K4.d5 + .02); }
    const paws = CH.hazelPaws({ x: E5.at.roots.paws[0], y: E5.at.roots.paws[1], t, act, p, coins: n });
    return world(c, [[1, P('e5_roots') + live + paws], [1.25, P('e5_roots_front')]]);
  });
  // D5. She's gone; the wind rises; the pinecone wobbles, tips, rolls down the bank... and plops into the creek
  cut(K4.d5, t => {
    const c = kf(t, [[K4.d5, [1060, 820, 1.95]], [K4.roll, [1070, 822, 2.0]], [K4.d6, [1170, 830, 2.05], Ease.sine]]);
    const run = lin(t, K4.d5 - .1, K4.d5 + .65), rx = lerp(DIGP[0] - 30, 330, run);
    const hz = run < 1 ? A('hazel', t, { x: rx, y: gY(rx), s: WIL.hazelScale, f: -1, pose: 'pouch', mood: 'worried', hop: (t * 5) % 1, hopH: 16, lean: 10 }) : '';
    return wilWorld(c, t, pineconeSvg(t) + hz);
  });
  // D6. It bobs away downstream and out of sight; the spot under the willow looks like every other spot
  cut(K4.d6, t => {
    const c = kf(t, [[K4.d6, [1170, 820, 1.9]], [S('b28'), [990, 600, 1.04], Ease.sine]]);
    return wilWorld(c, t, pineconeSvg(t));
  });

  // ═════════════════════ THE OLD OAK, NEXT MORNING (b28–b34) ═════════════════════
  const K5 = {
    birds: S('b28'), land: sfxAt('e5_land', S('b28'), S('b28') + 1.2), where: W('b29', 'where'), some: S('b30'), good: S('b31'),
    tired: W('b32', 'tired'), me: S('b33'), def: W('b33', 'definitely'), nothing: W('b33', 'nothing'), nothing2: W('b33', 'nothing', 1),
  };
  K5.e2 = S('b30') - .1; K5.e3 = S('b32') - .15; K5.e4 = W('b33', 'slept') + .45; K5.e5 = S('b34') + .35;
  function samMorning(t) {
    const a = K5.birds + .15, b = K5.land;
    if (t < a) return '';
    if (t < b) { const u = lin(t, a, b), e = Ease.sine(u); const x = lerp(1760, OAK.sam[0], e), y = lerp(250, OAK.sam[1], Math.pow(u, 1.6)) - Math.sin(Math.PI * u) * 60; return A('sammy', t, { x, y, f: -1, pose: 'fly', mood: 'excited' }); }
    return null;
  }
  const hzMorning = (t, o = {}) => A('hazel', t, Object.assign({ x: OAK.hz[0], y: OAK.hz[1], s: .95, f: 1, pose: 'idle', mood: 'tired', tired: 1, smudge: true }, o));
  // E1. The next morning: Sammy flies in and lands beside Hazel (who was nodding off); "Hazel! Where are your coins?"
  trans(S('b28'), 'fade', 1.6);
  cut(S('b28'), t => {
    const c = kf(t, [[S('b28'), [980, 650, 1.22]], [K5.e2, [1000, 690, 1.42], Ease.sine]]);
    const woke = t > K5.land - .05, hk = hopK(t, K5.land + .02, 14);
    const doze = woke ? 0 : .5 + .5 * Math.sin(t * 1.4);
    const hz = hzMorning(t, { lids: woke ? .42 : .7 + .2 * doze, headDy: woke ? hk.dy * .3 : 4 + 4 * doze, y: OAK.hz[1] + hk.dy, sx: hk.sx, sy: hk.sy, look: woke ? [.7, -.1] : [0, .5], mood: woke && t < K5.land + .6 ? 'scared' : 'tired' });
    const ls = t > K5.land ? Math.sin(Math.PI * clamp((t - K5.land) / .28)) : 0;
    const sam = t < K5.land ? samMorning(t) : samA(t, { sx: 1 + .06 * ls, sy: 1 - .12 * ls, look: [.6, -.1], mood: 'excited', wingA: t < K5.land + .4 ? .6 : 0 });
    return oakWorld(c, t, gpaA(t, { look: [.8, -.1], smile: .3, lid: .25 }) + hz + sam + benA(t, { x: 1330, look: [.6, 0] }));
  });
  // E2. "Somewhere very, very safe." (too bright) "Good thinking!"
  cut(K5.e2, t => {
    const c = kf(t, [[K5.e2, [960, 690, 2.0]], [K5.e3, [950, 688, 2.1], Ease.sine]]);
    const hz = hzMorning(t, { mood: 'bright', twitch: .8, tired: .8, look: [.7, -.15], lids: .3 });
    const sk = hopK(t, K5.good + .05, 16);
    const sam = samA(t, { y: OAK.sam[1] + sk.dy, sx: sk.sx, sy: sk.sy, look: [.6, -.1], mood: t > K5.good - .1 ? 'joy' : 'excited', wingA: t > K5.good && t < K5.good + .6 ? .8 : 0 });
    return oakWorld(c, t, hz + sam);
  });
  // E3. Benny: "You look tired, Hazel." "Me? I slept great."
  cut(K5.e3, t => {
    const c = kf(t, [[K5.e3, [1090, 700, 1.5]], [K5.e4, [1080, 700, 1.56], Ease.sine]]);
    const hk = hopK(t, K5.me - .05, 10);
    const hz = hzMorning(t, { y: OAK.hz[1] + hk.dy, sx: hk.sx, sy: hk.sy, mood: t < K5.me - .1 ? 'tired' : 'bright', twitch: t > K5.me ? .9 : 0, look: [.9, -.1], lids: t < K5.me ? .45 : .28 });
    const sam = samA(t, { look: t < K5.me ? [-.6, -.1] : [.6, -.1], mood: 'wonder' });
    return oakWorld(c, t, hz + sam + benA(t, { x: 1330, look: [.9, -.1], mood: 'worried' }));
  });
  // E4. Close: "I definitely didn't lie awake all night worrying about... nothing. Nothing at all."
  cut(K5.e4, t => {
    const c = kf(t, [[K5.e4, [875, 680, 2.7]], [K5.e5, [878, 686, 2.95], Ease.sine]]);
    const trail = prog(t, K5.nothing2 - .1, K5.nothing2 + 1.1);
    const hz = hzMorning(t, { mood: t < K5.nothing - .1 ? 'bright' : 'tired', twitch: t < K5.nothing ? 1 : 0, tired: 1, look: t < K5.nothing ? [.9, -.05] : t < K5.nothing2 ? [-.6, .1] : [.3, .5], lids: t < K5.nothing ? .22 : .35 + .3 * trail, headDy: 5 * trail });
    return oakWorld(c, t, hz + samA(t, { look: [.6, -.1] }));
  });
  // E5. Grandpa Moss looks at Hazel for a long moment: a small, thoughtful look
  cut(K5.e5, t => {
    const c = kf(t, [[K5.e5, [585, 800, 2.2]], [S('o00'), [592, 802, 2.42], Ease.sine]]);
    const bl = pulse(t, K5.e5 + 1.9, .2);
    return oakWorld(c, t, gpaA(t, { look: [.85, -.25], smile: .2, lid: .32 + .6 * bl, browLift: .3 * prog(t, K5.e5 + .6, K5.e5 + 1.4), headRot: 3 * prog(t, K5.e5 + .8, K5.e5 + 2) }) + hzMorning(t, { mood: 'tired', lids: .5, look: [.6, .3] }));
  });

  // ═════════════════════ THE OWL'S DEEP DIVE (o00–o14) ═════════════════════
  const K6 = {
    swoop: sfxAt('swoop', S('o00'), S('o00') + .3), pages: sfxAt('pages', S('o00'), S('o00') + 1.2), lets: W('o01', "let's"), def: W('o01', 'definition'), grown: W('o01', 'grown'), sprouts: W('o01', 'sprouts'),
    y1932: W('o02', '1932'), pages2: sfxAt('pages', S('o02'), S('o02') + .2), economist: W('o02', 'economist'), famous: W('o02', 'famous'),
    econ: W('o03', 'economics'), science: W('o03', 'science'), studies: W('o03', 'studies'), human: W('o03', 'human'), behaviour: W('o03', 'behaviour'), relationship: W('o03', 'relationship'),
    ends: W('o03', 'ends'), scarce: W('o03', 'scarce'), means: W('o03', 'means'), alt: W('o03', 'alternative'), uses: W('o03', 'uses'),
    ch1: sfxAt('chalk', S('o03'), S('o03') + 5.3), ch2: sfxAt('chalk', S('o03') + 6, S('o03') + 7.6),
    goals: W('o05', 'goals'), limited: W('o05', 'limited'), hazel: W('o05', 'hazel'), three: W('o05', 'three'), only: W('o05', 'only'), one: W('o05', 'one'), nutshell: W('o05', 'nutshell'), acorn: sfxAt('acorn_pop', S('o05'), S('o05') + 11.9),
    thomas: W('o06', 'thomas'), pages3: sfxAt('pages', S('o06'), S('o06') + .2), first: W('o06', 'first'), scarcity6: W('o06', 'scarcity'), first2: W('o06', 'first', 1), politics: W('o06', 'politics'), disregard: W('o06', 'disregard'), econ2: W('o06', 'economics', 1), jab: W('o06', 'jab'), stripe: W('o06', 'stripe'),
    scar8: W('o08', 'scarcity'), not: W('o08', 'not'), poverty: W('o08', 'poverty'), bill: W('o08', 'billion'), time: W('o08', 'time'), attn: W('o08', 'attention'), years: W('o08', 'years'), scar8b: W('o08', 'scarcity', 1), every: W('o08', 'every'), yes: W('o08', 'yes'), costs: W('o08', 'costs'),
    oaks: W('o09', 'oaks'), pages4: sfxAt('pages', S('o09'), S('o09') + .1), write: W('o09', 'write'), goals9: W('o09', 'goals'), top: W('o09', 'top'), res: W('o09', 'resources'), money: W('o09', 'money'), hours: W('o09', 'hours'), energy: W('o09', 'energy'), bottom: W('o09', 'bottom'), rank: W('o09', 'rank'), robbins: W('o09', 'robins'),
    good: W('o10', 'good'), plan: W('o10', 'plan'), fearful: W('o10', 'fearful'), freezing: W('o10', 'freezing'),
    now: W('o11', 'now'), spark: sfxAt('sparkle', S('o11'), S('o11') + .2), squirrels: W('o11', 'squirrels'), autumn: W('o11', 'autumn'), scient: W('o11', 'scientists'), gray: W('o11', 'gray'), eat: W('o11', 'eat'), white: W('o11', 'white'), right: W('o11', 'right'),
    sprout: W('o11', 'sprout', 1), bury: W('o11', 'bury'), red: W('o11', 'red'), later: W('o11', 'later'), master: W('o11', 'master'),
    though: W('o12', 'though'), ahem: W('o12', 'ahem'), remember: W('o12', 'remember'), why: S('o13'), spark2: sfxAt('sparkle', S('o14'), S('o14') + .3),
  };
  K6.f2 = K6.lets + .95; K6.f3 = S('o02') - .1; K6.f4 = S('o03') - .1; K6.f5 = S('o04') - .06; K6.f6 = K6.hazel - .12; K6.f7 = S('o06') - .1; K6.f7b = K6.first - .25;
  K6.f7c = K6.jab - .35; K6.f9 = S('o08') - .1; K6.f9b = K6.time - .45; K6.f10 = S('o09') - .1; K6.f11 = S('o10') - .1; K6.f12 = S('o11') - .25; K6.f13 = S('o12') - .3;
  const OWL = [960, 846, 1.2], BOARD = [1420, 480, 620, 400];
  // the chalkboard's writing (world coords): phase 1 the definition, phase 2 scarcity is not poverty
  function boardChalk(t) {
    let s = '';
    if (t < K6.f6 + 3) {
      s += chalk(1140, 425, 'ENDS', 62, lin(t, K6.ch1, K6.ch1 + .55), { anchor: 'start' }) + chalk(1145, 480, '= goals we want', 38, lin(t, K6.goals - .25, K6.goals + .6), { anchor: 'start', max: 420 });
      s += chalk(1140, 560, 'SCARCE MEANS', 54, lin(t, K6.ch2, K6.ch2 + .85), { anchor: 'start', max: 380 }) + chalk(1145, 612, '= limited resources', 38, lin(t, K6.limited - .25, K6.limited + .7), { anchor: 'start', max: 360 });
      const fan = lin(t, K6.alt - .1, K6.uses + .4);
      if (fan > 0) [[-40, 0], [0, 1], [40, 2]].forEach(([dy, i]) => { const q = clamp(fan * 3 - i); s += drawOn(`M1545 545Q1590 ${545 + dy * .5} 1640 ${545 + dy}`, CHALK, 4, q) + (q >= 1 ? `<circle cx="1660" cy="${545 + dy}" r="12" fill="none" stroke="${CHALK}" stroke-width="4"/>` : ''); });
      s += t > K6.ch1 - .1 ? drawOn('M1140 445H1290', CHALK, 3, lin(t, K6.ch1 + .5, K6.ch1 + .8)) : '';
    } else {
      s += chalk(1420, 400, 'SCARCITY', 66, lin(t, K6.scar8 - .1, K6.scar8 + .6), { max: 520 });
      s += chalk(1420, 490, '≠', 86, lin(t, K6.not - .05, K6.not + .3));
      s += chalk(1420, 600, 'POVERTY', 66, lin(t, K6.poverty - .1, K6.poverty + .6), { max: 520 });
    }
    return s;
  }
  const chalkHeadAt = t => {
    const wr = [[K6.ch1, K6.ch1 + .55, 1140, 1290, 410], [K6.goals - .25, K6.goals + .6, 1145, 1440, 468], [K6.ch2, K6.ch2 + .85, 1140, 1520, 545], [K6.limited - .25, K6.limited + .7, 1145, 1480, 600],
      [K6.scar8 - .1, K6.scar8 + .6, 1250, 1590, 385], [K6.not - .05, K6.not + .3, 1400, 1440, 470], [K6.poverty - .1, K6.poverty + .6, 1270, 1570, 585]];
    for (const [a, b, x0, x1, y] of wr) if (t >= a && t <= b) return chalkHead(lerp(x0, x1, (t - a) / (b - a)), y + Math.sin(t * 30) * 4, t, true);
    return '';
  };
  function libWorld(c, t, o = {}) {
    const [bx, by, bw, bh] = BOARD;
    const owl = o.owl === undefined ? A('owl', t, Object.assign({ x: OWL[0], y: OWL[1], s: OWL[2] }, o.owlO || {})) : o.owl;
    const back = P('lib_back') + (o.win || '');
    return world(c, [[.8, back], [1, chalkboard(bx, by, bw, bh, '') + boardChalk(t) + chalkHeadAt(t) + owl + P('lib_desk') + (o.front || '')]]);
  }
  // owl pose by the lines (gestures on the key words)
  function owlO(t, extra = {}) {
    let pose = 'idle', mood = 'happy';
    if (t > K6.pages - .1 && t < K6.def - .2) pose = 'book';
    else if (t > K6.def - .2 && t < K6.grown - .2) pose = 'present';
    else if (t > K6.grown - .2 && t < K6.sprouts - .2) pose = 'gesture';
    else if (t > K6.sprouts - .2 && t < S('o02')) pose = 'wink';
    else if (t > K6.ch1 - .4 && t < K6.uses + .6) pose = 'point';
    else if (t > K6.goals - .4 && t < K6.limited + 1) pose = 'point';
    else if (t > K6.scar8 - .4 && t < K6.poverty + 1) pose = 'point';
    else if (t > K6.fearful - .2 && t < En('o10')) { pose = 'idle'; mood = 'stern'; }
    else if (t > K6.good - .2 && t < K6.fearful - .2) pose = 'present';
    return Object.assign({ pose, mood, look: [0, 0] }, extra);
  }

  trans(S('o00'), 'leaf', 1.2, { seed: 13 });
  // F1. Little Oak College Library: Professor Hoot swoops down behind her desk and opens a book
  cut(S('o00'), t => {
    const c = kf(t, [[S('o00'), [960, 560, 1]], [K6.f2, [960, 580, 1.08], Ease.sine]]);
    const u = lin(t, K6.swoop - .35, K6.swoop + .55), y = lerp(-260, OWL[1], Ease.out(u)), x = lerp(700, OWL[0], Ease.out(u));
    const land = pulse(t, K6.swoop + .58, .2);
    const owl = A('owl', t, { x, y: y + 6 * land, s: OWL[2], sx: 1 + .06 * land, sy: 1 - .08 * land, pose: u < 1 ? 'gesture' : owlO(t).pose, mood: 'happy', tilt: (1 - u) * -12 });
    return libWorld(c, t, { owl, front: u > .2 && u < 1.3 ? FX.feathers(t, K6.swoop + .5, OWL[0], 600, 6, 3) : '' }) + `<g transform="translate(0 -160)">${FX.segCard("The Owl's Deep Dive", 'The First Lesson of Economics', lin(t, S('o00') + .3, K6.f2 - .1))}</g>`;
  });
  // F2. "Let's check the sources, starting with a definition! Grown-ups and big kids, this one's for you. Sprouts, wait for a squirrel secret at the end."
  const acornIc = GEO.acorn(0, 0, .5, { col: PAL.ochre, cap: PAL.woodDk });
  const sproutIc = ln('M0 30V-4', PAL.moss, 6) + GEO.leaf(-2, -6, .5, -40, PAL.sage) + GEO.leaf(2, -8, .5, 40, PAL.moss);
  cut(K6.f2, t => {
    const c = kf(t, [[K6.f2, [960, 610, 1.5]], [K6.f3, [980, 615, 1.6], Ease.sine]]);
    const lk = t > K6.grown - .2 && t < K6.sprouts - .2 ? [-.5, -.1] : t > K6.sprouts - .2 ? [.4, -.1] : [0, 0];
    let over = '';
    if (t > K6.grown - .1) over += pill(560, 240, 'Oaks: grown-ups & big kids', 40, { k: inOut(t, K6.grown - .1, K6.f3 - .35), icon: acornIc, max: 620 });
    if (t > K6.sprouts - .1) over += pill(1350, 380, 'Sprouts: a squirrel secret at the end!', 38, { k: inOut(t, K6.sprouts - .1, K6.f3 - .35), icon: sproutIc, frame: PAL.mossDk, max: 760 });
    return libWorld(c, t, { owlO: owlO(t, { look: lk }) }) + over;
  });
  // F3. "In 1932, the British economist Lionel Robbins gave a famous definition." (his book flies in)
  cut(K6.f3, t => {
    const c = kf(t, [[K6.f3, [1080, 600, 1.35]], [K6.f4, [1070, 596, 1.42], Ease.sine]]);
    const u = prog(t, K6.pages2 - .15, K6.pages2 + .45, Ease.out);
    const book = u > 0 ? bookCover(lerp(2200, 1400, u), 480 + Math.sin(t * 1.2) * 5, .95, lerp(20, -3, u), { title: ['An Essay on', 'the Nature and', 'Significance of', 'Economic', 'Science'], size: 40, author: 'LIONEL ROBBINS', year: '1932', col: PAL.slateDk }) : '';
    const chip = t > K6.economist - .2 ? pill(1400, 870, 'British economist', 36, { k: pop(t, K6.economist - .2, .45), frame: PAL.slate }) : '';
    return libWorld(c, t, { owlO: owlO(t, { pose: t > K6.y1932 ? 'present' : 'idle', look: [.6, -.1] }) }) + book + chip + (t > K6.famous && t < K6.famous + 1.4 ? FX.sparkles(t, 1400, 420, 220, 6, 21, PAL.honeyLit) : '');
  });
  // F4. The quotation, read with care, as she writes ENDS and SCARCE MEANS on the board
  const Q1 = [['“Economics', K6.econ], ['is', K6.science - .3], ['the', K6.science - .2], ['science', K6.science], ['which', K6.studies - .2], ['studies', K6.studies], ['human', K6.human], ['behaviour', K6.behaviour],
    ['as', K6.relationship - .3], ['a', K6.relationship - .2], ['relationship', K6.relationship], ['between', K6.ends - .3], ['ends', K6.ends, 1], ['and', K6.scarce - .2], ['scarce', K6.scarce, 1], ['means', K6.means, 1],
    ['which', K6.alt - .35], ['have', K6.alt - .2], ['alternative', K6.alt], ['uses.”', K6.uses]];
  cut(K6.f4, t => {
    const c = kf(t, [[K6.f4, [1180, 520, 1.28]], [K6.f5, [1200, 510, 1.36], Ease.sine]]);
    const p = inOut(t, K6.f4 + .1, K6.f5 - .3, .5);
    let inner = spokenLines(t, -760, -42, Q1, [[0, 1, 2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14, 15], [16, 17, 18, 19]], 38, 50);
    inner += T(740, 58, '— Lionel Robbins, 1932', 28, { anchor: 'end', fill: PAL.tealDk, weight: 800, italic: true });
    return libWorld(c, t, { owlO: owlO(t, { look: [.7, -.3] }) }) + card(960, 842, 1620, 210, inner, p);
  });
  // F5. SOURCE CARD; "Ends are the goals we want. Scarce means are our limited resources." (written beside them)
  cut(K6.f5, t => {
    const c = kf(t, [[K6.f5, [1400, 500, 1.62]], [K6.f6, [1410, 505, 1.7], Ease.sine]]);
    return libWorld(c, t, { owlO: owlO(t, { look: [.8, -.3] }) }) + sourceCard(t, S('o04') + .05, En('o04') + .5, 'Lionel Robbins', 'An Essay on the Nature and Significance of Economic Science, 1932');
  });
  // Hazel's three ends (icons): seed packet, gift, costume ears
  const endIcon = i => {
    if (i === 0) return fl(rr(-34, -44, 68, 88, 6), PAL.paper2) + fl(rr(-34, -44, 68, 20, 6), PAL.sage) + GEO.flower(0, 8, 22, PAL.coralLit, { center: PAL.ochre }) + ln('M0 30V44', PAL.moss, 4);
    if (i === 1) return fl('M-40 -14H40V40H-40Z', PAL.teal) + fl('M-46 -30H46V-10H-46Z', PAL.tealLit) + fl('M-8 -30H8V40H-8Z', PAL.coral) + fl('M0 -30C-20 -56 -40 -38 0 -30ZM0 -30C20 -56 40 -38 0 -30Z', PAL.coralDk);
    return fl('M-44 20Q0 -24 44 20', 'none') + ln('M-44 24Q0 -26 44 24', PAL.woodDk, 8) + fl('M-38 4L-26 -44L-8 -8Z', PAL.greyL || '#9a948e') + fl('M38 4L26 -44L8 -8Z', PAL.greyL || '#9a948e') + fl('M-32 -2L-26 -30L-16 -8Z', PAL.roseLit) + fl('M32 -2L26 -30L16 -8Z', PAL.roseLit);
  };
  // F6. "Hazel had three ends and only enough means for one. That's economics in a squirrel-sized nutshell."
  cut(K6.f6, t => {
    const c = kf(t, [[K6.f6, [1390, 600, 1.3]], [K6.f7, [1400, 604, 1.36], Ease.sine]]);
    const shut = prog(t, K6.nutshell - .25, K6.acorn + .05, Ease.in);
    const p = Math.min(pop(t, K6.f6 + .05, .5), 1 - shut);
    const names = ['SEEDS', 'GIFT', 'COSTUME'];
    let inner = T(0, -212, "HAZEL'S ENDS", 32, { fill: PAL.tealDk, ls: 4 });
    const chosen = t > K6.one - .1;
    names.forEach((n, i) => {
      const x = -300 + i * 300, q = pop(t, K6.three - .2 + i * .22, .45); if (q <= 0) return;
      const dim = chosen && i > 0 ? .35 : 1;
      inner += `<g opacity="${f2(dim)}">` + Gt(x, -78, popScale(q) * 1.6, 0, endIcon(i)) + Gt(x, 48, popScale(q), 0, T(0, 0, n, 40)) + `</g>`;
    });
    if (t > K6.only - .2) {
      const q = pop(t, K6.only - .2, .45);
      inner += Gt(0, 178, popScale(q), 0, STYLE.coin(-84, -12, 34) + STYLE.coin(-16, -12, 34) + T(34, 2, 'MEANS: 2 coins', 40, { anchor: 'start', max: 360 }));
      inner += drawOn('M-130 148Q-240 122 -292 80', PAL.vermDk, 7, lin(t, K6.one - .15, K6.one + .4));
      if (t > K6.one + .35) inner += fl('M-292 80l28 4l-14 20Z', PAL.vermDk);
    }
    let s = libWorld(c, t, { owlO: owlO(t, { pose: t > K6.three - .3 && t < K6.one + .5 ? 'present' : 'idle', look: [.8, -.2], mood: t > K6.nutshell - .3 ? 'joy' : 'happy' }) }) + card(1230, 470, 1080, 560, inner, p);
    if (t > K6.acorn - .1) { const q = pop(t, K6.acorn - .1, .4); s += Gt(1230, 470, popScale(q) * (1 + .05 * Math.sin(t * 6)), 0, GEO.acorn(0, 0, 1.8, { col: PAL.ochre, cap: PAL.woodDk })) + FX.sparkles(t, 1230, 440, 160, 6, 31, PAL.honeyLit); }
    return s;
  });
  // F7a. "Thomas Sowell put it with his usual bite:"
  cut(K6.f7, t => {
    const c = kf(t, [[K6.f7, [1080, 600, 1.35]], [K6.f7b, [1074, 598, 1.4], Ease.sine]]);
    const u = prog(t, K6.pages3 - .15, K6.pages3 + .45, Ease.out);
    const book = u > 0 ? bookCover(lerp(2200, 1400, u), 480 + Math.sin(t * 1.2) * 5, .95, lerp(20, -3, u), { title: ['Is Reality', 'Optional?'], size: 54, author: 'THOMAS SOWELL', year: '1993', col: PAL.tealDk, band: PAL.honey }) : '';
    return libWorld(c, t, { owlO: owlO(t, { pose: 'present', look: [.6, -.1] }) }) + book;
  });
  // F7b. The quotation: the first lesson of economics... the first lesson of politics
  const Q2 = [['“The', K6.first - .1], ['first', K6.first], ['lesson', K6.first + .3], ['of', K6.first + .6], ['economics', K6.scarcity6 - .9], ['is', K6.scarcity6 - .2], ['scarcity…”', K6.scarcity6, 1],
    ['“The', K6.first2 - .1], ['first', K6.first2], ['lesson', K6.first2 + .3], ['of', K6.first2 + .6], ['politics', K6.politics, 1], ['is', K6.disregard - .4], ['to', K6.disregard - .2], ['disregard', K6.disregard, 1],
    ['the', K6.econ2 - .9], ['first', K6.econ2 - .7], ['lesson', K6.econ2 - .45], ['of', K6.econ2 - .2], ['economics.”', K6.econ2]];
  cut(K6.f7b, t => {
    const c = kf(t, [[K6.f7b, [960, 560, 1.04]], [K6.f7c, [960, 555, 1.1], Ease.sine]]);
    const p = inOut(t, K6.f7b + .05, K6.f7c - .3, .5);
    let inner = T(0, -170, 'THOMAS SOWELL', 30, { fill: PAL.tealDk, ls: 4 });
    inner += spokenLines(t, 0, -84, Q2, [[0, 1, 2, 3, 4, 5, 6]], 50, 60, { anchor: 'middle', font: 'Fraunces' });
    inner += op(pop(t, K6.first2 - .3, .4), spokenLines(t, 0, 18, Q2, [[7, 8, 9, 10, 11, 12, 13, 14], [15, 16, 17, 18, 19]], 50, 66, { anchor: 'middle', font: 'Fraunces' }));
    inner += T(600, 178, 'Is Reality Optional?, 1993', 28, { anchor: 'end', fill: BROWN, weight: 800, italic: true });
    return libWorld(c, t, { owlO: owlO(t, { look: [0, -.2] }) }) + card(960, 470, 1440, 460, inner, p);
  });
  // F7c. "That jab lands on promise-makers of every stripe, by the way." (a wink) + SOURCE CARD
  cut(K6.f7c, t => {
    const c = kf(t, [[K6.f7c, [960, 600, 2.1]], [K6.f9, [960, 596, 2.2], Ease.sine]]);
    const wink = t > K6.jab - .05 && t < K6.jab + .8;
    return libWorld(c, t, { owlO: owlO(t, { pose: wink ? 'wink' : t > K6.stripe - .3 && t < K6.stripe + 1 ? 'gesture' : 'idle', wink, tilt: wink ? 6 : 0, look: [0, 0] }) }) + sourceCard(t, S('o07') + .05, En('o07') + .3, 'Thomas Sowell', 'Is Reality Optional?, 1993');
  });
  // F9a. "Important distinction: scarcity is not the same as poverty."
  cut(K6.f9, t => {
    const c = kf(t, [[K6.f9, [1250, 560, 1.38]], [K6.f9b, [1270, 552, 1.45], Ease.sine]]);
    return libWorld(c, t, { owlO: owlO(t, { look: [.8, -.3] }) });
  });
  // F9b. "Billionaires face scarcity too: of time, of attention, of years. Scarcity just means every yes costs something."
  const eyeIc = () => fl('M-46 0Q0 -40 46 0Q0 40 -46 0Z', PAL.milk) + circ(0, 0, 20, PAL.teal) + circ(0, 0, 9, INK) + circ(6, -6, 4, PAL.milk) + ln('M-46 0Q0 -40 46 0Q0 40 -46 0Z', PAL.woodDk, 4);
  const calIc = () => fl(rr(-40, -36, 80, 80, 8), PAL.milk) + fl(rr(-40, -36, 80, 22, 6), PAL.coral) + ln('M-22 -44V-28M22 -44V-28', PAL.woodDk, 5) + [-20, 0, 20].map(x => [0, 20].map(y => circ(x, y - 2, 5, PAL.tealDk)).join('')).join('');
  cut(K6.f9b, t => {
    const c = kf(t, [[K6.f9b, [1390, 600, 1.3]], [K6.f10, [1400, 604, 1.36], Ease.sine]]);
    const p = inOut(t, K6.f9b + .05, K6.f10 - .3);
    let inner = T(0, -228, 'EVEN BILLIONAIRES RUN SHORT OF', 32, { fill: PAL.tealDk, ls: 3, max: 900 });
    [[K6.time, 'time', () => ICON.hourglass(1.1)], [K6.attn, 'attention', eyeIc], [K6.years, 'years', calIc]].forEach(([tw, lab, ic], i) => {
      const x = -300 + i * 300, q = pop(t, tw - .15, .45); if (q <= 0) return;
      inner += Gt(x, -100, popScale(q) * 1.45, 0, ic()) + Gt(x, 22, popScale(q), 0, T(0, 0, lab, 40));
    });
    if (t > K6.every - .3) {
      const q = pop(t, K6.every - .3, .45);
      inner += Gt(0, 150, popScale(q), 0, T(-40, 0, 'Every', 48, { anchor: 'end' }) + Gt(40, -15, 1, -6, fl(rr(-70, -36, 140, 72, 12), PAL.vermDk) + T(0, 15, 'YES', 42, { fill: PAL.milk })) + T(126, 0, 'costs', 48, { anchor: 'start' }) + T(0, 64, 'something.', 48));
      const cp = lin(t, K6.costs - .1, K6.costs + .8);
      if (cp > 0 && cp < 1) inner += Gt(300 + cp * 150, 134 - Math.sin(cp * Math.PI) * 70 + cp * 50, 1, cp * 200, STYLE.coin(0, 0, 24), `opacity="${f2(Math.min(1, (1 - cp) * 3))}"`);
    }
    return libWorld(c, t, { owlO: owlO(t, { look: [.8, -.2] }) }) + card(1230, 470, 1080, 600, inner, p);
  });
  // F10. "Oaks, try this": goals at the top of a page, resources at the bottom; then rank the goals
  cut(K6.f10, t => {
    const c = [960, 560, 1];
    const p = inOut(t, K6.f10 + .1, K6.f11 - .3, .5);
    const P2 = 'Patrick Hand';
    let inner = T(0, -320, 'OAKS, TRY THIS', 28, { fill: PAL.tealDk, ls: 4 });
    inner += wipe(-420, -300, 840, 60, lin(t, K6.goals9 - .2, K6.goals9 + .5), T(0, -255, 'MY GOALS THIS MONTH', 42));
    const goals = ['save up for a kite', 'learn a new song', 'help plant the garden'], order = [2, 1, 3];
    goals.forEach((g, i) => {
      const y = -180 + i * 66, a = K6.top - .1 + i * .45;
      inner += `<path d="M-330 ${y + 12}H330" stroke="${PAL.paper3}" stroke-width="2"/>` + wipe(-300, y - 40, 620, 60, lin(t, a, a + .6), txt(-270, y, g, { size: 40, font: P2, weight: 400, fill: INK, stroke: false, anchor: 'start' }));
      const q = pop(t, K6.rank + order[i] * .3 - .2, .4);
      if (q > 0) inner += Gt(-312, y - 12, popScale(q), 0, `<circle r="25" fill="none" stroke="${PAL.vermDk}" stroke-width="4"/>` + T(0, 11, String(order[i]), 32, { fill: PAL.vermDk }));
    });
    inner += `<path d="M-380 40H380" stroke="${PAL.ochre}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`;
    inner += wipe(-420, 90, 840, 60, lin(t, K6.res - .2, K6.res + .5), T(0, 135, 'MY RESOURCES', 42));
    [[K6.money, 'money', () => STYLE.coin(0, 0, 26)], [K6.hours, 'hours', () => ICON.hourglass(.62)], [K6.energy, 'energy', () => fl('M6 -34L-20 6H0L-6 34L20 -6H0Z', PAL.ochreDk)]].forEach(([tw, lab, ic], i) => {
      const x = -250 + i * 250, q = pop(t, tw - .15, .4); if (q <= 0) return;
      inner += Gt(x, 210, popScale(q), 0, ic()) + Gt(x, 290, popScale(q), 0, T(0, 0, lab, 36));
    });
    const st = pop(t, K6.robbins - .2, .45);
    if (st > 0) inner += Gt(385, -268, popScale(st), -6, fl(rr(-100, -30, 200, 56, 10), PAL.vermDk) + T(0, 10, '= ENDS', 30, { fill: PAL.milk })) + Gt(385, 122, popScale(st), -6, fl(rr(-140, -30, 280, 56, 10), PAL.vermDk) + T(0, 10, '= SCARCE MEANS', 30, { fill: PAL.milk, max: 252 }));
    return libWorld(c, t, { owlO: owlO(t, { look: [0, .3] }) }) + `<rect width="1920" height="1080" fill="${PAL.milk}" opacity=".18"/>` + card(960, 548, 1100, 830, inner, p, { rot: -.6 });
  });
  // F11. "A good choice is made with a plan. A fearful one is made by freezing."
  cut(K6.f11, t => {
    const c = kf(t, [[K6.f11, [960, 620, 1.45]], [K6.f12, [960, 612, 1.52], Ease.sine]]);
    const pa = inOut(t, K6.good - .2, K6.f12 - .3), pb = inOut(t, K6.fearful - .2, K6.f12 - .3);
    const a = Gt(-190, 0, 1.3, 0, PROP.planBoard({ ladder: 1, s: .3 }).replace(/<text[\s\S]*?<\/text>/g, '')) + T(-90, -24, 'a good choice', 34, { anchor: 'start' }) + wipe(-94, 0, 440, 60, lin(t, K6.plan - .3, K6.plan + .3), T(-90, 36, 'is made with a PLAN', 38, { anchor: 'start', fill: PAL.tealDk, max: 340 }));
    let frost = ''; const fz = prog(t, K6.freezing - .1, K6.freezing + .8);
    if (fz > 0) for (let i = 0; i < 10; i++) { const x = -290 + i * 64, L = 16 + hash(i) * 20; frost += ln(`M${x} -100v${f1(L * fz)}M${x - 6} ${f1(-100 + L * .5 * fz)}l6 6l6 -6`, PAL.slateLit || PAL.slate, 3); }
    const b = Gt(-200, 0, 1, 0, fl(rr(-46, -46, 92, 92, 14), '#cfe2e6') + fl(rr(-30, -30, 60, 60, 10), '#e6f0f1') + ln('M-46 -20H46M-20 -46V46', '#b5d0d6', 3)) + T(-120, -24, 'a fearful one', 34, { anchor: 'start' }) + wipe(-124, 0, 440, 60, lin(t, K6.freezing - .3, K6.freezing + .35), T(-120, 36, 'is made by FREEZING', 38, { anchor: 'start', fill: PAL.slateDk || PAL.slate, max: 380 })) + frost;
    return libWorld(c, t, { owlO: owlO(t, { look: t < K6.fearful - .2 ? [-.6, -.2] : [-.6, .15], mood: t > K6.freezing - .2 ? 'worried' : undefined }) }) + card(420, 300, 660, 220, a, pa, { rot: -1 }) + card(420, 580, 660, 220, b, pb, { rot: 1, frame: PAL.slate });
  });
  // F12. Sprouts: squirrels eat white-oak acorns right away (they sprout quickly) and bury red-oak acorns for later
  const WHITE = [640, 900], REDP = [1290, 900];
  function acornPile(x, y, col, n, sprout) {
    let s = '';
    const pos = [[-44, 0], [0, 4], [44, 0], [-22, -26], [22, -24], [0, -50]].slice(0, n);
    pos.forEach(([dx, dy], i) => s += GEO.acorn(x + dx, y + dy - 20, .5, { col, cap: PAL.woodDk }));
    if (sprout > 0) { const [dx, dy] = pos[2]; s += ln(`M${x + dx} ${y + dy - 40}q6 ${f1(-30 * sprout)} -4 ${f1(-64 * sprout)}`, PAL.moss, 5) + GEO.leaf(x + dx - 4, y + dy - 40 - 64 * sprout, .5 * sprout, -30, PAL.sage) + GEO.leaf(x + dx + 4, y + dy - 40 - 50 * sprout, .45 * sprout, 40, PAL.moss); }
    return s;
  }
  function sqX(t) { return lerp(WHITE[0] + 190, REDP[0] - 170, prog(t, K6.bury - .7, K6.bury - .1, Ease.io)); }
  cut(K6.f12, t => {
    const c = kf(t, [[K6.f12, [960, 620, 1.18]], [K6.f13, [960, 630, 1.26], Ease.sine]]);
    const enter = prog(t, K6.squirrels - .7, K6.squirrels + .1, Ease.out);
    const x = t < K6.squirrels + .1 ? lerp(-100, WHITE[0] + 190, enter) : sqX(t);
    const moving = (t < K6.squirrels + .1) || (t > K6.bury - .7 && t < K6.bury - .1);
    const hop = moving ? Math.abs(Math.sin(t * 9)) * 22 : 0;
    const eating = t > K6.eat - .2 && t < K6.bury - .8;
    const burying = t > K6.bury - .1 && t < K6.master - .2;
    const pose = eating ? 'hold' : burying ? (t < K6.later ? 'pop' : 'pat') : 'stand';
    const sq = A('graySquirrel', t, { x, y: 900 - hop, s: 1.25, f: t > K6.bury - .7 ? 1 : -1, pose, acorn: eating ? 'white' : burying && t < K6.later ? 'red' : undefined, p: burying ? lin(t, K6.bury - .1, K6.later + .8) : 0, mood: t > K6.master - .2 ? 'happy' : eating ? 'busy' : 'happy', talk: eating ? .5 + .5 * Math.sin(t * 18) : 0 });
    const spr = prog(t, K6.sprout - .2, K6.sprout + .7, Ease.out);
    let mid = acornPile(WHITE[0], WHITE[1], '#efe2c4', 6, spr) + acornPile(REDP[0], REDP[1], PAL.coralDk, t > K6.bury ? 5 : 6, 0);
    if (t > K6.bury) mid += fl(ellD(REDP[0] - 120, 912, 46, 12 * prog(t, K6.bury, K6.later)), '#8a6a4a');
    for (let i = 0; i < 8; i++) { const ph = (t * (.08 + hash(i) * .05) + hash(i * 5)) % 1; mid += Gt(200 + hash(i * 7) * 1500 + Math.sin(t + i) * 40, 100 + ph * 800, 1.5, t * 60 + i * 40, GEO.leaf(0, 0, .6, 0, i % 2 ? PAL.ochre : PAL.coralDk), `opacity="${f2(Math.sin(ph * Math.PI) * env(t, K6.autumn - .5, K6.autumn + 99, .5))}"`); }
    let over = pill(960, 110, 'Sprouts!', 52, { k: pop(t, K6.spark - .1, .5), frame: PAL.mossDk, icon: sproutIc });
    if (t > K6.spark && t < K6.spark + 1.5) over += FX.sparkles(t, 960, 110, 200, 6, 41, PAL.honeyLit);
    const scr = (wx, wy) => [(wx - c[0]) * c[2] + 960, (wy - c[1]) * c[2] + 540];
    const [wx, wy] = scr(WHITE[0], WHITE[1] - 150), [rx, ry] = scr(REDP[0], REDP[1] - 150);
    if (t > K6.white - .1) over += pill(wx, wy - 60, 'white oak', 36, { k: pop(t, K6.white - .1, .4), frame: PAL.wood });
    if (t > K6.right - .1) over += pill(wx, wy + 285, 'eat right away', 36, { k: pop(t, K6.right - .1, .4), frame: PAL.tealDk });
    if (t > K6.red - .1) over += pill(rx + 55, ry - 78, 'red oak', 36, { k: pop(t, K6.red - .1, .4), frame: PAL.vermDk });
    if (t > K6.later - .2) over += pill(rx, ry + 285, 'bury for later', 36, { k: pop(t, K6.later - .2, .4), frame: PAL.tealDk });
    if (t > K6.master - .2) over += Gt(960, 300, popScale(pop(t, K6.master - .2, .5)), -3, pill(0, 0, 'Master choosers!', 56, { frame: PAL.ochreDk })) + FX.sparkles(t, 960, 300, 300, 8, 43, PAL.honeyLit);
    return world(c, [[.5, P('meadow')], [1, mid + sq]]) + over;
  });
  trans(K6.f12, 'leaf', 1.0, { seed: 17 });
  trans(K6.f13, 'leaf', 1.0, { seed: 19 });
  // F13. "Though, ahem, they don't always remember where they put things." "Why is everybody looking at me?"
  // Professor Hoot looks innocent; the camera eases back to the window, where a gray squirrel pops an acorn into a flowerpot
  cut(K6.f13, t => {
    const pull = K6.spark2 - .9;
    const c = kf(t, [[K6.f13, [1024, 600, 1.52]], [K6.why, [1020, 600, 1.58], Ease.sine], [pull, [1018, 598, 1.58]], [pull + 1.5, [960, 520, 1.38], Ease.sine]]);
    const side = t > K6.though - .2 && t < K6.why + .1;
    const owl = owlO(t, { pose: t > K6.ahem - .1 && t < K6.ahem + .7 ? 'gesture' : 'idle', look: side ? [.9, 0] : t < K6.why + .8 ? [-.3, -.4] : [0, 0], lid: side ? .35 : 0, mood: t > pull + .6 ? 'joy' : 'happy', tilt: t > pull + .6 ? 5 : 0 });
    const [sx, sy] = E5.at.libWin.squirrel, [px, py] = E5.at.libWin.pot, ks = E5.at.libWin.s;
    const inW = prog(t, pull - .4, pull + .4, Ease.out);
    const popP = lin(t, pull + .5, K6.spark2), patP = lin(t, K6.spark2 + .1, K6.spark2 + 1.3);
    const sq = A('graySquirrel', t, { x: lerp(sx - 120, sx, inW), y: sy, s: ks, f: 1, pose: t < pull + .5 ? 'hold' : t < K6.spark2 ? 'pop' : 'pat', acorn: t < K6.spark2 - .1 ? 'red' : undefined, p: t < K6.spark2 ? popP : patP, mood: 'busy' });
    const pot = PROP.flowerpot({ x: px, y: py, s: ks, soil: t > K6.spark2 ? 1 : 0, acorn: t > K6.spark2 - .1 && t < K6.spark2 + .4 ? 'in' : undefined });
    let win = clipTo(E5.at.libWin.glass, pot + sq) + P('e5_libwin');
    if (t > K6.spark2 - .05 && t < K6.spark2 + 1.2) win += FX.sparkles(t, px, py - 50, 50, 5, 51, PAL.honeyLit);
    return libWorld(c, t, { owlO: owl, win });
  });
})();
