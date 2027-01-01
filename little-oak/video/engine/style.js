// style.js: the folk-modern art style of Little Oak (style 2). Loaded in both styles; it only DEFINES things.
// Nothing here draws unless a v2 file calls it, and STYLE.defs is pushed into EXTRA_DEFS only when STYLE_V2.
/* ════════════════════════════════════════════════════════════════════════════
   STYLE 2 ("folk-modern"): flat colour planes on warm cream paper, no outlines, two-tone planar shading
   (light from the UPPER LEFT: lit face + shade face), tone-on-tone pattern inside shapes, geometric
   stylisation, a printed gouache surface. Full rules: little-oak/bible/ART_STYLE_V2.md.

   STYLE.PAL                named swatches (hex). Each family has Lit / base / Dk: coral, teal, slate, ochre,
                            sage, plum, wood, rose; plus paper tones, sky, mist, greys, verm (vermilion ACCENT
                            only), ink (the darkest mark: pupils, tiny details; never an outline).
   STYLE.grain              url of the frame texture (engine/gouache.png, from tools/make_gouache.py)
   STYLE.defs()             <defs> content (patterns st*, filters st*, gradients st*); pushed into EXTRA_DEFS
   STYLE.lit(hex,k)         lighten toward cream paper (k 0..1); STYLE.dk(hex,k) darken toward warm plum-brown;
   STYLE.mix(a,b,k)         blend two hex colours. All cached.
   STYLE.eye(cx,cy,rx,ry,o) flat eye, no outline. o: look [dx,dy], blink, lid (0..1), closed (true|'happy'),
                            pr (pupil r), iris, glyph ('swing'), sparkle, skin (lid colour), white, ink,
                            rim (optional colour for a 1.5px rim; default none), lash (lid-edge colour).
   STYLE.brow(cx,cy,w,ang,th,col)  tapered wedge brow (filled, no stroke). ang in degrees like eye()'s brow().
   STYLE.coin(x,y,r,o)      planar gold coin with an oak-leaf stamp. o: glow 0..1, spin (rad).
   STYLE.blush(x,y,r,o)     folk blush: three coral dots in a triangle (o.op, o.col)
   STYLE.lune(cx,cy,rx,ry,a1,a2,fill,extra)  ellipse segment cut by a chord, from angle a1 to a2 (degrees,
                            y down: 0 right, 90 down, 180 left, 270 up), clockwise. THE planar-shading tool for
                            rounded shapes: base fill, then a shade lune on the lower right, a lit lune upper left.
   STYLE.pat(d,kind,ink,op) a path filled with a tone-on-tone pattern: kind brick|scales|stripes|hstripes|dots|
                            zigzag|hex|lattice|arches|seeds|leaves|weave|chev|grid; ink 'd' (warm dark) or 'l'
                            (cream light); op opacity (default .2 dark / .4 light). Patterns are userSpaceOnUse,
                            so they scale with the group they are drawn in.
   STYLE.paint(inner,kind)  wrap PLATE content in a surface filter: 'paint' (gouache: edge wobble + mottling),
                            'bloom' (stronger mottling for big dark planes), 'tree' (fuzzy edge + speckle),
                            'soft' (mottling only, no edge wobble: use it around text). NEVER on characters.
   GEO (geometry kit, returns SVG strings; all coordinates in the caller's space)
     GEO.box(x,y,w,h,o)        building block: front face w x h with its bottom-left at (x,y) (y = base line),
                               side face of depth o.side (default 0) on the right (o.dir -1: left), rising o.rise.
                               o.col front colour; o.sideCol (default dk(col,.2)); o.pat/o.patInk/o.patOp front
                               pattern; o.top (colour of a flat top face, if o.rise>0)
     GEO.roof(kind,x,y,w,h,o)  roof over a front face [x, x+w] whose eaves line is y, height h. kind:
                               gable | hip | cone | dome | onion | step | saw | flat | slope | mansard.
                               o.col, o.pat ('scales' default for gable), o.over (eave overhang), o.finial
                               ('acorn' | 'ball' | 'spire' | 'leaf' | none)
     GEO.windows(x,y,cols,rows,w,h,gx,gy,o)  a grid of small windows (o.kind rect|arch|round|slit, o.col, o.lit
                               (warm-lit share 0..1), o.seed, o.sill)
     GEO.arch(x,y,w,h,col,o)   arched opening, bottom-centre (x,y); o.inner (inner shade), o.door (planks)
     GEO.tree(x,y,s,o)         lollipop tree, base of trunk at (x,y). o.kind lolly|pair|cluster|cone|oak,
                               o.col, o.seed, o.lean (deg). Plates only (it uses the 'tree' filter if o.fuzz)
     GEO.leaf(x,y,s,rot,col,o) two-tone oak leaf (midrib split). GEO.acorn(x,y,s,o) two-tone acorn.
     GEO.seedDot(x,y,r,col)    a mustard seed (lit dot with a shade crescent).
     GEO.flame(x,y,s,o)        spiral-curl flame (o.t animates the curl; o.cols)
     GEO.meander(x,y,w,h,o)    the Little Oak meander band (key pattern) with an acorn knot every o.every units;
                               o.col (ink), o.bg (band colour, or none), o.edge (rule colour)
     GEO.bunting(x1,y1,x2,y2,sag,n,cols,t,o)  string of two-tone flags (live: sways with t)
     GEO.sun(x,y,r,o)          folk sun: disc, ring of dots, small triangular rays
     GEO.cloud(x,y,s,o)        stacked capsule cloud with a shade underside
     GEO.tuft(x,y,s,o)         a sheaf of triangular blades, lit/shade split (o.col)
     GEO.flower(x,y,r,col,o)   five-petal folk rosette with a centre dot
     GEO.split(d,clipD,col)    paint col inside clipD, clipped to shape d (the shade or lit plane of d; draw d first)
   Performance: patterns and lunes are cheap (use them on characters); filters are for plates only.
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';

const STYLE = (() => {
  const PAL = {
    paper: '#f4ead4', paper2: '#eadcc0', paper3: '#dccaa6', milk: '#fcf6ea',
    sky: '#d3e2da', skyTop: '#bcd5d2', skyLow: '#f5e6c8', mist: '#aec3c1', mistDk: '#90a9aa',
    coralLit: '#eb9677', coral: '#de7a5c', coralDk: '#bf5f48',
    verm: '#d3553f', vermDk: '#ab3f30', vermLit: '#e0705a',
    tealLit: '#80aaa5', teal: '#5f908e', tealDk: '#467171',
    slateLit: '#6b8290', slate: '#4b6270', slateDk: '#344856',
    ochreLit: '#ebc77c', ochre: '#d9a64d', ochreDk: '#b8863a',
    honeyLit: '#f2d38d', honey: '#e6b75c',
    sageLit: '#b8c7a2', sage: '#9caf89', sageDk: '#7b9070', moss: '#6e8860', mossDk: '#56704d',
    plumLit: '#a8667f', plum: '#8b4c69', plumDk: '#693953',
    roseLit: '#efb9a8', rose: '#dc958a',
    woodLit: '#c99a6a', wood: '#ab7a4f', woodDk: '#87583a', bark: '#6f4a33', barkDk: '#553826',
    greyL: '#c4b8a8', grey: '#9d9083', greyD: '#6f6359',
    // Sammy and other birds
    pipLit: '#b97b4b', pip: '#a2663f', pipDk: '#82502f', pipCap: '#7a4429', pipCapLit: '#8e5532', pipCream: '#f3e3c3',
    pipCreamDk: '#e3cba1', pipCrown: '#9ba7a6', beak: '#eca94a', beakDk: '#cf8434', leg: '#c98a47',
    gold: '#e9b949', goldLit: '#f6d67e', goldDk: '#c18c2a',
    ink: '#2e2420', inkSoft: '#4a3a33', eyeW: '#fcf7ec',
  };
  const DARK = [56, 30, 34], LIGHT = [252, 246, 234];
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const cache = new Map();
  const mixC = (a, b, k) => { const key = a + b + k; let v = cache.get(key); if (!v) { const A = typeof a === 'string' ? rgb(a) : a, Bc = typeof b === 'string' ? rgb(b) : b; v = hex(A.map((x, i) => x + (Bc[i] - x) * k)); cache.set(key, v); } return v; };
  const dk = (h, k = .2) => mixC(h, DARK, k);
  const lit = (h, k = .2) => mixC(h, LIGHT, k);

  // ───────── patterns (tone-on-tone overlays; two inks) ─────────
  const INK = { d: '#3a2117', l: '#fff8ea' };
  const PATS = {
    brick: [28, 16, c => `<path d="M0 15H28M0 7H28M7 0V7M21 7V15" stroke="${c}" stroke-width="2.2" fill="none"/>`],
    scales: [20, 12, c => `<path d="M-10 6a10 10 0 0 1 20 0a10 10 0 0 1 20 0M0 12a10 10 0 0 1 20 0" stroke="${c}" stroke-width="2.2" fill="none"/>`],
    stripes: [12, 10, c => `<rect x="0" y="0" width="4.5" height="10" fill="${c}"/>`],
    hstripes: [10, 12, c => `<rect x="0" y="0" width="10" height="4.5" fill="${c}"/>`],
    dots: [16, 16, c => `<circle cx="4" cy="4" r="2.3" fill="${c}"/><circle cx="12" cy="12" r="2.3" fill="${c}"/>`],
    zigzag: [20, 14, c => `<path d="M0 10L5 4L10 10L15 4L20 10" stroke="${c}" stroke-width="2.2" fill="none"/>`],
    hex: [24, 41.6, c => `<path d="M0 0L6 10.4L18 10.4L24 0M6 10.4L0 20.8L6 31.2L18 31.2L24 20.8L18 10.4M6 31.2L0 41.6M18 31.2L24 41.6" stroke="${c}" stroke-width="2.2" fill="none"/>`],
    lattice: [18, 18, c => `<path d="M0 0L18 18M18 0L0 18" stroke="${c}" stroke-width="1.8" fill="none"/>`],
    arches: [22, 30, c => `<path d="M4 26V12a7 7 0 0 1 14 0V26Z" fill="${c}"/>`],
    seeds: [46, 46, c => `<circle cx="7" cy="9" r="2.6" fill="${c}"/><circle cx="29" cy="5" r="1.8" fill="${c}"/><circle cx="20" cy="24" r="2.2" fill="${c}"/><circle cx="40" cy="30" r="2.8" fill="${c}"/><circle cx="9" cy="38" r="1.9" fill="${c}"/><circle cx="31" cy="42" r="1.5" fill="${c}"/>`],
    leaves: [40, 40, c => `<path d="M10 4c3 2 5 4 3 7c3-1 5 1 3 4c3 0 4 3 1 5c-2 2-5 1-7 3c-2-2-5-1-7-3c-3-2-2-5 1-5c-2-3 0-5 3-4c-2-3 0-5 3-7z" fill="${c}"/><path d="M30 24c3 2 5 4 3 7c3-1 5 1 3 4c3 0 4 3 1 5c-2 2-5 1-7 3c-2-2-5-1-7-3c-3-2-2-5 1-5c-2-3 0-5 3-4c-2-3 0-5 3-7z" fill="${c}"/>`],
    weave: [16, 16, c => `<path d="M0 4H8M8 12H16M4 0V8M12 8V16" stroke="${c}" stroke-width="3" fill="none"/>`],
    chev: [18, 12, c => `<path d="M0 2L9 9L18 2" stroke="${c}" stroke-width="2.4" fill="none"/>`],
    grid: [14, 14, c => `<path d="M0 13.5H14M13.5 0V14" stroke="${c}" stroke-width="1.6" fill="none"/>`],
  };
  const patId = (kind, ink) => 'st' + kind[0].toUpperCase() + kind.slice(1) + (ink === 'l' ? 'L' : 'D');
  function patDefs() {
    let s = '';
    for (const k in PATS) for (const ink of ['d', 'l']) { const [w, h, f] = PATS[k]; s += `<pattern id="${patId(k, ink)}" patternUnits="userSpaceOnUse" width="${w}" height="${h}">${f(INK[ink])}</pattern>`; }
    return s;
  }
  const pat = (d, kind, ink = 'd', op) => `<path d="${d}" fill="url(#${patId(kind, ink)})" opacity="${op === undefined ? (ink === 'l' ? .4 : .2) : op}"/>`;

  // ───────── filters (plates only) ─────────
  function filterDefs() {
    // gouache: tiny edge wobble (hand-cut, printed), low-frequency mottling and mid-frequency unevenness of the fill
    const mott = (id, wob, a1, a2, seed) => `<filter id="${id}" x="-1%" y="-1%" width="102%" height="102%" color-interpolation-filters="sRGB">` +
      (wob ? `<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="${seed}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${wob}" xChannelSelector="R" yChannelSelector="G" result="src"/>` : `<feOffset in="SourceGraphic" dx="0" dy="0" result="src"/>`) +
      `<feTurbulence type="fractalNoise" baseFrequency=".0065" numOctaves="3" seed="${seed + 4}" result="n1"/>` +
      `<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="${seed + 9}" result="n2"/>` +
      `<feColorMatrix in="n1" type="matrix" values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" result="g1"/>` +
      `<feColorMatrix in="n2" type="matrix" values="0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 1" result="g2"/>` +
      `<feComposite in="src" in2="g1" operator="arithmetic" k1="0" k2="1" k3="${a1}" k4="${-a1 / 2}" result="m1"/>` +
      `<feComposite in="m1" in2="g2" operator="arithmetic" k1="0" k2="1" k3="${a2}" k4="${-a2 / 2}" result="m2"/>` +
      `<feComposite in="m2" in2="src" operator="in"/></filter>`;
    let s = mott('stPaint', 2.2, .075, .04, 3) + mott('stBloom', 1.6, .14, .05, 21) + mott('stSoft', 0, .06, .03, 11);
    // trees: fuzzy, grainy edge and a sprinkle of light specks inside
    s += `<filter id="stTree" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="5" result="w"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" result="src"/>` +
      `<feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="8" result="n1"/>` +
      `<feColorMatrix in="n1" type="matrix" values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" result="g1"/>` +
      `<feComposite in="src" in2="g1" operator="arithmetic" k1="0" k2="1" k3=".16" k4="-.08" result="m1"/>` +
      `<feTurbulence type="turbulence" baseFrequency=".21" numOctaves="1" seed="13" result="sp"/>` +
      `<feColorMatrix in="sp" type="matrix" values="0 0 0 0 .99 0 0 0 0 .96 0 0 0 0 .9 0 0 0 -34 14.6" result="spk"/>` +
      `<feComposite in="spk" in2="src" operator="in" result="spk2"/>` +
      `<feComposite in="spk2" in2="m1" operator="over" result="m2"/>` +
      `<feComposite in="m2" in2="src" operator="in"/></filter>`;
    // speckle only (light dots inside a shape), for large plain planes
    s += `<filter id="stSpeck" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">` +
      `<feTurbulence type="turbulence" baseFrequency=".19" numOctaves="1" seed="17" result="sp"/>` +
      `<feColorMatrix in="sp" type="matrix" values="0 0 0 0 .99 0 0 0 0 .96 0 0 0 0 .9 0 0 0 -40 16.4" result="spk"/>` +
      `<feComposite in="spk" in2="SourceGraphic" operator="in" result="spk2"/>` +
      `<feComposite in="spk2" in2="SourceGraphic" operator="over"/></filter>`;
    s += `<filter id="stBlur8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>`;
    return s;
  }
  const paint = (inner, kind = 'paint') => `<g filter="url(#st${kind[0].toUpperCase() + kind.slice(1)})">${inner}</g>`;

  function defs() {
    return patDefs() + filterDefs() +
      `<radialGradient id="stGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3cf" stop-opacity=".9"/><stop offset=".45" stop-color="#f6d98f" stop-opacity=".38"/><stop offset="1" stop-color="#f2c46a" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="stShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#4a2f2a" stop-opacity=".26"/><stop offset="1" stop-color="#4a2f2a" stop-opacity="0"/></radialGradient>`;
  }

  // ───────── planar shading helpers ─────────
  const P = (cx, cy, rx, ry, a) => { const r = a * Math.PI / 180; return [cx + rx * Math.cos(r), cy + ry * Math.sin(r)]; };
  function luneD(cx, cy, rx, ry, a1, a2) {
    const span = ((a2 - a1) % 360 + 360) % 360;
    const [x1, y1] = P(cx, cy, rx, ry, a1), [x2, y2] = P(cx, cy, rx, ry, a2);
    return `M${f1(x1)} ${f1(y1)}A${f1(rx)} ${f1(ry)} 0 ${span > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}Z`;
  }
  const lune = (cx, cy, rx, ry, a1, a2, fill, extra = '') => `<path d="${luneD(cx, cy, rx, ry, a1, a2)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;

  // ───────── faces ─────────
  function eye(cx, cy, rx, ry, o = {}) {
    const close = clamp(Math.max(o.blink || 0, o.lid || 0));
    const ink = o.ink || PAL.ink;
    const sw = o.sw || Math.max(2.2, rx * .3);
    if (o.closed === 'happy') return `<path d="M${f1(cx - rx)} ${f1(cy + ry * .3)} Q${f1(cx)} ${f1(cy - ry * .85)} ${f1(cx + rx)} ${f1(cy + ry * .3)}" fill="none" stroke="${ink}" stroke-width="${f1(sw)}" stroke-linecap="round"/>`;
    if (close > .93 || o.closed) return `<path d="M${f1(cx - rx)} ${f1(cy)} Q${f1(cx)} ${f1(cy + ry * .6)} ${f1(cx + rx)} ${f1(cy)}" fill="none" stroke="${ink}" stroke-width="${f1(sw * .9)}" stroke-linecap="round"/>`;
    const id = uid('sec');
    const lk = o.look || [0, 0];
    const pr = o.pr || rx * .64;
    const px = cx + clamp(lk[0], -1, 1) * (rx - pr * .72), py = cy + clamp(lk[1], -1, 1) * (ry - pr * .72) * .8;
    let s = `<clipPath id="${id}"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath>`;
    if (o.rim) s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx + 1.6)}" ry="${f1(ry + 1.6)}" fill="${o.rim}"/>`;
    s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${o.white || PAL.eyeW}"/>`;
    s += `<g clip-path="url(#${id})">`;
    // a soft shade plane on the lower right of the eyeball (planar, like everything else)
    s += lune(cx, cy, rx, ry, 330, 150, '#e9dcc4');
    if (o.iris) s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${o.iris}"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr * .55)}" fill="${ink}"/>`;
    else if (o.glyph === 'swing') s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${ink}"/><path d="M${f1(px - pr * .6)} ${f1(py + pr * .5)} V${f1(py - pr * .3)} Q${f1(px)} ${f1(py - pr * .9)} ${f1(px + pr * .6)} ${f1(py - pr * .3)} V${f1(py + pr * .5)} M${f1(px - pr * .5)} ${f1(py + pr * .5)} H${f1(px + pr * .5)}" stroke="${PAL.goldLit}" stroke-width="${f2(pr * .22)}" fill="none"/>`;
    else s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${ink}"/>`;
    if (o.sparkle) s += `<path d="M${f1(px)} ${f1(py - pr * .8)} L${f1(px + pr * .18)} ${f1(py - pr * .18)} L${f1(px + pr * .8)} ${f1(py)} L${f1(px + pr * .18)} ${f1(py + pr * .18)} L${f1(px)} ${f1(py + pr * .8)} L${f1(px - pr * .18)} ${f1(py + pr * .18)} L${f1(px - pr * .8)} ${f1(py)} L${f1(px - pr * .18)} ${f1(py - pr * .18)}Z" fill="#fff3c4"/>`;
    s += `<circle cx="${f1(px + pr * .34)}" cy="${f1(py - pr * .38)}" r="${f1(pr * .36)}" fill="#fffdf6"/>`;
    s += `<circle cx="${f1(px - pr * .34)}" cy="${f1(py + pr * .36)}" r="${f1(pr * .14)}" fill="#fffdf6" opacity=".85"/>`;
    if (close > .01) {
      const ly = cy - ry + 2 * ry * close;
      s += `<path d="M${f1(cx - rx - 3)} ${f1(cy - ry - 3)} H${f1(cx + rx + 3)} V${f1(ly)} Q${f1(cx)} ${f1(ly + ry * .3)} ${f1(cx - rx - 3)} ${f1(ly)} Z" fill="${o.skin || PAL.pip}"/>`;
      s += `<path d="M${f1(cx - rx - 3)} ${f1(ly)} Q${f1(cx)} ${f1(ly + ry * .3)} ${f1(cx + rx + 3)} ${f1(ly)}" fill="none" stroke="${o.lash || dk(o.skin || PAL.pip, .45)}" stroke-width="${f1(Math.max(1.8, sw * .7))}"/>`;
    }
    s += `</g>`;
    return s;
  }
  // a tapered wedge: thick at the inner end, pointed at the outer end; ang like chars.js brow()
  function brow(cx, cy, w, ang, th = 4, col = PAL.ink) {
    const a = ang * Math.PI / 180, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2;
    const nx = -Math.sin(a), ny = Math.cos(a);
    const x0 = cx - dx, y0 = cy - dy, x1 = cx + dx, y1 = cy + dy;
    return `<path d="M${f1(x0 - nx * th * .55)} ${f1(y0 - ny * th * .55)} Q${f1(cx - nx * th * .9)} ${f1(cy - ny * th * .9 - 2.5)} ${f1(x1)} ${f1(y1)} Q${f1(cx + nx * th * .2)} ${f1(cy + ny * th * .2 - 1)} ${f1(x0 + nx * th * .55)} ${f1(y0 + ny * th * .55)}Z" fill="${col}"/>`;
  }
  function blush(x, y, r = 2.4, o = {}) {
    const c = o.col || PAL.coral, op = o.op === undefined ? .85 : o.op;
    return `<g opacity="${f2(op)}" fill="${c}"><circle cx="${f1(x - r * 1.5)}" cy="${f1(y)}" r="${f1(r)}"/><circle cx="${f1(x + r * 1.5)}" cy="${f1(y)}" r="${f1(r)}"/><circle cx="${f1(x)}" cy="${f1(y + r * 1.9)}" r="${f1(r)}"/></g>`;
  }
  function coin(x, y, r = 16, o = {}) {
    const spin = o.spin === undefined ? 1 : Math.abs(Math.cos(o.spin));
    let s = '';
    if (o.glow) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 3.4 * o.glow)}" fill="url(#stGlow)"/>`;
    s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(Math.max(.12, spin))} 1)">`;
    s += `<circle r="${r}" fill="${PAL.goldDk}"/>`;
    s += `<circle cx="${f1(-r * .06)}" cy="${f1(-r * .06)}" r="${f1(r * .9)}" fill="${PAL.gold}"/>`;
    s += lune(-r * .06, -r * .06, r * .9, r * .9, 135, 315, PAL.goldLit);
    s += `<circle cx="${f1(-r * .06)}" cy="${f1(-r * .06)}" r="${f1(r * .62)}" fill="${PAL.gold}"/>`;
    // oak-leaf stamp, split along the midrib
    const lr = r * .44;
    s += `<path d="M0 ${f1(-lr)} C${f1(lr * .7)} ${f1(-lr * .6)} ${f1(lr * .72)} ${f1(lr * .3)} 0 ${f1(lr)}Z" fill="${PAL.goldDk}"/><path d="M0 ${f1(-lr)} C${f1(-lr * .7)} ${f1(-lr * .6)} ${f1(-lr * .72)} ${f1(lr * .3)} 0 ${f1(lr)}Z" fill="${mixC(PAL.goldDk, PAL.gold, .45)}"/>`;
    s += `</g>`;
    return s;
  }

  return { PAL, grain: 'gouache.png', defs, lit, dk, mix: mixC, rgb, hex, eye, brow, blush, coin, lune, luneD, pat, patId, paint, INK };
})();

// ───────── GEO: the folk-modern geometry kit ─────────
const GEO = (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, pat = STYLE.pat, lune = STYLE.lune;
  const rect = (x, y, w, h) => `M${f1(x)} ${f1(y)}H${f1(x + w)}V${f1(y + h)}H${f1(x)}Z`;
  const poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const fillD = (d, c, extra = '') => `<path d="${d}" fill="${c}"${extra ? ' ' + extra : ''}/>`;

  function split(d, clipD, col) {
    const id = uid('stc');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${clipD}" fill="${col}" clip-path="url(#${id})"/>`;
  }
  // building block (y = base line)
  function box(x, y, w, h, o = {}) {
    const col = o.col || PAL.paper2, side = o.side || 0, dir = o.dir || 1, rise = o.rise === undefined ? side * .45 : o.rise;
    let s = '';
    const front = rect(x, y - h, w, h);
    if (side) {
      const sx = dir > 0 ? x + w : x;
      const sideD = poly([[sx, y], [sx, y - h], [sx + side * dir, y - h - rise], [sx + side * dir, y - rise]]);
      s += fillD(sideD, o.sideCol || (dir > 0 ? dk(col, .2) : lit(col, .12)));
      if (o.patSide) s += pat(sideD, o.patSide, o.patInk || 'd', o.patOp);
      if (o.top && rise > 0) s += fillD(poly([[x, y - h], [x + w, y - h], [x + w + (dir > 0 ? side : 0), y - h - rise], [x + (dir < 0 ? -side : 0), y - h - rise]]), o.top);
    }
    s += fillD(front, col);
    if (o.pat) s += pat(front, o.pat, o.patInk || 'd', o.patOp);
    if (o.band) s += fillD(rect(x, y - h, w, o.band), o.bandCol || dk(col, .12));
    if (o.plinth) s += fillD(rect(x, y - o.plinth, w, o.plinth), o.plinthCol || dk(col, .18));
    return s;
  }
  function finial(kind, x, y, s = 1) {
    if (!kind) return '';
    if (kind === 'acorn') return acorn(x, y - 14 * s, .32 * s);
    if (kind === 'ball') return `<path d="M${f1(x - 1.5 * s)} ${f1(y)}V${f1(y - 14 * s)}H${f1(x + 1.5 * s)}V${f1(y)}Z" fill="${PAL.slateDk}"/><circle cx="${f1(x)}" cy="${f1(y - 18 * s)}" r="${f1(6 * s)}" fill="${PAL.ochre}"/>` + lune(x, y - 18 * s, 6 * s, 6 * s, 135, 315, PAL.ochreLit);
    if (kind === 'spire') return fillD(poly([[x - 2 * s, y], [x, y - 34 * s], [x + 2 * s, y]]), PAL.slateDk) + `<circle cx="${f1(x)}" cy="${f1(y - 14 * s)}" r="${f1(3.2 * s)}" fill="${PAL.ochre}"/>`;
    if (kind === 'leaf') return leaf(x, y - 12 * s, .5 * s, -10, PAL.sage);
    return '';
  }
  // roofs over a face [x, x+w], eaves line at y, height h
  function roof(kind, x, y, w, h, o = {}) {
    const col = o.col || PAL.coral, over = o.over === undefined ? w * .06 : o.over;
    const L = x - over, R = x + w + over, cx = x + w / 2;
    const litC = o.lit || lit(col, .1), shC = o.shade || dk(col, .16);
    let s = '';
    const pk = o.pat === undefined ? 'scales' : o.pat;
    if (kind === 'gable' || kind === 'hip' || kind === 'cone') {
      const ap = [cx + (o.lean || 0), y - h];
      const lD = poly([[L, y], ap, [ap[0], y]]), rD = poly([[ap[0], y], ap, [R, y]]);
      if (o.depth) { // the roof running back (oblique), drawn behind the front planes
        const dp = o.depth, rs = o.rise === undefined ? dp * .45 : o.rise;
        const bD = poly([[R, y], ap, [ap[0] + dp, ap[1] - rs], [R + dp, y - rs]]);
        s += fillD(bD, dk(col, .26)) + (pk ? pat(bD, pk, o.patInk || 'd', (o.patOp || .2) * .8) : '');
      }
      s += fillD(lD, litC) + fillD(rD, shC);
      if (pk) { s += pat(lD, pk, o.patInk || 'd', o.patOp) + pat(rD, pk, o.patInk || 'd', o.patOp); }
      if (o.trim !== false && kind === 'gable') s += fillD(poly([[L - 2, y + 1], ap, [R + 2, y + 1], [R - 6, y + 1], [ap[0], y - h + 9], [L + 6, y + 1]]), o.trim || dk(col, .3));
      s += finial(o.finial, ap[0], ap[1], o.fs || w / 120);
    } else if (kind === 'slope') { // a sloping roof plane seen from the front (side-gabled house): a parallelogram band
      const d = poly([[L, y], [L + h * .5, y - h], [R - h * .5, y - h], [R, y]]);
      s += fillD(d, col) + pat(d, pk || 'brick', o.patInk || 'd', o.patOp);
      s += fillD(poly([[L, y], [L + h * .5, y - h], [L + h * .5 + 10, y - h], [L + 10, y]]), litC);
      s += fillD(rect(L - 2, y - 5, R - L + 4, 7), dk(col, .3));
    } else if (kind === 'mansard') {
      const d = poly([[L, y], [L + h * .28, y - h], [R - h * .28, y - h], [R, y]]);
      s += fillD(d, col) + pat(d, pk || 'scales', o.patInk || 'd', o.patOp);
      s += fillD(poly([[R - h * .28, y - h], [R, y], [R - (R - L) * .18, y], [R - h * .28 - (R - L) * .12, y - h]]), shC);
    } else if (kind === 'dome' || kind === 'onion') {
      const r = w / 2 + over * .3;
      let d;
      if (kind === 'dome') d = `M${f1(cx - r)} ${f1(y)}A${f1(r)} ${f1(h)} 0 0 1 ${f1(cx + r)} ${f1(y)}Z`;
      else d = `M${f1(cx - r)} ${f1(y)}C${f1(cx - r * 1.25)} ${f1(y - h * .55)} ${f1(cx - r * .2)} ${f1(y - h * .7)} ${f1(cx)} ${f1(y - h)}C${f1(cx + r * .2)} ${f1(y - h * .7)} ${f1(cx + r * 1.25)} ${f1(y - h * .55)} ${f1(cx + r)} ${f1(y)}Z`;
      s += fillD(d, litC);
      s += split(d, rect(cx, y - h - 2, r * 1.4, h + 4), shC);
      // ribs, converging on the crown
      const nr = o.ribs === undefined ? 6 : o.ribs;
      if (nr) { let rb = ''; for (let i = 1; i < nr; i++) { const u = i / nr * 2 - 1, bx = cx + u * r; rb += `M${f1(bx)} ${f1(y)}Q${f1(cx + u * r * (kind === 'dome' ? .9 : 1.15))} ${f1(y - h * .62)} ${f1(cx)} ${f1(y - h)}`; } s += `<path d="${rb}" stroke="${dk(col, .34)}" stroke-width="${f1(Math.max(1.6, w / 70))}" fill="none" opacity=".55"/>`; }
      if (o.pat) s += pat(d, o.pat, o.patInk || 'd', o.patOp);
      s += fillD(rect(cx - r - 3, y - 4, 2 * r + 6, 7), dk(col, .3));
      s += finial(o.finial, cx, y - h, o.fs || w / 120);
    } else if (kind === 'step') { // stepped (Dutch) gable
      const n = o.steps || 4, sw = (R - L) / (2 * n + 1), sh = h / (n + 1);
      const pts = [[L, y]];
      for (let i = 0; i <= n; i++) { pts.push([L + i * sw, y - (i + 1) * sh]); pts.push([L + (i + 1) * sw, y - (i + 1) * sh]); }
      pts.push([R - n * sw, y - (n + 1) * sh]);
      for (let i = n - 1; i >= 0; i--) { pts.push([R - (i + 1) * sw, y - (i + 1) * sh]); pts.push([R - i * sw, y - (i + 1) * sh]); }
      pts.push([R, y]);
      const d = poly(pts);
      s += fillD(d, litC) + split(d, rect(cx, y - h - 4, R - cx + 4, h + 8), shC);
      if (pk) s += pat(d, pk === 'scales' ? 'brick' : pk, o.patInk || 'd', o.patOp);
      s += finial(o.finial, cx, y - h, o.fs || w / 120);
    } else if (kind === 'saw') { // crenellated / zigzag top
      const n = o.teeth || 6, tw = (R - L) / n;
      let pts = [[L, y]];
      for (let i = 0; i < n; i++) { if (o.zig) { pts.push([L + i * tw, y - h * .35]); pts.push([L + (i + .5) * tw, y - h]); } else { pts.push([L + i * tw, y - h]); pts.push([L + (i + .55) * tw, y - h]); pts.push([L + (i + .55) * tw, y - h * .45]); pts.push([L + (i + 1) * tw, y - h * .45]); } }
      pts.push([R, y - (o.zig ? h * .35 : h)]); pts.push([R, y]);
      s += fillD(poly(pts), col);
    } else if (kind === 'flat') {
      s += fillD(rect(L, y - h, R - L, h), col) + fillD(rect(L, y - h, R - L, Math.max(2, h * .35)), litC);
    }
    return s;
  }
  // windows: grid of small openings; dark tone of the wall, a few warm-lit
  function windows(x, y, cols, rows, w, h, gx, gy, o = {}) {
    const col = o.col || PAL.slateDk, kind = o.kind || 'rect', r = R0(o.seed || 7);
    let s = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const wx = x + i * (w + gx), wy = y + j * (h + gy);
      const c = r() < (o.lit || 0) ? (o.litCol || PAL.honeyLit) : col;
      if (kind === 'arch') s += fillD(`M${f1(wx)} ${f1(wy + h)}V${f1(wy + w / 2)}A${f1(w / 2)} ${f1(w / 2)} 0 0 1 ${f1(wx + w)} ${f1(wy + w / 2)}V${f1(wy + h)}Z`, c);
      else if (kind === 'round') s += `<circle cx="${f1(wx + w / 2)}" cy="${f1(wy + h / 2)}" r="${f1(Math.min(w, h) / 2)}" fill="${c}"/>`;
      else if (kind === 'slit') s += fillD(rect(wx + w * .3, wy, w * .4, h), c);
      else s += fillD(rect(wx, wy, w, h), c);
      if (o.mullion) s += `<path d="M${f1(wx + w / 2)} ${f1(wy + (kind === 'arch' ? w * .2 : 0))}V${f1(wy + h)}" stroke="${o.mullion}" stroke-width="${f1(Math.max(1.5, w * .12))}"/>`;
      if (o.sill) s += fillD(rect(wx - 2, wy + h, w + 4, Math.max(2, h * .1)), o.sill);
    }
    return s;
  }
  function arch(x, y, w, h, col, o = {}) {
    const d = `M${f1(x - w / 2)} ${f1(y)}V${f1(y - h + w / 2)}A${f1(w / 2)} ${f1(w / 2)} 0 0 1 ${f1(x + w / 2)} ${f1(y - h + w / 2)}V${f1(y)}Z`;
    let s = '';
    if (o.frame) s += fillD(`M${f1(x - w / 2 - o.frame)} ${f1(y)}V${f1(y - h + w / 2)}A${f1(w / 2 + o.frame)} ${f1(w / 2 + o.frame)} 0 0 1 ${f1(x + w / 2 + o.frame)} ${f1(y - h + w / 2)}V${f1(y)}Z`, o.frameCol || PAL.paper);
    s += fillD(d, col);
    if (o.door) { s += split(d, rect(x, y - h - 2, w, h + 4), dk(col, .14)); s += pat(d, 'stripes', 'd', .14); s += `<circle cx="${f1(x + w * .22)}" cy="${f1(y - h * .42)}" r="${f1(Math.max(2, w * .05))}" fill="${PAL.ochreLit}"/>`; }
    else if (o.inner !== false) s += split(d, rect(x - w / 2, y - h, w, h * .3 + w * .15), dk(col, .12));
    return s;
  }
  // seeded RNG (sets.js has R(); this file must not depend on load order of sets.js)
  function R0(seed) { let x = Math.max(1, Math.floor(seed * 7919) % 2147483647); return () => (x = (x * 16807) % 2147483647) / 2147483647; }

  // lollipop trees
  function tree(x, y, s = 1, o = {}) {
    const kind = o.kind || 'lolly', col = o.col || PAL.sage, r = R0(o.seed || 3);
    const trunk = o.trunk || PAL.barkDk, lean = o.lean || 0;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)}) rotate(${f2(lean)})">`;
    const blob = (cx, cy, rr, c) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr)}" fill="${c}"/>` + lune(cx, cy, rr, rr, 290, 110, dk(c, .16)) + lune(cx, cy, rr * .9, rr * .9, 170, 250, lit(c, .12));
    const specks = (cx, cy, rr, n) => { let p = ''; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * rr * .78; p += `<circle cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d)}" r="${f1(1.1 + r() * 1.3)}" fill="${i % 3 === 2 ? dk(col, .3) : PAL.milk}" opacity="${i % 3 === 2 ? .5 : .75}"/>`; } return p; };
    if (kind === 'cone') {
      g += `<path d="M-3 0V-40H3V0Z" fill="${trunk}"/>`;
      const d1 = poly([[-30, -26], [0, -150], [0, -26]]), d2 = poly([[0, -26], [0, -150], [30, -26]]);
      g += fillD(d1, lit(col, .08)) + fillD(d2, dk(col, .16)) + pat(d1 + d2, 'chev', 'd', .16);
    } else if (kind === 'oak') { // the Old Oak: one broad crown, split lit/shade across the whole shape, on a stout trunk
      const T = o.trunkCol || PAL.bark;
      const tD = `M-44 0C-40 -10 -30 -16 -28 -40C-26 -90 -30 -140 -46 -200L46 -200C30 -140 26 -90 28 -40C30 -16 40 -10 44 0Z`;
      g += fillD(`M-90 0C-60 -6 -44 -14 -36 -30L-20 -20C-30 -8 -50 0 -90 0ZM92 0C60 -6 44 -14 36 -30L20 -20C30 -8 50 0 92 0Z`, dk(T, .1));
      g += fillD(tD, T) + split(tD, rect(4, -210, 60, 214), dk(T, .24)) + pat(tD, 'stripes', 'd', .12);
      const bl = [[-200, -270, 62], [-112, -250, 72], [0, -246, 76], [114, -250, 72], [204, -272, 62], [-168, -336, 78], [-58, -340, 90], [62, -344, 90], [172, -338, 78], [-104, -414, 80], [10, -424, 92], [120, -412, 78], [-28, -486, 68], [64, -478, 60]];
      const crownD = bl.map(([cx, cy, rr]) => `M${f1(cx - rr)} ${f1(cy)}a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(2 * rr)} 0a${f1(rr)} ${f1(rr)} 0 1 0 ${f1(-2 * rr)} 0`).join('');
      g += fillD(crownD, col);
      g += split(crownD, 'M30 -580L330 -580L330 -120L-40 -120Z', dk(col, .17));
      g += split(crownD, 'M-330 -580L-10 -580L-130 -330L-330 -250Z', lit(col, .1));
      g += pat(crownD, 'scales', 'd', .07);
      // branches showing in the lower crown
      for (let i = 0; i < 22; i++) { const [cx, cy, rr] = bl[i % bl.length]; const a = r() * 6.283, d = Math.sqrt(r()) * rr * .7; g += `<circle cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d)}" r="${f1(2 + r() * 2)}" fill="${PAL.milk}" opacity=".6"/>`; }
      if (o.acorns) for (let i = 0; i < 7; i++) { const [cx, cy, rr] = bl[i]; g += acorn(cx + rr * .3, cy + rr * .45, .22); }
    } else {
      const crowns = kind === 'pair' ? [[-22, -118, 34], [20, -150, 40]] : kind === 'cluster' ? [[-30, -108, 32], [26, -112, 34], [0, -146, 40]] : [[0, -126, 44]];
      // thin dark trunk with a side branch to each crown (the branches run on into the crowns, as in the references)
      let br = `M0 0V${f1(-70)}`;
      crowns.forEach(([cx, cy]) => br += `M0 ${f1(-40 - r() * 20)}Q${f1(cx * .4)} ${f1(cy * .6)} ${f1(cx)} ${f1(cy + 10)}`);
      g += `<path d="${br}" stroke="${trunk}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      crowns.forEach(([cx, cy, rr]) => g += blob(cx, cy, rr, col) + specks(cx, cy, rr, 3 + Math.floor(rr / 16)));
      let tw = '';
      crowns.forEach(([cx, cy, rr]) => tw += `M${f1(cx * .6)} ${f1(cy + rr * .9)}Q${f1(cx)} ${f1(cy + rr * .3)} ${f1(cx + rr * .35)} ${f1(cy - rr * .1)}`);
      g += `<path d="${tw}" stroke="${dk(col, .42)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".75"/>`;
    }
    g += `</g>`;
    return o.fuzz ? STYLE.paint(g, 'tree') : g;
  }
  // oak leaf: lobed outline, split along the midrib (lit left / shade right)
  const OAK_HALF = 'M0 -40C6 -38 9 -33 7 -28C13 -30 17 -25 13 -19C19 -19 22 -13 17 -8C22 -6 22 1 15 3C19 8 15 14 8 12C8 18 4 22 0 24Z';
  function leaf(x, y, s = 1, rot = 0, col = PAL.sage, o = {}) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"><path d="${OAK_HALF}" fill="${dk(col, .18)}"/><path d="${OAK_HALF}" transform="scale(-1 1)" fill="${o.lit || lit(col, .06)}"/><path d="M0 24V34" stroke="${dk(col, .35)}" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  function acorn(x, y, s = 1, o = {}) {
    const b = o.col || PAL.ochre, c = o.cap || PAL.woodDk;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">` +
      `<path d="M-30 -30C-30 10 -12 38 0 46C12 38 30 10 30 -30Z" fill="${dk(b, .14)}"/><path d="M-30 -30C-30 10 -12 38 0 46V-30Z" fill="${lit(b, .06)}"/>` +
      `<path d="M-38 -26C-40 -58 40 -58 38 -26Z" fill="${c}"/><path d="M-38 -26C-40 -58 0 -60 0 -52V-26Z" fill="${lit(c, .12)}"/>` +
      `<path d="M-38 -26C-40 -58 40 -58 38 -26Z" fill="url(#${STYLE.patId('lattice', 'l')})" opacity=".35"/>` +
      `<path d="M-2 -54Q2 -70 12 -72L14 -66Q6 -64 4 -54Z" fill="${c}"/></g>`;
  }
  const seedDot = (x, y, r = 3, col = PAL.ochre) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}"/>` + lune(x, y, r, r, 330, 150, dk(col, .2));

  // spiral-curl flame (hearths, lamps, candles); o.t animates
  function flame(x, y, s = 1, o = {}) {
    const t = o.t || 0, cols = o.cols || [PAL.verm, PAL.coral, PAL.ochreLit];
    const k = Math.sin(t * 7) * .08, k2 = Math.sin(t * 5.3 + 1) * .1;
    const curl = (sc, c, ph) => `<path transform="scale(${f2(sc)})" d="M0 0C-34 -6 -40 -40 -20 -62C-14 -70 -12 -82 -18 -92C${f1(4 + ph * 20)} -86 ${f1(14 + ph * 10)} -66 8 -50C20 -58 24 -74 ${f1(20 + ph * 16)} -86C${f1(44 + ph * 10)} -64 42 -10 0 0Z" fill="${c}"/>`;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    g += curl(1, cols[0], k) + curl(.72, cols[1], k2) + curl(.42, cols[2], k);
    g += `<path d="M-12 -40c-6 -10 0 -18 8 -16c-4 4 -4 8 0 10c-3 3 -6 5 -8 6z" fill="${dk(cols[0], .25)}" opacity=".7"/>`;
    return g + `</g>`;
  }
  // the Little Oak meander: a key band with an acorn knot every `every` keys
  function meander(x, y, w, h, o = {}) {
    const col = o.col || PAL.ochreDk, bg = o.bg === undefined ? PAL.paper : o.bg, edge = o.edge || col;
    const u = h * .9, n = Math.floor(w / u), every = o.every || 7, pad = (w - n * u) / 2;
    let s = '';
    if (bg !== 'none') s += fillD(rect(x, y, w, h), bg);
    const th = Math.max(1.6, h * .085);
    s += fillD(rect(x, y, w, th), edge) + fillD(rect(x, y + h - th, w, th), edge);
    let d = '';
    const top = y + h * .2, bot = y + h * .8, hh = bot - top;
    for (let i = 0; i < n; i++) {
      const x0 = x + pad + i * u;
      if (i % every === Math.floor(every / 2)) continue;
      // one key: an inward square spiral
      d += `M${f1(x0)} ${f1(bot)}V${f1(top)}H${f1(x0 + u * .8)}V${f1(top + hh * .72)}H${f1(x0 + u * .3)}V${f1(top + hh * .36)}H${f1(x0 + u * .55)}`;
    }
    s += `<path d="${d}" stroke="${col}" stroke-width="${f1(th * 1.1)}" fill="none" stroke-linecap="square" stroke-linejoin="miter"/>`;
    for (let i = 0; i < n; i++) if (i % every === Math.floor(every / 2)) { const ax = x + pad + i * u + u * .4; s += `<circle cx="${f1(ax)}" cy="${f1(y + h / 2)}" r="${f1(h * .36)}" fill="${o.knotBg || lit(col, .55)}"/>` + acorn(ax, y + h / 2 + h * .06, h / 125, { col: o.acornCol || PAL.ochre, cap: o.capCol || PAL.woodDk }); }
    return s;
  }
  // two-tone bunting
  function bunting(x1, y1, x2, y2, sag, n, cols, t = 0, o = {}) {
    let s = `<path d="M${f1(x1)} ${f1(y1)} Q${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2 + sag)} ${f1(x2)} ${f1(y2)}" stroke="${o.cord || PAL.inkSoft}" stroke-width="${o.cordW || 2.5}" fill="none"/>`;
    const fw = o.w || 15, fh = o.h || 34;
    for (let i = 1; i < n; i++) {
      const u = i / n, x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * (x1 + x2) / 2 + u * u * x2, y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * ((y1 + y2) / 2 + sag) + u * u * y2;
      const sw = Math.sin(t * 2.2 + i * .9) * 6;
      const c = cols[i % cols.length];
      s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(sw)})"><path d="M${-fw} 0L0 0L0 ${fh}Z" fill="${lit(c, .06)}"/><path d="M0 0L${fw} 0L0 ${fh}Z" fill="${dk(c, .16)}"/>`;
      const m = i % 3;
      if (m === 0) s += `<circle cx="0" cy="${f1(fh * .3)}" r="${f1(fw * .22)}" fill="${PAL.milk}" opacity=".8"/>`;
      else if (m === 1) s += `<path d="M${f1(-fw * .62)} ${f1(fh * .14)}H${f1(fw * .62)}" stroke="${PAL.milk}" stroke-width="2.4" opacity=".7"/>`;
      s += `</g>`;
    }
    return s;
  }
  function sun(x, y, r, o = {}) {
    const col = o.col || PAL.honeyLit;
    let s = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2.6)}" fill="url(#stGlow)" opacity=".75"/>`;
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .1, r1 = r * 1.32, r2 = r * (i % 2 ? 1.62 : 1.82), w = .085; s += fillD(poly([[x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1], [x + Math.cos(a) * r2, y + Math.sin(a) * r2], [x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1]]), i % 2 ? lit(col, .3) : col); }
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 1.18)}" fill="${lit(col, .45)}"/>`;
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}"/>` + lune(x, y, r, r, 300, 120, dk(col, .06));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += `<circle cx="${f1(x + Math.cos(a) * r * .72)}" cy="${f1(y + Math.sin(a) * r * .72)}" r="${f1(r * .055)}" fill="${lit(col, .6)}"/>`; }
    return s;
  }
  function cloud(x, y, s = 1, o = {}) {
    const col = o.col || PAL.milk, sh = o.shade || '#e8e0cb';
    // bumps along a flat base: [dx, r]; the base is a flat line at y=0
    const bumps = o.bumps || [[-110, 26], [-70, 40], [-20, 52], [36, 44], [82, 30], [116, 18]];
    const x0 = bumps[0][0] - bumps[0][1], x1 = bumps[bumps.length - 1][0] + bumps[bumps.length - 1][1];
    let d = `M${x0} 0`;
    bumps.forEach(([bx, r]) => { d += `L${bx - r} 0A${r} ${r} 0 0 1 ${bx + r} 0`; });
    d += `L${x1} 0Z`;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})"${o.op ? ` opacity="${o.op}"` : ''}>`;
    g += `<path d="${d}" fill="${col}"/>`;
    g += split(d, `M${x0 - 5} -14H${x1 + 5}V4H${x0 - 5}Z`, sh);
    g += split(d, `M${x0 - 5} -30H${x1 + 5}V-24H${x0 - 5}Z`, lit(sh, .45));
    g += fillD(`M${x0 - 12} 0H${x1 + 12}V5H${x0 - 12}Z`, dk(sh, .06));
    return g + `</g>`;
  }
  function tuft(x, y, s = 1, o = {}) {
    const col = o.col || PAL.sage, r = R0(o.seed || 1), n = o.n || 5;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1) - .5, h = 26 + r() * 16 - Math.abs(u) * 14, lean = u * 22 + (r() - .5) * 8, w = 6 + r() * 2;
      const bx = u * 18, tx = bx + lean, ty = -h;
      g += fillD(poly([[bx - w, 0], [tx, ty], [bx, 0]]), i % 2 ? lit(col, .1) : col) + fillD(poly([[bx, 0], [tx, ty], [bx + w, 0]]), dk(col, .2));
    }
    return g + `</g>`;
  }
  function flower(x, y, r, col, o = {}) {
    let p = '';
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.571, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; p += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r * .72)}" fill="${col}"/>` + lune(px, py, r * .72, r * .72, 320, 140, dk(col, .14)); }
    return p + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .5)}" fill="${o.center || PAL.ochre}"/>`;
  }
  return { rect, poly, fill: fillD, split, box, roof, windows, arch, tree, leaf, acorn, seedDot, flame, meander, bunting, sun, cloud, tuft, flower, finial, R: R0, OAK_HALF };
})();

if (STYLE_V2) EXTRA_DEFS.push(STYLE.defs);
