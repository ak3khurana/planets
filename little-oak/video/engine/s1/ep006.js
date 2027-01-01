// s1/ep006.js: new art for Episode 6, "Opportunity Cost: The Hidden Price Tag" (art style 2 only). API at the top.
'use strict';
/* API-BEGIN
   EPISODE 6 ART (style 2 only; this file only DEFINES things). All world coordinates assume the default camera
   [960,540,1] framing x 0..1920, y 0..1080. "Live" functions return SVG strings for one frame. Plates are defined in
   ep006/shots_a.js (names and k below). New names carry a 6 / e6 / E6 suffix, except CH.cricket, PROP.ghostPriceTag
   and ICON.ghostTag / cost / benefit (checked unused elsewhere); nothing defined elsewhere is redefined.

   SETS.e6 = E6 = { BOX, TOD, at, ... }
   ── BENNY'S BERRY-ADE STAND (recurring: Ep6 day / late afternoon / sunset; Ep8-Ep10 reuse all three) ──
     The corner at the edge of the square: the last paving, the meadow sloping to Willow Creek, the willow, the bench.
     E6.TOD {day, aft, sunset}: sky stops (day = the show's shared clean stops), haze, tint (evenings warm gold and
       rose, tint k <= .2, never sepia), sun, water, light. Every stand function takes o.time 'day'|'aft'|'sunset'.
     Layer order (plates suffixed '' / '_aft' / '_sun'):
       e6_stand_back*   E6.standBack(o)   box E6.BOX.stand (= {x:-400,y:-200,w:3200,h:1500}), parallax .45, k .8: sky,
                                         sun, clouds, far hills, the town's roofs, the Old Oak small on its hill
       e6_stand*        E6.standMid(o)    box E6.BOX.stand, parallax 1, k 1.2: paving (meander kerb y 818), meadow,
                                         Willow Creek, the willow (trunk base [1790,846]), reeds, lamp post, the bench.
                                         Alone it is the empty corner before the build (b16).
       e6_stand_rear*   E6.standRear(o)   box E6.BOX.standRear {x:560,y:520,w:680,h:480}, k 1.3: back posts, top beam
                                         y 586, the back shelf (top y 716), a low lattice
       E6.standShelf(t,{jars, jarCols})   live: n syrup jars on the back shelf (Ep8)
       [the stall-keeper: CH.benny at E6.at.stand.benny, behind the counter; the front panel hides his feet]
       e6_stand_front*  E6.standFront(o)  box E6.BOX.standFront {x:540,y:380,w:780,h:650}, k 1.3: front panel
                                         626..1174 x 846..994 (berry sprig), counter slab y 822..846, front posts, the
                                         plum/cream striped awning with its scalloped valance, the blank header board
                                         680..1120 x 424..500, the shingle bracket (right post), the OPEN-sign nail
                                         (626,686)
       E6.standLive(t,o)  after the front (and after the keeper): o.time; o.sign 0..1 (header lettering painted
                          in; default 1); o.shingle false, o.swing deg (3; sunset 6); o.open 'open'|'closed'|
                          'soldout'|false, o.openFrom, o.flip 0..1; o.machine {PROP.squeezeOMatic6 options
                          minus x/y/s} | false; o.bell {ring, press} | false; o.till {n, drop} | false;
                          o.cups n (stack; 0 hides); o.cupsOut [{x, fill, straw}]; o.honey (a jar at x 1200);
                          o.counterJars n (Ep8); o.cloth {x, p} (Sammy's wiping cloth)
       customers in front of everything (E6.at.stand.customer / customer2)
     E6.standBuild(t,{build 0..1})  the build montage: draw INSTEAD of the rear/front plates (over e6_stand): the stand
                          rises from the ground up behind a sawdust edge, the loose boards shrink away
     E6.duskOver(k,{glow:[x,y]})  a warm rose-to-gold wash over BOX_IN for an interior at dusk (e05: the library)
     E6.at.stand: counter 830, ground 1000, grass 990; benny [880,928,.9] (x, feet y, s), bennyLever [880,928,.9]
                  (= benny; pose 'lever' with o.knob from PROP.squeezeOMatic6.knob, made rig-local);
                  customer [440,1010,.9], customer2 [300,1016,.88]; machine [1060,830,.8], bell [690,830], till
                  [770,830], cups [1130,830], basket [1215,990], jars [[700,712],[760,712],[1040,712],[1100,712]];
                  sign [900,474], shingle [1290,622], openSign [629,706]; bench {x0:1255,x1:1515,seat:900,mid:1385};
                  willow [1790,846], creek [1700,840]; cams {wide [960,560,1], counter [900,760,1.7], machine
                  [1060,740,2.2], till [780,790,2.6], bench [1385,820,1.8], sign [900,520,2.2]}
   ── THE STAND'S PROPS (origins base centre unless noted; o.x, o.y, o.s, o.rot throughout) ──
     PROP.squeezeOMatic6(o)  Benny's machine, ~250 x 270 (funnel top y -250, wheel (104,-110) r 46, lever pivot
                          (-74,-110), spout (0,-58)). o: t, lever 0..1 (0 up and back, 1 pulled down-left), whir 0..1,
                          berries 0..1, juice 0..1, cup, cupFill 0..1, pour 0..1, squirt {p, tx, ty} (an arc to a
                          rig-local target), build 0..1 (base, uprights, press, funnel, wheel, lever in turn), gold
                          (the dream), sign, f -1, wheelA.
                          PROP.squeezeOMatic6.knob(o) -> world [x,y] of the lever knob (for a hand).
     PROP.acornCup6({fill 0..1, straw, gold, tilt}) 44 x 40     PROP.cupStack6({n}) nested upside-down cups
     PROP.tillJar6({n, drop 0..1, label, t})  70 x 100; the tag reads TILL: n (n+1 once drop reaches 1)
     PROP.openSign6({state 'open'|'closed'|'soldout', from, flip 0..1, swing, t})  origin = the nail
     PROP.standBell6({ring (s since struck), press})   PROP.berryBasket6({full, handle, cloth})  110 x 80
     PROP.honeyJar6({label})  PROP.syrupJar6({col})  PROP.berrySign6({paint 0..1, text}) (world coords by default)
     PROP.coinShingle6({t, swing})  origin = the bracket hook
     The kit (Felix's "Get Rich Quick" kit): PROP.smileyPebble6, PROP.luckyVisor6({on}), PROP.guidebook6({open,
                          page 'step1'|'blank', flip})
     Build montage: PROP.saw6({stroke}), PROP.paintPot6({brush, col}), PROP.brush6({col}) (origin the ferrule),
                          PROP.scrapWood6; Ep3's PROP.hammer and PROP.boards are reused as they are.
     PROP.ghostSheet6({heap 0..1, eyes, t})  the bedsheet costume alone (hanging: origin its top centre)
   ── THE GHOST PRICE TAG (the series' new signature) ──
     PROP.ghostPriceTag(o)  translucent, glowing, a dripping hem and a friendly face; silly, never scary. Origin: the
                          tag centre, 300 x 150 at s 1. o: t, p 0..1 (fades in while RISING 60*s px INTO place: at p 1
                          it sits at y), turn 0..1 (0 face, 1 text side), text [1-3 lines] (the back), oo 0..1 (the
                          "Ooooooo" writes on; 0 hides), faint 0..1, glow (1), string (true), mood 'oo'|'smile'|'wink'
     PROP.priceTag6({turn, front '5 COINS', back 'PRICELESS', t})  the title card's paper tag (back: plum card, gold)
     ICON.ghostTag(s), ICON.cost(s), ICON.benefit(s)  ±50 px icons for FX.vocab
   ── MEMORY AND COMPARISON PICTURES ──
     PROP.seedPacket6, PROP.costume6, PROP.balance6({tip -1..1, left, right (SVG on each pan), t})
     E6.memoryFrame({x,y,s,w,h,p,inner,t})  the golden flashback frame (inner in frame coords, centred 0,0)
     E6.dreamBubble({x,y,s,p,tail:[dx,dy],t}) the golden Squeeze-o-Matic dream (a16); E6.twoRoads({p,labels,hl})
     E6.rewindCard({p,t,label,label2})  THIS MORNING, the clock spinning back (c03; centre 960,540 by default)
     PROP.berryPlan6({unfold, items 0..3, sums 0..1, glow})  Path B's plan on Ep3's PROP.blueprint (IDEA #9)
   ── THE SEED LAB (plates lab_back + lab_bench, k 1.35) ──
     E6.labTable(t,o)  the slate game board on the bench (top y 760): chalk paths forking, the wooden Benny peg
                       (Ep5's PROP.pegFigure), the mini kit at path A's end, the little stand model at B's, 5 COINS
                       tags. o.p 0..1 (paths draw in), o.peg {x,y,s,wob,who}, o.tags 0..1, o.kit / o.stand false,
                       o.hl 'A'|'B'
     E6.at.lab: board {x0:380,x1:1140,top:586,bottom:766}, stem [760,752], fork [760,694], A [548,622],
                B [972,622], tagA [616,598], tagB [1040,598], ghostFrom [972,560] (the ghost tag rises here),
                cam [760,660,1.9]
     E6.labDim(k, at, r)  the lights dim but a soft pool (s07)
     E6.pathBoard(t,{p 0..1, hl, board})  the lab chalkboard on the wall (slate 1200..1800 x 190..570, frame
                       1180..1820 x 170..590) with PATH A / PATH B written in four chalk beats (s17); board false =
                       chalk only
   ── THE OWL'S DEEP DIVE (plates lib_back + lib_desk, k 1.3) ── thinkers appear only as books, quills, dates
     E6.brokenWindow({ball, crack, pane, coins, ghosts, t})  Bastiat's window, 800 x 560: a stray ball and a cracked
                       pane, no figures; ghosts = the shoes and the book not bought, each with a ghost tag
     PROP.shoes6({ghost}), PROP.oldBook6({title, col, open, quill, ghost}), PROP.lunchTray6({tag, tagText, turn, t}),
     PROP.leafPhone6({tap, tag, turn, t}) ('FREE' app; its tag reads TIME / ATTENTION / DATA)
     E6.waggleAt(u) -> {x,y,rot,waggle} desk-local (Bea's waggle dance, o13; add the desk spot)
     PROP.bookFall6({p, thumb, t})  the book lands flat (at p .7); thumb 0..1 = the bee's thumbs-up from under it
   ── SEED RECAP (plate recap) ── PROP.specsAcorn6({lit, glint}): an acorn in reading glasses (origin: centre)
   ── MOTION PATHS ── E6.coinFlip(u, from, to) -> {x,y,spin,s} (b30); E6.blowLeaf(u) -> {x,y,rot} (b21)
   ── NEXT TIME (Ep7 glimpses) ── PROP.barrel6, PROP.acornCap6({coins, drop}), PROP.fundSign6,
     PROP.threeJars6({glow, t})
   ── CHARACTERS (opt-ins: with none of its options set, each wrapper returns the recurring rig untouched) ──
     CH.cricket({x,y,s,f,t,chirp 0..1,blink,look,mood 'happy'|'shy'})  NEW, silent: a small green field cricket,
               ~110 x 70
     CH.benny  o.handN / o.handF [x,y] rig-local hands (shoulders (30,-138) / (-26,-138)); o.holdN / o.holdF SVG at the
               hand; poses pouch (o.shake, o.moth), blueprint (o.plan = berryPlan6 options), lever (o.knob [x,y]),
               hammer (o.p), saw (o.p), coinUp (o.coinSpin), flip, catch, fingers (o.n 1..5), cups (o.cups), lean;
               o.coinEyes, o.lids, o.dreamy, o.wilt, o.sweat (all 0..1). Skipped (base rig) when o.flour or o._g is
               set.
     CH.felix  o.sweat, o.shudder, o.tailA (deg; + sweeps it over his back), o.visors (two Lucky Visors; forces 'shrug')
     CH.sammy  o.sheet 0..1 + o.slip 0..1 (the ghost costume, fitted to the slim sparrow: legs and tail tip show),
               o.cape 0..1 (knotted at the neck; streams when flying), o.squirt 0..1 (purple berry-ade), o.lick 0..1
     CH.hazel  pose 'paint' (o.stroke phase, o.reach [x,y] brush tip)
     CH.grandpa o.peer 0..1 (looks over his spectacles)      CH.owl  o.sheet 0..1, o.sheetOff 0..1 (whipped off)
     Reused as they are: CH.turnip (o.hold: a straw cup to sip, the basket, a coin), CH.barnaby (chars_d.js, style 2;
               poses idle/point/shrug/wave/gnaw), Ep5's extras.
   ── THE RING WINDOW: MOSES' CHOICE, OBJECTS ONLY (no figure is ever drawn; the narration carries him) ──
     Plates BOX_RW, k 2.0: rw_e6palace RW.e6Palace() + RW.e6PalaceLive(t,{curtains, glint, cat}) (r02-r05: the Nile
       palace, two empty thrones, the golden cup, the banquet, the royal cat asleep); rw_e6brick RW.e6Brick() +
       RW.e6BrickLive(t,{steps, dust, ear}) (r06-r09: brick rows, straw, baskets, a laden donkey, footprints that stop);
       rw_e6ledge RW.e6Ledge() + RW.e6LedgeLive(t,{set, ring, clink}) (r10: the cup set down, the seal ring beside it);
       rw_e6gate RW.e6Gate() + RW.e6GateLive(t,{steps, warm}) (r10-r12: footprints out through the gate to the tents);
       rw_illum RW.illuminated() + RW.illuminatedText({text, ref, p, hl}) (the verse page).
     RW.e6Scar(t, p, {glow}) the dark scar in the rings, over plate bark (r01; ring centre (1040,528)).
     RW.e6FOCUS {palace, brick, ledge, gate}: named push-in points (cup, thrones, table, cat, nile, ..., gate, tents).
API-END */
if (STYLE_V2) (function () {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, lune = STYLE.lune, pat = STYLE.pat, eyeV = STYLE.eye, browV = STYLE.brow;
  const { rect, poly, split } = GEO;
  const RR = GEO.R, meander = GEO.meander, leaf = GEO.leaf;
  // ───────── small drawing kit (local) ─────────
  const P2 = (x, y) => f1(x) + ' ' + f1(y);
  const pts = a => a.map(p => P2(p[0], p[1])).join('L');
  const polyD = a => 'M' + pts(a) + 'Z';
  const fill = (d, c, ex) => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (x, y, r, c, ex) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ell = (x, y, rx, ry, c, ex) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const ellD = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
  const ln = (x1, y1, x2, y2, col, w, ex) => `<path d="M${P2(x1, y1)}L${P2(x2, y2)}" stroke="${col}" stroke-width="${w}" fill="none"${ex ? ' ' + ex : ''}/>`;
  const strokeP = (d, col, w, ex) => { if (ex) ex = ex.replace(/\s*fill="none"/, '').trim(); return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none"${ex ? ' ' + ex : ''}/>`; };
  const opq = (o, inner) => o >= .999 ? inner : (o <= .001 ? '' : `<g opacity="${f2(o)}">${inner}</g>`);
  // a disc / ellipse in planes: shade lune lower right, lit lune upper left
  const ball = (x, y, r, c, k1 = .17, k2 = .14) => circ(x, y, r, c) + lune(x, y, r, r, 315, 115, dk(c, k1)) + lune(x, y, r * .88, r * .88, 170, 262, lit(c, k2));
  const oval = (x, y, rx, ry, c, k1 = .17, k2 = .14) => ell(x, y, rx, ry, c) + lune(x, y, rx, ry, 315, 115, dk(c, k1)) + lune(x, y, rx * .9, ry * .9, 170, 262, lit(c, k2));
  const Gt = (x, y, s, rot, inner, ex) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const shadowV = (x, y, rx, ry, op = .5) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, op * 1.7))}"/>`;
  const star4 = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  function clipG(d, inner, ex = '') { const id = uid('e6c'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${ex}>${inner}</g>`; }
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
  const RB = (s, a, b) => a + (b - a) * hash(s);     // seeded value in a..b
  // a blunt band along a polyline, width w0 -> w1 (levers, legs, fingers)
  function band(p, w0, w1 = w0) {
    const n = p.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = lerp(w0, w1, i / (n - 1)) / 2; L.push([p[i][0] - dy * w, p[i][1] + dx * w]); R.push([p[i][0] + dy * w, p[i][1] - dx * w]); }
    return 'M' + pts(L) + 'L' + pts(R.reverse()) + 'Z';
  }

  /* ═════════════════════════════ SETS ═════════════════════════════ */
  const E6 = SETS.e6 = { BOX: {}, at: {} };
  const BOX_O = { x: -400, y: -200, w: 3200, h: 1500 };
  E6.BOX.stand = BOX_O;
  E6.BOX.standRear = { x: 560, y: 520, w: 680, h: 480 };
  E6.BOX.standFront = { x: 540, y: 380, w: 780, h: 650 };

  // ───────── time of day at the stand (Ep6 day / late afternoon / sunset; Ep8-10 reuse all three) ─────────
  // Day uses the show's shared clean stops; evenings stay warm gold and rose (never sepia): tint k <= .2
  const TOD6 = E6.TOD = {
    day: { sky: [[0, '#98c8df'], [.34, '#b9dcea'], [.6, '#e0ebe0'], [.72, '#f2e7ca'], [1, '#f1dfba']], haze: '#d3e6ea', tint: null, k: 0, sun: [330, 170, 46], water: '#8fc3c6', glint: PAL.milk, light: '#fff6dc', lop: .14, cloud: { col: PAL.milk, shade: '#e6e6da' } },
    aft: { sky: [[0, '#8fbfd8'], [.4, '#c4dce0'], [.62, '#f0e2c0'], [.78, '#f5d6a0'], [1, '#f2cf98']], haze: '#ecdcc0', tint: '#f0b878', k: .12, sun: [1560, 300, 52], water: '#a3c6c0', glint: '#fff0c8', light: '#ffe6b0', lop: .2, cloud: { col: '#fbf1dc', shade: '#f0d6b0' } },
    sunset: { sky: [[0, '#7f8fb4'], [.3, '#c99aa6'], [.5, '#eaa98c'], [.64, '#f3c387'], [.78, '#f6d39a'], [1, '#f0c890']], haze: '#eec4a0', tint: '#d8907a', k: .2, sun: [1640, 600, 66], water: '#c6acae', glint: '#ffe3b2', light: '#ffd49a', lop: .22, cloud: { col: '#f7dcc4', shade: '#e6b1a0' } },
  };
  const todOf = o => TOD6[(o && o.time) || 'day'] || TOD6.day;
  const tinter = D => D.tint ? (c => mx(c, D.tint, D.k)) : (c => c);
  const GRASS = '#8fb465', GRASS_N = '#9abd6c';

  // the weeping willow by Willow Creek, seen across the meadow from the stand (trunk base x,y; ~560 wide, 600 tall at s 1)
  function willow6(x, y, s, T) {
    const R = RR(61);
    const bark = T(PAL.bark), barkDk = T(PAL.barkDk);
    let g = '';
    const trunk = 'M-46 0C-30 -50 -34 -150 -22 -250C-14 -290 14 -292 24 -252C34 -150 30 -50 50 0Z';
    const br = [[[-6, -240], [-70, -330], [-170, -372], [-250, -350]], [[6, -246], [60, -340], [150, -380], [240, -356]], [[0, -250], [-10, -340], [20, -420]]];
    const cD = [T(GRASS), T('#7fa656'), T('#a9c97e'), T('#6f9550')];
    // back strands (shade), branches, trunk, front strands
    const strand = (x0, y0, L, sw, w, c) => fill(ribbon([[x0, y0], [x0 + sw * .3, y0 + L * .35], [x0 + sw * .8, y0 + L * .7], [x0 + sw, y0 + L]], w, .7, true), c);
    const dome = xx => -420 + Math.pow(xx / 270, 2) * 190;
    for (let i = 0; i < 30; i++) { const xx = -270 + i * 18.6 + R() * 8, L = 250 + R() * 110 - Math.abs(xx) * .2; g += strand(xx, dome(xx) + 10, L, 10 + R() * 14, 24, dk(cD[3], .06)); }
    br.forEach(p => g += fill(ribbon(p, 22, .5, true), bark));
    g += fill(trunk, bark) + split(trunk, 'M8 -320H90V10H12Z', barkDk) + pat(trunk, 'stripes', 'd', .12);
    g += fill('M-46 0C-60 -4 -80 0 -96 4L-40 6ZM50 0C64 -4 84 0 100 4L46 6Z', barkDk);
    for (let i = 0; i < 44; i++) { const xx = -280 + i * 13 + R() * 6, L = 230 + R() * 140 - Math.abs(xx) * .18, c = cD[i % 3]; g += strand(xx, dome(xx) - R() * 14, L, 8 + R() * 16, 18 + R() * 8, xx > 60 ? dk(c, .1) : c); }
    // the crown's top: lit on the upper left
    const cap = `M-280 ${f1(dome(-280) + 30)}C-220 -470 200 -480 290 ${f1(dome(290) + 30)}C150 -380 -150 -380 -280 ${f1(dome(-280) + 30)}Z`;
    g += fill(cap, cD[0]) + clipFill(cap, 'M-300 -520H0L-40 -300H-300Z', lit(cD[0], .1)) + clipFill(cap, 'M120 -520H320V-300H80Z', dk(cD[0], .12)) + pat(cap, 'scales', 'd', .07);
    return Gt(x, y, s, 0, g);
  }
  // a wooden bench (Ep8 sits on it). Origin: centre of the seat's front edge; seat 260 wide at s 1
  function bench6(x, y, s, T) {
    const w = T(PAL.wood), wl = T(PAL.woodLit), wd = T(PAL.woodDk);
    let g = shadowV(0, 62, 150, 12, .6);
    g += fill('M-112 0L-116 60H-102L-98 0ZM98 0L102 60H116L112 0Z', wd) + fill('M-100 -8L-104 -60H-92L-88 -8ZM88 -8L92 -60H104L100 -8Z', wd);
    g += fill('M-124 -58H124V-42H-124Z', wl) + fill('M-124 -46H124V-42H-124Z', w) + fill('M-124 -34H124V-20H-124Z', wl) + fill('M-124 -24H124V-20H-124Z', w);
    g += fill('M-132 -8H132L128 6H-128Z', wl) + fill('M-128 2H128L128 6H-128Z', wd) + fill('M-132 -8H132V-4H-132Z', lit(wl, .12));
    return Gt(x, y, s, 0, g);
  }
  // ── THE STAND, BACK (parallax .45, k .8): sky, sun, clouds, far hills, the town's roofs, the Old Oak on its hill ──
  E6.standBack = (o = {}) => {
    const D = todOf(o), T = tinter(D), F = (c, k) => mx(T(c), D.haze, k);
    let sky = skyRect(uid('e6sky'), -400, -200, 3200, 980, D.sky.map(([a, c]) => [a, c]), 7, 10, ['#ffffff', D.haze]);
    const [sx, sy, sr] = D.sun;
    sky += `<circle cx="${sx}" cy="${sy}" r="${f1(sr * 5)}" fill="url(#stGlow)" opacity="${o.time === 'sunset' ? .9 : .6}"/>` + GEO.sun(sx, sy, sr, { col: o.time === 'sunset' ? '#ffe0a0' : PAL.honeyLit });
    const cc = D.cloud;
    sky += GEO.cloud(1240, 150, .8, cc) + GEO.cloud(520, 90, .6, cc) + GEO.cloud(2050, 230, .95, cc) + GEO.cloud(-220, 280, .7, cc);
    let land = '';
    // far ridge (haze .3) and the town of Little Oak's roofs on the left
    const ridge = 'M-600 690C-200 640 200 648 600 660C1000 672 1300 640 1700 632C2100 626 2400 650 2800 660V1300H-600Z';
    land += fill(ridge, F(PAL.sage, .3)) + pat(ridge, 'dots', 'd', .05);
    const R = RR(23);
    const roofs = [[-300, 62, PAL.coral], [-220, 80, PAL.teal], [-130, 54, PAL.plum], [-40, 70, PAL.coralLit], [60, 50, PAL.slate], [150, 66, PAL.ochre], [250, 56, PAL.teal], [330, 44, PAL.coral]];
    roofs.forEach(([x, h, c], i) => { const w = 76 + R() * 20, y0 = 680 - R() * 10; land += fill(rect(x, y0 - h * .6, w, h * .6 + 30), F(i % 2 ? PAL.paper : PAL.roseLit, .26)) + fill(rect(x + w * .66, y0 - h * .6, w * .34, h * .6 + 30), F(PAL.paper3, .28)) + fill(polyD([[x - 6, y0 - h * .6], [x + w / 2, y0 - h * .6 - 34], [x + w + 6, y0 - h * .6]]), F(c, .24)) + fill(rect(x + w * .3, y0 - h * .4, 10, 14), F(PAL.slateDk, .3)); });
    // the Old Oak, small on its hill, "across the square"
    const hill = 'M-500 720C-300 650 -40 600 160 640C300 668 420 700 560 720Z';
    land += fill(hill, F(GRASS, .22)) + clipFill(hill, 'M100 600H600V740H60Z', F(dk(GRASS, .12), .22));
    land += GEO.tree(80, 650, .42, { kind: 'oak', col: F(PAL.sage, .2), trunkCol: F(PAL.bark, .2) });
    // fields and little trees on the right, toward the creek's far bank
    const fields = [[1180, 662, 1500, 644, 1530, 700, 1170, 716, PAL.ochreLit, 'hstripes'], [1500, 644, 1860, 636, 1900, 690, 1530, 700, PAL.sageLit, 'seeds'], [1860, 636, 2300, 646, 2320, 704, 1900, 690, PAL.sage, 'stripes']];
    fields.forEach(([a, b, c, d2, e, f, g2, h, col, pk]) => { const fd = polyD([[a, b], [c, d2], [e, f], [g2, h]]); land += fill(fd, F(col, .28)) + pat(fd, pk, 'd', .07); });
    for (let i = 0; i < 8; i++) { const x = 700 + i * 170 + R() * 60; land += GEO.tree(x, 684 + R() * 8, .32 + R() * .1, { kind: R() < .5 ? 'lolly' : 'pair', col: F(R() < .5 ? PAL.slateLit : PAL.sageDk, .26), seed: i + 3 }); }
    const mid = 'M-600 760C0 730 500 740 960 746C1400 750 2000 728 2800 748V1300H-600Z';
    land += fill(mid, F(GRASS, .16)) + pat(mid, 'seeds', 'd', .06);
    return STYLE.paint(sky, 'soft') + STYLE.paint(land, 'paint');
  };
  // ── THE STAND, MID (parallax 1, k 1.2): the square's last paving, the meadow sloping to Willow Creek, the willow,
  // the bench. No stand (E6.standRear/standFront add it), so alone it is the empty corner before the build. ──
  E6.standMid = (o = {}) => {
    const D = todOf(o), T = tinter(D), F = (c, k) => mx(T(c), D.haze, k);
    let g = '';
    // near meadow
    const mead = 'M-600 800C0 782 600 790 1000 792C1500 786 2100 776 2800 790V1300H-600Z';
    g += fill(mead, T(GRASS)) + pat(mead, 'seeds', 'd', .08);
    // Willow Creek: comes from the far right, bends behind the willow and the rise
    const cr = 'M2800 812C2400 800 2100 822 1900 840C1700 856 1520 842 1380 818C1340 812 1320 806 1340 800C1500 814 1700 826 1900 812C2100 798 2400 786 2800 792Z';
    g += fill(cr, T(D.water)) + clipFill(cr, 'M1300 826C1700 860 2200 830 2800 812V880H1300Z', dk(T(D.water), .1)) + strokeP('M1460 818C1600 830 1760 834 1900 824M2050 812C2250 802 2450 796 2700 798', D.glint, 3, 'opacity=".55"');
    // near bank on the right (in front of the creek)
    const bank = 'M1280 860C1500 856 1700 870 1900 860C2200 846 2500 836 2800 840V1300H1280Z';
    g += fill(bank, T(GRASS_N)) + pat(bank, 'seeds', 'd', .07) + fill('M1280 860C1500 856 1700 870 1900 860C2200 846 2500 836 2800 840V852C2500 848 2200 858 1900 872C1700 882 1500 868 1280 872Z', dk(T(GRASS_N), .08));
    // the willow (beyond the bench, right of frame centre)
    g += willow6(1790, 846, .9, T);
    // reeds at the creek's edge
    for (let i = 0; i < 12; i++) { const x = 1930 + i * 30 + RB(i, 0, 12), y = 850 - (i % 3) * 3; g += fill(ribbon([[x, y], [x + 4, y - 40], [x + RB(i + 9, -8, 14), y - 70 - (i % 4) * 12]], 7, .6, true), T(i % 2 ? PAL.sageDk : PAL.sage)); }
    // the square's paving runs out under the stand and the left of frame: its edge curves into the grass
    const base = T(mx(PAL.paper3, PAL.ochreLit, .12));
    const pave = 'M-600 830H1060C1200 830 1300 860 1330 920C1350 980 1330 1100 1300 1300H-600Z';
    let pv = fill(pave, base);
    let y = 838, j = 0, jl = '', alt = '';
    while (y < 1320) {
      const v = (y - 830) / 470, h = 10 + v * 30, w = h * 3.4, off = (j % 2) * w / 2;
      for (let x = -600 - off; x < 1500; x += w) { const arc = `M${f1(x)} ${f1(y + h)}A${f1(w * .56)} ${f1(h * 1.05)} 0 0 1 ${f1(x + w)} ${f1(y + h)}`; jl += arc; if (((x + off) / w + j) % 3 < 1) alt += arc + `L${f1(x + w)} ${f1(y + h + 1)}L${f1(x)} ${f1(y + h + 1)}Z`; }
      y += h; j++;
    }
    pv += clipG(pave, `<path d="${alt}" fill="${lit(base, .1)}"/><path d="${jl}" fill="none" stroke="${dk(base, .15)}" stroke-width="2" opacity=".8"/>`);
    // loose stones where the paving meets the grass, and a kerb of the meander along the top edge
    pv += meander(-600, 818, 1640, 22, { col: T(PAL.ochreDk), bg: T(PAL.paper), edge: T(PAL.woodDk), every: 9, knotBg: T(PAL.honeyLit) });
    g += pv;
    [[1340, 930, 16], [1362, 990, 12], [1330, 1060, 18], [1300, 1140, 14]].forEach(([x, yy, r]) => g += ell(x, yy, r, r * .6, lit(base, .06)) + lune(x, yy, r, r * .6, 330, 150, dk(base, .14)));
    // a low hedge and a lamp post at the left edge (the square behind us)
    const hedge = 'M-600 830C-560 770 -480 760 -420 778C-380 752 -300 750 -250 780C-210 760 -140 762 -100 790C-60 776 0 786 20 830Z';
    g += fill(hedge, T(PAL.sageDk)) + clipFill(hedge, 'M-600 700H-100L-200 800H-600Z', lit(T(PAL.sageDk), .1)) + pat(hedge, 'scales', 'd', .08);
    g += fill('M152 830V560H160V830Z', T(PAL.slateDk)) + fill('M140 560H172L166 528H146Z', T(PAL.slate)) + fill('M146 528H166L156 512Z', T(PAL.slateDk)) + ell(156, 546, 8, 12, T(PAL.honeyLit), 'opacity=".8"');
    // flowers and tufts along the grass
    const R = RR(41);
    for (let i = 0; i < 16; i++) { const x = 1340 + i * 95 + R() * 40, yy = 900 + R() * 300; g += GEO.tuft(x, yy, 1.1 + R() * .5, { col: T([PAL.sageDk, PAL.sage, '#6f9550'][i % 3]), seed: i + 5 }); if (i % 3 === 0) g += GEO.flower(x + 20, yy - 14, 5, T([PAL.roseLit, PAL.milk, PAL.honeyLit][i % 3]), { center: T(PAL.ochre) }); }
    for (let i = 0; i < 9; i++) { const x = -560 + i * 80 + R() * 30; g += GEO.tuft(x, 834, .9, { col: T(PAL.sageDk), seed: i + 50 }); }
    // the bench beside where the stand goes
    g += bench6(1385, 900, 1, T);
    // the light across the ground
    g += fill('M-600 830H1500L1100 1300H-600Z', D.light, `opacity="${D.lop}"`);
    return STYLE.paint(g, 'paint');
  };
  E6.at.stand = {
    counter: 830, ground: 1000, grass: 990,
    benny: [880, 928, .9],         // behind the counter (feet hidden by the front panel)
    bennyLever: [880, 928, .9],    // at the lever (= his counter spot; hand on the knob: see PROP.squeezeOMatic6.knob)
    customer: [440, 1010, .9], customer2: [300, 1016, .88],
    machine: [1060, 830, .8], bell: [690, 830], till: [770, 830], cups: [1130, 830], basket: [1215, 990], jars: [[700, 712], [760, 712], [1040, 712], [1100, 712]],
    sign: [900, 474], shingle: [1290, 622], openSign: [629, 706], bench: { x0: 1255, x1: 1515, seat: 900, mid: 1385 }, willow: [1790, 846], creek: [1700, 840],
    cams: { wide: [960, 560, 1], counter: [900, 760, 1.7], machine: [1060, 740, 2.2], till: [780, 790, 2.6], bench: [1385, 820, 1.8], sign: [900, 520, 2.2] },
  };
  // ── the stand, rear layer (box E6.BOX.standRear, parallax 1): back posts, top beam, the back shelf ──
  function standRearG(o) {
    const D = todOf(o), T = tinter(D), w = T(PAL.wood), wl = T(PAL.woodLit), wd = T(PAL.woodDk);
    let g = shadowV(900, 986, 330, 18, .5);
    g += fill('M642 960V590H662V960ZM1138 960V590H1158V960Z', wd) + fill('M642 960V590H648V960ZM1138 960V590H1144V960Z', w);
    g += fill('M630 586H1170V604H630Z', w) + fill('M630 598H1170V604H630Z', wd);
    // the back shelf on two brackets (Ep8's syrup jars stand on it)
    g += fill('M660 716H1140V730H660Z', wl) + fill('M660 726H1140V730H660Z', w) + fill('M680 730L680 760L700 730Z', wd) + fill('M1120 730L1120 760L1100 730Z', wd);
    // a lattice of laths across the back (low), lit by the sky behind
    let lt = ''; for (let x = 670; x < 1140; x += 36) lt += `M${x} 960L${x + 60} 870M${x + 60} 960L${x} 870`;
    g += clipG('M662 870H1138V960H662Z', strokeP(lt, w, 6, 'opacity=".9"')) + fill('M662 864H1138V872H662Z', wl);
    return g;
  }
  E6.standRear = (o = {}) => STYLE.paint(standRearG(o), 'soft');
  // ── the stand, front layer (box E6.BOX.standFront, parallax 1): counter, front panel, front posts, the striped
  // awning with its scalloped valance and the blank header board (the lettering is E6.standLive's sign) ──
  function standFrontG(o) {
    const D = todOf(o), T = tinter(D), w = T(PAL.wood), wl = T(PAL.woodLit), wd = T(PAL.woodDk);
    const plum = T(PAL.plum), plumDk = T(PAL.plumDk), cream = T(PAL.milk), creamDk = T(PAL.paper2);
    let g = '';
    // front panel: vertical boards, a painted berry sprig in the middle
    const panel = 'M626 846H1174V994H626Z';
    g += fill(panel, wl) + clipFill(panel, 'M1060 840H1180V1000H1040Z', w);
    let bd = ''; for (let x = 660; x < 1174; x += 38) bd += `M${x} 848V992`;
    g += strokeP(bd, wd, 2.4, 'opacity=".55"') + fill('M626 980H1174V994H626Z', wd, 'opacity=".5"');
    const berry = (x, y, r) => ball(x, y, r, T('#7a4f8e'), .2, .2) + circ(x - r * .35, y - r * .35, r * .22, T('#c9a6d8'));
    g += leaf(880, 918, .55, -60, T(PAL.sage)) + leaf(924, 916, .55, 60, T(PAL.sage)) + berry(884, 934, 15) + berry(912, 930, 17) + berry(898, 954, 14);
    g += strokeP('M690 880Q720 870 740 890M1060 890Q1080 870 1110 880', T(PAL.plumLit), 5, 'stroke-linecap="round" opacity=".7"');
    // counter slab
    g += fill('M606 822H1194L1190 846H610Z', wl) + fill('M606 822H1194V828H606Z', lit(wl, .14)) + fill('M610 840H1190V846H610Z', wd);
    // front posts
    g += fill('M614 1000V560H638V1000ZM1162 1000V560H1186V1000Z', w) + fill('M614 1000V560H621V1000ZM1162 1000V560H1169V1000Z', wl) + fill('M631 1000V560H638V1000ZM1179 1000V560H1186V1000Z', wd);
    g += shadowV(626, 1000, 30, 5, .6) + shadowV(1174, 1000, 30, 5, .6);
    // awning: a slanted striped canopy, scalloped valance in front
    const can = 'M640 512H1160L1206 590H594Z';
    let st = ''; for (let i = 0; i < 12; i++) { const x0 = 640 + i * 520 / 12, x1 = 594 + i * 612 / 12; if (i % 2 === 0) st += `M${f1(x0)} 512L${f1(x0 + 520 / 12)} 512L${f1(x1 + 612 / 12)} 590L${f1(x1)} 590Z`; }
    g += fill(can, cream) + fill(st, plum) + clipFill(can, 'M1000 500H1220V600H1060Z', '#3a2030', .12) + fill('M640 512H1160L1164 518H636Z', lit(cream, .04));
    let val = 'M594 590H1206V606'; const n = 14;
    for (let i = n; i > 0; i--) { const x1 = 594 + i * 612 / n, x0 = x1 - 612 / n; val += `Q${f1((x0 + x1) / 2)} ${i % 2 ? 640 : 634} ${f1(x0)} 606`; }
    val += 'Z';
    g += fill(val, cream) + clipG(val, (() => { let p = ''; for (let i = 0; i < n; i++) if (i % 2 === 0) p += rect(594 + i * 612 / n, 590, 612 / n, 60); return fill(p, plum); })()) + fill('M594 590H1206V596H594Z', plumDk, 'opacity=".5"');
    g += fill('M594 606H1206V612H594Z', '#3a2030', 'opacity=".08"');
    // header board on two short posts above the canopy
    g += fill('M700 516V470H712V516ZM1088 516V470H1100V516Z', wd);
    g += fill('M680 424H1120V500H680Z', cream) + fill('M1060 424H1120V500H1060Z', creamDk) + fill('M672 416H1128V428H672Z', w) + fill('M672 496H1128V508H672Z', w) + fill('M672 504H1128V508H672Z', wd);
    // the right post's bracket (the 1 COIN shingle hangs from it: E6.standLive)
    g += fill('M1186 606H1316V616H1186Z', wd) + fill('M1186 616L1240 616L1186 660Z', w) + strokeP('M1200 650Q1216 622 1240 616', wd, 3);
    // a nail on the left post for the OPEN sign
    g += circ(626, 686, 3.4, T(PAL.greyD));
    return g;
  }
  E6.standFront = (o = {}) => STYLE.paint(standFrontG(o), 'soft');

  /* ═════════════════════════════ PROPS ═════════════════════════════ */
  const BERRY = '#7a4f8e', BERRY_LIT = '#9d72b0', JUICE = '#a0508a', JUICE_LIT = '#c673a8', JUICE_DK = '#7e3a6c';
  const GH = { fill: '#f4f2ff', rim: '#d8d4ff', ink: '#5e5890', soft: '#8d87c6', eye: '#6a6496' };   // ghost colours (as Ep5's teaser)
  const berry6 = (x, y, r) => ball(x, y, r, BERRY, .2, .16) + circ(x - r * .34, y - r * .36, r * .24, '#d8c0e4', 'opacity=".8"');

  // ── THE GHOST PRICE TAG (recurring signature of the series: every choice wears one) ──
  // A price tag made of ghost: translucent, softly glowing, wavy dripping hem, a friendly face that says "Ooooo".
  // Silly, never scary. Origin: the tag's centre; 300 x 150 at s 1 (the string hole at the left tip).
  // o: x, y, s, rot, t, p 0..1 (fades in, rising 60 px (x s) into place), turn 0..1 (0 = face, 1 = the text side; it flips
  //    about its vertical axis), text [line, line, ...] (the back; 1-3 lines, fitted), oo 0..1 (the "Ooooooo" writes
  //    on; default 1 on the face side, set 0 to hide), faint 0..1 (a shimmer: most of it gone, a glint running over),
  //    glow (default 1), string (default true), mood 'oo'|'smile'|'wink'
  PROP.ghostPriceTag = (o = {}) => {
    const t = o.t || 0, p = clamp(o.p ?? 1), turn = clamp(o.turn || 0), cs = Math.cos(turn * Math.PI), back = cs < 0;
    const faint = clamp(o.faint || 0), wob = Math.sin(t * 3) * 4;
    let hem = `M150 ${f1(40 + wob * .5)}`;
    for (let i = 0; i < 5; i++) { const x0 = 150 - i * 54, x1 = x0 - 54, dd = 22 + Math.sin(t * 4 + i * 1.3) * 7; hem += `Q${f1(x0 - 14)} ${f1(58 + dd)} ${f1((x0 + x1) / 2)} ${f1(56 + dd * .6)}Q${f1(x1 + 14)} ${f1(44)} ${f1(x1)} ${f1(48 + Math.sin(t * 3 + i) * 3)}`; }
    const d = `M-150 0L-112 -62Q-104 -70 -92 -70H136Q150 -70 150 -56V${f1(40 + wob * .5)}` + hem.slice(hem.indexOf('Q')) + `L-112 ${f1(56 + Math.sin(t * 3) * 3)}Z`;
    let s = '';
    if (o.glow !== 0) s += `<ellipse rx="230" ry="150" fill="url(#stGlow)" opacity="${f2(.55 * (o.glow ?? 1))}"/>`;
    if (o.string !== false) s += strokeP(`M-118 0C-150 ${f1(-20 + wob)} -170 ${f1(-60 - wob)} -200 ${f1(-70 + Math.sin(t * 2) * 8)}`, GH.rim, 3.4, 'opacity=".9" stroke-linecap="round"');
    let face = fill(d, GH.fill, 'opacity=".78"') + strokeP(d, GH.rim, 5, 'opacity=".85" stroke-linejoin="round"');
    face += fill(`M-140 -4L-108 -58Q-102 -64 -92 -64H40Q-60 -56 -100 -20Z`, '#ffffff', 'opacity=".45"');
    face += circ(-118, 0, 11, '#c8c2f0', 'opacity=".85"') + circ(-118, 0, 6, GH.fill);
    let side = '';
    if (!back) {
      const md = o.mood || 'oo';
      if (md === 'wink') side += strokeP('M-26 -18q10 -8 20 0', GH.eye, 5, 'stroke-linecap="round"'); else side += fill(ellD(-16, -16, 9, 12), GH.eye);
      side += fill(ellD(26, -16, 9, 12), GH.eye) + circ(-19, -20, 3, '#ffffff', 'opacity=".9"') + circ(23, -20, 3, '#ffffff', 'opacity=".9"');
      side += md === 'smile' ? fill('M-10 14Q5 30 20 14Q5 22 -10 14Z', GH.eye) : fill(ellD(5, 20, 10 + Math.sin(t * 5) * 1.5, 14 + Math.sin(t * 5) * 2), GH.eye);
      side += fill(ellD(-40, 8, 9, 5), '#e8b8d8', 'opacity=".6"') + fill(ellD(50, 8, 9, 5), '#e8b8d8', 'opacity=".6"');
      const oo = clamp(o.oo ?? 1);
      if (oo > 0) { const word = 'Ooooooo'.slice(0, Math.max(1, Math.round(oo * 7))); side += txt(70, 30, word, 34, GH.soft, { font: 'Caveat', weight: 700, anchor: 'start' }); }
    } else {
      const lines = o.text || ['?'], n = lines.length, sz = n > 2 ? 30 : n > 1 ? 36 : 44;
      lines.forEach((ln, i) => side += txt(14, (i - (n - 1) / 2) * sz * 1.12 + sz * .36, ln, sz, GH.ink, { font: 'Fraunces', weight: 800, max: 236 }));
      side = `<g transform="scale(-1 1)">${side}</g>`;   // pre-mirrored so it reads right once the tag has turned
    }
    s += `<g transform="scale(${f2(Math.max(.04, Math.abs(cs)) * Math.sign(cs || 1))} 1)">${face}${side}</g>`;
    for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3) % 1; s += star4(-120 + i * 110, -80 - a * 50, 7 * Math.sin(a * Math.PI), '#ffffff', .8 * Math.sin(a * Math.PI)); }
    if (faint > 0) { const gx = -160 + ((t * .9) % 1.4) * 330; s += clipG(d, fill(`M${f1(gx)} -80L${f1(gx + 40)} -80L${f1(gx - 10)} 80L${f1(gx - 50)} 80Z`, '#ffffff', 'opacity=".8"')); }
    const op = p * (1 - faint * .78);
    return Gt(o.x || 0, (o.y || 0) + (1 - Ease.out(p)) * 60 * (o.s || 1) + Math.sin(t * 2) * 6 * (o.s || 1), o.s || 1, (o.rot || 0) + Math.sin(t * 1.7) * 5, s, `opacity="${f2(op)}"`);
  };
  // the title card's price tag: cream card, coral string, '5 COINS' on the front; it flips to 'PRICELESS' in gold.
  // Origin: centre; 280 x 130 at s 1. o: x, y, s, rot, turn 0..1, front, back, t (sparkles on the gold side)
  PROP.priceTag6 = (o = {}) => {
    const t = o.t || 0, turn = clamp(o.turn || 0), cs = Math.cos(turn * Math.PI), back = cs < 0;
    const d = 'M-140 0L-104 -58Q-98 -65 -88 -65H128Q140 -65 140 -53V53Q140 65 128 65H-88Q-98 65 -104 58Z';
    let card = fill(d, back ? PAL.plum : PAL.milk) + clipFill(d, 'M70 -80H160V80H40Z', back ? PAL.plumDk : PAL.paper2) + fill('M-140 0L-104 -58Q-98 -65 -88 -65H-70L-114 0Z', back ? PAL.plumLit : '#fffdf6', 'opacity=".8"');
    card += strokeP('M-92 -52H126V52H-92Z', back ? PAL.gold : PAL.coral, 3, 'stroke-dasharray="10 7" opacity=".7"');
    card += circ(-110, 0, 10, back ? PAL.gold : PAL.paper3) + circ(-110, 0, 6, PAL.woodDk);
    let side = back ? txt(18, 17, o.back || 'PRICELESS', 48, PAL.plumDk, { font: 'Fraunces', weight: 900, max: 200 }) + txt(16, 14, o.back || 'PRICELESS', 48, PAL.goldLit, { font: 'Fraunces', weight: 900, max: 200 })
      : txt(18, 18, o.front || '5 COINS', 54, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 200 });
    if (back) side = `<g transform="scale(-1 1)">${side}</g>`;
    let s = strokeP(`M-110 0C-150 -10 -170 -50 -210 ${f1(-60 + Math.sin(t * 2) * 6)}`, PAL.coral, 4, 'stroke-linecap="round"');
    s += `<g transform="scale(${f2(Math.max(.04, Math.abs(cs)) * Math.sign(cs || 1))} 1)">${card}${side}</g>`;
    if (back) for (let i = 0; i < 4; i++) { const a = (t * 1.2 + i / 4) % 1; s += star4(-90 + i * 70, -70 + (i % 2) * 140, 14 * Math.sin(a * Math.PI), '#fff3c4', Math.sin(a * Math.PI)); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // ── the Squeeze-o-Matic (Benny's machine; recurring at the stand). Origin: base centre on its counter;
  // ~250 wide x 270 tall at s 1 (funnel top y -250, wheel centre (104,-110) r 46, lever pivot (-74,-110), spout (0,-58)).
  // o: x, y, s, t, lever 0..1 (0 up and back, 1 pulled down-left: see .knob), whir 0..1 (the wheel spins, the frame
  //    judders), berries 0..1 (the funnel's heap), juice 0..1 (the window's level), cup (true: a cup under the spout),
  //    cupFill 0..1, pour 0..1 (stream into the cup), squirt {p 0..1, tx, ty} (an arc from the spout to a target, rig-
  //    local), build 0..1 (the montage: base, uprights, press, funnel, wheel, lever appear in turn), gold (the dream:
  //    all gold, a cup holder, sparkles), sign (a little '1 COIN' card on the frame), f -1 mirrors
  // the lever rests leaning up and back toward the operator (left) and pulls down-left, so a keeper standing at
  // E6.at.stand.bennyLever keeps the knob clear of his face through the whole pull
  const SQ = { pivot: [-74, -110], len: 80, a0: -120, a1: -200 };
  PROP.squeezeOMatic6 = (o = {}) => {
    const t = o.t || 0, b = o.build === undefined ? 1 : clamp(o.build), gold = !!o.gold, whir = clamp(o.whir || 0);
    const W = gold ? { w: PAL.gold, wl: PAL.goldLit, wd: PAL.goldDk, box: PAL.goldLit, boxDk: PAL.gold, tin: '#f3dc8c', tinDk: PAL.gold, knob: PAL.verm }
      : { w: PAL.wood, wl: PAL.woodLit, wd: PAL.woodDk, box: PAL.teal, boxDk: PAL.tealDk, tin: PAL.greyL, tinDk: PAL.grey, knob: PAL.verm };
    const step = (i, n = 6) => clamp((b - i / n) * n);
    const jud = whir ? Math.sin(t * 61) * 1.6 * whir : 0;
    let s = shadowV(0, 2, 120, 10, .6);
    let m = '';
    const k0 = step(0); if (k0 > 0) m += opq(k0, fill(rect(-100, -14, 200, 14), W.wl) + fill(rect(40, -14, 60, 14), W.w) + fill(rect(-100, -4, 200, 4), W.wd));
    const k1 = step(1); if (k1 > 0) { const h = 172 * Ease.out(k1); m += fill(rect(-78, -14 - h, 14, h), W.w) + fill(rect(-78, -14 - h, 5, h), W.wl) + fill(rect(64, -14 - h, 14, h), W.w) + fill(rect(73, -14 - h, 5, h), W.wd); if (k1 >= 1) m += fill(rect(-86, -196, 172, 14), W.wl) + fill(rect(-86, -186, 172, 4), W.wd); }
    const k2 = step(2); if (k2 > 0) {
      let pr = fill(rect(-54, -142, 108, 80), W.box) + fill(rect(24, -142, 30, 80), W.boxDk) + fill(rect(-54, -142, 108, 6), lit(W.box, .14)) + pat(rect(-54, -142, 108, 80), 'hstripes', 'd', .1);
      const wd = rect(-32, -128, 56, 46), lv = clamp(o.juice ?? .5);
      pr += fill(wd, gold ? '#fff3c8' : '#e6f1ee') + clipG(wd, fill(rect(-32, -82 - 46 * lv + Math.sin(t * 6) * 1.5 * whir, 56, 60), gold ? PAL.honey : JUICE) + fill(rect(-32, -82 - 46 * lv + Math.sin(t * 6) * 1.5 * whir, 56, 4), gold ? PAL.honeyLit : JUICE_LIT)) + strokeP('M-32 -128H24V-82H-32Z', W.wd, 3) + fill('M-26 -124L-18 -124L-28 -90L-32 -90Z', '#ffffff', 'opacity=".5"');
      // the spout
      pr += fill('M-8 -62H8L6 -46H-6Z', W.tin) + fill('M2 -62H8L6 -46H2Z', W.tinDk) + fill(rect(-10, -66, 20, 6), W.tinDk);
      m += Gt(0, (1 - Ease.back(k2)) * -40, 1, 0, pr, `opacity="${f2(Math.min(1, k2 * 2))}"`);
    }
    const k3 = step(3); if (k3 > 0) {
      let fn = fill('M-60 -252H60L16 -196H-16Z', W.tin) + fill('M20 -252H60L16 -196H8Z', W.tinDk) + fill('M-64 -258H64V-250H-64Z', lit(W.tin, .1)) + fill('M-64 -252H64V-250H-64Z', W.tinDk);
      const bh = clamp(o.berries ?? 1);
      if (bh > 0) { const R = RR(9); for (let i = 0; i < Math.round(16 * bh); i++) { const bx = -46 + R() * 92, by = -258 - R() * 26 * bh - (Math.abs(bx) < 30 ? 8 : 0); fn += gold ? ball(bx, by, 10, PAL.goldLit) : berry6(bx, by + (whir ? Math.sin(t * 30 + i) * 2 : 0), 10); } }
      m += opq(Math.min(1, k3 * 2), Gt(0, (1 - Ease.back(k3)) * -50, 1, 0, fn));
    }
    const k4 = step(4); if (k4 > 0) {
      const ang = (o.wheelA ?? (whir ? t * 900 * whir : 0)) % 360;
      let wh = circ(0, 0, 46, W.wd) + circ(-1, -1, 40, W.wl) + circ(-1, -1, 32, gold ? '#fff3c8' : mx(PAL.paper3, PAL.woodLit, .3));
      let sp = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; sp += `M0 0L${f1(Math.cos(a) * 36)} ${f1(Math.sin(a) * 36)}`; }
      wh += `<g transform="rotate(${f2(ang)})">${strokeP(sp, W.w, 7, 'stroke-linecap="round"')}${circ(34, 0, 6, W.knob)}</g>` + circ(0, 0, 9, W.wd) + circ(-1.5, -1.5, 6, W.wl);
      wh += lune(0, 0, 46, 46, 330, 120, dk(W.wd, .12));
      if (whir > .2) for (let i = 0; i < 3; i++) wh += strokeP(`M${f1(54 + i * 8)} ${-30 + i * 24}q10 ${12} 0 24`, PAL.inkSoft, 3, `opacity="${f2(.5 * whir)}" stroke-linecap="round"`);
      m += Gt(104, -110, Ease.back(k4), 0, wh) + fill('M64 -116H104V-104H64Z', W.wd);
    }
    const k5 = step(5); if (k5 > 0) {
      const a = lerp(SQ.a0, SQ.a1, Ease.io(clamp(o.lever || 0))) * Math.PI / 180, [px, py] = SQ.pivot, L = SQ.len * Ease.out(k5);
      const kx = px + Math.cos(a) * L, ky = py + Math.sin(a) * L;
      m += fill(band([[px, py], [(px + kx) / 2, (py + ky) / 2], [kx, ky]], 11), W.tinDk) + circ(px, py, 10, W.wd) + circ(px - 1.5, py - 1.5, 6, W.tin) + ball(kx, ky, 13, W.knob);
    }
    if (o.gold) { m += fill('M78 -70H112V-64H78Z', PAL.goldDk) + strokeP('M84 -64Q86 -40 95 -40Q104 -40 106 -64', PAL.goldDk, 4) + PROP.acornCup6({ x: 95, y: -42, s: .62, fill: 1, gold: true }); for (let i = 0; i < 6; i++) { const a = (t * .9 + i / 6) % 1; m += star4(-110 + i * 44, -150 - ((i * 37) % 90), 16 * Math.sin(a * Math.PI), '#fff3c4', Math.sin(a * Math.PI)); } }
    if (o.sign) m += Gt(-64, -40, 1, -4, fill(rect(-30, -16, 60, 32), PAL.milk) + fill(rect(14, -16, 16, 32), PAL.paper2) + txt(-2, 6, '1 COIN', 14, PAL.vermDk, { font: 'Nunito', weight: 900 }));
    // the cup under the spout, the pour, the squirt
    if (o.cup) m += PROP.acornCup6({ x: 0, y: -14, s: .9, fill: o.cupFill ?? (o.pour ? clamp(o.pour) : 0) });
    if (o.pour > 0 && o.pour < 1) m += fill(`M-3 -46H3L${f1(2 + Math.sin(t * 20))} -30H${f1(-2 + Math.sin(t * 20))}Z`, JUICE) + circ(0, -30, 4, JUICE);
    if (o.squirt && o.squirt.p > 0) {
      const q = o.squirt, u = clamp(q.p), tx = q.tx ?? 200, ty = q.ty ?? -160, cx = tx * .45, cy = Math.min(-58, ty) - 90;
      const pt = v => [(1 - v) * (1 - v) * 0 + 2 * (1 - v) * v * cx + v * v * tx, (1 - v) * (1 - v) * -46 + 2 * (1 - v) * v * cy + v * v * ty];
      const v1 = Math.min(1, u * 1.6), v0 = Math.max(0, u * 1.6 - .7); let d = '';
      for (let i = 0; i <= 10; i++) { const v = lerp(v0, v1, i / 10), [x, y] = pt(v); d += (i ? 'L' : 'M') + P2(x, y); }
      m += strokeP(d, JUICE, 9, 'stroke-linecap="round"') + strokeP(d, JUICE_LIT, 3, 'stroke-linecap="round" opacity=".7"');
      if (u > .6) { const [x, y] = pt(1); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, r = 14 + (u - .6) * 60; m += circ(x + Math.cos(a) * r, y + Math.sin(a) * r * .7, 5 - (u - .6) * 6, JUICE, `opacity="${f2(1 - (u - .6) * 2)}"`); } }
    }
    s += `<g transform="translate(${f2(jud)} ${f2(-Math.abs(jud) * .5)})">${m}</g>`;
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, (o.f || 1) < 0 ? `<g transform="scale(-1 1)">${s}</g>` : s);
  };
  // the lever knob's world position for o (so a hand can sit on it): returns [x, y]
  PROP.squeezeOMatic6.knob = (o = {}) => {
    const a = lerp(SQ.a0, SQ.a1, Ease.io(clamp(o.lever || 0))) * Math.PI / 180, s = o.s || 1, f = o.f || 1;
    return [(o.x || 0) + f * (SQ.pivot[0] + Math.cos(a) * SQ.len) * s, (o.y || 0) + (SQ.pivot[1] + Math.sin(a) * SQ.len) * s];
  };
  // an acorn-cap cup (the stand's cups). Origin: base centre; 44 x 40 at s 1. o: fill 0..1 (purple berry-ade),
  // straw (true), steam? no: it is cold. gold (the dream cup). tilt (deg)
  PROP.acornCup6 = (o = {}) => {
    const c = o.gold ? PAL.gold : PAL.woodLit, cd = o.gold ? PAL.goldDk : PAL.wood;
    const body = 'M-22 -34Q-22 0 0 0Q22 0 22 -34Z';
    let s = fill(body, c) + clipFill(body, 'M6 -40H30V4H6Z', cd) + clipG(body, fill('M-30 -34H30V-14H-30Z', o.gold ? PAL.goldLit : PAL.woodDk, 'opacity=".55"') + pat('M-30 -34H30V-14H-30Z', 'lattice', 'd', .4));
    s += fill(ellD(0, -34, 22, 6), dk(cd, .2));
    const fl = clamp(o.fill || 0);
    if (fl > 0) s += fill(ellD(0, -34 + 4 * (1 - fl), 19 * (.8 + .2 * fl), 4.6 * (.8 + .2 * fl)), o.gold ? PAL.honey : JUICE) + fill(ellD(-5, -35 + 4 * (1 - fl), 7, 1.8), o.gold ? PAL.honeyLit : JUICE_LIT, 'opacity=".8"');
    if (o.straw) s += fill('M4 -34L16 -86L21 -85L9 -33Z', PAL.milk) + fill('M6.6 -44L10 -58L15 -57L11.6 -43ZM12 -68L14.6 -78L19.6 -77L17 -67Z', PAL.verm);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.tilt || 0, s);
  };
  // a stack of acorn cups, upside down. Origin: base centre. o: n (default 5), s
  PROP.cupStack6 = (o = {}) => {
    const n = o.n ?? 5; let s = shadowV(0, 2, 28, 4, .5);
    // each cup is a dome (its round base up), nested 9 px above the one below, so every lower cup shows only its rim
    // band: a dark scaly band and a pale lip, which is what reads as "a stack"
    const dome = 'M-22 0Q-22 -34 0 -34Q22 -34 22 0Q0 5 -22 0Z';
    for (let i = 0; i < n; i++) {
      let c = fill(dome, PAL.woodLit) + clipFill(dome, 'M6 -40H30V8H6Z', PAL.wood) + clipG(dome, pat('M-30 -40H30V8H-30Z', 'lattice', 'd', .3) + fill('M-30 -9H30V8H-30Z', PAL.woodDk, 'opacity=".5"'));
      c += fill('M-22.5 0Q0 5.5 22.5 0L22 -2.6Q0 2.6 -22 -2.6Z', lit(PAL.woodLit, .22));
      if (i === n - 1) c += fill('M-3 -33Q-2 -41 2 -42Q4 -38 3 -33Z', PAL.woodDk);
      s += Gt(0, -i * 9, 1, 0, c);
    }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // the till jar with a running count on its tag (Ep6 TILL: 1, later episodes 3, 5, 7, 9, 12). Origin: base centre;
  // 70 x 100 at s 1. o: n (coins in it and on the tag), drop 0..1 (one more coin falling in from above; the tag still
  // shows n until drop reaches 1, then n+1), label (false hides the tag), t
  PROP.tillJar6 = (o = {}) => {
    const t = o.t || 0, drop = o.drop === undefined ? 0 : clamp(o.drop), n = (o.n || 0) + (drop >= 1 ? 1 : 0);
    const jar = 'M-30 -78Q-34 -74 -34 -66V-8Q-34 0 -26 0H26Q34 0 34 -8V-66Q34 -74 30 -78Z';
    let s = shadowV(0, 2, 40, 5, .6) + fill(jar, '#e4f0ee', 'opacity=".55"');
    // coins inside, heaped
    for (let i = 0; i < Math.min(n, 18); i++) { const row = Math.floor(i / 4), col = i % 4; s += Gt(-18 + col * 12 + (row % 2) * 6, -8 - row * 7, 1, 0, `<g transform="scale(1 .45)">${coinV(0, 0, 10)}</g>`); }
    if (drop > 0 && drop < 1) { const y = lerp(-170, -12 - Math.floor(n / 4) * 7, Ease.in(drop)); s += coinV(0, y, 11, { spin: t * 14 }); }
    s += strokeP(jar, '#bcd6d4', 3, 'opacity=".9"') + fill('M-24 -70L-18 -70L-20 -12L-26 -14Z', '#ffffff', 'opacity=".6"');
    s += fill(rect(-34, -90, 68, 14), PAL.woodLit) + fill(rect(-34, -80, 68, 4), PAL.wood) + fill(rect(14, -90, 20, 14), PAL.wood);
    if (drop > .85 && drop < 1.3) for (let i = 0; i < 3; i++) s += star4(-20 + i * 20, -100 - i * 6, 8, '#fff3c4', 1 - Math.abs(drop - 1) * 3);
    if (o.label !== false) s += strokeP('M22 -84Q40 -80 44 -60', PAL.coral, 2) + Gt(52, -44, 1.45, 8, fill('M-26 -16H22L30 0L22 16H-26Z', PAL.milk) + fill('M12 -16H22L30 0L22 16H12Z', PAL.paper2) + txt(0, 6, `TILL: ${n}`, 14, PAL.inkSoft, { font: 'Nunito', weight: 900, max: 50 }));
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // the OPEN sign on its string (hangs from a nail: origin = the nail; board 110 x 56 below). o: state 'open'|'closed'|
  // 'soldout' (Ep10), from (the state it flips from), flip 0..1, t, swing (deg amplitude, default 2)
  PROP.openSign6 = (o = {}) => {
    const t = o.t || 0, fp = clamp(o.flip ?? 1), st = fp < .5 ? (o.from || o.state || 'open') : (o.state || 'open');
    const cs = Math.abs(Math.cos(fp * Math.PI)) * (o.flip === undefined ? 1 : 1), sw = Math.sin(t * 1.9) * (o.swing ?? 2) + (fp > 0 && fp < 1 ? Math.sin(fp * Math.PI * 3) * 6 : 0);
    const L = { open: ['OPEN', PAL.teal, PAL.milk], closed: ['CLOSED', PAL.verm, PAL.milk], soldout: ['SOLD OUT', PAL.plum, PAL.goldLit] }[st];
    let b = fill(rect(-55, 28, 110, 56), L[1]) + fill(rect(20, 28, 35, 56), dk(L[1], .14)) + strokeP('M-49 34H49V78H-49Z', L[2], 2, 'opacity=".6"') + txt(0, 64, L[0], 24, L[2], { font: 'Fraunces', weight: 900, max: 92 });
    let s = strokeP('M0 0L-40 30M0 0L40 30', PAL.inkSoft, 2) + `<g transform="scale(${f2(Math.max(.06, cs))} 1)">${b}</g>` + circ(0, 0, 3.4, PAL.greyD);
    return Gt(o.x || 0, o.y || 0, o.s || 1, sw, s);
  };
  // the counter bell. Origin: base centre; 50 x 44 at s 1. o: ring (seconds since it was struck: rings for ~1 s), press 0..1
  PROP.standBell6 = (o = {}) => {
    const r = o.ring, ringK = r !== undefined && r >= 0 && r < 1.2 ? (1 - r / 1.2) : 0, jig = ringK ? Math.sin(r * 60) * 4 * ringK : 0;
    let s = shadowV(0, 2, 30, 4, .6) + fill('M-26 -6H26V0H-26Z', PAL.woodDk) + fill('M-22 -8H22V-5H-22Z', PAL.wood);
    const dome = 'M-20 -8Q-20 -36 0 -36Q20 -36 20 -8Z';
    s += Gt(0, 0, 1, jig, fill(dome, PAL.gold) + clipFill(dome, 'M4 -40H24V-6H6Z', PAL.goldDk) + fill('M-14 -14Q-14 -30 -4 -32Q-10 -26 -10 -14Z', PAL.goldLit) + fill(rect(-3, -44 + (o.press || 0) * 5, 6, 9), PAL.greyD) + circ(0, -46 + (o.press || 0) * 5, 5, PAL.grey));
    if (ringK) for (let i = 0; i < 3; i++) s += strokeP(`M${28 + i * 8} ${-34 - i * 4}q8 10 0 22M${-28 - i * 8} ${-34 - i * 4}q-8 10 0 22`, PAL.goldDk, 2.6, `opacity="${f2(ringK * (1 - i * .25))}" stroke-linecap="round"`);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // a woven basket of berries (Ada's berries; Mrs. Turnip's basket). Origin: base centre; 110 x 80 at s 1.
  // o: full 0..1, handle (default true), cloth (a checked cloth over half)
  PROP.berryBasket6 = (o = {}) => {
    const bk = PAL.ochreLit, bd = PAL.ochre;
    const b = 'M-52 -46L-44 0H44L52 -46Z';
    let s = shadowV(0, 2, 60, 7, .6);
    if (o.handle !== false) s += strokeP('M-44 -44Q-40 -110 0 -110Q40 -110 44 -44', PAL.ochreDk, 7, 'stroke-linecap="round"') + strokeP('M-44 -44Q-40 -106 0 -106', bk, 3, 'opacity=".8"');
    const fl = clamp(o.full ?? 1); if (fl > 0) { const R = RR(5); for (let i = 0; i < Math.round(14 * fl); i++) s += berry6(-40 + R() * 80, -46 - R() * 14 * fl, 8 + R() * 3); s += leaf(-20, -60, .4, -40, PAL.sage) + leaf(24, -58, .36, 50, PAL.sageDk); }
    s += fill(b, bk) + clipFill(b, 'M14 -50H60V4H10Z', bd) + pat(b, 'lattice', 'd', .35) + fill('M-55 -50H55V-42H-55Z', bd) + fill('M-55 -50H55V-47H-55Z', lit(bk, .1));
    if (o.cloth) s += fill('M-50 -52Q-30 -70 6 -60L10 -40L-46 -42Z', PAL.milk) + pat('M-50 -52Q-30 -70 6 -60L10 -40L-46 -42Z', 'grid', 'd', .3);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // a honey jar (Mrs. Turnip's honey). Origin: base centre; 56 x 70 at s 1. o: label (default 'HONEY')
  PROP.honeyJar6 = (o = {}) => {
    const j = 'M-24 -56Q-28 -50 -28 -40V-8Q-28 0 -20 0H20Q28 0 28 -8V-40Q28 -50 24 -56Z';
    let s = shadowV(0, 2, 32, 4, .6) + fill(j, PAL.honey) + clipFill(j, 'M8 -60H32V2H8Z', PAL.ochre) + fill('M-20 -48L-14 -48L-16 -12L-22 -14Z', PAL.honeyLit, 'opacity=".8"');
    s += fill('M-30 -70H30Q34 -64 30 -56H-30Q-34 -64 -30 -70Z', PAL.milk) + pat('M-30 -70H30Q34 -64 30 -56H-30Q-34 -64 -30 -70Z', 'grid', 'verm', .5) + strokeP('M-30 -58H30', PAL.verm, 2.4);
    s += fill(rect(-18, -40, 36, 20), PAL.milk) + txt(0, -26, o.label || 'HONEY', 9, PAL.ochreDk, { font: 'Nunito', weight: 900, max: 32 });
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // a syrup jar (rows of them on the counter and the back shelf: Ep8). Origin: base centre; 40 x 56. o: col (syrup)
  PROP.syrupJar6 = (o = {}) => {
    const c = o.col || JUICE, j = 'M-16 -44Q-19 -40 -19 -32V-6Q-19 0 -13 0H13Q19 0 19 -6V-32Q19 -40 16 -44Z';
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, shadowV(0, 2, 22, 3, .5) + fill(j, c) + clipFill(j, 'M6 -48H22V2H6Z', dk(c, .18)) + fill('M-13 -36L-9 -36L-10 -8L-14 -9Z', '#ffffff', 'opacity=".45"') + fill(rect(-18, -54, 36, 11), PAL.woodLit) + fill(rect(8, -54, 10, 11), PAL.wood));
  };
  // the smiley pebble from the kit. Origin: centre; 50 x 34 at s 1
  PROP.smileyPebble6 = (o = {}) => Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, fill(ellD(0, 0, 25, 17), PAL.greyL) + lune(0, 0, 25, 17, 330, 150, PAL.grey) + lune(0, 0, 23, 15, 170, 260, lit(PAL.greyL, .3)) + circ(-8, -4, 2.8, PAL.ink) + circ(8, -4, 2.8, PAL.ink) + strokeP('M-10 4Q0 12 10 4', PAL.ink, 2.4, 'stroke-linecap="round"') + (o.sparkle ? star4(18, -16, 9 * o.sparkle, '#fff3c4') : ''));
  // the Lucky Visor (gold, a green brim). Origin: centre of the band; 90 x 40 at s 1. o: on (true: drawn as worn,
  // seen from the side, for a head), rot
  PROP.luckyVisor6 = (o = {}) => {
    let s = fill('M-44 0Q0 -22 44 0L40 8Q0 -12 -40 8Z', PAL.gold) + fill('M-44 0Q0 -22 44 0L43 2Q0 -19 -43 2Z', PAL.goldLit);
    s += fill('M8 -6Q40 -12 64 6Q40 2 10 4Z', PAL.sage) + fill('M10 0Q40 -2 64 6Q40 4 10 4Z', PAL.sageDk) + txt(-10, 2, 'LUCKY', 9, PAL.vermDk, { font: 'Nunito', weight: 900 });
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // the kit's one-page guidebook. Origin: centre; 90 x 120 at s 1. o: open 0..1 (cover swings), page 'step1' (STEP 1:
  // SELL THIS KIT TO TWO FRIENDS) | 'blank' (o.flip 0..1 turns to the blank page), rot
  PROP.guidebook6 = (o = {}) => {
    const op = clamp(o.open ?? 0), fp = clamp(o.flip || 0);
    let s = shadowV(4, 64, 52, 6, .4) + fill(rect(-44, -60, 88, 120), PAL.milk) + fill(rect(30, -60, 14, 120), PAL.paper2);
    if (fp < .5) { s += txt(0, -28, 'STEP 1:', 14, PAL.vermDk, { font: 'Nunito', weight: 900 }); ['SELL THIS', 'KIT TO', 'TWO', 'FRIENDS'].forEach((l, i) => s += txt(0, -6 + i * 17, l, 13, PAL.inkSoft, { font: 'Nunito', weight: 800, max: 78 })); }
    if (fp > 0 && fp < 1) s += fill(`M0 -60L${f1(44 * Math.cos(fp * Math.PI))} -62L${f1(44 * Math.cos(fp * Math.PI))} 62L0 60Z`, PAL.paper, 'opacity=".95"');
    if (op < 1) { const w = 88 * Math.cos(op * Math.PI / 2 * 1.9); s += fill(`M-44 -60H${f1(-44 + Math.max(4, Math.abs(w)))}V60H-44Z`, op > .5 ? PAL.vermDk : PAL.verm) + (op < .4 ? txt(0, -14, 'GET RICH', 12, PAL.goldLit, { font: 'Fraunces', weight: 900 }) + txt(0, 6, 'GUIDE', 14, PAL.goldLit, { font: 'Fraunces', weight: 900 }) + coinV(0, 34, 10) : ''); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // the stand's painted header sign lettering (drawn onto E6.standFront's board; world coordinates by default).
  // o: x, y (board centre, default E6.at.stand.sign), s, paint 0..1 (left to right, wet sheen while < 1), text
  PROP.berrySign6 = (o = {}) => {
    const p = clamp(o.paint ?? 1), txtS = o.text || "BENNY'S BERRY-ADE", id = uid('e6sg');
    let s = txt(2, 14, txtS, 40, JUICE_DK, { font: 'Fraunces', weight: 900, max: 400 }) + txt(0, 12, txtS, 40, BERRY, { font: 'Fraunces', weight: 900, max: 400 });
    s += berry6(-196, -20, 8) + berry6(-184, -24, 7) + berry6(190, -20, 8) + leaf(-190, -30, .22, -30, PAL.sage) + leaf(194, -30, .22, 30, PAL.sage);
    if (p < 1) s = `<clipPath id="${id}"><rect x="-220" y="-40" width="${f1(440 * p)}" height="80"/></clipPath><g clip-path="url(#${id})">${s}</g>` + fill(rect(-220 + 440 * p - 30, -30, 30, 60), '#ffffff', 'opacity=".25"');
    const [x, y] = o.x !== undefined ? [o.x, o.y] : E6.at.stand.sign;
    return Gt(x, y, o.s || 1, 0, s);
  };
  // the '1 COIN' shingle hanging from the stand's bracket. Origin: the bracket hook; board below. o: t, swing (deg)
  PROP.coinShingle6 = (o = {}) => {
    const t = o.t || 0, sw = Math.sin(t * 1.6) * (o.swing ?? 3);
    const b = fill(rect(-44, 22, 88, 50), PAL.milk) + fill(rect(18, 22, 26, 50), PAL.paper2) + strokeP('M-38 28H38V66H-38Z', PAL.plum, 2, 'opacity=".6"') + coinV(-22, 47, 11) + txt(12, 55, '1 COIN', 17, JUICE_DK, { font: 'Fraunces', weight: 900, max: 56 });
    return Gt(o.x || 0, o.y || 0, o.s || 1, sw, strokeP('M0 0L-30 22M0 0L30 22', PAL.greyD, 2) + b);
  };

  // ── the stand's live layers ──
  // E6.standShelf(t,o): between E6.standRear and the stall-keeper: o.jars (n syrup jars on the back shelf, Ep8), o.jarCols
  E6.standShelf = (t, o = {}) => {
    let s = ''; const n = o.jars || 0, cols = o.jarCols || [JUICE, PAL.honey, '#c0584a', JUICE, PAL.honey, '#c0584a', JUICE, PAL.honey];
    for (let i = 0; i < n; i++) s += PROP.syrupJar6({ x: 700 + i * (400 / Math.max(1, n - 1 || 1)) * (n > 1 ? 1 : 0), y: 716, s: .9, col: cols[i % cols.length] });
    return s;
  };
  // E6.standLive(t,o): after E6.standFront (and after the stall-keeper). Everything on and around the counter.
  //  o.time; o.sign 0..1 (header lettering painted in; 0 = a blank board; default 1); o.shingle (false hides the '1 COIN'
  //  shingle) and o.swing (deg, default 3; sunset: 6); o.open 'open'|'closed'|'soldout'|false, o.openFrom, o.flip 0..1;
  //  o.machine {…PROP.squeezeOMatic6 options, minus x/y/s} | false; o.bell {ring, press} | false; o.till {n, drop} | false;
  //  o.cups n (stack, default 5; 0 hides); o.cupsOut [{x, fill, straw}] cups standing on the counter; o.honey (true: a jar
  //  at x 1200); o.counterJars n (Ep8's row of syrup jars along the counter); o.cloth {x, p} (Sammy's wiping cloth)
  E6.standLive = (t, o = {}) => {
    const A = E6.at.stand, cy = A.counter;
    let s = '';
    if (o.sign !== 0) s += PROP.berrySign6({ paint: o.sign ?? 1 });
    if (o.shingle !== false) s += PROP.coinShingle6({ x: A.shingle[0], y: A.shingle[1], t, swing: o.swing });
    if (o.open !== false) s += PROP.openSign6({ x: 626, y: 686, t, state: o.open || 'open', from: o.openFrom, flip: o.flip });
    if (o.counterJars) for (let i = 0; i < o.counterJars; i++) s += PROP.syrupJar6({ x: 650 + i * 44, y: cy, s: .9, col: [JUICE, PAL.honey, '#c0584a'][i % 3] });
    if (o.bell !== false) s += PROP.standBell6({ x: A.bell[0], y: cy, ...(o.bell || {}) });
    if (o.till !== false) s += PROP.tillJar6({ x: A.till[0], y: cy, t, ...(o.till || {}) });
    if ((o.cups ?? 5) > 0) s += PROP.cupStack6({ x: A.cups[0], y: cy, n: o.cups ?? 5, s: .9 });
    (o.cupsOut || []).forEach(c => s += PROP.acornCup6({ x: c.x, y: cy, s: .9, fill: c.fill ?? 1, straw: c.straw }));
    if (o.honey) s += PROP.honeyJar6({ x: 1190, y: cy, s: .8 });
    if (o.machine !== false) { const [mx0, my0, ms] = A.machine; s += PROP.squeezeOMatic6({ x: mx0, y: my0, s: ms, t, ...(o.machine || {}) }); }
    if (o.cloth) { const c = o.cloth; s += Gt(c.x ?? 900, cy - 4, 1, Math.sin(t * 9) * 6, fill('M-26 -8Q0 -16 26 -8L22 6Q0 0 -22 6Z', PAL.milk) + pat('M-26 -8Q0 -16 26 -8L22 6Q0 0 -22 6Z', 'grid', 'teal', .4)) + (c.p ? fill(`M${f1((c.x ?? 900) - 80)} ${cy - 6}H${f1(c.x ?? 900)}V${cy}H${f1((c.x ?? 900) - 80)}Z`, '#ffffff', `opacity="${f2(.3 * c.p)}"`) : ''); }
    return s;
  };
  // E6.standBuild(t,o): the build montage (draw INSTEAD of the standRear/standFront plates, over standMid).
  //  o.build 0..1: the stand rises from the ground up (a sawdust line at the build edge); loose boards shrink away
  E6.standBuild = (t, o = {}) => {
    const b = clamp(o.build ?? 0), y = lerp(1010, 380, Ease.io(b)), id = uid('e6bd');
    let s = '';
    if (b < 1) s += opq(1 - b, PROP.boards ? PROP.boards(1330, 1010, .9, {}) : '');
    s += `<clipPath id="${id}"><rect x="500" y="${f1(y)}" width="900" height="${f1(1020 - y)}"/></clipPath><g clip-path="url(#${id})">${standRearG(o)}${standFrontG(o)}</g>`;
    if (b > 0 && b < 1) for (let i = 0; i < 10; i++) { const x = 600 + hash(i) * 600, yy = y + Math.sin(t * 6 + i) * 6 - hash(i * 3) * 20; s += circ(x, yy, 3 + hash(i * 7) * 4, PAL.woodLit, `opacity="${f2(.7)}"`); }
    return s;
  };

  // E6.duskOver(k, o): a warm dusk wash for an interior (the library at dusk, e05): rose at the top to gold below, low
  // opacity so the set stays clean and bright; o.glow [x,y] adds a lamp/window glow. Covers BOX_IN in world coordinates.
  E6.duskOver = (k = 1, o = {}) => {
    if (k <= 0) return ''; const id = uid('e6dk');
    let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a9a" stop-opacity="${f2(.2 * k)}"/><stop offset=".55" stop-color="#f0b070" stop-opacity="${f2(.13 * k)}"/><stop offset="1" stop-color="#d8907a" stop-opacity="${f2(.18 * k)}"/></linearGradient><rect x="-400" y="-300" width="2800" height="1700" fill="url(#${id})"/>`;
    if (o.glow) s += `<ellipse cx="${o.glow[0]}" cy="${o.glow[1]}" rx="420" ry="360" fill="url(#stGlow)" opacity="${f2(.5 * k)}"/>`;
    return s;
  };

  // ── tools and making-things props (the build montage) ──
  // a hand saw. Origin: the grip's centre; blade to the right, 150 long at s 1. o: rot, stroke 0..1 (the cut phase)
  PROP.saw6 = (o = {}) => {
    const dx = Math.sin((o.stroke || 0) * Math.PI * 2) * 20;
    let s = fill('M14 -10L150 -2L150 10L14 14Z', PAL.greyL) + fill('M14 6L150 6V10L14 14Z', PAL.grey);
    let tth = 'M14 14'; for (let x = 20; x <= 150; x += 8) tth += `L${x - 4} 19L${x} 12`; s += fill(tth + 'L150 10L14 14Z', PAL.greyD);
    s += fill('M-16 -20H16Q20 -20 20 -16V16Q20 20 16 20H-16Q-20 20 -20 16V-16Q-20 -20 -16 -20Z', PAL.verm) + fill('M-8 -10H8V8H-8Z', mx(PAL.verm, PAL.paper3, .6)) + fill('M4 -20H16Q20 -20 20 -16V16Q20 20 16 20H4Z', PAL.vermDk);
    return Gt((o.x || 0) + dx, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // a paint pot (berry purple) with a brush in it, or the brush alone. Origin: base centre; 60 x 60 at s 1.
  // o: brush false (no brush), col
  PROP.paintPot6 = (o = {}) => {
    const c = o.col || BERRY, pot = 'M-26 -46L-22 0H22L26 -46Z';
    let s = shadowV(0, 2, 30, 4, .6);
    if (o.brush !== false) s += PROP.brush6({ x: 8, y: -40, rot: 18, col: c });
    s += fill(pot, PAL.greyL) + clipFill(pot, 'M8 -50H30V2H8Z', PAL.grey) + fill(ellD(0, -46, 26, 6), dk(c, .1)) + fill('M-22 -46Q-20 -30 -14 -34Q-10 -44 -4 -46Z', c) + fill(rect(-24, -30, 48, 12), PAL.milk) + fill(rect(-24, -30, 48, 3), c);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // a paintbrush. Origin: the ferrule (grip point); bristles toward -y, handle toward +y. o: rot, col (paint on the tip)
  PROP.brush6 = (o = {}) => Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, fill('M-4 0H4L3 60H-3Z', PAL.woodLit) + fill('M1 0H4L3 60H1Z', PAL.wood) + fill(rect(-6, -12, 12, 12), PAL.greyL) + fill('M-6 -12H6L4 -32Q0 -36 -4 -32Z', PAL.wood) + fill('M-5 -26H5L4 -32Q0 -36 -4 -32Z', o.col || BERRY));
  // a heap of scrap wood (the build's raw material). Origin: base centre; 200 x 70 at s 1
  PROP.scrapWood6 = (o = {}) => {
    let s = shadowV(0, 2, 110, 10, .6); const R = RR(o.seed || 3);
    for (let i = 0; i < 7; i++) { const w = 120 + R() * 70, a = (R() - .5) * 16, y = -8 - i * 9; s += Gt(-10 + (R() - .5) * 40, y, 1, a, fill(rect(-w / 2, -6, w, 12), i % 2 ? PAL.woodLit : PAL.wood) + fill(rect(-w / 2, 2, w, 4), PAL.woodDk) + circ(-w / 2 + 14, 0, 2, PAL.woodDk)); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };

  // ── the ghost costume (the bedsheet: Sammy's cape and costume, Owl's "deep dive" sheet) ──
  // PROP.ghostSheet6: a bedsheet ghost costume on its own (hanging, or lying in a heap). Origin: the top centre when
  // hanging (o.heap: the heap's base centre). ~150 x 210 at s 1. o: heap 0..1 (crumples down), t, eyes (true)
  PROP.ghostSheet6 = (o = {}) => {
    const t = o.t || 0, hp = clamp(o.heap || 0);
    if (hp > .5) { const d = 'M-80 0C-84 -30 -50 -46 -10 -44C30 -52 76 -36 80 0Z'; return Gt(o.x || 0, o.y || 0, o.s || 1, 0, shadowV(0, 2, 90, 8, .6) + fill(d, PAL.milk) + clipFill(d, 'M10 -60H90V4H0Z', PAL.paper2) + strokeP('M-50 -20Q-20 -34 10 -24M20 -30Q40 -20 60 -26', PAL.paper3, 3) + fill(ellD(-14, -24, 7, 5), PAL.inkSoft, 'opacity=".5"')); }
    let hem = ''; for (let i = 0; i < 5; i++) hem += `Q${f1(56 - i * 28 - 7)} ${f1(214 + Math.sin(t * 3 + i) * 6)} ${f1(56 - i * 28 - 14)} 204`;
    const d = `M0 0C44 0 70 40 74 90C76 140 70 180 70 204` + 'L56 204' + hem + 'L-70 204C-70 180 -76 140 -74 90C-70 40 -44 0 0 0Z';
    let s = fill(d, PAL.milk) + clipFill(d, 'M20 -10H90V230H30Z', PAL.paper2) + strokeP('M-30 80Q-20 150 -30 200M24 90Q34 150 30 200', PAL.paper3, 3, 'opacity=".8"');
    if (o.eyes !== false) s += fill(ellD(-18, 64, 8, 11), PAL.ink) + fill(ellD(18, 64, 8, 11), PAL.ink);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };

  // ── memory / comparison props ──
  // a seed packet (what the coins could have bought). Origin: centre; 60 x 84 at s 1
  PROP.seedPacket6 = (o = {}) => Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, fill('M-30 -42H30V42H-30Z', PAL.paper) + fill('M14 -42H30V42H14Z', PAL.paper2) + fill('M-30 -42H30V-34L24 -38L18 -34L12 -38L6 -34L0 -38L-6 -34L-12 -38L-18 -34L-24 -38L-30 -34Z', PAL.sageDk) + GEO.flower(0, -6, 11, PAL.coral, { center: PAL.honey }) + leaf(-8, 14, .3, -30, PAL.sage) + txt(0, 34, 'SEEDS', 11, PAL.sageDk, { font: 'Nunito', weight: 900 }));
  // a folded costume (the Ep5 costume: a coral cape with gold trim). Origin: centre; 80 x 60 at s 1
  PROP.costume6 = (o = {}) => Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, fill('M-40 -20H40L36 30H-36Z', PAL.coral) + fill('M14 -20H40L36 30H12Z', PAL.coralDk) + fill('M-40 -20H40V-12H-40Z', PAL.gold) + fill('M-10 -30Q0 -20 10 -30L6 -20H-6Z', PAL.goldLit) + star4(-14, 6, 8, PAL.goldLit));
  // a balance (the memory scale: seed packet vs costume). Origin: the foot; 260 wide at s 1. o: tip (-1 left pan down ..
  // 1 right down), left, right (SVG drawn on each pan, origin the pan centre), t
  PROP.balance6 = (o = {}) => {
    const a = clamp(o.tip || 0, -1, 1) * 14 + Math.sin((o.t || 0) * 2) * 1.2, r = a * Math.PI / 180;
    const ax = Math.cos(r) * 110, ay = Math.sin(r) * 110;
    let s = shadowV(0, 2, 70, 7, .6) + fill('M-50 0L-36 -14H36L50 0Z', PAL.woodDk) + fill(rect(-6, -190, 12, 178), PAL.gold) + fill(rect(2, -190, 4, 178), PAL.goldDk) + circ(0, -196, 12, PAL.goldLit);
    s += Gt(0, -186, 1, a, fill(rect(-116, -5, 232, 10), PAL.gold) + fill(rect(-116, 1, 232, 4), PAL.goldDk));
    [[-1, o.left], [1, o.right]].forEach(([sd, inner]) => { const x = sd * ax, y = -186 + sd * ay; s += strokeP(`M${f1(x)} ${f1(y)}L${f1(x - 40)} ${f1(y + 80)}M${f1(x)} ${f1(y)}L${f1(x + 40)} ${f1(y + 80)}`, PAL.goldDk, 2) + Gt(x, y + 80, 1, 0, (inner || '') + fill('M-50 0H50Q40 16 0 16Q-40 16 -50 0Z', PAL.gold) + fill('M10 0H50Q40 16 10 16Z', PAL.goldDk)); });
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // the golden memory frame (a flashback from an earlier episode, warm gold edge, soft sparkles). Origin: centre;
  // w x h (default 720 x 420). o: x, y, s, w, h, p 0..1 (irises open), inner (SVG in frame coords, centred at 0,0), t
  E6.memoryFrame = (o = {}) => {
    const w = o.w || 720, h = o.h || 420, p = clamp(o.p ?? 1), t = o.t || 0, id = uid('e6mem');
    const d = `M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2}Z`;
    let s = `<clipPath id="${id}"><ellipse rx="${f1(w * .75 * Ease.out(p))}" ry="${f1(h * .75 * Ease.out(p))}"/></clipPath><g clip-path="url(#${id})">`;
    s += fill(d, '#fbf1d8') + (o.inner || '') + `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#f6d98f" opacity=".16"/>` + '</g>';
    s += strokeP(d, PAL.gold, 14, `opacity="${f2(p)}"`) + strokeP(d, PAL.goldLit, 4, `opacity="${f2(p)}"`);
    for (let i = 0; i < 8; i++) { const a = (t * .7 + i / 8) % 1, u = i / 8; const x = u < .5 ? lerp(-w / 2, w / 2, u * 2) : lerp(w / 2, -w / 2, (u - .5) * 2), y = u < .5 ? -h / 2 : h / 2; s += star4(x, y, 14 * Math.sin(a * Math.PI), '#fff3c4', p * Math.sin(a * Math.PI)); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // the dream: a golden Squeeze-o-Matic in a thought bubble (a16/a16b). Origin: bubble centre; 420 x 320 at s 1.
  // o: x, y, s, p 0..1 (puffs in), tail [dx, dy] (towards the dreamer's head; default [-220, 220]), t
  E6.dreamBubble = (o = {}) => {
    const t = o.t || 0, p = clamp(o.p ?? 1), k = Ease.back(p), [tx, ty] = o.tail || [-220, 220];
    const bub = blob(0, 0, 210, 150, 7, .07, 16);
    let s = '';
    [[.25, 16], [.5, 24], [.75, 32]].forEach(([u, r]) => s += circ(tx * (1 - u), ty * (1 - u), r * .8, '#fffaf0') + circ(tx * (1 - u) - r * .2, ty * (1 - u) - r * .2, r * .5, '#fffdf8'));
    s += `<ellipse rx="260" ry="200" fill="url(#stGlow)" opacity=".7"/>` + fill(bub, '#fff8e6') + clipFill(bub, 'M40 -200H260V200H0Z', '#f8ecd0') + strokeP(bub, PAL.goldLit, 5, 'opacity=".7"');
    s += PROP.squeezeOMatic6({ x: -10, y: 110, s: .78, t, gold: true, whir: .4, cup: false });
    return Gt(o.x || 0, o.y || 0, (o.s || 1) * k, 0, s, `opacity="${f2(clamp(p * 2))}"`);
  };
  // two roads (a18b): a small picture of a path forking, a signpost at the fork. Origin: centre; 420 x 260 at s 1.
  // o: x, y, s, p 0..1 (the roads draw in), labels [left, right] (short words), hl 0|1|2 (lights one road)
  E6.twoRoads = (o = {}) => {
    const p = clamp(o.p ?? 1), L = o.labels || ['', ''];
    let s = fill('M-210 -130H210V130H-210Z', '#eef4e4') + fill('M-210 -20C-100 -40 100 -40 210 -20V130H-210Z', GRASS) + pat('M-210 -20C-100 -40 100 -40 210 -20V130H-210Z', 'seeds', 'd', .08);
    const road = (d, hl) => strokeP(d, hl ? PAL.honeyLit : mx(PAL.paper3, PAL.ochreLit, .2), 34, `stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="${f1(600 * (1 - p))}"`);
    s += road('M0 130C0 80 0 60 0 40', 0) + road('M0 44C-40 10 -120 -10 -200 -24', o.hl === 1) + road('M0 44C40 10 120 -10 200 -24', o.hl === 2);
    s += fill(rect(-5, -40, 10, 90), PAL.woodDk) + Gt(-36, -30, 1, -8, fill('M-36 -14H30L40 0L30 14H-36Z', PAL.woodLit) + txt(0, 6, L[0], 14, PAL.inkSoft, { font: 'Nunito', weight: 900, max: 60 })) + Gt(36, -4, 1, 8, fill('M36 -14H-30L-40 0L-30 14H36Z', PAL.woodLit) + txt(0, 6, L[1], 14, PAL.inkSoft, { font: 'Nunito', weight: 900, max: 60 }));
    s += strokeP('M-210 -130H210V130H-210Z', PAL.woodDk, 6);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // the rewind gag (c03): a paper card "THIS MORNING" sliding in, a clock face whose hands spin backwards, stripes.
  // Origin: screen centre (960,540) by default. o: p 0..1 (in, spin, out), t, label
  E6.rewindCard = (o = {}) => {
    const p = clamp(o.p ?? .5), t = o.t || 0, inK = Ease.out(clamp(p * 4)), outK = Ease.in(clamp((p - .8) * 5));
    let s = '';
    for (let i = 0; i < 6; i++) { const y = -540 + ((i * 190 - t * 900) % 1140 + 1140) % 1140; s += fill(rect(-960, y, 1920, 18), '#ffffff', `opacity="${f2(.18 * (1 - outK))}"`); }
    let card = fill('M-300 -120H300V120H-300Z', PAL.milk) + fill('M180 -120H300V120H140Z', PAL.paper2) + strokeP('M-286 -106H286V106H-286Z', PAL.coral, 4, 'stroke-dasharray="14 8"');
    const ang = -t * 900;
    card += circ(-170, 0, 76, PAL.gold) + circ(-172, -2, 66, PAL.milk) + `<g transform="translate(-172 -2)">${strokeP(`M0 0L${f1(Math.cos(ang * Math.PI / 180) * 46)} ${f1(Math.sin(ang * Math.PI / 180) * 46)}`, PAL.ink, 6, 'stroke-linecap="round"')}${strokeP(`M0 0L${f1(Math.cos(ang / 12 * Math.PI / 180) * 30)} ${f1(Math.sin(ang / 12 * Math.PI / 180) * 30)}`, PAL.ink, 8, 'stroke-linecap="round"')}${circ(0, 0, 6, PAL.verm)}</g>`;
    card += txt(70, -8, o.label || 'THIS', 48, PAL.vermDk, { font: 'Fraunces', weight: 900 }) + txt(70, 52, o.label2 || 'MORNING', 48, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 300 });
    card += strokeP('M-210 -100q-30 -20 -60 0M-220 -80l-52 -20l4 24', PAL.tealDk, 5, 'fill="none" stroke-linecap="round"');
    s += Gt(lerp(-1400, 0, inK) + outK * 1400, 0, 1, lerp(-8, -3, inK), card);
    return Gt(o.x ?? 960, o.y ?? 540, o.s || 1, 0, s);
  };

  // ── the Seed Lab ──
  // E6.labTable(t,o): a slate game-board tilted up on the Seed Lab bench (the bench top is y 760), the chalk paths
  // forking on it, the wooden Benny figure at the start, the mini kit at the end of path A (left), the little stand
  // model at the end of path B (right), a 5 COINS tag on each. Landmarks in E6.at.lab.
  //  o.p 0..1 (the chalk paths draw in), o.peg {x, y, wob, who} (default at the stem), o.tags 0..1, o.kit / o.stand
  //  (false hides one), o.hl 'A'|'B' (a soft chalk glow along one path)
  E6.at.lab = { board: { x0: 380, x1: 1140, top: 586, bottom: 766 }, stem: [760, 752], fork: [760, 694], A: [548, 622], B: [972, 622], tagA: [616, 598], tagB: [1040, 598], ghostFrom: [972, 560], cam: [760, 660, 1.9] };
  E6.labTable = (t, o = {}) => {
    const L = E6.at.lab, b = L.board, p = clamp(o.p ?? 1), ch = '#f1ece0';
    const bd = `M${b.x0} ${b.bottom}L${b.x0 + 70} ${b.top}H${b.x1 - 70}L${b.x1} ${b.bottom}Z`;
    let s = shadowV(760, 770, 420, 14, .6) + fill(`M${b.x0 - 12} ${b.bottom + 6}L${b.x0 + 62} ${b.top - 10}H${b.x1 - 62}L${b.x1 + 12} ${b.bottom + 6}Z`, PAL.woodDk);
    const SL = '#56604c';   // a warm olive slate (like Ep5's warmed chalkboard): a navy board fights the ochre room
    s += fill(bd, SL) + clipFill(bd, 'M1000 560H1200V780H900Z', dk(SL, .1)) + pat(bd, 'grid', 'l', .07);
    s += fill(`M${b.x0 - 12} ${b.bottom}H${b.x1 + 12}V${b.bottom + 8}H${b.x0 - 12}Z`, PAL.wood);
    // chalk paths (a fork in perspective): the stem, then two branches; dashed like a board-game trail
    const paths = [`M${L.stem[0]} ${L.stem[1] + 6}L${L.fork[0]} ${L.fork[1]}`, `M${L.fork[0]} ${L.fork[1]}C700 668 620 646 ${L.A[0]} ${L.A[1] + 10}`, `M${L.fork[0]} ${L.fork[1]}C820 668 900 646 ${L.B[0]} ${L.B[1] + 10}`];
    paths.forEach((d, i) => { const k = clamp(p * 3 - (i ? 1 : 0) * (i === 1 ? 1 : 1)); if (k > 0) { if (o.hl && ((o.hl === 'A' && i === 1) || (o.hl === 'B' && i === 2))) s += strokeP(d, '#fff6d8', 22, 'opacity=".25" stroke-linecap="round"'); s += strokeP(d, ch, 7, `stroke-dasharray="16 10" stroke-linecap="round" opacity="${f2(.9 * Math.min(1, k * 1.3))}"`); } });
    s += txt(L.A[0] - 60, L.A[1] + 44, 'A', 30, ch, { font: 'Caveat', weight: 700 }) + txt(L.B[0] + 64, L.B[1] + 44, 'B', 30, ch, { font: 'Caveat', weight: 700 });
    if (o.kit !== false) s += PROP.richKit({ x: L.A[0], y: L.A[1], s: .9, mini: true, t });
    if (o.stand !== false) s += PROP.berryStandModel({ x: L.B[0], y: L.B[1], s: .62 });
    const tg = clamp(o.tags ?? 1);
    if (tg > 0) [L.tagA, L.tagB].forEach(([x, y], i) => s += opq(tg, strokeP(`M${x - 30} ${y + 10}Q${x - 18} ${y - 4} ${x - 8} ${y}`, PAL.coral, 2) + Gt(x + 18, y, .9, i ? 6 : -6, fill('M-30 -13H22L30 0L22 13H-30Z', PAL.milk) + fill('M12 -13H22L30 0L22 13H12Z', PAL.paper2) + txt(-4, 5, '5 COINS', 12, PAL.vermDk, { font: 'Nunito', weight: 900 }))));
    const pg = o.peg || {};
    s += PROP.pegFigure({ x: pg.x ?? L.stem[0], y: pg.y ?? L.stem[1], s: pg.s ?? .8, who: pg.who || 'benny', wob: pg.wob, t });
    return s;
  };
  // the lights dim over the whole frame but a soft pool of light (s07: the ghost tag rises). k 0..1, at [x,y], r
  E6.labDim = (k, at = [972, 560], r = 260) => {
    if (k <= 0) return ''; const id = uid('e6dim');
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${at[0]}" cy="${at[1]}" r="${f1(r * 2.6)}"><stop offset="0" stop-color="#2e2a48" stop-opacity="0"/><stop offset=".3" stop-color="#2e2a48" stop-opacity="${f2(.1 * k)}"/><stop offset="1" stop-color="#2e2a48" stop-opacity="${f2(.55 * k)}"/></radialGradient><rect x="-400" y="-300" width="2800" height="1700" fill="url(#${id})"/>`;
  };
  // the chalkboard side by side (s17): the lab's live chalkboard hung on the wall (slate x 1200..1800, y 190..570 inside
  // a wooden frame 1180..1820 x 170..590, a chalk ledge under it); o.board false draws only the chalk (a shot that
  // already drew its own board). o.p 0..1 fills it in four chalk beats: 1 the headings and divider, 2 PATH A, 3 PATH
  // B's sums, 4 PATH B's extras. o.hl 'A'|'B'
  E6.pathBoard = (t, o = {}) => {
    const p = clamp(o.p ?? 1) * 4, ch = '#f1ece0', chY = '#f3e3a0', chP = '#e8c8e0';
    const T = (x, y, str, sz, col, k, anchor = 'start', max) => k <= 0 ? '' : opq(clamp(k * 1.5), txt(x, y, str, sz, col, { font: 'Caveat', weight: 700, anchor, max }));
    let s = '';
    if (o.board !== false) {
      const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
      const fr = rr(1180, 170, 640, 420, 12);
      s += fill(rr(1188, 182, 640, 420, 12), '#3a2418', 'opacity=".16"') + fill(fr, PAL.wood) + fill(rect(1180, 170, 640, 8), PAL.woodLit, 'opacity=".8"') + fill(rect(1180, 578, 640, 12), PAL.woodDk, 'opacity=".7"');
      // the series' chalkboard green, warmed with Ep5's olive veil so it sits in the ochre room
      s += fill(rr(1200, 190, 600, 380, 5), '#2f4a3a') + fill(rr(1200, 190, 600, 380, 5), '#7a6e4c', 'opacity=".52"') + `<rect x="1200" y="190" width="600" height="380" rx="5" fill="url(#chalkDust)" opacity=".28"/>` + fill(rect(1200, 190, 600, 7), '#26402f', 'opacity=".7"');
      s += fill('M1222 540Q1300 522 1380 548Q1300 532 1222 552Z', ch, 'opacity=".08"') + fill('M1620 230Q1700 214 1770 236Q1700 224 1620 240Z', ch, 'opacity=".07"');
      s += fill(rect(1170, 588, 660, 14), PAL.woodDk) + fill(rect(1170, 588, 660, 4), PAL.wood) + fill(rr(1640, 580, 46, 9, 4), '#f6f2e6') + fill(rr(1700, 582, 30, 8, 4), '#f3e3a0');
    }
    const k1 = clamp(p), k2 = clamp(p - 1), k3 = clamp(p - 2), k4 = clamp(p - 3);
    s += T(1350, 246, 'PATH A', 40, chY, k1, 'middle') + T(1650, 246, 'PATH B', 40, chY, k1, 'middle');
    if (k1 > 0) s += strokeP(`M1500 212V${f1(212 + 340 * k1)}`, ch, 3, 'opacity=".7" stroke-linecap="round"') + strokeP('M1290 256H1410M1590 256H1710', ch, 2.4, `opacity="${f2(.7 * k1)}"`);
    s += T(1226, 300, 'Pay 5 coins', 30, ch, k2) + T(1226, 350, '\u2192 "500 coins!"', 32, ch, k2 - .2) + T(1226, 404, 'Evidence:', 28, ch, k2 - .4) + T(1356, 406, '???', 34, chP, k2 - .6);
    s += T(1522, 300, 'Pay 5 coins', 30, ch, k3) + T(1522, 346, '\u2192 10 cups \u00d7 1 coin', 28, ch, k3 - .2, 'start', 268) + T(1540, 384, '= 10 coins', 32, chY, k3 - .4) + T(1524, 416, '(if every cup sells)', 26, ch, k3 - .6, 'start', 260);
    s += T(1522, 466, '+ new skills', 30, ch, k4) + T(1522, 512, '+ happy neighbors', 30, ch, k4 - .4, 'start', 262);
    if (o.hl) { const x = o.hl === 'A' ? 1210 : 1508; s += fill(rect(x, 212, 284, 340), '#fff6d8', 'opacity=".08"'); }
    return s;
  };

  // ── The Owl's Deep Dive ──
  // Bastiat's broken window as a storybook vignette (objects only: a stray ball and a cracked pane, no figures).
  // Origin: centre; 800 x 560 at s 1. o: ball 0..1 (flies in from the left, bounces away), crack 0..1, pane 0..1 (the
  // new pane slides in; the crack goes), coins 0..1 (three coins drop into the glazier's tin), ghosts 0..1 (what is
  // not seen: the shoes and the book the shopkeeper would have bought, faint, each wearing a ghost tag), t
  E6.brokenWindow = (o = {}) => {
    const t = o.t || 0;
    let s = fill('M-400 -280H400V280H-400Z', '#f4ecd8') + fill('M-400 140H400V280H-400Z', mx(PAL.paper3, PAL.ochreLit, .2)) + pat('M-400 140H400V280H-400Z', 'brick', 'd', .1);
    // the shop front: a coral wall, an awning, the window with its glazing bars
    s += fill('M-300 -240H300V150H-300Z', PAL.coralLit) + clipFill('M-300 -240H300V150H-300Z', 'M160 -260H320V160H140Z', PAL.coral) + pat('M-300 -240H300V150H-300Z', 'brick', 'd', .1);
    let aw = ''; for (let i = 0; i < 8; i++) aw += fill(`M${-310 + i * 77.5} -240H${-232.5 + i * 77.5}L${-240 + i * 77.5} -190Q${-271 + i * 77.5} -176 ${-302 + i * 77.5} -190Z`, i % 2 ? PAL.milk : PAL.teal);
    s += aw + fill(rect(-310, -246, 620, 10), PAL.tealDk);
    const win = 'M-220 -160H220V90H-220Z', pane = 'M-6 -156H214V-40H-6Z';
    s += fill(rect(-236, -176, 472, 282), PAL.woodDk) + fill(win, '#bfdce0') + fill('M-220 -160H-60L-140 90H-220Z', '#e0f0f0', 'opacity=".5"');
    // shop goods behind the glass: a shoe, a book, a hat (soft)
    s += opq(.55, PROP.shoes6({ x: -120, y: 60, s: .7 }) + PROP.oldBook6({ x: 90, y: 50, s: .5, title: '' }));
    const cr = clamp(o.crack || 0), nw = clamp(o.pane || 0);
    if (cr > 0 && nw < 1) { let d = ''; const cx = 110, cy = -100; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .3, r = (40 + hash(i) * 70) * cr; d += `M${cx} ${cy}L${f1(cx + Math.cos(a) * r * .5)} ${f1(cy + Math.sin(a) * r * .5 + 6)}L${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}`; } s += clipG(pane, strokeP(d, '#ffffff', 3.4, `opacity="${f2(1 - nw)}" stroke-linejoin="round"`) + strokeP(d, '#5a7a84', 1.2, `opacity="${f2(.6 * (1 - nw))}"`)); }
    if (nw > 0) s += Gt(0, -260 * (1 - Ease.out(nw)), 1, 0, fill(pane, '#d8eef0', 'opacity=".9"') + fill('M10 -150L60 -150L20 -46L-4 -46Z', '#ffffff', 'opacity=".6"'));
    s += strokeP('M-6 -160V90M-220 -40H220', PAL.woodDk, 12);
    s += fill(rect(-250, 96, 500, 18), PAL.woodLit) + fill(rect(-250, 108, 500, 6), PAL.wood);
    // the glazier's tin on the pavement
    const tin = 'M230 240L236 180H300L306 240Z';
    s += fill(tin, PAL.greyL) + clipFill(tin, 'M282 170H320V250H280Z', PAL.grey) + fill(ellD(268, 180, 32, 6), PAL.greyD) + (o.label === false ? '' : txt(268, 222, 'GLAZIER', 10, PAL.slateDk, { font: 'Nunito', weight: 900 }));
    const cn = clamp(o.coins || 0); for (let i = 0; i < 3; i++) { const k = clamp(cn * 3 - i); if (k > 0 && k < 1) s += coinV(268 + (i - 1) * 10, lerp(40, 176, Ease.in(k)), 11, { spin: t * 12 + i }); }
    // the ball: flies in from the left, hits, drops and bounces away
    const bl = clamp(o.ball || 0);
    if (bl > 0 && bl < 1) { let x, y; if (bl < .4) { const u = bl / .4; x = lerp(-520, 110, u); y = lerp(-20, -100, u) - Math.sin(u * Math.PI) * 60; } else { const u = (bl - .4) / .6; x = lerp(110, -330, u); y = lerp(-100, 220, Math.min(1, u * 1.6)) - (u > .62 ? Math.sin((u - .62) / .38 * Math.PI) * 70 : 0); } s += shadowV(x, 236, 26, 5, .5) + ball(x, y, 24, PAL.verm) + strokeP(`M${f1(x - 24)} ${f1(y)}Q${f1(x)} ${f1(y - 12)} ${f1(x + 24)} ${f1(y)}`, PAL.milk, 3); }
    const gh = clamp(o.ghosts || 0);
    if (gh > 0) s += opq(gh * .9, PROP.shoes6({ x: -300, y: 250, s: .8, ghost: true }) + PROP.ghostPriceTag({ x: -300, y: 120, s: .32, t, text: ['SHOES'], turn: 1, string: false, glow: .5 }) + PROP.oldBook6({ x: -130, y: 250, s: .6, ghost: true, title: '' }) + PROP.ghostPriceTag({ x: -130, y: 120, s: .32, t: t + 1, text: ['A BOOK'], turn: 1, string: false, glow: .5 }));
    s += strokeP('M-400 -280H400V280H-400Z', PAL.woodDk, 10);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // a pair of shoes (Bastiat's unseen purchase). Origin: base centre; 150 x 60 at s 1. o: ghost (pale, translucent)
  PROP.shoes6 = (o = {}) => {
    const c = o.ghost ? GH.fill : PAL.wood, cd = o.ghost ? GH.rim : PAL.woodDk;
    const shoe = dx => Gt(dx, 0, 1, 0, fill('M-34 0Q-36 -30 -20 -36Q-8 -40 0 -28Q14 -20 34 -14Q40 -8 38 0Z', c) + fill('M-34 0H38V-5H-34Z', cd) + strokeP('M-14 -30L-4 -24M-10 -34L0 -28', o.ghost ? GH.soft : PAL.paper, 2));
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, shadowV(0, 2, 80, 6, o.ghost ? .2 : .5) + shoe(-36) + shoe(38), o.ghost ? 'opacity=".7"' : '');
  };
  // an old leather book (source cards; Hazlitt's little classic). Origin: base centre when closed (o.open: spread,
  // origin the spine foot). ~120 x 150 at s 1. o: title (spine/cover words), col, open, quill (a quill beside it), ghost
  PROP.oldBook6 = (o = {}) => {
    const c = o.ghost ? GH.fill : (o.col || '#8a4a3a'), cd = o.ghost ? GH.rim : dk(c, .2);
    let s = shadowV(0, 2, 70, 6, o.ghost ? .2 : .5);
    if (o.open) {
      s += fill('M-130 -20Q-70 -34 0 -18Q70 -34 130 -20V0Q70 -14 0 2Q-70 -14 -130 0Z', cd) + fill('M-124 -26Q-66 -40 0 -24V-6Q-66 -20 -124 -6Z', '#f6ecd4') + fill('M0 -24Q66 -40 124 -26V-6Q66 -20 0 -6Z', '#efe2c4');
      let ln2 = ''; for (let i = 0; i < 4; i++) ln2 += `M${-110} ${-28 + i * 5 - 2}Q-60 ${-38 + i * 5} -14 ${-26 + i * 5}M14 ${-26 + i * 5}Q60 ${-38 + i * 5} 110 ${-28 + i * 5 - 2}`;
      s += strokeP(ln2, PAL.inkSoft, 1.4, 'opacity=".4"');
    } else {
      s += fill('M-56 0V-150H50Q58 -150 58 -142V0Z', c) + fill('M30 0V-150H50Q58 -150 58 -142V0Z', cd) + fill('M-56 -8H56V0H-56Z', '#f2e6cc') + fill(rect(-56, -130, 86, 8), PAL.gold) + fill(rect(-56, -30, 86, 8), PAL.gold);
      if (o.title) s += txt(-12, -80, o.title, 16, PAL.goldLit, { font: 'Fraunces', weight: 900, max: 76 });
      s += strokeP('M-46 -118Q-12 -124 20 -118', lit(c, .2), 2, 'opacity=".6"');
    }
    if (o.quill) s += Gt(92, -10, 1, 24, fill('M0 0L4 -120Q30 -100 26 -40Q20 -14 4 0Z', PAL.milk) + fill('M4 0L4 -120Q30 -100 26 -40Q20 -14 4 0Z', PAL.paper2) + strokeP('M2 0L4 -118', PAL.greyD, 1.6) + fill('M-2 0L6 0L2 18Z', PAL.ink)) + Gt(150, 0, 1, 0, fill('M-16 0L-14 -26H14L16 0Z', PAL.inkSoft) + fill(ellD(0, -26, 14, 4), PAL.ink));
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s, o.ghost ? 'opacity=".75"' : '');
  };
  // a school lunch tray ("no such thing as a free lunch"): sandwich, apple, milk carton, a ghost tag on the sandwich.
  // Origin: centre; 300 x 160 at s 1 (seen from slightly above). o: tag 0..1 (the ghost tag appears), tagText, t
  PROP.lunchTray6 = (o = {}) => {
    const t = o.t || 0;
    let s = shadowV(0, 70, 170, 14, .5) + fill('M-150 -60H150L164 60H-164Z', PAL.tealLit) + fill('M-140 -52H140L152 52H-152Z', lit(PAL.tealLit, .12)) + fill('M-164 56H164V66H-164Z', PAL.tealDk);
    s += fill('M-120 20L-40 -30L20 20Z', '#f0d8a0') + fill('M-120 20L-40 -30L20 20L20 30L-120 30Z', '#e0bf80') + fill('M-116 16L20 16L20 22L-116 22Z', PAL.sage) + fill('M-112 10L16 10V16H-112Z', PAL.coral);
    s += ball(70, 0, 26, PAL.verm) + fill('M70 -26Q74 -40 84 -42', 'none') + strokeP('M70 -24Q72 -36 80 -40', PAL.woodDk, 3) + leaf(86, -38, .25, 60, PAL.sage);
    s += fill('M106 -40H140V30H106Z', PAL.milk) + fill('M126 -40H140V30H126Z', PAL.paper2) + fill('M106 -40L123 -56L140 -40Z', PAL.paper3) + fill(rect(106, -14, 34, 14), PAL.skyTop);
    if (o.tag) s += PROP.ghostPriceTag({ x: -40, y: -120, s: .45, t, p: clamp(o.tag), text: o.tagText || ['YOUR LUNCH', 'COST SOMEONE', 'SOMETHING'], turn: o.turn ?? 0 });
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // a phone with a "FREE" app (o11). Origin: centre; 180 x 320 at s 1. o: tap 0..1 (the app tile presses), tag 0..1
  // (a ghost tag floats out: TIME / ATTENTION / DATA), turn (that tag's turn), t
  PROP.leafPhone6 = (o = {}) => {
    const t = o.t || 0;
    let s = fill('M-80 -150Q-90 -150 -90 -140V140Q-90 150 -80 150H80Q90 150 90 140V-140Q90 -150 80 -150Z', PAL.slateDk) + fill('M-76 -130H76V128H-76Z', '#eaf4f2') + circ(0, 139, 6, PAL.slate);
    const tiles = [[-46, -90, PAL.coral], [0, -90, PAL.honey], [46, -90, PAL.sage], [-46, -40, PAL.plumLit], [46, -40, PAL.tealLit], [-46, 10, PAL.rose], [0, 10, PAL.ochreLit], [46, 10, PAL.slateLit]];
    tiles.forEach(([x, y, c]) => s += fill(rect(x - 18, y - 18, 36, 36), c, 'rx="8"'));
    const pr = clamp(o.tap || 0), sc = 1 - Math.sin(pr * Math.PI) * .12;
    s += Gt(0, -40, sc, 0, fill('M-22 -22H22V22H-22Z', PAL.gold, 'rx="9"') + star4(0, -2, 12, PAL.milk) + fill(rect(-20, 10, 40, 11), PAL.verm) + txt(0, 19, 'FREE', 10, PAL.milk, { font: 'Nunito', weight: 900 }));
    s += fill('M-76 60H76V128H-76Z', '#dfeceb') + txt(0, 100, 'Get it FREE!', 14, PAL.slateDk, { font: 'Nunito', weight: 900 });
    if (o.tag) s += PROP.ghostPriceTag({ x: 150, y: -160, s: .5, t, p: clamp(o.tag), turn: o.turn ?? 1, text: ['TIME', 'ATTENTION', 'DATA'] });
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
  // o13: Bea's waggle dance path across the library desk (a figure-eight with a straight waggle run). u 0..1 over the
  // dance; returns {x, y, rot, waggle} in desk-local units (centre 0,0, run along +x, ~300 wide): add the desk spot
  E6.waggleAt = (u) => {
    const k = ((u % 1) + 1) % 1, loop = Math.floor(u * 2) % 2, v = (u * 2) % 1;
    if (v < .45) { const w = v / .45; return { x: lerp(-120, 120, w), y: Math.sin(w * Math.PI * 10) * 6, rot: Math.sin(w * Math.PI * 10) * 14, waggle: 1 }; }
    const w = (v - .45) / .55, a = Math.PI * w, sd = loop ? 1 : -1;
    return { x: 120 * Math.cos(a), y: sd * 70 * Math.sin(a), rot: 180 - sd * (w * 180) + (k * 0), waggle: 0 };
  };
  // a big book falling flat onto the desk (and the bee beneath it). Origin: the landing spot (the book's base centre).
  // o: p 0..1 (falls from 300 px above, tumbling, lands at .7, a little bounce), thumb 0..1 (a small bee arm pokes out
  // from under it with a thumbs-up), t
  PROP.bookFall6 = (o = {}) => {
    const p = clamp(o.p ?? 1), t = o.t || 0;
    const fall = p < .7 ? Ease.in(p / .7) : 1, y = -300 * (1 - fall) - (p > .7 ? Math.sin(clamp((p - .7) / .3) * Math.PI) * 10 : 0), rot = (1 - fall) * -60;
    let s = '';
    if (p > .7) s += shadowV(0, 2, 110, 8, .6);
    const th = clamp(o.thumb || 0);
    if (th > 0) s += Gt(80, -10, 1, -20 * th, strokeP(`M0 0Q${f1(20 * th)} ${f1(-8 * th)} ${f1(34 * th)} ${f1(-22 * th)}`, '#3a3030', 5, 'stroke-linecap="round"') + Gt(34 * th, -22 * th, th * 1.6, 0, circ(0, 0, 7, PAL.honey) + fill('M-2 -6V-18Q0 -22 3 -18V-6Z', PAL.honey)));
    const bk = 'M-110 0V-34H104Q112 -34 112 -26V0Z';
    s += Gt(0, y, 1, rot, fill(bk, PAL.tealDk) + fill('M70 0V-34H104Q112 -34 112 -26V0Z', dk(PAL.tealDk, .15)) + fill('M-110 -6H112V0H-110Z', '#f2e6cc') + fill(rect(-100, -24, 120, 6), PAL.gold) + (p < .7 ? fill(`M-104 -34L-60 ${f1(-34 - 40 * Math.abs(Math.sin(t * 20)))}L0 -34Z`, '#f6ecd4') : ''));
    if (p > .7 && p < 1) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, r = 110 + (p - .7) * 200; s += circ(Math.cos(a) * r, -Math.sin(a) * 20 - 4, 4, PAL.paper3, `opacity="${f2(1 - (p - .7) / .3)}"`); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };

  // ── Seed Recap: an acorn wearing tiny reading glasses (each acorn on the recap board). Origin: as GEO.acorn (the
  // acorn's centre); ~80 x 110 at s 1. o: lit (true: the answered glow), glint 0..1
  PROP.specsAcorn6 = (o = {}) => {
    let s = '';
    if (o.lit) s += `<circle r="90" fill="url(#stGlow)" opacity=".8"/>`;
    s += GEO.acorn(0, 0, 1, { col: o.lit ? PAL.honey : PAL.ochre, cap: PAL.woodDk });
    s += strokeP('M-24 0H-6M6 0H24', PAL.goldDk, 3) + circ(-15, 2, 10, '#ffffff', 'opacity=".35"') + circ(15, 2, 10, '#ffffff', 'opacity=".35"');
    s += `<circle cx="-15" cy="2" r="10" fill="none" stroke="${PAL.goldDk}" stroke-width="3.4"/><circle cx="15" cy="2" r="10" fill="none" stroke="${PAL.goldDk}" stroke-width="3.4"/>`;
    s += circ(-15, 4, 2.4, PAL.ink) + circ(15, 4, 2.4, PAL.ink) + strokeP('M-6 18Q0 22 6 18', PAL.ink, 2) + strokeP('M-25 -2L-30 -8M25 -2L30 -8', PAL.goldDk, 2.4);
    if (o.glint) s += star4(22, -8, 10 * o.glint, '#ffffff', o.glint);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };

  // ── motion paths ──
  // b30: the coin flip at the stand: from Benny's hand at `from` up high, drifting toward the creek, caught at `to`.
  // u 0..1 -> {x, y, spin, s}; default from = [930, 760], to = [1010, 740], the arc peaks ~420 px up and drifts right
  E6.coinFlip = (u, from = [930, 760], to = [1010, 740]) => {
    const k = clamp(u), x = lerp(from[0], to[0], k) + Math.sin(k * Math.PI) * 340 * (k < .8 ? 1 : (1 - k) * 5 * .6 + .4), y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 420;
    return { x, y, spin: k * 38, s: 1 - Math.sin(k * Math.PI) * .25 };
  };
  // b21: a leaf blowing past left to right across the stand. u 0..1 -> {x, y, rot}
  E6.blowLeaf = (u) => { const k = clamp(u); return { x: lerp(-100, 2020, k), y: 900 - Math.sin(k * Math.PI) * 120 + Math.sin(k * 20) * 24, rot: k * 900 }; };

  // ── the Ep7 teaser glimpses (n01-n03) ──
  // an upturned barrel (Sammy sings on it). Origin: base centre; 120 x 140 at s 1
  PROP.barrel6 = (o = {}) => { const b = 'M-52 0Q-62 -70 -52 -140H52Q62 -70 52 0Z'; return Gt(o.x || 0, o.y || 0, o.s || 1, 0, shadowV(0, 2, 70, 8, .6) + fill(b, PAL.wood) + clipFill(b, 'M20 -150H70V6H16Z', PAL.woodDk) + pat(b, 'stripes', 'd', .14) + fill('M-58 -30H58V-20H-58ZM-58 -120H58V-110H-58Z', PAL.greyD) + fill(ellD(0, -140, 52, 10), PAL.woodLit) + lune(0, -140, 52, 10, 330, 150, PAL.wood)); };
  // an upturned acorn cap with coins landing in it. Origin: base centre; 90 x 40 at s 1. o: coins n, drop 0..1 (the next)
  PROP.acornCap6 = (o = {}) => {
    let s = shadowV(0, 2, 50, 5, .6) + fill('M-44 -30Q-42 0 0 2Q42 0 44 -30Z', PAL.woodDk) + clipFill('M-44 -30Q-42 0 0 2Q42 0 44 -30Z', 'M-50 -40H0V6H-50Z', lit(PAL.woodDk, .14)) + pat('M-44 -30Q-42 0 0 2Q42 0 44 -30Z', 'lattice', 'l', .4) + fill(ellD(0, -30, 44, 9), dk(PAL.woodDk, .3));
    for (let i = 0; i < (o.coins || 0); i++) s += Gt(-16 + i * 14, -30 - (i % 2) * 3, 1, 0, `<g transform="scale(1 .5)">${coinV(0, 0, 11)}</g>`);
    if (o.drop > 0 && o.drop < 1) s += coinV(0, lerp(-220, -34, Ease.in(o.drop)), 11, { spin: o.drop * 20 });
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };
  // FELIX'S GIVE-TO-GET FUND, a hand-lettered sign on a stick. Origin: the stick's foot; ~170 x 260 at s 1
  PROP.fundSign6 = (o = {}) => Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, fill('M-5 0V-170H5V0Z', PAL.woodDk) + fill('M-84 -250H84V-150H-84Z', PAL.milk) + fill('M44 -250H84V-150H40Z', PAL.paper2) + strokeP('M-76 -242H76V-158H-76Z', PAL.plum, 3) + txt(0, -222, "FELIX'S", 18, PAL.plum, { font: 'Fraunces', weight: 900 }) + txt(0, -194, 'GIVE-TO-GET', 22, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 150 }) + txt(0, -166, 'FUND', 20, PAL.plum, { font: 'Fraunces', weight: 900 }) + coinV(-64, -166, 9) + coinV(64, -166, 9));
  // three glowing jars GIVE / SAVE / SPEND. Origin: the middle jar's base; 420 wide at s 1. o: glow 0..1, t
  PROP.threeJars6 = (o = {}) => {
    const t = o.t || 0, gl = o.glow ?? 1; let s = '';
    [['GIVE', PAL.rose], ['SAVE', PAL.tealLit], ['SPEND', PAL.honeyLit]].forEach(([w, c], i) => {
      const x = (i - 1) * 140, j = 'M-44 -120Q-50 -112 -50 -100V-8Q-50 0 -42 0H42Q50 0 50 -8V-100Q50 -112 44 -120Z';
      s += Gt(x, 0, 1, 0, `<ellipse cy="-60" rx="110" ry="110" fill="url(#stGlow)" opacity="${f2(.5 * gl * (.8 + .2 * Math.sin(t * 2 + i)))}"/>` + shadowV(0, 2, 56, 6, .5) + fill(j, mx('#e4f0ee', c, .25), 'opacity=".8"') + strokeP(j, '#bcd6d4', 3) + fill(rect(-48, -134, 96, 16), PAL.woodLit) + fill(rect(14, -134, 34, 16), PAL.wood) + fill(rect(-40, -80, 80, 34), c) + txt(0, -56, w, 20, PAL.inkSoft, { font: 'Fraunces', weight: 900, max: 72 }) + fill('M-38 -110L-30 -110L-32 -14L-40 -16Z', '#ffffff', 'opacity=".55"'));
    });
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, s);
  };

  /* ═════════════════════════════ ICONS (±50 px, for FX.vocab) ═════════════════════════════ */
  const ig = (s, c) => `<g transform="scale(${s})">${c}</g>`;
  ICON.ghostTag = (s = 1) => ig(s, PROP.ghostPriceTag({ s: .3, t: 0, glow: 0, string: false, oo: 0 }));
  ICON.cost = (s = 1) => ig(s, fill('M-30 -20Q-34 24 0 30Q34 24 30 -20Z', PAL.teal) + clipFill('M-30 -20Q-34 24 0 30Q34 24 30 -20Z', 'M4 -30H40V40H4Z', PAL.tealDk) + strokeP('M-20 -20Q0 -8 20 -20', PAL.milk, 4) + Gt(0, -34, 1, 0, coinV(-12, 0, 11) + coinV(12, -4, 11)) + strokeP('M34 -6L50 -6M44 -12L50 -6L44 0', PAL.verm, 4, 'stroke-linecap="round" stroke-linejoin="round"'));
  ICON.benefit = (s = 1) => ig(s, fill('M0 30C-34 8 -40 -14 -26 -26C-14 -34 -4 -26 0 -18C4 -26 14 -34 26 -26C40 -14 34 8 0 30Z', PAL.coral) + clipFill('M0 30C-34 8 -40 -14 -26 -26C-14 -34 -4 -26 0 -18C4 -26 14 -34 26 -26C40 -14 34 8 0 30Z', 'M0 -40H50V40H0Z', PAL.coralDk) + star4(-14, -14, 9, PAL.milk) + leaf(30, -34, .35, 40, PAL.sage));

  /* ═════════════════════════════ CHARACTERS ═════════════════════════════ */
  // depth-matched end of the group that opens at index gi (returns the index of its '</g>', or -1)
  function groupEnd(s, gi) { if (gi < 0) return -1; const re = /<g[\s>]|<\/g>/g; re.lastIndex = gi; let d = 0, m; while ((m = re.exec(s))) { if (m[0] === '</g>') { if (--d === 0) return m.index; } else d++; } return -1; }
  const unplace = str => str.slice(str.indexOf('>') + 1, -4);
  const ORIGIN = { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1 };
  const sweatDrops = (pts, t, k = 1) => pts.map(([x, y], i) => { const ph = (t * .9 + i * .37) % 1, yy = y + ph * 26; return opq(k * (1 - ph * .6), fill(`M${f1(x)} ${f1(yy - 12)}Q${f1(x - 7)} ${f1(yy)} ${f1(x)} ${f1(yy + 4)}Q${f1(x + 7)} ${f1(yy)} ${f1(x)} ${f1(yy - 12)}Z`, '#cfe6ec') + fill(`M${f1(x - 2)} ${f1(yy - 4)}q-1 3 1 4`, PAL.milk)); }).join('');

  // ───────── BENNY: hands anywhere, held props, coin eyes, lids, the wilt ─────────
  // The recurring rig (v2/chars_a.js, with Ep4's o.sketch) draws everything it already knows unchanged. New:
  //  o.handN / o.handF [x,y] rig-local hand positions (shoulders at (30,-138) near / (-26,-138) far); o.holdN / o.holdF
  //  SVG drawn at that hand (origin = the hand centre), under the fingers; new poses (hands set for you): pouch (the coin
  //  pouch held upside down, o.shake 0..1 phase, o.moth), blueprint (o.plan = PROP.berryPlan6 options), lever (o.knob
  //  [x,y]: the hand on the Squeeze-o-Matic's knob, rig-local), hammer (o.p 0..1 swing), saw (o.p stroke), coinUp (the
  //  coin held high; o.coinSpin), flip (the throwing hand up and open), catch (both hands up, cupped), fingers (o.n 1..5
  //  fingers counted), cups (carrying a cup stack), lean (both hands on the counter)
  //  o.coinEyes 0..1 (his eyes become two shining coins), o.lids 0..1, o.dreamy (lids + looking up + smile),
  //  o.wilt 0..1 (the smile slowly wilts: lids, then a flat mouth, the cap sagging), o.sweat 0..1
  const BEN6 = CH.benny;
  const BNP = { limb: '#5f8a3a', limbFar: dk('#5f8a3a', .14), limbDk: dk('#5f8a3a', .24), hand: '#b0d184', handLit: '#c6e0a2', handDk: '#93b86a', bean: '#8cb45a', seam: dk('#8cb45a', .34) };
  // copies of chars_a.js's limbV / bennyHand / bennyArm (so the default arms can be found byte for byte)
  function limbVb(x0, y0, cx, cy, x1, y1, w0, w1, col, shade, o = {}) {
    const n = 10, A = [], Bq = [], S = [];
    const mt = [(x1 - x0), (y1 - y0)];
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
  const bHand = (x, y, far) => { const c = far ? BNP.handDk : BNP.hand; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="${c}"/>` + lune(x, y, 10, 10, 330, 100, far ? dk(BNP.handDk, .12) : BNP.handDk) + lune(x, y, 9.4, 9.4, 170, 270, far ? BNP.hand : BNP.handLit); };
  const bArmOnly = (sx, sy, [hx, hy], bend, far) => limbVb(sx, sy, (sx + hx) / 2 + bend, (sy + hy) / 2 + 18, hx, hy, 7.5, 6.5, far ? BNP.limbFar : BNP.limb, far ? dk(BNP.limbFar, .14) : BNP.limbDk, { cap0: true });
  const bArm = (sx, sy, h, bend, far) => bArmOnly(sx, sy, h, bend, far) + bHand(h[0], h[1], far);
  const BN_FAR0 = bArm(-26, -138, [-54, -78], -10, true), BN_NEAR0 = bArm(30, -138, [56, -80], 10, false);
  const BN_POSE = new Set(['pouch', 'blueprint', 'lever', 'hammer', 'saw', 'coinUp', 'flip', 'catch', 'fingers', 'cups', 'lean']);
  function bennyHands(o, t) {
    const p = o.p ?? ((t * 1.6) % 1);
    switch (o.pose) {
      case 'pouch': { const sh = -Math.abs(Math.sin((o.shake ?? 0) * Math.PI * 2)) * 16; return { F: [18, -178 + sh], N: [58, -182 + sh], holdN: PROP.coinPouch ? Gt(38, -160 + sh, 1, 0, PROP.coinPouch(0, 0, .62, { rot: 180, open: 1, coins: false })) : '' }; }
      case 'blueprint': return { F: [-34, -150], N: [74, -152], holdN: PROP.berryPlan6({ x: 20, y: -164, s: .42, ...(o.plan || {}) }) };
      case 'lever': return { F: [-36, -100], N: o.knob || [92, -170] };
      case 'hammer': { const a = Math.sin(p * Math.PI * 2), hx = 70 + a * 8, hy = -150 + a * 34; return { F: [-20, -96], N: [hx, hy], holdN: PROP.hammer ? PROP.hammer(hx - 4, hy + 16, .62, { rot: 60 - a * 50 }) : '' }; }
      case 'saw': { const dx = Math.sin(p * Math.PI * 2) * 22; return { F: [-30, -100], N: [62 + dx, -112], holdN: PROP.saw6({ x: 62 + dx, y: -112, s: .72, rot: 18 }) }; }
      case 'coinUp': return { F: [-50, -80], N: [64, -262], holdN: coinV(64, -286, 15, { glow: .8, spin: o.coinSpin }) };
      case 'flip': return { F: [-50, -80], N: [74, -232] };
      case 'catch': return { F: [-58, -226], N: [72, -236] };
      case 'fingers': return { F: [-50, -80], N: [72, -200], fingers: o.n ?? 3 };
      case 'cups': return { F: [6, -112], N: [54, -116], holdN: PROP.cupStack6({ x: 30, y: -96, n: o.cups ?? 10, s: .9 }) };
      case 'lean': return { F: [-6, -104], N: [74, -106] };
    }
    return null;
  }
  CH.benny = function (o) {
    const mine = o && !o.flour && o._g === undefined && (o.handN || o.handF || BN_POSE.has(o.pose) || o.coinEyes || o.lids || o.dreamy || o.wilt || o.sweat || o.holdN || o.holdF);
    if (!mine) return BEN6(o);
    const t = o.t || 0, H = bennyHands(o, t) || {};
    const wilt = clamp(o.wilt || 0);
    const mood = o.mood || (wilt > .65 ? 'worried' : o.dreamy ? 'happy' : 'happy');
    const basePose = (BN_POSE.has(o.pose) || o.handN || o.handF) ? 'idle' : o.pose;
    let s = unplace(BEN6({ ...o, ...ORIGIN, pose: basePose, mood, look: o.dreamy && !o.look ? [.3, -.8] : o.look, talk: wilt > .65 ? 0 : o.talk }));
    const F = o.handF || H.F, N = o.handN || H.N;
    if (F) { const i = s.indexOf(BN_FAR0); if (i >= 0) s = s.slice(0, i) + bArm(-26, -138, F, -10, true) + (o.holdF || '') + (o.holdF ? bHand(F[0], F[1], true) : '') + s.slice(i + BN_FAR0.length); }
    let over = '';
    if (N) {
      const i = s.lastIndexOf(BN_NEAR0);
      let arm = bArmOnly(30, -138, N, 10, false) + (o.holdN || H.holdN || '') + bHand(N[0], N[1], false);
      if (H.fingers) { const nf = Math.min(5, H.fingers); for (let k = 0; k < nf; k++) { const a = (-90 + (k - (nf - 1) / 2) * 30) * Math.PI / 180, x0 = N[0] + Math.cos(a) * 6, y0 = N[1] + Math.sin(a) * 6, x1 = N[0] + Math.cos(a) * 22, y1 = N[1] + Math.sin(a) * 22; arm = fill(band([[x0, y0], [x1, y1]], 6.5, 5.5), BNP.handDk) + arm + circ(x1, y1, 2.8, BNP.hand); } }
      if (i >= 0) s = s.slice(0, i) + arm + s.slice(i + BN_NEAR0.length);
    }
    // face overlays (Benny's face lives in the body group: no head group of its own)
    const lids = Math.max(clamp(o.lids || 0), o.dreamy ? .42 : 0, wilt > .3 ? lerp(0, .4, clamp((wilt - .3) / .5)) : 0);
    if (lids > .02) { const lid = (cx, cy, rx, ry) => { const yC = cy - ry + 2 * ry * lids; return fill(`M${f1(cx - rx - 2)} ${f1(cy - ry - 3)}H${f1(cx + rx + 2)}V${f1(yC)}Q${f1(cx)} ${f1(yC + ry * .25)} ${f1(cx - rx - 2)} ${f1(yC)}Z`, BNP.bean) + strokeP(`M${f1(cx - rx - 1)} ${f1(yC)}Q${f1(cx)} ${f1(yC + ry * .25)} ${f1(cx + rx + 1)} ${f1(yC)}`, BNP.seam, 2.2); }; over += lid(-6, -198, 11, 14) + lid(20, -196, 13, 15); }
    const ce = clamp(o.coinEyes || 0);
    if (ce > 0) { over += Gt(-6, -198, Ease.back(ce), 0, coinV(0, 0, 13, { spin: t * 3 })) + Gt(20, -196, Ease.back(ce), 0, coinV(0, 0, 15, { spin: t * 3 + .4 })); over += star4(34, -222, 12 * ce * (.6 + .4 * Math.sin(t * 8)), '#fff3c4') + star4(-20, -214, 8 * ce * (.6 + .4 * Math.sin(t * 7 + 1)), '#fff3c4'); }
    if (o.sweat) over += sweatDrops([[-40, -236], [46, -226]], t, clamp(o.sweat === true ? 1 : o.sweat));
    const gi = s.indexOf('<g transform="translate(0 '), ge = groupEnd(s, gi);
    if (ge > 0 && over) s = s.slice(0, ge) + over + s.slice(ge);
    if (wilt > 0) s = `<g transform="translate(0 ${f1(wilt * 6)}) rotate(${f2(wilt * 3)} 0 -10) scale(1 ${f2(1 - wilt * .03)})">${s}</g>`;
    return place(o, s);
  };
  Object.keys(BEN6).forEach(k => { if (!(k in CH.benny)) CH.benny[k] = BEN6[k]; });

  // ───────── FELIX: sweat, shudder, tail angle ─────────
  //  o.sweat 0..1 (drops off his brow), o.shudder 0..1 (shaking all the way to the tip of his tail), o.tailA (deg: the
  //  tail's swing; + sweeps it forward over his back: polishing the kit's tag), o.visors (true: two Lucky Visors held up,
  //  one per paw; use pose 'shrug')
  const FEL6 = CH.felix;
  CH.felix = function (o) {
    if (!o || !(o.sweat || o.shudder || o.tailA !== undefined || o.visors)) return FEL6(o);
    const t = o.t || 0, sh = clamp(o.shudder || 0);
    let s = unplace(FEL6({ ...o, ...ORIGIN, pose: o.visors ? 'shrug' : o.pose }));
    if (o.tailA !== undefined || sh) { const ta = (o.tailA ?? Math.sin(t * 2.1) * 8) + sh * Math.sin(t * 57) * 9; s = s.replace(/(<g transform="translate\(-22 -92\) rotate\()(-?[\d.]+)\)/, (m, a) => `${a}${f2(ta)})`); }
    // overlays inside the head's own frame (after the boater)
    const hat = s.indexOf('<g transform="translate(6 -32) rotate('), he = groupEnd(s, hat);
    let over = '';
    if (o.sweat || sh) over += sweatDrops([[-22, -20], [82, -26], [-30, 6]], t, Math.max(sh, clamp(o.sweat === true ? 1 : +o.sweat || 0)));
    if (sh) over += strokeP('M-40 -50l-8 -6M-46 -30l-9 -2M96 -40l8 -6M100 -20l9 -2', FX6ink, 2.4, `opacity="${f2(sh * .7)}" stroke-linecap="round"`);
    if (he > 0 && over) s = s.slice(0, he + 4) + over + s.slice(he + 4);
    if (o.visors) s += PROP.luckyVisor6({ x: -80, y: -190, s: .8, rot: -10 + Math.sin(t * 6) * 4 }) + PROP.luckyVisor6({ x: 86, y: -192, s: .8, rot: 10 - Math.sin(t * 6) * 4 });
    if (sh) s = `<g transform="translate(${f2(Math.sin(t * 71) * 3 * sh)} ${f2(Math.sin(t * 53) * 1.5 * sh)}) rotate(${f2(Math.sin(t * 64) * 1.2 * sh)} 0 -10)">${s}</g>`;
    return place(o, s);
  };
  const FX6ink = PAL.inkSoft;
  Object.keys(FEL6).forEach(k => { if (!(k in CH.felix)) CH.felix[k] = FEL6[k]; });

  // ───────── SAMMY: the bedsheet (cape and ghost costume), the purple squirt, the lick ─────────
  //  o.sheet 0..1 (wearing the small white sheet with eyeholes: k00; o.slip 0..1 slides it down over his eyes: k06),
  //  o.cape 0..1 (the bedsheet trailing behind him like a cape, knotted at his neck: a27; streams out when flying),
  //  o.squirt 0..1 (purple berry-ade splashed over his face, dripping: b18/b19), o.lick 0..1 (a happy lick of the beak)
  const SAM6 = CH.sammy;
  CH.sammy = function (o) {
    if (!o || !(o.sheet || o.cape || o.squirt || o.lick)) return SAM6(o);
    const t = o.t || 0, fly = o.pose === 'fly' || o.pose === 'hover';
    const bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5;
    let s = unplace(SAM6({ ...o, ...ORIGIN }));
    // face overlays inside the head-tilt group
    const hg = s.indexOf(' 10 -80)">'), hs = hg > 0 ? s.lastIndexOf('<g', hg) : -1, he = groupEnd(s, hs);
    const hx = 14, hy = -102 + (o.headDy || 0);
    let face = '';
    const sq = clamp(o.squirt || 0);
    if (sq > 0) { face += opq(sq, fill(blob(hx + 18, hy - 2, 24, 18, 4, .2, 14), JUICE, 'opacity=".78"') + fill(blob(hx - 8, hy + 6, 10, 8, 7, .3, 10), JUICE, 'opacity=".7"') + circ(hx + 26, hy - 10, 4, JUICE_LIT, 'opacity=".8"')); for (let i = 0; i < 3; i++) { const ph = (t * .7 + i * .33) % 1; face += opq(sq * (1 - ph), fill(`M${f1(hx + 4 + i * 14)} ${f1(hy + 14 + ph * 30)}q-4 6 0 9q4 -3 0 -9Z`, JUICE)); } }
    const lk = clamp(o.lick || 0);
    if (lk > 0) { const a = Math.sin(lk * Math.PI); face += Gt(hx + 30, hy + 5, 1, 0, fill(`M2 2Q${f1(10 + a * 8)} ${f1(-4 - a * 10)} ${f1(20 + a * 4)} ${f1(-2 - a * 6)}Q${f1(14 + a * 6)} ${f1(6)} 2 6Z`, '#e98a9a')); }
    if (he > 0 && face) s = s.slice(0, he) + face + s.slice(he);
    // the cape (behind everything) and its knot (over the scarf)
    const cp = clamp(o.cape || 0);
    if (cp > 0) {
      const L = (fly ? 210 : 120) * cp, n = 10, C = [], W = [];
      for (let i = 0; i <= n; i++) { const k = i / n, wv = Math.sin(t * (fly ? 13 : 2.6) - k * 6) * (fly ? 16 : 4) * k; C.push(fly ? [-6 - L * k, -76 + bob + 16 * k + wv] : [-8 - L * .45 * k + wv, -76 + L * .62 * k]); W.push(9 + (fly ? 44 : 30) * Math.pow(k, .8)); }
      const top = [], bot = [];
      C.forEach(([x, y], i) => { const a = C[Math.max(0, i - 1)], b2 = C[Math.min(n, i + 1)]; let dx = b2[0] - a[0], dy = b2[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; top.push([x + dy * W[i], y - dx * W[i]]); bot.push([x - dy * W[i], y + dx * W[i]]); });
      const e0 = top[n], e1 = bot[n], em = [(e0[0] + e1[0]) / 2 + (fly ? -14 : 0) * Math.sin(t * 9), (e0[1] + e1[1]) / 2 + (fly ? 0 : 10)];
      const cd = spline(top) + `Q${P2(em[0] - (fly ? 18 : 0), em[1] - (fly ? 0 : -8))} ${P2(e1[0], e1[1])}` + 'L' + spline(bot.slice().reverse()).slice(1) + 'Z';
      const under = 'M' + pts(C) + 'L' + pts(bot.slice().reverse()) + 'Z';
      s = fill(cd, PAL.milk) + clipG(cd, fill(under, PAL.paper2)) + strokeP(spline(C.map(([x, y], i) => [x, y - W[i] * .45])), PAL.paper3, 3, 'opacity=".8" fill="none"') + strokeP(spline(C.map(([x, y], i) => [x, y + W[i] * .5])), dk(PAL.paper2, .08), 2.4, 'opacity=".8" fill="none"') + s;
      s += Gt(-2, -76 + bob, 1, 0, ball(0, 0, 9, PAL.milk, .14, .1) + fill('M-4 6Q-10 16 -6 24Q0 16 2 8Z', PAL.paper2) + fill('M4 6Q10 16 6 22Q2 14 0 8Z', PAL.milk));
    }
    // the ghost costume over everything
    const sh = clamp(o.sheet || 0);
    if (sh > 0) {
      // fitted to the slim sparrow (Jan 2027): a dome over the head and crown tuft (tips reach y -157), dropping
      // past the head's sides (x -21..49) to a scalloped hem at y ~-12, so the thin legs and feet show; the cocked
      // tail tip peeks out at the back (left) on purpose
      const sl = clamp(o.slip || 0) * 30, y0 = -168 + bob + sl, yb = -12 + bob;
      let hem = ''; for (let i = 0; i < 4; i++) { const xa = 52 - i * 24, xb = xa - 24; hem += `Q${f1(xa - 12)} ${f1(yb + 6 + Math.sin(t * (fly ? 8 : 3) + i) * 4 + (i % 2) * 4)} ${f1(xb)} ${f1(yb - 2 + (i === 3 ? 2 : 0))}`; }
      const d = `M6 ${f1(y0)}C40 ${f1(y0)} 56 ${f1(y0 + 34)} 54 ${f1(-104 + bob + sl * .5)}C53 -70 50 -40 52 ${f1(yb)}${hem}C-46 -40 -48 ${f1(-96 + bob + sl * .5)} -36 ${f1(-134 + bob + sl)}C-28 ${f1(y0 + 10)} -14 ${f1(y0)} 6 ${f1(y0)}Z`;
      const holes = ellD(hx - 6, hy - 3 + bob + sl, 8, 10) + ellD(hx + 16, hy - 2 + bob + sl, 9, 11);
      s += opq(sh, `<path d="${d}${holes}" fill="${PAL.milk}" fill-rule="evenodd"/>` + clipG(d, fill(`M${hx + 10} -200H120V40H${hx - 6}Z`, PAL.paper2, 'opacity=".9"') + `<path d="${holes}" fill="none" stroke="${PAL.paper3}" stroke-width="3"/>`) + strokeP(`M-28 ${f1(-84 + bob)}Q-20 ${f1(-52 + bob)} -26 ${f1(-20 + bob)}M36 ${f1(-74 + bob)}Q42 ${f1(-46 + bob)} 38 ${f1(-20 + bob)}`, PAL.paper3, 2.6, 'opacity=".8"'));
    }
    return place(o, s);
  };
  Object.keys(SAM6).forEach(k => { if (!(k in CH.sammy)) CH.sammy[k] = SAM6[k]; });

  // ───────── HAZEL: painting the sign ─────────
  //  pose 'paint': the paint pot in her far paw, the brush in her near paw making strokes (o.stroke 0..1 phase; o.reach
  //  [x,y] moves the brush tip, rig-local, default [80,-150]). Everything else as the recurring rig (and Ep5's moods).
  const HAZ6 = CH.hazel;
  const HZ6 = { fur: '#c96c3f', furLit: '#db8857', furDk: '#a65534', furDeep: '#8a442a', arm: '#b95f37', armDk: '#94472b' };
  const hzPaw6 = (x, y, r = 7.4) => circ(x, y, r, HZ6.fur) + lune(x, y, r, r, 330, 140, HZ6.furDk) + lune(x, y, r * .9, r * .9, 170, 260, HZ6.furLit);
  const hzArm6 = (x1, y1, x2, y2, bend = 1) => limb([x1, y1], [(x1 + x2) / 2 - 6 * bend, (y1 + y2) / 2 + 10 * bend], [x2, y2], 11.5, 9, HZ6.arm, HZ6.armDk);
  CH.hazel = function (o) {
    if (!o || o.pose !== 'paint') return HAZ6(o);
    const t = o.t || 0, ph = o.stroke ?? ((t * 1.3) % 1);
    let s = unplace(HAZ6({ ...o, ...ORIGIN, pose: 'zzz' }));
    const [rx, ry] = o.reach || [80, -150], bx = rx + Math.sin(ph * Math.PI * 2) * 16, by = ry + Math.cos(ph * Math.PI * 2) * 6;
    const arms = hzArm6(-22, -104, -8, -80) + PROP.paintPot6({ x: -6, y: -56, s: .62, brush: false }) + hzPaw6(-8, -80) + hzArm6(30, -104, bx, by, -1) + PROP.brush6({ x: bx + 4, y: by - 4, s: .8, rot: 70 }) + hzPaw6(bx, by);
    const armAt = s.indexOf('fill="' + HZ6.arm + '"'), a0 = armAt > 0 ? s.lastIndexOf('<', armAt) : -1;
    if (a0 > 0 && s.slice(a0 - 4, a0) === '</g>') s = s.slice(0, a0) + arms + '</g>';
    else if (a0 > 0) { const e = s.lastIndexOf('</g>'); s = s.slice(0, a0) + arms + s.slice(e); }
    return place(o, s);
  };
  Object.keys(HAZ6).forEach(k => { if (!(k in CH.hazel)) CH.hazel[k] = HAZ6[k]; });

  // ───────── GRANDPA: looking over his spectacles ─────────
  //  o.peer 0..1: the spectacles slide down his nose, his eyes look up over them, the brows lift (s20)
  const GP6 = CH.grandpa;
  CH.grandpa = function (o) {
    if (!o || !o.peer) return GP6(o);
    const k = clamp(o.peer);
    let s = unplace(GP6({ ...o, ...ORIGIN, look: o.look || [.25 * k, -.7 * k], browLift: (o.browLift || 0) + 5 * k, lid: o.lid ?? lerp(.22, .05, k) }));
    const a = s.indexOf('<circle cx="-2" cy="-14" r="17"'), b = s.indexOf('<path d="M-47.5 -26C');
    if (a > 0 && b > a) s = s.slice(0, a) + `<g transform="translate(${f2(4 * k)} ${f2(11 * k)})">` + s.slice(a, b) + '</g>' + s.slice(b);
    return place(o, s);
  };
  Object.keys(GP6).forEach(k => { if (!(k in CH.grandpa)) CH.grandpa[k] = GP6[k]; });

  // ───────── PROFESSOR HOOT: the ghost sheet ─────────
  //  o.sheet 0..1 (wearing a bedsheet with two eyeholes over her whole self: o00), o.sheetOff 0..1 (she whips it off
  //  with a flourish: it lifts up and away to the right, spinning)
  const OWL6 = CH.owl;
  CH.owl = function (o) {
    if (!o || !(o.sheet || o.sheetOff)) return OWL6(o);
    const t = o.t || 0, off = clamp(o.sheetOff || 0), k = Ease.in(off);
    let s = unplace(OWL6({ ...o, ...ORIGIN }));
    let hem = ''; for (let i = 0; i < 7; i++) hem += `Q${f1(110 - i * 31.4 - 15.7)} ${f1(14 + Math.sin(t * 3 + i) * 5)} ${f1(110 - i * 31.4 - 31.4)} ${i % 2 ? 0 : 4}`;
    const d = `M0 -298C70 -298 104 -240 108 -170C112 -100 112 -40 110 0${hem}C-114 -40 -112 -100 -108 -170C-104 -240 -70 -298 0 -298Z`;
    const holes = ellD(-28, -198, 15, 17) + ellD(28, -198, 15, 17);
    const sheet = `<path d="${d}${off > 0 ? '' : holes}" fill="${PAL.milk}" fill-rule="evenodd"/>` + clipG(d, fill('M20 -320H140V40H10Z', PAL.paper2, 'opacity=".9"')) + strokeP('M-60 -120Q-50 -60 -60 -6M56 -110Q66 -60 60 -6', PAL.paper3, 3, 'opacity=".8"') + (off > 0 ? fill(ellD(-28, -198, 15, 17), PAL.inkSoft, 'opacity=".55"') + fill(ellD(28, -198, 15, 17), PAL.inkSoft, 'opacity=".55"') : `<path d="${holes}" fill="none" stroke="${PAL.paper3}" stroke-width="3"/>`);
    s += Gt(k * 300, -k * 360, 1 - k * .3, k * 50, sheet, off > 0 ? `opacity="${f2(1 - clamp((off - .75) * 4))}"` : '');
    return place(o, s);
  };
  Object.keys(OWL6).forEach(k => { if (!(k in CH.owl)) CH.owl[k] = OWL6[k]; });

  // ───────── CH.cricket (new; silent): a small green field cricket who chirps into the quiet (b21) ─────────
  // Feet origin, facing right, ~110 px long, 70 tall at s 1. o: x, y, s, f, t, chirp 0..1 (wings up, rubbing; little
  // sound arcs), blink, look, mood 'happy'|'shy' (antennae droop)
  CH.cricket = function (o) {
    const t = o.t || 0, ch = clamp(o.chirp || 0), C = { b: '#6f9a45', lit: '#8cb45a', dk: '#557c34', leg: '#4f7431', wing: '#a9c97e', wingDk: '#86ad56' };
    const rub = ch ? Math.sin(t * 60) * 3 * ch : 0, shy = o.mood === 'shy';
    let s = shadowV(0, 2, 56, 6, .5);
    // far legs
    s += strokeP('M-6 -18L-16 -4L-10 0M16 -18L10 -4L16 0', dk(C.leg, .12), 3.4, 'fill="none" stroke-linecap="round" stroke-linejoin="round"');
    // body: abdomen + thorax
    s += ell(-14, -24, 34, 14, C.b) + lune(-14, -24, 34, 14, 330, 150, C.dk) + ell(20, -28, 14, 13, C.b) + lune(20, -28, 14, 13, 320, 140, C.dk);
    // wings (raised and rubbing when chirping)
    s += Gt(6, -32, 1, -ch * 28 + rub, fill('M0 0C-20 -10 -46 -8 -54 2C-40 8 -20 8 0 4Z', C.wing) + fill('M0 4C-20 8 -40 8 -54 2C-40 4 -20 4 0 2Z', C.wingDk) + strokeP('M-6 0L-46 0M-16 -4L-36 4', C.wingDk, 1.2, 'opacity=".7"'));
    // big hind leg (zigzag: thigh up, shin down)
    s += fill(band([[-8, -26], [-24, -48], [-40, -52]], 14), C.lit) + strokeP('M-40 -52L-52 -8L-44 -2', C.leg, 3.6, 'fill="none" stroke-linecap="round" stroke-linejoin="round"');
    // near front legs
    s += strokeP('M22 -18L28 -4L34 0M10 -18L8 -4L14 0', C.leg, 3.4, 'fill="none" stroke-linecap="round" stroke-linejoin="round"');
    // head, eye, antennae
    s += ball(38, -36, 14, C.b, .16, .12) + eyeV(42, -38, 6, 7, { look: o.look || [0, 0], blink: o.blink || 0, skin: C.b, pr: 3.6 }) + STYLE.blush(46, -28, 1.2, { op: .5 });
    const aw = Math.sin(t * 2) * 6 + (shy ? 30 : 0);
    s += strokeP(`M44 -48Q60 ${f1(-90 + aw)} ${f1(90)} ${f1(-96 + aw * 1.4)}M40 -48Q46 ${f1(-96 + aw)} ${f1(70)} ${f1(-114 + aw * 1.6)}`, C.dk, 2, 'fill="none" stroke-linecap="round"');
    s += strokeP('M48 -28q3 2 6 0', PAL.ink, 1.6, 'fill="none" stroke-linecap="round"');
    if (ch > .1) for (let i = 0; i < 3; i++) { const a = (t * 2 + i / 3) % 1; s += strokeP(`M${f1(-20 + a * 0)} ${f1(-60 - a * 40)}q${f1(10 + a * 20)} ${f1(-6 - a * 6)} ${f1(20 + a * 40)} 0`, PAL.inkSoft, 2, `fill="none" opacity="${f2(ch * (1 - a))}" stroke-linecap="round"`); }
    return place(o, s);
  };

  /* ═════════════════════════════ RING WINDOW (objects, animals, places, light: no people) ═════════════════════════════ */
  // Plates 1920 x 1080 at k 2.0 (BOX_RW); each has a ...Live layer; RW.e6FOCUS lists the camera push-in points.
  // Painted clean and bright: clear Nile skies, gold and lapis, sunlit stone (never a beige haze).
  const FK = RW.FK || {};
  const RP6 = { lapis: '#4f6a86', lapisLit: '#6f8aa8', lapisDk: '#3c546e', carn: '#bf5f48', faience: '#5f9a90', faienceLit: '#7fbab0', linen: '#f6f0e2', linenDk: '#e2d6bf', stone: '#efdfbc', stoneLit: '#f8eed8', stoneDk: '#dbc59c', marble: '#f1f0ea', marbleDk: '#d6d6cf', nile: '#6fb2c9', nileDk: '#5a9ab3', reed: '#7fa656', reedDk: '#5f8446', brick: '#c08b5c', brickLit: '#d6a575', brickDk: '#9f6f46', earth: '#eedcb8', earthDk: '#dcc7a0', straw: '#ecce76' };
  const rwSh = (x, y, w, op = .22) => ell(x + w * .3, y + w * .03, w * .72, w * .09, '#6a4a30', `opacity="${op}"`);
  const vig6 = () => `<radialGradient id="rwe6Vig" cx=".5" cy=".5" r=".75"><stop offset=".66" stop-color="#5a3a26" stop-opacity="0"/><stop offset="1" stop-color="#5a3a26" stop-opacity=".22"/></radialGradient>`;
  const vigOver6 = () => `<rect width="1920" height="1080" fill="url(#rwe6Vig)"/>`;
  const sky6 = (id, y1, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect width="1920" height="${y1 + 4}" fill="url(#${id})"/>`;
  const NILE_SKY = [[0, '#98c8df'], [.45, '#bcdcea'], [.8, '#e4eedf'], [1, '#f4ead0']];
  RW.e6FOCUS = {
    palace: { cup: [262, 872], thrones: [232, 792], table: [960, 800], cat: [1648, 876], nile: [960, 610], curtainL: [470, 400], curtainR: [1450, 400] },
    brick: { bricks: [820, 860], donkey: [1380, 760], steps: [980, 900], baskets: [420, 900], straw: [1660, 880], walls: [960, 480] },
    ledge: { cup: [960, 620], ring: [1180, 746], ledge: [960, 800] },
    gate: { gate: [960, 540], steps: [960, 900], light: [960, 470], tents: [1060, 560] },
  };
  // papyrus: a clump of stems with fan heads (base x,y; s)
  function papyrus(x, y, s, seed, sway = 0) {
    const R = RR(seed); let g = '';
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 7 + (R() - .5) * 6 + sway, L = 150 + R() * 90, r = a * Math.PI / 180, tx = Math.sin(r) * L, ty = -Math.cos(r) * L, c = i % 2 ? RP6.reed : RP6.reedDk;
      g += strokeP(`M${f1((i - 3) * 4)} 0Q${f1(tx * .3)} ${f1(ty * .5)} ${f1(tx)} ${f1(ty)}`, c, 4, 'fill="none" stroke-linecap="round"');
      let fan = ''; for (let j = 0; j < 9; j++) { const b = (-70 + j * 17.5 + a) * Math.PI / 180; fan += `M${f1(tx)} ${f1(ty)}L${f1(tx + Math.sin(b) * 34)} ${f1(ty - Math.cos(b) * 30)}`; }
      g += strokeP(fan, i % 2 ? '#9cc06a' : RP6.reed, 2.4, 'stroke-linecap="round"') + circ(tx, ty, 4, RP6.reedDk); }
    return Gt(x, y, s, 0, g);
  }
  // a palm tree (far banks): trunk and a fan of fronds (base x,y; ~220 tall at s 1)
  function palm(x, y, s, col = '#7fa656', trunk = '#a98a62') {
    let g = fill('M-6 0Q-2 -110 10 -200L18 -198Q8 -110 6 0Z', trunk);
    for (let i = 0; i < 7; i++) { const a = -150 + i * 22, r = a * Math.PI / 180, ex = 14 + Math.cos(r) * 90, ey = -200 + Math.sin(r) * 50 + 30; g += fill(ribbon([[14, -200], [14 + Math.cos(r) * 50, -200 + Math.sin(r) * 50 - 6], [ex, ey]], 18, .6), i % 2 ? col : dk(col, .14)); }
    return Gt(x, y, s, 0, g);
  }
  // a folk throne: gold frame, lion-paw legs, a lapis cushion, a silk drape (empty). Origin: feet centre; ~190 tall
  function throne6(x, y, s) {
    let g = rwSh(0, 0, 110, .25) + fill('M-50 -190H50V-90H-50Z', PAL.gold) + fill('M20 -190H50V-90H20Z', PAL.goldDk) + fill('M-40 -180H40V-100H-40Z', RP6.lapis) + pat('M-40 -180H40V-100H-40Z', 'dots', 'l', .35) + fill('M-60 -96H60V-74H-60Z', PAL.goldLit) + fill('M24 -96H60V-74H24Z', PAL.gold);
    g += fill('M-54 -74H-40L-42 -12Q-44 0 -58 0H-64Q-52 -8 -54 -20Z', PAL.gold) + fill('M40 -74H54L54 -20Q52 -8 64 0H58Q44 0 42 -12Z', PAL.goldDk) + fill(ellD(0, -98, 56, 12), RP6.faience) + lune(0, -98, 56, 12, 330, 150, dk(RP6.faience, .2));
    g += fill('M-50 -150Q-70 -120 -62 -80L-50 -90Z', PAL.verm, 'opacity=".85"') + circ(0, -196, 10, PAL.goldLit) + star4(-30, -200, 8, '#fff6d0', .8);
    return Gt(x, y, s, 0, g);
  }
  // a sleeping cat curled round on itself (the royal cat). Origin: base centre; ~130 x 60 at s 1. o: breathe 0..1
  function sleepCat(x, y, s, br = 0) {
    const C = '#c8a06a', D = dk(C, .2), L = lit(C, .16), sy = 1 + br * .04;
    let g = `<g transform="scale(1 ${f2(sy)})">` + fill('M-62 0C-70 -40 -30 -60 10 -56C50 -54 70 -30 62 0Z', C) + clipFill('M-62 0C-70 -40 -30 -60 10 -56C50 -54 70 -30 62 0Z', 'M10 -70H80V6H0Z', D) + clipFill('M-62 0C-70 -40 -30 -60 10 -56C50 -54 70 -30 62 0Z', 'M-80 -70H-20L-60 -20H-80Z', L);
    g += strokeP('M-30 -46Q-24 -34 -30 -22M-6 -52Q0 -38 -6 -24M20 -50Q26 -36 20 -22', D, 4, 'opacity=".5" stroke-linecap="round"') + '</g>';
    g += fill('M-70 -4C-84 -20 -60 -34 -40 -20C-44 -10 -56 -2 -70 -4Z', C) + fill('M-74 -18L-70 -38L-58 -24Z', C) + fill('M-58 -22L-52 -40L-44 -24Z', D) + strokeP('M-68 -14q4 3 8 0M-56 -14q4 3 8 0', PAL.ink, 1.8, 'fill="none" stroke-linecap="round"');
    g += strokeP('M60 -6C76 -4 76 14 40 10C10 8 -30 12 -50 4', D, 10, 'fill="none" stroke-linecap="round"') + fill(rect(-44, -26, 14, 4), PAL.gold);
    return Gt(x, y, s, 0, g);
  }

  // ═══ 1. THE PALACE BY THE NILE (r02-r05): gold and lapis halls, linen curtains, the banquet of figs and grapes, the
  // royal cat asleep on a silk cushion, the golden cup on a marble ledge, papyrus and reeds, two empty silk thrones ═══
  RW.e6Palace = () => {
    let s = `<defs>${vig6()}</defs>` + sky6('rwe6S1', 560, NILE_SKY);
    s += `<circle cx="1300" cy="200" r="260" fill="url(#stGlow)" opacity=".55"/>` + GEO.sun(1300, 200, 52, { col: PAL.honeyLit }) + GEO.cloud(700, 170, .6, { col: '#ffffff', shade: '#e6ecea' }) + GEO.cloud(1640, 120, .5, { col: '#ffffff', shade: '#e6ecea' });
    let land = '';
    const fb = 'M-20 560C300 530 700 540 960 546C1300 540 1600 526 1940 540V580H-20Z';
    land += fill(fb, mx('#b8cf8c', '#d3e6ea', .28)) + pat(fb, 'dots', 'd', .05);
    [[560, 552, .55], [640, 548, .45], [1250, 548, .5], [1330, 552, .62], [1420, 546, .42]].forEach(([x, y, k], i) => land += palm(x, y, k, mx('#7fa656', '#d3e6ea', .25), mx('#a98a62', '#d3e6ea', .2)));
    land += fill('M-20 576H1940V670H-20Z', RP6.nile) + fill('M-20 630H1940V670H-20Z', RP6.nileDk, 'opacity=".5"') + strokeP('M560 600H760M980 616H1240M640 640H900M1120 596H1300', '#e4f4f8', 3, 'opacity=".6" stroke-linecap="round"');
    land += fill('M-20 660C400 650 900 658 1940 652V720H-20Z', '#a9c97e');
    land += papyrus(560, 700, .8, 3) + papyrus(720, 704, .7, 5) + papyrus(1220, 702, .75, 7) + papyrus(1360, 700, .85, 9);
    s += STYLE.paint(land, 'soft');
    let hall = '';
    // floor: cream stone with a lapis border and a faience inlay
    const fl = 'M-20 700H1940V1100H-20Z';
    hall += fill(fl, RP6.stoneLit) + pat(fl, 'grid', 'd', .06) + fill('M-20 700H1940V716H-20Z', RP6.lapis) + fill('M-20 716H1940V722H-20Z', PAL.gold);
    hall += fill('M520 1100L760 722H1160L1400 1100Z', '#f6efdc') + strokeP('M560 1080L780 736H1140L1360 1080', RP6.faience, 5, 'opacity=".55"');
    // side walls with a lapis dado and gold stars
    const wl = 'M-20 -20H420V700H-20Z', wr = 'M1500 -20H1940V700H1500Z';
    [wl, wr].forEach((w, i) => { hall += fill(w, RP6.stone) + pat(w, 'brick', 'd', .06) + clipFill(w, `M${i ? 1500 : -20} 520H${i ? 1940 : 420}V700H${i ? 1500 : -20}Z`, RP6.lapis) + clipFill(w, `M${i ? 1500 : -20} 512H${i ? 1940 : 420}V522H${i ? 1500 : -20}Z`, PAL.gold); for (let k = 0; k < 6; k++) hall += star4((i ? 1540 : 20) + k * 70, 600 + (k % 2) * 40, 9, PAL.goldLit, .9); });
    hall += fill(wr, '#5a3a26', 'opacity=".06"');
    // the lintel across the top with a zigzag band in lapis, faience and gold
    hall += fill('M-20 -20H1940V96H-20Z', RP6.stone) + fill('M-20 74H1940V96H-20Z', PAL.gold) + fill('M-20 92H1940V100H-20Z', PAL.goldDk);
    let zz = 'M-20 60'; for (let x = -20; x < 1940; x += 40) zz += `L${x + 20} 20L${x + 40} 60`; hall += strokeP(zz, RP6.lapis, 10) + strokeP(zz.replace(/ 60/g, ' 66').replace(/ 20/g, ' 26'), RP6.faience, 4);
    // columns framing the view
    if (FK.column) hall += FK.column(440, 1000, 92, 96, { stone: RP6.stone, cap: '#cfe0b0' }) + FK.column(1480, 1000, 92, 96, { stone: RP6.stone, cap: '#cfe0b0' });
    hall += fill('M380 990H500V1010H380ZM1420 990H1540V1010H1420Z', RP6.stoneDk);
    // thrones on a low dais (left bay)
    hall += fill('M80 880H380V900H80Z', RP6.stoneDk) + fill('M80 868H380V882H80Z', RP6.stoneLit) + throne6(170, 870, .95) + throne6(300, 870, .95);
    // the banquet table: figs, grapes, pomegranates, a jug
    const tb = 'M720 820H1200V840H720Z';
    hall += rwSh(960, 900, 300, .22) + fill('M740 840L730 900H752L760 840ZM1160 840L1168 900H1190L1180 840Z', PAL.goldDk) + fill(tb, RP6.lapis) + fill('M720 820H1200V826H720Z', RP6.lapisLit) + fill('M700 812H1220V822H700Z', PAL.gold);
    hall += fill(ellD(840, 806, 70, 14), PAL.goldDk) + fill('M770 806Q840 840 910 806Z', PAL.gold);
    const R = RR(12); for (let i = 0; i < 9; i++) hall += ball(800 + R() * 80, 790 - R() * 24, 12, '#7a4a5a', .2, .2);
    for (let i = 0; i < 14; i++) hall += circ(980 + (i % 4) * 11 + (Math.floor(i / 4) % 2) * 5, 760 + Math.floor(i / 4) * 11, 7, i % 3 ? '#8fb05a' : '#a6c46e') + circ(1060 + (i % 4) * 11 + (Math.floor(i / 4) % 2) * 5, 764 + Math.floor(i / 4) * 11, 7, i % 3 ? '#7a4f8e' : '#9a6aae');
    hall += strokeP('M1000 756Q1004 744 1012 742M1080 760Q1084 748 1092 746', RP6.reedDk, 3) + ball(1140, 798, 16, PAL.verm) + ball(1110, 804, 13, PAL.vermDk, .2, .1);
    hall += fill('M1170 812C1160 780 1162 750 1176 736H1196C1210 750 1212 780 1202 812Z', RP6.faience) + clipFill('M1170 812C1160 780 1162 750 1176 736H1196C1210 750 1212 780 1202 812Z', 'M1188 730H1220V820H1188Z', dk(RP6.faience, .18)) + fill(rect(1174, 726, 24, 10), PAL.gold);
    // the silk cushion for the cat (the cat breathes in the Live layer)
    hall += (FK.cushion ? FK.cushion(1648, 910, 1.1, RP6.faience) : '') + rwSh(1648, 940, 120, .2);
    // the marble ledge and the golden cup on it (front left)
    const lg = 'M-20 940H440L470 968V1100H-20Z';
    hall += fill(lg, RP6.marble) + fill('M-20 940H440L470 968H-20Z', '#fbfaf6') + strokeP('M40 1000Q120 990 160 1040M220 980Q300 1010 320 1090', RP6.marbleDk, 3, 'opacity=".8"') + fill('M440 940L470 968V1100H440Z', RP6.marbleDk);
    hall += rwSh(262, 948, 70, .25) + (FK.goldenCup ? FK.goldenCup(262, 880, 1) : '');
    s += STYLE.paint(hall, 'paint') + vigOver6();
    return s;
  };
  // o: curtains (sway amount, default 1), glint (default true), cat (breathing, default true)
  RW.e6PalaceLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 4; i++) { const x = ((i * 480 + t * 30) % 1400) + 520; s += strokeP(`M${f1(x)} ${f1(600 + i * 14)}h${f1(60 + 20 * Math.sin(t + i))}`, '#ffffff', 3, `opacity="${f2(.35 + .25 * Math.sin(t * 2 + i))}" stroke-linecap="round"`); }
    const sw = (o.curtains ?? 1) * Math.sin(t * .9) * 10;
    [[500, 1], [1420, -1]].forEach(([x, sd]) => {
      const d = `M${x - sd * 40} 96H${x + sd * 70}C${x + sd * 60 + sw} 300 ${x + sd * 20 + sw * 1.4} 480 ${x + sd * 50 + sw * 1.8} 700L${x - sd * 20 + sw * 1.6} 700C${x - sd * 40 + sw} 480 ${x - sd * 56} 300 ${x - sd * 40} 96Z`;
      s += fill(d, RP6.linen, 'opacity=".92"') + strokeP(`M${x} 100C${x + sw * .5} 300 ${x - sd * 10 + sw} 500 ${x + sd * 10 + sw * 1.6} 700M${x + sd * 30} 100C${x + sd * 30 + sw * .5} 300 ${x + sd * 24 + sw} 500 ${x + sd * 34 + sw * 1.6} 700`, RP6.linenDk, 4, 'opacity=".8"') + fill(rect(x - 50, 96, 130, 10), PAL.gold);
    });
    if (o.cat !== false) s += sleepCat(1648, 900, 1.1, (Math.sin(t * 1.6) + 1) / 2);
    if (o.glint !== false) { const a = (t * .5) % 1; s += star4(296, 846, 18 * Math.sin(a * Math.PI), '#fff8dc', Math.sin(a * Math.PI)) + star4(206, 676, 10 * Math.sin(((t * .5 + .5) % 1) * Math.PI), '#fff8dc', .8); }
    return s;
  };

  // ═══ 2. THE BRICKYARD (r06-r09): drying mud bricks in rows, straw, brick baskets with rope handles, a donkey bowed under
  // its load, the store-city walls beyond, and a line of footprints that stops ═══
  RW.e6Brick = () => {
    let s = `<defs>${vig6()}</defs>` + sky6('rwe6S2', 600, [[0, '#98c8df'], [.5, '#bcdcea'], [.85, '#e8eedc'], [1, '#f6eada']]);
    s += `<circle cx="420" cy="150" r="260" fill="url(#stGlow)" opacity=".6"/>` + GEO.sun(420, 150, 56, { col: PAL.honeyLit });
    let land = '';
    const F = (c, k) => mx(c, '#d3e6ea', k);
    land += fill('M-20 560C400 540 900 548 1940 544V620H-20Z', F('#d9c49a', .3));
    // the store-city walls and a ramp (mud brick), far
    const wall = 'M300 586V470H1500V586Z';
    land += fill(wall, F(RP6.brickLit, .24)) + pat(wall, 'brick', 'd', .14) + fill('M1100 470V586H1500V470Z', F(RP6.brick, .24), 'opacity=".5"');
    for (let x = 300; x < 1500; x += 60) land += fill(rect(x, 456, 34, 16), F(RP6.brickLit, .24));
    land += fill('M860 586L1040 470H1090L940 586Z', F(RP6.earth, .2)) + fill('M900 586L1064 470H1090L940 586Z', F(RP6.earthDk, .2));
    [[160, 580, .6], [240, 586, .5], [1640, 584, .65], [1740, 588, .5]].forEach(([x, y, k]) => land += palm(x, y, k, F('#7fa656', .2), F('#a98a62', .2)));
    // the yard's beaten earth
    const yd = 'M-20 600C500 590 1400 594 1940 600V1100H-20Z';
    land += fill(yd, RP6.earth) + pat(yd, 'dots', 'd', .06) + fill('M-20 900C600 880 1300 890 1940 900V1100H-20Z', RP6.earthDk, 'opacity=".35"');
    // rows of drying bricks in perspective
    for (let r = 0; r < 6; r++) { const y = 640 + r * r * 9 + r * 28, h = 8 + r * 3.4, w = 26 + r * 9, gap = w * .45; for (let x = 120 - r * 40; x < 1440 + r * 20; x += w + gap) { const bx = x + (r % 2) * gap; land += fill(rect(bx, y, w, h), RP6.brick) + fill(rect(bx, y, w, h * .3), RP6.brickLit) + fill(rect(bx + w * .7, y + h * .3, w * .3, h * .7), RP6.brickDk); } }
    s += STYLE.paint(land, 'paint');
    let fg = '';
    // the straw heap, brick molds, a water jar, baskets of bricks with rope handles
    fg += (FK.heap ? FK.heap(1500, 1820, 960, 820, 5, { col: RP6.straw }) : '') + rwSh(1660, 960, 180, .2);
    [[620, 980, 0], [760, 1000, 8]].forEach(([x, y, a]) => fg += Gt(x, y, 1, a, fill('M-60 -30H60V0H-60Z', PAL.woodDk) + fill('M-50 -24H-4V-6H-50ZM4 -24H50V-6H4Z', RP6.brickDk) + fill('M-60 -30H60V-24H-60Z', PAL.wood)));
    const bkt = (x, y, k) => Gt(x, y, k, 0, rwSh(0, 0, 90, .22) + strokeP('M-56 -60Q-70 -110 -30 -112M56 -60Q70 -110 30 -112', PAL.ochreDk, 6, 'fill="none" stroke-linecap="round"') + fill('M-66 -64H66L54 0H-54Z', PAL.ochreLit) + clipFill('M-66 -64H66L54 0H-54Z', 'M20 -70H80V6H16Z', PAL.ochre) + pat('M-66 -64H66L54 0H-54Z', 'lattice', 'd', .35) + fill('M-50 -86H-4V-64H-50ZM4 -80H50V-64H4Z', RP6.brick) + fill('M-50 -86H-4V-80H-50Z', RP6.brickLit));
    fg += bkt(360, 960, 1) + bkt(500, 1010, .9);
    fg += Gt(230, 1000, 1, 0, rwSh(0, 0, 60, .2) + fill('M-30 0Q-44 -40 -26 -70H26Q44 -40 30 0Z', PAL.coral) + clipFill('M-30 0Q-44 -40 -26 -70H26Q44 -40 30 0Z', 'M10 -80H50V6H8Z', PAL.coralDk) + fill(rect(-18, -84, 36, 14), PAL.coralDk));
    // the donkey, bowed under its load of bricks
    if (FK.donkey) fg += rwSh(1380, 940, 220, .25) + FK.donkey({ x: 1380, y: 940, s: .42, dir: -1, headDown: 1, pack: { c1: RP6.brick, c2: RP6.linenDk, full: true } });
    s += STYLE.paint(fg, 'paint') + vigOver6();
    return s;
  };
  // the footprints that stop: prints from the lower left toward the yard's middle; o.steps 0..1 shows them in turn;
  // o.dust (heat shimmer and dust, default true); o.ear (the donkey's ear flick, default true)
  const E6_STEPS = [[120, 1060, -8], [190, 1030, 14], [290, 1004, -4], [350, 972, 16], [450, 954, 0], [500, 926, 18], [590, 914, 4], [640, 892, 20], [720, 886, 8], [760, 866, 22], [840, 862, 12], [870, 846, 24]];
  const foot6 = (x, y, a, k, col = '#b99866', right) => Gt(x, y, k, a, fill(ellD(0, 0, 9, 15), col) + fill(ellD(right ? 3 : -3, -20, 5, 4), col) + [[-6, -25], [-1, -28], [4, -27], [8, -24]].map(([dx, dy]) => circ(right ? -dx : dx, dy, 2.2, col)).join(''));
  RW.e6BrickLive = (t, o = {}) => {
    let s = '';
    const n = Math.round(E6_STEPS.length * clamp(o.steps ?? 1));
    E6_STEPS.slice(0, n).forEach(([x, y, a], i) => s += foot6(x, y, a, .7 + (y - 840) / 600, '#b99866', i % 2));
    if (o.dust !== false) { for (let i = 0; i < 4; i++) { const y = 560 + i * 12, ph = t * (1.2 + i * .3) + i; let d = `M300 ${y}`; for (let x = 300; x <= 1500; x += 50) d += `Q${x + 25} ${f1(y + Math.sin(ph + x * .02) * 3)} ${x + 50} ${y}`; s += strokeP(d, '#fff8e4', 3, 'opacity=".25"'); } for (let i = 0; i < 10; i++) { const x = ((hash(i * 3.1) * 2000 + t * (16 + hash(i) * 20)) % 2000) - 40, y = 760 + hash(i * 7.7) * 300; s += circ(x, y, 2 + hash(i) * 3, '#fff6e0', `opacity="${f2(.25 + .15 * Math.sin(t + i))}"`); } }
    return s;
  };

  // ═══ 3. THE CUP SET DOWN (r10): the marble ledge close, the golden cup lowered onto it, the royal seal ring beside it ═══
  RW.e6Ledge = () => {
    let s = `<defs>${vig6()}</defs>` + fill('M0 0H1920V1080H0Z', RP6.stone);
    let bg = '';
    // the hall behind, soft and large: two columns, a curtain, the Nile light between
    bg += fill('M620 0H1300V760H620Z', mx(RP6.nile, '#e8f2f0', .45)) + fill('M620 0H1300V300H620Z', mx('#98c8df', '#ffffff', .35));
    bg += fill('M0 0H620V760H0ZM1300 0H1920V760H1300Z', RP6.stone) + clipFill('M0 0H620V760H0Z', 'M0 560H620V760H0Z', RP6.lapis) + clipFill('M1300 0H1920V760H1300Z', 'M1300 560H1920V760H1300Z', RP6.lapis) + fill('M0 552H620V566H0ZM1300 552H1920V566H1300Z', PAL.gold);
    bg += fill('M540 0H700V760H540Z', mx(RP6.stone, '#ffffff', .2)) + fill('M650 0H700V760H650Z', RP6.stoneDk) + fill('M1220 0H1380V760H1220Z', mx(RP6.stone, '#ffffff', .2)) + fill('M1330 0H1380V760H1330Z', RP6.stoneDk);
    bg += fill('M700 0H820C800 300 820 520 860 760H720Z', RP6.linen, 'opacity=".9"') + strokeP('M740 0C730 300 750 520 780 760', RP6.linenDk, 5);
    s += STYLE.paint(bg, 'soft');
    // the ledge: white marble with grey veins
    let lg = fill('M0 760H1920V1080H0Z', RP6.marble) + fill('M0 760H1920V800H0Z', '#fbfaf6') + fill('M0 800H1920V812H0Z', RP6.marbleDk) + strokeP('M120 860Q400 840 520 940M900 880Q1200 860 1300 1000M1500 840Q1700 900 1800 880', RP6.marbleDk, 4, 'opacity=".8"');
    s += STYLE.paint(lg, 'paint') + vigOver6();
    return s;
  };
  // o.set 0..1 (the cup comes down from above and settles: lands at .8, tiny wobble), o.ring 0..1 (the seal ring is
  // there: fades in beside it), o.clink (seconds since it touched: a soft ring of light)
  RW.e6LedgeLive = (t, o = {}) => {
    const st = clamp(o.set ?? 1), k = Ease.out(clamp(st / .8)), wob = st > .8 ? Math.sin((st - .8) / .2 * Math.PI * 3) * 3 * (1 - st) * 5 : 0;
    let s = '';
    const y = lerp(-200, 618, k);
    if (st > .5) s += rwSh(960, 768, 200 * k, .3 * k);
    s += Gt(960, y, 2.2, wob, FK.goldenCup ? FK.goldenCup(0, 0, 1) : '');
    const rg = clamp(o.ring ?? 1);
    if (rg > 0) s += opq(rg, rwSh(1180, 762, 60, .25) + (FK.sealRing ? FK.sealRing(1180, 740, 2) : ''));
    if (o.clink !== undefined && o.clink >= 0 && o.clink < 1.4) { const a = o.clink / 1.4; s += `<ellipse cx="960" cy="766" rx="${f1(120 + a * 500)}" ry="${f1(20 + a * 80)}" fill="none" stroke="#fff3cf" stroke-width="${f1(8 * (1 - a))}" opacity="${f2(.7 * (1 - a))}"/>`; }
    const a2 = (t * .45) % 1; s += star4(900, y - 60, 24 * Math.sin(a2 * Math.PI), '#fff8dc', Math.sin(a2 * Math.PI)) + star4(1196, 722, 12 * Math.sin(((t * .45 + .5) % 1) * Math.PI), '#fff8dc', rg);
    return s;
  };

  // ═══ 4. OUT THROUGH THE GATE (r10-r12): the palace gateway; through it the brickyard and the tents far off in warmer
  // light; a line of footprints leads out through the gate ═══
  RW.e6Gate = () => {
    let s = `<defs>${vig6()}</defs>` + sky6('rwe6S4', 640, [[0, '#9fcbe0'], [.5, '#c8e0e6'], [.8, '#f4e6c4'], [1, '#f8dca4']]);
    // the warm light ahead (beyond the gate)
    s += `<ellipse cx="960" cy="560" rx="520" ry="300" fill="url(#stGlow)" opacity=".9"/>`;
    let far = '';
    far += fill('M-20 600C500 580 1400 586 1940 592V700H-20Z', '#e8d2a0') + fill('M-20 640C600 630 1300 636 1940 640V760H-20Z', '#ecd7a6');
    for (let r = 0; r < 3; r++) for (let x = 760; x < 1200; x += 30) far += fill(rect(x + (r % 2) * 14, 610 + r * 10, 16, 5), mx(RP6.brick, '#f8e6c0', .4));
    far += (FK.tent ? Gt(0, 0, 1, 0, FK.tent(1000, 600, .12) + FK.tent(1090, 604, .1) + FK.tent(1160, 598, .09)) : '');
    far += palm(820, 600, .32, '#8fb465', '#b09068') + palm(1240, 604, .28, '#8fb465', '#b09068');
    s += STYLE.paint(far, 'soft');
    let g = '';
    // courtyard paving leading to the gate
    const pv = 'M-20 700H1940V1100H-20Z';
    g += fill(pv, RP6.stoneLit) + pat(pv, 'grid', 'd', .07) + fill('M700 700L520 1100H1400L1220 700Z', '#f8f0dc');
    // the two pylon towers and the doorway between (lintel with a winged sun disc in gold and lapis)
    const tl = 'M180 760L300 60H800L840 760Z', tr = 'M1080 760L1120 60H1620L1740 760Z';
    [tl, tr].forEach((d, i) => { g += fill(d, RP6.stone) + clipFill(d, i ? 'M1440 40H1760V780H1400Z' : 'M640 40H860V780H620Z', RP6.stoneDk) + pat(d, 'hstripes', 'd', .06); g += clipFill(d, `M0 120H1920V150H0Z`, RP6.lapis) + clipFill(d, 'M0 150H1920V160H0Z', PAL.gold) + clipFill(d, 'M0 640H1920V700H0Z', RP6.faience) + clipFill(d, 'M0 700H1920V708H0Z', PAL.gold); });
    for (let i = 0; i < 3; i++) g += fill(rect(360 + i * 130, 240, 70, 340), mx(RP6.stone, RP6.lapis, .12)) + fill(rect(1190 + i * 130, 240, 70, 340), mx(RP6.stone, RP6.lapis, .12));
    g += fill('M780 60H1140V230H780Z', RP6.stone) + fill('M780 200H1140V230H780Z', RP6.stoneDk) + fill('M760 40H1160V72H760Z', RP6.stoneLit);
    g += circ(960, 136, 34, PAL.gold) + lune(960, 136, 34, 34, 330, 150, PAL.goldDk) + fill('M926 136C880 116 830 110 800 124C840 130 880 144 926 150Z', RP6.lapis) + fill('M994 136C1040 116 1090 110 1120 124C1080 130 1040 144 994 150Z', RP6.lapis) + star4(950, 124, 10, '#fff8dc');
    // the door jambs (the opening itself shows the warm land beyond)
    g += fill('M800 230H840V760H800ZM1080 230H1120V760H1080Z', RP6.stoneDk);
    g += fill('M840 760H1080V790H840Z', RP6.stoneDk, 'opacity=".5"');
    // the light spilling in through the gate across the paving
    g += fill('M840 760H1080L1280 1100H640Z', '#fff2c8', 'opacity=".45"');
    s += STYLE.paint(g, 'paint') + vigOver6();
    return s;
  };
  // o.steps 0..1 (the footprints appear from the foreground out through the gate), o.warm 0..1 (the light ahead swells)
  const E6_GSTEPS = [[900, 1070, -4], [1000, 1010, 4], [930, 950, -3], [1000, 900, 3], [940, 856, -2], [990, 818, 2], [948, 790, -2], [980, 770, 2]];
  RW.e6GateLive = (t, o = {}) => {
    let s = '';
    const w = clamp(o.warm ?? .5);
    s += `<ellipse cx="960" cy="540" rx="${f1(180 + 60 * w)}" ry="${f1(260 + 60 * w)}" fill="url(#stGlow)" opacity="${f2(.35 + .4 * w + .05 * Math.sin(t * 2))}"/>`;
    const n = Math.round(E6_GSTEPS.length * clamp(o.steps ?? 1));
    E6_GSTEPS.slice(0, n).forEach(([x, y, a], i) => s += foot6(x, y, a, .55 + (y - 760) / 500, '#c9ad80', i % 2));
    for (let i = 0; i < 8; i++) { const x = 860 + hash(i * 5) * 200, y = 300 + ((hash(i * 2.3) * 460 + t * 20) % 460); s += circ(x, y, 2.4, '#fff6d8', `opacity="${f2(.5 * w)}"`); }
    return s;
  };

  // ═══ the dark scar in the rings (r01): an overlay on RW.bark (after it); p 0..1 darkens it in; o.glow a honey edge ═══
  RW.e6Scar = (t, p = 1, o = {}) => {
    const k = clamp(p), cx = 1040, cy = 528;
    const pt = (a, r) => [cx + Math.cos(a * Math.PI / 180) * r, cy + Math.sin(a * Math.PI / 180) * r * 1.16];
    const A = [150, 160, 172, 184, 196, 206], inner = A.map((a, i) => pt(a, 300 + (i % 2) * 8)), outer = A.slice().reverse().map((a, i) => pt(a, 404 - (i % 2) * 10));
    const d = spline(inner.concat(outer), true);
    let s = fill(d, '#2a1a12', `opacity="${f2(.82 * k)}"`) + clipG(d, strokeP(spline(A.map(a => pt(a, 352))), '#4a3020', 10, `opacity="${f2(.8 * k)}"`) + strokeP(spline(A.map(a => pt(a, 330))), '#1e120c', 6, `opacity="${f2(.7 * k)}"`));
    if (o.glow) s += strokeP(d, '#f6d67e', 6, `opacity="${f2(o.glow * (.5 + .3 * Math.sin(t * 3)))}"`);
    return s;
  };
  // Path B's berry-ade plan: PROP.blueprint (Ep3's IDEA #9) drawn with the Squeeze-o-Matic, the items and the sums.
  // Origin: centre; 300 x 200 at s 1 (the sheet frame -150..150 x -100..100). o: x, y, s, rot, unfold 0..1, items 0..3
  // (berries from Ada's co-op, Mrs. Turnip's honey, ten acorn cups: each pops in, fractional = popping), sums 0..1 (the
  // sums write themselves: 10 CUPS x 1 COIN = 10 COINS (if every cup sells)), glow
  PROP.berryPlan6 = (o = {}) => {
    const it = o.items ?? 3, sm = clamp(o.sums ?? 1), ch = PAL.milk;
    const sketch = () => {
      let g = txt(0, -36, "BENNY'S BERRY-ADE", 18, ch, { font: 'Caveat', weight: 700, max: 200 });
      // the stand and the Squeeze-o-Matic in white line
      g += strokeP('M-128 40V-6M-72 40V-6M-134 -6L-100 -20L-66 -6M-134 40H-66M-128 14H-72', ch, 2.4, 'fill="none"');
      g += strokeP('M-46 40V-4M-10 40V-4M-50 -4H-6M-40 -4L-44 -22H-12L-16 -4M-28 10A9 9 0 1 0 -27.9 10M-46 20L-66 6', ch, 2.2, 'fill="none"') + txt(-28, 56, 'SQUEEZE-O-MATIC', 10, ch, { font: 'Caveat', weight: 700 });
      const items = [[40, -8, 'berries'], [82, -8, 'honey'], [124, -8, 'cups']];
      items.forEach(([x, y, kind], i) => { const k = clamp(it - i); if (k <= 0) return; const sc = Ease.back(k);
        let ic = kind === 'berries' ? strokeP('M-14 6Q-12 16 0 16Q12 16 14 6Z', ch, 2) + [-6, 0, 6].map(dx => `<circle cx="${dx}" cy="2" r="4.5" fill="none" stroke="${ch}" stroke-width="2"/>`).join('') : kind === 'honey' ? strokeP('M-9 -8H9V14H-9ZM-11 -12H11', ch, 2) + strokeP('M-5 2H5', ch, 2) : strokeP('M-12 -6Q-12 12 -6 12Q0 12 0 -6ZM2 -6Q2 12 8 12Q14 12 14 -6', ch, 2) + txt(0, 30, 'x10', 9, ch, { font: 'Caveat', weight: 700 });
        g += Gt(x, y, sc, 0, ic); });
      if (sm > 0) { const id = uid('e6bp'); g += `<clipPath id="${id}"><rect x="-140" y="48" width="${f1(280 * sm)}" height="50"/></clipPath><g clip-path="url(#${id})">` + txt(40, 70, '10 CUPS x 1 COIN = 10 COINS', 13, '#fff3c4', { font: 'Caveat', weight: 700, max: 200 }) + txt(40, 86, '(if every cup sells)', 10, ch, { font: 'Caveat', weight: 700 }) + '</g>'; }
      return g;
    };
    let s = PROP.blueprint ? PROP.blueprint(0, 0, 1, { unfold: o.unfold ?? 1, label: 'IDEA #9', sketch }) : '';
    if (o.glow) s = `<ellipse rx="200" ry="150" fill="url(#stGlow)" opacity="${f2(o.glow * .6)}"/>` + s;
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, s);
  };
})();
