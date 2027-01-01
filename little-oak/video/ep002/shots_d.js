// EP002 shot list, part D: ACT TWO (Felix's Fabulous Fox Bucks: b00-b35) and THE OWL'S DEEP DIVE (the three jobs of
// money, the story of money, the salt-salary myth and the money cowrie: o00-o18).
// Pacing follows the series standard: calm cameras that drift and ease, shots of 4-8 s, the bill chaos and the coin's
// journey cut a little quicker (never under ~2 s). Warm, medium-saturation colour; no flashes (the press burst is a
// puff, a shake and a fountain of paper). Text sits on cream with dark ink.
(function () {
  'use strict';

  // ═════════════ shared bits for this part ═════════════
  // Style 2 ("folk-modern", the default): flat planes, no outlines, the STYLE palette. Every style-2 change below sits
  // behind V2, so style 1 draws exactly as before. STYLE exists only in style 2 pages' scripts, so it is read lazily.
  const V2 = STYLE_V2, PAL2 = V2 ? STYLE.PAL : null;
  const CREAM = V2 ? PAL2.milk : '#fff7e2', INK = V2 ? PAL2.ink : '#3b2719', BROWN = V2 ? '#4e2f22' : '#6b3f12', TEAL = V2 ? '#38636b' : '#2f6b8f', TERRA = V2 ? PAL2.vermDk : '#a8482a', SAGE = V2 ? PAL2.mossDk : '#4f7a3a';
  // outline of a filled shape (none in style 2), colour of an open ink line, flat shadow colour, glows
  const ol = w => V2 ? '' : `stroke="${OUT}" stroke-width="${w}"`;
  const LN = V2 ? '#5a3420' : OUT, SHD = V2 ? '#3a2117' : OUT, HALO = V2 ? 'stGlow' : 'gHalo', GLW = V2 ? 'stGlow' : 'gGlow';
  const GOLDF = V2 ? PAL2.ochre : 'url(#gGold)', FSH = V2 ? '' : ' filter="url(#fShadow)"';
  // style-1 colours of this part's own drawing, mapped to the style-2 palette
  const MAP2 = V2 ? {
    '#fbf1d6': PAL2.milk, '#fff4dc': PAL2.milk, '#f4ecd6': PAL2.milk, '#fbfbf6': PAL2.milk, '#fffaf0': PAL2.paper, '#fff6dc': PAL2.paper2,
    '#f4e6c4': PAL2.paper2, '#e7dcc0': PAL2.paper2, '#d9c49a': PAL2.paper3, '#e6cf9e': PAL2.ochreLit, '#c9a46a': PAL2.ochre, '#c9961e': PAL2.ochreDk,
    '#b8863a': PAL2.ochreDk, '#c9953e': PAL2.ochreDk, '#d9a54a': PAL2.ochre, '#f0cc7a': PAL2.honeyLit, '#f4dc8a': PAL2.honeyLit, '#ffe9a0': PAL2.honeyLit,
    '#e8c878': PAL2.ochreLit, '#e0b858': PAL2.ochreLit, '#f2d48a': PAL2.honeyLit, '#e8b84a': PAL2.ochre, '#ffc83a': PAL2.honey, '#f2a83a': PAL2.ochre,
    '#e3efcf': PAL2.sageLit, '#dbe8cc': PAL2.sageLit, '#e8f0d8': STYLE.mix(PAL2.sageLit, PAL2.milk, .45), '#f3d6c8': PAL2.roseLit,
    '#dcefee': STYLE.mix(PAL2.sky, PAL2.milk, .35), '#9cc7c4': PAL2.tealLit, '#7fb3b0': PAL2.tealLit, '#e8f1f4': STYLE.mix(PAL2.sky, PAL2.milk, .5),
    '#b8582e': PAL2.coralDk, '#8e3e1e': PAL2.vermDk, '#c8955a': PAL2.wood, '#7a3d22': PAL2.bark, '#6a93b8': PAL2.slateLit, '#7fa6c6': STYLE.lit(PAL2.slateLit, .18),
    '#6a5a3a': PAL2.bark, '#8a7a5a': PAL2.greyD, '#9a8a66': PAL2.grey, '#b89a70': PAL2.paper3, '#a87048': PAL2.woodLit, '#5f9a3c': PAL2.moss, '#7ab85a': PAL2.sage,
    '#c99a3a': PAL2.ochreDk, '#e0a830': PAL2.ochre, '#d9a53a': PAL2.ochre, '#2f6b8f': '#38636b', '#a8482a': PAL2.vermDk, '#4f7a3a': PAL2.mossDk,
  } : null;
  const K2 = h => V2 ? (MAP2[h] || h) : h;
  const ramp = (t, a, d = .5, e = Ease.io) => prog(t, a, a + d, e);
  const scr = (c, x, y) => [960 + (x - c[0]) * c[2], 540 + (y - c[1]) * c[2]];
  const arcPt = (p, a, b, h) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p) - h * 4 * p * (1 - p)];
  const addv = (a, b) => [a[0] + b[0], a[1] + b[1]];
  // cream pill with dark lettering, sized to its words
  function pill(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900, op = o.op === undefined ? 1 : o.op;
    if (op <= 0) return '';
    const fs = o.max ? fitSize(text, o.max, size, font, wt, o.ls || 0, o.italic) : size;
    const w = textW(text, fs, font, wt, o.ls || 0, o.italic) + (o.pad || 60), h = fs * 1.6;
    const k = o.k === undefined ? 1 : o.k;
    if (V2) return `<g opacity="${f2(op)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)}) rotate(${o.rot || 0})">${capsule(w, h, o.bg)}${txt(0, fs * .34, text, { size: fs, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
    return `<g opacity="${f2(op)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)}) rotate(${o.rot || 0})"><rect x="${f1(-w / 2 + 5)}" y="${f1(-h / 2 + 7)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${SHD}" opacity=".25"/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${o.bg || CREAM}" ${ol('5')}/>${txt(0, fs * .34, text, { size: fs, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // style 2: a capsule (or rounded box) of w x h centred on 0,0: flat offset shadow, teal band with a lit top hairline, cream face, ochre rule
  function capsule(w, h, bg, r) {
    const R = r === undefined ? h / 2 : r, b = 5, F = PAL2.tealDk;
    return `<rect x="${f1(-w / 2 + 6)}" y="${f1(-h / 2 + 8)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(R)}" fill="${SHD}" opacity=".22"/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(R)}" fill="${F}"/><rect x="${f1(-w / 2 + R * .6)}" y="${f1(-h / 2)}" width="${f1(Math.max(0, w - R * 1.2))}" height="2.5" fill="${STYLE.lit(F, .2)}"/><rect x="${f1(-w / 2 + b)}" y="${f1(-h / 2 + b)}" width="${f1(w - 2 * b)}" height="${f1(h - 2 * b)}" rx="${f1(Math.max(2, R - b))}" fill="${bg || PAL2.milk}"/><rect x="${f1(-w / 2 + b + 4)}" y="${f1(-h / 2 + b + 4)}" width="${f1(w - 2 * b - 8)}" height="${f1(h - 2 * b - 8)}" rx="${f1(Math.max(2, R - b - 4))}" fill="none" stroke="${PAL2.ochreLit}" stroke-width="2"/>`;
  }
  // style 2: a scalloped thought cloud of about rx x ry centred on 0,0, with its trail of small puffs ([x, y, r] each):
  // a flat offset shadow, a paper2 shade plane on the lower right and a milk face lit from the upper left
  function cloud2(rx, ry, puffs = []) {
    const B = [[-.72, -.42, .36], [-.26, -.7, .4], [.26, -.7, .4], [.72, -.42, .36], [.8, .3, .32], [.3, .66, .36], [-.3, .66, .36], [-.8, .3, .32]];
    const body = (dx, dy, k, a) => `<g transform="translate(${dx} ${dy}) scale(${k})" ${a}><ellipse rx="${f1(rx * .86)}" ry="${f1(ry * .74)}"/>${B.map(([x, y, r]) => `<circle cx="${f1(x * rx)}" cy="${f1(y * ry)}" r="${f1(r * ry)}"/>`).join('')}</g>`;
    const puff = (x, y, r, dx, dy, k, a) => `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${f1(r * k)}" ${a}/>`;
    const sh = `fill="${SHD}" opacity=".2"`, dk = `fill="${PAL2.paper2}"`, lt = `fill="${PAL2.milk}"`;
    return puffs.map(([x, y, r]) => puff(x, y, r, 4, 6, 1, sh) + puff(x, y, r, 0, 0, 1, dk) + puff(x, y, r, -1.5, -2, .8, lt)).join('') + body(7, 9, 1, sh) + body(0, 0, 1, dk) + body(-4, -5, .95, lt);
  }
  // round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    if (V2) return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}><circle cx="5" cy="7" r="${r}" fill="${SHD}" opacity=".22"/><circle r="${r}" fill="${PAL2.tealDk}"/>${STYLE.lune(0, 0, r, r, 200, 340, STYLE.lit(PAL2.tealDk, .15))}<circle r="${r - 6}" fill="${o.bg ? K2(o.bg) : PAL2.milk}"/><circle r="${r - 11}" fill="none" stroke="${PAL2.ochreLit}" stroke-width="2.5"/>${inner}</g>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}><circle cy="6" r="${r}" fill="${SHD}" opacity=".22"/><circle r="${r}" fill="${o.bg || CREAM}" ${ol('5')}/><circle r="${r - 9}" fill="none" stroke="${K2('#e6cf9e')}" stroke-width="3"/>${inner}</g>`;
  }
  // gold-rimmed medallion whose contents are clipped to the circle (the animal characters' faces)
  function medal(x, y, r, inner, p = 1, o = {}) {
    if (p <= 0) return '';
    const id = uid('md');
    if (V2) return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"><circle cx="5" cy="8" r="${r + 8}" fill="${SHD}" opacity=".22"/><circle r="${r + 8}" fill="${PAL2.ochre}"/>${STYLE.lune(0, 0, r + 8, r + 8, 330, 150, PAL2.ochreDk)}${STYLE.lune(0, 0, r + 8, r + 8, 170, 290, PAL2.ochreLit)}<clipPath id="${id}"><circle r="${r}"/></clipPath><circle r="${r}" fill="${o.bg ? K2(o.bg) : PAL2.paper2}"/><g clip-path="url(#${id})">${inner}</g></g>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"><circle cy="7" r="${r + 8}" fill="${SHD}" opacity=".22"/><circle r="${r + 8}" fill="${GOLDF}" ${ol('5')}/><clipPath id="${id}"><circle r="${r}"/></clipPath><circle r="${r}" fill="${o.bg || '#f4e6c4'}"/><g clip-path="url(#${id})">${inner}</g><circle r="${r}" fill="none" stroke="${K2('#c9961e')}" stroke-width="4"/></g>`;
  }
  // a rig's face centred at 0,0 (for medallions): name, rig options, head point at s=1, scale
  function face(name, t, o, hx, hy, s) { return CH[name](Object.assign({ t, blink: blinkOf((KEY[name] || name).toUpperCase(), t) }, o, { x: -hx * s, y: -hy * s, s })); }
  // soft terracotta "NO" stamp that slams down with p
  function noStamp(x, y, p, o = {}) {
    if (p <= 0) return '';
    const k = lerp(1.7, 1, Ease.out(clamp(p))), op = clamp(p * 3), r = o.r || 62;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${o.rot || -14}) scale(${f2(k)})" opacity="${f2(op * .92)}"><circle r="${r}" fill="${CREAM}" fill-opacity=".55" stroke="${TERRA}" stroke-width="9"/><circle r="${r - 12}" fill="none" stroke="${TERRA}" stroke-width="3"/>${txt(0, r * .3, o.text || 'NO', { size: r * .82, font: 'Fraunces', weight: 900, fill: TERRA, stroke: false, max: r * 1.5 })}</g>`;
  }
  // a soft X drawn over something (two rounded strokes)
  function softX(x, y, r, p) {
    if (p <= 0) return '';
    const a = clamp(p * 2), b = clamp(p * 2 - 1);
    return `<g transform="translate(${f1(x)} ${f1(y)})" opacity=".9"><path d="M${-r} ${-r} L${f1(-r + 2 * r * a)} ${f1(-r + 2 * r * a)}" stroke="${CREAM}" stroke-width="22"/><path d="M${-r} ${-r} L${f1(-r + 2 * r * a)} ${f1(-r + 2 * r * a)}" stroke="${TERRA}" stroke-width="12"/>${b > 0 ? `<path d="M${r} ${-r} L${f1(r - 2 * r * b)} ${f1(-r + 2 * r * b)}" stroke="${CREAM}" stroke-width="22"/><path d="M${r} ${-r} L${f1(r - 2 * r * b)} ${f1(-r + 2 * r * b)}" stroke="${TERRA}" stroke-width="12"/>` : ''}</g>`;
  }
  const check = (x, y, s = 1, p = 1) => p <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s * popScale(Math.min(1, p)))})"><circle r="26" fill="${K2('#e3efcf')}" ${ol('4')}/><path d="M-12 1 L-3 10 L13 -9" stroke="${SAGE}" stroke-width="7" fill="none"/></g>`;
  // generic dashed curved arrow with a head (p 0..1 draws it)
  function curveArrow(a, b, bow, p, col = '#b8863a', w = 6) {
    if (p <= 0) return '';
    const n = 18, k = Math.max(2, Math.round(n * clamp(p))); let d;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / L * bow, cy = my + dx / L * bow;
    const pt = u => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * cx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * cy + u * u * b[1]];
    const pts = []; for (let i = 0; i <= k; i++) pts.push(pt(clamp(p) * i / k));
    d = 'M' + pts.map(q => `${f1(q[0])} ${f1(q[1])}`).join(' L');
    let s = `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-dasharray="${w * 2.2} ${w * 1.6}"/>`;
    const e = pts[pts.length - 1], e0 = pts[pts.length - 2], ang = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
    s += `<path transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f2(ang * 180 / Math.PI)})" d="M6 0 L-14 -11 L-14 11Z" fill="${col}"/>`;
    return s;
  }
  // Sammy's coin pouch on its strap (drawn over the rig; wings reaching in tuck behind its flap)
  function sammyPouch(x, y, s, f = 1, o = {}) {
    const px = x + f * 20 * s, py = y - 22 * s;
    let g = `<path d="M${f1(x - f * 16 * s)} ${f1(y - 84 * s)} Q${f1(x + f * 6 * s)} ${f1(y - 60 * s)} ${f1(px)} ${f1(py - 14 * s)}" stroke="${K2('#7a3d22')}" stroke-width="${f1(4 * s)}" fill="none"/>`;
    g += pouch(px, py, .62 * s, '#c7a46a', f * 8);
    if (o.coin) g += coin(px + f * 2 * s, py - 18 * s - o.coin * 16 * s, 11 * s, { glow: o.coin * .7 });
    return g;
  }
  // a stylised (fictional) banknote for the Oaks question
  function banknote(x, y, s, rot = 0) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${f2(s)})"><rect x="-150" y="-70" width="300" height="140" rx="10" fill="${K2('#e7dcc0')}" ${ol('5')}/><rect x="-136" y="-56" width="272" height="112" rx="6" fill="none" stroke="${K2('#8a7a5a')}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    g += `<ellipse cx="-58" cy="0" rx="40" ry="44" fill="${K2('#f4ecd6')}" stroke="${K2('#6a5a3a')}" stroke-width="3"/>${txt(-58, 20, '?', { size: 60, fill: '#6a5a3a', stroke: false })}`;
    g += `<path d="M10 -26 H120 M10 -8 H104 M10 10 H116" stroke="${K2('#9a8a66')}" stroke-width="5"/><circle cx="108" cy="38" r="16" fill="none" stroke="${K2('#6a5a3a')}" stroke-width="3"/>`;
    return g + `</g>`;
  }

  // ═════════════ ACT TWO: FELIX'S FAST DEALS (the square) ═════════════
  // The giant "PRICE ???" tag from Act One is gone (plate deals_mid_notag): Felix's new press stands there instead.
  const DL = { g: 960, px: 1700, ps: .85, sx: 930, ss: 1.1, fs: 1.05 };
  const WHEEL = [DL.px - 150 * DL.ps, DL.g - 160 * DL.ps];          // crank wheel centre of the press
  const FCX = WHEEL[0] - 88 * DL.fs;                                   // Felix's x when his paw circles the wheel
  function dealsScene(t, c, inner, o = {}) {
    return world(c, [[.4, P('deals_back')], [1, P('deals_mid_notag') + SETS.dealsLive(t) + inner], [1.2, P('deals_front') + (o.front || '')]]);
  }
  const pressAt = (t, state, o = {}) => PROP.press(DL.px, DL.g, DL.ps, Object.assign({ cart: false, t, state }, o));
  const runAng = t => t * 280;                                         // crank angle (deg) while running
  function felixCranking(t, ang, o = {}) {
    return A('felix', t, Object.assign({ x: FCX, y: DL.g, s: DL.fs, f: 1, pose: 'crank', crankA: ang * Math.PI / 180, crankArm: false, mood: 'happy' }, o));
  }
  // a fan of Fox Bucks held at world point (hx,hy)
  function billFan(hx, hy, n, s, spread, t, o = {}) {
    let g = '';
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * spread + (o.rot || 0) + Math.sin(t * 3 + i) * 1.5; g += PROP.bill(hx + Math.sin(a * Math.PI / 180) * 30 * s, hy - Math.cos(a * Math.PI / 180) * 30 * s, s, a - 90 + (o.base || 90), { curl: Math.sin(t * 2 + i) * .3 }); }
    return g;
  }
  // loose Fox Bucks drifting down through the world (deterministic)
  function driftBills(t, t0, n, seed, x0, x1, yTop, yBot, s = .5) {
    if (t < t0) return '';
    const r = R(seed * 97 + 3); let g = '';
    for (let i = 0; i < n; i++) {
      const bx = x0 + r() * (x1 - x0), v = 70 + r() * 80, ph = r() * 6.28, sp = r() * 40 + 20, off = r() * (yBot - yTop);
      const y = yTop + ((off + (t - t0) * v) % (yBot - yTop));
      const x = bx + Math.sin((t - t0) * 1.6 + ph) * sp;
      g += PROP.bill(x, y, s * (.8 + r() * .5), Math.sin((t - t0) * 2.2 + ph) * 30 + r() * 40, { flip: Math.cos((t - t0) * 3 + ph), curl: Math.sin((t - t0) * 4 + ph) * .5 });
    }
    return g;
  }
  // bills that already landed on the cobbles
  function groundBills(n, seed, x0, x1, y) {
    const r = R(seed * 131 + 11); let g = '';
    for (let i = 0; i < n; i++) g += PROP.bill(x0 + r() * (x1 - x0), y - 4 - r() * 14, .42 + r() * .12, (r() - .5) * 70, { flip: r() < .3 ? -1 : .35 });
    return g;
  }
  // Sammy in the square
  function sammyDeals(t, o = {}) {
    const x = o.x || DL.sx, y = o.y || DL.g, s = o.s || DL.ss, f = o.f || 1;
    let g = A('sammy', t, Object.assign({ x, y, s, f, pose: 'stand', mood: 'happy', look: [f > 0 ? .8 : .8, -.15] }, o.rig || {}));
    if (o.pouch !== false) g += sammyPouch(x, y, s, f, { coin: o.coin || 0 });
    return g;
  }
  // six trait icons in a ring (screen space) around (cx,cy); p staggered pops from times[]
  function traitRing(t, cx, cy, rad, s, times, o = {}) {
    let g = '';
    PROP.TRAITS.forEach((nm, i) => {
      const p = pop(t, times[i], .45); if (p <= 0) return;
      const a = -Math.PI / 2 + i * Math.PI / 3 + (o.spin || 0) * t;
      const hl = o.hl === nm;
      g += PROP.trait(nm, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * (o.squash || .82), s * (hl ? 1.25 : 1), { pop: p, t, glow: hl ? .8 : 0 });
    });
    return g;
  }
  // verdict card: a trait icon with its label and a NO stamp
  function traitVerdict(x, y, nm, label, p, st, o = {}) {
    if (p <= 0) return '';
    // style 2: the label is plain brown lettering on the card (the trait prop's own label is a white sticker word)
    let inner = V2 ? PROP.trait(nm, 0, -40, 1.05, { t: o.t || 0 }) + txt(0, 86, label, { size: 38, font: 'Nunito', weight: 900, fill: BROWN, stroke: false, max: 240 }) : PROP.trait(nm, 0, -40, 1.05, { label, t: o.t || 0 });
    return FX.parch(x, y, 330, 380, inner, p) + noStamp(x + 92, y - 116, st);
  }

  trans(S('b00'), 'leaf', 1.2, { seed: 6 });
  // b00-b01a: the square; Felix's new press clatters away, Sammy hops in; "Step right up!"
  cut(S('b00'), t => {
    const c = camKF(t, [[S('b00'), [1240, 640, .9]], [S('b01') + 3.6, [1280, 690, 1.06]]], Ease.sine);
    const turn = S('b01') - .25, cranking = t < turn;
    let inner = groundBills(7, 1, 1500, 2300, DL.g);
    inner += pressAt(t, 'run', { crank: cranking ? runAng(t) : runAng(turn) });
    // Sammy hops in from the left, stops to look
    const hp = clamp((t - S('b00') - .3) / 2.4), hx = lerp(380, DL.sx, Ease.out(hp)), hop = hp < 1 ? Math.abs(Math.sin(hp * Math.PI * 5)) * 26 * (1 - hp) : 0;
    inner += sammyDeals(t, { x: hx, y: DL.g - hop, rig: { mood: hp < 1 ? 'happy' : 'wonder', look: [.9, -.25] } });
    if (cranking) inner += felixCranking(t, runAng(t), { mood: 'happy', look: [.4, -.2] });
    else {
      const k = ramp(t, turn, .5, Ease.out);
      const heavy = between(t, W('b01', 'heavy') - .1, W('b01', 'when') - .1), tease = between(t, W('b01', 'when') - .1, W('b01', 'felix') - .3);
      inner += A('felix', t, { x: lerp(FCX, 1390, k), y: DL.g, s: DL.fs, f: -1, pose: heavy ? 'shrug' : tease ? 'lean' : 'present', mood: heavy ? 'smug' : 'sly', look: [.8, -.1], tilt: heavy ? -6 : 0 });
      if (heavy) inner += `<g opacity="${f2(ramp(t, W('b01', 'heavy') - .1, .3))}">${pill(1390, 560, 'heavy, boring coins...', { size: 34, font: 'Caveat', weight: 700, col: BROWN })}</g>`;
    }
    return { svg: dealsScene(t, c, inner) + FX.segCard('Act Two', "Felix's Fabulous Fox Bucks", prog(t, S('b00') - .1, En('b00') + .9, Ease.lin)) };
  });
  // b01b: "FELIX'S FABULOUS FOX BUCKS! Each one worth a HUNDRED coins!"
  cut(W('b01', 'felix') - .35, t => {
    const t0 = W('b01', 'felix') - .35;
    const c = camKF(t, [[t0, [1330, 720, 1.42]], [S('b02'), [1350, 700, 1.55]]], Ease.sine);
    const fx = 1390, up = ramp(t, t0 + .1, .45, Ease.back);
    let inner = pressAt(t, 'run', { crank: runAng(W('b01', 'felix') - .6) }) + groundBills(5, 2, 1500, 2200, DL.g);
    inner += sammyDeals(t, { rig: { mood: 'wonder', sparkle: true, look: [1, -.4] } });
    inner += A('felix', t, { x: fx, y: DL.g, s: DL.fs, f: -1, pose: 'present', mood: 'happy', look: [.6, -.2], toothGlint: env(t, t0 + .5, t0 + 1.3, .15, .4) });
    // the fan of bills in his raised paw (paw at local (104,-170))
    const hx = fx - 104 * DL.fs, hy = DL.g - 170 * DL.fs;
    inner += billFan(hx, hy - 10, 5, .55 * (.6 + .4 * up), 16, t);
    inner += FX.sparkles(t, hx, hy - 40, 90, 7, 4);
    let ui = '';
    const each = ramp(t, W('b01', 'each') - .15, .45, Ease.lin);
    if (each > 0) {
      ui += `<g transform="translate(560 300) scale(${f2(popScale(each))}) rotate(-4)">${PROP.bill(0, 0, 2.3, -6)}</g>`;
      ui += pill(560, 470, '= 100 coins!*', { size: 52, k: popScale(each) });
      ui += `<g opacity="${f2(ramp(t, W('b01', 'coins') + .1, .4))}">${V2 ? pill(560, 562, '*according to Felix', { size: 30, font: 'Nunito', weight: 800, col: INK, pad: 40 }) : txt(560, 560, '*according to Felix', { size: 30, font: 'Nunito', weight: 800, fill: CREAM, sw: 7 })}</g>`;
    }
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b02-b03: "A HUNDRED?!" / "I'll trade you TEN Fox Bucks for that one little coin. That's a thousand coins!"
  cut(S('b02'), t => {
    const c = camKF(t, [[S('b02'), [1170, 720, 1.28]], [En('b03'), [1190, 730, 1.34]]], Ease.sine);
    const jump = between(t, S('b02') - .05, S('b02') + .6) ? Math.sin((t - S('b02') + .05) / .65 * Math.PI) * 60 : 0;
    const coinUp = env(t, W('b03', 'one') - .25, En('b03') + .5, .3, .3);
    let inner = pressAt(t, 'run', { crank: runAng(S('b02')) }) + groundBills(5, 2, 1500, 2200, DL.g);
    inner += sammyDeals(t, { y: DL.g - jump, coin: coinUp, rig: { mood: t < S('b03') ? 'excited' : 'wonder', look: [1, -.3], gasp: t < S('b02') + .6 ? 1 : 0, sparkle: t > S('b03') } });
    if (jump > 4) inner += FX.feathers(t, S('b02'), DL.sx, DL.g - 120, 4, 7);
    const lean = t > S('b03') - .1;
    const fx = 1330;
    inner += A('felix', t, { x: fx, y: DL.g, s: DL.fs, f: -1, pose: lean ? 'paw' : 'present', mood: t > W('b03', 'thousand') - .2 ? 'happy' : 'sly', look: [.9, .1] });
    // ten bills fan out in his paw (paw at local (92,-126))
    const ten = ramp(t, W('b03', '10') - .2, .6, Ease.out);
    if (lean) inner += billFan(fx - 92 * DL.fs, DL.g - 126 * DL.fs, Math.max(1, Math.round(10 * ten)), .42, 9, t, { rot: -20 });
    let ui = '';
    const sum = ramp(t, W('b03', 'thousand') - .3, .5, Ease.lin);
    if (sum > 0) ui += pill(1350, 250, '10 × 100 = 1,000!', { size: 56, k: popScale(sum), rot: -3 }) + `<g opacity="${f2(sum)}">${FX.sparkles(t, 1350, 250, 260, 8, 5)}</g>`;
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b04-b05: "Whoa! Shiny paper!"; the wing drifts toward the pouch... stops; the six trait icons ring his head
  cut(S('b04'), t => {
    const c = camKF(t, [[S('b04'), [DL.sx + 30, 850, 2.25]], [S('b05') + .2, [DL.sx + 30, 850, 2.25]], [S('b05') + 1.4, [DL.sx + 20, 815, 1.62]], [S('b06'), [DL.sx + 20, 812, 1.6]]], Ease.io);
    const drift = ramp(t, S('b05') - .2, 1.0, Ease.sine) * (1 - ramp(t, S('b05') + 1.9, .6));
    const stop = t > S('b05') + .85;
    const wingA = -100 * drift + (stop && t < S('b05') + 1.9 ? Math.sin(t * 30) * 2 : 0);
    let inner = groundBills(4, 3, 1100, 1500, DL.g) + pressAt(t, 'run', { crank: runAng(S('b02')) });
    inner += A('felix', t, { x: 1330, y: DL.g, s: DL.fs, f: -1, pose: 'paw', mood: 'sly', look: [.9, .2] }) + billFan(1330 - 92 * DL.fs, DL.g - 126 * DL.fs, 10, .42, 9, t, { rot: -20 });
    inner += sammyDeals(t, { rig: { mood: stop ? 'think' : 'wonder', sparkle: !stop, wingA, look: stop ? [-.2, -.7] : [1, -.25] } });
    if (!stop) inner += FX.sparkles(t, DL.sx + 30, DL.g - 115, 60, 5, 12);
    let ui = '';
    const [hx, hy] = scr(c, DL.sx + 14 * DL.ss, DL.g - 108 * DL.ss);
    const T0 = S('b05');
    ui += traitRing(t, hx, hy - 10, 235, .62, [T0 + 1.35, T0 + 1.55, T0 + 1.75, T0 + 1.95, T0 + 2.15, T0 + 2.35], { spin: .12 });
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b06: "Wait. Mr. Fox... how many Fox Bucks can you make?"
  cut(S('b06'), t => {
    const c = camKF(t, [[S('b06'), [1180, 720, 1.22]], [En('b06') + .3, [1200, 725, 1.27]]], Ease.sine);
    let inner = groundBills(5, 2, 1500, 2200, DL.g) + pressAt(t, 'run', { crank: runAng(S('b02')) });
    inner += A('felix', t, { x: 1330, y: DL.g, s: DL.fs, f: -1, pose: 'idle', mood: 'sly', look: [.9, .2], tilt: Math.sin(t * 2) * 2 }) + PROP.bill(1330 - 42 * DL.fs - 4, DL.g - 110 * DL.fs, .4, 70);
    inner += sammyDeals(t, { rig: { mood: 'think', look: [1, -.1], tilt: W('b06', 'how') < t ? -6 : 0 } });
    // the ring settles into a small halo over Sammy's head
    const [hx, hy] = scr(c, DL.sx + 14 * DL.ss, DL.g - 108 * DL.ss);
    const ui = traitRing(t, hx, hy - 160, 165, .42, [0, 0, 0, 0, 0, 0].map(() => S('b06') - 1), { spin: .2, squash: .45 });
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b07: "As many as I want! That's the beauty of it!" (cranking proudly)
  cut(S('b07'), t => {
    const c = camKF(t, [[S('b07'), [1560, 700, 1.32]], [S('b08'), [1580, 705, 1.38]]], Ease.sine);
    const fast = t => runAng(t) * 1.35;
    let inner = groundBills(8, 4, 1450, 2300, DL.g) + pressAt(t, 'run', { crank: fast(t) });
    inner += felixCranking(t, fast(t), { mood: 'happy', look: [-.6, -.3], tilt: -4 });
    inner += driftBills(t, S('b07') - 2, 7, 5, 1600, 2300, 300, 960, .5);
    const beauty = ramp(t, W('b07', 'beauty') - .2, .4);
    let ui = beauty > 0 ? `<g opacity="${f2(beauty)}">${FX.sparkles(t, 1100, 300, 160, 6, 9)}</g>` : '';
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b08: "Then they're not limited. Just like my pebbles!"
  cut(S('b08'), t => {
    const c = camKF(t, [[S('b08'), [DL.sx + 210, 820, 1.75]], [En('b08') + .3, [DL.sx + 220, 820, 1.82]]], Ease.sine);
    let inner = groundBills(4, 3, 1100, 1500, DL.g) + driftBills(t, S('b07') - 2, 5, 6, 1000, 1500, 400, 960, .5);
    inner += sammyDeals(t, { rig: { mood: 'determined', look: [-.2, -.1], pose: 'stand' } });
    let ui = '';
    const p = pop(t, W('b08', 'limited') - .35, .45), st = ramp(t, W('b08', 'limited') + .25, .35, Ease.lin);
    ui += traitVerdict(1290, 430, 'limited', 'LIMITED?', p, st, { t });
    const pb = pop(t, W('b08', 'pebbles') - .3, .45);
    if (pb > 0) ui += chip(1640, 500, 96, `<g transform="scale(1.5)">${ICON.pebble(1)}</g>`, pb) + `<g opacity="${f2(pb)}">${pill(1640, 650, 'like pebbles!', { size: 36, font: 'Nunito' })}</g>`;
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b09: "Mrs. Turnip! Would you take a Fox Buck for a seed cake?" (calling across the square)
  cut(S('b09'), t => {
    const c = camKF(t, [[S('b09'), [770, 790, 1.55]], [En('b09') + .3, [750, 790, 1.6]]], Ease.sine);
    const raise = ramp(t, S('b09') - .1, .45, Ease.back);
    let inner = groundBills(5, 7, 300, 1300, DL.g) + driftBills(t, S('b07'), 4, 8, 400, 1300, 300, 960, .45);
    const x = DL.sx, y = DL.g, s = DL.ss;
    inner += A('sammy', t, { x, y, s, f: -1, pose: 'raise', lift: raise, coin: false, mood: 'excited', look: [.6, -.3] });
    // the sample Fox Buck at the raised wing tip
    const th = lerp(150, -62, raise) * Math.PI / 180, tip = [x - (-2 + Math.cos(th) * 92) * s, y + (-68 + Math.sin(th) * 92) * s];
    inner += PROP.bill(tip[0] - 10, tip[1] - 22, .55, 12 + Math.sin(t * 5) * 6);
    inner += sammyPouch(x, y, s, -1);
    // a call: little sound arcs toward the far side of the square
    const call = env(t, S('b09') + .1, En('b09'), .2, .3);
    if (call > 0) { const k = (t * 2.2) % 1; for (let i = 0; i < 3; i++) { const r = 20 + i * 18 + k * 14; inner += `<path d="M${f1(x - 70 * s - r * .5)} ${f1(y - 120 * s - r)} Q${f1(x - 70 * s - r * 1.1)} ${f1(y - 120 * s)} ${f1(x - 70 * s - r * .5)} ${f1(y - 120 * s + r)}" stroke="${LN}" stroke-width="4" fill="none" opacity="${f2(call * (.8 - i * .2))}"/>`; } }
    return { svg: dealsScene(t, c, inner) };
  });

  // ═════════════ THE TRADING POST STEPS (across the square) ═════════════
  const PS = { door: 1100, porch: 820, s2: 882, s1: 944, st: 1000 };
  const BANK = [150, 760];                                             // Honeycomb Bank door in the back layer (d .45)
  function stepsScene(t, c, inner, o = {}) {
    return world(c, [[.45, P('post_back') + (o.back || '')], [1, P('post_mid') + SETS.postStepsDoor(o) + SETS.postStepsLive(t, o) + inner], [1.2, P('post_front') + (o.front || '')]]);
  }
  const turnipDoor = (t, o = {}) => A('turnip', t, Object.assign({ x: PS.door, y: PS.porch, s: 1.0, look: [.3, .1] }, o));
  // the Goose's waddle: a gentle roll while he slides along
  const waddle = (t, k) => ({ rot: Math.sin(t * 9) * 3 * k, dy: -Math.abs(Math.sin(t * 9)) * 5 * k });

  // b10: Mrs. Turnip in her doorway (Benny is slumped on her steps with his armful of back scratchers)
  cut(S('b10'), t => {
    const c = camKF(t, [[S('b10'), [1080, 610, .92]], [S('b11'), [1090, 615, .95]]], Ease.sine);
    const shake = between(t, W('b10', 'not') - .05, W('b10', 'life') + .4) ? Math.sin(t * 13) * 7 : 0;
    let inner = turnipDoor(t, { rot: shake * .5, look: [-.3, -.1] });
    inner += A('benny', t, { x: 760, y: PS.s1, s: .95, carry: 'scratchers', mood: 'worried', look: [-.3, .3] });
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });

  // back in the square: b11 "And they're not accepted." / b12 "They're backed by the full faith and credit of... ME!"
  cut(S('b11'), t => {
    const c = camKF(t, [[S('b11'), [1150, 730, 1.25]], [S('b12') - .1, [1160, 730, 1.27]], [W('b12', 'me') - .1, [1360, 700, 1.62]], [En('b12'), [1365, 700, 1.66]]], Ease.io);
    const me = t > W('b12', 'me') - .12, rub = between(t, S('b12') - .1, W('b12', 'me') - .12);
    let inner = groundBills(5, 2, 1500, 2200, DL.g) + pressAt(t, 'run', { crank: runAng(S('b02')) });
    // a golden sunburst behind Felix on "ME!"
    const burst = ramp(t, W('b12', 'me') - .12, .35, Ease.back);
    if (burst > 0) { let rays = ''; for (let i = 0; i < 14; i++) rays += `<path transform="rotate(${f2(i * 360 / 14 + t * 8)})" d="M0 -40 L28 -330 L-28 -330Z" fill="${K2('#ffe9a0')}" opacity="${V2 ? '.34' : '.55'}"/>`; inner += `<g transform="translate(1330 ${DL.g - 190}) scale(${f2(burst)})">${rays}<circle r="120" fill="url(#${HALO})"/></g>`; }
    inner += A('felix', t, { x: 1330, y: DL.g, s: DL.fs, f: -1, pose: me ? 'shrug' : rub ? 'rub' : 'idle', mood: me ? 'smug' : t > S('b12') ? 'smug' : 'oops', look: me ? [0, -.3] : [.9, .1], tilt: me ? 6 : 0, hatTip: me ? -10 : 0, toothGlint: env(t, W('b12', 'me'), W('b12', 'me') + .8, .1, .3) });
    if (me) inner += FX.sparkles(t, 1330, DL.g - 230, 170, 9, 14);
    inner += sammyDeals(t, { rig: { mood: t < S('b12') ? 'determined' : 'worried', look: [1, -.2] } });
    let ui = '';
    const p = pop(t, W('b11', 'accepted') - .4, .45) * (1 - ramp(t, S('b12') + .4, .5)), st = ramp(t, W('b11', 'accepted') + .25, .35, Ease.lin);
    ui += traitVerdict(560, 330, 'accepted', 'ACCEPTED?', p, st, { t });
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b13: the press jams, shudders... and bursts (a puff, a shake and a fountain of paper; no flash)
  cut(S('b13'), t => {
    const tj = S('b13') + .95, tb = S('b13') + 2.5;
    const sh = shake(t, tb, 14, .7), sh2 = t > tj && t < tb ? [noise(t * 30, 4) * 3, noise(t * 27, 5) * 2] : [0, 0];
    const c0 = camKF(t, [[S('b13'), [1520, 710, 1.25]], [tb, [1560, 690, 1.3]], [En('b13'), [1480, 640, 1.08]]], Ease.io);
    const c = [c0[0] + sh[0] + sh2[0], c0[1] + sh[1] + sh2[1], c0[2]];
    const state = t < tj ? 'run' : t < tb ? 'jam' : 'burst';
    let inner = groundBills(8, 4, 1450, 2300, DL.g);
    inner += pressAt(t, state, { t0: state === 'jam' ? tj : tb, crank: state === 'run' ? runAng(t) * 1.4 : undefined });
    if (t < tb) {
      const ang = state === 'run' ? runAng(t) * 1.4 : PROP._crankA({ t, state: 'jam', t0: tj });
      inner += felixCranking(t, ang, { mood: state === 'jam' ? 'oops' : 'happy', look: state === 'jam' ? [.5, -.4] : [-.6, -.2] });
    } else {
      const a = t - tb, hop = Math.max(0, Math.sin(Math.min(1, a / .55) * Math.PI)) * 70;
      inner += A('felix', t, { x: FCX - 110 * Ease.out(clamp(a / .55)), y: DL.g - hop, s: DL.fs, f: 1, pose: 'shrug', mood: 'panic', look: [.6, -.8], hatTip: -24 * Math.min(1, a * 3), tilt: -8 });
    }
    let ui = '';
    if (t > tb + .1) { const [ox, oy] = scr(c0, DL.px, DL.g - 230 * DL.ps); ui += PROP.billStorm(t, tb + .1, { x: ox, y: oy, n: 46, wind: -1, seed: 7 }); }
    return { svg: dealsScene(t, c, inner) + ui };
  });
  // b14-b15: a snail tucks in under a Fox Buck... tilt up: one sticks across the Sheriff's beak. "HONK! If it smells like a scam, it IS a scam!"
  const GZ = { x: 1080, s: .95 };
  cut(S('b14'), t => {
    const tilt0 = S('b14') + 1.0, tilt1 = S('b14') + 1.75, splat = S('b14') + 1.5;
    const c = camKF(t, [[S('b14'), [800, 905, 2.4]], [tilt0, [810, 900, 2.4]], [tilt1, [1060, 700, 1.5]], [En('b15'), [1070, 690, 1.56]]], Ease.io);
    const sn = [760, DL.g, 1.55];
    // the snail's blanket floats down and settles
    const land = S('b14') + .75, bp = clamp((t - S('b14') + .1) / .85);
    let inner = groundBills(9, 9, 300, 1500, DL.g) + driftBills(t, S('b13'), 8, 10, 300, 1500, 250, 960, .45);
    const blanket = t > land ? foxBuck(0, 0, .62, -4) : '';
    inner += CH.snail({ x: sn[0], y: sn[1], s: sn[2], t, sleep: t > land ? .9 : .62, blanket, zzz: t > land + .3 });
    if (t < land) inner += PROP.bill(sn[0] + lerp(-90, -12, bp) * sn[2] + Math.sin(bp * 9) * 20 * (1 - bp), sn[1] - lerp(260, 40, Ease.out(bp)) * sn[2], .62 * sn[2] / 1.24 * 1.24, lerp(-30, -4, bp) + Math.sin(bp * 10) * 20 * (1 - bp), { curl: Math.sin(bp * 12) * .6 });
    // the Goose: stuck bill, HONK, then the slow deadpan peel
    const honk = between(t, S('b15') - .02, S('b15') + .5);
    const peel = ramp(t, W('b15', 'if') + .1, 1.1, Ease.io);
    const deadpan = t > W('b15', 'it', 1) - .1;
    const go = { x: GZ.x, y: DL.g, s: GZ.s, f: -1, pose: t < splat ? 'idle' : honk ? 'honk' : 'peel', look: deadpan ? [0, .05] : [0, 0] };
    if (t >= splat) { go.bill = foxBuck(0, 0, .42, 4); go.peel = honk ? 0 : peel; go.mood = deadpan ? 'stern' : honk ? 'alarm' : 'squint'; }
    if (deadpan) { go.pose = 'peel'; go.peel = 1; }
    inner += A('goose', t, go);
    // the flying bill that splats (comes in from the left of frame)
    if (t > splat - .35 && t < splat) { const u = (t - splat + .35) / .35; inner += PROP.bill(lerp(700, GZ.x - 50, u), lerp(560, DL.g - 290 * GZ.s, u), .55, lerp(-200, 0, u)); }
    if (t > splat && t < splat + .3) inner += FX.dust(t, splat, GZ.x - 60, DL.g - 290 * GZ.s, 5, 3, '#e3efcf');
    return { svg: dealsScene(t, c, inner) };
  });
  // b16: "Come back! You're each worth a HUNDRED coins! ...Each!" (chasing paper in circles)
  cut(S('b16'), t => {
    const c = camKF(t, [[S('b16'), [1230, 650, .95]], [En('b16') + .3, [1240, 660, 1.0]]], Ease.sine);
    const stop = W('b16', 'each', 1) - .3, run = t < stop;
    const ph = (Math.min(t, stop) - S('b16')) * 2.4;
    const fx = 1250 + Math.sin(ph) * 420, fz = Math.cos(ph);
    let inner = groundBills(14, 12, 300, 2300, DL.g) + pressAt(t, 'burst', { t0: S('b13') + 2.5, spout: 0 });
    inner += driftBills(t, S('b13'), 14, 13, 300, 2300, 200, 960, .5);
    inner += CH.snail({ x: 640, y: DL.g, s: 1.2, t, sleep: .9, blanket: foxBuck(0, 0, .62, -4), zzz: true });
    inner += A('goose', t, { x: 430, y: DL.g, s: .9, f: 1, pose: 'idle', mood: 'stern', look: [.8, 0] });
    if (run) inner += A('felix', t, { x: fx, y: DL.g + fz * 18, s: DL.fs * (1 + fz * .04), f: fz > 0 ? 1 : -1, pose: 'chase', mood: 'panic' });
    else inner += A('felix', t, { x: fx, y: DL.g + fz * 18, s: DL.fs, f: -1, pose: 'idle', mood: 'oops', look: [.3, .6], tilt: 8, headDy: 8 }) + PROP.bill(fx - 42 * DL.fs, DL.g - 110 * DL.fs, .45, 80);
    // the bill he chases, always just out of reach
    if (run) { const bx = fx + (fz > 0 ? 1 : -1) * 150, by = DL.g - 220 + Math.sin(t * 6) * 30; inner += PROP.bill(bx, by, .55, Math.sin(t * 7) * 40, { flip: Math.cos(t * 5) }); }
    return { svg: dealsScene(t, c, inner) };
  });
  // b17: "Sorry, Mr. Fox. I'm a steward. This coin isn't mine to trade for paper anybody can print."
  cut(S('b17'), t => {
    const c = camKF(t, [[S('b17'), [DL.sx + 40, 830, 1.75]], [En('b17'), [DL.sx + 30, 838, 2.0]]], Ease.sine);
    const pat = between(t, S('b17') + .2, W('b17', 'steward') + .3);
    const wingA = pat ? -96 + Math.sin(t * 9) * 8 : -20 * ramp(t, W('b17', 'steward') + .3, .4);
    const peek = ramp(t, W('b17', 'steward') - .2, .5, Ease.back) * (1 - ramp(t, W('b17', 'print') + .2, .5));
    let inner = groundBills(8, 14, 400, 1500, DL.g) + driftBills(t, S('b13'), 6, 15, 500, 1400, 300, 960, .45);
    inner += A('sammy', t, { x: DL.sx, y: DL.g, s: DL.ss, f: 1, pose: 'stand', mood: t > W('b17', 'coin') ? 'determined' : 'happy', wingA, look: [.9, -.1], tilt: t > W('b17', 'steward') ? -4 : 0 });
    inner += sammyPouch(DL.sx, DL.g, DL.ss, 1, { coin: peek });
    if (peek > .3) inner += godTag(DL.sx + 52 * DL.ss, DL.g - 30 * DL.ss - peek * 18, .42, Math.sin(t * 3) * 6, { op: clamp(peek * 2 - .6) });
    let ui = '';
    const sw = pop(t, W('b17', 'steward') - .1, .5) * (1 - ramp(t, W('b17', 'this') + .2, .5));
    if (sw > 0) ui += pill(1340, V2 ? 222 : 320, "I'm a steward.", { size: 54, k: popScale(sw) });
    const pr = pop(t, W('b17', 'paper') - .1, .5);
    if (pr > 0) ui += `<g opacity="${f2(pr)}">${pill(1340, V2 ? 222 : 300, 'Not for paper anybody can print!', { size: 40, font: 'Nunito', max: 760 })}</g>`;
    return { svg: dealsScene(t, c, inner) + ui };
  });

  // ═════════════ the Trading Post steps: the Sheriff, Benny, Bea and the coin's journey ═════════════
  const SP = { goose: 470, gs: .95, benny: 840, bs: .95 };
  // b18-b19a: the Sheriff, still scratching where the bill stuck, spots Benny's back scratchers. "Son... is that a back scratcher?"
  cut(S('b18'), t => {
    const c = camKF(t, [[S('b18'), [720, 735, 1.18]], [En('b18') + .4, [720, 735, 1.2]], [W('b19', 'do'), [700, 740, 1.24]]], Ease.sine);
    const walk = clamp((t - S('b18') + .2) / 1.4), wd = waddle(t, 1 - walk);
    const spot = t > S('b18') + 1.1;
    let inner = A('benny', t, { x: SP.benny, y: PS.s1, s: SP.bs, f: -1, carry: 'scratchers', mood: spot ? 'surprised' : 'worried', look: spot ? [.6, -.2] : [-.2, .4] });
    const gx = lerp(80, SP.goose, Ease.out(walk));
    inner += A('goose', t, { x: gx, y: PS.st + wd.dy, s: SP.gs, f: 1, rot: wd.rot, pose: spot ? 'idle' : 'peel', peel: .15 + Math.abs(Math.sin(t * 7)) * .2, mood: spot ? 'alarm' : 'squint', look: spot ? [.9, .3] : [.5, .6], neck: spot ? .15 : 0 });
    if (!spot) inner += `<g opacity=".7"><path d="M${f1(gx + 120)} ${f1(PS.st - 250)} q8 -6 14 0 M${f1(gx + 126)} ${f1(PS.st - 236)} q8 -6 14 0" stroke="${LN}" stroke-width="3" fill="none"/></g>`;
    return { svg: stepsScene(t, c, inner) };
  });
  // b19b: "Do you know how far a goose's neck goes? I'll pay you two coins!"
  cut(W('b19', 'do'), t => {
    const t0 = W('b19', 'do'), pay = W('b19', 'pay') - .3;
    const nk = ramp(t, t0 + .2, 1.4, Ease.io) * (1 - ramp(t, pay - .2, .6) * .85);
    const c = camKF(t, [[t0, [660, 720, 1.25]], [t0 + .3, [660, 720, 1.25]], [t0 + 1.7, [640, 600, 1.25]], [pay - .1, [640, 600, 1.25]], [pay + .6, [700, 730, 1.22]]], Ease.io);
    let inner = A('benny', t, { x: SP.benny, y: PS.s1, s: SP.bs, f: -1, carry: 'scratchers', mood: t > pay ? 'surprised' : 'happy', look: [.5, t < pay ? -.6 : -.2] });
    inner += A('goose', t, { x: SP.goose, y: PS.st, s: SP.gs, f: 1, pose: t > pay ? 'pay' : 'idle', neck: nk * 1.5, mood: 'stern', look: t > pay ? [.8, .2] : [0, -.2], coinGlow: t > pay ? .6 : 0 });
    // a long measuring tape beside the neck
    const m = nk * (1 - ramp(t, pay - .3, .3));
    if (m > .02) {
      const x = SP.goose - 40, y0 = PS.st - 150 * SP.gs, y1 = y0 - (230 + 117 * 1.5 * m) * SP.gs;
      let tape = `<rect x="${x - 14}" y="${f1(y1)}" width="28" height="${f1(y0 - y1)}" rx="5" fill="${K2('#f4dc8a')}" ${ol('3.5')}/>`;
      for (let y = y0 - 20; y > y1 + 8; y -= 22) tape += `<path d="M${x - 14} ${f1(y)} h${(Math.round((y0 - y) / 22) % 3 === 0) ? 16 : 9}" stroke="${LN}" stroke-width="2.5"/>`;
      inner += `<g opacity="${f2(clamp(m * 3))}">${tape}</g>`;
    }
    let ui = '';
    const two = pop(t, W('b19', 'two') - .2, .45);
    if (two > 0) ui += pill(1240, 260, 'Two coins!', { size: 54, k: popScale(two), rot: -3 });
    return { svg: stepsScene(t, c, inner) + ui };
  });
  // b20: "Sheriff, you have no idea how much I needed to hear that."
  cut(S('b20'), t => {
    const c = camKF(t, [[S('b20'), [SP.benny - 20, 770, 2.0]], [En('b20') + .4, [SP.benny - 20, 772, 2.12]]], Ease.sine);
    let inner = A('benny', t, { x: SP.benny, y: PS.s1, s: SP.bs, f: -1, carry: 'scratchers', mood: t > W('b20', 'needed') ? 'joy' : 'happy', look: [.7, -.15] });
    // eyes shining: little stars over his eyes, and one happy tear
    const ex = [SP.benny + 6 * SP.bs, SP.benny - 20 * SP.bs], ey = PS.s1 - 198 * SP.bs;
    if (t < W('b20', 'needed')) inner += FX.star(ex[0] - 3, ey - 4, 3.5, .5 + .5 * Math.abs(Math.sin(t * 5))) + FX.star(ex[1] - 3, ey - 4, 4, .5 + .5 * Math.abs(Math.sin(t * 5 + 1)));
    const tear = ramp(t, W('b20', 'hear') - .4, .5);
    if (tear > 0) inner += `<path transform="translate(${f1(ex[1] - 8)} ${f1(ey + 14 + tear * 16)})" d="M0 -7 C3 -2 5 1 5 3 A5 5 0 0 1 -5 3 C-5 1 -3 -2 0 -7Z" fill="${K2('#bfe6ff')}" stroke="${K2('#5a8fc0')}" stroke-width="1.6" opacity="${f2(tear)}"/>`;
    inner += A('goose', t, { x: SP.goose, y: PS.st, s: SP.gs, f: 1, pose: 'pay', mood: 'stern', look: [.8, .2], coinGlow: .5 });
    return { svg: stepsScene(t, c, inner) };
  });
  // b21: coins to Benny; the Sheriff scratches (bliss); Bea buzzes past; Benny dashes up the steps
  cut(S('b21'), t => {
    const c = camKF(t, [[S('b21'), [720, 740, 1.2]], [En('b21'), [790, 730, 1.18]]], Ease.sine);
    const t0 = S('b21'), fly = clamp((t - t0) / .32), scratch = t > t0 + .9, dash = clamp((t - t0 - 1.3) / .9);
    const bx = lerp(SP.benny, 1010, Ease.io(dash)), by = lerp(PS.s1, PS.porch, Ease.io(dash)) - Math.abs(Math.sin(dash * Math.PI * 2)) * 30 * (dash > 0 && dash < 1 ? 1 : 0);
    let inner = '';
    inner += A('goose', t, { x: SP.goose, y: PS.st, s: SP.gs, f: 1, pose: scratch ? 'scratch' : t < t0 + .3 ? 'pay' : 'idle', mood: scratch ? 'bliss' : 'stern', coins: 2 });
    inner += A('benny', t, { x: bx, y: by, s: SP.bs, f: dash > .05 ? 1 : -1, pose: dash > .05 ? 'excited' : 'hold', carry: dash > .05 ? 'scratchers' : undefined, mood: 'joy', look: [.5, -.2] });
    // the two coins arc from the Sheriff's wing to Benny's paw
    if (t > t0 && dash <= .05) {
      const a = [SP.goose + 136 * SP.gs, PS.st - 175 * SP.gs], b = [SP.benny - 70 * SP.bs, PS.s1 - 120 * SP.bs];
      for (let i = 0; i < 2; i++) { const q = arcPt(Ease.io(clamp(fly - i * .15)), a, b, 70); inner += coin(q[0] + i * 12, q[1] - i * 6, 13, { glow: .5 }); }
    }
    // Bea zips past toward the shop
    const bz = clamp((t - t0 - 1.35) / .8);
    if (bz > 0 && bz < 1) inner += CH.bea({ x: lerp(250, 1500, bz), y: 700 - Math.sin(bz * Math.PI) * 60, s: 1.1, t, pose: 'hover', jar: true, look: [1, 0] }) + `<path d="M${f1(lerp(250, 1500, bz) - 60)} ${f1(650 - Math.sin(bz * Math.PI) * 60)} h-160" stroke="#fff" stroke-width="5" opacity=".6"/>`;
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });
  // b22-b23: "Fresh delivery, Tilly! Every drop counts!" / "Perfect timing, Bea."
  const BEA = [1300, 770];
  cut(S('b22'), t => {
    const c = camKF(t, [[S('b22'), [1110, 660, 1.42]], [En('b23') + .2, [1110, 665, 1.48]]], Ease.sine);
    const arrive = ramp(t, S('b22') - .1, .45, Ease.out);
    const give = t > W('b22', 'every') - .2;
    const gave = t > S('b23') + .3;
    let inner = turnipDoor(t, { look: [.6, 0] });
    if (gave) inner += honeyJar(PS.door + 66, PS.porch - 40, .8);
    inner += A('bea', t, { x: lerp(1560, BEA[0], arrive), y: BEA[1], s: 1.15, f: -1, pose: give && !gave ? 'give' : 'hover', jar: !gave, look: [.6, .1], mood: 'happy' });
    inner += A('benny', t, { x: 880, y: PS.porch, s: SP.bs, f: 1, pose: 'hold', mood: 'happy', look: [.8, -.1] }) + coin(880 + 70 * SP.bs, PS.porch - 128 * SP.bs, 13, { glow: .6 });
    inner += A('sammy', t, { x: 1490, y: PS.s2, s: .95, f: -1, mood: 'happy', look: [.7, -.4] });
    return { svg: stepsScene(t, c, inner, { open: 1, ring: t - S('b22') + .6 }) };
  });
  // b24: one coin's journey, one smooth tracking shot: Sheriff -> Benny -> Mrs. Turnip -> Bea -> the Honeycomb Bank
  cut(S('b24'), t => {
    const t0 = S('b24'), T1 = t0 + .7, T2 = t0 + 2.0, T3 = t0 + 2.6, T4 = t0 + 3.4;
    const c = camKF(t, [[t0, [700, 770, 1.38]], [t0 + .55, [720, 770, 1.38]], [t0 + 1.9, [1160, 730, 1.45]], [t0 + 2.5, [1170, 730, 1.45]], [t0 + 3.6, [800, 610, 1.0]], [En('b24'), [790, 605, 1.0]]], Ease.io);
    const bennyHand = [880 + 70 * SP.bs, PS.porch - 128 * SP.bs], turnipHand = [PS.door + 66, PS.porch - 50], turnipOther = [PS.door - 66, PS.porch - 46];
    const beaHand = [BEA[0] - 40, BEA[1] - 52];
    let inner = A('goose', t, { x: SP.goose, y: PS.st, s: SP.gs, f: 1, pose: 'scratch', mood: 'bliss' });
    inner += turnipDoor(t, { look: t < T1 + .4 ? [-.7, .1] : [.7, 0] });
    const jarP = clamp((t - T1 - .05) / .5);
    inner += A('benny', t, { x: 880, y: PS.porch, s: SP.bs, f: 1, pose: jarP >= 1 ? 'trophy' : 'hold', holding: jarP >= 1 ? honeyJar(0, 22, 1.1) : undefined, mood: jarP >= 1 ? 'joy' : 'happy', look: [.8, -.1] });
    const beaGo = clamp((t - T3 + .1) / .9);
    inner += A('bea', t, { x: lerp(BEA[0], -260, Ease.in(beaGo)), y: BEA[1] - Math.sin(beaGo * Math.PI) * 220, s: 1.15, f: beaGo > 0 ? -1 : -1, pose: 'hover', look: [-.6, 0], mood: 'joy' });
    inner += A('sammy', t, { x: 1490, y: PS.s2, s: .95, f: -1, mood: t > T2 ? 'excited' : 'happy', look: [-.6, -.4] });
    // the honey jar goes from Mrs. Turnip to Benny
    if (jarP < 1) { const q = t < T1 ? turnipOther : arcPt(Ease.io(jarP), turnipOther, [880 + 6, PS.porch - 300], 60); inner += honeyJar(q[0], q[1] + 30, .8); }
    // the coin
    let cp;
    if (t < T1 - .45) cp = bennyHand;
    else if (t < T1) cp = arcPt(Ease.io((t - T1 + .45) / .45), bennyHand, turnipHand, 80);
    else if (t < T2 - .45) cp = turnipHand;
    else if (t < T2) cp = arcPt(Ease.io((t - T2 + .45) / .45), turnipHand, beaHand, 70);
    else if (beaGo <= 0) cp = beaHand;
    else cp = [lerp(BEA[0], -260, Ease.in(beaGo)) - 40, BEA[1] - Math.sin(beaGo * Math.PI) * 220 - 52];
    if (t < T3 + .8) {
      inner += coin(cp[0], cp[1], 14, { glow: .9, spin: t * 6 });
      inner += FX.sparkles(t, cp[0], cp[1], 34, 4, 21);
      // a golden trail behind the moving coin
      if ((t > T1 - .45 && t < T1) || (t > T2 - .45 && t < T2)) inner += `<circle cx="${f1(cp[0])}" cy="${f1(cp[1])}" r="26" fill="url(#${GLW})" opacity=".8"/>`;
    }
    // where the coin came from: a dotted gold arc from the Sheriff's wing to Benny's paw, fading
    const from = env(t, t0, T1, .25, .4);
    if (from > 0) inner += `<g opacity="${f2(from)}">${curveArrow([SP.goose + 110, PS.st - 160], [bennyHand[0] - 20, bennyHand[1] + 10], -60, 1, '#e0a830', 6)}</g>`;
    // Bea arrives at the Honeycomb Bank in the distance (back layer)
    let back = '';
    const far = clamp((t - T3 - .45) / .5);
    if (far > 0 && far < 1) back += CH.bea({ x: lerp(560, BANK[0] + 30, Ease.out(far)), y: lerp(560, BANK[1] + 20, far), s: .45, f: -1, t, pose: 'hover' });
    const ding = env(t, T4 - .05, En('b24') + .2, .15, .6);
    if (ding > 0) back += `<circle cx="${BANK[0]}" cy="${BANK[1] - 20}" r="${f1(60 + 30 * ding)}" fill="url(#${HALO})" opacity="${f2(ding)}"/>` + FX.sparkles(t, BANK[0], BANK[1] - 40, 90, 7, 23);
    return { svg: stepsScene(t, c, inner, { open: 1, back }) };
  });
  // b25: "Back Scratcher to coins! Coins to honey! No broom! No nails! No STRING!"
  cut(S('b25'), t => {
    const c = camKF(t, [[S('b25'), [990, 620, 1.22]], [En('b25'), [990, 630, 1.26]]], Ease.sine);
    let inner = turnipDoor(t, { look: [-.5, -.2] });
    inner += A('benny', t, { x: 880, y: PS.porch, s: SP.bs, f: 1, pose: 'trophy', holding: honeyJar(0, 22, 1.1, { glow: .4 }), mood: t > W('b25', 'no') - .1 ? 'joy' : 'happy', look: [.2, -.6] });
    inner += A('sammy', t, { x: 1490, y: PS.s2, s: .95, f: -1, mood: 'joy', look: [-.6, -.4] });
    inner += A('goose', t, { x: SP.goose, y: PS.st, s: SP.gs, f: 1, pose: 'scratch', mood: 'bliss' });
    let ui = '';
    // the chain that worked
    const strip = (x0, x1, p) => p <= 0 ? '' : `<rect x="${x0}" y="118" width="${x1 - x0}" height="104" rx="52" fill="${CREAM}" opacity="${f2(.8 * clamp(p * 2))}" ${ol('4')}/>`;
    ui += strip(100, 660, pop(t, Wq('b25', 'backscratcher', .05) - .2, .45));
    ui += strip(1300, 1820, pop(t, W('b25', 'broom') - .45, .4));
    const ch = [['backscratcher', backScratcher(4, 50, .6, 20)], ['coins', coin(0, 0, 30)], ['honey', honeyJar(0, 28, 1.05)]];
    ch.forEach(([w, ic], i) => {
      const at = Wq('b25', w, .05 + i * .14, i === 1 ? 0 : 0), p = pop(t, at - .2, .45);
      const x = 170 + i * 210;
      ui += chip(x, 170, 70, ic, p);
      if (i < 2) ui += arrow(x + 74, 170, x + 136, 170, BROWN, 7, ramp(t, at + .1, .3));
    });
    // and the trades he no longer needs
    const no = [['broom', `<g transform="translate(0 52) scale(.3)">${PROP.broom(0, 0, 1)}</g>`, 'broom'], ['nails', `<g transform="translate(0 30) scale(.5)">${PROP.nails(0, 0, 1)}</g>`, 'nails'], ['string', `<g transform="scale(.75)">${PROP.stringBall(0, 0, 1, { t })}</g>`, 'string']];
    no.forEach(([w, ic, lab], i) => {
      const at = W('b25', w), p = pop(t, at - .45, .4);
      const x = 1390 + i * 170, y = 170;
      ui += chip(x, y, 70, ic, p);
      ui += softX(x, y, 44, ramp(t, at - .05, .3, Ease.lin));
    });
    return { svg: stepsScene(t, c, inner, { open: 1 }) + ui };
  });
  // b26: "It's a tiny traveler! Sheriff to Benny, Benny to Mrs. Turnip, Mrs. Turnip to the bees, and everybody gets what they need!"
  cut(S('b26'), t => {
    const c = camKF(t, [[S('b26'), [1360, 770, 1.55]], [En('b26'), [1380, 775, 1.6]]], Ease.sine);
    let inner = A('sammy', t, { x: 1490, y: PS.s2, s: .95, f: -1, mood: t > W('b26', 'everybody') ? 'joy' : 'excited', look: [-.9, -.3], tilt: Math.sin(t * 2.4) * 3 });
    inner += A('benny', t, { x: 880, y: PS.porch, s: SP.bs, f: 1, pose: 'hold', mood: 'happy', look: [.8, 0] }) + honeyJar(880 + 70 * SP.bs, PS.porch - 100 * SP.bs, .9);
    inner += turnipDoor(t, { look: [.6, .1] });
    let s = stepsScene(t, c, inner, { open: 1 });
    // the coin's journey card
    const p = pop(t, S('b26') - .1, .5);
    if (p <= 0) return s;
    const X = 560, Y = 470, Wd = 1000, H = 760;
    let card = '';
    card += txt(0, -H / 2 + 64, 'ONE COIN, MANY TRADES', { size: 30, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4 });
    const tiny = pop(t, W('b26', 'tiny') - .1, .5);
    if (tiny > 0) card += `<g transform="translate(0 ${-H / 2 + 128}) scale(${f2(popScale(tiny))})">${txt(0, 0, 'A tiny traveler!', { size: 54, fill: BROWN, stroke: false })}</g>`;
    const nodes = [[-345, -60], [-115, 110], [115, -60], [345, 110]];
    const faces = [
      face('goose', t, { pose: 'idle', mood: 'bliss' }, 84, -262, .8),
      face('benny', t, { mood: 'joy' }, 8, -200, .7),
      face('turnip', t, {}, 0, -120, .72),
      face('bea', t, { mood: 'joy' }, 11, -74, 1.35),
    ];
    const names = ['Sheriff', 'Benny', 'Mrs. Turnip', 'Bea'];
    const words = [['sheriff', 0], ['benny', 1], ['turnip', 1], ['bees', 0]];
    const tm = words.map(([w, n], i) => Wq('b26', w, .2 + i * .12, n));
    nodes.forEach(([x, y], i) => {
      const q = pop(t, tm[i] - .35, .45);
      card += medal(x, y, 70, faces[i], q);
      if (q > 0) card += `<g opacity="${f2(q)}">${txt(x, y + 118, names[i], { size: 32, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
    });
    // hops
    for (let i = 0; i < 3; i++) {
      const a = [nodes[i][0] + 78 * Math.sign(nodes[i + 1][0] - nodes[i][0]), nodes[i][1]], b = [nodes[i + 1][0] - 78, nodes[i + 1][1]];
      const hp = ramp(t, tm[i + 1] - .45, .55, Ease.io);
      card += curveArrow(a, b, -50, hp, '#c99a3a', 5);
      if (hp > 0 && hp < 1) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 50; const q = [(1 - hp) * (1 - hp) * a[0] + 2 * (1 - hp) * hp * mx + hp * hp * b[0], (1 - hp) * (1 - hp) * a[1] + 2 * (1 - hp) * hp * my + hp * hp * b[1]]; card += coin(q[0], q[1], 20, { glow: .8 }); }
    }
    // everybody gets what they need
    const ev = W('b26', 'everybody');
    const goods = [backScratcher(0, 34, .42, 24), honeyJar(0, 22, .72), honeyJar(0, 22, .72), coin(0, 0, 20)];
    nodes.forEach(([x, y], i) => { const q = pop(t, ev - .1 + i * .18, .4); if (q > 0) card += chip(x + 66, y - 62, 38, goods[i], q) + check(x - 62, y - 60, .8, q); });
    s += FX.parch(X, Y, Wd, H, card, p);
    return s;
  });
  // b27: Grandpa arrives (eventually), with Hazel. "Mm-hmm. A good tool in honest hands."
  const GP = { x: 400, s: .6 };
  cut(En('b26') + .2, t => {
    const t0 = En('b26') + .2;
    const c = camKF(t, [[t0, [780, 720, 1.08]], [En('b27') + .3, [760, 730, 1.12]]], Ease.sine);
    const walk = clamp((t - t0 + .6) / 2.4), gx = lerp(60, GP.x, Ease.out(walk)), moving = walk < 1;
    let inner = turnipDoor(t, { look: [-.6, .2] }) + A('sammy', t, { x: 1490, y: PS.s2, s: .95, f: -1, mood: 'happy', look: [-.9, .1] });
    inner += A('benny', t, { x: 880, y: PS.porch, s: SP.bs, f: -1, pose: 'hold', mood: 'happy', look: [-.7, .2] }) + honeyJar(880 - 70 * SP.bs, PS.porch - 100 * SP.bs, .9);
    inner += A('grandpa', t, { x: gx, y: PS.st, s: GP.s, f: 1, pose: moving ? 'walk' : 'idle', walkPhase: (t - t0) * 2.2, look: [.6, -.2], happy: t > W('b27', 'honest') });
    inner += A('hazel', t, { x: gx + (V2 ? 390 : 300), y: PS.st - (moving ? Math.abs(Math.sin(t * 9)) * 8 : 0), s: .95, f: 1, pose: 'clip', mood: 'happy', look: [.6, -.3] });
    const hh = env(t, W('b27', 'honest') - .1, En('b27') + .4, .2, .3);
    if (hh > 0) inner += `<g opacity="${f2(hh)}">${FX.sparkles(t, 880 - 70 * SP.bs, PS.porch - 130, 50, 5, 25)}</g>`;
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });
  // b28-b29a: the friends on the steps, sharing the honey; Benny bows his head
  const FR = { hazel: 740, benny: 950, sammy: 1250, grandpa: 1640 };
  function stepFriends(t, o = {}) {
    const pray = t > (o.prayAt || 1e9) && t < (o.amenAt || 1e9), amen = t >= (o.amenAt || 1e9);
    const lm = lookMap(t, { hazel: FR.hazel, benny: FR.benny, sammy: FR.sammy, grandpa: FR.grandpa - 200 });
    const jarHazel = t > (o.passAt || 1e9) + .5;
    let g = o.noTurnip ? '' : turnipDoor(t, { look: [0, .3] });
    g += A('hazel', t, { x: FR.hazel, y: PS.s2, s: .9, f: 1, pose: pray ? 'pray' : 'clip', mood: pray ? 'pray' : amen ? 'joy' : 'happy', look: lm.hazel });
    g += A('benny', t, { x: FR.benny, y: PS.s2, s: .9, f: -1, pose: pray ? 'pray' : jarHazel ? 'idle' : 'hold', mood: pray ? 'pray' : amen ? 'joy' : 'happy', look: lm.benny });
    if (!jarHazel && t < (o.passAt || 1e9)) g += honeyJar(FR.benny - 70 * .9, PS.s2 - 100 * .9, .85);
    if (o.passAt && between(t, o.passAt, o.passAt + .5)) { const q = arcPt(Ease.io((t - o.passAt) / .5), [FR.benny - 63, PS.s2 - 90], [FR.hazel + 70, PS.s2 - 30], 50); g += honeyJar(q[0], q[1], .85); }
    if (jarHazel) g += honeyJar(FR.hazel + 64, PS.s2 - 22, .85);
    g += A('sammy', t, { x: FR.sammy, y: PS.s2, s: .9, f: -1, mood: pray ? 'pray' : amen ? 'joy' : (o.sammyMood || 'happy'), look: lm.sammy });
    g += A('grandpa', t, { x: FR.grandpa, y: PS.st, s: .62, f: -1, look: lm.grandpa, closed: pray, happy: amen, bow: pray ? .5 : 0 });
    return g;
  }
  cut(S('b28'), t => {
    const c = camKF(t, [[S('b28'), [1060, 700, 1.0]], [W('b29', 'and', 2) - .6, [1020, 720, 1.12]]], Ease.sine);
    let inner = A('goose', t, { x: 330, y: PS.st, s: .9, f: 1, pose: 'scratch', mood: 'bliss' });
    inner += stepFriends(t, { passAt: S('b28') + .4, prayAt: S('b29') - .35 });
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });
  // b29b-b30: "...And for the Sheriff's very long neck. Amen." "Amen!" (the Sheriff, in the back, stretches his neck in bliss)
  cut(W('b29', 'and', 2) - .6, t => {
    const c = camKF(t, [[W('b29', 'and', 2) - .6, [760, 700, 1.28]], [En('b30') + .5, [770, 705, 1.32]]], Ease.sine);
    const stretch = ramp(t, W('b29', 'sheriff') - .1, 1.0, Ease.io);
    let inner = A('goose', t, { x: 330, y: PS.st, s: .9, f: 1, pose: 'scratch', mood: 'bliss', neck: stretch * 1.5 });
    inner += stepFriends(t, { passAt: S('b28') + .4, prayAt: S('b29') - .35, amenAt: S('b30') - .1 });
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });
  // b31: "I still didn't get a seed cake, though."
  cut(S('b31'), t => {
    const c = camKF(t, [[S('b31'), [FR.sammy - 30, 800, 2.0]], [En('b31') + .4, [FR.sammy - 30, 802, 2.08]]], Ease.sine);
    let inner = stepFriends(t, { passAt: S('b28') + .4, sammyMood: 'sleepy' });
    let ui = '';
    const p = pop(t, W('b31', 'seat') - .5, .5);
    if (p > 0) {
      const [hx, hy] = scr(c, FR.sammy, PS.s2 - 150);
      ui += `<g transform="translate(${f1(hx + 300)} ${f1(hy - 200)}) scale(${f2(popScale(p))})">${V2 ? cloud2(140, 96, [[-230, 150, 12], [-190, 118, 18]]) : `<circle cx="-230" cy="150" r="12" fill="${CREAM}" ${ol('4')}/><circle cx="-190" cy="118" r="18" fill="${CREAM}" ${ol('4')}/><ellipse rx="140" ry="96" fill="${CREAM}" ${ol('5')}/>`}<g transform="scale(1.7)">${ICON.seedcake(1)}</g>${txt(92, -46, '?', { size: 60, fill: TEAL, stroke: false })}</g>`;
    }
    return { svg: stepsScene(t, c, inner, { open: 1 }) + ui };
  });
  // b32a: Mrs. Turnip leans out of the door: "You know, Sammy, about that song this morning."
  cut(S('b32'), t => {
    const c = camKF(t, [[S('b32'), [1170, 690, 1.45]], [W('b32', 'id') - .2, [1180, 700, 1.5]]], Ease.sine);
    const lean = ramp(t, S('b32'), .6, Ease.out);
    let inner = stepFriends(t, { passAt: S('b28') + .4, noTurnip: true });
    inner += A('turnip', t, { x: PS.door + 30 * lean, y: PS.porch, s: 1.0, rot: 8 * lean, look: [.8, .5] });
    return { svg: stepsScene(t, c, inner, { open: 1, ring: t - S('b32') }) };
  });
  // b32b-b33: "...folks in this town who'd gladly pay a coin to hear a voice like yours." / "Pay... for my SONG?"
  cut(W('b32', 'id') - .2, t => {
    const t0 = W('b32', 'id') - .2;
    const c = camKF(t, [[t0, [1200, 740, 1.6]], [S('b33'), [FR.sammy, 790, 2.15]], [En('b33') + .4, [FR.sammy + 5, 792, 2.3]]], Ease.sine);
    let inner = stepFriends(t, { passAt: S('b28') + .4, sammyMood: t > S('b33') ? 'wonder' : 'happy', noTurnip: true });
    inner += A('turnip', t, { x: PS.door + 30, y: PS.porch, s: 1.0, rot: 8, look: [.8, .5] });
    inner += FX.notes(t, t0 + .3, FR.sammy - 10, PS.s2 - 150, 4, 7);
    const cp = pop(t, W('b32', 'coin') - .2, .5);
    if (cp > 0) { const y = PS.s2 - 250 - (t - W('b32', 'coin')) * 18; inner += `<g transform="translate(${FR.sammy - 90} ${f1(y)}) scale(${f2(popScale(cp))})">${coin(0, 0, 18, { glow: .9 })}</g>` + FX.sparkles(t, FR.sammy - 90, y, 40, 4, 27); }
    if (t > S('b33')) inner += FX.sparkles(t, FR.sammy + 14, PS.s2 - 100, 70, 6, 28);
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });
  // b34-b35: "Hmm. Someday, maybe." (a small, knowing smile)
  cut(S('b34'), t => {
    const hx = FR.grandpa - 312 * .62, hy = PS.st - 196 * .62;
    const c = camKF(t, [[S('b34'), [hx + 20, hy + 40, 2.0]], [En('b35'), [hx + 20, hy + 36, 2.15]]], Ease.sine);
    let inner = stepFriends(t, { passAt: S('b28') + .4, sammyMood: 'wonder' });
    const gl = env(t, S('b35') + .2, S('b35') + 1.1, .2, .4);
    if (gl > 0) inner += FX.star(hx - 30, hy - 40, 7, gl) + FX.sparkles(t, hx - 20, hy - 30, 60, 4, 29);
    return { svg: stepsScene(t, c, inner, { open: 1 }) };
  });

  // ═════════════ THE OWL'S DEEP DIVE (the library) ═════════════
  const LIB = { ox: 520, oy: 846 };
  function libScene(t, c, inner) { return world(c, [[.8, P('lib_back')], [1, inner + P('lib_desk')]]); }
  function owlAt(t, o = {}) {
    const swoop = prog(t, S('o00'), S('o00') + 1.6, Ease.out);
    const x = lerp(2100, LIB.ox, swoop), y = lerp(200, LIB.oy, swoop) - Math.sin(swoop * Math.PI) * 120;
    let pose = o.pose || 'gesture';
    if (swoop < 1) pose = 'present';
    return A('owl', t, { x, y, s: 1.25, pose, look: o.look || [.5, -.1], wink: o.wink, tilt: o.tilt }) + (swoop < 1 ? FX.feathers(t, S('o00') + .2, x, y - 200, 5, 21) : '');
  }
  // desk: candle, the three books that flew to her wing, an open book
  function deskProps(t, o = {}) {
    let s = `<g transform="translate(1320 846)"><rect x="-14" y="-90" width="28" height="90" rx="6" fill="${K2('#fff4dc')}" ${ol('4')}/><path d="M0 -92 q-12 -22 0 -40 q12 18 0 40z" fill="${K2('#ffc83a')}" ${ol('3')} transform="rotate(${f2(Math.sin(t * 7) * 4)} 0 -92)"/><circle cx="0" cy="-110" r="${f1(46 + Math.sin(t * 5) * 4)}" fill="url(#${HALO})" opacity=".7"/></g>`;
    s += `<g transform="translate(850 846) scale(.9)"><path d="M-120 0 L-110 -26 Q-60 -40 0 -24 Q60 -40 110 -26 L120 0 Q60 -14 0 0 Q-60 -14 -120 0Z" fill="${K2('#fbf1d6')}" ${ol('4')}/><path d="M0 -24 V0" stroke="${LN}" stroke-width="3"/>${[0, 1, 2].map(i => `<path d="M${-96 + i * 8} ${-22 + i * 6} q40 -10 80 0 M${16 + i * 6} ${-22 + i * 6} q40 -10 80 0" stroke="${K2('#b89a70')}" stroke-width="2" fill="none"/>`).join('')}</g>`;
    // three books flutter off the shelves into a stack by her wing
    const cols = ['#2f6b8f', '#a8482a', '#4f7a3a'];
    for (let i = 0; i < 3; i++) {
      const a = S('o00') + 1.0 + i * .22, p = clamp((t - a) / .8);
      const end = [680, 846 - 14 - i * 26], start = [380 + i * 260, 240 + i * 60];
      const q = p <= 0 ? null : arcPt(Ease.io(p), start, end, 120);
      if (!q) continue;
      const flap = p < 1 ? Math.sin(t * 22 + i) * 14 : 0, rot = p < 1 ? lerp(-30, 0, p) : 0;
      s += `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f2(rot)})"><rect x="-58" y="-13" width="116" height="26" rx="4" fill="${cols[i]}" ${ol('4')}/><rect x="-50" y="-7" width="100" height="14" rx="2" fill="${K2('#fbf1d6')}" opacity=".9"/>${p < 1 ? `<path d="M-58 -13 l${f1(-20)} ${f1(-16 - flap)} M58 -13 l20 ${f1(-16 + flap)}" stroke="${LN}" stroke-width="4"/>` : ''}</g>`;
    }
    if (!o.noGift) s += giftBox(t, 0);
    return s;
  }
  // a screen-space board (parchment) on the right of the frame
  const BX = 1330;
  function board(y0 = 70, h = 830, w = 1100) { if (V2) return FX.parch(BX, y0 + h / 2, w, h, '', 1); return `<rect x="${BX - w / 2}" y="${y0}" width="${w}" height="${h}" rx="30" fill="${K2('#fbf1d6')}" ${ol('6')}${FSH}/><rect x="${BX - w / 2 + 20}" y="${y0 + 20}" width="${w - 40}" height="${h - 40}" rx="20" fill="none" stroke="${K2('#c9961e')}" stroke-width="3"/>`; }
  const kicker = (y, s) => txt(BX, y, s, { size: 30, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 5 });
  // a source shown as its book: a closed cloth-bound volume with the title and year on the cover (no portraits of people)
  function bookCover(x, y, w, h, lines, year, col, p, rot = 0) {
    if (p <= 0) return '';
    const F = 'Fraunces', iw = w - 64;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${f2(popScale(Math.min(1, p)))})">`;
    g += `<rect x="${f1(-w / 2 + 8)}" y="${f1(-h / 2 + 12)}" width="${w}" height="${h}" rx="12" fill="${SHD}" opacity=".22"/>`;
    g += `<rect x="${f1(w / 2 - 14)}" y="${f1(-h / 2 + 8)}" width="22" height="${h - 14}" rx="4" fill="${K2('#fbf1d6')}" ${ol('4')}/>${[0, 1, 2, 3].map(i => `<path d="M${f1(w / 2 - 10 + i * 4.5)} ${f1(-h / 2 + 16)} V${f1(h / 2 - 12)}" stroke="${K2('#d9c49a')}" stroke-width="1.6"/>`).join('')}`;
    g += `<rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${w}" height="${h}" rx="12" fill="${col}" ${ol('5')}/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="26" height="${h}" rx="10" fill="${SHD}" opacity=".18"/>`;
    g += `<rect x="${f1(-w / 2 + 38)}" y="${f1(-h / 2 + 18)}" width="${w - 56}" height="${h - 36}" rx="6" fill="none" stroke="${K2('#e0b858')}" stroke-width="3"/>`;
    const lh = 38, top = -h / 2 + 34 + (h - 140 - lines.length * lh) / 2;
    lines.forEach((ln, i) => { const fs = Math.max(28, fitSize(ln, iw, 32, F, 900)); g += txt(13, top + (i + 1) * lh - 8, ln, { size: fs, font: F, weight: 900, fill: CREAM, stroke: false }); });
    g += `<path d="M${f1(13 - 40)} ${f1(h / 2 - 82)} H${f1(13 + 40)}" stroke="${K2('#e0b858')}" stroke-width="3"/><circle cx="13" cy="${f1(h / 2 - 82)}" r="5" fill="${K2('#e0b858')}"/>`;
    g += txt(13, h / 2 - 38, year, { size: 32, font: 'Nunito', weight: 900, fill: '#f2d48a', stroke: false, ls: 2 });
    return g + `</g>`;
  }
  const BOOK_SMITH = [['The Wealth', 'of Nations'], '1776', V2 ? PAL2.tealDk : '#2f5f73'], BOOK_JEVONS = [['Money', 'and the', 'Mechanism', 'of Exchange'], '1875', V2 ? PAL2.plumDk : '#7a4232'];

  // (the camera sits high so the Owl lands below the segment card, not behind it)
  cut(S('o00'), t => libScene(t, camKF(t, [[S('o00'), [960, 470, 1.0]], [S('o01'), [950, 480, 1.02]]], Ease.sine), deskProps(t) + owlAt(t)) + FX.segCard("Owl's Deep Dive", 'The Three Jobs of Money', prog(t, S('o00') - .1, S('o01') + 1.6, Ease.lin)));
  // o01: "Sources at the ready! Big kids and grown-ups, this one's for you. Sprouts, stay close, because at the end there's a sea creature with a very funny name."
  cut(S('o01'), t => {
    let s = libScene(t, camKF(t, [[S('o01'), [950, 480, 1.02]], [S('o01') + 1.6, [930, 520, 1.07]], [En('o01'), [770, 640, 1.3]]], Ease.sine), deskProps(t) + owlAt(t, { pose: t < W('o01', 'sprouts') ? 'gesture' : 'present', look: [.6, -.1] }));
    const a = pin(t, W('o01', 'big') - .1, W('o01', 'sprouts') + .8);
    if (a > 0) s += `<g opacity="${f2(a)}">${tile(1380, 300, 660, 200, `<g transform="translate(-232 0)"><circle r="58" fill="${K2('#e8f0d8')}" ${ol('4')}/><path d="M0 40 V-10" stroke="${K2('#5f9a3c')}" stroke-width="8"/><path d="M0 -6 q-36 -8 -40 -40 q30 2 40 40z M0 -16 q34 -14 38 -44 q-30 4 -38 44z" fill="${K2('#7ab85a')}" ${ol('3')}/></g>` + txt(52, -16, 'For Saplings & Oaks', { size: 42, fill: BROWN, stroke: false, max: 420 }) + txt(52, 40, '(and curious grown-ups)', { size: 32, font: 'Nunito', weight: 800, fill: TEAL, stroke: false, max: 420 }), 1)}</g>`;
    const g = pop(t, W('o01', 'sea') - .4, .6);
    if (g > 0) {
      s += `<g transform="translate(1380 400) scale(${f2(popScale(g))})"><circle r="150" fill="${K2('#dcefee')}" ${ol('6')}/><circle r="132" fill="none" stroke="${K2('#9cc7c4')}" stroke-width="3"/>`;
      for (let i = 0; i < 4; i++) { const k = ((t * .5 + i * .25) % 1); s += `<circle cx="${f1(-60 + i * 40)}" cy="${f1(70 - k * 160)}" r="${f1(6 + i * 2)}" fill="none" stroke="${K2('#7fb3b0')}" stroke-width="3" opacity="${f2(1 - k)}"/>`; }
      s += `<g transform="translate(0 40) scale(1.5) rotate(${f2(Math.sin(t * 2) * 4)})">${CH.cowrie({ t, peek: 0 })}</g>${V2 ? txt(84, -40, '?', { size: 96, fill: PAL2.ochreDk, stroke: false }) : txt(84, -40, '?', { size: 96, fill: '#f2a83a', sw: 12 })}</g>`;
      s += pill(1380, 612, 'Sprouts: a surprise at the end!', { size: 38, font: 'Nunito', op: g });
    }
    return s;
  });
  // o02-o06: money does three jobs (one board, filled job by job on the words)
  const JOBS = [
    { title: 'Medium of exchange', sub: 'a go-between', key: 'o03', w: 'medium', w2: 'go' },
    { title: 'Unit of account', sub: 'a shared measuring stick', key: 'o04', w: 'unit', w2: 'shared' },
    { title: 'Store of value', sub: 'it keeps until tomorrow', key: 'o05', w: 'store', w2: 'keeps' },
  ];
  // job icons (drawn ~120 px)
  const jobIcon = [
    t => V2 ? `<path d="M-46 -8 A48 40 0 0 1 40 -22" stroke="${PAL2.ochreDk}" stroke-width="7" fill="none"/><path d="M46 -30 L44 -8 L24 -20Z" fill="${PAL2.ochreDk}"/><path d="M46 16 A48 40 0 0 1 -40 30" stroke="${PAL2.tealDk}" stroke-width="7" fill="none"/><path d="M-46 38 L-44 16 L-24 28Z" fill="${PAL2.tealDk}"/>${coin(0, 4 + Math.sin(t * 3) * 3, 19)}` : `<path d="M-52 22 Q-40 4 -10 8 L14 10 Q22 12 20 18 Q18 24 8 24 L-6 24" fill="${K2('#f6d4b0')}" ${ol('4')}/><path d="M52 -14 Q40 -32 12 -28 L-12 -26 Q-20 -24 -18 -18 Q-16 -12 -8 -12 L6 -12" fill="${K2('#e8b890')}" ${ol('4')}/>${coin(0, -46 + Math.sin(t * 3) * 4, 17)}<path d="M-40 -40 q-14 18 0 34 M40 4 q14 -18 0 -34" stroke="${K2('#b8863a')}" stroke-width="4" fill="none"/>`,
    t => `<rect x="-58" y="-16" width="116" height="34" rx="6" fill="${K2('#f4dc8a')}" ${ol('4')}/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${-48 + i * 13.7} -16 v${i % 2 ? 10 : 18}" stroke="${LN}" stroke-width="2.5"/>`).join('')}${coin(-30, -44, 13)}${coin(0, -44, 13)}${coin(30, -44, 13)}`,
    t => `<path d="M-40 -34 H40 L34 40 Q0 50 -34 40Z" fill="${K2('#e8f1f4')}" fill-opacity=".85" ${ol('4')}/><path d="M-44 -40 H44 V-30 H-44Z" fill="${K2('#c8955a')}" ${ol('4')}/>${coin(-14, 26, 13)}${coin(12, 24, 13)}${coin(-2, 6, 13)}${coin(-16, -10, 13)}${coin(12, -12, 13)}`,
  ];
  function jobsBoard(t) {
    let s = board(60, 850);
    s += kicker(124, "MONEY'S THREE JOBS");
    const three = pop(t, W('o02', 'three') - .15, .5);
    JOBS.forEach((j, i) => {
      const y = 280 + i * 225, x0 = BX - 520;
      const nb = pop(t, W('o02', 'three') - .1 + i * .15, .4);
      const at = W(j.key, j.w) - .2, p = pop(t, at, .5);
      // numbered slot (waiting), then the filled row
      if (nb > 0 && p <= 0) s += `<g opacity="${f2(nb * .6)}"><rect x="${x0}" y="${y - 90}" width="1040" height="190" rx="22" fill="none" stroke="${K2('#c9a46a')}" stroke-width="4" stroke-dasharray="14 10"/></g>`;
      const badge = nb > 0 ? `<g transform="translate(${x0 + 4} ${y - 86}) scale(${f2(popScale(nb))})"><circle r="30" fill="${TEAL}" ${ol('4')}/>${txt(0, 14, String(i + 1), { size: 40, fill: CREAM, stroke: false })}</g>` : '';
      if (p <= 0) { s += badge; return; }
      const focus = env(t, at, En(j.key) + .1, .4, .5) * (i < 2 || t < S('o06') ? 1 : 1);
      s += `<g transform="translate(${BX} ${y}) scale(${f2(popScale(p) * (1 + .03 * focus))}) translate(${-BX} ${-y})">`;
      s += V2 ? `<rect x="${x0}" y="${y - 90}" width="1040" height="190" rx="22" fill="${focus > .05 ? STYLE.mix(PAL2.paper, PAL2.honeyLit, .3) : PAL2.paper}"/><rect x="${x0 + 6}" y="${y - 84}" width="1028" height="178" rx="17" fill="none" stroke="${PAL2.ochreLit}" stroke-width="2.5"/>`
        : `<rect x="${x0}" y="${y - 90}" width="1040" height="190" rx="22" fill="${focus > .05 ? '#fff6dc' : '#fffaf0'}" ${ol('4')}/>`;
      s += chip(x0 + 112, y, 70, jobIcon[i](t), 1, { bg: '#fff0c8' });
      s += txt(x0 + 210, y - 14, j.title, { size: 50, anchor: 'start', fill: BROWN, stroke: false, max: 480 });
      const sp = ramp(t, W(j.key, j.w2) - .2, .4);
      if (sp > 0) s += `<g opacity="${f2(sp)}">${txt(x0 + 212, y + 44, j.sub, { size: 34, font: 'Nunito', weight: 800, anchor: 'start', fill: INK, stroke: false, max: 470 })}</g>`;
      // the little proof on the right of each row
      const mx = x0 + 860;
      if (i === 0) {
        const m = ramp(t, W('o03', 'sheriff') - .3, .4);
        if (m > 0) {
          const hop = ((t - W('o03', 'sheriff')) * .7) % 1;
          s += `<g opacity="${f2(m)}">${chip(mx - 110, y, 52, backScratcher(4, 50, .45, 20), 1)}${chip(mx + 110, y, 52, honeyJar(0, 26, .85), 1)}${coin(lerp(mx - 60, mx + 60, Ease.io(hop)), y - 26 - Math.sin(hop * Math.PI) * 40, 18, { glow: .5 })}</g>`;
        }
      }
      if (i === 1) {
        const m = ramp(t, W('o04', 'broom') - .3, .4), nx = ramp(t, W('o04', 'not') - .2, .4);
        if (m > 0) s += `<g opacity="${f2(m)}"><g transform="translate(${mx - 130} ${y + 66}) scale(.3)">${PROP.broom(0, 0, 1)}</g>${txt(mx - 60, y - 12, '=', { size: 50, fill: BROWN, stroke: false })}${coin(mx + 4, y - 26, 20)}${coin(mx + 52, y - 26, 20)}${txt(mx + 28, y + 34, '2 coins', { size: 30, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
        if (nx > 0) s += `<g opacity="${f2(nx)}" transform="translate(${mx + 14} ${y + 70})">${txt(0, 0, 'not 3 nails + string', { size: 28, font: 'Nunito', weight: 800, fill: TERRA, stroke: false })}<path d="M-126 -10 H126" stroke="${TERRA}" stroke-width="4"/></g>`;
      }
      if (i === 2) {
        const m = ramp(t, W('o05', 'keeps') - .3, .4), sp2 = ramp(t, W('o05', 'spoiling') - .1, .6, Ease.io);
        if (m > 0) s += `<g opacity="${f2(m)}">${coin(mx - 110, y - 10, 30, { glow: .5 })}${txt(mx - 110, y + 60, 'keeps', { size: 30, font: 'Nunito', weight: 900, fill: SAGE, stroke: false })}<g transform="translate(${mx + 90} ${y + 26})">${PROP.berry(0, 0, 1.1, sp2)}</g>${txt(mx + 90, y + 60, sp2 > .5 ? 'spoils' : 'berry', { size: 30, font: 'Nunito', weight: 900, fill: sp2 > .5 ? TERRA : INK, stroke: false })}</g>`;
      }
      s += `</g>` + badge;
    });
    return s;
  }
  cut(S('o02'), t => {
    const pose = between(t, W('o03', 'medium') - .3, W('o03', 'medium') + 1.2) || between(t, W('o04', 'unit') - .3, W('o04', 'unit') + 1.2) || between(t, W('o05', 'store') - .3, W('o05', 'store') + 1.2) ? 'point' : 'gesture';
    let s = libScene(t, camKF(t, [[S('o02'), [860, 610, 1.3]], [En('o06'), [840, 620, 1.34]]], Ease.sine), deskProps(t) + owlAt(t, { pose, look: [1, -.2] }));
    s += jobsBoard(t);
    return s;
  });
  // o07: Jevons names barter's headache: the "double coincidence" (shown by his book, not a portrait)
  cut(S('o07'), t => {
    let s = libScene(t, camKF(t, [[S('o07'), [860, 610, 1.3]], [En('o07'), [880, 600, 1.33]]], Ease.sine), deskProps(t) + owlAt(t, { pose: t > W('o07', 'double') - .3 ? 'present' : 'gesture', look: [1, -.1] }));
    s += board(70, 800);
    s += kicker(134, "BARTER'S HEADACHE");
    const p = pop(t, W('o07', 'william') - .3, .5);
    if (p > 0) {
      s += bookCover(BX - 335, 326, 262, 300, BOOK_JEVONS[0], BOOK_JEVONS[1], BOOK_JEVONS[2], p, -3);
      s += `<g opacity="${f2(p)}">${txt(BX - 140, 300, 'William Stanley Jevons', { size: 48, anchor: 'start', fill: BROWN, stroke: false, max: 600 })}${txt(BX - 138, 356, 'British economist · 1835–1882', { size: 32, font: 'Nunito', weight: 800, anchor: 'start', fill: TEAL, stroke: false, max: 600 })}</g>`;
    }
    const hd = pop(t, W('o07', 'headache') - .2, .5);
    if (hd > 0) s += `<g transform="translate(${BX} 628) scale(${f2(popScale(hd))})">${PROP.arrowsTriangle(-330, 0, 70, 1, { together: true, q: 1, t, qs: .5 })}${txt(-180, 14, 'barter gets stuck', { size: 38, font: 'Nunito', weight: 800, anchor: 'start', fill: INK, stroke: false })}</g>`;
    const dc = pop(t, W('o07', 'double') - .15, .5);
    if (dc > 0) s += pill(BX, 740, 'every trade needs a “double coincidence”', { size: 40, k: popScale(dc), max: 940 });
    s += FX.source(['W. Stanley Jevons (1875)', 'Money and the Mechanism of Exchange'], clamp((t - S('o07') - 1.0) / 11.5));
    return s;
  });
  // o08: the double coincidence of wants: I want what you have AND you want what I have, at the same time
  cut(S('o08'), t => {
    let s = libScene(t, camKF(t, [[S('o08'), [880, 600, 1.33]], [En('o08'), [870, 610, 1.36]]], Ease.sine), deskProps(t) + owlAt(t, { pose: 'gesture', look: [1, -.1] }));
    s += board(70, 830);
    const hp = pop(t, W('o08', 'double') - .2, .5);
    if (hp > 0) s += pill(BX, 150, 'the double coincidence of wants', { size: 44, k: popScale(hp), max: 980 });
    const L = [BX - 300, 470], Rr = [BX + 300, 470];
    const tp = pop(t, S('o08') + .1, .5);
    // two traders: Benny has back scratchers and wants honey; Bea has honey and wants a back scratcher
    s += medal(L[0], L[1], 92, face('benny', t, { mood: 'happy', look: [.8, 0] }, 8, -200, .9), tp);
    s += medal(Rr[0], Rr[1], 92, face('bea', t, { mood: 'happy', look: [-.8, 0], f: -1 }, -11, -74, 1.7), tp);
    if (tp > 0) {
      s += `<g opacity="${f2(tp)}">${txt(L[0], L[1] + 140, 'has:', { size: 30, font: 'Nunito', weight: 800, fill: INK, stroke: false })}${txt(Rr[0], Rr[1] + 140, 'has:', { size: 30, font: 'Nunito', weight: 800, fill: INK, stroke: false })}</g>`;
      s += chip(L[0], L[1] + 220, 56, backScratcher(4, 54, .48, 20), tp) + chip(Rr[0], Rr[1] + 220, 56, honeyJar(0, 28, .95), tp);
    }
    // thought bubbles: what each one wants
    const BF = V2 ? PAL2.paper2 : CREAM;   // in style 2 the thought bubbles are a deeper paper so they read on the cream card
    const bub = (x, y, inner, p, side) => p <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${f2(popScale(p))})"><circle cx="${side * -70}" cy="78" r="10" fill="${BF}" ${ol('3.5')}/><circle cx="${side * -48}" cy="56" r="15" fill="${BF}" ${ol('3.5')}/><ellipse rx="78" ry="56" fill="${BF}" ${ol('4.5')}/>${inner}</g>`;
    const w1 = W('o08', 'i') - .2, w2 = W('o08', 'and') - .1, w3 = W('o08', 'same') - .3;
    s += bub(L[0] + 170, L[1] - 150, honeyJar(0, 26, .85), pop(t, w1, .45), 1);
    s += bub(Rr[0] - 170, Rr[1] - 150, backScratcher(6, 44, .42, 24), pop(t, w2, .45), -1);
    // arrows light up as each "want" is met
    s += curveArrow([Rr[0] - 70, Rr[1] + 200], [L[0] + 230, L[1] - 120], 80, ramp(t, w1 + .4, .6), '#c99a3a', 6);
    s += curveArrow([L[0] + 70, L[1] + 200], [Rr[0] - 230, Rr[1] - 120], -80, ramp(t, w2 + .4, .6), '#c99a3a', 6);
    s += check(L[0] + 250, L[1] - 190, 1, pop(t, w1 + .9, .4)) + check(Rr[0] - 250, Rr[1] - 190, 1, pop(t, w2 + .9, .4));
    const ck = pop(t, w3, .5);
    if (ck > 0) s += `<g transform="translate(${BX} 520) scale(${f2(popScale(ck))})">${ICON.clock(1.3)}<path d="M0 0 L${f1(Math.cos(t * 4) * 30)} ${f1(Math.sin(t * 4) * 30)}" stroke="${TERRA}" stroke-width="5"/></g>` + pill(BX, 640, 'at the same time!', { size: 36, font: 'Nunito', k: popScale(ck) });
    return s;
  });
  // o09: Adam Smith described the same tangle a century earlier (1776 ... 1875)
  cut(S('o09'), t => {
    let s = libScene(t, camKF(t, [[S('o09'), [870, 610, 1.33]], [En('o09') + .4, [880, 605, 1.35]]], Ease.sine), deskProps(t) + owlAt(t, { pose: 'present', look: [1, -.1] }));
    s += board(110, 700);
    s += kicker(174, 'THE SAME TANGLE');
    const a = pop(t, W('o09', 'adam') - .3, .5), b = pop(t, S('o09') - .2, .5), cen = ramp(t, W('o09', 'century') - .3, .8, Ease.io);
    const L = BX - 290, Rr = BX + 290;
    s += bookCover(L, 362, 262, 270, BOOK_SMITH[0], BOOK_SMITH[1], BOOK_SMITH[2], a, -3) + bookCover(Rr, 362, 262, 270, BOOK_JEVONS[0], BOOK_JEVONS[1], BOOK_JEVONS[2], b, 3);
    if (a > 0) s += `<g opacity="${f2(a)}">${txt(L, 550, 'Adam Smith', { size: 44, fill: BROWN, stroke: false })}${txt(L, 590, 'Scottish · 1723–1790', { size: 30, font: 'Nunito', weight: 800, fill: TEAL, stroke: false })}</g>`;
    if (b > 0) s += `<g opacity="${f2(b)}">${txt(Rr, 550, 'W. S. Jevons', { size: 44, fill: BROWN, stroke: false })}${txt(Rr, 590, 'British · 1835–1882', { size: 30, font: 'Nunito', weight: 800, fill: TEAL, stroke: false })}</g>`;
    if (cen > 0) {
      s += `<path d="M${L} 660 H${f1(lerp(L, Rr, cen))}" stroke="${K2('#b8863a')}" stroke-width="8"/><circle cx="${L}" cy="660" r="12" fill="${TEAL}" ${ol('3')}/>${cen > .98 ? `<circle cx="${Rr}" cy="660" r="12" fill="${TEAL}" ${ol('3')}/>` : ''}`;
      s += `<g opacity="${f2(cen)}">${txt(L, 720, '1776', { size: 40, fill: BROWN, stroke: false })}${txt(Rr, 720, '1875', { size: 40, fill: BROWN, stroke: false })}${txt(BX, 640, 'a century', { size: 36, font: 'Caveat', weight: 700, fill: TEAL, stroke: false })}</g>`;
    }
    s += FX.source(['Adam Smith (1776)', 'The Wealth of Nations, Book I, Chapter 4'], clamp((t - S('o09') - .4) / (En('o09') - S('o09') + 1.8)));
    return s;
  });
  // o10: the story of money, an illustrated timeline (barter, weighed silver, cowries, Lydian coins, Song jiaozi)
  cut(S('o10'), t => {
    let s = libScene(t, [880, 610, 1.3], deskProps(t) + owlAt(t, { pose: 'gesture' })) + `<rect width="1920" height="1080" fill="${K2('#2a1a10')}" opacity="${f2(.42 * ramp(t, S('o10') - .2, .5))}"/>`;
    s += pill(960, 120, 'THE STORY OF MONEY', { size: 38, font: 'Nunito', ls: 5, col: TEAL, op: ramp(t, S('o10') - .2, .5) });
    const ST = [
      { at: S('o10') + .25, title: 'Barter', sub: ['things for things'], icon: () => `<g transform="translate(-58 30) scale(.5)">${PROP.acornPile(0, 0, 1, 5)}</g><g transform="translate(62 34) scale(.42)">${PROP.berryBasket(0, 0, 1)}</g><path d="M-24 -48 h48 M24 -48 l-10 -8 M24 -48 l-10 8 M24 -30 h-48 M-24 -30 l10 -8 M-24 -30 l10 8" stroke="${K2('#b8863a')}" stroke-width="5" fill="none"/>` },
      { at: W('o10', 'remarkable') - .1, title: 'Silver by weight', sub: ['weighed on', 'a scale'], icon: () => `<g transform="translate(0 70) scale(.42)">${PROP.ancientScale(0, 0, 1, .35, { left: PROP.hacksilver(0, 0, .8, 5, 3) })}</g>` },
      { at: Wq('o10', 'cowery', .2) - .15, title: 'Cowrie shells', sub: ['Africa, South Asia', 'and China'], icon: () => `${PROP.cowrieShell(-50, 10, .62, -20)}${PROP.cowrieShell(48, 0, .62, 16, { under: true })}${PROP.cowrieShell(0, 46, .62, 80)}` },
      { at: Wq('o10', 'china', .37) + .25, title: 'First coins', sub: ['Lydia, about', '2,600 years ago'], icon: () => `${PROP.electrum(-34, 6, .82, { stamped: 1, rot: -10 })}${PROP.electrum(40, 30, .7, { stamped: 1, rot: 14 })}` },
      { at: W('o10', 'song') - .2, title: 'Paper money', sub: ['Song China,', '11th century'], icon: () => PROP.jiaozi(0, 10, .58, { rot: -4 }) },
    ];
    // the line through time
    const lp = ramp(t, S('o10') - .1, 1.0, Ease.io);
    s += `<path d="M120 860 H${f1(lerp(120, 1820, lp))}" stroke="${K2('#e8c878')}" stroke-width="10"/>`;
    if (lp > .98) s += `<path d="M1840 860 l-26 -16 v32Z" fill="${K2('#e8c878')}"/>`;
    s += `<g opacity="${f2(lp)}">${txt(130, 910, 'long ago', { size: 30, font: 'Caveat', weight: 700, fill: '#f4e6c4', stroke: false, anchor: 'start' })}${txt(1790, 910, 'today', { size: 30, font: 'Caveat', weight: 700, fill: '#f4e6c4', stroke: false, anchor: 'end' })}</g>`;
    ST.forEach((st, i) => {
      const p = pop(t, st.at, .5); if (p <= 0) return;
      const x = 230 + i * 365, y = 510;
      s += `<g opacity="${f2(clamp(p * 2))}"><path d="M${x} ${y + 245} V860" stroke="${K2('#e8c878')}" stroke-width="5"/><circle cx="${x}" cy="860" r="14" fill="${TEAL}" ${ol('4')}/></g>`;
      let inner = `<g transform="translate(0 -92)">${st.icon()}</g>`;
      inner += txt(0, 88, st.title, { size: 40, fill: BROWN, stroke: false, max: 290 });
      st.sub.forEach((ln, k) => inner += txt(0, 134 + k * 36, ln, { size: 30, font: 'Nunito', weight: 800, fill: INK, stroke: false, max: 300 }));
      s += FX.parch(x, y, 330, 480, inner, p);
    });
    // "jiaozi" (said "jyow-zuh")
    const jz = pop(t, Wq('o10', 'jiaozu', .97) - .2, .5);
    if (jz > 0) s += `<g transform="translate(1690 198) scale(${f2(popScale(jz))})">${V2 ? capsule(300, 104) : `<rect x="-150" y="-52" width="300" height="104" rx="52" fill="${CREAM}" ${ol('5')}/>`}${txt(0, 0, 'jiaozi', { size: 50, font: 'IM Fell English', weight: 400, italic: true, fill: BROWN, stroke: false })}${txt(0, 36, '(jyow-zuh)', { size: 28, font: 'Nunito', weight: 800, fill: TEAL, stroke: false })}</g>`;
    return s;
  });
  // o11: Myth or Fact? "Roman soldiers were paid in salt, which is where we get the word 'salary.'"
  function mythCard(t, o = {}) {
    let s = board(70, 830);
    s += `<g transform="translate(${BX} 160)"><rect x="-300" y="-48" width="250" height="96" rx="20" fill="${K2('#f3d6c8')}" ${ol('5')}/>${txt(-175, 18, 'MYTH', { size: 50, fill: TERRA, stroke: false })}${txt(0, 14, 'or', { size: 44, font: 'Caveat', weight: 700, fill: INK, stroke: false })}<rect x="50" y="-48" width="250" height="96" rx="20" fill="${K2('#dbe8cc')}" ${ol('5')}/>${txt(175, 18, 'FACT', { size: 50, fill: SAGE, stroke: false })}</g>`;
    s += `<g transform="translate(${BX - 340} 420)">${PROP.saltBowl(0, 70, 1.15)}</g>`;
    // a Roman soldier's crested helmet (simple icon)
    const hk = o.helm === undefined ? 1 : o.helm;
    if (hk > 0) s += `<g transform="translate(${BX - 340} 292) scale(${f2(popScale(Math.min(1, hk)))})"><path d="M-54 -40 C-44 -100 44 -100 54 -40 L38 -40 C30 -78 -30 -78 -38 -40Z" fill="${K2('#b8582e')}"/>${[-36, -20, -4, 12, 28].map(k => `<path d="M${k} ${-78 + Math.abs(k) * .3} l3 22" stroke="${K2('#8e3e1e')}" stroke-width="3"/>`).join('')}<path d="M-46 18 C-48 -30 -26 -50 0 -50 C26 -50 48 -30 46 18Z" fill="${K2('#d9a54a')}"/><path d="M-12 -48 C-28 -40 -38 -20 -40 10" stroke="${K2('#f0cc7a')}" stroke-width="6" fill="none"/><rect x="-52" y="8" width="104" height="14" rx="5" fill="${K2('#b8863a')}"/><path d="M-42 22 L-36 62 L-18 58 L-22 22Z M42 22 L36 62 L18 58 L22 22Z" fill="${K2('#c9953e')}"/></g>`;
    return s;
  }
  cut(S('o11'), t => {
    let s = libScene(t, camKF(t, [[S('o11'), [860, 610, 1.3]], [En('o11'), [870, 600, 1.33]]], Ease.sine), deskProps(t) + owlAt(t, { pose: t < W('o11', 'roman') ? 'present' : 'gesture', look: [1, -.1] }));
    const p = pop(t, W('o11', 'myth') - .3, .5);
    if (p > 0) s += `<g transform="translate(${BX} 480) scale(${f2(popScale(p))}) translate(${-BX} -480)">${mythCard(t, { helm: pop(t, W('o11', 'roman') - .2, .5) })}</g>`;
    const q = ramp(t, W('o11', 'roman') - .1, .5);
    if (q > 0) {
      const lines = ['“Roman soldiers were paid in salt,', 'which is where we get', 'the word ‘salary.’”'];
      lines.forEach((ln, i) => s += `<g opacity="${f2(clamp(q * 3 - i * .6))}">${txt(BX + 150, 320 + i * 62, ln, { size: 42, font: 'Fraunces', weight: 700, fill: BROWN, stroke: false, italic: true, max: 600 })}</g>`);
      const sal = pop(t, W('o11', 'salary') - .2, .5);
      if (sal > 0) s += `<g transform="translate(${BX + 150} 600) scale(${f2(popScale(sal))})">${txt(0, 0, 'salary', { size: 66, fill: TEAL, stroke: false })}<path d="M-110 16 H110" stroke="${TEAL}" stroke-width="5"/></g>`;
    }
    return s;
  });
  // o12: salarium really is related to sal (salt)... but no solid evidence soldiers were paid in salt
  cut(S('o12'), t => {
    let s = libScene(t, camKF(t, [[S('o12'), [870, 600, 1.33]], [En('o12'), [880, 610, 1.36]]], Ease.sine), deskProps(t) + owlAt(t, { pose: t > W('o12', 'but') ? 'book' : 'gesture', look: [1, -.1] }));
    s += mythCard(t);
    const r1 = pop(t, W('o12', 'latin') - .2, .5), r2 = pop(t, W('o12', 'sal') - .2, .5), rel = pop(t, W('o12', 'related') - .1, .45);
    if (r1 > 0) s += `<g transform="translate(${BX + 150} 330) scale(${f2(popScale(r1))})">${txt(0, 0, 'salarium', { size: 64, font: 'IM Fell English', weight: 400, italic: true, fill: BROWN, stroke: false })}${txt(0, 40, 'Latin', { size: 28, font: 'Nunito', weight: 800, fill: TEAL, stroke: false })}</g>`;
    if (r2 > 0) s += arrow(BX + 150, 390, BX + 150, 440, '#b8863a', 6, 1) + `<g transform="translate(${BX + 150} 500) scale(${f2(popScale(r2))})">${txt(0, 0, 'sal = salt', { size: 56, font: 'IM Fell English', weight: 400, italic: true, fill: BROWN, stroke: false })}</g>`;
    if (rel > 0) s += check(BX + 400, 470, 1.1, rel) + `<g opacity="${f2(rel)}">${txt(BX + 400, 535, 'related!', { size: 30, font: 'Nunito', weight: 900, fill: SAGE, stroke: false })}</g>`;
    const ev = pop(t, W('o12', 'historians') - .2, .5), none = pop(t, W('o12', 'no') - .1, .5);
    if (ev > 0) {
      s += `<g transform="translate(${BX + 150} 700) scale(${f2(popScale(ev))})"><rect x="-300" y="-80" width="600" height="160" rx="18" fill="${K2('#fffaf0')}" ${ol('4')}/>${txt(0, -26, 'Soldiers paid in salt?', { size: 40, fill: BROWN, stroke: false, max: 540 })}`;
      if (none > 0) s += `<g opacity="${f2(none)}"><g transform="translate(-180 34) rotate(-20)"><circle r="26" fill="${K2('#e8f1f4')}" ${ol('5')}/><path d="M18 18 L40 40" stroke="${LN}" stroke-width="9"/></g>${txt(40, 46, 'no solid evidence', { size: 36, font: 'Nunito', weight: 900, fill: TERRA, stroke: false })}</g>`;
      s += `</g>`;
    }
    return s;
  });
  // o13: "Verdict: unproven. Take it with a grain of... well, you know."
  cut(S('o13'), t => {
    const wink = t > W('o13', 'you') - .1 && t < En('o13') + .3;
    let s = libScene(t, camKF(t, [[S('o13'), [860, 610, 1.33]], [En('o13'), [800, 640, 1.42]]], Ease.sine), deskProps(t) + owlAt(t, { pose: wink ? 'wink' : 'gesture', wink, look: [1, -.1] }));
    s += mythCard(t);
    s += `<g opacity=".35">${txt(BX + 150, 360, 'salarium  ←  sal', { size: 50, font: 'IM Fell English', weight: 400, italic: true, fill: BROWN, stroke: false })}</g>`;
    const v = pop(t, W('o13', 'verdict') - .2, .45);
    if (v > 0) s += `<g opacity="${f2(v)}">${txt(BX + 150, 480, 'Verdict:', { size: 44, font: 'Nunito', weight: 900, fill: INK, stroke: false })}</g>`;
    const st = ramp(t, S('o13') + 1.0 - .12, .3, Ease.lin);
    if (st > 0) {
      const k = lerp(1.7, 1, Ease.out(st));
      s += `<g transform="translate(${BX + 150} 610) rotate(-6) scale(${f2(k)})" opacity="${f2(clamp(st * 3) * .94)}"><rect x="-250" y="-66" width="500" height="132" rx="16" fill="${CREAM}" fill-opacity=".6" stroke="${TERRA}" stroke-width="10"/><rect x="-234" y="-50" width="468" height="100" rx="10" fill="none" stroke="${TERRA}" stroke-width="3"/>${txt(0, 26, 'UNPROVEN', { size: 74, fill: TERRA, stroke: false, max: 440, ls: 3 })}</g>`;
    }
    // a single grain of salt tumbles out of the bowl
    const gr = ramp(t, W('o13', 'grain') - .2, 1.4, Ease.in);
    if (gr > 0 && gr < 1) { const x = BX - 300 + gr * 40, y = 470 + gr * 260; s += `<rect x="${f1(x - 6)}" y="${f1(y - 6)}" width="12" height="12" rx="2" fill="${K2('#fbfbf6')}" ${ol('2.5')} transform="rotate(${f2(gr * 500)} ${f1(x)} ${f1(y)})"/>`; }
    const gp = pop(t, W('o13', 'grain') - .1, .5);
    if (gp > 0) s += pill(BX - 300, 760, 'a grain of salt!', { size: 34, font: 'Caveat', weight: 700, k: popScale(gp) });
    return s;
  });
  // o14: Oaks: money keeps its value only when it's limited and trusted. "What makes people trust this?"
  cut(S('o14'), t => {
    const q = t > W('o14', 'banknote') - .3;
    let s = libScene(t, camKF(t, [[S('o14'), [860, 610, 1.3]], [En('o14'), [870, 600, 1.33]]], Ease.sine), deskProps(t) + owlAt(t, { pose: q ? 'present' : 'gesture', look: [1, -.1] }));
    s += board(70, 830);
    const oak = pop(t, S('o14') - .1, .45);
    if (oak > 0) s += `<g transform="translate(${BX - 420} 150) scale(${f2(popScale(oak))})"><circle r="44" fill="${K2('#e8f0d8')}" ${ol('4')}/><g transform="scale(.5)">${acorn(0, 0, 1)}</g></g><g opacity="${f2(oak)}">${txt(BX - 360, 164, 'FOR OAKS', { size: 32, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 4, anchor: 'start' })}</g>`;
    if (!q) {
      // Fox Bucks, printed without limit, blow away...
      const fb = pop(t, W('o14', 'felix') - .2, .5);
      if (fb > 0) { s += `<g opacity="${f2(fb)}">`; for (let i = 0; i < 6; i++) { const a = (t - W('o14', 'felix')) * .9 + i * .5, k = a % 2.4; s += PROP.bill(BX - 320 + k * 260 + i * 12, 330 - k * 60 + Math.sin(a * 3 + i) * 24 + (i % 3) * 40, .7, Math.sin(a * 2 + i) * 40, { flip: .35 + .65 * Math.abs(Math.cos(a * 3 + i)), op: clamp((2.4 - k) * 1.5) * clamp(k * 3) }); } s += `</g>${txt(BX - 200, 470, 'Fox Bucks: printed without limit', { size: 30, font: 'Nunito', weight: 800, fill: INK, stroke: false, max: 420 })}`; }
      // ...a coin keeps its value when it is limited + trusted
      const l = pop(t, W('o14', 'limited') - .3, .45), tr = pop(t, W('o14', 'trusted') - .3, .45), eq = pop(t, W('o14', 'keeps') - .2, .5), sg = ramp(t, W('o14', 'limited') - .3, .4);
      if (V2) s += PROP.trait('limited', BX - 360, 640, .82, { pop: l, t }) + PROP.trait('accepted', BX - 80, 640, .82, { pop: tr, t }) + (l > 0 ? `<g opacity="${f2(clamp(l))}">${txt(BX - 360, 740, 'LIMITED', { size: 30, font: 'Nunito', weight: 900, fill: BROWN, stroke: false, ls: 2 })}</g>` : '') + (tr > 0 ? `<g opacity="${f2(clamp(tr))}">${txt(BX - 80, 740, 'TRUSTED', { size: 30, font: 'Nunito', weight: 900, fill: BROWN, stroke: false, ls: 2 })}</g>` : '');
      else s += PROP.trait('limited', BX - 360, 640, .82, { label: 'LIMITED', pop: l, t }) + PROP.trait('accepted', BX - 80, 640, .82, { label: 'TRUSTED', pop: tr, t });
      if (tr > 0) s += `<g opacity="${f2(tr)}">${txt(BX - 220, 660, '+', { size: 70, fill: BROWN, stroke: false })}</g>`;
      if (sg > 0) s += `<g opacity="${f2(sg)}">${txt(BX + 70, 660, '=', { size: 70, fill: BROWN, stroke: false })}</g>`;
      if (eq > 0) s += `<g transform="translate(${BX + 250} 630) scale(${f2(popScale(eq))})">${coin(0, 0, 70, { glow: .8 })}</g><g opacity="${f2(eq)}">${txt(BX + 250, 760, 'keeps its value', { size: 34, font: 'Nunito', weight: 900, fill: SAGE, stroke: false })}</g>`;
    } else {
      const n = pop(t, W('o14', 'banknote') - .3, .5), a = pop(t, W('o14', 'what') - .3, .5);
      if (n > 0) s += `<g transform="translate(${BX} 380) scale(${f2(popScale(n))})">${banknote(0, 0, 1.4, -4)}</g>`;
      if (a > 0) s += pill(BX, 660, 'What makes people trust this?', { size: 50, k: popScale(a), max: 960 }) + `<g opacity="${f2(a)}">${txt(BX, 760, 'Ask it next time you hold a banknote.', { size: 34, font: 'Nunito', weight: 800, fill: INK, stroke: false, max: 900 })}</g>`;
    }
    return s;
  });
  // o15: "And now, Sprouts, your surprise! There's a little sea snail whose shiny shell was used as money for hundreds of years."
  const GIFT = [1085, 846];
  function giftBox(t, open) {
    // the lid hops off and comes to rest leaning against the side of the box
    const u = Ease.io(clamp(open)), k = 1.7, lc = arcPt(u, [0, -60], [55, -42], 70);
    if (V2) {
      // style 2: a cream box (it reads against the many-coloured shelves) with a vermilion ribbon, lit from the upper left
      const R = PAL2.verm, Rd = PAL2.vermDk;
      let g = `<g transform="translate(${GIFT[0]} ${GIFT[1]}) scale(${k})"><rect x="-30" y="-50" width="72" height="52" fill="${SHD}" opacity=".2"/><rect x="-36" y="-54" width="72" height="54" fill="${PAL2.milk}"/><rect x="12" y="-54" width="24" height="54" fill="${PAL2.paper3}"/><rect x="-6" y="-54" width="12" height="54" fill="${R}"/><rect x="2" y="-54" width="4" height="54" fill="${Rd}"/>`;
      g += `<g transform="translate(${f1(lc[0])} ${f1(lc[1])}) rotate(${f2(u * 90)})"><rect x="-42" y="-10" width="84" height="20" fill="${PAL2.milk}"/><rect x="-42" y="3" width="84" height="7" fill="${PAL2.paper2}"/><rect x="18" y="-10" width="24" height="20" fill="${PAL2.paper3}" opacity=".7"/><rect x="-6" y="-10" width="12" height="20" fill="${R}"/>${u < .5 ? `<path d="M0 -10 C-30 -40 -40 -10 0 -10 C40 -10 30 -40 0 -10" fill="none" stroke="${R}" stroke-width="8"/><path d="M4 -12 C22 -30 30 -16 6 -11" fill="none" stroke="${Rd}" stroke-width="3"/>` : ''}</g></g>`;
      return g;
    }
    let g = `<g transform="translate(${GIFT[0]} ${GIFT[1]}) scale(${k})"><rect x="-36" y="-54" width="72" height="54" fill="${K2('#6a93b8')}" ${ol('5')}/><path d="M0 -54 V0" stroke="${K2('#e8b84a')}" stroke-width="12"/>`;
    g += `<g transform="translate(${f1(lc[0])} ${f1(lc[1])}) rotate(${f2(u * 90)})"><rect x="-42" y="-10" width="84" height="20" fill="${K2('#7fa6c6')}" ${ol('5')}/><path d="M0 -10 V10" stroke="${K2('#e8b84a')}" stroke-width="12"/>${u < .5 ? `<path d="M0 -10 C-30 -40 -40 -10 0 -10 C40 -10 30 -40 0 -10" fill="none" stroke="${K2('#e8b84a')}" stroke-width="8"/>` : ''}</g></g>`;
    return g;
  }
  cut(S('o15'), t => {
    const open = ramp(t, W('o15', 'surprised') - .2, .5, Ease.lin);
    const rise = ramp(t, W('o15', 'surprised') + .1, 1.2, Ease.out);
    const c = camKF(t, [[S('o15'), [880, 620, 1.3]], [En('o15'), [GIFT[0] - 80, 630, 1.42]]], Ease.sine);
    let inner = deskProps(t, { noGift: true }) + owlAt(t, { pose: 'present', look: [1, .1] });
    let front = giftBox(t, open);
    if (rise > 0) {
      const y = GIFT[1] - 60 - rise * 190;
      front = `<circle cx="${GIFT[0]}" cy="${f1(y - 40)}" r="${f1(120 * rise)}" fill="url(#${HALO})" opacity=".85"/>` + CH.cowrie({ x: GIFT[0], y, s: 1.5, t, peek: 0 }) + FX.sparkles(t, GIFT[0], y - 50, 120, 7, 31) + front;
    }
    let s = libScene(t, c, inner + front);
    const cap = pop(t, W('o15', 'money') - .3, .5);
    if (cap > 0) s += pill(1250, 190, 'used as money for hundreds of years', { size: 42, k: popScale(cap), max: 1000 });
    const sp = pop(t, W('o15', 'sprouts') - .2, .45) * (1 - ramp(t, W('o15', 'money') - .4, .4));
    if (sp > 0) s += pill(1250, 190, 'Sprouts: your surprise!', { size: 46, k: popScale(sp) });
    return s;
  });
  // o16-o18: "Its scientific name is Monetaria moneta. Say it with me... 'Money, money!'" / pause / the snail peeks out and winks
  cut(S('o16'), t => {
    const c = camKF(t, [[S('o16'), [GIFT[0] - 70, 630, 1.42]], [S('o17'), [GIFT[0] - 55, 630, 1.48]], [En('o18'), [GIFT[0], 612, 1.75]]], Ease.sine);
    const peek = ramp(t, S('o18') + .1, .7, Ease.out), wink = env(t, S('o18') + 1.1, S('o18') + 1.75, .12, .15);
    const cy = GIFT[1] - 60 - 190;
    let inner = deskProps(t, { noGift: true }) + owlAt(t, { pose: t > W('o16', 'say') - .2 ? 'present' : 'gesture', look: [1, .1] });
    let front = `<circle cx="${GIFT[0]}" cy="${cy - 40}" r="120" fill="url(#${HALO})" opacity=".7"/>` + CH.cowrie({ x: GIFT[0], y: cy, s: 1.5, t, peek, wink }) + giftBox(t, 1);
    if (t > S('o18')) front += FX.sparkles(t, GIFT[0] + 60, cy - 60, 110, 6, 33);
    let s = libScene(t, c, inner + front);
    // the name, in italics, on the words
    const n1 = pop(t, Wq('o16', 'monetaria', .5) - .25, .5), n2 = pop(t, Wq('o16', 'monetar', .66) - .2, .5);
    const ny = 200;
    if (n1 > 0 || n2 > 0) {
      s += `<g opacity="${f2(Math.max(n1, n2))}">${V2 ? FX.parch(1190, ny, 1260, 172, '', 1) : `<rect x="560" y="${ny - 86}" width="1260" height="172" rx="40" fill="${CREAM}" ${ol('6')}${FSH}/>`}${txt(1190, ny - 46, 'its scientific name', { size: 28, font: 'Nunito', weight: 900, fill: TEAL, stroke: false, ls: 3 })}</g>`;
      const F = { size: 84, font: 'IM Fell English', weight: 400, italic: true, fill: BROWN, stroke: false };
      const w1 = textW('Monetaria', 84, F.font, 400, 0, true), w2 = textW('moneta', 84, F.font, 400, 0, true), wm = textW('Mone', 84, F.font, 400, 0, true), gap = 34;
      const x1 = 1190 - (w1 + gap + w2) / 2, x2 = x1 + w1 + gap;
      // "mone-" (money) underlined in gold in both words
      const ul = (x, p) => p <= 0 ? '' : `<path d="M${f1(x)} ${ny + 62} h${f1(wm * clamp(p))}" stroke="${K2('#d9a53a')}" stroke-width="8"/>`;
      if (n1 > 0) s += `<g opacity="${f2(clamp(n1 * 2))}">${ul(x1, ramp(t, Wq('o16', 'monetaria', .5) + .4, .5))}${txt(x1, ny + 44, 'Monetaria', Object.assign({ anchor: 'start' }, F))}</g>`;
      if (n2 > 0) s += `<g opacity="${f2(clamp(n2 * 2))}">${ul(x2, ramp(t, Wq('o16', 'monetar', .66) + .4, .5))}${txt(x2, ny + 44, 'moneta', Object.assign({ anchor: 'start' }, F))}</g>`;
    }
    // "Money, money!" bubbles, then the viewer's turn
    const m1 = pop(t, Wq('o16', 'money', .9) - .15, .4), m2 = pop(t, Wq('o16', 'money', .96, 1) - .15, .4);
    if (t < S('o17') - .1) {
      if (m1 > 0) s += pill(700, 480, 'Money!', { size: 58, k: popScale(m1), rot: -6 });
      if (m2 > 0) s += pill(1430, 480, 'Money!', { size: 58, k: popScale(m2), rot: 6 });
    } else {
      // the viewer's turn: a still, friendly prompt with a three-acorn countdown, which then floats away
      const pa = B('o17'), fr = clamp((t - pa.start) / (pa.end - pa.start)), q = pop(t, pa.start - .15, .4) * (1 - ramp(t, S('o18') + .2, .45));
      if (q > 0) {
        s += `<g transform="translate(1500 590) scale(${f2(popScale(q))})" opacity="${f2(clamp(q * 1.5))}">${V2 ? capsule(700, 250, null, 60) : `<rect x="-350" y="-120" width="700" height="250" rx="60" fill="${CREAM}" ${ol('6')}${FSH}/>`}${txt(0, -52, 'Say it with me!', { size: 38, font: 'Nunito', weight: 900, fill: TEAL, stroke: false })}${txt(0, 26, 'MONEY, MONEY!', { size: fitSize('MONEY, MONEY!', 620, 72, 'Fraunces', 900), fill: BROWN, stroke: false })}`;
        for (let i = 0; i < 3; i++) { const on = fr < (3 - i) / 3; s += `<g transform="translate(${(i - 1) * 64} 92) scale(.42)" opacity="${on ? 1 : .25}">${acorn(0, 0, 1, 0)}</g>`; }
        s += `</g>`;
      }
    }
    return s;
  });
})();
