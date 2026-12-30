// props.js: added for Episode 2 (see the header of each section).
'use strict';
/* ═══════════════════════════════ PROP API (Episode 2) ═══════════════════════════════
Every function returns an SVG string. s = scale; "size" = visible size at s=1 in px (Sammy is about 150 px tall);
"anchor" = the point that lands on (x,y). Most props stand on the ground: the anchor is bottom-centre (y=0 is the
floor line, a soft shadow is drawn there). Time-driven props take o.t (seconds) and are pure functions of it.
Gradients live in PROP.defs() (ids "pr…"); stage.js injects them next to CH.defs()/FX.defs().

1. TRAIT ICONS — PROP.TRAITS = ['durable','portable','divisible','uniform','limited','accepted'], PROP.TRAIT_COL = rim colours
  trait(name,x,y,s,o)         142×147, anchor = medallion centre (r=70 rim). Glyphs: shield / backpack / sliced pie /
                              three equal coins / picket fence / handshake.
     o.label true|'TEXT'      name under the badge (Nunito 900, y=+120; with label ≈200×197)   o.labelFill colour
     o.chalk                  white chalk line-art version (Patrick Hand label) for the chalkboard
     o.badge:false            glyph only, 1.3× bigger, no medallion
     o.pop 0..1               pop-in (popScale + small spin; fades in below .3)
     o.glow 0..1              warm halo behind (pulses with o.t)   o.rot degrees   o.t seconds

2. TRADING GAME
  acornPile(x,y,s,n=7)        n ≥1 acorns stacked in a heap; n=7 ≈217×119, n=12 ≈248×154; anchor bottom-centre
  berryBasket(x,y,s)          198×200 wicker basket heaped with glossy berries; anchor bottom-centre
  featherBundle(x,y,s)        226×226 five soft gray feathers tied with a twine bow; anchor bottom-centre
  feather(x,y,s,rot,o)        one loose feather 78×186; anchor = quill end; o.len 180, o.w 24, o.bend 10, o.seed, o.tone 0..2
  berry(x,y,s,squish=0)       52×70 single berry; squish 0..1 flattens it into a splat (1 = 130×46); anchor bottom-centre
  coinStack(x,y,s,n=5)        stack of n Little Oak coins, 60 px wide, 7 px per coin; anchor bottom-centre

3. BENNY'S CHASE
  broom(x,y,s,o)              164×343 upright broom; o.bristles (default full head; <20 = sparse straggly strands, e.g. 3); o.rot; anchor bottom-centre
  nails(x,y,s)                177×128 crate of nails, a few spilled; anchor bottom-centre
  stringBall(x,y,s,o)         ball r=40 centred at (x,y) with a loose end trailing down-right (~112×159);
                              o.hang px (string up to a hook), o.end:false, o.endLen 1, o.t (end sways), o.rot
  priceTag(x,y,s,text,o)      178×270 paper tag hanging from a string; anchor = TOP of the string. text may use '\n'.
                              o.w 170, o.h 210, o.string 70, o.size (auto fit), o.font 'Fraunces', o.col ink, o.trim, o.t (swing), o.rot
  sock(x,y,s,rot)             117×144 striped sock; anchor = centre
  boulder(x,y,s,o)            385×237 rock painted "MONEY?"; anchor bottom-centre; o.text, o.paint colour, o.tilt deg, o.lift px
  oatSack(x,y,s)              234×310 tied burlap sack "OATS"; anchor bottom-centre
  flourSack(x,y,s,o)          244×244 "ACORN FLOUR" sack; anchor bottom-centre; o.dent 0..1 (Benny's goggle-face imprint),
                              o.puff 0..1 (flour cloud burst → drift → fade; drawn only while 0<puff<1), o.rot
  log(x,y,s,o)                469×149 lying log; anchor bottom-centre; o.cut 0..1 (notch deepens; ≥.999 = split in two with chips),
                              o.at x of the cut (default 20), o.rot
  clockBadge(x,y,s,t)         184×147 ringing alarm clock (hands sweep fast, bell shake); anchor = clock-face centre
  stopwatch(x,y,s,o)          118×147; anchor = dial centre; o.t, o.speed deg/s (6), o.angle (fixed hand), o.rot

4. PRINTING PRESS & FOX BUCKS
  bill(x,y,s,rot,o)           one Fox Buck 126×58, centred. Uses foxBuck() from chars2.js (normalised to 124 px wide),
                              falls back to a built-in bill. o.flip -1..1 (scaleY; <0 shows the paler back), o.curl -1..1, o.op
  press(x,y,s,o)              Felix's printing press. Default: sits in Felix's cart (sets.js cart(); 590×716, anchor = cart
                              bottom-centre, press unit at y-250). o.cart:false = press alone ~420×300 on its own feet
                              (x -200..250, y -293..0; anchor bottom-centre). o.placard shows the cart placard. o.wheelRot.
     o.state 'run'          crank turns (280°/s), rollers spin, a bill slides out of the slot every .7 s + 4 flying bills
     o.state 'jam'          shakes, gauge in the red, accordion bill, steam puffs, bolts pop off at t0+.35+i*.42 s, stress marks
     o.state 'burst'        o.t0 = moment of the bang; o.p 0..1 overrides progress (default (t-t0)/.6): flash, lid blown off,
                              spring, smoke cloud (fades ~2.5 s), fountain of bills (o.spout 0..1)
     o.t seconds, o.crank deg overrides the crank angle, o.rot
  pressHandle(x,y,s,o)        → [x,y] world position of the crank knob for the same x,y,s,o (where Felix's paw goes)
  billStorm(t,t0,o)           full-frame blizzard of ~52 tumbling bills bursting from (o.x 1400, o.y 560) at t0, then drifting,
                              swirling, fluttering and flipping across 1920×1080; ~10% are big foreground bills. Seeded/deterministic.
                              o.n 52, o.s scale 1, o.wind -1 (negative = drift left), o.seed 7, o.spread .7 s, o.dur 14 s

5. ANCIENT MONEY
  silverPouch(x,y,s,o)        116×136 tied leather pouch; o.open:true = open with silver pieces showing; anchor bottom-centre
  hacksilver(x,y,s,n=9,seed)  heap of n cut silver pieces (lumps, ring bits, bars, twists — no coins); n=9 ≈174×84; anchor bottom-centre
  ancientScale(x,y,s,tilt,o)  420×351 Egyptian balance; tilt -1..1 (±14°); o.left/o.right = SVG strings drawn in the pans; anchor bottom-centre
  electrum(x,y,s,o)           132×98 bean-shaped electrum lump, centred; o.stamped 0..1 (lion's-head stamp appears, lump squashes),
                              o.flash 0..1 (strike sparkle), o.rot
  punch(x,y,s,o)              bronze punch 46×118 standing on the anvil point (anchor bottom-centre) + stone hammer;
                              o.swing 0 (raised) → 1 (impact, sparks); the hammer pivots around the handle end at (150,-142)
                              (the grip point); o.hammer:false = punch only; o.rot
  cowrieShell(x,y,s,rot,o)    88×110 money cowrie, centred; o.under true = slit underside with teeth
  jiaozi(x,y,s,o)             160×262 Song paper note (abstract marks, no characters), centred; o.rot
  saltBowl(x,y,s)             177×106 clay bowl heaped with salt; anchor bottom-centre
  grainSack(x,y,s,o)          203×275 tied grain sack; o.open = open with grain (242×249); o.silver true|'lumps' = open with
                              Joseph's silver at the mouth (glint pulses with o.t, or o.glint 0..1); anchor bottom-centre

6. NIGHT
  candle(x,y,s,t,o)           137×199 candle in a brass holder; anchor bottom-centre; flame flickers with t;
                              o.lit:false, o.halo:false (no 200 px glow), o.glow 0..1, o.rot
  blanketFort(x,y,s,o)        564×471 quilt tent on crossed sticks (anchor bottom-centre, opening ±128 wide, 262 tall).
                              o.layer 'back' (dark glowing interior) | 'front' (drapes, sticks, flag) — draw characters
                              between the two; omit for both. o.glow 0..1, o.t (flicker, flag)
  cloth(x,y,s,rot)            134×94 crumpled gingham cloth with a folded corner, centred

7. MISC
  puddle(x,y,s,o)             326×98 puddle, centred; o.t ripples; o.bill true = soggy Fox Buck lying in it (o.billX, o.billY,
                              o.billRot); o.splash seconds since impact (ring + droplets for 1.2 s); o.sky reflection colour; o.rot
  questionMark(x,y,s,o)       129×216 chunky 3-D "?", centred; o.spin radians (turns about the vertical axis), o.t (wobble),
                              o.depth 9, o.fill, o.side, o.rot
  arrowsTriangle(cx,cy,r,p,o) THE triangle of three curved arrows between three points (default: equilateral, radius r,
                              first corner on top). p 0..1 draws them one after another (o.together: all at once);
                              spinning "?" pop above the corners for p>.82 (o.q 0..1 overrides; placed outward and up,
                              or o.qy = fixed y offset); o.t animates a glint flowing along finished arrows (o.flow:false off).
                              o.style 'ink' (chunky orange) | 'chalk' (rough chalk lines; o.board = board colour for the gaps)
                              o.points [[x,y]×3], o.dir -1 reverses, o.cols / o.col, o.w line weight, o.gap, o.bow, o.qs
══════════════════════════════════════════════════════════════════════════════════════ */
const PROP = {};

// gradients used by the props (injected with CH.defs()/FX.defs() by stage.js); ids all start with "pr"
PROP.defs = () => `
<radialGradient id="prBadge" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#efdcb4"/></radialGradient>
<radialGradient id="prAcorn" cx=".32" cy=".3" r=".85"><stop offset="0" stop-color="#f4c278"/><stop offset=".5" stop-color="#cf8e3e"/><stop offset="1" stop-color="#8a531e"/></radialGradient>
<radialGradient id="prAcorn2" cx=".32" cy=".3" r=".85"><stop offset="0" stop-color="#e8ad60"/><stop offset=".5" stop-color="#b8742e"/><stop offset="1" stop-color="#744216"/></radialGradient>
<radialGradient id="prCap" cx=".4" cy=".2" r=".9"><stop offset="0" stop-color="#bc8c5e"/><stop offset="1" stop-color="#644024"/></radialGradient>
<radialGradient id="prBerry" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#ffa0a0"/><stop offset=".45" stop-color="#e0303f"/><stop offset="1" stop-color="#7c0e22"/></radialGradient>
<radialGradient id="prBerry2" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#ff8496"/><stop offset=".45" stop-color="#c41c36"/><stop offset="1" stop-color="#5e0a1c"/></radialGradient>
<radialGradient id="prBerry3" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#ffb894"/><stop offset=".45" stop-color="#ea4a3a"/><stop offset="1" stop-color="#8a1a1a"/></radialGradient>
<linearGradient id="prWicker" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94643a"/><stop offset=".35" stop-color="#dcad6c"/><stop offset="1" stop-color="#84562c"/></linearGradient>
<linearGradient id="prDown" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a3a9b1"/><stop offset=".45" stop-color="#eceef1"/><stop offset=".55" stop-color="#e2e5e9"/><stop offset="1" stop-color="#9aa1a9"/></linearGradient>
<linearGradient id="prWoodH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a30"/><stop offset=".4" stop-color="#cf9b64"/><stop offset="1" stop-color="#7a4a24"/></linearGradient>
<linearGradient id="prSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f8fa"/><stop offset=".5" stop-color="#bcc4cc"/><stop offset="1" stop-color="#6e7880"/></linearGradient>
<radialGradient id="prSteelR" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c4ccd4"/><stop offset="1" stop-color="#76808a"/></radialGradient>
<radialGradient id="prTwine" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#faecc0"/><stop offset=".6" stop-color="#dcc080"/><stop offset="1" stop-color="#a4864a"/></radialGradient>
<linearGradient id="prTag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbee"/><stop offset="1" stop-color="#f3e0b4"/></linearGradient>
<radialGradient id="prStone" cx=".38" cy=".26" r=".9"><stop offset="0" stop-color="#d8dcda"/><stop offset=".55" stop-color="#a6abaa"/><stop offset="1" stop-color="#6a6f6e"/></radialGradient>
<linearGradient id="prBurlap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94703e"/><stop offset=".38" stop-color="#dab87e"/><stop offset=".6" stop-color="#cfa96c"/><stop offset="1" stop-color="#866238"/></linearGradient>
<linearGradient id="prBurlap2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a08454"/><stop offset=".38" stop-color="#e2cc9c"/><stop offset=".6" stop-color="#d8c08c"/><stop offset="1" stop-color="#8e7246"/></linearGradient>
<linearGradient id="prCloth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d2c4a2"/><stop offset=".4" stop-color="#fdf8ec"/><stop offset=".6" stop-color="#f6efdd"/><stop offset="1" stop-color="#c6b690"/></linearGradient>
<radialGradient id="prDent" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#7a6a4c" stop-opacity=".6"/><stop offset=".75" stop-color="#a8966e" stop-opacity=".35"/><stop offset="1" stop-color="#c8b898" stop-opacity="0"/></radialGradient>
<linearGradient id="prLog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ac7e52"/><stop offset=".45" stop-color="#7c5232"/><stop offset="1" stop-color="#4a2e18"/></linearGradient>
<radialGradient id="prEnd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fae0b0"/><stop offset="1" stop-color="#d6a466"/></radialGradient>
<radialGradient id="prSilver" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#d2d8de"/><stop offset="1" stop-color="#7e8892"/></radialGradient>
<linearGradient id="prLeather" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#663a1c"/><stop offset=".4" stop-color="#ae7642"/><stop offset=".6" stop-color="#9c6638"/><stop offset="1" stop-color="#563218"/></linearGradient>
<radialGradient id="prElec" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fffbe4"/><stop offset=".5" stop-color="#e6d696"/><stop offset="1" stop-color="#a08c52"/></radialGradient>
<linearGradient id="prBronze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#743e16"/><stop offset=".35" stop-color="#e4a868"/><stop offset=".55" stop-color="#c27c3a"/><stop offset="1" stop-color="#683a12"/></linearGradient>
<linearGradient id="prBronzeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4a868"/><stop offset=".5" stop-color="#b8743a"/><stop offset="1" stop-color="#6e3c14"/></linearGradient>
<radialGradient id="prShell" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf2"/><stop offset=".5" stop-color="#f4da8a"/><stop offset="1" stop-color="#c69444"/></radialGradient>
<radialGradient id="prShellU" cx=".45" cy=".4" r=".8"><stop offset="0" stop-color="#fffef8"/><stop offset=".7" stop-color="#f4ead2"/><stop offset="1" stop-color="#dcc898"/></radialGradient>
<linearGradient id="prJiao" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4e8c8"/><stop offset="1" stop-color="#d8bf8e"/></linearGradient>
<linearGradient id="prClay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94401f"/><stop offset=".4" stop-color="#d8784a"/><stop offset="1" stop-color="#84361b"/></linearGradient>
<radialGradient id="prHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffecb4" stop-opacity=".85"/><stop offset=".28" stop-color="#ffcc6a" stop-opacity=".38"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient>
<radialGradient id="prFlame" cx=".5" cy=".78" r=".75"><stop offset="0" stop-color="#fffef2"/><stop offset=".38" stop-color="#ffe070"/><stop offset="1" stop-color="#ff8418"/></radialGradient>
<linearGradient id="prWax" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2d2b0"/><stop offset=".45" stop-color="#fffaf0"/><stop offset="1" stop-color="#d0bc94"/></linearGradient>
<radialGradient id="prFortGlow" cx=".5" cy=".9" r=".75"><stop offset="0" stop-color="#ffd884" stop-opacity="1"/><stop offset=".45" stop-color="#e08a3a" stop-opacity=".55"/><stop offset="1" stop-color="#4a1c12" stop-opacity="0"/></radialGradient>
<radialGradient id="prPuddle" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#d6eef6"/><stop offset=".65" stop-color="#94bccf"/><stop offset="1" stop-color="#668ca2"/></radialGradient>
<linearGradient id="prQ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffec94"/><stop offset=".55" stop-color="#ffb63e"/><stop offset="1" stop-color="#f2861a"/></linearGradient>
<linearGradient id="prBill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9e6"/><stop offset="1" stop-color="#cde2aa"/></linearGradient>
<linearGradient id="prSlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#808c98"/><stop offset="1" stop-color="#46505a"/></linearGradient>
<radialGradient id="prSmoke" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d2d2ca"/></radialGradient>
<linearGradient id="prPressW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8905a"/><stop offset="1" stop-color="#94602e"/></linearGradient>
<linearGradient id="prPressW2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ae7440"/><stop offset="1" stop-color="#7a4a22"/></linearGradient>
<radialGradient id="prGauge" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8e0cc"/></radialGradient>
<radialGradient id="prSoftW" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
`;

// ───────── small helpers ─────────
PROP.CHALK = '#f4f1e6';
PROP._g = (x, y, s, r, inner, extra) => `<g transform="${tr(x, y, s, r || 0)}"${extra ? ' ' + extra : ''}>${inner}</g>`;
// closed smooth path through points (Catmull-Rom → cubic Bézier)
PROP._blob = (pts) => {
  const n = pts.length; let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + 'Z';
};
PROP._polar = (r, n, rx, ry, jit, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2, k = 1 + (r() - .5) * 2 * jit; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; });
PROP._glint = (x, y, sz, op = 1) => FX.star(x, y, sz, op, '#ffffff');
PROP._bolt = (x, y, r = 5) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#a4aeb8" stroke="${OUT}" stroke-width="2"/><path d="M${f1(x - r * .55)} ${f1(y + r * .2)} L${f1(x + r * .55)} ${f1(y - r * .2)}" stroke="${OUT}" stroke-width="1.6"/>`;
PROP._hole = (x, y, r = 4) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#2a1a10" stroke="#5a3a22" stroke-width="1.5"/>`;
PROP._text = (x, y, str, size, o = {}) => {
  const fam = o.font || 'Fraunces', wt = o.weight || 900;
  const sz = o.max ? fitSize(String(str).replace(/'/g, '\u2019'), o.max, size, fam, wt, o.ls || 0) : size;
  return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''} fill="${o.fill || OUT}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}" paint-order="stroke"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>${esc(str)}</text>`;
};
// quadratic Bézier helpers (arrows)
PROP._qb = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];
// a cloud of puffs drawn as one merged shape: all outlines first, then all fills (pts: [[x,y,r],...])
PROP._puffs = (pts, line = OUT, sw = 2.5, fill = 'url(#prSmoke)', op = 1) => pts.length ? `<g opacity="${f2(op)}">${pts.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + sw)}" fill="${line}"/>`).join('')}${pts.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"/>`).join('')}</g>` : '';
PROP._qt = (p0, p1, p2, u) => [2 * (1 - u) * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]), 2 * (1 - u) * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1])];

// ═════════════════════ 1. THE SIX TRAIT ICONS (style sheet: returns in S4 and S9) ═════════════════════
// Every icon: a 140 px medallion (colored rim + cream disc) holding one bold glyph drawn in a ±46 px box.
// Shapes carry the meaning: shield, backpack, sliced pie, three equal coins, fence, handshake.
PROP.TRAITS = ['durable', 'portable', 'divisible', 'uniform', 'limited', 'accepted'];
PROP.TRAIT_COL = { durable: '#3f7fc0', portable: '#4f9a3c', divisible: '#e0762e', uniform: '#d99a14', limited: '#9a6232', accepted: '#b8508e' };
PROP._glyph = {
  durable(c) {
    const sh = 'M0 -46 C12 -37 27 -34 40 -35 C42 -4 36 24 0 47 C-36 24 -42 -4 -40 -35 C-27 -34 -12 -37 0 -46Z';
    let s = `<path d="${sh}" fill="${c.F('#3f7fc0')}" stroke="${c.o}" stroke-width="5"/>`;
    if (!c.ch) s += `<path d="M0 -46 C-12 -37 -27 -34 -40 -35 C-42 -4 -36 24 0 47Z" fill="#6aa6de"/><path d="${sh}" fill="none" stroke="${c.o}" stroke-width="5"/>`;
    s += `<path d="M0 -33 C9 -26 20 -24 29 -25 C30 -4 26 15 0 33 C-26 15 -30 -4 -29 -25 C-20 -24 -9 -26 0 -33Z" fill="none" stroke="${c.ch ? c.o : '#dcebf8'}" stroke-width="3.5"/>`;
    // oak-leaf boss
    s += `<path d="M0 -18 C9 -13 11 -2 7 4 C11 8 8 16 0 20 C-8 16 -11 8 -7 4 C-11 -2 -9 -13 0 -18Z" fill="${c.ch ? 'none' : '#f2c23a'}" stroke="${c.o}" stroke-width="3"/><path d="M0 -12 V18" stroke="${c.ch ? c.o : '#b8820e'}" stroke-width="2"/>`;
    s += [[-24, -22], [24, -22], [0, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c.ch ? 'none' : '#eef4fa'}" stroke="${c.o}" stroke-width="1.8"/>`).join('');
    if (!c.ch) s += `<path d="M-33 -26 C-33 -8 -28 8 -18 20" stroke="#fff" stroke-width="4" fill="none" opacity=".5"/>`;
    return s;
  },
  portable(c) {
    let s = `<path d="M-13 -36 C-13 -55 13 -55 13 -36" fill="none" stroke="${c.o}" stroke-width="10"/>`;
    if (!c.ch) s += `<path d="M-13 -36 C-13 -55 13 -55 13 -36" fill="none" stroke="#3f7f2c" stroke-width="4"/>`;
    s += `<rect x="-43" y="-4" width="16" height="34" rx="7" fill="${c.F('#3f7f2c')}" stroke="${c.o}" stroke-width="4"/><rect x="27" y="-4" width="16" height="34" rx="7" fill="${c.F('#3f7f2c')}" stroke="${c.o}" stroke-width="4"/>`;
    s += `<rect x="-32" y="-40" width="64" height="84" rx="20" fill="${c.F('#5fae4a')}" stroke="${c.o}" stroke-width="5"/>`;
    if (!c.ch) s += `<path d="M20 -30 Q28 -22 28 -8 V26 Q28 38 16 40" stroke="#3f8a30" stroke-width="7" fill="none" opacity=".55"/><path d="M-24 -4 V26" stroke="#c8f0a8" stroke-width="4" opacity=".7"/>`;
    s += `<path d="M-32 -14 C-32 -33 -22 -40 -8 -40 H8 C22 -40 32 -33 32 -14 C20 -5 -20 -5 -32 -14Z" fill="${c.F('#4a9238')}" stroke="${c.o}" stroke-width="4"/>`;
    s += `<rect x="-5" y="-12" width="10" height="16" rx="2" fill="${c.F('#3f7f2c')}" stroke="${c.o}" stroke-width="3"/><rect x="-8" y="0" width="16" height="11" rx="2.5" fill="${c.ch ? 'none' : '#f2c23a'}" stroke="${c.o}" stroke-width="3"/>`;
    s += `<rect x="-22" y="15" width="44" height="24" rx="9" fill="${c.F('#7cc45e')}" stroke="${c.o}" stroke-width="4"/><path d="M-15 22 H15" stroke="${c.ch ? c.o : '#eaf8dc'}" stroke-width="2" stroke-dasharray="3 4"/>`;
    return s;
  },
  divisible(c) {
    const R0 = 42, Ri = 31;
    const wedge = (a0, a1, r) => `M0 0 L${f1(r * Math.cos(a0))} ${f1(r * Math.sin(a0))} A${r} ${r} 0 0 1 ${f1(r * Math.cos(a1))} ${f1(r * Math.sin(a1))}Z`;
    let s = '';
    for (let i = 0; i < 6; i++) {
      const a0 = (-90 + i * 60) * Math.PI / 180, a1 = a0 + Math.PI / 3, am = (a0 + a1) / 2, pull = i === 0 ? 11 : 0;
      let w = `<path d="${wedge(a0, a1, R0)}" fill="${c.F('#e8b060')}" stroke="${c.o}" stroke-width="4"/>`;
      if (!c.ch) {
        w += `<path d="${wedge(a0 + .07, a1 - .07, Ri)}" fill="#df4a3c"/>`;
        w += `<circle cx="${f1(Math.cos(am) * 18)}" cy="${f1(Math.sin(am) * 18)}" r="3.6" fill="#a81e30"/><circle cx="${f1(Math.cos(am + .3) * 25)}" cy="${f1(Math.sin(am + .3) * 25)}" r="2.6" fill="#ff8a7a"/>`;
        w += `<path d="M${f1(Math.cos(a0 + .12) * 37)} ${f1(Math.sin(a0 + .12) * 37)} A37 37 0 0 1 ${f1(Math.cos(a1 - .12) * 37)} ${f1(Math.sin(a1 - .12) * 37)}" fill="none" stroke="#fbd894" stroke-width="2.5" stroke-dasharray="4 5"/>`;
        w += `<path d="${wedge(a0, a1, R0)}" fill="none" stroke="${c.o}" stroke-width="4"/>`;
      } else w += `<path d="M${f1(Math.cos(a0) * Ri)} ${f1(Math.sin(a0) * Ri)} A${Ri} ${Ri} 0 0 1 ${f1(Math.cos(a1) * Ri)} ${f1(Math.sin(a1) * Ri)}" fill="none" stroke="${c.o}" stroke-width="2"/>`;
      s += `<g transform="translate(${f1(Math.cos(am) * pull)} ${f1(Math.sin(am) * pull + 3)})">${w}</g>`;
    }
    return s;
  },
  uniform(c) {
    let s = '';
    for (const x of [-32, 0, 32]) {
      if (c.ch) { s += `<circle cx="${x}" cy="0" r="16" fill="${c.F('')}" stroke="${c.o}" stroke-width="4"/><circle cx="${x}" cy="0" r="10" fill="none" stroke="${c.o}" stroke-width="2"/>`; continue; }
      s += `<circle cx="${x}" cy="4" r="16" fill="#b8780e" stroke="${c.o}" stroke-width="4"/>`;
      s += `<circle cx="${x}" cy="0" r="16" fill="url(#gCoin)" stroke="${c.o}" stroke-width="4"/><circle cx="${x}" cy="0" r="10.5" fill="none" stroke="#c88a12" stroke-width="2"/>`;
      s += `<path d="M${x} -7 C${x + 5} -5 ${x + 5} 2 ${x} 7 C${x - 5} 2 ${x - 5} -5 ${x} -7Z" fill="#d79b1c"/><path d="M${x - 9} -8 Q${x - 3} -13 ${x + 5} -11" stroke="#fff8d0" stroke-width="2.4" fill="none" opacity=".85"/>`;
    }
    s += `<path d="M-46 28 H46" stroke="${c.o}" stroke-width="3" stroke-dasharray="2 7" opacity=".55"/><path d="M-46 -24 H46" stroke="${c.o}" stroke-width="3" stroke-dasharray="2 7" opacity=".55"/>`;
    return s;
  },
  limited(c) {
    let s = '';
    s += `<rect x="-47" y="-13" width="94" height="10" rx="3" fill="${c.F('#a8703e')}" stroke="${c.o}" stroke-width="3.5"/><rect x="-47" y="13" width="94" height="10" rx="3" fill="${c.F('#a8703e')}" stroke="${c.o}" stroke-width="3.5"/>`;
    for (const x of [-36, -18, 0, 18, 36]) {
      s += `<path d="M${x - 7} 38 V-21 L${x} -34 L${x + 7} -21 V38Z" fill="${c.F('#dea86a')}" stroke="${c.o}" stroke-width="4"/>`;
      if (!c.ch) s += `<path d="M${x - 3} 33 V-20" stroke="#f6d4a0" stroke-width="2.5" opacity=".8"/><circle cx="${x}" cy="-8" r="1.8" fill="${OUT}"/><circle cx="${x}" cy="18" r="1.8" fill="${OUT}"/>`;
    }
    s += `<path d="M-50 39 H50" stroke="${c.o}" stroke-width="4"/>`;
    if (!c.ch) s += `<path d="M-50 39 q3 -9 6 0 q3 -7 6 0 M40 39 q3 -9 6 0 q2 -6 5 0" fill="#6fae4a" stroke="${OUT}" stroke-width="2"/>`;
    return s;
  },
  accepted(c) {
    const sk1 = c.F('#f6cfa4'), sk2 = c.F('#c98a56'), sl1 = c.F('#4f8ac8'), sl2 = c.F('#e8843a'), o = c.o;
    let s = `<path d="M-62 34 L-50 6 L-28 17 L-38 44Z" fill="${sl1}" stroke="${o}" stroke-width="4"/><path d="M62 34 L50 6 L28 17 L38 44Z" fill="${sl2}" stroke="${o}" stroke-width="4"/>`;
    if (!c.ch) s += `<path d="M-52 14 L-42 38" stroke="#9cc6ee" stroke-width="3"/><path d="M52 14 L42 38" stroke="#ffbf8a" stroke-width="3"/>`;
    // left hand rising to the middle (its fingers are hidden behind the other hand)
    s += `<path d="M-46 12 C-40 0 -28 -10 -12 -14 L8 -17 C17 -18 20 -9 13 -6 L0 2 C-8 12 -22 22 -34 30Z" fill="${sk1}" stroke="${o}" stroke-width="4"/>`;
    // right hand, its four fingers wrapping over the left hand
    s += `<path d="M46 12 C40 0 28 -8 14 -10 L-6 -10 C-14 -8 -14 2 -8 4 L6 10 C16 18 26 24 36 30Z" fill="${sk2}" stroke="${o}" stroke-width="4"/>`;
    for (let i = 0; i < 4; i++) { const cx = -15 + i * 9, cy = 4 + i; s += `<rect x="${cx - 5}" y="${cy - 12}" width="10" height="24" rx="5" transform="rotate(28 ${cx} ${cy})" fill="${sk2}" stroke="${o}" stroke-width="3"/>`; }
    if (!c.ch) s += `<path d="M22 -6 C30 -2 36 6 40 14" stroke="#e0a878" stroke-width="3" fill="none" opacity=".8"/>`;
    // left thumb resting over the knuckles
    s += `<path d="M-8 -14 C-2 -27 16 -29 25 -21 C21 -13 8 -11 -2 -9Z" fill="${sk1}" stroke="${o}" stroke-width="3.5"/>`;
    if (!c.ch) s += `<path d="M16 -24 Q22 -25 24 -21" stroke="#fff2dc" stroke-width="2.5" fill="none"/><path d="M-36 6 C-28 -2 -18 -8 -8 -11" stroke="#fff0dc" stroke-width="2.5" fill="none" opacity=".8"/>`;
    return s;
  },
};
PROP.trait = (name, x, y, s = 1, o = {}) => {
  const fn = PROP._glyph[name]; if (!fn) return '';
  const pop = o.pop === undefined ? 1 : clamp(o.pop); if (pop <= 0) return '';
  const ch = !!o.chalk, col = PROP.TRAIT_COL[name], k = popScale(pop);
  const c = { ch, o: ch ? PROP.CHALK : OUT, F: col2 => ch ? 'rgba(244,241,230,.13)' : col2 };
  let g = '';
  if (o.glow) g += `<circle r="150" fill="url(#gGlow)" opacity="${f2(clamp(o.glow) * (o.t !== undefined ? .85 + .15 * Math.sin(o.t * 4) : 1))}"/>`;
  if (o.badge !== false) {
    if (ch) g += `<circle r="64" fill="none" stroke="${PROP.CHALK}" stroke-width="4" opacity=".85"/>`;
    else g += `<circle cy="6" r="70" fill="${OUT}" opacity=".22"/><circle r="68" fill="${col}" stroke="${OUT}" stroke-width="5"/><circle r="56" fill="url(#prBadge)" stroke="${OUT}" stroke-width="3.5"/><path d="M-55 -26 A61 61 0 0 1 -18 -59" stroke="#fff" stroke-width="5" opacity=".45" fill="none"/>`;
  }
  g += o.badge === false ? `<g transform="scale(1.3)">${fn(c)}</g>` : fn(c);
  if (o.label) {
    const word = typeof o.label === 'string' ? o.label : name.toUpperCase();
    g += ch ? `<text x="0" y="118" text-anchor="middle" font-family="Patrick Hand" font-size="42" fill="${PROP.CHALK}" opacity=".95">${esc(word)}</text>`
      : txt(0, 120, word, { size: 36, font: 'Nunito', weight: 900, fill: o.labelFill || '#fff7e6', max: 230 });
  }
  if (ch) g = `<g opacity=".93">${g}</g>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2((o.rot || 0) - (1 - pop) * 25)}) scale(${(Math.round(s * k * 1e4) / 1e4)})"${pop < .3 ? ` opacity="${f2(pop / .3)}"` : ''}>${g}</g>`;
};

// ═════════════════════ 2. TRADING-GAME TREASURES ═════════════════════
// textured acorn (~54×80 at s=1, centered); v picks the darker variant
PROP._acorn = (x, y, s = 1, rot = 0, v = 0) => {
  let g = `<path d="M-21 -6 C-23 16 -9 33 0 39 C9 33 23 16 21 -6Z" fill="url(#${v > .5 ? 'prAcorn2' : 'prAcorn'})" stroke="${OUT}" stroke-width="4"/>`;
  g += `<path d="M-2 37 L0 45 L2 37" fill="#5a3418" stroke="${OUT}" stroke-width="2.5"/>`;
  g += `<path d="M-12 1 C-13 13 -7 24 -2 30" stroke="#ffe4ae" stroke-width="4.5" fill="none" opacity=".55"/>`;
  g += `<path d="M8 3 C9 14 6 24 1 31 M15 -1 C15 9 12 17 8 25" stroke="#7a4618" stroke-width="1.6" fill="none" opacity=".4"/>`;
  g += `<path d="M-26 -4 C-30 -28 30 -28 26 -4 C14 1 -14 1 -26 -4Z" fill="url(#prCap)" stroke="${OUT}" stroke-width="4"/>`;
  for (let j = 0; j < 3; j++) { const yy = -17 + j * 5.5, cnt = 5 - (j === 0 ? 1 : 0); for (let i = 0; i < cnt; i++) { const xx = (i - (cnt - 1) / 2) * 9 + (j % 2) * 2; g += `<path d="M${f1(xx - 3.5)} ${f1(yy + 2)} q3.5 -5 7 0" stroke="#3e2410" stroke-width="1.7" fill="none" opacity=".75"/>`; } }
  g += `<path d="M-22 -5 C-10 -1 10 -1 22 -5" stroke="#cfa070" stroke-width="2.2" fill="none" opacity=".85"/><path d="M-15 -19 Q-6 -24 6 -23" stroke="#dcb084" stroke-width="2.5" fill="none" opacity=".6"/>`;
  g += `<path d="M0 -21 q1 -9 8 -12" stroke="${OUT}" stroke-width="6" fill="none"/><path d="M0 -21 q1 -9 8 -12" stroke="#7a4a24" stroke-width="3" fill="none"/>`;
  return `<g transform="${tr(x, y, s, rot)}">${g}</g>`;
};
PROP.acornPile = (x, y, s = 1, n = 7) => {
  n = Math.max(1, Math.round(n));
  const r = R(91 + n * 13);
  let b = 1; while (b * (b + 1) / 2 < n) b++;
  const pts = []; let left = n;
  for (let row = 0; left > 0 && row < b; row++) {
    const cnt = Math.min(left, b - row);
    for (let i = 0; i < cnt; i++) {
      const lying = row === 0 && r() < .45;
      pts.push([row, (i - (cnt - 1) / 2) * 46 + (r() - .5) * 8, -36 - row * 38 + (r() - .5) * 6 + (lying ? 8 : 0), lying ? (r() < .5 ? -1 : 1) * (70 + r() * 25) : (r() - .5) * 60, r()]);
    }
    left -= cnt;
  }
  pts.sort((a, b2) => b2[0] - a[0]);
  let g = shadow(0, 4, b * 25 + 18, 13, .85);
  for (const [, px, py, rot, v] of pts) g += PROP._acorn(px, py, 1, rot, v);
  return PROP._g(x, y, s, 0, g);
};
// single glossy berry, centered
PROP._berry = (x, y, r, v = 0, rot = 0) => {
  const fill = v < .4 ? 'url(#prBerry)' : v < .75 ? 'url(#prBerry2)' : 'url(#prBerry3)';
  let g = `<circle r="${f1(r)}" fill="${fill}" stroke="${OUT}" stroke-width="${f1(Math.max(2.2, r * .17))}"/>`;
  g += `<ellipse cx="${f1(-r * .34)}" cy="${f1(-r * .36)}" rx="${f1(r * .32)}" ry="${f1(r * .2)}" transform="rotate(-35 ${f1(-r * .34)} ${f1(-r * .36)})" fill="#fff" opacity=".72"/>`;
  g += `<circle cx="${f1(r * .2)}" cy="${f1(-r * .52)}" r="${f1(r * .09)}" fill="#fff" opacity=".9"/>`;
  g += `<path d="M${f1(r * .3)} ${f1(r * .32)} l${f1(r * .12)} ${f1(-r * .1)} M${f1(r * .3)} ${f1(r * .32)} l${f1(r * .14)} ${f1(r * .08)} M${f1(r * .3)} ${f1(r * .32)} l${f1(-r * .04)} ${f1(r * .15)}" stroke="#4a0812" stroke-width="${f1(Math.max(1.2, r * .07))}" opacity=".7"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">${g}</g>`;
};
PROP.berry = (x, y, s = 1, squish = 0) => {
  const q = clamp(squish), r = 24, e = Ease.sine(q);
  const sy = 1 - .8 * e, sx = 1 + .85 * e;
  let g = shadow(0, 0, r * 1.15 * sx, 6, .7);
  if (q > .2) {
    const k = clamp((q - .2) / .55), rr = R(77);
    let sp = '';
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI + (rr() - .5) * .3, d = r * (1.1 + 1.5 * k) * (.6 + rr() * .5); sp += `<ellipse cx="${f1(Math.cos(a) * d)}" cy="${f1(-2 + Math.sin(a) * d * .25)}" rx="${f1(2.5 + rr() * 4 * k)}" ry="${f1(1.6 + rr() * 2 * k)}" fill="#b4142c"/>`; }
    g += `<path d="${PROP._blob(PROP._polar(R(5), 10, r * (1 + 1.1 * k), r * .26 * (1 + .6 * k), .18).map(([a, b]) => [a, b - 2]))}" fill="#c01a32" stroke="${OUT}" stroke-width="2.5" opacity="${f2(clamp(k * 2))}"/>` + sp;
  }
  let b = `<circle r="${r}" fill="url(#prBerry)" stroke="${OUT}" stroke-width="${f1(4 / Math.sqrt(sx * sy))}"/>`;
  b += `<ellipse cx="-8" cy="-9" rx="7.5" ry="4.6" transform="rotate(-35 -8 -9)" fill="#fff" opacity="${f2(.75 * (1 - q * .7))}"/><circle cx="5" cy="-12.5" r="2.2" fill="#fff" opacity="${f2(.9 * (1 - q))}"/>`;
  if (q > .3) b += `<path d="M-14 4 Q-4 9 6 4 M-6 12 Q4 15 14 10" stroke="#6a0818" stroke-width="2" fill="none" opacity="${f2(clamp((q - .3) * 2))}"/>`;
  g += `<g transform="translate(0 ${f1(-r * sy)}) scale(${f2(sx)} ${f2(sy)})">${b}</g>`;
  g += `<g transform="translate(0 ${f1(-2 * r * sy + 2)}) rotate(${f2(-20 - 60 * e)}) scale(1 ${f2(1 - .4 * e)})"><path d="M0 0 q2 -10 8 -14" stroke="${OUT}" stroke-width="5" fill="none"/><path d="M0 0 q2 -10 8 -14" stroke="#4f7a2a" stroke-width="2.5" fill="none"/><path d="M4 -8 C10 -16 22 -16 26 -10 C20 -4 10 -4 4 -8Z" fill="#6fae4a" stroke="${OUT}" stroke-width="2.5"/></g>`;
  return PROP._g(x, y, s, 0, g);
};
PROP.berryBasket = (x, y, s = 1) => {
  const id = uid('prBk'), r = R(313);
  const body = 'M-90 -92 C-88 -40 -72 -6 -56 0 H56 C72 -6 88 -40 90 -92 Z';
  let g = shadow(0, 2, 110, 16, .85);
  // handle (behind the berries)
  g += `<path d="M-78 -98 C-74 -214 74 -214 78 -98" fill="none" stroke="${OUT}" stroke-width="15"/><path d="M-78 -98 C-74 -214 74 -214 78 -98" fill="none" stroke="#c8955a" stroke-width="8"/><path d="M-78 -98 C-74 -214 74 -214 78 -98" fill="none" stroke="#8a5a30" stroke-width="8" stroke-dasharray="3 9"/>`;
  g += `<ellipse cx="0" cy="-92" rx="90" ry="20" fill="#6a4020" stroke="${OUT}" stroke-width="4"/>`;
  // heap of berries (back to front)
  const bs = [];
  for (let i = 0; i < 34; i++) { const u = (r() - .5) * 2, h = Math.max(0, 1 - u * u); bs.push([u * 76, -92 - h * (18 + r() * 38) + r() * 8, 13 + r() * 5, r(), r() * 360]); }
  bs.sort((a, b2) => a[1] - b2[1]);
  bs.slice(0, 18).forEach(b2 => g += PROP._berry(b2[0], b2[1], b2[2], b2[3], b2[4]));
  g += `<path d="M-30 -132 C-20 -152 4 -154 10 -140 C0 -132 -16 -128 -30 -132Z" fill="#6fae4a" stroke="${OUT}" stroke-width="3"/><path d="M-28 -132 Q-10 -140 8 -140" stroke="#4f8a30" stroke-width="2" fill="none"/>`;
  g += `<path d="M36 -118 C52 -136 74 -128 74 -114 C62 -110 48 -110 36 -118Z" fill="#7cc45e" stroke="${OUT}" stroke-width="3"/><path d="M38 -118 Q56 -122 72 -115" stroke="#4f8a30" stroke-width="2" fill="none"/>`;
  bs.slice(18).forEach(b2 => g += PROP._berry(b2[0], b2[1], b2[2], b2[3], b2[4]));
  // woven body
  g += `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="url(#prWicker)"/><g clip-path="url(#${id})">`;
  for (let j = 0; j < 7; j++) for (let i = -5; i <= 5; i++) { const yy = -86 + j * 13, xx = i * 20 + (j % 2) * 10; g += `<rect x="${xx - 9}" y="${yy}" width="18" height="10" rx="5" fill="${(i + j) % 2 ? '#d8a868' : '#b88048'}" stroke="#7a4c26" stroke-width="1.5"/>`; }
  g += `<path d="M-90 -92 C-88 -40 -72 -6 -56 0 H-30 V-92Z" fill="#5a3418" opacity=".18"/><path d="M90 -92 C88 -40 72 -6 56 0 H34 V-92Z" fill="#3a2010" opacity=".26"/></g>`;
  g += `<path d="${body}" fill="none" stroke="${OUT}" stroke-width="5"/>`;
  // braided front rim
  g += `<path d="M-90 -92 A90 20 0 0 0 90 -92" fill="none" stroke="${OUT}" stroke-width="17"/><path d="M-90 -92 A90 20 0 0 0 90 -92" fill="none" stroke="#c48c52" stroke-width="10"/><path d="M-90 -92 A90 20 0 0 0 90 -92" fill="none" stroke="#7a4c26" stroke-width="10" stroke-dasharray="4 7"/><path d="M-80 -84 A88 18 0 0 0 0 -72" fill="none" stroke="#f0c890" stroke-width="2.5" opacity=".8"/>`;
  return PROP._g(x, y, s, 0, g);
};
// one downy feather pointing up from (0,0)
PROP._feather = (L, W, bend, seed, tone = 0) => {
  const r = R(seed * 17 + 3), P0 = [0, 0], P1 = [bend * .25, -L * .5], P2 = [bend, -L];
  const base = ['#d9dde2', '#c9ced5', '#e4e7ea'][tone % 3], edge = ['#9aa2ac', '#8a929d', '#a7aeb6'][tone % 3], tipC = ['#6f7884', '#5f6874', '#868e98'][tone % 3];
  const at = (u) => { const c = PROP._qb(P0, P1, P2, u), tg = PROP._qt(P0, P1, P2, u), tl = Math.hypot(tg[0], tg[1]); return [c, -tg[1] / tl, tg[0] / tl, tg[0] / tl, tg[1] / tl]; };
  const prof = (u) => { const v = clamp((u - .2) / .8); return v <= 0 ? 0 : Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.7) / 2), .8) * (v > .72 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - .72) / .28, 2))) : 1); };
  const N = 22, nL = [.5 + r() * .12, .78 + r() * .06], nR = [.4 + r() * .1, .66 + r() * .08], left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const u = .2 + .8 * i / N, [c, nx, ny, tx, ty] = at(u), w = prof(u);
    const wl = W * w * (1 + (r() - .5) * .08), wr = W * .72 * w * (1 + (r() - .5) * .08);
    left.push([c[0] + nx * wl, c[1] + ny * wl]); right.push([c[0] - nx * wr, c[1] - ny * wr]);
    // V-shaped splits in the vane (pointing toward the tip like the barbs)
    for (const nu of nL) if (Math.abs(u - nu) < .8 / N / 2) { const k = wl * .55; left.push([c[0] + nx * (wl - k) + tx * 3, c[1] + ny * (wl - k) + ty * 3], [c[0] + nx * wl + tx * 9, c[1] + ny * wl + ty * 9]); }
    for (const nu of nR) if (Math.abs(u - nu) < .8 / N / 2) { const k = wr * .5; right.push([c[0] - nx * (wr - k) + tx * 3, c[1] - ny * (wr - k) + ty * 3], [c[0] - nx * wr + tx * 9, c[1] - ny * wr + ty * 9]); }
  }
  const tipPt = [P2[0] + bend * .02, P2[1] - 2];
  const pts = left.concat([tipPt], right.reverse()), d = 'M' + pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join(' L') + 'Z';
  const id = uid('prFe');
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})">`;
  // edge shading, darker tip band, fine barbs angled toward the tip
  for (let i = 0; i <= 14; i++) {
    const u = .22 + .78 * i / 14, [c, nx, ny, tx, ty] = at(u), w = W * 1.3;
    s += `<path d="M${f1(c[0])} ${f1(c[1])} L${f1(c[0] + nx * w + tx * w * .9)} ${f1(c[1] + ny * w + ty * w * .9)} M${f1(c[0])} ${f1(c[1])} L${f1(c[0] - nx * w + tx * w * .9)} ${f1(c[1] - ny * w + ty * w * .9)}" stroke="${i % 2 ? '#ffffff' : edge}" stroke-width="${i % 2 ? 1.6 : 1.3}" opacity="${i % 2 ? .55 : .6}"/>`;
  }
  s += `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${f1(W * .5)}" opacity=".4"/>`;
  { const [c] = at(.9); s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(L * .14)}" fill="${tipC}" opacity=".75"/>`; }
  s += `</g><path d="${d}" fill="none" stroke="#4f555d" stroke-width="2.6"/>`;
  // a few loose barbs sticking out near the base
  for (let i = 0; i < 6; i++) { const u = .24 + r() * .2, sd = i % 2 ? 1 : -1, [c, nx, ny, tx, ty] = at(u), w = W * prof(u) * (sd > 0 ? 1 : .72); s += `<path d="M${f1(c[0] + sd * nx * w * .8)} ${f1(c[1] + sd * ny * w * .8)} l${f1(sd * nx * 9 + tx * 5)} ${f1(sd * ny * 9 + ty * 5)}" stroke="#4f555d" stroke-width="1.6"/>`; }
  // shaft (quill), extending below the vane
  const sd2 = `M0 0 Q${f1(P1[0])} ${f1(P1[1])} ${f1(P2[0] * .97)} ${f1(P2[1] * .96)}`;
  s += `<path d="${sd2}" stroke="#4f555d" stroke-width="5" fill="none"/><path d="${sd2}" stroke="#f4f2ea" stroke-width="2.4" fill="none"/>`;
  // downy fluff (afterfeather) around the lower quill
  const fc = []; for (let i = 0; i < 6; i++) { const [c] = at(.12 + r() * .14); fc.push([c[0] + (r() - .5) * W * 1.2, c[1], W * (.28 + r() * .18)]); }
  for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1, len = W * (.8 + r() * .8), [c] = at(.1 + r() * .16), wd = `M${f1(c[0])} ${f1(c[1])} q${f1(sd * len * .5)} ${f1(-6 - r() * 6)} ${f1(sd * len)} ${f1(-2 + r() * 8)}`; s += `<path d="${wd}" stroke="#6f7680" stroke-width="4.6" fill="none"/><path d="${wd}" stroke="#f2f3f5" stroke-width="2.2" fill="none"/>`; }
  s += fc.map(([x, y, rr]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr + 2.2)}" fill="#6f7680"/>`).join('') + fc.map(([x, y, rr]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="#eceef1"/>`).join('') + fc.slice(0, 3).map(([x, y, rr]) => `<circle cx="${f1(x - rr * .3)}" cy="${f1(y - rr * .3)}" r="${f1(rr * .42)}" fill="#ffffff"/>`).join('');
  return s;
};
PROP.featherBundle = (x, y, s = 1) => {
  const F = [[-40, 150, 22, -16, 1], [-20, 176, 24, -10, 0], [0, 192, 25, 4, 2], [20, 174, 24, 12, 1], [40, 148, 22, 18, 0]];
  let g = shadow(0, 2, 70, 10, .8);
  g += `<path d="M-6 0 L-2 -22 M0 2 L1 -22 M6 0 L3 -22" stroke="#4f555d" stroke-width="5.5"/><path d="M-6 0 L-2 -22 M0 2 L1 -22 M6 0 L3 -22" stroke="#f0eee6" stroke-width="2.8"/>`;
  [0, 4, 1, 3, 2].forEach(i => { const [a, L, W, b, tone] = F[i]; g += `<g transform="translate(0 -22) rotate(${a})">${PROP._feather(L, W, b, i + 1, tone)}</g>`; });
  const tw = '#c8a46a';
  g += [-31, -25, -19].map(yy => `<ellipse cx="0" cy="${yy}" rx="13" ry="4.5" fill="none" stroke="${OUT}" stroke-width="5"/><ellipse cx="0" cy="${yy}" rx="13" ry="4.5" fill="none" stroke="${tw}" stroke-width="2.6"/>`).join('');
  const bow = `M0 -26 C-10 -44 -34 -40 -28 -26 C-24 -18 -10 -22 0 -26Z M0 -26 C10 -44 34 -40 28 -26 C24 -18 10 -22 0 -26Z`;
  g += `<path d="${bow}" fill="${tw}" stroke="${OUT}" stroke-width="3"/><path d="M-6 -32 Q-16 -36 -24 -30 M6 -32 Q16 -36 24 -30" stroke="#f0d8a8" stroke-width="2" fill="none"/><path d="M0 -26 C-6 -14 -16 -6 -20 4 M0 -26 C6 -12 12 -4 20 6" stroke="${OUT}" stroke-width="5" fill="none"/><path d="M0 -26 C-6 -14 -16 -6 -20 4 M0 -26 C6 -12 12 -4 20 6" stroke="${tw}" stroke-width="2.6" fill="none"/><circle cx="0" cy="-26" r="4.5" fill="${tw}" stroke="${OUT}" stroke-width="2.5"/>`;
  return PROP._g(x, y, s, 0, g);
};
// one loose feather (e.g. drifting down), pointing up from its quill end at (x,y)
PROP.feather = (x, y, s = 1, rot = 0, o = {}) => PROP._g(x, y, s, rot, PROP._feather(o.len || 180, o.w || 24, o.bend === undefined ? 10 : o.bend, o.seed || 3, o.tone || 0));
PROP.coinStack = (x, y, s = 1, n = 5) => {
  n = Math.max(1, Math.round(n));
  const r = R(7 + n * 3), rx = 26, ry = 10, h = 7;
  let g = shadow(0, 2, rx * 1.45, 9, .85);
  for (let i = 0; i < n; i++) {
    const cx = (r() - .5) * 5, cy = -ry - h - i * h;
    g += `<path d="M${f1(cx - rx)} ${cy} V${cy + h} A${rx} ${ry} 0 0 0 ${f1(cx + rx)} ${cy + h} V${cy} Z" fill="#d49a1e" stroke="#7a4e08" stroke-width="2.5"/>`;
    for (let k = 1; k < 12; k++) { const a = Math.PI * k / 12, px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; g += `<path d="M${f1(px)} ${f1(py + 1)} V${f1(py + h - 1)}" stroke="#a06c0c" stroke-width="1.4" opacity=".75"/>`; }
    g += `<ellipse cx="${f1(cx)}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#gCoin)" stroke="#7a4e08" stroke-width="2.5"/>`;
    if (i === n - 1) g += `<ellipse cx="${f1(cx)}" cy="${cy}" rx="${rx * .7}" ry="${ry * .7}" fill="none" stroke="#c88a12" stroke-width="2"/><path d="M${f1(cx - 7)} ${cy} C${f1(cx - 3)} ${cy - 5} ${f1(cx + 3)} ${cy - 5} ${f1(cx + 7)} ${cy} C${f1(cx + 3)} ${cy + 5} ${f1(cx - 3)} ${cy + 5} ${f1(cx - 7)} ${cy}Z" fill="#d79b1c"/><path d="M${f1(cx - 16)} ${cy - 3} Q${f1(cx - 6)} ${cy - 8} ${f1(cx + 8)} ${cy - 7}" stroke="#fff8d0" stroke-width="2.4" fill="none" opacity=".85"/>`;
  }
  return PROP._g(x, y, s, 0, g);
};

// ═════════════════════ 3. BENNY'S CHASE ═════════════════════
PROP.broom = (x, y, s = 1, o = {}) => {
  const nb = o.bristles === undefined ? 99 : Math.max(0, Math.round(o.bristles)), r = R(41);
  let g = '';
  g += `<rect x="-8" y="-332" width="16" height="232" rx="8" fill="url(#prWoodH)" stroke="${OUT}" stroke-width="4"/><path d="M-3 -320 V-120" stroke="#f0c890" stroke-width="3" opacity=".55"/><circle cx="0" cy="-318" r="3.5" fill="${OUT}"/>`;
  if (nb >= 20) {
    g += `<path d="M-22 -88 C-40 -60 -68 -30 -80 0 L80 0 C68 -30 40 -60 22 -88Z" fill="#e2b84e" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < 26; i++) { const u = i / 25, xt = lerp(-17, 17, u), xb = lerp(-76, 76, u) + (r() - .5) * 6; g += `<path d="M${f1(xt)} -86 Q${f1(lerp(xt, xb, .55) + (r() - .5) * 6)} -40 ${f1(xb)} ${f1(-2 + r() * 4)}" stroke="${i % 3 ? '#b88a2a' : '#f6dc8a'}" stroke-width="1.8" fill="none"/>`; }
    g += `<path d="M-80 0 ${Array.from({ length: 16 }, (_, i) => `L${f1(-80 + (i + .5) * 10)} ${f1(3 + r() * 5)} L${f1(-80 + (i + 1) * 10)} 0`).join(' ')}" fill="#d8ac40" stroke="${OUT}" stroke-width="2.5"/>`;
    g += `<path d="M-50 -46 C-20 -52 20 -52 50 -46" stroke="${OUT}" stroke-width="8" fill="none"/><path d="M-50 -46 C-20 -52 20 -52 50 -46" stroke="#c0392b" stroke-width="4.5" fill="none"/><path d="M-44 -47 C-20 -52 20 -52 44 -47" stroke="#ffd0c0" stroke-width="1.5" stroke-dasharray="3 5" fill="none"/>`;
  } else {
    for (let i = 0; i < nb; i++) {
      const u = nb === 1 ? .5 : i / (nb - 1), x0 = lerp(-12, 12, u), len = 74 + r() * 12, sd = x0 < -2 ? -1 : x0 > 2 ? 1 : 0;
      const x1 = x0 + sd * (12 + r() * 10) + (r() - .5) * 6, kx = x0 + sd * 4 + (r() - .5) * 8;
      const d = `M${f1(x0)} -86 Q${f1(kx)} ${f1(-86 + len * .5)} ${f1(x1)} ${f1(-86 + len)}`;
      g += `<path d="${d}" stroke="${OUT}" stroke-width="5.5" fill="none"/><path d="${d}" stroke="#e2b84e" stroke-width="2.8" fill="none"/>`;
    }
    for (let i = 0; i < 7; i++) g += `<path d="M${f1(-16 + i * 5.3)} -86 v${f1(3 + r() * 3)}" stroke="#b88a2a" stroke-width="2.5"/>`;
  }
  g += `<path d="M-19 -114 H19 L24 -84 H-24Z" fill="#c0392b" stroke="${OUT}" stroke-width="4"/>`;
  for (let i = 0; i < 5; i++) g += `<path d="M${-20 + i * 9} -112 l7 26" stroke="#7a2318" stroke-width="2.2"/>`;
  g += `<path d="M-18 -108 H18" stroke="#ff9a88" stroke-width="2" opacity=".7"/>`;
  return PROP._g(x, y, s, o.rot, g);
};
PROP._nail = (x, y, len, a) => {
  const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), ex = x + sa * len, ey = y + ca * len;
  return `<path d="M${f1(x)} ${f1(y)} L${f1(ex)} ${f1(ey)}" stroke="${OUT}" stroke-width="6.5"/><path d="M${f1(x)} ${f1(y)} L${f1(ex)} ${f1(ey)}" stroke="#9aa4ae" stroke-width="3.6"/><path d="M${f1(x - .8)} ${f1(y + 2)} L${f1(ex - .8)} ${f1(ey - 2)}" stroke="#eef2f6" stroke-width="1.2"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="6.5" ry="2.8" transform="rotate(${f2(-a)} ${f1(x)} ${f1(y)})" fill="url(#prSteel)" stroke="${OUT}" stroke-width="2"/>`;
};
PROP.nails = (x, y, s = 1) => {
  const r = R(55);
  let g = shadow(0, 2, 92, 10, .8);
  g += `<path d="M-64 -60 L-55 -76 H55 L64 -60Z" fill="#5a3418" stroke="${OUT}" stroke-width="4"/>`;
  const ns = []; for (let i = 0; i < 16; i++) ns.push([-46 + (i % 8) * 13 + (r() - .5) * 6, -80 - r() * 22 - (i < 8 ? 0 : 6), (r() - .5) * 50]);
  ns.sort((a, b) => a[1] - b[1]).forEach(([nx, ny, a]) => g += PROP._nail(nx, ny, 40, a));
  g += `<rect x="-64" y="-62" width="128" height="62" rx="4" fill="url(#gWood)" stroke="${OUT}" stroke-width="4"/><path d="M-64 -40 H64" stroke="#6a4224" stroke-width="2.5" opacity=".6"/><path d="M-58 -56 H58" stroke="#e2b07a" stroke-width="2.5" opacity=".6"/>`;
  g += [[-56, -54], [56, -54], [-56, -8], [56, -8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="#4a3a2a"/>`).join('');
  g += PROP._text(0, -12, 'NAILS', 22, { font: 'Nunito', fill: '#4a2a12', ls: 2, op: .85 });
  g += PROP._nail(-80, -6, 34, 72) + PROP._nail(70, -3, 34, -64) + PROP._nail(88, -12, 30, -80);
  return PROP._g(x, y, s, 0, g);
};
PROP.stringBall = (x, y, s = 1, o = {}) => {
  const R0 = 40, id = uid('prSb'), t = o.t || 0, sw = o.t !== undefined ? Math.sin(t * 2.2) * 6 : 0;
  let g = '';
  if (o.hang) g += `<path d="M0 ${-R0 + 6} V${-R0 - o.hang}" stroke="${OUT}" stroke-width="5"/><path d="M0 ${-R0 + 6} V${-R0 - o.hang}" stroke="#dcc080" stroke-width="2.6"/>`;
  if (o.end !== false) {
    const L = o.endLen || 1, d = `M28 28 C${f1(44 + sw * .3)} ${f1(48 * L)} ${f1(26 + sw)} ${f1(70 * L)} ${f1(48 + sw)} ${f1(84 * L)} S${f1(70 + sw * .6)} ${f1(98 * L)} ${f1(62 + sw * 1.2)} ${f1(114 * L)}`;
    g += `<path d="${d}" stroke="${OUT}" stroke-width="5.5" fill="none"/><path d="${d}" stroke="#dcc080" stroke-width="3" fill="none"/>`;
  }
  g += `<clipPath id="${id}"><circle r="${R0 - 1}"/></clipPath><circle r="${R0}" fill="url(#prTwine)"/><g clip-path="url(#${id})">`;
  [[-30, .32], [20, .5], [70, .28], [110, .45], [150, .35], [-70, .55], [40, .2]].forEach(([a, k]) => g += `<ellipse rx="${R0 * .98}" ry="${f1(R0 * k)}" transform="rotate(${a})" fill="none" stroke="#a8874a" stroke-width="2.6"/><ellipse rx="${R0 * .98}" ry="${f1(R0 * k - 2.5)}" transform="rotate(${a})" fill="none" stroke="#f6e4b0" stroke-width="1.2" opacity=".8"/>`);
  g += `<circle cx="10" cy="12" r="${R0}" fill="#6a4a1a" opacity=".16"/></g>`;
  g += `<circle r="${R0}" fill="none" stroke="${OUT}" stroke-width="4"/><path d="M-26 -18 A30 30 0 0 1 -8 -32" stroke="#fff" stroke-width="5" fill="none" opacity=".55"/>`;
  return PROP._g(x, y, s, o.rot, g);
};
PROP.priceTag = (x, y, s = 1, text = '?', o = {}) => {
  const w = o.w || 170, h = o.h || 210, L = o.string === undefined ? 70 : o.string, t = o.t || 0;
  const sway = (o.rot || 0) + (o.t !== undefined ? Math.sin(t * 1.7) * 4 : 0);
  const top = L - 20, hw = w / 2;
  const body = `M${-hw} ${top + 46} L${-w * .2} ${top} H${w * .2} L${hw} ${top + 46} V${top + h - 16} Q${hw} ${top + h} ${hw - 16} ${top + h} H${-hw + 16} Q${-hw} ${top + h} ${-hw} ${top + h - 16}Z`;
  let g = `<path d="M0 0 C-6 ${f1(L * .4)} 6 ${f1(L * .7)} 0 ${top + 24}" stroke="${OUT}" stroke-width="5" fill="none"/><path d="M0 0 C-6 ${f1(L * .4)} 6 ${f1(L * .7)} 0 ${top + 24}" stroke="#c9a46a" stroke-width="2.6" fill="none"/>`;
  g += `<path d="${body}" transform="translate(5 7)" fill="${OUT}" opacity=".2"/><path d="${body}" fill="url(#prTag)" stroke="${OUT}" stroke-width="5"/>`;
  g += `<path d="M${-hw + 12} ${top + 50} L${-w * .2 + 6} ${top + 12} H${w * .2 - 6} L${hw - 12} ${top + 50} V${top + h - 22} Q${hw - 12} ${top + h - 12} ${hw - 22} ${top + h - 12} H${-hw + 22} Q${-hw + 12} ${top + h - 12} ${-hw + 12} ${top + h - 22}Z" fill="none" stroke="${o.trim || '#e0a850'}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  g += `<circle cx="0" cy="${top + 24}" r="14" fill="#f2c870" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="${top + 24}" r="6" fill="#2a1a10"/><path d="M0 ${top + 18} q-10 -6 -4 -14" stroke="#c9a46a" stroke-width="2.6" fill="none"/>`;
  // dog-ear
  g += `<path d="M${hw} ${top + h - 34} L${hw - 22} ${top + h - 34} L${hw - 22} ${top + h - 12}" fill="none"/><path d="M${hw - 1} ${top + h - 30} Q${hw - 20} ${top + h - 30} ${hw - 26} ${top + h - 8}" fill="#e8d0a0" stroke="${OUT}" stroke-width="2.5" opacity=".9"/>`;
  const lines = String(text).split('\n'), size0 = o.size || Math.min(84, (h - 90) / (lines.length * 1.05));
  const size = Math.min(...lines.map(l => fitSize(l.replace(/'/g, '\u2019'), w - 44, size0, o.font || 'Fraunces', 900, 0)));
  const y0 = top + 58 + (h - 76) / 2 - (lines.length - 1) * size * .55 + size * .35;
  lines.forEach((ln, i) => g += PROP._text(0, y0 + i * size * 1.08, ln, size, { font: o.font || 'Fraunces', fill: o.col || '#c43b3b' }));
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(sway)}) scale(${f2(s)})">${g}</g>`;
};
PROP.sock = (x, y, s = 1, rot = 0) => {
  const id = uid('prSk');
  const sh = 'M-24 -64 H24 V6 C24 22 34 30 50 32 H66 C84 33 90 46 88 58 C86 72 74 76 62 76 H10 C-14 76 -24 60 -24 42 Z';
  let g = `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="#f6efe2"/><g clip-path="url(#${id})">`;
  g += [-38, -16, 6].map(yy => `<rect x="-30" y="${yy}" width="60" height="11" fill="#e05a4a"/>`).join('');
  g += `<circle cx="74" cy="56" r="24" fill="#4f8ac8"/><circle cx="-4" cy="56" r="25" fill="#4f8ac8"/><rect x="-30" y="-66" width="60" height="18" fill="#e05a4a"/>`;
  for (let i = 0; i < 7; i++) g += `<path d="M${-20 + i * 6.6} -64 V-50" stroke="#b83a30" stroke-width="2"/>`;
  g += `<path d="M-24 -64 H24 V6 C24 22 34 30 50 32 H66 C84 33 90 46 88 58" fill="none" stroke="#fff" stroke-width="7" opacity=".25" transform="translate(-6 0)"/><path d="M10 76 C-14 76 -24 60 -24 42" fill="none" stroke="#3a2010" stroke-width="10" opacity=".14"/></g>`;
  g += `<path d="${sh}" fill="none" stroke="${OUT}" stroke-width="4"/><path d="M-24 -48 H24" stroke="${OUT}" stroke-width="2.5"/><path d="M10 30 Q18 38 24 34 M4 40 Q14 48 22 44" stroke="${OUT}" stroke-width="2" fill="none" opacity=".45"/>`;
  g += `<ellipse cx="80" cy="50" rx="4.5" ry="3.5" fill="#3b2719"/>`;
  return `<g transform="${tr(x, y, s, rot)}"><g transform="translate(-33 -6)">${g}</g></g>`;
};
PROP.boulder = (x, y, s = 1, o = {}) => {
  const r = R(23), sh = 'M-182 0 C-198 -52 -184 -132 -122 -182 C-72 -224 30 -238 98 -206 C160 -178 198 -110 190 -40 C188 -18 182 -6 174 0 Z';
  let g = shadow(0, 2, 210, 22, .9);
  g += `<path d="${sh}" fill="url(#prStone)" stroke="${OUT}" stroke-width="6"/>`;
  g += `<path d="M-150 -150 C-100 -200 0 -220 70 -200 C20 -190 -60 -176 -120 -130Z" fill="#e6e9e8" opacity=".45"/><path d="M190 -40 C188 -18 182 -6 174 0 H-20 C60 -10 150 -50 170 -120 C186 -100 192 -70 190 -40Z" fill="#3e4442" opacity=".22"/>`;
  g += `<path d="M110 -196 L96 -160 L112 -138 M-160 -60 L-134 -74 L-128 -48 M40 -30 L60 -12" stroke="#4e5452" stroke-width="3.5" fill="none"/>`;
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI, d = r(); const px = Math.cos(a) * 170 * d, py = -10 - Math.sin(a) * 200 * d; g += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(1.5 + r() * 2.5)}" fill="${r() < .5 ? '#7c8180' : '#eef0ee'}" opacity=".7"/>`; }
  g += `<path d="M-182 0 C-186 -16 -172 -30 -156 -22 C-150 -36 -128 -36 -124 -20 C-112 -28 -96 -18 -100 0Z" fill="#6fa64e" stroke="${OUT}" stroke-width="3"/><path d="M-166 -14 q6 -6 12 -2 M-136 -16 q6 -6 12 0" stroke="#a8d080" stroke-width="2.5" fill="none"/>`;
  g += `<path d="M130 0 C130 -12 146 -18 154 -8 C160 -16 176 -10 172 0Z" fill="#7cb85a" stroke="${OUT}" stroke-width="3"/>`;
  // painted lettering with drips
  const txt0 = o.text || 'MONEY?', pc = o.paint || '#fff6e2', size = fitSize(txt0, 300, 82, 'Nunito', 900, 0);
  let paint = `<text x="0" y="0" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${f1(size)}" fill="${pc}" stroke="${pc}" stroke-width="2.5" opacity=".95">${esc(txt0)}</text>`;
  paint += `<text x="2" y="2" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${f1(size)}" fill="none" stroke="#fffdf6" stroke-width="1.5" opacity=".5">${esc(txt0)}</text>`;
  [[-108, 22], [-44, 14], [8, 30], [64, 18], [104, 26]].forEach(([dx, len]) => paint += `<path d="M${dx} -2 V${len}" stroke="${pc}" stroke-width="5"/><circle cx="${dx}" cy="${len + 2}" r="4" fill="${pc}"/>`);
  g += `<g transform="translate(4 -92) rotate(-6)">${paint}</g>`;
  return PROP._g(x, y + (o.lift || 0) * -1, s, o.tilt || 0, g);
};
// burlap weave texture clipped to a path
PROP._weave = (id, d, x0, y0, x1, y1, col = '#6a4a22', op = .22) => {
  let g = `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" stroke="${col}" stroke-width="1.1" opacity="${op}">`;
  for (let yy = y0; yy < y1; yy += 5) g += `<path d="M${x0} ${yy} H${x1}"/>`;
  for (let xx = x0; xx < x1; xx += 5) g += `<path d="M${xx} ${y0} V${y1}" opacity=".7"/>`;
  return g + `</g>`;
};
PROP._oatGrain = (x, y, a) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="6" ry="2.8" transform="rotate(${f2(a)} ${f1(x)} ${f1(y)})" fill="#ecd28c" stroke="#8a6a2a" stroke-width="1.3"/>`;
PROP.oatSack = (x, y, s = 1) => {
  const id = uid('prOs'), r = R(61);
  const sh = 'M-92 -6 C-104 -60 -98 -150 -58 -196 C-48 -206 -32 -210 -24 -212 L24 -212 C34 -210 50 -204 60 -194 C100 -150 106 -60 94 -6 C60 6 -60 6 -92 -6 Z';
  let g = shadow(0, 2, 112, 15, .9);
  g += `<path d="${sh}" fill="url(#prBurlap)"/>` + PROP._weave(id, sh, -110, -220, 110, 10);
  g += `<path d="M-30 -200 C-56 -150 -70 -90 -66 -20 M30 -200 C50 -160 62 -110 60 -40 M-8 -206 C-14 -170 -10 -150 -2 -130" stroke="#7a5a2a" stroke-width="3" fill="none" opacity=".35"/>`;
  g += `<path d="${sh}" fill="none" stroke="${OUT}" stroke-width="5"/>`;
  // patch
  g += `<g transform="translate(-50 -44) rotate(-8)"><rect x="-18" y="-16" width="36" height="32" rx="3" fill="#b89268" stroke="${OUT}" stroke-width="2.5"/><rect x="-13" y="-11" width="26" height="22" fill="none" stroke="#5a3a1a" stroke-width="1.6" stroke-dasharray="3 3"/></g>`;
  // stencil
  g += `<g opacity=".8"><path d="M0 -112 V-164" stroke="#5a3a1a" stroke-width="3"/>${[-150, -138, -126].map((yy, i) => `<ellipse cx="-8" cy="${yy}" rx="8" ry="3.6" transform="rotate(-30 -8 ${yy})" fill="#5a3a1a"/><ellipse cx="8" cy="${yy + 5}" rx="8" ry="3.6" transform="rotate(30 8 ${yy + 5})" fill="#5a3a1a"/>`).join('')}<ellipse cx="0" cy="-166" rx="3.6" ry="8" fill="#5a3a1a"/></g>`;
  g += PROP._text(0, -70, 'OATS', 50, { font: 'Fraunces', fill: '#5a3a1a', ls: 3, op: .82 });
  // neck, tie and ruffle
  g += `<path d="M-24 -210 C-44 -236 -34 -262 -16 -252 C-8 -268 10 -268 16 -254 C34 -262 44 -236 24 -210 Z" fill="#cfab72" stroke="${OUT}" stroke-width="4"/><path d="M-14 -246 Q-6 -232 -10 -216 M10 -248 Q6 -232 10 -216" stroke="#8a6a3a" stroke-width="2.5" fill="none" opacity=".6"/>`;
  for (let i = 0; i < 9; i++) g += PROP._oatGrain(-20 + i * 5 + (r() - .5) * 4, -252 - r() * 10, (r() - .5) * 140);
  g += `<path d="M6 -256 Q10 -284 4 -300" stroke="#c8a04a" stroke-width="3" fill="none"/>${[-296, -286, -276].map((yy, i) => PROP._oatGrain(4 + (i % 2 ? 6 : -6), yy, i % 2 ? 50 : -50)).join('')}`;
  g += `<rect x="-30" y="-222" width="60" height="14" rx="5" fill="#a8823e" stroke="${OUT}" stroke-width="3.5"/>${[-20, -10, 0, 10, 20].map(xx => `<path d="M${xx - 3} -220 l6 10" stroke="#6a4a1e" stroke-width="2"/>`).join('')}`;
  g += `<path d="M24 -214 C40 -206 44 -190 40 -176 M24 -212 C34 -200 32 -188 28 -180" stroke="${OUT}" stroke-width="6" fill="none"/><path d="M24 -214 C40 -206 44 -190 40 -176 M24 -212 C34 -200 32 -188 28 -180" stroke="#a8823e" stroke-width="3" fill="none"/>`;
  for (let i = 0; i < 6; i++) g += PROP._oatGrain(70 + i * 12 + (r() - .5) * 8, -2 + (r() - .5) * 6, (r() - .5) * 160);
  return PROP._g(x, y, s, 0, g);
};
PROP.flourSack = (x, y, s = 1, o = {}) => {
  const id = uid('prFs'), r = R(71), dent = clamp(o.dent || 0);
  const sh = 'M-112 -4 C-124 -50 -120 -150 -104 -192 L104 -192 C120 -150 124 -50 112 -4 C70 8 -70 8 -112 -4Z';
  let g = shadow(0, 2, 132, 16, .9);
  g += `<path d="${sh}" fill="url(#prCloth)"/>` + PROP._weave(id, sh, -130, -200, 130, 10, '#a89878', .14);
  g += `<path d="M-60 -186 C-80 -120 -84 -60 -78 -10 M66 -186 C82 -130 86 -70 80 -12" stroke="#bcae8e" stroke-width="4" fill="none" opacity=".5"/>`;
  g += `<path d="${sh}" fill="none" stroke="${OUT}" stroke-width="5"/><path d="M-104 -150 C-112 -100 -112 -50 -104 -14 M104 -150 C112 -100 112 -50 104 -14" stroke="#9a8a6a" stroke-width="2" stroke-dasharray="5 5" fill="none"/>`;
  // print: acorn badge + ACORN FLOUR
  const ink = '#2f5f9a', red = '#c0392b';
  g += `<g transform="translate(0 -132)" opacity=".9"><circle r="26" fill="none" stroke="${ink}" stroke-width="3.5"/><path d="M-11 -2 C-12 10 -5 18 0 21 C5 18 12 10 11 -2Z" fill="${red}"/><path d="M-14 -1 C-16 -14 16 -14 14 -1Z" fill="${ink}"/><path d="M0 -12 q1 -6 5 -8" stroke="${ink}" stroke-width="3" fill="none"/>${[-1, 1].map(k => `<path d="M${k * 30} -6 l${k * 14} -6 M${k * 30} 4 l${k * 16} 2" stroke="${ink}" stroke-width="3"/>`).join('')}</g>`;
  g += PROP._text(0, -72, 'ACORN', 44, { fill: red, max: 190, ls: 2, op: .92 }) + PROP._text(0, -28, 'FLOUR', 48, { fill: ink, max: 190, ls: 3, op: .92 });
  // rolled-down top cuff with flour inside
  g += `<path d="M-108 -190 C-60 -180 60 -180 108 -190 L110 -214 C60 -204 -60 -204 -110 -214 Z" fill="#efe6d0" stroke="${OUT}" stroke-width="4"/><path d="M-104 -196 C-60 -188 60 -188 104 -196" stroke="#c8b898" stroke-width="2.5" fill="none"/>`;
  g += `<ellipse cx="0" cy="-214" rx="110" ry="18" fill="#d8ccb0" stroke="${OUT}" stroke-width="4"/><path d="M-96 -214 C-60 -240 50 -244 98 -214 C60 -204 -60 -204 -96 -214Z" fill="#fffcf4" stroke="#d8ccb0" stroke-width="2"/><path d="M-40 -226 q20 -8 40 -2" stroke="#ece2cc" stroke-width="4" fill="none"/>`;
  g += [[-80, -196], [-30, -184], [40, -186], [86, -194], [100, -170]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="${f1(6 + r() * 8)}" ry="${f1(3 + r() * 3)}" fill="#fffef8" opacity=".85"/>`).join('');
  // face-shaped dent (goggle rings, nose, mouth) where Benny landed
  if (dent > 0) {
    let d = `<ellipse cx="0" cy="0" rx="54" ry="46" fill="url(#prDent)"/>`;
    d += `<path d="M-50 -6 C-44 -40 44 -40 50 -6" fill="none" stroke="#6a5a3c" stroke-width="6" opacity=".6"/><path d="M-46 14 C-30 40 30 40 46 14" fill="none" stroke="#ffffff" stroke-width="5" opacity=".85"/>`;
    d += [-18, 18].map(ex => `<circle cx="${ex}" cy="-6" r="13" fill="#9a8a68" opacity=".45"/><circle cx="${ex}" cy="-6" r="13" fill="none" stroke="#6a5a3c" stroke-width="3.5" opacity=".7"/><path d="M${ex - 9} 3 A13 13 0 0 0 ${ex + 9} 3" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>`).join('');
    d += `<path d="M-5 -6 H5" stroke="#8a7a5a" stroke-width="3" opacity=".5"/><ellipse cx="0" cy="10" rx="6" ry="5" fill="#9a8a6a" opacity=".4"/><path d="M-14 22 Q0 30 14 22" fill="none" stroke="#8a7a5a" stroke-width="3" opacity=".5"/>`;
    d += `<path d="M-60 -20 l-16 -6 M60 -20 l16 -6 M-58 10 l-14 4 M58 10 l14 4" stroke="#8a7a5a" stroke-width="2.5" opacity=".4"/>`;
    g += `<g transform="translate(6 -150) scale(${f2(.85 + .15 * dent)})" opacity="${f2(clamp(dent * 1.3))}">${d}</g>`;
    g += [[-40, -206], [26, -210], [60, -196], [-66, -186]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="${f1(8 + r() * 8)}" fill="#fffef6" opacity="${f2(.8 * dent)}"/>`).join('');
  }
  // flour puff (p 0..1: burst, drift, fade)
  if (o.puff !== undefined && o.puff > 0 && o.puff < 1) {
    const p = o.puff, rr = R(83), pts = [];
    for (let i = 0; i < 16; i++) { const a = -Math.PI * (.08 + .84 * rr()), d = (14 + rr() * 76) * Ease.out(clamp(p * 1.6)); const rad = (20 + rr() * 22) * (.55 + .8 * p); pts.push([Math.cos(a) * d * 1.5, Math.sin(a) * d * .8 - p * 50, rad]); }
    let dust = ''; for (let i = 0; i < 18; i++) { const a = -Math.PI * rr(), d = (60 + rr() * 120) * Ease.out(clamp(p * 1.3)); dust += `<circle cx="${f1(Math.cos(a) * d * 1.5)}" cy="${f1(Math.sin(a) * d - p * 60)}" r="${f1(2 + rr() * 3)}" fill="#fffdf6"/>`; }
    const fo = Math.min(1, (1 - p) * 1.6);
    g += `<g transform="translate(6 -190)">${PROP._puffs(pts, '#c8bca2', 3, 'url(#prSmoke)', .96 * fo)}<g opacity="${f2(.9 * fo)}">${dust}</g></g>`;
  }
  return PROP._g(x, y, s, o.rot, g);
};
PROP.log = (x, y, s = 1, o = {}) => {
  const cut = clamp(o.cut || 0), H = 104, x0 = -210, x1 = 210, at = o.at === undefined ? 20 : o.at, rr = R(97);
  const bark = (xa, xb) => {
    let b = '';
    for (let i = 0; i < 7; i++) { const yy = -H + 10 + i * 14 + (rr() - .5) * 4; b += `<path d="M${xa + 6} ${f1(yy)} C${f1(lerp(xa, xb, .3))} ${f1(yy - 5)} ${f1(lerp(xa, xb, .6))} ${f1(yy + 6)} ${xb} ${f1(yy + (rr() - .5) * 6)}" stroke="#3e2412" stroke-width="${f1(2 + rr() * 2)}" fill="none" opacity=".45"/>`; }
    for (let i = 0; i < 5; i++) { const yy = -H + 16 + i * 18; b += `<path d="M${xa + 20} ${yy} C${f1(lerp(xa, xb, .35))} ${yy - 4} ${f1(lerp(xa, xb, .7))} ${yy + 3} ${xb - 10} ${yy}" stroke="#c49468" stroke-width="2" fill="none" opacity=".35"/>`; }
    return b;
  };
  const endGrain = (cx) => `<ellipse cx="${cx}" cy="${-H / 2}" rx="22" ry="${H / 2}" fill="url(#prEnd)" stroke="${OUT}" stroke-width="4"/>${[.78, .56, .34, .14].map(k => `<ellipse cx="${f1(cx + (1 - k) * 2)}" cy="${-H / 2}" rx="${f1(22 * k)}" ry="${f1(H / 2 * k)}" fill="none" stroke="#b8844a" stroke-width="1.8"/>`).join('')}<path d="M${cx} ${-H / 2} l14 -30" stroke="#8a5a2a" stroke-width="2"/>`;
  let g = shadow(0, 2, 230, 16, .9);
  const chips = (n) => { let c = ''; const r2 = R(19); for (let i = 0; i < n; i++) { const px = at + (r2() - .5) * 150, py = -2 + (r2() - .5) * 8; c += `<path transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(r2() * 360)})" d="M-7 0 Q0 -5 7 0 Q0 3 -7 0Z" fill="#f2d49a" stroke="${OUT}" stroke-width="1.6"/>`; } return c; };
  if (cut < .999) {
    const body = `M${x0} ${-H} H${x1} A22 ${H / 2} 0 0 1 ${x1} 0 H${x0} Z`;
    g += `<path d="${body}" fill="url(#prLog)" stroke="${OUT}" stroke-width="5"/>` + bark(x0, x1 + 14);
    g += `<path d="M90 -${H} q-4 -16 6 -26" stroke="${OUT}" stroke-width="9" fill="none"/><path d="M90 -${H} q-4 -16 6 -26" stroke="#7c5232" stroke-width="5" fill="none"/><path d="M96 -130 C108 -146 128 -140 130 -128 C118 -122 106 -122 96 -130Z" fill="#7cb85a" stroke="${OUT}" stroke-width="2.5"/>`;
    g += `<ellipse cx="-90" cy="-40" rx="13" ry="9" fill="#5a3a20" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="-90" cy="-40" rx="6" ry="4" fill="#8a5a32"/>`;
    g += endGrain(x0);
    if (cut > 0) {
      const d = cut * (H - 6), w = 22 + 40 * cut;
      const notch = `M${at - w} ${-H - 1} Q${f1(at - w * .35)} ${f1(-H + d * .95)} ${at} ${f1(-H + d)} Q${f1(at + w * .35)} ${f1(-H + d * .95)} ${at + w} ${-H - 1} Z`;
      g += `<path d="${notch}" fill="#f4d8a2" stroke="${OUT}" stroke-width="3.5"/><path d="M${at + w * .1} ${f1(-H + d - 2)} Q${f1(at + w * .45)} ${f1(-H + d * .6)} ${at + w - 3} ${-H}" stroke="#d8b074" stroke-width="5" fill="none"/>`;
      for (let i = 1; i < 5; i++) { const u = i / 5; g += `<path d="M${f1(at - w * (1 - u * .7))} ${f1(-H + d * u * .9)} q4 3 8 0" stroke="#c09058" stroke-width="2" fill="none"/><path d="M${f1(at + w * (1 - u * .7) - 8)} ${f1(-H + d * u * .9)} q4 3 8 0" stroke="#c09058" stroke-width="2" fill="none"/>`; }
      g += chips(Math.round(cut * 14));
    }
  } else {
    const gap = 10;
    const left = `M${x0} ${-H} H${at - 52} L${at - gap} -6 V0 H${x0}Z`, right = `M${at + 52} ${-H} H${x1} A22 ${H / 2} 0 0 1 ${x1} 0 H${at + gap} V-6Z`;
    g += `<path d="${right}" fill="url(#prLog)" stroke="${OUT}" stroke-width="5"/>` + bark(at + 52, x1 + 14);
    g += `<path d="M${at + 52} ${-H} L${at + gap} -6 L${at + gap + 18} -4 L${at + 64} ${-H + 4}Z" fill="#f4d8a2" stroke="${OUT}" stroke-width="3.5"/>`;
    g += `<path d="${left}" fill="url(#prLog)" stroke="${OUT}" stroke-width="5"/>` + bark(x0, at - 52);
    g += `<path d="M${at - 52} ${-H} L${at - gap} -6 L${at - gap - 16} -6 L${at - 64} ${-H + 2}Z" fill="#e8c088" stroke="${OUT}" stroke-width="3.5"/>`;
    g += endGrain(x0) + chips(16);
  }
  return PROP._g(x, y, s, o.rot, g);
};
PROP.clockBadge = (x, y, s = 1, t = 0) => {
  const mA = t * 540, hA = mA / 12, wob = Math.sin(t * 26) * 2.5;
  let g = '';
  g += [-1, 1].map(k => `<path d="M${k * 30} 44 L${k * 40} 60" stroke="${OUT}" stroke-width="9"/><path d="M${k * 30} 44 L${k * 40} 60" stroke="#c0392b" stroke-width="4.5"/>`).join('');
  g += [-1, 1].map(k => `<g transform="rotate(${k * 38}) translate(0 -60)"><path d="M-22 6 C-22 -18 22 -18 22 6Z" fill="url(#gGold)" stroke="${OUT}" stroke-width="4"/><path d="M-12 0 C-12 -10 -4 -12 2 -12" stroke="#fff6c8" stroke-width="3" fill="none"/><circle cy="-14" r="4" fill="#c9961e" stroke="${OUT}" stroke-width="2"/></g>`).join('');
  g += `<g transform="rotate(${f2(Math.sin(t * 60) * 14)} 0 -54)"><path d="M0 -54 V-74" stroke="${OUT}" stroke-width="4"/><circle cy="-76" r="5" fill="#c9961e" stroke="${OUT}" stroke-width="2"/></g>`;
  g += `<circle r="56" fill="#e05a4a" stroke="${OUT}" stroke-width="5"/><circle r="46" fill="#fffaf0" stroke="${OUT}" stroke-width="3"/>`;
  for (let i = 0; i < 12; i++) g += `<path transform="rotate(${i * 30})" d="M0 -41 V${i % 3 ? -36 : -32}" stroke="${OUT}" stroke-width="${i % 3 ? 2.5 : 4}"/>`;
  g += `<path d="M0 0 L${f1(Math.sin((mA - 80) * Math.PI / 180) * 38)} ${f1(-Math.cos((mA - 80) * Math.PI / 180) * 38)} A38 38 0 0 1 ${f1(Math.sin(mA * Math.PI / 180) * 38)} ${f1(-Math.cos(mA * Math.PI / 180) * 38)}Z" fill="#3b2719" opacity=".14"/>`;
  g += `<path transform="rotate(${f2(hA)})" d="M0 4 V-22" stroke="${OUT}" stroke-width="6.5"/><path transform="rotate(${f2(mA)})" d="M0 5 V-36" stroke="${OUT}" stroke-width="4.5"/><circle r="5" fill="#f2c23a" stroke="${OUT}" stroke-width="2"/>`;
  g += `<path d="M-34 -18 A38 38 0 0 1 -14 -36" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/><path d="M-50 -10 A52 52 0 0 1 -30 -44" stroke="#ff9a88" stroke-width="3.5" fill="none" opacity=".7"/>`;
  g += [[-74, -6, -1], [74, -6, 1]].map(([a, b, k]) => `<path d="M${a} ${b - 14} q${k * 8} 14 0 28 M${a + k * 10} ${b - 22} q${k * 12} 22 0 44" stroke="${OUT}" stroke-width="3.5" fill="none" opacity="${f2(.5 + .5 * Math.sin(t * 30))}"/>`).join('');
  return PROP._g(x, y, s, wob, g);
};

// ═════════════════════ 4. FELIX'S PRINTING PRESS & FOX BUCKS ═════════════════════
// fallback Fox Buck (120×56, centered) used when chars2.js has no foxBuck()
PROP._billFallback = () => {
  const ink = '#2f5a2a';
  let s = `<rect x="-60" y="-28" width="120" height="56" rx="5" fill="url(#prBill)" stroke="${OUT}" stroke-width="3"/><rect x="-54" y="-22" width="108" height="44" rx="3" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
  s += [[-43, -9], [43, -9], [-43, 18], [43, 18]].map(([cx, cy]) => `<text x="${cx}" y="${cy}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="11" fill="${ink}">100</text>`).join('');
  s += `<ellipse cx="0" cy="0" rx="18" ry="20" fill="#fff6e0" stroke="${ink}" stroke-width="2"/>`;
  s += `<path d="M-11 -4 L-12 -17 L-4 -10 Q0 -12 4 -10 L12 -17 L11 -4 Q11 7 0 14 Q-11 7 -11 -4Z" fill="#e8843a" stroke="${OUT}" stroke-width="1.6"/><path d="M-7 3 Q0 14 7 3 Q0 7 -7 3Z" fill="#fff"/><circle cx="0" cy="4" r="1.8" fill="${OUT}"/><path d="M-7 -3 l4 1.5 M7 -3 l-4 1.5" stroke="${OUT}" stroke-width="1.8"/><path d="M-4 8 Q0 11 4 8" stroke="${OUT}" stroke-width="1.3" fill="none"/>`;
  s += `<path d="M-48 3 h18 M-48 8 h14 M30 3 h18 M34 8 h14" stroke="${ink}" stroke-width="1.6" opacity=".6"/>`;
  return s;
};
// foxBuck() from chars2.js (normalized to ~120 px wide and centered) or the fallback
PROP._fb = null;
PROP._fbNorm = () => {
  if (PROP._fb) return PROP._fb;
  let fb = { k: 1, cx: 0, cy: 0 };
  try {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '10'); svg.setAttribute('height', '10'); svg.style.cssText = 'position:absolute;left:-9999px;top:0';
    const g = document.createElementNS(NS, 'g'); g.innerHTML = foxBuck(0, 0, 1, 0); svg.appendChild(g); document.body.appendChild(svg);
    const b = g.getBBox(); document.body.removeChild(svg);
    if (b.width > 1) fb = { k: 124 / b.width, cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
  } catch (e) { }
  return (PROP._fb = fb);
};
PROP._billInner = (curl) => {
  if (typeof foxBuck !== 'function') return PROP._billFallback();
  const n = PROP._fbNorm();
  return `<g transform="scale(${(Math.round(n.k * 1e4) / 1e4)}) translate(${f1(-n.cx)} ${f1(-n.cy)})">${foxBuck(0, 0, 1, 0, curl ? { curl } : {})}</g>`;
};
PROP.bill = (x, y, s = 1, rot = 0, o = {}) => {
  const fy = o.flip === undefined ? 1 : o.flip;
  let inner = PROP._billInner(o.curl);
  // seen from behind: a paler, plainer face
  if (fy < 0) inner += `<rect x="-60" y="-26" width="120" height="52" rx="4" fill="#e4eccf" opacity=".88"/><ellipse cx="0" cy="0" rx="17" ry="15" fill="none" stroke="#5f8f4a" stroke-width="2" opacity=".8"/><rect x="-52" y="-19" width="104" height="38" rx="3" fill="none" stroke="#8fb874" stroke-width="1.4"/><text x="0" y="5" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="15" fill="#5f8f4a" opacity=".75">F</text>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)} ${f2(s * fy)})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>${inner}</g>`;
};
PROP._crankA = (o) => {
  const t = o.t || 0, st = o.state || 'run', ts = t - (o.t0 || 0);
  if (o.crank !== undefined) return o.crank;
  if (st === 'run') return t * 280;
  if (st === 'jam') return 40 + Math.sin(t * 31) * 16;
  return 40 + 900 * Ease.out(o.p !== undefined ? clamp(o.p) : clamp(ts / .6));
};
// world position of the crank knob (where Felix's paw goes)
PROP.pressHandle = (x, y, s = 1, o = {}) => {
  const a = PROP._crankA(o) * Math.PI / 180, by = (o.cart !== false && typeof cart === 'function') ? -250 : 0;
  return [x + s * (-150 + Math.cos(a) * 38), y + s * (by - 160 + Math.sin(a) * 38)];
};
PROP._pressUnit = (o) => {
  const t = o.t || 0, st = o.state || 'run', ts = t - (o.t0 || 0);
  const P = st === 'burst' ? (o.p !== undefined ? clamp(o.p) : clamp(ts / .6)) : 0;
  const ca = PROP._crankA(o), T = .7, cyc = t / T, kc = Math.floor(cyc), ph = cyc - kc;
  const clip = uid('prPw'), clip2 = uid('prPo');
  let s = '';
  // ── cabinet + sign
  s += `<path d="M-162 0 v-10 h24 v10Z M138 0 v-10 h24 v10Z" fill="#46505a" stroke="${OUT}" stroke-width="3"/>`;
  s += `<rect x="-166" y="-110" width="332" height="102" rx="8" fill="url(#prPressW)" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M-160 -22 H160" stroke="#7a4a22" stroke-width="2.5" opacity=".5"/><path d="M-158 -102 H158" stroke="#e2b07a" stroke-width="3" opacity=".55"/>`;
  s += [[-166, -110, 1, 1], [166, -110, -1, 1], [-166, -8, 1, -1], [166, -8, -1, -1]].map(([cx, cy, kx, ky]) => `<path d="M${cx + kx * 3} ${cy + ky * 26} V${cy + ky * 3} H${cx + kx * 26}" fill="none" stroke="${OUT}" stroke-width="11"/><path d="M${cx + kx * 3} ${cy + ky * 26} V${cy + ky * 3} H${cx + kx * 26}" fill="none" stroke="#5a6470" stroke-width="6"/>`).join('');
  s += `<g transform="translate(0 -60)"><rect x="-130" y="-38" width="260" height="76" rx="10" fill="#ffe066" stroke="${OUT}" stroke-width="4"/><rect x="-122" y="-30" width="244" height="60" rx="6" fill="none" stroke="#e8408f" stroke-width="2.5"/>`;
  s += `<text x="0" y="-6" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize('FELIX’S FABULOUS', 214, 23, 'Fraunces', 900, 1))}" letter-spacing="1" fill="#a8306a">${esc("FELIX'S FABULOUS")}</text>`;
  s += `<text x="0" y="25" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${f1(fitSize('FOX BUCKS', 214, 33, 'Fraunces', 900, 2))}" letter-spacing="2" fill="#6b3a8a" stroke="#fff6c8" stroke-width="2" paint-order="stroke">FOX BUCKS</text>`;
  s += [[-116, -24], [116, -24], [-116, 24], [116, 24]].map(([a, b]) => PROP._bolt(a, b, 4)).join('') + `</g>`;
  // ── crank strut
  s += `<path d="M-150 -106 V-160" stroke="${OUT}" stroke-width="15"/><path d="M-150 -106 V-160" stroke="#5a6470" stroke-width="9"/>`;
  // ── housing with roller window
  const lidBob = st === 'run' ? -2.5 * Math.max(0, Math.sin(ph * Math.PI * 2)) : st === 'jam' ? -Math.abs(Math.sin(t * 29)) * 5 : 0;
  s += `<rect x="-120" y="-218" width="230" height="112" rx="8" fill="url(#prPressW2)" stroke="${OUT}" stroke-width="5"/><path d="M-112 -210 V-114" stroke="#c8925a" stroke-width="3" opacity=".5"/>`;
  s += `<clipPath id="${clip}"><rect x="-96" y="-202" width="142" height="84" rx="12"/></clipPath><rect x="-96" y="-202" width="142" height="84" rx="12" fill="#22150e"/><g clip-path="url(#${clip})">`;
  s += `<rect x="-96" y="-202" width="142" height="84" fill="#5a3418" opacity=".4"/>`;
  const roller = (cy, a, ink) => `<circle cx="-25" cy="${cy}" r="24" fill="${ink ? '#3a3f4a' : '#c8ced4'}" stroke="${OUT}" stroke-width="3.5"/><g transform="rotate(${f2(a)} -25 ${cy})">${[0, 60, 120].map(k => `<path transform="rotate(${k} -25 ${cy})" d="M-45 ${cy} H-5" stroke="${ink ? '#5a6270' : '#8a949e'}" stroke-width="3"/>`).join('')}</g><circle cx="-25" cy="${cy}" r="6" fill="#e0b040" stroke="${OUT}" stroke-width="2"/><path d="M-42 ${cy - 10} A20 20 0 0 1 -30 ${cy - 20}" stroke="#fff" stroke-width="3" fill="none" opacity="${ink ? .35 : .7}"/>`;
  s += roller(-182, ca * 1.6, true) + roller(-136, -ca * 1.6, false);
  if (st === 'run') s += `<rect x="-96" y="-162" width="142" height="5" fill="#fffaf0"/><path d="M-25 -159.5 H46" stroke="#5f9a45" stroke-width="3" stroke-dasharray="10 6" stroke-dashoffset="${f1(-t * 70)}"/>`;
  else if (st === 'jam') s += `<path d="M-96 -159 H-50 l6 -10 l6 18 l6 -18 l6 18 l6 -16 l6 12 H46" stroke="#fffaf0" stroke-width="5" fill="none"/><path d="M-44 -169 l6 18 l6 -18 l6 18" stroke="#5f9a45" stroke-width="2" fill="none"/>`;
  else s += `<path d="M-96 -160 H-60 l8 -6 l-4 10 l10 -2 M-12 -158 l10 4 l8 -8 l12 6 H46" stroke="#fffaf0" stroke-width="4" fill="none"/>`;
  s += `<path d="M-90 -130 L-40 -200 M-70 -122 L-24 -190" stroke="#fff" stroke-width="7" opacity=".14"/></g>`;
  if (st === 'burst') s += `<path d="M10 -190 l-14 16 l10 4 l-16 22 M10 -190 l18 10 l-6 12 l20 8 M10 -190 l-30 -6" stroke="#e8f4f8" stroke-width="2.5" fill="none" opacity=".85"/>`;
  s += `<rect x="-96" y="-202" width="142" height="84" rx="12" fill="none" stroke="${OUT}" stroke-width="9"/><rect x="-96" y="-202" width="142" height="84" rx="12" fill="none" stroke="#e0b040" stroke-width="4.5"/><path d="M-86 -199 H30" stroke="#fff2b0" stroke-width="1.6" opacity=".9"/>`;
  // gauge
  const ga = st === 'run' ? -55 + Math.sin(t * 3) * 10 : st === 'jam' ? 52 + Math.sin(t * 47) * 9 : 150;
  s += `<g transform="translate(79 -177)"><circle r="20" fill="#e0b040" stroke="${OUT}" stroke-width="3.5"/><circle r="15" fill="url(#prGauge)" stroke="${OUT}" stroke-width="2"/>`;
  s += `<path d="M-10.6 10.6 A15 15 0 0 1 -10.6 -10.6" stroke="#5fae4a" stroke-width="4" fill="none"/><path d="M-10.6 -10.6 A15 15 0 0 1 10.6 -10.6" stroke="#f2c23a" stroke-width="4" fill="none"/><path d="M10.6 -10.6 A15 15 0 0 1 10.6 10.6" stroke="#e0402e" stroke-width="4" fill="none"/>`;
  s += `<path transform="rotate(${f2(ga)})" d="M0 3 V-12" stroke="${OUT}" stroke-width="2.6"/><circle r="2.6" fill="${OUT}"/>${st === 'burst' ? `<path d="M-12 -6 L2 2 L-4 12 M2 2 L12 -2" stroke="#fff" stroke-width="1.6" fill="none"/>` : ''}</g>`;
  s += `<rect x="104" y="-168" width="10" height="18" rx="2" fill="#1a0f08" stroke="${OUT}" stroke-width="2"/>`;
  // bolts (pop during the jam, gone after the burst)
  const corners = [[100, -208], [-110, -208], [100, -116], [-110, -116]];
  corners.forEach(([bx, by], i) => {
    const popAt = .35 + i * .42, a = ts - popAt;
    if (st === 'run' || (st === 'jam' && a < 0)) { const j = st === 'jam' ? Math.sin(t * 53 + i) * 1.2 : 0; s += PROP._bolt(bx + j, by, 5); }
    else s += PROP._hole(bx, by, 3.5);
  });
  // ── lid (hinged at the left); blown open by the burst
  // burst: the lid is blown clean off, spinning up and out of the frame
  const lp = st === 'burst' ? clamp(P * 1.6) : 0, lidA = -320 * lp, lidT = st === 'burst' ? `translate(${f1(-280 * lp)} ${f1(-950 * lp)}) ` : '';
  let lid = `<rect x="-132" y="-240" width="254" height="22" rx="6" fill="#c48c56" stroke="${OUT}" stroke-width="4"/><path d="M-124 -235 H114" stroke="#ecc08a" stroke-width="2.5" opacity=".8"/><rect x="98" y="-232" width="16" height="16" rx="3" fill="#e0b040" stroke="${OUT}" stroke-width="2.5"/>`;
  lid += `<circle cx="-128" cy="-224" r="7" fill="#5a6470" stroke="${OUT}" stroke-width="2.5"/>`;
  if (st !== 'burst') {
    // paper hopper on the lid: blank sheets feeding in
    lid += `<rect x="-80" y="-248" width="120" height="9" rx="2" fill="#8a5a30" stroke="${OUT}" stroke-width="3"/>`;
    for (let i = 0; i < 5; i++) lid += `<rect x="${-72 + (i % 2) * 3}" y="${-253 - i * 4}" width="104" height="4" rx="1" fill="#fffaf0" stroke="${OUT}" stroke-width="1.6"/>`;
    if (st === 'run') lid += `<rect x="${f1(-70 + ph * 30)}" y="${f1(-273 + ph * 8)}" width="104" height="4" rx="1" fill="#fffaf0" stroke="${OUT}" stroke-width="1.6" opacity="${f2(1 - ph)}"/>`;
  }
  if (lp < 1) s += `<g transform="${lidT}translate(0 ${f1(lidBob)}) rotate(${f2(lidA)} 0 -229)">${lid}</g>`;
  // ── output tray
  s += `<path d="M110 -150 L238 -106 L240 -96 L110 -138Z" fill="url(#prSlate)" stroke="${OUT}" stroke-width="3.5"/><path d="M234 -110 L246 -122" stroke="${OUT}" stroke-width="7"/><path d="M234 -110 L246 -122" stroke="#5a6470" stroke-width="3.5"/><path d="M206 -110 L170 -70" stroke="${OUT}" stroke-width="6"/><path d="M206 -110 L170 -70" stroke="#5a6470" stroke-width="3"/>`;
  // ── crank wheel (front, left)
  const cw = `<circle r="46" fill="none" stroke="${OUT}" stroke-width="14"/><circle r="46" fill="none" stroke="#b07a48" stroke-width="8"/><path d="M-40 -14 A42 42 0 0 1 -14 -40" stroke="#e2b07a" stroke-width="2.5" fill="none" opacity=".8"/>`
    + `<g transform="rotate(${f2(ca)})">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M-42 0 H42" stroke="${OUT}" stroke-width="10"/><path transform="rotate(${a})" d="M-42 0 H42" stroke="#c48c56" stroke-width="5"/>`).join('')}<path d="M38 0 l6 -4" stroke="${OUT}" stroke-width="3"/><circle cx="38" cy="0" r="9.5" fill="#c0392b" stroke="${OUT}" stroke-width="3"/><circle cx="35.5" cy="-3" r="3" fill="#ff9a88"/></g>`
    + `<circle r="13" fill="#e0b040" stroke="${OUT}" stroke-width="3"/><circle r="5" fill="#8a6a1a"/>`;
  s += `<g transform="translate(-150 -160)">${cw}</g>`;
  // ── bills
  const bs = .7, tA = Math.atan2(44, 128) * 180 / Math.PI;
  const along = (u) => [lerp(112, 240, u) + 8, lerp(-150, -106, u) - 20];
  if (st === 'run') {
    let tb = '';
    const u = ph < .5 ? lerp(-.42, .3, Ease.io(ph / .5)) : lerp(.3, .82, Ease.in((ph - .5) / .5));
    const [bx, by] = along(u); tb += PROP.bill(bx, by, bs, tA);
    s += `<clipPath id="${clip2}"><rect x="110" y="-260" width="300" height="300"/></clipPath><g clip-path="url(#${clip2})">${tb}</g>`;
    for (let j = 1; j <= 4; j++) {
      const age = (ph + j - 1) * T, rr = R(Math.abs(kc - j) * 37 + 1001);
      const vx = 140 + rr() * 110, vy = -250 - rr() * 150, g2 = 380, fl = Math.sin(age * 7 + rr() * 6);
      const px = 236 + vx * age + fl * 14, py = -124 + vy * age + .5 * g2 * age * age;
      s += PROP.bill(px, py, bs * (1 + age * .12), tA + age * (rr() - .3) * 400, { flip: Math.cos(age * (4 + rr() * 5)), op: clamp(2.6 - age) });
    }
  } else if (st === 'jam') {
    let acc = '';
    const sq = 1 + Math.sin(t * 23) * .06;
    for (let i = 0; i < 7; i++) {
      const x0 = 110 + i * 14 * sq, up = i % 2 ? -14 : 14, sh = Math.sin(t * 40 + i) * 1.6, y0 = -176 + sh - (i % 2 ? -14 : 0);
      acc += `<path d="M${f1(x0)} ${f1(y0)} l${f1(14 * sq)} ${up} v34 l${f1(-14 * sq)} ${-up}Z" fill="${i % 2 ? '#a9cc8a' : '#dcebc4'}" stroke="${OUT}" stroke-width="2.6"/><path d="M${f1(x0 + 3)} ${f1(y0 + 10 + up * .2)} l${f1(8 * sq)} ${f1(up * .57)} M${f1(x0 + 3)} ${f1(y0 + 18 + up * .2)} l${f1(8 * sq)} ${f1(up * .57)}" stroke="#4f7f3c" stroke-width="2" opacity=".75"/>`;
    }
    acc += `<path d="M${f1(110 + 98 * sq)} -176 q10 4 8 16 q-6 10 2 18" stroke="${OUT}" stroke-width="2.6" fill="#dcebc4"/>`;
    s += acc;
  }
  // ── state effects
  if (st === 'jam') {
    const ems = [[-112, -244], [104, -244], [46, -204], [79, -200], [-4, -246]];
    const pts = [];
    ems.forEach(([ex, ey], j) => { for (let k = 0; k < 3; k++) { const p2 = ((ts * 1.4 + j * .29 + k / 3) % 1 + 1) % 1, rad = (6 + 24 * p2) * (p2 > .7 ? 1 - (p2 - .7) / .3 : 1); if (rad > 1) pts.push([ex + (j % 2 ? 1 : -1) * p2 * 26 + Math.sin(p2 * 6 + j) * 4, ey - p2 * 86, rad]); } });
    s += PROP._puffs(pts, OUT, 2.5, 'url(#prSmoke)', .95 * clamp(ts * 3));
    corners.forEach(([bx, by], i) => {
      const a = ts - (.35 + i * .42); if (a < 0 || a > .9) return;
      const vx = (bx > 0 ? 1 : -1) * (120 + i * 30), px = bx + vx * a, py = by - 330 * a + 550 * a * a;
      s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(a * 900)})">${PROP._bolt(0, 0, 5)}<path d="M-3 4 V14 M3 4 V14" stroke="${OUT}" stroke-width="2.5"/></g>`;
      if (a < .14) s += FX.star(bx, by, 8 * (1 - a / .14) + 3, 1, '#fff6c0');
    });
    const fl = Math.floor(t * 14) % 2;
    s += [[-212, -150, -1], [262, -150, 1]].map(([mx, my, k]) => [0, 1, 2].map(i => `<path d="M${mx + k * i * 14} ${my - 44 - i * 6 + fl * 4} q${k * 12} ${44 + i * 6} 0 ${88 + i * 12}" stroke="${OUT}" stroke-width="5" fill="none" opacity="${f2(.75 - i * .18)}"/>`).join('')).join('');
    s += [[-138, -246, [-170, -140, -110]], [128, -246, [-70, -40, -10]], [-126, -104, [160, 190]], [118, -104, [20, -10]]].map(([cx, cy, as]) => as.map((a, i) => { const r0 = 12 + fl * 3, r1 = r0 + 14 + (i % 2) * 6, c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180); return `<path d="M${f1(cx + c * r0)} ${f1(cy + sn * r0)} L${f1(cx + c * r1)} ${f1(cy + sn * r1)}" stroke="${OUT}" stroke-width="5"/>`; }).join('')).join('');
  } else if (st === 'burst') {
    if (P < .8) { const R1 = 90 + 150 * P, n = 16; let pts = ''; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? R1 * .55 : R1; pts += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr * .8)}`; } s = `<g transform="translate(-6 -236)" opacity="${f2(1 - P / .8)}"><path d="${pts}Z" fill="#fff3b0" stroke="#f2a83a" stroke-width="5"/></g>` + s; }
    // spring boinging out of the top
    const sl = 34 + 46 * Ease.elastic(clamp(P * 1.2)), sw2 = Math.sin(t * 9) * 6 * (1 - P * .5);
    let sp = 'M40 -218'; for (let i = 1; i <= 8; i++) sp += ` L${f1(40 + (i % 2 ? -12 : 12) + sw2 * i / 8)} ${f1(-218 - sl * i / 8)}`;
    s += `<path d="${sp}" stroke="${OUT}" stroke-width="7" fill="none"/><path d="${sp}" stroke="#c8ced4" stroke-width="3.5" fill="none"/><circle cx="${f1(40 + sw2)}" cy="${f1(-224 - sl)}" r="8" fill="#c0392b" stroke="${OUT}" stroke-width="3"/>`;
    // smoke
    // smoke: one merged cloud that drifts up and thins out over ~2.5 s after the bang
    const rs = R(211), pts = [], fade = o.p !== undefined ? 0 : clamp((ts - .6) / 2.5);
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .8 * rs()), d = (20 + rs() * 70) * Ease.out(P), k = 1 - Ease.in(clamp(fade * (1.1 + rs() * .5))), rad = ((16 + rs() * 22) * (.6 + .8 * Ease.out(P)) + Math.sin(t * 2 + i) * 2) * k; if (rad > 1.5) pts.push([-6 + Math.cos(a) * d * 1.4, -232 + Math.sin(a) * d - P * 30 - fade * 120, rad]); }
    s += PROP._puffs(pts, OUT, 2.5, 'url(#prSmoke)', .97);
    // bills erupting from the open top
    const spout = o.spout === undefined ? 1 : o.spout, nB = Math.round(10 * spout * clamp(P * 3));
    for (let k = 0; k < nB; k++) {
      const rr = R(k * 53 + 7), per = .9 + rr() * .4, p2 = (((t + rr() * 3) / per) % 1 + 1) % 1, sd = (rr() - .5) * 2;
      const px = -6 + sd * 40 * p2 + sd * 140 * p2 * p2, py = -232 - 430 * p2 + 260 * p2 * p2;
      s += PROP.bill(px, py, bs * (.6 + .6 * p2), rr() * 360 + p2 * 500 * sd, { flip: Math.cos(p2 * 12 + k), op: clamp((1 - p2) * 4) });
    }
    if (P < 1) corners.forEach(([bx, by], i) => { const a = P * .6; const px = bx + (bx > 0 ? 1 : -1) * (200 + i * 40) * a, py = by - 380 * a + 700 * a * a; s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(a * 1200 + i * 40)})">${PROP._bolt(0, 0, 5)}</g>`; });
  }
  return s;
};
PROP.press = (x, y, s = 1, o = {}) => {
  const t = o.t || 0, st = o.state || 'run';
  const withCart = o.cart !== false && typeof cart === 'function';
  let g = '';
  if (withCart) g += cart({ t, noSwing: true, noPlacard: !o.placard, wheelRot: o.wheelRot || 0 });
  else g += shadow(0, 2, 200, 16, .9);
  let unit = PROP._pressUnit(o);
  if (st === 'jam') { const dx = noise(t * 40, 1) * 5, dy = noise(t * 37, 2) * 3, rr = noise(t * 31, 3) * 1.6; unit = `<g transform="translate(${f1(dx)} ${f1(dy)}) rotate(${f2(rr)})">${unit}</g>`; }
  else if (st === 'burst') { const P = o.p !== undefined ? clamp(o.p) : clamp((t - (o.t0 || 0)) / .6), k = (1 - P) * 7; if (k > .1) unit = `<g transform="translate(${f1(Math.sin(t * 70) * k)} ${f1(Math.cos(t * 63) * k * .6)})">${unit}</g>`; }
  g += withCart ? `<g transform="translate(0 -250)">${unit}</g>` : unit;
  return PROP._g(x, y, s, o.rot, g);
};
// a blizzard of tumbling Fox Bucks bursting from (o.x,o.y) at t0 and swirling across the 1920×1080 frame
PROP.billStorm = (t, t0, o = {}) => {
  const dt = t - t0; if (dt < 0) return '';
  const n = o.n || 52, ox = o.x === undefined ? 1400 : o.x, oy = o.y === undefined ? 560 : o.y, S0 = o.s || 1, wind = o.wind === undefined ? -1 : o.wind;
  if (dt > (o.dur || 14)) return '';
  const r = R((o.seed || 7) * 131 + 17), list = [];
  for (let i = 0; i < n; i++) {
    const delay = r() * (o.spread === undefined ? .7 : o.spread), zr = r(), z = zr < .1 ? 1.7 + zr * 7 : .55 + (zr - .1) / .9 * .95;
    const th = -Math.PI / 2 + (r() - .5) * 2.5, v = 540 + r() * 760, kd = 1.8 + r() * 1.2;
    const swR = 70 + r() * 200, swW = (.5 + r() * .9) * (r() < .5 ? -1 : 1), swP = r() * 6.283;
    const term = 50 + r() * 70, wv = 90 + r() * 240;
    const flP = r() * 6.283, flW = 2.6 + r() * 1.6, flA = 16 + r() * 24;
    const spin = (r() - .5) * 120, tumble = 2.2 + r() * 5.5, tP = r() * 6.283, rot0 = r() * 360;
    const a = dt - delay; if (a < 0) continue;
    const e = 1 - Math.exp(-kd * a);
    let px = ox + Math.cos(th) * v / kd * e * z, py = oy + Math.sin(th) * v / kd * e * z;
    const ga = Math.max(0, a - .25);
    py += term * z * (ga - .9 * (1 - Math.exp(-ga / .9)));
    px += wind * wv * z * Math.max(0, a - .2);
    const sk = clamp(a * .8);
    px += swR * z * (Math.sin(swW * a + swP) - Math.sin(swP)) * sk;
    py += swR * .55 * z * (Math.cos(swW * a + swP) - Math.cos(swP)) * sk;
    const fl = Math.sin(flW * a + flP);
    px += fl * flA * z; py -= Math.abs(Math.cos(flW * a + flP)) * 5 * z;
    if (px < -160 || px > 2080 || py > 1220 || py < -320) continue;
    const sc = S0 * z * .9 * (.3 + .7 * Ease.out(clamp(a / .2)));
    list.push([z, PROP.bill(px, py, sc, rot0 + spin * a + fl * 28, { flip: Math.cos(tumble * a + tP), curl: Math.sin(flW * 1.7 * a + flP) })]);
  }
  return list.sort((a, b) => a[0] - b[0]).map(v => v[1]).join('');
};

// ═════════════════════ 5. ANCIENT MONEY (Ring Window, Owl's Deep Dive) ═════════════════════
PROP._silverPiece = (type, r, sz) => {
  if (type === 'ring' || type === 'twist') {
    let d;
    if (type === 'ring') {
      const a0 = r() * 360, sweep = 150 + r() * 120, rad = sz * 1.05, A = a => [Math.cos(a * Math.PI / 180) * rad, Math.sin(a * Math.PI / 180) * rad * .72];
      const p0 = A(a0), p1 = A(a0 + sweep); d = `M${f1(p0[0])} ${f1(p0[1])} A${f1(rad)} ${f1(rad * .72)} 0 ${sweep > 180 ? 1 : 0} 1 ${f1(p1[0])} ${f1(p1[1])}`;
    } else d = `M${f1(-sz * 1.1)} ${f1(sz * .2)} C${f1(-sz * .5)} ${f1(-sz * .9)} ${f1(sz * .2)} ${f1(sz * .7)} ${f1(sz * 1.1)} ${f1(-sz * .3)}`;
    const w = sz * .5;
    return `<path d="${d}" stroke="${OUT}" stroke-width="${f1(w + 5)}" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="#aab3bc" stroke-width="${f1(w)}" fill="none" stroke-linecap="butt"/><path d="${d}" stroke="#7a848e" stroke-width="${f1(w * .3)}" fill="none" stroke-linecap="butt" transform="translate(1 ${f1(w * .25)})"/><path d="${d}" stroke="#f6f8fa" stroke-width="${f1(w * .28)}" fill="none" stroke-linecap="butt" transform="translate(-1 ${f1(-w * .22)})"/>`;
  }
  if (type === 'bar') {
    const w = sz * 1.9, h = sz * .8, sk = sz * .4;
    return `<path d="M${f1(-w / 2)} 0 L${f1(-w / 2 + sk)} ${f1(-h * .62)} H${f1(w / 2)} L${f1(w / 2 - sk * .6)} 0Z" fill="#eef2f5" stroke="${OUT}" stroke-width="3"/><path d="M${f1(-w / 2)} 0 H${f1(w / 2 - sk * .6)} V${f1(h * .55)} H${f1(-w / 2 + 2)}Z" fill="#b4bcc4" stroke="${OUT}" stroke-width="3"/><path d="M${f1(w / 2 - sk * .6)} 0 L${f1(w / 2)} ${f1(-h * .62)} V${f1(-h * .05)} L${f1(w / 2 - sk * .6)} ${f1(h * .55)}Z" fill="#7e8892" stroke="${OUT}" stroke-width="3"/><path d="M${f1(-w * .3)} ${f1(-h * .3)} H${f1(w * .3)}" stroke="#fff" stroke-width="2.5" opacity=".9"/><path d="M${f1(-w * .1)} ${f1(h * .1)} l3 ${f1(h * .35)} M${f1(w * .12)} ${f1(h * .1)} l3 ${f1(h * .35)}" stroke="#6a747e" stroke-width="1.8"/>`;
  }
  const pts = PROP._polar(r, 7, sz, sz * .74, .26, r() * 6), d = PROP._blob(pts), d2 = PROP._blob(pts.map(([a, b]) => [a * .62 + sz * .16, b * .58 + sz * .14]));
  return `<path d="${d}" fill="url(#prSilver)" stroke="${OUT}" stroke-width="3"/><path d="${d2}" fill="#7e8892" opacity=".32"/><ellipse cx="${f1(-sz * .3)}" cy="${f1(-sz * .3)}" rx="${f1(sz * .3)}" ry="${f1(sz * .16)}" transform="rotate(-20 ${f1(-sz * .3)} ${f1(-sz * .3)})" fill="#fff" opacity=".85"/><path d="M${f1(sz * .05)} ${f1(sz * .1)} l${f1(sz * .3)} ${f1(sz * .2)}" stroke="#5e6872" stroke-width="2" opacity=".7"/>`;
};
PROP.hacksilver = (x, y, s = 1, n = 9, seed = 1) => {
  n = Math.max(1, Math.round(n));
  const r = R(Math.round(seed) * 977 + 31), types = ['lump', 'ring', 'lump', 'bar', 'twist', 'lump', 'ring', 'bar', 'lump'];
  const W = 24 + n * 5.5, Hh = 12 + n * 4.2, items = [];
  for (let i = 0; i < n; i++) { const u = (r() - .5) * 2, h = 1 - u * u; items.push([u * W, -14 - h * Hh * (.25 + .75 * r()), types[(i + Math.floor(seed)) % types.length], 15 + r() * 9, (r() - .5) * 60]); }
  items.sort((a, b) => a[1] - b[1]);
  let g = shadow(0, 2, W + 34, 11, .85);
  for (const [px, py, ty, sz, rot] of items) g += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(rot)})">${PROP._silverPiece(ty, r, sz)}</g>`;
  const rg = R(seed + 3);
  for (let i = 0; i < Math.min(3, n); i++) { const it = items[Math.floor(rg() * items.length)]; g += PROP._glint(it[0] - 6, it[1] - 10, 4 + rg() * 2.5, .95); }
  return PROP._g(x, y, s, 0, g);
};
PROP.silverPouch = (x, y, s = 1, o = {}) => {
  const open = o.open ? 1 : 0, r = R(29);
  const body = 'M-50 -10 C-64 -42 -52 -80 -24 -94 L24 -94 C52 -80 64 -42 50 -10 C30 4 -30 4 -50 -10Z';
  let g = shadow(0, 2, 62, 9, .85);
  if (open) {
    g += `<ellipse cx="0" cy="-98" rx="40" ry="12" fill="#2a170c" stroke="${OUT}" stroke-width="3.5"/>`;
    const r2 = R(31); [['lump', -16, -104, 12], ['ring', 10, -108, 12], ['lump', 22, -100, 10], ['bar', -2, -110, 11], ['lump', -26, -98, 9]].forEach(([ty, px, py, sz]) => g += `<g transform="translate(${px} ${py}) rotate(${f1((r2() - .5) * 50)})">${PROP._silverPiece(ty, r2, sz)}</g>`);
  }
  g += `<path d="${body}" fill="url(#prLeather)" stroke="${OUT}" stroke-width="4"/>`;
  g += `<path d="M-18 -90 C-34 -66 -38 -36 -32 -12 M16 -90 C30 -64 34 -40 28 -14 M0 -92 C-4 -70 -2 -50 2 -30" stroke="#3e2210" stroke-width="2.5" fill="none" opacity=".4"/><path d="M-42 -54 C-44 -38 -40 -24 -32 -14" stroke="#d8a06a" stroke-width="4" fill="none" opacity=".55"/>`;
  g += `<path d="M-40 -6 C-20 2 20 2 40 -6" stroke="#e8c49a" stroke-width="2" stroke-dasharray="4 4" fill="none" opacity=".7"/>`;
  if (!open) {
    g += `<path d="M-22 -96 C-36 -120 -20 -130 -10 -118 C-4 -132 8 -132 12 -118 C22 -130 38 -118 22 -96Z" fill="#9a6438" stroke="${OUT}" stroke-width="3.5"/><path d="M-6 -118 L-4 -100 M8 -118 L6 -100" stroke="#5a3418" stroke-width="2" opacity=".6"/>`;
    g += [-98, -92].map(yy => `<path d="M-24 ${yy} C-10 ${yy + 5} 10 ${yy + 5} 24 ${yy}" stroke="${OUT}" stroke-width="6.5" fill="none"/><path d="M-24 ${yy} C-10 ${yy + 5} 10 ${yy + 5} 24 ${yy}" stroke="#d8c08a" stroke-width="3.5" fill="none"/>`).join('');
    g += `<path d="M20 -92 C30 -82 34 -70 30 -60 M20 -92 C24 -80 22 -72 18 -66" stroke="${OUT}" stroke-width="5.5" fill="none"/><path d="M20 -92 C30 -82 34 -70 30 -60 M20 -92 C24 -80 22 -72 18 -66" stroke="#d8c08a" stroke-width="3" fill="none"/><circle cx="30" cy="-58" r="4" fill="#c9961e" stroke="${OUT}" stroke-width="2"/><circle cx="18" cy="-64" r="4" fill="#c9961e" stroke="${OUT}" stroke-width="2"/>`;
  } else {
    g += `<path d="M-40 -98 C-46 -86 -40 -80 -28 -84 C-14 -78 14 -78 28 -84 C40 -80 46 -86 40 -98 C20 -88 -20 -88 -40 -98Z" fill="#b47a46" stroke="${OUT}" stroke-width="3.5"/><path d="M-30 -88 C-10 -82 10 -82 30 -88" stroke="#5a3418" stroke-width="2" fill="none" opacity=".5"/>`;
    g += `<path d="M28 -86 C46 -76 52 -50 44 -30" stroke="${OUT}" stroke-width="5.5" fill="none"/><path d="M28 -86 C46 -76 52 -50 44 -30" stroke="#d8c08a" stroke-width="3" fill="none"/><circle cx="44" cy="-28" r="4" fill="#c9961e" stroke="${OUT}" stroke-width="2"/>`;
    g += PROP._glint(-14, -114, 5) + PROP._glint(14, -118, 4);
  }
  return PROP._g(x, y, s, o.rot, g);
};
PROP.ancientScale = (x, y, s = 1, tilt = 0, o = {}) => {
  const a = clamp(tilt, -1, 1) * 14, ar = a * Math.PI / 180, px0 = 0, py0 = -318, L = 158;
  let g = shadow(0, 2, 110, 12, .85);
  // plinth + post
  g += `<path d="M-76 0 V-22 H76 V0Z" fill="#d6b27a" stroke="${OUT}" stroke-width="4"/><path d="M-76 -12 H76" stroke="#3a7ab8" stroke-width="5"/><path d="M-52 -22 V-40 H52 V-22Z" fill="#e2c28c" stroke="${OUT}" stroke-width="4"/><path d="M-52 -31 H52" stroke="#c0503a" stroke-width="3.5"/>`;
  g += `<rect x="-11" y="-304" width="22" height="266" fill="url(#prWoodH)" stroke="${OUT}" stroke-width="4"/>`;
  g += [[-66, '#3a7ab8'], [-74, '#f2c23a'], [-82, '#c0503a'], [-268, '#c0503a'], [-276, '#f2c23a'], [-284, '#3a7ab8']].map(([yy, c]) => `<rect x="-11" y="${yy}" width="22" height="6" fill="${c}" stroke="${OUT}" stroke-width="1.5"/>`).join('');
  // papyrus capital
  g += `<path d="M-11 -302 C-26 -312 -30 -326 -22 -334 H22 C30 -326 26 -312 11 -302Z" fill="#5f9a6a" stroke="${OUT}" stroke-width="3.5"/><path d="M-6 -304 L-12 -332 M0 -304 V-334 M6 -304 L12 -332" stroke="#3a6a44" stroke-width="2"/><rect x="-26" y="-342" width="52" height="9" rx="2" fill="#e2c28c" stroke="${OUT}" stroke-width="3"/>`;
  // plumb line (always vertical) and the beam's pointer (tilts with it)
  g += `<path d="M0 -318 V-246" stroke="#5a3a1a" stroke-width="1.8"/><path d="M0 -246 l-5 8 l5 10 l5 -10Z" fill="#e0b040" stroke="${OUT}" stroke-width="2"/>`;
  g += `<g transform="rotate(${f2(a)} 0 -318)"><path d="M0 -318 V-272" stroke="${OUT}" stroke-width="5"/><path d="M0 -318 V-272" stroke="#e0b040" stroke-width="2.5"/></g>`;
  // beam with curled ends
  g += `<g transform="rotate(${f2(a)} 0 -318)"><rect x="-${L + 6}" y="-324" width="${2 * L + 12}" height="12" rx="5" fill="url(#prWoodH)" stroke="${OUT}" stroke-width="3.5"/>${[-1, 1].map(k => { const cd = `M${k * (L + 4)} -322 q${k * 14} -2 ${k * 12} -14 q${-k * 2} -8 ${-k * 10} -4`; return `<path d="${cd}" fill="none" stroke="${OUT}" stroke-width="6"/><path d="${cd}" fill="none" stroke="#c99560" stroke-width="3"/>`; }).join('')}<rect x="-14" y="-328" width="28" height="20" rx="4" fill="#e0b040" stroke="${OUT}" stroke-width="3"/></g>`;
  g += `<circle cx="0" cy="-318" r="5" fill="#8a6a1a" stroke="${OUT}" stroke-width="2"/>`;
  // pans hang plumb from the beam ends
  [-1, 1].forEach(k => {
    const ex = px0 + Math.cos(ar) * L * k, ey = py0 + Math.sin(ar) * L * k, py = ey + 118;
    let p = `<path d="M${f1(ex)} ${f1(ey)} L${f1(ex - 44)} ${f1(py)} M${f1(ex)} ${f1(ey)} L${f1(ex + 44)} ${f1(py)} M${f1(ex)} ${f1(ey)} L${f1(ex)} ${f1(py - 6)}" stroke="#6a4a2a" stroke-width="2"/>`;
    p += `<circle cx="${f1(ex)}" cy="${f1(ey + 2)}" r="4" fill="#e0b040" stroke="${OUT}" stroke-width="2"/>`;
    const content = k < 0 ? o.left : o.right;
    if (content) p += `<ellipse cx="${f1(ex)}" cy="${f1(py)}" rx="48" ry="9" fill="#8a5a22" stroke="${OUT}" stroke-width="3"/><g transform="translate(${f1(ex)} ${f1(py + 3)})">${content}</g>`;
    else p += `<ellipse cx="${f1(ex)}" cy="${f1(py)}" rx="48" ry="9" fill="#9a6a2a" stroke="${OUT}" stroke-width="3"/>`;
    p += `<path d="M${f1(ex - 50)} ${f1(py)} Q${f1(ex - 42)} ${f1(py + 26)} ${f1(ex)} ${f1(py + 27)} Q${f1(ex + 42)} ${f1(py + 26)} ${f1(ex + 50)} ${f1(py)} Q${f1(ex)} ${f1(py + 12)} ${f1(ex - 50)} ${f1(py)}Z" fill="url(#gGold)" stroke="${OUT}" stroke-width="3.5"/><path d="M${f1(ex - 36)} ${f1(py + 10)} Q${f1(ex - 20)} ${f1(py + 20)} ${f1(ex)} ${f1(py + 20)}" stroke="#fff2b0" stroke-width="2.5" fill="none" opacity=".8"/>`;
    g += p;
  });
  return PROP._g(x, y, s, 0, g);
};
PROP.electrum = (x, y, s = 1, o = {}) => {
  const st = o.stamped === undefined ? 1 : clamp(o.stamped), sq = 1 - .07 * Ease.out(clamp(st * 2));
  const lump = 'M-58 -6 C-62 -36 -30 -50 6 -48 C42 -46 64 -26 60 4 C56 34 22 46 -10 44 C-42 42 -56 22 -58 -6Z';
  let g = `<g transform="scale(${f2(2 - sq)} ${f2(sq)})"><path d="${lump}" transform="translate(0 8)" fill="#a08a50" stroke="${OUT}" stroke-width="4"/><path d="${lump}" fill="url(#prElec)" stroke="${OUT}" stroke-width="4"/>`;
  const r = R(13); for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = 30 + r() * 18; g += `<ellipse cx="${f1(Math.cos(a) * d * 1.15)}" cy="${f1(Math.sin(a) * d * .8)}" rx="${f1(2 + r() * 3)}" ry="${f1(1.5 + r() * 2)}" fill="${r() < .5 ? '#b8a466' : '#fffbe8'}" opacity=".7"/>`; }
  g += `<path d="M-46 -22 C-38 -36 -18 -42 0 -41" stroke="#fffdf0" stroke-width="5" fill="none" opacity=".7"/></g>`;
  if (st > 0) {
    const k = clamp(st * 1.6), sc = 1.12 - .12 * Ease.out(k);
    // raised relief: light from the top-left
    const rel = (d, fill, sw = 1.6) => `<path d="${d}" transform="translate(1.8 2)" fill="#6e5e2c" opacity=".55"/><path d="${d}" transform="translate(-1.2 -1.2)" fill="#fffbe6"/><path d="${d}" fill="${fill}" stroke="#8a7840" stroke-width="${sw}"/>`;
    let L = `<path d="M-48 -2 C-46 -30 -16 -42 14 -38 C44 -34 52 -8 46 14 C40 34 4 42 -22 36 C-42 30 -50 16 -48 -2Z" fill="#d6c27c" opacity=".55"/>`;
    // mane: ring of flame-like locks behind the head
    for (let i = 0; i < 8; i++) { const a = (100 + i * 24) * Math.PI / 180, cx = -8 + Math.cos(a) * 20, cy = 2 + Math.sin(a) * 22, ox = -8 + Math.cos(a) * 38, oy = 2 + Math.sin(a) * 36, px = -Math.sin(a) * 7, py = Math.cos(a) * 7; L += rel(`M${f1(cx - px)} ${f1(cy - py)} Q${f1((cx + ox) / 2 - px * 1.3)} ${f1((cy + oy) / 2 - py * 1.3)} ${f1(ox)} ${f1(oy)} Q${f1((cx + ox) / 2 + px * .6)} ${f1((cy + oy) / 2 + py * .6)} ${f1(cx + px)} ${f1(cy + py)}Z`, '#dcc882'); }
    // head in profile with open roaring jaws
    L += rel('M-14 -18 C-4 -28 16 -27 30 -16 L38 -10 C40 -7 38 -4 35 -4 L16 -2 L33 8 C33 13 29 16 23 15 L8 12 C2 19 -10 20 -18 13 C-26 6 -24 -10 -14 -18Z', '#e8d692', 1.8);
    L += `<path d="M16 -2 L19 2 L22 -2.5 L25 1.5 L28 -3 M14 9 L17 5.5 L20 10 L23 7 L26 11" stroke="#8a7840" stroke-width="1.6" fill="#fffbe6"/>`;
    L += `<path d="M30 -16 C33 -14 36 -12 37 -9" stroke="#8a7840" stroke-width="1.6" fill="none"/><circle cx="35" cy="-8" r="1.6" fill="#6e5e2c"/>`;
    L += `<path d="M8 -17 q6 -5 12 0 q-6 4 -12 0Z" fill="#6e5e2c"/><circle cx="14" cy="-17" r="1.7" fill="#fffbe6"/><path d="M6 -21 Q14 -25 22 -21" stroke="#8a7840" stroke-width="1.6" fill="none"/>`;
    L += rel('M-12 -18 C-16 -28 -8 -32 -4 -24Z', '#dcc882', 1.4);
    // the knob ("sun") on the forehead
    L += `<g transform="translate(4 -27)">${rel('M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0', '#f2e2a2', 1.4)}${[0, 1, 2, 3, 4, 5, 6].map(i => `<path transform="rotate(${-90 + (i - 3) * 30})" d="M0 -7.5 V-11" stroke="#8a7840" stroke-width="1.8"/>`).join('')}</g>`;
    L += `<path d="M-4 0 q6 3 10 0 M-6 6 q6 3 10 0" stroke="#8a7840" stroke-width="1.4" fill="none" opacity=".8"/>`;
    g += `<g transform="translate(0 -1) scale(${f2(sc * 1.08)})" opacity="${f2(k)}">${L}</g>`;
  }
  if (o.flash) g += `<g opacity="${f2(clamp(o.flash))}">${FX.star(0, -4, 22, 1, '#fffbe0')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path transform="rotate(${i * 45})" d="M0 -62 V-82" stroke="#fff3b0" stroke-width="5"/>`).join('')}</g>`;
  return PROP._g(x, y, s, o.rot, g);
};
PROP.punch = (x, y, s = 1, o = {}) => {
  const sw = clamp(o.swing || 0);
  let g = '';
  g += `<path d="M-10 -12 L-11 0 H11 L10 -12Z" fill="#a8682a" stroke="${OUT}" stroke-width="3"/><path d="M-6 -4 q3 -4 6 0 q3 -4 6 0" stroke="#5a2e0e" stroke-width="1.6" fill="none"/>`;
  g += `<path d="M-11 -10 L-14 -96 H14 L11 -10Z" fill="url(#prBronze)" stroke="${OUT}" stroke-width="4"/><path d="M-5 -16 L-6 -92" stroke="#fff0c8" stroke-width="3" opacity=".75"/><path d="M6 -16 L7 -92" stroke="#5a2e0e" stroke-width="2" opacity=".35"/>`;
  g += `<path d="M-15 -96 C-23 -98 -22 -112 -12 -114 H12 C22 -112 23 -98 15 -96Z" fill="url(#prBronze)" stroke="${OUT}" stroke-width="4"/><path d="M-8 -110 l3 4 M2 -112 l2 5 M9 -110 l-2 4" stroke="#6a3a12" stroke-width="1.6"/><path d="M-12 -104 Q0 -100 12 -104" stroke="#ffe0a8" stroke-width="2" fill="none" opacity=".7"/>`;
  if (o.hammer !== false) {
    const th = 58 * (1 - Ease.in(sw));
    let hm = `<rect x="14" y="-6" width="140" height="13" rx="6" fill="url(#prWoodH)" stroke="${OUT}" stroke-width="3.5"/><path d="M30 -2 H146" stroke="#f0c890" stroke-width="2" opacity=".6"/>`;
    hm += `<path d="M-20 -26 C-24 -10 -24 10 -20 26 H20 C24 10 24 -10 20 -26Z" fill="url(#prStone)" stroke="${OUT}" stroke-width="4"/><path d="M-12 -20 C-15 -6 -15 6 -12 18" stroke="#eef0ee" stroke-width="3" fill="none" opacity=".7"/><circle cx="8" cy="-8" r="2" fill="#7c8180"/><circle cx="4" cy="12" r="1.6" fill="#7c8180"/>`;
    hm += `<path d="M14 -8 L28 8 M22 -8 L32 6 M14 4 L24 10" stroke="${OUT}" stroke-width="5.5"/><path d="M14 -8 L28 8 M22 -8 L32 6 M14 4 L24 10" stroke="#c8a46a" stroke-width="2.8"/>`;
    g += `<g transform="rotate(${f2(th)} 150 -142)"><g transform="translate(0 -142)">${hm}</g></g>`;
    if (sw > .96) g += FX.star(0, -116, 14, 1, '#fff3b0') + [[-30, -124], [28, -130], [-22, -140], [24, -110]].map(([a, b]) => `<path d="M${a * .4} ${-116 + (b + 116) * .4} L${a} ${b}" stroke="#f2a83a" stroke-width="3"/>`).join('');
  }
  return PROP._g(x, y, s, o.rot, g);
};
PROP.cowrieShell = (x, y, s = 1, rot = 0, o = {}) => {
  const outer = 'M0 -52 C18 -52 30 -40 36 -22 C42 -6 44 14 40 30 C36 46 20 54 0 54 C-20 54 -36 46 -40 30 C-44 14 -42 -6 -36 -22 C-30 -40 -18 -52 0 -52Z';
  let g = '';
  if (!o.under) {
    g += `<path d="${outer}" fill="#ecdcae" stroke="${OUT}" stroke-width="4"/>`;
    g += [-1, 1].map(k => [-6, 10, 26].map((yy, i) => `<ellipse cx="${k * (37 + i)}" cy="${yy}" rx="3.5" ry="6" fill="#fbf3d8" opacity=".9"/>`).join('')).join('');
    g += `<path d="M0 -46 C15 -46 26 -34 30 -18 C34 -2 35 16 32 28 C28 42 16 48 0 48 C-16 48 -28 42 -32 28 C-35 16 -34 -2 -30 -18 C-26 -34 -15 -46 0 -46Z" fill="url(#prShell)"/>`;
    g += `<path d="M0 -36 C14 -36 22 -18 23 2 C24 22 15 36 0 36 C-15 36 -24 22 -23 2 C-22 -18 -14 -36 0 -36Z" fill="none" stroke="#e0a848" stroke-width="2" opacity=".45"/>`;
    const r = R(9); for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = r(); g += `<circle cx="${f1(Math.cos(a) * 22 * d)}" cy="${f1(Math.sin(a) * 32 * d)}" r="${f1(1 + r() * 1.3)}" fill="#b88a3a" opacity=".35"/>`; }
    g += `<ellipse cx="-11" cy="-16" rx="9" ry="18" transform="rotate(16 -11 -16)" fill="#fff" opacity=".72"/><circle cx="9" cy="-30" r="3.2" fill="#fff" opacity=".95"/><path d="M20 22 Q25 6 22 -8" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>`;
    g += `<path d="M-4 -52 L0 -46 L4 -52 M-4 54 L0 48 L4 54" fill="#c8ae74" stroke="${OUT}" stroke-width="2.2"/>`;
  } else {
    g += `<path d="${outer}" fill="url(#prShellU)" stroke="${OUT}" stroke-width="4"/>`;
    g += `<path d="M-38 -10 C-36 -34 -24 -48 -6 -50 M38 -10 C36 -34 24 -48 6 -50" stroke="#e8cf8a" stroke-width="5" fill="none" opacity=".8"/>`;
    const slit = 'M-2 -48 C6 -30 -4 -10 3 10 C8 26 2 40 0 50 C-6 40 -4 26 -3 10 C-10 -10 -2 -30 -6 -48Z';
    g += `<path d="${slit}" fill="#3b2719" stroke="${OUT}" stroke-width="2.5"/>`;
    for (let i = 0; i < 13; i++) { const yy = -42 + i * 7, cx = Math.sin(yy / 18) * 3; g += `<path d="M${f1(cx - 5)} ${yy} H${f1(cx - 13)} M${f1(cx + 4)} ${yy} H${f1(cx + 12)}" stroke="${OUT}" stroke-width="2.4"/><path d="M${f1(cx - 5)} ${yy + 3.5} H${f1(cx - 12)} M${f1(cx + 4)} ${yy + 3.5} H${f1(cx + 11)}" stroke="#fffaf0" stroke-width="2.4"/>`; }
    g += `<ellipse cx="-20" cy="-14" rx="6" ry="14" fill="#fff" opacity=".6"/>`;
    g += `<path d="M-4 -52 L0 -46 L4 -52 M-4 54 L0 48 L4 54" fill="#c8ae74" stroke="${OUT}" stroke-width="2.2"/>`;
  }
  return PROP._g(x, y, s, rot, g);
};
PROP.jiaozi = (x, y, s = 1, o = {}) => {
  const W = 150, H = 250, ink = '#2e2420', red = '#b8322a', r = R(37);
  const edge = [];
  for (let i = 0; i <= 10; i++) edge.push([-W / 2 + i * W / 10 + (r() - .5) * 2, -H / 2 + (r() - .5) * 3]);
  for (let i = 1; i <= 16; i++) edge.push([W / 2 + (r() - .5) * 3, -H / 2 + i * H / 16]);
  for (let i = 9; i >= 0; i--) edge.push([-W / 2 + i * W / 10 + (r() - .5) * 2, H / 2 + (r() - .5) * 3]);
  for (let i = 15; i >= 1; i--) edge.push([-W / 2 + (r() - .5) * 3, -H / 2 + i * H / 16]);
  let g = `<path d="M${edge.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}Z" transform="translate(5 7)" fill="${OUT}" opacity=".2"/><path d="M${edge.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}Z" fill="url(#prJiao)" stroke="${OUT}" stroke-width="4"/>`;
  for (let i = 0; i < 14; i++) g += `<circle cx="${f1((r() - .5) * W * .9)}" cy="${f1((r() - .5) * H * .9)}" r="${f1(1 + r() * 2.5)}" fill="#a8743a" opacity=".18"/>`;
  let pr = `<rect x="${-W / 2 + 10}" y="${-H / 2 + 10}" width="${W - 20}" height="${H - 20}" fill="none" stroke="${ink}" stroke-width="3"/><rect x="${-W / 2 + 25}" y="${-H / 2 + 25}" width="${W - 50}" height="${H - 50}" fill="none" stroke="${ink}" stroke-width="2"/>`;
  // border band: little cash coins alternating with dots
  const band = (x0, y0, x1, y1, n) => { let b = ''; for (let i = 0; i <= n; i++) { const u = i / n, bx = lerp(x0, x1, u), by = lerp(y0, y1, u); b += i % 2 ? `<circle cx="${f1(bx)}" cy="${f1(by)}" r="1.8" fill="${ink}"/>` : `<circle cx="${f1(bx)}" cy="${f1(by)}" r="4.6" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="${f1(bx - 1.5)}" y="${f1(by - 1.5)}" width="3" height="3" fill="${ink}"/>`; } return b; };
  const bi = 17.5;
  pr += band(-W / 2 + bi, -H / 2 + bi, W / 2 - bi, -H / 2 + bi, 10) + band(-W / 2 + bi, H / 2 - bi, W / 2 - bi, H / 2 - bi, 10) + band(-W / 2 + bi, -H / 2 + bi + 11, -W / 2 + bi, H / 2 - bi - 11, 18) + band(W / 2 - bi, -H / 2 + bi + 11, W / 2 - bi, H / 2 - bi - 11, 18);
  // top panel: a big cash coin between two cloud scrolls
  pr += `<g transform="translate(0 -74)"><circle r="17" fill="${ink}"/><circle r="12" fill="none" stroke="#e8d8b0" stroke-width="1.6"/><rect x="-5" y="-5" width="10" height="10" fill="#efe2c0"/>${[-1, 1].map(k => `<path d="M${k * 24} 6 c${k * 6} -12 ${k * 22} -12 ${k * 22} -2 c0 6 ${-k * 8} 8 ${-k * 10} 2 c${-k * 2} -4 ${k * 2} -6 ${k * 4} -4" stroke="${ink}" stroke-width="2.6" fill="none"/>`).join('')}</g>`;
  pr += `<path d="M${-W / 2 + 32} -50 H${W / 2 - 32} M${-W / 2 + 32} 46 H${W / 2 - 32}" stroke="${ink}" stroke-width="2"/>`;
  // middle panel: woodblock scene (house, tree, two carriers with goods)
  pr += `<path d="M-42 -8 L-28 -30 L-14 -8 Z" fill="${ink}"/><path d="M-48 -8 Q-28 -14 -8 -8" stroke="${ink}" stroke-width="3" fill="none"/><rect x="-40" y="-8" width="24" height="22" fill="${ink}"/><rect x="-32" y="0" width="8" height="14" fill="#efe2c0"/><path d="M-36 -4 h4 M-22 -4 h4" stroke="#efe2c0" stroke-width="1.6"/>`;
  pr += `<rect x="25" y="2" width="5" height="16" fill="${ink}"/><circle cx="27.5" cy="-8" r="14" fill="${ink}"/><path d="M20 -12 q7 -6 14 0 M18 -4 q9 -5 18 0" stroke="#efe2c0" stroke-width="1.6" fill="none"/>`;
  pr += [-6, 14].map((px, i) => `<circle cx="${px}" cy="${18}" r="4" fill="${ink}"/><path d="M${px - 6} 38 L${px} 23 L${px + 6} 38Z" fill="${ink}"/>`).join('') + `<path d="M-10 26 H18" stroke="${ink}" stroke-width="2.4"/><rect x="0" y="27" width="8" height="7" fill="${ink}"/>`;
  pr += `<path d="M-46 40 H46" stroke="${ink}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
  // bottom: red seals with abstract meanders (not lettering)
  const seal = (cx, cy, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})" opacity=".85"><rect x="-17" y="-17" width="34" height="34" rx="3" fill="none" stroke="${red}" stroke-width="3.2"/><path d="M-10 -10 H10 V10 H-6 V-5 H5 V5 H-1" stroke="${red}" stroke-width="2.8" fill="none"/></g>`;
  pr += seal(-24, 76, -3) + seal(24, 78, 4);
  g += `<g opacity=".92">${pr}</g>`;
  for (let i = 0; i < 26; i++) g += `<circle cx="${f1((r() - .5) * (W - 30))}" cy="${f1((r() - .5) * (H - 30))}" r="${f1(.8 + r() * 1.6)}" fill="#f4e8c8" opacity=".5"/>`;
  return PROP._g(x, y, s, o.rot, g);
};
PROP.saltBowl = (x, y, s = 1) => {
  const r = R(43);
  let g = shadow(0, 2, 92, 10, .85);
  g += `<ellipse cx="0" cy="-2" rx="30" ry="6" fill="#84361b" stroke="${OUT}" stroke-width="3"/>`;
  g += `<path d="M-72 -50 C-68 -14 -40 -2 0 -2 C40 -2 68 -14 72 -50 Z" fill="url(#prClay)" stroke="${OUT}" stroke-width="4"/><path d="M-62 -34 Q-46 -26 -31 -32 T0 -32 T31 -32 T62 -34" stroke="#f6d8b0" stroke-width="3" fill="none" opacity=".85"/><path d="M-56 -46 C-52 -24 -36 -14 -18 -10" stroke="#ffb88a" stroke-width="4" fill="none" opacity=".6"/>`;
  g += `<ellipse cx="0" cy="-50" rx="72" ry="14" fill="#a84a26" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-50" rx="62" ry="10" fill="#6a2a14"/>`;
  g += `<path d="M-62 -52 C-52 -84 -22 -100 4 -98 C34 -96 54 -80 62 -52 C30 -44 -30 -44 -62 -52Z" fill="#fbfbf8" stroke="${OUT}" stroke-width="3.5"/><path d="M14 -94 C36 -88 50 -74 56 -56 C40 -52 26 -52 16 -54 C24 -66 22 -82 14 -94Z" fill="#d8e0e8" opacity=".8"/>`;
  for (let i = 0; i < 26; i++) { const u = (r() - .5) * 2, h = 1 - u * u; g += `<rect x="${f1(u * 50)}" y="${f1(-54 - h * 36 * r())}" width="3" height="3" transform="rotate(${f1(r() * 90)} ${f1(u * 50)} ${f1(-54 - h * 20)})" fill="${r() < .5 ? '#c4ced8' : '#ffffff'}" stroke="#aab4be" stroke-width=".8"/>`; }
  g += PROP._glint(-20, -84, 4) + PROP._glint(18, -70, 3.2) + PROP._glint(-38, -64, 2.6);
  g += `<path d="M-72 -50 A72 14 0 0 0 72 -50" fill="none" stroke="${OUT}" stroke-width="4"/>`;
  for (let i = 0; i < 9; i++) g += `<rect x="${f1(66 + r() * 34)}" y="${f1(-4 + r() * 5)}" width="3" height="3" fill="#ffffff" stroke="#aab4be" stroke-width=".8"/>`;
  g += `<path d="M78 0 C80 -8 96 -8 98 0Z" fill="#fbfbf8" stroke="#aab4be" stroke-width="1.5"/>`;
  return PROP._g(x, y, s, 0, g);
};
PROP.grainSack = (x, y, s = 1, o = {}) => {
  const id = uid('prGs'), r = R(67), open = !!o.open || !!o.silver;
  const sh = open ? 'M-98 -4 C-122 -32 -126 -98 -104 -136 C-90 -162 -70 -176 -64 -198 L64 -198 C72 -180 94 -162 106 -132 C126 -86 120 -28 98 -4 C60 8 -60 8 -98 -4 Z'
    : 'M-92 -6 C-104 -60 -98 -150 -58 -196 C-48 -206 -32 -210 -24 -212 L24 -212 C34 -210 50 -204 60 -194 C100 -150 106 -60 94 -6 C60 6 -60 6 -92 -6 Z';
  let g = shadow(0, 2, 116, 15, .9);
  if (open) {
    g += `<ellipse cx="0" cy="-204" rx="72" ry="17" fill="#4a3218" stroke="${OUT}" stroke-width="4"/>`;
    g += `<path d="M-66 -206 C-52 -246 52 -246 66 -206 C36 -197 -36 -197 -66 -206Z" fill="#d8b058" stroke="${OUT}" stroke-width="3.5"/><path d="M-36 -228 Q-10 -238 18 -234" stroke="#f6dc94" stroke-width="5" fill="none" opacity=".7"/>`;
    for (let i = 0; i < 44; i++) { const u = (r() - .5) * 2, h = 1 - u * u, gx = u * 58, gy = -207 - h * 30 * r() - 2; g += `<ellipse cx="${f1(gx)}" cy="${f1(gy)}" rx="5" ry="2.6" transform="rotate(${f1((r() - .5) * 160)} ${f1(gx)} ${f1(gy)})" fill="${r() < .5 ? '#f2d27c' : '#e2b85a'}" stroke="#9a7428" stroke-width="1.1"/>`; }
  }
  g += `<path d="${sh}" fill="url(#prBurlap2)"/>` + PROP._weave(id, sh, -116, -222, 116, 10, '#6a5230', .2);
  const id2 = uid('prGsb');
  g += `<clipPath id="${id2}"><path d="${sh}"/></clipPath><g clip-path="url(#${id2})"><path d="M-120 -64 Q0 -50 120 -64" stroke="#5a3e22" stroke-width="9" fill="none" opacity=".75"/><path d="M-120 -50 Q0 -36 120 -50" stroke="#b0482a" stroke-width="6" fill="none" opacity=".8"/><path d="M-120 -38 Q0 -24 120 -38" stroke="#5a3e22" stroke-width="9" fill="none" opacity=".75"/>`;
  g += open ? `<path d="M-56 -176 C-74 -150 -90 -110 -92 -60 M58 -176 C76 -150 94 -112 96 -66 M-22 -172 C-28 -150 -30 -130 -26 -110 M26 -172 C32 -152 32 -134 28 -116 M-40 -150 l10 14 M44 -148 l-8 16" stroke="#6a5230" stroke-width="3.5" fill="none" opacity=".38"/><path d="M-100 -130 C-112 -100 -114 -60 -104 -24" stroke="#fff3d0" stroke-width="5" fill="none" opacity=".25"/>`
    : `<path d="M-30 -196 C-56 -150 -70 -90 -66 -20 M30 -196 C50 -160 62 -110 60 -40" stroke="#6a5230" stroke-width="3" fill="none" opacity=".35"/>`;
  g += `</g><path d="${sh}" fill="none" stroke="${OUT}" stroke-width="5"/>`;
  if (open) {
    // floppy rolled-down collar with folds
    // floppy rolled-down lip, sagging in soft folds over the neck
    const col = 'M-76 -202 C-60 -186 60 -186 76 -202 C82 -194 84 -184 80 -176 Q70 -166 60 -174 Q50 -160 34 -168 Q20 -156 4 -164 Q-12 -154 -26 -166 Q-40 -156 -52 -170 Q-66 -160 -76 -174 Q-84 -186 -76 -202Z';
    g += `<path d="${col}" fill="#d6c090" stroke="${OUT}" stroke-width="4"/>` + PROP._weave(uid('prGsc'), col, -90, -206, 90, -150, '#6a5230', .18);
    g += `<path d="M-62 -172 Q-60 -182 -62 -190 M-26 -166 Q-24 -178 -26 -188 M4 -164 Q6 -176 4 -188 M34 -168 Q34 -178 36 -190 M60 -174 Q62 -182 64 -192" stroke="#8a7248" stroke-width="2.5" fill="none" opacity=".6"/>`;
    g += `<path d="M-70 -198 C-56 -186 56 -186 70 -198" fill="none" stroke="#f2e2b8" stroke-width="3" opacity=".8"/>`;
    if (o.silver) {
      const t = o.t || 0, gl = o.glint === undefined ? .6 + .4 * Math.sin(t * 3) : clamp(o.glint);
      g += o.silver === 'lumps' ? PROP.hacksilver(0, -212, .62, 6, 4) : PROP.silverPouch(4, -206, .55, { open: true, rot: -8 });
      g += `<circle cx="-4" cy="-262" r="${f1(50 * gl)}" fill="url(#prSoftW)" opacity="${f2(.55 * gl)}"/>` + PROP._glint(-14, -268, 10 * gl, gl) + PROP._glint(24, -248, 5 * gl, gl * .8);
    }
    for (let i = 0; i < 7; i++) g += `<ellipse cx="${f1(-92 - r() * 30)}" cy="${f1(-2 + (r() - .5) * 6)}" rx="5" ry="2.6" transform="rotate(${f1(r() * 180)} ${f1(-100)} 0)" fill="#e8c46a" stroke="#9a7428" stroke-width="1.1"/>`;
  } else {
    g += `<path d="M-24 -210 C-44 -236 -34 -262 -16 -252 C-8 -268 10 -268 16 -254 C34 -262 44 -236 24 -210 Z" fill="#d8c08c" stroke="${OUT}" stroke-width="4"/><path d="M-14 -246 Q-6 -232 -10 -216 M10 -248 Q6 -232 10 -216" stroke="#8a7246" stroke-width="2.5" fill="none" opacity=".6"/>`;
    g += `<path d="M-30 -216 C-10 -208 10 -208 30 -216" stroke="${OUT}" stroke-width="11" fill="none"/><path d="M-30 -216 C-10 -208 10 -208 30 -216" stroke="#b89858" stroke-width="6" fill="none"/><path d="M-30 -216 C-10 -208 10 -208 30 -216" stroke="#7a5e2e" stroke-width="6" stroke-dasharray="3 5" fill="none"/>`;
    g += `<path d="M26 -214 C44 -204 46 -184 38 -168 M26 -212 C34 -198 30 -186 24 -176" stroke="${OUT}" stroke-width="6.5" fill="none"/><path d="M26 -214 C44 -204 46 -184 38 -168 M26 -212 C34 -198 30 -186 24 -176" stroke="#b89858" stroke-width="3.5" fill="none"/>`;
  }
  return PROP._g(x, y, s, o.rot, g);
};
// ═════════════════════ 6. NIGHT SCENE ═════════════════════
PROP.candle = (x, y, s = 1, t = 0, o = {}) => {
  const lit = o.lit !== false, fl = noise(t * 7.3, 3), fl2 = noise(t * 11.1, 7), fl3 = noise(t * 3.1, 11);
  let g = '';
  if (lit && o.halo !== false) g += `<circle cx="0" cy="-150" r="${f1(200 * (1 + .03 * fl3))}" fill="url(#prHalo)" opacity="${f2(clamp((.88 + .12 * fl2) * (o.glow === undefined ? 1 : o.glow)))}"/>`;
  g += shadow(0, 2, 62, 8, .7);
  g += `<path d="M54 -10 C76 -10 78 -32 60 -32 C50 -32 50 -22 56 -20" fill="none" stroke="${OUT}" stroke-width="9"/><path d="M54 -10 C76 -10 78 -32 60 -32 C50 -32 50 -22 56 -20" fill="none" stroke="#e0b040" stroke-width="4.5"/>`;
  g += `<path d="M-58 -10 C-58 4 58 4 58 -10 V-14 H-58Z" fill="#b8820e" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-14" rx="58" ry="13" fill="url(#gGold)" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-15" rx="40" ry="8" fill="#c88a12" opacity=".5"/><path d="M-44 -20 Q-20 -26 6 -25" stroke="#fff6c8" stroke-width="3" fill="none" opacity=".8"/>`;
  g += `<rect x="-18" y="-124" width="36" height="110" rx="5" fill="url(#prWax)" stroke="${OUT}" stroke-width="4"/>`;
  g += `<path d="M-18 -118 C-18 -104 -24 -100 -24 -90 C-24 -84 -16 -84 -16 -92 C-16 -100 -12 -104 -10 -118Z M8 -118 C8 -96 4 -92 4 -82 C4 -74 14 -74 14 -84 C14 -98 18 -104 18 -112Z" fill="#fffaf0" stroke="${OUT}" stroke-width="2.5"/>`;
  g += `<ellipse cx="0" cy="-122" rx="18" ry="5.5" fill="#fff6e0" stroke="${OUT}" stroke-width="2.5"/><path d="M-10 -100 V-30" stroke="#fff" stroke-width="4" opacity=".55"/>`;
  g += `<path d="M0 -122 q2 -7 -1 -13" stroke="#2a1a10" stroke-width="3" fill="none"/>`;
  if (lit) {
    const fsx = 1 + .07 * fl2, fsy = 1 + .14 * fl, sk = fl * 7;
    g += `<ellipse cx="0" cy="-122" rx="16" ry="5" fill="#ffd27a" opacity=".55"/>`;
    g += `<g transform="translate(0 -128) skewX(${f2(sk)}) scale(${f2(fsx)} ${f2(fsy)})"><path d="M0 -58 C12 -40 16 -24 13 -13 C10 -2 5 2 0 2 C-5 2 -10 -2 -13 -13 C-16 -24 -12 -40 0 -58Z" fill="url(#prFlame)" stroke="#e8781a" stroke-width="2"/><path d="M0 -34 C6 -24 8 -14 6 -8 C4 -2 2 0 0 0 C-2 0 -4 -2 -6 -8 C-8 -14 -6 -24 0 -34Z" fill="#fffef4"/><ellipse cx="0" cy="-3" rx="4.5" ry="3.5" fill="#7ab0ff" opacity=".6"/></g>`;
  }
  return PROP._g(x, y, s, o.rot, g);
};
PROP.blanketFort = (x, y, s = 1, o = {}) => {
  const layer = o.layer, glow = o.glow === undefined ? .85 : o.glow, t = o.t || 0, fl = .92 + .08 * noise(t * 5, 2);
  const tent = 'M0 -372 C-80 -296 -200 -160 -282 -6 L282 -6 C200 -160 80 -296 0 -372Z';
  const opening = 'M-128 -4 C-104 -96 -56 -190 0 -262 C56 -190 104 -96 128 -4Z';
  let back = '', front = '';
  // interior
  back += `<path d="${tent}" fill="#4a2018"/><path d="${opening}" fill="#5a2a1c"/><path d="${opening}" fill="url(#prFortGlow)" opacity="${f2(glow * fl)}"/><path d="M-128 -4 C-60 -18 60 -18 128 -4Z" fill="#8a4a2a" opacity=".6"/>`;
  // drapes
  const L = 'M0 -372 C-72 -300 -190 -170 -276 -8 Q-252 6 -226 -4 Q-200 8 -176 -4 Q-152 6 -128 -2 C-104 -96 -56 -190 0 -262 Z';
  const id = uid('prQf'), id2 = uid('prQf'), r = R(73), cols = ['#c85a40', '#e8b84a', '#5a9aa0', '#efe2c8', '#7aa85a', '#b0608a', '#d8843a'];
  const quilt = (cid, d, rot, flip) => {
    let q = `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})"><g transform="rotate(${rot})">`;
    for (let i = -8; i < 8; i++) for (let j = -9; j < 2; j++) { const c = cols[Math.floor(r() * cols.length)]; q += `<rect x="${i * 56}" y="${j * 56}" width="56" height="56" fill="${c}" stroke="#7a3422" stroke-width="2"/><rect x="${i * 56 + 6}" y="${j * 56 + 6}" width="44" height="44" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 4" opacity=".55"/>${r() < .3 ? `<circle cx="${i * 56 + 28}" cy="${j * 56 + 28}" r="9" fill="#fff" opacity=".35"/>` : ''}`; }
    q += `</g>`;
    for (let k = 0; k < 4; k++) { const xx = (flip ? 1 : -1) * (60 + k * 50); q += `<path d="M0 -360 Q${f1(xx * .6)} -200 ${f1(xx * 1.3)} 0" stroke="#2a0e08" stroke-width="16" fill="none" opacity=".16"/>`; }
    q += `<path d="M0 -372 C${flip ? 80 : -80} -300 ${flip ? 200 : -200} -160 ${flip ? 282 : -282} -6" stroke="#fff" stroke-width="10" fill="none" opacity=".12"/></g>`;
    return q;
  };
  front += quilt(id, L, -28, false);
  front += `<g transform="scale(-1 1)">${quilt(id2, L, -28, true)}</g>`;
  front += `<path d="${L}" fill="none" stroke="${OUT}" stroke-width="5"/><path d="${L}" transform="scale(-1 1)" fill="none" stroke="${OUT}" stroke-width="5"/>`;
  front += `<path d="M-128 -2 C-104 -96 -56 -190 0 -262 C56 -190 104 -96 128 -2" fill="none" stroke="${OUT}" stroke-width="13"/><path d="M-128 -2 C-104 -96 -56 -190 0 -262 C56 -190 104 -96 128 -2" fill="none" stroke="#b8302a" stroke-width="7"/>`;
  // sticks crossed at the peak, tied with string, and a little flag
  front += `<path d="M-44 -424 L18 -350 M44 -424 L-18 -350" stroke="${OUT}" stroke-width="13"/><path d="M-44 -424 L18 -350 M44 -424 L-18 -350" stroke="#a8743e" stroke-width="7"/><path d="M-8 -386 l16 8 M8 -386 l-16 8" stroke="#e8d8b0" stroke-width="3.5"/>`;
  front += `<path d="M44 -424 L52 -458" stroke="${OUT}" stroke-width="5"/><path d="M52 -458 L86 ${f1(-448 + Math.sin(t * 3) * 3)} L50 -436Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/>`;
  let g = shadow(0, 2, 300, 22, .9);
  if (layer !== 'front') g += back;
  if (layer !== 'back') g += front;
  return PROP._g(x, y, s, 0, g);
};
PROP.cloth = (x, y, s = 1, rot = 0) => {
  const id = uid('prCl');
  const sh = PROP._blob([[-60, -24], [-34, -40], [0, -34], [34, -44], [62, -26], [54, 2], [64, 30], [30, 42], [-4, 34], [-40, 46], [-64, 26], [-54, 0]]);
  let g = `<path d="${sh}" transform="translate(4 6)" fill="${OUT}" opacity=".18"/><clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="#9ccbe8"/><g clip-path="url(#${id})"><g transform="rotate(-8)">`;
  for (let i = -5; i <= 5; i++) g += `<rect x="${i * 20 - 4}" y="-70" width="8" height="140" fill="#fff" opacity=".4"/><rect x="-90" y="${i * 20 - 4}" width="180" height="8" fill="#fff" opacity=".4"/>`;
  g += `</g><path d="M-70 10 C-30 0 10 24 70 8 V70 H-70Z" fill="#1e3a5a" opacity=".16"/><path d="M-20 -50 C-26 -10 -10 20 -24 60" stroke="#1e3a5a" stroke-width="12" fill="none" opacity=".12"/><path d="M-14 -50 C-20 -10 -4 20 -18 60" stroke="#fff" stroke-width="5" fill="none" opacity=".35"/></g>`;
  g += `<path d="${sh}" fill="none" stroke="${OUT}" stroke-width="4"/>`;
  g += `<path d="M28 -10 C40 -14 50 -18 60 -26 C54 -8 52 10 54 18 C44 12 34 4 28 -10Z" fill="#1e3a5a" opacity=".2"/><path d="M14 -38 C32 -44 50 -40 62 -26 C48 -18 36 -10 28 -10 C24 -20 20 -30 14 -38Z" fill="#d2eaf8" stroke="${OUT}" stroke-width="3"/><path d="M24 -36 C36 -38 46 -34 54 -27" stroke="#fff" stroke-width="2.2" stroke-dasharray="3 4" fill="none"/>`;
  g += `<path d="M-50 -20 C-36 -28 -20 -26 -8 -20 M-46 18 C-30 10 -12 22 8 16" stroke="${OUT}" stroke-width="2.2" fill="none" opacity=".35"/>`;
  return PROP._g(x, y, s, rot, g);
};
// ═════════════════════ 7. MISC ═════════════════════
PROP.stopwatch = (x, y, s = 1, o = {}) => {
  const a = o.angle !== undefined ? o.angle : (o.t || 0) * (o.speed === undefined ? 6 : o.speed);
  let g = `<circle cx="0" cy="-72" r="11" fill="none" stroke="${OUT}" stroke-width="9"/><circle cx="0" cy="-72" r="11" fill="none" stroke="#c4ccd4" stroke-width="4.5"/>`;
  g += `<rect x="-10" y="-66" width="20" height="14" rx="3" fill="url(#prSteel)" stroke="${OUT}" stroke-width="3"/>${[-5, 0, 5].map(k => `<path d="M${k} -64 V-55" stroke="#7a848e" stroke-width="1.5"/>`).join('')}`;
  g += `<g transform="rotate(42)"><rect x="-7" y="-66" width="14" height="12" rx="3" fill="url(#prSteel)" stroke="${OUT}" stroke-width="3"/></g>`;
  g += `<circle r="56" fill="url(#prSteelR)" stroke="${OUT}" stroke-width="5"/><circle r="46" fill="#fffdf4" stroke="${OUT}" stroke-width="3"/>`;
  for (let i = 0; i < 60; i++) g += `<path transform="rotate(${i * 6})" d="M0 -43 V${i % 5 ? -39 : -34}" stroke="${OUT}" stroke-width="${i % 15 ? (i % 5 ? 1.2 : 2.4) : 3.4}"/>`;
  g += `<circle cy="16" r="11" fill="none" stroke="${OUT}" stroke-width="1.6"/><path transform="translate(0 16) rotate(${f2(a / 60)})" d="M0 2 V-9" stroke="${OUT}" stroke-width="2"/>`;
  g += `<path transform="rotate(${f2(a)})" d="M0 10 V-40" stroke="#d8402e" stroke-width="3.5"/><circle r="5" fill="#d8402e" stroke="${OUT}" stroke-width="2"/>`;
  g += `<path d="M-34 -18 A38 38 0 0 1 -14 -36" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>`;
  return PROP._g(x, y, s, o.rot, g);
};
PROP.puddle = (x, y, s = 1, o = {}) => {
  const id = uid('prPd'), t = o.t || 0;
  const sh = 'M-150 0 C-152 -26 -96 -42 -30 -38 C10 -48 80 -44 126 -30 C164 -18 166 14 130 26 C80 42 -10 44 -70 36 C-120 30 -148 18 -150 0Z';
  let g = `<path d="${sh}" transform="scale(1.07 1.18)" fill="#4a3a2a" opacity=".22"/><clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="url(#prPuddle)"/><g clip-path="url(#${id})">`;
  g += `<ellipse cx="-20" cy="-20" rx="120" ry="14" fill="${o.sky || '#eaf6fa'}" opacity=".55"/>`;
  if (o.bill) {
    const wv = Math.sin(t * 1.3) * 3;
    g += `<g transform="translate(${o.billX === undefined ? 14 : o.billX} ${o.billY === undefined ? 6 : o.billY}) scale(1 .42) rotate(${o.billRot === undefined ? -14 : o.billRot})" opacity=".78">${PROP.bill(0, 0, 1.05, 0, { curl: .7 })}<rect x="-66" y="-32" width="132" height="64" rx="6" fill="#4f86a6" opacity=".34"/><path d="M-60 ${f1(-12 + wv)} Q-30 -20 0 ${f1(-12 - wv)} T60 -12 M-60 ${f1(10 - wv)} Q-30 2 0 ${f1(10 + wv)} T60 10" stroke="#e8f4fa" stroke-width="3" fill="none" opacity=".55"/></g>`;
    g += `<path d="M-60 14 C-20 4 40 20 90 6 V40 H-60Z" fill="#7aa0b4" opacity=".28"/>`;
  }
  g += `<path d="M-100 -16 H-40 M10 -24 H70 M-60 18 H-20" stroke="#fff" stroke-width="4" opacity=".7"/>`;
  const rr = R(17);
  for (let k = 0; k < 3; k++) { const p = ((t * .55 + k / 3) % 1 + 1) % 1, cx = -80 + rr() * 160, cy = -10 + rr() * 20; g += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(8 + 60 * p)}" ry="${f1((8 + 60 * p) * .28)}" fill="none" stroke="#fff" stroke-width="2" opacity="${f2(.6 * (1 - p))}"/>`; }
  if (o.splash !== undefined && o.splash >= 0 && o.splash < 1.2) { const p = o.splash / 1.2; g += `<ellipse cx="14" cy="6" rx="${f1(20 + 120 * p)}" ry="${f1((20 + 120 * p) * .28)}" fill="none" stroke="#fff" stroke-width="${f2(4 * (1 - p))}" opacity="${f2(1 - p)}"/>`; }
  g += `</g><path d="${sh}" fill="none" stroke="#3e5a6a" stroke-width="3" opacity=".75"/>`;
  if (o.splash !== undefined && o.splash >= 0 && o.splash < .6) { const p = o.splash / .6; g += [-50, -20, 30, 60].map((dx, i) => `<circle cx="${f1(14 + dx * (.4 + p))}" cy="${f1(-10 - Math.sin(p * Math.PI) * (40 + i * 8))}" r="${f1(5 - p * 2)}" fill="#cfe8f2" stroke="#3e5a6a" stroke-width="1.5" opacity="${f2(1 - p)}"/>`).join(''); }
  return PROP._g(x, y, s, o.rot, g);
};
PROP.questionMark = (x, y, s = 1, o = {}) => {
  const d = 'M-38 -50 C-38 -98 40 -102 40 -52 C40 -18 4 -16 2 16 V26';
  const dep = o.depth === undefined ? 9 : o.depth, side = o.side || '#d0661a', fill = o.fill || 'url(#prQ)';
  const sp = o.spin === undefined ? 1 : Math.cos(o.spin), sx = Math.sign(sp || 1) * Math.max(.12, Math.abs(sp));
  const wob = o.t !== undefined ? Math.sin(o.t * 2.6) * 5 : 0;
  let g = '';
  const steps = Math.max(1, Math.round(dep));
  for (let k = steps; k >= 0; k--) { const ox = k * .8, oy = k; g += `<path d="${d}" transform="translate(${f1(ox)} ${f1(oy)})" stroke="${OUT}" stroke-width="44" fill="none"/><circle cx="${f1(2 + ox)}" cy="${f1(74 + oy)}" r="23" fill="${OUT}"/>`; }
  for (let k = steps; k >= 1; k--) { const ox = k * .8, oy = k; g += `<path d="${d}" transform="translate(${f1(ox)} ${f1(oy)})" stroke="${side}" stroke-width="34" fill="none"/><circle cx="${f1(2 + ox)}" cy="${f1(74 + oy)}" r="18" fill="${side}"/>`; }
  g += `<path d="${d}" stroke="${fill}" stroke-width="34" fill="none"/><circle cx="2" cy="74" r="18" fill="${fill}"/>`;
  g += `<path d="M-42 -58 C-38 -88 -6 -96 18 -88" stroke="#fffbe0" stroke-width="7" fill="none" opacity=".75"/><circle cx="-5" cy="68" r="5" fill="#fffbe0" opacity=".8"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2((o.rot || 0) + wob)}) scale(${f2(s * sx)} ${f2(s)})">${g}</g>`;
};
// THE key diagram: three arrows chasing each other between three traders, drawn with p (0..1)
PROP.arrowsTriangle = (cx, cy, r, p, o = {}) => {
  const style = o.style || 'ink', t = o.t || 0, chalk = style === 'chalk';
  let pts = o.points || [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  if (o.dir === -1) pts = [pts[0], pts[2], pts[1]];
  const C = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  const gap = o.gap === undefined ? r * .36 : o.gap, bow = o.bow === undefined ? r * .26 : o.bow, w = o.w || 1;
  const cols = o.cols || [o.col || '#f2a83a', o.col || '#f2a83a', o.col || '#f2a83a'];
  let g = '', glints = '';
  for (let i = 0; i < 3; i++) {
    const A = pts[i], Bp = pts[(i + 1) % 3], dx = Bp[0] - A[0], dy = Bp[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const P0 = [A[0] + ux * gap, A[1] + uy * gap], P2 = [Bp[0] - ux * gap, Bp[1] - uy * gap], M = [(P0[0] + P2[0]) / 2, (P0[1] + P2[1]) / 2];
    let nx = M[0] - C[0], ny = M[1] - C[1]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const P1 = [M[0] + nx * bow, M[1] + ny * bow];
    const u = o.together ? clamp(p) : clamp(p * 3 - i); if (u <= 0) continue;
    const e = Ease.sine(u), E = PROP._qb(P0, P1, P2, e), Q = [lerp(P0[0], P1[0], e), lerp(P0[1], P1[1], e)];
    const tg = PROP._qt(P0, P1, P2, Math.max(.001, e)), tl = Math.hypot(tg[0], tg[1]), tx = tg[0] / tl, ty = tg[1] / tl;
    const hk = Math.min(1, u * 5), hl = 40 * w * hk, hw = 24 * w * hk;
    const d = `M${f1(P0[0])} ${f1(P0[1])} Q${f1(Q[0])} ${f1(Q[1])} ${f1(E[0])} ${f1(E[1])}`;
    const tip = [E[0] + tx * hl * .55, E[1] + ty * hl * .55], b1 = [E[0] - tx * hl * .45 - ty * hw, E[1] - ty * hl * .45 + tx * hw], b2 = [E[0] - tx * hl * .45 + ty * hw, E[1] - ty * hl * .45 - tx * hw];
    if (chalk) {
      const cc = PROP.CHALK, bd = o.board || '#2f4a3a';
      const rough = (pd) => `<path d="${pd}" stroke="${cc}" stroke-width="${f1(20 * w)}" fill="none" opacity=".07"/><path d="${pd}" stroke="${cc}" stroke-width="${f1(11 * w)}" fill="none" opacity=".72"/>`
        + `<path d="${pd}" stroke="${cc}" stroke-width="${f1(4.5 * w)}" fill="none" stroke-dasharray="17 3 7 2 26 4 9 3" transform="translate(${f1(-2.2 * w)} ${f1(-1.6 * w)})" opacity=".95"/><path d="${pd}" stroke="${cc}" stroke-width="${f1(3.5 * w)}" fill="none" stroke-dasharray="11 4 23 2 6 3" transform="translate(${f1(2 * w)} ${f1(2.2 * w)})" opacity=".85"/>`
        + `<path d="${pd}" stroke="${bd}" stroke-width="${f1(2.2 * w)}" fill="none" stroke-dasharray="1.5 11 1 7 2 15" transform="translate(${f1(1.2 * w)} ${f1(-.8 * w)})" opacity=".55"/><path d="${pd}" stroke="${bd}" stroke-width="${f1(1.6 * w)}" fill="none" stroke-dasharray="1 9 1.5 13" transform="translate(${f1(-1.6 * w)} ${f1(1.8 * w)})" opacity=".5"/>`;
      g += rough(d);
      if (hk > 0) g += rough(`M${f1(b1[0])} ${f1(b1[1])} L${f1(tip[0])} ${f1(tip[1])} L${f1(b2[0])} ${f1(b2[1])}`);
    } else {
      g += `<path d="${d}" stroke="${OUT}" stroke-width="${f1(24 * w)}" fill="none" opacity=".25" transform="translate(4 6)"/>`;
      g += `<path d="${d}" stroke="${OUT}" stroke-width="${f1(24 * w)}" fill="none"/><path d="${d}" stroke="${cols[i]}" stroke-width="${f1(14 * w)}" fill="none"/>`;
      if (hk > 0) g += `<path d="M${f1(tip[0])} ${f1(tip[1])} L${f1(b1[0])} ${f1(b1[1])} L${f1(b2[0])} ${f1(b2[1])}Z" fill="${cols[i]}" stroke="${OUT}" stroke-width="${f1(5 * w)}"/>`;
      g += `<path d="${d}" stroke="#fff" stroke-width="${f1(4 * w)}" fill="none" opacity=".35" transform="translate(-2 -3)"/>`;
    }
    if (u >= 1 && o.flow !== false && o.t !== undefined) {
      const full = `M${f1(P0[0])} ${f1(P0[1])} Q${f1(P1[0])} ${f1(P1[1])} ${f1(P2[0])} ${f1(P2[1])}`;
      glints += `<path d="${full}" pathLength="100" stroke="${chalk ? PROP.CHALK : '#fffbe0'}" stroke-width="${f1((chalk ? 5 : 6) * w)}" fill="none" stroke-dasharray="9 91" stroke-dashoffset="${f1(100 - ((t * 42 + i * 33) % 100))}" opacity="${chalk ? .5 : .85}"/>`;
    }
  }
  g += glints;
  // little spinning question marks above each trader
  const q = o.q === undefined ? clamp((p - .82) / .18) : clamp(o.q);
  if (q > 0) pts.forEach((pt, i) => {
    const k = popScale(q), bob = Math.sin(t * 2.4 + i * 2.1) * 6, spin = t * 3 + i * 2.1;
    let qx = pt[0], qy = pt[1] + (o.qy || 0) + bob;
    if (o.qy === undefined) { let vx = (pt[0] - C[0]) / r, vy = (pt[1] - C[1]) / r - .9; const vl = Math.hypot(vx, vy) || 1; qx += vx / vl * r * .5; qy += vy / vl * r * .5; }
    if (chalk) { const sx = Math.cos(spin), sxx = Math.sign(sx || 1) * Math.max(.15, Math.abs(sx)); g += `<g transform="translate(${f1(qx)} ${f1(qy)}) scale(${f2(k * sxx)} ${f2(k)})"><text x="0" y="${f1(r * .2)}" text-anchor="middle" font-family="Patrick Hand" font-size="${f1(r * .6)}" fill="${PROP.CHALK}" stroke="${PROP.CHALK}" stroke-width="${f1(r * .012)}" opacity=".93">?</text></g>`; }
    else g += PROP.questionMark(qx, qy, (o.qs || r * .34 / 200) * k, { spin, depth: 7 });
  });
  return g;
};
