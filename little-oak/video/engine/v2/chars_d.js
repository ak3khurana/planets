// v2/chars_d.js: folk-modern art style (style 2): Barnaby, Ada, ant workers, Bea, the cowrie, ladybug, mouse, snail.
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
// Each rig keeps the EXACT API of its style-1 version in engine/chars2.js (options, poses, moods, feet origin, anchors,
// the internal place() scale and the overall size), so every Episode 2 shot frames it the same way.
// No outlines: flat planes split lit (upper left) / shade (lower right), tapered two-tone limbs, tone-on-tone pattern
// only on big planes (the beaver's tail, the tool belt, the basket, the oat sack). No filters, no gradients except the
// soft cast shadow. The crowd extras (ant workers) avoid clip paths and use a cheap eye.
'use strict';
if (STYLE_V2) {
  (function () {
    const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mixC = STYLE.mix, lune = STYLE.lune, luneD = STYLE.luneD, pat = STYLE.pat;
    const eyeV = STYLE.eye, browV = STYLE.brow;
    const { split } = GEO;
    const INK = PAL.ink, MOUTH = '#6b2a2f', TONGUE = '#e07a6a';
    const S = a => a.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    const polyD = a => 'M' + S(a) + 'Z';

    // ───────── shared helpers ─────────
    // soft warm cast shadow (same footprint as style 1's shadow())
    const shadowV = (x, y, rx, ry, o = .5) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${f2(Math.min(1, o * 1.45))}"/>`;
    // a tapered two-tone limb along a polyline: width w0 at the first point, w1 at the last; mitred at the joints;
    // the shade half lies on the side that faces the lower right. o.caps: round ends (o.capCol for the far end).
    function limbV(pts, w0, w1, col, sh, o = {}) {
      const n = pts.length, Lf = [], Rt = [], cl = [0];
      for (let i = 1; i < n; i++) cl.push(cl[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const tot = cl[n - 1] || 1;
      let sx = 0, sy = 0;
      const dir = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
      for (let i = 0; i < n; i++) {
        let nx, ny, k = 1;
        if (i === 0 || i === n - 1) { const d = i === 0 ? dir(pts[0], pts[1]) : dir(pts[n - 2], pts[n - 1]); nx = -d[1]; ny = d[0]; }
        else {
          const d1 = dir(pts[i - 1], pts[i]), d2 = dir(pts[i], pts[i + 1]);
          let tx = d1[0] + d2[0], ty = d1[1] + d2[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
          nx = -ty; ny = tx; k = 1 / Math.max(.55, nx * -d1[1] + ny * d1[0]);
        }
        const w = lerp(w0, w1, cl[i] / tot) / 2 * k;
        Lf.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); Rt.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
        sx += nx; sy += ny;
      }
      const shadeL = sx + sy > 0;
      let s = `<path d="M${S(Lf)}L${S(Rt.slice().reverse())}Z" fill="${col}"/>`;
      if (sh) s += `<path d="M${S(shadeL ? Lf : Rt)}L${S(pts.slice().reverse())}Z" fill="${sh}"/>`;
      if (o.caps) {
        const a = pts[0], b = pts[n - 1];
        s += `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(w0 / 2)}" fill="${col}"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(w1 / 2)}" fill="${o.capCol || col}"/>`;
      }
      return s;
    }
    // points along style 1's limb() curve: from (x1,y1) to (x2,y2), control at the midpoint + (bx,by)
    function quadPts(x1, y1, x2, y2, bx = 0, by = 14, n = 6) {
      const cx = (x1 + x2) / 2 + bx, cy = (y1 + y2) / 2 + by, p = [];
      for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; p.push([v * v * x1 + 2 * v * u * cx + u * u * x2, v * v * y1 + 2 * v * u * cy + u * u * y2]); }
      return p;
    }
    // knee point (same maths as chars2.js)
    function knee(a, b, h) {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [mx - dy / l * h, my + dx / l * h];
    }
    // a round two-tone knob (hands, antenna tips, paws): disc, shade lune, lit lune
    const knob = (x, y, r, col, shk = .2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}"/>` + lune(x, y, r, r, 315, 105, dk(col, shk)) + (r > 3.5 ? lune(x, y, r * .86, r * .86, 175, 255, lit(col, .16)) : '');
    // a cheap flat eye for the small cast and the crowds: no clip path. o: look, blink, lid, closed, pr, skin, sparkle, ink
    function eyeS(cx, cy, rx, ry, o = {}) {
      const ink = o.ink || INK, close = clamp(Math.max(o.blink || 0, o.lid || 0));
      if (o.closed || close > .93) return eyeV(cx, cy, rx, ry, { closed: o.closed === 'happy' ? 'happy' : true, ink, sw: o.sw });
      const lk = o.look || [0, 0], pr = o.pr || rx * .62;
      const px = cx + clamp(lk[0], -1, 1) * (rx - pr) * .92, py = cy + clamp(lk[1], -1, 1) * (ry - pr) * .8;
      let s = `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${PAL.eyeW}"/>` + lune(cx, cy, rx, ry, 330, 150, '#e9dcc4');
      s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${ink}"/>`;
      if (o.sparkle) s += `<path d="M${f1(px)} ${f1(py - pr * .8)}L${f1(px + pr * .2)} ${f1(py - pr * .2)}L${f1(px + pr * .8)} ${f1(py)}L${f1(px + pr * .2)} ${f1(py + pr * .2)}L${f1(px)} ${f1(py + pr * .8)}L${f1(px - pr * .2)} ${f1(py + pr * .2)}L${f1(px - pr * .8)} ${f1(py)}L${f1(px - pr * .2)} ${f1(py - pr * .2)}Z" fill="#fff3c4"/>`;
      s += `<circle cx="${f1(px + pr * .34)}" cy="${f1(py - pr * .36)}" r="${f1(pr * .36)}" fill="#fffdf6"/>`;
      if (close > .01) {
        // the lid: the top segment of the eye down to the chord at ly, in skin colour, with a darker lid edge
        const ly = cy - ry + 2 * ry * close, k = clamp((ly - cy) / ry, -.999, .999), a = Math.asin(k) * 180 / Math.PI;
        const hw = rx * Math.sqrt(1 - k * k);
        s += lune(cx, cy, rx + .4, ry + .4, 180 - a, a, o.skin || PAL.pip);
        s += `<path d="M${f1(cx - hw)} ${f1(ly)}H${f1(cx + hw)}" stroke="${o.lash || dk(o.skin || PAL.pip, .45)}" stroke-width="${f1(Math.max(1.2, rx * .26))}"/>`;
      }
      return s;
    }
    // eyelashes: small tapered ink wedges on the outer top of an eye (dir +1 right eye, -1 left eye)
    function lashesV(cx, cy, rx, ry, dir = 1, n = 3, col = INK) {
      let d = '';
      for (let i = 0; i < n; i++) {
        const a = (-70 + i * 22) * Math.PI / 180, ux = dir * Math.cos(a), uy = Math.sin(a);
        const x = cx + ux * rx * .92, y = cy + uy * ry * .92, px = -uy * 1.3, py = ux * 1.3;
        d += `M${f1(x + px)} ${f1(y + py)}L${f1(x + ux * 6.5)} ${f1(y + uy * 6.5 - 1)}L${f1(x - px)} ${f1(y - py)}Z`;
      }
      return `<path d="${d}" fill="${col}"/>`;
    }
    // a filled crescent smile along style 1's quadratic smile line (x1,y1) Q(cx,cy) (x2,y2); th = thickness at the middle
    const smileV = (x1, y1, cx, cy, x2, y2, th, col = INK) => `<path d="M${f1(x1)} ${f1(y1)}Q${f1(cx)} ${f1(cy + th)} ${f1(x2)} ${f1(y2)}Q${f1(cx)} ${f1(cy - th)} ${f1(x1)} ${f1(y1)}Z" fill="${col}"/>`;
    // four-point twinkle
    const star4 = (x, y, r, col, op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
    // a two-tone heart (left half lit, right half shade)
    const heartV = (x, y, r, col, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 10)})" opacity="${f2(op)}"><path d="M0 8C-12 0 -12 -9 -5 -9C-2 -9 0 -6 0 -4Z" fill="${lit(col, .14)}"/><path d="M0 8C12 0 12 -9 5 -9C2 -9 0 -6 0 -4Z" fill="${dk(col, .1)}"/></g>`;
    // brow angle pairs [left, right] (same table as chars2.js)
    const BROW = { happy: [0, 0], sorry: [-16, 16], worried: [-16, 16], determined: [16, -16], stern: [14, -14], surprised: [-6, 6], joy: [0, 0], proud: [-4, 4], bliss: [-8, 8], alarm: [-10, 10], squint: [12, 4], sleepy: [4, -4], awe: [-10, 10] };
    const bpairV = (lx, ly, rx, ry, w, a, th, col) => browV(lx, ly, w, a[0], th, col) + browV(rx, ry, w * 1.1, a[1], th * 1.05, col);
    // a "Z" for sleeping characters (same glyph as Sammy's)
    const zGlyph = (x, y, k, op, col = PAL.slate) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" d="M-6 -13H7L-1 -3H6V0H-7L1 -10H-6Z" fill="${col}" opacity="${f2(op)}"/>`;

    // ═════════════ BARNABY BEAVER ═════════════
    // Chestnut fur in two planes (shade split across the lower right of the body and head), a cream belly and muzzle,
    // a slate-brown paddle tail with a lattice of scales, a leather tool belt with a stitched hem, an ochre tape measure,
    // a hammer, a vermilion carpenter's pencil behind the ear, and big orange beaver teeth. Same anchors as style 1.
    const BV = { fur: '#8f5a35', far: '#7b4a2a', paw: PAL.bark, pawFar: PAL.barkDk, tan: '#eed4a5', tail: '#6e5547', belt: '#7b4a29' };
    BV.furDk = dk(BV.fur, .2); BV.furLit = lit(BV.fur, .17); BV.tanDk = dk(BV.tan, .12); BV.farDk = dk(BV.far, .2); BV.armN = lit(BV.fur, .07); BV.armNDk = dk(BV.fur, .07);
    function bvFootV(x, col) {
      const d = `M${x - 23} 0Q${x - 27} -14 ${x - 12} -16L${x + 12} -14Q${x + 31} -12 ${x + 31} -3Q${x + 28} 3 ${x + 22} 1Q${x + 18} 4 ${x + 13} 1Q${x + 8} 4 ${x + 3} 1Q${x - 10} 3 ${x - 23} 0Z`;
      return `<path d="${d}" fill="${col}"/><path d="M${x - 24} -3Q${x} -1 ${x + 31} -3Q${x + 28} 3 ${x + 22} 1Q${x + 18} 4 ${x + 13} 1Q${x + 8} 4 ${x + 3} 1Q${x - 10} 3 ${x - 23} 0Z" fill="${dk(col, .22)}"/>` +
        `<ellipse cx="${x + 7}" cy="-6" rx="3.6" ry="2.6" fill="${lit(col, .18)}"/><ellipse cx="${x + 15}" cy="-6.4" rx="3.6" ry="2.6" fill="${lit(col, .18)}"/><ellipse cx="${x + 23}" cy="-6" rx="3.4" ry="2.5" fill="${lit(col, .18)}"/>`;
    }
    function bvPencilV(x, y, rot) {
      return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})"><path d="M-28 -5.5H17V5.5H-28Z" fill="${PAL.verm}"/><path d="M-28 -5.5H17V-1.5H-28Z" fill="${PAL.vermLit}"/><path d="M-28 2H17V5.5H-28Z" fill="${PAL.vermDk}"/>` +
        `<path d="M17 -5.5L30 -1.6V1.6L17 5.5Z" fill="#efd5a5"/><path d="M17 0L30 0V1.6L17 5.5Z" fill="#dcbb87"/><path d="M26 -2.2L32 -.6V.6L26 2.2Z" fill="${INK}"/></g>`;
    }
    function bvLogV(cx, cy, nx) {
      const L = 82, r = 20;
      const d = `M${f1(cx - L)} ${f1(cy - r - 1)}H${f1(cx + L)}V${f1(cy + r + 1)}H${f1(cx - L)}Q${f1(cx - L - 10)} ${f1(cy)} ${f1(cx - L)} ${f1(cy - r - 1)}Z`;
      let g = `<path d="${d}" fill="${PAL.wood}"/>`;
      g += pat(d, 'hstripes', 'd', .12);
      g += `<path d="M${f1(cx - L - 3)} ${f1(cy - r - 1)}H${f1(cx + L)}V${f1(cy - r + 7)}H${f1(cx - L - 7)}Z" fill="${PAL.woodLit}"/>`;
      g += `<path d="M${f1(cx - L - 6)} ${f1(cy + r - 7)}H${f1(cx + L)}V${f1(cy + r + 1)}H${f1(cx - L)}Q${f1(cx - L - 3)} ${f1(cy + r - 2)} ${f1(cx - L - 6)} ${f1(cy + r - 7)}Z" fill="${PAL.woodDk}"/>`;
      g += `<ellipse cx="${f1(cx - 30)}" cy="${f1(cy + 3)}" rx="6" ry="4" fill="${PAL.bark}"/><ellipse cx="${f1(cx - 31)}" cy="${f1(cy + 2)}" rx="3" ry="2" fill="${PAL.woodDk}"/>`;
      // the bitten notch, bright fresh wood
      g += `<path d="M${f1(nx - 15)} ${f1(cy - r - 1)}Q${f1(nx)} ${f1(cy + 3)} ${f1(nx + 15)} ${f1(cy - r - 1)}Z" fill="#f2d9aa"/><path d="M${f1(nx)} ${f1(cy - 8)}Q${f1(nx + 9)} ${f1(cy - 10)} ${f1(nx + 15)} ${f1(cy - r - 1)}H${f1(nx + 6)}Z" fill="#dfbf88"/>`;
      // end grain: cream disc, shade crescent, two rings
      g += `<ellipse cx="${f1(cx + L)}" cy="${f1(cy)}" rx="10" ry="${r + 1}" fill="#efd5a3"/>` + lune(cx + L, cy, 10, r + 1, 320, 100, '#dcbb87');
      g += `<ellipse cx="${f1(cx + L)}" cy="${f1(cy)}" rx="5.4" ry="11.5" fill="none" stroke="${PAL.woodLit}" stroke-width="1.8"/><ellipse cx="${f1(cx + L)}" cy="${f1(cy)}" rx="1.8" ry="4" fill="${PAL.woodLit}"/>`;
      return g;
    }
    CH.barnaby = function (o) {
      const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
      const mood = o.mood || (pose === 'gnaw' ? 'determined' : pose === 'shrug' ? 'sorry' : 'happy');
      const gnaw = pose === 'gnaw';
      const breathe = Math.sin(t * 2.1) * 1.8;
      let s = shadowV(-18, 2, 104, 14, .5);
      // flat paddle tail: slate-brown, lattice scales, lit along the top, shade along the bottom
      const tw = Math.sin(t * 1.3) * 2.5 - (o.tailSlap ? Math.abs(Math.sin(t * 9)) * 14 * o.tailSlap : 0);
      s += `<g transform="translate(-48 -20) rotate(${f2(-8 + tw)})">`;
      s += `<path d="M12 -14Q-12 -17 -36 -12L-36 12Q-12 16 12 13Z" fill="${BV.far}"/><path d="M12 4Q-12 8 -36 4L-36 12Q-12 16 12 13Z" fill="${BV.farDk}"/>`;
      const td = 'M-152 0a64 29 0 1 0 128 0a64 29 0 1 0 -128 0Z';
      s += `<ellipse cx="-88" cy="0" rx="64" ry="29" fill="${BV.tail}"/>`;
      s += pat(td, 'lattice', 'd', .26);
      s += lune(-88, 0, 64, 29, 20, 160, dk(BV.tail, .2)) + lune(-88, 0, 60, 26, 196, 300, lit(BV.tail, .14));
      s += `<path d="M-138 -10Q-100 -26 -54 -18Q-98 -20 -138 -10Z" fill="${lit(BV.tail, .32)}" opacity=".8"/></g>`;
      s += bvFootV(-26, PAL.barkDk) + bvFootV(20, PAL.bark);
      s += `<g transform="translate(0 ${f2(breathe * .5)})">`;
      const logX = 50;
      const H = {
        idle: [[-62, -88], [66, -90]],
        point: [[-50, -84], [122, -196]],
        shrug: [[-100, -176], [106, -178]],
        wave: [[-62, -88], [96 + Math.sin(t * 9) * 12, -252]],
        gnaw: [[logX - 70, -145], [logX + 66, -145]],
      }[pose] || [[-62, -88], [66, -90]];
      const shF = [-42, -144], shN = [40, -144];
      const paw = (h, near) => {
        const c = near ? BV.paw : BV.pawFar;
        return knob(h[0], h[1], 13.6, c, .24) + `<path d="M${f1(h[0] - 4.6)} ${f1(h[1] - 11.4)}l1 6.4l1 -6.4ZM${f1(h[0] + 2.4)} ${f1(h[1] - 12.2)}l1 6.4l1 -6.4Z" fill="${dk(c, .38)}"/>`;
      };
      const arm = (sh, h, bx, near) => limbV(quadPts(sh[0], sh[1], h[0], h[1], bx, 16), 23, 19, near ? BV.armN : BV.far, near ? BV.armNDk : BV.farDk, { caps: true }) + paw(h, near);
      if (!gnaw) s += arm(shF, H[0], -8, false);
      // body: chestnut, a diagonal shade plane on the right, a lit plane upper left; the cream belly with its own shade
      const bodyD = 'M-63.5 -36C-79 -98 -55 -171.5 0 -173.5C55 -171.5 77 -98 65.5 -36C59.5 -4.5 -57.5 -4.5 -63.5 -36Z';
      s += `<path d="${bodyD}" fill="${BV.fur}"/>`;
      s += split(bodyD, polyD([[24, -182], [90, -182], [90, 4], [-16, 4]]), BV.furDk);
      s += split(bodyD, polyD([[-90, -182], [-8, -182], [-52, -96], [-90, -74]]), BV.furLit);
      const bellyD = 'M-2 -150C30 -150 46 -112 44 -76C42 -42 26 -22 6 -22C-18 -22 -30 -46 -30 -82C-30 -118 -26 -150 -2 -150Z';
      s += `<path d="${bellyD}" fill="${BV.tan}"/>` + split(bellyD, polyD([[22, -156], [52, -156], [52, -16], [0, -16]]), BV.tanDk);
      // fur ticks: small tapered wedges on the flanks and the belly
      s += `<path d="M-50 -121l-9 -5l1 4ZM-55 -101l-9 -3l1.4 3.6ZM49 -127l8 -5l-1 4ZM56 -108l8 -3l-1.2 3.4Z" fill="${dk(BV.fur, .3)}"/>`;
      s += smileV(-8, -138, -4, -133, 0, -138, 1.4, BV.tanDk) + smileV(6, -120, 10, -115, 14, -120, 1.4, BV.tanDk);
      // leather tool belt: lit top strip, shade bottom strip, a cream running stitch, ochre buckle, loop
      const beltD = 'M-68 -81Q2 -61 70 -81L68 -60Q2 -40 -66 -60Z';
      s += `<path d="${beltD}" fill="${BV.belt}"/>` + pat(beltD, 'stripes', 'd', .12);
      s += `<path d="M-68 -81Q2 -61 70 -81L69.6 -76Q2 -56 -67.6 -76Z" fill="${lit(BV.belt, .16)}"/><path d="M-66.4 -64.6Q2 -44.6 68.4 -64.6L68 -60Q2 -40 -66 -60Z" fill="${dk(BV.belt, .22)}"/>`;
      s += `<path d="M-61 -72.5Q2 -53.5 63 -72.5" stroke="${PAL.ochreLit}" stroke-width="1.8" stroke-dasharray="4.5 3.5" fill="none" opacity=".85"/>`;
      s += `<path d="M-9.5 -74.5H15.5V-51.5H-9.5Z" fill="${PAL.ochreDk}"/><path d="M-9.5 -74.5H13V-54H-9.5Z" fill="${PAL.ochre}"/><path d="M-9.5 -74.5H13L-9.5 -54Z" fill="${PAL.ochreLit}"/><path d="M-2.5 -67.5H8.5V-58.5H-2.5Z" fill="${BV.belt}"/>`;
      // tape measure: ochre case (lit face over a shade face), slate dial, a pale tongue
      s += `<g transform="translate(-36 -60) rotate(-8)"><rect x="-14" y="-13" width="28" height="27" rx="7.5" fill="${PAL.ochreDk}"/><rect x="-14" y="-13" width="25" height="24" rx="7" fill="${PAL.honey}"/>` +
        `<path d="M-14 -6Q-14 -13 -7 -13H6Z" fill="${PAL.honeyLit}"/><circle cx="-1" cy="-1" r="6.6" fill="${PAL.slate}"/>` + lune(-1, -1, 6.6, 6.6, 315, 105, PAL.slateDk) + `<circle cx="-3" cy="-3" r="1.8" fill="${PAL.milk}" opacity=".75"/>` +
        `<path d="M-14 8.5H-21V14.5H-12V11.5H-14Z" fill="${PAL.honeyLit}"/><path d="M-21 12.5H-12V14.5H-21Z" fill="${PAL.ochre}"/></g>`;
      // hammer hanging from a belt loop: lit/shade handle, warm-grey head with a claw
      s += `<g transform="translate(48 -70) rotate(10)"><rect x="-5.5" y="0" width="11" height="53" rx="4" fill="${PAL.wood}"/><path d="M-5.5 4Q-5.5 0 -1.5 0H0V53H-1.5Q-5.5 53 -5.5 49Z" fill="${PAL.woodLit}"/>` +
        `<path d="M-15 -10H10Q17 -10 18 -4.5V4H-15Z" fill="${PAL.grey}"/><path d="M-15 -10H10Q17 -10 18 -4.5H-15Z" fill="${PAL.greyL}"/><path d="M-15 1H18V4H-15Z" fill="${PAL.greyD}"/>` +
        `<path d="M-14 -10C-20 -10 -24 -12.5 -26 -17C-23 -11 -20 -8 -14 -6.5Z" fill="${PAL.grey}"/><path d="M-14 -3C-20 -3 -24.5 -5 -27 -9.5C-24 -1.5 -20 1.5 -14 2Z" fill="${PAL.greyD}"/></g>`;
      s += `<path d="M39.5 -76.5H54.5V-62.5H39.5Z" fill="${dk(BV.belt, .3)}"/><path d="M39.5 -76.5H54.5V-73H39.5Z" fill="${BV.belt}"/>`;
      if (gnaw) s += arm(shF, H[0], -6, false);
      // head
      const hx = 10, hy = -214 + (gnaw ? 12 : 0) + (o.headDy || 0) + breathe * .3;
      s += `<g transform="rotate(${f2(o.tilt || 0)} ${hx} ${hy + 44})">`;
      s += knob(hx - 38, hy - 40, 14.2, BV.far, .2) + `<circle cx="${hx - 38}" cy="${hy - 40}" r="7" fill="${PAL.barkDk}"/>`;
      s += bvPencilV(hx + 24, hy - 61, -18);
      const headD = `M${hx - 57.5} ${hy + 4}C${hx - 61.5} ${hy - 41} ${hx - 22} ${hy - 59.5} ${hx + 8} ${hy - 57.5}C${hx + 45} ${hy - 55.5} ${hx + 65.5} ${hy - 28} ${hx + 63.5} ${hy + 6}C${hx + 61.5} ${hy + 41} ${hx + 32} ${hy + 55.5} ${hx + 2} ${hy + 53.5}C${hx - 31} ${hy + 51.5} ${hx - 55.5} ${hy + 35} ${hx - 57.5} ${hy + 4}Z`;
      s += `<path d="${headD}" fill="${BV.fur}"/>`;
      s += split(headD, luneD(hx + 2, hy - 2, 64, 58, 14, 142), BV.furDk);
      s += split(headD, luneD(hx, hy - 4, 64, 58, 188, 268), BV.furLit);
      // cheek tuft and the hair tuft on top
      s += `<path d="M${hx - 55} ${hy + 13}q-11 4 -11 13q5 -2 8.5 -3.4q-4 7.6 -1 12.6q5.6 -5 10 -10.6Z" fill="${BV.furDk}"/>`;
      s += `<path d="M${hx - 9} ${hy - 55}Q${hx - 9} ${hy - 72} ${hx + 3} ${hy - 67.5}Q${hx + 8} ${hy - 80} ${hx + 18.5} ${hy - 64.5}Q${hx + 10} ${hy - 56} ${hx + 2} ${hy - 55}Z" fill="${dk(BV.fur, .12)}"/><path d="M${hx - 9} ${hy - 55}Q${hx - 9} ${hy - 72} ${hx + 3} ${hy - 67.5}L${hx + 2} ${hy - 55}Z" fill="${BV.fur}"/>`;
      // muzzle
      s += `<ellipse cx="${hx + 36}" cy="${hy + 20}" rx="32" ry="23" fill="${BV.tan}"/>` + lune(hx + 36, hy + 20, 32, 23, 335, 125, BV.tanDk);
      s += STYLE.blush(hx + 2, hy + 14, 2.1, { op: .6 + (o.blush || 0) * .3 });
      // eyes
      const eo = { look: o.look || (gnaw ? [.5, .7] : [0, 0]), blink: o.blink || 0, skin: BV.fur, lash: dk(BV.fur, .5), ink: INK };
      if (mood === 'joy') eo.closed = 'happy';
      if (o.closed) eo.closed = o.closed;
      const wide = mood === 'surprised' ? 1.15 : 1;
      eo.lid = o.lid !== undefined ? o.lid : mood === 'determined' ? .28 : mood === 'sorry' ? .12 : 0;
      s += eyeV(hx - 2, hy - 16, 10.5 * wide, 13 * wide, { ...eo, pr: 6.8 * wide, skin: BV.furLit }) + eyeV(hx + 25, hy - 17, 11.5 * wide, 14 * wide, { ...eo, pr: 7.6 * wide });
      const bl = mood === 'surprised' ? -5 : 0;
      s += bpairV(hx - 2, hy - 35 + bl, hx + 26, hy - 37 + bl, 17, BROW[mood] || [0, 0], 5.4, PAL.barkDk);
      // nose (dark, with a lit plane and a glint), mouth, teeth
      s += `<path d="M${hx + 26} ${hy + 6}Q${hx + 40} ${hy - 4} ${hx + 55} ${hy + 6}Q${hx + 54} ${hy + 16} ${hx + 40} ${hy + 18}Q${hx + 27} ${hy + 16} ${hx + 26} ${hy + 6}Z" fill="${PAL.inkSoft}"/>`;
      s += `<path d="M${hx + 26} ${hy + 6}Q${hx + 40} ${hy - 4} ${hx + 55} ${hy + 6}Q${hx + 40} ${hy + 2} ${hx + 26} ${hy + 6}Z" fill="${lit(PAL.inkSoft, .25)}"/><ellipse cx="${hx + 35}" cy="${hy + 4.5}" rx="4" ry="1.8" fill="${PAL.milk}" opacity=".7"/>`;
      const jaw = gnaw ? .3 + .34 * Math.abs(Math.sin(t * 29)) : talk;
      const tdx = gnaw ? Math.sin(t * 47) * 1.2 : 0;
      if (jaw > .06) {
        s += `<path d="M${hx + 22} ${hy + 24.5}Q${hx + 40} ${hy + 20.5} ${hx + 58} ${hy + 24.5}Q${hx + 56} ${f1(hy + 35 + jaw * 16)} ${hx + 40} ${f1(hy + 37 + jaw * 18)}Q${hx + 24} ${f1(hy + 35 + jaw * 16)} ${hx + 22} ${hy + 24.5}Z" fill="${MOUTH}"/>`;
        if (jaw > .3) s += `<ellipse cx="${hx + 44}" cy="${f1(hy + 31 + jaw * 15)}" rx="8.5" ry="4" fill="${TONGUE}"/>`;
      }
      s += `<path d="M${hx + 40} ${hy + 17}V${hy + 23}M${hx + 21} ${hy + 21}Q${hx + 31} ${hy + 30} ${hx + 40} ${hy + 23}Q${hx + 49} ${hy + 30} ${hx + 59} ${hy + 21}" stroke="${dk(BV.tan, .6)}" stroke-width="2.8" fill="none"/>`;
      const tooth = x => `<rect x="${x}" y="${hy + 24.5}" width="9.2" height="21.5" rx="2.8" fill="${PAL.beak}"/><rect x="${x}" y="${hy + 24.5}" width="4" height="21.5" rx="2" fill="#f4c46c"/><path d="M${x} ${hy + 41}H${x + 9.2}V${hy + 43.5}Q${x + 9.2} ${hy + 46} ${x + 6.4} ${hy + 46}H${x + 2.8}Q${x} ${hy + 46} ${x} ${hy + 43.5}Z" fill="${PAL.beakDk}"/>`;
      const teeth = `<g transform="translate(${f2(tdx)} 0)">${tooth(hx + 30.6)}${tooth(hx + 40.2)}</g>`;
      s += teeth;
      s += `<path d="M${hx + 61} ${hy + 14}l20 -6M${hx + 62} ${hy + 20}l21 1M${hx + 14} ${hy + 16}l-14 -3M${hx + 14} ${hy + 22}l-14 2" stroke="${dk(BV.fur, .45)}" stroke-width="1.8" opacity=".7"/>`;
      // near ear
      s += knob(hx + 40, hy - 49, 14.2, BV.fur, .22) + `<circle cx="${hx + 40}" cy="${hy - 49}" r="7" fill="${PAL.barkDk}"/>` + lune(hx + 40, hy - 49, 7, 7, 300, 60, dk(PAL.barkDk, .25));
      s += `</g>`;
      if (gnaw) {
        const lY = hy + 55 + Math.sin(t * 31) * 1.3;
        s += bvLogV(logX, lY, hx + 40 + tdx) + teeth;
        s += paw([logX - 70, lY + 2], false);
        s += arm(shN, [logX + 66, lY + 2], 8, true);
        const tx = hx + 40, ty = lY - 18;
        for (let i = 0; i < 12; i++) {
          const p = ((t * 1.9 + i / 12) % 1 + 1) % 1, T = p * .8;
          const fw = i % 3 !== 0, vx = fw ? 90 + hash(i * 3.3 + 1) * 230 : -70 - hash(i * 3.3 + 1) * 150, vy = -70 - hash(i * 5.1 + 2) * 150;
          const x = tx + (fw ? 16 : -24) + vx * T, y = ty - 4 + vy * T + 560 * T * T;
          const op = p < .7 ? 1 : (1 - p) / .3, k = .9 + hash(i * 9.7) * .7;
          s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(p * 700 * (hash(i) > .5 ? 1 : -1))}) scale(${f2(k)})" opacity="${f2(op)}"><path d="M-8 -3L6 -6L9 2.5L-5 5Z" fill="#f2d9aa"/><path d="M-8 -3L6 -6L7.5 -1.5L-6.5 1Z" fill="#fbecc8"/><path d="M-5 5L9 2.5L8.4 1L-5.6 3.4Z" fill="${PAL.woodLit}"/></g>`;
        }
        s += `<path d="M${tx + 30} ${f1(ty - 2)}l10 -5M${tx + 34} ${f1(ty + 8)}l11 0M${tx - 34} ${f1(ty + 2)}l-9 -4" stroke="${PAL.woodDk}" stroke-width="2.6" opacity=".55"/>`;
      } else {
        s += arm(shN, H[1], pose === 'idle' ? 8 : 0, true);
        if (pose === 'point') {
          const a = Math.atan2(H[1][1] - shN[1], H[1][0] - shN[0]), ex = H[1][0] + Math.cos(a) * 20, ey = H[1][1] + Math.sin(a) * 20;
          s += limbV([[H[1][0], H[1][1]], [ex, ey]], 10, 7, BV.paw, dk(BV.paw, .24), { caps: true }) + paw(H[1], true);
        }
      }
      if (o.holding) s += `<g transform="translate(${f1(H[1][0])} ${f1(H[1][1] - 4)})">${o.holding}</g>`;
      s += `</g>`;
      return place(o, s);
    };

    // ═════════════ ADA ANTWELL (ant forewoman) + WORKER ANTS ═════════════
    // Rust-red ant in three planar segments, dark tapered jointed limbs, an orange-ochre safety vest with a cream
    // reflective band (clipped to the thorax), a honey hard hat, a wooden clipboard. Same limb targets as style 1.
    const AN = { body: '#a54b33', limb: '#6a2d1f', limbF: '#53231a', hat: PAL.gold, vest: mixC(PAL.ochre, PAL.verm, .45) };
    AN.dk = dk(AN.body, .22); AN.lit = lit(AN.body, .16); AN.muz = mixC(AN.body, PAL.coralLit, .5);
    function hardHatV(x, y, s, rot) {
      return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s * 1.05)})"><path d="M-14 0Q-15 -17 0 -18Q15 -17 14 0Z" fill="${AN.hat}"/>` +
        `<path d="M3 -17.7Q15 -16 14 0H4Q5 -9 3 -17.7Z" fill="${PAL.goldDk}"/><path d="M-11 -2Q-11 -13 -2 -16Q-7 -10 -7 -2Z" fill="${PAL.goldLit}"/><path d="M-2 -18Q-1 -9 -2 0H2.6Q3.6 -9 2.6 -18Z" fill="${lit(AN.hat, .22)}" opacity=".8"/>` +
        `<path d="M-20.5 0Q0 -5.5 21.5 0Q21.5 4.5 18 4.5Q0 1.5 -17 4.5Q-20.5 4.5 -20.5 0Z" fill="${PAL.ochre}"/><path d="M-20.5 0Q0 -5.5 21.5 0Q0 -2.6 -20.5 1.6Z" fill="${PAL.honeyLit}"/></g>`;
    }
    function clipboardV(x, y, s, rot) {
      return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"><rect x="-18" y="-23" width="36" height="46" rx="3" fill="${PAL.woodDk}"/><rect x="-18" y="-23" width="33" height="43" rx="3" fill="${PAL.wood}"/>` +
        `<path d="M-13 -15H13V18H-13Z" fill="${PAL.milk}"/><path d="M9 -15H13V18H-13V15H9Z" fill="${PAL.paper2}"/>` +
        [-9, -3, 3, 9].map((yy, i) => `<path d="M-9 ${yy - 1}h${i === 2 ? 11 : 18}v2.2h-${i === 2 ? 11 : 18}Z" fill="${i === 0 ? PAL.verm : PAL.greyL}"/>`).join('') +
        `<path d="M-10 14l3 3.6l6.6 -7.8" stroke="${PAL.moss}" stroke-width="2.6" fill="none"/><rect x="-7.5" y="-26" width="15" height="8" rx="2" fill="${PAL.greyL}"/><rect x="-7.5" y="-21" width="15" height="3" rx="1" fill="${PAL.grey}"/></g>`;
    }
    CH.ada = function (o) {
      const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
      const mood = o.mood || (pose === 'proud' ? 'proud' : 'happy');
      const breathe = Math.sin(t * 2.8) * 1.2;
      const LIMB = AN.limb, LIMBF = AN.limbF;
      let s = shadowV(-10, 2, 52, 8, .45);
      const hipF = [-6, -60], hipN = [2, -60];
      const legs = (h, ft, col) => limbV([h, knee(h, ft, 6), ft], 9.5, 7.5, col, dk(col, .3)) + `<ellipse cx="${f1(ft[0] + 4)}" cy="${f1(ft[1] - 3)}" rx="9.6" ry="5.6" fill="${dk(col, .18)}"/>` + lune(ft[0] + 4, ft[1] - 3, 9.6, 5.6, 190, 340, lit(col, .1));
      s += legs(hipF, [-14, 0], LIMBF);
      s += `<g transform="translate(0 ${f2(breathe)})">`;
      const wav = Math.sin(t * 8);
      const P = {
        idle: { mid: [[-14, -64], [16, -64]], midE: [[-26, -74], [30, -72]], front: [[-4, -92], [34, -64]] },
        direct: { mid: [[-14, -64], [-30, -72]], midE: [[-26, -74], [-22, -82]], front: [[34 + wav * 9, -158], [74, -128]] },
        clip: { mid: [[22, -76], [36, -76]], midE: [[2, -66], [20, -62]], front: [[20, -104], [40, -96 - Math.abs(Math.sin(t * 7)) * 4]] },
        proud: { mid: [[-14, -64], [16, -64]], midE: [[-26, -74], [30, -72]], front: [[18, -84], [2, -86]] },
      }[pose] || null;
      const A = P || { mid: [[-14, -64], [16, -64]], midE: [[-26, -74], [30, -72]], front: [[-4, -92], [34, -64]] };
      const shM = [[-3, -76], [3, -76]], shFr = [[3, -91], [9, -91]];
      const hand = (p, col) => knob(p[0], p[1], 5.8, col, .25);
      const arm = (pts, col) => limbV(pts, 8.6, 7.2, col, dk(col, .3));
      // far limbs (behind the body)
      s += arm([shM[0], A.midE[0], A.mid[0]], LIMBF) + hand(A.mid[0], LIMBF);
      s += arm([shFr[0], knee(shFr[0], A.front[0], pose === 'direct' ? -10 : 8), A.front[0]], LIMBF) + hand(A.front[0], LIMBF);
      if (pose === 'direct') s += clipboardV(-36, -66, .8, -18);
      // gaster: rust disc in a rotated frame (lunes counter-rotated so the light stays upper left), two segment bands
      s += `<g transform="rotate(30 -36 -54)"><ellipse cx="-36" cy="-54" rx="28.6" ry="22.6" fill="${AN.body}"/>`;
      s += `<path d="M-49 -73.5Q-55.5 -54 -49 -34.5L-44.6 -35.6Q-50.6 -54 -44.6 -73.8Z" fill="${dk(AN.body, .12)}"/><path d="M-33 -76.4Q-39.4 -54 -33 -31.6L-28.6 -31.8Q-35 -54 -28.6 -76.4Z" fill="${dk(AN.body, .12)}"/>`;
      s += lune(-36, -54, 28.6, 22.6, 300, 120, AN.dk) + lune(-36, -54, 26, 20.4, 140, 230, AN.lit) + `</g>`;
      s += `<ellipse cx="-12" cy="-63" rx="8.4" ry="7.4" fill="${dk(AN.body, .28)}"/>`;
      // near leg
      s += legs(hipN, [14, 0], LIMB);
      // thorax + safety vest (clipped), reflective band, the shade plane over both
      const vid = uid('av');
      const thor = 'M-13.4 -66C-17.6 -84.5 -13 -101.4 2 -103.5C17 -101.4 19.6 -84.5 14.4 -66C10 -55 -9 -55 -13.4 -66Z';
      s += `<path d="${thor}" fill="${AN.body}"/><clipPath id="${vid}"><path d="${thor}"/></clipPath><g clip-path="url(#${vid})">`;
      s += `<path d="M-20 -90L-4 -100L0 -80L6 -100L22 -90L22 -50L-20 -50Z" fill="${AN.vest}"/><path d="M-20 -76.5H22V-71H-20Z" fill="#f6e3b0"/>`;
      s += `<path d="M6 -106L26 -106L26 -50L-2 -50Z" fill="#3a2117" opacity=".2"/><path d="M-22 -106H-2L-18 -70H-22Z" fill="${PAL.milk}" opacity=".16"/></g>`;
      // whistle on a lanyard
      s += `<path d="M-4 -98Q2 -84 8 -98" stroke="${PAL.slate}" stroke-width="2" fill="none"/><rect x="-.5" y="-90.5" width="10" height="6" rx="2.4" fill="${PAL.greyL}"/><rect x="-.5" y="-87" width="10" height="2.5" rx="1" fill="${PAL.grey}"/>`;
      // head
      const hx = 14, hy = -122 + (o.headDy || 0);
      const tilt = (o.tilt || 0) + (pose === 'proud' ? -9 : 0);
      s += `<g transform="rotate(${f2(tilt)} 6 -100)">`;
      s += limbV([[1, -105], [9, -99]], 9, 9, dk(AN.body, .25));
      const aw = Math.sin(t * 2.4) * 6 + (pose === 'direct' ? Math.sin(t * 8) * 3 : 0);
      const ant = (bx, by, ex, ey, tx, ty) => limbV([[bx, by], [ex, ey], [tx, ty]], 6, 4.4, LIMB, dk(LIMB, .3)) + knob(tx, ty, 5.2, dk(AN.body, .12), .25);
      s += ant(hx - 8, hy - 18, hx - 16 + aw * .3, hy - 40, hx - 4 + aw, hy - 54);
      s += ant(hx + 8, hy - 20, hx + 10 + aw * .3, hy - 44, hx + 26 + aw, hy - 54);
      s += `<ellipse cx="${hx}" cy="${hy}" rx="27.6" ry="24.6" fill="${AN.body}"/>` + lune(hx, hy, 27.6, 24.6, 318, 110, AN.dk) + lune(hx, hy, 25, 22, 172, 262, AN.lit);
      s += `<ellipse cx="${hx + 8}" cy="${hy + 8}" rx="17" ry="11" fill="${AN.muz}"/>` + lune(hx + 8, hy + 8, 17, 11, 340, 120, dk(AN.muz, .12));
      // eyes with lashes
      const eo = { look: o.look || (pose === 'clip' ? [.4, .8] : [0, 0]), blink: o.blink || 0, skin: AN.body, lash: dk(AN.body, .5), ink: INK };
      if (mood === 'proud' || mood === 'joy') eo.closed = 'happy';
      s += eyeV(hx - 7, hy - 3, 8.5, 10.5, { ...eo, pr: 5.6, skin: AN.lit }) + eyeV(hx + 14, hy - 4, 9.5, 11.5, { ...eo, pr: 6.3 });
      if (!eo.closed) s += lashesV(hx + 14, hy - 4, 9.5, 11.5, 1, 3) + lashesV(hx - 7, hy - 3, 8.5, 10.5, -1, 2);
      s += bpairV(hx - 7, hy - 19, hx + 15, hy - 21, 11.5, BROW[mood] || [0, 0], 3.6, INK);
      s += STYLE.blush(hx + 22, hy + 7, 1.7, { col: PAL.roseLit, op: .8 }) + STYLE.blush(hx - 12, hy + 7, 1.4, { col: PAL.roseLit, op: .6 });
      // mouth
      const mo = talk * .8 + (mood === 'proud' ? .3 : 0);
      if (mo > .08) { s += `<path d="M${hx + 2.5} ${hy + 9.6}Q${hx + 12} ${hy + 11.6} ${hx + 20.5} ${hy + 8.6}Q${hx + 18.5} ${f1(hy + 14.5 + mo * 8)} ${hx + 11} ${f1(hy + 15.5 + mo * 8)}Q${hx + 4.5} ${f1(hy + 14.5 + mo * 6)} ${hx + 2.5} ${hy + 9.6}Z" fill="${MOUTH}"/>`; if (mo > .35) s += `<ellipse cx="${hx + 12}" cy="${f1(hy + 12 + mo * 7)}" rx="4.4" ry="2.2" fill="${TONGUE}"/>`; }
      else s += smileV(hx + 3, hy + 10, hx + 12, hy + 17, hx + 20, hy + 8, 1.8);
      s += `<path d="M${hx + 22} ${hy + 5}l5 4l-1.4 1ZM${hx + 1} ${hy + 6}l-5 4l1.6 .8Z" fill="${dk(AN.body, .45)}"/>`;
      s += hardHatV(hx + 1, hy - 19, 1, -8);
      s += `</g>`;
      // near limbs
      if (pose === 'clip') s += clipboardV(30, -82, .95, -10);
      s += arm([shM[1], A.midE[1], A.mid[1]], LIMB) + hand(A.mid[1], LIMB);
      if (pose === 'idle') s += clipboardV(40, -50, .8, 8);
      if (pose === 'proud') s += clipboardV(-22, -80, .78, -30);
      s += arm([shFr[1], knee(shFr[1], A.front[1], pose === 'direct' ? -8 : 10), A.front[1]], LIMB) + hand(A.front[1], LIMB);
      if (pose === 'direct') { const a = Math.atan2(A.front[1][1] - shFr[1][1], A.front[1][0] - shFr[1][0]); s += limbV([A.front[1], [A.front[1][0] + Math.cos(a) * 10, A.front[1][1] + Math.sin(a) * 10]], 5.4, 4, LIMB, null, { caps: true }) + hand(A.front[1], LIMB); }
      if (pose === 'clip') { const [px, py] = A.front[1]; s += `<path d="M${f1(px - 2.4)} ${f1(py - .8)}L${f1(px + 2.4)} ${f1(py + .8)}L${f1(px - 4)} ${f1(py + 18.8)}L${f1(px - 8.6)} ${f1(py + 17.2)}Z" fill="${PAL.honey}"/><path d="M${f1(px + 2.4)} ${f1(py + .8)}L${f1(px - 4)} ${f1(py + 18.8)}L${f1(px - 6.2)} ${f1(py + 18)}L${f1(px)} ${f1(py)}Z" fill="${PAL.ochre}"/><path d="M${f1(px - 4)} ${f1(py + 18.8)}L${f1(px - 8.6)} ${f1(py + 17.2)}L${f1(px - 7.4)} ${f1(py + 22.6)}Z" fill="${INK}"/>` + hand(A.front[1], LIMB); }
      s += `</g>`;
      return place({ ...o, s: (o.s || 1) * .88 }, s);
    };

    // worker ant: the crowd extra. Cheap on purpose: no clip paths, no groups for shading, the flat cheap eye.
    CH.antWorker = function (o) {
      const t = o.t || 0, ph = (o.walk === false ? 0 : t * 9) + (o.phase || 0);
      const carry = o.carry || null;
      const bob = o.walk === false ? 0 : -Math.abs(Math.sin(ph)) * 2.4;
      const LF = AN.limbF, LN = AN.limb, B = AN.body;
      let s = shadowV(-4, 1, 22, 4, .4);
      const leg = (hx, hy, p, col) => {
        const fx = hx + Math.sin(p) * 9, fy = -Math.max(0, Math.cos(p)) * 5;
        return limbV([[hx, hy], knee([hx, hy], [fx, fy], -4), [fx, fy]], 6, 5, col, null, { caps: true });
      };
      s += leg(-5, -22 + bob, ph + Math.PI, LF) + leg(-1, -24 + bob, ph, LF);
      s += `<g transform="translate(0 ${f2(bob)})">`;
      const up = carry === 'crate' || carry === 'crumb' || carry === 'string';
      const swing = Math.sin(ph) * 6;
      const hF = up ? [-8, -68] : carry === 'nail' ? [8, -42] : [-8 - swing, -26];
      s += limbV([[0, -36], knee([0, -36], hF, up ? -9 : 4), hF], 5.6, 4.6, LF, null) + `<circle cx="${f1(hF[0])}" cy="${f1(hF[1])}" r="3.4" fill="${LF}"/>`;
      s += `<ellipse cx="-14" cy="-24" rx="13.2" ry="10.2" transform="rotate(30 -14 -24)" fill="${B}"/>` + lune(-14, -24, 13.2, 10.2, 300, 120, AN.dk, 'transform="rotate(30 -14 -24)"');
      s += `<ellipse cx="-5" cy="-29" rx="4.4" ry="4" fill="${dk(B, .28)}"/>`;
      s += leg(1, -24, ph + Math.PI * .5, LN) + leg(4, -24, ph + Math.PI * 1.5, LN);
      s += `<ellipse cx="1" cy="-33" rx="7.6" ry="10.1" fill="${B}"/>` + lune(1, -33, 7.6, 10.1, 320, 110, AN.dk);
      // head
      const aw = Math.sin(ph * .5) * 4;
      s += limbV([[3, -58], [0, -68], [6 + aw, -75]], 4.2, 3.2, LN, null) + limbV([[10, -58], [11, -69], [18 + aw, -74]], 4.2, 3.2, LN, null);
      s += `<circle cx="${f1(6 + aw)}" cy="-75" r="3.3" fill="${dk(B, .1)}"/><circle cx="${f1(18 + aw)}" cy="-74" r="3.3" fill="${dk(B, .1)}"/>`;
      s += `<circle cx="6" cy="-48" r="13.6" fill="${B}"/>` + lune(6, -48, 13.6, 13.6, 318, 110, AN.dk) + lune(6, -48, 12, 12, 175, 258, AN.lit);
      const eo = { look: o.look || [.6, 0], blink: o.blink || 0, skin: B, sw: 1.7 };
      s += eyeS(5, -50, 4.2, 5.2, { ...eo, pr: 2.8 }) + eyeS(13, -50, 4.6, 5.6, { ...eo, pr: 3 });
      s += smileV(8, -42, 12, -39.5, 16, -43.5, 1.2) + `<circle cx="16" cy="-44.4" r="1.6" fill="${PAL.roseLit}" opacity=".8"/>`;
      if (o.hat) s += hardHatV(5, -58, .58, -6);
      // carried thing
      if (carry === 'crate') s += `<g transform="translate(6 -76) rotate(${f2(Math.sin(ph) * 2)})"><path d="M-16 -14H16V8H-16Z" fill="${PAL.woodDk}"/><path d="M-16 -14H13V5H-16Z" fill="${PAL.woodLit}"/><path d="M-16 -7.4H13V-5.6H-16ZM-16 -.4H13V1.4H-16Z" fill="${PAL.wood}"/><path d="M-16 -14H-11L13 3V5H8L-16 -12Z" fill="${PAL.wood}"/><path d="M-16 -14H13V-11.6H-16Z" fill="${lit(PAL.woodLit, .2)}"/></g>`;
      if (carry === 'crumb') { const cd = 'M-15 0Q-17 -11 -6.5 -13Q2 -19 10.5 -12Q18 -8.5 15 0Q11 7 0 6Q-11 8 -15 0Z'; s += `<g transform="translate(6 -74) rotate(${f2(Math.sin(ph) * 3)})"><path d="${cd}" fill="${PAL.ochreDk}"/><path d="${cd}" transform="translate(-1.6 -1.8) scale(.84)" fill="${PAL.ochreLit}"/><circle cx="-4" cy="-5" r="1.4" fill="${PAL.ochre}"/><circle cx="5" cy="-8" r="1.2" fill="${PAL.ochre}"/><circle cx="3" cy="0" r="1.3" fill="${PAL.ochre}"/></g>`; }
      if (carry === 'string') s += `<g transform="translate(6 -76)"><circle r="11" fill="${PAL.coral}"/>` + lune(0, 0, 11, 11, 315, 105, PAL.coralDk) + `<path d="M-8 -4Q0 -10 8 -3M-9 2Q0 -4 9 4M-5 7Q2 1 7 7" stroke="${PAL.coralDk}" stroke-width="1.6" fill="none"/><path d="M-6 -6Q0 -10 5 -8" stroke="${PAL.coralLit}" stroke-width="1.8" fill="none"/><path d="M8 6q8 8 2 16q-4 6 2 10" stroke="${PAL.coral}" stroke-width="2" fill="none"/></g>`;
      if (carry === 'nail') s += `<g transform="translate(4 -42) rotate(-14)"><path d="M-24 -2.6H20V2.6H-24Z" fill="${PAL.grey}"/><path d="M-24 -2.6H20V-.2H-24Z" fill="${PAL.greyL}"/><path d="M20 -2.6L29 0L20 2.6Z" fill="${PAL.grey}"/><path d="M20 -2.6L29 0H20Z" fill="${PAL.greyL}"/><rect x="-28" y="-6.6" width="5" height="13.2" rx="1.4" fill="${PAL.greyD}"/><rect x="-28" y="-6.6" width="2.4" height="13.2" rx="1" fill="${PAL.grey}"/></g>`;
      // near front arm
      const hN = up ? [20, -68] : carry === 'nail' ? [14, -40] : [8 + swing, -26];
      s += limbV([[4, -36], knee([4, -36], hN, up ? 9 : -4), hN], 5.6, 4.6, LN, null) + `<circle cx="${f1(hN[0])}" cy="${f1(hN[1])}" r="3.4" fill="${LN}"/>`;
      s += `</g>`;
      return place(o, s);
    };

    // ═════════════ BEA HONEYCUTT (honeybee teller) ═════════════
    // Honey-gold planes with soft brown bands, a shade plane laid over body and bands alike, pale sky-tinted wings that
    // flutter (ghost frames stay faint), a teal teller's visor and a rose bow. The head sits at (16,-102) as in style 1
    // (the medallion shots crop on it). honeyJar() is the shared prop.
    const BE = { body: mixC(PAL.gold, PAL.honey, .3), lit: PAL.goldLit, dk: dk(PAL.gold, .2), band: '#4e3626', arm: PAL.barkDk, wing: '#cfe0da', wingLit: '#eef4ee' };
    CH.bea = function (o) {
      const t = o.t || 0, pose = o.pose || 'hover', talk = clamp(o.talk || 0), mood = o.mood || 'happy';
      const hov = Math.sin(t * 3.1) * 5;
      let s = shadowV(0, 2, 30, 5, .32);
      s += `<g transform="translate(0 ${f1(hov)})">`;
      // wings: pale planes (a lit leading half), a vein; faint ghost frames for the blur of the beat
      const fl = Math.sin(t * Math.PI * 2 * 10.3);
      const wing = (x, y, ang, len, wd, op, full) => {
        let w = `<g transform="translate(${x} ${y}) rotate(${f2(ang)})" opacity="${f2(op)}"><ellipse cx="0" cy="${f1(-len / 2)}" rx="${f1(wd + 1)}" ry="${f1(len / 2 + 1)}" fill="${BE.wing}"/>`;
        if (full) w += `<path d="${luneD(0, -len / 2, wd + 1, len / 2 + 1, 90, 270)}" fill="${BE.wingLit}"/><path d="${luneD(0, -len / 2, wd + 1, len / 2 + 1, 330, 30)}" fill="${PAL.mist}"/><path d="M0 -4Q${f1(wd * .35)} ${f1(-len * .5)} 0 ${f1(-len + 6)}" stroke="${PAL.mistDk}" stroke-width="1.8" fill="none"/>`;
        return w + `</g>`;
      };
      for (const g of [-1, 1]) s += wing(-12, -100, -38 + g * 22, 46, 15, .2, false) + wing(-16, -96, -72 + g * 18, 34, 11, .16, false);
      s += wing(-16, -96, -72 + fl * 18, 34, 11, .78, true) + wing(-12, -100, -38 + fl * 22, 46, 15, .85, true);
      // far arm
      const wv = Math.sin(t * 9);
      const jar = !!o.jar;
      const H = {
        hover: jar ? [[2, -54], [26, -54]] : [[-22, -60], [32, -58]],
        give: [[44, -78], [58, -74]],
        wave: [[jar ? 4 : -22, jar ? -54 : -60], [76 + wv * 6, -94 - wv * 5]],
      }[pose] || [[-22, -60], [32, -58]];
      s += limbV(quadPts(-2, -74, H[0][0], H[0][1], -4, 6), 7.4, 6.4, dk(BE.arm, .1), null) + knob(H[0][0], H[0][1], 6.4, dk(BE.arm, .08), .25);
      // stinger, body with bands (clipped), the shade + lit planes laid over everything
      const bid = uid('bb');
      s += `<path d="M-40 -49.5L-52 -42L-40.5 -38.5Z" fill="${BE.band}"/><path d="M-40 -44L-52 -42L-40.5 -38.5Z" fill="${dk(BE.band, .25)}"/>`;
      s += `<g transform="rotate(-24 -8 -62)"><clipPath id="${bid}"><ellipse cx="-8" cy="-62" rx="35.6" ry="29.6"/></clipPath><ellipse cx="-8" cy="-62" rx="35.6" ry="29.6" fill="${BE.body}"/>`;
      s += `<g clip-path="url(#${bid})"><path d="M-30 -96Q-24 -62 -30 -28L-19 -28Q-13 -62 -19 -96ZM-8 -96Q-2 -62 -8 -28L5 -28Q11 -62 5 -96ZM-46 -96L-34 -96Q-40 -62 -34 -28L-46 -28Z" fill="${BE.band}"/>`;
      s += `<path d="${luneD(-8, -62, 35.6, 29.6, 342, 162)}" fill="#3a2117" opacity=".2"/><path d="${luneD(-8, -62, 33, 27, 180, 262)}" fill="${PAL.milk}" opacity=".15"/></g></g>`;
      // dangling legs
      s += limbV(quadPts(-14, -38, -22, -26, 1, 2, 3), 4.6, 3.4, BE.arm, null) + limbV(quadPts(-2, -36, -6, -22, 2, 2, 3), 4.6, 3.4, BE.arm, null);
      // fuzzy collar: honey-lit scallops with a shade crescent each
      for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i * .13), cx = 12 + Math.cos(a) * 22, cy = -76 + Math.sin(a) * 9 + 6; s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="6.6" fill="${lit(BE.body, .16)}"/>` + lune(cx, cy, 6.6, 6.6, 20, 140, PAL.ochre); }
      // head
      const hx = 16, hy = -102;
      const aw = Math.sin(t * 2.6) * 5;
      s += limbV(quadPts(hx - 6, hy - 25, hx - 4 + aw, hy - 50, -9 - aw / 2, -6.5, 5), 5, 3.4, BE.band, null) + limbV(quadPts(hx + 8, hy - 26, hx + 24 + aw, hy - 48, -4 - aw / 2, -9, 5), 5, 3.4, BE.band, null);
      s += knob(hx - 4 + aw, hy - 50, 5.6, BE.band, .25) + knob(hx + 24 + aw, hy - 48, 5.6, BE.band, .25);
      s += `<circle cx="${hx}" cy="${hy}" r="28.5" fill="${BE.body}"/>` + lune(hx, hy, 28.5, 28.5, 318, 108, BE.dk) + lune(hx, hy, 26, 26, 172, 262, BE.lit);
      // face
      const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: BE.body, lash: PAL.ochreDk, ink: INK };
      if (mood === 'joy') eo.closed = 'happy';
      s += eyeV(hx - 4, hy - 2, 8, 10, { ...eo, pr: 5.4, skin: BE.lit }) + eyeV(hx + 15, hy - 3, 9, 11, { ...eo, pr: 6 });
      if (!eo.closed) s += lashesV(hx + 15, hy - 3, 9, 11, 1, 3) + lashesV(hx - 4, hy - 2, 8, 10, -1, 2);
      if (BROW[mood] && mood !== 'happy' && mood !== 'joy') s += bpairV(hx - 4, hy - 15, hx + 15, hy - 17, 9, BROW[mood], 3, PAL.barkDk);
      s += STYLE.blush(hx - 12, hy + 9, 1.6, { op: .75 }) + STYLE.blush(hx + 25, hy + 9, 1.8, { op: .8 });
      if (talk > .08) s += `<path d="M${hx + .5} ${hy + 10.6}Q${hx + 8} ${hy + 12.6} ${hx + 16.5} ${hy + 9.6}Q${hx + 14.5} ${f1(hy + 16.5 + talk * 9)} ${hx + 8} ${f1(hy + 17.5 + talk * 9)}Q${hx + 1.5} ${f1(hy + 16.5 + talk * 7)} ${hx + .5} ${hy + 10.6}Z" fill="${MOUTH}"/>` + (talk > .35 ? `<ellipse cx="${hx + 8.5}" cy="${f1(hy + 13 + talk * 7)}" rx="4" ry="2" fill="${TONGUE}"/>` : '');
      else s += smileV(hx, hy + 10, hx + 8, hy + 18, hx + 17, hy + 9, 2);
      // teal teller's visor (band + translucent brim with a lit edge) and the rose bow
      s += `<path d="M${hx - 27} ${hy - 4}Q${hx - 2} ${hy - 23} ${hx + 27} ${hy - 11}" stroke="${PAL.tealDk}" stroke-width="5.6" fill="none"/>`;
      s += `<path d="M${hx + 1} ${hy - 16.5}C${hx + 18} ${hy - 27} ${hx + 43} ${hy - 26} ${hx + 55.5} ${hy - 11}C${hx + 41} ${hy - 13} ${hx + 22} ${hy - 11} ${hx + 6} ${hy - 8.5}Z" fill="${PAL.teal}" opacity=".9"/>`;
      s += `<path d="M${hx + 1} ${hy - 16.5}C${hx + 18} ${hy - 27} ${hx + 43} ${hy - 26} ${hx + 55.5} ${hy - 11}C${hx + 40} ${hy - 21} ${hx + 20} ${hy - 21} ${hx + 1} ${hy - 16.5}Z" fill="${PAL.tealLit}"/>`;
      s += `<g transform="translate(${hx - 20} ${hy - 16}) rotate(-28)"><path d="M0 0C-13 -11 -17.5 4.5 -4 4.5Z" fill="${PAL.rose}"/><path d="M0 0C-13 -11 -17.5 4.5 -4 4.5C-10 0 -10 -6 0 0Z" fill="${PAL.roseLit}"/><path d="M0 0C13 -11 17.5 4.5 4 4.5Z" fill="${dk(PAL.rose, .12)}"/><circle r="4.2" fill="${PAL.rose}"/>` + lune(0, 0, 4.2, 4.2, 170, 290, PAL.roseLit) + `</g>`;
      // jar + near arm
      if (jar) {
        if (pose === 'give') s += honeyJar(52, -50, .72, { rot: -4 });
        else if (pose === 'wave') s += honeyJar(4, -34, .7);
        else s += honeyJar(14, -34, .7);
      }
      s += limbV(quadPts(pose === 'wave' ? 24 : 16, pose === 'wave' ? -64 : -70, H[1][0], H[1][1], 4, pose === 'wave' ? 10 : 6), 7.4, 6.4, BE.arm, dk(BE.arm, .25)) + knob(H[1][0], H[1][1], 6.4, lit(BE.arm, .08), .25);
      s += `</g>`;
      return place({ ...o, s: (o.s || 1) * .72 }, s);
    };

    // ═════════════ LADYBUG SHOPPER ═════════════
    // Warm-red shell (coral into vermilion shade) with soft-ink spots, a plum-ink body, cream cheek patches,
    // a straw hat with a rose ribbon and a folk daisy, a woven basket. Same drop timing and anchors as style 1.
    const LB = { body: '#45363b', red: '#d0603f', spot: '#3d2e31', straw: '#e9c77e' };
    LB.bodyLit = lit(LB.body, .14); LB.bodyDk = dk(LB.body, .22);
    function basketV(x, y, rot, seeds = 1) {
      let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
      g += `<path d="M-15 -12Q0 -36 15 -12" stroke="${PAL.wood}" stroke-width="4.6" fill="none"/><path d="M-13.5 -15Q-6 -26.5 2 -26" stroke="${PAL.woodLit}" stroke-width="2" fill="none"/>`;
      if (seeds > 0) for (let i = 0; i < 7; i++) { const sx = -12 + i * 4, sy = -13 - (i % 2) * 2.5; g += `<ellipse cx="${sx}" cy="${f1(sy)}" rx="3" ry="4" transform="rotate(${-30 + i * 12} ${sx} ${f1(sy)})" fill="${i % 2 ? PAL.wood : PAL.ochreLit}" opacity="${f2(seeds)}"/>`; }
      const bd = 'M-18 -12.5L18 -12.5L14 7Q0 11 -14 7Z';
      g += `<path d="${bd}" fill="${PAL.wood}"/>` + pat(bd, 'lattice', 'd', .22) + `<path d="M6 -12.5H18L14 7Q8 9 2 9.6Z" fill="${PAL.woodDk}" opacity=".8"/><path d="M-18 -12.5H-8L-11 -2L-15.6 -2Z" fill="${PAL.woodLit}" opacity=".7"/>`;
      g += `<path d="M-19 -14.4H19V-10.4H-19Z" fill="${PAL.woodDk}"/><path d="M-19 -14.4H19V-12.6H-19Z" fill="${PAL.wood}"/></g>`;
      return g;
    }
    CH.ladybug = function (o) {
      const t = o.t || 0, d = clamp(o.drop || 0), talk = clamp(o.talk || 0);
      const fall = Ease.in(clamp(d / .4)), spill = Ease.out(clamp((d - .35) / .65)), awe = Ease.out(clamp(d / .3));
      const breathe = Math.sin(t * 2.6) * 1.2;
      let s = shadowV(2, 2, 34, 6, .45);
      if (spill > 0) {
        for (let i = 0; i < 14; i++) {
          const k = clamp(spill * 1.35 - i * .025);
          if (k <= 0) continue;
          const ex = 54 + hash(i * 2.13 + .4) * 58, ey = -1 - hash(i * 4.31) * 4;
          const x = lerp(60, ex, k), y = lerp(-14, ey, k) - Math.sin(k * Math.PI) * (8 + hash(i) * 10);
          const c = i % 3 ? PAL.ochreLit : PAL.wood;
          s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3.2" ry="4.4" transform="rotate(${f1(hash(i * 1.7) * 180)} ${f1(x)} ${f1(y)})" fill="${c}"/>`;
        }
      }
      s += limbV([[-6, -17], [-8, -3]], 5.6, 4.8, LB.body, null) + limbV([[8, -17], [10, -3]], 5.6, 4.8, LB.body, null);
      s += `<ellipse cx="-9" cy="-3.4" rx="8.2" ry="4.6" fill="${LB.body}"/><ellipse cx="12" cy="-3.4" rx="8.2" ry="4.6" fill="${LB.body}"/>` + lune(-9, -3.4, 8.2, 4.6, 190, 330, LB.bodyLit) + lune(12, -3.4, 8.2, 4.6, 190, 330, LB.bodyLit);
      s += `<g transform="translate(0 ${f2(breathe)})">`;
      const hF = [lerp(26, 22, awe), lerp(-42, -50, awe)], hN = [lerp(34, 29, awe), lerp(-40, -50, awe)];
      s += limbV(quadPts(4, -44, hF[0], hF[1], 0, 4, 4), 6.4, 5.4, LB.bodyDk, null) + knob(hF[0], hF[1], 5.6, LB.bodyDk, .2);
      // body + spotted shell (lit plane upper left, vermilion shade lower right), seam, spots
      s += `<circle cx="4" cy="-34" r="23.5" fill="${LB.body}"/>` + lune(4, -34, 23.5, 23.5, 320, 110, LB.bodyDk);
      const shell = 'M17 -51C-4 -67.5 -39.5 -59 -39.5 -32C-39.5 -9 -16.5 -2.5 4.6 -8.8C-5 -22 -1 -40 17 -51Z';
      s += `<path d="${shell}" fill="${LB.red}"/>` + split(shell, polyD([[-44, -16], [-2, -40], [20, -40], [20, -4], [-44, -4]]), PAL.vermDk) + split(shell, polyD([[-44, -70], [12, -70], [-12, -50], [-44, -34]]), PAL.coralLit);
      s += `<path d="M10 -52C-6 -44 -10 -26 0 -11" stroke="${dk(LB.red, .45)}" stroke-width="2.2" fill="none"/>`;
      s += [[-22, -42, 5.2], [-28, -24, 4.7], [-12, -20, 4.2], [-10, -46, 3.7], [4, -26, 3.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${LB.spot}"/>`).join('');
      // head
      const hx = 22, hy = -66 - awe * 2;
      const aw = Math.sin(t * 2.4) * 3 + awe * 4;
      s += limbV(quadPts(hx - 6, hy - 16, hx - 10 + aw * .4, hy - 34, -4 - aw * .2, -3, 4), 4.2, 3, LB.body, null) + limbV(quadPts(hx + 6, hy - 17, hx + 16 + aw * .4, hy - 32, -1 - aw * .2, -4.5, 4), 4.2, 3, LB.body, null);
      s += knob(hx - 10 + aw * .4, hy - 34, 4.4, LB.body, .2) + knob(hx + 16 + aw * .4, hy - 32, 4.4, LB.body, .2);
      s += `<circle cx="${hx}" cy="${hy}" r="19.5" fill="${LB.body}"/>` + lune(hx, hy, 19.5, 19.5, 318, 108, LB.bodyDk) + lune(hx, hy, 17.5, 17.5, 175, 262, LB.bodyLit);
      // cream cheek patches (the ladybug's white face marks)
      s += `<path d="M${hx - 17.5} ${hy + 6}q4 -7.5 11 -2.4q-5 -1.2 -9.4 4.4Z" fill="${PAL.pipCream}"/><path d="M${hx + 7} ${hy + 11.4}q7 -2 9 -9.4q.4 6.6 -7.8 10.8Z" fill="${PAL.pipCream}"/>`;
      const w = 1 + awe * .18;
      const eo = { look: o.look || [0, -awe * .3], blink: d > .05 ? 0 : (o.blink || 0), skin: LB.body, sparkle: awe > .5, sw: 2.4 };
      s += eyeS(hx - 6, hy - 3, 6.8 * w, 8.3 * w, { ...eo, pr: 4.4 * w }) + eyeS(hx + 9, hy - 4, 7.3 * w, 9.1 * w, { ...eo, pr: 4.8 * w });
      s += STYLE.blush(hx - 12, hy + 7, 1.4, { col: PAL.rose, op: .9 }) + STYLE.blush(hx + 15, hy + 7, 1.5, { col: PAL.rose, op: .9 });
      const mo = Math.max(talk, awe * .9);
      if (mo > .1) s += `<ellipse cx="${hx + 2}" cy="${f1(hy + 9 + mo * 2)}" rx="${f1(3.4 + mo * 2)}" ry="${f1(2.9 + mo * 3.4)}" fill="${PAL.rose}"/><ellipse cx="${hx + 2}" cy="${f1(hy + 9.3 + mo * 2)}" rx="${f1(2.4 + mo * 1.8)}" ry="${f1(1.9 + mo * 3.1)}" fill="${MOUTH}"/>`;
      else s += smileV(hx - 4, hy + 8, hx + 2, hy + 13, hx + 8, hy + 7, 1.7, PAL.rose);
      // straw sun hat: brim (lit top, shade underside), crown split lit/shade, rose ribbon, folk daisy
      s += `<g transform="translate(${hx - 1} ${hy - 15}) rotate(-12)"><ellipse cx="0" cy="0" rx="22.2" ry="6.1" fill="${LB.straw}"/>` + lune(0, 0, 22.2, 6.1, 0, 180, dk(LB.straw, .16));
      s += `<path d="M-12 -.5Q-12 -14.2 0 -14.2Q12 -14.2 12 -.5Z" fill="${PAL.honeyLit}"/><path d="M2 -14.1Q12 -13.6 12 -.5H4Q5 -8 2 -14.1Z" fill="${LB.straw}"/>`;
      s += `<path d="M-12 -5.6Q0 -8.4 12 -5.6V-2.4Q0 -5.2 -12 -2.4Z" fill="${PAL.rose}"/>` + GEO.flower(10, -4, 2.4, PAL.milk, { center: PAL.ochre }) + `</g>`;
      const bx = lerp(31, 52, fall), by = lerp(-26, -9, fall) - (fall > 0 && fall < 1 ? Math.sin(fall * Math.PI) * 4 : 0), br = lerp(0, 78, fall);
      s += basketV(bx, by - (fall > 0 ? breathe : 0), br, 1 - spill);
      s += limbV(quadPts(14, -44, hN[0], hN[1], 0, 4, 4), 6.4, 5.4, LB.body, LB.bodyDk) + knob(hN[0], hN[1], 5.6, LB.body, .2);
      if (awe > .3) for (let i = 0; i < 3; i++) s += star4(hx - 24 + i * 24, hy - 46 - (i % 2) * 6 + Math.sin(t * 3 + i) * 2, 4.5 + 2.6 * Math.abs(Math.sin(t * 4 + i * 2)), PAL.goldLit, awe);
      s += `</g>`;
      return place({ ...o, s: (o.s || 1) * .8 }, s);
    };

    // ═════════════ FIELD MOUSE ═════════════
    // Warm fawn fur in two planes, cream belly and muzzle, rose ears, paws and tail; the OATS sack (sigh) is burlap
    // with a woven tone-on-tone texture. Same anchors as style 1 (sack at (48,0) after the 0.82 rig scale).
    const MS = { fur: '#956a4b', far: '#815a3e', belly: PAL.pipCream, rose: '#e3a194', nose: '#d4766c', sack: '#d2b47e' };
    MS.furDk = dk(MS.fur, .24); MS.furLit = lit(MS.fur, .14); MS.roseDk = dk(MS.rose, .16);
    function oatSackV(x, y, s = 1) {
      let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
      const d = 'M-37.5 0Q-45.5 -30 -31 -55Q-22.6 -65.4 -14 -67.5L14 -67.5Q22.6 -65.4 31 -55Q45.5 -30 37.5 0Q0 5.5 -37.5 0Z';
      g += `<path d="${d}" fill="${MS.sack}"/>` + pat(d, 'grid', 'd', .13);
      g += split(d, polyD([[10, -70], [50, -70], [50, 8], [-6, 8]]), dk(MS.sack, .2)) + split(d, polyD([[-50, -70], [-14, -70], [-30, -26], [-50, -16]]), lit(MS.sack, .14));
      g += `<path d="M-14.5 -66Q-22 -79 -10.5 -85.5Q0 -79 10.5 -85.5Q22 -79 14.5 -66Z" fill="${lit(MS.sack, .1)}"/><path d="M2 -80Q6 -83 10.5 -85.5Q22 -79 14.5 -66H5Z" fill="${dk(MS.sack, .12)}"/>`;
      g += `<path d="M-16 -67.5Q0 -61.5 16 -67.5L15.4 -63.6Q0 -57.6 -15.4 -63.6Z" fill="${PAL.woodDk}"/>`;
      for (let i = 0; i < 5; i++) { const ox = -8 + i * 4, oy = -82.5 + (i % 2) * 2; g += `<ellipse cx="${ox}" cy="${oy}" rx="2.4" ry="4.6" transform="rotate(${-30 + i * 15} ${ox} ${oy})" fill="${i % 2 ? PAL.ochreLit : PAL.honeyLit}"/>`; }
      g += `<text x="2" y="-22" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="15" fill="${PAL.woodDk}" opacity=".9">OATS</text>`;
      return g + `</g>`;
    }
    function mouseHeadV(hx, hy, o, sigh, talk) {
      let s = '';
      s += knob(hx - 14, hy - 22, 16.5, MS.far, .2) + `<circle cx="${hx - 14}" cy="${hy - 22}" r="9.4" fill="${MS.roseDk}"/>`;
      const hd = `M${hx - 23.5} ${hy + 2}C${hx - 25.5} ${hy - 19.5} ${hx - 6} ${hy - 25.5} ${hx + 6} ${hy - 23.5}C${hx + 23} ${hy - 21.5} ${hx + 33.5} ${hy - 9} ${hx + 41.5} ${hy + 4}C${hx + 35} ${hy + 13.5} ${hx + 20} ${hy + 19.5} ${hx + 4} ${hy + 19.5}C${hx - 12.5} ${hy + 19.5} ${hx - 23.5} ${hy + 13} ${hx - 23.5} ${hy + 2}Z`;
      s += `<path d="${hd}" fill="${MS.fur}"/>` + split(hd, polyD([[hx - 30, hy + 9], [hx + 50, hy + 7], [hx + 50, hy + 30], [hx - 30, hy + 30]]), MS.furDk) + split(hd, polyD([[hx - 30, hy - 30], [hx + 16, hy - 30], [hx - 10, hy - 6], [hx - 30, hy - 1]]), MS.furLit);
      s += `<path d="M${hx + 6} ${hy + 6}C${hx + 17} ${hy + 1} ${hx + 30} ${hy + 1} ${hx + 39} ${hy + 6}C${hx + 31} ${hy + 15} ${hx + 18} ${hy + 17} ${hx + 6} ${hy + 15}Z" fill="${MS.belly}"/><path d="M${hx + 6} ${hy + 12}C${hx + 18} ${hy + 13} ${hx + 30} ${hy + 11} ${hx + 37} ${hy + 8}C${hx + 30} ${hy + 15} ${hx + 18} ${hy + 17} ${hx + 6} ${hy + 15}Z" fill="${PAL.pipCreamDk}"/>`;
      s += knob(hx + 8, hy - 22, 15.5, MS.fur, .2) + `<circle cx="${hx + 8}" cy="${hy - 22}" r="9" fill="${MS.rose}"/>` + lune(hx + 8, hy - 22, 9, 9, 300, 80, MS.roseDk);
      s += `<circle cx="${hx + 40}" cy="${hy + 3}" r="5.4" fill="${MS.nose}"/>` + lune(hx + 40, hy + 3, 5.4, 5.4, 320, 110, dk(MS.nose, .2)) + `<circle cx="${hx + 38.6}" cy="${hy + 1.2}" r="1.4" fill="${PAL.milk}" opacity=".8"/>`;
      const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: MS.fur };
      if (sigh) eo.closed = 'happy';
      s += eyeS(hx + 4, hy - 4, 6.2, 7.7, { ...eo, pr: 4.2, skin: MS.furLit }) + eyeS(hx + 19, hy - 5, 6.7, 8.2, { ...eo, pr: 4.6 });
      s += STYLE.blush(hx + 22, hy + 7.5, 1.5, { op: sigh ? .95 : .7 });
      s += `<path d="M${hx + 43} ${hy + 3}l14 -5M${hx + 43} ${hy + 6}l15 1M${hx + 42} ${hy + 8}l12 5" stroke="${dk(MS.fur, .45)}" stroke-width="1.4" opacity=".7"/>`;
      if (talk > .08) s += `<ellipse cx="${hx + 28}" cy="${f1(hy + 12 + talk * 2)}" rx="${f1(3.6 + talk * 2)}" ry="${f1(2.6 + talk * 3)}" fill="${MOUTH}"/>` + (talk > .4 ? `<ellipse cx="${hx + 28}" cy="${f1(hy + 13.5 + talk * 3)}" rx="2.4" ry="1.4" fill="${TONGUE}"/>` : '');
      else s += smileV(hx + 22, hy + 11, hx + 28, hy + 16, hx + 35, hy + 10, 1.4) + (sigh ? '' : `<rect x="${hx + 27}" y="${hy + 12.5}" width="4.4" height="4.4" rx="1.2" fill="${PAL.milk}"/><rect x="${hx + 29.2}" y="${hy + 12.5}" width="2.2" height="4.4" rx="1" fill="#e9dcc4"/>`);
      return s;
    }
    CH.mouse = function (o) {
      const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
      const sigh = pose === 'sigh';
      const breathe = Math.sin(t * (sigh ? 1.3 : 2.8)) * (sigh ? 2 : 1.2);
      let s = shadowV(sigh ? 22 : 0, 2, sigh ? 62 : 30, 6, .45);
      if (sigh) s += oatSackV(58, 0, .9);
      s += `<g transform="rotate(${sigh ? 16 : 0} 0 0)">`;
      // tail: a tapered rose quill along style 1's curve
      const tw = Math.sin(t * 1.6) * 4, tp = [];
      const cub = (p0, p1, p2, p3, n) => { for (let i = (tp.length ? 1 : 0); i <= n; i++) { const u = i / n, v = 1 - u; tp.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); } };
      cub([-18, -16], [-48, -10], [-66, -20], [-66, -40 + tw], 14); cub([-66, -40 + tw], [-66, -52 + tw], [-56, -56 + tw], [-50, -50 + tw], 8);
      s += limbV(tp, 7, 2.4, MS.rose, MS.roseDk);
      s += `<ellipse cx="-10" cy="-3.4" rx="11.2" ry="5.6" fill="${MS.rose}"/><ellipse cx="12" cy="-3.4" rx="11.2" ry="5.6" fill="${MS.rose}"/>` + lune(-10, -3.4, 11.2, 5.6, 10, 170, MS.roseDk) + lune(12, -3.4, 11.2, 5.6, 10, 170, MS.roseDk);
      s += `<g transform="translate(0 ${f2(breathe)})">`;
      const H = sigh ? [[30, -70], [40, -72]] : [[-16, -40], [22, -42]];
      s += limbV(quadPts(-6, -54, H[0][0], H[0][1], 0, sigh ? 10 : 6, 5), 10, 8, MS.far, null) + knob(H[0][0], H[0][1], 6.2, MS.roseDk, .18);
      const bd = 'M-25.5 -30C-29.5 -57 -14.5 -67.5 2 -67.5C18.5 -67.5 29.5 -55 25.5 -30C23.5 -8.5 -23.5 -8.5 -25.5 -30Z';
      s += `<path d="${bd}" fill="${MS.fur}"/>` + split(bd, polyD([[8, -72], [34, -72], [34, -4], [-14, -4]]), MS.furDk) + split(bd, polyD([[-34, -72], [0, -72], [-24, -40], [-34, -36]]), MS.furLit);
      s += `<ellipse cx="6" cy="-30" rx="13.4" ry="17.4" fill="${MS.belly}"/>` + lune(6, -30, 13.4, 17.4, 330, 130, PAL.pipCreamDk);
      const hx = sigh ? 14 : 10, hy = sigh ? -88 : -82;
      const ht = sigh ? 14 + Math.sin(t * 1.3) * 2 : (o.tilt || 0);
      s += `<path d="M-14 -64Q4 -50 24 -60Q22 -68 4 -68Q-12 -68 -14 -64Z" fill="${MS.furDk}"/>`;
      s += `<g transform="rotate(${f2(ht)} ${hx} ${hy + 16})">` + mouseHeadV(hx, hy, o, sigh, talk) + `</g>`;
      s += limbV(quadPts(8, -54, H[1][0], H[1][1], 0, sigh ? 10 : 6, 5), 10, 8, MS.furLit, MS.fur) + knob(H[1][0], H[1][1], 6.2, MS.rose, .18);
      s += `</g></g>`;
      const hearts = o.hearts === undefined ? (sigh ? 1 : 0) : (o.hearts === true ? 1 : +o.hearts);
      if (hearts > 0) for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; s += heartV(26 + Math.sin(k * 6 + i) * 7 + i * 7, -118 - k * 56, 5.6 + k * 3, PAL.rose, hearts * Math.sin(k * Math.PI)); }
      return place({ ...o, s: (o.s || 1) * .82 }, s);
    };
    // The style-2 oat sack, for shots that draw the sack beside the idle mouse themselves (same signature as the
    // shot-local oatSackS in ep002/shots_b.js: inner coordinates, base at y).
    CH.mouse.sack = oatSackV;

    // ═════════════ SNAIL ═════════════
    // Sage foot (lit top, shade underside), an ochre-orange shell with a lit and a shade plane and a two-tone spiral
    // band, tapered eye stalks with sleepy lids. The blanket (any SVG) is tucked over the shell at (-10,-34).
    const SN = { foot: PAL.sage, shell: mixC(PAL.ochre, PAL.coral, .3) };
    SN.footDk = PAL.sageDk; SN.shellDk = dk(SN.shell, .2); SN.shellLit = lit(SN.shell, .2);
    CH.snail = function (o) {
      const t = o.t || 0, talk = clamp(o.talk || 0);
      const sl = o.sleep === undefined ? .62 : clamp(o.sleep);
      const breathe = Math.sin(t * 1.3) * 1.5;
      let s = shadowV(4, 2, 58, 7, .45);
      const foot = 'M-53.5 -1Q-57.5 -13 -42 -15.5L30 -17.5Q41 -19.5 45 -32.5Q49.5 -47.5 62 -47.5Q77.5 -45.5 75.5 -28Q73.5 -7 58.5 -1Z';
      s += `<path d="${foot}" fill="${SN.foot}"/>` + split(foot, 'M-60 -8H80V4H-60ZM58 -50L82 -50L82 -8L50 -8Z', SN.footDk) + split(foot, 'M44 -50L60 -50L48 -24L40 -24Z', lit(SN.foot, .2));
      s += `<path d="M-44 -6H50V-3.6H-44Z" fill="${lit(SN.foot, .24)}" opacity=".8"/>`;
      // shell: disc, shade lune, lit lune, a spiral band (shade) with a lit thread beside it
      s += `<g transform="translate(-8 ${f2(-42 + breathe)})"><circle r="35.6" fill="${SN.shell}"/>` + lune(0, 0, 35.6, 35.6, 318, 108, SN.shellDk) + lune(0, 0, 33, 33, 170, 262, SN.shellLit);
      let sp = ''; for (let i = 0; i <= 40; i++) { const a = i * .26, r = 28 - i * .62; sp += `${i ? 'L' : 'M'}${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`; }
      s += `<path d="${sp}" stroke="${dk(SN.shell, .3)}" stroke-width="5" fill="none"/><path d="${sp}" transform="translate(-1.6 -1.6)" stroke="${PAL.honeyLit}" stroke-width="1.6" fill="none" opacity=".8"/></g>`;
      if (o.blanket) s += `<g transform="translate(-10 ${f2(-34 + breathe)}) rotate(-4)">${o.blanket}</g>`;
      // eye stalks (sleepy, drooping)
      const dr = Math.sin(t * .9) * 4;
      const e1 = [58 + dr * .3, -80 + sl * 8], e2 = [74 + dr, -76 + sl * 10];
      s += limbV(quadPts(58, -40, e1[0], e1[1], 56 - (58 + e1[0]) / 2, -60 - (e1[1] - 40) / 2, 5), 7.4, 5.4, SN.foot, SN.footDk);
      s += limbV(quadPts(66, -40, e2[0], e2[1], 70 - (66 + e2[0]) / 2, -58 - (e2[1] - 40) / 2, 5), 7.4, 5.4, SN.foot, SN.footDk);
      const eo = { look: o.look || [.2, .3], blink: o.blink || 0, lid: sl, skin: SN.foot, sw: 2.2 };
      if (sl > .93) eo.closed = true;
      s += eyeS(e1[0], e1[1], 7.4, 7.9, { ...eo, pr: 4.4, skin: lit(SN.foot, .1) }) + eyeS(e2[0], e2[1], 7.9, 8.4, { ...eo, pr: 4.8 });
      s += STYLE.blush(72, -27, 1.5, { op: .75 });
      if (talk > .08) s += `<ellipse cx="66" cy="${f1(-22 + talk * 2)}" rx="${f1(3.2 + talk * 2)}" ry="${f1(2.2 + talk * 3)}" fill="${MOUTH}"/>`;
      else s += smileV(60, -24, 66, -20, 71, -25, 1.3);
      if (o.zzz) for (let i = 0; i < 3; i++) { const z = (t * .45 + i / 3) % 1; { const fs = 12 + z * 14; s += zGlyph(80 + z * 30 + Math.sin(z * 6) * 4 + fs * .3, -84 - z * 44, fs * .62 / 13, Math.min(1, z * 5) * (1 - z * z)); } }
      return place({ ...o, s: (o.s || 1) * .8 }, s);
    };

    // ═════════════ MONEY COWRIE (Monetaria moneta) ═════════════
    // A porcelain egg in flat planes: honey-cream back with ochre / plum speckles and faint sage bands, a milk underside
    // margin, a planar lit cap and shade crescent instead of the gloss gradient, crisp milk glints, a dark rim plane on
    // the lower right (no outline) and the toothed slit. peek: a little rose snail slides out; wink.
    const CW = { back: '#f2d9a0', under: '#fbf1dc', body: '#f2c2b2', slit: PAL.barkDk };
    CH.cowrie = function (o) {
      const t = o.t || 0, pk = clamp(o.peek || 0), wk = clamp(o.wink || 0);
      let s = shadowV(0, 2, 56, 8, .5);
      if (pk > 0) {
        const fx = 54 + pk * 22;
        s += `<g opacity="${f2(clamp(pk * 3))}"><path d="M-39 -.5Q-45 -6.5 -34 -8L${f1(36 + pk * 20)} -8Q${f1(fx + 1)} -8 ${f1(fx + 1)} -2Q${f1(fx - 1)} 2 ${f1(44 + pk * 18)} 2L-34 2Q-41 2 -39 -.5Z" fill="${CW.body}"/><path d="M-36 -2H${f1(fx)}Q${f1(fx - 2)} 2 ${f1(44 + pk * 18)} 2L-34 2Z" fill="${dk(CW.body, .14)}"/></g>`;
      }
      s += `<g transform="rotate(-4 0 -36)">`;
      const did = uid('cw');
      const egg = 'M-61.5 -38C-62.5 -64 -30.5 -78.5 2 -78.5C36.5 -78.5 64.5 -63 61.5 -38C59.5 -13 32.5 -1.5 0 -1.5C-32.5 -1.5 -60.5 -13 -61.5 -38Z';
      // the rim plane: the egg once more, darker, nudged down-right (reads as the shade edge of the porcelain)
      s += `<path d="${egg}" transform="translate(1.6 1.8)" fill="${dk(CW.back, .3)}"/>`;
      s += `<clipPath id="${did}"><path d="${egg}"/></clipPath><path d="${egg}" fill="${CW.back}"/><g clip-path="url(#${did})">`;
      s += `<path d="${luneD(-2, -46, 64, 34, 150, 290)}" fill="${lit(CW.back, .42)}"/>`;
      for (let i = 0; i < 24; i++) {
        const x = -50 + hash(i * 3.17 + .5) * 100, y = -74 + hash(i * 7.31 + .2) * 40, r = 1.6 + hash(i * 1.9) * 3.2;
        const col = i % 5 === 0 ? PAL.plumLit : i % 2 ? PAL.ochreDk : PAL.ochre;
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f2(r)}" fill="${col}" opacity="${f2(.45 + hash(i * 5.3) * .35)}"/>`;
      }
      for (const bx of [-30, -2, 26]) s += `<path d="M${bx - 6} -80C${bx + 4} -66 ${bx + 6} -52 ${bx} -36" stroke="${PAL.sageDk}" stroke-width="10" fill="none" opacity=".16"/>`;
      s += `<path d="${luneD(4, -42, 64, 36, 330, 70)}" fill="${dk(CW.back, .12)}"/>`;
      s += `<path d="M-63 -42C-34 -30 32 -30 63 -44L63 4L-63 4Z" fill="${CW.under}"/><path d="M-63 -42C-34 -30 32 -30 63 -44V-40.6C32 -26.6 -34 -26.6 -63 -38.6Z" fill="${PAL.ochreLit}"/>`;
      s += `<path d="M20 -30C40 -32 54 -36 63 -44V4H20Z" fill="${PAL.paper2}" opacity=".7"/>`;
      s += `</g>`;
      // the long toothed slit
      s += `<path d="M-48 -18.4C-20 -9 22 -9 52 -20.4C22 -16.6 -20 -16.6 -48 -18.4Z" fill="${CW.slit}" stroke="${CW.slit}" stroke-width="6.5"/>`;
      for (let i = 0; i < 12; i++) {
        const u = (i + .5) / 12, x = lerp(-41, 46, u), y = -17.6 + Math.sin(u * Math.PI) * 4;
        s += `<path d="M${f1(x - 1.2)} ${f1(y - 6.2)}q1.2 2.4 .6 4.2M${f1(x + 2.6)} ${f1(y + 6)}q-1.2 -2.4 -.6 -4" stroke="${PAL.paper}" stroke-width="2.8" fill="none"/>`;
      }
      s += `<path d="M50 -21q8 -1 11 -7l1.6 1.4q-4 7 -12.6 7.6ZM-46 -19q-7 -2 -11 -8l-1.6 1.4q4.4 7 12.6 8.6Z" fill="${CW.slit}"/>`;
      // crisp glints and a rim light (planar highlights, no gradient)
      s += `<path d="M-45 -49C-38 -66 -17 -74.5 6 -74.5C-15 -70 -34 -62 -39 -47Z" fill="${PAL.milk}"/><circle cx="-47" cy="-41" r="4" fill="${PAL.milk}"/>`;
      s += `<rect x="16" y="-73" width="13" height="7.5" rx="3" fill="${PAL.milk}" opacity=".95" transform="rotate(12 22 -69)"/><rect x="32" y="-69" width="5.5" height="5.5" rx="2" fill="${PAL.milk}" opacity=".85" transform="rotate(20 35 -66)"/>`;
      s += `<path d="M46 -60Q57 -52 58 -40Q53 -50 44 -57Z" fill="${PAL.milk}" opacity=".7"/>`;
      s += `<path d="M-46 -9C-28 -5 28 -5 46 -9" stroke="${PAL.milk}" stroke-width="2.2" fill="none" opacity=".8"/>`;
      s += `</g>`;
      for (let i = 0; i < 3; i++) { const k = .5 + .5 * Math.sin(t * 3.2 + i * 2.1); s += star4([-36, 22, 58][i], [-80, -90, -56][i], 4.6 + k * 6.4, i === 1 ? PAL.goldLit : PAL.milk, .35 + .65 * k); }
      if (pk > 0) {
        const hx = 54 + pk * 14, hy = -12 - pk * 3;
        const st = pk * 26, sw = Math.sin(t * 2.2) * 3 * pk;
        const e1 = [hx - 6 + sw * .5, hy - 10 - st], e2 = [hx + 9 + sw, hy - 8 - st * .92];
        const bodyDk = dk(CW.body, .14);
        s += limbV(quadPts(hx - 4, hy - 4, e1[0], e1[1], (hx - 8) - (hx - 4 + e1[0]) / 2, (hy - 10 - st * .5) - (hy - 4 + e1[1]) / 2, 4), 6.4, 4.6, CW.body, bodyDk);
        s += limbV(quadPts(hx + 5, hy - 4, e2[0], e2[1], (hx + 8) - (hx + 5 + e2[0]) / 2, (hy - 10 - st * .5) - (hy - 4 + e2[1]) / 2, 4), 6.4, 4.6, CW.body, bodyDk);
        const rx = 9.2 + pk * 6, ry = 7.2 + pk * 4;
        s += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${CW.body}"/>` + lune(hx, hy, rx, ry, 330, 120, bodyDk) + lune(hx, hy, rx * .9, ry * .9, 180, 260, lit(CW.body, .2));
        s += smileV(hx + 1, hy + 2, hx + 5, hy + 5.5, hx + 9, hy + 2, 1.2) + STYLE.blush(hx + 11, hy + .5, 1.1, { op: .8 });
        const er = 4 + pk * 2.4;
        s += eyeS(e1[0], e1[1], er + .6, er * 1.1 + .6, { look: [.3, 0], blink: o.blink || 0, skin: CW.body, pr: er * .66, sw: 2 });
        if (wk > .55) s += `<circle cx="${f1(e2[0])}" cy="${f1(e2[1])}" r="${f1(er * 1.08 + .6)}" fill="${CW.body}"/>` + lune(e2[0], e2[1], er * 1.08 + .6, er * 1.08 + .6, 320, 110, bodyDk) + eyeV(e2[0], e2[1] + 1, er * .75, er * .8, { closed: 'happy', sw: 2 });
        else s += eyeS(e2[0], e2[1], er * 1.06 + .6, er * 1.16 + .6, { look: [.3, 0], blink: Math.max(o.blink || 0, wk * 1.6), skin: CW.body, pr: er * .7, sw: 2 });
      }
      return place(o, s);
    };
  })();
}
