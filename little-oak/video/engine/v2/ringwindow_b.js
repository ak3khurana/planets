// v2/ringwindow_b.js: folk-modern art style (style 2): Ring Window scenes of Episode 2: the sack's mouth, Jacob's double
// silver, the first coins of Lydia, the illuminated page. Overrides take effect only when STYLE_V2 is true.
//
// Little Oak's cast is only animals, birds, fruits and vegetables: NO people appear in these scenes. Each Bible moment is
// told through places, objects, animals and light, with the Scripture on screen (the shot file adds the words).
// Replaces (same names, signatures, plate box 0,0,1920,1080, plate scale and camera targets as engine/ringwindow2.js):
//   RW.sackMouth / RW.sackMouthLive        lamp nozzle (1266,696) on a crate, silver at the sack's mouth (1030,766), pouch (900,774);
//                                          a donkey eats from the open sack (its near ear flicks in Live)
//   RW.jacobDouble / RW.jacobDoubleLive    two pouches of silver on a rug over a chest by the tent (≈ 872..986, 560..700),
//                                          the gift of balm, honey and almonds, the staff on the tent pole, donkeys loaded for Egypt
//   RW.lydia / RW.lydiaStrike / RW.lydiaLive   the moneyer's bench: punch x 964 (y 580..672) on the lump (964,676); the hammer
//                                          rests on a forked post and lifts and taps by itself (storybook) on o.strike (1 = impact);
//                                          the magnified coin medallion centred (1080,270) r 130 (shot r19 zooms into it)
//   RW.illuminated / RW.illuminatedLive / RW.illuminatedText   RW.ILLUM boxes unchanged (page, text, ref, initial)
//   and their entries in RW.PLATES2 (rw_sack, rw_jacob2, rw_lydia, rw_illum, rw_illumH).
// Uses the shared Ring Window kit RW.FK from v2/ringwindow.js (donkey, pouch, silver, sack, tent, tree, cracked earth) when it
// exists; a local fallback draws the same things if it is missing.
'use strict';
if (STYLE_V2) (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, pat = STYLE.pat, lune = STYLE.lune;
  const { split, poly, rect } = GEO;
  // the shared style-2 Ring Window kit (props and animals only are used here)
  const FK = RW.FK && RW.FK.donkey && RW.FK.pouch && RW.FK.silverBits ? RW.FK : null;
  const rnd = seed => { let x = Math.max(1, seed | 0); return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const DARK = '#381e22', LIGHT = '#fcf6ea';   // shade / lit overlays: same result as STYLE.dk / STYLE.lit on any base
  const clipG = (d, inner) => { const id = uid('rwbc'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const P2 = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const wedge = (x0, y0, x1, y1, w0, w1, c, ex = '') => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return `<path d="${P2([[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]])}" fill="${c}"${ex ? ' ' + ex : ''}/>`; };

  // ───────── a donkey, side view (hooves at y 0, facing LEFT, withers ~650 tall, as style 1): local fallback ─────────
  function donkeyL(o) {
    const c = o.col || PAL.grey, cl = o.belly || lit(c, .45), cd = dk(c, .22), hd = o.headDown || 0, hoof = dk(c, .55);
    let s = '';
    const legF = (x, dx, col) => `<path d="M${x - 50} -440C${x - 46} -330 ${x - 34 + dx} -260 ${x - 30 + dx} -220L${x - 24 + dx} -44L${x + 14 + dx} -44L${x + 10 + dx} -220C${x + 14 + dx} -270 ${x + 30} -350 ${x + 40} -430Z" fill="${col}"/><path d="M${x - 30 + dx} -46L${x + 18 + dx} -46L${x + 22 + dx} 0L${x - 36 + dx} 0Z" fill="${hoof}"/>`;
    const legH = (x, dx, col) => `<path d="M${x - 70} -560C${x - 60} -440 ${x - 10} -330 ${x + 20 + dx} -250C${x + 26 + dx} -200 ${x + 4 + dx} -120 ${x + 2 + dx} -44L${x + 38 + dx} -44C${x + 40 + dx} -120 ${x + 54 + dx} -200 ${x + 50 + dx} -260C${x + 70} -340 ${x + 84} -450 ${x + 74} -560Z" fill="${col}"/><path d="M${x + dx} -46L${x + 42 + dx} -46L${x + 46 + dx} 0L${x - 6 + dx} 0Z" fill="${hoof}"/>`;
    s += legF(-170, -10, cd) + legH(300, 20, cd);
    s += `<path d="M366 -596C410 -520 414 -420 402 -320L390 -322C398 -420 394 -510 356 -584Z" fill="${cd}"/><path d="M402 -330C386 -296 404 -262 420 -276C426 -300 418 -326 402 -330Z" fill="${hoof}"/>`;
    const body = 'M-280 -470C-306 -560 -250 -650 -150 -656C0 -636 120 -628 240 -646C330 -656 386 -600 384 -520C382 -456 350 -400 296 -380C200 -340 0 -330 -160 -342C-236 -352 -266 -406 -280 -470Z';
    s += `<path d="${body}" fill="${c}"/>` + clipG(body, `<path d="M-320 -420C-100 -380 100 -380 400 -440L400 -300L-320 -300Z" fill="${cl}"/><path d="M-320 -700L400 -700L400 -600C200 -610 0 -620 -320 -600Z" fill="${lit(c, .14)}"/><path d="M-182 -650L-168 -650L-160 -450L-176 -450Z" fill="${cd}"/>`);
    s += `<g transform="rotate(${f2(-hd * 38)} -230 -560)">`;
    s += `<path d="M-150 -650C-230 -700 -330 -790 -392 -826L-444 -640C-390 -566 -320 -500 -280 -462Z" fill="${c}"/><path d="M-150 -656C-230 -710 -330 -796 -388 -834L-396 -810C-330 -770 -230 -690 -160 -636Z" fill="${hoof}"/>`;
    s += `<path d="M-400 -822C-338 -872 -322 -1010 -332 -1070C-352 -1040 -380 -920 -414 -830Z" fill="${cd}"/>`;
    s += `<path d="M-396 -816C-452 -792 -562 -702 -614 -628C-642 -592 -638 -548 -604 -530C-580 -520 -548 -528 -520 -550C-490 -572 -444 -604 -424 -644C-404 -684 -380 -764 -396 -816Z" fill="${c}"/>`;
    s += `<path d="M-588 -628C-618 -612 -640 -586 -634 -560C-628 -534 -598 -524 -570 -534C-556 -546 -560 -590 -588 -628Z" fill="${cl}"/><ellipse cx="-618" cy="-584" rx="7" ry="5" fill="${hoof}" transform="rotate(-40 -618 -584)"/>`;
    s += `<ellipse cx="-478" cy="-742" rx="14" ry="10" fill="${cl}"/><ellipse cx="-480" cy="-742" rx="8" ry="7" fill="${PAL.ink}"/>`;
    s += `<path d="M-420 -800L-406 -796L-404 -1060C-380 -1010 -366 -900 -380 -816Z" fill="${c}"/><path d="M-398 -840L-394 -1020C-384 -980 -380 -900 -386 -840Z" fill="${cl}"/><path d="M-404 -1040L-396 -1072L-388 -1040Z" fill="${hoof}"/>`;
    if (o.lead) s += `<path d="M-596 -622Q${f1((o.lead[0] - 596) / 2 - 150)} ${f1(Math.max(o.lead[1], -600) + 160)} ${f1(o.lead[0])} ${f1(o.lead[1])}" stroke="${PAL.woodDk}" stroke-width="7" fill="none"/>`;
    s += `</g>`;
    s += legF(-130, 10, c) + legH(330, -6, c);
    if (o.pack) s += `<path d="M-130 -640C-40 -680 120 -680 210 -640L224 -470C120 -440 -60 -440 -146 -470Z" fill="${o.pack.c1}"/>` + pat('M-130 -640C-40 -680 120 -680 210 -640L224 -470C120 -440 -60 -440 -146 -470Z', 'weave', 'd', .12) + `<path d="M-138 -570C-40 -550 120 -550 216 -570L217 -546C120 -526 -40 -526 -139 -546Z" fill="${o.pack.c2}"/><path d="M150 -650L224 -470L190 -462L130 -646Z" fill="${DARK}" opacity=".18"/>`;
    const sc = o.s || .4;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }

  // ───────── silver (weighed lumps and plain rings; never coins in Joseph's day) and pouches ─────────
  const SIL = { b: '#bdb9b6', l: '#ece8e2', d: '#8a8584', dd: '#686264' };
  function silverBitsL(cx, cy, n, sc, seed, ringP = .34, spread = 1) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - .5) * 56 * sc * Math.sqrt(n) * spread, y = cy + (r() - .5) * 22 * sc * Math.sqrt(n * .6) * spread, k = sc * (.7 + r() * .6);
      if (r() > 1 - ringP) {
        s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(15 * k)}" ry="${f1(7 * k)}" fill="none" stroke="${SIL.d}" stroke-width="${f1(6.5 * k)}"/><path d="M${f1(x - 15 * k)} ${f1(y)}A${f1(15 * k)} ${f1(7 * k)} 0 0 1 ${f1(x + 15 * k)} ${f1(y)}" stroke="${SIL.l}" stroke-width="${f1(3.6 * k)}" fill="none"/>`;
      } else {
        const m = 7, rr0 = (9 + r() * 6) * k, el = .62 + r() * .2, pts = [];
        for (let j = 0; j < m; j++) { const a = j / m * 6.283, rr = rr0 * (.78 + r() * .36); pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * el]); }
        const d = P2(pts);
        s += `<path d="${d}" fill="${SIL.b}"/>` + clipG(d, `<path d="M${f1(x - 40 * k)} ${f1(y - 2 * k)}L${f1(x + 40 * k)} ${f1(y + 6 * k)}L${f1(x + 40 * k)} ${f1(y + 40 * k)}L${f1(x - 40 * k)} ${f1(y + 40 * k)}Z" fill="${SIL.d}"/><path d="M${f1(x - 40 * k)} ${f1(y - 40 * k)}L${f1(x + 10 * k)} ${f1(y - 40 * k)}L${f1(x - 4 * k)} ${f1(y - 3 * k)}L${f1(x - 40 * k)} ${f1(y - 6 * k)}Z" fill="${SIL.l}"/>`);
      }
    }
    return s;
  }
  function pouchSL(o = {}) {
    const c = o.c || PAL.wood, body = 'M-50 -60C-70 -30 -64 0 -40 8C-10 16 20 16 44 6C66 -6 66 -40 46 -64C30 -70 -30 -70 -50 -60Z';
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)})"><path d="${body}" fill="${c}"/>` + clipG(body, `<path d="M10 -80L90 -80L90 30L-10 30C20 0 26 -40 10 -80Z" fill="${dk(c, .22)}"/><path d="M-80 -80L-20 -80C-44 -50 -46 -20 -30 20L-80 20Z" fill="${lit(c, .14)}"/>` + pat(body, 'stripes', 'd', .1)) +
      `<path d="M-34 -66C-24 -88 -14 -100 -26 -114L-14 -118C0 -102 -10 -88 -20 -66Z M34 -66C26 -88 16 -100 28 -114L16 -118C2 -102 12 -88 20 -66Z" fill="${c}"/><path d="M-38 -74C-10 -82 14 -82 40 -74L40 -64C14 -72 -10 -72 -38 -64Z" fill="${PAL.barkDk}"/></g>`;
  }
  // the kit in use: the shared one when it exists (same API and units), else the local one above
  function grainSack(x, y, k, c) {
    const d = 'M-60 0C-70 -60 -60 -120 -30 -150C-20 -170 20 -170 30 -150C60 -120 70 -60 60 0Z';
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}" fill="${c}"/>` + clipG(d, `<path d="M10 -180C40 -120 44 -60 30 10H80V-180Z" fill="${DARK}" opacity=".2"/>` + pat(d, 'weave', 'd', .14)) + `<path d="M-30 -150C-10 -140 10 -140 30 -150L26 -138C10 -130 -10 -130 -26 -138Z" fill="${PAL.woodDk}"/></g>`;
  }
  // the kit in use: the shared one when it exists, else the local one above
  const silverBits = FK ? FK.silverBits : silverBitsL;
  const pouchS = FK ? o => FK.pouch(Object.assign({ c: PAL.wood }, o)) : pouchSL;
  // donkeys: o.col/o.belly tint the local one; o.night tints the shared one toward the dusk (a colour-matrix filter, plate only)
  const NIGHT_F = `<filter id="rwbNightF" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".46 0 0 0 .133 0 .46 0 0 .127 0 0 .46 0 .195 0 0 0 1 0"/></filter>`;
  const donkey = FK ? o => (o.night ? `<g filter="url(#rwbNightF)">${FK.donkey(o)}</g>` : FK.donkey(o)) : donkeyL;
  // the near ear of a shared-kit donkey drawn with earNear:false, for a Live flick (same transforms as the donkey)
  const donkeyEarLive = (D, rot) => FK && FK.donkeyEar ? `<g transform="translate(${f1(D.x)} ${f1(D.y)}) scale(${f2((D.dir || -1) * -D.s)} ${f2(D.s)})"><g transform="rotate(${f2(-(D.headDown || 0) * 38)} -230 -560)">${FK.donkeyEar(rot)}</g></g>` : '';
  const earFlick = (t, seed) => { const ph = ((t + seed * 1.7) % 4.6) / 4.6; return 4 * Math.sin(t * 1.1 + seed) + (ph < .07 ? -24 * Math.sin(ph / .07 * Math.PI) : 0); };
  // a tied grain sack (shared kit) or the local one
  const sackT = (x, y, k, c, band) => FK && FK.sack ? FK.sack(x, y, k, { c, band }) : grainSack(x, y, k * 1.25, c);
  // a clay jar: body, shade side, lit side, neck band
  function jar(x, y, h, c, o = {}) {
    const w = h * .38, d = `M${f1(x - w * .32)} ${f1(y - h)}L${f1(x + w * .32)} ${f1(y - h)}L${f1(x + w * .36)} ${f1(y - h * .86)}C${f1(x + w * 1.1)} ${f1(y - h * .7)} ${f1(x + w * .9)} ${f1(y - h * .12)} ${f1(x + w * .3)} ${f1(y)}L${f1(x - w * .3)} ${f1(y)}C${f1(x - w * .9)} ${f1(y - h * .12)} ${f1(x - w * 1.1)} ${f1(y - h * .7)} ${f1(x - w * .36)} ${f1(y - h * .86)}Z`;
    return `<path d="${d}" fill="${c}"/>` + clipG(d, `<path d="M${f1(x + w * .1)} ${f1(y - h - 4)}H${f1(x + w * 1.3)}V${f1(y + 4)}H${f1(x + w * .1)}Z" fill="${DARK}" opacity=".2"/><path d="M${f1(x - w * 1.2)} ${f1(y - h * .8)}L${f1(x - w * .3)} ${f1(y - h * .8)}L${f1(x - w * .6)} ${f1(y - h * .3)}L${f1(x - w * 1.2)} ${f1(y - h * .3)}Z" fill="${LIGHT}" opacity=".18"/><path d="M${f1(x - w * 1.2)} ${f1(y - h * .62)}H${f1(x + w * 1.2)}V${f1(y - h * .56)}H${f1(x - w * 1.2)}Z" fill="${o.band || PAL.paper}" opacity=".7"/>`);
  }
  const star4 = (x, y, r, col, op = 1) => `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .26)} ${f1(y - r * .26)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .26)} ${f1(y + r * .26)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .26)} ${f1(y + r * .26)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .26)} ${f1(y - r * .26)}Z" fill="${col}" opacity="${f2(op)}"/>`;

  // ═════════════ THE SACK'S MOUTH: dusk at the lodging place ═════════════
  // "As one of them opened his sack to give his ass provender in the inn, he espied his money; for, behold, it was in his
  // sack's mouth" (Genesis 42:27): the open sack, its donkey eating the grain, the silver glinting in the lamplight.
  const SM = { lamp: [1236, 700], silver: [1030, 766], pouch: [900, 774], donkey: { x: 388, y: 1014, s: .62, dir: 1, headDown: .8 } };
  const NIGHT = '#3f3c5c', nt = (c, k = .55) => mx(c, NIGHT, k);
  RW.sackMouth = (o = {}) => {
    let s = '';
    // the dusk sky in stacked bands (deep slate to plum to a last ember line), first stars, a crescent moon
    const bands = [[0, '#323b55'], [150, '#3a3f5c'], [290, '#463f60'], [400, '#584463'], [480, '#6e4c62'], [530, '#8a5a5c']];
    let sky = `<rect width="1920" height="1080" fill="${bands[0][1]}"/>`;
    bands.slice(1).forEach(([y, c], i) => { let d = `M-20 ${y}`; for (let x = -20; x <= 1960; x += 120) d += `Q${x + 60} ${y + (i % 2 ? 10 : -10)} ${x + 120} ${y}`; sky += `<path d="${d}V1100H-20Z" fill="${c}"/>`; });
    s += STYLE.paint(sky, 'soft');
    const r = rnd(77);
    for (let i = 0; i < 34; i++) { const x = r() * 1920, y = 20 + r() * 400, big = r() > .78; s += big ? star4(x, y, 7 + r() * 5, PAL.honeyLit, .85) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.6 + r() * 1.8)}" fill="${PAL.milk}" opacity="${f2(.45 + r() * .4)}"/>`; }
    s += `<circle cx="1470" cy="140" r="46" fill="${PAL.honeyLit}"/><circle cx="1492" cy="128" r="42" fill="${bands[0][1]}"/>`;
    for (let i = 0; i < 10; i++) { const a = -2.2 + i * .44; s += `<circle cx="${f1(1470 + Math.cos(a) * 66)}" cy="${f1(140 + Math.sin(a) * 66)}" r="3" fill="${PAL.honeyLit}" opacity=".55"/>`; }
    // far hills and the lodging place: a long wall with an arched gate, a little tower, a palm
    let bg = `<path d="M-40 560C200 520 420 534 620 520C860 506 1100 530 1340 516C1560 504 1760 520 1960 512V700H-40Z" fill="${nt(PAL.sageDk, .62)}"/>`;
    bg += `<path d="M-40 560H1960V1100H-40Z" fill="${nt(PAL.wood, .6)}"/>`;
    const wall = 'M-40 580H520V528H760V580H1960V720H-40Z';
    bg += `<path d="${wall}" fill="${nt(PAL.paper3, .58)}"/>` + pat(wall, 'brick', 'd', .16) + `<path d="M-40 580H520V528H760V580H1960V592H-40Z" fill="${nt(PAL.paper, .5)}"/>`;
    bg += `<path d="M520 528H760V516H520Z" fill="${nt(PAL.paper, .48)}"/>` + GEO.windows(540, 548, 4, 1, 22, 20, 36, 0, { col: nt(PAL.slateDk, .4), kind: 'arch' });
    bg += GEO.arch(600, 720, 96, 150, nt(PAL.barkDk, .45), { inner: false }) + `<path d="M552 720V614A48 48 0 0 1 648 614V720H636V616A36 36 0 0 0 564 616V720Z" fill="${nt(PAL.paper, .45)}"/>`;
    bg += GEO.box(1000, 580, 110, 110, { col: nt(PAL.paper3, .56), side: 26, pat: 'brick', patOp: .14 }) + GEO.roof('dome', 1000, 470, 110, 54, { col: nt(PAL.coralDk, .55), ribs: 4, finial: 'ball', fs: .7 });
    bg += GEO.windows(1022, 500, 2, 1, 22, 28, 22, 0, { col: nt(PAL.honey, .25), kind: 'arch' });
    // the palm: a tapered trunk with chevrons, fronds as split quills
    const trunk = 'M1610 600C1620 460 1612 320 1634 184L1650 186C1636 320 1644 460 1640 600Z';
    bg += `<path d="${trunk}" fill="${nt(PAL.wood, .55)}"/>` + pat(trunk, 'chev', 'd', .25);
    for (let i = 0; i < 9; i++) {
      const a = -3.05 + i * .42, L = 190 + (i % 2) * 40, tx = 1642 + Math.cos(a) * L, ty = 184 + Math.sin(a) * L * .7 + 60 * Math.abs(Math.cos(a));
      const mxp = 1642 + Math.cos(a) * L * .5, myp = 184 + Math.sin(a) * L * .35 - 26;
      const nx = -Math.sin(a) * 16, ny = Math.cos(a) * 16;
      bg += `<path d="M1642 184Q${f1(mxp + nx)} ${f1(myp + ny)} ${f1(tx)} ${f1(ty)}Q${f1(mxp)} ${f1(myp)} 1642 184Z" fill="${nt(PAL.sageDk, .5)}"/><path d="M1642 184Q${f1(mxp - nx)} ${f1(myp - ny)} ${f1(tx)} ${f1(ty)}Q${f1(mxp)} ${f1(myp)} 1642 184Z" fill="${nt(PAL.mossDk, .5)}"/>`;
    }
    bg += `<circle cx="1640" cy="196" r="12" fill="${nt(PAL.wood, .5)}"/><circle cx="1656" cy="202" r="10" fill="${nt(PAL.woodDk, .5)}"/>`;
    // a second donkey tethered by the wall, dim in the dusk
    bg += `<defs>${NIGHT_F}</defs>` + donkey({ x: 1700, y: 770, s: .42, dir: -1, headDown: .5, col: nt(PAL.grey, .5), belly: nt(PAL.greyL, .45), night: true });
    bg += `<path d="M-40 1000C400 960 1500 960 1960 1000V1100H-40Z" fill="${nt(PAL.woodDk, .6)}"/>`;
    s += STYLE.paint(bg, 'paint');
    // the lamp's warm pool: stacked flat rings of light (folk glow), strongest at the sack
    const LX = 1040, LY = 740;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="${LX}" cy="${LY}" rx="${760 - i * 120}" ry="${330 - i * 50}" fill="${PAL.honey}" opacity=".08"/>`;
    // the courtyard props: a wooden crate the clay lamp stands on, two tied sacks and a water jar
    const ntk = (c, k = .22) => mx(c, NIGHT, k);
    let fg = `<ellipse cx="1560" cy="1048" rx="340" ry="30" fill="${DARK}" opacity=".22"/>`;
    { const cr = 'M1132 734L1334 734L1340 992L1126 992Z';
      fg += `<path d="${cr}" fill="${ntk(PAL.wood)}"/>` + clipG(cr, `<path d="M1240 720H1360V1000H1254Z" fill="${DARK}" opacity=".24"/><path d="M1120 734H1170V1000H1120Z" fill="${LIGHT}" opacity=".1"/>` + pat(cr, 'stripes', 'd', .16) + `<path d="M1120 820H1350V832H1120Z M1120 920H1350V932H1120Z" fill="${DARK}" opacity=".2"/>`);
      fg += `<path d="M1124 736L1342 736L1330 716L1138 716Z" fill="${ntk(PAL.woodLit, .15)}"/><ellipse cx="1240" cy="730" rx="60" ry="7" fill="${DARK}" opacity=".25"/>`; }
    { const [x, y] = SM.lamp;
      fg += `<path d="M${x - 46} ${y + 8}C${x - 40} ${y + 30} ${x + 30} ${y + 30} ${x + 40} ${y + 6}L${x + 16} ${y - 2}C${x} ${y - 6} ${x - 30} ${y - 4} ${x - 46} ${y + 8}Z" fill="${PAL.coralDk}"/><path d="M${x - 46} ${y + 8}C${x - 30} ${y - 4} ${x} ${y - 6} ${x + 16} ${y - 2}L${x + 40} ${y + 6}C${x + 20} ${y + 6} ${x - 20} ${y + 6} ${x - 46} ${y + 8}Z" fill="${PAL.coralLit}"/><ellipse cx="${x - 8}" cy="${y + 4}" rx="24" ry="6" fill="${PAL.barkDk}"/><path d="M${x - 40} ${y + 16}C${x - 20} ${y + 22} ${x + 10} ${y + 22} ${x + 34} ${y + 12}" stroke="${PAL.ochreLit}" stroke-width="3" fill="none" stroke-dasharray="6 7"/>`; }
    fg += sackT(1470, 1064, 1.45, ntk('#d6bf92', .18), PAL.coralDk) + sackT(1662, 1044, 1.3, ntk('#cdb48a', .2), PAL.slate);
    fg += jar(1832, 1050, 190, ntk(PAL.coral, .2), { band: ntk(PAL.paper, .2) });
    s += STYLE.paint(fg, 'soft');
    // the open sack in front: burlap planes and weave, a rolled rim, grain heaped in the mouth, the pouch tipped, silver spilling
    let sk = '';
    const sackD = 'M640 1100C620 980 650 860 700 790L1220 790C1270 860 1300 980 1280 1100Z';
    sk += `<path d="${sackD}" fill="${PAL.woodLit}"/>` + clipG(sackD, `<path d="M1050 780C1120 880 1150 980 1140 1100H1300V780Z" fill="${DARK}" opacity=".22"/><path d="M600 780H780C730 860 712 980 720 1100H600Z" fill="${LIGHT}" opacity=".16"/>` + pat(sackD, 'weave', 'd', .14) + `<path d="M860 800L876 800L872 1100L850 1100Z M1000 800L1016 800L1030 1100L1008 1100Z" fill="${DARK}" opacity=".12"/>`);
    const rim = 'M690 800C660 760 690 730 730 740C800 716 880 728 960 720C1040 728 1120 716 1190 740C1232 730 1262 760 1230 800C1110 830 810 830 690 800Z';
    sk += `<path d="${rim}" fill="${PAL.ochreLit}"/>` + clipG(rim, `<path d="M640 790C800 820 1110 820 1280 790V840H640Z" fill="${DARK}" opacity=".2"/><path d="M1100 700H1280V840H1150Z" fill="${DARK}" opacity=".14"/>` + pat(rim, 'weave', 'd', .12));
    sk += `<ellipse cx="960" cy="772" rx="232" ry="40" fill="${PAL.barkDk}"/>`;
    // grain heap: an ochre mound with a shade lune and seeds
    const heapD = 'M748 778C780 744 860 726 960 724C1060 726 1140 744 1172 778C1100 800 820 800 748 778Z';
    sk += `<path d="${heapD}" fill="${PAL.honey}"/>` + clipG(heapD, `<path d="M980 700C1060 720 1120 750 1180 790H980Z" fill="${DARK}" opacity=".14"/><path d="M760 760C820 736 880 726 940 724L900 760Z" fill="${LIGHT}" opacity=".25"/>` + pat(heapD, 'seeds', 'd', .3));
    // the pouch tipped in the grain, mouth to the right
    { const [px, py] = SM.pouch;
      const pd = `M${px - 96} ${py - 10}C${px - 112} ${py - 62} ${px - 62} ${py - 92} ${px - 20} ${py - 86}C${px + 10} ${py - 82} ${px + 30} ${py - 64} ${px + 48} ${py - 52}L${px + 70} ${py - 62}L${px + 78} ${py - 8}L${px + 50} ${py - 20}C${px + 30} ${py - 6} ${px - 20} ${py + 14} ${px - 58} ${py + 10}C${px - 80} ${py + 6} ${px - 92} ${py + 2} ${px - 96} ${py - 10}Z`;
      sk += `<ellipse cx="${px + 20}" cy="${py + 12}" rx="118" ry="16" fill="${PAL.ochreDk}" opacity=".6"/>`;
      sk += `<path d="${pd}" fill="${PAL.wood}"/>` + clipG(pd, `<path d="M${px - 120} ${py - 30}C${px - 40} ${py - 20} ${px + 20} ${py - 30} ${px + 90} ${py - 50}V${py + 30}H${px - 120}Z" fill="${DARK}" opacity=".24"/><path d="M${px - 110} ${py - 100}H${px}C${px - 40} ${py - 80} ${px - 80} ${py - 60} ${px - 110} ${py - 30}Z" fill="${LIGHT}" opacity=".18"/>` + pat(pd, 'stripes', 'd', .1));
      sk += `<ellipse cx="${px + 74}" cy="${py - 35}" rx="11" ry="26" fill="${PAL.barkDk}"/><path d="M${px + 50} ${py - 54}C${px + 70} ${py - 84} ${px + 98} ${py - 86} ${px + 110} ${py - 70}L${px + 104} ${py - 64}C${px + 94} ${py - 76} ${px + 72} ${py - 76} ${px + 56} ${py - 50}Z" fill="${PAL.woodDk}"/>`;
      sk += silverBits(px + 80, py - 30, 2, .75, 9, 0) + silverBits(px + 128, py - 6, 5, .8, 13, .2) + silverBits(px + 186, py + 4, 3, .72, 17, 0); }
    sk += `<path d="M640 1010C900 1050 1040 1050 1280 1010L1290 1100H630Z" fill="${DARK}" opacity=".18"/>`;
    s += STYLE.paint(sk, 'soft');
    // the donkey he was feeding: head down in the open sack's mouth, eating the grain right beside the silver
    let dn = `<ellipse cx="372" cy="1018" rx="250" ry="22" fill="${DARK}" opacity=".24"/>`;
    dn += donkey(Object.assign({ earNear: false, col: PAL.grey, belly: PAL.greyL }, SM.donkey));
    s += STYLE.paint(dn, 'soft');
    // a warm wash of lamplight over the sack and the donkey (glow gradient only)
    s += `<ellipse cx="1060" cy="660" rx="660" ry="420" fill="url(#stGlow)" opacity=".28"/>`;
    return s;
  };
  // Live: a spiral flame flickers at the nozzle and its glow breathes; the silver glints; the donkey flicks an ear
  RW.sackMouthLive = (t, o = {}) => {
    const L = SM.lamp, fl = .82 + .1 * Math.sin(t * 13) + .08 * Math.sin(t * 29 + 1);
    let s = `<ellipse cx="${L[0] - 160}" cy="${L[1] + 60}" rx="${f1(760 * fl)}" ry="${f1(520 * fl)}" fill="url(#stGlow)" opacity="${f2(.12 + .08 * fl)}"/>`;
    const fx = L[0] + 30 + Math.sin(t * 9) * 1.5, fy = L[1] - 2;
    s += `<circle cx="${f1(fx)}" cy="${f1(fy - 16)}" r="${f1(46 * fl)}" fill="url(#stGlow)" opacity=".9"/>`;
    s += GEO.flame(fx, fy, .36 + .04 * fl, { t, cols: [PAL.coral, PAL.honey, PAL.goldLit] });
    const S0 = SM.silver;
    [[-46, -40, 0], [-4, -10, 1.7], [30, -2, 3.1], [62, 10, 4.4]].forEach(([dx, dy, ph]) => { const k = Math.max(0, Math.sin(t * 2.2 + ph)); if (k > .05) s += star4(S0[0] + dx, S0[1] + dy, 4 + 9 * k, PAL.milk, .9 * k); });
    s += donkeyEarLive(SM.donkey, earFlick(t, 1));
    return s;
  };


  // ═════════════ JACOB'S DOUBLE SILVER: back in Canaan, ready for the second journey ═════════════
  // "Take double money in your hand; and the money that was brought again in the mouth of your sacks, carry it again"
  // (Genesis 43:11-12), told with things: by Jacob's tent, two pouches of silver (the returned money and the new) and the
  // present of balm, honey and almonds are set out on a striped rug over a cedar chest; the old shepherd's staff leans on the
  // tent pole; the donkeys stand loaded for Egypt.
  const JD = { pouches: [[876, 694], [986, 692]], silver: [[876, 618], [986, 614], [944, 700], [1016, 702]], donkey: { x: 470, y: 1010, s: .52, dir: -1 } };
  function cracksL(y0, y1, seed, col) {
    const r = rnd(seed); let d = ''; const rows = [];
    for (let y = y0; y < y1 + 60;) { const h = 10 + (y - y0) * .12, row = []; for (let x = -60; x < 1990; x += h * (2.2 + r() * .8)) row.push([x + (r() - .5) * h, y + (r() - .5) * h * .5]); rows.push(row); y += h; }
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length - 1; i++) if (r() > .15) d += `M${f1(row[i][0])} ${f1(row[i][1])}L${f1(row[i + 1][0])} ${f1(row[i + 1][1])}`;
      if (j < rows.length - 1) { const nx = rows[j + 1]; for (let i = 0; i < row.length; i++) { if (r() > .5) continue; const q = nx[Math.min(nx.length - 1, Math.round(i * nx.length / row.length))]; d += `M${f1(row[i][0])} ${f1(row[i][1])}L${f1(q[0])} ${f1(q[1])}`; } }
    }
    return `<path d="${d}" stroke="${col}" stroke-width="2.6" fill="none" opacity=".5"/>`;
  }
  // a withered tree: tapered geometric limbs, lit on the left
  function deadTreeL(x, y, k, seed) {
    const r = rnd(seed), T = PAL.bark;
    let s = `<path d="M${f1(x - 40 * k)} ${f1(y)}C${f1(x - 20 * k)} ${f1(y - 160 * k)} ${f1(x - 50 * k)} ${f1(y - 300 * k)} ${f1(x - 10 * k)} ${f1(y - 420 * k)}L${f1(x + 20 * k)} ${f1(y - 410 * k)}C${f1(x)} ${f1(y - 300 * k)} ${f1(x + 30 * k)} ${f1(y - 160 * k)} ${f1(x + 46 * k)} ${f1(y)}Z" fill="${T}"/>`;
    s += `<path d="M${f1(x + 4 * k)} ${f1(y)}C${f1(x - 6 * k)} ${f1(y - 160 * k)} ${f1(x - 16 * k)} ${f1(y - 300 * k)} ${f1(x + 4 * k)} ${f1(y - 414 * k)}L${f1(x + 20 * k)} ${f1(y - 410 * k)}C${f1(x)} ${f1(y - 300 * k)} ${f1(x + 30 * k)} ${f1(y - 160 * k)} ${f1(x + 46 * k)} ${f1(y)}Z" fill="${dk(T, .25)}"/>`;
    const br = (x0, y0, a, l, w, d) => {
      if (d > 3) return '';
      const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l, nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
      let g = `<path d="M${f1(x0 + nx)} ${f1(y0 + ny)}L${f1(x1)} ${f1(y1)}L${f1(x0 - nx)} ${f1(y0 - ny)}Z" fill="${d % 2 ? dk(T, .15) : T}"/>`;
      g += br(x1 - Math.cos(a) * l * .2, y1 - Math.sin(a) * l * .2, a - .45 - r() * .3, l * .68, w * .6, d + 1) + br(x1 - Math.cos(a) * l * .3, y1 - Math.sin(a) * l * .3, a + .35 + r() * .3, l * .62, w * .58, d + 1);
      if (d === 3 && r() > .55) g += GEO.leaf(x1, y1, .22 * k, a * 57 + 90, PAL.ochre);
      return g;
    };
    s += br(x, y - 400 * k, -1.9, 160 * k, 22 * k, 0) + br(x, y - 380 * k, -1.0, 150 * k, 20 * k, 0) + br(x - 10 * k, y - 300 * k, -2.6, 130 * k, 16 * k, 1);
    return s;
  }
  // the black goat-hair tent (right), opening to the left: woven strips, a rug, a water jar, poles and ropes
  function tentL(x, y, k) {
    const C = '#4a3634', Cd = '#382828', Cl = '#5c4440';
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    s += `<path d="M-40 0L-20 -330L700 -350L760 0Z" fill="${Cd}"/><path d="M20 -250C140 -270 260 -270 380 -250L380 -10L20 -10Z" fill="#30221f"/>`;
    s += `<path d="M40 -10C120 -44 260 -44 360 -10Z" fill="${PAL.verm}"/><path d="M80 -18C150 -36 250 -36 320 -18L310 -14C240 -30 160 -30 90 -14Z" fill="${PAL.ochreLit}"/>`;
    s += `<path d="M300 -10C290 -60 300 -100 320 -110C340 -100 350 -60 340 -10Z" fill="${PAL.coral}"/><path d="M320 -110C340 -100 350 -60 340 -10H322Z" fill="${PAL.coralDk}"/><path d="M304 -100H336V-92H304Z" fill="${PAL.woodDk}"/>`;
    const roof = 'M-120 -300C-60 -400 40 -420 120 -400C220 -440 340 -460 440 -430C540 -460 660 -440 760 -390L800 -300C700 -320 600 -330 520 -320C420 -330 300 -330 200 -320C100 -320 0 -320 -120 -300Z';
    s += `<path d="${roof}" fill="${C}"/>` + pat(roof, 'hstripes', 'd', .22) + clipG(roof, `<path d="M-130 -460H300C200 -420 60 -400 -130 -330Z" fill="${Cl}"/>`);
    s += `<path d="M-120 -300C0 -320 100 -320 200 -320C300 -330 420 -330 520 -320C600 -330 700 -320 800 -300L800 -290C700 -310 600 -318 520 -310C420 -320 300 -320 200 -310C100 -310 0 -310 -120 -290Z" fill="${PAL.ochreDk}" opacity=".7"/>`;
    const curt = 'M520 -320C540 -200 530 -100 560 0L780 0L800 -300Z';
    s += `<path d="${curt}" fill="${Cd}"/>` + pat(curt, 'stripes', 'd', .25) + `<path d="M-120 -300C-100 -260 -90 -230 -60 -220C-40 -250 -30 -280 -20 -310Z" fill="${C}"/>`;
    [[-10, -320], [200, -330], [430, -340], [640, -330]].forEach(([px, py]) => s += `<path d="M${px - 6} 0L${px - 2} ${py - 20}L${px + 10} ${py - 20}L${px + 6} 0Z" fill="${PAL.wood}"/><path d="M${px + 2} 0L${px + 4} ${py - 20}L${px + 10} ${py - 20}L${px + 6} 0Z" fill="${PAL.woodDk}"/>`);
    s += `<path d="M-116 -300L-300 10M-60 -390L-260 -10M790 -320L960 10" stroke="${PAL.woodLit}" stroke-width="4"/><path d="M-306 10l14 -24M-266 -10l12 -22" stroke="${PAL.woodDk}" stroke-width="8"/>`;
    return s + `</g>`;
  }
  const tent = FK && FK.tent ? FK.tent : tentL, deadTree = FK && FK.deadTree ? FK.deadTree : deadTreeL;
  const crackedGround = (y0, y1, seed) => FK && FK.cracks ? `<path d="M-40 ${y0}H1960V1100H-40Z" fill="#c39a63"/>` + FK.cracks(y0, y1, seed, ['#dcba80', '#d4af76', '#e2c48c', '#d8b57b']) : cracksL(y0, y1, seed, '#9c6f45');
  RW.jacobDouble = (o = {}) => {
    let s = '';
    // morning sky in warm bands, the folk sun upper left
    let bg = `<rect width="1920" height="1080" fill="${PAL.skyLow}"/><path d="M-20 0H1940V230C1500 250 900 236 -20 250Z" fill="${mx(PAL.skyLow, PAL.sky, .45)}"/><path d="M-20 0H1940V110C1500 130 900 120 -20 126Z" fill="${mx(PAL.skyLow, PAL.sky, .75)}"/>`;
    s += STYLE.paint(bg, 'soft') + GEO.sun(300, 250, 70, { col: PAL.honeyLit });
    // stacked dry hills (hazed), the plain, cracked earth, the withered tree, Jacob's black tent
    let land = `<path d="M-40 590C160 550 340 540 520 556C700 520 900 528 1080 552C1260 520 1500 526 1960 560V700H-40Z" fill="${mx('#dcc59a', '#e9dcc0', .3)}"/>`;
    land += `<path d="M-40 640C240 610 520 616 760 632C1000 606 1300 610 1960 640V720H-40Z" fill="#d8b884"/>`;
    land += `<path d="M-40 660C500 646 1200 650 1960 668V1100H-40Z" fill="#cfa870"/>`;
    land += `<path d="M-40 740C300 720 600 728 900 744V800C600 786 300 786 -40 806Z" fill="#dcbd88"/>`;
    land += `<path d="M-40 900C600 870 1300 880 1960 910V1100H-40Z" fill="#c69a62"/>`;
    land += crackedGround(800, 1080, 19);
    land += deadTree(70, 900, 1.05, 9);
    land += tent(1330, 1000, 1.12);
    s += STYLE.paint(land, 'paint');
    // the donkeys stand loaded for the road to Egypt (far ones hazed), sacks and a water jar waiting beside them
    const shd = (x, y, w) => `<ellipse cx="${f1(x + w * .3)}" cy="${f1(y + w * .03)}" rx="${f1(w * .7)}" ry="${f1(w * .08)}" fill="${PAL.woodDk}" opacity=".35"/>`;
    let mid = `<g opacity=".8">${shd(170, 806, 70)}${donkey({ x: 180, y: 806, s: .19, dir: -1, pack: { c1: '#d6c09a', c2: PAL.woodDk, full: true } })}${shd(320, 800, 70)}${donkey({ x: 330, y: 800, s: .19, dir: -1, pack: { c1: '#cdb48a', c2: PAL.coralDk, full: true } })}</g>`;
    mid += shd(250, 880, 150) + donkey({ x: 250, y: 880, s: .34, dir: -1, headDown: .3, pack: { c1: PAL.paper2, c2: PAL.ochreDk, full: true } });
    mid += shd(640, 860, 130) + donkey({ x: 640, y: 860, s: .3, dir: -1, pack: { c1: '#d8c49a', c2: PAL.slate, full: true } });
    s += STYLE.paint(mid, 'soft');
    let fg = '';
    // the near donkey, loaded, lead rope tied to the old tree (its near ear flicks in Live)
    fg += shd(470, 1010, 240) + donkey(Object.assign({ earNear: false, col: PAL.grey, belly: PAL.greyL, pack: { c1: '#dcc79e', c2: PAL.coralDk, full: true }, lead: [-700, -420] }, JD.donkey));
    // the shepherd's staff leaning on the tent pole, a water skin hanging from its crook
    fg += wedge(1226, 1006, 1333, 560, 22, 20, PAL.wood) + wedge(1220, 1006, 1326, 562, 6, 6, PAL.woodLit) + `<path d="M1333 560C1328 516 1290 506 1274 532C1268 544 1272 556 1282 560" stroke="${PAL.wood}" stroke-width="20" fill="none" stroke-linecap="round"/>`;
    { const wk = 'M1296 600C1270 610 1256 650 1262 690C1268 724 1300 736 1326 722C1346 708 1348 668 1336 636C1328 616 1316 602 1296 600Z';
      fg += `<path d="M1300 568L1296 604" stroke="${PAL.woodDk}" stroke-width="5"/><path d="${wk}" fill="#9a6a46"/>` + clipG(wk, `<path d="M1306 590C1330 630 1334 690 1310 740H1360V590Z" fill="${DARK}" opacity=".22"/><path d="M1250 600H1290C1272 630 1266 660 1268 700L1250 700Z" fill="${LIGHT}" opacity=".16"/>` + pat(wk, 'dots', 'd', .14)) + `<path d="M1288 604L1306 600L1308 612L1290 616Z" fill="${PAL.barkDk}"/>`; }
    // the cedar chest with a striped rug: the place where the money and the present are set out
    const cx0 = 760, cx1 = 1100, top = 700, bot = 920;
    fg += `<ellipse cx="934" cy="${bot + 2}" rx="236" ry="20" fill="${PAL.woodDk}" opacity=".32"/>`;
    const front = `M${cx0} ${top}L${cx1} ${top}L${cx1 - 6} ${bot}L${cx0 + 6} ${bot}Z`;
    fg += `<path d="${front}" fill="${PAL.wood}"/>` + clipG(front, pat(front, 'stripes', 'd', .12) + `<path d="M1016 690H1110V930H1034Z" fill="${DARK}" opacity=".22"/><path d="M${cx0} ${bot - 44}H${cx1}V${bot - 30}H${cx0}Z" fill="${PAL.barkDk}" opacity=".45"/>`);
    fg += `<path d="M${cx0 - 14} ${top}L${cx1 + 14} ${top}L${cx1} ${top - 22}L${cx0} ${top - 22}Z" fill="${PAL.woodLit}"/>`;
    const rug = `M${cx0 + 36} ${top - 22}L${cx1 - 36} ${top - 22}L${cx1 - 24} ${top}L${cx1 - 32} ${top + 118}L${cx0 + 32} ${top + 118}L${cx0 + 24} ${top}Z`;
    let rg = '';
    for (let i = 0; i < 6; i++) { const y = top + 10 + i * 20; rg += `<path d="M${cx0} ${y}H${cx1}V${y + (i % 2 ? 4 : 8)}H${cx0}Z" fill="${i % 2 ? PAL.paper : PAL.ochre}" opacity=".85"/>`; }
    { let z = `M${cx0} ${top + 70}`; for (let x = cx0; x < cx1; x += 20) z += `L${x + 10} ${top + 62}L${x + 20} ${top + 70}`; rg += `<path d="${z}" stroke="${PAL.paper}" stroke-width="4" fill="none"/>`; }
    rg += `<path d="M1010 ${top - 30}H1110V${top + 130}H1024Z" fill="${DARK}" opacity=".18"/><path d="M${cx0} ${top - 30}H${cx1 + 20}V${top}H${cx0}Z" fill="${LIGHT}" opacity=".14"/>`;
    fg += `<path d="${rug}" fill="${PAL.coralDk}"/>` + clipG(rug, rg);
    for (let x = cx0 + 38; x <= cx1 - 38; x += 12) fg += `<path d="M${x} ${top + 118}l${x % 24 ? 1 : -1} 12" stroke="${PAL.ochreLit}" stroke-width="3"/>`;
    // on the rug: a basket of almonds, the returned silver and the second silver (both open), a honey jar and a little flask of balm
    { const bx = 812, by = 694, bd = `M${bx - 40} ${by - 30}C${bx - 38} ${by - 6} ${bx - 26} ${by + 4} ${bx} ${by + 4}C${bx + 26} ${by + 4} ${bx + 38} ${by - 6} ${bx + 40} ${by - 30}Z`;
      fg += `<ellipse cx="${bx}" cy="${by - 31}" rx="41" ry="11" fill="${PAL.barkDk}"/>` + [...Array(9)].map((_, i) => `<ellipse cx="${bx - 30 + (i % 5) * 15}" cy="${by - 36 + Math.floor(i / 5) * 7 - (i % 2) * 2}" rx="7.5" ry="4.5" fill="${i % 3 ? '#c99a6a' : '#b8865a'}" transform="rotate(${i * 23 % 40 - 20} ${bx - 30 + (i % 5) * 15} ${by - 36 + Math.floor(i / 5) * 7})"/>`).join('');
      fg += `<path d="${bd}" fill="${PAL.ochreDk}"/>` + clipG(bd, pat(bd, 'weave', 'd', .3) + `<path d="M${bx + 8} ${by - 40}H${bx + 50}V${by + 10}H${bx + 14}Z" fill="${DARK}" opacity=".2"/>`); }
    { const [a, b] = JD.pouches;
      // an open drawstring pouch: the kit's open pouch plus gathered neck folds and the loose cord with its tassel (so it reads as a bag)
      const cord = (x, y, k, a, c) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(a)}) scale(${f2(k)})"><path d="M-30 -57L-24 -38L-20 -57Z M-4 -55L0 -36L4 -55Z M22 -57L24 -38L30 -57Z" fill="${dk(c, .3)}" opacity=".6"/><path d="M-50 -62C-76 -52 -80 -22 -68 -4" stroke="${PAL.barkDk}" stroke-width="4.5" fill="none"/><path d="M-68 -4l-5 13M-68 -4l1 14M-68 -4l6 12" stroke="${PAL.barkDk}" stroke-width="3"/></g>`;
      const openPouch = (x, y, k, a, c) => (FK ? FK.pouch({ x, y, s: k, a, c, open: true }) : pouchSL({ x, y, s: k, a, c }) + silverBits(x, y - 76 * k, 4, 1.4 * k, 31, .3, .38)) + cord(x, y, k, a, c);
      fg += openPouch(a[0], a[1], 1.0, -6, '#c4935f') + openPouch(b[0], b[1], 1.04, 6, '#a06a44');
      fg += silverBits(944, 700, 2, .9, 21, .5) + silverBits(1016, 702, 2, .8, 27, 0); }
    fg += jar(1062, 696, 70, PAL.coral, { band: PAL.paper }) + `<path d="M1050 624L1074 624L1072 616L1052 616Z" fill="${PAL.woodDk}"/>`;
    fg += jar(1092, 698, 40, PAL.sage, { band: PAL.paper }) + `<path d="M1086 657L1098 657L1097 652L1087 652Z" fill="${PAL.woodDk}"/>`;
    s += STYLE.paint(fg, 'soft');
    // warm morning light from the left (glow only)
    s += `<circle cx="300" cy="250" r="620" fill="url(#stGlow)" opacity=".3"/>`;
    return s;
  };
  // Live: sunlight breathes, dust drifts, the silver glints, the near donkey flicks an ear
  RW.jacobDoubleLive = (t, o = {}) => {
    let s = `<circle cx="300" cy="250" r="${f1(420 + 20 * Math.sin(t * .7))}" fill="url(#stGlow)" opacity="${f2(.14 + .05 * Math.sin(t * .9))}"/>`;
    for (let i = 0; i < 16; i++) { const sp = 10 + hash(i + 40) * 18, x = ((hash(i * 2.3 + 5) * 2100 + t * sp) % 2100) - 90, y = 300 + hash(i * 5.1 + 2) * 600 + Math.sin(t * .7 + i) * 14, r = 1.8 + hash(i * 1.9) * 2.6; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${PAL.milk}" opacity="${f2(.25 + .14 * Math.sin(t * .8 + i))}"/>`; }
    JD.silver.forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.6 + i * 2.1)); if (k > .05) s += star4(x, y - 6, 4 + 8 * k, PAL.milk, .85 * k); });
    s += donkeyEarLive(JD.donkey, earFlick(t, 2));
    return s;
  };

  // ═════════════ LYDIA: a moneyer's bench in the market at Sardis, 7th century BC (the only scene with coins) ═════════════
  // Style 1 drew this as an engraving to mark "centuries later"; style 2 keeps that change of key with a cooler, airier palette:
  // the gold-bearing Pactolus, the acropolis crag with its stacked town, striped market awnings, electrum (pale gold) coins.
  const EL = { b: '#e6d29a', l: '#f5e8c2', d: '#c4a564', dd: '#9c7c40' };   // electrum: gold and silver
  // the Lydian lion's head (profile facing right, jaws open, the knob on its brow), flat planes; local ~110 wide
  function lionHead(x, y, k, o = {}) {
    const mc = o.mane || EL.d, md = o.ink || EL.dd, hc = o.face || EL.l, hs = o.shade || EL.b;
    // the mane: a solid round of hair behind the head and a crown of flame-shaped locks (alternating tones), like the folk sun
    let s = `<circle cx="-6" cy="-2" r="38" fill="${md}"/>`;
    for (let i = 0; i < 9; i++) {
      const a = (96 + i * 26) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      const b = [-6 + ca * 26, -2 + sa * 26], tip = [-6 + ca * 62, -2 + sa * 62], w = 12;
      const curl = (i % 2 ? 1 : -1) * 6;
      s += `<path d="M${f1(b[0] + nx * w)} ${f1(b[1] + ny * w)}Q${f1(-6 + ca * 50 + nx * (w + curl))} ${f1(-2 + sa * 50 + ny * (w + curl))} ${f1(tip[0])} ${f1(tip[1])}Q${f1(-6 + ca * 46 - nx * (w - curl))} ${f1(-2 + sa * 46 - ny * (w - curl))} ${f1(b[0] - nx * w)} ${f1(b[1] - ny * w)}Z" fill="${i % 2 ? md : mc}"/>`;
    }
    // the ear (rounded, at the top of the head)
    s += `<path d="M-2 -30C-6 -46 4 -54 14 -50C18 -42 16 -34 10 -28Z" fill="${hs}"/><path d="M2 -33C1 -42 6 -47 11 -45C13 -40 12 -36 8 -31Z" fill="${md}"/>`;
    // the head in profile facing right, jaws open: a light plane and a shade plane under the cheek line
    const headD = 'M-8 -30C4 -38 20 -36 30 -30C38 -26 46 -24 54 -22C60 -20 62 -12 58 -7L54 -4L26 2L52 9C52 16 48 21 40 23C30 26 18 30 8 30C-4 30 -12 22 -14 10C-16 -4 -14 -20 -8 -30Z';
    s += `<path d="${headD}" fill="${hc}"/>` + clipG(headD, `<path d="M-20 8C6 12 30 14 70 6V40H-20Z" fill="${hs}"/><path d="M-20 -10C-8 -12 0 -6 2 6L-20 8Z" fill="${hs}" opacity=".6"/>`);
    // open mouth with two little fangs, the nose, the eye and brow
    s += `<path d="M55 -5L26 2L53 9C48 5 42 3.5 36 2.5C42 1 48 -1.5 55 -5Z" fill="${md}"/><path d="M49 -3.5L46.5 2L44 -2Z M46 7.6L44 3.4L41.6 6.8Z" fill="${hc}"/>`;
    s += `<path d="M52 -24C58 -24 61 -19 59 -14C55 -15 52 -18 52 -24Z" fill="${md}"/>`;
    s += `<path d="M20 -22C25 -27 31 -27 35 -22C30 -19 25 -19 20 -22Z" fill="${md}"/><path d="M15 -30C22 -35 32 -34 38 -28L37 -25.5C31 -31 22 -31.5 16 -27.5Z" fill="${md}"/>`;
    s += `<path d="M14 8C18 15 24 18 32 18L31 21C22 21 16 17 12 10Z" fill="${md}" opacity=".8"/>`;
    // the knob on the brow (the Lydian lion's mark), with its little rays
    s += `<circle cx="22" cy="-38" r="5" fill="${hc}"/><circle cx="22" cy="-38" r="2.2" fill="${md}"/>` + [0, 1, 2, 3, 4].map(i => { const a = (-160 + i * 35) * Math.PI / 180; return `<circle cx="${f1(22 + Math.cos(a) * 9)}" cy="${f1(-38 + Math.sin(a) * 9)}" r="1.7" fill="${md}"/>`; }).join('');
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${s}</g>`;
  }
  // a stamped electrum lump (coin): pale gold, bean-shaped, planar, the lion struck into a slightly darker punched field
  function electrum(x, y, k, rot = 0, seed = 1) {
    const r = rnd(seed), a = 46 + r() * 8, b = 36 + r() * 6;
    const d = `M${-a} 0C${-a} ${-b * .9} ${-a * .3} ${-b} 0 ${-b}C${a * .5} ${-b} ${a} ${-b * .7} ${a} 0C${a} ${b * .8} ${a * .4} ${b} 0 ${b}C${-a * .6} ${b} ${-a} ${b * .7} ${-a} 0Z`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(k)})"><path d="${d}" fill="${EL.b}"/>` + clipG(d, `<path d="M${-a - 10} ${b * .25}C${-a * .2} ${b * .6} ${a * .5} ${b * .2} ${a + 10} ${-b * .3}V${b + 10}H${-a - 10}Z" fill="${EL.d}" opacity=".7"/><path d="M${-a - 10} ${-b - 10}H${a * .3}C${-a * .1} ${-b * .7} ${-a * .5} ${-b * .3} ${-a - 10} ${-b * .1}Z" fill="${EL.l}"/>`) +
      `<ellipse cx="2" cy="3" rx="${f1(a * .76)}" ry="${f1(b * .78)}" fill="${EL.d}" opacity=".55"/>${lionHead(4, 4, .6)}</g>`;
  }
  // no people: the moneyer has stepped away; his hammer rests on a forked post with its head on the punch, and (as in a
  // storybook) lifts and taps by itself on the strike beats; a balance for weighing the electrum stands where he worked
  const LY = { punch: [964, 580, 672], lump: [964, 676], pivot: [1066, 566], head: [962, 555] };
  RW.lydia = (o = {}) => {
    const far = (c, k) => mx(c, '#d9e2d6', k);
    let s = '';
    // sky bands and two folk clouds
    let sky = `<rect width="1920" height="1080" fill="${PAL.skyLow}"/><path d="M-20 0H1940V300C1400 320 700 300 -20 330Z" fill="${mx(PAL.sky, PAL.skyLow, .45)}"/><path d="M-20 0H1940V150C1400 170 700 150 -20 170Z" fill="${PAL.sky}"/>`;
    s += STYLE.paint(sky, 'soft') + GEO.cloud(420, 210, 1.2) + GEO.cloud(1760, 120, .9);
    // the acropolis crag of Sardis (right): rock planes, walls, and a town stacked on its terraces
    let bg = `<path d="M1180 600C1240 520 1300 420 1360 330L1400 300L1440 320L1500 250L1560 270L1600 230L1660 260L1720 330C1780 420 1840 520 1960 580V640H1180Z" fill="${far('#cdb08e', .3)}"/>`;
    bg += `<path d="M1400 300L1440 320L1420 420L1460 500L1440 600L1380 640H1180C1260 560 1340 420 1400 300Z" fill="${far('#dfc8a8', .25)}"/><path d="M1600 230L1660 260L1720 330C1780 420 1840 520 1960 580V640H1700C1720 520 1660 400 1620 300Z" fill="${far('#ad8f74', .32)}"/>`;
    bg += pat('M1180 600C1240 520 1300 420 1360 330L1400 300L1440 320L1500 250L1560 270L1600 230L1660 260L1720 330C1780 420 1840 520 1960 580V640H1180Z', 'dots', 'd', .06);
    const tw = (x, y, w, h, c) => GEO.box(x, y, w, h, { col: far(c, .3), side: 8, pat: 'brick', patOp: .12 }) + GEO.roof('saw', x, y - h, w, 10, { col: far(dk(c, .1), .3), over: 1, teeth: 3 });
    bg += tw(1436, 320, 26, 40, PAL.paper3) + tw(1494, 256, 30, 30, PAL.paper3) + tw(1552, 272, 30, 36, PAL.paper3) + tw(1596, 236, 26, 30, PAL.paper3) + `<path d="M1462 300H1494M1524 252H1552M1582 256H1596" stroke="${far('#b8a080', .3)}" stroke-width="8"/>`;
    const rr = rnd(23), houses = [[1310, 470], [1350, 440], [1395, 470], [1470, 430], [1520, 400], [1575, 420], [1640, 430], [1690, 470], [1740, 500], [1790, 520], [1270, 540], [1330, 560], [1450, 520], [1560, 500], [1660, 530], [1840, 560]];
    houses.forEach(([x, y], i) => { const w = 34 + rr() * 16, h = 22 + rr() * 14, c = [PAL.coralLit, PAL.paper2, PAL.ochreLit, PAL.tealLit, PAL.roseLit][i % 5], rc = [PAL.coral, PAL.teal, PAL.coralDk, PAL.slate, PAL.ochre][(i + 2) % 5], f = .34 + (y < 480 ? .14 : 0);
      bg += GEO.box(x - w / 2, y, w, h, { col: far(c, f), side: 8 }) + GEO.roof(i % 3 ? 'gable' : 'hip', x - w / 2, y - h, w, 14 + rr() * 6, { col: far(rc, f), patOp: .14, depth: 8 }) + GEO.windows(x - w / 2 + 6, y - h + 6, 2, 1, 6, 8, w - 24, 0, { col: far(PAL.slateDk, f), lit: .3, litCol: far(PAL.honeyLit, f), seed: i + 3 }); });
    // far hills, the Pactolus river (gold flecks), the plain
    bg += `<path d="M-40 600C200 560 420 570 640 590C860 560 1040 570 1200 600V660H-40Z" fill="${far(PAL.sage, .35)}"/><path d="M-40 620C300 600 700 604 1200 626V660H-40Z" fill="${far(PAL.sageDk, .3)}"/>`;
    bg += `<rect y="640" width="1920" height="440" fill="#e8dcc0"/>`;
    const river = 'M-40 676C300 664 600 690 900 674C1200 658 1500 676 1960 664V694C1500 706 1200 690 900 706C600 722 300 696 -40 708Z';
    bg += `<path d="${river}" fill="${PAL.tealLit}"/>` + clipG(river, `<path d="M-40 694C400 700 900 716 1960 684V720H-40Z" fill="${PAL.teal}"/>`);
    { const r = rnd(41); for (let i = 0; i < 30; i++) { const x = r() * 1920, y = 680 + r() * 18; bg += `<path d="M${f1(x)} ${f1(y)}h${f1(8 + r() * 12)}" stroke="${PAL.goldLit}" stroke-width="3" opacity=".8"/>`; } }
    bg += `<path d="M-40 760C600 740 1300 744 1960 770V1100H-40Z" fill="#e2d2b2"/>` + pat('M-40 760C600 740 1300 744 1960 770V1100H-40Z', 'dots', 'd', .05);
    // market stalls: timber posts, striped awnings with a scalloped valance, a counter of amphorae
    const stall = (x, y, w, h, seed, ac) => {
      const r = rnd(seed); let g = '';
      g += GEO.box(x, y, w, h, { col: PAL.paper3, side: 0 }) + `<rect x="${x + 10}" y="${y - h + 40}" width="${w - 20}" height="${h - 40}" fill="${PAL.barkDk}"/>`;
      const aw = `M${x - 30} ${y - h + 4}L${x + w + 30} ${y - h + 4}L${x + w + 50} ${y - h + 64}L${x - 50} ${y - h + 64}Z`;
      g += `<path d="${aw}" fill="${PAL.paper}"/>`;
      for (let i = 0; i < 8; i += 2) { const x0 = x - 30 + i * (w + 60) / 8, x1 = x - 50 + i * (w + 100) / 8; g += `<path d="M${f1(x0)} ${y - h + 4}L${f1(x0 + (w + 60) / 8)} ${y - h + 4}L${f1(x1 + (w + 100) / 8)} ${y - h + 64}L${f1(x1)} ${y - h + 64}Z" fill="${ac}"/>`; }
      g += `<path d="M${x + w * .5} ${y - h + 4}L${x + w + 30} ${y - h + 4}L${x + w + 50} ${y - h + 64}L${x + w * .55} ${y - h + 64}Z" fill="${DARK}" opacity=".12"/>`;
      let v = `M${x - 50} ${y - h + 64}`; for (let i = 0; i < 9; i++) v += `Q${f1(x - 50 + (i + .5) * (w + 100) / 9)} ${y - h + 90} ${f1(x - 50 + (i + 1) * (w + 100) / 9)} ${y - h + 64}`;
      g += `<path d="${v}Z" fill="${ac}"/>`;
      g += `<rect x="${x - 6}" y="${y - h + 64}" width="14" height="${h - 64}" fill="${PAL.wood}"/><rect x="${x + w - 8}" y="${y - h + 64}" width="14" height="${h - 64}" fill="${PAL.woodDk}"/>`;
      g += `<rect x="${x - 10}" y="${y - 70}" width="${w + 20}" height="18" fill="${PAL.woodLit}"/><rect x="${x}" y="${y - 52}" width="${w}" height="52" fill="${PAL.wood}"/>` + pat(`M${x} ${y - 52}H${x + w}V${y}H${x}Z`, 'stripes', 'd', .14);
      for (let i = 0; i < 4; i++) { const ax = x + 30 + i * (w - 60) / 3, ah = 70 + r() * 16, c = [PAL.coral, PAL.ochre, PAL.coralDk, PAL.tealLit][i % 4], top = y - 70 - ah;
        const am = `M${f1(ax - 8)} ${f1(top)}L${f1(ax + 8)} ${f1(top)}L${f1(ax + 10)} ${f1(top + 12)}C${f1(ax + 30)} ${f1(top + 30)} ${f1(ax + 26)} ${f1(y - 90)} ${f1(ax + 4)} ${y - 70}L${f1(ax - 4)} ${y - 70}C${f1(ax - 26)} ${f1(y - 90)} ${f1(ax - 30)} ${f1(top + 30)} ${f1(ax - 10)} ${f1(top + 12)}Z`;
        g += `<path d="${am}" fill="${c}"/>` + clipG(am, `<path d="M${f1(ax + 2)} ${f1(top - 4)}H${f1(ax + 40)}V${y - 60}H${f1(ax + 2)}Z" fill="${DARK}" opacity=".2"/><path d="M${f1(ax - 40)} ${f1(top + 30)}H${f1(ax + 40)}V${f1(top + 38)}H${f1(ax - 40)}Z" fill="${PAL.paper}" opacity=".7"/>`); }
      return g;
    };
    bg += stall(1080, 760, 260, 300, 3, PAL.coral) + stall(1420, 770, 300, 320, 5, PAL.teal) + stall(-60, 750, 260, 290, 7, PAL.ochre);
    bg += [[1300, 860, 90], [1600, 900, 110], [300, 880, 100], [1210, 762, 150], [1570, 772, 160], [80, 752, 150]].map(([x, y, w]) => `<ellipse cx="${x + w * .2}" cy="${y}" rx="${w}" ry="${w * .11}" fill="${PAL.paper3}" opacity=".8"/>`).join('');
    s += STYLE.paint(bg, 'paint');
    // market life without people: a donkey with panniers of pots waits by the teal stall; jars and baskets by the ochre stall
    let fg = '';
    fg += `<ellipse cx="1660" cy="958" rx="150" ry="16" fill="${PAL.paper3}"/>` + donkey({ x: 1640, y: 956, s: .36, dir: -1, headDown: .25, pack: { c1: PAL.ochreLit, c2: PAL.tealDk, full: true } });
    fg += jar(1520, 1004, 96, PAL.coral) + jar(1590, 1010, 74, PAL.tealLit);
    fg += jar(250, 900, 110, PAL.ochre) + jar(320, 906, 90, PAL.coralDk) + jar(380, 900, 70, PAL.tealLit);
    { const bd = 'M180 900C180 870 186 856 204 850L276 850C292 856 298 870 298 900Z'; fg += `<ellipse cx="239" cy="852" rx="48" ry="10" fill="${PAL.barkDk}"/>` + [...Array(6)].map((_, i) => `<circle cx="${206 + i * 13}" cy="${846 - (i % 2) * 5}" r="9" fill="${i % 2 ? PAL.coral : PAL.ochreLit}"/>`).join('') + `<path d="${bd}" fill="${PAL.ochreDk}"/>` + clipG(bd, pat(bd, 'weave', 'd', .28)); }
    // the moneyer's bench: a tree-trunk block with a bronze die set in it
    const [px, py0, py1] = LY.punch;
    fg += `<ellipse cx="${px}" cy="1010" rx="170" ry="22" fill="${PAL.paper3}"/>`;
    const blk = 'M852 700C846 800 840 900 846 1000C900 1022 1030 1022 1084 1000C1090 900 1084 800 1078 700Z';
    fg += `<path d="${blk}" fill="${PAL.wood}"/>` + clipG(blk, `<path d="M1010 690C1030 800 1036 900 1046 1030H1100V690Z" fill="${DARK}" opacity=".24"/><path d="M840 690H900C890 800 886 900 892 1030H840Z" fill="${LIGHT}" opacity=".14"/>` + pat(blk, 'stripes', 'd', .14));
    fg += `<ellipse cx="${px + 1}" cy="700" rx="114" ry="26" fill="${PAL.woodLit}"/><ellipse cx="${px + 1}" cy="700" rx="88" ry="18" fill="none" stroke="${PAL.wood}" stroke-width="3"/><ellipse cx="${px + 1}" cy="700" rx="58" ry="11" fill="none" stroke="${PAL.wood}" stroke-width="3"/>`;
    fg += `<path d="M${px - 40} 692L${px + 40} 692L${px + 34} 706L${px - 34} 706Z" fill="${PAL.ochreDk}"/><ellipse cx="${px}" cy="690" rx="40" ry="8" fill="${PAL.ochre}"/>`;
    // the pale electrum lump on the die
    fg += `<ellipse cx="${LY.lump[0]}" cy="${LY.lump[1] + 8}" rx="24" ry="9" fill="${EL.b}"/><path d="M${LY.lump[0] - 24} ${LY.lump[1] + 8}A24 9 0 0 1 ${LY.lump[0] + 6} ${LY.lump[1] - 1}L${LY.lump[0] - 6} ${LY.lump[1] + 8}Z" fill="${EL.l}"/>`;
    // tools on the block, a basket of blanks, the table with the cloth of finished pieces
    fg += `<path d="M866 704L916 694L920 702L870 712Z M872 712L926 716L924 722L870 718Z" fill="${PAL.barkDk}"/>`;
    // the forked post the hammer rests on (the hammer itself is Live)
    { const [qx, qy] = LY.pivot; fg += `<path d="M${qx - 7} 704L${qx + 7} 704L${qx + 6} ${qy + 10}L${qx - 6} ${qy + 10}Z" fill="${PAL.woodDk}"/><path d="M${qx - 6} ${qy + 12}L${qx - 12} ${qy - 8}L${qx - 6} ${qy - 9}L${qx} ${qy + 4}L${qx + 6} ${qy - 9}L${qx + 12} ${qy - 8}L${qx + 6} ${qy + 12}Z" fill="${PAL.wood}"/>`; }
    // a balance for weighing the electrum: post, beam, two pans (a lump against a weight)
    { const X = 716, Y0 = 1000, Yt = 560, bw = 92, py = 690;
      fg += wedge(X, Y0, X, Yt, 16, 12, PAL.wood) + wedge(X - 4, Y0, X - 4, Yt, 4, 4, PAL.woodLit) + `<path d="M${X - 30} ${Yt}H${X + 30}V${Yt + 12}H${X - 30}Z" fill="${PAL.woodDk}"/>`;
      fg += `<path d="M${X} ${Yt + 12}V${Yt + 34}" stroke="${PAL.ochreDk}" stroke-width="3"/><path d="M${X - bw} ${Yt + 36}H${X + bw}" stroke="${PAL.ochreDk}" stroke-width="7" stroke-linecap="round"/><circle cx="${X}" cy="${Yt + 36}" r="7" fill="${PAL.ochre}"/>`;
      [-1, 1].forEach(sd => { const px = X + sd * bw; fg += `<path d="M${px} ${Yt + 36}L${px - 30} ${py}M${px} ${Yt + 36}L${px + 30} ${py}" stroke="${PAL.ochreDk}" stroke-width="2.4"/><path d="M${px - 36} ${py}C${px - 30} ${py + 16} ${px + 30} ${py + 16} ${px + 36} ${py}Z" fill="${PAL.ochre}"/><path d="M${px - 36} ${py}C${px - 20} ${py + 4} ${px + 20} ${py + 4} ${px + 36} ${py}Z" fill="${PAL.ochreLit}"/>`; });
      fg += `<ellipse cx="${X - bw}" cy="${py - 4}" rx="14" ry="7" fill="${EL.b}"/><path d="M${X - bw - 14} ${py - 4}A14 7 0 0 1 ${X - bw + 4} ${py - 10}Z" fill="${EL.l}"/>`;
      fg += `<path d="M${X + bw - 12} ${py}L${X + bw - 9} ${py - 14}L${X + bw + 9} ${py - 14}L${X + bw + 12} ${py}Z" fill="${PAL.slate}"/><path d="M${X + bw - 9} ${py - 14}L${X + bw + 9} ${py - 14}L${X + bw + 7} ${py - 18}L${X + bw - 7} ${py - 18}Z" fill="${PAL.slateLit}"/>`; }
    const bk = 'M560 1030C560 980 570 950 600 940L720 940C750 950 760 980 760 1030Z';
    fg += `<path d="${bk}" fill="${PAL.ochreDk}"/>` + clipG(bk, pat(bk, 'weave', 'd', .25) + `<path d="M690 930H780V1040H700Z" fill="${DARK}" opacity=".18"/>`) + `<ellipse cx="660" cy="942" rx="80" ry="14" fill="${PAL.barkDk}"/>` + [...Array(7)].map((_, i) => `<ellipse cx="${606 + i * 17}" cy="${938 - (i % 2) * 4}" rx="10" ry="6" fill="${EL.b}"/><path d="M${596 + i * 17} ${938 - (i % 2) * 4}A10 6 0 0 1 ${614 + i * 17} ${934 - (i % 2) * 4}Z" fill="${EL.l}"/>`).join('');
    fg += `<path d="M1110 880L1400 880L1420 906L1090 906Z" fill="${PAL.woodLit}"/>` + [[1100, 1110], [1410, 1400], [1200, 1204], [1320, 1316]].map(([a, b]) => `<path d="M${a - 6} 906L${a + 6} 906L${b + 6} 1000L${b - 6} 1000Z" fill="${PAL.woodDk}"/>`).join('');
    fg += `<path d="M1120 874C1180 864 1330 862 1396 872L1410 900C1330 912 1180 912 1104 902Z" fill="${PAL.slateLit}"/><path d="M1104 896C1180 906 1330 906 1408 894L1410 900C1330 912 1180 912 1104 902Z" fill="${PAL.slate}"/>`;
    // the punch standing on the lump (bronze, planar)
    fg += `<path d="M${px - 6} ${py0 + 8}L${px + 6} ${py0 + 8}L${px + 6} ${py1 - 8}L${px + 10} ${py1}L${px - 10} ${py1}L${px - 6} ${py1 - 8}Z" fill="${PAL.ochreDk}"/><path d="M${px} ${py0 + 8}L${px + 6} ${py0 + 8}L${px + 6} ${py1 - 8}L${px + 10} ${py1}L${px} ${py1}Z" fill="${dk(PAL.ochreDk, .25)}"/><path d="M${px - 11} ${py0 + 9}C${px - 12} ${py0 + 2} ${px - 6} ${py0} ${px} ${py0}C${px + 6} ${py0} ${px + 12} ${py0 + 2} ${px + 11} ${py0 + 9}Z" fill="${dk(PAL.ochreDk, .3)}"/>`;
    s += STYLE.paint(fg, 'soft');
    // finished coins on the cloth: the lion's head plain to see
    s += electrum(1168, 872, .8, -8, 3) + electrum(1262, 880, .74, 12, 5) + electrum(1352, 870, .8, -2, 7);
    // a medallion inset: one finished piece, magnified, so the lion reads clearly (a ring of dots, as the folk sun)
    { const X = 1080, Y = 270;
      let m = `<circle cx="${X}" cy="${Y}" r="138" fill="${PAL.ochreDk}"/><circle cx="${X}" cy="${Y}" r="130" fill="${PAL.ochre}"/>` + lune(X, Y, 130, 130, 150, 300, PAL.ochreLit) + `<circle cx="${X}" cy="${Y}" r="112" fill="${PAL.milk}"/>`;
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; m += `<circle cx="${f1(X + Math.cos(a) * 121)}" cy="${f1(Y + Math.sin(a) * 121)}" r="3" fill="${PAL.milk}" opacity=".85"/>`; }
      m += `<circle cx="${X}" cy="${Y}" r="112" fill="${PAL.paper}"/>` + lune(X, Y, 112, 112, 330, 150, PAL.paper2);
      m += `<ellipse cx="${X + 6}" cy="${Y + 50}" rx="84" ry="12" fill="${PAL.paper3}"/>` + electrum(X, Y - 4, 2.0, -6, 3);
      s += m; }
    return s;
  };
  // Live: the hammer arm (o.strike 0..1 overrides the built-in 1.3 s cycle) and a small spark at impact
  // Live: the resting hammer lifts on its post and taps the punch (o.strike: 1 = impact, ~.2 = at rest, 0 = fully raised;
  // omit it for the built-in 1.3 s cycle); a spark at impact
  RW.lydiaStrike = t => { const ph = (t % 1.3) / 1.3; return ph < .62 ? 1 - Ease.io(ph / .62) : ph < .74 ? Ease.in((ph - .62) / .12) : 1; };
  RW.lydiaLive = (t, o = {}) => {
    const st = o.strike !== undefined ? o.strike : RW.lydiaStrike(t);
    // rest and impact share one pose (head on the punch); the hammer is lifted only while st dips below its resting value
    const lift = clamp((.165 - st) / .165), th = lift * 50;
    const [qx, qy] = LY.pivot, [hx0, hy0] = LY.head;
    const ux = hx0 - qx, uy = hy0 - qy, L = Math.hypot(ux, uy), dx = ux / L, dy = uy / L, nx = -dy, ny = dx;
    const P = (a, b) => `${f1(qx + dx * a + nx * b)} ${f1(qy + dy * a + ny * b)}`;
    let g = '';
    // the wooden handle (from just behind the post to the head), the bronze head across its end, a lit top plane
    g += `<path d="M${P(-30, -5)}L${P(L, -5)}L${P(L, 5)}L${P(-30, 5)}Z" fill="${PAL.woodLit}"/><path d="M${P(-30, 1)}L${P(L, 1)}L${P(L, 5)}L${P(-30, 5)}Z" fill="${PAL.wood}"/>`;
    g += `<path d="M${P(L - 13, -25)}L${P(L + 13, -25)}L${P(L + 11, 25)}L${P(L - 11, 25)}Z" fill="${PAL.ochreDk}"/><path d="M${P(L - 13, -25)}L${P(L + 13, -25)}L${P(L + 12, -6)}L${P(L - 12, -6)}Z" fill="${PAL.ochre}"/><path d="M${P(L - 11, 21)}L${P(L + 11, 21)}L${P(L + 11, 25)}L${P(L - 11, 25)}Z" fill="${dk(PAL.ochreDk, .25)}"/>`;
    let s = `<g transform="rotate(${f2(th)} ${qx} ${qy})">${g}</g>`;
    // the fork's front prong over the handle
    s += `<path d="M${qx + 1} ${qy + 4}L${qx + 6} ${qy - 9}L${qx + 12} ${qy - 8}L${qx + 6} ${qy + 12}Z" fill="${PAL.wood}"/>`;
    // impact: short motion wedges around the die and a spark
    if (st > .97) {
      const [lx, ly] = LY.lump, rad = a => a * Math.PI / 180, k = o.strike !== undefined ? 1 : clamp(1 - (((t % 1.3) / 1.3) - .74) / .12);
      if (k > 0) {
        s += [-60, -30, 0, 30, 60, 160, 200].map(a => { const c0 = Math.cos(rad(a - 90)), s0 = Math.sin(rad(a - 90)); const p0 = [lx + c0 * 28, ly + 4 + s0 * 11], p1 = [lx + c0 * (44 + 12 * k), ly + 4 + s0 * (19 + 6 * k)]; return `<path d="M${f1(p0[0])} ${f1(p0[1])}L${f1(p1[0])} ${f1(p1[1])}" stroke="${PAL.ochreDk}" stroke-width="4" opacity="${f2(k)}" stroke-linecap="round"/>`; }).join('');
        s += star4(lx + 22, ly - 6, 8 + 10 * k, PAL.goldLit, k) + star4(LY.punch[0] + 16, LY.punch[1] + 2, 5 + 6 * k, PAL.milk, .85 * k);
      }
    }
    // the freshly struck coins on the cloth catch the light now and then
    [[1168, 862], [1262, 870], [1352, 860]].forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.3 + i * 2.2)); if (k > .6) s += star4(x + 16, y - 16, 3 + 8 * (k - .6) / .4, PAL.milk, (k - .6) / .4); });
    return s;
  };


  // ═════════════ ILLUMINATED PAGE: a folk-modern manuscript page for the memory verse ═════════════
  // RW.ILLUM is kept exactly (page, text rectangle, reference point, initial box); only the drawing changes:
  // flat gold frames with lit and shade bevels, the Little Oak meander band, rosette medallions, oak sprigs instead of ivy.
  const IG = { l: PAL.goldLit, b: PAL.gold, d: PAL.goldDk, dd: dk(PAL.goldDk, .25) };
  // a flat gold frame (rectangle ring) with a lit top/left bevel and a shade bottom/right bevel
  function goldFrame(x0, y0, x1, y1, w) {
    const o = `M${x0} ${y0}H${x1}V${y1}H${x0}Z`, i = `M${x0 + w} ${y0 + w}V${y1 - w}H${x1 - w}V${y0 + w}Z`;
    let s = `<path d="${o}${i}" fill="${IG.b}" fill-rule="evenodd"/>`;
    s += `<path d="M${x0} ${y0}H${x1}L${x1 - w * .45} ${y0 + w * .45}H${x0 + w * .45}V${y1 - w * .45}L${x0} ${y1}Z" fill="${IG.l}"/>`;
    s += `<path d="M${x1} ${y1}H${x0}L${x0 + w * .45} ${y1 - w * .45}H${x1 - w * .45}V${y0 + w * .45}L${x1} ${y0}Z" fill="${IG.d}"/>`;
    s += `<path d="M${x0 + w * .45} ${y0 + w * .45}H${x1 - w * .45}V${y1 - w * .45}H${x0 + w * .45}Z" fill="none" stroke="${IG.dd}" stroke-width="1.6" opacity=".6"/>`;
    return s;
  }
  // a rosette medallion: gold disc, teal field, a coral five-petal flower, gold heart
  function rosette(x, y, r) {
    let s = `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${IG.dd}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${IG.b}"/>` + lune(x, y, r, r, 150, 300, IG.l) + lune(x, y, r, r, 330, 120, IG.d);
    s += `<circle cx="${x}" cy="${y}" r="${f1(r * .66)}" fill="${PAL.tealDk}"/>` + GEO.flower(x, y, r * .3, PAL.coral, { center: IG.l });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += `<circle cx="${f1(x + Math.cos(a) * r * .83)}" cy="${f1(y + Math.sin(a) * r * .83)}" r="${f1(r * .06)}" fill="${PAL.milk}" opacity=".85"/>`; }
    return s;
  }
  // an oak sprig vine: a curling stem with two-tone oak leaves, acorns and coral seed dots
  function oakVine(x, y, dir, len, seed) {
    const r = rnd(seed); let d = `M${f1(x)} ${f1(y)}`, s = '', px = x, py = y, a = dir; const leaves = [];
    for (let i = 0; i < len; i++) {
      a += (r() - .5) * .9; const L = 36 + r() * 18, nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L, cx = (px + nx) / 2 + Math.cos(a + 1.57) * (r() - .5) * 26, cy = (py + ny) / 2 + Math.sin(a + 1.57) * (r() - .5) * 26;
      d += `Q${f1(cx)} ${f1(cy)} ${f1(nx)} ${f1(ny)}`;
      const sd = i % 2 ? 1 : -1, la = a + sd * 1.1;
      leaves.push([nx + Math.cos(la) * 4, ny + Math.sin(la) * 4, .5 + r() * .2, la * 57.3 + 90, i]);
      if (r() > .55) { const ta = a - sd * .9; s += `<path d="M${f1(nx)} ${f1(ny)}q${f1(Math.cos(ta) * 14 + Math.cos(ta + 1.57) * 8)} ${f1(Math.sin(ta) * 14 + Math.sin(ta + 1.57) * 8)} ${f1(Math.cos(ta) * 22)} ${f1(Math.sin(ta) * 22)}q${f1(Math.cos(ta + 2) * 8)} ${f1(Math.sin(ta + 2) * 8)} ${f1(Math.cos(ta + 3) * 6)} ${f1(Math.sin(ta + 3) * 6)}" stroke="${PAL.mossDk}" stroke-width="2" fill="none"/>`; }
      px = nx; py = ny;
    }
    s = `<path d="${d}" stroke="${PAL.mossDk}" stroke-width="3" fill="none"/>` + s;
    leaves.forEach(([lx, ly, k, la, i]) => { s += i % 3 === 2 ? (i % 2 ? GEO.acorn(lx, ly, .2, { col: PAL.ochre, cap: PAL.woodDk }) : `<circle cx="${f1(lx)}" cy="${f1(ly)}" r="5.5" fill="${PAL.coral}"/>` + lune(lx, ly, 5.5, 5.5, 330, 150, PAL.coralDk)) : GEO.leaf(lx, ly, k, la, i % 2 ? PAL.sage : PAL.gold); });
    return s;
  }
  function oakSprig(cx, cy, k) { // emblem for the initial box: two oak leaves and an acorn
    return `<g transform="translate(${cx} ${cy}) scale(${k})">${GEO.leaf(-16, -40, 1.25, -38, PAL.sage)}${GEO.leaf(16, -40, 1.25, 38, PAL.moss)}<path d="M-3 -10H3V24H-3Z" fill="${PAL.woodDk}"/>${GEO.acorn(0, 40, .55, { col: PAL.ochre, cap: PAL.woodDk })}</g>`;
  }
  RW.illuminated = (o = {}) => {
    const PG = RW.ILLUM.page, IN = RW.ILLUM.initial, X0 = PG.x, Y0 = PG.y, X1 = PG.x + PG.w, Y1 = PG.y + PG.h;
    let s = '';
    // the deep slate ground behind the page (seen in the Ring Window's edges), seeded with small gold dots; the page's hard printed shadow
    s += `<rect width="1920" height="1080" fill="${PAL.slateDk}"/>` + pat('M0 0H1920V1080H0Z', 'seeds', 'l', .14);
    s += `<rect x="${X0 + 16}" y="${Y0 + 18}" width="${PG.w}" height="${PG.h}" fill="${dk(PAL.slateDk, .35)}"/>`;
    // the page: warm paper, a slightly darker worn edge
    s += STYLE.paint(`<rect x="${X0}" y="${Y0}" width="${PG.w}" height="${PG.h}" fill="${PAL.paper2}"/><rect x="${X0 + 10}" y="${Y0 + 10}" width="${PG.w - 20}" height="${PG.h - 20}" fill="${PAL.paper}"/><rect x="${X0 + 120}" y="${Y0 + 120}" width="${PG.w - 240}" height="${PG.h - 240}" fill="${PAL.milk}" opacity=".5"/>`, 'soft');
    // outer gold frame, the meander band (teal), an inner gold rule
    s += goldFrame(X0 + 13, Y0 + 13, X1 - 13, Y1 - 13, 18);
    const bx0 = X0 + 56, by0 = Y0 + 56, bx1 = X1 - 56, by1 = Y1 - 56, bw = 54;
    const md = { col: IG.l, bg: PAL.tealDk, edge: IG.b, every: 9, knotBg: PAL.coral, acornCol: IG.l, capCol: PAL.woodDk };
    s += GEO.meander(bx0, by0 - bw / 2, bx1 - bx0, bw, md) + GEO.meander(bx0, by1 - bw / 2, bx1 - bx0, bw, md);
    s += `<g transform="translate(${bx0 + bw / 2} ${by0}) rotate(90)">${GEO.meander(0, 0, by1 - by0, bw, md)}</g><g transform="translate(${bx1 + bw / 2} ${by0}) rotate(90)">${GEO.meander(0, 0, by1 - by0, bw, md)}</g>`;
    s += goldFrame(X0 + 84, Y0 + 84, X1 - 84, Y1 - 84, 9);
    // rosette medallions at the corners and the middles of the sides
    const MED = [[bx0, by0, 44], [bx1, by0, 44], [bx0, by1, 44], [bx1, by1, 44], [960, by0, 32], [960, by1, 32], [bx0, (by0 + by1) / 2, 32], [bx1, (by0 + by1) / 2, 32]];
    s += MED.map(m => rosette(...m)).join('');
    // oak sprigs spray from the corners into the margins
    let v = oakVine(bx0 + 44, by0 + 52, .55, 6, 3) + oakVine(bx1 - 44, by0 + 52, 2.6, 6, 5) + oakVine(bx0 + 44, by1 - 52, -.5, 5, 7) + oakVine(bx1 - 44, by1 - 52, -2.6, 6, 9);
    v += oakVine(1000, by0 + 46, .45, 4, 11) + oakVine(920, by0 + 46, 2.94, 4, 13);
    s += clipG(`M${X0 + 94} ${Y0 + 94}H${X1 - 94}V${Y1 - 94}H${X0 + 94}Z`, v);
    // the initial: a gold square (bevelled), a quartered teal/coral field with cream filigree, and the oak sprig (or a letter)
    s += `<rect x="${IN.x - 6}" y="${IN.y - 6}" width="${IN.w + 12}" height="${IN.h + 12}" fill="${IG.dd}"/>` + goldFrame(IN.x, IN.y, IN.x + IN.w, IN.y + IN.h, 16);
    const q0 = IN.x + 16, q1 = IN.y + 16, qm = IN.x + IN.w / 2, qn = IN.y + IN.h / 2, q2 = IN.x + IN.w - 16, q3 = IN.y + IN.h - 16;
    s += `<rect x="${q0}" y="${q1}" width="${IN.w - 32}" height="${IN.h - 32}" fill="${PAL.tealDk}"/><path d="M${q0} ${q1}H${qm}V${qn}H${q0}Z M${qm} ${qn}H${q2}V${q3}H${qm}Z" fill="${PAL.coralDk}"/>`;
    s += `<g stroke="${PAL.milk}" stroke-width="2" fill="none" opacity=".4">${[...Array(6)].map((_, i) => `<path d="M${q0 + 10 + i * 28} ${q1 + 6}l10 14l-10 14l10 14l-10 14l10 14l-10 14l10 14l-10 14l10 14l-10 14"/>`).join('')}</g>`;
    if (o.initial) {
      const fs = IN.h * .82, tx = IN.x + IN.w / 2, ty = IN.y + IN.h * .78;
      s += `<text x="${tx + 6}" y="${ty + 6}" text-anchor="middle" font-family="IM Fell English" font-size="${fs}" fill="${dk(PAL.slateDk, .3)}" opacity=".75">${esc(o.initial)}</text><text x="${tx}" y="${ty}" text-anchor="middle" font-family="IM Fell English" font-size="${fs}" fill="${IG.b}">${esc(o.initial)}</text>`;
      s += `<clipPath id="rwbIlL"><rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h * .45}"/></clipPath><text x="${tx}" y="${ty}" text-anchor="middle" font-family="IM Fell English" font-size="${fs}" fill="${IG.l}" clip-path="url(#rwbIlL)">${esc(o.initial)}</text>`;
    } else s += `<circle cx="${qm}" cy="${qn}" r="${IN.w * .36}" fill="${PAL.milk}"/>` + lune(qm, qn, IN.w * .36, IN.w * .36, 330, 150, PAL.paper2) + oakSprig(qm, qn + 4, .85);
    // the initial's tail: a gold bar running down the margin, sprouting oak sprigs
    const tx = IN.x + IN.w / 2;
    s += `<rect x="${tx - 7}" y="${IN.y + IN.h + 6}" width="14" height="${Y1 - 110 - IN.y - IN.h - 6}" fill="${IG.d}"/><rect x="${tx - 7}" y="${IN.y + IN.h + 6}" width="7" height="${Y1 - 110 - IN.y - IN.h - 6}" fill="${IG.l}"/>`;
    s += oakVine(tx, IN.y + IN.h + 60, 1.2, 3, 21) + oakVine(tx, IN.y + IN.h + 150, 1.9, 3, 23) + oakVine(tx, IN.y + IN.h + 250, 1.1, 3, 25) + oakVine(tx, IN.y + IN.h + 330, 2.2, 2, 27);
    s += `<circle cx="${tx}" cy="${Y1 - 104}" r="12" fill="${IG.b}"/>` + lune(tx, Y1 - 104, 12, 12, 150, 300, IG.l);
    // faint ruling lines for the scribe, inside the text area
    const T = RW.ILLUM.text;
    s += `<g stroke="${PAL.paper3}" stroke-width="1.4" opacity=".45">${[...Array(7)].map((_, i) => `<path d="M${T.x} ${T.y + 40 + i * 72}H${T.x + T.w}"/>`).join('')}</g>`;
    return s;
  };
  // Live: a hard-edged band of light slides across the gold, and a few points of gold twinkle
  RW.illuminatedLive = (t, o = {}) => {
    const PG = RW.ILLUM.page, IN = RW.ILLUM.initial, X0 = PG.x, Y0 = PG.y, X1 = PG.x + PG.w, Y1 = PG.y + PG.h;
    const fr = (ins, w) => `M${X0 + ins} ${Y0 + ins}H${X1 - ins}V${Y1 - ins}H${X0 + ins}Z M${X0 + ins + w} ${Y0 + ins + w}V${Y1 - ins - w}H${X1 - ins - w}V${Y0 + ins + w}Z`;
    const bx0 = X0 + 56, by0 = Y0 + 56, bx1 = X1 - 56, by1 = Y1 - 56;
    const meds = [[bx0, by0, 44], [bx1, by0, 44], [bx0, by1, 44], [bx1, by1, 44], [960, by0, 32], [960, by1, 32], [bx0, (by0 + by1) / 2, 32], [bx1, (by0 + by1) / 2, 32]];
    const ph = ((t * .16) % 1.4) - .2, sx = lerp(-400, 2300, ph), id = uid('rwbSh');
    let s = `<clipPath id="${id}"><path d="${fr(13, 18)} ${fr(84, 9)}" clip-rule="evenodd"/>${meds.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><path d="M${f1(sx - 60)} ${Y0}L${f1(sx + 10)} ${Y0}L${f1(sx - 230)} ${Y1}L${f1(sx - 300)} ${Y1}Z" fill="${PAL.milk}" opacity=".5"/><path d="M${f1(sx + 30)} ${Y0}L${f1(sx + 48)} ${Y0}L${f1(sx - 192)} ${Y1}L${f1(sx - 210)} ${Y1}Z" fill="${PAL.milk}" opacity=".45"/></g>`;
    meds.forEach(([x, y, r], i) => { const k = Math.max(0, Math.sin(t * 1.3 + i * 1.7)); if (k > .2) s += star4(x - r * .35, y - r * .5, 5 + 10 * k, PAL.milk, .9 * k); });
    [[IN.x + 30, IN.y + 24], [X0 + 400, Y0 + 22], [X1 - 520, Y1 - 22], [X0 + 22, Y0 + 520], [X1 - 22, Y0 + 300]].forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.1 + i * 2.3 + 1)); if (k > .3) s += star4(x, y, 4 + 8 * k, PAL.milk, .85 * k); });
    return s;
  };
  // optional: the verse set on the page in the manuscript hand (same layout as style 1; inks from the style-2 palette)
  RW.illuminatedText = (o = {}) => {
    const T = RW.ILLUM.text, text = smartQ(o.text || 'How much better is it to get wisdom than gold! and to get understanding rather to be chosen than silver!');
    const size = o.size || 64, lines = wrap(text, o.wrap || Math.floor(T.w / (size * .44))), lh = size * 1.3, p = o.p === undefined ? 1 : o.p;
    const total = text.split(' ').length; let wi = 0, s = '';
    const y0 = T.y + T.h / 2 - (lines.length - 1) * lh / 2 + size * .32;
    lines.forEach((ln, i) => {
      let l = `<text x="${T.x + T.w / 2}" y="${f1(y0 + i * lh)}" text-anchor="middle" font-family="IM Fell English" font-size="${size}">`;
      ln.split(' ').forEach((wd, j, ws) => { const vis = clamp((p * total - wi) * 1.5), lt = o.hl === undefined ? 1 : clamp((o.hl * total - wi) * 1.5); wi++; l += `<tspan fill="${lt > .5 ? PAL.ink : '#ab9070'}" opacity="${f2(vis)}">${esc(wd)}${j < ws.length - 1 ? ' ' : ''}</tspan>`; });
      s += l + `</text>`;
    });
    s += `<text x="${RW.ILLUM.ref[0]}" y="${RW.ILLUM.ref[1]}" text-anchor="middle" font-family="IM Fell English" font-style="italic" font-size="40" fill="${PAL.vermDk}" opacity="${f2(clamp(p * 2 - 1))}">${esc(o.ref || 'Proverbs 16:16')}</text>`;
    return s;
  };

  // ═════════════ plate registry: these versions are the ones drawn ═════════════
  if (RW.PLATES2) Object.assign(RW.PLATES2, { rw_sack: () => RW.sackMouth(), rw_jacob2: () => RW.jacobDouble(), rw_lydia: () => RW.lydia(), rw_illum: () => RW.illuminated(), rw_illumH: () => RW.illuminated({ initial: 'H' }) });
})();
