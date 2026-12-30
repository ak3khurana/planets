// sets2.js: sets added for Episode 2, "What Is Money, Anyway?" (loaded right after sets.js).
'use strict';
/* ═══════════════════════════════════════════════════════════════════════════════════════════
   API REFERENCE (all coordinates are world px, the same space as Ep1's sets; 1920×1080 frame
   at camera [960,540,1]). Everything is additive: no Ep1 global or SETS key is redefined, and
   every helper lives inside the IIFE below, so only SETS.* keys are exported. All <defs> ids
   start with "s2".

   PLATES: call SETS.ep2.plates() once from the Ep2 shot list (after stage.js has loaded), then
   boot() rasterizes them. SETS.ep2.plates(['lodge_back', ...]) registers a subset, and
   SETS.ep2.platesFor[scene] lists the plates each scene needs. The Ep1 plates that Ep2 scenes
   reuse (shop_back, shop_counter, lib_back, lib_desk) are registered here only if the shot list
   has not already defined them, with Ep1's own boxes and scales.
   SETS.ep2.scene(name, t, cam, inner, o) composes a whole scene the way Ep1's world() does
   (same parallax maths), so a shot can be   return SETS.ep2.scene('lodge', t, c, cast);
   o.front = extra SVG for the front layer. SETS.ep2.at is the table of positions below, for code.

   OUTDOOR BOX {x:-400,y:-200,w:3200,h:1500} (as Ep1's town square); INTERIOR BOX {x:-400,
   y:-300,w:2800,h:1700} (as Ep1's shop / library). Layers: back d=.4, mid d=1 (characters),
   front d=1.2, matching Ep1 (.35/1/1.25). SAFE CAMERAS on the outdoor sets (lodge/ant/deals/
   steps): widest z .75 with cy 490..580 (steps: 520..580) and cx 880..1520; at z 1, cx 560..1840
   and cy 340..760.
   Zooming out further shows the plate edge (black).

   1  BARNABY BEAVER'S LODGE (riverside, morning) — scene 'lodge'
      SETS.lodgeBack()   far sky, sun, hills, pines         plate lodge_back  (d .4,  k 1.0)
      SETS.lodgeMid()    pond, lodge, tool rack, workbench  plate lodge_mid   (d 1,   k 1.45)
      SETS.lodgeFront()  cattails, tufts                    plate lodge_front (d 1.2, k 1.2)
      SETS.lodgeLive(t)  water shimmer, ripples, dragonfly, chimney smoke (d=1 layer, before cast)
      Ground line y=930 (grass bank). Stand anywhere from x -350 to 1600. Right of x≈1560 the bank
      curves away into a reedy bay, so nobody stands there. Lodge dome centre x 1250, base y 846.
      Round door centre (1180,752), r 78 incl. its frame, on a plank dock. Chimney top (1414,392).
      Workbench top y 772, x 250..880. Behind it is the tool rack (x 290..830, y 450..760) under
      the sign "MEASURE TWICE · CUT ONCE". An EMPTY box labelled NAILS sits on the bench at
      x 715. Plank stack x -235..235. Pond water y 742..880 behind the bank.
      Good two-shot: Barnaby x 620 (at the bench), Benny x 1000.

   2  ANT HILL WORKS — scene 'ant'
      SETS.antBack() / antMid() / antFront()  plates ant_back (k 1.0) / ant_mid (1.45) / ant_front (1.2)
      SETS.antLive(t)    crane rope + hanging NAILS crate sway, gears turn, dust puffs
      Mound centre x 1090, base y 880, peak y ~105. Main entrance x 970..1210, y 650..880, with
      two small lanterns. Sign "ANT HILL WORKS" centre (1090,585).
      MARCHING PATH: a clear band y 888..934 across the whole set that runs into the entrance.
      Ants walk at y≈912 with their feet on the band. Main characters stand IN FRONT of it, on
      ground line y≈965.
      Crane jib tip / pulley (1572,268); the crate hangs at about (1572,600). Gears at (1480,330)
      r 52 and (1576,404) r 34. Scaffold x 200..520. NAILS crates at x 1700..1880 and x 30..170.

   3  FELIX'S FAST DEALS — scene 'deals'
      SETS.dealsBack() / dealsMid(o) / dealsFront()   plates deals_back / deals_mid / deals_front
      SETS.dealsLive(t)  sputtering marquee bulbs + the loose dangling bulb (d=1 layer)
      SETS.dealsTag(t,o) the GIANT price tag + ball of string, swinging. Use it with
                         o.tagLive=true in scene(), which swaps in plate deals_mid_notag.
                         o.text (default '???'), o.swing (degrees, default 3).
      Stall x 560..1440, counter top y 690. Marquee "FELIX'S FAST DEALS" centre (1000,140).
      The tag and the string hang from one hook at (1650,306) on an arm from the right post:
        tag body x 1538..1762, y 340..678 (centre ≈ 1650,509)
        string ball centre (1650,726), r 42
      Ground line y=960 (cobbles). Felix stands right of the stall at x≈1460..1500, so his head
      sits under the tag and the ball stays clear of him. Customer at x≈800..1000.

   4  BENNY'S WORKSHOP AT NIGHT (top of the bean-pole trellis) — scene 'workshop'
      SETS.workshopNight()        room, bench, blanket fort (back), lantern body, window
                                  plate wsn_back (INTERIOR BOX, k 1.4)
      SETS.workshopNightWin()     wall + frame + sill around the window, with the opening cut out.
                                  Draw it OVER a head that pops in. plate wsn_win
                                  (box x1250 y170 460×560: hides everything below the sill
                                  down to y 730)
      SETS.workshopNightFront()   fort side drapes + front edge with pompoms, foreground clutter
                                  plate wsn_front (k 1.2)
      SETS.workshopNightLive(t,o) candle flame + breathing warm light pool + blue night shade.
                                  Draw it LAST (over characters and the front plate) so it lights them.
      Single parallax layer (d=1). Floor / ground line y=900; braided rug centre (1060,960).
      Blanket fort: a quilt over two chair backs. Opening x 812..1348, y 676..900; pillows at
      x 900 and 1262. Benny sits inside at x≈1080 with his coins on the floor at y≈895.
      Candle (in a glass jar on a thread spool) flame at (1560,772); this is also the light-pool
      centre.
      ROUND WINDOW: centre (1480,400), opening r 150 (x 1330..1630, y 250..550), sill top y 548.
      Head pop-in order: wsn_back → Sammy → wsn_win → Benny → wsn_front → live. Place Sammy at
      x≈1480, s 1.3, feet y≈640, so only his head shows above the sill. Pass that SVG as
      o.window and scene() layers it between wsn_back and wsn_win.
      Safe cameras: z 1 at cx 560..1440, cy 240..860; close on the window [1200,560,1.45].

   5  TRADING POST FRONT STEPS (exterior, day) — scene 'steps'
      SETS.postStepsBack()   sky + the town-square corner seen past the building  plate post_back (d .45)
      SETS.postSteps()       facade, sign, awning, door, windows, flower boxes, steps  plate post_mid (d 1)
      SETS.postStepsFront()  cobble tufts, flower barrel                          plate post_front (d 1.2)
      SETS.postStepsLive(t,o) shop bell (o.ring = seconds since it rang) + square bunting.
      SETS.postStepsDoor(o)   o.open 0..1: the door swung inward with the warm shop behind it.
                              Draw it after post_mid and before the cast; it returns '' when shut.
                              scene() passes o through.
      Door centre x 1100 (x 985..1215), arch top y 362, threshold y 820. Sign centre (1100,60).
      Awning y 152..284. Steps x 460..1740:
        porch top y 820, step 2 top y 882, step 1 top y 944, street ground line y=1000
      SIT four friends on step 2 (seat y 882, feet y 944) at x 700, 950, 1250, 1500, or on the
      porch edge (seat 820, feet 882).
      Windows x 560..860 (preserves + seed cakes) and 1340..1640 (grain, apples, OATS),
      y 380..640. Broom leans at x 1662. Building corner x 380; the square (Honeycomb Bank,
      lamp post, bunting) shows left of it.

   6  TRADING POST AT SUNSET (end shot pull-back) — scene 'sunset'
      SETS.postSunset()        static wide. One plate, post_sunset (box x-240 y-140 2400×1360, k 1.5).
      SETS.postSunsetLive(t,o) puddle shimmer, lamp glow. o.ripple = seconds since the bill
                               landed (rings for 3 s). o.rx / o.ry = landing point
                               (default: puddle centre).
      Trading Post centre x 960, base y 820 (scale 1.3). Lit windows: left (804,651) and RIGHT
      (1129,651), each 143×117. Sun setting behind the hills at (1340,556), between the Post
      and the Honeycomb Bank. Lit lamp post x 1850. Road ground line y≈900.
      PUDDLE centre (1250,982), rx 200, ry 44.
      Bill path: drift past the right window (1129,651) and land at (1250,982).
      Cameras: wide [960,540,1.0]; start the pull-back at [1150,790,1.6] (window + puddle).
      Safe cameras: z 1 at cx 720..1200, cy 400..680.

   7  SETS.shopHoney(o) — honey shelf overlay for Ep1's shop. Draw it in the SAME layer as
      P('shop_back') (d .85). o.jars 0..6 (filled from the left); empty spots show sticky rings.
      o.soldOut: show the SOLD OUT tag (default: when jars = 0).
      Shelf x 1040..1330, board top y 400, HONEY sign (1185,270).
      Plates shop_honey6 / shop_honey0 (box x1020 y230 330×260, k 1.3). Other counts draw as
      live SVG; scene('shopHoney') picks for you.
      Clear of Turnip at (1200,760) and the Honest Scale at (1460,732).

   8  SETS.libDusk() — Ep1's library (libBack) at dusk: libBack under a warm, dim grade, a sunset
      sky + moon in the arched window, and a hanging oil lamp at (1300,330) with its glow.
      plate lib_dusk (d .8, k 1.3).
      SETS.libDuskDesk() — libDesk graded to match, with a warm rim.  plate lib_desk_dusk (d 1).
      SETS.libDuskLive(t) — gentle lamp flicker (draw in the d .8 layer, after lib_dusk).
      Owl stays where Ep1 had her: (520,846), s 1.25. Ep1's deskProps can go on top unchanged.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
(function () {
  // ───────── local helpers (not exported) ─────────
  const lg = (id, stops, x2 = 0, y2 = 1, extra = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const lgU = (id, stops, x1, y1, x2, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, stops, extra = '') => `<radialGradient id="${id}"${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  // colour grade for a whole group: per-channel multiply + offset (sRGB)
  const grade = (id, m, add = [0, 0, 0]) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-1200" y="-1200" width="5600" height="4200" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m[0]} 0 0 0 ${add[0]} 0 ${m[1]} 0 0 ${add[1]} 0 0 ${m[2]} 0 ${add[2]} 0 0 0 1 0"/></filter>`;
  const ln = (x1, y1, x2, y2, col, w, extra = '') => `<path d="M${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)}" stroke="${col}" stroke-width="${w}"${extra}/>`;
  // outlined stick: dark stroke under a coloured one
  const stick = (x1, y1, x2, y2, col, w, oc = OUT) => ln(x1, y1, x2, y2, oc, w + 5) + ln(x1, y1, x2, y2, col, w);
  const label = (x, y, text, size, col = '#5a3415', o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 900}" font-size="${f1(o.max ? fitSize(text, o.max, size, o.font || 'Fraunces', o.weight || 900, o.ls || 0) : size)}" fill="${col}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>${esc(text)}</text>`;
  const crate = (x, y, w, h, text, o = {}) => {
    // x,y = bottom-centre
    let s = `<g transform="translate(${f1(x)} ${f1(y)})${o.rot ? ` rotate(${o.rot})` : ''}"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4" fill="${o.col || '#c08a52'}" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M${-w / 2 + 4} ${-h + 12} H${w / 2 - 4} M${-w / 2 + 4} -12 H${w / 2 - 4}" stroke="#8a5a30" stroke-width="4"/><path d="M${-w / 2 + 8} ${-h + 4} V-4 M${w / 2 - 8} ${-h + 4} V-4" stroke="#9a6838" stroke-width="3" opacity=".7"/>`;
    if (text) s += label(0, -h / 2 + h * .13, text, h * .34, o.ink || '#4a2a14', { max: w - 22, ls: 1 });
    return s + `</g>`;
  };
  const cattail = (x, y, h, lean = 0, s = 1) => {
    const tx = x + lean * h * .25, ty = y - h;
    let g = `<path d="M${f1(x)} ${f1(y)} Q${f1(x + lean * h * .05)} ${f1(y - h * .6)} ${f1(tx)} ${f1(ty)}" stroke="${OUT}" stroke-width="${f1(7 * s)}" fill="none"/><path d="M${f1(x)} ${f1(y)} Q${f1(x + lean * h * .05)} ${f1(y - h * .6)} ${f1(tx)} ${f1(ty)}" stroke="#6f9a3c" stroke-width="${f1(3.5 * s)}" fill="none"/>`;
    g += `<rect x="${f1(tx - 9 * s)}" y="${f1(ty + 8 * s)}" width="${f1(18 * s)}" height="${f1(46 * s)}" rx="${f1(9 * s)}" fill="#7a4a2a" stroke="${OUT}" stroke-width="${f1(3 * s)}" transform="rotate(${f2(lean * 14)} ${f1(tx)} ${f1(ty + 30 * s)})"/>`;
    return g;
  };
  const blade = (x, y, h, lean, col = '#6f9a3c') => { const w = Math.max(6, h * .05); return `<path d="M${f1(x - w)} ${f1(y)} Q${f1(x + lean * .4 - w * .3)} ${f1(y - h * .55)} ${f1(x + lean)} ${f1(y - h)} Q${f1(x + lean * .5 + w * 1.1)} ${f1(y - h * .5)} ${f1(x + w + 1)} ${f1(y)}Z" fill="${col}" stroke="${OUT}" stroke-width="3"/>`; };
  const reeds = (x, y, n, seed, hMax = 170) => {
    const r = R(seed); let g = '';
    for (let i = 0; i < n; i++) { const xx = x + (i - n / 2) * 18 + r() * 10, h = hMax * (.55 + r() * .45), le = (r() - .5) * 60; g += blade(xx, y, h, le, i % 2 ? '#6f9a3c' : '#7fae48'); }
    for (let i = 0; i < Math.ceil(n / 3); i++) g += cattail(x + (i - n / 6) * 34 + r() * 10, y, hMax * (.9 + r() * .35), (r() - .5) * .6, .9);
    return g;
  };
  const shavings = (x, y, n, seed, sp = 120) => {
    const r = R(seed); let g = '';
    for (let i = 0; i < n; i++) { const xx = x + (r() - .5) * sp * 2, yy = y + (r() - .5) * sp * .35, k = .6 + r() * .7; g += `<path transform="translate(${f1(xx)} ${f1(yy)}) scale(${f2(k)}) rotate(${f1(r() * 360)})" d="M-8 0 C-8 -9 8 -9 8 0 C8 6 -2 7 -3 1" stroke="#c9a35a" stroke-width="4.5" fill="none"/><path transform="translate(${f1(xx)} ${f1(yy)}) scale(${f2(k)}) rotate(${f1(r() * 360)})" d="M-8 0 C-8 -9 8 -9 8 0" stroke="#f6e0a6" stroke-width="2.5" fill="none"/>`; }
    for (let i = 0; i < n * 2; i++) g += `<circle cx="${f1(x + (r() - .5) * sp * 2.2)}" cy="${f1(y + (r() - .5) * sp * .3)}" r="${f1(2 + r() * 2.5)}" fill="#f0d496"/>`;
    return g;
  };
  const W2 = (c, layers) => layers.map(([d, inner]) => inner ? `<g transform="translate(960 540) scale(${f2(c[2])}) translate(${f1(-(c[0] * d + 960 * (1 - d)))} ${f1(-(c[1] * d + 540 * (1 - d)))})">${inner}</g>` : '').join('');
  const star4 = (x, y, k, col = '#fff6cc', o = 1) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6Z" fill="${col}" opacity="${o}"/>`;
  const noiseF = (t, s = 0) => .5 + .32 * noise(t * 6.3, 11 + s) + .18 * noise(t * 13.7, 23 + s);

  const BOX_O = { x: -400, y: -200, w: 3200, h: 1500 };
  const BOX_I = { x: -400, y: -300, w: 2800, h: 1700 };

  // ═══════════════════════ 1. BARNABY BEAVER'S LODGE ═══════════════════════
  SETS.lodgeBack = () => {
    let s = `<defs>${lg('s2LgSky', [[0, '#93cbe6'], [.48, '#cde7e6'], [.8, '#f5e4bf'], [1, '#fbd9a4']])}${rg('s2LgSun', [[0, '#fffbe0'], [.28, '#fff0b0', .85], [1, '#ffe08a', 0]])}</defs>`;
    s += `<rect x="-400" y="-200" width="3200" height="1500" fill="url(#s2LgSky)"/>`;
    // low morning sun with soft rays
    for (let i = 0; i < 6; i++) { const a0 = -.15 + i * .2, a1 = a0 + .07; s += `<path d="M300 220 L${f1(300 + Math.cos(a0) * 2600)} ${f1(220 + Math.sin(a0) * 2600)} L${f1(300 + Math.cos(a1) * 2600)} ${f1(220 + Math.sin(a1) * 2600)}Z" fill="#fff6d0" opacity=".09"/>`; }
    s += `<circle cx="300" cy="220" r="320" fill="url(#s2LgSun)"/><circle cx="300" cy="220" r="64" fill="#fff8d8"/>`;
    [[1180, 150, .9], [2050, 230, 1.1], [-120, 110, .75], [2620, 120, .8]].forEach(([x, y, k]) => s += cloud(x, y, k));
    // three hazy hill bands (atmospheric perspective: lighter and bluer with distance)
    s += hill('M-400 600 C0 480 500 520 900 560 C1300 500 1800 470 2800 560 L2800 1300 L-400 1300Z', '#bcd8b6');
    [[1700, 600, .55], [1780, 590, .5], [1860, 605, .6], [2250, 575, .5], [2330, 585, .55]].forEach(([x, y, k]) => s += `<g opacity=".75">${pine(x, y, k, '#8db59a')}</g>`);
    s += hill('M-400 660 C100 590 600 620 1000 650 C1450 610 1900 590 2800 650 L2800 1300 L-400 1300Z', '#a9cfa0');
    [[-260, 690, .75], [-90, 670, .62], [560, 680, .6], [700, 690, .7], [2150, 670, .65], [2420, 690, .75], [2600, 680, .6]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#7fae6c', '#93bf80', '#abd096'], '#86705a', i + 31));
    s += hill('M-400 720 C200 680 800 700 1300 712 C1800 696 2300 690 2800 716 L2800 1300 L-400 1300Z', '#98c48a');
    return s;
  };
  function lodgeDome(cx, base, w, h) {
    const hw = w / 2, top = base - h;
    const d = `M${cx - hw} ${base} C${cx - hw - 6} ${f1(base - h * .62)} ${f1(cx - hw * .62)} ${top} ${cx} ${top} C${f1(cx + hw * .62)} ${top} ${cx + hw + 6} ${f1(base - h * .62)} ${cx + hw} ${base} Z`;
    const r = R(404);
    const cols = ['#a87a4c', '#bb8c5a', '#956a42', '#c99c66', '#b0824f'];
    let s = `<defs><clipPath id="s2LgDomeC"><path d="${d}"/></clipPath>${lg('s2LgDomeSh', [[0, '#fff2cc', .32], [.42, '#fff2cc', 0], [.62, '#2a1608', 0], [1, '#2a1608', .38]], 1, 1)}</defs>`;
    // sticks poking out of the silhouette (behind)
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * (.06 + .88 * i / 15) + (r() - .5) * .1, px = cx - hw * Math.cos(a) * .97, py = base - h * Math.sin(a) * .97;
      const da = a + (r() - .5) * .9, L = 34 + r() * 46;
      s += stick(px, py, px - Math.cos(da) * L, py - Math.sin(da) * L, cols[i % 5], 8);
    }
    s += `<path d="${d}" fill="#83603e" stroke="${OUT}" stroke-width="6"/><g clip-path="url(#s2LgDomeC)">`;
    for (let y = base - 10, row = 0; y > top - 10; y -= 29, row++) {
      const v = clamp((base - y) / h, 0, 1), rowHw = hw * Math.sqrt(Math.max(0, 1 - v * v)) + 40;
      let x = cx - rowHw - r() * 70;
      while (x < cx + rowHw) {
        const len = 80 + r() * 90, mx = x + len / 2, u = clamp((mx - cx) / hw, -.94, .94);
        const ang = clamp(Math.atan(h * u / (hw * Math.sqrt(1 - u * u))) * .5, -.62, .62) + (r() - .5) * .2;
        const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, w = 9 + r() * 5;
        s += stick(mx - dx, y - dy, mx + dx, y + dy, cols[Math.floor(r() * 5)], w, '#5e3d22');
        x += len * (.72 + r() * .2);
      }
    }
    // mud daubs
    for (let i = 0; i < 16; i++) { const a = r() * Math.PI, rr = r() * .85, x = cx - Math.cos(a) * hw * rr, y = base - Math.sin(a) * h * rr * .95; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(16 + r() * 22)}" ry="${f1(7 + r() * 8)}" fill="#6a4628" opacity=".75"/>`; }
    s += `<path d="${d}" fill="url(#s2LgDomeSh)"/></g><path d="${d}" fill="none" stroke="${OUT}" stroke-width="6"/>`;
    return s;
  }
  function toolRack() {
    // a lean-to tool wall: posts, shingle roof, backboard, painted tool outlines
    let s = '';
    s += `<rect x="272" y="430" width="26" height="380" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/><rect x="822" y="430" width="26" height="380" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect x="290" y="452" width="540" height="310" fill="#c9955e" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 1; i < 6; i++) s += `<path d="M292 ${452 + i * 52} H828" stroke="#ad7a46" stroke-width="3"/>`;
    s += `<path d="M300 470 H820" stroke="#e0b07a" stroke-width="4" opacity=".6"/>`;
    // shingles
    s += `<path d="M240 452 L880 452 L860 404 L260 404Z" fill="#8a4a2e" stroke="${OUT}" stroke-width="5"/>`;
    for (let i = 0; i < 16; i++) s += `<path d="M${262 + i * 38} 408 V448" stroke="#6e3a22" stroke-width="3"/>`;
    s += `<path d="M262 414 H858" stroke="#a85e3a" stroke-width="5"/>`;
    s += sign(560, 485, 360, 40, 'MEASURE TWICE · CUT ONCE', { size: 22, bg: '#f6e7c4', rx: 6 });
    // the tools (each also painted as a silhouette on the board, so the wall says "everything has its place")
    const tools = [];
    tools.push(`<path d="M380 532 L516 548 L516 572 L380 606Z" fill="#cfd8dc" stroke="${OUT}" stroke-width="3.5"/><path d="M384 604 ${Array.from({ length: 11 }, (_, i) => `L${390 + i * 12} ${f1(604 - i * 3.1 + (i % 2 ? 5 : 0))}`).join(' ')}" stroke="${OUT}" stroke-width="2" fill="none"/><path d="M332 528 Q326 570 340 612 L388 606 L384 532Z" fill="#b0743e" stroke="${OUT}" stroke-width="3.5"/><ellipse cx="355" cy="570" rx="10" ry="18" fill="#c9955e" stroke="${OUT}" stroke-width="3"/>`);
    tools.push(`<rect x="555" y="526" width="13" height="112" rx="5" fill="#d9a066" stroke="${OUT}" stroke-width="3.5"/><path d="M536 514 H586 V532 H536Z M536 514 Q526 520 528 534" fill="#7d868c" stroke="${OUT}" stroke-width="3.5"/>`);
    tools.push(`<rect x="616" y="540" width="13" height="100" rx="5" fill="#d9a066" stroke="${OUT}" stroke-width="3.5"/><rect x="594" y="508" width="58" height="36" rx="8" fill="#b0743e" stroke="${OUT}" stroke-width="3.5"/><path d="M606 510 V542 M640 510 V542" stroke="#8a5a30" stroke-width="3"/>`);
    [[690, 38], [726, 48], [762, 58]].forEach(([x, bl]) => tools.push(`<rect x="${x - 8}" y="512" width="16" height="48" rx="6" fill="#d9a066" stroke="${OUT}" stroke-width="3.5"/><rect x="${x - 8}" y="556" width="16" height="8" fill="#c9961e" stroke="${OUT}" stroke-width="2.5"/><path d="M${x - 5} 564 H${x + 5} V${564 + bl} L${x} ${568 + bl} L${x - 5} ${564 + bl}Z" fill="#a4acb0" stroke="${OUT}" stroke-width="3"/>`));
    tools.push(`<path d="M318 650 H336 V732 H430 V750 H318Z" fill="#d4dade" stroke="${OUT}" stroke-width="3.5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M318 ${662 + i * 12} h8 M${348 + i * 14} 750 v-7" stroke="${OUT}" stroke-width="2"/>`).join('')}`);
    tools.push(`<path d="M462 664 L520 744 L534 734 L476 654Z M520 744 L578 664 L592 674 L534 754Z" fill="#f2c23a" stroke="${OUT}" stroke-width="3.5"/>${[0, 1, 2, 3].map(i => `<path d="M${472 + i * 12} ${670 + i * 17} l6 -4 M${548 + i * 12} ${730 - i * 17} l6 4" stroke="${OUT}" stroke-width="2"/>`).join('')}`);
    tools.push(`<path d="M628 660 Q618 700 634 744 M652 660 Q662 700 646 744" stroke="${OUT}" stroke-width="12" fill="none"/><path d="M628 660 Q618 700 634 744 M652 660 Q662 700 646 744" stroke="#c43b3b" stroke-width="6" fill="none"/><circle cx="640" cy="664" r="7" fill="#7d868c" stroke="${OUT}" stroke-width="3"/><path d="M634 664 L630 648 M646 664 L650 648" stroke="#7d868c" stroke-width="8"/>`);
    tools.push(`<path d="M708 664 V708 Q708 724 724 724 H756 Q772 724 772 708 V690" stroke="${OUT}" stroke-width="11" fill="none"/><path d="M708 664 V708 Q708 724 724 724 H756 Q772 724 772 708 V690" stroke="#9aa2a8" stroke-width="5" fill="none"/><rect x="700" y="652" width="16" height="16" rx="4" fill="#b0743e" stroke="${OUT}" stroke-width="3"/><circle cx="740" cy="724" r="9" fill="#b0743e" stroke="${OUT}" stroke-width="3"/><path d="M772 690 V746" stroke="${OUT}" stroke-width="4"/>`);
    s += `<style>.s2sil *{fill:#a2703e!important;stroke:#a2703e!important;stroke-width:13px!important}</style><g class="s2sil" opacity=".85">${tools.join('')}</g>${tools.join('')}`;
    // pegs
    [[356, 524], [561, 512], [622, 504], [690, 508], [726, 508], [762, 508], [327, 646], [527, 650], [640, 652], [708, 650]].forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="4.5" fill="#6e4426"/>`);
    return s;
  }
  function plankStack(x, y) {
    // measured planks, stacked with spacers; chalk ticks on each end ("measure twice")
    let s = '';
    const r = R(77);
    for (let i = 0; i < 7; i++) {
      const by = y - 14 - i * 31, off = (r() - .5) * 26, w = 440 - (i % 3) * 18;
      const x0 = x - w / 2 + off, x1 = x0 + w;
      s += `<rect x="${f1(x0)}" y="${by - 26}" width="${w}" height="26" rx="3" fill="${['#d9a86c', '#cf9c60', '#e2b47c'][i % 3]}" stroke="${OUT}" stroke-width="3.5"/>`;
      s += `<path d="M${f1(x0 + 20)} ${by - 18} q${f1(w * .25)} -4 ${f1(w * .5)} 0 t${f1(w * .4)} 0" stroke="#b07a44" stroke-width="2" fill="none" opacity=".7"/>`;
      s += `<rect x="${f1(x1 - 30)}" y="${by - 26}" width="30" height="26" rx="3" fill="#ecc48e" stroke="${OUT}" stroke-width="3"/><path d="M${f1(x1 - 15)} ${by - 13} m-7 0 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0 M${f1(x1 - 15)} ${by - 13} m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0" stroke="#b07a44" stroke-width="1.6" fill="none"/>`;
      s += `<path d="M${f1(x0 + 40)} ${by - 21} l5 12 M${f1(x0 + 52)} ${by - 21} l5 12" stroke="#fbf6ea" stroke-width="2.5" opacity=".9"/>`;
      if (i < 6) [x - 150, x, x + 150].forEach(sx => s += `<rect x="${f1(sx - 9)}" y="${by - 31}" width="18" height="6" fill="#8a5a30" stroke="${OUT}" stroke-width="1.5"/>`);
    }
    // tape measure on top
    s += `<g transform="translate(${x + 60} ${y - 14 - 7 * 31 + 4})"><circle cx="0" cy="-18" r="18" fill="#f2c23a" stroke="${OUT}" stroke-width="3.5"/><circle cx="0" cy="-18" r="6" fill="#7d868c" stroke="${OUT}" stroke-width="2"/><path d="M14 -6 H70 V0 H14Z" fill="#ffe680" stroke="${OUT}" stroke-width="2.5"/></g>`;
    return s;
  }
  SETS.lodgeMid = () => {
    let s = `<defs>${lgU('s2LgWater', [[0, '#b8e0e4'], [.12, '#8fcad8'], [.45, '#6cb0c4'], [1, '#4f94aa']], 0, 742, 0, 1300)}</defs>`;
    // far shore of the pond
    s += `<path d="M-400 728 C100 716 600 724 1000 730 C1500 722 2100 714 2800 724 L2800 760 L-400 760Z" fill="#8fbd7c"/>`;
    const rb = R(91);
    for (let i = 0; i < 26; i++) { const x = -380 + i * 124 + rb() * 40, rr = 22 + rb() * 24; s += `<ellipse cx="${f1(x)}" cy="${f1(735 - rr * .3)}" rx="${f1(rr * 1.5)}" ry="${f1(rr)}" fill="${i % 2 ? '#7aae6a' : '#86b874'}"/>`; }
    // water
    s += `<rect x="-400" y="742" width="3200" height="560" fill="url(#s2LgWater)"/>`;
    s += `<path d="M-400 744 H2800" stroke="#e6f6f4" stroke-width="5" opacity=".8"/>`;
    for (let i = 0; i < 18; i++) { const x = -380 + (i * 397) % 3150, y = 760 + (i * 53) % 110, w = 60 + (i % 4) * 40; s += `<path d="M${x} ${y} h${w}" stroke="#e8f8fa" stroke-width="3" opacity=".55"/>`; }
    for (let i = 0; i < 12; i++) { const x = 1760 + (i * 263) % 1000, y = 930 + (i * 71) % 330, w = 80 + (i % 3) * 50; s += `<path d="M${x} ${y} h${w}" stroke="#d8f0f4" stroke-width="4" opacity=".45"/>`; }
    // lodge reflection
    s += `<path d="M930 846 C960 900 1100 930 1250 930 C1400 930 1540 900 1570 846Z" fill="#4f7f8a" opacity=".45"/>`;
    [[1010, 870, 160], [1160, 890, 220], [1330, 878, 180], [1240, 908, 140]].forEach(([x, y, w]) => s += `<path d="M${x} ${y} h${w}" stroke="#b8e0e4" stroke-width="4" opacity=".7"/>`);
    // lily pads
    [[180, 790, 1], [420, 820, .8], [1780, 800, 1.1], [2080, 780, .8], [2380, 830, 1], [2620, 795, .9], [760, 778, .7], [2050, 1000, 1.5], [2400, 1110, 1.8], [1920, 1180, 1.7], [2650, 960, 1.4]].forEach(([x, y, k], i) => {
      s += `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 L36 -4 A38 12 0 1 1 30 8Z" fill="#6fae48" stroke="${OUT}" stroke-width="3"/><path d="M0 0 L-24 -4 M0 0 L-10 8" stroke="#4f8a30" stroke-width="2"/>${i % 3 === 0 ? `<g transform="translate(-6 -6)">${[0, 1, 2, 3, 4].map(j => `<path transform="rotate(${-60 + j * 30})" d="M0 0 Q-7 -12 0 -20 Q7 -12 0 0Z" fill="#f7b8c8" stroke="${OUT}" stroke-width="2"/>`).join('')}<circle r="4" fill="#f2c23a"/></g>` : ''}</g>`;
    });
    // the lodge
    s += lodgeDome(1250, 846, 720, 420);
    // little round window with a flower box
    s += `<circle cx="1430" cy="650" r="44" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/><circle cx="1430" cy="650" r="32" fill="#ffe9a8" stroke="${OUT}" stroke-width="3.5"/><path d="M1398 650 H1462 M1430 618 V682" stroke="${OUT}" stroke-width="3"/><path d="M1410 636 l10 -8" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    s += `<rect x="1390" y="688" width="80" height="18" rx="4" fill="#a8743e" stroke="${OUT}" stroke-width="3"/>${flower(1404, 684, 6, '#f07c7c')}${flower(1430, 682, 6, '#ffd36a')}${flower(1456, 684, 6, '#b58ae0')}`;
    // chimney: stacked river stones
    s += `<path d="M1388 488 L1394 400 L1436 400 L1442 492Z" fill="#9a9284" stroke="${OUT}" stroke-width="4"/>`;
    [[1404, 474], [1428, 468], [1398, 448], [1422, 442], [1406, 422], [1430, 418]].forEach(([x, y], i) => s += `<ellipse cx="${x}" cy="${y}" rx="13" ry="9" fill="${i % 2 ? '#b2aa9a' : '#a39b8b'}" stroke="#6e675c" stroke-width="2"/>`);
    s += `<rect x="1386" y="392" width="56" height="14" rx="5" fill="#8a8274" stroke="${OUT}" stroke-width="4"/>`;
    // round door with a stick wreath
    const dx = 1180, dy = 752;
    const rw = R(5);
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; if (Math.sin(a) > .82) continue; s += stick(dx + Math.cos(a) * 80, dy + Math.sin(a) * 80, dx + Math.cos(a + .32) * 96, dy + Math.sin(a + .32) * 96, ['#9a6c40', '#b08050', '#87603a'][i % 3], 9 + rw() * 3); }
    s += `<circle cx="${dx}" cy="${dy}" r="78" fill="#5a3a22" stroke="${OUT}" stroke-width="5"/><defs><clipPath id="s2LgDoor"><circle cx="${dx}" cy="${dy}" r="70"/></clipPath></defs><g clip-path="url(#s2LgDoor)"><rect x="${dx - 72}" y="${dy - 72}" width="144" height="144" fill="#b47a42"/>${[-42, -14, 14, 42].map(o => `<path d="M${dx + o} ${dy - 72} V${dy + 72}" stroke="#8a5a30" stroke-width="4"/>`).join('')}<path d="M${dx - 72} ${dy - 34} H${dx + 72} M${dx - 72} ${dy + 34} H${dx + 72}" stroke="#5d646a" stroke-width="9"/><path d="M${dx - 60} ${dy - 50} q40 -20 80 -8" stroke="#e0aa70" stroke-width="6" fill="none" opacity=".7"/></g>`;
    s += `<circle cx="${dx}" cy="${dy}" r="70" fill="none" stroke="${OUT}" stroke-width="4"/><circle cx="${dx + 40}" cy="${dy + 4}" r="11" fill="none" stroke="#c9961e" stroke-width="5"/><circle cx="${dx + 40}" cy="${dy - 7}" r="5" fill="#c9961e" stroke="${OUT}" stroke-width="2"/>`;
    // water lip along the lodge base
    s += `<path d="M900 848 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#e8f8fa" stroke-width="4" fill="none" opacity=".85"/>`;
    // plank dock from the bank to the door
    for (let i = 0; i < 5; i++) { const y = 836 + i * 11, hw = 70 + i * 6; s += `<rect x="${dx - hw}" y="${y}" width="${hw * 2}" height="12" rx="3" fill="${i % 2 ? '#c49058' : '#b88450'}" stroke="${OUT}" stroke-width="3"/>`; }
    s += `<rect x="${dx - 104}" y="830" width="16" height="66" rx="4" fill="#8a5a34" stroke="${OUT}" stroke-width="3"/><rect x="${dx + 88}" y="830" width="16" height="66" rx="4" fill="#8a5a34" stroke="${OUT}" stroke-width="3"/>`;
    // reeds along the water (behind the bank edge)
    s += reeds(930, 884, 7, 3, 150) + reeds(1360, 884, 5, 4, 130) + reeds(1620, 892, 6, 5, 160) + reeds(2560, 880, 6, 6, 150) + reeds(-160, 880, 6, 7, 150);
    // near bank
    const bank = 'M-400 880 C0 868 500 886 900 878 C1200 872 1440 874 1560 886 C1680 900 1720 960 1740 1040 C1756 1110 1790 1200 1840 1320 L-400 1320Z';
    s += `<path d="${bank}" fill="#7a5a3a" stroke="${OUT}" stroke-width="4" transform="translate(10 8)"/><path d="${bank}" fill="#86b862" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M-400 892 C0 882 500 898 900 890 C1200 884 1420 886 1530 896" stroke="#a6cf7c" stroke-width="6" fill="none" opacity=".7"/>`;
    s += reeds(1700, 1000, 6, 8, 170) + reeds(1790, 1180, 7, 9, 200);
    // packed-earth work area + sawdust
    s += `<ellipse cx="450" cy="944" rx="560" ry="58" fill="#c9a26a" opacity=".55"/><ellipse cx="450" cy="944" rx="470" ry="40" fill="#d8b47c" opacity=".5"/>`;
    // workbench, tool wall, plank stack
    s += toolRack();
    s += plankStack(0, 905);
    s += `<path d="M800 905 Q840 866 880 905Z" fill="#f0d496" stroke="#c9a35a" stroke-width="3"/>`;
    s += `<rect x="286" y="822" width="36" height="88" fill="#8a5a30" stroke="${OUT}" stroke-width="4"/><rect x="808" y="822" width="36" height="88" fill="#8a5a30" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect x="300" y="866" width="530" height="14" fill="#9a6838" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<rect x="360" y="846" width="120" height="20" rx="3" fill="#d9a86c" stroke="${OUT}" stroke-width="3"/><rect x="380" y="828" width="90" height="18" rx="3" fill="#cf9c60" stroke="${OUT}" stroke-width="3"/>`;
    s += `<rect x="262" y="800" width="606" height="26" fill="#8a5a30" stroke="${OUT}" stroke-width="4"/><rect x="246" y="770" width="640" height="34" rx="6" fill="#b47a42" stroke="${OUT}" stroke-width="5"/><path d="M258 780 H874" stroke="#dca468" stroke-width="5" opacity=".75"/><path d="M300 794 q120 -4 240 0 t240 0" stroke="#8a5a30" stroke-width="2.5" fill="none" opacity=".6"/>`;
    // vise
    s += `<rect x="846" y="742" width="40" height="34" rx="4" fill="#7d868c" stroke="${OUT}" stroke-width="4"/><rect x="884" y="748" width="24" height="24" rx="4" fill="#9aa2a8" stroke="${OUT}" stroke-width="3.5"/><path d="M908 760 H940 M940 744 V776" stroke="${OUT}" stroke-width="9"/><path d="M908 760 H940 M940 744 V776" stroke="#c0c8cc" stroke-width="4"/>`;
    // bench top: plane + shavings, tape, the EMPTY nail box (Barnaby needs nails)
    s += `<g transform="translate(400 770)"><path d="M-56 0 L-50 -26 L46 -26 L56 0Z" fill="#c98f5a" stroke="${OUT}" stroke-width="4"/><path d="M-10 -26 L-4 -46 L12 -46 L8 -26Z" fill="#7d868c" stroke="${OUT}" stroke-width="3"/><circle cx="32" cy="-34" r="10" fill="#b0743e" stroke="${OUT}" stroke-width="3"/></g>`;
    s += shavings(500, 762, 4, 9, 46);
    s += `<g transform="translate(592 770)"><circle cx="0" cy="-16" r="16" fill="#f2c23a" stroke="${OUT}" stroke-width="3.5"/><circle cx="0" cy="-16" r="5" fill="#7d868c" stroke="${OUT}" stroke-width="2"/></g>`;
    s += `<g transform="translate(715 771)"><path d="M-52 0 V-46 H52 V0Z" fill="#d9a86c" stroke="${OUT}" stroke-width="4"/><path d="M-52 -46 L-40 -60 H64 L52 -46Z" fill="#3a2a1a" stroke="${OUT}" stroke-width="3.5"/><path d="M52 0 V-46 L64 -60 V-14Z" fill="#b8844c" stroke="${OUT}" stroke-width="3.5"/>${label(0, -15, 'NAILS', 22, '#4a2a14', { max: 90, ls: 1 })}</g>`;
    // sawdust under the bench
    s += shavings(560, 918, 12, 12, 250);
    // log pile on the bank (right)
    [[-370, 905], [-300, 905], [-230, 905], [-335, 845], [-265, 845], [-300, 785]].forEach(([x, y]) => s += `<g transform="translate(${x} ${y})"><circle r="33" fill="#9a6838" stroke="${OUT}" stroke-width="4"/><circle r="25" fill="#e2b47c" stroke="#b07a44" stroke-width="2"/><circle r="15" fill="none" stroke="#c99a62" stroke-width="2"/><circle r="6" fill="none" stroke="#c99a62" stroke-width="2"/></g>`);
    // mushrooms by the lodge path
    s += `<g transform="translate(1500 912)"><path d="M-7 0 V-22 H7 V0Z" fill="#f4ead8" stroke="${OUT}" stroke-width="3"/><path d="M-26 -20 Q0 -52 26 -20Z" fill="#d9553a" stroke="${OUT}" stroke-width="3"/><circle cx="-8" cy="-30" r="4" fill="#fff"/></g>`;
    // grass tufts + flowers on the bank
    for (let i = 0; i < 12; i++) { const x = -360 + i * 180 + (i % 3) * 22; if (x > 150 && x < 900) continue; s += tuft(x, 930 + (i % 4) * 34, 1.2, i % 2 ? '#5f9a3c' : '#6fae48'); }
    [[1100, 960, '#f4f0ff'], [1400, 990, '#ffd36a'], [-200, 980, '#ffffff'], [960, 1040, '#f07c9c']].forEach(([x, y, c]) => s += flowerS(x, y, 1.2, c));
    return s;
  };
  SETS.lodgeFront = () => {
    let s = '';
    s += reeds(-20, 1140, 9, 41, 300) + reeds(2060, 1170, 8, 42, 300);
    for (let i = 0; i < 9; i++) s += tuft(-300 + i * 205 + (i % 3) * 30, 1096 + (i % 2) * 22, 1.6, i % 2 ? '#5f9a3c' : '#6fae48');
    s += flowerS(420, 1092, 1.5, '#f07c7c') + flowerS(1500, 1100, 1.5, '#ffd36a');
    return s;
  };
  SETS.lodgeLive = (t, o = {}) => {
    let s = '';
    // water shimmer (skips the lodge's footprint above the waterline)
    for (let i = 0; i < 22; i++) {
      const y = i < 14 ? 754 + (i * 37) % 118 : 900 + (i * 89) % 360, bx = i < 14 ? -300 + (i * 211) % 3000 : 1800 + (i * 157) % 900;
      if (y < 846 && bx > 860 && bx < 1640) continue;
      if (i < 14 && y > 868 && bx > 1500) continue;
      if (i < 14 && bx > -280 && bx < 900 && y > 770) continue;   // behind the plank stack / under the bench
      const a = clamp(.15 + .55 * Math.sin(t * 1.9 + i * 1.7)); if (a < .05) continue;
      s += `<path d="M${f1(bx + Math.sin(t * .7 + i) * 22)} ${y} h${36 + (i % 4) * 16}" stroke="#f6fdff" stroke-width="3.5" opacity="${f2(a)}"/>`;
    }
    // ripple rings by the reeds and pads
    [[1880, 1060, 0], [2080, 800, 1.1], [2300, 900, 2.2], [2520, 1180, 1.6]].forEach(([x, y, ph]) => { const p = ((t + ph) / 3.3) % 1; s += `<ellipse cx="${x}" cy="${y}" rx="${f1(12 + p * 60)}" ry="${f1(3 + p * 12)}" fill="none" stroke="#eaf8fa" stroke-width="3" opacity="${f2((1 - p) * .8)}"/>`; });
    // chimney smoke
    for (let i = 0; i < 3; i++) { const p = (t * .32 + i / 3) % 1, r = 12 + p * 24, x = 1414 + p * 50 + Math.sin(t * 1.3 + i) * 8, y = 384 - p * 190; s += `<g fill="#f6f2ea" opacity="${f2((1 - p) * .55 * clamp(p * 6))}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/><circle cx="${f1(x - r * .7)}" cy="${f1(y + r * .35)}" r="${f1(r * .68)}"/><circle cx="${f1(x + r * .7)}" cy="${f1(y + r * .4)}" r="${f1(r * .6)}"/></g>`; }
    // dragonfly: darts and hovers over the reeds
    const dx = 1560 + Math.sin(t * .37) * 360 + noise(t * .8, 5) * 70, dy = 760 + Math.sin(t * .61) * 60 + noise(t * 1.1, 9) * 24;
    const fx = Math.cos(t * .37) >= 0 ? 1 : -1, wf = Math.floor(t * 30) % 2;
    s += `<g transform="translate(${f1(dx)} ${f1(dy)}) scale(${fx} 1)">`;
    s += `<g opacity=".8">${[[-4, -1], [6, -1]].map(([wx, k]) => `<ellipse cx="${wx}" cy="${wf ? -12 : -9}" rx="7" ry="${wf ? 18 : 15}" transform="rotate(${wf ? -62 : -78} ${wx} 0)" fill="#eaf8ff" stroke="#5a8aa0" stroke-width="1.8"/><ellipse cx="${wx}" cy="${wf ? -12 : -9}" rx="6" ry="${wf ? 15 : 13}" transform="rotate(${wf ? 62 : 78} ${wx} 0) scale(-1 1)" fill="#eaf8ff" stroke="#5a8aa0" stroke-width="1.8"/>`).join('')}</g>`;
    s += `<path d="M-30 0 L6 0" stroke="${OUT}" stroke-width="7"/><path d="M-30 0 L6 0" stroke="#2fa3b8" stroke-width="3.5"/><circle cx="10" cy="0" r="6" fill="#2f7fa0" stroke="${OUT}" stroke-width="2.5"/><circle cx="12" cy="-2" r="2" fill="#fff"/></g>`;
    return s;
  };

  // ═══════════════════════ 2. ANT HILL WORKS ═══════════════════════
  const MOUND = { cx: 1090, base: 880 };
  const moundPath = `M128 880 C350 430 794 130 1090 105 C1386 130 1830 430 2052 880Z`;
  // left/right x of the mound outline at height y
  const moundSpan = (() => {
    const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = 1 - u; pts.push([a * a * a * 128 + 3 * a * a * u * 350 + 3 * a * u * u * 794 + u * u * u * 1090, a * a * a * 880 + 3 * a * a * u * 430 + 3 * a * u * u * 130 + u * u * u * 105]); }
    return y => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if ((y0 - y) * (y1 - y) <= 0) { const xl = lerp(x0, x1, (y - y0) / ((y1 - y0) || 1)); return [xl, 2 * MOUND.cx - xl]; } } return [MOUND.cx, MOUND.cx]; };
  })();
  SETS.antBack = () => {
    let s = `<defs>${lg('s2AnSky', [[0, '#8fcbe8'], [.55, '#d2ebe6'], [1, '#fbe4b4']])}${rg('s2AnSun', [[0, '#fffbe0'], [.3, '#fff0b0', .8], [1, '#ffe08a', 0]])}</defs>`;
    s += `<rect x="-400" y="-200" width="3200" height="1500" fill="url(#s2AnSky)"/>`;
    s += `<circle cx="2050" cy="170" r="250" fill="url(#s2AnSun)"/><circle cx="2050" cy="170" r="58" fill="#fff8d8"/>`;
    [[200, 160, 1], [1500, 110, .8], [2500, 220, 1.1], [-250, 260, .8], [850, 240, .6]].forEach(([x, y, k]) => s += cloud(x, y, k));
    s += hill('M-400 640 C200 540 700 580 1100 610 C1500 560 2100 540 2800 620 L2800 1300 L-400 1300Z', '#b6d6ae');
    [[-150, 660, .7], [40, 640, .6], [2200, 650, .7], [2420, 630, .6], [2620, 650, .7]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#80ae6c', '#94c080', '#acd296'], '#86705a', i + 51));
    s += hill('M-400 720 C200 660 800 690 1200 700 C1700 680 2200 660 2800 710 L2800 1300 L-400 1300Z', '#9fc98f');
    return s;
  };
  SETS.antMid = () => {
    let s = `<defs><clipPath id="s2AnMC"><path d="${moundPath}"/></clipPath>${lg('s2AnMSh', [[0, '#f6d6a0', .45], [.4, '#f6d6a0', 0], [.6, '#5a3416', 0], [1, '#5a3416', .35]], 1, 0)}</defs>`;
    // ground
    s += `<path d="M-400 806 C300 792 1000 800 1600 796 C2200 790 2600 800 2800 806 L2800 1300 L-400 1300Z" fill="#93c06a" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M-400 818 C300 806 1000 812 1600 808 C2200 802 2600 812 2800 818" stroke="#aed283" stroke-width="6" fill="none" opacity=".7"/>`;
    // ── the mound
    s += `<path d="${moundPath}" fill="#c8945e" stroke="${OUT}" stroke-width="6"/><g clip-path="url(#s2AnMC)">`;
    const r = R(61);
    for (let i = 0; i < 70; i++) { const y = 140 + r() * 730, [xl, xr] = moundSpan(y); const x = lerp(xl + 20, xr - 60, r()); s += `<path d="M${f1(x)} ${f1(y)} q20 -10 40 0" stroke="#a87444" stroke-width="5" fill="none" opacity=".8"/>`; }
    for (let i = 0; i < 40; i++) { const y = 160 + r() * 700, [xl, xr] = moundSpan(y); s += `<circle cx="${f1(lerp(xl + 20, xr - 20, r()))}" cy="${f1(y)}" r="${f1(3 + r() * 4)}" fill="#e0b47e"/>`; }
    // terraces (each bows like the front of a ring around a cone) with tiny doorways
    const levels = [[300, 22], [440, 26], [580, 30], [720, 34]];
    const doorsAt = [];
    levels.forEach(([yL, bow], li) => {
      const [xl, xr] = moundSpan(yL + 10), hw = (xr - xl) / 2;
      const yAt = x => yL + bow * (1 - Math.pow((x - MOUND.cx) / hw, 2));
      let d = ''; for (let k = 0; k <= 24; k++) { const x = lerp(xl + 14, xr - 14, k / 24); d += `${k ? 'L' : 'M'}${f1(x)} ${f1(yAt(x))} `; }
      s += `<path d="${d}" stroke="#8a5a34" stroke-width="20" fill="none"/><path d="${d}" stroke="#e4bf8a" stroke-width="13" fill="none"/>`;
      for (let x = xl + 104 + (li % 2) * 36; x < xr - 96; x += 96 + (li * 13) % 24) {
        if (li >= 2 && x > 780 && x < 1400) continue;            // sign + main entrance
        if (li === 0 && x > 1380) continue;                       // gears
        if (li === 1 && x > 1470 && x < 1660) continue;
        doorsAt.push([x, yAt(x) - 6, (doorsAt.length * 7) % 5]);
      }
    });
    doorsAt.forEach(([x, y, kind]) => {
      if (kind === 2) { s += `<circle cx="${f1(x)}" cy="${f1(y - 26)}" r="17" fill="#ffe08a" stroke="${OUT}" stroke-width="4"/><path d="M${f1(x - 17)} ${f1(y - 26)} H${f1(x + 17)}" stroke="${OUT}" stroke-width="3"/>`; return; }
      const w = kind === 4 ? 46 : 38, h = kind === 4 ? 58 : 52;
      s += `<path d="M${f1(x - w / 2 - 6)} ${f1(y)} V${f1(y - h + w / 2)} A${w / 2 + 6} ${w / 2 + 6} 0 0 1 ${f1(x + w / 2 + 6)} ${f1(y - h + w / 2)} V${f1(y)}Z" fill="#9a6838" stroke="${OUT}" stroke-width="3.5"/>`;
      s += `<path d="M${f1(x - w / 2)} ${f1(y)} V${f1(y - h + w / 2)} A${w / 2} ${w / 2} 0 0 1 ${f1(x + w / 2)} ${f1(y - h + w / 2)} V${f1(y)}Z" fill="#3f2414"/><path d="M${f1(x - w / 2 + 5)} ${f1(y)} V${f1(y - h * .45)} H${f1(x + w / 2 - 5)} V${f1(y)}Z" fill="#ffcf72" opacity=".85"/>`;
      if (kind === 1) s += `<path d="M${f1(x - w / 2 - 6)} ${f1(y - h + 14)} h-10 v6" stroke="${OUT}" stroke-width="3" fill="none"/><circle cx="${f1(x - w / 2 - 16)}" cy="${f1(y - h + 26)}" r="6" fill="#ffe08a" stroke="${OUT}" stroke-width="2.5"/>`;   // tiny porch lamp
    });
    // ramps between the terraces
    [[560, 734, 470, 598], [1640, 732, 1730, 594], [610, 594, 700, 452], [1580, 452, 1500, 314], [760, 456, 840, 318]].forEach(([x1, y1, x2, y2]) => s += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#8a5a34" stroke-width="16"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="#e4bf8a" stroke-width="10"/>`);
    s += `<path d="${moundPath}" fill="url(#s2AnMSh)"/></g><path d="${moundPath}" fill="none" stroke="${OUT}" stroke-width="6"/>`;
    // flag on top
    s += `<path d="M1090 108 V20" stroke="${OUT}" stroke-width="8"/><path d="M1090 108 V20" stroke="#9a6838" stroke-width="4"/><path d="M1092 22 L1160 38 L1092 56Z" fill="#e8604a" stroke="${OUT}" stroke-width="3.5"/>`;
    // gear mounts (gears themselves are live)
    s += `<path d="M1480 330 L1430 410 M1480 330 L1530 410 M1576 404 L1556 460" stroke="${OUT}" stroke-width="13"/><path d="M1480 330 L1430 410 M1480 330 L1530 410 M1576 404 L1556 460" stroke="#9a6838" stroke-width="7"/>`;
    // main entrance: a timbered arch
    s += `<path d="M970 880 V730 A120 92 0 0 1 1210 730 V880Z" fill="#9a6838" stroke="${OUT}" stroke-width="5"/>`;
    s += `<path d="M992 880 V738 A98 76 0 0 1 1188 738 V880Z" fill="#2e1a0e"/><ellipse cx="1090" cy="842" rx="70" ry="40" fill="#ffc860" opacity=".35"/><ellipse cx="1090" cy="850" rx="40" ry="22" fill="#ffd98a" opacity=".5"/>`;
    s += `<rect x="972" y="660" width="26" height="222" rx="5" fill="#a8743e" stroke="${OUT}" stroke-width="4"/><rect x="1182" y="660" width="26" height="222" rx="5" fill="#a8743e" stroke="${OUT}" stroke-width="4"/><rect x="952" y="642" width="276" height="28" rx="6" fill="#b47a42" stroke="${OUT}" stroke-width="5"/>`;
    [[978, 676], [1202, 676]].forEach(([x, y]) => s += `<path d="M${x} ${y - 6} V${y + 10}" stroke="${OUT}" stroke-width="3"/><g transform="translate(${x} ${y + 26})"><circle r="26" fill="url(#gGlow)" opacity=".7"/><path d="M-9 -12 H9 L11 8 Q0 14 -11 8Z" fill="#ffe08a" stroke="${OUT}" stroke-width="2.5"/><path d="M-7 -12 L-4 -18 H4 L7 -12" fill="#7a5434" stroke="${OUT}" stroke-width="2.5"/></g>`);
    s += sign(1090, 585, 500, 84, 'ANT HILL WORKS', { size: 46, bg: '#f6e7c4' });
    s += `<path d="M900 627 V642 M1280 627 V642" stroke="${OUT}" stroke-width="6"/>`;
    // ── scaffold (left flank)
    const sc = (x, y0, y1) => `<rect x="${x - 7}" y="${y1}" width="14" height="${y0 - y1}" fill="#b07a44" stroke="${OUT}" stroke-width="3.5"/>`;
    s += sc(220, 884, 380) + sc(360, 884, 380) + sc(500, 884, 520);
    [[560, 214, 366], [720, 214, 506], [400, 214, 366]].forEach(([y, x0, x1]) => s += `<rect x="${x0 - 10}" y="${y - 12}" width="${x1 - x0 + 20}" height="14" rx="3" fill="#d9a86c" stroke="${OUT}" stroke-width="3.5"/>`);
    s += `<path d="M226 700 L354 576 M226 576 L354 700 M366 860 L494 736 M226 540 L354 416" stroke="#9a6838" stroke-width="6"/>`;
    const ladder = (x, y0, y1) => { let g = `<path d="M${x - 16} ${y0} L${x - 12} ${y1} M${x + 16} ${y0} L${x + 12} ${y1}" stroke="${OUT}" stroke-width="9"/><path d="M${x - 16} ${y0} L${x - 12} ${y1} M${x + 16} ${y0} L${x + 12} ${y1}" stroke="#c98f5a" stroke-width="5"/>`; for (let y = y0 - 18; y > y1 + 6; y -= 24) g += `<path d="M${x - 15} ${y} H${x + 15}" stroke="${OUT}" stroke-width="7"/><path d="M${x - 15} ${y} H${x + 15}" stroke="#e2b47c" stroke-width="3"/>`; return g; };
    s += ladder(430, 884, 712) + ladder(290, 712, 552) + ladder(250, 552, 392);
    s += `<g transform="translate(320 386)"><path d="M-20 0 L-16 -30 H16 L20 0Z" fill="#8a9aa2" stroke="${OUT}" stroke-width="3.5"/><path d="M-16 -30 Q0 -52 16 -30" stroke="${OUT}" stroke-width="3" fill="none"/></g>`;
    // ── small scaffold (right flank)
    s += sc(1690, 884, 560) + sc(1810, 884, 690);
    [[700, 1676, 1824], [570, 1676, 1704]].forEach(([y, x0, x1]) => s += `<rect x="${x0 - 10}" y="${y - 12}" width="${x1 - x0 + 20}" height="14" rx="3" fill="#d9a86c" stroke="${OUT}" stroke-width="3.5"/>`);
    s += ladder(1750, 884, 700);
    // ── pulley crane (rope + hanging crate are live)
    s += `<rect x="1880" y="836" width="140" height="48" rx="6" fill="#a39b8b" stroke="${OUT}" stroke-width="4"/><path d="M1900 850 h40 M1960 866 h40" stroke="#7e776a" stroke-width="3"/>`;
    s += `<path d="M1930 840 V196 M1982 840 V196" stroke="${OUT}" stroke-width="16"/><path d="M1930 840 V196 M1982 840 V196" stroke="#b07a44" stroke-width="10"/>`;
    for (let y = 820; y > 220; y -= 86) s += `<path d="M1932 ${y} L1980 ${y - 86} M1980 ${y} L1932 ${y - 86}" stroke="#8a5a30" stroke-width="5"/>`;
    s += `<path d="M1938 420 L1700 254" stroke="${OUT}" stroke-width="14"/><path d="M1938 420 L1700 254" stroke="#b07a44" stroke-width="8"/>`;
    s += `<path d="M2090 236 L1560 252" stroke="${OUT}" stroke-width="24"/><path d="M2090 236 L1560 252" stroke="#c08a52" stroke-width="16"/><path d="M2088 230 L1566 246" stroke="#e2b47c" stroke-width="4" opacity=".7"/>`;
    s += `<path d="M1956 196 L1956 150 M1956 150 L1570 244 M1956 150 L2084 232" stroke="#d9c08a" stroke-width="3"/><path d="M1936 196 L1956 140 L1976 196Z" fill="#9a6838" stroke="${OUT}" stroke-width="3.5"/>`;
    s += crate(2088, 300, 64, 52, '', { col: '#8f887a' }) + `<path d="M2088 248 V240" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M1956 800 V262 L1576 268" stroke="#d9c08a" stroke-width="3" fill="none"/><circle cx="1956" cy="250" r="12" fill="#9aa0a6" stroke="${OUT}" stroke-width="3"/>`;
    s += `<g transform="translate(1956 800)"><rect x="-34" y="-26" width="68" height="52" rx="10" fill="#9a6838" stroke="${OUT}" stroke-width="4"/><circle r="20" fill="#c08a52" stroke="${OUT}" stroke-width="3.5"/><path d="M-20 -6 H20 M-20 6 H20" stroke="#d9c08a" stroke-width="3"/><path d="M20 0 L46 -22 L56 -14" stroke="${OUT}" stroke-width="7" fill="none"/></g>`;
    s += `<circle cx="1572" cy="268" r="20" fill="#9aa0a6" stroke="${OUT}" stroke-width="4"/><circle cx="1572" cy="268" r="6" fill="#6a7076" stroke="${OUT}" stroke-width="2"/>`;
    // ── crates labelled NAILS + barrel
    s += crate(1745, 886, 110, 84, 'NAILS') + crate(1855, 886, 100, 78, 'NAILS', { rot: 2 }) + crate(1790, 803, 96, 72, 'NAILS', { rot: -3 });
    s += crate(100, 886, 120, 88, 'NAILS', { rot: -2 }) + crate(96, 798, 90, 66, '', { rot: 4 });
    s += `<g transform="translate(-60 886)"><path d="M-40 0 Q-50 -50 -40 -100 H40 Q50 -50 40 0Z" fill="#a8743e" stroke="${OUT}" stroke-width="4"/><path d="M-46 -30 H46 M-46 -72 H46" stroke="#5d646a" stroke-width="6"/></g>`;
    // ── the marching path: a clear packed-earth band, running into the entrance
    s += `<path d="M-400 888 C300 884 900 890 1090 888 C1300 886 2000 890 2800 888 L2800 934 C2000 938 1300 932 1090 934 C900 936 300 930 -400 934Z" fill="#e6cf9f" stroke="#b8945e" stroke-width="3"/>`;
    s += `<path d="M1000 888 L1016 868 H1164 L1180 888Z" fill="#e6cf9f"/>`;
    for (let i = 0; i < 40; i++) { const x = -380 + i * 82 + (i * 37) % 30; s += `<ellipse cx="${x}" cy="${i % 2 ? 940 : 884}" rx="${7 + (i % 3) * 2}" ry="5" fill="#c9b08a" stroke="#9a8060" stroke-width="1.5"/>`; }
    for (let i = 0; i < 24; i++) s += `<circle cx="${-360 + i * 136}" cy="${908 + (i % 3) * 6}" r="2.2" fill="#c9ad7c"/>`;
    // ground detail in front of the path
    for (let i = 0; i < 16; i++) s += tuft(-340 + i * 200 + (i % 3) * 26, 975 + (i % 3) * 36, 1.15, i % 2 ? '#5f9a3c' : '#6fae48');
    [[640, 1010, '#ffd36a'], [1400, 990, '#f07c9c'], [2240, 1010, '#8fb7ff'], [160, 1000, '#ffffff']].forEach(([x, y, c]) => s += flowerS(x, y, 1.2, c));
    return s;
  };
  SETS.antFront = () => {
    let s = '';
    for (let i = 0; i < 15; i++) s += tuft(-300 + i * 205 + (i % 3) * 30, 1098 + (i % 2) * 20, 1.6, i % 2 ? '#5f9a3c' : '#6fae48');
    s += `<g transform="translate(1840 1118) rotate(-10)"><path d="M-110 0 C-60 -46 50 -50 116 -8 C50 34 -60 34 -110 0Z" fill="#d9a03a" stroke="${OUT}" stroke-width="4"/><path d="M-128 6 L-110 0 C-30 -8 40 -8 116 -8" stroke="#a8742a" stroke-width="4" fill="none"/><path d="M-50 -4 l-20 -20 M-10 -6 l-14 -24 M30 -7 l-10 -22 M-40 -4 l-16 18 M0 -6 l-10 20 M40 -7 l-6 18" stroke="#b8822e" stroke-width="3"/></g>`;
    s += `<ellipse cx="160" cy="1110" rx="60" ry="26" fill="#b7aa96" stroke="${OUT}" stroke-width="4"/><path d="M128 1100 q20 -10 40 -6" stroke="#ddd2c0" stroke-width="5" fill="none"/>`;
    return s;
  };
  SETS.antLive = (t, o = {}) => {
    let s = '';
    // gears (counter-rotating)
    const gear = (x, y, r, n, a) => { let g = `<g transform="translate(${x} ${y}) rotate(${f2(a)})"><circle r="${r}" fill="#9aa0a6" stroke="${OUT}" stroke-width="5"/>`; for (let i = 0; i < n; i++) g += `<rect transform="rotate(${f2(i * 360 / n)})" x="-9" y="${-r - 14}" width="18" height="18" fill="#9aa0a6" stroke="${OUT}" stroke-width="3"/>`; return g + `<circle r="${r - 6}" fill="#9aa0a6"/><circle r="${f1(r * .35)}" fill="#6a7076" stroke="${OUT}" stroke-width="3"/></g>`; };
    s += gear(1480, 330, 52, 10, t * 24) + gear(1576, 404, 34, 7, -t * 24 * 52 / 34 + 12);
    // crane rope + crate (pendulum from the jib-tip pulley)
    const a = Math.sin(t * 1.15) * 4.5 + Math.sin(t * .47) * 1.5, L = 290;
    s += `<g transform="translate(1572 288) rotate(${f2(a)})"><path d="M0 0 V${L}" stroke="${OUT}" stroke-width="6"/><path d="M0 0 V${L}" stroke="#d9c08a" stroke-width="3"/><path d="M0 ${L} q-12 6 -6 16" stroke="#6a7076" stroke-width="6" fill="none"/><path d="M-6 ${L + 16} L-44 ${L + 44} M-6 ${L + 16} L36 ${L + 44}" stroke="#d9c08a" stroke-width="3"/>${crate(-4, L + 118, 96, 74, 'NAILS')}</g>`;
    // dust puffs (entrance, scaffold, along the path)
    [[1090, 878, 0, 1.2], [360, 556, .7, .8], [640, 918, 1.5, 1], [1560, 916, 2.1, 1], [2300, 918, .4, .9]].forEach(([x, y, ph, k]) => {
      const p = ((t + ph) / 2.6) % 1; if (p > .7) return; const u = p / .7;
      for (let j = 0; j < 3; j++) s += `<circle cx="${f1(x + (j - 1) * 18 * k * (1 + u))}" cy="${f1(y - u * 26 * k - j % 2 * 6)}" r="${f1((8 + u * 14) * k)}" fill="#efe0bf" opacity="${f2((1 - u) * .7)}"/>`;
    });
    return s;
  };

  // ═══════════════════════ 3. FELIX'S FAST DEALS ═══════════════════════
  SETS.dealsBack = () => {
    let s = `<defs>${lg('s2DlSky', [[0, '#8fcbe8'], [.55, '#cfe8e6'], [1, '#fbe3b0']])}${rg('s2DlSun', [[0, '#fffbe0'], [.3, '#fff0b0', .8], [1, '#ffe08a', 0]])}</defs>`;
    s += `<rect x="-400" y="-200" width="3200" height="1500" fill="url(#s2DlSky)"/>`;
    s += `<circle cx="1640" cy="170" r="260" fill="url(#s2DlSun)"/><circle cx="1640" cy="170" r="60" fill="#fff8d8"/>`;
    [[300, 130, 1], [1000, 200, .8], [2300, 150, 1.1], [-300, 220, .9]].forEach(([x, y, k]) => s += cloud(x, y, k));
    s += hill('M-400 660 C0 520 500 560 900 610 C1300 560 1700 500 2800 640 L2800 1300 L-400 1300Z', '#a9cfa0');
    s += `<g opacity=".9"><path d="M288 720 C294 676 290 600 282 540 L318 540 C310 600 306 676 312 720Z" fill="#8a7a5a"/>${oakCanopy(300, 720, .2, ['#7fae78', '#93c08a', '#a9d29c'], 5)}</g>`;
    s += hill('M-400 730 C200 620 700 680 1100 700 C1500 660 2000 620 2800 700 L2800 1300 L-400 1300Z', '#8dbb7f');
    [[1900, 720, .8], [2060, 740, .7], [-160, 740, .8], [2400, 730, .9]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#6fa45a', '#86b86c', '#a3cd86'], '#7a5f44', i + 61));
    s += `<g opacity=".85">${cottage(1240, 760, .55, '#efd9b0', '#7a8a4a', '#9a4a4a')}${cottage(2280, 770, .6, '#e6d0a8', '#9a5a7a', '#4f7a9a')}</g>`;
    s += `<rect x="-400" y="-200" width="3200" height="1500" fill="#e2f0ea" opacity=".14"/>`;
    return s;
  };
  // the giant price tag + the single ball of string, both hanging from one hook (local origin = the hook)
  function tagAndString(o = {}) {
    const text = o.text || '???', sw = o.sw || 0, sw2 = o.sw2 || 0;
    let s = '';
    // the ball of string on its line (passes behind the tag and dangles below it)
    s += `<g transform="rotate(${f2(sw2)})"><path d="M0 0 V378" stroke="${OUT}" stroke-width="5"/><path d="M0 0 V378" stroke="#f0e2c0" stroke-width="2.5"/><g transform="translate(0 420)"><circle r="42" fill="#e9d6aa" stroke="${OUT}" stroke-width="4.5"/><path d="M-34 -20 Q0 -4 36 -18 M-40 0 Q0 18 40 2 M-30 24 Q0 36 30 22 M-14 -38 Q10 0 -6 40 M14 -40 Q32 0 18 38" stroke="#b8975e" stroke-width="3" fill="none"/><path d="M-20 -26 q10 -8 22 -6" stroke="#fff6dc" stroke-width="5" fill="none"/><path d="M34 22 C58 36 52 66 38 80" stroke="${OUT}" stroke-width="5" fill="none"/><path d="M34 22 C58 36 52 66 38 80" stroke="#f0e2c0" stroke-width="2.5" fill="none"/></g></g>`;
    // the GIANT tag, tied to the same hook by a red loop
    s += `<g transform="rotate(${f2(sw)})"><path d="M0 2 C-12 14 -10 30 0 40 C10 30 12 14 0 2" stroke="#c43b3b" stroke-width="4" fill="none"/><g transform="translate(0 40)">`;
    s += `<path d="M-112 64 L-46 -6 H46 L112 64 V318 Q112 332 98 332 H-98 Q-112 332 -112 318Z" fill="#f8e6b8" stroke="${OUT}" stroke-width="6"/>`;
    s += `<path d="M-98 70 L-40 8 H40 L98 70 V318 H-98Z" fill="none" stroke="#d8b878" stroke-width="3"/><circle cx="0" cy="22" r="11" fill="#c8b48a" stroke="${OUT}" stroke-width="4"/>`;
    s += label(0, 108, 'PRICE:', 36, '#7a4a2a', { font: 'Nunito', ls: 3 }) + label(0, 240, text, 118, '#c43b3b', { max: 196 }) + `<path d="M-70 274 q35 -14 70 0 t70 0" stroke="#c43b3b" stroke-width="5" fill="none"/>`;
    s += `</g></g>`;
    return s;
  }
  SETS.dealsTag = (t, o = {}) => { const k = o.swing === undefined ? 3 : o.swing; return `<g transform="translate(1650 306)">${tagAndString({ text: o.text, sw: Math.sin(t * 1.3) * k, sw2: Math.sin(t * 1.3 + .6) * k * 1.2 })}</g>`; };
  const DEAL_BULBS_OFF = [3, 9, 16, 27, 36];     // missing bulbs (dark sockets)
  const DEAL_BULBS_FLICK = [12, 31];             // sputtering bulbs (drawn by dealsLive)
  const dealBulb = i => { const top = i < 24, u = (top ? i : i - 24) / 23; return [1000 - 430 + u * 860, top ? 98 : 182]; };
  SETS.dealsMid = (o = {}) => {
    let s = '';
    // cobbles
    s += `<path d="M-400 800 L2800 800 L2800 1400 L-400 1400Z" fill="#dcc7a0"/>` + stones(-400, 812, 2800, 1300, 17, 10);
    // rickety fence behind, with posters
    const r = R(33);
    for (let x = -400; x < 2800; x += 64) {
      if ((x > 120 && x < 190) || (x > 2310 && x < 2380)) continue;     // missing boards
      const h = 220 + r() * 40, rot = (r() - .5) * 4, c = ['#b08a5a', '#a07a4a', '#c49a66', '#a8825a'][Math.floor(r() * 4)];
      s += `<g transform="rotate(${f2(rot)} ${x + 30} 820)"><path d="M${x} 820 V${f1(820 - h)} L${x + 30} ${f1(820 - h - 16)} L${x + 60} ${f1(820 - h)} V820Z" fill="${c}" stroke="${OUT}" stroke-width="3.5"/><circle cx="${x + 30}" cy="${f1(820 - h + 30)}" r="3" fill="#5a4030"/><circle cx="${x + 30}" cy="800" r="3" fill="#5a4030"/></g>`;
    }
    s += `<path d="M-400 700 H2800 M-400 790 H2800" stroke="#7a5434" stroke-width="12" opacity=".9"/>`;
    const poster = (x, y, w, h, rot, bg, lines) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w / 2} ${-h / 2} H${w / 2} L${w / 2 - 6} ${h / 2} L${-w / 2 + 10} ${h / 2 - 4}Z" fill="${bg}" stroke="${OUT}" stroke-width="3.5"/>${lines.map(([tx, sz, col, dy]) => label(0, dy, tx, sz, col, { max: w - 20 })).join('')}<circle cx="0" cy="${-h / 2 + 8}" r="4" fill="#9aa0a6" stroke="${OUT}" stroke-width="1.5"/></g>`;
    s += poster(-160, 690, 170, 120, -6, '#ffe066', [['SALE!', 48, '#c43b3b', 14]]) + poster(140, 660, 150, 110, 5, '#fff2dc', [['WOW!', 44, '#6b4bc5', 12]]);
    s += poster(1880, 650, 200, 120, -4, '#ffd0e0', [['BARGAINS', 34, '#a8306a', 0], ['GALORE', 30, '#6b3a8a', 38]]) + poster(2460, 660, 150, 110, 7, '#e6f4ff', [['DEALS!', 38, '#2a6aa8', 12]]) + poster(2720, 684, 170, 110, -3, '#ffe066', [['50% OFF*', 32, '#c43b3b', 10]]);
    // junk outside the stall (left): barrel of canes + umbrellas, crate of odd shoes with a horn
    s += `<g transform="translate(430 900)"><path d="M-44 0 Q-54 -56 -44 -112 H44 Q54 -56 44 0Z" fill="#a8743e" stroke="${OUT}" stroke-width="4"/><path d="M-50 -34 H50 M-50 -80 H50" stroke="#5d646a" stroke-width="6"/><path d="M-20 -110 L-34 -230 M10 -110 L20 -210 M24 -110 L44 -190" stroke="${OUT}" stroke-width="10"/><path d="M-20 -110 L-34 -230 M10 -110 L20 -210" stroke="#7a4a2a" stroke-width="5"/><path d="M-34 -230 q-12 -16 4 -24" stroke="#7a4a2a" stroke-width="6" fill="none"/><path d="M24 -110 L44 -190" stroke="#3a6aa8" stroke-width="5"/><path d="M44 -190 L18 -150 L64 -168Z" fill="#4f8ad0" stroke="${OUT}" stroke-width="3"/></g>`;
    s += crate(290, 902, 130, 70, '', { rot: -3 }) + `<g transform="translate(290 832)"><path d="M-44 0 q4 -22 26 -20 l8 20Z" fill="#7a4a2a" stroke="${OUT}" stroke-width="3"/><path d="M0 0 q2 -18 22 -18 q16 0 20 18Z" fill="#c43b3b" stroke="${OUT}" stroke-width="3"/><path d="M20 -16 L46 -84 L84 -96 L70 -60Z" fill="#c9961e" stroke="${OUT}" stroke-width="3.5"/><path d="M8 -6 L26 -48" stroke="#a8742a" stroke-width="6"/></g>`;
    // ── the stall
    s += `<rect x="600" y="296" width="800" height="420" fill="#4a2766" stroke="${OUT}" stroke-width="4"/>`;
    [[700, 360, 90, 60], [1150, 520, 120, 50], [900, 640, 70, 40]].forEach(([x, y, w, h]) => s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#5b3280" opacity=".9"/>`);
    for (let i = 0; i < 8; i++) { const sx = 640 + (i * 97) % 720, sy = 330 + (i * 61) % 120; s += `<path transform="translate(${sx} ${sy}) scale(${.6 + (i % 3) * .2})" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#ffe066" opacity="${i % 3 ? .55 : .25}"/>`; }
    const shelf = y => `<rect x="612" y="${y}" width="776" height="16" rx="3" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/><path d="M640 ${y + 16} l12 22 M1360 ${y + 16} l-12 22" stroke="#6e4426" stroke-width="7"/>`;
    s += shelf(470) + shelf(612);
    // junk on the top shelf
    s += `<g transform="translate(680 470)"><path d="M-30 0 V-60 Q-30 -72 -16 -72 H6 V-30 Q24 -30 34 -14 Q40 0 30 0Z" fill="#6b4a2e" stroke="${OUT}" stroke-width="3.5"/><path d="M-26 -56 H2 M-26 -44 H2" stroke="#d9c08a" stroke-width="2.5"/><path d="M30 0 Q40 -4 40 -10" stroke="${OUT}" stroke-width="3" fill="none"/></g>`;
    s += `<g transform="translate(790 470)"><ellipse cx="0" cy="-4" rx="34" ry="7" fill="#e8f0f4" stroke="${OUT}" stroke-width="3"/><path d="M-22 -8 Q-24 -40 -22 -44 H22 Q24 -40 22 -8Z" fill="#f4f4f0" stroke="${OUT}" stroke-width="3.5"/><path d="M22 -36 Q38 -36 36 -22 Q34 -12 22 -14" stroke="${OUT}" stroke-width="4" fill="none"/><path d="M-6 -44 L0 -30 L-8 -20 L-2 -10" stroke="${OUT}" stroke-width="2.5" fill="none"/><path d="M-22 -30 H22" stroke="#4f9ad0" stroke-width="5"/></g>`;
    s += `<g transform="translate(890 470)"><path d="M-28 0 Q-34 -30 -6 -30 Q-14 -50 4 -58 Q24 -60 22 -40 Q20 -32 14 -30 Q34 -26 30 0Z" fill="#ffe066" stroke="${OUT}" stroke-width="3.5"/><path d="M20 -44 L36 -40 L20 -36Z" fill="#f29a3a" stroke="${OUT}" stroke-width="2"/><circle cx="10" cy="-46" r="3" fill="${OUT}"/></g>`;
    s += `<g transform="translate(1000 470)"><rect x="-20" y="-10" width="40" height="10" fill="#8a5a34" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-42" r="32" fill="#f6efe0" stroke="${OUT}" stroke-width="4.5"/><path d="M0 -70 V-64 M0 -20 V-14 M-28 -42 H-22 M22 -42 H28" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-42" r="3" fill="${OUT}"/><path d="M-12 -62 L10 -24" stroke="${OUT}" stroke-width="1.8" opacity=".6"/></g>`;
    s += `<g transform="translate(1104 470)"><path d="M-24 0 V-54 L24 -58 V0Z" fill="#b7bec2" stroke="${OUT}" stroke-width="3.5"/><path d="M-24 -40 Q-10 -30 0 -44 Q10 -36 24 -42" stroke="${OUT}" stroke-width="3" fill="none"/><path d="M-24 -24 H24" stroke="#c43b3b" stroke-width="10"/></g>`;
    s += `<g transform="translate(1210 470)"><path d="M-36 0 L-22 -64 H22 L36 0Z" fill="#e8b0c0" stroke="${OUT}" stroke-width="3.5"/><path d="M-30 -20 H30" stroke="#c97a92" stroke-width="3"/><path d="M-6 -64 L6 -40" stroke="${OUT}" stroke-width="2" opacity=".5"/><path d="M0 0 V-6" stroke="${OUT}" stroke-width="3"/></g>`;
    s += `<g transform="translate(1314 470)"><path d="M-20 0 V-40 H20 V0Z" fill="#cfe6ee" fill-opacity=".6" stroke="${OUT}" stroke-width="3"/><path d="M-8 -36 Q-14 -60 -6 -78 M4 -36 Q12 -56 4 -70 Q-2 -76 8 -84 M12 -36 L22 -66" stroke="#9aa2a8" stroke-width="5" fill="none"/></g>`;
    // second shelf: roller skate, broken umbrella, chipped vase + wilted flower, flat ball, mismatched plates, single sock
    s += `<g transform="translate(700 612)"><path d="M-34 -14 V-58 Q-34 -66 -24 -66 H0 V-34 Q20 -34 30 -26 V-14Z" fill="#f07c9c" stroke="${OUT}" stroke-width="3.5"/><circle cx="-20" cy="-6" r="8" fill="#5d646a" stroke="${OUT}" stroke-width="3"/><path d="M14 -10 l10 10" stroke="${OUT}" stroke-width="3"/></g>`;
    s += `<g transform="translate(830 612) rotate(-8)"><path d="M-70 -10 L50 -10" stroke="${OUT}" stroke-width="5"/><path d="M-70 -10 q-10 0 -10 -10" stroke="${OUT}" stroke-width="5" fill="none"/><path d="M50 -10 L10 -40 L40 -50 L60 -30 L72 -44 L76 -12Z" fill="#7458b0" stroke="${OUT}" stroke-width="3.5"/></g>`;
    s += `<g transform="translate(960 612)"><path d="M-16 0 Q-30 -30 -14 -50 L-10 -62 H10 L14 -50 Q30 -30 16 0Z" fill="#4f9a9a" stroke="${OUT}" stroke-width="3.5"/><path d="M10 -62 L6 -54 L12 -50" stroke="${OUT}" stroke-width="2" fill="#dcc7a0"/><path d="M0 -62 Q4 -86 22 -90" stroke="#6f8a3c" stroke-width="3" fill="none"/><path d="M22 -90 q8 4 4 14 q-8 -2 -4 -14z" fill="#c9a0b8" stroke="${OUT}" stroke-width="2"/></g>`;
    s += `<g transform="translate(1070 612)"><path d="M-34 0 Q-38 -26 -10 -30 Q20 -34 34 -18 Q40 0 30 0Z" fill="#e8604a" stroke="${OUT}" stroke-width="3.5"/><path d="M-20 -20 q16 -8 36 -2" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/></g>`;
    s += `<g transform="translate(1180 612)">${[0, 1, 2, 3].map(i => `<ellipse cx="${(i % 2) * 6 - 3}" cy="${-6 - i * 9}" rx="${34 - i * 3}" ry="6" fill="${['#f4f4f0', '#9ac6e0', '#f2d27a', '#e8b0c0'][i]}" stroke="${OUT}" stroke-width="3"/>`).join('')}</g>`;
    s += `<g transform="translate(1300 612)"><path d="M-14 -70 H14 V-26 Q30 -24 32 -10 Q30 0 14 0 H-10 Q-14 0 -14 -6Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3.5"/><path d="M-14 -56 H14 M-14 -44 H14" stroke="#f4f4f0" stroke-width="5"/></g>`;
    // posts (the right one leans a little)
    s += `<rect x="572" y="232" width="24" height="670" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/><g transform="rotate(1.4 1416 900)"><rect x="1404" y="232" width="24" height="670" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/></g>`;
    // counter: purple, chipped, one board nailed over a hole, cart-style bulbs
    s += `<path d="M560 712 H1440 V904 H560Z" fill="#6b3a8a" stroke="${OUT}" stroke-width="5"/><path d="M566 738 H1434 M566 876 H1434" stroke="#f2c23a" stroke-width="6"/>`;
    [[640, 760, 60, 40], [1260, 820, 80, 36], [1000, 846, 50, 26]].forEach(([x, y, w, h]) => s += `<path d="M${x} ${y} l${w * .4} -6 l${w * .6} 8 l-6 ${h} l${-w * .7} 4Z" fill="#b0743e" stroke="#5a3415" stroke-width="2.5"/>`);
    s += `<g transform="rotate(-5 900 800)"><rect x="830" y="784" width="150" height="26" rx="3" fill="#c98f5a" stroke="${OUT}" stroke-width="3.5"/><circle cx="842" cy="797" r="3.5" fill="#5d646a"/><circle cx="968" cy="797" r="3.5" fill="#5d646a"/></g>`;
    for (let i = 0; i < 8; i++) { const x = 620 + i * 108, off = i === 2 || i === 6; s += `<circle cx="${x}" cy="808" r="10" fill="${off ? '#5a5560' : ['#ff8ac0', '#ffe066', '#7fe0ff'][i % 3]}" stroke="${OUT}" stroke-width="2.5"/>`; }
    s += `<rect x="548" y="690" width="904" height="26" rx="5" fill="#9a6a3a" stroke="${OUT}" stroke-width="5"/><path d="M560 698 H1440" stroke="#c99a62" stroke-width="4" opacity=".7"/>`;
    // NO REFUNDS card on the counter front
    s += `<g transform="translate(1240 770) rotate(6)"><path d="M0 -26 V-34" stroke="${OUT}" stroke-width="3"/><rect x="-74" y="-24" width="148" height="48" rx="5" fill="#fff6dc" stroke="${OUT}" stroke-width="3.5"/>${label(0, 9, 'NO REFUNDS', 22, '#c43b3b', { font: 'Nunito', max: 128 })}</g>`;
    // awning: faded stripes, a patch, a torn scallop
    const n = 12, ax0 = 520, aw = 960 / n;
    for (let i = 0; i < n; i++) {
      const x0 = ax0 + i * aw, x1 = x0 + aw, c = ['#d9609a', '#f2d27a', '#7458b0'][i % 3];
      const torn = i === 8;
      s += `<path d="M${f1(x0 + 8)} 206 L${f1(x1 + 8)} 206 L${f1(x1)} 286 ${torn ? `L${f1(x1 - 14)} 300 L${f1(x1 - 26)} 286 L${f1(x0 + 26)} 302 L${f1(x0 + 10)} 290` : `Q${f1(x0 + aw / 2)} 306 ${f1(x0)} 286`}Z" fill="${c}" stroke="${OUT}" stroke-width="3.5"/>`;
    }
    s += `<g transform="translate(694 238) rotate(-6)"><rect x="-26" y="-22" width="52" height="44" fill="#9ac6a0" stroke="${OUT}" stroke-width="3"/><path d="M-26 -8 H26 M-26 8 H26 M-10 -22 V22 M8 -22 V22" stroke="#6a9a70" stroke-width="3"/><path d="M-24 -20 l4 4 M-12 -20 l4 4 M2 -20 l4 4 M16 -20 l4 4 M-24 20 l4 -4 M-10 20 l4 -4 M4 20 l4 -4 M18 20 l4 -4" stroke="${OUT}" stroke-width="1.8"/></g>`;
    s += `<path d="M512 206 L1494 206 L1484 180 L522 180Z" fill="#f2d27a" stroke="${OUT}" stroke-width="4"/>`;
    // marquee sign (crooked, with dark sockets where bulbs are missing)
    s += `<g transform="rotate(-1.6 1000 140)"><path d="M700 186 V206 M1300 186 V206" stroke="${OUT}" stroke-width="8"/><rect x="560" y="88" width="880" height="104" rx="18" fill="#3a1f5a" stroke="${OUT}" stroke-width="5"/>`;
    for (let i = 0; i < 48; i++) { const [bx, by] = dealBulb(i); const off = DEAL_BULBS_OFF.includes(i) || DEAL_BULBS_FLICK.includes(i); if (i === 40) continue; s += off ? `<circle cx="${f1(bx)}" cy="${by}" r="5" fill="#4a4550" stroke="#2a2030" stroke-width="1.5"/>` : `<circle cx="${f1(bx)}" cy="${by}" r="5.5" fill="#fff2a0"/>`; }
    const mq = "FELIX'S FAST DEALS", mqSize = f1(fitSize(mq.replace("'", '’'), 780, 58, 'Fraunces', 900, 1));
    s += `<text x="1000" y="161" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${mqSize}" letter-spacing="1" stroke="#a8306a" stroke-width="2.5" paint-order="stroke"><tspan fill="#f2d86a">FELIX’S</tspan> <tspan fill="#f78ab8">FAST DEALS</tspan></text></g>`;
    // TODAY ONLY placard in a bucket
    s += `<g transform="translate(520 900)"><path d="M-30 0 L-24 -46 H24 L30 0Z" fill="#8a9aa2" stroke="${OUT}" stroke-width="3.5"/><path d="M0 -46 V-150" stroke="#5a3d24" stroke-width="8"/><g transform="translate(0 -184) rotate(-8)"><rect x="-70" y="-40" width="140" height="80" rx="8" fill="#ffe066" stroke="${OUT}" stroke-width="4"/>${label(0, -6, 'TODAY', 24, '#c43b3b', { font: 'Nunito' })}${label(0, 24, 'ONLY!', 24, '#c43b3b', { font: 'Nunito' })}</g></g>`;
    // the arm, hook, giant price tag and the ball of string
    s += `<path d="M1420 292 H1712" stroke="${OUT}" stroke-width="20"/><path d="M1420 292 H1712" stroke="#9a6a3a" stroke-width="13"/><path d="M1426 372 L1520 296" stroke="${OUT}" stroke-width="12"/><path d="M1426 372 L1520 296" stroke="#8a5a34" stroke-width="6"/>`;
    if (o.tag !== false) s += `<g transform="translate(1650 306)">${tagAndString({ text: o.text, sw: -3, sw2: 1.5 })}</g>`;
    s += `<path d="M1650 296 V306" stroke="#6a7076" stroke-width="6"/><circle cx="1650" cy="306" r="5" fill="#6a7076" stroke="${OUT}" stroke-width="2"/>`;
    // a tired armchair with a sprung spring (right)
    s += `<g transform="translate(2180 900)"><path d="M-90 0 V-60 H90 V0Z" fill="#8a4a6a" stroke="${OUT}" stroke-width="4"/><path d="M-80 -60 V-150 Q0 -176 80 -150 V-60Z" fill="#a65a80" stroke="${OUT}" stroke-width="4"/><rect x="-112" y="-96" width="36" height="96" rx="14" fill="#8a4a6a" stroke="${OUT}" stroke-width="4"/><rect x="76" y="-96" width="36" height="96" rx="14" fill="#8a4a6a" stroke="${OUT}" stroke-width="4"/><path d="M-10 -64 q-10 -8 0 -14 q10 -6 0 -14 q-10 -6 0 -14 q10 -6 4 -14" stroke="#9aa0a6" stroke-width="4" fill="none"/><path d="M30 -120 l20 6 l-6 14Z" fill="#c9a0b8" stroke="${OUT}" stroke-width="2"/></g>`;
    return s;
  };
  SETS.dealsFront = () => {
    let s = '';
    for (let i = 0; i < 12; i++) s += tuft(-250 + i * 260 + (i % 3) * 40, 1094 + (i % 2) * 22, 1.5, i % 2 ? '#5f9a3c' : '#6fae48');
    s += `<g transform="translate(260 1110) rotate(12)"><path d="M-40 -20 L30 -30 L44 10 L-30 24Z" fill="#fff2dc" stroke="${OUT}" stroke-width="3.5"/><path d="M-24 -8 L20 -16 M-20 6 L28 -2" stroke="#c43b3b" stroke-width="4"/></g>`;
    return s;
  };
  SETS.dealsLive = (t) => {
    let s = '<g transform="rotate(-1.6 1000 140)">';
    DEAL_BULBS_FLICK.forEach((i, k) => { const on = noise(t * 9 + k * 31, 7 + k) > -.05; if (on) { const [bx, by] = dealBulb(i); s += `<circle cx="${f1(bx)}" cy="${by}" r="5.5" fill="#fff2a0"/><circle cx="${f1(bx)}" cy="${by}" r="13" fill="#fff2a0" opacity=".3"/>`; } });
    // the loose bulb dangling on its wire
    const [lx, ly] = dealBulb(40), a = Math.sin(t * 2.1) * 9;
    s += `<g transform="translate(${f1(lx)} ${ly}) rotate(${f2(a)})"><path d="M0 0 C6 16 -6 30 0 44" stroke="${OUT}" stroke-width="2.5" fill="none"/><path d="M-4 44 h8 v6 h-8z" fill="#9aa0a6" stroke="${OUT}" stroke-width="1.5"/><circle cx="0" cy="58" r="7" fill="${noise(t * 5, 3) > .25 ? '#fff2a0' : '#d8d2c0'}" stroke="${OUT}" stroke-width="2"/></g>`;
    return s + '</g>';
  };

  // ═══════════════════════ 4. BENNY'S WORKSHOP, NIGHT ═══════════════════════
  const WS = { lx: 1560, ly: 772, wx: 1480, wy: 400, wr: 150, floor: 900 };
  const QUILT = ['#c8644a', '#e8b85a', '#5f8fa8', '#7fae58', '#efe2c8', '#a8609a'];
  const FORT_FRONT = 'M760 596 C900 610 1260 610 1400 596 L1404 626 C1290 676 870 676 756 626Z';
  const FORT_L = 'M760 600 C740 700 716 800 688 904 L812 904 C800 820 790 720 800 640Z', FORT_R = 'M1400 600 C1420 700 1444 800 1472 904 L1348 904 C1360 820 1370 720 1360 640Z';
  const beanLeaf = (x, y, k, rot, col = '#6a9a40', vein = '#4a7a2a') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f2(k)})"><path d="M0 0 C-30 -10 -46 -46 -30 -70 C-18 -86 -4 -80 0 -66 C4 -80 18 -86 30 -70 C46 -46 30 -10 0 0Z" fill="${col}" stroke="${OUT}" stroke-width="4"/><path d="M0 -4 V-62" stroke="${vein}" stroke-width="3"/></g>`;
  const beanPod = (x, y, k, rot) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f2(k)})"><path d="M0 0 C8 20 10 60 2 100 C-2 112 -10 112 -10 100 C-6 60 -8 20 0 0Z" fill="#7fb04a" stroke="${OUT}" stroke-width="3.5"/><circle cx="0" cy="36" r="4" fill="#9cd858"/><circle cx="-2" cy="60" r="4" fill="#9cd858"/><circle cx="-4" cy="84" r="4" fill="#9cd858"/></g>`;
  // half-built Back Scratcher: green stick + carved wooden claw (claw optional)
  const scratcher = (x, y, len, rot, claw = true) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><rect x="0" y="-6" width="${len}" height="12" rx="6" fill="#6aa83a" stroke="${OUT}" stroke-width="3.5"/><path d="M8 -2 H${len - 10}" stroke="#9cd858" stroke-width="3"/>${claw ? `<g transform="translate(${len} 0)"><path d="M-4 -12 Q14 -16 22 -8 L34 -14 Q40 -10 34 -6 L24 -2 L36 2 Q40 6 34 9 L22 6 L30 14 Q32 20 26 18 L14 10 Q2 14 -4 10Z" fill="#c98f5a" stroke="${OUT}" stroke-width="3"/></g>` : `<path d="M${len} -6 l6 -4 M${len} 6 l6 4" stroke="${OUT}" stroke-width="2.5"/>`}</g>`;
  function wsRoom() {
    let s = `<defs>${lg('s2WsSky', [[0, '#162452'], [.6, '#243a78'], [1, '#34508e']])}${rg('s2WsShade', [[0, '#0a1438', 0], [.16, '#0a1438', .02], [.42, '#0a1438', .44], [1, '#0a1438', .7]], ` gradientUnits="userSpaceOnUse" cx="${WS.lx}" cy="${WS.ly}" r="1500"`)}${rg('s2WsWarm', [[0, '#ffc066', .42], [.35, '#ffa040', .16], [1, '#ff9030', 0]], ` gradientUnits="userSpaceOnUse" cx="${WS.lx}" cy="${WS.ly}" r="720"`)}${lg('s2WsMoon', [[0, '#c8d8ff', .3], [1, '#c8d8ff', 0]])}</defs>`;
    // back wall: horizontal woven slats behind vertical bean poles
    s += `<rect x="-400" y="-300" width="2800" height="1700" fill="#3a2a20"/>`;
    for (let y = -300, i = 0; y < 900; y += 52, i++) s += `<rect x="-400" y="${y + 3}" width="2800" height="46" rx="14" fill="${i % 2 ? '#a8784a' : '#9a6c40'}" stroke="#4a3020" stroke-width="3"/><path d="M-400 ${y + 14} H2400" stroke="#c4935e" stroke-width="4" opacity=".45"/>`;
    for (let x = -340, i = 0; x < 2400; x += 170, i++) {
      s += `<rect x="${x - 15}" y="-300" width="30" height="1200" fill="#8f9a52" stroke="${OUT}" stroke-width="4"/><path d="M${x - 6} -300 V900" stroke="#b6c46e" stroke-width="5" opacity=".6"/>`;
      for (let y = -260 + (i % 2) * 52; y < 880; y += 104) s += `<path d="M${x - 16} ${y} H${x + 16}" stroke="#6e7a3a" stroke-width="4"/><path d="M${x - 18} ${y + 18} L${x + 18} ${y + 30} M${x - 18} ${y + 30} L${x + 18} ${y + 18}" stroke="#d9c08a" stroke-width="3.5"/>`;
    }
    // vines snaking across the wall
    s += `<path d="M-400 120 C0 60 300 200 700 140 C1100 80 1300 220 1700 170 C2000 130 2200 200 2400 160" stroke="${OUT}" stroke-width="13" fill="none"/><path d="M-400 120 C0 60 300 200 700 140 C1100 80 1300 220 1700 170 C2000 130 2200 200 2400 160" stroke="#5a8a34" stroke-width="7" fill="none"/>`;
    [[60, 98, .7, -20], [380, 170, .65, 30], [880, 120, .7, -10], [1180, 150, .6, 40], [1860, 150, .7, -30], [2140, 170, .6, 20]].forEach(([x, y, k, r2]) => s += beanLeaf(x, y, k, r2));
    // blueprint pinned above the bench
    s += `<g transform="translate(330 330) rotate(-3)"><rect x="-170" y="-110" width="340" height="220" fill="#3f6fae" stroke="${OUT}" stroke-width="4"/><rect x="-158" y="-98" width="316" height="196" fill="none" stroke="#9cc4ee" stroke-width="2" stroke-dasharray="8 6"/>`;
    s += `<path d="M-120 50 L100 -40" stroke="#e8f2ff" stroke-width="5"/><path d="M100 -40 l18 -16 l6 8 l-10 8 l14 2 l-2 10 l-16 -4 l8 12 l-8 6 l-10 -14" stroke="#e8f2ff" stroke-width="3" fill="none"/><path d="M-120 70 H100 M-120 64 V76 M100 64 V76" stroke="#9cc4ee" stroke-width="2"/>`;
    s += `<text x="0" y="-60" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="34" fill="#e8f2ff">Bean-o-Matic v2</text><circle cx="0" cy="-104" r="7" fill="#e8604a" stroke="${OUT}" stroke-width="2.5"/></g>`;
    // little wall shelf with jars of bolts
    s += `<rect x="580" y="430" width="260" height="14" rx="3" fill="#8a5a34" stroke="${OUT}" stroke-width="3.5"/>`;
    [[610, '#9aa0a6'], [668, '#c9961e'], [726, '#b0743e'], [790, '#9aa0a6']].forEach(([x, c], i) => s += `<rect x="${x - 20}" y="${380 - i % 2 * 8}" width="40" height="${50 + i % 2 * 8}" rx="6" fill="#dff0f4" fill-opacity=".55" stroke="${OUT}" stroke-width="3"/><rect x="${x - 17}" y="404" width="34" height="24" rx="4" fill="${c}"/><rect x="${x - 22}" y="${372 - i % 2 * 8}" width="44" height="10" rx="3" fill="#b0643a" stroke="${OUT}" stroke-width="2.5"/>`);
    // round window: night sky, moon, stars, leaves outside; open shutters
    const { wx, wy, wr } = WS;
    s += `<rect x="${wx - wr - 118}" y="${wy - 110}" width="78" height="220" rx="10" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/><path d="M${wx - wr - 79} ${wy - 96} V${wy + 96}" stroke="#7a5434" stroke-width="3"/><path d="M${wx - wr - 79} ${wy - 10} m-10 0 c0 -14 20 -14 20 0 c0 10 -10 16 -10 16 c0 0 -10 -6 -10 -16z" fill="#4a3020"/>`;
    s += `<rect x="${wx + wr + 40}" y="${wy - 110}" width="78" height="220" rx="10" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/><path d="M${wx + wr + 79} ${wy - 96} V${wy + 96}" stroke="#7a5434" stroke-width="3"/><path d="M${wx + wr + 79} ${wy - 10} m-10 0 c0 -14 20 -14 20 0 c0 10 -10 16 -10 16 c0 0 -10 -6 -10 -16z" fill="#4a3020"/>`;
    s += `<circle cx="${wx}" cy="${wy}" r="${wr + 30}" fill="#8a5a34" stroke="${OUT}" stroke-width="6"/>`;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; s += `<path d="M${f1(wx + Math.cos(a) * (wr + 4))} ${f1(wy + Math.sin(a) * (wr + 4))} L${f1(wx + Math.cos(a) * (wr + 27))} ${f1(wy + Math.sin(a) * (wr + 27))}" stroke="#6e4426" stroke-width="3"/>`; }
    // workbench (left) — cluttered
    s += `<rect x="-160" y="664" width="40" height="240" fill="#7a4a2a" stroke="${OUT}" stroke-width="4"/><rect x="640" y="664" width="40" height="240" fill="#7a4a2a" stroke="${OUT}" stroke-width="4"/><rect x="-150" y="820" width="820" height="16" fill="#8a5a34" stroke="${OUT}" stroke-width="3.5"/>`;
    s += crate(60, 820, 120, 70, '', { col: '#b07a44' }) + crate(240, 820, 100, 56, '', { col: '#c49058' }) + `<g transform="translate(440 820)"><path d="M-40 0 V-50 H40 V0Z" fill="#9aa0a6" stroke="${OUT}" stroke-width="3.5"/><path d="M-30 -50 Q0 -70 30 -50" stroke="${OUT}" stroke-width="4" fill="none"/></g>`;
    s += `<rect x="-190" y="636" width="900" height="32" rx="6" fill="#a8743e" stroke="${OUT}" stroke-width="5"/><path d="M-178 646 H698" stroke="#d29a62" stroke-width="4" opacity=".7"/>`;
    // back scratchers: one leaning on the wall, a bundle in a jar, two on the bench (one missing its claw)
    s += scratcher(-60, 636, 300, -80) + `<g transform="translate(560 636)"><path d="M-30 0 V-60 H30 V0Z" fill="#dff0f4" fill-opacity=".55" stroke="${OUT}" stroke-width="3.5"/></g>` + scratcher(540, 600, 160, -100, false) + scratcher(568, 600, 170, -86) + scratcher(590, 600, 150, -74, false);
    s += scratcher(20, 626, 330, -4) + scratcher(250, 618, 200, 6, false) + `<g transform="translate(470 624) rotate(30)"><path d="M-4 -12 Q14 -16 22 -8 L34 -14 Q40 -10 34 -6 L24 -2 L36 2 Q40 6 34 9 L22 6 L30 14 Q32 20 26 18 L14 10 Q2 14 -4 10Z" fill="#c98f5a" stroke="${OUT}" stroke-width="3"/></g>`;
    // gear contraption, magnifier lamp (unlit), wind-up robot, screwdriver, spring, goggles
    s += `<g transform="translate(140 636)"><rect x="-40" y="-14" width="80" height="14" fill="#7a4a2a" stroke="${OUT}" stroke-width="3"/><path d="M-20 -14 V-60 M24 -14 V-46" stroke="${OUT}" stroke-width="5"/>${[[-20, -66, 22, 8], [24, -50, 15, 6]].map(([gx, gy, gr, n]) => `<g transform="translate(${gx} ${gy})"><circle r="${gr}" fill="#c9961e" stroke="${OUT}" stroke-width="3.5"/>${Array.from({ length: n }, (_, i) => `<rect transform="rotate(${i * 360 / n})" x="-4" y="${-gr - 7}" width="8" height="9" fill="#c9961e" stroke="${OUT}" stroke-width="2"/>`).join('')}<circle r="${f1(gr * .35)}" fill="#8a6a1e"/></g>`).join('')}</g>`;
    s += `<g transform="translate(-110 636)"><path d="M-30 0 H30 L20 -12 H-20Z" fill="#5d646a" stroke="${OUT}" stroke-width="3"/><path d="M0 -12 L20 -110 L80 -130" stroke="${OUT}" stroke-width="9" fill="none"/><path d="M0 -12 L20 -110 L80 -130" stroke="#8a9aa2" stroke-width="4" fill="none"/><circle cx="98" cy="-118" r="28" fill="#cfe6ee" fill-opacity=".5" stroke="${OUT}" stroke-width="5"/></g>`;
    s += `<g transform="translate(400 636)"><rect x="-22" y="-56" width="44" height="44" rx="6" fill="#9aa0a6" stroke="${OUT}" stroke-width="3.5"/><rect x="-16" y="-80" width="32" height="26" rx="5" fill="#b8c0c4" stroke="${OUT}" stroke-width="3"/><circle cx="-6" cy="-68" r="4" fill="#ffe066"/><circle cx="7" cy="-68" r="4" fill="#ffe066"/><path d="M0 -80 V-92" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-95" r="4" fill="#e8604a"/><rect x="-16" y="-12" width="10" height="12" fill="#5d646a"/><rect x="6" y="-12" width="10" height="12" fill="#5d646a"/><path d="M22 -34 h10 m0 -8 v16" stroke="#c9961e" stroke-width="4"/></g>`;
    s += `<g transform="translate(300 630) rotate(-12)"><rect x="-30" y="-6" width="40" height="12" rx="5" fill="#e8604a" stroke="${OUT}" stroke-width="3"/><path d="M10 0 H44" stroke="#9aa2a8" stroke-width="5"/></g><path d="M640 630 q-6 -8 0 -12 q6 -4 0 -12 q-6 -4 0 -12 q6 -4 0 -12" stroke="#9aa0a6" stroke-width="4" fill="none"/>`;
    s += `<g transform="translate(660 618)"><circle cx="-14" cy="0" r="12" fill="#cfe6ee" stroke="${OUT}" stroke-width="3.5"/><circle cx="14" cy="0" r="12" fill="#cfe6ee" stroke="${OUT}" stroke-width="3.5"/><path d="M-2 0 H2" stroke="${OUT}" stroke-width="3"/></g>`;
    // floor: planks + braided rug
    s += `<rect x="-400" y="${WS.floor - 20}" width="2800" height="900" fill="#8a5a30"/>`;
    for (let i = 0; i < 9; i++) { const y = WS.floor - 20 + i * 40 + i * i * 4; s += `<path d="M-400 ${y} H2400" stroke="#6e4426" stroke-width="4"/>`; for (let k = 0; k < 8; k++) { const x = -400 + ((k * 397 + i * 211) % 2800); s += `<path d="M${x} ${y} v${40 + i * 8}" stroke="#6e4426" stroke-width="3"/>`; } }
    s += `<path d="M-400 ${WS.floor - 20} H2400" stroke="${OUT}" stroke-width="5"/>`;
    [[440, 64, '#c8644a'], [400, 54, '#e8b85a'], [356, 45, '#6a8ac8'], [306, 36, '#c8644a'], [250, 27, '#e8b85a']].forEach(([rx, ry, c], i) => s += `<ellipse cx="1060" cy="960" rx="${rx}" ry="${ry}" fill="${c}" stroke="${i ? '#5a3a2a' : OUT}" stroke-width="${i ? 2.5 : 4}"/>`);
    // the blanket fort: a patchwork quilt over two chair backs
    s += wsFortBack();
    // jar lantern on a thread spool (candle body; the flame is live)
    s += `<g transform="translate(${WS.lx} ${WS.floor})"><path d="M-40 0 V-14 H40 V0Z M-30 -14 V-58 H30 V-14Z M-40 -58 V-72 H40 V-58Z" fill="#c98f5a" stroke="${OUT}" stroke-width="4"/><path d="M-30 -24 H30 M-30 -34 H30 M-30 -44 H30" stroke="#c8644a" stroke-width="5"/>`;
    s += `<rect x="-11" y="-118" width="22" height="46" rx="5" fill="#fff4dc" stroke="${OUT}" stroke-width="3.5"/><path d="M-11 -110 q4 10 0 18 M6 -114 q-3 8 2 14" stroke="#f0dcb0" stroke-width="3" fill="none"/><path d="M0 -118 V-126" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M-30 -72 V-160 Q-30 -170 -22 -172 H22 Q30 -170 30 -160 V-72Z" fill="#e8f6f8" fill-opacity=".22" stroke="${OUT}" stroke-width="3.5"/><rect x="-26" y="-182" width="52" height="12" rx="3" fill="#9aa0a6" stroke="${OUT}" stroke-width="3"/><path d="M-26 -176 Q0 -230 26 -176" stroke="${OUT}" stroke-width="3" fill="none"/><path d="M-22 -150 V-86" stroke="#fff" stroke-width="4" opacity=".45"/></g>`;
    // stuff on the floor: book stack, toolbox
    s += `<g transform="translate(1780 900)">${['#a83a3a', '#2f6b8f', '#c9961e', '#3f7a4a'].map((c, i) => `<rect x="${-70 + i * 5}" y="${-26 - i * 26}" width="${140 - i * 10}" height="26" rx="4" fill="${c}" stroke="${OUT}" stroke-width="3"/>`).join('')}</g>`;
    s += `<g transform="translate(2020 900)"><path d="M-80 0 V-70 H80 V0Z" fill="#c43b3b" stroke="${OUT}" stroke-width="4"/><path d="M-80 -50 H80" stroke="#8a2a2a" stroke-width="4"/><path d="M-30 -70 V-90 H30 V-70" stroke="${OUT}" stroke-width="7" fill="none"/></g>`;
    // arched ribs + vine mass framing the cramped room
    const frame = 'M-400 -300 L-400 1400 L-170 1400 C-200 900 -150 330 160 80 C440 -120 760 -170 1000 -170 C1240 -170 1560 -120 1840 80 C2150 330 2200 900 2170 1400 L2400 1400 L2400 -300Z';
    s += `<path d="${frame}" fill="#3e5a2a" stroke="${OUT}" stroke-width="6"/>`;
    s += `<path d="M-170 1400 C-200 900 -150 330 160 80 C440 -120 760 -170 1000 -170 C1240 -170 1560 -120 1840 80 C2150 330 2200 900 2170 1400" stroke="${OUT}" stroke-width="40" fill="none"/><path d="M-170 1400 C-200 900 -150 330 160 80 C440 -120 760 -170 1000 -170 C1240 -170 1560 -120 1840 80 C2150 330 2200 900 2170 1400" stroke="#8f9a52" stroke-width="30" fill="none"/><path d="M-182 1400 C-212 900 -162 330 150 70" stroke="#b6c46e" stroke-width="6" fill="none" opacity=".6"/>`;
    const r = R(808);
    for (let i = 0; i < 30; i++) {
      const u = i / 29, side = u < .5 ? -1 : 1, a = Math.PI * (1 - u);
      const x = 1000 + Math.cos(a) * (1150 + r() * 80), y = 620 - Math.sin(a) * (790 + r() * 60);
      s += beanLeaf(x, y, .9 + r() * .5, (u - .5) * 160 + (r() - .5) * 40, ['#5a8a34', '#6a9a40', '#4f7a2e'][i % 3], '#355a20');
    }
    [[420, -60, .9, 8], [700, -110, 1, -4], [1300, -110, 1, 6], [1560, -60, .9, -10], [560, -90, .8, 12], [1440, -90, .8, -6]].forEach(([x, y, k, rot]) => s += beanPod(x, y, k, rot));
    // night grade, warm candle pool, then luminous things on top (sky in the window, moon shaft)
    s += `<rect x="-400" y="-300" width="2800" height="1700" fill="#1c2a6a" opacity=".22"/><rect x="-400" y="-300" width="2800" height="1700" fill="url(#s2WsShade)"/><rect x="-400" y="-300" width="2800" height="1700" fill="url(#s2WsWarm)"/>`;
    s += `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="url(#s2WsSky)" stroke="${OUT}" stroke-width="5"/>`;
    s += `<path d="M${wx - wr} ${wy + 110} Q${wx - 60} ${wy + 70} ${wx + 30} ${wy + 100} T${wx + wr} ${wy + 90} V${wy + wr} H${wx - wr}Z" fill="#1d2e58"/>`;
    [[wx - 90, wy - 70, .9], [wx - 40, wy - 110, .6], [wx + 100, wy + 30, .7], [wx - 110, wy + 10, .5], [wx + 20, wy + 60, .55], [wx - 60, wy + 40, .7], [wx + 120, wy - 60, .45]].forEach(([x, y, k]) => s += star4(x, y, k));
    s += `<path d="M${wx + 72} ${wy - 92} A58 58 0 1 0 ${wx + 72} ${wy + 20} A46 46 0 1 1 ${wx + 72} ${wy - 92}Z" fill="#fff4c8" stroke="#e8d8a0" stroke-width="3"/>`;
    s += `<circle cx="${wx + 40}" cy="${wy - 36}" r="90" fill="#fff4c8" opacity=".08"/>`;
    s += beanLeaf(wx - 120, wy + 150, 1.1, 30, '#1e3a2a', '#14281c') + beanLeaf(wx - 150, wy + 70, .8, 70, '#1e3a2a', '#14281c') + beanLeaf(wx + 136, wy - 120, .8, -140, '#1e3a2a', '#14281c');
    s += `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="${OUT}" stroke-width="6"/><path d="M${wx - wr + 18} ${wy - 40} A${wr - 18} ${wr - 18} 0 0 1 ${wx - 30} ${wy - wr + 18}" stroke="#c8d8ff" stroke-width="5" fill="none" opacity=".45"/>`;
    // a faint moonlight patch on the floor
    s += `<path d="M${wx - 150} ${wy + 120} L${wx + 120} ${wy + 130} L${wx - 260} 1010 L${wx - 640} 1000Z" fill="url(#s2WsMoon)" opacity=".45"/><ellipse cx="${wx - 460}" cy="1000" rx="200" ry="24" fill="#b8c8ff" opacity=".1"/>`;
    s += wsSill();
    return s;
  }
  const wsSill = () => `<rect x="${WS.wx - 150}" y="548" width="300" height="26" rx="6" fill="#9a6a3a" stroke="${OUT}" stroke-width="5"/><path d="M${WS.wx - 140} 556 H${WS.wx + 140}" stroke="#c99a62" stroke-width="4" opacity=".55"/><rect x="${WS.wx - 150}" y="548" width="300" height="26" rx="6" fill="#0b1030" opacity=".22"/>`;
  const quiltFill = (d, id, x0, y0, x1, y1, shade = 0) => {
    let g = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${QUILT[0]}"/><g clip-path="url(#${id})">`;
    for (let i = 0, x = x0; x < x1; x += 74, i++) for (let j = 0, y = y0; y < y1; y += 66, j++) g += `<rect x="${x}" y="${y}" width="74" height="66" fill="${QUILT[(i * 2 + j * 3) % 6]}" stroke="#5a3a2a" stroke-width="2.5"/><path d="M${x + 8} ${y + 7} h58 M${x + 8} ${y + 59} h58" stroke="#fff6e0" stroke-width="2" stroke-dasharray="5 6" opacity=".55"/>`;
    if (shade) g += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#2a1408" opacity="${shade}"/>`;
    return g + `</g><path d="${d}" fill="none" stroke="${OUT}" stroke-width="5"/>`;
  };
  function wsFortBack() {
    // the inside of the blanket fort (behind whoever sits in it); its front edge + side drapes are in the front plate
    let s = '';
    // chair backs that hold the blanket up (mostly hidden by the drapes)
    [[780, 1], [1380, -1]].forEach(([x, k]) => s += `<g transform="translate(${x} 0) scale(${k} 1)"><path d="M-6 900 V600 M40 900 V610" stroke="${OUT}" stroke-width="12"/><path d="M-6 900 V600 M40 900 V610" stroke="#8a5a34" stroke-width="6"/></g>`);
    // back drape + roof underside, in deep shade
    s += quiltFill('M772 600 C900 586 1260 586 1388 600 L1384 900 H776Z', 's2WsQb', 760, 570, 1400, 910, .62);
    // pillows + a little rug inside
    s += `<ellipse cx="1080" cy="890" rx="250" ry="22" fill="#3a2414" opacity=".5"/>`;
    s += `<ellipse cx="900" cy="862" rx="74" ry="40" fill="#e8d0a0" stroke="${OUT}" stroke-width="3.5"/><path d="M846 850 q50 -16 104 -2" stroke="#fff4dc" stroke-width="5" fill="none" opacity=".6"/>`;
    s += `<ellipse cx="1262" cy="858" rx="70" ry="42" fill="#a8c8e8" stroke="${OUT}" stroke-width="3.5"/><path d="M1212 844 q46 -16 96 -2" stroke="#e8f4ff" stroke-width="5" fill="none" opacity=".6"/>`;
    s += `<rect x="776" y="600" width="608" height="300" fill="#140a20" opacity=".2"/>`;
    // roof top (seen just above the front edge)
    s += quiltFill('M760 600 C900 568 1260 568 1400 600 C1260 610 900 610 760 600Z', 's2WsQt', 750, 560, 1410, 620);
    return s;
  }
  function wsFortFront() {
    let s = quiltFill(FORT_L, 's2WsQl', 680, 590, 820, 910) + quiltFill(FORT_R, 's2WsQr', 1340, 590, 1480, 910);
    s += `<path d="M752 700 Q760 800 744 900 M792 680 Q790 780 796 900 M1408 700 Q1400 800 1416 900 M1368 680 Q1370 780 1364 900" stroke="#3a2010" stroke-width="4" fill="none" opacity=".4"/>`;
    s += quiltFill(FORT_FRONT, 's2WsQf', 750, 590, 1410, 680);
    // scalloped hem with pompoms along the sagging front edge
    for (let i = 0; i <= 14; i++) { const u = i / 14, x = lerp(762, 1398, u), y = 626 + Math.sin(u * Math.PI) * 44 + 6; s += `<circle cx="${f1(x)}" cy="${f1(y + 4)}" r="8" fill="${i % 2 ? '#f2c23a' : '#efe2c8'}" stroke="${OUT}" stroke-width="2.5"/>`; }
    return s;
  }
  SETS.workshopNight = () => wsRoom();
  // the wall, frame and sill around the window with the opening cut out (draw over a head that pops in)
  SETS.workshopNightWin = () => {
    const { wx, wy, wr } = WS;
    return `<defs><clipPath id="s2WsWinC"><path d="M${wx - 230} ${wy - 230} H${wx + 230} V${wy + 330} H${wx - 230}Z M${wx - wr} ${wy} a${wr} ${wr} 0 1 0 ${wr * 2} 0 a${wr} ${wr} 0 1 0 ${-wr * 2} 0Z" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#s2WsWinC)">${wsRoom()}</g>${wsSill()}<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="${OUT}" stroke-width="6"/>`;
  };
  SETS.workshopNightFront = () => {
    let s = `<defs>${grade('s2WsFrontG', [.42, .44, .62], [0, .005, .03])}${grade('s2WsFortG', [.8, .66, .62], [.02, 0, .02])}</defs>`;
    // the blanket fort's front edge + side drapes (in front of whoever sits inside)
    s += `<g filter="url(#s2WsFortG)">${wsFortFront()}</g>`;
    // foreground clutter, deep in shadow
    s += `<g filter="url(#s2WsFrontG)">`;
    s += `<g transform="translate(-140 1180)"><path d="M-160 0 V-150 H160 V0Z" fill="#b07a44" stroke="${OUT}" stroke-width="5"/><path d="M-160 -110 H160 M-160 -40 H160" stroke="#8a5a30" stroke-width="6"/>${label(0, -64, 'BOLTS', 40, '#4a2a14', { max: 220 })}</g>`;
    s += `<g transform="translate(60 1190)">${scratcher(0, -40, 380, -38)}</g>`;
    s += beanLeaf(-60, -120, 2.4, 160, '#5a8a34', '#355a20') + beanLeaf(120, -160, 1.8, 200, '#4f7a2e', '#355a20') + beanPod(240, -200, 1.4, 10);
    s += beanLeaf(2040, -120, 2.3, 200, '#5a8a34', '#355a20') + beanPod(1880, -200, 1.3, -8);
    s += `<g transform="translate(2060 1170)"><ellipse cx="0" cy="0" rx="170" ry="60" fill="#6a8ac8" stroke="${OUT}" stroke-width="5"/><path d="M-120 -20 Q0 -60 120 -20" stroke="#4a6aa8" stroke-width="6" fill="none"/></g>`;
    return s + `</g>`;
  };
  SETS.workshopNightLive = (t, o = {}) => {
    const k = noiseF(t), k2 = noiseF(t, 5), { lx, ly } = WS;
    const fx = lx + noise(t * 4.1, 2) * 2.5, fy = ly;
    const sway = noise(t * 3.3, 4) * 7;
    let s = `<defs>${rg('s2WsLvShade', [[0, '#081030', 0], [.22, '#081030', 0], [.55, '#081030', .22], [1, '#081030', .42]], ` gradientUnits="userSpaceOnUse" cx="${lx}" cy="${ly}" r="${f1(1250 + k * 90)}"`)}${rg('s2WsLvWarm', [[0, '#ffd27a', .5], [.3, '#ffae4a', .2], [1, '#ff9a30', 0]])}</defs>`;
    s += `<rect x="-600" y="-500" width="3200" height="2100" fill="url(#s2WsLvShade)"/>`;
    s += `<circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(470 + k * 50)}" fill="url(#s2WsLvWarm)" opacity="${f2(.5 + .3 * k)}" style="mix-blend-mode:screen"/>`;
    s += `<circle cx="${f1(fx)}" cy="${f1(fy - 4)}" r="${f1(34 + k2 * 8)}" fill="url(#gGlow)" opacity="${f2(.75 + .2 * k2)}"/>`;
    s += `<g transform="translate(${f1(fx)} ${f1(fy + 8)}) rotate(${f2(sway)})"><path d="M0 0 C-11 -6 -10 -22 0 ${f1(-34 - k * 8)} C10 -22 11 -6 0 0Z" fill="#ffb33a" stroke="#c46a1a" stroke-width="2"/><path d="M0 -3 C-5 -7 -5 -16 0 ${f1(-23 - k * 5)} C5 -16 5 -7 0 -3Z" fill="#fff4c0"/></g>`;
    return s;
  };

  // ═══════════════════════ 5. TRADING POST FRONT STEPS ═══════════════════════
  const PS = { door: 1100, dw: 230, dTop: 362, porch: 820, s2: 882, s1: 944, street: 1000, corner: 380 };
  SETS.postStepsBack = () => {
    let s = `<defs>${lg('s2PsSky', [[0, '#8fcbe8'], [.55, '#cfe8e6'], [1, '#fbe3b0']])}${rg('s2PsSun', [[0, '#fffbe0'], [.3, '#fff0b0', .8], [1, '#ffe08a', 0]])}</defs>`;
    s += `<rect x="-400" y="-200" width="3200" height="1500" fill="url(#s2PsSky)"/>`;
    s += `<circle cx="120" cy="150" r="240" fill="url(#s2PsSun)"/><circle cx="120" cy="150" r="56" fill="#fff8d8"/>`;
    [[-200, 300, .8], [380, 120, .7], [1400, 160, 1], [2300, 220, .9]].forEach(([x, y, k]) => s += cloud(x, y, k));
    s += hill('M-400 640 C-100 560 300 580 700 610 C1200 570 1800 540 2800 620 L2800 1300 L-400 1300Z', '#a9cfa0');
    [[-260, 680, .7], [-100, 660, .6], [700, 660, .6]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#6fa45a', '#86b86c', '#a3cd86'], '#7a5f44', i + 71));
    s += hill('M-400 700 C0 650 500 670 900 690 C1400 660 2000 650 2800 690 L2800 1300 L-400 1300Z', '#8dbb7f');
    s += cottage(-180, 790, .7, '#e6d0a8', '#9a5a7a', '#4f7a9a');
    s += honeyBank(150, 800, .6);
    s += `<path d="M-400 796 L2800 796 L2800 1300 L-400 1300Z" fill="#dcc7a0"/>` + stones(-400, 804, 2800, 1000, 41, 5);
    s += `<rect x="-400" y="-200" width="3200" height="1500" fill="#e2f0ea" opacity=".12"/>`;
    return s;
  };
  const psWindow = (x0, x1, y0, y1, side) => {
    const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
    let s = `<rect x="${x0 - 16}" y="${y0 - 16}" width="${w + 32}" height="${h + 32}" rx="8" fill="#8a5a34" stroke="${OUT}" stroke-width="5"/>`;
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="4" fill="#d6eef4" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="4" fill="#f6e2b8" opacity=".55"/>`;
    // goods in the window
    s += `<rect x="${x0 + 4}" y="${y0 + h * .52}" width="${w - 8}" height="10" fill="#9a6a3a" stroke="${OUT}" stroke-width="2.5"/><rect x="${x0 + 4}" y="${y1 - 14}" width="${w - 8}" height="10" fill="#9a6a3a" stroke="${OUT}" stroke-width="2.5"/>`;
    if (side < 0) {
      for (let i = 0; i < 5; i++) { const jx = x0 + 34 + i * (w - 68) / 4, jy = y0 + h * .52, c = ['#e85a3a', '#7ab85a', '#b86cb8', '#d9773a', '#e85a3a'][i]; s += `<rect x="${f1(jx - 18)}" y="${f1(jy - 44)}" width="36" height="44" rx="8" fill="#e8f6f8" fill-opacity=".6" stroke="${OUT}" stroke-width="3"/><rect x="${f1(jx - 15)}" y="${f1(jy - 28)}" width="30" height="26" rx="5" fill="${c}"/><rect x="${f1(jx - 20)}" y="${f1(jy - 52)}" width="40" height="10" rx="3" fill="#b0643a" stroke="${OUT}" stroke-width="2.5"/>`; }
      for (let i = 0; i < 3; i++) { const cx2 = x0 + 60 + i * (w - 120) / 2, cy2 = y1 - 14; s += `<ellipse cx="${f1(cx2)}" cy="${cy2}" rx="40" ry="10" fill="#d9a060" stroke="${OUT}" stroke-width="3"/><path d="M${f1(cx2 - 40)} ${cy2} V${cy2 - 26} Q${f1(cx2)} ${cy2 - 46} ${f1(cx2 + 40)} ${cy2 - 26} V${cy2}" fill="#e8b878" stroke="${OUT}" stroke-width="3"/>${[-18, -4, 12, 24].map(k => `<circle cx="${f1(cx2 + k)}" cy="${f1(cy2 - 28 + Math.abs(k) * .2)}" r="3.5" fill="#7a4a2a"/>`).join('')}`; }
    } else {
      for (let i = 0; i < 4; i++) { const bx = x0 + 44 + i * (w - 88) / 3, by = y0 + h * .52; s += `<path d="M${f1(bx - 30)} ${f1(by)} Q${f1(bx)} ${f1(by - 70)} ${f1(bx + 30)} ${f1(by)}Z" fill="${['#c8904a', '#e8c86a', '#9a5a3a', '#d9b07a'][i]}" stroke="${OUT}" stroke-width="3"/>`; }
      [[x0 + 50, '#e85a3a'], [x0 + 80, '#e85a3a'], [x0 + 64, '#e85a3a']].forEach(([ax, c], i) => s += `<circle cx="${ax}" cy="${y1 - 26 - (i === 2 ? 20 : 0)}" r="15" fill="${c}" stroke="${OUT}" stroke-width="2.5"/>`);
      [[x1 - 60, y1 - 30], [x1 - 100, y1 - 30], [x1 - 80, y1 - 52]].forEach(([tx, ty]) => s += `<ellipse cx="${tx}" cy="${ty}" rx="14" ry="17" fill="#b86cb8" stroke="${OUT}" stroke-width="2.5"/><path d="M${tx} ${ty - 16} l-5 -11 M${tx} ${ty - 16} l6 -10" stroke="#4f8a30" stroke-width="3"/>`);
      s += `<g transform="translate(${cx} ${y1 - 14})"><path d="M-36 0 Q-40 -50 -26 -64 H26 Q40 -50 36 0Z" fill="#c8a46a" stroke="${OUT}" stroke-width="3"/><path d="M-26 -64 Q0 -74 26 -64" stroke="#8a6a3a" stroke-width="4" fill="none"/>${label(0, -24, 'OATS', 18, '#5a3415', { font: 'Nunito' })}</g>`;
    }
    // panes + reflections
    s += `<path d="M${cx} ${y0} V${y1} M${x0} ${(y0 + y1) / 2} H${x1}" stroke="${OUT}" stroke-width="7"/><path d="M${cx} ${y0} V${y1} M${x0} ${(y0 + y1) / 2} H${x1}" stroke="#9a6a3a" stroke-width="3"/>`;
    s += `<path d="M${x0 + 16} ${y0 + 50} L${x0 + 56} ${y0 + 14} M${x0 + 18} ${y0 + 80} L${x0 + 82} ${y0 + 22} M${cx + 18} ${y0 + 46} L${cx + 52} ${y0 + 16}" stroke="#fff" stroke-width="6" opacity=".55"/>`;
    // flower box
    s += `<rect x="${x0 - 30}" y="${y1 + 18}" width="${w + 60}" height="46" rx="6" fill="#8a5a34" stroke="${OUT}" stroke-width="5"/><path d="M${x0 - 22} ${y1 + 34} H${x1 + 22}" stroke="#b07a44" stroke-width="4"/>`;
    const r = R(x0);
    for (let i = 0; i < 9; i++) { const fx = x0 - 10 + i * (w + 20) / 8; s += tuft(fx, y1 + 22, 1.1, i % 2 ? '#5f9a3c' : '#6fae48'); }
    for (let i = 0; i < 7; i++) { const fx = x0 + 6 + i * (w - 12) / 6; s += flower(f1(fx), f1(y1 + 2 - r() * 12), 9, ['#f07c7c', '#ffd36a', '#b58ae0', '#ffffff', '#f7a8c8'][i % 5]); }
    s += `<path d="M${x0 - 20} ${y1 + 64} q-10 30 4 56 M${x1 + 10} ${y1 + 64} q12 26 -2 50" stroke="#5f9a3c" stroke-width="5" fill="none"/>`;
    return s;
  };
  SETS.postSteps = () => {
    const { door, dw, dTop, porch, s2, s1, street, corner } = PS;
    let s = '';
    // street + the plaza receding past the corner
    s += `<path d="M-400 790 L${corner} 790 L${corner} 1400 L-400 1400Z" fill="#dcc7a0"/>` + stones(-400, 800, corner + 40, 990, 43, 6);
    s += `<path d="M-400 ${street - 40} H2800 V1400 H-400Z" fill="#dcc7a0"/>` + stones(-400, street - 30, 2800, 1300, 44, 7);
    // lamp post in the square corner
    s += `<g transform="translate(250 905)"><rect x="-9" y="-360" width="18" height="360" fill="#3f4a4a" stroke="${OUT}" stroke-width="3"/><path d="M-34 -360 L34 -360 L22 -416 L-22 -416Z" fill="#fff2b0" stroke="${OUT}" stroke-width="4"/><path d="M-40 -416 L40 -416 L0 -446Z" fill="#3f4a4a" stroke="${OUT}" stroke-width="4"/><rect x="-26" y="-12" width="52" height="16" rx="4" fill="#3f4a4a" stroke="${OUT}" stroke-width="3"/></g>`;
    // facade
    s += `<rect x="${corner}" y="-200" width="${2800 - corner}" height="${porch + 200 + 20}" fill="#c98f5a" stroke="${OUT}" stroke-width="5"/>`;
    for (let y = -170; y < porch; y += 38) s += `<path d="M${corner + 3} ${y} H2800" stroke="#a9733f" stroke-width="3.5"/>`;
    s += `<path d="M${corner + 10} -200 V${porch}" stroke="#dda874" stroke-width="5" opacity=".6"/>`;
    s += `<rect x="${corner - 18}" y="-200" width="36" height="${porch + 220}" fill="#8a5a34" stroke="${OUT}" stroke-width="5"/>`;
    // roof eave at the very top
    s += `<path d="M${corner - 60} -200 H2800 V-110 H${corner - 40}Z" fill="#8a4a2e" stroke="${OUT}" stroke-width="5"/><path d="M${corner - 40} -126 H2800" stroke="#a85e3a" stroke-width="6"/>`;
    // sign + awning (purple and white, like tradingPost())
    s += sign(door, 60, 780, 100, "TURNIP'S TRADING POST", { size: 62, bg: '#f6e7c4' });
    const ax0 = corner + 40, ax1 = 1840, n = 16, aw = (ax1 - ax0) / n;
    s += `<rect x="${ax0 - 10}" y="152" width="${ax1 - ax0 + 20}" height="18" rx="5" fill="#7a3a80" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < n; i++) s += `<path d="M${f1(ax0 + i * aw)} 168 L${f1(ax0 + (i + 1) * aw)} 168 L${f1(ax0 + (i + 1) * aw)} 262 Q${f1(ax0 + (i + .5) * aw)} 284 ${f1(ax0 + i * aw)} 262Z" fill="${i % 2 ? '#fbf3e6' : '#9a56a0'}" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<path d="M${ax0} 292 H${ax1}" stroke="#7a4a2a" stroke-width="16" opacity=".12"/>`;
    // windows with goods + flower boxes
    s += psWindow(560, 860, 380, 640, -1) + psWindow(1340, 1640, 380, 640, 1);
    // door: arched, with a round window, a frame, and an OPEN sign
    s += `<path d="M${door - dw / 2 - 20} ${porch} V${dTop + 40} Q${door} ${dTop - 64} ${door + dw / 2 + 20} ${dTop + 40} V${porch}Z" fill="#8a5a34" stroke="${OUT}" stroke-width="5"/>`;
    s += psDoorClosed();
    // a sad three-bristle broom by the door (Mrs. Turnip needs a new one)
    s += `<g transform="translate(1662 818) rotate(5)"><path d="M0 -104 V-430" stroke="${OUT}" stroke-width="12"/><path d="M0 -104 V-430" stroke="#c98f5a" stroke-width="7"/><path d="M-34 0 L34 0 L20 -100 H-20Z" fill="#e0b860" stroke="${OUT}" stroke-width="4"/><path d="M-18 -6 L-10 -92 M0 -6 V-92 M18 -6 L10 -92" stroke="#b88a3a" stroke-width="3"/><rect x="-22" y="-114" width="44" height="16" rx="4" fill="#c43b3b" stroke="${OUT}" stroke-width="3.5"/></g>`;   // broom leaning by the window
    // produce crates (right, like the square's Trading Post)
    s += `<g transform="translate(1800 820)"><rect x="-70" y="-70" width="140" height="70" fill="#b07a44" stroke="${OUT}" stroke-width="4"/><path d="M-70 -36 H70" stroke="#8a5a30" stroke-width="4"/>${[[-44, -76], [-14, -82], [16, -78], [46, -74], [-28, -98], [2, -100], [32, -96]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="16" fill="#e85a3a" stroke="${OUT}" stroke-width="2.5"/>`).join('')}</g>`;
    s += `<g transform="translate(1960 820)"><rect x="-64" y="-64" width="128" height="64" fill="#b07a44" stroke="${OUT}" stroke-width="4"/><path d="M-64 -32 H64" stroke="#8a5a30" stroke-width="4"/>${[[-36, -74], [-6, -80], [24, -74], [-20, -96], [10, -98]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy}" rx="14" ry="17" fill="#b86cb8" stroke="${OUT}" stroke-width="2.5"/><path d="M${cx} ${cy - 16} l-5 -11 M${cx} ${cy - 16} l6 -10" stroke="#4f8a30" stroke-width="3"/>`).join('')}</g>`;
    // second window further right (seen on pans)
    s += psWindow(2180, 2480, 380, 640, -1);
    // porch boards + wide steps
    s += `<rect x="${corner}" y="${porch - 14}" width="${2800 - corner}" height="14" fill="#c08a52" stroke="${OUT}" stroke-width="4"/><rect x="${corner}" y="${porch}" width="${2800 - corner}" height="${street - porch}" fill="#8a5a34" stroke="${OUT}" stroke-width="4"/>`;
    for (let x = corner + 60; x < 2800; x += 120) s += `<path d="M${x} ${porch + 6} V${street - 6}" stroke="#6e4426" stroke-width="4"/>`;
    const step = (x0, x1, top, riser) => `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="16" rx="3" fill="#d9a86c" stroke="${OUT}" stroke-width="4"/><path d="M${x0 + 10} ${top + 5} H${x1 - 10}" stroke="#f0c890" stroke-width="3" opacity=".8"/><rect x="${x0 + 4}" y="${top + 16}" width="${x1 - x0 - 8}" height="${riser}" fill="#a8743e" stroke="${OUT}" stroke-width="4"/>${Array.from({ length: Math.floor((x1 - x0) / 160) }, (_, i) => `<path d="M${x0 + 80 + i * 160} ${top + 22} V${top + riser + 10}" stroke="#8a5a30" stroke-width="3"/>`).join('')}<rect x="${x0 + 4}" y="${top + 16}" width="${x1 - x0 - 8}" height="10" fill="#5a3416" opacity=".25"/>`;
    s += step(520, 1680, porch, 46) + step(490, 1710, s2, 46) + step(460, 1740, s1, 40);
    // newel posts
    [[468, s1], [1732, s1]].forEach(([x, y]) => s += `<rect x="${x - 16}" y="${y - 120}" width="32" height="${120 + 16}" rx="4" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/><circle cx="${x}" cy="${y - 128}" r="18" fill="#b07a44" stroke="${OUT}" stroke-width="4"/>`);
    // flower pots on the step ends
    [[530, s1], [1670, s1]].forEach(([x, y]) => s += `<g transform="translate(${x} ${y})"><path d="M-22 0 L-28 -40 H28 L22 0Z" fill="#c8643a" stroke="${OUT}" stroke-width="3.5"/>${tuft(-8, -40, .9)}${tuft(10, -40, .8)}${flower(-6, -60, 7, '#f07c7c')}${flower(10, -64, 7, '#ffd36a')}</g>`);
    // street-side tufts
    for (let i = 0; i < 10; i++) { const x = -360 + i * 330 + (i % 2) * 50; s += tuft(x, street + 30 + (i % 3) * 30, 1.1, '#6fae48'); }
    return s;
  };
  const psDoorClosed = (withSign = true) => {
    const { door, dw, dTop, porch } = PS;
    let s = `<path d="M${door - dw / 2} ${porch} V${dTop + 40} Q${door} ${dTop - 44} ${door + dw / 2} ${dTop + 40} V${porch}Z" fill="#6b3f22" stroke="${OUT}" stroke-width="5"/>`;
    for (let i = 1; i < 4; i++) s += `<path d="M${door - dw / 2 + i * dw / 4} ${dTop + 10} V${porch - 4}" stroke="#55301a" stroke-width="4"/>`;
    s += `<circle cx="${door}" cy="${dTop + 60}" r="34" fill="#ffe9a8" stroke="${OUT}" stroke-width="4"/><path d="M${door - 34} ${dTop + 60} H${door + 34} M${door} ${dTop + 26} V${dTop + 94}" stroke="${OUT}" stroke-width="3"/>`;
    s += `<circle cx="${door + 78}" cy="${dTop + 250}" r="10" fill="#f2c23a" stroke="${OUT}" stroke-width="3"/>`;
    if (withSign) s += `<path d="M${door - 40} ${dTop + 136} L${door} ${dTop + 112} L${door + 40} ${dTop + 136}" stroke="#c9a35a" stroke-width="2.5" fill="none"/><g transform="translate(${door} ${dTop + 158})"><rect x="-56" y="-22" width="112" height="44" rx="6" fill="#4f9a5a" stroke="${OUT}" stroke-width="3.5"/>${label(0, 10, 'OPEN', 28, '#fff', { font: 'Nunito' })}</g>`;
    return s;
  };
  SETS.postStepsDoor = (o = {}) => {
    const open = clamp(o.open || 0); if (open <= 0) return '';
    const { door, dw, dTop, porch } = PS;
    const arch = `M${door - dw / 2} ${porch} V${dTop + 40} Q${door} ${dTop - 44} ${door + dw / 2} ${dTop + 40} V${porch}Z`;
    let s = `<path d="${arch}" fill="#4a2a16" stroke="${OUT}" stroke-width="5"/>`;
    // the warm shop behind the doorway
    s += `<defs><clipPath id="s2PsDoorC"><path d="${arch}"/></clipPath></defs><g clip-path="url(#s2PsDoorC)"><rect x="${door - dw / 2}" y="${dTop - 50}" width="${dw}" height="${porch - dTop + 50}" fill="#e9c98f"/><path d="M${door - dw / 2} ${dTop + 150} H${door + dw / 2}" stroke="#9a6a3a" stroke-width="10"/>${[0, 1, 2].map(i => `<rect x="${door - 90 + i * 66}" y="${dTop + 96}" width="44" height="52" rx="8" fill="${['#f0a830', '#e85a3a', '#7ab85a'][i]}" stroke="${OUT}" stroke-width="3"/>`).join('')}<rect x="${door - dw / 2}" y="${porch - 150}" width="${dw}" height="150" fill="#9a5a34"/><rect x="${door - dw / 2}" y="${porch - 160}" width="${dw}" height="16" fill="#c98f5a"/><rect x="${door - dw / 2}" y="${dTop - 50}" width="${dw}" height="${porch - dTop + 50}" fill="#fff0c0" opacity=".25"/></g>`;
    // the door panel swung inward (hinged on the left)
    const k = Math.cos(open * Math.PI * .45), w = dw * k;
    s += `<g transform="translate(${door - dw / 2} 0) scale(${f2(Math.max(.08, k))} 1) translate(${-(door - dw / 2)} 0)">${psDoorClosed(false)}</g>`;
    s += `<path d="M${f1(door - dw / 2 + w)} ${dTop + 30} V${porch}" stroke="#3a2010" stroke-width="10" opacity=".35"/>`;
    return s;
  };
  SETS.postStepsFront = () => {
    let s = '';
    for (let i = 0; i < 13; i++) s += tuft(-280 + i * 240 + (i % 3) * 36, 1094 + (i % 2) * 22, 1.6, i % 2 ? '#5f9a3c' : '#6fae48');
    s += `<g transform="translate(-60 1130)"><path d="M-70 0 L-60 -110 H60 L70 0Z" fill="#9a6a3a" stroke="${OUT}" stroke-width="5"/><path d="M-66 -36 H66 M-63 -78 H63" stroke="#5a3d24" stroke-width="5"/>${tuft(-30, -110, 1.6)}${tuft(26, -110, 1.5)}${flower(-20, -148, 11, '#f07c7c')}${flower(22, -154, 11, '#ffd36a')}${flower(0, -132, 9, '#b58ae0')}</g>`;
    return s;
  };
  SETS.postStepsLive = (t, o = {}) => {
    let s = bunting(PS.corner, 230, -460, 330, 90, 9, ['#e8604a', '#f2c23a', '#4f9ad0', '#7ab85a', '#b56ab8'], t);
    // shop bell on a curly bracket above the door frame
    const ring = o.ring, a = ring !== undefined && ring >= 0 ? Math.sin(ring * 24) * 20 * Math.exp(-ring * 2.2) : Math.sin(t * 1.1) * 1.2;
    const bx = PS.door + PS.dw / 2 + 34, by = PS.dTop + 6;
    s += `<path d="M${bx + 30} ${by - 40} H${bx} q-14 0 -14 14" stroke="${OUT}" stroke-width="7" fill="none"/><path d="M${bx + 30} ${by - 40} H${bx} q-14 0 -14 14" stroke="#4a4a4a" stroke-width="3" fill="none"/><path d="M${bx + 30} ${by - 52} v24" stroke="${OUT}" stroke-width="6"/>`;
    s += `<g transform="translate(${bx - 14} ${by - 26}) rotate(${f2(a)})"><path d="M0 0 V10" stroke="${OUT}" stroke-width="3"/><path d="M-20 44 C-20 18 -12 8 0 8 C12 8 20 18 20 44Z" fill="#e0b040" stroke="${OUT}" stroke-width="3.5"/><path d="M-10 36 C-10 22 -6 16 0 14" stroke="#fff2b0" stroke-width="4" fill="none" opacity=".7"/><circle cx="0" cy="48" r="5" fill="#c9961e" stroke="${OUT}" stroke-width="2.5"/></g>`;
    return s;
  };

  // ═══════════════════════ 6. TRADING POST AT SUNSET ═══════════════════════
  const SUN = { pud: [1250, 982, 200, 44], x: 1340, y: 556, lamp: 1850 };
  const pudPath = (() => { const [cx, cy, rx, ry] = SUN.pud; return `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.1} ${cx - rx * .3} ${cy - ry * 1.25} ${cx + rx * .2} ${cy - ry * .95} C${cx + rx * .7} ${cy - ry * 1.3} ${cx + rx * 1.05} ${cy - ry * .6} ${cx + rx} ${cy + ry * .1} C${cx + rx * .95} ${cy + ry * 1.1} ${cx + rx * .1} ${cy + ry * 1.2} ${cx - rx * .4} ${cy + ry * .95} C${cx - rx * .8} ${cy + ry * 1.1} ${cx - rx * 1.02} ${cy + ry * .6} ${cx - rx} ${cy}Z`; })();
  SETS.postSunset = () => {
    let s = `<defs>${lg('s2SsSky', [[0, '#6f6aa8'], [.3, '#d98a9a'], [.6, '#f4b06e'], [.85, '#fbd690'], [1, '#fde4a8']])}${rg('s2SsSun', [[0, '#fff6d0'], [.2, '#ffe08a', .9], [.55, '#ffb060', .35], [1, '#ff9050', 0]])}${lg('s2SsPud', [[0, '#fde0a0'], [.45, '#f4a890'], [1, '#9a86c0']])}${lg('s2SsRoad', [[0, '#c9a07a'], [1, '#b08a6a']])}${grade('s2SsEve', [1.0, .8, .66], [.02, 0, .02])}${grade('s2SsFar', [1.0, .82, .76], [.06, .03, .05])}</defs>`;
    s += `<rect x="-240" y="-140" width="2400" height="1360" fill="url(#s2SsSky)"/>`;
    s += `<circle cx="${SUN.x}" cy="${SUN.y}" r="560" fill="url(#s2SsSun)"/><circle cx="${SUN.x}" cy="${SUN.y}" r="80" fill="#fff2c4"/>`;
    [[300, 170, 1.1, '#ffd2b8'], [900, 90, .8, '#f8bfb8'], [1400, 220, 1.2, '#ffd9b0'], [1950, 130, .9, '#ffc8b0'], [-80, 330, .8, '#ffd2b8']].forEach(([x, y, k, c]) => s += cloud(x, y, k, c, .92));
    // far hills + distant Old Oak, hazed into the sunset
    s += `<g filter="url(#s2SsFar)">`;
    s += hill('M-240 640 C200 540 600 560 1000 600 C1400 560 1800 540 2160 600 L2160 1220 L-240 1220Z', '#c9b888');
    s += `<g opacity=".8"><path d="M118 640 C136 628 140 600 138 560 L162 560 C160 600 164 628 182 640Z" fill="#9a7a70"/>${oakCanopy(150, 640, .1, ['#b0908a', '#bc9c94', '#c8a89c'], 5)}</g>`;
    s += hill('M-240 720 C200 640 700 680 1100 700 C1500 670 1900 650 2160 690 L2160 1220 L-240 1220Z', '#b0a46a');
    [[-120, 740, .8], [40, 730, .7], [1780, 730, .8], [1960, 744, .7], [2120, 735, .8]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#8a9a5a', '#a0ad6a', '#b9c07a'], '#6a5a44', i + 81));
    s += `</g><rect x="-240" y="-140" width="2400" height="1360" fill="#ffc890" opacity=".1"/>`;
    // the road + verge
    s += `<path d="M-240 816 H2160 V1220 H-240Z" fill="url(#s2SsRoad)"/>`;
    s += `<path d="M-240 816 C300 806 1500 810 2160 812 L2160 842 C1500 838 300 836 -240 846Z" fill="#9a9a58" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M-240 990 C400 960 1200 1000 2160 970 M-240 1110 C500 1080 1300 1120 2160 1090" stroke="#9a7a5a" stroke-width="8" fill="none" opacity=".5"/>`;
    // long shadows (sun low on the right, so they stretch to the left)
    // long shadows: the sun sits low BEHIND the buildings, so they stretch toward us and away from it
    s += `<g fill="#4a2a5a"><path d="M687 840 L1233 840 L1090 1030 L330 1030Z" opacity=".3"/><path d="M1460 844 L1760 844 L2160 1000 L1800 1000Z" opacity=".26"/><path d="M236 844 L424 844 L80 950 L-160 950Z" opacity=".24"/><path d="M${SUN.lamp - 9} 846 L${SUN.lamp + 9} 846 L${SUN.lamp + 330} 1120 L${SUN.lamp + 300} 1120Z" opacity=".22"/></g>`;
    // buildings, graded to evening; then their lit windows on top
    // (the bank is clipped to its own silhouette: Ep1's helper has roof stripes that overhang the dome, which show up close)
    s += `<defs><clipPath id="s2SsBankC"><path transform="translate(1610 842) scale(.75)" d="M-203 3 V-220 H203 V3Z M-223 -218 C-203 -424 203 -424 223 -218Z M-22 -438 H22 V-394 H-22Z"/></clipPath></defs>`;
    s += `<g filter="url(#s2SsEve)">${cottage(330, 842, .85, '#efd9b0', '#7a8a4a', '#9a4a4a')}<g clip-path="url(#s2SsBankC)">${honeyBank(1610, 842, .75)}</g>${tradingPost(960, 820, 1.3)}</g>`;
    const lit = (x, y, w, h) => `<circle cx="${x}" cy="${y}" r="${f1(w * 1.1)}" fill="url(#gGlow)" opacity=".55"/><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${w}" height="${h}" rx="6" fill="#ffd270" stroke="${OUT}" stroke-width="5"/><rect x="${f1(x - w / 2 + 6)}" y="${f1(y - h / 2 + 6)}" width="${w - 12}" height="${f1(h * .45)}" rx="4" fill="#fff0b8" opacity=".7"/><path d="M${x} ${f1(y - h / 2)} V${f1(y + h / 2)} M${f1(x - w / 2)} ${y} H${f1(x + w / 2)}" stroke="${OUT}" stroke-width="4.5"/>`;
    // warm rim light on the edges that face the sun
    s += `<g stroke="#ffd890" stroke-linecap="round" fill="none" opacity=".85"><path d="M1230 438 V492 M1230 574 V742" stroke-width="7"/><path d="M1162 378 L1266 432" stroke-width="6"/><path d="M1463 682 V840" stroke-width="5"/><path d="M1446 680 C1452 620 1500 580 1560 568" stroke-width="5"/><path d="M421 716 V840" stroke-width="4"/></g>`;
    s += lit(804, 651, 143, 117) + lit(1129, 651, 143, 117) + lit(392, 774, 42, 39);
    // lamp post (lit)
    s += `<g transform="translate(${SUN.lamp} 846)"><rect x="-8" y="-300" width="16" height="300" fill="#3f3a4a" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-326" r="70" fill="url(#gGlow)" opacity=".8"/><path d="M-30 -300 L30 -300 L20 -350 L-20 -350Z" fill="#ffe39a" stroke="${OUT}" stroke-width="4"/><path d="M-36 -350 L36 -350 L0 -376Z" fill="#3f3a4a" stroke="${OUT}" stroke-width="4"/><rect x="-22" y="-10" width="44" height="14" rx="4" fill="#3f3a4a"/></g>`;
    // fence + flowers along the verge (left)
    for (let i = 0; i < 6; i++) s += `<rect x="${-200 + i * 70}" y="${790}" width="14" height="62" rx="3" fill="#a87a5a" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M-210 806 H180 M-210 830 H180" stroke="#a87a5a" stroke-width="8"/>`;
    // the puddle (sky reflection + the lamp and building corner, upside down)
    s += `<path d="${pudPath}" fill="#8a6a4a" stroke="#6a4a3a" stroke-width="10" opacity=".55"/><path d="${pudPath}" fill="url(#s2SsPud)" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<defs><clipPath id="s2SsPudC"><path d="${pudPath}"/></clipPath></defs><g clip-path="url(#s2SsPudC)"><path d="M1040 930 H1460 V956 C1360 962 1300 950 1200 958 C1120 964 1080 954 1040 960Z" fill="#6a4a5a" opacity=".55"/>${[[952, 74], [964, 58], [976, 46], [988, 34], [1000, 24], [1012, 14]].map(([y, w], i) => `<rect x="${f1(SUN.x - w / 2 + (i % 2 ? 6 : -4))}" y="${y}" width="${w}" height="5" rx="2.5" fill="#fff6d0" opacity="${f2(.85 - i * .09)}"/>`).join('')}</g>`;
    s += `<path d="M${1250 - 120} ${982 - 18} q60 -8 120 -2" stroke="#fff6d8" stroke-width="4" fill="none" opacity=".75"/>`;
    // tufts + flowers on the road edges
    for (let i = 0; i < 12; i++) { const x = -200 + i * 200 + (i % 3) * 30; s += tuft(x, 860 + (i % 2) * 14, 1.1, '#8a8a48'); }
    for (let i = 0; i < 8; i++) s += tuft(-180 + i * 320, 1180 + (i % 2) * 20, 1.5, '#7a8a40');
    [[60, 1160, '#f7a8a8'], [1760, 1170, '#ffd36a'], [640, 870, '#ffffff']].forEach(([x, y, c]) => s += flowerS(x, y, 1.3, c));
    return s;
  };
  SETS.postSunsetLive = (t, o = {}) => {
    const [cx, cy, rx, ry] = SUN.pud;
    let s = `<defs><clipPath id="s2SsPudL"><path d="${pudPath}"/></clipPath></defs><g clip-path="url(#s2SsPudL)">`;
    for (let i = 0; i < 6; i++) { const y = cy - ry * .6 + i * ry * .28, x = cx - rx * .8 + ((i * 97 + t * 26 * (i % 2 ? 1 : -1)) % (rx * 1.4) + rx * 1.4) % (rx * 1.4); s += `<path d="M${f1(x)} ${f1(y)} h${30 + (i % 3) * 18}" stroke="#fff4d8" stroke-width="3" opacity="${f2(.25 + .3 * (.5 + .5 * Math.sin(t * 2.3 + i * 1.9)))}"/>`; }
    if (o.ripple !== undefined && o.ripple >= 0 && o.ripple < 3) {
      const bx = o.rx !== undefined ? o.rx : cx, by = o.ry !== undefined ? o.ry : cy;
      for (let j = 0; j < 3; j++) { const p = (o.ripple - j * .35) / 2.2; if (p <= 0 || p >= 1) continue; s += `<ellipse cx="${f1(bx)}" cy="${f1(by)}" rx="${f1(14 + p * 170)}" ry="${f1(4 + p * 36)}" fill="none" stroke="#fff6e0" stroke-width="${f1(4 - p * 2.5)}" opacity="${f2((1 - p) * .85)}"/>`; }
    }
    return s + `</g><circle cx="${SUN.lamp}" cy="520" r="${f1(70 + Math.sin(t * 3.1) * 3)}" fill="url(#gGlow)" opacity=".25"/>`;
  };

  // ═══════════════════════ 7. HONEY SHELF (overlay for Ep1's shopBack) ═══════════════════════
  const HONEY = { x0: 1040, x1: 1330, y: 400 };
  const honeyJar = (x, y) => `<g transform="translate(${f1(x)} ${y})"><path d="M-18 0 Q-22 -30 -14 -44 H14 Q22 -30 18 0Z" fill="#f0a830" stroke="${OUT}" stroke-width="3"/><path d="M-12 -6 Q-15 -26 -9 -36" stroke="#ffd36a" stroke-width="4" fill="none" opacity=".8"/><path d="M-17 -44 Q-20 -54 -10 -56 H10 Q20 -54 17 -44Z" fill="#fbf1d6" stroke="${OUT}" stroke-width="2.5"/><path d="M-15 -46 H15" stroke="#c43b3b" stroke-width="3"/><path transform="translate(0 -20)" d="M-8 0 L-4 -7 L4 -7 L8 0 L4 7 L-4 7Z" fill="#fff4cc" stroke="#c9861e" stroke-width="2"/></g>`;
  SETS.shopHoney = (o = {}) => {
    const n = clamp(Math.round(o.jars === undefined ? 6 : o.jars), 0, 6), { x0, x1, y } = HONEY;
    let s = `<rect x="${x0 + 8}" y="${y - 118}" width="${x1 - x0 - 16}" height="118" rx="6" fill="#f6d36a" stroke="${OUT}" stroke-width="3.5" opacity=".9"/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const hx = x0 + 34 + c * 40 + (r % 2) * 20, hy = y - 96 + r * 34; if (hx > x1 - 20) continue; s += `<path transform="translate(${hx} ${hy})" d="M-16 0 L-8 -14 L8 -14 L16 0 L8 14 L-8 14Z" fill="#f9df8a" stroke="#d9a62a" stroke-width="2"/>`; }
    s += sign((x0 + x1) / 2, y - 130, 200, 46, 'HONEY', { size: 30, bg: '#fff2c0', trim: '#c9961e' });
    s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="16" rx="4" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/><path d="M${x0 + 24} ${y + 16} l12 24 M${x1 - 24} ${y + 16} l-12 24" stroke="#7a5434" stroke-width="8"/>`;
    for (let i = 0; i < 6; i++) {
      const jx = x0 + 26 + i * (x1 - x0 - 52) / 5;
      if (i < n) s += honeyJar(jx, y);
      else s += `<ellipse cx="${f1(jx)}" cy="${y - 1}" rx="17" ry="4" fill="none" stroke="#d99a2a" stroke-width="2.5" opacity=".8"/><path d="M${f1(jx + 6)} ${y + 2} q2 8 0 12" stroke="#e8a830" stroke-width="3" opacity=".8"/>`;
    }
    if (o.soldOut || (o.soldOut === undefined && n === 0)) s += `<g transform="translate(${(x0 + x1) / 2} ${y + 30}) rotate(-5)"><path d="M-40 -14 L0 -30 L40 -14" stroke="${OUT}" stroke-width="2.5" fill="none"/><rect x="-62" y="-14" width="124" height="36" rx="5" fill="#fff6dc" stroke="${OUT}" stroke-width="3"/>${label(0, 11, 'SOLD OUT', 20, '#c43b3b', { font: 'Nunito', max: 108 })}</g>`;
    return s;
  };

  // ═══════════════════════ 8. LIBRARY AT DUSK (overlay on Ep1's libBack) ═══════════════════════
  const LAMP = { x: 1300, y: 330 };
  SETS.libDusk = () => {
    let s = `<defs>${grade('s2DuskF', [.74, .56, .5], [.03, .01, .03])}${lg('s2DuskSky', [[0, '#3a3a78'], [.45, '#a8669a'], [.8, '#f09a62'], [1, '#f8c070']])}${rg('s2DuskLamp', [[0, '#ffd890', .62], [.35, '#ffb860', .26], [1, '#ff9a40', 0]])}${rg('s2DuskVig', [[.5, '#1a0c06', 0], [1, '#1a0c06', .45]])}</defs>`;
    s += `<g filter="url(#s2DuskF)">${SETS.libBack()}</g>`;
    // dusk sky in the arched window
    s += `<path d="M860 520 V160 Q960 40 1060 160 V520Z" fill="url(#s2DuskSky)"/>`;
    s += `<path d="M860 520 V470 Q900 440 930 460 Q960 420 1000 450 Q1030 430 1060 460 V520Z" fill="#3a2a3a"/>`;
    s += star4(900, 150, .7) + star4(1030, 200, .5) + `<path d="M1010 118 A26 26 0 1 0 1010 166 A20 20 0 1 1 1010 118Z" fill="#fff0c0"/>`;
    s += `<path d="M860 520 V160 Q960 40 1060 160 V520Z" fill="none" stroke="${OUT}" stroke-width="7"/><path d="M960 80 V520 M860 300 H1060" stroke="#3a2418" stroke-width="7"/>`;
    s += `<path d="M860 520 L780 1100 L1280 1100 L1060 520Z" fill="#f8a868" opacity=".08"/>`;
    // hanging oil lamp + its warm pool on the shelves
    s += `<rect x="-400" y="-300" width="2800" height="1700" fill="url(#s2DuskVig)"/>`;
    s += `<circle cx="${LAMP.x}" cy="${LAMP.y + 40}" r="620" fill="url(#s2DuskLamp)"/>`;
    s += `<path d="M${LAMP.x} -300 V${LAMP.y - 60}" stroke="${OUT}" stroke-width="5"/><path d="M${LAMP.x} -300 V${LAMP.y - 60}" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="6 5"/>`;
    s += `<g transform="translate(${LAMP.x} ${LAMP.y})"><path d="M-34 -60 H34 L24 -44 H-24Z" fill="#b0802a" stroke="${OUT}" stroke-width="4"/><path d="M-22 -44 Q-34 0 -16 30 H16 Q34 0 22 -44Z" fill="#fff0c0" fill-opacity=".85" stroke="${OUT}" stroke-width="4"/><path d="M0 18 C-8 10 -7 -2 0 -14 C7 -2 8 10 0 18Z" fill="#ffb33a"/><path d="M-30 30 H30 L22 52 H-22Z" fill="#c9961e" stroke="${OUT}" stroke-width="4"/><circle cx="0" cy="58" r="7" fill="#c9961e" stroke="${OUT}" stroke-width="3"/></g>`;
    return s;
  };
  SETS.libDuskDesk = () => `<defs>${grade('s2DuskDF', [.86, .7, .62], [.03, .01, .02])}</defs><g filter="url(#s2DuskDF)">${SETS.libDesk()}</g><path d="M440 846 H1480" stroke="#ffcf8a" stroke-width="4" opacity=".45"/>`;
  SETS.libDuskLive = (t) => { const k = noiseF(t, 9); return `<circle cx="${LAMP.x}" cy="${LAMP.y + 4}" r="${f1(110 + k * 14)}" fill="url(#gGlow)" opacity="${f2(.42 + .16 * k)}"/>`; };

  // ═══════════════════════ plates, scene composer, positions ═══════════════════════
  const PLATES = [
    ['lodge_back', BOX_O, () => SETS.lodgeBack(), 1.0],
    ['lodge_mid', BOX_O, () => SETS.lodgeMid(), 1.45],
    ['lodge_front', BOX_O, () => SETS.lodgeFront(), 1.2],
    ['ant_back', BOX_O, () => SETS.antBack(), 1.0],
    ['ant_mid', BOX_O, () => SETS.antMid(), 1.45],
    ['ant_front', BOX_O, () => SETS.antFront(), 1.2],
    ['deals_back', BOX_O, () => SETS.dealsBack(), 1.0],
    ['deals_mid', BOX_O, () => SETS.dealsMid(), 1.45],
    ['deals_mid_notag', BOX_O, () => SETS.dealsMid({ tag: false }), 1.45],
    ['deals_front', BOX_O, () => SETS.dealsFront(), 1.2],
    ['wsn_back', BOX_I, () => SETS.workshopNight(), 1.4],
    ['wsn_win', { x: WS.wx - 230, y: WS.wy - 230, w: 460, h: 560 }, () => SETS.workshopNightWin(), 1.4],
    ['wsn_front', BOX_I, () => SETS.workshopNightFront(), 1.2],
    ['post_back', BOX_O, () => SETS.postStepsBack(), 1.0],
    ['post_mid', BOX_O, () => SETS.postSteps(), 1.45],
    ['post_front', BOX_O, () => SETS.postStepsFront(), 1.2],
    ['post_sunset', { x: -240, y: -140, w: 2400, h: 1360 }, () => SETS.postSunset(), 1.5],
    ['shop_honey6', { x: 1020, y: 230, w: 330, h: 260 }, () => SETS.shopHoney({ jars: 6 }), 1.3],
    ['shop_honey0', { x: 1020, y: 230, w: 330, h: 260 }, () => SETS.shopHoney({ jars: 0 }), 1.3],
    ['lib_dusk', BOX_I, () => SETS.libDusk(), 1.3],
    ['lib_desk_dusk', BOX_I, () => SETS.libDuskDesk(), 1.3],
  ];
  // Ep1 plates the Ep2 scenes reuse: only registered if the shot list has not already defined them
  const EP1_REUSE = [
    ['shop_back', BOX_I, () => SETS.shopBack(), 1.3], ['shop_counter', BOX_I, () => SETS.shopCounter(), 1.3],
    ['lib_back', BOX_I, () => SETS.libBack(), 1.3], ['lib_desk', BOX_I, () => SETS.libDesk(), 1.3],
  ];
  const SCENES2 = {
    lodge: (t, c, inner, o) => W2(c, [[.4, P('lodge_back')], [1, P('lodge_mid') + SETS.lodgeLive(t, o) + inner], [1.2, P('lodge_front') + (o.front || '')]]),
    ant: (t, c, inner, o) => W2(c, [[.4, P('ant_back')], [1, P('ant_mid') + SETS.antLive(t, o) + inner], [1.2, P('ant_front') + (o.front || '')]]),
    deals: (t, c, inner, o) => W2(c, [[.4, P('deals_back')], [1, (o.tagLive ? P('deals_mid_notag') + SETS.dealsTag(t, o) : P('deals_mid')) + SETS.dealsLive(t) + inner], [1.2, P('deals_front') + (o.front || '')]]),
    workshop: (t, c, inner, o) => W2(c, [[1, P('wsn_back') + (o.window ? o.window + P('wsn_win') : '') + inner + P('wsn_front') + (o.front || '') + SETS.workshopNightLive(t, o)]]),
    steps: (t, c, inner, o) => W2(c, [[.45, P('post_back')], [1, P('post_mid') + SETS.postStepsDoor(o) + SETS.postStepsLive(t, o) + inner], [1.2, P('post_front') + (o.front || '')]]),
    sunset: (t, c, inner, o) => W2(c, [[1, P('post_sunset') + SETS.postSunsetLive(t, o) + inner]]),
    shopHoney: (t, c, inner, o) => W2(c, [[.85, P('shop_back') + (o.jars === 6 || o.jars === undefined ? P('shop_honey6') : o.jars === 0 && o.soldOut !== false ? P('shop_honey0') : SETS.shopHoney(o))], [1, inner + P('shop_counter') + (o.front || '')]]),
    libDusk: (t, c, inner, o) => W2(c, [[.8, P('lib_dusk') + SETS.libDuskLive(t)], [1, inner + P('lib_desk_dusk') + (o.front || '')]]),
  };
  SETS.ep2 = {
    BOX: { out: BOX_O, in: BOX_I },
    plates(only) {
      const names = [];
      for (const [n, box, fn, k] of PLATES) if (!only || only.includes(n)) { definePlate(n, box, fn, k); names.push(n); }
      for (const [n, box, fn, k] of EP1_REUSE) if ((!only || only.includes(n)) && !PLATE_DEFS[n]) { definePlate(n, box, fn, k); names.push(n); }
      return names;
    },
    // which plates each scene needs (pass to boot(..., only) or SETS.ep2.plates(only))
    platesFor: { lodge: ['lodge_back', 'lodge_mid', 'lodge_front'], ant: ['ant_back', 'ant_mid', 'ant_front'], deals: ['deals_back', 'deals_mid', 'deals_mid_notag', 'deals_front'], workshop: ['wsn_back', 'wsn_win', 'wsn_front'], steps: ['post_back', 'post_mid', 'post_front'], sunset: ['post_sunset'], shopHoney: ['shop_back', 'shop_counter', 'shop_honey6', 'shop_honey0'], libDusk: ['lib_dusk', 'lib_desk_dusk'] },
    scene(name, t, c, inner = '', o = {}) { return SCENES2[name](t, c, inner, o); },
    at: {
      lodge: { ground: 930, standX: [-350, 1600], door: [1180, 752, 78], chimney: [1414, 392], bench: { top: 772, x0: 250, x1: 880 }, nailBox: [715, 771], planks: [-235, 235], pond: [742, 880], stand: { benny: 1000, barnaby: 620 } },
      ant: { ground: 965, path: [888, 934], antY: 912, entrance: [980, 1200, 650, 880], sign: [1090, 585], jibTip: [1572, 268], crate: [1572, 600], gears: [[1480, 330, 52], [1576, 404, 34]] },
      deals: { ground: 960, stall: [560, 1440], counterTop: 690, marquee: [1000, 140], hook: [1650, 306], tag: [1650, 509], tagBox: [1538, 340, 1762, 678], ball: [1650, 726, 42], stand: { felix: 1480, customer: 900 } },
      workshop: { ground: 900, sammyPop: [WS.wx, 640, 1.3], window: { cx: WS.wx, cy: WS.wy, r: WS.wr, x0: WS.wx - WS.wr, y0: WS.wy - WS.wr, x1: WS.wx + WS.wr, y1: WS.wy + WS.wr, sill: 548 }, candle: [WS.lx, WS.ly], fort: { x0: 812, x1: 1348, top: 676, floor: 900, sit: 1080 } },
      steps: { ground: PS.street, door: [PS.door, PS.dTop, PS.porch, PS.dw], porch: PS.porch, step2: PS.s2, step1: PS.s1, steps: [460, 1740], sit: [700, 950, 1250, 1500], windows: [[560, 380, 860, 640], [1340, 380, 1640, 640]], corner: PS.corner, bell: [PS.door + PS.dw / 2 + 20, PS.dTop - 20] },
      sunset: { ground: 900, sun: [SUN.x, SUN.y], lamp: SUN.lamp, post: [960, 820, 1.3], windows: [[804, 651, 143, 117], [1129, 651, 143, 117]], puddle: SUN.pud, wide: [960, 540, 1.0], close: [1150, 790, 1.6] },
      shopHoney: { shelf: [HONEY.x0, HONEY.x1, HONEY.y], sign: [1185, 270] },
      libDusk: { lamp: [LAMP.x, LAMP.y], owl: [520, 846, 1.25] },
    },
  };
})();
