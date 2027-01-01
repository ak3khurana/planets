// s1/ep004.js: the new art for Episode 4, "Needs vs. Wants: Cozy or Shiny?" (art style 2 only; nothing here runs in style 1).
// Cast rule: animals, birds, fruits and vegetables only. The Ring Window tells its story with places, objects, animals and
// light (no people in any Ep4 plate); Scripture appears as text.
//
// ═══════════════════════════════ API ═══════════════════════════════
// CHARACTERS (feet origin, facing right, {x,y,s,f,t,talk,blink,look,mood,pose} like every v2 rig)
//   Opt-ins on existing rigs (each one is inert unless its option is passed, so every earlier shot draws exactly as before):
//   CH.sammy  o.unravel 0..1   the scarf tail shortens as it unravels (1 = only the knot is left)
//             o.knot          a single tiny knot of red yarn round the neck (no band, no tail)
//             o.stripe        THE NEW SCARF (Ep4 b17 onward, permanent): knitted ribs + one bright gold Steward Stripe across
//                             the middle (on the tail and at the nape); o.glint 0..1 a moon/sun glint on the gold stripe
//             o.shawl 0..1    wrapped in a big dry leaf like a shawl (Act One); in pose 'stand' the near wing is tucked
//                             inside; other poses (hold/offer/present/raise) keep the near wing out over the leaf
//             o.snug          asleep wrapped in the striped scarf like a blanket (end shot; use mood 'sleep'); o.glint too
//             o.shiver 0..1   a cold shiver: body jitter, chattering beak when not talking, shiver ticks
//             o.frost 0..1    rime specks on his cap and back;  o.breath 0..1  frosty breath puffs from the beak
//             CH.sammy.e4Neck(o) → [x,y] world point of the scarf's root (where the yarn trail E4.yarn attaches)
//   CH.grandpa o.muffler 1..3 a long woolly muffler (ochre and cream stripes) wound round his neck; the front end hangs to his
//             knees, the back end trails along the ground behind him, 1 = short trail, 3 = very long ("arriving for a while")
//   CH.hazel  o.clipStack n   hugs a stack of n clipboards (pose forced to 'hug'; colour-coded tabs; a11: 11)
//             o.clipLabel s   a label stuck on the clipboard (pose 'clip'/'tap'), e.g. 'SORTING'
//             o.clipMath 0..1 the clipboard covered in crossed-out sums (night, e00-e04); grows with the value
//             o.pencilSnap 0..1  the pencil (pose 'clip') snaps in two; 0 = whole, ramps the pieces apart
//             o.bags          holds up the two paper grocery bags (house = NEED, star = WANT); pose forced to 'gasp' arms
//   CH.benny  o.sketch 0..1   sketching in a notebook (pose forced to 'pray' hands): the doodle draws itself with the value;
//             o.sketchArt 'swing' (default) | 'scarf' | 'house'
//   CH.turnip o.hold svg      both mitten hands together in front holding any svg (drawn at local (0,-88)), e.g. the yarn wad
//             o.knit 0..1     knitting: two needles click (o.knitRate), the piece below grows with the value;
//             o.knitStripe    the piece shows the gold stripe (b12-b17)
//   CH.magpie o.plop 0..1     squash on landing (ramp 1 → 0 after the impact);  o.sit  sits dazed on the ground, feet out;
//             o.dizzy 0..1    stars circle her head;  o.flail 0..1 wings thrown up (falling)
//   New rigs:
//   CH.spider    a tiny plum spider with big kind eyes (~46 px tall at s 1; Sammy is ~140): o.thumb 0..1 raises a front leg in
//                a thumbs-up; mood happy | wow; o.dangle px hangs it from a silk line that long (feet origin = the hang point)
//   CH.camel     a cartoon dromedary (~420 px tall at s 1): o.zip 0..1 unzips the hump like a lunchbox (0...6 the slider runs,
//                .6..1 the lid swings open); o.peek 0..1 the head swings round to look in; o.nod 0..1 nods (cycles with t);
//                mood happy | content (eyes closed, satisfied)
//   CH.hedgehog  a shop customer in a teal knit scarf with a basket (~120 px tall): mood happy | dreamy (eyes closed, listening);
//                o.sway 0..1 a gentle listening sway; o.basket (default true)
//   CH.rabbit    a shop customer (~215 px tall with ears): o.variant 'a' (grey-brown, sage scarf) | 'b' (cream, ochre scarf,
//                one floppy ear); mood happy | dreamy; o.sway; o.holding svg in the near paw (local (30,-96))
//   (The field mouse is CH.mouse; PROP.oatPile is the pile of oats it counts.)
//
// SETS (SETS.e4 = E4; boxes in E4.BOX, landmarks in E4.at; plate scales in shots_a.js)
//   E4.woodBack/woodMid/woodFront   THE FROSTY WOOD at dawn (box E4.BOX.wood {-400,-300,4400,1700}, all k 1.0): a wide tracking
//                set. Trunks T1..T6 at x 160, 720, 1250, 1840, 2420, 2980 (E4.at.wood.trunks); the low sun at (3420,330);
//                ground (frosty) y 1040; the lane runs right from x 2600 at y 1090 toward Little Oak (rooftops x 3500..4000);
//                the landing branch: top line y 640 from x 2860 to 3360 (Sammy lands at (3120,640)); the spider's own silk
//                web hangs under the branch at (3300,700) r 70; Felix's cart stands on the lane at (2860,1110) s .62;
//                the front plate is two dark frosted trunks at the frame edges (x -300..-60 and 3800..4000) + rime tufts.
//   E4.woodLive(t, o)          sun shimmer, frost glints, drifting frost motes, breath of mist; o.sun 0..1
//   E4.yarn(t, p, o)           the red yarn trail Sammy leaves (c02-c04): drawn from its start up to fraction p (0..1) of the
//                zigzag path through the trees; o.end [x,y] pins the live end to Sammy (CH.sammy.e4Neck); o.web 0..1 adds the
//                cross-strands that turn the finished trail into a giant web (c04 pull-back); o.sway 0..1 wind sway
//   E4.yarnAt(p)               → [x,y] on the trail at fraction p (fly Sammy along it); E4.YARN the waypoints
//   E4.frosty(fn, o)           any plate function through a cold-dawn grade + frosted ground (o.ground y | false, o.haze, o.k)
//   E4.frostLive(t, o)         twinkles on frosted ground (o.x0,o.x1,o.y0,o.y1), o.sun [x,y] glow
//   E4.barkRime()              rime crystals round the edge of the Ring Window bark (plate bark_fr)
//   E4.postScarf(t, o)         live dressing for post_mid(_fr): the right shop window (x 1340..1640, y 380..640) shows the
//                fluffy red COZY SCARF on a brass hook under the sign COZY SCARF · 1 COIN; o.sold 0..1 the scarf lifts away
//   E4.shopWinter(t, o)        live dressing for shop_back: the pot-bellied stove (base centre (170,1004), pipe to the beam),
//                its crackling fire and glow; the COZY SCARF on its hook right of the window (hook (1730,236), o.scarf 0..1
//                visible); frost in the window corners. o.cart 0..1: Felix's tinsel cart rolls past outside the window
//                (window glass x 1350..1650, y 180..420, mullions redrawn); o.glow 0..1 warm light
//   E4.hearth / E4.hearthFront / E4.hearthLive(t, o)   THE OWL'S HEARTH CORNER of the library (box E4.BOX.hearth =
//                {-400,-300,2800,1700}, k 1.25): stone fireplace x 1180..1780 (firebox 1320..1640 x 650..960), mantel top
//                y 560, floor y 980; wingback chair facing right, seat top y 820 at x 560..940; the Owl sits at (760,830)
//                s 1.15 (pose 'book'); the front plate is the chair's near arm + the hearth rug edge. Live: fire, glow, sparks.
//   E4.hazelHome / E4.hazelDesk / E4.hazelLive(t, o)   HAZEL'S HOME in a hollow branch at night (box E4.BOX.hazel, k 1.25):
//                round window (520,330) r 150 with the moon; colour-coded jar shelves x 1480..2160 at y 300/480/660; desk top
//                y 840 x 560..1500 (front plate); Hazel stands on her stool behind it at (980,905) s 1.15 (legs hidden);
//                the lantern on the desk at (1330,840); two coins at (900,842) and (950,842) (draw with STYLE.coin).
//                Live: lantern flame + glow (o.lantern 0..1), moon twinkle.
//   E4.nestNight(part)         'back' | 'front': Sammy's nest by moonlight (box BOX_FULL k 1.2; nest centre (960,720); Sammy
//                sits in it at (960,770)); E4.nestNightLive(t, o) moonbeam + star twinkles. Uses SETS.e3.nestBack/nestFront.
//
// PROPS / ICONS (PROP.x(x, y, k, o) with base centre at (x,y) unless noted)
//   PROP.swing2(x,y,k,o)       SPARKLE SWING 2.0: glittering tinsel frame, NO SEAT (ropes end in pom-poms), a sign
//                'SPARKLE SWING 2.0', a tag (o.price '1 COIN' | '2 COINS') with tiny 'SEAT SOLD SEPARATELY'; o.t, o.spin,
//                o.sway; frame 120 wide × 250 tall at k 1 (the ropes hang to y -60); o.tag false hides the tag
//   PROP.tinselCart(o)         Felix's cart (global cart()) draped in tinsel with the Swing 2.0 on its pedestal; same o as cart()
//   PROP.yarnWad(x,y,k,o)      a tangled red wad of yarn (o.t wobble);  PROP.yarnBall(x,y,r,o) o.col
//   PROP.yarnBasket(x,y,k,o)   a wicker basket; o.sorted 0..1 tangle → neat balls by colour
//   PROP.yarnPiles(x,y,k,o)    neat piles of yarn sorted by colour (o.n 1..4 piles shown)
//   PROP.scarf(x,y,k,o)        hanging scarf (top centre at x,y): o.kind 'cozy' (fluffy red, fringe) | 'plain' | 'diamond'
//                (studded, sparkles with o.t) | 'steward' (Sammy's new one, gold stripe); o.hook draws the wall hook
//   PROP.sortBasket(x,y,k,{kind 'need'|'want',...}) / PROP.wantBasket(x,y,k,o)  the Seed Lab's two big woven baskets with tags (house / star);
//                o.items [svg..] drawn inside; o.glow 0..1
//   PROP.waterCup, PROP.berryPop (o.fizz 0..1), PROP.boots (o.kind 'warm' | 'lightup', o.t lights + notes),
//   PROP.medicine (Dr. Hare's bottle), PROP.windupBeetle (o.t key turns, o.skitter 0..1 legs), all (x,y,k,o)
//   PROP.houseOfNeeds(x,y,k,o)  the chalk diagram (base centre): o.draw 0..1 the house draws, o.stones 0..1 the five stones
//                FOOD WATER CLOTHES SHELTER CARE drop in, o.vane 0..1 the WANTS star vane appears and spins (o.t)
//   PROP.coinMath(x,y,k,o)     chalk numbers: SAMMY'S COINS 1 / SCARF 1 coin / SWING 1 coin (o.p 0..1 reveal line by line)
//   PROP.clipStack(x,y,k,o)    a stack of clipboards (o.n), PROP.clipboardLabel(x,y,k,label)
//   PROP.pyramid(x,y,k,o)      the five-step needs pyramid (o.p build, o.q 0..1 the big question mark, o.myth 0..1 MYTH stamp)
//   PROP.wantStars(x,y,k,o)    wants multiplying: o.n stars bloom outward
//   PROP.groceryBag(x,y,k,o)   paper grocery bag, o.icon 'house' | 'star', o.items [svg]
//   PROP.pocketWatch(x,y,k,o)  Sammy's recap watch (o.t hand, o.open 0..1)
//   PROP.oatPile(x,y,k,o)      a pile of oats with o.counted oats set out in a row
//   PROP.frozenText(x,y,str,size,o)  frozen title letters: ice-blue with frost rims and icicles; o.thaw {i, k}: letter i
//                thaws to warm colour with k 0..1 (a drip falls, a sparkle); o.anchor 'middle'|'start'; o.t
//   PROP.silkWeb(x,y,r,o)      the spider's small frosted silk web (dew glints with o.t)
//   ICON.need (house), ICON.want (star), ICON.priority (up arrow + house), ICON.mend (needle and thread), ICON.prudence
//
// RING WINDOW (1920×1080 plates at k 2.0 + Live layers; RW.FOCUS4 focal points for push-ins; no people anywhere)
//   RW.e4Camp / RW.e4CampLive(t, o)    the desert camp at dawn: empty goat-hair tents to the horizon, flaps lifting (Live),
//                the sand glittering with white manna flakes "almost like frost" (o.flap 0..1 lift, o.glitter 0..1)
//   RW.e4Gather / RW.e4GatherLive(t, o) close on the glittering ground: woven baskets big and small fill with flakes as golden
//                light sweeps (o.fill 0..1, o.sweep 0..1 or a slow loop, o.fall flakes drifting down); a row of five
//                measuring bowls each filled exactly to the brim (o.bowls 0..1 fills them in turn, each twinkles when full)
//   RW.e4Robe / RW.e4RobeLive(t, o)    a small woven robe and sandals hang on a tent peg, whole after forty years; the light glints
//                on the unfrayed hem (o.glint 0..1, default every 5 s); a desert sparrow hops onto the peg (o.bird 0..1:
//                0 absent, rising values hop it in from the right, 1 perched with a tail bob). Peg x 900..1130 y 340.
//   RW.e4Barrel / RW.e4BarrelLive(t)   NEXT TIME glimpse (Ep5): an old flour barrel and a clay bowl with the last handful of
//                flour, window light, drifting motes (objects only). The willow-at-dusk glimpse uses SETS.e5 from ep005.js.
//   RW.FOCUS4 { camp, flap, basket, bowls, hem, peg, barrel, bowl } focal points [x,y] for push-ins
// ═══════════════════════════════════════════════════════════════════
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
  const ball = (x, y, r, c, k1 = .17, k2 = .14) => circ(x, y, r, c) + lune(x, y, r, r, 315, 115, dk(c, k1)) + lune(x, y, r * .88, r * .88, 170, 262, lit(c, k2));
  const oval = (x, y, rx, ry, c, k1 = .17, k2 = .14) => ell(x, y, rx, ry, c) + lune(x, y, rx, ry, 315, 115, dk(c, k1)) + lune(x, y, rx * .9, ry * .9, 170, 262, lit(c, k2));
  const G = (x, y, s, rot, inner, ex) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}"${ex ? ' ' + ex : ''}>${inner}</g>`;
  const shadowV = (x, y, rx, ry, op = .5) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, op * 1.7))}"/>`;
  const star4 = (x, y, r, col = PAL.milk, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  function clipG(d, inner, ex = '') { const id = uid('e4c'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${ex}>${inner}</g>`; }
  const clipFill = (d, clipD, col, op = 1) => clipG(d, fill(clipD, col, op < 1 ? `opacity="${f2(op)}"` : ''));
  const txt = (x, y, str, size, col, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 800}" font-size="${f1(o.max ? fitSize(str, o.max, size, o.font || 'Fraunces', o.weight || 800) : size)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''} fill="${col}"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${esc(str)}</text>`;
  // tapered limb along a quadratic a -> c -> b (the half facing lower right gets colDk); o.caps rounds both ends
  function limb(a, c, b, w0, w1, col, colDk, caps = true) {
    const n = 8, L = [], Rr = [], M = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      const x = v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], y = v * v * a[1] + 2 * v * u * c[1] + u * u * b[1];
      const dx = 2 * v * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), dy = 2 * v * (c[1] - a[1]) + 2 * u * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1;
      const w = lerp(w0, w1, u) / 2, nx = -dy / l * w, ny = dx / l * w;
      L.push([x + nx, y + ny]); Rr.push([x - nx, y - ny]); M.push([x, y]);
    }
    let s = fill(`M${pts(L)}L${pts(Rr.slice().reverse())}Z`, col);
    if (caps) s += circ(a[0], a[1], w0 / 2, col) + circ(b[0], b[1], w1 / 2, col);
    if (colDk) {
      const m = n >> 1, sideL = (L[m][0] - M[m][0]) + (L[m][1] - M[m][1]) > 0;
      s += fill(`M${pts(sideL ? L : Rr)}L${pts(M.slice().reverse())}Z`, colDk);
    }
    return s;
  }
  // the exact limb/mitten of v2/chars_c.js (no end caps): used to find and swap Mrs. Turnip's default arms
  function limbC(a, c, b, w0, w1, col, colDk) { return limb(a, c, b, w0, w1, col, colDk, false); }
  const mittenC = (x, y, r, col, colDk) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}"/>` + lune(x, y, r, r, 320, 130, colDk || dk(col, .16)) + lune(x, y, r * .9, r * .9, 175, 255, lit(col, .25));
  const smileD = (x0, y0, cx, cy, x1, y1, th) => `M${f1(x0)} ${f1(y0)}Q${f1(cx)} ${f1(cy)} ${f1(x1)} ${f1(y1)}Q${f1(cx)} ${f1(cy + th * 2)} ${f1(x0)} ${f1(y0)}Z`;
  const gradeM = m => `${m[0]} 0 0 0 ${m[3]} 0 ${m[1]} 0 0 ${m[4]} 0 0 ${m[2]} 0 ${m[5]} 0 0 0 1 0`;
  const gradeF = (id, m) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${gradeM(m)}"/></filter>`;
  const lgrad = (id, stops, o = {}) => `<linearGradient id="${id}" x1="${o.x1 || 0}" y1="${o.y1 || 0}" x2="${o.x2 || 0}" y2="${o.y2 === undefined ? 1 : o.y2}"${o.user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rgrad = (id, stops, ex = '') => `<radialGradient id="${id}"${ex}>${stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const heartV = (x, y, r, col = PAL.coral, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 10)})" opacity="${f2(op)}"><path d="M0 8C-12 0 -12 -9 -5 -9C-2 -9 0 -6 0 -4C0 -6 2 -9 5 -9C12 -9 12 0 0 8Z" fill="${col}"/><path d="M0 8C12 0 12 -9 5 -9C2 -9 0 -6 0 -4Z" fill="${dk(col, .16)}"/></g>`;
  const noteV = (x, y, k, col = PAL.plum, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(op)}">${ell(-4, 8, 6, 4.4, col, 'transform="rotate(-20 -4 8)"')}${fill('M0.6 7L0.6 -14L3 -14L3 7Z', col)}${fill('M3 -14Q12 -10 10 -2Q9 -8 3 -9Z', col)}</g>`;
  // a five-point star in two halves (lit left, shade right)
  function starV(x, y, r, col, o = {}) {
    let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * (o.inner || .46) : r; d += `${i ? 'L' : 'M'}${f1(x + Math.cos(a) * rr)} ${f1(y + Math.sin(a) * rr)}`; }
    d += 'Z';
    return fill(d, col, o.op !== undefined ? `opacity="${f2(o.op)}"` : '') + clipFill(d, rect(x, y - r - 2, r + 2, r * 2 + 4), dk(col, .16), o.op !== undefined ? o.op : 1);
  }
  // a little house in planes (ICON-like): body, roof, door
  function houseV(x, y, k, col = PAL.coral, roofC = PAL.vermDk) {
    let s = fill(rect(-26, -34, 52, 34), col) + fill(rect(4, -34, 22, 34), dk(col, .14)) + fill(poly([[-34, -30], [0, -62], [34, -30]]), roofC) + fill(poly([[0, -62], [34, -30], [0, -30]]), dk(roofC, .16));
    s += fill('M-8 0V-18Q0 -24 8 -18V0Z', PAL.woodDk) + fill(rect(12, -26, 10, 10), PAL.honeyLit);
    return G(x, y, k, 0, s);
  }
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // ═════════════════════════════ CHARACTERS ═════════════════════════════

  // ───────── SAMMY: scarf states, the leaf shawl, the cold, the new Steward-Stripe scarf ─────────
  // Wraps v2 Sammy. With none of the Ep4 options it returns the original rig untouched. The original is drawn at the
  // origin and its scarf tail / neck band / tucked near wing are swapped by exact markup (the v2 scarf colours are used
  // only by the scarf), then the whole is placed as usual.
  const SAMMY0 = CH.sammy;
  const SC = { red: PAL.verm, lit: PAL.vermLit, dk: PAL.vermDk, gold: PAL.gold, goldLit: PAL.goldLit, goldDk: PAL.goldDk };
  const RE_TAIL = new RegExp(`<path d="[^"]*" fill="${reEsc(PAL.vermDk)}"/><path d="[^"]*" fill="${reEsc(PAL.verm)}"/><path d="[^"]*" fill="${reEsc(PAL.milk)}" opacity=".85"/>(?:<path d="[^"]*" fill="(?:${reEsc(PAL.verm)}|${reEsc(PAL.vermDk)})"/>){4}`);
  const RE_BAND = /<path d="M-18 -82Q12 -70 44 -82L46 -68Q12 -56 -18 -68Z"[\s\S]*?stroke-linejoin="round" opacity="\.9"\/>/;
  const RE_NEARWING = /<g transform="translate\(-2 -70\) rotate\([-\d.]+\)">(?:<path [^>]*\/>)+<\/g>/;
  // the scarf tail (same centreline maths as v2's scarfTailV); o.gold adds the Steward Stripe across the middle, o.rib knit ribs
  function scarfTail(x, y, len, w, phase, wind, droop, o = {}) {
    const n = 7, top = [], mid = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, ang = lerp(droop, Math.PI * .97, wind) + Math.sin(phase - u * 4) * (.12 + .25 * wind) * u;
      const px = x + Math.cos(ang) * len * u, py = y + Math.sin(ang) * len * u, ww = w * (1 - u * .25) / 2;
      top.push([px - Math.sin(ang) * ww, py + Math.cos(ang) * ww]); mid.push([px, py]); bot.push([px + Math.sin(ang) * ww, py - Math.cos(ang) * ww]);
    }
    let s = fill(`M${pts(top)}L${pts(mid.slice().reverse())}Z`, SC.dk) + fill(`M${pts(bot)}L${pts(mid.slice().reverse())}Z`, SC.red);
    const lp = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const band = (i, k0, k1, col, op) => { const a = top[i + 1], b = bot[i + 1], c = bot[i], d = top[i]; return fill(`M${pts([lp(d, a, k0), lp(c, b, k0), lp(c, b, k1), lp(d, a, k1)])}Z`, col, op ? `opacity="${op}"` : ''); };
    if (o.rib) { let r = ''; for (let i = 1; i < n; i++) { const a = top[i], b = bot[i]; r += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } s += strokeP(r, SC.dk, 1.2, 'opacity=".45"'); }
    if (o.gold) { s += band(3, .1, .95, SC.gold) + band(3, .1, .35, SC.goldLit); }
    s += band(n - 2, .35, .7, PAL.milk, '.85');
    const end = top[n], endb = bot[n], ea = lerp(droop, Math.PI * .97, wind);
    const tas = o.fray ? Math.max(0, 4 - Math.round(o.fray * 4)) : 4;
    for (let k = 0; k < 4; k++) {
      const u = (k + .5) / 4, ex = lerp(end[0], endb[0], u), ey = lerp(end[1], endb[1], u), nx = -Math.sin(ea) * 1.8, ny = Math.cos(ea) * 1.8;
      if (k < tas) s += fill(`M${f1(ex + nx)} ${f1(ey + ny)}L${f1(ex + Math.cos(ea) * 10)} ${f1(ey + Math.sin(ea) * 10)}L${f1(ex - nx)} ${f1(ey - ny)}Z`, k % 2 ? SC.dk : SC.red);
    }
    if (o.fray) s += strokeP(`M${f1(lerp(end[0], endb[0], .5))} ${f1(lerp(end[1], endb[1], .5))}q${f1(Math.cos(ea) * 8)} ${f1(Math.sin(ea) * 8 + 4)} ${f1(Math.cos(ea) * 16)} ${f1(Math.sin(ea) * 16)}`, SC.red, 2.4, 'stroke-linecap="round"');
    return s;
  }
  // the neck band (v2 geometry) + Ep4 extras: knitted ribs and the gold stripe at the nape
  function scarfBand(o = {}) {
    let s = fill('M-18 -82Q12 -70 44 -82L46 -68Q12 -56 -18 -68Z', SC.red) + fill('M-18 -82Q12 -70 44 -82L44.6 -78Q12 -66 -18 -78Z', SC.lit) + fill('M-18 -71Q12 -59 45.4 -71.5L46 -68Q12 -56 -18 -68Z', SC.dk);
    if (o.rib) { let r = ''; for (let x = -12; x <= 42; x += 6) { const u = (x - 13) / 31, yc = -75 + 6.4 * (1 - u * u) - 1; r += `M${x} ${f1(yc - 6)}L${x + 1} ${f1(yc + 6)}`; } s += strokeP(r, SC.dk, 1.1, 'opacity=".4"'); }
    if (o.gold) s += fill('M6 -76.3Q11 -76.1 16 -76.1L16.4 -62Q11 -61.9 6 -62.3Z', SC.gold) + fill('M6 -76.3Q11 -76.1 16 -76.1L16.1 -72.4Q11 -72.3 6 -72.5Z', SC.goldLit);
    let z = '';
    for (let i = 0; i <= 12; i++) { const x = -14 + i * 4.8, u = (x - 13) / 31, yc = -75 + 6.4 * (1 - u * u) - 1; z += (i ? 'L' : 'M') + f1(x) + ' ' + f1(yc + (i % 2 ? -2.6 : 2.6)); }
    s += strokeP(z, PAL.milk, 1.8, 'stroke-linejoin="round" opacity=".9"');
    return s;
  }
  // the tiny knot of red yarn left round his neck: a thin loop following the band's curve, a knot, two loose ends
  function scarfKnot(t) {
    const sw = Math.sin(t * 3) * 3;
    let s = strokeP('M-17 -76Q12 -63 45 -76', SC.dk, 3.6, 'stroke-linecap="round"') + strokeP('M-17 -77Q12 -64.5 45 -77', SC.red, 2.2, 'stroke-linecap="round"');
    s += circ(30, -67.5, 4.6, SC.red) + lune(30, -67.5, 4.6, 4.6, 320, 120, SC.dk) + circ(28.6, -69, 1.4, SC.lit);
    s += strokeP(`M31 -64q2 7 ${f1(-1 + sw * .3)} 13`, SC.red, 2.2, 'stroke-linecap="round"') + strokeP(`M33 -65q6 5 ${f1(6 + sw * .4)} 11`, SC.dk, 2, 'stroke-linecap="round"');
    return s;
  }
  // the big dry leaf shawl: an oak leaf wrapped round his shoulders, lobed hem, midrib and veins, the stem up at the back
  function leafShawl(k, t, wingOut) {
    const C = '#c27a45', CD = '#9d5a33', CL = '#d99a5c', V = '#7e4527', T = PAL.ochre;
    const sh = 'M-52 -86C-30 -96 10 -97 48 -88C58 -80 61 -66 57 -55Q67 -45 55 -38Q51 -25 37 -30Q31 -15 15 -24Q4 -11 -8 -24Q-22 -13 -31 -30Q-47 -23 -49 -40Q-63 -40 -56 -56C-62 -68 -60 -80 -52 -86Z';
    const sw = Math.sin(t * 1.7) * 2;
    let s = `<g transform="translate(0 ${f1((1 - k) * 40)})" opacity="${f2(clamp(k * 3))}">`;
    s += strokeP(`M-48 -86C-54 -96 -60 -104 ${f1(-62 + sw)} -114q-2 -6 3 -8`, V, 3.6, 'stroke-linecap="round"');   // the curled stem, up at the back
    s += fill(sh, C) + split(sh, 'M8 -100Q44 -82 40 -20L76 -20V-100Z', CD) + split(sh, 'M-66 -100H-4Q-34 -86 -46 -56L-66 -44Z', CL);
    s += clipFill(sh, 'M-70 -60Q-20 -40 0 -20L-70 -20Z', T, .28) + clipFill(sh, 'M20 -100Q50 -90 70 -70V-100Z', T, .2);
    // the midrib runs from the stem round to the front lobe; side veins branch out to every lobe
    s += strokeP('M-50 -84Q-6 -74 36 -36', V, 3, 'opacity=".8" stroke-linecap="round"');
    s += strokeP('M-34 -79Q-40 -60 -42 -44M-18 -75Q-22 -50 -26 -34M0 -69Q4 -46 10 -30M18 -58Q34 -50 48 -46M-30 -80Q-10 -88 10 -90M6 -71Q28 -78 46 -80', V, 1.8, 'opacity=".55" stroke-linecap="round"');
    // a crisp curl on the front edge (the leaf is held closed) and a nibbled hole
    s += fill('M42 -88C55 -78 58 -62 50 -50C45 -60 41 -72 33 -84Z', CL) + fill('M50 -50C45 -60 41 -72 33 -84L37 -86C46 -74 52 -62 50 -50Z', CD);
    s += ell(-24, -50, 3.4, 2.4, '#7a4a2b', 'opacity=".7"');
    if (!wingOut) s += fill('M30 -60q12 -4 16 6q-6 6 -16 2Z', PAL.pipDk) + fill('M30 -60q12 -4 16 6q-8 -2 -16 -2Z', '#7d4a2b');  // the near wingtip holds it closed
    s += `</g>`;
    return s;
  }
  // asleep under the striped scarf like a blanket (from the band down; the nest front hides the rest)
  function snugWrap(t, glint) {
    const br = Math.sin(t * 1.3) * 1.6;
    // the under layer: the scarf wound round his body, soft and lumpy
    const W = `M-58 -62C-46 ${f1(-86 - br)} 34 ${f1(-92 - br)} 58 -70C66 -50 62 -24 46 -10C10 -4 -20 -4 -46 -10C-62 -26 -64 -46 -58 -62Z`;
    let s = fill(W, SC.red) + split(W, 'M20 -100Q54 -70 44 0H80V-100Z', SC.dk) + split(W, 'M-72 -100H-8Q-38 -84 -52 -50L-72 -40Z', SC.lit);
    let r = ''; for (let y = -76; y < -8; y += 7) r += `M-64 ${f1(y + 4)}Q0 ${f1(y - 6 - br * .3)} 64 ${f1(y + 4)}`;
    s += clipG(W, strokeP(r, SC.dk, 1.2, 'opacity=".32"'));
    // the top layer: a diagonal wrap across him, its edges shaded, ribbed along its length
    const B = 'M-60 -66C-30 -70 10 -46 52 -24L44 -8C6 -30 -30 -48 -62 -44Z';
    s += clipG(W, fill(B, SC.red) + fill('M-62 -50C-30 -54 6 -34 46 -14L44 -8C6 -30 -30 -48 -62 -44Z', SC.dk) + fill('M-60 -66C-30 -70 10 -46 52 -24L51 -20C10 -42 -30 -64 -60 -61Z', SC.lit));
    let rb = ''; for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-56, 46, u), y = lerp(-60, -20, u * u * .4 + u * .6); rb += `M${f1(x)} ${f1(y - 6)}l3 14`; }
    s += clipG(W, strokeP(rb, SC.dk, 1.1, 'opacity=".4"'));
    // the gold Steward Stripe across the top layer, the cream stripe near the end
    s += clipG(W, clipG(B, fill('M-12 -80L2 -80L-6 0L-20 0Z', SC.gold) + fill('M-12 -80L-7 -80L-15 0L-20 0Z', SC.goldLit)) + clipG(B, fill('M24 -80L31 -80L23 0L16 0Z', PAL.milk, 'opacity=".85"')));
    // the fringed end peeking out at the front
    s += fill('M44 -24Q58 -20 56 -6L46 -6Q48 -16 40 -18Z', SC.red) + fill('M56 -6L46 -6L47 -12L56 -12Z', SC.dk);
    for (let i = 0; i < 4; i++) s += fill(`M${46.5 + i * 2.6} -6l${f1(.6 + i * .3)} 7l1.5 0l-.2 -7Z`, i % 2 ? SC.dk : SC.red);
    if (glint) s += star4(-8, -54, 10 * glint, '#fff6d8', glint) + circ(-8, -54, 18 * glint, '#fff1c8', `opacity="${f2(.25 * glint)}"`);
    return s;
  }
  CH.sammy = function (o) {
    if (!o || !(o.unravel || o.knot || o.stripe || o.shawl || o.shiver || o.frost || o.snug || o.breath)) return SAMMY0(o);
    const pose = o.pose || 'stand';
    if (pose === 'ball' || pose === 'deflate') return SAMMY0(o);
    const t = o.t || 0, fly = pose === 'fly' || pose === 'hover', sh = clamp(o.shiver || 0);
    const chatter = sh > 0 && !((o.talk || 0) > .05) ? (Math.sin(t * 38) > .3 ? .18 * sh : 0) : 0;
    let s = SAMMY0(Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, talk: Math.max(o.talk || 0, chatter) }));
    const bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5;
    const wind = o.wind !== undefined ? o.wind : (fly ? .85 : .08);
    const un = o.knot ? 1 : clamp(o.unravel || 0);
    const gold = !!o.stripe, rib = !!o.stripe;
    // tail
    let tail = '';
    if (!o.snug && un < 1) {
      const P = o.scarfAskew ? [-10, -84 + bob, (o.scarfLen || 46) * .8, 14, t * 3, wind, Math.PI * .4] : [-14, -76 + bob, o.scarfLen || 46, 15, t * (fly ? 14 : 3), wind, Math.PI * .62];
      tail = scarfTail(P[0], P[1], P[2] * (1 - un * .92), P[3] * (1 - un * .35), P[4], P[5], P[6], { gold, rib, fray: un });
    }
    s = s.replace(RE_TAIL, () => tail);
    // band / knot / shawl / snug wrap (drawn where the band was: above the head's lower edge, under the near wing)
    const wingOut = ['hold', 'offer', 'present', 'raise'].includes(pose);
    let band = '';
    // the shawl and the snug wrap were cut for the round sparrow: fit them to the slim one's teardrop body
    const slim = g => `<g transform="translate(0 -54) scale(.68 .8) translate(0 54)">${g}</g>`;
    if (o.snug) band = slim(snugWrap(t, o.glint || 0));
    else {
      band = un >= .85 ? scarfKnot(t) : scarfBand({ gold, rib });
      if (o.shawl) band += slim(leafShawl(o.shawl === true ? 1 : clamp(o.shawl), t, wingOut));
      if (gold && o.glint) band += star4(11, -70, 8 * o.glint, '#fff6d8', o.glint);
    }
    s = s.replace(RE_BAND, () => band);
    if ((o.shawl || o.snug) && !wingOut && !fly) s = s.replace(RE_NEARWING, '');
    // extras over the top (in the body's bob frame)
    let x = '';
    const fr = clamp(o.frost || 0);
    if (fr > 0) {
      const sp = [[-4, -134], [10, -137], [24, -133], [-14, -124], [2, -128], [-30, -100], [-40, -70], [-34, -50], [-20, -96], [36, -128]];
      sp.forEach(([px, py], i) => { x += star4(px, py + bob, (i % 3 ? 2.6 : 3.8) * fr, PAL.milk, .9 * fr); });
      x += fill(`M-16 ${f1(-133 + bob)}Q4 ${f1(-141 + bob)} 26 ${f1(-134 + bob)}`, 'none', `stroke="${PAL.milk}" stroke-width="3" opacity="${f2(.7 * fr)}" stroke-linecap="round"`);
    }
    const brt = clamp(o.breath || 0);
    if (brt > 0) {
      const ph = (t * .8) % 1, k = Math.sin(ph * Math.PI);
      x += `<g opacity="${f2(brt * k * .7)}">` + circ(66 + ph * 30, -98 + bob - ph * 8, 6 + ph * 10, PAL.milk) + circ(80 + ph * 36, -102 + bob - ph * 12, 4 + ph * 8, PAL.milk) + `</g>`;
    }
    if (sh > 0) {
      const k = .5 + .5 * Math.sin(t * 20);
      x += `<g opacity="${f2(sh * (.5 + .5 * k))}">` + strokeP(`M-62 ${f1(-74 + bob)}q-6 6 0 12M-68 ${f1(-80 + bob)}q-8 10 0 22M50 ${f1(-46 + bob)}q6 6 0 12`, PAL.slateLit, 2.6, 'stroke-linecap="round"') + `</g>`;
      s = `<g transform="translate(${f2(Math.sin(t * 57) * 1.6 * sh)} 0)">${s}</g>`;
    }
    return place(o, s + x);
  };
  // the scarf root in world space (where the yarn trail attaches)
  CH.sammy.e4Neck = function (o) {
    const t = o.t || 0, pose = o.pose || 'stand', fly = pose === 'fly' || pose === 'hover';
    const bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5, s = o.s || 1, f = o.f || 1;
    const lx = -14 * f * s * (o.sx || 1), ly = (-76 + bob) * s * (o.sy || 1), a = (o.rot || 0) * Math.PI / 180;
    return [(o.x || 0) + lx * Math.cos(a) - ly * Math.sin(a), (o.y || 0) + lx * Math.sin(a) + ly * Math.cos(a)];
  };

  // ───────── GRANDPA MOSS: the long woolly muffler ─────────
  const GP0 = CH.grandpa;
  const MF = { a: PAL.ochre, aDk: PAL.ochreDk, aLit: PAL.ochreLit, b: '#f1e4c8', bDk: '#ddcba8', c: PAL.sageDk };
  function mufflerV(hx, hy, o) {
    const t = o.t || 0, L = clamp(o.muffler === true ? 1 : +o.muffler, 1, 3);
    const A = [190, -126], B = [hx - 24, hy + 4];
    const dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, nx = -uy, ny = ux;   // n: toward the throat (lower right)
    const ang = Math.atan2(dy, dx) * 180 / Math.PI;
    let neck = '';
    // the front end hanging to his knees (behind the rolls), striped, fringed, swaying with his breath and walk
    const P0 = [A[0] + ux * dl * .32 + nx * 26, A[1] + uy * dl * .32 + ny * 26];
    const sw = Math.sin(t * 1.6) * 6 + (o.pose === 'walk' ? Math.sin((o.walkPhase !== undefined ? o.walkPhase : t * 1.6) * 2) * 8 : 0);
    const E = [P0[0] + 14 + sw, -36];
    const hang = `M${f1(P0[0] - 18)} ${f1(P0[1])}Q${f1(P0[0] - 10 + sw * .3)} ${f1((P0[1] + E[1]) / 2)} ${f1(E[0] - 18)} ${f1(E[1])}L${f1(E[0] + 18)} ${f1(E[1] + 2)}Q${f1(P0[0] + 26 + sw * .3)} ${f1((P0[1] + E[1]) / 2)} ${f1(P0[0] + 18)} ${f1(P0[1])}Z`;
    let stripes = ''; for (let y = P0[1] + 16; y < E[1]; y += 34) stripes += rect(-400, y, 1200, 13);
    neck += fill(hang, MF.a) + clipFill(hang, stripes, MF.b) + clipFill(hang, rect(E[0] - 2, P0[1] - 20, 60, 400), MF.aDk, .55) + pat(hang, 'stripes', 'd', .12);
    for (let i = 0; i < 6; i++) { const fx = E[0] - 15 + i * 6.4; neck += fill(`M${f1(fx)} ${f1(E[1] + i * .3)}l${f1(1 + sw * .05)} 14l2.6 0l-.6 -14Z`, i % 2 ? MF.aDk : MF.a); }
    // three wound rolls, alternating ochre / cream, ribbed, shade toward the lower right
    [.2, .33, .46].forEach((u, i) => {
      const cx = A[0] + dx * u, cy = A[1] + dy * u, c = i % 2 ? MF.b : MF.a, cd = i % 2 ? MF.bDk : MF.aDk;
      let r = ''; for (let k = -3; k <= 3; k++) r += `M${f1(-14)} ${f1(k * 10)}L${f1(14)} ${f1(k * 10 + 2)}`;
      neck += `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f2(ang)})">` + ell(0, 0, 25, 47, c) + lune(0, 0, 25, 47, 300, 110, cd) + lune(0, 0, 23, 43, 160, 250, lit(c, .14)) + strokeP(r, cd, 1.6, 'opacity=".45"') + (i === 1 ? fill(rect(-22, -6, 44, 7), MF.c, 'opacity=".6"') : '') + `</g>`;
    });
    // the back end: trails out behind him along the ground (very long when L is high), wavy, striped, fringed
    const x0 = -150, x1 = -150 - 260 * L, y0 = -2;
    let d = `M${x0} ${y0 - 12}`, d2 = '';
    const N = 10;
    for (let i = 1; i <= N; i++) { const u = i / N, x = lerp(x0, x1, u), y = y0 - 12 + Math.sin(u * 7 + 1) * 5; d += `L${f1(x)} ${f1(y)}`; }
    for (let i = N; i >= 0; i--) { const u = i / N, x = lerp(x0, x1, u), y = y0 + 8 + Math.sin(u * 7 + 1) * 5; d2 += `L${f1(x)} ${f1(y)}`; }
    const tr = d + d2 + 'Z';
    let st = ''; for (let x = x0 - 20; x > x1; x -= 46) st += rect(x - 14, -40, 14, 80);
    let back = fill(tr, MF.a) + clipFill(tr, st, MF.b) + clipFill(tr, rect(x1 - 20, y0, x0 - x1 + 40, 30), MF.aDk, .5);
    for (let i = 0; i < 5; i++) back += fill(`M${f1(x1 + 2)} ${f1(y0 - 10 + i * 4.4)}l-14 ${f1(-1 + i * .6)}l0 2.4l14 .4Z`, i % 2 ? MF.aDk : MF.a);
    return { neck, back };
  }
  CH.grandpa = function (o) {
    if (!o || !o.muffler) return GP0(o);
    let s = GP0(Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1 }));
    const m = s.match(/<g transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\([-\d.]+\) scale\(1\.28\)">/);
    if (!m) return GP0(o);
    const mf = mufflerV(+m[1], +m[2], o);
    s = s.slice(0, m.index) + mf.neck + s.slice(m.index);
    return place(o, mf.back + s);
  };

  // ───────── HAZEL: the clipboard stack, SORTING, the crossed-out sums, the snapped pencil, the grocery bags ─────────
  const HZ0 = CH.hazel;
  const HZC = { fur: '#c96c3f', furLit: '#db8857', furDk: '#a65534', furDeep: '#8a442a' };
  const hzPaw = (x, y, r = 7.4) => circ(x, y, r, HZC.fur) + lune(x, y, r, r, 330, 140, HZC.furDk) + lune(x, y, r * .9, r * .9, 170, 260, HZC.furLit);
  function boardV(tab) {   // one clipboard (rig-local, like v2's clipboardV), with a coloured index tab
    let s = fill('M-22 -34H22Q26 -34 26 -30V28Q26 32 22 32H-22Q-26 32 -26 28V-30Q-26 -34 -22 -34Z', PAL.wood) + fill('M26 -30V28Q26 32 22 32H-22Q-26 32 -26 28V27H21V-30Z', PAL.woodDk);
    s += fill('M-21 -24H21V28H-21Z', PAL.milk);
    if (tab) s += fill('M26 -18h7q2 0 2 2v8q0 2 -2 2h-7Z', tab) + fill('M26 -12h9v2q0 2 -2 2h-7Z', dk(tab, .16));
    return s;
  }
  function clipStackV(n, t) {
    const tabs = [PAL.teal, PAL.coral, PAL.ochre, PAL.sage, PAL.plumLit, PAL.tealLit, PAL.coralLit, PAL.honey, PAL.mossDk || PAL.moss, PAL.rose, PAL.slateLit];
    let s = '';
    for (let i = n - 1; i >= 0; i--) {
      const ox = -i * 1.6, oy = i * 4.2;
      s += G(ox, oy, 1, 0, fill('M-22 -34H22Q26 -34 26 -30V28Q26 32 22 32H-22Q-26 32 -26 28V-30Q-26 -34 -22 -34Z', i % 2 ? PAL.woodDk : PAL.wood) + fill('M26 -18h7q2 0 2 2v8q0 2 -2 2h-7Z', tabs[i % tabs.length]) + fill(rect(-26, 26, 52, 3), PAL.milk, 'opacity=".8"'));
    }
    s += boardV(tabs[0]);
    [-12, -4, 4, 12, 20].forEach((y, i) => { s += fill(`M-17 ${y - 2.4}h4.4v4.4h-4.4Z`, PAL.tealLit) + fill(`M-10 ${y - 1}h${i === 2 ? 18 : 26}v2.2h-${i === 2 ? 18 : 26}Z`, PAL.greyL); });
    s += fill('M-7 -38H7Q10 -38 10 -35V-31Q10 -28 7 -28H-7Q-10 -28 -10 -31V-35Q-10 -38 -7 -38Z', PAL.greyL) + circ(0, -34.6, 1.6, PAL.greyD);
    // a little heart of pride floating up off the stack
    const k = (t * .6) % 1;
    s += heartV(30, -44 - k * 30, 5 + k * 2, PAL.coral, Math.sin(k * Math.PI) * .9);
    return `<g transform="translate(14 -84) rotate(-20)">${s}</g>`;
  }
  function clipLabelV(label) {
    const w = 44;
    return fill(rect(-w / 2, -23, w, 13), PAL.teal) + fill(rect(-w / 2, -14, w, 4), PAL.tealDk) + txt(0, -13.4, label, 8.2, PAL.milk, { font: 'Nunito', weight: 900, max: w - 4, ls: .4 });
  }
  function clipMathV(k) {
    let s = fill('M-21 -24H21V28H-21Z', PAL.milk);
    const rows = ['1 + 1 = 2', '2 − 1 = 1', '1 + 1 = 3?', '2 − 2 = 0'];
    rows.forEach((r, i) => {
      const a = clamp(k * rows.length - i); if (a <= 0) return;
      const y = -14 + i * 11;
      s += `<g opacity="${f2(a)}">` + txt(-18, y, r, 7, PAL.inkSoft, { anchor: 'start', font: 'Nunito', weight: 800 }) + strokeP(`M-19 ${y - 2.4}q10 -3 19 1q8 3 18 -2`, PAL.coralDk, 1.4, 'stroke-linecap="round"') + `</g>`;
    });
    s += ell(10, 22, 9, 3.4, PAL.greyL, 'opacity=".45"') + ell(-6, 16, 7, 2.6, PAL.greyL, 'opacity=".35"');
    return s;
  }
  function pencilSeg(x0, y0, x1, y1, tip, eraser) {   // a pencil piece from (x0,y0) to (x1,y1)
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * 3, ny = ux * 3;
    let s = fill(`M${f1(x0 + nx)} ${f1(y0 + ny)}L${f1(x1 + nx)} ${f1(y1 + ny)}L${f1(x1 - nx)} ${f1(y1 - ny)}L${f1(x0 - nx)} ${f1(y0 - ny)}Z`, PAL.ochre) + fill(`M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}L${f1(x1 - nx)} ${f1(y1 - ny)}L${f1(x0 - nx)} ${f1(y0 - ny)}Z`, PAL.ochreDk);
    if (tip) s += fill(`M${f1(x0 - ux * 12)} ${f1(y0 - uy * 12)}L${f1(x0 + nx)} ${f1(y0 + ny)}L${f1(x0 - nx)} ${f1(y0 - ny)}Z`, PAL.woodLit) + fill(`M${f1(x0 - ux * 12)} ${f1(y0 - uy * 12)}L${f1(x0 - ux * 8 + nx * .34)} ${f1(y0 - uy * 8 + ny * .34)}L${f1(x0 - ux * 8 - nx * .34)} ${f1(y0 - uy * 8 - ny * .34)}Z`, PAL.inkSoft);
    else s += strokeP(`M${f1(x0 + nx)} ${f1(y0 + ny)}l${f1(-ux * 3 + nx * .3)} ${f1(-uy * 3 + ny * .3)}l${f1(ux * 2 - nx * .6)} ${f1(uy * 2 - ny * .6)}l${f1(-ux * 3 - nx * .6)} ${f1(-uy * 3 - ny * .6)}`, PAL.woodLit, 1.6);
    if (eraser) s += fill(`M${f1(x1 + nx)} ${f1(y1 + ny)}L${f1(x1 + ux * 3.4 + nx)} ${f1(y1 + uy * 3.4 + ny)}L${f1(x1 + ux * 3.4 - nx)} ${f1(y1 + uy * 3.4 - ny)}L${f1(x1 - nx)} ${f1(y1 - ny)}Z`, PAL.greyL) + fill(`M${f1(x1 + ux * 3.4 + nx)} ${f1(y1 + uy * 3.4 + ny)}L${f1(x1 + ux * 8 + nx)} ${f1(y1 + uy * 8 + ny)}L${f1(x1 + ux * 8 - nx)} ${f1(y1 + uy * 8 - ny)}L${f1(x1 + ux * 3.4 - nx)} ${f1(y1 + uy * 3.4 - ny)}Z`, PAL.rose);
    return s;
  }
  const RE_PENCIL = new RegExp(`<path d="[^"]*" fill="${reEsc(PAL.woodLit)}"/><path d="[^"]*" fill="${reEsc(PAL.inkSoft)}"/><path d="[^"]*" fill="${reEsc(PAL.ochre)}"/><path d="[^"]*" fill="${reEsc(PAL.ochreDk)}"/><path d="[^"]*" fill="${reEsc(PAL.greyL)}"/><path d="[^"]*" fill="${reEsc(PAL.rose)}"/>`);
  function bagV(icon, k = 1) {   // paper grocery bag hung from its handles; local (0,0) = the handles' top
    const B = '#caa274', BD = '#b08a5e', BL = '#d9b88e';
    let s = strokeP('M-14 22Q-14 0 0 0Q14 0 14 22', BD, 4) + strokeP('M-14 22Q-14 2 0 2', BL, 1.6);
    const bd = 'M-28 20H28L30 92H-30Z';
    s += fill(bd, B) + split(bd, rect(10, 14, 30, 90), BD) + fill(rect(-28, 20, 58, 8), BL) + strokeP('M-29 28H29', BD, 1.4) + pat(bd, 'hstripes', 'd', .06);
    s += strokeP('M-28 20l-4 6M28 20l4 6', BD, 1.4);
    // the stamp
    if (icon === 'house') s += houseV(0, 76, .52, PAL.coral, PAL.vermDk);
    else s += starV(0, 58, 17, PAL.ochre);
    // goods peeking out of the top
    s += icon === 'house' ? fill('M-18 20Q-20 4 -10 2Q-4 10 -6 20Z', PAL.moss) + ell(10, 14, 9, 10, PAL.honeyLit) : fill('M-16 20L-14 0L-6 0L-8 20Z', PAL.plumLit) + starV(12, 8, 8, PAL.goldLit);
    return G(0, 0, k, 0, s);
  }
  CH.hazel = function (o) {
    if (!o || !(o.clipStack || o.clipLabel || o.clipMath || o.pencilSnap || o.bags)) return HZ0(o);
    const t = o.t || 0, oo = Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1 });
    if (o.clipStack) oo.pose = 'hug';
    if (o.bags) oo.pose = 'gasp';
    let s = HZ0(oo);
    if (o.clipStack) s = s.replace(/<g transform="translate\(12 -84\) rotate\(-24\)">[\s\S]*?<\/g>/, () => clipStackV(Math.round(o.clipStack), t));
    if (o.clipLabel || o.clipMath) s = s.replace(/(<g transform="translate\(26 -82\) rotate\(-12\)">[\s\S]*?)(<\/g>)/, (m0, a, b) => a + (o.clipMath ? clipMathV(clamp(+o.clipMath)) : '') + (o.clipLabel ? clipLabelV(String(o.clipLabel)) : '') + b);
    if (o.pencilSnap) {
      const k = clamp(+o.pencilSnap), tap = (oo.pose || 'clip') === 'tap' ? Math.abs(Math.sin(t * 9)) * 6 : 0;
      const hx = 48, hy = -96 - tap, ux = 18 / 34.99, uy = -30 / 34.99;
      const mid = [hx + ux * 13, hy + uy * 13], end = [hx + ux * 35, hy + uy * 35];
      const fl = Ease.out(k), ox = fl * 34, oy = -fl * 30 + k * k * 30, rot = fl * 240;
      let p = pencilSeg(hx, hy, mid[0], mid[1], true, false);
      p += `<g transform="translate(${f1(ox)} ${f1(oy)}) rotate(${f1(rot)} ${f1(mid[0])} ${f1(mid[1])})">${pencilSeg(mid[0], mid[1], end[0], end[1], false, true)}</g>`;
      const bk = env(k, 0, .35, .02, .2);
      if (bk > 0) p += star4(mid[0] + 4, mid[1] - 4, 12 * bk, PAL.goldLit, bk) + strokeP(`M${f1(mid[0] + 10)} ${f1(mid[1] - 14)}l6 -6M${f1(mid[0] + 14)} ${f1(mid[1] - 2)}l8 0M${f1(mid[0] - 2)} ${f1(mid[1] - 16)}l-2 -8`, PAL.inkSoft, 1.8, `opacity="${f2(bk)}" stroke-linecap="round"`);
      s = s.replace(RE_PENCIL, () => p);
    }
    if (o.bags) {
      const sw = Math.sin(t * 2.4) * 3;
      s += `<g transform="translate(-20 -140) rotate(${f2(sw)})">${bagV('house', .95)}</g>` + `<g transform="translate(44 -146) rotate(${f2(-sw)})">${bagV('star', .95)}</g>`;
      s += hzPaw(-20, -140) + hzPaw(44, -146);
    }
    return place(o, s);
  };

  // ───────── BENNY: sketching in his notebook ─────────
  const BEN0 = CH.benny;
  const BH = { hand: '#b0d184', lit: '#c6e0a2', dk: '#93b86a' };
  function sketchArt(kind, k) {   // pencil doodles on the page, revealed with k (stroke-dash draw-on)
    const S = { swing: ['M-24 10V-14Q0 -30 24 -14V10', 'M-10 -20V2M10 -20V2', 'M-14 2H14', 'M-18 -24l-3 -4M18 -24l3 -4M0 -30v-5'], scarf: ['M-24 -18Q0 -6 24 -18', 'M-6 -12Q-10 6 -4 16M4 -12Q6 6 12 14', 'M-8 16l-1 4M-4 16v4M10 14l1 4M14 13l2 3'], house: ['M-18 12V-6H18V12Z', 'M-22 -4L0 -22L22 -4', 'M-4 12V2H4V12', 'M-14 12H14M0 -22v-6l5 2'] }[kind] || [];
    let s = '';
    S.forEach((d, i) => { const a = clamp(k * S.length - i); if (a > 0) s += `<path d="${d}" stroke="${PAL.inkSoft}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="200" stroke-dashoffset="${f1(200 * (1 - a))}" opacity=".85"/>`; });
    return s;
  }
  CH.benny = function (o) {
    if (!o || !o.sketch) return BEN0(o);
    const t = o.t || 0, k = clamp(o.sketch === true ? 1 : +o.sketch);
    let s = BEN0(Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, pose: 'pray', mood: o.mood || 'happy' }));
    const dy = Math.sin(t * 2.2);
    let nb = '';
    // the open notebook, tilted, held at the chest: cover planes, two pages, spiral rings at the top
    const cv = 'M-46 -30H46Q50 -30 50 -26V30Q50 34 46 34H-46Q-50 34 -50 30V-26Q-50 -30 -46 -30Z';
    nb += fill(cv, PAL.slate) + fill('M-50 26H50V30Q50 34 46 34H-46Q-50 34 -50 30Z', PAL.slateDk);
    nb += fill('M-46 -26H-2V30H-46Z', PAL.milk) + fill('M2 -26H46V30H2Z', PAL.paper) + fill('M-2 -26H2V30H-2Z', PAL.paper3);
    let lines = ''; for (let y = -16; y < 28; y += 8) lines += `M-42 ${y}H-6M6 ${y}H42`;
    nb += strokeP(lines, PAL.tealLit, .8, 'opacity=".5"');
    nb += G(-24, 2, 1, 0, sketchArt(o.sketchArt || 'swing', k)) + G(24, 2, .8, 0, sketchArt(o.sketchArt === 'house' ? 'swing' : 'house', clamp(k * 2 - 1)));
    for (let i = 0; i < 8; i++) nb += `<ellipse cx="${-40 + i * 11.4}" cy="-30" rx="2.6" ry="5" fill="none" stroke="${PAL.greyD}" stroke-width="1.6"/>`;
    // the drawing hand with its pencil, scribbling
    const sx = 18 + Math.sin(t * 7.3) * 12 * (k < 1 ? 1 : .25), sy = 6 + Math.sin(t * 11.1) * 6 * (k < 1 ? 1 : .25);
    nb += pencilSeg(sx + 2, sy - 2, sx + 22, sy - 30, true, true) + circ(sx + 10, sy - 12, 9.5, BH.hand) + lune(sx + 10, sy - 12, 9.5, 9.5, 330, 100, BH.dk) + lune(sx + 10, sy - 12, 9, 9, 170, 270, BH.lit);
    s += `<g transform="translate(6 ${f1(-112 + dy)}) rotate(-8)">${nb}</g>`;
    return place(o, s);
  };

  // ───────── MRS. TURNIP: holding something, knitting ─────────
  const TUR0 = CH.turnip;
  const TUA = { arm: '#e9c9b0', armDk: '#cfa68c' };
  const TU_ARMS = limbC([-60, -84], [-80, -64], [-66, -46], 11, 9, TUA.arm, TUA.armDk) + mittenC(-66, -46, 8.5, TUA.arm, TUA.armDk) + limbC([60, -84], [80, -64], [66, -46], 11, 9, TUA.arm, TUA.armDk) + mittenC(66, -46, 8.5, TUA.arm, TUA.armDk);
  function knitPiece(len, t, stripe, col = SC.red) {   // the knitted piece hanging from the needles (top at y 0)
    const L = Math.max(6, len), sw = Math.sin(t * 2) * 2;
    const d = `M-18 0H18L${f1(16 + sw)} ${f1(L)}H${f1(-16 + sw)}Z`;
    let s = fill(d, col) + split(d, rect(4, -4, 30, L + 10), dk(col, .18));
    let r = ''; for (let x = -14; x <= 14; x += 5) r += `M${x} 2L${f1(x + sw * .9)} ${f1(L - 2)}`;
    s += clipG(d, strokeP(r, dk(col, .28), 1.2, 'opacity=".5"'));
    let v = ''; for (let y = 6; y < L - 2; y += 7) v += `M-16 ${y}l4 3l4 -3l4 3l4 -3l4 3l4 -3l4 3l4 -3`;
    s += clipG(d, strokeP(v, lit(col, .2), 1, 'opacity=".45"'));
    if (stripe && L > 40) s += clipG(d, fill(rect(-30, L * .42, 60, 9), SC.gold) + fill(rect(-30, L * .42, 60, 3), SC.goldLit));
    return s;
  }
  CH.turnip = function (o) {
    if (!o || !(o.hold || o.knit)) return TUR0(o);
    const t = o.t || 0;
    let s = TUR0(Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, pose: undefined }));
    let arms = '';
    if (o.knit) {
      const k = clamp(o.knit === true ? 1 : +o.knit), rate = o.knitRate || 6, c = Math.sin(t * rate), lx = -20 + c * 3, rx = 22 - c * 3, ly = -80 - Math.max(0, c) * 4, ry = -80 - Math.max(0, -c) * 4;
      arms += G(0, -76, 1, 0, knitPiece(14 + k * 60, t, o.knitStripe));
      // the needles crossing above the piece (wooden, with round knobs)
      arms += ln(lx - 6, ly + 4, lx + 40, ly - 20, PAL.woodLit, 3.4, 'stroke-linecap="round"') + circ(lx - 7, ly + 5, 3.6, PAL.coral);
      arms += ln(rx + 6, ry + 4, rx - 40, ry - 20, PAL.wood, 3.4, 'stroke-linecap="round"') + circ(rx + 7, ry + 5, 3.6, PAL.coral);
      arms += strokeP(`M${f1(rx + 6)} ${f1(ry + 2)}Q${f1(rx + 40)} ${f1(ry + 30)} 70 -6`, SC.red, 1.8, 'opacity=".9"');
      arms += limbC([-60, -84], [-60, -60], [lx, ly], 11, 9, TUA.arm, TUA.armDk) + mittenC(lx, ly, 8.5, TUA.arm, TUA.armDk);
      arms += limbC([60, -84], [62, -60], [rx, ry], 11, 9, TUA.arm, TUA.armDk) + mittenC(rx, ry, 8.5, TUA.arm, TUA.armDk);
    } else {
      const b = Math.sin(t * 2.2) * 2;
      arms += limbC([-60, -84], [-64, -58], [-24, -78 + b], 11, 9, TUA.arm, TUA.armDk) + limbC([60, -84], [64, -58], [24, -80 + b], 11, 9, TUA.arm, TUA.armDk);
      arms += G(0, -88 + b, 1, 0, o.hold) + mittenC(-24, -78 + b, 8.5, TUA.arm, TUA.armDk) + mittenC(24, -80 + b, 8.5, TUA.arm, TUA.armDk);
    }
    const i = s.lastIndexOf(TU_ARMS);
    if (i >= 0) s = s.slice(0, i) + arms + s.slice(i + TU_ARMS.length);
    return place(o, s);
  };

  // ───────── THE MAGPIES: the plop through the seatless swing ─────────
  const MAG0 = CH.magpie;
  CH.magpie = function (o) {
    if (!o || !(o.plop || o.sit || o.dizzy || o.flail)) return MAG0(o);
    const t = o.t || 0, sq = clamp(o.plop || 0), fl = clamp(o.flail || 0);
    let s = '';
    if (fl > 0) {   // both wings thrown up (behind the body), flapping
      const a = Math.sin(t * 18) * 14 * fl;
      const W = 'M0 0C10 -30 30 -54 52 -60C46 -44 38 -24 22 -6Z';
      s += `<g transform="translate(-14 -58) rotate(${f2(-60 * fl + a)})" opacity="${f2(fl)}">${fill(W, PAL.tealDk)}${fill('M0 0C10 -30 30 -54 52 -60L40 -40C30 -30 18 -16 8 -2Z', '#2f4f55')}${fill('M30 -44L52 -60L44 -40Z', '#221e23')}</g>`;
      s += `<g transform="translate(-4 -60) rotate(${f2(-20 * fl - a)})" opacity="${f2(fl)}">${fill(W, PAL.teal)}${fill('M30 -44L52 -60L44 -40Z', '#2f2a2f')}</g>`;
    }
    let body = MAG0(Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, phone: o.phone === undefined ? !(o.sit || o.flail) : o.phone, lean: (o.lean || 0) + (o.sit ? -12 : 0) + fl * -10 }));
    if (o.sit) body = `<g transform="translate(-6 10)">${body}</g>` + fill('M2 -4L26 -10L28 -6L6 0Z M14 -2L36 -4L36 0L14 2Z', '#3c363c') + fill('M24 -14l8 2l-6 4ZM34 -8l7 3l-7 2Z', '#3c363c');
    s += `<g transform="scale(${f2(1 + .18 * sq)} ${f2(1 - .26 * sq)})">${body}</g>`;
    const dz = clamp(o.dizzy || 0);
    if (dz > 0) for (let i = 0; i < 3; i++) { const a = t * 4.4 + i * 2.09, x = 20 + Math.cos(a) * 34, y = -118 + Math.sin(a) * 9 + (o.sit ? 10 : 0); s += star4(x, y, 7 + 2 * Math.sin(t * 9 + i), i % 2 ? PAL.goldLit : PAL.milk, dz * (Math.sin(a) > -.6 ? 1 : .5)); }
    if (o.sit || sq > 0) for (let i = 0; i < 3; i++) { const ph = (t * .5 + i * .33) % 1; s += `<g opacity="${f2(Math.sin(ph * Math.PI) * .9)}" transform="translate(${f1(-30 + i * 34 + Math.sin(ph * 6 + i) * 12)} ${f1(-130 + ph * 110)}) rotate(${f1(Math.sin(ph * 5 + i) * 50)})">${fill('M0 -9C5 -4 5 4 0 9C-5 4 -5 -4 0 -9Z', i % 2 ? PAL.milk : '#2f2a2f')}${ln(0, -8, 0, 10, '#8a8088', 1)}</g>`; }
    return place(o, s);
  };

  // ───────── THE SPIDER (cold open) ─────────
  // A tiny round plum spider with big kind eyes and a cream smile; ochre chevrons on its back, three tufts on top.
  // Eight thin legs (far legs darker). o.thumb lifts the near front leg into a silent, impressed thumbs-up.
  const SPD = { body: '#6e566a', lit: '#87707f', dk: '#523f4f', leg: '#5f4a5b', legFar: '#4a3946', legDk: '#4b3a48', chev: PAL.ochre, cheek: PAL.rose };
  CH.spider = function (o) {
    const t = o.t || 0, mood = o.mood || 'happy', th = clamp(o.thumb || 0), br = Math.sin(t * 3) * 1.4;
    let s = '';
    if (o.dangle) s += ln(4, -o.dangle * 2.4 - 140, 4, -90, '#efeae0', 2.4, 'opacity=".9"');
    else s += shadowV(0, 2, 80, 10, .45);
    const foot = (x, y, c) => circ(x, y - 3, 5.6, c);
    // far legs (darker, behind)
    [[-24, -48, -64, -84, -78, 0], [-10, -46, -36, -92, -46, 0], [8, -46, 24, -92, 34, 0], [20, -48, 54, -84, 68, 0]].forEach(([ax, ay, cx, cy, bx, by]) => { s += limb([ax + 6, ay + br], [cx + 6, cy], [bx + 6, by - 3], 9, 6, SPD.legFar) + foot(bx + 6, by, SPD.legFar); });
    // body: the abdomen behind, the head in front
    const AB = [-20, -62 + br], HD = [26, -58 + br];
    const abD = `M${AB[0] - 44} ${AB[1]}a44 38 0 1 0 88 0a44 38 0 1 0 -88 0Z`;
    s += oval(AB[0], AB[1], 44, 38, SPD.body, .18, .14) + clipG(abD, strokeP(`M${AB[0] - 34} ${AB[1] - 14}l13 11l13 -11l13 11l13 -11l13 11M${AB[0] - 28} ${AB[1] + 6}l11 9l11 -9l11 9l11 -9l11 9`, SPD.chev, 4.6, 'opacity=".55" stroke-linejoin="round"'));
    s += strokeP(`M${AB[0] - 6} ${AB[1] - 36}q-6 -10 2 -14M${AB[0] + 6} ${AB[1] - 37}q4 -10 -2 -15`, SPD.dk, 3.4, 'stroke-linecap="round"');
    s += oval(HD[0], HD[1], 31, 29, SPD.lit, .2, .1);
    const eo = { look: o.look || [.3, 0], blink: o.blink || 0, skin: SPD.lit, lash: SPD.dk, ink: PAL.ink, sparkle: mood === 'wow' };
    const wide = mood === 'wow' ? 1.12 : 1;
    s += eyeV(HD[0] + 1, HD[1] - 6, 9.8 * wide, 11.6 * wide, { ...eo, pr: 6.2 * wide, skin: SPD.body }) + eyeV(HD[0] + 20, HD[1] - 5, 11 * wide, 13 * wide, { ...eo, pr: 7 * wide });
    s += circ(HD[0] + 6, HD[1] - 24, 2.8, PAL.ink) + circ(HD[0] + 16, HD[1] - 24, 2.8, PAL.ink) + circ(HD[0] + 6.7, HD[1] - 24.8, .9, PAL.milk) + circ(HD[0] + 16.7, HD[1] - 24.8, .9, PAL.milk);
    s += STYLE.blush(HD[0] + 25, HD[1] + 9, 1.6, { op: .6, col: SPD.cheek });
    const mo = clamp(o.talk || 0);
    s += mood === 'wow' && mo < .1 ? ell(HD[0] + 13, HD[1] + 13, 4, 5.2, '#5e2a2c') : fill(smileD(HD[0] + 3, HD[1] + 10, HD[0] + 12, HD[1] + 18 + mo * 4, HD[0] + 22, HD[1] + 9, 1.5), '#5e2a2c');
    // near legs; the front one can rise into a thumbs-up
    [[-26, -42, -70, -76, -88, 0], [-12, -40, -42, -84, -54, 0], [6, -40, 22, -86, 30, 0]].forEach(([ax, ay, cx, cy, bx, by]) => { s += limb([ax, ay + br], [cx, cy], [bx, by - 3], 9.6, 6.4, SPD.leg, SPD.legDk) + foot(bx, by, SPD.leg); });
    const u = Ease.out(th), fb = [lerp(64, 60, u), lerp(-3, -112, u)], fc = [lerp(56, 74, u), lerp(-76, -62, u)];
    s += limb([30, -42 + br], fc, fb, 9.6, 6.6, SPD.leg, SPD.legDk);
    if (th > .02) {
      const k = Ease.back(clamp(th * 1.3));
      s += G(fb[0], fb[1], k, -8, circ(0, 0, 11, SPD.leg) + lune(0, 0, 11, 11, 320, 120, SPD.legDk) + lune(0, 0, 10, 10, 170, 260, SPD.lit) + fill('M-5 -6Q-6 -24 1 -25Q8 -24 6 -6Z', SPD.leg) + fill('M1 -25Q8 -24 6 -6L1 -6Z', SPD.legDk) + strokeP('M-8 2h12M-8 6h11', SPD.legDk, 1.4, 'opacity=".6"') + star4(18, -22, 7, PAL.goldLit, .9 * k));
    } else s += foot(fb[0], 0, SPD.leg);
    return place(Object.assign({}, o, { s: (o.s || 1) * .42 }), s);
  };

  // ───────── THE CAMEL (Owl's Deep Dive, o12) ─────────
  // A sandy cartoon dromedary facing right: long knobbly legs with wide pads, a shaggy hump with a zip over the top, a long
  // curved neck, a sleepy-proud face with long lashes and a soft droopy lip. Unzipped, the hump opens like a lunchbox:
  // inside, packed tidily, a water jug, flatbreads, a bunch of dates and a little cheese, all just enough.
  const CM = { body: '#d4a96d', lit: '#e1bc84', dk: '#b98d55', deep: '#9e7444', shag: '#c08a52', pad: '#8b6a4c', muzzle: '#e8cba2', inside: '#6d4a33', insideDk: '#55392a', zip: PAL.greyL, zipDk: PAL.grey, lash: '#3e2a1e' };
  CH.camel = function (o) {
    const t = o.t || 0, zip = clamp(o.zip || 0), peek = clamp(o.peek || 0), mood = o.mood || 'happy';
    const nod = (o.nod ? clamp(o.nod) : 0) * Math.max(0, Math.sin(t * 6)) * 8;
    const br = Math.sin(t * 1.6) * 2;
    let s = shadowV(10, 2, 210, 22, .55);
    const leg = (x, far) => { const c = far ? CM.dk : CM.body, d = far ? CM.deep : CM.dk; return limb([x, -190], [x + 8, -100], [x + 2, -16], 34, 22, c, d) + circ(x + 6, -96, 15, far ? CM.dk : CM.lit) + lune(x + 6, -96, 15, 15, 320, 120, d) + ell(x + 8, -9, 25, 11, far ? dk(CM.pad, .1) : CM.pad); };
    s += leg(-96, true) + leg(96, true);
    s += strokeP(`M-150 -250Q${f1(-176 + Math.sin(t * 2) * 4)} -212 ${f1(-170 + Math.sin(t * 2) * 6)} -178`, CM.dk, 10, 'stroke-linecap="round"') + fill(`M${f1(-180 + Math.sin(t * 2) * 6)} -188l9 28l11 -26Z`, CM.deep);
    let b = '';
    // body + hump in one rounded silhouette (the hump's lid is drawn separately above the zip)
    const BD = 'M-160 -236C-164 -282 -136 -296 -124 -298C-114 -318 -106 -330 -100 -340Q-4 -360 92 -340C98 -328 104 -314 112 -300C140 -296 168 -282 166 -236C164 -190 110 -176 0 -176C-110 -176 -158 -190 -160 -236Z';
    b += fill(BD, CM.body) + split(BD, 'M-200 -220C-60 -200 80 -202 220 -226V-150H-200Z', CM.dk) + split(BD, 'M-200 -330H-20C-90 -320 -140 -290 -166 -246Z', CM.lit) + pat(BD, 'dots', 'd', .05);
    const open = clamp((zip - .6) / .4), sl = clamp(zip / .6);
    const seamY = u => -350 + Math.pow(u - .5, 2) * 44;
    if (open > 0) {
      const IN = 'M-98 -340Q-4 -362 90 -340Q-4 -318 -98 -340Z';
      b += fill(IN, CM.inside) + split(IN, rect(-100, -342, 200, 30), CM.insideDk);
      b += `<g opacity="${f2(clamp(open * 2))}">`;
      b += G(-58, -342, 1, -6, fill('M-12 0C-14 -20 -10 -34 0 -38C10 -34 14 -20 12 0Z', PAL.teal) + fill('M0 -38C10 -34 14 -20 12 0H0Z', PAL.tealDk) + fill(rect(-5, -46, 10, 9), PAL.woodDk) + strokeP('M-6 -24H6', PAL.tealLit, 2));
      b += G(-20, -342, 1, 4, ell(0, -8, 24, 9, PAL.honeyLit) + lune(0, -8, 24, 9, 320, 140, PAL.honey) + ell(4, -18, 22, 8, PAL.ochreLit) + lune(4, -18, 22, 8, 320, 140, PAL.ochre));
      b += G(22, -344, 1, 0, [[-8, -10], [0, -14], [8, -10], [-4, -20], [4, -22], [0, -6]].map(([x, y]) => ell(x, y, 5, 7, PAL.plum) + lune(x, y, 5, 7, 300, 100, PAL.plumDk)).join('') + strokeP('M0 -26v-6', PAL.moss, 2));
      b += G(56, -342, 1, 8, fill('M-14 0L14 0L0 -22Z', PAL.honeyLit) + fill('M0 0L14 0L0 -22Z', PAL.honey) + circ(-3, -6, 2, PAL.honey));
      b += `</g>`;
    }
    // the hump's lid: the dome above the zip seam, a few shaggy tufts on top
    const LID = 'M-100 -340C-96 -388 -60 -414 -4 -416C52 -416 88 -390 92 -340Q-4 -360 -100 -340Z';
    let lid = fill(LID, CM.body) + split(LID, 'M28 -430Q88 -394 90 -340H140V-430Z', CM.dk) + split(LID, 'M-120 -430H6Q-62 -410 -92 -352L-120 -350Z', CM.lit);
    lid += strokeP('M-40 -406q8 -14 16 0M-10 -414q8 -14 16 0M22 -410q8 -14 16 0', CM.shag, 6, 'stroke-linecap="round"');
    if (open > 0) lid += fill('M-98 -341Q-4 -362 90 -341Q-4 -352 -98 -341Z', CM.insideDk);
    b += `<g transform="rotate(${f2(-open * 118)} -100 -342)">${lid}</g>`;
    let teeth = ''; for (let i = 0; i <= 26; i++) { const u = i / 26, x = lerp(-98, 90, u); if (u > sl && open <= 0 && sl < 1) { teeth += `M${f1(x)} ${f1(seamY(u) - 3)}v6`; } else if (open <= 0 && u <= sl) teeth += `M${f1(x - 2)} ${f1(seamY(u) - 3)}l-2 6M${f1(x + 2)} ${f1(seamY(u) - 3)}l2 6`; }
    if (open <= 0) b += strokeP(teeth, CM.zipDk, 3.4) + strokeP(teeth, CM.zip, 1.6);
    const slX = lerp(-94, 86, sl), slY = seamY(sl) - 2;
    if (open < .3) b += G(slX, slY, 1, 0, fill('M-7 -7H7V7H-7Z', PAL.grey) + fill('M-7 -7H7V-3H-7Z', PAL.greyL) + fill('M-2.4 5H2.4L3.4 22Q0 26 -3.4 22Z', PAL.greyL) + circ(0, 18, 2.2, PAL.grey), `opacity="${f2(1 - open / .3)}"`);
    s += `<g transform="translate(0 ${f2(br * .5)})">${b}</g>`;
    s += leg(-62, false) + leg(128, false);
    // neck: a thick tapered limb from the chest to the head; peek swings the head back over the hump
    const pk = Ease.io(peek), hx = lerp(262, 70, pk), hy = lerp(-430, -452, pk) + nod + br;
    const base = [134, -250 + br * .5], ctl = [lerp(270, 200, pk), lerp(-250, -460, pk)], hb = [hx + lerp(-16, 20, pk), hy + 30];
    s += limb(base, ctl, hb, lerp(92, 78, pk), lerp(52, 46, pk), CM.body, CM.dk);
    s += strokeP(`M${f1(base[0] - 30)} ${f1(base[1] - 34)}Q${f1(ctl[0] - 30)} ${f1(ctl[1] - 10)} ${f1(hb[0] - 16)} ${f1(hb[1] - 16)}`, CM.shag, 8, 'stroke-linecap="round" opacity=".7"');
    let h = '';
    const HEAD = 'M-38 -14C-40 -44 -12 -58 16 -56C46 -54 66 -38 80 -16C90 2 84 24 62 28C34 32 0 30 -20 22C-34 16 -38 4 -38 -14Z';
    h += fill('M-22 -48l-8 -20l17 11Z', CM.dk) + fill('M2 -55l2 -20l12 16Z', CM.body);
    h += fill(HEAD, CM.body) + split(HEAD, 'M34 0Q56 16 90 8V44H22Z', CM.dk) + split(HEAD, 'M-44 -66H22Q-12 -48 -30 -22L-44 -12Z', CM.lit);
    h += fill('M34 -12C56 -16 78 -9 82 6C84 20 74 28 56 28C42 28 31 22 29 11Z', CM.muzzle) + clipFill('M34 -12C56 -16 78 -9 82 6C84 20 74 28 56 28C42 28 31 22 29 11Z', 'M40 12Q64 18 90 8V40H30Z', dk(CM.muzzle, .1));
    h += fill('M64 -3q7 -4 11 1q-6 3 -11 -1Z', CM.lash);
    h += fill(`M38 24Q56 ${f1(40 + (o.talk || 0) * 8)} 74 24Q58 31 38 24Z`, dk(CM.muzzle, .2));
    const eo = { look: o.look || (peek > .5 ? [.4, .9] : [.4, .1]), blink: o.blink || 0, skin: CM.body, lash: CM.lash, ink: PAL.ink, lid: mood === 'content' ? 0 : .16 };
    if (mood === 'content') eo.closed = true;
    h += eyeV(12, -22, 12.4, 13.4, { ...eo, pr: 7.4 });
    h += mood === 'content' ? strokeP('M2 -18l-5 5M9 -15l-2 6M16 -15l2 6', CM.lash, 2.2, 'stroke-linecap="round"') : strokeP('M0 -33l-7 -6M6 -36l-2 -9M14 -36l2 -9M22 -33l6 -6', CM.lash, 2.6, 'stroke-linecap="round"');
    if (mood !== 'content') h += browV(14, -42, 20, -8, 4.4, CM.lash);
    h += strokeP('M44 14Q58 22 72 14', dk(CM.muzzle, .4), 2.4, 'stroke-linecap="round"');
    h += STYLE.blush(38, -2, 2, { op: .5, col: PAL.coral });
    s += `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f2(lerp(0, -34, pk) + nod * .8)}) scale(${f2(pk > .5 ? -1.2 : 1.2)} 1.2)">${h}</g>`;
    return place(o, s);
  };

  // ───────── THE HEDGEHOG (a shop customer) ─────────
  const HH = { spine: '#7a5a43', spineLit: '#93725a', spineDk: '#5e4433', face: '#e8cfaa', faceDk: '#d3b68d', nose: '#3a2a24', scarf: PAL.teal, scarfDk: PAL.tealDk, scarfLit: PAL.tealLit, foot: '#c7a27c' };
  CH.hedgehog = function (o) {
    const t = o.t || 0, mood = o.mood || 'happy', sway = clamp(o.sway || 0), dreamy = mood === 'dreamy';
    const br = Math.sin(t * 2.2) * 1.4, rot = Math.sin(t * 1.4) * 5 * sway;
    let s = shadowV(0, 2, 50, 8, .5);
    s += ell(-14, -4, 13, 6, dk(HH.foot, .14)) + ell(16, -4, 13, 6, HH.foot);
    let b = '';
    // spiky back: a zigzag silhouette over the round body
    let d = 'M-46 -30'; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.05 + i / 12 * .95), r = i % 2 ? 50 : 62; d += `L${f1(-4 + Math.cos(a) * r)} ${f1(-56 + Math.sin(a) * r * .95)}`; }
    d += 'L40 -30Q0 -8 -46 -30Z';
    b += fill(d, HH.spine) + split(d, 'M10 -130L80 -130L80 0L20 0Z', HH.spineDk) + split(d, 'M-80 -130L-10 -130Q-40 -90 -60 -40L-80 -40Z', HH.spineLit);
    let q = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + i / 9 * .8); q += `M${f1(-4 + Math.cos(a) * 26)} ${f1(-56 + Math.sin(a) * 26)}L${f1(-4 + Math.cos(a) * 46)} ${f1(-56 + Math.sin(a) * 44)}`; }
    b += strokeP(q, HH.spineDk, 2, 'opacity=".55"');
    // the face (cream, with the pointed snout to the right)
    const FD = 'M2 -82C26 -84 40 -70 56 -58C62 -54 62 -48 56 -46C40 -40 22 -30 4 -30C-8 -40 -10 -70 2 -82Z';
    b += fill(FD, HH.face) + split(FD, 'M20 -50Q40 -46 70 -48V-20H10Z', HH.faceDk);
    b += circ(59, -52, 4.6, HH.nose) + circ(58, -53.6, 1.4, PAL.milk, 'opacity=".7"');
    const eo = { look: o.look || [.3, 0], blink: o.blink || 0, skin: HH.face, lash: HH.spineDk, ink: PAL.ink };
    if (dreamy) eo.closed = 'happy';
    b += eyeV(28, -64, 6.4, 7.6, { ...eo, pr: 4.2 });
    b += STYLE.blush(38, -48, 1.4, { op: .65, col: PAL.rose });
    b += fill(smileD(36, -42, 44, -37 + clamp(o.talk || 0) * 4, 52, -44, 1.2), '#5e2a2c');
    // ear
    b += circ(10, -80, 7, HH.faceDk) + circ(10, -80, 3.6, PAL.rose);
    // teal knit scarf with a stripe and a fringed end
    b += fill('M-6 -40Q22 -30 48 -44L50 -34Q22 -20 -6 -30Z', HH.scarf) + fill('M-6 -36Q22 -26 49 -39L50 -34Q22 -20 -6 -30Z', HH.scarfDk) + fill('M30 -34Q36 -16 32 -2L22 -4Q26 -18 22 -30Z', HH.scarf) + fill('M22 -12L32 -10L32 -7L22 -9Z', PAL.milk, 'opacity=".8"');
    // little arm + paw, the basket on the arm
    if (o.basket !== false) b += G(34, -22, 1, 0, fill('M-18 -16H18L14 8H-14Z', PAL.woodLit) + split('M-18 -16H18L14 8H-14Z', rect(4, -20, 20, 30), PAL.wood) + pat('M-18 -16H18L14 8H-14Z', 'weave', 'd', .25) + strokeP('M-16 -16Q0 -40 16 -16', PAL.woodDk, 3) + ball(-6, -18, 6, PAL.coral) + ball(6, -19, 5, PAL.ochre));
    b += limb([16, -40], [24, -34], [26, -30], 8, 7, HH.foot) + circ(26, -30, 5.4, HH.foot);
    s += `<g transform="translate(0 ${f2(br)}) rotate(${f2(rot)} 0 0)">${b}</g>`;
    if (dreamy && o.notes !== false) for (let i = 0; i < 2; i++) { const k = (t * .4 + i * .5) % 1; s += noteV(40 + i * 18 + Math.sin(k * 6) * 6, -100 - k * 50, .8, PAL.plum, Math.sin(k * Math.PI) * .8); }
    return place(o, s);
  };

  // ───────── THE RABBITS (two shop customers) ─────────
  const RBV = {
    a: { fur: '#a89280', lit: '#bba795', dk: '#8b7666', belly: '#efe3cf', ear: PAL.rose, scarf: PAL.sage, scarfDk: PAL.sageDk, flop: false },
    b: { fur: '#e6d6bd', lit: '#f1e6d2', dk: '#ccb998', belly: '#fbf5e8', ear: PAL.roseLit, scarf: PAL.ochre, scarfDk: PAL.ochreDk, flop: true },
  };
  CH.rabbit = function (o) {
    const t = o.t || 0, V = RBV[o.variant] || RBV.a, mood = o.mood || 'happy', dreamy = mood === 'dreamy', sway = clamp(o.sway || 0);
    const br = Math.sin(t * 2.4 + (o.variant === 'b' ? 1 : 0)) * 1.6, rot = Math.sin(t * 1.3 + (o.variant === 'b' ? 2 : 0)) * 4 * sway;
    let s = shadowV(0, 2, 44, 8, .5);
    s += ell(-14, -5, 18, 7, V.dk) + ell(18, -5, 18, 7, V.fur) + lune(18, -5, 18, 7, 10, 170, V.dk);
    let b = '';
    b += circ(-34, -40, 11, V.belly) + lune(-34, -40, 11, 11, 320, 120, dk(V.belly, .1));   // cotton tail
    const BD = 'M-34 -30C-40 -80 -16 -110 6 -110C30 -110 46 -80 36 -30C30 -6 -28 -6 -34 -30Z';
    b += fill(BD, V.fur) + split(BD, 'M14 -120Q46 -80 30 -6H60V-120Z', V.dk) + split(BD, 'M-50 -120H0Q-26 -100 -30 -50L-50 -40Z', V.lit);
    b += ell(8, -50, 20, 30, V.belly) + lune(8, -50, 20, 30, 330, 140, dk(V.belly, .1));
    // head
    const hx = 10, hy = -136;
    const earW = Math.sin(t * 1.7) * 4;
    b += `<g transform="rotate(${f2(-14 + earW)} ${hx - 10} ${hy - 22})">${fill(`M${hx - 18} ${hy - 22}C${hx - 30} ${hy - 70} ${hx - 22} ${hy - 96} ${hx - 10} ${hy - 96}C${hx + 2} ${hy - 96} ${hx + 2} ${hy - 60} ${hx - 2} ${hy - 22}Z`, V.dk)}${fill(`M${hx - 14} ${hy - 30}C${hx - 22} ${hy - 66} ${hx - 18} ${hy - 86} ${hx - 10} ${hy - 86}C${hx - 4} ${hy - 86} ${hx - 4} ${hy - 60} ${hx - 6} ${hy - 30}Z`, mx(V.ear, V.dk, .3))}</g>`;
    if (V.flop) b += `<g transform="rotate(${f2(64 - earW)} ${hx + 8} ${hy - 26})">${fill(`M${hx} ${hy - 24}C${hx - 8} ${hy - 70} ${hx} ${hy - 94} ${hx + 12} ${hy - 94}C${hx + 24} ${hy - 94} ${hx + 22} ${hy - 60} ${hx + 16} ${hy - 24}Z`, V.fur)}${fill(`M${hx + 4} ${hy - 32}C${hx - 2} ${hy - 66} ${hx + 4} ${hy - 84} ${hx + 12} ${hy - 84}C${hx + 18} ${hy - 84} ${hx + 18} ${hy - 60} ${hx + 12} ${hy - 32}Z`, V.ear)}</g>`;
    else b += `<g transform="rotate(${f2(8 - earW)} ${hx + 8} ${hy - 26})">${fill(`M${hx} ${hy - 24}C${hx - 8} ${hy - 70} ${hx} ${hy - 98} ${hx + 12} ${hy - 98}C${hx + 24} ${hy - 98} ${hx + 22} ${hy - 60} ${hx + 16} ${hy - 24}Z`, V.fur)}${fill(`M${hx + 4} ${hy - 32}C${hx - 2} ${hy - 68} ${hx + 4} ${hy - 88} ${hx + 12} ${hy - 88}C${hx + 18} ${hy - 88} ${hx + 18} ${hy - 62} ${hx + 12} ${hy - 32}Z`, V.ear)}</g>`;
    b += oval(hx, hy, 34, 31, V.fur, .16, .14);
    b += ell(hx + 18, hy + 10, 17, 13, V.belly) + lune(hx + 18, hy + 10, 17, 13, 340, 130, dk(V.belly, .1));
    const eo = { look: o.look || [.3, 0], blink: o.blink || 0, skin: V.fur, lash: dk(V.dk, .3), ink: PAL.ink };
    if (dreamy) eo.closed = 'happy';
    b += eyeV(hx + 2, hy - 6, 7.6, 9.4, { ...eo, pr: 5, skin: V.dk }) + eyeV(hx + 21, hy - 5, 8.4, 10.2, { ...eo, pr: 5.6 });
    b += fill(`M${hx + 30} ${hy + 2}q5 -3 8 1q-3 5 -8 -1Z`, PAL.rose);
    b += STYLE.blush(hx + 30, hy + 9, 1.5, { op: .55, col: PAL.coral });
    const mo = clamp(o.talk || 0);
    b += fill(smileD(hx + 22, hy + 13, hx + 29, hy + 18 + mo * 5, hx + 36, hy + 12, 1.2), '#5e2a2c') + fill(`M${hx + 27} ${hy + 14}h4.6v5q0 1 -1 1h-2.6q-1 0 -1 -1Z`, PAL.milk);
    // scarf
    b += fill(`M${hx - 26} ${hy + 22}Q${hx} ${hy + 34} ${hx + 30} ${hy + 20}L${hx + 31} ${hy + 31}Q${hx} ${hy + 44} ${hx - 26} ${hy + 32}Z`, V.scarf) + fill(`M${hx - 26} ${hy + 28}Q${hx} ${hy + 40} ${hx + 31} ${hy + 27}L${hx + 31} ${hy + 31}Q${hx} ${hy + 44} ${hx - 26} ${hy + 32}Z`, V.scarfDk);
    b += fill(`M${hx - 14} ${hy + 30}Q${hx - 22} ${hy + 50} ${hx - 18} ${hy + 64}L${hx - 8} ${hy + 62}Q${hx - 10} ${hy + 48} ${hx - 4} ${hy + 34}Z`, V.scarf);
    // paws
    b += limb([-14, -96], [-22, -80], [-14, -70], 9, 8, V.dk) + circ(-14, -70, 6.6, V.dk);
    const hp = o.holding ? [30, -96] : [24, -72];
    b += limb([22, -98], [32, -86], hp, 9, 8, V.fur, V.dk) + circ(hp[0], hp[1], 6.6, V.fur) + lune(hp[0], hp[1], 6.6, 6.6, 320, 120, V.dk);
    if (o.holding) b += G(hp[0], hp[1], 1, 0, o.holding);
    s += `<g transform="translate(0 ${f2(br)}) rotate(${f2(rot)} 0 0)">${b}</g>`;
    if (dreamy && o.notes !== false) for (let i = 0; i < 2; i++) { const k = (t * .4 + i * .5 + (o.variant === 'b' ? .25 : 0)) % 1; s += noteV(30 + i * 16 + Math.sin(k * 6) * 6, -250 - k * 46, .8, PAL.plum, Math.sin(k * Math.PI) * .7); }
    return place(o, s);
  };

  // ═════════════════════════════ PROPS & ICONS ═════════════════════════════
  const CHK = PROP.CHALK || '#f4f1e6';
  const chalkT = (x, y, str, size, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="Patrick Hand" font-size="${f1(o.max ? fitSize(str, o.max, size, 'Patrick Hand', 400) : size)}" fill="${o.col || CHK}" opacity="${f2(o.op === undefined ? .93 : o.op)}">${esc(str)}</text>`;
  const chalkS = (d, w = 4, o = {}) => `<path d="${d}" stroke="${o.col || CHK}" stroke-width="${w}" fill="${o.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round" opacity="${f2(o.op === undefined ? .9 : o.op)}"${o.dash !== undefined ? ` pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(o.dash)))}"` : ''}/>`;

  // ───────── SPARKLE SWING 2.0 ─────────
  // The new, "improved" swing: a gold arch frame wound with tinsel, a gold star on top, a banner SPARKLE SWING 2.0, two
  // ropes ending in pom-poms... and NO SEAT. A price tag on the right post: 1 COIN, tiny SEAT SOLD SEPARATELY.
  // Base centre (x,y); the arch top at -250, posts at x ±60, the ropes at x ±30 hang to y -60 (where a seat would be).
  PROP.swing2 = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, sp = o.spin || 0, sw = (o.sway || 0) * Math.sin(t * 2.2) * 8;
    const kx = Math.max(.15, Math.abs(Math.cos(sp)));
    let f = '';
    // feet blocks
    f += fill(rect(-74, -10, 28, 10), PAL.ochreDk) + fill(rect(46, -10, 28, 10), PAL.ochreDk) + fill(rect(-74, -10, 28, 3), PAL.ochre) + fill(rect(46, -10, 28, 3), PAL.ochre);
    const ARCH = 'M-60 -8L-60 -180Q0 -246 60 -180L60 -8';
    f += strokeP(ARCH, PAL.ochreDk, 12) + strokeP('M-62 -8L-62 -180Q0 -248 58 -182', PAL.goldLit, 4);
    // tinsel: a twisted garland spiralling round the frame (three tones), with glitter specks
    f += `<path d="${ARCH}" stroke="${PAL.goldLit}" stroke-width="15" fill="none" stroke-dasharray="2.5 3.5" opacity=".95"/>` + `<path d="${ARCH}" stroke="${PAL.roseLit}" stroke-width="13" fill="none" stroke-dasharray="2 9" stroke-dashoffset="4" opacity=".9"/>` + `<path d="${ARCH}" stroke="${PAL.milk}" stroke-width="11" fill="none" stroke-dasharray="1.5 13" stroke-dashoffset="8" opacity=".9"/>` + `<path d="${ARCH}" stroke="${PAL.ochreDk}" stroke-width="4" fill="none" opacity=".6"/>`;
    // the ropes and pom-poms (swaying), no seat
    [-30, 30].forEach((rx, i) => {
      const bx = rx + sw, by = -62;
      f += strokeP(`M${rx} -214Q${f1(rx + sw * .4)} -140 ${f1(bx)} ${by}`, PAL.ochre, 4) + strokeP(`M${rx - 1.4} -214Q${f1(rx - 1.4 + sw * .4)} -140 ${f1(bx - 1.4)} ${by}`, PAL.ochreLit, 1.4);
      f += ball(bx, by + 6, 9, i ? PAL.roseLit : PAL.honeyLit, .18, .2) + star4(bx + 4, by + 2, 3, PAL.milk, .9);
    });
    // banner across the top of the arch
    f += fill('M-50 -226Q0 -238 50 -226L48 -204Q0 -216 -48 -204Z', PAL.plum) + fill('M-50 -226Q0 -238 50 -226L49.6 -222Q0 -234 -49.6 -222Z', PAL.plumLit) + fill('M-50 -226L-60 -222L-54 -214L-60 -206L-48 -204Z M50 -226L60 -222L54 -214L60 -206L48 -204Z', PAL.plumDk);
    f += `<text x="0" y="-211" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize('SPARKLE SWING 2.0', 92, 11.5, 'Fraunces', 900))}" fill="${PAL.honeyLit}">SPARKLE SWING 2.0</text>`;
    // the star on top + bow
    f += starV(0, -262, 18, PAL.gold) + fill('M-14 -240Q-24 -250 -12 -252L0 -244L12 -252Q24 -250 14 -240L0 -244Z', PAL.verm) + circ(0, -244, 4, PAL.vermDk);
    let s = `<g transform="scale(${f2(kx)} 1)">${f}</g>`;
    // price tag on its string from the right post
    if (o.tag !== false) {
      const price = o.price || '1 COIN', ta = Math.sin(t * 2.6) * 5;
      s += `<g transform="translate(${f1(60 * kx)} -120) rotate(${f2(ta)})">` + strokeP('M0 0Q6 10 4 22', PAL.inkSoft, 1.4) + fill('M-14 22H22L30 34L22 46H-14Z', PAL.milk) + fill('M-14 40H22L26 46H-14Z', PAL.paper3) + circ(22, 34, 2.4, PAL.inkSoft);
      s += `<text x="4" y="37" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize(price, 32, 11, 'Fraunces', 900))}" fill="${PAL.vermDk}">${esc(price)}</text>`;
      s += `<text x="4" y="44" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="2.8" fill="${PAL.inkSoft}">SEAT SOLD SEPARATELY</text></g>`;
    }
    // glitter twinkles
    for (let i = 0; i < 7; i++) { const a = t * 1.5 + i * .9, kk = .5 + .5 * Math.sin(t * 5 + i * 2); s += star4(Math.cos(a) * 80 * kx, -130 + Math.sin(a) * 90, 3 + 5 * kk, i % 2 ? PAL.goldLit : PAL.milk, .3 + .6 * kk); }
    return G(x, y, k, 0, s);
  };
  // Felix's cart in tinsel, the Swing 2.0 on the pedestal (same o as the global cart(); same anchors)
  PROP.tinselCart = (o = {}) => {
    const t = o.t || 0;
    let s = cart(Object.assign({}, o, { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, noSwing: true }));
    // tinsel swags along the awning and the counter edge
    const swag = (x0, x1, y, n, sag, col, off) => { let d = `M${x0} ${y}`; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += `Q${f1(x0 + w * (i + .5))} ${f1(y + sag)} ${f1(x0 + w * (i + 1))} ${y}`; return `<path d="${d}" stroke="${col}" stroke-width="10" fill="none" stroke-dasharray="4 7" stroke-dashoffset="${off}" opacity=".95"/>`; };
    s += swag(-250, 250, -522, 5, 34, PAL.honeyLit, 0) + swag(-250, 250, -522, 5, 34, PAL.roseLit, 5) + swag(-250, 250, -522, 5, 34, PAL.milk, 2.5);
    s += swag(-262, 262, -238, 6, 26, PAL.honeyLit, 0) + swag(-262, 262, -238, 6, 26, PAL.milk, 4);
    for (let i = 0; i < 6; i++) { const x = -250 + i * 100; s += ball(x, -522, 7, i % 2 ? PAL.roseLit : PAL.goldLit, .2, .2); }
    // pedestal + the Swing 2.0
    s += `<g transform="translate(70 -250)">` + fill(poly([[-50, 0], [-36, -60], [36, -60], [50, 0]]), PAL.ochre) + fill(poly([[8, 0], [10, -60], [36, -60], [50, 0]]), PAL.ochreDk) + fill(rect(-40, -66, 80, 8), PAL.ochreLit) + `</g>`;
    s += PROP.swing2(70, -316, 1, { t, spin: o.swingSpin || 0, price: o.price, tag: o.tag });
    for (let i = 0; i < 8; i++) { const kk = .5 + .5 * Math.sin(t * 4 + i * 1.7); s += star4(-230 + i * 66, -560 - (i % 3) * 30, 4 + 6 * kk, PAL.milk, .3 + .6 * kk); }
    return place(o, s);
  };

  // ───────── YARN ─────────
  PROP.yarnBall = (x, y, r, o = {}) => {
    const c = o.col || PAL.verm;
    let s = ball(x, y, r, c, .2, .18);
    let w = ''; for (let i = 0; i < 5; i++) { const a = -.9 + i * .38; w += `M${f1(x + Math.cos(a + 1.6) * r)} ${f1(y + Math.sin(a + 1.6) * r)}Q${f1(x + Math.cos(a) * r * .3)} ${f1(y + Math.sin(a) * r * .3)} ${f1(x + Math.cos(a - 1.6) * r)} ${f1(y + Math.sin(a - 1.6) * r)}`; }
    s += clipG(`M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`, strokeP(w, dk(c, .3), Math.max(1, r * .08), 'opacity=".55"'));
    if (o.tail) s += strokeP(`M${f1(x + r * .7)} ${f1(y + r * .7)}q${f1(r * .6)} ${f1(r * .5)} ${f1(r * 1.4)} ${f1(r * .3)}`, c, Math.max(1.4, r * .1), 'stroke-linecap="round"');
    return s;
  };
  // the tangled red wad (centre x,y; ~90 wide at k 1): loops every which way, loose ends
  PROP.yarnWad = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, r = RR(77);
    let s = ell(0, 4, 40, 30, SC.dk) + ell(-4, 0, 36, 27, SC.red);
    const cols = [SC.dk, SC.red, SC.lit, '#c2463a'];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, rr = 10 + r() * 30, cx = Math.cos(a) * rr * .9, cy = Math.sin(a) * rr * .6, ra = 8 + r() * 18, rb = 5 + r() * 10, rot = r() * 180;
      s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(ra)}" ry="${f1(rb)}" transform="rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})" fill="none" stroke="${cols[i % 4]}" stroke-width="3.2"/>`;
    }
    const sw = Math.sin(t * 2) * 5;
    s += strokeP(`M34 10q18 4 22 18q4 14 ${f1(16 + sw)} 20`, SC.red, 3.2, 'stroke-linecap="round"') + strokeP(`M-36 -6q-16 -10 -26 2q-8 10 ${f1(-20 - sw)} 6`, SC.dk, 3, 'stroke-linecap="round"') + strokeP('M-6 -26q4 -14 16 -16', SC.lit, 3, 'stroke-linecap="round"');
    s += lune(-4, 0, 40, 30, 310, 120, '#3a1a14', 'opacity=".12"');
    return G(x, y, k, 0, s);
  };
  // wicker basket of yarn (base centre); o.sorted 0..1 from a tangle to four neat balls
  PROP.yarnBasket = (x, y, k = 1, o = {}) => {
    const so = clamp(o.sorted || 0);
    const bd = 'M-70 -60C-72 -20 -56 0 -40 0H40C56 0 72 -20 70 -60Z';
    let s = ell(0, -60, 72, 16, PAL.woodDk);
    if (so < 1) s += `<g opacity="${f2(1 - so)}">${PROP.yarnWad(0, -70, .9, { t: o.t })}</g>`;
    if (so > 0) s += `<g opacity="${f2(so)}">` + [[-38, -70, PAL.verm], [-12, -76, PAL.milk], [14, -72, PAL.ochre], [40, -68, PAL.sage]].map(([bx, by, c]) => PROP.yarnBall(bx, by, 17, { col: c === PAL.milk ? '#eee2c8' : c })).join('') + `</g>`;
    s += fill(bd, PAL.woodLit) + split(bd, rect(20, -70, 60, 80), PAL.wood) + pat(bd, 'weave', 'd', .26) + fill('M-72 -64C-30 -54 30 -54 72 -64L72 -52C30 -42 -30 -42 -72 -52Z', PAL.wood) + fill('M-72 -64C-30 -54 30 -54 72 -64L72 -60C30 -50 -30 -50 -72 -60Z', PAL.woodLit);
    return G(x, y, k, 0, shadowV(0, 0, 74, 9, .45) + s);
  };
  // neat piles of yarn by colour (base centre of the row), o.n 1..4
  PROP.yarnPiles = (x, y, k = 1, o = {}) => {
    const n = o.n === undefined ? 4 : o.n, cols = [PAL.verm, '#eee2c8', PAL.ochre, PAL.sage];
    let s = '';
    for (let i = 0; i < 4; i++) {
      const a = clamp(n - i); if (a <= 0) continue;
      const px = -96 + i * 64, c = cols[i];
      s += `<g opacity="${f2(a)}" transform="translate(0 ${f1((1 - a) * -20)})">` + shadowV(px, 0, 30, 5, .4) + PROP.yarnBall(px - 13, -14, 14, { col: c }) + PROP.yarnBall(px + 13, -14, 14, { col: c }) + PROP.yarnBall(px, -36, 14, { col: c }) + `</g>`;
    }
    return G(x, y, k, 0, s);
  };

  // ───────── SCARVES (hanging; top centre on the hook at x,y) ─────────
  PROP.scarf = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, kind = o.kind || 'cozy', sw = Math.sin(t * 1.4) * 3;
    const C = { cozy: [SC.red, SC.dk, SC.lit], plain: ['#c95443', '#a83f31', '#d96b58'], diamond: [PAL.plum, PAL.plumDk, PAL.plumLit], steward: [SC.red, SC.dk, SC.lit] }[kind] || [SC.red, SC.dk, SC.lit];
    const W = kind === 'cozy' ? 48 : kind === 'plain' ? 34 : 40, L = kind === 'cozy' ? 190 : 170, fluffy = kind === 'cozy';
    let s = '';
    if (o.hook) s += fill(rect(-16, -26, 32, 14), PAL.woodDk) + fill(rect(-16, -26, 32, 4), PAL.wood) + strokeP('M0 -14V-2', PAL.goldDk, 5, 'stroke-linecap="round"');
    // one tail: a long knitted band from its top (cx, 0) to (cx + drift, len), ribbed, stripes near the end, fringe
    const tail = (cx, len, drift, back) => {
      const x0 = cx - W / 2, x1 = cx + W / 2, bx = cx + drift;
      const d = `M${f1(x0)} 0L${f1(x1)} 0L${f1(bx + W / 2)} ${f1(len)}L${f1(bx - W / 2)} ${f1(len)}Z`;
      const c0 = back ? C[1] : C[0], c1 = back ? dk(C[1], .12) : C[1];
      let g = fill(d, c0) + clipFill(d, `M${f1(cx + W * .18)} -10L${f1(x1 + 40)} -10L${f1(bx + W / 2 + 40)} ${f1(len + 10)}L${f1(bx + W * .18)} ${f1(len + 10)}Z`, c1, .9);
      if (fluffy) { let e = ''; for (let yy = 6; yy < len - 4; yy += 11) { const u = yy / len, ex0 = lerp(x0, bx - W / 2, u), ex1 = lerp(x1, bx + W / 2, u); e += `M${f1(ex0 + 1)} ${yy}a5 5.5 0 0 0 0 11ZM${f1(ex1 - 1)} ${yy}a5 5.5 0 0 1 0 11Z`; } g += fill(e, c0); g += pat(d, 'dots', 'l', .12); }
      let rib = ''; for (let xx = x0 + 6; xx < x1 - 2; xx += 7) rib += `M${f1(xx)} 4L${f1(xx + drift)} ${f1(len - 4)}`;
      g += clipG(d, strokeP(rib, C[1], 1.4, 'opacity=".4"'));
      const band = (y0, h, col, op = 1) => clipG(d, fill(rect(-300, y0, 600, h), col, op < 1 ? `opacity="${op}"` : ''));
      if (kind !== 'diamond') g += band(len - 46, 10, PAL.milk, .88) + (fluffy ? band(len - 30, 6, PAL.milk, .8) : '');
      if (kind === 'steward') g += band(len * .4, 16, SC.gold) + band(len * .4, 5, SC.goldLit);
      if (kind === 'diamond') for (let yy = 16; yy < len - 6; yy += 22) for (let xx = -1; xx <= 1; xx++) { const mxx = lerp(cx, bx, yy / len), gx = mxx + xx * W * .3 + ((yy / 22) % 2 ? W * .15 : 0); if (Math.abs(gx - mxx) > W / 2 - 5) continue; g += fill(`M${f1(gx)} ${yy - 6}L${f1(gx + 5)} ${yy}L${f1(gx)} ${yy + 6}L${f1(gx - 5)} ${yy}Z`, '#e9f1ee') + fill(`M${f1(gx)} ${yy - 6}L${f1(gx + 5)} ${yy}L${f1(gx)} ${yy}Z`, PAL.tealLit); }
      for (let i = 0; i < 6; i++) { const fx = bx - W / 2 + 3 + i * (W - 6) / 5; g += fill(`M${f1(fx - 2)} ${f1(len - 1)}l${f1(sw * .2)} 15l4 0l-.4 -15Z`, i % 2 ? c1 : c0); }
      return g;
    };
    // back tail (shorter, in shade), front tail, and the soft rounded fold draped over the hook
    s += tail(W * .32, L * .84, -sw * .6, true) + G(0, 12, 1, 0, tail(-W * .2, L - 12, sw, false));
    const fold = `M${f1(-W * .7)} 18C${f1(-W * .7)} -16 ${f1(W * .82)} -16 ${f1(W * .82)} 14L${f1(W * .82 - 14)} 18C${f1(W * .6)} 0 ${f1(-W * .5)} 0 ${f1(-W * .7 + 14)} 22Z`;
    s += fill(fold, C[0]) + clipFill(fold, rect(-W, -2, W * 2, 30), C[1], .8) + clipFill(fold, rect(-W, -30, W * 2, 18), C[2], .9);
    if (fluffy) s += pat(fold, 'dots', 'l', .14);
    if (kind === 'diamond') for (let i = 0; i < 6; i++) { const kk = Math.max(0, Math.sin(t * 4 + i * 1.9)); if (kk > .3) s += star4(-30 + hash(i * 3.1) * 60, 20 + hash(i * 5.7) * (L - 30), 4 + 9 * kk, PAL.milk, kk); }
    if (o.tag) s += `<g transform="translate(${f1(W * .5 + 14)} 54) rotate(${f2(6 + sw)})">` + strokeP('M-10 -30L0 0', PAL.inkSoft, 1.2) + fill('M-28 0H28V32H-28Z', PAL.milk) + fill('M-28 26H28V32H-28Z', PAL.paper3) + txt(0, 13, o.tag, 10, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 50 }) + (o.price ? txt(0, 25, o.price, 8.5, PAL.inkSoft, { font: 'Nunito', weight: 900, max: 50 }) : '') + `</g>`;
    return G(x, y, k, 0, s);
  };

  // ───────── SEED LAB: the NEED and WANT baskets and the objects ─────────
  function bigBasket(x, y, k, o, icon, label, tagCol) {
    const t = o.t || 0, gl = clamp(o.glow || 0);
    const bd = 'M-130 -150C-134 -60 -104 0 -76 0H76C104 0 134 -60 130 -150Z';
    let s = shadowV(0, 0, 140, 14, .5) + ell(0, -150, 132, 26, PAL.woodDk) + ell(0, -146, 118, 18, dk(PAL.woodDk, .2));
    (o.items || []).forEach((it, i) => { s += it; });
    s += fill(bd, PAL.woodLit) + split(bd, rect(40, -160, 120, 170), PAL.wood) + split(bd, rect(-140, -160, 40, 170), lit(PAL.woodLit, .1)) + pat(bd, 'weave', 'd', .3);
    s += fill('M-134 -156C-60 -136 60 -136 134 -156L134 -136C60 -116 -60 -116 -134 -136Z', PAL.wood) + fill('M-134 -156C-60 -136 60 -136 134 -156L134 -150C60 -130 -60 -130 -134 -150Z', PAL.woodLit);
    // the round tag on a cord, icon + word
    const sw = Math.sin(t * 2) * 3;
    s += `<g transform="translate(0 -112) rotate(${f2(sw)})">` + strokeP('M-24 -36L0 -8L24 -36', PAL.ochreDk, 3) + circ(0, 20, 40, PAL.milk) + circ(0, 20, 34, tagCol) + lune(0, 20, 34, 34, 320, 130, dk(tagCol, .14));
    if (gl) s += circ(0, 20, 56, '#fff3c8', `opacity="${f2(.35 * gl)}"`);
    s += G(0, 20, 1, 0, icon) + txt(0, 92, label, 30, PAL.woodDk, { font: 'Fraunces', weight: 900 }) + `</g>`;
    return G(x, y, k, 0, s);
  }
  // (named sortBasket, not needBasket: PROP.needBasket belongs to Episode 3's file and keeps its own look there)
  PROP.sortBasket = (x, y, k = 1, o = {}) => o.kind === 'want' ? PROP.wantBasket(x, y, k, o) : bigBasket(x, y, k, o, houseV(0, 22, .62, PAL.coral, PAL.vermDk), 'NEED', PAL.sageLit);
  PROP.wantBasket = (x, y, k = 1, o = {}) => bigBasket(x, y, k, o, starV(0, 0, 24, PAL.gold), 'WANT', PAL.roseLit);
  // a clay cup of water (base centre)
  PROP.waterCup = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, cd = 'M-30 -70L30 -70L24 0H-24Z';
    let s = shadowV(0, 0, 34, 6, .45) + fill(cd, PAL.coral) + split(cd, rect(6, -76, 40, 80), PAL.coralDk) + split(cd, rect(-34, -76, 14, 80), PAL.coralLit) + fill(rect(-28, -48, 56, 6), PAL.milk, 'opacity=".55"');
    s += ell(0, -70, 30, 8, PAL.coralDk) + ell(0, -69, 26, 6, mx(PAL.tealLit, PAL.sky, .4)) + ell(-6 + Math.sin(t * 2) * 3, -70, 8, 2, PAL.milk, 'opacity=".75"');
    return G(x, y, k, 0, s);
  };
  // a bottle of fizzy berry-pop (base centre), o.fizz 0..1 bubbles rise and pop
  PROP.berryPop = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, fz = clamp(o.fizz === undefined ? .4 : o.fizz);
    const bd = 'M-20 0C-24 -40 -22 -70 -10 -84L-8 -110H8L10 -84C22 -70 24 -40 20 0Z';
    let s = shadowV(0, 0, 26, 5, .45) + fill(bd, mx(PAL.rose, PAL.plumLit, .35)) + split(bd, rect(4, -120, 30, 130), mx(PAL.plum, PAL.rose, .4)) + fill('M-14 -10C-16 -40 -14 -60 -8 -70', 'none', `stroke="${PAL.milk}" stroke-width="4" opacity=".55" stroke-linecap="round"`);
    s += fill(rect(-20, -58, 40, 26), PAL.milk) + fill(rect(-20, -38, 40, 6), PAL.paper3) + circ(-4, -46, 5, PAL.plum) + circ(4, -48, 5, PAL.plumLit) + fill('M0 -54l2 -6l2 5Z', PAL.moss);
    s += fill(rect(-10, -118, 20, 10), PAL.ochre) + fill(rect(-10, -118, 20, 3), PAL.ochreLit);
    for (let i = 0; i < 8; i++) { const ph = (t * (.8 + hash(i) * .6) + hash(i * 3.3)) % 1; s += circ(-10 + hash(i * 7.1) * 20 + Math.sin(ph * 9 + i) * 2, lerp(-6, -84, ph), 1.6 + ph * 1.6, PAL.milk, `opacity="${f2(.7 * fz * (1 - ph * .5))}"`); }
    if (fz > .5) for (let i = 0; i < 4; i++) { const ph = (t * 1.3 + i * .25) % 1; s += circ(-6 + i * 4 + Math.sin(ph * 8 + i) * 6, -122 - ph * 40, 2 + ph * 2, mx(PAL.roseLit, PAL.milk, .5), `opacity="${f2((fz - .5) * 2 * (1 - ph))}"`); }
    return G(x, y, k, 0, s);
  };
  // a pair of boots (base centre): o.kind 'warm' (brown, fleece cuffs) | 'lightup' (plum, light dots blink + notes, o.on 0..1)
  PROP.boots = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, lu = o.kind === 'lightup', on = lu ? clamp(o.on === undefined ? 1 : o.on) : 0;
    const C = lu ? [PAL.plum, PAL.plumDk, PAL.plumLit] : [PAL.wood, PAL.woodDk, PAL.woodLit];
    const boot = (dx, far) => {
      const bd = `M${dx - 22} -96H${dx + 16}L${dx + 18} -30C${dx + 40} -28 ${dx + 52} -18 ${dx + 52} 0H${dx - 24}Z`;
      let g = fill(bd, far ? C[1] : C[0]) + split(bd, rect(dx + 2, -110, 60, 120), far ? dk(C[1], .1) : C[1]) + fill(rect(dx - 24, -8, 76, 8), far ? PAL.barkDk : PAL.bark);
      if (!lu) g += fill(`M${dx - 26} -108Q${dx - 4} -116 ${dx + 20} -108L${dx + 20} -90Q${dx - 4} -98 ${dx - 26} -90Z`, far ? PAL.paper3 : '#efe4cf') + pat(`M${dx - 26} -108Q${dx - 4} -116 ${dx + 20} -108L${dx + 20} -90Q${dx - 4} -98 ${dx - 26} -90Z`, 'dots', 'd', .2) + strokeP(`M${dx - 12} -80l10 6l10 -6M${dx - 12} -66l10 6l10 -6`, far ? PAL.woodDk : PAL.barkDk, 2.6);
      else { g += fill(`M${dx - 24} -104H${dx + 18}V-92H${dx - 24}Z`, C[2]); for (let i = 0; i < 5; i++) { const lx = dx - 16 + i * 14, kk = on * (.5 + .5 * Math.sin(t * 8 + i * 1.3 + dx)); g += circ(lx, -6 - (i === 4 ? 0 : 0), 3.4, [PAL.honeyLit, PAL.tealLit, PAL.roseLit, PAL.honeyLit, PAL.tealLit][i]) + (kk > .2 ? circ(lx, -6, 8 * kk, '#fff3c8', `opacity="${f2(.45 * kk)}"`) : ''); } g += starV(dx, -60, 10, PAL.goldLit); }
      return g;
    };
    let s = shadowV(10, 0, 70, 8, .45) + boot(-10, true) + boot(24, false);
    if (lu && on > .3) for (let i = 0; i < 3; i++) { const ph = (t * .6 + i / 3) % 1; s += noteV(-10 + i * 30 + Math.sin(ph * 6) * 8, -110 - ph * 70, .9, PAL.plum, on * Math.sin(ph * Math.PI)); }
    return G(x, y, k, 0, s);
  };
  // Dr. Hare's medicine bottle (base centre): amber glass, a cream label with a carrot-and-leaf mark
  PROP.medicine = (x, y, k = 1, o = {}) => {
    const bd = 'M-26 0V-70Q-26 -80 -14 -82V-96H14V-82Q26 -80 26 -70V0Z';
    let s = shadowV(0, 0, 30, 6, .45) + fill(bd, '#b3743d') + split(bd, rect(6, -100, 30, 110), '#94592c') + fill('M-18 -12V-62', 'none', `stroke="${PAL.honeyLit}" stroke-width="4" opacity=".5" stroke-linecap="round"`);
    s += fill(rect(-18, -106, 36, 14), PAL.sage) + fill(rect(-18, -106, 36, 4), PAL.sageLit);
    s += fill(rect(-22, -62, 44, 44), PAL.milk) + fill(rect(-22, -26, 44, 8), PAL.paper3) + txt(0, -48, 'Dr. HARE', 8.6, PAL.woodDk, { font: 'Fraunces', weight: 900, max: 40 });
    s += fill('M-4 -42L6 -42L1 -28Z', PAL.coral) + fill('M1 -42l-4 -6l4 2l3 -6l0 8Z', PAL.moss);
    return G(x, y, k, 0, s);
  };
  // the wind-up toy beetle (centre on its feet; facing right): o.t turns the key, o.skitter 0..1 legs scramble
  PROP.windupBeetle = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, sk = clamp(o.skitter || 0), kr = (t * 400 * (.3 + sk)) % 360;
    let s = shadowV(0, 0, 40, 6, .4);
    for (let i = 0; i < 3; i++) { const a = Math.sin(t * 40 + i * 2) * 14 * sk; s += `<g transform="translate(${-16 + i * 16} -8) rotate(${f2(a)})">${ln(0, 0, -6, 8, PAL.slateDk, 3)}${ln(0, 0, 8, 8, PAL.slateDk, 3)}</g>`; }
    const sh = 'M-36 -10C-36 -40 -12 -50 8 -48C28 -46 40 -30 38 -10Z';
    s += fill(sh, PAL.teal) + split(sh, rect(0, -60, 50, 60), PAL.tealDk) + split(sh, rect(-40, -60, 30, 30), PAL.tealLit) + strokeP('M2 -48V-10', PAL.slateDk, 2.4) + circ(-14, -28, 4, PAL.ochre) + circ(18, -30, 4, PAL.ochre) + circ(-4, -40, 3, PAL.ochre);
    s += ball(44, -18, 12, PAL.slate) + circ(48, -22, 3.4, PAL.milk) + circ(49, -22, 1.8, PAL.ink) + strokeP('M50 -28q8 -10 14 -8M46 -29q2 -12 8 -14', PAL.slateDk, 2);
    s += `<g transform="translate(-24 -44) rotate(${f2(kr)})">${fill('M-2 0V-12H2V0Z', PAL.greyD)}${fill('M0 -12C-14 -20 -14 -4 0 -12C14 -20 14 -4 0 -12Z', PAL.ochre)}${circ(0, -12, 2.6, PAL.ochreDk)}</g>`;
    if (sk > .3) s += strokeP('M-50 -24h-14M-48 -12h-20M-50 0h-12', PAL.inkSoft, 2.4, `opacity="${f2(sk)}" stroke-linecap="round"`);
    return G(x, y, k, 0, s);
  };

  // ───────── CHALKBOARD GRAPHICS ─────────
  // THE HOUSE OF NEEDS (chalk on the Seed Lab board, base centre; ~480 x 380 at k 1)
  PROP.houseOfNeeds = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, dr = clamp(o.draw === undefined ? 1 : o.draw), st = clamp(o.stones === undefined ? 1 : o.stones), vn = clamp(o.vane || 0);
    let s = '';
    // walls + roof outline draw themselves
    s += chalkS('M-200 -60V-230H200V-60', 5, { dash: clamp(dr * 2) }) + chalkS('M-230 -226L0 -340L230 -226', 5, { dash: clamp(dr * 2 - 1) });
    if (dr > .6) s += `<g opacity="${f2(clamp((dr - .6) / .4))}">` + chalkS('M-34 -60V-150H34V-60', 4) + chalkS('M-150 -190h60v50h-60ZM90 -190h60v50h-60ZM-120 -190v50M120 -190v50', 3.4) + `</g>`;
    // the five foundation stones drop in, one by one
    const names = ['FOOD', 'WATER', 'CLOTHES', 'SHELTER', 'CARE'], cols = ['#f2d9a0', '#bcd8d6', '#efc2b0', '#d9cfa8', '#d8c0cf'];
    names.forEach((n, i) => {
      const a = clamp(st * 5 - i); if (a <= 0) return;
      const sx = -192 + i * 96, dy = a < 1 ? -lerp(220, 0, Ease.bounce ? Ease.bounce(a) : Ease.out(a)) : 0;
      s += `<g transform="translate(${sx} ${f1(dy)})">` + fill('M-44 -56H44Q48 -56 48 -52V-4Q48 0 44 0H-44Q-48 0 -48 -4V-52Q-48 -56 -44 -56Z', cols[i], 'opacity=".22"') + chalkS('M-44 -56H44Q48 -56 48 -52V-4Q48 0 44 0H-44Q-48 0 -48 -4V-52Q-48 -56 -44 -56Z', 3.6, { col: cols[i] }) + chalkT(0, -20, n, 21, { col: cols[i], max: 86 }) + `</g>`;
      if (a >= 1 && a < 1.3) s += chalkS(`M${sx - 54} 6l-12 6M${sx + 54} 6l12 6`, 2.4);
    });
    // the WANTS weather vane on the roof peak: a star on a rod, spinning
    if (vn > 0) {
      const sp = Math.cos(t * 3), kk = Ease.back(clamp(vn * 1.4));
      s += `<g opacity="${f2(clamp(vn * 2))}">` + chalkS('M0 -340V-410', 3.6) + chalkS('M-26 -380h52', 2.6) + `<g transform="translate(0 -428) scale(${f2(Math.max(.15, Math.abs(sp)) * kk)} ${f2(kk)})">` + chalkS(`M0 -26L7 -8L26 -8L11 4L17 23L0 12L-17 23L-11 4L-26 -8L-7 -8Z`, 3.4, { col: '#f6dc8e', fill: 'rgba(246,220,142,.18)' }) + `</g>` + chalkT(66, -420, 'WANTS', 24, { col: '#f6dc8e', anchor: 'start' }) + `</g>`;
    }
    return G(x, y, k, 0, s);
  };
  // the numbers: SAMMY'S COINS 1 · SCARF 1 coin · SWING 1 coin (chalk, top-left at x,y), o.p reveal line by line
  PROP.coinMath = (x, y, k = 1, o = {}) => {
    const p = clamp(o.p === undefined ? 1 : o.p);
    const rows = [["SAMMY'S COINS:", '1'], ['SCARF:', '1 coin'], ['SWING:', '1 coin']];
    let s = '';
    rows.forEach(([a, b], i) => {
      const r = clamp(p * 3 - i); if (r <= 0) return;
      const yy = i * 84;
      s += `<g opacity="${f2(r)}">` + chalkT(0, yy, a, 46, { anchor: 'start' }) + chalkT(330, yy, b, 52, { anchor: 'start', col: i ? CHK : '#f6dc8e' });
      if (i === 0) s += `<g opacity=".95">${STYLE.coin(400, yy - 16, 20)}</g>`;
      if (i === 1) s += G(-40, yy - 14, .5, 0, houseV(0, 22, 1, 'rgba(244,241,230,.3)', 'rgba(244,241,230,.5)'));
      if (i === 2) s += G(-40, yy - 16, 1, 0, chalkS('M0 -16L5 -5L17 -5L7 3L11 15L0 8L-11 15L-7 3L-17 -5L-5 -5Z', 2.6, { col: '#f6dc8e' }));
      s += `</g>`;
    });
    return G(x, y, k, 0, s);
  };
  // a stack of clipboards (base centre; o.n), and a clipboard with a label
  PROP.clipStack = (x, y, k = 1, o = {}) => G(x, y - 40 * k, k, 0, clipStackV(o.n || 11, o.t || 0).replace('translate(14 -84) rotate(-20)', 'rotate(0)'));
  PROP.clipboardLabel = (x, y, k = 1, label = 'SORTING') => G(x, y, k, 0, boardV(PAL.teal) + [-4, 4, 12, 20].map(yy => fill(`M-17 ${yy - 2.4}h4.4v4.4h-4.4Z`, PAL.paper3) + fill(`M-10 ${yy - 1}h26v2.2h-26Z`, PAL.greyL)).join('') + clipLabelV(label) + fill('M-7 -38H7Q10 -38 10 -35V-31Q10 -28 7 -28H-7Q-10 -28 -10 -31V-35Q-10 -38 -7 -38Z', PAL.greyL) + circ(0, -34.6, 1.6, PAL.greyD));

  // ───────── OWL'S DEEP DIVE ─────────
  // the five-step pyramid (base centre; 560 wide x 420 tall at k 1): o.p builds it bottom-up, o.labels (default on),
  // o.q 0..1 a big question mark over it, o.myth 0..1 the MYTH stamp thumps down
  PROP.pyramid = (x, y, k = 1, o = {}) => {
    const p = clamp(o.p === undefined ? 1 : o.p), q = clamp(o.q || 0), my = clamp(o.myth || 0), t = o.t || 0;
    const tiers = [['Physical', PAL.sage], ['Safety', PAL.teal], ['Love & Belonging', PAL.coral], ['Esteem', PAL.ochre], ['Self-Actualization', PAL.plumLit]];
    let s = '';
    tiers.forEach(([lab, c], i) => {
      const a = clamp(p * 5 - i); if (a <= 0) return;
      const y0 = -i * 84, y1 = y0 - 80, w0 = 280 - i * 56, w1 = 280 - (i + 1) * 56;
      const d = `M${-w0} ${y0}L${w0} ${y0}L${w1} ${y1}L${-w1} ${y1}Z`;
      s += `<g opacity="${f2(a)}" transform="translate(0 ${f1((1 - a) * -30)})">` + fill(d, c) + split(d, `M0 ${y1 - 4}L${w0 + 10} ${y1 - 4}L${w0 + 10} ${y0 + 4}L${w0 * .6} ${y0 + 4}Z`, dk(c, .14)) + fill(`M${-w0} ${y0}L${w0} ${y0}L${w0 - 3} ${y0 - 8}L${-w0 + 3} ${y0 - 8}Z`, dk(c, .22), 'opacity=".5"');
      if (o.labels !== false) s += txt(0, y0 - 30, lab, 26, PAL.milk, { font: 'Nunito', weight: 900, max: Math.max(60, (w0 + w1) - 26) });
      s += `</g>`;
    });
    if (q > 0) { const kk = Ease.back(q); s += `<g transform="translate(0 -230) scale(${f2(kk)}) rotate(${f2(Math.sin(t * 2) * 6)})" opacity="${f2(clamp(q * 2))}">` + txt(6, 96, '?', 300, PAL.inkSoft, { font: 'Fraunces', weight: 900, op: .25 }) + txt(0, 90, '?', 300, PAL.milk, { font: 'Fraunces', weight: 900 }) + `</g>`; }
    if (my > 0) {
      const kk = my < .4 ? lerp(2.2, .92, Ease.in(my / .4)) : lerp(.92, 1, clamp((my - .4) / .3));
      s += `<g transform="translate(150 -200) rotate(-14) scale(${f2(kk)})" opacity="${f2(clamp(my * 3))}">` + fill('M-150 -60H150V60H-150Z', 'none', `stroke="${PAL.vermDk}" stroke-width="12"`) + fill('M-138 -48H138V48H-138Z', 'none', `stroke="${PAL.vermDk}" stroke-width="4"`) + txt(0, 38, 'MYTH', 108, PAL.vermDk, { font: 'Fraunces', weight: 900, ls: 6 }) + `</g>`;
    }
    return G(x, y, k, 0, s);
  };
  // wants multiplying: o.n stars (0..12) bloom outward from (x,y) in a spiral
  PROP.wantStars = (x, y, k = 1, o = {}) => {
    const n = clamp(o.n === undefined ? 12 : o.n, 0, 12), t = o.t || 0;
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a = clamp(n - i); if (a <= 0) continue;
      const ang = i * 2.4, r = 30 + i * 24, kk = Ease.back(a);
      s += G(Math.cos(ang) * r, Math.sin(ang) * r * .8, kk * (.7 + (i % 3) * .2), Math.sin(t * 2 + i) * 12, starV(0, 0, 26, [PAL.gold, PAL.ochreLit, PAL.goldLit][i % 3]));
    }
    return G(x, y, k, 0, s);
  };
  // a paper grocery bag (base centre): o.icon 'house' | 'star'
  PROP.groceryBag = (x, y, k = 1, o = {}) => G(x, y - 92 * k, k, 0, bagV(o.icon || 'house', 1));
  // Sammy's pocket watch (centre): o.t the hand ticks, o.open 0..1 the lid
  PROP.pocketWatch = (x, y, k = 1, o = {}) => {
    const t = o.t || 0, op = clamp(o.open === undefined ? 1 : o.open);
    let s = strokeP('M0 -40q-30 -30 -60 -20', PAL.goldDk, 3) + circ(0, -38, 6, PAL.gold) + circ(0, -38, 3, PAL.goldDk);
    s += circ(0, 0, 36, PAL.goldDk) + circ(-1, -1, 32, PAL.gold) + lune(-1, -1, 32, 32, 135, 315, PAL.goldLit) + circ(0, 0, 27, PAL.milk);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += ln(Math.cos(a) * 21, Math.sin(a) * 21, Math.cos(a) * 25, Math.sin(a) * 25, PAL.inkSoft, i % 3 ? 1.4 : 2.6); }
    const a = (Math.floor(t) * 6 - 90) * Math.PI / 180;
    s += ln(0, 0, Math.cos(a) * 21, Math.sin(a) * 21, PAL.vermDk, 2) + ln(0, 0, 0, -14, PAL.inkSoft, 3) + circ(0, 0, 3, PAL.inkSoft);
    if (op < 1) s += `<g transform="scale(1 ${f2(1 - op)})">${circ(0, 0, 36, PAL.gold)}${lune(0, 0, 36, 36, 135, 315, PAL.goldLit)}${circ(0, 0, 18, PAL.goldDk, 'opacity=".5"')}</g>`;
    return G(x, y, k, 0, s);
  };
  // the field mouse's oats: a little pile + o.counted oats set out in a row (base centre)
  PROP.oatPile = (x, y, k = 1, o = {}) => {
    const n = Math.round(o.counted || 0), r = RR(31);
    let s = shadowV(0, 0, 40, 5, .35);
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI, rr = r() * 30, ox = Math.cos(a) * rr * 1.2, oy = -Math.sin(a) * rr * .7; s += `<ellipse cx="${f1(ox)}" cy="${f1(oy - 4)}" rx="3" ry="6" transform="rotate(${f1(r() * 180)} ${f1(ox)} ${f1(oy - 4)})" fill="${i % 2 ? PAL.ochreLit : PAL.honeyLit}"/>`; }
    for (let i = 0; i < n; i++) s += `<ellipse cx="${46 + i * 10}" cy="-4" rx="3" ry="6" transform="rotate(20 ${46 + i * 10} -4)" fill="${PAL.honeyLit}"/>`;
    return G(x, y, k, 0, s);
  };
  // frozen title letters: ice-blue with frosted rims and icicles; o.thaw {i, k}: that letter warms, drips, sparkles
  PROP.frozenText = (x, y, str, size, o = {}) => {
    const t = o.t || 0, th = o.thaw || {}, anchor = o.anchor || 'middle', font = o.font || 'Fraunces';
    const W = textW(str, size, font, 900);
    let cx = anchor === 'middle' ? x - W / 2 : x, s = '';
    const ice = '#a9cbd3', iceDk = '#7fa4ae', warm = o.warm || PAL.woodDk;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i], w = textW(ch, size, font, 900);
      if (ch === ' ') { cx += w; continue; }
      const kk = th.i === i ? clamp(th.k || 0) : 0, col = mx(ice, warm, kk);
      s += `<text x="${f1(cx + w / 2 + 3)}" y="${f1(y + 4)}" text-anchor="middle" font-family="${font}" font-weight="900" font-size="${size}" fill="${iceDk}" opacity="${f2(.7 * (1 - kk))}">${esc(ch)}</text>`;
      s += `<text x="${f1(cx + w / 2)}" y="${f1(y)}" text-anchor="middle" font-family="${font}" font-weight="900" font-size="${size}" fill="${col}">${esc(ch)}</text>`;
      if (kk < 1) {
        // frost on top and icicles hanging from the baseline
        s += `<g opacity="${f2(1 - kk)}">` + fill(`M${f1(cx + w * .15)} ${f1(y - size * .7)}q${f1(w * .35)} ${f1(-size * .08)} ${f1(w * .7)} 0`, 'none', `stroke="${PAL.milk}" stroke-width="${f1(size * .06)}" stroke-linecap="round" opacity=".9"`);
        const n = Math.max(1, Math.round(w / (size * .28)));
        for (let j = 0; j < n; j++) { const ix = cx + w * (.2 + .6 * (n === 1 ? .5 : j / (n - 1))), L = size * (.12 + .14 * hash(i * 7 + j)); s += fill(`M${f1(ix - size * .035)} ${f1(y + 2)}L${f1(ix + size * .035)} ${f1(y + 2)}L${f1(ix)} ${f1(y + 2 + L)}Z`, '#e4f0f1') + fill(`M${f1(ix)} ${f1(y + 2)}L${f1(ix + size * .035)} ${f1(y + 2)}L${f1(ix)} ${f1(y + 2 + L)}Z`, iceDk); }
        s += star4(cx + w * .7, y - size * .55, size * .06 * (.6 + .4 * Math.sin(t * 3 + i)), PAL.milk, .8) + `</g>`;
      }
      if (kk > 0 && kk < 1) { const ph = (kk * 3) % 1; s += fill(`M${f1(cx + w / 2)} ${f1(y + 4 + ph * size * .8)}c3 5 4 8 0 10c-4 -2 -3 -5 0 -10Z`, '#bcd6dc', `opacity="${f2(1 - ph)}"`); }
      if (kk > .85) s += star4(cx + w * .8, y - size * .6, size * .14 * Math.sin((kk - .85) / .15 * Math.PI), PAL.goldLit, .95);
      cx += w;
    }
    return s;
  };
  // the spider's own small silk web, frosted with dew (centre x,y; radius r)
  PROP.silkWeb = (x, y, r = 70, o = {}) => {
    const t = o.t || 0;
    let sp = '', ring = '';
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; sp += `M${f1(x)} ${f1(y)}L${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)}`; }
    for (let j = 1; j <= 4; j++) { const rr = r * j / 4.4; let d = ''; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2; d += `${i ? 'Q' + f1(x + Math.cos(a - .35) * rr * .9) + ' ' + f1(y + Math.sin(a - .35) * rr * .9) + ' ' : 'M'}${f1(x + Math.cos(a) * rr)} ${f1(y + Math.sin(a) * rr)}`; } ring += d; }
    let s = strokeP(sp + ring, '#f3efe6', 1.6, 'opacity=".85"');
    for (let i = 0; i < 10; i++) { const kk = Math.max(0, Math.sin(t * 2 + i * 1.7)); const a = hash(i * 3.3) * Math.PI * 2, rr = r * (.2 + .7 * hash(i * 5.1)); s += circ(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 2.2, PAL.milk, 'opacity=".9"') + (kk > .6 ? star4(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 6 * kk, PAL.milk, kk) : ''); }
    return s;
  };

  // ───────── ICONS (~100 px, centred; ICON style: planes, shade lower right, lit upper left) ─────────
  ICON.need = (s = 1) => `<g transform="scale(${s})">${circ(0, 0, 50, PAL.sageLit)}${lune(0, 0, 50, 50, 320, 130, PAL.sage)}${houseV(0, 26, .9, PAL.coral, PAL.vermDk)}</g>`;
  ICON.want = (s = 1) => `<g transform="scale(${s})">${circ(0, 0, 50, PAL.roseLit)}${lune(0, 0, 50, 50, 320, 130, PAL.rose)}${starV(0, 2, 32, PAL.gold)}${star4(26, -24, 7, PAL.milk, .9)}</g>`;
  ICON.priority = (s = 1) => `<g transform="scale(${s})">${fill('M-14 46V-8H-34L0 -50L34 -8H14V46Z', PAL.teal)}${split('M-14 46V-8H-34L0 -50L34 -8H14V46Z', rect(0, -60, 40, 110), PAL.tealDk)}${houseV(0, 30, .5, PAL.honeyLit, PAL.ochreDk)}${txt(0, -58, '1', 26, PAL.ochreDk, { font: 'Fraunces', weight: 900 })}</g>`;
  ICON.mend = (s = 1) => `<g transform="scale(${s})">${fill('M-40 30L36 -40L42 -34L-34 36Z', PAL.greyL)}${fill('M-40 30L36 -40L39 -37L-37 33Z', PAL.milk)}${`<ellipse cx="36" cy="-36" rx="6" ry="3" transform="rotate(-42 36 -36)" fill="none" stroke="${PAL.grey}" stroke-width="2.4"/>`}${strokeP('M36 -36C60 -20 30 0 10 10C-10 20 -30 10 -46 30', SC.red, 4, 'stroke-linecap="round"')}${PROP.yarnBall(-40, 34, 16, { col: SC.red })}</g>`;
  ICON.prudence = (s = 1) => `<g transform="scale(${s})">${circ(0, 0, 50, PAL.honeyLit)}${lune(0, 0, 50, 50, 320, 130, PAL.honey)}${circ(-4, -4, 24, 'none', `stroke="${PAL.woodDk}" stroke-width="7"`)}${ln(13, 13, 34, 34, PAL.woodDk, 9, 'stroke-linecap="round"')}${circ(-4, -4, 18, PAL.milk, 'opacity=".55"')}${houseV(-4, 6, .28, PAL.coral, PAL.vermDk)}</g>`;

  // ═════════════════════════════ SETS ═════════════════════════════
  const E4 = SETS.e4 = { BOX: {}, at: {} };
  const FROST = '#eef2ef', FROST2 = '#d9e4e4';
  const frostC = (c, k = .45) => mx(c, '#dfe6e4', k);
  // a soft round glow (radial gradient, fades to nothing at r): lamps, fires, the stove
  function glowV(x, y, r, col, op) { const id = uid('e4g'); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f2(op)}"/><stop offset=".45" stop-color="${col}" stop-opacity="${f2(op * .45)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})"/>`; }
  function rime(d, k = 1, op = .9, w = 14) { return k > 0 ? `<g opacity="${f2(op * k)}">${clipG(d, `<path d="${d}" transform="translate(0 ${f1(w * .45)})" fill="none" stroke="${FROST}" stroke-width="${w}"/>`)}</g>` : ''; }

  // ───────── frosty grade (any plate) ─────────
  E4.frosty = (fn, o = {}) => {
    const k = o.k === undefined ? 1 : o.k, id = uid('e4Fr'), gy = o.ground || 860;
    const m = [lerp(1, .88, k), lerp(1, .92, k), lerp(1, 1.0, k), .07 * k, .08 * k, .1 * k];
    let s = `<defs>${gradeF(id, m)}${lgrad(id + 'g', [[0, FROST, 0], [.4, FROST, .35 * k], [1, FROST, .55 * k]])}</defs><g filter="url(#${id})">${fn()}</g>`;
    if (o.ground !== false) s += fill(rect(-800, gy - 40, 7600, 900), `url(#${id}g)`);
    if (o.haze !== false) s += fill(rect(-800, gy - 260, 7600, 220), '#f4f1ec', `opacity="${f2(.14 * k)}"`);
    return s;
  };
  E4.frostLive = (t, o = {}) => {
    const x0 = o.x0 === undefined ? 0 : o.x0, x1 = o.x1 === undefined ? 1920 : o.x1, y0 = o.y0 === undefined ? 900 : o.y0, y1 = o.y1 === undefined ? 1060 : o.y1;
    let s = '';
    for (let i = 0; i < 22; i++) { const kk = Math.max(0, Math.sin(t * 1.7 + i * 2.3)); if (kk > .55) s += star4(lerp(x0, x1, hash(i * 3.3)), lerp(y0, y1, hash(i * 7.1)), 3 + 6 * kk, PAL.milk, .9 * kk); }
    if (o.sun) s += circ(o.sun[0], o.sun[1], 260, '#fff1d2', 'opacity=".22"') + circ(o.sun[0], o.sun[1], 120, '#fff3d8', 'opacity=".3"');
    return s;
  };
  // rime crystals round the Ring Window bark (box -200,-200,2320,1480; the knothole at (1040,520) stays clear)
  E4.barkRime = () => {
    const r = RR(404);
    let s = `<defs>${rgrad('e4BkFr', [[.55, FROST, 0], [1, FROST, .75]], ' cx=".5" cy=".45" r=".75"')}</defs>` + fill(rect(-200, -200, 2320, 1480), 'url(#e4BkFr)');
    // feathery frost ferns growing in from the corners
    const fern = (x, y, a, L, sd) => { const rr = RR(sd); let d = ''; let px = x, py = y; for (let i = 0; i < 9; i++) { const nx = px + Math.cos(a) * L / 9, ny = py + Math.sin(a) * L / 9; d += `M${f1(px)} ${f1(py)}L${f1(nx)} ${f1(ny)}`; const bl = L * (.16 - i * .012); d += `M${f1(nx)} ${f1(ny)}l${f1(Math.cos(a - .8) * bl)} ${f1(Math.sin(a - .8) * bl)}M${f1(nx)} ${f1(ny)}l${f1(Math.cos(a + .8) * bl)} ${f1(Math.sin(a + .8) * bl)}`; px = nx; py = ny; a += (rr() - .5) * .3; } return d; };
    let d = '';
    [[-200, -200, .7], [2120, -200, 2.4], [-200, 1280, -.7], [2120, 1280, -2.4]].forEach(([x, y, a], i) => { for (let j = 0; j < 5; j++) d += fern(x + (j - 2) * 40, y, a + (j - 2) * .22, 380 + j * 40, i * 10 + j); });
    s += strokeP(d, FROST, 5, 'opacity=".75" stroke-linecap="round"') + strokeP(d, PAL.milk, 2, 'opacity=".8" stroke-linecap="round"');
    for (let i = 0; i < 70; i++) { const x = -200 + r() * 2320, y = -200 + r() * 1480; if (Math.hypot(x - 1040, y - 520) < 520) continue; s += star4(x, y, 4 + r() * 8, PAL.milk, .5 + r() * .4); }
    return s;
  };

  // ───────── 1. THE FROSTY WOOD (cold open) ─────────
  const WB = E4.BOX.wood = { x: -400, y: -300, w: 4400, h: 1700 };
  const TRUNKS = [[160, 120], [720, 140], [1250, 128], [1840, 150], [2420, 132], [2980, 160]];
  E4.at.wood = { trunks: TRUNKS.map(a => a[0]), sun: [3420, 330], ground: 1040, lane: { x0: 2600, y: 1090 }, branch: { y: 640, x0: 2860, x1: 3360, sammy: [3120, 640] }, spiderWeb: [3300, 700, 70], cart: [2860, 1110, .62], town: [3500, 4000] };
  const SKY_W = [[0, '#b5c4cf'], [.35, '#d6d2d6'], [.6, '#efd4c4'], [.8, '#f6e0c2'], [1, '#f7e7cc']];
  function frostTreeV(x, y, k, seed, col) {   // a frosted round-crowned tree for the far rows
    const r = RR(seed); let s = fill(rect(x - 8 * k, y - 120 * k, 16 * k, 120 * k), frostC(PAL.barkDk, .5));
    for (let i = 0; i < 5; i++) { const cx = x + (r() - .5) * 90 * k, cy = y - 150 * k - r() * 80 * k, rr = (50 + r() * 40) * k; s += circ(cx, cy, rr, i % 2 ? col : dk(col, .06)) + lune(cx, cy, rr, rr, 190, 330, FROST2, 'opacity=".6"'); }
    return s;
  }
  E4.woodBack = () => {
    let s = `<defs>${lgrad('e4WdSky', SKY_W)}</defs>` + fill(rect(WB.x, WB.y, WB.w, 1300), 'url(#e4WdSky)');
    const rw = RR(9);
    for (let i = 0; i < 9; i++) s += fill(rect(WB.x, -280 + i * 110 + rw() * 30, WB.w, 26 + rw() * 30), i % 2 ? '#fff6ea' : '#c9cdd6', `opacity="${f2(.05 + rw() * .05)}"`);
    // the low sun with its halo, and soft cloud bars
    const [sx, sy] = E4.at.wood.sun;
    s += circ(sx, sy, 420, '#fbe6cc', 'opacity=".35"') + circ(sx, sy, 230, '#fdeed8', 'opacity=".5"') + circ(sx, sy, 92, '#fff8ea');
    s += GEO.cloud(900, 160, 1.1, { col: '#f3e9e4', shade: '#dcd4d6' }) + GEO.cloud(2200, 90, .8, { col: '#f6ece4', shade: '#ded6d8' }) + GEO.cloud(3700, 200, .7, { col: '#fbefe0', shade: '#e8dcd2' });
    s = STYLE.paint(s, 'soft');
    let land = '';
    // far hills (cool, hazed), a far row of frosted trees
    land += fill('M-400 800C200 740 700 760 1200 780C1800 740 2500 750 3100 770C3500 750 3800 760 4000 770V1400H-400Z', frostC(PAL.sageDk, .62));
    const R1 = RR(21);
    for (let i = 0; i < 26; i++) { const x = -380 + i * 170 + R1() * 60; land += frostTreeV(x, 820 + R1() * 20, .7 + R1() * .4, 200 + i, frostC(i % 2 ? PAL.sage : PAL.sageDk, .58)); }
    // distant Little Oak at the end of the lane: rooftops, chimneys, the Trading Post with a red dot in its window
    const houseF = (x, y, w, h, roofC, wall) => fill(rect(x - w / 2, y - h, w, h), wall) + fill(rect(x + w * .1, y - h, w * .4, h), dk(wall, .1)) + fill(poly([[x - w / 2 - 8, y - h], [x, y - h - w * .5], [x + w / 2 + 8, y - h]]), roofC) + fill(rect(x + w * .2, y - h - w * .45, 12, w * .3), dk(wall, .25)) + fill(rect(x - w * .25, y - h * .55, w * .18, h * .25), PAL.honeyLit, 'opacity=".8"');
    land += `<g opacity=".85">` + houseF(3500, 905, 70, 50, frostC(PAL.coral, .4), frostC(PAL.paper2, .3)) + houseF(3590, 900, 60, 44, frostC(PAL.teal, .4), frostC(PAL.roseLit, .3)) + houseF(3820, 902, 80, 56, frostC(PAL.ochre, .4), frostC(PAL.paper2, .3)) + houseF(3930, 898, 60, 46, frostC(PAL.plum, .4), frostC(PAL.paper3, .3));
    land += fill(rect(3660, 846, 110, 60), frostC('#e2c68e', .3)) + fill(rect(3720, 846, 50, 60), frostC(dk('#e2c68e', .12), .3)) + fill(rect(3650, 836, 130, 14), frostC(PAL.plum, .3)) + fill(rect(3676, 862, 30, 26), PAL.honeyLit) + circ(3691, 872, 7, PAL.verm) + fill(rect(3730, 870, 22, 36), frostC(PAL.plumDk, .3)) + `</g>`;
    // the frosty meadow floor in the distance
    land += fill('M-400 900C400 880 1200 890 2000 896C2800 884 3400 890 4000 900V1400H-400Z', mx(FROST2, PAL.sageLit, .3)) + pat('M-400 900C400 880 1200 890 2000 896C2800 884 3400 890 4000 900V1400H-400Z', 'seeds', 'l', .12);
    return s + STYLE.paint(land, 'paint');
  };
  // a frosted trunk with branches (the mid plate); the light comes from the upper left, rime sits on every top edge
  function trunkV(x, w, seed, branches) {
    const r = RR(seed), bc = mx(PAL.wood, PAL.bark, .55), base = 1060;
    const tD = `M${x - w / 2} ${base + 20}C${x - w * .44} 600 ${x - w * .36} 200 ${x - w * .3} -320H${x + w * .3}C${x + w * .36} 200 ${x + w * .44} 600 ${x + w / 2} ${base + 20}Z`;
    let s = fill(tD, bc) + split(tD, rect(x + w * .08, -330, w, 1500), dk(bc, .22)) + split(tD, rect(x - w, -330, w * .62, 1500), lit(bc, .1));
    let gr = ''; for (let i = 0; i < 6; i++) { const gx = x - w * .3 + i * w * .12 + r() * 8; gr += `M${f1(gx)} ${-320 + r() * 200}C${f1(gx + 4)} 300 ${f1(gx - 6)} 700 ${f1(gx + (gx - x) * .3)} ${base}`; }
    s += strokeP(gr, PAL.barkDk, 4, 'opacity=".35"');
    s += strokeP(`M${f1(x - w * .32)} -320C${f1(x - w * .38)} 200 ${f1(x - w * .44)} 600 ${f1(x - w * .5)} ${base}`, FROST, 6, 'opacity=".55"');
    // roots
    s += fill(`M${x - w / 2 - 50} ${base + 24}Q${x - w / 2} ${base - 10} ${x - w / 2 + 10} ${base - 60}L${x} ${base + 24}Z`, dk(bc, .08)) + fill(`M${x + w / 2 + 60} ${base + 24}Q${x + w / 2} ${base - 10} ${x + w / 2 - 10} ${base - 70}L${x} ${base + 24}Z`, dk(bc, .26));
    // branches: [y, dir, length, droop]
    branches.forEach(([by, dir, L, dr], i) => {
      const x0 = x + dir * w * .3, x1 = x0 + dir * L, y1 = by - 60 + dr;
      const bD = dir > 0 ? `M${x0} ${by - 22}Q${f1(x0 + dir * L * .5)} ${f1(by - 50)} ${f1(x1)} ${f1(y1)}L${f1(x1 + dir * 4)} ${f1(y1 + 10)}Q${f1(x0 + dir * L * .5)} ${f1(by - 18)} ${x0} ${by + 26}Z` : `M${x0} ${by + 26}Q${f1(x0 + dir * L * .5)} ${f1(by - 18)} ${f1(x1 + dir * 4)} ${f1(y1 + 10)}L${f1(x1)} ${f1(y1)}Q${f1(x0 + dir * L * .5)} ${f1(by - 50)} ${x0} ${by - 22}Z`;
      s += fill(bD, bc) + split(bD, `M${x0 - 400} ${by + 4}H${x0 + 400}V${by + 60}H${x0 - 400}Z`, dk(bc, .22)) + rime(bD, 1, .85, 12);
      // twigs with frosted leaves
      const tx = x0 + dir * L * .7, ty = by - 40 + dr * .6;
      s += strokeP(`M${f1(tx)} ${f1(ty)}l${f1(dir * 30)} -50l${f1(dir * 20)} -20M${f1(tx + dir * 40)} ${f1(ty - 8)}l${f1(dir * 40)} -10`, bc, 6, 'stroke-linecap="round"');
      for (let j = 0; j < 4; j++) { const lx = tx + dir * (24 + j * 18), ly = ty - 40 - j * 8 + r() * 20; s += GEO.leaf(lx, ly, .9, dir * 60 + r() * 60 - 30, frostC(j % 2 ? PAL.ochre : PAL.sage, .38)) + (j % 2 ? star4(lx, ly - 6, 4, PAL.milk, .8) : ''); }
    });
    return s;
  }
  // the yarn trail's waypoints: it zigzags trunk to trunk (wrapping each one), then up to the landing branch
  const YARN = E4.YARN = [[-300, 260], [160, 430], [520, 230], [720, 560], [980, 300], [1250, 640], [1520, 270], [1840, 520], [2120, 290], [2420, 610], [2700, 360], [2980, 520], [3120, 572]];
  const YARN_WRAP = { 1: 120, 3: 140, 5: 128, 7: 150, 9: 132, 11: 160 };   // waypoint index → trunk width (draws a wrap band)
  E4.woodMid = () => {
    let s = '';
    // ground: frosted grass bank, the lane curving off right toward town
    const gD = 'M-400 1020C200 1000 900 1010 1600 1030C2300 1050 2800 1030 4000 990V1400H-400Z';
    s += fill(gD, mx(PAL.sage, FROST2, .55)) + split(gD, 'M-400 1110C800 1120 2000 1130 4000 1100V1400H-400Z', mx(PAL.sageDk, FROST2, .45)) + pat(gD, 'seeds', 'l', .16);
    const lane = 'M2480 1400C2600 1220 2800 1130 3200 1060C3500 1010 3800 990 4000 984V1010C3800 1018 3500 1040 3240 1086C2900 1150 2760 1250 2700 1400Z';
    s += fill(lane, mx(PAL.paper2, FROST, .4)) + split(lane, 'M2600 1400C2700 1260 2900 1170 3260 1100L4000 1000V1400Z', mx(PAL.paper3, FROST, .3)) + pat(lane, 'dots', 'd', .05);
    // the trunks with their branches (the last one carries the long landing branch to the right)
    const BR = [[[300, -1, 260, 20], [520, 1, 280, -10]], [[260, 1, 300, 0], [600, -1, 240, 30]], [[340, -1, 300, -20], [700, 1, 220, 20]], [[240, 1, 280, 10], [560, -1, 280, 0]], [[320, -1, 260, 0], [660, 1, 240, 20]], [[300, -1, 280, 10]]];
    TRUNKS.forEach(([x, w], i) => { s += trunkV(x, w, 50 + i, BR[i]); });
    // THE LANDING BRANCH (top line y 640, x 2860..3360), out from the last trunk, with a twig fork and frosted leaves
    const bc = mx(PAL.wood, PAL.bark, .55);
    const LB = 'M3040 612C3140 630 3260 634 3360 626C3380 626 3392 636 3384 648C3290 660 3150 664 3040 676Z';
    s += fill(LB, bc) + split(LB, rect(3000, 646, 420, 50), dk(bc, .22)) + rime(LB, 1, .9, 14);
    s += strokeP('M3300 630q30 -40 70 -56M3330 626q20 -14 46 -10', bc, 7, 'stroke-linecap="round"');
    [[3372, 570, 40], [3390, 560, 80], [3376, 612, 120]].forEach(([lx, ly, a], i) => { s += GEO.leaf(lx, ly, 1, a, frostC(i % 2 ? PAL.coral : PAL.ochre, .35)); });
    // low frosted brambles and tufts along the bank
    for (let i = 0; i < 24; i++) { const x = -360 + i * 180 + (i % 3) * 30, y = 1036 + (i % 2) * 20; s += GEO.tuft(x, y, 1.3, { col: frostC(i % 2 ? PAL.moss : PAL.sageDk, .45), seed: 300 + i }) + star4(x + 6, y - 30, 4, PAL.milk, .8); }
    return STYLE.paint(s, 'paint');
  };
  E4.woodFront = () => {
    let s = '';
    const bc = dk(mx(PAL.wood, PAL.bark, .6), .25);
    [[-230, 200], [3900, 230]].forEach(([x, w], i) => {
      const d = `M${x - w / 2} 1420C${x - w * .45} 800 ${x - w * .4} 200 ${x - w * .36} -320H${x + w * .36}C${x + w * .4} 200 ${x + w * .45} 800 ${x + w / 2} 1420Z`;
      s += fill(d, bc) + split(d, rect(x + w * .1, -330, w, 1800), dk(bc, .2)) + strokeP(`M${f1(x - w * .38)} -320C${f1(x - w * .42)} 300 ${f1(x - w * .46)} 900 ${f1(x - w * .5)} 1420`, FROST, 8, 'opacity=".45"');
    });
    for (let i = 0; i < 16; i++) { const x = -300 + i * 280 + (i % 2) * 60; s += GEO.tuft(x, 1380, 2.4, { col: frostC(i % 2 ? PAL.mossDk : PAL.moss, .35), seed: 700 + i, n: 7 }) + star4(x + 10, 1316, 7, PAL.milk, .8) + star4(x - 30, 1340, 5, PAL.milk, .7); }
    return STYLE.paint(s, 'paint');
  };
  E4.woodLive = (t, o = {}) => {
    const [sx, sy] = E4.at.wood.sun, sun = o.sun === undefined ? 1 : o.sun;
    let s = circ(sx, sy, 300 + 20 * Math.sin(t * .8), '#fff3dc', `opacity="${f2(.18 * sun)}"`);
    s += `<g opacity="${f2(.06 * sun)}">` + [0, 1, 2, 3, 4, 5].map(i => fill(`M${sx} ${sy}L${f1(sx - 900 - i * 500)} 1400L${f1(sx - 700 - i * 500)} 1400Z`, '#fff3d8')).join('') + `</g>`;
    for (let i = 0; i < 30; i++) { const kk = Math.max(0, Math.sin(t * 1.4 + i * 2.1)); if (kk > .5) s += star4(-300 + hash(i * 4.7) * 4200, 200 + hash(i * 2.9) * 900, 4 + 8 * kk, PAL.milk, .85 * kk); }
    for (let i = 0; i < 26; i++) { const ph = (t * .035 + hash(i * 1.9)) % 1; s += circ(-300 + hash(i * 3.7) * 4300 + Math.sin(t * .5 + i) * 40, lerp(-250, 1300, ph), 2 + hash(i) * 2.4, PAL.milk, `opacity="${f2(.5 * Math.sin(ph * Math.PI))}"`); }
    s += fill(rect(-400, 940 + Math.sin(t * .4) * 8, 4400, 90), '#f6f2ee', 'opacity=".1"');
    s += PROP.silkWeb(E4.at.wood.spiderWeb[0], E4.at.wood.spiderWeb[1], E4.at.wood.spiderWeb[2], { t });
    return s;
  };
  // the yarn trail: cumulative lengths along the waypoints
  const YL = [0]; for (let i = 1; i < YARN.length; i++) YL.push(YL[i - 1] + Math.hypot(YARN[i][0] - YARN[i - 1][0], YARN[i][1] - YARN[i - 1][1]));
  const YTOT = YL[YL.length - 1];
  E4.yarnAt = p => {
    const L = clamp(p) * YTOT; let i = 1; while (i < YL.length - 1 && YL[i] < L) i++;
    const u = (L - YL[i - 1]) / (YL[i] - YL[i - 1] || 1), a = YARN[i - 1], b = YARN[i];
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  };
  const yarnStroke = (d, w = 1) => strokeP(d, SC.dk, 6.5 * w, 'stroke-linecap="round"') + strokeP(d, SC.red, 4 * w, 'stroke-linecap="round"') + `<path d="${d}" transform="translate(-1 -1.4)" stroke="${SC.lit}" stroke-width="${f1(1.4 * w)}" fill="none" opacity=".8" stroke-linecap="round"/>`;
  E4.yarn = (t, p, o = {}) => {
    const L = clamp(p) * YTOT, sw = (o.sway === undefined ? .5 : o.sway);
    let d = '', wraps = '';
    for (let i = 1; i < YARN.length; i++) {
      const a = YARN[i - 1], b = YARN[i];
      if (YL[i - 1] >= L) break;
      const done = YL[i] <= L;
      let e = done ? b : [lerp(a[0], b[0], (L - YL[i - 1]) / (YL[i] - YL[i - 1])), lerp(a[1], b[1], (L - YL[i - 1]) / (YL[i] - YL[i - 1]))];
      if (!done && o.end) e = o.end;
      const len = Math.hypot(e[0] - a[0], e[1] - a[1]), sag = (done ? .12 : .03) * len + Math.sin(t * 1.3 + i) * 6 * sw;
      d += `M${f1(a[0])} ${f1(a[1])}Q${f1((a[0] + e[0]) / 2)} ${f1((a[1] + e[1]) / 2 + sag)} ${f1(e[0])} ${f1(e[1])}`;
      if (YARN_WRAP[i] && done) { const w = YARN_WRAP[i] * .62; wraps += `M${f1(b[0] - w)} ${f1(b[1] - 8)}Q${f1(b[0])} ${f1(b[1] + 10)} ${f1(b[0] + w)} ${f1(b[1] - 8)}M${f1(b[0] - w)} ${f1(b[1] + 6)}Q${f1(b[0])} ${f1(b[1] + 24)} ${f1(b[0] + w)} ${f1(b[1] + 6)}`; }
    }
    let s = yarnStroke(wraps, .9) + yarnStroke(d);
    const wb = clamp(o.web || 0);
    if (wb > 0) {
      const X = [[1, 4], [3, 6], [5, 8], [7, 10], [9, 12], [2, 5], [4, 7], [6, 9], [8, 11], [1, 3], [3, 5], [5, 7], [7, 9], [9, 11]];
      let w = '';
      X.forEach(([i, j], n) => { const a = clamp(wb * X.length - n); if (a <= 0) return; const A = YARN[i], B = YARN[j], e = [lerp(A[0], B[0], a), lerp(A[1], B[1], a)], len = Math.hypot(e[0] - A[0], e[1] - A[1]); w += `M${f1(A[0])} ${f1(A[1])}Q${f1((A[0] + e[0]) / 2)} ${f1((A[1] + e[1]) / 2 + len * .1 + Math.sin(t + n) * 4 * sw)} ${f1(e[0])} ${f1(e[1])}`; });
      s = yarnStroke(w, .8) + s;
    }
    return s;
  };

  // ───────── 2. TURNIP'S WINDOW: the COZY SCARF on display (post_mid live dressing) ─────────
  E4.postScarf = (t, o = {}) => {
    const x0 = 1340, x1 = 1640, y0 = 380, y1 = 640, w = x1 - x0, h = y1 - y0, sold = clamp(o.sold || 0);
    const gw = rect(x0, y0, w, h);
    let s = fill(gw, mx(PAL.honeyLit, PAL.paper, .35)) + fill(rect(x0, y1 - 40, w, 40), PAL.wood) + fill(rect(x0, y1 - 40, w, 6), PAL.woodLit);
    s += clipG(gw, circ(1490, 520, 200, '#fff1d0', 'opacity=".55"'));
    // the sign above (hung on two strings from the top of the frame)
    s += strokeP(`M1420 ${y0}L1436 ${y0 + 22}M1560 ${y0}L1544 ${y0 + 22}`, PAL.inkSoft, 2) + fill(rect(1414, y0 + 20, 152, 56), PAL.milk) + fill(rect(1414, y0 + 66, 152, 10), PAL.paper3) + fill(rect(1420, y0 + 26, 140, 44), 'none', `stroke="${PAL.verm}" stroke-width="2.4"`);
    s += txt(1490, y0 + 48, 'COZY SCARF', 21, PAL.vermDk, { font: 'Fraunces', weight: 900, max: 132 }) + txt(1490, y0 + 66, '1 COIN', 15, PAL.inkSoft, { font: 'Nunito', weight: 900 });
    // the brass hook and the fluffy red scarf (lifts away when sold)
    s += strokeP(`M1490 ${y0 + 76}V${y0 + 96}`, PAL.goldDk, 4);
    if (sold < 1) s += `<g transform="translate(0 ${f1(-sold * 260)})" opacity="${f2(1 - sold)}">${PROP.scarf(1490, y0 + 104, .66, { kind: 'cozy', t })}</g>`;
    // frost lace in the corners, reflections
    const lace = (cx, cy, sx, sy) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * .26, L = 50 + (i % 2) * 24; d += `M${cx} ${cy}l${f1(Math.cos(a) * L * sx)} ${f1(Math.sin(a) * L * sy)}`; d += `M${f1(cx + Math.cos(a) * L * .5 * sx)} ${f1(cy + Math.sin(a) * L * .5 * sy)}l${f1(Math.cos(a + .6) * 14 * sx)} ${f1(Math.sin(a + .6) * 14 * sy)}`; } return d; };
    s += clipG(gw, strokeP(lace(x0, y0, 1, 1) + lace(x1, y0, -1, 1) + lace(x0, y1, 1, -1) + lace(x1, y1, -1, -1), PAL.milk, 3, 'opacity=".75" stroke-linecap="round"') + fill(`M${x0} ${y0}h70l-70 70Z`, FROST, 'opacity=".45"') + fill(`M${x1} ${y1}h-80l80 -80Z`, FROST, 'opacity=".4"'));
    s += strokeP(`M${x0 + 20} ${y0 + 160}L${x0 + 80} ${y0 + 100}M${x1 - 60} ${y0 + 40}L${x1 - 20} ${y0 + 4}`, PAL.milk, 6, 'opacity=".45"');
    return s;
  };

  // ───────── 3. THE TRADING POST IN WINTER (shop_back live dressing) ─────────
  E4.at.shop = { stove: [170, 1004], pipeX: 170, hook: [1730, 236], window: { x: 1350, y: 180, w: 300, h: 240 } };
  E4.shopWinter = (t, o = {}) => {
    const glow = o.glow === undefined ? 1 : o.glow, [sx, sy] = E4.at.shop.stove;
    let s = '';
    // warm glow round the stove on the wall
    s += glowV(sx, sy - 150, 520, '#ffcf8c', .34 * glow * (.9 + .1 * Math.sin(t * 7)));
    // the stove pipe up to the beam, with a damper ring
    s += fill(rect(sx - 18, -300, 36, sy - 300 + 300 - 250), PAL.slateDk) + fill(rect(sx - 18, -300, 10, sy - 250 + 300 - 300), PAL.slate) + fill(rect(sx - 24, 360, 48, 12), PAL.slateDk) + fill(rect(sx - 24, 360, 48, 4), PAL.slateLit);
    // the pot-bellied stove: feet, belly, collar, top plate, the door with the fire behind its bars
    const ST = 'M-80 -40C-100 -90 -96 -170 -64 -210H64C96 -170 100 -90 80 -40Z';
    let st = fill('M-70 0L-60 -46H-40L-48 0ZM70 0L60 -46H40L48 0Z', PAL.slateDk) + fill(rect(-90, -52, 180, 16), PAL.slateDk) + fill(ST, PAL.slate) + split(ST, rect(20, -220, 100, 190), PAL.slateDk) + split(ST, rect(-110, -220, 50, 190), PAL.slateLit);
    st += fill(rect(-74, -226, 148, 18), PAL.slateDk) + fill(rect(-74, -226, 148, 5), PAL.slateLit) + fill(rect(-56, -252, 112, 28), PAL.slate) + fill(rect(-26, -262, 52, 12), PAL.slateDk);
    const DR = 'M-40 -70V-130Q0 -156 40 -130V-70Z';
    const fk = .8 + .2 * Math.sin(t * 9) * Math.sin(t * 5.3);
    st += fill(DR, '#3a2a24') + clipG(DR, fill(rect(-40, -160, 80, 100), '#e08a3c', `opacity="${f2(.9 * glow)}"`) + [0, 1, 2].map(i => { const fx = -20 + i * 20, fh = (40 + 18 * Math.sin(t * 8 + i * 2)) * fk; return fill(`M${fx - 12} -70Q${fx - 14} ${f1(-70 - fh * .6)} ${fx} ${f1(-70 - fh)}Q${fx + 14} ${f1(-70 - fh * .6)} ${fx + 12} -70Z`, i % 2 ? PAL.honeyLit : PAL.goldLit); }).join(''));
    st += strokeP('M-24 -136V-70M0 -144V-70M24 -136V-70', PAL.slateDk, 5) + strokeP(DR, PAL.slateDk, 6);
    st += circ(0, -184, 10, PAL.slateDk) + circ(0, -184, 5, PAL.ochre);
    // a kettle on top, steaming
    st += fill('M-36 -262C-40 -300 -20 -316 0 -316C20 -316 40 -300 36 -262Z', PAL.coral) + split('M-36 -262C-40 -300 -20 -316 0 -316C20 -316 40 -300 36 -262Z', rect(6, -330, 40, 80), PAL.coralDk) + strokeP('M-20 -308Q0 -342 20 -308', PAL.woodDk, 4) + fill('M34 -284L58 -300L60 -294L38 -276Z', PAL.coralDk);
    for (let i = 0; i < 3; i++) { const ph = (t * .45 + i / 3) % 1; st += circ(62 + ph * 20 + Math.sin(ph * 6 + i) * 8, -306 - ph * 90, 6 + ph * 12, PAL.milk, `opacity="${f2(.45 * Math.sin(ph * Math.PI))}"`); }
    st += circ(0, -36, 120, '#ffb867', `opacity="${f2(.08 * glow * fk)}"`);
    s += G(sx, sy, 1, 0, shadowV(0, 0, 110, 14, .5) + st);
    // the COZY SCARF on its hook, right of the window
    if ((o.scarf === undefined ? 1 : o.scarf) > 0) s += `<g opacity="${f2(o.scarf === undefined ? 1 : o.scarf)}">${PROP.scarf(E4.at.shop.hook[0], E4.at.shop.hook[1], 1, { kind: 'cozy', hook: true, tag: 'COZY SCARF', price: '1 COIN', t })}</g>`;
    // the window: a frosty winter lane outside (and Felix's cart rolling past, o.cart 0..1), frost lace, mullions
    const W = E4.at.shop.window, gw = rect(W.x, W.y, W.w, W.h);
    let out = fill(gw, '#d6dde2') + fill(rect(W.x, W.y, W.w, 80), '#c4d0d8') + fill(rect(W.x, W.y + 150, W.w, 90), '#e9e6e2');
    out += frostTreeV(W.x + 40, W.y + 180, .4, 5, frostC(PAL.sageDk, .5)) + frostTreeV(W.x + 260, W.y + 184, .46, 7, frostC(PAL.sage, .5));
    out += fill(`M${W.x} ${W.y + 190}C${W.x + 100} ${W.y + 180} ${W.x + 200} ${W.y + 184} ${W.x + W.w} ${W.y + 194}V${W.y + W.h}H${W.x}Z`, mx(PAL.paper2, FROST, .5));
    if (o.cart !== undefined && o.cart > 0 && o.cart < 1) {
      const cx = lerp(W.x - 140, W.x + W.w + 140, o.cart);
      out += PROP.tinselCart({ x: cx, y: W.y + 226, s: .2, t, wheelRot: o.cart * 900 });
    }
    s += clipG(gw, out + fill(`M${W.x} ${W.y}h90l-90 90Z`, FROST, 'opacity=".6"') + fill(`M${W.x + W.w} ${W.y}h-70l70 70Z`, FROST, 'opacity=".5"') + fill(`M${W.x} ${W.y + W.h}h80l-80 -60Z`, FROST, 'opacity=".5"'));
    s += `<path d="M1500 180V420M1350 300H1650" stroke="${PAL.woodDk}" stroke-width="9"/>`;
    s += fill(rect(1336, 166, 328, 14), '#f3f5f2', 'opacity=".55"');
    return s;
  };

  // ───────── 4. THE OWL'S HEARTH CORNER (library) ─────────
  const HB = E4.BOX.hearth = { x: -400, y: -300, w: 2800, h: 1700 };
  E4.at.hearth = { floor: 980, mantel: 560, firebox: { x0: 1320, x1: 1640, y0: 650, y1: 960 }, hearth: [1180, 1780], chair: { seatTop: 820, x0: 560, x1: 940 }, owl: [760, 830, 1.15], fire: [1480, 930], table: [400, 980] };
  function bookRow(x0, x1, yb, seed) {
    const r = RR(seed), cols = [PAL.coral, PAL.teal, PAL.ochre, PAL.plum, PAL.sageDk, PAL.coralDk, PAL.slate, PAL.mossDk, PAL.woodLit];
    let s = '', x = x0;
    while (x < x1 - 20) { const w = 18 + r() * 16, h = 90 + r() * 50, c = cols[Math.floor(r() * cols.length)], lean = r() < .1 ? 8 : 0; s += `<g transform="rotate(${lean} ${f1(x + w)} ${yb})">` + fill(rect(x, yb - h, w, h), c) + fill(rect(x + w * .6, yb - h, w * .4, h), dk(c, .14)) + fill(rect(x, yb - h + 14, w, 5), PAL.ochreLit, 'opacity=".6"') + fill(rect(x, yb - 22, w, 4), PAL.ochreLit, 'opacity=".5"') + `</g>`; x += w + 2; }
    return s;
  }
  E4.hearth = () => {
    const A = E4.at.hearth;
    let s = '';
    // walls: warm plaster with a stencil frieze, dark panelled wainscot
    const W0 = mx(PAL.paper2, PAL.ochreLit, .3);
    s += fill(rect(HB.x, HB.y, HB.w, 1300), W0) + pat(rect(HB.x, HB.y, HB.w, 1300), 'lattice', 'd', .05);
    const wd = rect(HB.x, 720, HB.w, 270);
    s += fill(wd, mx(PAL.wood, PAL.plumDk, .25)) + pat(wd, 'stripes', 'd', .1) + fill(rect(HB.x, 708, HB.w, 16), PAL.woodDk) + fill(rect(HB.x, 708, HB.w, 4), PAL.woodLit);
    // tall bookcase on the left
    s += fill(rect(-400, -300, 860, 1290), PAL.woodDk) + fill(rect(-380, -280, 820, 1260), dk(PAL.woodDk, .2));
    [-100, 140, 380, 620, 860].forEach((y, i) => { s += bookRow(-370, 430, y, 30 + i) + fill(rect(-390, y, 840, 18), PAL.wood) + fill(rect(-390, y, 840, 5), PAL.woodLit); });
    s += fill(rect(440, -300, 30, 1290), PAL.wood) + fill(rect(440, -300, 10, 1290), PAL.woodLit);
    // the stone fireplace: chimney breast, stones, mantel, firebox arch, hearth stone
    const CB = 'M1150 -300H1810V560H1150Z', ST = 'M1180 560H1780V960H1180Z';
    const stone = (x0, x1, y0, y1, seed) => { const r = RR(seed); let g = ''; for (let y = y0; y < y1; y += 70) { let x = x0 - (y / 70 % 2) * 50; while (x < x1) { const w = 90 + r() * 50, c = mx(PAL.greyL, PAL.paper3, r() * .5); g += fill(`M${f1(x + 4)} ${y + 4}H${f1(x + w - 4)}Q${f1(x + w)} ${y + 4} ${f1(x + w)} ${y + 10}V${y + 62}Q${f1(x + w)} ${y + 66} ${f1(x + w - 4)} ${y + 66}H${f1(x + 4)}Q${f1(x)} ${y + 66} ${f1(x)} ${y + 62}V${y + 10}Q${f1(x)} ${y + 4} ${f1(x + 4)} ${y + 4}Z`, c) + fill(rect(x + w * .55, y + 4, w * .45 - 4, 62), dk(c, .1)); x += w; } } return g; };
    s += fill(CB, mx(PAL.grey, PAL.wood, .2)) + clipG(CB, stone(1150, 1810, -300, 560, 3)) + fill(rect(1660, -300, 150, 860), PAL.ink, 'opacity=".12"');
    s += fill(ST, mx(PAL.grey, PAL.wood, .2)) + clipG(ST, stone(1180, 1780, 560, 960, 4));
    const FB = 'M1320 960V760Q1320 650 1480 650Q1640 650 1640 760V960Z';
    s += fill('M1300 960V756Q1300 630 1480 630Q1660 630 1660 756V960Z', mx(PAL.greyD, PAL.wood, .2)) + fill(FB, '#2e211c') + fill('M1320 960V760Q1320 650 1480 650L1480 960Z', '#36271f');
    s += fill(rect(1340, 900, 280, 60), '#3c2b22');
    // the mantel: a thick beam, books, two candles, a small clock, a jar of acorns and a trailing ivy
    s += fill(rect(1120, 540, 720, 34), PAL.wood) + fill(rect(1120, 540, 720, 8), PAL.woodLit) + fill(rect(1120, 574, 720, 10), PAL.ink, 'opacity=".2"');
    s += bookRow(1170, 1300, 540, 77) + G(1420, 540, 1, 0, fill(rect(-34, -70, 68, 70), PAL.woodDk) + fill('M-34 -70Q0 -100 34 -70Z', PAL.wood) + circ(0, -40, 24, PAL.milk) + ln(0, -40, 0, -56, PAL.inkSoft, 2.6) + ln(0, -40, 12, -36, PAL.inkSoft, 2.6));
    [1530, 1590].forEach((cx, i) => { s += fill(rect(cx - 10, 480 - i * 20, 20, 60 + i * 20), PAL.milk) + fill(rect(cx, 480 - i * 20, 10, 60 + i * 20), PAL.paper3) + fill(rect(cx - 16, 532, 32, 8), PAL.gold); });
    s += G(1690, 540, 1, 0, fill('M-26 0V-50Q-26 -60 -16 -60H16Q26 -60 26 -50V0Z', mx(PAL.sky, PAL.milk, .4)) + [[-10, -16], [8, -14], [-2, -34], [12, -36]].map(([ax, ay]) => GEO.acorn(ax, ay, .3, { col: PAL.ochre, cap: PAL.woodDk })).join(''));
    s += strokeP('M1780 556q30 60 10 130q-20 60 0 120', PAL.mossDk, 4) + [0, 1, 2, 3, 4, 5].map(i => GEO.leaf(1786 + (i % 2 ? 14 : -6), 590 + i * 40, .5, i % 2 ? 40 : 160, i % 2 ? PAL.moss : PAL.sageDk)).join('');
    // the hearth stone and the floor (boards), a round braided rug before the fire
    s += fill(rect(1140, 960, 680, 34), mx(PAL.greyL, PAL.paper3, .3)) + fill(rect(1140, 960, 680, 8), lit(PAL.greyL, .2));
    const fl = rect(HB.x, 990, HB.w, 410);
    s += fill(fl, mx(PAL.woodLit, PAL.wood, .4)) + pat(fl, 'hstripes', 'd', .1) + fill(rect(HB.x, 986, HB.w, 10), PAL.woodDk);
    [[1060, 1180, 520, 90, PAL.coralDk], [1060, 1180, 470, 76, PAL.ochre], [1060, 1180, 420, 62, PAL.teal], [1060, 1180, 360, 50, PAL.coral], [1060, 1180, 280, 36, PAL.ochreLit]].forEach(([cx, cy, rx, ry, c]) => { s += ell(cx, cy, rx, ry, c); });
    s += pat('M540 1180a520 90 0 1 0 1040 0a520 90 0 1 0 -1040 0Z', 'dots', 'd', .1);
    // a little side table with a teacup and a candle (left of the chair)
    s += G(390, 990, 1, 0, fill(rect(-8, -150, 16, 150), PAL.woodDk) + fill('M-60 0L-40 -8H40L60 0Z', PAL.woodDk) + ell(0, -150, 70, 14, PAL.wood) + ell(0, -154, 70, 14, PAL.woodLit) + fill('M-34 -156Q-34 -184 -14 -184Q6 -184 6 -156Z', PAL.milk) + fill('M-34 -156Q-34 -184 -14 -184V-156Z', PAL.paper) + strokeP('M6 -176q12 2 8 14', PAL.paper3, 3) + ell(-14, -156, 26, 5, PAL.paper3) + fill(rect(24, -196, 14, 40), PAL.milk) + fill(rect(16, -158, 30, 6), PAL.gold));
    // THE WINGBACK CHAIR (facing right, toward the fire): high back, a wing, the seat cushion, the skirt and legs
    const CH0 = mx(PAL.teal, PAL.slate, .35), CHD = dk(CH0, .2), CHL = lit(CH0, .14);
    const BK = 'M500 900C480 700 486 520 520 420C540 370 600 360 630 400C650 440 656 600 650 900Z';
    s += fill(BK, CH0) + split(BK, rect(580, 340, 100, 600), CHD) + split(BK, 'M470 900C470 700 480 520 520 420L540 420C510 520 504 700 510 900Z', CHL) + pat(BK, 'lattice', 'd', .1);
    s += fill('M610 420C680 400 720 440 720 520C720 600 690 640 650 650Z', CHD) + fill('M610 420C680 400 720 440 720 520L700 500C690 450 660 430 616 436Z', CH0);
    const SEAT = 'M600 812C640 796 860 794 930 808C952 812 956 840 940 852C860 864 640 866 600 852Z';
    s += fill(SEAT, CHL) + split(SEAT, rect(600, 830, 360, 40), CH0);
    const SK = 'M590 850H950L944 960H596Z';
    s += fill(SK, CH0) + split(SK, rect(840, 840, 120, 130), CHD) + fill(rect(590, 850, 360, 8), PAL.ochre) + pat(SK, 'stripes', 'd', .1);
    s += fill('M604 960H624L620 990H608ZM920 960H940L936 990H924Z', PAL.woodDk);
    return STYLE.paint(s, 'paint');
  };
  // front plate: the chair's near arm (over the Owl's lap) + the rug's near edge + the fire irons
  E4.hearthFront = () => {
    const CH0 = mx(PAL.teal, PAL.slate, .35), CHD = dk(CH0, .2), CHL = lit(CH0, .14);
    let s = '';
    const AR = 'M560 760C600 744 900 742 940 754C976 762 984 800 960 812L956 930H904L900 820C800 822 660 824 590 820L586 930H548L544 812C530 796 536 770 560 760Z';
    s += fill(AR, CH0) + split(AR, rect(560, 790, 420, 160), CHD) + split(AR, 'M540 740H990V770C900 760 640 762 560 772Z', CHL) + pat(AR, 'lattice', 'd', .08);
    s += circ(950, 782, 26, CH0) + lune(950, 782, 26, 26, 320, 120, CHD) + circ(950, 782, 10, CHD) + fill(rect(548, 924, 410, 8), PAL.ochre);
    // fire irons on a stand by the hearth
    s += G(1850, 990, 1, 0, fill(rect(-4, -200, 8, 200), PAL.slateDk) + fill('M-30 0L0 -14L30 0Z', PAL.slateDk) + circ(0, -206, 10, PAL.ochre) + ln(-14, -180, -26, -20, PAL.slate, 5) + ln(14, -180, 24, -24, PAL.slate, 5) + fill('M16 -30L36 -30L34 -4L18 -4Z', PAL.slate));
    return STYLE.paint(s, 'paint');
  };
  E4.hearthLive = (t, o = {}) => {
    const F = E4.at.hearth.fire, fk = .85 + .15 * Math.sin(t * 7.3) * Math.sin(t * 4.1), g = o.glow === undefined ? 1 : o.glow;
    let s = glowV(F[0], F[1] - 110, 760, '#ffc47e', .36 * g * fk);
    // logs
    s += G(F[0], F[1], 1, 0, fill('M-110 -10L100 -36L110 -14L-100 12Z', PAL.woodDk) + fill('M-100 -30L110 -4L100 18L-110 -8Z', PAL.wood) + circ(104, -22, 14, PAL.woodLit) + circ(-104, -20, 13, PAL.woodLit) + circ(104, -22, 7, PAL.wood) + circ(-104, -20, 6, PAL.wood));
    // flames: layered tongues (coral, honey, gold), licking up
    const tongues = [[-70, 120, PAL.coralDk], [-30, 170, PAL.coral], [20, 190, PAL.coral], [60, 130, PAL.coralDk], [-44, 120, PAL.honey], [0, 150, PAL.honey], [40, 110, PAL.honey], [-14, 90, PAL.goldLit], [20, 80, PAL.goldLit]];
    tongues.forEach(([dx, h, c], i) => { const hh = h * (.8 + .25 * Math.sin(t * (8 + i) + i * 2)), sw = Math.sin(t * 6 + i) * 10; s += fill(`M${F[0] + dx - 30} ${F[1] - 20}Q${F[0] + dx - 36} ${f1(F[1] - 20 - hh * .5)} ${f1(F[0] + dx + sw)} ${f1(F[1] - 20 - hh)}Q${F[0] + dx + 36} ${f1(F[1] - 20 - hh * .5)} ${F[0] + dx + 30} ${F[1] - 20}Z`, c); });
    for (let i = 0; i < 8; i++) { const ph = (t * .5 + hash(i * 2.2)) % 1; s += circ(F[0] - 60 + hash(i * 5.1) * 120 + Math.sin(ph * 9 + i) * 20, F[1] - 120 - ph * 220, 2.6, PAL.goldLit, `opacity="${f2(1 - ph)}"`); }
    // candle flames on the mantel
    [[1530, 476], [1590, 456]].forEach(([cx, cy], i) => { const k = 1 + .1 * Math.sin(t * 9 + i * 3); s += circ(cx, cy - 10, 26, '#ffe2a8', 'opacity=".3"') + fill(`M${cx} ${f1(cy - 24 * k)}Q${cx + 7} ${cy - 8} ${cx} ${cy}Q${cx - 7} ${cy - 8} ${cx} ${f1(cy - 24 * k)}Z`, PAL.goldLit); });
    return s;
  };

  // ───────── 5. HAZEL'S HOME AT NIGHT (a hollow branch) ─────────
  const HZB = E4.BOX.hazel = { x: -400, y: -300, w: 2800, h: 1700 };
  E4.at.hazel = { desk: { top: 840, x0: 560, x1: 1500 }, hazel: [980, 905, 1.15], lantern: [1330, 840], coins: [[900, 842], [950, 842]], window: [520, 330, 150], jars: { x0: 1480, x1: 2160, ys: [300, 480, 660] } };
  const NIGHT = { wall: '#6e5248', wallDk: '#56403a', wallLit: '#86655a', ring: '#4d3934', floor: '#5f4639', sky: '#3c4d66', skyLow: '#56607a' };
  E4.hazelHome = () => {
    let s = fill(rect(HZB.x, HZB.y, HZB.w, HZB.h), NIGHT.wallDk);
    // the round hollow: concentric growth rings in the wood
    for (let i = 0; i < 9; i++) s += ell(1000, 500, 1500 - i * 130, 1000 - i * 90, i % 2 ? NIGHT.wall : mx(NIGHT.wall, NIGHT.wallLit, .3));
    s += pat(rect(HZB.x, HZB.y, HZB.w, HZB.h), 'stripes', 'd', .05);
    // the round window: night sky, the moon, stars, frost on the glass; a curtain tied back
    const [wx, wy, wr] = E4.at.hazel.window;
    s += circ(wx, wy, wr + 26, PAL.woodDk) + circ(wx, wy, wr + 26, 'none', `stroke="${PAL.wood}" stroke-width="6"`);
    s += clipG(`M${wx - wr} ${wy}a${wr} ${wr} 0 1 0 ${2 * wr} 0a${wr} ${wr} 0 1 0 ${-2 * wr} 0Z`, `<defs>${lgrad('e4HzSky', [[0, NIGHT.sky], [1, NIGHT.skyLow]])}</defs>` + fill(rect(wx - wr, wy - wr, 2 * wr, 2 * wr), 'url(#e4HzSky)') + circ(wx + 50, wy - 50, 60, '#f6efd8', 'opacity=".16"') + circ(wx + 50, wy - 50, 34, '#f8f0d6') + circ(wx + 64, wy - 60, 30, NIGHT.sky) + [[-80, -60], [-40, -100], [-90, 20], [10, 30], [60, 60], [-30, -20], [90, 10]].map(([dx, dy], i) => star4(wx + dx, wy + dy, i % 3 ? 4 : 7, '#f8f0d6', .9)).join('') + frostTreeV(wx - 60, wy + wr, .5, 11, '#4a5468') + fill(`M${wx - wr} ${wy + wr - 40}Q${wx} ${wy + wr - 70} ${wx + wr} ${wy + wr - 30}V${wy + wr}H${wx - wr}Z`, '#cdd6de') + fill(`M${wx - wr} ${wy - wr}h70l-70 70Z`, FROST, 'opacity=".4"'));
    s += strokeP(`M${wx - wr} ${wy}H${wx + wr}M${wx} ${wy - wr}V${wy + wr}`, PAL.woodDk, 8);
    s += fill(`M${wx - wr - 60} ${wy - wr - 30}Q${wx - wr - 20} ${wy} ${wx - wr - 40} ${wy + wr + 60}L${wx - wr - 90} ${wy + wr + 60}Q${wx - wr - 70} ${wy} ${wx - wr - 100} ${wy - wr - 30}Z`, mx(PAL.plum, NIGHT.wall, .3)) + fill(`M${wx - wr - 64} ${wy + 30}h30v14h-30Z`, PAL.ochreDk);
    // a little bed nook under the window: a moss mattress and a leaf quilt, a pillow
    s += fill('M120 760Q520 740 900 760V900H120Z', NIGHT.ring) + fill('M150 760Q520 744 880 762L880 800Q520 790 150 800Z', mx(PAL.moss, NIGHT.wall, .4));
    s += fill('M180 770Q300 740 420 772L410 800Q300 790 190 800Z', mx(PAL.milk, NIGHT.wall, .3)) + fill('M420 780Q640 760 860 782L860 830Q640 820 420 832Z', mx(PAL.coral, NIGHT.wall, .35)) + pat('M420 780Q640 760 860 782L860 830Q640 820 420 832Z', 'leaves', 'l', .12);
    // the jar shelves: colour-coded rows, each jar labelled
    const J = E4.at.hazel.jars, groups = [PAL.coral, PAL.ochre, PAL.sage, PAL.teal, PAL.plumLit];
    J.ys.forEach((y, row) => {
      s += fill(rect(J.x0 - 20, y, J.x1 - J.x0 + 40, 18), PAL.wood) + fill(rect(J.x0 - 20, y, J.x1 - J.x0 + 40, 5), PAL.woodLit) + fill(rect(J.x0 - 20, y + 18, J.x1 - J.x0 + 40, 10), PAL.ink, 'opacity=".2"');
      for (let i = 0; i < 8; i++) {
        const c = mx(groups[Math.floor(i / 2 + row * 1.5) % 5], NIGHT.wall, .22), jx = J.x0 + 30 + i * 84, h = 92 + (i % 2) * 14;
        s += fill(`M${jx - 30} ${y}V${y - h + 10}Q${jx - 30} ${y - h} ${jx - 20} ${y - h}H${jx + 20}Q${jx + 30} ${y - h} ${jx + 30} ${y - h + 10}V${y}Z`, mx('#c9d6d4', NIGHT.wall, .3)) + fill(rect(jx - 26, y - h * .75, 52, h * .75 - 2), c) + fill(rect(jx + 6, y - h * .75, 20, h * .75 - 2), dk(c, .14));
        s += fill(rect(jx - 24, y - h - 10, 48, 14), mx(PAL.wood, NIGHT.wall, .2)) + fill(rect(jx - 18, y - h * .5, 36, 22), mx(PAL.milk, NIGHT.wall, .25)) + fill(rect(jx - 12, y - h * .5 + 8, 24, 3), mx(PAL.inkSoft, NIGHT.wall, .2));
      }
    });
    // the floor and a striped rug
    s += fill(rect(HZB.x, 1000, HZB.w, 400), NIGHT.floor) + pat(rect(HZB.x, 1000, HZB.w, 400), 'hstripes', 'd', .12);
    s += ell(1000, 1160, 640, 90, mx(PAL.teal, NIGHT.wall, .4)) + ell(1000, 1160, 560, 74, mx(PAL.ochre, NIGHT.wall, .4)) + ell(1000, 1160, 470, 60, mx(PAL.coral, NIGHT.wall, .4));
    return STYLE.paint(s, 'paint');
  };
  E4.hazelDesk = () => {
    const D = E4.at.hazel.desk, c = mx(PAL.wood, NIGHT.wall, .25);
    let s = fill(rect(D.x0 - 20, D.top, D.x1 - D.x0 + 40, 26), lit(c, .12)) + fill(rect(D.x0 - 20, D.top, D.x1 - D.x0 + 40, 7), lit(c, .26));
    s += fill(rect(D.x0, D.top + 26, D.x1 - D.x0, 300), c) + fill(rect(D.x1 - 220, D.top + 26, 220, 300), dk(c, .14)) + pat(rect(D.x0, D.top + 26, D.x1 - D.x0, 300), 'stripes', 'd', .08);
    [[D.x0 + 60, 'L'], [D.x1 - 300, 'R']].forEach(([x]) => { s += fill(rect(x, D.top + 60, 220, 90), dk(c, .1)) + fill(rect(x + 6, D.top + 66, 208, 78), c) + circ(x + 110, D.top + 105, 9, PAL.ochre); });
    // on the desk: a tidy stack of papers, a pencil cup, an inkwell; the lantern body (its flame is live)
    s += fill(rect(620, D.top - 18, 150, 18), mx(PAL.milk, NIGHT.wall, .15)) + fill(rect(626, D.top - 26, 140, 8), mx(PAL.paper2, NIGHT.wall, .15)) + fill(rect(632, D.top - 32, 130, 6), mx(PAL.milk, NIGHT.wall, .15));
    s += G(1460, D.top, 1, 0, fill('M-22 0L-26 -60H26L22 0Z', mx(PAL.teal, NIGHT.wall, .25)) + ln(-10, -60, -18, -100, PAL.ochre, 5) + ln(4, -60, 8, -96, PAL.coral, 5) + ln(14, -60, 22, -90, PAL.sage, 5));
    const [lx, ly] = E4.at.hazel.lantern;
    s += G(lx, ly, 1, 0, fill(rect(-40, -10, 80, 10), PAL.slateDk) + fill('M-34 -10V-110H34V-10Z', 'none', `stroke="${PAL.slateDk}" stroke-width="7"`) + fill('M-30 -14V-106H30V-14Z', '#f4d79a', 'opacity=".35"') + fill('M-44 -110L0 -150L44 -110Z', PAL.slateDk) + strokeP('M-14 -150Q0 -176 14 -150', PAL.slateDk, 5));
    return STYLE.paint(s, 'paint');
  };
  E4.hazelLive = (t, o = {}) => {
    const [lx, ly] = E4.at.hazel.lantern, k = o.lantern === undefined ? 1 : o.lantern, fk = .9 + .1 * Math.sin(t * 8.1) * Math.sin(t * 5.3);
    let s = glowV(lx, ly - 60, 760, '#ffd08a', .42 * k * fk);
    s += fill(`M${lx} ${f1(ly - 92 * fk)}Q${lx + 12} ${ly - 60} ${lx} ${ly - 40}Q${lx - 12} ${ly - 60} ${lx} ${f1(ly - 92 * fk)}Z`, PAL.goldLit, `opacity="${f2(k)}"`) + fill(`M${lx} ${f1(ly - 76 * fk)}Q${lx + 6} ${ly - 58} ${lx} ${ly - 46}Q${lx - 6} ${ly - 58} ${lx} ${f1(ly - 76 * fk)}Z`, PAL.milk, `opacity="${f2(k)}"`);
    const [wx, wy] = E4.at.hazel.window;
    for (let i = 0; i < 5; i++) { const kk = Math.max(0, Math.sin(t * 1.6 + i * 2.2)); if (kk > .5) s += star4(wx - 100 + hash(i * 3.1) * 200, wy - 110 + hash(i * 5.3) * 120, 3 + 5 * kk, '#f8f0d6', kk); }
    return s;
  };

  // ───────── 6. THE NEST BY MOONLIGHT (end shot) ─────────
  E4.at.nest = { nest: [960, 720], sammy: [960, 770], moon: [1560, 330] };
  const nightM = [.42, .48, .7, .02, .03, .09];
  E4.nestNight = (part) => {
    const id = uid('e4Nt');
    const E3 = SETS.e3;
    if (part === 'front') return E3 && E3.nestFront ? `<defs>${gradeF(id, nightM)}</defs><g filter="url(#${id})">${E3.nestFront({ frost: 0 })}</g>` : '';
    let s = `<defs>${gradeF(id, nightM)}</defs>`;
    if (E3 && E3.nestBack) s += `<g filter="url(#${id})">${E3.nestBack({ frost: 0 })}</g>`;
    else s += fill(rect(-200, -200, 2320, 1480), '#3c4d66');
    const [mx0, my0] = E4.at.nest.moon;
    s += circ(mx0, my0, 300, '#e9ecdc', 'opacity=".12"') + circ(mx0, my0, 150, '#f1f0de', 'opacity=".2"') + circ(mx0, my0, 76, '#f8f2dc') + lune(mx0, my0, 76, 76, 300, 120, '#e8e0c4') + circ(mx0 - 20, my0 - 12, 10, '#ebe3c8') + circ(mx0 + 18, my0 + 20, 7, '#ebe3c8');
    const r = RR(88);
    for (let i = 0; i < 40; i++) { const x = -150 + r() * 2200, y = -150 + r() * 560; if (Math.hypot(x - mx0, y - my0) < 160) continue; s += star4(x, y, 3 + r() * 5, '#f8f2dc', .6 + r() * .4); }
    return s;
  };
  E4.nestNightLive = (t, o = {}) => {
    const [mx0, my0] = E4.at.nest.moon;
    let s = `<g opacity=".07">` + [0, 1, 2].map(i => fill(`M${mx0} ${my0}L${f1(700 + i * 160)} 1280L${f1(860 + i * 160)} 1280Z`, '#f4f0dc')).join('') + `</g>`;
    for (let i = 0; i < 12; i++) { const kk = Math.max(0, Math.sin(t * 1.2 + i * 2.6)); if (kk > .6) s += star4(-100 + hash(i * 4.4) * 2100, -120 + hash(i * 7.7) * 500, 4 + 6 * kk, '#fbf5e0', kk); }
    return s;
  };

  // ═════════════════════════════ RING WINDOW: Bread from Heaven (no figures) ═════════════════════════════
  // plates 1920×1080 at k2.0. Dawn-gold desert, goat-hair tents, the white manna "like coriander seed".
  const FKk = () => RW.FK;
  const SAND = { hi: '#f4dfb3', mid: '#e9cd98', lo: '#ddb981', deep: '#cfa66c', rip: '#f7e6c2' };
  const HAZE4 = '#f3e0c2', far4 = (c, k) => mx(c, HAZE4, k);
  const flipX = (x, inner) => `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${inner}</g>`;
  // tents are FK.tent (opening on the left, spans -300..960 ×k, ≈460k tall); o.flip mirrors one about its own middle
  const tentAt = (x, y, k, flip, op) => { const t = FKk().tent(x, y, k); const s = flip ? flipX(x + 330 * k, t) : t; return op !== undefined && op < 1 ? `<g opacity="${f2(op)}">${s}</g>` : s; };
  // manna on the sand: tiny white rounds with a warm shade, scattered densely (seeded)
  function mannaField(x0, x1, y0, y1, n, seed, r0 = 2, r1 = 5) {
    const r = RR(seed); let s = '', hl = '';
    for (let i = 0; i < n; i++) { const y = y0 + Math.pow(r(), .8) * (y1 - y0), u = (y - y0) / (y1 - y0), x = x0 + r() * (x1 - x0), rr = (r0 + r() * (r1 - r0)) * (.45 + u * .8); s += `M${f1(x - rr)} ${f1(y)}a${f1(rr)} ${f1(rr * .7)} 0 1 0 ${f1(2 * rr)} 0a${f1(rr)} ${f1(rr * .7)} 0 1 0 ${f1(-2 * rr)} 0Z`; if (i % 7 === 0) hl += star4(x - rr * .3, y - rr * .5, rr * 1.6, PAL.milk, .9); }
    return fill(s, '#fbf6ea') + hl;
  }
  // a heap of manna flakes (dome) with seed texture: base width w, height h, base centre (x,y)
  function mannaHeap(x, y, w, h, seed) {
    if (h <= .5) return '';
    const d = `M${f1(x - w / 2)} ${f1(y)}C${f1(x - w * .42)} ${f1(y - h * 1.2)} ${f1(x + w * .42)} ${f1(y - h * 1.2)} ${f1(x + w / 2)} ${f1(y)}Z`;
    let s = fill(d, '#f8f1e2') + split(d, `M${f1(x + w * .05)} ${f1(y - h * 2)}H${f1(x + w)}V${f1(y + 4)}H${f1(x + w * .05)}Z`, '#e9dcc3') + pat(d, 'seeds', 'd', .12);
    const r = RR(seed); for (let i = 0; i < 4; i++) s += star4(x + (r() - .6) * w * .6, y - h * (.3 + r() * .5), 3 + r() * 4, PAL.milk, .9);
    return s;
  }
  function duneBands(yH, seed) {
    let s = '';
    const bands = [[yH - 40, far4('#e6c79a', .62), 70], [yH - 18, far4('#e2c08e', .5), 50], [yH, far4(SAND.lo, .42), 36]];
    bands.forEach(([y, c, a], i) => { let d = `M-40 ${y + 60}`; for (let x = -40; x <= 1960; x += 240) d += `Q${x + 120} ${f1(y - a * (.6 + .4 * Math.sin(x * .01 + seed + i)))} ${x + 240} ${f1(y + (i % 2 ? 6 : -4))}`; d += 'V1100H-40Z'; s += fill(d, c); });
    return s;
  }
  function dawnSky(id, sun, yH) {
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7cdb9"/><stop offset=".45" stop-color="#f2d9bc"/><stop offset=".8" stop-color="#f8e3bf"/><stop offset="1" stop-color="#fbeac8"/></linearGradient></defs>`;
    s += `<rect width="1920" height="${yH + 60}" fill="url(#${id})"/>`;
    // stained-glass light: panes radiating from the sun, alternating warm tones, with cream seams between them
    const [sx, sy] = sun; let panes = '', seams = '';
    for (let i = 0; i < 18; i++) { const a0 = Math.PI + i / 18 * Math.PI, a1 = a0 + Math.PI / 18, L = 2600; panes += `<path d="M${sx} ${sy}L${f1(sx + Math.cos(a0) * L)} ${f1(sy + Math.sin(a0) * L)}L${f1(sx + Math.cos(a1) * L)} ${f1(sy + Math.sin(a1) * L)}Z" fill="${['#fbe8c8', '#f1d3b4', '#f6ddbd'][i % 3]}" opacity=".5"/>`; seams += `M${sx} ${sy}L${f1(sx + Math.cos(a0) * L)} ${f1(sy + Math.sin(a0) * L)}`; }
    s += panes + strokeP(seams, '#fcf3e2', 5, 'opacity=".55"');
    for (let i = 0; i < 4; i++) s += circ(sx, sy, 160 + i * 150, '#fcf3e2', `opacity="${f2(.2 - i * .04)}" fill-opacity=".0" stroke="#fcf3e2" stroke-width="3"`);
    s += circ(sx, sy, 420, '#fff2d6', 'opacity=".35"') + circ(sx, sy, 230, '#fff4dc', 'opacity=".5"') + circ(sx, sy, 110, PAL.honeyLit) + circ(sx, sy, 92, '#fbe7b0');
    const rw = RR(31); for (let i = 0; i < 7; i++) s += fill(rect(-40, 40 + i * 70 + rw() * 30, 2000, 18 + rw() * 22), i % 2 ? '#fff6e6' : '#dcc0a6', `opacity="${f2(.05 + rw() * .05)}"`);
    s += GEO.cloud(420, 170, .9, { col: '#f7e4d2', shade: '#e6cdb8' }) + GEO.cloud(1660, 120, .62, { col: '#f9e9d6', shade: '#e9d2bc' });
    return s;
  }
  const inTents = (x, y, list) => list.some(([tx, ty, k]) => x > tx - 300 * k && x < tx + 960 * k && y > ty - 470 * k && y < ty + 4);
  const FOCUS4 = RW.FOCUS4 = { camp: [1120, 640], flap: [1470, 700], basket: [1180, 640], bowls: [960, 960], hem: [958, 792], peg: [1112, 332], barrel: [760, 600], bowl: [1250, 760] };

  // ───────── 1. THE CAMP AT DAWN: empty tents to the horizon, flaps lifting, the sand glittering with manna ─────────
  const CAMP = { yH: 600, sun: [1120, 600], near: [[1370, 900, .56, false], [130, 860, .46, true]], mid: [[430, 730, .24, false], [1010, 720, .22, true], [1700, 740, .26, false], [760, 690, .16, false], [1340, 680, .15, true]] };
  RW.e4Camp = () => {
    let s = `<defs>${FKk().vigDef('#7a4a26', .28)}</defs>`;
    s += STYLE.paint(dawnSky('e4CmSky', CAMP.sun, CAMP.yH), 'soft');
    let land = duneBands(CAMP.yH, 2);
    // far rows of tents (hazed, small), then the ground
    const r = RR(77);
    for (let i = 0; i < 24; i++) { const x = -60 + i * 84 + r() * 30; if (Math.abs(x - CAMP.sun[0]) < 70) continue; land += tentAt(x, 618 + r() * 8, .06 + r() * .02, r() < .5, .55); }
    for (let i = 0; i < 14; i++) { const x = -80 + i * 150 + r() * 50; land += tentAt(x, 650 + r() * 10, .1 + r() * .03, r() < .5, .7); }
    const gD = 'M-40 640C400 628 900 634 1300 640C1600 644 1800 640 1960 636V1100H-40Z';
    land += fill(gD, SAND.mid) + split(gD, 'M-40 820C500 800 1200 810 1960 840V1100H-40Z', SAND.lo) + pat(gD, 'dots', 'd', .04);
    // wind ripples in the sand, lit on the sun side
    let rip = ''; for (let i = 0; i < 26; i++) { const y = 680 + i * 16 + (i * i) * .5, x0 = (i * 173) % 900 - 100; rip += `M${x0} ${f1(y)}q120 -${f1(6 + i * .4)} 240 0t240 0`; rip += `M${x0 + 1000} ${f1(y + 6)}q120 -${f1(6 + i * .4)} 240 0t240 0`; }
    land += strokeP(rip, SAND.rip, 3, 'opacity=".6" stroke-linecap="round"') + strokeP(rip, SAND.deep, 2, 'transform="translate(0 4)" opacity=".35" stroke-linecap="round"');
    // the sunlit path between the tents, toward the sun
    land += fill('M900 1100C980 900 1060 720 1110 640H1134C1180 720 1300 900 1460 1100Z', SAND.hi, 'opacity=".75"');
    s += STYLE.paint(land, 'paint');
    // mid and near tents with their shadows (sun low ahead: shadows fall toward the viewer)
    let fig = mannaField(-40, 1960, 660, 760, 260, 5, 1, 2.6) + mannaField(-40, 1960, 760, 1080, 520, 6, 2.2, 5.5);
    CAMP.mid.forEach(([x, y, k, fl]) => { fig += fill(`M${f1(x - 200 * k)} ${y}L${f1(x + 900 * k)} ${y}L${f1(x + 1000 * k)} ${f1(y + 90 * k)}L${f1(x - 300 * k)} ${f1(y + 90 * k)}Z`, SAND.deep, 'opacity=".35"') + tentAt(x, y, k, fl); });
    CAMP.near.forEach(([x, y, k, fl]) => { fig += fill(`M${f1(x - 200 * k)} ${y}L${f1(x + 900 * k)} ${y}L${f1(x + 1000 * k)} ${f1(y + 110 * k)}L${f1(x - 300 * k)} ${f1(y + 110 * k)}Z`, SAND.deep, 'opacity=".4"') + tentAt(x, y, k, fl); });
    // water jars and folded rugs by the near tents; a resting sheep
    fig += G(1250, 930, 1.1, 0, fill('M-20 0C-30 -40 -24 -80 0 -90C24 -80 30 -40 20 0Z', PAL.coralLit) + split('M-20 0C-30 -40 -24 -80 0 -90C24 -80 30 -40 20 0Z', rect(4, -100, 40, 110), PAL.coral) + fill(rect(-12, -100, 24, 12), PAL.coralDk));
    fig += FKk().sheep(560, 920, 1.1, { lying: true, c: '#efe4cf' }) + FKk().shadow(560, 920, 60);
    s += STYLE.paint(fig, 'soft');
    s += FKk().paperOver(.9);
    return s;
  };
  // Live: the flaps of the near tents lift in the breeze (o.flap 0..1 scales the lift), the manna glitters, the light breathes
  function tentFlap(x, y, k, flip, lift, t, ph) {
    const sway = Math.sin(t * 1.6 + ph) * .5 + .5, h = lerp(290, 120, clamp(lift * (.55 + .45 * sway)));
    const top = 'M-100 -303C-40 -314 60 -320 200 -320', bx = Math.sin(t * 1.3 + ph) * 18 * lift;
    const d = `${top}L${f1(196 + bx)} ${f1(-320 + h)}C${f1(120 + bx)} ${f1(-320 + h + 16)} ${f1(0 + bx)} ${f1(-304 + h - 20)} ${f1(-96 + bx * .6)} ${f1(-303 + h * .92)}Z`;
    let g = fill(d, '#4a3a33') + pat(d, 'hstripes', 'd', .3) + split(d, `M${f1(60 + bx)} -330H260V40H${f1(60 + bx)}Z`, '#3a2c27') + fill(`M${f1(-96 + bx * .6)} ${f1(-303 + h * .92)}C${f1(0 + bx)} ${f1(-304 + h - 20)} ${f1(120 + bx)} ${f1(-320 + h + 16)} ${f1(196 + bx)} ${f1(-320 + h)}L${f1(196 + bx)} ${f1(-306 + h)}C${f1(120 + bx)} ${f1(-306 + h + 16)} ${f1(0 + bx)} ${f1(-290 + h - 20)} ${f1(-96 + bx * .6)} ${f1(-289 + h * .92)}Z`, PAL.coralDk);
    g += strokeP(top, PAL.wood, 6);
    const inner = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${g}</g>`;
    return flip ? flipX(x + 330 * k, inner) : inner;
  }
  RW.e4CampLive = (t, o = {}) => {
    const lift = o.flap === undefined ? 1 : o.flap, [sx, sy] = CAMP.sun;
    let s = circ(sx, sy, 300 + 20 * Math.sin(t * .7), '#fff1d4', 'opacity=".16"');
    CAMP.near.forEach(([x, y, k, fl], i) => { s += tentFlap(x, y, k, fl, lift, t, i * 2.1); });
    CAMP.mid.slice(0, 3).forEach(([x, y, k, fl], i) => { s += tentFlap(x, y, k, fl, lift * .8, t, 1 + i * 1.7); });
    const g = o.glitter === undefined ? 1 : o.glitter;
    for (let i = 0; i < 40; i++) { const kk = Math.max(0, Math.sin(t * 2.1 + i * 2.7)); if (kk > .45) { const y = 680 + Math.pow(hash(i * 5.3), .7) * 390, x = hash(i * 3.9) * 1920, sz = (3 + 9 * kk) * (.4 + (y - 680) / 390); if (!inTents(x, y, CAMP.near.concat(CAMP.mid))) s += star4(x, y, sz, PAL.milk, kk * g); } }
    for (let i = 0; i < 12; i++) { const sp = 16 + hash(i) * 24, x = ((hash(i * 3.1) * 2100 + t * sp) % 2100) - 90, y = 700 + hash(i * 7.7) * 340 + Math.sin(t * .8 + i) * 12; s += circ(x, y, 1.6 + hash(i * 1.3) * 2.6, '#fff6e0', `opacity="${f2(.25 + .14 * Math.sin(t + i))}"`); }
    return s;
  };

  // ───────── 2. GATHERING: baskets big and small fill with flakes; a row of measuring bowls, each just to the brim ─────────
  const GATH = { yH: 380, sun: [1500, 380], baskets: [[760, 720, 1.6], [1180, 800, 2.4], [1560, 730, 1.15], [1770, 660, .8], [420, 650, .9]], bowls: [560, 760, 960, 1160, 1360], bowlY: 990 };
  RW.e4Gather = () => {
    let s = `<defs>${FKk().vigDef('#7a4a26', .3)}</defs>`;
    s += STYLE.paint(dawnSky('e4GtSky', GATH.sun, GATH.yH), 'soft');
    let land = duneBands(GATH.yH, 5);
    const r = RR(12);
    for (let i = 0; i < 12; i++) { const x = 600 + i * 120 + r() * 40; land += tentAt(x, 398 + r() * 8, .1 + r() * .03, r() < .5, .65); }
    const gD = 'M-40 420C500 410 1100 414 1960 424V1100H-40Z';
    land += fill(gD, SAND.mid) + split(gD, 'M-40 760C600 740 1300 750 1960 780V1100H-40Z', SAND.lo) + pat(gD, 'dots', 'd', .04);
    let rip = ''; for (let i = 0; i < 24; i++) { const y = 440 + i * 24 + i * i * .4, x0 = (i * 211) % 700 - 200; rip += `M${x0} ${f1(y)}q140 -${f1(6 + i * .5)} 280 0t280 0t280 0`; rip += `M${x0 + 1100} ${f1(y + 8)}q140 -${f1(6 + i * .5)} 280 0t280 0`; }
    land += strokeP(rip, SAND.rip, 3.4, 'opacity=".55" stroke-linecap="round"') + strokeP(rip, SAND.deep, 2.2, 'transform="translate(0 5)" opacity=".3" stroke-linecap="round"');
    s += STYLE.paint(land, 'paint');
    // manna everywhere on the ground, then the near tent on the left (its corner and guy ropes) and a tent further right
    let fig = mannaField(-40, 1960, 430, 620, 300, 21, 1.2, 3) + mannaField(-40, 1960, 600, 1080, 700, 22, 2.4, 6.5);
    fig += tentAt(-220, 760, .86, true) + tentAt(1500, 470, .3, false);
    // the baskets (empty; the Live layer heaps the flakes), each with its shadow
    GATH.baskets.forEach(([x, y, k]) => { fig += FKk().shadow(x, y, 70 * k) + FKk().basket(x, y, k, { full: false }) + G(x, y, k, 0, fill('M-58 -70C-50 -80 50 -80 58 -70C50 -62 -50 -62 -58 -70Z', '#5e4230')); });
    // a woven mat in front, with the row of five clay measuring bowls (each identical: every one just right)
    fig += fill('M380 1040L460 930H1460L1540 1040Z', mx(PAL.coral, SAND.mid, .35)) + pat('M380 1040L460 930H1460L1540 1040Z', 'weave', 'd', .16) + fill('M380 1040L460 930H470L392 1040Z', PAL.coralDk, 'opacity=".5"') + fill(rect(380, 1040, 1160, 14), mx(PAL.coralDk, SAND.lo, .3));
    GATH.bowls.forEach((x, i) => {
      const y = GATH.bowlY, bd = `M${x - 82} ${y - 50}C${x - 80} ${y + 8} ${x - 40} ${y + 24} ${x} ${y + 24}C${x + 40} ${y + 24} ${x + 80} ${y + 8} ${x + 82} ${y - 50}Z`;
      fig += ell(x + 20, y + 24, 92, 12, '#8a5a36', 'opacity=".25"') + fill(bd, PAL.coral) + split(bd, rect(x + 14, y - 60, 90, 90), PAL.coralDk) + split(bd, rect(x - 90, y - 60, 24, 90), PAL.coralLit);
      fig += fill(`M${x - 70} ${y - 22}C${x - 30} ${y - 12} ${x + 30} ${y - 12} ${x + 70} ${y - 22}L${x + 66} ${y - 14}C${x + 30} ${y - 4} ${x - 30} ${y - 4} ${x - 66} ${y - 14}Z`, PAL.ochre);
      fig += ell(x, y - 50, 82, 17, PAL.coralDk) + ell(x, y - 48, 72, 13, '#6f3f2f');
    });
    s += STYLE.paint(fig, 'soft');
    s += FKk().paperOver(.9);
    return s;
  };
  // Live: o.fill 0..1 heaps the baskets (big baskets, big heaps; small, small), o.bowls 0..1 fills the bowls one by one to the brim,
  // o.sweep 0..1 carries the golden light across (default: a slow loop), o.fall (default true while fill < 1) drifts flakes down.
  RW.e4GatherLive = (t, o = {}) => {
    const fl = o.fill === undefined ? 1 : clamp(o.fill), bw = o.bowls === undefined ? 1 : clamp(o.bowls);
    let s = '';
    GATH.baskets.forEach(([x, y, k], i) => {
      const p = clamp(fl * 1.25 - i * .06);
      s += G(x, y, k, 0, mannaHeap(0, -68, 112, 34 * Ease.out(p), 40 + i) + fill('M-62 -74C-20 -64 20 -64 62 -74L62 -62C20 -52 -20 -52 -62 -62Z', PAL.wood) + fill('M-62 -74C-20 -64 20 -64 62 -74L62 -70C20 -60 -20 -60 -62 -70Z', PAL.woodLit));
    });
    if ((o.fall === undefined ? fl < 1 : o.fall)) {
      for (let i = 0; i < 46; i++) { const b = GATH.baskets[i % 5], ph = (t * .32 + hash(i * 1.7)) % 1, x = b[0] + (hash(i * 4.1) - .5) * 180 * b[2] + Math.sin(t * 2 + i) * 14, y = lerp(-20, b[1] - 80 * b[2], ph); s += ell(x, y, 3.2, 2.2, '#fbf6ea', `opacity="${f2(Math.sin(ph * Math.PI) * .95)}"`) + (i % 4 === 0 ? star4(x, y, 7, PAL.milk, Math.sin(ph * Math.PI) * .8) : ''); }
    }
    GATH.bowls.forEach((x, i) => {
      const p = clamp(bw * 5 - i), y = GATH.bowlY;
      if (p <= 0) return;
      const lv = lerp(y - 20, y - 50, Ease.out(p)), rx = lerp(50, 72, p), ry = lerp(9, 13, p);
      s += ell(x, lv, rx, ry, '#f8f1e2') + ell(x + rx * .25, lv + 2, rx * .6, ry * .6, '#ebe0cb') + pat(`M${f1(x - rx)} ${f1(lv)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`, 'seeds', 'd', .14);
      if (p >= 1) { const tw = Math.max(0, Math.sin(t * 3 + i * 1.3)); s += star4(x - 30, lv - 8, 6 + 10 * tw, PAL.milk, .5 + .5 * tw); }
    });
    const sw = o.sweep === undefined ? (t * .12) % 1.3 : o.sweep, gx = lerp(-700, 2400, sw);
    s += `<path d="M${f1(gx)} 380L${f1(gx + 420)} 380L${f1(gx + 60)} 1080L${f1(gx - 360)} 1080Z" fill="#fff0c8" opacity=".22"/><path d="M${f1(gx + 110)} 380L${f1(gx + 260)} 380L${f1(gx - 100)} 1080L${f1(gx - 250)} 1080Z" fill="#fff6dc" opacity=".25"/>`;
    for (let i = 0; i < 30; i++) { const kk = Math.max(0, Math.sin(t * 2.3 + i * 2.9)); if (kk > .5) { const y = 470 + Math.pow(hash(i * 6.1), .7) * 600, x = hash(i * 2.3) * 1920; if (!inTents(x, y, [[-220, 760, .86], [1500, 470, .3]])) s += star4(x, y, (3 + 8 * kk) * (.5 + (y - 470) / 600), PAL.milk, kk); } }
    return s;
  };

  // ───────── 3. THE ROBE ON THE TENT PEG: still whole after forty years; a desert sparrow hops on beside it ─────────
  const ROBE = { pole: 900, peg: { x0: 900, x1: 1130, y: 340 }, hang: [958, 352], sandals: [1064, 350], floor: 930 };
  RW.e4Robe = () => {
    let s = `<defs>${FKk().vigDef('#5a3a26', .34)}</defs>`;
    // the view out of the tent's opening (right): dunes at golden hour and far tents
    let out = dawnSky('e4RbSky', [1620, 560], 560) + duneBands(560, 9);
    const r = RR(50);
    for (let i = 0; i < 8; i++) out += tentAt(1200 + i * 100 + r() * 30, 580 + r() * 6, .08 + r() * .03, r() < .5, .6);
    out += fill('M1100 600C1400 590 1700 596 1960 600V1100H1100Z', SAND.mid) + mannaField(1100, 1960, 610, 940, 220, 51, 1.4, 4);
    s += STYLE.paint(out, 'soft');
    // the tent's inside: dark goat-hair walls striped in the weave, the roof slope above, the opening's edge with a tied-back flap
    let tin = '';
    const wall = 'M-40 -40H1240C1210 200 1180 500 1170 940H-40Z';
    tin += fill(wall, '#4d3c34') + pat(wall, 'hstripes', 'd', .28) + split(wall, 'M-40 -40H1240V120C800 150 300 140 -40 160Z', '#3c2e28');
    tin += fill('M-40 160C300 140 800 150 1240 120L1234 150C800 180 300 170 -40 190Z', '#5e4a40') + strokeP('M-40 176C300 156 800 166 1236 136', PAL.wood, 5);
    for (let i = 0; i < 5; i++) { const x = 60 + i * 230; tin += fill(`M${x} 190L${x + 40} 190L${x + 30} 940L${x + 10} 940Z`, '#433530', 'opacity=".55"'); }
    tin += fill('M1170 940C1180 500 1210 200 1240 -40H1320C1270 240 1250 560 1250 940Z', '#3a2c27') + fill('M1250 940C1250 560 1270 240 1320 -40H1340C1296 240 1276 560 1276 940Z', '#5e4a40');
    tin += fill('M1236 120C1300 240 1320 400 1290 560C1270 600 1240 600 1232 560C1250 420 1240 260 1200 150Z', '#4d3c34') + pat('M1236 120C1300 240 1320 400 1290 560C1270 600 1240 600 1232 560C1250 420 1240 260 1200 150Z', 'hstripes', 'd', .3) + strokeP('M1216 420Q1270 440 1300 420', PAL.ochre, 7);
    // a warm wedge of daylight falls in through the opening onto the floor and the pole
    tin += fill('M1250 160L1250 940L560 940Z', '#f6d9a4', 'opacity=".14"');
    // the floor: sand and a long striped rug; a water jar and a rolled sleeping mat by the wall
    tin += fill(rect(-40, 930, 1300, 170), SAND.lo) + fill('M-40 960L1180 950L1240 1100H-40Z', mx(PAL.coralDk, '#4d3c34', .25));
    [[972, PAL.ochre], [1000, PAL.milk], [1030, PAL.teal], [1060, PAL.ochre]].forEach(([y, c]) => { tin += fill(`M-40 ${y}L1200 ${y - 8}L1204 ${y + 6}L-40 ${y + 14}Z`, mx(c, '#4d3c34', .3)); });
    tin += G(260, 950, 1.5, 0, fill('M-30 0C-44 -60 -36 -110 0 -124C36 -110 44 -60 30 0Z', PAL.coralLit) + split('M-30 0C-44 -60 -36 -110 0 -124C36 -110 44 -60 30 0Z', rect(6, -130, 50, 140), PAL.coral) + fill(rect(-16, -138, 32, 16), PAL.coralDk) + fill('M-34 -70C-10 -62 10 -62 34 -70L34 -62C10 -54 -10 -54 -34 -62Z', PAL.ochre));
    tin += G(520, 948, 1, 0, ell(0, -40, 150, 40, mx(PAL.sage, '#4d3c34', .3)) + ell(-130, -40, 22, 40, mx(PAL.sageDk, '#4d3c34', .3)) + strokeP('M-60 -78V-2M40 -78V-2', PAL.ochreDk, 6));
    // THE TENT POLE (x 900) and its PEG (out to the right at y 340): smooth old wood, a cord lashing
    const P = ROBE.pole;
    tin += fill(`M${P - 22} 940L${P - 18} -40H${P + 18}L${P + 22} 940Z`, PAL.wood) + fill(`M${P + 4} 940L${P + 6} -40H${P + 18}L${P + 22} 940Z`, PAL.woodDk) + fill(`M${P - 22} 940L${P - 18} -40H${P - 10}L${P - 12} 940Z`, PAL.woodLit);
    const PG = ROBE.peg, pegD = `M${PG.x0} ${PG.y - 12}L${PG.x1} ${PG.y - 24}Q${PG.x1 + 14} ${PG.y - 18} ${PG.x1} ${PG.y - 8}L${PG.x0} ${PG.y + 10}Z`;
    tin += fill(pegD, PAL.woodLit) + split(pegD, `M${PG.x0} ${PG.y - 6}L${PG.x1 + 20} ${PG.y - 18}V${PG.y + 20}H${PG.x0}Z`, PAL.wood) + circ(PG.x1 + 2, PG.y - 16, 8, PAL.wood);
    tin += strokeP(`M${P - 20} ${PG.y - 30}l40 14M${P - 20} ${PG.y - 16}l40 14M${P - 20} ${PG.y - 2}l40 14`, PAL.ochreDk, 6, 'stroke-linecap="round"');
    tin += fill(`M${P - 22} 930L${P + 60} 940H${P - 80}Z`, '#3a2c27', 'opacity=".4"');
    s += STYLE.paint(tin, 'paint');
    s += FKk().paperOver(.9);
    return s;
  };
  // the small woven robe: a child's tunic with banded weave, short sleeves, a neck loop over the peg, an unfrayed hem (origin = peg point)
  function robeV(t, glint) {
    const C = '#e7d6b4', CD = '#d2bd96', CL = '#f3e6ca';
    const body = 'M-96 40C-110 60 -124 90 -150 110L-178 96C-164 60 -136 28 -104 14C-70 2 -30 0 0 10C30 0 70 2 104 14C136 28 164 60 178 96L150 110C124 90 110 60 96 40C104 160 112 300 126 430C60 444 -60 444 -126 430C-112 300 -104 160 -96 40Z';
    let g = fill(body, C) + split(body, 'M20 0H200V460H20Z', CD) + split(body, 'M-200 0H-84V460H-200Z', CL);
    // woven bands: ochre, coral, teal, with a tone-on-tone weave
    const band = (y, h, c) => clipG(body, fill(`M-200 ${y}Q0 ${y + 10} 200 ${y}V${y + h}Q0 ${y + h + 10} -200 ${y + h}Z`, c) + fill(`M40 ${y - 20}H200V${y + h + 20}H40Z`, dk(c, .12), 'opacity=".45"'));
    g += band(120, 18, PAL.ochre) + band(146, 8, PAL.coral) + band(330, 10, PAL.teal) + band(348, 22, PAL.coral) + band(378, 8, PAL.ochre);
    g += pat(body, 'weave', 'd', .12);
    // the hem: an unfrayed braided edge (the point of the shot), tassels neatly tied
    const hem = 'M-126 430C-60 444 60 444 126 430L128 446C60 460 -60 460 -128 446Z';
    g += fill(hem, PAL.ochreDk) + strokeP('M-122 438C-60 452 60 452 122 438', PAL.ochreLit, 3, 'stroke-dasharray="8 6"');
    for (let i = 0; i < 9; i++) { const x = -112 + i * 28; g += fill(`M${x - 3} ${452 - Math.abs(x) * .05}h6l2 22h-10Z`, i % 2 ? PAL.coralDk : PAL.ochreDk); }
    // the neck opening and the cord loop over the peg
    g += fill('M-30 10C-20 34 20 34 30 10C20 18 -20 18 -30 10Z', '#6b5446') + strokeP('M-14 14C-20 -6 -8 -12 0 -12C8 -12 20 -6 14 14', PAL.ochreDk, 5);
    // the glint travelling along the hem
    if (glint > 0 && glint < 1) { const gx = lerp(-150, 150, glint); g += clipG(hem + body, `<path d="M${f1(gx - 24)} 380L${f1(gx + 10)} 380L${f1(gx + 40)} 470L${f1(gx + 6)} 470Z" fill="#fff6dc" opacity=".55"/>`) + star4(gx + 20, 440, 16 * Math.sin(glint * Math.PI), PAL.milk, Math.sin(glint * Math.PI)); }
    return g;
  }
  function sandalV() {   // one leather sandal seen from above, hanging toe-down by its strap (origin = strap top)
    const sole = 'M-22 60C-30 90 -30 150 -18 190C-10 206 10 206 18 190C30 150 30 90 22 60C14 46 -14 46 -22 60Z';
    let g = strokeP('M0 0C-14 20 -18 40 -16 64M0 0C14 20 18 40 16 64', PAL.woodDk, 5);
    g += fill(sole, PAL.wood) + split(sole, rect(4, 40, 40, 180), PAL.woodDk) + fill('M-18 70C-22 96 -22 150 -12 184C-6 196 6 196 12 184C22 150 22 96 18 70C10 60 -10 60 -18 70Z', PAL.woodLit);
    g += fill('M-24 100C-8 90 8 90 24 100L24 112C8 102 -8 102 -24 112Z', PAL.coralDk) + fill('M-20 150C-6 142 6 142 20 150L20 160C6 152 -6 152 -20 160Z', PAL.coralDk) + strokeP('M-2 170Q0 178 2 190', PAL.coralDk, 4);
    return g;
  }
  // Live: the robe and sandals sway a hair on the peg; o.glint 0..1 sweeps the light along the hem (default: every ~5 s);
  // o.bird 0..1 the desert sparrow hops in from the right onto the peg end (0 = not there; 1 = perched, tail bobbing)
  RW.e4RobeLive = (t, o = {}) => {
    const sw = Math.sin(t * .9) * 1.2, [hx, hy] = ROBE.hang, [sx, sy] = ROBE.sandals;
    const gl = o.glint === undefined ? ((t % 5) / 1.6) : o.glint;
    let s = `<g transform="translate(${hx} ${hy}) rotate(${f2(sw)})">${robeV(t, gl)}</g>`;
    s += `<g transform="translate(${sx} ${sy}) rotate(${f2(-6 + sw * 1.4)})">${sandalV()}</g><g transform="translate(${sx + 34} ${sy - 4}) rotate(${f2(14 + sw * 1.2)}) scale(.96)">${sandalV()}</g>`;
    // a dust-mote drift in the daylight wedge
    for (let i = 0; i < 14; i++) { const ph = (t * .05 + hash(i * 2.7)) % 1, x = lerp(1250, 700, hash(i * 5.9)) + Math.sin(t * .6 + i) * 20, y = lerp(200, 900, ph); s += circ(x, y, 1.6 + hash(i) * 1.8, '#fff3d6', `opacity="${f2(.5 * Math.sin(ph * Math.PI) * (x > 1250 - (y - 160) * .88 ? 1 : .3))}"`); }
    const b = o.bird === undefined ? 0 : clamp(o.bird);
    if (b > 0) {
      const PX = ROBE.peg.x1 - 16, PY = ROBE.peg.y - 24;
      const hop = Math.floor(b * 3), u = b * 3 - hop, x = b >= 1 ? PX : lerp(1560, PX, b), y = b >= 1 ? PY : lerp(PY + 40, PY, Ease.out(b)) - Math.sin(u * Math.PI) * 60 * (1 - b * .6);
      const bob = b >= 1 ? Math.max(0, Math.sin(t * 5)) * 4 : 0;
      s += FKk().bird(x, y + bob * .3, 1.7, { dir: -1, col: '#a0764f', breast: '#efdcb8', fly: b < .92 && u < .5 });
    }
    return s;
  };

  // ───────── 4. (NEXT TIME glimpse, Ep5) THE FLOUR BARREL: one last handful of flour in a clay bowl (objects only) ─────────
  RW.e4Barrel = () => {
    let s = `<defs>${FKk().vigDef('#4a2e20', .4)}${lgrad('e4BrWall', [[0, '#d8b98f'], [1, '#c49a6c']])}</defs>`;
    let w = `<rect width="1920" height="1080" fill="url(#e4BrWall)"/>` + pat('M0 0H1920V820H0Z', 'brick', 'd', .06);
    // the little window high on the left, a beam of late light across the wall
    w += fill(rect(230, 120, 240, 200), '#7a5338') + fill(rect(250, 140, 200, 160), '#f6e3b8') + strokeP('M350 140V300M250 220H450', '#7a5338', 10);
    w += fill('M250 140L450 140L1500 900L900 900Z', '#fff0cc', 'opacity=".22"');
    w += fill(rect(0, 820, 1920, 260), '#b08058') + pat(rect(0, 820, 1920, 260), 'hstripes', 'd', .08) + fill(rect(0, 812, 1920, 12), '#8d6243');
    s += STYLE.paint(w, 'paint');
    let o = '';
    // the old barrel: staves, two iron hoops, the lid leaning against it, a scoop inside (empty)
    const bx = 760, by = 880, bD = `M${bx - 190} ${by}C${bx - 214} ${by - 160} ${bx - 214} ${by - 340} ${bx - 180} ${by - 480}H${bx + 180}C${bx + 214} ${by - 340} ${bx + 214} ${by - 160} ${bx + 190} ${by}Z`;
    o += FKk().shadow(bx + 40, by, 230) + fill(bD, PAL.wood) + split(bD, rect(bx + 40, by - 500, 260, 520), PAL.woodDk) + split(bD, rect(bx - 260, by - 500, 110, 520), PAL.woodLit);
    let st = ''; for (let i = -3; i <= 3; i++) st += `M${bx + i * 54} ${by - 480}C${bx + i * 62} ${by - 340} ${bx + i * 62} ${by - 160} ${bx + i * 54} ${by}`; o += clipG(bD, strokeP(st, PAL.barkDk, 4, 'opacity=".5"'));
    [by - 400, by - 90].forEach(y => { o += clipG(bD, fill(`M${bx - 260} ${y}Q${bx} ${y + 22} ${bx + 260} ${y}V${y + 30}Q${bx} ${y + 52} ${bx - 260} ${y + 30}Z`, PAL.slateDk) + fill(`M${bx - 260} ${y}Q${bx} ${y + 22} ${bx + 260} ${y}V${y + 8}Q${bx} ${y + 30} ${bx - 260} ${y + 8}Z`, PAL.slate)); });
    o += ell(bx, by - 480, 180, 36, PAL.woodDk) + ell(bx, by - 476, 160, 28, '#3c2a20') + ell(bx - 20, by - 466, 90, 12, '#e9dfcc', 'opacity=".5"');
    o += G(bx + 300, by, 1, -8, fill('M-18 0L-10 -380H10L18 0Z', PAL.woodLit) + fill('M2 0L4 -380H10L18 0Z', PAL.wood));
    o += G(bx + 240, by - 10, 1, -16, ell(0, -170, 40, 176, PAL.wood) + lune(0, -170, 40, 176, 300, 120, PAL.woodDk) + strokeP('M-30 -260H30M-34 -90H34', PAL.barkDk, 5, 'opacity=".5"'));
    // a low table with the clay bowl: one last handful of flour, a dusting of flour on the board
    const tx = 1250, ty = 820;
    o += fill(rect(tx - 250, ty - 16, 500, 22), PAL.woodLit) + fill(rect(tx - 250, ty + 6, 500, 10), PAL.woodDk) + fill(rect(tx - 230, ty + 16, 24, 80), PAL.woodDk) + fill(rect(tx + 206, ty + 16, 24, 80), PAL.woodDk);
    const bw = `M${tx - 120} ${ty - 80}C${tx - 118} ${ty - 20} ${tx - 60} ${ty - 14} ${tx} ${ty - 14}C${tx + 60} ${ty - 14} ${tx + 118} ${ty - 20} ${tx + 120} ${ty - 80}Z`;
    o += fill(bw, PAL.coral) + split(bw, rect(tx + 20, ty - 90, 130, 90), PAL.coralDk) + fill(`M${tx - 100} ${ty - 50}C${tx - 40} ${ty - 40} ${tx + 40} ${ty - 40} ${tx + 100} ${ty - 50}L${tx + 96} ${ty - 42}C${tx + 40} ${ty - 32} ${tx - 40} ${ty - 32} ${tx - 96} ${ty - 42}Z`, PAL.ochre);
    o += ell(tx, ty - 80, 120, 24, PAL.coralDk) + ell(tx, ty - 78, 106, 18, '#6f3f2f') + mannaHeap(tx - 6, ty - 80, 90, 18, 61);
    o += ell(tx + 150, ty - 14, 60, 6, '#f4ecdc', 'opacity=".6"') + ell(tx - 170, ty - 14, 30, 4, '#f4ecdc', 'opacity=".5"');
    s += STYLE.paint(o, 'soft');
    s += FKk().paperOver(1);
    return s;
  };
  RW.e4BarrelLive = t => {
    let s = '';
    for (let i = 0; i < 18; i++) { const ph = (t * .04 + hash(i * 2.1)) % 1, x = lerp(300, 1400, hash(i * 3.3)) + Math.sin(t * .5 + i) * 24, y = lerp(160, 880, ph); s += circ(x, y, 1.5 + hash(i) * 2, '#fff4d8', `opacity="${f2(.55 * Math.sin(ph * Math.PI))}"`); }
    return s;
  };

})();
