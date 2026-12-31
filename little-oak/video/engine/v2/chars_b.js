// v2/chars_b.js: folk-modern art style (style 2): Grandpa Moss the tortoise and Hazel the squirrel.
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
// Both rigs keep the EXACT API of style 1 (engine/chars.js + the chars2.js opt-ins): the same options, poses, moods,
// feet origin, anchor/holding points and overall size, so every existing shot frames them the same way.
// No filters: richness comes from flat planes (lit upper left, shade lower right), lunes and tone-on-tone patterns.
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mixC = STYLE.mix, lune = STYLE.lune, eyeV = STYLE.eye, browV = STYLE.brow, pat = STYLE.pat;
  const split = GEO.split;
  const P = a => a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const shadowV = (x, y, rx, ry, op) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(op)}"/>`;
  const clipG = (d, inner) => { const id = uid('cb'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const circD = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  // annulus (spectacle rims, rings) and an arc of one (its lit part); a1..a2 clockwise in degrees, y down
  const ringD = (cx, cy, r, w) => circD(cx, cy, r + w / 2) + circD(cx, cy, r - w / 2);
  function ringArcD(cx, cy, r, w, a1, a2) {
    const R = r + w / 2, q = r - w / 2, A = a1 * Math.PI / 180, Bq = a2 * Math.PI / 180, big = ((a2 - a1 + 360) % 360) > 180 ? 1 : 0;
    return `M${f1(cx + R * Math.cos(A))} ${f1(cy + R * Math.sin(A))}A${f1(R)} ${f1(R)} 0 ${big} 1 ${f1(cx + R * Math.cos(Bq))} ${f1(cy + R * Math.sin(Bq))}L${f1(cx + q * Math.cos(Bq))} ${f1(cy + q * Math.sin(Bq))}A${f1(q)} ${f1(q)} 0 ${big} 0 ${f1(cx + q * Math.cos(A))} ${f1(cy + q * Math.sin(A))}Z`;
  }
  // a polygon scaled about its centroid (scute insets, growth rings)
  const cen = pts => { let x = 0, y = 0; pts.forEach(p => { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; };
  const inset = (pts, k, c = cen(pts)) => pts.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);
  // a tapered limb along a quadratic curve, split lengthwise: the half facing the upper-left light is lit
  function limb(x1, y1, cx, cy, x2, y2, w1, w2, cLit, cDk) {
    const A = [], M = [], Bs = [], n = 7;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      const x = a * x1 + b * cx + c * x2, y = a * y1 + b * cy + c * y2;
      let tx = 2 * (1 - u) * (cx - x1) + 2 * u * (x2 - cx), ty = 2 * (1 - u) * (cy - y1) + 2 * u * (y2 - cy);
      const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      const w = lerp(w1, w2, u) / 2;
      A.push([x - ty * w, y + tx * w]); M.push([x, y]); Bs.push([x + ty * w, y - tx * w]);
    }
    // which side faces the light (upper left)?
    const mi = n >> 1, sA = (A[mi][0] - M[mi][0]) * -.6 + (A[mi][1] - M[mi][1]) * -.8;
    const rev = M.slice().reverse();
    const dA = `M${P(A)}L${P(rev)}Z`, dB = `M${P(Bs)}L${P(rev)}Z`;
    return `<path d="${dA}" fill="${sA > 0 ? cLit : cDk}"/><path d="${dB}" fill="${sA > 0 ? cDk : cLit}"/>` +
      `<circle cx="${f1(x1)}" cy="${f1(y1)}" r="${f1(w1 / 2)}" fill="${cLit}"/>`;
  }
  // a five-petal folk flower in one path (cheap: the moss garden carries several)
  function flowerV(x, y, r, col, center) {
    let d = '', dd = '';
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.571, c = circD(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .72); if (i === 1 || i === 2) dd += c; else d += c; }
    return `<path d="${d}" fill="${col}"/><path d="${dd}" fill="${dk(col, .12)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .55)}" fill="${center || PAL.ochre}"/>`;
  }

  // ═════════════ GRANDPA MOSS ═════════════
  // A broad tortoise built from flat planes. The shell is a faceted dome: every scute is its own plane, lit on the
  // upper left and shaded toward the lower right, with tone-on-tone growth rings; the marginal ring between the
  // scutes and the edge is split by radial seams into marginal plates. Moss garden on top (scalloped hedge, tufts, folk
  // flowers) and the mustard sprout. Leaf-green eyeshade, gold spectacles, white bushy brows.
  // Same rig as style 1: feet origin, legs at x -110/150 (far) and -70/190 (near); the near front leg hinges at
  // (176,-62) for reach/touch/hold with o.holding at (0,78) in the leg frame; head at (312,-196) scaled 1.28.
  const GP = {
    skin: '#aaa47c', skinLit: '#bfba93', skinDk: '#8b8562', skinFar: '#88825f', jaw: '#cbc7a2',
    wrinkle: '#757050', nail: '#efe4c8', nailDk: '#d6c6a1',
    shell: '#a07846', grout: '#7a5a37', rim: '#7a5a38', rimLit: '#8c6a45', rimDk: '#5f4430',
    moss: '#7f9a60', mossLit: '#a2b883', mossDk: '#5d7550',
    visor: '#6f9a74', visorLit: '#8db38c', visorDk: '#4e7759', band: '#456b55',
    gold: '#c79a42', goldLit: '#dfbb6a', goldDk: '#ad8434',
    brow: '#f6f0e2', browDk: '#d9ccb0', iris: '#6b5434', mouth: '#6b2a2f', tongue: '#d9786a',
    strap: '#9a4a3c', strapLit: '#b25d4b',
  };
  const SCUTES = [
    [[-60, -296], [50, -298], [80, -236], [28, -196], [-34, -196], [-88, -236]],
    [[-88, -236], [-34, -196], [-46, -128], [-120, -112], [-176, -150], [-160, -222]],
    [[80, -236], [28, -196], [42, -128], [118, -112], [178, -150], [160, -222]],
    [[-34, -196], [28, -196], [42, -128], [0, -100], [-46, -128]],
    [[-176, -150], [-120, -112], [-128, -86], [-212, -90]],
    [[178, -150], [118, -112], [128, -84], [214, -88]],
    [[-46, -128], [0, -100], [42, -128], [118, -112], [128, -84], [-128, -86], [-120, -112]],
  ];
  const DOME = 'M-218 -84 C-220 -238 -112 -306 8 -306 C132 -306 226 -228 222 -84 Q0 -64 -218 -84Z';
  const RIM = 'M-226 -62 Q0 -34 230 -62 L224 -92 Q0 -70 -220 -92 Z';
  const MOSS = 'M-140 -262 C-150 -280 -120 -290 -104 -284 C-96 -304 -60 -312 -40 -300 C-24 -318 18 -318 34 -302 C54 -316 92 -308 102 -290 C126 -298 152 -280 140 -262 C126 -250 104 -258 90 -252 C60 -262 28 -254 4 -262 C-24 -254 -56 -262 -80 -254 C-104 -262 -126 -250 -140 -262Z';
  // the shell never changes shape: its paths (minus clip ids) are built once
  const SHELL_STATIC = (() => {
    // the scute cluster in the seam tone: the gaps between the inset scutes show it
    let s = `<path d="${SCUTES.map(pts => 'M' + P(pts) + 'Z').join('')}" fill="${GP.grout}"/>`;
    // scutes: inset planes with a facet tone from their position on the dome, plus three growth rings
    SCUTES.forEach(pts => {
      const c = cen(pts), vx = c[0] - 4, vy = c[1] + 150, L = Math.hypot(vx, vy);
      const k = (vx * -.5 + vy * -.86) / (L || 1) * Math.min(1, L / 60);
      const tone = k > 0 ? lit(GP.shell, .2 * k) : dk(GP.shell, .2 * -k);
      s += `<path d="M${P(inset(pts, .935, c))}Z" fill="${tone}"/>`;
      s += `<path d="M${P(inset(pts, .7, c))}Z" fill="${dk(tone, .07)}"/>`;
      s += `<path d="M${P(inset(pts, .56, c))}Z" fill="${tone}"/>`;
      s += `<path d="M${P(inset(pts, .3, c))}Z" fill="${lit(tone, .1)}"/>`;
    });
    return s;
  })();
  function shellV(t) {
    let s = '';
    // marginal skirt (rim band) under the dome: alternating marginal plates and a shaded underside
    s += `<path d="${RIM}" fill="${GP.rim}"/>`;
    let segs = '';
    for (let i = -6; i < 6; i += 2) segs += `M${i * 40 + 2} -100H${i * 40 + 38}V-30H${i * 40 + 2}Z`;
    s += split(RIM, segs, GP.rimLit);
    s += split(RIM, 'M-240 -58Q0 -30 240 -58V-20H-240Z', GP.rimDk);
    // dome: base (the marginal ring) with radial seams between its marginal plates
    s += `<path d="${DOME}" fill="${GP.shell}"/>`;
    let seams = '';
    for (let i = 0; i < 13; i++) { const a = (188 + i * 13.6) * Math.PI / 180; seams += `M${f1(4 + Math.cos(a) * 120)} ${f1(-150 + Math.sin(a) * 90)}L${f1(4 + Math.cos(a) * 320)} ${f1(-150 + Math.sin(a) * 240)}`; }
    s += clipG(DOME, `<path d="${seams}" stroke="${GP.grout}" stroke-width="4" fill="none" opacity=".6"/>`);
    s += SHELL_STATIC;
    // big planes across the whole dome: lit upper left, shade lower right (flat, hard-edged)
    s += clipG(DOME, `<path d="M-240 -330H14L-62 -246L-150 -170L-240 -126Z" fill="#fff8ea" opacity=".13"/><path d="M118 -330H260V-40H22L84 -150Z" fill="#3a2117" opacity=".13"/>`);
    // moss garden: scalloped hedge with a lit cap, a shaded skirt, seed texture, tufts and folk flowers
    s += `<path d="${MOSS}" fill="${GP.moss}"/>`;
    s += split(MOSS, 'M-160 -330H20Q-20 -300 -60 -290Q-110 -282 -160 -268Z', GP.mossLit);
    s += split(MOSS, 'M-160 -266Q0 -250 160 -268V-240H-160Z', GP.mossDk);
    s += pat(MOSS, 'seeds', 'd', .16);
    let bl = '', bd = '';
    for (let i = 0; i < 11; i++) {
      const x = -124 + i * 25, y = -270 - Math.sin(i * 1.7) * 9 - 22 * Math.sin(Math.PI * i / 10), h = 11 + (i % 3) * 3;
      bl += `M${x - 4} ${f1(y)}L${x - 1} ${f1(y - h)}L${x} ${f1(y)}Z`; bd += `M${x} ${f1(y)}L${x - 1} ${f1(y - h)}L${x + 4} ${f1(y)}Z`;
      bl += `M${x + 5} ${f1(y + 1)}L${x + 10} ${f1(y - h * .7)}L${x + 8} ${f1(y + 1)}Z`;
    }
    s += `<path d="${bl}" fill="${GP.mossLit}"/><path d="${bd}" fill="${GP.mossDk}"/>`;
    s += flowerV(-96, -292, 4.4, PAL.milk) + flowerV(-50, -306, 4, PAL.slateLit, PAL.honeyLit) + flowerV(70, -300, 4.4, PAL.milk) + flowerV(110, -284, 3.6, PAL.roseLit) + flowerV(-118, -276, 3.2, PAL.honey, PAL.coralDk);
    s += mustardV(14, -304, t, .9);
    return s;
  }
  // the mustard sprout (style 1 maths: the same sway, stems and leaves), drawn as flat planes
  function mustardV(x, y, t, sc) {
    const sway = Math.sin(t * 1.25) * 5 + Math.sin(t * 2.9) * 1.5;
    let g = `<g transform="translate(${x} ${y}) scale(${sc}) rotate(${f2(sway)})">`;
    g += `<path d="M-2.6 0C-5.6 -40 2 -70 -1.4 -110L1.4 -110C5 -70 -.6 -40 2.6 0Z" fill="${PAL.mossDk}"/>`;
    g += `<path d="M0 -48C14 -58 22 -72 26 -86M0 -66C-12 -74 -20 -86 -22 -98" stroke="${PAL.mossDk}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M0 -30C-18 -30 -26 -40 -24 -46C-14 -46 -4 -40 0 -30Z" fill="${PAL.moss}"/><path d="M0 -30C-10 -36 -18 -42 -24 -46C-14 -46 -4 -40 0 -30Z" fill="${PAL.sageLit}"/>`;
    g += `<path d="M0 -40C16 -42 26 -52 24 -58C12 -58 4 -52 0 -40Z" fill="${PAL.moss}"/><path d="M0 -40C10 -46 18 -52 24 -58C12 -58 4 -52 0 -40Z" fill="${PAL.sageLit}"/>`;
    let pe = '', ce = '';
    const cl = (cx, cy) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 5 + (i % 2) * 3, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * .8; pe += `M${f1(px)} ${f1(py - 3.8)}L${f1(px + 1.6)} ${f1(py)}L${f1(px)} ${f1(py + 3.8)}L${f1(px - 1.6)} ${f1(py)}ZM${f1(px - 3.8)} ${f1(py)}L${f1(px)} ${f1(py + 1.6)}L${f1(px + 3.8)} ${f1(py)}L${f1(px)} ${f1(py - 1.6)}Z`; ce += circD(px, py, 1.1); } };
    cl(0, -112); cl(26, -88); cl(-22, -100);
    g += `<path d="${pe}" fill="${PAL.honey}"/><path d="${ce}" fill="${PAL.ochreDk}"/>`;
    return g + `</g>`;
  }
  // a pillar leg: lit strip on the left, shade plane on the right, skin scales, two wrinkle wedges, three toenails
  const LEG = 'M-34 0Q-40 -46 -26 -86L26 -86Q36 -44 30 0Z';
  function legV(far) {
    const c = far ? GP.skinFar : GP.skin;
    let s = `<path d="${LEG}" fill="${c}"/>`;
    s += `<path d="M7 -86L26 -86Q36 -44 30 0L11 0Q15 -44 7 -86Z" fill="${dk(c, .17)}"/>`;
    s += `<path d="M-34 0Q-40 -46 -26 -86L-17 -86Q-30 -46 -25 0Z" fill="${lit(c, .1)}"/>`;
    s += pat(LEG, 'scales', 'd', .09);
    s += `<path d="M-22 -40Q-6 -33 9 -41Q-6 -37 -22 -40ZM-20 -58Q-6 -52 9 -59Q-6 -55 -20 -58Z" fill="${dk(c, .3)}"/>`;
    s += toesV(-2, far);
    return s;
  }
  // three toenails (half discs) along a foot whose base line is y0
  function toesV(y0, far) {
    const n = far ? dk(GP.nail, .12) : GP.nail;
    let d = '';
    [-20, -2, 16].forEach(x => d += `M${x - 6} ${y0}A6 5.2 0 0 1 ${x + 6} ${y0}Z`);
    return `<path d="${d}" fill="${n}"/>` + [-20, -2, 16].map(x => `<path d="M${x + 1} ${y0 - 5}A6 5.2 0 0 1 ${x + 6} ${y0}H${x + 1}Z" fill="${far ? dk(GP.nailDk, .12) : GP.nailDk}"/>`).join('');
  }
  // bushy white brow: an arched tuft, thicker toward the temple, with hair flicks and a long drooping end;
  // its lower edge is shaded. dir: +1 when the temple is on the right
  function bushBrow(cx, cy, w, dir) {
    const h = w * .3, X = u => f1(cx + dir * u * w), Y = v => f1(cy + v * h);
    const d = `M${X(-.5)} ${Y(.3)}Q${X(-.1)} ${Y(-1.05)} ${X(.36)} ${Y(-.6)}Q${X(.58)} ${Y(-.34)} ${X(.66)} ${Y(1)}L${X(.43)} ${Y(.3)}L${X(.34)} ${Y(.66)}L${X(.22)} ${Y(.2)}Q${X(-.12)} ${Y(-.12)} ${X(-.5)} ${Y(.3)}Z`;
    return `<path d="${d}" fill="${GP.browDk}" transform="translate(0 1.7)"/><path d="${d}" fill="${GP.brow}"/>`;
  }

  CH.grandpa = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', talk = o.talk || 0;
    const breathe = Math.sin(t * 1.4) * 2;
    const walk = pose === 'walk' ? (o.walkPhase !== undefined ? o.walkPhase : t * 1.6) : null;
    let s = shadowV(20, 2, 250, 26, .6);
    const legLift = ph => walk === null ? 0 : Math.max(0, Math.sin(ph)) * 16;
    const legFwd = ph => walk === null ? 0 : Math.cos(ph) * 14;
    const leg = (x, lift, fwd, far) => `<g transform="translate(${f1(x + fwd)} ${f1(-lift)})">${legV(far)}</g>`;
    const w = walk || 0;
    s += leg(-110, legLift(w + Math.PI), legFwd(w + Math.PI), true) + leg(150, legLift(w), legFwd(w), true);
    // tail nub
    s += `<path d="M-222 -70q-26 6 -30 18q18 2 32 -6z" fill="${GP.skin}"/><path d="M-252 -52q18 2 32 -6l-2 -4q-14 8 -28 6z" fill="${GP.skinDk}"/>`;
    // shell (breathes)
    s += `<g transform="translate(0 ${f2(breathe * .6)})">`;
    s += shellV(t);
    // suspenders peeking at the front rim
    s += `<path d="M173 -94L183 -97L201 -61L191 -58ZM197 -98L207 -100L219 -67L209 -64Z" fill="${GP.strap}"/><path d="M173 -94L177 -95.2L195 -59.8L191 -58ZM197 -98L201 -98.8L213 -65.8L209 -64Z" fill="${GP.strapLit}"/>`;
    s += `<circle cx="196" cy="-62" r="4.2" fill="${PAL.gold}"/><circle cx="214" cy="-68" r="4.2" fill="${PAL.gold}"/>` + lune(196, -62, 4.2, 4.2, 330, 150, PAL.goldDk) + lune(214, -68, 4.2, 4.2, 330, 150, PAL.goldDk);
    s += `</g>`;
    // near legs (front)
    if (pose === 'reach' || pose === 'touch' || pose === 'hold') {
      const r = o.reach === undefined ? 1 : o.reach;
      const ang = pose === 'touch' ? lerp(0, -112, r) : lerp(0, -88, r);
      const AL = 'M-30 -10Q-34 40 -24 70L28 70Q34 40 30 -10Z';
      s += `<g transform="translate(176 -62) rotate(${f2(ang)})"><path d="${AL}" fill="${GP.skin}"/>`;
      s += `<path d="M8 -10L30 -10Q34 40 28 70L10 70Q14 40 8 -10Z" fill="${GP.skinDk}"/><path d="M-30 -10Q-34 40 -24 70L-16 70Q-25 40 -21 -10Z" fill="${GP.skinLit}"/>`;
      s += pat(AL, 'scales', 'd', .09) + `<path d="M-20 22Q-4 28 12 21Q-4 25 -20 22ZM-18 40Q-4 46 12 39Q-4 43 -18 40Z" fill="${GP.wrinkle}"/>`;
      s += `<g transform="translate(2 72) scale(1 -1)">${toesV(0, false)}</g>`;
      if (o.holding) s += `<g transform="translate(0 78) rotate(${f2(-ang)}) translate(0 -26)">${o.holding}</g>`;
      s += `</g>`;
      s += leg(-70, legLift(w), legFwd(w), false);
    } else {
      s += leg(-70, legLift(w), legFwd(w), false) + leg(190, legLift(w + Math.PI), legFwd(w + Math.PI), false);
    }
    // neck + head
    const bow = o.bow || 0;
    const nod = talk * 3 * Math.sin(t * 7);
    const hx = 312 + (o.headDx || 0), hy = -196 + bow * 60 + breathe + nod + (o.headDy || 0);
    const NECK = `M180 -150C220 -170 ${f1(hx - 60)} ${f1(hy - 30)} ${f1(hx - 26)} ${f1(hy - 26)}L${f1(hx - 10)} ${f1(hy + 26)}C${f1(hx - 50)} ${f1(hy + 30)} 230 -86 186 -92Z`;
    s += `<path d="${NECK}" fill="${GP.skin}"/>`;
    s += split(NECK, `M150 -96L${f1(hx - 20)} ${f1(hy + 6)}L${f1(hx + 10)} ${f1(hy + 60)}L150 -40Z`, GP.skinDk);
    s += split(NECK, `M170 -160L${f1(hx - 34)} ${f1(hy - 40)}L${f1(hx - 30)} ${f1(hy - 16)}L180 -136Z`, GP.skinLit);
    s += pat(NECK, 'scales', 'd', .08);
    s += `<path d="M210 -138q12 14 7 31q1 -16 -7 -31ZM230 -148q14 16 7 35q1 -18 -7 -35ZM${f1(252)} ${f1(hy + 6)}q12 12 4 27q3 -15 -4 -27Z" fill="${GP.wrinkle}"/>`;
    s += `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f2(bow * 18 + (o.headRot || 0))}) scale(1.28)">`;
    s += `<circle data-head="1" cx="10" cy="-6" r="1" fill="none"/>`;  // invisible marker: lets the Shorts reframer find his head
    const HEAD = 'M-50 -10C-50 -44 -14 -56 16 -52C50 -48 70 -24 66 4C62 30 34 42 0 40C-34 38 -52 22 -50 -10Z';
    s += `<path d="${HEAD}" fill="${GP.skin}"/>`;
    s += split(HEAD, 'M-60 -60H30Q-20 -46 -40 -20Q-50 0 -60 10Z', GP.skinLit);
    s += split(HEAD, 'M80 -40Q60 26 0 44L80 60Z', GP.skinDk);
    // pale lower jaw: the mouth is the edge between the face and this plane
    const sm = o.smile === false ? 0 : (typeof o.smile === 'number' ? clamp(o.smile) : 1);
    const cy = lerp(15, 23, sm);
    s += split(HEAD, `M8 18Q36 ${f1(cy)} 64 7L70 50L-10 50Z`, GP.jaw);
    s += `<path d="M-32 21q9 6 17 3q-8 0 -17 -3ZM-38 7q11 6 21 1q-10 2 -21 -1Z" fill="${GP.wrinkle}"/>`;
    s += `<ellipse cx="60" cy="-5" rx="2.6" ry="1.7" fill="${dk(GP.skin, .5)}"/>`;
    // mouth: open (talk) = a dark mouth with a tongue; the lip line is a tapered wedge (thick in the middle)
    const mo = clamp(talk);
    if (mo > .08) {
      const MO = `M12 18Q38 ${f1(cy - 3)} 61 8Q53 ${f1(22 + mo * 16)} 34 ${f1(26 + mo * 14)}Q19 ${f1(26 + mo * 10)} 12 18Z`;
      s += `<path d="${MO}" fill="${GP.mouth}"/>` + clipG(MO, `<ellipse cx="36" cy="${f1(27 + mo * 13)}" rx="15" ry="${f1(4 + mo * 4)}" fill="${GP.tongue}"/>`);
    }
    s += `<path d="M9 18Q36 ${f1(cy + 1.6)} 63 7.4Q36 ${f1(cy - 2.2)} 9 18Z" fill="${PAL.inkSoft}"/>`;
    if (sm > .4) s += `<path d="M9.5 18.4q-4.4 -1.6 -6 -6.2q2.8 3.6 7 4.2Z" fill="${PAL.inkSoft}" opacity="${f2(sm)}"/>`;
    // eyes (heavy, kind lids by default) + tear
    const lid = o.lid !== undefined ? o.lid : .22;
    const eo = { look: o.look || [0, 0], blink: o.blink || 0, lid, skin: GP.skinLit, lash: dk(GP.skin, .34), iris: GP.iris, ink: PAL.ink };
    if (o.closed) eo.closed = true;
    if (o.happy) eo.closed = 'happy';
    s += eyeV(-2, -14, 11, 12, { ...eo, pr: 7 }) + eyeV(34, -12, 13, 14, { ...eo, pr: 8 });
    if (o.tear) s += `<g opacity="${f2(o.tear)}"><path d="M44 2q5 8 0 13q-5 -5 0 -13z" fill="${PAL.skyTop}"/><path d="M44 2q-4 7 -1.6 11.4q-1 -6 1.6 -11.4z" fill="${PAL.milk}"/></g>`;
    // spectacles: two-tone gold rims, a faint glass tint, glints
    s += `<circle cx="-2" cy="-14" r="17" fill="${PAL.milk}" opacity=".1"/><circle cx="34" cy="-12" r="19" fill="${PAL.milk}" opacity=".1"/>`;
    s += `<path d="${ringD(-2, -14, 19, 4) + ringD(34, -12, 21, 4)}" fill="${GP.gold}" fill-rule="evenodd"/>`;
    s += `<path d="${ringArcD(-2, -14, 19, 4, 150, 290) + ringArcD(34, -12, 21, 4, 150, 290)}" fill="${GP.goldLit}"/>`;
    s += `<path d="${ringArcD(-2, -14, 19, 4, 330, 80) + ringArcD(34, -12, 21, 4, 330, 80)}" fill="${GP.goldDk}"/>`;
    s += `<path d="M17.8 -14.6Q16 -21.5 12.2 -14.6L14 -14Q16 -18 16 -13.4Z" fill="${GP.gold}"/><path d="M-20.6 -17.6L-46 -21.4L-46.4 -18.6L-21 -14.6Z" fill="${GP.goldDk}"/>`;
    s += `<path d="M24 -26l9 -4.4l1 2l-9 4.4ZM-12 -28l7 -3.2l.9 1.8l-7 3.2Z" fill="${PAL.milk}" opacity=".75"/>`;
    // leaf-green eyeshade: band across the brow, the shade itself split lit (top) / base, a dark rim and its cast shadow
    s += `<path d="M-47.5 -26C-31 -51.5 31 -55.5 63.5 -32.5L60.5 -27.5C30 -48.5 -29 -44.5 -44.5 -22Z" fill="${GP.band}"/>`;
    const VIS = 'M-8 -44C20 -74 66 -66 84 -36C64 -44 40 -46 -4 -40Z';
    s += `<path d="M-2 -40C40 -45 64 -43 82 -34C64 -38 40 -38 -2 -36Z" fill="${dk(GP.skin, .3)}" opacity=".5"/>`;
    s += `<path d="${VIS}" fill="${GP.visor}"/>`;
    s += split(VIS, 'M-12 -80H90V-52Q50 -60 -12 -42Z', GP.visorLit);
    s += `<path d="M-4 -40C40 -46 64 -44 84 -36C62 -41 40 -42 -3.4 -37.6Z" fill="${GP.visorDk}"/>`;
    s += `<path d="M6 -47C30 -60 54 -58 72 -44C54 -54 30 -55 6 -47Z" fill="${lit(GP.visorLit, .3)}" opacity=".8"/>`;
    // bushy white brows tufting out under the shade (browLift raises them)
    const bl = o.browLift || 0;
    s += bushBrow(-4, -36 - bl, 22, -1) + bushBrow(35, -36.5 - bl, 25, 1);
    s += `</g>`;
    if (o.pant) s += `<path d="M${f1(hx + 74)} ${f1(hy - 4)}q10 -5 18 2q-9 -2 -18 -2ZM${f1(hx + 76)} ${f1(hy + 8)}q10 -1 16 6q-8 -4 -16 -6Z" fill="${PAL.milk}" opacity="${f2(o.pant)}"/>`;
    return place(o, s);
  };

  // ═════════════ HAZEL NUTLEY (red squirrel) ═════════════
  // A russet squirrel of flat planes: a spiral-curl tail split lengthwise (lit outer, shaded inner) with cream fur
  // quills, a pear body with a lit and a shade plane, cream belly and muzzle, two-tone ears with tufted tips, a teal
  // bow (the cool partner of the russet), a buck tooth. Props are planar too: wooden clipboard with a checklist,
  // a pencil, a slate journal with an acorn stamp, a sticker sheet, a stopwatch, coins.
  // Same rig as style 1: feet origin; head centre (8,-160); shoulders (-22,-104) and (30,-104); every hand and prop
  // position as in chars.js (clipboard (26,-82), pencil hand (48,-96), stopwatch (60,-128) etc.).
  const HZ = {
    fur: '#c96c3f', furLit: '#db8857', furDk: '#a65534', furDeep: '#8a442a', arm: '#b95f37', armDk: '#94472b',
    tail: '#cf7746', tailLit: '#e09461', tailDk: '#a95934', quill: '#f0c599',
    cream: '#f5e3c4', creamDk: '#e4c9a0', ear: PAL.roseLit, nose: '#5b3223', brow: '#5a2f1d',
    mouth: '#6b2a2f', tongue: '#e07a6a', tooth: PAL.milk, toothDk: '#dccbb0',
    bow: PAL.teal, bowLit: PAL.tealLit, bowDk: PAL.tealDk,
  };
  const TAIL = 'M6 6C-58 10 -96 -74 -70 -140C-54 -182 -10 -196 10 -172C24 -156 14 -136 -4 -140C-26 -146 -40 -120 -34 -92C-26 -56 -2 -30 6 6Z';
  // tail centreline (two cubic segments, base to curl tip): the lengthwise lit/shade split
  const TAIL_MID = [[[4, 4], [-30, -10], [-62, -60], [-56, -112]], [[-56, -112], [-52, -150], [-26, -172], [-2, -160]]];
  function tailV() {
    let s = `<path d="${TAIL}" fill="${HZ.tail}"/>`;
    const [m0, m1] = TAIL_MID, Q = a => a.map(p => p[0] + ' ' + p[1]).join(' ');
    // the inner half (toward the body) is in shade; a lit edge on the outside of the curl's crown
    s += clipG(TAIL, `<path d="M${Q(m0.slice(0, 1))}C${Q(m0.slice(1))}C${Q(m1.slice(1))}L40 -130L40 30Z" fill="${HZ.tailDk}"/>` +
      `<path d="M-74 -128C-66 -170 -30 -190 0 -178L-4 -170C-28 -178 -56 -164 -64 -128Z" fill="${HZ.tailLit}"/>`);
    // a cream fur crest sweeping up the outer half of the curl, and three fur ticks
    s += `<path d="M-6 -4C-46 -18 -68 -74 -58 -122C-54 -142 -40 -160 -22 -166C-46 -150 -56 -128 -54 -104C-52 -64 -32 -28 -6 -4Z" fill="${HZ.quill}" opacity=".8"/>`;
    s += `<path d="M-20 -40Q-32 -44 -38 -58Q-28 -50 -18 -46ZM-46 -90Q-58 -94 -60 -106Q-52 -98 -44 -95ZM-30 -150Q-26 -164 -14 -170Q-22 -162 -26 -150Z" fill="${HZ.quill}" opacity=".9"/>`;
    // the curl's cream tip
    s += `<path d="M-2 -160C8 -164 14 -152 6 -144C10 -152 4 -158 -2 -160Z" fill="${HZ.quill}" opacity=".8"/>`;
    return s;
  }
  const HZBODY = 'M-38 -38C-46 -98 -22 -128 4 -128C30 -128 46 -98 38 -38C32 -10 -32 -10 -38 -38Z';
  // paws: a disc with a shade lune and two finger notches
  function pawV(x, y, r = 7.4) {
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${HZ.fur}"/>` + lune(x, y, r, r, 330, 140, HZ.furDk) + lune(x, y, r * .9, r * .9, 170, 260, HZ.furLit) +
      `<path d="M${f1(x + 1)} ${f1(y + r - 1)}l1 -4M${f1(x + r - 1.5)} ${f1(y + 2)}l-3.6 -.6" stroke="${HZ.furDeep}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  const armV = (x1, y1, x2, y2) => limb(x1, y1, (x1 + x2) / 2 - 6, (y1 + y2) / 2 + 10, x2, y2, 11.5, 9, HZ.arm, HZ.armDk) + pawV(x2, y2);
  // pointing paw: a short finger along the arm's direction
  function pointPawV(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), sn = Math.sin(a);
    return `<path d="M${f1(x2 - sn * 3)} ${f1(y2 + c * 3)}L${f1(x2 + c * 11 - sn * 2)} ${f1(y2 + sn * 11 + c * 2)}A2.4 2.4 0 0 0 ${f1(x2 + c * 11 + sn * 2.4)} ${f1(y2 + sn * 11 - c * 2.4)}L${f1(x2 + sn * 3)} ${f1(y2 - c * 3)}Z" fill="${HZ.fur}"/>`;
  }
  // clipboard with a checklist (rig-local; the group is placed by the caller)
  function clipboardV() {
    let s = `<path d="M-22 -34H22Q26 -34 26 -30V28Q26 32 22 32H-22Q-26 32 -26 28V-30Q-26 -34 -22 -34Z" fill="${PAL.wood}"/>`;
    s += `<path d="M26 -30V28Q26 32 22 32H-22Q-26 32 -26 28V27H21V-30Z" fill="${PAL.woodDk}"/><path d="M-22 -34H22Q26 -34 26 -30H-23V28H-26V-30Q-26 -34 -22 -34Z" fill="${PAL.woodLit}"/>`;
    s += `<path d="M-21 -24H21V28H-21Z" fill="${PAL.milk}"/><path d="M21 16V28H9Z" fill="${PAL.paper2}"/>`;
    [-12, -4, 4, 12, 20].forEach((y, i) => {
      s += `<path d="M-17 ${y - 2.4}h4.4v4.4h-4.4Z" fill="${i < 2 ? PAL.tealLit : PAL.paper3}"/>`;
      s += `<path d="M-10 ${y - 1}h${i === 2 ? 18 : 26}v2.2h-${i === 2 ? 18 : 26}Z" fill="${i === 0 ? PAL.teal : PAL.greyL}"/>`;
    });
    s += `<path d="M-16.4 -12.4l1.6 1.6l3 -3.6M-16.4 -4.4l1.6 1.6l3 -3.6" stroke="${PAL.tealDk}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-7 -38H7Q10 -38 10 -35V-31Q10 -28 7 -28H-7Q-10 -28 -10 -31V-35Q-10 -38 -7 -38Z" fill="${PAL.greyL}"/><path d="M-10 -32H10V-31Q10 -28 7 -28H-7Q-10 -28 -10 -31Z" fill="${PAL.grey}"/><circle cy="-34.6" r="1.6" fill="${PAL.greyD}"/>`;
    return s;
  }
  // pencil from the grip (x,y) toward the eraser end (dx,dy)
  function pencilV(x, y, dx, dy) {
    const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * 3, ny = ux * 3;
    const at = k => [x + ux * k, y + uy * k];
    const q = (k1, k2, a = 1, b = 1) => { const p1 = at(k1), p2 = at(k2); return `M${f1(p1[0] + nx * a)} ${f1(p1[1] + ny * a)}L${f1(p2[0] + nx * b)} ${f1(p2[1] + ny * b)}L${f1(p2[0] - nx * b)} ${f1(p2[1] - ny * b)}L${f1(p1[0] - nx * a)} ${f1(p1[1] - ny * a)}Z`; };
    const half = (k1, k2) => { const p1 = at(k1), p2 = at(k2); return `M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}L${f1(p2[0] - nx)} ${f1(p2[1] - ny)}L${f1(p1[0] - nx)} ${f1(p1[1] - ny)}Z`; };
    const tip = at(-12);
    let s = `<path d="M${f1(tip[0])} ${f1(tip[1])}L${f1(at(0)[0] + nx)} ${f1(at(0)[1] + ny)}L${f1(at(0)[0] - nx)} ${f1(at(0)[1] - ny)}Z" fill="${PAL.woodLit}"/>` +
      `<path d="M${f1(tip[0])} ${f1(tip[1])}L${f1(at(-8)[0] + nx * .34)} ${f1(at(-8)[1] + ny * .34)}L${f1(at(-8)[0] - nx * .34)} ${f1(at(-8)[1] - ny * .34)}Z" fill="${PAL.inkSoft}"/>`;
    s += `<path d="${q(0, L)}" fill="${PAL.ochre}"/><path d="${half(0, L)}" fill="${PAL.ochreDk}"/>`;
    s += `<path d="${q(L, L + 3.4)}" fill="${PAL.greyL}"/><path d="${q(L + 3.4, L + 8)}" fill="${PAL.rose}"/>`;
    return s;
  }
  // stopwatch centred at (x,y); the sweep hand runs with t unless a (degrees) is given
  function stopwatchV(x, y, t, a) {
    const ang = a ?? (t * 360) % 360, r = ang * Math.PI / 180;
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    s += `<path d="M-3 -17h6v-5h-6Z" fill="${PAL.grey}"/><path d="M-4 -27H4Q6 -27 6 -25V-23Q6 -21 4 -21H-4Q-6 -21 -6 -23V-25Q-6 -27 -4 -27Z" fill="${PAL.verm}"/><path d="M-6 -24.4H6V-23Q6 -21 4 -21H-4Q-6 -21 -6 -23Z" fill="${PAL.vermDk}"/>`;
    s += `<path d="M9 -14L13.6 -18.6L16.6 -15.6L12 -11Z" fill="${PAL.grey}"/>`;
    s += `<circle r="15" fill="${PAL.greyL}"/>` + lune(0, 0, 15, 15, 320, 140, PAL.grey) + lune(0, 0, 14, 14, 165, 265, lit(PAL.greyL, .3));
    s += `<circle r="11" fill="${PAL.milk}"/>` + lune(0, 0, 11, 11, 320, 140, PAL.paper2);
    let tk = '';
    for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2, r1 = i % 3 ? 9 : 8; tk += `M${f1(Math.sin(q) * r1)} ${f1(-Math.cos(q) * r1)}L${f1(Math.sin(q) * 10.4)} ${f1(-Math.cos(q) * 10.4)}`; }
    s += `<path d="${tk}" stroke="${PAL.inkSoft}" stroke-width="1.3"/>`;
    s += `<path d="M${f1(-Math.cos(r) * 1.4)} ${f1(-Math.sin(r) * 1.4)}L${f1(Math.sin(r) * 9)} ${f1(-Math.cos(r) * 9)}L${f1(Math.cos(r) * 1.4)} ${f1(Math.sin(r) * 1.4)}Z" fill="${PAL.vermDk}"/><circle r="2" fill="${PAL.vermDk}"/>`;
    s += `<path d="M-10.4 -6.4Q-7.4 -11.4 -1.6 -12.6L-1.2 -11Q-6.4 -9.8 -9 -5.6Z" fill="${PAL.milk}" opacity=".9"/>`;
    return s + `</g>`;
  }
  // journal (book / hug): slate cover, spine, gold frame, page edges; the acorn stamp when open-faced
  function journalV(stamp) {
    let s = `<path d="M30 -32V30Q30 34 26 34H-26V30H26V-32Z" fill="${PAL.paper2}"/>`;
    s += `<path d="M-25 -36H25Q30 -36 30 -31V29Q30 34 25 34H-25Q-30 34 -30 29V-31Q-30 -36 -25 -36Z" fill="${PAL.slate}"/>`;
    s += `<path d="M-25 -36H-20V34H-25Q-30 34 -30 29V-31Q-30 -36 -25 -36Z" fill="${PAL.slateDk}"/><path d="M19 -36H25Q30 -36 30 -31V29Q30 34 25 34H19Z" fill="${dk(PAL.slate, .12)}"/>`;
    s += `<path d="M-15 -30H24V28H-15ZM-13 -28V26H22V-28Z" fill="${PAL.ochre}" fill-rule="evenodd"/>`;
    if (stamp) {
      s += `<circle cx="4" cy="-4" r="13" fill="${dk(PAL.slate, .14)}"/>` + GEO.acorn(4, -3, .2, { col: PAL.ochre, cap: PAL.woodDk });
      s += `<path d="M-8 15h24v2.6h-24ZM-4 21h16v2.6h-16Z" fill="${PAL.ochre}"/>`;
    }
    return s;
  }
  function stickersV() {
    let s = `<path d="M-38 -50H38Q44 -50 44 -44V44Q44 50 38 50H-38Q-44 50 -44 44V-44Q-44 -50 -38 -50Z" fill="${PAL.milk}"/>`;
    s += `<path d="M44 -44V44Q44 50 38 50H-38Q-44 50 -44 44V45H39V-44Z" fill="${PAL.paper2}"/><path d="M44 30V44Q44 50 38 50H26Z" fill="${PAL.paper3}"/>`;
    const cols = [PAL.honeyLit, PAL.roseLit, PAL.tealLit];
    [[-20, -26], [20, -26], [-20, 4], [20, 4], [-20, 34], [20, 34]].forEach(([x, y], i) => {
      const c = cols[i % 3];
      s += `<path d="M${x - 13} ${y - 11}H${x + 13}Q${x + 17} ${y - 11} ${x + 17} ${y - 7}V${y + 7}Q${x + 17} ${y + 11} ${x + 13} ${y + 11}H${x - 13}Q${x - 17} ${y + 11} ${x - 17} ${y + 7}V${y - 7}Q${x - 17} ${y - 11} ${x - 13} ${y - 11}Z" fill="${c}"/>`;
      s += `<path d="M${x + 17} ${y + 4}V${y + 7}Q${x + 17} ${y + 11} ${x + 13} ${y + 11}H${x - 13}Q${x - 17} ${y + 11} ${x - 17} ${y + 7}V${y + 4}Z" fill="${dk(c, .12)}"/>`;
      s += `<path d="M${x - 10} ${y - 4.2}h20v2.4h-20ZM${x - 8} ${y + 2.4}h16v2.2h-16Z" fill="${PAL.inkSoft}" opacity=".7"/>`;
    });
    return s;
  }

  CH.hazel = function (o) {
    const t = o.t || 0, pose = o.pose || 'clip', mood = o.mood || 'happy', talk = o.talk || 0;
    const breathe = Math.sin(t * 2.4) * 1.5;
    const tailW = Math.sin(t * 1.6) * 4 + (o.tailFlick || 0);
    let s = shadowV(0, 2, 60, 9, .6);
    // tail
    s += `<g transform="translate(-26 -36) rotate(${f2(tailW)})">${tailV()}</g>`;
    // feet: far one darker, toe ovals at the front
    s += `<ellipse cx="-16" cy="-5" rx="17" ry="7" fill="${HZ.furDeep}"/><ellipse cx="20" cy="-5" rx="17" ry="7" fill="${HZ.furDk}"/>` + lune(20, -5, 17, 7, 10, 170, HZ.furDeep);
    s += `<path d="${circD(-9, -6.4, 2.3) + circD(-4.4, -4.8, 2.2)}" fill="${HZ.furDk}"/><path d="${circD(26.6, -6.6, 2.5) + circD(31.6, -4.9, 2.4)}" fill="${HZ.fur}"/>`;
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    // body: lit plane upper left, shade plane on the right; cream belly with its own shade lune and fur ticks
    s += `<path d="${HZBODY}" fill="${HZ.fur}"/>`;
    s += split(HZBODY, 'M14 -140Q46 -96 30 -10H60V-140Z', HZ.furDk);
    s += split(HZBODY, 'M-50 -140H-4Q-28 -116 -34 -56L-50 -40Z', HZ.furLit);
    s += `<ellipse cx="6" cy="-60" rx="23" ry="36" fill="${HZ.cream}"/>` + lune(6, -60, 23, 36, 330, 140, HZ.creamDk);
    s += `<path d="M-2 -76q2 4 0 7q-2 -3 0 -7ZM12 -64q2 4 0 7q-2 -3 0 -7ZM-4 -50q2 4 0 7q-2 -3 0 -7Z" fill="${HZ.creamDk}" opacity=".9"/>`;
    // head
    const hy = -160 + (o.headDy || 0);
    s += `<g transform="rotate(${f2(o.tilt || 0)} 4 -124)">`;
    // ears: two-tone triangles with tufted tips (far ear darker), pink inner ear
    const tuft = (x, y, tips, c) => `<path d="${tips.map(([dx, dy]) => { const L = Math.hypot(dx, dy), nx = -dy / L * 2.2, ny = dx / L * 2.2; return `M${f1(x + nx)} ${f1(y + ny)}L${f1(x + dx)} ${f1(y + dy)}L${f1(x - nx)} ${f1(y - ny)}Z`; }).join('')}" fill="${c}"/>`;
    s += `<path d="M-30 ${hy - 22}L-24 ${hy - 66}L-4 ${hy - 34}Z" fill="${dk(HZ.fur, .12)}"/><path d="M-30 ${hy - 22}L-24 ${hy - 66}L-19 ${hy - 30}Z" fill="${HZ.fur}"/>`;
    s += tuft(-24, hy - 64, [[-6, -14], [2, -16], [8, -12]], HZ.furDeep);
    s += `<path d="M14 ${hy - 36}L34 ${hy - 70}L44 ${hy - 26}Z" fill="${HZ.furDk}"/><path d="M14 ${hy - 36}L34 ${hy - 70}L30 ${hy - 33}Z" fill="${HZ.furLit}"/>`;
    s += `<path d="M22 ${hy - 38}L32 ${hy - 58}L38 ${hy - 32}Z" fill="${HZ.ear}"/><path d="M32 ${hy - 58}L38 ${hy - 32}L33 ${hy - 35}Z" fill="${dk(HZ.ear, .12)}"/>`;
    s += tuft(34, hy - 68, [[-4, -16], [6, -14], [12, -8]], HZ.furDeep);
    // head disc: shade lune lower right, lit lune upper left, cheek fluff, cream muzzle
    s += `<ellipse cx="8" cy="${hy}" rx="44" ry="40" fill="${HZ.fur}"/>`;
    s += lune(8, hy, 44, 40, 330, 125, HZ.furDk) + lune(8, hy, 42, 38, 172, 262, HZ.furLit);
    s += `<path d="M-30 ${hy + 16}L-40 ${hy + 24}L-29 ${hy + 24}L-34 ${hy + 31}L-20 ${hy + 27}Z" fill="${HZ.furDk}"/>`;
    s += `<ellipse cx="28" cy="${hy + 14}" rx="22" ry="16" fill="${HZ.cream}"/>` + lune(28, hy + 14, 22, 16, 345, 130, HZ.creamDk);
    // teal bow: two loops split lit/shade, a knot, two cream dots
    s += `<g transform="translate(30 ${hy - 34}) rotate(14)"><path d="M0 0C-18 -14 -24 6 -6 6ZM0 0C18 -14 24 6 6 6Z" fill="${HZ.bow}"/><path d="M0 0C-18 -14 -24 6 -20 1Q-12 -6 0 0ZM0 0C18 -14 24 6 20 1Q12 -6 0 0Z" fill="${HZ.bowLit}"/>`;
    s += `<circle cx="-12" cy="0" r="1.5" fill="${PAL.milk}"/><circle cx="13" cy="0" r="1.5" fill="${PAL.milk}"/><circle r="5" fill="${HZ.bowDk}"/><circle cx="-1.4" cy="-1.4" r="2" fill="${HZ.bow}"/></g>`;
    // eyes
    const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: HZ.fur, lash: HZ.furDeep, ink: PAL.ink };
    if (mood === 'pray') eo.closed = true;
    if (mood === 'joy') eo.closed = 'happy';
    if (mood === 'smug') eo.lid = .3;
    const wide = (mood === 'gasp' || mood === 'wonder') ? 1.15 : 1;
    s += eyeV(2, hy - 6, 9.5 * wide, 12 * wide, { ...eo, pr: 6 * wide, skin: HZ.furDk, sparkle: mood === 'wonder' }) + eyeV(28, hy - 6, 11 * wide, 13 * wide, { ...eo, pr: 7 * wide, sparkle: mood === 'wonder' });
    s += `<path d="M35 ${hy - 19}L41.5 ${hy - 26}L37.4 ${hy - 18}ZM38.5 ${hy - 14.6}L46 ${hy - 18.6}L39.4 ${hy - 13}Z" fill="${PAL.ink}"/>`;
    // brows: tapered wedges. Actual angles (style 1's worried/determined read swapped on screen; here worried lifts
    // the inner ends and determined lowers them, so the faces read as named)
    const bA = { happy: [0, 0], worried: [-18, 18], gasp: [-10, 10], wonder: [-6, 6], determined: [17, -17], pray: [6, -6], joy: [0, 0], smug: [6, 8] }[mood] || [0, 0];
    const bl = mood === 'gasp' || mood === 'wonder' ? -3 : 0;
    s += browV(2, hy - 24 + bl, 14, bA[0], 4.4, HZ.brow) + browV(29, hy - 25 + bl, 16, bA[1], 4.8, HZ.brow);
    s += STYLE.blush(40, hy + 7, 1.7, { op: .6 });
    // nose
    s += `<path d="M44 ${hy + 4}q6 -3 8 2q-4 5 -8 -2z" fill="${HZ.nose}"/><ellipse cx="47.4" cy="${hy + 3.6}" rx="1.6" ry="1" fill="${PAL.milk}" opacity=".55"/>`;
    // mouth: open with talk (dark mouth, tongue, buck tooth), closed shapes per mood
    const mo = clamp(talk) + (mood === 'gasp' ? .8 : 0);
    const tooth = (x, y, h) => `<path d="M${x} ${y}h8v${f1(h - 1.4)}q0 1.4 -1.4 1.4h-5.2q-1.4 0 -1.4 -1.4Z" fill="${HZ.tooth}"/><path d="M${x + 3.7} ${y}h.7v${f1(h)}h-.7ZM${x} ${f1(y + h - 1.6)}h8v.2q0 1.4 -1.4 1.4h-5.2q-1.4 0 -1.4 -1.4Z" fill="${HZ.toothDk}"/>`;
    if (mo > .08) {
      const MO = `M30 ${hy + 20}Q40 ${hy + 18} 48 ${hy + 16}Q46 ${f1(hy + 22 + mo * 12)} 38 ${f1(hy + 24 + mo * 12)}Q30 ${f1(hy + 24 + mo * 8)} 30 ${hy + 20}Z`;
      s += `<path d="${MO}" fill="${HZ.mouth}"/>` + clipG(MO, `<ellipse cx="38" cy="${f1(hy + 24 + mo * 11)}" rx="9" ry="${f1(3 + mo * 3)}" fill="${HZ.tongue}"/>`);
      s += tooth(36, hy + 18, 5 + mo * 2);
    } else {
      const ML = { worried: `M31 ${hy + 21}Q35 ${hy + 18.4} 39 ${hy + 20.4}Q43 ${hy + 22.2} 47.4 ${hy + 18}`, determined: `M31 ${hy + 20.4}Q39 ${hy + 20.2} 48 ${hy + 16.6}`, smug: `M31 ${hy + 21}Q40 ${hy + 22.6} 48.6 ${hy + 12.6}`, joy: `M29 ${hy + 18}Q39 ${hy + 26} 49 ${hy + 13}` }[mood] || `M30 ${hy + 19}Q39 ${hy + 24} 48 ${hy + 15}`;
      s += tooth(37, hy + (mood === 'joy' ? 20.6 : 19.4), 5);
      s += `<path d="${ML}" stroke="${PAL.inkSoft}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    }
    if (o.goggles) {
      s += `<path d="M-35 ${hy - 7}Q14 ${hy - 23} 53 ${hy - 7}L51 ${hy - 13}Q14 ${hy - 29} -33 ${hy - 13}Z" fill="${PAL.slateDk}"/>`;
      const GO = `M4 ${hy - 24}H32Q46 ${hy - 24} 46 ${hy - 9}Q46 ${hy + 6} 32 ${hy + 6}H4Q-10 ${hy + 6} -10 ${hy - 9}Q-10 ${hy - 24} 4 ${hy - 24}Z`;
      const GI = `M5 ${hy - 20}H31Q42 ${hy - 20} 42 ${hy - 9}Q42 ${hy + 2} 31 ${hy + 2}H5Q-6 ${hy + 2} -6 ${hy - 9}Q-6 ${hy - 20} 5 ${hy - 20}Z`;
      s += `<path d="${GI}" fill="${PAL.skyTop}" opacity=".42"/>`;
      s += `<path d="${GO + GI}" fill="${PAL.slate}" fill-rule="evenodd"/>` + clipG(`M-14 ${hy - 30}H50V${hy - 14}H-14Z`, `<path d="${GO + GI}" fill="${PAL.slateLit}" fill-rule="evenodd"/>`);
      s += `<path d="M15 ${hy - 20}h3v22h-3Z" fill="${PAL.slate}"/><path d="M-1 ${hy - 15}l9 -2.4l.8 2.4l-9 2.4ZM22 ${hy - 15}l9 -2.4l.8 2.4l-9 2.4Z" fill="${PAL.milk}" opacity=".8"/>`;
    }
    s += `</g>`;
    // arms + props
    if (pose === 'clip' || pose === 'tap') {
      const tap = pose === 'tap' ? Math.abs(Math.sin(t * 9)) * 6 : 0;
      s += `<g transform="translate(26 -82) rotate(-12)">${clipboardV()}</g>`;
      if (o.stopwatch) s += armV(-22, -104, 2, -64) + limb(30, -104, 38, -98, 58, -112, 11.5, 9, HZ.arm, HZ.armDk) + stopwatchV(60, -128 - tap, t, o.watchA) + pawV(58, -112);
      else s += armV(-22, -104, 2, -64) + limb(30, -104, 33, -90, 48, -96 - tap, 11.5, 9, HZ.arm, HZ.armDk) + pencilV(48, -96 - tap, 18, -30) + pawV(48, -96 - tap);
    } else if (pose === 'book') {
      s += `<g transform="translate(22 -78) rotate(-6)">${journalV(true)}</g>`;
      s += armV(-22, -104, -6, -76) + armV(30, -104, 46, -76);
    } else if (pose === 'hug') {
      s += `<g transform="translate(12 -84) rotate(-24)">${journalV(false)}</g>`;
      s += armV(-22, -104, 30, -70) + armV(30, -104, 4, -100);
    } else if (pose === 'coins') {
      s += STYLE.coin(4, -92, 12) + STYLE.coin(20, -86, 12);
      s += armV(-22, -104, 2, -88) + armV(30, -104, 22, -94);
    } else if (pose === 'stickers') {
      s += `<g transform="translate(40 -120) rotate(6)">${stickersV()}</g>`;
      s += armV(-22, -104, -2, -110) + armV(30, -104, 82, -128);
    } else if (pose === 'gasp') {
      s += armV(-22, -104, -20, -140) + armV(30, -104, 44, -146);
    } else if (pose === 'pray') {
      s += armV(-22, -104, 18, -96) + armV(30, -104, 22, -98);
    } else if (pose === 'point') {
      s += armV(-22, -104, -10, -70);
      if (!o.stopwatch) s += pointPawV(30, -104, 76, -126);
      s += armV(30, -104, 76, -126);
    } else {
      s += armV(-22, -104, -24, -64) + armV(30, -104, 40, -64);
    }
    if (o.stopwatch && pose !== 'clip' && pose !== 'tap') {
      const nh = { book: [46, -76], hug: [4, -100], coins: [22, -94], stickers: [82, -128], gasp: [44, -146], pray: [22, -98], point: [76, -126] }[pose] || [40, -64];
      s += stopwatchV(nh[0] + 2, nh[1] - 16, t, o.watchA) + pawV(nh[0], nh[1]);
    }
    s += `</g>`;
    return place(o, s);
  };
}
