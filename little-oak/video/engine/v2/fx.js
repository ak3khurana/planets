// v2/fx.js: folk-modern art style (style 2): the FX cards and graphics (fx.js FX.*: parchment, badges, segment cards, verse, vocab, source, think, wipes, sparkles) and the icons (ICON.*).
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mixC = STYLE.mix, lune = STYLE.lune, pat = STYLE.pat;
  const { rect, poly, fill, split } = GEO;
  const acornV = GEO.acorn, leafV = GEO.leaf;
  /* ═══════════════════════════════════════════════════════════════════════════
     PRINTED CARDS. Every text card keeps the style-1 box, positions and font sizes (the shots fit text to them);
     only the drawing changes: a cream paper face, a flat coloured frame band carrying the Little Oak key (meander)
     with acorn knots at the corners, a bevel (lit top/left, shade bottom/right), a thin ochre rule, and a flat
     offset shadow instead of a blurred one. No outlines anywhere. Text is ink, deep brown or deep teal on cream
     (WCAG AA). Content a shot puts inside a card is recoloured to the style-2 palette and loses its black outlines.
     ═══════════════════════════════════════════════════════════════════════════ */
  const C = {
    face: PAL.milk, face2: PAL.paper, frame: PAL.tealDk, wood: PAL.woodDk, key: PAL.honeyLit, rule: PAL.ochre,
    shadow: '#3a2117', ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', verm: PAL.vermDk,
  };
  const KEY_U = 14.4, KEY_H = 16;   // one key of the band pattern (frame band thickness 16)
  EXTRA_DEFS.push(() =>
    // the Little Oak key band (one inward square spiral per tile), drawn along a band whose top edge is y=0
    `<pattern id="stFxKey" patternUnits="userSpaceOnUse" width="${KEY_U}" height="${KEY_H}"><path d="M1.2 12.6V3.6H11.8V10.2H4.9V6.9H8.6" stroke="${C.key}" stroke-width="1.9" fill="none" stroke-linecap="square" stroke-linejoin="miter"/></pattern>` +
    `<radialGradient id="stFxVig" cx=".5" cy=".5" r=".75"><stop offset=".58" stop-color="#3a2117" stop-opacity="0"/><stop offset="1" stop-color="#3a2117" stop-opacity=".42"/></radialGradient>`);

  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const tx = (x, y, s, o = {}) => txt(x, y, s, Object.assign({}, o, { stroke: false }));
  // a run of keys along a band of length len starting at the current origin, x along the band, y into it
  function keyRun(len, T, op = .9) {
    const k = T / KEY_H, n = Math.floor(len / (KEY_U * k));
    if (n < 1) return '';
    const m = (len - n * KEY_U * k) / 2;
    return `<g transform="translate(${f1(m)} 0) scale(${f2(k)})"><rect width="${f1(n * KEY_U)}" height="${KEY_H}" fill="url(#stFxKey)" opacity="${op}"/></g>`;
  }
  // corner knot: a cream disc with an acorn
  const knot = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${PAL.milk}"/>` + lune(x, y, r, r, 330, 150, PAL.paper2) + acornV(x, y + r * .12, r / 70, { col: PAL.ochre, cap: PAL.woodDk });
  // the printed frame of a card centred on (0,0), size w x h, drawn INSIDE that box. o: col, T, r, face, shadow, knots, keys
  function frameCard(w, h, o = {}) {
    const F = o.col || C.frame, T = o.T || 16, r = o.r === undefined ? 14 : o.r, x0 = -w / 2, y0 = -h / 2;
    const outer = rr(x0, y0, w, h, r);
    let s = '';
    if (o.shadow !== false) s += `<path d="${rr(x0 + 8, y0 + 10, w, h, r)}" fill="${C.shadow}" opacity=".22"/>`;
    s += fill(outer, F);
    // bevel: the bottom and right bands a shade darker, joined on the diagonals
    s += split(outer, poly([[w / 2 + 2, y0 - 2], [w / 2 + 2, h / 2 + 2], [x0 - 2, h / 2 + 2], [x0 + T, h / 2 - T], [w / 2 - T, h / 2 - T], [w / 2 - T, y0 + T]]), dk(F, .2));
    // a lit hairline along the outer top edge
    s += split(outer, rect(x0, y0, w, 3), lit(F, .18));
    if (o.keys !== false && T >= 10) {
      const lw = w - 2 * T, lh = h - 2 * T, op = o.keyOp || .8;
      s += `<g transform="translate(${f1(x0 + T)} ${f1(y0)})">${keyRun(lw, T, op)}</g>`;
      s += `<g transform="translate(${f1(w / 2 - T)} ${f1(h / 2)}) rotate(180)">${keyRun(lw, T, op)}</g>`;
      s += `<g transform="translate(${f1(x0)} ${f1(h / 2 - T)}) rotate(-90)">${keyRun(lh, T, op)}</g>`;
      s += `<g transform="translate(${f1(w / 2)} ${f1(y0 + T)}) rotate(90)">${keyRun(lh, T, op)}</g>`;
    }
    // the paper face and its ochre rule
    s += fill(rr(x0 + T, y0 + T, w - 2 * T, h - 2 * T, Math.max(2, r - T + 4)), o.face || C.face);
    s += `<path d="${rr(x0 + T - 1.2, y0 + T - 1.2, w - 2 * T + 2.4, h - 2 * T + 2.4, Math.max(2, r - T + 5))}" fill="none" stroke="${o.rule || C.rule}" stroke-width="3"/>`;
    if (o.knots !== false && T >= 10) { const kr = T * .82, kx = w / 2 - T / 2, ky = h / 2 - T / 2; s += knot(-kx, -ky, kr) + knot(kx, -ky, kr) + knot(-kx, ky, kr) + knot(kx, ky, kr); }
    return s;
  }
  // style-1 colours a shot may use inside a card, mapped to the style-2 palette (all keep AA contrast on the cream face)
  const RECOL = {
    '#2a86b8': C.teal, '#2f6b8f': PAL.slate, '#3f7f86': C.teal, '#2a7a4a': PAL.mossDk, '#c4553d': PAL.vermDk, '#c43b3b': PAL.verm,
    '#7ab85a': PAL.sage, '#5f9a45': PAL.moss, '#9ad06a': PAL.sageLit, '#5f9a3c': PAL.moss, '#f2c23a': PAL.gold, '#e0a82a': PAL.ochre,
    '#e85a3a': PAL.coral, '#4f9ad0': PAL.teal, '#c9961e': PAL.ochreDk, '#ffd84a': PAL.honeyLit, '#f2a83a': PAL.ochre, '#e07a6a': PAL.coral,
    '#fff7e2': PAL.milk, '#fbf1d6': PAL.milk, '#fff7e6': PAL.milk,
  };
  const lum = h => { const [r, g2, b] = STYLE.rgb(h); return (.2126 * r + .7152 * g2 + .0722 * b) / 255; };
  const OUTRE = new RegExp(`\\sstroke="${OUT}"(\\s+stroke-width="[^"]*")?`, 'g');
  function restyleInner(s) {
    if (!s) return '';
    // filled shapes lose their storybook outline (lines drawn with fill="none" keep their stroke)
    // pale filled shapes (which would vanish on the cream face) keep a soft ochre edge instead
    s = s.replace(/<(path|circle|rect|ellipse|polygon)\b[^>]*>/g, el => {
      if (!el.includes(`stroke="${OUT}"`)) return el;
      const m = /\sfill="(#[0-9a-fA-F]{6}|url[^"]*)"/.exec(el);
      if (!m) return el;
      return m[1][0] === '#' && lum(m[1]) > .82 ? el.replace(`stroke="${OUT}"`, `stroke="${PAL.ochreLit}"`) : el.replace(OUTRE, '');
    });
    return s.replace(/(fill|stroke|stop-color)="(#[0-9a-fA-F]{6})"/g, (m, a, c) => { const n = RECOL[c.toLowerCase()]; return n ? `${a}="${n}"` : m; });
  }

  // ───────── parchment card ─────────
  FX.parch = (x, y, w, h, inner, p, o = {}) => {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p));
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)}) rotate(${o.rot || 0})" opacity="${f2(o.op === undefined ? 1 : o.op)}">${frameCard(w, h, o._frame || {})}${o._raw ? inner : restyleInner(inner)}</g>`;
  };

  // ───────── vocabulary card: icon + WORD + definition (same text boxes as style 1) ─────────
  FX.vocab = (x, y, word, def, icon, p, o = {}) => {
    const w = o.w || 620, lines = wrap(def, o.wrap || 30), h = 186 + lines.length * 40;
    const cx = -w / 2 + 92, cy = -h / 2 + 92;
    // the icon sits on a folk seal: a paper disc with a ring of ochre dots
    let inner = `<circle cx="${cx}" cy="${cy}" r="62" fill="${o.iconBg ? mixC(o.iconBg, PAL.paper2, .6) : PAL.paper2}"/>` + lune(cx, cy, 62, 62, 320, 140, dk(PAL.paper2, .07));
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; inner += `<circle cx="${f1(cx + Math.cos(a) * 55)}" cy="${f1(cy + Math.sin(a) * 55)}" r="2.2" fill="${PAL.ochre}"/>`; }
    inner += `<g transform="translate(${cx} ${cy})">${restyleInner(icon)}</g>`;
    inner += tx(-w / 2 + 178, -h / 2 + 76, o.kicker || 'NEW WORD', { size: 28, font: 'Nunito', anchor: 'start', fill: C.teal, ls: 3, max: w - 222 });
    inner += tx(-w / 2 + 176, -h / 2 + 128, word, { size: 60, anchor: 'start', fill: o.wordCol || C.title });
    // a dotted ochre rule under the word
    const rx0 = -w / 2 + 180, rx1 = w / 2 - 44;
    inner += `<path d="M${f1(rx0)} ${f1(-h / 2 + 150)}H${f1(rx1)}" stroke="${PAL.ochre}" stroke-width="3.2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`;
    lines.forEach((ln, i) => inner += tx(-w / 2 + 44, -h / 2 + 192 + i * 40, ln, { size: 34, font: 'Nunito', weight: 800, anchor: 'start', fill: C.ink }));
    return FX.parch(x, y, w, h, inner, p, Object.assign({}, o, { _raw: true }));
  };

  // ───────── "THINK!" prompt: a folk cloud with a countdown of acorns ─────────
  FX.think = (x, y, prompt, p, frac, o = {}) => {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p * 1.6));
    const lines = prompt.split('\n').flatMap(l => wrap(l, 22));
    const w = 560, h = 190 + lines.length * 52;
    let s = `<g transform="translate(${x} ${y}) scale(${f2(k)})">`;
    let cl = ''; const n = 14;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, cx = Math.cos(a) * w * .46, cy = Math.sin(a) * h * .44, r = 62 + (i % 3) * 10; cl += `M${f1(cx - r)} ${f1(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
    cl += `M${f1(-w * .47)} 0a${f1(w * .47)} ${f1(h * .45)} 0 1 0 ${f1(w * .94)} 0a${f1(w * .47)} ${f1(h * .45)} 0 1 0 ${f1(-w * .94)} 0`;
    const tx1 = o.tail === 'left' ? -w * .48 : w * .5, tx2 = o.tail === 'left' ? -w * .58 : w * .6;
    // flat cast shadow, the cloud, a shade band under its scallops and a lit band over the top ones
    s += `<g transform="translate(9 11)" fill="${C.shadow}" opacity=".18"><path d="${cl}"/><circle cx="${f1(tx1)}" cy="${f1(h * .55)}" r="20"/><circle cx="${f1(tx2)}" cy="${f1(h * .7)}" r="11"/></g>`;
    s += fill(cl, PAL.milk) + split(cl, rect(-w, h * .5, 2 * w, h), PAL.paper2) + split(cl, rect(-w, h * .58, 2 * w, h), dk(PAL.paper2, .06));
    s += `<circle cx="${f1(tx1)}" cy="${f1(h * .55)}" r="20" fill="${PAL.milk}"/>` + lune(tx1, h * .55, 20, 20, 330, 150, PAL.paper2);
    s += `<circle cx="${f1(tx2)}" cy="${f1(h * .7)}" r="11" fill="${PAL.milk}"/>` + lune(tx2, h * .7, 11, 11, 330, 150, PAL.paper2);
    // a ring of small ochre seeds just inside the cloud edge (printed trim)
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; s += `<circle cx="${f1(Math.cos(a) * w * .5)}" cy="${f1(Math.sin(a) * h * .5)}" r="2.4" fill="${PAL.ochreLit}"/>`; }
    // THINK! in deep coral with an offset honey print
    s += tx(3, -h * .5 + 101, 'THINK!', { size: 58, fill: PAL.honeyLit }) + tx(0, -h * .5 + 98, 'THINK!', { size: 58, fill: C.verm });
    lines.forEach((ln, i) => s += tx(0, -h * .5 + 158 + i * 50, ln, { size: 42, font: 'Nunito', weight: 900, fill: C.ink }));
    const n2 = o.count || 3;
    for (let i = 0; i < n2; i++) { const on = frac < (n2 - i) / n2; const ax = (i - (n2 - 1) / 2) * 74, ay = h * .5 - 34; s += `<g opacity="${on ? 1 : .28}">${acornV(ax, ay, .5)}</g>`; }
    return s + `</g>`;
  };

  // ───────── lower-third source card ─────────
  FX.source = (lines, p) => {
    if (p <= 0) return '';
    const inn = prog(p, 0, .12, Ease.out5), out = prog(p, .9, 1, Ease.in);
    const w = Math.max(...lines.map(l => l.length)) * 17 + 190, h = 48 + lines.length * 40;
    const x = lerp(-(w + 120), 0, inn) - out * (w + 120);
    const card = rr(40, 878, w, h, 14);
    let s = `<g transform="translate(${f1(x)} 0)"><path d="${rr(48, 888, w, h, 14)}" fill="${C.shadow}" opacity=".2"/>`;
    s += fill(card, C.frame) + split(card, rect(40, 878 + h - 8, w + 4, 12), dk(C.frame, .2)) + split(card, rect(40 + w - 8, 870, 12, h + 12), dk(C.frame, .2));
    // the cream face to the right of the coloured block, with the ochre rule
    s += fill(rr(172, 886, w - 140, h - 16, 6), C.face) + `<path d="${rr(170.8, 884.8, w - 137.6, h - 13.6, 7)}" fill="none" stroke="${C.rule}" stroke-width="3"/>`;
    // the block: a key run down its inner edge, an open book and the label
    s += `<g transform="translate(160 ${878 + h - 6}) rotate(-90)">${keyRun(h - 12, 12, .8)}</g>`;
    const by = 900 + lines.length * 14;
    s += `<g transform="translate(100 ${by})">` + fill('M-28 -18Q-14 -24 0 -18V20Q-14 14 -28 20Z', PAL.milk) + fill('M28 -18Q14 -24 0 -18V20Q14 14 28 20Z', PAL.paper2) +
      `<path d="M-22 -9H-7M-22 -1H-7M-22 7H-9M7 -9H22M7 -1H22M7 7H19" stroke="${PAL.woodLit}" stroke-width="2.6"/>` + fill('M-2 -18H2V24L0 20L-2 24Z', PAL.coral) + `</g>`;
    s += tx(100, by + 46, 'SOURCE', { size: 18, font: 'Nunito', fill: PAL.milk, ls: 2 });
    lines.forEach((ln, i) => s += tx(196, 918 + i * 40, ln, { size: i === 0 ? 30 : 27, font: 'Nunito', weight: i === 0 ? 900 : 700, anchor: 'start', fill: i === 0 ? C.ink : C.brown, italic: i === 1 }));
    return s + `</g>`;
  };

  // ───────── scripture card: word-by-word highlight, reference, oak-sprig corners ─────────
  const sprig = (x, y, sx, sy) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sx * 1.25} ${sy * 1.25})">` + leafV(-4, 6, .42, -62, PAL.sage) + leafV(14, -8, .38, -14, PAL.moss) + acornV(18, 16, .2) + `</g>`;
  FX.verse = (x, y, w, text, ref, p, hl, o = {}) => {
    if (p <= 0) return '';
    text = smartQ(text);
    const size = o.size || 52, maxc = o.wrap || Math.floor(w / (size * .46));
    const lines = wrap(text, maxc);
    const h = lines.length * size * 1.22 + 150 + (o.kid ? 70 : 0);
    const litC = o.lit || '#5b2a14', dimC = o.dim || '#9c8268';
    let inner = '';
    const total = text.split(' ').length; let wi = 0;
    lines.forEach((ln, i) => {
      const ws = ln.split(' ');
      let lineSvg = `<text x="0" y="${f1(-h / 2 + 96 + i * size * 1.22)}" text-anchor="middle" font-family="IM Fell English" font-size="${size}">`;
      ws.forEach((wd, j) => { const on = hl === undefined ? 1 : clamp((hl * total - wi) * 1.5); wi++; lineSvg += `<tspan fill="${on > .5 ? litC : dimC}">${esc(wd)}${j < ws.length - 1 ? ' ' : ''}</tspan>`; });
      inner += lineSvg + `</text>`;
    });
    inner += tx(0, h / 2 - (o.kid ? 108 : 40), '— ' + ref, { size: 34, font: 'Fraunces', weight: 700, fill: C.teal, italic: true });
    if (o.kid) inner += tx(0, h / 2 - 40, o.kid, { size: 30, font: 'Nunito', weight: 800, fill: C.ink });
    // oak sprigs in the four corners (where style 1 had gold flourishes)
    const ax = w / 2 - 44, ay = h / 2 - 40;
    inner += sprig(-ax, -ay, 1, 1) + sprig(ax, -ay, -1, 1) + sprig(-ax, ay, 1, -1) + sprig(ax, ay, -1, -1);
    return FX.parch(x, y, w, h, inner, p, Object.assign({}, o, { _raw: true }));
  };

  // ───────── virtue spotlight medallion: a folk rosette with sun rays ─────────
  FX.badge = (x, y, kicker, title, p, t) => {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p)), spin = (t || 0) * 12;
    const fit = (str, maxW, size, ls = 0) => Math.min(size, maxW / (str.length * (.68 + ls / size)));
    let s = `<g transform="translate(${x} ${y}) scale(${f2(k)})">`;
    // rays: alternating long and short triangles, honey and ochre (turning slowly)
    let ra = '', rb = '';
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r2 = i % 2 ? 262 : 292, wd = .1; const d = `M${f1(Math.cos(a - wd) * 200)} ${f1(Math.sin(a - wd) * 200)}L${f1(Math.cos(a) * r2)} ${f1(Math.sin(a) * r2)}L${f1(Math.cos(a + wd) * 200)} ${f1(Math.sin(a + wd) * 200)}Z`; if (i % 2) rb += d; else ra += d; }
    s += `<g transform="rotate(${f2(spin)})">${fill(ra, PAL.honeyLit)}${fill(rb, lit(PAL.ochre, .3))}</g>`;
    // scalloped rosette edge, lit upper left / shade lower right
    let sc = `M-204 0a204 204 0 1 0 408 0a204 204 0 1 0 -408 0`;
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, cx = Math.cos(a) * 204, cy = Math.sin(a) * 204; sc += `M${f1(cx - 15)} ${f1(cy)}a15 15 0 1 0 30 0a15 15 0 1 0 -30 0`; }
    s += fill(sc, PAL.ochre) + split(sc, poly([[-240, 240], [240, -240], [240, 240]]), PAL.ochreDk) + split(sc, poly([[-240, -240], [120, -240], [-240, 120]]), PAL.ochreLit);
    // the teal ring with a key band and four acorn knots, then the cream disc
    s += `<circle r="193" fill="${C.frame}"/>` + lune(0, 0, 193, 193, 315, 135, dk(C.frame, .2));
    for (let i = 0; i < 44; i++) s += i % 11 === 5 || i % 11 === 6 ? '' : `<g transform="rotate(${f2(i * 360 / 44)}) translate(-6.2 -192.5) scale(.86)"><rect width="${KEY_U}" height="${KEY_H}" fill="url(#stFxKey)"/></g>`;
    for (let i = 0; i < 4; i++) { const ang = (i * 90 - 45) * Math.PI / 180; s += knot(Math.cos(ang) * 185, Math.sin(ang) * 185, 12.5); }
    s += `<circle r="176" fill="${PAL.milk}"/><circle r="174.5" fill="none" stroke="${C.rule}" stroke-width="3"/><circle r="166" fill="none" stroke="${PAL.paper2}" stroke-width="2"/>`;
    // the ring of two-tone oak leaves (same places as style 1)
    // text (same fitting as style 1); the ring of two-tone oak leaves keeps clear of it
    const ksz = fit(kicker, 270, 30, 2), boxes = [[kicker.length * (.68 + 2 / ksz) * ksz / 2, -52 - ksz * .8, -50]];
    let ts = tx(0, -52, kicker, { size: ksz, font: 'Nunito', fill: C.teal, ls: 2 });
    if (title.length > 12 && title.includes(' ')) {
      const ws = title.split(' '), hh = Math.ceil(ws.length / 2), l1 = ws.slice(0, hh).join(' '), l2 = ws.slice(hh).join(' ');
      const sz = Math.min(fit(l1, 250, 38), fit(l2, 230, 38));
      ts += tx(0, 88, l1, { size: sz, fill: C.title }) + tx(0, 88 + sz * 1.05, l2, { size: sz, fill: C.title });
      boxes.push([l1.length * .68 * sz / 2, 88 - sz * .78, 90], [l2.length * .68 * sz / 2, 88 + sz * .27, 90 + sz * 1.05]);
    } else { const sz = fit(title, 268, 46); ts += tx(0, 104, title, { size: sz, fill: C.title }); boxes.push([title.length * .68 * sz / 2, 104 - sz * .78, 106]); }
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 - 75) * Math.PI / 180, lx = Math.sin(a) * 152, ly = -Math.cos(a) * 152;
      if (boxes.some(([hw, y0, y1]) => Math.abs(lx) < hw + 14 && ly > y0 - 14 && ly < y1 + 14)) continue;
      s += `<g transform="rotate(${i * 30 - 75}) translate(0 -152) rotate(90)">${leafV(11, 0, .3, 90, i % 2 ? PAL.sage : PAL.moss)}</g>`;
    }
    s += ts + acornV(0, 6, .62);
    return s + `</g>`;
  };

  // ───────── segment title card: a framed sign that drops in on ropes ─────────
  FX.segCard = (kicker, title, p, o = {}) => {
    if (p <= 0 || p >= 1) return '';
    const inn = prog(p, 0, .22, Ease.back), out = prog(p, .82, 1, Ease.in);
    const y = lerp(-260, 470, inn) + lerp(0, -760, out);
    const sw = Math.sin(p * 18) * 3 * (1 - inn * .7);
    const w = Math.max(700, title.length * 38 + 160);
    let s = `<g transform="translate(960 ${f1(y)}) rotate(${f2(sw)})">`;
    // ropes: a wood cord with a lighter twist
    const rope = `M${-w / 2 + 60} -400V-84M${w / 2 - 60} -400V-84`;
    s += `<path d="${rope}" stroke="${PAL.wood}" stroke-width="7"/><path d="${rope}" stroke="${PAL.woodLit}" stroke-width="7" stroke-dasharray="4 7"/>`;
    s += frameCard(w, 190, { col: C.wood, T: 18, r: 16 });
    // brass rings where the ropes meet the frame
    for (const k of [-1, 1]) { const rx = k * (w / 2 - 60); s += `<circle cx="${rx}" cy="-92" r="9" fill="${PAL.ochreDk}"/><circle cx="${rx}" cy="-92" r="4.5" fill="${PAL.woodDk}"/>`; }
    // oak sprigs on the top corners (in place of style 1's leaves)
    s += `<g transform="translate(${-w / 2 + 4} -92) rotate(-30)">${leafV(0, -18, .62, -40, PAL.sage)}${leafV(22, -12, .5, 20, PAL.moss)}${acornV(10, 6, .26)}</g>`;
    s += `<g transform="translate(${w / 2 - 4} -92) rotate(30) scale(-1 1)">${leafV(0, -18, .62, -40, PAL.sage)}${leafV(22, -12, .5, 20, PAL.moss)}${acornV(10, 6, .26)}</g>`;
    s += tx(0, -28, kicker.toUpperCase(), { size: 34, font: 'Nunito', fill: C.teal, ls: 4 });
    s += tx(0, 46, title, { size: 64, fill: C.title });
    return s + `</g>`;
  };

  // ───────── pop-in headline: each line printed on a folk ribbon ─────────
  const HEADFILL = { '#fff7e6': PAL.milk, '#ffd84a': PAL.honeyLit, '#fff': PAL.milk, '#ffffff': PAL.milk };
  function ribbon(cx, base, tw, size, col, side) {
    const pad = size * .36, x0 = cx - tw / 2 - pad, x1 = cx + tw / 2 + pad, y0 = base - size * .8, y1 = base + size * .26, hh = y1 - y0;
    const drop = size * .2, tl = size * .62, D = dk(col, .2), DD = dk(col, .42);
    let s = '';
    // tails behind each end (swallow-tail notch), with the folded corner in the darkest tone
    const tail = (e, dir) => { const a = e - dir * size * .22, b = e + dir * tl; return fill(poly([[a, y0 + drop], [b, y0 + drop], [b - dir * size * .2, y0 + drop + hh / 2], [b, y1 + drop], [a, y1 + drop]]), D) + fill(poly([[e, y1], [e - dir * size * .22, y1 + drop], [e, y1 + drop]]), DD); };
    s += tail(x0, -1) + tail(x1, 1);
    s += `<path d="${rect(x0 + 9, y0 + 11, x1 - x0, hh)}" fill="${C.shadow}" opacity=".2"/>`;
    s += fill(rect(x0, y0, x1 - x0, hh), col) + fill(rect(x0, y0, x1 - x0, hh * .14), lit(col, .14)) + fill(rect(x0, y1 - hh * .12, x1 - x0, hh * .12), dk(col, .14));
    s += pat(rect(x0, y0 + hh * .14, x1 - x0, hh * .74), 'dots', 'l', .1);
    return s;
  }
  FX.headline = (x, y, lines, p, o = {}) => {
    const k = popScale(p), size = o.size || 92;
    let s = `<g transform="translate(${x} ${y}) scale(${f2(k)}) rotate(${f2((o.rot || -3) * (1 - p * .3))})">`;
    lines.forEach((ln, i) => {
      const base = i * size * 1.08, tw = textW(ln, size, 'Fraunces', 900);
      const f0 = o.fills ? o.fills[i] : (o.fill || '#fff7e6'), fcol = HEADFILL[String(f0).toLowerCase()] || f0;
      const band = i % 2 ? C.frame : PAL.slate;
      s += `<g transform="rotate(${i % 2 ? 1.2 : -.6} 0 ${f1(base)})">${ribbon(0, base, tw, size, band)}`;
      s += tx(4, base + 5, ln, { size, fill: dk(band, .38) }) + tx(0, base, ln, { size, fill: fcol }) + `</g>`;
    });
    return s + `</g>`;
  };

  // ───────── grown-ups' reminder: Like · Subscribe · Share (same layout and timing as style 1) ─────────
  FX.cta = (t, t0, dur = 7) => {
    const a = t - t0; if (a < 0 || a > dur) return '';
    const inP = Ease.out(clamp(a / .7)), outP = Ease.in(clamp((a - (dur - .6)) / .6));
    const y = -190 + 190 * inP - 190 * outP;
    const W = 1010, H = 140, x0 = 960 - W / 2;
    let s = `<g transform="translate(0 ${f1(y)})"><g transform="translate(960 ${26 + H / 2})">${frameCard(W, H, { r: 22 })}</g>`;
    s += tx(960, 70, 'Grown-ups: if Little Oak is blessing your family, please...', { size: 27, font: 'Nunito', weight: 800, fill: C.brown, max: W - 120 });
    const items = [['LIKE', PAL.ochre, .55], ['SUBSCRIBE', PAL.coral, .85], ['SHARE', PAL.teal, 1.15]];
    const thumbI = c => fill('M-20 -4h10v26h-10z', dk(c, .2)) + fill('M-8 -4L2 -20C5 -27 14 -25 13 -17L11 -8H22C29 -8 31 -1 27 3C31 6 30 11 26 13C28 17 25 21 21 22H-8Z', c) + fill('M-8 8H24C26 12 26 16 21 22H-8Z', dk(c, .16)) + fill('M2 -20C5 -27 14 -25 13 -17L11 -8H6L8 -17C8 -21 5 -22 2 -20Z', lit(c, .2));
    const subI = c => fill(rr(-22, -16, 44, 32, 10), c) + fill('M-22 6H22V6C22 12 18 16 12 16H-12C-18 16 -22 12 -22 6Z', dk(c, .16)) + fill('M-6 -8L10 0L-6 8Z', PAL.milk);
    const shareI = c => fill('M-20 14C-18 -4 -4 -10 6 -10V-20L22 -4L6 12V2C-4 2 -14 6 -20 14Z', c) + fill('M22 -4L6 12V2C-4 2 -14 6 -20 14C-16 4 -6 -2 6 -2V-4Z', dk(c, .16));
    const icons = [thumbI, subI, shareI];
    const LS = 38, IC = 52, GAP = 14, SEP = 64;
    const widths = items.map(([l]) => IC + GAP + textW(l, LS, 'Fraunces', 900));
    let x = 960 - (widths.reduce((u, v) => u + v, 0) + SEP * (items.length - 1)) / 2;
    const pk = d => popScale(clamp((a - d) / .45));
    const wig = a > 1.7 && a < 2.5 ? Math.sin((a - 1.7) * Math.PI * 2.5) * 12 * (1 - (a - 1.7) / .8) : 0;
    items.forEach(([label, col, d], i) => {
      const kk = pk(d), cx = x + widths[i] / 2;
      if (kk > 0) s += `<g transform="translate(${f1(cx)} 126) scale(${f2(kk)})"><g transform="translate(${f1(-widths[i] / 2 + IC / 2)} 0) rotate(${f2(i === 0 ? wig : 0)})">${icons[i](col)}</g>${tx(-widths[i] / 2 + IC + GAP, 14, label, { size: LS, fill: C.ink, anchor: 'start' })}</g>`;
      x += widths[i];
      if (i < items.length - 1) { const o2 = pk(d + .25); if (o2 > 0) s += `<g opacity="${f2(clamp(o2))}">${acornV(x + SEP / 2, 116, .17)}</g>`; x += SEP; }
    });
    return s + `</g>`;
  };

  /* ═══════════════════════════════════════════════════════════════════════════
     WIPES AND PARTICLES: two-tone planes in the palette, no outlines, gentle motion (nothing flashes).
     ═══════════════════════════════════════════════════════════════════════════ */
  // leafy wipe: oak leaves and almond leaves, each split along the midrib; same paths, timing and coverage as style 1
  const ALMOND = 'M-60 0C-40 -40 30 -50 70 0C30 50 -40 40 -60 0Z', ALMOND_LO = 'M-60 0C-40 40 30 50 70 0Z';
  const OAKF = GEO.OAK_HALF;
  const WIPE_COLS = [PAL.sage, PAL.moss, PAL.sageDk, PAL.ochre, PAL.coral, PAL.wood, PAL.honey, PAL.mossDk];
  FX.leafWipe = (p, seed = 1) => {
    if (p <= 0 || p >= 1) return '';
    const r = R(seed * 31 + 7); let s = '';
    for (let i = 0; i < 46; i++) {
      const row = i % 6, delay = r() * .18, x0 = -400 - r() * 300, y = -60 + row * 220 + r() * 80;
      const u = clamp((p - delay) / .64);
      const x = lerp(x0, 2400 + r() * 300, u);
      const sc = 2.4 + r() * 1.6, rot = r() * 360 + u * 260;
      const c = WIPE_COLS[Math.floor(r() * 6 + (i % 3 === 0 ? 2 : 0)) % WIPE_COLS.length];
      if (i % 3 === 1) {
        // an oak leaf, long axis along x like the almond leaf, a little larger to cover the same area
        s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot + 90)}) scale(${f2(sc * 2.15)})"><path d="${OAKF}" fill="${dk(c, .16)}"/><path d="${OAKF}" transform="scale(-1 1)" fill="${lit(c, .06)}"/><path d="M-0.8 -36H0.8V30H-0.8Z" fill="${lit(c, .3)}" opacity=".7"/></g>`;
      } else {
        s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(sc)})"><path d="${ALMOND}" fill="${lit(c, .08)}"/><path d="${ALMOND_LO}" fill="${dk(c, .16)}"/><path d="M-56 -1H62L58 0L62 1H-56Z M-20 -1L-2 -22L1 -21L-16 0Z M14 -1L30 -18L33 -17L19 0Z M-6 1L10 20L7 21L-10 1Z" fill="${lit(c, .32)}" opacity=".75"/></g>`;
      }
    }
    return s;
  };
  // feathers: two-tone sparrow feathers drifting down
  FX.feathers = (t, t0, x, y, n = 6, seed = 1) => {
    const dt = t - t0; if (dt < 0 || dt > 4) return '';
    const r = R(seed * 13 + 5); let s = '';
    for (let i = 0; i < n; i++) {
      const vx = (r() - .5) * 220, vy = -120 - r() * 120, sw = r() * 6;
      const px = x + vx * Math.min(dt, 1) + Math.sin(dt * 3 + sw) * 30 * dt, py = y + vy * Math.min(dt, .6) + Math.max(0, dt - .6) * 70;
      const c = i % 2 ? PAL.pip : PAL.pipLit;
      s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(Math.sin(dt * 4 + sw) * 40)})" opacity="${f2(clamp(2 - dt * .55))}"><path d="M0 -15C9 -6 9 8 0 15Z" fill="${dk(c, .18)}"/><path d="M0 -15C-7 -6 -7 6 0 15Z" fill="${c}"/><path d="M0 9C4 10 6 12 7 14C4 15 2 14 0 15Z" fill="${PAL.pipCream}" opacity=".8"/><path d="M-0.7 -12H0.7V18H-0.7Z" fill="${PAL.pipCream}" opacity=".7"/></g>`;
    }
    return s;
  };
  // dust: flat puffs with a shade crescent, growing and fading
  FX.dust = (t, t0, x, y, n = 7, seed = 2, col = '#e8dcc4') => {
    const dt = t - t0; if (dt < 0 || dt > 1.6) return '';
    const r = R(seed * 17 + 3); let s = '';
    const base = col === '#e8dcc4' ? PAL.milk : col, sh = col === '#e8dcc4' ? PAL.paper3 : dk(base, .14), hi = lit(base, .5);
    for (let i = 0; i < n; i++) {
      const a = Math.PI + r() * Math.PI, sp = 60 + r() * 140;
      const px = x + Math.cos(a) * sp * Ease.out(Math.min(1, dt)), py = y + Math.sin(a) * sp * .4 * Ease.out(Math.min(1, dt)) - dt * 20;
      const rad = 14 + dt * 30 + r() * 10;
      s += `<g opacity="${f2(.9 * (1 - dt / 1.6))}"><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(rad)}" fill="${base}"/>${lune(px, py, rad, rad, 345, 125, sh)}${lune(px, py, rad * .8, rad * .8, 190, 260, hi)}</g>`;
    }
    return s;
  };
  // folk star: four long points and four short ones, facets alternating light and shade (a folded paper star)
  const STAR_DEF = '#fff6c0';
  function starCols(col) {
    if (!col || col === STAR_DEF) return ['#fbeab8', '#e2b65e'];
    const c = String(col).toLowerCase(), cc = c === '#fff' ? '#ffffff' : c;
    return [mixC(cc, '#f6e2ae', .35), mixC(cc, PAL.ochre, .5)];
  }
  FX.star = (x, y, sz, op = 1, col = STAR_DEF) => {
    if (!(sz > 0) || !(op > 0)) return '';
    const [L, D] = starCols(col);
    const R2 = sz * 2, w = sz * .5, X = f1(x), Y = f1(y);
    if (sz < 4.5) return `<path transform="translate(${X} ${Y})" d="M0 ${f1(-R2)}L${f1(w * .8)} ${f1(-w * .8)}L${f1(R2)} 0L${f1(w * .8)} ${f1(w * .8)}L0 ${f1(R2)}L${f1(-w * .8)} ${f1(w * .8)}L${f1(-R2)} 0L${f1(-w * .8)} ${f1(-w * .8)}Z" fill="${L}" opacity="${f2(op)}"/>`;
    const r3 = sz * .95, q = w * .62;
    const a = f1(R2), b = f1(q), d3 = f1(r3 * .7071);
    // short diagonal points first, then the four long faceted points
    let s = `<g transform="translate(${X} ${Y})" opacity="${f2(Math.min(1, op))}">`;
    s += `<path d="M0 0L${d3} ${-d3}L${b} 0ZM0 0L${d3} ${d3}L0 ${b}ZM0 0L${-d3} ${d3}L${-b} 0ZM0 0L${-d3} ${-d3}L0 ${-b}Z" fill="${D}"/>`;
    s += `<path d="M0 0L${d3} ${-d3}L0 ${-b}ZM0 0L${d3} ${d3}L${b} 0ZM0 0L${-d3} ${d3}L0 ${b}ZM0 0L${-d3} ${-d3}L${-b} 0Z" fill="${L}"/>`;
    s += `<path d="M0 0L${-b} ${-b}L0 -${a}ZM0 0L${b} ${-b}L${a} 0ZM0 0L${b} ${b}L0 ${a}ZM0 0L${-b} ${b}L-${a} 0Z" fill="${L}"/>`;
    s += `<path d="M0 0L0 -${a}L${b} ${-b}ZM0 0L${a} 0L${b} ${b}ZM0 0L0 ${a}L${-b} ${b}ZM0 0L-${a} 0L${-b} ${-b}Z" fill="${D}"/>`;
    return s + `</g>`;
  };
  // sparkles: folk stars that grow and fade gently (slower than style 1; no flicker)
  FX.sparkles = (t, x, y, rad, n = 6, seed = 1, col) => {
    let s = ''; const r = R(seed * 7 + 1);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = rad * (.4 + r() * .6), ph = r() * 6.28;
      const k0 = Math.max(0, Math.sin(t * 2.6 + ph)), k = k0 * k0 * (3 - 2 * k0);
      if (k > .05) s += FX.star(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + 7 * k, Math.min(1, k * 1.15), col);
    }
    return s;
  };
  // confetti in the palette: small two-tone diamonds and slips
  const GLIT = [PAL.coralLit, PAL.honeyLit, PAL.tealLit, PAL.milk, PAL.sageLit, PAL.roseLit];
  FX.glitter = (t, t0, x, y, w, seed = 3) => {
    const dt = t - t0; if (dt < 0 || dt > 3) return '';
    const r = R(seed); let s = '';
    for (let i = 0; i < 40; i++) {
      const px = x + (r() - .5) * w + Math.sin(dt * 4 + i) * 10, py = y + r() * 30 + dt * dt * 180 + r() * dt * 120;
      const c = GLIT[i % GLIT.length], rot = f1(dt * 300 + i * 40);
      s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${rot})" opacity="${f2(clamp(1.6 - dt * .55))}"><path d="M-5 0L0 -5L5 0Z" fill="${c}"/><path d="M-5 0L0 5L5 0Z" fill="${dk(c, .2)}"/></g>`;
    }
    return s;
  };
  // music notes: plum and teal, flat heads with a lit crescent, filled stems and flags
  FX.notes = (t, t0, x, y, n = 5, dur = 6) => {
    const dt = t - t0; if (dt < 0 || dt > dur + 2) return '';
    let s = '';
    for (let i = 0; i < n * 3; i++) {
      const born = i * dur / (n * 3), a = dt - born; if (a < 0 || a > 2.4) continue;
      const px = x + a * 70 + Math.sin(a * 3 + i) * 24, py = y - a * 90;
      const o = clamp(a * 3) * clamp((2.4 - a) * 1.5), c = i % 3 === 2 ? PAL.ochreDk : PAL.plum;
      s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(Math.sin(a * 2 + i) * 14)})" opacity="${f2(o)}"><g transform="rotate(-20)"><ellipse rx="12" ry="8.5" fill="${c}"/>${lune(0, 0, 12, 8.5, 160, 280, lit(c, .22))}</g>`;
      s += i % 2 ? fill('M7.5 -2V-37H11.5V-2Z', c) + fill('M11.5 -37C17 -33 24 -28 22 -16C20 -24 16 -27 11.5 -28Z', dk(c, .12)) : fill('M7.5 -2V-37H11.5V-2Z', c) + fill('M7.5 -37L27 -33V-6H23V-27L11.5 -30Z', dk(c, .12));
      s += `</g>`;
    }
    return s;
  };
  FX.vignette = (o = .8) => `<rect width="1920" height="1080" fill="url(#stFxVig)" opacity="${o}"/>`;
  FX.letterbox = (p) => p <= 0 ? '' : `<rect width="1920" height="${f1(110 * p)}" fill="#261b16"/><rect y="${f1(1080 - 110 * p)}" width="1920" height="${f1(110 * p)}" fill="#261b16"/>`;

  /* ═══════════════════════════════════════════════════════════════════════════
     ICONS (drawn ~100px, centred, same footprint as style 1): flat planes, a shade plane on the lower right,
     a lit plane on the upper left, small pattern accents, no outlines.
     ═══════════════════════════════════════════════════════════════════════════ */
  const SKIN = '#e4b087', SKIN_D = dk(SKIN, .17), SKIN_L = lit(SKIN, .22);
  const g = (s, inner) => `<g transform="scale(${s})">${inner}</g>`;
  const disc = (cx, cy, r, c, k1 = .16, k2 = .12) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"/>` + lune(cx, cy, r, r, 315, 115, dk(c, k1)) + lune(cx, cy, r * .86, r * .86, 170, 260, lit(c, k2));
  const coinV = (x, y, r) => (STYLE.coin ? STYLE.coin(x, y, r) : '');

  ICON.crown = (s = 1) => {
    const d = 'M-44 24L-50 -24L-24 0L0 -36L24 0L50 -24L44 24Z';
    let c = fill(d, PAL.gold) + split(d, 'M0 -40L60 -40L60 30L0 30Z', PAL.goldDk) + split(d, poly([[-50, -24], [-24, 0], [0, -36], [0, 24], [-44, 24]]), lit(PAL.gold, .06));
    c += fill('M-50 -24L-44 24L-38 24L-46 -14Z', PAL.goldLit) + fill('M0 -36L-8 -2L0 6Z', PAL.goldLit);
    c += fill(rr(-46, 20, 92, 16, 4), PAL.goldDk) + fill(rect(-46, 20, 92, 4), PAL.gold) + pat(rect(-46, 24, 92, 12), 'dots', 'l', .35);
    c += disc(-50, -27, 6, PAL.teal, .2, .2) + disc(50, -27, 6, PAL.teal, .2, .2) + disc(0, -40, 5.5, PAL.honeyLit, .12, .1);
    c += fill('M0 -12L8 -2L0 8L-8 -2Z', PAL.verm) + fill('M0 -12L8 -2L0 -2L-8 -2Z', PAL.vermLit);
    return g(s, c);
  };
  const GLOVE = 'M-18 34L-20 -6L-28 -24Q-30 -32 -22 -32L-14 -16L-14 -36Q-12 -44 -6 -42L-4 -22L-2 -42Q2 -48 8 -42L8 -20L12 -36Q18 -40 20 -32L18 0L16 34Z';
  ICON.gloves = (s = 1) => g(s, [-1, 1].map(k => {
    const col = k < 0 ? PAL.sageDk : PAL.sage;
    let c = fill(GLOVE, col) + split(GLOVE, k > 0 ? rect(2, -50, 30, 90) : rect(-34, -50, 32, 90), k > 0 ? dk(col, .16) : lit(col, .12));
    c += fill('M-4.6 -22L-3.4 -22L-3 -6L-5 -6Z M7.4 -20L8.6 -20L8 -4L6.4 -4Z M-14.6 -16L-13.4 -16L-13.6 -2L-15 -2Z', dk(col, .3));
    c += fill(rr(-22, 22, 42, 14, 4), PAL.honey) + fill(rect(-22, 22, 42, 4), PAL.honeyLit) + pat(rect(-22, 26, 42, 10), 'zigzag', 'd', .22);
    return `<g transform="translate(${k * 20} 0) rotate(${k * 12}) scale(${k} 1)">${c}</g>`;
  }).join(''));
  const pouchV = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">` + fill('M-20 -14Q-28 10 -18 22Q0 30 18 22Q28 10 20 -14Q0 -8 -20 -14Z', PAL.woodLit) +
    fill('M6 -11Q14 -12 20 -14Q28 10 18 22Q10 26 2 27Q12 10 6 -11Z', PAL.wood) + pat('M-20 -14Q-28 10 -18 22Q0 30 18 22Q28 10 20 -14Q0 -8 -20 -14Z', 'weave', 'd', .1) +
    fill('M-20 -14Q-12 -24 -6 -22Q0 -16 6 -22Q12 -24 20 -14Q0 -8 -20 -14Z', PAL.ochreLit) + fill(rr(-14, -15, 28, 6, 3), PAL.coral) + coinV(0, -22, 7) + `</g>`;
  ICON.give = (s = 1) => {
    // the receiving hand, palm up, from the left (thumb raised); the giving hand, palm down, from the right
    const lo = 'M-56 22C-42 16 -24 14 -8 15L16 15C27 15 29 25 20 28L-6 31L-56 36Z', th = 'M-18 16C-19 6 -11 1 -6 4C-3 7 -6 12 -8 16Z';
    const up = 'M56 -4C44 -15 26 -21 8 -21L-12 -21C-23 -20 -23 -7 -12 -6L10 -5L56 6Z';
    let c = fill(lo, SKIN) + split(lo, rect(-60, 25, 120, 12), SKIN_D) + fill(th, SKIN_L) + fill('M-8 16C-6 12 -5 8 -6 4C-3 7 -6 12 -8 16Z', SKIN);
    c += fill('M4 19.4H22V21H4ZM4 23.6H21V25.2H4Z', dk(SKIN, .26));
    c += fill(rr(-66, 18, 16, 22, 3), PAL.teal) + fill(rect(-66, 32, 16, 8), PAL.tealDk);
    c += fill(up, dk(SKIN, .04)) + split(up, rect(-30, -11, 90, 8), SKIN_D) + fill('M-16 -15.8H2V-14.2H-16ZM-16 -11.6H2V-10H-16Z', dk(SKIN, .26));
    c += fill(rr(50, -22, 16, 26, 3), PAL.coral) + fill(rect(50, -4, 16, 8), PAL.coralDk);
    return g(s, c + pouchV(0, -32, .9));
  };
  ICON.house = (s = 1) => {
    let c = fill(rect(-40, -6, 80, 46), PAL.roseLit) + fill(rect(14, -6, 26, 46), dk(PAL.roseLit, .14)) + pat(rect(-40, -6, 80, 46), 'brick', 'd', .12);
    c += fill(poly([[-54, 2], [0, -48], [0, 2]]), PAL.coralLit) + fill(poly([[0, 2], [0, -48], [54, 2]]), PAL.coral) + pat(poly([[-54, 2], [0, -48], [54, 2]]), 'scales', 'd', .16) + fill(rect(-56, 0, 112, 6), PAL.coralDk);
    c += GEO.arch(0, 40, 22, 30, PAL.woodDk, { door: true }) + fill(rect(-32, 8, 14, 14), PAL.honeyLit) + fill(rect(-26, 8, 2, 14), PAL.slateDk) + fill(rect(20, 8, 14, 14), PAL.slate);
    c += `<circle cx="0" cy="-20" r="7" fill="${PAL.slate}"/><circle cx="-1.5" cy="-21.5" r="4.6" fill="${PAL.honeyLit}"/>` + acornV(0, -54, .15);
    return g(s, c);
  };
  ICON.scroll = (s = 1) => {
    let c = fill(rect(-34, -36, 68, 72), PAL.paper2) + fill(poly([[34, -36], [34, 36], [-34, 36], [20, 24], [20, -36]]), PAL.paper3);
    c += fill('M-22 -20h44v4h-44zM-22 -6h44v4h-44zM-22 8h30v4h-30z', PAL.wood);
    for (const yy of [-41, 35]) c += fill(rr(-42, yy, 84, 11, 5), PAL.wood) + fill(rr(-42, yy, 84, 5, 2.5), PAL.woodLit) + disc(-43, yy + 5.5, 5.5, PAL.woodDk, .2, .2) + disc(43, yy + 5.5, 5.5, PAL.woodDk, .2, .2);
    c += fill('M14 26L10 40L16 36L20 42L22 28Z', PAL.coral) + fill('M26 26L30 40L24 36L20 42L18 28Z', PAL.coralDk) + disc(20, 22, 10, PAL.verm, .18, .16) + fill('M20 16C23 19 23 25 20 28C17 25 17 19 20 16Z', PAL.vermLit);
    return g(s, c);
  };
  ICON.mug = (s = 1) => {
    const body = 'M-28 -30H28V24Q28 36 16 36H-16Q-28 36 -28 24Z';
    const GL = '#d6e3dc', GLD = '#b3c8c2';   // a pale celadon glaze: a plain mug that still reads on a cream card
    let c = `<path d="M26 -20C54 -22 56 22 26 22V12C42 14 42 -10 26 -10Z" fill="${GLD}"/>`;
    c += fill(body, GL) + split(body, rect(12, -34, 20, 74), GLD) + split(body, rect(-30, -34, 60, 6), lit(GL, .45)) + split(body, rect(-24, -24, 6, 52), lit(GL, .4));
    c += fill(rect(-28, -17, 56, 9), PAL.teal) + fill(rect(12, -17, 16, 9), PAL.tealDk) + pat(rect(-28, -17, 56, 9), 'dots', 'l', .4);
    c += `<path d="M-10 -40C-16 -46 -4 -52 -10 -60C-4 -54 -8 -48 -6 -44Z M8 -40C2 -46 14 -52 8 -60C14 -54 10 -48 12 -44Z" fill="${PAL.greyL}" opacity=".85"/>`;
    return g(s, c);
  };
  ICON.phone = (s = 1) => {
    let c = fill(rr(-24, -42, 48, 84, 10), PAL.slateDk) + fill(rr(-24, -42, 10, 84, 6), PAL.slate) + fill(rect(-19, -42, 5, 84), PAL.slate);
    c += fill(rect(-18, -32, 36, 58), PAL.skyTop) + fill(poly([[-18, -32], [8, -32], [-18, 6]]), PAL.sky) + fill(poly([[18, 26], [18, -4], [-6, 26]]), PAL.mist);
    c += fill(rr(-12, -24, 10, 10, 2), PAL.honeyLit) + fill(rr(2, -24, 10, 10, 2), PAL.coralLit) + fill(rr(-12, -10, 10, 10, 2), PAL.sageLit) + `<circle cx="0" cy="34" r="4" fill="${PAL.greyL}"/>`;
    return g(s, c);
  };
  ICON.calendar = (s = 1) => {
    let c = fill(rr(-38, -32, 76, 70, 8), PAL.paper) + fill(rr(20, -32, 18, 70, 6), PAL.paper3) + fill(rect(20, -32, 6, 70), PAL.paper3);
    c += fill(rr(-38, -32, 76, 22, 8), PAL.coral) + fill(rect(-38, -16, 76, 6), PAL.coralDk) + fill(rect(-38, -32, 76, 5), PAL.coralLit);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) c += fill(rect(-28 + q * 15, -2 + r * 13, 10, 8), r === 1 && q === 2 ? PAL.ochre : PAL.grey);
    c += fill(rr(-23, -42, 6, 18, 3), PAL.slateDk) + fill(rr(17, -42, 6, 18, 3), PAL.slateDk);
    return g(s, c);
  };
  ICON.bank = (s = 1) => {
    let c = fill(poly([[-46, -14], [0, -42], [0, -14]]), PAL.ochreLit) + fill(poly([[0, -14], [0, -42], [46, -14]]), PAL.ochre) + fill(rect(-48, -16, 96, 6), PAL.ochreDk);
    c += `<circle cx="0" cy="-25" r="5" fill="${PAL.honeyLit}"/>` + acornV(0, -46, .12);
    for (const x of [-30, -10, 10, 30]) c += fill(rect(x - 6, -10, 12, 38), PAL.milk) + fill(rect(x + 2, -10, 4, 38), PAL.paper3) + fill(rect(x - 7, -10, 14, 3), PAL.paper2);
    c += fill(rr(-50, 28, 100, 6, 2), PAL.ochre) + fill(rr(-54, 34, 108, 7, 2), PAL.ochreDk);
    return g(s, c);
  };
  ICON.clock = (s = 1) => {
    let c = disc(0, 0, 42, PAL.teal, .2, .12) + `<circle r="33" fill="${PAL.milk}"/>` + lune(0, 0, 33, 33, 330, 150, PAL.paper);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c += `<circle cx="${f1(Math.sin(a) * 27)}" cy="${f1(-Math.cos(a) * 27)}" r="${i % 3 ? 1.8 : 3}" fill="${PAL.wood}"/>`; }
    c += fill('M-2.6 0L-1.4 -26L1.4 -26L2.6 0Z', C.ink) + fill('M-1.6 -2.2L18.8 10.4L17.2 13.2L-1.6 2.2Z', C.ink) + `<circle r="4.2" fill="${PAL.ochre}"/>`;
    return g(s, c);
  };
  ICON.car = (s = 1) => {
    const body = 'M-50 14V-4L-30 -10L-16 -30H18L34 -10L50 -4V14Z';
    let c = fill(body, PAL.teal) + split(body, rect(-52, 2, 104, 14), PAL.tealDk) + split(body, rect(-52, -32, 104, 22), PAL.tealLit);
    c += fill('M-12 -26H14L24 -10H-22Z', PAL.sky) + fill('M-12 -26H-2L-14 -10H-22Z', lit(PAL.sky, .4)) + fill(rect(0, -26, 3, 16), PAL.tealDk) + fill(rr(42, -4, 8, 6, 2), PAL.honeyLit);
    for (const x of [-26, 28]) c += disc(x, 16, 12, PAL.slateDk, .18, .2) + `<circle cx="${x}" cy="16" r="5" fill="${PAL.greyL}"/>`;
    return g(s, c);
  };
  ICON.paycheck = (s = 1) => {
    const P0 = lit(PAL.sage, .55);
    let c = fill(rr(-50, -28, 100, 56, 6), P0) + fill(rr(-50, 18, 100, 10, 4), dk(P0, .08)) + `<path d="${rr(-44, -22, 88, 44, 3)}" fill="none" stroke="${PAL.sage}" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>`;
    c += fill('M-36 -10h40v5h-40zM-36 6h24v5h-24z', PAL.moss) + coinV(28, 4, 13);
    return g(s, c);
  };
  ICON.piggy = (s = 1) => {
    const P = PAL.rose;
    let c = fill(rr(-30, 26, 12, 18, 4), dk(P, .14)) + fill(rr(16, 26, 12, 18, 4), dk(P, .14));
    c += fill('M-14 -24L-6 -38L4 -26Z', dk(P, .1)) + `<ellipse cx="0" cy="4" rx="44" ry="32" fill="${P}"/>` + lune(0, 4, 44, 32, 300, 110, dk(P, .15)) + lune(0, 4, 40, 28, 170, 265, PAL.roseLit);
    c += `<ellipse cx="42" cy="2" rx="10" ry="12" fill="${PAL.roseLit}"/>` + lune(42, 2, 10, 12, 300, 110, P) + `<circle cx="40" cy="-1" r="2.2" fill="${dk(P, .45)}"/><circle cx="44" cy="5" r="2.2" fill="${dk(P, .45)}"/>`;
    c += fill(rr(-14, -30, 22, 5, 2), dk(P, .5)) + `<circle cx="18" cy="-6" r="4" fill="${C.ink}"/><circle cx="19.4" cy="-7.4" r="1.4" fill="${PAL.milk}"/>` + STYLE.blush(24, 8, 2, { op: .7 });
    c += `<path d="M-44 -2C-52 -6 -50 -14 -46 -12C-42 -10 -48 -4 -54 -8" fill="none" stroke="${dk(P, .14)}" stroke-width="3.5" stroke-linecap="round"/>`;
    return g(s, c);
  };
  ICON.shelf = (s = 1) => {
    let c = fill(rect(-44, -40, 88, 80), PAL.wood) + fill(rect(-38, -34, 76, 68), PAL.woodDk) + fill(rect(32, -40, 12, 80), dk(PAL.wood, .14));
    const bk = [PAL.coral, PAL.teal, PAL.ochre, PAL.sageDk];
    bk.forEach((cc, i) => { c += fill(rect(-36 + i * 16, -34, 12, 32), cc) + fill(rect(-36 + i * 16, -34, 4, 32), lit(cc, .16)) + fill(rect(-36 + i * 16, -24, 12, 3), lit(cc, .4)); });
    [PAL.plum, PAL.ochre, PAL.teal, PAL.coral].forEach((cc, i) => { const x = -36 + i * 18; c += fill(rect(x, 6 + (i % 2) * 4, 14, 30 - (i % 2) * 4), cc) + fill(rect(x, 6 + (i % 2) * 4, 4, 30 - (i % 2) * 4), lit(cc, .16)); });
    c += fill(rect(-44, -2, 88, 6), PAL.woodLit) + fill(rect(-44, 36, 88, 4), PAL.woodLit);
    return g(s, c);
  };
  ICON.door = (s = 1) => {
    const d = rr(-30, -46, 60, 92, 6);
    let c = fill(d, PAL.wood) + pat(d, 'stripes', 'd', .14) + split(d, rect(12, -48, 20, 96), PAL.woodDk);
    c += fill(rr(-20, -36, 40, 34, 3), dk(PAL.wood, .12)) + fill(rect(-20, -36, 40, 4), dk(PAL.wood, .24)) + fill(rr(-20, 6, 40, 30, 3), dk(PAL.wood, .12));
    c += disc(18, 8, 5, PAL.ochreLit, .25, .15);
    return g(s, c);
  };
  ICON.toy = (s = 1) => {
    let c = fill(poly([[-34, -26], [-24, -36], [36, -36], [26, -26]]), PAL.coralLit) + fill(poly([[26, -26], [36, -36], [36, 24], [26, 34]]), PAL.coralDk) + fill(rect(-34, -26, 60, 60), PAL.coral);
    c += `<text x="-4" y="22" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="48" fill="${PAL.milk}">A</text>`;
    return g(s, c);
  };
  ICON.book = (s = 1) => {
    let c = fill(rr(-32, -40, 64, 80, 5), PAL.slate) + fill(rr(-32, -40, 12, 80, 4), PAL.slateDk) + fill(rect(-20, -40, 3, 80), PAL.slateLit) + fill(rect(20, -40, 12, 80), dk(PAL.slate, .12));
    c += fill(rr(-10, -24, 34, 16, 2), PAL.milk) + fill('M-4 -18h22v2.4h-22zM-4 -13h14v2.4h-14z', PAL.woodLit) + fill('M8 36H16V50L12 46L8 50Z', PAL.coral);
    return g(s, c);
  };
  ICON.whistle = (s = 1) => {
    const d = rr(-12, -46, 24, 92, 10);
    let c = fill(d, PAL.woodLit) + split(d, rect(2, -50, 14, 100), PAL.wood) + split(d, rect(-14, -50, 28, 14), PAL.woodDk);
    c += `<circle cy="-16" r="5" fill="${PAL.barkDk}"/><circle cy="6" r="5" fill="${PAL.barkDk}"/><circle cy="26" r="4" fill="${PAL.barkDk}"/>` + fill(rect(-12, -36, 24, 3), PAL.woodDk);
    return `<g transform="scale(${s}) rotate(-30)">${c}</g>`;
  };
  ICON.sparrow = (s = 1) => {
    let c = fill('M-30 -2L-54 -10L-52 4L-46 8Z', PAL.pipDk) + fill('M-30 4L-52 4L-46 8Z', dk(PAL.pipDk, .14));
    c += `<ellipse cx="0" cy="6" rx="34" ry="28" fill="${PAL.pip}"/>` + lune(0, 6, 34, 28, 20, 160, PAL.pipDk) + lune(0, 6, 34, 28, 190, 280, PAL.pipLit);
    c += `<ellipse cx="8" cy="14" rx="18" ry="12" fill="${PAL.pipCream}"/>` + lune(8, 14, 18, 12, 330, 120, PAL.pipCreamDk);
    c += fill('M-26 -4C-14 -12 6 -8 10 4C0 12 -18 12 -30 6Z', '#7d4a2b') + fill('M-26 -4C-14 -12 6 -8 10 4C-4 -2 -16 -2 -26 -4Z', '#946039');
    c += `<circle cx="20" cy="-18" r="20" fill="${PAL.pip}"/>` + lune(20, -18, 20, 20, 300, 110, PAL.pipDk) + `<path d="M2 -24C6 -38 30 -42 38 -28C30 -32 14 -32 2 -24Z" fill="${PAL.pipCap}"/><ellipse cx="24" cy="-12" rx="10" ry="7" fill="${PAL.pipCream}"/>`;
    c += fill('M38 -20L52 -16L38 -11Z', PAL.beak) + fill('M38 -16L52 -16L38 -11Z', PAL.beakDk) + `<circle cx="26" cy="-22" r="4" fill="${C.ink}"/><circle cx="27.4" cy="-23.4" r="1.4" fill="${PAL.milk}"/>`;
    return g(s, c);
  };
  ICON.gift = (s = 1) => {
    let c = fill(rect(-36, -14, 72, 54), PAL.teal) + fill(rect(14, -14, 22, 54), PAL.tealDk) + pat(rect(-36, -14, 72, 54), 'dots', 'l', .25);
    c += fill(rect(-42, -30, 84, 20), PAL.tealLit) + fill(rect(-42, -14, 84, 4), PAL.tealDk) + fill(rect(16, -30, 26, 20), PAL.teal);
    c += fill(rect(-6, -30, 12, 70), PAL.honey) + fill(rect(-6, -30, 4, 70), PAL.honeyLit);
    c += fill('M0 -30C-12 -50 -38 -52 -34 -38C-32 -30 -14 -30 0 -30Z', PAL.honey) + fill('M0 -30C-10 -42 -26 -46 -26 -38C-22 -34 -10 -32 0 -30Z', PAL.ochre);
    c += fill('M0 -30C12 -50 38 -52 34 -38C32 -30 14 -30 0 -30Z', PAL.honeyLit) + fill('M0 -30C10 -42 26 -46 26 -38C22 -34 10 -32 0 -30Z', PAL.ochre);
    c += disc(0, -31, 6, PAL.honey, .18, .2);
    return g(s, c);
  };
  ICON.fist = (s = 1) => {
    // a closed fist seen from the front: four knuckle bumps, curled fingers, the thumb folded across them
    const d = 'M-30 40V-14C-30 -26 -24 -32 -16 -32C-12 -36 -4 -36 0 -32C4 -36 12 -36 16 -32C24 -32 32 -26 32 -14V40Z';
    let c = fill(d, SKIN) + split(d, rect(18, -40, 20, 84), SKIN_D) + split(d, poly([[-34, -40], [4, -40], [-34, -4]]), SKIN_L);
    for (const x of [-22, -7, 8, 23]) c += `<ellipse cx="${x}" cy="-22" rx="5" ry="3.2" fill="${SKIN_L}" opacity=".8"/>`;
    c += fill('M-15.4 -32H-13.6V-4H-15.4ZM-0.9 -33H0.9V-4H-0.9ZM13.6 -32H15.4V-4H13.6Z', dk(SKIN, .26));
    c += fill('M-30 -2C-14 -6 6 -6 14 2C16 6 12 10 6 9C-6 6 -18 8 -30 12Z', SKIN_D) + fill('M-30 -2C-14 -6 6 -6 14 2C2 -1 -14 0 -30 4Z', SKIN);
    c += fill(rect(-30, 28, 62, 12), PAL.coral) + fill(rect(16, 28, 16, 12), PAL.coralDk) + fill(rect(-30, 28, 62, 3), PAL.coralLit);
    return g(s, c);
  };
  ICON.openHands = (s = 1) => {
    // two open, cupped palms side by side, fingers and thumbs up
    const L = 'M-60 0Q-50 30 -10 34L-4 20Q-30 16 -40 -4Z', Rh = 'M60 0Q50 30 10 34L4 20Q30 16 40 -4Z';
    let c = fill(L, SKIN) + split(L, rect(-64, 18, 64, 20), SKIN_D) + fill(Rh, SKIN) + split(Rh, rect(0, 14, 64, 24), SKIN_D);
    c += fill('M-58 0Q-54 10 -46 14L-40 -4Z', SKIN_L) + fill('M42 -2L52 2Q50 8 46 12Z', SKIN_L);
    c += fill('M-60 0C-64 -10 -60 -18 -54 -18C-50 -14 -48 -8 -48 -2Z', SKIN_L) + fill('M60 0C64 -10 60 -18 54 -18C50 -14 48 -8 48 -2Z', SKIN);
    c += fill('M-37 -2C-33 -12 -27 -14 -24 -10C-26 -4 -30 2 -32 4Z', SKIN) + fill('M37 -2C33 -12 27 -14 24 -10C26 -4 30 2 32 4Z', SKIN_D);
    c += fill('M-44 6.2L-30 12.2L-30.6 13.6L-44.6 7.6ZM44 6.2L30 12.2L30.6 13.6L44.6 7.6Z', dk(SKIN, .24));
    return g(s, c);
  };
  ICON.seedcake = (s = 1) => {
    const top = 'M-40 10V-10Q0 -32 40 -10V10Z';
    let c = `<ellipse rx="40" ry="16" cy="10" fill="${PAL.wood}"/>` + lune(0, 10, 40, 16, 0, 180, PAL.woodDk);
    c += fill(top, PAL.ochreLit) + split(top, rect(14, -40, 30, 54), PAL.ochre) + split(top, rect(-44, 4, 88, 10), PAL.ochreDk) + pat(top, 'dots', 'd', .1);
    for (const k of [-20, -6, 8, 22]) c += GEO.seedDot(k, -12 + Math.abs(k) * .2, 4.2, PAL.bark);
    return g(s, c);
  };
  ICON.pebble = (s = 1) => {
    // Same outline as style 1 (shots put a face on it). Planes reach the outline
    // so a pile of pebbles separates by value: lit rim top-left, shade and a
    // dark contact band bottom-right.
    const d = 'M-34 10C-38 -14 -10 -26 14 -22C38 -18 44 6 30 18C14 30 -28 32 -34 10Z';
    let c = fill(d, PAL.grey);
    c += fill('M14 -22C38 -18 44 6 30 18C14 30 -28 32 -34 10C-18 21 10 18 23 6C31 -2 28 -14 14 -22Z', dk(PAL.grey, .24));
    c += fill('M-34 10C-28 32 14 30 30 18C12 24.5 -25 25.5 -34 10Z', dk(PAL.grey, .42));
    c += fill('M-34 10C-38 -14 -10 -26 14 -22C-6 -18.5 -27 -9 -29 9Z', lit(PAL.grey, .34));
    c += `<circle cx="10" cy="-6" r="1.8" fill="${PAL.greyL}"/><circle cx="-6" cy="10" r="1.4" fill="${PAL.greyD}" opacity=".6"/><circle cx="20" cy="8" r="1.4" fill="${PAL.greyD}" opacity=".6"/>`;
    return g(s, c);
  };
}
