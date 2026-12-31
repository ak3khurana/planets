// v2/chars.js: folk-modern art style (style 2). Overrides take effect only when STYLE_V2 is true.
// Each rig keeps the EXACT API of its style-1 version (engine/chars.js + the opt-ins in chars2.js): the same options,
// poses, moods, feet origin, anchor points and overall size, so every existing shot list frames it the same way.
// Characters are rebuilt every frame: no SVG filters here; texture comes from pattern fills and the frame overlay.
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, eyeV = STYLE.eye, browV = STYLE.brow;
  const poly = GEO.poly;

  // ═════════════ SAMMY SPARROW ═════════════
  // Built from geometric planes, light from the upper left: every rounded part has its base colour, a shade lune on
  // the lower right and a lit lune on the upper left. Pattern accents: scalloped feather rows on the wings, a striped
  // tail fan, sparrow flecks on the breast, a cream zigzag stitched into the red scarf. Eyes: cream with a dark pupil.
  // Same anchors as style 1: feet at (0,0); body centre (0,-58) 100x92; head centre (14,-102) r 35; wings hinge at
  // the shoulder (near (-2,-68..-70), far (8,-74)); beak at (hx+30, hy+5); held coin at the wingtip.
  const SP = {
    body: PAL.pip, bodyLit: PAL.pipLit, bodyDk: PAL.pipDk, cap: PAL.pipCap, capLit: PAL.pipCapLit, capDk: dk(PAL.pipCap, .2),
    cream: PAL.pipCream, creamDk: PAL.pipCreamDk, crown: PAL.pipCrown, wing: '#7d4a2b', wingDk: '#5e3520', wingLit: '#946039',
    buff: '#d9ad78', tail: '#6c3f25', tailDk: '#55301c', tailLit: '#83522f', beak: PAL.beak, beakLit: '#f4c46c', beakDk: PAL.beakDk,
    mouth: '#6b2a2f', tongue: '#e07a6a', leg: PAL.leg, legDk: dk(PAL.leg, .18), scarf: PAL.verm, scarfLit: PAL.vermLit, scarfDk: PAL.vermDk,
    brow: '#4f2c1b', ink: PAL.ink,
  };
  // the wing, hinged at the shoulder (4,0), pointing back (-x); near wings are lighter than far ones
  function wingV(near) {
    const k = near ? 0 : .16;
    const cov = dk(SP.wing, k), lo = dk(SP.wingDk, k), litC = dk(SP.wingLit, k), buff = dk(SP.buff, k * 1.2);
    let s = '';
    // flight feathers (lower plane): three long tapered quills, alternating tone, tips fanned past the outline
    s += `<path d="M4 8C-14 12 -34 14 -50 14L-56 6C-62 14 -64 26 -57 32C-42 38 -14 30 0 18C8 12 8 10 4 8Z" fill="${lo}"/>`;
    s += `<path d="M-6 16C-24 22 -42 26 -62 26L-60 31C-44 32 -22 28 -6 20Z" fill="${dk(lo, .12)}"/>`;
    s += `<path d="M-10 22C-26 28 -40 33 -56 36L-53 39C-38 37 -22 32 -10 25Z" fill="${litC}"/>`;
    // coverts (upper plane), lit along the top, with a scalloped hem of pale feather tips (the sparrow's wing bar)
    s += `<path d="M6 2C-8 -12 -40 -10 -58 6L-50 14C-34 14 -14 12 4 8C7 6 8 4 6 2Z" fill="${cov}"/>`;
    s += `<path d="M6 2C-8 -12 -40 -10 -58 6L-46 1C-32 -5 -14 -5 2 3Z" fill="${litC}"/>`;
    s += `<path d="M2 7.5C-10 10 -26 11.5 -40 11.5C-46 11.5 -50 12 -53 13.5a5 5 0 0 0 9 4a5.2 5.2 0 0 0 10 -1a5.4 5.4 0 0 0 10.5 -1.4a5.4 5.4 0 0 0 10.5 -2a5 5 0 0 0 10 -3.2C4 9.6 3.5 8.5 2 7.5Z" fill="${buff}"/>`;
    s += `<path d="M-6 3.5a4 4 0 0 0 8 0M-17 4.5a4 4 0 0 0 8 0M-28 5a4 4 0 0 0 8 0M-39 6a4 4 0 0 0 8 0" stroke="${dk(cov, .25)}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/>`;
    return s;
  }
  // scarf tail: the same centreline as style 1's scarfTail, split lengthwise into a lit and a shade half,
  // a cream stripe near the end, and a fringe of small tapered tassels
  function scarfTailV(x, y, len, w, phase, wind, droop) {
    const n = 7, top = [], mid = [], bot = [];
    let ang = 0;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      ang = lerp(droop, Math.PI * .97, wind) + Math.sin(phase - u * 4) * (.12 + .25 * wind) * u;
      const px = x + Math.cos(ang) * len * u, py = y + Math.sin(ang) * len * u;
      const ww = w * (1 - u * .25) / 2;
      top.push([px - Math.sin(ang) * ww, py + Math.cos(ang) * ww]);
      mid.push([px, py]);
      bot.push([px + Math.sin(ang) * ww, py - Math.cos(ang) * ww]);
    }
    const P = a => a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    let s = `<path d="M${P(top)}L${P(mid.slice().reverse())}Z" fill="${SP.scarfDk}"/><path d="M${P(bot)}L${P(mid.slice().reverse())}Z" fill="${SP.scarf}"/>`;
    // cream stripe across the tail at ~80%
    const a = top[n - 1], b = bot[n - 1], c = bot[n - 2], d = top[n - 2];
    const lp = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const s1 = lp(d, a, .35), s2 = lp(c, b, .35), s3 = lp(c, b, .7), s4 = lp(d, a, .7);
    s += `<path d="M${P([s1, s2, s3, s4])}Z" fill="${PAL.milk}" opacity=".85"/>`;
    const end = top[n], endb = bot[n], ea = lerp(droop, Math.PI * .97, wind);
    for (let k = 0; k < 4; k++) { const u = (k + .5) / 4, ex = lerp(end[0], endb[0], u), ey = lerp(end[1], endb[1], u), nx = -Math.sin(ea) * 1.8, ny = Math.cos(ea) * 1.8; s += `<path d="M${f1(ex + nx)} ${f1(ey + ny)}L${f1(ex + Math.cos(ea) * 10)} ${f1(ey + Math.sin(ea) * 10)}L${f1(ex - nx)} ${f1(ey - ny)}Z" fill="${k % 2 ? SP.scarfDk : SP.scarf}"/>`; }
    return s;
  }
  // the scarf band around the neck: lit top strip, shade body, a stitched cream zigzag
  function scarfBandV() {
    let s = `<path d="M-18 -82Q12 -70 44 -82L46 -68Q12 -56 -18 -68Z" fill="${SP.scarf}"/>`;
    s += `<path d="M-18 -82Q12 -70 44 -82L44.6 -78Q12 -66 -18 -78Z" fill="${SP.scarfLit}"/>`;
    s += `<path d="M-18 -71Q12 -59 45.4 -71.5L46 -68Q12 -56 -18 -68Z" fill="${SP.scarfDk}"/>`;
    // zigzag stitch following the band's curve (y of the band centre at x: -75 + 6*(1-((x-13)/31)^2) roughly)
    let z = '';
    for (let i = 0; i <= 12; i++) { const x = -14 + i * 4.8, u = (x - 13) / 31, yc = -75 + 6.4 * (1 - u * u) - 1; z += (i ? 'L' : 'M') + f1(x) + ' ' + f1(yc + (i % 2 ? -2.6 : 2.6)); }
    s += `<path d="${z}" stroke="${PAL.milk}" stroke-width="1.8" fill="none" stroke-linejoin="round" opacity=".9"/>`;
    return s;
  }
  // tail fan: three angular feathers, each split lengthwise with a dark tip band and a pale shaft line
  function tailV(bob, tailA) {
    let s = `<g transform="translate(-40 ${f1(-50 + bob * .5)}) rotate(${f2(tailA)})">`;
    [-26, -10, 6].forEach((a, i) => {
      const c = [SP.tailLit, SP.tail, SP.tailDk][i];
      s += `<g transform="rotate(${a})"><path d="M0 -6L-44 -12L-50 -4L-44 4L0 6Z" fill="${c}"/><path d="M0 0L-50 -4L-44 4L0 6Z" fill="${dk(c, .16)}"/><path d="M-37 -11L-44 -12L-50 -4L-44 4L-37 4Z" fill="${dk(c, .32)}"/><path d="M-4 -2.5L-40 -7M-4 2.5L-40 1" stroke="${lit(c, .2)}" stroke-width="1.5" opacity=".8"/><path d="M-44 -12L-50 -4L-44 4L-46.5 4L-52.5 -4L-46.5 -12Z" fill="${SP.buff}" opacity=".55"/></g>`;
    });
    return s + `</g>`;
  }
  function legsV() {
    const L = SP.leg;
    return `<path d="M-12.5 -17L-8 -17L-10.5 0L-13.5 0Z" fill="${SP.legDk}"/><path d="M8 -17L12.5 -17L13.6 0L10.6 0Z" fill="${L}"/>` +
      `<path d="M-23 1.5L-12 -1.2L-4 1.2L-12 2.6Z M-12 0L-15 4.5L-12.6 4.6Z M1 1.5L12 -1.2L23 1.2L12 2.6Z M12 0L11 4.6L13.4 4.6Z" fill="${L}"/>`;
  }

  CH.sammy = function (o) {
    const t = o.t || 0, mood = o.mood || 'happy', pose = o.pose || 'stand';
    const talk = o.talk || 0;
    const fly = pose === 'fly' || pose === 'hover';
    const breathe = Math.sin(t * 2.6) * 1.5;
    let s = '';
    if (pose === 'ball') return place(o, pipBallV(o));
    if (pose === 'deflate') return place(o, pipDeflateV(o));
    const sing = pose === 'sing', present = pose === 'present';
    const wind = o.wind !== undefined ? o.wind : (fly ? .85 : .08);
    const bob = fly ? Math.sin(t * 9) * 4 : breathe;
    // tail fan
    s += tailV(bob, fly ? -8 + Math.sin(t * 9) * 4 : Math.sin(t * 1.7) * 3);
    // legs
    if (!fly) { if (!o._noLegs) s += legsV(); }
    else {
      if (o.coin) s += STYLE.coin(4, -4, 15, { glow: o.coinGlow || .6 });
      s += `<path d="M-6 -16Q-14 -10 -20 -12M8 -16Q2 -8 -6 -10" stroke="${SP.leg}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      if (o.coin) s += `<path d="M-10 -10q6 6 14 2M2 -10q6 6 14 0" stroke="${SP.leg}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    }
    // far wing
    const flap = fly ? Math.sin(t * (o.flapRate || 22)) : 0;
    const farA = fly ? -35 + flap * 45 : -8;
    const lift = present ? clamp(o.lift === undefined ? .3 : o.lift) : 0, item = present ? [80, -58 - lift * 34] : null;
    if (present) { const k = Math.hypot(item[0] - 14 - 8, item[1] + 4 + 74) / 64; s += `<g transform="translate(8 ${f1(-74 + bob)}) rotate(${f2(Math.atan2(item[1] + 4 - (-74), item[0] - 14 - 8) * 180 / Math.PI + 163)}) scale(${f2(k)} ${f2(-k)})">${wingV(false)}</g>`; }
    else s += `<g transform="translate(8 ${f1(-74 + bob)}) rotate(${f2(farA + 180)}) scale(1 -1)">${wingV(false)}</g>`;
    // scarf tails (behind the body)
    s += o.scarfAskew ? scarfTailV(-10, -84 + bob, (o.scarfLen || 46) * .8, 14, t * 3, wind, Math.PI * .4) : scarfTailV(-14, -76 + bob, o.scarfLen || 46, 15, t * (fly ? 14 : 3), wind, Math.PI * .62);
    // body
    s += `<g transform="translate(0 ${f1(bob)})">`;
    const brx = present ? 54 : 50, bry = present ? 48 : 46;
    s += `<ellipse cx="0" cy="-58" rx="${brx}" ry="${bry}" fill="${SP.body}"/>`;
    s += lune(0, -58, brx, bry, 25, 165, SP.bodyDk);
    s += lune(0, -58, brx * .96, bry * .96, 188, 282, SP.bodyLit);
    // tone-on-tone feather scales over the brown body (the breast covers the front)
    s += `<ellipse cx="0" cy="-58" rx="${brx}" ry="${bry}" fill="url(#stScalesD)" opacity=".1"/>`;
    // the cream breast, its own lit/shade planes, sparrow flecks
    const bx = present ? 16 : 12, bcx = present ? 35 : 31, bcy = present ? 31 : 28;
    s += `<ellipse cx="${bx}" cy="-46" rx="${bcx}" ry="${bcy}" fill="${SP.cream}"/>`;
    s += lune(bx, -46, bcx, bcy, 340, 140, SP.creamDk);
    s += `<path d="M${bx - 4} -55q2 4 0 7q-2 -3 0 -7ZM${bx + 9} -47q2 4 0 7q-2 -3 0 -7ZM${bx - 10} -40q2 4 0 7q-2 -3 0 -7ZM${bx + 4} -34q2 4 0 7q-2 -3 0 -7Z" fill="${lit(SP.bodyDk, .2)}" opacity=".5"/>`;
    const heldWing = (th, dist) => {
      let w = `<g transform="translate(-2 -68) rotate(${f2(th - 170)}) scale(${f2(dist / 62)})">${wingV(true)}</g>`;
      if (o.coin !== false) {
        const a = th * Math.PI / 180, cx = -2 + Math.cos(a) * dist, cy = -68 + Math.sin(a) * dist;
        w += STYLE.coin(cx, cy, 15, { glow: o.coinGlow || 0, spin: o.coinSpin });
        if (o.tagOnCoin) w += godTag(cx + 6, cy + 24, .3, Math.sin(t * 3) * 8, { op: o.tagOnCoin, string: true });
      }
      return w;
    };
    if (pose === 'raise') s += heldWing(lerp(150, -62, o.lift === undefined ? 1 : o.lift), 92);
    // head
    const hx = 14, hy = -102 + (o.headDy || 0) + (sing ? -5 : 0), tilt = (o.tilt || 0) + (sing ? -12 : present ? -5 : 0);
    s += `<g transform="rotate(${f2(tilt)} 10 -80)">`;
    s += `<circle cx="${hx}" cy="${hy}" r="35" fill="${SP.body}"/>`;
    s += lune(hx, hy, 35, 35, 15, 160, SP.bodyDk);
    // cream cheek with its shade plane
    s += `<ellipse cx="${hx + 14}" cy="${hy + 10}" rx="20" ry="15" fill="${SP.cream}"/>` + lune(hx + 14, hy + 10, 20, 15, 350, 130, SP.creamDk);
    // the chestnut cap, split lit (back) / shade (front), and the grey crown stripe
    const capD = `M${hx - 33} ${hy + 2}Q${hx - 28} ${hy - 34} ${hx + 2} ${hy - 35}Q${hx + 30} ${hy - 33} ${hx + 33} ${hy - 12}Q${hx + 18} ${hy - 18} ${hx + 2} ${hy - 16}Q${hx - 16} ${hy - 13} ${hx - 33} ${hy + 2}Z`;
    s += `<path d="${capD}" fill="${SP.cap}"/>`;
    s += `<path d="M${hx - 33} ${hy + 2}Q${hx - 28} ${hy - 34} ${hx + 2} ${hy - 35}L${hx - 2} ${hy - 15.5}Q${hx - 16} ${hy - 13} ${hx - 33} ${hy + 2}Z" fill="${SP.capLit}"/>`;
    s += `<path d="M${hx + 22} ${hy - 30}Q${hx + 31} ${hy - 24} ${hx + 33} ${hy - 12}Q${hx + 27} ${hy - 15} ${hx + 20} ${hy - 16.6}Z" fill="${SP.capDk}"/>`;
    s += `<path d="M${hx - 12} ${hy - 29}Q${hx + 4} ${hy - 37} ${hx + 20} ${hy - 26}Q${hx + 4} ${hy - 30} ${hx - 12} ${hy - 29}Z" fill="${SP.crown}"/>`;
    // eyes
    const look = o.look || [0, 0], blink = o.blink || 0;
    const eo = { look, blink, skin: SP.body, lash: SP.brow, sparkle: o.sparkle, lid: o.lid || (mood === 'sleepy' ? .55 : 0), glyph: o.glyph, ink: SP.ink };
    if (mood === 'sleep' || mood === 'pray') eo.closed = true;
    if (mood === 'joy') eo.closed = 'happy';
    if (sing && !o.eyesOpen) eo.closed = 'happy';
    const wide = (mood === 'excited' || mood === 'wonder') ? 1.15 : 1;
    s += eyeV(hx - 6, hy - 3, 8.5 * wide, 11 * wide, { ...eo, pr: 5.5 * wide, skin: SP.bodyDk });
    s += eyeV(hx + 16, hy - 2, 10 * wide, 12.5 * wide, { ...eo, pr: 6.5 * wide, skin: SP.body });
    // brows: tapered wedges (same angles as style 1)
    const bA = { happy: [0, 0], excited: [-8, -6], worried: [18, -16], determined: [-18, 16], sad: [20, -18], wonder: [-6, -8], sleep: [0, 0], pray: [8, -6], joy: [-4, -4], think: [10, -2], sleepy: [-6, 6] }[mood] || [0, 0];
    const bl = mood === 'excited' || mood === 'wonder' ? -4 : 0;
    s += browV(hx - 6, hy - 19 + bl, 13, bA[0], 4.2, SP.brow) + browV(hx + 17, hy - 20 + bl, 15, bA[1], 4.6, SP.brow);
    // blush: three folk dots (+ a soft wash when o.blush)
    if (o.blush) s += `<ellipse cx="${hx + 25}" cy="${hy + 13}" rx="8" ry="5" fill="${PAL.coral}" opacity="${f2(clamp(o.blush) * .45)}"/>`;
    s += STYLE.blush(hx + 25, hy + 11, 1.9, { op: .55 + (o.blush || 0) * .4 });
    // beak
    if (sing) s += singBeakV(hx, hy, clamp(talk), t, o.notes);
    else {
      const open = clamp(talk) * 24 + (o.gasp ? 18 : 0);
      s += `<g transform="translate(${hx + 30} ${hy + 5})">`;
      s += `<path d="M-2 1L18 2L-2 9Z" fill="${SP.mouth}"/><path d="M0 6L9 5L0 8.6Z" fill="${SP.tongue}" opacity="${open > 4 ? 1 : 0}"/>`;
      s += `<g transform="rotate(${f2(open)} -2 2)"><path d="M-3 2L19 3L-3 9.5Z" fill="${SP.beakDk}"/></g>`;
      s += `<path d="M-4 -8.5L21 1L-4 3.2Z" fill="${SP.beak}"/><path d="M-4 -8.5L21 1L-4 -2.2Z" fill="${SP.beakLit}"/>`;
      s += `</g>`;
    }
    if (mood === 'sleep') s += `<path d="M${hx + 30} ${hy + 4}q3 -2 6 0" stroke="${SP.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    s += `</g>`; // head tilt
    // scarf band
    if (o.scarfAskew) s += `<g transform="rotate(-15 14 -76) translate(-3 -2)">`;
    s += scarfBandV();
    if (o.scarfAskew) s += `<path d="M40 -76q10 -2 14 6q-8 4 -14 -2Z" fill="${SP.scarf}"/><path d="M47 -71q5 0 7 4q-4 1 -7 -1Z" fill="${SP.scarfDk}"/></g>`;
    // near wing
    const nearA = fly ? -35 + flap * 50 : (o.wingA !== undefined ? o.wingA : sing ? -24 + Math.sin(t * 2.4) * 5 : Math.sin(t * 2.2) * 2);
    if (pose === 'raise') {
    } else if (present) {
      const dx = item[0] - 6 - (-2), dy = item[1] + 14 - (-68), k = Math.hypot(dx, dy) / 64;
      s += `<g transform="translate(-2 -68) rotate(${f2(Math.atan2(dy, dx) * 180 / Math.PI + 163)}) scale(${f2(k)} ${f2(-k)})">${wingV(true)}</g>`;
      if (o.item) s += `<g transform="translate(${f1(item[0])} ${f1(item[1])})">${o.item}</g>`;
    } else if (pose === 'hold' || pose === 'offer') {
      const lf = o.lift === undefined ? 1 : o.lift;
      s += heldWing(pose === 'offer' ? 4 : lerp(150, 8, lf), 74);
    } else if (pose === 'think') {
      s += `<g transform="translate(-2 -68) rotate(${f2(-26 - 170)}) scale(.78)">${wingV(true)}</g>`;
    } else {
      s += `<g transform="translate(-2 -70) rotate(${f2(nearA)})">${wingV(true)}</g>`;
    }
    s += `</g>`; // bob
    if (o.tagOnBeak) s += godTag(hx + 60, hy + 18 + bob, .34, 18 + Math.sin(t * 4) * 5, { op: o.tagOnBeak, string: false });
    if (mood === 'sleep') {
      const z = (t * .7) % 1, zs = (18 + z * 14) / 18;
      s += `<path transform="translate(${f1(40 + z * 40)} ${f1(-150 - z * 50)}) scale(${f2(zs)})" d="M-6 -13H7L-1 -3H6V0H-7L1 -10H-6Z" fill="${PAL.slate}" opacity="${f2(1 - z)}"/>`;
    }
    return place(o, s);
  };
  // Ep2 opt-in: Sammy slowly slumps flat like a sad balloon (o.deflate 0..1); same maths as style 1's pipDeflate
  function pipDeflateV(o) {
    const t = o.t || 0, d = clamp(o.deflate === undefined ? 1 : o.deflate), e = Ease.io(d);
    const wob = Math.sin(t * 9) * d * (1 - d) * .16;
    const sx = lerp(1, 1.34, e) - wob, sy = lerp(1, .44, e) + wob;
    const inner = CH.sammy({ ...o, x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, pose: 'stand', mood: o.mood || (d > .12 ? 'sad' : 'happy'),
      lid: o.lid !== undefined ? o.lid : .5 * e, wingA: 26 * e, tilt: (o.tilt || 0) + 10 * e, headDy: (o.headDy || 0) + 10 * e, scarfLen: lerp(46, 34, e), wind: .02, _noLegs: e > .55 });
    let s = `<g transform="translate(0 ${f2(e > .55 ? 7 * e : 0)}) scale(${f2(sx)} ${f2(sy)})">${inner}</g>`;
    if (e > .55) s = `<path d="M-14 ${f1(-2 + 7 * e)}q-6 6 -14 6M14 ${f1(-2 + 7 * e)}q6 6 14 6" stroke="${SP.leg}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + s;
    if (d > .05 && d < .9) { const k = (t * 1.6) % 1; s += `<path d="M${f1(-60 - k * 30)} ${f1(-60 * sy - k * 6)}q-10 -6 -16 2q8 4 14 -2" stroke="${PAL.milk}" stroke-width="3" fill="none" opacity="${f2((1 - k) * .8)}"/>`; }
    return s;
  }
  // Ep2 opt-in: an open round "O" beak for singing (opens wider with talk) + optional floating notes
  function singBeakV(hx, hy, talk, t, notes) {
    const op = .55 + talk * .45;
    let s = `<g transform="translate(${hx + 30} ${hy + 5})">`;
    s += `<ellipse cx="6" cy="${f1(2 + op * 2)}" rx="${f1(6 + op * 3)}" ry="${f1(5 + op * 6)}" fill="${SP.mouth}"/><ellipse cx="6" cy="${f1(5 + op * 5)}" rx="${f1(3.5 + op * 1.5)}" ry="${f1(2 + op * 1.6)}" fill="${SP.tongue}"/>`;
    s += `<g transform="rotate(${f2(12 + op * 20)} -2 3)"><path d="M-3 2L19 3L-3 9.5Z" fill="${SP.beakDk}"/></g>`;
    s += `<g transform="rotate(${f2(-8 - op * 10)} -3 0)"><path d="M-4 -8.5L21 1L-4 3.2Z" fill="${SP.beak}"/><path d="M-4 -8.5L21 1L-4 -2.2Z" fill="${SP.beakLit}"/></g>`;
    s += `</g>`;
    if (notes) for (let i = 0; i < 3; i++) {
      const k = (t * .5 + i / 3) % 1, x = hx + 60 + k * 70 + Math.sin(k * 7 + i) * 10, y = hy - 10 - k * 80;
      s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(Math.sin(t * 3 + i) * 12)})" opacity="${f2(Math.sin(k * Math.PI) * clamp(notes === true ? 1 : notes))}"><ellipse cx="0" cy="0" rx="6.5" ry="4.8" transform="rotate(-20)" fill="${PAL.plumDk}"/><path d="M4.4 -1.5V-24L6.8 -24V-1Z" fill="${PAL.plumDk}"/><path d="M6 -24Q13 -20 14 -12Q10 -17 6 -18Z" fill="${PAL.plumDk}"/></g>`;
    }
    return s;
  }
  // pose 'ball': a puffed-up round sparrow (o.puff 0..1); the fluff is a scalloped hem
  function pipBallV(o) {
    const p = o.puff === undefined ? 1 : o.puff;
    const r = lerp(52, 66, p);
    let s = `<g transform="translate(0 ${f1(-r)})">`;
    let fl = '';
    const n = 18;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, rr = r - 1; const x0 = Math.cos(a0) * rr, y0 = Math.sin(a0) * rr, x1 = Math.cos(a1) * rr, y1 = Math.sin(a1) * rr; fl += `${i ? 'L' : 'M'}${f1(x0)} ${f1(y0)}A${f1(rr * .19)} ${f1(rr * .19)} 0 0 1 ${f1(x1)} ${f1(y1)}`; }
    s += `<path d="${fl}Z" fill="${SP.bodyDk}"/>`;
    s += `<circle r="${f1(r - 1)}" fill="${SP.body}"/>` + lune(0, 0, r - 1, r - 1, 25, 165, SP.bodyDk) + lune(0, 0, r * .95, r * .95, 190, 280, SP.bodyLit);
    s += `<ellipse cx="6" cy="18" rx="${f1(r * .62)}" ry="${f1(r * .5)}" fill="${SP.cream}"/>` + lune(6, 18, r * .62, r * .5, 340, 140, SP.creamDk);
    s += `<path d="M-${f1(r * .7)} -${f1(r * .45)}Q0 -${f1(r * 1.15)} ${f1(r * .7)} -${f1(r * .45)}Q0 -${f1(r * .75)} -${f1(r * .7)} -${f1(r * .45)}Z" fill="${SP.cap}"/>`;
    s += `<path d="M-${f1(r * .3)} -${f1(r * .86)}Q0 -${f1(r * .98)} ${f1(r * .3)} -${f1(r * .84)}Q0 -${f1(r * .88)} -${f1(r * .3)} -${f1(r * .86)}Z" fill="${SP.crown}"/>`;
    s += eyeV(-14, -8, 9, 9, { closed: 'happy', ink: SP.ink }) + eyeV(18, -8, 10, 10, { closed: 'happy', ink: SP.ink });
    s += STYLE.blush(-30, 6, 3.4, { op: .8 }) + STYLE.blush(34, 6, 3.4, { op: .8 });
    s += `<path d="M0 0L17 5L0 10Z" fill="${SP.beak}"/><path d="M0 0L17 5L0 4Z" fill="${SP.beakLit}"/>`;
    s += `<path d="M-${f1(r * .8)} ${f1(r * .3)}Q0 ${f1(r * .55)} ${f1(r * .8)} ${f1(r * .3)}L${f1(r * .76)} ${f1(r * .5)}Q0 ${f1(r * .75)} -${f1(r * .76)} ${f1(r * .5)}Z" fill="${SP.scarf}"/><path d="M-${f1(r * .8)} ${f1(r * .3)}Q0 ${f1(r * .55)} ${f1(r * .8)} ${f1(r * .3)}L${f1(r * .79)} ${f1(r * .36)}Q0 ${f1(r * .61)} -${f1(r * .79)} ${f1(r * .36)}Z" fill="${SP.scarfLit}"/>`;
    s += `</g>`;
    s += `<path d="M-10 -2L-12 2M10 -2L12 2" stroke="${SP.leg}" stroke-width="4" stroke-linecap="round"/>`;
    return s;
  }
}
