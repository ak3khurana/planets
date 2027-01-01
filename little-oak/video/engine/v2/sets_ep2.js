// v2/sets_ep2.js: folk-modern art style (style 2): Episode 2 sets (sets2.js: lodge, ant colony, deals, workshop, post steps, sunset, honey shop, library at dusk).
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
'use strict';
/* Every SETS.* entry of engine/sets2.js is replaced here with the same signature, options, plate box, plate scale and
   the landmarks of the API comment at the top of sets2.js (ground lines, doors, counters, steps, the window, the tag
   hook, the puddle...). SETS.ep2 itself is NOT replaced: its plate table and scene composer call SETS.<name>() when the
   plates are drawn and on every frame, so they pick up these versions. All <defs> ids here start with "stE2"; clip-path
   ids come from uid(). Live layers use no filters and stay cheap; filters, patterns and detail live in the plates. */
if (STYLE_V2) (function () {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, pat = STYLE.pat, lune = STYLE.lune;
  const { rect, poly, fill, split, box, roof, windows, arch, tree, leaf, acorn, flame, meander, bunting, sun, cloud, tuft, flower } = GEO;
  const RR = GEO.R;
  const HAZE = '#d3e6ea';
  const far = (c, k) => mx(c, HAZE, k);
  const ink = PAL.ink;

  // ───────── shared helpers ─────────
  const lgrad = (id, stops, o = {}) => `<linearGradient id="${id}" x1="${o.x1 || 0}" y1="${o.y1 || 0}" x2="${o.x2 || 0}" y2="${o.y2 === undefined ? 1 : o.y2}"${o.user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rgrad = (id, stops, extra = '') => `<radialGradient id="${id}"${extra}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const ln = (x1, y1, x2, y2, col, w, extra = '') => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${col}" stroke-width="${w}"${extra ? ' ' + extra : ''}/>`;
  const circ = (x, y, r, c, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"${extra ? ' ' + extra : ''}/>`;
  const ell = (x, y, rx, ry, c, extra = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${extra ? ' ' + extra : ''}/>`;
  const txt = (x, y, text, size, col, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 900}" font-size="${f1(o.max ? fitSize(text, o.max, size, o.font || 'Fraunces', o.weight || 900, o.ls || 0) : size)}" fill="${col}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>${esc(text)}</text>`;
  // a disc with planar shading (shade lune lower right, lit lune upper left)
  const ball = (x, y, r, c, o = {}) => circ(x, y, r, c) + lune(x, y, r, r, o.a1 || 300, o.a2 || 120, dk(c, o.dk || .17)) + (o.lit === false ? '' : lune(x, y, r * .88, r * .88, 165, 265, lit(c, o.lk || .14)));
  // sky: a soft vertical gradient with gouache washes dragged across it
  function skyRect(id, x, y, w, h, stops, seed = 31, n = 9) {
    let s = `<defs>${lgrad(id, stops)}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    const r = RR(seed);
    for (let i = 0; i < n; i++) { const yy = y + 50 + i * (h * .62 / n) + r() * 30; s += `<rect x="${x}" y="${f1(yy)}" width="${w}" height="${f1(24 + r() * 30)}" fill="${i % 2 ? '#ffffff' : '#a9c7c2'}" opacity="${f2(.04 + r() * .05)}"/>`; }
    return s;
  }
  const GRASS = mx(mx(PAL.sageLit, PAL.sage, .55), PAL.ochreLit, .15);
  const MORNING = [[0, '#98c8df'], [.3, '#b9dcea'], [.52, '#e0ebe0'], [.7, '#f2e7ca'], [1, '#f1dfba']];
  // a hill band: flat colour, a faint dot texture and a lighter crest
  const hillBand = (d, col, o = {}) => fill(d, col) + pat(d, o.pat || 'dots', 'd', o.op || .05) + `<path d="${d}" fill="none" stroke="${lit(col, .16)}" stroke-width="7" opacity=".55"/>`;
  // a little hazed house of the hill town (for far hills): gable, tower, dome or long house
  function miniHouse(x, y, s, f, r) {
    const walls = [PAL.paper2, PAL.ochreLit, PAL.coralLit, PAL.tealLit, PAL.sageLit, PAL.roseLit];
    const roofs = [PAL.coral, PAL.teal, PAL.slate, PAL.ochre, PAL.coralDk, PAL.plum];
    const W = c => far(c, f), pick = a => a[Math.floor(r() * a.length)];
    const wall = W(pick(walls)), rc = W(pick(roofs)), win = W(PAL.slateDk);
    const kind = Math.floor(r() * 4);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    if (kind === 0 || kind === 3) { const w = 60 + r() * 26, h = 46 + r() * 24; g += box(-w / 2, 0, w, h, { col: wall, side: 18 }) + roof(kind === 3 ? 'hip' : 'gable', -w / 2, -h, w, 32 + r() * 14, { col: rc, patOp: .14, depth: 18, trim: false }) + windows(-w / 2 + 10, -h + 12, 2, 1, 11, 14, w - 42, 0, { col: win, lit: .3, litCol: W(PAL.honeyLit), seed: r() * 99 }); }
    else if (kind === 1) { const w = 30, h = 90 + r() * 40; g += box(-w / 2, 0, w, h, { col: wall, side: 10, pat: 'stripes', patOp: .1 }) + roof('cone', -w / 2, -h, w, 44, { col: rc, over: 5, finial: 'ball', fs: .6 }); }
    else { const w = 78, h = 40; g += box(-w / 2, 0, w, h, { col: wall, side: 18 }) + roof('dome', -w * .36, -h, w * .72, 30, { col: rc, over: 0, ribs: 4, finial: 'ball', fs: .5 }); }
    return g + `</g>`;
  }
  // a folk signboard: wood frame, cream board, ochre rules, plum-brown lettering
  function signBoard(x, y, w, h, text, o = {}) {
    const bg = o.bg || PAL.milk, inkc = o.ink || PAL.plumDk, size = fitSize(text, w - 40, o.size || h * .5, 'Fraunces', 800, 1.5);
    let g = fill(rect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12), o.frame || PAL.woodDk);
    g += fill(rect(x - w / 2, y - h / 2, w, h), bg) + fill(rect(x - w / 2, y + h / 2 - h * .26, w, h * .26), dk(bg, .06));
    g += fill(rect(x - w / 2 + 6, y - h / 2 + 6, w - 12, 2.5), o.trim || PAL.ochre) + fill(rect(x - w / 2 + 6, y + h / 2 - 8.5, w - 12, 2.5), o.trim || PAL.ochre);
    g += `<text x="${f1(x)}" y="${f1(y + size * .35)}" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="${f1(size)}" letter-spacing="1.5" fill="${inkc}">${esc(text)}</text>`;
    return g;
  }
  // a planar wooden crate, bottom-centre (x,y), with an optional stencilled label
  function crate(x, y, w, h, text, o = {}) {
    const c = o.col || PAL.wood;
    let g = `<g transform="translate(${f1(x)} ${f1(y)})${o.rot ? ` rotate(${o.rot})` : ''}">`;
    g += fill(rect(-w / 2, -h, w, h), c) + fill(rect(w * .18, -h, w * .32, h), dk(c, .14)) + pat(rect(-w / 2, -h, w, h), 'hstripes', 'd', .1);
    g += fill(rect(-w / 2, -h, w, 8), lit(c, .16)) + fill(rect(-w / 2, -12, w, 8), dk(c, .2)) + fill(rect(-w / 2 + 6, -h + 4, 7, h - 8), dk(c, .2)) + fill(rect(w / 2 - 13, -h + 4, 7, h - 8), dk(c, .2));
    if (text) g += fill(rect(-w * .34, -h * .66, w * .68, h * .36), lit(c, .32)) + txt(0, -h * .38, text, h * .27, o.ink || PAL.barkDk, { max: w * .6, ls: 1 });
    return g + `</g>`;
  }
  // flower on a stem
  const stemFlower = (x, y, h, r, c, o = {}) => ln(x, y, x + (o.lean || 0), y - h, PAL.mossDk, 3) + flower(x + (o.lean || 0), y - h - r * .4, r, c, { center: o.center || PAL.ochreDk });
  // reeds: tapered two-tone blades and cattails (a rush capsule on a thin stem)
  function reedBlade(x, y, h, lean, col) {
    const w = Math.max(5, h * .045), tx = x + lean, ty = y - h;
    return fill(`M${f1(x - w)} ${f1(y)}Q${f1(x + lean * .35 - w * .4)} ${f1(y - h * .55)} ${f1(tx)} ${f1(ty)}Q${f1(x + lean * .45)} ${f1(y - h * .5)} ${f1(x + .5)} ${f1(y)}Z`, lit(col, .08)) +
      fill(`M${f1(x + .5)} ${f1(y)}Q${f1(x + lean * .45)} ${f1(y - h * .5)} ${f1(tx)} ${f1(ty)}Q${f1(x + lean * .5 + w * .9)} ${f1(y - h * .48)} ${f1(x + w + 1)} ${f1(y)}Z`, dk(col, .18));
  }
  function cattail(x, y, h, lean = 0, s = 1) {
    const tx = x + lean * h * .25, ty = y - h;
    let g = `<path d="M${f1(x)} ${f1(y)}Q${f1(x + lean * h * .05)} ${f1(y - h * .6)} ${f1(tx)} ${f1(ty)}" stroke="${PAL.mossDk}" stroke-width="${f1(3.6 * s)}" fill="none"/>`;
    g += `<g transform="rotate(${f2(lean * 14)} ${f1(tx)} ${f1(ty + 30 * s)})"><rect x="${f1(tx - 9 * s)}" y="${f1(ty + 8 * s)}" width="${f1(18 * s)}" height="${f1(46 * s)}" rx="${f1(9 * s)}" fill="${PAL.bark}"/><rect x="${f1(tx)}" y="${f1(ty + 10 * s)}" width="${f1(8 * s)}" height="${f1(42 * s)}" rx="${f1(4 * s)}" fill="${PAL.barkDk}"/><rect x="${f1(tx - 6 * s)}" y="${f1(ty + 14 * s)}" width="${f1(3.5 * s)}" height="${f1(26 * s)}" rx="2" fill="${PAL.woodLit}" opacity=".5"/></g>`;
    return g;
  }
  function reeds(x, y, n, seed, hMax = 170, o = {}) {
    const r = RR(seed); let g = '';
    for (let i = 0; i < n; i++) { const xx = x + (i - n / 2) * 18 + r() * 10, h = hMax * (.55 + r() * .45), le = (r() - .5) * 60; g += reedBlade(xx, y, h, le, o.col || (i % 2 ? PAL.moss : PAL.sageDk)); }
    for (let i = 0; i < Math.ceil(n / 3); i++) g += cattail(x + (i - n / 6) * 34 + r() * 10, y, hMax * (.9 + r() * .35), (r() - .5) * .6, .9);
    return g;
  }
  // a row of grass tufts with a flower here and there
  function tufts(x0, step, y, n, s, seed, o = {}) {
    let g = ''; const r = RR(seed);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step + (i % 3) * step * .14, yy = y + (i % 2) * (o.dy || 20);
      if (o.skip && o.skip(x)) continue;
      g += tuft(x, yy, s * (.9 + r() * .25), { col: [PAL.moss, mx(PAL.sage, PAL.ochre, .25), PAL.sageDk][i % 3], seed: seed + i, n: 5 + (i % 3) });
      if (o.flowers && i % 4 === 1) g += stemFlower(x + 18, yy, 30 * s, 6 * s, [PAL.coral, PAL.ochreLit, PAL.milk, PAL.plumLit][(i >> 2) % 4]);
    }
    return g;
  }
  // cobbles: warm stone courses that grow toward the camera, tone-on-tone joints, an occasional lighter stone
  function cobbles(x0, y0, x1, y1, seed, base = mx(PAL.paper3, PAL.ochreLit, .12)) {
    const r = RR(seed);
    let g = fill(rect(x0, y0, x1 - x0, y1 - y0), base), jl = '', alt = '';
    let y = y0 + 6, j = 0;
    while (y < y1) {
      const v = clamp((y - y0) / 500), h = 11 + v * 28, w = h * 2.3;
      for (let x = x0 - (j % 2) * w / 2 - r() * 10; x < x1; x += w * (.86 + r() * .3)) {
        const d = `M${f1(x + 3)} ${f1(y + h)}Q${f1(x)} ${f1(y + h * .2)} ${f1(x + w * .3)} ${f1(y + 2)}H${f1(x + w * .7)}Q${f1(x + w)} ${f1(y + h * .2)} ${f1(x + w - 3)} ${f1(y + h)}Z`;
        if (r() < .22) alt += d; else jl += d;
      }
      y += h + 2; j++;
    }
    g += `<path d="${jl}" fill="${dk(base, .035)}"/><path d="${alt}" fill="${lit(base, .12)}"/>`;
    g += `<path d="${jl}${alt}" fill="none" stroke="${dk(base, .14)}" stroke-width="2" opacity=".7"/>`;
    return g;
  }
  // a folk lamp post (slate iron, warm lantern, acorn finial); base at (x,y)
  function lampPost(x, y, s = 1, o = {}) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    g += fill(rect(-22, -16, 44, 16), PAL.slate) + fill(rect(-22, -16, 20, 16), PAL.slateLit);
    g += fill(rect(-8, -300, 16, 286), PAL.slate) + fill(rect(-8, -300, 7, 286), PAL.slateLit);
    [-60, -200, -290].forEach(yy => g += fill(rect(-12, yy, 24, 8), PAL.slateDk));
    if (o.glow) g += circ(0, -326, 90 * o.glow, 'url(#stGlow)', `opacity="${f2(Math.min(1, .5 + o.glow * .4))}"`);
    g += fill(poly([[-26, -300], [26, -300], [32, -352], [-32, -352]]), PAL.honeyLit) + fill(poly([[0, -300], [26, -300], [32, -352], [0, -352]]), PAL.honey);
    g += ln(0, -300, 0, -352, PAL.slateDk, 4);
    g += fill(poly([[-40, -350], [40, -350], [0, -384]]), PAL.slate) + fill(poly([[0, -350], [40, -350], [0, -384]]), PAL.slateDk);
    g += acorn(0, -394, .22);
    return g + `</g>`;
  }

  // ═══════════════════════ 1. BARNABY BEAVER'S LODGE ═══════════════════════
  // Landmarks (sets2.js): ground y 930; lodge dome centre x 1250 base 846 (720 x 420); round door (1180,752) r 78 incl.
  // frame on a plank dock; chimney top (1414,392); workbench top y 772, x 246..886; tool rack x 290..830, y 404..810
  // under "MEASURE TWICE · CUT ONCE"; the EMPTY NAILS box on the bench at x 715; plank stack x -235..235; pond y 742..880.
  SETS.lodgeBack = () => {
    let s = STYLE.paint(skyRect('stE2LgSky', -400, -200, 3200, 1500, MORNING, 41) + sun(300, 220, 58) + cloud(1180, 150, .9) + cloud(2050, 230, 1.1) + cloud(-120, 110, .75) + cloud(2620, 120, .8), 'soft');
    let land = '';
    const h1 = 'M-400 600 C0 480 500 520 900 560 C1300 500 1800 470 2800 560 L2800 1300 L-400 1300Z';
    land += hillBand(h1, far(PAL.sage, .58));
    // a far hamlet on the crest (left) and a stand of firs (right)
    const rh = RR(17);
    [[330, 566], [400, 560], [470, 556], [545, 552], [610, 552], [690, 556]].forEach(([x, y]) => land += miniHouse(x, y + 8, .34, .55, rh));
    [[1700, 600, .55], [1780, 590, .5], [1860, 605, .6], [2250, 575, .5], [2330, 585, .55]].forEach(([x, y, k], i) => land += tree(x, y + 4, k * .85, { kind: 'cone', col: far(PAL.tealDk, .5), trunk: far(PAL.barkDk, .5), seed: i + 5 }));
    const h2 = 'M-400 660 C100 590 600 620 1000 650 C1450 610 1900 590 2800 650 L2800 1300 L-400 1300Z';
    land += hillBand(h2, far(PAL.sage, .42), { pat: 'hstripes', op: .04 });
    [[-260, 690, .75], [-90, 670, .62], [560, 680, .6], [700, 690, .7], [2150, 670, .65], [2420, 690, .75], [2600, 680, .6]].forEach(([x, y, k], i) => land += tree(x, y + 4, k * .78, { kind: i % 3 === 1 ? 'pair' : 'lolly', col: far(i % 2 ? PAL.sageDk : PAL.slateLit, .4), trunk: far(PAL.barkDk, .4), seed: i + 31 }));
    const h3 = 'M-400 720 C200 680 800 700 1300 712 C1800 696 2300 690 2800 716 L2800 1300 L-400 1300Z';
    land += hillBand(h3, far(PAL.sage, .26), { pat: 'seeds', op: .06 });
    s += STYLE.paint(land, 'paint');
    return s;
  };
  function lodgeDome(cx, base, w, h) {
    const hw = w / 2, top = base - h;
    const d = `M${cx - hw} ${base} C${cx - hw - 6} ${f1(base - h * .62)} ${f1(cx - hw * .62)} ${top} ${cx} ${top} C${f1(cx + hw * .62)} ${top} ${cx + hw + 6} ${f1(base - h * .62)} ${cx + hw} ${base} Z`;
    const r = RR(404);
    const cols = [PAL.wood, PAL.woodLit, mx(PAL.wood, PAL.ochre, .3), PAL.woodDk, mx(PAL.woodLit, PAL.ochreLit, .3)];
    let s = '';
    // sticks poking out of the silhouette (behind)
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * (.06 + .88 * i / 15) + (r() - .5) * .1, px = cx - hw * Math.cos(a) * .97, py = base - h * Math.sin(a) * .97;
      const da = a + (r() - .5) * .9, L = 34 + r() * 46, c = cols[i % 5];
      s += ln(px, py, px - Math.cos(da) * L, py - Math.sin(da) * L, dk(c, .12), 9) + ln(px, py - 2, px - Math.cos(da) * L, py - Math.sin(da) * L - 2, lit(c, .1), 3);
    }
    const id = uid('stc');
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fill(d, PAL.woodDk) + `<g clip-path="url(#${id})">`;
    for (let y = base - 10, row = 0; y > top - 10; y -= 27, row++) {
      const v = clamp((base - y) / h, 0, 1), rowHw = hw * Math.sqrt(Math.max(0, 1 - v * v)) + 40;
      let x = cx - rowHw - r() * 70;
      while (x < cx + rowHw) {
        const len = 80 + r() * 90, mxx = x + len / 2, u = clamp((mxx - cx) / hw, -.94, .94);
        const ang = clamp(Math.atan(h * u / (hw * Math.sqrt(1 - u * u))) * .5, -.62, .62) + (r() - .5) * .2;
        const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, sw = 11 + r() * 5, c = cols[Math.floor(r() * 5)];
        s += ln(mxx - dx, y - dy, mxx + dx, y + dy, c, f1(sw)) + ln(mxx - dx + 3, y - dy - sw * .28, mxx + dx - 3, y + dy - sw * .28, lit(c, .16), f1(sw * .26));
        x += len * (.72 + r() * .2);
      }
    }
    // mud daubs
    for (let i = 0; i < 16; i++) { const a = r() * Math.PI, rr = r() * .85, x = cx - Math.cos(a) * hw * rr, y = base - Math.sin(a) * h * rr * .95; s += ell(x, y, 16 + r() * 22, 7 + r() * 8, PAL.bark, 'opacity=".7"'); }
    // planar light: a lit plane on the upper left, a shade plane on the right
    s += fill(`M${cx - hw - 20} ${base - 60}C${cx - hw * .7} ${top + 40} ${cx - hw * .3} ${top - 10} ${cx + 30} ${top - 20}L${cx - 120} ${top + 160}Z`, '#fff4dc', 'opacity=".14"');
    s += fill(`M${cx + 90} ${top - 20}L${cx + hw + 40} ${top}V${base + 10}H${cx + 40}C${cx + 120} ${base - h * .5} ${cx + 130} ${top + 100} ${cx + 90} ${top - 20}Z`, dk(PAL.woodDk, .35), 'opacity=".32"');
    s += `</g>`;
    return s;
  }
  function toolRack() {
    let s = '';
    s += fill(rect(272, 430, 26, 380), PAL.woodDk) + fill(rect(272, 430, 9, 380), PAL.wood) + fill(rect(822, 430, 26, 380), PAL.woodDk) + fill(rect(822, 430, 9, 380), PAL.wood);
    const board = rect(290, 452, 540, 310);
    s += fill(board, PAL.woodLit) + pat(board, 'hstripes', 'd', .08);
    for (let i = 1; i < 6; i++) s += fill(rect(292, 452 + i * 52 - 2, 536, 3), dk(PAL.woodLit, .12));
    s += fill(rect(290, 452, 540, 14), dk(PAL.woodLit, .22), 'opacity=".55"');
    // shingle roof (coral scales), lit front edge
    const rf = poly([[240, 452], [880, 452], [860, 404], [260, 404]]);
    s += fill(rf, PAL.coralDk) + pat(rf, 'scales', 'd', .18) + fill(rect(240, 444, 640, 10), dk(PAL.coralDk, .2)) + fill(poly([[260, 404], [860, 404], [864, 414], [256, 414]]), PAL.coral);
    s += signBoard(560, 485, 360, 40, 'MEASURE TWICE · CUT ONCE', { size: 22 });
    // the tools, each over its painted silhouette on the board ("everything has its place")
    const T = [];
    const steel = PAL.greyL, steelDk = PAL.grey, handle = PAL.wood, handleLit = PAL.woodLit;
    T.push(fill('M380 532L516 548L516 572L380 606Z', steel) + fill('M380 572L516 560L516 572L380 606Z', steelDk) + `<path d="M384 604${Array.from({ length: 11 }, (_, i) => `L${390 + i * 12} ${f1(604 - i * 3.1 + (i % 2 ? 5 : 0))}`).join('')}" stroke="${PAL.greyD}" stroke-width="2" fill="none"/>` + fill('M332 528Q326 570 340 612L388 606L384 532Z', handle) + ell(355, 570, 10, 18, dk(handle, .25)));
    T.push(fill(rect(555, 526, 13, 112), handleLit) + fill(rect(562, 526, 6, 112), handle) + fill('M536 514H586V532H536Z', PAL.greyD) + fill('M536 514H586V520H536Z', PAL.grey));
    T.push(fill(rect(616, 540, 13, 100), handleLit) + fill(rect(594, 508, 58, 36), handle) + fill(rect(594, 508, 58, 10), handleLit) + fill(rect(605, 510, 4, 32), dk(handle, .2)) + fill(rect(639, 510, 4, 32), dk(handle, .2)));
    [[690, 38], [726, 48], [762, 58]].forEach(([x, bl]) => T.push(fill(rect(x - 8, 512, 16, 48), handleLit) + fill(rect(x, 512, 8, 48), handle) + fill(rect(x - 8, 556, 16, 8), PAL.ochre) + fill(`M${x - 5} 564H${x + 5}V${564 + bl}L${x} ${568 + bl}L${x - 5} ${564 + bl}Z`, steel) + fill(`M${x} 564H${x + 5}V${564 + bl}L${x} ${568 + bl}Z`, steelDk)));
    T.push(fill('M318 650H336V732H430V750H318Z', steel) + fill('M318 742H430V750H318Z', steelDk) + [0, 1, 2, 3, 4, 5].map(i => `<path d="M318 ${662 + i * 12}h8M${348 + i * 14} 750v-7" stroke="${PAL.greyD}" stroke-width="2"/>`).join(''));
    T.push(fill('M462 664L520 744L534 734L476 654Z', PAL.ochre) + fill('M520 744L578 664L592 674L534 754Z', PAL.ochreDk) + [0, 1, 2, 3].map(i => `<path d="M${472 + i * 12} ${670 + i * 17}l6 -4M${548 + i * 12} ${730 - i * 17}l6 4" stroke="${PAL.woodDk}" stroke-width="2"/>`).join(''));
    T.push(`<path d="M628 660Q618 700 634 744M652 660Q662 700 646 744" stroke="${PAL.coralDk}" stroke-width="8" fill="none"/>` + circ(640, 664, 7, PAL.greyD) + `<path d="M634 664L630 648M646 664L650 648" stroke="${PAL.grey}" stroke-width="8"/>`);
    T.push(`<path d="M708 664V708Q708 724 724 724H756Q772 724 772 708V690" stroke="${steelDk}" stroke-width="7" fill="none"/>` + fill(rect(700, 652, 16, 16), handle) + circ(740, 724, 9, handle) + ln(772, 690, 772, 746, PAL.greyD, 4));
    const silC = dk(PAL.woodLit, .2);
    const sil = t => t.replace(/stroke="([^"]+)" stroke-width="[\d.]+"/g, `stroke="${silC}" stroke-width="13"`).replace(/fill="(?!none)[^"]+"/g, `fill="${silC}" stroke="${silC}" stroke-width="9"`);
    s += `<g opacity=".8">${T.map(sil).join('')}</g>` + T.join('');
    [[356, 524], [561, 512], [622, 504], [690, 508], [726, 508], [762, 508], [327, 646], [527, 650], [640, 652], [708, 650]].forEach(([x, y]) => s += circ(x, y, 4.5, PAL.barkDk));
    return s;
  }
  function plankStack(x, y) {
    let s = '';
    const r = RR(77);
    for (let i = 0; i < 7; i++) {
      const by = y - 14 - i * 31, off = (r() - .5) * 26, w = 440 - (i % 3) * 18, c = [PAL.woodLit, mx(PAL.woodLit, PAL.ochreLit, .4), mx(PAL.woodLit, PAL.wood, .3)][i % 3];
      const x0 = x - w / 2 + off, x1 = x0 + w;
      s += fill(rect(x0, by - 26, w, 26), c) + fill(rect(x0, by - 26, w, 6), lit(c, .16)) + fill(rect(x0, by - 6, w, 6), dk(c, .16));
      s += `<path d="M${f1(x0 + 20)} ${by - 16}q${f1(w * .25)} -4 ${f1(w * .5)} 0t${f1(w * .4)} 0" stroke="${dk(c, .18)}" stroke-width="2" fill="none" opacity=".7"/>`;
      s += fill(rect(x1 - 30, by - 26, 30, 26), lit(c, .28)) + `<path d="M${f1(x1 - 15)} ${by - 13}m-7 0a7 6 0 1 0 14 0a7 6 0 1 0 -14 0" stroke="${dk(c, .18)}" stroke-width="1.6" fill="none"/>`;
      s += `<path d="M${f1(x0 + 40)} ${by - 21}l5 12M${f1(x0 + 52)} ${by - 21}l5 12" stroke="${PAL.milk}" stroke-width="2.5" opacity=".9"/>`;
      if (i < 6) [x - 150, x, x + 150].forEach(sx => s += fill(rect(sx - 9, by - 31, 18, 6), PAL.woodDk));
    }
    s += `<g transform="translate(${x + 60} ${y - 14 - 7 * 31 + 4})">` + ball(0, -18, 18, PAL.ochre) + circ(0, -18, 6, PAL.greyD) + fill(rect(14, -6, 56, 6), PAL.honeyLit) + `</g>`;
    return s;
  }
  // the stick-wreathed round door: centre (dx,dy), r 78 including the frame
  function lodgeDoor(dx, dy) {
    let s = '';
    const rw = RR(5);
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; if (Math.sin(a) > .82) continue; const c = [PAL.wood, PAL.woodLit, PAL.woodDk][i % 3]; s += ln(dx + Math.cos(a) * 80, dy + Math.sin(a) * 80, dx + Math.cos(a + .32) * 96, dy + Math.sin(a + .32) * 96, c, f1(10 + rw() * 3)); }
    s += circ(dx, dy, 78, PAL.barkDk) + lune(dx, dy, 78, 78, 150, 300, PAL.bark);
    const id = uid('stc');
    s += `<clipPath id="${id}"><circle cx="${dx}" cy="${dy}" r="68"/></clipPath><g clip-path="url(#${id})">` + fill(rect(dx - 72, dy - 72, 144, 144), PAL.woodLit) + pat(rect(dx - 72, dy - 72, 144, 144), 'stripes', 'd', .12);
    s += [-42, -14, 14, 42].map(o => fill(rect(dx + o - 2, dy - 72, 4, 144), dk(PAL.woodLit, .2))).join('');
    s += fill(rect(dx + 8, dy - 72, 70, 144), dk(PAL.woodLit, .14), 'opacity=".8"');
    s += fill(rect(dx - 72, dy - 38, 144, 9), PAL.slate) + fill(rect(dx - 72, dy + 30, 144, 9), PAL.slate) + fill(rect(dx - 72, dy - 38, 144, 3), PAL.slateLit) + fill(rect(dx - 72, dy + 30, 144, 3), PAL.slateLit);
    s += `</g><circle cx="${dx + 40}" cy="${dy + 4}" r="11" fill="none" stroke="${PAL.ochreDk}" stroke-width="5"/>` + ball(dx + 40, dy - 7, 5, PAL.ochre, { lit: false });
    return s;
  }
  SETS.lodgeMid = () => {
    let s = '';
    // far shore of the pond with a row of round bushes
    s += fill('M-400 728 C100 716 600 724 1000 730 C1500 722 2100 714 2800 724 L2800 760 L-400 760Z', far(PAL.sage, .22));
    const rb = RR(91);
    for (let i = 0; i < 26; i++) { const x = -380 + i * 124 + rb() * 40, rr = 22 + rb() * 24, c = far(i % 2 ? PAL.sageDk : PAL.sage, .22); s += ell(x, 735 - rr * .3, rr * 1.5, rr, c) + lune(x, 735 - rr * .3, rr * 1.5, rr, 300, 110, dk(c, .14)); }
    // the pond: flat bands that deepen toward the camera, cream ripple dashes
    const wb = [[742, lit(PAL.tealLit, .34)], [756, lit(PAL.tealLit, .22)], [776, lit(PAL.tealLit, .1)], [812, mx(PAL.tealLit, PAL.teal, .2)], [880, mx(PAL.tealLit, PAL.teal, .5)], [980, mx(PAL.tealLit, PAL.teal, .72)], [1100, PAL.teal]];
    wb.forEach(([y, c], i) => { const w2 = (i * 37) % 11; s += fill(`M-400 ${y}C200 ${y - 3 + w2 * .3} 900 ${y + 4} 1500 ${y}S2400 ${y - 3} 2800 ${y + 2}V1300H-400Z`, c); });
    s += pat(rect(-400, 742, 3200, 560), 'hstripes', 'l', .06);
    s += fill(rect(-400, 742, 3200, 4), PAL.milk, 'opacity=".75"');
    for (let i = 0; i < 18; i++) { const x = -380 + (i * 397) % 3150, y = 760 + (i * 53) % 110, w = 60 + (i % 4) * 40; s += fill(rect(x, y, w, 3.5), PAL.milk, 'opacity=".5"'); }
    for (let i = 0; i < 12; i++) { const x = 1760 + (i * 263) % 1000, y = 930 + (i * 71) % 330, w = 80 + (i % 3) * 50; s += fill(rect(x, y, w, 4.5), PAL.milk, 'opacity=".38"'); }
    // the lodge's reflection
    s += fill('M930 846 C960 900 1100 930 1250 930 C1400 930 1540 900 1570 846Z', dk(PAL.teal, .25), 'opacity=".4"');
    [[1010, 870, 160], [1160, 890, 220], [1330, 878, 180], [1240, 908, 140]].forEach(([x, y, w]) => s += fill(rect(x, y, w, 4), lit(PAL.tealLit, .4), 'opacity=".7"'));
    // lily pads, a few with a rose water lily
    [[180, 790, 1], [420, 820, .8], [1780, 800, 1.1], [2080, 780, .8], [2380, 830, 1], [2620, 795, .9], [760, 778, .7], [2050, 1000, 1.5], [2400, 1110, 1.8], [1920, 1180, 1.7], [2650, 960, 1.4]].forEach(([x, y, k], i) => {
      s += `<g transform="translate(${x} ${y}) scale(${k})">` + fill('M0 0L36 -4A38 12 0 1 1 30 8Z', PAL.sage) + fill('M0 0L36 -4A38 12 0 0 1 32 7Z', PAL.sageLit) + fill('M0 0L30 8A38 12 0 0 1 -30 8Z', PAL.sageDk, 'opacity=".55"');
      if (i % 3 === 0) { s += `<g transform="translate(-6 -6)">`; for (let j = 0; j < 5; j++) s += `<path transform="rotate(${-60 + j * 30})" d="M0 0Q-7 -12 0 -20Q7 -12 0 0Z" fill="${j % 2 ? PAL.roseLit : PAL.rose}"/>`; s += circ(0, 0, 4, PAL.ochre) + `</g>`; }
      s += `</g>`;
    });
    // the lodge
    s += lodgeDome(1250, 846, 720, 420);
    // little round window with a flower box
    s += circ(1430, 650, 44, PAL.woodDk) + lune(1430, 650, 44, 44, 150, 300, PAL.wood) + circ(1430, 650, 32, PAL.honeyLit) + split(`M1398 650a32 32 0 1 0 64 0a32 32 0 1 0 -64 0`, 'M1440 610L1470 610L1470 690L1400 690Z', PAL.honey) + `<path d="M1398 650H1462M1430 618V682" stroke="${PAL.woodDk}" stroke-width="4"/>`;
    s += fill(rect(1390, 688, 80, 18), PAL.wood) + fill(rect(1390, 688, 80, 5), PAL.woodLit) + flower(1404, 682, 6, PAL.coral) + flower(1430, 680, 6, PAL.ochreLit, { center: PAL.coralDk }) + flower(1456, 682, 6, PAL.plumLit);
    // chimney of stacked river stones
    const ch = poly([[1388, 488], [1394, 400], [1436, 400], [1442, 492]]);
    s += fill(ch, PAL.greyL) + split(ch, rect(1416, 396, 30, 100), PAL.grey);
    [[1404, 474], [1428, 468], [1398, 448], [1422, 442], [1406, 422], [1430, 418]].forEach(([x, y], i) => { const c = i % 2 ? lit(PAL.greyL, .12) : mx(PAL.greyL, PAL.grey, .4); s += ell(x, y, 13, 9, c) + lune(x, y, 13, 9, 330, 150, dk(c, .14)); });
    s += fill(rect(1386, 392, 56, 14), PAL.greyD) + fill(rect(1386, 392, 56, 5), PAL.grey);
    // round door with its stick wreath, a cream water lip and the plank dock
    s += lodgeDoor(1180, 752);
    s += `<path d="M900 848q30 -6 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0" stroke="${PAL.milk}" stroke-width="4" fill="none" opacity=".8"/>`;
    for (let i = 0; i < 5; i++) { const y = 836 + i * 11, hw = 70 + i * 6, c = i % 2 ? PAL.woodLit : mx(PAL.woodLit, PAL.wood, .4); s += fill(rect(1180 - hw, y, hw * 2, 12), c) + fill(rect(1180 - hw, y + 9, hw * 2, 3), dk(c, .2)); }
    s += fill(rect(1076, 830, 16, 66), PAL.woodDk) + fill(rect(1268, 830, 16, 66), PAL.woodDk) + fill(rect(1076, 830, 6, 66), PAL.wood) + fill(rect(1268, 830, 6, 66), PAL.wood);
    // reeds along the water (behind the bank edge)
    s += reeds(930, 884, 7, 3, 150) + reeds(1360, 884, 5, 4, 130) + reeds(1620, 892, 6, 5, 160) + reeds(2560, 880, 6, 6, 150) + reeds(-160, 880, 6, 7, 150);
    // the near bank: a soil edge, the grass top, a lighter crest
    const bank = 'M-400 880 C0 868 500 886 900 878 C1200 872 1440 874 1560 886 C1680 900 1720 960 1740 1040 C1756 1110 1790 1200 1840 1320 L-400 1320Z';
    s += `<path d="${bank}" fill="${PAL.bark}" transform="translate(10 8)"/>` + fill(bank, GRASS) + pat(bank, 'seeds', 'd', .1);
    s += `<path d="M-400 888 C0 878 500 894 900 886 C1200 880 1420 882 1530 892" stroke="${lit(GRASS, .25)}" stroke-width="7" fill="none" opacity=".8"/>`;
    s += `<path d="M1560 886 C1680 900 1720 960 1740 1040 C1756 1110 1790 1200 1840 1320" stroke="${dk(GRASS, .18)}" stroke-width="10" fill="none"/>`;
    s += reeds(1700, 1000, 6, 8, 170) + reeds(1790, 1180, 7, 9, 200);
    // packed-earth work area
    s += ell(450, 944, 560, 58, mx(PAL.paper3, PAL.ochreLit, .3), 'opacity=".9"') + ell(450, 944, 470, 40, lit(PAL.paper3, .1), 'opacity=".7"');
    // tool rack, plank stack, workbench
    s += toolRack();
    s += plankStack(0, 905);
    s += fill('M800 905Q840 866 880 905Z', PAL.ochreLit) + fill('M840 875Q866 880 880 905H840Z', PAL.ochre);
    s += fill(rect(286, 822, 36, 88), PAL.woodDk) + fill(rect(808, 822, 36, 88), PAL.woodDk) + fill(rect(286, 822, 12, 88), PAL.wood) + fill(rect(808, 822, 12, 88), PAL.wood);
    s += fill(rect(300, 866, 530, 14), PAL.wood) + fill(rect(360, 846, 120, 20), PAL.woodLit) + fill(rect(380, 828, 90, 18), mx(PAL.woodLit, PAL.ochreLit, .3));
    s += fill(rect(262, 800, 606, 26), PAL.woodDk) + fill(rect(246, 770, 640, 34), PAL.wood) + fill(rect(246, 770, 640, 9), PAL.woodLit) + fill(rect(246, 796, 640, 8), dk(PAL.wood, .16)) + pat(rect(246, 770, 640, 34), 'stripes', 'd', .08);
    // vise
    s += fill(rect(846, 742, 40, 34), PAL.slate) + fill(rect(846, 742, 40, 9), PAL.slateLit) + fill(rect(884, 748, 24, 24), PAL.slateLit) + `<path d="M908 760H940M940 744V776" stroke="${PAL.greyD}" stroke-width="7"/>`;
    // bench top: plane + shavings, tape, the EMPTY nail box
    s += `<g transform="translate(400 770)">` + fill('M-56 0L-50 -26L46 -26L56 0Z', PAL.woodLit) + fill('M8 0L14 -26L46 -26L56 0Z', PAL.wood) + fill('M-10 -26L-4 -46L12 -46L8 -26Z', PAL.greyD) + ball(32, -34, 10, PAL.wood, { lit: false }) + `</g>`;
    const shav = (x, y, n, seed, sp) => { const r = RR(seed); let g = ''; for (let i = 0; i < n; i++) { const xx = x + (r() - .5) * sp * 2, yy = y + (r() - .5) * sp * .35, k = .6 + r() * .7; g += `<path transform="translate(${f1(xx)} ${f1(yy)}) scale(${f2(k)}) rotate(${f1(r() * 360)})" d="M-8 0C-8 -9 8 -9 8 0C8 6 -2 7 -3 1" stroke="${PAL.ochre}" stroke-width="4.5" fill="none"/>`; } for (let i = 0; i < n * 2; i++) g += circ(x + (r() - .5) * sp * 2.2, y + (r() - .5) * sp * .3, 2 + r() * 2.5, PAL.ochreLit); return g; };
    s += shav(500, 762, 4, 9, 46);
    s += `<g transform="translate(592 770)">` + ball(0, -16, 16, PAL.ochre) + circ(0, -16, 5, PAL.greyD) + `</g>`;
    s += `<g transform="translate(715 771)">` + fill('M-52 0V-46H52V0Z', PAL.woodLit) + fill('M-52 -46L-40 -60H64L52 -46Z', PAL.barkDk) + fill('M-46 -48L-38 -57H58L50 -48Z', dk(PAL.barkDk, .2)) + fill('M52 0V-46L64 -60V-14Z', PAL.wood) + fill(rect(-52, -46, 104, 6), lit(PAL.woodLit, .18)) + txt(0, -14, 'NAILS', 22, PAL.barkDk, { max: 90, ls: 1 }) + `</g>`;
    s += shav(560, 918, 12, 12, 250);
    // log pile on the bank (left)
    [[-370, 905], [-300, 905], [-230, 905], [-335, 845], [-265, 845], [-300, 785]].forEach(([x, y]) => s += circ(x, y, 33, PAL.bark) + lune(x, y, 33, 33, 150, 300, PAL.wood) + circ(x, y, 25, PAL.woodLit) + lune(x, y, 25, 25, 320, 140, mx(PAL.woodLit, PAL.wood, .4)) + `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${PAL.wood}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${PAL.wood}" stroke-width="2"/>`);
    // a toadstool by the lodge path
    s += `<g transform="translate(1500 912)">` + fill('M-7 0V-22H7V0Z', PAL.paper) + fill('M1 0V-22H7V0Z', PAL.paper3) + fill('M-26 -20Q0 -52 26 -20Z', PAL.coralDk) + fill('M2 -36Q16 -32 26 -20H4Z', dk(PAL.coralDk, .16)) + circ(-8, -30, 4, PAL.milk) + circ(8, -38, 3, PAL.milk) + `</g>`;
    // tufts + flowers on the bank (the work area stays clear)
    s += tufts(-360, 180, 930, 12, 1.15, 3, { dy: 34, skip: x => x > 150 && x < 900 });
    [[1100, 960, PAL.milk], [1400, 990, PAL.ochreLit], [-200, 980, PAL.milk], [960, 1040, PAL.coral]].forEach(([x, y, c]) => s += stemFlower(x, y, 30, 7, c));
    return STYLE.paint(s, 'paint');
  };
  SETS.lodgeFront = () => {
    let s = reeds(-20, 1140, 9, 41, 300) + reeds(2060, 1170, 8, 42, 300);
    s += tufts(-300, 205, 1096, 9, 1.5, 11, { dy: 22 });
    s += stemFlower(420, 1092, 40, 10, PAL.coral) + stemFlower(1500, 1100, 40, 10, PAL.ochreLit, { center: PAL.coralDk });
    return STYLE.paint(s, 'paint');
  };
  SETS.lodgeLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 22; i++) {
      const y = i < 14 ? 754 + (i * 37) % 118 : 900 + (i * 89) % 360, bx = i < 14 ? -300 + (i * 211) % 3000 : 1800 + (i * 157) % 900;
      if (y < 846 && bx > 860 && bx < 1640) continue;
      if (i < 14 && y > 868 && bx > 1500) continue;
      if (i < 14 && bx > -280 && bx < 900 && y > 770) continue;
      const a = clamp(.12 + .5 * Math.sin(t * 1.9 + i * 1.7)); if (a < .05) continue;
      s += `<rect x="${f1(bx + Math.sin(t * .7 + i) * 22)}" y="${y}" width="${36 + (i % 4) * 16}" height="3.5" fill="${PAL.milk}" opacity="${f2(a)}"/>`;
    }
    [[1880, 1060, 0], [2080, 800, 1.1], [2300, 900, 2.2], [2520, 1180, 1.6]].forEach(([x, y, ph]) => { const p = ((t + ph) / 3.3) % 1; s += `<ellipse cx="${x}" cy="${y}" rx="${f1(12 + p * 60)}" ry="${f1(3 + p * 12)}" fill="none" stroke="${PAL.milk}" stroke-width="3" opacity="${f2((1 - p) * .7)}"/>`; });
    // chimney smoke: little stacked cream puffs with a shade underside
    for (let i = 0; i < 3; i++) { const p = (t * .32 + i / 3) % 1, r = 12 + p * 24, x = 1414 + p * 50 + Math.sin(t * 1.3 + i) * 8, y = 384 - p * 190; s += `<g opacity="${f2((1 - p) * .6 * clamp(p * 6))}">${circ(x - r * .7, y + r * .35, r * .68, PAL.paper2)}${circ(x + r * .7, y + r * .4, r * .6, PAL.paper2)}${circ(x, y, r, PAL.milk)}${lune(x, y, r, r, 20, 160, PAL.paper2)}</g>`; }
    // dragonfly: darts and hovers over the reeds
    const dx = 1560 + Math.sin(t * .37) * 360 + noise(t * .8, 5) * 70, dy = 760 + Math.sin(t * .61) * 60 + noise(t * 1.1, 9) * 24;
    const fx = Math.cos(t * .37) >= 0 ? 1 : -1, wf = Math.floor(t * 30) % 2;
    s += `<g transform="translate(${f1(dx)} ${f1(dy)}) scale(${fx} 1)"><g opacity=".75" fill="${PAL.milk}">`;
    [-4, 6].forEach(wx => s += `<ellipse cx="${wx}" cy="${wf ? -12 : -9}" rx="7" ry="${wf ? 18 : 15}" transform="rotate(${wf ? -62 : -78} ${wx} 0)"/><ellipse cx="${wx}" cy="${wf ? -12 : -9}" rx="6" ry="${wf ? 15 : 13}" transform="rotate(${wf ? 62 : 78} ${wx} 0) scale(-1 1)"/>`);
    s += `</g><path d="M-30 -2.5H6V2.5H-30Z" fill="${PAL.teal}"/><path d="M-30 0H6V2.5H-30Z" fill="${PAL.tealDk}"/>` + circ(10, 0, 6, PAL.tealDk) + circ(12, -2, 2, PAL.milk) + `</g>`;
    return s;
  };

  // a small folk cottage (gable roof, chimney, arched door, a lit window with a flower box); base at (x,y)
  function cottage(x, y, s, o = {}) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    const w = 200, h = o.h || 150, F = c => o.f ? far(c, o.f) : c;
    g += box(-w / 2, 0, w, h, { col: F(o.wall || PAL.paper2), side: 34, rise: 16, pat: o.pat || 'brick', patOp: .12 });
    g += roof('gable', -w / 2, -h, w, o.roofH || 120, { col: F(o.roof || PAL.coral), over: 14, finial: o.finial, depth: 34, rise: 16 });
    if (o.chimney !== false) g += box(40, -h - 70, 30, 70, { col: F(PAL.greyL), side: 10, pat: 'brick', patOp: .14 });
    g += arch(-30, 0, 54, 100, F(o.door || PAL.tealDk), { door: true, frame: 6, frameCol: dk(F(o.wall || PAL.paper2), .25) });
    g += fill(rect(26, -112, 52, 50), dk(F(o.wall || PAL.paper2), .25)) + fill(rect(30, -108, 44, 42), F(PAL.honeyLit)) + `<path d="M52 -108V-66M30 -87H74" stroke="${dk(F(o.wall || PAL.paper2), .25)}" stroke-width="4"/>`;
    g += fill(rect(22, -64, 60, 9), F(PAL.wood)) + flower(36, -70, 6, F(PAL.coral), { center: F(PAL.ochre) }) + flower(64, -70, 6, F(PAL.milk), { center: F(PAL.ochre) });
    return g + `</g>`;
  }

  // ═══════════════════════ 2. ANT HILL WORKS ═══════════════════════
  // Landmarks: mound centre x 1090, base y 880, peak ~105; main entrance x 970..1210, y 650..880 with two lanterns;
  // sign "ANT HILL WORKS" (1090,585); marching path band y 888..934 (ants at y 912); characters on y ~965;
  // crane jib-tip pulley (1572,268), crate at ~(1572,600); gears (1480,330) r 52 and (1576,404) r 34;
  // scaffold x 200..520; NAILS crates x 1700..1880 and 30..170.
  const MOUND = { cx: 1090, base: 880 };
  const moundPath = `M128 880 C350 430 794 130 1090 105 C1386 130 1830 430 2052 880Z`;
  const moundSpan = (() => {
    const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = 1 - u; pts.push([a * a * a * 128 + 3 * a * a * u * 350 + 3 * a * u * u * 794 + u * u * u * 1090, a * a * a * 880 + 3 * a * a * u * 430 + 3 * a * u * u * 130 + u * u * u * 105]); }
    return y => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if ((y0 - y) * (y1 - y) <= 0) { const xl = lerp(x0, x1, (y - y0) / ((y1 - y0) || 1)); return [xl, 2 * MOUND.cx - xl]; } } return [MOUND.cx, MOUND.cx]; };
  })();
  SETS.antBack = () => {
    let s = STYLE.paint(skyRect('stE2AnSky', -400, -200, 3200, 1500, MORNING, 43) + sun(2050, 170, 56) + cloud(200, 160, 1) + cloud(1500, 110, .8) + cloud(2500, 220, 1.1) + cloud(-250, 260, .8) + cloud(850, 240, .6), 'soft');
    let land = '';
    const h1 = 'M-400 640 C200 540 700 580 1100 610 C1500 560 2100 540 2800 620 L2800 1300 L-400 1300Z';
    land += hillBand(h1, far(PAL.sage, .56));
    const rh = RR(29);
    [[1640, 572], [1710, 566], [1780, 562], [1850, 562], [1920, 564]].forEach(([x, y]) => land += miniHouse(x, y + 8, .32, .55, rh));
    [[-150, 660, .7], [40, 640, .6], [2200, 650, .7], [2420, 630, .6], [2620, 650, .7]].forEach(([x, y, k], i) => land += tree(x, y + 4, k * .8, { kind: i % 2 ? 'pair' : 'lolly', col: far(i % 2 ? PAL.sageDk : PAL.slateLit, .42), trunk: far(PAL.barkDk, .42), seed: i + 51 }));
    const h2 = 'M-400 720 C200 660 800 690 1200 700 C1700 680 2200 660 2800 710 L2800 1300 L-400 1300Z';
    land += hillBand(h2, far(PAL.sage, .34), { pat: 'hstripes', op: .04 });
    return s + STYLE.paint(land, 'paint');
  };
  SETS.antMid = () => {
    let s = '';
    const gd = 'M-400 806 C300 792 1000 800 1600 796 C2200 790 2600 800 2800 806 L2800 1300 L-400 1300Z';
    s += fill(gd, GRASS) + pat(gd, 'seeds', 'd', .09) + `<path d="M-400 812 C300 800 1000 806 1600 802 C2200 796 2600 806 2800 812" stroke="${lit(GRASS, .22)}" stroke-width="7" fill="none" opacity=".8"/>`;
    // ── the mound: sandy earth, lit on the left, in shade on the right, a grain of tiny dots
    const MC = mx(mx(PAL.woodLit, PAL.wood, .45), PAL.ochre, .4);
    const mid = uid('stc');
    s += `<clipPath id="${mid}"><path d="${moundPath}"/></clipPath>` + fill(moundPath, MC) + `<g clip-path="url(#${mid})">`;
    s += fill('M0 60H1040L760 900H0Z', lit(MC, .12)) + fill('M1150 60H2100V900H1460Z', dk(MC, .17)) + pat(moundPath, 'dots', 'd', .07);
    const r = RR(61);
    for (let i = 0; i < 70; i++) { const y = 140 + r() * 730, [xl, xr] = moundSpan(y); const x = lerp(xl + 20, xr - 60, r()); s += `<path d="M${f1(x)} ${f1(y)}q20 -9 40 0" stroke="${dk(MC, .2)}" stroke-width="4.5" fill="none" opacity=".7"/>`; }
    for (let i = 0; i < 40; i++) { const y = 160 + r() * 700, [xl, xr] = moundSpan(y); s += circ(lerp(xl + 20, xr - 20, r()), y, 3 + r() * 4, lit(MC, .3)); }
    // terraces (each bows like the front of a ring round a cone): a lit ledge over a shade band; tiny doorways
    const levels = [[300, 22], [440, 26], [580, 30], [720, 34]];
    const doorsAt = [];
    levels.forEach(([yL, bow], li) => {
      const [xl, xr] = moundSpan(yL + 10), hw = (xr - xl) / 2;
      const yAt = x => yL + bow * (1 - Math.pow((x - MOUND.cx) / hw, 2));
      let d = ''; for (let k = 0; k <= 24; k++) { const x = lerp(xl + 14, xr - 14, k / 24); d += `${k ? 'L' : 'M'}${f1(x)} ${f1(yAt(x))} `; }
      s += `<path d="${d}" transform="translate(0 6)" stroke="${dk(MC, .3)}" stroke-width="12" fill="none"/><path d="${d}" stroke="${lit(MC, .34)}" stroke-width="11" fill="none"/>`;
      for (let x = xl + 104 + (li % 2) * 36; x < xr - 96; x += 96 + (li * 13) % 24) {
        if (li >= 2 && x > 780 && x < 1400) continue;
        if (li === 0 && x > 1380) continue;
        if (li === 1 && x > 1470 && x < 1660) continue;
        doorsAt.push([x, yAt(x) - 6, (doorsAt.length * 7) % 5]);
      }
    });
    doorsAt.forEach(([x, y, kind]) => {
      if (kind === 2) { s += circ(x, y - 26, 18, PAL.woodDk) + circ(x, y - 26, 13, PAL.honeyLit) + lune(x, y - 26, 13, 13, 320, 140, PAL.honey) + ln(x - 13, y - 26, x + 13, y - 26, PAL.woodDk, 3); return; }
      const w = kind === 4 ? 46 : 38, h = kind === 4 ? 58 : 52;
      s += fill(`M${f1(x - w / 2 - 6)} ${f1(y)}V${f1(y - h + w / 2)}A${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${f1(x + w / 2 + 6)} ${f1(y - h + w / 2)}V${f1(y)}Z`, PAL.wood);
      s += fill(`M${f1(x - w / 2)} ${f1(y)}V${f1(y - h + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${f1(x + w / 2)} ${f1(y - h + w / 2)}V${f1(y)}Z`, PAL.barkDk) + fill(rect(x - w / 2 + 5, y - h * .45, w - 10, h * .45), PAL.honey, 'opacity=".85"');
      if (kind === 1) s += `<path d="M${f1(x - w / 2 - 6)} ${f1(y - h + 14)}h-10v6" stroke="${PAL.woodDk}" stroke-width="3" fill="none"/>` + circ(x - w / 2 - 16, y - h + 26, 6, PAL.honeyLit);
    });
    [[560, 734, 470, 598], [1640, 732, 1730, 594], [610, 594, 700, 452], [1580, 452, 1500, 314], [760, 456, 840, 318]].forEach(([x1, y1, x2, y2]) => s += ln(x1 + 3, y1 + 4, x2 + 3, y2 + 4, dk(MC, .3), 11) + ln(x1, y1, x2, y2, lit(MC, .3), 9));
    s += `</g>`;
    // flag on the top (a small vermilion accent)
    s += fill(rect(1087, 20, 6, 88), PAL.woodDk) + fill('M1093 22L1160 38L1093 56Z', PAL.verm) + fill('M1093 39L1160 38L1093 56Z', PAL.vermDk);
    // gear mounts (the gears are live)
    s += `<path d="M1480 330L1430 410M1480 330L1530 410M1576 404L1556 460" stroke="${PAL.woodDk}" stroke-width="9"/>`;
    // the main entrance: a timbered arch, warm light inside, two lanterns
    s += fill('M970 880V730A120 92 0 0 1 1210 730V880Z', PAL.wood) + fill('M992 880V738A98 76 0 0 1 1188 738V880Z', PAL.barkDk);
    s += ell(1090, 842, 70, 40, PAL.honey, 'opacity=".35"') + ell(1090, 850, 40, 22, PAL.honeyLit, 'opacity=".5"');
    s += fill(rect(972, 660, 26, 222), PAL.wood) + fill(rect(972, 660, 9, 222), PAL.woodLit) + fill(rect(1182, 660, 26, 222), PAL.wood) + fill(rect(1199, 660, 9, 222), PAL.woodDk);
    s += fill(rect(952, 642, 276, 28), PAL.woodDk) + fill(rect(952, 642, 276, 8), PAL.wood);
    [[978, 676], [1202, 676]].forEach(([x, y]) => s += ln(x, y - 6, x, y + 10, PAL.woodDk, 3) + `<g transform="translate(${x} ${y + 26})">` + circ(0, 0, 30, 'url(#stGlow)', 'opacity=".8"') + fill('M-9 -12H9L11 8Q0 14 -11 8Z', PAL.honeyLit) + fill('M0 -12H9L11 8Q6 11 0 12Z', PAL.honey) + fill('M-7 -12L-4 -18H4L7 -12Z', PAL.woodDk) + `</g>`);
    s += signBoard(1090, 585, 500, 84, 'ANT HILL WORKS', { size: 46 });
    s += fill(rect(897, 627, 6, 16), PAL.woodDk) + fill(rect(1277, 627, 6, 16), PAL.woodDk);
    // ── scaffold (left flank)
    const pole = (x, y0, y1) => fill(rect(x - 7, y1, 14, y0 - y1), PAL.wood) + fill(rect(x - 7, y1, 5, y0 - y1), PAL.woodLit);
    const plank = (y, x0, x1) => fill(rect(x0 - 10, y - 12, x1 - x0 + 20, 14), PAL.woodLit) + fill(rect(x0 - 10, y - 2, x1 - x0 + 20, 4), PAL.wood);
    s += pole(220, 884, 380) + pole(360, 884, 380) + pole(500, 884, 520);
    s += plank(560, 214, 366) + plank(720, 214, 506) + plank(400, 214, 366);
    s += `<path d="M226 700L354 576M226 576L354 700M366 860L494 736M226 540L354 416" stroke="${PAL.woodDk}" stroke-width="5"/>`;
    const ladder = (x, y0, y1) => { let g = `<path d="M${x - 16} ${y0}L${x - 12} ${y1}M${x + 16} ${y0}L${x + 12} ${y1}" stroke="${PAL.wood}" stroke-width="6"/>`; for (let y = y0 - 18; y > y1 + 6; y -= 24) g += ln(x - 15, y, x + 15, y, PAL.woodLit, 4); return g; };
    s += ladder(430, 884, 712) + ladder(290, 712, 552) + ladder(250, 552, 392);
    s += `<g transform="translate(320 386)">` + fill('M-20 0L-16 -30H16L20 0Z', PAL.slateLit) + fill('M2 0L4 -30H16L20 0Z', PAL.slate) + `<path d="M-16 -30Q0 -52 16 -30" stroke="${PAL.slateDk}" stroke-width="3" fill="none"/></g>`;
    // ── small scaffold (right flank)
    s += pole(1690, 884, 560) + pole(1810, 884, 690) + plank(700, 1676, 1824) + plank(570, 1676, 1704) + ladder(1750, 884, 700);
    // ── the pulley crane (rope and hanging crate are live)
    s += fill(rect(1880, 836, 140, 48), PAL.greyL) + fill(rect(1960, 836, 60, 48), PAL.grey) + fill(rect(1880, 836, 140, 7), lit(PAL.greyL, .2));
    s += fill(rect(1922, 196, 16, 644), PAL.wood) + fill(rect(1922, 196, 5, 644), PAL.woodLit) + fill(rect(1974, 196, 16, 644), PAL.woodDk);
    for (let y = 820; y > 220; y -= 86) s += `<path d="M1932 ${y}L1980 ${y - 86}M1980 ${y}L1932 ${y - 86}" stroke="${PAL.woodDk}" stroke-width="5"/>`;
    s += ln(1938, 420, 1700, 254, PAL.wood, 9);
    s += fill('M2090 228L1560 244L1560 260L2090 244Z', PAL.wood) + fill('M2090 228L1560 244L1560 249L2090 233Z', PAL.woodLit);
    s += `<path d="M1956 196L1956 150M1956 150L1570 244M1956 150L2084 232" stroke="${PAL.paper3}" stroke-width="3"/>` + fill('M1936 196L1956 140L1976 196Z', PAL.woodDk) + fill('M1936 196L1956 140L1956 196Z', PAL.wood);
    s += crate(2088, 300, 64, 52, '', { col: PAL.grey }) + ln(2088, 248, 2088, 240, PAL.woodDk, 4);
    s += `<path d="M1956 800V262L1576 268" stroke="${PAL.paper3}" stroke-width="3" fill="none"/>` + ball(1956, 250, 12, PAL.slateLit, { lit: false });
    s += `<g transform="translate(1956 800)">` + fill(rect(-34, -26, 68, 52), PAL.woodDk) + ball(0, 0, 20, PAL.wood) + `<path d="M-20 -6H20M-20 6H20" stroke="${PAL.paper3}" stroke-width="3"/><path d="M20 0L46 -22L56 -14" stroke="${PAL.slateDk}" stroke-width="6" fill="none"/></g>`;
    s += ball(1572, 268, 20, PAL.slateLit) + circ(1572, 268, 6, PAL.slateDk);
    // ── NAILS crates and a barrel
    s += crate(1745, 886, 110, 84, 'NAILS') + crate(1855, 886, 100, 78, 'NAILS', { rot: 2, col: mx(PAL.wood, PAL.woodLit, .4) }) + crate(1790, 803, 96, 72, 'NAILS', { rot: -3, col: PAL.woodLit });
    s += crate(100, 886, 120, 88, 'NAILS', { rot: -2, col: mx(PAL.wood, PAL.woodLit, .4) }) + crate(96, 798, 90, 66, '', { rot: 4 });
    s += `<g transform="translate(-60 886)">` + fill('M-40 0Q-50 -50 -40 -100H40Q50 -50 40 0Z', PAL.wood) + fill('M10 0Q18 -50 10 -100H40Q50 -50 40 0Z', PAL.woodDk) + fill(rect(-46, -34, 92, 7), PAL.slate) + fill(rect(-46, -76, 92, 7), PAL.slate) + `</g>`;
    // ── the marching path: a clear packed-earth band running into the entrance
    const PC = mx(PAL.paper3, PAL.ochreLit, .25);
    s += fill('M-400 888 C300 884 900 890 1090 888 C1300 886 2000 890 2800 888 L2800 934 C2000 938 1300 932 1090 934 C900 936 300 930 -400 934Z', PC);
    s += fill('M-400 930 C300 926 900 932 1090 930 C1300 928 2000 934 2800 930 L2800 938 C2000 942 1300 936 1090 938 C900 940 300 934 -400 938Z', dk(PC, .14));
    s += fill('M1000 888L1016 868H1164L1180 888Z', PC);
    for (let i = 0; i < 40; i++) { const x = -380 + i * 82 + (i * 37) % 30, c = i % 3 ? PAL.greyL : lit(PAL.greyL, .2), y = i % 2 ? 942 : 884; s += ell(x, y, 7 + (i % 3) * 2, 5, c) + lune(x, y, 7 + (i % 3) * 2, 5, 330, 150, PAL.grey); }
    for (let i = 0; i < 24; i++) s += circ(-360 + i * 136, 908 + (i % 3) * 6, 2.2, dk(PC, .12));
    s += tufts(-340, 200, 975, 16, 1.1, 21, { dy: 36, flowers: true });
    return STYLE.paint(s, 'paint');
  };
  SETS.antFront = () => {
    let s = tufts(-300, 205, 1098, 15, 1.5, 31, { dy: 20 });
    // a fallen oak leaf and a pebble
    s += leaf(1840, 1110, 2.4, -100, PAL.ochre);
    s += ell(160, 1110, 60, 26, PAL.greyL) + lune(160, 1110, 60, 26, 330, 160, PAL.grey) + lune(160, 1110, 54, 22, 190, 260, lit(PAL.greyL, .25));
    return STYLE.paint(s, 'paint');
  };
  SETS.antLive = (t, o = {}) => {
    let s = '';
    const gear = (x, y, r, n, a, c) => { let g = `<g transform="translate(${x} ${y}) rotate(${f2(a)})">`; for (let i = 0; i < n; i++) g += `<rect transform="rotate(${f2(i * 360 / n)})" x="-9" y="${-r - 13}" width="18" height="18" fill="${c}"/>`; return g + circ(0, 0, r, c) + lune(0, 0, r, r, 300, 120, dk(c, .16)) + `<circle r="${f1(r * .62)}" fill="none" stroke="${lit(c, .2)}" stroke-width="4"/>` + circ(0, 0, r * .3, PAL.slateDk) + `</g>`; };
    s += gear(1480, 330, 52, 10, t * 24, PAL.slateLit) + gear(1576, 404, 34, 7, -t * 24 * 52 / 34 + 12, PAL.ochre);
    const a = Math.sin(t * 1.15) * 4.5 + Math.sin(t * .47) * 1.5, L = 290;
    s += `<g transform="translate(1572 288) rotate(${f2(a)})"><path d="M0 0V${L}" stroke="${PAL.paper3}" stroke-width="3.5"/><path d="M0 ${L}q-12 6 -6 16" stroke="${PAL.slateDk}" stroke-width="5" fill="none"/><path d="M-6 ${L + 16}L-44 ${L + 44}M-6 ${L + 16}L36 ${L + 44}" stroke="${PAL.paper3}" stroke-width="3"/>${crate(-4, L + 118, 96, 74, 'NAILS')}</g>`;
    [[1090, 878, 0, 1.2], [360, 556, .7, .8], [640, 918, 1.5, 1], [1560, 916, 2.1, 1], [2300, 918, .4, .9]].forEach(([x, y, ph, k]) => {
      const p = ((t + ph) / 2.6) % 1; if (p > .7) return; const u = p / .7;
      for (let j = 0; j < 3; j++) s += circ(x + (j - 1) * 18 * k * (1 + u), y - u * 26 * k - j % 2 * 6, (8 + u * 14) * k, PAL.paper, `opacity="${f2((1 - u) * .7)}"`);
    });
    return s;
  };

  // ═══════════════════════ 3. FELIX'S FAST DEALS ═══════════════════════
  // Landmarks: stall x 560..1440, counter top y 690; marquee centre (1000,140); one hook at (1650,306) on an arm from
  // the right post: tag body x 1538..1762, y 340..678; string ball (1650,726) r 42; cobbles, ground y 960.
  // The con-artist's stall stays the most tempting thing in town, told with plum velvet, ochre and a few vermilion
  // accents, pattern, gem bulbs and bunting (the same family as his cart in v2/props.js), within the colour budget.
  const VELVET = '#4d3450', VELVET_LIT = '#5d4060';
  SETS.dealsBack = () => {
    let s = STYLE.paint(skyRect('stE2DlSky', -400, -200, 3200, 1500, MORNING, 47) + sun(1640, 170, 58) + cloud(300, 130, 1) + cloud(1000, 200, .8) + cloud(2300, 150, 1.1) + cloud(-300, 220, .9), 'soft');
    let land = '';
    const h1 = 'M-400 660 C0 520 500 560 900 610 C1300 560 1700 500 2800 640 L2800 1300 L-400 1300Z';
    land += hillBand(h1, far(PAL.sage, .56));
    land += tree(300, 640, .2, { kind: 'oak', col: far(PAL.sageDk, .45), trunkCol: far(PAL.bark, .45), seed: 9 });
    const rh = RR(37);
    [[1980, 560], [2050, 556], [2120, 558], [2190, 562], [-260, 600], [-190, 596]].forEach(([x, y]) => land += miniHouse(x, y + 8, .32, .55, rh));
    const h2 = 'M-400 730 C200 620 700 680 1100 700 C1500 660 2000 620 2800 700 L2800 1300 L-400 1300Z';
    land += hillBand(h2, far(PAL.sage, .36), { pat: 'hstripes', op: .04 });
    [[1900, 720, .8], [2060, 740, .7], [-160, 740, .8], [2400, 730, .9]].forEach(([x, y, k], i) => land += tree(x, y + 4, k * .78, { kind: i % 2 ? 'cluster' : 'lolly', col: far(i % 2 ? PAL.sageDk : PAL.sage, .3), trunk: far(PAL.barkDk, .3), seed: i + 61 }));
    land += cottage(1240, 760, .55, { wall: PAL.ochreLit, roof: PAL.teal, door: PAL.coralDk, f: .3, finial: 'ball', pat: 'hstripes' }) + cottage(2280, 770, .6, { wall: PAL.roseLit, roof: PAL.slate, door: PAL.tealDk, f: .3, finial: 'leaf' });
    return s + STYLE.paint(land, 'paint');
  };
  // the giant price tag + the single ball of string, both hanging from one hook (local origin = the hook)
  function tagAndString(o = {}) {
    const text = o.text || '???', sw = o.sw || 0, sw2 = o.sw2 || 0;
    let s = `<g transform="rotate(${f2(sw2)})">` + ln(0, 0, 0, 378, PAL.paper3, 3.2) + `<g transform="translate(0 420)">`;
    s += circ(0, 0, 42, PAL.paper2) + lune(0, 0, 42, 42, 300, 120, PAL.paper3) + lune(0, 0, 38, 38, 165, 262, PAL.milk);
    s += `<path d="M-34 -20Q0 -4 36 -18M-40 0Q0 18 40 2M-30 24Q0 36 30 22M-14 -38Q10 0 -6 40M14 -40Q32 0 18 38" stroke="${dk(PAL.paper3, .14)}" stroke-width="3" fill="none"/>`;
    s += `<path d="M34 22C58 36 52 66 38 80" stroke="${PAL.paper3}" stroke-width="3.2" fill="none"/></g></g>`;
    const body = 'M-112 64L-46 -6H46L112 64V318Q112 332 98 332H-98Q-112 332 -112 318Z';
    const tc = lit(PAL.ochreLit, .55);
    s += `<g transform="rotate(${f2(sw)})"><path d="M0 2C-12 14 -10 30 0 40C10 30 12 14 0 2" stroke="${PAL.verm}" stroke-width="4" fill="none"/><g transform="translate(0 40)">`;
    s += fill(body, tc) + split(body, 'M40 -10H120V340H70Z', dk(tc, .07)) + fill('M-112 318H112V320Q112 332 98 332H-98Q-112 332 -112 320Z', dk(tc, .12));
    s += `<path d="M-98 70L-40 8H40L98 70V318H-98Z" fill="none" stroke="${PAL.ochre}" stroke-width="3"/>` + circ(0, 22, 12, PAL.paper3) + circ(0, 22, 6, dk(PAL.paper3, .3));
    s += txt(0, 108, 'PRICE:', 36, PAL.woodDk, { font: 'Nunito', ls: 3 }) + txt(0, 240, text, 118, PAL.vermDk, { max: 196 }) + `<path d="M-70 274q35 -14 70 0t70 0" stroke="${PAL.verm}" stroke-width="5" fill="none"/>`;
    return s + `</g></g>`;
  }
  SETS.dealsTag = (t, o = {}) => { const k = o.swing === undefined ? 3 : o.swing; return `<g transform="translate(1650 306)">${tagAndString({ text: o.text, sw: Math.sin(t * 1.3) * k, sw2: Math.sin(t * 1.3 + .6) * k * 1.2 })}</g>`; };
  const DEAL_BULBS_OFF = [3, 9, 16, 27, 36], DEAL_BULBS_FLICK = [12, 31];
  const dealBulb = i => { const top = i < 24, u = (top ? i : i - 24) / 23; return [1000 - 430 + u * 860, top ? 98 : 182]; };
  const BULB_ON = PAL.honeyLit, BULB_OFF = dk(VELVET, .25);
  function poster(x, y, w, h, rot, bg, lines) {
    let g = `<g transform="translate(${x} ${y}) rotate(${rot})">` + fill(`M${-w / 2} ${-h / 2}H${w / 2}L${w / 2 - 6} ${h / 2}L${-w / 2 + 10} ${h / 2 - 4}Z`, bg) + fill(`M${-w / 2 + 6} ${h / 2 - 16}H${w / 2 - 4}L${w / 2 - 6} ${h / 2}L${-w / 2 + 10} ${h / 2 - 4}Z`, dk(bg, .07));
    g += lines.map(([tx, sz, col, dy]) => txt(0, dy, tx, sz, col, { max: w - 20 })).join('') + circ(0, -h / 2 + 8, 4, PAL.greyD);
    return g + `</g>`;
  }
  SETS.dealsMid = (o = {}) => {
    let s = cobbles(-400, 800, 2800, 1300, 17);
    // rickety fence behind, with posters
    const r = RR(33);
    for (let x = -400; x < 2800; x += 64) {
      if ((x > 120 && x < 190) || (x > 2310 && x < 2380)) continue;
      const h = 220 + r() * 40, rot = (r() - .5) * 4, c = [PAL.wood, mx(PAL.wood, PAL.woodLit, .5), PAL.woodLit, mx(PAL.wood, PAL.woodDk, .3)][Math.floor(r() * 4)];
      const bd = `M${x} 820V${f1(820 - h)}L${x + 30} ${f1(820 - h - 16)}L${x + 60} ${f1(820 - h)}V820Z`;
      s += `<g transform="rotate(${f2(rot)} ${x + 30} 820)">` + fill(bd, c) + fill(`M${x + 40} 820V${f1(820 - h - 6)}L${x + 60} ${f1(820 - h)}V820Z`, dk(c, .14)) + fill(rect(x, 820 - h, 3, h), lit(c, .15)) + circ(x + 30, 820 - h + 30, 3, PAL.barkDk) + circ(x + 30, 800, 3, PAL.barkDk) + `</g>`;
    }
    s += fill(rect(-400, 694, 3200, 12), PAL.woodDk) + fill(rect(-400, 784, 3200, 12), PAL.woodDk) + fill(rect(-400, 694, 3200, 4), PAL.wood) + fill(rect(-400, 784, 3200, 4), PAL.wood);
    s += fill(rect(-400, 812, 3200, 14), dk(mx(PAL.paper3, PAL.ochreLit, .12), .1), 'opacity=".5"');
    s += poster(-160, 690, 170, 120, -6, PAL.honeyLit, [['SALE!', 48, PAL.vermDk, 14]]) + poster(140, 660, 150, 110, 5, PAL.milk, [['WOW!', 44, PAL.plumDk, 12]]);
    s += poster(1880, 650, 200, 120, -4, PAL.roseLit, [['BARGAINS', 34, PAL.plumDk, 0], ['GALORE', 30, PAL.plum, 38]]) + poster(2460, 660, 150, 110, 7, lit(PAL.tealLit, .55), [['DEALS!', 38, PAL.tealDk, 12]]) + poster(2720, 684, 170, 110, -3, PAL.honeyLit, [['50% OFF*', 32, PAL.vermDk, 10]]);
    // junk outside the stall (left): a barrel of canes + an umbrella, a crate of odd shoes with a horn
    s += `<g transform="translate(430 900)">` + `<path d="M-20 -110L-34 -230M10 -110L20 -210" stroke="${PAL.bark}" stroke-width="6"/><path d="M-34 -230q-12 -16 4 -24" stroke="${PAL.bark}" stroke-width="6" fill="none"/>` + ln(24, -110, 44, -190, PAL.tealDk, 5) + fill('M44 -190L18 -150L64 -168Z', PAL.teal) + fill('M44 -190L41 -158L64 -168Z', PAL.tealDk);
    s += fill('M-44 0Q-54 -56 -44 -112H44Q54 -56 44 0Z', PAL.wood) + fill('M12 0Q20 -56 12 -112H44Q54 -56 44 0Z', PAL.woodDk) + fill(rect(-50, -38, 100, 7), PAL.slate) + fill(rect(-50, -84, 100, 7), PAL.slate) + `</g>`;
    s += crate(290, 902, 130, 70, '', { rot: -3 }) + `<g transform="translate(290 832)">` + fill('M-44 0q4 -22 26 -20l8 20Z', PAL.bark) + fill('M0 0q2 -18 22 -18q16 0 20 18Z', PAL.coralDk) + fill('M20 -16L46 -84L84 -96L70 -60Z', PAL.ochre) + fill('M46 -84L84 -96L70 -60Z', PAL.ochreDk) + ln(8, -6, 26, -48, PAL.ochreDk, 6) + `</g>`;
    // ── the stall: a velvet back wall with painted stars
    const back = rect(600, 296, 800, 420);
    s += fill(back, VELVET) + pat(back, 'seeds', 'l', .08) + fill('M600 296Q680 340 760 296Q840 340 920 296Q1000 340 1080 296Q1160 340 1240 296Q1320 340 1400 296V318H600Z', VELVET_LIT);
    [[700, 360, 90, 60], [1150, 520, 120, 50], [900, 640, 70, 40]].forEach(([x, y, w, h]) => s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${VELVET_LIT}" opacity=".7"/>`);
    for (let i = 0; i < 9; i++) { const sx = 640 + (i * 97) % 720, sy = 330 + (i * 61) % 120, k = .6 + (i % 3) * .2; s += `<path transform="translate(${sx} ${sy}) scale(${k})" d="M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z" fill="${PAL.honeyLit}" opacity="${i % 3 ? .6 : .3}"/>`; }
    const shelf = y => fill(rect(612, y, 776, 16), PAL.wood) + fill(rect(612, y, 776, 5), PAL.woodLit) + `<path d="M640 ${y + 16}l12 22M1360 ${y + 16}l-12 22" stroke="${PAL.woodDk}" stroke-width="7"/>`;
    s += shelf(470) + shelf(612);
    // junk on the top shelf: kettle, cracked mug, rubber duck, clock, tin can, lamp shade, a glass of forks
    s += `<g transform="translate(680 470)">` + fill('M-30 0V-60Q-30 -72 -16 -72H6V-30Q24 -30 34 -14Q40 0 30 0Z', PAL.bark) + fill('M-4 0V-72H6V-30Q24 -30 34 -14Q40 0 30 0Z', PAL.barkDk) + `<path d="M-26 -56H2M-26 -44H2" stroke="${PAL.ochreLit}" stroke-width="2.5"/></g>`;
    s += `<g transform="translate(790 470)">` + ell(0, -4, 34, 7, PAL.paper2) + fill('M-22 -8Q-24 -40 -22 -44H22Q24 -40 22 -8Z', PAL.milk) + fill('M4 -8V-44H22Q24 -40 22 -8Z', PAL.paper2) + `<path d="M22 -36Q38 -36 36 -22Q34 -12 22 -14" stroke="${PAL.paper3}" stroke-width="5" fill="none"/><path d="M-6 -44L0 -30L-8 -20L-2 -10" stroke="${PAL.greyD}" stroke-width="2" fill="none"/>` + fill(rect(-22, -32, 44, 5), PAL.teal) + `</g>`;
    s += `<g transform="translate(890 470)">` + fill('M-28 0Q-34 -30 -6 -30Q-14 -50 4 -58Q24 -60 22 -40Q20 -32 14 -30Q34 -26 30 0Z', PAL.honeyLit) + fill('M4 -30Q34 -26 30 0H0Z', PAL.honey) + fill('M20 -44L36 -40L20 -36Z', PAL.coral) + circ(10, -46, 3, ink) + `</g>`;
    s += `<g transform="translate(1000 470)">` + fill(rect(-20, -10, 40, 10), PAL.woodDk) + ball(0, -42, 32, PAL.milk, { lit: false }) + `<path d="M0 -70V-64M0 -20V-14M-28 -42H-22M22 -42H28" stroke="${PAL.greyD}" stroke-width="3"/>` + circ(0, -42, 3, ink) + `<path d="M0 -42L-8 -58M0 -42L12 -36" stroke="${PAL.inkSoft}" stroke-width="2.5"/></g>`;
    s += `<g transform="translate(1104 470)">` + fill('M-24 0V-54L24 -58V0Z', PAL.greyL) + fill('M6 0V-56L24 -58V0Z', PAL.grey) + fill(rect(-24, -30, 48, 11), PAL.coralDk) + `<path d="M-24 -44Q-10 -36 0 -48Q10 -40 24 -46" stroke="${PAL.greyD}" stroke-width="2.5" fill="none"/></g>`;
    s += `<g transform="translate(1210 470)">` + fill('M-36 0L-22 -64H22L36 0Z', PAL.roseLit) + fill('M4 0L6 -64H22L36 0Z', PAL.rose) + fill('M-31 -22H31L33 -16H-33Z', dk(PAL.rose, .1)) + `</g>`;
    s += `<g transform="translate(1314 470)">` + fill('M-20 0V-40H20V0Z', lit(PAL.tealLit, .55), 'opacity=".8"') + `<path d="M-8 -36Q-14 -60 -6 -78M4 -36Q12 -56 4 -70Q-2 -76 8 -84M12 -36L22 -66" stroke="${PAL.grey}" stroke-width="5" fill="none"/></g>`;
    // second shelf: roller skate, broken umbrella, chipped vase with a wilted flower, flat ball, odd plates, a sock
    s += `<g transform="translate(700 612)">` + fill('M-34 -14V-58Q-34 -66 -24 -66H0V-34Q20 -34 30 -26V-14Z', PAL.rose) + fill('M-34 -22H30V-14H-34Z', dk(PAL.rose, .14)) + circ(-20, -6, 8, PAL.greyD) + circ(16, -6, 8, PAL.greyD) + `</g>`;
    s += `<g transform="translate(830 612) rotate(-8)">` + ln(-70, -10, 50, -10, PAL.bark, 5) + `<path d="M-70 -10q-10 0 -10 -10" stroke="${PAL.bark}" stroke-width="5" fill="none"/>` + fill('M50 -10L10 -40L40 -50L60 -30L72 -44L76 -12Z', PAL.plumLit) + fill('M60 -30L72 -44L76 -12L50 -10Z', PAL.plum) + `</g>`;
    s += `<g transform="translate(960 612)">` + fill('M-16 0Q-30 -30 -14 -50L-10 -62H10L14 -50Q30 -30 16 0Z', PAL.teal) + fill('M2 0V-62H10L14 -50Q30 -30 16 0Z', PAL.tealDk) + `<path d="M0 -62Q4 -86 22 -90" stroke="${PAL.moss}" stroke-width="3" fill="none"/>` + fill('M22 -90q8 4 4 14q-8 -2 -4 -14z', PAL.roseLit) + `</g>`;
    s += `<g transform="translate(1070 612)">` + fill('M-34 0Q-38 -26 -10 -30Q20 -34 34 -18Q40 0 30 0Z', PAL.coral) + fill('M6 -31Q24 -32 34 -18Q40 0 30 0H6Z', PAL.coralDk) + `<path d="M-20 -20q16 -8 32 -4" stroke="${PAL.milk}" stroke-width="4" fill="none" opacity=".7"/></g>`;
    s += `<g transform="translate(1180 612)">${[0, 1, 2, 3].map(i => ell((i % 2) * 6 - 3, -6 - i * 9, 34 - i * 3, 6, [PAL.milk, PAL.tealLit, PAL.honeyLit, PAL.roseLit][i]) + ell((i % 2) * 6 - 3, -3 - i * 9, 34 - i * 3, 3, dk([PAL.milk, PAL.tealLit, PAL.honeyLit, PAL.roseLit][i], .12))).join('')}</g>`;
    s += `<g transform="translate(1300 612)">` + fill('M-14 -70H14V-26Q30 -24 32 -10Q30 0 14 0H-10Q-14 0 -14 -6Z', PAL.sage) + fill(rect(-14, -58, 28, 5), PAL.milk) + fill(rect(-14, -46, 28, 5), PAL.milk) + `</g>`;
    // posts (the right one leans a little)
    s += fill(rect(572, 232, 24, 670), PAL.wood) + fill(rect(572, 232, 8, 670), PAL.woodLit) + `<g transform="rotate(1.4 1416 900)">` + fill(rect(1404, 232, 24, 670), PAL.wood) + fill(rect(1418, 232, 10, 670), PAL.woodDk) + `</g>`;
    // the counter: plum with a lattice of gold, ochre bands, patches, a board nailed over a hole, gem bulbs
    const ctr = rect(560, 712, 880, 192);
    s += fill(ctr, PAL.plum) + split(ctr, 'M1300 700H1450V910H1270Z', PAL.plumDk) + pat(ctr, 'lattice', 'l', .1);
    s += fill(rect(566, 734, 868, 8), PAL.ochre) + fill(rect(566, 872, 868, 8), PAL.ochre);
    s += `<path d="M566 760${Array.from({ length: 43 }, (_, i) => `L${566 + (i + 1) * 20.2} ${i % 2 ? 760 : 750}`).join('')}" stroke="${PAL.ochreLit}" stroke-width="3" fill="none" opacity=".6"/>`;
    [[640, 778, 60, 40], [1260, 828, 80, 36], [1000, 846, 50, 22]].forEach(([x, y, w, h]) => s += fill(`M${x} ${y}l${w * .4} -6l${w * .6} 8l-6 ${h}l${-w * .7} 4Z`, PAL.woodLit) + fill(`M${x + w * .4} ${y - 6}l${w * .6} 8l-6 ${h}l${-w * .3} 2Z`, PAL.wood));
    s += `<g transform="rotate(-5 900 800)">` + fill(rect(830, 784, 150, 26), PAL.woodLit) + fill(rect(830, 802, 150, 8), PAL.wood) + circ(842, 797, 3.5, PAL.greyD) + circ(968, 797, 3.5, PAL.greyD) + `</g>`;
    for (let i = 0; i < 8; i++) { const x = 620 + i * 108, off = i === 2 || i === 6, c = off ? BULB_OFF : [PAL.roseLit, PAL.honeyLit, PAL.tealLit][i % 3]; s += fill(`M${x} 796L${x + 12} 808L${x} 820L${x - 12} 808Z`, c) + (off ? '' : fill(`M${x} 796L${x + 12} 808L${x} 808Z`, lit(c, .4))); }
    s += fill(rect(548, 690, 904, 26), PAL.wood) + fill(rect(548, 690, 904, 8), PAL.woodLit) + fill(rect(548, 710, 904, 6), PAL.woodDk);
    // NO REFUNDS card on the counter front
    s += `<g transform="translate(1240 770) rotate(6)">` + ln(0, -26, 0, -34, PAL.greyD, 3) + fill(rect(-74, -24, 148, 48), PAL.milk) + fill(rect(-74, 12, 148, 12), PAL.paper2) + txt(0, 9, 'NO REFUNDS', 22, PAL.vermDk, { font: 'Nunito', max: 128 }) + `</g>`;
    // the awning: coral, ochre and plum stripes, each split lit/shade; a patch; one torn scallop
    const n = 12, ax0 = 520, aw = 960 / n;
    for (let i = 0; i < n; i++) {
      const x0 = ax0 + i * aw, x1 = x0 + aw, c = [PAL.coral, PAL.ochre, PAL.plumLit][i % 3];
      const d = `M${f1(x0 + 8)} 206L${f1(x1 + 8)} 206L${f1(x1)} 286${i === 8 ? `L${f1(x1 - 14)} 300L${f1(x1 - 26)} 286L${f1(x0 + 26)} 302L${f1(x0 + 10)} 290` : `Q${f1(x0 + aw / 2)} 306 ${f1(x0)} 286`}Z`;
      s += fill(d, c) + split(d, poly([[x0 + aw * .55 + 8, 200], [x1 + 12, 200], [x1 + 2, 310], [x0 + aw * .5, 310]]), dk(c, .14));
    }
    s += `<g transform="translate(694 238) rotate(-6)">` + fill(rect(-26, -22, 52, 44), PAL.sageLit) + `<path d="M-26 -8H26M-26 8H26M-10 -22V22M8 -22V22" stroke="${PAL.sage}" stroke-width="3"/><path d="M-24 -20l4 4M-12 -20l4 4M2 -20l4 4M16 -20l4 4M-24 20l4 -4M-10 20l4 -4M4 20l4 -4M18 20l4 -4" stroke="${PAL.milk}" stroke-width="1.8"/></g>`;
    const top = poly([[512, 206], [1494, 206], [1484, 180], [522, 180]]);
    s += fill(top, PAL.ochre) + pat(top, 'dots', 'l', .5) + fill(rect(512, 202, 982, 4), PAL.ochreDk);
    // bunting: the stall is dressed for business
    s += bunting(-420, 250, 576, 236, 60, 9, [PAL.coral, PAL.ochre, PAL.plumLit, PAL.teal, PAL.sage], 0) + bunting(1430, 200, 2800, 230, 60, 12, [PAL.ochre, PAL.plumLit, PAL.coral, PAL.sage, PAL.teal], 1);
    // the marquee (crooked, with dark sockets where bulbs are missing)
    s += `<g transform="rotate(-1.6 1000 140)">` + fill(rect(694, 186, 12, 20), PAL.woodDk) + fill(rect(1294, 186, 12, 20), PAL.woodDk);
    s += fill(rect(560, 88, 880, 104), PAL.plumDk) + fill(rect(560, 88, 880, 12), PAL.plum) + fill(rect(572, 110, 856, 60), dk(PAL.plumDk, .14)) + fill(rect(560, 180, 880, 12), dk(PAL.plumDk, .2));
    for (let i = 0; i < 48; i++) { const [bx, by] = dealBulb(i); const off = DEAL_BULBS_OFF.includes(i) || DEAL_BULBS_FLICK.includes(i); if (i === 40) continue; s += off ? circ(bx, by, 5, BULB_OFF) : circ(bx, by, 5.5, BULB_ON); }
    const mq = "FELIX'S FAST DEALS", mqSize = f1(fitSize(mq.replace("'", '’'), 780, 58, 'Fraunces', 900, 1));
    s += `<text x="1000" y="161" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${mqSize}" letter-spacing="1"><tspan fill="${PAL.honeyLit}">FELIX’S</tspan> <tspan fill="${PAL.roseLit}">FAST DEALS</tspan></text></g>`;
    // TODAY ONLY placard in a bucket
    s += `<g transform="translate(520 900)">` + fill('M-30 0L-24 -46H24L30 0Z', PAL.slateLit) + fill('M4 0L4 -46H24L30 0Z', PAL.slate) + fill(rect(-4, -150, 8, 104), PAL.woodDk);
    s += `<g transform="translate(0 -184) rotate(-8)">` + fill(rect(-70, -40, 140, 80), PAL.honeyLit) + fill(rect(-70, 22, 140, 18), PAL.honey) + fill(rect(-62, -32, 124, 3), PAL.coral) + fill(rect(-62, 27, 124, 3), PAL.coral) + txt(0, -6, 'TODAY', 24, PAL.vermDk, { font: 'Nunito' }) + txt(0, 22, 'ONLY!', 24, PAL.vermDk, { font: 'Nunito' }) + `</g></g>`;
    // the arm, hook, giant price tag and the ball of string
    s += fill(rect(1420, 284, 292, 16), PAL.wood) + fill(rect(1420, 284, 292, 5), PAL.woodLit) + ln(1426, 372, 1520, 296, PAL.woodDk, 7);
    if (o.tag !== false) s += `<g transform="translate(1650 306)">${tagAndString({ text: o.text, sw: -3, sw2: 1.5 })}</g>`;
    s += ln(1650, 296, 1650, 306, PAL.greyD, 6) + circ(1650, 306, 5, PAL.greyD);
    // a tired armchair with a sprung spring (right)
    s += `<g transform="translate(2180 900)">` + fill('M-80 -60V-150Q0 -176 80 -150V-60Z', PAL.rose) + pat('M-80 -60V-150Q0 -176 80 -150V-60Z', 'dots', 'l', .35) + fill('M30 -60V-166Q60 -160 80 -150V-60Z', dk(PAL.rose, .14));
    s += fill('M-90 0V-60H90V0Z', dk(PAL.rose, .08)) + fill(rect(-112, -96, 36, 96), PAL.plumLit) + fill(rect(76, -96, 36, 96), PAL.plum) + fill(rect(-112, -96, 36, 10), lit(PAL.plumLit, .15));
    s += `<path d="M-10 -64q-10 -8 0 -14q10 -6 0 -14q-10 -6 0 -14q10 -6 4 -14" stroke="${PAL.grey}" stroke-width="4" fill="none"/>` + fill('M30 -120l20 6l-6 14Z', PAL.roseLit) + `</g>`;
    return STYLE.paint(s, 'paint');
  };
  SETS.dealsFront = () => {
    let s = tufts(-250, 260, 1094, 12, 1.45, 41, { dy: 22 });
    s += `<g transform="translate(260 1110) rotate(12)">` + fill('M-40 -20L30 -30L44 10L-30 24Z', PAL.milk) + fill('M-34 14L42 4L44 10L-30 24Z', PAL.paper2) + `<path d="M-24 -8L20 -16M-20 6L28 -2" stroke="${PAL.verm}" stroke-width="4"/></g>`;
    return STYLE.paint(s, 'paint');
  };
  SETS.dealsLive = (t) => {
    let s = '<g transform="rotate(-1.6 1000 140)">';
    DEAL_BULBS_FLICK.forEach((i, k) => { const on = noise(t * 9 + k * 31, 7 + k) > -.05; if (on) { const [bx, by] = dealBulb(i); s += circ(bx, by, 13, BULB_ON, 'opacity=".3"') + circ(bx, by, 5.5, BULB_ON); } });
    const [lx, ly] = dealBulb(40), a = Math.sin(t * 2.1) * 9;
    s += `<g transform="translate(${f1(lx)} ${ly}) rotate(${f2(a)})"><path d="M0 0C6 16 -6 30 0 44" stroke="${PAL.inkSoft}" stroke-width="2.5" fill="none"/>` + fill('M-4 44h8v6h-8z', PAL.grey) + circ(0, 58, 7, noise(t * 5, 3) > .25 ? BULB_ON : PAL.paper3) + `</g>`;
    return s + '</g>';
  };

  // ═══════════════════════ 4. BENNY'S WORKSHOP AT NIGHT ═══════════════════════
  // Landmarks: floor line y 900; braided rug centre (1060,960); blanket fort opening x 812..1348, y 676..900, pillows at
  // x 900 and 1262; candle flame (1560,772) = light-pool centre; round window centre (1480,400), opening r 150, sill top
  // y 548; wsn_win box x 1250 y 170 460 x 560. Night is told with flat planes: a dusky plum-slate shade laid on in rings
  // that step down toward the candle, and stepped honey rings for the candle light (no airbrush).
  const WS = { lx: 1560, ly: 772, wx: 1480, wy: 400, wr: 150, floor: 900 };
  const NIGHT = mx(PAL.slateDk, PAL.plumDk, .38);
  // [ring radius around the candle (0 = everywhere), [r g b gains, r g b offsets]]
  const WS_GRADES = [[0, [.4, .38, .5, .01, .01, .03]], [1400, [.5, .46, .56, .01, .01, .02]], [1050, [.62, .56, .62, .01, .01, .01]], [760, [.76, .68, .66, .02, .01, 0]], [480, [.92, .82, .72, .03, .02, 0]], [250, [1.02, .93, .8, .04, .03, .01]]];
  const gradeM = m => `${m[0]} 0 0 0 ${m[3]} 0 ${m[1]} 0 0 ${m[4]} 0 0 ${m[2]} 0 ${m[5]} 0 0 0 1 0`;
  const noiseF = (t, s = 0) => .5 + .32 * noise(t * 6.3, 11 + s) + .18 * noise(t * 13.7, 23 + s);
  const QUILT2 = [PAL.coral, PAL.ochre, PAL.teal, PAL.sage, PAL.paper2, PAL.plumLit];
  const FORT_FRONT = 'M760 596 C900 610 1260 610 1400 596 L1404 626 C1290 676 870 676 756 626Z';
  const FORT_L = 'M760 600 C740 700 716 800 688 904 L812 904 C800 820 790 720 800 640Z', FORT_R = 'M1400 600 C1420 700 1444 800 1472 904 L1348 904 C1360 820 1370 720 1360 640Z';
  // a planar bean leaf (heart shape split down the vein: lit half, shade half)
  const beanLeaf2 = (x, y, k, rot, col = PAL.moss) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f2(k)})">` +
    fill('M0 0C-30 -10 -46 -46 -30 -70C-18 -86 -4 -80 0 -66Z', lit(col, .1)) + fill('M0 0C30 -10 46 -46 30 -70C18 -86 4 -80 0 -66Z', dk(col, .16)) + ln(0, -4, 0, -60, dk(col, .3), 2.5) + `</g>`;
  const beanPod2 = (x, y, k, rot) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f2(k)})">` +
    fill('M0 0C8 20 10 60 2 100C-2 112 -10 112 -10 100C-6 60 -8 20 0 0Z', PAL.sage) + fill('M0 0C8 20 10 60 2 100C0 106 -3 108 -5 106C2 70 2 30 0 0Z', PAL.sageDk) +
    circ(-2, 36, 3.5, PAL.sageLit) + circ(-3, 60, 3.5, PAL.sageLit) + circ(-4, 84, 3.5, PAL.sageLit) + `</g>`;
  // half-built Back Scratcher: sage stick + carved wooden claw (claw optional)
  const CLAW = 'M-4 -12Q14 -16 22 -8L34 -14Q40 -10 34 -6L24 -2L36 2Q40 6 34 9L22 6L30 14Q32 20 26 18L14 10Q2 14 -4 10Z';
  const scratcher2 = (x, y, len, rot, claw = true) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})">` +
    fill(rect(0, -6, len, 12), PAL.sage) + fill(rect(0, 0, len, 6), PAL.sageDk) + fill(rect(8, -4, len - 18, 2.5), PAL.sageLit) +
    (claw ? `<g transform="translate(${len} 0)">${fill(CLAW, PAL.woodLit)}${fill('M-4 0H36L34 9L22 6L30 14Q32 20 26 18L14 10Q2 14 -4 10Z', PAL.wood)}</g>` : ln(len, -6, len + 6, -10, PAL.sageDk, 2.5) + ln(len, 6, len + 6, 10, PAL.sageDk, 2.5)) + `</g>`;
  // a little four-point star
  const star4b = (x, y, k, c = PAL.milk) => fill(`M${f1(x)} ${f1(y - 11 * k)}L${f1(x + 3 * k)} ${f1(y - 3 * k)}L${f1(x + 11 * k)} ${f1(y)}L${f1(x + 3 * k)} ${f1(y + 3 * k)}L${f1(x)} ${f1(y + 11 * k)}L${f1(x - 3 * k)} ${f1(y + 3 * k)}L${f1(x - 11 * k)} ${f1(y)}L${f1(x - 3 * k)} ${f1(y - 3 * k)}Z`, c);
  // patchwork quilt clipped to a path; o.shade darkens it (inside of the fort)
  function quilt(d, x0, y0, x1, y1, shade = 0) {
    const id = uid('stc');
    let g = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fill(d, QUILT2[0]) + `<g clip-path="url(#${id})">`, st = '';
    for (let i = 0, x = x0; x < x1; x += 74, i++) for (let j = 0, y = y0; y < y1; y += 66, j++) {
      const c = QUILT2[(i * 2 + j * 3) % 6], m = (i + j * 2) % 5;
      g += fill(rect(x, y, 74, 66), c) + fill(rect(x + 40, y, 34, 66), dk(c, .06));
      if (m === 1) g += pat(rect(x, y, 74, 66), 'dots', c === PAL.paper2 ? 'd' : 'l', .3);
      else if (m === 3) g += pat(rect(x, y, 74, 66), 'zigzag', 'l', .3);
      st += `M${x + 8} ${y + 7}h58M${x + 8} ${y + 59}h58M${x + 6} ${y + 9}v48`;
    }
    g += `<path d="${st}" stroke="${PAL.milk}" stroke-width="2" stroke-dasharray="5 6" opacity=".5" fill="none"/>`;
    if (shade) g += fill(rect(x0, y0, x1 - x0, y1 - y0), NIGHT, `opacity="${shade}"`);
    return g + `</g>`;
  }
  function wsRoom() {
    let s = '';
    // back wall: horizontal woven slats behind vertical bean poles
    s += fill(rect(-400, -300, 2800, 1700), PAL.bark);
    let a = '', b = '', hi = '', gap = '';
    for (let y = -300, i = 0; y < 900; y += 52, i++) { const d = rect(-400, y + 3, 2800, 46); if (i % 2) a += d; else b += d; hi += rect(-400, y + 6, 2800, 7); gap += rect(-400, y + 42, 2800, 7); }
    s += fill(a, PAL.wood) + fill(b, mx(PAL.wood, PAL.woodDk, .35)) + fill(hi, PAL.woodLit, 'opacity=".45"') + fill(gap, PAL.woodDk, 'opacity=".55"') + pat(rect(-400, -300, 2800, 1200), 'weave', 'd', .06);
    for (let x = -340, i = 0; x < 2400; x += 170, i++) {
      s += fill(rect(x - 15, -300, 30, 1200), PAL.sage) + fill(rect(x + 2, -300, 13, 1200), PAL.sageDk) + fill(rect(x - 11, -300, 5, 1200), PAL.sageLit, 'opacity=".7"');
      let lash = '';
      for (let y = -260 + (i % 2) * 52; y < 880; y += 104) { s += fill(rect(x - 16, y - 3, 32, 6), PAL.moss); lash += `M${x - 18} ${y + 18}L${x + 18} ${y + 30}M${x - 18} ${y + 30}L${x + 18} ${y + 18}`; }
      s += `<path d="${lash}" stroke="${PAL.ochreLit}" stroke-width="3.5" fill="none"/>`;
    }
    // a vine snaking across the wall, with bean leaves
    const vine = 'M-400 120 C0 60 300 200 700 140 C1100 80 1300 220 1700 170 C2000 130 2200 200 2400 160';
    s += `<path d="${vine}" stroke="${PAL.mossDk}" stroke-width="11" fill="none"/><path d="${vine}" stroke="${PAL.moss}" stroke-width="5" fill="none" transform="translate(0 -2)"/>`;
    [[60, 98, .7, -20], [380, 170, .65, 30], [880, 120, .7, -10], [1180, 150, .6, 40], [1860, 150, .7, -30], [2140, 170, .6, 20]].forEach(([x, y, k, r2], i) => s += beanLeaf2(x, y, k, r2, i % 2 ? PAL.moss : PAL.sageDk));
    // blueprint pinned above the bench (slate paper, milk lines)
    s += `<g transform="translate(330 330) rotate(-3)">` + fill(rect(-170, -110, 340, 220), PAL.slate) + fill(rect(-170, 60, 340, 50), PAL.slateDk, 'opacity=".35"') + pat(rect(-170, -110, 340, 220), 'grid', 'l', .12);
    s += `<rect x="-158" y="-98" width="316" height="196" fill="none" stroke="${PAL.slateLit}" stroke-width="2" stroke-dasharray="8 6"/>`;
    s += `<path d="M-120 50L100 -40M100 -40l18 -16l6 8l-10 8l14 2l-2 10l-16 -4l8 12l-8 6l-10 -14M-120 70H100M-120 64V76M100 64V76" stroke="${PAL.milk}" stroke-width="3" fill="none" opacity=".85"/>`;
    s += txt(0, -58, 'Bean-o-Matic v2', 34, PAL.milk, { font: 'Caveat', weight: 700 }) + circ(0, -104, 7, PAL.verm) + `</g>`;
    // little wall shelf with jars of bolts
    s += fill(rect(580, 430, 260, 14), PAL.woodDk) + fill(rect(580, 430, 260, 5), PAL.woodLit);
    [[610, PAL.grey], [668, PAL.ochre], [726, PAL.wood], [790, PAL.greyL]].forEach(([x, c], i) => {
      const y0 = 380 - i % 2 * 8, h = 50 + i % 2 * 8;
      s += fill(rect(x - 20, y0, 40, h), mx(PAL.paper2, PAL.tealLit, .25)) + fill(rect(x - 17, 404, 34, 24), c) + fill(rect(x + 4, 404, 13, 24), dk(c, .15)) + fill(rect(x - 14, y0 + 6, 5, h - 12), PAL.milk, 'opacity=".5"') + fill(rect(x - 22, y0 - 8, 44, 10), PAL.coralDk);
    });
    // round window: wooden ring frame, shutters with heart cut-outs
    const { wx, wy, wr } = WS;
    [[wx - wr - 118], [wx + wr + 40]].forEach(([x]) => {
      s += fill(rect(x, wy - 110, 78, 220), PAL.wood) + fill(rect(x + 40, wy - 110, 38, 220), PAL.woodDk) + fill(rect(x, wy - 110, 78, 12), PAL.woodLit) + pat(rect(x, wy - 110, 78, 220), 'stripes', 'd', .1);
      s += fill(`M${x + 39} ${wy - 2}c-10 -12 -22 0 -10 10l10 9l10 -9c12 -10 0 -22 -10 -10z`, PAL.barkDk);
    });
    s += circ(wx, wy, wr + 30, PAL.wood) + lune(wx, wy, wr + 30, wr + 30, 300, 120, PAL.woodDk) + lune(wx, wy, wr + 26, wr + 26, 160, 260, PAL.woodLit);
    let ticks = '';
    for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; ticks += `M${f1(wx + Math.cos(an) * (wr + 4))} ${f1(wy + Math.sin(an) * (wr + 4))}L${f1(wx + Math.cos(an) * (wr + 27))} ${f1(wy + Math.sin(an) * (wr + 27))}`; }
    s += `<path d="${ticks}" stroke="${PAL.bark}" stroke-width="3" opacity=".7"/>`;
    // workbench (left): legs, low shelf, top; cluttered
    s += fill(rect(-160, 664, 40, 240), PAL.woodDk) + fill(rect(640, 664, 40, 240), PAL.woodDk) + fill(rect(-150, 820, 820, 16), PAL.wood) + fill(rect(-150, 830, 820, 6), PAL.woodDk);
    s += crate(60, 820, 120, 70, '', { col: PAL.wood }) + crate(240, 820, 100, 56, '', { col: PAL.woodLit });
    s += `<g transform="translate(440 820)">` + fill('M-40 0V-50H40V0Z', PAL.slateLit) + fill('M8 0V-50H40V0Z', PAL.slate) + fill(rect(-40, -38, 80, 6), PAL.slateDk) + `<path d="M-30 -50Q0 -72 30 -50" stroke="${PAL.slateDk}" stroke-width="4" fill="none"/></g>`;
    s += fill(rect(-190, 636, 900, 32), PAL.woodLit) + fill(rect(-190, 656, 900, 12), PAL.wood) + fill(rect(-190, 636, 900, 5), lit(PAL.woodLit, .2)) + pat(rect(-190, 636, 900, 32), 'hstripes', 'd', .08);
    // back scratchers: one leaning on the wall, a bundle in a jar, two on the bench (one missing its claw)
    s += scratcher2(-60, 636, 300, -80) + `<g transform="translate(560 636)">${fill('M-30 0V-60H30V0Z', mx(PAL.paper2, PAL.tealLit, .3))}${fill('M-24 -6V-54H-16V-6Z', PAL.milk, 'opacity=".5"')}</g>` + scratcher2(540, 600, 160, -100, false) + scratcher2(568, 600, 170, -86) + scratcher2(590, 600, 150, -74, false);
    s += scratcher2(20, 626, 330, -4) + scratcher2(250, 618, 200, 6, false) + `<g transform="translate(470 624) rotate(30)">${fill(CLAW, PAL.woodLit)}</g>`;
    // gear contraption, magnifier lamp, wind-up robot, screwdriver, spring, goggles
    const gear = (gx, gy, gr, n, c) => { let g = ''; for (let i = 0; i < n; i++) g += `<rect transform="translate(${gx} ${gy}) rotate(${f1(i * 360 / n)})" x="-4" y="${f1(-gr - 7)}" width="8" height="9" fill="${c}"/>`; return g + ball(gx, gy, gr, c) + circ(gx, gy, gr * .35, dk(c, .3)); };
    s += `<g transform="translate(140 636)">` + fill(rect(-40, -14, 80, 14), PAL.woodDk) + ln(-20, -14, -20, -60, PAL.barkDk, 5) + ln(24, -14, 24, -46, PAL.barkDk, 5) + gear(-20, -66, 22, 8, PAL.ochre) + gear(24, -50, 15, 6, PAL.ochreDk) + `</g>`;
    s += `<g transform="translate(-110 636)">` + fill('M-30 0H30L20 -12H-20Z', PAL.slate) + `<path d="M0 -12L20 -110L80 -130" stroke="${PAL.slate}" stroke-width="8" fill="none"/>` + circ(98, -118, 30, PAL.slateDk) + circ(98, -118, 24, mx(PAL.tealLit, PAL.paper, .4)) + lune(98, -118, 24, 24, 160, 260, PAL.milk) + `</g>`;
    s += `<g transform="translate(400 636)">` + fill(rect(-22, -56, 44, 44), PAL.greyL) + fill(rect(2, -56, 20, 44), PAL.grey) + fill(rect(-16, -80, 32, 26), PAL.greyL) + fill(rect(2, -80, 14, 26), PAL.grey) + circ(-6, -68, 4, PAL.honeyLit) + circ(7, -68, 4, PAL.honeyLit) + ln(0, -80, 0, -92, PAL.greyD, 3) + circ(0, -95, 4, PAL.coral) + fill(rect(-16, -12, 10, 12), PAL.greyD) + fill(rect(6, -12, 10, 12), PAL.greyD) + `<path d="M22 -34h10m0 -8v16" stroke="${PAL.ochre}" stroke-width="4" fill="none"/></g>`;
    s += `<g transform="translate(300 630) rotate(-12)">` + fill(rect(-30, -6, 40, 12), PAL.coral) + fill(rect(-30, 0, 40, 6), PAL.coralDk) + ln(10, 0, 44, 0, PAL.grey, 5) + `</g><path d="M640 630q-6 -8 0 -12q6 -4 0 -12q-6 -4 0 -12q6 -4 0 -12" stroke="${PAL.grey}" stroke-width="4" fill="none"/>`;
    s += `<g transform="translate(660 618)">` + circ(-14, 0, 12, PAL.slate) + circ(14, 0, 12, PAL.slate) + circ(-14, 0, 8, mx(PAL.tealLit, PAL.paper, .5)) + circ(14, 0, 8, mx(PAL.tealLit, PAL.paper, .5)) + ln(-2, 0, 2, 0, PAL.slate, 3) + `</g>`;
    // floor: planks + braided rug
    const fy = WS.floor - 20;
    s += fill(rect(-400, fy, 2800, 900), PAL.wood) + fill(rect(-400, fy, 2800, 8), PAL.woodDk);
    let pl = '', jn = '';
    for (let i = 0; i < 9; i++) { const y = fy + i * 40 + i * i * 4; pl += `M-400 ${y}H2400`; for (let k = 0; k < 8; k++) { const x = -400 + ((k * 397 + i * 211) % 2800); jn += `M${x} ${y}v${40 + i * 8}`; } if (i % 2) s += fill(rect(-400, y, 2800, 40 + i * 8), PAL.woodLit, 'opacity=".2"'); }
    s += `<path d="${pl}" stroke="${PAL.woodDk}" stroke-width="4"/><path d="${jn}" stroke="${PAL.woodDk}" stroke-width="3" opacity=".7"/>`;
    [[440, 64, PAL.coral], [400, 54, PAL.ochre], [356, 45, PAL.teal], [306, 36, PAL.coral], [250, 27, PAL.ochreLit]].forEach(([rx, ry, c]) => s += ell(1060, 960, rx, ry, c) + `<ellipse cx="1060" cy="960" rx="${rx - 18}" ry="${f1(ry - 4.5)}" fill="none" stroke="${lit(c, .25)}" stroke-width="3" stroke-dasharray="10 8"/>`);
    s += ell(1060, 976, 440, 48, PAL.barkDk, 'opacity=".12"');
    // the blanket fort (inside); its front edge + side drapes are in the front plate
    [[780, 1], [1380, -1]].forEach(([x, k]) => s += `<g transform="translate(${x} 0) scale(${k} 1)">${ln(-6, 900, -6, 600, PAL.woodDk, 9)}${ln(40, 900, 40, 610, PAL.woodDk, 9)}</g>`);
    s += quilt('M772 600 C900 586 1260 586 1388 600 L1384 900 H776Z', 760, 570, 1400, 910, .58);
    s += ell(1080, 890, 250, 22, PAL.barkDk, 'opacity=".45"');
    s += ell(900, 862, 74, 40, PAL.paper2) + lune(900, 862, 74, 40, 300, 120, PAL.paper3) + lune(900, 862, 66, 34, 170, 260, PAL.milk);
    s += ell(1262, 858, 70, 42, PAL.tealLit) + lune(1262, 858, 70, 42, 300, 120, PAL.teal) + lune(1262, 858, 62, 36, 170, 260, lit(PAL.tealLit, .25));
    s += quilt('M760 600 C900 568 1260 568 1400 600 C1260 610 900 610 760 600Z', 750, 560, 1410, 620);
    // jar lantern on a thread spool (candle body; the flame is live)
    s += `<g transform="translate(${WS.lx} ${WS.floor})">` + fill('M-40 0V-14H40V0Z M-40 -58V-72H40V-58Z', PAL.woodLit) + fill('M8 0V-14H40V0Z M8 -58V-72H40V-58Z', PAL.wood) + fill('M-30 -14V-58H30V-14Z', PAL.coral) + fill('M8 -14V-58H30V-14Z', PAL.coralDk);
    s += `<path d="M-30 -24H30M-30 -34H30M-30 -44H30" stroke="${PAL.coralLit}" stroke-width="3" opacity=".8"/>`;
    s += fill(rect(-11, -118, 22, 46), PAL.milk) + fill(rect(2, -118, 9, 46), PAL.paper2) + `<path d="M-11 -110q4 10 0 18" stroke="${PAL.paper2}" stroke-width="3" fill="none"/>` + ln(0, -118, 0, -126, PAL.ink, 2.5);
    s += fill('M-30 -72V-160Q-30 -170 -22 -172H22Q30 -170 30 -160V-72Z', mx(PAL.paper, PAL.tealLit, .3), 'opacity=".4"') + fill('M18 -72V-164Q24 -166 30 -160V-72Z', mx(PAL.slateLit, PAL.tealLit, .4), 'opacity=".45"') + fill(rect(-26, -182, 52, 12), PAL.slate) + fill(rect(4, -182, 22, 12), PAL.slateDk) + `<path d="M-26 -176Q0 -230 26 -176" stroke="${PAL.slateDk}" stroke-width="3" fill="none"/>` + fill(rect(-24, -152, 5, 66), PAL.milk, 'opacity=".45"') + `</g>`;
    // stuff on the floor: book stack, toolbox
    s += `<g transform="translate(1780 900)">${[PAL.plum, PAL.teal, PAL.ochre, PAL.sageDk].map((c, i) => { const x = -70 + i * 5, w = 140 - i * 10, y = -26 - i * 26; return fill(rect(x, y, w, 26), c) + fill(rect(x, y + 18, w, 8), dk(c, .15)) + fill(rect(x + w - 16, y, 6, 26), lit(c, .35)); }).join('')}</g>`;
    s += `<g transform="translate(2020 900)">` + fill('M-80 0V-70H80V0Z', PAL.coral) + fill('M30 0V-70H80V0Z', PAL.coralDk) + fill(rect(-80, -52, 160, 6), PAL.coralDk) + `<path d="M-30 -70V-90H30V-70" stroke="${PAL.slateDk}" stroke-width="7" fill="none"/></g>`;
    // arched ribs + vine mass framing the cramped room
    const frame = 'M-400 -300 L-400 1400 L-170 1400 C-200 900 -150 330 160 80 C440 -120 760 -170 1000 -170 C1240 -170 1560 -120 1840 80 C2150 330 2200 900 2170 1400 L2400 1400 L2400 -300Z';
    const rib = 'M-170 1400 C-200 900 -150 330 160 80 C440 -120 760 -170 1000 -170 C1240 -170 1560 -120 1840 80 C2150 330 2200 900 2170 1400';
    s += fill(frame, mx(PAL.mossDk, NIGHT, .35)) + pat(frame, 'leaves', 'd', .12);
    s += `<path d="${rib}" stroke="${PAL.sageDk}" stroke-width="34" fill="none"/><path d="${rib}" stroke="${PAL.sage}" stroke-width="14" fill="none" transform="translate(-6 -6)"/>`;
    const r = RR(808);
    for (let i = 0; i < 30; i++) {
      const u = i / 29, an = Math.PI * (1 - u);
      const x = 1000 + Math.cos(an) * (1150 + r() * 80), y = 620 - Math.sin(an) * (790 + r() * 60);
      s += beanLeaf2(x, y, .9 + r() * .5, (u - .5) * 160 + (r() - .5) * 40, [PAL.moss, PAL.sageDk, PAL.mossDk][i % 3]);
    }
    [[420, -60, .9, 8], [700, -110, 1, -4], [1300, -110, 1, 6], [1560, -60, .9, -10], [560, -90, .8, 12], [1440, -90, .8, -6]].forEach(([x, y, k, rot]) => s += beanPod2(x, y, k, rot));
    // night: the room is graded in flat tonal steps, darkest and coolest at the edges, warm and light in rings that
    // step up toward the candle (the same room drawn through one colour-matrix grade per ring; no airbrush)
    const { lx, ly } = WS, rid = uid('stE2WsR');
    let defs = `<g id="${rid}">${s}</g>`, comp = '';
    WS_GRADES.forEach(([rr, m], i) => {
      const fid = `${rid}f${i}`, cid = `${rid}c${i}`;
      defs += `<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${gradeM(m)}"/></filter>`;
      if (rr) defs += `<clipPath id="${cid}"><circle cx="${lx}" cy="${ly}" r="${rr}"/></clipPath>`;
      comp += `<use href="#${rid}" filter="url(#${fid})"${rr ? ` clip-path="url(#${cid})"` : ''}/>`;
    });
    s = `<defs>${defs}</defs>` + STYLE.paint(comp, 'paint');
    // the window: night sky in flat bands, moon, stars, a far hill, leaves outside
    const wid = uid('stc');
    s += `<clipPath id="${wid}"><circle cx="${wx}" cy="${wy}" r="${wr}"/></clipPath><g clip-path="url(#${wid})">`;
    s += fill(rect(wx - wr, wy - wr, wr * 2, wr * 2), mx(PAL.slateDk, PAL.ink, .35)) + fill(rect(wx - wr, wy - 40, wr * 2, 200), PAL.slateDk) + fill(rect(wx - wr, wy + 40, wr * 2, 120), mx(PAL.slateDk, PAL.slate, .55));
    s += circ(wx + 40, wy - 36, 100, PAL.honeyLit, 'opacity=".06"') + circ(wx + 40, wy - 36, 70, PAL.honeyLit, 'opacity=".07"');
    [[wx - 90, wy - 70, .9], [wx - 40, wy - 110, .6], [wx + 100, wy + 30, .7], [wx - 110, wy + 10, .5], [wx + 20, wy + 60, .55], [wx - 60, wy + 40, .7], [wx + 120, wy - 60, .45]].forEach(([x, y, k]) => s += star4b(x, y, k, PAL.paper));
    s += fill(`M${wx + 72} ${wy - 92}A58 58 0 1 0 ${wx + 72} ${wy + 20}A46 46 0 1 1 ${wx + 72} ${wy - 92}Z`, PAL.honeyLit) + fill(`M${wx + 72} ${wy - 92}A58 58 0 0 0 ${wx + 16} ${wy - 30}A46 46 0 0 1 ${wx + 72} ${wy - 92}Z`, lit(PAL.honeyLit, .5));
    s += fill(`M${wx - wr} ${wy + 110}Q${wx - 60} ${wy + 70} ${wx + 30} ${wy + 100}T${wx + wr} ${wy + 90}V${wy + wr}H${wx - wr}Z`, dk(mx(PAL.slateDk, PAL.mossDk, .4), .15));
    const lv = mx(PAL.slateDk, PAL.mossDk, .55);
    s += beanLeaf2(wx - 120, wy + 150, 1.1, 30, lv) + beanLeaf2(wx - 150, wy + 70, .8, 70, lv) + beanLeaf2(wx + 136, wy - 120, .8, -140, lv);
    s += `<path d="M${wx - wr + 18} ${wy - 40}A${wr - 18} ${wr - 18} 0 0 1 ${wx - 30} ${wy - wr + 18}" stroke="${PAL.milk}" stroke-width="5" fill="none" opacity=".3"/></g>`;
    s += `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="${PAL.barkDk}" stroke-width="6"/>`;
    // a faint moonlight patch on the floor
    s += fill(`M${wx - 150} ${wy + 120}L${wx + 120} ${wy + 130}L${wx - 260} 1010L${wx - 640} 1000Z`, PAL.paper, 'opacity=".05"') + ell(wx - 460, 1000, 200, 24, PAL.paper, 'opacity=".07"');
    s += wsSill2();
    return s;
  }
  const wsSill2 = () => fill(rect(WS.wx - 150, 548, 300, 26), mx(PAL.wood, NIGHT, .18)) + fill(rect(WS.wx - 150, 548, 300, 7), mx(PAL.woodLit, PAL.honeyLit, .25)) + fill(rect(WS.wx - 150, 566, 300, 8), mx(PAL.woodDk, NIGHT, .25));
  SETS.workshopNight = () => wsRoom();
  // the wall, frame and sill around the window with the opening cut out (draw over a head that pops in)
  SETS.workshopNightWin = () => {
    const { wx, wy, wr } = WS, id = uid('stc');
    return `<defs><clipPath id="${id}"><path d="M${wx - 230} ${wy - 230}H${wx + 230}V${wy + 330}H${wx - 230}Z M${wx - wr} ${wy}a${wr} ${wr} 0 1 0 ${wr * 2} 0a${wr} ${wr} 0 1 0 ${-wr * 2} 0Z" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#${id})">${wsRoom()}</g>${wsSill2()}<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="${PAL.barkDk}" stroke-width="6"/>`;
  };
  SETS.workshopNightFront = () => {
    // the blanket fort's front edge + side drapes (in front of whoever sits inside), half in shade
    const gF = (id, m) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${gradeM(m)}"/></filter>`;
    let f = `<defs>${gF('stE2WsFl', WS_GRADES[2][1])}${gF('stE2WsFr', WS_GRADES[4][1])}${gF('stE2WsFf', WS_GRADES[3][1])}</defs>`;
    const folds = (d) => `<path d="${d}" stroke="${PAL.barkDk}" stroke-width="4" fill="none" opacity=".3"/>`;
    f += `<g filter="url(#stE2WsFl)">${quilt(FORT_L, 680, 590, 820, 910)}${folds('M752 700Q760 800 744 900M792 680Q790 780 796 900')}</g>`;
    f += `<g filter="url(#stE2WsFr)">${quilt(FORT_R, 1340, 590, 1480, 910)}${folds('M1408 700Q1400 800 1416 900M1368 680Q1370 780 1364 900')}</g>`;
    let fe = quilt(FORT_FRONT, 750, 590, 1410, 680);
    // pompoms along the sagging front edge
    for (let i = 0; i <= 14; i++) { const u = i / 14, x = lerp(762, 1398, u), y = 626 + Math.sin(u * Math.PI) * 44 + 10; fe += ball(x, y, 8, i % 2 ? PAL.ochreLit : PAL.paper2); }
    f += `<g filter="url(#stE2WsFf)">${fe}</g>`;
    let s = STYLE.paint(f, 'soft');
    // foreground clutter, deep in shadow
    let g = `<g transform="translate(-140 1180)">` + fill('M-160 0V-150H160V0Z', PAL.wood) + fill('M60 0V-150H160V0Z', PAL.woodDk) + fill('M-160 -116H160V-104H-160ZM-160 -46H160V-34H-160Z', PAL.woodDk) + txt(0, -64, 'BOLTS', 40, PAL.barkDk, { max: 220 }) + `</g>`;
    g += `<g transform="translate(60 1190)">${scratcher2(0, -40, 380, -38)}</g>`;
    g += beanLeaf2(-60, -120, 2.4, 160, PAL.moss) + beanLeaf2(120, -160, 1.8, 200, PAL.mossDk) + beanPod2(240, -200, 1.4, 10);
    g += beanLeaf2(2040, -120, 2.3, 200, PAL.moss) + beanPod2(1880, -200, 1.3, -8);
    g += `<g transform="translate(2060 1170)">` + ell(0, 0, 170, 60, PAL.teal) + lune(0, 0, 170, 60, 300, 120, PAL.tealDk) + `<path d="M-120 -20Q0 -60 120 -20" stroke="${PAL.tealDk}" stroke-width="6" fill="none"/></g>`;
    s += `<defs><filter id="stE2WsFg" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".42 0 0 0 .01  0 .4 0 0 .01  0 0 .48 0 .02  0 0 0 1 0"/></filter></defs><g filter="url(#stE2WsFg)">${STYLE.paint(g, 'soft')}</g>`;
    return s;
  };
  // live: a breathing warm pool over everything (it lights the characters), the glow and the candle flame
  SETS.workshopNightLive = (t, o = {}) => {
    const k = noiseF(t), k2 = noiseF(t, 5), { lx, ly } = WS;
    const fx = lx + noise(t * 4.1, 2) * 2.5, sway = noise(t * 3.3, 4) * 7;
    let s = '';
    s += circ(fx, ly, 420 + k * 40, PAL.ochreLit, `opacity="${f2(.04 + .03 * k)}"`) + circ(fx, ly, 240 + k * 24, PAL.ochreLit, `opacity="${f2(.05 + .04 * k)}"`);
    s += circ(fx, ly - 4, 40 + k2 * 8, 'url(#stGlow)', `opacity="${f2(.8 + .2 * k2)}"`);
    s += `<g transform="translate(${f1(fx)} ${ly + 8}) rotate(${f2(sway)})">${flame(0, 0, .3 + k * .05, { t, cols: [PAL.ochre, PAL.honeyLit, PAL.milk] })}</g>`;
    return s;
  };

  // ═══════════════════════ 5. TRADING POST FRONT STEPS ═══════════════════════
  // Landmarks: door centre x 1100 (x 985..1215), arch top y 362, threshold y 820; sign centre (1100,60) 780 x 100;
  // awning y 152..284 (x 420..1840); porch top y 820, step 2 top y 882, step 1 top y 944, street y 1000, steps x 460..1740;
  // windows x 560..860 and 1340..1640, y 380..640 (+ 2180..2480); broom x 1662; newel posts x 468 / 1732; flower pots
  // x 530 / 1670; building corner x 380 with the square (Honeycomb Bank door ~(150,760), lamp post, bunting) left of it.
  const PS = { door: 1100, dw: 230, dTop: 362, porch: 820, s2: 882, s1: 944, street: 1000, corner: 380 };
  const TIMBER = mx(PAL.ochreLit, PAL.woodLit, .45);
  // a colour-matrix filter that hazes toward a colour (k 0..1) or grades by channel gains
  const hazeF = (id, k, col = HAZE) => { const n = parseInt(col.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => f2(v / 255 * k)); return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${f2(1 - k)} 0 0 0 ${c[0]} 0 ${f2(1 - k)} 0 0 ${c[1]} 0 0 ${f2(1 - k)} 0 ${c[2]} 0 0 0 1 0"/></filter>`; };
  const gradeF = (id, m) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${gradeM(m)}"/></filter>`;
  // the Honeycomb Bank (the square's folk bank, as in v2/sets.js); base centre (x,y), door at local (0,0) 88 x 128
  function honeyBank2(x, y, s, o = {}) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    const W0 = -186, W = 372, H = 196;
    g += box(-120, -H + 4, 240, 66, { col: PAL.honey, pat: 'hex', patOp: .14 });
    g += windows(-100, -H - 48, 6, 1, 18, 22, 18, 0, { col: PAL.woodDk, kind: 'round', lit: .5, litCol: PAL.honeyLit, seed: 3 });
    g += roof('dome', -128, -H - 60, 256, 170, { col: PAL.ochre, over: 0, ribs: 8, finial: 'acorn', fs: 1.7 });
    g += fill(rect(-132, -H - 66, 264, 12), PAL.ochreDk);
    g += box(W0, 0, W, H, { col: PAL.honey, side: 40, rise: 20, pat: 'hex', patOp: .16, sideCol: PAL.ochreDk, patSide: 'hex' });
    g += meander(W0 - 10, -H - 6, W + 20, 30, { col: PAL.woodDk, bg: PAL.honeyLit, edge: PAL.woodDk, every: 6 });
    g += fill(poly([[W0 + W + 10, -H - 6], [W0 + W + 52, -H - 26], [W0 + W + 52, -H + 4], [W0 + W + 10, -H + 24]]), dk(PAL.ochreDk, .1));
    [-140, -62, 62, 140].forEach(cx => { g += fill(rect(cx - 15, -H + 24, 30, H - 34), PAL.paper) + fill(rect(cx + 1, -H + 24, 14, H - 34), PAL.paper3) + pat(rect(cx - 15, -H + 24, 30, H - 34), 'stripes', 'd', .07) + fill(rect(cx - 20, -H + 24, 40, 10), PAL.paper2) + fill(rect(cx - 20, -12, 40, 12), PAL.paper2); });
    g += arch(0, 0, 88, 128, PAL.woodDk, { door: true, frame: 8, frameCol: PAL.ochreDk });
    g += signBoard(0, o.signY || -H + 50, 230, 44, 'HONEYCOMB BANK', { size: 22, bg: PAL.milk, ink: PAL.woodDk, trim: PAL.ochre });
    g += fill(rect(W0 + 20, -10, W - 40, 10), PAL.paper3) + fill(rect(W0 + 40, -20, W - 80, 10), PAL.paper2);
    [-166, 166].forEach(cx => { g += `<path d="M${cx - 14} 0C${cx - 22} -14 ${cx - 18} -30 ${cx - 10} -36H${cx + 10}C${cx + 18} -30 ${cx + 22} -14 ${cx + 14} 0Z" fill="${PAL.coral}"/><path d="M${cx} 0C${cx + 14} -14 ${cx + 18} -30 ${cx + 10} -36H${cx}Z" fill="${PAL.coralDk}"/>` + flower(cx, -44, 7, PAL.ochreLit, { center: PAL.coralDk }); });
    return g + `</g>`;
  }
  SETS.postStepsBack = () => {
    let s = STYLE.paint(skyRect('stE2PsSky', -400, -200, 3200, 1500, MORNING, 53) + sun(120, 150, 56) + cloud(-200, 300, .8) + cloud(380, 120, .7) + cloud(1400, 160, 1) + cloud(2300, 220, .9), 'soft');
    let land = '';
    land += hillBand('M-400 640 C-100 560 300 580 700 610 C1200 570 1800 540 2800 620 L2800 1300 L-400 1300Z', far(mx(PAL.sage, PAL.ochreLit, .15), .38));
    [[-260, 680, .7], [-100, 660, .6], [700, 660, .6], [-330, 690, .5]].forEach(([x, y, k], i) => land += tree(x, y, k * .8, { kind: i === 1 ? 'pair' : 'lolly', col: far(i % 2 ? PAL.sageDk : PAL.sage, .3), trunk: far(PAL.barkDk, .3), seed: i + 71 }));
    land += hillBand('M-400 700 C0 650 500 670 900 690 C1400 660 2000 650 2800 690 L2800 1300 L-400 1300Z', far(GRASS, .2), { pat: 'seeds', op: .05 });
    land += `<defs>${hazeF('stE2PsHz', .14)}</defs><g filter="url(#stE2PsHz)">${cottage(-180, 790, .7, { wall: PAL.paper2, roof: PAL.plum, door: PAL.slate })}${honeyBank2(150, 800, .6, { signY: -232 })}</g>`;
    land += cobbles(-400, 796, 2800, 1300, 41);
    return s + STYLE.paint(land, 'paint');
  };
  // a shop window with goods + a flower box (side < 0: preserves + seed cakes; > 0: grain, apples, turnips, OATS)
  function psWindow2(x0, x1, y0, y1, side) {
    const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, sh = y0 + h * .52;
    let s = fill(rect(x0 - 16, y0 - 16, w + 32, h + 32), PAL.woodDk) + fill(rect(x0 - 16, y0 - 16, w + 32, 7), PAL.wood);
    s += fill(rect(x0, y0, w, h), mx(PAL.honeyLit, PAL.paper, .45)) + fill(rect(x0, y0, w, h * .3), mx(PAL.sky, PAL.paper, .3)) + fill(rect(x0, y0 + h * .3, w, 6), PAL.paper3, 'opacity=".6"');
    s += fill(rect(x0 + 4, sh, w - 8, 10), PAL.wood) + fill(rect(x0 + 4, y1 - 14, w - 8, 10), PAL.wood) + fill(rect(x0 + 4, sh + 6, w - 8, 4), PAL.woodDk);
    if (side < 0) {
      for (let i = 0; i < 5; i++) { const jx = x0 + 34 + i * (w - 68) / 4, c = [PAL.coral, PAL.sage, PAL.plumLit, PAL.ochre, PAL.coral][i]; s += fill(rect(jx - 18, sh - 44, 36, 44), mx(PAL.paper, PAL.tealLit, .2)) + fill(rect(jx - 15, sh - 28, 30, 26), c) + fill(rect(jx + 2, sh - 28, 13, 26), dk(c, .14)) + fill(rect(jx - 20, sh - 52, 40, 10), PAL.coralDk) + fill(rect(jx - 10, sh - 24, 20, 12), PAL.milk, 'opacity=".75"'); }
      for (let i = 0; i < 3; i++) { const cx2 = x0 + 60 + i * (w - 120) / 2, cy2 = y1 - 14; s += fill(`M${f1(cx2 - 40)} ${cy2}V${cy2 - 22}Q${f1(cx2)} ${cy2 - 46} ${f1(cx2 + 40)} ${cy2 - 22}V${cy2}Z`, PAL.ochreLit) + fill(`M${f1(cx2)} ${cy2}V${cy2 - 34}Q${f1(cx2 + 26)} ${cy2 - 34} ${f1(cx2 + 40)} ${cy2 - 22}V${cy2}Z`, PAL.ochre) + [-18, -4, 12, 24].map(k => seedDotS(cx2 + k, cy2 - 24 + Math.abs(k) * .2)).join(''); }
    } else {
      for (let i = 0; i < 4; i++) { const bx = x0 + 44 + i * (w - 88) / 3, c = [PAL.ochre, PAL.honeyLit, PAL.wood, PAL.woodLit][i]; s += fill(`M${f1(bx - 30)} ${f1(sh)}Q${f1(bx)} ${f1(sh - 70)} ${f1(bx + 30)} ${f1(sh)}Z`, c) + fill(`M${f1(bx)} ${f1(sh)}V${f1(sh - 35)}Q${f1(bx + 18)} ${f1(sh - 28)} ${f1(bx + 30)} ${f1(sh)}Z`, dk(c, .12)); }
      [[x0 + 50, y1 - 26], [x0 + 80, y1 - 26], [x0 + 64, y1 - 46]].forEach(([ax, ay]) => s += ball(ax, ay, 15, PAL.coral));
      [[x1 - 60, y1 - 30], [x1 - 100, y1 - 30], [x1 - 80, y1 - 52]].forEach(([tx, ty]) => s += ell(tx, ty, 14, 17, PAL.plumLit) + lune(tx, ty, 14, 17, 300, 120, PAL.plum) + fill(`M${tx} ${ty - 15}l-6 -12l6 4l5 -11l1 15z`, PAL.moss));
      s += `<g transform="translate(${cx} ${y1 - 14})">` + fill('M-36 0Q-40 -50 -26 -64H26Q40 -50 36 0Z', PAL.woodLit) + fill('M4 0V-64H26Q40 -50 36 0Z', PAL.wood) + fill('M-26 -64Q0 -74 26 -64L24 -58Q0 -66 -24 -58Z', PAL.woodDk) + txt(0, -24, 'OATS', 18, PAL.barkDk, { font: 'Nunito' }) + `</g>`;
    }
    // mullions + reflections
    s += fill(rect(cx - 4, y0, 8, h), PAL.woodDk) + fill(rect(x0, (y0 + y1) / 2 - 4, w, 8), PAL.woodDk);
    s += `<path d="M${x0 + 16} ${y0 + 50}L${x0 + 56} ${y0 + 14}M${x0 + 18} ${y0 + 80}L${x0 + 82} ${y0 + 22}M${cx + 18} ${y0 + 46}L${cx + 52} ${y0 + 16}" stroke="${PAL.milk}" stroke-width="6" opacity=".55"/>`;
    // flower box
    s += fill(rect(x0 - 30, y1 + 18, w + 60, 46), PAL.wood) + fill(rect(x0 - 30, y1 + 50, w + 60, 14), PAL.woodDk) + fill(rect(x0 - 30, y1 + 18, w + 60, 6), PAL.woodLit) + pat(rect(x0 - 30, y1 + 18, w + 60, 46), 'hstripes', 'd', .08);
    const r = RR(x0);
    for (let i = 0; i < 9; i++) { const fx = x0 - 10 + i * (w + 20) / 8; s += tuft(fx, y1 + 22, 1.05, { col: i % 2 ? PAL.moss : PAL.sageDk, seed: x0 + i }); }
    for (let i = 0; i < 7; i++) { const fx = x0 + 6 + i * (w - 12) / 6; s += flower(fx, y1 + 2 - r() * 12, 8.5, [PAL.coral, PAL.ochreLit, PAL.plumLit, PAL.milk, PAL.roseLit][i % 5], { center: PAL.ochreDk }); }
    s += `<path d="M${x0 - 20} ${y1 + 64}q-10 30 4 56M${x1 + 10} ${y1 + 64}q12 26 -2 50" stroke="${PAL.moss}" stroke-width="5" fill="none"/>` + leaf(x0 - 16, y1 + 104, .32, 200, PAL.moss) + leaf(x1 + 8, y1 + 100, .3, 160, PAL.moss);
    return s;
  }
  const seedDotS = (x, y) => circ(x, y, 3.5, PAL.woodDk);
  // the closed door: plum planks in the same arch, a round window, the knob, the OPEN sign on its string
  function psDoorClosed2(withSign = true) {
    const { door, dw, dTop, porch } = PS;
    const d = `M${door - dw / 2} ${porch}V${dTop + 40}Q${door} ${dTop - 44} ${door + dw / 2} ${dTop + 40}V${porch}Z`;
    let s = fill(d, PAL.plumDk) + split(d, rect(door + 10, dTop - 50, dw, porch - dTop + 60), dk(PAL.plumDk, .14)) + pat(d, 'stripes', 'd', .12);
    let pl = ''; for (let i = 1; i < 4; i++) pl += `M${door - dw / 2 + i * dw / 4} ${dTop + 10}V${porch - 4}`;
    s += `<path d="${pl}" stroke="${dk(PAL.plumDk, .25)}" stroke-width="4"/>` + fill(rect(door - dw / 2, dTop + 200, dw, 12), dk(PAL.plumDk, .2)) + fill(rect(door - dw / 2, porch - 70, dw, 12), dk(PAL.plumDk, .2));
    s += circ(door, dTop + 60, 38, PAL.woodDk) + circ(door, dTop + 60, 32, PAL.honeyLit) + lune(door, dTop + 60, 32, 32, 300, 120, PAL.honey) + `<path d="M${door - 32} ${dTop + 60}H${door + 32}M${door} ${dTop + 28}V${dTop + 92}" stroke="${PAL.woodDk}" stroke-width="4"/>`;
    s += ball(door + 78, dTop + 250, 10, PAL.ochre);
    if (withSign) s += `<path d="M${door - 40} ${dTop + 136}L${door} ${dTop + 112}L${door + 40} ${dTop + 136}" stroke="${PAL.ochreLit}" stroke-width="2.5" fill="none"/>` + circ(door, dTop + 112, 4, PAL.ochre) + `<g transform="translate(${door} ${dTop + 158})">${fill(rect(-56, -22, 112, 44), PAL.sageDk)}${fill(rect(-56, 12, 112, 10), dk(PAL.sageDk, .15))}${fill(rect(-50, -16, 100, 2.5), PAL.sageLit)}${txt(0, 10, 'OPEN', 28, PAL.milk, { font: 'Nunito' })}</g>`;
    return s;
  }
  SETS.postSteps = () => {
    const { door, dw, dTop, porch, s2, s1, street, corner } = PS;
    let s = '';
    // the plaza receding past the corner + the street
    s += cobbles(-400, 790, corner + 40, 1400, 43) + cobbles(-400, street - 40, 2800, 1400, 44);
    s += lampPost(250, 905, 1.1);
    // facade: honey timber planks, a lit corner, the corner post
    s += fill(rect(corner, -200, 2800 - corner, porch + 220), TIMBER) + pat(rect(corner, -200, 2800 - corner, porch + 220), 'hstripes', 'd', .07);
    let pl = ''; for (let y = -170; y < porch; y += 38) pl += `M${corner + 3} ${y}H2800`;
    s += `<path d="${pl}" stroke="${dk(TIMBER, .14)}" stroke-width="3.5"/>` + fill(rect(corner + 18, -200, 26, porch + 200), lit(TIMBER, .16), 'opacity=".7"');
    s += fill(rect(corner - 18, -200, 36, porch + 220), PAL.woodDk) + fill(rect(corner - 18, -200, 12, porch + 220), PAL.wood);
    // roof eave at the very top: coral scales
    s += fill(`M${corner - 60} -200H2800V-110H${corner - 40}Z`, PAL.coral) + pat(`M${corner - 60} -200H2800V-110H${corner - 40}Z`, 'scales', 'd', .18) + fill(rect(corner - 40, -124, 2840 - corner, 14), PAL.coralDk) + fill(rect(corner - 40, -110, 2840 - corner, 12), dk(TIMBER, .3), 'opacity=".5"');
    // sign + awning (turnip plum and milk stripes with a scalloped valance, like the square's Trading Post)
    s += signBoard(door, 60, 780, 100, "TURNIP'S TRADING POST", { size: 62 });
    const ax0 = corner + 40, ax1 = 1840, n = 16, aw = (ax1 - ax0) / n;
    s += fill(rect(ax0 - 10, 252, ax1 - ax0 + 20, 44), dk(TIMBER, .3), 'opacity=".22"');
    for (let i = 0; i < n; i++) {
      const xa = ax0 + i * aw, c = i % 2 ? PAL.milk : PAL.plum;
      const d = `M${f1(xa)} 168L${f1(xa + aw)} 168L${f1(xa + aw)} 262Q${f1(xa + aw * .5)} 284 ${f1(xa)} 262Z`;
      s += fill(d, c) + split(d, rect(xa + aw * .55, 160, aw, 130), dk(c, .08)) + fill(rect(xa, 168, aw, 16), dk(c, .14), 'opacity=".6"');
    }
    s += fill(rect(ax0 - 10, 152, ax1 - ax0 + 20, 18), PAL.plumDk) + fill(rect(ax0 - 10, 152, ax1 - ax0 + 20, 5), PAL.plumLit);
    // windows with goods + flower boxes
    s += psWindow2(560, 860, 380, 640, -1) + psWindow2(1340, 1640, 380, 640, 1);
    // door frame (same arch as Style 1) + the closed door
    const fr = `M${door - dw / 2 - 20} ${porch}V${dTop + 40}Q${door} ${dTop - 64} ${door + dw / 2 + 20} ${dTop + 40}V${porch}Z`;
    s += fill(fr, PAL.woodDk) + split(fr, rect(door + dw / 2, dTop - 80, 40, porch), dk(PAL.woodDk, .15)) + pat(fr, 'brick', 'd', .08);
    s += psDoorClosed2();
    // Mrs Turnip's sad three-bristle broom, leaning by the window
    s += `<g transform="translate(1662 818) rotate(5)">` + fill(rect(-5, -430, 10, 330), PAL.woodLit) + fill(rect(0, -430, 5, 330), PAL.wood) + fill('M-34 0L34 0L20 -100H-20Z', PAL.ochreLit) + fill('M0 0L34 0L20 -100H0Z', PAL.ochre) + `<path d="M-18 -6L-10 -92M0 -6V-92M18 -6L10 -92" stroke="${PAL.ochreDk}" stroke-width="3"/>` + fill(rect(-22, -114, 44, 16), PAL.coral) + fill(rect(2, -114, 20, 16), PAL.coralDk) + `</g>`;
    // produce crates (apples, turnips)
    s += `<g transform="translate(1800 820)">${crate(0, 0, 140, 70, '', { col: PAL.wood })}${[[-44, -76], [-14, -82], [16, -78], [46, -74], [-28, -98], [2, -100], [32, -96]].map(([x, y]) => ball(x, y, 16, PAL.coral)).join('')}</g>`;
    s += `<g transform="translate(1960 820)">${crate(0, 0, 128, 64, '', { col: PAL.woodLit })}${[[-36, -74], [-6, -80], [24, -74], [-20, -96], [10, -98]].map(([x, y]) => ell(x, y, 14, 17, PAL.plumLit) + lune(x, y, 14, 17, 300, 120, PAL.plum) + fill(`M${x} ${y - 15}l-6 -12l6 4l5 -11l1 15z`, PAL.moss)).join('')}</g>`;
    // the third window further right (seen on pans)
    s += psWindow2(2180, 2480, 380, 640, -1);
    // porch boards + wide steps
    s += fill(rect(corner, porch - 14, 2800 - corner, 14), PAL.woodLit) + fill(rect(corner, porch, 2800 - corner, street - porch), PAL.woodDk) + pat(rect(corner, porch, 2800 - corner, street - porch), 'stripes', 'd', .08);
    let bl = ''; for (let x = corner + 60; x < 2800; x += 120) bl += `M${x} ${porch + 6}V${street - 6}`;
    s += `<path d="${bl}" stroke="${PAL.bark}" stroke-width="4"/>`;
    const step = (x0, x1, top, riser) => {
      let g = fill(rect(x0, top, x1 - x0, 16), PAL.woodLit) + fill(rect(x0, top, x1 - x0, 5), lit(PAL.woodLit, .22)) + fill(rect(x0 + 4, top + 16, x1 - x0 - 8, riser), PAL.wood) + fill(rect(x0 + 4, top + 16, x1 - x0 - 8, 10), PAL.woodDk) + pat(rect(x0 + 4, top + 16, x1 - x0 - 8, riser), 'hstripes', 'd', .06);
      let j = ''; for (let i = 0; i < Math.floor((x1 - x0) / 160); i++) j += `M${x0 + 80 + i * 160} ${top + 26}V${top + riser + 10}`;
      return g + `<path d="${j}" stroke="${PAL.woodDk}" stroke-width="3"/>`;
    };
    s += step(520, 1680, porch, 46) + step(490, 1710, s2, 46) + step(460, 1740, s1, 40);
    // newel posts with acorn tops
    [468, 1732].forEach(x => s += fill(rect(x - 16, s1 - 120, 32, 136), PAL.wood) + fill(rect(x + 2, s1 - 120, 14, 136), PAL.woodDk) + fill(rect(x - 20, s1 - 124, 40, 10), PAL.woodDk) + acorn(x, s1 - 146, .42));
    // flower pots on the step ends
    [530, 1670].forEach(x => s += `<g transform="translate(${x} ${s1})">${fill('M-22 0L-28 -40H28L22 0Z', PAL.coralDk)}${fill('M4 0L6 -40H28L22 0Z', dk(PAL.coralDk, .12))}${fill(rect(-30, -44, 60, 8), PAL.coral)}${tuft(-8, -42, .85, { col: PAL.moss, seed: x })}${tuft(10, -42, .75, { col: PAL.sageDk, seed: x + 1 })}${flower(-6, -62, 7, PAL.coral, { center: PAL.ochreDk })}${flower(10, -66, 7, PAL.ochreLit, { center: PAL.coralDk })}</g>`);
    // street-side tufts
    s += tufts(-360, 330, street + 30, 10, 1.05, 77, { dy: 30, flowers: true });
    return STYLE.paint(s, 'paint');
  };
  SETS.postStepsDoor = (o = {}) => {
    const open = clamp(o.open || 0); if (open <= 0) return '';
    const { door, dw, dTop, porch } = PS, id = uid('stc');
    const arc = `M${door - dw / 2} ${porch}V${dTop + 40}Q${door} ${dTop - 44} ${door + dw / 2} ${dTop + 40}V${porch}Z`;
    let s = fill(arc, PAL.bark);
    // the warm shop behind the doorway: honey wall, a shelf of jars, the counter
    s += `<clipPath id="${id}"><path d="${arc}"/></clipPath><g clip-path="url(#${id})">` + fill(rect(door - dw / 2, dTop - 50, dw, porch - dTop + 50), PAL.honeyLit) + pat(rect(door - dw / 2, dTop - 50, dw, porch - dTop + 50), 'hstripes', 'd', .06);
    s += fill(rect(door - dw / 2, dTop + 146, dw, 10), PAL.woodDk) + [0, 1, 2].map(i => { const c = [PAL.ochre, PAL.coral, PAL.sage][i], x = door - 90 + i * 66; return fill(rect(x, dTop + 96, 44, 52), c) + fill(rect(x + 24, dTop + 96, 20, 52), dk(c, .14)) + fill(rect(x - 2, dTop + 90, 48, 9), PAL.coralDk); }).join('');
    s += fill(rect(door - dw / 2, porch - 150, dw, 150), PAL.wood) + fill(rect(door - dw / 2, porch - 160, dw, 16), PAL.woodLit) + fill(rect(door - dw / 2, porch - 144, dw, 8), PAL.woodDk) + `</g>`;
    // the door panel swung inward (hinged on the left)
    const k = Math.cos(open * Math.PI * .45), w = dw * k;
    s += `<g transform="translate(${door - dw / 2} 0) scale(${f2(Math.max(.08, k))} 1) translate(${-(door - dw / 2)} 0)">${psDoorClosed2(false)}</g>`;
    s += fill(rect(door - dw / 2 + w, dTop + 30, 10, porch - dTop - 30), PAL.barkDk, 'opacity=".3"');
    return s;
  };
  SETS.postStepsFront = () => {
    let s = '';
    for (let i = 0; i < 13; i++) s += tuft(-280 + i * 240 + (i % 3) * 36, 1094 + (i % 2) * 22, 1.5, { col: [PAL.moss, PAL.sageDk, mx(PAL.sage, PAL.ochre, .25)][i % 3], seed: 90 + i, n: 6 });
    s += `<g transform="translate(-60 1130)">` + fill('M-70 0L-60 -110H60L70 0Z', PAL.wood) + fill('M10 0L14 -110H60L70 0Z', PAL.woodDk) + fill('M-67 -42H67V-32H-67ZM-63 -84H63V-74H-63Z', PAL.slate);
    s += tuft(-30, -110, 1.5, { col: PAL.moss, seed: 3 }) + tuft(26, -110, 1.4, { col: PAL.sageDk, seed: 4 }) + flower(-20, -148, 11, PAL.coral, { center: PAL.ochreDk }) + flower(22, -154, 11, PAL.ochreLit, { center: PAL.coralDk }) + flower(0, -132, 9, PAL.plumLit, { center: PAL.ochre }) + `</g>`;
    return STYLE.paint(s, 'paint');
  };
  SETS.postStepsLive = (t, o = {}) => {
    let s = bunting(PS.corner, 230, -460, 330, 90, 9, [PAL.coral, PAL.ochre, PAL.teal, PAL.sage, PAL.plumLit], t);
    // shop bell on a curly bracket above the door frame
    const ring = o.ring, a = ring !== undefined && ring >= 0 ? Math.sin(ring * 24) * 20 * Math.exp(-ring * 2.2) : Math.sin(t * 1.1) * 1.2;
    const bx = PS.door + PS.dw / 2 + 34, by = PS.dTop + 6;
    s += `<path d="M${bx + 30} ${by - 40}H${bx}q-14 0 -14 14" stroke="${PAL.slate}" stroke-width="6" fill="none"/>` + fill(rect(bx + 26, by - 52, 8, 24), PAL.slateDk);
    s += `<g transform="translate(${bx - 14} ${by - 26}) rotate(${f2(a)})">` + ln(0, 0, 0, 10, PAL.slateDk, 3) + fill('M-20 44C-20 18 -12 8 0 8C12 8 20 18 20 44Z', PAL.gold) + fill('M0 8C12 8 20 18 20 44H0Z', PAL.goldDk) + fill('M-24 40H24V46H-24Z', PAL.goldDk) + `<path d="M-10 36C-10 22 -6 16 0 14" stroke="${PAL.goldLit}" stroke-width="4" fill="none"/>` + circ(0, 50, 5, PAL.goldDk) + `</g>`;
    return s;
  };

  // ═══════════════════════ 6. TRADING POST AT SUNSET ═══════════════════════
  // Landmarks: Trading Post centre x 960, base y 820, scale 1.3; lit windows (804,651) and (1129,651), 143 x 117; the sun
  // behind the hills at (1340,556); lamp post x 1850 (lantern ~y 520); road ground y ~900; puddle centre (1250,982),
  // rx 200, ry 44; cottage (330,842) s .85; Honeycomb Bank (1610,842) s .75.
  const SUN = { pud: [1250, 982, 200, 44], x: 1340, y: 556, lamp: 1850 };
  const pudPath = (() => { const [cx, cy, rx, ry] = SUN.pud; return `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.1} ${cx - rx * .3} ${cy - ry * 1.25} ${cx + rx * .2} ${cy - ry * .95} C${cx + rx * .7} ${cy - ry * 1.3} ${cx + rx * 1.05} ${cy - ry * .6} ${cx + rx} ${cy + ry * .1} C${cx + rx * .95} ${cy + ry * 1.1} ${cx + rx * .1} ${cy + ry * 1.2} ${cx - rx * .4} ${cy + ry * .95} C${cx - rx * .8} ${cy + ry * 1.1} ${cx - rx * 1.02} ${cy + ry * .6} ${cx - rx} ${cy}Z`; })();
  // the square's folk Trading Post (as in v2/sets.js) with its two shop windows at local (-120,-131) and (130,-131)
  function tradingPost2(x, y, s) {
    let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
    g += box(-212, 0, 64, 430, { col: PAL.tealLit, side: 20, pat: 'stripes', patOp: .1 });
    g += windows(-196, -400, 1, 3, 30, 34, 0, 26, { col: PAL.slateDk, kind: 'arch', lit: .34, litCol: PAL.honeyLit, seed: 5 });
    g += roof('cone', -212, -430, 64, 96, { col: PAL.slate, over: 10, pat: 'scales', finial: 'acorn', fs: 1.3 });
    const W0 = -200, W = 400, H = 290;
    g += box(W0, 0, W, H, { col: PAL.ochreLit, side: 44, rise: 22, pat: 'hstripes', patOp: .1, sideCol: PAL.ochreDk, patSide: 'hstripes' });
    g += fill(rect(W0, -H, 16, H), PAL.woodDk) + fill(rect(W0 + W - 16, -H, 16, H), PAL.woodDk) + fill(rect(W0, -H, W, 14), PAL.woodDk);
    g += roof('gable', W0 - 10, -H, W + 20, 150, { col: PAL.coral, over: 18, finial: 'leaf', fs: 1.6, depth: 44, rise: 22 });
    g += `<circle cx="0" cy="${-H - 58}" r="26" fill="${PAL.milk}"/><circle cx="0" cy="${-H - 58}" r="20" fill="${PAL.slateDk}"/><path d="M-20 ${-H - 58}H20M0 ${-H - 78}V${-H - 38}" stroke="${PAL.milk}" stroke-width="3.5"/>`;
    g += signBoard(0, -H + 54, 300, 54, "TURNIP'S TRADING POST", { size: 23 });
    const ay = -H + 100, n = 10, aw = (W + 24) / n;
    for (let i = 0; i < n; i++) { const ax = W0 - 12 + i * aw; g += fill(poly([[ax, ay], [ax + aw, ay], [ax + aw + 4, ay + 46], [ax + 4, ay + 46]]), i % 2 ? PAL.milk : PAL.plum); }
    g += fill(rect(W0 - 12, ay, W + 24, 10), dk(PAL.plum, .2));
    for (let i = 0; i < n; i++) { const ax = W0 - 8 + i * aw; g += `<path d="M${f1(ax)} ${ay + 46}a${f1(aw / 2)} ${f1(aw / 2.4)} 0 0 0 ${f1(aw)} 0Z" fill="${i % 2 ? dk(PAL.milk, .08) : PAL.plumDk}"/>`; }
    [-120, 130].forEach(cx => {
      g += fill(rect(cx - 64, -182, 128, 102), PAL.woodDk) + fill(rect(cx - 74, -78, 148, 10), PAL.wood);
      for (let k = 0; k < 4; k++) g += flower(cx - 48 + k * 32, -84, 6.5, [PAL.coral, PAL.ochreLit, PAL.plumLit, PAL.milk][k], { center: PAL.ochreDk });
    });
    g += arch(5, 0, 76, 150, PAL.plumDk, { door: true, frame: 8, frameCol: PAL.woodDk });
    g += crate(-150, 0, 86, 52, '', { col: PAL.wood }) + [-176, -150, -124].map((cx, i) => ball(cx, -58 - (i % 2) * 6, 13, PAL.coral)).join('') + crate(150, 0, 86, 52, '', { col: PAL.wood }) + [124, 150, 176].map((cx, i) => ell(cx, -58 - (i % 2) * 6, 12, 14, PAL.plumLit) + lune(cx, -58 - (i % 2) * 6, 12, 14, 300, 120, PAL.plum)).join('');
    return g + `</g>`;
  }
  SETS.postSunset = () => {
    const SK = [[0, mx(PAL.slateLit, PAL.plumLit, .45)], [.26, mx(PAL.rose, PAL.plumLit, .35)], [.46, lit(PAL.coralLit, .22)], [.62, lit(PAL.ochreLit, .2)], [.74, PAL.honeyLit], [1, PAL.skyLow]];
    let sky = `<defs>${lgrad('stE2SsSky', SK)}</defs>` + fill(rect(-240, -140, 2400, 960), 'url(#stE2SsSky)');
    const r = RR(61);
    for (let i = 0; i < 6; i++) { const y = -60 + i * 110 + r() * 30; sky += fill(rect(-240, y, 2400, 30 + r() * 30), i % 2 ? PAL.milk : PAL.plumLit, `opacity="${f2(.02 + r() * .025)}"`); }
    sky += circ(SUN.x, SUN.y, 420, 'url(#stGlow)', 'opacity=".85"') + circ(SUN.x, SUN.y, 230, PAL.honeyLit, 'opacity=".18"') + circ(SUN.x, SUN.y, 150, lit(PAL.honeyLit, .3), 'opacity=".25"');
    sky += circ(SUN.x, SUN.y, 96, lit(PAL.honeyLit, .3), 'opacity=".6"') + circ(SUN.x, SUN.y, 82, lit(PAL.honeyLit, .6));
    const cl = { col: lit(PAL.rose, .35), shade: mx(PAL.rose, PAL.plumLit, .35) };
    sky += cloud(300, 170, 1.1, cl) + cloud(900, 90, .8, cl) + cloud(1450, 230, 1.2, { col: lit(PAL.coralLit, .4), shade: PAL.rose }) + cloud(1950, 130, .9, cl) + cloud(-80, 330, .8, cl);
    let s = STYLE.paint(sky, 'soft');
    // far hills + the distant Old Oak, hazed into the sunset
    const SH = mx(PAL.rose, PAL.honeyLit, .4);
    let land = `<defs>${hazeF('stE2SsHz', .38, SH)}${gradeF('stE2SsEve', [1.0, .86, .8, .02, 0, .02])}${gradeF('stE2SsNear', [1.0, .9, .84, .01, 0, .01])}</defs><g filter="url(#stE2SsHz)">`;
    land += hillBand('M-240 640 C200 540 600 560 1000 600 C1400 560 1800 540 2160 600 L2160 1220 L-240 1220Z', mx(PAL.sage, PAL.ochre, .25));
    land += tree(150, 640, .16, { kind: 'oak', col: PAL.sageDk, seed: 9 });
    land += hillBand('M-240 720 C200 640 700 680 1100 700 C1500 670 1900 650 2160 690 L2160 1220 L-240 1220Z', mx(PAL.sageDk, PAL.ochreDk, .3), { pat: 'hstripes', op: .04 });
    [[-120, 740, .8], [40, 730, .7], [1780, 730, .8], [1960, 744, .7], [2120, 735, .8]].forEach(([x, y, k], i) => land += tree(x, y, k * .78, { kind: i % 2 ? 'cluster' : 'lolly', col: mx(PAL.sageDk, PAL.moss, .5), trunk: PAL.bark, seed: i + 81 }));
    land += `</g>`;
    // the road + verge
    const ROAD = mx(PAL.woodLit, PAL.rose, .4);
    land += fill('M-240 816H2160V1220H-240Z', ROAD) + fill('M-240 1000H2160V1220H-240Z', dk(ROAD, .06)) + pat('M-240 840H2160V1220H-240Z', 'dots', 'd', .04);
    land += fill('M-240 816C300 806 1500 810 2160 812L2160 842C1500 838 300 836 -240 846Z', mx(PAL.sageDk, PAL.ochreDk, .35));
    land += `<path d="M-240 990C400 960 1200 1000 2160 970M-240 1110C500 1080 1300 1120 2160 1090" stroke="${dk(ROAD, .12)}" stroke-width="8" fill="none" opacity=".6"/>`;
    // long shadows: the sun sits low behind the buildings, so they stretch toward us
    land += `<g fill="${PAL.plumDk}"><path d="M684 840L1277 840L1110 1030L330 1030Z" opacity=".26"/><path d="M1460 844L1760 844L2160 1000L1800 1000Z" opacity=".22"/><path d="M236 844L424 844L80 950L-160 950Z" opacity=".2"/><path d="M${SUN.lamp - 9} 846L${SUN.lamp + 9} 846L${SUN.lamp + 330} 1120L${SUN.lamp + 300} 1120Z" opacity=".2"/></g>`;
    // buildings, graded to evening
    land += `<g filter="url(#stE2SsEve)">${cottage(330, 842, .85, { wall: PAL.paper2, roof: PAL.sageDk, door: PAL.coralDk })}${honeyBank2(1610, 842, .75)}${tradingPost2(960, 820, 1.3)}</g>`;
    // warm rim light on the edges that face the sun
    land += `<g stroke="${PAL.honeyLit}" stroke-linecap="round" fill="none" opacity=".8"><path d="M1277 420V788" stroke-width="7"/><path d="M1030 228L1300 406" stroke-width="5"/><path d="M1471 700V840" stroke-width="5"/><path d="M1516 646C1522 590 1560 535 1610 524" stroke-width="5"/><path d="M444 706V826" stroke-width="4"/></g>`;
    // lit windows (exact landmark boxes)
    const litW = (x, y, w, h) => circ(x, y, w * 1.1, 'url(#stGlow)', 'opacity=".55"') + fill(rect(x - w / 2, y - h / 2, w, h), PAL.honeyLit) + split(rect(x - w / 2, y - h / 2, w, h), poly([[x + w * .1, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w * .3, y + h / 2]]), PAL.honey) + fill(rect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h * .4), lit(PAL.honeyLit, .45), 'opacity=".7"') + `<path d="M${f1(x)} ${f1(y - h / 2)}V${f1(y + h / 2)}M${f1(x - w / 2)} ${f1(y)}H${f1(x + w / 2)}" stroke="${PAL.woodDk}" stroke-width="5"/>`;
    land += litW(804, 651, 143, 117) + litW(1129, 651, 143, 117) + litW(374, 768, 38, 36);
    // lamp post (lit), fence and verge flowers
    land += lampPost(SUN.lamp, 846, 1, { glow: 1 });
    let near = '';
    for (let i = 0; i < 6; i++) near += fill(rect(-200 + i * 70, 790, 14, 62), PAL.wood) + fill(rect(-193 + i * 70, 790, 7, 62), PAL.woodDk);
    near += fill('M-210 802H180V810H-210ZM-210 826H180V834H-210Z', PAL.woodLit);
    // the puddle: stepped sky reflection, the building corner upside down, the sun's glitter
    const pid = uid('stc');
    near += fill(pudPath, dk(ROAD, .2), 'transform="translate(0 4)"') + `<clipPath id="${pid}"><path d="${pudPath}"/></clipPath><g clip-path="url(#${pid})">`;
    near += fill(rect(1040, 930, 420, 110), lit(PAL.honeyLit, .25)) + fill('M1040 966C1120 960 1200 972 1280 964C1360 958 1420 968 1460 962V1040H1040Z', lit(PAL.rose, .3)) + fill('M1040 996C1110 990 1190 1002 1270 994C1350 988 1410 998 1460 992V1040H1040Z', mx(PAL.rose, PAL.plumLit, .45));
    near += fill('M1040 930H1282V950C1230 958 1180 948 1120 956C1090 960 1060 954 1040 958Z', PAL.plumDk, 'opacity=".28"');
    near += [[952, 74], [964, 58], [976, 46], [988, 34], [1000, 24], [1012, 14]].map(([y, w], i) => fill(rect(SUN.x - w / 2 + (i % 2 ? 6 : -4), y, w, 5), PAL.milk, `opacity="${f2(.85 - i * .09)}"`)).join('') + `</g>`;
    near += `<path d="M1130 964q60 -8 120 -2" stroke="${PAL.milk}" stroke-width="4" fill="none" opacity=".6"/>`;
    near += tufts(-200, 200, 860, 12, 1.05, 131, { dy: 14 }) + tufts(-180, 320, 1180, 8, 1.4, 151, { dy: 20 });
    [[60, 1160, PAL.roseLit], [1760, 1170, PAL.ochreLit], [640, 870, PAL.milk]].forEach(([x, y, c]) => near += stemFlower(x, y, 36, 7, c));
    land += `<g filter="url(#stE2SsNear)">${near}</g>`;
    return s + STYLE.paint(land, 'paint');
  };
  SETS.postSunsetLive = (t, o = {}) => {
    const [cx, cy, rx, ry] = SUN.pud, id = uid('stc');
    let s = `<clipPath id="${id}"><path d="${pudPath}"/></clipPath><g clip-path="url(#${id})">`;
    for (let i = 0; i < 6; i++) { const y = cy - ry * .6 + i * ry * .28, x = cx - rx * .8 + ((i * 97 + t * 26 * (i % 2 ? 1 : -1)) % (rx * 1.4) + rx * 1.4) % (rx * 1.4); s += fill(rect(x, y - 1.5, 30 + (i % 3) * 18, 3), PAL.milk, `opacity="${f2(.25 + .3 * (.5 + .5 * Math.sin(t * 2.3 + i * 1.9)))}"`); }
    if (o.ripple !== undefined && o.ripple >= 0 && o.ripple < 3) {
      const bx = o.rx !== undefined ? o.rx : cx, by = o.ry !== undefined ? o.ry : cy;
      for (let j = 0; j < 3; j++) { const p = (o.ripple - j * .35) / 2.2; if (p <= 0 || p >= 1) continue; s += `<ellipse cx="${f1(bx)}" cy="${f1(by)}" rx="${f1(14 + p * 170)}" ry="${f1(4 + p * 36)}" fill="none" stroke="${PAL.milk}" stroke-width="${f1(4 - p * 2.5)}" opacity="${f2((1 - p) * .85)}"/>`; }
    }
    return s + `</g>` + circ(SUN.lamp, 520, 70 + Math.sin(t * 3.1) * 3, 'url(#stGlow)', 'opacity=".25"');
  };

  // ═══════════════════════ 7. HONEY SHELF (overlay for Ep1's shopBack) ═══════════════════════
  // Landmarks: shelf x 1040..1330, board top y 400, HONEY sign (1185,270); plate box x 1020 y 230 330 x 260.
  const HONEY = { x0: 1040, x1: 1330, y: 400 };
  const honeyJar2 = (x, y) => `<g transform="translate(${f1(x)} ${y})">` + fill('M-18 0Q-22 -30 -14 -44H14Q22 -30 18 0Z', PAL.honey) + fill('M4 0V-44H14Q22 -30 18 0Z', PAL.ochre) + `<path d="M-12 -6Q-15 -26 -9 -36" stroke="${PAL.honeyLit}" stroke-width="4" fill="none"/>` + fill('M-17 -44Q-20 -54 -10 -56H10Q20 -54 17 -44Z', PAL.milk) + fill('M2 -44V-56H10Q20 -54 17 -44Z', PAL.paper2) + fill(rect(-16, -48, 32, 4), PAL.coral) + fill('M-8 -20L-4 -27H4L8 -20L4 -13H-4Z', PAL.milk) + `</g>`;
  SETS.shopHoney = (o = {}) => {
    const n = clamp(Math.round(o.jars === undefined ? 6 : o.jars), 0, 6), { x0, x1, y } = HONEY;
    let s = fill(rect(x0 + 8, y - 118, x1 - x0 - 16, 118), PAL.honey) + fill(rect(x0 + 8, y - 30, x1 - x0 - 16, 30), PAL.ochre, 'opacity=".5"');
    let hx = '';
    for (let rr = 0; rr < 3; rr++) for (let c = 0; c < 7; c++) { const px = x0 + 34 + c * 40 + (rr % 2) * 20, py = y - 96 + rr * 34; if (px > x1 - 20) continue; hx += `M${px - 15} ${py}L${px - 7.5} ${py - 13}L${px + 7.5} ${py - 13}L${px + 15} ${py}L${px + 7.5} ${py + 13}L${px - 7.5} ${py + 13}Z`; }
    s += fill(hx, PAL.honeyLit) + pat(hx, 'dots', 'd', .06);
    s += signBoard((x0 + x1) / 2, y - 130, 200, 46, 'HONEY', { size: 30, ink: PAL.woodDk });
    s += fill(rect(x0, y, x1 - x0, 16), PAL.wood) + fill(rect(x0, y, x1 - x0, 5), PAL.woodLit) + fill(rect(x0, y + 11, x1 - x0, 5), PAL.woodDk) + `<path d="M${x0 + 24} ${y + 16}l12 24M${x1 - 24} ${y + 16}l-12 24" stroke="${PAL.woodDk}" stroke-width="8"/>`;
    for (let i = 0; i < 6; i++) {
      const jx = x0 + 26 + i * (x1 - x0 - 52) / 5;
      if (i < n) s += honeyJar2(jx, y);
      else s += `<ellipse cx="${f1(jx)}" cy="${y - 1}" rx="17" ry="4" fill="none" stroke="${PAL.ochreDk}" stroke-width="2.5" opacity=".8"/>` + fill(`M${f1(jx + 4)} ${y + 2}q4 0 3 10q-1 4 -3 0z`, PAL.ochre);
    }
    if (o.soldOut || (o.soldOut === undefined && n === 0)) s += `<g transform="translate(${(x0 + x1) / 2} ${y + 30}) rotate(-5)"><path d="M-40 -14L0 -30L40 -14" stroke="${PAL.inkSoft}" stroke-width="2.5" fill="none"/>` + circ(0, -30, 3.5, PAL.ochreDk) + fill(rect(-62, -14, 124, 36), PAL.milk) + fill(rect(-62, 14, 124, 8), PAL.paper2) + txt(0, 11, 'SOLD OUT', 20, PAL.vermDk, { font: 'Nunito', max: 108 }) + `</g>`;
    return STYLE.paint(s, 'paint');
  };

  // ═══════════════════════ 8. LIBRARY AT DUSK (overlay on Ep1's libBack) ═══════════════════════
  // Landmarks: libBack's arched window (path M860 520 V160 Q960 40 1060 160 V520Z); hanging oil lamp (1300,330);
  // owl at (520,846) s 1.25; desk rim y 846, x 440..1480.
  const LAMP = { x: 1300, y: 330 };
  const LWIN = 'M860 520V160Q960 40 1060 160V520Z';
  SETS.libDusk = () => {
    let s = `<defs>${gradeF('stE2DuskF', [.74, .62, .58, .03, .01, .03])}</defs><g filter="url(#stE2DuskF)">${SETS.libBack()}</g>`;
    // dusk sky in the arched window, in flat stepped bands
    const id = uid('stc');
    let w = `<clipPath id="${id}"><path d="${LWIN}"/></clipPath><g clip-path="url(#${id})">`;
    [[30, mx(PAL.slate, PAL.plumDk, .35)], [150, mx(PAL.slateLit, PAL.plumLit, .5)], [250, PAL.plumLit], [330, mx(PAL.rose, PAL.coral, .4)], [400, PAL.coralLit], [450, PAL.ochreLit]].forEach(([y, c]) => w += fill(rect(850, y, 220, 540 - y), c));
    w += star4b(900, 150, .7, PAL.paper) + star4b(1030, 200, .5, PAL.paper) + star4b(940, 230, .4, PAL.paper);
    w += fill('M1010 118A26 26 0 1 0 1010 166A20 20 0 1 1 1010 118Z', PAL.honeyLit);
    w += fill('M860 520V470Q900 440 930 460Q960 420 1000 450Q1030 430 1060 460V520Z', mx(PAL.plumDk, PAL.slateDk, .4)) + `</g>`;
    s += STYLE.paint(w, 'soft');
    s += `<path d="${LWIN}" fill="none" stroke="${PAL.barkDk}" stroke-width="8"/><path d="M960 80V520M860 300H1060" stroke="${PAL.barkDk}" stroke-width="7"/>`;
    s += fill('M860 520L780 1100L1280 1100L1060 520Z', PAL.coralLit, 'opacity=".07"');
    // stepped vignette (darker toward the edges) and the lamp's warm pool, in flat rings
    [[1500, 980, .12], [1250, 820, .1], [1050, 680, .08]].forEach(([rx, ry, op]) => s += `<path d="M-400 -300H2400V1400H-400Z M${960 - rx} 540a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z" fill="${PAL.barkDk}" fill-rule="evenodd" opacity="${op}"/>`);
    [[620, .05], [430, .06], [260, .07]].forEach(([rr, op]) => s += circ(LAMP.x, LAMP.y + 40, rr, PAL.honey, `opacity="${op}"`));
    // the hanging oil lamp
    s += ln(LAMP.x, -300, LAMP.x, LAMP.y - 60, PAL.barkDk, 4) + `<path d="M${LAMP.x} -300V${LAMP.y - 60}" stroke="${PAL.ochreDk}" stroke-width="2" stroke-dasharray="6 5"/>`;
    s += circ(LAMP.x, LAMP.y, 120, 'url(#stGlow)', 'opacity=".6"');
    s += `<g transform="translate(${LAMP.x} ${LAMP.y})">` + fill('M-34 -60H34L24 -44H-24Z', PAL.ochre) + fill('M0 -60H34L24 -44H0Z', PAL.ochreDk) + fill('M-22 -44Q-34 0 -16 30H16Q34 0 22 -44Z', lit(PAL.honeyLit, .45)) + fill('M4 -44Q20 0 14 30H16Q34 0 22 -44Z', PAL.honeyLit);
    s += flame(0, 18, .32, { cols: [PAL.ochre, PAL.honeyLit, PAL.milk] }) + fill('M-30 30H30L22 52H-22Z', PAL.ochre) + fill('M0 30H30L22 52H0Z', PAL.ochreDk) + ball(0, 58, 7, PAL.ochre) + `</g>`;
    // the dusk grade pushes the warm channels apart; pull the saturation back under the series limit
    return `<defs><filter id="stE2DuskSat" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".84"/></filter></defs><g filter="url(#stE2DuskSat)">${s}</g>`;
  };
  SETS.libDuskDesk = () => `<defs>${gradeF('stE2DuskDF', [.86, .72, .64, .03, .01, .02])}<filter id="stE2DuskSatD" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".84"/></filter></defs><g filter="url(#stE2DuskSatD)"><g filter="url(#stE2DuskDF)">${SETS.libDesk()}</g></g>` + fill(rect(440, 844, 1040, 4), PAL.honeyLit, 'opacity=".5"');
  SETS.libDuskLive = (t) => { const k = noiseF(t, 9); return circ(LAMP.x, LAMP.y + 4, 110 + k * 14, 'url(#stGlow)', `opacity="${f2(.42 + .16 * k)}"`); };

})();
