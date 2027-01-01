// s1/ep005.js: new art for Episode 5, "Scarcity: Why We Can't Have Everything" (art style 2 only). API at the top.
'use strict';
/* API-BEGIN
   EPISODE 5 ART (style 2 only; this file only DEFINES things). All world coordinates assume the default camera
   [960,540,1] framing x 0..1920, y 0..1080. "Live" functions return SVG strings for one frame.

   SETS.e5 = E5 = { BOX: {...}, at: {...landmarks...}, TOD, ... }
   ── THE WEEPING WILLOW AT WILLOW CREEK (recurring: Ep5 dusk, Ep9 day/night, Ep10 dawn mist) ── box E5.BOX.willow
     (= {x:-400,y:-200,w:3200,h:1500})
     E5.willowBack(o)  parallax .4, k 1.0: sky, sun/moon, far hills.      o.time dusk|day|night|dawn (default dusk)
     E5.willowMid(o)   parallax 1, k 1.3: far bank, the creek, the near bank, the FLAT STONE, the willow (trunk x 620,
                       base y 846; strands end above y ~800 on the bank and trail into the water right of x 1330).
                       o.time; o.dug (a low mound on the dig spot); o.holes (true = 36, or a number: Ep10's holes);
                       o.holesSeed; o.pile [x,y] (Ep9's dirt pile); o.mist (Ep10; automatic at dawn)
     E5.willowFront(o) parallax 1.2, k 1.2: reeds in the lower corners.    o.time
     E5.willowLive(t,o) swaying strands (draw after willowMid, before characters), water rings, drifting leaves,
                       fireflies. o.time, o.wind (1; 2 = the gust that tips the pinecone), o.fireflies 0..1
     E5.at.willow: ground(x) (the walking surface y), waterX(y) (the creek's near edge), trunk {x,base,top},
                   dig [858,853] (the spot between the right roots), stone {x:1422, top:946, x0:1330, x1:1515},
                   hops [[x,y] x8]: hops[0] = the stone, hops[1..7] = the seven hops, hops[7] = the dig spot;
                   edge / plop / far (the pinecone's path), hazelScale .8 (Hazel's size here), text [960,150],
                   camRoots [820,760,1.7], camStone [1240,760,1.5], camWide [960,540,1]
     E5.pineconeAt(u)  u 0..1: wobble and tip at the dig spot (0-.1), roll down the bank (-.42), plop (.48),
                       drift AWAY upstream-far (downstream is away from camera) shrinking to .32 and out (.9-1).
                       Returns {x, y, rot, s, wet, float, splash 0..1 (ring), out 0..1}; draw with PROP.pinecone.
     E5.willowGround(x) = E5.at.willow.ground
   ── AMONG THE ROOTS (the cold open's low close-up) ── box E5.BOX.roots (= E5.BOX.full {x:-200,y:-200,w:2320,h:1480})
     E5.rootsBack(o)   parallax 1, k 1.2: the willow's foot (left), two arching roots framing the spot, strands above
     E5.rootsFront(o)  parallax 1.25, k 1.2: grass blades and a root tip in the near corners
     E5.digLive(t,o)   the hole at E5.at.roots.dig [960,842]: o.hole 0..1 (dug), o.fill 0..1 (soil pushed back),
                       o.flat 0..1 (patted smooth), o.coins [{p}] (each coin's drop 0..1, >= 1 lies in the hole),
                       o.pinecone {rot, wob 0..1, drop 0..1, dx}, o.clods (running phase: soil flies), o.glint 0..1
     E5.at.roots: dig, holeR [124,36], paws [960,842] (CH.hazelPaws origin), coinIn, cam [960,700,1]
   ── WILLOW CREEK BY NIGHT, FAR DOWNSTREAM (End tag) ── box E5.BOX.creek (BOX_F)
     E5.creekNight() k 1.2 (moon, far bank, water, lily pads); E5.creekNightFront() near reeds (parallax 1.25);
     E5.creekNightLive(t) moon shimmer, rings round the pads, fireflies.
     E5.at.creek: pad [1250,866], frog [1246,862] (CH.frog, night:1), drift(u) -> {x,y,rot,s} left to right
                  (passes the frog's pad at u ~ .62), moon [1500,190]
   ── THE LANE HOME AT GOLDEN HOUR ── box E5.BOX.lane {x:-400,y:-200,w:4400,h:1500}
     E5.laneBack() parallax .45, k 1.0; E5.laneMid() parallax 1, k 1.2; E5.laneFront() parallax 1.25, k 1.2
     E5.laneLive(t,o) the bush (o.rustle 0..1), drifting leaves, o.leaf 0..1 (the one leaf that startles her, from
                  leafFrom to o.leafTo [x,y]), low sun rays (o.rays false to hide)
     E5.at.lane: ground(x) (~930), tree [1500,880], bush [2520,912], stump [3200,930], leafFrom [1560,560],
                 sun [140,610] (low left: shadows fall RIGHT; CH.hazelShadow), walk x 0..3600
   ── DRESSING on recurring sets ──
     E5.shopDoor()      plate over shop_back (box E5.BOX.shopDoor, draw after shop_back, before shop_counter): a door
                        open onto the square in the right wall (it hides the shop's barrel). E5.at.shopDoor: stand
                        [1900,1000] (Felix), bell [1900,352], opening (path), window (the shop window's glass path)
     E5.shopDoorLive(t,{ring}) the bell (ring = seconds since rung)
     E5.shopWindowGlass(inner) clips inner (Glitz and Glam swooping past) to the window glass, mullions over it
     E5.libWindowFront() plate (box E5.BOX.libWin): the library window's mullions, sheen and sill. Draw the gray
                        squirrel and flowerpot clipped to E5.at.libWin.glass FIRST, then this plate. E5.at.libWin:
                        ledge 516, squirrel [916,516], pot [1014,516], s .6
     E5.farWillow({evening}) plate (box E5.BOX.farWillow): a small willow and creek glint on oak_back_ev's horizon
                        (draw with oak_back's parallax .4, right after it; foot E5.at.farWillow.base [1400,736]);
                        E5.farWillowSway(t) returns a transform for its <image>
     E5.acornStones(t,{lit, n, squash[]}) big acorns set in the recap floor; Sammy lands on E5.at.recap.stones[i]
     E5.labCards(t,{placed 0-10, squish 0..1, dimRest 0..1}) the 15 want cards on a rack along the Seed Lab bench and
                        the row of 10 acorns; E5.at.lab: cards[i] (bottom centres, y 752), acorns[i] (y 772), cardS .6
     E5.bubbleSwarm(t,{x,y,s,n 0-12,crowd 0..1,pop 0..1}) the panic spiral's thought bubbles round a head
     E5.goldBunting(x1,y1,x2,y2,t,n) Felix's cart bunting. E5.WANTS: the 15 card names. E5.TOD: the willow's skies.
   All sets: STYLE.paint on plates only; nothing moving is baked in.

   CHARACTERS (feet origin, facing right, {x, y, s, f, t, talk, blink, look, mood, pose}; f -1 flips)
   CH.hazel (extended; the recurring rig draws everything it already knows unchanged)
     new moods: tired (dark circles, heavy lids), sad, rueful, panic (gasp + bristling fur + sweat), scared,
                bright (the too-bright grin; o.twitch 0..1 flickers a lid)
     new options: tired 0..1, smudge (pencil smudges), bristle 0..1, sweat, lids 0..1, grin, lean (deg, forward
                about the feet), hop 0..1 (phase of one hop, o.hopH px, default 60), jump (px)
     new poses: board | write (the three-column plan on her clipboard; o.board {cross, ladder, blank}; o.speed for the
                pencil), holdUp (two coins), bag (o.bag 0..1 inflation), place (o.item acorn|coins|pinecone),
                squish, shrug, march (with bounce), pouch (paw clamped over the coin pouch), startle (pouch at the
                chest, fur up), hopTuck, dig, pat
   CH.hazelShadow(o) Hazel (any pose) flattened to one warm plane laid along the ground; o.len (2.2), o.flat (.34),
                o.col, o.op (.34). Origin: her feet.
   CH.hazelPaws(o) the cold open close-up: two paws from the top of frame. Origin = soil point (E5.at.roots.paws).
                o.act dig|push|pat|hold|place|scurry|idle, o.p 0..1, o.coins 0..2 (hold)
   CH.graySquirrel(o) Hazel-sized neighbour, gray, white belly, no bow. mood happy|busy|sly|startled; pose stand|
                hold|pop (pushes the acorn into a pot; o.p)|pat|peek; o.acorn true|'red'|'white'. Silent.
   CH.frog(o)   ~110 px wide; mood sleep (z's, breathing)|wake|happy; o.night 0..1 (moonlight tint), o.zzz. Silent.
   CH.sammy     adds o.shudder 0..1 (every feather on end, shaking)
   (Hazel walks home with CH.beetle from s1/ep003.js: {boat:false} for the beetle on the lane.)

   PROPS (origin and size at s 1 in each function's comment)
   PROP.pinecone({x,y,s,rot,wet,float,t,open})       recurring (Ep7's satchel too)
   PROP.planBoard({x,y,s,rot,coins,cross,ladder,total,have}) the three-column plan, big and readable; ladder = the
                    Act Two ranking 1 SEEDS, 2 GIFT (solved), 3 COSTUME (cross strikes it)
   PROP.titleClip({x,y,s,p,wFall})   the title crammed onto a clipboard; the W falls off
   PROP.thoughtBubble({x,y,s,icon,p,tail}) icons coin|weevil|magpie|hole|frost|calendar|pouch|question
   PROP.coinPouch5({x,y,s,col,coins}), PROP.paperBag({x,y,s,rot,k}), PROP.flowerpot({x,y,s,soil,acorn:'in',sprig})
   PROP.wantCard({x,y,s,rot,kind,acorn,dim}) 15 kinds (E5.WANTS); PROP.shopShelf({x,y,s,honey,flour,pat,t})
   PROP.chalkPie({x,y,s,p,hl,labels}) MONEY / TIME / STUFF / ENERGY in chalk
   PROP.fortBox({x,y,s,rot,open,sparkle,tag,t}) Felix's Fort-in-a-Box
   PROP.richKit({x,y,s,cloth,open,tag,mini,t}) Ep6's GET RICH QUICK KIT (velvet cloth whipped off; 5 COINS; the
                    smiley pebble, Lucky Visor and guidebook inside; mini = the Seed Lab model)
   PROP.ghostTag({x,y,s,t,p}), PROP.moth({x,y,s,t}), PROP.chalkFork({x,y,s,p}), PROP.berryStandModel({x,y,s}),
   PROP.pegFigure({x,y,s,who,wob,t}), PROP.firework({x,y,s,p,col}), PROP.ladderCard({x,y,s,rot,p,labels}),
   PROP.hopCount({x,y,s,n,p}) the 1-7 numerals for the hop count
   ICON.scarcity, ICON.tradeoff, ICON.resources, ICON.hourglass, ICON.ladder, ICON.openPaw (±50 px, for FX.vocab)

   RING WINDOW (no people: places, objects, animals, light). Plates 1920x1080 at k 2.0; RW.e5FOCUS holds push-in points.
   RW.e5Drought()  + RW.e5DroughtLive(t,{ravens, ravenC, dust})  dry brook bed, cracked earth, dead tree, the road to
                    the seaside town gate; two ravens wheel over the brook, heat shimmer
   RW.e5Gate()     + RW.e5GateLive(t,{sparrow})   the gate's arch, the bundle of sticks tied with twine, the open
                    doorway with warm light, the sparrow on the sill
   RW.e5Hearth()   + RW.e5HearthLive(t,{tremble, sift, drop, cake})   night: the clay barrel with a handful of flour at
                    the bottom, the little oil jar, the bowl and sieve, the hearth; the lamp's trembling light; flour
                    sifts, a drop of oil falls, a small round cake takes shape on the baking stone
   RW.e5Table()    + RW.e5TableLive(t,{day, lid})   morning after morning: sunrise in the window once per unit of day,
                    the barrel lid lifting on a handful more, the oil jar's glint, three steaming loaves on a table
                    set for three, the sparrow with crumbs on the sill
   RW.e5ThinRing(t, p)  overlay on RW.bark: a hair-thin gold ring traced in by p
   The memory verse uses RW.illuminated({initial:'B'}) + RW.illuminatedText (plate rw_illumB in shots_a.js).
API-END */
if (STYLE_V2) (function () {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, lune = STYLE.lune, pat = STYLE.pat, eyeV = STYLE.eye, browV = STYLE.brow;
  const { rect, poly, split } = GEO;
  const RR = GEO.R;
  // ───────── small drawing kit (local) ─────────
  const P2 = (x, y) => f1(x) + ' ' + f1(y);
  const pts = a => a.map(p => P2(p[0], p[1])).join('L');
  const polyD = a => 'M' + pts(a) + 'Z';
  const fill = (d, c, ex) => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (x, y, r, c, ex) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ell = (x, y, rx, ry, c, ex) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ellD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  const ln = (x1, y1, x2, y2, col, w, ex) => `<path d="M${P2(x1, y1)}L${P2(x2, y2)}" stroke="${col}" stroke-width="${w}" fill="none"${ex ? ' ' + ex : ''}/>`;
  const strokeP = (d, col, w, ex) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none"${ex ? ' ' + ex : ''}/>`;
  const opq = (o, inner) => o >= .999 ? inner : (o <= .001 ? '' : `<g opacity="${f2(o)}">${inner}</g>`);
  // a disc / ellipse in planes: shade lune lower right, lit lune upper left
  const ball = (x, y, r, c, k1 = .17, k2 = .14) => circ(x, y, r, c) + lune(x, y, r, r, 315, 115, dk(c, k1)) + lune(x, y, r * .88, r * .88, 170, 262, lit(c, k2));
  const oval = (x, y, rx, ry, c, k1 = .17, k2 = .14) => ell(x, y, rx, ry, c) + lune(x, y, rx, ry, 315, 115, dk(c, k1)) + lune(x, y, rx * .9, ry * .9, 170, 262, lit(c, k2));
  const Gt = (x, y, s, rot, inner, ex) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const shadowV = (x, y, rx, ry, op = .5) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, op * 1.7))}"/>`;
  const star4 = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  function clipG(d, inner, ex = '') { const id = uid('e5c'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${ex}>${inner}</g>`; }
  const clipFill = (d, clipD, col, op = 1) => clipG(d, fill(clipD, col, op < 1 ? `opacity="${f2(op)}"` : ''));
  const txt = (x, y, str, size, col, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 800}" font-size="${f1(o.max ? fitSize(str, o.max, size, o.font || 'Fraunces', o.weight || 800) : size)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.italic ? ' font-style="italic"' : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''} fill="${col}"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${esc(str)}</text>`;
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
  // Catmull-Rom spline through points (open, or closed with Z)
  function spline(p, closed = false) {
    const n = p.length; let d = `M${P2(p[0][0], p[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], p1 = p[i], p2 = p[(i + 1) % n], p3 = closed ? p[(i + 2) % n] : p[Math.min(n - 1, i + 2)];
      d += `C${P2(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)} ${P2(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)} ${P2(p2[0], p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  // a band tapering to points at both ends (or to a blunt end with ends<0) along a polyline: twigs, roots, willow strands
  function ribbon(p, w0, ends = .6, tipOnly = false) {
    const n = p.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const t = i / (n - 1), w = w0 * (tipOnly ? Math.pow(1 - t, ends) * (.35 + .65 * Math.min(1, t * 5)) : Math.pow(Math.max(0, Math.sin(Math.PI * t)), ends)) / 2;
      L.push([p[i][0] - dy * w, p[i][1] + dx * w]); R.push([p[i][0] + dy * w, p[i][1] - dx * w]);
    }
    return spline(L) + 'L' + spline(R.reverse()).slice(1) + 'Z';
  }
  // a wobbly ellipse (closed spline with a seeded radius wobble)
  function blob(x, y, rx, ry, seed, amp = .06, n = 20) { const r = RR(seed), q = []; for (let i = 0; i < n; i++) { const a = -i / n * Math.PI * 2, k = 1 + (r() - .5) * 2 * amp; q.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return spline(q, true); }
  const lgrad = (id, stops, o = {}) => `<linearGradient id="${id}" x1="${o.x1 || 0}" y1="${o.y1 || 0}" x2="${o.x2 || 0}" y2="${o.y2 === undefined ? 1 : o.y2}"${o.user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rgrad = (id, stops, ex = '') => `<radialGradient id="${id}"${ex}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  // sky rectangle: a flat-stop gradient plus faint horizontal gouache washes
  function skyRect(id, x, y, w, h, stops, seed, n = 10, wash = ['#ffffff', '#a9c0bc']) {
    let s = `<linearGradient id="${id}" x1="0" y1="${y}" x2="0" y2="${y + h}" gradientUnits="userSpaceOnUse">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    const r = RR(seed);
    for (let i = 0; i < n; i++) { const yy = y + 40 + i * (h * .62 / n) + r() * 30; s += `<rect x="${x}" y="${f1(yy)}" width="${w}" height="${f1(24 + r() * 34)}" fill="${wash[i % 2]}" opacity="${f2(.04 + r() * .05)}"/>`; }
    return s;
  }
  const coinV = (x, y, r, o) => STYLE.coin(x, y, r, o || {});
  const smooth = u => u * u * (3 - 2 * u);

  /* ═════════════════════════════ SETS ═════════════════════════════ */
  const E5 = SETS.e5 = { BOX: {}, at: {} };
  const BOX_O = { x: -400, y: -200, w: 3200, h: 1500 }, BOX_F = { x: -200, y: -200, w: 2320, h: 1480 };
  E5.BOX.full = BOX_F;

  // ───────── time of day (the willow is a continuity set: Ep5 dusk, Ep9 day and night, Ep10 dawn mist) ─────────
  const TOD = {
    day: { sky: [[0, '#98c8df'], [.34, '#b9dcea'], [.6, '#e0ebe0'], [.72, '#f2e7ca'], [1, '#f1dfba']], haze: '#d3e6ea', tint: null, k: 0, water: '#9dbcb6', glint: PAL.milk, sun: [330, 230, 46], cloud: {} },
    dusk: { sky: [[0, '#9a95ab'], [.28, '#c69fa3'], [.48, '#e6ae92'], [.6, '#f2c592'], [.7, '#f5d4a0'], [1, '#efd0a0']], haze: '#e8c4a4', tint: '#c08a74', k: .2, water: '#b8a0a6', glint: '#ffe3b2', sun: [1580, 602, 66], cloud: { col: '#f6dcc0', shade: '#e2b196' } },
    night: { sky: [[0, '#332f4e'], [.45, '#463f64'], [.7, '#585073'], [1, '#665d7d']], haze: '#635a79', tint: '#342f4f', k: .55, water: '#4e4868', glint: '#f2ead8', moon: [1560, 170, 50], cloud: { col: '#746b8a', shade: '#5f5676' } },
    dawn: { sky: [[0, '#b9c4cb'], [.4, '#dad5cd'], [.64, '#efdcc6'], [1, '#f4e2c8']], haze: '#e6e2d9', tint: '#d2ccc6', k: .2, water: '#b2c1c1', glint: '#fff4de', sun: [300, 640, 50], cloud: { col: '#f6efe4', shade: '#dfd6ca' } },
  };
  const todOf = o => TOD[o && o.time] || TOD.dusk;
  const tintOf = T => c => T.tint ? mx(c, T.tint, T.k) : c;
  E5.TOD = TOD;
  // a sky for any outdoor set of this episode
  function todSky(id, T, box, seed) {
    let s = skyRect(id, box.x, box.y, box.w, box.h, T.sky, seed, 9, T === TOD.night ? ['#4c5878', '#2a3350'] : ['#ffffff', '#a9c0bc']);
    if (T.sun) s += `<circle cx="${T.sun[0]}" cy="${T.sun[1]}" r="${f1(T.sun[2] * 7)}" fill="url(#stGlow)" opacity="${T === TOD.day ? .5 : .85}"/>` + GEO.sun(T.sun[0], T.sun[1], T.sun[2], { col: T === TOD.dusk ? '#f7d38c' : PAL.honeyLit });
    if (T.moon) {
      const [mx0, my0, mr] = T.moon, r = RR(seed + 3);
      for (let i = 0; i < 60; i++) { const x = box.x + r() * box.w, y = box.y + r() * box.h * .5; s += star4(x, y, 2 + r() * 4, '#f4f0e0', .35 + r() * .5); }
      s += `<circle cx="${mx0}" cy="${my0}" r="${mr * 4}" fill="#dfe6f2" opacity=".12"/><circle cx="${mx0}" cy="${my0}" r="${mr * 2}" fill="#e6ecf6" opacity=".14"/>` + circ(mx0, my0, mr, '#f3efdc') + lune(mx0, my0, mr, mr, 300, 120, '#ddd6bd') + circ(mx0 - 14, my0 - 10, mr * .18, '#e4ddc4') + circ(mx0 + 12, my0 + 14, mr * .12, '#e4ddc4');
    }
    return s;
  }
  // reeds and cattails (two-tone tapered blades)
  function reedBlade(x, y, h, lean, col) {
    const w = Math.max(5, h * .045), tx = x + lean, ty = y - h;
    return fill(`M${P2(x - w, y)}Q${P2(x + lean * .35 - w * .4, y - h * .55)} ${P2(tx, ty)}Q${P2(x + lean * .45, y - h * .5)} ${P2(x + .5, y)}Z`, lit(col, .08)) +
      fill(`M${P2(x + .5, y)}Q${P2(x + lean * .45, y - h * .5)} ${P2(tx, ty)}Q${P2(x + lean * .5 + w * .9, y - h * .48)} ${P2(x + w + 1, y)}Z`, dk(col, .18));
  }
  function cattail(x, y, h, lean, s, col) {
    const tx = x + lean * h * .25, ty = y - h;
    return strokeP(`M${P2(x, y)}Q${P2(x + lean * h * .05, y - h * .6)} ${P2(tx, ty)}`, col.stem, f1(3.6 * s)) +
      `<g transform="rotate(${f2(lean * 14)} ${f1(tx)} ${f1(ty + 30 * s)})"><rect x="${f1(tx - 9 * s)}" y="${f1(ty + 8 * s)}" width="${f1(18 * s)}" height="${f1(46 * s)}" rx="${f1(9 * s)}" fill="${col.head}"/><rect x="${f1(tx)}" y="${f1(ty + 10 * s)}" width="${f1(8 * s)}" height="${f1(42 * s)}" rx="${f1(4 * s)}" fill="${dk(col.head, .2)}"/></g>`;
  }
  function reeds(x, y, n, seed, hMax, F, o = {}) {
    const r = RR(seed); let g = '';
    for (let i = 0; i < n; i++) { const xx = x + (i - n / 2) * 18 + r() * 10, h = hMax * (.55 + r() * .45), le = (r() - .5) * 60 + (o.lean || 0); g += reedBlade(xx, y + r() * 6, h, le, F(i % 2 ? PAL.moss : PAL.sageDk)); }
    if (o.cattails !== false) for (let i = 0; i < Math.ceil(n / 3); i++) g += cattail(x + (i - n / 6) * 34 + r() * 10, y, hMax * (.9 + r() * .35), (r() - .5) * .6, .9, { stem: F(PAL.mossDk), head: F(PAL.bark) });
    return g;
  }
  const tuftsRow = (x0, x1, y, step, s, seed, F, o = {}) => { let g = ''; const r = RR(seed); for (let x = x0; x < x1; x += step * (.7 + r() * .6)) { const yy = (typeof y === 'function' ? y(x) : y) + r() * (o.dy || 14); if (o.skip && o.skip(x, yy)) continue; g += GEO.tuft(x, yy, s * (.8 + r() * .4), { col: F([PAL.moss, mx(PAL.sage, PAL.ochre, .25), PAL.sageDk][Math.floor(r() * 3)]), seed: seed + Math.round(x), n: 4 + Math.floor(r() * 3) }); } return g; };
  // a hand-cut stone: wobbly top face, a front face, a lit rim
  function stone(x, y, w, h, col, seed, o = {}) {
    const top = blob(x, y, w / 2, h * .32, seed, .07, 16);
    let s = '';
    if (o.water) s += fill(blob(x + 6, y + h * .55, w * .56, h * .28, seed + 1, .08, 14), o.water, 'opacity=".55"');
    s += fill(`M${P2(x - w / 2, y)}C${P2(x - w / 2, y + h * .5)} ${P2(x - w * .3, y + h * .62)} ${P2(x, y + h * .64)}C${P2(x + w * .32, y + h * .62)} ${P2(x + w / 2, y + h * .5)} ${P2(x + w / 2, y)}Z`, dk(col, .24));
    s += fill(top, col) + clipFill(top, `M${P2(x - w, y - h)}H${f1(x - w * .1)}L${f1(x - w * .3)} ${f1(y + h)}H${f1(x - w)}Z`, lit(col, .12));
    if (o.moss) s += fill(blob(x - w * .28, y - h * .08, w * .12, h * .08, seed + 2, .2, 10), o.moss);
    return s;
  }

  // ═════════════ SET: THE WEEPING WILLOW AT WILLOW CREEK ═════════════
  // A recurring place (Episodes 5, 9, 10). World px on BOX_O; the default camera [960,540,1] frames x 0..1920.
  // The creek runs away from the camera: its near edge (the waterline) comes down from the far point (1180,730)
  // through (1300,860) and the FLAT STONE (top face x 1330..1515, y 946) to the bottom edge at x ~1520; downstream is
  // AWAY, up toward the far point, where the willow's strands close over the water ("out of sight").
  const WIL = { trunk: 620, dig: [858, 853], stone: { x: 1422, top: 946, x0: 1330, x1: 1515 }, lip: 1150, ramp1: 1420 };
  // the walking surface: the bank top, then a grassy ramp down to the flat stone
  const willowGround = x => {
    if (x <= WIL.lip) return 846 + (x - 600) * .012 + Math.sin(x / 210) * 3;
    if (x <= WIL.ramp1) { const u = (x - WIL.lip) / (WIL.ramp1 - WIL.lip); return lerp(willowGroundA(WIL.lip), WIL.stone.top, smooth(u)); }
    return WIL.stone.top;
  };
  const willowGroundA = x => 846 + (x - 600) * .012 + Math.sin(x / 210) * 3;
  E5.willowGround = willowGround;
  // the waterline (near edge of the creek) as x at a given y, and the far bank edge
  const waterX = y => (y < 735 ? 1180 : y < 960 ? 1180 + 236 * Math.pow((y - 735) / 225, 1.15) : 1416 + (y - 960) * .38) + Math.sin(y / 37) * 3;
  const HOPS = (() => { const a = [[WIL.stone.x, WIL.stone.top]]; for (let k = 1; k <= 7; k++) { const x = Math.round(lerp(WIL.stone.x, WIL.dig[0], k / 7)); a.push([x, Math.round(willowGround(x))]); } return a; })();
  // the pinecone's fall, u 0..1: wobble and tip at the dig spot (0..1), roll down the bank (.1..), plop (.46), drift away
  E5.pineconeAt = (u, o = {}) => {
    const d = WIL.dig, edge = [1292, 856], plop = [1330, 884], far = [1262, 746];
    if (u < .1) { const k = u / .1; return { x: d[0], y: d[1] - 8, rot: Math.sin(k * 9) * 10 * k + k * 30, s: 1, wet: 0, float: 0 }; }
    if (u < .42) { const k = Ease.in((u - .1) / .32), x = lerp(d[0], edge[0], k), y = lerp(d[1] - 8, edge[1] - 8, k) + Math.sin(k * Math.PI) * -6; return { x, y, rot: 30 + (x - d[0]) * 1.6, s: 1, wet: 0, float: 0 }; }
    if (u < .48) { const k = (u - .42) / .06; return { x: lerp(edge[0], plop[0], k), y: lerp(edge[1] - 8, plop[1], k * k), rot: 30 + (edge[0] - d[0]) * 1.6 + k * 60, s: 1, wet: 0, float: 0, splash: 0 }; }
    const k = (u - .48) / .52, e = Ease.out(k);
    return { x: lerp(plop[0], far[0], e) + Math.sin(k * 9) * 6, y: lerp(plop[1], far[1], e) + Math.sin(k * 23) * 2, rot: 400 + k * 140, s: lerp(1, .32, e), wet: 1, float: 1, splash: clamp((u - .48) / .2), out: k > .9 ? (k - .9) / .1 : 0 };
  };
  E5.BOX.willow = BOX_O;
  E5.at.willow = {
    ground: willowGround, waterX, trunk: { x: WIL.trunk, base: 846, top: 300 }, dig: WIL.dig, stone: WIL.stone, hops: HOPS,
    edge: [1292, 856], plop: [1330, 884], far: [1262, 746], hazelScale: .8, text: [960, 150], sun: TOD.dusk.sun,
    camRoots: [820, 760, 1.7], camStone: [1240, 760, 1.5], camWide: [960, 540, 1],
  };

  // the willow: a leaning bole, limbs fountaining out, and clumps of hanging strands (a rounded head, 3-6 strands)
  function strandPts(x0, y0, len, bend, seed, t = 0, wind = 1) {
    const p = [], n = 9;
    for (let i = 0; i <= n; i++) { const u = i / n, sw = (Math.sin(t * 1.3 + seed * 1.7 + u * 2.2) * 9 + Math.sin(t * .7 + seed) * 5) * wind * u * u; p.push([x0 + bend * u * u + sw, y0 + len * u]); }
    return p;
  }
  // a leafy strand: a ribbon whose edges are notched (willow leaves), tapering to a point
  function strandD(p, w, seed) {
    const n = p.length, L = [], R = [], r = RR(seed);
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const u = i / (n - 1), ww = w * (u < .12 ? .7 + u * 2.5 : Math.pow(1 - u, .7)) / 2, nn = (i % 2 ? 1.22 : .82) + (r() - .5) * .2;
      L.push([p[i][0] - dy * ww * nn, p[i][1] + dx * ww * nn]); R.push([p[i][0] + dy * ww * (2.04 - nn), p[i][1] - dx * ww * (2.04 - nn)]);
    }
    return 'M' + pts(L) + 'L' + pts(R.reverse()) + 'Z';
  }
  function strandV(x0, y0, len, bend, w, col, seed, t, wind) {
    const p = strandPts(x0, y0, len, bend, seed, t, wind);
    return fill(strandD(p, w, seed), col) + fill(strandD(p.map(([x, y]) => [x + w * .16, y]), w * .42, seed + 9), dk(col, .13), 'opacity=".75"');
  }
  // where strands may end: short over the trunk, above the far point of the creek, long and trailing over the water
  const WTIP = (x, layer, r) => (layer && x > 470 && x < 800) ? 470 + r() * 70 : x < 1170 ? 610 + r() * 190 : x < 1330 ? 590 + r() * 90 : 840 + r() * 90;
  const WDOME = x => 150 + 270 * Math.pow(clamp((x - 800) / 640, -1.2, 1.2), 2);
  // clumps: [x, y, r, layer, seed]; strands hang from each head
  const CLUMPS = (() => {
    const r = RR(55), a = [];
    [[17, 200, 1420, 0], [14, 230, 1400, 1], [9, 260, 1160, 2]].forEach(([n, xa, xb, L]) => {
      for (let i = 0; i < n; i++) { const x = lerp(xa, xb, i / (n - 1)) + (r() - .5) * 40, y = WDOME(x) + L * 34 + (r() - .5) * 30; a.push([x, y, 62 + r() * 26 - L * 8, L, 100 * L + i]); }
    });
    return a;
  })();
  const clumpStrands = (c, r) => { const [x, y, R, L] = c, k = 4 + Math.floor(r() * 3), a = []; for (let j = 0; j < k; j++) { const sx = x + (j / (k - 1 || 1) - .5) * R * 1.55, top = y - R * .1 + Math.abs(j / (k - 1) - .5) * R * .5; a.push([sx, top, WTIP(sx, L, r) - top, (sx - 800) * .07, 17 + r() * 10]); } return a; };
  const SWAY = (() => { const r = RR(77), a = []; CLUMPS.filter(c => c[3] === 1).forEach((c, i) => { if (i % 2) return; const s = clumpStrands(c, r)[0]; a.push([...s, c[4]]); }); return a; })();
  function willowCols(T) { const F = tintOf(T); return { deep: F(mx(PAL.mossDk, PAL.slateDk, .3)), mid: F(mx(PAL.moss, PAL.sage, .45)), lit: F(mx(mx(PAL.moss, PAL.sage, .45), mx(PAL.sageLit, PAL.ochreLit, .3), .6)), bark: F(mx(PAL.bark, PAL.greyD, .25)), barkLit: F(mx(PAL.wood, PAL.greyL, .2)), barkDk: F(PAL.barkDk) }; }
  function willowTree(T, o = {}) {
    const C = willowCols(T), r = RR(31), X = WIL.trunk, B = 846;
    const tone = L => [C.deep, C.mid, C.lit][L];
    let s = `<ellipse cx="${X + 140}" cy="${B + 12}" rx="700" ry="56" fill="url(#stShadow)"/>`;
    // the back clumps and their long strands (the dark curtain)
    const rs = RR(9);
    const clumpV = (c, col) => { let g = ''; clumpStrands(c, rs).forEach((st, j) => g += strandV(st[0], st[1], st[2], st[3], st[4], j % 2 ? col : mx(col, C.deep, .25), c[4] * 7 + j, 0, 0)); const hd = blob(c[0], c[1] - c[2] * .12, c[2] * .92, c[2] * .46, c[4], .1, 14); g += fill(hd, col) + lune(c[0], c[1] - c[2] * .12, c[2] * .88, c[2] * .44, 175, 265, lit(col, .08)) + lune(c[0], c[1] - c[2] * .12, c[2] * .92, c[2] * .46, 5, 120, dk(col, .1)); return g; };
    CLUMPS.filter(c => c[3] === 0).forEach(c => s += clumpV(c, C.deep));
    // the bole: short, stout, leaning a little to the right; three limbs fountain out into the crown
    const tD = spline([[X - 130, B + 8], [X - 96, B - 70], [X - 88, B - 190], [X - 104, B - 300], [X - 150, B - 400], [X - 300, B - 520], [X - 330, B - 500], [X - 200, B - 380], [X - 60, B - 330], [X + 10, B - 470], [X - 20, B - 600], [X + 20, B - 610], [X + 60, B - 470], [X + 110, B - 380], [X + 320, B - 500], [X + 480, B - 560], [X + 490, B - 530], [X + 300, B - 420], [X + 110, B - 300], [X + 100, B - 160], [X + 150, B + 8]], true);
    // roots first (behind the bole's foot)
    const roots = [[[X - 60, B - 46], [X - 170, B - 14], [X - 300, B + 4], [X - 400, B + 12]], [[X - 20, B - 36], [X - 90, B + 4], [X - 150, B + 26]], [[X + 60, B - 46], [X + 160, B - 16], [X + 280, B + 2], [X + 360, B + 8]], [[X + 40, B - 30], [X + 120, B + 6], [X + 190, B + 24]]];
    roots.forEach((p, i) => { const d = ribbon(p, 46 - i * 4, .9, true); s += fill(d, i % 2 ? C.bark : dk(C.bark, .08)) + clipFill(d, `M${X - 500} ${B - 80}H${X + 500}V${B - 12}H${X - 500}Z`, C.barkLit, .35); });
    s += fill(tD, C.bark);
    s += clipFill(tD, `M${X - 400} ${B + 20}V${B - 700}H${X - 40}L${X - 56} ${B - 400}L${X - 46} ${B + 20}Z`, C.barkLit, .5);
    s += clipFill(tD, `M${X + 40} ${B + 20}L${X + 34} ${B - 300}L${X + 90} ${B - 420}L${X + 600} ${B - 640}V${B + 20}Z`, C.barkDk, .45);
    let fd = '';
    for (let i = 0; i < 10; i++) { const u = (i + .5) / 10, x0 = lerp(X - 86, X + 96, u), p = []; for (let k = 0; k <= 6; k++) p.push([x0 + Math.sin(k * .8 + i) * 8 + (k > 4 ? (u - .5) * (k - 4) * 70 : 0), B - 20 - k * 52]); fd += ribbon(p, 6 + r() * 5); }
    s += `<path d="${fd}" fill="${C.barkDk}" opacity=".5"/>`;
    s += fill(ellD(X - 16, B - 236, 26, 34), dk(C.bark, .14)) + lune(X - 16, B - 236, 26, 34, 170, 262, C.barkLit) + fill(ellD(X - 14, B - 232, 12, 18), C.barkDk);
    // mid and lit clumps
    CLUMPS.filter(c => c[3] === 1).forEach(c => s += clumpV(c, C.mid));
    CLUMPS.filter(c => c[3] === 2).forEach(c => s += clumpV(c, C.lit));
    return s;
  }

  // ── PLATE: willowBack (parallax .4): the sky, the sun (dusk) or moon (night), far hills and tree lines
  E5.willowBack = (o = {}) => {
    const T = todOf(o), F = tintOf(T), H = c => mx(F(c), T.haze, .5);
    let s = todSky('e5sky' + (o.time || 'dusk'), T, BOX_O, 11);
    [[300, 150, .9], [1100, 110, .7], [1900, 200, 1.0], [2500, 120, .8]].forEach(([x, y, k]) => s += GEO.cloud(x, y, k, T.cloud));
    const ridge = 'M-400 720C0 660 400 676 800 684C1200 692 1500 650 1900 650C2300 650 2600 680 2800 690V1300H-400Z';
    s += fill(ridge, H(PAL.sage)) + pat(ridge, 'dots', 'd', .05);
    const r = RR(19);
    for (let i = 0; i < 26; i++) { const x = -360 + i * 125 + r() * 50; s += GEO.tree(x, 690 + r() * 10, .3 + r() * .14, { kind: r() < .5 ? 'lolly' : 'pair', col: H(r() < .5 ? PAL.slateLit : PAL.sageDk), trunk: H(PAL.barkDk), seed: i + 5 }); }
    const near = 'M-400 760C200 730 900 744 1400 740C1900 736 2400 748 2800 756V1300H-400Z';
    s += fill(near, mx(F(PAL.sage), T.haze, .3)) + pat(near, 'seeds', 'd', .05);
    return STYLE.paint(s, 'paint');
  };
  // ── PLATE: willowMid (parallax 1): far bank, the creek, the near bank, the flat stone, the willow
  E5.willowMid = (o = {}) => {
    const T = todOf(o), F = tintOf(T);
    const g0 = F(mx(PAL.sageLit, PAL.ochreLit, .22)), gDk = dk(g0, .1), earth = F(mx(PAL.wood, PAL.paper3, .45));
    let s = '';
    // the land, from the horizon down: the far meadow (the colour of the back plate's near meadow), the bank behind the willow
    const land = 'M-400 742C200 732 800 738 1180 734C1500 730 2200 742 2800 752V1300H-400Z';
    s += fill(land, mx(F(PAL.sage), T.haze, .3)) + pat(land, 'seeds', 'd', .05);
    const behind = 'M-400 760C100 750 700 756 1190 744L1250 800L-400 820Z';
    s += fill(behind, mx(g0, T.haze, .3));
    // the creek: a wedge widening toward the camera between the waterline and the far bank
    const farBank = [[1180, 735], [1420, 754], [1720, 782], [2100, 816], [2800, 858]];
    const nearEdge = []; for (let y = 735; y <= 1300; y += 15) nearEdge.push([waterX(y), y]);
    const water = 'M' + pts(farBank) + 'L2800 1300L' + pts(nearEdge.slice().reverse()) + 'Z';
    const W = T.water, Wg = mx(W, T.glint, .5);
    s += fill(water, W);
    let wb = '';
    [[735, 770, Wg], [770, 820, mx(W, T.glint, .3)], [820, 880, mx(W, T.glint, .14)], [1010, 1300, dk(W, .1)]].forEach(([y0, y1, c]) => wb += fill(rect(1100, y0, 1800, y1 - y0), c));
    // reflections: the far bank's reed line, the sun's (or moon's) broken glint path, slow ripple dashes
    const rr = RR(4), gx = T.sun ? T.sun[0] : T.moon ? T.moon[0] : 1600;
    if (T !== TOD.day) for (let i = 0; i < 22; i++) { const y = 760 + i * i * 1.0 + rr() * 8, w = 24 + i * 5 + rr() * 24, x = gx + (i * 3) + (rr() - .5) * 60; wb += fill(`M${f1(x - w)} ${f1(y)}h${f1(2 * w)}v${f1(2.5 + i * .2)}h${f1(-2 * w)}Z`, T.glint, `opacity="${f2(.6 - i * .02)}"`); }
    for (let i = 0; i < 30; i++) { const y = 790 + rr() * 480, x = waterX(y) + 50 + rr() * 900, w = 14 + (y - 760) * .08; wb += fill(`M${f1(x - w)} ${f1(y)}h${f1(2 * w)}v2.4h${f1(-2 * w)}Z`, lit(W, .22), 'opacity=".55"'); }
    wb += `<path d="M1180 740C1500 762 2000 802 2800 852" stroke="${dk(W, .16)}" stroke-width="10" fill="none" opacity=".5"/>`;
    s += clipG(water, wb);
    // far bank lip: a thin earth line and reeds
    s += strokeP('M' + pts(farBank), dk(earth, .18), 5);
    s += reeds(1560, 770, 9, 41, 80, F) + reeds(1980, 808, 12, 42, 110, F) + reeds(2400, 846, 10, 43, 120, F);
    // the near bank's edge: a narrow band of wet earth under a lit grass rim
    const lipD = 'M' + pts(nearEdge) + 'L' + pts(nearEdge.slice().reverse().map(([x, y]) => [x + 4 + (y - 735) * .02, y + 3 + (y - 735) * .02])) + 'Z';
    s += fill(lipD, dk(earth, .12));
    // bank ground in front of the willow (the walking surface), with the ramp to the stone
    const gP = []; for (let x = -400; x <= 1430; x += 30) gP.push([x, willowGround(x) - 6]);
    const ground = 'M' + pts(gP) + 'L' + pts(nearEdge.filter(([x, y]) => y > 952)) + 'L-400 1300Z';
    const bankB = 'M-400 820L1250 800L' + pts(nearEdge.filter(([x, y]) => y > 800 && y < 952)) + 'L1430 960L-400 960Z';
    s += fill(bankB, mx(g0, T.haze, .12)) + pat(bankB, 'seeds', 'd', .06);
    s += fill(ground, g0) + pat(ground, 'seeds', 'd', .08) + clipFill(ground, `M-400 ${1020}H1800V1300H-400Z`, gDk, .6);
    const nearP = 'M-400 1300V1050C0 1030 500 1046 900 1040C1200 1036 1380 1050 1470 1070L1560 1300Z';
    s += fill(nearP, dk(g0, .07)) + pat(nearP, 'seeds', 'd', .1);
    { const rf = RR(66), fc = [PAL.milk, PAL.ochreLit, PAL.roseLit, PAL.plumLit]; for (let i = 0; i < 18; i++) { const x = -300 + rf() * 1650, y = 880 + rf() * 330; if (Math.abs(x - WIL.dig[0]) < 90 && y < 900) continue; const h = 18 + (y - 860) * .08; s += ln(x, y, x + 2, y - h, F(PAL.mossDk), 2.6) + GEO.flower(x + 2, y - h, 4 + (y - 860) * .02, F(fc[i % 4]), { center: F(PAL.ochreDk) }); } }
    // the flat stone at the water's edge (top face y 946)
    s += stone(WIL.stone.x, WIL.stone.top, 196, 70, F(mx(PAL.greyL, PAL.paper3, .3)), 17, { water: dk(W, .2), moss: F(PAL.moss) });
    // little stones at the waterline
    [[1300, 890, 26], [1372, 1010, 34], [1250, 860, 18]].forEach(([x, y, w], i) => s += stone(x, y, w, w * .5, F(mx(PAL.grey, PAL.paper3, .3)), 30 + i));
    // the dig spot between the right roots: a patch of loose soil (with o.dug, a low mound)
    s += fill(blob(WIL.dig[0], WIL.dig[1] + 4, 46, 9, 5, .1, 14), mx(earth, g0, .35));
    if (o.dug) s += fill(blob(WIL.dig[0], WIL.dig[1], 30, 8, 6, .1, 12), dk(earth, .08)) + lune(WIL.dig[0], WIL.dig[1], 30, 8, 180, 360, lit(earth, .12));
    // Ep10: dozens of little holes, each with a crescent of dug soil
    if (o.holes) { const rr = RR(o.holesSeed || 8); for (let i = 0; i < (o.holes === true ? 36 : o.holes); i++) { const x = 140 + rr() * 1180, y = willowGround(x) + 8 + rr() * 170; if (x > 1280 && y < 900) continue; const w = 16 + (y - 850) * .1; s += fill(ellD(x + w * .7, y - 3, w * .9, w * .3), lit(earth, .08)) + fill(ellD(x, y, w, w * .34), dk(earth, .5)) + lune(x, y, w, w * .34, 200, 340, dk(earth, .7)); } }
    if (o.pile) { const [px, py] = o.pile; s += fill(`M${px - 80} ${py}C${px - 50} ${py - 56} ${px + 40} ${py - 64} ${px + 84} ${py}Z`, earth) + clipFill(`M${px - 80} ${py}C${px - 50} ${py - 56} ${px + 40} ${py - 64} ${px + 84} ${py}Z`, `M${px} ${py - 80}H${px + 100}V${py}H${px}Z`, dk(earth, .18), .6) + fill(ellD(px - 120, py + 10, 30, 8), dk(earth, .5)); }
    // grass along the bank and reeds at the waterline (kept clear of the stone, the hop path and the dig spot)
    s += tuftsRow(-380, 1200, x => willowGround(x) + 4, 70, 1.0, 61, F, { skip: (x) => Math.abs(x - WIL.dig[0]) < 70 });
    s += tuftsRow(-380, 1300, x => 1040 + Math.sin(x / 90) * 20, 90, 1.3, 62, F);
    s += reeds(1240, 856, 6, 44, 110, F, { lean: -10 }) + reeds(1560, 1150, 8, 45, 160, F, { lean: 10 });
    // the willow (above everything on the bank)
    s += willowTree(T, o);
    // Ep10's mist: soft bands over the water and the low ground
    if (o.mist || T === TOD.dawn) { for (let i = 0; i < 6; i++) s += fill(blob(400 + i * 360, 780 + (i % 3) * 60, 420, 34, 70 + i, .15, 16), T.haze, `opacity="${f2(.32 - (i % 3) * .06)}"`); }
    return STYLE.paint(s, 'paint');
  };
  // ── PLATE: willowFront (parallax 1.2): near reeds in the lower corners, two near strands at the top left
  E5.willowFront = (o = {}) => {
    const T = todOf(o), F = tintOf(T), C = willowCols(T);
    let s = reeds(-100, 1180, 14, 51, 330, F) + reeds(140, 1240, 8, 52, 250, F, { cattails: false }) + reeds(2050, 1200, 12, 53, 340, F, { lean: -20 }) + reeds(1800, 1260, 7, 54, 220, F, { cattails: false });
    s += tuftsRow(-300, 2400, 1240, 110, 2.2, 55, F, { skip: x => x > 300 && x < 1700 });
    return STYLE.paint(s, 'paint');
  };
  // ── LIVE: swaying strands (draw after e5_willow_mid, before characters), water rings, fireflies (dusk/night),
  // drifting willow leaves. o: time, wind (default 1; 2 for the gust that tips the pinecone), fireflies (0..1)
  E5.willowLive = (t, o = {}) => {
    const T = todOf(o), C = willowCols(T), wind = o.wind ?? 1;
    let s = '';
    SWAY.forEach(c => s += strandV(c[0], c[1], c[2], c[3] + wind * 16, c[4], C.mid, 500 + c[5], t, wind));
    // slow rings on the water where strand tips touch it
    [[1600, 905], [1700, 930], [1520, 892]].forEach(([x, y], i) => { const ph = (t * .35 + i * .33) % 1; s += `<ellipse cx="${x}" cy="${y}" rx="${f1(10 + ph * 46)}" ry="${f1(3 + ph * 10)}" fill="none" stroke="${lit(T.water, .35)}" stroke-width="2.4" opacity="${f2((1 - ph) * .7)}"/>`; });
    // drifting leaves
    for (let i = 0; i < 6 * wind; i++) { const ph = (t * (.07 + hash(i) * .05) + hash(i * 3)) % 1, x = 300 + hash(i * 7) * 1300 + ph * 200 * wind, y = 250 + ph * 650, rot = t * 90 + i * 50; s += Gt(x, y, 1, rot, fill('M-9 0Q0 -4 9 0Q0 4 -9 0Z', i % 2 ? C.lit : C.mid), `opacity="${f2(Math.sin(ph * Math.PI))}"`); }
    const ff = o.fireflies ?? (T === TOD.dusk ? .7 : T === TOD.night ? 1 : 0);
    if (ff > 0) for (let i = 0; i < 14; i++) { const x = 200 + hash(i * 2.1) * 1500 + Math.sin(t * .5 + i) * 40, y = 640 + hash(i * 5.3) * 280 + Math.sin(t * .8 + i * 2) * 20, a = (.5 + .5 * Math.sin(t * 2.2 + i * 1.9)) * ff; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#stGlow)" opacity="${f2(a)}"/>` + circ(x, y, 2.6, '#fff1b8', `opacity="${f2(a)}"`); }
    return s;
  };

  // ═════════════ SET: AMONG THE ROOTS (the low close-up of the dig spot) ═════════════
  // BOX_F (x -200..2120, y -200..1280), dusk. The hole is at DIG (960,842); Hazel's paws (CH.hazelPaws) reach in
  // from the top of frame, their origin on the soil there. rootsBack (parallax 1, k 1.2): the willow's foot on the left,
  // two great roots framing the spot, strands hanging from the top, a glint of creek; rootsFront (parallax 1.25):
  // grass blades and a root tip in the near corners. digLive draws the hole, the soil, the coins and the pinecone.
  const DIG = [960, 842];
  E5.BOX.roots = BOX_F;
  E5.at.roots = { dig: DIG, holeR: [124, 36], paws: [960, 842], pinecone: [960, 826], coinIn: [[930, 852], [990, 856]], cam: [960, 700, 1] };
  E5.rootsBack = (o = {}) => {
    const T = todOf(o), F = tintOf(T), C = willowCols(T), soil = F(mx(PAL.wood, PAL.paper3, .38)), soilDk = dk(soil, .2);
    let s = todSky('e5skyR' + (o.time || 'dusk'), T, BOX_F, 21);
    // the creek glimpsed far behind: a bright band with a broken glint
    s += fill('M-200 520C400 506 1200 510 2120 500V600H-200Z', mx(F(PAL.sage), T.haze, .35));
    s += fill('M-200 560C500 552 1300 556 2120 548V600C1300 606 500 604 -200 610Z', mx(T.water, T.glint, .45));
    for (let i = 0; i < 9; i++) s += fill(rect(1300 + i * 40 - i * i * 3, 566 + i * 3, 90 - i * 6, 3), T.glint, 'opacity=".7"');
    // the ground rising toward the camera: soil with leaf litter, darker in the near plane
    const gD = 'M-200 600C400 590 1300 596 2120 586V1280H-200Z';
    s += fill(gD, mx(soil, F(PAL.sage), .35)) + fill('M-200 760C500 740 1400 750 2120 736V1280H-200Z', soil) + pat('M-200 760C500 740 1400 750 2120 736V1280H-200Z', 'seeds', 'd', .12);
    s += fill('M-200 1040C500 1010 1400 1020 2120 1000V1280H-200Z', dk(soil, .08));
    const rl = RR(12);
    for (let i = 0; i < 40; i++) { const x = -150 + rl() * 2200, y = 780 + rl() * 460; if (Math.abs(x - DIG[0]) < 200 && Math.abs(y - DIG[1]) < 60) continue; s += Gt(x, y, .6 + (y - 760) / 500, rl() * 180, fill('M-16 0Q0 -6 16 0Q0 6 -16 0Z', [C.lit, F(PAL.ochre), C.mid][i % 3]) + fill('M-16 0Q0 6 16 0Z', dk([C.lit, F(PAL.ochre), C.mid][i % 3], .14)), 'opacity=".85"'); }
    // strands hanging from above (big, near): a curtain across the top
    const rs = RR(23);
    for (let i = 0; i < 26; i++) { const x = -160 + i * 92 + (rs() - .5) * 40, len = 380 + rs() * 260; s += strandV(x, -220, len, (rs() - .5) * 40, 46 + rs() * 20, i % 3 === 0 ? C.deep : i % 3 === 1 ? mx(C.deep, C.mid, .5) : C.mid, 900 + i, 0, 0); }
    // the willow's foot on the left: a wall of bark with a root flare
    const tD = 'M-200 -200H360C330 100 340 400 380 560C420 680 520 760 700 800C560 820 420 800 300 780L-200 760Z';
    s += fill(tD, C.bark) + clipFill(tD, 'M-200 -200H120L180 800H-200Z', C.barkLit, .45) + clipFill(tD, 'M260 -200H500V820H300Z', C.barkDk, .5);
    let fd = ''; for (let i = 0; i < 7; i++) { const x0 = -150 + i * 72, p = []; for (let k = 0; k <= 7; k++) p.push([x0 + Math.sin(k * .7 + i) * 12 + (k > 4 ? (k - 4) * i * 14 : 0), -200 + k * 140]); fd += ribbon(p, 12 + i % 3 * 4); }
    s += clipG(tD, `<path d="${fd}" fill="${C.barkDk}" opacity=".5"/>`);
    // two great roots framing the spot: a left one arching from the foot, a right one coming in from the edge
    // a root arching out of the soil and diving back in: [x,y] points along its spine, thickness th (rounded, bevelled)
    const hump = (p, th) => { const top = p.map(([x, y]) => [x, y - th / 2]), bot = p.map(([x, y]) => [x, y + th / 2]).reverse(); return spline(top) + 'L' + spline(bot).slice(1) + 'Z'; };
    const rootL = hump([[220, 800], [420, 700], [600, 690], [760, 750], [860, 860], [900, 960]], 110);
    const rootR = hump([[2200, 760], [1960, 690], [1700, 700], [1460, 770], [1280, 870], [1200, 980]], 124);
    [[rootL, 900, 960], [rootR, 1200, 990]].forEach(([d, ex, ey], i) => {
      s += `<ellipse cx="${i ? 1640 : 560}" cy="${i ? 800 : 790}" rx="460" ry="60" fill="url(#stShadow)"/>` + fill(d, i ? dk(C.bark, .06) : C.bark) + clipFill(d, i ? 'M-200 0H2400V715L1300 800L-200 800Z' : 'M-200 0H2400V700L-200 740Z', C.barkLit, .5) + clipFill(d, 'M-200 860H2400V1200H-200Z', C.barkDk, .4);
      let g = ''; for (let k = 0; k < 3; k++) g += strokeP(i ? `M${2100 - k * 20} ${720 + k * 28}C${1800 - k * 10} ${700 + k * 30} ${1500} ${760 + k * 30} ${1260 + k * 14} ${900 + k * 10}` : `M${260 + k * 10} ${772 + k * 26}C${450} ${690 + k * 28} ${700} ${700 + k * 28} ${840 - k * 14} ${880 + k * 10}`, C.barkDk, 5, 'opacity=".4"'); s += clipG(d, g);
      // the soil heaped where it dives in
      s += fill(blob(ex, ey, 90, 30, 60 + i, .12, 12), soil) + pat(blob(ex, ey, 90, 30, 60 + i, .12, 12), 'seeds', 'd', .14);
    });
    // moss on the roots and a few pebbles near the spot
    s += fill(blob(520, 706, 70, 14, 3, .2, 12), F(PAL.moss)) + fill(blob(1700, 712, 90, 16, 4, .2, 12), F(PAL.moss));
    [[700, 900, 22], [1300, 930, 18], [1120, 990, 14], [620, 980, 16]].forEach(([x, y, w], i) => s += stone(x, y, w * 2, w, F(mx(PAL.greyL, PAL.paper3, .3)), 40 + i));
    // the patch of loose soil where the hole will be
    s += fill(blob(DIG[0], DIG[1] + 6, 190, 44, 7, .08, 18), dk(soil, .05)) + fill(blob(DIG[0], DIG[1] + 2, 150, 32, 8, .1, 16), lit(soil, .04));
    return STYLE.paint(s, 'paint');
  };
  E5.rootsFront = (o = {}) => {
    const T = todOf(o), F = tintOf(T), C = willowCols(T);
    let s = reeds(-60, 1300, 10, 71, 420, F, { cattails: false }) + reeds(2040, 1300, 9, 72, 380, F, { cattails: false, lean: -30 });
    const tip = ribbon([[-200, 1150], [60, 1120], [260, 1160], [380, 1260]], 160, .5, true);
    s += fill(tip, C.bark) + clipFill(tip, 'M-200 1000H600V1140H-200Z', C.barkLit, .4);
    s += GEO.tuft(1640, 1290, 4, { col: F(PAL.moss), seed: 3, n: 6 }) + GEO.tuft(300, 1300, 3.4, { col: F(PAL.sageDk), seed: 4, n: 5 });
    return STYLE.paint(s, 'paint');
  };
  // the hole and everything in it (live). o: hole 0..1 (dug size), fill 0..1 (soil pushed back), flat 0..1 (patted
  // smooth), coins [{p}] (each coin's drop 0..1; p >= 1 lies in the hole), pinecone false | {rot, wob, drop 0..1},
  // clods (a running phase: soil flies up from the digging), glint 0..1 (a coin catches the light)
  E5.digLive = (t, o = {}) => {
    const T = todOf(o), F = tintOf(T), soil = F(mx(PAL.wood, PAL.paper3, .38)), soilDk = dk(soil, .45);
    const [x, y] = DIG, h = clamp(o.hole || 0), fl = clamp(o.fill || 0), flat = clamp(o.flat || 0);
    let s = '';
    const open = h * (1 - fl);
    // the dug soil heaped either side (it moves back into the hole as fill rises)
    const heap = h * (1 - flat) * (1 - fl * .7);
    if (heap > .02) [[-1, x - 170], [1, x + 170]].forEach(([sd, hx]) => { const w = 70 + 40 * h, hh = 46 * heap; const d = `M${f1(hx - w)} ${f1(y + 10)}C${f1(hx - w * .5)} ${f1(y + 10 - hh * 1.4)} ${f1(hx + w * .5)} ${f1(y + 10 - hh * 1.4)} ${f1(hx + w)} ${f1(y + 10)}Z`; s += fill(d, soil) + clipFill(d, `M${f1(hx)} ${f1(y - 100)}H${f1(hx + w + 10)}V${f1(y + 20)}H${f1(hx)}Z`, dk(soil, .16), .8) + pat(d, 'seeds', 'd', .2); });
    if (open > .02) {
      const rx = 124 * Math.sqrt(open), ry = 36 * Math.sqrt(open);
      s += fill(ellD(x, y, rx + 8, ry + 5), dk(soil, .12)) + fill(ellD(x, y, rx, ry), soilDk) + lune(x, y, rx, ry, 195, 345, dk(soilDk, .35));
      // coins lying in the hole
      (o.coins || []).forEach((c, i) => { const p = clamp(c.p), cx = x - 30 + i * 58, cy = lerp(y - 260, y + 6 - i * 2, Ease.in(p)); if (p >= 1) s += clipG(ellD(x, y, rx, ry), coinV(cx, cy, 18 * (1 + i * .02), { spin: .8 })); });
    }
    // falling coins (above the hole)
    (o.coins || []).forEach((c, i) => { const p = clamp(c.p); if (p > 0 && p < 1) { const cx = x - 30 + i * 58, cy = lerp(y - 260, y + 6, Ease.in(p)); s += coinV(cx, cy, 18, { spin: t * 9 + i, glow: .3 }); } });
    // the soil pushed back: a low mound that the pats flatten
    if (fl > .02) { const mh = 22 * fl * (1 - flat * .85), w = 130 + 30 * flat; const d = `M${f1(x - w)} ${f1(y + 8)}C${f1(x - w * .5)} ${f1(y + 8 - mh * 1.5)} ${f1(x + w * .5)} ${f1(y + 8 - mh * 1.5)} ${f1(x + w)} ${f1(y + 8)}Z`; s += fill(ellD(x, y + 6, w, 14 + 6 * flat), lit(soil, .05)) + fill(d, soil) + pat(d, 'seeds', 'd', .18) + clipFill(d, `M${x} ${y - 80}H${x + w + 10}V${y + 20}H${x}Z`, dk(soil, .12), .7); if (flat > .3) s += strokeP(`M${x - 60} ${f1(y - mh + 2)}q30 -4 60 0q30 4 60 0`, lit(soil, .16), 3, `opacity="${f2(flat)}"`); }
    // clods of soil flying up from the digging
    if (o.clods !== undefined && o.clods !== false) for (let i = 0; i < 9; i++) { const ph = (o.clods * 1.6 + i / 9) % 1, sd = i % 2 ? 1 : -1, cx = x + sd * (30 + ph * 300 * (.6 + hash(i) * .6)), cy = y - 10 - Math.sin(ph * Math.PI) * (140 + hash(i * 3) * 120); s += circ(cx, cy, 5 + hash(i * 7) * 7, i % 3 ? soil : dk(soil, .2), `opacity="${f2(1 - ph * .6)}"`); }
    if (o.glint) s += star4(x + 18, y - 4, 26 * o.glint, PAL.goldLit, o.glint) + `<circle cx="${x + 18}" cy="${y - 4}" r="${f1(60 * o.glint)}" fill="url(#stGlow)" opacity="${f2(o.glint)}"/>`;
    if (o.pinecone) { const pc = o.pinecone, dp = pc.drop === undefined ? 1 : clamp(pc.drop); s += PROP.pinecone({ x: x + (pc.dx || 0), y: lerp(y - 220, y - 8 - (fl > .02 ? 14 * fl * (1 - flat * .85) : 0), Ease.out(dp)), s: 1.4, rot: (pc.rot || 0) + Math.sin((pc.wob || 0) * 9) * 12 * (pc.wob || 0), t }); }
    return s;
  };

  // ═════════════ SET: WILLOW CREEK BY NIGHT, FAR DOWNSTREAM (the End tag) ═════════════
  // BOX_F. The creek runs across the frame (water y ~640..1010); the moon (1500,190) lays a glint path down it; the
  // lily pads at PAD (1250,866) carry the sleeping frog (CH.frog at the pad's centre, s 1); the pinecone drifts left to
  // right along E5.at.creek.drift(u) (u 0..1), passing just in front of the frog's pad at u ~ .62.
  const PAD = [1250, 866];
  E5.BOX.creek = BOX_F;
  E5.at.creek = { pad: PAD, frog: [PAD[0] - 4, PAD[1] - 4], drift: u => ({ x: lerp(-140, 2080, u), y: 836 + u * 30 + Math.sin(u * 19) * 4, rot: u * 300, s: .9 + u * .15 }), moon: [1500, 190] };
  E5.creekNight = (o = {}) => {
    const T = TOD.night, F = tintOf(T);
    let s = todSky('e5skyN', { ...T, moon: [1500, 190, 58] }, BOX_F, 31);
    // far bank: a soft ridge, tree shapes and reeds in silhouette
    const ridge = 'M-200 600C300 560 800 576 1200 566C1600 558 1900 574 2120 580V700H-200Z';
    s += fill(ridge, '#4a4462');
    const rr = RR(9);
    for (let i = 0; i < 14; i++) { const x = -150 + i * 170 + rr() * 60; s += GEO.tree(x, 612 + rr() * 10, .5 + rr() * .3, { kind: rr() < .5 ? 'lolly' : 'pair', col: '#403a58', trunk: '#332d47', seed: i + 3 }); }
    s += fill('M-200 640C400 630 1200 636 2120 628V700H-200Z', '#403a58');
    s += reeds(300, 650, 10, 81, 90, () => '#3d3755', { cattails: true }) + reeds(1800, 646, 12, 82, 100, () => '#3d3755');
    // the water: bands lighter toward the far bank, the moon's broken path
    const W = T.water, wD = 'M-200 640C400 634 1200 640 2120 632V1100H-200Z';
    s += fill(wD, W);
    let wb = fill(rect(-200, 630, 2320, 50), lit(W, .1)) + fill(rect(-200, 900, 2320, 200), dk(W, .1));
    for (let i = 0; i < 24; i++) { const y = 660 + i * i * .62 + rr() * 6, w = 18 + i * 5 + rr() * 22, x = 1500 + (rr() - .5) * (30 + i * 4); wb += fill(`M${f1(x - w)} ${f1(y)}h${f1(2 * w)}v${f1(2.4 + i * .16)}h${f1(-2 * w)}Z`, T.glint, `opacity="${f2(.62 - i * .018)}"`); }
    s += clipG(wD, wb);
    // the lily pads (the frog's pad is the big one at PAD)
    const padV = (x, y, r, rot, c) => { const d = `M${f1(x)} ${f1(y)}L${f1(x + Math.cos(rot) * r)} ${f1(y + Math.sin(rot) * r * .34)}A${f1(r)} ${f1(r * .34)} 0 1 1 ${f1(x + Math.cos(rot + .5) * r)} ${f1(y + Math.sin(rot + .5) * r * .34)}Z`; return fill(ellD(x + 4, y + 6, r, r * .34), dk(W, .25), 'opacity=".6"') + fill(d, c) + clipFill(d, `M${x - r} ${y - r}H${x + r}V${y - r * .1}H${x - r}Z`, lit(c, .14), .8) + strokeP(`M${x} ${y}L${f1(x - r * .7)} ${f1(y - r * .12)}M${x} ${y}L${f1(x + r * .6)} ${f1(y + r * .16)}M${x} ${y}L${f1(x - r * .2)} ${f1(y + r * .3)}`, dk(c, .14), 2.4); };
    s += padV(1440, 900, 56, -.4, '#4f6a5c') + padV(1110, 920, 40, 2.1, '#56705f') + padV(PAD[0], PAD[1], 96, -1.2, '#5b7663');
    s += fill(ellD(1480, 880, 10, 7), '#d9cfe0') + lune(1480, 880, 10, 7, 300, 120, '#b8aec4');
    // the near bank: reeds and cattails in the lower corners, a strip of grass
    const nb = 'M-200 1100V1010C300 996 700 1020 900 1036C1100 1050 1500 1030 2120 1016V1100Z';
    s += fill(nb, '#48434f') + reeds(80, 1060, 14, 83, 300, F) + reeds(1880, 1050, 12, 84, 280, F, { lean: -20 });
    return STYLE.paint(s, 'paint');
  };
  E5.creekNightFront = () => STYLE.paint(reeds(-120, 1280, 10, 85, 460, tintOf(TOD.night), { cattails: false }) + reeds(2080, 1290, 9, 86, 420, tintOf(TOD.night), { cattails: false, lean: -40 }), 'paint');
  // moon shimmer, rings round the pads, fireflies
  E5.creekNightLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 10; i++) { const y = 700 + i * 30 + Math.sin(t * 1.4 + i) * 3, w = 16 + i * 7, x = 1500 + Math.sin(t * .9 + i * 2.3) * (18 + i * 3); s += fill(`M${f1(x - w)} ${f1(y)}h${f1(2 * w)}v2.6h${f1(-2 * w)}Z`, '#f4f6fa', `opacity="${f2(.4 + .3 * Math.sin(t * 2 + i))}"`); }
    [[PAD[0], PAD[1]], [1440, 900]].forEach(([x, y], i) => { const ph = (t * .3 + i * .5) % 1; s += `<ellipse cx="${x}" cy="${y + 4}" rx="${f1(100 + ph * 80)}" ry="${f1(34 + ph * 26)}" fill="none" stroke="#8d98b4" stroke-width="2.4" opacity="${f2((1 - ph) * .5)}"/>`; });
    for (let i = 0; i < 12; i++) { const x = hash(i * 2.7) * 1920 + Math.sin(t * .5 + i) * 50, y = 420 + hash(i * 4.1) * 360 + Math.sin(t * .7 + i * 2) * 24, a = .5 + .5 * Math.sin(t * 2.1 + i * 1.7); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="18" fill="url(#stGlow)" opacity="${f2(a * .8)}"/>` + circ(x, y, 2.6, '#fff1b8', `opacity="${f2(a)}"`); }
    return s;
  };

  // ═════════════ SET: THE LANE HOME AT GOLDEN HOUR ═════════════
  // BOX_L {x:-400,y:-200,w:4400,h:1500}. lane_back (parallax .45, k 1.0): golden sky, low sun on the left, far hills
  // and the town; lane_mid (parallax 1, k 1.2): meadow, a split-rail fence, the lane (walk on y = E5.at.lane.ground(x),
  // ~930), a big leafy tree (LTREE: leaves fall from it), a bush (LBUSH: it rustles), a stump; lane_front
  // (parallax 1.25, k 1.2): tall grass and seed heads along the bottom. Walk left to right from x 0 to 3600.
  const BOX_L = { x: -400, y: -200, w: 4400, h: 1500 };
  const LTREE = [1500, 880], LBUSH = [2520, 912], LSTUMP = [3200, 930];
  const laneY = x => 930 + Math.sin(x / 520) * 8;
  E5.BOX.lane = BOX_L;
  E5.at.lane = { ground: laneY, tree: LTREE, bush: LBUSH, stump: LSTUMP, leafFrom: [1560, 560], sun: [140, 610], shadowDir: 1, x0: 0, x1: 3600 };
  const GOLD = { sky: [[0, '#d6b49e'], [.3, '#ecc497'], [.55, '#f5d39d'], [.68, '#f8dfae'], [1, '#f3d9aa']], haze: '#efcf9e', tint: '#d79a5e', k: .16, sun: [140, 610, 70], cloud: { col: '#fae6c4', shade: '#eec08e' } };
  E5.laneBack = () => {
    const T = GOLD, F = tintOf(T), H = c => mx(F(c), T.haze, .5);
    let s = todSky('e5skyL', T, BOX_L, 41);
    [[700, 170, .9], [1700, 110, .7], [2700, 220, 1.0], [3600, 130, .8]].forEach(([x, y, k]) => s += GEO.cloud(x, y, k, T.cloud));
    const ridge = 'M-400 700C300 650 900 668 1600 676C2300 684 2900 640 3600 650C3800 652 3900 660 4000 664V1300H-400Z';
    s += fill(ridge, H(PAL.sage)) + pat(ridge, 'dots', 'd', .05);
    // the town on the far hill (roofs and a spire in haze)
    const rt = RR(14);
    for (let i = 0; i < 12; i++) { const x = 2300 + i * 70 + rt() * 30, w = 50 + rt() * 30, h = 30 + rt() * 26, y = 662 + rt() * 6; s += fill(rect(x, y - h, w, h), H(PAL.paper2)) + fill(polyD([[x - 6, y - h], [x + w / 2, y - h - 26], [x + w + 6, y - h]]), H(i % 3 ? PAL.coral : PAL.teal)); }
    s += fill(rect(2690, 560, 26, 110), H(PAL.paper2)) + fill(polyD([[2684, 560], [2703, 490], [2722, 560]]), H(PAL.slate));
    const r = RR(16);
    for (let i = 0; i < 22; i++) { const x = -360 + i * 200 + r() * 70; s += GEO.tree(x, 684 + r() * 12, .34 + r() * .14, { kind: r() < .5 ? 'lolly' : 'pair', col: H(r() < .5 ? PAL.sageDk : PAL.ochreDk), trunk: H(PAL.barkDk), seed: i + 9 }); }
    const near = 'M-400 760C400 736 1400 748 2400 744C3200 740 3700 750 4000 756V1300H-400Z';
    s += fill(near, mx(F(PAL.sage), T.haze, .3)) + pat(near, 'seeds', 'd', .05);
    return STYLE.paint(s, 'paint');
  };
  E5.laneMid = () => {
    const T = GOLD, F = tintOf(T), g0 = F(mx(PAL.sageLit, PAL.ochreLit, .3)), path = F(mx(PAL.paper3, PAL.ochreLit, .3));
    let s = '';
    const mead = 'M-400 800C600 780 1600 792 2600 786C3400 782 3800 790 4000 794V1300H-400Z';
    s += fill(mead, g0) + pat(mead, 'seeds', 'd', .07);
    // the fence: split rails between posts, behind the lane
    let fp = '', rails = '';
    for (let x = -360; x < 4000; x += 230) { fp += `M${x - 9} 870V770L${x} 760L${x + 9} 770V870Z`; }
    rails += ribbon([[-400, 800], [1000, 806], [2400, 798], [4000, 804]], 12, .01) + ribbon([[-400, 834], [1000, 840], [2400, 832], [4000, 838]], 12, .01);
    s += fill(rails, F(PAL.woodLit)) + fill(fp, F(PAL.wood)) + `<path d="${fp}" fill="${F(PAL.woodDk)}" transform="translate(5 0)" opacity=".5"/>`;
    // the tall tree (LTREE): a rounded crown of autumn-gold clumps over a trunk, its long shadow to the right
    const [tx, ty] = LTREE;
    s += fill(`M${tx - 30} ${ty + 30}L${tx + 640} ${ty + 70}L${tx + 640} ${ty + 96}L${tx - 30} ${ty + 46}Z`, '#6b4a3a', 'opacity=".16"');
    s += fill(`M${tx - 34} ${ty + 40}C${tx - 26} ${ty - 80} ${tx - 30} ${ty - 200} ${tx - 14} ${ty - 300}H${tx + 18}C${tx + 30} ${ty - 200} ${tx + 26} ${ty - 80} ${tx + 40} ${ty + 40}Z`, F(PAL.bark)) + fill(`M${tx + 4} ${ty + 40}V${ty - 300}H${tx + 18}C${tx + 30} ${ty - 200} ${tx + 26} ${ty - 80} ${tx + 40} ${ty + 40}Z`, F(PAL.barkDk));
    s += strokeP(`M${tx} ${ty - 250}Q${tx - 90} ${ty - 330} ${tx - 160} ${ty - 360}M${tx + 6} ${ty - 270}Q${tx + 90} ${ty - 360} ${tx + 170} ${ty - 390}`, F(PAL.bark), 18);
    const cr = [[-170, -420, 120, 0], [0, -500, 150, 1], [170, -430, 125, 0], [-90, -340, 110, 1], [100, -330, 115, 2], [-210, -330, 80, 2], [220, -340, 84, 1], [10, -400, 120, 2]];
    const cc = [F(mx(PAL.ochre, PAL.coralDk, .25)), F(PAL.ochre), F(PAL.ochreLit)];
    cr.forEach(([dx, dy, rr, k]) => { const x = tx + dx, y = ty + dy; s += fill(blob(x, y, rr, rr * .86, dx + 7, .07, 16), cc[k]) + lune(x, y, rr, rr * .86, 330, 120, dk(cc[k], .12)) + pat(blob(x, y, rr, rr * .86, dx + 7, .07, 16), 'leaves', 'd', .1); });
    // the lane: a worn path with wheel ruts, pebbles, long grass shadows
    const lp = []; for (let x = -400; x <= 4000; x += 50) lp.push([x, laneY(x) - 22]);
    const lb = []; for (let x = 4000; x >= -400; x -= 50) lb.push([x, laneY(x) + 70]);
    const laneD = 'M' + pts(lp) + 'L' + pts(lb) + 'Z';
    s += fill(laneD, path) + pat(laneD, 'seeds', 'd', .09) + strokeP('M' + pts(lp.map(([x, y]) => [x, y + 30])), dk(path, .08), 6) + strokeP('M' + pts(lp.map(([x, y]) => [x, y + 64])), dk(path, .08), 6);
    const rp = RR(18); for (let i = 0; i < 30; i++) { const x = -380 + rp() * 4360, y = laneY(x) + rp() * 70 - 10; s += stone(x, y, 10 + rp() * 10, 6, F(mx(PAL.greyL, PAL.paper3, .3)), 60 + i); }
    // the bush (LBUSH) and the stump (LSTUMP)
    const [bx, by] = LBUSH;
    s += fill(`M${bx - 120} ${by}L${bx + 420} ${by + 40}L${bx + 420} ${by + 60}L${bx - 120} ${by + 16}Z`, '#6b4a3a', 'opacity=".14"');
    const [sx, sy] = LSTUMP;
    s += fill(`M${sx - 60} ${sy}C${sx - 56} ${sy - 50} ${sx - 54} ${sy - 80} ${sx - 50} ${sy - 96}H${sx + 50}C${sx + 54} ${sy - 80} ${sx + 56} ${sy - 50} ${sx + 64} ${sy}Z`, F(PAL.bark)) + fill(ellD(sx, sy - 96, 50, 14), F(PAL.woodLit)) + strokeP(ellD(sx, sy - 96, 30, 8), F(PAL.wood), 3) + fill(`M${sx + 10} ${sy}V${sy - 96}H${sx + 50}C${sx + 54} ${sy - 80} ${sx + 56} ${sy - 50} ${sx + 64} ${sy}Z`, F(PAL.barkDk), 'opacity=".6"');
    s += tuftsRow(-380, 4000, x => laneY(x) - 26, 90, 1.0, 91, F, { skip: x => Math.abs(x - bx) < 160 });
    s += tuftsRow(-380, 4000, x => laneY(x) + 100, 110, 1.3, 92, F);
    return STYLE.paint(s, 'paint');
  };
  E5.laneFront = () => {
    const F = tintOf(GOLD);
    let s = '';
    const r = RR(95);
    for (let x = -360; x < 4000; x += 120 + r() * 120) { if (r() < .35) continue; s += reeds(x, 1300, 5, Math.round(x), 300 + r() * 140, F, { cattails: false }); if (r() < .4) s += ln(x + 20, 1300, x + 40, 1000 - r() * 60, F(PAL.ochreDk), 4) + fill(ellD(x + 40, 990 - r() * 60, 9, 26), F(PAL.ochre)); }
    return STYLE.paint(s, 'paint');
  };
  // the bush (it rustles: o.rustle 0..1), falling leaves (o.leaf: a progress 0..1 for the one that startles Hazel; plus
  // a few drifting all the time), and the low sun's rays
  E5.laneLive = (t, o = {}) => {
    const F = tintOf(GOLD), [bx, by] = LBUSH, rs = (o.rustle || 0) * Math.sin(t * 40) * 6;
    let s = `<g transform="translate(${bx} ${by}) skewX(${f2(rs * .6)})">`;
    const bc = [F(PAL.moss), F(mx(PAL.sage, PAL.ochre, .3)), F(PAL.sageDk)];
    [[-70, -60, 80, 0], [40, -80, 96, 1], [130, -50, 70, 2], [-10, -40, 74, 1]].forEach(([dx, dy, r, k], i) => { const d = blob(dx + rs * (i % 2 ? 1 : -1), dy, r, r * .8, i + 50, .08, 14); s += fill(d, bc[k]) + lune(dx, dy, r, r * .8, 330, 120, dk(bc[k], .12)) + pat(d, 'leaves', 'd', .12); });
    s += `</g>`;
    for (let i = 0; i < 5; i++) { const ph = (t * .06 + hash(i * 2)) % 1, x = 1300 + hash(i) * 500 + ph * 400 + Math.sin(t * 1.3 + i) * 30, y = 520 + ph * 420; s += Gt(x, y, 1, t * 80 + i * 40, fill('M-12 0Q0 -7 12 0Q0 7 -12 0Z', i % 2 ? F(PAL.ochre) : F(PAL.coralDk)), `opacity="${f2(Math.sin(ph * Math.PI))}"`); }
    if (o.leaf !== undefined) { const p = clamp(o.leaf), x = lerp(1560, o.leafTo ? o.leafTo[0] : 1700, p) + Math.sin(p * 12) * 40, y = lerp(560, o.leafTo ? o.leafTo[1] : 900, p); s += Gt(x, y, 2.2, Math.sin(p * 10) * 50, GEO.leaf(0, 0, .7, 0, F(PAL.ochre))); }
    if (o.rays !== false) for (let i = 0; i < 4; i++) { const x = -100 + i * 260; s += `<path d="M${x} -200L${x + 140} -200L${x + 1400} 1300L${x + 1000} 1300Z" fill="#ffe0a6" opacity="${f2(.07 + .03 * Math.sin(t * .6 + i))}"/>`; }
    return s;
  };

  // ═════════════ DRESSING: THE TRADING POST DOORWAY (Felix appears in it) ═════════════
  // Over shop_back on BOX_I (draw after shop_back, before shop_counter): a door in the right wall, open onto the bright
  // square. The opening is x 1806..1994, y 380..1000 (Felix stands in it at E5.at.shopDoor.stand); the door leaf is swung
  // in against the wall to the right; the bell (live, E5.shopDoorLive) hangs at (1900,350). It covers the shop's barrel.
  E5.BOX.shopDoor = { x: 1700, y: 300, w: 500, h: 760 };
  E5.at.shopDoor = { stand: [1900, 1000], bell: [1900, 352], opening: 'M1806 1000V420Q1900 360 1994 420V1000Z', window: 'M1350 180H1650V420H1350Z' };
  E5.shopDoor = () => {
    const W0 = mx(PAL.paper2, PAL.ochreLit, .42);
    let s = fill(rect(1700, 320, 500, 690), W0);
    for (let x = 1700; x < 2200; x += 100) { if ((x / 100) % 2) s += fill(rect(x, 320, 100, 380), lit(W0, .07)); s += fill(rect(x - 2, 320, 4, 380), dk(W0, .12)); }
    const wc = mx(PAL.tealLit, PAL.paper2, .4);
    s += fill(rect(1700, 700, 500, 300), wc) + pat(rect(1700, 700, 500, 300), 'stripes', 'd', .08) + fill(rect(1700, 690, 500, 16), PAL.woodDk) + fill(rect(1700, 690, 500, 4), lit(PAL.woodDk, .2));
    const op = E5.at.shopDoor.opening;
    s += fill('M1780 1004V410Q1900 330 2020 410V1004Z', PAL.woodDk) + fill('M1784 1004V412Q1900 336 2016 412V418Q1900 342 1790 418V1004Z', lit(PAL.woodDk, .2));
    // the square outside: sky, a rose house with a teal roof, cobbles in sun
    s += clipG(op, fill(rect(1800, 340, 200, 700), PAL.sky) + fill(rect(1800, 340, 200, 120), PAL.skyTop) + GEO.cloud(1880, 470, .3) +
      GEO.box(1830, 800, 140, 170, { col: PAL.roseLit, side: 20, pat: 'brick', patOp: .12 }) + GEO.roof('gable', 1830, 630, 140, 80, { col: PAL.teal, over: 10 }) + GEO.windows(1850, 660, 2, 2, 26, 30, 34, 30, { col: PAL.slateDk, lit: .2, seed: 4 }) +
      fill('M1800 800H2000V1004H1800Z', mx(PAL.paper3, PAL.ochreLit, .2)) + pat('M1800 800H2000V1004H1800Z', 'brick', 'd', .14) + fill(polyD([[1806, 1000], [1994, 1000], [2050, 1040], [1750, 1040]]), '#fff3cf', 'opacity=".5"'));
    // the door leaf, open against the wall
    const leaf = 'M2020 416L2100 380V1040L2020 1004Z';
    s += fill(leaf, PAL.wood) + pat(leaf, 'stripes', 'd', .12) + clipFill(leaf, 'M2060 300H2200V1100H2060Z', PAL.woodDk, .5) + circ(2088, 720, 6, PAL.ochre);
    // a doormat and the threshold
    s += fill(rect(1790, 996, 220, 12), PAL.woodDk) + fill('M1810 1010H1990L2010 1040H1790Z', PAL.coralDk) + pat('M1810 1010H1990L2010 1040H1790Z', 'zigzag', 'l', .3);
    // the bell's bracket
    s += strokeP('M1900 326V340M1880 326H1920', PAL.inkSoft, 4);
    return STYLE.paint(s, 'paint');
  };
  // the door's bell (it swings when rung: ring = seconds since it was rung, or undefined)
  E5.shopDoorLive = (t, o = {}) => {
    const r = o.ring === undefined || o.ring < 0 ? 0 : Math.exp(-o.ring * 2.2) * Math.sin(o.ring * 22) * 26;
    return Gt(1900, 340, 1, r, `<path d="M-15 30Q-15 6 0 4Q15 6 15 30L19 36H-19Z" fill="${PAL.ochre}"/><path d="M0 4Q15 6 15 30L19 36H2Z" fill="${PAL.ochreDk}"/>` + circ(0, 2, 4, PAL.ochreDk) + circ(Math.sin(r * .1) * 3, 39, 4.5, PAL.ochreDk));
  };
  // Glitz and Glam swoop past the shop window: clip inner to the glass and redraw the mullions over it
  E5.shopWindowGlass = inner => clipG(E5.at.shopDoor.window, inner) + `<path d="M1500 180V420M1350 300H1650" stroke="${PAL.woodDk}" stroke-width="9"/>`;

  // ═════════════ DRESSING: THE LIBRARY WINDOW (the gray squirrel outside on the ledge) ═════════════
  // The library's tall window (lib_back: x 860..1060, y 40..520). Draw the squirrel and flowerpot clipped to
  // E5.at.libWin.glass, then the e5_libwin plate (mullions and a glass sheen) over them. The outside ledge is y 516.
  E5.BOX.libWin = { x: 830, y: 20, w: 260, h: 530 };
  E5.at.libWin = { glass: 'M860 520V160Q960 40 1060 160V520Z', ledge: 516, squirrel: [916, 516], pot: [1014, 516], s: .6 };
  E5.libWindowFront = () => `<path d="M960 80V520M860 300H1060" stroke="${PAL.barkDk}" stroke-width="8"/>` + clipG(E5.at.libWin.glass, fill(polyD([[870, 140], [930, 90], [880, 300], [866, 310]]), PAL.milk, 'opacity=".28"') + fill(polyD([[990, 330], [1040, 300], [1000, 470], [986, 480]]), PAL.milk, 'opacity=".2"')) + fill(rect(836, 520, 248, 16), PAL.wood) + fill(rect(836, 520, 248, 4), PAL.woodLit);

  // ═════════════ DRESSING: THE FAR WILLOW ON THE OLD OAK'S EVENING HORIZON ═════════════
  // A small willow and a creek glint for the oak_back_ev horizon (draw with oak_back's parallax, .4, after it).
  // Its foot is at E5.at.farWillow.base (1640,742); it sways with E5.farWillowSway(t) (a transform for the plate image).
  E5.BOX.farWillow = { x: 1220, y: 560, w: 380, h: 220 };
  E5.at.farWillow = { base: [1400, 736] };
  E5.farWillow = (o = {}) => {
    const H = '#efcfa6', c1 = mx(PAL.mossDk, H, .35), c2 = mx(PAL.moss, H, .35), [x, y] = E5.at.farWillow.base;
    let s = fill(`M${x - 170} ${y + 8}C${x - 60} ${y - 2} ${x + 60} ${y - 2} ${x + 180} ${y + 8}C${x + 90} ${y + 18} ${x - 80} ${y + 18} ${x - 170} ${y + 8}Z`, mx(PAL.sage, H, .3));
    s += fill(`M${x - 130} ${y + 10}C${x - 40} ${y + 4} ${x + 60} ${y + 6} ${x + 150} ${y + 12}L${x + 140} ${y + 16}C${x + 50} ${y + 11} ${x - 40} ${y + 10} ${x - 130} ${y + 15}Z`, '#fbe2b4');
    s += fill(`M${x - 6} ${y}L${x - 4} ${y - 60}H${x + 4}L${x + 8} ${y}Z`, mx(PAL.bark, H, .4));
    for (let i = 0; i < 11; i++) { const sx = x - 70 + i * 14, top = y - 110 + Math.pow(i - 5, 2) * 2.2, len = 70 + (i % 3) * 14 - Math.abs(i - 5) * 4; s += fill(ribbon([[sx, top], [sx + (i - 5) * 2, top + len * .5], [sx + (i - 5) * 4, top + len]], 14, .6, true), i % 2 ? c1 : c2); }
    s += fill(blob(x, y - 108, 76, 26, 9, .1, 12), c2);
    return STYLE.paint(s, 'soft');
  };
  E5.farWillowSway = t => { const [x, y] = E5.at.farWillow.base; return `translate(${x} ${y}) skewX(${f2(Math.sin(t * .8) * 2.2)}) translate(${-x} ${-y})`; };

  // ═════════════ DRESSING: THE RECAP STEPPING-STONE ACORNS ═════════════
  // Big acorns lying on the recap stage's floor (y 880) for Sammy to hop across. E5.acornStones(t, {lit, n}) draws them;
  // lit = index of the glowing one (or -1); tops at E5.at.recap.stones[i] (Sammy lands there).
  E5.at.recap = { stones: [[430, 876], [760, 884], [1100, 878], [1440, 886], [1760, 876]], base: 952, s: 1.5 };
  E5.acornStones = (t, o = {}) => {
    let s = '';
    E5.at.recap.stones.slice(0, o.n || 5).forEach(([x, top], i) => {
      const y = top + 75, glow = o.lit === i ? 1 : 0, sq = o.squash && o.squash[i] ? o.squash[i] : 0;
      s += shadowV(x + 10, y + 26, 100, 16, .8);
      if (glow) s += `<circle cx="${x}" cy="${y - 20}" r="160" fill="url(#stGlow)" opacity=".85"/>`;
      s += `<g transform="translate(${x} ${y + 30}) scale(${f2(1 + sq * .06)} ${f2(1 - sq * .1)}) translate(${-x} ${-y - 30})">`;
      s += clipG(`M${x - 100} ${y - 140}H${x + 100}V${y + 30}H${x - 100}Z`, GEO.acorn(x, y, 1.5, { col: [PAL.ochre, PAL.woodLit, PAL.ochreLit][i % 3], cap: PAL.woodDk }));
      s += fill(ellD(x, y + 30, 48, 9), dk(PAL.woodDk, .2), 'opacity=".5"') + `</g>`;
    });
    return s;
  };

  /* ═════════════════════════════ CHARACTERS ═════════════════════════════ */
  const HZ = { fur: '#c96c3f', furLit: '#db8857', furDk: '#a65534', furDeep: '#8a442a', arm: '#b95f37', armDk: '#94472b', cream: '#f5e3c4', creamDk: '#e4c9a0', brow: '#5a2f1d', mouth: '#6b2a2f', tongue: '#e07a6a', tooth: PAL.milk, toothDk: '#dccbb0' };
  const hzPaw = (x, y, r = 7.4, c = HZ) => circ(x, y, r, c.fur) + lune(x, y, r, r, 330, 140, c.furDk) + lune(x, y, r * .9, r * .9, 170, 260, c.furLit) + strokeP(`M${f1(x + 1)} ${f1(y + r - 1)}l1 -4M${f1(x + r - 1.5)} ${f1(y + 2)}l-3.6 -.6`, c.furDeep, 1.4);
  const hzArm = (x1, y1, x2, y2, c = HZ, bend = 1) => limb([x1, y1], [(x1 + x2) / 2 - 6 * bend, (y1 + y2) / 2 + 10 * bend], [x2, y2], 11.5, 9, c.arm, c.armDk) + hzPaw(x2, y2, 7.4, c);
  const SH_F = [-22, -104], SH_N = [30, -104];
  // rig-local pencil (grip at x,y, eraser end toward dx,dy)
  function pencil(x, y, dx, dy) {
    const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * 3, ny = ux * 3, at = k => [x + ux * k, y + uy * k];
    const q = (k1, k2) => { const a = at(k1), b = at(k2); return `M${P2(a[0] + nx, a[1] + ny)}L${P2(b[0] + nx, b[1] + ny)}L${P2(b[0] - nx, b[1] - ny)}L${P2(a[0] - nx, a[1] - ny)}Z`; };
    const tip = at(-12), b0 = at(0);
    return fill(`M${P2(tip[0], tip[1])}L${P2(b0[0] + nx, b0[1] + ny)}L${P2(b0[0] - nx, b0[1] - ny)}Z`, PAL.woodLit) + fill(`M${P2(tip[0], tip[1])}L${P2(at(-8)[0] + nx * .34, at(-8)[1] + ny * .34)}L${P2(at(-8)[0] - nx * .34, at(-8)[1] - ny * .34)}Z`, PAL.inkSoft) +
      fill(q(0, L), PAL.ochre) + fill(q(L, L + 3.4), PAL.greyL) + fill(q(L + 3.4, L + 8), PAL.rose);
  }
  // the three-column plan on a wooden clipboard (rig-local: centred at 0,0, about 84 x 104). o: cols (titles),
  // ladder 0..1 (a three-rung ladder drawn beside), cross 0..1 (COSTUME struck out), blank
  function planBoardV(o = {}) {
    let s = fill('M-40 -50H40Q44 -50 44 -46V48Q44 52 40 52H-40Q-44 52 -44 48V-46Q-44 -50 -40 -50Z', PAL.wood) + fill('M44 -46V48Q44 52 40 52H-40Q-44 52 -44 48V47H39V-46Z', PAL.woodDk);
    s += fill('M-38 -40H38V46H-38Z', PAL.milk) + fill('M38 34V46H26Z', PAL.paper2);
    if (!o.blank) {
      for (let i = 0; i < 3; i++) { const cx = -24 + i * 24; s += fill(rect(cx - 10, -34, 20, 3), PAL.inkSoft, 'opacity=".75"') + coinV(cx, -16, 5.5) + coinV(cx, -3, 5.5) + fill(rect(cx - 8, 8, 16, 2.4), PAL.greyL); if (i < 2) s += fill(rect(cx + 11, -36, 1.6, 52), PAL.greyL); }
      s += fill(rect(-34, 24, 68, 2.4), PAL.inkSoft) + txt(0, 40, '= 6', 13, PAL.vermDk, { font: 'Nunito', weight: 900 });
      if (o.cross) s += strokeP(`M-36 -30L${f1(-36 + 26 * clamp(o.cross))} ${f1(-30 + 40 * clamp(o.cross))}`, PAL.verm, 3.4);
      if (o.ladder) { const k = clamp(o.ladder); s += opq(k, strokeP('M-30 44V20M-14 44V20M-30 38H-14M-30 30H-14M-30 23H-14', PAL.tealDk, 2.6)); }
    }
    s += fill('M-9 -54H9Q12 -54 12 -51V-46Q12 -43 9 -43H-9Q-12 -43 -12 -46V-51Q-12 -54 -9 -54Z', PAL.greyL) + fill('M-12 -47H12V-46Q12 -43 9 -43H-9Q-12 -43 -12 -46Z', PAL.grey);
    return s;
  }
  // the paper bag she breathes into (rig-local, mouth at 0,0; k 0..1 inflation)
  function paperBagV(k) {
    const w = 18 + 10 * k, h = 50 + 6 * k, c = '#d8b48a';
    const d = `M${f1(-w * .7)} 0L${f1(w * .7)} 0L${f1(w)} ${f1(-h * .2)}C${f1(w * 1.1)} ${f1(-h * .6)} ${f1(w * .9)} ${f1(-h)} ${f1(w * .6)} ${f1(-h)}H${f1(-w * .6)}C${f1(-w * .9)} ${f1(-h)} ${f1(-w * 1.1)} ${f1(-h * .6)} ${f1(-w)} ${f1(-h * .2)}Z`;
    return fill(d, c) + clipFill(d, `M0 ${-h - 5}H${w + 20}V5H0Z`, dk(c, .14)) + strokeP(`M${f1(-w * .5)} ${f1(-h * .3)}V${f1(-h * .85)}M${f1(w * .45)} ${f1(-h * .3)}V${f1(-h * .85)}`, dk(c, .2), 1.6, `opacity="${f2(1 - k * .7)}"`) + fill(`M${f1(-w * .7)} 0H${f1(w * .7)}V4H${f1(-w * .7)}Z`, dk(c, .22));
  }
  // the coin pouch (rig-local, centred): a drawstring cloth bag, teal with a cream tie
  function pouchV(s = 1, col = PAL.teal) {
    const d = 'M-14 -10C-24 -4 -26 14 -14 20H14C26 14 24 -4 14 -10Z';
    return Gt(0, 0, s, 0, fill(d, col) + clipFill(d, 'M2 -20H30V30H2Z', dk(col, .18)) + pat(d, 'dots', 'l', .3) + fill('M-9 -16C-6 -10 6 -10 9 -16L12 -12C6 -6 -6 -6 -12 -12Z', lit(col, .1)) + strokeP('M-10 -11Q0 -6 10 -11', PAL.milk, 2.4) + circ(12, -8, 2.6, PAL.milk));
  }
  // a small acorn / pinecone held in a paw (rig-local)
  const heldAcorn = (x, y, s = .26) => GEO.acorn(x, y, s, { col: PAL.ochre, cap: PAL.woodDk });

  // ─── CH.hazel: Episode 5 adds moods, face overlays and poses on top of the recurring rig (v2/chars_b.js), which
  // draws everything it already knows unchanged. New moods: tired (dark circles, heavy lids), sad, rueful, panic
  // (gasp + bristling fur + sweat), bright (the too-bright grin; o.twitch 0..1 flickers a lid). New options: tired 0..1,
  // smudge (pencil smudges on the nose), bristle 0..1, sweat, lids 0..1, lean (deg, forward about the feet), hop 0..1
  // (phase of one hop; o.hopH height), jump (px). New poses: board | write (three-column plan; o.board {cross, ladder,
  // blank}; o.speed), holdUp (two coins), bag (o.bag 0..1 inflation), place (o.item acorn|coins|pinecone|none),
  // squish, shrug, march, pouch, startle, hopTuck, dig, pat.
  const baseHazel = CH.hazel;
  const HZ_MOOD = { tired: ['happy', { tired: 1, lids: .32 }], sad: ['worried', { lids: .38 }], rueful: ['worried', { lids: .3 }], panic: ['gasp', { bristle: 1, sweat: 1 }], bright: ['happy', { grin: 1 }], scared: ['gasp', { bristle: .6 }] };
  const HZ_POSE = new Set(['board', 'write', 'holdUp', 'bag', 'place', 'squish', 'shrug', 'march', 'pouch', 'startle', 'hopTuck', 'dig', 'pat']);
  function hzLid(cx, cy, rx, ry, k, skin) {
    if (k <= .02) return '';
    const th = Math.asin(clamp(1 - 2 * k, -1, 1)) * 180 / Math.PI;
    const yC = cy - ry * (1 - 2 * k), half = rx * Math.sqrt(Math.max(0, 1 - Math.pow((yC - cy) / ry, 2)));
    return lune(cx, cy, rx + 1, ry + 1, 180 + th, 360 - th, skin) + strokeP(`M${f1(cx - half)} ${f1(yC + 1)}L${f1(cx + half)} ${f1(yC + 1)}`, HZ.furDeep, 2.2);
  }
  function hzFace(o, M, hy, t) {
    let s = '';
    const tired = o.tired ?? M.tired ?? 0, lids = o.lids ?? M.lids ?? 0;
    if (tired) s += opq(tired, fill(`M-7 ${hy + 5}Q2 ${hy + 13} 11 ${hy + 5}Q2 ${hy + 9} -7 ${hy + 5}Z`, '#6e3b44', 'opacity=".5"') + fill(`M18 ${hy + 6}Q28 ${hy + 15} 39 ${hy + 6}Q28 ${hy + 10} 18 ${hy + 6}Z`, '#6e3b44', 'opacity=".5"'));
    const tw = o.twitch ? (Math.sin(t * 31) > .6 ? o.twitch : 0) : 0;
    if (lids || tw) s += hzLid(2, hy - 6, 9.5, 12, lids, HZ.furDk) + hzLid(28, hy - 6, 11, 13, Math.max(lids, tw * .5), HZ.fur);
    if (o.smudge) s += fill(ellD(46, hy + 1, 5, 3), '#6f6359', 'opacity=".45"') + fill(ellD(38, hy - 2, 3, 2), '#6f6359', 'opacity=".35"') + fill(ellD(16, hy + 12, 6, 2.6), '#6f6359', 'opacity=".3"');
    if (o.grin ?? M.grin) {
      const op = clamp(o.talk || 0) * 8;
      s += fill(ellD(34, hy + 19, 17, 8.6), HZ.cream);
      const G = `M19 ${hy + 13}Q35 ${hy + 19} 51 ${hy + 9}Q49 ${f1(hy + 27 + op)} 35 ${f1(hy + 28 + op)}Q22 ${f1(hy + 26 + op)} 19 ${hy + 13}Z`;
      s += fill(G, HZ.mouth) + clipG(G, fill(`M14 ${hy + 8}L56 ${hy + 4}L56 ${hy + 19}Q35 ${hy + 24} 14 ${hy + 19}Z`, HZ.tooth) + strokeP(`M35 ${hy + 14}V${hy + 24}M27 ${hy + 15}V${hy + 22}M43 ${hy + 13}V${hy + 21}`, HZ.toothDk, 1.2));
      s += strokeP(`M16 ${hy + 11}q2 3 4 2M50 ${hy + 7}q3 1 4 -2`, PAL.inkSoft, 2);
    }
    if (o.sweat ?? M.sweat) s += fill(`M-30 ${hy - 26}Q-36 ${hy - 14} -30 ${hy - 10}Q-24 ${hy - 14} -30 ${hy - 26}Z`, '#cfe2e6') + fill(`M-31 ${hy - 18}q-1 4 1 5`, PAL.milk);
    return s;
  }
  // spiky fur around the head / body (drawn behind them)
  function hzBristleHead(hy, k) { let d = ''; for (let i = 0; i < 16; i++) { const a = -Math.PI * (.05 + i / 15 * .9) - Math.PI * .05, a2 = a + .12, r0 = 38, r1 = 38 + 16 * k; d += `M${P2(8 + Math.cos(a) * 44 * .9, hy + Math.sin(a) * r0)}L${P2(8 + Math.cos(a + .06) * (44 + 16 * k), hy + Math.sin(a + .06) * r1)}L${P2(8 + Math.cos(a2) * 44 * .9, hy + Math.sin(a2) * r0)}Z`; } return fill(d, HZ.furDk); }
  function hzBristleBody(k) { let d = ''; for (let i = 0; i < 7; i++) { const y = -110 + i * 12; d += `M-36 ${y}l${f1(-12 * k)} 4l${f1(12 * k)} 5ZM36 ${y}l${f1(12 * k)} 4l${f1(-12 * k)} 5Z`; } return fill(d, HZ.furDk); }
  function hzArms(pose, o, t) {
    const F = SH_F, N = SH_N;
    switch (pose) {
      case 'board': case 'write': {
        const sp = pose === 'write' ? (o.speed ?? 1) : 0, jx = Math.sin(t * 30 * sp) * 5 * Math.min(1, sp), jy = Math.cos(t * 23 * sp) * 3 * Math.min(1, sp);
        return Gt(30, -82, .62, -8, planBoardV(o.board || {})) + hzArm(F[0], F[1], 4, -62) + limb(N, [40, -86], [52 + jx, -92 + jy], 11.5, 9, HZ.arm, HZ.armDk) + pencil(52 + jx, -92 + jy, 16, -30) + hzPaw(52 + jx, -92 + jy);
      }
      case 'holdUp': return hzArm(F[0], F[1], -24, -64) + hzArm(N[0], N[1], 56, -148) + coinV(50, -164, 11) + coinV(64, -158, 11) + hzPaw(56, -148);
      case 'bag': { const k = o.bag ?? (.5 + .5 * Math.sin(t * 3)); return Gt(50, -128, 1, -8, paperBagV(k)) + hzArm(F[0], F[1], 36, -126) + hzArm(N[0], N[1], 62, -130); }
      case 'place': {
        const it = o.item || 'acorn', px = 78, py = -66;
        let h = hzArm(F[0], F[1], 12, -74) + hzArm(N[0], N[1], px, py);
        if (it === 'acorn') h += heldAcorn(px + 6, py - 2); else if (it === 'coins') h += coinV(px + 4, py + 2, 10) + coinV(px + 14, py + 4, 10); else if (it === 'pinecone') h += PROP.pinecone({ x: px + 8, y: py + 10, s: .5, rot: 0 });
        return h + hzPaw(px, py);
      }
      case 'squish': { const b = Math.abs(Math.sin(t * 9)) * 8; return hzArm(F[0], F[1], 58, -56 + b) + hzArm(N[0], N[1], 80, -58 + b); }
      case 'shrug': return hzArm(F[0], F[1], -50, -112) + hzArm(N[0], N[1], 64, -116);
      case 'march': { const w = Math.sin(t * 8) * 12; return hzArm(F[0], F[1], -22 + w, -66) + hzArm(N[0], N[1], 40 - w, -66); }
      case 'pouch': return Gt(14, -74, 1.1, 0, pouchV()) + hzArm(F[0], F[1], 0, -72) + hzArm(N[0], N[1], 20, -80);
      case 'startle': return Gt(14, -96, 1, 0, pouchV()) + hzArm(F[0], F[1], 2, -98) + hzArm(N[0], N[1], 22, -104);
      case 'hopTuck': return hzArm(F[0], F[1], 12, -94) + hzArm(N[0], N[1], 34, -96);
      case 'dig': { const a = t * 12; return hzArm(F[0], F[1], 60 + Math.cos(a) * 12, -30 + Math.sin(a) * 14) + hzArm(N[0], N[1], 76 + Math.cos(a + Math.PI) * 12, -30 + Math.sin(a + Math.PI) * 14); }
      case 'pat': { const b = Math.abs(Math.sin(t * 8)) * 14; return hzArm(F[0], F[1], 66, -36 - b) + hzArm(N[0], N[1], 84, -36 - b); }
    }
    return '';
  }
  CH.hazel = function (o) {
    const M5 = HZ_MOOD[o.mood] ? HZ_MOOD[o.mood][1] : null, P5 = HZ_POSE.has(o.pose);
    const extra = o.tired || o.smudge || o.bristle || o.sweat || o.lids || o.lean || o.hop !== undefined || o.jump || o.grin || o.twitch;
    if (!M5 && !P5 && !extra) return baseHazel(o);
    const t = o.t || 0, M = M5 || {};
    const mood = M5 ? HZ_MOOD[o.mood][0] : (o.mood || 'happy');
    const pose = P5 ? 'zzz' : o.pose;
    const moodB = (o.pose === 'startle' && !o.mood) ? 'gasp' : mood;
    let out = baseHazel({ ...o, mood: moodB, pose, x: 0, y: 0, s: 1, f: 1, sx: 1, sy: 1, rot: 0 });
    let s = out.slice(out.indexOf('>') + 1, -4);
    const hy = -160 + (o.headDy || 0);
    // arms: the recurring rig's default arms are the last thing inside the breathing group; replace them for the new poses
    const armAt = s.indexOf('fill="' + HZ.arm + '"'), a0 = armAt > 0 ? s.lastIndexOf('<', armAt) : -1;
    if (P5 && a0 > 0 && s.slice(a0 - 4, a0) === '</g>') s = s.slice(0, a0) + hzArms(o.pose, o, t) + '</g>';
    // the face overlays go at the end of the head's own group (it tilts with the head), so they sit on her eyes and
    // mouth whatever the pose draws before the arms (the clipboard group used to swallow them, 80 px too high)
    const face = hzFace(o, M, hy, t), hg = s.indexOf('<g transform="rotate(');
    let he = -1;
    if (hg >= 0) { const re = /<g[\s>]|<\/g>/g; re.lastIndex = hg; let d = 0, m; while ((m = re.exec(s))) { if (m[0] === '</g>') { if (--d === 0) { he = m.index; break; } } else d++; } }
    s = he > 0 ? s.slice(0, he) + face + s.slice(he) : s + face;
    // bristling fur behind the head and body
    const br = o.bristle ?? M.bristle ?? (o.pose === 'startle' ? 1 : 0);
    if (br) {
      const tg = s.indexOf('<g transform="rotate('); if (tg > 0) { const e = s.indexOf('>', tg) + 1; s = s.slice(0, e) + hzBristleHead(hy, br) + s.slice(e); }
      const bg = s.indexOf('<g transform="translate(0 '); if (bg > 0) { const e = s.indexOf('>', bg) + 1; s = s.slice(0, e) + hzBristleBody(br) + s.slice(e); }
    }
    // hop / jump / lean: lift the rig off its shadow (the shadow is the first element)
    let lift = o.jump || 0, sx = 1, sy = 1;
    if (o.hop !== undefined) { const p = ((o.hop % 1) + 1) % 1, H = o.hopH ?? 60; lift += Math.sin(Math.PI * p) * H; const sq = Math.max(0, 1 - Math.sin(Math.PI * p) * 3); sy = 1 - .12 * sq + .08 * Math.sin(Math.PI * p); sx = 1 / sy; }
    if (o.pose === 'march') lift += Math.abs(Math.sin(t * 8)) * 6;
    if (lift || o.lean || sy !== 1) {
      const sh = s.indexOf('/>') + 2, shadow = s.slice(0, sh);
      const k = 1 - Math.min(.5, lift / 300);
      s = shadow.replace('<ellipse', `<ellipse transform="scale(${f2(k)} 1)"`) + `<g transform="translate(0 ${f1(-lift)})${o.lean ? ` rotate(${f2(o.lean)})` : ''} scale(${f2(sx)} ${f2(sy)})">${s.slice(sh)}</g>`;
    }
    return place(o, s);
  };
  Object.keys(baseHazel).forEach(k => { if (!(k in CH.hazel)) CH.hazel[k] = baseHazel[k]; });
  // her long golden-hour shadow (the gag on the walk home): Hazel in any pose, flattened to one warm dark plane and
  // laid along the ground. o: as CH.hazel, plus len (skew, default 2.2: the shadow reaches right), flat (default .34),
  // col, op (default .34). Origin: her feet, as CH.hazel.
  CH.hazelShadow = function (o) {
    const inner = CH.hazel({ ...o, x: 0, y: 0, s: 1, f: 1, rot: 0, blink: 0 });
    const col = o.col || '#5a3428';
    const flat = inner.replace(/url\(#stShadow\)/g, 'none').replace(/fill="#[0-9a-fA-F]{3,6}"/g, `fill="${col}"`).replace(/stroke="#[0-9a-fA-F]{3,6}"/g, `stroke="${col}"`).replace(/url\(#st[A-Z]\w*\)/g, col).replace(/ opacity="[\d.]+"/g, '');
    const s = o.s || 1, f = o.f || 1;
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) matrix(${f2(f * s)} 0 ${f2(-(o.len ?? 2.2) * s * (o.flat ?? .34))} ${f2(s * (o.flat ?? .34))} 0 0)" opacity="${f2(o.op ?? .34)}">${flat}</g>`;
  };

  // ─── CH.hazelPaws: the cold open's close-up of two small, careful paws reaching down from the top of frame.
  // Origin: the soil point between the paws (the hole's centre, SETS.e5.at.roots.paws); sized for the roots close-up
  // at s 1 (each paw ~80 px). o: act dig|push|pat|hold|place|scurry|idle, p 0..1 (the act's progress: push sweeps the
  // soil in, scurry pulls the paws up and away), coins 0..2 (held in hold), t, s, f, x, y.
  function bigPaw(x, y, rot, s, o = {}) {
    let g = fill(ellD(0, 0, 40, 34), HZ.fur) + lune(0, 0, 40, 34, 330, 130, HZ.furDk) + lune(0, 0, 36, 30, 175, 260, HZ.furLit) + fill(ellD(-4, 4, 18, 12), HZ.cream, 'opacity=".35"');
    for (let i = 0; i < 4; i++) { const fx = -27 + i * 18, fy = 26 - Math.abs(i - 1.5) * 4; g += fill(`M${fx - 2} ${fy + 8}L${fx} ${fy + 19}L${fx + 2.4} ${fy + 8}Z`, '#4a3a33') + fill(ellD(fx, fy, 10, 12), i % 2 ? HZ.fur : lit(HZ.fur, .04)) + lune(fx, fy, 10, 12, 330, 130, HZ.furDk) + lune(fx, fy, 9, 11, 180, 260, HZ.furLit); }
    if (o.dirt) g += fill(ellD(-6, 20, 26, 8), '#8a6a4a', 'opacity=".5"');
    return Gt(x, y, s, rot, g);
  }
  CH.hazelPaws = function (o) {
    const t = o.t || 0, act = o.act || 'idle', p = clamp(o.p ?? 0);
    let L = [-86, -40], R = [86, -40], rl = 14, rr = -14, up = 0, dirt = act === 'dig' || act === 'push' || act === 'pat';
    if (act === 'dig') { const a = t * 11; L = [-70 + Math.cos(a) * 26, -30 + Math.sin(a) * 30]; R = [70 + Math.cos(a + Math.PI) * 26, -30 + Math.sin(a + Math.PI) * 30]; rl = 24 + Math.sin(a) * 14; rr = -24 - Math.sin(a + Math.PI) * 14; }
    else if (act === 'push') { const k = Ease.io(p); L = [lerp(-250, -70, k), -10]; R = [lerp(250, 70, k), -10]; rl = 70; rr = -70; }
    else if (act === 'pat') { const b = Math.abs(Math.sin(t * 7)) * 60; L = [-60, -20 - b]; R = [60, -20 - b]; rl = 4; rr = -4; }
    else if (act === 'hold') { L = [-44, -230]; R = [44, -230]; rl = 40; rr = -40; }
    else if (act === 'place') { L = [-58, -60 - (1 - p) * 120]; R = [58, -60 - (1 - p) * 120]; rl = 30; rr = -30; }
    else if (act === 'scurry') { up = Ease.in(p) * 1000; L = [-100, -60]; R = [100, -60]; rl = 10 + p * 30; rr = -10 - p * 30; }
    let s = '';
    const arm = (P, side) => { const a = [side * 200, -1100], c = [side * 150, (P[1] - 1100) * .5], w0 = 84, w1 = 50; return limb(a, c, [P[0], P[1] - 28], w0, w1, HZ.arm, HZ.armDk); };
    s += `<g transform="translate(0 ${f1(-up)})">`;
    s += arm(L, -1) + bigPaw(L[0], L[1], rl, 1.5, { dirt }) + arm(R, 1) + bigPaw(R[0], R[1], rr, 1.5, { dirt });
    if (act === 'hold' && o.coins) for (let i = 0; i < o.coins; i++) s += coinV(-18 + i * 36, -262, 20, { glow: .3 });
    s += `</g>`;
    if (act === 'scurry' && p > 0 && p < .5) for (let i = 0; i < 5; i++) s += strokeP(`M${-120 + i * 60} ${f1(-200 - p * 300)}v${f1(-60 - i * 10)}`, PAL.milk, 4, `opacity="${f2((.5 - p) * 1.6)}"`);
    return place(o, s);
  };

  // ─── CH.graySquirrel: a neighbour squirrel, Hazel's size (head top ~ -215 at s 1), gray with a white belly, no bow.
  // Seen in the library window (Owl's Deep Dive tag). Feet origin, faces right. o: x, y, s, f, t, talk, blink, look,
  // mood happy|busy|sly|startled, pose stand|hold (acorn at the chest)|pop (reaching down to push it into a pot)|pat
  // (patting the soil flat)|peek, acorn (true | 'red' | 'white': which acorn it holds), p (pop / pat progress 0..1)
  const GS = { fur: '#8d8a86', furLit: '#a8a49e', furDk: '#6f6b68', furDeep: '#57524f', arm: '#7f7b77', armDk: '#625e5a', belly: '#f1ebe0', bellyDk: '#d9d0c2', ear: '#d9a9a0', brow: '#4a4441', nose: '#3e3634' };
  CH.graySquirrel = function (o) {
    const t = o.t || 0, pose = o.pose || 'stand', mood = o.mood || 'happy', talk = o.talk || 0, C = GS;
    const br = Math.sin(t * 2.6) * 1.4, bend = pose === 'pop' || pose === 'pat' ? 18 : pose === 'peek' ? -6 : 0;
    let s = shadowV(0, 2, 56, 8, .6);
    // tail: a big curl behind, tipped with white
    const tw = Math.sin(t * 1.8) * 4;
    const TL = 'M-8 -6C-70 -10 -96 -80 -74 -150C-60 -196 -14 -214 10 -196C28 -182 20 -156 -2 -160C-30 -166 -46 -130 -40 -96C-34 -56 -6 -30 -8 -6Z';
    s += Gt(-24, -30, 1, tw, fill(TL, C.fur) + clipFill(TL, 'M-10 -220H40V20H-10Z', C.furDk) + clipFill(TL, 'M-100 -220H-60V20H-100Z', C.furLit) + fill('M-2 -160C-14 -164 -22 -176 -12 -190C2 -200 20 -192 16 -180C12 -170 4 -164 -2 -160Z', lit(C.fur, .45)) + pat(TL, 'chev', 'l', .12), '');
    s += fill(ellD(-14, -5, 16, 6.5), C.furDeep) + fill(ellD(20, -5, 16, 6.5), C.furDk);
    s += `<g transform="translate(0 ${f2(br)}) rotate(${bend} 0 -20)">`;
    const BODY = 'M-36 -36C-44 -94 -20 -122 4 -122C28 -122 44 -94 36 -36C30 -10 -30 -10 -36 -36Z';
    s += fill(BODY, C.fur) + split(BODY, 'M14 -134Q44 -92 28 -10H60V-134Z', C.furDk) + split(BODY, 'M-48 -134H-4Q-26 -112 -32 -54L-48 -40Z', C.furLit);
    s += fill(ellD(6, -58, 21, 34), C.belly) + lune(6, -58, 21, 34, 330, 140, C.bellyDk);
    const hy = -150;
    // ears with tufts, head, muzzle
    s += fill(`M-26 ${hy - 20}L-20 ${hy - 60}L-2 ${hy - 30}Z`, C.furDk) + fill(`M14 ${hy - 32}L32 ${hy - 64}L42 ${hy - 24}Z`, C.fur) + fill(`M21 ${hy - 34}L30 ${hy - 53}L36 ${hy - 29}Z`, C.ear) + strokeP(`M32 ${hy - 62}l-3 -12M32 ${hy - 62}l5 -11M-20 ${hy - 58}l-4 -11M-20 ${hy - 58}l4 -12`, C.furDeep, 3);
    s += fill(ellD(8, hy, 41, 37), C.fur) + lune(8, hy, 41, 37, 330, 125, C.furDk) + lune(8, hy, 39, 35, 172, 262, C.furLit);
    s += fill(ellD(28, hy + 14, 20, 15), C.belly) + lune(28, hy + 14, 20, 15, 345, 130, C.bellyDk);
    const wide = mood === 'startled' ? 1.2 : 1, eo = { look: o.look || [0, 0], blink: o.blink || 0, lash: C.furDeep, ink: PAL.ink };
    if (mood === 'sly') eo.lid = .35;
    s += eyeV(3, hy - 6, 8.5 * wide, 11 * wide, { ...eo, pr: 5.5, skin: C.furDk }) + eyeV(27, hy - 6, 10 * wide, 12 * wide, { ...eo, pr: 6.5, skin: C.fur });
    const bA = { happy: [0, 0], busy: [14, -14], sly: [8, 10], startled: [-12, 12] }[mood] || [0, 0];
    s += browV(3, hy - 22 - (wide > 1 ? 3 : 0), 13, bA[0], 4, C.brow) + browV(28, hy - 23 - (wide > 1 ? 3 : 0), 15, bA[1], 4.4, C.brow);
    s += fill(`M42 ${hy + 4}q6 -3 8 2q-4 5 -8 -2z`, C.nose);
    if (talk > .08 || mood === 'startled') { const mo = Math.max(talk, mood === 'startled' ? .6 : 0); s += fill(`M30 ${hy + 19}Q40 ${hy + 17} 46 ${hy + 15}Q44 ${f1(hy + 21 + mo * 10)} 37 ${f1(hy + 22 + mo * 10)}Q30 ${f1(hy + 22 + mo * 7)} 30 ${hy + 19}Z`, HZ.mouth); }
    else s += strokeP(mood === 'sly' ? `M30 ${hy + 20}Q39 ${hy + 21} 47 ${hy + 12}` : `M30 ${hy + 18}Q38 ${hy + 23} 46 ${hy + 14}`, PAL.inkSoft, 2.4);
    s += fill(`M35 ${hy + 18}h7v5q0 1.4 -1.4 1.4h-4.2q-1.4 0 -1.4 -1.4Z`, PAL.milk);
    // arms (and the acorn)
    const arm = (a, b) => limb(a, [(a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2 + 9], b, 10.5, 8.4, C.arm, C.armDk) + hzPaw(b[0], b[1], 6.8, C);
    const ac = o.acorn ? GEO.acorn(0, 0, .26, { col: o.acorn === 'white' ? PAL.paper2 : o.acorn === 'red' ? PAL.coralDk : PAL.ochre, cap: PAL.woodDk }) : '';
    const pp = clamp(o.p ?? (.5 + .5 * Math.sin(t * 6)));
    if (pose === 'hold') s += arm([-20, -100], [8, -84]) + (ac ? Gt(18, -92, 1, 0, ac) : '') + arm([28, -100], [24, -88]);
    else if (pose === 'pop') { const y = -40 + pp * 20; s += arm([-20, -100], [52, y]) + (ac && pp < .9 ? Gt(64, y + 4, 1, 0, ac) : '') + arm([28, -100], [68, y - 4]); }
    else if (pose === 'pat') { const b = Math.abs(Math.sin(t * 8)) * 12; s += arm([-20, -100], [58, -30 - b]) + arm([28, -100], [76, -30 - b]); }
    else if (pose === 'peek') s += arm([-20, -100], [-10, -62]) + arm([28, -100], [46, -110]);
    else s += arm([-20, -100], [-22, -62]) + arm([28, -100], [36, -62]);
    s += `</g>`;
    return place(o, s);
  };

  // ─── CH.frog: the sleeping frog on its lily pad in the End tag (and for later episodes). About 110 px wide at s 1,
  // sitting; feet origin at the pad's centre. o: mood sleep|wake|happy, t, blink, look, night (0..1 cools the colours
  // toward moonlight; default 0), zzz (default true when asleep)
  CH.frog = function (o) {
    const t = o.t || 0, mood = o.mood || 'sleep', nt = o.night ?? 0;
    const C = c => nt ? mx(c, '#4d5a80', .35 * nt) : c, skin = C('#86a062'), skinDk = C('#67804d'), skinLit = C('#a2b878'), belly = C('#e3dcb0');
    const br = mood === 'sleep' ? (Math.sin(t * 1.6) + 1) / 2 : (Math.sin(t * 3) + 1) / 4;
    let s = shadowV(0, 2, 60, 9, .5);
    // back leg, body, front legs
    s += fill('M-58 -6C-64 -30 -40 -44 -16 -38L-6 -6Z', skinDk) + fill('M-70 0C-62 -8 -40 -8 -30 0Z', skinDk);
    const BODY = 'M-50 -8C-58 -40 -30 -66 6 -66C40 -66 56 -40 50 -8C30 2 -30 2 -50 -8Z';
    s += fill(BODY, skin) + split(BODY, 'M10 -80Q60 -40 40 10H80V-80Z', skinDk) + split(BODY, 'M-70 -80H-10Q-40 -60 -50 -20L-70 -10Z', skinLit) + pat(BODY, 'dots', 'd', .12);
    s += fill(ellD(10, -20, 30, 14 + br * 4), belly) + lune(10, -20, 30, 14 + br * 4, 340, 140, dk(belly, .1));
    s += fill('M14 -8C18 -20 30 -22 34 -8Z', skinDk) + fill('M30 -2C38 -8 50 -8 56 -2Z', skin) + fill('M-10 -2C-4 -8 8 -8 14 -2Z', skinDk);
    // eyes on top
    [[-14, -66, 15], [26, -68, 16]].forEach(([x, y, r], i) => { s += circ(x, y, r, i ? skin : skinDk) + lune(x, y, r, r, 180, 360, i ? skinLit : skin); if (mood === 'sleep') s += strokeP(`M${x - r * .6} ${y + 1}Q${x} ${y + r * .5} ${x + r * .6} ${y + 1}`, C('#3f4a30'), 2.6); else s += eyeV(x + 1, y - 1, r * .68, r * .72, { look: o.look || [0, 0], blink: o.blink || 0, pr: r * .42, skin: i ? skin : skinDk, ink: PAL.ink }); });
    // mouth: a long gentle line (a smile when awake)
    s += strokeP(mood === 'sleep' ? 'M-30 -40Q10 -30 44 -44' : 'M-30 -42Q10 -26 46 -46', C('#3f4a30'), 2.6);
    s += circ(34, -50, 1.6, C('#3f4a30')) + circ(40, -51, 1.6, C('#3f4a30'));
    if (mood === 'sleep' && o.zzz !== false) for (let i = 0; i < 3; i++) { const ph = (t * .35 + i / 3) % 1; s += txt(48 + ph * 50 + i * 6, -80 - ph * 90, 'z', 18 + ph * 14, nt ? '#e7ecf6' : PAL.inkSoft, { font: 'Nunito', weight: 900, op: Math.sin(ph * Math.PI) }); }
    return place(o, s);
  };

  // ─── Sammy, Episode 5: o.shudder 0..1 puts every feather on end (a spiky fringe round his silhouette) and shakes him
  const baseSammy = CH.sammy;
  CH.sammy = function (o) {
    if (!o.shudder) return baseSammy(o);
    const k = clamp(o.shudder), t = o.t || 0, sh = Math.sin(t * 60) * 3 * k;
    let d = '';
    const ring = (cx, cy, rx, ry, n, a0, a1, L) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180, w = .11; d += `M${P2(cx + Math.cos(a - w) * rx * .9, cy + Math.sin(a - w) * ry * .9)}L${P2(cx + Math.cos(a) * (rx + L * k), cy + Math.sin(a) * (ry + L * k))}L${P2(cx + Math.cos(a + w) * rx * .9, cy + Math.sin(a + w) * ry * .9)}Z`; } };
    ring(0, -56, 33, 31, 12, 100, 380, 16); ring(14, -102, 35, 35, 11, 170, 370, 14);   // the slim sparrow's teardrop body, then his head
    const s = o.s || 1, f = o.f || 1;
    const fr = `<g transform="translate(${f1((o.x || 0) + sh)} ${f1(o.y || 0)}) scale(${f2(f * s)} ${f2(s)})">${fill(d, PAL.pipDk)}</g>`;
    return fr + baseSammy({ ...o, x: (o.x || 0) + sh });
  };
  Object.keys(baseSammy).forEach(k => { if (!(k in CH.sammy)) CH.sammy[k] = baseSammy[k]; });   // keep helpers earlier kits hang on the rig (CH.sammy.e4Neck)

  /* ═════════════════════════════ PROPS ═════════════════════════════ */
  // the pinecone (recurring: Ep5's marker on the buried coins, Ep7's tumbles out of Grandpa's satchel). Origin: the
  // middle of its base; ~46 x 64 at s 1. o: x, y, s, rot (deg), wet 0..1 (darker, a shine), float (bobbing at t,
  // half under a water line), t, open 0..1 (scales spread: 0 tight, default .6)
  PROP.pinecone = (o = {}) => {
    const t = o.t || 0, wet = o.wet || 0, c0 = mx(PAL.wood, PAL.bark, .35), c = wet ? mx(c0, PAL.barkDk, .35 * wet) : c0, cL = lit(c, .16), cD = dk(c, .22), op = o.open ?? .6;
    const bob = o.float ? Math.sin(t * 2.4) * 3 : 0;
    let g = '';
    // scales in rows from the base up: each a rounded wedge with a lit upper edge
    for (let row = 0; row < 7; row++) {
      const y = -6 - row * 8.4, w = 20 - Math.abs(row - 2.4) * 3.2, n = row === 6 ? 1 : row > 4 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? 0 : (i / (n - 1) - .5) * w * 1.1 + (row % 2 ? 3 : -3), sw = 8 + op * 5 - row * .4;
        const d = `M${P2(x - sw, y - 3)}Q${P2(x, y + 9 + op * 3)} ${P2(x + sw, y - 3)}Q${P2(x, y - 8)} ${P2(x - sw, y - 3)}Z`;
        g += fill(d, (i + row) % 2 ? c : dk(c, .06)) + fill(`M${P2(x - sw, y - 3)}Q${P2(x, y - 8)} ${P2(x + sw, y - 3)}Q${P2(x, y - 4)} ${P2(x - sw, y - 3)}Z`, cL) + (x > 0 ? fill(`M${P2(x, y + 2)}Q${P2(x + sw * .6, y + 2)} ${P2(x + sw, y - 3)}Q${P2(x + sw * .5, y + 6 + op * 3)} ${P2(x, y + 6 + op * 2)}Z`, cD, 'opacity=".6"') : '');
      }
    }
    g = fill('M-18 -8C-22 -34 -14 -58 0 -62C14 -58 22 -34 18 -8C10 0 -10 0 -18 -8Z', cD) + g + fill('M-4 -1L0 6L4 -1Z', dk(c, .3));
    if (wet) g += strokeP('M-10 -50Q-14 -34 -10 -18', PAL.milk, 2.4, `opacity="${f2(.5 * wet)}"`);
    let s = Gt(o.x || 0, (o.y || 0) + bob, o.s || 1, (o.rot || 0) + (o.float ? Math.sin(t * 1.7) * 6 : 0), `<g transform="translate(0 32)">${g}</g>`);
    if (o.float) s += Gt(o.x || 0, (o.y || 0) + 30 * (o.s || 1), o.s || 1, 0, fill(ellD(0, 0, 30, 6), '#ffffff', 'opacity=".22"') + `<ellipse rx="${f1(34 + Math.sin(t * 2) * 4)}" ry="8" fill="none" stroke="#ffffff" stroke-width="2" opacity=".3"/>`);
    return s;
  };

  // Hazel's plan, big and readable (for inserts and the two-shot). Origin: board centre; 300 x 380 at s 1.
  // o: x, y, s, rot, coins (default true: a coin icon pair per column), cross 0..1 (COSTUME struck out), ladder 0..1
  // (the Act Two ranking: 1 SEEDS, 2 GIFT (solved), 3 COSTUME), total ('= 6 COINS'), have (true: adds "I HAVE: 2")
  const PLAN_COLS = ['COSTUME', 'GIFT', 'SEEDS'];
  PROP.planBoard = (o = {}) => {
    let s = fill('M-142 -180H142Q150 -180 150 -172V182Q150 190 142 190H-142Q-150 190 -150 182V-172Q-150 -180 -142 -180Z', PAL.wood) + fill('M150 -172V182Q150 190 142 190H-142Q-150 190 -150 182V178H140V-172Z', PAL.woodDk) + pat('M-150 -180H150V190H-150Z', 'stripes', 'd', .06);
    s += fill('M-132 -150H132V176H-132Z', PAL.milk) + fill('M132 136V176H92Z', PAL.paper2) + pat('M-132 -150H132V176H-132Z', 'hstripes', 'd', .03);
    const ink = PAL.inkSoft;
    if (!o.ladder) {
      PLAN_COLS.forEach((c, i) => {
        const cx = -88 + i * 88;
        s += txt(cx, -118, c, 19, ink, { font: 'Nunito', weight: 900, max: 80 }) + fill(rect(cx - 36, -108, 72, 3), PAL.greyL);
        if (o.coins !== false) s += coinV(cx - 16, -74, 14) + coinV(cx + 16, -74, 14);
        s += txt(cx, -26, '2', 34, PAL.tealDk, { font: 'Nunito', weight: 900 });
        if (i < 2) s += fill(rect(cx + 43, -128, 2, 150), PAL.greyL);
      });
      s += fill(rect(-112, 36, 224, 4), ink) + txt(0, 92, o.total || '= 6 COINS', 40, PAL.vermDk, { font: 'Nunito', weight: 1000, max: 240 });
      if (o.have) s += txt(0, 146, 'I HAVE: 2', 30, PAL.tealDk, { font: 'Nunito', weight: 900 });
      if (o.cross) s += strokeP(`M-128 -134L${f1(-128 + 84 * clamp(o.cross))} ${f1(-134 + 160 * clamp(o.cross))}`, PAL.verm, 7);
    } else {
      const k = clamp(o.ladder);
      s += opq(k, strokeP('M-100 -130V150M-40 -130V150', PAL.tealDk, 7) + strokeP('M-100 -60H-40M-100 20H-40M-100 100H-40', PAL.tealDk, 7));
      [['1', 'SEEDS', -60], ['2', 'GIFT', 20], ['3', 'COSTUME', 100]].forEach(([n, w, y], i) => { const a = clamp(k * 3 - i); s += opq(a, txt(-70, y - 10, n, 30, PAL.vermDk, { font: 'Nunito', weight: 1000 }) + txt(-20, y + 10, w, 30, ink, { font: 'Nunito', weight: 900, anchor: 'start', max: 140 })); });
      if (k > .66) s += opq((k - .66) * 3, GEO.flower(112, -58, 12, PAL.coralLit, { center: PAL.ochre }) + strokeP('M92 14l10 10l20 -24', PAL.tealDk, 6));
      if (o.cross) s += strokeP(`M-24 ${100 + 2}L${f1(-24 + 150 * clamp(o.cross))} ${f1(100 - 8 * clamp(o.cross))}`, PAL.verm, 6);
    }
    s += fill('M-34 -194H34Q40 -194 40 -188V-168Q40 -162 34 -162H-34Q-40 -162 -40 -168V-188Q-40 -194 -34 -194Z', PAL.greyL) + fill('M-40 -172H40V-168Q40 -162 34 -162H-34Q-40 -162 -40 -168Z', PAL.grey) + circ(0, -180, 5, PAL.greyD);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // the title card's clipboard: every letter of the title crammed on, and the "W" falling off the edge.
  // Origin: board centre (420 x 300 at s 1). o: p 0..1 (how much is written), wFall 0..1, t
  PROP.titleClip = (o = {}) => {
    const p = clamp(o.p ?? 1), wf = clamp(o.wFall || 0);
    let s = fill('M-200 -140H200Q210 -140 210 -130V140Q210 150 200 150H-200Q-210 150 -210 140V-130Q-210 -140 -200 -140Z', PAL.wood) + fill('M210 -130V140Q210 150 200 150H-200Q-210 150 -210 142H200V-130Z', PAL.woodDk);
    s += fill('M-190 -118H190V138H-190Z', PAL.milk);
    const L1 = 'SCARCITY:', L2 = 'hy We Can\u2019t Have', L3 = 'Everything';
    s += clipG(`M-190 -118H${f1(-190 + 380 * Math.min(1, p * 3))}V-20H-190Z`, txt(0, -42, L1, 92, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 376, ls: -3 }));
    s += clipG(`M-190 -20H${f1(-190 + 380 * clamp(p * 3 - 1))}V50H-190Z`, txt(14, 28, L2, 46, PAL.inkSoft, { font: 'Fraunces', weight: 800, max: 340, ls: -2 }));
    s += clipG(`M-190 50H${f1(-190 + 380 * clamp(p * 3 - 2))}V138H-190Z`, txt(0, 104, L3, 58, PAL.inkSoft, { font: 'Fraunces', weight: 800, max: 370, ls: -2 }));
    // the W, squeezed at the left edge, tipping off and dropping
    if (p > .45) s += Gt(-178 - wf * 40, 14 + wf * wf * 320, 1, -wf * 120, txt(0, 0, 'W', 46, PAL.inkSoft, { font: 'Fraunces', weight: 800 }));
    s += fill('M-44 -154H44Q50 -154 50 -148V-128Q50 -122 44 -122H-44Q-50 -122 -50 -128V-148Q-50 -154 -44 -154Z', PAL.greyL) + fill('M-50 -132H50V-128Q50 -122 44 -122H-44Q-50 -122 -50 -128Z', PAL.grey);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };

  // a small thought bubble with a worry inside. Origin: bubble centre (r 46 at s 1); the tail dots trail to (tx,ty)
  // relative. o: x, y, s, icon coin|weevil|magpie|hole|frost|calendar|pouch|question, p 0..1 (pop in), tail [dx,dy]
  const bubbleIcon = (k) => {
    switch (k) {
      case 'coin': return coinV(0, 0, 20);
      case 'weevil': return fill(ellD(-4, 4, 20, 12), PAL.slate) + lune(-4, 4, 20, 12, 330, 150, PAL.slateDk) + fill(`M14 0Q30 -4 34 6L30 8Q24 2 14 6Z`, PAL.slateDk) + circ(12, -1, 2.4, PAL.milk) + strokeP('M-14 14l-4 8M-4 16l0 8M6 14l4 8', PAL.slateDk, 2.4) + coinV(-10, -12, 9);
      case 'magpie': return fill('M-24 4C-20 -12 4 -16 16 -6L30 -8L20 2C14 14 -10 16 -24 4Z', PAL.ink) + fill('M-14 4C-8 -2 6 -2 10 6C2 12 -8 12 -14 4Z', PAL.milk) + fill('M-24 2L-38 10L-24 8Z', PAL.slateDk) + circ(10, -6, 2.2, PAL.milk) + coinV(32, -12, 7);
      case 'hole': return fill('M-24 -14H24V22H-24Z', PAL.teal) + pat('M-24 -14H24V22H-24Z', 'dots', 'l', .3) + fill(ellD(6, 14, 10, 6), PAL.ink) + coinV(8, 30, 7);
      case 'frost': { let d = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; d += `M0 0L${P2(Math.cos(a) * 22, Math.sin(a) * 22)}M${P2(Math.cos(a) * 12, Math.sin(a) * 12)}L${P2(Math.cos(a + .5) * 18, Math.sin(a + .5) * 18)}`; } return strokeP(d, PAL.tealLit, 4); }
      case 'calendar': return fill('M-22 -20H22V24H-22Z', PAL.milk) + fill('M-22 -20H22V-8H-22Z', PAL.verm) + txt(0, 18, '21', 20, PAL.inkSoft, { font: 'Nunito', weight: 900 });
      case 'pouch': return pouchV(1.2);
      default: return txt(0, 14, '?', 40, PAL.plum, { font: 'Nunito', weight: 1000 });
    }
  };
  PROP.thoughtBubble = (o = {}) => {
    const p = o.p ?? 1, k = p < 1 ? Ease.back ? Ease.back(p) : p : 1, [tx, ty] = o.tail || [-50, 50];
    if (p <= 0) return '';
    let s = circ(tx * .55, ty * .55, 9, PAL.milk) + circ(tx * .85, ty * .85, 5.5, PAL.milk);
    const d = blob(0, 0, 50, 44, (o.icon || 'q').length * 7, .07, 12);
    s += fill(d, PAL.milk) + lune(0, 0, 50, 44, 330, 120, PAL.paper2) + bubbleIcon(o.icon);
    return Gt(o.x || 0, o.y || 0, (o.s || 1) * k, 0, s);
  };
  // the panic spiral: n bubbles crowding round a head at (x,y); crowd 0..1 squeezes them in and jostles them
  const SWARM = ['coin', 'weevil', 'magpie', 'hole', 'frost', 'calendar', 'pouch', 'question', 'weevil', 'coin', 'magpie', 'hole'];
  E5.bubbleSwarm = (t, o = {}) => {
    const n = Math.min(12, Math.floor(o.n ?? 6)), cr = clamp(o.crowd || 0), x = o.x || 0, y = o.y || 0, s = o.s || 1;
    let g = '';
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * (Math.PI * 1.5 / Math.max(6, n)) + (i % 2 ? .2 : -.2), r = lerp(190, 120, cr) + (i % 3) * 20, jig = cr * 6;
      g += PROP.thoughtBubble({ x: x + Math.cos(a) * r * s + Math.sin(t * 17 + i) * jig, y: y + Math.sin(a) * r * .8 * s + Math.cos(t * 13 + i) * jig, s: s * lerp(.9, 1.05, cr), icon: SWARM[i], p: clamp((o.pop !== undefined ? o.pop : 1) * n - i), tail: [-Math.cos(a) * 60, -Math.sin(a) * 50] });
    }
    return g;
  };
  // the coin pouch, standalone. Origin: its centre; ~50 x 60 at s 1. o: x, y, s, col, coins (peeking out: 0..2)
  PROP.coinPouch5 = (o = {}) =>   // (Episode 3 owns PROP.coinPouch(x, y, s, o))
    Gt(o.x || 0, o.y || 0, (o.s || 1) * 1.6, o.rot || 0, (o.coins ? coinV(-4, -14, 6) + (o.coins > 1 ? coinV(5, -16, 6) : '') : '') + pouchV(1, o.col));
  // the paper bag (standalone; origin its open mouth). o: x, y, s, rot, k 0..1 inflation
  PROP.paperBag = (o = {}) => Gt(o.x || 0, o.y || 0, (o.s || 1) * 2, o.rot || 0, paperBagV(o.k ?? .5));

  // ─── the Seed Lab's fifteen want cards (kite, book, seed cake, drum ...). Origin: card bottom centre; 110 x 140
  // at s 1. o: x, y, s, rot, kind (index 0-14 or a name from E5.WANTS), acorn (true: an acorn sits on its ledge),
  // dim 0..1 (the five left without an acorn fade back a little)
  E5.WANTS = ['kite', 'book', 'seedcake', 'drum', 'paints', 'boat', 'top', 'ball', 'flute', 'puzzle', 'hat', 'honey', 'yoyo', 'bell', 'marbles'];
  const wantPic = k => {
    switch (k) {
      case 'kite': return fill('M0 -40L26 -6L0 34L-26 -6Z', PAL.coral) + fill('M0 -40L26 -6L0 -6Z', PAL.coralLit) + fill('M0 -6L26 -6L0 34Z', PAL.coralDk) + strokeP('M0 34Q-10 44 0 52Q10 60 -4 66', PAL.inkSoft, 2) + fill('M-6 46l6 -4l2 7Z', PAL.ochre);
      case 'book': return ICON.book ? `<g transform="scale(.62)">${ICON.book()}</g>` : '';
      case 'seedcake': return ICON.seedcake ? `<g transform="scale(.7)">${ICON.seedcake()}</g>` : '';
      case 'drum': return fill('M-28 -16V20Q0 34 28 20V-16Z', PAL.verm) + fill(ellD(0, -16, 28, 10), PAL.paper2) + strokeP('M-28 -10L-14 20L0 -10L14 22L28 -10', PAL.ochreLit, 3) + strokeP('M-20 -40L-6 -22M22 -40L8 -22', PAL.wood, 4);
      case 'paints': return fill('M-32 -20H32V24H-32Z', PAL.paper2) + [PAL.verm, PAL.ochre, PAL.teal, PAL.plum, PAL.moss, PAL.coral].map((c, i) => circ(-20 + (i % 3) * 20, -6 + Math.floor(i / 3) * 18, 7, c)).join('') + strokeP('M20 30L40 -30', PAL.wood, 4);
      case 'boat': return fill('M-32 10H32L22 26H-22Z', PAL.wood) + fill('M2 -36V8H28Z', PAL.milk) + fill('M-2 -28V8H-24Z', PAL.paper2) + fill(rect(-1, -38, 3, 48), PAL.woodDk);
      case 'top': return fill('M-28 -8Q0 -24 28 -8L0 34Z', PAL.teal) + fill('M0 -16Q16 -16 28 -8L0 34Z', PAL.tealDk) + strokeP('M-24 -4Q0 8 24 -4', PAL.ochreLit, 4) + fill(rect(-3, -34, 6, 18), PAL.wood);
      case 'ball': return ball(0, 0, 30, PAL.verm) + strokeP('M-30 0Q0 14 30 0M0 -30Q14 0 0 30', PAL.milk, 4);
      case 'flute': return Gt(0, 0, 1, -40, fill(rect(-44, -6, 88, 12), PAL.woodLit) + fill(rect(-44, 0, 88, 6), PAL.wood) + [-24, -10, 4, 18].map(x => circ(x, 0, 3, PAL.barkDk)).join(''));
      case 'puzzle': return fill('M-28 -28H-6Q-8 -38 0 -38Q8 -38 6 -28H28V-6Q38 -8 38 0Q38 8 28 6V28H-28Z', PAL.ochre) + fill('M0 -28H28V-6Q38 -8 38 0Q38 8 28 6V28H0Z', PAL.ochreDk) + strokeP('M0 -28V28M-28 0H28', dk(PAL.ochre, .2), 2);
      case 'hat': return fill('M-36 18Q0 28 36 18Q30 10 20 10L14 -24H-14L-20 10Q-30 10 -36 18Z', PAL.plum) + fill('M-18 0H18L20 10H-20Z', PAL.ochre) + fill('M14 -24L20 10H6L4 -24Z', PAL.plumDk);
      case 'honey': return fill('M-22 -20H22Q28 20 0 30Q-28 20 -22 -20Z', PAL.honey) + fill('M-24 -30H24V-20H-24Z', PAL.coralDk) + fill(rect(-14, -6, 28, 14), PAL.milk);
      case 'yoyo': return ball(0, 6, 26, PAL.coral) + circ(0, 6, 8, PAL.ochreLit) + strokeP('M0 6V-40', PAL.inkSoft, 2);
      case 'bell': return fill('M-24 20Q-24 -26 0 -28Q24 -26 24 20L30 26H-30Z', PAL.ochre) + fill('M0 -28Q24 -26 24 20L30 26H4Z', PAL.ochreDk) + circ(0, 30, 6, PAL.ochreDk);
      case 'marbles': return [[-14, 8, PAL.teal], [12, 10, PAL.coral], [0, -12, PAL.ochre], [24, -8, PAL.plum], [-26, -10, PAL.moss]].map(([x, y, c]) => ball(x, y, 11, c) + circ(x - 3, y - 3, 3, PAL.milk)).join('');
    }
    return '';
  };
  PROP.wantCard = (o = {}) => {
    const k = typeof o.kind === 'number' ? E5.WANTS[o.kind % 15] : (o.kind || 'kite');
    let s = fill('M-55 0V-136Q-55 -140 -51 -140H51Q55 -140 55 -136V0Z', PAL.milk) + fill('M55 -136V0H44V-128Z', PAL.paper2) + strokeP('M-47 -132H47V-24H-47Z', PAL.paper3, 2);
    s += Gt(0, -80, .9, 0, wantPic(k));
    s += fill('M-55 0H55V-14H-55Z', PAL.woodLit) + fill('M-55 -4H55V0H-55Z', PAL.woodDk);
    if (o.acorn) s += GEO.acorn(0, -28, .32, { col: PAL.ochre, cap: PAL.woodDk });
    if (o.dim) s += fill('M-55 0V-140H55V0Z', PAL.paper3, `opacity="${f2(.45 * o.dim)}"`);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // the Seed Lab bench layout: a low rack of the 15 cards across the back of the bench (bench top y 760) and the row
  // of 10 acorns in front of them. o: placed (how many acorns have been slid onto cards, 0-10), squish 0..1 (Hazel
  // squishing the last acorn: it squashes on card 10), dimRest 0..1 (the five cards left over fade back)
  E5.at.lab = { cards: E5.WANTS.map((w, i) => [452 + i * 72, 752]), acorns: Array.from({ length: 10 }, (_, i) => [520 + i * 60, 772]), cardS: .6 };
  E5.labCards = (t, o = {}) => {
    const n = Math.floor(clamp(o.placed || 0, 0, 10));
    let s = fill('M420 760H1520V748H420Z', PAL.woodDk) + fill('M420 748H1520V744H420Z', PAL.woodLit);
    E5.at.lab.cards.forEach(([x, y], i) => s += PROP.wantCard({ x, y, s: .6, kind: i, acorn: i < n, dim: i >= 10 ? (o.dimRest || 0) : 0, rot: (i - 7) * .6 }));
    E5.at.lab.acorns.forEach(([x, y], i) => { if (i >= 10 - n) return; const sq = o.squish && i === 0 ? Math.abs(Math.sin(t * 9)) * o.squish : 0; s += `<g transform="translate(${x} ${y + 14}) scale(${f2(1 + sq * .3)} ${f2(1 - sq * .35)}) translate(${-x} ${-y - 14})">${GEO.acorn(x, y, .34, { col: PAL.ochre, cap: PAL.woodDk })}</g>`; });
    return s;
  };

  // Mrs. Turnip's little shop shelf on the bench: honey jars crowding the flour sacks. Origin: base centre; 240 x 250.
  // o: x, y, s, honey (jars, default 7), flour (sacks, default 2), pat (a pat bounce at t)
  PROP.shopShelf = (o = {}) => {
    const t = o.t || 0, b = o.pat ? Math.abs(Math.sin(t * 9)) * 2 : 0;
    let s = fill('M-120 0V-250H-108V0ZM108 0V-250H120V0Z', PAL.wood) + fill('M110 0V-250H120V0Z', PAL.woodDk);
    [-8, -128].forEach(y => s += fill(rect(-124, y - 10, 248, 12), PAL.woodLit) + fill(rect(-124, y - 2, 248, 4), PAL.woodDk));
    const jar = (x, y, sc) => Gt(x, y, sc, 0, fill('M-16 0V-32Q-16 -38 -10 -38H10Q16 -38 16 -32V0Z', PAL.honey) + fill('M6 0V-38H10Q16 -38 16 -32V0Z', PAL.ochreDk) + fill('M-14 -38H14V-46H-14Z', PAL.coralDk) + fill(rect(-10, -26, 20, 12), PAL.milk) + circ(-8, -30, 2.4, PAL.honeyLit));
    const sack = (x, y) => fill(`M${x - 24} ${y}C${x - 28} ${y - 40} ${x - 20} ${y - 60} ${x - 8} ${y - 66}H${x + 8}C${x + 20} ${y - 60} ${x + 28} ${y - 40} ${x + 24} ${y}Z`, PAL.paper2) + clipFill(`M${x - 24} ${y}C${x - 28} ${y - 40} ${x - 20} ${y - 60} ${x - 8} ${y - 66}H${x + 8}C${x + 20} ${y - 60} ${x + 28} ${y - 40} ${x + 24} ${y}Z`, `M${x + 4} ${y - 80}H${x + 40}V${y}H${x + 4}Z`, PAL.paper3) + txt(x, y - 24, 'FLOUR', 11, PAL.woodDk, { font: 'Nunito', weight: 900 });
    const nh = o.honey ?? 7, nf = o.flour ?? 2;
    for (let i = 0; i < nf; i++) s += sack(-84 + i * 52, -18);
    for (let i = 0; i < nh; i++) { const row = i < 4 ? 0 : 1, x = row ? -86 + (i - 4) * 36 : -8 + i * 34, y = row ? -138 : -18; s += jar(x, y - (i === 3 ? b : 0), .9); }
    s += jar(-24, -138 - 40, .7);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };

  // the chalk pie on the Seed Lab board: only so many slices, labels MONEY, TIME, STUFF, ENERGY round it.
  // Origin: pie centre (r 130 at s 1). o: x, y, s, p 0..1 (drawn in: outline, slices, then labels), hl (a slice to fill)
  PROP.chalkPie = (o = {}) => {
    const p = clamp(o.p ?? 1), ch = '#f1ece0', r = 130;
    let s = `<circle r="${r}" fill="none" stroke="${ch}" stroke-width="6" stroke-dasharray="${f1(2 * Math.PI * r * Math.min(1, p * 2.5))} 9999" transform="rotate(-90)" opacity=".92"/>`;
    const ang = [-90, 0, 90, 180], labels = o.labels || ['MONEY', 'TIME', 'STUFF', 'ENERGY'], lc = [PAL.honeyLit, PAL.tealLit, PAL.roseLit, PAL.sageLit];
    ang.forEach((a, i) => {
      const k = clamp(p * 4 - 1.4 - i * .4), ra = a * Math.PI / 180;
      s += opq(k, strokeP(`M0 0L${P2(Math.cos(ra) * r, Math.sin(ra) * r)}`, ch, 5));
      if (o.hl === i) s += opq(k, fill(`M0 0L${P2(Math.cos(ra) * r, Math.sin(ra) * r)}A${r} ${r} 0 0 1 ${P2(Math.cos(ra + Math.PI / 2) * r, Math.sin(ra + Math.PI / 2) * r)}Z`, lc[i], 'opacity=".35"'));
      const la = ra + Math.PI / 4, lx = Math.cos(la) * (r + 80), ly = Math.sin(la) * (r + 52) + 12;
      s += opq(clamp(p * 4 - 2.6 - i * .3), txt(lx, ly, labels[i], 34, lc[i], { font: 'Caveat', weight: 700 }));
    });
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };

  // Felix's Fort-in-a-Box: a velvet-lined strongbox with a little fort's battlements on the lid, a padlock and a tag.
  // Origin: base centre; 200 x 170 at s 1. o: x, y, s, rot, open 0..1 (the lid lifts on its velvet), sparkle (at t),
  // tag (default 'ONLY 2 COINS!'), t
  PROP.fortBox = (o = {}) => {
    const t = o.t || 0, op = clamp(o.open || 0), st = PAL.slate;
    let s = shadowV(0, 4, 110, 12, .7);
    s += fill('M-90 0V-90H90V0Z', st) + fill('M40 0V-90H90V0Z', PAL.slateDk) + pat('M-90 0V-90H90V0Z', 'brick', 'l', .18);
    for (const x of [-84, 74]) s += fill(rect(x, -90, 10, 90), PAL.goldDk) + fill(rect(x, -90, 4, 90), PAL.gold);
    if (op > 0) s += fill('M-84 -90H84V-84H-84Z', PAL.plumDk) + fill(`M-86 -92L-86 ${f1(-92 - 80 * op)}L86 ${f1(-92 - 80 * op)}L86 -92Z`, PAL.plum, 'opacity=".9"') + clipG(`M-86 -92L-86 ${f1(-92 - 80 * op)}L86 ${f1(-92 - 80 * op)}L86 -92Z`, pat('M-90 -200H90V-80H-90Z', 'dots', 'l', .3));
    const ly = -90 - 80 * op, lid = `M-96 ${f1(ly)}V${f1(ly - 26)}H96V${f1(ly)}Z`;
    let bat = ''; for (let i = 0; i < 7; i++) bat += `M${-96 + i * 28} ${f1(ly - 26)}v-16h16v16Z`;
    s += fill(lid, PAL.slateLit) + fill(bat, PAL.slateLit) + fill(`M44 ${f1(ly)}V${f1(ly - 26)}H96V${f1(ly)}Z`, st) + fill(rect(-96, ly - 4, 192, 4), PAL.slateDk) + fill(rect(-10, ly - 60, 4, 20), PAL.woodDk) + fill(`M-6 ${f1(ly - 60)}L20 ${f1(ly - 54)}L-6 ${f1(ly - 48)}Z`, PAL.verm);
    // padlock
    if (op < .2) s += strokeP('M-12 -86V-100Q0 -114 12 -100V-86', PAL.greyD, 5) + fill('M-18 -86H18V-58H-18Z', PAL.gold) + fill('M4 -86H18V-58H4Z', PAL.goldDk) + circ(0, -74, 3.4, PAL.barkDk);
    s += strokeP('M90 -60Q120 -56 124 -30', PAL.inkSoft, 2) + Gt(128, -14, 1, 12, fill('M-26 -16H22L30 0L22 16H-26Z', PAL.milk) + circ(22, 0, 3, PAL.paper3) + txt(-4, -2, o.tag || 'ONLY', 11, PAL.vermDk, { font: 'Nunito', weight: 900 }) + txt(-4, 12, '2 COINS!', 11, PAL.vermDk, { font: 'Nunito', weight: 900 }));
    if (o.sparkle) for (let i = 0; i < 4; i++) { const a = (t * 2 + i * .25) % 1; s += star4(-70 + i * 46, -110 - (i % 2) * 40, 14 * Math.sin(a * Math.PI), PAL.goldLit, Math.sin(a * Math.PI)); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };

  // ─── Episode 6 teaser pieces (made general for Ep6 itself) ───
  // the GET RICH QUICK KIT: a glittering box under a velvet cloth. Origin: base centre; 220 x 180 at s 1.
  // o: x, y, s, cloth 0..1 (0 covered, 1 whipped away), open 0..1 (lid up: the smiley pebble, the golden Lucky Visor,
  // the one-page guidebook), tag (default '5 COINS'), mini (true: the tiny Seed Lab model, no cloth), t
  PROP.richKit = (o = {}) => {
    const t = o.t || 0, cl = o.mini ? 1 : clamp(o.cloth ?? 1), op = clamp(o.open || 0);
    let s = shadowV(0, 4, 120, 12, .7);
    const box = 'M-100 0V-110H100V0Z';
    s += fill(box, PAL.gold) + fill('M50 0V-110H100V0Z', PAL.goldDk) + pat(box, 'chev', 'l', .35) + fill(rect(-100, -64, 200, 14), PAL.verm) + fill(rect(50, -64, 50, 14), PAL.vermDk);
    s += txt(-6, -76, 'GET RICH', 20, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 150 }) + txt(-6, -28, 'QUICK KIT', 20, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 150 });
    if (op > 0) {
      const ly = -110;
      s += fill(`M-100 ${ly}L${f1(-100)} ${f1(ly - 90 * op)}L100 ${f1(ly - 90 * op)}L100 ${ly}Z`, PAL.plum, 'opacity=".85"');
      s += Gt(-48, ly - 8, 1, 0, fill(ellD(0, 0, 24, 16), PAL.grey) + lune(0, 0, 24, 16, 330, 150, PAL.greyD) + circ(-7, -3, 2.4, PAL.ink) + circ(7, -3, 2.4, PAL.ink) + strokeP('M-9 4Q0 11 9 4', PAL.ink, 2.2));
      s += Gt(8, ly - 14, 1, -6, fill('M-30 6Q0 -18 30 6Q0 -2 -30 6Z', PAL.goldLit) + fill('M-30 6Q0 -2 30 6L36 12Q0 4 -36 12Z', PAL.gold) + strokeP('M-30 6L-38 0M30 6L38 0', PAL.goldDk, 3));
      s += Gt(62, ly - 26, 1, 10, fill('M-20 -28H20V28H-20Z', PAL.milk) + fill('M-20 -28H20V-18H-20Z', PAL.verm) + [-8, 0, 8, 16].map(y => fill(rect(-14, y, 28, 2.4), PAL.greyL)).join(''));
    }
    s += fill('M-106 -108V-124H106V-108Z', PAL.goldLit) + fill('M60 -108V-124H106V-108Z', PAL.gold);
    if (!o.mini) s += strokeP('M100 -90Q130 -86 136 -60', PAL.inkSoft, 2) + Gt(140, -44, 1, 10, fill('M-28 -14H22L30 0L22 14H-28Z', PAL.milk) + txt(-4, 6, o.tag || '5 COINS', 13, PAL.vermDk, { font: 'Nunito', weight: 900 }));
    for (let i = 0; i < 5; i++) { const a = (t * 1.6 + i * .2) % 1; s += star4(-80 + i * 40, -40 - (i % 3) * 30, 12 * Math.sin(a * Math.PI), PAL.milk, Math.sin(a * Math.PI) * cl); }
    // the velvet cloth, whipped off to the right
    if (cl < 1) { const k = Ease.in(cl), dx = k * 420, dy = -k * 160, rot = k * 40; s += Gt(dx, dy, 1, rot, fill(`M-118 6C-124 -60 -100 -150 0 -156C100 -150 124 -60 118 6C80 ${f1(-6 + k * 20)} -80 ${f1(-6 - k * 10)} -118 6Z`, PAL.plum) + fill('M0 -156C100 -150 124 -60 118 6C90 0 60 -4 40 -2C60 -60 50 -120 0 -156Z', PAL.plumDk) + fill('M-10 -150C-60 -140 -90 -100 -96 -40C-80 -100 -50 -134 -10 -150Z', PAL.plumLit) + `<path d="M-118 6C-80 -6 80 -6 118 6" stroke="${PAL.gold}" stroke-width="5" fill="none"/>`, `opacity="${f2(1 - Math.max(0, k - .8) * 5)}"`); }
    return Gt(o.x || 0, o.y || 0, (o.s || 1) * (o.mini ? .35 : 1), o.rot || 0, s);
  };
  // the ghost price tag: translucent, softly glowing, wobbly outline, a friendly "Ooooo" face. Silly, never scary.
  // Origin: tag centre; 140 x 90 at s 1. o: x, y, s, t, p 0..1 (floats up and fades in)
  PROP.ghostTag = (o = {}) => {
    const t = o.t || 0, p = clamp(o.p ?? 1), wob = Math.sin(t * 3) * 4;
    const d = spline([[-64, -40], [40, -44 + wob], [70, -2], [40, 42], [-64, 40 - wob], [-70, 0]], true);
    let s = `<circle r="110" fill="url(#stGlow)" opacity=".6"/>` + fill(d, '#f2f0ff', 'opacity=".55"') + strokeP(d, '#d8d4ff', 4, 'opacity=".8"') + circ(44, 0, 8, '#c8c2f0', 'opacity=".7"');
    s += circ(-22, -8, 6, '#6a6496') + circ(4, -8, 6, '#6a6496') + fill(ellD(-9, 14, 8, 11), '#6a6496') + txt(-10, 76, 'Ooooo', 26, '#8d87c6', { font: 'Caveat', weight: 700 });
    for (let i = 0; i < 3; i++) s += fill(`M${-50 + i * 30} 40q8 ${f1(18 + Math.sin(t * 4 + i) * 6)} 16 0Z`, '#f2f0ff', 'opacity=".5"');
    return Gt(o.x || 0, (o.y || 0) - p * 60 + Math.sin(t * 2) * 6, o.s || 1, Math.sin(t * 1.7) * 6, s, `opacity="${f2(p)}"`);
  };
  // a tiny moth fluttering out of an empty pouch. Origin: body centre. o: x, y, s, t
  PROP.moth = (o = {}) => {
    const t = o.t || 0, fl = Math.abs(Math.sin(t * 22));
    const wing = (sd) => `<g transform="scale(${sd} ${f2(.35 + .65 * fl)})">${fill('M0 0C10 -22 30 -22 30 -6C30 6 14 8 0 0Z', PAL.paper3)}${fill('M0 0C10 12 24 18 22 6C20 0 10 0 0 0Z', PAL.greyL)}${circ(18, -8, 3, PAL.grey)}</g>`;
    return Gt(o.x || 0, o.y || 0, o.s || 1, Math.sin(t * 5) * 14, wing(1) + wing(-1) + fill(ellD(0, 2, 4, 10), PAL.greyD) + strokeP('M-2 -8Q-8 -18 -12 -18M2 -8Q8 -18 12 -18', PAL.greyD, 1.4));
  };
  // chalk paths splitting at a fork (drawn flat on a surface). Origin: the fork's stem start; the two branches end at
  // (-300,-120) and (300,-120) at s 1. o: x, y, s, p 0..1 (drawn in)
  PROP.chalkFork = (o = {}) => {
    const p = clamp(o.p ?? 1), ch = '#f1ece0', L = 700;
    const d = 'M0 60C0 20 0 0 0 -20M0 -20C-60 -60 -180 -90 -300 -120M0 -20C60 -60 180 -90 300 -120';
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, `<path d="${d}" stroke="${ch}" stroke-width="10" stroke-dasharray="24 14" fill="none" opacity="${f2(.9 * Math.min(1, p * 1.2))}" stroke-dashoffset="${f1((1 - p) * L)}"/>`);
  };
  // a tiny berry-ade stand model (a crate, a striped awning, two jugs). Origin: base centre; ~120 x 130 at s 1
  PROP.berryStandModel = (o = {}) => {
    let s = shadowV(0, 2, 70, 8, .6) + fill('M-50 0V-50H50V0Z', PAL.woodLit) + fill('M20 0V-50H50V0Z', PAL.wood) + pat('M-50 0V-50H50V0Z', 'hstripes', 'd', .12);
    s += fill('M-50 -50V-110M50 -50V-110', 'none') + strokeP('M-44 -50V-110M44 -50V-110', PAL.woodDk, 5);
    for (let i = 0; i < 5; i++) s += fill(`M${-56 + i * 22.4} -110H${-33.6 + i * 22.4}L${-36 + i * 22.4} -94Q${-44.8 + i * 22.4} -88 ${-53.6 + i * 22.4} -94Z`, i % 2 ? PAL.milk : PAL.plum);
    s += Gt(-20, -50, 1, 0, fill('M-10 0V-22Q-10 -28 -4 -30V-34H4V-30Q10 -28 10 -22V0Z', PAL.plumLit)) + Gt(12, -50, 1, 0, fill('M-10 0V-22Q-10 -28 -4 -30V-34H4V-30Q10 -28 10 -22V0Z', PAL.roseLit));
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // a wooden peg figure (the Seed Lab's stand-ins). Origin: base centre; ~44 x 110 at s 1. o: x, y, s, who
  // (benny|hazel|sammy|felix: the paint colours), t (a little wobble when set down: o.wob 0..1)
  PROP.pegFigure = (o = {}) => {
    const C = { benny: [PAL.wood, PAL.paper2, PAL.teal], hazel: [HZ.fur, HZ.cream, PAL.teal], sammy: [PAL.pip, PAL.pipCream, PAL.verm], felix: [PAL.coral, PAL.milk, PAL.plum] }[o.who || 'benny'];
    let s = shadowV(0, 2, 26, 5, .6) + fill('M-20 0Q-22 -50 -14 -66H14Q22 -50 20 0Z', C[0]) + fill('M4 0V-66H14Q22 -50 20 0Z', dk(C[0], .14)) + fill(rect(-16, -46, 32, 8), C[2]) + ball(0, -84, 20, C[1]) + circ(-6, -86, 2.2, PAL.ink) + circ(8, -86, 2.2, PAL.ink) + strokeP('M-5 -76Q1 -72 7 -76', PAL.ink, 1.8);
    if (o.who === 'benny') s += fill('M-20 -96Q0 -116 20 -96Q0 -102 -20 -96Z', PAL.greyD);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.wob ? Math.sin((o.t || 0) * 18) * 8 * o.wob : 0, s);
  };
  // a small firework burst (behind Felix's cart). Origin: burst centre. o: x, y, s, p 0..1 (rise, burst, fade), col
  PROP.firework = (o = {}) => {
    const p = clamp(o.p ?? .6), col = o.col || PAL.goldLit;
    if (p <= 0 || p >= 1) return '';
    let s = '';
    if (p < .3) { const k = p / .3; s += strokeP(`M0 ${f1(200 * (1 - k))}v30`, col, 4, `opacity="${f2(1 - k * .5)}"`); }
    else { const k = (p - .3) / .7, r = Ease.out(k) * 90; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += strokeP(`M${P2(Math.cos(a) * r * .6, Math.sin(a) * r * .6 + k * 20)}L${P2(Math.cos(a) * r, Math.sin(a) * r + k * 30)}`, i % 2 ? col : PAL.milk, 4, `opacity="${f2(1 - k)}"`); } s += star4(0, 0, 30 * (1 - k), PAL.milk, 1 - k); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // gold bunting for Felix's cart (a wrapper of GEO.bunting in golds and plum)
  E5.goldBunting = (x1, y1, x2, y2, t, n = 9) => GEO.bunting(x1, y1, x2, y2, 40, n, [PAL.gold, PAL.plum, PAL.goldLit, PAL.verm], t);
  // a terracotta flowerpot (the gray squirrel's hiding place). Origin: base centre; 70 x 64 at s 1. o: soil 0..1
  // (soil level / a mound when patted), acorn ('in': an acorn half-pushed in), sprig (a small green sprout)
  PROP.flowerpot = (o = {}) => {
    const c = PAL.coral;
    let s = shadowV(0, 2, 40, 6, .6) + fill('M-28 0L-34 -50H34L28 0Z', c) + fill('M6 0L10 -50H34L28 0Z', PAL.coralDk) + fill('M-38 -50V-64H38V-50Z', PAL.coralLit) + fill('M12 -50V-64H38V-50Z', c);
    s += fill(ellD(0, -64, 36, 6), dk(PAL.bark, .1)) + (o.soil ? fill(`M-30 -64Q0 ${f1(-64 - 12 * o.soil)} 30 -64Z`, PAL.bark) : '');
    if (o.acorn === 'in') s += GEO.acorn(4, -68, .22, { col: PAL.ochre, cap: PAL.woodDk });
    if (o.sprig) s += strokeP('M0 -66V-90', PAL.moss, 3) + fill('M0 -84Q-14 -96 -18 -86Q-10 -80 0 -84ZM0 -88Q14 -100 18 -90Q10 -84 0 -88Z', PAL.moss);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // the Steward Challenge card: a three-rung ladder drawn on a card, rungs numbered 1-2-3. Origin: card centre;
  // 200 x 260 at s 1. o: x, y, s, rot, p 0..1 (the rungs and numbers appear in turn), labels (three short words)
  PROP.ladderCard = (o = {}) => {
    const p = clamp(o.p ?? 1);
    let s = fill('M-100 -130H100V130H-100Z', PAL.milk) + fill('M100 100V130H70Z', PAL.paper2) + strokeP('M-90 -120H90V120H-90Z', PAL.paper3, 3);
    s += strokeP('M-50 -100V110M20 -100V110', PAL.tealDk, 8);
    [-50, 10, 70].forEach((y, i) => { const a = clamp(p * 3 - i); s += opq(a, strokeP(`M-50 ${y}H20`, PAL.tealDk, 8) + txt(54, y + 12, o.labels ? o.labels[i] : String(i + 1), o.labels ? 22 : 38, PAL.vermDk, { font: 'Nunito', weight: 1000, max: 80 })); });
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // on-screen hop numerals (1-7) for the count at the willow: a small painted disc with a number. Origin: disc centre
  // (r 26 at s 1). o: x, y, s, n, p 0..1 (pops in with a little overshoot)
  PROP.hopCount = (o = {}) => {
    const p = clamp(o.p ?? 1); if (p <= 0) return '';
    const k = p < 1 ? 1 + Math.sin(p * Math.PI) * .25 : 1;
    return Gt(o.x || 0, o.y || 0, (o.s || 1) * k * Math.min(1, p * 3), 0, circ(0, 0, 28, PAL.milk) + circ(0, 0, 24, PAL.ochre) + lune(0, 0, 24, 24, 330, 130, PAL.ochreDk) + txt(0, 11, String(o.n || 1), 32, PAL.milk, { font: 'Nunito', weight: 1000 }));
  };

  // ─── learning-graphic icons (the ICON style: flat planes, about ±50 px) ───
  const ig = (s, c) => `<g transform="scale(${s})">${c}</g>`;
  // SCARCITY: three hungry little cups and only one coin-sized seed cake... drawn as a nearly empty jar and many hands?
  // Kept simple and warm: an acorn jar with just one acorn at the bottom, and three small acorn caps waiting.
  ICON.scarcity = (s = 1) => {
    const jar = 'M-30 40V-20Q-30 -32 -20 -34H20Q30 -32 30 -20V40Q30 46 24 46H-24Q-30 46 -30 40Z';
    let c = fill(jar, '#cfe0dc') + clipFill(jar, 'M8 -40H40V50H8Z', '#b5cbc6') + fill('M-24 -46H24V-34H-24Z', PAL.woodDk) + fill('M-24 -46H0V-34H-24Z', PAL.wood);
    c += GEO.acorn(0, 28, .34, { col: PAL.ochre, cap: PAL.woodDk }) + strokeP('M-20 -22V30', PAL.milk, 4, 'opacity=".6"');
    return ig(s, c);
  };
  // TRADE-OFF: a balance beam: one thing goes up as another comes down (a coin for a seed packet)
  ICON.tradeoff = (s = 1) => {
    let c = fill('M-6 44V-6H6V44Z', PAL.woodDk) + fill('M-20 44H20V50H-20Z', PAL.wood) + Gt(0, -8, 1, -16, fill('M-48 -3H48V3H-48Z', PAL.wood) + coinV(-38, -16, 12) + fill('M26 -34H50V-6H26Z', PAL.sage) + fill('M30 -30H46V-18H30Z', PAL.milk) + GEO.flower(38, -24, 4, PAL.coral, { center: PAL.ochre })) + circ(0, -8, 6, PAL.goldDk);
    c += strokeP('M-40 30q-6 -8 0 -16l-4 2M40 -40q6 8 0 16l4 -2', PAL.verm, 3.4);
    return ig(s, c);
  };
  // RESOURCES: the four slices (money, time, stuff, energy) as a pie with an icon in each
  ICON.resources = (s = 1) => {
    const r = 44, sl = (a, col) => fill(`M0 0L${P2(Math.cos(a) * r, Math.sin(a) * r)}A${r} ${r} 0 0 1 ${P2(Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r)}Z`, col);
    let c = sl(-Math.PI / 2, PAL.honey) + sl(0, PAL.tealLit) + sl(Math.PI / 2, PAL.roseLit) + sl(Math.PI, PAL.sageLit);
    c += coinV(18, -18, 9) + Gt(18, 18, .24, 0, ICON.hourglass ? ICON.hourglass() : '') + Gt(-18, 18, 1, 0, fill('M-10 -8H10V10H-10Z', PAL.woodLit) + fill('M-10 -8L0 -14L10 -8Z', PAL.wood)) + Gt(-18, -18, 1, 0, fill('M2 -12L-8 2H0L-2 12L8 -2H0Z', PAL.ochreDk));
    c += strokeP('M0 -44V44M-44 0H44', PAL.milk, 3);
    return ig(s, c);
  };
  ICON.hourglass = (s = 1) => ig(s, fill('M-30 -46H30V-38H-30ZM-30 38H30V46H-30Z', PAL.wood) + fill('M-24 -38H24Q24 -10 4 0Q24 10 24 38H-24Q-24 10 -4 0Q-24 -10 -24 -38Z', '#d7e6e2') + fill('M-14 -20H14Q10 -8 0 -2Q-10 -8 -14 -20Z', PAL.ochreLit) + fill('M0 6V30M-16 38Q0 20 16 38Z', PAL.ochre));
  // the three-rung ladder of choices (rank 1-2-3)
  ICON.ladder = (s = 1) => ig(s, strokeP('M-24 -46V46M24 -46V46', PAL.wood, 8) + strokeP('M-24 -26H24M-24 4H24M-24 34H24', PAL.woodLit, 7) + txt(40, -20, '1', 22, PAL.vermDk, { font: 'Nunito', weight: 1000 }) + txt(40, 10, '2', 22, PAL.vermDk, { font: 'Nunito', weight: 1000 }) + txt(40, 40, '3', 22, PAL.vermDk, { font: 'Nunito', weight: 1000 }));
  // the open hand (choose with open hands): a cupped paw holding a coin and a seed
  ICON.openPaw = (s = 1) => ig(s, fill('M-40 0Q-30 36 0 38Q30 36 40 0Q20 12 0 12Q-20 12 -40 0Z', HZ.fur) + fill('M0 12Q20 12 40 0Q30 36 0 38Z', HZ.furDk) + coinV(-8, -4, 12) + GEO.seedDot(16, 0, 6, PAL.ochre));

  /* ═════════════════════════════ RING WINDOW ═════════════════════════════ */
  // Elijah and the widow of Zarephath (1 Kings 17), told with NO people: places, objects, animals and light.
  // Plates 1920 x 1080 at k 2.0 (BOX_RW); each has a ...Live layer; RW.e5FOCUS lists the camera push-in points.
  const FK = RW.FK || {};
  const rwShadow = (x, y, w, op = .22) => ell(x + w * .3, y + w * .03, w * .72, w * .09, '#5a3a26', `opacity="${op}"`);
  const rwWedge = (x0, y0, x1, y1, w0, w1, c) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return fill(polyD([[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]]), c); };
  const vig = (col, a) => `<radialGradient id="rwe5Vig" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="${a}"/></radialGradient>`;
  const vigOver = (k = 1) => `<rect width="1920" height="1080" fill="url(#rwe5Vig)" opacity="${f2(k)}"/>`;
  RW.e5FOCUS = {
    drought: { brook: [620, 900], ravens: [980, 300], gate: [1530, 560], road: [1200, 700] },
    gate: { sticks: [600, 910], door: [1290, 640], sparrow: [1545, 540], arch: [380, 600] },
    hearth: { barrel: [640, 600], oil: [880, 860], lamp: [1250, 440], bowl: [1060, 820], cake: [1440, 800] },
    table: { loaves: [960, 720], window: [1410, 360], sparrow: [1500, 488], barrel: [380, 700], oil: [610, 860] },
  };
  // a raven (black with a blue-violet sheen, wedge tail), wings beating with phase f; faces right; origin body centre
  function raven(x, y, k, f = 0, dir = 1) {
    const c = '#2f2c35', sh = '#4a4960', up = Math.sin(f * Math.PI * 2);
    let g = fill('M-40 0L-72 -8L-74 10L-42 8Z', dk(c, .1)) + fill('M-44 -10C-30 -20 10 -20 30 -8C40 -2 40 8 28 12C4 18 -30 14 -44 6Z', c) + fill('M-40 -8C-20 -18 10 -18 28 -8C8 -10 -20 -8 -40 -2Z', sh);
    g += circ(34, -8, 13, c) + fill('M44 -12L66 -6L44 0Z', '#3e3a40') + circ(38, -11, 2.2, '#d8d4c8');
    const wing = (dx, L, col) => fill(`M${f1(dx - 10)} -8Q${f1(dx - 22)} ${f1(-8 - 40 * up)} ${f1(dx - L)} ${f1(-L * 1.2 * up - 4)}Q${f1(dx - L * .55)} ${f1(-L * .4 * up + 6)} ${f1(dx + 16)} -2Z`, col);
    g = wing(-4, 58, dk(c, .12)) + g + wing(8, 66, c) + strokeP(`M${f1(8 - 46)} ${f1(-66 * 1.2 * up * .8)}l8 4M${f1(8 - 36)} ${f1(-66 * .9 * up * .8)}l8 4`, sh, 2.4, 'opacity=".6"');
    return Gt(x, y, k, 0, `<g transform="scale(${dir} 1)">${g}</g>`);
  }
  const sparrow = (x, y, k, o = {}) => FK.bird ? FK.bird(x, y, k, { dir: 1, ...o }) : '';
  // dry brook bed: a pale winding channel with round pebbles
  function brookBed(pts0, w0, w1, seed) {
    const L = [], R = [], n = pts0.length;
    pts0.forEach((p, i) => { const a = pts0[Math.max(0, i - 1)], b = pts0[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
    const d = spline(L) + 'L' + spline(R.reverse()).slice(1) + 'Z';
    let s = fill(d, '#e8d3a4') + clipG(d, fill(spline(L.map(([x, y]) => [x + 8, y + 10])) + 'L' + spline(R.map(([x, y]) => [x + 8, y + 10])).slice(1) + 'Z', '#d7bb86', 'opacity=".7"'));
    const r = RR(seed);
    for (let i = 0; i < 46; i++) { const u = r(), idx = Math.min(n - 1, Math.floor(u * (n - 1))), p = pts0[idx], w = lerp(w0, w1, idx / (n - 1)), x = p[0] + (r() - .5) * w * .7, y = p[1] + (r() - .5) * w * .25, rr = (4 + r() * 10) * (1 - idx / n * .7); s += ell(x, y, rr, rr * .62, r() < .5 ? '#cdbb9c' : '#bfae92') + lune(x, y, rr, rr * .62, 330, 150, '#a89880'); }
    return s;
  }

  // ═══ 1. THE DRY BROOK (r08/r09): cracked ochre earth, the empty brook bed, a dead tree, a dusty road winding to the
  // gate of a little town by the sea. Live: two ravens wheeling over the brook, heat shimmer, dust. ═══
  RW.e5Drought = () => {
    let s = `<defs><linearGradient id="rwe5Sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d8b8"/><stop offset=".55" stop-color="#f4e2bd"/><stop offset="1" stop-color="#f8e6c0"/></linearGradient>${vig('#7a4a26', .34)}</defs>`;
    let sky = `<rect width="1920" height="720" fill="url(#rwe5Sky1)"/>`;
    const rw = RR(17);
    for (let i = 0; i < 8; i++) { const y = 20 + i * 70 + rw() * 30; sky += fill(rect(-40, y, 2000, 22 + rw() * 26), i % 2 ? '#fff6e2' : '#d9c7a4', `opacity="${f2(.06 + rw() * .06)}"`); }
    sky += `<circle cx="380" cy="190" r="300" fill="url(#stGlow)" opacity=".8"/>` + GEO.sun(380, 190, 64, { col: PAL.honeyLit });
    sky += GEO.cloud(1300, 170, .7, { col: '#f8efdc', shade: '#eadcc0' });
    s += STYLE.paint(sky, 'soft');
    let land = '';
    const farC = (c, k) => mx(c, '#efdcb8', k);
    // the sea on the far right, a glint line, and the little town on its headland with its gate
    land += fill('M1020 536C1300 528 1600 526 1960 530V580H1020Z', farC(PAL.teal, .45)) + fill('M1100 546H1960V552H1100Z', '#fbf0d6', 'opacity=".6"');
    const h1 = 'M-40 560C200 520 420 510 640 534C820 500 980 506 1120 540C1300 530 1400 500 1560 512C1700 504 1840 520 1960 540V720H-40Z';
    land += fill(h1, farC(PAL.ochreLit, .5)) + pat(h1, 'dots', 'd', .05);
    // town: wall, gate tower, white cubes with dark doors
    const tw = 'M1400 566V528H1660V566Z';
    land += fill(tw, farC('#d9c6a0', .25)) + pat(tw, 'brick', 'd', .14);
    land += fill('M1500 566V500H1560V566Z', farC('#cdb58c', .2)) + fill('M1514 566V530Q1530 512 1546 530V566Z', farC('#5a4636', .2));
    [[1410, 528, 40, 30], [1452, 524, 34, 26], [1582, 526, 44, 30], [1630, 520, 30, 26], [1440, 500, 30, 24], [1600, 498, 36, 26]].forEach(([x, y, w, h]) => land += fill(rect(x, y - h, w, h), farC(PAL.milk, .15)) + fill(rect(x + w * .6, y - h, w * .4, h), farC(PAL.paper3, .15)) + fill(rect(x + w * .3, y - h * .6, 6, h * .6), farC('#6a5040', .2)));
    const h2 = 'M-40 610C260 574 520 586 760 600C980 576 1220 584 1400 600C1600 588 1780 592 1960 606V720H-40Z';
    land += fill(h2, farC(PAL.ochre, .4)) + pat(h2, 'hstripes', 'd', .06);
    const fld = 'M-40 640C400 624 900 630 1960 650V1100H-40Z';
    land += fill(fld, '#dcbb82') + pat(fld, 'seeds', 'd', .08);
    // the road winding to the gate
    const road = 'M1040 1100C980 1000 900 940 880 880C860 820 960 770 1100 730C1260 690 1420 640 1500 600L1530 568L1546 570L1520 606C1440 660 1290 716 1140 760C1000 800 940 840 960 890C980 950 1060 1010 1140 1100Z';
    land += fill(road, '#efdcb0') + split(road, 'M1100 1100C1040 1000 980 950 980 890C980 840 1040 800 1160 770C1300 730 1440 670 1520 610L1560 620C1460 690 1300 750 1170 790C1060 820 1010 850 1010 890C1020 950 1090 1010 1160 1100Z', '#e3c999');
    // cracked earth in the near ground
    land += fill(rect(-40, 760, 2000, 340), '#c49b62') + (FK.cracks ? FK.cracks(760, 1080, 7, ['#dcba80', '#d4af76', '#e2c48c', '#d8b57b']) : '');
    land += fill('M1040 1100C980 1000 900 940 880 880C876 866 876 850 880 840L960 842C950 856 950 872 960 890C980 950 1060 1010 1140 1100Z', '#e9d4a6', 'opacity=".9"');
    // the dry brook bed snaking from the near left up toward the hills
    land += brookBed([[140, 1100], [260, 1010], [460, 950], [640, 900], [700, 850], [640, 800], [700, 760], [860, 720], [980, 690]], 230, 40, 11);
    [[330, 990, 1.1], [1660, 1030, 1.3], [1300, 1060, .9], [560, 870, .8], [820, 780, .7], [1830, 980, .9], [110, 880, 1]].forEach(([x, y, k], i) => land += GEO.tuft(x, y, k * 1.3, { col: i % 2 ? PAL.ochreDk : '#b8925a', seed: i + 3 }));
    [[760, 1010, 28], [1240, 960, 18], [180, 860, 22], [1780, 900, 24]].forEach(([x, y, r]) => land += ell(x, y, r, r * .55, PAL.greyL) + lune(x, y, r, r * .55, 330, 150, PAL.grey) + lune(x, y, r * .9, r * .5, 170, 260, lit(PAL.greyL, .3)));
    s += STYLE.paint(land, 'paint');
    // a dead tree on the brook's bank; a few withered reeds
    if (FK.deadTree) s += STYLE.paint(FK.deadTree(300, 860, 1.25, 9), 'paint');
    let fg = '';
    for (let i = 0; i < 7; i++) { const x = 520 + i * 26, y = 930 + (i % 2) * 14; fg += rwWedge(x, y, x + (i - 3) * 8, y - 90 - (i % 3) * 20, 5, 1.5, i % 2 ? '#a98a5a' : '#bb9c68'); }
    fg += [[300, 860, 130], [760, 1010, 60], [1780, 900, 50]].map(a => rwShadow(...a)).join('');
    s += STYLE.paint(fg, 'soft') + vigOver();
    return s;
  };
  // o: ravens (default true), ravenC [cx,cy] (the wheel's centre), dust
  RW.e5DroughtLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 5; i++) { const y = 600 + i * 14, ph = t * (1.3 + i * .35) + i * 2.1; let d = `M${1000 + i * 30} ${y}`; for (let x = 1000 + i * 30; x <= 1700 - i * 40; x += 40) d += `Q${x + 20} ${f1(y + Math.sin(ph + x * .03) * 3)} ${x + 40} ${y}`; s += strokeP(d, '#fff4dc', 3, 'opacity=".28"'); }
    for (let i = 0; i < 12; i++) { const sp = 14 + hash(i) * 26, x = ((hash(i * 3.1) * 2100 + t * sp) % 2100) - 90, y = 720 + hash(i * 7.7) * 340 + Math.sin(t * .8 + i) * 12; s += circ(x, y, 1.8 + hash(i * 1.3) * 3, '#fff6e0', `opacity="${f2(.22 + .14 * Math.sin(t + i))}"`); }
    if (o.ravens !== false) { const [cx, cy] = o.ravenC || RW.e5FOCUS.drought.ravens; for (let i = 0; i < 2; i++) { const a = t * .5 + i * Math.PI, x = cx + Math.cos(a) * 260, y = cy + Math.sin(a) * 70, dir = Math.sin(a) > 0 ? -1 : 1, k = .9 + Math.sin(a) * .15; s += rwShadow(x - 40, 960, 30, .1) + raven(x, y, k, t * 1.6 + i * .5, dir); } }
    return s;
  };

  // ═══ 2. AT THE TOWN GATE (r10/r11): the gate's stone arch on the left, a bundle of dry sticks tied with twine on the
  // ground, and beyond, a humble open doorway with warm light inside and a sparrow on the window sill. ═══
  RW.e5Gate = () => {
    let s = `<defs><linearGradient id="rwe5Sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6cfae"/><stop offset=".6" stop-color="#f2d9b0"/><stop offset="1" stop-color="#f6e0b8"/></linearGradient>${vig('#6a3c22', .36)}</defs>`;
    let sky = `<rect width="1920" height="800" fill="url(#rwe5Sky2)"/>` + `<circle cx="1700" cy="260" r="260" fill="url(#stGlow)" opacity=".6"/>`;
    s += STYLE.paint(sky, 'soft');
    let land = '';
    // the street: packed earth, a worn path toward the door, sand along the walls
    const st = 'M-40 760H1960V1100H-40Z';
    land += fill(st, '#d8bd8e') + pat(st, 'seeds', 'd', .08) + fill('M800 1100C900 960 1100 880 1290 860L1340 866C1180 900 1020 980 960 1100Z', '#e6d0a4', 'opacity=".8"');
    // the house beyond: whitewashed mud brick, a flat roof with a parapet, the open doorway glowing
    const wall = 'M940 860V380H1960V860Z';
    land += fill(wall, '#eadcc2') + pat(wall, 'brick', 'd', .07) + fill('M940 380V350H1960V380Z', '#ddcaa8') + fill(rect(940, 380, 1020, 16), '#cdb894', 'opacity=".6"');
    land += rwWedge(1000, 352, 1000, 300, 10, 8, PAL.wood) + rwWedge(1200, 352, 1200, 310, 10, 8, PAL.wood);
    const door = 'M1190 860V500Q1290 430 1390 500V860Z';
    land += fill('M1170 866V496Q1290 410 1410 496V866Z', '#c9b08a') + fill(door, '#f6c877') + clipG(door, `<ellipse cx="1290" cy="720" rx="180" ry="260" fill="#fbe1a4"/>` + fill('M1190 860L1250 700H1340L1390 860Z', '#efbd6c', 'opacity=".6"') + fill('M1300 560h40v90h-40Z', '#e2a75c', 'opacity=".5"'));
    land += fill('M1390 860L1620 1060H1120L1190 860Z', '#f9dca0', 'opacity=".45"');
    // the small window with its sill (the sparrow's perch; in the Live layer)
    land += fill('M1490 560V470H1610V560Z', '#7a5a40') + fill('M1500 552V478H1600V552Z', '#f3c27a') + strokeP('M1550 478V552', '#7a5a40', 6) + fill(rect(1478, 556, 144, 14), '#b7986e') + fill(rect(1478, 556, 144, 4), '#d4b88c');
    // a water jar by the door, a potted herb
    land += fill('M1440 860C1420 820 1424 780 1450 760H1490C1516 780 1520 820 1500 860Z', PAL.coral) + fill('M1474 860V760H1490C1516 780 1520 820 1500 860Z', PAL.coralDk) + fill(rect(1448, 748, 44, 12), PAL.coralDk);
    land += fill('M1660 860L1650 820H1720L1710 860Z', PAL.coralDk) + GEO.tuft(1684, 820, 1.1, { col: PAL.sageDk, seed: 4, n: 6 });
    // the town gate: a heavy stone arch framing the left, the road out through it to the dry hills
    const gate = 'M-40 1100V80H760V1100H620V560Q620 340 390 320Q160 340 160 560V1100Z';
    land += clipG('M160 1100V560Q160 340 390 320Q620 340 620 560V1100Z', fill(rect(150, 300, 480, 800), '#f1ddb4') + fill('M150 700C300 680 480 684 630 700V1100H150Z', '#d6b57e') + fill('M300 1100C340 900 380 760 400 700H440C440 760 480 900 540 1100Z', '#ecd6a8'));
    land += fill(gate, '#cdb896') + pat(gate, 'brick', 'd', .16) + clipFill(gate, 'M560 0H800V1100H560Z', '#b59e7c', .8) + clipFill(gate, 'M-40 0H140V1100H-40Z', '#dcc8a6', .6);
    let vs = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (1 - i / 8), x0 = 390 + Math.cos(a) * 230, y0 = 560 - Math.sin(a) * 240 + (i === 0 || i === 8 ? 0 : 0), x1 = 390 + Math.cos(a) * 300, y1 = 560 - Math.sin(a) * 310; vs += `M${P2(x0, y0)}L${P2(x1, y1)}`; }
    land += strokeP(vs, '#a89070', 5);
    s += STYLE.paint(land, 'paint');
    // the bundle of dry sticks, tied with twine, lying in the street
    let fg = rwShadow(560, 990, 380, .28);
    const rs = RR(33);
    for (let i = 0; i < 13; i++) { const y = 930 + (i % 4) * 11 + rs() * 8, x0 = 360 + rs() * 30, x1 = 860 + rs() * 40, c = ['#8a6a4a', '#9c7a54', '#7a5a3e', '#a8865c'][i % 4]; fg += rwWedge(x0, y + 26, x1, y - 22, 15, 9, c) + rwWedge(x0, y + 22, x1, y - 26, 4, 2.4, lit(c, .2)); if (i % 3 === 0) fg += rwWedge(x1 - 40, y - 14, x1 - 10, y - 44, 4, 2, c); }
    fg += strokeP('M540 890Q556 934 536 984M700 874Q716 918 698 966', '#e2cfa4', 8) + strokeP('M536 984q-16 12 -36 8M698 966q12 14 30 12', '#e2cfa4', 4);
    fg += [[1684, 862, 40], [1470, 862, 50]].map(a => rwShadow(...a)).join('');
    s += STYLE.paint(fg, 'soft') + vigOver();
    return s;
  };
  // Live: warm light breathing in the doorway, dust in the door's light, the sparrow on the sill (hops and pecks)
  RW.e5GateLive = (t, o = {}) => {
    let s = `<ellipse cx="1290" cy="700" rx="260" ry="320" fill="url(#stGlow)" opacity="${f2(.32 + .08 * Math.sin(t * 1.3))}"/>`;
    for (let i = 0; i < 10; i++) { const ph = (t * .08 + hash(i)) % 1, x = 1210 + hash(i * 3) * 160 + Math.sin(t + i) * 10, y = 820 - ph * 300; s += circ(x, y, 2 + hash(i * 5) * 2, '#fff3cf', `opacity="${f2(Math.sin(ph * Math.PI) * .6)}"`); }
    if (o.sparrow !== false) { const hop = (t % 3) < .3 ? Math.sin((t % 3) / .3 * Math.PI) * 10 : 0, peck = (t % 2.2) > 1.7; s += sparrow(1530 + Math.floor(t / 3) % 2 * 20, 552 - hop, 1.05, { peck }); }
    return s;
  };

  // ═══ 3 + 4. THE WIDOW'S HOUSE (shared interior): mud-brick walls, a niche with a lamp, the hearth, the flour barrel ═══
  function houseShell(light) {
    const night = light === 'lamp', W = night ? '#b48c68' : '#dbc3a0', Wd = dk(W, .18);
    let s = fill(rect(0, 0, 1920, 1080), W) + pat(rect(0, 0, 1920, 1080), 'brick', 'd', .08) + fill('M0 90H1920V160H0Z', dk(W, .1), 'opacity=".5"');
    s += fill(rect(0, 0, 1920, 90), dk(W, .25)) + [200, 640, 1080, 1520].map(x => fill(rect(x, 0, 60, 96), dk(W, .35)) + fill(rect(x, 0, 18, 96), dk(W, .25))).join('');
    const fl = 'M0 860H1920V1080H0Z';
    s += fill(fl, night ? '#8e6e52' : '#c9a97c') + pat(fl, 'seeds', 'd', .1) + fill(rect(0, 850, 1920, 14), Wd);
    // the hearth: a raised clay platform on the right with a fire pit and a flat baking stone
    const hb = 'M1240 880V800Q1240 780 1260 780H1700Q1720 780 1720 800V880Z';
    s += fill(hb, night ? '#9a7056' : '#c49a74') + clipFill(hb, 'M1560 760H1740V900H1560Z', dk(night ? '#9a7056' : '#c49a74', .16)) + fill(ellD(1480, 782, 200, 18), night ? '#7a5640' : '#a97e5a');
    s += fill(ellD(1440, 780, 96, 14), '#4a3428') + fill(ellD(1440, 776, 70, 9), night ? '#e8884a' : '#8a6a52') + fill(ellD(1620, 776, 70, 12), '#8d8278') + lune(1620, 776, 70, 12, 180, 360, '#a89c90');
    // a wall niche for the lamp (with a shelf of two little jars)
    s += fill('M1160 520V400Q1250 330 1340 400V520Z', dk(W, .3)) + fill(rect(1150, 516, 200, 14), dk(W, .12));
    return s;
  }
  // the clay flour barrel (a tall jar): base centre x,y; k scale; open shows the inside from above (a handful of flour
  // far down in the dark); lid 0..1 (lid lifted off toward the upper left, as in the mornings)
  function barrelV(x, y, k, o = {}) {
    const c = '#c48a5c', cd = dk(c, .2), cl = lit(c, .14);
    const body = 'M-96 0C-150 -70 -168 -230 -112 -318Q-90 -344 -104 -360H104Q90 -344 112 -318C168 -230 150 -70 96 0Z';
    let g = rwShadow(0, 0, 200, .3) + fill(body, c) + clipG(body, fill('M20 -400C80 -300 90 -100 60 20H200V-400Z', cd) + fill('M-200 -400H-70C-110 -300 -110 -120 -90 20H-200Z', cl)) + pat(body, 'hstripes', 'd', .06);
    g += strokeP('M-140 -120Q0 -96 140 -120M-150 -226Q0 -200 150 -226', PAL.verm, 5, 'opacity=".35"') + strokeP('M-146 -176Q-120 -186 -100 -176Q-80 -166 -60 -176Q-40 -186 -20 -176Q0 -166 20 -176Q40 -186 60 -176Q80 -166 100 -176Q120 -186 146 -176', dk(c, .3), 3, 'opacity=".4"');
    g += fill(ellD(0, -360, 116, 30), dk(c, .08)) + fill(ellD(0, -362, 104, 24), '#3a2418');
    if (o.handful) g += clipG(ellD(0, -362, 104, 24), fill(ellD(-6, -350, 40, 9), '#efe2c4') + fill(ellD(-10, -353, 22, 5), '#fbf2de'));
    g += fill(`M-118 -360Q0 -394 118 -360Q0 -382 -118 -360Z`, lit(c, .22));
    const lid = clamp(o.lid || 0);
    if (o.lidOn !== false) { const lx = -lid * 120, ly = -lid * 150, lr = -lid * 30; g += Gt(lx, ly, 1, lr, fill(ellD(0, -370, 122, 28), PAL.wood) + fill(ellD(0, -378, 118, 22), PAL.woodLit) + fill(rect(-18, -412, 36, 34), PAL.woodDk) + fill(ellD(0, -412, 18, 6), PAL.wood)); }
    if (o.full && lid > .2) g += clipG(ellD(0, -362, 104, 24), fill(ellD(0, -366, 100, 20), '#f3e6c8') + fill(ellD(-14, -372, 60, 10), '#fcf4e2'), '') + `<ellipse cx="0" cy="-380" rx="${f1(150 * lid)}" ry="${f1(60 * lid)}" fill="url(#stGlow)" opacity="${f2(lid * .8)}"/>`;
    return Gt(x, y, k, 0, g);
  }
  // the little oil jar (cruse), base centre; tip (deg) tilts it (its spout at the upper right)
  function cruseV(x, y, k, tip = 0, glint = 0) {
    const c = '#8e5a3c';
    let g = rwShadow(0, 0, 50, .3) + fill('M-34 0C-46 -30 -40 -60 -16 -70V-86H16V-70C40 -60 46 -30 34 0Z', c) + fill('M6 0V-86H16V-70C40 -60 46 -30 34 0Z', dk(c, .2)) + fill('M14 -80Q40 -88 48 -76Q36 -74 16 -70Z', c) + fill(rect(-20, -92, 40, 8), dk(c, .1)) + strokeP('M-30 -40Q0 -30 30 -40', PAL.ochre, 3, 'opacity=".6"');
    if (glint) g += star4(44, -78, 12 * glint, '#fff3cf', glint) + circ(48, -72, 4, PAL.goldLit, `opacity="${f2(glint)}"`);
    return Gt(x, y, k, tip, g);
  }
  // a clay bowl, base centre (w 200 at k 1); fillK 0..1 (flour in it)
  function bowlV(x, y, k, fillK = 0) {
    const c = '#b87a52';
    let g = rwShadow(0, 0, 130, .28) + fill('M-100 -60Q-96 0 0 4Q96 0 100 -60Z', c) + fill('M20 4Q96 0 100 -60H40Q44 -20 20 4Z', dk(c, .18)) + fill(ellD(0, -60, 100, 16), dk(c, .1)) + fill(ellD(0, -60, 88, 11), '#5a3a28');
    if (fillK > 0) g += clipG(ellD(0, -60, 88, 11), fill(ellD(0, lerp(-50, -62, fillK), 86 * Math.sqrt(fillK), 10), '#f1e4c4'));
    g += strokeP('M-96 -40Q0 -20 96 -40', PAL.ochre, 3, 'opacity=".5"');
    return Gt(x, y, k, 0, g);
  }
  // a small clay lamp, spout at the right; base centre
  function lampV(x, y, k) { const c = '#b8845c'; return Gt(x, y, k, 0, fill('M-40 0C-44 -20 -20 -30 0 -30C30 -30 50 -20 60 -24L62 -14C50 -8 40 0 -40 0Z', c) + fill('M0 -30C30 -30 50 -20 60 -24L62 -14C50 -8 40 0 0 0Z', dk(c, .18)) + fill(ellD(-6, -28, 14, 4), '#4a3020')); }
  // the three loaves on their table (base centre of the table top at x,y)
  function tableV(x, y, o = {}) {
    let g = fill('M-380 0H380V22H-380Z', PAL.wood) + fill('M-380 0H380V6H-380Z', PAL.woodLit) + rwWedge(-330, 20, -330, 150, 30, 26, PAL.woodDk) + rwWedge(330, 20, 330, 150, 30, 26, PAL.woodDk) + rwShadow(0, 150, 420, .22);
    [-240, 0, 240].forEach((dx, i) => { g += fill(ellD(dx, -6, 90, 14), '#d8c7a6') + fill(ellD(dx, -10, 78, 10), '#efe2c8'); if (o.loaves !== false) g += fill(`M${dx - 56} -12C${dx - 56} -56 ${dx + 56} -56 ${dx + 56} -12Z`, '#d49a58') + fill(`M${dx} -12C${dx + 30} -14 ${dx + 56} -20 ${dx + 56} -12Z`, '#b87c40') + clipFill(`M${dx - 56} -12C${dx - 56} -56 ${dx + 56} -56 ${dx + 56} -12Z`, `M${dx - 70} -70H${dx - 10}V0H${dx - 70}Z`, '#e8b878', .8) + strokeP(`M${dx - 24} -40q10 -8 20 0M${dx + 4} -42q10 -8 20 0`, '#a86c36', 3); });
    g += fill(ellD(120, -8, 30, 8), '#cfb690') + circ(112, -14, 6, '#8e6a4a') + circ(128, -14, 5, '#8e6a4a');
    return Gt(x, y, 1, 0, g);
  }

  // ═══ 3. THE LAST HANDFUL (r12/r13, r10 in the beat sheet): night; the barrel with a handful of flour at the bottom,
  // the tiny oil jar, the bowl, the hearth, the trembling lamp. Live: lamp flame and trembling light; sift 0..1 (flour
  // sifts through a sieve on the bowl); drop 0..1 (a drop of oil falls from the tipped jar); cake 0..1 (a small
  // round cake takes shape on the baking stone); embers. ═══
  RW.e5Hearth = () => {
    let s = `<defs>${vig('#2e1c14', .5)}</defs>`;
    let room = houseShell('lamp');
    room += Gt(470, 900, 1, 0, fill('M-20 0Q-24 -120 0 -124Q24 -120 20 0Z', PAL.woodDk)) + Gt(430, 860, 1, -8, fill(ellD(0, 0, 26, 110), PAL.wood) + fill(ellD(4, 0, 20, 104), PAL.woodLit) + fill(rect(-8, -40, 16, 30), PAL.woodDk)) + barrelV(640, 900, 1, { handful: true, lidOn: false });
    room += bowlV(1060, 880, 1) + lampV(1250, 516, 1.2);
    // the sieve resting on the bowl's rim, tipped a little
    room += Gt(1060, 812, 1, -6, fill(ellD(0, 0, 84, 14), '#b89a6c') + fill(ellD(0, -2, 76, 10), '#d9c4a0') + pat(ellD(0, -2, 76, 10), 'grid', 'd', .3));
    s += STYLE.paint(room, 'paint');
    // the cruse, tipped toward the bowl (its drop in the Live layer)
    s += cruseV(900, 880, 1, 0);
    // night shadow over the room, lamp-lit from the niche
    s += `<rect width="1920" height="1080" fill="#3a2418" opacity=".22"/>` + vigOver();
    return s;
  };
  RW.e5HearthLive = (t, o = {}) => {
    const tr = o.tremble ?? 1, fl = 1 + Math.sin(t * 17) * .06 * tr + Math.sin(t * 29) * .04 * tr;
    let s = `<circle cx="1320" cy="480" r="${f1(620 * fl)}" fill="url(#stGlow)" opacity="${f2((.75 + Math.sin(t * 11) * .08 * tr))}"/>`;
    s += `<rect width="1920" height="1080" fill="#2a1a18" opacity="${f2(.08 + Math.max(0, Math.sin(t * 7) * .06 * tr))}"/>`;
    s += GEO.flame(1322, 484, .42 * fl, { t: t * (1 + tr) });
    // embers in the hearth
    for (let i = 0; i < 6; i++) { const a = .5 + .5 * Math.sin(t * 3 + i * 1.7); s += circ(1400 + i * 14, 776 + (i % 2) * 3, 3, '#ffb060', `opacity="${f2(a)}"`); }
    if (o.sift) { const k = clamp(o.sift); for (let i = 0; i < 16; i++) { const ph = (t * .9 + i / 16) % 1; s += circ(1030 + hash(i) * 60, 816 + ph * 40, 2.2, '#f7eedb', `opacity="${f2(Math.sin(ph * Math.PI) * Math.min(1, k * 4) * (k < 1 ? 1 : 0))}"`); } s += clipG(ellD(1060, 820, 88, 11), fill(ellD(1060, lerp(830, 818, k), 80 * Math.sqrt(k), 9), '#f1e4c4')); }
    if (o.drop !== undefined) { const k = clamp(o.drop), y = lerp(794, 830, Ease.in(clamp((k - .4) / .6))), r = k < .4 ? 3 + k * 8 : 6; if (k < 1) s += fill(`M948 ${f1(y - r * 1.6)}Q${f1(948 + r)} ${f1(y)} 948 ${f1(y + r)}Q${f1(948 - r)} ${f1(y)} 948 ${f1(y - r * 1.6)}Z`, PAL.goldLit) + circ(946, y, r * .35, '#fff3cf'); }
    if (o.cake) { const k = clamp(o.cake), c = mx('#efe2c4', '#d9a25a', k); s += fill(ellD(1620, 770, 46 * (.6 + .4 * k), 11 * (.6 + .4 * k)), c) + lune(1620, 770, 46 * (.6 + .4 * k), 11 * (.6 + .4 * k), 0, 180, dk(c, .14)) + (k > .6 ? `<ellipse cx="1620" cy="740" rx="60" ry="40" fill="url(#stGlow)" opacity="${f2((k - .6) * 1.5)}"/>` : ''); for (let i = 0; i < 3 && k > .5; i++) { const ph = (t * .4 + i / 3) % 1; s += strokeP(`M${1604 + i * 16} ${f1(754 - ph * 60)}q8 -10 0 -20`, '#fff6e6', 3, `opacity="${f2(Math.sin(ph * Math.PI) * .6)}"`); } }
    return s;
  };

  // ═══ 4. MORNING AFTER MORNING (r14): the table set for three with three steaming loaves; the window's sunrise after
  // sunrise; the barrel lid lifting on a handful more; the oil jar never dry; the sparrow on the sill with crumbs.
  // Live: day (a running count of mornings: the sun rises in the window once per unit), lid 0..1, steam, crumbs. ═══
  RW.e5Table = () => {
    let s = `<defs>${vig('#6a3c22', .3)}</defs>`;
    let room = houseShell('morning');
    // the window: a deep opening in the wall, its sill (the sparrow's) and the sky (live) behind
    room += fill('M1250 540V230Q1410 130 1570 230V540Z', '#8d6e52') + fill(rect(1232, 536, 356, 22), '#b7986e') + fill(rect(1232, 536, 356, 6), '#d4b88c');
    room += tableV(980, 700) + barrelV(380, 900, .92, { handful: false, lidOn: false }) + cruseV(610, 880, .9, 0);
    s += STYLE.paint(room, 'paint');
    // a wash of morning light from the window across the floor
    s += fill('M1250 540L1570 540L1900 1080H900Z', '#fff0c8', 'opacity=".16"') + vigOver();
    return s;
  };
  E5.e5TableWindow = 'M1260 536V236Q1410 146 1560 236V536Z';
  RW.e5TableLive = (t, o = {}) => {
    const day = o.day ?? t * .25, ph = ((day % 1) + 1) % 1, W = E5.e5TableWindow;
    const skyC = mx('#e9b48e', '#d8e6e0', clamp(ph * 1.6)), sunY = lerp(560, 300, Ease.out(ph));
    let s = clipG(W, fill(rect(1250, 130, 330, 420), skyC) + `<circle cx="1440" cy="${f1(sunY)}" r="150" fill="url(#stGlow)" opacity=".9"/>` + circ(1440, sunY, 40, '#f8d488') + fill('M1250 470C1340 450 1460 456 1580 470V550H1250Z', '#a9b48a') + fill('M1250 500C1360 486 1470 490 1580 500V550H1250Z', '#8e9c72'));
    s += strokeP('M1410 192V536', '#8d6e52', 10);
    // the barrel lid lifting on a handful more (the lid rises toward the upper left), and the oil jar's glint
    s += barrelV(380, 900, .92, { lid: o.lid ?? (.5 + .5 * Math.sin(t * 1.2)), full: true }).replace(/<ellipse cx="[\d.]+" cy="[\d.]+" rx="[\d.]+" ry="[\d.]+" fill="url\(#stShadow\)"[^>]*>/, '');
    s += star4(652, 800, 14 * (.5 + .5 * Math.sin(t * 2.4)), '#fff3cf', .5 + .5 * Math.sin(t * 2.4));
    // steam from the three loaves
    [-240, 0, 240].forEach((dx, i) => { for (let k = 0; k < 2; k++) { const p = (t * .35 + i * .3 + k * .5) % 1; s += strokeP(`M${980 + dx - 10 + k * 20} ${f1(650 - p * 120)}q14 -16 0 -32q-14 -16 0 -32`, '#fff8ec', 5, `opacity="${f2(Math.sin(p * Math.PI) * .55)}"`); } });
    // the sparrow on the sill, pecking at crumbs
    const peck = (t % 1.6) > 1.1;
    s += circ(1470, 534, 3, '#d9b06e') + circ(1486, 532, 2.6, '#d9b06e') + circ(1500, 535, 2.4, '#d9b06e') + sparrow(1520, 530, 1.05, { peck });
    return s;
  };

  // ═══ the hair-thin ring: an overlay on RW.bark (after it): a fine gold line along one ring between the bands,
  // traced in by p 0..1 (Grandpa's finger follows it), with a soft glow. ═══
  RW.e5ThinRing = (t, p = 1) => {
    const cx = 1040, cy = 528, rx = 334, ry = 388, L = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const k = clamp(p), d = `M${cx - rx} ${cy}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0`;
    let s = `<path d="${d}" fill="none" stroke="#f6d67e" stroke-width="16" opacity="${f2(.25 * k)}" stroke-dasharray="${f1(L * k)} ${f1(L)}"/>`;
    s += `<path d="${d}" fill="none" stroke="#fff3cf" stroke-width="3" opacity="${f2(.6 + .3 * Math.sin(t * 3))}" stroke-dasharray="${f1(L * k)} ${f1(L)}"/>`;
    if (k > 0 && k < 1) { const a = Math.PI + k * Math.PI * 2; s += `<circle cx="${f1(cx + Math.cos(a) * rx)}" cy="${f1(cy + Math.sin(a) * ry)}" r="40" fill="url(#stGlow)"/>`; }
    return s;
  };
})();
