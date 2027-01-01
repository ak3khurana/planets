// s1/ep003.js: all the NEW art for Episode 3 ("Benny and the Very Shiny Coins"), art style 2 ONLY.
// Wrapped in `if (STYLE_V2)`: with style 1 nothing here is defined (Episode 3 must be rendered with STYLE=2 / ?style=2).
// Only definitions run at load. Every drawing is a pure function of its options (and t). Recurring cast, sets, props,
// FX and the Ring Window frame come from engine/v2/; this file adds to the shared CH, SETS, PROP, ICON and RW objects.
// Cast rule: only animals, birds, fruits and vegetables. The Ring Window tells its story in symbols only (a road,
// footprints, a warm golden light, a money bag, open doors, shared bread): no figures, no faces.
//
// ── CHARACTERS (feet / water line at the origin, facing right; f -1 mirrors; t drives idle motion; talk 0..1 opens the
//    mouth; blink 0..1; look [x,y] -1..1). Shots normally reach them through A(name, t, o) and KEY in ep003/shots_a.js.
//   CH.coinCrow(o)  the three COIN CROWS of Benny's dream: glossy blue-black crows wearing giant gold coins on ribbons
//     like mayors' medallions; ~300 tall at s 1 (the head crow's hat adds 60).
//     o.variant 'head' (CROW: biggest, plum bowler hat, deep boom) | 'fussy' (CROW2: thin, monocle on a chain) |
//       'deep' (CROW3: heavy-set, bushy brows; sings only in unison). CH.coinCrow.VARIANTS = the size/colour table.
//     o.mood stern|pompous|smug|laugh|surprised|glance|worried; o.pose perch (wings folded) | loom (leans in, wings
//       half out) | point (wing points along o.pointA degrees, default 14 = down-left at Benny when f -1) |
//       wag (wing wags like a scolding finger with t) | laugh (rocks back, eyes shut) | fold (wings folded tight) |
//       glance (side-eye); o.lean 0..1, o.turn 0..1 (head looks back over the shoulder), o.tilt (degrees),
//       o.swing (medallion sway, degrees; default a slow swing), o.glint 0..1 (a "ting" star on the coin),
//       o.puff 0..1 (chest puffs on a boast), o.hat (head crow only, default true), o.shadow, o.glow.
//   CH.oakKid(o)  Little Oak's background kids: o.kind 'bunny' (196 tall, teal neckerchief) | 'chipmunk' (150, ochre
//     cap) | 'radish' (166, leaf crown); o.pose stand|run|kick|cheer|jump|catch|wave|sit; o.mood happy|excited|laugh|
//     surprised|determined|worried; o.tint (a fur colour for crowd variety).
//   CH.seaOtter(o)  the Owl's Deep Dive otter, floating on its back, head right; origin = the water line under its
//     middle, ~260 long. o.pose float|tap (taps the shell with the stone; o.tap phase 0..1, default from t)|crack|
//     tuck (stone tucked under its arm, at (70,-36))|pat; o.shell 'whole'|'open'|'none'; o.mood happy|focus|joy;
//     o.water (default true: water band + ripples over the lower body).
//   CH.beetle(o)  the moat intruder: slate-teal beetle with ochre spots on a leaf boat with a twig paddle; ~70 long.
//     o.boat (default true; false = walks on six legs), o.mood calm|startled|happy, o.paddle phase.
//   The sleeping mouse under the gold blanket is part of PROP.goldCloth({ blanket, mouse }).
//
// ── SETS (SETS.e3 = E3; plates are drawn once by definePlate at the scale given in shots_a.js; every set has a
//    ...Live(t, o) layer that goes in the same world() layer as its plate; E3.BOX = plate boxes, E3.at = landmarks)
//   Benny's dream: E3.dreamBack() + E3.dreamFront() (front: post, dangling tools, coin heap; draw over the cast),
//     E3.dreamLive(t, { rattle 0..1 (the room shakes, jars jump), screw 0..1 (a screw drops from (1150,436) to the
//     floor), lamp (default true: the swinging lamp + its pool), shimmer 0..1 (dream edge shimmer) }).
//     BOX BOX_IN3 (-140,-80, 2200x1240). LANDMARKS E3.at.dream: floor 900; crow perches L (430,604), C (960,444),
//     R (1490,604) (feet on the shelf tops: place crows at s E3.at.dream.crowScale 1.3); Benny (960,900) at
//     bennyScale .42 (he is tiny here); moon window centre (1500,236) rx 120 ry 160; lamp (700,300); caption (960,140).
//   Benny's stump fort: E3.stump({ evening }) plate drawn OVER oak_back/oak_tree (BOX {900,690,760,340}, a stump with
//     roots, dug earth and a dew-water moat ring), E3.stumpLive(t) (moat glints, a drifting ripple, sparkles).
//     LANDMARKS E3.at.stump: Benny's seat (1270,806) (count pose sits here), stump top 800, moat ellipse cx 1270
//     cy 944 rx 300 ry 54 (inner rx 196 ry 30), beetle lane y 966 x 1040..1500, coin stack (1200..1340, 804).
//   Sammy's frosty nest: E3.nestBack({ frost 0..1 }) + E3.nestFront({ frost }) (the bowl's front rim, drawn over
//     Sammy), E3.nestLive(t, { frost, gust 0..1 (leaves blow past) }). BOX_FULL. LANDMARKS E3.at.nest: nest (960,720),
//     rim y 698 (x 790..1130), Sammy sits at (960,770) (his lower body hides behind nestFront), caption (960,190),
//     the low sun (1560,330).
//   Frost morning on recurring places: E3.frosty(drawFn, { ground y | false, haze false, k 0..1 }) wraps any plate
//     in a cold grade + a pale frosted ground band; E3.frostLive(t, { x0, x1, y0, y1, sun [x,y] }) twinkling rime.
//   The kelp bed (Deep Dive): E3.kelp() + E3.kelpLive(t). BOX_FULL. E3.at.kelp: otter (960,650) on the water,
//     horizon 430, caption (960,160).
//   Benny's workshop corner: E3.workshop({ dusk }) + E3.workshopLive(t, { dusk }). BOX_IN3. E3.at.workshop: floor
//     900, round window (520,380) r 140, sill 530, bench top 640 x 1080..1860, work box (900,900), cloth on the floor
//     (300,912); Benny stands at y 900 between x 700 and 1300 (E3.at.workshop.stand = [x0, x1]).
//
// ── PROPS ((x,y) = where the prop touches the ground or the hand, unless noted; s scale; o.t time)
//   PROP.goldCloth(x,y,s,{t,rot,wave,glitter,blanket,mouse,snore})  the gold polishing cloth, held by a corner (ripples
//     with t) or, with blanket, draped on the floor with the sleeping mouse under it (Zz).
//   PROP.coinPouch(x,y,s,{open,buttoned,coins})  Benny's pouch.  PROP.workBox(x,y,s,{lid 0..1,label,pouch})
//   PROP.blueprint(x,y,s,{unfold 0..1,label 'IDEA #9',sketch 'cup'|'none'|fn,rot})  (recurs in Ep6)
//   PROP.hammer(x,y,s,{rot,hop}) (hop: the puppet hop)  PROP.wrench(x,y,s,{rot})  PROP.toolbox(x,y,s,{lid})
//   PROP.boards(x,y,s,{n})  PROP.glassPane(x,y,s,{shimmer,crack,t}) (the crack is imagined: dotted, never breaks)
//   PROP.birdhouse(x,y,s,{build 0..1,part 'all'|'back'|'front',glow}) door (0,-96) r 28.
//   PROP.acornCap(x,y,s) (PROP.acornCap.TOP = 54)  PROP.acornBall(x,y,s,{spin})  PROP.goal(x,y,s,{wobble,t})
//   PROP.leafPile(x,y,s,{burst 0..1,t})  PROP.tallyBoard(x,y,s,{n:[a,b],names:[..]})
//   PROP.libLadder(x,y,s,{roll}) (PROP.libLadder.TOP = [52,-560], Professor Hoot lands there)
//   PROP.journal(x,y,s,{open,flap,t,col,title,rot})  PROP.handTrace(x,y,s,{trace 0..1,words 0..1}) (page 3)
//   PROP.tortoiseFoot(x,y,s,{lower 0..1})  PROP.sparkleSwing2(x,y,sc,{t,seat,spin,badge})
//   PROP.cartDressing(o)  draw cart({ ...o, noSwing: true }) first, then this with the SAME o (tinsel, the pedestal
//     and the Sparkle Swing 2.0).  PROP.yarnWeb(x0,y0,x1,y1,{p,t})  PROP.needBasket(x,y,s,{kind 'need'|'want',items})
//   PROP.shellGarden(x,y,s,{frost})  PROP.bennyFist(x,y,s,{open 0..1,tremble,t,arm}) (the key close-up: fingers
//     unfold one by one, then the thumb; coins rest in the palm)  PROP.pieChart(x,y,s,{p,labels,hl}) (BENNY'S
//     TUESDAY)  PROP.chalkDiagram('servant'|'master',x,y,s,{p}) (chalk on the lab board, no people).
//   Sammy overlays, called with the SAME placement options as CH.sammy (x,y,s,f,t,pose,fly): PROP.sammyGoggles(o,
//     {slide,askew}), PROP.scarfHole(o) (the hole in his scarf), PROP.leafShawl(o).
//   ICON.hammer(s), ICON.mammon(s) (money bag on coins), ICON.openCoin(s) (open green hand with a coin),
//   ICON.fistOpen(s) (fist -> open hand). Benny-green hands, never skin tones.
//
// ── RING WINDOW (1920x1080 plates at k 2.0, shown through FX ring / letterbox like v2/ringwindow.js; Live layers go in
//    the same world() layer; focal points in RW.E3)
//   RW.e3Road() + RW.e3RoadLive(t, { light 0..1 (the golden light on the road, default 1), love 0..1 (warmer, wider,
//     leaves fall still), run 0..1 (running prints race down the road to the light), kneel 0..1 (dust puff, then two
//     knee hollows), bag 0..1 (the money bag beside them), away 0..1 (the bag is dragged back up the road, walking
//     prints beside it; at away .5 the last pair turns back toward the light: hold there), leaves }).
//     RW.E3.road: light (930,880), hollows (918,850), bag (1000,846), turn (1044,616), vanish (1100,470), text (960,150).
//   RW.e3Field() + RW.e3FieldLive(t)  Barnabas's field: barley plot inside a stone wall, marker stone, watch hut.
//     RW.E3.field: field (960,800), marker (1250,720), hut (860,612), verge (960,1010).
//   RW.e3Door() + RW.e3DoorLive(t, { open 0..1, bag 0..1 (set down on the step) })  the doorway (x 760..1160,
//     y 300..900) is TRANSPARENT: draw rw_e3table behind it (same camera) so the open doors show the shared table.
//     RW.E3.door: doorway [760,300,400,600], step (960,916), bag (960,904), lamp (1260,360).
//   RW.e3Table() + RW.e3TableLive(t, { spill 0..1 (coins pour from the bag at the near end to every place) })
//     RW.E3.table: places (eight cups + loaves), bag (960,980), lamps, far end (960,520).
//   Memory verse: plate rw_illumN (RW.illuminated({ initial: 'N' })) + RW.illuminatedLive(t) + RW.e3Verse(p, hl)
//     (Matthew 6:24, KJV; the text starts after the "N" initial; RW.E3.verse holds text/ref).
//
// ── PLATES (defined in ep003/shots_a.js): sq_back_fr sq_mid_fr sq_front_fr oak_back_fr oak_tree_fr (frost morning),
//    e3_dream_back e3_dream_front, e3_stump e3_stump_ev, e3_nest_back e3_nest_front, e3_kelp, e3_ws e3_ws_dusk,
//    rw_e3road rw_e3field rw_e3door rw_e3table rw_illumN; plus the recurring sq_*, oak_*, lab_*, lib_*, bark, pano,
//    meadow, recap plates.
'use strict';
if (STYLE_V2) (function () {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, lune = STYLE.lune, pat = STYLE.pat, eyeV = STYLE.eye, browV = STYLE.brow;
  const { rect, poly, split } = GEO;
  const RR = GEO.R;
  // ───────── small drawing kit (local) ─────────
  const pts = a => a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const fill = (d, c, ex) => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (x, y, r, c, ex) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ell = (x, y, rx, ry, c, ex) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ln = (x1, y1, x2, y2, col, w, ex) => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${col}" stroke-width="${w}" fill="none"${ex ? ' ' + ex : ''}/>`;
  const strokeP = (d, col, w, ex) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none"${ex ? ' ' + ex : ''}/>`;
  // a disc in planes: shade lune lower right, lit lune upper left
  const ball = (x, y, r, c, k1 = .17, k2 = .14) => circ(x, y, r, c) + lune(x, y, r, r, 315, 115, dk(c, k1)) + lune(x, y, r * .88, r * .88, 170, 262, lit(c, k2));
  const oval = (x, y, rx, ry, c, k1 = .17, k2 = .14) => ell(x, y, rx, ry, c) + lune(x, y, rx, ry, 315, 115, dk(c, k1)) + lune(x, y, rx * .9, ry * .9, 170, 262, lit(c, k2));
  const G = (x, y, s, rot, inner, ex) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const shadowV = (x, y, rx, ry, op = .5) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, op * 1.7))}"/>`;
  const star4 = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  function clipG(d, inner, ex = '') { const id = uid('e3c'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${ex}>${inner}</g>`; }
  // a plane clipped to shape d with an opacity (tone washes over several colour bands)
  const clipFill = (d, clipD, col, op = 1) => clipG(d, fill(clipD, col, op < 1 ? `opacity="${f2(op)}"` : ''));
  const txt = (x, y, str, size, col, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 800}" font-size="${f1(o.max ? fitSize(str, o.max, size, o.font || 'Fraunces', o.weight || 800) : size)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''} fill="${col}"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${esc(str)}</text>`;
  // a tapered limb along a quadratic curve a -> c -> b; the half that faces lower right gets colDk
  function limb(a, c, b, w0, w1, col, colDk) {
    const n = 8, L = [], Rr = [], M = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      const x = v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], y = v * v * a[1] + 2 * v * u * c[1] + u * u * b[1];
      const dx = 2 * v * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), dy = 2 * v * (c[1] - a[1]) + 2 * u * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1;
      const w = lerp(w0, w1, u) / 2, nx = -dy / l * w, ny = dx / l * w;
      L.push([x + nx, y + ny]); Rr.push([x - nx, y - ny]); M.push([x, y]);
    }
    let s = fill(`M${pts(L)}L${pts(Rr.slice().reverse())}Z`, col) + circ(a[0], a[1], w0 / 2, col) + circ(b[0], b[1], w1 / 2, col);
    if (colDk) {
      const m = n >> 1, sideL = (L[m][0] - M[m][0]) + (L[m][1] - M[m][1]) > 0;
      s += fill(`M${pts(sideL ? L : Rr)}L${pts(M.slice().reverse())}Z`, colDk);
    }
    return s;
  }
  // a closed crescent mouth (thickest in the middle)
  const smileD = (x0, y0, cx, cy, x1, y1, th) => `M${f1(x0)} ${f1(y0)}Q${f1(cx)} ${f1(cy)} ${f1(x1)} ${f1(y1)}Q${f1(cx)} ${f1(cy + th * 2)} ${f1(x0)} ${f1(y0)}Z`;
  // brows for a front-facing face, mirrored about cx (k > 0 stern, k < 0 worried)
  const browsV = (cx, cy, sep, w, k, th, col) => { const [kl, kr] = Array.isArray(k) ? k : [k, k]; return `<g transform="translate(${f1(2 * cx)} 0) scale(-1 1)">${browV(cx + sep, cy, w, -kl, th, col)}</g>` + browV(cx + sep, cy, w, -kr, th, col); };
  // colour-matrix grading filter (plates only): m = [r g b gains, r g b offsets]
  const gradeM = m => `${m[0]} 0 0 0 ${m[3]} 0 ${m[1]} 0 0 ${m[4]} 0 0 ${m[2]} 0 ${m[5]} 0 0 0 1 0`;
  const gradeF = (id, m) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${gradeM(m)}"/></filter>`;
  const lgrad = (id, stops, o = {}) => `<linearGradient id="${id}" x1="${o.x1 || 0}" y1="${o.y1 || 0}" x2="${o.x2 || 0}" y2="${o.y2 === undefined ? 1 : o.y2}"${o.user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rgrad = (id, stops, ex = '') => `<radialGradient id="${id}"${ex}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const heartV = (x, y, r, col = PAL.coral, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 10)})" opacity="${f2(op)}"><path d="M0 8C-12 0 -12 -9 -5 -9C-2 -9 0 -6 0 -4C0 -6 2 -9 5 -9C12 -9 12 0 0 8Z" fill="${col}"/><path d="M0 8C12 0 12 -9 5 -9C2 -9 0 -6 0 -4Z" fill="${dk(col, .16)}"/></g>`;
  const coinV = (x, y, r, o) => STYLE.coin(x, y, r, o || {});
  // Benny's hands (bean green mittens), shared by the close-up fist, the open-hand icons and the trace page
  const BH = { hand: '#b0d184', lit: '#c6e0a2', dk: '#93b86a', dk2: '#7fa458', crease: '#6f9450', arm: '#5f8a3a', armDk: '#4f7830' };

  // ═════════════════════════════ CHARACTERS ═════════════════════════════

  // ───────── THE COIN CROWS (Benny's dream) ─────────
  // Three pompous, coin-hoarding crows who perch over tiny Benny like stuffy bank managers, each wearing a giant gold
  // coin (the oak-leaf stamp) on a ribbon like a mayor's medallion. Glossy blue-black planes with a slate-blue sheen,
  // half-closed haughty eyes, a shaggy throat, a big two-part beak. Comic, never scary: round shapes, no sharp teeth.
  const CR = {
    body: '#302e3a', bodyLit: '#47475a', bodyDk: '#23222c', sheen: '#5e6a7f', sheen2: '#8190a2',
    wing: '#2c2b37', wingLit: '#4a5066', wingDk: '#1e1d26', wingRim: '#66728a', leg: '#4b4650', legDk: '#38333d', talon: '#29252e',
    beak: '#3e3944', beakLit: '#625b68', beakDk: '#2b2730', mouth: '#5e2a2c', tongue: '#c9706b', eyeW: '#f3e8d2', brow: '#17161d',
  };
  const CROW_V = {
    head: { k: 1, sx: 1, medal: 40, ribbon: PAL.plum, ribbonEdge: PAL.ochre, neck: 0 },
    fussy: { k: .9, sx: .86, medal: 31, ribbon: PAL.vermDk, ribbonEdge: PAL.honeyLit, neck: 16 },
    deep: { k: .97, sx: 1.18, medal: 36, ribbon: PAL.tealDk, ribbonEdge: PAL.ochreLit, neck: -8 },
  };
  const CR_BODY = 'M-58 -66C-78 -118 -66 -190 -8 -210C44 -226 92 -190 98 -132C104 -78 66 -40 14 -36C-24 -33 -46 -44 -58 -66Z';
  const CR_TAIL = 'M-44 -62C-82 -52 -122 -30 -160 -8L-152 2L-140 -3L-142 9L-126 3L-124 13L-108 6L-30 -40Z';
  const CR_WING = 'M-40 -188C2 -202 46 -178 46 -132C46 -98 18 -74 -22 -64L-140 -28C-122 -50 -98 -70 -86 -94C-82 -142 -72 -178 -40 -188Z';
  function crowFoot(x, near) {
    const c = near ? CR.leg : CR.legDk;
    let s = limb([x, -5], [x + 10, -8], [x + 21, -1], 6, 3.4, c) + limb([x, -5], [x + 9, -3], [x + 15, 5], 5.6, 3.2, c) + limb([x, -5], [x - 8, -6], [x - 15, -1], 5.4, 3.2, c);
    s += fill(`M${x + 20} -3L${x + 25} 1L${x + 19} 2Z M${x + 14} 3L${x + 17} 9L${x + 12} 7Z M${x - 14} -3L${x - 19} 1L${x - 13} 1Z`, CR.talon);
    return s;
  }
  // a fanned, extended wing used like an arm; local frame: shoulder at 0,0, the wing along +x. point: the long
  // primary points (index), the others fan behind it.
  function crowWingExt(spread, index) {
    let s = '';
    const fan = [[-30, 58], [-16, 66], [-2, 72], [12, 64]];
    fan.forEach(([a, L], i) => {
      const r = (a * spread) * Math.PI / 180, bx = 108, by = (i - 1.5) * 7, tx = bx + Math.cos(r) * (index && i === 2 ? L + 22 : L), ty = by + Math.sin(r) * (index && i === 2 ? L + 22 : L);
      const nx = -Math.sin(r) * 8, ny = Math.cos(r) * 8;
      s += fill(`M${f1(bx + nx)} ${f1(by + ny)}Q${f1((bx + tx) / 2 + nx * 1.1)} ${f1((by + ty) / 2 + ny * 1.1)} ${f1(tx)} ${f1(ty)}Q${f1((bx + tx) / 2 - nx * .9)} ${f1((by + ty) / 2 - ny * .9)} ${f1(bx - nx)} ${f1(by - ny)}Z`, i % 2 ? CR.wingDk : CR.wing);
      s += strokeP(`M${f1(bx)} ${f1(by)}L${f1(lerp(bx, tx, .86))} ${f1(lerp(by, ty, .86))}`, CR.wingRim, 1.8, 'opacity=".7"');
    });
    const arm = 'M-10 -26C30 -38 80 -30 118 -16C126 -4 124 8 116 16C80 26 30 30 -10 24C-22 16 -24 -16 -10 -26Z';
    s += fill(arm, CR.wing) + split(arm, 'M-20 2H140V40H-20Z', CR.wingDk) + split(arm, 'M-20 -50H140V-14C90 -24 40 -26 -20 -10Z', CR.wingLit) + strokeP('M-6 -25C30 -37 80 -29 116 -15', CR.wingRim, 3, 'opacity=".8"');
    // covert scallops along the top
    s += fill('M0 -24Q12 -14 24 -26Q36 -16 48 -27Q60 -17 72 -26Q84 -18 96 -24L96 -30L0 -32Z', CR.wingLit, 'opacity=".7"');
    return s;
  }
  function crowHead(o, V, mood, talk, t) {
    // head-local: centre 0,0 r 46, facing right; beak base ~ (36,-14)
    let s = '';
    const laugh = mood === 'laugh', surprised = mood === 'surprised';
    // crown tuft (puffs up when surprised)
    const tu = surprised ? 1.5 : (o.variant === 'fussy' ? 1.15 : 1);
    s += fill(`M-14 -40L${f1(-26 - 6 * tu)} ${f1(-60 * tu)}L-4 -46L${f1(-8 - 4 * tu)} ${f1(-66 * tu)}L8 -46Z`, CR.bodyDk);
    // throat hackles (shaggy) under the jaw
    s += fill('M-12 26L-4 48L4 36L12 54L20 38L30 50L34 32L40 40L42 20Q14 16 -12 26Z', CR.bodyDk);
    if (o.variant === 'deep') s += fill('M-18 30L-12 58L-2 44L6 64L16 46L26 62L34 42L44 52L46 24Q14 18 -18 30Z', CR.bodyDk) + fill('M-10 34Q14 28 40 30Q18 40 -10 34Z', CR.body);
    s += circ(0, 0, 46, CR.body) + lune(0, 0, 46, 46, 330, 110, CR.bodyDk) + lune(0, 0, 44, 44, 175, 268, CR.bodyLit);
    // sheen streak over the crown (the glossy blue)
    s += fill('M-34 -24Q-20 -44 6 -44Q-14 -36 -26 -16Z', CR.sheen, 'opacity=".75"') + fill('M-28 -30Q-16 -40 -2 -41Q-14 -35 -22 -24Z', CR.sheen2, 'opacity=".6"');
    // flat forehead running into the beak
    s += fill('M8 -44Q32 -36 42 -16L24 -8Z', CR.body);
    // beak: lower mandible swings open with talk; mouth + tongue behind it
    const open = clamp(talk + (laugh ? .85 : 0) + (surprised ? .3 : 0)), ma = open * 26;
    if (open > .04) {
      const r = ma * Math.PI / 180, tx = 40 + Math.cos(r) * 56, ty = 8 + Math.sin(r) * 56;
      s += fill(`M38 -4L104 8L${f1(tx)} ${f1(ty)}L40 14Z`, CR.mouth) + fill(`M44 6L76 9L${f1(40 + Math.cos(r * .7) * 34)} ${f1(10 + Math.sin(r * .7) * 34)}Z`, CR.tongue);
    }
    s += `<g transform="rotate(${f2(ma)} 40 8)">` + fill('M40 4C60 4 80 6 98 8C90 18 66 22 42 18Z', CR.beakDk) + fill('M40 4C60 4 80 6 98 8C84 10 62 10 40 9Z', CR.beak) + `</g>`;
    const up = 'M32 -18C60 -22 92 -12 114 8C108 11 101 10 95 7C76 4 56 4 36 6Z';
    s += fill(up, CR.beak) + split(up, 'M30 -4H120V20H30Z', CR.beakDk) + fill('M34 -16C60 -20 88 -12 108 4C88 -6 62 -12 36 -10Z', CR.beakLit);
    // nasal bristles over the beak base
    s += fill('M24 -22Q40 -26 52 -16Q44 -10 34 -6L22 -8Z', CR.bodyLit) + strokeP('M30 -20L44 -14M28 -14L42 -10', CR.sheen, 1.6, 'opacity=".6"');
    // eye + brow
    const lid = o.lid !== undefined ? o.lid : { stern: .42, pompous: .56, smug: .5, laugh: 0, surprised: 0, glance: .3, worried: .2 }[mood] ?? .42;
    const wide = surprised ? 1.22 : 1;
    const eo = { look: o.look || (o.turn > .5 ? [.6, 0] : [.5, .15]), blink: o.blink || 0, lid, skin: CR.body, lash: CR.brow, white: CR.eyeW, ink: PAL.ink, pr: 6.6 * wide };
    if (laugh) { eo.closed = 'happy'; eo.ink = CR.sheen2; eo.sw = 4.2; }
    s += eyeV(14, -10, 11 * wide, 12.5 * wide, eo);
    const bA = { stern: 22, pompous: -10, smug: -16, laugh: -6, surprised: -22, glance: 12, worried: -24 }[mood] ?? 18;
    const bY = { surprised: -8, pompous: -3, worried: -4 }[mood] || 0;
    if (o.variant === 'deep') {
      // bushy brows: a jagged feather wedge
      s += `<g transform="translate(14 ${f1(-30 + bY)}) rotate(${f2(bA)})">` + fill('M-22 6L-26 -2L-16 -4L-14 -12L-4 -8L0 -16L8 -8L16 -12L18 -2L26 0L20 8Z', CR.brow) + fill('M-22 6L20 8L18 4L-20 2Z', CR.bodyLit, 'opacity=".5"') + `</g>`;
    } else s += browV(14, -29 + bY, 30, bA, 6.5, CR.brow);
    // accessories
    if (o.variant === 'fussy') {
      // monocle: gold ring, a faint lens tint, a glint, its chain dropping to the chest
      s += `<circle cx="14" cy="-10" r="16" fill="${PAL.tealLit}" opacity=".18"/><circle cx="14" cy="-10" r="16" fill="none" stroke="${PAL.goldDk}" stroke-width="4"/><path d="M2 -20A16 16 0 0 1 22 -25" stroke="${PAL.goldLit}" stroke-width="2.4" fill="none"/>`;
      s += star4(6, -18, 5 + 3 * Math.abs(Math.sin(t * 2.3)), PAL.milk, .85);
      s += `<path d="M14 6Q8 30 -6 46" stroke="${PAL.goldDk}" stroke-width="2" fill="none" stroke-dasharray="3 2"/>`;
    }
    if (o.variant === 'head' && o.hat !== false) {
      // a little bowler hat, perched on the crown (plum band)
      s += `<g transform="translate(-6 -38) rotate(-8)">` + ell(0, 0, 40, 8, CR.wingDk) + ell(0, -2, 40, 7, CR.bodyLit);
      const cr = 'M-26 -2C-28 -24 -16 -36 0 -36C16 -36 28 -24 26 -2Z';
      s += fill(cr, CR.body) + split(cr, 'M8 -40H32V2H10Z', CR.bodyDk) + split(cr, 'M-30 -40H-10C-20 -30 -22 -16 -22 2H-30Z', CR.sheen);
      s += fill('M-26 -10H26L26 -2H-26Z', PAL.plum) + fill('M8 -10H26V-2H8Z', PAL.plumDk) + `</g>`;
    }
    return s;
  }
  // o: x, y, s, f, t, talk, blink, look, variant head|fussy|deep, mood stern|pompous|smug|laugh|surprised|glance|worried,
  //    pose perch|loom|point|wag|laugh|fold|glance, lean 0..1, turn 0..1 (head looks back over the shoulder), tilt,
  //    swing (medallion degrees; default a slow sway), glint 0..1 (a 'ting' star on the medallion), pointA (degrees),
  //    puff 0..1, hat (head crow only; default true), shadow (default true)
  CH.coinCrow = function (o) {
    const t = o.t || 0, talk = clamp(o.talk || 0), variant = o.variant || 'head', V = CROW_V[variant] || CROW_V.head;
    const pose = o.pose || 'perch';
    const mood = o.mood || (pose === 'laugh' ? 'laugh' : pose === 'fold' ? 'pompous' : pose === 'glance' ? 'glance' : 'stern');
    const lean = clamp(o.lean !== undefined ? o.lean : pose === 'loom' ? 1 : 0);
    const turn = clamp(o.turn !== undefined ? o.turn : pose === 'glance' ? 1 : 0);
    const laughing = mood === 'laugh' || pose === 'laugh';
    const puff = clamp(o.puff !== undefined ? o.puff : laughing ? .7 + .3 * Math.abs(Math.sin(t * 7)) : pose === 'fold' ? .6 : 0);
    const shake = laughing ? Math.abs(Math.sin(t * 14)) * 5 : 0;
    const breathe = Math.sin(t * 1.8) * 1.6;
    const sx = V.sx;
    let s = o.shadow === false ? '' : shadowV(10, 2, 80 * sx, 10, .45);
    // the whole bird leans from the feet
    s += `<g transform="rotate(${f2(lean * 13)} 0 -10)">`;
    s += crowFoot(-14 * sx, false);
    s += limb([-10 * sx, -48], [-12 * sx, -24], [-14 * sx, -6], 9, 6, CR.legDk) + limb([16 * sx, -46], [16 * sx, -24], [16 * sx, -6], 9.5, 6.4, CR.leg, CR.legDk);
    s += crowFoot(16 * sx, true);
    s += `<g transform="translate(0 ${f2(-shake + breathe * .3)})">`;
    s += `<g transform="translate(10 -130) scale(${f2(sx * (1 + puff * .07))} ${f2(1 + puff * .05 + breathe * .004)}) translate(-10 130)">`;
    // far wing (only peeks out when the near wing lifts)
    const wingOut = pose === 'point' || pose === 'wag';
    if (wingOut || laughing) s += `<g transform="translate(-6 -8)">${fill(CR_WING, CR.wingDk)}</g>`;
    // tail, thigh feathers, body
    s += fill(CR_TAIL, CR.wing) + split(CR_TAIL, 'M-170 -10L-30 -40L-20 20L-170 20Z', CR.wingDk) + strokeP('M-50 -54L-140 -10M-46 -46L-126 2', CR.wingLit, 2, 'opacity=".5"');
    s += fill('M-30 -60Q-20 -30 -2 -36Q16 -30 30 -44Q20 -70 -30 -60Z', CR.bodyDk);
    s += fill(CR_BODY, CR.body) + split(CR_BODY, 'M40 -240L140 -240L140 -20L20 -20C60 -60 70 -150 40 -240Z', CR.bodyDk) + split(CR_BODY, 'M-90 -240H10C-40 -210 -64 -150 -60 -60H-90Z', CR.bodyLit);
    // glossy breast: a sheen plane and feather scales
    s += split(CR_BODY, 'M30 -214C70 -196 92 -160 94 -120C80 -150 60 -180 30 -200Z', CR.sheen) + pat(CR_BODY, 'scales', 'l', .06);
    // folded near wing (stays folded for perch, loom, laugh, fold, glance)
    if (!wingOut) {
      const press = laughing ? 1 : 0;
      s += `<g transform="translate(-20 -184) ${press ? 'translate(18 -4) rotate(-8)' : 'rotate(-4)'} scale(.86) translate(20 184)">` + fill(CR_WING, CR.wing) + split(CR_WING, 'M-150 -60L40 -110L60 0H-150Z', CR.wingDk) + split(CR_WING, 'M-60 -200H60V-150Q0 -164 -70 -150Z', CR.wingLit);
      s += fill('M-70 -150Q-58 -140 -46 -152Q-34 -140 -22 -153Q-10 -141 2 -153Q14 -142 26 -150L30 -160L-72 -160Z', CR.wingLit, 'opacity=".75"');
      s += strokeP('M-30 -110L-130 -34M-8 -98L-112 -36M10 -86L-92 -42', CR.wingRim, 2.2, 'opacity=".6"') + strokeP('M-38 -186C2 -200 44 -176 44 -132', CR.wingRim, 3, 'opacity=".7"') + `</g>`;
    }
    // medallion: ribbon V on the chest, a bow, the giant coin (swings from the bow)
    const sw = o.swing !== undefined ? o.swing : Math.sin(t * 1.6) * 3 + lean * 4;
    const mR = V.medal, mx0 = 58, my0 = -196, cy0 = -150 + mR * .2;
    s += `<g transform="rotate(${f2(sw)} ${mx0} ${my0})">`;
    s += fill(`M6 -206L18 -208L${mx0 + 2} ${cy0 - mR * .6}L${mx0 - 8} ${cy0 - mR * .5}Z`, V.ribbon) + fill(`M88 -200L98 -194L${mx0 + 6} ${cy0 - mR * .5}L${mx0 - 2} ${cy0 - mR * .6}Z`, dk(V.ribbon, .18));
    s += strokeP(`M8 -205L${mx0 - 6} ${cy0 - mR * .52}M96 -196L${mx0 + 4} ${cy0 - mR * .52}`, V.ribbonEdge, 2.2, 'opacity=".9"');
    s += coinV(mx0, cy0 + mR * .55, mR, { glow: o.glow || 0 });
    s += fill(`M${mx0} ${cy0 - mR * .5}l-16 -9l2 18Z`, V.ribbon) + fill(`M${mx0} ${cy0 - mR * .5}l16 -9l-2 18Z`, dk(V.ribbon, .18)) + circ(mx0, cy0 - mR * .5, 6, V.ribbonEdge);
    if (o.glint) s += star4(mx0 - mR * .3, cy0 + mR * .25, 6 + 10 * o.glint, PAL.milk, clamp(o.glint));
    s += `</g>`;
    if (variant === 'deep' && o.bow !== false) s += `<g transform="translate(52 -206)">${fill('M0 0L-20 -10L-20 10Z', PAL.ochre)}${fill('M0 0L20 -10L20 10Z', PAL.ochreDk)}${ball(0, 0, 6, PAL.ochreLit)}</g>`;
    // extended wing (point / wag)
    if (wingOut) {
      const a = pose === 'point' ? (o.pointA !== undefined ? o.pointA : 14) : -104 + Math.sin(t * 9) * 12;
      s += `<g transform="translate(-20 ${pose === 'point' ? -176 : -184}) rotate(${f2(a)})">${crowWingExt(pose === 'wag' ? 1.2 : .7, pose === 'point')}</g>`;
    }
    s += `</g>`;
    // head (neck stretch for the fussy one; looming pushes it forward and down)
    const hx = 50 * sx + lean * 22, hy = -238 - V.neck + lean * 20 - puff * 4;
    const tilt = (o.tilt || 0) + lean * 12 + (mood === 'pompous' ? -10 : 0) + (laughing ? -16 + Math.sin(t * 14) * 3 : 0) + (mood === 'surprised' ? -4 : 0);
    if (V.neck > 0) s += fill(`M${f1(hx - 30)} ${f1(hy + 10)}L${f1(hx + 22)} ${f1(hy + 6)}L${f1(30 * sx + 30)} -190L${f1(30 * sx - 30)} -196Z`, CR.body) + fill(`M${f1(hx + 4)} ${f1(hy + 8)}L${f1(hx + 22)} ${f1(hy + 6)}L${f1(30 * sx + 30)} -190L${f1(30 * sx + 8)} -192Z`, CR.bodyDk);
    const fl = turn > .5 ? -1 : 1, sq = 1 - Math.sin(turn * Math.PI) * .25;
    s += `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f2(tilt * fl)}) scale(${f2(fl * sq)} 1)">` + crowHead(Object.assign({}, o, { variant }), V, mood, talk, t) + `</g>`;
    s += `</g></g>`;
    return place(Object.assign({}, o, { s: (o.s || 1) * V.k }), s);
  };
  CH.coinCrow.VARIANTS = CROW_V;

  // ───────── LITTLE OAK KIDS (background players: acorn-ball, crowds) ─────────
  // Three kinds, all animals or vegetables: a bunny, a chipmunk and a radish sprout. Flat planes, lit upper left, a
  // single costume accent each (teal neckerchief, ochre cap, sage leaf collar). Feet at (0,0), facing right.
  // Heights at s 1: bunny 196 (ear tips), chipmunk 150, radish 166 (leaf tips); about Hazel's size, smaller than Benny.
  const KD = {
    bunny: { fur: '#c5ad91', lit: '#d8c4a9', dk: '#a68e74', dk2: '#8e775f', belly: '#f1e3c9', bellyDk: '#dfcca9', ear: '#e7aa9a', nose: '#d47a72', acc: PAL.teal, accDk: PAL.tealDk },
    chipmunk: { fur: '#c98a54', lit: '#dca06c', dk: '#a96e3e', dk2: '#8c5a33', belly: '#f3e2c4', bellyDk: '#e2c9a0', stripe: '#5b3a26', stripeL: '#f3e2c4', nose: '#7a4a35', acc: PAL.ochre, accDk: PAL.ochreDk },
    radish: { fur: '#c95a6c', lit: '#d97a88', dk: '#a8455a', dk2: '#8f394c', belly: '#f6e6dc', bellyDk: '#e5cdc2', leaf: PAL.sage, leafDk: PAL.sageDk, leafLit: PAL.sageLit, nose: '#a8455a', acc: PAL.moss, accDk: PAL.mossDk, limb: '#efd9cf', limbDk: '#d9bfb3' },
  };
  const KID_H = { bunny: { hx: 10, hy: -118, hr: 36, by: -50, brx: 32, bry: 38 }, chipmunk: { hx: 10, hy: -100, hr: 31, by: -42, brx: 28, bry: 32 }, radish: { hx: 6, hy: -82, hr: 44, by: -60, brx: 0, bry: 0 } };
  // o: x, y, s, f, t, talk, blink, look, kind bunny|chipmunk|radish, pose stand|run|kick|cheer|jump|catch|wave|sit,
  //    mood happy|excited|laugh|surprised|determined|worried, tint (a fur override for crowd variety)
  CH.oakKid = function (o) {
    const t = o.t || 0, kind = o.kind || 'bunny', P = Object.assign({}, KD[kind] || KD.bunny), H = KID_H[kind] || KID_H.bunny;
    if (o.tint) { P.fur = o.tint; P.lit = lit(o.tint, .16); P.dk = dk(o.tint, .16); P.dk2 = dk(o.tint, .3); }
    const pose = o.pose || 'stand', mood = o.mood || (pose === 'cheer' ? 'excited' : 'happy'), talk = clamp(o.talk || 0);
    const limbC = P.limb || P.dk, limbDk = P.limbDk || P.dk2;
    const run = pose === 'run', ph = t * 11;
    const hop = pose === 'cheer' ? Math.abs(Math.sin(t * 8)) * 16 : pose === 'jump' ? 34 : run ? Math.abs(Math.sin(ph)) * 6 : 0;
    const lean = run ? 9 : pose === 'kick' ? -6 : 0;
    const breathe = Math.sin(t * 2.4) * 1.4;
    let s = shadowV(0, 2, 34 + (kind === 'radish' ? 6 : 0), 6, .45 * (1 - hop / 60));
    s += `<g transform="translate(0 ${f2(-hop)}) rotate(${lean} 0 -40)">`;
    // legs (hip at y -20): run cycle, kick, jump tuck, sit
    const hipY = kind === 'radish' ? -24 : -20, legW = kind === 'chipmunk' ? 9 : 10;
    const legs = [[-8, ph + Math.PI, false], [9, ph, true]];
    legs.forEach(([hx, p, near]) => {
      let fx = hx, fy = 0, kx = hx, ky = hipY / 2;
      if (run) { const sw = Math.sin(p), lift = Math.max(0, Math.cos(p)); fx = hx + sw * 16; fy = -lift * 12; kx = hx + sw * 8 + 6; ky = hipY / 2 - lift * 6; }
      else if (pose === 'kick' && near) { fx = hx + 34; fy = -24; kx = hx + 20; ky = -22; }
      else if (pose === 'jump') { fx = hx - 4; fy = -8; kx = hx + 10; ky = -14; }
      else if (pose === 'sit') { fx = hx + 26; fy = -4; kx = hx + 14; ky = -10; }
      const c = near ? limbC : dk(limbC, .12);
      s += limb([hx, hipY], [kx, ky], [fx, fy - 3], legW, legW * .8, c, near ? limbDk : null);
      s += ell(fx + 5, fy - 3, kind === 'bunny' ? 13 : 10, 5.5, near ? (kind === 'radish' ? P.limbDk : P.dk2) : dk(kind === 'radish' ? P.limbDk : P.dk2, .12));
    });
    s += `<g transform="translate(0 ${f2(breathe * .5)})">`;
    // arms: shoulder (−14/16, H.by-18); hand targets per pose
    const shY = kind === 'radish' ? H.hy + 18 : H.by - 16;
    const shL = kind === 'radish' ? [H.hx - H.hr + 6, shY] : [-12, shY], shR = kind === 'radish' ? [H.hx + H.hr - 8, shY] : [16, shY];
    const hands = {
      stand: [[-24, shY + 34], [26, shY + 34]], run: [[-20 - Math.sin(ph) * 14, shY + 26], [24 + Math.sin(ph) * 14, shY + 26]],
      kick: [[-40, shY - 6], [40, shY + 4]], cheer: [[-30, shY - 52], [32, shY - 54]], jump: [[-30, shY - 50], [34, shY - 46]],
      catch: [[30, shY - 30], [48, shY - 22]], wave: [[-24, shY + 34], [40 + Math.sin(t * 10) * 8, shY - 46]], sit: [[-20, shY + 30], [28, shY + 28]],
    }[pose] || [[-24, shY + 34], [26, shY + 34]];
    if (kind === 'radish') { const w = H.hr - 14; hands.forEach(hh => { hh[0] += hh[0] < 0 ? -w : w; }); }
    const armC = kind === 'radish' ? limbC : P.fur, armDk = kind === 'radish' ? limbDk : P.dk;
    s += limb(shL, [(shL[0] + hands[0][0]) / 2 - 6, (shY + hands[0][1]) / 2], hands[0], 9, 7.5, dk(armC, .12)) + ball(hands[0][0], hands[0][1], 6.5, dk(armC, .1));
    // tail (behind)
    if (kind === 'bunny') s += ball(-30, H.by + 18, 12, P.belly, .12, .1);
    if (kind === 'chipmunk') { const tw = Math.sin(t * 3) * 4; const td = `M-20 ${H.by + 20}C-56 ${H.by + 10} ${-60 + tw} ${H.by - 40} ${-40 + tw} ${H.by - 64}C${-30 + tw} ${H.by - 50} -30 ${H.by - 20} -10 ${H.by + 14}Z`; s += fill(td, P.dk) + split(td, `M-70 ${H.by - 30}H-36V${H.by + 30}H-70Z`, P.dk2) + strokeP(`M-24 ${H.by + 14}C-46 ${H.by} ${-50 + tw} ${H.by - 30} ${-40 + tw} ${H.by - 56}`, P.stripe, 4, 'opacity=".55"'); }
    // body
    if (kind !== 'radish') {
      s += oval(0, H.by, H.brx, H.bry, P.fur, .16, .12) + ell(7, H.by + 6, H.brx * .62, H.bry * .7, P.belly) + lune(7, H.by + 6, H.brx * .62, H.bry * .7, 330, 120, P.bellyDk);
      if (kind === 'chipmunk') s += clipFill(`M${-H.brx} ${H.by - H.bry}H${H.brx}V${H.by + H.bry}H${-H.brx}Z`, `M-24 ${H.by - 30}Q-30 ${H.by} -22 ${H.by + 26}L-17 ${H.by + 26}Q-24 ${H.by} -18 ${H.by - 30}Z`, P.stripe, .8);
    }
    // head / bulb
    const hx = H.hx, hy = H.hy + (pose === 'cheer' ? -2 : 0), hr = H.hr;
    const tilt = (o.tilt || 0) + (mood === 'laugh' ? -8 : 0);
    let h = '';
    if (kind === 'bunny') {
      // ears: far (darker) then near, flopping a touch with the hop
      const ef = Math.sin(t * 6) * 3 + hop * .3;
      const ear = (x, a, near) => { const c = near ? P.fur : P.dk, d = `M${x - 9} ${hy - hr + 12}C${x - 16} ${hy - hr - 30} ${x - 6} ${hy - hr - 58} ${x + 4} ${hy - hr - 62}C${x + 14} ${hy - hr - 52} ${x + 14} ${hy - hr - 24} ${x + 9} ${hy - hr + 10}Z`; return `<g transform="rotate(${f2(a)} ${x} ${hy - hr + 10})">` + fill(d, c) + fill(`M${x - 4} ${hy - hr + 6}C${x - 8} ${hy - hr - 26} ${x - 2} ${hy - hr - 48} ${x + 4} ${hy - hr - 52}C${x + 9} ${hy - hr - 40} ${x + 8} ${hy - hr - 20} ${x + 5} ${hy - hr + 6}Z`, near ? P.ear : dk(P.ear, .15)) + `</g>`; };
      h += ear(hx - 14, -14 - ef, false) + ear(hx + 6, 6 + ef, true);
    }
    if (kind === 'radish') {
      // leaf crown: three sage leaves, split along the midrib
      const lf = (a, L, c) => `<g transform="translate(${hx - 2} ${hy - hr + 6}) rotate(${f2(a + Math.sin(t * 3 + a) * 4)})">` + fill(`M0 0C-14 ${-L * .3} -12 ${-L * .8} 0 ${-L}C12 ${-L * .8} 14 ${-L * .3} 0 0Z`, c) + fill(`M0 0C14 ${-L * .3} 12 ${-L * .8} 0 ${-L}Z`, dk(c, .14)) + strokeP(`M0 -2V${-L + 6}`, lit(c, .3), 2) + `</g>`;
      h += lf(-34, 40, P.leafDk) + lf(30, 38, P.leaf) + lf(-2, 48, P.leaf);
      // root tail at the bottom of the bulb
      h += fill(`M${hx - 12} ${hy + hr - 6}Q${hx - 4} ${hy + hr + 26} ${hx + 2} ${hy + hr + 34}Q${hx + 6} ${hy + hr + 20} ${hx + 12} ${hy + hr - 6}Z`, P.belly);
    }
    if (kind === 'chipmunk') h += ball(hx - 20, hy - hr + 6, 9, P.dk, .2, .12) + circ(hx - 20, hy - hr + 7, 4.5, P.nose) + ball(hx + 14, hy - hr + 2, 9, P.fur, .2, .12) + circ(hx + 14, hy - hr + 3, 4.5, lit(P.nose, .2));
    h += circ(hx, hy, hr, P.fur) + lune(hx, hy, hr, hr, 320, 110, P.dk) + lune(hx, hy, hr * .94, hr * .94, 175, 262, P.lit);
    if (kind === 'radish') h += fill(`M${hx - hr} ${hy + 10}Q${hx} ${hy + 30} ${hx + hr} ${hy + 10}A${hr} ${hr} 0 0 1 ${hx - hr} ${hy + 10}Z`, P.belly) + lune(hx, hy, hr, hr, 20, 120, P.bellyDk, 'opacity=".7"');
    if (kind === 'chipmunk') h += clipFill(`M${hx - hr} ${hy}a${hr} ${hr} 0 1 0 ${hr * 2} 0a${hr} ${hr} 0 1 0 ${-hr * 2} 0Z`, `M${hx - 4} ${hy - hr}L${hx + 2} ${hy - hr}L${hx + 1} ${hy - 12}L${hx - 3} ${hy - 12}Z M${hx - 30} ${hy - 4}Q${hx - 10} ${hy - 16} ${hx + 8} ${hy - 10}L${hx + 8} ${hy - 6}Q${hx - 10} ${hy - 10} ${hx - 30} ${hy + 2}Z`, P.stripe, .85);
    // muzzle + cheeks
    if (kind !== 'radish') h += ell(hx + 14, hy + 12, hr * .5, hr * .36, P.belly) + lune(hx + 14, hy + 12, hr * .5, hr * .36, 330, 120, P.bellyDk);
    if (kind === 'chipmunk') h += ell(hx + 26, hy + 10, 9, 8, P.belly);
    // eyes, brows
    const lk = o.look || [.4, 0], ex = hx + 2, ey = hy - 6 - (kind === 'radish' ? 4 : 0);
    const eo = { look: lk, blink: o.blink || 0, skin: P.fur, ink: PAL.ink, sparkle: mood === 'excited', lid: mood === 'determined' ? .2 : 0 };
    if (mood === 'laugh') eo.closed = 'happy';
    const er = kind === 'chipmunk' ? .85 : 1, wide = mood === 'surprised' ? 1.15 : 1;
    h += eyeV(ex - 2, ey, 6.4 * er * wide, 8 * er * wide, { ...eo, pr: 4.4 * er }) + eyeV(ex + 18, ey - 1, 7.2 * er * wide, 8.8 * er * wide, { ...eo, pr: 4.8 * er });
    const bk = { happy: 0, excited: -8, laugh: -4, surprised: -14, determined: 14, worried: -16 }[mood] || 0;
    h += browsV(ex + 8, ey - 13 - (mood === 'surprised' ? 4 : 0), 10, 9, bk, 3.2, P.dk2);
    // nose, mouth, blush
    h += ell(hx + 22, hy + 6, 4.2, 3.2, P.nose);
    const my = hy + 16, mxx = hx + 18, open = Math.max(talk, mood === 'excited' || mood === 'laugh' || pose === 'cheer' ? .6 : 0, mood === 'surprised' ? .4 : 0);
    if (mood === 'surprised') h += ell(mxx, my + 2, 4.5, 5 + talk * 2, '#5e2a2c');
    else if (open > .08) { const md = `M${mxx - 10} ${my - 1}Q${mxx} ${my + 2} ${mxx + 10} ${my - 2}Q${mxx + 8} ${f1(my + 6 + open * 8)} ${mxx} ${f1(my + 7 + open * 8)}Q${mxx - 8} ${f1(my + 6 + open * 6)} ${mxx - 10} ${my - 1}Z`; h += fill(md, '#5e2a2c') + clipG(md, ell(mxx, my + 6 + open * 8, 7, 4, '#d9776b')); }
    else h += fill(smileD(mxx - 9, my - 1, mxx, my + (mood === 'worried' ? 0 : 6), mxx + 9, my - 2, 1.3), '#5e2a2c');
    if (kind === 'bunny') h += fill(`M${mxx - 4} ${my}h8v6q-4 2 -8 0Z`, PAL.milk);
    h += STYLE.blush(hx + 30, hy + 10, 1.5, { op: .55, col: kind === 'radish' ? PAL.coral : PAL.rose });
    if (kind !== 'radish') h += strokeP(`M${hx + 30} ${hy + 8}l14 -3M${hx + 30} ${hy + 11}l15 2`, P.dk2, 1.2, 'opacity=".6"');
    s += `<g transform="rotate(${f2(tilt)} ${hx} ${hy + hr})">${h}</g>`;
    // costume accent at the neck
    if (kind === 'bunny') s += fill(`M-18 ${H.by - 30}Q8 ${H.by - 20} 30 ${H.by - 32}L22 ${H.by - 18}Q6 ${H.by - 6} -14 ${H.by - 18}Z`, P.acc) + fill(`M6 ${H.by - 22}L18 ${H.by - 2}L0 ${H.by - 8}Z`, P.accDk) + pat(`M-18 ${H.by - 30}Q8 ${H.by - 20} 30 ${H.by - 32}L22 ${H.by - 18}Q6 ${H.by - 6} -14 ${H.by - 18}Z`, 'dots', 'l', .3);
    if (kind === 'chipmunk') s += `<g transform="rotate(${f2(tilt)} ${hx} ${hy + hr})">` + fill(`M${hx - 30} ${hy - 16}Q${hx - 26} ${hy - 44} ${hx} ${hy - 44}Q${hx + 24} ${hy - 44} ${hx + 28} ${hy - 20}Z`, P.acc) + fill(`M${hx + 6} ${hy - 44}Q${hx + 24} ${hy - 44} ${hx + 28} ${hy - 20}L${hx + 8} ${hy - 20}Z`, P.accDk) + fill(`M${hx + 18} ${hy - 22}L${hx + 50} ${hy - 18}Q${hx + 40} ${hy - 12} ${hx + 18} ${hy - 14}Z`, P.accDk) + circ(hx - 2, hy - 44, 3.5, PAL.coral) + `</g>`;
    if (kind === 'radish') s += fill(`M${hx - 22} ${hy - hr + 4}Q${hx} ${hy - hr + 14} ${hx + 20} ${hy - hr + 4}L${hx + 12} ${hy - hr - 4}Q${hx} ${hy - hr + 2} ${hx - 14} ${hy - hr - 4}Z`, P.acc);
    // near arm
    s += limb(shR, [(shR[0] + hands[1][0]) / 2 + 6, (shY + hands[1][1]) / 2], hands[1], 9.5, 8, armC, armDk) + ball(hands[1][0], hands[1][1], 7, armC);
    s += `</g></g>`;
    return place(o, s);
  };

  // ───────── SEA OTTER (the Owl's Deep Dive) ─────────
  // Floats on its back, head to the right; a cream face and chest, warm brown body, a shell on its tummy and a grey
  // stone in its paws. Origin (0,0) = the water line under the middle of the body; about 260 long at s 1.
  // o: x, y, s, f, t, blink, look, pose float|tap|crack|tuck|pat, tap (0..1 phase; default from t), mood happy|focus|joy,
  //    water (default true: a band of water and ripples over the lower body), shell 'whole'|'open'|'none'
  const OT = { fur: '#8a5f42', lit: '#a2765a', dk: '#6f4a33', dk2: '#5c3c29', face: '#ecdcc0', faceDk: '#d8c3a0', nose: '#3a2a24', paw: '#5c3c29', pawLit: '#7a5440', stone: PAL.grey, shell: PAL.roseLit, shellDk: PAL.rose };
  CH.seaOtter = function (o) {
    const t = o.t || 0, pose = o.pose || 'float', mood = o.mood || (pose === 'tap' ? 'focus' : 'happy');
    const bob = Math.sin(t * 1.6) * 3, roll = Math.sin(t * 1.1) * 2;
    let s = `<g transform="translate(0 ${f2(bob)}) rotate(${f2(roll)})">`;
    // tail (left) and hind feet poking up
    s += fill('M-96 -4C-130 -10 -150 -2 -164 6C-150 12 -124 12 -96 10Z', OT.dk) + fill('M-96 4C-124 10 -150 10 -164 6C-150 14 -124 14 -96 12Z', OT.dk2);
    s += fill('M-80 -18C-92 -40 -84 -52 -72 -50C-66 -40 -66 -28 -64 -18Z', OT.dk) + fill('M-58 -20C-66 -44 -56 -54 -46 -50C-42 -40 -44 -30 -42 -20Z', OT.fur) + fill('M-56 -48l4 -6l4 6l4 -5l2 7Z', OT.dk2);
    // body: a long lozenge lying on the water
    const bd = 'M-104 4C-110 -26 -70 -44 -10 -44C50 -44 96 -36 112 -14C118 0 110 14 96 16C40 20 -60 22 -104 4Z';
    s += fill(bd, OT.fur) + split(bd, 'M-120 0H140V30H-120Z', OT.dk) + split(bd, 'M-120 -60H140V-34C60 -42 -40 -42 -120 -22Z', OT.lit) + pat(bd, 'dots', 'd', .05);
    // cream chest / belly
    s += fill('M-30 -30C-24 -44 30 -48 70 -40C90 -36 100 -28 96 -22C70 -12 10 -10 -22 -16C-30 -20 -32 -26 -30 -30Z', OT.face) + fill('M-22 -16C10 -10 70 -12 96 -22L97 -18C70 -6 10 -4 -22 -12Z', OT.faceDk);
    // head (right), face up-right
    const hx = 112, hy = -30;
    s += circ(hx, hy, 34, OT.fur) + lune(hx, hy, 34, 34, 320, 110, OT.dk) + ell(hx + 8, hy - 6, 26, 24, OT.face) + lune(hx + 8, hy - 6, 26, 24, 330, 120, OT.faceDk);
    s += ball(hx - 22, hy - 24, 7, OT.dk) + ball(hx + 26, hy - 26, 6, OT.fur);
    const eo = { look: o.look || (pose === 'tap' || pose === 'crack' ? [-.6, .6] : [.2, -.3]), blink: o.blink || 0, skin: OT.face, ink: PAL.ink };
    if (mood === 'joy' || pose === 'tuck' || pose === 'pat') eo.closed = 'happy';
    s += eyeV(hx - 4, hy - 14, 5, 6, { ...eo, pr: 3.8 }) + eyeV(hx + 16, hy - 16, 5.6, 6.6, { ...eo, pr: 4.2 });
    s += ell(hx + 10, hy - 2, 7, 5, OT.nose) + circ(hx + 8, hy - 4, 1.8, PAL.milk, 'opacity=".6"');
    s += fill(smileD(hx + 2, hy + 6, hx + 10, hy + 13, hx + 19, hy + 5, 1.4), '#5e2a2c');
    s += strokeP(`M${hx + 18} ${hy}l18 -4M${hx + 18} ${hy + 3}l19 2M${hx + 2} ${hy + 1}l-16 -2M${hx + 2} ${hy + 4}l-16 3`, OT.faceDk, 1.4);
    s += STYLE.blush(hx + 24, hy + 4, 1.4, { op: .55, col: PAL.rose });
    // shell on the tummy (cracked open after the crack)
    const shellK = o.shell || (pose === 'crack' || pose === 'tuck' || pose === 'pat' ? 'open' : 'whole');
    const sx = 30, sy = -48;
    if (shellK === 'whole') s += `<g transform="translate(${sx} ${sy})">` + fill('M-22 8C-24 -10 -10 -20 0 -20C10 -20 24 -10 22 8Z', OT.shell) + fill('M0 -20C10 -20 24 -10 22 8H6Z', OT.shellDk) + strokeP('M-14 6L-6 -16M0 6V-18M14 6L6 -16', OT.shellDk, 2) + fill('M-24 6H24V11H-24Z', PAL.paper3) + `</g>`;
    else if (shellK === 'open') s += `<g transform="translate(${sx} ${sy})">` + fill('M-30 8C-32 -6 -22 -14 -12 -12C-6 -4 -6 4 -8 10Z', OT.shell) + fill('M30 8C32 -6 22 -14 12 -12C6 -4 6 4 8 10Z', OT.shellDk) + ell(0, 6, 10, 5, PAL.coralLit) + strokeP('M-26 2L-16 -8M24 2L16 -8', OT.shellDk, 1.6) + `</g>`;
    // paws + stone: tap cycle lifts the stone and brings it down onto the shell
    let ph = o.tap !== undefined ? o.tap : (t * 1.7) % 1;
    let stone = [sx + 8, sy - 30], pawL = [sx - 12, sy - 26], pawR = [sx + 22, sy - 28];
    if (pose === 'tap' || pose === 'crack') { const up = pose === 'crack' ? 0 : Math.max(0, Math.sin(ph * Math.PI * 2)); stone = [sx + 6, sy - 18 - up * 40]; pawL = [stone[0] - 14, stone[1] + 6]; pawR = [stone[0] + 16, stone[1] + 4]; }
    if (pose === 'tuck' || pose === 'pat') { stone = [70, -36]; pawL = [62, -26]; pawR = pose === 'pat' ? [70, -54 + Math.abs(Math.sin(t * 7)) * 8] : [40, -48]; }
    if (pose === 'float') { stone = [sx - 6, sy - 6]; pawL = [sx - 22, sy - 4]; pawR = [sx + 12, sy - 6]; }
    const arm = (sh, p) => limb(sh, [(sh[0] + p[0]) / 2, Math.min(sh[1], p[1]) - 6], p, 13, 10, OT.fur, OT.dk);
    s += arm([60, -40], pawR);
    s += `<g transform="translate(${f1(stone[0])} ${f1(stone[1])})">` + fill('M-16 6C-18 -6 -8 -14 4 -13C16 -12 20 -2 16 7C10 13 -12 13 -16 6Z', OT.stone) + fill('M4 -13C16 -12 20 -2 16 7C10 13 -4 12 -6 10C6 6 10 -4 4 -13Z', dk(OT.stone, .22)) + fill('M-14 2C-14 -6 -6 -11 2 -11C-6 -8 -10 -4 -10 2Z', lit(OT.stone, .3)) + `</g>`;
    s += arm([44, -42], pawL) + ball(pawL[0], pawL[1], 8, OT.paw) + ball(pawR[0], pawR[1], 8, OT.paw);
    if (pose === 'crack') { const k = clamp(o.crack !== undefined ? o.crack : 1); s += `<g opacity="${f2(k)}">` + strokeP(`M${sx - 30} ${sy - 30}l-10 -10M${sx + 34} ${sy - 30}l12 -10M${sx} ${sy - 44}v-12`, PAL.milk, 3) + star4(sx, sy - 22, 12 * k, PAL.milk, .9) + `</g>`; }
    if (pose === 'pat') s += heartV(70, -92 - (t * 20 % 20), 7, PAL.rose, .8);
    s += `</g>`;
    // water over the lower body
    if (o.water !== false) {
      const w = t * 40;
      s += `<ellipse cx="0" cy="20" rx="200" ry="22" fill="${PAL.tealDk}" opacity=".5"/>` + clipG('M-200 8H210V60H-200Z', `<ellipse cx="0" cy="8" rx="180" ry="20" fill="${PAL.teal}" opacity=".75"/>`);
      s += strokeP(`M${f1(-170 + w % 40)} 10h30M${f1(-60 + w % 40)} 14h40M${f1(60 + w % 40)} 10h34M${f1(150 - w % 40)} 16h24`, PAL.tealLit, 3, 'opacity=".7"');
    }
    return place(o, s);
  };

  // ───────── BEETLE (the moat intruder; recurring small critter) ─────────
  // A round slate-teal beetle with ochre spots and a cheery face. With boat (default) it sits on a leaf and paddles
  // with a twig; without, it trundles on six legs. Origin = water line / ground under its middle; ~70 long with boat.
  // o: x, y, s, f, t, boat (default true), mood calm|startled|happy, paddle (0..1 phase; default from t)
  CH.beetle = function (o) {
    const t = o.t || 0, boat = o.boat !== false, mood = o.mood || 'calm';
    const ph = o.paddle !== undefined ? o.paddle * Math.PI * 2 : t * 5;
    let s = '';
    const bob = boat ? Math.sin(t * 2.2) * 1.5 : Math.abs(Math.sin(t * 9)) * 1.5;
    s += `<g transform="translate(0 ${f2(-bob)})">`;
    if (boat) {
      const lf = 'M-40 -2C-30 -12 20 -14 40 -4C34 6 -30 8 -40 -2Z';
      s += fill(lf, PAL.sage) + split(lf, 'M-50 -3H50V12H-50Z', PAL.sageDk) + strokeP('M-36 -3C-10 -6 16 -6 38 -4', PAL.sageLit, 1.6) + strokeP('M-20 -4l-6 -5M0 -5l-5 -6M20 -5l-4 -6', PAL.sageLit, 1.2);
      // paddle (twig) dipping on the near side
      const a = Math.sin(ph) * 28;
      s += `<g transform="translate(4 -16) rotate(${f2(30 + a)})">` + ln(0, -12, 0, 30, PAL.woodDk, 3) + ell(0, 30, 3.5, 7, PAL.wood) + `</g>`;
    } else for (let i = 0; i < 3; i++) { const sw = Math.sin(t * 9 + i * 2) * 3; s += strokeP(`M${-8 + i * 8} -6l${-4 + sw} 6M${-6 + i * 8} -6l${4 + sw} 6`, PAL.inkSoft, 2); }
    const by = boat ? -14 : -10;
    s += ell(0, by, 16, 12, PAL.slateDk) + fill(`M-16 ${by}A16 12 0 0 1 16 ${by}Z`, mx(PAL.tealDk, PAL.slate, .4)) + lune(0, by, 16, 12, 180, 260, PAL.tealLit) + ln(0, by - 12, 0, by, PAL.slateDk, 1.6);
    s += circ(-7, by - 5, 2.4, PAL.ochreLit) + circ(6, by - 7, 2.2, PAL.ochreLit) + circ(-2, by - 9, 1.8, PAL.ochreLit);
    // head + antennae + face
    const st = mood === 'startled';
    s += circ(15, by + 1, 7, PAL.slateDk) + strokeP(`M16 ${by - 5}q${st ? 2 : 6} ${st ? -12 : -8} ${st ? 4 : 12} ${st ? -16 : -12}M19 ${by - 4}q${st ? 6 : 9} ${st ? -10 : -5} ${st ? 10 : 16} ${st ? -14 : -7}`, PAL.inkSoft, 1.6);
    s += eyeV(17, by - 1, 2.4 * (st ? 1.3 : 1), 2.8 * (st ? 1.3 : 1), { look: [.5, 0], pr: 1.6, skin: PAL.slateDk, ink: PAL.ink, blink: o.blink || 0 });
    if (st) s += ell(20, by + 4, 1.6, 2, '#5e2a2c'); else s += strokeP(`M17 ${by + 3}q2 1.6 4 0`, PAL.milk, 1.2);
    if (st) s += strokeP(`M8 ${by - 18}l-3 -6M14 ${by - 20}v-7M20 ${by - 18}l3 -6`, PAL.inkSoft, 1.6);
    s += `</g>`;
    if (boat) s += strokeP(`M${f1(-50 + (t * 30) % 20)} 4h14M${f1(30 + (t * 30) % 20)} 6h12`, PAL.tealLit, 1.6, 'opacity=".7"');
    return place(o, s);
  };

  // ═════════════════════════════ SETS ═════════════════════════════
  const E3 = SETS.e3 = { BOX: {}, at: {} };
  const BOX_IN3 = { x: -400, y: -300, w: 2800, h: 1700 };
  const BOX_FULL = { x: -200, y: -200, w: 2320, h: 1480 };

  // ───────── 1. THE DREAM: a purple, crooked Benny's workshop ─────────
  // A tall, shadowy, desaturated-purple version of Benny's workshop (the woven slat wall and lashed bean poles of
  // Ep2's workshop, leaning), with three crooked shelf towers whose top boards are the Coin Crows' perches, ledgers
  // and coin sacks everywhere, a crooked oval window with a cold moon, a hanging lamp over Benny's spot.
  const DP = { deep: '#2f2738', wall: '#4a3d5a', wall2: '#423650', wallLit: '#5d4f70', haze: '#8d7fa2', wood: '#5f4a66', woodLit: '#7a6382', woodDk: '#433348', pole: '#5d6a66', poleDk: '#4a5552', poleLit: '#728079', floor: '#4e3f55', floorLit: '#62506a', floorDk: '#3a2e40', gold: '#b8924a', goldLit: '#d2ad62', goldDk: '#8e6d36', paper: '#a99ab0', paperDk: '#8c7d95', moon: '#e8e0d0', sky: '#5d6680', skyDk: '#454c66' };
  const DREAM = { floor: 900, perch: { L: [430, 604], C: [960, 444], R: [1490, 604] }, benny: [960, 900], window: [1500, 236, 120, 160], lamp: [700, 300] };
  E3.at.dream = { floor: 900, perch: DREAM.perch, benny: DREAM.benny, window: { cx: 1500, cy: 236, rx: 120, ry: 160 }, lamp: DREAM.lamp, text: [960, 140], crowScale: 1.3, bennyScale: .42 };
  E3.BOX.dream = BOX_IN3;
  // a crooked shelf tower: base centre (x, 900), top board y top, width w, lean (deg); its shelves hold ledgers,
  // coin sacks and coin stacks; returns the drawing (jars are live)
  function dreamTower(x, top, w, lean, seed) {
    const r = RR(seed), h = 900 - top;
    let s = `<g transform="rotate(${lean} ${x} 900)">`;
    s += fill(rect(x - w / 2, top, w, h), DP.woodDk) + fill(rect(x - w / 2 + 14, top + 20, w - 28, h - 20), mx(DP.deep, DP.wall, .3));
    // side posts with a lit edge
    s += fill(rect(x - w / 2, top, 18, h), DP.wood) + fill(rect(x - w / 2, top, 6, h), DP.woodLit) + fill(rect(x + w / 2 - 18, top, 18, h), DP.woodDk);
    // shelves every ~120 with clutter
    for (let y = top + 140; y < 880; y += 124) {
      s += fill(rect(x - w / 2, y, w, 14), DP.wood) + fill(rect(x - w / 2, y, w, 4), DP.woodLit) + fill(rect(x - w / 2, y + 14, w, 6), DP.deep, 'opacity=".6"');
      let cx = x - w / 2 + 26;
      while (cx < x + w / 2 - 40) {
        const k = Math.floor(r() * 4), bw = 18 + r() * 22;
        if (k === 0) { // ledgers standing
          const bh = 60 + r() * 40, c = [DP.paperDk, mx(DP.wood, PAL.plum, .4), mx(DP.wall, PAL.slate, .5)][Math.floor(r() * 3)];
          s += fill(rect(cx, y - bh, bw, bh), c) + fill(rect(cx + bw * .6, y - bh, bw * .4, bh), dk(c, .2)) + fill(rect(cx, y - bh + 10, bw, 4), DP.gold, 'opacity=".7"');
        } else if (k === 1) { // a coin sack
          const sw = 50 + r() * 20, sh = 54 + r() * 14;
          s += fill(`M${cx} ${y}Q${cx - 4} ${y - sh * .6} ${cx + sw * .3} ${y - sh}L${cx + sw * .7} ${y - sh}Q${cx + sw + 4} ${y - sh * .6} ${cx + sw} ${y}Z`, DP.paperDk) + fill(`M${cx + sw * .5} ${y}Q${cx + sw * .9} ${y - sh * .5} ${cx + sw * .7} ${y - sh}Q${cx + sw + 4} ${y - sh * .6} ${cx + sw} ${y}Z`, dk(DP.paperDk, .22)) + fill(rect(cx + sw * .28, y - sh - 6, sw * .44, 8), DP.woodDk) + circ(cx + sw * .5, y - sh * .45, 9, DP.gold) + circ(cx + sw * .5, y - sh * .45, 5, DP.goldDk);
          cx += sw - bw;
        } else if (k === 2) { // coin stack
          const n = 3 + Math.floor(r() * 5);
          for (let i = 0; i < n; i++) s += ell(cx + 16, y - 5 - i * 7, 16, 5, i % 2 ? DP.gold : DP.goldDk) + fill(rect(cx, y - 5 - i * 7, 32, 3), DP.goldDk, 'opacity=".6"');
          s += ell(cx + 16, y - 5 - (n - 1) * 7 - 2, 15, 4.4, DP.goldLit);
          cx += 14;
        } else { // a gap: left for live jars or a tipped ledger
          if (r() > .5) s += `<g transform="rotate(-24 ${cx} ${y})">${fill(rect(cx, y - 70, 20, 70), DP.paper)}${fill(rect(cx + 12, y - 70, 8, 70), DP.paperDk)}</g>`;
        }
        cx += bw + 6 + r() * 8;
      }
    }
    // the top board: the perch (wider, with a lit edge and two brackets)
    s += fill(rect(x - w / 2 - 30, top - 6, w + 60, 22), DP.wood) + fill(rect(x - w / 2 - 30, top - 6, w + 60, 6), DP.woodLit) + fill(rect(x - w / 2 - 30, top + 16, w + 60, 8), DP.deep, 'opacity=".6"');
    s += fill(`M${x - w / 2} ${top + 16}l-24 0l24 36Z M${x + w / 2} ${top + 16}l24 0l-24 36Z`, DP.woodDk);
    return s + `</g>`;
  }
  E3.dreamBack = () => {
    let s = fill(rect(-400, -300, 2800, 1700), DP.deep);
    // the woven slat wall, skewed (crooked), in two purple tones with lit and dark seams
    let a = '', b = '', hi = '', gp = '';
    for (let y = -300, i = 0; y < 900; y += 56, i++) { const d = rect(-400, y + 3, 2800, 50); if (i % 2) a += d; else b += d; hi += rect(-400, y + 6, 2800, 6); gp += rect(-400, y + 46, 2800, 7); }
    let wall = fill(a, DP.wall) + fill(b, DP.wall2) + fill(hi, DP.wallLit, 'opacity=".4"') + fill(gp, DP.deep, 'opacity=".6"') + pat(rect(-400, -300, 2800, 1200), 'weave', 'd', .08);
    s += `<g transform="skewY(-4) translate(0 60)">${wall}</g>`;
    // crooked bean poles with lashings, each leaning its own way
    const r = RR(303);
    for (let x = -330, i = 0; x < 2400; x += 210, i++) {
      const lean = (r() - .5) * 12;
      let p = fill(rect(x - 16, -320, 32, 1240), DP.pole) + fill(rect(x + 3, -320, 13, 1240), DP.poleDk) + fill(rect(x - 12, -320, 5, 1240), DP.poleLit, 'opacity=".6"');
      let lash = '';
      for (let y = -260 + (i % 2) * 60; y < 880; y += 120) lash += `M${x - 18} ${y}L${x + 18} ${y + 12}M${x - 18} ${y + 12}L${x + 18} ${y}`;
      p += strokeP(lash, DP.goldDk, 4, 'opacity=".7"');
      s += `<g transform="rotate(${f2(lean)} ${x} 900)">${p}</g>`;
    }
    // the crooked oval window: cold night sky, a moon, stars, a skewed frame
    const [wx, wy, wrx, wry] = DREAM.window;
    s += `<g transform="rotate(9 ${wx} ${wy})">`;
    s += ell(wx, wy, wrx + 30, wry + 30, DP.woodDk) + ell(wx, wy, wrx + 24, wry + 24, DP.wood) + lune(wx, wy, wrx + 24, wry + 24, 170, 270, DP.woodLit);
    s += clipG(`M${wx - wrx} ${wy}a${wrx} ${wry} 0 1 0 ${wrx * 2} 0a${wrx} ${wry} 0 1 0 ${-wrx * 2} 0Z`, fill(rect(wx - wrx, wy - wry, wrx * 2, wry * 2), DP.skyDk) + fill(rect(wx - wrx, wy + 20, wrx * 2, wry), DP.sky) +
      circ(wx + 30, wy - 50, 46, DP.moon) + circ(wx + 50, wy - 62, 40, DP.skyDk) + [[-60, -90], [-80, 10], [40, 60], [-20, 100], [70, 20]].map(([dx, dy], i) => star4(wx + dx, wy + dy, 6 + i % 2 * 3, DP.moon, .8)).join('') +
      fill(`M${wx - wrx} ${wy + 110}Q${wx} ${wy + 70} ${wx + wrx} ${wy + 100}V${wy + wry}H${wx - wrx}Z`, DP.deep));
    s += ln(wx, wy - wry, wx, wy + wry, DP.woodDk, 10) + ln(wx - wrx, wy, wx + wrx, wy, DP.woodDk, 10) + `</g>`;
    // cold light falling from the window across the floor
    s += fill(`M${wx - 90} ${wy + 40}L${wx + 60} ${wy + 120}L${wx - 360} 1000L${wx - 760} 980Z`, DP.haze, 'opacity=".12"');
    // the floor: crooked planks converging on the vanishing point, a darker rim
    s += fill(rect(-400, 880, 2800, 520), DP.floor) + fill(rect(-400, 880, 2800, 10), DP.floorDk);
    let pl = '';
    for (let i = -12; i <= 12; i++) pl += `M${960 + i * 22} 880L${960 + i * 260} 1400`;
    s += strokeP(pl, DP.floorDk, 4, 'opacity=".7"') + strokeP('M-400 960H2400M-400 1080H2400M-400 1240H2400', DP.floorDk, 3, 'opacity=".5"');
    s += fill(`M${960 - 700} 1400L${960 - 120} 880L${960 + 120} 880L${960 + 700} 1400Z`, DP.floorLit, 'opacity=".25"');
    // the shelf towers (perches), behind Benny
    s += dreamTower(430, DREAM.perch.L[1], 300, -5, 11) + dreamTower(1490, DREAM.perch.R[1], 300, 4, 23) + dreamTower(960, DREAM.perch.C[1], 340, -2, 37);
    // a giant ledger lying open on the floor (left) and coin heaps
    s += `<g transform="translate(170 960) rotate(-6)">` + fill('M-170 10L-160 -60L0 -44L160 -60L170 10L0 24Z', DP.woodDk) + fill('M-156 -2L-148 -66L-4 -52L-4 12Z', DP.paper) + fill('M4 -52L148 -66L156 -2L4 12Z', mx(DP.paper, DP.moon, .25)) + strokeP('M-130 -48L-24 -38M-132 -34L-24 -24M-134 -20L-24 -10M24 -38L130 -48M24 -24L132 -34M24 -10L134 -20', DP.paperDk, 3) + txt(-78, -4, '47', 22, DP.goldDk, { font: 'Caveat', weight: 700 }) + `</g>`;
    [[1780, 920, 1.2], [1640, 950, .8], [260, 990, .9]].forEach(([x, y, k]) => { let h = ''; const rr2 = RR(x); for (let i = 0; i < 16; i++) { const a = rr2() * Math.PI, d = rr2() * 60 * k; h += ell(x + Math.cos(a) * d * 1.6, y - Math.sin(a) * d * .5, 16 * k, 5 * k, i % 3 ? DP.gold : DP.goldDk); } s += h + ell(x, y - 10 * k, 20 * k, 6 * k, DP.goldLit); });
    // vignette: the edges sink into deep purple
    s += `<defs>${rgrad('e3DrV', [[0, DP.deep, 0], [.6, DP.deep, 0], [1, DP.deep, .85]], ' cx=".5" cy=".55" r=".75"')}</defs>` + fill(rect(-400, -300, 2800, 1700), 'url(#e3DrV)');
    return STYLE.paint(s, 'bloom');
  };
  E3.dreamFront = () => {
    let s = '';
    // left: a crooked post with dangling tools in silhouette
    s += `<g transform="rotate(6 -120 1400)">` + fill(rect(-200, -300, 120, 1700), DP.deep) + fill(rect(-100, -300, 20, 1700), DP.woodDk) + `</g>`;
    [[-60, 120, 140, 'wrench'], [10, 70, 210, 'hammer'], [-30, 230, 120, 'saw']].forEach(([x, y, len, k]) => {
      s += ln(x, -300, x, y, DP.deep, 4);
      if (k === 'wrench') s += `<g transform="translate(${x} ${y}) rotate(8)">${fill(rect(-8, 0, 16, len), DP.deep)}${fill(`M-22 ${len}a22 22 0 1 0 44 0l-10 0l0 16l-24 0l0 -16Z`, DP.deep)}</g>`;
      if (k === 'hammer') s += `<g transform="translate(${x} ${y}) rotate(-6)">${fill(rect(-7, 0, 14, len), DP.deep)}${fill(rect(-40, len - 10, 80, 34), DP.deep)}</g>`;
      if (k === 'saw') s += `<g transform="translate(${x} ${y}) rotate(4)">${fill(`M-10 0h20v30l40 ${len}l-80 0l20 ${-len}Z`, DP.deep)}</g>`;
    });
    // right: a towering coin heap and a tipped ledger, in near-black purple
    s += fill('M1700 1400C1720 1180 1800 1080 1960 1040C2120 1060 2260 1160 2400 1300V1400Z', DP.deep);
    const r = RR(77);
    for (let i = 0; i < 18; i++) { const x = 1760 + r() * 600, y = 1100 + r() * 260; s += ell(x, y, 28, 9, DP.goldDk, 'opacity=".55"') + ell(x, y - 2, 24, 6, DP.gold, 'opacity=".35"'); }
    s += `<g transform="translate(1660 1290) rotate(14)">${fill(rect(-90, -150, 180, 150), DP.deep)}${fill(rect(-90, -150, 180, 12), DP.woodDk)}</g>`;
    // bean leaves hanging into the top corners
    const leafD = 'M0 0C-30 -10 -46 -46 -30 -70C-18 -86 -4 -80 0 -66C4 -80 18 -86 30 -70C46 -46 30 -10 0 0Z';
    [[60, -150, 2.2, 160], [260, -230, 1.6, 200], [1720, -200, 2, 170], [1960, -120, 2.4, 210]].forEach(([x, y, k, rot]) => s += G(x, y, k, rot, fill(leafD, DP.deep) + strokeP('M0 -4V-64', DP.woodDk, 3)));
    return STYLE.paint(s, 'soft');
  };
  // live: the lamp swings (and its light pool follows), dust drifts, jars jump and a screw spins off the top shelf
  // o: rattle 0..1 (jars jump, the whole room trembles a touch), screw 0..1 (the screw's fall: 0 on the shelf, 1 on
  //    the floor), lamp (swing amplitude, default 1), shimmer (purple shimmer at the frame edges, default .5)
  const DREAM_JARS = [[330, 604 - 0, 0], [520, 604, 1], [1390, 604, 2], [1590, 604, 3], [870, 444, 4], [1060, 444, 5]];
  E3.dreamLive = (t, o = {}) => {
    const rat = clamp(o.rattle || 0), sw = Math.sin(t * .9) * 6 * (o.lamp === undefined ? 1 : o.lamp) + rat * Math.sin(t * 31) * 4;
    const [lx, ly] = DREAM.lamp;
    let s = '';
    // the lamp pool on the floor (Benny's spot) and the lamp itself
    const px = 960 + sw * 6;
    s += ell(px, 905, 230, 46, '#e9c98a', 'opacity=".12"') + ell(px, 905, 140, 28, '#f2dca4', 'opacity=".14"');
    s += `<g transform="rotate(${f2(sw)} ${lx} -300)">` + ln(lx, -300, lx, ly - 40, DP.deep, 4) + fill(`M${lx - 46} ${ly}L${lx - 22} ${ly - 44}H${lx + 22}L${lx + 46} ${ly}Z`, DP.woodDk) + fill(`M${lx + 6} ${ly - 44}H${lx + 22}L${lx + 46} ${ly}H${lx + 14}Z`, DP.deep) + ell(lx, ly + 2, 20, 9, '#f2dca4') + circ(lx, ly + 6, 60, 'url(#stGlow)', 'opacity=".5"') + `</g>`;
    // jars on the top boards (jump with the rattle)
    DREAM_JARS.forEach(([x, y, i]) => {
      const hop = rat * Math.abs(Math.sin(t * 22 + i * 1.7)) * 16, rot = rat * Math.sin(t * 17 + i) * 10;
      const c = [DP.gold, PAL.slateLit, DP.paper, mx(PAL.plum, DP.haze, .4), DP.goldDk, PAL.tealDk][i];
      s += `<g transform="translate(${x} ${f1(y - 6 - hop)}) rotate(${f2(rot)})">` + fill('M-14 0V-34H14V0Z', mx(DP.haze, PAL.tealLit, .2), 'opacity=".8"') + fill('M-12 0V-18H12V0Z', c) + fill('M4 0V-18H12V0Z', dk(c, .2)) + fill('M-16 -40H16V-32H-16Z', DP.woodDk) + fill('M-10 -30V-6', DP.moon) + `</g>`;
    });
    // the screw: rests on the top-centre board's edge, then spins off and falls to the floor
    const sc = clamp(o.screw || 0), sx = 1150 + sc * 60, sy = lerp(444 - 8, 896, Ease.in ? Ease.in(sc) : sc * sc), srot = sc * 900;
    s += `<g transform="translate(${f1(sx)} ${f1(sy)}) rotate(${f1(srot)})">` + fill('M-3 -10H3L2 8L0 12L-2 8Z', PAL.greyL) + fill('M0 -10H3L2 8L0 12Z', PAL.grey) + fill('M-7 -14H7V-9H-7Z', PAL.greyL) + `</g>`;
    // dust motes
    for (let i = 0; i < 18; i++) { const ph = (t * .05 + hash(i * 3.1)) % 1, x = 300 + hash(i * 1.7) * 1400 + Math.sin(t * .6 + i) * 30, y = lerp(1000, 100, ph); s += circ(x, y, 2 + hash(i) * 2.5, DP.moon, `opacity="${f2(.35 * Math.sin(ph * Math.PI))}"`); }
    // a slow purple shimmer at the edges (the dream breathing)
    const sh = (o.shimmer === undefined ? .5 : o.shimmer) * (.6 + .4 * Math.sin(t * 1.3));
    s += fill('M-400 -300H2400V1400H-400Z M-100 0V1080H2020V0Z', '#6a4f86', `fill-rule="evenodd" opacity="${f2(.18 * sh)}"`);
    if (rat > 0) s = `<g transform="translate(${f1(Math.sin(t * 47) * 5 * rat)} ${f1(Math.cos(t * 39) * 4 * rat)})">${s}</g>`;
    return s;
  };

  // ───────── 2. BENNY'S STUMP + MOAT (dressing for the Old Oak meadow) ─────────
  // Drawn in oak_tree world coordinates (the Ep2 teaser's layout): stump centre x 1270, top face y 800 (230 wide,
  // 130 tall), a ring of dew-water dug all round it (outer ellipse cx 1270 cy 944 rx 300 ry 54; the stump stands on a
  // grass island rx 196 ry 30), roots and a spill of dug earth. Place between oak_tree and the characters.
  E3.BOX.stump = { x: 900, y: 690, w: 760, h: 340 };
  E3.at.stump = { seat: [1270, 806], top: 800, x: 1270, moat: { cx: 1270, cy: 944, rx: 300, ry: 54, irx: 196, iry: 30 }, beetle: { y: 966, x0: 1040, x1: 1500 }, coins: [1200, 1340, 804] };
  E3.stump = (o = {}) => {
    const ev = !!o.evening, X = 1270, T = 800;
    const grass = ev ? mx(PAL.sage, PAL.ochre, .32) : mx(PAL.sageLit, PAL.sage, .5), grassDk = ev ? mx(PAL.sageDk, PAL.ochreDk, .3) : PAL.sageDk;
    const water = ev ? mx(PAL.teal, PAL.coral, .2) : PAL.teal, waterLit = ev ? mx(PAL.tealLit, PAL.honeyLit, .4) : PAL.tealLit, waterDk = ev ? mx(PAL.tealDk, PAL.plumDk, .2) : PAL.tealDk;
    const bark = ev ? mx(PAL.wood, PAL.coralDk, .15) : PAL.wood;
    let s = '';
    // dug earth bank around the moat, then the water ring (flat bands: dark far edge, mid, lit near band)
    s += ell(X, 948, 322, 66, mx(PAL.wood, PAL.bark, .5)) + ell(X, 944, 312, 58, PAL.woodDk);
    s += ell(X, 944, 300, 54, waterDk) + ell(X, 948, 292, 48, water) + fill(`M${X - 286} 956Q${X} 1010 ${X + 286} 956Q${X} 998 ${X - 286} 956Z`, waterLit, 'opacity=".7"');
    // reflections of the stump in the water (a darker band under the island)
    s += ell(X, 962, 150, 18, waterDk, 'opacity=".45"');
    // the island
    s += ell(X, 940, 196, 30, grassDk) + ell(X, 936, 192, 27, grass) + lune(X, 936, 192, 27, 170, 290, lit(grass, .14));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (.08 + i * .105), x = X + Math.cos(a) * 180, y = 940 + Math.sin(a) * 24; s += GEO.tuft(x, y, .5, { col: i % 2 ? grass : grassDk }); }
    // roots spreading onto the island
    [[-1, 1], [1, 1], [-.5, 1.1], [.6, 1.15]].forEach(([dx, k]) => { const x0 = X + dx * 100, d = `M${x0 - 16} 920Q${x0 + dx * 30} 934 ${x0 + dx * 70} 946L${x0 + dx * 76} 940Q${x0 + dx * 30} 922 ${x0 + 14} 906Z`; s += fill(d, dk(bark, .14)) + split(d, `M${x0 - 40} 930H${x0 + 90}V960H${x0 - 40}Z`, dk(bark, .3)); });
    // the stump: bark sides in vertical planes, then the top face with growth rings
    const W = 230, H = 130, x0 = X - W / 2, x1 = X + W / 2;
    const side = `M${x0} ${T}C${x0 - 4} ${T + 50} ${x0 - 10} ${T + 100} ${x0 - 18} ${T + H}Q${X} ${T + H + 26} ${x1 + 18} ${T + H}C${x1 + 10} ${T + 100} ${x1 + 4} ${T + 50} ${x1} ${T}Z`;
    s += fill(side, bark) + split(side, `M${X + 30} ${T - 10}H${x1 + 40}V${T + H + 40}H${X + 40}Z`, dk(bark, .2)) + split(side, `M${x0 - 30} ${T - 10}H${x0 + 40}V${T + H + 40}H${x0 - 30}Z`, lit(bark, .14));
    let fur = '';
    for (let i = 0; i < 12; i++) { const x = x0 + 10 + i * 19, w = 3 + (i % 3); fur += `M${x} ${T + 18 + (i % 4) * 6}C${x - 2} ${T + 60} ${x - 4} ${T + 90} ${x - 6 + (i - 6) * 1.2} ${T + H + 4}`; }
    s += strokeP(fur, dk(bark, .32), 3, 'opacity=".6"');
    s += fill(`M${x0 + 30} ${T + 50}q8 -14 16 0q-8 8 -16 0Z`, dk(bark, .4)) + ell(x0 + 38, T + 50, 4, 3, PAL.barkDk);
    // top face: cream heartwood with rings, a lit bark rim
    s += ell(X, T, W / 2 + 4, 26, dk(bark, .1)) + ell(X, T - 1, W / 2, 23, mx(PAL.honeyLit, PAL.woodLit, .35)) + lune(X, T - 1, W / 2, 23, 300, 120, mx(PAL.ochreLit, PAL.woodLit, .5));
    for (let i = 1; i <= 5; i++) s += `<ellipse cx="${X + i * 2}" cy="${T - 1}" rx="${f1(W / 2 - i * 19)}" ry="${f1(23 - i * 3.9)}" fill="none" stroke="${mx(PAL.ochre, PAL.wood, .4)}" stroke-width="2" opacity=".55"/>`;
    s += strokeP(`M${X + 6} ${T - 2}L${X + 60} ${T + 8}`, mx(PAL.ochre, PAL.wood, .6), 2, 'opacity=".6"');
    // moss tufts on the stump's rim, a mushroom at the foot
    s += fill(`M${x0 - 2} ${T + 4}q20 -10 40 2q-20 10 -40 -2Z`, PAL.moss) + fill(`M${x1 - 30} ${T + 6}q18 -8 32 0q-14 8 -32 0Z`, PAL.mossDk);
    s += `<g transform="translate(${x1 + 6} 932)">` + fill('M-3 0V-14H3V0Z', PAL.paper2) + fill('M-12 -12Q0 -28 12 -12Z', PAL.coral) + fill('M0 -20Q8 -18 12 -12H0Z', PAL.coralDk) + circ(-4, -16, 2, PAL.milk) + `</g>`;
    return STYLE.paint(s, 'paint');
  };
  // live: glints sliding round the moat, a slow ripple ring, dew sparkles on the island grass
  E3.stumpLive = (t, o = {}) => {
    const X = 1270; let s = '';
    for (let i = 0; i < 5; i++) { const a = t * .35 + i * 1.26, x = X + Math.cos(a) * 250, y = 948 + Math.sin(a) * 40; if (Math.sin(a) > -.2) s += strokeP(`M${f1(x - 14)} ${f1(y)}h28`, PAL.milk, 3, `opacity="${f2(.5 * (Math.sin(a) + .2))}"`); }
    const rp = (t * .4) % 1; s += `<ellipse cx="${X - 200}" cy="962" rx="${f1(10 + rp * 40)}" ry="${f1(3 + rp * 9)}" fill="none" stroke="${PAL.milk}" stroke-width="2" opacity="${f2(.6 * (1 - rp))}"/>`;
    for (let i = 0; i < 6; i++) { const k = Math.max(0, Math.sin(t * 1.4 + i * 2.1)); if (k > .5) s += star4(X - 170 + i * 66, 930 + (i % 2) * 10, 4 + 5 * k, PAL.milk, .8 * k); }
    return s;
  };

  // ───────── 3. SAMMY'S NEST (close-up on the Old Oak branch; frosty dawn) ─────────
  // A thick oak branch crosses the frame; Sammy's woven nest sits on it, lined with moss and a wisp of red yarn.
  // Behind: the Old Oak's crown in big leaf clusters and a dawn sky. o.frost (default 1): rime on every top edge, a
  // pink-gold cold dawn; frost 0 is an ordinary morning (recurring set).
  // Landmarks (BOX_FULL, k 1.2): nest centre (960,720), rim top y 698 (x 750..1170); Sammy sits in it at (960,770)
  // (feet hidden by e3_nest_front); branch top line y ~770 at x 960; sky text area x 260..1660 y 80..300.
  E3.BOX.nest = BOX_FULL;
  E3.at.nest = { nest: [960, 720], rim: 698, sammy: [960, 770], rimX: [790, 1130], text: [960, 190] };
  const FROST = '#eef2ef', FROST2 = '#d9e4e4';
  function rime(d, k, op = .9) { return k > 0 ? `<g opacity="${f2(op * k)}">${clipG(d, `<path d="${d}" transform="translate(0 7)" fill="none" stroke="${FROST}" stroke-width="16"/>`)}</g>` : ''; }
  function oakLeafCluster(x, y, k, rot, col, frost, seed) {
    const r = RR(seed); let s = '';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + r(), d = 26 + r() * 30, lx = x + Math.cos(a) * d * k, ly = y + Math.sin(a) * d * .7 * k, lr = rot + a * 57 + 90;
      const c = mx(i % 2 ? col : dk(col, .12), '#dfe6e4', .42 * frost);
      s += GEO.leaf(lx, ly, k * (1 + r() * .3), lr, c);
      if (frost && i % 3 === 0) s += star4(lx - 4 * k, ly - 6 * k, 5 * k, PAL.milk, .8);
    }
    return s;
  }
  E3.nestBack = (o = {}) => {
    const fr = o.frost === undefined ? 1 : o.frost;
    let s = `<defs>${lgrad('e3NsSky', fr ? [[0, '#aebfd0'], [.4, '#dcd2d4'], [.66, '#f2d3c0'], [1, '#f7e0bc']] : [[0, '#bcd5d2'], [.6, '#e3e6d6'], [1, '#f5e6c8']])}</defs>`;
    s += fill(rect(-200, -200, 2320, 1480), 'url(#e3NsSky)');
    // a low sun (warm disc, soft halo), peeking between the far canopy masses
    s += circ(1560, 330, 300, '#fbe3c4', 'opacity=".4"') + circ(1560, 330, 170, '#fdeed6', 'opacity=".55"') + circ(1560, 330, 74, '#fff7e8');
    // far canopy masses (hazed)
    const far = c => mx(c, fr ? '#cfd8da' : '#d3e6ea', .55);
    [[-100, 360, 260], [300, 300, 300], [760, 340, 240], [1180, 330, 260], [1880, 400, 300], [2160, 420, 240]].forEach(([x, y, r2], i) => { s += circ(x, y, r2, far(i % 2 ? PAL.sage : PAL.sageDk)); if (fr) s += lune(x, y, r2, r2, 190, 340, FROST2, 'opacity=".55"'); });
    s += fill(rect(-200, 380, 2320, 900), far(PAL.sageDk));
    // the trunk side rising at the left, bark planes, rime along its lit edge
    const trunk = 'M-200 -200H260C230 200 240 600 300 1280H-200Z';
    s += fill(trunk, mx(PAL.wood, PAL.bark, .5)) + split(trunk, 'M120 -200H300V1280H160Z', dk(mx(PAL.wood, PAL.bark, .5), .2)) + strokeP('M60 -200C40 200 50 700 90 1280M170 -200C150 300 160 800 200 1280', PAL.barkDk, 5, 'opacity=".5"');
    if (fr) s += strokeP('M250 -200C222 200 232 600 292 1280', FROST, 8, 'opacity=".7"');
    // mid leaf clusters (with frost tips)
    const R1 = RR(91);
    for (let i = 0; i < 14; i++) { let x = 300 + R1() * 1700, y = 60 + R1() * 440; if (Math.hypot(x - 1560, y - 330) < 200) x -= 360; s += oakLeafCluster(x, y, 1.4 + R1() * .6, R1() * 40 - 20, i % 2 ? PAL.sage : PAL.moss, fr, 100 + i); }
    // the branch: thick, from the trunk across the frame, with a twig up to the right
    const br = 'M200 700C500 690 800 730 1100 770C1400 810 1700 800 2120 760V880C1700 900 1400 900 1100 870C800 840 500 820 200 840Z';
    const bc = mx(PAL.wood, PAL.bark, .42);
    s += fill(br, bc) + split(br, 'M200 800C600 800 1000 830 1400 860C1700 870 1900 850 2120 830V900H200Z', dk(bc, .2)) + strokeP('M300 740C600 740 900 770 1200 806C1500 840 1800 830 2100 800', lit(bc, .12), 4, 'opacity=".6"');
    s += strokeP('M500 760q60 10 120 4M1300 840q50 6 100 0M1650 840q40 4 80 -2M260 790q90 6 170 2M700 806q80 10 150 14M1180 850q90 12 160 8M1500 868q90 4 170 -4M1820 852q80 -4 150 -12', PAL.barkDk, 3, 'opacity=".5"');
    s += ell(780, 790, 26, 12, dk(bc, .3)) + ell(778, 788, 16, 7, PAL.barkDk) + ell(1460, 850, 20, 9, dk(bc, .3));
    s += rime(br, fr);
    const tw = 'M1580 800C1620 700 1680 620 1760 560L1772 572C1700 632 1646 710 1606 806Z';
    s += fill(tw, bc) + rime(tw, fr, .7) + oakLeafCluster(1770, 540, 1.6, 10, PAL.moss, fr, 9) + GEO.acorn(1720, 610, .6, { col: PAL.ochre, cap: PAL.woodDk });
    // the nest (back half): woven twigs, lined with moss and a wisp of red yarn
    s += nestBowl(fr, 'back');
    return STYLE.paint(s, 'paint');
  };
  function nestBowl(fr, part) {
    const X = 960, Y = 720;
    let s = '';
    if (part === 'back') {
      s += ell(X, Y - 20, 206, 54, PAL.woodDk) + ell(X, Y - 18, 180, 40, mx(PAL.moss, PAL.bark, .4)) + ell(X, Y - 14, 166, 30, PAL.mossDk) + pat(`M${X - 166} ${Y - 14}a166 30 0 1 0 332 0a166 30 0 1 0 -332 0Z`, 'dots', 'l', .14);
      let tw = '';
      for (let i = 0; i < 30; i++) { const a = Math.PI + (i / 29) * Math.PI, x = X + Math.cos(a) * 196, y = Y - 20 + Math.sin(a) * 50; tw += `M${f1(x - 34)} ${f1(y + 6 - i % 3 * 3)}Q${f1(x)} ${f1(y - 12)} ${f1(x + 38)} ${f1(y + 2)}`; }
      s += strokeP(tw, PAL.wood, 7) + strokeP(tw, PAL.woodLit, 2.4, 'opacity=".7" transform="translate(-1 -2)"');
      s += strokeP(`M${X - 200} ${Y - 30}l-50 -26M${X + 196} ${Y - 34}l56 -30M${X - 120} ${Y - 64}l-24 -30M${X + 90} ${Y - 66}l30 -34`, PAL.wood, 5);
      s += strokeP(`M${X - 60} ${Y - 26}q30 -10 60 -2q24 6 44 -4`, PAL.verm, 4, 'opacity=".8"');
      if (fr) s += strokeP(`M${X - 196} ${Y - 26}Q${X} ${Y - 92} ${X + 196} ${Y - 26}`, FROST, 6, 'opacity=".7"');
    } else {
      // front half of the bowl: rows of woven twigs, bulging, the rim in front of Sammy
      const front = `M${X - 210} ${Y - 22}Q${X} ${Y + 26} ${X + 210} ${Y - 22}Q${X + 206} ${Y + 64} ${X + 140} ${Y + 92}Q${X} ${Y + 124} ${X - 140} ${Y + 92}Q${X - 206} ${Y + 64} ${X - 210} ${Y - 22}Z`;
      s += fill(front, PAL.wood) + split(front, `M${X + 40} ${Y - 40}H${X + 200}V${Y + 100}H${X + 60}Z`, PAL.woodDk) + split(front, `M${X - 200} ${Y - 40}H${X - 80}V${Y + 100}H${X - 200}Z`, PAL.woodLit);
      // a messy weave: crisscrossing twigs in several browns and straw, clipped to the bowl
      const rt = RR(512); let tw = ['', '', '', ''];
      for (let i = 0; i < 90; i++) { const x = X - 230 + rt() * 460, y = Y - 20 + rt() * 140, a = (rt() - .5) * .9, L = 50 + rt() * 70; tw[i % 4] += `M${f1(x - Math.cos(a) * L / 2)} ${f1(y - Math.sin(a) * L / 2)}Q${f1(x)} ${f1(y - 6 + rt() * 12)} ${f1(x + Math.cos(a) * L / 2)} ${f1(y + Math.sin(a) * L / 2)}`; }
      s += clipG(front, strokeP(tw[0], PAL.woodDk, 6) + strokeP(tw[1], PAL.wood, 5) + strokeP(tw[2], PAL.woodLit, 3.5) + strokeP(tw[3], mx(PAL.ochre, PAL.woodLit, .5), 3) + fill(`M${X + 60} ${Y - 40}H${X + 240}V${Y + 140}H${X + 40}Z`, PAL.barkDk, 'opacity=".25"'));
      // stray twigs poking out
      s += strokeP(`M${X - 206} ${Y - 18}l-48 -18M${X + 204} ${Y - 14}l54 -22M${X + 180} ${Y + 50}l46 12M${X - 170} ${Y + 62}l-42 14M${X - 60} ${Y + 112}l-20 26M${X + 70} ${Y + 110}l26 24`, PAL.wood, 5);
      s += strokeP(`M${X - 120} ${Y + 40}q40 10 90 4`, PAL.verm, 3, 'opacity=".55"');
      if (fr) s += strokeP(`M${X - 210} ${Y - 22}Q${X} ${Y + 26} ${X + 210} ${Y - 22}`, FROST, 7, 'opacity=".8"') + strokeP(`M${X - 230} ${Y - 34}l-18 -6M${X + 226} ${Y - 26}l22 -8`, FROST, 4, 'opacity=".8"');
    }
    return s;
  }
  E3.nestFront = (o = {}) => STYLE.paint(nestBowl(o.frost === undefined ? 1 : o.frost, 'front'), 'paint');
  // live: frost glints twinkle, motes of frost drift in the low sun, sun rays breathe; o.gust 0..1 sends loose leaves
  // and frost dust across the frame (e04 / e09)
  E3.nestLive = (t, o = {}) => {
    const fr = o.frost === undefined ? 1 : o.frost; let s = '';
    const k = .5 + .5 * Math.sin(t * .7);
    s += `<g opacity="${f2(.05 + .03 * k)}">` + [0, 1, 2, 3, 4].map(i => fill(`M1560 330L${f1(200 + i * 300)} 1280L${f1(380 + i * 300)} 1280Z`, '#fff3d8')).join('') + `</g>`;
    if (fr) for (let i = 0; i < 16; i++) { const kk = Math.max(0, Math.sin(t * 1.3 + i * 1.9)); if (kk > .45) s += star4(260 + hash(i * 4.1) * 1600, 120 + hash(i * 2.3) * 760, 4 + 7 * kk, PAL.milk, .85 * kk); }
    for (let i = 0; i < 14; i++) { const ph = (t * .04 + hash(i * 1.9)) % 1; s += circ(200 + hash(i * 3.7) * 1700 + Math.sin(t * .5 + i) * 30, lerp(-50, 1150, ph), 2 + hash(i) * 2, PAL.milk, `opacity="${f2(.5 * Math.sin(ph * Math.PI))}"`); }
    const g = clamp(o.gust || 0);
    if (g > 0) for (let i = 0; i < 9; i++) { const ph = (t * .9 + i / 9) % 1, x = lerp(-150, 2100, ph), y = 200 + hash(i * 5.3) * 600 + Math.sin(ph * 9 + i) * 60; s += `<g opacity="${f2(g)}">` + GEO.leaf(x, y, 1.1, ph * 720 + i * 40, i % 2 ? PAL.ochre : PAL.sage) + `</g>`; }
    return s;
  };

  // ───────── 4. FROSTY DAWN versions of the square and the Old Oak (recurring: Ep4 opens in the cold) ─────────
  // SETS.e3.frosty(fn, o) draws any plate function through a cool-dawn grade and lays a frosted haze over the ground:
  // o.ground (y of the ground line for the rime band; default 860), o.k (0..1 strength). shots_a.js registers
  // sq_back_fr, sq_mid_fr, sq_front_fr, oak_back_fr, oak_tree_fr with the same boxes and scales as the day plates.
  // SETS.e3.frostLive(t, o): twinkles on the frosted ground (o.y0, o.y1, o.x0, o.x1), breath of mist, a low sun glow.
  E3.frosty = (fn, o = {}) => {
    const k = o.k === undefined ? 1 : o.k, id = uid('e3Fr'), gy = o.ground || 860;
    const m = [lerp(1, .8, k), lerp(1, .86, k), lerp(1, .96, k), .12 * k, .135 * k, .16 * k];
    let s = `<defs>${gradeF(id, m)}${lgrad(id + 'g', [[0, FROST, .1 * k], [.25, FROST, .42 * k], [1, FROST, .62 * k]])}</defs><g filter="url(#${id})">${fn()}</g>`;
    if (o.ground !== false) s += fill(rect(-800, gy - 40, 4400, 900), `url(#${id}g)`);
    if (o.haze !== false) s += fill(rect(-800, gy - 260, 4400, 220), '#f4f1ec', `opacity="${f2(.14 * k)}"`);
    return s;
  };
  E3.frostLive = (t, o = {}) => {
    const x0 = o.x0 === undefined ? 0 : o.x0, x1 = o.x1 === undefined ? 1920 : o.x1, y0 = o.y0 === undefined ? 900 : o.y0, y1 = o.y1 === undefined ? 1060 : o.y1;
    let s = '';
    for (let i = 0; i < 22; i++) { const kk = Math.max(0, Math.sin(t * 1.7 + i * 2.3)); if (kk > .55) s += star4(lerp(x0, x1, hash(i * 3.3)), lerp(y0, y1, hash(i * 7.1)), 3 + 6 * kk, PAL.milk, .9 * kk); }
    if (o.sun) s += circ(o.sun[0], o.sun[1], 240, 'url(#stGlow)', 'opacity=".55"');
    return s;
  };

  // ───────── 5. THE KELP BED (the otter's sea, Owl's Deep Dive) ─────────
  // A calm morning sea seen from just above the water: a soft sky, a far headland with a lighthouse-less rocky point
  // and cypress shapes, the sea in flat teal bands, a raft of golden kelp floating on the surface. The otter floats at
  // (960,650) (its water line). BOX_FULL, k 1.2. Text area x 300..1620, y 70..260.
  E3.BOX.kelp = BOX_FULL;
  E3.at.kelp = { otter: [960, 650], text: [960, 160], horizon: 430 };
  E3.kelp = () => {
    let s = `<defs>${lgrad('e3KpSky', [[0, '#b7d0d2'], [.7, '#e6e6d6'], [1, '#f3e4c6']])}</defs>` + fill(rect(-200, -200, 2320, 640), 'url(#e3KpSky)');
    s += GEO.cloud(300, 120, 1.2, { col: PAL.milk }) + GEO.cloud(1400, 80, 1, { col: PAL.milk }) + GEO.cloud(1900, 180, .8, { col: PAL.milk });
    // far headland and rocks
    const hd = 'M1100 430C1200 340 1320 300 1460 310C1600 320 1720 360 1860 330C1960 310 2060 340 2120 360V440H1100Z';
    s += fill(hd, mx(PAL.slateLit, '#d6dedb', .5)) + split(hd, 'M1500 300H2120V440H1600Z', mx(PAL.slate, '#d6dedb', .45));
    [[1380, 312, 30], [1440, 300, 36], [1760, 336, 28], [1820, 326, 34]].forEach(([x, y, h]) => s += fill(`M${x - 12} ${y}Q${x - 14} ${y - h * .6} ${x} ${y - h}Q${x + 14} ${y - h * .6} ${x + 12} ${y}Z`, mx(PAL.mossDk, '#c7d2cf', .45)));
    s += fill('M-200 440C0 400 200 390 380 410C480 420 560 436 600 440Z', mx(PAL.slateLit, '#d6dedb', .62));
    // the sea: flat bands getting deeper toward us, a lit band at the horizon
    s += fill(rect(-200, 430, 2320, 850), PAL.teal) + fill(rect(-200, 430, 2320, 30), mx(PAL.tealLit, PAL.paper, .45)) + fill(rect(-200, 520, 2320, 120), mx(PAL.teal, PAL.tealLit, .35)) + fill(rect(-200, 880, 2320, 400), PAL.tealDk);
    let wv = '';
    const r = RR(41);
    for (let i = 0; i < 70; i++) { const y = 470 + Math.pow(r(), 1.4) * 780, x = -200 + r() * 2320, w = 20 + (y - 430) * .12; wv += `M${f1(x)} ${f1(y)}q${f1(w / 2)} ${f1(-w * .12)} ${f1(w)} 0`; }
    s += strokeP(wv, PAL.tealLit, 3, 'opacity=".55"');
    // kelp raft: golden-olive fronds lying on the surface with round floats
    const kelp = mx(PAL.ochreDk, PAL.mossDk, .45), kelpL = mx(PAL.ochre, PAL.moss, .35), kelpD = mx(PAL.woodDk, PAL.mossDk, .5);
    // the raft lies in two drifts: left-middle and right-front; each frond is a wavy stipe with leafy blades and floats
    const drift = [[180, 640, 520, 160], [1160, 760, 760, 260], [-60, 900, 520, 200]];
    drift.forEach(([dx, dy, dw, dh], di) => {
      s += ell(dx + dw / 2, dy + dh / 2, dw / 2, dh / 2, PAL.tealDk, 'opacity=".35"');
      for (let i = 0; i < 9; i++) {
        const x = dx + r() * dw * .8, y = dy + r() * dh, sc = .55 + (y - 560) / 900, len = (140 + r() * 120) * sc, a = (r() - .5) * 30;
        let g = strokeP(`M0 0q${f1(len * .25)} ${f1(-10 * sc)} ${f1(len * .5)} 0t${f1(len * .5)} 0`, kelpD, 7 * sc);
        for (let j = 0; j < 6; j++) { const bx = j * len / 6 + 10 * sc, up = j % 2 ? -1 : 1, bl = `M${f1(bx)} 0q${f1(10 * sc)} ${f1(up * 22 * sc)} ${f1(34 * sc)} ${f1(up * 16 * sc)}q${f1(-12 * sc)} ${f1(-up * 8 * sc)} ${f1(-34 * sc)} ${f1(-up * 16 * sc)}Z`; g += fill(bl, j % 3 ? kelp : kelpL) + fill(`M${f1(bx)} 0q${f1(10 * sc)} ${f1(up * 22 * sc)} ${f1(34 * sc)} ${f1(up * 16 * sc)}L${f1(bx + 30 * sc)} ${f1(up * 10 * sc)}Z`, kelpD, 'opacity=".5"'); }
        g += ball(len + 6 * sc, 0, 9 * sc, kelpL, .25, .22) + ball(len * .45, -2 * sc, 6 * sc, kelpL, .25, .22);
        s += G(x, y, 1, a, g);
      }
    });
    // a couple of rocks breaking the surface far right
    s += fill('M1700 560C1720 530 1780 520 1820 540C1840 552 1850 560 1850 566H1700Z', PAL.slate) + fill('M1790 528C1820 536 1846 552 1850 566H1800Z', PAL.slateDk) + strokeP('M1690 568h170', PAL.milk, 3, 'opacity=".7"');
    return STYLE.paint(s, 'paint');
  };
  // live: drifting wave ticks, glints, a gull gliding far off
  E3.kelpLive = (t) => {
    let s = '';
    for (let i = 0; i < 20; i++) { const y = 470 + hash(i * 2.9) * 700, x = ((hash(i * 5.1) * 2320 + t * (10 + y * .02)) % 2320) - 200, w = 24 + (y - 430) * .14; s += strokeP(`M${f1(x)} ${f1(y)}q${f1(w / 2)} ${f1(-w * .12)} ${f1(w)} 0`, PAL.milk, 3, `opacity="${f2(.35 + .25 * Math.sin(t * 2 + i))}"`); }
    for (let i = 0; i < 8; i++) { const kk = Math.max(0, Math.sin(t * 2.1 + i * 1.7)); if (kk > .6) s += star4(200 + hash(i * 3.3) * 1500, 450 + hash(i * 1.3) * 60, 4 + 6 * kk, PAL.milk, kk); }
    const gx = ((t * 40) % 2600) - 300, gy = 210 + Math.sin(t * .8) * 20;
    s += strokeP(`M${f1(gx - 26)} ${f1(gy - 4)}q13 -12 26 0q13 -12 26 0`, PAL.slateDk, 4);
    return s;
  };

  // ───────── 6. BENNY'S WORKSHOP CORNER (late afternoon / dusk) ─────────
  // The same room as Ep2's workshop (woven slat wall, lashed sage bean poles, a bean vine, plank floor), seen as a
  // closer corner by day or at dusk: a round window (left) with the meadow outside, the workbench (right) with tools,
  // a shelf of jars, and an empty floor corner (where the forgotten Golden Polishing Cloth lies in the end tag).
  // BOX_IN3, k 1.2. Landmarks: floor y 900; window centre (520,380) r 140, sill y 530; bench top y 640, x 1080..1860;
  // workshop box spot (900,900) (PROP.workBox); the cloth corner (300,912); Benny stands x 700..1300 at y 900.
  E3.BOX.workshop = BOX_IN3;
  E3.at.workshop = { floor: 900, window: [520, 380, 140], sill: 530, bench: { top: 640, x0: 1080, x1: 1860 }, box: [900, 900], cloth: [300, 912], stand: [700, 1300] };
  E3.workshop = (o = {}) => {
    const dusk = !!o.dusk;
    const C = dusk ? { wall: mx(PAL.wood, PAL.plum, .1), wall2: mx(mx(PAL.wood, PAL.woodDk, .35), PAL.plum, .1), sky: ['#e9a77a', '#f2c690', '#f6dcae'], light: '#f6c486', floor: mx(PAL.wood, PAL.coralDk, .1) } : { wall: PAL.wood, wall2: mx(PAL.wood, PAL.woodDk, .35), sky: ['#bcd5d2', '#e3e6d6', '#f5e6c8'], light: '#fff1c8', floor: PAL.wood };
    let s = fill(rect(-400, -300, 2800, 1700), PAL.bark);
    let a = '', b = '', hi = '', gp = '';
    for (let y = -300, i = 0; y < 900; y += 52, i++) { const d = rect(-400, y + 3, 2800, 46); if (i % 2) a += d; else b += d; hi += rect(-400, y + 6, 2800, 7); gp += rect(-400, y + 42, 2800, 7); }
    s += fill(a, C.wall) + fill(b, C.wall2) + fill(hi, PAL.woodLit, 'opacity=".4"') + fill(gp, PAL.woodDk, 'opacity=".55"') + pat(rect(-400, -300, 2800, 1200), 'weave', 'd', .06);
    for (let x = -300, i = 0; x < 2400; x += 230, i++) {
      s += fill(rect(x - 15, -300, 30, 1200), PAL.sage) + fill(rect(x + 2, -300, 13, 1200), PAL.sageDk) + fill(rect(x - 11, -300, 5, 1200), PAL.sageLit, 'opacity=".7"');
      let lash = '';
      for (let y = -260 + (i % 2) * 52; y < 880; y += 104) { s += fill(rect(x - 16, y - 3, 32, 6), PAL.moss); lash += `M${x - 18} ${y + 18}L${x + 18} ${y + 30}M${x - 18} ${y + 30}L${x + 18} ${y + 18}`; }
      s += strokeP(lash, PAL.ochreLit, 3.5);
    }
    // the bean vine
    const vine = 'M-400 90 C0 30 300 170 700 110 C1100 50 1300 190 1700 140 C2000 100 2200 170 2400 130';
    s += strokeP(vine, PAL.mossDk, 11) + strokeP(vine, PAL.moss, 5, 'transform="translate(0 -2)"');
    const beanLeaf = (x, y, k, rot, col) => G(x, y, k, rot, fill('M0 0C-30 -10 -46 -46 -30 -70C-18 -86 -4 -80 0 -66Z', lit(col, .1)) + fill('M0 0C30 -10 46 -46 30 -70C18 -86 4 -80 0 -66Z', dk(col, .16)) + ln(0, -4, 0, -60, dk(col, .3), 2.5));
    [[40, 70, .7, -20], [380, 140, .65, 30], [880, 90, .7, -10], [1180, 120, .6, 40], [1600, 130, .7, -30], [1980, 130, .6, 20]].forEach(([x, y, k, r2], i) => s += beanLeaf(x, y, k, r2, i % 2 ? PAL.moss : PAL.sageDk));
    // the round window with the meadow outside
    const [wx, wy, wr] = [520, 380, 140];
    s += circ(wx, wy, wr + 30, PAL.wood) + lune(wx, wy, wr + 30, wr + 30, 300, 120, PAL.woodDk) + lune(wx, wy, wr + 26, wr + 26, 160, 260, PAL.woodLit);
    const out = `<defs>${lgrad('e3WsSky' + (dusk ? 'D' : ''), C.sky.map((c, i) => [i / 2, c]))}</defs>` + fill(rect(wx - wr, wy - wr, wr * 2, wr * 2), `url(#e3WsSky${dusk ? 'D' : ''})`) +
      (dusk ? circ(wx + 40, wy + 50, 46, '#fbe3b0') + circ(wx + 40, wy + 50, 80, '#fbe3b0', 'opacity=".3"') : GEO.cloud(wx - 50, wy - 70, .5, { col: PAL.milk })) +
      fill(`M${wx - wr} ${wy + 60}Q${wx - 40} ${wy + 20} ${wx + 40} ${wy + 50}T${wx + wr} ${wy + 40}V${wy + wr}H${wx - wr}Z`, dusk ? mx(PAL.sageDk, PAL.coralDk, .3) : PAL.sage) +
      fill(`M${wx - wr} ${wy + 100}Q${wx} ${wy + 70} ${wx + wr} ${wy + 96}V${wy + wr}H${wx - wr}Z`, dusk ? mx(PAL.mossDk, PAL.plumDk, .3) : PAL.moss) +
      G(wx + 70, wy + 64, .5, 0, fill('M-6 0V-60H6V0Z', PAL.bark) + circ(0, -80, 40, dusk ? mx(PAL.mossDk, PAL.coralDk, .2) : PAL.mossDk));
    s += clipG(`M${wx - wr} ${wy}a${wr} ${wr} 0 1 0 ${wr * 2} 0a${wr} ${wr} 0 1 0 ${-wr * 2} 0Z`, out + ln(wx, wy - wr, wx, wy + wr, PAL.woodDk, 8) + ln(wx - wr, wy, wx + wr, wy, PAL.woodDk, 8) + strokeP(`M${wx - wr + 20} ${wy - 40}A${wr - 20} ${wr - 20} 0 0 1 ${wx - 30} ${wy - wr + 20}`, PAL.milk, 5, 'opacity=".35"'));
    s += fill(rect(wx - 160, 530, 320, 26), PAL.wood) + fill(rect(wx - 160, 530, 320, 7), PAL.woodLit) + fill(rect(wx - 160, 550, 320, 6), PAL.woodDk);
    s += G(wx - 90, 530, 1, 0, fill('M-18 0V-34H18V0Z', PAL.coral) + fill('M4 0V-34H18V0Z', PAL.coralDk) + strokeP('M0 -34C-10 -60 -30 -66 -36 -80M0 -34C8 -56 26 -64 30 -76', PAL.moss, 4) + GEO.leaf(-36, -80, .5, -40, PAL.moss) + GEO.leaf(30, -76, .5, 40, PAL.sage));
    // a shelf of jars (centre wall)
    s += fill(rect(820, 430, 300, 14), PAL.woodDk) + fill(rect(820, 430, 300, 5), PAL.woodLit);
    [[850, PAL.grey], [910, PAL.ochre], [970, PAL.wood], [1030, PAL.greyL], [1090, PAL.coralDk]].forEach(([x, c], i) => {
      const y0 = 376 - i % 2 * 8, h = 54 + i % 2 * 8;
      s += fill(rect(x - 20, y0, 40, h), mx(PAL.paper2, PAL.tealLit, .25)) + fill(rect(x - 17, 404, 34, 26), c) + fill(rect(x + 4, 404, 13, 26), dk(c, .15)) + fill(rect(x - 14, y0 + 6, 5, h - 12), PAL.milk, 'opacity=".5"') + fill(rect(x - 22, y0 - 8, 44, 10), PAL.coralDk);
    });
    // workbench (right) with a pegboard of tools above it
    s += fill(rect(1100, 210, 700, 360), mx(PAL.woodLit, PAL.paper2, .3)) + fill(rect(1100, 210, 700, 10), PAL.woodDk) + pat(rect(1100, 220, 700, 350), 'dots', 'd', .12);
    s += G(1180, 300, 1, -8, fill(rect(-8, 0, 16, 140), PAL.wood) + fill(rect(-30, -10, 60, 30), PAL.slate) + fill(rect(4, -10, 26, 30), PAL.slateDk));
    s += G(1300, 260, 1, 4, fill(rect(-7, 0, 14, 150), PAL.slateLit) + fill('M-24 150a24 24 0 1 0 48 0l-10 0l0 18l-28 0l0 -18Z', PAL.slateLit));
    s += G(1420, 260, 1, 0, fill('M-10 0h20v30l46 160l-92 0l26 -160Z', PAL.greyL) + fill(rect(-14, -34, 28, 40), PAL.coral));
    s += G(1560, 290, 1, 6, fill(rect(-6, 0, 12, 120), PAL.wood) + fill('M-6 120h12l-6 30Z', PAL.greyD)) + G(1680, 280, 1, -4, `<circle r="40" fill="none" stroke="${PAL.ochreDk}" stroke-width="9"/>` + `<circle r="40" fill="none" stroke="${PAL.ochre}" stroke-width="4"/>`);
    s += fill(rect(1100, 690, 40, 220), PAL.woodDk) + fill(rect(1800, 690, 40, 220), PAL.woodDk) + fill(rect(1110, 820, 720, 16), PAL.wood);
    s += fill(rect(1060, 640, 820, 34), PAL.woodLit) + fill(rect(1060, 660, 820, 14), PAL.wood) + fill(rect(1060, 640, 820, 5), lit(PAL.woodLit, .2)) + pat(rect(1060, 640, 820, 34), 'hstripes', 'd', .08);
    s += G(1240, 640, 1, 0, fill(rect(-50, -40, 100, 40), PAL.sage) + fill(rect(10, -40, 40, 40), PAL.sageDk)) + G(1500, 640, 1, -10, fill(rect(-60, -10, 120, 10), PAL.woodLit) + fill(rect(-60, -20, 110, 10), PAL.wood)) + G(1700, 640, 1, 0, fill('M-30 0V-50H30V0Z', PAL.slateLit) + fill('M6 0V-50H30V0Z', PAL.slate));
    // planks
    const fy = 880;
    s += fill(rect(-400, fy, 2800, 520), C.floor) + fill(rect(-400, fy, 2800, 8), PAL.woodDk);
    let pl = '', jn = '';
    for (let i = 0; i < 9; i++) { const y = fy + i * 40 + i * i * 4; pl += `M-400 ${y}H2400`; for (let k2 = 0; k2 < 8; k2++) { const x = -400 + ((k2 * 397 + i * 211) % 2800); jn += `M${x} ${y}v${40 + i * 8}`; } if (i % 2) s += fill(rect(-400, y, 2800, 40 + i * 8), PAL.woodLit, 'opacity=".2"'); }
    s += strokeP(pl, PAL.woodDk, 4) + strokeP(jn, PAL.woodDk, 3, 'opacity=".7"');
    // the corner shadow (left), where the cloth lies in the end tag
    s += fill('M-400 -300H120C90 300 110 700 180 1400H-400Z', PAL.barkDk, 'opacity=".35"') + ell(300, 930, 220, 30, PAL.barkDk, 'opacity=".2"');
    // window light falling on the floor
    s += fill(`M${wx - 120} ${wy + 60}L${wx + 120} ${wy + 80}L${wx + 520} 1010L${wx + 140} 1010Z`, C.light, `opacity="${dusk ? .16 : .12}"`);
    // dusk: the whole room drops into warm shade except the light
    if (dusk) s = `<defs>${gradeF('e3WsDk', [.8, .7, .7, .03, .02, .03])}</defs><g filter="url(#e3WsDk)">${s}</g>` + fill(`M${wx - 120} ${wy + 60}L${wx + 120} ${wy + 80}L${wx + 520} 1010L${wx + 140} 1010Z`, '#f6c486', 'opacity=".16"');
    // a gentle desaturation keeps the warm wood inside the colour budget (mean saturation <= .55)
    const sid = uid('e3Ws');
    return `<defs><filter id="${sid}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${dusk ? .8 : .85}"/></filter></defs>` + STYLE.paint(`<g filter="url(#${sid})">${s}</g>`, 'paint');
  };
  // live: dust motes turning in the window light; o.dusk warms the shaft and dims the room a touch at the edges
  E3.workshopLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 16; i++) { const ph = (t * .05 + hash(i * 2.2)) % 1, u = hash(i * 4.4); const x = lerp(420, 900, u) + ph * 200 + Math.sin(t * .7 + i) * 14, y = lerp(470, 980, ph); s += circ(x, y, 1.8 + hash(i) * 2, o.dusk ? '#fbe0b0' : PAL.milk, `opacity="${f2(.55 * Math.sin(ph * Math.PI))}"`); }
    return s;
  };

  // ═════════════════════════════ PROPS ═════════════════════════════
  // All props: (x, y) is the base centre (where it stands) unless noted; s scale; o.rot degrees; flat planes, lit upper left.

  // ───────── Golden Polishing Cloth (Felix's absurdly glittery cloth; the end tag's mouse blanket) ─────────
  // o: t, rot, wave 0..1 (flourish: the cloth ripples out from Felix's paw, held at its top-left corner = origin),
  //    glitter 0..1 (absurd sparkles), blanket (lying draped on the floor, origin = floor centre), mouse (with blanket:
  //    a sleeping mouse tucked under it, tiny snore Zz), snore (0..1 phase; default from t)
  const GC = { c: PAL.ochreLit, lit: PAL.goldLit, dk: PAL.ochre, dk2: PAL.ochreDk, fringe: PAL.honey };
  PROP.goldCloth = (x, y, s = 1, o = {}) => {
    const t = o.t || 0, gl = o.glitter === undefined ? (o.blanket ? .25 : 1) : o.glitter;
    let g = '';
    if (o.blanket) {
      // draped on the floor; if a mouse sleeps under it, the cloth humps over its body, its head and tail peek out
      const m = !!o.mouse, br = Math.sin((o.snore !== undefined ? o.snore * Math.PI * 2 : t * 1.6)) * 2.5;
      g += shadowV(0, 4, 150, 14, .5);
      if (m) {
        // tail out of the left side
        g += strokeP('M-110 -2C-150 -2 -170 -16 -160 -34C-154 -44 -142 -40 -146 -30', PAL.rose, 5);
      }
      const hump = m ? 34 + br : 8;
      const d = `M-130 2C-120 -10 -90 ${f1(-hump * .7)} -40 ${f1(-hump)}C10 ${f1(-hump - 4)} 60 ${f1(-hump * .6)} 100 -8C120 -2 136 0 140 4C80 12 -60 14 -130 2Z`;
      g += fill(d, GC.c) + split(d, `M10 -80H160V20H40Z`, GC.dk) + split(d, `M-140 -80H-30C-60 -40 -90 -20 -140 -8Z`, GC.lit) + pat(d, 'zigzag', 'd', .1);
      g += strokeP(`M-126 2Q0 14 138 4`, GC.dk2, 3);
      for (let i = 0; i < 14; i++) g += ln(-124 + i * 19, 4 + Math.sin(i) * 1.5, -126 + i * 19, 14, GC.fringe, 3);
      if (m) {
        // the mouse's head on a little paw, peeking out on the right, eyes shut
        const hx = 118, hy = -14;
        g += circ(hx - 6, hy - 18, 9, '#815a3e') + circ(hx - 6, hy - 18, 5, PAL.roseLit) + circ(hx + 12, hy - 20, 9, '#956a4b') + circ(hx + 12, hy - 20, 5, PAL.roseLit);
        g += ell(hx, hy - 2, 20, 16, '#956a4b') + lune(hx, hy - 2, 20, 16, 320, 110, '#815a3e') + ell(hx + 18, hy + 2, 7, 6, '#956a4b') + circ(hx + 25, hy + 1, 3.2, '#d4766c');
        g += strokeP(`M${hx - 2} ${hy - 4}q4 3 8 0M${hx + 8} ${hy - 5}q4 3 8 0`, PAL.ink, 1.8) + STYLE.blush(hx + 12, hy + 6, 1.1, { op: .7, col: PAL.rose });
        g += ell(hx + 6, hy + 14, 8, 4, PAL.rose) + fill(`M${hx - 20} ${hy + 4}Q${hx} ${hy + 10} ${hx + 22} ${hy + 8}L${hx + 24} ${hy + 14}Q${hx} ${hy + 18} ${hx - 22} ${hy + 12}Z`, GC.c);
        // the snore: Zz rising on the out-breath
        const ph = ((o.snore !== undefined ? o.snore : t * .8) % 1);
        g += txt(hx + 34 + ph * 20, hy - 26 - ph * 40, 'z', 20 + ph * 10, PAL.slate, { font: 'Caveat', weight: 700, op: Math.sin(ph * Math.PI) }) + txt(hx + 50 + ph * 26, hy - 44 - ph * 50, 'z', 14 + ph * 8, PAL.slate, { font: 'Caveat', weight: 700, op: Math.sin(ph * Math.PI) * .8 });
      }
    } else {
      // held up by a corner (origin), the cloth hangs and ripples; wave 1 = a full flourish
      const w = clamp(o.wave || 0), ph = t * 6;
      const cx = 140, cy = 150;
      const P = (u, v) => { const wob = Math.sin(ph + u * 4 + v * 2) * (6 + w * 16) * u; return [u * cx + v * 20 + wob * .4, v * cy + u * 30 - w * u * 40 + wob]; };
      const edge = [];
      for (let i = 0; i <= 8; i++) edge.push(P(i / 8, 0));
      for (let i = 0; i <= 8; i++) edge.push(P(1, i / 8));
      for (let i = 8; i >= 0; i--) edge.push(P(i / 8, 1));
      for (let i = 8; i >= 0; i--) edge.push(P(0, i / 8));
      const d = 'M' + pts(edge) + 'Z';
      g += fill(d, GC.c) + split(d, `M${cx * .5} -60H${cx + 120}V${cy + 120}H${cx * .3}Z`, GC.dk) + split(d, 'M-40 -40H60L-40 80Z', GC.lit) + pat(d, 'zigzag', 'd', .12);
      // fold shadows
      for (let i = 1; i < 4; i++) { const a = P(i / 4, 0), b = P(i / 4 + .05, 1); g += strokeP(`M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`, GC.dk2, 4, 'opacity=".35"'); }
      // fringe along the bottom
      for (let i = 0; i <= 10; i++) { const [fx, fy] = P(i / 10, 1); g += ln(fx, fy, fx + 2, fy + 12, GC.fringe, 3); }
    }
    // glitter: absurd twinkles all over (and drifting up off it)
    if (gl > 0) for (let i = 0; i < 16; i++) {
      const k = Math.max(0, Math.sin(t * 4 + i * 1.9)), px = o.blanket ? -120 + hash(i * 3.1) * 240 : hash(i * 3.1) * 150, py = o.blanket ? -30 + hash(i * 1.7) * 30 : hash(i * 1.7) * 170;
      if (k > .3) g += star4(px, py - (o.blanket ? 0 : ((t * 30 + i * 20) % 60)), (5 + 10 * k) * (o.blanket ? .7 : 1), i % 3 ? PAL.milk : PAL.goldLit, gl * k);
    }
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── coin pouch with a button flap ─────────
  // o: rot, open 0..1 (the flap lifts), buttoned (default true when closed), coins (visible at the mouth when open)
  PROP.coinPouch = (x, y, s = 1, o = {}) => {
    const op = clamp(o.open || 0), c = mx(PAL.wood, PAL.ochre, .3);
    let g = shadowV(0, 2, 40, 6, .4);
    const bd = 'M-38 0C-46 -30 -40 -60 -30 -70H30C40 -60 46 -30 38 0Z';
    g += fill(bd, c) + split(bd, 'M10 -80H60V10H8Z', dk(c, .18)) + split(bd, 'M-60 -80H-20C-30 -50 -32 -20 -30 10H-60Z', lit(c, .14)) + pat(bd, 'stripes', 'd', .06);
    g += strokeP('M-34 -10Q0 -2 34 -10', dk(c, .3), 2, 'stroke-dasharray="5 4"');
    if (op > .2 && o.coins !== false) g += coinV(-10, -72, 12) + coinV(10, -74, 12) + coinV(0, -80, 12);
    const fa = -op * 150;
    g += `<g transform="rotate(${f2(fa)} 0 -70)">` + fill('M-32 -72H32L24 -40Q0 -30 -24 -40Z', dk(c, .1)) + fill('M8 -72H32L24 -40Q14 -34 8 -34Z', dk(c, .25)) + strokeP('M-26 -66H26', lit(c, .2), 2);
    if (op < .5 && o.buttoned !== false) g += ball(0, -40, 7, PAL.coral);
    g += `</g>` + fill('M-30 -72Q-40 -96 -12 -100M30 -72Q40 -96 12 -100', 'none') + strokeP('M-28 -70Q-34 -100 0 -104Q34 -100 28 -70', PAL.woodDk, 4);
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── Benny's workshop box (a sturdy crate with a hinged lid) ─────────
  // o: lid 0..1 (0 shut, 1 wide open), label (default "BENNY'S"), pouch (draw the coin pouch inside, visible when open)
  PROP.workBox = (x, y, s = 1, o = {}) => {
    const lid = clamp(o.lid || 0);
    let g = shadowV(0, 4, 120, 12, .5);
    // the lid standing open behind the box (its plain underside faces us), rising on the back hinge
    if (lid > .5) {
      const h = 150 * Ease.out((lid - .5) * 2), ly = -120 - h;
      g += fill(`M-112 -118L-100 ${f1(ly)}H100L112 -118Z`, PAL.woodDk) + strokeP(`M-56 -118L-50 ${f1(ly + 4)}M0 -118V${f1(ly + 4)}M56 -118L50 ${f1(ly + 4)}`, PAL.barkDk, 3, 'opacity=".5"') + fill(`M-100 ${f1(ly)}H100V${f1(ly + 8)}H-100Z`, PAL.wood);
    }
    const body = 'M-110 0V-120H110V0Z';
    g += fill(body, PAL.wood) + split(body, 'M40 -130H120V10H40Z', PAL.woodDk) + fill(rect(-110, -120, 220, 10), PAL.woodLit) + pat(body, 'hstripes', 'd', .07);
    g += strokeP('M-110 -60H110M-80 -120V0M80 -120V0', PAL.woodDk, 4, 'opacity=".6"');
    g += txt(0, -48, o.label || "BENNY'S", 26, PAL.barkDk, { weight: 900, max: 170, ls: 2 });
    if (lid > .5) {
      // the open mouth: a dark inner rim; the pouch peeks over it
      g += fill(rect(-104, -124, 208, 12), PAL.barkDk);
      if (o.pouch) g += clipG('M-200 -400H200V-118H-200Z', PROP.coinPouch(14, -96, .6, { buttoned: true }));
      g += fill(rect(-110, -114, 220, 6), PAL.woodLit);
    } else {
      g += fill(rect(-14, -126, 28, 18), PAL.greyL) + fill(rect(-14, -126, 28, 6), PAL.milk, 'opacity=".5"');
      // the lid on the back hinge (y -120): foreshortens as it starts to open
      const ky = Math.cos(lid * Math.PI);
      g += `<g transform="translate(0 -120) scale(1 ${f2(Math.max(.05, ky))})">` + fill('M-116 0V-26H116V0Z', PAL.woodLit) + fill('M40 0V-26H116V0Z', PAL.woodDk) + fill('M-116 -26H116V-20H-116Z', lit(PAL.woodLit, .2)) + `</g>`;
    }
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── blueprint (crumpled -> flattened; IDEA #9, recurring in Ep6) ─────────
  // o: unfold 0..1 (0 a crumpled ball, 1 flat), label (default 'IDEA #9'), sketch 'cup' (a cup, berries, question marks)
  //    | 'none' | a function returning SVG in the sheet's frame (-150..150 x -100..100); rot
  PROP.blueprint = (x, y, s = 1, o = {}) => {
    const u = clamp(o.unfold === undefined ? 1 : o.unfold);
    let g = '';
    if (u < .35) {
      // the crumpled ball: faceted slate planes with milk crease lines
      const k = 1 + u * 1.5;
      g += `<g transform="scale(${f2(k)})">` + fill('M-24 4L-18 -18L2 -26L22 -14L24 8L8 24L-14 20Z', PAL.slate) + fill('M2 -26L22 -14L24 8L8 24L4 2Z', PAL.slateDk) + fill('M-24 4L-18 -18L2 -26L4 2Z', PAL.slateLit) + strokeP('M-18 -18L4 2L8 24M4 2L24 8M-14 20L4 2', PAL.milk, 1.6, 'opacity=".5"') + `</g>`;
      return G(x, y, s, o.rot || 0, g);
    }
    const k = Ease.out((u - .35) / .65), w = 300 * lerp(.4, 1, k), h = 200 * lerp(.4, 1, k);
    const crum = (1 - k) * 10;
    const d = `M${f1(-w / 2)} ${f1(-h / 2 + crum)}L${f1(-w / 6)} ${f1(-h / 2 - crum)}L${f1(w / 6)} ${f1(-h / 2 + crum * .6)}L${f1(w / 2)} ${f1(-h / 2 - crum * .4)}L${f1(w / 2 - crum)} ${f1(h / 2)}L${f1(w / 6)} ${f1(h / 2 + crum)}L${f1(-w / 6)} ${f1(h / 2 - crum)}L${f1(-w / 2 + crum)} ${f1(h / 2)}Z`;
    g += fill(d, PAL.slate) + pat(d, 'grid', 'l', .14) + clipFill(d, `M0 ${-h}H${w}V${h}H0Z`, PAL.slateDk, .4);
    // creases from the crumpling, fading as it flattens
    g += strokeP(`M${f1(-w / 2)} ${f1(-h / 6)}L${f1(w / 2)} ${f1(h / 8)}M${f1(-w / 8)} ${f1(-h / 2)}L${f1(w / 10)} ${f1(h / 2)}M${f1(-w / 2)} ${f1(h / 3)}L${f1(w / 3)} ${f1(-h / 2)}`, PAL.slateLit, 2, `opacity="${f2(.3 + .4 * (1 - k))}"`);
    g += `<g transform="scale(${f2(w / 300)} ${f2(h / 200)})" opacity="${f2(clamp(k * 1.4))}">`;
    g += `<rect x="-140" y="-90" width="280" height="180" fill="none" stroke="${PAL.slateLit}" stroke-width="2" stroke-dasharray="8 6"/>`;
    g += txt(0, -58, o.label || 'IDEA #9', 34, PAL.milk, { font: 'Caveat', weight: 700 });
    if (typeof o.sketch === 'function') g += o.sketch();
    else if (o.sketch !== 'none') {
      // a cup with a handle, a little heap of berries, question marks all round
      g += strokeP('M-70 -20H-10L-16 40Q-40 48 -64 40Z M-10 -6Q8 -6 8 10Q8 24 -12 26', PAL.milk, 3.5);
      g += strokeP('M-60 -34q6 -10 0 -18M-40 -34q6 -10 0 -18', PAL.milk, 2.5, 'opacity=".7"');
      [[30, 34], [46, 30], [38, 18], [56, 40], [24, 44]].forEach(([bx, by]) => g += `<circle cx="${bx}" cy="${by}" r="8" fill="none" stroke="${PAL.milk}" stroke-width="3"/>`);
      [[90, -10, 30], [-110, 10, 26], [100, 50, 22], [20, -34, 24], [-100, 60, 20]].forEach(([qx, qy, qs]) => g += txt(qx, qy, '?', qs, PAL.milk, { font: 'Caveat', weight: 700 }));
    }
    g += `</g>`;
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── tools: hammer, wrench, toolbox, cut boards, glass pane ─────────
  // PROP.hammer(x, y, s, o): (x,y) = the bottom of the handle; o.rot; o.hop 0..1 (a puppet hop: squash, jump, stretch)
  PROP.hammer = (x, y, s = 1, o = {}) => {
    const hp = o.hop || 0, j = Math.sin(clamp(hp) * Math.PI), sq = hp > 0 ? 1 + Math.sin(hp * Math.PI * 2) * .08 : 1;
    let g = hp > 0 ? shadowV(0, 2, 40 * (1 - j * .4), 6, .4) : '';
    g += `<g transform="translate(0 ${f1(-j * 60)}) scale(${f2(1 / sq)} ${f2(sq)})">`;
    const hd = 'M-6 0V-120H6V0Z';
    g += fill(hd, PAL.woodLit) + fill('M1 0V-120H6V0Z', PAL.wood) + fill(rect(-7, -40, 14, 30), PAL.coral) + fill(rect(1, -40, 6, 30), PAL.coralDk);
    g += fill('M-34 -142H26L34 -136V-120H-34Z', PAL.slate) + fill('M-34 -128H34V-120H-34Z', PAL.slateDk) + fill('M-34 -142H26L28 -138H-34Z', PAL.slateLit) + fill('M26 -142L44 -150L40 -128L34 -128Z', PAL.slateDk);
    g += `</g>`;
    return G(x, y, s, o.rot || 0, g);
  };
  // PROP.wrench(x, y, s, o): (x,y) = handle end; o.rot (Benny taps the recap acorns with it)
  PROP.wrench = (x, y, s = 1, o = {}) => {
    let g = fill('M-6 0V-110H6V0Z', PAL.slateLit) + fill('M1 0V-110H6V0Z', PAL.slate) + ball(0, -4, 8, PAL.slateLit);
    g += fill('M-20 -110A22 22 0 1 1 20 -110L10 -110V-124H-10V-110Z', PAL.slateLit) + fill('M4 -110A22 22 0 0 0 16 -138L10 -124V-110Z', PAL.slate) + fill('M-10 -124H10V-140H-10Z', PAL.paper);
    return G(x, y, s, o.rot || 0, g);
  };
  // PROP.toolbox(x, y, s, o): Barnaby's toolbox; o.lid 0..1; tools poke out when open
  PROP.toolbox = (x, y, s = 1, o = {}) => {
    const lid = clamp(o.lid || 0);
    let g = shadowV(0, 3, 110, 10, .45);
    if (lid > .2) g += G(-40, -70, 1, -20, fill('M-5 0V-70H5V0Z', PAL.woodLit) + fill('M-22 -84H22V-66H-22Z', PAL.slate)) + G(30, -70, 1, 14, fill('M-4 0V-70H4V0Z', PAL.greyL) + fill('M-10 -70L0 -90L10 -70Z', PAL.greyD)) + G(60, -66, 1, 30, fill(rect(-14, -40, 28, 40), PAL.ochre));
    const b = 'M-100 0V-70H100V0Z';
    g += fill(b, PAL.verm) + split(b, 'M40 -80H110V10H40Z', PAL.vermDk) + fill(rect(-100, -70, 200, 8), PAL.vermLit) + strokeP('M-100 -40H100', PAL.vermDk, 4) + fill(rect(-14, -48, 28, 12), PAL.greyL);
    g += `<g transform="rotate(${f2(-lid * 70)} -100 -70)">` + fill('M-104 -70V-90H104V-70Z', PAL.vermDk) + fill('M-104 -90H104V-84H-104Z', PAL.vermLit) + `</g>`;
    g += strokeP('M-40 -90Q-40 -124 0 -124Q40 -124 40 -90', PAL.slateDk, 7);
    return G(x, y, s, o.rot || 0, g);
  };
  // PROP.boards(x, y, s, o): a neat stack of cut boards (o.n, default 4), sawn ends lit
  PROP.boards = (x, y, s = 1, o = {}) => {
    let g = shadowV(0, 3, 130, 10, .4);
    const n = o.n || 4;
    for (let i = 0; i < n; i++) { const yy = -i * 18, dx = (i % 2) * 8 - 4; g += fill(rect(-120 + dx, yy - 18, 240, 18), i % 2 ? PAL.woodLit : mx(PAL.woodLit, PAL.ochreLit, .3)) + fill(rect(-120 + dx, yy - 6, 240, 6), PAL.wood) + fill(rect(104 + dx, yy - 18, 16, 18), PAL.honeyLit) + strokeP(`M${-90 + dx} ${yy - 12}h40M${10 + dx} ${yy - 10}h60`, PAL.wood, 1.6, 'opacity=".6"'); }
    return G(x, y, s, o.rot || 0, g);
  };
  // PROP.glassPane(x, y, s, o): a small window pane in a light wooden frame, standing; o.shimmer 0..1 (a dreamy ripple
  //   of light across it), o.crack 0..1 (an IMAGINED crack: dotted, ghostly lines that draw on and fade; never breaks), o.t
  PROP.glassPane = (x, y, s = 1, o = {}) => {
    const t = o.t || 0, sh = clamp(o.shimmer || 0), ck = clamp(o.crack || 0);
    let g = shadowV(0, 2, 70, 6, .35);
    g += fill(rect(-64, -150, 128, 150), PAL.woodLit) + fill(rect(40, -150, 24, 150), PAL.wood);
    const gl = rect(-52, -138, 104, 126);
    g += fill(gl, mx(PAL.tealLit, PAL.milk, .55), 'opacity=".75"') + fill('M-52 -138H-10L-52 -60Z', PAL.milk, 'opacity=".55"') + fill('M30 -138H52V-100Z', PAL.milk, 'opacity=".4"');
    if (sh > 0) { const ph = (t * .8) % 1, bx = lerp(-120, 120, ph); g += clipG(gl, fill(`M${f1(bx - 20)} -150L${f1(bx + 10)} -150L${f1(bx - 40)} 0L${f1(bx - 70)} 0Z`, PAL.milk, `opacity="${f2(.7 * sh)}"`) + strokeP(`M-52 ${f1(-100 + Math.sin(t * 3) * 6)}Q0 ${f1(-110 - Math.sin(t * 3) * 10)} 52 ${f1(-96 + Math.sin(t * 3) * 6)}`, PAL.milk, 3, `opacity="${f2(.5 * sh)}"`)); }
    if (ck > 0) {
      const crack = 'M-6 -80L-24 -108L-30 -130M-6 -80L18 -104L30 -126M-6 -80L-36 -70L-50 -64M-6 -80L10 -52L22 -22M-6 -80L30 -76L48 -70';
      g += `<path d="${crack}" stroke="${PAL.milk}" stroke-width="3" fill="none" stroke-dasharray="6 5" pathLength="100" stroke-dashoffset="${f1((1 - ck) * 60)}" opacity="${f2(.85 * Math.sin(ck * Math.PI) + .1)}"/>`;
      g += star4(-6, -80, 8 * ck, PAL.milk, Math.sin(ck * Math.PI));
    }
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── the birdhouse (Barnaby's quick build; recurring set dressing) ─────────
  // Base centre (x,y); 150 wide, ~230 tall at s 1. o.build 0..1 assembles it (floor, back, sides, roof halves, door
  // ring, perch peg, each piece dropping in on its beat), o.part 'all' | 'back' (the interior, draw before Sammy) |
  // 'front' (the façade with the round door, draw after Sammy so one eye peeks through the door), o.glow (a warm
  // light inside), o.door centre is (0,-96), r 28.
  PROP.birdhouse = (x, y, s = 1, o = {}) => {
    const b = o.build === undefined ? 1 : clamp(o.build), part = o.part || 'all';
    const step = (i, n = 6) => Ease.out(clamp(b * n - i));
    const drop = k => `translate(0 ${f1(-(1 - k) * 120)})" opacity="${f2(clamp(k * 3))}`;
    let g = '';
    if (part !== 'front') {
      g += shadowV(0, 3, 90, 8, .45 * step(0));
      // floor plank and back wall (interior)
      g += `<g transform="${drop(step(0))}">` + fill(rect(-82, -12, 164, 12), PAL.woodLit) + fill(rect(-82, -4, 164, 4), PAL.wood) + `</g>`;
      g += `<g transform="${drop(step(1))}">` + fill('M-70 -12V-140L0 -196L70 -140V-12Z', mx(PAL.woodDk, PAL.bark, .4)) + (o.glow ? ell(0, -70, 50, 40, PAL.honeyLit, `opacity="${f2(.35 * o.glow)}"`) : '') + `</g>`;
    }
    if (part !== 'back') {
      // the façade (with the door hole cut out), the roof halves, the perch peg
      const k2 = step(2);
      const face = 'M-74 -12V-140L0 -198L74 -140V-12Z', hole = 'M28 -96a28 28 0 1 0 -56 0a28 28 0 1 0 56 0Z';
      g += `<g transform="${drop(k2)}"><path d="${face} ${hole}" fill="${PAL.woodLit}" fill-rule="evenodd"/>` + clipG(face, fill('M30 -210H90V0H30Z', PAL.wood, 'fill-rule="evenodd"')) + strokeP('M-74 -60H74M-74 -100H-30M30 -100H74', PAL.wood, 2, 'opacity=".55"') + `<circle cx="0" cy="-96" r="31" fill="none" stroke="${PAL.wood}" stroke-width="6"/>` + `</g>`;
      const r1 = step(3), r2 = step(4);
      g += `<g transform="${drop(r1)}">` + fill('M-96 -128L0 -214L4 -200L-84 -122Z', PAL.coral) + fill('M-96 -128L0 -214L0 -206L-92 -126Z', PAL.coralLit) + pat('M-96 -128L0 -214L4 -200L-84 -122Z', 'scales', 'd', .14) + `</g>`;
      g += `<g transform="${drop(r2)}">` + fill('M96 -128L0 -214L-4 -200L84 -122Z', PAL.coralDk) + pat('M96 -128L0 -214L-4 -200L84 -122Z', 'scales', 'd', .14) + `</g>`;
      const pk = step(5);
      g += `<g transform="${drop(pk)}">` + fill(rect(-5, -58, 10, 6), PAL.woodDk) + fill('M-4 -58H4L6 -46H-6Z', PAL.wood) + ball(0, -50, 6, PAL.woodLit) + `</g>`;
      if (pk > .9) g += GEO.acorn(0, -224, .35, { col: PAL.ochre, cap: PAL.woodDk });
    }
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── Seed Lab bits: the upturned acorn cap (Sammy's step) and Hazel's spare safety goggles on Sammy ─────────
  PROP.acornCap = (x, y, s = 1, o = {}) => {
    // upturned: the cap's dome is the base, its rim is the top (Sammy stands at (x, y - 54*s))
    const d = 'M-70 -50C-70 -10 -40 0 0 0C40 0 70 -10 70 -50Z';
    let g = shadowV(0, 3, 70, 8, .45) + fill(d, PAL.woodDk) + split(d, 'M10 -60H80V10H20Z', PAL.barkDk) + pat(d, 'scales', 'l', .18) + split(d, 'M-80 -60H-30C-50 -40 -56 -20 -50 10H-80Z', PAL.wood);
    g += ell(0, -50, 72, 12, PAL.wood) + ell(0, -51, 64, 8, mx(PAL.woodDk, PAL.bark, .5)) + lune(0, -50, 72, 12, 180, 330, PAL.woodLit) + fill('M-6 0V14H6V0Z', PAL.woodDk);
    return G(x, y, s, o.rot || 0, g);
  };
  PROP.acornCap.TOP = 54;
  // drawn with the SAME placement options as the Sammy it sits on (x, y, s, f, t, pose); o.slide 0..1: 0 pushed up on
  // the crown, 1 slid down over his whole face (the lenses magnify his eyes); o.askew (degrees)
  PROP.sammyGoggles = (o = {}) => {
    const t = o.t || 0, fly = o.pose === 'fly' || o.pose === 'hover', bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5;
    const sl = clamp(o.slide || 0), hy = -102 + bob + (o.headDy || 0), cy = lerp(hy - 36, hy + 2, sl);
    let g = `<g transform="rotate(${f2((o.askew || 0) + (o.tilt || 0))} 14 ${f1(hy)})">`;
    g += strokeP(`M-22 ${f1(cy + 2)}Q14 ${f1(cy - 8)} 52 ${f1(cy + 2)}`, PAL.slateDk, 7);
    [[2, 19], [36, 21]].forEach(([gx, r]) => {
      g += circ(gx, cy, r + 4, PAL.ochreDk) + circ(gx, cy, r + 4, 'none', `stroke="${PAL.ochre}" stroke-width="2"`) + circ(gx, cy, r, mx(PAL.tealLit, PAL.milk, .5), 'opacity=".6"');
      g += strokeP(`M${gx - r * .6} ${f1(cy - r * .2)}Q${gx - r * .5} ${f1(cy - r * .6)} ${gx - r * .1} ${f1(cy - r * .7)}`, PAL.milk, 3, 'opacity=".8"');
    });
    g += fill(`M17 ${f1(cy - 3)}H21V${f1(cy + 3)}H17Z`, PAL.ochreDk) + `</g>`;
    return place(o, g);
  };

  // ───────── acorn-ball game: the ball, a goal, a leaf pile, Hazel's tally board ─────────
  PROP.acornBall = (x, y, s = 1, o = {}) => {
    // (x,y) = centre; o.spin (degrees)
    let g = `<g transform="rotate(${f2(o.spin || 0)})">` + ell(0, 4, 20, 22, PAL.ochre) + lune(0, 4, 20, 22, 315, 115, PAL.ochreDk) + lune(0, 4, 18, 20, 170, 262, PAL.ochreLit);
    g += fill('M-22 -4C-22 -22 22 -22 22 -4Q0 2 -22 -4Z', PAL.woodDk) + pat('M-22 -4C-22 -22 22 -22 22 -4Q0 2 -22 -4Z', 'scales', 'l', .2) + fill('M-2 -18V-26H3V-18Z', PAL.woodDk) + `</g>`;
    return G(x, y, s, 0, g);
  };
  PROP.goal = (x, y, s = 1, o = {}) => {
    // two twig posts, a vine crossbar with leaves, a grass-string net; base centre (x,y), 240 wide, 170 tall; o.wobble
    const wb = (o.wobble || 0) * Math.sin((o.t || 0) * 20) * 4;
    let g = shadowV(0, 3, 130, 10, .35);
    g += clipG('M-120 -160H120V0H-120Z', strokeP('M-110 -150L110 -10M-60 -150L110 -50M-10 -150L110 -100M40 -150L110 -140M-110 -100L40 0M-110 -50L-10 0M110 -150L-110 -10M60 -150L-110 -50M10 -150L-110 -100M-40 -150L-110 -140M110 -100L-40 0M110 -50L10 0', PAL.paper2, 2, 'opacity=".7"'));
    g += limb([-120, 0], [-124, -80], [-118, -164], 12, 9, PAL.wood, PAL.woodDk) + limb([120, 0], [124, -80], [118, -164], 12, 9, PAL.wood, PAL.woodDk);
    g += `<g transform="translate(0 ${f1(wb)})">` + strokeP('M-126 -160Q0 -176 126 -160', PAL.mossDk, 8) + strokeP('M-126 -162Q0 -178 126 -162', PAL.moss, 3);
    [[-90, -168, -30], [-30, -174, 20], [30, -174, -10], [90, -168, 30]].forEach(([lx, ly, a]) => g += GEO.leaf(lx, ly, .7, a, PAL.sage));
    return G(x, y, s, 0, g + `</g>`);
  };
  PROP.leafPile = (x, y, s = 1, o = {}) => {
    // a heap of autumn oak leaves; o.burst 0..1 throws leaves up and out (the montage dive), o.t
    const bu = clamp(o.burst || 0), t = o.t || 0;
    const cols = [PAL.ochre, PAL.coral, PAL.ochreLit, PAL.coralDk, PAL.honey, PAL.wood];
    let g = shadowV(0, 3, 150, 12, .4);
    g += fill('M-150 0C-130 -60 -60 -96 0 -98C60 -96 130 -60 150 0Z', mx(PAL.ochreDk, PAL.wood, .4));
    const r = RR(66);
    for (let i = 0; i < 34; i++) { const a = r() * Math.PI, d = r(); g += GEO.leaf(Math.cos(a) * 130 * d, -Math.sin(a) * 84 * d - 6, .6 + r() * .3, r() * 360, cols[i % 6]); }
    if (bu > 0) for (let i = 0; i < 18; i++) {
      const a = -Math.PI * (.1 + .8 * hash(i * 2.3)), v = 260 + hash(i) * 200, tt = bu * 1.2;
      const lx = Math.cos(a) * v * tt, ly = Math.sin(a) * v * tt + 300 * tt * tt;
      g += `<g opacity="${f2(clamp(1.4 - bu))}">` + GEO.leaf(lx, ly - 60, .7, t * 300 + i * 40, cols[i % 6]) + `</g>`;
    }
    return G(x, y, s, 0, g);
  };
  // Hazel's tally board: two colour-coded rows (and shape-coded: acorn row / leaf row) of tally marks; o.n [n1, n2];
  // o.names [two short labels]; base centre (x,y) on its little easel, 300 x 190 board
  PROP.tallyBoard = (x, y, s = 1, o = {}) => {
    const n = o.n || [3, 2], names = o.names || ['SAMMY', 'BENNY'];
    let g = shadowV(0, 3, 110, 8, .35) + limb([-80, 0], [-84, -100], [-90, -200], 8, 7, PAL.wood) + limb([80, 0], [84, -100], [90, -200], 8, 7, PAL.woodDk);
    g += fill(rect(-150, -270, 300, 190), PAL.woodDk) + fill(rect(-140, -260, 280, 170), PAL.milk) + fill(rect(-140, -136, 280, 46), PAL.paper2);
    const row = (y0, k, col, icon, name) => {
      let r = icon + txt(-80, y0 + 10, name, 24, PAL.inkSoft, { anchor: 'start', weight: 900, max: 110 });
      for (let i = 0; i < k; i++) { const grp = Math.floor(i / 5), j = i % 5, gx = 40 + grp * 56; r += j < 4 ? ln(gx + j * 10, y0 - 16, gx + j * 10, y0 + 18, col, 5) : ln(gx - 6, y0 + 12, gx + 38, y0 - 12, col, 5); }
      return r;
    };
    g += row(-214, n[0], PAL.coral, GEO.acorn(-110, -214, .3, { col: PAL.ochre, cap: PAL.woodDk }), names[0]);
    g += row(-140, n[1], PAL.teal, GEO.leaf(-110, -140, .55, 0, PAL.sage), names[1]);
    return G(x, y, s, 0, g);
  };

  // ───────── the library: rolling ladder, flying journals, the traced-hand page ─────────
  // PROP.libLadder(x, y, s, o): a rolling library ladder; (x,y) = floor between its wheels; leans on the shelves to the
  //   right; o.roll (wheel rotation, degrees); its top rung is at (52, -560) (Professor Hoot lands there); 600 tall
  PROP.libLadder = (x, y, s = 1, o = {}) => {
    let g = shadowV(0, 3, 70, 8, .45);
    g += limb([-40, -16], [-10, -300], [30, -600], 14, 11, PAL.wood, PAL.woodDk) + limb([40, -16], [66, -300], [100, -600], 14, 11, PAL.woodDk);
    for (let i = 1; i < 10; i++) { const u = i / 10, y0 = -16 - u * 584, xl = lerp(-40, 30, u) + Math.sin(u * Math.PI) * 6, xr = lerp(40, 100, u) + Math.sin(u * Math.PI) * 6; g += fill(`M${f1(xl)} ${f1(y0 - 5)}H${f1(xr)}V${f1(y0 + 5)}H${f1(xl)}Z`, PAL.woodLit) + fill(`M${f1(xl)} ${f1(y0 + 2)}H${f1(xr)}V${f1(y0 + 5)}H${f1(xl)}Z`, PAL.wood); }
    g += fill('M24 -610H112V-596H24Z', PAL.ochreDk) + strokeP('M108 -604q16 0 16 -16', PAL.ochreDk, 5);
    [[-40, -10], [40, -10]].forEach(([wx, wy]) => g += `<g transform="translate(${wx} ${wy}) rotate(${f2(o.roll || 0)})">` + ball(0, 0, 13, PAL.slate) + ln(-9, 0, 9, 0, PAL.slateDk, 3) + `</g>`);
    return G(x, y, s, 0, g);
  };
  PROP.libLadder.TOP = [52, -560];
  // PROP.journal(x, y, s, o): a cloth-bound journal; o.open 0..1 (covers spread), o.flap (flying: covers beat like
  //   wings with o.t), o.col, o.title (on the cover), o.rot; (x,y) = spine centre
  PROP.journal = (x, y, s = 1, o = {}) => {
    const t = o.t || 0, col = o.col || PAL.teal;
    let op = clamp(o.open || 0);
    if (o.flap) op = .45 + .4 * Math.sin(t * 14);
    const a = op * 80;
    const page = (sg) => `<g transform="scale(${sg} 1) skewY(${f2(-a * .25 * sg)}) scale(${f2(Math.max(.08, Math.cos(a * Math.PI / 180 * .9)))} 1)">` + fill('M0 -46H62V46H0Z', col) + fill('M4 -42H58V42H4Z', PAL.milk) + strokeP('M12 -24H50M12 -12H50M12 0H50M12 12H44', PAL.greyL, 2) + `</g>`;
    let g = page(-1) + page(1);
    if (op < .1) g = fill('M-4 -46H62V46H-4Z', col) + fill('M44 -46H62V46H44Z', dk(col, .18)) + fill('M-4 -46H62V-40H-4Z', lit(col, .2)) + fill(rect(4, -16, 46, 22), PAL.milk) + (o.title ? txt(27, 0, o.title, 12, PAL.inkSoft, { weight: 900, max: 40 }) : '');
    g += fill('M-4 -48H4V48H-4Z', dk(col, .3));
    return G(x, y, s, o.rot || 0, g);
  };
  // PROP.handTrace(x, y, s, o): journal page three: a lined page, "Page 3", an open hand traced in pencil (o.trace 0..1
  //   draws the outline; the pencil follows the tip), lettering "You're my tool, not my boss!" (o.words 0..1);
  //   (x,y) = page centre, 520 x 640
  PROP.handTrace = (x, y, s = 1, o = {}) => {
    const tr = clamp(o.trace === undefined ? 1 : o.trace), wd = clamp(o.words === undefined ? 1 : o.words);
    let g = fill(rect(-266, -326, 532, 652), PAL.paper3) + fill(rect(-260, -320, 520, 640), PAL.milk);
    let lines = ''; for (let i = 0; i < 14; i++) lines += `M-230 ${-240 + i * 40}H230`;
    g += strokeP(lines, mx(PAL.tealLit, PAL.milk, .5), 2) + ln(-196, -320, -196, 320, PAL.roseLit, 2.5);
    g += txt(220, -270, 'Page 3', 30, PAL.slate, { font: 'Caveat', weight: 700, anchor: 'end' });
    // an open mitten hand: palm, four rounded fingers, thumb (the shape a child traces)
    const hand = 'M-90 200C-110 120 -120 40 -100 -10C-118 -60 -136 -110 -120 -128C-100 -140 -84 -110 -64 -60C-70 -130 -72 -200 -50 -206C-28 -210 -26 -150 -20 -80C-16 -160 -12 -226 12 -226C36 -224 32 -150 30 -78C40 -150 48 -200 70 -196C92 -190 86 -120 76 -50C96 -90 120 -110 136 -96C150 -80 120 -20 96 40C80 110 60 170 50 200Z';
    g += `<path d="${hand}" fill="none" stroke="${PAL.inkSoft}" stroke-width="5" stroke-dasharray="${f1(tr * 1800)} 2000" pathLength="1800" opacity=".85"/>`;
    if (tr > 0 && tr < 1) { const ang = tr * Math.PI * 2; g += G(lerp(-90, 50, tr), -120 + Math.sin(ang) * 80, 1, 30, fill('M-6 0V-120H6V0Z', PAL.ochre) + fill('M-6 0L0 16L6 0Z', PAL.paper3) + fill('M-2 10L0 16L2 10Z', PAL.ink) + fill('M-6 -120H6V-134H-6Z', PAL.coral)); }
    if (wd > 0) g += txt(0, 280, "You're my tool, not my boss!", 40, PAL.plumDk, { font: 'Caveat', weight: 700, max: 470, op: wd });
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── Sammy overlays (drawn with the SAME placement options as Sammy): the scarf hole, the leaf shawl ─────────
  PROP.scarfHole = (o = {}) => {
    const t = o.t || 0, fly = o.pose === 'fly' || o.pose === 'hover', bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5;
    const k = o.size || 1;
    let g = `<g transform="translate(24 ${f1(-74 + bob)}) scale(${f2(k)})">` + ell(0, 0, 7, 5.4, PAL.vermDk) + ell(.6, .4, 5, 3.6, mx(PAL.pipCream, PAL.pip, .3));
    g += strokeP('M-7 -2l-4 -3M-6 3l-4 3M7 -1l4 -4M6 3l5 2M0 -5l1 -4', PAL.verm, 1.6) + `</g>`;
    return place(o, g);
  };
  PROP.leafShawl = (o = {}) => {
    const t = o.t || 0, bob = Math.sin(t * 2.6) * 1.5;
    let g = `<g transform="translate(0 ${f1(bob)})">`;
    const cols = [PAL.ochre, PAL.coral, PAL.sage, PAL.ochreLit, PAL.coralDk, PAL.moss, PAL.honey];
    for (let i = 0; i < 11; i++) { const u = i / 10, a = Math.PI * (.95 - u * .9), x = 12 + Math.cos(a) * 52, y = -60 + Math.sin(a) * 30 - 10; g += GEO.leaf(x, y, .62, (a * 57) - 90 + Math.sin(t * 2 + i) * 4, cols[i % 7]); }
    g += strokeP('M-36 -70Q12 -50 60 -70', PAL.wood, 2.5) + `</g>`;
    return place(o, g);
  };

  // ───────── title gag: Grandpa Moss's slow, wrinkled tortoise foot ─────────
  // A close-up foot coming down from above onto a rolling coin. (x,y) = where the sole meets the ground; o.lower 0..1
  // (0 out of frame above, 1 resting down: a soft tap); ~260 wide at s 1.
  PROP.tortoiseFoot = (x, y, s = 1, o = {}) => {
    const k = Ease.out(clamp(o.lower === undefined ? 1 : o.lower)), dy = -(1 - k) * 520;
    const sk = '#aaa47c', skL = '#bfba93', skD = '#8b8562', wr = '#757050', nail = '#efe4c8';
    let g = `<g transform="translate(0 ${f1(dy)})">`;
    const leg = 'M-110 -600C-120 -400 -130 -180 -130 -40C-130 -10 -100 0 -60 0H100C130 0 140 -20 130 -50C120 -200 110 -420 100 -600Z';
    g += fill(leg, sk) + split(leg, 'M40 -620H160V10H50Z', skD) + split(leg, 'M-140 -620H-70C-80 -400 -90 -200 -90 10H-140Z', skL);
    // scales and wrinkles
    let sc = '';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { const cx = -80 + c * 52 + (r % 2) * 26, cy = -540 + r * 70; sc += `M${cx - 22} ${cy}q22 -18 44 0q-22 14 -44 0Z`; }
    g += clipG(leg, fill(sc, skD, 'opacity=".35"'));
    g += strokeP('M-120 -90q60 -16 120 -6q60 8 120 -6M-124 -140q60 -12 110 -4q60 8 130 -8M-126 -60q50 -10 100 -2', wr, 4, 'opacity=".75"');
    // four blunt nails
    [-90, -36, 18, 72].forEach((nx, i) => g += fill(`M${nx - 14} -4Q${nx - 16} 14 ${nx} 18Q${nx + 16} 14 ${nx + 14} -4Z`, nail) + fill(`M${nx} -4H${nx + 14}Q${nx + 16} 14 ${nx} 18Z`, dk(nail, .12)));
    g += `</g>`;
    if (k > .96) g += strokeP('M-150 6h-30M150 6h30M-140 -14l-22 -14M140 -14l22 -14', PAL.inkSoft, 3, 'opacity=".5"');
    return G(x, y, s, 0, g);
  };

  // ───────── Felix's cart, open-loop dressing: tinsel + the Sparkle Swing 2.0 ─────────
  // PROP.sparkleSwing2(x, y, sc, o): base centre (x,y) like sparkleSwing(); o.t, o.seat (default true; false = the
  //   seatless frame of Ep4's teaser), o.spin, o.badge (the "2.0" medallion, default true). ~300 tall at sc 1.
  PROP.sparkleSwing2 = (x, y, sc = 1, o = {}) => {
    const t = o.t || 0, k = Math.cos(o.spin || 0);
    let g = `<g transform="scale(${f2(Math.max(.15, Math.abs(k)))} 1)">`;
    // a double arch with twisted gold-and-rose posts and a star finial
    const arch = 'M-80 0L-80 -200Q0 -290 80 -200L80 0';
    g += strokeP(arch, PAL.ochreDk, 14) + strokeP(arch, PAL.goldLit, 5, 'transform="translate(-2 -2)"') + strokeP(arch, PAL.roseLit, 5, 'stroke-dasharray="10 14"');
    g += strokeP('M-62 0L-62 -196Q0 -264 62 -196L62 0', PAL.ochre, 5, 'opacity=".9"');
    g += `<g transform="translate(0 -262)">` + fill('M0 -30L8 -8L30 -8L12 6L18 28L0 14L-18 28L-12 6L-30 -8L-8 -8Z', PAL.goldLit) + fill('M0 -30L8 -8L30 -8L12 6L18 28L0 14Z', PAL.gold) + `</g>`;
    // ropes of tinsel and the seat (rose velvet with a gold fringe) or none
    g += strokeP('M-40 -230V-70M40 -230V-70', PAL.ochre, 4) + strokeP('M-40 -230V-70M40 -230V-70', PAL.milk, 4, 'stroke-dasharray="2 8" opacity=".9"');
    if (o.seat !== false) { g += fill(rect(-56, -76, 112, 16), PAL.rose) + fill(rect(-56, -66, 112, 6), PAL.coralDk) + fill(rect(-56, -76, 112, 4), PAL.roseLit); for (let i = 0; i < 10; i++) g += ln(-52 + i * 11.5, -60, -52 + i * 11.5, -50, PAL.gold, 3); }
    else g += fill(rect(-44, -74, 8, 6), PAL.ochre) + fill(rect(36, -74, 8, 6), PAL.ochre);
    if (o.badge !== false) g += `<g transform="translate(0 -178)">` + ball(0, 0, 26, PAL.plum) + circ(0, 0, 20, PAL.plumDk) + txt(0, 8, '2.0', 20, PAL.goldLit, { weight: 900 }) + `</g>`;
    g += `</g>`;
    for (let i = 0; i < 8; i++) { const a = t * 1.5 + i * .8, rr = 120 + Math.sin(t * 2 + i) * 16, px = Math.cos(a) * rr, py = -140 + Math.sin(a) * rr * .7, sz = 6 + 5 * (.5 + .5 * Math.sin(t * 5 + i * 2)); g += star4(px, py, sz, i % 2 ? PAL.goldLit : PAL.milk, .9); }
    return G(x, y, sc, 0, g);
  };
  // PROP.cartDressing(o): the same placement options as cart(o) (x, y, s, f, t). Draw cart({ ...o, noSwing: true })
  //   first, then this: tinsel swags along the awning and counter, the pedestal and the Sparkle Swing 2.0 on it.
  //   o.seat (false: seatless), o.tinsel (default true)
  PROP.cartDressing = (o = {}) => {
    const t = o.t || 0;
    let g = '';
    const swag = (x0, x1, y0, sag, n) => { let d = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w; d += `M${f1(a)} ${y0}Q${f1(a + w / 2)} ${f1(y0 + sag * 2)} ${f1(a + w)} ${y0}`; } return strokeP(d, PAL.ochreDk, 7) + strokeP(d, PAL.goldLit, 7, `stroke-dasharray="3 5" stroke-dashoffset="${f1(t * 10 % 8)}"`) + strokeP(d, PAL.milk, 4, `stroke-dasharray="2 9" stroke-dashoffset="${f1(-t * 12 % 11)}"`) + strokeP(d, PAL.roseLit, 3, 'stroke-dasharray="1 13" opacity=".9"'); };
    if (o.tinsel !== false) {
      g += swag(-290, 290, -520, 16, 5) + swag(-262, 262, -248, 12, 4);
      g += strokeP('M-240 -520V-250M240 -520V-250', PAL.goldLit, 5, 'stroke-dasharray="3 6" opacity=".9"');
      for (let i = 0; i < 10; i++) { const kk = Math.max(0, Math.sin(t * 3 + i * 1.3)); if (kk > .4) g += star4(-270 + i * 60, -510 + (i % 2) * 14, 5 + 6 * kk, PAL.milk, kk); }
    }
    g += `<g transform="translate(70 -250)">` + fill(poly([[-50, 0], [-36, -60], [36, -60], [50, 0]]), PAL.ochre) + fill(poly([[8, 0], [10, -60], [36, -60], [50, 0]]), dk(PAL.ochre, .16)) + fill(rect(-40, -66, 80, 8), PAL.ochreLit) + PROP.sparkleSwing2(0, -60, .85, { t, seat: o.seat, spin: o.swingSpin }) + `</g>`;
    return place(o, g);
  };

  // ───────── NEXT TIME teaser (Episode 4) props: the red yarn web, the NEED / WANT baskets ─────────
  // PROP.yarnWeb(x0, y0, x1, y1, o): Sammy's scarf yarn unravelled into a giant red web strung between two trunks at
  //   x0 and x1 (y0..y1 band); o.p 0..1 (strands draw on), o.t (it sways)
  PROP.yarnWeb = (x0, y0, x1, y1, o = {}) => {
    const p = clamp(o.p === undefined ? 1 : o.p), t = o.t || 0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    let d = '';
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2; d += `M${f1(cx)} ${f1(cy)}L${f1(cx + Math.cos(a) * rx)} ${f1(cy + Math.sin(a) * ry)}`; }
    for (let r = 1; r <= 5; r++) { const k = r / 5.2; let ring = ''; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2, sw = Math.sin(t * 1.5 + r) * 4; ring += `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * (x1 - x0) / 2 * k)} ${f1(cy + Math.sin(a) * (y1 - y0) / 2 * k + sw)}`; } d += ring; }
    return `<path d="${d}" stroke="${PAL.vermDk}" stroke-width="7" fill="none" pathLength="100" stroke-dasharray="${f1(p * 100)} 100"/><path d="${d}" stroke="${PAL.verm}" stroke-width="3.5" fill="none" pathLength="100" stroke-dasharray="${f1(p * 100)} 100" transform="translate(-1 -1.5)"/>`;
  };
  // PROP.needBasket(x, y, s, o): a woven basket with a tag; o.kind 'need' (house icon, "NEED") | 'want' (star icon,
  //   "WANT"); o.items: SVG drawn sitting in the basket mouth (y -90); the tag's shape (house / star) carries the meaning
  PROP.needBasket = (x, y, s = 1, o = {}) => {
    const need = (o.kind || 'need') === 'need';
    const c = need ? mx(PAL.wood, PAL.ochre, .35) : mx(PAL.wood, PAL.rose, .25);
    let g = shadowV(0, 3, 120, 10, .45);
    const b = 'M-110 -90L-90 0H90L110 -90Z';
    g += (o.items || '') + fill(b, c) + split(b, 'M30 -100H120V10H40Z', dk(c, .18)) + pat(b, 'weave', 'd', .2) + fill(rect(-116, -100, 232, 16), lit(c, .1)) + fill(rect(-116, -88, 232, 4), dk(c, .2));
    g += `<g transform="translate(0 -44)">` + fill(rect(-66, -26, 132, 52), PAL.milk) + fill(rect(-66, 14, 132, 12), PAL.paper2);
    g += need ? `<g transform="translate(-40 0)">` + fill('M-16 14V-2L0 -16L16 -2V14Z', PAL.teal) + fill('M-20 0L0 -20L20 0L16 2L0 -12L-16 2Z', PAL.tealDk) + fill('M-4 14V4H4V14Z', PAL.milk) + `</g>` : star4(-40, 0, 18, PAL.ochre) + star4(-40, 0, 9, PAL.goldLit);
    g += txt(16, 10, need ? 'NEED' : 'WANT', 28, PAL.inkSoft, { weight: 900, max: 80 }) + `</g>`;
    return G(x, y, s, 0, g);
  };

  // ───────── Grandpa's shell garden (beside the root bench; frosty in e09) ─────────
  // A small bed edged with pebbles, planted with shells and moss; (x,y) = front centre; ~260 wide; o.frost 0..1
  PROP.shellGarden = (x, y, s = 1, o = {}) => {
    const fr = clamp(o.frost || 0);
    let g = ell(0, -16, 140, 30, PAL.woodDk) + ell(0, -18, 128, 24, mx(PAL.moss, PAL.bark, .4));
    for (let i = 0; i < 14; i++) { const a = Math.PI * (i / 13), px = Math.cos(a) * 136, py = -16 + Math.sin(a) * 30; g += ball(px, py, 9, i % 2 ? PAL.greyL : PAL.grey, .2, .2); }
    const shell = (sx, sy, k, c) => G(sx, sy, k, 0, fill('M-16 0C-18 -14 -8 -24 0 -24C8 -24 18 -14 16 0Z', c) + fill('M0 -24C8 -24 18 -14 16 0H4Z', dk(c, .16)) + strokeP('M-10 -2L-4 -20M0 -2V-22M10 -2L4 -20', dk(c, .2), 1.6));
    g += shell(-70, -16, 1, PAL.roseLit) + shell(-20, -26, 1.2, PAL.paper2) + shell(40, -18, .9, PAL.coralLit) + shell(86, -24, .8, PAL.roseLit) + GEO.tuft(-100, -18, .5, { col: PAL.sage }) + GEO.tuft(10, -12, .45, { col: PAL.sageDk }) + GEO.flower(64, -34, 8, PAL.ochreLit);
    if (fr > 0) g += `<g opacity="${f2(fr)}">` + ell(0, -22, 130, 20, FROST, 'opacity=".45"') + [[-70, -40], [-20, -56], [40, -38], [86, -42]].map(([fx, fy]) => strokeP(`M${fx - 12} ${fy}q12 -8 24 0`, FROST, 4)).join('') + star4(-30, -50, 7, PAL.milk) + star4(70, -36, 5, PAL.milk) + `</g>`;
    return G(x, y, s, 0, g);
  };

  // ───────── THE KEY IMAGE: Benny's fist, opening one finger at a time ─────────
  // A big close-up of Benny's bean-green hand holding five coins. (x,y) = the wrist centre; ~520 tall at s 1, palm up
  // in front of the camera. o.open 0..1: 0 a tight fist (knuckles, a glint between the fingers), each finger uncurls in
  // turn (index, middle, ring, little, thumb), 1 an open palm with the five coins resting in it, glinting.
  // o.tremble 0..1 (the fist shakes from gripping), o.t, o.arm (draw the green forearm, default true)
  PROP.bennyFist = (x, y, s = 1, o = {}) => {
    const t = o.t || 0, op = clamp(o.open || 0), tr = clamp(o.tremble || 0) * (1 - op);
    const jx = Math.sin(t * 41) * 3 * tr, jy = Math.cos(t * 37) * 2.4 * tr;
    let g = `<g transform="translate(${f1(jx)} ${f1(jy)})">`;
    if (o.arm !== false) g += fill('M-80 0C-84 80 -90 200 -96 320H96C90 200 84 80 80 0Z', BH.arm) + fill('M30 0C40 100 46 220 50 320H96C90 200 84 80 80 0Z', BH.armDk) + fill('M-80 0C-84 80 -88 160 -92 240L-70 240C-66 160 -62 80 -60 0Z', lit(BH.arm, .12));
    // the palm
    const palm = 'M-120 -10C-130 -110 -100 -200 0 -206C100 -200 130 -110 120 -10C100 30 -100 30 -120 -10Z';
    g += fill(palm, BH.hand) + split(palm, 'M40 -220H140V40H60Z', BH.dk) + split(palm, 'M-140 -220H-60C-90 -150 -100 -80 -100 40H-140Z', BH.lit);
    // the coins in the palm (seen fully as the fingers open)
    const coins = [[-34, -138], [18, -150], [54, -118], [-8, -104], [32, -92]];
    coins.forEach(([cx, cy], i) => g += coinV(cx, cy, 26, { glow: op > .8 ? .25 : 0 }));
    // fingers: index..little fold toward the camera (a vertical flip about the knuckle line): folded, we see their backs
    // lying down over the coins, wider and touching; each unfolds in turn, edge-on at the midpoint, then stands up
    const fing = [[-72, -190, 40, 150], [-24, -204, 42, 170], [24, -202, 41, 160], [70, -186, 38, 126]];
    const capsule = (w, len, c1, c2, c3) => fill(`M${-w / 2} 0V${f1(-len + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${w / 2} ${f1(-len + w / 2)}V0Z`, c1) + fill(`M${f1(w * .15)} 0V${f1(-len + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${w / 2} ${f1(-len + w / 2)}V0Z`, c2) + fill(`M${-w / 2} 0V${f1(-len + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${f1(-w * .2)} ${f1(-len + w * .1)}V0Z`, c3, 'opacity=".7"');
    fing.forEach(([bx, by, w, L], i) => {
      const k = Ease.io(clamp(op * 5.2 - i * 1.05)), sy = lerp(-.64, 1, k), back = sy < 0, wv = w * lerp(1.22, 1, k);
      let f = back ? capsule(wv, L, BH.dk, BH.dk2, BH.hand) + strokeP(`M${f1(-wv * .3)} ${f1(-L * .42)}h${f1(wv * .6)}M${f1(-wv * .26)} ${f1(-L * .72)}h${f1(wv * .52)}`, BH.crease, 2.5 / Math.max(.3, -sy), 'opacity=".5"')
        : capsule(wv, L, BH.hand, BH.dk, BH.lit) + strokeP(`M${f1(-wv * .3)} ${f1(-L * .45)}h${f1(wv * .6)}`, BH.crease, 2.5 / Math.max(.3, sy), 'opacity=".6"');
      g += `<g transform="translate(${bx} ${by + 12}) scale(1 ${f2(Math.abs(sy) < .04 ? .04 * Math.sign(sy || 1) : sy)})">${f}</g>`;
      // the knuckle: a rounded bend along the top while folded
      if (back) g += ell(bx, by + 12, wv * .52, 16 * -sy, BH.dk) + ell(bx - wv * .1, by + 8, wv * .3, 6 * -sy, BH.hand, 'opacity=".55"');
    });
    // the thumb: last to open; folded, it lies across the curled fingers pointing right, then swings out and up-left
    const kt = Ease.io(clamp(op * 5.2 - 4.2)), ta = lerp(84, -36, kt);
    g += `<g transform="translate(-112 -78) rotate(${f2(ta)})">` + capsule(46, 112, BH.hand, BH.dk, BH.lit) + strokeP('M-12 -56h24', BH.crease, 2.5, 'opacity=".6"') + `</g>`;
    // glints: one between the fingers while closed, then over every coin
    if (op < .3) g += star4(-4, -104, 10 + 6 * Math.abs(Math.sin(t * 3)), PAL.goldLit, .9 * (1 - op * 3));
    if (op > .85) coins.forEach(([cx, cy], i) => { const kk = Math.max(0, Math.sin(t * 3 + i * 1.3)); if (kk > .4) g += star4(cx - 10, cy - 10, 6 + 10 * kk, PAL.milk, kk); });
    g += `</g>`;
    return G(x, y, s, o.rot || 0, g);
  };

  // ───────── learning graphics ─────────
  // PROP.pieChart(x, y, s, o): BENNY'S TUESDAY, a 24-hour pie: Counting & polishing 6 (gold), Worrying 4, Sleeping 6,
  //   Eating & chores 8; two dashed empty labels "Friends: 0" and "Building: 0". o.p 0..1 draws the slices in turn,
  //   o.labels 0..1, o.hl (index of a slice to pop out). (x,y) = pie centre, r 220; labels reach x ±560, y -320..+380.
  const PIE = [[6, 'Counting & polishing', '6 hours', PAL.gold, 'dots'], [4, 'Worrying about coins', '4 hours', PAL.plumLit, 'zigzag'], [6, 'Sleeping', '6 hours', PAL.slateLit, 'hstripes'], [8, 'Eating & chores', '8 hours', PAL.sage, 'grid']];
  PROP.pieChart = (x, y, s = 1, o = {}) => {
    const p = clamp(o.p === undefined ? 1 : o.p), lb = clamp(o.labels === undefined ? 1 : o.labels), R = 220;
    let g = txt(0, -R - 50, "BENNY'S TUESDAY", 48, PAL.inkSoft, { weight: 900, ls: 2 });
    g += circ(4, 8, R, PAL.inkSoft, 'opacity=".15"') + circ(0, 0, R, PAL.paper2);
    let a0 = -90, acc = 0;
    PIE.forEach(([h, name, hrs, col, pt], i) => {
      const k = clamp(p * 4 - i), a1 = a0 + h / 24 * 360 * k;
      if (k > 0) {
        const pop = o.hl === i ? 18 : 0, am = (a0 + a1) / 2 * Math.PI / 180, ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
        const r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180, large = a1 - a0 > 180 ? 1 : 0;
        const d = `M${f1(ox)} ${f1(oy)}L${f1(ox + Math.cos(r0) * R)} ${f1(oy + Math.sin(r0) * R)}A${R} ${R} 0 ${large} 1 ${f1(ox + Math.cos(r1) * R)} ${f1(oy + Math.sin(r1) * R)}Z`;
        g += fill(d, col) + pat(d, pt, i === 0 ? 'd' : 'l', i === 0 ? .14 : .3) + `<path d="${d}" fill="none" stroke="${PAL.milk}" stroke-width="5"/>`;
        if (i === 0 && k > .9) g += coinV(ox + Math.cos(am) * R * .55, oy + Math.sin(am) * R * .55, 30);
        // label outside the slice, with a leader line
        if (lb > 0 && k > .95) {
          const lx = Math.cos(am) * (R + 40), ly = Math.sin(am) * (R + 40), right = Math.cos(am) >= 0, tx = right ? R + 70 : -R - 70, ty = ly * 1.15;
          g += strokeP(`M${f1(Math.cos(am) * R * .9)} ${f1(Math.sin(am) * R * .9)}L${f1(lx)} ${f1(ly)}L${f1(tx + (right ? -10 : 10))} ${f1(ty)}`, PAL.inkSoft, 2.5, `opacity="${f2(lb)}"`);
          g += txt(tx, ty - 6, name + ':', 34, PAL.inkSoft, { anchor: right ? 'start' : 'end', weight: 800, op: lb }) + txt(tx, ty + 32, hrs, 34, dk(col, .3), { anchor: right ? 'start' : 'end', weight: 900, op: lb });
        }
      }
      a0 += h / 24 * 360; acc += h;
    });
    // the empty, dashed labels: nothing at all for friends or building
    // (a row under the pie, clear of the slice labels)
    if (lb > 0 && p >= 1) [['Friends: 0', -140], ['Building: 0', 140]].forEach(([str, xx]) => {
      const yy = R + 130;
      g += `<rect x="${f1(xx - 120)}" y="${f1(yy - 40)}" width="240" height="60" rx="12" fill="none" stroke="${PAL.inkSoft}" stroke-width="3" stroke-dasharray="10 8" opacity="${f2(lb * .8)}"/>`;
      g += txt(xx, yy + 2, str, 34, PAL.inkSoft, { weight: 800, op: lb * .85 });
    });
    return G(x, y, s, 0, g);
  };
  // PROP.chalkDiagram(kind, x, y, s, o): the chalkboard arrow diagrams (chalk doodles of Benny the bean, no people).
  //   'servant': a smiling Benny -> a coin -> little hearts, labels GOD & NEIGHBORS and SERVANT (top row of the board);
  //   'master': a coin wearing a crown -> a tiny, tired Benny, label MASTER. Meaning is in position and shape, not
  //   colour. o.p 0..1 draws it on left to right; (x,y) = the row's centre, ~560 wide, 150 tall.
  PROP.chalkDiagram = (kind, x, y, s = 1, o = {}) => {
    const p = clamp(o.p === undefined ? 1 : o.p), C = '#f2eee2', C2 = '#e9d9a6';
    const ch = (d, k, w = 5, col = C) => k <= 0 ? '' : `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" pathLength="100" stroke-dasharray="${f1(clamp(k) * 100)} 100" opacity=".92"/>`;
    const seg = i => clamp(p * 4 - i);
    const bean = (bx, by, k, sc, tired) => G(bx, by, sc, tired ? 10 : 0, ch('M-18 40C-30 0 -26 -50 0 -56C26 -50 30 0 18 40C10 52 -10 52 -18 40Z', k) + ch('M-26 -40Q0 -70 26 -40M-26 -40L-40 -36', k, 4) + (k > .6 ? (tired ? ch('M-12 -22h8M4 -22h8M-8 0q8 -6 16 0', 1, 3.5) + ch('M-30 -60l-6 -8M-22 -64l-2 -10', 1, 3) : `<circle cx="-8" cy="-22" r="3" fill="${C}"/><circle cx="8" cy="-22" r="3" fill="${C}"/>` + ch('M-10 0q10 10 20 0', 1, 3.5)) : ''));
    const arrowC = (x0, x1, k) => ch(`M${x0} 0H${x1}M${x1 - 18} -12L${x1} 0L${x1 - 18} 12`, k, 5);
    let g = '';
    if (kind === 'servant') {
      g += bean(-230, 0, seg(0), 1, false) + arrowC(-180, -80, seg(1)) + G(-30, 0, 1, 0, ch('M-34 0a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z', seg(1.5), 5, C2) + ch('M0 -16C10 -10 10 10 0 16C-10 10 -10 -10 0 -16Z', seg(1.8), 3.5, C2)) + arrowC(20, 120, seg(2.4));
      g += [[170, -16], [214, 6], [190, 34]].map(([hx, hy], i) => G(hx, hy, 1.4, 0, ch('M0 8C-12 0 -12 -9 -5 -9C-2 -9 0 -6 0 -4C0 -6 2 -9 5 -9C12 -9 12 0 0 8Z', seg(2.8 + i * .2), 3))).join('');
      if (p > .9) g += txt(200, -60, 'GOD & NEIGHBORS', 28, C, { font: 'Patrick Hand', weight: 400 }) + txt(0, 92, 'SERVANT', 40, C, { font: 'Patrick Hand', weight: 400, ls: 3 });
    } else {
      g += G(-210, 0, 1, 0, ch('M-36 0a36 36 0 1 0 72 0a36 36 0 1 0 -72 0Z', seg(0), 5, C2) + ch('M0 -16C10 -10 10 10 0 16C-10 10 -10 -10 0 -16Z', seg(.4), 3.5, C2) + ch('M-30 -40L-34 -70L-16 -54L0 -78L16 -54L34 -70L30 -40Z', seg(.7), 4.5, C2));
      g += arrowC(-150, -10, seg(1.6)) + bean(80, 20, seg(2.4), .55, true) + ch('M40 74H120', seg(2.9), 3);
      if (p > .9) g += txt(0, 92, 'MASTER', 40, C, { font: 'Patrick Hand', weight: 400, ls: 3 });
    }
    return G(x, y, s, 0, g);
  };

  // ───────── icons (~100 px, centred, the ICON family's look) ─────────
  const ig = (s, inner) => `<g transform="scale(${s})">${inner}</g>`;
  // TOOL (the vocabulary card): a hammer
  ICON.hammer = (s = 1) => ig(s, `<g transform="rotate(-30)">` + fill('M-7 46V-30H7V46Z', PAL.woodLit) + fill('M1 46V-30H7V46Z', PAL.wood) + fill(rect(-8, 18, 16, 26), PAL.coral) + fill(rect(1, 18, 7, 26), PAL.coralDk) + fill('M-40 -50H30L40 -42V-26H-40Z', PAL.slate) + fill('M-40 -34H40V-26H-40Z', PAL.slateDk) + fill('M-40 -50H30L32 -46H-40Z', PAL.slateLit) + `</g>`);
  // MAMMON (the vocabulary card): a heap of coins with a bulging money bag
  ICON.mammon = (s = 1) => {
    let c = fill('M-30 30C-44 6 -36 -26 -16 -36L16 -36C36 -26 44 6 30 30Z', mx(PAL.wood, PAL.ochre, .3)) + fill('M8 -36H16C36 -26 44 6 30 30H10Z', dk(mx(PAL.wood, PAL.ochre, .3), .2)) + fill(rect(-18, -44, 36, 10), PAL.woodDk) + coinV(0, -2, 13);
    [[-40, 34], [-18, 40], [6, 40], [30, 36], [48, 30], [-30, 22], [40, 18]].forEach(([x, y]) => c += ell(x, y, 15, 5, PAL.goldDk) + ell(x, y - 2, 14, 4, PAL.gold));
    return ig(s, c);
  };
  // SELF-CONTROL (Virtue Spotlight): Benny's open green hand with one small coin resting in the palm
  ICON.openCoin = (s = 1) => {
    const palm = 'M-36 40C-44 10 -40 -20 -30 -30H30C40 -20 44 10 36 40Z';
    let c = fill(palm, BH.hand) + split(palm, 'M12 -40H50V50H14Z', BH.dk);
    [[-26, -30, 12, 34], [-9, -34, 13, 40], [8, -33, 13, 38], [24, -28, 11, 30]].forEach(([fx, fy, w, L]) => c += fill(`M${fx - w / 2} ${fy + 4}V${fy - L + w / 2}A${w / 2} ${w / 2} 0 0 1 ${fx + w / 2} ${fy - L + w / 2}V${fy + 4}Z`, BH.hand) + fill(`M${fx + w * .1} ${fy + 4}V${fy - L + w / 2}A${w / 2} ${w / 2} 0 0 1 ${fx + w / 2} ${fy - L + w / 2}V${fy + 4}Z`, BH.dk));
    c += `<g transform="translate(-38 6) rotate(-40)">` + fill('M-8 0V-28A8 8 0 0 1 8 -28V0Z', BH.hand) + `</g>` + coinV(0, 8, 14) + star4(-8, 0, 6, PAL.milk, .9);
    return ig(s, c);
  };
  // the Steward Challenge card: a fist -> an open hand (Benny's green hands; the arrow carries the change)
  ICON.fistOpen = (s = 1) => {
    const fist = 'M-24 24V-8C-24 -18 -18 -24 -10 -24H14C22 -24 26 -18 26 -8V24Z';
    let c = `<g transform="translate(-58 0)">` + fill(fist, BH.hand) + split(fist, rect(12, -30, 20, 60), BH.dk) + [-14, -2, 10].map(x => ell(x, -18, 5, 3, BH.lit)).join('') + strokeP('M-24 0Q0 -6 14 2', BH.crease, 3) + `</g>`;
    c += strokeP('M-22 0H18', PAL.inkSoft, 5) + fill('M18 -10L32 0L18 10Z', PAL.inkSoft);
    c += `<g transform="translate(66 6) scale(.62)">` + ICON.openCoin(1).replace(/<circle[^>]*fill="url\(#stGlow\)"[^>]*\/>/g, '') + `</g>`;
    return ig(s, c);
  };

  // ═════════════════════════════ RING WINDOW (1920 x 1080 plates, k 2.0) ═════════════════════════════
  // Told in symbols, no people or faces: the road, footprints, a warm golden light, a money bag, open doors, shared bread.
  // Same look as v2/ringwindow.js (hazed stacked landscapes, folk planes, the paper finish); animals only as quiet life.
  const FK = RW.FK || {};
  const RWP = { sky: '#f1e2c2', skyTop: '#d8e0d4', hill1: '#d9c9a2', hill2: '#cbb68a', hill3: '#b99f72', dust: '#e2c99a', dustLit: '#f0dcb0', dustDk: '#c9ab78', olive: '#93a07e', oliveLit: '#adb894', oliveDk: '#74825f', trunk: '#8a6c52', trunkDk: '#6c523d', stone: '#d8c8a8', stoneDk: '#bba98a', glow: '#fbe7b0', glowDk: '#f2c869' };
  const paperFinish = () => (FK.paperOver ? FK.paperOver(.5) : '');
  function oliveTree(x, y, k, seed, o = {}) {
    const r = RR(seed);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">`;
    // a twisted trunk in two strands
    g += fill('M-14 0C-20 -30 -6 -50 -16 -80C-22 -96 -10 -110 -4 -120L8 -118C2 -100 10 -86 12 -70C16 -44 6 -24 16 0Z', RWP.trunk) + fill('M2 0C8 -24 2 -40 6 -60C10 -80 4 -100 8 -118L12 -116C10 -96 16 -80 14 -60C12 -36 18 -20 16 0Z', RWP.trunkDk);
    // silver-green canopy: overlapping rounded masses, lit top-left, leaf flecks
    const masses = [[-50, -140, 56], [10, -170, 64], [60, -132, 50], [-10, -120, 60], [36, -190, 40]];
    masses.forEach(([cx, cy, rr]) => g += circ(cx, cy, rr, RWP.olive));
    masses.forEach(([cx, cy, rr]) => g += circ(cx + rr * .16, cy + rr * .2, rr * .84, RWP.oliveDk, 'opacity=".45"'));
    masses.forEach(([cx, cy, rr]) => g += circ(cx - rr * .22, cy - rr * .24, rr * .6, RWP.oliveLit, 'opacity=".7"'));
    let fl = '';
    for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = r() * 70, fx = Math.cos(a) * d * 1.2 + 4, fy = -150 + Math.sin(a) * d * .8; fl += `M${f1(fx)} ${f1(fy)}l${f1(6 + r() * 4)} ${f1(-2 - r() * 3)}`; }
    g += strokeP(fl, lit(RWP.oliveLit, .3), 3, 'opacity=".7"');
    if (o.fruit) for (let i = 0; i < 6; i++) g += circ(-40 + r() * 100, -170 + r() * 80, 4, PAL.plumDk);
    return g + `</g>`;
  }
  const stoneWall = (x0, x1, y, h, seed) => { const r = RR(seed); let g = fill(`M${x0} ${y}V${y - h}H${x1}V${y}Z`, RWP.stoneDk); for (let x = x0; x < x1;) { const w = 24 + r() * 30, hh = h * (.4 + r() * .3); g += fill(rect(x + 2, y - h + 2, w - 4, hh), RWP.stone) + fill(rect(x + 2, y - h + 4 + hh, w * .6, h - hh - 6), lit(RWP.stoneDk, .1)); x += w; } return g + fill(rect(x0, y - h, x1 - x0, 4), lit(RWP.stone, .25)); };
  // the money bag (one drawing for road, doorstep and table): (x,y) = the ground under its middle; ~120 tall at k 1
  const moneyBag = (x, y, k = 1, o = {}) => {
    const c = mx(PAL.wood, PAL.ochre, .3), cd = dk(c, .2), cl = lit(c, .18);
    let g = ell(0, 3, 60, 10, PAL.barkDk, 'opacity=".28"');
    const body = 'M-48 0C-64 -44 -52 -88 -16 -100H16C52 -88 64 -44 48 0C30 8 -30 8 -48 0Z';
    g += fill(body, c) + split(body, 'M12 -110C44 -90 62 -40 52 10H70V-110Z', cd) + strokeP('M-36 -20C-42 -46 -34 -72 -18 -86', cl, 5);
    g += strokeP('M-26 -40Q0 -30 26 -40', cd, 3, 'opacity=".5"');
    // the cinched neck and cord, a soft gathered top
    g += fill('M-18 -102C-30 -118 -26 -132 -12 -130C-8 -140 8 -140 12 -130C26 -132 30 -118 18 -102Z', c) + fill('M2 -138C8 -140 12 -136 12 -130C26 -132 30 -118 18 -102H4Z', cd, 'opacity=".7"');
    g += fill('M-20 -106H20V-96H-20Z', PAL.woodDk) + strokeP('M14 -100q16 6 10 26', PAL.woodDk, 4);
    if (o.coins !== false) g += coinV(52, -6, 12) + coinV(72, -2, 11) + coinV(62, -16, 10);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})${o.rot ? ` rotate(${f2(o.rot)} 0 -40)` : ''}"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${g}</g>`;
  };
  // the road's centre line, far (u 0) to near (u 1): the light rests near the bottom
  const ROAD = u => { const y = lerp(468, 1090, Math.pow(u, 1.35)); const x = 1100 - 60 * u - 140 * u * u + Math.sin(u * 3) * 20; return [x, y]; };
  const roadW = y => lerp(30, 760, clamp((y - 468) / 620));
  RW.E3 = {
    road: { light: [930, 880], hollows: [918, 850], bag: [1000, 846], turn: [1044, 616], vanish: [1100, 470], text: [960, 150] },
    field: { field: [960, 800], marker: [1250, 720], hut: [860, 612], verge: [960, 1010], text: [960, 140] },
    door: { doorway: [760, 300, 400, 600], step: [960, 916], bag: [960, 904], lamp: [1260, 360], text: [960, 120] },
    table: { near: [960, 960], far: [960, 520], places: [[620, 900], [1300, 900], [700, 760], [1220, 760], [770, 660], [1150, 660], [820, 590], [1100, 590]], bag: [960, 980], lamps: [[760, 260], [1160, 260]], text: [960, 110] },
  };

  // ───────── the road in Judea (r02 run + kneel, r06 the loving light, r08 walking away) ─────────
  RW.e3Road = () => {
    let s = `<defs>${lgrad('e3RdSky', [[0, RWP.skyTop], [.6, RWP.sky], [1, '#f6e6c6']])}</defs>` + fill(rect(-100, -100, 2120, 1280), 'url(#e3RdSky)');
    s += circ(1500, 210, 90, '#fbf0d8', 'opacity=".7"') + circ(1500, 210, 56, '#fdf6e6');
    // hazed terraced hills, far to near
    s += fill('M0 430C200 380 420 360 640 390C860 420 1000 360 1240 350C1480 340 1700 380 1920 360V520H0Z', mx(RWP.hill1, RWP.skyTop, .45));
    s += fill('M0 470C260 420 520 430 760 450C1000 470 1220 420 1480 420C1700 420 1820 440 1920 430V560H0Z', mx(RWP.hill2, RWP.skyTop, .3));
    let terr = ''; for (let i = 0; i < 5; i++) terr += `M0 ${480 + i * 14}C400 ${450 + i * 14} 800 ${470 + i * 14} 1920 ${450 + i * 14}`;
    s += strokeP(terr, lit(RWP.hill2, .2), 3, 'opacity=".5"');
    // a far village on the hill (a few cubes), tiny olive rows
    [[300, 430], [340, 424], [372, 432], [1480, 418], [1520, 410], [1556, 420]].forEach(([vx, vy], i) => s += fill(rect(vx, vy - 18, 30, 18), mx(PAL.paper2, RWP.skyTop, .3)) + fill(rect(vx + 18, vy - 18, 12, 18), mx(RWP.stoneDk, RWP.skyTop, .3)));
    for (let i = 0; i < 26; i++) s += circ(80 + i * 72, 498 + (i % 3) * 6, 12, mx(RWP.olive, RWP.skyTop, .35));
    // the fields either side: near ground in warm dust
    s += fill('M-100 520C400 500 800 500 2020 510V1180H-100Z', RWP.hill3) + fill('M-100 560C500 540 1300 540 2020 556V1180H-100Z', mx(RWP.hill3, RWP.dust, .4)) + pat('M-100 560C500 540 1300 540 2020 556V1180H-100Z', 'dots', 'd', .05);
    // the road: a pale dusty band winding from the far hills down to us, with wheel ruts and a lit centre
    const L = [], Rt = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24, [x, y] = ROAD(u), w = roadW(y) / 2; L.push([x - w, y]); Rt.push([x + w, y]); }
    const roadD = `M${pts(L)}L${pts(Rt.slice().reverse())}Z`;
    s += fill(roadD, RWP.dust) + clipG(roadD, fill('M1100 460L1180 460L1600 1080L1120 1080Z', RWP.dustDk, 'opacity=".35"') + fill('M1060 460L1100 460L760 1080L440 1080Z', RWP.dustLit, 'opacity=".55"'));
    let rut = ''; [-.28, .28].forEach(k => { let d = ''; for (let i = 2; i <= 24; i++) { const u = i / 24, [x, y] = ROAD(u); d += `${i === 2 ? 'M' : 'L'}${f1(x + roadW(y) * k)} ${f1(y)}`; } rut += d; });
    s += strokeP(rut, RWP.dustDk, 4, 'opacity=".55"');
    // pebbles and tufts at the road's edges
    const r = RR(212);
    for (let i = 0; i < 40; i++) { const u = .15 + r() * .85, [x, y] = ROAD(u), side = r() > .5 ? 1 : -1, sc = .3 + u; const ex = x + side * (roadW(y) / 2 + r() * 30 * sc); s += r() > .5 ? ell(ex, y, 7 * sc, 4 * sc, RWP.stoneDk) : GEO.tuft(ex, y, .4 * sc, { col: RWP.oliveDk }); }
    // stone walls and olive trees lining the road (far small, near big)
    s += stoneWall(0, 760, 600, 26, 3) + stoneWall(1260, 1920, 610, 26, 5);
    [[1240, 500, .45, 1], [940, 505, .4, 2], [1330, 540, .6, 3], [820, 540, .62, 4], [1500, 600, .9, 5], [600, 600, .95, 6], [1780, 720, 1.5, 7], [180, 740, 1.6, 8]].forEach(([x, y, k, sd]) => s += oliveTree(x, y, k, sd, { fruit: sd % 2 }));
    // quiet life: a sheep grazing in the left field, two sparrows on the right wall
    if (FK.sheep) s += FK.sheep(380, 640, .3, { dir: 1 });
    if (FK.bird) s += FK.bird(1400, 584, .55, { dir: -1 }) + FK.bird(1450, 584, .5, { dir: -1, peck: 1 });
    // near foreground: a low wall corner and wild flowers (frames the road)
    [[60, 1060, 70], [170, 1074, 56], [110, 1010, 50], [250, 1084, 46], [30, 990, 40]].forEach(([rx, ry, rr]) => s += ell(rx, ry, rr * 1.3, rr, RWP.stoneDk) + ell(rx - rr * .2, ry - rr * .25, rr, rr * .7, RWP.stone));
    [[300, 1060], [340, 1070], [200, 1000]].forEach(([tx, ty]) => s += GEO.tuft(tx, ty, 1.2, { col: RWP.oliveDk }));
    [[420, 1040], [1600, 1030], [1700, 1060], [1520, 1056]].forEach(([fx, fy], i) => s += GEO.flower(fx, fy, 10, i % 2 ? PAL.roseLit : PAL.ochreLit) + GEO.tuft(fx + 16, fy + 6, .6, { col: RWP.oliveDk }));
    return STYLE.paint(s, 'paint') + paperFinish();
  };
  // live: the golden light, the running prints and the kneeling hollows, the money bag, the prints walking away.
  // o: light 0..1 (the golden light on the road; default 1), love 0..1 (r06: warmer, softer, wider around the hollows),
  //    run 0..1 (running prints appear, racing down the road toward the light), kneel 0..1 (a puff of dust, then two
  //    hollows in the dust), bag 0..1 (the bulging money bag beside the hollows), away 0..1 (the bag slides away up the
  //    road leaving a drag line, walking prints beside it; at away .5 the prints turn and pause: hold there for the
  //    backward look), leaves (olive leaf flutter; default 1 - love)
  const RUN_N = 13, AWAY_N = 18;
  // a sandal print, flattened by the ground's perspective (sc grows toward the camera)
  const printD = (x, y, sc, rot) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(sc * 1.25)} ${f2(sc * .5)}) rotate(${f2(rot)})">` + fill('M-10 -24C-12 -10 -12 6 -9 16C-7 24 7 24 9 16C12 6 12 -10 10 -24C6 -32 -6 -32 -10 -24Z', RWP.dustDk) + fill('M-6 -22C-8 -10 -8 4 -6 14C-4 18 4 18 6 14C8 4 8 -10 6 -22C3 -26 -3 -26 -6 -22Z', mx(RWP.dustDk, RWP.trunkDk, .3), 'opacity=".75"') + `</g>`;
  RW.e3RoadLive = (t, o = {}) => {
    const li = o.light === undefined ? 1 : clamp(o.light), lv = clamp(o.love || 0), [lx, ly] = RW.E3.road.light, [hx, hy] = RW.E3.road.hollows;
    let s = '';
    // the light: a pool on the road with a soft shaft from above-right, breathing slowly
    if (li > 0) {
      const br = .5 + .5 * Math.sin(t * .9), R0 = 170 + lv * 90 + br * 10;
      s += `<g opacity="${f2(li)}">` + fill(`M${lx + 520} -40L${lx + 760} -40L${lx + 140} ${ly}L${lx - 120} ${ly}Z`, RWP.glow, `opacity="${f2(.1 + .06 * lv)}"`);
      s += ell(lx, ly, R0 * 1.9, R0 * .5, RWP.glow, `opacity="${f2(.22 + .18 * lv)}"`) + ell(lx, ly, R0 * 1.2, R0 * .32, '#fff3d0', `opacity="${f2(.3 + .25 * lv)}"`) + ell(lx, ly, R0 * .6, R0 * .16, '#fffaf0', `opacity="${f2(.35 + .3 * lv)}"`);
      s += circ(lx, ly - 40, R0 * 1.6, 'url(#stGlow)', `opacity="${f2(.35 + .4 * lv)}"`);
      for (let i = 0; i < 10; i++) { const ph = (t * .12 + hash(i * 3.3)) % 1, a = hash(i * 7.7) * Math.PI * 2; s += circ(lx + Math.cos(a) * (60 + ph * 140), ly - 20 - ph * 200, 2.5 + hash(i) * 2, '#fff6dc', `opacity="${f2(Math.sin(ph * Math.PI) * (.5 + .4 * lv))}"`); }
      s += `</g>`;
    }
    // running prints: from far up the road down to the hollows, a wide stride, alternating feet
    const run = clamp(o.run || 0);
    for (let i = 0; i < RUN_N; i++) {
      const k = clamp(run * RUN_N - i); if (k <= 0) break;
      const u = lerp(.16, .66, i / (RUN_N - 1)), [x, y] = ROAD(u), sc = .35 + u * .9, side = i % 2 ? 1 : -1;
      const [x2, y2] = ROAD(Math.min(1, u + .02)), rot = Math.atan2(y2 - y, x2 - x) * 57 - 90;
      s += `<g opacity="${f2(k)}">` + printD(x + side * 14 * sc, y, sc, rot + 180) + `</g>`;
    }
    // kneeling: a puff of dust, then two hollows side by side
    const kn = clamp(o.kneel || 0);
    if (kn > 0) {
      [[-36, 0], [36, 3]].forEach(([ox, oy]) => s += ell(hx + ox, hy + oy + 3, 44, 15, RWP.dustLit, `opacity="${f2(kn * .8)}"`) + ell(hx + ox, hy + oy, 40, 13, RWP.dustDk, `opacity="${f2(kn)}"`) + ell(hx + ox, hy + oy - 3, 30, 8, mx(RWP.dustDk, RWP.trunkDk, .3), `opacity="${f2(kn)}"`));
      [[-34, -26], [34, -24]].forEach(([ox, oy]) => s += printD(hx + ox, hy + oy, .9, 180 + ox * .2).replace('<g ', `<g opacity="${f2(kn)}" `));
      const pf = clamp(kn * 1.6), po = Math.sin(pf * Math.PI);
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * .13), d = 30 + pf * 70; s += circ(hx + Math.cos(a) * d * 1.4, hy - 6 + Math.sin(a) * d * .5, 14 + pf * 16, RWP.dustLit, `opacity="${f2(.55 * po)}"`); }
    }
    // the money bag: beside the hollows, then dragged away up the road (it leads a drag line; prints walk beside it)
    const bg = clamp(o.bag || 0), aw = clamp(o.away || 0);
    const awayPos = k => { const u = lerp(.86, .2, k), [x, y] = ROAD(u); return [x + roadW(y) * .16, y, .35 + u * .9, u]; };
    if (aw > 0) {
      // drag line from the hollows to the bag's current place
      let d = '';
      for (let i = 0; i <= 30; i++) { const k = Math.min(aw, i / 30 * aw), [x, y] = awayPos(k); d += `${i ? 'L' : 'M'}${f1(x + 20 * (.35 + (1 - k)))} ${f1(y + 4)}`; }
      s += strokeP(d, RWP.dustDk, 6, 'opacity=".7"');
      // walking prints, shorter stride; the turned pair at the halfway point faces back toward the light
      for (let i = 0; i < AWAY_N; i++) {
        const ki = i / (AWAY_N - 1); if (ki > aw + .001) break;
        const [x, y, sc, u] = awayPos(ki), side = i % 2 ? 1 : -1, [cx0, cy0] = ROAD(u), [x2, y2] = ROAD(Math.max(0, u - .02)), rot = Math.atan2(y2 - cy0, x2 - cx0) * 57 - 90;
        const turned = Math.abs(ki - .5) < .5 / (AWAY_N - 1) + .001;
        s += printD(x - 34 * sc + side * 12 * sc, y, sc, turned ? rot + 180 : rot);
      }
    }
    if (bg > 0) {
      const [bx, by, bs] = aw > 0 ? (([x, y, sc]) => [x + 24 * sc, y, sc * 1.2])(awayPos(aw)) : [RW.E3.road.bag[0], RW.E3.road.bag[1], 1.1];
      s += moneyBag(bx, by, bs * .92 * (aw > 0 ? 1 : Ease.back(bg)), { op: clamp(bg * 2), rot: aw > 0 ? Math.sin(t * 6) * 3 : 0 });
    }
    // olive leaves turning in the breeze (still at the loving moment)
    const lf = o.leaves === undefined ? 1 - lv : o.leaves;
    if (lf > 0) for (let i = 0; i < 6; i++) { const ph = (t * .08 + i / 6) % 1, x = lerp(1900, 200, ph), y = 380 + hash(i * 3.7) * 400 + Math.sin(ph * 12 + i) * 30; s += `<g opacity="${f2(lf * Math.sin(ph * Math.PI))}">` + G(x, y, .9, ph * 600 + i * 50, fill('M0 -10C6 -6 6 6 0 10C-6 6 -6 -6 0 -10Z', RWP.oliveLit) + fill('M0 -10C6 -6 6 6 0 10Z', RWP.oliveDk)) + `</g>`; }
    return s;
  };

  // ───────── Barnabas: the field (r14) ─────────
  RW.e3Field = () => {
    let s = `<defs>${lgrad('e3FdSky', [[0, '#e9d7b8'], [.55, '#f4dfba'], [1, '#f8e8c8']])}</defs>` + fill(rect(-100, -100, 2120, 1280), 'url(#e3FdSky)');
    s += circ(380, 300, 120, '#fcefd4', 'opacity=".6"') + circ(380, 300, 70, '#fdf4e2');
    s += fill('M0 470C300 420 600 430 900 450C1200 470 1500 420 1920 440V600H0Z', mx(RWP.hill1, '#efe0c4', .45)) + fill('M0 540C400 500 900 520 1300 520C1600 520 1800 510 1920 520V700H0Z', mx(RWP.hill2, '#efe0c4', .25));
    const rq = RR(57); for (let i = 0; i < 24; i++) { const ox = 60 + i * 80 + rq() * 40, oy = 548 + rq() * 14, orr = 10 + rq() * 8; s += fill(rect(ox - 2, oy, 4, orr * .9), mx(RWP.trunk, '#efe0c4', .4)) + circ(ox, oy - orr * .3, orr, mx(RWP.olive, '#efe0c4', .35)); }
    // the small field: a perspective plot of ripe barley running away from us inside a low field-stone wall
    s += fill('M-100 600C500 580 1400 580 2020 600V1180H-100Z', RWP.hill3) + pat('M-100 600C500 580 1400 580 2020 600V1180H-100Z', 'dots', 'd', .05);
    const FN = [[150, 940], [1790, 940]], FF = [[660, 612], [1330, 606]];
    const fieldD = `M${FN[0]}L${FF[0]}L${FF[1]}L${FN[1]}Z`;
    let rows = '';
    for (let i = 0; i <= 18; i++) { const u = i / 18; rows += `M${f1(lerp(FN[0][0], FN[1][0], u))} 940L${f1(lerp(FF[0][0], FF[1][0], u))} ${f1(lerp(FF[0][1], FF[1][1], u))}`; }
    let heads = ''; const rh = RR(41);
    for (let j = 0; j < 22; j++) { const v = Math.pow(j / 21, 1.6), y = lerp(616, 930, v), kk = .3 + v; for (let i = 0; i < 34; i++) { const u = (i + rh() * .8) / 34, x = lerp(lerp(FF[0][0], FN[0][0], v), lerp(FF[1][0], FN[1][0], v), u); heads += `M${f1(x)} ${f1(y)}l${f1(2 * kk)} ${f1(-12 * kk)}`; } }
    s += fill(fieldD, mx(PAL.ochreLit, PAL.honeyLit, .45)) + clipG(fieldD, fill('M1000 560H2000V1080H1250Z', PAL.ochreDk, 'opacity=".14"') + strokeP(rows, PAL.ochre, 5, 'opacity=".55"') + strokeP(heads, PAL.ochreDk, 3, 'opacity=".45"'));
    const wallE = `M${FN[0]}L${FF[0]}L${FF[1]}L${FN[1]}`;
    s += strokeP(wallE, RWP.stoneDk, 20, 'stroke-linejoin="round"') + strokeP(wallE, RWP.stone, 10, 'stroke-dasharray="26 7" transform="translate(0 -6)" stroke-linejoin="round"');
    s += oliveTree(470, 760, 1.25, 31, { fruit: 1 }) + oliveTree(1560, 690, .9, 33);
    // the boundary marker stone and a little watch hut of field stones
    s += `<g transform="translate(1250 720) scale(.8)">` + fill('M-24 0V-90Q0 -104 24 -90V0Z', RWP.stone) + fill('M6 0V-96Q16 -94 24 -90V0Z', RWP.stoneDk) + strokeP('M-12 -60H12M-12 -44H12', RWP.stoneDk, 3) + `</g>`;
    s += `<g transform="translate(860 612) scale(.7)">` + fill('M-50 0V-60L0 -90L50 -60V0Z', RWP.stone) + fill('M10 0V-84L50 -60V0Z', RWP.stoneDk) + fill('M-14 0V-36H14V0Z', RWP.trunkDk) + `</g>`;
    // the grass verge in front, a footpath along it, flowers
    s += fill('M-100 940H2020V1180H-100Z', mx(RWP.olive, RWP.hill3, .45)) + fill('M-100 990C600 980 1300 984 2020 994V1040C1300 1030 600 1026 -100 1036Z', RWP.dust);
    [[240, 1066], [560, 1074], [880, 1068], [1300, 1076], [1500, 1066]].forEach(([fx, fy], i) => s += GEO.tuft(fx, fy, 1, { col: RWP.oliveDk }) + GEO.flower(fx + 30, fy - 4, 9, i % 2 ? PAL.roseLit : PAL.ochreLit));
    if (FK.sheep) s += FK.sheep(1640, 976, .62, { dir: -1 }) + FK.sheep(1800, 1000, .58, { dir: 1, lying: 1 });
    return STYLE.paint(s, 'paint') + paperFinish();
  };
  RW.e3FieldLive = (t) => {
    let s = '';
    // a breeze wave rolling across the barley (a pale band moving away from us)
    const ph = (t * .12) % 1, wy = lerp(940, 610, ph), ww = lerp(60, 14, ph);
    const FD = 'M150 940L660 612L1330 606L1790 940Z';
    s += clipG(FD, ell(960, wy, 1200, ww, PAL.honeyLit, `opacity="${f2(.35 * Math.sin(ph * Math.PI))}"`));
    // a row of near barley heads swaying along the front edge
    let d = '';
    for (let i = 0; i < 40; i++) { const x = 180 + i * 40, sw = Math.sin(t * 1.6 + i * .5) * 7; d += `M${x} 944q${f1(sw / 2)} -20 ${f1(sw)} -40`; }
    s += strokeP(d, PAL.ochreDk, 3, 'opacity=".7"');
    for (let i = 0; i < 40; i++) { const x = 180 + i * 40, sw = Math.sin(t * 1.6 + i * .5) * 7; s += ell(x + sw, 898, 5, 12, PAL.ochre, `transform="rotate(${f2(sw * 2)} ${f1(x + sw)} 898)"`); }
    for (let i = 0; i < 3; i++) { const p2 = (t * .05 + i / 3) % 1, x = lerp(-100, 2000, p2), y = 220 + i * 40 + Math.sin(p2 * 20) * 10; s += strokeP(`M${f1(x - 14)} ${f1(y)}q7 -7 14 0q7 -7 14 0`, PAL.inkSoft, 3, 'opacity=".6"'); }
    return s;
  };

  // ───────── Barnabas: the doorstep and the open doors (r14-r15) ─────────
  // The doorway (x 760..1160, y 300..900) is LEFT TRANSPARENT in the plate: draw rw_e3table (or anything) behind it.
  // RW.e3DoorLive draws the two door leaves (o.open 0..1 swings them inward, foreshortening), the bag on the
  // doorstep (o.bag 0..1 sets it down), warm light spilling out over the step as the doors open, the lamp's flame.
  RW.e3Door = () => {
    const [dx, dy, dw, dh] = RW.E3.door.doorway;
    let s = `<defs>${lgrad('e3DrSky', [[0, '#c9b8a8'], [1, '#e8cfae']])}</defs>`;
    // the house front: dusk-lit limestone blocks with a doorway hole (evenodd), an arch of dressed stone over it
    const wall = `M-100 -100H2020V1180H-100Z M${dx} ${dy + 60}A${dw / 2} 60 0 0 1 ${dx + dw} ${dy + 60}V${dy + dh}H${dx}Z`;
    let blocks = fill(wall, lit(mx(RWP.stone, '#c9a98a', .2), .08), 'fill-rule="evenodd"');
    const r = RR(77);
    for (let y = -20, row = 0; y < 1100; y += 76, row++) for (let x = -(row % 2) * 90 - 40; x < 1960; x += 180) { const bc = mx(mx(RWP.stone, RWP.stoneDk, .15 + r() * .3), '#c9a98a', .18); blocks += fill(rect(x + 4, y + 4, 172, 68), bc) + fill(rect(x + 4, y + 4, 172, 8), lit(bc, .12), 'opacity=".7"'); }
    const wid = uid('e3dw');
    s += `<clipPath id="${wid}"><path d="${wall}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${wid})">${blocks}</g>`;
    s += `<path d="M${dx - 30} ${dy + 60}A${dw / 2 + 30} 90 0 0 1 ${dx + dw + 30} ${dy + 60}" stroke="${RWP.stoneDk}" stroke-width="40" fill="none"/><path d="M${dx - 30} ${dy + 56}A${dw / 2 + 30} 90 0 0 1 ${dx + dw + 30} ${dy + 56}" stroke="${lit(RWP.stone, .2)}" stroke-width="8" fill="none"/>`;
    s += fill(rect(dx - 34, dy + 60, 30, dh - 60), RWP.stoneDk) + fill(rect(dx + dw + 4, dy + 60, 30, dh - 60), mx(RWP.stoneDk, PAL.barkDk, .2));
    // the doorstep
    s += fill(`M${dx - 70} ${dy + dh}H${dx + dw + 70}L${dx + dw + 90} ${dy + dh + 50}H${dx - 90}Z`, RWP.stone) + fill(`M${dx - 90} ${dy + dh + 50}H${dx + dw + 90}V${dy + dh + 66}H${dx - 90}Z`, RWP.stoneDk);
    // the street: packed earth, the bottom of the frame
    s += fill(`M-100 ${dy + dh + 66}H2020V1180H-100Z`, RWP.dustDk) + pat(`M-100 ${dy + dh + 66}H2020V1180H-100Z`, 'dots', 'd', .06);
    // a little window with a lattice and a pot of herbs; the wall lamp bracket (flame is live)
    s += fill(rect(1300, 420, 160, 180), PAL.barkDk) + fill(rect(1310, 430, 140, 160), mx(PAL.honeyLit, PAL.ochre, .4)) + pat(rect(1310, 430, 140, 160), 'lattice', 'd', .5) + fill(rect(1290, 600, 180, 16), RWP.stoneDk);
    s += G(1380, 600, 1, 0, fill('M-30 0L-24 -40H24L30 0Z', PAL.coral) + fill('M6 0L10 -40H24L30 0Z', PAL.coralDk) + GEO.tuft(-10, -40, .8, { col: PAL.sage }) + GEO.tuft(12, -40, .7, { col: PAL.sageDk }));
    const [lpx, lpy] = RW.E3.door.lamp;
    s += strokeP(`M${lpx - 60} ${lpy - 60}h40v60`, PAL.barkDk, 8) + G(lpx - 20, lpy + 10, 1, 0, fill('M-30 0Q0 18 30 0L24 -10H-24Z', PAL.ochreDk) + fill('M30 0L46 -8L40 4Z', PAL.ochreDk));
    // a cat sitting by the wall, sparrows on the street
    if (FK.cat) s += FK.cat(560, 980, .5, {});
    if (FK.bird) s += FK.bird(1560, 1000, .7, { dir: -1, peck: 1 }) + FK.bird(1640, 1004, .64, { dir: -1 });
    return STYLE.paint(s, 'paint') + paperFinish();
  };
  RW.e3DoorLive = (t, o = {}) => {
    const [dx, dy, dw, dh] = RW.E3.door.doorway, op = clamp(o.open || 0), bg = clamp(o.bag === undefined ? 1 : o.bag);
    let s = '';
    // warm light spilling out over the step and street as the doors open
    if (op > 0) s += fill(`M${dx} ${dy + dh}H${dx + dw}L${dx + dw + 260} 1080H${dx - 260}Z`, '#fbe2a8', `opacity="${f2(.32 * op)}"`) + ell(dx + dw / 2, dy + dh + 30, 300 * op + 50, 40, '#fff0c8', `opacity="${f2(.3 * op)}"`);
    // two door leaves swinging inward (foreshortened toward the jambs), planks, iron straps, a ring handle
    const leaf = (side) => {
      const w = dw / 2, k = Math.max(.08, Math.cos(op * Math.PI * .46)), x0 = side < 0 ? dx : dx + dw;
      const g = `<g transform="translate(${x0} 0) scale(${f2(side < 0 ? k : -k)} 1)">` + fill(`M0 ${dy + dh}V${dy + 60}A${w} 60 0 0 1 ${w} ${dy}V${dy + dh}Z`, PAL.wood) + fill(`M${w * .7} ${dy + dh}V${dy + 4}A${w} 60 0 0 1 ${w} ${dy}V${dy + dh}Z`, PAL.woodDk) + strokeP(`M${w * .25} ${dy + 30}V${dy + dh}M${w * .5} ${dy + 10}V${dy + dh}M${w * .75} ${dy + 2}V${dy + dh}`, PAL.woodDk, 3) + fill(rect(0, dy + 150, w, 16), PAL.inkSoft) + fill(rect(0, dy + dh - 150, w, 16), PAL.inkSoft) + `<circle cx="${w - 34}" cy="${dy + dh / 2 + 40}" r="14" fill="none" stroke="${PAL.inkSoft}" stroke-width="5"/>` + `</g>`;
      return op > .02 ? `<g opacity="${f2(1)}">${g}</g>` : g;
    };
    s += leaf(-1) + leaf(1);
    // the bag of money set down on the doorstep
    if (bg > 0) {
      const [bx, by] = RW.E3.door.bag, dropY = (1 - Ease.out(clamp(bg * 1.3))) * -160;
      s += moneyBag(bx, by + dropY, 1.1);
    }
    // the lamp flame
    const [lpx, lpy] = RW.E3.door.lamp, fk = .5 + .3 * noise(t * 6, 3);
    s += circ(lpx - 20, lpy - 10, 90 + fk * 20, 'url(#stGlow)', `opacity="${f2(.6 + .2 * fk)}"`) + G(lpx - 20, lpy, 1, noise(t * 3, 5) * 8, GEO.flame(0, 0, .22 + fk * .04, { t, cols: [PAL.ochre, PAL.honeyLit, PAL.milk] }));
    return s;
  };

  // ───────── Barnabas: the shared table (r15) ─────────
  RW.e3Table = () => {
    let s = fill(rect(-100, -100, 2120, 1280), mx(PAL.woodDk, PAL.bark, .4));
    // the room: warm plastered walls receding, two open windows with the evening sky, rafters
    s += fill('M560 160H1360V700H560Z', mx(PAL.paper2, PAL.ochreLit, .3)) + fill('M0 0L560 160V700L0 1080Z', mx(PAL.paper3, PAL.ochre, .3)) + fill('M1920 0L1360 160V700L1920 1080Z', mx(PAL.paper3, PAL.woodLit, .3));
    s += fill('M-100 -100H2020L1360 160H560Z', mx(PAL.wood, PAL.woodDk, .4)) + strokeP('M300 0L760 160M960 0V160M1620 0L1160 160M0 60L560 190M1920 60L1360 190', PAL.barkDk, 10, 'opacity=".7"');
    [[160, 300, 220, 300], [1540, 300, 220, 300]].forEach(([wx, wy, ww, wh], i) => { const sk = i ? -1 : 1; s += fill(`M${wx} ${wy}L${wx + ww} ${wy + 40 * sk}V${wy + wh - 40 * sk}L${wx} ${wy + wh}Z`, '#f0c890') + fill(`M${wx} ${wy + wh * .6}L${wx + ww} ${wy + wh * .6 + 10 * sk}V${wy + wh - 40 * sk}L${wx} ${wy + wh}Z`, mx(PAL.sage, '#f0c890', .4)) + strokeP(`M${wx} ${wy}L${wx + ww} ${wy + 40 * sk}V${wy + wh - 40 * sk}L${wx} ${wy + wh}Z`, PAL.barkDk, 10) + strokeP(`M${wx + ww / 2} ${wy + 20 * sk}V${wy + wh - 20 * sk}M${wx} ${wy + wh / 2}L${wx + ww} ${wy + wh / 2}`, PAL.barkDk, 6) + fill(`M${wx - 14} ${wy + wh + 2}L${wx + ww + 14} ${wy + wh - 40 * sk - 2}V${wy + wh - 40 * sk + 14}L${wx - 14} ${wy + wh + 18}Z`, PAL.woodLit); });
    s += fill('M560 700H1360L2020 1180H-100Z', mx(PAL.wood, PAL.woodDk, .3)) + strokeP('M760 700L360 1080M960 700V1080M1160 700L1560 1080M620 760H1300M480 860H1440', PAL.woodDk, 4, 'opacity=".5"');
    // the long table running away from us, a linen runner, benches either side
    const tb = 'M840 560H1080L1460 1000H460Z';
    s += fill('M800 600H1120L1520 1080H400Z', PAL.barkDk, 'opacity=".35"');
    s += fill('M830 590H1090L1470 1040H450Z', PAL.woodDk) + fill(tb, PAL.woodLit) + fill('M900 560H1020L1200 1000H720Z', mx(PAL.paper, PAL.paper2, .5)) + pat('M900 560H1020L1200 1000H720Z', 'stripes', 'd', .05);
    s += fill('M700 600H800L560 1000H380Z', PAL.wood) + fill('M1120 600H1220L1540 1000H1360Z', PAL.wood);
    s += fill(rect(700, 600, 100, 12), PAL.woodDk) + fill(rect(1120, 600, 100, 12), PAL.woodDk) + [706, 788, 1126, 1208].map(lx => fill(rect(lx, 612, 7, 84), PAL.barkDk)).join('');
    s += fill(rect(840, 560, 240, 16), PAL.woodDk) + fill(rect(850, 576, 9, 124), PAL.barkDk) + fill(rect(1061, 576, 9, 124), PAL.barkDk);
    // places: a cup and a broken loaf at each, olive dishes, a jug
    RW.E3.table.places.forEach(([px, py], i) => {
      const k = .5 + (py - 560) / 440 * .7;
      s += G(px + (px < 960 ? 40 : -40) * k, py - 8 * k, k, 0, fill('M-14 0L-12 -26H12L14 0Z', i % 2 ? PAL.coral : PAL.teal) + fill('M4 0L6 -26H12L14 0Z', i % 2 ? PAL.coralDk : PAL.tealDk) + ell(0, -26, 12, 4, i % 2 ? PAL.coralLit : PAL.tealLit));
      s += G(px, py, k, 0, ell(0, 0, 34, 12, PAL.paper3) + fill('M-26 -4C-26 -26 -4 -30 -2 -6Z', PAL.ochre) + fill('M2 -6C4 -30 26 -26 26 -4Z', PAL.ochreDk) + strokeP('M-20 -14l8 -6M8 -18l8 4', PAL.ochreLit, 2));
    });
    s += G(960, 700, .8, 0, fill('M-30 0C-40 -40 -24 -70 -14 -80H14C24 -70 40 -40 30 0Z', PAL.coral) + fill('M6 -80H14C24 -70 40 -40 30 0H10Z', PAL.coralDk) + fill('M-14 -80H14V-96H-14Z', PAL.coralDk) + strokeP('M30 -60q30 0 20 30', PAL.coralDk, 8));
    s += G(960, 820, .9, 0, ell(0, 0, 60, 16, PAL.paper3) + [[-30, -4], [-10, -8], [10, -6], [30, -4], [0, 2]].map(([ox, oy]) => ell(ox, oy, 8, 6, PAL.mossDk)).join(''));
    // hanging oil lamps (flames live), their chains
    RW.E3.table.lamps.forEach(([lx, ly]) => s += ln(lx, 0, lx, ly - 30, PAL.inkSoft, 4) + G(lx, ly, 1, 0, fill('M-40 0Q0 30 40 0L30 -14H-30Z', PAL.ochreDk) + fill('M40 0L60 -12L52 4Z', PAL.ochreDk) + fill('M-30 -14H30L26 -24H-26Z', PAL.ochre)));
    // near: the table's end edge and a bench end in shade (frames the bottom)
    s += fill('M420 1000H1500V1080H420Z', PAL.woodDk) + fill('M420 1000H1500V1012H420Z', PAL.woodLit);
    if (FK.cat) s += FK.cat(1700, 1000, .55, {});
    return STYLE.paint(s, 'paint') + paperFinish();
  };
  // live: lamp flames and glow, steam from the bread, sparrows sharing crumbs under the window; o.spill 0..1: coins
  //   pour out of the bag at the near end and slide up the table to every place
  RW.e3TableLive = (t, o = {}) => {
    let s = '';
    RW.E3.table.lamps.forEach(([lx, ly], i) => { const fk = .5 + .3 * noise(t * 6, i * 3); s += circ(lx + 30, ly, 300 + fk * 30, 'url(#stGlow)', `opacity="${f2(.32 + .08 * fk)}"`) + circ(lx + 50, ly - 20, 60, 'url(#stGlow)', `opacity="${f2(.7 + .2 * fk)}"`) + G(lx + 50, ly - 14, 1, noise(t * 3, i) * 8, GEO.flame(0, 0, .2 + fk * .04, { t: t + i, cols: [PAL.ochre, PAL.honeyLit, PAL.milk] })); });
    RW.E3.table.places.forEach(([px, py], i) => { const k = .5 + (py - 560) / 440 * .7, ph = (t * .4 + i * .3) % 1; s += strokeP(`M${f1(px)} ${f1(py - 30 * k - ph * 60 * k)}q${f1(8 * k)} ${f1(-10 * k)} 0 ${f1(-20 * k)}q${f1(-8 * k)} ${f1(-10 * k)} 0 ${f1(-20 * k)}`, PAL.milk, 3 * k, `opacity="${f2(.5 * Math.sin(ph * Math.PI))}"`); });
    const sp = clamp(o.spill || 0);
    if (sp > 0) {
      const [bx, by] = RW.E3.table.bag;
      s += moneyBag(bx, by, 1.1, { coins: false, rot: -14 * sp });
      RW.E3.table.places.forEach(([px, py], i) => {
        const k = clamp(sp * 1.6 - i * .08); if (k <= 0) return;
        const e = Ease.out(k), x = lerp(bx, px + (px < 960 ? 24 : -24), e), y = lerp(by - 60, py + 6, e) - Math.sin(e * Math.PI) * 40, sc = lerp(1, .5 + (py - 560) / 440 * .7, e);
        s += coinV(x, y, 13 * sc, { spin: (1 - e) * 8 }) + (e > .95 ? star4(x - 6 * sc, y - 6 * sc, 8 * sc, PAL.milk, Math.max(0, Math.sin(t * 3 + i))) : '');
      });
    }
    if (FK.bird) s += FK.bird(220, 590, .5, { dir: 1, peck: Math.sin(t * 4) > .3 ? 1 : 0 }) + FK.bird(300, 576, .46, { dir: -1, peck: Math.sin(t * 4 + 2) > .3 ? 1 : 0 });
    return s;
  };

  // ───────── the memory verse (r17-r18): the illuminated page with an "N" initial ─────────
  RW.E3.verse = { text: 'o man can serve two masters: for either he will hate the one, and love the other; or else he will hold to the one, and despise the other. Ye cannot serve God and mammon.', ref: 'Matthew 6:24', initial: 'N', size: 44 };
  // RW.e3Verse(p, hl): the verse text on rw_illumN; p 0..1 writes the words on, hl 0..1 reads them along (karaoke ink)
  RW.e3Verse = (p = 1, hl) => RW.illuminatedText({ text: RW.E3.verse.text, ref: RW.E3.verse.ref, size: RW.E3.verse.size, p, hl });

})();
