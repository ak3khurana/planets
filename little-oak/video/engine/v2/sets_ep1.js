// v2/sets_ep1.js: folk-modern art style (style 2): Episode 1 sets (oak, lab, library, shop) and the set pieces Episode 1 defines itself (pano, meadow, recap stage).
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
// Same signatures, plate boxes, plate scales and landmarks as engine/sets.js and ep001/shots_a.js (layout notes at each set).
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, pat = STYLE.pat, lune = STYLE.lune;
  const { rect, poly, fill, box, roof, windows, arch, tree, acorn, meander, sun, cloud, tuft, flower } = GEO;
  const HAZE = '#d3e6ea', DUSK = '#efd3a6', SHADE = '#3a2117', CREAM = '#fff6dc';
  const far = (c, k, h = HAZE) => mx(c, h, k);
  const P2 = (x, y) => f1(x) + ' ' + f1(y);
  const circ = (x, y, r, c, ex = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  // ellipse as path data (counter-clockwise on screen, like GEO's discs, so unions with nonzero fill never leave holes)
  const ellD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  const polyD = pts => 'M' + pts.map(p => P2(p[0], p[1])).join('L') + 'Z';
  // a wobbly ellipse (closed spline with a seeded radius wobble)
  function blob(x, y, rx, ry, seed, amp = .06, n = 20) { const r = GEO.R(seed), pts = []; for (let i = 0; i < n; i++) { const a = -i / n * Math.PI * 2, k = 1 + (r() - .5) * 2 * amp; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return spline(pts, true); }
  function clip(d, inner) { const id = uid('se1k'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; }
  // Catmull-Rom spline through points, as cubic path data (open, or closed with Z)
  function spline(pts, closed = false) {
    const n = pts.length; let d = `M${P2(pts[0][0], pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];
      d += `C${P2(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P2(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P2(p2[0], p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  // a band tapering to points at both ends along a polyline (bark flutes, twigs, roots)
  function ribbon(pts, w0, ends = .6) {
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const t = i / (n - 1), w = w0 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), ends) / 2;
      L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
    }
    return spline(L) + 'L' + spline(R.reverse()).slice(1) + 'Z';
  }
  // bevelled plane: a lit rim on the upper left, the base, a shade plane toward the lower right (three copies of one shape)
  function bevel(d, base, dx = 5, dy = 9, o = {}) {
    return fill(d, o.lit || lit(base, .16)) + clip(d, `<path d="${d}" transform="translate(${dx} ${dy})" fill="${base}"/>` + (o.shade === false ? '' : `<path d="${d}" transform="translate(${f1(dx * (o.k || 2.6))} ${f1(dy * (o.k || 2.6))})" fill="${o.shade || dk(base, .2)}"/>`));
  }
  // a recessed panel (light from the upper left: its top and left inner walls in shade, bottom and right walls lit)
  function panel(x, y, w, h, col, b = 8) {
    return fill(rect(x, y, w, h), dk(col, .1)) + fill(polyD([[x, y], [x + w, y], [x + w - b, y + b], [x + b, y + b]]), dk(col, .28)) + fill(polyD([[x, y], [x + b, y + b], [x + b, y + h - b], [x, y + h]]), dk(col, .2)) +
      fill(polyD([[x, y + h], [x + b, y + h - b], [x + w - b, y + h - b], [x + w, y + h]]), lit(col, .14)) + fill(polyD([[x + w, y], [x + w, y + h], [x + w - b, y + h - b], [x + w - b, y + b]]), lit(col, .06));
  }
  // sky: a flat-stop gradient plus faint horizontal gouache washes
  function skyRect(id, x, y, w, h, stops, seed, n = 10) {
    let s = `<linearGradient id="${id}" x1="0" y1="${y}" x2="0" y2="${y + h}" gradientUnits="userSpaceOnUse">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    const r = GEO.R(seed);
    for (let i = 0; i < n; i++) { const yy = y + 40 + i * (h * .62 / n) + r() * 30; s += `<rect x="${x}" y="${f1(yy)}" width="${w}" height="${f1(24 + r() * 34)}" fill="${i % 2 ? '#ffffff' : '#a9c0bc'}" opacity="${f2(.04 + r() * .05)}"/>`; }
    return s;
  }
  // folk oak leaf as a polygon (lobed, angular), split along the midrib
  const LEAF_R = [[0, -40], [6, -38], [9, -33], [7, -28], [13, -30], [17, -25], [13, -19], [19, -19], [22, -13], [17, -8], [22, -6], [22, 1], [15, 3], [19, 8], [15, 14], [8, 12], [8, 18], [4, 22], [0, 24]];
  const LEAF_L = LEAF_R.map(([x, y]) => [-x, y]);
  const LEAF_ALL = LEAF_R.concat(LEAF_L.slice(1, -1).reverse());
  function xf(pts, x, y, s, rot) { const a = rot * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); return pts.map(([px, py]) => [x + (px * c - py * sn) * s, y + (px * sn + py * c) * s]); }
  function leaf2(x, y, s, rot, col, o = {}) {
    const R = xf(LEAF_R, x, y, s, rot), L = xf(LEAF_L, x, y, s, rot), st = xf([[0, 22], [0, 38]], x, y, s, rot);
    // the half that faces the light (left after rotation) is the lit one
    const leftIsL = xf([[-10, 0]], x, y, s, rot)[0][0] < x;
    const cl = o.lit || lit(col, .1), cs = o.shade || dk(col, .2);
    return fill(polyD(L), leftIsL ? cl : cs) + fill(polyD(R), leftIsL ? cs : cl) + `<path d="M${P2(st[0][0], st[0][1])}L${P2(st[1][0], st[1][1])}" stroke="${o.stalk || dk(col, .42)}" stroke-width="${f1(Math.max(1.4, 2.6 * s))}" stroke-linecap="round"/>`;
  }
  // acorn hanging from (x,y) on a short stalk
  const hangAcorn = (x, y, s, len, o = {}) => `<path d="M${f1(x)} ${f1(y)}Q${f1(x + 4)} ${f1(y + len * .5)} ${f1(x + (o.dx || 0))} ${f1(y + len)}" stroke="${o.stalk || PAL.woodDk}" stroke-width="${f1(Math.max(1.4, 9 * s))}" fill="none" stroke-linecap="round"/>` + acorn(x + (o.dx || 0), y + len + 60 * s, s, { col: o.col || PAL.ochre, cap: o.cap || PAL.woodDk });
  // folk sign board (as on the square): wood frame, cream board, plum lettering, ochre rules
  function signBoard(x, y, w, h, text, o = {}) {
    const bg = o.bg || PAL.milk, ink = o.ink || PAL.plumDk, size = fitSize(text, w - 40, o.size || h * .5, 'Fraunces', 800, 1.5);
    let g = fill(rect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12), o.frame || PAL.woodDk);
    g += fill(rect(x - w / 2, y - h / 2, w, h), bg) + fill(rect(x - w / 2, y + h / 2 - h * .26, w, h * .26), dk(bg, .06));
    g += fill(rect(x - w / 2 + 6, y - h / 2 + 6, w - 12, 2.5), o.trim || PAL.ochre) + fill(rect(x - w / 2 + 6, y + h / 2 - 8.5, w - 12, 2.5), o.trim || PAL.ochre);
    g += `<text x="${f1(x)}" y="${f1(y + size * .35)}" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="${f1(size)}" letter-spacing="1.5" fill="${ink}">${esc(text)}</text>`;
    return g;
  }
  // a folk mushroom: coral cap split lit/shade, cream dots, cream stem
  function mushroom(x, y, s, col = PAL.coral) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    g += fill('M-8 0V-24H8V0Z', PAL.paper) + fill('M1 0V-24H8V0Z', PAL.paper3);
    g += fill('M-30 -20Q0 -62 30 -20Z', col) + fill('M2 -41Q20 -38 30 -20H2Z', dk(col, .16)) + fill('M-30 -20H30V-16H-30Z', dk(col, .3));
    g += circ(-12, -32, 4, PAL.milk) + circ(8, -36, 3, PAL.milk) + circ(17, -26, 2.6, PAL.milk, 'opacity=".8"') + circ(-2, -46, 2.4, PAL.milk);
    return g + `</g>`;
  }
  const stemFlower = (x, y, h, r, col, o = {}) => `<path d="M${f1(x)} ${f1(y)}V${f1(y - h)}" stroke="${o.stem || PAL.mossDk}" stroke-width="${f1(Math.max(2, r * .38))}"/>` + flower(x, y - h - r * .3, r, col, { center: o.center || PAL.ochreDk });

  // ═════════════ THE OLD OAK ═════════════
  // The hero tree, drawn in its own frame: origin at the foot of the trunk, y up is negative. oak_tree draws it at
  // translate(960 900) (scale 1, as style 1's oakTrunk/oakCanopy), the panorama at (4700,1000) x1.55, the meadow
  // small on its hill. Landmarks (oak_tree world = local + (960,900)): knothole centre (1030,570), opening ~60x76,
  // lip 76x94 (the shots' glow ellipses sit on it); the trunk's left edge x ~725 at y 760 (Grandpa's touch); the
  // perch branch top line (1160,600)->(1600,548) (Sammy at 1520,556); the root bench x 712..1090, y 806..894;
  // the crown's scalloped fringe hangs to y ~80 at the centre and ~y 140 at the frame sides, under it lanterns.
  const OAKCOL = {
    // tiers bottom (nearest, in shade) to top (in the light)
    day: { tiers: [mx(PAL.sage, PAL.moss, .62), mx(PAL.sage, PAL.moss, .28), mx(PAL.sage, PAL.sageLit, .3), mx(PAL.sageLit, PAL.ochreLit, .12)], under: dk(PAL.mossDk, .38), bark: mx(PAL.wood, PAL.bark, .5), dapple: PAL.honeyLit, leaf: PAL.moss, litTint: '#fff1c8', acorn: PAL.ochre, cap: PAL.woodDk },
    eve: { tiers: [mx(PAL.moss, PAL.woodDk, .32), mx(PAL.sageDk, PAL.ochreDk, .34), mx(PAL.sage, PAL.ochre, .36), mx(PAL.sageLit, PAL.ochreLit, .5)], under: dk(PAL.mossDk, .5), bark: mx(mx(PAL.wood, PAL.bark, .5), PAL.coralDk, .16), dapple: PAL.ochreLit, leaf: mx(PAL.moss, PAL.ochreDk, .3), litTint: '#ffd9a2', acorn: PAL.ochre, cap: PAL.woodDk },
  };
  // the crown's tiers, bottom to top: [centre x, fringe y at the centre, droop at the ends, half width, scallop r, top y]
  const TIERS = [[0, -822, 120, 1460, 112, -1150], [-30, -1042, 92, 1210, 104, -1350], [20, -1252, 70, 960, 98, -1560], [-10, -1452, 50, 680, 92, -1760]];
  function tierGeom(T, seed) {
    const [cx, fy, droop, hw, rr, top] = T, r = GEO.R(seed);
    const yb = u => fy + droop * u * u;
    const fr = [], n = Math.max(4, Math.round(2 * hw / (rr * 1.3)));
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, R0 = rr * (.86 + r() * .28) * (1 - Math.abs(u) * .16); fr.push([cx + u * hw + (r() - .5) * rr * .25, yb(u) - R0 + (r() - .5) * rr * .2, R0]); }
    const bot = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; bot.push([cx + u * hw * .97, yb(u) - rr * .9]); }
    const h = (yb(0) - rr) - top;
    const dome = [[cx + hw * .97, yb(1) - rr * .9], [cx + hw * .9, yb(1) - rr - h * .42], [cx + hw * .6, top + h * .13], [cx, top], [cx - hw * .6, top + h * .13], [cx - hw * .9, yb(-1) - rr - h * .42], [cx - hw * .97, yb(-1) - rr * .9]];
    let d = 'M' + bot.map(p => P2(p[0], p[1])).join('L') + 'L' + spline(dome).slice(1) + 'Z';
    // bumps along the top (the crown's silhouette where no tier covers it)
    const yc = yb(0) - rr * .9, ry = yc - top;
    for (let k = 0; k <= 9; k++) { const a = Math.PI * (1.08 + k / 9 * .84); d += ellD(cx + Math.cos(a) * hw * .9, yc + Math.sin(a) * ry * .94, rr * 1.18, rr * 1.18); }
    fr.forEach(([x, y, R0]) => d += ellD(x, y, R0, R0));
    return { d, fr, cx, fy, droop, hw, rr, top, yb };
  }
  function crown(C, o = {}) {
    let s = '', soFar = '';
    TIERS.forEach((T, ti) => {
      const g = tierGeom(T, 31 + ti * 17), col = C.tiers[ti], r = GEO.R(71 + ti * 13);
      const { d, fr, cx, hw, top, yb } = g;
      // the shadow this tier casts onto the tiers below it
      if (soFar) s += clip(soFar, `<path d="${d}" transform="translate(16 30)" fill="${SHADE}" opacity=".26"/>`);
      // the tier, with a darker crescent along the underside of every scallop (the shape, and over it the same shape
      // raised a little in the tier colour)
      s += fill(d, dk(col, .17)) + clip(d, `<path d="${d}" transform="translate(-3 -${f1(g.rr * .2)})" fill="${col}"/>`);
      if (!o.simple) {
        // leaf print, tone on tone: little oak leaves in staggered rows, like a printed cloth (light leaves, a few darker)
        let ld = '', ld2 = '', row = 0;
        for (let yy = top + 34; yy < yb(1) + 10; yy += 78, row++) for (let xx = cx - hw - 40 + (row % 2) * 50; xx < cx + hw + 40; xx += 100) {
          const pd = polyD(xf(LEAF_ALL, xx + (r() - .5) * 16, yy + (r() - .5) * 12, 1.0 + r() * .25, (row % 2 ? 26 : -26) + (r() - .5) * 18));
          if (r() < .22) ld2 += pd; else ld += pd;
        }
        s += clip(d, `<path d="${ld}" fill="${lit(col, .2)}" opacity=".42"/><path d="${ld2}" fill="${dk(col, .14)}" opacity=".5"/>`);
      }
      // warm light on the upper left, shade on the lower right: one pair of planes for the whole crown, so the
      // edges line up from tier to tier
      s += clip(d, fill(polyD([[-2200, -2200], [-120, -2200], [-1060, -560], [-2200, -560]]), C.litTint, 'opacity=".18"') +
        fill(polyD([[520, -2200], [2200, -2200], [2200, -560], [1120, -560]]), SHADE, 'opacity=".12"'));
      if (!o.simple) {
        // sun flecks in the lit part
        let fd = '';
        for (let i = 0; i < hw / 26; i++) { const x = cx - hw * (.15 + r() * .85), y = top + (yb(0) - top) * (.15 + r() * .8); fd += ellD(x, y, 3 + r() * 4, 2.4 + r() * 3); }
        s += clip(d, `<path d="${fd}" fill="${C.dapple}" opacity=".62"/>`);
        // hanging leaves and acorn clusters along the fringe (fewer on the upper tiers, where the title sits)
        fr.forEach(([x, y, R0], i) => {
          const bx = x, by = y + R0 * .9;
          if (ti === 0) {
            if (i % 3 === 0) s += leaf2(bx + (r() - .5) * 20, by + 26, 1.3 + r() * .3, 180 + (i % 4 ? 28 : -28) + (r() - .5) * 16, C.leaf);
            if (i % 3 === 1) s += hangAcorn(bx - 14, by - 6, .36, 22, { dx: -6, col: C.acorn, cap: C.cap }) + hangAcorn(bx + 10, by - 4, .32, 34, { dx: 8, col: C.acorn, cap: C.cap });
          } else if (i % (ti === 1 ? 4 : 3) === 2) s += hangAcorn(bx, by - 6, .3, 18, { col: C.acorn, cap: C.cap }) + leaf2(bx + 24, by + 10, 1.0, 200, C.leaf);
        });
      } else {
        fr.forEach(([x, y, R0], i) => { if (i % 3 === 1) s += circ(x, y + R0 * .9 + 14, 10, C.acorn); });
      }
      soFar += d;
    });
    return s;
  }
  // trunk half widths (left, right) at height u above the ground: root flare at the foot, a gentle waist, the flare into the limbs
  const TLw = u => 232 + 70 * Math.exp(-u / 42) + 236 * Math.pow(Math.max(0, (u - 560) / 440), 2);
  const TRw = u => TLw(u) + 8 + 6 * Math.exp(-u / 42);
  const KNOT = { x: 70, y: -330 };
  function oakHero(o = {}) {
    const C = o.C || OAKCOL.day, T0 = C.bark, r = GEO.R(o.seed || 7);
    let back = '', trunk = '', top = '';
    // ── the deep shade under the crown (seen between the scallops and behind the limbs)
    { const g0 = tierGeom(TIERS[0], 31); back += fill(g0.fr.slice(2, -2).map(([x, y, R0]) => ellD(x, y - R0 * .3, R0 * 1.02, R0)).join(''), C.under); }
    // ── contact shadow on the ground
    back += `<ellipse cx="0" cy="6" rx="720" ry="74" fill="url(#stShadow)"/>`;
    // ── back roots (behind the trunk)
    const rootL1 = 'M-232 -130C-300 -76 -420 -30 -650 8C-500 16 -360 18 -240 14Z', rootR1 = 'M238 -140C312 -80 430 -32 660 6C512 16 372 18 252 14Z';
    back += bevel(rootL1, dk(T0, .06), 4, 9) + bevel(rootR1, dk(T0, .1), 4, 9);
    // ── the trunk, flaring at the top into two great limbs
    const us = [0, 6, 14, 24, 36, 50, 70, 95, 130, 180, 250, 330, 420, 500, 560, 620, 680, 740, 800, 860, 920, 980, 1000];
    const pts = us.map(u => [-TLw(u), -u]).concat([[-330, -1036], [-160, -900], [-44, -846], [10, -830], [70, -846], [190, -900], [362, -1036]], us.slice().reverse().map(u => [TRw(u), -u]));
    const tD = spline(pts) + 'Z';
    trunk += fill(tD, T0);
    if (!o.simple) {
      // bark: long flutes (a dark groove with a light ridge beside it) that part around the knothole like grain round a knot
      const KRX = 74 + 4 * 15 + 12, KRY = 92 + 4 * 17 + 12;
      let gd = '', rd = '';
      const NF = 15;
      for (let i = 0; i < NF; i++) {
        const u0 = .05 + .9 * (i + .5) / NF + (r() - .5) * .03, wob = r() * 6, wd = 7 + r() * 6;
        const y0 = -14 - r() * 40, y1 = (Math.abs(u0 - .5) < .2 ? -740 : -960) + r() * 40;
        const fp = [];
        for (let y = y0; y >= y1; y -= 22) {
          const u = -y; let x = lerp(-TLw(u), TRw(u), u0) + Math.sin(y * .011 + wob) * 7;
          const dy = (y - KNOT.y) / KRY;
          if (Math.abs(dy) < 1) { const half = KRX * Math.sqrt(1 - dy * dy); if (Math.abs(x - KNOT.x) < half) x = KNOT.x + Math.sign(x - KNOT.x || 1) * half; }
          fp.push([x, y]);
        }
        if (fp.length < 3) continue;
        gd += ribbon(fp, wd);
        rd += ribbon(fp.map(([x, y]) => [x - wd * 1.3, y]), wd * .55);
      }
      trunk += `<path d="${rd}" fill="${lit(T0, .16)}" opacity=".7"/><path d="${gd}" fill="${dk(T0, .32)}" opacity=".78"/>`;
      // a few bark scars: short lens shapes
      for (let i = 0; i < 9; i++) { const u = 120 + r() * 520, uu = .1 + r() * .8, x = lerp(-TLw(u), TRw(u), uu), y = -u; if (Math.hypot((x - KNOT.x) / 150, (y - KNOT.y) / 175) < 1.1) continue; trunk += fill(`M${P2(x, y - 26)}Q${P2(x + 7, y)} ${P2(x, y + 26)}Q${P2(x - 7, y)} ${P2(x, y - 26)}Z`, dk(T0, .24), 'opacity=".7"'); }
    } else trunk += pat(tD, 'stripes', 'd', .12);
    // ── the knothole (the Ring Window): growth rings round it as flat bands, a rounded lip, the dark opening
    const { x: kx, y: ky } = KNOT;
    if (!o.simple) for (let i = 4; i >= 1; i--) trunk += fill(ellD(kx + i * 2, ky + i * 3, 76 + i * 15, 94 + i * 17), i % 2 ? lit(T0, .1) : dk(T0, .07));
    trunk += fill(ellD(kx, ky, 77, 95), lit(T0, .26)) + lune(kx, ky, 77, 95, 300, 132, dk(T0, .22));
    const hole = ellD(kx + 2, ky + 3, 61, 77);
    trunk += fill(hole, dk(T0, .46)) + clip(hole, fill(ellD(kx - 6, ky - 7, 58, 74), '#24150e'));
    // ── planar light: a lit plane down the left of the trunk, a shade plane down the right, the crown's shadow over the top
    trunk += clip(tD, fill(polyD([[-700, 40], [-152, 40], [-170, -300], [-198, -600], [-300, -760], [-460, -900], [-700, -1100]]), C.litTint, 'opacity=".14"') +
      fill(polyD([[118, 40], [132, -300], [160, -600], [240, -740], [380, -880], [560, -1060], [900, -1060], [900, 40]]), SHADE, 'opacity=".3"') +
      `<path d="${(() => { let d = 'M-900 -1100H900V-720H-900Z'; for (let x = -840; x <= 840; x += 92) d += ellD(x, -716 - (x * 7919 % 13), 56, 46); return d; })()}" fill="${SHADE}" opacity=".24"/>`);
    // ── front roots and the root bench
    const rootL2 = 'M-206 -64C-262 -26 -334 4 -440 32C-334 38 -240 32 -168 22Z', rootR2 = 'M204 -58C262 -22 344 6 456 28C344 34 252 30 172 20Z';
    top += bevel(rootL2, T0, 4, 8) + bevel(rootR2, dk(T0, .08), 4, 8);
    const bench = 'M-262 -40C-162 -92 40 -98 128 -70C140 -58 140 -44 132 -32C40 -50 -150 -42 -250 -6C-268 -14 -270 -28 -262 -40Z';
    top += bevel(bench, mx(T0, PAL.woodLit, .22), 3, 9) + `<path d="M-240 -40C-140 -82 40 -88 120 -64" stroke="${lit(mx(T0, PAL.woodLit, .22), .24)}" stroke-width="3" fill="none" opacity=".7"/>`;
    // moss on the roots
    if (!o.simple) [[-520, 4, .8], [-300, -4, .7], [380, -2, .75], [560, 6, .7]].forEach(([x, y, k], i) => top += tuft(x, y, k, { col: mx(PAL.moss, C.tiers[1], .4), seed: 40 + i, n: 4 }));
    // ── the perch branch (Sammy's), with a sprig of leaves and acorns at its tip
    const brD = spline([[186, -298], [300, -311], [420, -325], [540, -340], [652, -355]]) + 'L' + spline([[652, -333], [540, -318], [420, -300], [300, -280], [186, -246]]).slice(1) + 'Z';
    back += bevel(brD, T0, 2, 7) + clip(brD, fill('M150 -300H700V-200H150Z', SHADE, 'opacity=".18"'));
    if (!o.simple) {
      top += `<path d="${ribbon([[600, -350], [628, -378], [664, -404]], 9)}${ribbon([[630, -346], [668, -356], [704, -372]], 8)}" fill="${dk(T0, .1)}"/>`;
      top += leaf2(664, -428, 1.15, 24, C.leaf) + leaf2(712, -380, 1.0, 74, C.leaf) + leaf2(628, -396, .9, -34, mx(C.leaf, C.tiers[2], .4)) + leaf2(690, -336, .85, 128, C.leaf);
      top += hangAcorn(452, -314, .28, 16, { dx: -5, col: C.acorn, cap: C.cap }) + hangAcorn(472, -316, .25, 26, { dx: 6, col: C.acorn, cap: C.cap });
      top += fill(`M${P2(330, -306)}Q${P2(344, -298)} ${P2(330, -288)}Q${P2(318, -298)} ${P2(330, -306)}Z`, dk(T0, .3));
    }
    // ── limbs reaching out under the fringe on both sides (the lanterns hang from them)
    top += bevel(ribbon([[-300, -760], [-560, -800], [-820, -790], [-1060, -760]], 46, .35), dk(T0, .12), 2, 6) + bevel(ribbon([[320, -770], [600, -808], [880, -800], [1120, -770]], 44, .35), dk(T0, .2), 2, 6);
    let s = back + trunk + top + crown(C, o);
    return o.nofilter ? s : STYLE.paint(s, 'paint');
  }

  // far hill-town house (like the square's back plate, smaller and simpler); F fades a colour into the haze
  function hillHouse(kind, x, y, s, F, r, litShare = .3) {
    const walls = [PAL.paper2, PAL.ochreLit, PAL.coralLit, PAL.tealLit, PAL.sageLit, PAL.roseLit, PAL.greyL];
    const roofs = [PAL.coral, PAL.teal, PAL.slate, PAL.ochre, PAL.coralDk, PAL.sageDk, PAL.slateLit];
    const pick = a => a[Math.floor(r() * a.length)];
    const wall = F(pick(walls)), rc = F(pick(roofs)), win = F(PAL.slateDk), winLit = F(PAL.honeyLit);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    const side = 16 + r() * 10;
    if (kind === 0) { const w = 60 + r() * 26, h = 50 + r() * 26; g += box(-w / 2, 0, w, h, { col: wall, side, pat: 'hstripes', patOp: .12 }) + roof('gable', -w / 2, -h, w, 34 + r() * 18, { col: rc, patOp: .14, depth: side, rise: side * .45 }) + windows(-w / 2 + 9, -h + 12, 2, 1, 12, 16, w - 42, 0, { col: win, lit: litShare, litCol: winLit, seed: r() * 99 }); }
    else if (kind === 1) { const w = 30 + r() * 10, h = 90 + r() * 60; g += box(-w / 2, 0, w, h, { col: wall, side: side * .6, pat: 'stripes', patOp: .12 }) + roof(r() < .6 ? 'cone' : 'onion', -w / 2, -h, w, 44 + r() * 26, { col: rc, over: 5, ribs: 3, finial: r() < .5 ? 'spire' : 'ball', fs: .7 }) + windows(-6, -h + 14, 1, 3, 12, 14, 0, 14, { col: win, kind: 'arch', lit: litShare, litCol: winLit, seed: r() * 99 }); }
    else if (kind === 2) { const w = 74 + r() * 30, h = 38 + r() * 18; g += box(-w / 2, 0, w, h, { col: wall, side, pat: 'dots', patOp: .12 }) + roof('dome', -w * .36, -h, w * .72, 30 + r() * 14, { col: rc, over: 0, ribs: 5, finial: 'ball', fs: .6 }) + windows(-w / 2 + 8, -h + 10, 4, 1, 10, 18, (w - 56) / 3, 0, { col: win, kind: 'arch', lit: litShare, litCol: winLit, seed: r() * 99 }); }
    else { const w = 96 + r() * 34, h = 40 + r() * 14; g += box(-w / 2, 0, w, h, { col: wall, side, pat: 'brick', patOp: .12 }) + roof('slope', -w / 2, -h, w, 24 + r() * 10, { col: rc, over: 6 }) + windows(-w / 2 + 10, -h + 12, 4, 1, 11, 14, (w - 64) / 3, 0, { col: win, lit: litShare, litCol: winLit, seed: r() * 99 }); }
    return g + `</g>`;
  }
  function hillRow(x0, x1, y, s, F, seed, litShare) {
    const r = GEO.R(seed); let g = '', x = x0;
    while (x < x1) {
      const kind = Math.floor(r() * 4), w = (kind === 3 ? 120 : kind === 1 ? 46 : 84) * s;
      if (r() < .18) g += tree(x, y + 2, s * .8, { kind: r() < .5 ? 'lolly' : 'pair', col: F(r() < .5 ? PAL.sageDk : PAL.slateLit), trunk: F(PAL.barkDk), seed: seed + x });
      else g += hillHouse(kind, x, y + r() * 5 * s, s * (.85 + r() * .3), F, r, litShare);
      x += w * (.72 + r() * .4);
    }
    return g;
  }

  // ═════════════ SET: OLD OAK ROOTS ═════════════
  // Plates on BOX_OAK {x:-600,y:-400,w:3200,h:1700}: oak_back (parallax .4, k 1.0) and oak_tree (parallax 1, k 1.45),
  // each with an `evening` variant. The back plate is seen over x ~0..1940; its horizon band (y 640..860) shows
  // between the crown and the meadow. oak_tree: the meadow from y ~870 (characters stand at y 925..940, Grandpa x
  // 560-600, the kids x 1110..1430) on a clearing of warm earth; everything above the meadow is the tree.
  SETS.oakBack = (o = {}) => {
    const ev = o.evening ? 1 : 0, H = ev ? DUSK : HAZE, F = k => c => mx(c, H, k);
    let sky = skyRect('se1SkyOak' + ev, -600, -400, 3200, 1700, ev ? [[0, '#d4ad9c'], [.3, '#e6bd98'], [.56, '#f2cf9c'], [.66, '#f6d9a8'], [1, '#f2d6aa']] : [[0, '#98c8df'], [.3, '#b9dcea'], [.55, '#e1ecdf'], [.66, '#f2e8cb'], [1, '#f1e0bb']], 41 + ev, 9);
    if (ev) sky += `<circle cx="1640" cy="560" r="420" fill="url(#stGlow)" opacity=".7"/>` + sun(1640, 560, 74, { col: '#f6d48c' });
    else sky += sun(250, 250, 46);
    const cc = ev ? { col: '#f9e4c4', shade: '#ecc196' } : {};
    sky += cloud(1480, 170, .9, cc) + cloud(520, 92, .7, cc) + cloud(2050, 260, 1.0, cc) + cloud(-260, 310, .8, cc);
    let land = '';
    // far ridge: the town of Little Oak on the left, patchwork fields on the right, all lost in haze
    const ridge = 'M-600 700C-200 640 200 652 600 662C1000 672 1300 632 1700 626C2100 620 2400 650 2600 660V1300H-600Z';
    land += fill(ridge, mx(PAL.sage, H, .6)) + pat(ridge, 'dots', 'd', .05);
    land += hillRow(-40, 640, 664, .4, F(.55), 13, ev ? .7 : .25);
    const fields = [[1180, 658, 1500, 636, 1530, 690, 1170, 712, PAL.ochreLit, 'hstripes'], [1500, 636, 1860, 628, 1900, 684, 1530, 690, PAL.sageLit, 'seeds'], [1860, 628, 2300, 640, 2320, 700, 1900, 684, PAL.sage, 'stripes'], [1170, 712, 1530, 690, 1560, 760, 1150, 770, PAL.sage, 'dots'], [1530, 690, 1900, 684, 1940, 752, 1560, 760, PAL.ochreLit, 'stripes']];
    fields.forEach(([a, b, c, d2, e, f, g, h, col, pk]) => { const fd = polyD([[a, b], [c, d2], [e, f], [g, h]]); land += fill(fd, mx(col, H, .5)) + pat(fd, pk, 'd', .07); });
    land += `<path d="M1180 658L1500 636L1860 628L2300 640M1170 712L1530 690L1900 684M1530 690L1500 636M1900 684L1860 628" stroke="${mx(PAL.sageDk, H, .45)}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const rr = GEO.R(19);
    for (let i = 0; i < 9; i++) { const x = 760 + i * 140 + rr() * 60; land += tree(x, 664 + rr() * 6 - (x > 1100 ? 20 : 0), .3 + rr() * .1, { kind: rr() < .5 ? 'lolly' : 'pair', col: mx(rr() < .5 ? PAL.slateLit : PAL.sageDk, H, .55), trunk: mx(PAL.barkDk, H, .55), seed: i + 5 }); }
    // the middle meadow with a few lollipop trees
    const mid = 'M-600 764C0 734 500 744 960 750C1400 754 2000 730 2600 752V1300H-600Z';
    land += fill(mid, mx('#8fb465', H, .3)) + pat(mid, 'seeds', 'd', .06);
    [[60, 756, .8, 'cluster', PAL.sageDk], [250, 748, .66, 'lolly', PAL.slateLit], [1640, 746, .74, 'pair', PAL.sageDk], [1820, 752, .9, 'cluster', PAL.slateLit], [1990, 748, .62, 'lolly', PAL.sageDk]].forEach(([x, y, k, kind, c], i) => land += tree(x, y, k, { kind, col: mx(c, H, .3), trunk: mx(PAL.barkDk, H, .3), seed: i + 21 }));
    // the near meadow (mostly under the oak plate's ground)
    const near = 'M-600 824C0 804 600 816 960 820C1400 816 2000 804 2600 822V1300H-600Z';
    land += fill(near, mx('#9abd6c', H, .14)) + pat(near, 'seeds', 'd', .07);
    return STYLE.paint(sky + land, 'paint');
  };
  SETS.oakTree = (o = {}) => {
    const ev = o.evening ? 1 : 0, C = ev ? OAKCOL.eve : OAKCOL.day;
    // the meadow and the clearing of warm earth under the oak
    const g0 = ev ? mx('#8fb465', PAL.ochre, .3) : '#8fb465';
    const topD = 'M-600 1300V880C0 862 800 872 960 880C1300 872 2000 862 2600 880V1300Z';
    let gr = fill(topD, g0) + pat(topD, 'seeds', 'd', .08) + clip(topD, fill(rect(-600, 850, 3200, 40), dk(g0, .08)));
    const cl = ev ? mx(PAL.paper3, PAL.ochre, .38) : mx(PAL.paper3, PAL.ochreLit, .22);
    // the clearing: a soft-edged patch of trodden earth, a few pebbles at its rim
    gr += fill(blob(1010, 990, 520, 80, 3, .05), mx(cl, g0, .55)) + fill(blob(1000, 996, 430, 64, 4, .06), mx(cl, g0, .22)) + fill(blob(980, 1000, 270, 40, 5, .08), cl);
    const rp = GEO.R(5);
    [[260, 1000], [330, 1046], [1690, 990], [1780, 1030], [1860, 1006], [520, 1070], [1500, 1078]].forEach(([x, y]) => { const a2 = 8 + rp() * 6, b2 = 5 + rp() * 2.5; gr += fill(ellD(x, y, a2, b2), mx(PAL.greyL, cl, .3)) + lune(x, y, a2, b2, 330, 150, mx(PAL.grey, cl, .3)); });
    const nb = 'M-600 1300V1150C200 1130 800 1140 1200 1136C1700 1132 2200 1144 2600 1140V1300Z';
    gr += fill(nb, dk(g0, .08)) + pat(nb, 'seeds', 'd', .1);
    let s = gr + `<g transform="translate(960 900)">${oakHero({ C, nofilter: true })}</g>`;
    // the meadow's front: tufts, folk flowers, mushrooms by the roots
    let fr = '';
    const tc = ev ? [mx(PAL.moss, PAL.ochreDk, .3), mx(PAL.sage, PAL.ochre, .35), PAL.sageDk] : [PAL.moss, mx(PAL.sage, PAL.ochre, .25), PAL.sageDk];
    [[-480, 906], [-300, 960], [-140, 920], [60, 1010], [200, 940], [330, 1060], [1700, 1050], [1840, 950], [1990, 1010], [2150, 930], [2300, 990], [2460, 920], [460, 1110], [1460, 1120], [880, 1130]].forEach(([x, y], i) => fr += tuft(x, y, 1.2 + (i % 3) * .15, { col: tc[i % 3], seed: i + 3, n: 5 + (i % 3) }));
    [[220, 930, PAL.milk], [380, 980, PAL.ochreLit], [1560, 950, PAL.coralLit], [1720, 1000, PAL.tealLit], [640, 1010, PAL.milk], [2060, 960, PAL.plumLit], [-60, 990, PAL.ochreLit]].forEach(([x, y, c]) => fr += stemFlower(x, y, 30, 8, c));
    fr += mushroom(1420, 900, 1, ev ? PAL.coralDk : PAL.coral) + mushroom(1458, 906, .62, ev ? PAL.coralDk : PAL.coral) + mushroom(390, 904, .7, PAL.ochre);
    // one surface filter for the whole plate (a filter pass costs time in proportion to its area)
    return STYLE.paint(s + fr, 'paint');
  };
  // hanging lanterns (they sway), slanting light shafts and drifting motes (live)
  function lantern(t, x, y, i, ev) {
    const sw = Math.sin(t * 1.2 + i) * 4, len = y + 80;
    let g = `<g transform="translate(${x} -80) rotate(${f2(sw)})"><path d="M0 0V${f1(len - 34)}" stroke="${PAL.inkSoft}" stroke-width="2.6"/><g transform="translate(0 ${f1(len)})">`;
    g += `<circle r="66" fill="url(#stGlow)" opacity="${ev ? .95 : .55}"/>`;
    g += `<path d="M-24 -17L0 -36V-17Z" fill="${PAL.slateLit}"/><path d="M0 -17V-36L24 -17Z" fill="${PAL.slateDk}"/>` + circ(0, -38, 4.5, PAL.ochre);
    g += `<path d="M-15 -17H15L13 14H-13Z" fill="${PAL.honeyLit}"/><path d="M4 -17H15L13 14H4Z" fill="${PAL.honey}"/>`;
    g += `<path d="M-1 9C-7 3 -4 -3 -1 -9C2 -3 4 3 -1 9Z" fill="${PAL.coral}"/><path d="M-6 -17V14M4 -17V14" stroke="${PAL.ochreDk}" stroke-width="2.4"/>`;
    g += `<path d="M-18 14H18L12 22H-12Z" fill="${PAL.woodDk}"/>`;
    return g + `</g></g>`;
  }
  SETS.oakLive = (t, o = {}) => {
    let s = '';
    if (o.rays) {
      const rc = o.evening ? '#ffd9a2' : '#fff3cf';
      for (let i = 0; i < 5; i++) { const x = 500 + i * 230 + Math.sin(t * .3 + i) * 20; s += `<path d="M${f1(x)} -100L${f1(x + 120)} -100L${f1(x + 420)} 1100L${f1(x + 160)} 1100Z" fill="${rc}" opacity="${f2((.08 + .05 * Math.sin(t * .7 + i * 1.7)) * o.rays)}"/>`; }
      for (let i = 0; i < 9; i++) { const ph = (t * .04 + hash(i * 3.7)) % 1, x = 560 + hash(i) * 1000 + ph * 260 + Math.sin(t * .6 + i) * 24, y = lerp(120, 900, ph); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.2 + hash(i * 5) * 1.8)}" fill="${o.evening ? '#ffe7b8' : '#fff8e0'}" opacity="${f2(o.rays * .7 * Math.sin(ph * Math.PI))}"/>`; }
    }
    [[560, 150], [1360, 136], [1780, 172]].forEach(([x, y], i) => s += lantern(t, x, y, i, o.evening));
    return s;
  };

  // ═════════════ SET: SEED LAB (in the oak's roots) ═════════════
  // BOX_IN {x:-400,y:-300,w:2800,h:1700}; lab_back parallax .85 (k 1.35), lab_bench parallax 1 (k 1.35).
  // Landmarks: the bench top y 760 (its front face 772..800, body 800..1100 between x 200 and 1720; Sammy, the bell and
  // the mud tray stand on it), the kids stand behind it at y ~800, Grandpa in front at (20,1090); the chalkboard
  // (live) covers x 1200..1800, y 190..570; the round window centre (560,210) r 110; shelves x 140..560 at y 470/640.
  function jar(x, y, h, col, o = {}) {
    const w = o.w || 44, x0 = x - w / 2;
    const body = `M${P2(x0, y)}V${f1(y - h + 8)}Q${P2(x0, y - h)} ${P2(x0 + 8, y - h)}H${f1(x0 + w - 8)}Q${P2(x0 + w, y - h)} ${P2(x0 + w, y - h + 8)}V${f1(y)}Z`;
    let g = fill(body, mx(PAL.milk, PAL.sky, .4));
    const ch = h * (o.fill || .62), cD = rect(x0 + 3, y - ch, w - 6, ch - 2);
    g += fill(cD, col) + fill(rect(x0 + w * .62, y - ch, w * .38 - 3, ch - 2), dk(col, .16)) + pat(cD, 'seeds', 'l', .4);
    g += fill(rect(x0 + w * .64, y - h + 4, w * .36, h - 4), SHADE, 'opacity=".07"') + fill(rect(x0 + 5, y - h + 8, 4, h - 14), PAL.milk, 'opacity=".75"');
    const lid = o.lid || PAL.coral;
    g += fill(rect(x0 - 3, y - h - 10, w + 6, 12), lid) + fill(rect(x + 2, y - h - 10, w / 2 + 1, 12), dk(lid, .16));
    if (o.label !== false) g += fill(rect(x - 15, y - h * .55, 30, 15), PAL.paper) + `<path d="M${f1(x - 10)} ${f1(y - h * .55 + 5)}h20M${f1(x - 10)} ${f1(y - h * .55 + 10)}h13" stroke="${PAL.inkSoft}" stroke-width="1.6" opacity=".7"/>`;
    return g;
  }
  function shelfBoard(x, y, w, col = PAL.woodDk) {
    let g = '';
    [x + 26, x + w - 26].forEach(bx => g += fill(polyD([[bx - 6, y + 16], [bx + 6, y + 16], [bx + 6, y + 46], [bx - 6, y + 22]]), dk(col, .12)));
    return g + fill(rect(x, y, w, 16), col) + fill(rect(x, y, w, 4), lit(col, .22)) + fill(rect(x, y + 16, w, 7), SHADE, 'opacity=".16"');
  }
  SETS.labBack = () => {
    const W0 = mx(PAL.ochreLit, PAL.woodLit, .32);
    let s = fill(rect(-400, -300, 2800, 1700), W0);
    // the wall is the inside of the oak: its growth rings run round the room as wide flat bands
    for (let i = 0; i < 24; i++) { const rr = 1900 - i * 68; if (rr < 120) break; s += fill(ellD(960 + i * 3, 1260, rr * 1.12, rr), i % 2 ? lit(W0, .09) : dk(W0, .06)); }
    // light from the round window
    s += fill(polyD([[452, 250], [668, 210], [1340, 1000], [700, 1000]]), CREAM, 'opacity=".16"');
    // the root arch framing the room (bark, bevelled), with root ribs inside its edge
    const frame = 'M-400 -300L-400 1400L-120 1400C-160 900 -120 400 120 120C300 -60 700 -140 960 -140C1220 -140 1620 -60 1800 120C2040 400 2080 900 2040 1400L2400 1400L2400 -300Z';
    s += bevel(frame, PAL.bark, -14, 10, { k: 2.4, lit: lit(PAL.bark, .2), shade: PAL.barkDk });
    s += pat(frame, 'stripes', 'd', .1);
    // roots running down the walls of the den (lit and dark strands)
    { const rr = GEO.R(77); let rl = '', rk = '';
      for (let i = 0; i < 16; i++) { const left = i < 8, x0 = left ? -380 + i * 44 + rr() * 20 : 1860 + (i - 8) * 70 + rr() * 30, w = 16 + rr() * 22, pts = [];
        for (let y = -300; y <= 1420; y += 120) pts.push([x0 + Math.sin(y * .006 + i) * 18 + (left ? (y < 300 ? (300 - y) * .3 : 0) : (y < 300 ? -(300 - y) * .25 : 0)), y]);
        if (i % 3) rk += ribbon(pts, w, .1); else rl += ribbon(pts, w * .7, .1); }
      s += clip(frame, `<path d="${rk}" fill="${dk(PAL.bark, .16)}" opacity=".8"/><path d="${rl}" fill="${lit(PAL.bark, .14)}" opacity=".8"/>`); }
    s += bevel(ribbon([[-70, 1420], [-90, 1000], [-50, 640], [60, 330], [190, 160]], 40, .3), PAL.woodDk, 3, 6) + bevel(ribbon([[1990, 1420], [2010, 1000], [1970, 640], [1860, 330], [1730, 160]], 40, .3), dk(PAL.woodDk, .08), 3, 6);
    // dried seed heads hanging from the roof roots
    [[820, -100, 170, PAL.ochre], [990, -120, 140, PAL.coralLit], [1120, -100, 120, PAL.ochreLit]].forEach(([x, y, l, c], i) => {
      s += `<path d="M${x} ${y}V${y + l}" stroke="${PAL.woodDk}" stroke-width="3"/>`;
      for (let k = 0; k < 5; k++) { const a = (k - 2) * 16; s += `<g transform="translate(${x} ${y + l}) rotate(${a})">${fill('M-3 0V26H3V0Z', PAL.sageDk)}${fill(ellD(0, 34, 7, 13), c)}${STYLE.lune(0, 34, 7, 13, 300, 120, dk(c, .18))}</g>`; }
      s += fill(rect(x - 10, y + l - 4, 20, 8), PAL.coralDk);
    });
    // the round window: a deep wooden frame, a little view of the meadow, a cross mullion
    s += circ(560, 210, 132, PAL.woodDk) + lune(560, 210, 132, 132, 300, 130, dk(PAL.woodDk, .2)) + circ(560, 210, 120, lit(PAL.woodDk, .14));
    const gl = ellD(560, 210, 106, 106);
    s += clip(gl, fill(rect(440, 90, 240, 240), PAL.sky) + fill(rect(440, 90, 240, 50), PAL.skyTop) + fill(rect(440, 220, 240, 30), PAL.skyLow) +
      fill('M440 260C500 228 560 234 680 250V340H440Z', PAL.sageLit) + fill('M440 290C520 270 600 276 680 286V340H440Z', PAL.sage) + tree(616, 262, .36, { kind: 'lolly', col: PAL.sageDk, seed: 3 }) + cloud(500, 150, .32) +
      fill(polyD([[460, 120], [520, 104], [470, 200], [450, 210]]), PAL.milk, 'opacity=".35"'));
    s += `<path d="M454 210H666M560 104V316" stroke="${PAL.woodDk}" stroke-width="11"/>`;
    s += fill(rect(436, 336, 248, 14), PAL.wood) + fill(rect(436, 336, 248, 4), PAL.woodLit);
    // left shelves of seed jars
    s += shelfBoard(140, 470, 420);
    [[190, 74, PAL.ochre, PAL.coral], [260, 90, PAL.sage, PAL.wood], [330, 66, PAL.honeyLit, PAL.coral], [400, 84, PAL.coralDk, PAL.teal], [480, 72, PAL.roseLit, PAL.wood]].forEach(([x, h, c, l]) => s += jar(x, 468, h, c, { lid: l }));
    s += shelfBoard(140, 640, 420);
    [[200, 80, PAL.coral, PAL.wood], [280, 62, PAL.ochreLit, PAL.teal], [360, 92, PAL.moss, PAL.coral], [450, 70, PAL.woodLit, PAL.wood]].forEach(([x, h, c, l]) => s += jar(x, 638, h, c, { lid: l }));
    // right shelf (mostly behind the chalkboard): acorns and a potted seedling
    s += shelfBoard(1440, 480, 260);
    [[1500, 474], [1550, 480], [1600, 474]].forEach(([x, y]) => s += acorn(x, y - 18, .55));
    s += `<g transform="translate(1660 480)">${fill('M-30 0L-24 -46H24L30 0Z', PAL.coral)}${fill('M2 0L2 -46H24L30 0Z', PAL.coralDk)}${fill(rect(-28, -50, 56, 10), dk(PAL.coral, .18))}<path d="M0 -50V-92" stroke="${PAL.mossDk}" stroke-width="4"/>${leaf2(-14, -96, .7, -40, PAL.sage)}${leaf2(14, -104, .75, 36, PAL.sage)}</g>`;
    // the floor (seen beside and under the bench), and sacks of seed on the right
    const fl = rect(-400, 1000, 2800, 400);
    s += fill(fl, mx(PAL.woodLit, PAL.wood, .3)) + pat(fl, 'hstripes', 'd', .09) + fill(rect(-400, 986, 2800, 16), PAL.woodDk);
    const sack = (x, y, s2, col, label) => { const d = 'M-60 0C-70 -40 -60 -96 -36 -120L-20 -132L-30 -150L30 -150L20 -132L36 -120C60 -96 70 -40 60 0Z'; return `<g transform="translate(${x} ${y}) scale(${s2})">${fill(d, col)}${pat(d, 'weave', 'd', .1)}${clip(d, fill('M8 -160H90V10H8Z', dk(col, .14)))}${fill('M-32 -134H32V-122H-32Z', PAL.woodDk)}${fill(rect(-26, -84, 52, 38), PAL.paper)}${seedRow(label)}</g>`; };
    const seedRow = c => [-12, 0, 12].map((k, i) => GEO.seedDot(k, -66 + (i % 2) * 6, 5, c)).join('');
    // a braided rag rug in front of the bench (rings of ochre, coral, sage and cream)
    [[0, mx(PAL.ochre, PAL.wood, .3)], [1, mx(PAL.coral, PAL.wood, .35)], [2, PAL.paper3], [3, mx(PAL.sage, PAL.wood, .25)], [4, mx(PAL.ochreLit, PAL.wood, .2)], [5, mx(PAL.coral, PAL.wood, .35)], [6, PAL.paper3]].forEach(([i, c]) => s += fill(ellD(960, 1190, 760 - i * 70, 120 - i * 13), c));
    s += pat(ellD(960, 1190, 760, 120), 'weave', 'd', .1);
    s += sack(1860, 1020, 1, PAL.paper3, PAL.ochre) + sack(1990, 1010, .86, mx(PAL.paper3, PAL.woodLit, .3), PAL.sageDk) + sack(2110, 1024, 1.05, PAL.paper3, PAL.coral);
    return STYLE.paint(s, 'paint');
  };
  SETS.labBench = () => {
    const body = mx(PAL.wood, PAL.woodDk, .45), topC = PAL.woodLit;
    const bd = 'M200 800H1720L1700 1100H220Z';
    let s = fill(bd, body) + pat(bd, 'stripes', 'd', .08);
    for (let i = 0; i < 6; i++) {
      const x = 246 + i * 242;
      s += panel(x, 846, 220, 212, body, 9);
      // carved motif, tone on tone: acorns and oak leaves in turn
      s += i % 2 ? `<g opacity=".55">${leaf2(x + 110, 952, 2.0, -18, lit(body, .1))}</g>` : `<g opacity=".5">${acorn(x + 110, 960, .9, { col: lit(body, .12), cap: dk(body, .25) })}</g>`;
    }
    // the meander apron under the top
    s += meander(200, 804, 1520, 32, { col: dk(body, .3), bg: mx(body, PAL.ochre, .35), edge: dk(body, .3), every: 9, knotBg: mx(body, PAL.ochreLit, .5) });
    s += fill(rect(200, 1078, 1520, 22), dk(body, .2));
    // the top slab: a lit top face and a front edge; the slab's shadow on the apron
    s += fill(rect(200, 800, 1520, 10), SHADE, 'opacity=".25"');
    s += fill(rect(160, 772, 1600, 28), topC) + fill(rect(1500, 772, 260, 28), dk(topC, .08)) + fill(rect(160, 760, 1600, 12), lit(topC, .2));
    s += fill(rect(160, 794, 1600, 6), dk(topC, .14));
    return STYLE.paint(s, 'paint');
  };

  // ═════════════ SET: LIBRARY (Professor Hoot's) ═════════════
  // BOX_IN; lib_back parallax .8 (k 1.3), lib_desk parallax 1 (k 1.3). Landmarks: the arched window x 860..1060,
  // y 40..520 (mullions x 960, y 300; Ep2's libDusk paints a dusk sky into it), curved tiers of shelves every 190 from
  // y 1000; the desk top y 840 (its near lip 880), front 400..1520 x 880..1100; Owl stands at (520,846) s 1.25 behind
  // the book stack at 520; the globe at 1250; deskProps (candle 1320, open book 1000, mug 800) stand at y 846.
  const BOOKS = [PAL.coral, PAL.teal, PAL.slate, PAL.ochre, PAL.sageDk, PAL.plum, PAL.wood, PAL.paper2, PAL.coralDk, PAL.tealDk, PAL.ochreLit, PAL.slateLit];
  SETS.libBack = () => {
    const W0 = mx(PAL.bark, PAL.wood, .3);
    let s = fill(rect(-400, -300, 2800, 1700), W0) + fill(rect(-400, -300, 2800, 500), dk(W0, .08)) + fill(rect(-400, 1000, 2800, 400), lit(W0, .06));
    const r = GEO.R(21);
    for (let tier = 5; tier >= 0; tier--) {
      const y = 1000 - tier * 190, curve = 60 + tier * 8, sc = 1 - tier * .08, hz = tier * .06;
      const sy = x => { const u = (x + 300) / 2520; return y + 2 * curve * u * (1 - u); };
      const H = c => mx(mx(c, W0, .22), lit(W0, .3), hz);
      // books along the shelf
      let bk = '';
      for (let x = -290; x < 2210;) {
        const bw = (16 + r() * 12) * sc, bh = (70 + r() * 50) * sc, c = H(BOOKS[Math.floor(r() * BOOKS.length)]);
        const base = sy(x + bw / 2) - 12 * sc;
        const lean = r() < .08 ? -9 : 0;
        let b = fill(rect(x, base - bh, bw, bh), c) + fill(rect(x + bw * .68, base - bh, bw * .32, bh), dk(c, .14));
        const m = r();
        if (m < .45) b += fill(rect(x, base - bh * .86, bw, 3 * sc), lit(c, .4)) + fill(rect(x, base - bh * .2, bw, 3 * sc), lit(c, .4));
        else if (m < .65) b += fill(rect(x + bw * .2, base - bh * .7, bw * .6, bh * .22), lit(c, .45));
        else if (m < .8) b += fill(rect(x, base - bh * .78, bw, bh * .12), dk(c, .22));
        bk += lean ? `<g transform="rotate(${lean} ${f1(x)} ${f1(base)})">${b}</g>` : b;
        if (r() < .03) { // an acorn bookend
          bk += acorn(x + bw + 16 * sc, base - 30 * sc, .5 * sc, { col: H(PAL.ochre), cap: H(PAL.woodDk) }); x += 36 * sc;
        }
        x += bw + (r() < .1 ? 8 * sc : 1.5);
      }
      s += bk;
      // the shelf board, curving, with a lit top edge
      const t1 = sy(-300) - 12 * sc, tm = y + curve - 12 * sc;
      const bd = `M-300 ${f1(t1)}Q960 ${f1(2 * tm - t1)} 2220 ${f1(t1)}V${f1(t1 + 24 * sc)}Q960 ${f1(2 * tm - t1 + 24 * sc)} -300 ${f1(t1 + 24 * sc)}Z`;
      s += fill(bd, mx(dk(W0, .28), lit(W0, .3), hz)) + `<path d="M-300 ${f1(t1)}Q960 ${f1(2 * tm - t1)} 2220 ${f1(t1)}" stroke="${mx(lit(W0, .22), lit(W0, .3), hz)}" stroke-width="${f1(5 * sc)}" fill="none"/>`;
      s += `<path d="M-300 ${f1(t1 + 24 * sc + 5)}Q960 ${f1(2 * tm - t1 + 24 * sc + 5)} 2220 ${f1(t1 + 24 * sc + 5)}" stroke="${SHADE}" stroke-width="${f1(10 * sc)}" fill="none" opacity=".18"/>`;
    }
    // a warm pool of lamplight over the middle of the room
    s += `<circle cx="960" cy="420" r="760" fill="url(#stGlow)" opacity=".34"/>`;
    // the library ladder leaning on the shelves (right)
    s += `<g transform="rotate(8 1560 1000)">${fill(rect(1500, 260, 14, 740), PAL.woodLit)}${fill(rect(1610, 260, 14, 740), PAL.wood)}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => fill(rect(1514, 320 + i * 86, 96, 10), mx(PAL.woodLit, PAL.wood, .5))).join('')}${fill(rect(1494, 250, 136, 12), PAL.woodDk)}</g>`;
    // the tall arched window: a frame, sky glass with far hills, mullions, a sill
    const winD = 'M860 520V160Q960 40 1060 160V520Z';
    s += fill('M842 536V158Q960 18 1078 158V536Z', PAL.barkDk) + fill('M848 536V160Q960 28 1072 160V536Z', dk(PAL.wood, .12));
    s += clip(winD, fill(rect(850, 30, 220, 500), PAL.sky) + fill(rect(850, 30, 220, 120), PAL.skyTop) + fill(rect(850, 330, 220, 120), PAL.skyLow) + fill('M850 440C900 420 960 424 1070 436V530H850Z', far(PAL.sage, .4)) + fill('M850 476C930 460 1000 462 1070 470V530H850Z', far(PAL.sageDk, .3)) + fill(polyD([[870, 140], [930, 90], [880, 300], [866, 310]]), PAL.milk, 'opacity=".3"'));
    s += `<path d="M960 80V520M860 300H1060" stroke="${PAL.barkDk}" stroke-width="8"/>`;
    s += fill(rect(836, 520, 248, 16), PAL.wood) + fill(rect(836, 520, 248, 4), PAL.woodLit);
    // the floor in front of the lowest shelf: dark boards and a woven rug under the desk
    const flD = 'M-400 1400V1090Q960 1150 2400 1090V1400Z', flC = mx(W0, PAL.woodDk, .35);
    s += fill(flD, flC) + pat(flD, 'hstripes', 'd', .1);
    const rug = ellD(960, 1200, 820, 110);
    s += fill(rug, mx(PAL.tealDk, PAL.wood, .45)) + fill(ellD(960, 1200, 780, 94), mx(PAL.ochre, PAL.wood, .35)) + fill(ellD(960, 1200, 740, 80), mx(PAL.coralDk, PAL.wood, .4)) + pat(ellD(960, 1200, 740, 80), 'chev', 'd', .14);
    // the window's light on the floor
    s += fill(polyD([[860, 536], [1060, 536], [1280, 1100], [780, 1100]]), CREAM, 'opacity=".08"');
    return STYLE.paint(s, 'paint');
  };
  SETS.libDesk = () => {
    const body = mx(PAL.wood, PAL.woodDk, .55), topC = mx(PAL.woodLit, PAL.wood, .35);
    let s = fill(polyD([[420, 840], [1500, 840], [1540, 880], [380, 880]]), topC) + fill(polyD([[420, 840], [1500, 840], [1506, 846], [414, 846]]), lit(topC, .2)) + fill(rect(380, 872, 1160, 8), lit(topC, .12));
    const fd = rect(400, 880, 1120, 220);
    s += fill(fd, body) + pat(fd, 'stripes', 'd', .08) + fill(rect(400, 880, 1120, 14), SHADE, 'opacity=".25"');
    [[440, 280], [760, 400], [1200, 280]].forEach(([x, w]) => s += panel(x, 920, w, 150, body, 9));
    // carved medallion in the middle panel: an owl's-eye rosette of oak leaves, tone on tone
    let med = circ(960, 995, 50, lit(body, .06)) + circ(960, 995, 38, dk(body, .06));
    for (let i = 0; i < 6; i++) med += leaf2(960 + Math.cos(i * 1.047) * 22, 995 + Math.sin(i * 1.047) * 22, .55, i * 60 + 90, lit(body, .1));
    s += `<g opacity=".7">${med}</g>`;
    s += fill(rect(400, 1080, 1120, 20), dk(body, .2));
    // book stacks (spines with bands; a lit top edge)
    const book = (x, y, w, h, c) => fill(rect(x, y, w, h), c) + fill(rect(x, y, w, 4), lit(c, .24)) + fill(rect(x + w * .1, y + 4, 6, h - 4), lit(c, .4)) + fill(rect(x + w * .86, y + 4, 6, h - 4), lit(c, .4)) + fill(rect(x + w - 10, y, 10, h), PAL.paper);
    [[520, [PAL.coral, PAL.teal, PAL.ochre]], [1380, [PAL.sageDk, PAL.plum]]].forEach(([x, cs]) => cs.forEach((c, i) => s += book(x - 70 + i * 4, 840 - 26 - i * 26, 140, 26, c)));
    // the globe on its stand
    s += `<g transform="translate(1250 840)">${fill('M-22 0H22L13 -16H-13Z', PAL.ochre)}${fill('M0 0H22L13 -16H0Z', PAL.ochreDk)}${fill(rect(-3, -24, 6, 10), PAL.ochreDk)}`;
    s += circ(0, -64, 44, PAL.teal) + clip(ellD(0, -64, 44, 44), fill('M-40 -92C-24 -100 -4 -94 2 -80C8 -68 -6 -62 -20 -66C-34 -70 -46 -80 -40 -92Z', PAL.sageLit) + fill('M8 -54C22 -60 40 -54 42 -40C36 -28 20 -26 10 -34C2 -40 2 -50 8 -54Z', PAL.sageLit) + fill('M-30 -44C-20 -46 -12 -38 -16 -30C-24 -26 -34 -32 -30 -44Z', PAL.sageLit)) + lune(0, -64, 44, 44, 300, 120, SHADE, 'opacity=".22"') + lune(0, -64, 40, 40, 170, 250, PAL.milk, 'opacity=".25"');
    s += `<path d="M-50 -64A50 50 0 0 0 50 -64" stroke="${PAL.ochre}" stroke-width="5" fill="none"/>` + circ(0, -116, 5, PAL.ochreDk) + `</g>`;
    return STYLE.paint(s, 'paint');
  };

  // ═════════════ SET: TURNIP'S TRADING POST (interior) ═════════════
  // BOX_IN; shop_back parallax .85 (k 1.3), shop_counter parallax 1 (k 1.3). Landmarks: the counter top y 730 (top
  // face 730..742, front 742..770), body 300..1760 x 770..1100; Turnip behind it at (1200,760); Sammy and the Honest
  // Scale stand on it (820 / 1460, y 732); the seed-cake case (1310..1570, 610..730); the window x 1350..1650,
  // y 180..420 (Ep2's sunbeam starts there); shelves x 120..1020 at y 330/560; the sign at (1500,120). Ep2 puts its
  // honey shelf at x 1040..1330, y 247..440, so that stretch of wall stays plain; Ep2's floor plate starts at y 1000.
  SETS.shopBack = () => {
    const W0 = mx(PAL.paper2, PAL.ochreLit, .42);
    let s = fill(rect(-400, -300, 2800, 1700), W0);
    for (let i = 0; i < 29; i++) { const x = -400 + i * 100; if (i % 2) s += fill(rect(x, -300, 100, 1000), lit(W0, .07)); s += fill(rect(x - 2, -300, 4, 1000), dk(W0, .12)); }
    // a top beam
    s += fill(rect(-400, -10, 2800, 40), PAL.woodDk) + fill(rect(-400, -10, 2800, 8), lit(PAL.woodDk, .16)) + fill(rect(-400, 30, 2800, 10), SHADE, 'opacity=".14"');
    // a stencilled frieze under the beam (tone on tone: oak leaves and seed dots) and bunches of herbs drying on it
    let fz = '';
    for (let i = 0; i < 36; i++) { const x = -380 + i * 80; fz += i % 2 ? polyD(xf(LEAF_ALL, x, 72, .62, 90)) : ellD(x, 72, 7, 7) + ellD(x - 18, 72, 4, 4) + ellD(x + 18, 72, 4, 4); }
    s += fill(rect(-400, 44, 2800, 3), dk(W0, .12)) + fill(rect(-400, 98, 2800, 3), dk(W0, .12)) + `<path d="${fz}" fill="${dk(W0, .13)}"/>`;
    [[230, 64, PAL.sageDk], [420, 52, PAL.ochre], [640, 70, PAL.plumLit], [860, 58, PAL.sage], [1150, 66, PAL.ochreLit]].forEach(([x, l, c], i) => {
      s += `<path d="M${x} 30V${30 + l}" stroke="${PAL.woodDk}" stroke-width="3"/>`;
      for (let k = 0; k < 5; k++) s += `<g transform="translate(${x} ${30 + l}) rotate(${(k - 2) * 13 + (i % 2 ? 4 : -4)})">${fill('M-2 0V46H2V0Z', PAL.mossDk)}${fill(ellD(0, 54, 8, 16), k % 2 ? c : lit(c, .1))}${fill(`M0 38A8 16 0 0 1 0 70Z`, dk(c, .14))}</g>`;
      s += fill(rect(x - 9, 26 + l, 18, 8), PAL.coralDk);
    });
    // the wainscot (teal boards) under a chair rail
    const wc = mx(PAL.tealLit, PAL.paper2, .4), wd = rect(-400, 700, 2800, 300);
    s += fill(wd, wc) + pat(wd, 'stripes', 'd', .08) + fill(rect(-400, 690, 2800, 16), PAL.woodDk) + fill(rect(-400, 690, 2800, 4), lit(PAL.woodDk, .2)) + fill(rect(-400, 706, 2800, 8), SHADE, 'opacity=".14"');
    // the floor
    const fl = rect(-400, 1000, 2800, 400);
    s += fill(fl, mx(PAL.woodLit, PAL.wood, .25)) + pat(fl, 'hstripes', 'd', .09) + fill(rect(-400, 990, 2800, 12), PAL.woodDk);
    // shelves: jars of seeds above, baskets of grain below
    s += shelfBoard(120, 330, 900);
    const jc = [PAL.coral, PAL.ochre, PAL.sage, PAL.plumLit, PAL.coralDk, PAL.honeyLit, PAL.moss, PAL.roseLit, PAL.woodLit];
    for (let i = 0; i < 9; i++) s += jar(170 + i * 98, 328, 80, jc[i], { w: 58, lid: i % 2 ? PAL.wood : PAL.coralDk });
    s += shelfBoard(120, 560, 900);
    const gc = [PAL.ochre, PAL.honeyLit, PAL.woodLit, PAL.ochreLit, PAL.coralLit, PAL.paper3, PAL.ochre];
    for (let i = 0; i < 7; i++) {
      const x = 200 + i * 120, c = gc[i];
      s += fill(`M${x - 44} 518C${x - 40} 470 ${x + 40} 470 ${x + 44} 518Z`, c) + STYLE.lune(x, 518, 44, 40, 200, 300, lit(c, .2)) + pat(`M${x - 44} 518C${x - 40} 470 ${x + 40} 470 ${x + 44} 518Z`, 'seeds', 'd', .22);
      const bk = polyD([[x - 50, 514], [x + 50, 514], [x + 42, 560], [x - 42, 560]]);
      s += fill(bk, PAL.woodLit) + pat(bk, 'weave', 'd', .16) + fill(polyD([[x + 8, 514], [x + 50, 514], [x + 42, 560], [x + 6, 560]]), SHADE, 'opacity=".12"') + fill(rect(x - 52, 510, 104, 8), PAL.wood);
    }
    // the window: deep frame, a glimpse of the square (a teal roof, a lollipop tree), a flower box
    s += fill(rect(1336, 166, 328, 268), PAL.woodDk) + fill(rect(1336, 166, 328, 6), lit(PAL.woodDk, .2));
    const gw = rect(1350, 180, 300, 240);
    s += clip(gw, fill(gw, PAL.sky) + fill(rect(1350, 180, 300, 70), PAL.skyTop) + fill(rect(1350, 320, 300, 60), PAL.skyLow) + cloud(1430, 250, .34) +
      box(1520, 420, 90, 70, { col: PAL.roseLit, side: 20, pat: 'brick', patOp: .12 }) + roof('gable', 1520, 350, 90, 60, { col: PAL.teal, over: 8 }) + fill('M1350 380C1420 366 1480 370 1530 384V420H1350Z', PAL.sageLit) + tree(1440, 404, .5, { kind: 'lolly', col: PAL.sageDk, seed: 6 }) +
      fill(polyD([[1360, 200], [1420, 186], [1372, 300], [1356, 306]]), PAL.milk, 'opacity=".3"'));
    s += `<path d="M1500 180V420M1350 300H1650" stroke="${PAL.woodDk}" stroke-width="9"/>`;
    s += fill(rect(1334, 420, 332, 30), PAL.coralDk) + fill(rect(1334, 420, 332, 6), lit(PAL.coralDk, .18)) + pat(rect(1334, 426, 332, 24), 'zigzag', 'l', .35);
    for (let k = 0; k < 6; k++) s += `<path d="M${1370 + k * 52} 422V404" stroke="${PAL.mossDk}" stroke-width="3"/>` + flower(1370 + k * 52, 400, 9, [PAL.coralLit, PAL.ochreLit, PAL.milk, PAL.plumLit, PAL.ochreLit, PAL.coralLit][k], { center: PAL.ochreDk });
    // the sign, hung from the beam
    s += `<path d="M1360 30L1380 88M1640 30L1620 88" stroke="${PAL.inkSoft}" stroke-width="3"/>` + signBoard(1500, 120, 360, 64, 'SEED CAKES · 1 COIN', { size: 28 });
    // by the walls: a sack of seed (left), a barrel and a crate of turnips (right)
    s += `<g transform="translate(110 1004)">${fill('M-60 0C-70 -40 -60 -96 -36 -120L-20 -132L-30 -150L30 -150L20 -132L36 -120C60 -96 70 -40 60 0Z', PAL.paper3)}${clip('M-60 0C-70 -40 -60 -96 -36 -120L-20 -132L-30 -150L30 -150L20 -132L36 -120C60 -96 70 -40 60 0Z', fill('M8 -160H90V10H8Z', dk(PAL.paper3, .14)) + pat('M-90 -160H90V10H-90Z', 'weave', 'd', .1))}${fill('M-32 -134H32V-122H-32Z', PAL.woodDk)}</g>`;
    s += `<g transform="translate(1930 1004)">${fill('M-70 0C-80 -60 -80 -110 -70 -170H70C80 -110 80 -60 70 0Z', PAL.wood)}${fill('M6 0V-170H70C80 -110 80 -60 70 0Z', PAL.woodDk)}${pat('M-70 0C-80 -60 -80 -110 -70 -170H70C80 -110 80 -60 70 0Z', 'stripes', 'd', .12)}${fill(rect(-78, -142, 156, 12), PAL.slate)}${fill(rect(-78, -40, 156, 12), PAL.slate)}${fill(ellD(0, -170, 70, 12), lit(PAL.wood, .16))}</g>`;
    return STYLE.paint(s, 'paint');
  };
  SETS.shopCounter = () => {
    const body = mx(PAL.wood, PAL.woodDk, .4), topC = mx(PAL.honey, PAL.woodLit, .55);
    const bd = rect(300, 770, 1460, 330);
    let s = fill(bd, body) + pat(bd, 'stripes', 'd', .08) + fill(rect(300, 770, 1460, 14), SHADE, 'opacity=".25"');
    for (let i = 0; i < 6; i++) {
      const x = 340 + i * 240;
      s += panel(x, 800, 200, 250, body, 9);
      // a little painted folk motif in each panel: turnips and wheat sprigs in turn
      const cx = x + 100, cy = 925;
      if (i % 2 === 0) s += fill(`M${cx - 24} ${cy}C${cx - 24} ${cy + 30} ${cx + 24} ${cy + 30} ${cx + 24} ${cy}C${cx + 20} ${cy - 22} ${cx - 20} ${cy - 22} ${cx - 24} ${cy}Z`, PAL.plumLit) + fill(`M${cx} ${cy - 16}C${cx + 18} ${cy - 16} ${cx + 24} ${cy} ${cx + 24} ${cy}C${cx + 24} ${cy + 30} ${cx} ${cy + 30} ${cx} ${cy + 22}Z`, PAL.plum) + fill(`M${cx - 4} ${cy - 16}L${cx - 18} ${cy - 46}L${cx - 2} ${cy - 30}L${cx + 4} ${cy - 50}L${cx + 8} ${cy - 30}L${cx + 22} ${cy - 44}L${cx + 6} ${cy - 16}Z`, PAL.moss) + circ(cx - 9, cy - 2, 3, PAL.milk, 'opacity=".6"');
      else { for (let k = -1; k <= 1; k++) { s += `<path d="M${cx + k * 6} ${cy + 34}Q${cx + k * 10} ${cy} ${cx + k * 22} ${cy - 30}" stroke="${PAL.ochreDk}" stroke-width="3" fill="none"/>`; for (let j = 0; j < 4; j++) s += fill(ellD(cx + k * (10 + j * 3.4), cy + 8 - j * 12, 4, 7), PAL.ochre); } s += fill(rect(cx - 12, cy + 10, 24, 6), PAL.coralDk); }
    }
    s += fill(rect(300, 1078, 1460, 22), dk(body, .2));
    // the counter top
    s += fill(rect(280, 742, 1500, 28), topC) + fill(rect(1560, 742, 220, 28), dk(topC, .08)) + fill(rect(280, 730, 1500, 12), lit(topC, .2)) + fill(rect(280, 764, 1500, 6), dk(topC, .16));
    // the seed-cake case: wooden base and posts, glass, three cakes, a price tag
    let c = `<g transform="translate(1440 730)">`;
    c += fill(rect(-138, -16, 276, 16), PAL.woodDk) + fill(rect(-138, -16, 276, 4), lit(PAL.woodDk, .2));
    c += fill(rect(-130, -120, 260, 104), mx(PAL.milk, PAL.sky, .45), 'opacity=".55"');
    [-80, 0, 80].forEach(x => { c += fill(ellD(x, -30, 34, 13), PAL.ochreDk) + fill(`M${x - 34} -30V-46Q${x} -62 ${x + 34} -46V-30Z`, PAL.ochre) + fill(`M${x - 34} -46Q${x} -62 ${x + 34} -46Q${x} -38 ${x - 34} -46Z`, PAL.paper) + fill(`M${x + 6} -30V-50Q${x + 24} -50 ${x + 34} -46V-30Z`, PAL.ochreDk, 'opacity=".5"'); [-16, -4, 10, 20].forEach(k => c += circ(x + k, -44 + Math.abs(k) * .2, 2.6, PAL.woodDk)); });
    c += fill(polyD([[-110, -120], [-70, -120], [-120, -40], [-130, -40], [-130, -90]]), PAL.milk, 'opacity=".35"');
    c += fill(rect(-134, -124, 268, 8), PAL.woodDk) + fill(rect(-134, -124, 8, 108), PAL.woodDk) + fill(rect(126, -124, 8, 108), PAL.woodDk);
    c += `<g transform="translate(96 -92) rotate(8)">${fill(rect(-22, -12, 44, 24), PAL.milk)}<text x="0" y="6" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="14" fill="${PAL.plumDk}">1 ¢</text></g>`;
    s += c + `</g>`;
    return STYLE.paint(s, 'paint');
  };

  // ═════════════ EPISODE SET PIECES (defined in ep001/ep002 shots_a.js; replaced after they load) ═════════════
  // the square's Trading Post, Honeycomb Bank and cottages, as on the square (v2/sets.js), for the panorama
  function crate(x, y, w, h, fruit, col) {
    let g = fill(rect(x, y - h, w, h), PAL.wood) + pat(rect(x, y - h, w, h), 'hstripes', 'd', .16) + fill(rect(x + w * .55, y - h, w * .45, h), dk(PAL.wood, .14));
    const n = Math.round(w / 26);
    for (let i = 0; i < n; i++) { const cx = x + (i + .5) * w / n, cy = y - h - 8 + (i % 2) * 4, rr = w / n * .48, c = fruit === 'turnip' ? PAL.plumLit : col; g += circ(cx, cy, rr, c) + lune(cx, cy, rr, rr, 300, 120, dk(c, .16)) + `<path d="M${f1(cx - 2)} ${f1(cy - rr + 1)}l2 -6l3 5z" fill="${PAL.moss}"/>`; }
    return g;
  }
  function tradingPost(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    g += box(-212, 0, 64, 430, { col: PAL.tealLit, side: 20, pat: 'stripes', patOp: .1 }) + windows(-196, -400, 1, 3, 30, 34, 0, 26, { col: PAL.slateDk, kind: 'arch', lit: .34, litCol: PAL.honeyLit, seed: 5 }) + roof('cone', -212, -430, 64, 96, { col: PAL.slate, over: 10, pat: 'scales', finial: 'acorn', fs: 1.3 });
    const W0 = -200, W = 400, H = 290;
    g += box(W0, 0, W, H, { col: PAL.ochreLit, side: 44, rise: 22, pat: 'hstripes', patOp: .1, sideCol: PAL.ochreDk, patSide: 'hstripes' });
    g += fill(rect(W0, -H, 16, H), PAL.woodDk) + fill(rect(W0 + W - 16, -H, 16, H), PAL.woodDk) + fill(rect(W0, -H, W, 14), PAL.woodDk);
    g += roof('gable', W0 - 10, -H, W + 20, 150, { col: PAL.coral, over: 18, finial: 'leaf', fs: 1.6, depth: 44, rise: 22 });
    g += circ(0, -H - 58, 26, PAL.milk) + circ(0, -H - 58, 20, PAL.slateDk) + `<path d="M-20 ${-H - 58}H20M0 ${-H - 78}V${-H - 38}" stroke="${PAL.milk}" stroke-width="3.5"/>`;
    g += signBoard(0, -H + 54, 300, 54, "TURNIP'S TRADING POST", { size: 23 });
    const ay = -H + 100, n = 10, aw = (W + 24) / n;
    for (let i = 0; i < n; i++) { const ax = W0 - 12 + i * aw; g += fill(polyD([[ax, ay], [ax + aw, ay], [ax + aw + 4, ay + 46], [ax + 4, ay + 46]]), i % 2 ? PAL.milk : PAL.plum); }
    g += fill(rect(W0 - 12, ay, W + 24, 10), dk(PAL.plum, .2));
    for (let i = 0; i < n; i++) { const ax = W0 - 8 + i * aw; g += `<path d="M${f1(ax)} ${ay + 46}a${f1(aw / 2)} ${f1(aw / 2.4)} 0 0 0 ${f1(aw)} 0Z" fill="${i % 2 ? dk(PAL.milk, .08) : PAL.plumDk}"/>`; }
    [-120, 120].forEach(cx => {
      g += fill(rect(cx - 62, -176, 124, 96), PAL.woodDk) + fill(rect(cx - 54, -168, 108, 80), PAL.honeyLit) + fill(polyD([[cx + 4, -168], [cx + 54, -168], [cx + 54, -88], [cx - 26, -88]]), PAL.honey);
      g += `<path d="M${cx} -168V-88M${cx - 54} -128H${cx + 54}" stroke="${PAL.woodDk}" stroke-width="5"/>` + fill(rect(cx - 70, -82, 140, 10), PAL.wood);
      for (let k = 0; k < 4; k++) g += flower(cx - 48 + k * 32, -90, 6.5, [PAL.coral, PAL.ochreLit, PAL.plumLit, PAL.milk][k], { center: PAL.ochreDk });
    });
    g += arch(0, 0, 76, 150, PAL.plumDk, { door: true, frame: 8, frameCol: PAL.woodDk });
    g += crate(-196, 0, 86, 52, 'apple', PAL.coral) + crate(110, 0, 86, 52, 'turnip');
    return g + `</g>`;
  }
  function honeyBank(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    const W0 = -186, W = 372, H = 196;
    g += box(-120, -H + 4, 240, 66, { col: PAL.honey, pat: 'hex', patOp: .14 }) + windows(-100, -H - 48, 6, 1, 18, 22, 18, 0, { col: PAL.woodDk, kind: 'round', lit: .5, litCol: PAL.honeyLit, seed: 3 });
    g += roof('dome', -128, -H - 60, 256, 170, { col: PAL.ochre, over: 0, ribs: 8, finial: 'acorn', fs: 1.7 }) + fill(rect(-132, -H - 66, 264, 12), PAL.ochreDk);
    g += box(W0, 0, W, H, { col: PAL.honey, side: 40, rise: 20, pat: 'hex', patOp: .16, sideCol: PAL.ochreDk, patSide: 'hex' });
    g += meander(W0 - 10, -H - 6, W + 20, 30, { col: PAL.woodDk, bg: PAL.honeyLit, edge: PAL.woodDk, every: 6 });
    g += fill(polyD([[W0 + W + 10, -H - 6], [W0 + W + 52, -H - 26], [W0 + W + 52, -H + 4], [W0 + W + 10, -H + 24]]), dk(PAL.ochreDk, .1));
    [-140, -62, 62, 140].forEach(cx => { g += fill(rect(cx - 15, -H + 24, 30, H - 34), PAL.paper) + fill(rect(cx + 1, -H + 24, 14, H - 34), PAL.paper3) + fill(rect(cx - 20, -H + 24, 40, 10), PAL.paper2) + fill(rect(cx - 20, -12, 40, 12), PAL.paper2); });
    g += arch(0, 0, 88, 128, PAL.woodDk, { door: true, frame: 8, frameCol: PAL.ochreDk });
    g += signBoard(0, -H + 50, 230, 44, 'HONEYCOMB BANK', { size: 22, bg: PAL.milk, ink: PAL.woodDk, trim: PAL.ochre });
    g += fill(rect(W0 + 20, -10, W - 40, 10), PAL.paper3) + fill(rect(W0 + 40, -20, W - 80, 10), PAL.paper2);
    return g + `</g>`;
  }
  function cottage(x, y, s, o) {
    let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
    const w = 200, h = o.h || 150;
    g += box(-w / 2, 0, w, h, { col: o.wall, side: 34, rise: 16, pat: o.pat || 'brick', patOp: .12 }) + roof('gable', -w / 2, -h, w, o.roofH || 120, { col: o.roof, over: 14, finial: o.finial, depth: 34, rise: 16 });
    g += box(40, -h - 70, 30, 70, { col: PAL.greyL, side: 10, pat: 'brick', patOp: .14 });
    g += arch(-30, 0, 54, 100, o.door, { door: true, frame: 6, frameCol: dk(o.wall, .25) });
    g += fill(rect(26, -112, 52, 50), dk(o.wall, .25)) + fill(rect(30, -108, 44, 42), PAL.honeyLit) + `<path d="M52 -108V-66M30 -87H74" stroke="${dk(o.wall, .25)}" stroke-width="4"/>`;
    g += fill(rect(22, -64, 60, 9), PAL.wood) + flower(36, -70, 6, PAL.coral, { center: PAL.ochre }) + flower(64, -70, 6, PAL.milk, { center: PAL.ochre });
    return g + `</g>`;
  }
  // Ant Hill Works: a terraced mound with round lit windows, a door, a big slate cog and its sign
  function antHill(x, y) {
    let g = `<g transform="translate(${x} ${y})">`;
    const md = 'M-270 0C-230 -150 -120 -290 0 -310C120 -290 230 -150 270 0Z';
    g += fill(md, PAL.ochre) + clip(md, fill('M10 -330C120 -300 230 -160 290 10H10Z', PAL.ochreDk) + fill('M-300 -330H-40C-140 -290 -220 -160 -250 10H-300Z', PAL.ochreLit, 'opacity=".7"'));
    for (let i = 1; i < 6; i++) g += clip(md, fill(rect(-300, -i * 52 - 6, 600, 10), dk(PAL.ochre, .18), 'opacity=".55"'));
    g += pat(md, 'dots', 'd', .1);
    [[-110, -120], [40, -180], [120, -90], [-20, -62], [-60, -220]].forEach(([wx, wy]) => g += circ(wx, wy, 24, PAL.woodDk) + circ(wx, wy, 18, PAL.honeyLit) + lune(wx, wy, 18, 18, 300, 120, PAL.honey) + `<path d="M${wx - 18} ${wy}H${wx + 18}" stroke="${PAL.woodDk}" stroke-width="3"/>`);
    g += arch(-2, 0, 84, 110, PAL.woodDk, { door: true, frame: 8, frameCol: PAL.wood });
    // the cog
    let cg = '';
    for (let i = 0; i < 10; i++) cg += `<g transform="rotate(${i * 36})">${fill(rect(-9, -58, 18, 20), PAL.slate)}</g>`;
    g += `<g transform="translate(150 -250)">${cg}${circ(0, 0, 44, PAL.slate)}${lune(0, 0, 44, 44, 300, 120, PAL.slateDk)}${circ(0, 0, 16, PAL.slateLit)}${circ(0, 0, 7, PAL.slateDk)}</g>`;
    g += `<path d="M-150 -330V-300M150 -330V-300" stroke="${PAL.woodDk}" stroke-width="6"/>` + signBoard(0, -340, 300, 54, 'ANT HILL WORKS', { size: 26 });
    return g + `</g>`;
  }
  // the square's fan-arc cobbles, laid along a road
  function paving(x0, x1, y0, y1, seed) {
    const base = mx(PAL.paper3, PAL.ochreLit, .12);
    let g = fill(rect(x0, y0, x1 - x0, y1 - y0), base), jl = '', alt = '', y = y0 + 8, j = 0;
    while (y < y1) {
      const v = (y - y0) / (y1 - y0), h = 10 + v * 30, w = h * 3.4, off = (j % 2) * w / 2;
      for (let x = x0 - off; x < x1; x += w) { const a = `M${f1(x)} ${f1(y + h)}A${f1(w * .56)} ${f1(h * 1.05)} 0 0 1 ${f1(x + w)} ${f1(y + h)}`; jl += a; if (((x + off) / w + j) % 3 < 1) alt += a + `L${f1(x + w)} ${f1(y + h + 1)}L${f1(x)} ${f1(y + h + 1)}Z`; }
      y += h; j++;
    }
    g += `<path d="${alt}" fill="${lit(base, .1)}"/><path d="${jl}" fill="none" stroke="${dk(base, .15)}" stroke-width="2" opacity=".8"/>`;
    g += fill(rect(x0, y0 + 12, x1 - x0, 14), dk(base, .1), 'opacity=".5"');
    return g;
  }

  // SETS.pano: box {x:-400,y:-1800,w:6600,h:3100}, k .9. The title swoop passes the Trading Post (300,860), a cottage
  // (900), the Honeycomb Bank (1500), a cottage (2120), Ant Hill Works (2800), then climbs the Old Oak at (4700,1000)
  // x1.55 to the logo over its crown (camera (4700,-620) z .78: the crown fills the frame, calm behind the letters).
  function pano() {
    let sky = skyRect('se1SkyPano', -400, -1800, 6600, 3100, [[0, '#8fc2db'], [.4, '#aed6e6'], [.6, '#cce4e8'], [.74, '#eaebd8'], [.86, '#f3e4c4'], [1, '#f1dfba']], 61, 16);
    sky += sun(420, 250, 56);
    [[200, -900, 1.4], [1400, -1300, 1.1], [2600, -1000, 1.5], [3600, -1500, 1.2], [900, -300, 1], [2000, -500, 1.2], [3200, -200, 1], [5400, -1400, 1.3], [6000, -600, 1.0]].forEach(([x, y, k]) => sky += cloud(x, y, k));
    let land = '';
    const ridge = 'M-400 690C200 610 900 630 1600 640C2400 650 3000 600 3800 610C4600 620 5400 600 6200 650V1300H-400Z';
    land += fill(ridge, far(PAL.sage, .6)) + pat(ridge, 'dots', 'd', .05);
    land += hillRow(-420, 3500, 648, .46, c => far(c, .52), 11, .25);
    land += hillRow(5200, 6240, 640, .4, c => far(c, .56), 17, .25);
    const mid = 'M-400 760C800 690 1800 716 3000 724C4200 702 5200 690 6200 730V1300H-400Z';
    land += fill(mid, far(PAL.sage, .34)) + pat(mid, 'seeds', 'd', .06);
    land += hillRow(-400, 3200, 742, .62, c => far(c, .3), 23, .3);
    [[-200, 780, .9, 'cluster'], [700, 770, .8, 'pair'], [2400, 784, .9, 'cluster'], [3400, 770, .8, 'lolly'], [5900, 780, .9, 'pair'], [3700, 764, .7, 'pair'], [5600, 770, .8, 'cluster']].forEach(([x, y, k, kind], i) => land += tree(x, y, k, { kind, col: [PAL.sageDk, PAL.slateLit, PAL.sage][i % 3], seed: i + 20 }));
    // the town along the road
    land += tradingPost(300, 860) + cottage(900, 850, .8, { wall: PAL.sageLit, roof: PAL.teal, door: PAL.coralDk, pat: 'hstripes', finial: 'ball' }) + tree(1180, 852, 1.1, { kind: 'cluster', col: PAL.sageDk, seed: 4 }) + honeyBank(1500, 860) + cottage(2120, 850, .85, { wall: PAL.paper, roof: PAL.plum, door: PAL.slate, pat: 'dots', finial: 'ball' }) + tree(2420, 852, 1.0, { kind: 'pair', col: PAL.sage, seed: 12 }) + antHill(2800, 860);
    // the meadow toward the oak, and the road with its meander kerb
    const md = 'M3100 850C3600 842 4300 845 6200 850V1300H3100Z';
    land += fill(md, mx(PAL.sageLit, PAL.ochreLit, .18)) + pat(md, 'seeds', 'd', .08);
    land += fill(ellD(4750, 1050, 1300, 130), mx(mx(PAL.paper3, PAL.ochreLit, .22), PAL.sageLit, .45)) + fill(ellD(4750, 1054, 1150, 110), mx(PAL.paper3, PAL.ochreLit, .22));
    land += `<path d="M3360 1000C3700 990 3950 1010 4200 1040" stroke="${mx(PAL.paper3, PAL.ochreLit, .3)}" stroke-width="60" fill="none" stroke-linecap="round"/>`;
    const roadD = 'M-400 850H3300C3380 860 3420 900 3400 960C3370 1060 3260 1180 3200 1300H-400Z';
    land += clip(roadD, paving(-400, 3500, 850, 1300, 31));
    land += meander(-400, 838, 3700, 26, { col: PAL.ochreDk, bg: PAL.paper, edge: PAL.woodDk, every: 9, knotBg: PAL.honeyLit });
    land += `<g transform="translate(4700 1000) scale(1.55)">${oakHero({ C: OAKCOL.day, nofilter: true })}</g>`;
    const r = GEO.R(41);
    for (let i = 0; i < 26; i++) { const x = 3300 + i * 110 + r() * 40, y = 900 + (i % 3) * 40 + r() * 20; if (x > 3900 && x < 5600 && y < 1000) continue; land += tuft(x, y, 1.3, { col: [PAL.moss, mx(PAL.sage, PAL.ochre, .25), PAL.sageDk][i % 3], seed: i + 7 }); }
    [[3500, 1010, PAL.coralLit], [3760, 940, PAL.milk], [5700, 990, PAL.ochreLit], [5960, 930, PAL.plumLit], [6100, 1040, PAL.milk]].forEach(([x, y, c]) => land += stemFlower(x, y, 32, 9, c));
    return STYLE.paint(sky + land, 'paint');
  }
  // SETS.meadow: BOX_SQ, k 1.2. Golden hour for the memory-verse song: characters stand at y 1000..1015 (x 360..1760),
  // the lyrics pill sits at the bottom centre (y 926..1044), the verse pill at the top (960,110); the Old Oak small on
  // its hill at (1250,700); the camera leans in to (940,790) x1.3.
  function meadow() {
    // (a clear blue zenith over a gold horizon: golden hour that stays bright and clean, never a beige haze)
    let sky = skyRect('se1SkyMd', -400, -200, 3200, 1500, [[0, '#9ccbe0'], [.22, '#bfdde6'], [.4, '#e6e9d6'], [.52, '#f8e3b6'], [.64, '#f8d79f'], [1, '#f5d49e']], 71, 9);
    sky += `<circle cx="1500" cy="420" r="380" fill="url(#stGlow)" opacity=".7"/>` + sun(1500, 420, 62, { col: '#f7d996' });
    const cc = { col: '#fbf0dc', shade: '#efd7b0' };
    sky += cloud(200, 150, 1.1, cc) + cloud(900, 90, .9, cc) + cloud(2050, 170, 1.2, cc) + cloud(2600, 300, .7, cc);
    let land = '';
    const H = c => mx(c, DUSK, .3);
    const h1 = 'M-400 640C200 520 800 560 1200 580C1700 540 2200 520 2800 600V1300H-400Z';
    land += fill(h1, H('#8fb465')) + pat(h1, 'dots', 'd', .05);
    const rr = GEO.R(23);
    for (let i = 0; i < 14; i++) { const x = -360 + i * 230 + rr() * 80; if (x > 1000 && x < 1520) continue; const y = 600 - Math.sin((x + 400) / 3200 * Math.PI) * 40 + rr() * 8; land += tree(x, y + 6, .3 + rr() * .1, { kind: rr() < .5 ? 'lolly' : 'pair', col: H(rr() < .5 ? '#86a95e' : '#6f9550'), trunk: H(PAL.barkDk), seed: i + 3 }); }
    // the oak in sunlit summer greens, warmed at the top where the low sun catches it
    const ec = { tiers: ['#5d8744', '#739c4d', '#8fb45a', mx('#a9c46a', PAL.ochreLit, .25)], under: dk(PAL.mossDk, .4), bark: mx(PAL.wood, PAL.bark, .5), dapple: PAL.honeyLit, leaf: '#6f9550', litTint: '#ffe6b0', acorn: PAL.ochre, cap: PAL.woodDk }, fc = c => mx(c, DUSK, .08);
    land += `<g transform="translate(1250 700) scale(.27)">${oakHero({ C: { tiers: ec.tiers.map(fc), under: fc(ec.under), bark: fc(ec.bark), dapple: ec.dapple, leaf: fc(ec.leaf), litTint: ec.litTint, acorn: fc(ec.acorn), cap: fc(ec.cap) }, simple: true, nofilter: true })}</g>`;
    const h2 = 'M-400 760C300 680 900 720 1300 730C1800 710 2300 690 2800 740V1300H-400Z';
    land += fill(h2, mx(mx('#94b766', PAL.ochreLit, .16), DUSK, .08)) + pat(h2, 'seeds', 'd', .06);
    [[-200, 724, .8, 'cluster'], [120, 712, .62, 'lolly'], [2050, 704, .7, 'pair'], [2350, 716, .86, 'cluster'], [2620, 726, .6, 'lolly']].forEach(([x, y, k, kind], i) => land += tree(x, y, k, { kind, col: mx(i % 2 ? '#6f9550' : '#7fa257', DUSK, .1), trunk: PAL.barkDk, seed: i + 31 }));
    const g0 = mx('#9dc26b', PAL.ochreLit, .2), gd = 'M-400 860C400 830 1400 840 2800 860V1300H-400Z';
    land += fill(gd, g0) + pat(gd, 'seeds', 'd', .08) + clip(gd, fill(rect(-400, 830, 3200, 36), dk(g0, .07)));
    const r = GEO.R(55), fcols = [PAL.coralLit, PAL.ochreLit, PAL.milk, PAL.plumLit, PAL.tealLit];
    for (let i = 0; i < 30; i++) land += tuft(-350 + i * 110, 900 + (i % 4) * 60, 1.3, { col: ['#6f9550', mx('#8fb465', PAL.ochre, .3), '#5f8446'][i % 3], seed: i + 11 });
    for (let i = 0; i < 60; i++) { const x = -350 + r() * 3100, y = 880 + r() * 360, k = 1 + r() * .5; land += stemFlower(x, y, 26 * k, 6 * k, fcols[i % 5]); }
    return STYLE.paint(sky + land, 'paint');
  }
  // SETS.recapStage: BOX_IN, k 1.2. A folk puppet-theatre: the big chalkboard x 240..1680, y 120..740 (dark, the
  // recap writes on it in cream and gold), the SEED RECAP sign at (960,110), the stage floor from y 880 (the cast
  // stands at y 1000..1040).
  function recapStage() {
    const wall = mx(PAL.tealDk, PAL.slate, .3);
    let s = fill(rect(-400, -300, 2800, 1700), wall);
    for (let i = 0; i < 30; i++) s += fill(rect(-400 + i * 100, -300, 40, 1300), dk(wall, .1));
    s += pat(rect(-400, -300, 2800, 1300), 'dots', 'l', .06);
    // the stage floor: honey boards running toward the back wall, a dark skirting
    const fc = mx(PAL.woodLit, PAL.honey, .3);
    s += fill(rect(-400, 880, 2800, 520), fc);
    for (let i = 0; i < 20; i++) { const xa = -400 + i * 160, xb = -600 + i * 190; if (i % 2) s += fill(polyD([[xa, 880], [xa + 160, 880], [xb + 190, 1400], [xb, 1400]]), dk(fc, .06)); s += `<path d="M${xa} 880L${xb} 1400" stroke="${dk(fc, .2)}" stroke-width="3"/>`; }
    s += fill(rect(-400, 866, 2800, 18), PAL.woodDk) + fill(rect(-400, 884, 2800, 16), SHADE, 'opacity=".16"');
    // curtains (rose-terracotta with folds) tied back at the sides, a scalloped valance with the meander
    const cc = mx(PAL.coralDk, PAL.plum, .3);
    const curtain = (x, flip) => {
      const d = 'M0 -300H560C520 120 430 560 330 1100H0Z';
      let g = `<g transform="translate(${x} 0) scale(${flip} 1)">` + fill(d, cc);
      let folds = '';
      for (let i = 0; i < 7; i++) folds += polyD([[i * 80 + 24, -300], [i * 80 + 60, -300], [i * 48 + 38, 1100], [i * 48 + 14, 1100]]);
      g += clip(d, `<path d="${folds}" fill="${dk(cc, .2)}"/>` + `<path d="${folds}" transform="translate(-14 0)" fill="${lit(cc, .12)}" opacity=".5"/>`);
      g += fill('M0 530C160 566 300 566 420 520L430 546C300 594 160 594 0 560Z', PAL.ochre) + circ(420, 534, 16, PAL.ochreDk) + fill('M410 546L404 620H436L430 546Z', PAL.ochre) + fill(rect(400, 614, 40, 10), PAL.ochreDk);
      return g + `</g>`;
    };
    s += curtain(-400, 1) + curtain(2400, -1);
    const vd = 'M-400 -300H2400V-70H-400Z';
    s += fill(vd, cc);
    let sc = ''; for (let x = -400; x < 2400; x += 80) sc += `M${x} -72a40 34 0 0 0 80 0Z`;
    s += `<path d="${sc}" fill="${cc}"/><path d="${sc}" fill="${dk(cc, .2)}" transform="translate(0 6)" opacity=".5"/>` + meander(-400, -200, 2800, 44, { col: PAL.ochreDk, bg: PAL.milk, edge: PAL.ochre, every: 9, knotBg: PAL.honeyLit });
    // the board: a chunky wooden frame, an ochre moulding, the dark chalk face with a few faint smudges
    s += fill(rect(240, 120, 1440, 620), PAL.woodDk) + fill(rect(240, 120, 1440, 10), lit(PAL.woodDk, .2)) + fill(rect(240, 730, 1440, 10), dk(PAL.woodDk, .2)) + fill(rect(258, 138, 1404, 584), PAL.ochre);
    const bdD = rect(270, 150, 1380, 560), bc = mx(PAL.slateDk, PAL.mossDk, .45);
    s += fill(bdD, bc) + fill(rect(270, 150, 1380, 12), SHADE, 'opacity=".3"');
    const rr = GEO.R(9); for (let i = 0; i < 7; i++) s += fill(ellD(360 + rr() * 1200, 220 + rr() * 440, 90 + rr() * 140, 18 + rr() * 22), PAL.milk, 'opacity=".035"');
    s += fill(rect(260, 740, 1400, 18), PAL.wood) + fill(rect(260, 740, 1400, 5), PAL.woodLit);
    // the sign, with acorn finials
    s += acorn(668, 108, .55) + acorn(1252, 108, .55) + signBoard(960, 110, 520, 96, 'SEED RECAP', { size: 54, bg: PAL.milk });
    return STYLE.paint(s, 'paint');
  }
  V2_LATE.push(() => { SETS.pano = pano; SETS.meadow = meadow; SETS.recapStage = recapStage; });
}
