// v2/chars_c.js: folk-modern art style (style 2): Professor Hoot (owl), Mrs. Turnip, the magpies, the birdie, Sheriff Goose.
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
// Each rig keeps the EXACT API of its style-1 version (engine/chars.js, engine/chars2.js): the same options, poses, moods,
// feet origin, anchor points and overall size, so every existing shot frames it the same way. Flat planes, light from the
// upper left (lit plane upper left, shade plane lower right), tone-on-tone patterns on large planes only, no outlines, no
// filters, no gradients (except the soft cast shadow and the coin glow).
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, luneD = STYLE.luneD, eyeV = STYLE.eye, browV = STYLE.brow, mixC = STYLE.mix, pat = STYLE.pat;
  const { poly, split } = GEO;
  const pts = a => a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const fillP = (d, c, ex) => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  // a plane clipped to shape d, with an opacity (tone overlays that darken or lighten several colour bands at once)
  function clipFill(d, clipD, col, op) {
    const id = uid('stcc');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${clipD}" fill="${col}" clip-path="url(#${id})"${op !== undefined ? ` opacity="${f2(op)}"` : ''}/>`;
  }
  const shadowV = (x, y, rx, ry, op = .5) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, op * 1.7))}"/>`;
  // brows for a front-facing face, mirrored about cx: k > 0 lowers the inner ends (stern), k < 0 lifts them (worried,
  // surprised). k may be [left, right]. The wedge is thick at the inner end and tapers outward.
  function browsV(cx, cy, sep, w, k, th, col) {
    const [kl, kr] = Array.isArray(k) ? k : [k, k];
    return `<g transform="translate(${f1(2 * cx)} 0) scale(-1 1)">${browV(cx + sep, cy, w, -kl, th, col)}</g>` + browV(cx + sep, cy, w, -kr, th, col);
  }
  // a tapered limb along a quadratic curve a -> c -> b (no strokes); the half that faces lower right gets colDk
  function limbV(a, c, b, w0, w1, col, colDk) {
    const n = 8, L = [], R = [], M = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      const x = v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], y = v * v * a[1] + 2 * v * u * c[1] + u * u * b[1];
      const dx = 2 * v * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), dy = 2 * v * (c[1] - a[1]) + 2 * u * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1;
      const w = lerp(w0, w1, u) / 2, nx = -dy / l * w, ny = dx / l * w;
      L.push([x + nx, y + ny]); R.push([x - nx, y - ny]); M.push([x, y]);
    }
    let s = fillP(`M${pts(L)}L${pts(R.slice().reverse())}Z`, col);
    if (colDk) {
      const m = n >> 1, sideL = (L[m][0] - M[m][0]) + (L[m][1] - M[m][1]) > 0;
      s += fillP(`M${pts(sideL ? L : R)}L${pts(M.slice().reverse())}Z`, colDk);
    }
    return s;
  }
  // mitten hand: a disc with a shade lune on the lower right and a small lit lune on the upper left
  const mittenV = (x, y, r, col, colDk) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}"/>` + lune(x, y, r, r, 320, 130, colDk || dk(col, .16)) + lune(x, y, r * .9, r * .9, 175, 255, lit(col, .25));
  // folk heart (split down the middle) and a four-point twinkle
  const heartV = (x, y, r, col = PAL.coral, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 10)})" opacity="${f2(op)}"><path d="M0 8C-12 0 -12 -9 -5 -9C-2 -9 0 -6 0 -4C0 -6 2 -9 5 -9C12 -9 12 0 0 8Z" fill="${col}"/><path d="M0 8C12 0 12 -9 5 -9C2 -9 0 -6 0 -4Z" fill="${dk(col, .16)}"/><circle cx="-5" cy="-4" r="1.8" fill="${PAL.milk}" opacity=".8"/></g>`;
  const star4V = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  // a teardrop (tears), split lit / shade
  const tearV = (x, y, k = 1, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(op)}"><path d="M0 -7C3 -2 5 1 5 3A5 5 0 0 1 -5 3C-5 1 -3 -2 0 -7Z" fill="#bcd6dc"/><path d="M0 -7C3 -2 5 1 5 3A5 5 0 0 1 0 8Z" fill="#9dbcc6"/><circle cx="-1.8" cy="2.4" r="1.3" fill="${PAL.milk}"/></g>`;

  // ═════════════ PROFESSOR HOOT (great horned owl) ═════════════
  // A tall tawny egg of a bird under a teal tweed capelet: rufous-rimmed facial disc split lit/shade, two-tone ear tufts,
  // big amber eyes with lashes, half-moon reading glasses on a bead chain, an acorn brooch, barred cream bib, layered
  // wings and ochre talons. Teal against the warm library keeps her from turning to mud.
  // Same anchors as style 1: feet at (0,0); body -236..-13 (x ±94); head centre (0, hy = -196 + talk bob), rx 70 ry 56;
  // ear tufts to hy-76; wings hinge at (±64,-150) with the style-1 pose angles; glasses at hy+10..hy+28.
  // Options: t, talk, blink, look, pose idle|gesture|present|book|wink|point, wink, tilt. Opt-in: mood happy (default)|
  // surprised|stern|worried|joy, lid.
  const OW = {
    body: '#c9955a', bodyLit: '#d9ad73', bodyDk: '#a7743f', back: '#86583a', disc: '#f3e3c2', discDk: '#e2cba3', rim: '#ab6440',
    belly: '#f4e6c9', bellyDk: '#e2cda8', bar: '#a8764a', wing: '#a77144', wingLit: '#bd8a57', wingDk: '#875735', buff: '#ebd09f',
    cape: PAL.teal, capeLit: PAL.tealLit, capeDk: PAL.tealDk, check: PAL.coralDk, beak: '#83766b', beakLit: '#a09284', beakDk: '#62574e',
    mouth: '#5e2a2c', tongue: '#d77a6c', talon: PAL.ochre, claw: PAL.inkSoft, frame: PAL.ochreDk, brow: '#6b4229', iris: '#eaae46', ink: PAL.ink,
  };
  const OWL_WING = 'M0 0C40 10 60 60 52 120C40 110 20 100 6 90C-6 60 -6 20 0 0Z';
  // the wing hangs from its hinge (0,0) down to the tip (52,120); outerLit: the outer half faces the light (left wing)
  function owlWingV(outerLit) {
    let s = fillP(OWL_WING, OW.wing);
    s += split(OWL_WING, 'M5 -6L90 -6L90 130L52 126Z', outerLit ? OW.wingLit : OW.wingDk);
    // coverts: a lit cap over the shoulder with a scalloped hem
    s += split(OWL_WING, 'M-10 -10L80 -10L80 30C68 34 62 38 54 36C48 42 40 44 32 40C26 46 18 46 12 42C6 46 0 46 -10 44Z', OW.wingLit);
    // buff bars (the owl's barring), clipped to the wing
    let bars = '';
    for (let i = 0; i < 3; i++) { const y = 56 + i * 20; bars += `M6 ${y}L50 ${y + 12}L50 ${y + 17}L6 ${y + 5}Z`; }
    s += clipFill(OWL_WING, bars, OW.buff, .5);
    // pointed flight-feather tips along the trailing edge
    s += fillP('M6 90L-2 96L12 96ZM18 98L12 106L26 104ZM31 106L28 115L41 111Z', OW.wingDk);
    return s;
  }
  const owlTalons = x => {
    let s = '';
    for (const [dx, dy] of [[-10, 7], [0, 9.5], [10, 7]]) {
      const l = Math.hypot(dx, dy), nx = -dy / l * 3, ny = dx / l * 3;
      s += fillP(`M${f1(x + nx)} ${f1(-5 + ny)}L${f1(x + dx)} ${f1(-5 + dy)}L${f1(x - nx)} ${f1(-5 - ny)}Z`, OW.talon);
      s += fillP(`M${f1(x + dx * .72 + nx * .5)} ${f1(-5 + dy * .72 + ny * .5)}L${f1(x + dx * 1.12)} ${f1(-5 + dy * 1.12)}L${f1(x + dx * .72 - nx * .5)} ${f1(-5 + dy * .72 - ny * .5)}Z`, OW.claw);
    }
    return s + `<ellipse cx="${x}" cy="-5" rx="7" ry="4" fill="${OW.talon}"/>`;
  };
  CH.owl = function (o) {
    const t = o.t || 0, talk = o.talk || 0, pose = o.pose || 'idle', mood = o.mood || 'happy';
    const breathe = Math.sin(t * 1.8) * 2;
    let s = shadowV(0, 2, 80, 12, .5);
    s += owlTalons(-24) + owlTalons(24);
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    // wings (behind the cape), same pose angles as style 1
    const wA = { idle: [8, -8], gesture: [6, -40 + Math.sin(t * 3) * 10], present: [10, -70], book: [10, -40], wink: [8, -8], point: [10, -90] }[pose] || [8, -8];
    s += `<g transform="translate(-64 -150) rotate(${f2(-wA[0])}) scale(-1 1)">${owlWingV(true)}</g>`;
    s += `<g transform="translate(64 -150) rotate(${f2(wA[1])})">${owlWingV(false)}</g>`;
    // body: tawny egg, a shade plane on the right, a lit plane on the upper left, scalloped feather texture
    const bodyD = 'M-74 -40C-94 -150 -64 -236 0 -236C64 -236 94 -150 74 -40C52 -4 -52 -4 -74 -40Z';
    s += fillP(bodyD, OW.body);
    s += split(bodyD, luneD(0, -122, 86, 116, 292, 104), OW.bodyDk);
    s += split(bodyD, luneD(0, -122, 86, 116, 168, 252), OW.bodyLit);
    s += pat(bodyD, 'scales', 'd', .09);
    // barred cream bib
    const bellyD = 'M-46 -40C-56 -110 -30 -150 0 -150C30 -150 56 -110 46 -40C30 -18 -30 -18 -46 -40Z';
    s += fillP(bellyD, OW.belly) + split(bellyD, luneD(0, -84, 52, 68, 300, 100), OW.bellyDk);
    let ch = '';
    for (let r = 0; r < 5; r++) for (let c = -3; c <= 3; c++) {
      const x = c * 15 + (r % 2) * 7.5, y = -124 + r * 19;
      if (Math.abs(x) < 38 - Math.abs(r - 2) * 3) ch += `M${f1(x - 6)} ${y}L${f1(x)} ${y + 5}L${f1(x + 6)} ${y}L${f1(x + 6)} ${y + 3.4}L${f1(x)} ${y + 8.4}L${f1(x - 6)} ${y + 3.4}Z`;
    }
    s += clipFill(bellyD, ch, OW.bar, .62);
    // the tweed capelet: teal weave, a coral overcheck, lit collar, shade on the right, a tasselled hem
    const capeD = 'M-82 -150C-70 -190 70 -190 82 -150L92 -70C60 -90 30 -100 0 -100C-30 -100 -60 -90 -92 -70Z';
    let fr = '';
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, x = lerp(-90, 90, u), y = -71 - 29 * Math.pow(1 - Math.abs(u * 2 - 1), 1.4) * (1 - Math.abs(u * 2 - 1) * .15);
      fr += `M${f1(x - 3.4)} ${f1(y - 3)}L${f1(x)} ${f1(y + 8)}L${f1(x + 3.4)} ${f1(y - 3)}Z`;
    }
    s += fillP(fr, OW.capeDk);
    s += fillP(capeD, OW.cape);
    s += split(capeD, 'M26 -200L120 -200L120 -60L40 -60Z', OW.capeDk);
    s += pat(capeD, 'chev', 'd', .13);
    s += clipFill(capeD, 'M-100 -152H100V-148H-100ZM-100 -118H100V-114.5H-100ZM-46 -200H-43V-60H-46ZM44 -200H47V-60H44Z', OW.check, .4);
    s += split(capeD, 'M-100 -200H100V-174Q0 -186 -100 -164Z', OW.capeLit);
    // acorn brooch
    s += `<circle cx="0" cy="-160" r="10" fill="${OW.capeDk}"/>` + GEO.acorn(0, -158, .2, { col: PAL.ochre, cap: PAL.woodDk });
    // head
    const hy = -196 + talk * 2 * Math.sin(t * 7);
    s += `<g transform="rotate(${f2(o.tilt || 0)} 0 -170)">`;
    // ear tufts: split along their axis (lit left half), darker tips
    const ear = (outer, inner, ax) => {
      const ay = hy - 76, A = [outer, hy - 26], B = [inner, hy - 44], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], Lp = A[0] < B[0] ? A : B;
      return fillP(`M${pts([A, [ax, ay], B])}Z`, OW.bodyDk) + fillP(`M${pts([Lp, [ax, ay], M])}Z`, OW.bodyLit) +
        fillP(`M${pts([[ax, ay], [lerp(ax, A[0], .3), lerp(ay, A[1], .3)], [lerp(ax, B[0], .3), lerp(ay, B[1], .3)]])}Z`, OW.back);
    };
    s += ear(-50, -24, -62) + ear(50, 24, 62);
    s += `<ellipse cx="0" cy="${f1(hy)}" rx="70" ry="56" fill="${OW.body}"/>`;
    s += lune(0, hy, 70, 56, 330, 125, OW.bodyDk) + lune(0, hy, 68, 54, 178, 262, OW.bodyLit);
    // facial disc: a rufous rim, then the disc split lit (left) / shade (right)
    const discD = `M0 ${f1(hy - 8)}C-10 ${f1(hy - 46)} -62 ${f1(hy - 44)} -60 ${f1(hy)}C-58 ${f1(hy + 40)} -10 ${f1(hy + 44)} 0 ${f1(hy + 20)}C10 ${f1(hy + 44)} 58 ${f1(hy + 40)} 60 ${f1(hy)}C62 ${f1(hy - 44)} 10 ${f1(hy - 46)} 0 ${f1(hy - 8)}Z`;
    s += `<path d="${discD}" fill="${OW.rim}" transform="translate(0 ${f1(hy + 2)}) scale(1.075) translate(0 ${f1(-hy - 2)})"/>`;
    s += fillP(discD, OW.disc) + split(discD, `M2 ${f1(hy - 60)}H70V${f1(hy + 60)}H2Z`, OW.discDk);
    // eyes (amber irises, lashes), brows by mood
    const look = o.look || [0, 0], blink = o.blink || 0;
    const wide = mood === 'surprised' ? 1.1 : 1;
    const eo = { look, blink, lid: o.lid || (mood === 'stern' ? .22 : 0), iris: OW.iris, ink: OW.ink, pr: 12 * wide, rim: dk(OW.discDk, .1) };
    if (mood === 'joy') eo.closed = 'happy';
    const lashes = (cx, dir) => { let g = ''; for (let i = 0; i < 3; i++) { const a = (-150 + i * 22) * Math.PI / 180, ex = cx + dir * Math.cos(a) * 19.5 * wide, ey = hy - 2 + Math.sin(a) * 19.5 * wide, ux = dir * Math.cos(a), uy = Math.sin(a); g += fillP(`M${f1(ex - uy * 1.7)} ${f1(ey + ux * 1.7)}L${f1(ex + ux * 7)} ${f1(ey + uy * 7 - 1)}L${f1(ex + uy * 1.7)} ${f1(ey - ux * 1.7)}Z`, OW.ink); } return g; };
    s += eyeV(-28, hy - 2, 18 * wide, 18 * wide, { ...eo, skin: OW.disc, lash: OW.rim });
    if (eo.closed !== 'happy' && blink < .93) s += lashes(-28, 1);
    if (o.wink) s += eyeV(28, hy - 2, 18, 18, { closed: 'happy', ink: OW.ink });
    else { s += eyeV(28, hy - 2, 18 * wide, 18 * wide, { ...eo, skin: OW.discDk, lash: OW.rim }); if (eo.closed !== 'happy' && blink < .93) s += lashes(28, -1); }
    const bk = { happy: 0, surprised: -10, stern: 12, worried: -14, joy: -4 }[mood] || 0;
    s += browsV(0, hy - 27 - (mood === 'surprised' ? 5 : 0), 28, 32, o.wink ? [0, -8] : bk, 5.2, OW.brow);
    // folk blush on the disc
    s += STYLE.blush(-44, hy + 18, 2.1, { op: .5 }) + STYLE.blush(44, hy + 18, 2.1, { op: .5 });
    // beak: the lower mandible drops with talk, showing the mouth
    const mo = clamp(talk), drop = mo > .1 ? mo * 14 : 0;
    if (drop > 0) {
      s += fillP(`M-8.5 ${f1(hy + 15)}L8.5 ${f1(hy + 15)}L0 ${f1(hy + 31 + drop)}Z`, OW.mouth);
      s += `<ellipse cx="0" cy="${f1(hy + 25 + drop * .6)}" rx="3.6" ry="${f1(1.8 + drop * .2)}" fill="${OW.tongue}"/>`;
      s += fillP(`M-6.5 ${f1(hy + 21 + drop)}L6.5 ${f1(hy + 21 + drop)}L0 ${f1(hy + 31 + drop)}Z`, OW.beakDk);
    }
    s += fillP(`M-9 ${f1(hy + 12)}Q0 ${f1(hy + 6)} 9 ${f1(hy + 12)}L0 ${f1(hy + 30)}Z`, OW.beak);
    s += fillP(`M-9 ${f1(hy + 12)}Q-4.5 ${f1(hy + 8.4)} 0 ${f1(hy + 8.6)}L0 ${f1(hy + 30)}Z`, OW.beakLit);
    // half-moon reading glasses (filled frames, no strokes), the bridge, and a bead chain
    const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    const gy = hy + 10;
    for (const gx of [-38, 8]) {
      s += `<path d="${rr(gx + 2.6, gy + 2.6, 24.8, 12.8, 5)}" fill="${PAL.milk}" opacity=".22"/>`;
      s += `<path d="${rr(gx, gy, 30, 18, 7)}${rr(gx + 2.6, gy + 2.6, 24.8, 12.8, 5)}" fill="${OW.frame}" fill-rule="evenodd"/>`;
      s += `<path d="M${gx + 6} ${f1(gy + 12)}L${gx + 12} ${f1(gy + 5)}L${gx + 14.5} ${f1(gy + 5)}L${gx + 8.5} ${f1(gy + 12)}Z" fill="${PAL.milk}" opacity=".7"/>`;
      s += `<rect x="${gx}" y="${f1(gy)}" width="30" height="2.6" rx="1.3" fill="${lit(OW.frame, .3)}"/>`;
    }
    s += fillP(`M-8.4 ${f1(gy + 5.4)}Q0 ${f1(gy - 1)} 8.4 ${f1(gy + 5.4)}L8.4 ${f1(gy + 8)}Q0 ${f1(gy + 2)} -8.4 ${f1(gy + 8)}Z`, OW.frame);
    let beads = '';
    for (const side of [-1, 1]) for (let i = 1; i < 13; i++) {
      const u = i / 13, v = 1 - u, x0 = 38 * side, y0 = hy + 18, x1 = 70 * side, y1 = hy + 50, x2 = 60 * side, y2 = hy + 90, x3 = 20 * side, y3 = hy + 70;
      const x = v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, y = v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3;
      beads += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.7"/>`;
    }
    s += `<g fill="${PAL.ochreLit}">${beads}</g>`;
    s += `</g></g>`;
    return place(o, s);
  };

  // ═════════════ MRS. TILLY TURNIP ═════════════
  // A round turnip in flat bands: a mauve-plum crown fading through a scalloped rose band into cream, one shade plane
  // laid over all the bands, two-tone leaves with a folk flower, an apron in honey gingham with a stitched pocket,
  // round wooden spectacles, folk blush, tapered arms with mitten hands.
  // Same anchors as style 1: feet at (0,0); bulb -160..-18 (x ±92); leaves to ~-254; eyes (-20,-126) and (18,-126);
  // hands (±66,-46); in 'dab' the near hand rises to ~(hx,hy) = (22,-112) with the apron corner.
  // Options: t, talk, blink, look, pose 'dab'. Opt-in: mood happy (default) | surprised | joy | worried, lid.
  const TU = {
    top: '#b37281', topLit: '#c48893', topDk: '#93566a', band: '#dda198', cream: '#ecd1bb',
    root: '#e3c6ad', rootDk: '#c9a78c', leafA: '#8aa078', leafB: PAL.moss, apron: '#fbf2de', check: PAL.honey, band2: PAL.ochre,
    arm: '#e9c9b0', armDk: '#cfa68c', frame: PAL.woodDk, brow: '#5b2f40', mouth: '#6b2a3a', tongue: '#df7f78', ink: PAL.ink,
  };
  // gingham inside a path (the apron and its lifted corner): cream, honey stripes both ways, darker where they cross
  function gingham(d, x0, y0, w, h) {
    let v = '', hz = '';
    for (let x = x0; x < x0 + w; x += 12) v += `M${x} ${y0}h6v${h}h-6Z`;
    for (let y = y0; y < y0 + h; y += 12) hz += `M${x0} ${y}h${w}v6h${-w}Z`;
    return fillP(d, TU.apron) + clipFill(d, v, TU.check, .42) + clipFill(d, hz, TU.check, .42);
  }
  CH.turnip = function (o) {
    const t = o.t || 0, talk = o.talk || 0, mood = o.mood || 'happy';
    const breathe = Math.sin(t * 2) * 1.5;
    const dab = o.pose === 'dab';
    let s = shadowV(0, 2, 64, 10, .45);
    // little root feet
    s += limbV([-12, -9], [-16, -4], [-21, 1], 5, 3, TU.root, TU.rootDk) + limbV([12, -9], [16, -4], [21, 1], 5, 3, TU.root, TU.rootDk);
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    // leaves (behind the bulb): split along the midrib, lit left / shade right, with a pale midrib
    const sw = Math.sin(t * 1.5) * 4;
    const leafD = 'M0 0C-18 -20 -14 -60 0 -78C14 -60 18 -20 0 0Z';
    [[-30, -170, -40], [-10, -176, -14], [12, -176, 12], [32, -168, 36]].forEach(([x, y, a], i) => {
      const c = i % 2 ? TU.leafA : TU.leafB;
      s += `<g transform="translate(${x} ${y}) rotate(${f2(a + sw * (i % 2 ? 1 : -1))})">${fillP(leafD, lit(c, .06))}${fillP('M0 0C14 -20 18 -60 0 -78Z', dk(c, .18))}<path d="M-1 -4L0 -66L1 -4Z" fill="${lit(c, .35)}"/><path d="M0 -24L-8 -34L-7 -31ZM0 -40L7 -50L6 -47Z" fill="${lit(c, .3)}" opacity=".7"/></g>`;
    });
    s += GEO.flower(26, -176, 6, PAL.honeyLit, { center: PAL.coral });
    // bulb: cream, a scalloped rose band, the mauve crown; then one shade plane and one lit plane over all of it
    const bulbD = 'M0 -18C-70 -22 -92 -86 -74 -128C-56 -170 56 -170 74 -128C92 -86 70 -22 0 -18Z';
    s += fillP(bulbD, TU.cream);
    let band = 'M-100 -200H100V-92';
    for (let i = 0; i < 8; i++) { const x = 100 - i * 25; band += `Q${x - 12.5} ${i % 2 ? -84 : -90} ${x - 25} -92`; }
    s += split(bulbD, band + 'Z', TU.band);
    let crown = 'M-100 -200H100V-106';
    for (let i = 0; i < 6; i++) { const x = 100 - i * 33.3; crown += `Q${f1(x - 16.7)} ${i % 2 ? -98 : -103} ${f1(x - 33.3)} -106`; }
    s += split(bulbD, crown + 'Z', TU.top);
    s += clipFill(bulbD, luneD(0, -150, 70, 30, 190, 350), TU.topDk, .5);
    s += clipFill(bulbD, luneD(0, -92, 84, 75, 296, 108), '#3a2117', .16);
    s += clipFill(bulbD, luneD(0, -92, 84, 75, 172, 252), PAL.milk, .2);
    // root tail
    s += limbV([-5, -20], [-1, -6], [9, 2], 6, 1.6, TU.root, TU.rootDk);
    // apron: honey gingham, a waistband, a stitched pocket; the right side in shade
    const apronD = 'M-42 -96L42 -96L50 -36Q0 -22 -50 -36Z';
    s += gingham(apronD, -60, -100, 120, 80);
    s += clipFill(apronD, 'M18 -100L70 -100L70 -20L26 -20Z', '#3a2117', .08);
    s += fillP('M-43 -98H43L43.6 -91H-43.6Z', TU.band2) + fillP('M-43 -98H43V-96H-43Z', PAL.ochreLit);
    s += `<rect x="-18" y="-80" width="36" height="20" rx="4" fill="${PAL.honeyLit}"/><rect x="-18" y="-80" width="36" height="4.5" rx="2" fill="${PAL.honey}"/>`;
    s += `<path d="M-15 -63.5H15" stroke="${PAL.ochreDk}" stroke-width="1.4" stroke-dasharray="3 2.4" opacity=".75"/>`;
    // face
    const look = o.look || [0, 0], blink = o.blink || 0;
    const wide = mood === 'surprised' ? 1.16 : 1;
    const eo = { look, blink, lid: o.lid || 0, skin: TU.top, lash: TU.brow, ink: TU.ink, pr: 6.5 * wide };
    if (dab || mood === 'joy') eo.closed = 'happy';
    s += eyeV(-20, -126, 10 * wide, 11 * wide, eo) + eyeV(18, -126, 10 * wide, 11 * wide, eo);
    // round wooden spectacles: filled rings with a lit arc on the upper left and a glint on each lens
    for (const gx of [-20, 18]) {
      s += `<path d="M${gx - 16} -126a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM${gx - 13} -126a13 13 0 1 1 26 0a13 13 0 1 1 -26 0Z" fill="${TU.frame}" fill-rule="evenodd"/>`;
      s += `<path d="M${f1(gx - 15.4)} -130A16 16 0 0 1 ${f1(gx - 4)} -141.5L${f1(gx - 3.2)} -138.6A13 13 0 0 0 ${f1(gx - 12.5)} -129.4Z" fill="${lit(TU.frame, .35)}"/>`;
      s += `<path d="M${gx + 5} -135L${gx + 9} -131L${gx + 3} -121L${gx + 1} -123Z" fill="${PAL.milk}" opacity=".45"/>`;
    }
    s += `<path d="M-4 -129Q0 -134 4 -129L4 -126.6Q0 -131 -4 -126.6Z" fill="${TU.frame}"/>`;
    const bk = dab ? -12 : ({ happy: 6, surprised: -10, worried: -14, joy: -6 }[mood] ?? 6);
    s += browsV(-1, dab ? -150 : -148 - (mood === 'surprised' ? 4 : 0), 19, 15, bk, 4, TU.brow);
    // folk blush (and a soft wash under the dots)
    s += `<ellipse cx="-36" cy="-108" rx="8" ry="5" fill="${PAL.rose}" opacity=".45"/><ellipse cx="34" cy="-108" rx="8" ry="5" fill="${PAL.rose}" opacity=".45"/>`;
    s += STYLE.blush(-36, -110, 1.8, { op: .7, col: PAL.coralLit }) + STYLE.blush(34, -110, 1.8, { op: .7, col: PAL.coralLit });
    if (dab) { const ph = (t * .9) % 1; s += tearV(-33, -118 + ph * 22, 1 - ph * .3, 1 - ph * .6) + `<path d="M-32.4 -116q-1.6 3.5 0 7l1.4 0q-1.4 -3.5 0 -7Z" fill="#bcd6dc"/>`; }
    // mouth: a filled smile when quiet; opens with talk (tongue inside); a little O when surprised
    const mo = clamp(talk);
    if (mood === 'surprised') {
      s += `<ellipse cx="-1" cy="${f1(-101 + mo * 2)}" rx="${f1(5 + mo * 2)}" ry="${f1(6 + mo * 5)}" fill="${TU.mouth}"/><ellipse cx="-1" cy="${f1(-97 + mo * 5)}" rx="${f1(3 + mo)}" ry="${f1(1.8 + mo)}" fill="${TU.tongue}"/>`;
    } else if (dab && mo <= .08) s += `<path d="M-12 -106Q-6 -99 0 -102Q6 -99 12 -106" stroke="${TU.mouth}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else if (mo > .08) {
      const md = `M-12 -106Q0 -104 12 -106Q8 ${f1(-100 + mo * 12)} 0 ${f1(-98 + mo * 12)}Q-8 ${f1(-100 + mo * 12)} -12 -106Z`;
      s += fillP(md, TU.mouth) + clipFill(md, `M-9 ${f1(-100 + mo * 12)}Q0 ${f1(-108 + mo * 9)} 9 ${f1(-100 + mo * 12)}V-80H-9Z`, TU.tongue);
      s += fillP('M-10 -105.6Q0 -103.8 10 -105.6L9 -103.4Q0 -101.8 -9 -103.4Z', PAL.milk, 'opacity=".9"');
    } else s += fillP('M-12.5 -106.8Q0 -91 12.5 -106.8Q0 -100 -12.5 -106.8Z', TU.mouth);
    // arms (tapered, lit / shade halves) and mitten hands
    const armL = limbV([-60, -84], [-80, -64], [-66, -46], 11, 9, TU.arm, TU.armDk) + mittenV(-66, -46, 8.5, TU.arm, TU.armDk);
    if (dab) {
      const b = Math.sin(t * 7) * 2.5, hx = 22 + b * .6, hy = -112 + b;
      s += armL;
      // the apron corner lifted up to the eye
      const cD = `M50 -38Q60 -74 ${f1(hx + 4)} ${f1(hy - 4)}L${f1(hx - 12)} ${f1(hy + 8)}Q36 -76 36 -40Z`;
      s += gingham(cD, 0, -140, 80, 110) + clipFill(cD, 'M44 -140H90V-20H44Z', '#3a2117', .1);
      s += limbV([60, -84], [hx + 44, hy + 10], [hx + 6, hy], 11, 9, TU.arm, TU.armDk) + mittenV(hx + 4, hy, 8.5, TU.arm, TU.armDk);
    } else s += armL + limbV([60, -84], [80, -64], [66, -46], 11, 9, TU.arm, TU.armDk) + mittenV(66, -46, 8.5, TU.arm, TU.armDk);
    s += `</g>`;
    return place(o, s);
  };

  // ═════════════ MAGPIES (Glitz & Glam) ═════════════
  // Warm black and milk-white planes with an iridescent teal wing and a long two-tone tail (no gradients: the shimmer
  // is told by a teal / slate split and a lit edge). Glitz wears two rose stars, Glam a teal bow; the leaf phone has a
  // cream screen.
  // Same anchors as style 1: feet at (0,0); body (0,-44) 40x34; head (26,-84) r 24; beak at (44..66,-84); tail to -124;
  // phone at (58,-60) rotated -14. Options: t, talk, blink, look (default [.4,0]), twin glitz|glam, phone (default on), lean.
  const MG = {
    body: '#2f2a2f', bodyLit: '#433c43', bodyDk: '#221e23', white: PAL.milk, whiteDk: '#e5dac7',
    irid: PAL.tealDk, iridLit: PAL.teal, iridDk: '#2f4f55', beak: '#3c363c', beakLit: '#595058', mouth: '#5e2a2c', foot: '#3c363c',
    star: '#d88d8b', starDk: '#b9706f', bow: PAL.tealLit, bowDk: PAL.teal,
  };
  CH.magpie = function (o) {
    const t = o.t || 0, talk = o.talk || 0, twin = o.twin || 'glitz';
    let s = `<g transform="rotate(${f2(o.lean || 0)})">`;
    // long tail: split lengthwise (teal above, slate-teal below), a lit top edge, a dark tip
    const tailD = 'M-28 -36C-60 -44 -96 -58 -124 -66C-128 -58 -124 -52 -118 -50C-90 -40 -60 -28 -26 -20Z';
    s += fillP(tailD, MG.irid) + split(tailD, 'M-30 -28C-60 -36 -94 -50 -126 -58L-126 -40L-20 -10Z', MG.iridDk);
    s += split(tailD, 'M-30 -40C-60 -48 -96 -62 -126 -70L-126 -63C-96 -56 -60 -42 -30 -34Z', MG.iridLit);
    s += split(tailD, 'M-108 -80L-140 -80L-140 -40L-112 -40Z', MG.bodyDk);
    // feet (tapered, warm black)
    s += fillP('M-8 -13L-4 -13L-5 -1L-7.5 -1ZM8 -13L12 -13L11.5 -1L9 -1Z', MG.foot) + fillP('M-14 0L-6 -2.4L1 0L-6 1.4ZM3 0L10 -2.4L17 0L10 1.4Z', MG.foot);
    // body: warm black with a shade lune and a lit lune; the white belly with its own shade
    s += `<ellipse cx="0" cy="-44" rx="40" ry="34" fill="${MG.body}"/>` + lune(0, -44, 40, 34, 20, 160, MG.bodyDk) + lune(0, -44, 38, 32, 190, 280, MG.bodyLit);
    s += `<ellipse cx="10" cy="-30" rx="24" ry="18" fill="${MG.white}"/>` + lune(10, -30, 24, 18, 330, 140, MG.whiteDk);
    // wing: iridescent coverts lit along the top, slate primaries, the white scapular band
    const wingD = 'M-30 -56C-10 -70 14 -60 18 -44C0 -30 -24 -34 -36 -40Z';
    s += fillP(wingD, MG.irid) + split(wingD, 'M-40 -50L-10 -46L10 -40L20 -36L20 -20L-40 -20Z', MG.iridDk) + split(wingD, 'M-40 -80L30 -80L30 -54Q0 -66 -40 -50Z', MG.iridLit);
    s += fillP('M-38 -40L-30 -42L-34 -34ZM-28 -36L-20 -38L-24 -31Z', MG.iridDk);
    s += fillP('M-28 -58.5C-15 -64.5 -2 -63 7 -57L5 -51.5C-3 -56.5 -14 -57.5 -24 -53Z', MG.white) + fillP('M-26 -54.5C-15 -58 -3 -56 5 -51.5L4.4 -50C-4 -54 -14 -55 -24 -52.5Z', MG.whiteDk);
    // head: warm black disc, lit upper left, shade lower right
    s += `<circle cx="26" cy="-84" r="24" fill="${MG.body}"/>` + lune(26, -84, 24, 24, 10, 150, MG.bodyDk) + lune(26, -84, 23, 23, 180, 265, MG.bodyLit);
    // beak: the lower mandible rotates open with talk over a dark mouth
    const mo = clamp(talk);
    const ma = mo * 22 * Math.PI / 180;
    if (mo > .05) s += fillP(`M44 -84L61 -82.6L${f1(44 + Math.cos(ma) * 17)} ${f1(-82 + Math.sin(ma) * 17)}Z`, MG.mouth) + fillP(`M46 -81L54 -80.6L${f1(46 + Math.cos(ma * .6) * 8)} ${f1(-81 + Math.sin(ma * .6) * 8 + 1)}Z`, '#cf7a74');
    s += `<g transform="rotate(${f2(mo * 22)} 44 -82)">${fillP('M44 -82L62 -80L44 -76Z', MG.beak)}</g>`;
    s += fillP('M44 -88L66 -84L44 -80Z', MG.beak) + fillP('M44 -88L66 -84L44 -85Z', MG.beakLit);
    // eye (cream, looks around) and two sassy lashes
    s += eyeV(32, -90, 8, 9, { look: o.look || [.4, 0], blink: o.blink || 0, skin: MG.body, lash: MG.bodyLit, pr: 5, ink: PAL.ink });
    s += fillP('M35 -100L40.5 -107.5L37.4 -99.2ZM39.2 -98.4L46.6 -103.6L40.6 -97.2Z', MG.white);
    if (twin === 'glitz') {
      // two rose stars, each split into a lit and a shade half
      const st = (x, y, r) => { let a = '', b = ''; for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; a += `${i ? 'L' : 'M'}${f1(x + Math.cos(an) * rr)} ${f1(y + Math.sin(an) * rr)}`; } b = `M${f1(x)} ${f1(y - r)}L${f1(x)} ${f1(y + r)}L${f1(x + r * 1.1)} ${f1(y + r)}L${f1(x + r * 1.1)} ${f1(y - r)}Z`; return fillP(a + 'Z', MG.star) + split(a + 'Z', b, MG.starDk) + `<circle cx="${f1(x - r * .2)}" cy="${f1(y - r * .15)}" r="${f1(r * .14)}" fill="${PAL.milk}" opacity=".8"/>`; };
      s += `<g transform="translate(22 -108) rotate(-10)">${st(-8, 3, 9.5)}${st(10, 3, 9.5)}</g>`;
    } else {
      s += `<g transform="translate(14 -108)">${fillP('M0 0C-14 -12 -18 6 -4 4Z', MG.bow)}${fillP('M0 0C14 -12 18 6 4 4Z', MG.bowDk)}${fillP('M-3 1C-9 -4 -12 2 -6 2.6Z', dk(MG.bow, .2))}<circle r="4" fill="${MG.bowDk}"/>${lune(0, 0, 4, 4, 160, 300, MG.bow)}</g>`;
    }
    // the leaf phone: a two-tone leaf with a cream screen and a rose "like" dot
    if (o.phone !== false) {
      s += `<g transform="translate(58 -60) rotate(-14)">${fillP('M0 -26C18 -22 20 18 0 26C-20 18 -18 -22 0 -26Z', PAL.sage)}${fillP('M0 -26C18 -22 20 18 0 26Z', PAL.sageDk)}`;
      s += `<rect x="-9" y="-14" width="18" height="26" rx="3" fill="${PAL.slateDk}"/><rect x="-7" y="-12" width="14" height="22" rx="2" fill="${PAL.milk}"/><rect x="-7" y="-12" width="14" height="5" rx="2" fill="${PAL.paper2}"/>`;
      s += heartV(0, -.5, 4.6, PAL.rose) + `<path d="M-4.5 6H4.5V7.4H-4.5Z" fill="${PAL.greyL}"/></g>`;
    }
    s += `</g>`;
    return place(o, s);
  };

  // ═════════════ BIRDIE (the little listeners) ═════════════
  // A small round bird in planes: body and head lunes, a cream breast, a two-tone wing and tail, a planar beak. The
  // style-1 shot colours (bright blue, orange, green) are mapped to their palette cousins; other colours are muted.
  // Same anchors as style 1: feet at (0,0); body (0,-14) 16x13; head (10,-28) r 10. Options: t, col, listen.
  const BIRD_COLS = { '#6f9ad0': '#7d9cb2', '#e8a05a': '#e29a62', '#9ad06a': '#a4b77e' };
  CH.birdie = function (o) {
    const c0 = o.col || '#6f9ad0', col = BIRD_COLS[c0.toLowerCase()] || mixC(c0, '#c9b79a', .28);
    const cDk = dk(col, .2), cLt = lit(col, .18);
    // (drawn 6% larger than the style-1 geometry: style 1's 2.5 px outline made it read that much bigger)
    let s = `<g transform="scale(1.06)">` + fillP('M-1.6 -3L.4 -3L-.2 1L-1.8 1ZM4 -3L6 -3L6.2 1L4.6 1Z', PAL.leg);
    s += fillP('M-13 -16L-28 -21L-26 -12Z', cDk) + fillP('M-13 -16L-28 -21L-27 -16.5Z', col);
    s += `<ellipse cx="0" cy="-14" rx="16" ry="13" fill="${col}"/>` + lune(0, -14, 16, 13, 20, 165, cDk) + lune(0, -14, 15, 12, 190, 280, cLt);
    s += `<ellipse cx="5" cy="-10" rx="9" ry="7" fill="${PAL.pipCream}"/>` + lune(5, -10, 9, 7, 340, 140, PAL.pipCreamDk);
    s += fillP('M-12 -18C-6 -24 6 -22 8 -14C2 -8 -8 -9 -14 -12Z', cDk) + fillP('M-12 -18C-6 -24 6 -22 8 -14L-12 -15Z', col);
    s += `<circle cx="10" cy="-28" r="10" fill="${col}"/>` + lune(10, -28, 10, 10, 10, 150, cDk) + lune(10, -28, 9.4, 9.4, 185, 265, cLt);
    s += fillP('M17.5 -30.5L26 -27.5L17.5 -25Z', PAL.beakDk) + fillP('M17.5 -30.5L26 -27.5L17.5 -28Z', PAL.beak);
    s += STYLE.blush(15, -23.5, 1.1, { op: .6 });
    s += o.listen ? `<path d="M9.4 -30Q12 -33 14.6 -30" stroke="${PAL.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<circle cx="13" cy="-30" r="2.6" fill="${PAL.ink}"/><circle cx="13.9" cy="-31" r=".9" fill="${PAL.milk}"/>`;
    return place(o, s + `</g>`);
  };

  // ═════════════ SHERIFF GIDEON GOOSE (Canada goose) ═════════════
  // A grey-brown body in planes with scalloped feather rows on the folded wing, a pale barred breast, a warm black neck
  // lit along its back edge, a planar black head with a milk chinstrap, a two-tone cowboy hat, and a faceted tin star.
  // Same anchors and maths as style 1 (neck curve, head placement per pose, wing-as-hand targets): feet at (0,0);
  // star (55,-110); head ~(66,-284) (peel ~(104,-238)); hat on the head at (2,-23); pay coins at ~(136,-175);
  // scratch grip ~(104,-164). Options: t, talk, blink, look, pose idle|honk|peel|scratch|pay, mood stern|alarm|bliss|
  // squint|happy|joy, neck 0..1.5, hat, headRot, bill, peel 0..1, coins, coinGlow, hearts.
  const GO = {
    body: '#94806b', bodyLit: '#a9967f', bodyDk: '#7a6753', wing: '#7d6954', wingLit: '#927d66', wingDk: '#5f4f40', edge: '#d3c2a5',
    breast: '#ede3cf', breastDk: '#dacdb4', bar: '#bba98c', neck: '#343032', neckLit: '#4c4649', neckDk: '#262224', tail: '#2c282a',
    white: PAL.milk, whiteDk: '#e6dccb', beak: '#2f2b2d', beakLit: '#4c4649', mouth: '#6b2a2f', tongue: '#d9776e', leg: '#3a3436', legDk: '#2a2527',
    brow: '#625a5c', hat: '#b9844c', hatLit: '#cc9a60', hatDk: '#946437', hatBand: PAL.barkDk, tin: '#bdb4a5', tinLit: '#ece6da', tinDk: '#8e8577',
  };
  function neckShapeV(x0, y0, cx, cy, x1, y1, w0, w1) {
    const L = [], Rr = [], C = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      const dx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * (1 - u) * (cy - y0) + 2 * u * (y1 - cy), l = Math.hypot(dx, dy) || 1;
      const w = lerp(w0, w1, u) / 2;
      L.push([x - dy / l * w, y + dx / l * w]); Rr.push([x + dy / l * w, y - dx / l * w]); C.push([x, y]);
    }
    return { L, R: Rr, C };
  }
  // the tin star: six points, each split along its ridge into a lit and a shaded facet (pressed tin), studs, a twinkle
  function tinStarV(x, y, r, t) {
    const ri = r * .52, LA = 225 * Math.PI / 180;
    let sh = '';
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, rr = i % 2 ? ri : r * 1.06; sh += `${i ? 'L' : 'M'}${f1(x + 1.6 + Math.cos(a) * rr)} ${f1(y + 2.4 + Math.sin(a) * rr)}`; }
    let g = fillP(sh + 'Z', dk(GO.breastDk, .35), 'opacity=".55"');
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 3, tip = [x + Math.cos(a) * r, y + Math.sin(a) * r];
      const iL = [x + Math.cos(a - Math.PI / 6) * ri, y + Math.sin(a - Math.PI / 6) * ri], iR = [x + Math.cos(a + Math.PI / 6) * ri, y + Math.sin(a + Math.PI / 6) * ri];
      for (const [p, nA] of [[iL, a - Math.PI / 2], [iR, a + Math.PI / 2]]) {
        const k = Math.cos(nA - LA);
        g += fillP(`M${f1(x)} ${f1(y)}L${f1(p[0])} ${f1(p[1])}L${f1(tip[0])} ${f1(tip[1])}Z`, k > .3 ? GO.tinLit : k < -.3 ? GO.tinDk : GO.tin);
      }
      g += `<circle cx="${f1(tip[0])}" cy="${f1(tip[1])}" r="${f1(r * .17)}" fill="${GO.tinLit}"/>` + lune(tip[0], tip[1], r * .17, r * .17, 320, 140, GO.tinDk);
    }
    g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .3)}" fill="${GO.tin}"/>` + lune(x, y, r * .3, r * .3, 150, 300, GO.tinLit);
    const gl = .5 + .5 * Math.sin(t * 2.2);
    g += star4V(x + r * .45, y - r * .55, r * .55 * gl + 1, '#fffaf0', .9 * gl);
    return g;
  }
  // a row of filled scallops hanging under the line (x0,y0)-(x1,y1): pale feather edges
  function scallopD(x0, y0, x1, y1, n) {
    let d = '';
    const w = (x1 - x0) / n, dy = (y1 - y0) / n;
    for (let i = 0; i < n; i++) { const x = x0 + i * w, y = y0 + i * dy; d += `M${f1(x)} ${f1(y)}a${f1(w / 2)} ${f1(Math.abs(w) * .38)} 0 0 ${w > 0 ? 0 : 1} ${f1(w)} ${f1(dy)}Z`; }
    return d;
  }
  const scallops = (x0, y0, x1, y1, n, col, op) => fillP(scallopD(x0, y0, x1, y1, n), col, `opacity="${op}"`);
  // the open wing, from the shoulder (0,0) out along +x to the primaries (~115,0)
  const GW = 'M-8 -14C20 -27 62 -25 92 -13C100 -10 106 -7 113 -3L104 0L115 5L101 7L109 13L95 12L99 18L85 15C58 20 22 20 -8 14Z';
  function gooseWingV(near) {
    const k = near ? 0 : .14;
    let s = fillP(GW, dk(GO.wing, k));
    s += split(GW, 'M70 -40L130 -40L130 30L60 30Z', dk(GO.wingDk, k));
    s += split(GW, 'M-20 -40L90 -40L90 -9Q40 -12 -20 -4Z', dk(GO.wingLit, k));
    s += scallops(4, -7, 72, -6, 5, dk(GO.edge, k), .75);
    s += fillP('M14 6L52 8L52 9.6L14 8ZM60 8L86 10L86 11.6L60 9.8Z', dk(GO.wingDk, k + .1), 'opacity=".8"');
    return s;
  }
  function gooseHatV(x, y, rot) {
    const brim = 'M-48 2Q-50 -6 -40 -7Q0 -13 40 -7Q52 -6 50 2Q46 9 30 4Q0 0 -30 4Q-46 9 -48 2Z';
    const crown = 'M-24 -5C-27 -26 -20 -38 -10 -36Q0 -30 10 -36C20 -38 27 -26 24 -5Q0 -9 -24 -5Z';
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
    g += fillP(brim, GO.hat) + split(brim, 'M-60 0Q0 -6 60 0V14H-60Z', GO.hatDk) + split(brim, 'M-60 -20H-10V-8Q-40 -6 -60 -2Z', GO.hatLit);
    g += fillP(crown, GO.hat) + split(crown, 'M2 -40H40V0H6Z', GO.hatDk) + split(crown, 'M-40 -40H-8L-18 0H-40Z', GO.hatLit);
    g += fillP('M0 -31Q-3 -22 0 -15L2 -15Q-.5 -22 2 -31Z', GO.hatDk);
    g += fillP('M-24 -12Q0 -17 24 -12L24 -6Q0 -10 -24 -6Z', GO.hatBand) + fillP('M-24 -12Q0 -17 24 -12L24 -10.4Q0 -15.2 -24 -10.4Z', lit(GO.hatBand, .2));
    g += `<rect x="-17" y="-12.6" width="5" height="5.6" rx="1" fill="${PAL.ochre}"/>`;
    return g + `</g>`;
  }
  CH.goose = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
    const mood = o.mood || (pose === 'scratch' ? 'bliss' : pose === 'honk' ? 'alarm' : pose === 'peel' ? 'squint' : 'stern');
    const honk = pose === 'honk', scratch = pose === 'scratch', peel = pose === 'peel';
    const pk = clamp(o.peel === undefined ? 0 : o.peel);
    const breathe = Math.sin(t * 1.9) * 1.6;
    const nk = clamp(o.neck || 0, 0, 1.5) + (honk ? .25 : 0) + (scratch ? .12 : 0);
    let s = shadowV(-10, 2, 90, 12, .5);
    // legs (tapered) and webbed feet
    s += fillP('M-23.5 -66L-16.5 -66L-19 -6L-25 -6Z', GO.legDk) + fillP('M8.5 -66L15.5 -66L17 -6L11 -6Z', GO.leg);
    const foot = (x, c) => fillP(`M${x - 8} -3Q${x - 10} -10 ${x - 2} -10L${x + 8} -9L${x + 25} -4Q${x + 27} 1 ${x + 21} 1Q${x + 17} -2 ${x + 13} 1Q${x + 9} -2 ${x + 5} 1L${x - 6} 1Q${x - 9} 0 ${x - 8} -3Z`, c) + fillP(`M${x - 6} -9.6L${x + 8} -9L${x + 24} -4.6L${x + 6} -5.4Z`, lit(c, .1));
    s += foot(-24, GO.legDk) + foot(12, GO.leg);
    s += `<g transform="translate(0 ${f2(breathe * .5)})">`;
    const shN = [28, -132];
    const wingAt = (sh, T, near) => { const V = [T[0] - sh[0], T[1] - sh[1]], a = Math.atan2(V[1], V[0]) * 180 / Math.PI, k = Math.hypot(V[0], V[1]) / 108; return `<g transform="translate(${f1(sh[0])} ${f1(sh[1])}) rotate(${f2(a)}) scale(${f2(k)} ${Math.abs(a) > 90 ? -1 : 1})">${gooseWingV(near)}</g>`; };
    const flapA = honk ? Math.sin(t * 6) * 6 : 0;
    if (honk) s += wingAt([-4, -142], [-86 + flapA, -230], false);
    // tail (warm black, split) and the white undertail
    const tailD = 'M-86 -114L-122 -132Q-129 -122 -122 -113L-116 -107Q-126 -102 -120 -94L-86 -94Z';
    s += fillP(tailD, GO.tail) + split(tailD, 'M-130 -108L-80 -108L-80 -90L-130 -90Z', lit(GO.tail, .1));
    // body: grey-brown, shade plane below right, lit along the back
    const bodyD = 'M-94 -104C-98 -140 -60 -162 -8 -162C34 -162 68 -150 78 -122C86 -96 72 -66 30 -60C-10 -54 -62 -58 -82 -74C-92 -82 -94 -94 -94 -104Z';
    s += fillP(bodyD, GO.body) + split(bodyD, luneD(-8, -110, 90, 54, 5, 140), GO.bodyDk) + split(bodyD, luneD(-8, -110, 88, 52, 185, 290), GO.bodyLit);
    s += fillP('M-92 -86Q-104 -84 -110 -94Q-98 -102 -86 -100Z', GO.white) + fillP('M-92 -86Q-104 -84 -110 -94L-88 -93Z', GO.whiteDk);
    // pale breast and belly, its shade, scalloped barring
    const breastD = 'M44 -150C70 -140 84 -110 74 -86C64 -66 34 -60 0 -59C-30 -57 -58 -62 -74 -73C-40 -70 -4 -76 24 -92C48 -106 54 -132 44 -150Z';
    s += fillP(breastD, GO.breast) + split(breastD, luneD(10, -100, 70, 44, 0, 120), GO.breastDk);
    s += scallops(-62, -76, -6, -71, 4, GO.bar, .7) + scallops(30, -110, 62, -120, 2, GO.bar, .45);
    // folded wing (the near wing unfolds when it is used as a hand)
    const gest = peel || scratch || pose === 'pay' || honk;
    if (!gest) {
      const foldD = 'M46 -142C24 -162 -36 -162 -78 -140C-94 -132 -108 -122 -126 -112L-106 -108L-122 -99L-100 -99L-112 -90L-88 -94C-52 -86 8 -90 38 -106C52 -114 56 -132 46 -142Z';
      s += fillP(foldD, GO.wing);
      s += split(foldD, 'M-60 -170L-140 -170L-140 -80L-66 -80Z', GO.wingDk);
      s += split(foldD, 'M60 -170L-90 -170L-90 -144Q-20 -152 56 -136Z', GO.wingLit);
      s += clipFill(foldD, scallopD(-42, -128, 38, -134, 5), GO.edge, .72);
      s += clipFill(foldD, scallopD(-50, -108, 30, -116, 5), GO.edge, .6);
      s += fillP('M-50 -122Q-84 -118 -112 -108L-110 -106Q-84 -116 -50 -120ZM-56 -108Q-84 -104 -104 -98L-102 -96.4Q-84 -102 -56 -106.4Z', GO.wingLit, 'opacity=".7"');
    } else {
      const fD = 'M30 -140C0 -154 -56 -150 -86 -130Q-44 -114 26 -118Z';
      s += fillP(fD, GO.wing) + split(fD, 'M40 -100L-100 -100L-100 -130Q-30 -124 40 -126Z', GO.wingDk) + split(fD, 'M40 -170L-100 -170L-100 -136Q-30 -150 40 -138Z', GO.wingLit);
      s += clipFill(fD, scallopD(-56, -134, 20, -137, 5), GO.edge, .6);
    }
    s += tinStarV(55, -110, 17, t);
    // neck + head placement per pose (identical maths to style 1)
    let hx = 66 + nk * 6, hy = -284 - nk * 78 + breathe * .4, cxy = [28 - nk * 2, -212 - nk * 40], hRot = o.headRot || 0;
    if (honk) { hx -= 4; cxy = [54, -220 - nk * 40]; hRot += -32; }
    if (scratch) hRot += -10;
    if (peel) { hx = 104 + nk * 6; hy = -238 - nk * 60 + breathe * .4; cxy = [36, -230 - nk * 40]; hRot += 6; }
    const b0 = [38, -146];
    const nkS = neckShapeV(b0[0], b0[1], cxy[0], cxy[1], hx - 8, hy + 12, 34, 23);
    if (honk) s += wingAt(shN, [-66 - flapA, -238], true);
    // the back scratcher passes behind the neck; the near wing holds its grip
    let scr = null;
    if (scratch) {
      const m = Math.sin(t * 13) * 7, u = .8;
      const nx = (1 - u) * (1 - u) * b0[0] + 2 * (1 - u) * u * cxy[0] + u * u * (hx - 8), ny = (1 - u) * (1 - u) * b0[1] + 2 * (1 - u) * u * cxy[1] + u * u * (hy + 12);
      const C = [nx - 22, ny + m], T = [104, -164 + m];
      const V = [C[0] - T[0], C[1] - T[1]];
      scr = { T, C };
      s += backScratcher(T[0], T[1], Math.hypot(V[0], V[1]) / 142, Math.atan2(V[0], -V[1]) * 180 / Math.PI);
    }
    // the neck: warm black, a lit strip down the back edge, a shade strip down the front
    s += fillP(`M${pts(nkS.L)}L${pts(nkS.R.slice().reverse())}Z`, GO.neck);
    s += fillP(`M${pts(nkS.R)}L${pts(nkS.R.map((p, i) => [lerp(p[0], nkS.C[i][0], .62), lerp(p[1], nkS.C[i][1], .62)]).reverse())}Z`, GO.neckLit);
    s += fillP(`M${pts(nkS.L)}L${pts(nkS.L.map((p, i) => [lerp(p[0], nkS.C[i][0], .45), lerp(p[1], nkS.C[i][1], .45)]).reverse())}Z`, GO.neckDk);
    // head
    s += `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f2(hRot)})">`;
    const headD = 'M-27 6C-31 -14 -17 -27 2 -27C19 -27 31 -19 35 -6C37 4 31 14 15 16C-4 18 -25 18 -27 6Z';
    s += fillP(headD, GO.neck) + split(headD, luneD(3, -5, 32, 22, 175, 280), GO.neckLit) + split(headD, luneD(3, -5, 32, 22, 10, 120), GO.neckDk);
    const chinD = 'M-13 -2C-7 -8 3 -5 8 3C14 8 22 10 31 8C27 17 12 21 -3 19C-15 17 -19 7 -13 -2Z';
    s += fillP(chinD, GO.white) + split(chinD, 'M-20 12Q8 18 34 8L34 24L-20 24Z', GO.whiteDk);
    // beak (lower mandible opens over a dark mouth and tongue)
    const open = talk * 24 + (honk ? 36 : 0) + (scratch ? 8 : 0);
    const upA = honk ? -12 : -talk * 4;
    if (open > 6) s += fillP(`M31 1L${f1(31 + Math.cos((open + upA) * .5 * Math.PI / 180) * 30)} ${f1(1 + Math.sin(open * .5 * Math.PI / 180) * 18)}L${f1(31 + Math.cos(open * Math.PI / 180) * 26)} ${f1(2 + Math.sin(open * Math.PI / 180) * 26)}Z`, GO.mouth);
    if (open > 14) s += `<path d="M34 4Q44 ${f1(6 + open * .25)} 50 ${f1(8 + open * .35)}" stroke="${GO.tongue}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<g transform="rotate(${f2(open)} 31 1)">${fillP('M30 1C42 2 53 3 60 1C55 8 42 10 30 7Z', GO.beak)}</g>`;
    s += `<g transform="rotate(${f2(upA)} 31 0)">${fillP('M29 -11C41 -13 56 -8 64 -1C57 3 44 3 31 2Z', GO.beak)}${fillP('M29 -11C41 -13 56 -8 64 -1C52 -4.6 40 -6 29.6 -5Z', GO.beakLit)}<ellipse cx="45" cy="-5.4" rx="2.8" ry="1.4" fill="${PAL.ink}"/></g>`;
    // eye + brow (the lid carries the deadpan)
    const eo = { look: o.look || (peel ? [.9, .7] : [0, 0]), blink: o.blink || 0, skin: GO.neckLit, lash: GO.neckDk, ink: PAL.ink };
    if (mood === 'bliss' || mood === 'joy') eo.closed = 'happy';
    if (mood === 'squint') eo.lid = .42;
    if (mood === 'stern') eo.lid = .2;
    const wide = mood === 'alarm' ? 1.2 : 1;
    if (eo.closed === 'happy') s += eyeV(14, -11, 8.5, 9.5, { closed: 'happy', ink: GO.white, sw: 3 });
    else s += eyeV(14, -11, 8.5 * wide, 9.5 * wide, { ...eo, pr: 5.4 * wide });
    const ba = { stern: 16, squint: 20, alarm: -16, bliss: -10, happy: -4, joy: -6 }[mood] || 0;
    s += browV(14, -24 - (mood === 'alarm' ? 4 : 0), 19, ba, 4.5, GO.brow);
    if (o.hat !== false) s += gooseHatV(2, -23, -6);
    // the stuck paper bill: flat across the beak at peel 0, pulled down and away as peel -> 1
    if (o.bill) s += `<g transform="translate(${f1(47 + pk * 10)} ${f1(-1 + pk * 26)}) rotate(${f2(pk * 38)})">${o.bill}</g>`;
    s += `</g>`;
    if (honk) {
      const k = (t * 3) % 1, a = hRot * Math.PI / 180;
      const bx = hx + Math.cos(a) * 66, by = hy + Math.sin(a) * 66 - 4;
      for (let i = 0; i < 3; i++) { const r = 12 + i * 11 + k * 9; s += `<path d="M${f1(bx + r * .45)} ${f1(by - r)}Q${f1(bx + r * 1.05)} ${f1(by)} ${f1(bx + r * .45)} ${f1(by + r)}" stroke="${PAL.inkSoft}" stroke-width="4" stroke-linecap="round" fill="none" opacity="${f2(clamp(1 - i * .25 - k * .35))}" transform="rotate(${f2(hRot)} ${f1(bx)} ${f1(by)})"/>`; }
    }
    // near wing used as a hand
    let T = null;
    if (peel) { const a = hRot * Math.PI / 180, lx = 30 + pk * 6, ly = 14 + pk * 34; T = [hx + Math.cos(a) * lx - Math.sin(a) * ly, hy + Math.sin(a) * lx + Math.cos(a) * ly]; }
    else if (pose === 'pay') T = [136, -160];
    else if (scratch) T = scr.T;
    if (T) {
      s += wingAt(shN, T, true);
      if (pose === 'pay') { const n = o.coins === undefined ? 2 : o.coins; for (let i = 0; i < n; i++) s += STYLE.coin(T[0] - 6 + i * 17, T[1] - 15 - (i % 2) * 5, 15, { glow: o.coinGlow || 0 }); }
    }
    if (scratch) {
      const C = scr.C;
      s += `<path d="M${f1(C[0] - 20)} ${f1(C[1] - 14)}q-6 6 0 12M${f1(C[0] - 27)} ${f1(C[1] - 5)}q-6 6 0 12" stroke="${PAL.inkSoft}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".7"/>`;
      if (o.hearts !== false) s += heartV(hx + 42, hy - 50 - ((t * 20) % 16), 7, PAL.coral, .95);
    }
    s += `</g>`;
    return place(o, s);
  };
}
