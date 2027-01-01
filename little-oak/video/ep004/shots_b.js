// EP004 shot list, part B: COLD OPEN (c00–c10), TITLE STING (t00–t01), ACT ONE: The Leaf Shawl (a00–a21).
// The frosty wood at dawn: Sammy's triple loop, the snag, the scarf unravelling in one long red line through the trees,
// the giant yarn web and the spider's thumbs-up; Felix's Sparkle Swing 2.0; the COZY SCARF in Turnip's window;
// "Cozy... or SHINY?". The frosty title swoop and the frozen episode card Grandpa thaws one letter at a time. The
// Old Oak: Sammy in his leaf shawl, Hazel's clipboards, Benny's sketchbook, Grandpa and his very long muffler.
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e4) return;      // Episode 4 is drawn in art style 2 only (style 1 shows the base's fallback)
  const E4 = SETS.e4, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mixC = STYLE.mix, lune = STYLE.lune, split = GEO.split;
  const SH = '#3a2117', BROWN = '#5a3420', DEEP = PAL.barkDk;

  // ═════════════ small helpers (style 2: flat planes, no outlines) ═════════════
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  // world point (parallax depth d) → screen, for camera c = [x, y, zoom]
  const scr = (c, wx, wy, d = 1) => [(wx - (c[0] * d + 960 * (1 - d))) * c[2] + 960, (wy - (c[1] * d + 540 * (1 - d))) * c[2] + 540];
  // when a sound effect from the mix lands (falls back to a beat-relative time)
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ring = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
  const tx = (x, y, s, o = {}) => txt(x, y, s, Object.assign({}, o, { stroke: false }));
  const star4 = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  // a printed seal: flat shadow, teal ring, a cream face (o.bg tints it), a ring of ochre seed dots; pops in with k
  function medal(x, y, r, inner, k = 1, o = {}) {
    if (k <= 0) return '';
    const face = o.bg ? mixC(o.bg, PAL.milk, .3) : PAL.milk, T = Math.max(5, r * .085), n = Math.round(r * .36), F = o.frame || PAL.tealDk;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">` + circ(6, 8, r, SH, 'opacity=".2"');
    g += circ(0, 0, r, F) + lune(0, 0, r, r, 315, 135, dk(F, .22)) + circ(0, 0, r - T, face) + lune(0, 0, r - T, r - T, 330, 150, dk(face, .05));
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; g += circ(Math.cos(a) * (r - T - 6.5), Math.sin(a) * (r - T - 6.5), Math.max(1.6, r * .028), o.dots || PAL.ochre); }
    return g + inner + `</g>`;
  }
  // a cream thought cloud: flat shadow, a paper shade band under the scallops, two tail puffs toward (tx, ty) * r
  function thought(x, y, r, inner, k, txx = -.8, tyy = 1.4) {
    if (k <= 0) return '';
    let d = '';
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; d += ring(Math.cos(a) * r * .72, Math.sin(a) * r * .62, r * (.42 + (i % 2) * .08)); }
    d += `M${f1(-r * .8)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(r * 1.6)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(-r * 1.6)} 0`;
    const Pf = [[txx * r * .95, tyy * r * .8, r * .14], [txx * r * 1.25, tyy * r * 1.12, r * .085]];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">`;
    s += `<g transform="translate(8 10)" fill="${SH}" opacity=".18"><path d="${d}"/>${Pf.map(([px, py, pr]) => `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}"/>`).join('')}</g>`;
    Pf.forEach(([px, py, pr]) => { s += circ(px, py, pr, PAL.milk) + lune(px, py, pr, pr, 330, 150, PAL.paper2); });
    s += fl(d, PAL.milk) + split(d, `M${f1(-2 * r)} ${f1(r * .42)}H${f1(2 * r)}V${f1(2 * r)}H${f1(-2 * r)}Z`, PAL.paper2);
    return s + inner + `</g>`;
  }
  // a printed paper pill (teal frame band, cream face, ochre rule), text fitted to o.max
  function pill(x, y, text, size, o = {}) {
    const fam = o.font || 'Nunito', wt = o.weight || 900;
    const sz = o.max ? fitSize(text, o.max, size, fam, wt) : size;
    const w = textW(text, sz, fam, wt) + (o.pad || 60), h = sz * 1.5, r = h / 2, T = Math.max(4.5, Math.min(8, h * .085)), F = o.frame || PAL.tealDk;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(o.k === undefined ? 1 : popScale(o.k))})">`;
    g += fl(rr(-w / 2 + 6, -h / 2 + 8, w, h, r), SH, 'opacity=".22"');
    g += fl(rr(-w / 2, -h / 2, w, h, r), dk(F, .24)) + fl(rr(-w / 2, -h / 2, w, h - T * .9, r), F);
    g += fl(rr(-w / 2 + T, -h / 2 + T, w - 2 * T, h - 2 * T, r - T), o.face || PAL.milk) + `<path d="${rr(-w / 2 + T - 1, -h / 2 + T - 1, w - 2 * T + 2, h - 2 * T + 2, r - T + 1)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return g + tx(0, sz * .34, text, { size: sz, font: fam, weight: wt, fill: o.fill || BROWN }) + `</g>`;
  }
  // lettering printed without an outline: a darker offset print underneath, then the colour
  const print = (x, y, s, o, under = DEEP, off = (o.size || 48) * .05) => tx(x + off, y + off * 1.3, s, Object.assign({}, o, { fill: under })) + tx(x, y, s, o);
  // Catmull-Rom through timed keys [[t, x, y], ...] → [x, y]
  function spline(t, K) {
    if (t <= K[0][0]) return [K[0][1], K[0][2]];
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)];
    const u = clamp((t - b[0]) / (c[0] - b[0])), u2 = u * u, u3 = u2 * u;
    const cr = (p0, p1, p2, p3) => .5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
    return [cr(a[1], b[1], c[1], d[1]), cr(a[2], b[2], c[2], d[2])];
  }

  // ═════════════ THE FROSTY WOOD ═════════════
  const WD = E4.at.wood;                                   // trunks, branch (top y 640), spiderWeb, cart (2860,1110,.62)
  const BR = WD.branch;                                    // Sammy lands at (3120, 640)
  const CART = { x: WD.cart[0], y: WD.cart[1], s: WD.cart[2] };
  const FELIX = { x: 2545, y: 1112, s: 1.0 };
  // the yarn trail: E4.YARN's waypoints, but it starts where the thread snags on a twig poking out of the first trunk
  // (the engine's first waypoint sits off in the foreground trunk); wrap bands round each trunk it passes
  const S0 = [44, 322];
  const YW = [S0].concat(E4.YARN.slice(1));
  const YWRAP = { 1: 120, 3: 140, 5: 128, 7: 150, 9: 132, 11: 160 };
  const YLn = [0]; for (let i = 1; i < YW.length; i++) YLn.push(YLn[i - 1] + Math.hypot(YW[i][0] - YW[i - 1][0], YW[i][1] - YW[i - 1][1]));
  const YTOT = YLn[YLn.length - 1];
  function yarnAt(p) {
    const L = clamp(p) * YTOT; let i = 1; while (i < YLn.length - 1 && YLn[i] < L) i++;
    const u = (L - YLn[i - 1]) / (YLn[i] - YLn[i - 1] || 1), a = YW[i - 1], b = YW[i];
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  }
  const yStroke = (d, w = 1) => d ? `<path d="${d}" stroke="${PAL.vermDk}" stroke-width="${f1(6.5 * w)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${PAL.verm}" stroke-width="${f1(4 * w)}" fill="none" stroke-linecap="round"/><path d="${d}" transform="translate(-1 -1.4)" stroke="${PAL.vermLit}" stroke-width="${f1(1.4 * w)}" fill="none" opacity=".8" stroke-linecap="round"/>` : '';
  // the red line drawn to fraction p of the trail (o.end pins the live end to Sammy's neck), o.web the cross-strands,
  // o.twang 0..1 a vibration along the newest segment (the snag)
  function yarn(t, p, o = {}) {
    const L = clamp(p) * YTOT, sw = o.sway === undefined ? .5 : o.sway;
    let d = '', wraps = '';
    for (let i = 1; i < YW.length; i++) {
      const a = YW[i - 1], b = YW[i];
      if (YLn[i - 1] >= L && !(i === 1 && o.end)) break;
      const done = YLn[i] <= L;
      const uu = clamp((L - YLn[i - 1]) / (YLn[i] - YLn[i - 1]));
      let e = done ? b : [lerp(a[0], b[0], uu), lerp(a[1], b[1], uu)];
      if (!done && o.end) e = o.end;
      const len = Math.hypot(e[0] - a[0], e[1] - a[1]);
      let sag = (done ? .12 : .03) * len + Math.sin(t * 1.3 + i) * 6 * sw;
      if (!done && o.twang) sag += Math.sin(t * 46) * 26 * o.twang;
      d += `M${f1(a[0])} ${f1(a[1])}Q${f1((a[0] + e[0]) / 2)} ${f1((a[1] + e[1]) / 2 + sag)} ${f1(e[0])} ${f1(e[1])}`;
      if (YWRAP[i] && done) { const w = YWRAP[i] * .62; wraps += `M${f1(b[0] - w)} ${f1(b[1] - 8)}Q${f1(b[0])} ${f1(b[1] + 10)} ${f1(b[0] + w)} ${f1(b[1] - 8)}M${f1(b[0] - w)} ${f1(b[1] + 6)}Q${f1(b[0])} ${f1(b[1] + 24)} ${f1(b[0] + w)} ${f1(b[1] + 6)}`; }
      if (!done) break;
    }
    let s = yStroke(wraps, .9) + yStroke(d);
    const wb = clamp(o.web || 0);
    if (wb > 0) {
      const X = [[1, 4], [3, 6], [5, 8], [7, 10], [9, 12], [2, 5], [4, 7], [6, 9], [8, 11], [1, 3], [3, 5], [5, 7], [7, 9], [9, 11]];
      let w = '';
      X.forEach(([i, j], n) => { const a = clamp(wb * X.length - n); if (a <= 0) return; const A = YW[i], B = YW[j], e = [lerp(A[0], B[0], a), lerp(A[1], B[1], a)], len = Math.hypot(e[0] - A[0], e[1] - A[1]); w += `M${f1(A[0])} ${f1(A[1])}Q${f1((A[0] + e[0]) / 2)} ${f1((A[1] + e[1]) / 2 + len * .1 + Math.sin(t + n) * 4 * sw)} ${f1(e[0])} ${f1(e[1])}`; });
      s = yStroke(w, .8) + s;
    }
    return s;
  }
  // the twig that catches the thread: it pokes out of the left side of the first trunk (x 160), frosted on top
  function twig(t, snagged) {
    const bc = PAL.woodDk, bl = '#9a6a44';
    let s = `<path d="M104 356Q72 336 34 316L32 321Q68 343 104 366Z" fill="${bc}"/><path d="M104 356Q72 336 34 316L33.6 318.4Q70 339 104 359Z" fill="${bl}"/>`;
    s += `<path d="M70 337q-4 -16 -18 -24" stroke="${bc}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M103 355Q72 335 35 315" stroke="#eef2ef" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/>`;
    s += GEO.leaf(50, 310, .7, -150 + Math.sin(t * 2) * 6, mixC(PAL.ochre, '#dfe6e4', .35)) + star4(46, 306, 4, PAL.milk, .8);
    if (snagged) s += `<path d="M38 318q6 -8 12 0q-6 9 -12 0Z" fill="none" stroke="${PAL.verm}" stroke-width="3"/>`;
    return s;
  }
  // drifting frost motes close to the lens (a foreground parallax layer for depth)
  function lensFrost(t, c) {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const ph = (t * .05 + hash(i * 5.3)) % 1, x = -300 + hash(i * 2.2) * 4400 + Math.sin(t * .6 + i) * 60, y = lerp(-200, 1300, ph);
      s += circ(x, y, 5 + hash(i * 9.1) * 6, PAL.milk, `opacity="${f2(.35 * Math.sin(ph * Math.PI))}"`);
    }
    return world(c, [[1.4, s]]);
  }
  // the whole wood: o.behind is drawn behind the trunks (Sammy passing behind a trunk), o.inner in front of them,
  // o.over in front of the front plate
  function wood(t, c, o = {}) {
    return world(c, [[1, P('e4_wood_back') + (o.behind || '') + P('e4_wood_mid') + E4.woodLive(t) + (o.inner || '') + P('e4_wood_front') + (o.over || '')]]) + (o.lens === false ? '' : lensFrost(t, c));
  }

  // ───────── Sammy's flight (a pure function of time, so every cold-open cut agrees) ─────────
  const SNAG = S('c02');                                   // the snag (e4_snag at the start of c02)
  const LOOP0 = sfxAt('swish', S('c01'), S('c01') + 3.6);  // "Triple loop-de—": the loop starts on the swish
  const LAND = sfxAt('e4_land', S('c04'), S('c04') + .2);  // lands on the branch
  const TRAIL1 = LAND - .26;                               // reaches the end of the trail
  const LOOP_R = 95, LOOP_C = [S0[0], S0[1] + LOOP_R];      // the loop's top is the snag point
  // the scarf root in world space (the same maths as CH.sammy.e4Neck, which a later engine wrapper of CH.sammy hides)
  function neckOf(o) {
    const t = o.t || 0, fly = o.pose === 'fly' || o.pose === 'hover', bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5, s = o.s || 1, f = o.f || 1;
    const lx = -14 * f * s * (o.sx || 1), ly = (-76 + bob) * s * (o.sy || 1), a = (o.rot || 0) * Math.PI / 180;
    return [(o.x || 0) + lx * Math.cos(a) - ly * Math.sin(a), (o.y || 0) + lx * Math.sin(a) + ly * Math.cos(a)];
  }
  // feet position that puts the scarf root (CH.sammy.e4Neck) at world point (nx, ny) for a flying Sammy
  function feetFor(nx, ny, t, f, rot, sy = 1) {
    const bob = Math.sin(t * 9) * 4, lx = -14 * f, ly = (-76 + bob) * sy, a = rot * Math.PI / 180;
    return [nx - (lx * Math.cos(a) - ly * Math.sin(a)), ny - (lx * Math.sin(a) + ly * Math.cos(a))];
  }
  const LOOPFEET = [LOOP_C[0] - 14, LOOP_C[1] + LOOP_R + 76];
  const PRE = [[S('c00') - .3, 2420, 380], [S('c00') + 1.3, 1420, 560], [W('c01', 'best') - .45, 980, 410], [W('c01', 'watch') - .5, 560, 560], [W('c01', 'watch') + .35, 170, 600], [LOOP0, LOOPFEET[0], LOOPFEET[1]], [LOOP0 + .3, LOOPFEET[0] - 120, LOOPFEET[1] - 30]];
  const trailP = t => { const u = clamp((t - SNAG) / (TRAIL1 - SNAG)); return .72 * u + .28 * Ease.sine(u); };
  const unravelAt = t => t < SNAG ? 0 : t < W('c03', 'breezy') ? .8 * prog(t, SNAG + .1, W('c03', 'breezy') - .3, Ease.sine) : .8 + .2 * prog(t, W('c03', 'breezy'), W('c03', 'breezy') + .35);
  const loopDeg = t => 90 + 540 * prog(t, LOOP0, SNAG, u => .85 * u + .15 * Ease.sine(u));
  // position of Sammy's feet, facing, rotation and vertical flip at time t (for t < LAND)
  function flyPos(t) {
    if (t < LOOP0) {
      const [x, y] = spline(t, PRE), [x2, y2] = spline(t + .04, PRE);
      let rot = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 180; while (rot > 180) rot -= 360; while (rot < -180) rot += 360;
      return { x, y, f: -1, rot: clamp(rot, -28, 28) * (1 - prog(t, LOOP0 - .4, LOOP0, Ease.io)), sy: 1 };
    }
    if (t < SNAG) {
      // one and a half inside loops (a left-flyer loops clockwise on screen), head toward the loop's centre, breaking
      // off at the top, upside down and heading right
      const thD = loopDeg(t), th = thD * Math.PI / 180;
      const nx = LOOP_C[0] + LOOP_R * Math.cos(th), ny = LOOP_C[1] + LOOP_R * Math.sin(th), rot = thD - 90;
      const [x, y] = feetFor(nx, ny, t, -1, rot);
      return { x, y, f: -1, rot, sy: 1 };
    }
    // along the trail, heading right; a quick roll upright right after the snag (upside-down facing left is the same
    // drawing as facing right flipped vertically, so the roll is sy -1 → 1)
    const p = trailP(t), [nx, ny] = yarnAt(p), [nx2, ny2] = yarnAt(Math.min(1, p + .006));
    const a = Math.atan2(ny2 - ny, nx2 - nx) * 180 / Math.PI;
    const roll = prog(t, SNAG + .05, SNAG + .4, Ease.io);
    let sy = -Math.cos(roll * Math.PI); if (Math.abs(sy) < .1) sy = sy < 0 ? -.1 : .1;
    const rot = clamp(a, -24, 24) * roll;
    const [x, y] = feetFor(nx, ny, t, 1, rot, sy);
    return { x, y, f: 1, rot, sy, trail: true };
  }
  // the options for Sammy in the cold open flight (and the landing)
  function coSammy(t, extra = {}) {
    const un = unravelAt(t);
    if (t < LAND) {
      const q = flyPos(t);
      const mood = t < S('c01') ? 'excited' : t < SNAG ? (t > W('c01', 'watch') - .2 ? 'excited' : 'joy') : t < S('c03') ? 'excited' : t < W('c03', 'why') - .1 ? 'happy' : t < W('c03', 'breezy') - .2 ? 'wonder' : 'worried';
      const look = t < SNAG ? [.8, 0] : t < W('c03', 'why') - .1 ? [.9, 0] : t < W('c03', 'breezy') - .1 ? [-.8, .6] : [-.6, .9];
      const lnd = prog(t, TRAIL1, LAND, Ease.io);
      let x = q.x, y = q.y, rot = q.rot;
      if (t > TRAIL1) { x = lerp(q.x, BR.sammy[0], lnd); y = lerp(q.y, BR.sammy[1], lnd); rot = lerp(rot, 0, lnd); }
      return Object.assign({ x, y, s: 1, f: q.f, rot, sy: q.sy, pose: 'fly', mood, look, unravel: un, wind: t < SNAG ? .95 : .9, flapRate: t > TRAIL1 ? 30 : 22, _q: q }, extra);
    }
    return Object.assign({ x: BR.sammy[0], y: BR.sammy[1], s: 1, f: 1, pose: 'stand', unravel: 1, knot: true }, extra);
  }
  // is Sammy passing behind a trunk he is wrapping? (the yarn winds round each trunk on its way)
  function behindTrunk(o) {
    if (o.pose !== 'fly' || !o._q || !o._q.trail) return false;
    for (const k in YWRAP) { const [tx0, ty0] = YW[k]; if (Math.abs(o.x - 14 - tx0) < YWRAP[k] * .42 && Math.abs(o.y - 76 - ty0) < 90) return true; }
    return false;
  }
  function sammyFly(t, extra) {
    const o = coSammy(t, extra);
    const svg = A('sammy', t, o);
    const neck = neckOf(Object.assign({ t }, o));
    return { o, svg, neck, behind: behindTrunk(o) };
  }
  // the wood with Sammy and his trail (t < LAND)
  function flightScene(t, c, o = {}) {
    const q = sammyFly(t);
    const p = t < SNAG ? 0 : trailP(t);
    const trail = t < SNAG ? '' : yarn(t, p, { end: q.neck, twang: env(t, SNAG, SNAG + .7, .02, .6), sway: .4 });
    const tw = twig(t, t >= SNAG);
    const inner = q.behind ? trail : trail + q.svg;
    return wood(t, c, { behind: q.behind ? q.svg : '', inner: tw + inner + (o.over || '') });
  }

  // ═════════════ COLD OPEN ═════════════
  // c00–c01: frosty dawn. Sammy zooms in between the trunks (right to left), "Wheee!", "Watch this!", the loops
  trans(S('c00'), 'dip', 1.6, { col: '#f3f1ec' });
  cut(S('c00'), t => {
    const c = camKF(t, [[S('c00'), [1250, 515, 1.0]], [W('c01', 'best'), [1000, 500, 1.02]], [W('c01', 'watch'), [700, 478, 1.07]], [SNAG, [560, 462, 1.1]]]);
    let over = '';
    // the whoosh lines of the loop (soft cream arcs, no flashing)
    const lp = env(t, LOOP0 - .05, SNAG + .2, .15, .25);
    if (lp > 0) {
      const th0 = loopDeg(t) - 150, th1 = th0 + 125;
      const P0 = [LOOP_C[0] + (LOOP_R + 48) * Math.cos(th0 * Math.PI / 180), LOOP_C[1] + (LOOP_R + 48) * Math.sin(th0 * Math.PI / 180)], P1 = [LOOP_C[0] + (LOOP_R + 48) * Math.cos(th1 * Math.PI / 180), LOOP_C[1] + (LOOP_R + 48) * Math.sin(th1 * Math.PI / 180)];
      over += `<path d="M${f1(P0[0])} ${f1(P0[1])}A${LOOP_R + 48} ${LOOP_R + 48} 0 0 1 ${f1(P1[0])} ${f1(P1[1])}" stroke="${PAL.milk}" stroke-width="7" fill="none" stroke-linecap="round" opacity="${f2(.6 * lp)}"/>`;
    }
    return flightScene(t, c, { over });
  });
  // c02–c03 (first half): the snag. The thread catches, twangs, and Sammy zooms on, the scarf unravelling behind him
  // in one long red line, winding round each trunk
  cut(SNAG, t => {
    const q = coSammy(Math.max(t - .3, SNAG));
    const zoom = lerp(1.55, 1.04, prog(t, SNAG + .35, SNAG + 2.2, Ease.io));
    const cx = Math.max(-400 + 960 / zoom + 10, lerp(250, q.x + 160, prog(t, SNAG + .15, SNAG + 1.6, Ease.io)));
    const cy = lerp(378, 448, prog(t, SNAG, SNAG + 2, Ease.io));
    return flightScene(t, [cx, cy, zoom]);
  });
  // c03: "—loop? Why do I feel... breezy?" closer, tracking; he looks back at his neck
  cut(S('c03'), t => {
    const q = coSammy(t - .22), q2 = coSammy(t - .9);
    const z = lerp(1.32, 1.5, prog(t, S('c03'), S('c04'), Ease.io));
    const cx = q.x + 90, cy = clamp(lerp(500, (q.y + q2.y) / 2 - 60, .45), 540 / z - 300 + 8, 1400 - 540 / z - 8);
    return flightScene(t, [cx, cy, z]);
  });
  // c04: he lands on the branch; a cold gust; only a tiny knot of red yarn is left round his neck
  const webGrow = t => prog(t, LAND + .2, S('c04') + 2.6, Ease.io);
  function branchScene(t, c, o = {}) {
    let inner = yarn(t, 1, { web: o.web === undefined ? webGrow(t) : o.web, sway: .5 + .5 * env(t, S('c04') + .6, S('c04') + 3, .4, 1) }) + twig(t, true);
    inner += o.under || '';
    if (o.sammy !== false) inner += o.sammySvg || '';
    inner += o.inner || '';
    return wood(t, c, { inner, over: o.over || '', lens: o.lens });
  }
  cut(LAND - .33, t => {
    const c = camKF(t, [[LAND - .33, [3070, 560, 2.05]], [LAND + .3, [3085, 572, 2.1]], [S('c04') + 2.7, [3105, 585, 2.24]]]);
    let sv;
    if (t < LAND) sv = sammyFly(t).svg;
    else {
      const a = t - LAND, sq = Math.exp(-a * 7) * Math.sin(a * 22) * .14;
      const gust = sfxAt('e4_wind', S('c04'), S('c04') + .8);
      const touch = t > gust + .55;
      sv = A('sammy', t, { x: BR.sammy[0], y: BR.sammy[1], s: 1, f: 1, sx: 1 + sq, sy: 1 - sq, pose: touch ? 'think' : 'stand', knot: true, shiver: prog(t, gust, gust + .6), mood: t < gust ? 'happy' : 'worried', look: touch ? [.25, .95] : t > gust ? [.6, .3] : [.5, 0], breath: prog(t, gust, gust + 1) });
    }
    return branchScene(t, c, { sammySvg: sv });
  });
  // c04 (second half): pull back. A giant red web of yarn stretches across half the forest. A small spider lets
  // itself down on a silk line in front of us, looks at it... and gives a silent, impressed thumbs-up
  const popAt = sfxAt('pop', S('c04'), S('c04') + 5);
  cut(S('c04') + 2.62, t => {
    const t0 = S('c04') + 2.62;
    const c = camKF(t, [[t0, [2900, 598, 1.22]], [t0 + .25, [2870, 596, 1.16]], [t0 + 2.2, [1800, 556, .642]], [En('c04') + .5, [1790, 554, .645]]]);
    const sv = A('sammy', t, { x: BR.sammy[0], y: BR.sammy[1], s: 1, f: 1, pose: 'stand', knot: true, shiver: .8, mood: 'worried', look: [-.9, .1], breath: 1 });
    let s = branchScene(t, c, { sammySvg: sv, web: 1 });
    // the spider (screen space, close to the lens)
    const dn = prog(t, t0 + 1.0, t0 + 1.75, Ease.out), bo = t > t0 + 1.75 ? Math.sin((t - t0 - 1.75) * 9) * 10 * Math.exp(-(t - t0 - 1.75) * 3) : 0;
    const sy = lerp(-160, 400, dn) + bo;
    const th = prog(t, popAt - .22, popAt + .1, Ease.back);
    if (dn > 0) s += CH.spider({ x: 300, y: sy, s: 4.6, f: 1, t, dangle: 200, mood: t > t0 + 1.9 ? 'wow' : 'happy', look: t > t0 + 1.6 ? [.9, .25] : [.2, -.4], thumb: th, blink: t < popAt - .5 ? blinkOf('spider', t) : 0, rot: Math.sin(t * 1.3) * 3 });
    return s;
  });
  // c05: "B-b-b-brrr. Okay. That's a problem." Frost creeps over his cap; teeth chattering; then to us, deadpan
  cut(S('c05'), t => {
    const c = camKF(t, [[S('c05'), [3112, 560, 2.55]], [W('c05', 'okay'), [3116, 556, 2.72]], [En('c05') + .5, [3118, 552, 2.82]]]);
    const brr = t < W('c05', 'okay') - .25, dead = t > W('c05', 'okay') - .1;
    const sv = A('sammy', t, { x: BR.sammy[0], y: BR.sammy[1], s: 1, f: 1, pose: 'stand', knot: true, shiver: brr ? 1 : .35, frost: prog(t, S('c05'), W('c05', 'okay'), Ease.sine) * .85, breath: 1, mood: dead ? 'sad' : 'worried', lid: dead ? .42 : 0, look: dead ? [.05, .05] : [.4, .2], tilt: dead ? -4 : 0 });
    return branchScene(t, c, { sammySvg: sv, web: 1 });
  });
  // c06–c07 (first line): a jaunty kazoo fanfare: below, Felix pops up beside his tinsel-draped cart.
  // "Somebody looks like he needs a little SPARKLE!"
  const KAZOO = sfxAt('e4_kazoo', S('c06'), S('c06') + .1);
  const SPARK1 = W('c07', 'sparkle');
  const swingSpinAt = t => { const a = W('c07', 'sparkle', 1) - .1; return t < a ? Math.sin(t * .8) * .25 : (t - a) * 7 * Math.exp(-(t - a) * .55) + Math.sin(t * .8) * .25; };
  function felixO(t) {
    const up = prog(t, KAZOO - .05, KAZOO + .5, Ease.back);
    let pose = 'present', mood = 'sly', look = [.7, -.9], tilt = 0;
    if (t < KAZOO + .6) { pose = 'shrug'; mood = 'sly'; look = [.6, -.7]; }
    else if (t < S('c07')) { pose = 'present'; look = [.75, -1]; }
    else if (t < SPARK1 - .2) { pose = 'point'; look = [.7, -1]; tilt = -4; }
    else if (t < W('c07', 'sparkle', 1) - .2) { pose = 'spin'; look = [.5, -.8]; }
    else if (t < W('c07', 'new') - .1) { pose = 'present'; look = [1, -.2]; }
    else if (t < W('c07', 'fewer') - .3) { pose = 'flip'; look = [.6, -.3]; }
    else if (t < W('c07', 'still') - .1) { pose = 'rub'; look = [.4, -.6]; }
    else { pose = 'point'; look = [.5, -.9]; mood = 'sly'; }
    return { x: FELIX.x, y: lerp(FELIX.y + 420, FELIX.y, up), s: FELIX.s, f: 1, pose, mood, look, tilt, hatTip: t > S('c07') && t < W('c07', 'somebody') + .9 ? 1 : 0 };
  }
  // Sammy on the branch while Felix pitches: he turns to look down at the cart and the glittering swing
  function sammyBranchO(t) {
    const turn = KAZOO + .15;
    const f = t < turn ? 1 : -1;
    const hop = env(t, turn - .05, turn + .3, .12, .16);
    const wow = t > W('c07', 'sparkle', 1) - .2;
    return { x: BR.sammy[0], y: BR.sammy[1] - hop * 14, s: 1, f, pose: 'stand', knot: true, shiver: wow ? .25 : .5, frost: .85, breath: 1, mood: t < turn ? 'worried' : wow ? 'wonder' : 'happy', sparkle: wow, look: t < turn ? [.3, .6] : [.75, .85] };
  }
  function cartSvg(t) { return PROP.tinselCart({ x: CART.x, y: CART.y, s: CART.s, t, swingSpin: swingSpinAt(t) }); }
  function felixScene(t, c, o = {}) {
    const fo = felixO(t);
    let inner = (o.felixBehind ? A('felix', t, fo) : '') + cartSvg(t) + (o.felixBehind ? '' : A('felix', t, fo));
    // a burst of glitter round the swing on "SPARKLE!"
    const sw = [CART.x + 70 * CART.s, CART.y - 440 * CART.s];
    inner += FX.sparkles(t, sw[0], sw[1], 130, 7, 41) + (t > SPARK1 - .1 ? FX.sparkles(t * 1.3, sw[0], sw[1], 190 * env(t, SPARK1 - .1, SPARK1 + 1.6, .2, .8), 9, 43) : '');
    return branchScene(t, c, { sammySvg: A('sammy', t, sammyBranchO(t)), web: 1, inner, lens: false });
  }
  cut(S('c06') - .1, t => {
    const c = camKF(t, [[S('c06') - .1, [2850, 842, 1.24]], [KAZOO + .6, [2835, 850, 1.27]], [SPARK1 + .8, [2810, 862, 1.33]]]);
    return felixScene(t, c);
  });
  // c07: "Sparkle Swing 2.0! New! Improved! Fifty percent fewer sticks! Still only ONE coin!"
  cut(SPARK1 + .82, t => {
    const a = SPARK1 + .82;
    const c = camKF(t, [[a, [2720, 905, 1.62]], [W('c07', 'fewer'), [2712, 910, 1.7]], [En('c07') + .4, [2700, 905, 1.76]]]);
    let s = felixScene(t, c);
    // New! / Improved! : small honey stars pop off the swing
    const sw = scr(c, CART.x + 70 * CART.s, CART.y - 450 * CART.s);
    [['new', -150, -40], ['improved', 150, -80]].forEach(([w, dx, dy], i) => { const k = env(t, W('c07', w) - .05, W('c07', w) + .8, .12, .3); if (k > 0) s += star4(sw[0] + dx * k, sw[1] + dy * k - 30, 26 * k, i ? PAL.goldLit : PAL.milk, k); });
    // "ONE coin!": a coin pops above Felix's raised paw and winks
    const ck = prog(t, W('c07', 'one') - .15, W('c07', 'one') + .3, Ease.back) * (1 - prog(t, En('c07') + .25, En('c07') + .45));
    if (ck > 0) { const [px, py] = scr(c, FELIX.x + 104 * FELIX.s, FELIX.y - 236 * FELIX.s); s += `<g transform="translate(${f1(px)} ${f1(py - 40 * ck)}) scale(${f2(ck)})">${STYLE.coin(0, 0, 34, { glow: .8, spin: (t - W('c07', 'one')) * 3 })}</g>` + (ck > .9 ? star4(px + 30, py - 76, 12 * env(t, W('c07', 'one') + .3, W('c07', 'one') + .9, .1, .3), PAL.milk) : ''); }
    return s;
  });
  // c08: Sammy looks at the glittering swing... then down the lane
  const LANE = W('c09', 'one') - 3.0;
  cut(S('c08') - .06, t => {
    const c = camKF(t, [[S('c08') - .06, [3070, 618, 2.2]], [LANE, [3090, 606, 2.32]]]);
    const turn = S('c08') + 1.45;
    const o = sammyBranchO(t);
    Object.assign(o, { shiver: .3, mood: t < turn ? 'wonder' : 'happy', sparkle: t < turn, look: t < turn ? [.8, .85] : [-.95, .12], tilt: t < turn ? 6 : -3 });
    let s = branchScene(t, c, { sammySvg: A('sammy', t, o), web: 1, lens: false });
    // glints rise from the swing below (reflected in his eyes)
    s += FX.sparkles(t, 380, 1010, 220, 8, 47, PAL.goldLit) + FX.sparkles(t * .8, 260, 940, 160, 5, 49);
    return s;
  });
  // the lane leads to Turnip's Trading Post: the fluffy red scarf in the window, under COZY SCARF · 1 COIN
  function postScene(t, c, o = {}) {
    let s = world(c, [[.6, P('post_back_fr')], [1, P('post_mid_fr') + E4.postScarf(t, { sold: 0 }) + E4.frostLive(t, { x0: -200, x1: 2600, y0: 880, y1: 1060 }) + P('post_front_fr')]]);
    // a cold gust: frost streaks drift across
    const g = o.gust || 0;
    if (g > 0) for (let i = 0; i < 14; i++) { const ph = (t * .55 + hash(i * 3.7)) % 1, y = 80 + hash(i * 1.3) * 900, x = lerp(-200, 2200, ph); s += `<path d="M${f1(x)} ${f1(y)}q60 -8 130 0" stroke="${PAL.milk}" stroke-width="${f1(2 + hash(i) * 3)}" fill="none" stroke-linecap="round" opacity="${f2(g * .45 * Math.sin(ph * Math.PI))}"/>`; }
    return s;
  }
  cut(LANE, t => {
    const c = camKF(t, [[LANE, [1180, 560, .78]], [LANE + .5, [1200, 556, .82]], [W('c09', 'one') - .05, [1490, 516, 2.15]]]);
    return postScene(t, c, { gust: env(t, LANE, W('c09', 'one'), .5, .8) });
  });
  // c09: to us, teeth chattering: "One coin. Two choices. A cozy scarf... or the shiniest swing in Little Oak?"
  const COZY = W('c09', 'cozy'), SHINY = W('c09', 'shiniest');
  const cozyMedal = (t, r) => `<g transform="translate(0 ${f1(-r * .6)})">${PROP.scarf(0, 0, r / 150, { kind: 'cozy', t })}</g>` + star4(-r * .5, -r * .35, r * .07, PAL.milk, .8) + star4(r * .45, r * .3, r * .05, PAL.milk, .7);
  const shinyMedal = (t, r) => PROP.swing2(0, r * .6, r / 190, { t, spin: Math.sin(t * .9) * .5, tag: false }) + FX.sparkles(t, 0, -r * .1, r * .75, 6, 53);
  function choiceMedals(t, k1, k2, o = {}) {
    const r = o.r || 150, y = o.y || 420;
    let s = '';
    if (k1 > 0) s += medal(o.x1 || 420, y + Math.sin(t * 1.6) * 5, r, cozyMedal(t, r * .86), k1, { bg: '#d6e6ea', frame: PAL.slate, dots: PAL.milk });
    if (k2 > 0) s += medal(o.x2 || 1500, y + Math.sin(t * 1.6 + 1.5) * 5, r, shinyMedal(t, r * .86), k2, { bg: '#3e2d55', frame: PAL.plumDk, dots: PAL.goldLit });
    return s;
  }
  function sammyToUs(t) {
    const sp = talking('SAMMY', t);
    const lk = t < COZY - .2 ? [.1, .05] : t < W('c09', 'or') - .05 ? [-.85, -.2] : t < SHINY - .1 ? [.1, 0] : t < S('c10') ? [.9, -.2] : [.05, .05];
    return { x: BR.sammy[0], y: BR.sammy[1], s: 1, f: 1, pose: 'hold', lift: t < W('c09', 'two') - .1 ? lerp(.3, 1, prog(t, S('c09') - .3, S('c09') + .25)) : .9, coinGlow: env(t, S('c09'), W('c09', 'two'), .2, .4) * .9, knot: true, shiver: sp ? .35 : .8, frost: .85, breath: 1, mood: t < COZY - .2 ? 'worried' : t < W('c09', 'or') ? 'happy' : t < S('c10') ? 'wonder' : 'think', sparkle: t > SHINY - .1 && t < S('c10'), look: lk, tilt: t > COZY && t < W('c09', 'or') ? -6 : t > SHINY && t < S('c10') ? 5 : 0 };
  }
  cut(S('c09') - .12, t => {
    const c = camKF(t, [[S('c09') - .12, [3124, 556, 2.34]], [En('c09'), [3124, 548, 2.46]]]);
    let s = branchScene(t, c, { sammySvg: A('sammy', t, sammyToUs(t)), web: 1, lens: false });
    // "One coin": a soft glint on the coin; "Two choices": the two choices bloom either side of him
    const k1 = prog(t, COZY - .15, COZY + .35, Ease.lin), k2 = prog(t, SHINY - .15, SHINY + .35, Ease.lin);
    s += choiceMedals(t, k1, k2);
    return s;
  });
  // c10: the viewer pause. "Cozy... or SHINY?" (the frosty scarf on one side, the glittering swing on the other)
  cut(S('c10') - .12, t => {
    const c = camKF(t, [[S('c10') - .12, [3124, 548, 2.46]], [En('c10'), [3124, 552, 2.5]]]);
    let s = branchScene(t, c, { sammySvg: A('sammy', t, sammyToUs(t)), web: 1, lens: false });
    const k = prog(t, S('c10') - .1, S('c10') + .35, Ease.io);
    s += choiceMedals(t, 1, 1, { y: lerp(420, 560, k), r: lerp(150, 170, k), x1: lerp(420, 360, k), x2: lerp(1500, 1560, k) });
    const fr = clamp((t - S('c10')) / (En('c10') - S('c10')));
    s += FX.think(960, 222, B('c10').prompt, prog(t, S('c10') - .1, S('c10') + .3, Ease.lin), fr);
    return s;
  });

  // ═════════════ TITLE STING ═════════════
  // the sing-along line: milk lettering on a deep-brown band with an inset ochre rule
  function lyric(x, y, l, size) {
    const w = textW(l, size, 'Nunito', 900) + 72, h = size * 1.42, y0 = y - size * .34 - h / 2;
    return fl(rr(x - w / 2, y0, w, h, h / 2), DEEP, 'opacity=".84"') + `<path d="${rr(x - w / 2 + 6, y0 + 6, w - 12, h - 12, h / 2 - 6)}" fill="none" stroke="${PAL.ochre}" stroke-width="2" opacity=".75"/>` + tx(x, y, l, { size, font: 'Nunito', weight: 900, fill: PAL.milk });
  }
  // a title letter in folk wood type (honey face, upper part lit, deep-brown extrusion, an oak sprig on top), with a cap of
  // snow on its top edge and icicles under it: this is a frosty morning
  function letter(ch, sz, frost = 1) {
    const id = uid('bTL'), T = (dx, dy, c) => txt(dx, dy, ch, { size: sz, fill: c, stroke: c, sw: sz * .05, shadow: false });
    let s = T(sz * .045, sz * .06, DEEP) + T(sz * .03, sz * .04, DEEP) + T(sz * .015, sz * .02, DEEP) + T(0, 0, PAL.honey);
    s += `<clipPath id="${id}"><rect x="${-sz}" y="${-sz * 1.2}" width="${2 * sz}" height="${f1(sz * .95)}"/></clipPath><g clip-path="url(#${id})">${T(0, 0, PAL.honeyLit)}</g>`;
    if (frost > 0) {
      const id2 = uid('bTS');
      let d = `M${-sz} ${-sz * 1.2}H${sz}V${f1(-sz * .64)}`;
      for (let i = 0; i < 6; i++) d += `Q${f1(sz - (i + .5) * sz / 3)} ${f1(-sz * (i % 2 ? .6 : .67))} ${f1(sz - (i + 1) * sz / 3)} ${f1(-sz * .64)}`;
      s += `<clipPath id="${id2}"><path d="${d}Z"/></clipPath><g clip-path="url(#${id2})" opacity="${f2(frost)}">${T(0, -2, '#f3f6f3')}</g>`;
      const w = textW(ch, sz, 'Fraunces', 900);
      for (let j = 0; j < 2; j++) { const ix = (j ? .18 : -.2) * w, L = sz * (.1 + .08 * hash(ch.charCodeAt(0) + j)); s += `<path d="M${f1(ix - 5)} ${f1(sz * .03)}L${f1(ix + 5)} ${f1(sz * .03)}L${f1(ix)} ${f1(sz * .03 + L * frost)}Z" fill="#e4f0f1"/>`; }
    }
    return s + GEO.leaf(-15, -153, .5, -40, PAL.sage) + GEO.leaf(9, -152, .46, 45, PAL.moss);
  }
  // drifting snowflakes (screen space, soft and slow)
  function snow(t, n = 16, op = .7) {
    let s = '';
    for (let i = 0; i < n; i++) { const ph = (t * (.06 + hash(i * 1.7) * .05) + hash(i * 5.3)) % 1, x = hash(i * 2.9) * 1920 + Math.sin(t * .9 + i) * 40, y = lerp(-40, 1120, ph); s += circ(x, y, 3 + hash(i * 8.1) * 5, PAL.milk, `opacity="${f2(op * Math.sin(ph * Math.PI))}"`); }
    return s;
  }
  const TITLE_LETTERS = 'LITTLE OAK';
  const TITLE_ADV = { L: .62, I: .40, T: .64, E: .62, O: .80, A: .76, K: .74, ' ': .34 };
  // the chant's lines (songdefs TITLE: calls at 1, 3, 5 and 7 s; each line shows .1 s early)
  const LYR = [[.9, 'Small seeds! (Small seeds!)'], [2.9, 'Faithful hands! (Faithful hands!)'], [4.9, 'God gives the growth...'], [6.9, '...in LITTLE OAK!']];
  trans(S('t00'), 'dip', .5, { col: '#f6f1e6' });
  cut(S('t00'), t => {
    const lt = t - S('t00');
    // the swoop over frosty Little Oak: Trading Post → Honeycomb Bank → Ant Hill Works → up the Old Oak
    const c = camKF(lt, [[0, [530, 620, 1.05]], [2.3, [1500, 600, 1.0]], [4.3, [2800, 620, 1.0]], [6.1, [4500, 500, .85]], [7.8, [4700, -620, .78]], [11, [4700, -660, .8]]]);
    const letters = TITLE_LETTERS.split(''), SZ = 200, TRACK = 10;
    const adv = letters.map(ch => TITLE_ADV[ch] * SZ + TRACK), W0 = adv.reduce((a, b) => a + b, 0) - TRACK;
    const xs = []; { let x = 4700 - W0 / 2; letters.forEach((ch, i) => { xs.push(x + adv[i] / 2 - TRACK / 2); x += adv[i]; }); }
    const un = x => (x - (4700 - W0 / 2)) / W0;
    const arcY = x => -600 - Math.sin(Math.PI * clamp(un(x))) * 70, arcR = x => -Math.cos(Math.PI * clamp(un(x))) * 12;
    const tl0 = 7.2;
    let title = '';
    const gl = prog(lt, tl0 - .2, tl0 + 1, Ease.sine);
    if (gl > 0) title += `<ellipse cx="4700" cy="-680" rx="900" ry="300" fill="url(#stGlow)" opacity="${f2(gl * .45)}"/>`;
    let k = 0;
    letters.forEach((ch, i) => {
      if (ch === ' ') return;
      const p = prog(lt, tl0 + k * .09, tl0 + k * .09 + .45, Ease.back); k++;
      if (p <= 0) return;
      const x = xs[i], y = arcY(x);
      title += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(arcR(x) + (1 - p) * -30)}) scale(${f2(p)})">${letter(ch, SZ, prog(lt, tl0 + .5 + k * .06, tl0 + 1.1 + k * .06))}</g>`;
    });
    // frost sparkles twinkle along the letters once they are up
    const sp = prog(lt, tl0 + 1.1, tl0 + 1.6);
    if (sp > 0) for (let i = 0; i < 8; i++) { const j = [0, 1, 2, 3, 4, 5, 7, 8, 9][i % 9], kk = Math.max(0, Math.sin(lt * 2.4 + i * 2.2)); if (kk > .4) title += star4(xs[j] + (hash(i) - .5) * 60, arcY(xs[j]) - 120 - hash(i * 3) * 40, 14 * kk * sp, PAL.milk, kk * sp); }
    // Sammy flies the swoop in his little knot of yarn (shivering a bit, breath puffing), then lands on top of the "O"
    let inner = title;
    const oi = letters.indexOf('O'), oX = xs[oi], oTop = arcY(oX) - SZ * .74;
    const pu = clamp(lt / 7.6);
    const pipX = lerp(220, 4420, Ease.sine(pu)) + Math.sin(lt * 2) * 60, pipY = lerp(600, -520, Ease.in(pu)) + Math.sin(lt * 3) * 40;
    const land = prog(lt, 7.6, 8.5, Ease.io);
    if (land < 1) {
      const x = lerp(pipX, oX, land), y = lerp(pipY, oTop, land) - Math.sin(land * Math.PI) * 160;
      inner += A('sammy', t, { x, y, s: 1.1, f: 1, pose: 'fly', wind: 1, mood: lt < 7 ? 'excited' : 'joy', knot: true, shiver: .25, breath: .6, look: [.8, lt > 6 ? -.4 : 0] });
    } else {
      const a = lt - 8.5, sq = Math.exp(-a * 7) * Math.sin(a * 22) * .14;
      inner += A('sammy', t, { x: oX, y: oTop, s: 1.1, f: 1, sx: 1 + sq, sy: 1 - sq, pose: a > .6 && a < 1.6 ? 'sing' : 'stand', knot: true, shiver: .5, frost: .4, breath: 1, mood: a > .6 && a < 1.6 ? 'joy' : 'happy', look: [.1, .1] });
    }
    let ui = snow(t);
    LYR.forEach(([a, l], i) => { const b = i < 3 ? LYR[i + 1][0] : 9.5; const p = env(lt, a, b, .2, .2); if (p > 0) ui += `<g opacity="${f2(p)}">${lyric(960, 1000, l, 52)}</g>`; });
    return { svg: world(c, [[1, P('pano_fr') + inner]]) + ui };
  });
  // t01: the episode card, frozen solid. Grandpa Moss rises into frame and breathes on the "h", very slowly, until it
  // thaws... and then, all at once, every other letter thaws too
  cut(S('t01'), t => {
    const lt = t - S('t01');
    const c = [4700, -660 + lt * 6, .8];
    let s = world(c, [[1, P('pano_fr')]]);
    const p = prog(lt, 0, .5, Ease.lin);
    const BR0 = sfxAt('e4_breath', S('t01'), S('t01') + .7) - S('t01'), TH = sfxAt('e4_thaw', S('t01'), S('t01') + 3.8) - S('t01'), SP = sfxAt('sparkle', S('t01') + 3, S('t01') + 4.3) - S('t01');
    const L1 = 'Needs vs. Wants:', L2 = 'Cozy or Shiny?', SZ = 92, F = 'Fraunces', CY = 540, Y1 = -18, Y2 = 100, HI = 9;
    const w1 = textW(L1, SZ, F, 900), w2 = textW(L2, SZ, F, 900);
    // letter positions (card space), in thaw order: the "h" first, then outward from it (line 2, then line 1)
    const chars = [];
    [[L1, Y1, w1, 1], [L2, Y2, w2, 2]].forEach(([str, y, w, ln]) => { let x = -w / 2; for (let i = 0; i < str.length; i++) { const cw = textW(str[i], SZ, F, 900); chars.push({ ch: str[i], x, y, cx: x + cw / 2, ln, i }); x += cw; } });
    const hC = chars.find(o => o.ln === 2 && o.i === HI);
    const thawK = o => {
      if (o === hC) return Math.pow(prog(lt, BR0 + .2, TH, Ease.lin), 1.6);
      const d = Math.hypot(o.cx - hC.cx, (o.y - hC.y) * 1.6);
      return prog(lt, TH + .05 + d / 1400, TH + .3 + d / 1400, Ease.io);
    };
    let inner = tx(0, -112, 'EPISODE 4', { size: 40, font: 'Nunito', weight: 900, fill: mixC('#cfe3e6', PAL.goldLit, prog(lt, TH, SP, Ease.io)), ls: 6 });
    chars.forEach(o => { if (o.ch !== ' ') inner += PROP.frozenText(o.x, o.y, o.ch, SZ, { anchor: 'start', t, warm: PAL.honeyLit, thaw: { i: 0, k: thawK(o) } }); });
    inner += `<g transform="translate(0 154)">${[-1, 1].map(k => GEO.leaf(k * 380, 0, .5, k * 90, k > 0 ? PAL.sage : PAL.moss)).join('')}</g>`;
    const all = prog(lt, SP - .05, SP + .5, Ease.out);
    s += FX.parch(960, CY, 1240, 380, inner, p, { _raw: true, _frame: { face: mixC('#34505a', '#4a3a30', all * .65) } });
    if (all > 0 && all < 1) s += FX.sparkles(t, 960, CY, 560 * all, 12, 61, PAL.goldLit);
    // Grandpa rises into the bottom of frame, stretches his neck up to the "h" and breathes slow warm mist onto it
    const hx = 960 + hC.cx, hy = CY + hC.y - SZ * .35;
    const rise = prog(lt, .15, .7, Ease.back), GS = 1.3, GX = hx - 470, GY = lerp(1700, 1235, rise);
    const blowing = lt > BR0 - .1 && lt < TH + .1, done = lt > TH + .3;
    const inhale = env(lt, BR0 - .5, BR0, .3, .05);
    if (rise > 0) s += A('grandpa', t, { x: GX, y: GY, s: GS, f: 1, pose: 'idle', muffler: 1, headDx: -8 - inhale * 10, headDy: -64 + inhale * 10, headRot: -12, closed: blowing, happy: done, smile: done, browLift: done ? .6 : inhale, talk: blowing ? .32 + .06 * Math.sin(lt * 7) : 0, look: done ? [.2, .1] : [.6, -.8] });
    const mouthX = GX + (312 - 8 + 40) * GS, mouthY = GY + (-196 - 64 + 6) * GS;
    if (blowing || lt < TH + .9) {
      for (let i = 0; i < 9; i++) {
        if (lt < BR0) break; const age = (lt - BR0) * .7 - (1 - i / 9) % 1; if (age < 0) continue; const ph = age % 1;
        const fade = lt < TH ? 1 : 1 - prog(lt, TH, TH + .9);
        const x = lerp(mouthX, hx + (hash(i) - .5) * 40, ph), y = lerp(mouthY, hy + 20, Ease.out(ph));
        s += circ(x, y, 8 + ph * 26, PAL.milk, `opacity="${f2(.45 * Math.sin(ph * Math.PI) * fade)}"`);
      }
    }
    // the "h" glows a little warmer as it softens
    const hk = thawK(hC);
    if (hk > 0 && hk < 1) s += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(60 + hk * 20)}" ry="${f1(70 + hk * 20)}" fill="#ffe7b0" opacity="${f2(.22 * hk)}"/>`;
    return { svg: s + snow(t, 10, .5) };
  });

  // ═════════════ ACT ONE: THE LEAF SHAWL (the frosty Old Oak) ═════════════
  // places: Grandpa arrives to (430, 925) s .8 facing right; Sammy stands on the grass at (900, 935); Hazel (1190, 935)
  // and Benny (1420, 939) face left toward him
  const OK = { gx: 430, gy: 925, gs: .8, sx: 900, sy: 935, hx: 1190, hy: 935, hs: .95, bx: 1420, by: 939, bs: .9 };
  const oakBg = (t, c, inner, front) => world(c, [[.4, P('oak_back_fr')], [1, P('oak_tree_fr') + SETS.oakLive(t, { rays: .5 }) + E4.frostLive(t, { x0: -500, x1: 2500, y0: 905, y1: 1080 }) + inner + (front || '')]]) + snow(t, 10, .45);
  const L1T = sfxAt('e4_leaf', S('a00'), S('a00') + 1.2), L2T = sfxAt('e4_leaf', L1T + .1, S('a00') + 2), L3T = sfxAt('e4_leaf', L2T + .1, S('a00') + 2.8);
  const SNEEZE = W('a02', 'achoo'), RUSTLE = sfxAt('e4_leaf', S('a02'), SNEEZE + .56), TAP = sfxAt('tap_pencil', S('a03'), S('a03') + 1);
  const SPK = sfxAt('sparkle', S('a04'), S('a04') + 2.4), SCRIB = sfxAt('e4_scribble', S('a07'), S('a07') + .2), FLIP = sfxAt('flip', S('a11'), S('a11') + 2.4);
  const SH1 = sfxAt('e4_shuffle', S('a12'), S('a12') + .1), GLINT = sfxAt('glint', S('a15'), S('a15') + .9), GASP = sfxAt('e4_gasp', En('a19'), S('a20') - .35);
  const BAG = sfxAt('e4_paperbag', S('a21'), S('a21') + .4), WHOOSH = sfxAt('whoosh', S('a21') + 1, S('a21') + 2);
  const GARR = S('a13') - .7;                              // Grandpa finishes his shuffle just before he speaks
  const gWalkU = t => prog(t, S('a12') - .1, GARR, u => .82 * u + .18 * Ease.out(u));
  // everyone, at time t (one function so every cut agrees); o.only limits who is drawn; o.look overrides looks
  function cast(t, o = {}) {
    const sp = speakerAt(t);
    const gIn = t >= S('a12') - .1;
    const gx = lerp(-520, OK.gx, gWalkU(t));
    // Sammy: hops in from the left on the three leaf rustles (a00); faces Grandpa once he has arrived
    const hops = [[L1T, 560], [L2T, 730], [L3T, OK.sx]];
    let sx = 380, hopY = 0;
    for (let i = 0; i < 3; i++) { const [lt, hx] = hops[i], a = prog(t, lt - .42, lt, Ease.lin), x0 = i ? hops[i - 1][1] : 380; if (t >= lt - .42) { sx = lerp(x0, hx, a); hopY = Math.sin(a * Math.PI) * 46; } }
    const sq = [L1T, L2T, L3T].reduce((m, lt) => { const a = t - lt; return a > 0 && a < .4 ? Math.exp(-a * 9) * Math.sin(a * 26) * .12 : m; }, 0);
    const faceG = gIn && ((t > S('a12') + 1.3 && t < S('a17') - .1) || (t > S('a19') - .2 && t < W('a19', 'hazel') - .1));
    const sf = faceG ? -1 : 1;
    const S_ = { x: sx, y: OK.sy - hopY, s: 1, f: sf, sx: 1 + sq, sy: 1 - sq, pose: 'stand', shawl: 1, shiver: .18, breath: .5, mood: 'happy', look: [.4, 0] };
    // Hazel / Benny / Grandpa defaults
    const H_ = { x: OK.hx, y: OK.hy, s: OK.hs, f: -1, pose: 'clip', mood: 'happy', look: [.6, .1] };
    const B_ = { x: OK.bx, y: OK.by, s: OK.bs, f: -1, pose: 'idle', sketch: 1, sketchArt: 'house', mood: 'happy', look: [.2, .5] };
    const G_ = { x: gx, y: OK.gy, s: OK.gs, f: 1, pose: t < GARR ? 'walk' : 'idle', walkPhase: (t - S('a12')) * 1.25, muffler: 3, happy: true, look: [.7, 0] };
    // who looks at whom: listeners look at the speaker
    const X = { sammy: S_.x, hazel: OK.hx, benny: OK.bx, grandpa: gx + 250 };
    const lk = (from, f) => { const spN = sp && Object.keys(KEY).find(k => KEY[k] === sp); if (!spN || spN === from || X[spN] === undefined || (spN === 'grandpa' && !gIn)) return null; return look(X[from], f, X[spN], spN === 'sammy' ? .35 : -.15); };
    S_.look = lk('sammy', sf) || S_.look; H_.look = lk('hazel', -1) || H_.look; B_.look = lk('benny', -1) || B_.look; G_.look = lk('grandpa', 1) || G_.look;
    // ── beat by beat ──
    if (t < L3T + .3) { S_.mood = 'happy'; S_.look = [.8, 0]; H_.look = look(OK.hx, -1, sx, .2); B_.look = t > L2T ? look(OK.bx, -1, sx, .2) : [.2, .6]; }
    if (t > L2T && t < En('a01') + .2) { B_.sketch = 1; B_.pose = 'idle'; delete B_.sketch; B_.mood = 'surprised'; }
    if (t > S('a01') - .2 && t < En('a01')) { B_.pose = 'point'; B_.mood = 'surprised'; }
    if (t >= S('a02') - .1 && t < En('a02') + .1) {
      // "Fashion." chin up, lids low ... (Ah-CHOO!) ... "And because my scarf is now a spiderweb."
      S_.lid = t < SNEEZE - .5 ? .42 : 0; S_.tilt = t < SNEEZE - .5 ? -9 : 0; S_.look = t < SNEEZE - .5 ? [.9, -.2] : S_.look;
      const an = env(t, SNEEZE - .5, SNEEZE, .45, .02), hit = t >= SNEEZE ? Math.exp(-(t - SNEEZE) * 5) : 0;
      if (an > 0 || hit > .02) { S_.tilt = -16 * an + 16 * hit; S_.headDy = -6 * an + 4 * hit; S_.lid = Math.max(an, hit > .3 ? 1 : 0); S_.sx = 1 - .06 * an + .16 * hit; S_.sy = 1 + .08 * an - .14 * hit; S_.shawl = 1 - .35 * env(t, SNEEZE, RUSTLE + .5, .08, .5); }
      if (t > SNEEZE + .9) { S_.mood = 'sad'; S_.lid = .35; S_.look = [.5, .1]; }
    }
    if (t > S('a03') - .2 && t < En('a03') + .2) {
      H_.pose = t > TAP - .15 && t < TAP + 1.1 ? 'tap' : t > W('a03', 'you') - .1 ? 'point' : 'clip';
      H_.mood = t < W('a03', 'harvest') ? 'worried' : t < W('a03', 'you') ? 'wonder' : 'determined';
      S_.shiver = .4; S_.mood = t > W('a03', 'frosty') ? 'worried' : 'happy';
    }
    if (t > S('a04') - .2 && t < En('a04') + .1) {
      S_.pose = t < W('a04', 'but') - .05 ? 'sing' : 'stand'; S_.mood = t < W('a04', 'but') - .05 ? 'excited' : 'wonder'; S_.sparkle = t > SPK - .1;
      S_.look = t > W('a04', 'but') ? [.2, -.6] : S_.look; S_.tilt = t > SPK ? 6 : 0;
      H_.mood = t > S('a04') + .3 ? 'worried' : H_.mood;
    }
    if (t > S('a05') - .2 && t < S('a06')) { B_.pose = 'shrug'; B_.mood = 'skeptic'; S_.mood = t > S('a05b') ? 'worried' : 'happy'; }
    if (t > S('a06') - .1 && t < En('a06') + .1) { S_.pose = 'present'; S_.mood = 'excited'; S_.tilt = -5; B_.mood = 'skeptic'; }
    if (t > S('a07') - .2 && t < En('a07') + .2) {
      H_.pose = t > SCRIB && t < SCRIB + 1.4 ? 'tap' : 'clip'; H_.look = t < W('a07', 'what') - .2 ? [.2, .9] : H_.look;
      H_.mood = t < W('a07', 'what') - .2 ? 'wonder' : 'smug'; H_.tilt = t > W('a07', 'what') - .2 ? 8 : 0;
    }
    if (t > S('a08') - .1 && t < En('a08') + .2) {
      const big = t < W('a08', 'i') - .2;
      S_.pose = big ? 'sing' : 'stand'; S_.mood = big ? 'joy' : 'worried'; S_.sparkle = big; S_.tilt = big ? -6 : 8; S_.look = big ? [.3, -.5] : [.8, -.5];
      H_.mood = big ? 'wonder' : 'worried';
    }
    if (t > S('a09') - .2 && t < En('a09') + .2) { H_.mood = 'happy'; H_.tilt = 7; H_.pose = 'clip'; S_.mood = 'sad'; S_.headDy = 3; }
    if (t > S('a10') - .1 && t < En('a10') + .2) { S_.mood = 'happy'; S_.lid = .4; S_.tilt = -6; H_.mood = t > W('a10', 'clipboards') - .1 ? 'gasp' : 'happy'; }
    if (t >= S('a11') - .3) {
      H_.clipStack = 11;
      if (t < En('a11') + .2) { H_.mood = t < FLIP - .1 ? 'determined' : t < W('a11', 'okay') ? 'wonder' : 'worried'; H_.look = t > FLIP - .1 ? [.15, 1] : H_.look; H_.tilt = t > W('a11', 'okay') ? 6 : -4; }
    }
    if (t > S('a12') - .2 && t < S('a13')) {
      // everyone turns to watch Grandpa shuffle in
      const gh = gx + 250;
      H_.look = look(OK.hx, -1, gh, .1); B_.look = look(OK.bx, -1, gh, .1); B_.mood = 'happy'; delete B_.sketch; B_.pose = 'wave';
      if (t < S('a12') + 1.3) S_.look = [-.9, .1]; H_.mood = 'happy';
      if (t > S('a12') + 3) B_.pose = 'idle';
    }
    if (t > S('a13') - .2 && t < En('a13') + .2) { G_.happy = true; G_.smile = true; S_.mood = t > W('a13', 'sammy') ? 'worried' : 'happy'; }
    if (t > S('a14') - .2 && t < S('a16') + .1) {
      S_.pose = 'hold'; S_.lift = t < S('a14') + .5 ? prog(t, S('a14') - .2, S('a14') + .5, Ease.io) : t > S('a15') ? .5 : 1;
      S_.coinGlow = env(t, W('a14', 'coin') - .1, W('a14', 'coin') + 1, .2, .5) * .8;
      S_.mood = t < W('a14', 'or', 1) ? 'happy' : t < S('a15') ? 'wonder' : 'happy'; S_.tilt = t > W('a14', 'both') && t < S('a15') ? 8 : 0;
    }
    if (t > S('a15') - .1 && t < En('a15') + .2) { G_.happy = true; G_.smile = true; G_.browLift = t > W('a15', 'what') - .1 ? .8 : .3; G_.bow = t > W('a15', 'what') - .1 ? .25 : 0; }
    if (t > S('a16') - .1 && t < En('a16') + .2) { S_.pose = 'think'; S_.mood = t < W('a16', 'wisely') ? 'think' : 'wonder'; S_.tilt = t > W('a16', 'think') - .1 ? 9 : 0; G_.happy = true; }
    if (t > S('a17') - .2 && t < En('a17') + .2) { B_.pose = t < W('a17', 'so') ? 'point' : 'think'; B_.mood = 'happy'; delete B_.sketch; }
    if (t > S('a18') - .1 && t < En('a18') + .3) {
      const sh = W('a18', 'shiny');
      S_.pose = t < W('a18', 'every') - .2 ? 'sing' : t < sh - .1 ? 'present' : 'stand'; S_.mood = t < sh - .1 ? 'worried' : t < sh + .6 ? 'wonder' : 'sad';
      S_.sparkle = t > sh - .1 && t < sh + .8; S_.headDy = t > sh + .6 ? 6 : 0; S_.lid = t > sh + .6 ? .4 : 0; S_.look = [-.2, t > sh + .6 ? .3 : -.2];
    }
    if (t > S('a19') - .2 && t < En('a19') + .2) {
      G_.happy = true; G_.smile = true; G_.bow = env(t, S('a19'), S('a19') + .6, .15, .2) * .35; G_.look = t > W('a19', 'hazel') - .2 ? look(X.grandpa, 1, OK.hx, -.2) : G_.look;
      if (t > W('a19', 'hazel') - .1) { H_.mood = 'wonder'; S_.look = look(S_.x, sf, OK.hx, -.1); B_.look = look(OK.bx, -1, OK.hx, 0); }
    }
    if (t > GASP - .1) {
      H_.mood = t < En('a20') + .2 ? 'gasp' : 'joy';
      B_.look = look(OK.bx, -1, OK.hx, 0); S_.look = look(S_.x, 1, OK.hx, -.1); S_.f = 1; G_.look = look(X.grandpa, 1, OK.hx, -.2);
      if (t > S('a21')) {
        // she sets the eleven down, rummages in her bag... and whips out a TWELFTH clipboard: SORTING
        delete H_.clipStack; H_.pose = 'gasp'; H_.f = t < WHOOSH - .05 ? -1 : 1; H_.y = OK.hy - 30 * env(t, WHOOSH - .1, WHOOSH + .3, .15, .25); H_.mood = t < WHOOSH ? 'determined' : 'joy';
        H_.look = t < WHOOSH - .05 ? [-.6, .6] : [.1, -.1]; S_.mood = t > WHOOSH + .3 ? 'happy' : 'wonder'; B_.mood = t > WHOOSH + .3 ? 'joy' : 'happy';
      }
    }
    if (o.look) Object.assign(S_, o.look.sammy ? { look: o.look.sammy } : {});
    let s = '';
    const only = o.only;
    const drawn = n => !only || only.includes(n);
    if (gIn && drawn('grandpa')) s += A('grandpa', t, G_);
    if (t > S('a21') && drawn('hazel')) s += PROP.clipStack(OK.hx + 70, OK.hy + 2, .95, { n: 11, t });
    if (drawn('hazel')) s += A('hazel', t, H_);
    // the twelfth clipboard, held up in front of her: SORTING
    const up = t >= S('a21') ? prog(t, WHOOSH - .12, WHOOSH + .18, Ease.back) : 0;
    if (up > 0 && drawn('hazel')) s += `<g transform="translate(${f1(OK.hx + 22)} ${f1(H_.y - 92 + (1 - up) * 90)}) rotate(${f2(-6 + Math.sin(t * 2.2) * 2 + (1 - up) * 30)}) scale(${f2(Math.max(.2, up))})">${PROP.clipboardLabel(0, 0, 1.25, 'SORTING')}</g>`;
    if (drawn('benny')) s += A('benny', t, B_);
    if (drawn('sammy')) s += A('sammy', t, S_);
    return { svg: s, S: S_, H: H_, B: B_, G: G_ };
  }
  const oak = (t, c, extra, o = {}) => oakBg(t, c, cast(t, o).svg + (extra || ''));

  // a00–a01: crane down from the frosty canopy. Sammy hops in wrapped in a big dry leaf (three rustles); Hazel with her
  // clipboard, Benny sketching. "Sammy! Why are you wearing a leaf?"
  trans(S('a00'), 'leaf', 1.2, { seed: 5 });
  cut(S('a00'), t => {
    const c = camKF(t, [[S('a00'), [1040, 330, .84]], [L1T - .2, [1040, 560, .92]], [L3T + .4, [1090, 760, 1.18]], [En('a01') + .3, [1120, 790, 1.3]]]);
    let s = oak(t, c);
    s += FX.segCard('Act One', 'The Leaf Shawl', prog(t, S('a00') + .25, L3T + .9, Ease.lin));
    return s;
  });
  // a02: "Fashion." (Ah-CHOO!) "And because my scarf is now a spiderweb." (a little thought of the giant red web)
  cut(S('a02') - .15, t => {
    const sn = t >= SNEEZE && t < SNEEZE + .3 ? shake(t, SNEEZE, 5, .3) : [0, 0];
    const c = camKF(t, [[S('a02') - .15, [974, 895, 2.7]], [SNEEZE - .1, [970, 892, 2.76]], [En('a02') + .4, [978, 896, 2.84]]]);
    let s = oak(t, [c[0] + sn[0] / c[2], c[1] + sn[1] / c[2], c[2]]);
    // leaf crumbs fly off the shawl on the sneeze
    const ls = t - SNEEZE;
    if (ls > 0 && ls < 2.4) { const [px, py] = scr(c, OK.sx + 30, OK.sy - 70); for (let i = 0; i < 5; i++) { const a = -.4 - hash(i) * 1.6, v = 260 + hash(i * 3) * 220, x = px + Math.cos(a) * v * ls * 1.1, y = py + Math.sin(a) * v * ls + 260 * ls * ls; s += GEO.leaf(x, y, .5 + hash(i * 7) * .3, ls * 300 + i * 70, i % 2 ? PAL.ochre : PAL.woodLit); } }
    // "spider web": a thought cloud of the red yarn web with the little spider's thumbs-up
    const k = prog(t, W('a02', 'spider') - .2, W('a02', 'spider') + .25, Ease.lin) * (1 - prog(t, En('a02') + .1, En('a02') + .3));
    if (k > 0) {
      let w = '';
      const pts = [[-110, -20], [-60, 30], [-20, -40], [30, 30], [80, -30], [120, 20]];
      const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join('') + 'M-110 -20L-20 -40L80 -30M-60 30L30 30L120 20M-60 30L-20 -40M30 30L80 -30';
      w += yStroke(d, .9) + CH.spider({ x: 44, y: 60, s: 1.4, t, thumb: 1, mood: 'wow', look: [.4, -.3] });
      s += thought(450, 260, 160, w, k, 1.1, 1.4);
    }
    return s;
  });
  // a03: Hazel: "Oh, Sammy! Thirty-two days until the Harvest Fair, and it's already frosty. You need a new scarf right away!"
  cut(S('a03') - .2, t => {
    const c = camKF(t, [[S('a03') - .2, [1107, 786, 2.3]], [En('a03') + .4, [1112, 780, 2.38]]]);
    let s = oak(t, c);
    const k = env(t, W('a03', '32') - .05, W('a03', 'frosty') + .6, .35, .4);
    if (k > 0) s += pill(560, 200, '32 days to the Harvest Fair', 44, { k: prog(t, W('a03', '32') - .05, W('a03', '32') + .35), rot: -2, frame: PAL.ochreDk }) .replace(/^/, `<g opacity="${f2(Math.min(1, k * 1.5))}">`) + '</g>';
    return s;
  });
  // a04: "I KNOW! But I also need the Sparkle Swing 2.0!" (the swing glitters up in his thoughts)
  cut(S('a04') - .2, t => {
    const c = camKF(t, [[S('a04') - .2, [962, 900, 2.6]], [En('a04') + .3, [958, 898, 2.68]]]);
    let s = oak(t, c);
    const k = prog(t, SPK - .12, SPK + .3, Ease.lin) * (1 - prog(t, En('a04') + .2, En('a04') + .4));
    if (k > 0) s += thought(470, 260, 175, PROP.swing2(0, 112, .78, { t, spin: Math.sin((t - SPK) * 1.6) * .55, tag: false }) + FX.sparkles(t, 0, -20, 170, 7, 71, PAL.goldLit), k, 1.3, 1.5);
    return s;
  });
  // a05: Benny: "Didn't the last Sparkle Swing turn out to be painted sticks?"
  cut(S('a05') - .2, t => {
    const c = camKF(t, [[S('a05') - .2, [1347, 781, 2.2]], [S('a05b'), [1352, 784, 2.28]]]);
    return oak(t, c);
  });
  // a05b: the memory (sepia): Episode 1's Sparkle Swing glitters... the glitter falls off... CRACK: painted sticks
  const GF = sfxAt('glitter_fall', S('a05b'), S('a05b') + .3), CRK = sfxAt('crack', S('a05b'), S('a05b') + 1.5);
  cut(S('a05b'), t => {
    const c = [980, 640, 1.25];
    const swX = 1060, swY = 900;
    let inner = '';
    if (t < CRK) {
      inner += sparkleSwing(swX, swY, 1.6, t, Math.sin(t * 1.5) * .3, 0);
      if (t > GF) { for (let i = 0; i < 26; i++) { const a = t - GF - hash(i) * .5; if (a < 0) continue; const x = swX + (hash(i * 3.1) - .5) * 200, y = swY - 330 + hash(i * 2.3) * 260 + 300 * a * a + 40 * a; if (y < swY + 4) inner += star4(x, y, 5 + hash(i) * 4, i % 2 ? PAL.goldLit : PAL.honeyLit, .9); } }
    } else {
      // the arch splits into plain painted sticks that clatter down, gold flakes settling
      const a = t - CRK;
      const sticks = [[-96, -290, -96, 0], [96, -290, 96, 0], [-96, -290, 0, -380], [0, -380, 96, -290], [-48, -314, -48, -96], [48, -314, 48, -96], [-70, -100, 70, -100]];
      sticks.forEach(([x1, y1, x2, y2], i) => {
        const fall = Ease.in(clamp(a / (.45 + hash(i) * .25))), mx_ = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const rot = fall * (hash(i * 2) - .5) * 160, dx = fall * (hash(i * 5) - .5) * 180, dy = fall * (-my - 12 - i * 6);
        const col = i < 4 ? '#8c6a4a' : '#9b7b58';
        inner += `<g transform="translate(${f1(swX + mx_ + dx)} ${f1(swY + my + dy)}) rotate(${f2(rot)})"><path d="M${f1(x1 - mx_)} ${f1(y1 - my)}L${f1(x2 - mx_)} ${f1(y2 - my)}" stroke="${col}" stroke-width="13" stroke-linecap="round"/><path d="M${f1((x1 - mx_) * .6)} ${f1((y1 - my) * .6)}L${f1((x2 - mx_) * .2)} ${f1((y2 - my) * .2)}" stroke="${PAL.goldLit}" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`;
      });
      const d = env(a, 0, 1.4, .05, .8);
      if (d > 0) inner += FX.dust ? FX.dust(t, CRK, swX, swY, 6) : '';
    }
    const sm = t < CRK ? { pose: 'stand', mood: 'wonder', sparkle: true, look: [.8, -.5] } : { pose: 'stand', mood: 'sad', look: [.7, .4], headDy: 4 };
    inner += A('sammy', t, Object.assign({ x: 760, y: 905, s: 1.15, f: 1 }, sm));
    let s = world(c, [[.6, P('meadow')], [1, inner]]);
    // the "memory" frame: soft vignette and a worn paper edge
    s += FX.vignette ? FX.vignette(.55) : '';
    return { svg: s, grade: 'sepia(.55) saturate(.7) brightness(1.02)' };
  });
  trans(S('a05b'), 'dip', .6, { col: '#efe2c6' });
  trans(S('a06'), 'dip', .5, { col: '#efe2c6' });
  // a06: "This one has fifty percent FEWER sticks!" (Felix's ad, word for word)
  cut(S('a06'), t => {
    const c = camKF(t, [[S('a06'), [972, 902, 2.5]], [En('a06') + .5, [968, 898, 2.58]]]);
    let s = oak(t, c);
    const k = prog(t, W('a06', '50') - .1, W('a06', '50') + .3, Ease.lin);
    if (k > 0) s += pill(580, 230, '50% FEWER STICKS!', 52, { k, rot: -4, frame: PAL.plum, face: PAL.honeyLit, fill: PAL.vermDk, font: 'Fraunces' }) + star4(880, 170, 16 * env(t, W('a06', 'fewer'), W('a06', 'fewer') + .6, .1, .4), PAL.goldLit);
    return s;
  });
  // a07: Hazel, writing: "Fifty percent fewer sticks means fifty percent more... what, exactly?"
  cut(S('a07') - .2, t => {
    const c = camKF(t, [[S('a07') - .2, [1090, 789, 2.2]], [En('a07') + .3, [1096, 785, 2.28]]]);
    let s = oak(t, c);
    const p = prog(t, W('a07', 'fewer') - .25, W('a07', 'fewer') + .2, Ease.lin);
    if (p > 0) {
      let inner = '';
      // four sticks; two fall away on "fewer sticks"
      const drop = prog(t, W('a07', 'sticks') - .05, W('a07', 'sticks') + .5, Ease.in);
      for (let i = 0; i < 4; i++) { const gone = i >= 2, dy = gone ? drop * 60 : 0, op = gone ? 1 - drop : 1; inner += `<g opacity="${f2(op)}" transform="translate(${-150 + i * 42} ${f1(-34 + dy)}) rotate(${gone ? f2(drop * 30) : 0})"><path d="M0 -40V40" stroke="#9b7b58" stroke-width="13" stroke-linecap="round"/><path d="M-2 -30V6" stroke="${PAL.goldLit}" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>`; }
      inner += tx(-86, 52, 'fewer sticks', { size: 34, font: 'Nunito', weight: 800, fill: BROWN });
      const m = prog(t, W('a07', '50', 1) - .1, W('a07', '50', 1) + .3, Ease.lin);
      if (m > 0) inner += `<g opacity="${f2(m)}">${tx(40, 12, '=', { size: 56, font: 'Fraunces', weight: 900, fill: PAL.tealDk })}${tx(150, 52, 'more...', { size: 34, font: 'Nunito', weight: 800, fill: BROWN })}</g>`;
      const q = prog(t, W('a07', 'what') - .1, W('a07', 'what') + .3, Ease.back);
      if (q > 0) inner += `<g transform="translate(150 -30) scale(${f2(q)})">${circ(0, 0, 46, PAL.vermLit)}${tx(0, 20, '?', { size: 64, font: 'Fraunces', weight: 900, fill: PAL.milk })}</g>`;
      s += FX.parch(520, 220, 520, 230, inner, p, { _raw: true, rot: -2 });
    }
    return s;
  });
  // a08: "SPARKLE! Obviously! I need it, Hazel. I need it SO bad." (a slow, pleading push-in)
  cut(S('a08') - .15, t => {
    const c = camKF(t, [[S('a08') - .15, [1040, 850, 1.8]], [W('a08', 'i'), [990, 880, 2.3]], [En('a08') + .8, [968, 894, 2.9]]]);
    let s = oak(t, c);
    const k = env(t, S('a08') - .05, W('a08', 'i') - .1, .15, .4);
    if (k > 0) { const [px, py] = scr(c, OK.sx + 14, OK.sy - 100); s += FX.sparkles(t, px, py, 240 * k, 10, 81, PAL.goldLit) + FX.sparkles(t * 1.2, px, py, 170 * k, 6, 83); }
    return s;
  });
  // a09: Hazel, gently: "Sammy, wanting something really badly doesn't make it a need."
  cut(S('a09') - .3, t => {
    const c = camKF(t, [[S('a09') - .3, [1095, 795, 2.0]], [En('a09') + .4, [1100, 791, 2.08]]]);
    let s = oak(t, c);
    // WANT grows bigger and bigger with the feeling... but it doesn't turn into a NEED
    const kw = prog(t, W('a09', 'wanting') - .1, W('a09', 'wanting') + .3, Ease.lin), grow = prog(t, W('a09', 'really'), W('a09', 'badly') + .4, Ease.io);
    const kn = prog(t, W('a09', 'need') - .25, W('a09', 'need') + .15, Ease.lin);
    const out = 1 - prog(t, En('a09') + .2, En('a09') + .4);
    if (kw > 0 && out > 0) {
      const r = 58 + grow * 26;
      let inner = medal(-190, -10, r, `<g transform="scale(${f2(r / 80)})">${ICON.want(.9)}</g>`, 1, { bg: PAL.roseLit, frame: PAL.plum }) + tx(-190, 122, 'WANT', { size: 40, font: 'Nunito', weight: 900, fill: PAL.plumDk });
      if (kn > 0) inner += `<g opacity="${f2(kn)}">` + tx(0, 14, '≠', { size: 96, font: 'Fraunces', weight: 900, fill: PAL.vermDk }) + `</g>` + medal(190, -10, 62, ICON.need(.8), kn, { bg: PAL.sageLit }) + `<g opacity="${f2(kn)}">` + tx(190, 122, 'NEED', { size: 40, font: 'Nunito', weight: 900, fill: PAL.sageDk }) + `</g>`;
      s += FX.parch(540, 225, 620, 330, inner, kw * out, { _raw: true, rot: -1.5 });
    }
    return s;
  });
  // a10: "Says the squirrel with nine clipboards."
  cut(S('a10') - .2, t => {
    const c = camKF(t, [[S('a10') - .2, [1045, 809, 1.9]], [En('a10') + .4, [1050, 805, 1.96]]]);
    return oak(t, c);
  });
  // a11: "Eleven. And I NEED all of them." ...she looks down at the stack in her arms... "Okay. I see the problem."
  cut(S('a11') - .3, t => {
    const c = camKF(t, [[S('a11') - .3, [1110, 790, 2.2]], [FLIP, [1116, 786, 2.35]], [En('a11') + .4, [1120, 782, 2.5]]]);
    return oak(t, c);
  });
  // a12: Grandpa Moss shuffles up... and his long woolly muffler keeps arriving for quite a while after him
  cut(S('a12') - .2, t => {
    const gx = lerp(-520, OK.gx, gWalkU(t));
    const c = [clamp(lerp(gx + 160, 900, prog(t, S('a12') + 2.2, S('a13') - .1, Ease.io)), 380, 1400), 0, lerp(1.12, 1.0, prog(t, S('a12') + 2.2, S('a13'), Ease.io))];
    c[0] = Math.max(c[0], -600 + 960 / c[2] + 5); c[1] = Math.min(800, 1300 - 540 / c[2] - 4);
    return oak(t, c);
  });
  // a13: "Morning, frosty sprouts. Sammy, why the leaf?"
  cut(S('a13') - .2, t => {
    const c = camKF(t, [[S('a13') - .2, [782, 797, 2.0]], [En('a13') + .3, [788, 793, 2.08]]]);
    return oak(t, c);
  });
  // a14: "Grandpa, can a steward use the coin you gave him for a scarf? Or a swing? Or... both? Is there a 'both'?"
  cut(S('a14') - .2, t => {
    const c = camKF(t, [[S('a14') - .2, [850, 860, 1.9]], [En('a14') + .4, [856, 856, 1.96]]]);
    let s = oak(t, c);
    const ks = prog(t, W('a14', 'scarf') - .1, W('a14', 'scarf') + .3, Ease.lin), kw = prog(t, W('a14', 'swing') - .1, W('a14', 'swing') + .3, Ease.lin);
    const both = prog(t, W('a14', 'both') - .15, W('a14', 'both') + .45, Ease.io), out = 1 - prog(t, En('a14') + .1, En('a14') + .35);
    if (ks > 0 && out > 0) {
      const x1 = lerp(980, 1160, both), x2 = lerp(1520, 1340, both), y = 200 - Math.sin(both * Math.PI) * 24;
      s += `<g opacity="${f2(out)}">` + medal(x1, y, 104, cozyMedal(t, 90), ks, { bg: '#d6e6ea', frame: PAL.slate, dots: PAL.milk }) + medal(x2, y, 104, shinyMedal(t, 90), kw, { bg: '#3e2d55', frame: PAL.plumDk, dots: PAL.goldLit });
      const q = prog(t, W('a14', 'both', 1) - .1, W('a14', 'both', 1) + .3, Ease.back);
      if (q > 0) s += `<g transform="translate(1250 ${f1(y - 118)}) scale(${f2(q)})">${circ(0, 0, 42, PAL.vermLit)}${tx(0, 19, '?', { size: 60, font: 'Fraunces', weight: 900, fill: PAL.milk })}</g>`;
      s += `</g>`;
    }
    return s;
  });
  // a15: Grandpa, pleased: "Now, that's a steward's question. You're asking the owner before you spend."
  cut(S('a15') - .2, t => {
    const c = camKF(t, [[S('a15') - .2, [788, 802, 1.85]], [W('a15', 'what') - .3, [792, 798, 1.92]]]);
    let s = oak(t, c);
    const g = env(t, GLINT - .05, GLINT + .5, .08, .35);
    if (g > 0) { const [px, py] = scr(c, 722, 728); s += star4(px, py, 22 * g, PAL.milk, g); }
    return s;
  });
  // a15 (second half): "What do you think the coin is for, Sammy?" (closer, he leans in)
  cut(W('a15', 'what') - .3, t => {
    const c = camKF(t, [[W('a15', 'what') - .3, [755, 784, 2.35]], [En('a15') + .3, [758, 780, 2.45]]]);
    return oak(t, c);
  });
  // a16: "For... looking after. And using wisely. I think?"
  cut(S('a16') - .15, t => {
    const c = camKF(t, [[S('a16') - .15, [800, 866, 1.6]], [En('a16') + .3, [812, 864, 1.66]]]);
    return oak(t, c);
  });
  // a17: Benny: "Money's a tool, right? So which job is the right job for this tool?"
  cut(S('a17') - .2, t => {
    const c = camKF(t, [[S('a17') - .2, [1330, 784, 2.1]], [En('a17') + .3, [1324, 780, 2.16]]]);
    let s = oak(t, c);
    const k1 = prog(t, W('a17', 'tool') - .15, W('a17', 'tool') + .25, Ease.lin), out = 1 - prog(t, En('a17') + .1, En('a17') + .3);
    if (k1 > 0 && out > 0) {
      const sw = prog(t, W('a17', 'tool') + .2, W('a17', 'tool') + .7, Ease.io);
      s += `<g opacity="${f2(out)}">` + medal(620, 168, 92, `<g opacity="${f2(1 - sw)}">${STYLE.coin(0, 0, 54, { glow: .5 })}</g><g opacity="${f2(sw)}" transform="scale(${f2(.6 + .4 * sw)})">${ICON.hammer ? ICON.hammer(1.2) : ''}</g>`, k1, { bg: PAL.honeyLit });
      const k2 = prog(t, W('a17', 'job') - .1, W('a17', 'job') + .3, Ease.lin);
      if (k2 > 0) s += medal(880, 160, 70, tx(0, 28, '?', { size: 80, font: 'Fraunces', weight: 900, fill: PAL.vermDk }), k2, { bg: PAL.paper2 }) + tx(880, 276, 'which job?', { size: 36, font: 'Nunito', weight: 900, fill: BROWN, max: 220 });
      s += `</g>`;
    }
    return s;
  });
  // a18: "That's my whole problem! Every job looks right when it's shiny!"
  cut(S('a18') - .2, t => {
    const c = camKF(t, [[S('a18') - .2, [962, 900, 2.6]], [W('a18', 'shiny'), [960, 902, 2.7]], [En('a18') + .8, [958, 904, 2.76]]]);
    let s = oak(t, c);
    const k = env(t, W('a18', 'shiny') - .1, W('a18', 'shiny') + .9, .15, .4);
    if (k > 0) { const [px, py] = scr(c, OK.sx + 14, OK.sy - 90); s += FX.sparkles(t, px, py, 200 * k, 9, 91, PAL.goldLit); }
    return s;
  });
  // a19: Grandpa: "Mm-hmm. Then let's sort it out. Hazel, you love sorting."
  cut(S('a19') - .3, t => {
    const c = camKF(t, [[S('a19') - .3, [880, 800, 1.2]], [En('a19') + .2, [900, 796, 1.24]]]);
    return oak(t, c);
  });
  // a20–a21: "I LOVE sorting!" She sets her eleven clipboards down, rummages in her bag... and whips out a twelfth: SORTING
  cut(GASP - .1, t => {
    const c = camKF(t, [[GASP - .1, [1110, 790, 2.2]], [S('a21'), [1116, 786, 2.3]], [WHOOSH - .1, [1120, 784, 2.35]], [WHOOSH + .75, [1204, 812, 3.2]], [S('s00'), [1206, 810, 3.3]]]);
    let s = oak(t, c);
    const k = env(t, WHOOSH - .05, WHOOSH + 1.2, .1, .6);
    if (k > 0) { const [px, py] = scr(c, OK.hx + 22, OK.hy - 92); s += FX.sparkles(t, px, py, 300 * k, 8, 95, PAL.goldLit); }
    return s;
  });
})();
