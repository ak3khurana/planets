// v2/chars_a.js: folk-modern art style (style 2): Felix the fox and Benny the bean.
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
// Both rigs keep the EXACT API of their style-1 versions (engine/chars.js + the opt-ins in chars2.js): the same options,
// poses, moods, feet origin, hand/anchor points and overall size, so every existing shot frames them the same way.
// No SVG filters: planes are flat fills, lit/shade "rims" (the shape minus a shifted copy of itself, clipped to the
// shape), lunes and splits; the flour-ghost look of Benny is a recoloured palette instead of style 1's colour filter.
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mix = STYLE.mix, lune = STYLE.lune, eyeV = STYLE.eye, browV = STYLE.brow;
  const { poly, split } = GEO;
  const BIG = 'M-500 -700H500V300H-500Z';
  // shift every absolute coordinate of a path made of M L C Q H V Z commands (used to build rim planes once, at load)
  function offD(d, dx, dy) {
    return d.replace(/([MLCQHVZ])([^MLCQHVZ]*)/g, (m, c, args) => {
      const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
      if (c === 'Z') return 'Z';
      if (c === 'H') return 'H' + n.map(v => f1(v + dx)).join(' ');
      if (c === 'V') return 'V' + n.map(v => f1(v + dy)).join(' ');
      return c + n.map((v, i) => f1(v + (i % 2 ? dy : dx))).join(' ');
    });
  }
  // a rim plane: the part of shape d that is NOT covered by d shifted by (dx,dy); a hard-edged crescent that follows
  // the contour (shift down-right for the lit rim on the upper left, up-left for the shade rim on the lower right)
  const rimD = (d, dx, dy) => BIG + offD(d, dx, dy);
  function rims(d, parts) { // parts: [[rimPath, colour, opacity?], ...], all clipped to d
    const id = uid('rim');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + parts.map(([r, c, op]) => `<path d="${r}" fill="${c}" fill-rule="evenodd"${op !== undefined ? ` opacity="${op}"` : ''}/>`).join('') + `</g>`;
  }
  const shadowV = (x, y, rx, ry, op) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${op}"/>`;
  // a tapered limb along a quadratic curve: full shape + the shade strip on the side that faces down-right
  function limbV(x0, y0, cx, cy, x1, y1, w0, w1, col, shade, o = {}) {
    const n = 10, A = [], Bq = [], S = [];
    const mt = [(x1 - x0), (y1 - y0)];
    // pick the normal side that points down-right (away from the upper-left light)
    const sgn = (-mt[1] + mt[0]) >= 0 ? 1 : -1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = 1 - u;
      const px = a * a * x0 + 2 * a * u * cx + u * u * x1, py = a * a * y0 + 2 * a * u * cy + u * u * y1;
      let tx = 2 * a * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * a * (cy - y0) + 2 * u * (y1 - cy);
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const w = lerp(w0, w1, u) / 2, nx = -ty * sgn, ny = tx * sgn;
      A.push([px + nx * w, py + ny * w]); Bq.push([px - nx * w, py - ny * w]); S.push([px + nx * w * .12, py + ny * w * .12]);
    }
    const P = a => a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    let s = `<path d="M${P(A)}L${P(Bq.slice().reverse())}Z" fill="${col}"/>`;
    if (shade) s += `<path d="M${P(A)}L${P(S.slice().reverse())}Z" fill="${shade}"/>`;
    if (o.cap0) s += `<circle cx="${f1(x0)}" cy="${f1(y0)}" r="${f1(w0 / 2)}" fill="${col}"/>`;
    return s;
  }
  // a tapered closed-mouth crescent (thickest in the middle)
  const smileD = (x0, y0, cx, cy, x1, y1, th) => `M${f1(x0)} ${f1(y0)}Q${f1(cx)} ${f1(cy)} ${f1(x1)} ${f1(y1)}Q${f1(cx)} ${f1(cy + th * 2)} ${f1(x0)} ${f1(y0)}Z`;
  const star4 = (x, y, r, col, op = 1) => `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .2)} ${f1(y - r * .2)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .2)} ${f1(y + r * .2)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .2)} ${f1(y + r * .2)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .2)} ${f1(y - r * .2)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  const button = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAL.goldDk}"/><circle cx="${f1(x - r * .12)}" cy="${f1(y - r * .12)}" r="${f1(r * .78)}" fill="${PAL.gold}"/>` + lune(x - r * .12, y - r * .12, r * .78, r * .78, 140, 310, PAL.goldLit);

  // ═════════════ FELIX FOX ═════════════
  // A burnt-orange fox in a honey-and-plum striped vest and a straw boater with a plum band (plum ties him to his cart).
  // Head, torso and tail are flat planes with a lit rim (upper left) and a shade rim (lower right); a cream muzzle and
  // a pointed cream cheek ruff. THE NECK: a column in the shade tone (the head's cast shadow) whose TOP follows the
  // head's own transform (tilt, nod, headDy), so head and neck stay joined in every pose, tilt and mirror; its top hides
  // under the jaw and ruff and its foot under the vest and the shirt-front V, so no seam ever shows.
  // Same anchors as style 1: feet (0,0); shoulders (-26,-158) far, (28,-158) near; hands per pose (below); head pivot
  // (0,-180); head centre y hy = -206 + headDy; hat at (6, hy-32); crank hub (88,-128); about 282 tall.
  const FX = {
    fox: '#d07a45', foxLit: '#e3965f', foxDk: dk('#d07a45', .2), foxDk2: dk('#d07a45', .32),
    cream: '#f5e7ca', creamDk: '#e2c9a0', creamDk2: '#d1b386',
    paw: '#4d3226', pawLit: '#6a4835', leg: '#553828', legDk: '#45291d', legLit: '#6d4a35', shoe: '#33241f', shoeLit: '#54403a',
    vest: PAL.honeyLit, vestDk: dk(PAL.honeyLit, .16), stripe: PAL.plum, stripeDk: PAL.plumDk, trim: PAL.plumDk,
    straw: PAL.ochreLit, strawLit: PAL.honeyLit, strawDk: PAL.ochre, strawDk2: PAL.ochreDk, band: PAL.plumDk, bandLit: PAL.plum,
    ink: PAL.ink, mouth: '#5f2a2c', tongue: '#d9776b', tooth: PAL.milk, brow: '#4a2a1c', iris: PAL.ochre, nose: '#2e2420',
    ear: '#3a2620', earIn: PAL.roseLit,
  };
  // constant shapes (head shapes are relative to hy; the head group is translated by hy)
  const FH = 'M-30 10C-36 -30 -10 -40 16 -36C40 -32 58 -16 80 4C76 14 58 22 30 26C0 32 -26 28 -30 10Z';
  const FH_LIT = rimD(FH, 6, 6), FH_SH = rimD(FH, -5, -6);
  const FMUZ = 'M-6 26C10 6 40 6 78 6C70 16 50 24 26 28C10 30 0 30 -6 26Z';
  const FMUZ_SH = rimD(FMUZ, -3, -5);
  // pointed cheek ruff at the back of the jaw (cream), overlapping the top of the neck
  const FRUFF = 'M2 12C-8 14 -20 15 -31 12L-24 20L-35 24L-21 27L-25 34L-9 29L2 27Z';
  const FTORSO = 'M-34 -172C-42 -130 -38 -100 -26 -84L28 -84C40 -100 42 -130 34 -172Z';
  const FVEST = 'M-33 -166C-40 -128 -36 -104 -28 -88L2 -76L30 -88C38 -104 40 -128 33 -166Q18 -150 2 -150Q-16 -150 -33 -166Z';
  const FVEST_LIT = rimD(FVEST, 5, 3), FVEST_SH = rimD(FVEST, -10, 0);
  const FSTRIPES = [-40, -24, -8, 8, 24, 40].map(x => `M${x + 1} -180H${x + 7}V-70H${x + 1}Z`).join('');
  const FTAIL = 'M6 0C-36 0 -74 -26 -82 -74C-88 -112 -70 -146 -46 -160C-56 -128 -50 -98 -32 -76C-20 -60 -4 -44 10 -24Z';
  const FTAIL_SH = 'M10 -24C-4 -44 -20 -60 -32 -76C-50 -98 -56 -128 -46 -160L-40 -170L60 -170L60 10Z'; // the inner (right) plane
  const FTAIL_TIP = 'M-46 -160C-62 -150 -74 -132 -78 -114C-71 -116 -64 -119 -58 -124C-60 -118 -60 -112 -58 -108C-53 -118 -51 -128 -50 -136C-50 -146 -48 -154 -46 -160Z';
  const FTAIL_LIT = rimD(FTAIL, 6, 5);
  const FCREAMV = 'M-14 -156L2 -134L18 -156Q2 -150 -14 -156Z';

  function felixArm(sx, sy, hx, hy, near) {
    const cx = (sx + hx) / 2, cy = (sy + hy) / 2 + 22;
    const col = near ? FX.fox : FX.foxDk, sh = near ? FX.foxDk : FX.foxDk2;
    let s = limbV(sx, sy, cx, cy, hx, hy, 13, 10, col, sh, { cap0: near });
    s += felixPaw(hx, hy, near);
    return s;
  }
  function felixPaw(x, y, near = true) {
    const c = near ? FX.paw : dk(FX.paw, .12);
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="10.5" fill="${c}"/>` + lune(x, y, 10.5, 10.5, 160, 280, near ? FX.pawLit : FX.paw) + lune(x, y, 10.5, 10.5, 340, 80, dk(c, .22));
  }
  // dark shoe, toe forward (+x), centred near (cx, cy) like style 1's ellipse (rx 18, ry 8)
  function felixShoe(cx, cy, rot = 0, near = true) {
    const c = near ? FX.shoe : dk(FX.shoe, .1);
    const d = `M-18 6Q-20 -4 -8 -7Q8 -9 16 -2Q20 2 18 6Z`;
    return `<g transform="translate(${f1(cx)} ${f1(cy)})${rot ? ` rotate(${f2(rot)})` : ''}"><path d="${d}" fill="${c}"/><path d="M-16 -1Q-14 -6 -6 -6.5Q4 -7.5 10 -4Q2 -4.5 -6 -3.5Q-12 -3 -16 -1Z" fill="${FX.shoeLit}"/><path d="M-18.5 4H18.5V7.5Q0 8.6 -18.5 7.5Z" fill="${dk(c, .3)}"/></g>`;
  }
  function felixLegStand(hx, fx, near) {
    // tapered stocking from the hip (hx,-92) to the ankle (fx,-10); far leg one step darker
    const col = near ? FX.leg : FX.legDk;
    return limbV(hx, -92, hx + (fx - hx) * .3, -50, fx, -10, 14, 10, col, dk(col, .2));
  }
  function felixRunLegsV(ph) {
    let s = '';
    [[-14, ph + Math.PI, false], [16, ph, true]].forEach(([hx, p, near]) => {
      const sw = Math.sin(p), lift = Math.max(0, Math.cos(p));
      const fx = hx + sw * 40, fy = -10 - lift * 30, kx = hx + sw * 18 + 16 * lift + 6, ky = -54 - lift * 16;
      const col = near ? FX.leg : FX.legDk;
      s += limbV(hx, -92, kx, ky, fx, fy, 14, 10, col, dk(col, .2));
      s += felixShoe(fx + 4, fy + 2, -sw * 18 - lift * 14, near);
    });
    return s;
  }
  function felixGrabV([x, y], a) {
    let s = '';
    for (let i = -1; i <= 1; i++) {
      const r = (a + i * 32) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), nx = -sn, ny = c;
      const bx = x + c * 7, by = y + sn * 7, tx = x + c * 17, ty = y + sn * 17;
      s += `<path d="M${f1(bx + nx * 3.4)} ${f1(by + ny * 3.4)}L${f1(tx)} ${f1(ty)}L${f1(bx - nx * 3.4)} ${f1(by - ny * 3.4)}Z" fill="${FX.paw}"/>`;
    }
    return s;
  }
  // the straw boater, in hat space (style 1: translate(6, hy-32) rotate(-8 + hatTip))
  function felixHat() {
    let s = '';
    // brim: a thin shade crescent (the brim's front edge) under a lit top face
    s += `<ellipse cx="0" cy="2.4" rx="56" ry="10" fill="${FX.strawDk}"/><ellipse cx="0" cy="0" rx="56" ry="10" fill="${FX.straw}"/>`;
    s += lune(0, 0, 56, 10, 190, 330, FX.strawLit);
    s += `<path d="M-50 0Q0 -9 50 0" stroke="${FX.strawDk}" stroke-width="1.6" fill="none" opacity=".45"/>`;
    // crown: front face, a shade side on the right, straw braid rows, the plum band, a lit oval top
    const cr = 'M-32 -2L-30 -30L32 -30L34 -2Z';
    s += `<path d="${cr}" fill="${FX.straw}"/>` + split(cr, 'M17 -34H40V2H19Z', FX.strawDk) + split(cr, 'M-36 -34H-21L-23 2H-36Z', FX.strawLit);
    s += STYLE.pat(cr, 'hstripes', 'd', .08);
    s += `<path d="M-31.5 -14H33.2L33.6 -4H-32.2Z" fill="${FX.band}"/><path d="M17.6 -14H33.2L33.6 -4H18.6Z" fill="${dk(FX.band, .2)}"/><path d="M-31.6 -11.6H33.3V-9.6H-31.7Z" fill="${FX.strawDk2}" opacity=".9"/>`;
    s += `<ellipse cx="1" cy="-30" rx="31" ry="5" fill="${FX.strawLit}"/>` + lune(1, -30, 31, 5, 350, 120, FX.straw);
    return s;
  }

  CH.felix = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', mood = o.mood || 'sly', talk = o.talk || 0;
    const chase = pose === 'chase', crank = pose === 'crank', ph = t * 13;
    const breathe = chase ? -Math.abs(Math.sin(ph)) * 7 : Math.sin(t * 2.6) * 2;
    let s = shadowV(0, 2, 64, 10, .5);
    if (chase) s += `<g transform="rotate(14 0 -8)">`;
    // tail: a plume split along its midline (lit outer plane, shade inner plane), a cream chevron tip
    const tw = chase ? -46 + Math.sin(ph) * 7 : Math.sin(t * 2.1) * 8;
    s += `<g transform="translate(-22 -92) rotate(${f2(tw)})"><path d="${FTAIL}" fill="${FX.fox}"/>` + split(FTAIL, FTAIL_SH, FX.foxDk) + rims(FTAIL, [[FTAIL_LIT, FX.foxLit]]) +
      STYLE.pat(FTAIL, 'chev', 'd', .07) + `<path d="${FTAIL_TIP}" fill="${FX.cream}"/>` + split(FTAIL_TIP, 'M-52 -170L-30 -170L-60 -100L-80 -100Z', FX.creamDk) + `</g>`;
    // legs
    if (chase) s += felixRunLegsV(ph);
    else s += felixLegStand(-14, -18, false) + felixLegStand(16, 20, true) + felixShoe(-22, -6, 0, false) + felixShoe(26, -6, 0, true);
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    const ca = o.crankA ?? t * 5, ccx = 88, ccy = -128 - breathe;
    const hands = crank ? [[-44, -110], [ccx + Math.cos(ca) * 22, ccy + Math.sin(ca) * 22]] : chase ? [[92 + Math.cos(ph) * 10, -176 + Math.sin(ph) * 8], [112 - Math.cos(ph) * 10, -146 - Math.sin(ph) * 8]] : {
      idle: [[-40, -110], [42, -110]], present: [[-44, -110], [104, -170]], paw: [[-44, -110], [92, -126]], lean: [[-44, -116], [70, -140]],
      spin: [[-44, -110], [96, -150 + Math.sin(t * 12) * 10]], flip: [[-44, -110], [80, -200]], shrug: [[-80, -168], [84, -170]], point: [[-44, -110], [104, -190]],
      rub: [[8 + Math.sin(t * 10) * 5, -128], [24 - Math.sin(t * 10) * 5, -130]],
    }[pose] || [[-40, -110], [42, -110]];
    s += felixArm(-26, -158, hands[0][0], hands[0][1], false);
    // head transform (as style 1): translate(0 nod) rotate(tilt 0 -180), then the head's own frame translate(0 hy)
    const hy = -206 + (o.headDy || 0), nod = talk * 2.5 * Math.sin(t * 8), tilt = o.tilt || 0;
    const ta = tilt * Math.PI / 180, tc = Math.cos(ta), ts = Math.sin(ta);
    const HT = (x, y) => { const Y = y + hy + 180; return [x * tc - Y * ts, x * ts + Y * tc - 180 + nod]; };
    const pt = p => f1(p[0]) + ' ' + f1(p[1]);
    // torso (fur shows at the shoulders and in the V)
    s += `<path d="${FTORSO}" fill="${FX.fox}"/>` + lune(0, -128, 38, 46, 300, 60, FX.foxDk);
    // THE NECK: shade-tone column; top corners ride with the head, foot buried under the vest
    {
      const tl = HT(-20, 6), tr = HT(31, 14), bl = [-24, -146], br = [27, -146];
      s += `<path d="M${pt(bl)}C${pt([bl[0] - 2, bl[1] - 16])} ${pt([tl[0] - 1, tl[1] + 16])} ${pt(tl)}L${pt(tr)}C${pt([tr[0] + 2, tr[1] + 14])} ${pt([br[0] + 3, br[1] - 16])} ${pt(br)}Z" fill="${FX.foxDk2}"/>`;
      // cream throat (in the head's shadow): from under the jaw (head frame) narrowing down to the bow tie
      const a = HT(2, 18), b = HT(24, 21);
      s += `<path d="M${pt(a)}L${pt(b)}C${pt([b[0] - 1, b[1] + 12])} 16 -164 5 -150C-4 -162 ${pt([a[0] - 1, a[1] + 12])} ${pt(a)}Z" fill="${FX.creamDk}"/>`;
    }
    // vest: honey with plum stripes, a lit rim (left), a shade plane (right), plum piping on the V, three gold buttons
    const vid = uid('fvest');
    s += `<clipPath id="${vid}"><path d="${FVEST}"/></clipPath><path d="${FVEST}" fill="${FX.vest}"/><g clip-path="url(#${vid})"><path d="${FSTRIPES}" fill="${FX.stripe}"/>` +
      `<path d="${FVEST_LIT}" fill="${PAL.milk}" fill-rule="evenodd" opacity=".32"/><path d="${FVEST_SH}" fill="#3a2117" fill-rule="evenodd" opacity=".2"/>` +
      `<path d="M14 -200Q24 -128 16 -60H60V-200Z" fill="#3a2117" opacity=".1"/></g>`;
    s += `<path d="M-33 -166Q-16 -150 2 -150Q18 -150 33 -166L33.6 -161.5Q18 -145.5 2 -145.5Q-16 -145.5 -33.4 -161.5Z" fill="${FX.trim}"/>`;
    [-124, -108, -92].forEach(y => s += button(2, y, 3.6));
    // shirt-front V (cream) and a small plum bow tie at its top
    s += `<path d="${FCREAMV}" fill="${FX.cream}"/><path d="M2 -134L18 -156Q10 -153 6 -152Z" fill="${FX.creamDk}"/>`;
    s += `<path d="M2 -152L-9 -158L-10 -146Z" fill="${FX.stripe}"/><path d="M2 -152L13 -158L14 -146Z" fill="${FX.stripeDk}"/><ellipse cx="2" cy="-152" rx="3.4" ry="3.8" fill="${FX.stripeDk}"/>`;
    // ── head ──
    s += `<g transform="translate(0 ${f2(nod)}) rotate(${f2(tilt)} 0 -180)"><g transform="translate(0 ${f1(hy)})">`;
    // ears (behind the head; the boater sits over their roots): split lengthwise, dark tips, rose inner on the near ear
    s += `<path d="M-14 -26L-6 -70L14 -34Z" fill="${FX.foxDk}"/><path d="M-6 -70L-11 -50L2 -52Z" fill="${FX.ear}"/>`;
    s += `<path d="M16 -34L30 -76L44 -28Z" fill="${FX.fox}"/><path d="M30 -76L44 -28L30 -31Z" fill="${FX.foxDk}"/><path d="M30 -76L24 -54L38 -54Z" fill="${FX.ear}"/><path d="M26 -40L31 -60L37 -38Z" fill="${FX.earIn}"/>`;
    // head planes
    s += `<path d="${FH}" fill="${FX.fox}"/>` + rims(FH, [[FH_LIT, FX.foxLit], [FH_SH, FX.foxDk]]);
    s += `<path d="${FMUZ}" fill="${FX.cream}"/>` + rims(FMUZ, [[FMUZ_SH, FX.creamDk]]);
    s += `<path d="${FRUFF}" fill="${FX.cream}"/>` + split(FRUFF, 'M-40 26L4 26L4 50L-40 50Z', FX.creamDk);
    // nose
    s += `<ellipse cx="80" cy="2" rx="7" ry="6" fill="${FX.nose}"/><ellipse cx="77.6" cy="-0.4" rx="2.6" ry="1.8" fill="${PAL.milk}" opacity=".55"/>`;
    // eyes: amber irises; lids by mood (sly, smug: heavy lids)
    const lid = { sly: .42, shock: 0, happy: .25, smug: .5, panic: 0, oops: .1 }[mood] ?? .4;
    const big = mood === 'shock' || mood === 'panic' ? 1.08 : 1;
    const eo = { look: o.look || [0, 0], blink: o.blink || 0, lid, skin: FX.fox, lash: FX.brow, iris: FX.iris, ink: FX.ink };
    s += eyeV(12, -10, 9.5 * big, 11.5 * big, { ...eo, pr: 6.5 }) + eyeV(38, -10, 11.5 * big, 12.5 * big, { ...eo, pr: 7.5 });
    // brows (tapered wedges; slant by intent: sly/smug cocked, shock/panic/oops raised at the inner ends)
    const bA = { sly: [-4, -14], shock: [-16, 16], happy: [0, 0], smug: [-2, -16], panic: [-18, 18], oops: [-10, 10] }[mood] || [0, 0];
    const bl = mood === 'shock' || mood === 'panic' ? -4 : 0;
    s += `<g transform="matrix(-1 0 0 1 24 0)">${browV(12, -24 + bl, 14, -bA[0], 4.4, FX.brow)}</g>` + browV(40, -26 + bl, 16, bA[1], 4.8, FX.brow);
    // grin: opens with talk (shock and panic gape); cream teeth along the upper lip, the gold tooth always shows
    const mo = clamp(talk) + (mood === 'shock' || mood === 'panic' ? .6 : 0);
    if (mo > .08) {
      const md = `M28 14Q52 ${f1(22 + mo * 14)} 74 10Q51 17 28 14Z`, mid = uid('fm');
      s += `<clipPath id="${mid}"><path d="${md}"/></clipPath><path d="${md}" fill="${FX.mouth}"/><g clip-path="url(#${mid})">`;
      if (mo > .35) s += `<ellipse cx="52" cy="${f1(18 + mo * 11)}" rx="12" ry="${f1(3 + mo * 2.5)}" fill="${FX.tongue}"/>`;
      s += `<path d="M26 12Q51 15 76 8L76 ${f1(11 + mo * 3)}Q51 ${f1(19 + mo * 3.5)} 26 ${f1(15 + mo * 3)}Z" fill="${FX.tooth}"/></g>`;
    } else s += `<path d="${smileD(28, 14, 52, 22, 74, 10, 1.6)}" fill="${FX.mouth}"/><path d="M72 9.6Q76 9 78 5.6Q77.4 10 73.6 12Z" fill="${FX.mouth}"/>`;
    const ty = 15 + Math.max(0, mo) * 2, th = 6 + Math.max(0, mo) * 2;
    s += `<path d="M48 ${f1(ty)}H55L54.4 ${f1(ty + th)}H48.6Z" fill="${PAL.gold}"/><path d="M48 ${f1(ty)}H51L50.8 ${f1(ty + th)}H48.6Z" fill="${PAL.goldLit}"/>`;
    if (o.toothGlint) s += star4(52, 4, 10, '#fff3c4', o.toothGlint);
    // the boater
    s += `<g transform="translate(6 -32) rotate(${f2(-8 + (o.hatTip || 0))})">${felixHat()}</g>`;
    s += `</g></g>`;
    // crank lever
    if (crank && o.crankArm !== false) {
      const [kx, ky] = hands[1], dx = kx - ccx, dy = ky - ccy, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 4.5, ny = dx / L * 4.5;
      s += `<circle cx="${ccx}" cy="${f1(ccy)}" r="11" fill="${PAL.greyD}"/><circle cx="${ccx - .8}" cy="${f1(ccy - .8)}" r="9.4" fill="${PAL.grey}"/>` + lune(ccx - .8, ccy - .8, 9.4, 9.4, 150, 300, PAL.greyL);
      s += `<path d="M${f1(ccx + nx)} ${f1(ccy + ny)}L${f1(kx + nx)} ${f1(ky + ny)}L${f1(kx - nx)} ${f1(ky - ny)}L${f1(ccx - nx)} ${f1(ccy - ny)}Z" fill="${PAL.greyL}"/><path d="M${f1(ccx)} ${f1(ccy)}L${f1(kx)} ${f1(ky)}L${f1(kx - nx)} ${f1(ky - ny)}L${f1(ccx - nx)} ${f1(ccy - ny)}Z" fill="${PAL.grey}"/>`;
      s += `<circle cx="${ccx}" cy="${f1(ccy)}" r="4" fill="${PAL.greyD}"/><circle cx="${f1(kx)}" cy="${f1(ky)}" r="7" fill="${PAL.verm}"/>` + lune(kx, ky, 7, 7, 150, 300, PAL.vermLit);
    }
    s += felixArm(28, -158, hands[1][0], hands[1][1], true);
    if (chase) s += felixGrabV(hands[1], -30) + felixGrabV(hands[0], -60);
    if (o.holdSign) s += o.holdSign;
    s += `</g>`;
    if (chase) s += `</g>`;
    return place(o, s);
  };

  // ═════════════ BENNY BEAN ═════════════
  // A fresh-green bean pod with planar shading (lit rim upper left, shade rim lower right, two pea bumps), a denim-blue
  // backward cap split into panels, brass goggles, cream sneakers. Same anchors as style 1: feet (0,0); shoulders
  // (-26,-138) far and (30,-138) near; hands per pose (below, unchanged); eyes (-6,-198) and (20,-196); cap to ~-288.
  // Moods: happy cocky worried surprised determined skeptic pray joy flop (+ sleep: eyes closed; excited: brows up).
  // determined: brows down hard and a set mouth that opens into an angry SHOUT with talk (Ep2 n02 "DON'T TOUCH THEM!").
  const BN0 = {
    bean: '#8cb45a', beanLit: '#a8cb78', beanDk: dk('#8cb45a', .22), pea: lit('#8cb45a', .16), peaDk: '#86ad56', seam: dk('#8cb45a', .34),
    stem: '#6f9a45', stemDk: dk('#6f9a45', .2),
    limb: '#5f8a3a', limbFar: dk('#5f8a3a', .14), limbDk: dk('#5f8a3a', .24), hand: '#b0d184', handLit: '#c6e0a2', handDk: '#93b86a',
    leg: '#557c34', legFar: dk('#557c34', .14),
    cap: '#5279a3', capLit: '#6d93b9', capDk: dk('#5279a3', .22), capDk2: dk('#5279a3', .36), button: PAL.ochre, buttonLit: PAL.ochreLit,
    strap: PAL.bark, strapLit: PAL.wood, rim: PAL.ochreDk, rimLit: PAL.ochre, lens: '#a9ccd0', lensDk: '#8fb5bb', glint: PAL.milk,
    shoe: PAL.milk, shoeDk: PAL.paper2, sole: '#8a7d70', stripe: '#5279a3',
    eyeW: PAL.eyeW, ink: PAL.ink, brow: '#3f3a22', mouth: '#5f2a2c', tongue: '#d9776b', teeth: PAL.milk, blush: PAL.coral,
    cloth: '#eef0ea', clothDk: '#c9d3d6', whistle: PAL.woodLit, whistleDk: PAL.wood,
  };
  // flour ghost: every colour slides toward a plaster white by g, keeping its relative value (no filter)
  const ghostC = new Map();
  function ghost(c) {
    let v = ghostC.get(c); if (v) return v;
    const [r, g, b] = STYLE.rgb(c), L = (.3 * r + .59 * g + .11 * b) / 255;
    v = mix('#867d71', '#fbf7ee', Math.pow(clamp(L), .7)); ghostC.set(c, v); return v;
  }
  const palC = new Map();
  function bennyPal(g) {
    if (g <= .004) return BN0;
    const key = f2(g); let P = palC.get(key); if (P) return P;
    const keep = { ink: .3, mouth: .5, brow: .55, tongue: .6 };
    P = {}; for (const k in BN0) P[k] = mix(BN0[k], ghost(BN0[k]), g * (keep[k] || .92));
    palC.set(key, P); return P;
  }
  const BBODY = 'M-6 -252C26 -254 42 -232 40 -204C48 -186 46 -164 38 -150C47 -132 45 -112 36 -100C43 -82 38 -62 24 -48C12 -36 -8 -34 -20 -42C-32 -52 -38 -70 -34 -96C-41 -110 -41 -130 -36 -150C-43 -166 -43 -186 -38 -204C-42 -230 -34 -250 -6 -252Z';
  const BBODY_LIT = rimD(BBODY, 7, 5), BBODY_SH = rimD(BBODY, -10, -4);
  const BSTEM = 'M-24 -50Q-47 -46 -61 -27Q-40 -34 -20 -38Z';
  const BCAP = 'M-40 -232Q-38 -282 2 -284Q40 -282 42 -234Q2 -244 -40 -232Z';
  const BCAP_LIT = rimD(BCAP, 6, 6);
  const BBRIM = 'M-38 -236Q-70 -238 -84 -226Q-62 -220 -36 -226Z';
  const BSHOE_L = 'M-38 -2Q-36 -16 -18 -14Q-6 -12 -6 -2Z', BSHOE_R = 'M8 -2Q8 -14 22 -14Q38 -16 40 -2Z';
  const BSHOE_ROT = 'M-16 0Q-14 -13 2 -13Q18 -14 20 0Z';

  function bennyShoe(d, x0, x1, P, far) {
    // cream upper, shade on the heel side, a blue stripe and a grey sole
    const c = far ? P.shoeDk : P.shoe;
    return `<path d="${d}" fill="${c}"/>` + split(d, `M${x0 - 4} -20H${x0 + (x1 - x0) * .32}V2H${x0 - 4}Z`, far ? dk(P.shoeDk, .1) : P.shoeDk) +
      `<path d="M${x0 + 3} -8.2H${x1 - 4}V-5.6H${x0 + 3}Z" fill="${P.stripe}"/><path d="M${x0 - .5} -3.2H${x1 + .5}V0Q${(x0 + x1) / 2} 1 ${x0 - .5} 0Z" fill="${P.sole}"/>`;
  }
  function bennyShoeRot(P) {
    return `<path d="${BSHOE_ROT}" fill="${P.shoe}"/>` + split(BSHOE_ROT, 'M-20 -16H-6V2H-20Z', P.shoeDk) + `<path d="M-12 -6.3H14V-3.7H-12Z" fill="${P.stripe}"/><path d="M-16.5 -1.4H20.5V1.6H-16.5Z" fill="${P.sole}"/>`;
  }
  function bennyHand(x, y, P, far) {
    const c = far ? P.handDk : P.hand;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="${c}"/>` + lune(x, y, 10, 10, 330, 100, far ? dk(P.handDk, .12) : P.handDk) + lune(x, y, 9.4, 9.4, 170, 270, far ? P.hand : P.handLit);
  }
  function bennyArm(sx, sy, [hx, hy], bend, P, far) {
    const col = far ? P.limbFar : P.limb;
    return limbV(sx, sy, (sx + hx) / 2 + bend, (sy + hy) / 2 + 18, hx, hy, 7.5, 6.5, col, far ? dk(P.limbFar, .14) : P.limbDk, { cap0: true }) + bennyHand(hx, hy, P, far);
  }
  function mapleLeafV(x, y, rot, sc, col) {
    const d = 'M0 0L-1 -6L-9 -4L-7 -8L-13 -13L-9 -14L-11 -20L-5 -17L-4 -21L0 -27L4 -21L5 -17L11 -20L9 -14L13 -13L7 -8L9 -4L1 -6Z';
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(sc)})"><path d="${d}" fill="${lit(col, .08)}"/>` + split(d, 'M0 2H16V-30H0Z', dk(col, .18)) + `<path d="M0 -1V-20" stroke="${dk(col, .35)}" stroke-width="1.2"/></g>`;
  }
  function mapleBowtieV(x, y, P) {
    const c = P === BN0 ? PAL.coral : P.blush;
    return mapleLeafV(x - 2, y, -96, 1.05, c) + mapleLeafV(x + 2, y, 96, 1.05, c) + `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="6.5" fill="${P === BN0 ? PAL.vermDk : dk(P.blush, .2)}"/><path d="M${x - 2.6} ${y - 2.8}Q${x} ${y - 4.6} ${x + 2.6} ${y - 2.8}Q${x} ${y - 3.4} ${x - 2.6} ${y - 2.8}Z" fill="${PAL.vermLit}"/>`;
  }
  function bennyBulb(bx, by, k) {
    let s = `<g transform="translate(${f1(bx)} ${f1(by)}) scale(${f2(Ease.back(k) * .9)})"><circle r="32" fill="url(#stGlow)"/>`;
    const g = 'M-10 6C-22 -4 -16 -24 0 -24C16 -24 22 -4 10 6L8 14H-8Z';
    s += `<path d="${g}" fill="${PAL.honeyLit}"/>` + split(g, 'M2 -30H30V16H6Z', PAL.honey) + `<path d="M-8 -14Q-8 -20 -2 -21" stroke="${PAL.milk}" stroke-width="3" fill="none"/>`;
    s += `<path d="M-8 14H8V22H-8Z" fill="${PAL.greyL}"/><path d="M2 14H8V22H2Z" fill="${PAL.grey}"/><path d="M-8 17H8" stroke="${PAL.greyD}" stroke-width="1.4"/>`;
    return s + `</g>`;
  }
  function bennyFlourPuffV(x, y, k, t) {
    if (k <= 0) return '';
    let s = `<g opacity="${f2(k)}">`;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + t * .4, r = 16 + hash(i * 3.3) * 14, cx = x + Math.cos(a) * r * 1.5, cy = y + Math.sin(a) * r * .7, rr = 12 + hash(i * 1.7) * 10;
      s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr)}" fill="${PAL.milk}" opacity=".8"/>` + lune(cx, cy, rr, rr, 20, 150, PAL.paper2, 'opacity=".55"');
    }
    return s + `</g>`;
  }
  // flour dusting: patches on the body + flour sifting down + a puff at the feet (style 1 positions)
  function bennyFlourV(o, dy, k) {
    const t = o.t || 0, g = clamp((k - .3) / .7);
    let out = '';
    const pa = clamp(k * 2.4) * (1 - g * .5);
    if (pa > .01 && o.pose !== '_flop') {
      out += `<g transform="translate(0 ${f2(dy)})" opacity="${f2(pa)}">`;
      out += `<path d="M-34 -268Q-20 -290 4 -288Q30 -286 38 -266Q20 -276 4 -272Q-14 -276 -34 -268Z" fill="${PAL.milk}" opacity=".9"/>`;
      [[-20, -232, 14, -10], [26, -220, 10, 20], [-28, -150, 13, -30], [30, -132, 11, 15], [-6, -104, 15, 5], [20, -74, 12, -20], [-24, -62, 10, 30]].forEach(([x, y, r, a], j) => {
        out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * .55)}" transform="rotate(${a} ${x} ${y})" fill="${PAL.milk}" opacity=".55"/>`;
        for (let i = 0; i < 6; i++) out += `<circle cx="${f1(x + (hash(j * 9 + i) - .5) * r * 2.4)}" cy="${f1(y + (hash(j * 7 + i * 3) - .5) * r * 1.4)}" r="${f1(1.2 + hash(j + i * 5) * 2.2)}" fill="${PAL.milk}" opacity=".9"/>`;
      });
      out += `</g>`;
    }
    if (!o._noFall) {
      for (let i = 0; i < 12; i++) { const ph = (t * .55 + hash(i * 2.7)) % 1, x = -34 + hash(i * 1.3) * 76 + Math.sin(t * 2 + i) * 4, y = lerp(-240, -4, ph); out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.4 + hash(i * 4.1) * 1.8)}" fill="${PAL.milk}" opacity="${f2(k * (1 - ph) * .9)}"/>`; }
      out += bennyFlourPuffV(4, -6, k * .55, t);
    }
    return out;
  }

  CH.benny = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', mood = o.mood || 'happy', talk = o.talk || 0;
    if (pose === 'flop') return place(o, bennyFlopV(o));
    const k = o.flour ? clamp(o.flour === true ? 1 : o.flour) : 0;
    const P = bennyPal(o._g !== undefined ? o._g : clamp((k - .3) / .7));
    const breathe = Math.sin(t * 2.2) * 2;
    const bounce = pose === 'excited' ? Math.abs(Math.sin(t * 8)) * 8 : 0;
    const sit = pose === 'count', armful = o.carry === 'scratchers';
    let s = o._noShadow ? '' : shadowV(0, 2, 56, 9, .5);
    // legs + sneakers
    if (sit) {
      s += limbV(0, -16, 40, -22, 74, -18, 7, 6.5, P.legFar, null);
      s += `<g transform="translate(78 -30) rotate(-84)">${bennyShoeRot({ ...P, shoe: P.shoeDk, shoeDk: dk(P.shoeDk, .1) })}</g>`;
    } else if (pose !== '_flop') {
      s += limbV(-12, -50, -14, -28, -18, -10, 7.5, 6.5, P.legFar, null) + limbV(14, -50, 16, -28, 20, -10, 7.5, 6.5, P.leg, dk(P.leg, .16));
      s += bennyShoe(BSHOE_L, -38, -6, P, true) + bennyShoe(BSHOE_R, 8, 40, P, false);
    }
    const bodyDy = -bounce + breathe * .5 + (sit ? 34 : 0);
    s += `<g transform="translate(0 ${f2(bodyDy)})">`;
    const shoulderY = -138;
    const handPos = armful && (pose === 'idle' || pose === 'walk') ? [[-10, -92], [44, -116]] : {
      trophy: [[-46, -306], [58, -308]], count: [[38, -132], [58 + Math.cos(t * 9) * 5, -150 + Math.sin(t * 9) * 5]], _flop: [[-30, -150], [44, -150]],
      idle: [[-54, -78], [56, -80]], point: [[-50, -80], [92, -170]], shrug: [[-74, -150], [78, -152]],
      excited: [[-70, -210], [72, -214]], whistle: [[-50, -80], [64, -150]], drum: [[-50, -80], [58, -100 + Math.abs(Math.sin(t * 14)) * 6]],
      goalie: [[-80, -190], [84, -192]], pray: [[4, -118], [12, -118]], hold: [[-50, -80], [70, -120]], cap: [[-50, -80], [30, -250]], think: [[-50, -80], [36, -150]],
      reach: [[-50, -80], [96, -136]], wave: [[-50, -80], [80, -200 + Math.sin(t * 10) * 14]],
    }[pose] || [[-54, -78], [56, -80]];
    s += bennyArm(-26, shoulderY, handPos[0], -10, P, true);
    // the pod: stem tip, body planes, pea bumps, seam
    s += `<path d="${BSTEM}" fill="${P.stem}"/>` + split(BSTEM, 'M-60 -40L-20 -44L-20 -20L-60 -20Z', P.stemDk);
    s += `<path d="${BBODY}" fill="${P.bean}"/>` + rims(BBODY, [[BBODY_LIT, P.beanLit], [BBODY_SH, P.beanDk]]);
    [[-2, -128, 22, 18], [0, -86, 20, 16]].forEach(([x, y, rx, ry]) => s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${P.pea}"/>` + lune(x, y, rx, ry, 330, 110, P.peaDk));
    s += `<path d="M-28 -200C-34 -150 -32 -100 -24 -56" stroke="${P.seam}" stroke-width="2.4" fill="none" opacity=".45"/>`;
    // face
    const determined = mood === 'determined', mo = clamp(talk);
    const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: P.bean, lash: P.seam, ink: P.ink, white: P.eyeW };
    if (mood === 'pray' || mood === 'flop' || mood === 'sleep') eo.closed = true;
    if (mood === 'joy') eo.closed = 'happy';
    if (determined) eo.lid = .14 + mo * .16;   // a glare under the lowered brows
    if (sit) { eo.sparkle = true; eo.lid = .18; if (!o.look) eo.look = [.6, .55]; }
    const wide = mood === 'surprised' || mood === 'excited' ? 1.07 : 1;
    s += eyeV(-6, -198, 11 * wide, 14 * wide, { ...eo, pr: 6.8 }) + eyeV(20, -196, 13 * wide, 15 * wide, { ...eo, pr: 7.8, skin: P.bean });
    // brows [far, near], in STYLE.brow's geometry (+ = right end lower); the far brow is mirrored so its thick end is inner
    let bA = { happy: [0, 0], cocky: [-6, -12], worried: [-16, 16], surprised: [-10, 10], determined: [16, -16], skeptic: [0, -14], pray: [6, -6], joy: [0, 0], flop: [-16, 16], excited: [-8, 8] }[mood] || [0, 0];
    let by = { surprised: -4, excited: -4, joy: -2, determined: 2, sleep: 2 }[mood] || 0;
    if (determined) { bA = [16 + mo * 8, -16 - mo * 8]; by += mo * 2; }
    s += `<g transform="translate(-12 0) scale(-1 1) translate(12 0)">${browV(-18, -220 + by, 15, -bA[0], 4.8, P.brow)}</g>` + browV(21, -220 + by - (mood === 'skeptic' ? 3 : 0), 17, bA[1], 5, P.brow);
    // folk blush
    if (!determined) s += STYLE.blush(35, -181, 1.9, { op: mood === 'joy' || mood === 'excited' ? .6 : .34, col: P.blush });
    // mouth
    if (determined) {
      // continuous: a set frown (a thin arch) at talk 0 that opens into a wide bell-shaped SHOUT, its corners pulled
      // down and out, the upper lip arched high over a row of teeth, the tongue low: it never reads as a grin
      const op = mo, lx = -7 - op * 3, ly = -166 + op * 11, rx = 33 + op * 3, ry = -168 + op * 11, top = -172 - op * 12, bc = -170 + op * 17;
      const md = `M${f1(lx)} ${f1(ly)}C${f1(lx + 4)} ${f1(top)} ${f1(rx - 4)} ${f1(top)} ${f1(rx)} ${f1(ry)}Q13 ${f1(bc)} ${f1(lx)} ${f1(ly)}Z`;
      if (op > .1) {
        const id = uid('bm'), tt = clamp((op - .15) * 1.6) * 6.5;
        s += `<clipPath id="${id}"><path d="${md}"/></clipPath><path d="${md}" fill="${P.mouth}"/><g clip-path="url(#${id})">`;
        if (op > .3) s += `<ellipse cx="13" cy="${f1((ly + ry) / 4 + bc / 2 + 1)}" rx="${f1(9 + op * 4)}" ry="${f1(3 + op * 3.5)}" fill="${P.tongue}"/>`;
        if (tt > .5) s += `<path d="M${f1(lx - 4)} ${f1(ly)}C${f1(lx + 4)} ${f1(top - 1)} ${f1(rx - 4)} ${f1(top - 1)} ${f1(rx + 4)} ${f1(ry)}L${f1(rx + 4)} ${f1(ry + tt)}C${f1(rx - 4)} ${f1(top + tt)} ${f1(lx + 4)} ${f1(top + tt)} ${f1(lx - 4)} ${f1(ly + tt)}Z" fill="${P.teeth}"/>`;
        s += `</g>`;
      } else s += `<path d="${md}" fill="${P.mouth}"/>`;
    } else if (mo > .08 || mood === 'joy') {
      const m = Math.max(mo, mood === 'joy' ? .5 : 0), id = uid('bm');
      const md = `M-8 -168Q12 -164 34 -172Q30 ${f1(-160 + m * 20)} 12 ${f1(-156 + m * 20)}Q-4 ${f1(-158 + m * 16)} -8 -168Z`;
      s += `<clipPath id="${id}"><path d="${md}"/></clipPath><path d="${md}" fill="${P.mouth}"/><g clip-path="url(#${id})">`;
      if (m > .4) s += `<ellipse cx="12" cy="${f1(-158 + m * 16)}" rx="11" ry="5" fill="${P.tongue}"/>`;
      s += `<path d="M-10 -169Q12 -165 36 -173L36 -167Q12 -159 -10 -164Z" fill="${P.teeth}"/></g>`;
    } else {
      const flat = mood === 'worried' || mood === 'flop';
      s += `<path d="${smileD(-8, -170, 12, flat ? -171 : -159, 34, -172, flat ? 1.5 : 1.8)}" fill="${P.mouth}"/>`;
      if (!flat && mood !== 'sleep') s += `<path d="M31 -174Q36 -172 37 -167.5Q34.4 -170.6 30.6 -171.8Z" fill="${P.mouth}"/>`;
    }
    // backward cap (brim to the back), panels, button; goggles on their strap
    s += `<path d="${BBRIM}" fill="${P.capDk}"/><path d="M-38 -236Q-70 -238 -84 -226L-80 -228Q-64 -233 -38 -231Z" fill="${P.cap}"/>`;
    s += `<path d="${BCAP}" fill="${P.cap}"/>` + split(BCAP, 'M16 -290Q30 -262 26 -230H50V-290Z', P.capDk) + rims(BCAP, [[BCAP_LIT, P.capLit]]);
    s += `<path d="M2 -283Q-16 -266 -20 -238M2 -283Q18 -266 20 -240" stroke="${P.capDk2}" stroke-width="1.8" fill="none" opacity=".5"/>`;
    s += `<circle cx="2" cy="-283" r="5.4" fill="${P.button}"/>` + lune(2, -283, 5.4, 5.4, 150, 300, P.buttonLit);
    s += `<path d="M-42 -241Q2 -253 44 -239L44 -233Q2 -247 -42 -235Z" fill="${P.strap}"/><path d="M-42 -241Q2 -253 44 -239L44 -237.4Q2 -251.4 -42 -239.4Z" fill="${P.strapLit}"/>`;
    for (const [gx, gy] of [[6, -246], [32, -242]]) {
      s += `<circle cx="${gx}" cy="${gy}" r="14.5" fill="${P.rim}"/>` + lune(gx, gy, 14.5, 14.5, 150, 300, P.rimLit);
      s += `<circle cx="${gx}" cy="${gy}" r="9.6" fill="${P.lens}"/>` + lune(gx, gy, 9.6, 9.6, 330, 120, P.lensDk);
      s += `<path d="M${gx - 6} ${gy - 2}Q${gx - 5} ${gy - 6} ${gx - 1} ${gy - 7}" stroke="${P.glint}" stroke-width="2.6" fill="none"/>`;
    }
    if (o.bowtie === 'maple') s += mapleBowtieV(8, -147, P);
    if (pose === 'trophy' && o.holding) s += `<g transform="translate(6 -322)">${o.holding}</g>` + bennyHand(-46, -306, P, true);
    if (sit) s += STYLE.coin(38, -150, 15, { glow: .7 }) + bennyHand(38, -132, P, true) + star4(28, -160, 12 * (.5 + .5 * Math.abs(Math.sin(t * 3))), '#fff3c4');
    if (armful && typeof backScratcher === 'function') {
      [[-22, -78, 62], [-16, -86, 70], [-24, -94, 76], [-12, -72, 56], [-18, -100, 82], [-8, -90, 66]].forEach(([x, y, a]) => { s += backScratcher(x, y, .86, a); });
      s += bennyHand(-10, -92, P, true);
    }
    // near arm
    s += bennyArm(30, shoulderY, handPos[1], 10, P, false);
    if (sit) {
      const [cx, cy] = handPos[1];
      const cl = `M${f1(cx - 8)} ${f1(cy - 6)}Q${f1(cx + 6)} ${f1(cy - 12)} ${f1(cx + 12)} ${f1(cy)}Q${f1(cx + 16)} ${f1(cy + 16)} ${f1(cx + 8)} ${f1(cy + 26)}Q${f1(cx)} ${f1(cy + 18)} ${f1(cx - 4)} ${f1(cy + 22)}Q${f1(cx - 10)} ${f1(cy + 8)} ${f1(cx - 8)} ${f1(cy - 6)}Z`;
      s += `<path d="${cl}" fill="${P.cloth}"/>` + split(cl, `M${f1(cx + 2)} ${f1(cy - 14)}H${f1(cx + 20)}V${f1(cy + 30)}H${f1(cx + 4)}Z`, P.clothDk) + bennyHand(cx, cy, P, false);
    }
    if (armful) s += bennyHand(handPos[1][0], handPos[1][1], P, false);
    if (pose === 'whistle' && o.prop !== false) s += `<g transform="translate(${handPos[1][0]} ${handPos[1][1]}) rotate(-30)"><path d="M-6 -26H6V14H-6Z" fill="${P.whistle}"/><path d="M1.5 -26H6V14H1.5Z" fill="${P.whistleDk}"/><path d="M-6 -26H6V-21H-6Z" fill="${dk(P.whistleDk, .2)}"/><circle cx="0" cy="-12" r="2.5" fill="${P.ink}"/><circle cx="0" cy="-2" r="2.5" fill="${P.ink}"/></g>`;
    if (o.bulbs) for (let i = 0; i < 5; i++) {
      const a = -2.6 + i * .55, kk = clamp((o.bulbs - i * .18) * 3); if (kk <= 0) continue;
      s += bennyBulb(4 + Math.cos(a) * 120, -200 + Math.sin(a) * 110, kk);
    }
    s += `</g>`;
    if (sit) {
      s += limbV(10, -8, 46, -10, 86, -8, 7.5, 7, P.leg, dk(P.leg, .16));
      s += `<g transform="translate(92 -18) rotate(-86)">${bennyShoeRot(P)}</g>`;
    }
    if (sit && o.row) for (let i = 0; i < o.row; i++) s += STYLE.coin(118 + i * 24, -10, 9, { glow: .25 });
    if (k && o.pose !== '_flop') s += bennyFlourV(o, bodyDy, k);
    return place(o, s);
  };
  // face-first flop onto the floor (o.sack: the acorn-flour sack under his head; o.puff 0..1: flour cloud)
  function bennyFlopV(o) {
    const t = o.t || 0, k = o.flour ? clamp(o.flour === true ? 1 : o.flour) : 0, g = clamp((k - .3) / .7), P = bennyPal(g);
    let s = shadowV(0, 2, 150, 11, .5);
    const raise = o.sack ? 1 : 0;
    if (o.sack) s += bennyFlourSack(150, 0);
    s += limbV(-80, -34, -110, -32, -140, -26, 7.5, 6.5, P.legFar, null) + limbV(-82, -16, -112, -14, -146, -10, 7.5, 6.5, P.leg, null);
    s += `<g transform="translate(-142 -28) rotate(-100)">${bennyShoeRot(P)}</g><g transform="translate(-150 -12) rotate(-96)">${bennyShoeRot(P)}</g>`;
    const inner = CH.benny({ ...o, x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, pose: '_flop', mood: o.mood || 'flop', look: [0, 0], flour: 0, _g: g, _noShadow: true, talk: (o.talk || 0) * .5 });
    s += `<g transform="translate(-112 ${raise ? -48 : -42}) rotate(${raise ? 80 : 92})">${inner}</g>`;
    s += bennyFlourPuffV(raise ? 96 : 150, raise ? -70 : -20, clamp(o.puff || 0), t);
    return s;
  }
  // the ACORN FLOUR sack (global, same name and signature as style 1: Ep2 shots_b.js draws it next to Benny's flop, and
  // the flop above calls the global, so the two always match). v2/props2.js (loaded later) also restyles this global;
  // this burlap version is only a fallback, installed from V2_LATE if nothing else has replaced the style-1 sack.
  // A burlap sack, origin at its bottom centre, about 104 x 80; woven texture, a tied ear, a stamped acorn label.
  const S1_SACK = bennyFlourSack;
  const sackV = function (x, y) {
    const sk = 'M-48 0Q-56 -30 -44 -52Q-30 -64 0 -62Q30 -64 44 -52Q56 -30 48 0Q0 6 -48 0Z';
    let s = `<g transform="translate(${f1(x)} ${f1(y)})"><path d="${sk}" fill="${PAL.paper2}"/>` + split(sk, 'M18 -70Q34 -30 22 8H60V-70Z', PAL.paper3) + split(sk, 'M-60 -70H-30Q-42 -30 -34 8H-60Z', PAL.paper) + STYLE.pat(sk, 'weave', 'd', .08);
    s += `<path d="M-30 -60Q-38 -72 -24 -76Q-18 -66 -12 -62Z" fill="${PAL.paper2}"/><path d="M-24 -76Q-18 -66 -12 -62L-20 -61Q-22 -68 -24 -76Z" fill="${PAL.paper3}"/><path d="M-32 -58Q-20 -64 -10 -60L-11 -56Q-20 -60 -31 -54Z" fill="${PAL.wood}"/>`;
    s += `<path d="M-28 -40H28V-2Q0 1 -28 -2Z" fill="${PAL.milk}" opacity=".7"/>` + GEO.acorn(-16, -24, .2) + `<text x="8" y="-22" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="12" fill="${PAL.woodDk}">ACORN</text><text x="8" y="-9" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="10" fill="${PAL.woodDk}">FLOUR</text>`;
    s += `<path d="M-40 -18l8 2M30 -32l8 -2M-12 -6l6 3" stroke="${PAL.paper3}" stroke-width="1.6"/></g>`;
    return s;
  };
  V2_LATE.push(() => { if (bennyFlourSack === S1_SACK) bennyFlourSack = sackV; });
}
