// Five YouTube thumbnails for Episode 1, drawn with the show's own rigs, props and sets.
// thumbs.cjs loads this into the engine page (after boot) and screenshots each at 1920×1080
// (saved as 1920×1080 and 1280×720 JPEGs). thumbs_shorts.js (the vertical Shorts covers) reuses the kit below.
//
// Rules (bible/05 §1): one face with one clear emotion, one striking object, ≤ 3 big words, a saturated
// background, the series badge (top-left) and the Virtue Valley mark (top-right: YouTube's duration stamp sits
// bottom-right), and only things that really happen in the episode.
// Depth: a blurred background layer, the hero sharp with a soft drop shadow and a rim light, out-of-focus
// foreground bits, a warm key light and a vignette.
'use strict';
const THUMBS = [];
// set plates the drawings use (thumbs.cjs rasterizes these after boot; a covers file may push more)
const THUMB_PLATES = ['bark', 'eden', 'sq_back', 'sq_mid', 'lab_back', 'meadow'];

const TB = {
  W: 1920, H: 1080,   // thumbs.cjs sets these to the stage size (1080×1920 for Shorts covers)
  full: (fill, extra = '') => `<rect x="-40" y="-40" width="${TB.W + 80}" height="${TB.H + 80}" fill="${fill}"${extra ? ' ' + extra : ''}/>`,

  // saturated radial background with soft sun rays and a few light bokeh dots
  bg(id, inner, outer, cx, cy, o = {}) {
    let s = `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${o.r || 1250}"><stop offset="0" stop-color="${inner}"/>${o.mid ? `<stop offset=".45" stop-color="${o.mid}"/>` : ''}<stop offset="1" stop-color="${outer}"/></radialGradient></defs>`;
    s += TB.full(`url(#${id})`);
    const n = o.rays === undefined ? 20 : o.rays, L = 4200;
    for (let i = 0; i < n; i += 2) {
      const a0 = i / n * Math.PI * 2 + (o.rot || 0), a1 = (i + 1) / n * Math.PI * 2 + (o.rot || 0);
      s += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a0) * L)} ${f1(cy + Math.sin(a0) * L)} L${f1(cx + Math.cos(a1) * L)} ${f1(cy + Math.sin(a1) * L)}Z" fill="${o.rayCol || '#fff'}" opacity="${o.rayOp || .09}"/>`;
    }
    const r = R(o.seed || 7);
    for (let i = 0; i < (o.bokeh === undefined ? 14 : o.bokeh); i++) s += `<circle cx="${f1(r() * TB.W)}" cy="${f1(r() * TB.H)}" r="${f1(14 + r() * 46)}" fill="#fff" opacity="${f2(.05 + r() * .09)}"/>`;
    return s;
  },

  // gaussian blur (depth of field); `sd` in stage px
  blur(sd, inner, o = {}) {
    const id = uid('tbBlur');
    return `<defs><filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd}"${o.dup ? ' edgeMode="duplicate"' : ''}/></filter></defs><g filter="url(#${id})"${o.op !== undefined ? ` opacity="${o.op}"` : ''}>${inner}</g>`;
  },

  // a character (or prop) lifted off the background: soft drop shadow, optional sticker outline, rim lights on
  // the edges facing each light and a soft form shadow on the side facing away from the key.
  //   rims: [{col, light:[x,y] (direction the light comes FROM, e.g. [1,-1] = top-right), d, blur, op, inset}]
  //   inset: how far inside the silhouette the band starts (≈ the rig's outline width × scale), so the light
  //   lands on the fur/feathers rather than on the ink line
  pop(inner, o = {}) {
    const id = uid('tbPop');
    const sh = Object.assign({ dx: 18, dy: 28, blur: 22, op: .5, col: '#140a04' }, o.shadow || {});
    const rims = o.rim === false ? [] : (o.rims || [Object.assign({}, o.rim || {})]).map(r => Object.assign({ col: '#fff4c8', op: .9, d: 26, blur: 7, light: [1, -1], inset: 0 }, r));
    let f = `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">`;
    f += `<feGaussianBlur in="SourceAlpha" stdDeviation="${sh.blur}" result="sa"/><feOffset in="sa" dx="${sh.dx}" dy="${sh.dy}" result="so"/>`;
    f += `<feFlood flood-color="${sh.col}" flood-opacity="${sh.op}"/><feComposite in2="so" operator="in" result="shadow"/>`;
    let merge = '<feMergeNode in="shadow"/>';
    if (o.outline) {
      const ol = Object.assign({ r: 9, col: '#fffaf0' }, o.outline);
      f += `<feMorphology in="SourceAlpha" operator="dilate" radius="${ol.r}" result="dil"/><feFlood flood-color="${ol.col}"/><feComposite in2="dil" operator="in" result="outl"/>`;
      merge += '<feMergeNode in="outl"/>';
    }
    // band along the edges facing direction (ux,uy): inner alpha minus inner alpha shifted away from the light
    const band = (k, r, res) => {
      const L = Math.hypot(r.light[0], r.light[1]) || 1, ux = r.light[0] / L, uy = r.light[1] / L;
      let g = r.inset ? `<feMorphology in="SourceAlpha" operator="erode" radius="${r.inset}" result="in${k}"/>` : '';
      const src = r.inset ? `in${k}` : 'SourceAlpha';
      g += `<feOffset in="${src}" dx="${f1(-ux * r.d)}" dy="${f1(-uy * r.d)}" result="ra${k}"/><feComposite in="${src}" in2="ra${k}" operator="out" result="e${k}"/>`;
      g += `<feGaussianBlur in="e${k}" stdDeviation="${r.blur}" result="eb${k}"/><feComposite in="eb${k}" in2="SourceAlpha" operator="in" result="ec${k}"/>`;
      g += `<feFlood flood-color="${r.col}" flood-opacity="${r.op}"/><feComposite in2="ec${k}" operator="in" result="${res}"/>`;
      return g;
    };
    let cur = 'SourceGraphic';
    if (o.shade) {
      const sd = Object.assign({ col: '#1a3050', op: .45, d: 120, blur: 40, light: [1, -1] }, o.shade);
      f += band('s', Object.assign({}, sd, { light: [-sd.light[0], -sd.light[1]] }), 'shc');
      f += `<feBlend in="shc" in2="${cur}" mode="multiply" result="shaded"/>`; cur = 'shaded';
    }
    rims.forEach((r, k) => { f += band(k, r, `rc${k}`) + `<feBlend in="rc${k}" in2="${cur}" mode="screen" result="lit${k}"/>`; cur = `lit${k}`; });
    merge += `<feMergeNode in="${cur}"/>`;
    f += `<feMerge>${merge}</feMerge></filter>`;
    return `<defs>${f}</defs><g filter="url(#${id})">${inner}</g>`;
  },

  // a soft pool of light (screen blend), e.g. the warm key light or a glow behind the hero
  light(x, y, r, col = '#fff1c4', op = .6, mode = 'screen') {
    const id = uid('tbLt');
    return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="1"/><stop offset=".5" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})" opacity="${op}" style="mix-blend-mode:${mode}"/>`;
  },
  // whole-frame grade: warm key light from (kx,ky), cooler falloff, then the vignette
  grade(kx, ky, o = {}) {
    const id = uid('tbKey'), v = uid('tbVig');
    let s = `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${kx}" cy="${ky}" r="${o.r || Math.max(TB.W, TB.H) * 1.05}"><stop offset="0" stop-color="${o.warm || '#ffe2a8'}" stop-opacity="${o.warmOp === undefined ? .55 : o.warmOp}"/><stop offset=".55" stop-color="#808080" stop-opacity="0"/><stop offset="1" stop-color="${o.cool || '#1a2a55'}" stop-opacity="${o.coolOp === undefined ? .5 : o.coolOp}"/></radialGradient>`;
    s += `<radialGradient id="${v}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="${o.vigCol || '#1c0d04'}" stop-opacity="${o.vig === undefined ? .5 : o.vig}"/></radialGradient></defs>`;
    s += TB.full(`url(#${id})`, 'style="mix-blend-mode:soft-light"') + TB.full(`url(#${v})`);
    return s;
  },
  vignette: (op = .5) => TB.grade(TB.W / 2, TB.H / 2, { warmOp: 0, coolOp: 0, vig: op }),

  // out-of-focus bokeh / sparkles in front of everything (depth); box = [x0, y0, x1, y1]
  bokeh(seed, n, box, o = {}) {
    const r = R(seed), cols = o.cols || ['#fff6c8', '#ffe08a', '#ffffff'];
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = lerp(box[0], box[2], r()), y = lerp(box[1], box[3], r()), rr = lerp(o.rMin || 10, o.rMax || 40, r());
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${cols[i % cols.length]}" opacity="${f2(lerp(o.opMin || .25, o.opMax || .7, r()))}"/>`;
    }
    return TB.blur(o.blur || 6, s);
  },

  // sticker headline: chunky 3D extrusion, white outer rim, dark outline, gradient face, soft shadow
  word(x, y, str, o = {}) {
    if (STYLE_V2) return TB.wordV2(x, y, str, o);
    const size = o.size || 180, fam = o.font || 'Fraunces', wt = o.weight || 900;
    const rimF = o.rim || .3;
    let sz = size;
    if (o.max) for (let k = 0; k < 4; k++) sz = Math.min(size, sz * o.max / (textW(str, sz, fam, wt, o.ls === undefined ? Math.round(sz * .02) : o.ls) + sz * rimF));
    const ls = o.ls === undefined ? Math.round(sz * .02) : o.ls;
    const a = `x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}"${ls ? ` letter-spacing="${ls}"` : ''}`;
    const e = esc(str), gid = uid('tbW'), fid = uid('tbWs');
    const top = o.top || '#fff6a8', fill = o.fill || '#ffd21f', bot = o.bot || '#ff9d0a', ink = o.ink || '#2a1608';
    let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".5" stop-color="${fill}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`;
    s += `<filter id="${fid}" x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation="${f1(sz * .07)}"/></filter></defs>`;
    s += `<g${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>`;
    const rimW = sz * rimF, outW = sz * .15;
    // soft cast shadow
    s += `<text ${a} fill="#0e0702" stroke="#0e0702" stroke-width="${f1(rimW)}" stroke-linejoin="round" transform="translate(${f1(sz * .05)} ${f1(sz * .16)})" opacity=".55" filter="url(#${fid})">${e}</text>`;
    // extrusion (the white rim's depth), then the white rim
    const depth = o.depth === undefined ? .075 : o.depth, steps = 6;
    for (let k = steps; k >= 1; k--) s += `<text ${a} fill="${o.side || '#c9b9a0'}" stroke="${o.side || '#c9b9a0'}" stroke-width="${f1(rimW)}" stroke-linejoin="round" transform="translate(${f1(sz * depth * .35 * k / steps)} ${f1(sz * depth * k / steps)})">${e}</text>`;
    s += `<text ${a} fill="${o.rimCol || '#fff'}" stroke="${o.rimCol || '#fff'}" stroke-width="${f1(rimW)}" stroke-linejoin="round">${e}</text>`;
    // dark outline with its own little extrusion, then the face
    for (let k = 2; k >= 1; k--) s += `<text ${a} fill="${ink}" stroke="${ink}" stroke-width="${f1(outW)}" stroke-linejoin="round" transform="translate(${f1(sz * .008 * k)} ${f1(sz * .016 * k)})">${e}</text>`;
    s += `<text ${a} fill="url(#${gid})" stroke="${ink}" stroke-width="${f1(outW)}" stroke-linejoin="round" paint-order="stroke">${e}</text>`;
    // glossy highlight along the top of the letters
    if (o.gloss !== false) {
      const cid = uid('tbWc');
      s += `<defs><clipPath id="${cid}"><rect x="-4000" y="-4000" width="9000" height="${f1(4000 + y - sz * .42)}"/></clipPath></defs><text ${a} fill="#fff" opacity=".35" clip-path="url(#${cid})">${e}</text>`;
    }
    return s + `</g>`;
  },

  // style 2: the same headline cut from paper: soft cast shadow, a flat extrusion, a wide dark-brown rim (the card
  // it is cut from), then a flat face with a lower shade band; no gradient, no ink outline, no gloss
  wordV2(x, y, str, o = {}) {
    const size = o.size || 180, fam = o.font || 'Fraunces', wt = o.weight || 900, rimF = o.rim || .3;
    let sz = size;
    if (o.max) for (let k = 0; k < 4; k++) sz = Math.min(size, sz * o.max / (textW(str, sz, fam, wt, o.ls === undefined ? Math.round(sz * .02) : o.ls) + sz * rimF));
    const ls = o.ls === undefined ? Math.round(sz * .02) : o.ls;
    const a = `x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}"${ls ? ` letter-spacing="${ls}"` : ''}`;
    const e = esc(str), fid = uid('tbWs'), cid = uid('tbWc');
    const rim = '#4a2c1c', side = STYLE.dk(rim, .35), face = o.fill || '#ffd21f', shade = o.bot || '#ff9d0a';
    let s = `<defs><filter id="${fid}" x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation="${f1(sz * .07)}"/></filter><clipPath id="${cid}"><rect x="-4000" y="${f1(y - sz * .28)}" width="9000" height="${f1(sz * .6)}"/></clipPath></defs>`;
    s += `<g${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>`;
    const rimW = sz * rimF * .72;
    s += `<text ${a} fill="#0e0702" stroke="#0e0702" stroke-width="${f1(rimW)}" stroke-linejoin="round" transform="translate(${f1(sz * .05)} ${f1(sz * .16)})" opacity=".5" filter="url(#${fid})">${e}</text>`;
    const depth = o.depth === undefined ? .075 : o.depth, steps = 6;
    for (let k = steps; k >= 1; k--) s += `<text ${a} fill="${side}" stroke="${side}" stroke-width="${f1(rimW)}" stroke-linejoin="round" transform="translate(${f1(sz * depth * .35 * k / steps)} ${f1(sz * depth * k / steps)})">${e}</text>`;
    s += `<text ${a} fill="${rim}" stroke="${rim}" stroke-width="${f1(rimW)}" stroke-linejoin="round">${e}</text>`;
    s += `<text ${a} fill="${face}">${e}</text><text ${a} fill="${shade}" clip-path="url(#${cid})">${e}</text>`;
    return s + `</g>`;
  },

  // oak leaf (points up, about 100 units tall); style 2: the engine's flat two-tone oak leaf
  leaf: (x, y, s = 1, rot = 0, col = '#5fa83e') => STYLE_V2 ? GEO.leaf(x, y + 8 * s, s * 1.5, rot, col === '#5fa83e' ? STYLE.PAL.moss : STYLE.mix(col, STYLE.PAL.moss, .55)) : `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${s})"><path d="M0 50 C-4 32 -20 34 -26 22 C-18 17 -16 10 -24 2 C-16 -2 -14 -9 -20 -18 C-10 -18 -8 -27 -12 -36 C-4 -34 -2 -44 0 -50 C2 -44 4 -34 12 -36 C8 -27 10 -18 20 -18 C14 -9 16 -2 24 2 C16 10 18 17 26 22 C20 34 4 32 0 50Z" fill="${col}" stroke="#2a1608" stroke-width="5"/><path d="M0 48 V-40 M0 10 L-14 0 M0 -12 L12 -20" stroke="#2a1608" stroke-width="3.5" fill="none" opacity=".55"/></g>`,

  // series badge, top-left: oak leaf + LITTLE OAK + EP n
  badge(ep = 1, x = 34, y = 30, sc = 1) {
    const w1 = textW('LITTLE OAK', 40, 'Fraunces', 900, 2) + 120, pw = textW('EP ' + ep, 36, 'Nunito', 1000, 1) + 36;
    let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    if (STYLE_V2) {
      // style 2: a teal-framed cream pill and a honey EP chip, no outlines
      const P = STYLE.PAL, W = w1 + pw + 18;
      s += `<rect x="6" y="10" width="${f1(W)}" height="78" rx="39" fill="#3a2117" opacity=".32"/><rect x="0" y="0" width="${f1(W)}" height="78" rx="39" fill="${P.tealDk}"/>`;
      s += `<rect x="6" y="6" width="${f1(W - 12)}" height="66" rx="33" fill="${P.milk}"/>` + TB.leaf(48, 39, .62, -18);
      s += `<text x="88" y="53" font-family="Fraunces" font-weight="900" font-size="40" letter-spacing="2" fill="${P.mossDk}">LITTLE OAK</text>`;
      s += `<rect x="${f1(w1)}" y="12" width="${f1(pw)}" height="54" rx="27" fill="${P.honey}"/><path d="M${f1(w1)} 39 H${f1(w1 + pw)} a27 27 0 0 1 -27 27 H${f1(w1 + 27)} a27 27 0 0 1 -27 -27Z" fill="${P.ochre}"/>`;
      s += `<text x="${f1(w1 + pw / 2)}" y="52" text-anchor="middle" font-family="Nunito" font-weight="1000" font-size="36" letter-spacing="1" fill="${P.barkDk}">EP ${ep}</text>`;
      return s + `</g>`;
    }
    s += `<rect x="4" y="9" width="${f1(w1 + pw + 18)}" height="78" rx="39" fill="#1c0f08" opacity=".5"/>`;
    s += `<rect x="0" y="0" width="${f1(w1 + pw + 18)}" height="78" rx="39" fill="#fff7e2" stroke="#2a1608" stroke-width="5"/>`;
    s += TB.leaf(48, 39, .62, -18);
    s += `<text x="88" y="53" font-family="Fraunces" font-weight="900" font-size="40" letter-spacing="2" fill="#2f6b3e">LITTLE OAK</text>`;
    s += `<rect x="${f1(w1)}" y="12" width="${f1(pw)}" height="54" rx="27" fill="#f2c23a" stroke="#2a1608" stroke-width="4"/>`;
    s += `<text x="${f1(w1 + pw / 2)}" y="52" text-anchor="middle" font-family="Nunito" font-weight="1000" font-size="36" letter-spacing="1" fill="#2a1608">EP ${ep}</text>`;
    return s + `</g>`;
  },
  badgeW: (ep = 1) => textW('LITTLE OAK', 40, 'Fraunces', 900, 2) + 120 + textW('EP ' + ep, 36, 'Nunito', 1000, 1) + 36 + 18,

  // the Virtue Valley mark (same drawing as watermark.cjs: sun over two hills with a sprout, and the name),
  // `w` wide with its top-right corner at (x, y)
  vv(x, y, w = 330) {
    const h = w * 140 / 620, INK = '#3b2412', CREAM = '#fff7e6', sky = uid('vvSky'), disc = uid('vvDisc'), sh = uid('vvSh');
    return `<defs><filter id="${sh}" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="${f1(h * .05)}" stdDeviation="${f1(h * .05)}" flood-color="#140a04" flood-opacity=".55"/></filter></defs>
<svg x="${f1(x - w)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 620 140" overflow="visible"><g filter="url(#${sh})">
  <defs><linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset="1" stop-color="#ffd07a"/></linearGradient><clipPath id="${disc}"><circle cx="70" cy="70" r="54"/></clipPath></defs>
  <circle cx="70" cy="70" r="61" fill="${INK}"/><circle cx="70" cy="70" r="57" fill="${CREAM}"/>
  <g clip-path="url(#${disc})"><rect x="0" y="0" width="140" height="140" fill="url(#${sky})"/><circle cx="70" cy="80" r="26" fill="#ffad3b"/>
    <g stroke="#ffad3b" stroke-width="5" stroke-linecap="round"><path d="M70 40 V30"/><path d="M42 52 L35 45"/><path d="M98 52 L105 45"/></g>
    <path d="M-4 96 C 22 70, 48 72, 74 92 C 92 80, 118 70, 146 88 V150 H-4 Z" fill="#8cc152" stroke="${INK}" stroke-width="3"/>
    <path d="M-4 112 C 30 92, 70 92, 98 106 C 116 98, 132 98, 146 104 V150 H-4 Z" fill="#5b9a37" stroke="${INK}" stroke-width="3"/>
    <path d="M70 99 V84" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M70 88 C 60 88, 55 81, 56 75 C 64 75, 70 80, 70 88 Z" fill="#a8d86a" stroke="${INK}" stroke-width="2.6"/>
    <path d="M70 85 C 79 85, 85 78, 84 71 C 76 71, 70 77, 70 85 Z" fill="#a8d86a" stroke="${INK}" stroke-width="2.6"/></g>
  <text x="146" y="92" font-family="Fraunces" font-weight="800" font-size="66" letter-spacing="1" fill="${CREAM}" stroke="${INK}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">Virtue Valley</text>
</g></svg>`;
  },

  // a four-point sparkle
  spark: (x, y, r, col = '#fff6c0', op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r} L${f1(r * .22)} ${f1(-r * .22)} L${r} 0 L${f1(r * .22)} ${f1(r * .22)} L0 ${r} L${f1(-r * .22)} ${f1(r * .22)} L${-r} 0 L${f1(-r * .22)} ${f1(-r * .22)}Z" fill="${col}" opacity="${op}"/>`,
  // big shiny coin with an outline and a glow, for when the rig's own coin is too small
  bigCoin(x, y, r, glow = 1, o = {}) {
    let s = glow ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2.6 * glow)}" fill="url(#${STYLE_V2 ? 'stGlow' : 'gGlow'})"/>` : '';
    s += `<circle cx="${f1(x + r * .03)}" cy="${f1(y + r * .07)}" r="${f1(r)}" fill="#7a4a06"/>`;
    s += coin(x, y, r, { spin: o.spin });
    s += TB.spark(x - r * .42, y - r * .42, r * .3);
    return s;
  },
  // corner furniture: badge top-left, Virtue Valley mark top-right
  corners(ep = 1, o = {}) {
    return TB.badge(ep, o.bx || 34, o.by || 30, o.bs || 1) + TB.vv(TB.W - (o.vx || 34), o.vy || 30, o.vw || 330);
  },
};

// 1 ── "MINE...?"  (the mystery: Sammy shouts MINE, Grandpa's eyebrow says "is it?")
THUMBS.push({
  name: 'thumb-1-mine', title: 'MINE...?',
  note: 'Cold open (0:03 "It\'s MINE! All MINE!") + Grandpa\'s question (3:14 "Whose coin is that?"). Teal on Sammy\'s warm brown.',
  draw() {
    let s = TB.bg('bg1', '#6ff0de', '#053a48', 1300, 560, { mid: '#169aa3', rays: 22, rayOp: .08, seed: 3, bokeh: 0, r: 1450 });
    // the town square far behind, out of focus and washed in teal
    s += TB.blur(10, `<g transform="translate(-60 -20) scale(.92)">${P('sq_back')}</g>`, { op: .3 });
    s += TB.bokeh(4, 18, [0, 0, 1920, 1080], { rMin: 20, rMax: 80, opMin: .05, opMax: .14, blur: 4, cols: ['#ffffff', '#d9fff8'] });
    // Grandpa Moss, low in the foreground at the left, out of focus, one brow up
    s += TB.blur(3.2, TB.pop(CH.grandpa({ x: -600, y: 1390, s: 2.55, t: .4, look: [1, -.4], browLift: 9, smile: false, lid: .34 }), { rim: { col: '#c8fff6', op: .55, light: [1, -1], d: 24, inset: 8 }, shadow: { op: .3 } }));
    // Sammy close-up, beak wide open, coin held out in front of his chest; the coin is his warm key light
    const SX = 1195, SY = 1165, SS = 7.2;
    const coinX = SX + 64 * SS, coinY = SY - 52 * SS, coinR = 29 * SS;
    s += TB.light(coinX - 60, coinY - 40, 640, '#ffd86b', .5);
    s += TB.pop(CH.sammy({ x: SX, y: SY, s: SS, t: .3, pose: 'hold', lift: .8, coin: false, mood: 'excited', talk: 1, gasp: true, sparkle: true, look: [-.25, .1], blush: .6, wind: .2 }) +
      TB.bigCoin(coinX, coinY, coinR, 1.1), {
      rims: [{ col: '#ffe08a', op: .95, d: 38, blur: 9, light: [1, .1], inset: 20 }, { col: '#c4fff6', op: .45, d: 16, blur: 5, light: [-.7, -1], inset: 20 }],
      shade: { col: '#123a52', op: .4, d: 170, blur: 55, light: [1, -.2] }, shadow: { dx: -26, dy: 34, blur: 28, op: .5 } });
    s += TB.spark(1850, 430, 34) + TB.spark(coinX + coinR * .95, coinY - coinR * .95, 44) + TB.spark(coinX - coinR * 1.25, coinY + coinR * .9, 24);
    // out-of-focus glints in front
    s += TB.bokeh(12, 7, [1560, 760, 1920, 1080], { rMin: 18, rMax: 44, blur: 8, opMin: .25, opMax: .6 });
    s += TB.grade(1700, 760, { r: 1500, warmOp: .3, coolOp: .6, vig: .55 });
    s += TB.word(530, 370, 'MINE...?', { size: 250, max: 930, rot: -5 });
    s += TB.corners(1);
    return s;
  },
});

// a "BELONGS TO GOD" tag hanging on a string from the point (ax, ay); the tag's hole ends up at (hx, hy)
function tbTag(ax, ay, hx, hy, k, rot, o = {}) {
  // godTag's hole sits at local (-63, 0); place the tag so the hole lands on (hx, hy)
  const a = rot * Math.PI / 180, tx = hx + 63 * k * Math.cos(a), ty = hy + 63 * k * Math.sin(a);
  const sq = `M${f1(ax)} ${f1(ay)} Q${f1((ax + hx) / 2 + (o.sag || 0))} ${f1((ay + hy) / 2 + 30)} ${f1(hx)} ${f1(hy)}`;
  if (STYLE_V2) return `<path d="${sq}" fill="none" stroke="${STYLE.PAL.ochreDk}" stroke-width="${f1(2.4 * k)}" stroke-linecap="round"/>` + godTag(tx, ty, k, rot, { string: false });
  let s = `<path d="M${f1(ax)} ${f1(ay)} Q${f1((ax + hx) / 2 + (o.sag || 0))} ${f1((ay + hy) / 2 + 30)} ${f1(hx)} ${f1(hy)}" fill="none" stroke="#2a1608" stroke-width="${f1(3.2 * k)}"/>`;
  s += `<path d="M${f1(ax)} ${f1(ay)} Q${f1((ax + hx) / 2 + (o.sag || 0))} ${f1((ay + hy) / 2 + 30)} ${f1(hx)} ${f1(hy)}" fill="none" stroke="#c9a46a" stroke-width="${f1(1.6 * k)}"/>`;
  return s + godTag(tx, ty, k, rot, { string: false });
}
// tags raining down (the Seed Lab moment): n tags in box, scale range, blurred by `blur`
function tbTagRain(seed, n, box, k0, k1, blur, op = 1) {
  const r = R(seed); let s = '';
  for (let i = 0; i < n; i++) s += godTag(lerp(box[0], box[2], r()), lerp(box[1], box[3], r()), lerp(k0, k1, r()), -40 + r() * 80, { string: false });
  return blur ? TB.blur(blur, s, { op }) : s;
}

// 2 ── "WAIT... WHAT?!"  (the shock: BELONGS TO GOD tags rain down, and one lands on Sammy's own beak)
THUMBS.push({
  name: 'thumb-2-wait-what', title: 'WAIT... WHAT?!',
  note: 'The Seed Lab (5:08–5:16): "Belongs to God" tags rain on everything; one lands on Sammy\'s beak: "Wait... WHAT?! Even... me?" Golden orange.',
  draw() {
    let s = TB.bg('bg2', '#ffe9a0', '#b8360a', 760, 520, { mid: '#ff9b2e', rays: 24, rayOp: .12, seed: 11, bokeh: 0, r: 1500 });
    s += TB.blur(10, `<g transform="translate(-80 -60) scale(.95)">${P('lab_back')}</g>`, { op: .28 });
    s += tbTagRain(21, 16, [0, 120, 1920, 1000], 1.1, 1.8, 3.5, .6);
    // Sammy close-up, gasping, eyes on the tag hanging from his beak
    const SX = 520, SY = 1250, SS = 7.6;
    const bx = SX + 64 * SS, by = SY - 95 * SS;
    s += TB.light(bx + 200, by + 200, 700, '#fff3c4', .55);
    s += TB.pop(CH.sammy({ x: SX, y: SY, s: SS, t: .2, pose: 'stand', wingA: -28, coin: false, mood: 'wonder', gasp: true, sparkle: false, look: [.75, .75], wind: .2, blush: .4 }),
      { rims: [{ col: '#ffe7a8', op: .8, d: 44, blur: 14, light: [1, -.3], inset: 22 }], shade: { col: '#7a2a10', op: .35, d: 170, blur: 55, light: [1, -.3] }, shadow: { dx: -20, dy: 30, blur: 28, op: .45 } });
    s += TB.pop(tbTag(bx - 6, by + 4, bx + 90, by + 150, 4.6, 14), { rims: [{ col: '#fffbe8', op: .6, d: 14, blur: 4, light: [-1, -1] }], shadow: { dx: 14, dy: 22, blur: 14, op: .45 } });
    s += TB.spark(bx + 560, by + 120, 38) + TB.spark(bx + 40, by + 470, 26) + TB.spark(260, 300, 30);
    // out-of-focus tags drifting right in front of the lens
    s += TB.blur(10, godTag(1840, 1010, 4.6, -24, { string: false }) + godTag(60, 1060, 4.2, 30, { string: false }), { op: .9 });
    s += TB.grade(1100, 500, { warmOp: .45, coolOp: .45, cool: '#5a1020', vig: .5 });
    s += TB.word(1440, 330, 'WAIT...', { size: 200, max: 760, rot: -4, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += TB.word(1460, 540, 'WHAT?!', { size: 230, max: 800, rot: -4 });
    s += TB.corners(1);
    return s;
  },
});

// the snapped Sparkle Swing seat: plain grey twig under a coat of pink paint and glitter
function tbStick(x, y, rot, len, k = 1) {
  if (STYLE_V2) return tbStickV2(x, y, rot, len, k);
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})">`;
  g += `<path d="M0 -30 H${len} l22 12 l-16 10 l24 10 l-20 10 l10 14 H0Z" fill="#a39d90" stroke="#2a1608" stroke-width="9"/>`;
  g += `<path d="M${len - 4} -18 l14 8 M${len - 2} 6 l16 6" stroke="#6f6a60" stroke-width="5"/>`;
  g += `<rect x="0" y="-30" width="${len - 20}" height="60" rx="14" fill="#ff8ac0" stroke="#2a1608" stroke-width="9"/>`;
  g += `<path d="M${len * .34} -30 q22 18 4 60 h54 q-20 -30 8 -60z" fill="#a39d90" stroke="#2a1608" stroke-width="5"/>`;
  g += `<path d="M${len * .66} -30 q14 12 2 26 h30 q-10 -14 6 -26z" fill="#a39d90"/>`;
  g += `<path d="M${len * .4} -6 h40 M${len * .43} 12 h26" stroke="#857f73" stroke-width="4"/>`;
  g += `<path d="M14 -14 H${len * .26}" stroke="#ffd3e8" stroke-width="9"/>`;
  [[30, 10], [70, -12], [len * .2, 14], [len * .55, -16], [len * .8, 8]].forEach(([px, py], i) => g += TB.spark(px, py, 7 + (i % 2) * 4, '#fff6c0'));
  return g + `</g>`;
}

// style 2: the same stick in flat planes: grey wood with a shade band, rose paint in two tones, chipped patches
function tbStickV2(x, y, rot, len, k = 1) {
  const P = STYLE.PAL, gw = P.grey, gd = P.greyD, pk = P.rose;
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})">`;
  g += `<path d="M0 -30 H${len} l22 12 l-16 10 l24 10 l-20 10 l10 14 H0Z" fill="${gw}"/><path d="M0 8 H${len + 6} l24 10 l-20 10 l10 2 H0Z" fill="${gd}" opacity=".55"/>`;
  g += `<path d="M${len - 4} -18 l14 8 M${len - 2} 6 l16 6" stroke="${gd}" stroke-width="5" stroke-linecap="round"/>`;
  g += `<rect x="0" y="-30" width="${len - 20}" height="60" rx="14" fill="${pk}"/><path d="M0 4 H${len - 20} V16 a14 14 0 0 1 -14 14 H14 a14 14 0 0 1 -14 -14Z" fill="${STYLE.dk(pk, .16)}"/>`;
  g += `<path d="M${len * .34} -30 q22 18 4 60 h54 q-20 -30 8 -60z" fill="${gw}"/><path d="M${len * .66} -30 q14 12 2 26 h30 q-10 -14 6 -26z" fill="${gw}"/>`;
  g += `<path d="M${len * .4} -6 h40 M${len * .43} 12 h26" stroke="${gd}" stroke-width="4" stroke-linecap="round"/>`;
  g += `<path d="M14 -16 H${len * .26}" stroke="${P.roseLit}" stroke-width="9" stroke-linecap="round"/>`;
  [[30, 10], [70, -12], [len * .2, 14], [len * .55, -16], [len * .8, 8]].forEach(([px, py], i) => g += TB.spark(px, py, 7 + (i % 2) * 4, '#fff6c0'));
  return g + `</g>`;
}

// 3 ── "PAINTED STICKS?!"  (the villain's trick, exposed: the Sparkle Swing snaps)
THUMBS.push({
  name: 'thumb-3-painted-sticks', title: 'PAINTED STICKS?!',
  note: 'Act Two (8:08–8:13): Glam\'s Sparkle Swing snaps: "It\'s just painted STICKS!" Felix panics. Magenta.',
  draw() {
    let s = TB.bg('bg3', '#ff86ea', '#2e0850', 1320, 620, { mid: '#c32bb4', rays: 18, rayOp: .1, seed: 5, bokeh: 0, r: 1400 });
    // Felix's cart behind, out of focus
    s += TB.blur(9, cart({ x: 1430, y: 1330, s: 1.55, t: .6 }), { op: .5 });
    s += TB.bokeh(8, 22, [700, 0, 1920, 1080], { rMin: 14, rMax: 50, opMin: .1, opMax: .3, blur: 4, cols: ['#ffe066', '#ff8ac0', '#bfe6ff'] });
    // Felix, panicking
    s += TB.pop(CH.felix({ x: 460, y: 1570, s: 5.25, t: .2, pose: 'shrug', mood: 'panic', talk: .55, look: [1, .45], tilt: 6 }),
      { rims: [{ col: '#ffd0f4', op: .9, d: 30, blur: 8, light: [1, -.4], inset: 18 }], shade: { col: '#3a0a50', op: .45, d: 170, blur: 55, light: [1, -.4] }, shadow: { dx: 24, dy: 30, blur: 28, op: .5 } });
    if (STYLE_V2) { const dl = STYLE.mix(STYLE.PAL.tealLit, STYLE.PAL.milk, .45), dd = STYLE.PAL.tealLit; s += `<path d="M935 250 q20 36 0 56 q-20 -20 0 -56z" fill="${dl}"/><path d="M935 250 q20 36 0 56z" fill="${dd}"/><path d="M985 330 q14 26 0 42 q-14 -16 0 -42z" fill="${dl}"/><path d="M985 330 q14 26 0 42z" fill="${dd}"/>`; }
    else s += `<path d="M935 250 q20 36 0 56 q-20 -20 0 -56z" fill="#bfe6ff" stroke="#2a1608" stroke-width="6"/><path d="M985 330 q14 26 0 42 q-14 -16 0 -42z" fill="#bfe6ff" stroke="#2a1608" stroke-width="5"/>`;
    // the ropes it hung from, and the two snapped halves falling, shedding glitter
    s += STYLE_V2 ? `<path d="M1180 -20 Q1170 300 1135 600 M1620 -20 Q1640 300 1670 590" fill="none" stroke="${STYLE.PAL.ochreDk}" stroke-width="14" stroke-linecap="round"/><path d="M1176 -20 Q1166 300 1131 600 M1616 -20 Q1636 300 1666 590" fill="none" stroke="${STYLE.PAL.ochreLit}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M1180 -20 Q1170 300 1135 600 M1620 -20 Q1640 300 1670 590" fill="none" stroke="#2a1608" stroke-width="18"/><path d="M1180 -20 Q1170 300 1135 600 M1620 -20 Q1640 300 1670 590" fill="none" stroke="#f2c23a" stroke-width="10"/>`;
    s += TB.pop(tbStick(1090, 700, 26, 270, 1.4) + `<g transform="translate(3370 0) scale(-1 1)">${tbStick(1690, 690, 32, 260, 1.4)}</g>`, { rims: [{ col: '#fff', op: .7, d: 12, blur: 4, light: [0, -1], inset: 8 }], shadow: { dx: 16, dy: 26, blur: 16, op: .5 } });
    const r = R(9);
    for (let i = 0; i < 34; i++) { const x = 1040 + r() * 760, y = 560 + r() * 470; s += TB.spark(x, y, 10 + r() * 20, ['#fff6c0', '#ff8ac0', '#bfe6ff'][i % 3], .95); }
    s += TB.bokeh(17, 8, [1250, 820, 1920, 1080], { rMin: 16, rMax: 40, blur: 7, opMin: .4, opMax: .8, cols: ['#ff8ac0', '#fff6c0'] });
    s += TB.grade(1300, 600, { warmOp: .35, warm: '#ffd6f0', coolOp: .55, cool: '#140530', vig: .55 });
    s += TB.word(1420, 300, 'PAINTED', { size: 175, max: 820, rot: -4, top: '#fff0fa', fill: '#ffc2e6', bot: '#ff7cc4' });
    s += TB.word(1430, 500, 'STICKS?!', { size: 205, max: 860, rot: -4 });
    s += TB.corners(1);
    return s;
  },
});

// 4 ── "OWNER or STEWARD?"  (the choice, straight from the Seed Lab chalkboard)
THUMBS.push({
  name: 'thumb-4-owner-steward', title: 'OWNER or STEWARD?',
  note: 'The Seed Lab chalkboard (3:46 and 4:47): OWNER (crown) vs STEWARD (gloves). Sammy thinks it over. Blue.',
  draw() {
    let s = TB.bg('bg4', '#8fdcff', '#0a2466', 960, 560, { mid: '#2f8ae6', rays: 20, rayOp: .1, seed: 2, bokeh: 0, r: 1300 });
    s += TB.blur(10, `<g transform="translate(-60 -40) scale(.95)">${P('lab_back')}</g>`, { op: .22 });
    s += TB.bokeh(3, 16, [0, 0, 1920, 1080], { rMin: 20, rMax: 70, opMin: .05, opMax: .14, blur: 4, cols: ['#ffffff'] });
    // style 2: each icon sits on a folk seal (teal ring, cream face, dotted ochre rule) instead of floating on the blue
    const seal = (r, col) => { const P = STYLE.PAL, ri = r - r * .085; return `<circle r="${r}" fill="${col}"/>${STYLE.lune(0, 0, r, r, 315, 135, STYLE.dk(col, .2))}<circle r="${f1(ri)}" fill="${P.milk}"/>${STYLE.lune(0, 0, ri, ri, 330, 150, P.paper)}<circle r="${f1(ri - 10)}" fill="none" stroke="${P.ochreLit}" stroke-width="5" stroke-dasharray="0.1 16" stroke-linecap="round"/>`; };
    const plaque = (x, y, icon, glow, rot) => TB.light(x, y, 330, glow, .75) + TB.pop(`<g transform="translate(${x} ${y}) rotate(${rot})">${STYLE_V2 ? seal(215, STYLE.PAL.tealDk) : ''}<g transform="scale(${STYLE_V2 ? 3.4 : 4.3})">${icon}</g></g>`, { rims: [{ col: '#ffffff', op: .55, d: 14, blur: 5, light: [-.6, -1], inset: 10 }], shadow: { dx: 12, dy: 24, blur: 16, op: .5 } });
    s += plaque(370, 330, ICON.crown(1), '#ffe9a0', -7);
    s += plaque(1550, 330, ICON.gloves(1), '#d8ffd0', 7);
    s += TB.pop(CH.sammy({ x: 870, y: 1490, s: 7, t: .5, pose: 'stand', wingA: 12, mood: 'think', look: [-.1, -1], wind: .2, coin: false, tilt: -8 }),
      { rims: [{ col: '#ffe9b0', op: .65, d: 44, blur: 14, light: [-.4, -1], inset: 22 }, { col: '#bfe8ff', op: .5, d: 30, blur: 10, light: [1, -.2], inset: 22 }], shade: { col: '#0e2a60', op: .35, d: 170, blur: 55, light: [-.3, -1] }, shadow: { dx: 0, dy: 30, blur: 30, op: .5 } });
    s += TB.grade(960, 300, { warmOp: .35, coolOp: .55, cool: '#06143a', vig: .5 });
    s += TB.word(370, 650, 'OWNER', { size: 150, max: 620, rot: -3 });
    s += TB.word(1550, 650, 'STEWARD?', { size: 150, max: 640, rot: 3, top: '#fbfff4', fill: '#d8ffb8', bot: '#8ee35e' });
    s += TB.word(960, 330, 'or', { size: 120, rot: 0, top: '#ffffff', fill: '#ffffff', bot: '#dfe9ff', gloss: false });
    s += TB.corners(1);
    return s;
  },
});

// 5 ── "WHOSE WORLD?"  (wonder: the Ring Window opens on the first garden)
THUMBS.push({
  name: 'thumb-5-whose-world', title: 'WHOSE WORLD?',
  note: 'The Ring Window (5:22–5:58): the knothole glows and opens on Eden, the first garden. Warm bark + green.',
  draw() {
    const cx = 1250, cy = 520, k = 1.7, rx = 200 * k, ry = 245 * k;
    let s = TB.blur(2.5, `<g transform="translate(${cx} ${cy}) scale(${k}) translate(-1040 -520)">${P('bark')}</g>`);
    s += TB.full('#1a0c04', 'opacity=".28"');
    // glow and rays around the window
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx + 300)}" ry="${f1(ry + 300)}" fill="url(#${STYLE_V2 ? 'stGlow' : 'gHalo'})" opacity=".9"/>`;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .1; s += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a - .05) * 1700)} ${f1(cy + Math.sin(a - .05) * 1700)} L${f1(cx + Math.cos(a + .05) * 1700)} ${f1(cy + Math.sin(a + .05) * 1700)}Z" fill="#ffe7a0" opacity=".15"/>`; }
    const cid = uid('thClip');
    s += `<defs><clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath></defs>`;
    s += `<g clip-path="url(#${cid})"><g transform="translate(${cx} ${cy}) scale(.92) translate(-1000 -600)">${P('eden')}</g>${TB.light(cx + 20, cy - 160, 420, '#fffbe0', .55)}</g>`;
    s += STYLE_V2 ? `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx + 14)}" ry="${f1(ry + 14)}" fill="none" stroke="${STYLE.PAL.ochreDk}" stroke-width="14"/><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${STYLE.PAL.goldLit}" stroke-width="18"/>` : `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="#ffd86b" stroke-width="18"/><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx + 15)}" ry="${f1(ry + 15)}" fill="none" stroke="#2a1608" stroke-width="9"/>`;
    // the window's light falls on Sammy
    s += TB.light(640, 620, 640, '#ffe3a0', .45);
    s += TB.pop(CH.sammy({ x: 420, y: 1350, s: 6.3, t: .4, pose: 'stand', mood: 'wonder', gasp: true, sparkle: true, look: [.85, -.4], wind: .25, wingA: -40 }),
      { rims: [{ col: '#ffe9a8', op: 1, d: 40, blur: 10, light: [1, -.25], inset: 22 }], shade: { col: '#2a1206', op: .5, d: 190, blur: 60, light: [1, -.25] }, shadow: { dx: -30, dy: 26, blur: 30, op: .55 } });
    s += TB.bokeh(31, 26, [700, 60, 1900, 1000], { rMin: 4, rMax: 12, blur: 1.5, opMin: .35, opMax: .85, cols: ['#fff6c8', '#ffe08a'] });
    s += TB.spark(860, 250, 36) + TB.spark(1720, 150, 28) + TB.spark(1730, 880, 30);
    s += TB.blur(10, TB.leaf(1820, 1010, 3.2, -30, '#4f8a3e') + TB.leaf(1660, 1080, 2.6, 20, '#66a24c'), { op: .95 });
    s += TB.grade(1250, 500, { warmOp: .5, coolOp: .55, cool: '#140600', vig: .6 });
    s += TB.word(520, 285, 'WHOSE', { size: 165, max: 760, rot: -4, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += TB.word(540, 470, 'WORLD?', { size: 190, max: 820, rot: -4, top: '#f0ffe0', fill: '#b9f07a', bot: '#5fbf3a' });
    s += TB.corners(1);
    return s;
  },
});
