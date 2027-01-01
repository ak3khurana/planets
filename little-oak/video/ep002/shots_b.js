// EP002 shot list, part B: COLD OPEN (c00–c14), TITLE STING (t00–t02), ACT ONE: The Great Trading Tangle (a00–a35).
// Turnip's Trading Post the morning after Episode 1; the pebble; Sammy's song; the title swoop with the pebble gag;
// Benny's doomed Back Scratcher trading run (a want-chain tracker makes the tangle visible); flour; Grandpa.
(function () {
  'use strict';

  // ═════════════ shared geometry: the Trading Post interior (Episode 1's shop plates) ═════════════
  const CT = 730;                         // counter top (small folk stand on it, as on Ep1's lab bench)
  const FLOOR = 1000;                     // where the back wall meets the floor; the door threshold
  const TUR = { x: 1200, y: 760, s: 1.15 };
  const SCALE = { x: 1460, y: 732, s: 1.1 };
  const CO = { pip: 860, peb: 948, lady: 610, mouse: 400 };            // cold-open places on the counter

  // ───────── small drawing helpers ─────────
  const lin = (t, a, b) => prog(t, a, b, Ease.lin);
  const scr = (c, wx, wy) => [(wx - c[0]) * c[2] + 960, (wy - c[1]) * c[2] + 540];   // d=1 world → screen
  // the smooth gray pebble (~84×60 at s=1, centred). smile 0..1 brings out the little crack that looks like a grin
  function pebble(x, y, s = 1, o = {}) {
    if (STYLE_V2) return V2.pebble(x, y, s, o);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(s)})">`;
    g += `<ellipse cx="2" cy="27" rx="38" ry="6" fill="#3b2719" opacity="${o.shadow === false ? 0 : .18}"/>`;
    g += `<path d="M-41 7 C-45 -17 -15 -31 12 -28 C41 -25 49 0 35 16 C19 31 -33 33 -41 7Z" fill="#a9adab" stroke="${OUT}" stroke-width="4.5"/>`;
    g += `<path d="M-36 9 C-30 24 10 27 30 14 C18 26 -20 30 -36 9Z" fill="#8d9290" opacity=".8"/>`;
    g += `<path d="M-22 -14 q14 -9 30 -5" stroke="#e4e6e4" stroke-width="6" fill="none"/><circle cx="18" cy="-16" r="3" fill="#eef0ee"/>`;
    g += `<circle cx="-24" cy="10" r="1.8" fill="#7f8482"/><circle cx="26" cy="6" r="1.5" fill="#7f8482"/><circle cx="-6" cy="18" r="1.4" fill="#7f8482"/>`;
    const k = o.smile || 0;
    g += `<path d="M-12 4 Q2 ${f1(10 + k * 7)} 16 3" stroke="#6f7472" stroke-width="${f1(2.2 + k * 1.6)}" fill="none" opacity="${f2(.16 + k * .8)}"/>`;
    if (k > .02) g += `<circle cx="-7" cy="-6" r="${f1(2 + k * 1.4)}" fill="#5d6260" opacity="${f2(k)}"/><circle cx="11" cy="-7" r="${f1(2 + k * 1.4)}" fill="#5d6260" opacity="${f2(k)}"/>`;
    return g + `</g>`;
  }
  // red ✗ over an icon (k 0..1 draws the two strokes)
  function cross(x, y, r, k) {
    if (STYLE_V2) return V2.cross(x, y, r, k);
    if (k <= 0) return '';
    const a = clamp(k * 2), b = clamp(k * 2 - 1);
    return `<path d="M${f1(x - r)} ${f1(y - r)} L${f1(x - r + 2 * r * a)} ${f1(y - r + 2 * r * a)}" stroke="#b8442e" stroke-width="${f1(r * .26)}" fill="none"/>` + (b > 0 ? `<path d="M${f1(x + r)} ${f1(y - r)} L${f1(x + r - 2 * r * b)} ${f1(y - r + 2 * r * b)}" stroke="#b8442e" stroke-width="${f1(r * .26)}" fill="none"/>` : '');
  }
  function check(x, y, r, k) { return k <= 0 ? '' : `<path d="M${f1(x - r)} ${f1(y)} L${f1(x - r * .25)} ${f1(y + r * .7)} L${f1(x + r)} ${f1(y - r * .8)}" stroke="#4f8a3e" stroke-width="${f1(r * .28)}" fill="none" stroke-dasharray="${f1(r * 3.2)}" stroke-dashoffset="${f1(r * 3.2 * (1 - k))}"/>`; }
  // a round icon medallion (cream disc, outline) with an icon inside
  function medal(x, y, r, inner, k = 1, o = {}) {
    if (STYLE_V2) return V2.medal(x, y, r, inner, k, o);
    if (k <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})"><circle r="${r}" fill="${o.bg || '#fff7e2'}" stroke="${OUT}" stroke-width="5"/>${o.ring ? `<circle r="${r - 7}" fill="none" stroke="${o.ring}" stroke-width="3"/>` : ''}${inner}</g>`;
  }
  // a little musical note
  const note = (x, y, s = 1, rot = 0, col = '#6b3f12') => STYLE_V2 ? V2.note(x, y, s, rot, col) : `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"><ellipse cx="0" cy="0" rx="13" ry="9.5" transform="rotate(-20)" fill="${col}"/><path d="M11 -3 V-44 Q24 -38 27 -24" stroke="${col}" stroke-width="5" fill="none"/></g>`;
  // a soft thought bubble with an icon; tail puffs run down toward (tx,ty) (local to the bubble centre)
  function thought(x, y, r, inner, k, tx = -.8, ty = 1.4) {
    if (STYLE_V2) return V2.thought(x, y, r, inner, k, tx, ty);
    if (k <= 0) return '';
    const p = popScale(k);
    let cl = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; cl += `<circle cx="${f1(Math.cos(a) * r * .72)}" cy="${f1(Math.sin(a) * r * .62)}" r="${f1(r * (.42 + (i % 2) * .08))}"/>`; }
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(p)})">`;
    s += `<circle cx="${f1(tx * r * .95)}" cy="${f1(ty * r * .8)}" r="${f1(r * .14)}" fill="#fffaf0" stroke="${OUT}" stroke-width="3.5"/><circle cx="${f1(tx * r * 1.25)}" cy="${f1(ty * r * 1.12)}" r="${f1(r * .085)}" fill="#fffaf0" stroke="${OUT}" stroke-width="3"/>`;
    s += `<g fill="${OUT}" transform="scale(1.035)">${cl}</g><g fill="#fffaf0">${cl}</g>${inner}</g>`;
    return s;
  }
  // a pill caption on a cream backing (text fitted to its box)
  function pill(x, y, text, size, o = {}) {
    if (STYLE_V2) return V2.pill(x, y, text, size, o);
    const fam = o.font || 'Fraunces', wt = o.weight || 900;
    const sz = o.max ? fitSize(text, o.max, size, fam, wt) : size;
    const w = textW(text, sz, fam, wt) + (o.pad || 60), h = sz * 1.5;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(o.k === undefined ? 1 : popScale(o.k))})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${o.bg || '#fbf1d6'}" stroke="${OUT}" stroke-width="5"${o.shadow === false ? '' : ' filter="url(#fShadow)"'}/>${txt(0, sz * .34, text, { size: sz, font: fam, weight: wt, fill: o.fill || '#6b3f12', stroke: false })}</g>`;
  }

  // ───────── style 2 ("folk-modern", the default): the same helpers drawn as flat colour planes with no outlines,
  // planar shading lit from the upper left, the STYLE palette, cream paper faces in teal frames, flat offset shadows.
  // V2 exists only when STYLE_V2 (STYLE and GEO are read nowhere else), so style 1 draws exactly as before.
  const V2 = STYLE_V2 ? (() => {
    const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mix = STYLE.mix, lune = STYLE.lune, split = GEO.split;
    const SH = '#3a2117', BROWN = '#5a3420', DEEP = PAL.barkDk;          // flat shadow ink; deep-brown lettering
    const TXT = { '#6b3f12': BROWN, '#5a3415': BROWN, '#a8452e': PAL.vermDk };
    const rr = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
    const fl = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
    const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
    const ring = (cx, cy, r) => `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
    // the pebble: a cool stone grey (it reads as stone on the warm wood), lit face upper left, shade face lower right
    const PEB = 'M-41 7 C-45 -17 -15 -31 12 -28 C41 -25 49 0 35 16 C19 31 -33 33 -41 7Z', STONE = mix(PAL.greyL, PAL.mistDk, .3);
    function pebble(x, y, s = 1, o = {}) {
      let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(s)})">`;
      if (o.shadow !== false) g += `<ellipse cx="4" cy="27" rx="38" ry="6" fill="${SH}" opacity=".16"/>`;
      g += fl(PEB, STONE) + split(PEB, 'M-60 12C-22 28 22 14 44 -34H70V50H-60Z', dk(STONE, .2)) + split(PEB, 'M-60 -50H36C4 -28 -26 -18 -60 2Z', lit(STONE, .26));
      g += `<path d="M-24 -15q14 -9 30 -5" stroke="${PAL.milk}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>` + circ(17, -17, 2.8, PAL.milk, 'opacity=".8"');
      const sp = dk(STONE, .32);
      g += circ(-24, 10, 1.8, sp) + circ(26, 6, 1.5, sp) + circ(-6, 18, 1.4, sp) + circ(6, -6, 1.2, sp, 'opacity=".6"');
      const k = o.smile || 0;
      g += `<path d="M-12 4 Q2 ${f1(10 + k * 7)} 16 3" stroke="${PAL.inkSoft}" stroke-width="${f1(2.2 + k * 1.6)}" stroke-linecap="round" fill="none" opacity="${f2(.16 + k * .8)}"/>`;
      if (k > .02) g += circ(-7, -6, 2 + k * 1.4, PAL.ink, `opacity="${f2(k)}"`) + circ(11, -7, 2 + k * 1.4, PAL.ink, `opacity="${f2(k)}"`);
      return g + `</g>`;
    }
    function cross(x, y, r, k) {
      if (k <= 0) return '';
      const a = clamp(k * 2), b = clamp(k * 2 - 1), st = `stroke="${PAL.vermDk}" stroke-width="${f1(r * .26)}" stroke-linecap="round" fill="none"`;
      return `<path d="M${f1(x - r)} ${f1(y - r)} L${f1(x - r + 2 * r * a)} ${f1(y - r + 2 * r * a)}" ${st}/>` + (b > 0 ? `<path d="M${f1(x + r)} ${f1(y - r)} L${f1(x + r - 2 * r * b)} ${f1(y - r + 2 * r * b)}" ${st}/>` : '');
    }
    // a printed seal: flat shadow, teal ring (shade on the lower right), cream face, a ring of ochre seed dots
    function medal(x, y, r, inner, k = 1, o = {}) {
      if (k <= 0) return '';
      const face = o.bg ? mix(o.bg, PAL.milk, .3) : PAL.milk, T = Math.max(5, r * .085), n = Math.round(r * .36);
      let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">` + circ(6, 8, r, SH, 'opacity=".2"');
      g += circ(0, 0, r, PAL.tealDk) + lune(0, 0, r, r, 315, 135, dk(PAL.tealDk, .22)) + circ(0, 0, r - T, face) + lune(0, 0, r - T, r - T, 330, 150, dk(face, .05));
      for (let i = 0; i < n; i++) { const a = i / n * 6.283; g += circ(Math.cos(a) * (r - T - 6.5), Math.sin(a) * (r - T - 6.5), Math.max(1.6, r * .028), PAL.ochre); }
      return g + inner + `</g>`;
    }
    // a musical note: plum or ochre, with a small lit spot on the head
    const NOTE = { '#6b3f12': PAL.plum, '#c9961e': PAL.ochreDk };
    const note = (x, y, s = 1, rot = 0, col = '#6b3f12') => { const c = NOTE[col] || col; return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"><ellipse cx="0" cy="0" rx="13" ry="9.5" transform="rotate(-20)" fill="${c}"/><ellipse cx="-4" cy="-2.5" rx="4.6" ry="2.6" transform="rotate(-20)" fill="${lit(c, .32)}"/><path d="M11 -3 V-44 Q24 -38 27 -24" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`; };
    // a cream cloud: flat shadow, a paper shade band under the scallops, two tail puffs
    function thought(x, y, r, inner, k, tx = -.8, ty = 1.4) {
      if (k <= 0) return '';
      let d = '';
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; d += ring(Math.cos(a) * r * .72, Math.sin(a) * r * .62, r * (.42 + (i % 2) * .08)); }
      d += `M${f1(-r * .8)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(r * 1.6)} 0a${f1(r * .8)} ${f1(r * .66)} 0 1 0 ${f1(-r * 1.6)} 0`;
      const P = [[tx * r * .95, ty * r * .8, r * .14], [tx * r * 1.25, ty * r * 1.12, r * .085]];
      let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(k))})">`;
      s += `<g transform="translate(8 10)" fill="${SH}" opacity=".18"><path d="${d}"/>${P.map(([px, py, pr]) => `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}"/>`).join('')}</g>`;
      P.forEach(([px, py, pr]) => { s += circ(px, py, pr, PAL.milk) + lune(px, py, pr, pr, 330, 150, PAL.paper2); });
      s += fl(d, PAL.milk) + split(d, `M${f1(-2 * r)} ${f1(r * .42)}H${f1(2 * r)}V${f1(2 * r)}H${f1(-2 * r)}Z`, PAL.paper2);
      return s + inner + `</g>`;
    }
    // a printed paper pill: flat shadow, teal frame band (darker along the bottom: a bevel), cream face, ochre rule
    function pill(x, y, text, size, o = {}) {
      const fam = o.font || 'Fraunces', wt = o.weight || 900;
      const sz = o.max ? fitSize(text, o.max, size, fam, wt) : size;
      const w = textW(text, sz, fam, wt, 0, o.italic) + (o.pad || 60), h = sz * 1.5, r = h / 2, T = Math.max(4.5, Math.min(8, h * .085)), F = o.frame || PAL.tealDk;
      let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(o.rot || 0)}) scale(${f2(o.k === undefined ? 1 : popScale(o.k))})">`;
      if (o.shadow !== false) g += fl(rr(-w / 2 + 6, -h / 2 + 8, w, h, r), SH, 'opacity=".22"');
      g += fl(rr(-w / 2, -h / 2, w, h, r), dk(F, .24)) + fl(rr(-w / 2, -h / 2, w, h - T * .9, r), F) + fl(rr(-w / 2 + r * .5, -h / 2, w - r, 2.5, 1), lit(F, .2));
      g += fl(rr(-w / 2 + T, -h / 2 + T, w - 2 * T, h - 2 * T, r - T), o.face || PAL.milk) + `<path d="${rr(-w / 2 + T - 1, -h / 2 + T - 1, w - 2 * T + 2, h - 2 * T + 2, r - T + 1)}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
      return g + txt(0, sz * .34, text, { size: sz, font: fam, weight: wt, fill: TXT[o.fill || '#6b3f12'] || o.fill, stroke: false, italic: o.italic }) + `</g>`;
    }
    // a heart: coral, the right half a shade plane, a lit spot upper left
    const HEART = 'M0 22 C-34 -2 -30 -30 -12 -30 C-4 -30 0 -24 0 -18 C0 -24 4 -30 12 -30 C30 -30 34 -2 0 22Z';
    const heart = () => `<path d="M3 26 C-31 2 -27 -26 -9 -26 C-1 -26 3 -20 3 -14 C3 -20 7 -26 15 -26 C33 -26 37 2 3 26Z" fill="${SH}" opacity=".16"/>` + fl(HEART, PAL.coral) + split(HEART, 'M0 -40H40V30H0Z', PAL.coralDk) + `<ellipse cx="-15" cy="-18" rx="6" ry="4" transform="rotate(-30 -15 -18)" fill="${PAL.coralLit}"/>`;
    // a sweat drop: pale teal with a shade half and a lit fleck
    const DROP = 'M0 -12 C6 -4 8 2 0 8 C-8 2 -6 -4 0 -12Z';
    const drop = () => fl(DROP, PAL.tealLit) + split(DROP, 'M0 -14H10V10H0Z', PAL.teal) + circ(-2.6, 0, 1.8, PAL.milk, 'opacity=".9"');
    // lettering printed without an outline: a darker offset print underneath, then the colour
    const print = (x, y, s, o, under = DEEP, off = (o.size || 48) * .05) => txt(x + off, y + off * 1.3, s, Object.assign({}, o, { fill: under, stroke: false })) + txt(x, y, s, Object.assign({}, o, { stroke: false }));
    // the want-chain bar: the cream card with the teal key frame (the FX card language), at any width
    const bar = (x, y, w, h, op) => FX.parch(x + w / 2, y + h / 2, w, h, '', 1, { _raw: true, op });
    // the corner wall clock: a wooden rim with planar shading, a cream face, ink hands, an ochre pin
    function clock(mA, hA) {
      let s = circ(6, 8, 74, SH, 'opacity=".22"') + circ(0, 0, 74, PAL.wood) + lune(0, 0, 74, 74, 315, 135, PAL.woodDk) + lune(0, 0, 70, 70, 165, 275, PAL.woodLit);
      s += circ(0, 0, 60, PAL.milk) + lune(0, 0, 60, 60, 330, 150, PAL.paper) + `<circle r="60.5" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
      for (let i = 0; i < 12; i++) s += `<path transform="rotate(${i * 30})" d="M0 -52 V${i % 3 ? -46 : -40}" stroke="${PAL.inkSoft}" stroke-width="${i % 3 ? 3 : 5}" stroke-linecap="round"/>`;
      s += `<path transform="rotate(${f2(hA)})" d="M0 6 V-30" stroke="${PAL.ink}" stroke-width="8" stroke-linecap="round"/><path transform="rotate(${f2(mA)})" d="M0 8 V-46" stroke="${PAL.ink}" stroke-width="5" stroke-linecap="round"/>`;
      return s + circ(0, 0, 7, PAL.ochre) + lune(0, 0, 7, 7, 315, 135, PAL.ochreDk);
    }
    // the sing-along line: milk lettering on a deep-brown band with an inset ochre rule
    function lyric(x, y, l, size) {
      const w = textW(l, size, 'Nunito', 900) + 72, h = size * 1.42, y0 = y - size * .34 - h / 2;
      return fl(rr(x - w / 2, y0, w, h, h / 2), DEEP, 'opacity=".84"') + `<path d="${rr(x - w / 2 + 6, y0 + 6, w - 12, h - 12, h / 2 - 6)}" fill="none" stroke="${PAL.ochre}" stroke-width="2" opacity=".75"/>` + txt(x, y, l, { size, font: 'Nunito', weight: 900, fill: PAL.milk, stroke: false });
    }
    // a title letter in folk wood type: a honey face (upper two thirds lit), weighted with a same-colour edge (not an
    // outline), on a short deep-brown extrusion to the lower right; an oak sprig on top
    function letter(ch, sz) {
      const id = uid('bTL'), T = (dx, dy, c) => txt(dx, dy, ch, { size: sz, fill: c, stroke: c, sw: sz * .05, shadow: false });
      let s = T(sz * .045, sz * .06, DEEP) + T(sz * .03, sz * .04, DEEP) + T(sz * .015, sz * .02, DEEP) + T(0, 0, PAL.honey);
      s += `<clipPath id="${id}"><rect x="${-sz}" y="${-sz * 1.2}" width="${2 * sz}" height="${f1(sz * .95)}"/></clipPath><g clip-path="url(#${id})">${T(0, 0, PAL.honeyLit)}</g>`;
      return s + GEO.leaf(-15, -153, .5, -40, PAL.sage) + GEO.leaf(9, -152, .46, 45, PAL.moss);
    }
    // the floor boards (plate): wood planks with darker seams, a skirting board with a lit top edge
    function floor(x0, y0, w, y1) {
      let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${PAL.wood}"/>`;
      for (let i = 0; i < 5; i++) { const y = y0 + 34 + i * (58 + i * 16); s += `<rect x="${x0}" y="${y}" width="${w}" height="5" fill="${dk(PAL.wood, .2)}"/><rect x="${x0}" y="${y + 5}" width="${w}" height="3" fill="${lit(PAL.wood, .12)}"/>`; }
      s += `<rect x="${x0}" y="${y0 - 24}" width="${w}" height="24" fill="${PAL.woodDk}"/><rect x="${x0}" y="${y0 - 24}" width="${w}" height="5" fill="${PAL.woodLit}"/>`;
      return STYLE.paint(s, 'paint');
    }
    return { PAL, BROWN, pebble, cross, medal, note, thought, pill, heart, drop, print, bar, clock, lyric, letter, floor };
  })() : null;

  // ───────── the shop floor (Episode 1 never showed it; Grandpa needs somewhere to stand). Flat planes only: the door
  // itself is the engine's exterior set (SETS.ep2 'steps'), so no scenery is hand-drawn here.
  definePlate('b_floor', { x: -400, y: FLOOR - 30, w: 2800, h: 1430 - FLOOR }, () => {
    if (STYLE_V2) return V2.floor(-400, FLOOR, 2800, 1400);
    let s = `<rect x="-400" y="${FLOOR}" width="2800" height="${1400 - FLOOR}" fill="#b98352"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="-400" y="${FLOOR + 34 + i * (58 + i * 16)}" width="2800" height="5" fill="#a5703f"/>`;
    s += `<rect x="-400" y="${FLOOR - 24}" width="2800" height="24" fill="#a8743f"/><rect x="-400" y="${FLOOR - 24}" width="2800" height="5" fill="#c4915a"/>`;
    return s;
  }, 1.0);
  // morning sunbeam from the window and slow dust motes (back layer)
  function sunbeam(t, k = 1) {
    if (k <= 0) return '';
    let s = `<path d="M1360 190 L1650 190 L1120 980 L520 980Z" fill="#fff4cc" opacity="${f2(.2 * k)}"/><path d="M1420 190 L1590 190 L1060 980 L760 980Z" fill="#fff8de" opacity="${f2(.14 * k)}"/>`;
    for (let i = 0; i < 9; i++) { const ph = (t * .05 + hash(i * 3.1)) % 1, x = lerp(1500, 860, ph) + Math.sin(t * .7 + i) * 30 + (hash(i) - .5) * 220, y = lerp(260, 900, ph) + Math.cos(t * .5 + i * 2) * 14; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.2 + hash(i * 7) * 2)}" fill="#fffbe8" opacity="${f2(k * .7 * Math.sin(ph * Math.PI))}"/>`; }
    return s;
  }
  // the whole shop: back (d .85: wall, shelves, honey) + floor/door/inner (d 1) + counter + front
  function shop(t, c, inner, front = '', o = {}) {
    // the same layers as SETS.ep2.scene('shopHoney'), with the floor slipped under the cast
    const jars = o.jars === undefined ? 6 : o.jars;
    const honey = jars === 6 ? P('shop_honey6') : jars === 0 && o.soldOut !== false ? P('shop_honey0') : SETS.shopHoney({ jars, soldOut: o.soldOut });
    return world(c, [[.85, P('shop_back') + honey + sunbeam(t, o.beam === undefined ? 1 : o.beam) + (o.backExtra || '')],
      [1, P('b_floor') + inner + P('shop_counter') + honestScale(SCALE.x, SCALE.y, Math.sin(t * 1.3) * 2 + (o.tilt || 0), SCALE.s) + front]]);
  }

  // the field mouse's oat sack (same drawing chars2.js uses in her sigh pose, so idle → sigh is seamless)
  function oatSackS(x, y, s = 1) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    g += `<path d="M-36 0 Q-44 -30 -30 -54 Q-22 -64 -14 -66 L14 -66 Q22 -64 30 -54 Q44 -30 36 0 Q0 5 -36 0Z" fill="url(#gSack)" stroke="${OUT}" stroke-width="3"/>`;
    g += `<path d="M-14 -66 Q-21 -78 -10 -84 Q0 -78 10 -84 Q21 -78 14 -66Z" fill="#e2cb98" stroke="${OUT}" stroke-width="2.6"/>`;
    g += `<path d="M-15 -65 Q0 -60 15 -65" stroke="#9a6a36" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 5; i++) g += `<ellipse cx="${-8 + i * 4}" cy="${-82 + (i % 2) * 2}" rx="2" ry="4.2" transform="rotate(${-30 + i * 15} ${-8 + i * 4} ${-82 + (i % 2) * 2})" fill="#f0dca0" stroke="${OUT}" stroke-width="1"/>`;
    g += `<path d="M-32 -26 l6 3 M26 -36 l7 -2 M-24 -10 l5 4 M20 -14 l6 2" stroke="#a88a52" stroke-width="1.6"/>`;
    g += `<text x="2" y="-22" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="15" fill="#7a4a26" opacity=".85">OATS</text>`;
    return g + `</g>`;
  }

  // ═════════════ COLD OPEN ═════════════
  // the "freeze" while Sammy sings: everyone but Sammy holds still (their clock stops)
  const frozen = (t) => t > S('c07') + .25 && t < S('c08') + .1;
  function coCast(t, o = {}) {
    const ft = frozen(t) ? S('c07') + .25 : t;                 // time for the bystanders
    let inner = '', front = '';
    // Mrs. Turnip behind the counter
    const tLook = t < S('c01') ? [-.7, .1] : t < S('c04') ? [-.8, .3] : t < S('c07') ? [-.8, .2] : t < S('c09') ? [-.9, .2] : [-.8, .25];
    const squint = t > W('c04', 'quinted') - .5 && t < W('c04', 'rock') - .25 ? .62 * env(t, W('c04', 'quinted') - .5, W('c04', 'rock') - .25, .25, .2) : 0;
    const dab = t > S('c09') - .1 && t < W('c09', 'but') - .2;
    const tLean = t > S('c04') && t < En('c04') ? -6 * env(t, S('c04'), En('c04'), .4, .5) : 0;
    inner += A('turnip', ft, { x: TUR.x, y: TUR.y, s: TUR.s, f: 1, rot: tLean, look: o.tLook || tLook, pose: dab ? 'dab' : undefined, blink: frozen(t) ? 0 : Math.max(blinkOf('TURNIP', t), squint), talk: frozen(t) ? 0 : mouth('TURNIP', t) });
    // the field mouse on her oat sack (left end of the counter) and the ladybug with her basket
    const sigh = t > S('c08') + 1.15;
    if (!o.noExtras) {
      if (sigh) front += CH.mouse({ x: CO.mouse, y: CT, s: 1.3, t, pose: 'sigh' });
      else front += (STYLE_V2 && CH.mouse.sack ? CH.mouse.sack : oatSackS)(CO.mouse + 58 * .82 * 1.3, CT, .9 * .82 * 1.3) + CH.mouse({ x: CO.mouse, y: CT, s: 1.3, t: ft, look: t > S('c05') ? [1, -.3] : [.6, 0], blink: frozen(t) ? 0 : blinkOf('mouse', t) });
      const drop = prog(t, S('c08') + .02, S('c08') + 1.0, Ease.lin);
      front += CH.ladybug({ x: CO.lady, y: CT, s: 1.45, t: ft, drop, look: t > S('c05') ? [1, -.2] : [.5, 0], blink: frozen(t) ? 0 : blinkOf('lady', t) });
    }
    return [inner, front];
  }
  // Sammy in the cold open; returns his SVG (front layer). o.thrust hides the pebble while it flies to camera.
  function coPip(t, o = {}) {
    const x = CO.pip;
    const lt = (id) => t >= S(id) && t < En(id) + .35;
    let pose = 'present', mood = 'happy', lift = .3, item = pebble(0, 0, .62, { smile: o.smile || 0, shadow: false }), look = [.5, -.1], extra = {};
    if (t < S('c01')) { lift = .15 + .1 * Math.sin(t * 1.4); look = [.9, .3]; mood = 'happy'; }
    else if (t < S('c03')) { lift = .55 + .45 * lin(t, W('c01', 'for') - .1, W('c01', 'this')); look = [.15, -.05]; mood = t > W('c01', 'delicious') ? 'excited' : 'happy'; }
    else if (t < S('c04')) { lift = .9 - .2 * lin(t, S('c03'), S('c03') + 1); look = t > W('c03', 'squint') - .3 ? [.9, .5] : [.2, 0]; extra.lid = t > W('c03', 'squint') - .2 && t < W('c03', 'smiling') + .1 ? .62 : 0; mood = t > W('c03', 'smiling') ? 'excited' : 'happy'; }
    else if (t < S('c05')) { lift = .8; look = [1, -.35]; mood = t > W('c04', 'rock') ? 'worried' : 'happy'; }
    else {
      // the pebble is set down beside him
      item = null;
      if (t < S('c06')) { pose = t > W('c05', 'song') - .25 ? 'raise' : 'stand'; mood = t < W('c05', 'then') ? 'sad' : t > W('c05', 'song') - .25 ? 'excited' : 'determined'; look = t < W('c05', 'then') ? [.6, .4] : [.3, -.2]; extra.lift = 1; extra.coin = false; }
      else if (t < S('c07')) { pose = 'think'; mood = 'determined'; look = [.2, .2]; }
      else if (t < En('c07') - .3) { pose = 'sing'; extra.notes = true; mood = 'joy'; }
      else if (t < S('c09')) { pose = 'stand'; mood = 'joy'; extra.blush = 1; }
      else if (t < S('c10')) { pose = 'stand'; mood = 'happy'; look = [1, -.4]; extra.blush = .6; }
      else if (t < S('c11')) { pose = 'raise'; extra.lift = 1; extra.coin = false; mood = 'excited'; look = [1, -.4]; }
      else if (t < S('c12')) { pose = 'stand'; mood = t > W('c11', 'coins') ? 'worried' : 'happy'; look = [1, -.4]; }
      else { pose = 'deflate'; }
    }
    const d = pose === 'deflate' ? (t < S('c13') ? prog(t, S('c12') + .2, S('c12') + 2.1, Ease.sine) : 1 - prog(t, W('c13', 'then') - .1, W('c13', 'then') + .9, Ease.back) * .55 - prog(t, W('c13', 'why') - .2, W('c13', 'why') + .5, Ease.back) * .45) : 0;
    let s = '';
    if (pose === 'deflate') s += A('sammy', t, { x, y: CT, s: 1, pose: 'deflate', deflate: clamp(d), mood: d > .12 ? (t > W('c13', 'then') ? 'determined' : 'sad') : 'excited', look: t > S('c13') ? [0, 0] : [.6, .3] });
    else s += A('sammy', t, Object.assign({ x, y: CT, s: 1, pose, mood, lift, item: o.thrust ? '' : item, look }, extra));
    return s;
  }
  // the pebble on the counter (after Sammy sets it down)
  const pebbleDown = (t) => t > S('c05') ? pebble(CO.peb, CT - 22, .62, { smile: 0 }) : '';
  function coldOpen(t, c, o = {}) {
    const [inner, front] = coCast(t, o);
    return shop(t, c, inner, front + coPip(t, o) + pebbleDown(t), { jars: 6 });
  }

  // c00: the next morning; Sammy on the counter admiring his pebble
  cut(S('c00'), t => {
    const c = camKF(t, [[S('c00'), [1060, 560, 1.0]], [En('c00'), [1000, 590, 1.12]]], Ease.sine);
    let s = coldOpen(t, c);
    const nm = pin(t, S('c00') + .2, En('c00') - .1);
    if (nm > 0) s += STYLE_V2 ? `<g opacity="${f2(nm)}">${V2.pill(550, 100, 'The next morning...', 46, { font: 'IM Fell English', weight: 400, italic: true, pad: 90 })}</g>` : `<g opacity="${f2(nm)}"><rect x="200" y="56" width="700" height="88" rx="44" fill="#2a1a10" opacity=".6"/>${txt(550, 114, 'The next morning...', { size: 46, font: 'IM Fell English', weight: 400, fill: '#fff7e6', stroke: false, italic: true })}</g>`;
    return s;
  });
  // c01: straight to camera, pebble held high; "...for THIS?" it comes right up to the lens
  cut(S('c01'), t => {
    const thr = prog(t, W('c01', 'this') - .12, W('c01', 'this') + .28, Ease.back) * (1 - prog(t, S('c02') + .25, S('c02') + .8, Ease.io));
    const c = camKF(t, [[S('c01'), [905, 612, 2.3]], [W('c01', 'delicious'), [908, 618, 2.5]], [W('c01', 'this') + .3, [905, 622, 2.62]]], Ease.sine);
    let s = coldOpen(t, c, { thrust: thr > .02 });
    if (thr > .02) {
      // where the pebble sits in Sammy's wings, on screen
      const lift = 1, [hx, hy] = scr(c, CO.pip + 80, CT - 58 - lift * 34);
      const x = lerp(hx, 1180, thr), y = lerp(hy, 790, thr), k = lerp(.62 * c[2], 4.2, thr);
      s += pebble(x, y, k, { rot: -8 * thr, shadow: false });
      s += STYLE_V2 ? FX.vignette(f2(.5 * thr)) : `<rect width="1920" height="1080" fill="url(#gVig)" opacity="${f2(.5 * thr)}"/>`;
    }
    return s;
  });
  // c02: the viewer pause, "Would YOU trade?" (seed cake ⇄ pebble), Sammy waits
  cut(S('c02'), t => {
    const c = camKF(t, [[S('c02') - .2, [905, 622, 2.62]], [S('c02') + .5, [800, 618, 2.45]]], Ease.sine);
    let s = coldOpen(t, c);
    const fr = clamp((t - S('c02')) / (En('c02') - S('c02')));
    s += FX.think(560, 300, B('c02').prompt, prog(t, S('c02') - .1, S('c02') + .3, Ease.lin), fr);
    const k = pop(t, S('c02') + .15, .45);
    if (k > 0 && STYLE_V2) s += `<g transform="translate(560 940) scale(.9)">${FX.parch(0, 0, 600, 220, `<g transform="translate(-170 4)">${ICON.seedcake(1.9)}</g>${txt(0, 26, '⇄', { size: 90, font: 'Nunito', fill: V2.PAL.ochreDk, stroke: false })}<g transform="translate(170 0)">${pebble(0, 0, 1.45, { shadow: false })}</g>`, k, { _raw: true })}</g>`;
    else if (k > 0) s += `<g transform="translate(560 940) scale(.9) scale(${f2(popScale(k))})"><rect x="-300" y="-110" width="600" height="220" rx="30" fill="#fbf1d6" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/><g transform="translate(-170 4)">${ICON.seedcake(1.9)}</g>${txt(0, 26, '⇄', { size: 90, font: 'Nunito', fill: '#b8863a', stroke: false })}<g transform="translate(170 0)">${pebble(0, 0, 1.45, { shadow: false })}</g></g>`;
    return s;
  });
  // c03: smooth... round-ish... squint... it's smiling (a slow push to the pebble)
  cut(S('c03'), t => {
    const sq = W('c03', 'squint'), sm = W('c03', 'smiling');
    const c = camKF(t, [[S('c03'), [930, 610, 2.1]], [sq - .4, [935, 615, 2.25]], [sq + .5, [925, 610, 3.0]], [En('c03') + .6, [930, 612, 3.15]]], Ease.sine);
    const smile = prog(t, sm - .15, sm + .35, Ease.out);
    let s = coldOpen(t, c, { smile });
    // "smooth": a sparkle runs over it; "round-ish": a dotted outline traces it
    const [px, py] = scr(c, CO.pip + 80, CT - 58 - 34 * (.9 - .2 * lin(t, S('c03'), S('c03') + 1)));
    const sp = env(t, W('c03', 'smooth') - .1, W('c03', 'smooth') + .7, .15, .3);
    if (sp > 0) s += FX.star(px - 10 + 40 * lin(t, W('c03', 'smooth') - .1, W('c03', 'smooth') + .6), py - 12 * c[2] / 2, 12 * sp, sp);
    const ro = env(t, W('c03', 'roundish') - .1, W('c03', 'roundish') + 1.0, .15, .3);
    if (ro > 0) s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(32 * c[2])}" ry="${f1(24 * c[2])}" fill="none" stroke="#fff7e6" stroke-width="6" stroke-dasharray="14 12" opacity="${f2(ro)}" transform="rotate(${f1(t * 60)} ${f1(px)} ${f1(py)})"/>`;
    if (smile > 0) s += FX.sparkles(t, px, py, 55 * c[2], 5, 17);
    return s;
  });
  // c04: Mrs. Turnip leans in and squints too. "It's still a rock."
  cut(S('c04') - .35, t => {
    const c = camKF(t, [[S('c04') - .35, [1035, 590, 1.55]], [En('c04') + .4, [1050, 585, 1.62]]], Ease.sine);
    const smile = 1 - prog(t, W('c04', 'rock') - .1, W('c04', 'rock') + .4);
    return coldOpen(t, c, { smile });
  });
  // c05–c06: "Okay, fine. Then I'll pay you with... a SONG!" ...Ahem.
  cut(S('c05'), t => {
    const c = camKF(t, [[S('c05'), [930, 610, 1.85]], [W('c05', 'song') - .2, [925, 600, 1.95]], [S('c07'), [915, 595, 2.05]]], Ease.sine);
    let s = coldOpen(t, c);
    const sg = pop(t, W('c05', 'song') - .1, .4) * (1 - prog(t, En('c05') + .1, En('c05') + .4));
    if (sg > 0) s += FX.sparkles(t, 900, 330, 150, 8, 23) + (STYLE_V2 ? FX.headline(1210, 300, ['a SONG!'], sg, { size: 96, rot: -6, fills: ['#ffd84a'] }) : `<g transform="translate(1210 300) rotate(-6) scale(${f2(popScale(sg))})">${txt(0, 0, 'a SONG!', { size: 96, fill: '#ffe08a', sw: 14 })}</g>`);
    return s;
  });
  // c07: four lovely notes. Close, then a slow pull back: the whole shop has frozen
  cut(S('c07'), t => {
    const c = camKF(t, [[S('c07'), [895, 600, 2.2]], [S('c07') + 1.4, [900, 600, 2.1]], [En('c07'), [960, 560, 1.12]]], Ease.sine);
    let s = coldOpen(t, c);
    // the notes, each one a soft golden glyph floating up as it is sung
    const sw = (TL.sungwords || []).find(l => l.beat === 'c07');
    const at = sw ? sw.words : [0, 1, 2, 3].map(i => S('c07') + .33 + i * .67);
    at.forEach((a, i) => {
      const u = (t - a) / 3.2; if (u < 0 || u > 1) return;
      const [bx, by] = scr(c, CO.pip + 60, CT - 150);
      const x = bx + u * 260 * (i % 2 ? 1 : .8) + Math.sin(u * 7 + i) * 18, y = by - u * 300 - i * 6;
      s += `<g opacity="${f2(Math.sin(u * Math.PI) * 1.1)}">${note(x, y, .9 + c[2] * .35, Math.sin(u * 5 + i) * 12, '#c9961e')}</g>`;
    });
    // a warm hush settles over the room
    const hush = env(t, S('c07') + .4, S('c08') + .3, .8, .4);
    s += `<rect width="1920" height="1080" fill="url(#gWarm)" opacity="${f2(hush * .9)}"/>`;
    return s;
  });
  // c08: the ladybug drops her basket; the field mouse sighs on the oats
  cut(S('c08'), t => {
    const c = camKF(t, [[S('c08'), [620, 610, 1.9]], [En('c08') + .3, [600, 615, 1.98]]], Ease.sine);
    let s = coldOpen(t, c);
    s += `<rect width="1920" height="1080" fill="url(#gWarm)" opacity="${f2(.6 * (1 - lin(t, S('c08'), En('c08'))))}"/>`;
    return s;
  });
  // c09: Mrs. Turnip dabs her eye. "...But I can't pay the bees for my honey with a lullaby."
  cut(S('c09'), t => {
    const c = camKF(t, [[S('c09'), [1170, 545, 1.75]], [W('c09', 'but'), [1180, 535, 1.8]], [En('c09') + .3, [1185, 520, 1.85]]], Ease.sine);
    const ly = W('c09', 'lullaby');
    let s = coldOpen(t, c, { tLook: t > W('c09', 'bees') - .2 && t < W('c09', 'with') ? [-.3, -1] : undefined });
    // "with a lullaby": a couple of notes drift up and pop like soap bubbles
    for (let i = 0; i < 3; i++) { const u = (t - ly - i * .22) / 1.3; if (u < 0 || u > 1) continue; const x = 620 + i * 70 + u * 90, y = 520 - u * 160; s += `<g opacity="${f2(u < .8 ? 1 : (1 - u) * 5)}">${note(x, y, 1.3 + u * .3, Math.sin(u * 6 + i) * 15, '#c9961e')}</g>`; if (u > .8) s += `<circle cx="${f1(x)}" cy="${f1(y - 10)}" r="${f1(30 * (u - .8) * 5)}" fill="none" stroke="#fff7e6" stroke-width="4" opacity="${f2((1 - u) * 5)}"/>`; }
    return s;
  });
  // c10–c11: "Why not?! They'd LOVE it!" ... "The bees want coins."
  cut(S('c10'), t => {
    const c = camKF(t, [[S('c10'), [1030, 600, 1.5]], [En('c11') + .3, [1060, 590, 1.58]]], Ease.sine);
    let s = coldOpen(t, c);
    // a little thought: a honeybee who would rather have a coin
    const k = pop(t, W('c11', 'bees') - .1, .5);
    if (k > 0) {
      const inn = CH.bea({ x: -34, y: 58, s: 1.15, t, pose: 'give', mood: 'happy' }) + coin(44, -14, 30, { glow: .6, spin: t * 2 });
      s += thought(1480, 250, 130, inn, k, -1, 1.2);
    }
    return s;
  });
  // c12: Sammy slowly deflates onto the counter like a sad balloon
  cut(S('c12'), t => {
    const c = camKF(t, [[S('c12'), [920, 640, 2.0]], [En('c12'), [905, 660, 2.25]]], Ease.sine);
    return coldOpen(t, c, { tLook: [-.9, .6] });
  });
  // c13: flat as a pancake, to camera: rocks ✗, songs ✗, then what IS money?
  cut(S('c13'), t => {
    const up = prog(t, W('c13', 'then') - .1, W('c13', 'why') + .5, Ease.sine);
    const c = camKF(t, [[S('c13'), [900, 680, 2.35]], [W('c13', 'then') - .1, [900, 682, 2.4]], [W('c13', 'why') + .6, [900, 625, 2.25]], [En('c13') + .3, [900, 622, 2.22]]], Ease.sine);
    let s = coldOpen(t, c, { tLook: [-.9, .5] });
    const r1 = pop(t, W('c13', 'rocks') - .1), x1 = prog(t, W('c13', 'money') - .05, W('c13', 'money') + .35, Ease.lin);
    const r2 = pop(t, W('c13', 'songs') - .1), x2 = prog(t, W('c13', 'money', 1) - .05, W('c13', 'money', 1) + .35, Ease.lin);
    const out = 1 - prog(t, En('c13') - .1, En('c13') + .3);
    // (style 2 sets the two medallions in closer, either side of the "?", so their labels clear the ladybug's hat and Mrs. Turnip's eyes)
    const [m1, m2, my] = STYLE_V2 ? [670, 1250, 215] : [330, 1590, 250];
    if (r1 > 0) s += `<g opacity="${f2(out)}">${medal(m1, my, 96, pebble(0, 4, 1.4, { shadow: false }) + cross(0, 0, 62, x1), r1)}${r1 >= 1 ? (STYLE_V2 ? V2.pill(m1, my + 132, 'rocks', 44, { font: 'Nunito' }) : txt(330, 400, 'rocks', { size: 44, font: 'Nunito', fill: '#fff7e6', sw: 8 })) : ''}</g>`;
    if (r2 > 0) s += `<g opacity="${f2(out)}">${medal(m2, my, 96, note(-18, 26, 1.6, 0) + note(24, 12, 1.2, 8) + cross(0, 0, 62, x2), r2)}${r2 >= 1 ? (STYLE_V2 ? V2.pill(m2, my + 132, 'songs', 44, { font: 'Nunito' }) : txt(1590, 400, 'songs', { size: 44, font: 'Nunito', fill: '#fff7e6', sw: 8 })) : ''}</g>`;
    const q = pop(t, W('c13', 'what') - .1, .5);
    if (q > 0) s += `<g opacity="${f2(out)}">${PROP.questionMark(960, 200 - up * 20, .8 * popScale(q), { t, spin: Math.sin(t * 1.5) * .4 })}</g>`;
    return s;
  });
  // c14: ON-SCREEN TEXT "What makes money... MONEY?"
  function freezeShop() {
    return `<g style="filter:saturate(.35) sepia(.3)">${coldOpen(S('c14'), [960, 600, 1.15])}</g><rect width="1920" height="1080" fill="#2a1a10" opacity=".45"/>`;
  }
  cut(S('c14'), t => {
    let s = freezeShop();
    const p = prog(t, S('c14') + .05, S('c14') + .6, Ease.lin);
    // three candidates: a pebble (no), a song (no), a coin (?)
    const ic = [[620, pebble(0, 0, 1.3, { shadow: false }), 0], [960, note(-16, 24, 1.5, 0) + note(22, 10, 1.15, 8), .12], [1300, coin(0, 0, 44, { glow: .8, spin: t * 1.4 }), .24]];
    ic.forEach(([x, inn, d], i) => { const k = prog(t, S('c14') + .25 + d, S('c14') + .7 + d, Ease.lin); if (k > 0) s += medal(x, 250, 82, inn + (i < 2 ? cross(0, 0, 52, clamp((k - .4) * 2)) : (STYLE_V2 ? V2.print(54, -40, '?', { size: 80, fill: V2.PAL.honeyLit }) : txt(54, -40, '?', { size: 80, fill: '#ffe08a', sw: 10 }))), k); });
    s += FX.headline(960, 590, ['What makes money...', 'MONEY?'], p, { size: 104, fills: ['#fff7e6', '#ffd84a'] });
    return s;
  });

  // ═════════════ TITLE STING ═════════════
  // when a sound effect from the mix lands (falls back to a beat-relative time)
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  const TITLE_LETTERS = 'LITTLE OAK';
  const TITLE_ADV = { L: .62, I: .40, T: .64, E: .62, O: .80, A: .76, K: .74, ' ': .34 };
  // sing-along lines, timed to the chant (each line starts .1 s before the voices)
  const LYR = [[.6, 'Small seeds! (Small seeds!)'], [2.6, 'Faithful hands! (Faithful hands!)'], [4.6, 'God gives the growth...'], [6.6, '...in LITTLE OAK!']];
  cut(S('t00'), t => {
    const lt = t - S('t00');
    // the swoop: Trading Post → Honeycomb Bank → Ant Hill Works → up the Old Oak (Episode 1's flight, ~.3 s earlier to match this chant)
    const c = camKF(lt, [[0, [530, 620, 1.05]], [2.2, [1500, 600, 1.0]], [4.2, [2800, 620, 1.0]], [6.0, [4500, 500, .85]], [7.7, [4700, -620, .78]], [11, [4700, -660, .8]]]);
    let inner = '';
    const pu = clamp(lt / 7.3);
    const pipX = lerp(200, 4600, Ease.sine(pu)) + Math.sin(lt * 2) * 60, pipY = lerp(600, -560, Ease.in(pu)) + Math.sin(lt * 3) * 40;
    // the logo blooms in leaves
    const tl0 = 7.1; let title = '';
    const letters = TITLE_LETTERS.split(''), SZ = 200, TRACK = 10;
    const adv = letters.map(ch => TITLE_ADV[ch] * SZ + TRACK), W0 = adv.reduce((a, b) => a + b, 0) - TRACK;
    const xs = []; { let x = 4700 - W0 / 2; letters.forEach((ch, i) => { xs.push(x + adv[i] / 2 - TRACK / 2); x += adv[i]; }); }
    const un = x => (x - (4700 - W0 / 2)) / W0;
    const arcY = x => -600 - Math.sin(Math.PI * clamp(un(x))) * 70, arcR = x => -Math.cos(Math.PI * clamp(un(x))) * 12;
    const gl = prog(lt, tl0 - .2, tl0 + 1, Ease.sine);
    if (gl > 0) title += `<ellipse cx="4700" cy="-680" rx="900" ry="300" fill="url(#${STYLE_V2 ? 'stGlow' : 'gHalo'})" opacity="${f2(gl * (STYLE_V2 ? .45 : .8))}"/>`;
    let k = 0;
    letters.forEach((ch, i) => {
      if (ch === ' ') return;
      const p = prog(lt, tl0 + k * .09, tl0 + k * .09 + .45, Ease.back); k++;
      if (p <= 0) return;
      const x = xs[i], y = arcY(x);
      title += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(arcR(x) + (1 - p) * -30)}) scale(${f2(p)})">` + (STYLE_V2 ? V2.letter(ch, SZ) : `${txt(0, 0, ch, { size: SZ, fill: '#ffe28a', sw: 24 })}<path d="M-34 -140 q16 -30 40 -18 q-12 26 -40 18z M10 -144 q24 -18 40 0 q-22 16 -40 0z" fill="#7ab85a" stroke="${OUT}" stroke-width="3.5"/>`) + `</g>`;
    });
    const ac = prog(lt, tl0 + 1.1, tl0 + 1.6, Ease.back);
    if (ac > 0) { const ax = xs[9] + 92, ay = arcY(xs[9]) - 8; title += `<g transform="translate(${f1(ax)} ${f1(ay)}) rotate(14) scale(${f2(ac * .62)})">${acorn(0, 0, 1)}</g>`; }
    inner += title;
    // Sammy flies along carrying his pebble; he gets stuck in the "O", wiggles free, and the pebble rolls away over the A and K
    const oi = letters.indexOf('O'), oX = xs[oi], oY = arcY(oX) - 72;
    const PEB = .5;
    if (lt < 8.1) inner += CH.sammy({ x: pipX, y: pipY, s: 1.1, t, pose: 'fly', wind: 1, mood: 'excited', talk: mouth('SAMMY', t) }) + pebble(pipX + 6, pipY - 2, PEB, { rot: Math.sin(lt * 3) * 8, shadow: false });
    else if (lt < 9.6) { const w = Math.sin(lt * 30) * 10 * (lt > 8.3 ? 1 : 0); inner += CH.sammy({ x: oX + 6, y: oY + 50, s: .8, rot: w, t, pose: 'stand', mood: 'worried', look: [0, 0] }) + pebble(oX + 8, oY + 50, PEB * .8, { rot: w, shadow: false }); }
    else {
      const u = clamp((lt - 9.6) / .8);
      inner += CH.sammy({ x: oX + 6 + u * 300, y: oY + 50 - Math.sin(u * Math.PI) * 160, s: .9, t, pose: 'fly', mood: 'joy' });
      // the pebble drops out of the O and trundles over the last letters (little hops), then off toward the next card
      const r = clamp((lt - 9.65) / 1.3), px = lerp(oX + 8, xs[9] + 420, r);
      const top = arcY(Math.min(px, xs[9] + 60)) - 150, hop = Math.abs(Math.sin(r * Math.PI * 3)) * 46;
      const py = r < .12 ? lerp(oY + 50, top, Ease.out(r / .12)) : top - hop + (px > xs[9] + 60 ? (px - xs[9] - 60) * .9 : 0);
      inner += pebble(px, py, PEB * 1.1, { rot: (px - oX) * .9, shadow: false });
    }
    let ui = '';
    LYR.forEach(([a, l], i) => { const b = i < 3 ? LYR[i + 1][0] : 10.4; const p = env(lt, a, b, .2, .2); if (p > 0) ui += `<g opacity="${f2(p)}">${STYLE_V2 ? V2.lyric(960, 1000, l, 52) : txt(960, 1000, l, { size: 52, font: 'Nunito', fill: '#fff7e6', sw: 9 })}</g>`; });
    return { svg: world(c, [[1, P('pano') + inner]]) + ui };
  });
  trans(S('t00'), 'dip', .5, { col: '#fff4d6' });
  // t01–t02: the episode card. The pebble rolls in over the words, clacks off the "W", and bonks Benny's goggles. "Ow."
  cut(S('t01'), t => {
    const lt = t - S('t01');
    const c = [4700, -660 + lt * 6, .8];
    let s = world(c, [[1, P('pano')]]);
    const p = prog(lt, 0, .5, Ease.lin);
    const clk = sfxAt('clack', S('t01'), S('t01') + .75) - S('t01'), bonk = sfxAt('bonk', S('t01'), S('t01') + 1.55) - S('t01');
    const T = 'What Is Money, Anyway?', SZ = 84, F = 'Fraunces';
    const full = textW(T, SZ, F, 900), wW = textW('W', SZ, F, 900), x0 = -full / 2, CY = 520, BASE = 40;
    const wob = lt > clk ? Math.sin((lt - clk) * 20) * 16 * Math.exp(-(lt - clk) * 3.2) : 0;
    let inner = txt(0, -62, 'EPISODE 2', { size: 40, font: 'Nunito', fill: '#2a86b8', stroke: false, ls: 6 });
    inner += `<g transform="rotate(${f2(wob)} ${f1(x0 + wW / 2)} ${BASE})">${txt(x0 + wW / 2, BASE, 'W', { size: SZ, fill: '#6b3f12', stroke: false })}</g>`;
    inner += txt(x0 + wW, BASE, T.slice(1), { size: SZ, fill: '#6b3f12', stroke: false, anchor: 'start' });
    inner += `<g transform="translate(0 100)">${[-1, 1].map(k => STYLE_V2 ? GEO.leaf(k * 362, 0, .5, k * 90, k > 0 ? V2.PAL.sage : V2.PAL.moss) : `<path transform="translate(${k * 330} 0) scale(${k} 1)" d="M0 0 C18 -18 44 -18 60 0 C44 16 18 16 0 0Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/>`).join('')}</g>`;
    s += FX.parch(960, CY, 1240, 320, inner, p);
    // Benny peeks up from the bottom of the frame, just in time
    const BX = 300, rise = prog(lt, clk + .25, clk + .6, Ease.back), BY = lerp(1560, 1185, rise), BSc = 1.25;
    const gx = BX + 19 * BSc, gy = BY - 244 * BSc;                    // between his goggle lenses
    const hit = lt > bonk, ha = lt - bonk;
    const brot = hit ? Math.sin(ha * 16) * 9 * Math.exp(-ha * 2.4) : 0;
    // the pebble's path (screen space): drops onto the end of the title, hop-rolls left over the words, clacks off the W, ricochets
    // (it rolls along the card's top edge, then drops onto the W)
    const wx = 960 + x0 + wW * .5, top = CY + BASE - 70 - 26, edge = CY - 160 - 25, startX = 960 + 520, dropAt = clk - .16;
    let px, py, pr = 0, pv = lt > .16;
    if (lt < .36) { const u = prog(lt, .16, .36, Ease.lin); px = lerp(startX + 140, startX, u); py = lerp(-60, edge, Ease.in(u)); pr = -u * 90; }
    else if (lt < dropAt) { const u = prog(lt, .36, dropAt, Ease.lin); px = lerp(startX, wx + 30, u); py = edge - Math.abs(Math.sin(u * Math.PI * 3)) * 14; pr = -90 - (startX - px) * 1.1; }
    else if (lt < clk) { const u = prog(lt, dropAt, clk, Ease.lin); px = wx + 30 - u * 10; py = lerp(edge, top, Ease.in(u)); pr = -90 - (startX - wx) * 1.1 - u * 40; }
    else if (lt < bonk) { const u = prog(lt, clk, bonk, Ease.lin); px = lerp(wx + 20, gx + 10, u); py = lerp(top, gy - 22, u) - Math.sin(u * Math.PI) * 240; pr = -600 + u * 420; }
    else { const u = clamp(ha / .7); px = lerp(gx + 10, -120, u); py = lerp(gy - 22, 700, u) - Math.sin(u * Math.PI) * 220; pr = -180 - u * 400; pv = u < 1; }
    if (rise > 0) s += A('benny', t, { x: BX, y: BY, s: BSc, f: 1, rot: brot, mood: hit ? 'worried' : 'surprised', look: hit ? [0, -.2] : [.6, -1], blink: hit && ha < .25 ? 1 : blinkOf('BENNY', t) });
    if (pv && p > .3) s += pebble(px, py, .95, { rot: pr, shadow: false });
    // the clack and the bonk: small warm star bursts (no flash)
    const ck = env(lt, clk - .02, clk + .3, .04, .2);
    if (ck > 0) s += FX.star(wx + 30, top - 10, 16 * ck, ck);
    const bk = env(lt, bonk - .02, bonk + .45, .04, .3);
    if (bk > 0) s += FX.star(gx + 6, gy - 10, 26 * bk, bk) + FX.star(gx - 40, gy - 40, 12 * bk, bk * .8);
    // dizzy stars circling his cap
    if (hit && ha > .25) for (let i = 0; i < 3; i++) { const a = ha * 4 + i * 2.09, o = clamp((ha - .25) * 3); s += FX.star(BX + 16 + Math.cos(a) * 70, BY - 300 * BSc + Math.sin(a) * 16, 9, o); }
    return { svg: s };
  });

  // ═════════════ ACT ONE: The Great Trading Tangle ═════════════
  // places on the counter (Benny's flop lands his face on the flour sack: the sack sits exactly where the flop pose draws it)
  const AO = { ben: 420, pip: 860, peb: 948, haz: 1060 };
  const BS = .9, FLOP_X = AO.ben + 146 * BS, SACK_X = FLOP_X + 150 * BS;
  const GPA = { x: -40, y: 1110, s: .9 };                   // Grandpa stands on the floor at the left end of the counter
  const POS = { BENNY: AO.ben, TURNIP: TUR.x, SAMMY: AO.pip, HAZEL: AO.haz, GRANDPA: 230 };
  const dashAt = () => sfxAt('whoosh', S('a07'), W('a07', 'back') + .1);
  const flopAt = () => sfxAt('flour_poof', S('a23'), S('a23') + .35);
  const popAt = () => sfxAt('flour_poof', S('a34'), S('a34') + .1);
  const soldAt = () => W('a21', 'sold');
  // look toward whoever is talking (rig-local x: positive = the way the rig faces)
  function lookAt(t, myX, f = 1, dflt = [0, 0], ty = 0) {
    const sp = speakerAt(t), x = sp ? POS[sp] : undefined;
    if (x === undefined || Math.abs(x - myX) < 2) return dflt;
    return [clamp((x - myX) * f / 240, -1, 1), sp === 'GRANDPA' ? .55 : sp === 'TURNIP' ? -.25 : ty];
  }
  // the flour sack, drawn exactly as Benny's flop pose draws it (so stand → flop is seamless)
  const sackS = (x, y, s) => typeof bennyFlourSack === 'function' ? `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">${bennyFlourSack(0, 0)}</g>` : PROP.flourSack(x, y, s * .8);
  // a bundle of Back Scratchers leaning on the counter
  const bundle = (x, y, s) => [-14, -5, 4, 12, 20].map((r, i) => backScratcher(x + (i - 2) * 9 * s, y, s, r)).join('') + `<path d="M${f1(x - 30 * s)} ${f1(y - 50 * s)} q${f1(30 * s)} ${f1(12 * s)} ${f1(60 * s)} 0" stroke="#c9a35a" stroke-width="${f1(5 * s)}" fill="none"/>`;
  // a small cream caption (deep-brown text) for on-screen words
  const tag = (x, y, text, k, o = {}) => k > 0 ? pill(x, y, text, o.size || 40, { k, rot: o.rot || 0, font: o.font || 'Nunito', weight: 900, fill: o.fill || '#5a3415', max: o.max, bg: o.bg }) : '';

  // ───────── Benny (a pure function of time, so every shop cut agrees) ─────────
  function bennyShop(t) {
    const dA = dashAt(), y = CT;
    if (t > dA + .32 && t < S('a18')) return '';
    let x = AO.ben, pose = 'idle', mood = 'happy', rot = 0, hold = null, carry, dy = 0, o = {};
    let lk = lookAt(t, AO.ben, 1, [.4, 0]);
    if (t < S('a02') - .2) {
      if (t < W('a01', 'reaches') - .25) { pose = 'trophy'; mood = 'excited'; o.holding = backScratcher(0, 75, .9, 0); lk = [.3, -.8]; }
      else if (t < W('a01', 'pending') - .35) { pose = 'cap'; mood = 'joy'; hold = 'scratch'; }
      else { pose = 'hold'; mood = 'cocky'; hold = 'up'; lk = [1, -.1]; }
    } else if (t < S('a03') - .1) { pose = 'hold'; hold = 'up'; }
    else if (t < S('a04')) {
      if (t < W('a03', 'honey') - .3) { hold = 'low'; mood = 'happy'; }
      else if (t < W('a03', 'one') - .25) { pose = 'point'; mood = 'happy'; lk = [1, -.7]; }
      else { pose = 'hold'; hold = 'offer'; mood = 'excited'; rot = 5 * env(t, W('a03', 'one') - .25, S('a04') + .4, .3, .4); }
    } else if (t < S('a05') - 1) { hold = 'low'; mood = t > W('a04', 'itches') - .1 ? 'worried' : t > W('a04', 'back') - .1 ? 'surprised' : 'happy'; }
    else if (t < S('a06') - .1) { hold = 'low'; mood = 'skeptic'; if (t > W('a05', 'need') - .3) { pose = 'shrug'; hold = null; } }
    else if (t < S('a07') - .05) { hold = 'low'; mood = t > W('a06', 'three') ? 'worried' : 'happy'; }
    else if (t < dA - .1) {
      // "A broom! Easy! Be right back!" he scoops up the whole bundle
      carry = t > W('a07', 'easy') - .2 ? 'scratchers' : undefined;
      pose = carry ? 'idle' : 'excited'; mood = 'joy'; if (!carry) hold = null;
      dy = carry ? 0 : 0;
    } else if (t < S('a18')) {
      // the dash: a crouch, then gone to the left
      carry = 'scratchers'; mood = 'determined';
      const u = prog(t, dA - .1, dA + .3, Ease.in); x = lerp(AO.ben, -420, u); rot = -10 * clamp(u * 4); dy = Math.abs(Math.sin(t * 16)) * -8;
    } else if (t < flopAt() - .3) {
      // staggering back in with every single Back Scratcher
      carry = 'scratchers';
      const st = sfxAt('stagger', S('a18'), S('a18') + .5), u = prog(t, S('a18') - .1, st + 1.3, Ease.out);
      x = lerp(90, AO.ben, u); rot = Math.sin(t * 5.5) * (6 * (1 - u) + 2.5); dy = -Math.abs(Math.sin(t * 6)) * 6 * (1 - u);
      mood = t < W('a19', 'nobody') - .2 ? 'worried' : t < S('a20') ? 'determined' : t < W('a21', 'sold') - .1 ? 'worried' : 'surprised';
      if (t > S('a22') - .2) mood = 'worried';
      lk = t < S('a19') ? [1, .2] : lookAt(t, AO.ben, 1, [1, -.1]);
      if (t > W('a20', 'zero') - .1 && t < S('a21')) lk = [.2, .7];
      if (t > S('a19') && t < S('a20')) rot += Math.sin(t * 2.2) * 2;
    } else if (t < popAt() - .05) {
      // ...face-first into the acorn flour
      const f0 = flopAt() - .3, u = prog(t, f0, flopAt() - .02, Ease.in);
      if (u < 1) return A('benny', t, { x: AO.ben, y, s: BS, f: 1, rot: u * 80, carry: 'scratchers', mood: 'worried' }) + sackS(SACK_X, y, BS);
      return A('benny', t, { x: FLOP_X, y, s: BS, f: 1, pose: 'flop', sack: true, puff: prog(t, flopAt() - .02, flopAt() + 1.9, Ease.lin), flour: .35 });
    } else {
      // I'm HOSTING?! (popping up ghost-white)
      const u = prog(t, popAt() - .05, popAt() + .45, Ease.lin);
      return sackS(SACK_X, y, BS) + A('benny', t, { x: AO.ben, y: y - Math.sin(u * Math.PI) * 70, s: BS, f: 1, pose: 'excited', mood: 'surprised', flour: 1, look: [.8, -.3] });
    }
    // the scratcher in his hand (drawn first, so his hand closes over the grip)
    let h = '';
    const H = (lx, ly) => [x + lx * BS, y + dy - ly * BS];
    if (hold === 'up') { const [hx, hy] = H(70, 120); h = backScratcher(hx, hy + 6, BS * .85, 12); }
    else if (hold === 'offer') { const [hx, hy] = H(70, 120); h = backScratcher(hx, hy, BS * .85, 62); }
    else if (hold === 'low') { const [hx, hy] = H(56, 80); h = backScratcher(hx, hy, BS * .85, 152); }
    else if (hold === 'scratch') { const [hx, hy] = H(30, 250); h = backScratcher(hx, hy, BS, 228 + Math.sin(t * 14) * 7); }
    const body = A('benny', t, Object.assign({ x, y: y + dy, s: BS, f: 1, rot, pose, mood, carry, look: lk }, o));
    return (hold === 'scratch' ? h + body : h + body) + (t < flopAt() ? sackS(SACK_X, y, BS) : '');
  }
  // the bundle he brought (leans on the counter until he scoops it up)
  const bundleShop = (t) => t > S('a01') - 1 && t < W('a07', 'easy') - .2 ? bundle(AO.ben + 140, CT, BS * .85) : '';
  // the scratchers that clatter down when he flops (they stay where they fall)
  function scattered(t) {
    const f0 = flopAt() - .25; if (t < f0) return '';
    let s = '';
    [[300, 84, 0], [355, 97, .06], [252, 76, .1]].forEach(([x, r, d]) => { const u = prog(t, f0 + d, f0 + d + .38, Ease.in); s += backScratcher(x + (1 - u) * 40, CT - 7 - (1 - u) * 150, BS * .8, lerp(20, r, u)); });
    return s;
  }
  // ───────── Mrs. Turnip, Sammy, Hazel ─────────
  function turnipA(t) {
    let lk = lookAt(t, TUR.x, 1, [-.7, .1]);
    if (speakerAt(t) === 'TURNIP') lk = t > S('a27') ? [-.6, .25] : [-.8, .1];
    if (t > W('a27', 'tilly') - .2 && t < S('a28')) lk = [-.9, .5];
    // "I don't really have a back": a little twirl to show she's round all over
    const sp = prog(t, W('a04', 'back') - .3, W('a04', 'back') + .6, Ease.io);
    const sx = sp > 0 && sp < 1 ? Math.cos(sp * Math.PI * 2) : 1;
    let s = A('turnip', t, { x: TUR.x, y: TUR.y - Math.sin(sp * Math.PI) * 16, s: TUR.s, f: 1, sx, look: lk, blink: blinkOf('TURNIP', t) });
    // her three-bristle broom pops up from behind the counter
    const br = prog(t, W('a06', 'broom') - .25, W('a06', 'broom') + .35, Ease.back) * (1 - prog(t, S('a07') + 1.0, S('a07') + 1.5, Ease.io));
    if (br > 0) s += PROP.broom(1052, lerp(840, 476, br) + Math.sin(t * 2) * 3, .9, { bristles: 3, rot: 180 + Math.sin(t * 1.7) * 3 });
    return s;
  }
  function sammyA(t) {
    let f = 1, pose = 'stand', mood = 'happy', o = {}, lk = lookAt(t, AO.pip, 1, [.5, 0]);
    const gIn = t > W('a25', 'sami') - .5;
    if (t > S('a07') && t < S('a09')) { lk = t > dashAt() - .1 ? [-1, .1] : [-.6, -.2]; mood = t > dashAt() ? 'wonder' : 'happy'; }
    if (t > S('a18') && t < S('a19')) { lk = [-1, 0]; mood = 'worried'; }
    if (t > flopAt() - .3 && t < S('a24')) { lk = [-.9, .3]; mood = 'worried'; }
    if (gIn) {
      f = -1; lk = lookAt(t, AO.pip, -1, [1, .5]);
      if (t > S('a26') - .1 && t < S('a27')) {
        pose = 'hold'; o.coinGlow = env(t, sfxAt('glint', S('a26'), S('a26') + 1) - .1, sfxAt('glint', S('a26'), S('a26') + 1) + 1.2, .1, .5);
        mood = t < W('a26', 'okay') - .1 ? 'excited' : t < W('a26', 'but') - .1 ? 'worried' : 'excited';
        lk = t > W('a26', 'okay') - .1 && t < W('a26', 'but') - .1 ? [.9, -.2] : [1, .55];
        if (t > W('a26', 'okay') - .1 && t < W('a26', 'but')) o.blush = 1;
      }
      if (t > S('a27') && t < S('a29')) { pose = 'hold'; mood = 'happy'; if (t > W('a27', 'tilly') - .2) lk = [-1, -.2]; }
      if (t > S('a29') - .1 && t < S('a30')) {
        f = 1; lk = [1, -.2]; mood = 'determined';
        if (t < W('a29', 'coin') - .2) { pose = 'raise'; o.lift = 1; o.coin = false; }
        else if (t < W('a29', 'pebble') - .2) { pose = 'raise'; o.lift = .55; lk = [.6, -.5]; }
        else if (t < W('a29', 'song') - .2) { pose = 'present'; o.item = ''; o.lift = 0; lk = [1, .6]; }
        else { pose = 'sing'; o.eyesOpen = false; mood = 'joy'; }
      }
      if (t > S('a30') - .1 && t < S('a32') - .1) { lk = t < S('a31') ? [-1, -.1] : [1, .5]; f = t < S('a31') ? 1 : -1; mood = 'happy'; }
      if (t > S('a32') - .1 && t < S('a33')) { pose = t > W('a32', 'coin') - .3 && t < W('a32', 'nobody') - .1 ? 'hold' : t > W('a32', 'stuff') - .3 ? 'present' : 'stand'; if (pose === 'present') { o.item = ''; o.lift = .2; } mood = 'worried'; }
      if (t > S('a33') && t > W('a33', 'benny') - .2) { f = -1; lk = [.8, .4]; mood = t > popAt() ? 'wonder' : 'happy'; }
    }
    return A('sammy', t, Object.assign({ x: AO.pip, y: CT, s: 1, f, pose, mood, look: lk }, o));
  }
  function hazelA(t) {
    if (t < S('a18') - .1) return '';
    let pose = 'clip', mood = 'happy', lk = lookAt(t, AO.haz, -1, [1, 0]), o = { stopwatch: true };
    const sw = sfxAt('stopwatch', S('a20') - .1, S('a20'));
    // the stopwatch runs (her sweep hand) until she clicks it
    if (t < sw) o.watchA = (t - S('a18')) * 360; else o.watchA = (sw - S('a18')) * 360;
    if (t > S('a20') - .1 && t < S('a21')) mood = 'determined';
    if (t > flopAt() && t < S('a25')) mood = 'worried';
    if (t > S('a30') - .2 && t < S('a31')) { pose = 'point'; mood = 'joy'; lk = [1, .4]; o.stopwatch = false; }
    if (t > W('a25', 'sami') - .5 && speakerAt(t) === 'GRANDPA') lk = [1, .6];
    return A('hazel', t, Object.assign({ x: AO.haz, y: CT, s: 1, f: -1, pose, mood, look: lk }, o));
  }
  function grandpaA(t) {
    if (t < W('a25', 'sami') - .5) return '';
    let lk = [.7, -.7];
    if (t > W('a27', 'tilly') - .2 && t < S('a28') + .4) lk = [1, -.85];
    if (t > W('a33', 'benny') - .2) lk = [.6, -.6];
    const sm = t > W('a27', 'steward') - .3 ? 1 : .5;
    return A('grandpa', t, { x: GPA.x, y: GPA.y, s: GPA.s, f: 1, pose: 'idle', look: lk, smile: sm, browLift: t > W('a33', 'oldest') - .2 && t < W('a33', 'benny') ? .6 : 0 });
  }
  // honey on the shelf: six this morning, one left by the time Benny is back, none once she says "sold"
  const jarsAt = (t) => t < S('a18') ? 6 : t < soldAt() ? 1 : 0;
  function shopA(t, c, o = {}) {
    const inner = turnipA(t) + (o.inner || '');
    const front = grandpaA(t) + bundleShop(t) + scattered(t) + pebble(AO.peb, CT - 22, .62) + hazelA(t) + sammyA(t) + bennyShop(t) + (o.front || '');
    let back = '';
    const sd = env(t, soldAt() - .1, soldAt() + .7, .1, .4);
    if (sd > 0) back += FX.sparkles(t, 1066, 368, 40, 5, 41);
    return shop(t, c, inner, front, { jars: jarsAt(t), backExtra: back });
  }

  // ───────── the want-chain tracker (screen space): Benny's scratcher → honey → broom → nails → string ─────────
  const CH_X = [150, 400, 650, 900, 1150], CH_Y = 100;
  const CHAIN = () => [
    { at: W('a03', 'backscratcher') - .15, lab: 'SCRATCHER', bg: '#e6edd2', icon: () => backScratcher(-20, 44, .52, 26) },
    { at: W('a03', 'honey') - .15, lab: 'HONEY', bg: '#fbe6ad', icon: () => honeyJar(0, 30, .86) },
    { at: W('a06', 'broom') - .15, lab: 'BROOM', bg: '#f2d9c4', icon: () => PROP.broom(0, 48, .27) },
    { at: W('a11', 'nails') - .15, lab: 'NAILS', bg: '#dbe5ea', icon: () => PROP.nails(0, 30, .42) },
    { at: W('a14', 'string') - .15, lab: 'STRING', bg: '#d6eae2', icon: () => PROP.stringBall(0, -2, .78, { end: false }) },
  ];
  // o.hl: index of a node to glow; o.x: 0..1 cross over the scratcher; o.fall: seconds since the chain collapsed
  function chainBar(t, o = {}) {
    const ns = CHAIN(), k = pop(t, ns[1].at - .1, .5);
    if (k <= 0) return '';
    const fall = o.fall === undefined ? -1 : o.fall;
    if (fall > 2.2) return '';
    const cx = 650, cy = 110, op = o.op === undefined ? 1 : o.op;
    if (op <= 0) return '';
    let s = `<g opacity="${f2(op)}"><g transform="translate(${cx} ${cy}) scale(${f2(popScale(k))}) translate(${-cx} ${-cy})">`;
    const bo = fall > 0 ? 1 - clamp(fall / .6) : 1;
    // node slots: until the scratcher is offered, HONEY sits in the first slot; then it slides over to make room
    const sc = prog(t, ns[0].at - .1, ns[0].at + .4, Ease.io);
    const X = CH_X.map((x, i) => i === 1 ? lerp(CH_X[0], CH_X[1], sc) : x);
    let R = X[1] + 112; ns.forEach((n, i) => { if (i > 1) R = Math.max(R, lerp(X[i - 1] + 112, X[i] + 112, prog(t, n.at - .1, n.at + .3, Ease.io))); });
    // (style 2: the card grows link by link, instead of opening at its full width before BROOM, NAILS and STRING exist)
    const RV = STYLE_V2 ? ns.reduce((r, n, i) => i > 1 && t > n.at - .1 ? Math.max(r, lerp(X[i - 1] + 112, X[i] + 112, prog(t, n.at - .1, n.at + .3, Ease.io))) : r, X[1] + 112) : R;
    if (bo > 0) s += STYLE_V2 ? V2.bar(28, 12, RV - 28, 200, f2(bo)) : `<rect x="40" y="18" width="${f1(R - 40)}" height="184" rx="34" fill="#fbf1d6" stroke="${OUT}" stroke-width="5" filter="url(#fShadow)" opacity="${f2(bo * .96)}"/>`;
    ns.forEach((n, i) => {
      const p = i === 0 ? pop(t, n.at + .15, .45) : pop(t, n.at, .5); if (p <= 0) return;
      const gy = fall > 0 ? Math.pow(Math.max(0, fall - i * .07), 2) * 900 : 0, gr = fall > 0 ? (i % 2 ? 1 : -1) * Math.max(0, fall - i * .07) * 160 : 0;
      const x = X[i], y = CH_Y + gy;
      // arrow from the previous node (scratcher → honey is drawn once the scratcher is offered)
      if (i > 0 && fall <= 0) { const a = i === 1 ? pop(t, ns[0].at + .45, .4) : pop(t, n.at + .05, .5); if (a > 0) s += arrow(X[i - 1] + 66, CH_Y, X[i - 1] + 66 + (x - X[i - 1] - 132) * a, CH_Y, STYLE_V2 ? V2.PAL.woodDk : '#a0703c', 7, 1); }
      const glow = o.hl === i ? env(t, o.hlAt - .1, o.hlAt + .9, .1, .4) : 0;
      let g = '';
      if (glow > 0) g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(74 + glow * 10)}" fill="url(#${STYLE_V2 ? 'stGlow' : 'gGlow'})" opacity="${f2(glow)}"/>`;
      g += `<g transform="rotate(${f2(gr)} ${f1(x)} ${f1(y)})">` + medal(x, y, 58, `<g transform="scale(1.08)">${n.icon()}</g>`, p, { bg: n.bg }) + (i === 0 && o.x ? cross(x, y, 42, o.x) : '') + `</g>`;
      g += txt(x, y + 90, n.lab, { size: 30, font: 'Nunito', weight: 900, fill: STYLE_V2 ? V2.BROWN : '#5a3415', stroke: false });
      s += `<g opacity="${f2(fall > 0 ? 1 - clamp((fall - .5) / 1.2) : 1)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f2(1 + glow * .12)}) translate(${f1(-x)} ${f1(-y)})">${g}</g>`;
    });
    return s + `</g></g>`;
  }
  // a calm wall clock in the corner that races from 9:00 to 11:14 while Benny runs about
  function cornerClock(t) {
    const k = pop(t, S('a08'), .45) * (1 - prog(t, S('a18') + .9, S('a18') + 1.5, Ease.lin));
    if (k <= 0) return '';
    const u = clamp((t - S('a08') - .3) / (S('a18') - S('a08') - .3)), mins = u * 134;
    const mA = mins * 6, hA = 270 + mins * .5, x = 1790, y = 118;
    if (STYLE_V2) return `<g transform="translate(${x} ${y}) scale(${f2(popScale(k))})">${V2.clock(mA, hA)}</g>`;
    let s = `<g transform="translate(${x} ${y}) scale(${f2(popScale(k))})"><circle r="74" fill="#b07a45" stroke="${OUT}" stroke-width="5" filter="url(#fShadow)"/><circle r="60" fill="#fff7e2"/>`;
    for (let i = 0; i < 12; i++) s += `<path transform="rotate(${i * 30})" d="M0 -52 V${i % 3 ? -46 : -40}" stroke="#5a3415" stroke-width="${i % 3 ? 3 : 5}"/>`;
    s += `<path transform="rotate(${f2(hA)})" d="M0 6 V-30" stroke="#3b2719" stroke-width="8"/><path transform="rotate(${f2(mA)})" d="M0 8 V-46" stroke="#3b2719" stroke-width="5"/><circle r="7" fill="#c9961e" stroke="${OUT}" stroke-width="2.5"/>`;
    return s + `</g>`;
  }
  const hud = (t, o = {}) => chainBar(t, o) + cornerClock(t);

  // ───────── a00: outside the Trading Post. The door bangs open; Benny barges in with an armful of inventions ─────────
  trans(S('a00'), 'leaf', 1.2, { seed: 5 });
  cut(S('a00'), t => {
    const c = camKF(t, [[S('a00'), [1080, 600, .9]], [W('a01', 'behold'), [1100, 606, .97]]]);
    const bang = sfxAt('door_bang', S('a00'), S('a00') + .2), bell = sfxAt('shop_bell', S('a00'), S('a00') + .25);
    const open = prog(t, bang - .06, bang + .16, Ease.out);
    const u = prog(t, S('a00') - .2, bang + .75, Ease.io), x = lerp(870, 1100, u);
    const walking = t < bang + .75;
    const inner = A('benny', t, { x, y: 822 - (walking ? Math.abs(Math.sin(t * 9)) * 9 : 0), s: 1, f: 1, carry: 'scratchers', pose: 'idle', mood: t > S('a01') ? 'excited' : 'determined', rot: walking ? 4 : 0, look: [.6, -.1] });
    let s = SETS.ep2.scene('steps', t, c, inner + FX.dust(t, bang, 1215, 812, 6, 4), { open, ring: t - bell });
    s += `<g transform="translate(0 -170)">${FX.segCard('Act One', 'The Great Trading Tangle', prog(t, S('a00') + .3, W('a01', 'behold') + .25, Ease.lin))}</g>`;
    return s;
  });
  // a01: inside. "Behold: the Bean-o-Matic Back Scratcher! Reaches every itch! Patent pending!"
  cut(W('a01', 'behold') - .12, t => {
    const c = camKF(t, [[W('a01', 'behold') - .12, [600, 560, 1.55]], [S('a02'), [625, 556, 1.66]]]);
    let s = shopA(t, c);
    const [cx, cy] = scr(c, AO.ben + 6 * BS, CT - 322 * BS);
    const sp = env(t, sfxAt('sparkle', S('a01'), W('a01', 'behold') + .7) - .15, W('a01', 'reaches') - .3, .15, .3);
    if (sp > 0) s += FX.sparkles(t, cx, cy - 40, 110, 8, 29) + FX.star(cx + 10, cy - 120, 18 * sp, sp);
    const pp = pop(t, W('a01', 'pending') - .1, .4);
    if (pp > 0) { const [px, py] = scr(c, AO.ben + 120, CT - 330 * BS); s += tag(px + 90, py - 20, 'PATENT PENDING', pp, { rot: -7, size: 38, font: 'Fraunces' }); }
    return s;
  });
  // a02: Mrs. Turnip, warmly amused
  cut(S('a02') - .25, t => {
    const c = camKF(t, [[S('a02') - .25, [1120, 560, 1.6]], [S('a03'), [1135, 556, 1.68]]]);
    return shopA(t, c);
  });
  // a03: "One jar of your famous honey, please. And I'll pay you with... one Back Scratcher!" (the chain begins)
  cut(S('a03') - .2, t => {
    const c = camKF(t, [[S('a03') - .2, [800, 590, 1.2]], [W('a03', 'honey'), [830, 570, 1.22]], [S('a04'), [840, 575, 1.25]]]);
    let s = shopA(t, c);
    // the honey shelf glows when he names it
    const hg = env(t, W('a03', 'honey') - .1, W('a03', 'honey') + 1.4, .2, .5);
    if (hg > 0) { const hx = (1185 - (c[0] * .85 + 144)) * c[2] + 960, hy = (360 - (c[1] * .85 + 81)) * c[2] + 540; s += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(190 * c[2])}" ry="${f1(90 * c[2])}" fill="url(#gGlow)" opacity="${f2(hg * .7)}"/>` + FX.sparkles(t, hx, hy, 120 * c[2], 5, 33); }
    return s + hud(t);
  });
  // a04: "I'm a turnip, dear. I don't really have a back."
  cut(S('a04') - .25, t => {
    const c = camKF(t, [[S('a04') - .25, [860, 585, 1.24]], [W('a04', 'back'), [900, 575, 1.3]], [S('a05') - 1, [910, 575, 1.32]]]);
    let s = shopA(t, c);
    const q = pop(t, W('a04', 'itches') - .1, .4) * (1 - prog(t, S('a05') - 1.3, S('a05') - 1.05));
    if (q > 0) { const [qx, qy] = scr(c, AO.ben + 40, CT - 300 * BS); s += `<g opacity="${f2(Math.min(1, q * 2))}">${PROP.questionMark(qx, qy - 30, .42 * popScale(q), { t })}</g>`; }
    return s + hud(t);
  });
  // a05: Benny, deadpan. "...Okay. Then what DO you need?"
  cut(S('a05') - 1, t => {
    const c = camKF(t, [[S('a05') - 1, [560, 520, 2.0]], [S('a06'), [565, 515, 2.08]]]);
    return shopA(t, c) + hud(t);
  });
  // a06: "A new broom. Mine's down to three bristles."
  cut(S('a06') - .22, t => {
    const c = camKF(t, [[S('a06') - .22, [1130, 560, 1.55]], [W('a06', 'broom'), [1110, 540, 1.6]], [S('a07'), [1100, 535, 1.62]]]);
    let s = shopA(t, c);
    const tg = env(t, sfxAt('ting', S('a06'), W('a06', 'three') + .1) - .05, sfxAt('ting', S('a06'), W('a06', 'three') + .1) + .7, .05, .4);
    if (tg > 0) { const [bx, by] = scr(c, 1052, 470); s += FX.star(bx, by, 16 * tg, tg) + FX.sparkles(t, bx, by, 60, 4, 37); }
    return s + hud(t);
  });
  // a07–a08: "A broom! Easy! Be right back!" and he's gone; the clock starts racing
  cut(S('a07') - .2, t => {
    const c = camKF(t, [[S('a07') - .2, [880, 575, 1.35]], [dashAt(), [870, 575, 1.38]], [S('a09'), [890, 572, 1.36]]]);
    let s = shopA(t, c);
    const d = dashAt();
    if (t > d - .05 && t < d + 1.4) {
      const [bx, by] = scr(c, AO.ben, CT);
      s += FX.dust(t, d - .02, bx + 20, by - 20, 8, 6);
      const sl = env(t, d - .05, d + .5, .05, .3);
      for (let i = 0; i < 5; i++) { const yy = by - 60 - i * 42; s += `<path d="M${f1(bx - 40 - i * 18)} ${f1(yy)} H${f1(bx + 160 + i * 10)}" stroke="#fff7e6" stroke-width="7" opacity="${f2(sl * .8)}"/>`; }
    }
    return s + hud(t);
  });

  // ───────── the chase montage (each stop ≥ 4 s; the clock in the corner carries the time jump) ─────────
  // Benny running, armful and all (his legs are a blur of dust)
  function bennyRun(t, x, y, s, f, o = {}) {
    const b = Math.abs(Math.sin(t * 15)) * 10 * s;
    return A('benny', t, Object.assign({ x, y: y - b, s, f, rot: 9 * f, carry: 'scratchers', mood: 'determined', look: [.6, 0] }, o));
  }
  // zip in from off-screen and skid to a stop at x1
  function zipIn(t, t0, x0, x1, dur = .45) { const u = prog(t, t0, t0 + dur, Ease.out); return [lerp(x0, x1, u), u]; }
  const skid = (t, t0, x, y, f) => FX.dust(t, t0, x - f * 30, y - 10, 7, 9);
  // a09–a10: Barnaby's lodge
  cut(S('a09'), t => {
    const c = camKF(t, [[S('a09'), [840, 590, 1.04]], [S('a11'), [820, 600, 1.1]]]);
    const sk = sfxAt('skid', S('a09'), S('a09') + 1);
    const [bx, u] = zipIn(t, sk - .45, 2000, 1000, .5);
    const offer = t > S('a10') + .2;
    let inner = PROP.broom(190, 930, .82, { rot: -9 });
    inner += A('barnaby', t, { x: 620, y: 930, s: 1, f: 1, pose: 'gnaw', mood: t > sk + .2 ? 'surprised' : 'determined', look: t > sk ? [1, 0] : [.3, 0] });
    if (t > sk - .5) {
      if (u < 1) inner += bennyRun(t, bx, 930, 1, -1) + skid(t, sk, bx, 930, -1);
      else inner += (offer ? backScratcher(1000 - 70, 930 - 120, .85, -60) : '') + A('benny', t, { x: 1000, y: 930, s: 1, f: -1, pose: offer ? 'hold' : 'idle', carry: offer ? undefined : 'scratchers', mood: 'excited', look: [1, 0] }) + (offer ? bundle(1110, 930, .8) : '') + skid(t, sk, 1000, 930, -1);
    }
    return SETS.ep2.scene('lodge', t, c, inner, {}) + hud(t);
  });
  // a11: "Sorry, Benny. I need nails. Measure twice, cut once, and never run out of nails!"
  cut(S('a11') - .1, t => {
    const c = camKF(t, [[S('a11') - .1, [790, 640, 1.48]], [W('a11', 'nails'), [770, 650, 1.5]], [S('a12'), [775, 650, 1.55]]]);
    const nl = W('a11', 'nails'), ms = W('a11', 'measure');
    const pose = t < nl - .3 ? 'shrug' : t < ms - .2 ? 'point' : t < W('a11', 'nails', 1) - .3 ? 'wave' : 'point';
    let inner = PROP.broom(190, 930, .82, { rot: -9 }) + PROP.log(430, 932, .42);
    inner += A('barnaby', t, { x: 620, y: 930, s: 1, f: 1, pose, mood: pose === 'shrug' ? 'sorry' : 'determined', look: pose === 'point' ? [.4, .6] : [1, -.1] });
    inner += backScratcher(930, 810, .85, -60) + A('benny', t, { x: 1000, y: 930, s: 1, f: -1, pose: 'hold', mood: t > nl ? 'worried' : 'happy', look: [1, 0] }) + bundle(1110, 930, .8);
    let s = SETS.ep2.scene('lodge', t, c, inner, {});
    // the empty NAILS box twinkles sadly when he points at it
    const nb = env(t, nl - .1, nl + 1.2, .2, .4);
    if (nb > 0) { const [nx, ny] = scr(c, 715, 740); s += FX.star(nx + 40, ny - 30, 12 * nb, nb); }
    return s + hud(t);
  });
  // marching ants carrying nails into the Works (walk at y 912; a whistle stops them mid-step)
  function antLine(t, o = {}) {
    const wh = o.whistle || 1e9, hold = 1.3;
    const tt = t < wh ? t : t < wh + hold ? wh : t - hold, walking = !(t > wh && t < wh + hold);
    let s = '';
    for (let i = 0; i < 9; i++) {
      const x = ((tt * 70 + i * 160) % 1440) - 360;
      const op = 1 - clamp((x - 1000) / 70);
      if (op <= 0) continue;
      s += `<g opacity="${f2(op)}">${CH.antWorker({ x, y: 912, s: 1, t: tt, f: 1, carry: i % 4 === 3 ? 'crate' : 'nail', hat: i % 3 === 0, phase: i * .37, walk: walking })}</g>`;
    }
    return s;
  }
  // a12–a13: the Ant Hill Works. "Ada! Nails, for a Back Scratcher?"
  cut(S('a12'), t => {
    const c = camKF(t, [[S('a12'), [960, 590, 1.0]], [S('a14'), [940, 600, 1.05]]]);
    const z = sfxAt('zip', S('a12') - .05, S('a12'));
    const [bx, u] = zipIn(t, z, 2100, 1170, .45);
    let inner = antLine(t);
    inner += A('ada', t, { x: 780, y: 965, s: 1.45, f: 1, pose: 'direct', mood: 'happy', look: t > z + .3 ? [1, 0] : [0, 0] });
    if (u < 1) inner += bennyRun(t, bx, 965, 1, -1) + skid(t, z + .45, bx, 965, -1);
    else inner += (t > S('a13') + .3 ? backScratcher(1100, 845, .85, -60) : '') + A('benny', t, { x: 1170, y: 965, s: 1, f: -1, pose: t > S('a13') + .3 ? 'hold' : 'idle', carry: t > S('a13') + .3 ? undefined : 'scratchers', mood: 'excited', look: [1, .2] }) + (t > S('a13') + .3 ? bundle(1280, 965, .8) : '') + skid(t, z + .45, 1170, 965, -1);
    return SETS.ep2.scene('ant', t, c, inner, {}) + hud(t);
  });
  // a14: "Nails we've got! But we need string. Many hands, one plan, lots of string!"
  cut(S('a14') - .15, t => {
    const c = camKF(t, [[S('a14') - .15, [890, 680, 1.42]], [W('a14', 'string'), [880, 690, 1.46]], [S('a15'), [890, 690, 1.5]]]);
    const wh = sfxAt('whistle', S('a14'), W('a14', 'many') + .5);
    const pose = t < W('a14', 'but') - .2 ? 'proud' : t < W('a14', 'many') - .2 ? 'clip' : t < W('a14', 'lots') - .2 ? 'direct' : 'proud';
    let inner = antLine(t, { whistle: wh });
    inner += A('ada', t, { x: 780, y: 965, s: 1.45, f: 1, pose, mood: pose === 'proud' ? 'proud' : 'happy', look: [1, -.3] });
    inner += backScratcher(1100, 845, .85, -60) + A('benny', t, { x: 1170, y: 965, s: 1, f: -1, pose: 'hold', mood: t > W('a14', 'string') ? 'worried' : 'happy', look: [1, .3] }) + bundle(1280, 965, .8);
    let s = SETS.ep2.scene('ant', t, c, inner, {});
    const wq = env(t, wh - .05, wh + 1.2, .05, .3);
    if (wq > 0) { const [wx, wy] = scr(c, 830, 965 - 170 * 1.45); for (let i = 0; i < 3; i++) s += `<path d="M${f1(wx + 30 + i * 16)} ${f1(wy - 30 - i * 14)} q14 -10 28 0" stroke="#fff7e6" stroke-width="5" fill="none" opacity="${f2(wq)}"/>`; }
    return s + hud(t);
  });
  // Felix's escalating price, written on his giant tag (drawn in the tag's own swinging frame)
  const FELIX_SWING = 3;
  function priceLines(t) {
    const L = [[W('a16', 'one'), '1 scratcher'], [W('a16', 'three'), '+ 3 more'], [W('a16', 'goggles'), '+ goggles'], [W('a16', 'plus', 2), '+ ...']];
    let s = `<g transform="translate(1650 306) rotate(${f2(Math.sin(t * 1.3) * FELIX_SWING)}) translate(0 40)">`;
    L.forEach(([a, l], i) => { const k = pop(t, a - .1, .35); if (k <= 0) return; const sz = fitSize(l, 190, 34, 'Nunito', 900); s += `<g transform="translate(0 ${150 + i * 44}) scale(${f2(popScale(k))})">${txt(0, 0, l, { size: sz, font: 'Nunito', weight: 900, fill: '#a8452e', stroke: false })}</g>`; });
    return s + `</g>`;
  }
  function felixAt(t, o = {}) {
    const one = W('a16', 'one');
    const pose = t < S('a16') ? 'lean' : t < one - .2 ? 'present' : t < W('a16', 'goggles') - .2 ? 'paw' : t < S('a17') ? 'point' : 'shrug';
    const mood = t < S('a17') ? (t > W('a16', 'goggles') - .2 ? 'smug' : 'sly') : 'shock';
    return A('felix', t, { x: 1480, y: 960, s: 1, f: -1, pose, mood, look: pose === 'point' ? [1, -.5] : [1, 0] });
  }
  function bennyDeals(t) {
    const z = sfxAt('zip', S('a15') - .05, S('a15')), wo = sfxAt('whoosh', S('a17'), S('a17') + .4);
    const [bx, u] = zipIn(t, z, -700, 880, .45);
    if (u < 1) return bennyRun(t, bx, 960, 1, 1) + skid(t, z + .45, bx, 960, 1);
    if (t > wo - .1) { const v = prog(t, wo - .1, wo + .25, Ease.in); return v < 1 ? bennyRun(t, lerp(880, -500, v), 960, 1, -1) : ''; }
    const lk = t > W('a16', 'goggles') - .3 ? [-.2, -1] : t > W('a16', 'one') ? [1, -1] : [1, 0];
    const mood = t > S('a17') - .1 ? 'determined' : t > W('a16', 'three') ? 'worried' : 'happy';
    return A('benny', t, { x: 880, y: 960, s: 1, f: 1, carry: 'scratchers', mood, look: lk }) + skid(t, z + .45, 880, 960, 1);
  }
  // a15–a16: Felix's Fast Deals. "String? For you, my friend..."
  cut(S('a15'), t => {
    const c = camKF(t, [[S('a15'), [1180, 560, 1.0]], [W('a16', 'one'), [1200, 555, 1.05]]]);
    return SETS.ep2.scene('deals', t, c, felixAt(t) + bennyDeals(t), { tagLive: true, text: ' ', swing: FELIX_SWING, front: '' }) + worldOverlay(c, priceLines(t)) + hud(t);
  });
  // "...one Back Scratcher... plus three more... plus those goggles... plus—" "NOPE."
  cut(W('a16', 'one') - .35, t => {
    const c = camKF(t, [[W('a16', 'one') - .35, [1300, 560, 1.32]], [S('a17'), [1320, 545, 1.4]], [S('a18'), [1300, 550, 1.36]]]);
    const wo = sfxAt('whoosh', S('a17'), S('a17') + .4);
    let s = SETS.ep2.scene('deals', t, c, felixAt(t) + bennyDeals(t), { tagLive: true, text: ' ', swing: FELIX_SWING }) + worldOverlay(c, priceLines(t));
    // the goggles glint when Felix names them
    const gg = env(t, W('a16', 'goggles') - .1, W('a16', 'goggles') + .8, .1, .3);
    if (gg > 0 && t < wo) { const [gx, gy] = scr(c, 880 + 19, 960 - 244); s += FX.star(gx + 20, gy - 16, 13 * gg, gg); }
    if (t > wo - .1) { const [dx, dy] = scr(c, 860, 940); s += FX.dust(t, wo - .1, dx, dy, 8, 11); }
    return s + hud(t);
  });
  // draws world-space SVG (d = 1) over a finished scene
  function worldOverlay(c, inner) { return world(c, [[1, inner]]); }

  // ───────── back at Turnip's ─────────
  const recap = (t) => {
    // a19: each link lights as he names it; "...NOBODY wants Back Scratchers!" crosses out the first one
    const L = [[1, W('a19', 'honey')], [2, W('a19', 'broom')], [3, W('a19', 'nails')], [4, W('a19', 'string')]];
    let hl, hlAt; L.forEach(([i, a]) => { if (t > a - .15) { hl = i; hlAt = a; } });
    if (t > W('a19', 'nobody') - .2) hl = undefined;
    return { hl, hlAt, x: prog(t, W('a19', 'scratchers') - .1, W('a19', 'scratchers') + .45, Ease.lin) };
  };
  // a18–a19: Benny staggers back in. "Mrs. Turnip... I need honey... so I need a broom... so I need nails... so I need string..."
  cut(S('a18'), t => {
    const c = camKF(t, [[S('a18'), [1040, 580, 1.3]], [S('a19'), [1000, 585, 1.28]], [W('a19', 'nobody'), [960, 585, 1.3]]]);
    let s = shopA(t, c);
    // sweat drops
    if (t < W('a19', 'nobody')) { const [hx, hy] = scr(c, bennyX(t), CT - 250 * BS); for (let i = 0; i < 2; i++) { const u = ((t * .9 + i * .5) % 1); s += STYLE_V2 ? `<g transform="translate(${f1(hx - 34 + i * 70)} ${f1(hy - 10 + u * 50)}) scale(${f2(c[2] * .8)})" opacity="${f2(Math.sin(u * Math.PI))}">${V2.drop()}</g>` : `<path transform="translate(${f1(hx - 34 + i * 70)} ${f1(hy - 10 + u * 50)}) scale(${f2(c[2] * .8)})" d="M0 -12 C6 -4 8 2 0 8 C-8 2 -6 -4 0 -12Z" fill="#cfe8f2" stroke="${OUT}" stroke-width="2.5" opacity="${f2(Math.sin(u * Math.PI))}"/>`; } }
    return s + hud(t, recap(t));
  });
  const bennyX = (t) => { const st = sfxAt('stagger', S('a18'), S('a18') + .5); return lerp(90, AO.ben, prog(t, S('a18') - .1, st + 1.3, Ease.out)); };
  // "...and NOBODY... wants... Back Scratchers!"
  cut(W('a19', 'nobody') - .3, t => {
    const c = camKF(t, [[W('a19', 'nobody') - .3, [560, 560, 1.75]], [S('a20'), [570, 555, 1.85]]]);
    return shopA(t, c) + hud(t, recap(t));
  });
  // a20: Hazel clicks her stopwatch. "You've been gone two hours and fourteen minutes. You traded zero things."
  cut(S('a20') - .15, t => {
    const c = camKF(t, [[S('a20') - .15, [800, 575, 1.38]], [S('a21'), [815, 570, 1.42]]]);
    let s = shopA(t, c);
    const k1 = pop(t, W('a20', 'two') - .1, .45), k2 = pop(t, W('a20', 'zero') - .1, .45);
    const [hx] = scr(c, AO.haz, CT), rx = hx - 190;
    if (k1 > 0) s += `<g transform="translate(${f1(rx - 330)} 236) scale(${f2(popScale(k1))})">${PROP.stopwatch(0, 0, .8, { angle: 134 * 6 % 360 })}</g>` + tag(rx, 236, '2 hours 14 minutes', k1, { size: 46, max: 520 });
    if (k2 > 0) s += tag(rx, 340, 'Traded: 0', k2, { size: 48, fill: '#a8452e' });
    return s + hud(t, { x: 1, op: 1 - prog(t, S('a20') - .15, S('a20') + .35, Ease.lin) });
  });
  // a21: "And I'm afraid I just sold the last jar of honey on my shelf."
  cut(S('a21') - .2, t => {
    const c = camKF(t, [[S('a21') - .2, [1170, 590, 1.45]], [soldAt(), [1175, 575, 1.5]], [S('a22'), [1180, 570, 1.52]]]);
    return shopA(t, c);
  });
  // a22–a23: "I've spent all morning in a supply chain." ...flop. (the chain falls apart with him)
  cut(S('a22') - .3, t => {
    const c = camKF(t, [[S('a22') - .3, [640, 585, 1.42]], [flopAt() - .3, [650, 590, 1.45]], [S('a24'), [660, 600, 1.5]]]);
    let s = shopA(t, c);
    const ch = env(t, W('a22', 'chain') - .15, flopAt() - .3, .2, .1);
    const o = { x: 1, fall: t > flopAt() - .1 ? t - (flopAt() - .1) : -1, op: prog(t, S('a22') - .3, S('a22') + .3, Ease.lin) };
    s += hud(t, o);
    // a soft golden pulse along the whole chain on "supply chain"
    if (ch > 0) s += STYLE_V2 ? `<rect x="28" y="12" width="${CH_X[4] + 112 - 28}" height="200" rx="14" fill="none" stroke="${V2.PAL.honeyLit}" stroke-width="${f1(6 + ch * 4)}" opacity="${f2(ch * .85)}"/>` : `<rect x="40" y="18" width="${CH_X[4] + 112 - 40}" height="184" rx="34" fill="none" stroke="#e0b44a" stroke-width="${f1(6 + ch * 4)}" opacity="${f2(ch * .8)}"/>`;
    return s;
  });

  // ───────── a24: Grandpa Moss, who has been arriving for some time ─────────
  cut(S('a24'), t => {
    const c = camKF(t, [[S('a24'), [1000, 610, 1.02]], [W('a25', 'sami'), [1020, 600, 1.06]]]);
    const bell = sfxAt('shop_bell', S('a24'), S('a24') + .1);
    const gx = lerp(690, 800, prog(t, S('a24') - .3, W('a25', 'morning') + .2, Ease.lin));
    let inner = A('grandpa', t, { x: gx, y: 822, s: .95, f: 1, pose: t < W('a25', 'morning') - .2 ? 'walk' : 'idle', walkPhase: t * 1.1, pant: t < S('a25') ? 1 : .3, lid: .3, smile: t > W('a25', 'morning') - .2 ? 1 : .4, look: [.6, 0] });
    // a snail glides past him, unhurried, and still wins
    const sx = lerp(520, 1160, prog(t, S('a24') - .4, W('a25', 'sami'), Ease.lin));
    inner += CH.snail({ x: sx, y: 826, s: 1.25, t, f: 1, sleep: .45 });
    return SETS.ep2.scene('steps', t, c, inner, { open: 1, ring: t - bell });
  });
  // a25: inside. "Sammy... still have the coin I entrusted to you?"
  cut(W('a25', 'sami') - .35, t => {
    const c = camKF(t, [[W('a25', 'sami') - .35, [600, 690, 1.12]], [S('a26'), [620, 680, 1.16]]]);
    return shopA(t, c);
  });
  // a26: "Yes! I haven't even looked at it. Okay, I've looked at it forty-one times. But I didn't spend it!"
  cut(S('a26') - .2, t => {
    const c = camKF(t, [[S('a26') - .2, [800, 610, 1.95]], [W('a26', 'okay'), [810, 605, 2.05]], [S('a27'), [815, 600, 2.1]]]);
    let s = shopA(t, c);
    const gl = sfxAt('glint', S('a26'), S('a26') + 1);
    const [cx, cy] = scr(c, AO.pip - 92, CT - 68);
    const g = env(t, gl - .1, gl + .9, .1, .4);
    if (g > 0) s += FX.star(cx - 6, cy - 10, 14 * g, g) + FX.sparkles(t, cx, cy, 70, 5, 47);
    const n41 = Wq('a26', '41', .62);
    const k = pop(t, n41 - .15, .45) * (1 - prog(t, S('a27') - .5, S('a27') - .2));
    if (k > 0) s += tag(cx - 30, 300, '41 times!', k, { size: 46, rot: -5, font: 'Fraunces' });
    return s;
  });
  // a27: "Mm-hmm. Good steward. Tilly, if Sammy wanted to, would you take that little coin for a seed cake?"
  cut(S('a27') - .2, t => {
    const c = camKF(t, [[S('a27') - .2, [430, 760, 1.4]], [W('a27', 'tilly'), [470, 740, 1.38]], [S('a28'), [480, 735, 1.36]]]);
    let s = shopA(t, c);
    const k = pop(t, W('a27', 'coin') - .1, .45);
    if (k > 0 && STYLE_V2) s += FX.parch(1060, 240, 460, 192, `${coin(-120, 0, 46, { glow: .6, spin: t * 1.2 })}${txt(0, 26, '⇄', { size: 84, font: 'Nunito', fill: V2.PAL.ochreDk, stroke: false })}<g transform="translate(120 0)">${ICON.seedcake(1.6)}</g>`, k, { _raw: true });
    else if (k > 0) s += `<g transform="translate(1340 300) scale(${f2(popScale(k))})"><rect x="-230" y="-96" width="460" height="192" rx="30" fill="#fbf1d6" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/>${coin(-120, 0, 46, { glow: .6, spin: t * 1.2 })}${txt(0, 26, '⇄', { size: 84, font: 'Nunito', fill: '#b8863a', stroke: false })}<g transform="translate(120 0)">${ICON.seedcake(1.6)}</g></g>`;
    return s;
  });
  // a28: "In a heartbeat."
  cut(S('a28') - .15, t => {
    const c = camKF(t, [[S('a28') - .15, [1170, 560, 1.7]], [S('a29') - .2, [1175, 556, 1.74]]]);
    let s = shopA(t, c);
    const h = pop(t, W('a28', 'heartbeat') - .1, .4);
    if (h > 0) { const [hx, hy] = scr(c, TUR.x + 150, CT - 250); const b = 1 + Math.max(0, Math.sin((t - W('a28', 'heartbeat')) * 9)) * .1; s += `<g transform="translate(${f1(hx)} ${f1(hy)}) scale(${f2(popScale(h) * b * 1.5)})">` + (STYLE_V2 ? V2.heart() : `<path d="M0 22 C-34 -2 -30 -30 -12 -30 C-4 -30 0 -24 0 -18 C0 -24 4 -30 12 -30 C30 -30 34 -2 0 22Z" fill="#d9675a" stroke="${OUT}" stroke-width="4"/>`) + `</g>`; }
    return s;
  });
  // a29: "But that's not FAIR! My coin is teeny. My pebble is way bigger. And my song was way prettier!"
  cut(S('a29') - .2, t => {
    const c = camKF(t, [[S('a29') - .2, [920, 600, 1.75]], [W('a29', 'pebble'), [930, 605, 1.8]], [S('a30'), [935, 600, 1.84]]]);
    let s = shopA(t, c);
    // three medallions: the coin is the smallest, the pebble the biggest, the song the prettiest... and yet
    const M = [[W('a29', 'teeny') - .1, 520, 54, coin(0, 0, 22, { glow: .5, spin: t }), 'teeny'], [W('a29', 'bigger') - .1, 960, 86, pebble(0, 4, 1.25, { shadow: false }), 'bigger'], [W('a29', 'prettier') - .1, 1400, 86, note(-16, 26, 1.5, 0, '#c9961e') + note(24, 12, 1.15, 8, '#c9961e'), 'prettier']];
    // (style 2 moves the row left, over the empty wall, so "prettier" no longer half-covers the SOLD OUT sign)
    const MX = STYLE_V2 ? [300, 640, 980] : [520, 960, 1400];
    M.forEach(([a, x0, r, inn, lab], i) => { const x = MX[i], k = pop(t, a, .45); if (k <= 0) return; s += medal(x, 220, r, inn, k) + (k >= 1 ? tag(x, 220 + r + 44, lab, 1, { size: 34 }) : ''); });
    return s;
  });
  // a30–a31: "And Benny's Back Scratchers actually DO something!" ...(muffled) "Thank you, Hazel."
  cut(S('a30') - .2, t => {
    const c = camKF(t, [[S('a30') - .2, [990, 595, 1.46]], [S('a31'), [965, 598, 1.5]], [S('a32'), [960, 598, 1.52]]]);
    let s = shopA(t, c);
    // a muffled thank-you puffs out of the flour
    const m = env(t, S('a31') - .05, En('a31') + .5, .1, .4);
    if (m > 0) { const [fx, fy] = scr(c, SACK_X - 20, CT - 150); for (let i = 0; i < 3; i++) { const u = ((t - S('a31')) * 1.4 + i * .33) % 1; s += `<circle cx="${f1(fx + Math.sin(u * 6 + i) * 20)}" cy="${f1(fy - u * 90)}" r="${f1(10 + u * 18)}" fill="#fbf6ea" opacity="${f2(m * (1 - u) * .8)}"/>`; } }
    return s;
  });
  // a32: "So why does everybody want one little coin, and nobody wants our stuff?"
  cut(S('a32') - .2, t => {
    const c = camKF(t, [[S('a32') - .2, [905, 615, 1.6]], [S('a33'), [915, 610, 1.66]]]);
    let s = shopA(t, c);
    const k1 = pop(t, W('a32', 'coin') - .1, .45), k2 = pop(t, W('a32', 'stuff') - .1, .45);
    // (style 2 sets "our stuff" just right of the coin, on the open wall, rather than over the SOLD OUT sign)
    if (k1 > 0) { s += medal(560, 230, 84, coin(0, 0, 40, { glow: .8, spin: t * 1.3 }), k1); for (let i = 0; i < 3; i++) { const hk = pop(t, W('a32', 'everybody') + i * .15, .35); if (hk > 0 && k1 >= 1) s += `<g transform="translate(${560 + (i - 1) * 74} ${130 - (i % 2) * 18}) scale(${f2(popScale(hk) * .8)})">` + (STYLE_V2 ? V2.heart() : `<path d="M0 22 C-34 -2 -30 -30 -12 -30 C-4 -30 0 -24 0 -18 C0 -24 4 -30 12 -30 C30 -30 34 -2 0 22Z" fill="#d9675a" stroke="${OUT}" stroke-width="4"/>`) + `</g>`; } }
    if (k2 > 0) [[1240, pebble(0, 4, .9, { shadow: false })], [1400, note(-12, 22, 1.2, 0, '#c9961e') + note(18, 10, .9, 8, '#c9961e')], [1560, backScratcher(-14, 44, .5, 24)]].forEach(([x0, inn], i) => { const x = STYLE_V2 ? 820 + i * 150 : x0, k = pop(t, W('a32', 'stuff') - .1 + i * .12, .4); if (k > 0) s += `<g opacity=".88">${medal(x, 240, 64, inn, k, { bg: '#efe6d2' })}</g>`; });
    return s;
  });
  // a33: "One of the oldest questions in the world. Benny... you're hosting the Seed Lab today."
  cut(S('a33') - .2, t => {
    const c = camKF(t, [[S('a33') - .2, [460, 760, 1.32]], [W('a33', 'benny'), [500, 740, 1.3]], [S('a34'), [520, 730, 1.28]]]);
    return shopA(t, c);
  });
  // a34–a35: Benny pops up out of the flour, white as a ghost. "I'm HOSTING?!"
  cut(S('a34') - .2, t => {
    const c = camKF(t, [[S('a34') - .2, [580, 515, 1.6]], [popAt() + .3, [540, 500, 1.7]], [S('s00'), [540, 498, 1.72]]]);
    let s = shopA(t, c);
    const [fx, fy] = scr(c, AO.ben + 20, CT - 120 * BS);
    s += FX.dust(t, popAt(), fx, fy, 10, 13, '#fbf6ea');
    return s;
  });
})();
