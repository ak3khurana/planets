// v2/props2.js: folk-modern art style (style 2): props (props.js PROP.*) and the global prop helpers the shots call
// (coin, godTag, pouch, acorn, sign, brassBell, chalkboard, honestScale, mustard, shadow, foxBuck, honeyJar, backScratcher,
// bennyFlourSack), plus Ep1's shot-file helpers hayBale and basket (from V2_LATE). Overrides take effect only when STYLE_V2
// is true; see little-oak/bible/ART_STYLE_V2.md section 10.
// Every replacement keeps the style-1 signature, options, anchor and size (see the PROP API block in props.js).
// Look: flat planes, no outlines, a lit face upper-left and a shade face lower-right, tone-on-tone pattern on big planes,
// warm stShadow contact shadows, stGlow glows. Text keeps its fitting (fitSize) and stays dark on light.
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, lune = STYLE.lune, pat = STYLE.pat;
  const { rect, poly, fill, split } = GEO;
  const INK = PAL.ink, CREAM = PAL.milk, SHC = '#4a2f2a';
  // ───────── local kit ─────────
  const c1 = (cx, cy, r, c, ex) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const e1 = (cx, cy, rx, ry, c, ex) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ln = (d, c, w, ex) => `<path d="${d}" stroke="${c}" stroke-width="${f1(w)}" fill="none"${ex ? ' ' + ex : ''}/>`;
  // a rounded form: base, a shade lune lower right, a lit lune upper left
  const rnd = (cx, cy, rx, ry, c, k = .18, kl = .12) => e1(cx, cy, rx, ry, c) + lune(cx, cy, rx, ry, 315, 105, dk(c, k)) + (kl ? lune(cx, cy, rx * .92, ry * .92, 165, 275, lit(c, kl)) : '');
  const rr = (x, y, w, h, r) => `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`;
  // planes clipped to a shape: everything right of x0 / left of x1 / below y0 / above y1
  const right = (d, x0, c) => split(d, rect(x0, -3000, 6000, 6000), c);
  const left = (d, x1, c) => split(d, rect(x1 - 6000, -3000, 6000, 6000), c);
  const below = (d, y0, c) => split(d, rect(-3000, y0, 6000, 6000), c);
  const above = (d, y1, c) => split(d, rect(-3000, y1 - 6000, 6000, 6000), c);
  // flat drop shade (hanging cards, paper) and the soft contact shadow under things that stand
  const drop = (d, dx = 4, dy = 6, op = .16) => `<path d="${d}" transform="translate(${dx} ${dy})" fill="${SHC}" opacity="${op}"/>`;
  const SHD = (x, y, rx, ry, o = 1) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, o * 1.15))}"/>`;
  const star4 = (x, y, r, c = '#fff6dc', op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .14)} ${f1(-r * .14)} ${f1(r)} 0Q${f1(r * .14)} ${f1(r * .14)} 0 ${f1(r)}Q${f1(-r * .14)} ${f1(r * .14)} ${f1(-r)} 0Q${f1(-r * .14)} ${f1(-r * .14)} 0 ${f1(-r)}Z" fill="${c}"${op < 1 ? ` opacity="${f2(op)}"` : ''}/>`;
  const txt1 = (x, y, str, size, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 900}" font-size="${f1(size)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''} fill="${o.fill || INK}"${o.op !== undefined ? ` opacity="${o.op}"` : ''}>${esc(str)}</text>`;
  const STEEL = { l: '#e4dfd6', b: '#b8b1a7', d: '#878078' }, SILV = { l: '#f3f1ec', b: '#cdc9c2', d: '#918c86' };
  const BRZ = { l: '#dcaa72', b: '#bf8752', d: '#8a5a34' }, BUR = { l: '#dcc190', b: '#c6a470', d: '#9c7d50' }, TWINE = '#cfae74';
  const GOLD = { l: PAL.goldLit, b: PAL.gold, d: PAL.goldDk };

  // ───────── shared little helpers on PROP ─────────
  PROP._glint = (x, y, sz, op = 1) => star4(x, y, sz * 1.1, '#fff8e2', op);
  PROP._bolt = (x, y, r = 5) => c1(x, y, r, STEEL.b) + lune(x, y, r, r, 315, 105, STEEL.d) + `<path d="M${f1(x - r * .55)} ${f1(y + r * .2)}L${f1(x + r * .55)} ${f1(y - r * .2)}" stroke="${dk(STEEL.d, .2)}" stroke-width="${f1(Math.max(1.2, r * .3))}"/>`;
  PROP._hole = (x, y, r = 4) => c1(x, y, r, '#3a2a22') + lune(x, y, r, r, 0, 90, PAL.woodDk);
  PROP._text = (x, y, str, size, o = {}) => {
    const fam = o.font || 'Fraunces', wt = o.weight || 900;
    const sz = o.max ? fitSize(String(str).replace(/'/g, '\u2019'), o.max, size, fam, wt, o.ls || 0) : size;
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''} fill="${o.fill || INK}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}" paint-order="stroke"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>${esc(str)}</text>`;
  };
  // smoke / flour cloud: flat cream puffs with a warm shade underside (no outline; line/sw are ignored)
  PROP._puffs = (pts, line, sw, fillC, op = 1) => {
    if (!pts.length) return '';
    const c = '#f6f0e4', sh = '#ddd2bf';
    return `<g opacity="${f2(op)}">${pts.map(([x, y, r]) => c1(x + r * .1, y + r * .16, r, sh)).join('')}${pts.map(([x, y, r]) => c1(x, y, r, c)).join('')}${pts.map(([x, y, r]) => c1(x - r * .3, y - r * .32, r * .42, CREAM)).join('')}</g>`;
  };
  PROP._weave = (id, d, x0, y0, x1, y1, col, op = .22) => pat(d, 'weave', 'd', Math.min(.2, op * .6));
  shadow = (x, y, rx, ry = rx * .18, o = .5) => SHD(x, y, rx, ry, o);

  // ═════════════════════ COINS (global coin(): the same planar oak-leaf coin as Sammy's) ═════════════════════
  coin = (x, y, r = 16, o = {}) => STYLE.coin(x, y, r * 1.05, o);

  // ═════════════════════ 1. THE SIX TRAIT ICONS ═════════════════════
  // Same medallion (r 70) and the same glyph silhouettes as style 1 (so the chalk versions match), now in flat planes:
  // a two-tone rim in the trait colour, a recessed cream disc, the glyph lit upper-left and shaded lower-right.
  const TRAIT1 = PROP.trait;
  PROP.TRAIT_COL = { durable: PAL.slateLit, portable: PAL.moss, divisible: PAL.coral, uniform: PAL.ochre, limited: mx(PAL.wood, PAL.woodDk, .55), accepted: PAL.plumLit };
  const SHIELD = 'M0 -46 C12 -37 27 -34 40 -35 C42 -4 36 24 0 47 C-36 24 -42 -4 -40 -35 C-27 -34 -12 -37 0 -46Z';
  const SHIELD_L = 'M0 -46 C-12 -37 -27 -34 -40 -35 C-42 -4 -36 24 0 47Z';
  const G2 = {
    durable() {
      const B = '#5d7b91';
      let s = fill(SHIELD, dk(B, .2)) + fill(SHIELD_L, lit(B, .08));
      s += ln('M0 -33 C9 -26 20 -24 29 -25 C30 -4 26 15 0 33 C-26 15 -30 -4 -29 -25 C-20 -24 -9 -26 0 -33Z', lit(B, .5), 3.6);
      s += GEO.leaf(0, -1, .48, 0, PAL.gold, { lit: PAL.goldLit });
      s += [[-24, -22], [24, -22], [0, 32]].map(([x, y]) => c1(x, y, 3.4, CREAM) + lune(x, y, 3.4, 3.4, 315, 105, lit(B, .55))).join('');
      return s;
    },
    portable() {
      const G = '#86a06e';
      let s = ln('M-13 -36 C-13 -55 13 -55 13 -36', dk(G, .34), 8);
      s += fill(rr(-43, -4, 16, 34, 7), dk(G, .22)) + fill(rr(27, -4, 16, 34, 7), dk(G, .32));
      const body = rr(-32, -40, 64, 84, 20);
      s += fill(body, G) + right(body, 14, dk(G, .17)) + left(body, -20, lit(G, .1));
      const flap = 'M-32 -14 C-32 -33 -22 -40 -8 -40 H8 C22 -40 32 -33 32 -14 C20 -5 -20 -5 -32 -14Z';
      s += fill(flap, dk(G, .12)) + right(flap, 14, dk(G, .26)) + ln('M-26 -30 C-22 -36 -14 -38 -6 -38', lit(G, .2), 2.4);
      s += fill(rr(-5, -12, 10, 16, 2), dk(G, .36)) + fill(rr(-8, 0, 16, 11, 2.5), PAL.gold) + fill(rr(-4, 3, 8, 5, 1.5), PAL.goldDk);
      const pk = rr(-22, 15, 44, 24, 9);
      s += fill(pk, lit(G, .18)) + right(pk, 10, G) + ln('M-15 22 H15', CREAM, 2, 'stroke-dasharray="3 4" opacity=".85"');
      return s;
    },
    divisible() {
      const R0 = 42, Ri = 31, CR = '#e6b96c', FI = mx(PAL.verm, PAL.coralDk, .45);
      const wedge = (a0, a1, r) => `M0 0 L${f1(r * Math.cos(a0))} ${f1(r * Math.sin(a0))} A${r} ${r} 0 0 1 ${f1(r * Math.cos(a1))} ${f1(r * Math.sin(a1))}Z`;
      let s = '';
      for (let i = 0; i < 6; i++) {
        const a0 = (-90 + i * 60) * Math.PI / 180, a1 = a0 + Math.PI / 3, am = (a0 + a1) / 2, pull = (i === 0 ? 11 : 0) + 2.2;
        const k = Math.cos(am - 225 * Math.PI / 180), cr = k > .4 ? lit(CR, .14) : k < -.4 ? dk(CR, .18) : CR, fi = k > .4 ? lit(FI, .08) : k < -.4 ? dk(FI, .14) : FI;
        let w = fill(wedge(a0, a1, R0), cr) + fill(wedge(a0 + .07, a1 - .07, Ri), fi);
        w += c1(Math.cos(am) * 18, Math.sin(am) * 18, 3.4, dk(FI, .35)) + c1(Math.cos(am + .3) * 25, Math.sin(am + .3) * 25, 2.4, lit(FI, .35));
        w += `<path d="M${f1(Math.cos(a0 + .12) * 37)} ${f1(Math.sin(a0 + .12) * 37)} A37 37 0 0 1 ${f1(Math.cos(a1 - .12) * 37)} ${f1(Math.sin(a1 - .12) * 37)}" fill="none" stroke="${lit(CR, .45)}" stroke-width="2.4" stroke-dasharray="3 5"/>`;
        s += `<g transform="translate(${f1(Math.cos(am) * pull)} ${f1(Math.sin(am) * pull + 3)})">${w}</g>`;
      }
      return s;
    },
    uniform() {
      let s = '';
      for (const x of [-32, 0, 32]) s += c1(x, 4, 16.5, dk(PAL.goldDk, .16)) + STYLE.coin(x, 0, 16.5);
      s += ln('M-44 28 H46', INK, 3.2, 'stroke-dasharray="0.1 8" opacity=".42"') + ln('M-44 -24 H46', INK, 3.2, 'stroke-dasharray="0.1 8" opacity=".42"');
      return s;
    },
    limited() {
      const W0 = mx(PAL.woodLit, PAL.wood, .45);
      let s = '';
      for (const y of [-13, 13]) s += fill(rr(-47, y, 94, 10, 2.5), PAL.woodDk) + fill(rect(-46, y + 6.5, 92, 3.5), dk(PAL.woodDk, .2));
      for (const x of [-36, -18, 0, 18, 36]) {
        s += fill(`M${x - 7} 38 V-21 L${x} -34 L${x + 7} -21 V38Z`, W0) + fill(`M${x} -34 L${x + 7} -21 V38 H${x}Z`, dk(W0, .2));
        s += c1(x - 3, -7, 1.8, PAL.barkDk) + c1(x - 3, 19, 1.8, PAL.barkDk);
      }
      s += fill(rect(-50, 37, 100, 4), PAL.mossDk) + GEO.tuft(-44, 39, .34, { col: PAL.sage, seed: 2, n: 4 }) + GEO.tuft(45, 39, .3, { col: PAL.sage, seed: 5, n: 4 });
      return s;
    },
    accepted() {
      const SK1 = '#ebbd98', SK2 = PAL.woodLit, SL1 = PAL.teal, SL2 = PAL.coral;
      const sl1 = 'M-62 34 L-50 6 L-28 17 L-38 44Z', sl2 = 'M62 34 L50 6 L28 17 L38 44Z';
      let s = fill(sl1, SL1) + fill('M-62 34 L-56 20 L-35 31 L-38 44Z', dk(SL1, .18)) + fill(sl2, SL2) + fill('M62 34 L56 20 L35 31 L38 44Z', dk(SL2, .18));
      s += ln('M-51 9 L-60 31', lit(SL1, .4), 3) + ln('M51 9 L60 31', lit(SL2, .4), 3);
      const LH = 'M-46 12 C-40 0 -28 -10 -12 -14 L8 -17 C17 -18 20 -9 13 -6 L0 2 C-8 12 -22 22 -34 30Z';
      s += fill(LH, SK1) + split(LH, 'M-60 18 L10 -4 L10 40 L-60 40Z', dk(SK1, .14));
      const RH = 'M46 12 C40 0 28 -8 14 -10 L-6 -10 C-14 -8 -14 2 -8 4 L6 10 C16 18 26 24 36 30Z';
      s += drop(RH, 1.5, 2.5, .22) + fill(RH, SK2) + split(RH, 'M-20 6 L60 6 L60 40 L-20 40Z', dk(SK2, .16));
      for (let i = 0; i < 4; i++) {
        const cx = -15 + i * 9, cy = 4 + i, fr = `<rect x="${cx - 5}" y="${cy - 12}" width="10" height="24" rx="5"`;
        s += `${fr} transform="translate(1.6 1.8) rotate(28 ${cx} ${cy})" fill="${dk(SK2, .34)}" opacity=".7"/>${fr} transform="rotate(28 ${cx} ${cy})" fill="${lit(SK2, .08)}"/>`;
      }
      const TH = 'M-8 -14 C-2 -27 16 -29 25 -21 C21 -13 8 -11 -2 -9Z';
      s += drop(TH, 1.5, 2.2, .25) + fill(TH, SK1) + ln('M2 -23 Q12 -27 20 -23', lit(SK1, .5), 2.2);
      s += ln('M-38 8 C-30 0 -20 -6 -10 -10', lit(SK1, .45), 2.4);
      return s;
    },
  };
  PROP.trait = (name, x, y, s = 1, o = {}) => {
    if (o.chalk) return TRAIT1(name, x, y, s, o);
    const fn = G2[name]; if (!fn) return '';
    const pop = o.pop === undefined ? 1 : clamp(o.pop); if (pop <= 0) return '';
    const col = PROP.TRAIT_COL[name], k = popScale(pop);
    let g = '';
    if (o.glow) g += c1(0, 0, 150, 'url(#stGlow)', `opacity="${f2(clamp(o.glow) * (o.t !== undefined ? .85 + .15 * Math.sin(o.t * 4) : 1))}"`);
    if (o.badge !== false) {
      g += c1(3, 7, 70, SHC, 'opacity=".2"') + c1(0, 0, 70, col) + lune(0, 0, 70, 70, 315, 105, dk(col, .2)) + lune(0, 0, 68, 68, 165, 275, lit(col, .13));
      g += c1(0, 0, 59, dk(col, .36)) + c1(0, 0, 56.5, mx(CREAM, col, .1)) + lune(0, 0, 56.5, 56.5, 150, 300, mx(PAL.paper, col, .14));
    }
    g += o.badge === false ? `<g transform="scale(1.3)">${fn()}</g>` : fn();
    if (o.label) {
      const word = typeof o.label === 'string' ? o.label : name.toUpperCase();
      g += txt(0, 120, word, { size: 36, font: 'Nunito', weight: 900, fill: o.labelFill || '#fff7e6', max: 230 });
    }
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2((o.rot || 0) - (1 - pop) * 25)}) scale(${(Math.round(s * k * 1e4) / 1e4)})"${pop < .3 ? ` opacity="${f2(pop / .3)}"` : ''}>${g}</g>`;
  };

  // ═════════════════════ 2. TRADING-GAME TREASURES ═════════════════════
  // the acorn: a two-tone nut split down the middle, a lattice-patterned cap lit on the left, a curled stem
  const NUT = 'M-21 -6 C-23 16 -9 33 0 39 C9 33 23 16 21 -6Z', NUT_L = 'M-21 -6 C-23 16 -9 33 0 39V-6Z';
  const CAP = 'M-26 -4 C-30 -28 30 -28 26 -4 C14 1 -14 1 -26 -4Z', CAP_L = 'M-26 -4C-28 -16 -14 -22 0 -22V-.3C-10 -.3 -20 -1.5 -26 -4Z';
  PROP._acorn = (x, y, s = 1, rot = 0, v = 0) => {
    const b = v > .5 ? mx(PAL.ochre, PAL.wood, .45) : PAL.ochre, c = PAL.woodDk;
    let g = fill(NUT, dk(b, .17)) + fill(NUT_L, lit(b, .05)) + ln('M-12 2 C-13 13 -8 22 -3 28', lit(b, .4), 3.5, 'opacity=".7"') + fill('M-2 37 L0 44 L2 37Z', PAL.barkDk);
    g += fill(CAP, c) + fill(CAP_L, lit(c, .14)) + pat(CAP, 'lattice', 'l', .3) + ln('M-22 -4 C-10 0 10 0 22 -4', dk(c, .25), 2.4);
    g += `<path d="M-1 -21 q1 -9 8 -12 l1.5 3 q-5 2 -6 9Z" fill="${PAL.barkDk}"/>`;
    return `<g transform="${tr(x, y, s, rot)}">${g}</g>`;
  };
  PROP.acornPile = (x, y, s = 1, n = 7) => {
    n = Math.max(1, Math.round(n));
    const r = R(91 + n * 13);
    let b = 1; while (b * (b + 1) / 2 < n) b++;
    const pts = []; let left0 = n;
    for (let row = 0; left0 > 0 && row < b; row++) {
      const cnt = Math.min(left0, b - row);
      for (let i = 0; i < cnt; i++) {
        const lying = row === 0 && r() < .45;
        pts.push([row, (i - (cnt - 1) / 2) * 46 + (r() - .5) * 8, -36 - row * 38 + (r() - .5) * 6 + (lying ? 8 : 0), lying ? (r() < .5 ? -1 : 1) * (70 + r() * 25) : (r() - .5) * 60, r()]);
      }
      left0 -= cnt;
    }
    pts.sort((a, b2) => b2[0] - a[0]);
    let g = SHD(0, 4, b * 25 + 18, 13, .85);
    for (const [, px, py, rot, v] of pts) g += PROP._acorn(px, py, 1, rot, v);
    return PROP._g(x, y, s, 0, g);
  };
  // global acorn(x,y,s,open): the big acorn (nut 68 wide, cap lifts and tilts open with `open`)
  acorn = (x, y, s = 1, open = 0) => {
    const b = PAL.ochre, c = PAL.woodDk;
    let g = fill('M-34 -40 C-34 10 -14 40 0 48 C14 40 34 10 34 -40Z', dk(b, .17)) + fill('M-34 -40 C-34 10 -14 40 0 48V-40Z', lit(b, .05));
    g += ln('M-20 -28 C-20 0 -9 20 -2 28', lit(b, .42), 6, 'opacity=".65"');
    const cp = 'M-42 4 C-44 -30 44 -30 42 4Z';
    let cap = fill(cp, c) + fill('M-42 4C-43 -13 -21.5 -21.5 0 -21.5V4Z', lit(c, .14)) + pat(cp, 'lattice', 'l', .32) + fill(rect(-42, 0, 84, 4), dk(c, .25));
    cap += `<path d="M-2 -21 q4 -16 12 -18 l2 4 q-6 2 -9 14Z" fill="${PAL.barkDk}"/>`;
    g += `<g transform="translate(0 -40) rotate(${f2(-open * 40)} -40 0) translate(0 ${f2(-open * 30)})">${cap}</g>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${g}</g>`;
  };
  // berries: muted red rounds with a shade lune, a lit lune and one cream glint
  const BER = ['#c0493d', '#a8414a', '#cf6040'];
  PROP._berry = (x, y, r, v = 0, rot = 0) => {
    const c = BER[v < .4 ? 0 : v < .75 ? 1 : 2];
    return `<g transform="translate(${f1(x)} ${f1(y)})">${c1(0, 0, r, c)}${lune(0, 0, r, r, 320, 110, dk(c, .22))}${lune(0, 0, r * .9, r * .9, 170, 255, lit(c, .16))}${c1(-r * .36, -r * .4, r * .2, '#fbe9dc', 'opacity=".85"')}${c1(r * .3, r * .34, r * .12, dk(c, .45))}</g>`;
  };
  PROP.berry = (x, y, s = 1, squish = 0) => {
    const q = clamp(squish), r = 24, e = Ease.sine(q), c = BER[0];
    const sy = 1 - .8 * e, sx = 1 + .85 * e;
    let g = SHD(0, 0, r * 1.15 * sx, 6, .7);
    if (q > .2) {
      const k = clamp((q - .2) / .55), rr2 = R(77);
      let sp = '';
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI + (rr2() - .5) * .3, d = r * (1.1 + 1.5 * k) * (.6 + rr2() * .5); sp += e1(Math.cos(a) * d, -2 + Math.sin(a) * d * .25, 2.5 + rr2() * 4 * k, 1.6 + rr2() * 2 * k, dk(c, .1)); }
      g += `<path d="${PROP._blob(PROP._polar(R(5), 10, r * (1 + 1.1 * k), r * .26 * (1 + .6 * k), .18).map(([a, b]) => [a, b - 2]))}" fill="${dk(c, .12)}" opacity="${f2(clamp(k * 2))}"/>` + sp;
    }
    let b = c1(0, 0, r, c) + lune(0, 0, r, r, 320, 110, dk(c, .22)) + lune(0, 0, r * .9, r * .9, 170, 255, lit(c, .16));
    b += e1(-8, -9, 6.5, 4, '#fbe9dc', `transform="rotate(-35 -8 -9)" opacity="${f2(.8 * (1 - q * .7))}"`);
    if (q > .3) b += ln('M-14 4 Q-4 9 6 4 M-6 12 Q4 15 14 10', dk(c, .4), 2, `opacity="${f2(clamp((q - .3) * 2))}"`);
    g += `<g transform="translate(0 ${f1(-r * sy)}) scale(${f2(sx)} ${f2(sy)})">${b}</g>`;
    g += `<g transform="translate(0 ${f1(-2 * r * sy + 2)}) rotate(${f2(-20 - 60 * e)}) scale(1 ${f2(1 - .4 * e)})">${ln('M0 0 q2 -10 8 -14', PAL.mossDk, 3)}<path d="M4 -8 C10 -16 22 -16 26 -10 C20 -4 10 -4 4 -8Z" fill="${PAL.sage}"/><path d="M4 -8 C14 -10 20 -10 26 -10 C20 -4 10 -4 4 -8Z" fill="${PAL.sageDk}"/></g>`;
    return PROP._g(x, y, s, 0, g);
  };
  PROP.berryBasket = (x, y, s = 1) => {
    const r = R(313), W = PAL.wood;
    const body = 'M-90 -92 C-88 -40 -72 -6 -56 0 H56 C72 -6 88 -40 90 -92 Z';
    let g = SHD(0, 2, 110, 16, .85);
    const hd = 'M-78 -98 C-74 -214 74 -214 78 -98';
    g += ln(hd, PAL.woodDk, 10) + ln(hd, PAL.woodLit, 4, 'stroke-dasharray="7 7"');
    g += e1(0, -92, 90, 20, PAL.barkDk);
    const bs = [];
    for (let i = 0; i < 34; i++) { const u = (r() - .5) * 2, h = Math.max(0, 1 - u * u); bs.push([u * 76, -92 - h * (18 + r() * 38) + r() * 8, 13 + r() * 5, r(), r() * 360]); }
    bs.sort((a, b2) => a[1] - b2[1]);
    bs.slice(0, 18).forEach(b2 => g += PROP._berry(b2[0], b2[1], b2[2], b2[3], b2[4]));
    g += `<path d="M-30 -132 C-20 -152 4 -154 10 -140 C0 -132 -16 -128 -30 -132Z" fill="${PAL.sage}"/><path d="M-30 -132 C-16 -138 0 -140 10 -140 C0 -132 -16 -128 -30 -132Z" fill="${PAL.sageDk}"/>`;
    g += `<path d="M36 -118 C52 -136 74 -128 74 -114 C62 -110 48 -110 36 -118Z" fill="${PAL.sageLit}"/><path d="M36 -118 C50 -118 62 -116 74 -114 C62 -110 48 -110 36 -118Z" fill="${PAL.sage}"/>`;
    bs.slice(18).forEach(b2 => g += PROP._berry(b2[0], b2[1], b2[2], b2[3], b2[4]));
    // woven body: wood planes + weave pattern
    g += fill(body, W) + left(body, -34, lit(W, .12)) + right(body, 36, dk(W, .2)) + pat(body, 'weave', 'd', .2);
    for (let j = 0; j < 6; j++) { const yy = -78 + j * 13; g += ln(`M-90 ${yy} C-30 ${yy + 5} 30 ${yy + 5} 90 ${yy}`, dk(W, .25), 1.6, 'opacity=".5"'); }
    // braided front rim
    const rim = 'M-90 -92 A90 20 0 0 0 90 -92';
    g += ln(rim, PAL.woodDk, 13) + ln(rim, PAL.woodLit, 8, 'stroke-dasharray="5 6"') + ln('M-80 -86 A88 18 0 0 0 0 -73', lit(PAL.woodLit, .3), 2.4, 'opacity=".7"');
    return PROP._g(x, y, s, 0, g);
  };
  // one downy feather pointing up from (0,0): two vanes (lit / shade), a darker tip, cream shaft and fluff
  const FEA = [['#e1d9cc', '#c8bdae', '#a2958a'], ['#d4cabb', '#bab0a1', '#8f8376'], ['#e9e2d6', '#d4cbbd', '#b1a597']];
  PROP._feather = (L, W, bend, seed, tone = 0) => {
    const r = R(seed * 17 + 3), P0 = [0, 0], P1 = [bend * .25, -L * .5], P2 = [bend, -L], T = FEA[tone % 3];
    const at = (u) => { const c = PROP._qb(P0, P1, P2, u), tg = PROP._qt(P0, P1, P2, u), tl = Math.hypot(tg[0], tg[1]); return [c, -tg[1] / tl, tg[0] / tl, tg[0] / tl, tg[1] / tl]; };
    const prof = (u) => { const v = clamp((u - .2) / .8); return v <= 0 ? 0 : Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.7) / 2), .8) * (v > .72 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - .72) / .28, 2))) : 1); };
    const N = 18, nL = [.5 + r() * .12, .78 + r() * .06], nR = [.4 + r() * .1, .66 + r() * .08], A = [], Bv = [], S0 = [];
    for (let i = 0; i <= N; i++) {
      const u = .2 + .8 * i / N, [c, nx, ny, tx, ty] = at(u), w = prof(u);
      const wl = W * w * (1 + (r() - .5) * .08), wr = W * .72 * w * (1 + (r() - .5) * .08);
      S0.push(c); A.push([c[0] + nx * wl, c[1] + ny * wl]); Bv.push([c[0] - nx * wr, c[1] - ny * wr]);
      for (const nu of nL) if (Math.abs(u - nu) < .8 / N / 2) { const k = wl * .55; A.push([c[0] + nx * (wl - k) + tx * 3, c[1] + ny * (wl - k) + ty * 3], [c[0] + nx * wl + tx * 9, c[1] + ny * wl + ty * 9]); }
      for (const nu of nR) if (Math.abs(u - nu) < .8 / N / 2) { const k = wr * .5; Bv.push([c[0] - nx * (wr - k) + tx * 3, c[1] - ny * (wr - k) + ty * 3], [c[0] - nx * wr + tx * 9, c[1] - ny * wr + ty * 9]); }
    }
    const tip = [P2[0] + bend * .02, P2[1] - 2], P = pts => 'M' + pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join('L') + 'Z';
    const dA = P(A.concat([tip], S0.slice().reverse())), dB = P(S0.concat([tip], Bv.slice().reverse())), dAll = P(A.concat([tip], Bv.slice().reverse()));
    const id = uid('prFe');
    let s = `<path d="${dA}" fill="${T[1]}"/><path d="${dB}" fill="${T[0]}"/><clipPath id="${id}"><path d="${dAll}"/></clipPath><g clip-path="url(#${id})">`;
    { const [c] = at(.92); s += c1(c[0], c[1], L * .15, T[2], 'opacity=".8"'); }
    let bb = '';
    for (let i = 0; i <= 9; i++) { const u = .26 + .7 * i / 9, [c, nx, ny, tx, ty] = at(u), w = W * 1.3; bb += `M${f1(c[0])} ${f1(c[1])}L${f1(c[0] + nx * w + tx * w * .9)} ${f1(c[1] + ny * w + ty * w * .9)}M${f1(c[0])} ${f1(c[1])}L${f1(c[0] - nx * w + tx * w * .9)} ${f1(c[1] - ny * w + ty * w * .9)}`; }
    s += ln(bb, CREAM, 1.6, 'opacity=".45"') + `</g>`;
    for (let i = 0; i < 6; i++) { const u = .24 + r() * .2, sd = i % 2 ? 1 : -1, [c, nx, ny, tx, ty] = at(u), w = W * prof(u) * (sd > 0 ? 1 : .72); s += ln(`M${f1(c[0] + sd * nx * w * .8)} ${f1(c[1] + sd * ny * w * .8)} l${f1(sd * nx * 9 + tx * 5)} ${f1(sd * ny * 9 + ty * 5)}`, sd > 0 ? T[1] : T[0], 2); }
    const sd2 = `M0 0 Q${f1(P1[0])} ${f1(P1[1])} ${f1(P2[0] * .97)} ${f1(P2[1] * .96)}`;
    s += ln(sd2, dk(T[1], .12), 4.4) + ln(sd2, CREAM, 2.2);
    const fc = []; for (let i = 0; i < 6; i++) { const [c] = at(.12 + r() * .14); fc.push([c[0] + (r() - .5) * W * 1.2, c[1], W * (.28 + r() * .18)]); }
    for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1, len = W * (.8 + r() * .8), [c] = at(.1 + r() * .16); s += ln(`M${f1(c[0])} ${f1(c[1])} q${f1(sd * len * .5)} ${f1(-6 - r() * 6)} ${f1(sd * len)} ${f1(-2 + r() * 8)}`, T[0], 3); }
    s += fc.map(([x, y, rr2]) => c1(x + 1.5, y + 2, rr2, T[1])).join('') + fc.map(([x, y, rr2]) => c1(x, y, rr2, '#f3eee6')).join('');
    return s;
  };
  PROP.featherBundle = (x, y, s = 1) => {
    const F = [[-40, 150, 22, -16, 1], [-20, 176, 24, -10, 0], [0, 192, 25, 4, 2], [20, 174, 24, 12, 1], [40, 148, 22, 18, 0]];
    let g = SHD(0, 2, 70, 10, .8);
    g += ln('M-6 0 L-2 -22 M0 2 L1 -22 M6 0 L3 -22', '#ede6d8', 3.4);
    [0, 4, 1, 3, 2].forEach(i => { const [a, L, W, b, tone] = F[i]; g += `<g transform="translate(0 -22) rotate(${a})">${PROP._feather(L, W, b, i + 1, tone)}</g>`; });
    const tw = TWINE;
    g += [-31, -25, -19].map((yy, i) => e1(0, yy, 13, 4.5, i % 2 ? dk(tw, .12) : tw)).join('');
    g += `<path d="M0 -26 C-10 -44 -34 -40 -28 -26 C-24 -18 -10 -22 0 -26Z" fill="${tw}"/><path d="M0 -26 C10 -44 34 -40 28 -26 C24 -18 10 -22 0 -26Z" fill="${dk(tw, .16)}"/>`;
    g += ln('M0 -26 C-6 -14 -16 -6 -20 4', tw, 3.4) + ln('M0 -26 C6 -12 12 -4 20 6', dk(tw, .16), 3.4) + c1(0, -26, 4.5, dk(tw, .26));
    return PROP._g(x, y, s, 0, g);
  };
  PROP.coinStack = (x, y, s = 1, n = 5) => {
    n = Math.max(1, Math.round(n));
    const r = R(7 + n * 3), rx = 26, ry = 10, h = 7;
    let g = SHD(0, 2, rx * 1.45, 9, .85);
    for (let i = 0; i < n; i++) {
      const cx = (r() - .5) * 5, cy = -ry - h - i * h;
      const edge = `M${f1(cx - rx)} ${cy} V${cy + h} A${rx} ${ry} 0 0 0 ${f1(cx + rx)} ${cy + h} V${cy} Z`;
      g += fill(edge, PAL.goldDk) + left(edge, cx - 8, mx(PAL.goldDk, PAL.gold, .5)) + `<path d="M${f1(cx - rx)} ${cy + h * .5} A${rx} ${ry} 0 0 0 ${f1(cx + rx)} ${cy + h * .5}" stroke="${dk(PAL.goldDk, .25)}" stroke-width="1.6" fill="none" stroke-dasharray="1.5 3.5" opacity=".7"/>`;
      g += e1(cx, cy, rx, ry, PAL.gold) + lune(cx, cy, rx, ry, 120, 300, PAL.goldLit);
      if (i === n - 1) g += e1(cx, cy, rx * .66, ry * .66, PAL.gold) + `<path d="M${f1(cx - 8)} ${cy} C${f1(cx - 3)} ${cy - 5} ${f1(cx + 3)} ${cy - 5} ${f1(cx + 8)} ${cy}Z" fill="${mx(PAL.goldDk, PAL.gold, .45)}"/><path d="M${f1(cx - 8)} ${cy} C${f1(cx - 3)} ${cy + 5} ${f1(cx + 3)} ${cy + 5} ${f1(cx + 8)} ${cy}Z" fill="${PAL.goldDk}"/>`;
    }
    return PROP._g(x, y, s, 0, g);
  };

  // ═════════════════════ 3. BENNY'S CHASE ═════════════════════
  const STRAW = PAL.honey;
  PROP.broom = (x, y, s = 1, o = {}) => {
    const nb = o.bristles === undefined ? 99 : Math.max(0, Math.round(o.bristles)), r = R(41);
    const hd = rr(-8, -332, 16, 232, 8);
    let g = fill(hd, PAL.wood) + left(hd, -1, PAL.woodLit) + c1(0, -318, 3.2, PAL.barkDk);
    if (nb >= 20) {
      const head = 'M-22 -88 C-40 -60 -68 -30 -80 0 L80 0 C68 -30 40 -60 22 -88Z';
      g += fill(head, STRAW) + split(head, 'M2 -90 L90 -90 L90 6 L26 6Z', dk(STRAW, .17)) + split(head, 'M-90 -90 L-14 -90 L-48 6 L-90 6Z', lit(STRAW, .12));
      let st = ''; for (let i = 0; i < 14; i++) { const u = i / 13, xt = lerp(-17, 17, u), xb = lerp(-74, 74, u) + (r() - .5) * 6; st += `M${f1(xt)} -82 Q${f1(lerp(xt, xb, .55))} -40 ${f1(xb)} -3`; }
      g += ln(st, dk(STRAW, .3), 1.8, 'opacity=".55"');
      g += `<path d="M-80 0 ${Array.from({ length: 16 }, (_, i) => `L${f1(-80 + (i + .5) * 10)} ${f1(3 + r() * 5)} L${f1(-80 + (i + 1) * 10)} 0`).join(' ')}Z" fill="${dk(STRAW, .22)}"/>`;
      g += ln('M-50 -46 C-20 -52 20 -52 50 -46', PAL.coralDk, 6) + ln('M-44 -47 C-20 -52 20 -52 44 -47', lit(PAL.coral, .3), 1.6, 'stroke-dasharray="3 5"');
    } else {
      let st = '';
      for (let i = 0; i < nb; i++) {
        const u = nb === 1 ? .5 : i / (nb - 1), x0 = lerp(-12, 12, u), len = 74 + r() * 12, sd = x0 < -2 ? -1 : x0 > 2 ? 1 : 0;
        const x1 = x0 + sd * (12 + r() * 10) + (r() - .5) * 6, kx = x0 + sd * 4 + (r() - .5) * 8;
        st += `M${f1(x0)} -86 Q${f1(kx)} ${f1(-86 + len * .5)} ${f1(x1)} ${f1(-86 + len)}`;
      }
      g += ln(st, dk(STRAW, .12), 3.4);
      for (let i = 0; i < 7; i++) g += ln(`M${f1(-16 + i * 5.3)} -86 v${f1(3 + r() * 3)}`, dk(STRAW, .3), 2.5);
    }
    const col = 'M-19 -114 H19 L24 -84 H-24Z';
    g += fill(col, PAL.coral) + fill('M4 -114 H19 L24 -84 H6Z', dk(PAL.coral, .18)) + fill(rect(-20, -112, 40, 4), lit(PAL.coral, .25));
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP._nail = (x, y, len, a) => {
    const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), ex = x + sa * len, ey = y + ca * len;
    return `<path d="M${f1(x)} ${f1(y)} L${f1(ex)} ${f1(ey)}" stroke="${STEEL.d}" stroke-width="4.4"/><path d="M${f1(x - .9)} ${f1(y + 2)} L${f1(ex - .9)} ${f1(ey - 2)}" stroke="${STEEL.l}" stroke-width="1.6"/>` + e1(x, y, 6.5, 2.8, STEEL.b, `transform="rotate(${f2(-a)} ${f1(x)} ${f1(y)})"`);
  };
  PROP.nails = (x, y, s = 1) => {
    const r = R(55);
    let g = SHD(0, 2, 92, 10, .8);
    g += fill('M-64 -60 L-55 -76 H55 L64 -60Z', PAL.barkDk);
    const ns = []; for (let i = 0; i < 16; i++) ns.push([-46 + (i % 8) * 13 + (r() - .5) * 6, -80 - r() * 22 - (i < 8 ? 0 : 6), (r() - .5) * 50]);
    ns.sort((a, b) => a[1] - b[1]).forEach(([nx, ny, a]) => g += PROP._nail(nx, ny, 40, a));
    const bx = rr(-64, -62, 128, 62, 4);
    g += fill(bx, PAL.wood) + right(bx, 40, dk(PAL.wood, .16)) + fill(rect(-64, -62, 128, 7), PAL.woodLit) + fill(rect(-64, -41, 128, 2.5), dk(PAL.wood, .22)) + pat(bx, 'stripes', 'd', .07);
    g += [[-56, -52], [56, -52], [-56, -8], [56, -8]].map(([a, b]) => c1(a, b, 2.6, PAL.barkDk)).join('');
    g += PROP._text(0, -12, 'NAILS', 22, { font: 'Nunito', fill: PAL.barkDk, ls: 2, op: .9 });
    g += PROP._nail(-80, -6, 34, 72) + PROP._nail(70, -3, 34, -64) + PROP._nail(88, -12, 30, -80);
    return PROP._g(x, y, s, 0, g);
  };
  PROP.stringBall = (x, y, s = 1, o = {}) => {
    const R0 = 40, id = uid('prSb'), t = o.t || 0, sw = o.t !== undefined ? Math.sin(t * 2.2) * 6 : 0, T = TWINE;
    let g = '';
    if (o.hang) g += ln(`M0 ${-R0 + 6} V${-R0 - o.hang}`, dk(T, .12), 3);
    if (o.end !== false) {
      const L = o.endLen || 1, d = `M28 28 C${f1(44 + sw * .3)} ${f1(48 * L)} ${f1(26 + sw)} ${f1(70 * L)} ${f1(48 + sw)} ${f1(84 * L)} S${f1(70 + sw * .6)} ${f1(98 * L)} ${f1(62 + sw * 1.2)} ${f1(114 * L)}`;
      g += ln(d, dk(T, .14), 3.4);
    }
    g += c1(0, 0, R0, T) + lune(0, 0, R0, R0, 315, 105, dk(T, .2)) + lune(0, 0, R0 * .92, R0 * .92, 165, 270, lit(T, .2));
    g += `<clipPath id="${id}"><circle r="${R0 - 1}"/></clipPath><g clip-path="url(#${id})" fill="none">`;
    [[-30, .32], [20, .5], [70, .28], [110, .45], [150, .35], [-70, .55], [40, .2]].forEach(([a, k], i) => g += `<ellipse rx="${R0 * .98}" ry="${f1(R0 * k)}" transform="rotate(${a})" stroke="${dk(T, .3)}" stroke-width="2.2" opacity=".55"/>` + (i % 2 ? '' : `<ellipse rx="${R0 * .98}" ry="${f1(R0 * k - 2.5)}" transform="rotate(${a})" stroke="${lit(T, .4)}" stroke-width="1.3" opacity=".7"/>`));
    g += `</g>`;
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.priceTag = (x, y, s = 1, text = '?', o = {}) => {
    const w = o.w || 170, h = o.h || 210, L = o.string === undefined ? 70 : o.string, t = o.t || 0;
    const sway = (o.rot || 0) + (o.t !== undefined ? Math.sin(t * 1.7) * 4 : 0);
    const top = L - 20, hw = w / 2;
    const body = `M${-hw} ${top + 46} L${-w * .2} ${top} H${w * .2} L${hw} ${top + 46} V${top + h - 16} Q${hw} ${top + h} ${hw - 16} ${top + h} H${-hw + 16} Q${-hw} ${top + h} ${-hw} ${top + h - 16}Z`;
    let g = ln(`M0 0 C-6 ${f1(L * .4)} 6 ${f1(L * .7)} 0 ${top + 24}`, PAL.woodDk, 3);
    g += drop(body, 5, 7, .16) + fill(body, CREAM) + right(body, hw - 18, PAL.paper2) + fill(`M${-hw} ${top + 46} L${-w * .2} ${top} H${w * .2} L${hw} ${top + 46}Z`, PAL.paper);
    g += `<path d="M${-hw + 12} ${top + 50} L${-w * .2 + 6} ${top + 12} H${w * .2 - 6} L${hw - 12} ${top + 50} V${top + h - 22} Q${hw - 12} ${top + h - 12} ${hw - 22} ${top + h - 12} H${-hw + 22} Q${-hw + 12} ${top + h - 12} ${-hw + 12} ${top + h - 22}Z" fill="none" stroke="${o.trim || PAL.ochre}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
    g += c1(0, top + 24, 13, PAL.ochre) + lune(0, top + 24, 13, 13, 315, 105, PAL.ochreDk) + c1(0, top + 24, 6, '#3a2a22') + ln(`M0 ${top + 18} q-10 -6 -4 -14`, PAL.woodDk, 2.6);
    g += `<path d="M${hw} ${top + h - 32} Q${hw - 20} ${top + h - 30} ${hw - 26} ${top + h - 6} Q${hw - 8} ${top + h - 10} ${hw} ${top + h - 32}Z" fill="${PAL.paper3}"/>`;
    const lines = String(text).split('\n'), size0 = o.size || Math.min(84, (h - 90) / (lines.length * 1.05));
    const size = Math.min(...lines.map(l => fitSize(l.replace(/'/g, '\u2019'), w - 44, size0, o.font || 'Fraunces', 900, 0)));
    const y0 = top + 58 + (h - 76) / 2 - (lines.length - 1) * size * .55 + size * .35;
    lines.forEach((ln2, i) => g += PROP._text(0, y0 + i * size * 1.08, ln2, size, { font: o.font || 'Fraunces', fill: o.col || PAL.vermDk }));
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(sway)}) scale(${f2(s)})">${g}</g>`;
  };
  PROP.sock = (x, y, s = 1, rot = 0) => {
    const id = uid('prSk');
    const sh = 'M-24 -64 H24 V6 C24 22 34 30 50 32 H66 C84 33 90 46 88 58 C86 72 74 76 62 76 H10 C-14 76 -24 60 -24 42 Z';
    let g = drop(sh, 4, 5, .14) + `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="${CREAM}"/><g clip-path="url(#${id})">`;
    g += [-38, -16, 6].map(yy => fill(rect(-30, yy, 60, 11), PAL.coral)).join('');
    g += c1(74, 56, 24, PAL.teal) + c1(-4, 56, 25, PAL.teal) + fill(rect(-30, -66, 60, 18), PAL.coral) + ln('M-20 -64V-50M-13.4 -64V-50M-6.8 -64V-50M-.2 -64V-50M6.4 -64V-50M13 -64V-50M19.6 -64V-50', dk(PAL.coral, .2), 2);
    g += fill('M8 -70 H40 V100 H8 Z', SHC, 'opacity=".12"') + fill('M-40 56 C-10 70 40 80 100 50 V100 H-40Z', SHC, 'opacity=".14"') + `</g>`;
    g += ln('M10 30 Q18 38 24 34 M4 40 Q14 48 22 44', dk(CREAM, .25), 2);
    return `<g transform="${tr(x, y, s, rot)}"><g transform="translate(-33 -6)">${g}</g></g>`;
  };
  PROP.boulder = (x, y, s = 1, o = {}) => {
    const r = R(23), sh = 'M-182 0 C-198 -52 -184 -132 -122 -182 C-72 -224 30 -238 98 -206 C160 -178 198 -110 190 -40 C188 -18 182 -6 174 0 Z', S = '#a3978a';
    let g = SHD(0, 2, 210, 22, .9);
    g += fill(sh, S) + split(sh, 'M-200 -60 C-170 -180 -40 -250 110 -214 L-200 -250Z', lit(S, .16)) + split(sh, 'M200 -150 C170 -60 80 -10 -40 0 L200 10Z', dk(S, .2));
    g += ln('M110 -196 L96 -160 L112 -138 M-160 -60 L-134 -74 L-128 -48 M40 -30 L60 -12', dk(S, .32), 3.5);
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI, d = r(); const px = Math.cos(a) * 170 * d, py = -10 - Math.sin(a) * 200 * d; g += c1(px, py, 1.5 + r() * 2.5, r() < .5 ? dk(S, .2) : lit(S, .4), 'opacity=".7"'); }
    g += `<path d="M-182 0 C-186 -16 -172 -30 -156 -22 C-150 -36 -128 -36 -124 -20 C-112 -28 -96 -18 -100 0Z" fill="${PAL.sage}"/><path d="M-150 0 C-148 -20 -130 -30 -124 -20 C-112 -28 -96 -18 -100 0Z" fill="${PAL.sageDk}"/>`;
    g += `<path d="M130 0 C130 -12 146 -18 154 -8 C160 -16 176 -10 172 0Z" fill="${PAL.sageDk}"/>`;
    const txt0 = o.text || 'MONEY?', pc = o.paint || '#fff6e2', size = fitSize(txt0, 300, 82, 'Nunito', 900, 0);
    let paint = `<text x="0" y="0" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${f1(size)}" fill="${pc}" stroke="${pc}" stroke-width="2.5" opacity=".96">${esc(txt0)}</text>`;
    [[-108, 22], [-44, 14], [8, 30], [64, 18], [104, 26]].forEach(([dx, len]) => paint += `<path d="M${dx} -2 V${len}" stroke="${pc}" stroke-width="5"/>${c1(dx, len + 2, 4, pc)}`);
    g += `<g transform="translate(4 -92) rotate(-6)">${paint}</g>`;
    return PROP._g(x, y + (o.lift || 0) * -1, s, o.tilt || 0, g);
  };
  PROP._oatGrain = (x, y, a) => e1(x, y, 6, 2.8, PAL.honeyLit, `transform="rotate(${f2(a)} ${f1(x)} ${f1(y)})"`) + e1(x + .8, y + .8, 4.5, 1.4, PAL.ochre, `transform="rotate(${f2(a)} ${f1(x)} ${f1(y)})"`);
  // a burlap sack body: lit left plane, shade right plane, weave pattern
  const sack = (d, c, xl, xr) => fill(d, c.b) + left(d, xl, c.l) + right(d, xr, c.d) + pat(d, 'weave', 'd', .13);
  PROP.oatSack = (x, y, s = 1) => {
    const r = R(61);
    const sh = 'M-92 -6 C-104 -60 -98 -150 -58 -196 C-48 -206 -32 -210 -24 -212 L24 -212 C34 -210 50 -204 60 -194 C100 -150 106 -60 94 -6 C60 6 -60 6 -92 -6 Z';
    let g = SHD(0, 2, 112, 15, .9) + sack(sh, BUR, -50, 46);
    g += ln('M-30 -200 C-56 -150 -70 -90 -66 -20 M30 -200 C50 -160 62 -110 60 -40', dk(BUR.b, .25), 3, 'opacity=".4"');
    g += `<g transform="translate(-50 -44) rotate(-8)">${fill(rr(-18, -16, 36, 32, 3), mx(BUR.d, PAL.wood, .5))}<rect x="-13" y="-11" width="26" height="22" fill="none" stroke="${BUR.l}" stroke-width="1.6" stroke-dasharray="3 3"/></g>`;
    const ink = PAL.barkDk;
    g += `<g opacity=".8"><path d="M0 -112 V-164" stroke="${ink}" stroke-width="3"/>${[-150, -138, -126].map(yy => e1(-8, yy, 8, 3.6, ink, `transform="rotate(-30 -8 ${yy})"`) + e1(8, yy + 5, 8, 3.6, ink, `transform="rotate(30 8 ${yy + 5})"`)).join('')}${e1(0, -166, 3.6, 8, ink)}</g>`;
    g += PROP._text(0, -70, 'OATS', 50, { font: 'Fraunces', fill: ink, ls: 3, op: .85 });
    const nk = 'M-24 -210 C-44 -236 -34 -262 -16 -252 C-8 -268 10 -268 16 -254 C34 -262 44 -236 24 -210 Z';
    g += fill(nk, BUR.l) + right(nk, 6, BUR.b);
    for (let i = 0; i < 9; i++) g += PROP._oatGrain(-20 + i * 5 + (r() - .5) * 4, -252 - r() * 10, (r() - .5) * 140);
    g += ln('M6 -256 Q10 -284 4 -300', PAL.ochre, 3) + [-296, -286, -276].map((yy, i) => PROP._oatGrain(4 + (i % 2 ? 6 : -6), yy, i % 2 ? 50 : -50)).join('');
    g += fill(rr(-30, -222, 60, 14, 5), PAL.wood) + fill(rect(-28, -213, 56, 4), PAL.woodDk);
    g += ln('M24 -214 C40 -206 44 -190 40 -176 M24 -212 C34 -200 32 -188 28 -180', PAL.wood, 3.4);
    for (let i = 0; i < 6; i++) g += PROP._oatGrain(70 + i * 12 + (r() - .5) * 8, -2 + (r() - .5) * 6, (r() - .5) * 160);
    return PROP._g(x, y, s, 0, g);
  };
  const CLOTH = { l: '#fbf6ec', b: '#efe6d3', d: '#d6c9ae' };
  PROP.flourSack = (x, y, s = 1, o = {}) => {
    const r = R(71), dent = clamp(o.dent || 0);
    const sh = 'M-112 -4 C-124 -50 -120 -150 -104 -192 L104 -192 C120 -150 124 -50 112 -4 C70 8 -70 8 -112 -4Z';
    let g = SHD(0, 2, 132, 16, .9) + fill(sh, CLOTH.b) + left(sh, -66, CLOTH.l) + right(sh, 70, CLOTH.d) + pat(sh, 'weave', 'd', .06);
    g += ln('M-104 -150 C-112 -100 -112 -50 -104 -14 M104 -150 C112 -100 112 -50 104 -14', CLOTH.d, 2, 'stroke-dasharray="5 5"');
    const ink = PAL.slate, red = PAL.verm;
    g += `<g transform="translate(0 -132)" opacity=".92"><circle r="26" fill="none" stroke="${ink}" stroke-width="3.5"/><path d="M-11 -2 C-12 10 -5 18 0 21 C5 18 12 10 11 -2Z" fill="${red}"/><path d="M-14 -1 C-16 -14 16 -14 14 -1Z" fill="${ink}"/><path d="M0 -12 q1 -6 5 -8" stroke="${ink}" stroke-width="3" fill="none"/>${[-1, 1].map(k => `<path d="M${k * 30} -6 l${k * 14} -6 M${k * 30} 4 l${k * 16} 2" stroke="${ink}" stroke-width="3"/>`).join('')}</g>`;
    g += PROP._text(0, -72, 'ACORN', 44, { fill: red, max: 190, ls: 2, op: .94 }) + PROP._text(0, -28, 'FLOUR', 48, { fill: ink, max: 190, ls: 3, op: .94 });
    const cuff = 'M-108 -190 C-60 -180 60 -180 108 -190 L110 -214 C60 -204 -60 -204 -110 -214 Z';
    g += fill(cuff, CLOTH.b) + right(cuff, 60, CLOTH.d) + fill('M-108 -190 C-60 -180 60 -180 108 -190 L108 -194 C60 -184 -60 -184 -108 -194Z', CLOTH.d);
    g += e1(0, -214, 110, 18, CLOTH.d) + `<path d="M-96 -214 C-60 -240 50 -244 98 -214 C60 -204 -60 -204 -96 -214Z" fill="#fffcf4"/><path d="M20 -238 C50 -234 80 -226 98 -214 C70 -208 40 -206 20 -206Z" fill="${CLOTH.b}"/>`;
    g += [[-80, -196], [-30, -184], [40, -186], [86, -194], [100, -170]].map(([a, b]) => e1(a, b, 6 + r() * 8, 3 + r() * 3, '#fffef8', 'opacity=".9"')).join('');
    if (dent > 0) {
      const sd = '#a8987a';
      let d = e1(0, 4, 54, 46, sd, 'opacity=".22"');
      d += ln('M-50 -6 C-44 -40 44 -40 50 -6', sd, 6, 'opacity=".55"') + ln('M-46 14 C-30 40 30 40 46 14', '#ffffff', 5, 'opacity=".85"');
      d += [-18, 18].map(ex => c1(ex, -6, 13, sd, 'opacity=".4"') + `<path d="M${ex - 9} 3 A13 13 0 0 0 ${ex + 9} 3" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>`).join('');
      d += e1(0, 10, 6, 5, sd, 'opacity=".4"') + ln('M-14 22 Q0 30 14 22', sd, 3, 'opacity=".5"');
      g += `<g transform="translate(6 -150) scale(${f2(.85 + .15 * dent)})" opacity="${f2(clamp(dent * 1.3))}">${d}</g>`;
      g += [[-40, -206], [26, -210], [60, -196], [-66, -186]].map(([a, b]) => c1(a, b, 8 + r() * 8, '#fffef6', `opacity="${f2(.85 * dent)}"`)).join('');
    }
    if (o.puff !== undefined && o.puff > 0 && o.puff < 1) {
      const p = o.puff, rr2 = R(83), pts = [];
      for (let i = 0; i < 16; i++) { const a = -Math.PI * (.08 + .84 * rr2()), d = (14 + rr2() * 76) * Ease.out(clamp(p * 1.6)); const rad = (20 + rr2() * 22) * (.55 + .8 * p); pts.push([Math.cos(a) * d * 1.5, Math.sin(a) * d * .8 - p * 50, rad]); }
      let dust = ''; for (let i = 0; i < 18; i++) { const a = -Math.PI * rr2(), d = (60 + rr2() * 120) * Ease.out(clamp(p * 1.3)); dust += c1(Math.cos(a) * d * 1.5, Math.sin(a) * d - p * 60, 2 + rr2() * 3, '#fffdf6'); }
      const fo = Math.min(1, (1 - p) * 1.6);
      g += `<g transform="translate(6 -190)">${PROP._puffs(pts, '', 0, '', .96 * fo)}<g opacity="${f2(.9 * fo)}">${dust}</g></g>`;
    }
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.log = (x, y, s = 1, o = {}) => {
    const cut = clamp(o.cut || 0), H = 104, x0 = -210, x1 = 210, at = o.at === undefined ? 20 : o.at, rr2 = R(97), Wd = PAL.wood;
    const bark = (xa, xb) => {
      let b = '';
      for (let i = 0; i < 7; i++) { const yy = -H + 10 + i * 14 + (rr2() - .5) * 4; b += `M${xa + 6} ${f1(yy)} C${f1(lerp(xa, xb, .3))} ${f1(yy - 5)} ${f1(lerp(xa, xb, .6))} ${f1(yy + 6)} ${xb} ${f1(yy + (rr2() - .5) * 6)}`; }
      let l2 = ''; for (let i = 0; i < 5; i++) { const yy = -H + 16 + i * 18; l2 += `M${xa + 20} ${yy} C${f1(lerp(xa, xb, .35))} ${yy - 4} ${f1(lerp(xa, xb, .7))} ${yy + 3} ${xb - 10} ${yy}`; }
      return ln(b, PAL.barkDk, 2.6, 'opacity=".4"') + ln(l2, PAL.woodLit, 2, 'opacity=".35"');
    };
    const planes3 = d => fill(d, Wd) + above(d, -H + 26, PAL.woodLit) + below(d, -30, PAL.woodDk);
    const endGrain = (cx) => e1(cx, -H / 2, 22, H / 2, '#e7c48c') + lune(cx, -H / 2, 22, H / 2, 300, 120, '#d3a86c') + `<g fill="none" stroke="${PAL.woodLit}" stroke-width="1.8">${[.74, .5, .28].map(k => `<ellipse cx="${f1(cx + (1 - k) * 2)}" cy="${-H / 2}" rx="${f1(22 * k)}" ry="${f1(H / 2 * k)}"/>`).join('')}</g>` + ln(`M${cx} ${-H / 2} l14 -30`, PAL.woodLit, 2);
    let g = SHD(0, 2, 230, 16, .9);
    const chips = (n) => { let c = ''; const r2 = R(19); for (let i = 0; i < n; i++) { const px = at + (r2() - .5) * 150, py = -2 + (r2() - .5) * 8; c += `<path transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(r2() * 360)})" d="M-7 0 Q0 -5 7 0 Q0 3 -7 0Z" fill="${PAL.ochreLit}"/>`; } return c; };
    if (cut < .999) {
      const body = `M${x0} ${-H} H${x1} A22 ${H / 2} 0 0 1 ${x1} 0 H${x0} Z`;
      g += planes3(body) + bark(x0, x1 + 14);
      g += ln(`M90 -${H} q-4 -16 6 -26`, PAL.wood, 5) + `<path d="M96 -130 C108 -146 128 -140 130 -128 C118 -122 106 -122 96 -130Z" fill="${PAL.sage}"/><path d="M96 -130 C110 -132 120 -130 130 -128 C118 -122 106 -122 96 -130Z" fill="${PAL.sageDk}"/>`;
      g += e1(-90, -40, 13, 9, PAL.barkDk) + e1(-90, -40, 6, 4, PAL.wood);
      g += endGrain(x0);
      if (cut > 0) {
        const d = cut * (H - 6), w = 22 + 40 * cut;
        const notch = `M${at - w} ${-H - 1} Q${f1(at - w * .35)} ${f1(-H + d * .95)} ${at} ${f1(-H + d)} Q${f1(at + w * .35)} ${f1(-H + d * .95)} ${at + w} ${-H - 1} Z`;
        g += fill(notch, '#f0d29c') + split(notch, rect(at, -H - 2, w + 2, H + 4), '#d9b47a');
        g += chips(Math.round(cut * 14));
      }
    } else {
      const gap = 10;
      const L0 = `M${x0} ${-H} H${at - 52} L${at - gap} -6 V0 H${x0}Z`, R1 = `M${at + 52} ${-H} H${x1} A22 ${H / 2} 0 0 1 ${x1} 0 H${at + gap} V-6Z`;
      g += planes3(R1) + bark(at + 52, x1 + 14) + fill(`M${at + 52} ${-H} L${at + gap} -6 L${at + gap + 18} -4 L${at + 64} ${-H + 4}Z`, '#d9b47a');
      g += planes3(L0) + bark(x0, at - 52) + fill(`M${at - 52} ${-H} L${at - gap} -6 L${at - gap - 16} -6 L${at - 64} ${-H + 2}Z`, '#f0d29c');
      g += endGrain(x0) + chips(16);
    }
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.clockBadge = (x, y, s = 1, t = 0) => {
    const mA = t * 540, hA = mA / 12, wob = Math.sin(t * 26) * 2.5, C = PAL.coral;
    let g = [-1, 1].map(k => ln(`M${k * 30} 44 L${k * 40} 60`, PAL.coralDk, 6)).join('');
    g += [-1, 1].map(k => `<g transform="rotate(${k * 38}) translate(0 -60)"><path d="M-22 6 C-22 -18 22 -18 22 6Z" fill="${GOLD.b}"/><path d="M0 -12 C14 -12 22 -4 22 6 H0Z" fill="${GOLD.d}"/><path d="M-14 0 C-14 -8 -6 -11 0 -11" stroke="${GOLD.l}" stroke-width="3" fill="none"/>${c1(0, -14, 4, GOLD.d)}</g>`).join('');
    g += `<g transform="rotate(${f2(Math.sin(t * 60) * 14)} 0 -54)">${ln('M0 -54 V-74', PAL.inkSoft, 3.4)}${c1(0, -76, 5, GOLD.d)}</g>`;
    g += c1(0, 0, 56, C) + lune(0, 0, 56, 56, 315, 105, dk(C, .2)) + lune(0, 0, 54, 54, 165, 275, lit(C, .18)) + c1(0, 0, 46, CREAM) + lune(0, 0, 46, 46, 150, 300, PAL.paper);
    for (let i = 0; i < 12; i++) g += `<path transform="rotate(${i * 30})" d="M0 -41 V${i % 3 ? -36 : -32}" stroke="${INK}" stroke-width="${i % 3 ? 2.5 : 4}"/>`;
    g += `<path d="M0 0 L${f1(Math.sin((mA - 80) * Math.PI / 180) * 38)} ${f1(-Math.cos((mA - 80) * Math.PI / 180) * 38)} A38 38 0 0 1 ${f1(Math.sin(mA * Math.PI / 180) * 38)} ${f1(-Math.cos(mA * Math.PI / 180) * 38)}Z" fill="${PAL.paper3}" opacity=".6"/>`;
    g += `<path transform="rotate(${f2(hA)})" d="M0 4 V-22" stroke="${INK}" stroke-width="6.5"/><path transform="rotate(${f2(mA)})" d="M0 5 V-36" stroke="${INK}" stroke-width="4.5"/>${c1(0, 0, 5, GOLD.b)}`;
    g += [[-74, -6, -1], [74, -6, 1]].map(([a, b, k]) => `<path d="M${a} ${b - 14} q${k * 8} 14 0 28 M${a + k * 10} ${b - 22} q${k * 12} 22 0 44" stroke="${PAL.inkSoft}" stroke-width="3.5" fill="none" opacity="${f2(.5 + .5 * Math.sin(t * 30))}"/>`).join('');
    return PROP._g(x, y, s, wob, g);
  };
  PROP.stopwatch = (x, y, s = 1, o = {}) => {
    const a = o.angle !== undefined ? o.angle : (o.t || 0) * (o.speed === undefined ? 6 : o.speed);
    let g = ln('M-11 -72 a11 11 0 1 1 22 0 a11 11 0 1 1 -22 0', STEEL.d, 5.5);
    g += fill(rr(-10, -66, 20, 14, 3), STEEL.b) + fill(rect(1, -66, 9, 14), STEEL.d);
    g += `<g transform="rotate(42)">${fill(rr(-7, -66, 14, 12, 3), STEEL.b)}${fill(rect(1, -66, 6, 12), STEEL.d)}</g>`;
    g += c1(0, 0, 56, STEEL.b) + lune(0, 0, 56, 56, 315, 105, STEEL.d) + lune(0, 0, 54, 54, 165, 275, STEEL.l) + c1(0, 0, 46, CREAM) + lune(0, 0, 46, 46, 150, 300, PAL.paper);
    let tk = '', tk2 = '';
    for (let i = 0; i < 60; i++) { if (i % 5) tk += `M${f1(Math.sin(i * Math.PI / 30) * 43)} ${f1(-Math.cos(i * Math.PI / 30) * 43)}L${f1(Math.sin(i * Math.PI / 30) * 39)} ${f1(-Math.cos(i * Math.PI / 30) * 39)}`; else tk2 += `M${f1(Math.sin(i * Math.PI / 30) * 43)} ${f1(-Math.cos(i * Math.PI / 30) * 43)}L${f1(Math.sin(i * Math.PI / 30) * 34)} ${f1(-Math.cos(i * Math.PI / 30) * 34)}`; }
    g += ln(tk, INK, 1.2, 'opacity=".7"') + ln(tk2, INK, 2.8);
    g += c1(0, 16, 11, PAL.paper2) + `<path transform="translate(0 16) rotate(${f2(a / 60)})" d="M0 2 V-9" stroke="${INK}" stroke-width="2"/>`;
    g += `<path transform="rotate(${f2(a)})" d="M0 10 V-40" stroke="${PAL.verm}" stroke-width="3.5"/>${c1(0, 0, 5, PAL.verm)}`;
    return PROP._g(x, y, s, o.rot, g);
  };

  // ═════════════════════ 4. FOX BUCKS & THE PRINTING PRESS ═════════════════════
  // a Fox Buck: sage-green paper, a cameo of Felix, big 100 and FOX BUCKS in deep green ink; 150 × 66 at s=1, centred
  const BK = { paper: '#d3dcb8', lit: '#e0e7c9', sh: '#b4c294', ink: '#3f5a37', ink2: '#6f8a5e' };
  const miniFox = () => {
    const F = PAL.coral, FD = PAL.coralDk;
    let g = `<path d="M-17 -10 L-15 -29 L-4 -19Z" fill="${F}"/><path d="M17 -10 L15 -29 L4 -19Z" fill="${FD}"/><path d="M-15 -29 L-13 -21 L-9 -24Z M15 -29 L13 -21 L9 -24Z" fill="${PAL.inkSoft}"/>`;
    g += `<path d="M-19 -6 C-19 -19 -9 -22 0 -22 C9 -22 19 -19 19 -6 C19 6 9 16 0 19 C-9 16 -19 6 -19 -6Z" fill="${F}"/><path d="M0 -22 C9 -22 19 -19 19 -6 C19 6 9 16 0 19Z" fill="${FD}"/>`;
    g += `<path d="M-17 1 Q-8 3 0 5 Q8 3 17 1 Q12 13 0 19 Q-12 13 -17 1Z" fill="${CREAM}"/>`;
    g += c1(-7, -6, 2.6, INK) + c1(7, -6, 2.6, INK) + ln('M-12 -12 l7 2 M12 -12 l-7 2', INK, 1.8) + e1(0, 4, 3.4, 2.4, INK) + `<path d="M-9 9 Q0 16 9 9 Q0 12 -9 9Z" fill="${PAL.plumDk}"/>`;
    g += `<g transform="translate(0 -21) rotate(-6)">${e1(0, 0, 17, 3.4, PAL.ochreLit)}<path d="M-10 -1 L-9 -9 L10 -9 L11 -1Z" fill="${PAL.ochre}"/>${fill(rect(-10, -5, 21, 3), PAL.verm)}</g>`;
    return g;
  };
  foxBuck = (x, y, s = 1, rot = 0, o = {}) => {
    const c = (o.curl || 0) * 8;
    const pd = `M-75 -33 Q0 ${f1(-33 + c)} 75 -33 Q77 0 75 33 Q0 ${f1(33 + c)} -75 33 Q-73 0 -75 -33Z`;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>`;
    g += fill(pd, BK.sh) + `<path d="M-75 -33 Q0 ${f1(-33 + c)} 75 -33 Q76.5 -6 75.6 22 Q0 ${f1(24 + c)} -74.2 24 Q-73 0 -75 -33Z" fill="${BK.paper}"/>` + fill(`M-75 -33 Q0 ${f1(-33 + c)} 75 -33 L75 -28 Q0 ${f1(-28 + c)} -75 -28Z`, BK.lit);
    g += `<rect x="-68" y="-26" width="136" height="52" rx="5" fill="none" stroke="${BK.ink2}" stroke-width="1.6" stroke-dasharray="4 2.6"/>`;
    g += ln('M-2 -19 Q30 -26 64 -17 M-2 19 Q30 26 64 17', BK.ink2, 1.2, 'opacity=".8"');
    for (const [cx, cy] of [[-58, -15], [58, -15], [-58, 20], [58, 20]]) g += txt1(cx, cy, '100', 10, { fill: BK.ink });
    g += e1(-27, 0, 24, 23, PAL.milk) + e1(-27, 0, 20.5, 19.5, '#eef0dc') + lune(-27, 0, 24, 23, 315, 105, '#e3e6c8');
    g += `<g transform="translate(-27 3) scale(.82)">${miniFox()}</g>`;
    g += txt1(29, 3, '100', 26, { fill: BK.ink }) + txt1(29, 17, 'FOX BUCKS', 10.5, { fill: BK.ink, ls: .6 });
    return g + `</g>`;
  };
  foxPortrait = miniFox;
  const BILL_K = 124 / 152;
  PROP._billInner = (curl) => foxBuck(0, 0, BILL_K, 0, curl ? { curl } : {});
  PROP._billFallback = () => foxBuck(0, 0, BILL_K, 0);
  PROP.bill = (x, y, s = 1, rot = 0, o = {}) => {
    const fy = o.flip === undefined ? 1 : o.flip;
    let inner;
    if (fy < 0) { // the back: paler, a big F monogram in a ring and a border
      const c = (o.curl || 0) * 8 * BILL_K;
      inner = `<path d="M-61 -27 Q0 ${f1(-27 + c)} 61 -27 Q63 0 61 27 Q0 ${f1(27 + c)} -61 27 Q-60 0 -61 -27Z" fill="${BK.lit}"/>` + `<rect x="-53" y="-20" width="106" height="40" rx="3" fill="none" stroke="${BK.sh}" stroke-width="1.6"/>` + e1(0, 0, 16, 14.5, 'none', `stroke="${BK.ink2}" stroke-width="2"`) + txt1(0, 6, 'F', 16, { fill: BK.ink2 });
    } else inner = PROP._billInner(o.curl);
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)} ${f2(s * fy)})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${inner}</g>`;
  };
  // the press unit (same geometry as style 1: cabinet -166..166 × -110..0, housing, lid, crank at (-150,-160), tray to x 246)
  PROP._pressUnit = (o) => {
    const t = o.t || 0, st = o.state || 'run', ts = t - (o.t0 || 0);
    const P = st === 'burst' ? (o.p !== undefined ? clamp(o.p) : clamp(ts / .6)) : 0;
    const ca = PROP._crankA(o), T = .7, cyc = t / T, kc = Math.floor(cyc), ph = cyc - kc;
    const clip = uid('prPw'), clip2 = uid('prPo'), IRON = PAL.slate, IRONL = PAL.slateLit;
    let s = '';
    s += fill('M-162 0 v-10 h24 v10Z M138 0 v-10 h24 v10Z', PAL.slateDk);
    const cab = rr(-166, -110, 332, 102, 8);
    s += fill(cab, PAL.wood) + above(cab, -100, PAL.woodLit) + below(cab, -24, PAL.woodDk) + right(cab, 150, dk(PAL.wood, .16)) + pat(cab, 'stripes', 'd', .07);
    s += [[-166, -110, 1, 1], [166, -110, -1, 1], [-166, -8, 1, -1], [166, -8, -1, -1]].map(([cx, cy, kx, ky]) => ln(`M${cx + kx * 3} ${cy + ky * 26} V${cy + ky * 3} H${cx + kx * 26}`, IRON, 6, 'stroke-linejoin="miter"')).join('');
    s += `<g transform="translate(0 -60)">${fill(rr(-130, -38, 260, 76, 10), PAL.honeyLit)}${fill(rr(-130, 22, 260, 16, 8), PAL.honey)}<rect x="-122" y="-30" width="244" height="60" rx="6" fill="none" stroke="${PAL.plumLit}" stroke-width="2.5"/>`;
    s += `<text x="0" y="-6" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize('FELIX’S FABULOUS', 214, 23, 'Fraunces', 900, 1))}" letter-spacing="1" fill="${PAL.plum}">${esc("FELIX'S FABULOUS")}</text>`;
    s += `<text x="0" y="25" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize('FOX BUCKS', 214, 33, 'Fraunces', 900, 2))}" letter-spacing="2" fill="${PAL.plumDk}">FOX BUCKS</text>`;
    s += [[-116, -24], [116, -24], [-116, 24], [116, 24]].map(([a, b]) => PROP._bolt(a, b, 4)).join('') + `</g>`;
    s += fill(rect(-155, -160, 10, 54), IRON) + fill(rect(-150, -160, 5, 54), PAL.slateDk);
    const lidBob = st === 'run' ? -2.5 * Math.max(0, Math.sin(ph * Math.PI * 2)) : st === 'jam' ? -Math.abs(Math.sin(t * 29)) * 5 : 0;
    const hs = rr(-120, -218, 230, 112, 8);
    s += fill(hs, PAL.woodDk) + left(hs, -108, dk(PAL.wood, .04)) + below(hs, -116, dk(PAL.woodDk, .2));
    s += `<clipPath id="${clip}"><rect x="-96" y="-202" width="142" height="84" rx="12"/></clipPath><rect x="-96" y="-202" width="142" height="84" rx="12" fill="#3b2b25"/><g clip-path="url(#${clip})">`;
    const roller = (cy, a, ink) => { const c = ink ? PAL.slateDk : STEEL.b; return c1(-25, cy, 24, c) + lune(-25, cy, 24, 24, 315, 105, dk(c, .2)) + lune(-25, cy, 22, 22, 165, 275, lit(c, .14)) + `<g transform="rotate(${f2(a)} -25 ${cy})" stroke="${ink ? IRONL : STEEL.d}" stroke-width="3">${[0, 60, 120].map(k => `<path transform="rotate(${k} -25 ${cy})" d="M-45 ${cy} H-5"/>`).join('')}</g>` + c1(-25, cy, 6, GOLD.b); };
    s += roller(-182, ca * 1.6, true) + roller(-136, -ca * 1.6, false);
    if (st === 'run') s += fill(rect(-96, -162, 142, 5), CREAM) + `<path d="M-25 -159.5 H46" stroke="${PAL.sage}" stroke-width="3" stroke-dasharray="10 6" stroke-dashoffset="${f1(-t * 70)}"/>`;
    else if (st === 'jam') s += ln('M-96 -159 H-50 l6 -10 l6 18 l6 -18 l6 18 l6 -16 l6 12 H46', CREAM, 5) + ln('M-44 -169 l6 18 l6 -18 l6 18', PAL.sage, 2);
    else s += ln('M-96 -160 H-60 l8 -6 l-4 10 l10 -2 M-12 -158 l10 4 l8 -8 l12 6 H46', CREAM, 4);
    s += ln('M-90 -130 L-40 -200 M-70 -122 L-24 -190', CREAM, 7, 'opacity=".1"') + `</g>`;
    if (st === 'burst') s += ln('M10 -190 l-14 16 l10 4 l-16 22 M10 -190 l18 10 l-6 12 l20 8 M10 -190 l-30 -6', CREAM, 2.5, 'opacity=".85"');
    s += `<rect x="-96" y="-202" width="142" height="84" rx="12" fill="none" stroke="${GOLD.d}" stroke-width="6"/><path d="M-86 -202 H30" stroke="${GOLD.l}" stroke-width="2.2"/>`;
    const ga = st === 'run' ? -55 + Math.sin(t * 3) * 10 : st === 'jam' ? 52 + Math.sin(t * 47) * 9 : 150;
    s += `<g transform="translate(79 -177)">${c1(0, 0, 20, GOLD.b)}${lune(0, 0, 20, 20, 315, 105, GOLD.d)}${c1(0, 0, 15, CREAM)}`;
    s += ln('M-10.6 10.6 A15 15 0 0 1 -10.6 -10.6', PAL.sage, 4) + ln('M-10.6 -10.6 A15 15 0 0 1 10.6 -10.6', PAL.ochre, 4) + ln('M10.6 -10.6 A15 15 0 0 1 10.6 10.6', PAL.verm, 4);
    s += `<path transform="rotate(${f2(ga)})" d="M0 3 V-12" stroke="${INK}" stroke-width="2.6"/>${c1(0, 0, 2.6, INK)}${st === 'burst' ? ln('M-12 -6 L2 2 L-4 12 M2 2 L12 -2', PAL.inkSoft, 1.6) : ''}</g>`;
    s += fill(rr(104, -168, 10, 18, 2), '#2e2420');
    const corners = [[100, -208], [-110, -208], [100, -116], [-110, -116]];
    corners.forEach(([bx, by], i) => {
      const popAt = .35 + i * .42, a = ts - popAt;
      if (st === 'run' || (st === 'jam' && a < 0)) { const j = st === 'jam' ? Math.sin(t * 53 + i) * 1.2 : 0; s += PROP._bolt(bx + j, by, 5); }
      else s += PROP._hole(bx, by, 3.5);
    });
    const lp = st === 'burst' ? clamp(P * 1.6) : 0, lidA = -320 * lp, lidT = st === 'burst' ? `translate(${f1(-280 * lp)} ${f1(-950 * lp)}) ` : '';
    const ld = rr(-132, -240, 254, 22, 6);
    let lid = fill(ld, PAL.woodLit) + below(ld, -228, PAL.wood) + fill(rr(98, -232, 16, 16, 3), GOLD.b) + c1(-128, -224, 7, IRON) + lune(-128, -224, 7, 7, 315, 105, PAL.slateDk);
    if (st !== 'burst') {
      lid += fill(rr(-80, -248, 120, 9, 2), PAL.woodDk);
      for (let i = 0; i < 5; i++) lid += fill(rect(-72 + (i % 2) * 3, -253 - i * 4, 104, 3.4), i % 2 ? PAL.paper2 : CREAM);
      if (st === 'run') lid += fill(rect(-70 + ph * 30, -273 + ph * 8, 104, 3.4), CREAM, `opacity="${f2(1 - ph)}"`);
    }
    if (lp < 1) s += `<g transform="${lidT}translate(0 ${f1(lidBob)}) rotate(${f2(lidA)} 0 -229)">${lid}</g>`;
    s += fill('M110 -150 L238 -106 L240 -96 L110 -138Z', IRON) + fill('M110 -150 L238 -106 L238 -103 L110 -146Z', IRONL) + ln('M234 -110 L246 -122', PAL.slateDk, 4) + ln('M206 -110 L170 -70', PAL.slateDk, 3.5);
    const cw = ln('M-46 0a46 46 0 1 0 92 0a46 46 0 1 0 -92 0', PAL.wood, 9) + ln('M-40 -14 A42 42 0 0 1 -14 -40', PAL.woodLit, 3) + ln('M14 40 A42 42 0 0 0 40 14', PAL.woodDk, 3)
      + `<g transform="rotate(${f2(ca)})">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M-42 0 H42" stroke="${PAL.woodLit}" stroke-width="6"/>`).join('')}${c1(38, 0, 9.5, PAL.verm)}${lune(38, 0, 9.5, 9.5, 315, 105, PAL.vermDk)}${c1(35.5, -3, 2.6, PAL.vermLit)}</g>`
      + c1(0, 0, 13, GOLD.b) + lune(0, 0, 13, 13, 315, 105, GOLD.d) + c1(0, 0, 5, PAL.ochreDk);
    s += `<g transform="translate(-150 -160)">${cw}</g>`;
    const bs = .7, tA = Math.atan2(44, 128) * 180 / Math.PI;
    const along = (u) => [lerp(112, 240, u) + 8, lerp(-150, -106, u) - 20];
    if (st === 'run') {
      const u = ph < .5 ? lerp(-.42, .3, Ease.io(ph / .5)) : lerp(.3, .82, Ease.in((ph - .5) / .5));
      const [bx, by] = along(u);
      s += `<clipPath id="${clip2}"><rect x="110" y="-260" width="300" height="300"/></clipPath><g clip-path="url(#${clip2})">${PROP.bill(bx, by, bs, tA)}</g>`;
      for (let j = 1; j <= 4; j++) {
        const age = (ph + j - 1) * T, rr2 = R(Math.abs(kc - j) * 37 + 1001);
        const vx = 140 + rr2() * 110, vy = -250 - rr2() * 150, g2 = 380, fl = Math.sin(age * 7 + rr2() * 6);
        const px = 236 + vx * age + fl * 14, py = -124 + vy * age + .5 * g2 * age * age;
        s += PROP.bill(px, py, bs * (1 + age * .12), tA + age * (rr2() - .3) * 400, { flip: Math.cos(age * (4 + rr2() * 5)), op: clamp(2.6 - age) });
      }
    } else if (st === 'jam') {
      const sq = 1 + Math.sin(t * 23) * .06;
      for (let i = 0; i < 7; i++) {
        const x0 = 110 + i * 14 * sq, up = i % 2 ? -14 : 14, sh = Math.sin(t * 40 + i) * 1.6, y0 = -176 + sh - (i % 2 ? -14 : 0);
        s += `<path d="M${f1(x0)} ${f1(y0)} l${f1(14 * sq)} ${up} v34 l${f1(-14 * sq)} ${-up}Z" fill="${i % 2 ? BK.sh : BK.lit}"/>` + ln(`M${f1(x0 + 3)} ${f1(y0 + 10 + up * .2)} l${f1(8 * sq)} ${f1(up * .57)} M${f1(x0 + 3)} ${f1(y0 + 18 + up * .2)} l${f1(8 * sq)} ${f1(up * .57)}`, BK.ink2, 2, 'opacity=".8"');
      }
      s += `<path d="M${f1(110 + 98 * sq)} -176 q10 4 8 16 q-6 10 2 18 l-8 0 q-6 -10 0 -18Z" fill="${BK.lit}"/>`;
    }
    if (st === 'jam') {
      const ems = [[-112, -244], [104, -244], [46, -204], [79, -200], [-4, -246]], pts = [];
      ems.forEach(([ex, ey], j) => { for (let k = 0; k < 3; k++) { const p2 = ((ts * 1.4 + j * .29 + k / 3) % 1 + 1) % 1, rad = (6 + 24 * p2) * (p2 > .7 ? 1 - (p2 - .7) / .3 : 1); if (rad > 1) pts.push([ex + (j % 2 ? 1 : -1) * p2 * 26 + Math.sin(p2 * 6 + j) * 4, ey - p2 * 86, rad]); } });
      s += PROP._puffs(pts, '', 0, '', .95 * clamp(ts * 3));
      corners.forEach(([bx, by], i) => {
        const a = ts - (.35 + i * .42); if (a < 0 || a > .9) return;
        const vx = (bx > 0 ? 1 : -1) * (120 + i * 30), px = bx + vx * a, py = by - 330 * a + 550 * a * a;
        s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(a * 900)})">${PROP._bolt(0, 0, 5)}${ln('M-2.5 4 V14 M2.5 4 V14', STEEL.d, 2.6)}</g>`;
        if (a < .14) s += star4(bx, by, 8 * (1 - a / .14) + 3, '#fff6dc');
      });
      const fl = Math.floor(t * 14) % 2;
      s += [[-212, -150, -1], [262, -150, 1]].map(([mx2, my, k]) => [0, 1, 2].map(i => ln(`M${mx2 + k * i * 14} ${my - 44 - i * 6 + fl * 4} q${k * 12} ${44 + i * 6} 0 ${88 + i * 12}`, PAL.inkSoft, 4.4, `opacity="${f2(.7 - i * .18)}"`)).join('')).join('');
      s += [[-138, -246, [-170, -140, -110]], [128, -246, [-70, -40, -10]], [-126, -104, [160, 190]], [118, -104, [20, -10]]].map(([cx, cy, as]) => as.map((a, i) => { const r0 = 12 + fl * 3, r1 = r0 + 14 + (i % 2) * 6, c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180); return ln(`M${f1(cx + c * r0)} ${f1(cy + sn * r0)} L${f1(cx + c * r1)} ${f1(cy + sn * r1)}`, PAL.inkSoft, 4.4); }).join('')).join('');
    } else if (st === 'burst') {
      if (P < .8) { const R1 = 90 + 150 * P, n = 16; let pts = '', pts2 = ''; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr2 = i % 2 ? R1 * .55 : R1; pts += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr2)} ${f1(Math.sin(a) * rr2 * .8)}`; pts2 += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr2 * .7)} ${f1(Math.sin(a) * rr2 * .56)}`; } s = `<g transform="translate(-6 -236)" opacity="${f2(1 - P / .8)}"><path d="${pts}Z" fill="${PAL.ochreLit}"/><path d="${pts2}Z" fill="#fff4d4"/></g>` + s; }
      const sl = 34 + 46 * Ease.elastic(clamp(P * 1.2)), sw2 = Math.sin(t * 9) * 6 * (1 - P * .5);
      let sp = 'M40 -218'; for (let i = 1; i <= 8; i++) sp += ` L${f1(40 + (i % 2 ? -12 : 12) + sw2 * i / 8)} ${f1(-218 - sl * i / 8)}`;
      s += ln(sp, STEEL.d, 5.5) + ln(sp, STEEL.l, 2) + c1(40 + sw2, -224 - sl, 8, PAL.verm) + lune(40 + sw2, -224 - sl, 8, 8, 315, 105, PAL.vermDk);
      const rs = R(211), pts = [], fade = o.p !== undefined ? 0 : clamp((ts - .6) / 2.5);
      for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .8 * rs()), d = (20 + rs() * 70) * Ease.out(P), k = 1 - Ease.in(clamp(fade * (1.1 + rs() * .5))), rad = ((16 + rs() * 22) * (.6 + .8 * Ease.out(P)) + Math.sin(t * 2 + i) * 2) * k; if (rad > 1.5) pts.push([-6 + Math.cos(a) * d * 1.4, -232 + Math.sin(a) * d - P * 30 - fade * 120, rad]); }
      s += PROP._puffs(pts, '', 0, '', .97);
      const spout = o.spout === undefined ? 1 : o.spout, nB = Math.round(10 * spout * clamp(P * 3));
      for (let k = 0; k < nB; k++) {
        const rr2 = R(k * 53 + 7), per = .9 + rr2() * .4, p2 = (((t + rr2() * 3) / per) % 1 + 1) % 1, sd = (rr2() - .5) * 2;
        const px = -6 + sd * 40 * p2 + sd * 140 * p2 * p2, py = -232 - 430 * p2 + 260 * p2 * p2;
        s += PROP.bill(px, py, bs * (.6 + .6 * p2), rr2() * 360 + p2 * 500 * sd, { flip: Math.cos(p2 * 12 + k), op: clamp((1 - p2) * 4) });
      }
      if (P < 1) corners.forEach(([bx, by], i) => { const a = P * .6; const px = bx + (bx > 0 ? 1 : -1) * (200 + i * 40) * a, py = by - 380 * a + 700 * a * a; s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(a * 1200 + i * 40)})">${PROP._bolt(0, 0, 5)}</g>`; });
    }
    return s;
  };
  PROP.press = (x, y, s = 1, o = {}) => {
    const t = o.t || 0, st = o.state || 'run';
    const withCart = o.cart !== false && typeof cart === 'function';
    let g = '';
    if (withCart) g += cart({ t, noSwing: true, noPlacard: !o.placard, wheelRot: o.wheelRot || 0 });
    else g += SHD(0, 2, 200, 16, .9);
    let unit = PROP._pressUnit(o);
    if (st === 'jam') { const dx = noise(t * 40, 1) * 5, dy = noise(t * 37, 2) * 3, rr2 = noise(t * 31, 3) * 1.6; unit = `<g transform="translate(${f1(dx)} ${f1(dy)}) rotate(${f2(rr2)})">${unit}</g>`; }
    else if (st === 'burst') { const P = o.p !== undefined ? clamp(o.p) : clamp((t - (o.t0 || 0)) / .6), k = (1 - P) * 7; if (k > .1) unit = `<g transform="translate(${f1(Math.sin(t * 70) * k)} ${f1(Math.cos(t * 63) * k * .6)})">${unit}</g>`; }
    g += withCart ? `<g transform="translate(0 -250)">${unit}</g>` : unit;
    return PROP._g(x, y, s, o.rot, g);
  };

  // ═════════════════════ 5. ANCIENT MONEY ═════════════════════
  PROP._silverPiece = (type, r, sz) => {
    if (type === 'ring' || type === 'twist') {
      let d;
      if (type === 'ring') {
        const a0 = r() * 360, sweep = 150 + r() * 120, rad = sz * 1.05, A = a => [Math.cos(a * Math.PI / 180) * rad, Math.sin(a * Math.PI / 180) * rad * .72];
        const p0 = A(a0), p1 = A(a0 + sweep); d = `M${f1(p0[0])} ${f1(p0[1])} A${f1(rad)} ${f1(rad * .72)} 0 ${sweep > 180 ? 1 : 0} 1 ${f1(p1[0])} ${f1(p1[1])}`;
      } else d = `M${f1(-sz * 1.1)} ${f1(sz * .2)} C${f1(-sz * .5)} ${f1(-sz * .9)} ${f1(sz * .2)} ${f1(sz * .7)} ${f1(sz * 1.1)} ${f1(-sz * .3)}`;
      const w = sz * .5;
      return `<path d="${d}" stroke="${SILV.d}" stroke-width="${f1(w)}" fill="none" stroke-linecap="butt" transform="translate(1 ${f1(w * .22)})"/><path d="${d}" stroke="${SILV.b}" stroke-width="${f1(w)}" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="${SILV.l}" stroke-width="${f1(w * .3)}" fill="none" stroke-linecap="butt" transform="translate(-1 ${f1(-w * .22)})"/>`;
    }
    if (type === 'bar') {
      const w = sz * 1.9, h = sz * .8, sk = sz * .4;
      return fill(`M${f1(-w / 2)} 0 L${f1(-w / 2 + sk)} ${f1(-h * .62)} H${f1(w / 2)} L${f1(w / 2 - sk * .6)} 0Z`, SILV.l) + fill(`M${f1(-w / 2)} 0 H${f1(w / 2 - sk * .6)} V${f1(h * .55)} H${f1(-w / 2 + 2)}Z`, SILV.b) + fill(`M${f1(w / 2 - sk * .6)} 0 L${f1(w / 2)} ${f1(-h * .62)} V${f1(-h * .05)} L${f1(w / 2 - sk * .6)} ${f1(h * .55)}Z`, SILV.d) + ln(`M${f1(-w * .1)} ${f1(h * .1)} l3 ${f1(h * .35)} M${f1(w * .12)} ${f1(h * .1)} l3 ${f1(h * .35)}`, SILV.d, 1.8);
    }
    const pts = PROP._polar(r, 7, sz, sz * .74, .26, r() * 6), d = PROP._blob(pts), d2 = PROP._blob(pts.map(([a, b]) => [a * .62 + sz * .16, b * .58 + sz * .14]));
    return fill(d, SILV.b) + split(d, `M${f1(-sz * 2)} ${f1(sz * .05)} L${f1(sz * 2)} ${f1(-sz * .5)} V${f1(sz * 2)} H${f1(-sz * 2)}Z`, SILV.d) + fill(d2, SILV.b, 'opacity=".55"') + e1(-sz * .3, -sz * .3, sz * .3, sz * .16, SILV.l, `transform="rotate(-20 ${f1(-sz * .3)} ${f1(-sz * .3)})"`);
  };
  PROP.hacksilver = (x, y, s = 1, n = 9, seed = 1) => {
    n = Math.max(1, Math.round(n));
    const r = R(Math.round(seed) * 977 + 31), types = ['lump', 'ring', 'lump', 'bar', 'twist', 'lump', 'ring', 'bar', 'lump'];
    const W = 24 + n * 5.5, Hh = 12 + n * 4.2, items = [];
    for (let i = 0; i < n; i++) { const u = (r() - .5) * 2, h = 1 - u * u; items.push([u * W, -14 - h * Hh * (.25 + .75 * r()), types[(i + Math.floor(seed)) % types.length], 15 + r() * 9, (r() - .5) * 60]); }
    items.sort((a, b) => a[1] - b[1]);
    let g = SHD(0, 2, W + 34, 11, .85);
    for (const [px, py, ty, sz, rot] of items) g += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(rot)})">${PROP._silverPiece(ty, r, sz)}</g>`;
    const rg = R(seed + 3);
    for (let i = 0; i < Math.min(3, n); i++) { const it = items[Math.floor(rg() * items.length)]; g += PROP._glint(it[0] - 6, it[1] - 10, 4 + rg() * 2.5, .95); }
    return PROP._g(x, y, s, 0, g);
  };
  const LEATHER = { l: '#b88456', b: '#9a6a40', d: '#75492b' };
  PROP.silverPouch = (x, y, s = 1, o = {}) => {
    const open = o.open ? 1 : 0;
    const body = 'M-50 -10 C-64 -42 -52 -80 -24 -94 L24 -94 C52 -80 64 -42 50 -10 C30 4 -30 4 -50 -10Z', L = LEATHER;
    let g = SHD(0, 2, 62, 9, .85);
    if (open) {
      g += e1(0, -98, 40, 12, '#3a2a22');
      const r2 = R(31); [['lump', -16, -104, 12], ['ring', 10, -108, 12], ['lump', 22, -100, 10], ['bar', -2, -110, 11], ['lump', -26, -98, 9]].forEach(([ty, px, py, sz]) => g += `<g transform="translate(${px} ${py}) rotate(${f1((r2() - .5) * 50)})">${PROP._silverPiece(ty, r2, sz)}</g>`);
    }
    g += fill(body, L.b) + left(body, -26, L.l) + right(body, 22, L.d) + ln('M-18 -90 C-34 -66 -38 -36 -32 -12 M16 -90 C30 -64 34 -40 28 -14', L.d, 2.4, 'opacity=".5"');
    g += ln('M-40 -6 C-20 2 20 2 40 -6', L.l, 2, 'stroke-dasharray="4 4" opacity=".8"');
    if (!open) {
      const nk = 'M-22 -96 C-36 -120 -20 -130 -10 -118 C-4 -132 8 -132 12 -118 C22 -130 38 -118 22 -96Z';
      g += fill(nk, L.l) + right(nk, 4, L.b);
      g += [-98, -92].map(yy => ln(`M-24 ${yy} C-10 ${yy + 5} 10 ${yy + 5} 24 ${yy}`, TWINE, 4)).join('');
      g += ln('M20 -92 C30 -82 34 -70 30 -60 M20 -92 C24 -80 22 -72 18 -66', TWINE, 3) + c1(30, -58, 4, PAL.ochre) + c1(18, -64, 4, PAL.ochre);
    } else {
      g += `<path d="M-40 -98 C-46 -86 -40 -80 -28 -84 C-14 -78 14 -78 28 -84 C40 -80 46 -86 40 -98 C20 -88 -20 -88 -40 -98Z" fill="${L.l}"/>`;
      g += ln('M28 -86 C46 -76 52 -50 44 -30', TWINE, 3) + c1(44, -28, 4, PAL.ochre) + PROP._glint(-14, -114, 5) + PROP._glint(14, -118, 4);
    }
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.ancientScale = (x, y, s = 1, tilt = 0, o = {}) => {
    const a = clamp(tilt, -1, 1) * 14, ar = a * Math.PI / 180, px0 = 0, py0 = -318, L = 158, BL = PAL.teal, RD = PAL.coral;
    let g = SHD(0, 2, 110, 12, .85);
    g += fill(rect(-76, -22, 152, 22), PAL.ochreLit) + fill(rect(30, -22, 46, 22), PAL.ochre) + fill(rect(-76, -14.5, 152, 5), BL) + fill(rect(-52, -40, 104, 18), lit(PAL.ochreLit, .2)) + fill(rect(-52, -33, 104, 3.5), RD);
    g += fill(rect(-11, -304, 22, 266), PAL.wood) + fill(rect(-11, -304, 8, 266), PAL.woodLit) + fill(rect(4, -304, 7, 266), PAL.woodDk);
    g += [[-66, BL], [-74, PAL.ochre], [-82, RD], [-268, RD], [-276, PAL.ochre], [-284, BL]].map(([yy, c]) => fill(rect(-11, yy, 22, 6), c)).join('');
    const cap = 'M-11 -302 C-26 -312 -30 -326 -22 -334 H22 C30 -326 26 -312 11 -302Z';
    g += fill(cap, PAL.sage) + right(cap, 2, PAL.sageDk) + ln('M-6 -304 L-12 -332 M0 -304 V-334 M6 -304 L12 -332', PAL.mossDk, 2) + fill(rr(-26, -342, 52, 9, 2), PAL.ochreLit);
    g += ln('M0 -318 V-246', PAL.barkDk, 1.8) + `<path d="M0 -246 l-5 8 l5 10 l5 -10Z" fill="${PAL.ochre}"/>`;
    g += `<g transform="rotate(${f2(a)} 0 -318)">${ln('M0 -318 V-272', PAL.ochreDk, 3.4)}${fill(rr(-L - 6, -324, 2 * L + 12, 12, 5), PAL.wood)}${fill(rect(-L - 4, -324, 2 * L + 8, 4), PAL.woodLit)}${[-1, 1].map(k => ln(`M${k * (L + 4)} -322 q${k * 14} -2 ${k * 12} -14 q${-k * 2} -8 ${-k * 10} -4`, PAL.woodDk, 4)).join('')}${fill(rr(-14, -328, 28, 20, 4), PAL.ochre)}${fill(rect(-14, -312, 28, 4), PAL.ochreDk)}</g>`;
    g += c1(0, -318, 5, PAL.ochreDk);
    [-1, 1].forEach(k => {
      const ex = px0 + Math.cos(ar) * L * k, ey = py0 + Math.sin(ar) * L * k, py = ey + 118;
      let p = ln(`M${f1(ex)} ${f1(ey)} L${f1(ex - 44)} ${f1(py)} M${f1(ex)} ${f1(ey)} L${f1(ex + 44)} ${f1(py)} M${f1(ex)} ${f1(ey)} L${f1(ex)} ${f1(py - 6)}`, PAL.barkDk, 2) + c1(ex, ey + 2, 4, PAL.ochre);
      const content = k < 0 ? o.left : o.right;
      p += e1(ex, py, 48, 9, PAL.ochreDk);
      if (content) p += `<g transform="translate(${f1(ex)} ${f1(py + 3)})">${content}</g>`;
      const pan = `M${f1(ex - 50)} ${f1(py)} Q${f1(ex - 42)} ${f1(py + 26)} ${f1(ex)} ${f1(py + 27)} Q${f1(ex + 42)} ${f1(py + 26)} ${f1(ex + 50)} ${f1(py)} Q${f1(ex)} ${f1(py + 12)} ${f1(ex - 50)} ${f1(py)}Z`;
      p += fill(pan, GOLD.b) + right(pan, ex + 12, GOLD.d) + ln(`M${f1(ex - 36)} ${f1(py + 10)} Q${f1(ex - 20)} ${f1(py + 20)} ${f1(ex)} ${f1(py + 20)}`, GOLD.l, 2.5);
      g += p;
    });
    return PROP._g(x, y, s, 0, g);
  };
  const ELEC = { l: '#f1e2a8', b: '#dcc683', d: '#ac955a', dd: '#857142' };
  PROP.electrum = (x, y, s = 1, o = {}) => {
    const st = o.stamped === undefined ? 1 : clamp(o.stamped), sq = 1 - .07 * Ease.out(clamp(st * 2)), E = ELEC;
    const lump = 'M-58 -6 C-62 -36 -30 -50 6 -48 C42 -46 64 -26 60 4 C56 34 22 46 -10 44 C-42 42 -56 22 -58 -6Z';
    let g = `<g transform="scale(${f2(2 - sq)} ${f2(sq)})"><path d="${lump}" transform="translate(0 8)" fill="${E.dd}"/>${fill(lump, E.b)}${split(lump, 'M-70 -60 L60 -60 L-70 20Z', E.l)}${split(lump, 'M70 -20 L70 60 L-40 60Z', E.d)}`;
    const r = R(13); for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = 30 + r() * 18; g += e1(Math.cos(a) * d * 1.15, Math.sin(a) * d * .8, 2 + r() * 3, 1.5 + r() * 2, r() < .5 ? E.d : '#fbf3d2', 'opacity=".7"'); }
    g += `</g>`;
    if (st > 0) {
      const k = clamp(st * 1.6), sc = 1.12 - .12 * Ease.out(k);
      const rel = (d, fl) => `<path d="${d}" transform="translate(1.8 2)" fill="${E.dd}" opacity=".6"/><path d="${d}" transform="translate(-1.2 -1.2)" fill="#fbf3d2"/><path d="${d}" fill="${fl}"/>`;
      let L = `<path d="M-48 -2 C-46 -30 -16 -42 14 -38 C44 -34 52 -8 46 14 C40 34 4 42 -22 36 C-42 30 -50 16 -48 -2Z" fill="${E.d}" opacity=".35"/>`;
      for (let i = 0; i < 8; i++) { const a = (100 + i * 24) * Math.PI / 180, cx = -8 + Math.cos(a) * 20, cy = 2 + Math.sin(a) * 22, ox = -8 + Math.cos(a) * 38, oy = 2 + Math.sin(a) * 36, px = -Math.sin(a) * 7, py = Math.cos(a) * 7; L += rel(`M${f1(cx - px)} ${f1(cy - py)} Q${f1((cx + ox) / 2 - px * 1.3)} ${f1((cy + oy) / 2 - py * 1.3)} ${f1(ox)} ${f1(oy)} Q${f1((cx + ox) / 2 + px * .6)} ${f1((cy + oy) / 2 + py * .6)} ${f1(cx + px)} ${f1(cy + py)}Z`, E.b); }
      L += rel('M-14 -18 C-4 -28 16 -27 30 -16 L38 -10 C40 -7 38 -4 35 -4 L16 -2 L33 8 C33 13 29 16 23 15 L8 12 C2 19 -10 20 -18 13 C-26 6 -24 -10 -14 -18Z', lit(E.b, .15));
      L += `<path d="M16 -2 L19 2 L22 -2.5 L25 1.5 L28 -3 M14 9 L17 5.5 L20 10 L23 7 L26 11" stroke="${E.d}" stroke-width="1.6" fill="none"/>`;
      L += c1(35, -8, 1.6, E.dd) + `<path d="M8 -17 q6 -5 12 0 q-6 4 -12 0Z" fill="${E.dd}"/>` + ln('M6 -21 Q14 -25 22 -21', E.d, 1.6);
      L += rel('M-12 -18 C-16 -28 -8 -32 -4 -24Z', E.b);
      L += `<g transform="translate(4 -27)">${rel('M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0', E.l)}${[0, 1, 2, 3, 4, 5, 6].map(i => `<path transform="rotate(${-90 + (i - 3) * 30})" d="M0 -7.5 V-11" stroke="${E.d}" stroke-width="1.8"/>`).join('')}</g>`;
      L += ln('M-4 0 q6 3 10 0 M-6 6 q6 3 10 0', E.d, 1.4, 'opacity=".8"');
      g += `<g transform="translate(0 -1) scale(${f2(sc * 1.08)})" opacity="${f2(k)}">${L}</g>`;
    }
    if (o.flash) g += `<g opacity="${f2(clamp(o.flash))}">${star4(0, -4, 26, '#fff6dc')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path transform="rotate(${i * 45})" d="M0 -62 V-82" stroke="${PAL.honeyLit}" stroke-width="5"/>`).join('')}</g>`;
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.punch = (x, y, s = 1, o = {}) => {
    const sw = clamp(o.swing || 0);
    let g = fill('M-10 -12 L-11 0 H11 L10 -12Z', BRZ.d) + ln('M-6 -4 q3 -4 6 0 q3 -4 6 0', dk(BRZ.d, .3), 1.6);
    const sh = 'M-11 -10 L-14 -96 H14 L11 -10Z';
    g += fill(sh, BRZ.b) + fill('M-11 -10 L-14 -96 H-4 L-3 -10Z', BRZ.l) + fill('M4 -10 L5 -96 H14 L11 -10Z', BRZ.d);
    const hd = 'M-15 -96 C-23 -98 -22 -112 -12 -114 H12 C22 -112 23 -98 15 -96Z';
    g += fill(hd, BRZ.b) + left(hd, -4, BRZ.l) + right(hd, 6, BRZ.d) + ln('M-8 -110 l3 4 M2 -112 l2 5 M9 -110 l-2 4', dk(BRZ.d, .25), 1.6);
    if (o.hammer !== false) {
      const th = 58 * (1 - Ease.in(sw));
      let hm = fill(rr(14, -6, 140, 13, 6), PAL.wood) + fill(rect(20, -6, 128, 4), PAL.woodLit);
      const sd = 'M-20 -26 C-24 -10 -24 10 -20 26 H20 C24 10 24 -10 20 -26Z', SG = '#a69a8c';
      hm += fill(sd, SG) + left(sd, -6, lit(SG, .16)) + right(sd, 8, dk(SG, .2)) + c1(8, -8, 2, dk(SG, .3)) + c1(4, 12, 1.6, dk(SG, .3));
      hm += ln('M14 -8 L28 8 M22 -8 L32 6 M14 4 L24 10', TWINE, 3.4);
      g += `<g transform="rotate(${f2(th)} 150 -142)"><g transform="translate(0 -142)">${hm}</g></g>`;
      if (sw > .96) g += star4(0, -116, 16, '#fff6dc') + [[-30, -124], [28, -130], [-22, -140], [24, -110]].map(([a, b]) => ln(`M${a * .4} ${-116 + (b + 116) * .4} L${a} ${b}`, PAL.ochre, 3)).join('');
    }
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.cowrieShell = (x, y, s = 1, rot = 0, o = {}) => {
    const outer = 'M0 -52 C18 -52 30 -40 36 -22 C42 -6 44 14 40 30 C36 46 20 54 0 54 C-20 54 -36 46 -40 30 C-44 14 -42 -6 -36 -22 C-30 -40 -18 -52 0 -52Z';
    const RIM = '#e7d4a6', DOME = '#efcf86';
    let g = '';
    if (!o.under) {
      g += fill(outer, RIM) + right(outer, 22, dk(RIM, .14));
      g += [-1, 1].map(k => [-6, 10, 26].map((yy, i) => e1(k * (37 + i), yy, 3.2, 5.5, CREAM, 'opacity=".9"')).join('')).join('');
      const dome = 'M0 -46 C15 -46 26 -34 30 -18 C34 -2 35 16 32 28 C28 42 16 48 0 48 C-16 48 -28 42 -32 28 C-35 16 -34 -2 -30 -18 C-26 -34 -15 -46 0 -46Z';
      g += fill(dome, DOME) + split(dome, 'M40 -50 L40 60 L-30 60 C10 30 26 0 40 -50Z', dk(DOME, .16)) + split(dome, 'M-40 -50 L10 -50 C-10 -30 -24 0 -40 30Z', lit(DOME, .3));
      const r = R(9); for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = r(); g += c1(Math.cos(a) * 22 * d, Math.sin(a) * 32 * d, 1 + r() * 1.3, PAL.ochreDk, 'opacity=".4"'); }
      g += e1(-11, -16, 7, 15, '#fffaf0', 'transform="rotate(16 -11 -16)" opacity=".65"') + c1(9, -30, 3, '#fffaf0');
      g += fill('M-4 -52 L0 -46 L4 -52Z M-4 54 L0 48 L4 54Z', dk(RIM, .25));
    } else {
      const U = '#f3e7cc';
      g += fill(outer, U) + right(outer, 18, dk(U, .1)) + ln('M-38 -10 C-36 -34 -24 -48 -6 -50 M38 -10 C36 -34 24 -48 6 -50', RIM, 5, 'opacity=".9"');
      g += fill('M-2 -48 C6 -30 -4 -10 3 10 C8 26 2 40 0 50 C-6 40 -4 26 -3 10 C-10 -10 -2 -30 -6 -48Z', PAL.barkDk);
      let te = ''; for (let i = 0; i < 13; i++) { const yy = -42 + i * 7, cx = Math.sin(yy / 18) * 3; te += `M${f1(cx - 5)} ${yy} H${f1(cx - 13)} M${f1(cx + 4)} ${yy} H${f1(cx + 12)}`; }
      g += ln(te, dk(U, .3), 3) + e1(-20, -14, 6, 14, '#fffaf0', 'opacity=".6"');
      g += fill('M-4 -52 L0 -46 L4 -52Z M-4 54 L0 48 L4 54Z', dk(RIM, .25));
    }
    return PROP._g(x, y, s, rot, g);
  };
  PROP.jiaozi = (x, y, s = 1, o = {}) => {
    const W = 150, H = 250, ink = PAL.inkSoft, red = PAL.verm, r = R(37), PAP = '#eddcb4';
    const edge = [];
    for (let i = 0; i <= 10; i++) edge.push([-W / 2 + i * W / 10 + (r() - .5) * 2, -H / 2 + (r() - .5) * 3]);
    for (let i = 1; i <= 16; i++) edge.push([W / 2 + (r() - .5) * 3, -H / 2 + i * H / 16]);
    for (let i = 9; i >= 0; i--) edge.push([-W / 2 + i * W / 10 + (r() - .5) * 2, H / 2 + (r() - .5) * 3]);
    for (let i = 15; i >= 1; i--) edge.push([-W / 2 + (r() - .5) * 3, -H / 2 + i * H / 16]);
    const ed = `M${edge.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}Z`;
    let g = drop(ed, 5, 7, .16) + fill(ed, PAP) + right(ed, W / 2 - 14, dk(PAP, .1)) + below(ed, H / 2 - 12, dk(PAP, .07));
    for (let i = 0; i < 14; i++) g += c1((r() - .5) * W * .9, (r() - .5) * H * .9, 1 + r() * 2.5, PAL.ochreDk, 'opacity=".16"');
    let pr = `<rect x="${-W / 2 + 10}" y="${-H / 2 + 10}" width="${W - 20}" height="${H - 20}" fill="none" stroke="${ink}" stroke-width="3"/><rect x="${-W / 2 + 25}" y="${-H / 2 + 25}" width="${W - 50}" height="${H - 50}" fill="none" stroke="${ink}" stroke-width="2"/>`;
    const band = (x0, y0, x1, y1, n) => { let b = ''; for (let i = 0; i <= n; i++) { const u = i / n, bx = lerp(x0, x1, u), by = lerp(y0, y1, u); b += i % 2 ? c1(bx, by, 1.8, ink) : `<circle cx="${f1(bx)}" cy="${f1(by)}" r="4.6" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="${f1(bx - 1.5)}" y="${f1(by - 1.5)}" width="3" height="3" fill="${ink}"/>`; } return b; };
    const bi = 17.5;
    pr += band(-W / 2 + bi, -H / 2 + bi, W / 2 - bi, -H / 2 + bi, 10) + band(-W / 2 + bi, H / 2 - bi, W / 2 - bi, H / 2 - bi, 10) + band(-W / 2 + bi, -H / 2 + bi + 11, -W / 2 + bi, H / 2 - bi - 11, 18) + band(W / 2 - bi, -H / 2 + bi + 11, W / 2 - bi, H / 2 - bi - 11, 18);
    pr += `<g transform="translate(0 -74)">${c1(0, 0, 17, ink)}<circle r="12" fill="none" stroke="${PAP}" stroke-width="1.6"/><rect x="-5" y="-5" width="10" height="10" fill="${PAP}"/>${[-1, 1].map(k => `<path d="M${k * 24} 6 c${k * 6} -12 ${k * 22} -12 ${k * 22} -2 c0 6 ${-k * 8} 8 ${-k * 10} 2 c${-k * 2} -4 ${k * 2} -6 ${k * 4} -4" stroke="${ink}" stroke-width="2.6" fill="none"/>`).join('')}</g>`;
    pr += `<path d="M${-W / 2 + 32} -50 H${W / 2 - 32} M${-W / 2 + 32} 46 H${W / 2 - 32}" stroke="${ink}" stroke-width="2"/>`;
    pr += `<path d="M-42 -8 L-28 -30 L-14 -8 Z" fill="${ink}"/><path d="M-48 -8 Q-28 -14 -8 -8" stroke="${ink}" stroke-width="3" fill="none"/><rect x="-40" y="-8" width="24" height="22" fill="${ink}"/><rect x="-32" y="0" width="8" height="14" fill="${PAP}"/><path d="M-36 -4 h4 M-22 -4 h4" stroke="${PAP}" stroke-width="1.6"/>`;
    pr += `<rect x="25" y="2" width="5" height="16" fill="${ink}"/>${c1(27.5, -8, 14, ink)}<path d="M20 -12 q7 -6 14 0 M18 -4 q9 -5 18 0" stroke="${PAP}" stroke-width="1.6" fill="none"/>`;
    pr += [-6, 14].map(px => c1(px, 18, 4, ink) + `<path d="M${px - 6} 38 L${px} 23 L${px + 6} 38Z" fill="${ink}"/>`).join('') + `<path d="M-10 26 H18" stroke="${ink}" stroke-width="2.4"/><rect x="0" y="27" width="8" height="7" fill="${ink}"/>`;
    pr += `<path d="M-46 40 H46" stroke="${ink}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
    const seal = (cx, cy, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})" opacity=".88"><rect x="-17" y="-17" width="34" height="34" rx="3" fill="none" stroke="${red}" stroke-width="3.2"/><path d="M-10 -10 H10 V10 H-6 V-5 H5 V5 H-1" stroke="${red}" stroke-width="2.8" fill="none"/></g>`;
    pr += seal(-24, 76, -3) + seal(24, 78, 4);
    g += `<g opacity=".9">${pr}</g>`;
    return PROP._g(x, y, s, o.rot, g);
  };
  const CLAY = { l: '#d98a62', b: '#c26f4a', d: '#984f34' };
  PROP.saltBowl = (x, y, s = 1) => {
    const r = R(43);
    let g = SHD(0, 2, 92, 10, .85) + e1(0, -2, 30, 6, CLAY.d);
    const bw = 'M-72 -50 C-68 -14 -40 -2 0 -2 C40 -2 68 -14 72 -50 Z';
    g += fill(bw, CLAY.b) + left(bw, -34, CLAY.l) + right(bw, 30, CLAY.d) + ln('M-62 -34 Q-46 -26 -31 -32 T0 -32 T31 -32 T62 -34', PAL.paper, 3, 'opacity=".75"');
    g += e1(0, -50, 72, 14, CLAY.l) + e1(0, -50, 62, 10, dk(CLAY.d, .3));
    const heap = 'M-62 -52 C-52 -84 -22 -100 4 -98 C34 -96 54 -80 62 -52 C30 -44 -30 -44 -62 -52Z';
    g += fill(heap, '#fbfaf5') + split(heap, 'M14 -110 C40 -96 56 -78 70 -50 L70 -40 L16 -40 C26 -62 26 -84 14 -110Z', '#e3e0d6');
    for (let i = 0; i < 26; i++) { const u = (r() - .5) * 2, h = 1 - u * u; g += `<rect x="${f1(u * 50)}" y="${f1(-54 - h * 36 * r())}" width="3" height="3" transform="rotate(${f1(r() * 90)} ${f1(u * 50)} ${f1(-54 - h * 20)})" fill="${r() < .5 ? '#cfcac0' : '#ffffff'}"/>`; }
    g += PROP._glint(-20, -84, 4) + PROP._glint(18, -70, 3.2) + PROP._glint(-38, -64, 2.6);
    g += ln('M-72 -50 A72 14 0 0 0 72 -50', CLAY.b, 4);
    for (let i = 0; i < 9; i++) g += `<rect x="${f1(66 + r() * 34)}" y="${f1(-4 + r() * 5)}" width="3" height="3" fill="#f6f4ee"/>`;
    g += `<path d="M78 0 C80 -8 96 -8 98 0Z" fill="#f6f4ee"/>`;
    return PROP._g(x, y, s, 0, g);
  };
  PROP.grainSack = (x, y, s = 1, o = {}) => {
    const r = R(67), open = !!o.open || !!o.silver, B = { l: '#e2cc9c', b: '#ccb07c', d: '#a48656' };
    const sh = open ? 'M-98 -4 C-122 -32 -126 -98 -104 -136 C-90 -162 -70 -176 -64 -198 L64 -198 C72 -180 94 -162 106 -132 C126 -86 120 -28 98 -4 C60 8 -60 8 -98 -4 Z'
      : 'M-92 -6 C-104 -60 -98 -150 -58 -196 C-48 -206 -32 -210 -24 -212 L24 -212 C34 -210 50 -204 60 -194 C100 -150 106 -60 94 -6 C60 6 -60 6 -92 -6 Z';
    let g = SHD(0, 2, 116, 15, .9);
    if (open) {
      g += e1(0, -204, 72, 17, '#4a3626');
      const hp = 'M-66 -206 C-52 -246 52 -246 66 -206 C36 -197 -36 -197 -66 -206Z';
      g += fill(hp, PAL.ochre) + right(hp, 20, PAL.ochreDk) + ln('M-36 -228 Q-10 -238 18 -234', PAL.ochreLit, 5, 'opacity=".8"');
      for (let i = 0; i < 30; i++) { const u = (r() - .5) * 2, h = 1 - u * u, gx = u * 58, gy = -207 - h * 30 * r() - 2; g += e1(gx, gy, 5, 2.6, r() < .5 ? PAL.honeyLit : PAL.ochreDk, `transform="rotate(${f1((r() - .5) * 160)} ${f1(gx)} ${f1(gy)})"`); }
    }
    g += sack(sh, B, -50, 50);
    const id2 = uid('prGsb');
    g += `<clipPath id="${id2}"><path d="${sh}"/></clipPath><g clip-path="url(#${id2})" fill="none">${ln('M-120 -64 Q0 -50 120 -64', PAL.barkDk, 8, 'opacity=".6"')}${ln('M-120 -50 Q0 -36 120 -50', PAL.coral, 6, 'opacity=".9"')}${ln('M-120 -38 Q0 -24 120 -38', PAL.barkDk, 8, 'opacity=".6"')}`;
    g += open ? ln('M-56 -176 C-74 -150 -90 -110 -92 -60 M58 -176 C76 -150 94 -112 96 -66 M-22 -172 C-28 -150 -30 -130 -26 -110 M26 -172 C32 -152 32 -134 28 -116', B.d, 3.4, 'opacity=".45"') : ln('M-30 -196 C-56 -150 -70 -90 -66 -20 M30 -196 C50 -160 62 -110 60 -40', B.d, 3, 'opacity=".45"');
    g += `</g>`;
    if (open) {
      const col = 'M-76 -202 C-60 -186 60 -186 76 -202 C82 -194 84 -184 80 -176 Q70 -166 60 -174 Q50 -160 34 -168 Q20 -156 4 -164 Q-12 -154 -26 -166 Q-40 -156 -52 -170 Q-66 -160 -76 -174 Q-84 -186 -76 -202Z';
      g += fill(col, B.l) + right(col, 30, B.b) + pat(col, 'weave', 'd', .12) + ln('M-62 -172 Q-60 -182 -62 -190 M-26 -166 Q-24 -178 -26 -188 M4 -164 Q6 -176 4 -188 M34 -168 Q34 -178 36 -190 M60 -174 Q62 -182 64 -192', B.d, 2.4, 'opacity=".6"');
      if (o.silver) {
        const t = o.t || 0, gl = o.glint === undefined ? .6 + .4 * Math.sin(t * 3) : clamp(o.glint);
        g += o.silver === 'lumps' ? PROP.hacksilver(0, -212, .62, 6, 4) : PROP.silverPouch(4, -206, .55, { open: true, rot: -8 });
        g += c1(-4, -262, 50 * gl, 'url(#stGlow)', `opacity="${f2(.7 * gl)}"`) + PROP._glint(-14, -268, 10 * gl, gl) + PROP._glint(24, -248, 5 * gl, gl * .8);
      }
      for (let i = 0; i < 7; i++) g += e1(-92 - r() * 30, -2 + (r() - .5) * 6, 5, 2.6, PAL.ochre, `transform="rotate(${f1(r() * 180)} -100 0)"`);
    } else {
      const nk = 'M-24 -210 C-44 -236 -34 -262 -16 -252 C-8 -268 10 -268 16 -254 C34 -262 44 -236 24 -210 Z';
      g += fill(nk, B.l) + right(nk, 6, B.b) + ln('M-30 -216 C-10 -208 10 -208 30 -216', PAL.wood, 6) + ln('M-30 -216 C-10 -208 10 -208 30 -216', PAL.woodDk, 6, 'stroke-dasharray="3 5"');
      g += ln('M26 -214 C44 -204 46 -184 38 -168 M26 -212 C34 -198 30 -186 24 -176', PAL.wood, 3.6);
    }
    return PROP._g(x, y, s, o.rot, g);
  };

  // ═════════════════════ 6. NIGHT ═════════════════════
  // folk flame: three nested teardrops (coral, honey, cream), flickering
  const FLAME = 'M0 -58 C12 -40 16 -24 13 -13 C10 -2 5 2 0 2 C-5 2 -10 -2 -13 -13 C-16 -24 -12 -40 0 -58Z';
  PROP.candle = (x, y, s = 1, t = 0, o = {}) => {
    const isLit = o.lit !== false, fl = noise(t * 7.3, 3), fl2 = noise(t * 11.1, 7), fl3 = noise(t * 3.1, 11), WAX = { l: '#fbf5e8', b: '#f0e5cc', d: '#d8c8a6' };
    let g = '';
    if (isLit && o.halo !== false) g += c1(0, -150, 200 * (1 + .03 * fl3), 'url(#stGlow)', `opacity="${f2(clamp((.88 + .12 * fl2) * (o.glow === undefined ? 1 : o.glow)))}"`);
    g += SHD(0, 2, 62, 8, .7);
    g += ln('M54 -10 C76 -10 78 -32 60 -32 C50 -32 50 -22 56 -20', GOLD.d, 5.5);
    g += fill('M-58 -10 C-58 4 58 4 58 -10 V-14 H-58Z', GOLD.d) + e1(0, -14, 58, 13, GOLD.b) + lune(0, -14, 58, 13, 110, 290, GOLD.l) + e1(0, -15, 40, 8, mx(GOLD.b, GOLD.d, .5));
    const wx = rr(-18, -124, 36, 110, 5);
    g += fill(wx, WAX.b) + left(wx, -6, WAX.l) + right(wx, 7, WAX.d);
    g += `<path d="M-18 -118 C-18 -104 -24 -100 -24 -90 C-24 -84 -16 -84 -16 -92 C-16 -100 -12 -104 -10 -118Z M8 -118 C8 -96 4 -92 4 -82 C4 -74 14 -74 14 -84 C14 -98 18 -104 18 -112Z" fill="${WAX.l}"/>`;
    g += e1(0, -122, 18, 5.5, WAX.l) + ln('M0 -122 q2 -7 -1 -13', '#2e2420', 3);
    if (isLit) {
      const fsx = 1 + .07 * fl2, fsy = 1 + .14 * fl, sk = fl * 7;
      g += e1(0, -122, 16, 5, PAL.honeyLit, 'opacity=".6"');
      g += `<g transform="translate(0 -128) skewX(${f2(sk)}) scale(${f2(fsx)} ${f2(fsy)})"><path d="${FLAME}" fill="${PAL.coral}"/><path d="${FLAME}" transform="translate(0 1) scale(.74)" fill="${PAL.honey}"/><path d="${FLAME}" transform="translate(0 1) scale(.44)" fill="#fff6dc"/></g>`;
    }
    return PROP._g(x, y, s, o.rot, g);
  };
  const QUILT = [PAL.coral, PAL.ochre, PAL.teal, PAL.paper, PAL.sage, PAL.plumLit, PAL.coralLit];
  PROP.blanketFort = (x, y, s = 1, o = {}) => {
    const layer = o.layer, glow = o.glow === undefined ? .85 : o.glow, t = o.t || 0, fl = .92 + .08 * noise(t * 5, 2);
    const tent = 'M0 -372 C-80 -296 -200 -160 -282 -6 L282 -6 C200 -160 80 -296 0 -372Z';
    const opening = 'M-128 -4 C-104 -96 -56 -190 0 -262 C56 -190 104 -96 128 -4Z';
    let back = '', front = '';
    back += fill(tent, '#4a2a26') + fill(opening, '#5e3528') + `<path d="${opening}" fill="url(#prFortGlow)" opacity="${f2(glow * fl * .9)}"/>` + `<path d="M-128 -4 C-60 -18 60 -18 128 -4Z" fill="${PAL.wood}" opacity=".55"/>`;
    const L = 'M0 -372 C-72 -300 -190 -170 -276 -8 Q-252 6 -226 -4 Q-200 8 -176 -4 Q-152 6 -128 -2 C-104 -96 -56 -190 0 -262 Z';
    const id = uid('prQf'), id2 = uid('prQf'), r = R(73);
    const quilt = (cid, d, rot, flip) => {
      let q = `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})"><g transform="rotate(${rot})">`;
      let st = '';
      for (let i = -8; i < 8; i++) for (let j = -9; j < 2; j++) {
        const c = QUILT[Math.floor(r() * QUILT.length)], m = r();
        if (i < -6 || i > 4 || j < -8) continue; // outside the drape after rotation
        q += fill(rect(i * 56, j * 56, 56, 56), c);
        if (m < .3) q += c1(i * 56 + 28, j * 56 + 28, 9, CREAM, 'opacity=".4"'); else if (m < .5) q += pat(rect(i * 56 + 4, j * 56 + 4, 48, 48), m < .4 ? 'dots' : 'zigzag', 'l', .35);
        st += `M${i * 56 + 6} ${j * 56 + 6}h44v44h-44Z`;
      }
      q += ln(st, CREAM, 1.6, 'stroke-dasharray="4 4" opacity=".5"') + `</g>`;
      for (let k = 0; k < 4; k++) { const xx = (flip ? 1 : -1) * (60 + k * 50); q += ln(`M0 -360 Q${f1(xx * .6)} -200 ${f1(xx * 1.3)} 0`, SHC, 16, 'opacity=".16"'); }
      q += ln(`M0 -372 C${flip ? 80 : -80} -300 ${flip ? 200 : -200} -160 ${flip ? 282 : -282} -6`, flip ? SHC : CREAM, 12, `opacity="${flip ? .14 : .14}"`) + `</g>`;
      return q;
    };
    front += quilt(id, L, -28, false);
    front += `<g transform="scale(-1 1)">${quilt(id2, L, -28, true)}</g>`;
    front += ln('M-128 -2 C-104 -96 -56 -190 0 -262 C56 -190 104 -96 128 -2', PAL.coralDk, 9);
    front += ln('M-44 -424 L18 -350 M44 -424 L-18 -350', PAL.wood, 8) + ln('M-8 -386 l16 8 M8 -386 l-16 8', TWINE, 3.5);
    front += ln('M44 -424 L52 -458', PAL.woodDk, 3.4) + `<path d="M52 -458 L86 ${f1(-448 + Math.sin(t * 3) * 3)} L50 -436Z" fill="${PAL.sage}"/><path d="M52 -447 L86 ${f1(-448 + Math.sin(t * 3) * 3)} L50 -436Z" fill="${PAL.sageDk}"/>`;
    let g = SHD(0, 2, 300, 22, .9);
    if (layer !== 'front') g += back;
    if (layer !== 'back') g += front;
    return PROP._g(x, y, s, 0, g);
  };
  PROP.cloth = (x, y, s = 1, rot = 0) => {
    const id = uid('prCl'), C = PAL.tealLit;
    const sh = PROP._blob([[-60, -24], [-34, -40], [0, -34], [34, -44], [62, -26], [54, 2], [64, 30], [30, 42], [-4, 34], [-40, 46], [-64, 26], [-54, 0]]);
    let g = drop(sh, 4, 6, .16) + `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="${C}"/><g clip-path="url(#${id})"><g transform="rotate(-8)">`;
    let gh = ''; for (let i = -5; i <= 5; i++) gh += `M${i * 20} -70V70M-90 ${i * 20}H90`;
    g += ln(gh, CREAM, 8, 'opacity=".38"') + `</g><path d="M-70 10 C-30 0 10 24 70 8 V70 H-70Z" fill="${dk(C, .3)}" opacity=".3"/><path d="M-20 -50 C-26 -10 -10 20 -24 60" stroke="${dk(C, .3)}" stroke-width="12" fill="none" opacity=".25"/></g>`;
    g += `<path d="M28 -10 C40 -14 50 -18 60 -26 C54 -8 52 10 54 18 C44 12 34 4 28 -10Z" fill="${dk(C, .3)}" opacity=".35"/><path d="M14 -38 C32 -44 50 -40 62 -26 C48 -18 36 -10 28 -10 C24 -20 20 -30 14 -38Z" fill="${lit(C, .4)}"/><path d="M24 -36 C36 -38 46 -34 54 -27" stroke="${CREAM}" stroke-width="2.2" stroke-dasharray="3 4" fill="none"/>`;
    return PROP._g(x, y, s, rot, g);
  };

  // ═════════════════════ 7. MISC ═════════════════════
  PROP.puddle = (x, y, s = 1, o = {}) => {
    const id = uid('prPd'), t = o.t || 0, Wt = PAL.mist;
    const sh = 'M-150 0 C-152 -26 -96 -42 -30 -38 C10 -48 80 -44 126 -30 C164 -18 166 14 130 26 C80 42 -10 44 -70 36 C-120 30 -148 18 -150 0Z';
    let g = `<path d="${sh}" transform="scale(1.07 1.18)" fill="${SHC}" opacity=".16"/><clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="${Wt}"/><g clip-path="url(#${id})">`;
    g += `<path d="M-160 -60 H170 V-14 C80 -24 -40 -6 -160 -18Z" fill="${dk(Wt, .1)}"/>` + e1(-20, -18, 120, 14, o.sky || lit(PAL.sky, .3), 'opacity=".7"');
    if (o.bill) {
      const wv = Math.sin(t * 1.3) * 3;
      g += `<g transform="translate(${o.billX === undefined ? 14 : o.billX} ${o.billY === undefined ? 6 : o.billY}) scale(1 .42) rotate(${o.billRot === undefined ? -14 : o.billRot})" opacity=".8">${PROP.bill(0, 0, 1.05, 0, { curl: .7 })}<rect x="-66" y="-32" width="132" height="64" rx="6" fill="${PAL.tealDk}" opacity=".28"/><path d="M-60 ${f1(-12 + wv)} Q-30 -20 0 ${f1(-12 - wv)} T60 -12 M-60 ${f1(10 - wv)} Q-30 2 0 ${f1(10 + wv)} T60 10" stroke="${CREAM}" stroke-width="3" fill="none" opacity=".5"/></g>`;
      g += `<path d="M-60 14 C-20 4 40 20 90 6 V40 H-60Z" fill="${PAL.teal}" opacity=".2"/>`;
    }
    g += ln('M-100 -16 H-40 M10 -24 H70 M-60 18 H-20', CREAM, 4, 'opacity=".75"');
    const rr2 = R(17);
    for (let k = 0; k < 3; k++) { const p = ((t * .55 + k / 3) % 1 + 1) % 1, cx = -80 + rr2() * 160, cy = -10 + rr2() * 20; g += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(8 + 60 * p)}" ry="${f1((8 + 60 * p) * .28)}" fill="none" stroke="${CREAM}" stroke-width="2" opacity="${f2(.6 * (1 - p))}"/>`; }
    if (o.splash !== undefined && o.splash >= 0 && o.splash < 1.2) { const p = o.splash / 1.2; g += `<ellipse cx="14" cy="6" rx="${f1(20 + 120 * p)}" ry="${f1((20 + 120 * p) * .28)}" fill="none" stroke="${CREAM}" stroke-width="${f2(4 * (1 - p))}" opacity="${f2(1 - p)}"/>`; }
    g += `</g><path d="M-150 0 C-148 18 -120 30 -70 36 C-10 44 80 42 130 26 C150 20 158 8 154 -4 C150 14 120 22 80 30 C20 38 -60 34 -110 24 C-136 18 -148 10 -150 0Z" fill="${dk(Wt, .28)}" opacity=".55"/>`;
    if (o.splash !== undefined && o.splash >= 0 && o.splash < .6) { const p = o.splash / .6; g += [-50, -20, 30, 60].map((dx, i) => c1(14 + dx * (.4 + p), -10 - Math.sin(p * Math.PI) * (40 + i * 8), 5 - p * 2, lit(Wt, .4), `opacity="${f2(1 - p)}"`)).join(''); }
    return PROP._g(x, y, s, o.rot, g);
  };
  PROP.questionMark = (x, y, s = 1, o = {}) => {
    const d = 'M-38 -50 C-38 -98 40 -102 40 -52 C40 -18 4 -16 2 16 V26';
    const dep = o.depth === undefined ? 9 : o.depth, side = o.side || PAL.ochreDk, face = o.fill && !/^url/.test(o.fill) ? o.fill : PAL.honey;
    const sp = o.spin === undefined ? 1 : Math.cos(o.spin), sx = Math.sign(sp || 1) * Math.max(.12, Math.abs(sp));
    const wob = o.t !== undefined ? Math.sin(o.t * 2.6) * 5 : 0;
    let g = '';
    const steps = Math.max(1, Math.round(dep)), ox = steps * .8, oy = steps;
    // the extrusion as one thick offset stroke (cheap), then the face, a lit edge and a highlight
    for (let k = steps; k >= 1; k -= Math.max(1, Math.floor(steps / 3))) g += `<path d="${d}" transform="translate(${f1(k * .8)} ${f1(k)})" stroke="${side}" stroke-width="34" fill="none"/>` + c1(2 + k * .8, 74 + k, 18, side);
    g += `<path d="${d}" transform="translate(${f1(ox)} ${f1(oy)})" stroke="${dk(side, .15)}" stroke-width="34" fill="none"/>` + c1(2 + ox, 74 + oy, 18, dk(side, .15));
    g += `<path d="${d}" stroke="${face}" stroke-width="34" fill="none"/>` + c1(2, 74, 18, face);
    g += `<path d="M-42 -58 C-38 -88 -6 -96 18 -88" stroke="${lit(face, .5)}" stroke-width="7" fill="none"/>` + c1(-5, 68, 5, lit(face, .5));
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2((o.rot || 0) + wob)}) scale(${f2(s * sx)} ${f2(s)})">${g}</g>`;
  };
  // THE triangle of three arrows: chalk keeps the style-1 chalk drawing; ink becomes flat ochre arrows with a shade band
  const ARROWS1 = PROP.arrowsTriangle;
  PROP.arrowsTriangle = (cx, cy, r, p, o = {}) => {
    if ((o.style || 'ink') === 'chalk') return ARROWS1(cx, cy, r, p, o);
    const t = o.t || 0;
    let pts = o.points || [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    if (o.dir === -1) pts = [pts[0], pts[2], pts[1]];
    const C = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
    const gap = o.gap === undefined ? r * .36 : o.gap, bow = o.bow === undefined ? r * .26 : o.bow, w = o.w || 1;
    const cols = o.cols || [o.col || PAL.ochre, o.col || PAL.ochre, o.col || PAL.ochre];
    let g = '', glints = '';
    for (let i = 0; i < 3; i++) {
      const A = pts[i], Bp = pts[(i + 1) % 3], dx = Bp[0] - A[0], dy = Bp[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const P0 = [A[0] + ux * gap, A[1] + uy * gap], P2 = [Bp[0] - ux * gap, Bp[1] - uy * gap], M = [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2];
      let nx = M[0] - C[0], ny = M[1] - C[1]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const P1 = [M[0] + nx * bow, M[1] + ny * bow];
      const u = o.together ? clamp(p) : clamp(p * 3 - i); if (u <= 0) continue;
      const e = Ease.sine(u), E = PROP._qb(P0, P1, P2, e), Q = [lerp(P0[0], P1[0], e), lerp(P0[1], P1[1], e)];
      const tg = PROP._qt(P0, P1, P2, Math.max(.001, e)), tl = Math.hypot(tg[0], tg[1]), tx = tg[0] / tl, ty = tg[1] / tl;
      const hk = Math.min(1, u * 5), hl = 46 * w * hk, hw = 27 * w * hk;
      const d = `M${f1(P0[0])} ${f1(P0[1])} Q${f1(Q[0])} ${f1(Q[1])} ${f1(E[0])} ${f1(E[1])}`;
      const tip = [E[0] + tx * hl * .55, E[1] + ty * hl * .55], b1 = [E[0] - tx * hl * .45 - ty * hw, E[1] - ty * hl * .45 + tx * hw], b2 = [E[0] - tx * hl * .45 + ty * hw, E[1] - ty * hl * .45 - tx * hw];
      const head = `M${f1(tip[0])} ${f1(tip[1])} L${f1(b1[0])} ${f1(b1[1])} L${f1(b2[0])} ${f1(b2[1])}Z`, c = cols[i];
      g += `<path d="${d}" stroke="${SHC}" stroke-width="${f1(18 * w)}" fill="none" opacity=".16" transform="translate(5 7)"/>`;
      g += `<path d="${d}" stroke="${dk(c, .22)}" stroke-width="${f1(18 * w)}" fill="none" transform="translate(2 3)"/><path d="${d}" stroke="${c}" stroke-width="${f1(17 * w)}" fill="none"/>`;
      if (hk > 0) g += `<path d="${head}" fill="${dk(c, .22)}" transform="translate(2 3)"/><path d="${head}" fill="${c}"/>`;
      g += `<path d="${d}" stroke="${lit(c, .4)}" stroke-width="${f1(4 * w)}" fill="none" opacity=".8" transform="translate(-2 -3)"/>`;
      if (u >= 1 && o.flow !== false && o.t !== undefined) {
        const full = `M${f1(P0[0])} ${f1(P0[1])} Q${f1(P1[0])} ${f1(P1[1])} ${f1(P2[0])} ${f1(P2[1])}`;
        glints += `<path d="${full}" pathLength="100" stroke="#fff6dc" stroke-width="${f1(6 * w)}" fill="none" stroke-dasharray="9 91" stroke-dashoffset="${f1(100 - ((t * 42 + i * 33) % 100))}" opacity=".85"/>`;
      }
    }
    g += glints;
    const q = o.q === undefined ? clamp((p - .82) / .18) : clamp(o.q);
    if (q > 0) pts.forEach((pt, i) => {
      const k = popScale(q), bob = Math.sin(t * 2.4 + i * 2.1) * 6, spin = t * 3 + i * 2.1;
      let qx = pt[0], qy = pt[1] + (o.qy || 0) + bob;
      if (o.qy === undefined) { let vx = (pt[0] - C[0]) / r, vy = (pt[1] - C[1]) / r - .9; const vl = Math.hypot(vx, vy) || 1; qx += vx / vl * r * .5; qy += vy / vl * r * .5; }
      g += PROP.questionMark(qx, qy, (o.qs || r * .34 / 200) * k, { spin, depth: 7 });
    });
    return g;
  };

  // ═════════════════════ GLOBAL PROP HELPERS (sets.js, chars.js, chars2.js) ═════════════════════
  // "BELONGS TO GOD" card on a string (150 × 54, centred)
  godTag = (x, y, s = 1, rot = 0, o = {}) => {
    const w = 150, h = 54;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})" opacity="${f2(o.op === undefined ? 1 : o.op)}">`;
    if (o.string !== false) g += ln(`M${-w / 2 + 8} 0 Q${-w / 2 - 10} -20 ${-w / 2 - 22} -30`, PAL.woodDk, 2.6);
    const cd = `M${-w / 2} ${-h / 2 + 10} L${-w / 2 + 14} ${-h / 2} H${w / 2 - 4} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 4} V${h / 2 - 4} Q${w / 2} ${h / 2} ${w / 2 - 4} ${h / 2} H${-w / 2 + 14} L${-w / 2} ${h / 2 - 10} Z`;
    g += drop(cd, 3, 4, .14) + fill(cd, '#fbf1d6') + below(cd, h / 2 - 8, '#ecdcb4') + fill(`M${-w / 2} ${-h / 2 + 10} L${-w / 2 + 14} ${-h / 2} V${h / 2} L${-w / 2} ${h / 2 - 10}Z`, '#f1e2bf');
    g += c1(-w / 2 + 12, 0, 5, PAL.ochre) + c1(-w / 2 + 12, 0, 2.6, '#6b4a2e');
    g += `<text x="8" y="-3" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#6b3f12">BELONGS</text><text x="8" y="17" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#6b3f12">TO GOD</text>`;
    g += GEO.leaf(w / 2 - 15, -h / 2 + 11, .17, 50, PAL.sage);
    return g + `</g>`;
  };
  // the little coin pouch (col = the ruffle colour, as in style 1: tan, blue, pink)
  pouch = (x, y, s = 1, col = '#c7a46a', rot = 0) => {
    const c = col === '#9fb6d8' ? PAL.tealLit : col === '#e0a0a0' ? PAL.rose : col === '#c7a46a' ? PAL.woodLit : col, B = '#d8bf8c';
    const bd = 'M-20 -14 Q-28 10 -18 22 Q0 30 18 22 Q28 10 20 -14 Q0 -8 -20 -14Z', rf = 'M-20 -14 Q-12 -24 -6 -22 Q0 -16 6 -22 Q12 -24 20 -14 Q0 -8 -20 -14Z';
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${s})">${fill(bd, B)}${right(bd, 6, dk(B, .2))}${left(bd, -12, lit(B, .16))}${fill(rf, c)}${right(rf, 4, dk(c, .16))}${ln('M-17 -12 Q0 -5 17 -12', PAL.coralDk, 3)}<path d="M0 2 C6 4 7 12 0 16Z" fill="${PAL.mossDk}"/><path d="M0 2 C-6 4 -7 12 0 16Z" fill="${PAL.sage}"/></g>`;
  };
  // Ep1 shot-file helpers (global function declarations in ep001/shots_a.js and shots_b.js). Those files load after this
  // one, so the replacements are installed from V2_LATE, and only when the episode defines them. (antHill in shots_a.js
  // is drawn only by the style-1 SETS.pano, which v2/sets_ep1.js replaces with its own ant hill, so it needs nothing here.)
  // hayBale(x, y, s): a straw bale, bottom centre at (x, y), 220 x 124 (as style 1): lit left face, shaded right face,
  // tone-on-tone straw stripes, two twine bands and a ragged straw top.
  const HAY = { l: '#efd48c', b: '#e0bb68', d: '#bd9547' };
  const hayBaleV = (x, y, s = 1) => {
    const bd = 'M-110 0 L-100 -110 L100 -110 L110 0Z', hw = yy => 110 + yy / 11;
    let g = SHD(0, 2, 124, 12, .8) + fill(bd, HAY.b) + left(bd, -62, HAY.l) + right(bd, 54, HAY.d) + pat(bd, 'hstripes', 'd', .12);
    g += fill('M-100 -110 L100 -110 L101.5 -100 L-101.5 -100Z', lit(HAY.l, .2));
    for (const yy of [-40, -76]) {
      const a = hw(yy - 3.5), b = hw(yy + 3.5);
      g += fill(`M${f1(-a)} ${yy - 3.5} H${f1(a)} L${f1(b)} ${yy + 3.5} H${f1(-b)}Z`, PAL.wood) + fill(`M54 ${yy - 3.5} H${f1(a)} L${f1(b)} ${yy + 3.5} H54Z`, PAL.woodDk);
    }
    for (const [fx, fy, a] of [[-70, -58, -8], [-22, -92, 6], [30, -60, -4], [66, -22, 8], [-48, -18, 5], [8, -28, -6]]) g += ln(`M${fx} ${fy} l${f1(14 * Math.cos(a * Math.PI / 180))} ${f1(14 * Math.sin(a * Math.PI / 180))}`, HAY.d, 2.4, 'stroke-linecap="round" opacity=".7"');
    for (let i = 0; i < 12; i++) g += ln(`M${-96 + i * 16} -108 l${(i % 2) * 6 - 3} -14`, i % 3 === 1 ? HAY.d : i % 3 === 2 ? HAY.l : HAY.b, 4, 'stroke-linecap="round"');
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // basket(x, y, full): the woven basket by Grandpa, bottom centre at (x, y), 92 x 40 plus the handle; full: three pouches
  const basketV = (x, y, full = 1) => {
    const bd = 'M-46 0 L-38 -40 H38 L46 0Z', W = PAL.woodLit;
    let g = SHD(0, 2, 54, 7, .7) + fill(bd, W) + right(bd, 16, PAL.wood) + pat(bd, 'weave', 'd', .16);
    g += fill('M-38 -40 H38 L39.2 -34 H-39.2Z', lit(W, .22)) + ln('M-42 -14 H42 M-40 -28 H40', PAL.woodDk, 3, 'opacity=".55"');
    if (full) g += pouch(-18, -46, .8) + pouch(4, -50, .75, '#9fb6d8') + pouch(24, -44, .7, '#e0a0a0');
    g += ln('M-34 -40 Q0 -90 34 -40', PAL.woodDk, 6, 'stroke-linecap="round"') + ln('M-30 -46 Q-18 -63 -4 -65', lit(PAL.wood, .3), 1.8, 'stroke-linecap="round"');
    return `<g transform="translate(${x} ${y})">${g}</g>`;
  };
  V2_LATE.push(() => {
    // replaced only if they are Ep1's helpers (same name, same shape), never another episode's function of that name
    if (typeof hayBale === 'function' && /M-110 0 L-100 -110/.test(String(hayBale))) window.hayBale = hayBaleV;
    if (typeof basket === 'function' && /M-46 0 L-38 -40/.test(String(basket))) window.basket = basketV;
  });
  // a plank signboard; o: rot, rx, bg, inner, trim, font, weight, size, col, ls (same text fitting as style 1)
  sign = (x, y, w, h, text, o = {}) => {
    const bg = o.bg ? mx(o.bg, PAL.paper, .35) : PAL.paper, rx = o.rx || 8, bd = rr(-w / 2, -h / 2, w, h, Math.min(rx, h / 2));
    let g = drop(bd, 3, 5, .14) + fill(bd, bg) + below(bd, h / 2 - Math.max(5, h * .12), dk(bg, .12)) + above(bd, -h / 2 + Math.max(3, h * .07), lit(bg, .3));
    if (o.inner !== false) g += `<rect x="${-w / 2 + 7}" y="${-h / 2 + 7}" width="${w - 14}" height="${h - 14}" rx="${Math.max(2, rx - 4)}" fill="none" stroke="${o.trim ? mx(o.trim, PAL.ochreDk, .4) : PAL.ochre}" stroke-width="2"/>`;
    const fam = o.font || 'Fraunces', wt = o.weight || 800, ls = o.ls || 1;
    g += `<text x="0" y="${f1(h * .14)}" text-anchor="middle" font-family="${fam}" font-weight="${wt}" font-size="${f1(fitSize(text, w - 34, o.size || h * .42, fam, wt, ls))}" fill="${o.col || PAL.barkDk}" letter-spacing="${ls}">${esc(text)}</text>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${o.rot || 0})">${g}</g>`;
  };
  brassBell = (x, y, ring = 0, s = 1) => {
    const a = Math.sin(ring * 30) * 18 * Math.exp(-ring * 2.5) * (ring > 0 ? 1 : 0);
    const bl = 'M-30 0 C-30 -40 -22 -62 0 -64 C22 -62 30 -40 30 0Z';
    return `<g transform="translate(${x} ${y}) scale(${s})">${fill(rr(-34, -8, 68, 10, 4), PAL.woodDk)}${fill(rect(-34, -8, 68, 3), PAL.wood)}<g transform="translate(0 -12) rotate(${f2(a)} 0 -60)">${fill(bl, GOLD.b)}${right(bl, 8, GOLD.d)}${ln('M-16 -10 C-16 -36 -10 -52 0 -54', GOLD.l, 5, 'opacity=".85"')}${fill(rect(-31, -6, 62, 6), GOLD.d)}${c1(0, -70, 6, GOLD.d)}${c1(-1.5, -71.5, 2.5, GOLD.b)}</g></g>`;
  };
  chalkboard = (x, y, w, h, inner = '', flip = 0) => {
    const k = Math.cos(flip * Math.PI), F = PAL.wood;
    const legs = fill(poly([[-w / 2 + 23, h / 2], [-w / 2 + 37, h / 2], [-w / 2 + 17, h / 2 + 170], [-w / 2 + 3, h / 2 + 170]]), PAL.woodDk) + fill(poly([[w / 2 - 37, h / 2], [w / 2 - 23, h / 2], [w / 2 - 3, h / 2 + 170], [w / 2 - 17, h / 2 + 170]]), dk(PAL.woodDk, .12));
    const fr = rr(-w / 2, -h / 2, w, h, 10);
    return `<g transform="translate(${x} ${y})">${legs}<g transform="scale(1 ${f2(Math.max(.03, Math.abs(k)))})">${fill(fr, F)}${above(fr, -h / 2 + 9, PAL.woodLit)}${below(fr, h / 2 - 9, PAL.woodDk)}${right(fr, w / 2 - 9, dk(F, .14))}<rect x="${-w / 2 + 18}" y="${-h / 2 + 18}" width="${w - 36}" height="${h - 36}" rx="4" fill="#2f4a3a"/><rect x="${-w / 2 + 18}" y="${-h / 2 + 18}" width="${w - 36}" height="${h - 36}" rx="4" fill="url(#chalkDust)" opacity=".5"/>${fill(rect(-w / 2 + 18, -h / 2 + 18, w - 36, 6), '#26402f')}${inner}</g></g>`;
  };
  honestScale = (x, y, tilt = 0, s = 1) => {
    const ba = 'M-40 0 H40 L30 -16 H-30Z';
    let g = fill(ba, GOLD.b) + fill('M10 0 H40 L30 -16 H8Z', GOLD.d) + fill(rect(-6, -170, 12, 156), GOLD.b) + fill(rect(1, -170, 5, 156), GOLD.d) + c1(0, -176, 12, GOLD.b) + lune(0, -176, 12, 12, 315, 105, GOLD.d) + lune(0, -176, 11, 11, 165, 275, GOLD.l);
    g += `<g transform="translate(0 -170) rotate(${f2(tilt)})">${fill(rr(-120, -5, 240, 10, 4), GOLD.b)}${fill(rect(-118, -5, 236, 3.5), GOLD.l)}${[-110, 110].map(px => { const pan = 'M-46 70 H46 Q40 92 0 92 Q-40 92 -46 70Z'; return `<g transform="translate(${px} 0) rotate(${f2(-tilt)})">${ln('M0 0 L-36 70 M0 0 L36 70', PAL.ochreDk, 2.4)}${fill(pan, PAL.honey)}${right(pan, 14, GOLD.d)}${fill(rect(-46, 70, 92, 4), GOLD.l)}</g>`; }).join('')}</g>`;
    g += fill(rr(-40, -50, 80, 26, 6), '#fbf1d6') + fill(rect(-40, -30, 80, 6), '#ecdcb4') + `<text x="0" y="-31" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="15" fill="#5a3415" letter-spacing="1">HONEST</text>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // the mustard plant: a sage stem, two-tone leaves and clusters of small honey four-petal flowers
  mustard = (x, y, t, s = 1) => {
    const sway = Math.sin(t * 1.25) * 5 + Math.sin(t * 2.9) * 1.5, S0 = PAL.moss;
    let g = `<g transform="translate(${x} ${y}) scale(${s}) rotate(${f2(sway)})">`;
    g += ln('M0 0 C-3 -40 4 -70 0 -110', S0, 5) + ln('M0 -48 C14 -58 22 -72 26 -86 M0 -66 C-12 -74 -20 -86 -22 -98', S0, 3.5);
    g += `<path d="M0 -30 C-18 -30 -26 -40 -24 -46 C-14 -46 -4 -40 0 -30Z" fill="${PAL.sage}"/><path d="M0 -30 C-10 -34 -18 -40 -24 -46 C-14 -46 -4 -40 0 -30Z" fill="${PAL.sageDk}"/>`;
    g += `<path d="M0 -40 C16 -42 26 -52 24 -58 C12 -58 4 -52 0 -40Z" fill="${PAL.sageDk}"/><path d="M0 -40 C10 -46 18 -52 24 -58 C12 -58 4 -52 0 -40Z" fill="${PAL.sage}"/>`;
    const cl = (cx, cy) => { let c = ''; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 5 + (i % 2) * 3, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * .8; c += `<path transform="translate(${f1(px)} ${f1(py)})" d="M0 -3.8 L1.5 0 L0 3.8 L-1.5 0Z M-3.8 0 L0 1.5 L3.8 0 L0 -1.5Z" fill="${i % 2 ? PAL.honeyLit : PAL.honey}"/>`; } return c + c1(cx, cy, 1.8, PAL.ochreDk); };
    g += cl(0, -112) + cl(26, -88) + cl(-22, -100);
    return g + `</g>`;
  };
  // honey jar: bottom-centre origin, ~50 × 64 at s=1; o: fill, drip, label, rot, glow
  honeyJar = (x, y, s = 1, o = {}) => {
    const fl = o.fill === undefined ? .85 : clamp(o.fill), id = uid('hj');
    let g = `<g transform="translate(${f1(x)} ${f1(y)})${o.rot ? ` rotate(${f2(o.rot)})` : ''} scale(${f2(s)})">`;
    if (o.glow) g += c1(0, -30, 70 * o.glow, 'url(#stGlow)');
    const body = 'M-19 0 Q-25 0 -25 -7 L-26 -38 Q-26 -46 -18 -47 L-15 -48 L-15 -52 L15 -52 L15 -48 L18 -47 Q26 -46 26 -38 L25 -7 Q25 0 19 0 Z';
    const top = lerp(-1, -50, fl), H = PAL.honey;
    g += `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="#f3ecdc"/><g clip-path="url(#${id})">${fill(rect(-30, top, 60, 60), H)}${fill(rect(10, top, 20, 60), PAL.ochre)}${fill(rect(-30, top, 9, 60), PAL.honeyLit)}${e1(0, top, 27, 3.5, PAL.honeyLit)}${fill(rect(12, -52, 20, 60), SHC, 'opacity=".08"')}</g>`;
    g += ln('M-19 -9 Q-21 -26 -19 -40', '#fffaf0', 3.6, 'opacity=".85"') + ln('M19 -12 Q20 -20 19 -28', '#fffaf0', 2.2, 'opacity=".5"');
    const lab = o.label === undefined ? 'HONEY' : o.label;
    if (lab) g += fill(rr(-16, -32, 32, 18, 3.5), '#fbf1d6') + fill(rect(-16, -18, 32, 4), '#ecdcb4') + `<text x="0" y="-19.6" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize(String(lab), 29, 8.6, 'Fraunces', 900, 0))}" fill="#7a4a1a">${esc(lab)}</text>`;
    const lid = 'M-21 -50 Q-23 -63 0 -64 Q23 -63 21 -50 L25 -43 Q21 -40 18 -44 Q14 -39 9 -43 Q4 -39 0 -43 Q-4 -39 -9 -43 Q-14 -39 -18 -44 Q-21 -40 -25 -43Z', lc = uid('hl');
    g += `<clipPath id="${lc}"><path d="${lid}"/></clipPath><path d="${lid}" fill="${PAL.coral}"/><g clip-path="url(#${lc})">${ln('M-20 -66V-36M-12 -66V-36M-4 -66V-36M4 -66V-36M12 -66V-36M20 -66V-36', CREAM, 4, 'opacity=".5"')}${ln('M-30 -60H30M-30 -53H30M-30 -46H30', CREAM, 3.5, 'opacity=".5"')}${fill(rect(6, -66, 24, 30), SHC, 'opacity=".14"')}</g>`;
    g += ln('M-21 -49 Q0 -46 21 -49', TWINE, 2.6) + ln('M12 -48 q-7 -6 -2 -8 q4 2 2 8 q7 -4 9 0 q-3 4 -9 0 l-2 7 M12 -48 l3 7', dk(TWINE, .2), 2);
    if (o.drip !== false) g += `<path d="M-9 -46 Q-7 -40 -8 -34 Q-8 -29 -5 -29 Q-2 -29 -3 -34 Q-4 -40 -2 -45Z" fill="${H}"/>` + c1(-6, -32, 1.2, PAL.honeyLit);
    return g + `</g>`;
  };
  // back scratcher: grip-end origin, the stick points up (-y) at rot 0; claw-hand at about (0,-150)·s
  backScratcher = (x, y, s = 1, rot = 0) => {
    const St = PAL.sage;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})">`;
    const stk = 'M-4.6 2 Q-5.4 -70 -4 -134 L4 -134 Q5.4 -70 4.6 2 Q0 5 -4.6 2Z';
    g += fill(stk, St) + right(stk, .5, PAL.sageDk) + ln('M-2.4 -30 Q-3 -80 -2 -126', PAL.sageLit, 1.5, 'opacity=".9"');
    g += [-56, -96].map(yy => fill(rect(-5.4, yy - 1.5, 10.8, 3), PAL.mossDk)).join('');
    g += fill(rr(-6.5, -24, 13, 22, 4), PAL.teal) + fill(rect(1, -24, 5.5, 22), PAL.tealDk) + ln('M-6 -18 l12 -4 M-6 -11 l12 -4', PAL.tealLit, 2);
    g += `<g transform="translate(0 -136)">`;
    const palm = 'M-6 6 C-11 -2 -10 -12 -4 -16 C2 -19 10 -17 12 -10 C13 -3 9 4 4 7 Z';
    g += fill(palm, PAL.woodLit) + right(palm, 4, PAL.wood);
    for (const [fx, fy, k] of [[-5, -14, -3], [-1, -17, 0], [4, -17, 3], [9, -13, 6]]) g += ln(`M${fx} ${fy} c${f1(1 + k * .1)} -7 ${f1(8 + k * .2)} -9 ${f1(11 - k * .3)} -2`, k > 2 ? PAL.wood : PAL.woodLit, 3.8);
    g += ln('M-9 -2 q-6 -3 -6 -9', PAL.woodLit, 3.6) + ln('M-2 -6 q4 2 8 -1 M-3 0 q4 2 7 0', PAL.woodDk, 1.3);
    return g + `</g></g>`;
  };
  // Benny's little flour sack (also drawn by a shot): cream cloth, ACORN FLOUR print
  bennyFlourSack = (x, y) => {
    const sd = 'M-48 0 Q-56 -30 -44 -52 Q-30 -64 0 -62 Q30 -64 44 -52 Q56 -30 48 0 Q0 6 -48 0Z';
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">${SHD(0, 1, 52, 7, .7)}${fill(sd, CLOTH.b)}${left(sd, -28, CLOTH.l)}${right(sd, 26, CLOTH.d)}`;
    s += `<path d="M-30 -60 Q-38 -72 -24 -76 Q-18 -66 -12 -62Z" fill="${CLOTH.d}"/>` + ln('M-40 -20 l8 2 M30 -30 l8 -2 M-10 -8 l6 3', CLOTH.d, 1.6);
    s += txt1(0, -20, 'ACORN', 13, { fill: PAL.verm }) + txt1(0, -7, 'FLOUR', 11, { fill: PAL.slate });
    return s + `</g>`;
  };
}
