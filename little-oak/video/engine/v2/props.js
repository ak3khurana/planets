// v2/props.js: folk-modern art style (style 2). Overrides take effect only when STYLE_V2 is true.
// Props keep the exact signatures, options and anchor points of their style-1 versions.
'use strict';
if (STYLE_V2) {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, pat = STYLE.pat;
  const { rect, poly, fill, split } = GEO;

  // ───────── FELIX'S CART (live prop; sets.js cart(o)) ─────────
  // Same anchors as style 1 (local, origin at the ground between the wheels; Ep1 uses s .88 at x 1520 y 1010):
  // wheels at x ±170 (r 58, hub y -60); counter top y -250 (Sammy stands there in Act Two); velvet back x ±236 up to
  // y -522; awning y -630..-520; marquee centred y -672 (584 x 80); TODAY ONLY placard at (-320,-250) on a post;
  // CLOSED/OPEN flip sign at (180,-310); the pedestal + sparkle swing at (70,-250).
  // Options: t, swingSpin, wheelRot, closed 0..1, noPlacard, noSwing, swingBroken.
  // Felix's glamour is told with pattern and a plum/magenta accent on muted fields, never with neon.
  const CART = { body: PAL.plum, bodyLit: PAL.plumLit, bodyDk: PAL.plumDk, velvet: '#4d3450', velvetLit: '#5d4060', gold: PAL.ochre, goldLit: PAL.ochreLit, rose: PAL.roseLit };
  cart = function (o) {
    const t = o.t || 0, sp = o.swingSpin || 0, wr = o.wheelRot || 0;
    let s = '';
    const wheel = x => {
      let w = `<g transform="translate(${x} -60) rotate(${f2(wr)})"><circle r="58" fill="${PAL.woodDk}"/><circle r="50" fill="${PAL.wood}"/>` + lune(0, 0, 50, 50, 150, 330, PAL.woodLit) + `<circle r="41" fill="${dk(PAL.woodDk, .1)}"/>`;
      for (let i = 0; i < 8; i++) w += `<path transform="rotate(${i * 22.5})" d="M-42 -3.5H42V3.5H-42Z" fill="${i % 2 ? PAL.woodLit : PAL.wood}"/>`;
      w += `<circle r="12" fill="${CART.gold}"/>` + lune(0, 0, 12, 12, 150, 330, CART.goldLit) + `<circle r="4" fill="${PAL.woodDk}"/>`;
      return w + `</g>`;
    };
    // base box: plum, lit face + shade side, a gold zigzag band and a row of twinkling gem studs
    const base = poly([[-250, -80], [250, -80], [262, -250], [-262, -250]]);
    s += fill(base, CART.body) + split(base, poly([[150, -260], [270, -260], [270, -70], [140, -70]]), CART.bodyDk) + pat(base, 'lattice', 'd', .1);
    s += fill(rect(-262, -250, 524, 14), CART.bodyLit);
    s += fill(rect(-246, -122, 492, 12), CART.gold) + fill(rect(-252, -226, 504, 12), CART.gold);
    s += `<path d="M-246 -110${Array.from({ length: 25 }, (_, i) => `L${-246 + (i + 1) * 20.5} ${i % 2 ? -110 : -100}`).join('')}" stroke="${CART.goldLit}" stroke-width="3" fill="none" opacity=".7"/>`;
    for (let i = 0; i < 7; i++) { const c = [PAL.roseLit, PAL.honeyLit, PAL.tealLit][i % 3], cx = -210 + i * 70; s += `<g opacity="${f2(.75 + .25 * Math.sin(t * 2 + i))}"><path d="M${cx} -177L${cx + 12} -165L${cx} -153L${cx - 12} -165Z" fill="${c}"/><path d="M${cx} -177L${cx + 12} -165L${cx} -165Z" fill="${lit(c, .4)}"/></g>`; }
    s += wheel(-170) + wheel(170);
    // the velvet back panel with painted stars (keeps the stall from being see-through)
    s += fill(rect(-236, -522, 472, 272), CART.velvet) + pat(rect(-236, -522, 472, 272), 'seeds', 'l', .08);
    s += `<path d="M-236 -522Q-160 -470 -80 -522Q0 -470 80 -522Q160 -470 236 -522V-500H-236Z" fill="${CART.velvetLit}"/>`;
    for (let i = 0; i < 9; i++) { const sx = -200 + (i * 53) % 400, sy = -300 - (i * 71) % 190, k = .6 + (i % 3) * .2; s += `<path transform="translate(${sx} ${sy}) scale(${k})" d="M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z" fill="${PAL.honeyLit}" opacity="${f2(.55 + .35 * Math.sin(t * 2.4 + i))}"/>`; }
    // posts
    s += fill(rect(-247, -522, 14, 272), PAL.wood) + fill(rect(-240, -522, 7, 272), PAL.woodDk) + fill(rect(233, -522, 14, 272), PAL.wood) + fill(rect(240, -522, 7, 272), PAL.woodDk);
    // awning: scallops in muted coral / gold / plum, each split lit/shade; a dotted gold top band
    const n = 10;
    for (let i = 0; i < n; i++) {
      const x0 = -290 + i * 58, x1 = x0 + 58, c = [PAL.coral, CART.gold, CART.bodyLit][i % 3];
      const yb = -500 + Math.sin(t * 2 + i) * 3;
      const d = `M${x0 + 10} -600L${x1 + 10} -600L${x1} -520Q${x0 + 29} ${f1(yb)} ${x0} -520Z`;
      s += fill(d, c) + split(d, poly([[x0 + 39, -604], [x1 + 12, -604], [x1 + 2, -490], [x0 + 29, -490]]), dk(c, .14));
    }
    s += fill(poly([[-280, -600], [300, -600], [290, -630], [-270, -630]]), CART.gold) + pat(poly([[-280, -600], [300, -600], [290, -630], [-270, -630]]), 'dots', 'l', .5);
    // marquee: a plum board with twinkling cream bulbs, lettered in honey and rose
    const closed = o.closed || 0;
    const mq = `FELIX'S ${closed > .5 ? 'FAST EXIT!' : 'FAST DEALS'}`, mqSize = f1(fitSize(mq.replace("'", '’'), 520, 40, 'Fraunces', 900, 1));
    s += `<g transform="translate(0 -672)">` + fill(rect(-292, -40, 584, 80), CART.bodyDk) + fill(rect(-292, -40, 584, 10), CART.body) + fill(rect(-282, -30, 564, 60), dk(CART.bodyDk, .12));
    for (let i = 0; i < 22; i++) { const u = i / 21, px = -276 + u * 552; s += `<circle cx="${f1(px)}" cy="-33" r="4.5" fill="${PAL.honeyLit}" opacity="${f2(.6 + .4 * Math.sin(t * 3 + i * .7))}"/><circle cx="${f1(px)}" cy="33" r="4.5" fill="${PAL.honeyLit}" opacity="${f2(.6 + .4 * Math.cos(t * 3 + i * .7))}"/>`; }
    s += `<text x="0" y="13" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${mqSize}" letter-spacing="1"><tspan fill="${PAL.honeyLit}">FELIX’S</tspan> <tspan fill="${CART.rose}">${closed > .5 ? 'FAST EXIT!' : 'FAST DEALS'}</tspan></text></g>`;
    // TODAY ONLY placard
    if (!o.noPlacard) s += `<g transform="translate(-320 -250) rotate(${f2(-8 + Math.sin(t * 3) * 2)})">` + fill(rect(-5, 36, 10, 86), PAL.woodDk) + fill(rect(-70, -40, 140, 80), PAL.honeyLit) + fill(rect(-70, 22, 140, 18), PAL.honey) + fill(rect(-62, -32, 124, 3), PAL.coral) + fill(rect(-62, 27, 124, 3), PAL.coral) + `<text x="0" y="-6" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="${PAL.vermDk}">TODAY</text><text x="0" y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="${PAL.vermDk}">ONLY!</text></g>`;
    // CLOSED / OPEN flip sign on the counter
    if (closed > 0) {
      const fl = Math.abs(Math.cos(closed * Math.PI)), c = closed > .5 ? PAL.verm : PAL.moss;
      s += `<g transform="translate(180 -310) scale(${f2(Math.max(.05, fl))} 1)">` + fill(rect(-70, -36, 140, 72), c) + fill(rect(-70, 16, 140, 20), dk(c, .16)) + `<text x="0" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="${PAL.milk}">${closed > .5 ? 'CLOSED' : 'OPEN'}</text></g>`;
    }
    // pedestal + sparkle swing
    if (!o.noSwing) {
      s += `<g transform="translate(70 -250)">` + fill(poly([[-50, 0], [-36, -60], [36, -60], [50, 0]]), CART.gold) + fill(poly([[8, 0], [10, -60], [36, -60], [50, 0]]), dk(CART.gold, .16)) + fill(rect(-40, -66, 80, 8), CART.goldLit);
      s += sparkleSwing(0, -60, 1, t, sp, o.swingBroken);
      s += `</g>`;
    }
    return place(o, s);
  };
  sparkleSwing = function (x, y, sc, t, spin = 0, broken = 0) {
    const k = Math.cos(spin);
    let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    s += `<g transform="scale(${f2(Math.max(.15, Math.abs(k)))} 1)">`;
    s += `<path d="M-60 0L-60 -180Q0 -240 60 -180L60 0" fill="none" stroke="${PAL.ochreDk}" stroke-width="10"/>`;
    s += `<path d="M-62 0L-62 -180Q0 -242 58 -182" fill="none" stroke="${PAL.goldLit}" stroke-width="4"/>`;
    s += `<path d="M-60 0L-60 -180Q0 -240 60 -180L60 0" fill="none" stroke="${PAL.milk}" stroke-width="3" stroke-dasharray="4 16" opacity=".8"/>`;
    s += `<path d="M-30 -196V-60M30 -196V-60" stroke="${PAL.ochre}" stroke-width="4"/>`;
    const seat = broken ? PAL.grey : PAL.rose;
    s += fill(rect(-44, -66, 88, 14), seat) + fill(rect(-44, -59, 88, 7), dk(seat, .14));
    s += `</g>`;
    for (let i = 0; i < 6; i++) { const a = t * 1.7 + i * 1.05, rr = 90 + Math.sin(t * 2 + i) * 14; const px = Math.cos(a) * rr, py = -110 + Math.sin(a) * rr * .7; const sz = 5 + 4 * (.5 + .5 * Math.sin(t * 5 + i * 2)); s += `<path transform="translate(${f1(px)} ${f1(py)})" d="M0 ${f1(-sz * 2)}L${f1(sz * .5)} ${f1(-sz * .5)}L${f1(sz * 2)} 0L${f1(sz * .5)} ${f1(sz * .5)}L0 ${f1(sz * 2)}L${f1(-sz * .5)} ${f1(sz * .5)}L${f1(-sz * 2)} 0L${f1(-sz * .5)} ${f1(-sz * .5)}Z" fill="${PAL.honeyLit}" opacity=".9"/>`; }
    return s + `</g>`;
  };
}
