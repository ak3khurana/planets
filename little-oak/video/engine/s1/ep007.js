// s1/ep007.js: new art for Episode 7, "The Three Jars: Give, Save, Spend" (art style 2 only). API at the top.
'use strict';
/* API-BEGIN
Everything here exists only when STYLE_V2 (render with ?style=2 / STYLE=2). Style 1 is untouched. Nothing runs at load
except definitions. No human figures anywhere (the Ring Window shows objects, animals and light only).

── CHARACTERS ──────────────────────────────────────────────────────────────────────────────────────────────────────────
CH.heron(o)  PASTOR ABEL HERON (new, KEY 'HERON'). Feet origin, faces right (f -1 = left), ~390 tall at s 1: use s .85-.95
  beside the kids. He moves slowly. o: x, y, s, f, t,
  pose 'stand' | 'walk' (o.walkPhase, default t*.42: slow, high-stepping) | 'carry' (the basket held in front) |
       'greet' (near wing opens palm-up) | 'bless' (near wing raised over the listener) | 'pray' (head bowed, wings folded
       in front) | 'receive' (bows and offers the near wingtip, palm up, as a little ramp)
  mood 'happy' | 'warm' | 'wonder' | 'concern' | 'sad' | 'joy' | 'pray'; talk 0..1, blink, closed, look [dx,dy], lid, gasp
  bow 0..1 (extra bow), tilt (deg), headDx / headDy, walk (walk legs under any pose)
  basket true | {fill, coin, tag} (PROP.warmthBasket7 options): carried in 'walk'/'carry', set down at his feet otherwise
  tip [x, y] (receive: rig-local wingtip target, see E7.tipTo), coinRoll 0..1 (receive: a coin rolls from the wingtip
  down the wing and drops into the basket at his feet)
  CH.heron.at = { head, beak, tip (receive wingtip), wrist, carry (carried basket base), down, downOther } rig-local, s 1
CH.sammy  new opt-ins: fluff 0..1 (puffed-up scalloped fringe), glow 0..1 (warm halo, blush, sparkly eyes, twinkles:
  after he gives), strain 0..1 (tremble, sweat, effort ticks: with pose 'offer'/'present', mood 'determined')
CH.grandpa  oneEye 'near' | 'far' (dozing, one eye opened under a heavy lid; o.lid default .4, o.look)
CH.bea      coin true | {glow, spin} (a coin in her near hand), zip 0..1 (speed streaks + forward tilt)
CH.mouse    dab 0..1 (a leaf hanky lifted to the eye, a happy tear)
CH.turnip   wink 0..1 (near eye closes in a happy curve past .5)

── PROPS (all: x, y, s, rot, t unless noted; origin in brackets) ────────────────────────────────────────────────────────
PROP.jar7 [base centre; 110 x 136, mouth y -132]  kind 'give'|'save'|'spend'|'plain', coins n, drop 0..1 (next coin
  falls from y -260, pile shows coins+1 at 1), glow 0..1, heart, crumbs, tip 0..1 (to 100 deg over the right corner),
  tipDir -1 (tips left over the left corner), label false | text, lid false | 'gingham', mouth false
  PROP.jar7.mouth(tip, dir) / PROP.jar7.pt(lx, ly, tip, dir): jar-local points after tipping (s 1)
PROP.jars7 [middle jar's base; 150 apart]  order (['give','save','spend']), from + flip 0..1 (re-order hop), coins {k:n},
  drops {k:0..1}, glow 0..1 | {k}, heart {give:true}, crumbs {k:true}, pop 0..1, gap.  PROP.jars7.at(kind, order, gap) -> dx
PROP.label7 [centre; 86 x 66] kind, text, heart            PROP.barrel7 [base; top y -140 = PROP.barrel7.TOP]
PROP.buskCap7 [base; 96 x 44] coins n, drop 0..1            PROP.satchel7 [base; 170 x 120] part 'back'|'front', open, shake
PROP.teacup7 [saucer centre] steam   PROP.harmonica7 [centre] wheeze   PROP.sandwich7 [centre] stink
PROP.seedCake7 [plate centre] glow, honey, plate, bite, table (little cafe table, origin = its feet), giant
PROP.dreamBubble7 [cloud centre; ~520 x 320] p, show 'cakes'|'crumbs'|'both', wobble
PROP.warmthBasket7 [base; 160 x 130, heap to -170] fill, coin (true | 0..1), tag
PROP.chalkBars7 [slate top-left: x 1200, y 190] p (writes row by row), hl 'give'|'save'|'spend', title
PROP.coinRow7 [row centre; 34 apart] n, taken, lift {i, p}.  PROP.coinRow7.at(i, n, gap) -> dx
PROP.seedPouch7 [base; 70 x 84] tag, coin, open, glow      PROP.envelope7 [centre; 150 x 96] label, sealed, photo, open, coins
PROP.parchment7 [centre; 420 x 300] p (the quill writes the date then Wesley's three rules), quill
PROP.trainingBike7 [between wheels; 220 x 140] roll (px), tilt     PROP.honeycomb7 [centre; 300 x 220] fill, drop, high5
PROP.bookShelf7 [base; 312 x 240, TOP -240] (draw Hazel first)      PROP.catalog7 [centre; 120 x 160] sparkle
PROP.tape7 [centre] pull        PROP.beeShadow7 [centre] op
Reused: PROP.sock (v2), PROP.pinecone (ep005), PROP.stopwatch(x, y, s, {angle}) (0:40 = angle 240), PROP.tillJar6 (ep006)
ICONS (centre, s): ICON.hand7, acorn7, basket7, jars7, firstfruits7, save7, tithe7, generosity7

── SETS: SETS.e7 = E7 ───────────────────────────────────────────────────────────────────────────────────────────────────
E7.market() plate e7_market (over post_mid, k 1.45), E7.marketFront() plate e7_market_front, E7.marketLive(t, {petals})
  E7.at.market = { barrel, cap, turnipDoor, mouse, crowd[5], cam }
E7.at.oak = { jars {x,y,s}, sammyBench, peekL, peekR, heronPath[2], give {jar, s, sammy, heron, heronS}, bennyStand,
  hazelStand, grandpaStand }   (Felix peeks: draw him between oak_back and oak_tree)
E7.tipTo(jarX, jarY, jarS, tip, tipDir, heronX, heronY, heronS, f) -> CH.heron o.tip for the wingtip at a tipped jar's mouth
E7.pushTo(jarX, jarY, jarS, tip, tipDir, sammyS, sammyY) -> {x, lift} for CH.sammy pose 'present' pushing that jar over
E7.labBoard(t, {p, hl, title, board}) the Seed Lab chalkboard (frame 1180..1820 x 170..590) + PROP.chalkBars7
  E7.at.lab = { jars, coins, pouch, bea, sammy, board }
E7.at.lib = { miniJars, envelopes[3], bike[from, to], shelf, shelfS, hazel, parchment, comb }
E7.at.meadow = { jars, sammy }   (SETS.meadow / plate meadow)
E7.nestShelf() plate e7_nest_shelf (after e4_nest_front), E7.nestShelfLive(t);  E7.at.nest = { jars[3], pouch, s }
E7.at.square = { table, tableS }  (Ep8 glimpse: PROP.seedCake7({table: true}))

── RING WINDOW (plates rw_e7*, BOX_RW, k 2; Live layers drawn over them; RW.e7FOCUS.<scene> = camera targets) ─────────
RW.e7Road()    + RW.e7RoadLive(t, {p 0..1 caravan moves home, smoke 0..1})          the road home at sunset
RW.e7Salem()   + RW.e7SalemLive(t, {broken, pour (a jug pours into the cup), dove}) bread and cup on a stone table, the city
RW.e7Sheaves() + RW.e7SheavesLive(t, {glow, carry (first sheaf to the table), count 0..10})  ten sheaves, the first given
RW.e7Bethel()  + RW.e7BethelLive(t, {stair, glow})                                  stone pillow, stairway of light, night
RW.e7Pillar()  + RW.e7PillarLive(t, {oil, sun})                                     the stone set up as a pillar, oil poured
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
  function clipG(d, inner, ex = '') { const id = uid('e7c'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${ex}>${inner}</g>`; }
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


  // ───────── small shared bits ─────────
  // depth-matched end of the group that opens at index gi (returns the index of its '</g>', or -1)
  function groupEnd(s, gi) { if (gi < 0) return -1; const re = /<g[\s>]|<\/g>/g; re.lastIndex = gi; let d = 0, m; while ((m = re.exec(s))) { if (m[0] === '</g>') { if (--d === 0) return m.index; } else d++; } return -1; }
  const unplace = str => str.slice(str.indexOf('>') + 1, -4);
  const ORIGIN = { x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1 };
  const drop7 = (x, y, r = 1, op = 1) => fill(`M${f1(x)} ${f1(y - 11 * r)}Q${f1(x - 6.5 * r)} ${f1(y)} ${f1(x)} ${f1(y + 4 * r)}Q${f1(x + 6.5 * r)} ${f1(y)} ${f1(x)} ${f1(y - 11 * r)}Z`, '#cfe6ec', op < 1 ? `opacity="${f2(op)}"` : '') + fill(`M${f1(x - 2 * r)} ${f1(y - 3 * r)}q${f1(-1 * r)} ${f1(3 * r)} ${f1(1 * r)} ${f1(4 * r)}`, PAL.milk, op < 1 ? `opacity="${f2(op)}"` : '');
  // a coin lying flat (seen from the front and a little above): for coins inside jars, caps and pouches
  const coinFlat = (x, y, r = 14) => ell(x, y + r * .12, r, r * .42, PAL.goldDk) + ell(x, y, r, r * .4, PAL.gold) + fill(`M${f1(x - r * .8)} ${f1(y - r * .05)}A${f1(r * .8)} ${f1(r * .3)} 0 0 1 ${f1(x + r * .3)} ${f1(y - r * .3)}`, 'none', `stroke="${PAL.goldLit}" stroke-width="${f1(Math.max(1.2, r * .16))}" stroke-linecap="round"`);
  // catmull-rom samples through a point list (n samples per segment)
  function crSample(P, n = 5) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map(k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)));
      }
    }
    out.push(P[P.length - 1].slice());
    return out;
  }
  // left/right edges of a band along samples C with widths W (right = the +x side when the band runs upward)
  function bandEdges(C, W) {
    const L = [], R = [];
    C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = W[i] / 2; R.push([p[0] - dy * w, p[1] + dx * w]); L.push([p[0] + dy * w, p[1] - dx * w]); });
    return { L, R };
  }
  // two-bone leg: hip H, foot F, bone lengths; bend +1 puts the joint behind (-x) the line, as a bird's ankle
  function ik2(H, F, L1, L2, bend = 1) {
    const dx = F[0] - H[0], dy = F[1] - H[1], d = Math.min(Math.hypot(dx, dy), L1 + L2 - .5), th = Math.atan2(dy, dx);
    const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    return [H[0] + Math.cos(th + bend * a) * L1, H[1] + Math.sin(th + bend * a) * L1];
  }

  /* ═════════════════════════════ CHARACTERS ═════════════════════════════ */

  // ───────── CH.heron: PASTOR ABEL HERON (new; speaks: KEY 'HERON') ─────────
  // A tall, gentle grey heron, pastor of Little Oak Chapel: a long S-neck (white front with a dark streak, pale grey
  // back), a black eye-stripe that trails two crest plumes, a yellow eye, a long ochre dagger beak, lacy breast plumes
  // like a soft stole, long olive-yellow legs with chestnut thighs, and a minister's collar (a dark band with a white tab
  // at the throat). Feet origin, facing right; ~390 tall at s 1 (use s ~.85-.95 beside the kids). He moves slowly.
  const HR = {
    body: '#8e9eab', bodyLit: '#a9b7c2', bodyDk: '#73838f', wing: '#7f909d', wingLit: '#9babb6', wingDk: '#66757f',
    prim: '#4f5c68', primLit: '#64727e', neck: '#c9ced2', neckLit: '#dde1e3', neckDk: '#adb5bb', white: '#f5f2ea', whiteDk: '#dcd8cf',
    streak: '#3e4450', crest: '#2f3440', thigh: '#a36a4c', thighDk: '#87553c', leg: '#b9a862', legDk: '#9b8b4c', legFar: '#a49553',
    beak: '#dba640', beakLit: '#efc46a', beakDk: '#b07d2c', culmen: '#7a5a2a', iris: '#efc64e', plume: '#d9dde0', plumeDk: '#b9c0c5',
    collar: '#2f3440', tab: '#fbfaf5', mouth: '#8a4a3a',
  };
  CH.heron = function (o) {
    const t = o.t || 0, pose = o.pose || 'stand', talk = clamp(o.talk || 0);
    const mood = o.mood || (pose === 'pray' ? 'pray' : pose === 'bless' ? 'warm' : 'happy');
    const walk = pose === 'walk' || !!o.walk;
    const ph = o.walkPhase !== undefined ? o.walkPhase : t * .42;
    const arms = pose === 'walk' ? (o.basket ? 'carry' : 'fold') : ({ carry: 'carry', greet: 'greet', bless: 'bless', pray: 'pray', receive: 'receive' }[pose] || 'fold');
    const bow = Ease.io(clamp((o.bow || 0) + (pose === 'pray' ? .35 : pose === 'receive' ? .3 : 0)));
    const breathe = Math.sin(t * 1.5) * 1.2;
    let s = shadowV(4, 2, 70, 9, .5);
    // ── legs (two-bone, the ankle joint behind); a slow deliberate walk lifts one foot high with the toes curled
    const legAt = (i) => {
      if (!walk) return { F: [i ? -16 : 12, 0], lift: 0 };
      const u = ((ph + i * .5) % 1 + 1) % 1;
      if (u < .5) return { F: [lerp(26, -26, u / .5) + (i ? -8 : 4), 0], lift: 0 };
      const k = (u - .5) / .5; return { F: [lerp(-26, 26, Ease.io(k)) + (i ? -8 : 4), -Math.sin(k * Math.PI) * 40], lift: Math.sin(k * Math.PI) };
    };
    const bobY = walk ? -Math.abs(Math.sin(ph * Math.PI * 2)) * 5 : 0;
    const legV = (i) => {
      const H = [i ? -12 : 4, -176 + bobY], { F, lift } = legAt(i), J = ik2(H, F, 92, 96, 1);
      const c = i ? HR.legFar : HR.leg, cd = i ? dk(HR.legFar, .14) : HR.legDk;
      let g = limb(H, [(H[0] + J[0]) / 2 + 1, (H[1] + J[1]) / 2], J, 10, 7.5, c, cd) + limb(J, [(J[0] + F[0]) / 2 + 1, (J[1] + F[1]) / 2], F, 7.5, 6.5, c, cd) + circ(J[0], J[1], 5.2, cd);
      const ca = lift * 46;   // toes curl down as the foot lifts
      let toes = ''; [[-8, 30], [4, 34], [16, 28]].forEach(([a, L]) => { const r = (a + ca) * Math.PI / 180; toes += `M${P2(F[0], F[1] - 2)}L${P2(F[0] + Math.cos(r) * L, F[1] - 2 + Math.sin(r) * L * .5 + lift * 10)}`; });
      toes += `M${P2(F[0], F[1] - 2)}L${P2(F[0] - 12, F[1] - 1 + lift * 6)}`;
      g += strokeP(toes, c, 5, 'stroke-linecap="round"');
      // chestnut thigh feathers
      g += fill(ribbon([H, [lerp(H[0], J[0], .22), lerp(H[1], J[1], .22)], [lerp(H[0], J[0], .42), lerp(H[1], J[1], .42)]], 22, .5, true), i ? HR.thighDk : HR.thigh);
      return g;
    };
    s += legV(1);
    // ── the upper body group (bobs with the walk, leans with the bow)
    let u = '';
    const WING_SH = [44, -250];
    // an open wing (used as a hand): the arm from the shoulder to the wrist, the primaries fanned from the wrist to tip
    const wingOpen = (sh, wr, tp, spread, near) => {
      const c = near ? HR.wing : dk(HR.wing, .14), cl = near ? HR.wingLit : dk(HR.wingLit, .14), cd = near ? HR.wingDk : dk(HR.wingDk, .14), pc = near ? HR.prim : dk(HR.prim, .12);
      let g = '';
      const a0 = Math.atan2(tp[1] - wr[1], tp[0] - wr[0]), L = Math.hypot(tp[0] - wr[0], tp[1] - wr[1]);
      for (let i = 4; i >= 0; i--) {
        const a = a0 + (i - 2) * spread * .16, l = L * (1 - Math.abs(i - 2) * .07), e = [wr[0] + Math.cos(a) * l, wr[1] + Math.sin(a) * l];
        g += fill(ribbon([wr, [lerp(wr[0], e[0], .5), lerp(wr[1], e[1], .5)], e], 22, .9, true), i % 2 ? pc : HR.primLit);
      }
      g += fill(ribbon([sh, [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2 - 4], wr, [lerp(wr[0], tp[0], .3), lerp(wr[1], tp[1], .3)]], 44, .4), c);
      g += fill(ribbon([[sh[0] - 2, sh[1] - 6], [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2 - 12], [wr[0], wr[1] - 8]], 14, .5), cl);
      // the pale covert tips (the scallop row) along the arm
      for (let k = 0; k < 4; k++) { const q = .2 + k * .22, x = lerp(sh[0], lerp(wr[0], tp[0], .25), q), y = lerp(sh[1], lerp(wr[1], tp[1], .25), q) + 9; g += circ(x, y, 6, cd) + circ(x - 1, y - 1.5, 4.6, lit(c, .28)); }
      return g;
    };
    // far wing (behind the body) for the open gestures
    if (arms === 'pray') u += wingOpen([30, -248], [58, -200], [92, -266], .25, false);
    if (arms === 'bless' || arms === 'greet') u += wingOpen([30, -252], [4, -226], [-60, -236], .5, false);
    // tail + body
    u += fill('M-112 -200L-140 -188L-136 -180L-108 -186Z', HR.prim);
    const BODY = 'M46 -262C30 -284 -20 -284 -60 -260C-90 -242 -112 -214 -124 -190L-104 -190C-80 -176 -40 -166 -2 -168C30 -170 56 -186 62 -214C66 -236 58 -252 46 -262Z';
    u += fill(BODY, HR.body) + clipFill(BODY, 'M-140 -200C-60 -186 20 -186 80 -226V-150H-140Z', HR.bodyDk) + clipFill(BODY, 'M-40 -300C-50 -270 -20 -262 60 -266V-300Z', HR.bodyLit);
    u += clipFill(BODY, 'M20 -200C40 -206 60 -216 70 -232V-160H10Z', HR.white, .9);   // pale belly front
    // ── the folded wing + the lacy back plumes
    {
      const FOLD = arms === 'fold' ? 'M52 -258C30 -276 -30 -272 -72 -248C-96 -234 -112 -214 -128 -200L-110 -196C-90 -193 -60 -194 -30 -198C10 -204 44 -214 58 -232C62 -242 58 -252 52 -258Z' : 'M40 -256C20 -272 -30 -270 -72 -248C-96 -234 -112 -214 -128 -200L-110 -196C-90 -193 -60 -194 -30 -198C0 -204 24 -214 34 -230C40 -240 42 -250 40 -256Z';
      u += fill(FOLD, HR.wing) + clipFill(FOLD, 'M-50 -300L-150 -300V-150H-10Z', HR.prim) + clipFill(FOLD, 'M-150 -206C-100 -204 -40 -206 60 -222V-150H-150Z', HR.wingDk) + clipFill(FOLD, 'M-60 -300C-60 -268 -20 -262 60 -262V-300Z', HR.wingLit);
      let sc = ''; for (let k = 0; k < 6; k++) { const x = 30 - k * 17, y = -238 + k * 4.4; sc += ellD(x, y, 8, 5.4); }
      u += clipFill(FOLD, sc, lit(HR.wing, .3), .85);
      let fe = ''; for (let k = 0; k < 4; k++) fe += `M${-44 - k * 14} ${-246 + k * 8}Q${-80 - k * 10} ${-226 + k * 6} ${-118 - k * 3} ${-204 + k * 2}`;
      u += strokeP(fe, HR.primLit, 2.2, 'opacity=".7" stroke-linecap="round"');
    }
    const sway = Math.sin(t * 1.3) * 3;
    for (let k = 0; k < 3; k++) u += fill(ribbon([[6 - k * 10, -266 + k * 3], [-50 - k * 8, -246 + k * 4 + sway * .4], [-104 - k * 6, -214 + k * 5 + sway], [-140 - k * 4, -190 + k * 6 + sway]], 9 - k * 1.5, .8), k % 2 ? HR.plumeDk : HR.plume, 'opacity=".9"');
    // ── the neck: an S through five points; bowing carries the head forward and down; the walk pumps it a little
    const NS = [[50, -246], [66, -278], [54, -312], [52, -340], [66, -364]], NB = [[52, -246], [82, -262], [106, -276], [124, -282], [138, -278]];
    const pump = walk ? Math.sin(ph * Math.PI * 4) * 6 : 0;
    const NP = NS.map((p, i) => [lerp(p[0], NB[i][0], bow) + pump * [0, .25, .5, .8, 1][i], lerp(p[1], NB[i][1], bow)]);
    const NC = crSample(NP, 5), NW = NC.map((p, i) => lerp(36, 19, i / (NC.length - 1)));
    const { L: NL, R: NR } = bandEdges(NC, NW);
    const NECK = `M${pts(NL)}L${pts(NR.slice().reverse())}Z`;
    u += fill(NECK, HR.neck);
    const NM = NC.map((p, i) => [lerp(p[0], NR[i][0], .25), lerp(p[1], NR[i][1], .25)]);
    u += fill(`M${pts(NM)}L${pts(NR.slice().reverse())}Z`, HR.white);
    u += fill(`M${pts(NL)}L${pts(NL.map((p, i) => [lerp(p[0], NC[i][0], .4), lerp(p[1], NC[i][1], .4)]).reverse())}Z`, HR.neckLit);
    let st = ''; for (let i = 3; i < NC.length - 6; i += 2) { const p = NC[i].map((v, k) => lerp(v, NR[i][k], .55)), q = NC[i + 1].map((v, k) => lerp(v, NR[i + 1][k], .55)); st += `M${P2(p[0], p[1])}L${P2(q[0], q[1])}`; }
    u += strokeP(st, HR.streak, 2.6, 'stroke-linecap="round" opacity=".85"');
    // the minister's collar: a dark band round the throat with the white tab at the front
    const ci = Math.round(NC.length * .74), c0 = ci - 1, c1 = ci + 1;
    u += fill(`M${pts([NL[c0], NL[c1], NR[c1], NR[c0]])}Z`, HR.collar);
    const tb = NR[ci], ta = Math.atan2(NC[c1][1] - NC[c0][1], NC[c1][0] - NC[c0][0]) * 180 / Math.PI + 90;
    u += Gt(tb[0], tb[1], 1, ta, fill('M-3 -4.6H6Q8 -4.6 8 -2.6V2.6Q8 4.6 6 4.6H-3Z', HR.tab) + fill('M-3 1.6H8V2.6Q8 4.6 6 4.6H-3Z', HR.whiteDk));
    // breast plumes: long lacy feathers hanging over the breast like a soft stole
    const bp = NC[1];
    for (let k = 0; k < 5; k++) { const x0 = bp[0] + 4 + k * 3, y0 = bp[1] - 4; u += fill(ribbon([[x0, y0], [x0 + 10 + k * 2, y0 + 30], [x0 + 8 + k * 3, y0 + 62 + k * 4 + sway * .5]], 10, .7), k % 2 ? HR.plumeDk : HR.plume); }
    // ── the head
    const end = NC[NC.length - 1], prev = NC[NC.length - 3];
    const hAng = Math.atan2(end[1] - prev[1], end[0] - prev[0]) * 180 / Math.PI;
    const hx = end[0] + 8 + (o.headDx || 0), hy = end[1] - 6 + (o.headDy || 0) + breathe * .4;
    const hr = (o.tilt || 0) + lerp(0, 38, bow) + (pose === 'bless' ? -6 : 0) + (hAng + 60) * .15;
    let h = '';
    const crestUp = mood === 'wonder' || mood === 'joy' ? -14 : mood === 'sad' || mood === 'concern' ? 16 : 0;
    const cs = Math.sin(t * 1.7) * 3 + crestUp + (walk ? Math.sin(ph * Math.PI * 4) * 4 : 0);
    h += `<g transform="rotate(${f2(cs)} -18 -8)">` + fill(ribbon([[-14, -10], [-40, -12], [-70, -6]], 7, .6, true), HR.crest) + fill(ribbon([[-14, -6], [-36, -4], [-62, 4]], 6, .6, true), HR.crest) + '</g>';
    const HEAD = 'M-22 2C-24 -12 -10 -17 2 -17C14 -17 22 -10 22 0C22 10 12 15 0 15C-14 15 -21 10 -22 2Z';
    h += fill(HEAD, HR.white) + clipFill(HEAD, 'M-30 6C-10 14 10 12 30 4V30H-30Z', HR.whiteDk) + clipFill(HEAD, 'M-30 -4C-20 -2 -12 4 -10 20H-30Z', HR.neck);
    // beak (the lower mandible opens with talk)
    const open = talk * 13 + (o.gasp ? 9 : 0);
    h += `<g transform="rotate(${f2(open)} 18 3)">` + fill('M17 3L84 6L16 10Z', HR.beakLit) + fill('M17 7L84 6L16 10Z', HR.beakDk) + '</g>';
    if (open > 3) h += fill(`M17 3L60 ${f1(4 + open * .4)}L17 ${f1(6 + open * .5)}Z`, HR.mouth);
    h += fill('M15 -6L86 4L17 3.6Z', HR.beak) + fill('M15 -6L86 4L16 -2Z', HR.beakDk) + strokeP('M16 -6L84 3.6', HR.culmen, 1.6, 'opacity=".7"');
    // the gape line curls up into a gentle smile
    h += strokeP('M11 5Q14 7.5 18 4', HR.culmen, 1.8, 'stroke-linecap="round" opacity=".8"');
    // eye + the black eye-stripe (its lower front edge is the brow: raised for wonder/concern)
    const browDy = { wonder: -3, concern: -5, sad: -5, joy: -2, warm: -1 }[mood] || 0;
    const eo = { look: o.look || [.2, 0], blink: o.blink || 0, lid: o.lid || 0, skin: HR.white, lash: HR.crest, iris: HR.iris, ink: PAL.ink, pr: 4.2, white: '#fbf6e4' };
    if (mood === 'warm' || mood === 'joy') eo.closed = 'happy';
    if (mood === 'pray' || o.closed) eo.closed = true;
    h += eyeV(4, -2, 7.4, 8, { ...eo, pr: 5 });
    h += fill(`M16 ${f1(-9 + browDy)}C8 -16 -8 -17 -20 -12L-22 -5C-12 -9 -2 ${f1(-8.5 + browDy * .3)} 14 ${f1(-6.5 + browDy)}Z`, HR.crest);
    h += STYLE.blush(3, 9, 1.1, { op: .5, col: PAL.coral });
    u += Gt(hx, hy, 1, hr, h);
    // ── the basket (carried in front on the near wing, or set down before his feet)
    const bo = o.basket ? (o.basket === true ? {} : o.basket) : null;
    let basketFront = '', basketGround = '';
    if (bo) {
      if (arms === 'carry') basketFront = PROP.warmthBasket7({ ...bo, t, x: 100, y: -142, s: .72 });
      else basketGround = PROP.warmthBasket7({ ...bo, t, x: arms === 'receive' ? 92 : 120, y: 0, s: .82 });
    }
    u += basketFront;
    // ── the near wing for the gestures
    let tipR = null, wrR = null;
    if (arms === 'carry') u += wingOpen(WING_SH, [58, -168], [150, -134], .18, true);
    if (arms === 'greet') u += wingOpen(WING_SH, [92, -246], [176, -300], .7, true);
    if (arms === 'bless') u += wingOpen(WING_SH, [118, -284], [196, -372], 1.1, true);
    if (arms === 'pray') u += wingOpen([38, -250], [66, -196], [98, -270], .22, true);
    if (arms === 'receive') { wrR = [72, -170]; tipR = o.tip || [232, -262]; u += wingOpen(WING_SH, wrR, tipR, .3, true); }
    s += basketGround;
    s += `<g transform="translate(0 ${f2(bobY + breathe * .3)}) rotate(${f2(bow * 9)} 0 -180)">${u}</g>`;
    s += legV(0);
    // ── the coin rolling down the offered wing into the basket (receive; o.coinRoll 0..1)
    const cr = o.coinRoll;
    if (arms === 'receive' && cr > 0 && cr < 1) {
      const rot = (p) => { const x = p[0], y = p[1] - 180; const a = bow * 9 * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) + 180 + bobY]; };
      const A = rot([tipR[0] - 8, tipR[1] - 14]), Bq = rot([wrR[0] + 6, wrR[1] - 16]), bx = 92, by = -112 * .82 + 10;
      let p, ang;
      if (cr < .72) { const k = Ease.in(cr / .72); p = [lerp(A[0], Bq[0], k), lerp(A[1], Bq[1], k)]; ang = -k * 540; }
      else { const k = Ease.in((cr - .72) / .28); p = [lerp(Bq[0], bx, k), lerp(Bq[1], by, k)]; ang = -540 - k * 200; }
      s += Gt(p[0], p[1], 1, ang, coinV(0, 0, 12, { glow: .4 }) + strokeP('M-6 -3L6 3', PAL.goldDk, 2, 'opacity=".6"'));
    }
    return place(o, s);
  };
  // rig-local landmarks (s 1, facing right): the head-top and beak-tip at rest, the receive pose's wingtip, the carried
  // basket's base, the basket set down (receive / others)
  CH.heron.at = { head: [76, -380], beak: [160, -366], tip: [232, -262], wrist: [72, -170], carry: [100, -142], down: [92, 0], downOther: [120, 0] };

  // ───────── SAMMY: fluffed up, glowing, straining (new opt-ins; everything else as the recurring rig) ─────────
  //  o.fluff 0..1 (his feathers puff out: a scalloped fringe round the teardrop body, a few loose wisps, a slight
  //  swell), o.glow 0..1 (a warm glow round him, blush and sparkling eyes, little twinkles: after he gives, b15),
  //  o.strain 0..1 (a tremble, sweat drops and effort ticks: use with pose 'offer' + mood 'determined', b00-b02)
  const SAM7 = CH.sammy;
  CH.sammy = function (o) {
    if (!o || !(o.fluff || o.glow || o.strain)) return SAM7(o);
    const t = o.t || 0, fl = clamp(o.fluff || 0), gl = clamp(o.glow || 0), st = clamp(o.strain || 0);
    const fly = o.pose === 'fly' || o.pose === 'hover';
    const bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5;
    let s = unplace(SAM7({ ...o, ...ORIGIN, blush: Math.max(o.blush || 0, gl * .8), sparkle: o.sparkle ?? (gl > .5 ? 1 : undefined) }));
    const hx = 14, hy = -102 + (o.headDy || 0);
    // face overlays inside the head-tilt group
    const hg = s.indexOf(' 10 -80)">'), hs = hg > 0 ? s.lastIndexOf('<g', hg) : -1, he = groupEnd(s, hs);
    let face = '';
    if (gl > 0) face += ell(hx + 25, hy + 12, 10, 6.5, PAL.coral, `opacity="${f2(gl * .35)}"`) + ell(hx - 8, hy + 10, 6, 4, PAL.coral, `opacity="${f2(gl * .25)}"`);
    if (st > 0) {
      face += [[hx - 26, hy - 14], [hx + 44, hy - 18]].map(([x, y], i) => { const k = (t * 1.1 + i * .5) % 1; return drop7(x + (i ? 4 : -4) * k, y + k * 22, .9, st * (1 - k * .7)); }).join('');
      face += strokeP(`M${hx + 30} ${hy - 38}l7 -9M${hx + 40} ${hy - 30}l10 -5M${hx + 20} ${hy - 44}l3 -11`, PAL.inkSoft, 2.6, `stroke-linecap="round" opacity="${f2(st * (.6 + .4 * Math.sin(t * 14)))}"`);
    }
    if (he > 0 && face) s = s.slice(0, he) + face + s.slice(he);
    // the fluffed fringe behind everything (fitted to the slim teardrop: x -31..32, y -86..-27)
    if (fl > 0) {
      let d = ''; const n = 15, rx = 31 + fl * 7, ry = 30 + fl * 7, cx = 1, cy = -57 + bob;
      for (let i = 0; i < n; i++) { const aa = -Math.PI * .1 + i / (n - 1) * Math.PI * 1.2, x = cx + Math.cos(aa) * rx, y = cy + Math.sin(aa) * ry; d += ellD(x, y, 6 + fl * 4, 5 + fl * 3.6); }
      d += ellD(cx, cy, rx, ry);
      let wisp = '';
      [[-36, -70, -30], [38, -64, 30], [-30, -38, -60], [34, -36, 60]].forEach(([x, y, a], i) => { const k = fl * (.8 + .2 * Math.sin(t * 3 + i)); wisp += Gt(cx + x * (1 + fl * .12), y + bob, k, a, fill('M0 0C4 -6 12 -8 18 -6C12 -2 6 0 0 0Z', i % 2 ? PAL.pipLit : PAL.pip)); });
      s = fill(d, PAL.pip) + clipFill(d, `M${cx - 60} ${cy + 6}C${cx} ${cy + 18} ${cx + 30} ${cy} ${cx + 60} ${cy - 30}V${cy + 70}H${cx - 60}Z`, PAL.pipDk) + clipFill(d, `M${cx - 60} ${cy - 70}H${cx + 10}C${cx - 20} ${cy - 40} ${cx - 40} ${cy - 20} ${cx - 60} ${cy - 6}Z`, PAL.pipLit) + wisp + s;
      s = `<g transform="scale(${f2(1 + fl * .05)})">${s}</g>`;
    }
    if (gl > 0) {
      s = circ(8, -88 + bob, 130 * (.6 + .4 * gl), 'url(#stGlow)', `opacity="${f2(.75 * gl)}"`) + s;
      for (let i = 0; i < 4; i++) { const k = (t * .6 + i * .25) % 1, a = i * 1.7 + 0.6; s += star4(8 + Math.cos(a) * (70 + k * 20), -96 + Math.sin(a) * 60 - k * 18 + bob, 6 + 4 * Math.sin(k * Math.PI), '#fff6d0', gl * Math.sin(k * Math.PI)); }
    }
    if (st > 0) s = `<g transform="translate(${f2(Math.sin(t * 47) * 1.6 * st)} ${f2(Math.cos(t * 39) * .6 * st)})">${s}</g>`;
    return place(o, s);
  };
  Object.keys(SAM7).forEach(k => { if (!(k in CH.sammy)) CH.sammy[k] = SAM7[k]; });

  // ───────── GRANDPA: one eye open (the doze, a01) ─────────
  //  o.oneEye 'near' | 'far': dozing (both eyes shut) with one eye opened under a heavy lid (o.lid, default .4; o.look)
  const GP7 = CH.grandpa;
  const GP7C = { skin: '#aaa47c', skinLit: '#bfba93', iris: '#6b5434' };
  CH.grandpa = function (o) {
    if (!o || !o.oneEye) return GP7(o);
    let s = unplace(GP7({ ...o, ...ORIGIN, closed: true, happy: false }));
    const near = o.oneEye !== 'far', [ex, ey, rx, ry, pr] = near ? [34, -12, 13, 14, 8] : [-2, -14, 11, 12, 7];
    s = s.replace(new RegExp(`<path d="M${f1(ex - rx)} ${f1(ey)} Q[^"]*" fill="none" stroke="[^"]*" stroke-width="[^"]*" stroke-linecap="round"/>`), '');
    const eye = eyeV(ex, ey, rx, ry, { look: o.look || [near ? .3 : .1, .1], blink: 0, lid: o.lid ?? .4, skin: GP7C.skinLit, lash: dk(GP7C.skin, .34), iris: GP7C.iris, ink: PAL.ink, pr });
    const a = s.indexOf('<circle cx="-2" cy="-14" r="17"');
    if (a > 0) s = s.slice(0, a) + eye + s.slice(a);
    return place(o, s);
  };
  Object.keys(GP7).forEach(k => { if (!(k in CH.grandpa)) CH.grandpa[k] = GP7[k]; });

  // ───────── BEA: a coin in her hands, the zip-in ─────────
  //  o.coin true | {glow, spin}: a coin held in her near hand (pose 'give' over a jar mouth, or hover);
  //  o.zip 0..1: speed streaks behind her and a forward tilt (s00: she zips in)
  const BEA7 = CH.bea;
  CH.bea = function (o) {
    if (!o || !(o.coin || o.zip)) return BEA7(o);
    const t = o.t || 0, z = clamp(o.zip || 0);
    let s = unplace(BEA7({ ...o, ...ORIGIN }));
    if (o.coin) {
      const co = o.coin === true ? {} : o.coin, [cx, cy] = o.pose === 'give' ? [60, -62] : o.pose === 'wave' ? [4, -44] : [34, -46];
      s = s.slice(0, -4) + coinV(cx, cy, 15, { glow: co.glow || 0, spin: co.spin }) + '</g>';
    }
    if (z > 0) {
      let sp = ''; for (let i = 0; i < 4; i++) { const y = -90 + i * 14, L = (60 + 40 * hash(i * 3.1)) * z, x0 = -50 - (t * 900 + i * 37) % 30; sp += `M${f1(x0)} ${y}H${f1(x0 - L)}`; }
      s = strokeP(sp, PAL.milk, 4, `stroke-linecap="round" opacity="${f2(.8 * z)}"`) + `<g transform="rotate(${f2(10 * z)} 0 -60)">${s}</g>`;
    }
    return place({ ...o, s: (o.s || 1) * .72 }, s);
  };
  Object.keys(BEA7).forEach(k => { if (!(k in CH.bea)) CH.bea[k] = BEA7[k]; });

  // ───────── THE FIELD MOUSE: dabbing a happy tear with a leaf (c05) ─────────
  //  o.dab 0..1: the near paw lifts a little leaf hanky to the cheek (1 = at the eye), a tear on the cheek
  const MOU7 = CH.mouse;
  const MS7 = { fur: '#956a4b', rose: '#e3a194' };
  CH.mouse = function (o) {
    if (!o || !o.dab || o.pose === 'sigh') return MOU7(o);
    const t = o.t || 0, k = Ease.io(clamp(o.dab));
    let s = unplace(MOU7({ ...o, ...ORIGIN, hearts: 0 }));
    const hg = s.indexOf(' 10 -66)">'), hs = hg > 0 ? s.lastIndexOf('<g', hg) : -1, he = groupEnd(s, hs);
    if (he > 0 && s.endsWith('</g></g>')) {
      const br = Math.sin(t * 2.8) * 1.2, wob = Math.sin(t * 6) * 2 * k;
      const P = [lerp(22, 31, k) + wob, lerp(-42, -76, k)];
      let arm = limb([8, -54], [lerp(14, 14, k), lerp(-48, -70, k)], P, 10, 8, lit(MS7.fur, .14), MS7.fur) + Gt(P[0] + 1, P[1] - 3, 1, lerp(30, -76, k), fill('M0 0C6 -12 20 -14 28 -8C20 0 10 4 0 0Z', PAL.sage) + fill('M0 0C10 -4 20 -6 28 -8C20 0 10 4 0 0Z', PAL.sageDk) + strokeP('M2 -1Q14 -6 26 -8', PAL.sageLit, 1.2));
      arm += circ(P[0], P[1], 6.2, MS7.rose);
      const tear = k > .3 ? drop7(16, -74 + ((t * .8) % 1) * 10, .7, clamp((k - .3) * 2)) : '';
      s = s.slice(0, he + 4) + arm + '</g></g>' + `<g transform="translate(0 ${f2(br)})">${tear}</g>`;
    }
    return place({ ...o, s: (o.s || 1) * .82 }, s);
  };
  Object.keys(MOU7).forEach(k => { if (!(k in CH.mouse)) CH.mouse[k] = MOU7[k]; });

  // ───────── MRS. TURNIP: the wink (c06) ─────────
  //  o.wink 0..1: her near eye (right of the face) closes in a happy curve (past .5), the cheek lifts a touch
  const TUR7 = CH.turnip;
  CH.turnip = function (o) {
    if (!o || !o.wink || o.pose === 'dab' || o.mood === 'joy') return TUR7(o);
    let s = unplace(TUR7({ ...o, ...ORIGIN, blink: 0 }));
    const w = clamp(o.wink), i = s.indexOf('<ellipse cx="18" cy="-126"'), c0 = i > 0 ? s.lastIndexOf('<clipPath', i) : -1;
    const g0 = c0 > 0 ? s.indexOf('<g clip-path', i) : -1, g1 = groupEnd(s, g0);
    if (c0 > 0 && g1 > 0) {
      const eo = { look: o.look || [0, 0], blink: 0, lid: w < .5 ? w * 1.6 : 0, skin: '#b37281', lash: '#5b2f40', ink: PAL.ink, pr: 6.5 };
      if (w >= .5) eo.closed = 'happy';
      s = s.slice(0, c0) + eyeV(18, -126 + (w >= .5 ? 1.5 : 0), 10, 11, eo) + s.slice(g1 + 4);
      if (w >= .5) s += STYLE.blush(26, -108, 1.5, { op: .5 * w, col: PAL.coral });
    }
    return place(o, s);
  };
  Object.keys(TUR7).forEach(k => { if (!(k in CH.turnip)) CH.turnip[k] = TUR7[k]; });

  /* ═════════════════════════════ PROPS ═════════════════════════════ */
  const INK7 = '#3b2a22', CHK7 = PROP.CHALK || '#f4f1e6';
  const GLASS = { fill: '#e6f2f0', edge: '#aac8c7', back: '#cfe1df', shade: '#bcd4d3', hi: '#ffffff' };
  // ── the three label icons, as marker silhouettes (one ink colour; meaning never rests on colour) ──
  // each ~44 px tall at k 1, centred on (x,y)
  const handD = 'M-11 20C-15 14 -17 6 -17 -2L-17 -8Q-17 -12 -13.5 -12Q-10 -12 -10 -8V-2H-9V-19Q-9 -23 -5.5 -23Q-2 -23 -2 -19V-4H-1V-23Q-1 -27 2.5 -27Q6 -27 6 -23V-4H7V-20Q7 -24 10.5 -24Q14 -24 14 -20V-3H15V-13Q15 -17 18.5 -17Q22 -17 22 -13V4C22 14 16 20 8 22H-3C-7 22 -9 22 -11 20Z';
  const acornNutD = 'M-15 -4C-15 12 -6 22 0 26C6 22 15 12 15 -4Z', acornCapD = 'M-19 -3C-20 -14 -11 -20 0 -20C11 -20 20 -14 19 -3Z';
  const basketD = 'M-22 -4H22L17 20Q16 23 13 23H-13Q-16 23 -17 20Z';
  function icon7(kind, x, y, k = 1, col = INK7, bg = PAL.paper) {
    let g = '';
    if (kind === 'give') g = fill(handD, col) + strokeP('M-9 -2V6M-1 -4V5M7 -3V5', bg, 1.4, 'stroke-linecap="round" opacity=".7"');
    else if (kind === 'save') g = fill(acornNutD, col) + fill(acornCapD, col) + strokeP('M-17 -6H17M-12 -12L-6 -4M-4 -17L2 -4M6 -16L11 -5', bg, 1.6, 'stroke-linecap="round" opacity=".75"') + fill('M-1.5 -20Q0 -28 4 -29L5 -26Q2 -25 1.5 -20Z', col);
    else if (kind === 'spend') g = strokeP('M-16 -4C-16 -26 16 -26 16 -4', col, 3.6, 'stroke-linecap="round"') + fill(basketD, col) + strokeP('M-20 4H20M-19 12H19M-8 -2V21M4 -2V21', bg, 1.5, 'opacity=".7"');
    else if (kind === 'heart') g = fill('M0 18C-22 4 -24 -8 -16 -14C-10 -18 -3 -15 0 -9C3 -15 10 -18 16 -14C24 -8 22 4 0 18Z', col);
    return Gt(x, y, k, 0, g);
  }
  const WORD7 = { give: 'GIVE', save: 'SAVE', spend: 'SPEND' };
  const TAPE7 = { give: PAL.rose, save: PAL.tealLit, spend: PAL.honey, plain: PAL.paper3 };
  // a hand-lettered paper label: icon above the word; centre (x,y), ~86 x 66 at k 1
  function label7(kind, x, y, k = 1, o = {}) {
    const word = o.text !== undefined ? o.text : (WORD7[kind] || '');
    const d = 'M-42 -32L40 -34L43 -2L41 32L-40 33L-43 0Z';
    let g = fill(d, PAL.paper3, 'transform="translate(2 3)" opacity=".5"') + fill(d, PAL.milk) + clipFill(d, 'M14 -40H50V40H18Z', PAL.paper, .9);
    g += fill('M-16 -38H16L14 -28H-18Z', TAPE7[kind] || PAL.paper3, 'opacity=".8"');
    if (WORD7[kind]) g += icon7(kind, 0, -9, .62);
    if (word) g += txt(0, WORD7[kind] ? 25 : 8, word, WORD7[kind] ? 21 : 18, INK7, { font: 'Patrick Hand', weight: 400, max: 76 });
    if (o.heart) g += icon7('heart', 30, -22, .34, PAL.coralDk);
    return Gt(x, y, k, o.rot || 0, g);
  }

  // ───────── PROP.jar7: one clear glass jar (hero prop, recurring) ─────────
  // Origin: base centre; 110 x 136 at s 1 (mouth at y -132). o: x, y, s, rot, kind 'give'|'save'|'spend'|'plain',
  // coins n (lying in a pile), drop 0..1 (the next coin falls in from y -260 and lands: the pile shows coins+1 at 1),
  // glow 0..1, heart (a marker heart on the label), crumbs (three crumbs on the floor of the jar), tip 0..1 (tipped over
  // the right corner to pour, up to 100 deg; tipDir -1 tips it to the left over the left corner), label false | text (hand-lettered word override), lid false|'gingham'
  // (a jam-jar lid), mouth false (no dark mouth ring), t
  const COIN_PILE = [[-24, -10], [0, -11], [24, -10], [-12, -18], [12, -18], [-30, -19], [30, -19], [0, -26], [-22, -27], [22, -27], [-10, -34], [10, -34]];
  PROP.jar7 = (o = {}) => {
    const t = o.t || 0, kind = o.kind || 'plain', gl = clamp(o.glow || 0), n = Math.min(12, o.coins || 0), dr = o.drop;
    const BODY = 'M-46 -118Q-55 -112 -55 -98V-10Q-55 0 -45 0H45Q55 0 55 -10V-98Q55 -112 46 -118Z';
    const NECK = 'M-42 -132H42V-116H-42Z';
    let g = '';
    if (gl > 0) g += ell(0, -66, 120, 120, 'url(#stGlow)', `opacity="${f2(.7 * gl * (.85 + .15 * Math.sin(t * 2.2)))}"`);
    g += shadowV(4, 2, 62, 7, .5);
    // back wall of the glass (seen through the front) and the inside floor
    g += fill(BODY, GLASS.edge) + fill('M-50 -114Q-52 -110 -52 -98V-10Q-52 -3 -45 -3H45Q52 -3 52 -10V-98Q52 -110 50 -114Z', GLASS.back, 'opacity=".55"');
    g += ell(0, -6, 48, 6, GLASS.shade, 'opacity=".55"');
    if (gl > 0) g += fill(BODY, PAL.honeyLit, `opacity="${f2(.3 * gl)}"`);
    if (o.crumbs) g += [[-12, -8], [6, -7], [18, -9]].map(([x, y], i) => fill(blob(x, y, 4.5, 3, 20 + i, .3, 7), PAL.ochre)).join('');
    const shown = n + (dr >= 1 ? 1 : 0);
    for (let i = 0; i < Math.min(12, shown); i++) g += coinFlat(COIN_PILE[i][0], COIN_PILE[i][1], 15);
    if (dr > 0 && dr < 1) {
      const land = COIN_PILE[Math.min(11, n)], k = Ease.in(clamp(dr / .85)), y = lerp(-270, land[1] - 8, k);
      if (dr < .85) g += coinV(land[0] * k, y, 14, { spin: dr * 14 }); else g += coinFlat(land[0], land[1] - (1 - (dr - .85) / .15) * 6, 15);
      if (dr > .82) g += strokeP(`M${land[0] - 26} ${land[1] - 14}l-8 -6M${land[0] + 26} ${land[1] - 14}l8 -6M${land[0]} ${land[1] - 24}v-9`, PAL.goldLit, 2.4, `stroke-linecap="round" opacity="${f2(1 - (dr - .82) / .18)}"`);
    }
    // front glass: body tint, the shade plane on the right, highlights on the left
    g += fill(BODY, GLASS.fill, 'opacity=".38"') + clipFill(BODY, 'M30 -140H70V10H34Z', GLASS.shade, .5);
    g += fill('M-44 -100Q-45 -60 -43 -18L-36 -16Q-38 -60 -37 -102Z', GLASS.hi, 'opacity=".78"') + fill('M-28 -104L-24 -104L-24 -74L-28 -74Z', GLASS.hi, 'opacity=".6"') + fill('M38 -40L42 -40L42 -14L38 -14Z', GLASS.hi, 'opacity=".5"');
    // neck, rim threads and the open mouth
    g += fill(NECK, GLASS.edge) + fill('M-39 -129H39V-119H-39Z', GLASS.fill, 'opacity=".7"') + strokeP('M-42 -124H42', GLASS.shade, 2) + fill('M-38 -130L-33 -130L-33 -118L-38 -118Z', GLASS.hi, 'opacity=".7"');
    if (o.lid === 'gingham') {
      g += fill('M-46 -134H46V-124H-46Z', PAL.verm) + fill('M-46 -134Q-50 -150 0 -154Q50 -150 46 -134Z', PAL.milk) + clipFill('M-46 -134Q-50 -150 0 -154Q50 -150 46 -134Z', Array.from({ length: 8 }, (_, i) => `M${-48 + i * 12} -160h6v40h-6Z`).join(''), PAL.vermLit, .7) + strokeP('M-46 -136Q0 -128 46 -136', PAL.vermDk, 3);
    } else if (o.mouth !== false) g += ell(0, -132, 42, 7, GLASS.edge) + ell(0, -132, 37, 5, dk(GLASS.back, .12)) + fill('M-37 -132A37 5 0 0 1 37 -132Z', dk(GLASS.back, .22), 'opacity=".6"');
    // the label
    if (o.label !== false && kind !== 'plain') g += label7(kind, 0, -68, .92, { heart: o.heart, rot: kind === 'give' ? -3 : kind === 'save' ? 2 : -1.5, text: typeof o.label === 'string' ? o.label : undefined });
    else if (typeof o.label === 'string') g += label7('plain', 0, -68, .92, { text: o.label, heart: o.heart });
    if (o.heart && (o.label === false || kind === 'plain') && typeof o.label !== 'string') g += icon7('heart', 0, -70, .8, PAL.coralDk);
    if (gl > .2) for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; g += star4(-36 + i * 36, -140 - k * 40, 5 + 4 * Math.sin(k * Math.PI), '#fff6d0', gl * Math.sin(k * Math.PI)); }
    const tip = clamp(o.tip || 0), td = o.tipDir === -1 ? -1 : 1;
    if (tip > 0) g = `<g transform="rotate(${f2(Ease.io(tip) * 100 * td)} ${55 * td} 0)">${g}</g>`;
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // the jar's mouth centre in jar-local units (s 1) for tip 0..1 and tipDir 1 | -1: PROP.jar7.mouth(tip, dir);
// any jar-local point, tipped: PROP.jar7.pt(lx, ly, tip, dir)
  PROP.jar7.pt = (lx, ly, tip = 0, dir = 1) => { const a = Ease.io(clamp(tip)) * 100 * Math.PI / 180 * dir, px = 55 * dir, x = lx - px, y = ly; return [px + x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
  PROP.jar7.mouth = (tip = 0, dir = 1) => PROP.jar7.pt(0, -132, tip, dir);

  // ───────── PROP.jars7: the three jars together, GIVE first ─────────
  // Origin: the middle jar's base; 3 jars 150 apart at s 1 (~420 wide). o: x, y, s, order (default ['give','save',
  // 'spend']), from (an earlier order, e.g. ['spend','save','give']) + flip 0..1 (each jar hops from its old place to its
  // new one), coins {give, save, spend}, drops {give: 0..1, ...}, glow 0..1 | {give,...}, heart {give: true}, pop 0..1
  // (the jars pop up one after another), gap (150), crumbs {give: true}, t
  PROP.jars7 = (o = {}) => {
    const t = o.t || 0, order = o.order || ['give', 'save', 'spend'], from = o.from || order, gap = o.gap || 150;
    const fk = Ease.io(clamp(o.flip === undefined ? 1 : o.flip));
    const val = (v, k) => (v && typeof v === 'object') ? v[k] : v;
    let items = order.map((k, i) => {
      const j = from.indexOf(k), x0 = ((j < 0 ? i : j) - 1) * gap, x1 = (i - 1) * gap;
      const hop = Math.sin(fk * Math.PI) * (j === i ? 0 : j > i ? 90 + Math.abs(j - i) * 30 : 14);
      const pk = o.pop === undefined ? 1 : clamp((o.pop * 3.2 - i * .9));
      return { k, x: lerp(x0, x1, fk), y: -hop, z: j > i ? 1 : j === i ? .5 : 0, pk };   // left-movers arc over in front, right-movers slip behind the jar that stays
    });
    items = items.sort((a, b) => a.z - b.z);
    let g = '';
    for (const it of items) {
      if (it.pk <= 0) continue;
      const sc = it.pk < 1 ? Ease.back ? Ease.back(it.pk) : it.pk : 1;
      g += Gt(it.x, it.y, sc, 0, PROP.jar7({ kind: it.k, coins: val(o.coins, it.k) || 0, drop: val(o.drops, it.k), glow: val(o.glow, it.k) || 0, heart: val(o.heart, it.k), crumbs: val(o.crumbs, it.k), t: t + it.x * .01 }));
    }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };
  // jar centres (x offsets from the origin) for an order: PROP.jars7.at('give') -> -150 (gap 150, default order)
  PROP.jars7.at = (kind, order = ['give', 'save', 'spend'], gap = 150) => (order.indexOf(kind) - 1) * gap;

  // ───────── PROP.label7: a loose hand-drawn label (Challenge k00: Sammy holds them up) ─────────
  // Centre origin; 86 x 66 at s 1. o: x, y, s, rot, kind 'give'|'save'|'spend', text (override), heart
  PROP.label7 = (o = {}) => Gt(o.x || 0, o.y || 0, o.s || 1, 0, label7(o.kind || 'give', 0, 0, 1, o));

  // ───────── PROP.barrel7: the upturned barrel Sammy busks on (c01-c07) ─────────
  // Origin: base centre; 120 x 140 at s 1; the top he stands on is at y -140 (PROP.barrel7.TOP)
  PROP.barrel7 = (o = {}) => {
    const B = 'M-52 0Q-62 -70 -52 -140H52Q62 -70 52 0Z';
    let g = shadowV(4, 2, 74, 9, .6) + fill(B, PAL.wood) + clipFill(B, 'M22 -150H70V6H18Z', PAL.woodDk) + clipFill(B, 'M-70 -150H-30V6H-66Z', PAL.woodLit) + pat(B, 'stripes', 'd', .12);
    g += strokeP('M-26 -138Q-30 -70 -26 -2M0 -140V0M26 -138Q30 -70 26 -2', dk(PAL.wood, .16), 2.4, 'opacity=".7"');
    [-122, -24].forEach(y => g += fill(`M-58 ${y}Q0 ${y + 6} 58 ${y}V${y + 11}Q0 ${y + 17} -58 ${y + 11}Z`, PAL.greyD) + fill(`M-58 ${y}Q0 ${y + 6} 58 ${y}V${y + 3}Q0 ${y + 9} -58 ${y + 3}Z`, PAL.grey));
    g += ell(0, -140, 52, 10, PAL.woodLit) + lune(0, -140, 52, 10, 330, 150, PAL.wood) + strokeP('M-40 -141H40M-30 -136H30', PAL.wood, 1.6, 'opacity=".6"');
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };
  PROP.barrel7.TOP = -140;

  // ───────── PROP.buskCap7: Sammy's acorn cap, upside down on the ground, collecting coins (c01-c07) ─────────
  // Origin: base centre; 96 x 44 at s 1. o: coins n (shown lying inside), drop 0..1 (the next coin falls from y -240,
  // bounces on the rim and settles: counts at 1), t
  PROP.buskCap7 = (o = {}) => {
    const n = o.coins || 0, dr = o.drop;
    const CAP = 'M-48 -34Q-46 0 0 3Q46 0 48 -34Z';
    let g = shadowV(2, 2, 54, 6, .6) + fill(CAP, PAL.woodDk) + clipFill(CAP, 'M-60 -40H-6Q-30 -20 -36 6H-60Z', lit(PAL.woodDk, .14)) + clipFill(CAP, 'M20 -40H60V6H10Z', dk(PAL.woodDk, .14)) + pat(CAP, 'lattice', 'l', .35);
    g += ell(0, -34, 48, 10, PAL.bark) + ell(0, -33, 42, 7.4, dk(PAL.bark, .2));
    const shown = n + (dr >= 1 ? 1 : 0);
    for (let i = 0; i < Math.min(8, shown); i++) g += coinFlat(-20 + (i % 4) * 13 + (i > 3 ? 6 : 0), -34 - (i > 3 ? 3 : 0), 11);
    g += fill('M-48 -34Q0 -26 48 -34Q40 -40 0 -42Q-40 -40 -48 -34Z', 'none') + strokeP('M-48 -34Q0 -22 48 -34', PAL.wood, 3, 'opacity=".8"');
    g += fill('M-2 3Q-4 14 4 18L8 15Q2 12 4 3Z', PAL.bark);   // the little stem, now pointing down
    if (dr > 0 && dr < 1) {
      let x = 0, y, sp = dr * 18;
      if (dr < .6) y = lerp(-240, -40, Ease.in(dr / .6));
      else { const k = (dr - .6) / .4; y = -40 - Math.sin(k * Math.PI) * 30 * (1 - k); x = k * 8; }
      g += coinV(x, y, 11, { spin: sp });
      if (dr > .56 && dr < .8) g += strokeP('M-18 -46l-7 -6M18 -46l7 -6M0 -52v-9', PAL.goldLit, 2.2, 'stroke-linecap="round"');
    }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };

  // ───────── PROP.satchel7: Grandpa's canvas satchel (a09-a12 rummage) ─────────
  // Origin: base centre; 170 x 120 at s 1. o: part 'back' (the back panel + the dark inside: draw items coming out
  // after it) | 'front' (the front panel, flap open over the back) | undefined (the whole closed satchel); open 0..1
  // (the flap lifts), shake (a jiggle phase 0..1 while he rummages), t
  PROP.satchel7 = (o = {}) => {
    const part = o.part, op = clamp(o.open === undefined ? (part ? 1 : 0) : o.open), jig = o.shake ? Math.sin(o.shake * Math.PI * 8) * 3 : 0;
    const CAN = '#c9b68c', CAN_L = '#dac9a2', CAN_D = '#a8956c', STRAP = '#8a5a3a';
    const BODY = 'M-84 -96Q-88 -50 -80 -6Q-78 0 -70 0H70Q78 0 80 -6Q88 -50 84 -96Z';
    let g = '';
    if (part !== 'front') {
      g += shadowV(0, 2, 96, 10, .55) + strokeP('M-76 -94C-70 -200 70 -200 76 -94', STRAP, 10, 'stroke-linecap="round"') + strokeP('M-74 -98C-68 -196 68 -196 74 -98', lit(STRAP, .18), 3, 'stroke-linecap="round"');
      g += fill(BODY, CAN_D) + ell(0, -96, 84, 14, dk(CAN_D, .45));
      if (!part) g += fill(BODY, CAN) + clipFill(BODY, 'M40 -110H100V10H36Z', CAN_D) + pat(BODY, 'weave', 'd', .08);
    }
    if (part !== 'back') {
      const F = 'M-84 -70Q-88 -40 -80 -6Q-78 0 -70 0H70Q78 0 80 -6Q88 -40 84 -70Q0 -60 -84 -70Z';
      g += fill(F, CAN) + clipFill(F, 'M40 -110H100V10H36Z', CAN_D) + clipFill(F, 'M-100 -110H-50Q-70 -40 -60 10H-100Z', CAN_L) + pat(F, 'weave', 'd', .08);
      g += strokeP('M-70 -58Q0 -50 70 -58', CAN_D, 2, 'stroke-dasharray="6 5" opacity=".8"') + fill('M-30 -44H30V-20H-30Z', CAN_D, 'opacity=".5"') + strokeP('M-26 -40H26', CAN_L, 2);
      // the flap: down over the front (closed) or flipped up behind (open)
      const fl = `M-86 -98Q0 ${f1(-98 + lerp(56, -70, op))} 86 -98Q80 ${f1(-98 + lerp(20, -30, op))} 0 ${f1(-98 + lerp(26, -34, op))}Q-80 ${f1(-98 + lerp(20, -30, op))} -86 -98Z`;
      g += fill(fl, op > .5 ? CAN_D : CAN_L) + strokeP(`M-70 ${f1(-98 + lerp(14, -22, op))}Q0 ${f1(-98 + lerp(40, -52, op))} 70 ${f1(-98 + lerp(14, -22, op))}`, op > .5 ? dk(CAN_D, .12) : CAN, 2, 'stroke-dasharray="6 5"');
      if (op < .5) g += fill(`M-8 ${f1(-98 + 30)}H8V${f1(-98 + 52)}H-8Z`, STRAP) + circ(0, -98 + 46, 4, PAL.gold);
    }
    return Gt((o.x || 0) + jig, o.y || 0, o.s || 1, o.rot || 0, g);
  };

  // ───────── the satchel's odd treasures (hold each ~1.5 s) ─────────
  // PROP.teacup7: a little flowered teacup on a saucer. Origin: saucer centre; 70 x 46 at s 1. o: steam 0..1, t
  PROP.teacup7 = (o = {}) => {
    const t = o.t || 0;
    let g = ell(0, 0, 36, 7, PAL.paper3) + ell(0, -2, 36, 6, PAL.milk);
    const C = 'M-24 -36Q-24 -6 0 -4Q24 -6 24 -36Z';
    g += strokeP('M22 -30Q36 -30 34 -20Q32 -12 20 -14', PAL.milk, 5) + fill(C, PAL.milk) + clipFill(C, 'M8 -40H30V0H4Z', PAL.paper2) + fill(rect(-24, -32, 48, 4), PAL.teal, 'opacity=".8"') + ell(0, -36, 24, 5, PAL.paper3) + ell(0, -35.5, 20, 3.6, '#b8835a');
    g += [-12, 4].map(x => GEO.flower(x, -20, 3, PAL.coral, { center: PAL.ochre })).join('');
    if (o.steam) for (let i = 0; i < 2; i++) { const k = (t * .6 + i * .5) % 1; g += strokeP(`M${-6 + i * 12} ${-44 - k * 30}q6 -8 0 -16`, PAL.milk, 3, `stroke-linecap="round" opacity="${f2(o.steam * (1 - k) * .8)}"`); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // PROP.harmonica7: a tin harmonica; o.wheeze 0..1 puffs a tired little wheeze out of the holes (with a droop line).
  // Origin: centre; 110 x 30 at s 1
  PROP.harmonica7 = (o = {}) => {
    const t = o.t || 0, w = clamp(o.wheeze || 0);
    let g = fill('M-55 -15H55V15H-55Z', PAL.grey) + fill('M-55 -15H55V-6H-55Z', PAL.greyL) + fill('M-55 6H55V15H-55Z', PAL.greyD) + fill('M-48 -4H48V4H-48Z', PAL.wood);
    for (let i = 0; i < 10; i++) g += fill(rect(-45 + i * 9.4, -2.6, 5, 5.2), INK7);
    g += txt(0, -8, 'TUNEFUL', 7, PAL.greyD, { font: 'Fraunces', weight: 900 });
    if (w > 0) for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; g += circ(64 + k * 40, -6 - k * 14 + Math.sin(k * 9) * 3, 4 + k * 6, PAL.milk, `opacity="${f2(w * (1 - k) * .75)}"`); }
    if (w > .3) g += strokeP('M70 14q10 6 22 2', PAL.inkSoft, 2.2, `stroke-linecap="round" opacity="${f2(w)}"`);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // PROP.sandwich7: a very old sandwich in wax paper, a tag TUESDAY, a wilted lettuce edge and a whiff of stink.
  // Origin: centre; 110 x 70 at s 1. o: stink 0..1, t
  PROP.sandwich7 = (o = {}) => {
    const t = o.t || 0;
    let g = fill('M-58 20L-40 -28L58 -20L44 26Z', PAL.paper, 'opacity=".9"') + fill('M-50 14Q-52 -8 -34 -14H40Q52 -8 48 14Z', '#d9b27a') + fill('M-50 14H48V20H-50Z', '#c49a62');
    g += fill('M-48 2Q-40 8 -30 2Q-20 8 -10 2Q0 8 10 2Q20 8 30 2Q40 8 48 2V6H-48Z', '#a9b46a') + fill('M-50 -2H48V2H-50Z', '#d88a6a', 'opacity=".8"');
    g += fill('M-50 -4Q-52 -24 -34 -28H40Q52 -24 48 -4Z', '#dcb77f') + [[-30, -16], [-8, -20], [16, -18], [32, -14]].map(([x, y]) => ell(x, y, 3, 1.6, '#b48a58')).join('');
    g += Gt(40, -34, 1, 14, fill('M-20 -10H20V10H-20Z', PAL.milk) + strokeP('M-20 -10H20V10H-20Z', PAL.paper3, 1.5) + txt(0, 4, 'TUESDAY', 9, INK7, { font: 'Patrick Hand', weight: 400 }) + strokeP('M-20 0L-30 6', PAL.inkSoft, 1.2));
    const sk = clamp(o.stink === undefined ? 1 : o.stink);
    for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; g += strokeP(`M${-30 + i * 28} ${-36 - k * 34}q-8 -8 0 -16q8 -8 0 -16`, '#a6b46a', 3, `stroke-linecap="round" opacity="${f2(sk * Math.sin(k * Math.PI) * .8)}"`); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };

  // ───────── PROP.seedCake7: the golden seed cake (the daydream, the Ep8 teaser n01 + e05 "golden seed cake") ─────────
  // Origin: the plate's centre (or the table's feet with table); cake 110 x 70 at s 1. o: glow 0..1, honey 0..1 (a honey
  // drip runs down the side), plate (default true), bite 0..1 (a bite out of the right), table (a little round cafe table
  // under it, +170 tall: origin becomes the table's feet), giant (the daydream's tall tiered look), t
  PROP.seedCake7 = (o = {}) => {
    const t = o.t || 0, gl = clamp(o.glow || 0), hn = clamp(o.honey || 0);
    let g = '';
    const lift = o.table ? -170 : 0;
    if (o.table) g += shadowV(0, 2, 80, 8, .5) + fill('M-6 -4H6L4 -160H-4Z', PAL.woodDk) + fill('M-46 0Q0 -12 46 0L40 4Q0 -4 -40 4Z', PAL.woodDk) + ell(0, -168, 82, 14, PAL.wood) + ell(0, -171, 82, 12, PAL.woodLit) + fill('M-82 -171Q0 -150 82 -171V-164Q0 -144 -82 -164Z', PAL.wood) + strokeP('M-70 -166Q0 -150 70 -166', PAL.milk, 3, 'stroke-dasharray="8 6" opacity=".7"');
    let c = '';
    if (gl > 0) c += ell(0, -40, 130, 110, 'url(#stGlow)', `opacity="${f2(gl * (.8 + .2 * Math.sin(t * 2)))}"`);
    if (o.plate !== false) c += ell(0, 0, 70, 12, PAL.paper3) + ell(0, -2, 70, 11, PAL.milk) + ell(0, -2, 52, 7, PAL.paper2);
    const CK = 'M-54 -8V-52Q-54 -64 0 -64Q54 -64 54 -52V-8Q54 4 0 4Q-54 4 -54 -8Z';
    c += fill(CK, PAL.ochre) + clipFill(CK, 'M24 -70H70V10H20Z', PAL.ochreDk) + clipFill(CK, 'M-54 -34H54V-26H-54Z', PAL.honeyLit, .9) + clipFill(CK, 'M-70 -70H-36V10H-70Z', PAL.ochreLit, .6);
    c += ell(0, -56, 54, 12, PAL.honeyLit) + lune(0, -56, 54, 12, 340, 160, PAL.honey);
    const r = RR(77); for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * .85; c += ell(Math.cos(a) * 46 * d, -56 + Math.sin(a) * 9 * d, 3, 1.8, i % 3 ? PAL.woodDk : PAL.milk, `transform="rotate(${f1(a * 57)} ${f1(Math.cos(a) * 46 * d)} ${f1(-56 + Math.sin(a) * 9 * d)})"`); }
    c += star4(-28, -58, 6, PAL.milk, .9);
    if (hn > 0) { const L = 10 + hn * 40; c += fill(`M14 -50Q12 -40 14 ${f1(-44 + L * .5)}Q16 ${f1(-44 + L)} 20 ${f1(-44 + L)}Q24 ${f1(-44 + L)} 24 ${f1(-44 + L * .5)}Q24 -40 28 -52Z`, PAL.gold) + fill('M-30 -60Q0 -70 40 -58Q20 -52 -10 -54Z', PAL.gold, 'opacity=".85"') + circ(20, -44 + L + 4 * Math.sin(t * 3), 3, PAL.goldLit); }
    if (o.bite) c = clipG(`M-200 -200H200V200H-200Z${ellD(56, -40, 26 * clamp(o.bite), 30 * clamp(o.bite))}`, c, ' clip-rule="evenodd"').replace('<path d="M-200', '<path clip-rule="evenodd" d="M-200');
    g += Gt(0, lift, 1, 0, c);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };

  // ───────── PROP.dreamBubble7: Sammy's daydream (a05) ─────────
  // A thought cloud (origin: its centre; ~520 x 320 at s 1, the trail of three puffs runs down-left toward (-300,200)).
  // Inside: a wobbling tower of three giant seed cakes (left) and three crumbs on three tiny plates (right).
  // o: p 0..1 (pops in), show 'cakes' | 'crumbs' | 'both' (default 'both'), wobble 0..1, t
  PROP.dreamBubble7 = (o = {}) => {
    const t = o.t || 0, p = clamp(o.p === undefined ? 1 : o.p), show = o.show || 'both', wb = o.wobble === undefined ? 1 : o.wobble;
    if (p <= 0) return '';
    const k = Ease.back ? Ease.back(p) : p;
    let d = ''; const bumps = 14;
    for (let i = 0; i < bumps; i++) { const a = i / bumps * 6.283; d += ellD(Math.cos(a) * 230, Math.sin(a) * 130, 64, 56); }
    d += ellD(0, 0, 232, 134);
    let g = fill(d, PAL.paper3, 'transform="translate(6 8)" opacity=".5"') + fill(d, PAL.milk) + clipFill(d, 'M-300 60C-100 120 100 110 300 40V200H-300Z', PAL.paper, .9);
    [[-250, 160, 24], [-290, 206, 15], [-316, 236, 9]].forEach(([x, y, r]) => g += circ(x + 4, y + 5, r, PAL.paper3, 'opacity=".5"') + circ(x, y, r, PAL.milk));
    let in_ = '';
    if (show !== 'crumbs') {
      const x0 = show === 'cakes' ? 0 : -100, sw = Math.sin(t * 3.2) * 6 * wb;
      in_ += shadowV(x0, 104, 90, 10, .3);
      for (let i = 0; i < 3; i++) in_ += Gt(x0 + sw * i * .9, 104 - i * 62, .9 - i * .1, sw * i * .9, PROP.seedCake7({ plate: i === 0, t, glow: 0 }));
      in_ += star4(x0 + 60 + sw * 2, -100, 9, PAL.gold, .9) + star4(x0 - 70, -60, 7, PAL.gold, .8);
    }
    if (show !== 'cakes') {
      const x0 = show === 'crumbs' ? -90 : 80;
      for (let i = 0; i < 3; i++) { const x = x0 + i * 76, y = 70; in_ += ell(x, y, 34, 8, PAL.paper3) + ell(x, y - 2, 34, 7, lit(PAL.teal, .4)) + ell(x, y - 2, 24, 4, PAL.milk, 'opacity=".6"') + fill(blob(x + 2, y - 7, 6, 4, 30 + i, .3, 7), PAL.ochre); }
    }
    g += in_;
    return Gt(o.x || 0, o.y || 0, (o.s || 1) * k, 0, g);
  };

  // ───────── PROP.warmthBasket7: the chapel's WINTER WARMTH basket (b09-b14) ─────────
  // A big woven basket heaped with knitted scarves and folded blankets, a paper tag WINTER WARMTH with a little heart.
  // Origin: base centre; 160 x 130 (heap to ~-170) at s 1. o: fill 0..1 (heap height, default 1), coin (a coin lying on
  // top: true, or 0..1 to fade in), tag (default true), t
  PROP.warmthBasket7 = (o = {}) => {
    const t = o.t || 0, fl = clamp(o.fill === undefined ? 1 : o.fill);
    const B = 'M-76 -112Q-80 -40 -62 -6Q-58 0 -50 0H50Q58 0 62 -6Q80 -40 76 -112Z';
    let g = shadowV(0, 2, 88, 10, .55);
    // the heap: folded blanket stripes and knitted scarves draped over the rim
    const hy = -112 - fl * 48;
    if (fl > 0) {
      g += fill(`M-70 -108Q-60 ${f1(hy - 4)} -10 ${f1(hy)}Q50 ${f1(hy - 8)} 70 -108Z`, PAL.plumLit) + clipFill(`M-70 -108Q-60 ${f1(hy - 4)} -10 ${f1(hy)}Q50 ${f1(hy - 8)} 70 -108Z`, `M-80 ${f1(hy + 14)}H80V${f1(hy + 22)}H-80ZM-80 ${f1(hy + 30)}H80V${f1(hy + 36)}H-80Z`, PAL.milk, .8);
      g += fill(`M-60 -110Q-50 ${f1(hy + 6)} 10 ${f1(hy + 12)}Q40 ${f1(hy + 14)} 20 -108Z`, PAL.tealLit) + pat(`M-60 -110Q-50 ${f1(hy + 6)} 10 ${f1(hy + 12)}Q40 ${f1(hy + 14)} 20 -108Z`, 'chev', 'l', .45);
      g += fill(`M10 -110Q20 ${f1(hy + 16)} 60 ${f1(hy + 20)}Q74 ${f1(hy + 30)} 66 -110Z`, PAL.coral) + pat(`M10 -110Q20 ${f1(hy + 16)} 60 ${f1(hy + 20)}Q74 ${f1(hy + 30)} 66 -110Z`, 'zigzag', 'l', .4);
      // a striped scarf end hanging over the rim, with fringe
      g += fill('M-58 -112Q-66 -80 -60 -50L-44 -52Q-48 -80 -42 -112Z', PAL.ochreLit) + clipFill('M-58 -112Q-66 -80 -60 -50L-44 -52Q-48 -80 -42 -112Z', 'M-70 -96H-30V-88H-70ZM-70 -76H-30V-68H-70Z', PAL.verm, .9) + strokeP('M-58 -50v8M-54 -51v8M-50 -51v8M-46 -52v8', PAL.ochreLit, 2, 'stroke-linecap="round"');
      if (o.coin) g += Gt(8, hy + 10, 1, 0, coinFlat(0, 0, 14), o.coin === true ? '' : `opacity="${f2(clamp(o.coin))}"`);
    }
    g += fill(B, PAL.woodLit) + clipFill(B, 'M30 -120H90V10H24Z', PAL.wood) + pat(B, 'weave', 'd', .22);
    g += fill('M-80 -116Q0 -104 80 -116V-100Q0 -88 -80 -100Z', PAL.wood) + fill('M-80 -116Q0 -104 80 -116V-111Q0 -99 -80 -111Z', PAL.woodLit);
    let wv = ''; for (let y = -84; y < -6; y += 16) wv += `M-74 ${y}Q0 ${y + 10} 74 ${y}`;
    g += strokeP(wv, PAL.woodDk, 2.2, 'opacity=".45"');
    if (o.tag !== false) g += Gt(58, -74, 1, 8 + Math.sin(t * 2) * 3, strokeP('M-6 -30L0 -14', PAL.inkSoft, 1.6) + fill('M-26 -14H26V22H-26Z', PAL.milk) + fill('M-26 -14H26V-6H-26Z', PAL.paper2) + txt(0, 2, 'WINTER', 10, PAL.plum, { font: 'Fraunces', weight: 900 }) + txt(0, 14, 'WARMTH', 10, PAL.plum, { font: 'Fraunces', weight: 900 }) + icon7('heart', 18, -10, .2, PAL.coralDk));
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };

  // ───────── PROP.chalkBars7: the Seed Lab chalkboard's jar bars (s11) ─────────
  // Drawn in chalk for the lab board (slate x 1200..1800, y 190..570: pass x 1200, y 190). Three rows: the icon, the
  // word, ten chalk cells with 1 / 3 / 6 filled, and "1 of 10 = 10%". o: x, y, s, p 0..1 (writes row by row), hl
  // ('give'|'save'|'spend': a chalk circle round that row), title (default 'TEN COINS')
  PROP.chalkBars7 = (o = {}) => {
    const p = clamp(o.p === undefined ? 1 : o.p);
    const rows = [['give', 1, '1 of 10 = 10%'], ['save', 3, '3 of 10 = 30%'], ['spend', 6, '6 of 10 = 60%']];
    let g = '';
    const tt = o.title === undefined ? 'TEN COINS' : o.title;
    if (tt) g += opq(clamp(p * 6), txt(300, 54, tt, 34, CHK7, { font: 'Patrick Hand', weight: 400, op: .92 }) + strokeP('M210 66Q300 72 390 64', CHK7, 3, 'opacity=".7" stroke-linecap="round"'));
    rows.forEach(([k, n, s], i) => {
      const r = clamp(p * 3 - i), y = 128 + i * 98;
      if (r <= 0) return;
      g += opq(clamp(r * 4), `<g opacity=".9">${icon7(k, 40, y - 4, .8, CHK7, '#33503f')}</g>` + txt(120, y + 10, WORD7[k], 30, CHK7, { font: 'Patrick Hand', weight: 400, op: .93 }));
      for (let c = 0; c < 10; c++) {
        const cr = clamp(r * 12 - 1 - c * .8), x = 176 + c * 22;
        if (cr <= 0) continue;
        g += strokeP(`M${x} ${y - 18}h18v34h-18Z`, CHK7, 2.6, `opacity="${f2(.85 * cr)}" stroke-linejoin="round"`);
        if (c < n) g += fill(`M${x + 3} ${y - 15}h12v28h-12Z`, CHK7, `opacity="${f2(.75 * cr)}"`) + strokeP(`M${x + 3} ${y + 8}l12 -12M${x + 3} ${y - 4}l9 -9`, '#2f4a3a', 1.6, `opacity="${f2(.5 * cr)}"`);
      }
      g += opq(clamp(r * 3 - 2), txt(580, y + 9, s, 26, CHK7, { font: 'Patrick Hand', weight: 400, anchor: 'end', op: .93 }));
      if (o.hl === k) g += strokeP(`M14 ${y - 36}Q300 ${y - 50} 586 ${y - 30}Q600 ${y + 4} 580 ${y + 32}Q300 ${y + 44} 18 ${y + 30}Q2 ${y} 14 ${y - 36}`, PAL.honeyLit, 3.4, 'opacity=".85" stroke-linecap="round"');
    });
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };

  // ───────── PROP.coinRow7: the row of ten shiny coins on the lab bench (s00-s10) ─────────
  // Origin: the row's centre; coins 34 apart, standing on edge in little ridges. o: n (10), taken (how many already
  // dropped into jars, taken from the left), lift {i, p}: coin i rising 0..1 (to y -60) before Bea takes it, t
  PROP.coinRow7 = (o = {}) => {
    const n = o.n || 10, tk = o.taken || 0, gap = o.gap || 34, t = o.t || 0;
    let g = '';
    for (let i = tk; i < n; i++) { const x = (i - (n - 1) / 2) * gap, up = o.lift && o.lift.i === i ? Ease.out(clamp(o.lift.p)) * 60 : 0; g += shadowV(x, 2, 14, 3, .4) + coinV(x, -14 - up, 13, { spin: .3 + Math.sin(t * 1.5 + i) * .1 }); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };
  PROP.coinRow7.at = (i, n = 10, gap = 34) => (i - (n - 1) / 2) * gap;

  // ───────── PROP.seedPouch7: the drawstring seed pouch, kept apart from the jars (s18, b16-b20, z00) ─────────
  // Origin: base centre; 70 x 84 at s 1. o: tag (string on a paper tag, e.g. "GRANDPA'S SEED COIN: AT WORK!"), coin
  // (the seed coin peeking out of the open mouth), open 0..1, glow 0..1, t
  PROP.seedPouch7 = (o = {}) => {
    const t = o.t || 0, op = clamp(o.open || 0), gl = clamp(o.glow || 0);
    const P = `M-30 -4Q-38 -40 -14 ${f1(-62 - op * 4)}L14 ${f1(-62 - op * 4)}Q38 -40 30 -4Q28 2 20 2H-20Q-28 2 -30 -4Z`;
    let g = '';
    if (gl > 0) g += ell(0, -40, 70, 70, 'url(#stGlow)', `opacity="${f2(gl)}"`);
    g += shadowV(0, 2, 36, 5, .5) + fill(P, PAL.sage) + clipFill(P, 'M10 -80H50V10H6Z', PAL.sageDk) + clipFill(P, 'M-50 -80H-16Q-30 -40 -22 10H-50Z', PAL.sageLit) + pat(P, 'weave', 'd', .12);
    if (o.coin) g += coinV(0, -66 - op * 8, 12, { glow: .3 });
    g += fill(`M-18 ${f1(-62 - op * 4)}Q0 ${f1(-52 - op * 4)} 18 ${f1(-62 - op * 4)}L22 ${f1(-68 - op * 10)}Q0 ${f1(-58 - op * 12)} -22 ${f1(-68 - op * 10)}Z`, PAL.sageDk);
    g += strokeP('M-14 -58Q0 -50 14 -58', PAL.verm, 3) + strokeP('M10 -56Q20 -44 14 -30M12 -56Q28 -48 26 -32', PAL.verm, 2.4, 'stroke-linecap="round"') + circ(14, -30, 3.4, PAL.vermLit) + circ(26, -32, 3.4, PAL.vermLit);
    if (o.tag) { const sz = o.tag.length > 14 ? 11 : 14; g += Gt(-6, -22, 1, -6 + Math.sin(t * 1.6) * 2, fill('M-50 -12H58V22H-50Z', PAL.milk) + fill('M-50 -12L-60 5L-50 22Z', PAL.milk) + circ(-50, 5, 3, PAL.paper3) + txt(4, o.tag.length > 14 ? 0 : 10, o.tag.length > 14 ? o.tag.split(':')[0] + ':' : o.tag, sz, INK7, { font: 'Patrick Hand', weight: 400, max: 100 }) + (o.tag.length > 14 ? txt(4, 15, (o.tag.split(':')[1] || '').trim(), sz, PAL.vermDk, { font: 'Patrick Hand', weight: 400, max: 100 }) : '')); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };

  // ───────── THE OWL'S DEEP DIVE props ─────────
  // PROP.envelope7: a paper envelope. Origin: centre; 150 x 96 at s 1. o: label ('RENT' | 'FUN' | 'BIRTHDAY MONEY' |
  // any), sealed (the flap shut with a red wax seal), photo ('sun' | 'house' | 'flower': a child's crayon picture taped on
  // the front), open 0..1 (flap up, coins showing), coins n, rot
  PROP.envelope7 = (o = {}) => {
    const op = clamp(o.open || 0);
    const E = 'M-75 -48H75V48H-75Z';
    let g = fill(E, PAL.paper3, 'transform="translate(3 4)" opacity=".45"') + fill(E, PAL.paper) + clipFill(E, 'M30 -60H90V60H26Z', PAL.paper2, .8);
    if (op > 0 && o.coins) for (let i = 0; i < Math.min(4, o.coins); i++) g += coinV(-30 + i * 20, -48 - op * 10, 12, { spin: .8 });
    g += strokeP('M-75 48L0 4L75 48', PAL.paper3, 2);
    if (op < .5) g += fill(`M-75 -48L0 ${f1(lerp(6, -48, op * 2))}L75 -48Z`, PAL.paper2) + strokeP(`M-75 -48L0 ${f1(lerp(6, -48, op * 2))}L75 -48`, PAL.paper3, 2);
    else g += fill(`M-75 -48L0 ${f1(lerp(-48, -110, (op - .5) * 2))}L75 -48Z`, PAL.paper2);
    if (o.sealed) g += circ(0, 4, 13, PAL.vermDk) + circ(-1, 3, 10.5, PAL.verm) + icon7('heart', 0, 4, .24, PAL.vermLit);
    if (o.photo) { const pc = { sun: PAL.honeyLit, house: PAL.coralLit, flower: PAL.roseLit }[o.photo] || PAL.honeyLit; let pic = fill('M-26 -20H26V20H-26Z', PAL.milk) + fill('M-22 -16H22V16H-22Z', lit(PAL.sky, .3)); if (o.photo === 'sun') pic += circ(8, -4, 8, PAL.gold) + strokeP('M8 -16v-4M19 -4h4M16 -12l3 -3', PAL.gold, 2) + fill('M-22 16Q0 6 22 16Z', PAL.sage); else if (o.photo === 'house') pic += fill('M-12 14V0L0 -10L12 0V14Z', PAL.coral) + fill('M-3 14V6H3V14Z', PAL.woodDk) + fill('M-22 16H22V14H-22Z', PAL.sage); else pic += strokeP('M0 16V0', PAL.moss, 2) + GEO.flower(0, -4, 5, pc, { center: PAL.ochre }); g += Gt(36, 12, 1, 8, pic + fill('M-8 -24H8V-17H-8Z', PAL.honeyLit, 'opacity=".7"')); }
    if (o.label) g += txt(o.photo ? -22 : 0, 34, o.label, o.label.length > 8 ? 15 : 20, INK7, { font: 'Patrick Hand', weight: 400, max: o.photo ? 90 : 130 });
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // PROP.parchment7: a parchment page dated 1760 with three rules written by a quill (the quote, no people).
  // Origin: centre; 420 x 300 at s 1. o: p 0..1 (the quill writes the date, then each rule), quill (default true), t
  const RULES7 = ['Gain all you can.', 'Save all you can.', 'Give all you can.'];
  PROP.parchment7 = (o = {}) => {
    const t = o.t || 0, p = clamp(o.p === undefined ? 1 : o.p);
    const Pd = 'M-206 -144Q-190 -152 -160 -146L190 -150Q210 -146 206 -130L210 140Q196 152 170 146L-180 150Q-206 146 -204 130Z';
    let g = fill(Pd, PAL.paper3, 'transform="translate(5 6)" opacity=".45"') + fill(Pd, '#f2e2bd') + clipFill(Pd, 'M120 -170H230V170H110Z', '#e6d2a8', .8) + pat(Pd, 'dots', 'd', .04);
    g += strokeP('M-206 -144Q-220 -120 -200 -110', '#e0cba0', 6, 'stroke-linecap="round"');
    const seg = [clamp(p * 4), clamp(p * 4 - 1), clamp(p * 4 - 2), clamp(p * 4 - 3)];
    const write = (x, y, s, size, r, col, anchor) => r <= 0 ? '' : clipG(`M${x - 10} ${y - size}H${f1(x - 10 + r * (s.length * size * .4 + 20))}V${y + size * .4}H${x - 10}Z`, txt(x, y, s, size, col, { font: 'Patrick Hand', weight: 400, anchor: 'start' }));
    g += write(-60, -90, '1760', 48, seg[0], PAL.woodDk, 'start') + strokeP('M-70 -76Q0 -70 70 -78', PAL.woodDk, 2.4, `opacity="${f2(seg[0] * .6)}"`);
    RULES7.forEach((r, i) => { g += write(-150, -20 + i * 56, `${i + 1}. ${r}`, 32, seg[i + 1], INK7, 'start'); });
    if (o.quill !== false) {
      let qi = seg.findIndex(v => v < 1); if (qi < 0) qi = 3;
      const r = seg[qi], qx = qi === 0 ? -60 + r * 110 : -150 + r * 270, qy = qi === 0 ? -90 : -20 + (qi - 1) * 56;
      const wig = p < 1 ? Math.sin(t * 18) * 3 : 0;
      g += Gt(qx + wig, qy, .8, 6, fill('M0 0L4 -14Q30 -90 90 -130Q70 -70 16 -12Z', PAL.milk) + fill('M4 -14Q30 -90 90 -130Q50 -80 12 -8Z', PAL.paper2) + strokeP('M2 -6Q40 -70 88 -128', PAL.paper3, 1.6) + fill('M-1 2L2 -12L6 -10Z', INK7));
      g += Gt(170, 110, 1, 0, fill('M-22 0Q-24 -30 0 -32Q24 -30 22 0Z', PAL.slate) + ell(0, -32, 16, 4, INK7) + fill('M-26 0H26V6H-26Z', PAL.slateDk));
    }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // PROP.trainingBike7: a small bicycle with training wheels rolling across the desk (the tithe as "training wheels").
  // Origin: between the wheels on the ground; 220 x 140 at s 1. o: roll (distance rolled, px: turns the wheels),
  // tilt 0..1 (leans onto a training wheel), t
  PROP.trainingBike7 = (o = {}) => {
    const rl = o.roll || 0, a = rl / 46 * 57.3, tl = (o.tilt || 0) * 5;
    const wheel = (x, y, r, sp) => circ(x, y, r, PAL.slateDk) + circ(x, y, r - 6, lit(PAL.sky, .4)) + Gt(x, y, 1, sp, strokeP(`M${-r + 6} 0H${r - 6}M0 ${-r + 6}V${r - 6}M${-(r - 6) * .7} ${-(r - 6) * .7}L${(r - 6) * .7} ${(r - 6) * .7}M${-(r - 6) * .7} ${(r - 6) * .7}L${(r - 6) * .7} ${-(r - 6) * .7}`, PAL.greyL, 2)) + circ(x, y, 5, PAL.grey);
    let g = shadowV(0, 2, 120, 8, .45);
    g += wheel(-62, -46, 46, a) + wheel(74, -46, 46, a);
    g += wheel(-100, -18, 18, a * 2.4) + strokeP('M-62 -46L-100 -18', PAL.greyD, 5);
    g += strokeP('M-62 -46L-6 -46L28 -104L-34 -104Z M-6 -46L-34 -104M74 -46L40 -128', PAL.coral, 8, 'stroke-linejoin="round"') + strokeP('M-62 -47L-6 -47', PAL.coralLit, 2.6);
    g += fill('M-48 -114H-14Q-10 -106 -18 -104H-46Q-52 -106 -48 -114Z', PAL.woodDk) + strokeP('M-34 -104V-112', PAL.greyD, 5);
    g += strokeP('M40 -128L28 -134M40 -128Q50 -136 62 -134', PAL.greyD, 5, 'stroke-linecap="round"') + fill(ellD(64, -134, 8, 4), PAL.plum);
    g += circ(-6, -46, 9, PAL.greyD) + strokeP(`M-6 -46L${f1(-6 + Math.cos(a / 57.3) * 14)} ${f1(-46 + Math.sin(a / 57.3) * 14)}`, PAL.greyD, 4);
    g += fill('M76 -112Q90 -118 96 -108Q88 -100 76 -104Z', PAL.honeyLit);
    return Gt(o.x || 0, o.y || 0, o.s || 1, tl, g);
  };
  // PROP.honeycomb7: a honeycomb with two little worker bees (not Bea): one adds a drop of honey to a cell, then they
  // high-five. Origin: the comb's centre; 300 x 220 at s 1. o: fill 0..1 (cells filled with honey), drop 0..1 (the drop
  // falls into the centre cell), high5 0..1 (the bees meet, palms up, a little star), t
  PROP.honeycomb7 = (o = {}) => {
    const t = o.t || 0, fl = clamp(o.fill === undefined ? .6 : o.fill), dr = o.drop, hf = clamp(o.high5 || 0);
    let g = '';
    const R = 24, cells = [];
    for (let row = -2; row <= 2; row++) for (let col = -3; col <= 3; col++) { const x = col * R * 1.74 + (row % 2 ? R * .87 : 0), y = row * R * 1.5; if (Math.hypot(x / 150, y / 100) < 1.02) cells.push([x, y]); }
    const hexD = (x, y, r) => 'M' + [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i + Math.PI / 6; return P2(x + Math.cos(a) * r, y + Math.sin(a) * r); }).join('L') + 'Z';
    cells.forEach(([x, y], i) => { g += fill(hexD(x, y, R), PAL.ochreDk) + fill(hexD(x, y, R - 3.5), hash(i * 7.3) < fl ? PAL.honey : lit(PAL.honeyLit, .35)); if (hash(i * 7.3) < fl) g += fill(hexD(x - 4, y - 4, R * .36), PAL.goldLit, 'opacity=".7"'); });
    if (dr > 0 && dr < 1) g += drop7(0, lerp(-140, 0, Ease.in(dr)), 1.3, 1).replace(/#cfe6ec/g, PAL.gold);
    if (dr >= 1) g += fill(hexD(0, 0, R * .5), PAL.goldLit);
    const bee = (x, y, f, arm) => { let b = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f} 1)">`; const wf = Math.sin(t * 40) * .3 + .7; b += ell(-6, -22, 12, 7 * wf, PAL.milk, 'opacity=".75"') + ell(6, -22, 10, 6 * wf, PAL.milk, 'opacity=".6"'); b += ell(0, 0, 20, 14, PAL.honeyLit) + clipFill(ellD(0, 0, 20, 14), 'M-12 -20h7v40h-7ZM2 -20h7v40h-7Z', INK7) + circ(20, -6, 10, PAL.honeyLit) + circ(23, -8, 2.2, INK7) + strokeP('M20 -14q2 -10 8 -12M16 -14q-2 -10 2 -14', INK7, 1.6, 'stroke-linecap="round"') + strokeP(`M14 4L${f1(24 + arm * 6)} ${f1(-2 - arm * 18)}`, INK7, 2.4, 'stroke-linecap="round"'); return b + '</g>'; };
    const bx = lerp(150, 42, hf), by = -110 + Math.sin(t * 5) * 4;
    g += bee(-bx, by, 1, hf) + bee(bx, by + 4, -1, hf);
    if (hf > .85) g += star4(0, by - 30, 12 * (hf - .85) / .15, '#fff6d0', 1);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };
  // PROP.bookShelf7: a low freestanding bookcase for the library floor (Hazel hides behind it, only her ears showing:
  // draw her first, then this). Origin: base centre; 312 x 240 at s 1 (top at PROP.bookShelf7.TOP = -240)
  PROP.bookShelf7 = (o = {}) => {
    const S = 'M-150 0V-230H150V0Z';
    let g = shadowV(0, 2, 170, 10, .5) + fill(S, PAL.woodDk) + fill('M-136 -216H136V-14H-136Z', PAL.bark) + clipFill(S, 'M110 -240H160V10H110Z', dk(PAL.woodDk, .14));
    const BOOKS = [PAL.coral, PAL.teal, PAL.slate, PAL.ochre, PAL.sageDk, PAL.plum, PAL.wood, PAL.paper2];
    [-114, -14].forEach((y, r) => {
      let x = -132; const rr = RR(40 + r);
      while (x < 120) { const w = 16 + rr() * 14, h = 64 + rr() * 22, c = BOOKS[Math.floor(rr() * BOOKS.length)], lean = x > 60 && rr() > .6 ? 8 : 0; g += Gt(x, y, 1, lean, fill(`M0 0V${f1(-h)}H${f1(w)}V0Z`, c) + fill(`M${f1(w * .6)} 0V${f1(-h)}H${f1(w)}V0Z`, dk(c, .14)) + fill(`M0 ${f1(-h + 12)}H${f1(w)}V${f1(-h + 17)}H0Z`, PAL.goldLit, 'opacity=".7"')); x += w + 2 + lean; }
      g += fill(rect(-140, y, 280, 12), PAL.woodDk) + fill(rect(-140, y, 280, 4), PAL.woodLit);
    });
    g += fill('M-156 -240H156V-222H-156Z', PAL.wood) + fill('M-156 -240H156V-235H-156Z', PAL.woodLit);
    return Gt(o.x || 0, o.y || 0, o.s || 1, 0, g);
  };
  PROP.bookShelf7.TOP = -240;

  // ───────── RECAP / CHALLENGE props ─────────
  // PROP.catalog7: SPARKLE & CO. catalog with the diamond-studded scarf on the cover (q12: Sammy hides it behind his
  // back). Origin: centre; 120 x 160 at s 1. o: sparkle 0..1 (glitter twinkles), rot, t
  PROP.catalog7 = (o = {}) => {
    const t = o.t || 0, sp = o.sparkle === undefined ? 1 : o.sparkle;
    const C = 'M-60 -80H60V80H-60Z';
    let g = fill(C, dk(PAL.plum, .1), 'transform="translate(3 4)" opacity=".4"') + fill(C, PAL.plum) + clipFill(C, 'M30 -90H70V90H26Z', PAL.plumDk) + fill('M-60 -80H-52V80H-60Z', PAL.plumLit);
    g += txt(0, -52, 'SPARKLE & CO.', 15, PAL.goldLit, { font: 'Fraunces', weight: 900, max: 106 }) + txt(0, 66, 'NEW! LUXURY', 11, PAL.milk, { font: 'Fraunces', weight: 800 });
    g += strokeP('M-34 -34Q-38 0 0 4Q38 0 34 -34', PAL.milk, 12, 'stroke-linecap="round"') + fill('M2 0Q-6 20 -10 44L2 46Q6 22 12 2Z', PAL.milk) + fill('M10 0Q16 20 22 40L32 36Q24 18 18 -2Z', lit(PAL.paper3, .3)) + [[-32, -20], [-22, -4], [-6, 2], [12, 0], [26, -8], [34, -26], [-4, 24], [20, 24], [-8, 40]].map(([x, y], i) => Gt(x, y, 1, 45, fill('M-4 -4H4V4H-4Z', i % 2 ? '#bfe8f0' : '#ffffff'))).join('');
    for (let i = 0; i < 5; i++) { const k = (t * .8 + i * .2) % 1, x = -44 + hash(i * 3.3) * 88, y = -70 + hash(i * 5.1) * 140; g += star4(x, y, 3 + 5 * Math.sin(k * Math.PI), '#fff6d0', sp * Math.sin(k * Math.PI)); }
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // PROP.tape7: a roll of sticky tape (the Challenge). Origin: centre; 64 x 64 at s 1. o: pull 0..1 (a strip pulled out)
  PROP.tape7 = (o = {}) => {
    let g = circ(0, 0, 32, PAL.paper3) + circ(0, 0, 30, '#e8e0c8') + lune(0, 0, 30, 30, 320, 120, '#d6cba8') + circ(0, 0, 16, PAL.woodLit) + circ(0, 0, 12, dk(PAL.paper, .06));
    if (o.pull) g += fill(`M28 -8L${f1(28 + o.pull * 70)} ${f1(-14 - o.pull * 10)}L${f1(30 + o.pull * 70)} ${f1(-2 - o.pull * 10)}L30 4Z`, '#f0ead6', 'opacity=".9"');
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, g);
  };
  // PROP.beeShadow7: a bee's soft shadow zipping across a surface (a13: it crosses the jars). Origin: centre; 90 x 40.
  // o: op (default .35), t (the wings flicker)
  PROP.beeShadow7 = (o = {}) => {
    const t = o.t || 0, w = .6 + .4 * Math.sin(t * 50);
    const g = ell(0, 0, 26, 14, '#3a2a22') + ell(24, -4, 11, 9, '#3a2a22') + ell(-6, -18, 18, 9 * w, '#3a2a22') + ell(8, -20, 14, 7 * w, '#3a2a22') + strokeP('M30 -10q6 -10 14 -10M28 -12q0 -12 6 -16', '#3a2a22', 2.4);
    return Gt(o.x || 0, o.y || 0, o.s || 1, o.rot || 0, `<g opacity="${f2(o.op === undefined ? .35 : o.op)}">${g}</g>`);
  };

  /* ═════════════════════════════ ICONS (±50 px, for FX.vocab / badges) ═════════════════════════════ */
  const ig7 = (s, c) => `<g transform="scale(${s})">${c}</g>`;
  ICON.hand7 = (s = 1) => ig7(s, Gt(0, 0, 1.6, 0, fill(handD, PAL.rose) + clipFill(handD, 'M6 -30H30V30H4Z', PAL.coralDk, .45) + strokeP('M-9 -2V6M-1 -4V5M7 -3V5', PAL.roseLit, 1.6, 'stroke-linecap="round"')));
  ICON.acorn7 = (s = 1) => ig7(s, Gt(0, 0, 1.6, 0, fill(acornNutD, PAL.ochre) + clipFill(acornNutD, 'M4 -10H20V30H2Z', PAL.ochreDk) + fill(acornCapD, PAL.woodDk) + pat(acornCapD, 'lattice', 'l', .35) + fill('M-1.5 -20Q0 -28 4 -29L5 -26Q2 -25 1.5 -20Z', PAL.woodDk)));
  ICON.basket7 = (s = 1) => ig7(s, Gt(0, 0, 1.6, 0, strokeP('M-16 -4C-16 -26 16 -26 16 -4', PAL.wood, 4, 'stroke-linecap="round"') + ball(-6, -8, 7, PAL.coral) + ball(7, -9, 6, PAL.honeyLit) + fill(basketD, PAL.woodLit) + clipFill(basketD, 'M8 -10H30V30H6Z', PAL.wood) + pat(basketD, 'weave', 'd', .3)));
  ICON.jars7 = (s = 1) => ig7(s, Gt(0, 30, .36, 0, PROP.jars7({ gap: 118, coins: { give: 1, save: 3, spend: 6 } })));
  // FIRSTFRUITS: the first and best sheaf, glowing, set apart in front of the rest
  ICON.firstfruits7 = (s = 1) => ig7(s, [-26, -12].map(x => Gt(x, 30, .5, -6, sheaf7(0, 0, 1, PAL.ochre))).join('') + ell(12, -6, 44, 44, 'url(#stGlow)', 'opacity=".9"') + Gt(14, 36, .7, 0, sheaf7(0, 0, 1, PAL.goldLit)) + star4(34, -34, 8, '#fff6d0'));
  // SAVE: an acorn inside a little jar
  ICON.save7 = (s = 1) => ig7(s, Gt(0, 40, .62, 0, PROP.jar7({ kind: 'plain', label: false })) + Gt(0, 14, .8, 0, fill(acornNutD, PAL.ochre) + fill(acornCapD, PAL.woodDk)));
  // TITHE: ten coins, the first one glowing and lifted out
  ICON.tithe7 = (s = 1) => ig7(s, ell(-36, -14, 30, 30, 'url(#stGlow)') + coinV(-36, -16, 13, { glow: .5 }) + [0, 1, 2].map(r => [0, 1, 2].map(c => coinFlat(-4 + c * 24 + (r % 2) * 6, 30 - r * 10, 11)).join('')).join('') + txt(-36, 10, '1', 15, INK7, { font: 'Fraunces', weight: 900 }) + txt(22, -8, '10', 15, INK7, { font: 'Fraunces', weight: 900 }));
  // GENEROSITY: an open hand with a heart rising from it
  ICON.generosity7 = (s = 1) => ig7(s, Gt(0, 14, 1.3, 0, fill(handD, PAL.rose) + clipFill(handD, 'M6 -30H30V30H4Z', PAL.coralDk, .45)) + Gt(2, -30, .9, 0, icon7('heart', 0, 0, 1, PAL.verm)) + star4(30, -40, 7, PAL.goldLit));

  /* ═════════════════════════════ SETS (dressing on recurring sets; no new locations needed) ═════════════════════════════ */
  const E7 = SETS.e7 = { BOX: {}, at: {} };
  const BOX_O7 = { x: -400, y: -200, w: 3200, h: 1500 }, BOX_FULL7 = { x: -200, y: -200, w: 2320, h: 1480 };
  E7.BOX.market = BOX_O7; E7.BOX.nest = BOX_FULL7;

  // ───────── 1. MARKET DAY AT THE TRADING POST (cold open c00-c07) ─────────
  // Dressing over the Trading Post steps (SETS.postStepsBack / postSteps / postStepsFront, plates post_back d .45,
  // post_mid d 1, post_front d 1.2; BOX {-400,-200,3200,1500}). Steps landmarks: door x 985..1215 (centre 1100), porch
  // top y 820 from x 380, step 2 top 882, step 1 top 944, street y 1000, windows x 560..860 / 1340..1640 (y 380..640).
  // E7.market() (plate e7_market, over post_mid at d 1): a fruit-and-bread stall and a flower stand on the plaza past the
  // corner, the MARKET DAY A-frame board by the left newel post, produce baskets on the steps. E7.marketFront() (plate
  // e7_market_front, d 1.2): baskets and a sack framing the bottom corners. E7.marketLive(t, o): a second bunting line,
  // the stall valances fluttering, drifting petals.
  const AWN7 = [PAL.teal, PAL.milk];
  function stall7(x, y, k, o = {}) {
    const c = o.cols || AWN7;
    let g = shadowV(0, 4, 190, 14, .45);
    g += fill('M-168 0V-250H-154V0ZM154 0V-250H168V0Z', PAL.woodDk) + fill('M-168 -250V0H-162V-250ZM154 -250V0H160V-250Z', PAL.wood);
    // the counter with produce
    g += fill('M-180 -110H180V0H-180Z', PAL.wood) + fill('M-180 -110H180V-96H-180Z', PAL.woodLit) + clipFill('M-180 -110H180V0H-180Z', 'M100 -120H200V10H96Z', PAL.woodDk) + pat('M-180 -96H180V0H-180Z', 'stripes', 'd', .08);
    const bask = (bx, fr, fc) => { let b = fill(`M${bx - 44} -110Q${bx - 46} -144 ${bx - 40} -150H${bx + 40}Q${bx + 46} -144 ${bx + 44} -110Z`, PAL.woodLit) + pat(`M${bx - 44} -110Q${bx - 46} -144 ${bx - 40} -150H${bx + 40}Q${bx + 46} -144 ${bx + 44} -110Z`, 'weave', 'd', .2); for (let i = 0; i < 5; i++) b += fr(bx - 30 + i * 15, -156 - (i % 2) * 8, fc); return b; };
    g += bask(-110, (px, py, fc) => ball(px, py, 12, fc), PAL.coral) + bask(0, (px, py, fc) => ell(px, py, 11, 13, fc) + lune(px, py, 11, 13, 300, 120, PAL.plum) + fill(`M${px} ${py - 12}l-5 -10l5 3l4 -9l1 12z`, PAL.moss), PAL.plumLit);
    g += bask(110, (px, py, fc) => ell(px, py + 2, 14, 10, fc) + lune(px, py + 2, 14, 10, 330, 150, PAL.ochreDk) + strokeP(`M${px - 8} ${py}q8 -5 16 0`, PAL.ochreDk, 1.4), PAL.ochre);
    g += Gt(0, -62, 1, 0, fill('M-44 -16H44V16H-44Z', PAL.milk) + txt(0, 7, o.sign || 'FRESH TODAY', 14, PAL.plum, { font: 'Fraunces', weight: 900, max: 80 }));
    // the striped awning and valance
    const n = 8, w = 380 / n;
    for (let i = 0; i < n; i++) { const xa = -190 + i * w, col = c[i % 2]; const d = `M${f1(xa)} -300L${f1(xa + w)} -300L${f1(xa + w + 6)} -246Q${f1(xa + w / 2 + 3)} -228 ${f1(xa + 6)} -246Z`; g += fill(d, col) + clipFill(d, `M${f1(xa + w * .55)} -310H${f1(xa + w + 10)}V-220H${f1(xa + w * .55)}Z`, dk(col, .1)); }
    g += fill('M-196 -306H196V-296H-196Z', PAL.woodDk);
    return Gt(x, y, k, 0, g);
  }
  function flowerStand7(x, y, k) {
    let g = shadowV(0, 4, 100, 10, .45) + fill('M-80 0L-70 -90H70L80 0Z', PAL.sageDk) + clipFill('M-80 0L-70 -90H70L80 0Z', 'M30 -100H90V10H24Z', dk(PAL.sageDk, .14)) + fill('M-84 -96H84V-86H-84Z', PAL.wood);
    const cols = [PAL.coral, PAL.ochreLit, PAL.roseLit, PAL.milk, PAL.plumLit];
    [-50, 0, 50].forEach((bx, i) => { g += fill(`M${bx - 20} -92L${bx - 16} -130H${bx + 16}L${bx + 20} -92Z`, PAL.slate) + fill(`M${bx + 4} -92L${bx + 6} -130H${bx + 16}L${bx + 20} -92Z`, PAL.slateDk); for (let j = 0; j < 6; j++) { const fx = bx - 18 + j * 7, fy = -150 - (j % 3) * 14; g += strokeP(`M${bx} -128L${fx} ${fy}`, PAL.moss, 2) + GEO.flower(fx, fy, 5.5, cols[(i + j) % 5], { center: PAL.ochreDk }); } });
    return Gt(x, y, k, 0, g);
  }
  function aBoard7(x, y, k) {
    let g = shadowV(0, 2, 70, 7, .5) + fill('M-58 0L-40 -170H40L58 0H46L30 -156H-30L-46 0Z', PAL.woodDk) + fill('M-44 -8L-30 -156H30L44 -8Z', '#33503f') + fill('M-50 -166H50V-176H-50Z', PAL.wood);
    g += txt(0, -124, 'MARKET', 22, CHK7, { font: 'Patrick Hand', weight: 400 }) + txt(0, -98, 'DAY!', 26, PAL.honeyLit, { font: 'Patrick Hand', weight: 400 }) + txt(0, -62, 'fresh bread', 14, CHK7, { font: 'Patrick Hand', weight: 400 }) + txt(0, -42, 'apples · honey', 14, CHK7, { font: 'Patrick Hand', weight: 400 });
    g += GEO.flower(-24, -20, 5, PAL.coralLit, { center: PAL.ochre }) + GEO.flower(22, -22, 5, PAL.honeyLit, { center: PAL.ochre });
    return Gt(x, y, k, 0, g);
  }
  function crateOf7(x, y, k, fruit) {
    let g = shadowV(0, 2, 60, 6, .5) + fill('M-50 0V-46H50V0Z', PAL.woodLit) + clipFill('M-50 0V-46H50V0Z', 'M24 -50H60V4H20Z', PAL.wood) + strokeP('M-50 -30H50M-50 -14H50', PAL.wood, 3);
    const r = RR(Math.round(x));
    for (let i = 0; i < 7; i++) { const fx = -36 + (i % 4) * 24 + (i > 3 ? 12 : 0), fy = -52 - (i > 3 ? 14 : 0); g += fruit === 'carrot' ? Gt(fx, fy, 1, -30 + r() * 60, fill('M-5 0L5 0L0 30Z', PAL.coral) + fill('M-3 0Q-8 -12 -2 -14L0 -2Q3 -14 8 -10L3 0Z', PAL.moss)) : fruit === 'pumpkin' ? oval(fx, fy, 14, 11, PAL.ochre) + fill(`M${fx - 1} ${fy - 11}l2 -6l2 1z`, PAL.moss) : ball(fx, fy, 12, PAL.coral); }
    return Gt(x, y, k, 0, g);
  }
  E7.market = () => {
    let s = '';
    s += stall7(-40, 930, .82, { sign: 'APPLES · 1 COIN' }) + flowerStand7(170, 930, .72);
    s += aBoard7(350, 1012, .9);
    s += crateOf7(620, 882, .8, 'carrot') + crateOf7(1580, 882, .8, 'pumpkin') + crateOf7(900, 820, .72, 'apple');
    return STYLE.paint(s, 'paint');
  };
  E7.marketFront = () => {
    let s = '';
    s += Gt(-120, 1190, 1.3, 0, PROP.warmthBasket7({ fill: 0, tag: false })) + crateOf7(120, 1200, 1.25, 'apple');
    s += Gt(2380, 1200, 1.3, 0, fill('M-70 0C-92 -80 -84 -170 -56 -210L56 -210C84 -170 92 -80 70 0Z', '#d6bf92') + clipFill('M-70 0C-92 -80 -84 -170 -56 -210L56 -210C84 -170 92 -80 70 0Z', 'M22 -220H100V10H18Z', '#bda578') + fill(rect(-76, -132, 152, 12), PAL.woodDk, 'opacity=".7"') + ell(0, -210, 56, 14, dk('#d6bf92', .4)) + ell(0, -212, 46, 9, PAL.honey));
    for (let i = 0; i < 6; i++) s += GEO.tuft(-300 + i * 90, 1200 + (i % 2) * 20, 1.5, { col: i % 2 ? PAL.moss : PAL.sageDk, seed: 70 + i });
    return STYLE.paint(s, 'paint');
  };
  E7.marketLive = (t, o = {}) => {
    let s = GEO.bunting(420, 330, 1840, 310, 70, 14, [PAL.verm, PAL.honeyLit, PAL.tealLit, PAL.plumLit, PAL.milk], t + 1.3);
    const r = RR(9);
    if (o.petals !== false) for (let i = 0; i < 9; i++) { const sp = 30 + r() * 30, x = ((r() * 2400 + t * sp * 2) % 2600) - 300, y = 160 + r() * 700 + Math.sin(t * 1.3 + i) * 30; s += Gt(x, y, 1, t * 90 + i * 40, ell(0, 0, 7, 4, [PAL.roseLit, PAL.milk, PAL.honeyLit][i % 3], 'opacity=".85"')); }
    return s;
  };
  E7.at.market = {
    barrel: [1290, 820],      // PROP.barrel7 base on the porch, right of the door; Sammy stands on its top at y 680 (s 1)
    cap: [1296, 882],         // PROP.buskCap7 on step 2 in front of the barrel (coins drop from ~y 640)
    turnipDoor: [1100, 820],  // Mrs. Turnip in the doorway (draw SETS.postStepsDoor({open: 1}) behind her)
    mouse: [1590, 944],       // the field mouse on step 1 (s 1.1)
    crowd: [[700, 1000], [860, 1012], [1480, 1004], [1660, 1010], [1880, 1000]],   // listeners on the street
    cam: [1200, 700, 1.35],   // a medium on Sammy, the cap and the door
  };

  // ───────── 2. THE OLD OAK (Act One, Act Two, the Steward Challenge; plates oak_back + oak_tree, evening _ev) ─────────
  // No new plate. Landmarks (oak_tree world): the root bench top ~y 815 (x 712..1090), knothole (1030,570), the trunk's
  // left edge x ~725 / right edge x ~1200 at y 760, the cast stand at y 925..940 (Grandpa x 560..600 s .62, the kids
  // x 1110..1430). Felix peeks round the trunk: draw him BETWEEN oak_back and oak_tree at peekL (his face clears the
  // left edge; slide him x 640 -> 700 to peek, back to slink away) or peekR (right edge, facing left).
  E7.at.oak = {
    jars: { x: 960, y: 816, s: .6 },        // PROP.jars7 on the root bench (gap 150 at s .6 = 90 apart: 870 / 960 / 1050)
    sammyBench: [1130, 930],                 // Sammy on the ground right of the bench, facing the jars (s .9, f -1)
    peekL: [700, 930], peekR: [1232, 930],   // Felix's feet for the trunk peeks (s .9)
    heronPath: [[-260, 935], [582, 935]],    // Pastor Heron walks in from the left (s .9), stops at x 582
    // b12-b13, the gift: the GIVE jar moved to the bench's left end, Sammy beside it tipping it LEFT (tipDir -1) onto the
    // heron's offered wingtip; the coin rolls down the wing into the basket at his feet. Use E7.tipTo() for the wingtip.
    give: { jar: [850, 826], s: .6, sammy: [934, 816], heron: [582, 935], heronS: .9 },   // sammy = his spot at tip 0
    bennyStand: [1380, 930], hazelStand: [1250, 935], grandpaStand: [580, 935],
  };
  // the heron's receive-pose wingtip (rig-local, for CH.heron o.tip) that meets a tipped jar's mouth:
  // E7.tipTo(jarX, jarY, jarS, tip, tipDir, heronX, heronY, heronS, facing (1 right | -1 left))
  E7.tipTo = (jx, jy, js, tip, dir, hx, hy, hs, f = 1) => { const [mx0, my0] = PROP.jar7.mouth(tip, dir); return [(jx + mx0 * js - hx) / hs * f - 6, (jy + my0 * js - hy) / hs + 10]; };
  // Sammy pushing the jar over: CH.sammy({pose: 'present', f: -dir, y: sammyY, ...E7.pushTo(...)}) gives his x and
  // wing lift so both wings rest on the jar's far shoulder as it tips: E7.pushTo(jarX, jarY, jarS, tip, tipDir, sammyS, sammyY)
  E7.pushTo = (jx, jy, js, tip, dir = -1, ss = .9, sy = 816) => { const [px, py] = PROP.jar7.pt(-52 * dir, -78, tip, dir); return { x: f1(jx + px * js - dir * (80 * ss - 4)), lift: f2(clamp(((sy - (jy + py * js)) / ss - 58) / 34)) }; };

  // ───────── 3a. the lab chalkboard (the same board as Ep6's, drawn live) ─────────
  // E7.labBoard(t, {p 0..1, hl, board: false = chalk only}): the wooden frame (1180..1820 x 170..590), the olive slate
  // (1200..1800 x 190..570), the chalk ledge, and PROP.chalkBars7 written on it
  E7.labBoard = (t, o = {}) => {
    const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
    let s = '';
    if (o.board !== false) {
      s += fill(rr(1188, 182, 640, 420, 12), '#3a2418', 'opacity=".16"') + fill(rr(1180, 170, 640, 420, 12), PAL.wood) + fill(rect(1180, 170, 640, 8), PAL.woodLit, 'opacity=".8"') + fill(rect(1180, 578, 640, 12), PAL.woodDk, 'opacity=".7"');
      s += fill(rr(1200, 190, 600, 380, 5), '#2f4a3a') + fill(rr(1200, 190, 600, 380, 5), '#7a6e4c', 'opacity=".52"') + fill(rect(1200, 190, 600, 7), '#26402f', 'opacity=".7"');
      s += fill('M1222 540Q1300 522 1380 548Q1300 532 1222 552Z', CHK7, 'opacity=".08"') + fill('M1620 230Q1700 214 1770 236Q1700 224 1620 240Z', CHK7, 'opacity=".07"');
      s += fill(rect(1170, 588, 660, 14), PAL.woodDk) + fill(rect(1170, 588, 660, 4), PAL.wood) + fill('M1644 580H1682Q1686 580 1686 584V585Q1686 589 1682 589H1644Q1640 589 1640 585V584Q1640 580 1644 580Z', '#f6f2e6');
    }
    return s + PROP.chalkBars7({ x: 1200, y: 190, p: o.p, hl: o.hl, title: o.title });
  };

  // ───────── 3. THE SEED LAB (s00-s22; plates lab_back + lab_bench, k 1.35) ─────────
  // Bench top y 760, kids behind it at y ~800, chalkboard slate x 1200..1800 y 190..570 (PROP.chalkBars7 x 1200 y 190).
  E7.at.lab = {
    jars: { x: 700, y: 760, s: .95 },       // PROP.jars7 (jar centres 557 / 700 / 843)
    coins: [1040, 760],                      // PROP.coinRow7 (10 coins, 34 apart)
    pouch: [1260, 760],                      // PROP.seedPouch7 apart from the jars (s18)
    bea: [930, 650],                         // Bea hovering (s 1.3) between the coins and the jars
    sammy: [420, 760],                       // Sammy on the bench
    board: [1200, 190],                      // PROP.chalkBars7 origin (E7.labBoard draws the board + bars)
  };

  // ───────── 4. THE OWL'S LIBRARY (o00-o16; plates lib_back + lib_desk, k 1.3) ─────────
  E7.at.lib = {
    miniJars: { x: 800, y: 846, s: .42 },   // three tiny jars on the desk (gap 63 at s .42)
    envelopes: [[1000, 812], [1150, 806], [1290, 814]],   // PROP.envelope7 fanned on the desk (s .8)
    bike: [[1560, 846], [360, 846]],        // PROP.trainingBike7 rolls right -> left across the desk (s .55)
    shelf: [1660, 1060], shelfS: .7,        // PROP.bookShelf7 on the floor; Hazel behind it at hazel (s .95): ears and eyes clear its top
    hazel: [1636, 1060],
    parchment: [960, 540],                  // PROP.parchment7 full-frame insert (s 2)
    comb: [960, 560],                       // PROP.honeycomb7 full-frame insert (s 2.2)
  };

  // ───────── 5. THE MEADOW (the memory-verse song m00; SETS.meadow, plate meadow) ─────────
  E7.at.meadow = { jars: { x: 960, y: 1010, s: 1.2 }, sammy: [1240, 1012] };

  // ───────── 6. SAMMY'S NEST AT NIGHT (End tag z00; plates e4_nest_back + e4_nest_front, BOX_FULL k 1.2) ─────────
  // E7.nestShelf() (plate e7_nest_shelf, drawn after e4_nest_front): the three tiny jars on the rim (GIVE empty with a
  // little heart, SAVE 1, SPEND 1) and the seed pouch tagged GRANDPA'S SEED COIN: AT WORK!, graded for moonlight.
  // E7.nestShelfLive(t): moon glints travelling over the glass. Nest landmarks (E4.at.nest): nest (960,720), rim y 698
  // (x 790..1130), Sammy asleep at (960,770), moon (1560,330).
  E7.at.nest = { jars: [[806, 702], [858, 702], [910, 702]], pouch: [1098, 704], s: .42 };
  E7.nestShelf = (o = {}) => {
    const A = E7.at.nest, id = 'e7NestGrade';
    let g = '';
    const kinds = ['give', 'save', 'spend'], coins = { give: 0, save: 1, spend: 1, ...(o.coins || {}) };
    A.jars.forEach(([x, y], i) => g += PROP.jar7({ x, y, s: A.s, kind: kinds[i], coins: coins[kinds[i]], heart: kinds[i] === 'give' }));
    g += PROP.seedPouch7({ x: A.pouch[0], y: A.pouch[1], s: .62, tag: "GRANDPA'S SEED COIN: AT WORK!" });
    if (o.night === false) return g;
    return `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".66 .04 .02 0 .03  .03 .68 .05 0 .05  .02 .06 .8 0 .1  0 0 0 1 0"/></filter></defs><g filter="url(#${id})">${g}</g>`;
  };
  E7.nestShelfLive = (t) => {
    let s = '';
    E7.at.nest.jars.forEach(([x, y], i) => { const k = (t * .25 + i * .33) % 1; s += star4(x - 14 + k * 8, y - 50 + k * 6, 4 + 3 * Math.sin(k * Math.PI), '#eef4ff', .8 * Math.sin(k * Math.PI)); });
    return s;
  };

  // ───────── 7. THE EVENING OAK (Next Time e00-e06; plates oak_back_ev + oak_tree_ev) + the Ep8 glimpses (n01-n04) ─────────
  // Grandpa holds the golden seed cake: CH.grandpa({pose: 'hold', reach 1, holding: PROP.seedCake7({s: .42, glow: .6})}).
  // n01: the town square (sq_back/sq_mid/sq_front) with PROP.seedCake7({table: true, honey: 1}) at E7.at.square.table.
  // n02: Hazel's stopwatch = PROP.stopwatch(x, y, s, {angle}); n04: it reads 0:40 = {angle: 240}.
  E7.at.square = { table: [1180, 1000], tableS: 1.1 };

  /* ═════════════════════════════ RING WINDOW (objects, animals, places, light: no people) ═════════════════════════════ */
  // Plates 1920 x 1080 at k 2.0 (BOX_RW); each has a ...Live layer; RW.e7FOCUS lists the camera push-in points.
  // Painted clean and bright in real colour: clear skies, green hills, golden light; evening is gold and rose, the Bethel
  // night is deep blue with warm starlight (never a beige or sepia haze).
  const FK = RW.FK || {};
  const RP7 = { stone: '#e9d9b6', stoneLit: '#f6ead0', stoneDk: '#d0b98c', stoneDeep: '#b89c70', clay: '#c9774e', clayLit: '#dd9166', clayDk: '#a65d3b', wine: '#8e2f4a', wineLit: '#b0445f', bread: '#d39a52', breadLit: '#e8b870', breadDk: '#ac7538', crumb: '#f3dcae', dust: '#ecd3a2', dustLit: '#f6e4bc', dustDk: '#d8b985', wheat: '#e6b94e', wheatLit: '#f4d57e', wheatDk: '#c4952f', oil: '#e8c75a' };
  const HAZE7 = '#d3e6ea', GRASS7 = '#8fb465';
  const farC = (c, k, h = HAZE7) => mx(c, h, k);
  const rwSh7 = (x, y, w, op = .2) => ell(x + w * .3, y + w * .03, w * .72, w * .09, '#4a3a40', `opacity="${op}"`);
  const vig7 = (id, col = '#3a3048', op = .16) => `<radialGradient id="${id}" cx=".5" cy=".5" r=".75"><stop offset=".68" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="${op}"/></radialGradient>`;
  const vigR7 = id => `<rect width="1920" height="1080" fill="url(#${id})"/>`;
  const sky7 = (id, y1, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect width="1920" height="${y1 + 4}" fill="url(#${id})"/>`;
  const DAY7 = [[0, '#98c8df'], [.3, '#b9dcea'], [.55, '#e0ebe0'], [.8, '#f2e7ca'], [1, '#f1dfba']];
  const hill7 = (d, col, op = .05) => fill(d, col) + pat(d, 'dots', 'd', op) + `<path d="${d}" fill="none" stroke="${lit(col, .16)}" stroke-width="6" opacity=".5"/>`;
  const clouds7 = (list, col = '#ffffff', shade = '#e6ecea') => list.map(([x, y, k]) => GEO.cloud(x, y, k, { col, shade })).join('');
  const tufts7 = (x0, x1, y, n, k, seed, cols) => { const r = RR(seed); let s = ''; for (let i = 0; i < n; i++) s += GEO.tuft(x0 + (x1 - x0) * (i + r() * .6) / n, y + r() * 40, k * (.8 + r() * .4), { col: cols[i % cols.length], seed: seed + i }); return s; };

  // ── shared objects ──
  // a sheaf of wheat: stalks bound with a twist, the ears fanned. Origin: base centre; ~90 x 170 at k 1
  function sheaf7(x, y, k = 1, col = RP7.wheat, o = {}) {
    const cl = lit(col, .25), cd = dk(col, .18);
    let g = '';
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 5.5, r = a * Math.PI / 180, bx = (i - 4) * 4; g += strokeP(`M${bx} 0Q${f1(bx * .4)} -70 ${f1(Math.sin(r) * 120)} ${f1(-Math.cos(r) * 120 - 20)}`, i % 2 ? cd : col, 4, 'stroke-linecap="round"'); }
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 7, r = a * Math.PI / 180, ex = Math.sin(r) * 124, ey = -Math.cos(r) * 124 - 24; g += Gt(ex, ey, 1, a, fill('M0 14C-8 4 -8 -18 0 -30C8 -18 8 4 0 14Z', i % 2 ? col : cl) + strokeP('M0 -30V14M-5 -16L0 -10L5 -16M-5 -4L0 2L5 -4', cd, 1.2, 'opacity=".7"') + strokeP('M0 -30L-3 -46M0 -30L3 -46', cd, 1, 'opacity=".6"')); }
    g += fill('M-22 -64Q0 -56 22 -64L20 -52Q0 -44 -20 -52Z', o.tie || PAL.woodDk) + fill('M-22 -64Q0 -56 22 -64L21 -60Q0 -52 -21 -60Z', lit(o.tie || PAL.woodDk, .25));
    g += fill('M-20 0Q-14 -30 -10 -58H10Q14 -30 20 0Z', col, 'opacity=".55"');
    return Gt(x, y, k, o.rot || 0, g);
  }
  // a clay storage jar. Origin: base centre; ~64 x 96 at k 1
  function clayJar7(x, y, k = 1) {
    const J = 'M-14 -92H14L16 -82Q34 -70 32 -40Q30 -10 14 0H-14Q-30 -10 -32 -40Q-34 -70 -16 -82Z';
    return Gt(x, y, k, 0, rwSh7(0, 0, 44, .18) + fill(J, RP7.clay) + clipFill(J, 'M8 -100H40V6H4Z', RP7.clayDk) + clipFill(J, 'M-40 -100H-18Q-28 -50 -20 6H-40Z', RP7.clayLit) + fill('M-32 -52Q0 -44 32 -52V-46Q0 -38 -32 -46Z', RP7.clayDk, 'opacity=".6"') + ell(0, -92, 14, 4, dk(RP7.clay, .4)) + strokeP('M-28 -30Q0 -22 28 -30', RP7.clayLit, 2, 'opacity=".7"'));
  }
  // the plain stone table. Origin: base centre; top surface y -128 (x -150..150) at k 1
  const TABLE_TOP7 = -128;
  function stoneTable7(x, y, k = 1) {
    let g = rwSh7(0, 0, 220, .22);
    g += fill('M-120 0L-112 -100H-64L-58 0Z', RP7.stoneDk) + fill('M58 0L64 -100H112L120 0Z', RP7.stoneDeep) + fill('M-112 -100H-92L-88 0H-120Z', RP7.stone);
    const T = 'M-158 -104Q-160 -124 -146 -130L146 -134Q160 -128 158 -108Q156 -98 140 -96H-144Q-156 -96 -158 -104Z';
    g += fill(T, RP7.stone) + clipFill(T, 'M-170 -114Q0 -108 170 -118V-80H-170Z', RP7.stoneDk) + clipFill(T, 'M-170 -150H170V-128Q0 -122 -170 -126Z', RP7.stoneLit) + pat(T, 'dots', 'd', .05);
    g += strokeP('M-60 -112l14 -4M40 -110l18 2', RP7.stoneDeep, 2, 'opacity=".5" stroke-linecap="round"');
    return Gt(x, y, k, 0, g);
  }
  // the round loaf: o.broken 0..1 splits it into two halves that lean apart (the soft crumb inside, a puff of steam)
  function loaf7(x, y, k = 1, br = 0, t = 0) {
    const b = Ease.out(clamp(br));
    const half = (side) => {
      const sg = side < 0 ? -1 : 1, L = `M0 0Q${sg * 50} 2 ${sg * 52} -26Q${sg * 48} -58 0 -60Z`;
      let h = fill(L, RP7.bread) + clipFill(L, side < 0 ? 'M-80 -80H-20Q-40 -40 -30 10H-80Z' : 'M14 -80H80V10H10Z', side < 0 ? RP7.breadLit : RP7.breadDk) + strokeP(`M${sg * 10} -50Q${sg * 26} -46 ${sg * 36} -34M${sg * 8} -36Q${sg * 24} -30 ${sg * 30} -20`, RP7.breadDk, 3, 'stroke-linecap="round" opacity=".7"');
      if (b > 0) h += fill(`M0 0L0 -60Q${sg * 8} -30 0 0Z`, RP7.crumb) + fill(`M0 -4Q${sg * 10} -30 0 -56Q${sg * 14} -30 0 -4Z`, RP7.crumb, `opacity="${f2(b)}"`);
      return Gt(side * b * 22, 0, 1, side * b * 14, h);
    };
    let g = rwSh7(0, 0, 60, .2) + half(-1) + half(1);
    if (b > .2) for (let i = 0; i < 2; i++) { const q = (t * .5 + i * .5) % 1; g += strokeP(`M${-6 + i * 12} ${-64 - q * 40}q8 -10 0 -20`, PAL.milk, 3, `stroke-linecap="round" opacity="${f2((1 - q) * .7 * b)}"`); }
    return Gt(x, y, k, 0, g);
  }
  // the clay cup: o.fill 0..1 (wine level)
  function cup7(x, y, k = 1, fl = 0) {
    const C = 'M-30 -74Q-30 -34 -12 -24L-8 -10Q-22 -6 -22 0H22Q22 -6 8 -10L12 -24Q30 -34 30 -74Z';
    let g = rwSh7(0, 0, 40, .2) + fill(C, RP7.clay) + clipFill(C, 'M6 -80H40V4H4Z', RP7.clayDk) + clipFill(C, 'M-40 -80H-16Q-24 -50 -14 4H-40Z', RP7.clayLit);
    g += ell(0, -74, 30, 7, RP7.clayDk) + ell(0, -74, 25, 5, dk(RP7.clay, .45));
    if (fl > 0) g += ell(0, -74 + (1 - fl) * 3, 24 * (.7 + .3 * fl), 4.4 * (.7 + .3 * fl), RP7.wine) + ell(-6, -75 + (1 - fl) * 3, 8, 1.6, RP7.wineLit, 'opacity=".8"');
    g += strokeP('M-24 -58Q0 -52 24 -58', RP7.clayLit, 2, 'opacity=".7"');
    return Gt(x, y, k, 0, g);
  }
  // a dove: white with grey-tipped wings; flying (wings up/down by t) or perched. Origin: feet; ~60 long at k 1
  function dove7(x, y, k = 1, o = {}) {
    const t = o.t || 0, W = '#fbfaf6', Wd = '#dfe3e6', Wg = '#aab4ba';
    let g = '';
    if (o.fly) { const f = Math.sin(t * 14); g += fill(`M-4 -18C-14 ${f1(-44 - f * 20)} -34 ${f1(-52 - f * 24)} -48 ${f1(-44 - f * 30)}C-34 -30 -20 -20 -8 -12Z`, Wd) + fill(`M4 -18C10 ${f1(-48 - f * 22)} 30 ${f1(-58 - f * 26)} 44 ${f1(-52 - f * 30)}C30 -34 18 -22 8 -12Z`, W) + fill(`M44 ${f1(-52 - f * 30)}L36 ${f1(-44 - f * 24)}L40 ${f1(-40 - f * 22)}Z`, Wg); }
    const body = 'M-30 -12C-30 -26 -12 -32 6 -30C22 -28 30 -18 26 -8C20 2 -2 4 -16 0C-24 -2 -30 -6 -30 -12Z';
    g += fill('M-28 -14L-50 -18L-48 -8L-26 -6Z', Wd) + fill(body, W) + clipFill(body, 'M-40 -8H40V10H-40Z', Wd);
    if (!o.fly) g += fill('M18 -20C4 -30 -20 -26 -30 -14C-16 -12 0 -10 18 -12Z', Wd) + fill('M-30 -14L-36 -12L-28 -10Z', Wg);
    g += circ(24, -26, 9, W) + fill('M31 -28L40 -25L31 -22Z', '#e3a86e') + circ(26, -28, 1.8, PAL.ink);
    if (!o.fly) g += strokeP('M-2 0V8M6 0V8', '#d88a7a', 2.2, 'stroke-linecap="round"');
    return Gt(x, y, k, o.rot || 0, `<g transform="scale(${o.dir === -1 ? -1 : 1} 1)">${g}</g>`);
  }
  // a goat: as the shared kit's sheep, with darker hair, a beard and small curved horns (facing left)
  const goat7 = (x, y, k, o = {}) => (FK.sheep ? FK.sheep(x, y, k, { ...o, c: o.c || '#8a6e5c' }) : '') + `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2((o.dir === 1 ? -1 : 1) * k)} ${f2(k)})">${strokeP('M-30 -48q-4 -12 4 -16M-24 -48q0 -12 8 -14', '#5e4a3e', 3, 'stroke-linecap="round"')}${fill('M-50 -30l-2 10l5 -3z', '#5e4a3e')}</g>`;
  // a sandal footprint in the dust (toe toward the angle a; k sets size)
  const print7 = (x, y, a, k, col = RP7.dustDk, right) => Gt(x, y, k, a, fill(ellD(0, 0, 8, 15), col) + fill(ellD(right ? 2 : -2, -20, 6, 6), col), 'opacity=".75"');

  RW.e7FOCUS = {
    road: { prints: [760, 900], donkeys: [1180, 700], flock: [980, 760], tents: [1480, 430], sun: [1560, 470], road: [1100, 640] },
    salem: { gate: [1140, 430], table: [700, 820], loaf: [640, 690], cup: [790, 690], dove: [1140, 330], city: [1120, 380] },
    sheaves: { first: [430, 760], row: [960, 740], jars: [960, 780], sheep: [960, 570], table: [230, 840] },
    bethel: { stone: [860, 880], bundle: [1070, 890], staff: [620, 900], stair: [1140, 380], stars: [960, 240] },
    pillar: { pillar: [960, 640], oil: [980, 520], sun: [420, 640], bundle: [1180, 900] },
  };

  // ═══ 1. THE ROAD HOME AT SUNSET (r02-r03): hills at golden hour, a dusty road winding away, a long trail of footprints,
  // laden donkeys and the flock (bells) coming home along it (live), tents on a far hill with campfire smoke (live) ═══
  const ROAD_SKY = [[0, '#8fbedc'], [.35, '#b8d6e6'], [.62, '#f3dcc4'], [.82, '#f7c99c'], [1, '#f6b88e']];
  const roadPath7 = u => { const k = clamp(u); return [lerp(360, 1240, Ease.sine(k)) + Math.sin(k * Math.PI * 2.2) * 120 * (1 - k), lerp(1080, 560, Math.pow(k, .7))]; };
  RW.e7Road = () => {
    let s = `<defs>${vig7('rwe7V1', '#4a3048', .14)}</defs>` + sky7('rwe7S1', 640, ROAD_SKY);
    s += `<circle cx="1560" cy="470" r="330" fill="url(#stGlow)" opacity=".8"/>` + GEO.sun(1560, 470, 58, { col: '#fbe0a0' }) + clouds7([[420, 170, .7], [980, 110, .5], [1760, 250, .45]], '#fff6ee', '#f1d9cc');
    let land = '';
    const evG = mx(GRASS7, '#f3c98f', .22);
    land += hill7('M-20 520C300 470 600 470 900 500C1200 470 1600 440 1940 480V700H-20Z', farC(mx('#a9b88a', '#f0cfb8', .3), .3, '#f3d8c4'));
    land += hill7('M-20 580C400 540 800 552 1100 566C1400 548 1700 540 1940 556V760H-20Z', farC(evG, .24, '#f3d8c4'), .04);
    // tents on the far hill (the smoke is live)
    if (FK.tent) land += Gt(0, 0, 1, 0, FK.tent(1400, 470, .1) + FK.tent(1470, 476, .085) + FK.tent(1530, 468, .09));
    land += hill7('M-20 650C300 610 700 620 1000 640C1300 620 1600 610 1940 630V1100H-20Z', evG, .05);
    // the road: a band that widens toward us, lit dust and the shade edge
    const L = [], Rr = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24, [x, y] = roadPath7(u), w = lerp(300, 30, Math.pow(u, .8)); L.push([x - w, y]); Rr.push([x + w * .8, y]); }
    const ROAD = `M${pts(L)}L${pts(Rr.slice().reverse())}Z`;
    land += fill(ROAD, RP7.dust) + clipFill(ROAD, 'M1000 600C1200 800 1400 1000 1600 1100H1940V500Z', RP7.dustDk, .5) + clipFill(ROAD, 'M-20 700C300 800 500 900 600 1100H-20Z', RP7.dustLit, .7);
    // the footprints: a long trail winding along the road toward home
    for (let i = 0; i < 26; i++) { const u = .04 + i * .035, [x, y] = roadPath7(u), [x2, y2] = roadPath7(u + .01), a = Math.atan2(y2 - y, x2 - x) * 57.3 + 90, k = lerp(1.3, .25, Math.pow(u, .7)); land += print7(x + (i % 2 ? 14 : -14) * k, y, a, k, RP7.dustDk, i % 2); }
    land += tufts7(-20, 380, 900, 8, 1.3, 11, [PAL.moss, mx(evG, PAL.sageDk, .4)]) + tufts7(1500, 1940, 920, 8, 1.4, 21, [PAL.moss, PAL.sageDk]);
    [[120, 760, .8], [1780, 740, .9], [1660, 700, .6]].forEach(([x, y, k], i) => land += GEO.tree(x, y, k, { kind: i ? 'lolly' : 'pair', col: mx('#7fa656', '#f0c890', .2), trunk: PAL.bark, seed: 40 + i }));
    s += STYLE.paint(land, 'soft');
    let fg = '';
    fg += GEO.flower(140, 1040, 9, PAL.coralLit, { center: PAL.ochre }) + GEO.flower(1800, 1030, 8, PAL.honeyLit, { center: PAL.ochre }) + GEO.flower(1700, 1060, 9, PAL.milk, { center: PAL.ochre });
    s += STYLE.paint(fg, 'paint') + vigR7('rwe7V1');
    return s;
  };
  // o.p 0..1 (the caravan moves home along the road, toward the far hill), o.smoke 0..1, t
  RW.e7RoadLive = (t, o = {}) => {
    const p = o.p === undefined ? (t * .02) % 1 : clamp(o.p);
    let s = '';
    const sm = o.smoke === undefined ? 1 : clamp(o.smoke);
    [[1418, 440], [1486, 448], [1546, 438]].forEach(([x, y], i) => { for (let j = 0; j < 4; j++) { const q = (t * .12 + j * .25 + i * .1) % 1; s += circ(x + Math.sin(q * 5 + i) * 14 + q * 30, y - q * 180, 8 + q * 22, '#f4ece6', `opacity="${f2(sm * (1 - q) * .5)}"`); } });
    // the caravan: three laden donkeys and the flock, spaced along the road (each walks with a little bob)
    const walkers = [];
    for (let i = 0; i < 3; i++) walkers.push({ kind: 'donkey', u: .12 + i * .1 });
    for (let i = 0; i < 9; i++) walkers.push({ kind: i % 3 === 2 ? 'goat' : 'sheep', u: .2 + i * .04 + (i % 2) * .015, side: i % 2 ? 1 : -1 });
    walkers.forEach((w, i) => w.uu = w.u + p * .5);
    walkers.sort((a, b) => b.uu - a.uu).forEach((w, i) => {
      const uu = w.uu; if (uu > .78) return;
      const [x, y] = roadPath7(uu), k = lerp(1.2, .22, Math.pow(uu, .7)), bob = Math.abs(Math.sin(t * 5 + i * 1.3)) * 3 * k;
      const off = (w.side || 0) * 80 * k;
      if (w.kind === 'donkey' && FK.donkey) s += FK.donkey({ x: x + 20 * k, y: y - bob, s: .16 * k, dir: -1, pack: { c1: [PAL.coral, PAL.teal, PAL.ochre][i % 3], c2: PAL.milk, full: true }, headDown: .2 }) + circ(x - 70 * k, y - 76 * k - bob, 4 * k, PAL.gold);
      else if (w.kind === 'goat') s += goat7(x + off, y - bob, .9 * k, { dir: -1 });
      else if (FK.sheep) s += FK.sheep(x + off, y - bob, .9 * k, { dir: -1 }) + Gt(x + off - 28 * .9 * k, y - bob - 20 * .9 * k, .9 * k, Math.sin(t * 6 + i) * 20, circ(0, 6, 3.6, PAL.gold) + ln(0, 0, 0, 4, PAL.woodDk, 1.4));
    });
    for (let i = 0; i < 10; i++) { const x = 600 + hash(i * 3.7) * 900, y = 600 + ((hash(i * 1.9) * 400 + t * 14) % 400); s += circ(x, y, 2.2, '#fff2d8', `opacity="${f2(.4 + .3 * Math.sin(t * 2 + i))}"`); }
    return s;
  };

  // ═══ 2. THE GATE OF SALEM (r04-r07): a small stone city on a green hill in golden light; before the gate a plain
  // stone table with a round loaf and a clay cup. Live: the loaf breaks, the cup fills, a dove settles on the gate ═══
  const SALEM_SKY = DAY7;
  function city7() {
    let g = '';
    const stone = [RP7.stone, mx(RP7.stone, PAL.honeyLit, .3), mx(RP7.stone, PAL.roseLit, .22), RP7.stoneLit];
    // houses stacked up the hill behind the wall
    [[860, 372, 70, 80], [940, 350, 80, 100], [1030, 336, 90, 110], [1130, 326, 70, 120], [1210, 340, 90, 100], [1300, 360, 70, 80], [1390, 380, 60, 60], [990, 300, 60, 70], [1090, 290, 70, 70], [1180, 298, 60, 66]].forEach(([x, y, w, h], i) => {
      const c = stone[i % 4];
      g += fill(rect(x - w / 2, y - h, w, h), c) + fill(rect(x + w * .18, y - h, w * .32, h), dk(c, .12)) + fill(rect(x - w / 2 - 4, y - h - 8, w + 8, 10), lit(c, .15));
      g += fill(rect(x - w * .22, y - h * .6, 12, 18), RP7.stoneDeep) + (w > 66 ? fill(rect(x + w * .05, y - h * .6, 12, 18), RP7.stoneDeep) : '');
    });
    // the wall with its towers and crenellations, the arched gate (open, warm light inside)
    const WALL = 'M760 480V380H1460V480Z';
    g += fill(WALL, RP7.stone) + clipFill(WALL, 'M1300 360H1480V500H1290Z', RP7.stoneDk) + pat(WALL, 'brick', 'd', .07);
    for (let x = 760; x < 1460; x += 36) g += fill(rect(x, 362, 22, 20), RP7.stone) + fill(rect(x + 14, 362, 8, 20), RP7.stoneDk);
    [[800, 300, 90], [1420, 300, 90]].forEach(([x, y, w]) => { g += fill(rect(x - w / 2, y, w, 180), RP7.stoneLit) + fill(rect(x + 10, y, w / 2 - 10, 180), RP7.stoneDk) + pat(`M${x - w / 2} ${y}h${w}v180h${-w}Z`, 'brick', 'd', .06); for (let j = 0; j < 3; j++) g += fill(rect(x - w / 2 + j * 34, y - 18, 22, 20), RP7.stoneLit); g += fill(rect(x - 8, y + 40, 16, 26), RP7.stoneDeep); });
    g += fill('M1070 480V410Q1070 350 1140 350Q1210 350 1210 410V480Z', RP7.stoneDeep) + fill('M1084 480V414Q1084 366 1140 366Q1196 366 1196 414V480Z', '#fbe2a4') + fill('M1084 480V414Q1084 366 1140 366Q1196 366 1196 414V480Z', `url(#stGlow)`, 'opacity=".6"');
    g += fill('M1084 480V414Q1090 376 1110 370V480Z', PAL.woodDk) + fill('M1196 480V414Q1190 376 1170 370V480Z', PAL.wood);
    g += fill('M1060 350H1220V336H1060Z', RP7.stoneLit);
    return g;
  }
  RW.e7Salem = () => {
    let s = `<defs>${vig7('rwe7V2')}</defs>` + sky7('rwe7S2', 620, SALEM_SKY);
    s += `<ellipse cx="1140" cy="300" rx="460" ry="300" fill="url(#stGlow)" opacity=".85"/>` + clouds7([[360, 160, .6], [1700, 130, .5], [820, 90, .35]]);
    let land = '';
    land += hill7('M-20 560C300 520 600 530 800 540C1100 520 1500 500 1940 530V700H-20Z', farC(GRASS7, .3));
    land += hill7('M620 560C760 430 900 400 1140 396C1380 400 1520 440 1680 560Z', mx(GRASS7, '#d6e39c', .25), .04);
    land += city7();
    land += hill7('M-20 620C400 580 700 590 1000 560C1300 530 1600 560 1940 600V1100H-20Z', GRASS7, .05);
    // the path up to the gate
    const PATH = 'M1110 482L1170 482Q1240 600 1360 740Q1500 900 1700 1100H900Q960 900 1020 740Q1080 600 1110 482Z';
    land += fill(PATH, RP7.dust) + clipFill(PATH, 'M1200 480L1940 1100H1400Z', RP7.dustDk, .45) + clipFill(PATH, 'M900 1100L1100 480H1130L1000 1100Z', RP7.dustLit, .8);
    [[240, 640, .9], [420, 620, .7], [1720, 640, .8], [1860, 660, 1]].forEach(([x, y, k], i) => land += GEO.tree(x, y, k, { kind: i % 2 ? 'cone' : 'lolly', col: i % 2 ? PAL.sageDk : '#7fa656', trunk: PAL.bark, seed: 50 + i }));
    land += tufts7(-20, 900, 760, 14, 1.3, 31, [PAL.moss, PAL.sageDk, mx(GRASS7, PAL.moss, .5)]) + tufts7(1500, 1940, 780, 7, 1.3, 41, [PAL.moss, PAL.sageDk]);
    s += STYLE.paint(land, 'soft');
    let fg = stoneTable7(700, 960, 1.15);
    fg += [[120, 1040], [300, 1070], [1880, 1050]].map(([x, y], i) => GEO.flower(x, y, 9, [PAL.coralLit, PAL.milk, PAL.honeyLit][i], { center: PAL.ochre })).join('');
    s += STYLE.paint(fg, 'paint') + vigR7('rwe7V2');
    return s;
  };
  // o.broken 0..1 (the loaf breaks open), o.pour 0..1 (a clay jug comes down, tips and pours wine into the cup, lifts away), o.dove 0..1 (the dove
  // flies in from the left along an arc and settles on the gate's lintel at 1), t
  RW.e7SalemLive = (t, o = {}) => {
    const ty = 960 + TABLE_TOP7 * 1.15;
    let s = loaf7(640, ty, 1.15, o.broken || 0, t);
    const pr = clamp(o.pour || 0), fl = clamp(pr * 1.15 - .1);
    if (pr > 0 && pr < 1) {
      // a clay jug comes down from above, tips and pours into the cup, then lifts away
      const inn = Ease.out(clamp(pr * 5)), out = Ease.in(clamp((pr - .85) / .15)), tip = lerp(70, 128, Ease.io(clamp(pr * 4 - .2)));
      const mx0 = 770, my0 = ty - 158 - (1 - inn) * 260 - out * 220, op = Math.min(1, pr * 6, (1 - pr) * 7);
      const J = 'M-14 -92H14L16 -82Q34 -70 32 -40Q30 -10 14 0H-14Q-30 -10 -32 -40Q-34 -70 -16 -82Z';
      const jug = fill(J, RP7.clay) + clipFill(J, 'M8 -100H40V6H4Z', RP7.clayDk) + clipFill(J, 'M-40 -100H-18Q-28 -50 -20 6H-40Z', RP7.clayLit) + fill('M-32 -52Q0 -44 32 -52V-46Q0 -38 -32 -46Z', RP7.clayDk, 'opacity=".6"') + ell(0, -92, 14, 4, dk(RP7.clay, .4)) + fill('M26 -74Q52 -70 50 -44Q48 -26 30 -24', 'none', `stroke="${RP7.clayDk}" stroke-width="7" stroke-linecap="round"`);
      s += `<g opacity="${f2(op)}" transform="translate(${f1(mx0)} ${f1(my0)}) rotate(${f1(tip)}) translate(0 92) scale(.9)">${jug}</g>`;
      const fw = clamp((pr - .18) / .1) * (1 - clamp((pr - .8) / .06)), w = 6 * fw;
      if (fw > 0) { const y1 = ty - 84; s += fill(`M${f1(mx0 + 2)} ${f1(my0 + 2)}Q${f1(mx0 + 26)} ${f1(my0 + 10)} ${f1(790 - w / 2)} ${f1(y1)}H${f1(790 + w / 2)}Q${f1(mx0 + 32)} ${f1(my0 + 4)} ${f1(mx0 + 8)} ${f1(my0 - 2)}Z`, RP7.wine, 'opacity=".92"') + circ(790, y1, 3 + w * .3, RP7.wineLit, 'opacity=".8"'); }
    }
    s += cup7(792, ty, 1.15, fl);
    const dv = clamp(o.dove || 0);
    if (dv > 0) {
      const k = Ease.io(dv), x = lerp(-80, 1140, k), y = lerp(200, 338, k) - Math.sin(k * Math.PI) * 120;
      s += dove7(x, y, lerp(1.1, .9, k), { t, fly: dv < .96, dir: 1, rot: dv < .96 ? -6 : 0 });
    }
    for (let i = 0; i < 8; i++) { const x = 1000 + hash(i * 2.9) * 280, y = 320 + ((hash(i * 4.1) * 200 + t * 12) % 200); s += circ(x, y, 2.4, '#fff6d8', `opacity="${f2(.5 + .3 * Math.sin(t * 2 + i))}"`); }
    return s;
  };

  // ═══ 3. TEN SHEAVES, THE FIRST GIVEN (r08-r11): ten golden sheaves in a row on the road, a little clay jar after each,
  // ten sheep grazing on the slope behind; the stone table (bread broken, cup filled) in front at the left. Live: the FIRST sheaf glows, then is carried
  // in an arc to rest beside the bread and the cup ═══
  const SHEAF_ROW = Array.from({ length: 10 }, (_, i) => [440 + i * 124, 800]);
  RW.e7Sheaves = () => {
    let s = `<defs>${vig7('rwe7V3')}</defs>` + sky7('rwe7S3', 560, DAY7);
    s += `<circle cx="1500" cy="180" r="260" fill="url(#stGlow)" opacity=".6"/>` + GEO.sun(1500, 180, 46, { col: PAL.honeyLit }) + clouds7([[500, 150, .55], [1000, 100, .4]]);
    let land = '';
    land += hill7('M-20 480C400 440 800 450 1200 470C1500 450 1700 440 1940 460V640H-20Z', farC(GRASS7, .3));
    // golden fields on the far slope
    land += fill('M600 520C900 500 1300 500 1700 520L1760 600H560Z', mx(RP7.wheat, HAZE7, .25)) + pat('M600 520C900 500 1300 500 1700 520L1760 600H560Z', 'hstripes', 'd', .06);
    land += hill7('M-20 560C400 530 900 540 1300 550C1600 540 1800 540 1940 550V1100H-20Z', GRASS7, .05);
    // the road across the middle, where the sheaves stand
    const RD = 'M-20 700C500 690 1400 690 1940 700V880C1400 870 500 870 -20 880Z';
    land += fill(RD, RP7.dust) + clipFill(RD, 'M-20 820H1940V900H-20Z', RP7.dustDk, .45) + clipFill(RD, 'M-20 690H1940V720H-20Z', RP7.dustLit, .7);
    // ten sheep grazing at the back, ten jars in a row behind the sheaves
    for (let i = 0; i < 10; i++) land += FK.sheep ? FK.sheep(360 + i * 136 + (hash(i * 3.3) - .5) * 60, 584 + (i % 3) * 7, .62, { dir: i % 3 ? -1 : 1, lying: i % 4 === 1 }) : '';
    for (let i = 0; i < 10; i++) land += clayJar7(SHEAF_ROW[0][0] + 62 + i * 124, 806, .58);
    // sheaves 2..10 (the first is live)
    for (let i = 1; i < 10; i++) land += rwSh7(SHEAF_ROW[i][0], SHEAF_ROW[i][1], 60, .2) + sheaf7(SHEAF_ROW[i][0], SHEAF_ROW[i][1], .9, RP7.wheat, { tie: [PAL.verm, PAL.teal, PAL.plumLit][i % 3] });
    land += tufts7(-20, 1940, 900, 22, 1.2, 61, [PAL.moss, PAL.sageDk, mx(GRASS7, PAL.moss, .5)]);
    s += STYLE.paint(land, 'soft');
    // the stone table (front left) with the broken loaf and the filled cup
    let fg = stoneTable7(230, 1040, .95);
    const ty = 1040 + TABLE_TOP7 * .95;
    fg += loaf7(150, ty, .95, 1, 0) + cup7(236, ty, .95, 1);
    s += STYLE.paint(fg, 'paint') + vigR7('rwe7V3');
    return s;
  };
  // o.glow 0..1 (the first sheaf glows), o.carry 0..1 (it rises, arcs and comes to rest on the table beside the bread
  // and cup), o.count 0..10 (little number tags 1..10 under the sheaves appear one by one), t
  RW.e7SheavesLive = (t, o = {}) => {
    let s = '';
    const gl = clamp(o.glow || 0), cr = Ease.io(clamp(o.carry || 0));
    const [x0, y0] = SHEAF_ROW[0], x1 = 330, y1 = 1040 + TABLE_TOP7 * .95;
    const x = lerp(x0, x1, cr), y = lerp(y0, y1, cr) - Math.sin(cr * Math.PI) * 160, k = lerp(.9, .72, cr), rot = cr > 0 && cr < 1 ? Math.sin(cr * Math.PI) * -14 : (cr >= 1 ? 74 : 0);
    if (gl > 0) s += ell(x, y - 80, 150, 150, 'url(#stGlow)', `opacity="${f2(gl * (.85 + .15 * Math.sin(t * 2.4)))}"`);
    if (cr < .02) s += rwSh7(x0, y0, 60, .2);
    s += sheaf7(x, y, k, gl > 0 ? mx(RP7.wheat, RP7.wheatLit, gl) : RP7.wheat, { tie: PAL.goldDk, rot });
    if (gl > .3) for (let i = 0; i < 4; i++) { const q = (t * .4 + i * .25) % 1; s += star4(x - 50 + i * 30, y - 170 - q * 60, 5 + 5 * Math.sin(q * Math.PI), '#fff6d0', gl * Math.sin(q * Math.PI)); }
    const n = Math.round(clamp((o.count || 0) / 10) * 10);
    for (let i = 0; i < n; i++) { const [sx, sy] = SHEAF_ROW[i]; if (i === 0 && cr > .05) continue; s += Gt(sx, sy + 34, 1, 0, circ(0, 0, 17, i === 0 ? PAL.gold : PAL.milk) + txt(0, 7, String(i + 1), 19, i === 0 ? PAL.milk : PAL.inkSoft, { font: 'Fraunces', weight: 900 })); }
    return s;
  };

  // ═══ 4. BETHEL BY NIGHT (r12-r13): a lonely hill under a deep starry sky; a smooth stone as a pillow, a traveller's
  // bundle and a staff beside it (no one is shown). Live: a stairway of soft golden light rises from the stone into the
  // stars, the stars twinkle ═══
  const NIGHT_SKY = [[0, '#1c2a4e'], [.45, '#2e427a'], [.8, '#4f6498'], [1, '#7a86b0']];
  const STONE7 = 'M-96 0C-104 -30 -84 -58 -30 -62C30 -66 96 -52 100 -20C102 -4 90 4 60 6H-70C-88 6 -94 4 -96 0Z';
  function pillowStone7(x, y, k, night) {
    const c = night ? '#8d93ad' : '#c8bda6', cl = night ? '#a9aec4' : '#e2d8c2', cd = night ? '#6a708c' : '#a89c84';
    return Gt(x, y, k, 0, rwSh7(0, 4, 130, night ? .3 : .22) + fill(STONE7, c) + clipFill(STONE7, 'M20 -80H120V20H10Z', cd) + clipFill(STONE7, 'M-120 -80H0Q-60 -60 -80 -30L-120 -20Z', cl) + pat(STONE7, 'dots', 'd', .06));
  }
  function bundle7(x, y, k, night) {
    const c = night ? '#8a6a72' : PAL.coral, cd = night ? '#6a5060' : PAL.coralDk;
    const B = 'M-54 0C-64 -30 -40 -56 0 -58C40 -56 64 -30 54 0Z';
    return Gt(x, y, k, 0, rwSh7(0, 2, 80, .25) + fill(B, c) + clipFill(B, 'M10 -70H70V6H6Z', cd) + pat(B, 'zigzag', 'l', night ? .12 : .22) + fill('M-8 -58Q-20 -76 -6 -84Q4 -70 2 -58ZM4 -58Q16 -80 30 -72Q20 -62 10 -56Z', cd) + fill('M-10 -60H10V-50H-10Z', night ? '#b9a06a' : PAL.ochre));
  }
  const staff7 = (x1, y1, x2, y2, night) => strokeP(`M${x1} ${y1}L${x2} ${y2}`, night ? '#5a4a52' : PAL.woodDk, 12, 'stroke-linecap="round"') + strokeP(`M${x1} ${y1 - 4}L${x2} ${y2 - 4}`, night ? '#7a6a70' : PAL.woodLit, 3, 'stroke-linecap="round"') + strokeP(`M${x2} ${y2}c-10 -30 -40 -34 -50 -8`, night ? '#5a4a52' : PAL.woodDk, 12, 'stroke-linecap="round" fill="none"');
  RW.e7Bethel = () => {
    let s = `<defs>${vig7('rwe7V4', '#0c1430', .3)}</defs>` + sky7('rwe7S4', 700, NIGHT_SKY);
    const r = RR(7);
    for (let i = 0; i < 160; i++) { const x = r() * 1920, y = r() * 620, rr = r() < .12 ? 2.6 : 1.2 + r(); s += circ(x, y, rr, i % 7 ? '#f4f0ff' : '#ffe6a8', `opacity="${f2(.55 + r() * .45)}"`); }
    s += `<circle cx="300" cy="200" r="200" fill="url(#stGlow)" opacity=".25"/>` + circ(300, 200, 44, '#f4efd8') + circ(318, 190, 40, '#2e427a', 'opacity=".9"');
    let land = '';
    land += hill7('M-20 620C300 580 600 600 900 610C1200 590 1600 580 1940 600V800H-20Z', '#3c4f78', .04);
    land += hill7('M-20 700C300 660 700 650 1000 680C1300 700 1600 680 1940 690V1100H-20Z', '#4a6a72', .05);
    land += hill7('M300 1100C420 900 700 820 960 820C1240 820 1500 900 1640 1100Z', '#56777a', .05);
    land += tufts7(200, 1700, 880, 20, 1.2, 71, ['#4d6e6a', '#5f8078']);
    s += STYLE.paint(land, 'soft');
    let fg = staff7(560, 930, 760, 880, true) + pillowStone7(880, 918, 1.1, true) + bundle7(1090, 920, .95, true);
    fg += GEO.flower(500, 1000, 7, '#c7c2e0', { center: '#d8c890' }) + GEO.flower(1400, 990, 7, '#c7c2e0', { center: '#d8c890' });
    s += STYLE.paint(fg, 'paint') + vigR7('rwe7V4');
    return s;
  };
  // o.stair 0..1 (the stairway of light builds up from the stone into the stars), o.glow 0..1 (the stone's warm glow), t
  RW.e7BethelLive = (t, o = {}) => {
    let s = '';
    const r = RR(19);
    for (let i = 0; i < 24; i++) { const x = r() * 1920, y = r() * 600, ph = r() * 6; s += star4(x, y, 5 + 3 * Math.sin(t * 1.6 + ph), '#fff8e0', .4 + .4 * Math.sin(t * 1.6 + ph)); }
    const st = clamp(o.stair || 0), gl = clamp(o.glow === undefined ? st : o.glow);
    if (gl > 0) s += ell(880, 880, 260, 140, 'url(#stGlow)', `opacity="${f2(.7 * gl)}"`);
    if (st > 0) {
      const n = 16, top = Math.round(n * st);
      s += `<g opacity=".92">`;
      for (let i = 0; i < top; i++) {
        const u = i / n, x = lerp(900, 1500, Math.pow(u, 1.15)), y = lerp(860, -40, u), w = lerp(150, 60, u), h = lerp(30, 12, u), fade = i === top - 1 ? (st * n) % 1 || 1 : 1;
        s += fill(`M${f1(x - w / 2)} ${f1(y)}L${f1(x + w / 2)} ${f1(y - h * .3)}L${f1(x + w / 2 + 6)} ${f1(y - h)}L${f1(x - w / 2 + 6)} ${f1(y - h * .7)}Z`, '#ffe9a8', `opacity="${f2((.75 - u * .35) * fade)}"`);
      }
      s += `</g>`;
      s += fill(`M840 880L${f1(lerp(900, 1500, Math.pow(st, 1.15)) - 30)} ${f1(lerp(860, -40, st))}L${f1(lerp(900, 1500, Math.pow(st, 1.15)) + 30)} ${f1(lerp(860, -40, st))}L960 880Z`, '#fff2c8', `opacity="${f2(.18 + .06 * Math.sin(t * 2))}"`);
      for (let i = 0; i < 10; i++) { const q = (t * .15 + i * .1) % 1; if (q > st) continue; s += circ(lerp(900, 1500, Math.pow(q, 1.15)) + Math.sin(t + i) * 40, lerp(860, -40, q), 3, '#fff6d8', `opacity="${f2(.8 * (1 - q))}"`); }
    }
    return s;
  };

  // ═══ 5. BETHEL AT DAWN (r14-r17): the pillow stone set up on end as a pillar, oil glistening down its side, the first
  // sunlight touching it; the bundle and staff beside. Live: the oil runs, the sunlight grows, dew sparkles ═══
  const DAWN_SKY = [[0, '#9cc0de'], [.38, '#c9dce6'], [.62, '#f6e2cc'], [.82, '#f9cfa2'], [1, '#f6bf92']];
  const PILLAR7 = 'M-44 0L-50 -180Q-48 -204 -20 -210L30 -208Q50 -202 48 -176L46 0Z';
  RW.e7Pillar = () => {
    let s = `<defs>${vig7('rwe7V5', '#4a3048', .14)}</defs>` + sky7('rwe7S5', 700, DAWN_SKY);
    s += `<circle cx="420" cy="650" r="360" fill="url(#stGlow)" opacity=".85"/>` + GEO.sun(420, 640, 56, { col: '#fbe2a6' }) + clouds7([[1100, 200, .6], [1600, 130, .5], [700, 120, .4]], '#fff6f0', '#f4dccf');
    let land = '';
    land += hill7('M-20 620C300 580 600 600 900 610C1200 590 1600 580 1940 600V800H-20Z', farC(mx(GRASS7, '#f3c9a0', .25), .3, '#f4ddd0'), .04);
    land += hill7('M-20 700C300 660 700 650 1000 680C1300 700 1600 680 1940 690V1100H-20Z', mx(GRASS7, '#f2c896', .15), .05);
    land += hill7('M300 1100C420 900 700 820 960 820C1240 820 1500 900 1640 1100Z', mx(GRASS7, '#e8d08a', .12), .05);
    land += tufts7(200, 1700, 880, 20, 1.2, 71, [PAL.moss, mx(GRASS7, PAL.moss, .4)]);
    s += STYLE.paint(land, 'soft');
    let fg = staff7(1240, 920, 1420, 880, false) + bundle7(1170, 920, .95, false);
    fg += Gt(960, 900, 1.9, 0, rwSh7(0, 2, 70, .25) + fill(PILLAR7, '#c8bda6') + clipFill(PILLAR7, 'M10 -220H60V6H8Z', '#a89c84') + clipFill(PILLAR7, 'M-60 -220H-24Q-34 -100 -30 6H-60Z', '#e2d8c2') + pat(PILLAR7, 'dots', 'd', .06) + fill('M-56 0Q0 -12 56 0L58 6H-58Z', '#8aa06a'));
    fg += GEO.flower(700, 1010, 8, PAL.coralLit, { center: PAL.ochre }) + GEO.flower(1500, 1000, 8, PAL.honeyLit, { center: PAL.ochre }) + GEO.flower(560, 980, 7, PAL.milk, { center: PAL.ochre });
    s += STYLE.paint(fg, 'paint') + vigR7('rwe7V5');
    return s;
  };
  // o.oil 0..1 (oil poured on the top runs down the near face), o.sun 0..1 (the first sunlight warms the pillar), t
  RW.e7PillarLive = (t, o = {}) => {
    let s = '';
    const oi = clamp(o.oil || 0), sn = clamp(o.sun === undefined ? 1 : o.sun);
    if (sn > 0) s += clipG(`M${960 - 44 * 1.9} 900L${960 - 50 * 1.9} ${900 - 180 * 1.9}Q${960 - 48 * 1.9} ${900 - 204 * 1.9} ${960 - 20 * 1.9} ${900 - 210 * 1.9}L${960 + 30 * 1.9} ${900 - 208 * 1.9}Q${960 + 50 * 1.9} ${900 - 202 * 1.9} ${960 + 48 * 1.9} ${900 - 176 * 1.9}L${960 + 46 * 1.9} 900Z`, fill('M800 400L1000 380L940 900H800Z', '#ffe2a0', `opacity="${f2(.35 * sn)}"`)) + fill('M420 640L870 520L880 600Z', '#fff0c8', `opacity="${f2(.18 * sn)}"`);
    if (oi > 0) {
      const top = 900 - 208 * 1.9, L = oi * 300;
      s += ell(972, top + 4, 50 * oi + 10, 8, RP7.oil, 'opacity=".85"');
      [[940, 1], [980, .8], [1010, .6]].forEach(([x, k], i) => { const l = L * k; s += fill(`M${x - 5} ${f1(top + 6)}Q${x - 6} ${f1(top + l * .6)} ${x - 3} ${f1(top + l)}Q${x} ${f1(top + l + 8)} ${x + 3} ${f1(top + l)}Q${x + 6} ${f1(top + l * .6)} ${x + 5} ${f1(top + 6)}Z`, RP7.oil, 'opacity=".8"') + circ(x - 1, top + l * .4, 2, '#fff8d8', `opacity="${f2(.6 + .4 * Math.sin(t * 4 + i))}"`); });
    }
    for (let i = 0; i < 12; i++) { const x = 300 + hash(i * 5.3) * 1300, y = 900 + hash(i * 2.1) * 160, ph = hash(i) * 6; s += star4(x, y, 3 + 2 * Math.sin(t * 2 + ph), '#fffbe8', .6 + .4 * Math.sin(t * 2 + ph)); }
    return s;
  };
})();
