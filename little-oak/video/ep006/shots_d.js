// EP006 shot list, part D: ACT TWO: Benny's Berry-ade (b00–b38) and THE OWL'S DEEP DIVE (o00–o13).
// Felix's cart again: Benny asks for evidence, names both ghost tags, turns down the kit and the second Lucky Visor;
// Felix wheels away muttering. The shopping montage (Ada's berries, Mrs. Turnip's honey, ten acorn cups) and the empty
// pouch ("And THAT'S how I got here"). The build montage (saw, hammer, "Measure twice!", the Squeeze-o-Matic, the sign,
// Sammy's squirt). Opening day: nobody comes, a leaf, a cricket, "Seventy percent sure. Sixty..."; Mrs. Turnip's first
// cup, "the most honest berry-ade", the first coin, the flip and the catch, "It's not like I'm gonna bury it", Hazel's
// glance at the willow, Grandpa's question and Benny's prayer. Then Professor Hoot's Deep Dive: Bastiat's seen and
// unseen (a stray ball and a cracked pane, no figures), Hazlitt's one lesson, Sowell's eight words, Friedman's free
// lunch, the "free" app's ghost tag, the honeybees' waggle dance, and Bea under a book.
// Art style 2 only (shots_a.js shows the fallback card in style 1).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e6) return;

  const E6 = SETS.e6, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit;
  const SH = '#3a2117', BROWN = '#5a3420', INK = PAL.ink, JUICE = '#7a3f86';
  const ST = E6.at.stand;

  // ───────── small helpers ─────────
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  // a spoken word's time (Whisper): first token starting with one of the spellings (alternatives with '|'; a trailing
  // '$' asks for the whole token), nth match
  function Wd(id, word, nth = 0) {
    const b = B(id), ws = TL.words && TL.words[id];
    if (ws) {
      const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who), alts = word.toLowerCase().split('|');
      let n = 0;
      for (const [tok, a] of (ws[who] || [])) { const k = tok.toLowerCase().replace(/[^a-z0-9']/g, ''); if (alts.some(w => w.endsWith('$') ? k === w.slice(0, -1) : k.startsWith(w))) { if (n === nth) return clip.start + a; n++; } }
    }
    console.warn('shots_d: no word', id, word, nth);
    return b.start + (b.end - b.start) * .5;
  }
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ellD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const Gt = (x, y, s, rot, inner, ex = '') => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${(Math.round(s * 1000) / 1000)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const ln = (d, col, w, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex ? ' ' + ex : ''}/>`;
  const drawOn = (d, col, w, p) => p <= 0 ? '' : `<path d="${d}" pathLength="100" stroke-dasharray="100 300" stroke-dashoffset="${f1(100 * (1 - clamp(p)))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function wipe(x0, y0, w, h, p, inner) {
    if (p <= 0) return ''; if (p >= 1) return inner;
    const id = uid('dW');
    return `<clipPath id="${id}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w * p)}" height="${f1(h)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  }
  const T = (x, y, s, size, o = {}) => txt(x, y, s, { size, font: o.font || 'Nunito', weight: o.weight || 900, fill: o.fill || INK, stroke: false, max: o.max, anchor: o.anchor, italic: o.italic, ls: o.ls });
  const card = (x, y, w, h, inner, p, o = {}) => FX.parch(x, y, w, h, inner, p, { _raw: true, rot: o.rot || 0, _frame: o.frame ? { col: o.frame } : {} });
  const inOut = (t, a, b, d = .45) => Math.min(pop(t, a, d), 1 - lin(t, b, b + .3));
  const pulse = (t, t0, w = .3) => Math.max(0, 1 - Math.abs(t - t0) / w);
  // a squash-and-stretch hop around t0 (anticipation .1 s, a .42 s hop and landing)
  function hopK(t, t0, h = 22) {
    const a = t - t0;
    if (a < -.1 || a > .42) return { sx: 1, sy: 1, dy: 0 };
    if (a < 0) { const k = Ease.sine((a + .1) / .1); return { sx: 1 + .08 * k, sy: 1 - .1 * k, dy: 0 }; }
    const u = a / .42, up = Math.sin(Math.PI * Math.min(1, u / .75)), land = u > .75 ? Math.sin(Math.PI * (u - .75) / .25) : 0;
    return { sx: 1 - .05 * up + .07 * land, sy: 1 + .1 * up - .08 * land, dy: -h * up };
  }
  // a quick startle (stretch up, settle) at t0
  function jolt(t, t0, k = 1) { const a = t - t0; if (a < 0 || a > .5) return { sx: 1, sy: 1, dy: 0 }; const u = a / .5, e = Math.sin(Math.PI * u) * (1 - u * .3); return { sx: 1 - .05 * e * k, sy: 1 + .09 * e * k, dy: -14 * e * k }; }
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
  // a lower-left source card (an open book on a teal band; the name 34 px, the title line 28 px)
  function sourceCard(t, a, b, l1, l2) {
    const p = inOut(t, a, b, .5); if (p <= 0) return '';
    const w2 = Math.min(textW(l2, 28, 'Nunito', 800, 0, true), 1420), w = Math.max(textW(l1, 34, 'Nunito', 900), w2) + 200, h = 132;
    const slide = (1 - Ease.out(clamp(p))) * -(w + 60);
    let s = `<g transform="translate(${f1(slide)} 0)">`;
    s += fl(rr(48, 858, w, h, 14), SH, 'opacity=".22"') + fl(rr(40, 850, w, h, 14), PAL.tealDk) + fl(rr(40, 850 + h - 10, w, 10, 5), dk(PAL.tealDk, .2));
    s += fl(rr(160, 860, w - 132, h - 20, 8), PAL.milk) + `<path d="${rr(158.5, 858.5, w - 129, h - 17, 9)}" fill="none" stroke="${PAL.ochre}" stroke-width="3"/>`;
    s += Gt(100, 914, 1.3, 0, fl('M-28 -18Q-14 -24 0 -18V20Q-14 14 -28 20Z', PAL.milk) + fl('M28 -18Q14 -24 0 -18V20Q14 14 28 20Z', PAL.paper2) + `<path d="M-22 -9H-7M-22 -1H-7M-22 7H-9M7 -9H22M7 -1H22M7 7H19" stroke="${PAL.woodLit}" stroke-width="2.6"/>`);
    s += T(186, 906, l1, 34, { anchor: 'start', fill: INK }) + T(186, 950, l2, 28, { anchor: 'start', fill: BROWN, weight: 800, italic: true, max: 1420 });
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
    g += `<path d="M-30 ${f1(yA - 40)}H60" stroke="${band}" stroke-width="3"/>`;
    g += txt(15, yA + 10, o.author, { size: 32, font: 'Nunito', weight: 900, fill: lit(band, .25), stroke: false, max: w - 64, ls: 1 });
    g += txt(15, yA + 70, o.year, { size: 40, font: 'Fraunces', weight: 800, fill: PAL.milk, stroke: false });
    return Gt(x, y, s, rot, g);
  }
  // words coloured as they are spoken: words = [[text, time, key?], ...] laid on lines (each a list of word indices);
  // the space sits inside each tspan so the proofreading dump reads whole words
  function spokenLines(t, x, y, words, lines, size, lh, o = {}) {
    let s = '';
    lines.forEach((idx, li) => {
      let spans = '';
      idx.forEach((wi, k) => { const [w, tw, key] = words[wi]; const on = t >= tw; const col = on ? (key ? (o.keyCol || PAL.vermDk) : INK) : '#8b6f5e'; spans += `<tspan fill="${col}">${esc(w)}${k < idx.length - 1 ? ' ' : ''}</tspan>`; });
      s += `<text x="${f1(x)}" y="${f1(y + li * lh)}" text-anchor="${o.anchor || 'start'}" font-family="${o.font || 'Nunito'}" font-weight="${o.weight || 800}" font-size="${size}">${spans}</text>`;
    });
    return s;
  }
  // a speech balloon whose tail comes in from off frame (no speaker drawn): centre (x,y), tail toward (tx,ty)
  function balloon(x, y, w, h, lines, size, p, tx, ty, o = {}) {
    if (p <= 0) return '';
    const k = popScale(p), d = ellD(0, 0, w / 2, h / 2), dx = tx - x, dy = ty - y, a = Math.atan2(dy, dx), nx = -Math.sin(a), ny = Math.cos(a);
    const bx = Math.cos(a) * w * .4, by = Math.sin(a) * h * .4;
    const tail = `M${f1(bx + nx * 34)} ${f1(by + ny * 34)}L${f1(dx * .9)} ${f1(dy * .9)}L${f1(bx - nx * 34)} ${f1(by - ny * 34)}Z`;
    let s = `<g transform="translate(8 10)" opacity=".18">${fl(d + tail, SH)}</g>` + fl(tail, PAL.milk) + fl(d, PAL.milk) + `<path d="${ellD(0, 0, w / 2 - 10, h / 2 - 10)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4" stroke-dasharray="1 9" stroke-linecap="round"/>`;
    const n = lines.length, lh = size * 1.2;
    lines.forEach((l, i) => s += T(0, (i - (n - 1) / 2) * lh + size * .35, l, size, { fill: o.fill || INK, max: w * .8, font: o.font, weight: o.weight, italic: o.italic }));
    return Gt(x, y, k, o.rot || 0, s);
  }
  // the "seen" eye and its partner, the ghost tag (the same two icons mean the same thing all through the Deep Dive)
  const eyeIc = () => fl('M-46 0Q0 -40 46 0Q0 40 -46 0Z', PAL.milk) + circ(0, 0, 20, PAL.teal) + circ(0, 0, 9, INK) + circ(6, -6, 4, PAL.milk) + ln('M-46 0Q0 -40 46 0Q0 40 -46 0Z', PAL.woodDk, 4);
  const ghostIc = (t = 0) => PROP.ghostPriceTag({ s: .3, t, glow: 0, string: false, oo: 0 });
  const acornIc = GEO.acorn(0, 0, .5, { col: PAL.ochre, cap: PAL.woodDk });
  const sproutIc = ln('M0 30V-4', PAL.moss, 6) + GEO.leaf(-2, -6, .5, -40, PAL.sage) + GEO.leaf(2, -8, .5, 40, PAL.moss);
  // a ghost price tag with its lines written in as they are said: lines [[text, time], ...]; the tag keeps the same
  // text size the whole time (blank placeholder lines), so nothing jumps
  function ghostLines(t, o, lines) {
    const shown = lines.map(([l, tw]) => t >= tw ? l : ' ');
    return PROP.ghostPriceTag(Object.assign({ t, text: shown }, o));
  }

  // ═════════════════════ FELIX'S CART, THE SQUARE (b00–b12) ═════════════════════
  const SQ = { ben: 720, fel: 1120, y: 1010, cart: 1560, cs: .88, sam: 560, hz: 405 };
  const KIT = [SQ.cart + 62 * SQ.cs, SQ.y - 250 * SQ.cs + 2];
  const K1 = {
    cartS: sfxAt('e6_cart', S('b00') - .1, S('b00') + .2),
    fox: Wd('b01', 'fox'), one: Wd('b01', 'one'), who: Wd('b01', 'who'), gotten: Wd('b01', 'gotten'), c500: Wd('b01', '500|five'), kit: Wd('b01', 'kit'),
    loads: Wd('b02', 'loads'), name: S('b03'), me: S('b04'), every: Wd('b04', 'every'), buys: Wd('b04', 'buys'),
    makes: Wd('b05', 'makes'), foryou: Wd('b05', 'for'), you5: Wd('b05', 'you'),
    gulp: sfxAt('e6_gulp', S('b06') - .5, S('b06') - .15), half: Wd('b06', 'half'), two: Wd('b06', 'two'), halfc: Wd('b06', 'half', 1),
    ghost: Wd('b07', 'ghost'), buy: Wd('b07', 'buy'), give: Wd('b07', 'give'), stand1: Wd('b07', 'stand'), cust: Wd('b07', 'customers'), every7: Wd('b07', 'everything'), learn: Wd('b07', 'learn'),
    if2: Wd('b07', 'if', 1), build: Wd('b07', 'build'), give2: Wd('b07', 'give', 1), pebble: Wd('b07', 'pebble'), visor: Wd('b07', 'visor'),
    face: Wd('b08', 'face'), take: Wd('b09', 'take'), wait: S('b10'), throw: Wd('b10', 'throw'), second: Wd('b10', 'second'), ting: sfxAt('ting', S('b10'), S('b10') + 2.9), twice: Wd('b10', 'twice'),
    those: Wd('b11', 'those'), lucky11: Wd('b11', 'lucky'), wearing: Wd('b11', 'wearing'), both: Wd('b11', 'both'),
    fine: S('b12'), pack: sfxAt('e6_pack', S('b12'), S('b12') + .3), enjoy: Wd('b12', 'enjoy'), work: Wd('b12', 'work'), kids: Wd('b12', 'kids'), thinking: Wd('b12', 'thinking'), squeal: sfxAt('cart_squeal', S('b12'), S('b12') + 3.2),
  };
  K1.a2 = K1.who - .3; K1.a3 = S('b02') - .12; K1.a4 = En('b03') + .3; K1.a5 = S('b05') - .12; K1.a6 = S('b06') - .25; K1.a7 = S('b07') - .12;
  K1.a8 = K1.if2 - .3; K1.a9 = S('b09') - .15; K1.a10 = S('b11') - .15; K1.a11 = S('b12') - .22;
  K1.turn = K1.kids - .55; K1.push = K1.kids - .05; K1.gone = S('b13') + .2;
  // Felix's spot: he sidles in for the visors, steps back, then goes round behind his cart and pushes it away
  function felX(t) {
    let x = SQ.fel - 110 * prog(t, K1.wait - .1, K1.wait + .4, Ease.out) + 110 * prog(t, K1.both + .3, K1.both + .9);
    if (t > K1.turn) x = lerp(x, SQ.cart - 280 * SQ.cs - 30, prog(t, K1.turn, K1.push, Ease.io));
    if (t > K1.push) x += cartDX(t);
    return x;
  }
  const cartDX = t => 1100 * Math.pow(lin(t, K1.push, K1.gone), 1.5);
  const squareSet = (c, t, inner) => world(c, [[.35, P('sq_back')], [.75, ''], [1, P('sq_mid') + SETS.squareLive(t) + inner], [1.25, P('sq_front')]]);
  // the cart with the kit on top; the velvet cloth goes back on in a huff
  function cartKit(t) {
    const dx = cartDX(t);
    let s = cart({ x: SQ.cart + dx, y: SQ.y, s: SQ.cs, t, noSwing: true, noPlacard: true, wheelRot: dx * .4 });
    const cl = 1 - prog(t, K1.pack - .1, K1.pack + .35, Ease.out);
    s += PROP.richKit({ x: KIT[0] + dx, y: KIT[1], s: .82, cloth: cl, t });
    return s;
  }
  // everybody at the cart, acted by the line
  function squareCast(t, o = {}) {
    let s = cartKit(t);
    const fx = felX(t);
    // ── Felix
    let fp = 'idle', fm = 'sly', ff = -1, ftilt = 0, fo = {};
    if (t < K1.a3) { fp = 'rub'; fm = 'sly'; fo.tailA = 30 + Math.sin(t * 5) * 14; }
    else if (t < K1.name) { fp = 'spin'; fm = 'happy'; }
    else if (t < K1.me - .1) { fp = 'idle'; fm = 'oops'; fo.sweat = prog(t, K1.name + .6, K1.me); }
    else if (t < K1.a5 + .3) { fp = t > K1.every - .1 ? 'rub' : 'idle'; fm = 'oops'; fo.sweat = .7; ftilt = -6 * prog(t, K1.every, K1.every + .4); }
    else if (t < S('b06') - .2) { fp = 'idle'; fm = 'shock'; fo.sweat = 1; }
    else if (t < K1.a7 + .4) { fp = t < K1.half - .15 ? 'paw' : 'present'; fm = 'panic'; fo.sweat = 1; fo.shudder = .35 * env(t, S('b06'), K1.half, .2, .2); }
    else if (t < K1.wait - .1) { fp = 'idle'; fm = t < K1.pebble ? 'oops' : 'smug'; fo.sweat = t < K1.pebble ? .5 : 0; }
    else if (t < S('b11') + .2) { fm = t < K1.twice + .1 ? 'happy' : 'sly'; fo.visors = t > K1.wait + .2; fp = fo.visors ? 'shrug' : 'paw'; }
    else if (t < K1.fine - .1) { fm = t < K1.both ? 'sly' : 'oops'; fo.visors = t < K1.both + .5; fp = fo.visors ? 'shrug' : 'idle'; ftilt = t > K1.both ? -4 : 0; }
    else if (t < K1.turn) { fm = t < K1.enjoy ? 'shock' : 'smug'; fp = t < K1.pack + .4 ? 'flip' : t < K1.work + .6 ? 'point' : 'idle'; }
    else { ff = 1; fm = 'smug'; fp = 'lean'; ftilt = 6; }
    const fh = hopK(t, K1.fine - .05, 14), fw = t > K1.push ? Math.abs(Math.sin(t * 9)) * 6 : 0;
    const shake = t > K1.thinking - .1 && t < K1.thinking + .7 ? Math.sin((t - K1.thinking) * 30) * 5 : 0;
    const fel = A('felix', t, Object.assign({ x: fx, y: SQ.y + fh.dy - fw, sx: fh.sx, sy: fh.sy, f: ff, pose: fp, mood: fm, tilt: ftilt + shake, look: ff < 0 ? look(fx, -1, SQ.ben, -.15) : [.6, .1] }, fo));
    // ── Benny: the blueprint in hand, taller now
    const sp = speakerAt(t);
    let bp = 'blueprint', bm = 'determined', bl = look(SQ.ben, 1, fx, -.15), bx = SQ.ben, bo = {};
    const step = prog(t, S('b00') + .3, S('b00') + 1.4, Ease.io);
    bx = lerp(SQ.ben - 70, SQ.ben, step);
    if (t < S('b00') + 1.4) bo.sy = 1 + .04 * Math.sin(Math.PI * step);
    if (t > K1.who - .2 && t < S('b02')) bp = 'point';
    if (t >= S('b02') && t < K1.a5) { bm = t > K1.name - .3 ? 'skeptic' : 'happy'; bp = 'idle'; bo.lids = t > K1.name - .3 ? .35 : 0; }
    if (t >= K1.a5 && t < K1.a6) { bm = 'skeptic'; bp = 'idle'; bo.lids = .3; }
    if (t >= K1.a6 && t < K1.a7) { bm = 'skeptic'; bp = 'idle'; }
    if (t >= K1.a7 && t < K1.a8) { bm = 'determined'; bp = t > K1.give - .2 ? 'fingers' : 'idle'; bo.n = t > K1.learn - .1 ? 3 : t > K1.cust - .1 ? 2 : 1; }
    if (t >= K1.a8 && t < K1.a9) { bm = t > K1.pebble - .2 ? 'happy' : 'determined'; bp = t < K1.pebble + .3 ? 'blueprint' : 'idle'; if (t > S('b08')) bl = [-.6, .1]; }
    if (t >= K1.a9 && t < K1.a10) { bm = t < S('b10') ? 'joy' : t < K1.twice + .2 ? 'surprised' : 'skeptic'; bp = t < S('b10') ? 'blueprint' : 'idle'; }
    if (t >= K1.a10 && t < K1.a11) { bm = t < K1.both ? 'happy' : 'joy'; bp = t < K1.those ? 'idle' : t < K1.both + .5 ? 'point' : 'idle'; }
    if (t >= K1.a11) { bm = t < K1.kids ? 'surprised' : 'happy'; bp = t > K1.push + .3 ? 'wave' : 'idle'; bl = t > K1.push ? [.8, -.1] : bl; }
    const bh = t >= K1.a9 && t < S('b10') ? hopK(t, K1.take - .1, 10) : { sx: 1, sy: 1, dy: 0 };
    const plan = { unfold: 1, items: 3, sums: 1 };
    const ben = A('benny', t, Object.assign({ x: bx, y: SQ.y + bh.dy, s: .95, sx: bh.sx, sy: (bo.sy || 1) * bh.sy, pose: bp, mood: bm, look: bl, plan }, bo));
    // ── Sammy and Hazel: beside Benny, watching whoever is talking
    const sm = t >= S('b08') - .1 && t < S('b09') + .3;
    const samLook = sm ? [.9, -.2] : t > K1.a5 && t < K1.a6 ? [-.9, -.1] : look(SQ.sam, 1, sp === 'BENNY' ? bx : fx, -.35);
    const sk = hopK(t, K1.take + .3, 14);
    const sam = A('sammy', t, { x: SQ.sam, y: SQ.y + sk.dy, sx: sk.sx, sy: sk.sy, f: 1, s: 1, pose: sm ? 'raise' : t > K1.push + .3 ? 'raise' : 'idle', mood: sm ? 'sleepy' : t > K1.take ? 'joy' : 'wonder', lid: sm ? .45 : 0, look: samLook, wingA: t > K1.push + .3 ? .5 + .5 * Math.sin(t * 12) : 0 });
    const hzLook = t > K1.a5 && t < K1.a6 ? [.9, -.2] : look(SQ.hz, 1, sp === 'BENNY' ? bx : sp === 'SAMMY' ? SQ.sam : fx, -.3);
    const hzM = t < K1.a4 ? 'happy' : t < K1.a6 ? 'smug' : t < K1.a9 ? 'happy' : t < K1.a10 ? 'joy' : t < K1.both + .3 ? 'happy' : 'joy';
    const hz = A('hazel', t, { x: SQ.hz, y: SQ.y, s: .95, f: 1, pose: 'idle', mood: hzM, look: hzLook, tilt: t > K1.a5 && t < K1.a6 ? 6 : 0 });
    s += hz + sam + ben + fel;
    return s;
  }

  trans(S('b00'), 'leaf', 1.2, { seed: 23 });
  // A1. Wide: back at Felix's cart; Benny steps up, taller now, the blueprint in hand. "Mr. Fox, one question."
  cut(S('b00'), t => {
    const c = kf(t, [[S('b00'), [1060, 650, 1.1]], [K1.fox, [1040, 660, 1.12]], [K1.a2, [1010, 700, 1.18], Ease.sine]]);
    return squareSet(c, t, squareCast(t)) + `<g transform="translate(0 -170)">${FX.segCard('Act Two', "Benny's Berry-ade", lin(t, S('b00') + .25, S('b00') + 3.9))}</g>`;
  });
  // A2. Benny points at the kit: "Who has actually gotten five hundred coins from this kit?"
  cut(K1.a2, t => {
    const c = kf(t, [[K1.a2, [1100, 770, 1.36]], [K1.a3, [1104, 768, 1.38], Ease.sine]]);
    // Benny's question, over his own head (screen space), clear of Felix
    const bub = PROP.thoughtBubble({ x: 555, y: 365, s: 1.4, icon: 'question', p: pop(t, K1.c500 - .1, .5), tail: [-40, 80] });
    const tag = t > K1.c500 ? pill(860, 250, '500 coins?', 40, { k: pop(t, K1.c500, .45), frame: PAL.vermDk }) : '';
    return squareSet(c, t, squareCast(t)) + Gt(0, 0, 1, 0, bub) + tag;
  });
  // A3. "Oh, loads of people!" "Name one."
  cut(K1.a3, t => squareSet(kf(t, [[K1.a3, [868, 800, 1.72]], [K1.a4, [864, 802, 1.78], Ease.sine]]), t, squareCast(t)));
  // A4. Felix, close: a long frozen beat; his eyes dart; "...Me. Every time somebody buys one."
  cut(K1.a4, t => squareSet(kf(t, [[K1.a4, [1374, 800, 2.3]], [K1.a5, [1386, 805, 2.38], Ease.sine]]), t, squareCast(t)));
  // A5. The penny drops: "So the kit makes money... for you." Sammy and Hazel trade a look
  cut(K1.a5, t => squareSet(kf(t, [[K1.a5, [680, 772, 1.44]], [K1.a6, [690, 772, 1.5], Ease.sine]]), t, squareCast(t)));
  // A6. Felix, sweating: "Okay! Okay! Half price! Two and a half coins!" (a fresh tag pops up in his paw)
  cut(K1.a6, t => {
    const c = kf(t, [[K1.a6, [1070, 798, 2.0]], [K1.a7, [1066, 790, 2.1], Ease.sine]]);
    const fx = felX(t), hx = fx - 104, hy = SQ.y - 170;
    let tag = '';
    const p1 = pop(t, K1.half - .15, .4);
    if (p1 > 0) {
      // held up high on a stick, clear of his face
      let g = ln('M0 0V-130', PAL.woodDk, 6) + fl(rr(-150, -256, 300, 130, 14), SH, 'opacity=".2" transform="translate(6 8)"') + fl(rr(-150, -256, 300, 130, 14), PAL.vermDk) + fl(rr(-142, -248, 284, 114, 9), PAL.milk);
      g += T(0, -208, 'HALF PRICE!', 34, { fill: PAL.vermDk, max: 260 });
      const p2 = pop(t, K1.two - .1, .4);
      if (p2 > 0) g += Gt(0, -158, popScale(p2), 0, T(0, 0, '2½ COINS', 38, { fill: INK, max: 260, font: 'Fraunces', weight: 900 }));
      tag = Gt(hx, hy + Math.sin(t * 14) * 3, popScale(p1), -6 + Math.sin(t * 9) * 4, g);
    }
    return squareSet(c, t, squareCast(t) + tag);
  });
  // A7. "Still the same ghost tag. If I buy the kit, I give up a real stand, real customers, and everything I'd learn."
  cut(K1.a7, t => {
    const c = kf(t, [[K1.a7, [1150, 715, 1.26]], [K1.a8, [1165, 708, 1.3], Ease.sine]]);
    const g = ghostLines(t, { x: KIT[0] - 50, y: 612, s: 1.05, string: false, p: lin(t, K1.ghost - .3, K1.ghost + .5), turn: prog(t, K1.give - .4, K1.give + .2), oo: lin(t, K1.ghost, K1.ghost + .9) }, [['A REAL STAND', K1.stand1 - .25], ['REAL CUSTOMERS', K1.cust - .1], ["ALL I'D LEARN", K1.every7]]);
    return squareSet(c, t, squareCast(t) + g);
  });
  // A8. "If I build the stand, I give up... a pebble and a visor." Sammy, deadpan: "A pebble with a FACE."
  cut(K1.a8, t => {
    const c = kf(t, [[K1.a8, [700, 745, 1.45]], [K1.a9, [690, 750, 1.5], Ease.sine]]);
    const gp = lin(t, K1.build - .2, K1.build + .6);
    const g = ghostLines(t, { x: 880, y: 505, s: 1.1, p: gp, turn: prog(t, K1.give2 - .3, K1.give2 + .25), oo: 0, mood: 'smile' }, [['A PEBBLE', K1.pebble - .15], ['AND A VISOR', K1.visor - .2]]);
    // the pebble itself pops up beside Sammy on "face", grinning
    const pb = pop(t, K1.face - .12, .4);
    const peb = pb > 0 ? Gt(SQ.sam + 80, SQ.y - 190 + Math.sin(t * 3) * 4, popScale(pb) * 2.2, -8, PROP.smileyPebble6({ sparkle: pulse(t, K1.face + .2, .3) })) : '';
    return squareSet(c, t, squareCast(t) + g + peb);
  });
  // A9. Benny grins: "I'll take the stand." Felix sidles in with two Lucky Visors: "You'll be twice as lucky!"
  cut(K1.a9, t => {
    const c = kf(t, [[K1.a9, [880, 810, 1.5]], [K1.wait, [885, 810, 1.5]], [K1.a10, [930, 792, 1.58], Ease.sine]]);
    const gl = t > K1.ting - .05 && t < K1.ting + .7 ? FX.star(felX(t) - 86, SQ.y - 200, 14 * Math.sin(Math.PI * (t - K1.ting + .05) / .75), 1, PAL.honeyLit) : '';
    return squareSet(c, t, squareCast(t) + gl);
  });
  // A10. "Mr. Fox, if those visors were lucky, you'd be wearing both of them."
  cut(K1.a10, t => squareSet(kf(t, [[K1.a10, [840, 782, 1.62]], [K1.a11, [850, 778, 1.72], Ease.sine]]), t, squareCast(t)));
  // A11. Wide: "Fine! Enjoy your WORK!" The cloth goes back on; Felix wheels the cart away: "Kids these days. Thinking."
  cut(K1.a11, t => {
    const c = kf(t, [[K1.a11, [1000, 600, 1.06]], [K1.push, [1020, 600, 1.04]], [S('b13'), [1120, 590, 1.0], Ease.sine]]);
    return squareSet(c, t, squareCast(t));
  });

  // ═════════════════════ THE SHOPPING MONTAGE (b13) AND THE EMPTY POUCH (b14-b15) ═════════════════════
  const K2 = {
    c1: sfxAt('clink', S('b13'), S('b13') + .5), c2: sfxAt('clink', S('b13') + 1.2, S('b13') + 1.9), c3: sfxAt('clink', S('b13') + 2.4, S('b13') + 3.1),
    cups: sfxAt('e6_cups', S('b13') + 2.4, S('b13') + 3.4),
    p1: sfxAt('e6_pouch', S('b14') - .1, S('b14') + .25), p2: sfxAt('e6_pouch', S('b14') + .5, S('b14') + .95), moth: sfxAt('e6_moth', S('b14') + .8, S('b14') + 1.55),
    thats: Wd('b15', 'that'),
  };
  K2.m2 = K2.c2 - .45;
  const arcPt = (u, a, b, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(Math.PI * u) * h];
  // a coin hopping out of Benny's pouch into a seller's tin, landing on the clink (the cold open's rewind, played forward)
  function coinHop(t, tc, from, to, h = 130) {
    const u = lin(t, tc - .45, tc); if (u <= 0 || u >= 1) return '';
    const [x, y] = arcPt(u, from, to, h);
    return STYLE.coin(x, y, 11, { spin: t * 14 });
  }
  const landStar = (t, tc, x, y, r = 12) => { const a = t - tc; return a < 0 || a > .45 ? '' : FX.star(x, y, r * Math.sin(Math.PI * a / .45), 1, PAL.honeyLit); };
  // the shopping, piled up in Benny's arms (rig-local, facing right): the basket in his hands, the honey on the berries,
  // ten cups on top; wob sways the pile
  function loadSvg(honey, cups, wob) {
    let g = PROP.berryBasket6({ x: 44, y: -86, s: .6, handle: false });
    if (honey) g += PROP.honeyJar6({ x: 47 + wob * 2, y: -110, s: .55, rot: wob * 3 });
    if (cups) g += Gt(50 + wob * 5, -148, 1, wob * 7, PROP.cupStack6({ n: 10, s: .62 }));
    return g;
  }
  const LOADH = { handF: [14, -96], handN: [74, -98] };
  function crate(x, y, w, h) {
    return fl(rr(x - w / 2 + 8, y - 6, w, 12, 6), SH, 'opacity=".16"') + fl(rr(x - w / 2, y - h, w, h, 5), PAL.woodLit) + fl(rr(x + w * .28, y - h, w * .22, h, 4), PAL.wood)
      + ln(`M${x - w / 2 + 8} ${y - h * .5}H${x + w / 2 - 8}`, PAL.woodDk, 3) + fl(rr(x - w / 2, y - h, w, 7, 3), lit(PAL.woodLit, .15));
  }
  // M1. Ada's co-op on the square: a coin hops into her tin (clink); she tosses Benny a basket of berries
  const M1 = { ben: 660, ada: 895, y: 1012, crA: 1040, crB: 1185 };
  cut(S('b13'), t => {
    const c = kf(t, [[S('b13'), [800, 792, 1.72]], [K2.m2, [812, 788, 1.78], Ease.sine]]);
    const toss0 = K2.c1 + .06, toss1 = toss0 + .5, u = lin(t, toss0, toss1);
    let st = crate(M1.crA, M1.y, 176, 96) + crate(M1.crB, M1.y, 150, 96) + crate(M1.crB, M1.y - 96, 126, 80);
    st += T(M1.crA, M1.y - 38, "ADA'S CO-OP", 22, { fill: BROWN, max: 154 });
    st += PROP.berryBasket6({ x: M1.crA + 46, y: M1.y - 96, s: .72 }) + PROP.tillJar6({ x: M1.crB, y: M1.y - 176, s: .55, n: 3, label: false });
    const b0 = [M1.crA - 34, M1.y - 96], b1 = [M1.ben + 44 * .95, M1.y - 86 * .95];
    if (u <= 0) st += PROP.berryBasket6({ x: b0[0], y: b0[1], s: .72 });
    else if (u < 1) { const [x, y] = arcPt(Ease.sine(u), b0, b1, 150); st += PROP.berryBasket6({ x, y, s: lerp(.72, .57, u), rot: Math.sin(u * Math.PI) * -20 }); }
    const held = u >= 1, ch = hopK(t, toss1 + .02, 8);
    const ben = A('benny', t, Object.assign({ x: M1.ben, y: M1.y + ch.dy, s: .95, sx: ch.sx, sy: ch.sy, pose: held ? undefined : 'idle', mood: held ? 'joy' : 'happy', look: look(M1.ben, 1, held ? M1.ben + 200 : M1.ada, -.2) }, held ? Object.assign({ holdN: loadSvg(0, 0, 0) }, LOADH) : {}));
    const ada = A('ada', t, { x: M1.ada, y: M1.y, s: 1.2, f: -1, pose: t > toss0 - .25 && t < toss1 + .1 ? 'direct' : t > toss1 ? 'proud' : 'idle', look: look(M1.ada, -1, M1.ben, -.3) });
    const coin = coinHop(t, K2.c1, [M1.ben + 8, M1.y - 66], [M1.crB, M1.y - 206], 150) + landStar(t, K2.c1, M1.crB, M1.y - 212);
    return squareSet(c, t, st + ada + ben + coin);
  });
  // M2. Mrs. Turnip at the Trading Post door: the honey (clink), then ten acorn cups (clink) land on the pile, wobbling
  const M2 = { tur: 400, ben: 705, y: 1010, tin: [232, 933] };
  cut(K2.m2, t => {
    const c = kf(t, [[K2.m2, [530, 772, 1.6]], [S('b14'), [556, 766, 1.67], Ease.sine]]);
    const hon0 = K2.c2 + .04, hon1 = hon0 + .42, cup0 = K2.c3 + .02, cup1 = Math.max(cup0 + .22, K2.cups);
    const wob = t > cup1 ? Math.sin((t - cup1) * 13) * Math.max(0, 1 - (t - cup1) / 1.2) : 0;
    const B = (rx, ry) => [M2.ben - rx * .95, M2.y + ry * .95];       // Benny faces left: rig-local to world
    const hand = [M2.tur, M2.y - 68 * .98];
    let hold, fly = '';
    if (t < hon0) hold = PROP.honeyJar6({ y: 20, s: .8 });
    else if (t < cup0) { hold = t > hon1 + .15 ? PROP.cupStack6({ y: 30, n: 10, s: .62 }) : undefined; const u = lin(t, hon0, hon1); if (u < 1) { const [x, y] = arcPt(Ease.sine(u), hand, B(47, -110), 90); fly += PROP.honeyJar6({ x, y, s: lerp(.8, .52, u), rot: u * 20 }); } }
    else { const u = lin(t, cup0, cup1); if (u < 1) { const [x, y] = arcPt(Ease.sine(u), [M2.tur, M2.y - 58], B(50, -148), 110); fly += PROP.cupStack6({ x, y, n: 10, s: lerp(.62, .59, u) }); } }
    let st = PROP.barrel6({ x: M2.tin[0], y: M2.y, s: .55 }) + PROP.tillJar6({ x: M2.tin[0], y: M2.tin[1], s: .5, n: t > K2.c3 ? 5 : t > K2.c2 ? 4 : 3, label: false });
    const tur = A('turnip', t, { x: M2.tur, y: M2.y, s: .98, f: 1, hold, mood: t > K2.c2 - .2 && t < K2.c2 + .6 ? 'joy' : 'happy', look: look(M2.tur, 1, M2.ben, -.3) });
    const sq = 1 - .07 * pulse(t, cup1 + .06, .2);
    const ben = A('benny', t, Object.assign({ x: M2.ben, y: M2.y, s: .95, f: -1, sy: sq, sx: 1 + (1 - sq) * .6, tilt: wob * 4, mood: t > cup1 && t < cup1 + .8 ? 'surprised' : 'joy', look: t > cup1 && t < cup1 + .8 ? [.2, -.9] : look(M2.ben, -1, M2.tur, -.2), holdN: loadSvg(t > hon1, t >= cup1, wob) }, LOADH));
    const coin = coinHop(t, K2.c2, [M2.ben - 8, M2.y - 66], [M2.tin[0], M2.tin[1] - 20], 170) + coinHop(t, K2.c3, [M2.ben - 8, M2.y - 66], [M2.tin[0], M2.tin[1] - 20], 170)
      + landStar(t, K2.c2, M2.tin[0], M2.tin[1] - 50) + landStar(t, K2.c3, M2.tin[0], M2.tin[1] - 50);
    return squareSet(c, t, st + tur + ben + fly + coin);
  });
  // M3. The empty corner where the stand will go, the shopping on the grass: the pouch, upside down, shaken twice;
  // nothing; one moth (as the cold open). Then, to camera: "And THAT'S how I got here." (the camera eases back)
  const M3 = { x: 900, y: 1000, s: .95 };
  cut(S('b14'), t => {
    const c = kf(t, [[S('b14'), [922, 846, 2.05]], [S('b15') - .12, [924, 850, 2.12]], [S('b15') + 1.2, [960, 662, 1.12], Ease.io], [S('b16'), [960, 656, 1.1], Ease.sine]]);
    const shake = .5 * lin(t, K2.p1 - .15, K2.p1 + .15) + .5 * lin(t, K2.p2 - .15, K2.p2 + .15);
    let g = PROP.scrapWood6({ x: 1250, y: 1004, s: .9 }) + PROP.berryBasket6({ x: 735, y: 1004, s: .8 }) + PROP.honeyJar6({ x: 808, y: 1004, s: .8 }) + PROP.cupStack6({ x: 1060, y: 1004, n: 10, s: .8 });
    const mu = lin(t, K2.moth - .05, K2.moth + 1.8);
    const moth = mu > 0 && mu < 1 ? PROP.moth({ x: M3.x + 36 + 320 * mu + 26 * Math.sin(mu * 9), y: M3.y - 124 - 340 * mu + 18 * Math.sin(mu * 13), s: 1.3, t }) : '';
    const b15 = t > S('b15') - .25;
    const h = hopK(t, K2.thats - .05, 10);
    const lk = b15 ? [0, 0] : mu > 0 && mu < 1 ? [.5 + .4 * mu, -.5 - .4 * mu] : [.5, .35];
    const ben = A('benny', t, { x: M3.x, y: M3.y + h.dy, s: M3.s, sx: h.sx, sy: h.sy, pose: b15 ? 'shrug' : 'pouch', shake, mood: b15 ? 'cocky' : t > K2.p2 + .25 ? 'worried' : 'determined', look: lk, lids: !b15 && mu > .9 ? .3 : 0 });
    return world(c, [[.45, P('e6_stand_back')], [1, P('e6_stand') + g + ben + moth]]);
  });

  // ═════════════════════ THE STAND: BUILD, MACHINE, OPENING DAY, MRS. TURNIP (b16-b38) ═════════════════════
  const K3 = {
    saw: sfxAt('e6_saw', S('b16'), S('b16') + .3), h1: sfxAt('hammer', S('b16') + 2.5, S('b16') + 3.4),
    r1: sfxAt('e6_ratchet', S('b18'), S('b18') + .4), r2: sfxAt('e6_ratchet', S('b18') + .8, S('b18') + 1.2),
    pt1: sfxAt('e6_paint', S('b18') + 1.5, S('b18') + 2.2), pt2: sfxAt('e6_paint', S('b18') + 2.45, S('b18') + 2.7), squirt: sfxAt('e6_squirt', S('b18') + 3.5, S('b18') + 4.3),
    ten: Wd('b19', 'ten|10'),
    flip: sfxAt('sign_flip', S('b20'), S('b20') + .4), spark: sfxAt('sparkle', S('b20') + .5, S('b20') + 1), leaf: sfxAt('e6_leaf', S('b21'), S('b21') + .4), chirp: sfxAt('e6_cricket', S('b21') + 1.5, S('b21') + 2.2),
    sixty: Wd('b22', 'sixty|60'), minutes: Wd('b23', 'minutes'), grow: Wd('b24', 'grow'), even24: Wd('b24', 'even'),
    bell: sfxAt('e6_bell', S('b25'), S('b25') + .8), please: Wd('b26', 'please'),
    ratch: sfxAt('e6_ratchet', S('b27') - .1, S('b27') + .2), squeeze: sfxAt('e6_squeeze', S('b27'), S('b27') + .6), pour: sfxAt('e6_pour', S('b27') + 1.5, S('b27') + 2.4), sip: sfxAt('e6_sip', S('b27') + 3, S('b27') + 3.8),
    honest: Wd('b28', 'honest'), not28: Wd('b28', 'not'), snuck: Wd('b28', 'snuck'),
    ching: sfxAt('chaching', S('b29'), S('b29') + .1), earned: Wd('b29', 'earned'),
    cflip: sfxAt('e6_coinflip', S('b30'), S('b30') + .2), gasp: sfxAt('gasp_swoosh', S('b30') + 1, S('b30') + 1.8), catch: sfxAt('catch', S('b30') + 2, S('b30') + 3),
    hazel31: Wd('b31', 'hazel'), bury: Wd('b31', 'bury'),
    course: Wd('b32', 'course'), willow: sfxAt('e6_willow', S('b33'), S('b33') + .3),
    both: Wd('b35', 'both'), ghost35: Wd('b35', 'ghost'), help: Wd('b37', 'help'), amen: Wd('b37', 'amen'),
  };
  K3.b2 = K3.h1 - .45; K3.c2 = K3.pt1 - .3; K3.c3 = K3.pt2 + .75; K3.d1 = S('b20') - .3; K3.d2 = K3.chirp - .25; K3.d3 = S('b22') - .2; K3.e1 = S('b23') - .2;
  K3.f1 = K3.bell + .14; K3.f2 = S('b27') - .25; K3.f3 = K3.pour + .8; K3.f4 = K3.honest + 1.0; K3.f5 = S('b29') - .15; K3.f6 = K3.cflip + .06;
  K3.g1 = S('b31') - .1; K3.g2 = S('b32') - .1; K3.g3 = S('b34') - .1; K3.h1c = S('b35') - .1; K3.h2 = S('b36') - .15; K3.h3 = K3.help - .3; K3.h4 = S('b38') - .25;
  K3.toss = K3.bury - .45;                    // the coin leaves his hand for the till, plinks in on "bury"
  K3.pick = S('b29') - .45;                   // he scoops Mrs. Turnip's coin off the counter
  const KN = lv => PROP.squeezeOMatic6.knob({ x: 1060, y: 830, s: .8, lever: lv });
  const SAMK = KN(1), SAMF = [SAMK[0] + 14 * .8, SAMK[1] - 10 - 102 * .8];   // Sammy perched on the pulled-down knob: his face
  const SAMT = [(SAMF[0] - 1060) / .8, (SAMF[1] - 830) / .8];                  // the squirt's target, machine rig-local
  const buildAt = t => lin(t, S('b16') + .2, S('b17') - .25);
  function machAt(t) {
    const sp = K3.squirt;
    const m = { build: prog(t, S('b18') - .05, K3.r2 + .15, Ease.lin), berries: 1, juice: .35 };
    const lvS = prog(t, sp - .45, sp - .1, Ease.io) * (1 - prog(t, S('b20') - .4, S('b20') - .15, Ease.io));
    const lvT = prog(t, K3.ratch - .12, K3.ratch + .3, Ease.io) * (1 - prog(t, K3.pour + .25, K3.pour + .75, Ease.io));
    m.lever = Math.max(lvS, lvT);
    m.whir = Math.max(env(t, K3.squeeze - .05, K3.pour + .1, .15, .3), .6 * env(t, sp - .2, sp + .3, .1, .2), .6 * Math.max(pulse(t, K3.r1 + .05, .25), pulse(t, K3.r2 + .05, .25)));
    if (t > K3.squeeze) { m.juice = lerp(.35, .8, lin(t, K3.squeeze, K3.pour)) - .45 * lin(t, K3.pour, K3.pour + .9); m.berries = lerp(1, .6, lin(t, K3.squeeze, K3.pour)); }
    m.cup = t > S('b27') - .4 && t < K3.pour + .95;
    m.cupFill = lin(t, K3.pour, K3.pour + .85);
    m.pour = env(t, K3.pour - .05, K3.pour + .85, .08, .12);
    const sq = lin(t, sp - .15, sp + .35);
    if (sq > 0 && sq < 1) m.squirt = { p: sq, tx: SAMT[0], ty: SAMT[1] };
    return m;
  }
  function liveAt(t) {
    const m = machAt(t);
    return {
      sign: t < K3.pt1 - .15 ? 0 : lin(t, K3.pt1 - .15, K3.pt2 + .55),
      shingle: t > S('b20') - .5, open: t > S('b20') - .5 ? 'open' : false, openFrom: 'closed', flip: prog(t, K3.flip - .1, K3.flip + .32, Ease.io),
      bell: { ring: t - K3.bell, press: pulse(t, K3.bell, .12) },
      till: { n: 0, drop: lin(t, K3.bury - .1, K3.bury + .2) },
      machine: m.build > 0 ? m : false,
    };
  }
  function standW(c, t, o = {}) {
    let L = P('e6_stand') + (o.behind || '');
    if (o.build !== undefined) L += E6.standBuild(t, { build: o.build });
    else L += P('e6_stand_rear') + E6.standShelf(t) + (o.keeper || '') + P('e6_stand_front') + E6.standLive(t, o.live || liveAt(t));
    return world(c, [[.45, P('e6_stand_back')], [1, L + (o.front || '')]]);
  }
  const leafAt = t => { const u = lin(t, K3.leaf - .45, K3.leaf + 2.7); return u > 0 && u < 1 ? E6.blowLeaf(u) : null; };
  const bellJ = t => jolt(t, K3.bell + .03, 1);
  const TUR = [590, 1008, .95], HZ = 1250, SAMC = 960, SAME = 1170, GP = 1645;
  const coinOnCounter = [815, 828];
  const flatCoin = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(1 .45)">${STYLE.coin(0, 0, 12, {})}</g>`;
  const flipPath = u => E6.coinFlip(u, [947, 719], [888, 700]);
  // ── the keeper, acted by the line (D1 onward: opening day to the Amen)
  function bennyStand(t) {
    const o = { x: 880, y: 928, s: .9, f: 1, pose: 'idle', mood: 'happy', look: [.3, 0] };
    const L = leafAt(t), j = bellJ(t);
    if (t < S('b21')) { o.pose = t < K3.flip - .1 ? 'lean' : 'excited'; o.mood = 'joy'; o.look = [0, -.1]; }
    else if (t < K3.e1 + .1) {
      o.look = L ? look(880, 1, L.x, .2) : t > K3.chirp - .1 && t < K3.chirp + 1.6 ? [-.6, .7] : [-.4, .15];
      o.mood = t > S('b21') + 2 ? 'worried' : 'happy';
      if (t > S('b22') - .1 && t < En('b22') + .2) o.talk = mouth('BENNY', t) * .35;   // a small, unsure mouth
      o.wilt = t < S('b22') - .1 ? .5 * lin(t, S('b21') + 1, S('b22') - .1) : t < En('b22') + .1 ? lerp(.5, .63, lin(t, S('b22'), K3.sixty + .2)) : lerp(.63, 1, lin(t, En('b22') + .1, En('b22') + 1.1));
    }
    else if (t < K3.bell) { delete o.mood; o.wilt = t < S('b24') ? lerp(1, .6, lin(t, S('b23'), K3.minutes + .3)) : lerp(.6, .35, lin(t, K3.even24, En('b24'))); o.look = t < S('b24') ? [.6, .3] : [.8, .05]; }
    else if (t < S('b27') - .3) { o.mood = t < K3.bell + .5 ? 'surprised' : 'joy'; o.pose = t > S('b26') ? 'excited' : 'idle'; o.look = look(880, 1, TUR[0], -.1); }
    else if (t < K3.pour + .9) { o.pose = 'lever'; const k = KN(machAt(t).lever); o.knob = [(k[0] - 880) / .9, (k[1] - 928) / .9]; o.mood = t < K3.pour - .2 ? 'determined' : 'joy'; o.look = t < K3.pour - .3 ? [.7, -.3] : [.5, .5]; }
    else if (t < K3.pick) { o.mood = 'joy'; o.look = look(880, 1, TUR[0], -.15); o.pose = t < K3.f3 + .4 ? 'lean' : 'idle'; if (t > K3.not28 && t < K3.pick) o.mood = 'excited'; }
    else if (t < S('b29') - .05) { o.handF = [-72, -112]; o.mood = 'surprised'; o.look = [-.6, .5]; }
    else if (t < S('b30') + .05) { o.pose = 'coinUp'; o.coinSpin = t * 1.5; o.mood = t < K3.earned - .25 ? 'surprised' : 'excited'; o.look = [.3, -.8]; }
    else if (t < K3.catch + .6) {
      const u = lin(t, K3.cflip, K3.catch), cp = flipPath(u);
      o.pose = t < K3.cflip + .35 ? 'flip' : t > K3.catch - .3 ? 'catch' : 'idle';
      o.mood = t > K3.gasp - .2 && t < K3.catch ? 'worried' : 'excited';
      o.look = u > 0 && u < 1 ? [clamp((cp.x - 900) / 260, -1, 1), clamp((cp.y - 720) / 280, -1, .2)] : [.2, -.7];
    }
    else if (t < K3.toss + .3) { o.handN = [60, -128]; o.holdN = STYLE.coin(60, -142, 12, { spin: t * 2 }); o.mood = 'cocky'; o.look = look(880, 1, HZ, -.2); }
    else if (t < S('b32')) { o.pose = 'shrug'; o.mood = 'cocky'; o.look = t < K3.bury + .3 ? [-.7, .3] : look(880, 1, HZ, -.2); }
    else if (t < S('b34') - .2) { o.mood = 'happy'; o.look = look(880, 1, HZ, -.1); }
    else if (t < S('b36')) { o.mood = t < S('b35') ? 'surprised' : 'happy'; o.look = t < S('b35') + .4 ? look(880, 1, GP, -.15) : [0, 0]; if (t > S('b35') + .3 && t < K3.ghost35 - .3) o.lids = .2; }
    else if (t < S('b38') - .05) { o.pose = t > S('b36') + .1 ? 'pray' : 'idle'; o.mood = 'pray'; o.look = [0, .5]; }
    else { o.mood = 'joy'; o.pose = 'excited'; o.look = [0, -.1]; }
    if (j.dy) { o.y += j.dy * .6; o.sy = j.sy; o.sx = j.sx; }
    if (t > K3.earned - .15 && t < K3.earned + .45) { const h = hopK(t, K3.earned - .05, 18); o.y += h.dy; o.sx = h.sx; o.sy = h.sy; }
    return o;
  }
  function sammyStand(t) {
    const at = t < K3.f1 - .05 ? SAMC : SAME;
    const o = { x: at, y: 830, s: .8, f: -1, pose: 'idle', mood: 'excited', look: look(at, -1, 880, -.2) };
    const L = leafAt(t), j = bellJ(t);
    if (t < S('b21')) { o.pose = t > K3.flip && t < K3.flip + 1.6 ? 'raise' : 'idle'; o.mood = 'joy'; o.look = [.6, -.1]; }
    else if (t < S('b23') - .25) { o.mood = t < S('b22') ? 'wonder' : 'sad'; o.look = L ? look(at, -1, L.x, .3) : t > K3.chirp - .1 && t < K3.chirp + 1.6 ? [.6, .7] : [.8, .15]; }
    else if (t < K3.f1 - .05) { const pat = t > S('b23') && t < K3.minutes + .5; o.pose = pat && Math.sin((t - S('b23')) * 9) > -.2 ? 'offer' : 'idle'; o.mood = 'joy'; o.lid = .25; o.look = t > S('b24') ? [-.7, -.1] : [.7, .2]; }
    else if (t < S('b27') - .3) { o.mood = 'excited'; o.look = look(at, -1, TUR[0], -.1); }
    else if (t < K3.f3) { o.mood = 'wonder'; o.look = [.6, .2]; }
    else if (t < S('b29')) { o.mood = 'excited'; o.look = look(at, -1, TUR[0], -.2); }
    else if (t < S('b30')) { o.mood = 'joy'; o.look = look(at, -1, 880, -.4); }
    else if (t < K3.catch + .8) { const cp = flipPath(lin(t, K3.cflip, K3.catch)); o.look = [clamp((at - cp.x) / 260, -1, 1), clamp((cp.y - 720) / 280, -1, .2)]; o.mood = t > K3.catch ? 'joy' : 'wonder'; o.pose = t > K3.catch ? 'raise' : 'idle'; }
    else if (t < S('b32')) { o.mood = 'joy'; o.look = look(at, -1, 880, -.2); }
    else if (t < S('b34') - .2) { o.mood = 'wonder'; o.look = [-.7, .1]; }
    else if (t < S('b35')) { o.mood = 'wonder'; o.look = [-.9, 0]; }
    else if (t < S('b36') + .3) { o.mood = 'joy'; o.look = look(at, -1, 880, -.2); }
    else if (t < S('b38') - .05) { o.mood = 'pray'; o.look = [0, .5]; }
    else { o.mood = 'joy'; o.pose = 'raise'; }
    if (j.dy) { o.y += j.dy; o.sx = j.sx; o.sy = j.sy; }
    return o;
  }
  function hazelStand(t) {
    const o = { x: HZ, y: 1000, s: .95, f: -1, pose: 'idle', mood: 'happy', look: look(HZ, -1, 880, -.3) };
    const L = leafAt(t), j = bellJ(t);
    if (t < S('b21')) { o.mood = 'joy'; if (t > K3.flip) { const h = hopK(t, K3.flip + .1, 18); o.y += h.dy; o.sx = h.sx; o.sy = h.sy; } }
    else if (t < S('b23') - .25) { o.mood = t < S('b22') ? 'wonder' : 'worried'; o.look = L ? look(HZ, -1, L.x, .2) : [.8, .1]; }
    else if (t < K3.bell) { o.mood = t < S('b24') ? 'happy' : 'happy'; o.tilt = t > S('b24') ? 6 : 0; o.look = look(HZ, -1, 880, -.25); if (t > S('b24') && t < En('b24')) o.pose = t > K3.even24 - .2 ? 'point' : 'idle'; }
    else if (t < S('b27') - .3) { o.mood = t < K3.bell + .45 ? 'gasp' : 'joy'; o.look = look(HZ, -1, TUR[0], -.1); }
    else if (t < K3.f3) { o.mood = 'wonder'; o.look = [.7, .2]; }
    else if (t < S('b30')) { o.mood = 'happy'; o.look = look(HZ, -1, t < S('b29') ? TUR[0] : 880, -.2); }
    else if (t < K3.catch + .6) { const cp = flipPath(lin(t, K3.cflip, K3.catch)); o.look = [clamp((HZ - cp.x) / 260, -1, 1), clamp((cp.y - 720) / 280, -1, .2)]; if (t > K3.gasp - .15 && t < K3.catch + .2) { o.pose = 'gasp'; o.mood = 'gasp'; } else o.mood = 'happy'; }
    else if (t < S('b32')) { o.mood = 'bright'; o.look = look(HZ, -1, 880, -.2); }
    else if (t < K3.course + .5) {
      o.mood = 'joy'; o.look = look(HZ, -1, 880, -.2);
      const ha = Math.max(0, Math.sin((t - S('b32')) * 11));    // each "ha" bounces her (a laugh a little too loud)
      o.y -= ha * 8; o.sy = 1 + ha * .04; o.tilt = ha * 4;
    }
    else if (t < K3.willow - .1) { o.mood = 'rueful'; o.look = [.5, .1]; }
    else if (t < S('b34') - .15) { o.f = 1; o.mood = 'worried'; o.look = [.8, -.05]; }
    else if (t < S('b36')) { o.mood = t < S('b35') ? 'wonder' : 'happy'; o.look = t < S('b35') ? [-.9, -.05] : look(HZ, -1, 880, -.2); }
    else if (t < S('b38') - .05) { o.pose = t > S('b36') + .35 ? 'pray' : 'idle'; o.mood = 'pray'; o.look = [0, .5]; }
    else { o.mood = 'joy'; }
    if (j.dy) { o.y += j.dy; o.sx = j.sx; o.sy = j.sy; }
    return o;
  }
  function grandpaStand(t) {
    const w = prog(t, K3.willow + .15, S('b34') - .2, Ease.out), x = lerp(2080, GP, w), walking = w > 0 && w < 1;
    const o = { x, y: 1000, s: .58, f: -1, pose: walking ? 'walk' : 'idle', smile: .6, look: look(x, -1, 880, -.15) };
    if (walking) o.y -= Math.abs(Math.sin(t * 8)) * 5;
    if (t > S('b36') + .5 && t < S('b38') - .05) { o.closed = true; o.bow = 1; o.smile = .4; }
    if (t > S('b38') - .05) { o.smile = 1; o.happy = true; }
    return o;
  }
  // everybody at the stand (D1 on): the keeper behind the counter, the rest in front
  function standCast(t, o = {}) {
    let keeper = A('benny', t, bennyStand(t)), front = '';
    if (!o.noSam) front += A('sammy', t, sammyStand(t));
    if (!o.noHz) front += A('hazel', t, hazelStand(t));
    if (t > K3.willow && !o.noGp) front += A('grandpa', t, grandpaStand(t));
    return { keeper, front };
  }

  // B1. The build montage (to the banjo): the stand rises from scrap wood; Benny saws, Sammy flies a board in, Hazel
  // reads the plan and points
  trans(S('b16'), 'fade', .8);
  cut(S('b16'), t => {
    const c = kf(t, [[S('b16'), [960, 612, 1.02]], [K3.b2, [985, 624, 1.07], Ease.sine]]);
    const sawing = t > K3.saw - .2 && t < K3.saw + 2.3, sp = sawing ? (t - K3.saw) * 2 + .25 : .25;
    const ben = A('benny', t, { x: 1455, y: 1000, s: .9, f: -1, pose: 'saw', p: sp, mood: 'determined', look: [.6, .5] });
    let dust = '';
    if (sawing) for (let i = 0; i < 7; i++) { const a = ((t * 1.6 + i / 7) % 1); dust += circ(1380 - i * 4 + Math.sin(i * 3) * 8, 905 + a * 95, 3.5 - a * 1.5, PAL.woodLit, `opacity="${f2(1 - a)}"`); }
    const u = prog(t, S('b16') + .3, K3.b2 - .1, Ease.io), sx = lerp(1260, 700, u), sy = 660 - Math.sin(u * Math.PI) * 60 + Math.sin(t * 9) * 5;
    const plank = Gt(sx - 6, sy + 8, 1, -4 + Math.sin(t * 3) * 3, fl(rr(-80, -8, 160, 16, 3), PAL.woodLit) + fl(rr(-80, 3, 160, 5, 2), PAL.wood));
    const sam = A('sammy', t, { x: sx, y: sy, s: .85, f: -1, pose: 'fly', mood: 'excited', look: [.7, .3] });
    const hz = A('hazel', t, { x: 560, y: 1000, s: .95, f: 1, pose: 'point', mood: 'determined', look: [.6, -.2] });
    return standW(c, t, { build: buildAt(t), front: hz + ben + dust + plank + sam });
  });
  // B2. Benny hammers (three blows on the three hammer hits); Sammy lays a board on the rising top; Hazel checks the plan
  cut(K3.b2, t => {
    const c = kf(t, [[K3.b2, [1010, 772, 1.5]], [S('b17') - .2, [1016, 770, 1.56], Ease.sine]]);
    const hm = t > K3.h1 - .75 && t < K3.h1 + 1.25, hp = hm ? .25 + (t - K3.h1) / .5 : .75;
    const ben = A('benny', t, { x: 1252, y: 1000, s: .9, f: -1, pose: 'hammer', p: hp, mood: 'determined', look: [.7, .45] });
    let puffs = '';
    for (let i = 0; i < 3; i++) { const a = t - (K3.h1 + i * .5); if (a > 0 && a < .35) for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2; puffs += circ(1166 + Math.cos(an) * (10 + a * 90), 900 + Math.sin(an) * (6 + a * 50), 5 * (1 - a / .35), PAL.paper3, `opacity="${f2(.9 * (1 - a / .35))}"`); } }
    const b = buildAt(t), top = lerp(1010, 380, Ease.io(b));
    const sam = A('sammy', t, { x: 820 + Math.sin(t * 1.3) * 14, y: top - 26 + Math.sin(t * 9) * 4, s: .85, f: 1, pose: 'hover', mood: 'joy', look: [.5, .6] });
    const plank = Gt(826, top - 18, 1, 2, fl(rr(-80, -8, 160, 16, 3), PAL.woodLit) + fl(rr(-80, 3, 160, 5, 2), PAL.wood));
    const hz = A('hazel', t, { x: 560, y: 1000, s: .95, f: 1, pose: 'clip', mood: 'determined', look: [.4, .3] });
    return standW(c, t, { build: b, front: hz + ben + puffs + plank + sam });
  });
  // B3. Wide, the stand built (the finished plates take over): far off, Barnaby calls "Measure twice!" Everyone
  // freezes; Benny, mid-swing, grins sheepishly
  cut(S('b17') - .2, t => {
    const c = kf(t, [[S('b17') - .2, [880, 622, 1.04]], [S('b18') - .1, [872, 628, 1.08], Ease.sine]]);
    const bar = A('barnaby', t, { x: 235, y: 925, s: .4, f: 1, pose: t < En('b17') + .25 ? 'point' : 'wave', look: [.5, -.1] });
    const heard = t > S('b17') + .1;
    const ben = A('benny', t, { x: 1252, y: 1000, s: .9, f: -1, pose: heard && t > S('b17') + .7 ? 'think' : 'hammer', p: .75, mood: heard ? 'happy' : 'determined', lids: heard && t > S('b17') + .7 ? .3 : 0, look: heard ? [1, -.1] : [.7, .45] });
    const sam = A('sammy', t, { x: 1040, y: 424, s: .85, f: -1, pose: 'idle', mood: heard ? 'wonder' : 'joy', look: heard ? [.9, .3] : [.3, .6] });
    const hz = A('hazel', t, { x: 560, y: 1000, s: .95, f: heard ? -1 : 1, pose: heard ? 'idle' : 'clip', mood: heard ? 'wonder' : 'determined', look: heard ? [.9, -.1] : [.4, .3] });
    return standW(c, t, { front: bar + hz + ben + sam });
  });
  // C1. The Squeeze-o-Matic goes up part by part (base, frame, press, funnel, wheel, lever); two taps of Benny's hammer
  // on the two ratchet clicks
  cut(S('b18') - .1, t => {
    const c = kf(t, [[S('b18') - .1, [1002, 744, 1.75]], [K3.c2, [1010, 740, 1.82], Ease.sine]]);
    const hm = t > K3.r1 - .45 && t < K3.r2 + .55;
    const keeper = A('benny', t, { x: 880, y: 928, s: .9, pose: hm ? 'hammer' : t < K3.r1 ? 'idle' : 'excited', p: .25 + (t - K3.r1) / .8, mood: hm ? 'determined' : t < K3.r1 ? 'happy' : 'joy', look: [.8, .2] });
    const hz = A('hazel', t, { x: HZ, y: 1000, s: .95, f: -1, pose: 'idle', mood: t > K3.r2 + .3 ? 'joy' : 'wonder', look: [.7, -.2] });
    return standW(c, t, { keeper, front: hz });
  });
  // C2. The sign: Hazel, up on the counter, letters BENNY'S BERRY-ADE with a brush tied to a long pole, in one sweep
  // (the two paint strokes)
  cut(K3.c2, t => {
    const c = kf(t, [[K3.c2, [880, 604, 1.5]], [K3.c3, [886, 600, 1.55], Ease.sine]]);
    const p = lin(t, K3.pt1 - .15, K3.pt2 + .55);
    const hx = 640, hy = 830, hs = .95, reach = [62, -190];
    const paw = [hx + reach[0] * hs, hy + (reach[1] + 6) * hs];
    const tip = [680 + 440 * p + Math.sin(t * 13) * 5 - (1 - prog(t, K3.c2, K3.pt1 - .1)) * 20, 478 + Math.sin(t * 9.5) * 12];
    const a = Math.atan2(tip[1] - paw[1], tip[0] - paw[0]), fer = [tip[0] - Math.cos(a) * 30, tip[1] - Math.sin(a) * 30];
    const pd = `M${f1(paw[0])} ${f1(paw[1])}L${f1(fer[0])} ${f1(fer[1])}`;
    const hz = A('hazel', t, { x: hx, y: hy, s: hs, f: 1, pose: 'paint', stroke: 0, reach, mood: 'determined', look: [.5, -.9] });
    const pole = ln(pd, PAL.woodDk, 9) + ln(pd, PAL.woodLit, 4) + PROP.brush6({ x: fer[0], y: fer[1], rot: a * 180 / Math.PI + 90, col: JUICE }) + circ(paw[0], paw[1], 8, '#c96c3f') + circ(paw[0] - 2, paw[1] - 2, 5, '#db8857');
    const keeper = A('benny', t, { x: 880, y: 928, s: .9, pose: 'idle', mood: 'joy', look: [-.2, -.9] });
    return standW(c, t, { keeper, front: hz + pole });
  });
  // C3. Sammy tests it: he flies in and perches on the lever knob; his weight pulls it down; SPLAT (the squirt); he
  // blinks, licks his beak, and raises a wing: "Mmm! That's a ten out of ten!"
  cut(K3.c3, t => {
    const c = kf(t, [[K3.c3, [962, 684, 1.62]], [K3.d1, [956, 694, 1.7], Ease.sine]]);
    const sp = K3.squirt, land = sp - .5, lv = machAt(t).lever, kp = KN(lv);
    let sx, sy, pose = 'idle';
    if (t < land) { const u = prog(t, K3.c3, land, Ease.out); [sx, sy] = arcPt(u, [650, 560], [kp[0], kp[1] - 10], 70); pose = 'fly'; }
    else { sx = kp[0]; sy = kp[1] - 10; }
    const ld = pulse(t, land + .06, .14), jt = jolt(t, sp + .14, 1.2);
    const hit = t > sp + .12;
    const sam = A('sammy', t, { x: sx, y: sy + jt.dy * .5, s: .8, f: 1, pose: t > K3.ten - .25 ? 'raise' : pose, sx: (1 + ld * .08) * jt.sx, sy: (1 - ld * .1) * jt.sy, mood: !hit ? 'excited' : t < S('b19') - .1 ? 'wonder' : 'joy', look: hit ? [0, 0] : [.8, .5], squirt: lin(t, sp + .1, sp + .22), lick: lin(t, sp + .55, sp + 1.05), lid: hit && t < sp + .45 ? .5 : 0 });
    const keeper = A('benny', t, { x: 880, y: 928, s: .9, pose: hit && t > sp + .5 ? 'excited' : 'idle', mood: !hit ? 'surprised' : 'joy', look: [.6, -.7] });
    const hz = A('hazel', t, Object.assign({ x: HZ, y: 1000, s: .95, f: -1, pose: 'idle', mood: hit ? 'joy' : 'wonder', look: [.7, -.5] }, (() => { const h = hopK(t, sp + .45, 14); return { y: 1000 + h.dy, sx: h.sx, sy: h.sy }; })()));
    return standW(c, t, { keeper, front: hz + sam });
  });
  // D1. Opening day, wide: the OPEN sign flips; Benny beams (sparkle). Then nobody comes: a leaf blows past, and the
  // smile begins to wilt
  cut(K3.d1, t => {
    const c = kf(t, [[K3.d1, [955, 668, 1.22]], [S('b21'), [952, 672, 1.23]], [K3.d2, [930, 700, 1.3], Ease.sine]]);
    const { keeper, front } = standCast(t);
    const L = leafAt(t), leaf = L ? GEO.leaf(L.x, L.y, 2.2, L.rot, PAL.ochre) : '';
    const sp = t > K3.spark - .1 && t < K3.spark + 1.1 ? FX.sparkles(t, 880, 690, 150, 7, 61, PAL.honeyLit) : '';
    return standW(c, t, { keeper, front: front + leaf + sp });
  });
  // D2. Low by the post: a cricket chirps into the quiet; behind, Benny wilts
  cut(K3.d2, t => {
    const c = kf(t, [[K3.d2, [690, 888, 2.0]], [K3.d3, [696, 884, 2.05], Ease.sine]]);
    const { keeper, front } = standCast(t, { noHz: true });
    const cr = A('cricket', t, { x: 585, y: 1006, s: 1.35, f: 1, chirp: env(t, K3.chirp - .05, K3.chirp + 1.0, .1, .25), look: t > K3.chirp + 1.2 ? [-.6, -.3] : [.4, -.2], mood: 'happy' });
    return standW(c, t, { keeper, front: front + cr });
  });
  // D3. Benny, quietly, to himself: "Seventy percent sure. Sixty..."
  cut(K3.d3, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.d3, [900, 802, 1.85]], [K3.e1, [900, 806, 1.95], Ease.sine]]), t, { keeper, front });
  });
  // E1. Sammy pats his arm: "Benny, it's only been four minutes." Hazel: "Good things take time to grow. Even
  // berry-ade." A breath of quiet; DING (everyone jumps)
  cut(K3.e1, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.e1, [1030, 760, 1.42]], [K3.f1, [1040, 764, 1.48], Ease.sine]]), t, { keeper, front });
  });
  // the customer: Mrs. Turnip, acted by the line
  function turnipAt(t) {
    const o = { x: TUR[0], y: TUR[1], s: TUR[2], f: 1, mood: 'happy', look: look(TUR[0], 1, 880, -.3) };
    if (t < K3.please + .15) o.hold = STYLE.coin(0, 0, 14, {});
    else if (t > K3.f3 - .05) o.hold = PROP.acornCup6({ y: 20, s: .8, fill: t < K3.sip ? 1 : lerp(1, .75, lin(t, K3.sip, K3.sip + .5)), straw: true });
    if (t > S('b28') - .1 && t < K3.honest - .6) o.mood = 'joy';
    return o;
  }
  const turnipCoin = t => {
    const u = lin(t, K3.please + .15, K3.please + .55);
    if (u <= 0 || t > K3.pick + .15) return '';
    if (u < 1) { const [x, y] = arcPt(Ease.sine(u), [TUR[0], TUR[1] - 88 * TUR[2]], coinOnCounter, 50); return STYLE.coin(x, y, 12, { spin: t * 10 }); }
    return flatCoin(coinOnCounter[0], coinOnCounter[1] - 2);
  };
  // F1. DING: Mrs. Turnip stands at the counter, holding out a coin: "One cup of your finest, please."
  cut(K3.f1, t => {
    const { keeper, front } = standCast(t);
    const tur = A('turnip', t, turnipAt(t));
    return standW(kf(t, [[K3.f1, [790, 744, 1.32]], [K3.f2, [800, 746, 1.38], Ease.sine]]), t, { keeper, front: front + tur + turnipCoin(t) });
  });
  // F2. The machine, close: Benny pulls the lever (ratchet), it whirs, and a perfect cup fills (pour)
  cut(K3.f2, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.f2, [1015, 792, 1.9]], [K3.f3, [1020, 794, 1.98], Ease.sine]]), t, { keeper, front: front + turnipCoin(t) });
  });
  // F3. Mrs. Turnip sips (sip). "Mmm. That, young man, is the most honest berry-ade I've ever tasted." (a twinkle on
  // "honest")
  cut(K3.f3, t => {
    const { keeper, front } = standCast(t, { noHz: true });
    const tur = A('turnip', t, turnipAt(t));
    const tw = t > K3.honest - .1 && t < K3.honest + .6 ? FX.star(TUR[0] + 40, TUR[1] - 166, 16 * Math.sin(Math.PI * (t - K3.honest + .1) / .7), 1, PAL.honeyLit) : '';
    return standW(kf(t, [[K3.f3, [640, 784, 1.9]], [K3.f4, [648, 786, 1.98], Ease.sine]]), t, { keeper, front: front + tur + turnipCoin(t) + tw });
  });
  // F4. Over her shoulder to Benny, beaming: "Not a drop of water snuck in." He scoops up the coin
  cut(K3.f4, t => {
    const { keeper, front } = standCast(t);
    const tur = A('turnip', t, turnipAt(t));
    return standW(kf(t, [[K3.f4, [780, 742, 1.45]], [K3.f5, [790, 744, 1.5], Ease.sine]]), t, { keeper, front: front + tur + turnipCoin(t) });
  });
  // F5. "My first coin." (chaching) "I EARNED it!" (his voice cracks, and he hops)
  cut(K3.f5, t => {
    const { keeper, front } = standCast(t);
    const gl = t > K3.ching - .05 && t < K3.ching + .9 ? FX.sparkles(t, 880 + 64 * .9, 928 - 286 * .9, 70, 5, 71, PAL.honeyLit) : '';
    return standW(kf(t, [[K3.f5, [900, 700, 1.7]], [K3.f6, [900, 690, 1.78], Ease.sine]]), t, { keeper, front: front + gl });
  });
  // F6. Wide: he flips it in celebration; it sails high and wobbles toward the creek (Hazel gasps); caught at the last
  // second
  cut(K3.f6, t => {
    const { keeper, front } = standCast(t);
    const u = lin(t, K3.cflip, K3.catch), cp = flipPath(u);
    let coin = '';
    if (u > 0 && u < 1) { for (let i = 1; i <= 3; i++) { const q = flipPath(u - i * .025); coin += circ(q.x, q.y, 9 - i * 2, PAL.honeyLit, `opacity="${f2(.5 - i * .12)}"`); } coin += STYLE.coin(cp.x, cp.y, 21 * cp.s, { spin: cp.spin }); }
    return standW(kf(t, [[K3.f6, [935, 575, 1.22]], [K3.g1, [940, 580, 1.25], Ease.sine]]), t, { keeper, front: front + coin });
  });
  // G1. "Relax, Hazel. It's not like I'm gonna bury it." (the coin plinks into the till on "bury": TILL 1)
  cut(K3.g1, t => {
    const { keeper, front } = standCast(t);
    const u = lin(t, K3.toss, K3.bury - .1);
    const coin = u > 0 && u < 1 ? (() => { const [x, y] = arcPt(u, [880 + 60 * .9, 928 - 142 * .9], [770, 660], 90); return STYLE.coin(x, y, 11, { spin: t * 14 }); })() : '';
    return standW(kf(t, [[K3.g1, [1040, 744, 1.42]], [K3.g2, [1046, 744, 1.48], Ease.sine]]), t, { keeper, front: front + coin });
  });
  // G2. Hazel: "Ha ha ha! Of course not!" a little too loud; the smile fades; she glances at the willow by the creek.
  // The camera drifts with her look, and finds Grandpa walking up from the creek
  cut(K3.g2, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.g2, [1165, 705, 1.5]], [K3.willow - .1, [1172, 708, 1.5]], [S('b34') - .2, [1290, 735, 1.55], Ease.io]]), t, { keeper, front });
  });
  // G3. Grandpa, by the bench: "Benny, what made you so sure?"
  cut(K3.g3, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.g3, [1170, 742, 1.3]], [K3.h1c, [1160, 744, 1.34], Ease.sine]]), t, { keeper, front });
  });
  // H1. Benny, settled: "I'm not totally sure. But I looked at both price tags. Even the ghost ones." (the paper tag
  // and the ghost tag hang either side of him; the ghost winks)
  cut(K3.h1c, t => {
    const { keeper, front } = standCast(t);
    const pp = pop(t, K3.both - .1, .5), pg = lin(t, K3.both + .2, K3.both + .9);
    const paper = pp > 0 ? PROP.priceTag6({ x: 680, y: 600 + Math.sin(t * 1.6) * 5, s: .6 * popScale(pp), rot: -6 + Math.sin(t * 1.3) * 3, t }) : '';
    const ghost = pg > 0 ? PROP.ghostPriceTag({ x: 1070, y: 600, s: .62, t, p: pg, oo: 0, mood: t > K3.ghost35 - .05 && t < K3.ghost35 + .6 ? 'wink' : 'smile', string: false }) : '';
    return standW(kf(t, [[K3.h1c, [866, 792, 1.9]], [K3.h2, [866, 796, 1.98], Ease.sine]]), t, { keeper, front: front + paper + ghost });
  });
  // H2. Wide: Benny bows his head; the others do too. "Lord, this stand is Yours."
  cut(K3.h2, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.h2, [1110, 662, 1.18]], [K3.h3, [1100, 666, 1.22], Ease.sine]]), t, { keeper, front });
  });
  // H3. Benny, close, praying: "Help me run it honest and serve folks well. Amen."
  cut(K3.h3, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.h3, [880, 782, 2.0]], [K3.h4, [880, 786, 2.12], Ease.sine]]), t, { keeper, front });
  });
  // H4. All together, heads up: "Amen!"
  cut(K3.h4, t => {
    const { keeper, front } = standCast(t);
    return standW(kf(t, [[K3.h4, [1110, 656, 1.16]], [S('o00'), [1105, 652, 1.18], Ease.sine]]), t, { keeper, front });
  });

  // ═════════════════════ THE OWL'S DEEP DIVE (o00–o13) ═════════════════════
  const K4 = {
    swish: sfxAt('swish', S('o00') + .8, S('o00') + 1.7),
    cost: Wd('o01', 'cost'), who: Wd('o01', 'who'), grown: Wd('o01', 'grown'), sprouts: Wd('o01', 'sprouts'),
    pg2: sfxAt('pages', S('o02'), S('o02') + .2), econ: Wd('o02', 'economist'), famous: Wd('o02', 'famous'), which1: Wd('o02', 'which'), seen1: Wd('o02', 'seen'), not2: Wd('o02', 'not'),
    quill: sfxAt('e6_quill', S('o03'), S('o03') + .3),
    glass: sfxAt('e6_glass', S('o04') + 1, S('o04') + 1.9), onlookers: Wd('o04', 'onlookers'), well: Wd('o04', 'well'), glazier: Wd('o04', 'glazier|glacier'), work4: Wd('o04', 'work'), seen4: Wd('o04', 'seen'),
    not5: Wd('o05', 'not'), shoes: Wd('o05', 'shoes'), book5: Wd('o05', 'book'), turn5: sfxAt('e6_ghost_turn', S('o05') + 2.5, S('o05') + 3.4), town: Wd('o05', 'town'), lost: Wd('o05', 'lost'), good5: Wd('o05', 'good'), look5: Wd('o05', 'look'), unseen: Wd('o05', 'unseen'),
    pg6: sfxAt('pages', S('o06'), S('o06') + .2), century: Wd('o06', 'century'), henry: Wd('o06', 'henry'), lesson: Wd('o06', 'lesson'),
    look6: Wd('o06', 'look'), long6: Wd('o06', 'long'), eff1: Wd('o06', 'effects'), every6: Wd('o06', 'everyone'), not6: Wd('o06', 'not'), just6: Wd('o06', 'just'), short6: Wd('o06', 'short'), eff2: Wd('o06', 'effects', 1), some6: Wd('o06', 'some'),
    eight: Wd('o07', 'eight'), w1: Wd('o07', 'there'), w2: Wd('o07', 'are'), w3: Wd('o07', 'no'), w4: Wd('o07', 'solutions'), w5: Wd('o07', 'there', 1), w6: Wd('o07', 'are', 1), w7: Wd('o07', 'only'), w8: Wd('o07', 'trade'),
    pg9: sfxAt('pages', S('o09'), S('o09') + .2), y1975: Wd('o09', '1975|nineteen'), theres: Wd('o09', "there's|theres"), no9: Wd('o09', 'no'), such: Wd('o09', 'such'), thing: Wd('o09', 'thing'), free9: Wd('o09', 'free'), lunch: Wd('o09', 'lunch'),
    heres: Wd('o11', "here's|heres"), ping: sfxAt('phone_ping', S('o11') + 1, S('o11') + 1.9), app: Wd('o11', 'app$'), ghost11: Wd('o11', 'ghost'), you11: Wd('o11', 'you$'), time11: Wd('o11', 'time'), attention: Wd('o11', 'attention'), data: Wd('o11', 'data'),
    before: Wd('o11', 'before'), click: Wd('o11', 'click'), free11: Wd('o11', 'free', 1), ask: Wd('o11', 'ask'), what11: Wd('o11', 'what'), giving: Wd('o11', 'giving'), cant: Wd('o11', "can't|cant"), see11: Wd('o11', 'see'),
    now: Wd('o12', 'now'), honeybee: Wd('o12', 'honeybee|honey'), every12: Wd('o12', 'every'), flower: Wd('o12', 'flower'), scout: Wd('o12', 'scout|scalp'), home: Wd('o12', 'home'), waggle: Wd('o12', 'waggle'),
    direction: Wd('o12', 'direction'), points: Wd('o12', 'points'), way: Wd('o12', 'way'), length: Wd('o12', 'length'), far: Wd('o12', 'far'), then12: Wd('o12', 'then'), whole: Wd('o12', 'whole'), best: Wd('o12', 'best'),
    wag13: sfxAt('e6_waggle', S('o13'), S('o13') + .2), fall: sfxAt('e6_bookfall', S('o13') + 2, S('o13') + 3.1), mmhm: sfxAt('e6_mmhm', S('o13') + 3, S('o13') + 3.9),
  };
  K4.o2 = S('o01') - .1; K4.o3 = S('o02') - .1; K4.o4 = K4.which1 - .35; K4.o5 = S('o04') - .1; K4.o6 = K4.onlookers - .3; K4.o7 = S('o05') - .1; K4.o8 = K4.town - .35;
  K4.o9 = S('o06') - .1; K4.o10 = K4.look6 - .3; K4.o11 = S('o07') - .1; K4.o12 = S('o09') - .1; K4.o13 = K4.theres - .3; K4.o14 = S('o11') - .1; K4.o15 = K4.you11 - .3;
  K4.o16 = K4.before - .3; K4.o17 = S('o12') - .3; K4.o18 = K4.direction - .3; K4.o19 = K4.then12 - .3; K4.o20 = S('o13') - .1;
  const OWL = [960, 846, 1.2];
  function owlAt(t) {
    const o = { pose: 'idle', mood: 'happy', look: [0, 0] };
    if (t < K4.swish + .7) { o.sheet = t < K4.swish - .15 ? 1 : 0; o.sheetOff = lin(t, K4.swish - .15, K4.swish + .6); o.pose = t > K4.swish - .3 ? 'gesture' : 'idle'; if (t > K4.swish + .2) o.mood = 'joy'; }
    else if (t < S('o02')) { o.pose = t > K4.cost - .3 && t < K4.who - .2 ? 'gesture' : t < K4.grown - .2 ? (t > K4.who - .2 ? 'present' : 'idle') : t < K4.sprouts - .2 ? 'point' : 'wink'; o.tilt = t > K4.who - .2 && t < K4.grown - .3 ? -8 : 0; o.look = t > K4.grown - .2 && t < K4.sprouts - .2 ? [-.5, -.1] : t > K4.sprouts - .2 ? [.4, -.1] : [0, 0]; }
    else if (t < S('o04')) { o.pose = t > K4.pg2 - .1 && t < K4.famous ? 'book' : t < S('o03') ? 'present' : 'book'; o.look = [.6, -.1]; }
    else if (t < S('o06')) { o.pose = t > K4.town - .2 && t < K4.good5 ? 'gesture' : t > K4.look5 - .2 ? 'point' : 'present'; o.look = [.6, -.1]; if (t > K4.lost - .2 && t < K4.good5) o.mood = 'stern'; }
    else if (t < S('o07')) { o.pose = t > K4.pg6 - .1 && t < K4.lesson + .3 ? 'book' : 'present'; o.look = [.6, -.1]; }
    else if (t < S('o09')) { o.pose = t > K4.w1 - .2 ? 'point' : 'present'; o.look = [.7, -.2]; }
    else if (t < S('o11')) { o.pose = t > K4.pg9 - .1 && t < K4.y1975 + .6 ? 'book' : 'present'; o.look = [.6, -.1]; }
    else if (t < S('o12')) { o.pose = t > K4.before - .2 ? 'gesture' : t > K4.ghost11 - .2 ? 'point' : 'present'; o.look = [.7, -.1]; if (t > K4.what11 - .1) { o.pose = 'idle'; o.tilt = 6; } }
    else { o.pose = 'idle'; o.mood = t > K4.fall && t < K4.mmhm ? 'surprised' : t > K4.mmhm ? 'joy' : 'happy'; o.look = [.2, .6]; }
    return o;
  }
  const heapAt = t => { const u = lin(t, K4.swish + .55, K4.swish + .8); return u > 0 ? PROP.ghostSheet6({ x: 1330, y: lerp(720, 846, Ease.in(u)), s: .9, heap: 1, t }) : ''; };
  function libW(c, t, o = {}) {
    const owl = o.owl !== undefined ? o.owl : A('owl', t, Object.assign({ x: OWL[0], y: OWL[1], s: OWL[2] }, owlAt(t), o.owlO || {}));
    return world(c, [[.8, P('lib_back')], [1, (o.behind || '') + owl + P('lib_desk') + heapAt(t) + (o.desk || '')]]);
  }
  const CARDCAM = [1400, 600, 1.2];   // the Owl at the left third, a card at the right
  // a cream storybook page (Bastiat's illustration; no figures)
  const page = (inner) => `<rect width="1920" height="1080" fill="#f3e8d0"/>` + `<rect x="34" y="34" width="1852" height="1012" rx="18" fill="none" stroke="${PAL.ochre}" stroke-width="5"/>` + `<rect x="50" y="50" width="1820" height="980" rx="12" fill="none" stroke="${PAL.ochreLit}" stroke-width="2"/>` + inner;

  trans(S('o00'), 'leaf', 1.2, { seed: 31 });
  // O1. The library: Professor Hoot in a ghost sheet with two eyeholes; she whips it off (swish)
  cut(S('o00'), t => {
    const c = kf(t, [[S('o00'), [960, 566, 1]], [K4.o2, [960, 584, 1.07], Ease.sine]]);
    return libW(c, t) + `<g transform="translate(0 -160)">${FX.segCard("The Owl's Deep Dive", 'That Which Is Not Seen', lin(t, S('o00') + .3, K4.o2 - .1))}</g>`;
  });
  // O2. "What did that choice REALLY cost? Whooo wants to find out?" Oaks / Sprouts
  cut(K4.o2, t => {
    const c = kf(t, [[K4.o2, [960, 612, 1.5]], [K4.o3, [980, 616, 1.6], Ease.sine]]);
    let over = '';
    if (t > K4.grown - .1) over += pill(560, 240, 'Oaks: grown-ups & big kids', 40, { k: inOut(t, K4.grown - .1, K4.o3 - .35), icon: acornIc, max: 620 });
    if (t > K4.sprouts - .1) over += pill(1350, 380, 'Sprouts: a dancing bee is coming!', 38, { k: inOut(t, K4.sprouts - .1, K4.o3 - .35), icon: sproutIc, frame: PAL.mossDk, max: 760 });
    return libW(c, t) + over;
  });
  // O3. "In 1850, the French economist Frédéric Bastiat wrote a famous essay..." (the book flies in on the pages)
  cut(K4.o3, t => {
    const c = kf(t, [[K4.o3, [1080, 602, 1.35]], [K4.o4, [1070, 598, 1.42], Ease.sine]]);
    const u = prog(t, K4.pg2 - .15, K4.pg2 + .45, Ease.out);
    const book = u > 0 ? bookCover(lerp(2200, 1400, u), 480 + Math.sin(t * 1.2) * 5, .95, lerp(20, -3, u), { title: ['That Which', 'Is Seen, and', 'That Which', 'Is Not Seen'], size: 44, author: 'FRÉDÉRIC BASTIAT', year: '1850', col: PAL.slateDk }) : '';
    const chip = t > K4.econ - .2 ? pill(1400, 870, 'French economist', 36, { k: pop(t, K4.econ - .2, .45), frame: PAL.slate }) : '';
    return libW(c, t) + book + chip + (t > K4.famous && t < K4.famous + 1.4 ? FX.sparkles(t, 1400, 420, 220, 6, 21, PAL.honeyLit) : '');
  });
  // O4. The title, in two halves, as she says it: SEEN (the eye) and NOT SEEN (the ghost tag); then the source card
  // and the quill
  cut(K4.o4, t => {
    const c = kf(t, [[K4.o4, CARDCAM], [K4.o5, [1410, 598, 1.24], Ease.sine]]);
    const p = inOut(t, K4.o4 + .05, K4.o5 - .3, .5);
    let inner = '';
    const pa = pop(t, K4.seen1 - .4, .45), pb = pop(t, K4.not2 - .3, .45);
    if (pa > 0) inner += Gt(-250, -40, popScale(pa), 0, Gt(0, -64, 1.6, 0, eyeIc()) + T(0, 60, 'That Which', 40, { max: 440 }) + T(0, 112, 'Is Seen', 44, { fill: PAL.tealDk, max: 440, font: 'Fraunces' }));
    if (pb > 0) inner += Gt(250, -40, popScale(pb), 0, Gt(0, -64, 1.6, 0, ghostIc(t)) + T(0, 60, 'That Which', 40, { max: 440 }) + T(0, 112, 'Is Not Seen', 44, { fill: PAL.plum, max: 440, font: 'Fraunces' }));
    inner += `<path d="M0 -150V150" stroke="${PAL.ochre}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity="${f2(pb)}"/>`;
    const qp = pop(t, K4.quill - .2, .5);
    const book = qp > 0 ? Gt(1560, 846, popScale(qp), 0, PROP.oldBook6({ open: 1, quill: true })) : '';
    return libW(c, t, { desk: book }) + card(1250, 400, 1100, 430, inner, p) + sourceCard(t, S('o03'), S('o04') - .25, 'Frédéric Bastiat', '“That Which Is Seen, and That Which Is Not Seen,” 1850');
  });
  // the window's baked 10 px 'GLAZIER' tin label is below the 28 px floor: paint it out and mark the tin with a coin
  // (O6 names the tin in a 30 px pill)
  const tinFix = (x, y, s) => Gt(x, y, s, 0, fl(rr(238, 207, 44, 27, 0), PAL.greyL) + fl(rr(282, 207, 19, 27, 0), PAL.grey) + STYLE.coin(268, 218, 11, {}));
  // O5. The storybook: a shop window; a stray ball flies in and cracks the pane (glass). No figures
  cut(K4.o5, t => {
    const k = lerp(1.5, 1.58, lin(t, K4.o5, K4.o6));
    const bw = E6.brokenWindow({ x: 960, y: 540, s: k, t, ball: lin(t, K4.glass - .62, K4.glass + .93), crack: prog(t, K4.glass, K4.glass + .14), ghosts: 0 }) + tinFix(960, 540, k);
    return page(bw);
  });
  // O6. A new pane goes in (glazier), three coins drop into the glazier's tin (work); a balloon from off frame: "Well,
  // at least the glazier gets work!" That's what is SEEN
  cut(K4.o6, t => {
    const bw = E6.brokenWindow({ x: 1240, y: 520, s: 1.12, t, ball: 0, crack: 1, pane: prog(t, K4.glazier - .5, K4.glazier + .3), coins: lin(t, K4.work4 - .15, K4.work4 + .7), ghosts: 0 }) + tinFix(1240, 520, 1.12);
    const bl = balloon(470, 330, 660, 250, ['Well, at least the', 'glazier gets work!'], 46, pop(t, K4.well - .15, .45), -80, 560, { italic: true });
    const tin = t > K4.work4 - .2 ? pill(1540, 838, 'the glazier’s tin', 30, { k: pop(t, K4.work4 - .2, .45), frame: PAL.slate }) : '';
    const seen = t > K4.seen4 - .3 ? pill(470, 760, 'That’s what is seen.', 44, { k: pop(t, K4.seen4 - .3, .45), icon: eyeIc(), frame: PAL.tealDk, max: 620 }) : '';
    return page(bw + tin + bl + seen);
  });
  // O7. "But Bastiat asks: what is NOT seen? The shoes, or the book, the shopkeeper would have bought with that money."
  // (the unbought shoes and book float up, each with its ghost tag; the tags turn on "shoes" and "book")
  cut(K4.o7, t => {
    // the window slides over from where O6 left it, making room for what is not seen
    const mv = prog(t, K4.o7 + .15, K4.not5 + .25, Ease.io), wx = lerp(1240, 560, mv), wsc = lerp(1.12, .95, mv);
    const bw = E6.brokenWindow({ x: wx, y: 520, s: wsc, t, ball: 0, crack: 1, pane: 1, coins: 1, ghosts: 0 }) + tinFix(wx, 520, wsc);
    const ps = lin(t, K4.shoes - .5, K4.shoes + .2), pb = lin(t, K4.book5 - .5, K4.book5 + .2);
    let g = '';
    if (ps > 0) g += Gt(0, (1 - Ease.out(ps)) * 60, 1, 0, PROP.shoes6({ x: 1250, y: 800 + Math.sin(t * 2) * 6, s: 1.6, ghost: true })) + PROP.ghostPriceTag({ x: 1250, y: 560, s: .82, t, p: ps, turn: prog(t, K4.turn5 - .1, K4.turn5 + .35), text: ['SHOES'], oo: 0, string: false });
    if (pb > 0) g += Gt(0, (1 - Ease.out(pb)) * 60, 1, 0, PROP.oldBook6({ x: 1630, y: 830 + Math.sin(t * 2 + 1) * 6, s: 1.3, ghost: true })) + PROP.ghostPriceTag({ x: 1630, y: 560, s: .82, t: t + 1, p: pb, turn: prog(t, K4.book5, K4.book5 + .4), text: ['A BOOK'], oo: 0, string: false });
    const ns = t > K4.not5 - .25 ? pill(1440, 240, 'What is not seen?', 44, { k: pop(t, K4.not5 - .25, .45), icon: ghostIc(t), frame: PAL.plum, max: 620 }) : '';
    return page(bw + g + ns);
  });
  // O8. Back with Hoot: SEEN, the glazier's work; NOT SEEN, the shoes or the book. "The town isn't richer. It's lost
  // a window." "Good economists look for the unseen."
  cut(K4.o8, t => {
    const c = kf(t, [[K4.o8, CARDCAM], [K4.o9, [1410, 598, 1.24], Ease.sine]]);
    const p = inOut(t, K4.o8 + .05, K4.o9 - .3, .5);
    let inner = Gt(-250, -130, 1, 0, Gt(-130, 0, 1, 0, eyeIc()) + T(40, 14, 'SEEN', 40, { fill: PAL.tealDk, anchor: 'start' })) + Gt(250, -130, 1, 0, Gt(-160, 0, 1, 0, ghostIc(t)) + T(0, 14, 'NOT SEEN', 40, { fill: PAL.plum, anchor: 'start' }));
    inner += T(-250, -40, 'the glazier’s work', 36, { max: 440, weight: 800 }) + T(250, -40, 'the shoes, or the book', 36, { max: 440, weight: 800 });
    inner += `<path d="M0 -170V10" stroke="${PAL.ochre}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/><path d="M-480 40H480" stroke="${PAL.ochre}" stroke-width="2.4" opacity=".7"/>`;
    const a = inOut(t, K4.town - .2, K4.good5 - .2, .4), b = pop(t, K4.look5 - .3, .45);
    if (a > 0) inner += Gt(0, 110, popScale(a), 0, T(0, 0, 'The town isn’t richer.', 46, { fill: INK, font: 'Fraunces', max: 900 }) + T(0, 58, 'It’s lost a window.', 38, { fill: BROWN, weight: 800, max: 900 }));
    if (b > 0) inner += Gt(0, 126, popScale(b), 0, T(0, 0, 'Look for the unseen.', 54, { fill: PAL.vermDk, font: 'Fraunces', max: 900 }));
    return libW(c, t) + card(1250, 400, 1100, 460, inner, p);
  });
  // O9. "A century later, Henry Hazlitt made this the heart of his little classic, Economics in One Lesson"
  cut(K4.o9, t => {
    const c = kf(t, [[K4.o9, [1080, 602, 1.35]], [K4.o10, [1070, 598, 1.42], Ease.sine]]);
    const u = prog(t, K4.pg6 - .15, K4.pg6 + .45, Ease.out);
    const book = u > 0 ? bookCover(lerp(2200, 1400, u), 480 + Math.sin(t * 1.2) * 5, .95, lerp(20, 3, u), { title: ['Economics', 'in One', 'Lesson'], size: 58, author: 'HENRY HAZLITT', year: '1946', col: PAL.tealDk }) : '';
    const chip = t > K4.century - .2 ? pill(1400, 870, 'A century later', 36, { k: pop(t, K4.century - .2, .45), frame: PAL.slate }) : '';
    return libW(c, t) + book + chip;
  });
  // O10. His one lesson, word by word: "Look at the long-run effects on everyone, not just the short-run effects on some."
  const Q6 = [['Look', K4.look6], ['at', K4.look6 + .06], ['the', K4.long6 - .1], ['long-run', K4.long6, 1], ['effects', K4.eff1], ['on', K4.eff1 + .22], ['everyone,', K4.every6, 1],
    ['not', K4.not6], ['just', K4.just6], ['the', K4.short6 - .12], ['short-run', K4.short6, 1], ['effects', K4.eff2], ['on', K4.eff2 + .26], ['some.', K4.some6, 1]];
  cut(K4.o10, t => {
    const c = kf(t, [[K4.o10, [1020, 540, 1.3]], [K4.o11, [1030, 536, 1.36], Ease.sine]]);
    const p = inOut(t, K4.o10 + .1, K4.o11 - .3, .5);
    let inner = spokenLines(t, -740, -34, Q6, [[0, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12, 13]], 48, 62);
    inner += T(740, 74, '— the heart of Hazlitt’s Economics in One Lesson, 1946', 28, { anchor: 'end', fill: PAL.tealDk, weight: 800, italic: true, max: 900 });
    return libW(c, t) + card(960, 836, 1620, 220, inner, p);
  });
  // O11. "Thomas Sowell summed it up in eight words:" the quotation writes itself, word by word, counted 1 to 8; then
  // the source card
  const SOW = [['There', 'w1'], ['are', 'w2'], ['no', 'w3'], ['solutions.', 'w4'], ['There', 'w5'], ['are', 'w6'], ['only', 'w7'], ['trade-offs.', 'w8']];
  cut(K4.o11, t => {
    const c = kf(t, [[K4.o11, CARDCAM], [K4.o12, [1410, 598, 1.24], Ease.sine]]);
    const p = inOut(t, K4.o11 + .05, K4.o12 - .3, .5);
    let inner = '';
    const sz = 62, gap = textW(' ', sz, 'Fraunces', 800);
    [[0, 4, -30], [4, 8, 110]].forEach(([a, b, y]) => {
      const ws = SOW.slice(a, b), wds = ws.map(([w]) => textW(w, sz, 'Fraunces', 800)), tot = wds.reduce((q, v) => q + v, 0) + gap * (ws.length - 1);
      let x = -tot / 2;
      ws.forEach(([w, key], i) => {
        const tw = K4[key], k = lin(t, tw - .05, tw + .25), cx = x + wds[i] / 2;
        if (k > 0) inner += wipe(x - 4, y - sz, wds[i] + 12, sz * 1.3, k, T(cx, y, w, sz, { font: 'Fraunces', weight: 800, fill: (a + i) === 3 || (a + i) === 7 ? PAL.vermDk : INK }));
        if (k > 0) inner += Gt(cx, y - sz - 20, popScale(pop(t, tw - .05, .35)), 0, circ(0, 0, 21, PAL.tealDk) + T(0, 10, String(a + i + 1), 28, { fill: PAL.milk }));
        x += wds[i] + gap;
      });
    });
    const hd = t > K4.eight - .3 ? pill(0, -180, 'Thomas Sowell: eight words', 36, { k: pop(t, K4.eight - .3, .45), frame: PAL.slate }) : '';
    return libW(c, t) + card(1250, 420, 1120, 440, hd + inner, p) + sourceCard(t, S('o08'), S('o09') - .25, 'Thomas Sowell', 'A Conflict of Visions, 1987');
  });
  // O12. "And Milton Friedman popularized a phrase that became the title of his 1975 book"
  cut(K4.o12, t => {
    const c = kf(t, [[K4.o12, [1080, 602, 1.35]], [K4.o13, [1070, 598, 1.42], Ease.sine]]);
    const u = prog(t, K4.pg9 - .15, K4.pg9 + .45, Ease.out);
    const book = u > 0 ? bookCover(lerp(2200, 1400, u), 480 + Math.sin(t * 1.2) * 5, .95, lerp(20, -3, u), { title: ['There’s No', 'Such Thing as', 'a Free Lunch'], size: 46, author: 'MILTON FRIEDMAN', year: '1975', col: PAL.plumDk || PAL.plum }) : '';
    return libW(c, t) + book;
  });
  // O13. "There's no such thing as a free lunch." A lunch tray slides onto the desk; a ghost tag rises off the sandwich
  // and turns: SOMEONE PAID FOR IT. Then the source card
  const Q9 = [['“There’s', K4.theres], ['no', K4.no9, 1], ['such', K4.such], ['thing', K4.thing], ['as', K4.thing + .3], ['a', K4.free9 - .1], ['free', K4.free9, 1], ['lunch.”', K4.lunch, 1]];
  cut(K4.o13, t => {
    const c = kf(t, [[K4.o13, [960, 700, 1.5]], [K4.o14, [960, 708, 1.56], Ease.sine]]);
    const u = prog(t, K4.o13, K4.o13 + .7, Ease.out);
    const tray = PROP.lunchTray6({ x: lerp(1900, 960, u), y: 872, s: 1.25, t });
    const gp = lin(t, K4.free9 - .2, K4.free9 + .5);
    const tag = gp > 0 ? PROP.ghostPriceTag({ x: 1250, y: 650, s: .8, t, p: gp, turn: prog(t, K4.lunch + .3, K4.lunch + .8), text: ['SOMEONE', 'PAID FOR IT'], oo: 0, string: false }) : '';
    const qp = inOut(t, K4.theres - .3, K4.o14 - .3, .45);
    const q = card(960, 150, 1240, 140, spokenLines(t, 0, 16, Q9, [[0, 1, 2, 3, 4, 5, 6, 7]], 50, 60, { anchor: 'middle', font: 'Fraunces' }), qp);
    return libW(c, t, { desk: tray + tag }) + q + sourceCard(t, S('o10'), S('o11') - .25, 'Milton Friedman', 'There’s No Such Thing as a Free Lunch, 1975');
  });
  // the "free" app's phone (drawn here at a readable size): tap 0..1 presses the FREE tile
  function phone(x, y, tap) {
    let g = fl(rr(-150, -270, 300, 540, 40), PAL.slateDk) + fl(rr(-134, -236, 268, 450, 14), '#eaf4f2') + circ(0, 246, 11, PAL.slate);
    const cols = [PAL.coral, PAL.honey, PAL.sage, PAL.plumLit, PAL.tealLit, PAL.rose];
    [[-80, -170], [0, -170], [80, -170], [-80, 96], [0, 96], [80, 96]].forEach(([tx, ty], i) => g += fl(rr(tx - 30, ty - 30, 60, 60, 14), cols[i]));
    const sc = 1 - Math.sin(clamp(tap) * Math.PI) * .12;
    g += Gt(0, -38, sc, 0, fl(rr(-86, -76, 172, 150, 30), PAL.gold) + FX.star(0, -28, 18, 1, PAL.milk) + fl(rr(-72, 14, 144, 48, 12), PAL.verm) + T(0, 50, 'FREE', 36, { fill: PAL.milk, max: 124 }));
    g += T(0, 190, 'Get it FREE!', 34, { fill: PAL.slateDk, max: 240 });
    return Gt(x, y, 1, 0, g);
  }
  // O14. "Oaks, here's your application. That 'free' app on your phone? It has a ghost tag."
  cut(K4.o14, t => {
    const c = kf(t, [[K4.o14, CARDCAM], [K4.o15, [1410, 598, 1.24], Ease.sine]]);
    const ph = pop(t, K4.o14 + .1, .5), tap = lin(t, K4.ping - .15, K4.ping + .2);
    const oak = t > K4.heres - .2 ? pill(560, 150, 'Oaks: your application', 40, { k: inOut(t, K4.heres - .2, K4.o15 + 9), icon: acornIc, max: 620 }) : '';
    const gp = lin(t, K4.ghost11 - .35, K4.ghost11 + .45);
    const tag = gp > 0 ? PROP.ghostPriceTag({ x: 1480, y: 380, s: 1.4, t, p: gp, oo: lin(t, K4.ghost11, K4.ghost11 + .9) }) : '';
    return libW(c, t) + Gt(1020, 640, popScale(ph), 0, phone(0, 0, tap)) + tag + oak;
  });
  // O15. "You pay with your time, your attention, and often your data." The tag turns and fills in, word by word
  cut(K4.o15, t => {
    const c = kf(t, [[K4.o15, [1410, 598, 1.24]], [K4.o16, [1420, 596, 1.28], Ease.sine]]);
    const tag = ghostLines(t, { x: 1480, y: 380, s: 1.4, turn: prog(t, K4.time11 - .45, K4.time11 - .05), oo: 0 }, [['TIME', K4.time11 - .05], ['ATTENTION', K4.attention - .05], ['DATA', K4.data - .05]]);
    const oak = pill(560, 150, 'Oaks: your application', 40, { k: 1, icon: acornIc, max: 620 });
    return libW(c, t) + phone(1020, 640, 0) + tag + oak;
  });
  // O16. "Before you click 'free,' ask: what am I giving up that I can't see?"
  const Q11a = [['Before', K4.before], ['you', K4.before + .1], ['click', K4.click], ['FREE,', K4.free11, 1], ['ask:', K4.ask]];
  const Q11b = [['What', K4.what11], ['am', K4.what11 + .18], ['I', K4.what11 + .3], ['giving', K4.giving, 1], ['up', K4.giving + .14, 1], ['that', K4.giving + .38], ['I', K4.cant - .12], ['can’t', K4.cant], ['see?', K4.see11, 1]];
  cut(K4.o16, t => {
    const c = kf(t, [[K4.o16, CARDCAM], [K4.o17, [1412, 598, 1.25], Ease.sine]]);
    const p = inOut(t, K4.o16 + .05, K4.o17 + 2, .5);
    let inner = spokenLines(t, 0, -70, Q11a, [[0, 1, 2, 3, 4]], 46, 60, { anchor: 'middle' });
    inner += spokenLines(t, 0, 30, Q11b, [[0, 1, 2, 3, 4], [5, 6, 7, 8]], 60, 76, { anchor: 'middle', font: 'Fraunces' });
    const g = PROP.ghostPriceTag({ x: 1250, y: 760, s: .6, t, p: lin(t, K4.what11 - .2, K4.what11 + .5), oo: 0, mood: 'smile', string: false });
    return libW(c, t) + card(1250, 400, 1100, 400, inner, p) + g;
  });

  // ── Sprouts: the honeybees' waggle dance (the meadow plate; a straw skep hive; simple bees, Bea stars) ──
  function skep(x, y, s) {
    let g = fl(rr(-140, -10, 280, 18, 6), PAL.woodDk) + fl(rr(-140, -10, 280, 6, 3), PAL.wood);
    for (let i = 0; i < 6; i++) { const w = 124 - i * i * 3.6, yy = -14 - i * 30; g += fl(rr(-w, yy - 28, 2 * w, 32, 16), i % 2 ? PAL.ochreLit : PAL.honey) + ln(`M${-w + 14} ${yy - 12}H${w - 14}`, PAL.ochre, 2.4, 'opacity=".6"'); }
    g += fl(rr(-10, -198, 20, 16, 6), PAL.ochre) + fl('M-24 -12Q-24 -50 0 -50Q24 -50 24 -12Z', '#5a3420');
    return Gt(x, y, s, 0, g);
  }
  function bee(x, y, s, f, t, seed = 0) {
    const w = Math.abs(Math.sin(t * 50 + seed));
    let g = `<ellipse cx="-4" cy="-12" rx="10" ry="${f1(4 + 4 * w)}" fill="#eef4ee" opacity=".85" transform="rotate(-28 -4 -12)"/>`;
    g += fl(ellD(0, 0, 16, 11), PAL.gold) + `<path d="M-6 -10V10M2 -11V11" stroke="#4e3626" stroke-width="4"/>` + circ(14, -2, 7, '#4e3626') + circ(16, -4, 2, PAL.milk);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s * f)} ${f2(s)})">${g}</g>`;
  }
  const bloom = (x, y, r, col) => ln(`M${x} ${y + r * 3}V${y + r}`, PAL.mossDk || PAL.moss, 5) + GEO.leaf(x - 4, y + r * 2.2, .5, -50, PAL.sage) + GEO.flower(x, y, r, col, { center: PAL.honey });
  const BEST = [430, 930], SKEP = [1560, 1012];
  const meadowFlowers = () => [[520, 900, 22, PAL.coralLit], [760, 930, 24, PAL.milk], [980, 900, 22, PAL.plumLit], [1180, 940, 20, PAL.ochreLit], [300, 960, 20, PAL.tealLit]].map(([x, y, r, col]) => bloom(x, y, r, col)).join('')
    + [[BEST[0] - 60, BEST[1]], [BEST[0], BEST[1] - 30], [BEST[0] + 60, BEST[1] + 10], [BEST[0] - 20, BEST[1] + 40], [BEST[0] + 40, BEST[1] - 60]].map(([x, y], i) => bloom(x, y, 26, [PAL.coral, PAL.rose, PAL.coralLit, PAL.plumLit, PAL.rose][i])).join('');
  // O17. "And now, Sprouts! A honeybee can't visit every flower. So scout bees come home and do a waggle dance!"
  trans(K4.o17, 'leaf', 1.0, { seed: 37 });
  cut(K4.o17, t => {
    const c = kf(t, [[K4.o17, [800, 800, 1.3]], [K4.home - .6, [860, 800, 1.32]], [K4.home + .6, [1280, 800, 1.36], Ease.io], [K4.o18, [1300, 800, 1.38], Ease.sine]]);
    const stops = [[K4.o17 + .1, [420, 760]], [K4.honeybee, [520, 860]], [K4.every12 + .1, [760, 885]], [K4.flower + .3, [980, 860]], [K4.home + .3, [1470, 880]]];
    let bx = stops[0][1][0], by = stops[0][1][1];
    for (let i = 0; i < stops.length - 1; i++) { const [ta, a] = stops[i], [tb, b] = stops[i + 1]; if (t >= ta && t < tb) { const u = Ease.io((t - ta) / (tb - ta)); [bx, by] = arcPt(u, a, b, 60); } if (t >= tb) [bx, by] = b; }
    const dancing = t > K4.waggle - .5, wg = dancing ? E6.waggleAt((t - K4.waggle + .5) / 1.6) : null;
    if (wg) { bx = 1470 + wg.x * .5; by = 880 + wg.y * .5; }
    const bea = A('bea', t, { x: bx, y: by + 30, s: .85, f: wg ? (Math.cos(wg.rot * Math.PI / 180) >= 0 ? 1 : -1) : 1, pose: t > K4.home + .3 && !dancing ? 'wave' : 'hover', tilt: wg && wg.waggle ? Math.sin(t * 40) * 10 : 0 });
    let watchers = '';
    if (t > K4.home) for (let i = 0; i < 3; i++) watchers += bee(1660 + i * 34, 900 - i * 40 + Math.sin(t * 3 + i) * 6, .9, -1, t, i);
    const sp = t > K4.now - .3 ? pill(560, 160, 'Sprouts!', 44, { k: inOut(t, K4.now - .3, K4.every12), icon: sproutIc, frame: PAL.mossDk }) : '';
    return world(c, [[1, P('meadow') + meadowFlowers() + skep(SKEP[0], SKEP[1], .9) + watchers + bea]]) + sp;
  });
  // O18. "The direction of the dance points the way, and the length of the waggle tells how far." (a honeycomb
  // diagram: the straight waggle run points at the flowers; its length is the distance)
  cut(K4.o18, t => {
    const p = inOut(t, K4.o18 + .05, K4.o19 + 2, .5);
    let inner = '';
    for (let r = 0; r < 5; r++) for (let q = 0; q < 12; q++) { const hx = -660 + q * 120 + (r % 2) * 60, hy = -260 + r * 104; let d = ''; for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; d += (k ? 'L' : 'M') + f1(hx + Math.cos(a) * 60) + ' ' + f1(hy + Math.sin(a) * 60); } const hv = hash(r * 31 + q * 7); inner += `<path d="${d}Z" fill="${hv > .72 ? PAL.honey : PAL.honeyLit}" fill-opacity="${hv > .72 ? .8 : .62}" stroke="${PAL.ochre}" stroke-width="3" stroke-opacity=".7"/>`; }
    const ang = -24, run0 = [-440, 150], runL = 420, ca = Math.cos(ang * Math.PI / 180), sa = Math.sin(ang * Math.PI / 180), run1 = [run0[0] + ca * runL, run0[1] + sa * runL];
    inner += Gt(560, -190, 1, 0, [[-50, 10], [10, -20], [60, 20]].map(([x, y], i) => bloom(x, y, 26, [PAL.coral, PAL.rose, PAL.plumLit][i])).join(''));
    const u = ((t - K4.o18) / 1.7) % 1, wg = E6.waggleAt(u);
    const dx = wg.x * 1.75, dy = wg.y * 1.75, mx = (run0[0] + run1[0]) / 2, my = (run0[1] + run1[1]) / 2;
    const bxx = mx + dx * ca - dy * sa, byy = my + dx * sa + dy * ca;
    inner += ln(`M${f1(run0[0])} ${f1(run0[1])}L${f1(run1[0])} ${f1(run1[1])}`, PAL.woodDk, 9, 'opacity=".75" stroke-dasharray="4 14"');
    inner += Gt(bxx, byy + 40, .9, 0, CH.bea({ t, pose: 'hover', f: Math.cos((wg.rot + ang) * Math.PI / 180) >= 0 ? 1 : -1, tilt: wg.waggle ? Math.sin(t * 40) * 12 : 0, blink: blinkOf('bea', t) }));
    const pa = lin(t, K4.points - .3, K4.points + .5);
    if (pa > 0) inner += drawOn(`M${f1(run1[0] + 20)} ${f1(run1[1] - 10)}L480 -180`, PAL.vermDk, 7, pa) + (pa >= 1 ? fl('M480 -180l-30 2l16 24Z', PAL.vermDk) : '') + pill(140, -150, 'points the way', 36, { k: pop(t, K4.points - .2, .45), frame: PAL.vermDk, rot: -6 });
    const pl = lin(t, K4.length - .2, K4.length + .6);
    if (pl > 0) { const o1 = [run0[0] - sa * 60, run0[1] + ca * 60], o2 = [o1[0] + ca * runL * pl, o1[1] + sa * runL * pl]; inner += ln(`M${f1(o1[0])} ${f1(o1[1])}L${f1(o2[0])} ${f1(o2[1])}`, PAL.tealDk, 7) + circ(o1[0], o1[1], 8, PAL.tealDk) + (pl >= 1 ? circ(o2[0], o2[1], 8, PAL.tealDk) : ''); }
    if (t > K4.far - .3) inner += pill(-140, 250, 'how far', 36, { k: pop(t, K4.far - .3, .45), frame: PAL.tealDk, rot: -6 });
    return page(card(960, 520, 1560, 760, inner, p));
  });
  // O19. "Then the whole hive spends its time on the very best flowers!" (the bees stream from the skep to the best patch)
  cut(K4.o19, t => {
    const c = kf(t, [[K4.o19, [1000, 770, 1.1]], [K4.o20, [960, 780, 1.14], Ease.sine]]);
    const n = Math.round(14 * lin(t, K4.whole - .3, K4.whole + 1.2));
    let bees = '';
    for (let i = 0; i < n; i++) { const u = ((t * .35 + i / 14) % 1), [x, y] = arcPt(u, [SKEP[0] - 40, SKEP[1] - 150], [BEST[0], BEST[1] - 40], 220 + (i % 3) * 30); bees += bee(x, y + Math.sin(t * 6 + i) * 8, .9, -1, t, i); }
    const sp = t > K4.best - .2 && t < K4.best + 1.4 ? FX.sparkles(t, BEST[0], BEST[1] - 30, 120, 6, 43, PAL.honeyLit) : '';
    const bea = A('bea', t, { x: BEST[0] + 120, y: BEST[1] - 60 + Math.sin(t * 2) * 8, s: .85, f: -1, pose: t > K4.best - .2 ? 'wave' : 'hover' });
    return world(c, [[1, P('meadow') + meadowFlowers() + skep(SKEP[0], SKEP[1], .9) + bees + bea + sp]]);
  });
  // O20. Back on the library desk: Bea waggle-dances with gusto; a big book falls flat on her; a muffled "mm-hm" and a
  // thumbs-up from underneath
  trans(K4.o20, 'fade', .5);
  cut(K4.o20, t => {
    const c = kf(t, [[K4.o20, [1000, 700, 1.85]], [S('k00'), [1004, 706, 1.92], Ease.sine]]);
    const posAt = tt => { const w = E6.waggleAt((tt - K4.wag13) / 1.5); return [1040 + w.x * .9, 846 + w.y * .25, w]; };
    const [lx, ly] = posAt(K4.fall);
    const p = lin(t, K4.fall - .45, K4.fall + .19);
    let desk = '';
    if (p < .7) { const [x, y, w] = t < K4.wag13 ? [1040, 846, { rot: 0, waggle: 0 }] : posAt(t); desk += A('bea', t, { x, y: y - 10, s: .8, f: Math.cos(w.rot * Math.PI / 180) >= 0 ? 1 : -1, pose: 'hover', tilt: w.waggle ? Math.sin(t * 40) * 12 : 0 }); }
    if (p > 0) desk += PROP.bookFall6({ x: lx, y: 846, s: 1, p, thumb: lin(t, K4.mmhm - .1, K4.mmhm + .3), t });
    return libW(c, t, { desk });
  });
})();
