// v2/sets.js: folk-modern art style (style 2). Overrides take effect only when STYLE_V2 is true.
// Same signatures, plate boxes and landmarks as engine/sets.js (see the layout notes at each set).
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, pat = STYLE.pat, lune = STYLE.lune;
  const { rect, poly, fill, split, box, roof, windows, arch, tree, leaf, acorn, seedDot, meander, bunting, sun, cloud, tuft, flower } = GEO;

  // ═════════════ TOWN SQUARE ═════════════
  // Landmarks kept from style 1 (shots rely on them): plate box {x:-400,y:-200,w:3200,h:1500}; paving from y 800;
  // characters stand at y 1010..1030; Felix's cart at x 1520 y 1010 (s .88, spans x ~1300..1740, top ~420);
  // Turnip's Trading Post centred x 330 (x 120..540); the middle cottage x ~1050; the lamp post x 1290 (base 860);
  // planters x 640 / 940; the Honeycomb Bank centred x 1720 (x 1530..1910); cottages at x -120 and 2160;
  // bunting -200,360 → 1100,300 → 2600,380 (now tied to the clock tower at x 1100);
  // back plate: the Old Oak small on its hill at x 1460 (crest ~y 720), the lane in shot c09 runs up the meadow
  // from (1180,900) to (1520,716), so x 1120..1700 below y 650 stays open meadow.

  // aerial perspective: blend toward the morning haze with distance (0 near .. 1 lost in haze)
  const HAZE = '#d9e2d6';
  const far = (c, k) => mx(c, HAZE, k);

  // one little hill-town house, drawn at base (x,y), scale s, faded by f
  function hillHouse(kind, x, y, s, f, r) {
    const walls = [PAL.paper2, PAL.ochreLit, PAL.coralLit, PAL.tealLit, PAL.sageLit, PAL.roseLit, PAL.greyL, PAL.mist];
    const roofs = [PAL.coral, PAL.teal, PAL.slate, PAL.ochre, PAL.coralDk, PAL.sageDk, PAL.plum, PAL.slateLit];
    const W = c => far(c, f), pick = a => a[Math.floor(r() * a.length)];
    const wall = W(pick(walls)), rc = W(pick(roofs)), win = W(PAL.slateDk);
    const winLit = W(PAL.honeyLit);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    const side = 16 + r() * 10;
    const pk = ['brick', 'stripes', 'hstripes', 'dots', 'grid', null][Math.floor(r() * 6)];
    if (kind === 0) { // gable house
      const w = 60 + r() * 26, h = 50 + r() * 26;
      g += box(-w / 2, 0, w, h, { col: wall, side, pat: pk, patOp: .14 }) + roof('gable', -w / 2, -h, w, 34 + r() * 18, { col: rc, patOp: .16, depth: side, rise: side * .45 });
      g += windows(-w / 2 + 9, -h + 12, 2, 1, 12, 16, w - 42, 0, { col: win, lit: .3, litCol: winLit, seed: r() * 99 });
    } else if (kind === 1) { // tower with a cone or onion
      const w = 30 + r() * 10, h = 90 + r() * 60;
      g += box(-w / 2, 0, w, h, { col: wall, side: side * .6, pat: 'stripes', patOp: .12 });
      g += roof(r() < .6 ? 'cone' : 'onion', -w / 2, -h, w, 44 + r() * 26, { col: rc, over: 5, ribs: 3, finial: r() < .5 ? 'spire' : 'ball', fs: .7 });
      g += windows(-6, -h + 14, 1, 3, 12, 14, 0, 14, { col: win, kind: 'arch', lit: .25, litCol: winLit, seed: r() * 99 });
    } else if (kind === 2) { // domed hall
      const w = 74 + r() * 30, h = 38 + r() * 18;
      g += box(-w / 2, 0, w, h, { col: wall, side, pat: pk, patOp: .14 });
      g += roof('dome', -w * .36, -h, w * .72, 30 + r() * 14, { col: rc, over: 0, ribs: 5, finial: 'ball', fs: .6 });
      g += windows(-w / 2 + 8, -h + 10, 4, 1, 10, 18, (w - 56) / 3, 0, { col: win, kind: 'arch', lit: .2, litCol: winLit, seed: r() * 99 });
    } else if (kind === 3) { // stepped gable
      const w = 56 + r() * 16, h = 64 + r() * 30;
      g += box(-w / 2, 0, w, h, { col: wall, side, pat: pk, patOp: .14 }) + roof('step', -w / 2, -h, w, 40 + r() * 14, { col: rc, over: 0, steps: 3 });
      g += windows(-w / 2 + 8, -h + 14, 3, 2, 10, 13, (w - 46) / 2, 10, { col: win, lit: .2, litCol: winLit, seed: r() * 99 });
    } else if (kind === 4) { // long house, sloping roof
      const w = 96 + r() * 34, h = 40 + r() * 14;
      g += box(-w / 2, 0, w, h, { col: wall, side, pat: pk, patOp: .14 }) + roof('slope', -w / 2, -h, w, 24 + r() * 10, { col: rc, over: 6 });
      g += windows(-w / 2 + 10, -h + 12, 4, 1, 11, 14, (w - 64) / 3, 0, { col: win, lit: .25, litCol: winLit, seed: r() * 99 });
    } else { // crenellated block
      const w = 54 + r() * 20, h = 60 + r() * 30;
      g += box(-w / 2, 0, w, h, { col: wall, side, pat: 'brick', patOp: .14 }) + roof('saw', -w / 2, -h, w, 12, { col: dk(wall, .12), over: 2, teeth: 5 });
      g += windows(-w / 2 + 10, -h + 18, 2, 2, 10, 14, w - 40, 12, { col: win, kind: 'slit', lit: 0, seed: r() * 99 });
    }
    return g + `</g>`;
  }
  // a tier of the hill town between x0..x1 on base line y (with gaps where gap(x) is true)
  function tier(x0, x1, y, s, f, seed, gap) {
    const r = GEO.R(seed); let g = '', x = x0;
    while (x < x1) {
      const kind = Math.floor(r() * 6), w = (kind === 4 ? 120 : kind === 1 ? 46 : 84) * s;
      if (!gap || !gap(x)) {
        if (r() < .17) g += tree(x, y + 2, s * .8, { kind: r() < .5 ? 'lolly' : 'pair', col: far(r() < .5 ? PAL.sageDk : PAL.slateLit, f), trunk: far(PAL.barkDk, f), seed: seed + x });
        else g += hillHouse(kind, x, y + r() * 6 * s, s * (.85 + r() * .3), f, r);
      }
      x += w * (.72 + r() * .4);
    }
    return g;
  }
  // a terrace of the hill: a band of meadow with a soft crest, fields patterned, and a low retaining wall
  function terrace(y, col, seed, o = {}) {
    const r = GEO.R(seed);
    let d = `M-400 1300V${y}`;
    for (let x = -400; x <= 2800; x += 200) d += `L${x} ${f1(y + (o.crest ? o.crest(x) : 0) + (r() - .5) * 6)}`;
    d += 'V1300Z';
    let g = fill(d, col);
    if (o.pat) g += pat(d, o.pat, o.patInk || 'd', o.patOp || .1);
    if (o.wall) { // retaining wall strip under the crest of the terrace in front of it
      g += `<path d="${d}" fill="none" stroke="${o.wall}" stroke-width="7" opacity=".55"/>`;
    }
    return g;
  }

  SETS.squareBack = (o = {}) => {
    let s = `<defs><linearGradient id="stSkySq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d3cf"/><stop offset=".3" stop-color="#cfe0d8"/><stop offset=".52" stop-color="#ece6d0"/><stop offset=".7" stop-color="#f5e3c2"/><stop offset="1" stop-color="#f2ddb8"/></linearGradient></defs>`;
    let sky = `<rect x="-400" y="-200" width="3200" height="1500" fill="url(#stSkySq)"/>`;
    // faint horizontal washes, like gouache dragged across the sky
    const rw = GEO.R(31);
    for (let i = 0; i < 9; i++) { const y = -150 + i * 85 + rw() * 30; sky += `<rect x="-400" y="${f1(y)}" width="3200" height="${f1(26 + rw() * 30)}" fill="${i % 2 ? '#ffffff' : '#a9c7c2'}" opacity="${f2(.05 + rw() * .05)}"/>`; }
    sky += sun(380, 190, 56);
    sky += cloud(980, 120, 1.0) + cloud(1760, 70, .8, { caps: [[-80, 0, 150, 28], [-20, -24, 100, 28], [40, 2, 120, 26]] }) + cloud(2380, 210, 1.1) + cloud(-120, 330, .7, { caps: [[-60, 0, 140, 26], [0, -22, 90, 26]] });
    s += STYLE.paint(sky, 'soft');
    let land = '';
    // far ridge, lost in haze, with tiny lollipop trees on the crest
    const ridge = `M-400 640C-60 560 300 590 640 600C980 610 1180 560 1460 548C1760 536 2100 580 2400 570C2600 566 2700 580 2800 590L2800 1300L-400 1300Z`;
    land += fill(ridge, far(PAL.sage, .62)) + pat(ridge, 'dots', 'd', .05);
    const rr = GEO.R(77);
    for (let i = 0; i < 20; i++) { const x = -380 + i * 160 + rr() * 60; if (x > 1240 && x < 1680) continue; const y = 600 - Math.sin((x + 400) / 3200 * Math.PI) * 30 + rr() * 6; land += tree(x, y + 8, .32 + rr() * .12, { kind: rr() < .5 ? 'lolly' : 'pair', col: far(rr() < .5 ? PAL.slateLit : PAL.sageDk, .58), trunk: far(PAL.barkDk, .6), seed: i + 3 }); }
    // the Old Oak on its knoll (the knoll crest at ~720 hides the trunk's foot)
    land += tree(1460, 742, .92, { kind: 'oak', col: far(PAL.sageDk, .28), trunkCol: far(PAL.bark, .3), seed: 9 });
    // the hill town of Little Oak, climbing in terraces on both sides of the oak's meadow
    const gap = x => x > 1130 && x < 1730;
    const crest = x => -Math.exp(-Math.pow((x - 1440) / 380, 2)) * 40;
    land += tier(-420, 2820, 636, .5, .5, 11, gap);
    land += terrace(632, far(PAL.sage, .46), 3, { pat: 'dots', patOp: .07, crest });
    land += tier(-380, 2820, 690, .62, .38, 23, gap);
    land += terrace(686, far(PAL.sage, .32), 5, { pat: 'hstripes', patOp: .06, crest, wall: far(PAL.greyL, .3) });
    land += tier(-430, 2820, 748, .76, .26, 37, x => x > 1090 && x < 1790);
    land += terrace(744, far(PAL.sageLit, .2), 7, { pat: 'seeds', patOp: .08, crest: x => crest(x) * .8 });
    land += tier(-420, 2840, 808, .9, .16, 41, x => x > 1060 && x < 1820);
    // the near meadow (seen below the square only in shot c09, where Grandpa walks the lane up to the oak)
    const near = `M-400 1300V806C200 800 700 806 1100 790C1300 782 1600 784 1800 796C2200 806 2500 800 2800 806V1300Z`;
    land += fill(near, PAL.sageLit) + pat(near, 'seeds', 'd', .09);
    s += STYLE.paint(land, 'paint');
    return s;
  };

  // ───────── buildings of the square ─────────
  function signBoard(x, y, w, h, text, o = {}) {
    const bg = o.bg || PAL.milk, ink = o.ink || PAL.plumDk, size = fitSize(text, w - 40, o.size || h * .5, 'Fraunces', 800, 1.5);
    let g = fill(rect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12), o.frame || PAL.woodDk);
    g += fill(rect(x - w / 2, y - h / 2, w, h), bg) + fill(rect(x - w / 2, y + h / 2 - h * .26, w, h * .26), dk(bg, .06));
    g += fill(rect(x - w / 2 + 6, y - h / 2 + 6, w - 12, 2.5), o.trim || PAL.ochre) + fill(rect(x - w / 2 + 6, y + h / 2 - 8.5, w - 12, 2.5), o.trim || PAL.ochre);
    g += `<text x="${f1(x)}" y="${f1(y + size * .35)}" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="${f1(size)}" letter-spacing="1.5" fill="${ink}">${esc(text)}</text>`;
    return g;
  }
  function crate(x, y, w, h, fruit, col) {
    let g = fill(rect(x, y - h, w, h), PAL.wood) + pat(rect(x, y - h, w, h), 'hstripes', 'd', .16) + fill(rect(x + w * .55, y - h, w * .45, h), dk(PAL.wood, .14));
    const n = Math.round(w / 26);
    for (let i = 0; i < n; i++) { const cx = x + (i + .5) * w / n, cy = y - h - 8 + (i % 2) * 4, rr = w / n * .48; g += fruit === 'turnip' ? `<path d="M${f1(cx - rr)} ${f1(cy)}C${f1(cx - rr)} ${f1(cy + rr * 1.2)} ${f1(cx + rr)} ${f1(cy + rr * 1.2)} ${f1(cx + rr)} ${f1(cy)}C${f1(cx + rr * .8)} ${f1(cy - rr)} ${f1(cx - rr * .8)} ${f1(cy - rr)} ${f1(cx - rr)} ${f1(cy)}Z" fill="${PAL.plumLit}"/><path d="M${f1(cx - rr)} ${f1(cy)}C${f1(cx - rr)} ${f1(cy + rr * .3)} ${f1(cx + rr)} ${f1(cy + rr * .3)} ${f1(cx + rr)} ${f1(cy)}C${f1(cx + rr * .8)} ${f1(cy - rr)} ${f1(cx - rr * .8)} ${f1(cy - rr)} ${f1(cx - rr)} ${f1(cy)}Z" fill="${PAL.plum}"/><path d="M${f1(cx)} ${f1(cy - rr * .7)}l-5 -14l5 4l5 -12l0 16z" fill="${PAL.moss}"/>` : `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr)}" fill="${col}"/>` + lune(cx, cy, rr, rr, 300, 120, dk(col, .16)) + `<path d="M${f1(cx - 2)} ${f1(cy - rr + 1)}l2 -6l3 5z" fill="${PAL.moss}"/>`; }
    return g;
  }
  function tradingPost(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    // a slim corner tower behind (teal, striped, cone roof with an acorn finial)
    g += box(-212, 0, 64, 430, { col: PAL.tealLit, side: 20, pat: 'stripes', patOp: .1 });
    g += windows(-196, -400, 1, 3, 30, 34, 0, 26, { col: PAL.slateDk, kind: 'arch', lit: .34, litCol: PAL.honeyLit, seed: 5 });
    g += roof('cone', -212, -430, 64, 96, { col: PAL.slate, over: 10, pat: 'scales', finial: 'acorn', fs: 1.3 });
    // main shop block: honey timber with plank lines; shade side on the right
    const W0 = -200, W = 400, H = 290;
    g += box(W0, 0, W, H, { col: PAL.ochreLit, side: 44, rise: 22, pat: 'hstripes', patOp: .1, sideCol: PAL.ochreDk, patSide: 'hstripes' });
    // corner posts
    g += fill(rect(W0, -H, 16, H), PAL.woodDk) + fill(rect(W0 + W - 16, -H, 16, H), PAL.woodDk) + fill(rect(W0, -H, W, 14), PAL.woodDk);
    // gable roof: coral scales, an attic with a round window
    g += roof('gable', W0 - 10, -H, W + 20, 150, { col: PAL.coral, over: 18, finial: 'leaf', fs: 1.6, depth: 44, rise: 22 });
    g += `<circle cx="0" cy="${-H - 58}" r="26" fill="${PAL.milk}"/><circle cx="0" cy="${-H - 58}" r="20" fill="${PAL.slateDk}"/><path d="M-20 ${-H - 58}H20M0 ${-H - 78}V${-H - 38}" stroke="${PAL.milk}" stroke-width="3.5"/>`;
    // the sign board under the roof
    g += signBoard(0, -H + 54, 300, 54, "TURNIP'S TRADING POST", { size: 23 });
    // the awning: turnip-purple and cream stripes with a scalloped valance
    const ay = -H + 100, n = 10, aw = (W + 24) / n;
    for (let i = 0; i < n; i++) { const ax = W0 - 12 + i * aw; g += fill(poly([[ax, ay], [ax + aw, ay], [ax + aw + 4, ay + 46], [ax + 4, ay + 46]]), i % 2 ? PAL.milk : PAL.plum); }
    g += fill(rect(W0 - 12, ay, W + 24, 10), dk(PAL.plum, .2));
    for (let i = 0; i < n; i++) { const ax = W0 - 8 + i * aw; g += `<path d="M${f1(ax)} ${ay + 46}a${f1(aw / 2)} ${f1(aw / 2.4)} 0 0 0 ${f1(aw)} 0Z" fill="${i % 2 ? dk(PAL.milk, .08) : PAL.plumDk}"/>`; }
    // shop windows (warm lit) with produce, and the door
    [-120, 120].forEach(cx => {
      g += fill(rect(cx - 62, -176, 124, 96), PAL.woodDk) + fill(rect(cx - 54, -168, 108, 80), PAL.honeyLit) + split(rect(cx - 54, -168, 108, 80), poly([[cx + 4, -168], [cx + 54, -168], [cx + 54, -88], [cx - 26, -88]]), PAL.honey);
      g += `<path d="M${cx} -168V-88M${cx - 54} -128H${cx + 54}" stroke="${PAL.woodDk}" stroke-width="5"/>`;
      g += fill(rect(cx - 70, -82, 140, 10), PAL.wood);
      for (let k = 0; k < 4; k++) g += flower(cx - 48 + k * 32, -90, 6.5, [PAL.coral, PAL.ochreLit, PAL.plumLit, PAL.milk][k], { center: PAL.ochreDk });
    });
    g += arch(0, 0, 76, 150, PAL.plumDk, { door: true, frame: 8, frameCol: PAL.woodDk });
    g += fill(rect(-16, -116, 32, 22), PAL.milk) + `<text x="0" y="-100" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="13" fill="${PAL.plumDk}">OPEN</text>`;
    // produce crates at the foot
    g += crate(-196, 0, 86, 52, 'apple', PAL.coral) + crate(110, 0, 86, 52, 'turnip');
    return g + `</g>`;
  }
  function honeyBank(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    const W0 = -186, W = 372, H = 196;
    // drum + dome rise behind the facade
    g += box(-120, -H + 4, 240, 66, { col: PAL.honey, pat: 'hex', patOp: .14 });
    g += windows(-100, -H - 48, 6, 1, 18, 22, 18, 0, { col: PAL.woodDk, kind: 'round', lit: .5, litCol: PAL.honeyLit, seed: 3 });
    g += roof('dome', -128, -H - 60, 256, 170, { col: PAL.ochre, over: 0, ribs: 8, finial: 'acorn', fs: 1.7 });
    // honeycomb band across the dome
    g += fill(rect(-132, -H - 66, 264, 12), PAL.ochreDk);
    // facade: honey ashlar with a hex pattern; shade side on the right
    g += box(W0, 0, W, H, { col: PAL.honey, side: 40, rise: 20, pat: 'hex', patOp: .16, sideCol: PAL.ochreDk, patSide: 'hex' });
    // frieze with the Little Oak meander
    g += meander(W0 - 10, -H - 6, W + 20, 30, { col: PAL.woodDk, bg: PAL.honeyLit, edge: PAL.woodDk, every: 6 });
    g += fill(poly([[W0 + W + 10, -H - 6], [W0 + W + 52, -H - 26], [W0 + W + 52, -H + 4], [W0 + W + 10, -H + 24]]), dk(PAL.ochreDk, .1));
    // columns: cream, split lit/shade, with capitals
    [-140, -62, 62, 140].forEach(cx => { g += fill(rect(cx - 15, -H + 24, 30, H - 34), PAL.paper) + fill(rect(cx + 1, -H + 24, 14, H - 34), PAL.paper3) + pat(rect(cx - 15, -H + 24, 30, H - 34), 'stripes', 'd', .07) + fill(rect(cx - 20, -H + 24, 40, 10), PAL.paper2) + fill(rect(cx - 20, -12, 40, 12), PAL.paper2); });
    // door and sign
    g += arch(0, 0, 88, 128, PAL.woodDk, { door: true, frame: 8, frameCol: PAL.ochreDk });
    g += signBoard(0, -H + 50, 230, 44, 'HONEYCOMB BANK', { size: 22, bg: PAL.milk, ink: PAL.woodDk, trim: PAL.ochre });
    // steps
    g += fill(rect(W0 + 20, -10, W - 40, 10), PAL.paper3) + fill(rect(W0 + 40, -20, W - 80, 10), PAL.paper2);
    // two honey-pot urns beside the steps
    [-166, 166].forEach(cx => { g += `<path d="M${cx - 14} 0C${cx - 22} -14 ${cx - 18} -30 ${cx - 10} -36H${cx + 10}C${cx + 18} -30 ${cx + 22} -14 ${cx + 14} 0Z" fill="${PAL.coral}"/><path d="M${cx} 0C${cx + 14} -14 ${cx + 18} -30 ${cx + 10} -36H${cx}Z" fill="${PAL.coralDk}"/>` + flower(cx, -44, 7, PAL.ochreLit, { center: PAL.coralDk }); });
    return g + `</g>`;
  }
  function cottage(x, y, s, o) {
    let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
    const w = 200, h = o.h || 150;
    g += box(-w / 2, 0, w, h, { col: o.wall, side: 34, rise: 16, pat: o.pat || 'brick', patOp: .12 });
    g += roof(o.roofKind || 'gable', -w / 2, -h, w, o.roofH || 120, { col: o.roof, over: 14, finial: o.finial, depth: 34, rise: 16 });
    if (o.chimney !== false) g += box(40, -h - 70, 30, 70, { col: PAL.greyL, side: 10, pat: 'brick', patOp: .14 });
    g += arch(-30, 0, 54, 100, o.door, { door: true, frame: 6, frameCol: dk(o.wall, .25) });
    g += fill(rect(26, -112, 52, 50), dk(o.wall, .25)) + fill(rect(30, -108, 44, 42), PAL.honeyLit) + `<path d="M52 -108V-66M30 -87H74" stroke="${dk(o.wall, .25)}" stroke-width="4"/>`;
    g += fill(rect(22, -64, 60, 9), PAL.wood) + flower(36, -70, 6, PAL.coral, { center: PAL.ochre }) + flower(64, -70, 6, PAL.milk, { center: PAL.ochre });
    return g + `</g>`;
  }
  // the clock tower behind the middle cottage: tall and slim, the bunting's middle anchor (top at ~y 300)
  function clockTower(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    g += box(-34, 0, 68, 420, { col: PAL.coralLit, side: 22, rise: 10, pat: 'brick', patOp: .12, sideCol: PAL.coralDk });
    g += windows(-12, -300, 1, 2, 24, 40, 0, 26, { col: PAL.slateDk, kind: 'arch', lit: 0 });
    g += fill(rect(-40, -420, 80, 12), PAL.coralDk);
    // clock housing and face (morning, ten to nine)
    g += box(-40, -414, 80, 82, { col: PAL.coralLit, side: 24, rise: 10, sideCol: PAL.coralDk, pat: 'brick', patOp: .1 });
    g += `<circle cx="0" cy="-454" r="34" fill="${PAL.milk}"/>` + lune(0, -454, 34, 34, 300, 120, PAL.paper2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g += `<circle cx="${f1(Math.sin(a) * 27)}" cy="${f1(-454 - Math.cos(a) * 27)}" r="${i % 3 ? 1.6 : 2.8}" fill="${PAL.slateDk}"/>`; }
    g += `<path d="M0 -454L-13 -461M0 -454L-5 -476" stroke="${PAL.slateDk}" stroke-width="4" stroke-linecap="round"/>`;
    g += roof('cone', -40, -496, 80, 120, { col: PAL.teal, over: 10, pat: 'scales', finial: 'acorn', fs: 1.2 });
    return g + `</g>`;
  }
  function planter(x, y, seed) {
    const r = GEO.R(seed);
    let g = `<g transform="translate(${x} ${y})">`;
    // tall leaves and tulips behind, a lollipop bush in the middle
    for (let i = 0; i < 5; i++) { const lx = -28 + i * 14, h = 60 + r() * 30, lean = (i - 2) * 6; g += fill(poly([[lx - 6, -56], [lx + lean, -56 - h], [lx, -56]]), PAL.moss) + fill(poly([[lx, -56], [lx + lean, -56 - h], [lx + 6, -56]]), PAL.mossDk); }
    [[-22, -112, PAL.coral], [4, -126, PAL.ochreLit], [26, -108, PAL.plumLit]].forEach(([tx, ty, c]) => { g += `<path d="M${tx} ${ty + 20}V-56" stroke="${PAL.mossDk}" stroke-width="3"/><path d="M${tx - 10} ${ty}L${tx - 6} ${ty - 14}L${tx} ${ty - 6}L${tx + 6} ${ty - 14}L${tx + 10} ${ty}Q${tx + 10} ${ty + 14} ${tx} ${ty + 14}Q${tx - 10} ${ty + 14} ${tx - 10} ${ty}Z" fill="${c}"/><path d="M${tx} ${ty - 6}L${tx + 6} ${ty - 14}L${tx + 10} ${ty}Q${tx + 10} ${ty + 14} ${tx} ${ty + 14}Z" fill="${dk(c, .15)}"/>`; });
    // the pot: terracotta, split, with a zigzag band
    const pot = poly([[-42, -60], [42, -60], [34, 0], [-34, 0]]);
    g += fill(pot, PAL.coral) + split(pot, poly([[4, -62], [44, -62], [36, 2], [0, 2]]), PAL.coralDk);
    g += fill(rect(-46, -66, 92, 12), PAL.coralDk) + fill(rect(-46, -66, 50, 12), dk(PAL.coral, .08));
    g += split(pot, rect(-50, -40, 100, 14), PAL.milk) + split(pot, `M-50 -27L-40 -38L-30 -27L-20 -38L-10 -27L0 -38L10 -27L20 -38L30 -27L40 -38L50 -27V-24H-50Z`, PAL.coral);
    return g + `</g>`;
  }
  function lampPost(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    g += fill(rect(-22, -16, 44, 16), PAL.slate) + fill(rect(-22, -16, 20, 16), PAL.slateLit);
    g += fill(rect(-8, -300, 16, 286), PAL.slate) + fill(rect(-8, -300, 7, 286), PAL.slateLit);
    [-60, -200, -290].forEach(yy => g += fill(rect(-12, yy, 24, 8), PAL.slateDk));
    // lantern: hexagonal prism, warm glass
    g += `<circle cx="0" cy="-340" r="70" fill="url(#stGlow)" opacity=".45"/>`;
    g += fill(poly([[-26, -300], [26, -300], [32, -352], [-32, -352]]), PAL.honeyLit) + fill(poly([[0, -300], [26, -300], [32, -352], [0, -352]]), PAL.honey);
    g += `<path d="M0 -300V-352" stroke="${PAL.slateDk}" stroke-width="4"/>`;
    g += fill(poly([[-40, -350], [40, -350], [0, -384]]), PAL.slate) + fill(poly([[0, -350], [40, -350], [0, -384]]), PAL.slateDk);
    g += acorn(0, -394, .22);
    return g + `</g>`;
  }
  // the paving of the square: warm stone laid in fan arcs (segmental "Bogenpflaster"), courses in perspective,
  // tone-on-tone joints; an inlaid ring of darker stone; the meander frieze as the kerb
  function paving() {
    let g = '';
    const base = STYLE.mix(PAL.paper3, PAL.ochreLit, .12);
    g += fill(rect(-400, 800, 3200, 600), base);
    // the foreground deepens a little (near = fuller tone), so cream characters stand clear of the stone
    g += `<linearGradient id="stPaveG" x1="0" y1="800" x2="0" y2="1400" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${dk(base, .1)}" stop-opacity="0"/><stop offset=".22" stop-color="${dk(base, .1)}" stop-opacity="0"/><stop offset="1" stop-color="${dk(base, .12)}" stop-opacity=".9"/></linearGradient>`;
    let y = 808, j = 0, jl = '', alt = '';
    while (y < 1320) {
      const v = (y - 800) / 500, h = 10 + v * 30, w = h * 3.4;
      const off = (j % 2) * w / 2;
      for (let x = -400 - off; x < 2800; x += w) {
        const arc = `M${f1(x)} ${f1(y + h)}A${f1(w * .56)} ${f1(h * 1.05)} 0 0 1 ${f1(x + w)} ${f1(y + h)}`;
        jl += arc;
        if (((x + off) / w + j) % 3 < 1) alt += arc + `L${f1(x + w)} ${f1(y + h + 1)}L${f1(x)} ${f1(y + h + 1)}Z`;
      }
      y += h; j++;
    }
    g += `<path d="${alt}" fill="${lit(base, .1)}"/>`;
    g += `<path d="${jl}" fill="none" stroke="${dk(base, .15)}" stroke-width="2" opacity=".8"/>`;
    g += fill(rect(-400, 800, 3200, 600), 'url(#stPaveG)');
    // contact shade along the foot of the buildings
    g += fill(rect(-400, 812, 3200, 14), dk(base, .1), 'opacity=".55"') + fill(rect(-400, 826, 3200, 14), dk(base, .1), 'opacity=".25"');
    // inlaid ring (flattened by perspective): a darker stone band with a dotted inner rule
    g += `<g transform="translate(980 1170) scale(1 .2)"><circle r="580" fill="none" stroke="${dk(base, .07)}" stroke-width="60"/><circle r="580" fill="none" stroke="${lit(base, .2)}" stroke-width="14"/><circle r="636" fill="none" stroke="${dk(base, .1)}" stroke-width="6"/></g>`;
    // soft morning light falling across the square from the left
    g += `<path d="M-400 800H1400L900 1400H-400Z" fill="#fff6dc" opacity=".16"/>`;
    // the kerb: the Little Oak meander frieze along the foot of the buildings
    g += meander(-400, 788, 3200, 26, { col: PAL.ochreDk, bg: PAL.paper, edge: PAL.woodDk, every: 9, knotBg: PAL.honeyLit });
    return g;
  }
  // second row: the taller houses on the far side of the square, peeking between and over the front buildings
  function backRow() {
    const f = .2, F = c => far(c, f);
    let g = '';
    // left: a tower with an onion dome behind the far cottage
    g += `<g transform="translate(40 800)">` + box(-30, 0, 60, 380, { col: F(PAL.mist), side: 18, pat: 'stripes', patOp: .1 }) + windows(-12, -350, 1, 4, 24, 30, 0, 40, { col: F(PAL.slateDk), kind: 'arch', lit: .3, litCol: PAL.honeyLit, seed: 9 }) + roof('onion', -30, -380, 60, 96, { col: F(PAL.plum), over: 8, ribs: 4, finial: 'spire', fs: 1 }) + `</g>`;
    // between the Trading Post and the clock tower: a stepped-gable house and a domed hall
    g += `<g transform="translate(700 800)">` + box(-80, 0, 160, 330, { col: F(PAL.coralLit), side: 30, pat: 'brick', patOp: .12 }) + windows(-58, -300, 3, 4, 26, 34, 18, 30, { col: F(PAL.slateDk), lit: .25, litCol: PAL.honeyLit, seed: 4, sill: F(PAL.paper) }) + roof('step', -80, -330, 160, 90, { col: F(PAL.coral), over: 0, steps: 4, finial: 'ball', fs: 1 }) + `</g>`;
    g += `<g transform="translate(860 800)">` + box(-60, 0, 120, 250, { col: F(PAL.ochreLit), side: 22, pat: 'hstripes', patOp: .1 }) + windows(-44, -224, 3, 3, 20, 28, 12, 26, { col: F(PAL.woodDk), kind: 'arch', lit: .3, litCol: PAL.honeyLit, seed: 6 }) + roof('dome', -50, -250, 100, 70, { col: F(PAL.teal), over: 0, ribs: 5, finial: 'acorn', fs: .9 }) + `</g>`;
    // right of the clock tower (mostly behind the cart): a mansard house
    g += `<g transform="translate(1420 800)">` + box(-90, 0, 180, 300, { col: F(PAL.sageLit), side: 26, pat: 'grid', patOp: .1 }) + windows(-66, -270, 4, 3, 22, 30, 16, 30, { col: F(PAL.slateDk), lit: .3, litCol: PAL.honeyLit, seed: 8 }) + roof('mansard', -90, -300, 180, 64, { col: F(PAL.slate), over: 10 }) + `</g>`;
    // right of the bank: a tall narrow house with a coral gable, and a little tower
    g += `<g transform="translate(2010 800)">` + box(-60, 0, 120, 360, { col: F(PAL.tealLit), side: 22, pat: 'hstripes', patOp: .1 }) + windows(-40, -330, 2, 4, 26, 34, 28, 36, { col: F(PAL.slateDk), lit: .3, litCol: PAL.honeyLit, seed: 2 }) + roof('gable', -60, -360, 120, 100, { col: F(PAL.coral), over: 10, finial: 'ball', fs: 1 }) + `</g>`;
    g += `<g transform="translate(2330 800)">` + box(-34, 0, 68, 420, { col: F(PAL.paper), side: 18, pat: 'brick', patOp: .12 }) + windows(-14, -390, 1, 4, 28, 30, 0, 44, { col: F(PAL.slateDk), kind: 'arch', lit: .3, litCol: PAL.honeyLit, seed: 3 }) + roof('cone', -34, -420, 68, 110, { col: F(PAL.coralDk), over: 10, finial: 'spire', fs: 1 }) + `</g>`;
    return g;
  }
  SETS.squareMid = (o = {}) => {
    let back = backRow();
    // far side of the square, left to right
    back += cottage(-140, 800, .95, { wall: PAL.sageLit, roof: PAL.teal, door: PAL.coralDk, pat: 'hstripes', finial: 'ball' });
    back += clockTower(1100, 800);
    back += cottage(1052, 800, .72, { wall: PAL.roseLit, roof: PAL.slate, door: PAL.tealDk, h: 160, roofKind: 'gable', finial: 'leaf' });
    back += tree(905, 800, 1.2, { kind: 'cluster', col: PAL.sageDk, seed: 4 }) + tree(1240, 800, 1.05, { kind: 'lolly', col: PAL.slateLit, seed: 8 });
    back += tradingPost(330, 800);
    back += tree(2000, 800, 1.15, { kind: 'pair', col: PAL.sage, seed: 12 });
    back += cottage(2170, 800, .98, { wall: PAL.paper, roof: PAL.plum, door: PAL.slate, pat: 'dots', roofKind: 'gable', finial: 'ball' });
    back += honeyBank(1720, 800);
    back += tree(2440, 800, 1.3, { kind: 'cluster', col: PAL.sageDk, seed: 15 });
    let s = STYLE.paint(back, 'paint');
    s += STYLE.paint(paving(), 'soft');
    // things standing on the paving
    let fr = planter(640, 880, 3) + planter(940, 860, 7) + lampPost(1290, 860);
    s += STYLE.paint(fr, 'paint');
    return s;
  };
  SETS.squareFront = (o = {}) => {
    let s = '';
    const r = GEO.R(91);
    for (let i = 0; i < 16; i++) {
      const x = -300 + i * 190 + (i % 3) * 30, y = 1090 + (i % 2) * 20;
      s += tuft(x, y, 1.3 + r() * .25, { col: [PAL.moss, mx(PAL.sage, PAL.ochre, .25), PAL.sageDk][i % 3], seed: i + 1, n: 5 + (i % 3) });
      if (i % 4 === 1) s += `<path d="M${x + 20} ${y}V${y - 44}" stroke="${PAL.mossDk}" stroke-width="3.5"/>` + flower(x + 20, y - 50, 8, [PAL.coral, PAL.ochreLit, PAL.milk, PAL.plumLit][i % 4], { center: PAL.ochreDk });
    }
    s += `<path d="M120 1080V1030" stroke="${PAL.mossDk}" stroke-width="4"/>` + flower(120, 1024, 11, PAL.coral) + `<path d="M1780 1084V1036" stroke="${PAL.mossDk}" stroke-width="4"/>` + flower(1780, 1030, 11, PAL.ochreLit, { center: PAL.coralDk });
    return STYLE.paint(s, 'paint');
  };
  SETS.squareLive = (t) => bunting(-200, 360, 1100, 300, 120, 14, [PAL.coral, PAL.ochre, PAL.teal, PAL.sage, PAL.plumLit], t) + bunting(1100, 300, 2600, 380, 130, 15, [PAL.ochre, PAL.teal, PAL.coral, PAL.plumLit, PAL.sage], t + 1);
}
