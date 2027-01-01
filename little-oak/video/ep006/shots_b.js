// EP006 shot list, part B: COLD OPEN (c00-c07), TITLE STING (t00-t01), ACT ONE: Two Roads, Five Coins (a00-a27).
// A flash-forward: Benny, in front of the Trading Post with his morning's shopping at his feet, shakes his coin pouch
// upside down: nothing, then one tiny moth. "I just spent all five coins." The confidence drains (90% ... 70%), the
// picture rewinds (the moth flies back in, the coins hop back out of the shops into the pouch, Benny walks backwards
// home): THIS MORNING. Felix's cart rolls into the square, the velvet cloth whips off the GET RICH QUICK KIT, soft
// fireworks, the 5 COINS tag; the pitch; "Is the price on the tag the REAL price?" The title swoop (Sammy carries a
// little price tag and hangs it on the K; on the episode card he flips it: PRICELESS). Act One at Felix's cart: the
// jeweller's display (the smiley-pebble "seed", the Lucky Visor, the one-page guidebook), IDEA #9 (Benny's Berry-ade,
// the Squeeze-o-Matic, the sums), the golden dream, two roads, the trade-off, Grandpa's coins entrusted, Grandpa
// arriving unseen ("every trade-off has a hidden price tag"), the ghost tag's first glimpse, "bring a sheet".
//
// FRAMING NOTE for b14 (the cold open's match, in another part): the cold open is the square plates (sq_back .35,
// sq_mid 1, sq_front 1.25) with no cart; Benny at (420, 1010) s .95 facing right, in front of the Trading Post, the
// berry basket (300, 1012) s .8, the honey jar (548, 1012) s .8 and the cup stack (600, 1012) s .8 at his feet; the
// camera [440, 838, 2.35] drifting to [440, 830, 2.5]; pose 'pouch' shaken twice, the moth (Ep5's PROP.moth) out at
// the e6_moth cue. bennyPouchShot(t, t0, c) below draws it (t0 = the first e6_pouch cue).
// Art style 2 only (shots_a.js shows the fallback card in style 1).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e6) return;

  const E6 = SETS.e6, E5 = SETS.e5 || {}, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mixC = STYLE.mix, lune = STYLE.lune;
  const SH = '#3a2117', DEEP = PAL.barkDk, BROWN = '#5a3420';
  const split = GEO.split;

  // ───────── small helpers ─────────
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  // a word time, trying a few spellings (Whisper mishears: 'five'/'5'); an exact match, or a prefix when the spelling
  // ends in '*'; falls back to a fraction of the line
  const Wa = (id, words, f, nth = 0) => {
    const b = B(id), ws = TL.words && TL.words[id];
    if (ws) {
      const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who);
      for (const w of words) {
        const pre = w.endsWith('*'), ww = pre ? w.slice(0, -1) : w; let n = 0;
        for (const [tok, a] of (ws[who] || [])) { const k = tok.toLowerCase().replace(/[^a-z0-9']/g, ''); if (pre ? k.startsWith(ww) : k === ww) { if (n === nth) return clip.start + a; n++; } }
      }
    }
    return b.start + (b.end - b.start) * f;
  };
  const scr = (c, wx, wy, d = 1) => [(wx - (c[0] * d + 960 * (1 - d))) * c[2] + 960, (wy - (c[1] * d + 540 * (1 - d))) * c[2] + 540];
  // a squash-and-stretch hop around t0 (anticipation .1 s, then a .42 s hop and landing)
  function hopK(t, t0, h = 22) {
    const a = t - t0;
    if (a < -.1 || a > .42) return { sx: 1, sy: 1, dy: 0 };
    if (a < 0) { const k = Ease.sine((a + .1) / .1); return { sx: 1 + .1 * k, sy: 1 - .14 * k, dy: 0 }; }
    const u = a / .42, up = Math.sin(Math.PI * Math.min(1, u / .75)), land = u > .75 ? Math.sin(Math.PI * (u - .75) / .25) : 0;
    return { sx: 1 - .06 * up + .08 * land, sy: 1 + .12 * up - .1 * land, dy: -h * up };
  }
  const hop = (t, t0, d = .4, h = 1) => { const a = t - t0; return a > 0 && a < d ? Math.sin(a / d * Math.PI) * h : 0; };
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const Gt = (x, y, s, rot, inner, ex = '') => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const OP = (o, inner) => o >= .999 ? inner : (o <= .001 ? '' : `<g opacity="${f2(o)}">${inner}</g>`);
  const coin = (x, y, r, o) => STYLE.coin(x, y, r, o || {});
  const tx = (x, y, s, o) => txt(x, y, s, Object.assign({ stroke: false, fill: BROWN }, o));
  const star4 = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;

  // a printed paper pill: flat shadow, teal frame band, cream face, ochre rule; text fitted to o.max
  function pill(x, y, text, size, o = {}) {
    const fam = o.font || 'Fraunces', wt = o.weight || 900;
    const sz = o.max ? fitSize(text, o.max, size, fam, wt, 0, o.italic) : size;
    const w = textW(text, sz, fam, wt, 0, o.italic) + (o.pad || 60), h = sz * 1.5, r = h / 2, T = Math.max(4.5, Math.min(8, h * .085)), F = o.frame || PAL.tealDk;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(o.k === undefined ? 1 : popScale(o.k))})">`;
    if (o.shadow !== false) g += fl(rr(-w / 2 + 6, -h / 2 + 8, w, h, r), SH, 'opacity=".22"');
    g += fl(rr(-w / 2, -h / 2, w, h, r), dk(F, .24)) + fl(rr(-w / 2, -h / 2, w, h - T * .9, r), F) + fl(rr(-w / 2 + r * .5, -h / 2, w - r, 2.5, 1), lit(F, .2));
    g += fl(rr(-w / 2 + T, -h / 2 + T, w - 2 * T, h - 2 * T, r - T), o.face || PAL.milk) + `<path d="${rr(-w / 2 + T - 1, -h / 2 + T - 1, w - 2 * T + 2, h - 2 * T + 2, r - T + 1)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return g + tx(0, sz * .34, text, { size: sz, font: fam, weight: wt, fill: o.fill || BROWN, italic: o.italic }) + `</g>`;
  }
  // the sing-along line: milk lettering on a deep-brown band with an inset ochre rule
  function lyric(x, y, l, size) {
    const w = textW(l, size, 'Nunito', 900) + 72, h = size * 1.42, y0 = y - size * .34 - h / 2;
    return fl(rr(x - w / 2, y0, w, h, h / 2), DEEP, 'opacity=".84"') + `<path d="${rr(x - w / 2 + 6, y0 + 6, w - 12, h - 12, h / 2 - 6)}" fill="none" stroke="${PAL.ochre}" stroke-width="2" opacity=".75"/>` + tx(x, y, l, { size, font: 'Nunito', weight: 900, fill: PAL.milk });
  }
  // a cream card with a deep-brown frame (screen space), centred at x,y
  function card(x, y, w, h, inner, k = 1, o = {}) {
    if (k <= 0) return '';
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(popScale(Math.min(1, k)))})">`;
    g += fl(rr(-w / 2 + 8, -h / 2 + 10, w, h, 22), SH, 'opacity=".2"') + fl(rr(-w / 2, -h / 2, w, h, 22), o.frame || BROWN) + fl(rr(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 15), o.face || PAL.milk) + `<path d="${rr(-w / 2 + 17, -h / 2 + 17, w - 34, h - 34, 10)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return g + inner + `</g>`;
  }
  // a row of n coins (screen space), popping in one after another from k 0..1
  function coinRow(x, y, n, k, r = 24, gap = 2.15) {
    let s = '';
    for (let i = 0; i < n; i++) { const q = popScale(clamp(k * n - i)); if (q > 0) s += Gt(x + (i - (n - 1) / 2) * r * gap, y, q, 0, coin(0, 0, r, { glow: .25 })); }
    return s;
  }
  // soft rewind streaks and the rewind mark (screen space), k 0..1
  function rewindFX(t, k) {
    if (k <= 0) return '';
    let s = '';
    for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i / 5) % 1, y = 1080 - ph * 1180; s += `<rect x="0" y="${f1(y)}" width="1920" height="${f1(10 + (i % 3) * 8)}" fill="#fff4dc" opacity="${f2(k * .12)}"/>`; }
    s += `<g opacity="${f2(k)}" transform="translate(150 120)">${fl(rr(-74, -44, 148, 88, 44), DEEP, 'opacity=".72"')}${fl('M-6 -24L-42 0L-6 24Z', PAL.milk)}${fl('M34 -24L-2 0L34 24Z', PAL.milk)}</g>`;
    return s;
  }

  // ───────── the kit, its big paper tag, the display pedestal, the pitch placard ─────────
  // The kit sits on the left end of Felix's cart counter. Drawn through PROP.richKit's mini switch (scale compensated) so
  // its small built-in tag is left out: this part hangs its own 5 COINS tag from the box's top-left corner, where
  // Felix's tail can reach it (c05b), in the same paper-tag design as the title card's PROP.priceTag6.
  const CART = [1560, 1010, .88], KIT = [1490, 792, .82], GROUND = 1010;
  const KIT_TL = [KIT[0] - 100 * KIT[2], KIT[1] - 104 * KIT[2]];          // the string's knot on the box corner
  // the paper tag, mirrored layout (hole on the right end; the text reads normally). Origin: the tag centre; 280 x 130
  function tag5(s, o = {}) {
    const d = 'M140 0L104 -58Q98 -65 88 -65H-128Q-140 -65 -140 -53V53Q-140 65 -128 65H88Q98 65 104 58Z';
    const id = uid('bTg');
    let g = fl(d, PAL.milk) + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="M40 -80H160V80H70Z" fill="${PAL.paper2}" clip-path="url(#${id})"/>` + fl('M140 0L104 -58Q98 -65 88 -65H70L114 0Z', '#fffdf6', 'opacity=".8"');
    g += `<path d="M92 -52H-126V52H92Z" fill="none" stroke="${PAL.coral}" stroke-width="3" stroke-dasharray="10 7" opacity=".7"/>`;
    g += circ(110, 0, 10, PAL.paper3) + circ(110, 0, 6, PAL.woodDk);
    g += tx(-16, 18, o.text || '5 COINS', { size: 54, font: 'Fraunces', weight: 900, fill: PAL.vermDk, max: 200 });
    if (o.shine) g += `<path d="M${f1(-160 + o.shine * 320)} -70l40 0l-60 140l-40 0Z" fill="#ffffff" opacity=".55" clip-path="url(#${id})"/>`;
    return `<g transform="scale(${f2(s)})">${g}</g>`;
  }
  // the tag hanging from the kit: swing (deg), polish 0..1 (a glint runs over it), faint ghost behind (0..1)
  const TAG_S = .36, TAG_L = 96;
  function tagHole(t, swing, ang = -10) { const th = (ang + swing) * Math.PI / 180; return [KIT_TL[0] + Math.sin(th) * TAG_L, KIT_TL[1] + Math.cos(th) * TAG_L]; }
  function kitTag(t, o = {}) {
    const sw = (o.swing || 0) + Math.sin(t * 1.7) * 2.5;
    const [hx, hy] = tagHole(t, sw, o.ang), rot = 12 + sw * .8, a = rot * Math.PI / 180;
    const cx = hx - Math.cos(a) * 110 * TAG_S, cy = hy - Math.sin(a) * 110 * TAG_S;
    let s = '';
    if (o.ghost > 0) s += PROP.ghostPriceTag({ x: cx - 26, y: cy - 30, s: TAG_S * 1.08, t, p: 1, faint: 1 - o.ghost * .55, rot: rot - 8, string: false, glow: .7, oo: 0 });
    s += `<path d="M${f1(KIT_TL[0])} ${f1(KIT_TL[1])}Q${f1((KIT_TL[0] + hx) / 2 - 6)} ${f1((KIT_TL[1] + hy) / 2 + 6)} ${f1(hx)} ${f1(hy)}" stroke="${PAL.coral}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += Gt(cx, cy, 1, rot, tag5(TAG_S, { shine: o.shine }));
    return s;
  }
  // the velvet cloth over the kit (k 0 on, 1 whipped off, up and to the left toward Felix's paw)
  function kitCloth(k) {
    if (k >= 1) return '';
    const e = Ease.in(k), dx = -e * 420, dy = -e * 180, rot = -e * 40;
    const g = fl(`M-118 6C-124 -60 -100 -150 0 -156C100 -150 124 -60 118 6C80 ${f1(-6 - e * 10)} -80 ${f1(-6 + e * 20)} -118 6Z`, PAL.plum) + fl('M0 -156C100 -150 124 -60 118 6C90 0 60 -4 40 -2C60 -60 50 -120 0 -156Z', PAL.plumDk) + fl('M-10 -150C-60 -140 -90 -100 -96 -40C-80 -100 -50 -134 -10 -150Z', PAL.plumLit) + `<path d="M-118 6C-80 -6 80 -6 118 6" stroke="${PAL.gold}" stroke-width="5" fill="none"/>`;
    return Gt(KIT[0], KIT[1], KIT[2], 0, Gt(dx, dy, 1, rot, g), `opacity="${f2(1 - Math.max(0, e - .75) * 4)}"`);
  }
  function kit(t, o = {}) {
    let s = PROP.richKit({ x: KIT[0], y: KIT[1], s: KIT[2] / .35, mini: true, open: o.open || 0, t });
    if (o.cloth !== undefined) s += kitCloth(o.cloth);
    if (o.tag !== false && (o.cloth === undefined || o.cloth > .3)) s += kitTag(t, o);
    return s;
  }
  // the jeweller's display: a little gilded pedestal with a plum velvet cushion (Act One, between Felix and Benny)
  const PED = [1030, GROUND];
  function pedestal(t, o = {}) {
    const [x, y] = PED, top = y - 150;
    let s = `<ellipse cx="${x}" cy="${y + 2}" rx="62" ry="9" fill="url(#stShadow)" opacity=".8"/>`;
    s += fl(`M${x - 46} ${y}L${x - 34} ${y - 14}H${x + 34}L${x + 46} ${y}Z`, PAL.woodDk) + fl(`M${x - 12} ${y - 14}V${top + 14}H${x + 12}V${y - 14}Z`, PAL.gold) + fl(`M${x + 3} ${y - 14}V${top + 14}H${x + 12}V${y - 14}Z`, PAL.goldDk);
    s += fl(`M${x - 30} ${y - 60}H${x + 30}V${y - 50}H${x - 30}Z`, PAL.goldLit) + fl(`M${x - 64} ${top + 16}H${x + 64}L${x + 54} ${top + 30}H${x - 54}Z`, PAL.woodDk);
    // the velvet cushion (o.smooth 0..1 a paw smoothing wave runs over it)
    const w = o.smooth ? Math.sin(o.smooth * Math.PI) * 6 : 0;
    const cu = `M${x - 86} ${top + 16}C${x - 90} ${top - 6} ${x - 60} ${top - 14 - w} ${x} ${top - 14}C${x + 60} ${top - 14 + w} ${x + 90} ${top - 6} ${x + 86} ${top + 16}Z`;
    s += fl(cu, PAL.plum) + split(cu, `M${x + 20} ${top - 30}H${x + 100}V${top + 20}H${x + 10}Z`, PAL.plumDk) + fl(`M${x - 70} ${top + 2}C${x - 50} ${top - 10} ${x - 20} ${top - 12} ${x + 10} ${top - 12}C${x - 20} ${top - 6} ${x - 50} ${top - 2} ${x - 70} ${top + 8}Z`, PAL.plumLit, 'opacity=".8"');
    s += [-78, -40, 0, 40, 78].map((dx, i) => `<path d="M${x + dx} ${top + 14}l-6 14l6 6l6 -6Z" fill="${i % 2 ? PAL.gold : PAL.goldLit}"/>`).join('');
    return s;
  }
  const PED_TOP = PED[1] - 164;                                           // items sit here
  // a thought bubble (cream clouds), used for Benny's dream and memories. k 0..1, tail toward (tx,ty) in radii
  function thought(x, y, r, inner, k, tx2 = -.8, ty2 = 1.4) {
    if (k <= 0) return '';
    const ring = (cx, cy, rad) => `M${f1(cx - rad)} ${f1(cy)}a${f1(rad)} ${f1(rad)} 0 1 0 ${f1(2 * rad)} 0a${f1(rad)} ${f1(rad)} 0 1 0 ${f1(-2 * rad)} 0`;
    let d = '';
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; d += ring(Math.cos(a) * r * .72, Math.sin(a) * r * .62, r * (.42 + (i % 2) * .08)); }
    d += `M${f1(-r * .8)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(r * 1.6)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(-r * 1.6)} 0`;
    const Pf = [[tx2 * r * .95, ty2 * r * .8, r * .14], [tx2 * r * 1.25, ty2 * r * 1.12, r * .085]];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">`;
    s += `<g transform="translate(8 10)" fill="${SH}" opacity=".18"><path d="${d}"/>${Pf.map(([px, py, pr]) => `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}"/>`).join('')}</g>`;
    Pf.forEach(([px, py, pr]) => { s += circ(px, py, pr, PAL.milk) + lune(px, py, pr, pr, 330, 150, PAL.paper2); });
    s += fl(d, PAL.milk) + split(d, `M${f1(-2 * r)} ${f1(r * .42)}H${f1(2 * r)}V${f1(2 * r)}H${f1(-2 * r)}Z`, PAL.paper2);
    return s + inner + `</g>`;
  }
  // the square's cuts carry a slightly lower saturation in their grade (the plates and the cart run near M 70; the
  // cart's velvet close-ups a little lower still)
  const cutG = (time, fn, g = .85) => cut(time, t => { const r = fn(t); return typeof r === 'string' ? { svg: r, grade: `saturate(${g})` } : Object.assign({ grade: `saturate(${g})` }, r); });
  const cutV = (time, fn) => cutG(time, fn, .8);
  // square world: back .35, mid 1 (+ live bunting + inner), front 1.25
  // (the square's plates measure near M 70: a light cream veil (.12) over the back wall and the buildings, under the
  // cast and props, is the accepted fix; the cart's velvet close-ups are trimmed a touch more in their grade)
  const SQ_VEIL = `<rect x="-2400" y="-1600" width="7200" height="4400" fill="#fbf1da" opacity=".12"/>`;
  const sqW = (t, c, inner, front = '') => world(c, [[.35, P('sq_back')], [1, P('sq_mid') + SETS.squareLive(t) + SQ_VEIL + inner], [1.25, P('sq_front') + front]]);
  const cartAt = (t, x = CART[0], wr = 0) => cart({ x, y: CART[1], s: CART[2], t, noSwing: true, noPlacard: true, wheelRot: wr }) + (E5.goldBunting ? E5.goldBunting(x - 290 * CART[2], CART[1] - 600 * CART[2], x + 300 * CART[2], CART[1] - 600 * CART[2], t) : '');

  /* ═════════════════════════════ COLD OPEN ═════════════════════════════ */
  // Later that day (a flash-forward): the square in front of the Trading Post. Felix's cart is gone (he packed up).
  const BC = [420, GROUND, .95];
  const POUCH1 = sfxAt('e6_pouch', 0, .3), POUCH2 = sfxAt('e6_pouch', POUCH1 + .1, 1.05), MOTH = sfxAt('e6_moth', 0, 1.75);
  const C01 = S('c01'), C02 = S('c02'), C03 = S('c03');
  const ALL2 = W('c01', 'all', 1), SURE = W('c01', 'sure'), CHOSE = W('c01', 'chose'), RIGHT = W('c01', 'right');
  const P90 = W('c02', '90'), P70 = W('c02', '70'), OKAY = W('c02', 'okay'), BACK = W('c02', 'back');
  // the moth's path out of the pouch mouth (u 0..1): a flutter down, a loop, then up and away to the upper right
  const MOUTH = [BC[0] + 38 * BC[2], BC[1] - 117 * BC[2]];
  function mothAt(u, t) {
    const k = clamp(u), x = MOUTH[0] + 40 * Math.sin(k * 5) * (1 - k) + k * k * 560, y = MOUTH[1] + 50 * Math.sin(k * Math.PI * 1.2) - k * k * 420;
    return [x + Math.sin(t * 17) * 4, y + Math.cos(t * 13) * 5];
  }
  // the morning's shopping at his feet (berries, honey, ten cups)
  const GOODS = { basket: [300, GROUND + 2, .8], honey: [548, GROUND + 2, .8], cups: [600, GROUND + 2, .8] };
  function goods(o = {}) {
    let s = '';
    const at = (k, d = [0, 0, 1, 0]) => [GOODS[k][0] + d[0], GOODS[k][1] + d[1], GOODS[k][2] * d[2], d[3]];
    const b = at('basket', o.basket), h = at('honey', o.honey), c = at('cups', o.cups);
    if (b[2] > .02) s += Gt(b[0], b[1], 1, b[3], PROP.berryBasket6({ s: b[2], full: 1, cloth: true }));
    if (h[2] > .02) s += Gt(h[0], h[1], 1, h[3], PROP.honeyJar6({ s: h[2] }));
    if (c[2] > .02) s += Gt(c[0], c[1], 1, c[3], PROP.cupStack6({ n: 10, s: c[2] }));
    return s;
  }
  // the pouch held upside down in the 'pouch' pose, empty (the pose's own pouch shows coins at the mouth)
  const pouchUD = (shake, coins = false) => { const sh = -Math.abs(Math.sin(shake * Math.PI * 2)) * 16; return Gt(38, -160 + sh, 1, 0, PROP.coinPouch(0, 0, .62, { rot: 180, open: 1, coins })); };
  // Benny in the cold open: everything from the beat and word times
  function bennyCO(t) {
    const q = { x: BC[0], y: BC[1], s: BC[2], f: 1, pose: 'idle', mood: 'happy', look: [0, 0] };
    let hk = { sx: 1, sy: 1, dy: 0 };
    const H = (t0, h = 14) => { const k = hopK(t, t0, h); if (k.dy || k.sx !== 1) hk = k; };
    const hang = (dx = 0) => { q.handN = [60 + dx, -104]; q.holdN = Gt(60 + dx, -96, 1, 180 + Math.sin(t * 3) * 4, PROP.coinPouch(0, 0, .62, { open: 1, coins: false })); };
    if (t < C01 - .25) {
      q.pose = 'pouch'; q.look = [.55, -.5]; q.mood = 'happy';
      const sk = t < POUCH2 - .05 ? lin(t, POUCH1 - .04, POUCH1 + .32) : lin(t, POUCH2 - .04, POUCH2 + .32);
      q.shake = sk > 0 && sk < 1 ? sk : 0; q.holdN = pouchUD(q.shake);
      if (t > MOTH - .1) { const [mx, my] = mothAt(lin(t, MOTH, MOTH + 1.25), t); q.look = look(BC[0], 1, mx, 0); q.look[1] = clamp((my - (BC[1] - 190)) / 160, -1, 1); q.mood = 'surprised'; }
      if (t > MOTH + 1.05) { q.look = [0, 0]; q.mood = 'happy'; q.lids = .45; }
    } else if (t < ALL2 - .1) {
      hang(); q.lids = .4; q.look = [0, 0];                                                     // "I just spent all five coins."
      if (t < C01 + .1) { q.lids = .45; }
    } else if (t < SURE - .35) {
      hang(); q.lids = .55; q.mood = 'skeptic'; q.look = [0, .1];                                // "ALL of them." (flat)
    } else if (t < CHOSE - .1) {
      hang(); q.lids = 0; q.mood = 'happy'; q.look = [.1, -.05];                                // "And I'm pretty sure..."
    } else if (t < C02) {
      hang(); q.mood = 'happy'; q.look = [0, 0]; H(RIGHT - .05, 8);                             // "...I chose right." (brave smile, a nod)
    } else if (t < OKAY - .12) {
      hang(); q.look = [.35, -.3];
      const w1 = prog(t, P90 + .3, P70 - .1), w2 = prog(t, P70 - .05, P70 + .9);
      q.wilt = .18 * w1 + .32 * w2; q.sweat = w2; q.mood = t > P70 - .1 ? 'worried' : 'happy';
      if (t > P70 + .2) q.look = [.1, .05];
    } else if (t < BACK - .15) {
      q.pose = 'shrug'; q.mood = 'surprised'; q.look = [0, 0]; H(OKAY - .1, 10);                // "Okay," hands up
    } else {
      q.pose = 'shrug'; q.mood = 'happy'; q.look = [0, 0];                                      // "let me back up." (a step back)
      const u = prog(t, BACK - .15, BACK + .35, Ease.io); q.x = BC[0] - 30 * u; H(BACK - .1, 12);
    }
    return A('benny', t, Object.assign(q, { y: q.y + hk.dy, sx: hk.sx, sy: hk.sy }));
  }
  // the whole cold-open scene at time t (world), with o.rev: the rewind's own Benny and props
  const coScene = (t, c, inner = '', front = '') => sqW(t, c, inner, front);
  function moth(t, x, y) { return PROP.moth({ x, y, s: 1.1, t }); }

  trans(S('c00'), 'dip', .8, { col: '#1e1418' });
  // CO1 c00-c01: close on Benny: he shakes the pouch upside down, once, twice: nothing. One tiny moth flutters out and
  // away; his eyes follow it. Then to us, deadpan: "I just spent all five coins."
  function bennyPouchShot(t, c) {
    let inner = goods() + bennyCO(t);
    const u = lin(t, MOTH, MOTH + 1.25);
    if (u > 0 && u < 1) { const [mx, my] = mothAt(u, t); inner += moth(t, mx, my); }
    return coScene(t, c, inner);
  }
  const CO2 = ALL2 - .15;
  cutG(S('c00'), t => bennyPouchShot(t, kf(t, [[S('c00'), [440, 838, 2.35]], [CO2, [440, 830, 2.5]]], Ease.sine)));
  // CO2 c01: closer: "ALL of them." (flat) "And I'm pretty sure... I chose right." (a brave little smile and a nod)
  cutG(CO2, t => coScene(t, kf(t, [[CO2, [452, 818, 3.3]], [C02, [452, 812, 3.42]]], Ease.sine), goods() + bennyCO(t)));
  // CO3 c02: "Ninety percent sure." "Seventy." The confidence drains (a pill that shrinks and droops). "Okay, let me
  // back up." Hands up; he steps back, and the picture starts to rewind
  cutG(C02, t => {
    const c = kf(t, [[C02, [520, 826, 2.2]], [OKAY, [512, 822, 2.28]], [C03, [500, 826, 2.2]]], Ease.sine);
    let s = coScene(t, c, goods() + bennyCO(t));
    const k9 = pop(t, P90 - .12, .45), k7 = prog(t, P70 - .1, P70 + .3, Ease.out), gone = prog(t, OKAY - .1, OKAY + .2, Ease.in);
    if (k9 > 0 && gone < 1) {
      const sz = lerp(64, 50, k7), rot = lerp(-3, 7, k7), y = lerp(300, 330, k7) + 12 * Math.sin(Math.min(1, k7) * Math.PI);
      const label = k7 > .5 ? '70% SURE' : '90% SURE';
      const g = pill(1300, y, label, sz, { k: k9, rot, frame: k7 > .5 ? PAL.coralDk : PAL.tealDk, font: 'Nunito', pad: 80 });
      s += OP(1 - gone, g);
      // a small gauge beside it: the needle drops from 90 to 70
      const gx = 1300, gy = y - 118, a = lerp(-90 + 162, -90 + 126, k7) * Math.PI / 180, ag = popScale(Math.min(1, k9));
      if (ag > 0) s += OP(1 - gone, Gt(gx, gy, ag, 0, fl('M-70 0A70 70 0 0 1 70 0Z', PAL.milk) + `<path d="M-58 0A58 58 0 0 1 58 0" fill="none" stroke="${PAL.sage}" stroke-width="10"/>` + `<path d="M-58 0A58 58 0 0 1 -41 -41" fill="none" stroke="${PAL.coral}" stroke-width="10"/>` + `<path d="M0 0L${f1(-Math.cos(a) * 52)} ${f1(-Math.sin(a) * 52)}" stroke="${BROWN}" stroke-width="6" stroke-linecap="round"/>` + circ(0, 0, 8, BROWN) + `<path d="M-74 0H74" stroke="${BROWN}" stroke-width="6" stroke-linecap="round"/>`));
    }
    const rk = prog(t, BACK + .2, C03, Ease.in);
    return s + rewindFX(t, rk * .6);
  });

  // CO4 c03: REWIND. The picture spools backwards: Benny hops back to his spot, the moth flies back INTO the pouch,
  // the honey jar flies back into the Trading Post, the basket and the cups fly back to the stalls, and five coins hop
  // back out of them into his pouch; he walks backwards home across the square. THIS MORNING (the clock spins back)
  const RW0 = C03, RW_MOTH = sfxAt('e6_moth', C03, C03 + 1.2), WHOOSH = sfxAt('whoosh', C03, En('c03') - .6);
  const CARD0 = RW0 + 1.9, CARDP = t => lin(t, CARD0, CARD0 + (WHOOSH - CARD0) / .8);
  const COINS_IN = [0, 1, 2, 3, 4].map(i => RW_MOTH + .2 + i * .16);        // each coin lands in the pouch
  const COIN_FROM = [[-260, 760], [-200, 860], [330, 770], [1500, 820], [1560, 900]];
  function rewind(t) {
    const r = t - RW0;
    let s = '';
    // Benny: un-step (hop forward), pouch up and the shakes undone, the coins in, then walking backwards off to the left
    const q = { x: BC[0], y: BC[1], s: BC[2], f: 1, pose: 'pouch', mood: 'surprised', look: [.5, -.5] };
    let hk = { sx: 1, sy: 1, dy: 0 };
    if (r < .35) { q.pose = 'shrug'; q.x = BC[0] - 30 * (1 - prog(r, 0, .35, Ease.io)); hk = hopK(t, RW0 + .05, 10); }
    else if (t < RW_MOTH + .05) {
      const sk = lin(r, .5, .8) || 0, sk2 = lin(r, .88, 1.15);
      q.shake = sk > 0 && sk < 1 ? 1 - sk : (sk2 > 0 && sk2 < 1 ? 1 - sk2 : 0); q.holdN = pouchUD(q.shake);
      const u = 1 - lin(t, RW0 + .4, RW_MOTH);
      if (u > 0 && u < 1) { const [mx, my] = mothAt(u, t); s += moth(t, mx, my); q.look = look(BC[0], 1, mx, 0); q.look[1] = clamp((my - (BC[1] - 190)) / 160, -1, 1); }
    } else {
      q.pose = 'idle'; q.handN = [62, -104]; q.holdN = Gt(62, -104, 1, 0, PROP.coinPouch(0, 0, .62, { open: 1 })); q.look = [.4, .4]; q.mood = 'happy';
      const wk = lin(t, COINS_IN[4] + .12, WHOOSH + .3);
      if (wk > 0) { q.pose = 'walk'; q.x = BC[0] - wk * 820; q.look = [.5, 0]; q.walkPhase = -(t - COINS_IN[4]) * 7; hk.dy = -Math.abs(Math.sin((t - COINS_IN[4]) * 9)) * 8; q.rot = -Math.sin((t - COINS_IN[4]) * 9) * 3; }
    }
    // the goods fly back where they came from (the honey into the Trading Post door; berries left; cups right)
    const gk = lin(t, RW_MOTH - .1, RW_MOTH + .5);
    const away = (dx, dy, k) => [dx * Ease.in(k), dy * Ease.in(k) - Math.sin(k * Math.PI) * 120, 1 - .5 * k, k * 200];
    s += gk < 1 ? goods({ basket: away(-700, -200, gk), honey: [(330 - GOODS.honey[0]) * Ease.in(gk), (760 - GOODS.honey[1]) * Ease.in(gk) - Math.sin(gk * Math.PI) * 100, 1 - .85 * gk, gk * 90], cups: away(1100, -180, gk) }) : '';
    // five coins hop back into the pouch, one after another, a sparkle as each lands
    const mouth = [BC[0] + 62 * BC[2], BC[1] - 150 * BC[2]];
    COINS_IN.forEach((T, i) => {
      const u = lin(t, T - .42, T);
      if (u <= 0 || u >= 1) return;
      const [x0, y0] = COIN_FROM[i];
      s += coin(lerp(x0, mouth[0], u), lerp(y0, mouth[1], u) - Math.sin(u * Math.PI) * 180, 18, { spin: -t * 9 + i, glow: .4 });
    });
    COINS_IN.forEach(T => { const k = env(t, T - .02, T + .35, .05, .25); if (k > 0) s += FX.star(mouth[0], mouth[1] - 20, 22 * k, k); });
    return s + A('benny', t, Object.assign(q, { y: q.y + hk.dy, sx: hk.sx, sy: hk.sy }));
  }
  cutG(RW0, t => {
    const r = t - RW0;
    const c = kf(t, [[RW0, [500, 826, 2.2]], [RW0 + 1.3, [660, 700, 1.25]], [WHOOSH, [640, 680, 1.18]]], Ease.io);
    const jit = Math.sin(t * 43) * 5 * env(t, RW0, WHOOSH + .2, .2, .3);
    let s = `<g transform="translate(${f1(jit)} 0) skewX(${f2(Math.sin(t * 7) * .8)})">${coScene(t - r * 2.5, c, rewind(t))}</g>`;
    s += rewindFX(t, env(t, RW0 - .1, WHOOSH + .3, .25, .3));
    const cp = CARDP(t);
    if (cp > 0) s += E6.rewindCard({ p: cp, t, label: 'THIS', label2: 'MORNING' });
    return s;
  });

  // ───────── THIS MORNING: the square. Felix's cart rolls in; the velvet whips off; fireworks; Benny strolls in ─────────
  const C03B = S('c03b'), BIRDS = sfxAt('e6_birds', C03B - .1, C03B), CART_T = sfxAt('e6_cart', C03B, C03B + .6);
  const VEL = sfxAt('e6_velvet', C03B, C03B + 3), FW = sfxAt('e6_fireworks', C03B, VEL + .3), SPK0 = sfxAt('sparkle', FW, FW + .3);
  const BURST = [0, .35, .75, 1.05].map(d => FW + d);
  const C04 = S('c04'), C05 = S('c05'), C06 = S('c06'), C07 = S('c07');
  const FX0 = 1210, BX0 = 830;                                            // Felix's and Benny's marks in the square
  const ROLL1 = CART_T + 1.9;                                             // the cart stops
  const cartX = t => lerp(2720, CART[0], prog(t, CART_T - .1, ROLL1, Ease.out));
  const TURN_K = VEL - .55, SPOT = FW + 1.3;                              // Felix turns to the kit; spots Benny
  const w5 = Wa('c04', ['five', '5'], .52), w500 = Wa('c04', ['500', 'hundred*'], .76), wBy = Wa('c04', ['by'], .92);
  const OPP = Wa('c04', ['opportun*'], .22);
  const c5by = Wa('c05', ['by'], .45), c5fri = Wa('c05', ['friday'], .7), BLING = sfxAt('e6_bling', C05, S('c05b') + .2);
  const FAST = Wa('c06', ['fast'], .05), SUPP = Wa('c06', ['supplies'], .3), C6BY = Wa('c06', ['by'], .58), ONLY = Wa('c06', ['only'], .85), ONE = Wa('c06', ['one'], .95);
  const TAG_C7 = sfxAt('tag', C07, C07 + .3);
  // little birds crossing the morning sky (world space, flat two-stroke wings)
  function birds(t, t0) {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const a = t - t0 - i * .18; if (a < 0 || a > 5) continue;
      const x = -200 + a * 520 + i * 60, y = 250 - a * 30 + Math.sin(a * 2 + i) * 14 + i * 26, fl2 = Math.sin(a * 14 + i) * 9;
      s += `<path d="M${f1(x - 16)} ${f1(y - fl2)}Q${f1(x - 8)} ${f1(y - 8)} ${f1(x)} ${f1(y)}Q${f1(x + 8)} ${f1(y - 8)} ${f1(x + 16)} ${f1(y - fl2)}" stroke="${PAL.barkDk}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/>`;
    }
    return s;
  }
  // the townsfolk going about their morning (small, at the back of the square)
  function extras(t) {
    let s = '';
    const hu = clamp((t - C03B) / 5.5), hx = lerp(80, 300, Ease.out(hu)), hw = hu < .9 ? Math.abs(Math.sin(t * 6)) * 3 : 0;
    s += A('hedgehog', t, { x: hx, y: 986 - hw, s: .8, f: 1, basket: true, sway: hu >= 1 ? .5 : 0 });
    const rb = (t - C03B) % 3.2, rx = 1860 - (t - C03B) * 40, rh = rb < .45 ? Math.sin(rb / .45 * Math.PI) * 18 : 0;
    if (rx > 1700) s += A('rabbit', t, { x: rx, y: 960 - rh, s: .62, f: -1, variant: 'b' });
    return s;
  }
  // the fireworks behind the cart (mid-tone colours so they read on the pale sky)
  const FWP = [[1330, 250, PAL.verm], [1720, 190, PAL.plum], [1540, 310, PAL.tealDk], [1850, 290, PAL.coralDk]];
  function fireworks(t) { let s = ''; BURST.forEach((tb, k) => { const p = (t - (tb - .27)) / .9; if (p > 0 && p < 1) s += PROP.firework({ x: FWP[k][0], y: FWP[k][1], s: 1.5, p, col: FWP[k][2] }); }); return s; }
  // Felix in the morning: pulls the cart in, turns to the kit and whips the velvet off, presents it, spots Benny and
  // pitches; polishes the tag with his tail; "Act FAST!"; the aside to us
  function felixM(t) {
    const q = { x: FX0, y: GROUND, f: -1, pose: 'idle', mood: 'happy', look: [.5, 0] };
    let dy = 0;
    if (t < ROLL1 + .05) {                                                // walking in ahead of the cart, pulling its handle
      q.x = cartX(t) - 350; const ph = (t - CART_T) * 8.5; dy = -Math.abs(Math.sin(ph)) * 9; q.rot = Math.sin(ph) * 3; q.pose = 'crank'; q.mood = 'happy';
      if (t > ROLL1 - .3) { q.rot = 0; dy = 0; }
    } else if (t < TURN_K) { q.mood = 'sly'; q.pose = 'rub'; q.look = [.3, 0]; }
    else if (t < SPOT) {
      q.f = 1; q.look = [.5, .1];
      q.pose = t < VEL - .12 ? 'rub' : t < VEL + .5 ? 'point' : 'present'; q.mood = t < VEL + .5 ? 'sly' : 'smug';
      dy = -hop(t, VEL - .1, .35, 10);
    } else if (t < C04 - .1) { q.mood = 'happy'; q.look = [.6, -.1]; q.pose = 'idle'; dy = -hop(t, SPOT, .4, 10) - hop(t, SPOT + .4, .4, 8); }
    else if (t < OPP - .1) { q.pose = 'shrug'; q.mood = 'happy'; q.look = [.6, 0]; }              // "Benny, my boy!"
    else if (t < w5 - .2) { q.pose = 'flip'; q.mood = 'sly'; q.look = [.6, 0]; }                  // "The opportunity of a LIFETIME!"
    else if (t < C05 + .3) { q.pose = 'present'; q.mood = t < w500 - .1 ? 'sly' : 'smug'; q.look = [.6, -.1]; dy = -hop(t, w500 - .05, .35, 8); }
    else if (t < FAST - .12) {                                            // polishing the tag with his tail, smug
      q.pose = 'idle'; q.mood = 'smug'; q.look = [.4, 0];
      const pk = env(t, C05 + .6, FAST - .2, .3, .3); q.tailA = -2 - 14 * pk * (.5 + .5 * Math.sin((t - C05) * 7));
    } else if (t < SUPP - .1) { q.pose = 'lean'; q.mood = 'sly'; q.tilt = -6 * prog(t, FAST - .1, FAST + .3); q.look = [.7, 0]; }   // "Act FAST, my friend!"
    else if (t < C6BY - .2) { q.pose = 'shrug'; q.mood = 'happy'; q.look = [.6, 0]; }            // "Supplies are limited!"
    else if (t < C07 - .1) { q.pose = 'flip'; q.mood = 'sly'; q.look = [-.25, 0]; if (t > ONLY - .1 && t < ONE + .5) q.mood = 'oops'; }  // aside: "By which I mean I only made one."
    else { q.pose = 'idle'; q.mood = 'smug'; q.look = [.3, -.1]; }
    if (q.tailA === undefined && t > ROLL1) q.tailA = Math.sin(t * 2.1) * 6;
    return A('felix', t, Object.assign(q, { y: q.y + dy }));
  }
  // Benny in the morning: strolls in whistling from the left and freezes mid-step on the first burst; "Five hundred?
  // By FRIDAY?" (coin eyes on the bling)
  const BWALK0 = FW - 2.3;
  function bennyM(t) {
    const walkU = prog(t, BWALK0, FW, Ease.lin), walking = t < FW;
    const q = { x: lerp(60, BX0, walkU), y: GROUND, s: .95, f: 1, pose: walking ? 'whistle' : 'idle', mood: walking ? 'happy' : 'surprised', look: walking ? [.3, -.2] : [.7, -.5] };
    let sy = 1, dy = 0;
    if (walking) { q.rot = Math.sin(t * 9) * 3; dy = -Math.abs(Math.sin(t * 9)) * 10; }
    else sy = 1 + .07 * prog(t, FW, FW + .12) * (1 - prog(t, FW + .3, FW + .6));
    if (t > SPOT) q.look = look(BX0, 1, FX0, -.1);
    if (t > w5 - .1) q.look = [.7, -.55];                                    // eyes on the placard
    if (t > C05 - .1) {                                                      // "Five hundred? By FRIDAY?"
      q.mood = 'surprised'; q.look = [.7, -.5];
      const k = hopK(t, c5by - .05, 12); dy += k.dy; sy *= k.sy; q.sx = k.sx;
      if (t > c5fri - .1) q.pose = 'excited';
      const ce = prog(t, BLING - .05, BLING + .3, Ease.out) * (1 - prog(t, S('c05b') + 1.2, S('c05b') + 1.5));
      if (ce > 0) { q.coinEyes = ce; q.mood = 'joy'; }
    }
    if (t > FAST - .1) { q.pose = 'idle'; q.mood = 'surprised'; q.look = look(BX0, 1, FX0, -.15); }
    return A('benny', t, Object.assign(q, { y: q.y + dy, sy }));
  }
  // the pitch placard on a stick from Felix's paw (world space, so the lettering never mirrors)
  function placard(t) {
    const pl = pop(t, w5 - .2, .45); if (pl <= 0 || t >= C05) return '';
    const hx = FX0 - 104, hy = GROUND - 170, o5 = pop(t, w500 - .12, .4), ob = pop(t, wBy - .1, .4), cx = -104, cy = -250;
    let g = `<path d="M0 44V${cy + 80}" stroke="${PAL.woodDk}" stroke-width="9" stroke-linecap="round"/>`;
    g += `<g transform="translate(${cx} ${cy})">` + fl(rr(-132, -96, 264, 192, 14), SH, 'opacity=".2" transform="translate(7 9)"') + fl(rr(-132, -96, 264, 192, 14), BROWN) + fl(rr(-124, -88, 248, 176, 9), PAL.milk) + `<path d="${rr(-117, -81, 234, 162, 6)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    g += tx(0, -44, '5 COINS IN', { size: 30, font: 'Nunito', weight: 900, max: 210 });
    if (o5 > 0) g += Gt(0, 8, popScale(Math.min(1, o5)), 0, tx(0, 17, '500 OUT!', { size: 50, font: 'Fraunces', weight: 900, fill: PAL.vermDk, max: 216 }));
    if (ob > 0) g += Gt(0, 60, popScale(Math.min(1, ob)), -3, tx(0, 10, 'BY FRIDAY!', { size: 30, font: 'Nunito', weight: 900, fill: PAL.tealDk, max: 210 }));
    g += `</g>`;
    return Gt(hx, hy, popScale(Math.min(1, pl)), Math.sin(t * 3) * 2, g) + (o5 > .5 && t < w500 + 1.2 ? FX.sparkles(t, hx + cx, hy + cy + 10, 150, 6, 35, '#fff3c4') : '');
  }
  // the whole morning scene (world)
  function morning(t) {
    let s = fireworks(t) + extras(t) + birds(t, BIRDS);
    const cx = cartX(t), wr = (2720 - cx) / (58 * CART[2]) * 180 / Math.PI;
    if (t < ROLL1 + .05) {                                                // the cart rolling in (kit under its cloth, riding along)
      const dxk = cx - CART[0], bob = Math.abs(Math.sin((t - CART_T) * 8.5)) * 3 * (1 - prog(t, ROLL1 - .3, ROLL1));
      s += cartAt(t, cx, wr) + Gt(dxk, -bob, 1, 0, kit(t, { cloth: 0, tag: false }));
    } else {
      s += cartAt(t, CART[0], wr);
      const polish = env(t, C05 + .6, FAST - .2, .3, .3), swing = Math.sin((t - C05) * 7) * 10 * polish + (TAG_C7 && t > TAG_C7 ? Math.sin((t - TAG_C7) * 9) * 14 * Math.exp(-(t - TAG_C7) * 1.6) : 0);
      const ghost = env(t, TAG_C7 + .85, TAG_C7 + 2.1, .35, .5);
      s += kit(t, { cloth: prog(t, VEL - .05, VEL + .36, Ease.lin), swing, shine: polish > 0 ? ((t - C05) * .8) % 1 : (t > TAG_C7 && t < TAG_C7 + .8 ? (t - TAG_C7) / .8 : 0), ghost });
      if (t > SPK0 - .1 && t < SPK0 + 2) s += FX.sparkles(t, KIT[0], KIT[1] - 90, 120, 6, 31, '#fff3c4');
    }
    s += bennyM(t) + felixM(t) + placard(t);
    // the hourglass on "act FAST!" (the sand runs)
    const hg = pop(t, FAST - .1, .4) * (1 - prog(t, SUPP - .1, SUPP + .2));
    if (hg > 0) s += Gt(FX0 - 120, GROUND - 330, popScale(Math.min(1, hg)) * 1.5, Math.sin(t * 6) * 6, ICON.hourglass(1));
    if (t > BLING && t < BLING + 1.2) s += FX.sparkles(t, BX0 + 8, GROUND - 190, 60, 5, 41, '#fff3c4');
    return s;
  }
  // CO5 (c03b): the morning square, wide; the rewind card flies off; birds; the cart rolls in; the velvet; fireworks
  const CO6 = OPP - .3;
  cutG(WHOOSH, t => {
    const c = kf(t, [[WHOOSH, [1080, 600, 1.0]], [SPOT, [1070, 610, 1.0]], [CO6, [1060, 640, 1.08]]], Ease.sine);
    let s = sqW(t, c, morning(t));
    const cp = CARDP(t); if (cp < 1) s += E6.rewindCard({ p: cp, t, label: 'THIS', label2: 'MORNING' });
    return s;
  });
  // CO6 (c04): the pitch, a two-shot with a slow push-in: 5 COINS IN ... 500 OUT! BY FRIDAY!
  cutG(CO6, t => sqW(t, kf(t, [[CO6, [1020, 760, 1.42]], [C05, [1030, 752, 1.52]]], Ease.sine), morning(t)));
  // CO7 (c05): close on Benny: "Five hundred? By FRIDAY?"; coin eyes on the bling
  const CO8 = S('c05b') + .62;
  cutG(C05, t => sqW(t, kf(t, [[C05, [745, 830, 2.6]], [CO8, [750, 822, 2.75]]], Ease.sine), morning(t)));
  // CO8 (c05b-c06): Felix, smug, polishes the tag with his tail; "Act FAST, my friend! Supplies are limited!"
  const CO9 = C6BY - .25;
  cutV(CO8, t => sqW(t, kf(t, [[CO8, [1370, 790, 2.05]], [FAST, [1362, 794, 2.1]], [CO9, [1350, 800, 2.2]]], Ease.sine), morning(t)));
  // CO9: the aside, to us: "By which I mean I only made one."
  cutV(CO9, t => sqW(t, kf(t, [[CO9, [1215, 800, 2.85]], [C07, [1215, 796, 3.0]]], Ease.sine), morning(t)));
  // CO10 (c07): close on the tag: it swings; a faint something shimmers behind it. "Is the price on the tag the REAL price?"
  cutV(C07, t => {
    const c = kf(t, [[C07, [1445, 762, 2.5]], [S('t00'), [1440, 764, 2.65]]], Ease.sine);
    let s = sqW(t, c, morning(t));
    const hp = pop(t, C07 + .35, .5);
    if (hp > 0) s += FX.headline(960, 176, ['Is the price on the tag', 'the REAL price?'], hp, { size: 64 });
    return s;
  });

  /* ═════════════════════════════ TITLE STING ═════════════════════════════ */
  // a title letter in folk wood type (honey face, deep-brown extrusion, oak sprig)
  function letter(ch, sz) {
    const id = uid('bTL'), T = (dx, dy, c) => txt(dx, dy, ch, { size: sz, fill: c, stroke: c, sw: sz * .05, shadow: false });
    let s = T(sz * .045, sz * .06, DEEP) + T(sz * .03, sz * .04, DEEP) + T(sz * .015, sz * .02, DEEP) + T(0, 0, PAL.honey);
    s += `<clipPath id="${id}"><rect x="${-sz}" y="${-sz * 1.2}" width="${2 * sz}" height="${f1(sz * .95)}"/></clipPath><g clip-path="url(#${id})">${T(0, 0, PAL.honeyLit)}</g>`;
    return s + GEO.leaf(-15, -153, .5, -40, PAL.sage) + GEO.leaf(9, -152, .46, 45, PAL.moss);
  }
  // the little paper tag hanging by its string from point (ax,ay): rot is the hang angle (deg), k the scale
  const tagHang = (ax, ay, k, rot, o = {}) => { const a = rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ex = -210 * k, ey = -60 * k; return PROP.priceTag6({ x: ax - (ex * ca - ey * sa), y: ay - (ex * sa + ey * ca), s: k, rot, turn: o.turn || 0, t: o.t || 0 }); };
  const TITLE_LETTERS = 'LITTLE OAK';
  const TITLE_ADV = { L: .62, I: .40, T: .64, E: .62, O: .80, A: .76, K: .74, ' ': .34 };
  const LYR = [[.9, 'Small seeds! (Small seeds!)'], [2.9, 'Faithful hands! (Faithful hands!)'], [4.9, 'God gives the growth...'], [6.9, '...in LITTLE OAK!']];
  const T00 = S('t00'), T01 = S('t01');
  // the letters' layout (pano world): centred on x 4700 along a gentle arc
  const TL_SZ = 200, TL_TR = 10, TL_LET = TITLE_LETTERS.split('');
  const TL_ADV = TL_LET.map(ch => TITLE_ADV[ch] * TL_SZ + TL_TR), TL_W = TL_ADV.reduce((a, b) => a + b, 0) - TL_TR;
  const TL_X = []; { let x = 4700 - TL_W / 2; TL_LET.forEach((ch, i) => { TL_X.push(x + TL_ADV[i] / 2 - TL_TR / 2); x += TL_ADV[i]; }); }
  const tlU = x => (x - (4700 - TL_W / 2)) / TL_W, arcY = x => -600 - Math.sin(Math.PI * clamp(tlU(x))) * 70, arcR = x => -Math.cos(Math.PI * clamp(tlU(x))) * 12;
  const KX = TL_X[9], KY = arcY(KX), KR = arcR(KX) * Math.PI / 180;
  const kPt = (lx, ly) => [KX + lx * Math.cos(KR) - ly * Math.sin(KR), KY + lx * Math.sin(KR) + ly * Math.cos(KR)];
  const K_ARM = kPt(52, -128), K_TOP = kPt(-38, -142);                  // the K's upper arm tip; the top of its stem
  const HANG = 8.35, PERCH_T = 8.95;                                    // (seconds into t00) the tag is hung; Sammy perches
  trans(T00, 'dip', .5, { col: '#fff4d6' });
  // t00: the swoop through Little Oak with the chant; Sammy flies it carrying a little paper price tag, hangs it on the
  // K of LITTLE OAK and perches on top, proud
  cut(T00, t => {
    const lt = t - T00;
    const c = camKF(lt, [[0, [530, 620, 1.05]], [2.2, [1500, 600, 1.0]], [4.2, [2800, 620, 1.0]], [6.0, [4500, 500, .85]], [7.7, [4700, -620, .78]], [11, [4700, -660, .8]]]);
    let inner = '';
    const tl0 = 7.1;
    const gl = prog(lt, tl0 - .2, tl0 + 1, Ease.sine);
    if (gl > 0) inner += `<ellipse cx="4700" cy="-680" rx="900" ry="300" fill="url(#stGlow)" opacity="${f2(gl * .45)}"/>`;
    let k = 0;
    TL_LET.forEach((ch, i) => {
      if (ch === ' ') return;
      const p = prog(lt, tl0 + k * .09, tl0 + k * .09 + .45, Ease.back); k++;
      if (p <= 0) return;
      const x = TL_X[i], y = arcY(x);
      inner += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(arcR(x) + (1 - p) * -30)}) scale(${f2(p)})">${letter(ch, TL_SZ)}</g>`;
    });
    // Sammy's flight: the swoop (lt 0..7.3), then across to the K
    const pu = clamp(lt / 7.3);
    const swoop = u => [lerp(200, 4600, Ease.sine(u)) + Math.sin(u * 7.3 * 2) * 60, lerp(600, -560, Ease.in(u)) + Math.sin(u * 7.3 * 3) * 40];
    const SS = 1.1, FOOT = 8 * SS;                                       // the string is held in his feet
    const sw = Math.sin(lt * 4.2) * 9;
    if (lt < HANG) {
      let [x, y] = swoop(pu);
      if (lt > 7.3) { const [x0, y0] = swoop(1), u = Ease.io(clamp((lt - 7.3) / (HANG - 7.3))); x = lerp(x0, K_ARM[0] + 10, u); y = lerp(y0, K_ARM[1] - 70, u) - Math.sin(u * Math.PI) * 60; }
      inner += tagHang(x + 4, y + FOOT, .34, 58 + sw, { t });
      inner += A('sammy', t, { x, y, s: SS, pose: 'fly', wind: 1, mood: 'excited', coin: false, talk: mouth('SAMMY', t) });
    } else {
      // the tag now hangs from the K's arm, swinging; Sammy hops up onto the K and stands there, proud
      const ring = Math.exp(-(lt - HANG) * 1.4), tsw = Math.sin((lt - HANG) * 6) * 16 * ring + Math.sin(lt * 1.8) * 3;
      inner += tagHang(K_ARM[0], K_ARM[1], .34, 42 + tsw, { t });
      const u = Ease.io(clamp((lt - HANG) / (PERCH_T - HANG)));
      const x = lerp(K_ARM[0] + 10, K_TOP[0], u), y = lerp(K_ARM[1] - 70, K_TOP[1], u) - Math.sin(u * Math.PI) * 50;
      const landed = lt >= PERCH_T, hk = hopK(t, T00 + PERCH_T + .9, 10);
      inner += A('sammy', t, landed ? { x, y: y + hk.dy, s: SS, sx: hk.sx, sy: hk.sy, pose: lt > PERCH_T + .5 ? 'present' : 'stand', mood: 'joy', look: [-.3, 0], coin: false } : { x, y, s: SS, pose: 'hover', mood: 'excited', coin: false });
    }
    let ui = '';
    LYR.forEach(([a, l], i) => { const b = i < 3 ? LYR[i + 1][0] : 10.4; const p = env(lt, a, b, .2, .2); if (p > 0) ui += `<g opacity="${f2(p)}">${lyric(960, 1000, l, 52)}</g>`; });
    return { svg: world(c, [[1, P('pano') + inner]]) + ui };
  });
  // t01: the episode card. The paper tag drops onto the last letter of the title and swings (5 COINS); Sammy flutters
  // in and flips it over: PRICELESS (a sparkle), and zips away happy
  const TAG1 = sfxAt('tag', T01, T01 + .6), FLIP1 = sfxAt('flip', T01, T01 + 1.9), SPK1 = sfxAt('sparkle', FLIP1, FLIP1 + .3);
  const CARD_L1 = 'Opportunity Cost:', CARD_L2 = 'The Hidden Price Tag';
  const CARD_SZ = fitSize(CARD_L2, 1000, 92, 'Fraunces', 900), CARD_X2 = 960 + textW(CARD_L2, CARD_SZ, 'Fraunces', 900) / 2;
  cut(T01, t => {
    const lt = t - T01;
    let s = world([4700, -660 + lt * 6, .8], [[1, P('pano')]]);
    const inn = prog(lt, 0, .45, Ease.lin);
    const body = tx(0, -40, CARD_L1, { size: fitSize(CARD_L1, 1000, 80, 'Fraunces', 900), font: 'Fraunces', weight: 900, fill: PAL.tealDk }) + tx(0, 76, CARD_L2, { size: CARD_SZ, font: 'Fraunces', weight: 900, fill: PAL.vermDk });
    s += FX.parch(960, 540, 1240, 360, body, inn);
    s += `<g opacity="${f2(prog(lt, .15, .45))}">${pill(960, 300, 'EPISODE 6', 40, { font: 'Nunito', pad: 70, frame: PAL.tealDk })}</g>`;
    // the tag: drops in on the tag cue, swings from the "g"; flips on the flip cue
    const ax = CARD_X2 + 6, ay = 540 + 40;
    const dp = prog(t, TAG1 - .3, TAG1, Ease.in);
    if (dp > 0) {
      const ring = t > TAG1 ? Math.exp(-(t - TAG1) * 1.3) : 0, sw2 = Math.sin((t - TAG1) * 6.5) * 18 * ring + Math.sin(lt * 1.7) * 3;
      const turn = prog(t, FLIP1 - .05, FLIP1 + .35, Ease.io), hk = hop(t, FLIP1, .35, 10);
      s += Gt(0, -(1 - dp) * 420 - hk, 1, 0, tagHang(ax, ay, .82, 26 + sw2 - (1 - dp) * 30, { t, turn }));
      if (t > SPK1 - .1 && t < SPK1 + 1.2) s += FX.sparkles(t, ax + 100, ay + 160, 120, 7, 61, '#fff3c4');
    }
    // Sammy: flutters in from the right, flips the tag with a wing, zips off up and away
    const inS = prog(t, FLIP1 - .75, FLIP1 - .1, Ease.out), outS = prog(t, FLIP1 + .55, FLIP1 + 1.2, Ease.in);
    if (inS > 0 && outS < 1) {
      const x = lerp(2150, ax + 250, inS) + outS * 500, y = 700 - Math.sin(inS * Math.PI) * 60 - outS * 700 + Math.sin(t * 9) * 6;
      s += A('sammy', t, { x, y, s: 1.35, f: -1, pose: t > FLIP1 - .2 && t < FLIP1 + .4 ? 'present' : 'hover', mood: t > FLIP1 ? 'joy' : 'excited', look: [.4, .3], coin: false });
    }
    return { svg: s };
  });

  /* ═════════════════════════════ ACT ONE: TWO ROADS, FIVE COINS ═════════════════════════════ */
  // Felix's cart in the square. Places (world = screen at [960,540,1]): Grandpa (only from a21: nobody saw him come)
  // [150,1014,.74]; Hazel 560; Sammy 690 (s 1); Benny 830 (s .95); the display pedestal 1040; Felix 1210 facing left;
  // the kit on the counter (1490,792) with its 5 COINS tag; the cart 1560.
  const HZX = 480, SMX = 650, BNX = 830, FXA = 1250, GPX = 100, GPY = 975, GPS = .62, GPHEAD = [GPX + 215, GPY - 151];
  const CASTX = { hazel: HZX, sammy: SMX, benny: BNX, felix: FXA, grandpa: GPHEAD[0] };
  const A00 = S('a00'), A01 = S('a01'), A02 = S('a02'), A03 = S('a03'), A04 = S('a04'), A05 = S('a05'), A06 = S('a06'), A07 = S('a07');
  const A08 = S('a08'), A09 = S('a09'), A10 = S('a10'), A11 = S('a11'), A12 = S('a12'), A13 = S('a13'), A14 = S('a14'), A14B = S('a14b');
  const A15 = S('a15'), A15B = S('a15b'), A16 = S('a16'), A16B = S('a16b'), A17 = S('a17'), A18 = S('a18'), A18B = S('a18b'), A19 = S('a19');
  const A19B = S('a19b'), A20 = S('a20'), A20B = S('a20b'), A21 = S('a21'), A22 = S('a22'), A22B = S('a22b'), A23 = S('a23'), A24 = S('a24');
  const A25 = S('a25'), A26 = S('a26'), A27 = S('a27'), S00 = S('s00');
  // cues (sfx, then words; each word with a fallback fraction of its line)
  const FLUT = sfxAt('flutter', A00, A00 + .4), VELV = sfxAt('e6_velvet', A00, A00 + 2), SPK_A0 = sfxAt('sparkle', VELV, VELV + .9);
  const SPK_A1 = sfxAt('sparkle', A01, frac('a01', .6)), GLINT = sfxAt('glint', A02, A02 + .4), CLACK = sfxAt('clack', A02, A02 + 1.6);
  const TING6 = sfxAt('ting', A06, frac('a06', .2)), SPK6 = sfxAt('sparkle', TING6 + .5, frac('a06', .75));
  const PAGE1 = sfxAt('e6_page', A07, A07 + .8), PAGE2 = sfxAt('e6_page', A08, frac('a08', .55)), SNATCH = sfxAt('e6_snatch', A09 - .1, A09);
  const CR1 = sfxAt('e6_crumple', A11, A11 + .4), CR2 = sfxAt('e6_crumple', CR1 + .1, A11 + 1.3), SPK11 = sfxAt('sparkle', CR2, A11 + 3.4);
  const POPS = [0, 1, 2].map(i => sfxAt('acorn_pop', i ? A13 + .5 + i * 1.6 : A13, frac('a13', [.33, .66, .94][i])));
  POPS[1] = sfxAt('acorn_pop', POPS[0] + .2, POPS[1]); POPS[2] = sfxAt('acorn_pop', POPS[1] + .2, POPS[2]);
  const TING14 = sfxAt('ting', A14 + 3, En('a14')), CH1 = sfxAt('chalk', A14B - .1, A14B + .2), CH2 = sfxAt('chalk', CH1 + .1, A14B + .9), TING14B = sfxAt('ting', CH2, A14B + 1.6);
  const SHUD = sfxAt('e6_shudder', A15 + 3, frac('a15', .72)), GLIT = sfxAt('glitter_fall', A16, A16 + .4);
  const SPK16 = sfxAt('sparkle', A16B - .1, A16B + .3), BLING16 = sfxAt('e6_bling', A16B, A16B + 1.6), POP17 = sfxAt('pop', A17, A17 + .5);
  const BLING18 = sfxAt('e6_bling', A18B - .1, A18B + .3), CRUM18 = sfxAt('e6_crumple', A18B, A18B + 1.5), BLING19 = sfxAt('e6_bling', A19B - .1, A19B + .2);
  const GLINT20 = sfxAt('glint', A20B - .1, A20B + .3), RUSTLE = sfxAt('e6_rustle', A21 - .1, A21 + .3), GASP = sfxAt('gasp_swoosh', A21, A21 + 1.3);
  const GHOST = sfxAt('e6_ghost_turn', A22B - .1, A22B + .2), RUMMAGE = sfxAt('e6_rummage', A23, frac('a23', .6));
  const ZIP1 = sfxAt('whoosh', A27 - .1, A27 + .3), ZIP2 = sfxAt('swish', ZIP1 + .3, A27 + 1.6);
  const wGenuine = Wa('a01', ['genuine'], .45), wSeed1 = Wa('a01', ['seed'], .9), wFace = Wa('a03', ['face'], .5), wSeed4 = Wa('a04', ['seed'], .6);
  const wMr = Wa('a05', ['mr'], 0), wKnow = Wa('a05', ['know'], .25), wPeb5 = Wa('a05', ['pebble'], .3), wIm = Wa('a05', ["i'm"], .7), wExpert = Wa('a05', ['expert'], .9);
  const wGolden = Wa('a06', ['golden'], .05), wGuide = Wa('a06', ['guidebook*'], .55), wQuick = Wa('a06', ['quick'], .95);
  const wSell8 = Wa('a08', ['sell'], .17), wThere = Wa('a08', ["there's", 'theres'], .7), wNo = Wa('a08', ['no'], .8), wTwo8 = Wa('a08', ['2', 'two'], .9, 0);
  const wAdv = Wa('a09', ['advanced'], .3), wIdea = Wa('a10', ['idea'], .7);
  const wBerry = Wa('a12', ['bariade', 'berryade', 'berry*'], .1), wBuild = Wa('a12', ['build'], .45), wScrap = Wa('a12', ['scrap'], .85);
  const wTen14 = Wa('a14', ['10', 'ten'], .05), wSell14 = Wa('a14', ['sell'], .4), wOne14 = Wa('a14', ['1', 'one'], .5), wIf = Wa('a14', ['if'], .65), wTen14b = Wa('a14', ['10', 'ten'], .9, 1);
  const wTen15 = Wa('a15', ['10', 'ten'], 0), wRound = Wa('a15', ['rounding'], .2), wMy15 = Wa('a15', ['my'], .4), w500_15 = Wa('a15', ['500', 'hundred*'], .55), wAnd15 = Wa('a15', ['and'], .72), wWork = Wa('a15', ['work', 'were'], .95);
  const wGold16 = Wa('a16', ['golden'], .38), wHolder = Wa('a16', ['holder'], .7), wCups16 = Wa('a16', ['cups'], .95);
  const wRight = Wa('a18', ['right'], 0), w500_18 = Wa('a18', ['500'], .2), wTen18 = Wa('a18', ['10', 'ten'], .25), wEasy = Wa('a18', ['easy'], .42), wHard = Wa('a18', ['hard'], .5);
  const wFive18 = Wa('a18', ['5', 'five'], .72), wCant = Wa('a18', ["can't", 'cant'], .9), wTrade = Wa('a19', ['trade'], .1), wLike = Wa('a19', ['like'], .45), wCost19 = Wa('a19', ['costume'], .8);
  const wMoney20 = Wa('a20', ['money'], .3), wGpa = Wa('a20', ["grandpa's", 'grandpas'], .65), wEntr = Wa('a20', ['entrusted'], .85);
  const wHidden22 = Wa('a22', ['hidden'], .7), wTag22 = Wa('a22', ['tag'], .9), wHid23 = Wa('a23', ['hidden'], .1), wWhere = Wa('a23', ['where'], .7);
  const wSammy24 = Wa('a24', ['sammy', 'sami'], 0), wBring = Wa('a24', ['bring'], .8), wSheet24 = Wa('a24', ['sheet'], .9);

  // ───────── the kit's three treasures (the pebble "seed", the Lucky Visor, the one-page guidebook) ─────────
  const REST = { visor: [PED[0] - 50, PED_TOP - 2, .8, -8], pebble: [PED[0] + 2, PED_TOP - 14, 1.05, 0], book: [PED[0] + 52, PED_TOP - 35, .55, 8] };
  const FROM_KIT = [KIT[0] - 10, KIT[1] - 110];
  const ITEM_IN = { visor: VELV + .55, pebble: VELV + .78, book: VELV + 1.0 };
  // Felix's paw (world) for a pose, at his mark, facing left
  // Felix's pose over Act One (and what he holds)
  function felixPlan(t) {
    const q = { pose: 'idle', mood: 'smug', hold: null, tilt: 0, sweat: 0, shudder: 0 };
    if (t < VELV - .25) { q.pose = 'idle'; q.mood = 'sly'; }
    else if (t < VELV + .5) { q.pose = 'paw'; q.mood = 'sly'; }                                   // smoothing the velvet
    else if (t < A01) { q.pose = t < ITEM_IN.book + .5 ? 'idle' : 'present'; q.mood = 'smug'; }
    else if (t < wGenuine - .25) { q.pose = 'rub'; q.mood = 'sly'; }                             // "Inside:"
    else if (t < CLACK - .45) { q.pose = 'present'; q.mood = 'smug'; q.hold = 'pebble'; q.toss = hop(t, wSeed1 - .12, .55, 1); }  // "one genuine Money Tree... seed!" (a little toss)
    else if (t < CLACK + .1) { q.pose = 'paw'; q.mood = 'smug'; q.hold = 'pebble'; }             // sets it down (clack)
    else if (t < A04 - .1) { q.pose = 'idle'; q.mood = 'smug'; }
    else if (t < A05) { q.pose = 'lean'; q.mood = 'sly'; q.tilt = -6 * prog(t, A04 - .1, A04 + .3); }  // "It's a SEED."
    else if (t < wGolden - .25) { q.pose = 'idle'; q.mood = t > wIm ? 'oops' : 'smug'; }
    else if (t < wGuide - .3) { q.pose = 'present'; q.mood = 'smug'; q.hold = 'visor'; q.toss = hop(t, TING6 - .2, .45, .6); }  // "One golden Lucky Visor!"
    else if (t < wGuide - .05) { q.pose = 'paw'; q.mood = 'smug'; q.hold = 'visor'; }
    else if (t < A07) { q.pose = 'present'; q.mood = 'smug'; q.hold = 'book'; q.toss = hop(t, SPK6 - .2, .45, .5); }  // "...the famous guidebook"
    else if (t < A07 + .45) { q.pose = 'present'; q.mood = 'happy'; q.hold = t < A07 + .2 ? 'book' : null; }  // hands it over
    else if (t < wNo - .1) { q.pose = 'rub'; q.mood = 'sly'; }
    else if (t < SNATCH - .2) { q.pose = 'idle'; q.mood = 'oops'; q.sweat = .6; }                // "There's no step two."
    else if (t < SNATCH + .25) { q.pose = 'present'; q.mood = 'panic'; }                         // the snatch
    else if (t < A10) { q.pose = 'rub'; q.mood = 'smug'; }                                        // "That's the advanced edition."
    else if (t < A15) { q.pose = t > A13 && t < A14B ? 'rub' : 'idle'; q.mood = 'sly'; }
    else if (t < wMy15 - .15) { q.pose = 'shrug'; q.mood = 'happy'; }                             // "Ten? Ten is a rounding error!"
    else if (t < wAnd15 - .15) { q.pose = 'point'; q.mood = 'smug'; }                             // "My kit says five HUNDRED!"
    else if (t < A16) {                                                                           // "And your stand means... work."
      q.pose = 'lean'; q.mood = t > wWork - .3 ? 'panic' : 'sly'; q.tilt = -5;
      q.shudder = prog(t, SHUD - .05, wWork + .2) * (1 - prog(t, A15B + .6, A16));
      q.sweat = prog(t, wWork - .2, wWork + .3);
    }
    else if (t < A17) { q.pose = 'idle'; q.mood = 'smug'; }
    else if (t < A22) { q.pose = t > A18 && t < A18B ? 'rub' : 'idle'; q.mood = 'sly'; }
    else if (t < A24) { q.pose = t > wHidden22 && t < A22B + .6 ? 'shrug' : 'idle'; q.mood = t > wHidden22 ? 'oops' : 'sly'; q.sweat = prog(t, wHidden22, wHidden22 + .4) * (1 - prog(t, A24, A24 + .5)); }
    else { q.pose = 'idle'; q.mood = 'sly'; }
    return q;
  }
  const PAWS = { present: [104, -170], paw: [92, -126], lean: [70, -140], point: [104, -190] };
  const pawW = pose => { const p = PAWS[pose] || PAWS.present; return [FXA - p[0], GROUND + p[1]]; };
  // where each treasure is (world x, y, scale, rot), or null when it is hidden away
  function itemAt(name, t, fp) {
    const r = REST[name], tin = ITEM_IN[name];
    if (t < tin) return null;
    if (t < tin + .45) { const u = (t - tin) / .45; return [lerp(FROM_KIT[0], r[0], u), lerp(FROM_KIT[1], r[1], u) - Math.sin(u * Math.PI) * 150, r[2], r[3] + (1 - u) * 300]; }
    if (fp.hold === name) { const [px, py] = pawW(fp.pose); return [px - 8 - (fp.toss || 0) * 10, py - (name === 'book' ? 34 : name === 'visor' ? 10 : 6) - (fp.toss || 0) * 70, r[2] * (name === 'book' ? 1.2 : 1.15), (name === 'visor' ? -12 : name === 'book' ? -6 : 0) + (fp.toss || 0) * 30]; }
    if (name === 'book' && t >= A07) {                                                           // the guidebook: Benny's hands, then the snatch
      if (t < A07 + .45) { const u = Ease.io((t - A07) / .45), [px, py] = pawW('present'); return [lerp(px - 4, BNX + 30, u), lerp(py - 40, GROUND - 128, u) - Math.sin(u * Math.PI) * 40, lerp(.66, .62, u), 0]; }
      if (t < SNATCH) return null;                                                               // drawn in Benny's hands
      if (t < SNATCH + .3) { const u = Ease.io((t - SNATCH) / .3), [px, py] = pawW('present'); return [lerp(BNX + 30, px, u), lerp(GROUND - 128, py - 30, u) - Math.sin(u * Math.PI) * 50, .62, u * 30]; }
      return null;                                                                               // tucked into his vest
    }
    return r;
  }
  function drawItem(name, at, t, o = {}) {
    if (!at) return '';
    const [x, y, k, rot] = at;
    if (name === 'pebble') return PROP.smileyPebble6({ x, y, s: k, rot, sparkle: o.sparkle || 0 });
    if (name === 'visor') return PROP.luckyVisor6({ x, y, s: k, rot });
    return PROP.guidebook6({ x, y, s: k, rot, open: o.open || 0, page: 'step1', flip: o.flip || 0 });
  }
  // the guidebook in Benny's hands: cover opens on the first page cue, turns to the blank page on the second
  const bookOpen = t => prog(t, PAGE1 - .05, PAGE1 + .45), bookFlip = t => prog(t, PAGE2 - .05, PAGE2 + .4);
  // the crumpled paper ball (blueprint blue)
  const paperBall = (x, y, k) => Gt(x, y, k, 0, circ(0, 0, 17, '#38587a') + `<path d="M-12 -6L-2 -2L4 -12M-4 4L8 2L12 10M-10 8L-4 4" stroke="#cfe0ee" stroke-width="2" fill="none" stroke-linecap="round"/>` + lune(0, 0, 17, 17, 330, 120, '#2a4462'));
  // Benny's plan (IDEA #9): the crumpled ball from his cap, smoothed out, the items popping in, the sums
  // Benny holding the plan low in front of him (clear of his mouth): rig-local hands and the sheet
  const planHold = (q, t) => { q.handN = [58, -100]; q.handF = [-16, -102]; q.holdN = PROP.berryPlan6(Object.assign({ x: 20, y: -92, s: .4, rot: -3 }, planState(t))); };
  const planState = t => ({ unfold: prog(t, CR2 - .05, CR2 + 1.4, Ease.out), items: clamp(prog(t, POPS[0] - .1, POPS[0] + .25) + prog(t, POPS[1] - .1, POPS[1] + .25) + prog(t, POPS[2] - .1, POPS[2] + .25), 0, 3), sums: prog(t, wSell14 - .1, wTen14b + .2, Ease.lin), glow: env(t, SPK11 - .2, SPK11 + 1.4, .3, .6) + env(t, TING14 - .05, TING14 + 1, .1, .6) * .8 });

  // ───────── each character over Act One ─────────
  function felixA(t) {
    const fp = felixPlan(t), q = { x: FXA, y: GROUND, f: -1, pose: fp.pose, mood: fp.mood, tilt: fp.tilt, look: [.5, 0] };
    const lm = lookMap(t, CASTX, { felix: -1 });
    q.look = speakerAt(t) && speakerAt(t) !== 'FELIX' ? lm.felix : [.45, .05];
    if (fp.hold) q.look = [.5, -.35];
    if (t > A16 && t < A17) q.look = [.2, -.6];                                                 // rolls his eyes at the dream
    if (fp.sweat) q.sweat = fp.sweat;
    if (fp.shudder) q.shudder = fp.shudder;
    q.tailA = Math.sin(t * 2.1) * 6;
    let dy = -hop(t, wSeed4 - .05, .35, 8) - hop(t, w500_15 - .05, .35, 10);
    if (t > GASP - .05 && t < GASP + .5) { const k = hopK(t, GASP, 12); dy += k.dy; q.look = [-.9, 0]; q.mood = 'shock'; }
    return A('felix', t, Object.assign(q, { y: q.y + dy }));
  }
  function bennyA(t) {
    const q = { x: BNX, y: GROUND, s: .95, f: 1, pose: 'idle', mood: 'happy', look: lookMap(t, CASTX).benny };
    let hk = { sx: 1, sy: 1, dy: 0 }; const H = (t0, h = 12) => { const k = hopK(t, t0, h); if (k.dy || k.sx !== 1) hk = k; };
    const sp = speakerAt(t);
    if (t < A01) { q.mood = t > ITEM_IN.visor ? 'surprised' : 'happy'; q.look = [.7, -.2]; }
    else if (t < A03) { q.mood = 'surprised'; q.look = [.8, -.45]; }
    else if (t < A06) { q.mood = 'happy'; }
    else if (t < A07) { q.mood = 'surprised'; q.look = [.8, -.5]; }
    else if (t < SNATCH) {                                                                        // the guidebook in his hands
      q.handN = [48, -128]; q.handF = [-8, -130];
      q.holdN = PROP.guidebook6({ x: 22, y: -140, s: .62, open: bookOpen(t), page: 'step1', flip: bookFlip(t) });
      q.look = [.15, .6]; q.mood = 'happy';
      if (t > wThere - .2) { q.look = t < wNo + .1 ? [.2, .5] : [.6, -.1]; q.lids = .45; q.mood = 'skeptic'; }
    }
    else if (t < A10) { q.pose = 'shrug'; q.mood = 'skeptic'; q.lids = .35; q.look = [.7, -.1]; if (t < SNATCH + .4) { q.mood = 'surprised'; q.lids = 0; } }
    else if (t < A11) { q.f = -1; q.look = [.6, 0]; q.mood = 'surprised'; }                          // turns to Hazel
    else if (t < CR2 - .1) {                                                                      // into the cap: the crumpled ball
      q.mood = 'excited'; q.look = [.2, -.3]; H(CR1 - .05, 8);
      const up = prog(t, A11, CR1 - .2, Ease.io), dn = prog(t, CR1 + .15, CR2 - .2, Ease.io);
      q.handN = [lerp(lerp(56, 30, up), 52, dn), lerp(lerp(-80, -266, up), -150, dn)];
      if (t > CR1 - .02) { q.holdN = paperBall(q.handN[0], q.handN[1] - 6, 1); q.look = [.3, .3]; }
    }
    else if (t < wTen14 - .2) { planHold(q, t); q.mood = 'excited'; q.look = [.1, .5]; H(wBerry - .05, 12); if (t > A12 + .6) q.look = lookMap(t, CASTX).benny; if (sp === 'BENNY') q.look = [.5, .1]; }
    else if (t < wSell14 - .3) { q.pose = 'fingers'; q.n = 5; q.mood = 'excited'; q.look = [.4, -.1]; }
    else if (t < wIf - .15) { q.pose = 'fingers'; q.n = 1; q.mood = 'happy'; q.look = [.4, -.1]; }
    else if (t < A15) { planHold(q, t); q.mood = 'excited'; q.look = [.3, .4]; H(wTen14b - .05, 12); if (t > TING14B) q.look = [.6, -.1]; }
    else if (t < A16) { planHold(q, t); q.mood = t > wRound ? 'worried' : 'surprised'; q.wilt = .3 * prog(t, wRound, wRound + .6) * (1 - prog(t, wAnd15, A16)); q.look = [.7, -.15]; }
    else if (t < POP17) {                                                                         // the dream
      q.dreamy = 1; q.mood = 'joy'; q.look = [.5, -.8]; q.coinEyes = .85 * prog(t, wGold16 - .1, wGold16 + .3) * (1 - prog(t, POP17 - .2, POP17));
    }
    else if (t < wEasy - .15) { q.mood = 'surprised'; H(POP17 - .02, 14); q.look = t < wRight + .3 ? [-.7, 0] : t < wTen18 - .1 ? [.8, -.1] : [-.6, .1]; if (t > wRight + .3) q.mood = 'worried'; }
    else if (t < wFive18 - .2) { q.mood = 'worried'; q.look = t < wHard - .1 ? [.85, -.1] : [-.8, -.05]; }
    else if (t < wCant - .15) { q.mood = 'worried'; q.handN = [50, -130]; q.holdN = PROP.coinPouch5({ x: 50, y: -118, s: .8, coins: 5 }); q.look = [.25, .55]; }
    else if (t < A19) { q.pose = 'shrug'; q.mood = 'worried'; q.wilt = .35 * prog(t, wCant, wCant + .5); q.look = [0, 0]; }
    else if (t < A20B - .1) { q.mood = 'happy'; q.look = lookMap(t, CASTX).benny; if (sp === 'SAMMY') q.look = [-.6, .1]; if (sp === 'HAZEL') q.look = [-.9, 0]; }
    else if (t < GASP - .05) {                                                                    // his pouch: Grandpa's coins
      q.handN = [50, -130]; q.holdN = PROP.coinPouch5({ x: 50, y: -118, s: .8, coins: 5 }); q.look = [.25, .55]; q.mood = 'happy'; q.lids = .25;
    }
    else if (t < A23) { q.look = [-.9, -.05]; q.mood = 'surprised'; H(GASP, 16); if (t > GASP + .8) q.mood = 'happy'; }
    else if (t < A24 + .2) {                                                                      // "A HIDDEN price tag? Where?" (rummages)
      q.mood = 'surprised'; H(wHid23 - .05, 14); q.look = [-.6, -.1];
      const go = prog(t, wWhere - .45, wWhere - .05, Ease.io), back = prog(t, A24 - .2, A24 + .2, Ease.io);
      q.x = BNX + 100 * go - 100 * back;
      if (go > 0 && back < 1) { q.pose = 'reach'; q.look = [.8, .5]; q.mood = 'surprised'; }
    }
    else if (t < A27) { q.look = lookMap(t, CASTX).benny; q.mood = t > wSheet24 ? 'surprised' : 'happy'; if (speakerAt(t) === 'GRANDPA') q.look = [-.9, -.1]; }
    else { q.mood = 'joy'; q.look = t > ZIP2 ? [-.5, -.2] : [-.6, -.5]; }
    return A('benny', t, Object.assign(q, { y: q.y + hk.dy, sx: hk.sx, sy: hk.sy }));
  }
  // Sammy: flutters down; deadpan; the pebble expert (hovers over it); "It's Grandpa's, entrusted!"; "A sheet?"; the cape
  const SM_HOVER = [PED[0] - 24, PED_TOP - 58];
  function sammyA(t) {
    const q = { x: SMX, y: GROUND, s: 1, f: 1, pose: 'stand', mood: 'happy', coin: false, look: lookMap(t, CASTX).sammy };
    let hk = { sx: 1, sy: 1, dy: 0 }; const H = (t0, h = 10) => { const k = hopK(t, t0, h); if (k.dy || k.sx !== 1) hk = k; };
    if (t < FLUT + .85) {                                                                         // flutters down into place
      const u = Ease.out(clamp((t - (FLUT - .3)) / 1.15)); q.x = lerp(980, SMX, u); q.y = lerp(560, GROUND, u); q.pose = u < 1 ? 'hover' : 'stand'; q.mood = 'excited';
    } else if (t < A03) { q.mood = t > A02 ? 'think' : 'wonder'; q.look = [.8, -.4]; }
    else if (t < A05) { q.mood = 'think'; q.look = [.8, -.2]; if (t > wFace - .1 && t < A04) q.pose = 'present'; }       // "a pebble with a face drawn on it."
    else if (t < En('a05') + .5) {                                                                // the pebble expert
      const up = Ease.io(prog(t, wMr + .25, wKnow + .1)), dn = Ease.io(prog(t, wIm - .2, wExpert + .5));
      q.x = lerp(SMX, SM_HOVER[0], up * (1 - dn)); q.y = lerp(GROUND, SM_HOVER[1], up * (1 - dn)) + Math.sin(t * 5) * 4 * up * (1 - dn);
      q.pose = up > .02 && dn < .98 ? 'hover' : 'stand'; q.mood = 'think'; q.look = up > .5 && dn < .2 ? [.2, .9] : [.8, -.2];
      if (t > wIm - .2) { q.mood = 'happy'; q.pose = dn < .98 ? 'hover' : 'present'; q.puff = 1; q.look = [.7, -.1]; }
    }
    else if (t < A12) { q.mood = t > A08 && t < A10 ? 'think' : 'happy'; }
    else if (t < A15) { q.mood = 'excited'; q.look = [.7, -.35]; H(TING14 - .05, 8); }
    else if (t < A16) { q.mood = 'worried'; }
    else if (t < A17) { q.mood = 'wonder'; q.look = [.6, -.6]; }
    else if (t < A20) { q.mood = 'happy'; }
    else if (t < A20B) {                                                                          // "It's Grandpa's, entrusted!"
      q.mood = 'excited'; q.look = [.7, -.1]; H(wGpa - .05, 14); if (t > wEntr - .15) { q.pose = 'raise'; q.mood = 'joy'; }
    }
    else if (t < GASP - .05) { q.mood = 'happy'; q.look = [.7, .2]; }
    else if (t < A22) { const k = prog(t, GASP, GASP + .9); q.y = GROUND - Math.sin(k * Math.PI) * 60; q.pose = k > 0 && k < 1 ? 'hover' : 'stand'; q.mood = 'wonder'; q.look = [-.9, 0]; q.f = -1; }
    else if (t < A25) { q.f = -1; q.look = [.7, -.1]; q.mood = t > wSheet24 ? 'think' : 'happy'; H(wSammy24 + .02, 14); }
    else if (t < A27) { q.f = -1; q.mood = 'think'; q.tilt = t < A26 ? 12 : 6; q.look = [.7, -.2]; }
    else {                                                                                        // zips off and comes back with a sheet for a cape
      const out = prog(t, ZIP1 - .1, ZIP1 + .45, Ease.in), back = prog(t, ZIP2 - .2, ZIP2 + .5, Ease.out);
      q.pose = out > 0 && back < 1 ? 'fly' : (back >= 1 ? 'hover' : 'stand'); q.mood = back > 0 ? 'joy' : 'excited';
      if (back <= 0) { q.x = SMX - out * 900; q.y = GROUND - out * 500; q.f = -1; }
      else { q.x = lerp(SMX - 900, SMX, back); q.y = lerp(GROUND - 500, GROUND - 90, back) + Math.sin(t * 5) * 6; q.f = 1; q.cape = 1; q.look = [.3, .2]; }
    }
    return A('sammy', t, Object.assign(q, { y: q.y + hk.dy, sx: hk.sx, sy: hk.sy }));
  }
  function hazelA(t) {
    const q = { x: HZX, y: GROUND + 2, f: 1, pose: 'clip', mood: 'happy', look: lookMap(t, CASTX).hazel };
    if (t < A00 + 1.5) { const u = prog(t, A00 - .2, A00 + 1.3, Ease.out); q.x = lerp(150, HZX, u); if (u < 1) { q.pose = 'walk'; q.hop = ((t - A00) * 2.6) % 1; q.hopH = 26; } q.look = [.6, 0]; }
    else if (t < A10) { q.mood = t > wThere && t < A10 ? 'rueful' : 'happy'; }
    else if (t < A11) { q.pose = 'tap'; q.mood = 'bright'; q.look = [.8, 0]; }                    // "Benny, didn't you have your own idea?"
    else if (t < A15) { q.mood = 'bright'; q.look = [.8, -.25]; }
    else if (t < A16) { q.mood = 'worried'; }
    else if (t < A17) { q.mood = 'rueful'; q.look = [.8, -.2]; }
    else if (t < A18) { q.pose = 'tap'; q.mood = 'determined'; q.look = [.8, 0]; }                // "Benny."
    else if (t < A19) { q.mood = 'worried'; q.look = [.8, 0]; }
    else if (t < A20) {                                                                           // "That's a trade-off! Like my seeds and my costume."
      q.pose = t < wLike - .1 ? 'point' : 'clip'; q.mood = 'bright'; q.look = t > wLike ? [-.5, -.7] : [.8, 0];
    }
    else if (t < GASP - .05) { q.mood = 'happy'; }
    else if (t < A22) { q.pose = t < GASP + .9 ? 'gasp' : 'clip'; q.mood = 'gasp'; q.f = -1; q.look = [.8, 0]; q.jump = Math.sin(clamp((t - GASP) / .5) * Math.PI) * 30; if (t > GASP + .9) q.mood = 'happy'; }
    else if (t < A27) { q.f = -1; q.look = [.7, -.1]; q.mood = t > A24 ? 'bright' : 'wonder'; if (speakerAt(t) === 'BENNY') { q.f = 1; q.look = [.8, 0]; } }
    else { q.mood = 'joy'; q.f = 1; q.look = t > ZIP2 ? [.5, -.2] : [-.2, -.6]; }
    return A('hazel', t, q);
  }
  function grandpaA(t) {
    if (t < A21) return '';
    const q = { x: GPX, y: GPY, s: GPS, f: 1, pose: 'idle', smile: .6, look: [.8, 0] };
    if (t < GASP) { q.closed = 0; q.headDy = Math.sin(clamp((t - RUSTLE) / .6) * Math.PI) * -6; }
    if (speakerAt(t) === 'GRANDPA') q.look = [.9, -.05];
    if (t > A24 - .1 && t < A25) q.look = [.95, .1];                                            // "Sammy."
    if (t > A26 - .1) { q.smile = 1; q.happy = 1; q.closed = t > A26 + .3 && t < A27 + .4 ? 1 : 0; }
    if (t > A27) q.look = t > ZIP2 ? [.9, -.2] : [.6, -.6];
    return A('grandpa', t, q);
  }
  // the whole square in Act One (world). o.noCast: draw only the set pieces
  function actProps(t) {
    let s = cartAt(t, CART[0], 0);
    const ghost = env(t, GHOST - .25, GHOST + 1.1, .3, .6) * .8;
    s += kit(t, { ang: 14, swing: (t > RUMMAGE - .2 && t < RUMMAGE + 2 ? Math.sin((t - RUMMAGE) * 8) * 8 * Math.exp(-(t - RUMMAGE)) : 0), ghost });
    // the pedestal; the cushion lifts when Benny rummages under it
    const lift = env(t, wWhere - .1, A24 + .1, .25, .3);
    s += pedestal(t, { smooth: prog(t, VELV - .25, VELV + .5) });
    const fp = felixPlan(t);
    const it = ['visor', 'pebble', 'book'].map(n => drawItem(n, n === 'book' && t >= A07 ? itemAt(n, t, fp) : (fp.hold === n ? null : itemAt(n, t, fp)), t, { sparkle: n === 'pebble' ? env(t, GLINT - .05, GLINT + .5, .1, .3) : 0 }));
    s += lift > 0 ? Gt(Math.sin(t * 30) * 3 * lift, -lift * 14, 1, 0, it.join('')) : it.join('');
    if (t > SPK_A0 - .1 && t < SPK_A0 + 1.2) s += FX.sparkles(t, PED[0], PED_TOP - 30, 90, 5, 71, '#fff3c4');
    return s;
  }
  function actCast(t) {
    const fp = felixPlan(t);
    let s = grandpaA(t) + hazelA(t) + bennyA(t) + felixA(t) + sammyA(t);
    // what Felix holds (in his paw)
    if (fp.hold) s += drawItem(fp.hold, itemAt(fp.hold, t, fp), t, { sparkle: fp.hold === 'pebble' ? env(t, SPK_A1 - .05, SPK_A1 + .6, .1, .3) + env(t, GLINT - .05, GLINT + .5, .1, .3) : 0 });
    if (fp.hold === 'visor' && t > TING6 - .05 && t < TING6 + .6) { const [x, y] = pawW(fp.pose); s += FX.star(x - 10, y - 30, 26 * env(t, TING6 - .05, TING6 + .6, .1, .4), 1); }
    if (fp.hold === 'book' && t > SPK6 - .1 && t < SPK6 + 1) { const [x, y] = pawW(fp.pose); s += FX.sparkles(t, x, y - 40, 60, 5, 73, '#fff3c4'); }
    if (fp.hold === 'pebble' && t > SPK_A1 - .1 && t < SPK_A1 + 1) { const [x, y] = pawW(fp.pose); s += FX.sparkles(t, x, y - 18, 50, 4, 75, '#fff3c4'); }
    if (t > SNATCH + .25 && t < SNATCH + 1) s += FX.dust(t, SNATCH + .25, FXA - 20, GROUND - 120, 5, 83);
    return s;
  }
  const actScene = (t, c, extra = '') => sqW(t, c, actProps(t) + actCast(t) + extra);

  // A1 (a00): wide. The act card; Sammy flutters down, Hazel scampers up; Felix smooths the velvet on his little
  // display pedestal, and the kit's treasures hop out onto it
  cutG(A00, t => ({ svg: actScene(t, kf(t, [[A00, [980, 770, 1.32]], [A01, [990, 778, 1.4]]], Ease.sine)) + `<g transform="translate(0 -150)">${FX.segCard('Act One', 'Two Roads, Five Coins', prog(t, A00 + .5, A01 + .1, Ease.lin))}</g>` }));
  // A2 (a01): Felix, reverent: "Inside: one genuine Money Tree seed!" (he lifts it, holds it up high)
  cutV(A01, t => actScene(t, kf(t, [[A01, [1270, 805, 2.5]], [A02, [1272, 800, 2.62]]], Ease.sine)));
  // A3 (a02): the "seed": close on Felix's paw: a smiley-face pebble. A glint. He sets it down on the velvet (clack)
  cutV(A02, t => actScene(t, kf(t, [[A02, [1150, 815, 3.5]], [CLACK - .5, [1150, 812, 3.6]], [CLACK + .1, [1110, 830, 3.5]], [A03, [1106, 832, 3.5]]], Ease.io)));
  // A4 (a03-a04): Sammy, deadpan: "That's a pebble with a face drawn on it." Felix: "It's a SEED."
  cutG(A03, t => actScene(t, kf(t, [[A03, [1050, 835, 1.9]], [A05, [1054, 830, 1.98]]], Ease.sine)));
  // A5 (a05): the pebble expert flutters up over the display for a closer look; "I'm kind of an expert."
  cutG(A05, t => actScene(t, kf(t, [[A05, [1054, 830, 1.98]], [wKnow, [1060, 800, 2.1]], [wIm, [1060, 805, 2.1]], [A06, [1056, 826, 2.0]]], Ease.io)));
  // A6 (a06): "One golden Lucky Visor! And the famous guidebook, How to Get Rich Quick!" (Benny, dazzled)
  cutG(A06, t => actScene(t, kf(t, [[A06, [1080, 812, 1.95]], [A07, [1084, 806, 2.05]]], Ease.sine)));

  // ───────── inserts (screen space) ─────────
  // Benny's green hands holding something at the bottom edge of an insert (arms rising from below the frame)
  const BN_HAND = '#b0d184', BN_HAND_DK = '#93b86a', BN_ARM = '#5f8a3a';
  // Benny's hands holding something up in an insert: hands() goes behind the object (arms rising from below the
  // frame, the mitts peeking out at its sides), thumbs() on top (a thumb over each edge)
  function handsBehind(xl, xr, y, r = 70) {
    const arm = (x, bx) => `<path d="M${f1(bx - r * .62)} 1120Q${f1(bx - r * .62)} ${f1(y + 140)} ${f1(x - r * .6)} ${f1(y + r * .2)}L${f1(x + r * .6)} ${f1(y + r * .2)}Q${f1(bx + r * .62)} ${f1(y + 160)} ${f1(bx + r * .62)} 1120Z" fill="${BN_ARM}"/>`;
    const mitt = x => circ(x, y, r, BN_HAND) + lune(x, y, r, r, 330, 100, BN_HAND_DK) + lune(x, y, r * .94, r * .94, 170, 270, '#c6e0a2');
    return arm(xl - r * .3, xl - r * .9) + arm(xr + r * .3, xr + r * .9) + mitt(xl - r * .3) + mitt(xr + r * .3);
  }
  function thumbs(xl, xr, y, r = 70) {
    const th = (x, sd) => `<g transform="translate(${f1(x)} ${f1(y - r * .25)}) rotate(${sd * 24})"><ellipse rx="${f1(r * .3)}" ry="${f1(r * .52)}" fill="${BN_HAND}"/><ellipse cx="${f1(sd * r * .08)}" cy="${f1(r * .1)}" rx="${f1(r * .22)}" ry="${f1(r * .36)}" fill="${BN_HAND_DK}" opacity=".35"/><ellipse cx="${f1(-sd * r * .06)}" cy="${f1(-r * .3)}" rx="${f1(r * .14)}" ry="${f1(r * .12)}" fill="#c6e0a2"/></g>`;
    return th(xl + r * .12, -1) + th(xr - r * .12, 1);
  }
  // A7a (a07-a08): the guidebook in Benny's hands (his view): the cover opens. STEP 1: SELL THIS KIT TO TWO FRIENDS.
  // He turns the page: nothing. (the ground of the square, soft, below)
  const A7B = PAGE2 + .45;
  cutG(A07, t => {
    let s = sqW(t, [640, 1010, 2.0], '');
    const k = prog(t, A07, A07 + .45, Ease.out), bob = Math.sin(t * 1.8) * 6, BS = 4.4;
    const bx = 960, by = lerp(1300, 520, k) + bob;
    s += `<ellipse cx="${bx + 20}" cy="${by + 300}" rx="260" ry="40" fill="${SH}" opacity=".12"/>`;
    const hy = by + 20 * BS;
    s += handsBehind(bx - 44 * BS, bx + 44 * BS, hy);
    s += PROP.guidebook6({ x: bx, y: by, s: BS, rot: -2 + Math.sin(t * 1.3), open: bookOpen(t), page: 'step1', flip: bookFlip(t) });
    s += thumbs(bx - 44 * BS, bx + 44 * BS, hy);
    return s;
  });
  // A7b (a08 end-a09): "There's no step two." Felix snatches it back: "That's the advanced edition."
  cutG(A7B, t => actScene(t, kf(t, [[A7B, [1080, 812, 1.95]], [A10, [1084, 806, 2.02]]], Ease.sine)));
  // A9 (a10-a11): Hazel: "Benny, didn't you have your own idea?" Benny whips off his cap: a crumpled ball of paper
  const A10I = CR2 + .35;
  cutG(A10, t => actScene(t, kf(t, [[A10, [668, 832, 2.0]], [A10I, [672, 826, 2.06]]], Ease.sine)));
  // A10: the insert: IDEA #9, smoothed out in his hands (a glow on the sparkle)
  function planInsert(t, inner = '') {
    let s = sqW(t, [640, 1010, 2.0], '');
    const PS = 3.15, px = 960, py = 520 + Math.sin(t * 1.6) * 5, st = planState(t);
    s += `<ellipse cx="${px + 20}" cy="${py + 330}" rx="420" ry="46" fill="${SH}" opacity=".12"/>`;
    const hw = 150 * PS * (.55 + .45 * st.unfold), hy = py + 40 * PS;
    s += handsBehind(px - hw, px + hw, hy);
    s += PROP.berryPlan6(Object.assign({ x: px, y: py, s: PS * (.55 + .45 * Math.max(st.unfold, .0)), rot: -1.5 + Math.sin(t * 1.1) * .8 }, st));
    s += thumbs(px - hw, px + hw, hy);
    return s + inner;
  }
  cutG(A10I, t => planInsert(t, t > SPK11 - .1 && t < SPK11 + 1.4 ? FX.sparkles(t, 960, 480, 420, 9, 77, '#fff3c4') : ''));
  // A11 (a12): Benny, lit up: "Benny's Berry-ade! I build the stand and the Squeeze-o-Matic from scrap wood."
  cutG(A12, t => actScene(t, kf(t, [[A12, [840, 800, 3.0]], [A13, [840, 796, 3.12]]], Ease.sine)));
  // A12 (a13): the plan: the basket of berries, the jar of honey, ten acorn cups pop onto it as he says them
  cutG(A13, t => planInsert(t, POPS.map((p, i) => t > p - .05 && t < p + .8 ? FX.star(960 + 3.15 * [40, 82, 124][i], 520 - 3.15 * 8 - 60, 30 * env(t, p - .05, p + .8, .1, .5), 1) : '').join('')));
  // A13 (a14): "That's ten cups of berry-ade. I sell each cup for one coin..." (counting on his fingers)
  const A14I = wSell14 - .35;
  cutG(A14, t => actScene(t, kf(t, [[A14, [840, 800, 3.0]], [A14I, [840, 796, 3.1]]], Ease.sine)));
  // A14 (a14-a14b): the sums write themselves: 10 CUPS x 1 COIN = 10 COINS (if every cup sells); ting; two chalk
  // strokes underline the answer; ting
  cutG(A14I, t => {
    let s = planInsert(t);
    const PS = 3.15, px = 960, py = 520 + Math.sin(t * 1.6) * 5;
    const u1 = prog(t, CH1 - .05, CH1 + .3, Ease.out), u2 = prog(t, CH2 - .05, CH2 + .3, Ease.out);
    // a chalk ring around the answer, in two strokes (the two chalk cues)
    const ex = px + 98 * PS, ey = py + 66 * PS, erx = 31 * PS, ery = 11 * PS;
    const arc = (a0, a1) => { let d = ''; for (let i = 0; i <= 16; i++) { const a = a0 + (a1 - a0) * i / 16; d += (i ? 'L' : 'M') + f1(ex + Math.cos(a) * erx) + ' ' + f1(ey + Math.sin(a) * ery); } return d; };
    if (u1 > 0) s += `<path d="${arc(Math.PI * .95, Math.PI * (.95 + 1.05 * u1))}" stroke="#fff3c4" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>`;
    if (u2 > 0) s += `<path d="${arc(Math.PI * 2, Math.PI * (2 + 1.1 * u2))}" stroke="#fff3c4" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>`;
    [TING14, TING14B].forEach(T => { const k = env(t, T - .05, T + .7, .1, .45); if (k > 0) s += FX.star(px + 150 * PS - 30, py + 60 * PS, 34 * k, k); });
    return s;
  });
  // A15a (a15): Felix scoffs: "Ten? Ten is a rounding error!"
  const A15I = wMy15 - .2;
  cutG(A15, t => actScene(t, kf(t, [[A15, [1080, 812, 1.95]], [A15I, [1084, 806, 2.02]]], Ease.sine)));
  // A15b: "My kit says five HUNDRED! And your stand means..." (a shudder runs to the tip of his tail) "...work."
  cutV(A15I, t => actScene(t, kf(t, [[A15I, [1290, 800, 2.4]], [wAnd15, [1290, 800, 2.45]], [A16, [1296, 808, 2.7]]], Ease.sine)));
  // A16 (a16): Benny, dreamy: "Five hundred coins... I could build a GOLDEN Squeeze-o-Matic. With a cup holder. For
  // the cups." (the dream puffs up beside him on the glitter)
  const DREAM = { x: 1090, y: 292, s: 1.32 };
  function dream(t, d = DREAM, p = 1) {
    if (p <= 0) return '';
    let s = E6.dreamBubble({ x: d.x, y: d.y, s: d.s, p, tail: d.tail || [-190, 200], t });
    // the cup holder (on "cup holder"): a gold ring on the machine's side with an acorn cup popping into it
    const ch = prog(t, wHolder - .25, wHolder + .2, Ease.back), cu = prog(t, wCups16 - .2, wCups16 + .2, Ease.back);
    if (ch > 0) {
      const k = d.s * Ease.back(p), hx = d.x + k * 118, hy = d.y + k * 40;
      s += Gt(hx, hy, k * ch, 0, `<path d="M-30 0H0" stroke="${PAL.goldDk}" stroke-width="6"/>` + `<ellipse cx="14" cy="0" rx="26" ry="10" fill="none" stroke="${PAL.gold}" stroke-width="7"/>` + (cu > 0 ? Gt(14, 0, cu, 0, PROP.acornCup6({ fill: 1, gold: true })) : ''));
    }
    if (t > SPK16 - .1 && t < BLING16 + 1.4) s += FX.sparkles(t, d.x, d.y, 160 * d.s, 7, 79, '#fff3c4');
    return s;
  }
  const dreamP = t => prog(t, GLIT - .1, GLIT + .7) * (1 - prog(t, POP17 - .05, POP17 + .05));
  cutG(A16, t => actScene(t, kf(t, [[A16, [880, 770, 2.1]], [A16B, [884, 764, 2.2]]], Ease.sine)) + dream(t, DREAM, dreamP(t)));
  // A17 (a16b): into the dream: the golden Squeeze-o-Matic (bling)
  cutG(A16B, t => {
    const k = prog(t, A16B, A16B + 1.2, Ease.io);
    let s = actScene(t, kf(t, [[A16B, [1040, 700, 2.8]], [A17, [1036, 704, 2.9]]], Ease.sine));
    const d = { x: lerp(1060, 1120, k), y: lerp(330, 380, k), s: lerp(1.5, 1.9, k), tail: [-300, 240] };
    s += dream(t, d, dreamP(t));
    if (t > BLING16 - .05 && t < BLING16 + .9) s += FX.star(d.x + 60, d.y - 120, 50 * env(t, BLING16 - .05, BLING16 + .9, .1, .5), 1);
    return s;
  });
  // A18 (a17-a18): Hazel: "Benny." The dream pops. "Right. Five hundred... or ten."
  const A19I = wEasy - .3;
  function popPuff(t, x, y, r) { const k = prog(t, POP17 - .02, POP17 + .45, Ease.out); if (k <= 0 || k >= 1) return ''; let s = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; s += circ(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * .7, 16 * (1 - k) + 3, '#fff8e6', `opacity="${f2(1 - k)}"`); } return s; }
  cutG(A17, t => {
    const c = kf(t, [[A17, [668, 822, 2.0]], [A19I, [672, 818, 2.06]]], Ease.sine);
    const [bx, by] = scr(c, BNX + 170, GROUND - 380);
    let s = actScene(t, c);
    const p = dreamP(t);
    if (p > 0) s += dream(t, { x: bx, y: by, s: .72, tail: [-180, 190] }, p);
    return s + popPuff(t, bx, by, 190);
  });
  // A19 (a18): torn: "Easy money... or hard work. And I've only got five coins. I can't do both."
  cutG(A19I, t => {
    const c = kf(t, [[A19I, [840, 800, 3.05]], [A18B, [840, 796, 3.15]]], Ease.sine);
    let s = actScene(t, c);
    const e = pop(t, wEasy - .1, .4), h = pop(t, wHard - .1, .4), gone = prog(t, wFive18 - .3, wFive18);
    if (e > 0) s += OP(1 - gone, pill(1440, 250, 'EASY MONEY', 52, { k: e, rot: 3, frame: PAL.plum, fill: PAL.plumDk }));
    if (h > 0) s += OP(1 - gone, pill(470, 250, 'HARD WORK', 52, { k: h, rot: -3, frame: PAL.sageDk }));
    const cr = prog(t, wFive18 - .15, wFive18 + .5, Ease.lin), cg = prog(t, A18B - .3, A18B);
    if (cr > 0) s += OP(1 - cg, coinRow(960, 190, 5, cr, 30));
    return s;
  });
  // A20 (a18b): two roads: a fork in a path, a signpost: KIT one way, STAND the other; little Benny at the fork
  // looks down one (the kit glitters), then the other (the blueprint rustles)
  cutG(A18B, t => {
    let s = sqW(t, [960, 700, 1.25], actProps(t) + actCast(t));
    const k = prog(t, A18B, A18B + .5, Ease.out), RS = 3.3;
    s += `<g transform="translate(960 540) scale(${f2(popScale(k))}) translate(-960 -540)">`;
    s += fl(rr(960 - 210 * RS - 16 + 10, 540 - 130 * RS - 16 + 14, 420 * RS + 32, 260 * RS + 32, 30), SH, 'opacity=".2"') + fl(rr(960 - 210 * RS - 16, 540 - 130 * RS - 16, 420 * RS + 32, 260 * RS + 32, 30), BROWN);
    const hl = t > CRUM18 - .1 ? 2 : t > BLING18 - .1 ? 1 : 0;
    s += E6.twoRoads({ x: 960, y: 540, s: RS, p: prog(t, A18B + .1, A18B + .9), labels: ['KIT', 'STAND'], hl });
    // the ends of the roads: the kit (glitter) and the blueprint (a rustle)
    const kx = 960 - 150 * RS, ky = 540 - 26 * RS, sx2 = 960 + 150 * RS, sy2 = 540 - 50 * RS;
    s += PROP.richKit({ x: kx, y: ky, s: 1.05 / .35, mini: true, t }) + (hl === 1 || (t > BLING18 && t < BLING18 + 1.2) ? FX.sparkles(t, kx, ky - 110, 150, 7, 81, '#fff3c4') : '');
    const rus = t > CRUM18 - .05 && t < CRUM18 + .6 ? Math.sin((t - CRUM18) * 40) * 4 : 0;
    s += PROP.berryPlan6({ x: sx2, y: sy2, s: .95, rot: 6 + rus, unfold: 1, items: 3, sums: 1 });
    // little Benny at the fork: looks one way, then the other
    const lkL = t > BLING18 - .2 && t < CRUM18 - .2, lkR = t >= CRUM18 - .2;
    s += A('benny', t, { x: 960, y: 540 + 112 * RS, s: .72, f: lkR ? 1 : -1, mood: 'worried', look: lkL || lkR ? [.8, -.3] : [0, 0], talk: 0 });
    s += `</g>`;
    return s;
  });
  // A21 (a19-a19b): Hazel: "That's a trade-off! Like my seeds and my costume." (her memory: the balance tips between
  // the seed packet and the costume; the costume glitters)
  cutG(A19, t => {
    const c = kf(t, [[A19, [585, 830, 2.4]], [A20, [582, 826, 2.5]]], Ease.sine);
    let s = actScene(t, c);
    const mp = prog(t, wLike - .1, wLike + .6) * (1 - prog(t, A20 - .35, A20 - .05));
    if (mp > 0) {
      const tip = lerp(0, -.8, prog(t, wCost19 - .6, wCost19 + .2, Ease.io)) + lerp(0, 1.6, prog(t, BLING19 - .2, BLING19 + .5, Ease.io));
      const inner = PROP.balance6({ x: 0, y: 140, s: 1.2, tip, t, left: PROP.seedPacket6({ y: -42, s: .8 }), right: PROP.costume6({ y: -30, s: .9 }) + (t > BLING19 - .1 && t < BLING19 + 1.2 ? star4(20, -50, 18, '#fff3c4') : '') });
      s += E6.memoryFrame({ x: 1110, y: 230, w: 540, h: 330, p: mp, inner, t });
    }
    return s;
  });
  // A23 (a20): Sammy, helpful and loud: "And it's not even really your money. It's Grandpa's, entrusted!"
  cutG(A20, t => actScene(t, kf(t, [[A20, [700, 860, 2.5]], [A20B, [704, 852, 2.62]]], Ease.sine)));
  // A24 (a20b-a21): Benny looks at his pouch: Grandpa's coins (the golden memory: Grandpa setting five coins in his
  // hands). The camera eases back: Grandpa is already here. Nobody saw him come. Everyone jumps
  function memoryGrandpa(t) {
    let g = fl('M-280 190H280V120Q0 90 -280 120Z', '#cfe3b0');
    g += A('grandpa', t, { x: -190, y: 165, s: .55, f: 1, pose: 'reach', smile: 1, look: [.8, 0], talk: 0 });
    g += A('benny', t, { x: 170, y: 165, s: .78, f: -1, pose: 'pray', mood: 'joy', look: [.5, -.2], talk: 0 });
    const k = prog(t, A20B + .5, A20B + 1.4);
    for (let i = 0; i < 5; i++) g += coin(lerp(60, 140, i / 4), lerp(-40, 20, k) - Math.sin(k * Math.PI) * 30 + (i % 2) * 6, 13, { glow: .5 });
    return g;
  }
  cutG(A20B, t => {
    const c = kf(t, [[A20B, [840, 810, 3.05]], [RUSTLE - .1, [840, 810, 3.12]], [GASP - .05, [650, 790, 1.45]], [A22, [640, 792, 1.5]]], Ease.io);
    let s = actScene(t, c);
    if (t > GLINT20 - .05 && t < GLINT20 + .6) { const [x, y] = scr(c, BNX + 50 * .95, GROUND - 130 * .95); s += FX.star(x, y - 30, 30 * env(t, GLINT20 - .05, GLINT20 + .6, .1, .4), 1); }
    const mp = prog(t, GLINT20, GLINT20 + .6) * (1 - prog(t, RUSTLE - .35, RUSTLE - .05));
    if (mp > 0) s += E6.memoryFrame({ x: 1420, y: 340, w: 600, h: 380, p: mp, inner: memoryGrandpa(t), t });
    return s;
  });
  // A26 (a22): Grandpa: "Mm-hmm. And every trade-off has a hidden price tag."
  cutG(A22, t => actScene(t, kf(t, [[A22, [370, 835, 2.25]], [A22B, [374, 831, 2.35]]], Ease.sine)));
  // A27 (a22b-a23): the kit's tag: for an instant, a faint ghost of another tag shows behind it. "A HIDDEN price tag?
  // Where?" (Benny rummages under the velvet)
  cutV(A22B, t => actScene(t, kf(t, [[A22B, [1300, 780, 2.6]], [GHOST + 1.1, [1290, 784, 2.5]], [A23 + .3, [1080, 820, 1.9]], [A24, [1076, 820, 1.95]]], Ease.io)));
  // A28 (a24): Grandpa: "Sammy. Seed Lab. And bring a sheet."
  cutG(A24, t => actScene(t, kf(t, [[A24, [372, 835, 2.3]], [A25, [376, 831, 2.4]]], Ease.sine)));
  // A29 (a25-a26): Sammy: "A sheet?" Grandpa: "You'll see." (a slow smile)
  cutG(A25, t => actScene(t, kf(t, [[A25, [500, 845, 2.1]], [A27, [504, 841, 2.2]]], Ease.sine)));
  // A30 (a27): Sammy zips off, and zips back with the sheet knotted on like a cape
  cutG(A27, t => actScene(t, kf(t, [[A27, [700, 800, 1.5]], [S00, [705, 796, 1.56]]], Ease.sine)));

})();
