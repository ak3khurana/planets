// EP001 shot list, part A: helpers, plates, cold open, title.
'use strict';

// ───────── plates ─────────
const BOX_SQ = { x: -400, y: -200, w: 3200, h: 1500 };
const BOX_OAK = { x: -600, y: -400, w: 3200, h: 1700 };
const BOX_IN = { x: -400, y: -300, w: 2800, h: 1700 };
definePlate('sq_back', BOX_SQ, () => SETS.squareBack(), 1.0);
definePlate('sq_mid', BOX_SQ, () => SETS.squareMid(), 1.5);
definePlate('sq_front', BOX_SQ, () => SETS.squareFront(), 1.2);
definePlate('oak_back', BOX_OAK, () => SETS.oakBack({}), 1.0);
definePlate('oak_tree', BOX_OAK, () => SETS.oakTree({}), 1.45);
definePlate('oak_back_ev', BOX_OAK, () => SETS.oakBack({ evening: 1 }), 1.0);
definePlate('oak_tree_ev', BOX_OAK, () => SETS.oakTree({ evening: 1 }), 1.45);
definePlate('lab_back', BOX_IN, () => SETS.labBack(), 1.35);
definePlate('lab_bench', BOX_IN, () => SETS.labBench(), 1.35);
definePlate('lib_back', BOX_IN, () => SETS.libBack(), 1.3);
definePlate('lib_desk', BOX_IN, () => SETS.libDesk(), 1.3);
definePlate('shop_back', BOX_IN, () => SETS.shopBack(), 1.3);
definePlate('shop_counter', BOX_IN, () => SETS.shopCounter(), 1.3);
definePlate('bark', { x: -200, y: -200, w: 2320, h: 1480 }, () => RW.bark(), 1.3);
definePlate('eden', { x: 0, y: 0, w: 1920, h: 1080 }, () => RW.eden(), 2.0);
definePlate('jeru', { x: 0, y: 0, w: 1920, h: 1080 }, () => RW.jerusalem(), 2.0);
definePlate('pano', { x: -400, y: -1800, w: 6600, h: 3100 }, () => SETS.pano(), .9);
definePlate('meadow', BOX_SQ, () => SETS.meadow(), 1.2);
definePlate('recap', BOX_IN, () => SETS.recapStage(), 1.2);

// ───────── helpers ─────────
const KEY = { sammy: 'SAMMY', grandpa: 'GRANDPA', hazel: 'HAZEL', benny: 'BENNY', felix: 'FELIX', owl: 'OWL', turnip: 'TURNIP', glitz: 'GLITZ', glam: 'GLAM', goose: 'GOOSE' };
function A(name, t, o = {}) {
  const key = KEY[name];
  const base = { t, talk: mouth(key, t), blink: blinkOf(key, t) };
  if (name === 'glitz' || name === 'glam') return CH.magpie(Object.assign(base, { twin: name }, o));
  return CH[name](Object.assign(base, o));
}
const look = (sx, f, tx, ty = 0) => [clamp((tx - sx) * (f || 1) / 260, -1, 1), ty];
// look toward whoever is talking (cast: {name: x})
function lookMap(t, cast, f = {}) {
  const sp = speakerAt(t); const out = {};
  const spName = sp && Object.keys(KEY).find(k => KEY[k] === sp);
  for (const n in cast) {
    if (spName && n !== spName && cast[spName] !== undefined) out[n] = look(cast[n], f[n] || 1, cast[spName], -.1);
    else out[n] = [0, 0];
  }
  return out;
}
function world(c, layers) {
  return layers.map(([d, inner]) => inner ? `<g transform="translate(960 540) scale(${f2(c[2])}) translate(${f1(-(c[0] * d + 960 * (1 - d)))} ${f1(-(c[1] * d + 540 * (1 - d)))})">${inner}</g>` : '').join('');
}
const shake = (t, t0, amp = 6, dur = .35) => { const a = t - t0; if (a < 0 || a > dur) return [0, 0]; const k = (1 - a / dur) * amp; return [Math.sin(a * 90) * k, Math.cos(a * 77) * k]; };
const frac = (id, f) => S(id) + f * (En(id) - S(id));
// time a word is spoken (first match at or after `nth`), from Whisper word timestamps
function W(id, word, nth = 0, who) {
  const b = B(id); const ws = TL.words && TL.words[id];
  if (ws) {
    const w = who || Object.keys(ws)[0];
    const clip = TL.clips.find(c => c.beat === id && c.who === w);
    const list = ws[w] || [];
    let n = 0; const target = word.toLowerCase();
    for (const [tok, a] of list) { const k = tok.toLowerCase().replace(/[^a-z0-9']/g, ''); if (k.startsWith(target)) { if (n === nth) return clip.start + a; n++; } }
  }
  return b.start + (b.end - b.start) * .5;
}
const since = (t, t0) => t - t0;
const between = (t, a, b) => t >= a && t < b;
function camKF(t, keys) { return kf(t, keys); }
// screen-space overlay helper
const UI = s => s;

// ───────── style 2 (folk-modern) kit for the drawing the shot files do themselves ─────────
// Built only when STYLE_V2 (style 1 never calls it, so its frames stay byte-identical). The look follows the FX cards of
// engine/v2/fx.js: cream paper, a flat teal frame, an ochre rule, a flat offset shadow, ink-on-cream text, two-tone
// planes lit from the upper left, no outlines. Every helper keeps the style-1 box it replaces (same centre and size).
//   V2K.card(x,y,w,h,o)       printed card centred on (x,y) (FX.parch frame); o: col, T (frame band), r, face, keys, knots
//   V2K.chip(x,y,w,h,o)       a small card (thin band, no keys) for the chips, pills and labels the shots draw
//   V2K.seal(r,o)             round icon seal centred on 0,0 (replaces <circle r fill=cream stroke=OUT>); o.col ring colour
//   V2K.slip(x,y,str,o)       a caption on a paper slip (replaces outlined floating text); o: size, font, weight, fill,
//                             anchor, italic, ls, max, frame
//   V2K.ribbon(x,y,str,o)     a one-line printed ribbon (FX.headline's band); o: size, fill, rot
//   V2K.word(x,y,str,o)       display lettering (titles, the logo): honey letters, a lower shade plane, a deep offset print
//   V2K.arrow(...)            flat arrow (same args as shots_d.js arrow())
//   V2K.chalk(svg,tint)       an icon redrawn in chalk tones of one palette tint (for the chalkboard)
//   V2K.bubble(r)             thought bubble disc (FX.think's cloud language)
const V2K = STYLE_V2 ? (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, lune = STYLE.lune;
  const C = { ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', verm: PAL.vermDk, shadow: '#3a2117', frame: PAL.tealDk };
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  const T = (x, y, s, o = {}) => txt(x, y, s, Object.assign({}, o, { stroke: false }));
  const card = (x, y, w, h, o = {}, inner = '') => FX.parch(x, y, w, h, inner, 1, { _frame: o, _raw: true, rot: o.rot });
  const chip = (x, y, w, h, o = {}, inner = '') => card(x, y, w, h, Object.assign({ T: 7, r: Math.min(18, h / 2) }, o), inner);
  function seal(r, o = {}) {
    const F = o.col || C.frame;
    let s = `<circle cx="${f1(r * .06)}" cy="${f1(r * .09)}" r="${f1(r)}" fill="${C.shadow}" opacity=".2"/>`;
    s += `<circle r="${f1(r)}" fill="${F}"/>` + lune(0, 0, r, r, 315, 135, dk(F, .2)) + lune(0, 0, r, r, 190, 255, lit(F, .16));
    const ri = r - Math.max(4, r * .085);
    s += `<circle r="${f1(ri)}" fill="${o.face || PAL.milk}"/>` + lune(0, 0, ri, ri, 330, 150, o.face ? dk(o.face, .06) : PAL.paper);
    if (r >= 40) s += `<circle r="${f1(ri - 3)}" fill="none" stroke="${PAL.ochreLit}" stroke-width="2" stroke-dasharray="0.1 7" stroke-linecap="round"/>`;
    return s;
  }
  function slip(x, y, str, o = {}) {
    const size0 = o.size || 40, fam = o.font || 'Nunito', wt = o.weight || 900, ls = o.ls || 0;
    const size = o.max ? fitSize(str, o.max, size0, fam, wt, ls, o.italic) : size0;
    const tw = textW(str, size, fam, wt, ls, o.italic), pad = size * .5, w = tw + 2 * pad, h = size * 1.3;
    const cx = o.anchor === 'start' ? x + tw / 2 : o.anchor === 'end' ? x - tw / 2 : x, cy = y - size * .3;
    let s = card(cx, cy, w + 14, h + 14, Object.assign({ T: 7, r: Math.min(14, h / 2), col: o.frame || C.frame }, o.card || {}));
    return s + T(x, y, str, { size, font: fam, weight: wt, fill: o.fill || C.brown, anchor: o.anchor, italic: o.italic, ls });
  }
  const ribbon = (x, y, str, o = {}) => FX.headline(x, y, [str], 1, { size: o.size || 60, rot: o.rot || .001, fills: [o.fill || '#fff7e6'] });
  // display lettering: honey face, a lower shade plane (light from above), a deep warm offset print under it
  function word(x, y, str, o = {}) {
    const size = o.size || 132, fam = o.font || 'Fraunces', wt = o.weight || 900, face = o.face || PAL.honeyLit, id = uid('v2w');
    const a = `x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${fam}" font-weight="${wt}" font-size="${f1(size)}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}`, e = esc(str);
    const d = o.depth === undefined ? size * .05 : o.depth;
    const rw = o.rim ? size * .08 : 0, pc = o.print || PAL.barkDk;
    let s = `<text ${a} fill="${pc}"${rw ? ` stroke="${pc}" stroke-width="${f1(rw)}" stroke-linejoin="round"` : ''} transform="translate(${f1(d * .7)} ${f1(d)})">${e}</text>`;
    if (o.rim) s += `<text ${a} fill="${o.rim}" stroke="${o.rim}" stroke-width="${f1(rw)}" stroke-linejoin="round">${e}</text>`;
    s += `<text ${a} fill="${face}">${e}</text>`;
    s += `<clipPath id="${id}"><rect x="${f1(x - size * 12)}" y="${f1(y - size * .3)}" width="${f1(size * 24)}" height="${f1(size * .5)}"/></clipPath><text ${a} fill="${o.shade || mx(face, PAL.ochre, .55)}" clip-path="url(#${id})">${e}</text>`;
    return s;
  }
  function arrow(x1, y1, x2, y2, col = PAL.ochreDk, w = 7, p = 1) {
    if (p <= 0) return '';
    const x = lerp(x1, x2, p), y = lerp(y1, y2, p), a = Math.atan2(y - y1, x - x1), ca = Math.cos(a), sa = Math.sin(a);
    const hx = x - ca * 20, hy = y - sa * 20, nx = -sa, ny = ca, hw = w / 2;
    const P = pts => 'M' + pts.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
    let s = `<path d="${P([[x1 + nx * hw * .7, y1 + ny * hw * .7], [hx + nx * hw, hy + ny * hw], [hx - nx * hw, hy - ny * hw], [x1 - nx * hw * .7, y1 - ny * hw * .7]])}" fill="${col}"/>`;
    s += `<path d="${P([[x, y], [hx + nx * 14, hy + ny * 14], [hx - nx * 14, hy - ny * 14]])}" fill="${col}"/>`;
    s += `<path d="${P([[x, y], [hx - nx * 14, hy - ny * 14], [hx, hy]])}" fill="${dk(col, .18)}"/>`;
    return s;
  }
  // chalk: every fill and stroke of an icon becomes a chalk tone of `tint` by its lightness (dark parts sink into the board)
  const lum = h => { const [r, g, b] = STYLE.rgb(h); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
  const BOARD = '#2f4a3a';
  function chalk(svg, tint = PAL.milk) {
    const tone = h => mx(BOARD, tint, clamp(.42 + .7 * lum(h)));
    return `<g opacity=".9">${svg.replace(/(fill|stroke)="(#[0-9a-fA-F]{6})"/g, (m, k, c) => `${k}="${tone(c)}"`).replace(/fill="url\(#st\w+\)"/g, 'fill="none"')}</g>`;
  }
  function bubble(r) {
    let s = `<circle cx="7" cy="9" r="${r}" fill="${C.shadow}" opacity=".18"/><circle r="${r}" fill="${PAL.milk}"/>`;
    s += lune(0, 0, r, r, 340, 140, PAL.paper2) + lune(0, 0, r * .96, r * .96, 10, 110, dk(PAL.paper2, .06));
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; s += `<circle cx="${f1(Math.cos(a) * (r - 8))}" cy="${f1(Math.sin(a) * (r - 8))}" r="2.2" fill="${PAL.ochreLit}"/>`; }
    return s;
  }
  return { PAL, C, dk, lit, mx, lune, rr, T, card, chip, seal, slip, ribbon, word, arrow, chalk, bubble, glow: 'url(#stGlow)' };
})() : null;

// ───────── shot registry ─────────
const CUTS = [], TRANS = [];
function cut(at, draw) { CUTS.push({ at, draw }); }
function trans(at, type, dur = .9, o = {}) { TRANS.push({ at, type, dur, ...o }); }
const EPISODE = {
  frame(t) {
    let i = 0; while (i + 1 < CUTS.length && CUTS[i + 1].at <= t) i++;
    let res = CUTS[i].draw(t);
    if (typeof res === 'string') res = { svg: res };
    for (const tr of TRANS) {
      const a = tr.at - tr.dur / 2, b = tr.at + tr.dur / 2;
      if (t < a || t > b) continue;
      const p = (t - a) / tr.dur;
      if (tr.type === 'leaf') res.svg += FX.leafWipe(p, tr.seed || 1);
      if (tr.type === 'fade') {
        // crossfade: draw the other side underneath
        const j = t < tr.at ? i + 1 : i - 1;
        if (CUTS[j]) { let o2 = CUTS[j].draw(t); if (typeof o2 === 'string') o2 = { svg: o2 }; const k = t < tr.at ? Ease.sine(p * 2) * .5 : 1 - Ease.sine((1 - p) * 2) * .5; res.svg = t < tr.at ? `${res.svg}<g opacity="${f2(k)}">${o2.svg}</g>` : `${o2.svg}<g opacity="${f2(k)}">${res.svg}</g>`; }
      }
      if (tr.type === 'dip') { const k = 1 - Math.abs(p * 2 - 1); res.svg += `<rect width="1920" height="1080" fill="${tr.col || '#fff4d6'}" opacity="${f2(Ease.sine(k))}"/>`; }
      if (tr.type === 'iris') { const k = Math.abs(p * 2 - 1); res.svg += `<path d="M-10 -10 H1930 V1090 H-10Z M960 ${f1(540 - 1200 * k)} a${f1(1200 * k)} ${f1(1200 * k)} 0 1 0 0.1 0Z" fill="#1a0f06" fill-rule="evenodd"/>`; }
    }
    return res;
  },
};

// ───────── series style: grown-ups' Like/Subscribe/Share reminder at the calm opening of the Seed Lab ─────────
EPISODE.style = { cta: S('s00') + 1.2, ctaDur: 7 };

// ───────── extra sets used by this episode ─────────
function antHill(x, y, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-260 0 C-200 -180 -80 -300 0 -310 C80 -300 200 -180 260 0Z" fill="#c8945e" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 0; i < 9; i++) g += `<path d="M${-220 + i * 50} ${-20 - (i % 3) * 30} q20 -10 40 0" stroke="#a87444" stroke-width="5" fill="none"/>`;
  g += [[-90, -120], [40, -180], [110, -90], [-20, -60]].map(([wx, wy]) => `<circle cx="${wx}" cy="${wy}" r="22" fill="#ffe08a" stroke="${OUT}" stroke-width="4"/><path d="M${wx - 22} ${wy} H${wx + 22}" stroke="${OUT}" stroke-width="3"/>`).join('');
  g += `<g transform="translate(150 -240)"><circle r="40" fill="#9aa0a6" stroke="${OUT}" stroke-width="5"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect transform="rotate(${a})" x="-9" y="-54" width="18" height="18" fill="#9aa0a6" stroke="${OUT}" stroke-width="3"/>`).join('')}<circle r="14" fill="#6a7076" stroke="${OUT}" stroke-width="3"/></g>`;
  g += `<path d="M-40 0 V-60 Q0 -96 40 -60 V0Z" fill="#6a4426" stroke="${OUT}" stroke-width="5"/>`;
  g += sign(0, -330, 300, 54, 'ANT HILL WORKS', { size: 26, bg: '#f6e7c4' });
  return g + `</g>`;
}
SETS.pano = () => {
  let s = `<defs>${skyGrad('skyPano', [[0, '#5fa8d8'], [.4, '#9fd0ea'], [.75, '#d9eee6'], [1, '#fbe3b0']])}</defs>`;
  s += `<rect x="-400" y="-1800" width="6600" height="3100" fill="url(#skyPano)"/>`;
  [[200, -900, 1.4], [1400, -1300, 1.1], [2600, -1000, 1.5], [3600, -1500, 1.2], [600, -300, 1], [2000, -500, 1.2], [3200, -200, 1]].forEach(([x, y, k]) => s += cloud(x, y, k));
  s += hill('M-400 720 C600 560 1600 600 2600 640 C3600 600 4600 560 6200 660 L6200 1300 L-400 1300Z', '#a9cfa0');
  s += hill('M-400 780 C800 680 1800 720 3000 730 C4200 700 5200 680 6200 740 L6200 1300 L-400 1300Z', '#8dbb7f');
  [[-200, 780, .9], [900, 770, .8], [2300, 790, .9], [3400, 770, .8], [5900, 780, .9]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#6fa45a', '#86b86c', '#a3cd86'], '#7a5f44', i + 20));
  s += tradingPost(300, 860, 1);
  s += cottage(900, 850, .8, '#efd9b0', '#7a8a4a', '#9a4a4a');
  s += honeyBank(1500, 860, 1);
  s += cottage(2120, 850, .85, '#e6d0a8', '#9a5a7a', '#4f7a9a');
  s += antHill(2800, 860, 1);
  s += `<path d="M-400 850 L6200 850 L6200 1300 L-400 1300Z" fill="#cbb48a"/>` + stones(-400, 860, 3400, 1300, 31, 7);
  s += `<path d="M3300 850 C3800 840 4300 845 6200 850 L6200 1300 L3300 1300Z" fill="#7fb35a"/>`;
  s += oakTrunk(4700, 1000, 1.55, {});
  s += oakCanopy(4700, 1000, 1.55, ['#4f8a3e', '#66a24c', '#86bf64'], 3);
  for (let i = 0; i < 26; i++) s += tuft(3300 + i * 110, 900 + (i % 3) * 40, 1.3);
  return s;
};
SETS.meadow = () => {
  let s = `<defs>${skyGrad('skyMd', [[0, '#f6b46a'], [.5, '#fad89a'], [1, '#fdecc4']])}</defs><rect x="-400" y="-200" width="3200" height="1500" fill="url(#skyMd)"/>`;
  s += `<circle cx="1500" cy="420" r="220" fill="url(#gHalo)" opacity=".8"/>`;
  [[200, 150, 1.1], [900, 90, .9], [1900, 160, 1.2]].forEach(([x, y, k]) => s += cloud(x, y, k, '#fff4e0', .9));
  s += hill('M-400 640 C200 520 800 560 1200 580 C1700 540 2200 520 2800 600 L2800 1300 L-400 1300Z', '#c8c87a');
  s += `<g opacity=".85"><path d="M1238 700 C1242 640 1238 520 1228 430 L1272 430 C1262 520 1258 640 1262 700Z" fill="#8a6a4a" stroke="${OUT}" stroke-width="3"/>${oakCanopy(1250, 700, .3, ['#7a8a4a', '#94a05a', '#b0b46a'], 5)}</g>`;
  s += hill('M-400 760 C300 680 900 720 1300 730 C1800 710 2300 690 2800 740 L2800 1300 L-400 1300Z', '#a6b860');
  s += `<path d="M-400 860 C400 830 1400 840 2800 860 L2800 1300 L-400 1300Z" fill="#8fae4e" stroke="${OUT}" stroke-width="4"/>`;
  const r = R(55); for (let i = 0; i < 60; i++) { const x = -350 + r() * 3100, y = 880 + r() * 360; s += flowerS(x, y, 1 + r() * .5, ['#f07c7c', '#ffd36a', '#fff', '#b58ae0', '#8fb7ff'][i % 5]); }
  for (let i = 0; i < 30; i++) s += tuft(-350 + i * 110, 900 + (i % 4) * 60, 1.3, '#6f9a3c');
  return s;
};
SETS.recapStage = () => {
  let s = `<rect x="-400" y="-300" width="2800" height="1700" fill="#3a5a3a"/>`;
  for (let i = 0; i < 30; i++) s += `<path d="M${-400 + i * 100} -300 V1400" stroke="#2f4a30" stroke-width="40" opacity=".5"/>`;
  // curtains
  const curtain = (x, flip) => { let g = `<g transform="translate(${x} 0) scale(${flip} 1)"><path d="M0 -300 H420 C380 200 300 600 240 1100 H0Z" fill="#2f7a4a" stroke="${OUT}" stroke-width="6"/>`; for (let i = 1; i < 6; i++) g += `<path d="M${i * 66} -300 C${i * 60} 200 ${i * 44} 600 ${i * 36} 1100" stroke="#245e38" stroke-width="10" fill="none"/>`; g += `<path d="M0 520 C120 560 220 560 300 520" stroke="#f2c23a" stroke-width="14" fill="none"/></g>`; return g; };
  s += curtain(-400, 1) + curtain(2400, -1);
  s += `<path d="M-400 -300 H2400 V-60 C1600 0 400 0 -400 -60Z" fill="#2f7a4a" stroke="${OUT}" stroke-width="6"/><path d="M-400 -60 C400 0 1600 0 2400 -60" stroke="#f2c23a" stroke-width="12" fill="none"/>`;
  // stage floor
  s += `<path d="M-400 880 H2400 V1400 H-400Z" fill="#a8743f" stroke="${OUT}" stroke-width="6"/>`;
  for (let i = 0; i < 20; i++) s += `<path d="M${-400 + i * 160} 880 L${-600 + i * 190} 1400" stroke="#8a5a30" stroke-width="4"/>`;
  // big board
  s += `<rect x="240" y="120" width="1440" height="620" rx="40" fill="url(#gWood)" stroke="${OUT}" stroke-width="8"/><rect x="270" y="150" width="1380" height="560" rx="28" fill="#2f4a3a" stroke="#e8b878" stroke-width="5"/>`;
  s += sign(960, 110, 520, 96, 'SEED RECAP', { size: 54, bg: '#ffe9a0', trim: '#c9961e', rx: 30 });
  return s;
};

// ───────── shared scene: TOWN SQUARE ─────────
const SQ = { cartX: 1520, cartY: 1010, cartS: .88 };
function hayBale(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0 L-100 -110 L100 -110 L110 0Z" fill="#e8c86a" stroke="${OUT}" stroke-width="5"/><path d="M-104 -40 H104 M-102 -76 H102" stroke="#b8963a" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-96 + i * 16} -110 l${(i % 2) * 6 - 3} -14" stroke="#c9a64a" stroke-width="4"/>`).join('')}</g>`; }
function squareScene(t, c, inner, o = {}) {
  return world(c, [[.35, P('sq_back')], [.75, ''], [1, P('sq_mid') + SETS.squareLive(t) + (o.hay ? hayBale(1160, 1030, .95) : '') + (o.noCart ? '' : cart(Object.assign({ x: SQ.cartX, y: SQ.cartY, s: SQ.cartS, t }, o.cart || {}))) + inner], [1.25, P('sq_front')]]);
}

// ═════════════ COLD OPEN ═════════════
// 1) golden morning; a blur zips through the treetops
cut(0, t => {
  const c = camKF(t, [[0, [980, 380, 1.08]], [S('c01'), [1040, 470, 1.0]]]);
  let inner = '';
  // Sammy as a streaking blur across the trees (two passes)
  const pass = (t0, x0, x1, y0, y1) => { const u = (t - t0) / .9; if (u < 0 || u > 1) return ''; const x = lerp(x0, x1, Ease.io(u)), y = lerp(y0, y1, u) + Math.sin(u * 9) * 20; let s = ''; for (let k = 6; k >= 1; k--) s += `<ellipse cx="${f1(x - k * 34)}" cy="${f1(y)}" rx="${36 - k * 3}" ry="${14 - k}" fill="${STYLE_V2 ? V2K.PAL.pip : '#b07a4d'}" opacity="${f2(.12 * (7 - k) / 2)}"/>`; return s + CH.sammy({ x, y, s: .55, t, pose: 'fly', wind: 1, coin: true, coinGlow: .8 }) + FX.feathers(t, t0 + .3, x - 80, y, 4, 3); };
  inner += pass(.6, -100, 2300, 360, 280) + pass(1.9, 2400, 700, 300, 520);
  inner += FX.sparkles(t, 2150, 600, 200, 8, 2, '#ffffff');
  return { svg: squareScene(t, c, inner, { noCart: true }) };
});
// 2) tracking shot: Sammy flying, coin clutched, shouting
cut(S('c01'), t => {
  const lt = t - S('c01'), d = En('c01') - S('c01');
  const c = [lerp(-100, 1500, lt / (d + 1.2)), 430, 1.15];
  const py = 470 + Math.sin(lt * 5) * 14;
  let ui = '';
  for (let i = 0; i < 9; i++) { const y = 300 + (i * 97) % 460, x = 1920 - ((lt * 1400 + i * 260) % 2400); ui += `<path d="M${f1(x)} ${y} h${140 + (i % 3) * 60}" stroke="${STYLE_V2 ? V2K.PAL.milk : '#fff'}" stroke-width="${3 + i % 3}" opacity=".55"${STYLE_V2 ? ' stroke-linecap="round"' : ''}/>`; }
  ui += CH.sammy({ x: 900, y: py, s: 1.6, t, pose: 'fly', wind: 1, coin: true, coinGlow: 1, mood: 'excited', talk: mouth('SAMMY', t), blink: 0, look: [.5, 0] });
  ui += FX.feathers(t, S('c01') + .3, 760, py - 80, 3, 9);
  return { svg: squareScene(t, c, '', { noCart: true }) + ui };
});
// 3) crash-landing into the square; the cart reveal (cha-ching)
cut(S('c02'), t => {
  const lt = t - S('c02');
  const c = camKF(t, [[S('c02'), [1180, 700, 1.0]], [En('c02'), [1340, 720, 1.12]]]);
  const u = clamp(lt / 1.4);
  const px = lerp(300, 1200, Ease.out(u)), py = lt < .5 ? lerp(380, 1000, Ease.in(lt / .5)) : 1010 - Math.abs(Math.sin(lt * 7)) * 60 * Math.max(0, 1 - lt / 1.2);
  const rot = lt < 1.25 ? lt * 900 : 0;
  let inner = CH.sammy({ x: px, y: py, s: 1.0, rot: rot % 360 * (lt < 1.25 ? 1 : 0), t, pose: lt < .5 ? 'fly' : 'stand', mood: lt > 1.3 ? 'excited' : 'worried', coin: lt < .5, blink: lt > 1.3 ? blinkOf('SAMMY', t) : 0, look: [.6, -.3] });
  inner += FX.dust(t, S('c02') + .5, 560, 1010, 6, 4) + FX.dust(t, S('c02') + 1.0, 1080, 1012, 7, 5) + FX.feathers(t, S('c02') + .5, 560, 960, 5, 6);
  // cha-ching sparkle on the sign
  if (lt > 1.85) inner += FX.sparkles(t, SQ.cartX, SQ.cartY - 600, 260, 10, 3);
  return { svg: squareScene(t, c, inner, { cart: { swingSpin: lt * 1.2 } }) };
});
// 4) Felix slides in and pitches; Sammy dazzled
const FEN_X = 1880;
function cartTwoShot(t, o = {}) {
  const fIn = clamp((t - S('c03')) / .55);
  const fx = lerp(2400, FEN_X, Ease.out(fIn));
  const cast = { sammy: 1200, felix: fx };
  const lm = lookMap(t, cast, { felix: -1 });
  let inner = '';
  const fpose = o.fpose || 'idle';
  inner += A('felix', t, { x: fx, y: 1010, s: 1.05, f: -1, pose: fpose, look: lm.felix, mood: o.fmood || 'sly', toothGlint: o.glint || 0 });
  inner += A('sammy', t, Object.assign({ x: 1200, y: 1010, s: 1.05, look: lm.sammy, coinGlow: .9 }, o.sammy || {}));
  return inner;
}
cut(S('c03'), t => {
  const swingPush = prog(t, W('c03', 'sparkle') - .4, En('c03'), Ease.io);
  const c = mix([1420, 660, 1.25], [1590, 640, 1.55], swingPush);
  let inner = cartTwoShot(t, { fpose: t > W('c03', 'feast') - .2 ? 'present' : 'idle', sammy: { mood: 'happy', look: [.8, -.4] } });
  return { svg: squareScene(t, c, inner, { cart: { swingSpin: t * 1.5 } }) };
});
cut(S('c04'), t => { // "Ooh! Shiny!" close on Sammy's sparkling eyes
  const c = camKF(t, [[S('c04'), [1215, 880, 2.3]], [En('c04') + .3, [1225, 875, 2.45]]]);
  let inner = cartTwoShot(t, { fpose: 'present', sammy: { mood: 'wonder', sparkle: true, look: [.9, -.6], gasp: 0 } });
  inner += FX.sparkles(t, 1290, 880, 70, 6, 11);
  return { svg: squareScene(t, c, inner, { cart: { swingSpin: t * 1.5 } }) };
});
cut(S('c05'), t => { // "Today only... one... coin." lean in
  const c = camKF(t, [[S('c05'), [1600, 720, 1.5]], [En('c05'), [1680, 700, 1.75]]]);
  const glint = env(t, W('c05', 'coin') - .1, W('c05', 'coin') + .6, .12, .3);
  let inner = cartTwoShot(t, { fpose: 'lean', glint, sammy: { mood: 'excited', look: [1, -.2] } });
  return { svg: squareScene(t, c, inner, { cart: { swingSpin: t * 1.2 } }) };
});
cut(S('c06'), t => { // "I HAVE one coin! Look!"
  const lift = prog(t, S('c06') + .5, S('c06') + 1.0, Ease.back);
  const c = camKF(t, [[S('c06'), [1400, 760, 1.3]], [En('c06') + .6, [1360, 740, 1.4]]]);
  let inner = cartTwoShot(t, { fpose: 'idle', fmood: 'happy', sammy: { pose: 'raise', lift, mood: 'excited', coinGlow: lift * 1.2, look: [0, -.6] } });
  inner += FX.sparkles(t, 1240, 830, 90, 7, 13);
  return { svg: squareScene(t, c, inner, { cart: { swingSpin: t * 1.2 } }) };
});
cut(S('c07'), t => { // "Then drop it right here..."
  const c = camKF(t, [[S('c07'), [1480, 760, 1.25]], [En('c07') + .5, [1560, 800, 1.45]]]);
  let inner = cartTwoShot(t, { fpose: 'paw', sammy: { pose: 'hold', lift: prog(t, S('c07'), En('c07'), Ease.io) * .9 + .1, mood: 'happy', look: [1, 0] } });
  return { svg: squareScene(t, c, inner, { cart: { swingSpin: t * 1.2 } }) };
});
// slow-motion coin over the paw; THUD... THUD
function coinOverPaw(t, freeze = 0) {
  return cartTwoShot(t, { fpose: 'paw', sammy: { pose: 'offer', mood: 'happy', look: [1, 0], coinGlow: 1, coinSpin: freeze ? 0 : t * .8 } });
}
cut(S('c08'), t => {
  const sh = shake(t, S('c08') + .2, 5).map((v, i) => v + shake(t, S('c08') + 1.2, 6)[i]);
  const c = [1310 + sh[0], 880 + sh[1], 2.4];
  return { svg: squareScene(t, c, coinOverPaw(t), { cart: { swingSpin: t * .3 } }), grade: 'saturate(1.1)' };
});
// distant Grandpa on the road: "Piiiip... waaaait..."
cut(S('c09'), t => {
  const c = camKF(t, [[S('c09'), [1400, 720, 1.8]], [En('c09') + .4, [1410, 730, 2.0]]]);
  const step = (t - S('c09')) * 1.1;
  // a dusty lane winds up the hill toward the Old Oak; Grandpa is a small figure on it
  let inner = STYLE_V2 ? laneV2() : `<path d="M1180 900 C1260 840 1330 800 1360 772 C1400 740 1470 726 1520 716" stroke="#e6d3a8" stroke-width="46" fill="none" opacity=".9"/><path d="M1180 900 C1260 840 1330 800 1360 772 C1400 740 1470 726 1520 716" stroke="#d6bf8e" stroke-width="4" stroke-dasharray="10 16" fill="none"/>`;
  inner += CH.grandpa({ x: 1330 + step * 3, y: 790 - step * 2, s: .26, f: 1, t, pose: 'walk', walkPhase: step * 2, talk: mouth('GRANDPA', t) });
  return { svg: world(c, [[1, P('sq_back') + inner]]) };
});
// style 2: the lane as a flat plane that runs in from below the frame and narrows over the rise (no sausage ends)
function laneV2() {
  const { PAL, dk } = V2K, pts = [[960, 1110, 230], [1180, 900, 140], [1360, 774, 86], [1520, 718, 44], [1680, 688, 8]];
  const sm = (i, k) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [pts[i][0] - dy / L * pts[i][2] / 2 * k, pts[i][1] + dx / L * pts[i][2] / 2 * k]; };
  const side = k => pts.map((_, i) => sm(i, k));
  const path = (A, Bs) => 'M' + A.concat(Bs.slice().reverse()).map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z';
  const L = side(-1), R = side(1), Mi = side(.45);
  return `<path d="${path(L, R)}" fill="${PAL.paper2}" opacity=".95"/><path d="${path(Mi, R)}" fill="${dk(PAL.paper2, .07)}" opacity=".9"/>` +
    [[1080, 1000, 9], [1250, 860, 6], [1440, 748, 4], [1130, 930, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * .55)}" fill="${PAL.paper3}"/>`).join('');
}
// freeze-frame; Sammy talks to camera
function freezeBG(t) {
  const c = [1440, 780, 1.32];
  const frozen = squareScene(S('c10'), c, cartTwoShot(S('c10') - .001, { fpose: 'paw', sammy: { pose: 'offer', look: [1, 0], coinGlow: .8 } }), { cart: { swingSpin: 1.2 } });
  return `<g style="filter:saturate(.25) sepia(.35) brightness(1.02)">${frozen}</g><rect width="1920" height="1080" fill="#3a2410" opacity=".12"/>`;
}
cut(S('c10'), t => {
  const lt = t - S('c10');
  const turn = prog(t, S('c10') + .2, S('c10') + .9, Ease.back);
  let s = freezeBG(t);
  // "FREEZE" corner frame
  s += `<g opacity="${f2(clamp(lt * 4))}"><path d="M60 60 h120 M60 60 v80 M1860 60 h-120 M1860 60 v80 M60 1020 h120 M60 1020 v-80 M1860 1020 h-120 M1860 1020 v-80" stroke="#fff7e6" stroke-width="10"/></g>`;
  // Sammy pops forward in full color
  const px = lerp(1150, 760, turn), py = lerp(1000, 980, turn), ps = lerp(1.0, 2.6, turn);
  const inset = prog(t, W('c11', 'tortoise') - .2, W('c11', 'tortoise') + .3, Ease.back) * (1 - prog(t, En('c11') - .1, En('c11') + .3));
  s += `<g transform="translate(0 0)">${A('sammy', t, { x: px, y: py, s: ps, mood: t > S('c12') ? 'excited' : 'happy', look: [0, 0], pose: t > S('c12') ? 'stand' : 'hold', coinGlow: .9, tilt: Math.sin(t * 2) * 3 })}</g>`;
  // picture-in-picture: Grandpa... walking... very slowly
  if (inset > 0 && STYLE_V2) {
    // style 2: a round printed window (teal ring, cream rim) on the frozen frame; the slip below says how long
    const k = inset, { PAL, dk } = V2K;
    s += `<g transform="translate(1440 400) scale(${f2(k)})">${V2K.seal(236)}<clipPath id="pip_in"><circle r="212"/></clipPath><g clip-path="url(#pip_in)"><rect x="-240" y="-240" width="480" height="480" fill="${PAL.sky}"/><path d="M-240 40 Q-60 -6 240 50 V260 H-240Z" fill="${PAL.sageLit}"/><path d="M-240 120 Q20 84 240 128 V260 H-240Z" fill="${PAL.sage}"/><path d="M-240 196 Q20 170 240 200 V260 H-240Z" fill="${dk(PAL.sage, .1)}"/>${CH.grandpa({ x: -40, y: 150, s: .62, t, pose: 'walk', walkPhase: t * .7 })}</g>`;
    s += `<g transform="translate(150 -170)">${ICON.clock(.9)}<path d="M0 0 L${f1(Math.cos(t * 6) * 24)} ${f1(Math.sin(t * 6) * 24)}" stroke="${PAL.verm}" stroke-width="5" stroke-linecap="round"/></g>`;
    s += V2K.slip(0, 300, '≈ 20 minutes', { size: 46 }) + `</g>`;
  } else if (inset > 0) {
    const k = inset;
    s += `<g transform="translate(1440 400) scale(${f2(k)})"><circle r="230" fill="#cfe7d2" stroke="${OUT}" stroke-width="10"/><clipPath id="pip_in"><circle r="225"/></clipPath><g clip-path="url(#pip_in)"><rect x="-240" y="60" width="480" height="200" fill="#9fc27a"/>${CH.grandpa({ x: -40, y: 150, s: .62, t, pose: 'walk', walkPhase: t * .7 })}</g>`;
    s += `<g transform="translate(150 -170)">${ICON.clock(.9)}<path d="M0 0 L${f1(Math.cos(t * 6) * 24)} ${f1(Math.sin(t * 6) * 24)}" stroke="#c43b3b" stroke-width="5"/></g>`;
    s += txt(0, 300, '≈ 20 minutes', { size: 46, font: 'Nunito', fill: '#fff7e6', sw: 8 }) + `</g>`;
  }
  // "might not even be mine!" question mark on the coin
  const q = prog(t, W('c12', 'mine') - .2, W('c12', 'mine') + .3, Ease.back);
  if (q > 0) s += `<g transform="translate(1260 420) scale(${f2(q)})">${coin(0, 0, 70, { glow: 1 })}${STYLE_V2 ? V2K.word(80, -40, '?', { size: 150, face: V2K.PAL.coral, shade: V2K.PAL.coralDk }) : txt(80, -40, '?', { size: 150, fill: '#f2a83a', sw: 18 })}</g>`;
  return { svg: s };
});
cut(S('c13'), t => {
  let s = freezeBG(t);
  s += `<rect width="1920" height="1080" fill="#1a0f06" opacity="${f2(.35 * prog(t, S('c13'), S('c13') + .4))}"/>`;
  const p = prog(t, S('c13') + .05, S('c13') + .6, Ease.lin);
  s += `<g transform="translate(960 300)">${coin(0, 0, 90 * popScale(p), { glow: popScale(p) })}</g>`;
  s += FX.headline(960, 560, ['Whose coin is it...', 'REALLY?'], p, { size: 104, fills: ['#fff7e6', '#ffd84a'] });
  return { svg: s };
});

// ═════════════ TITLE STING ═════════════
const TITLE_LETTERS = 'LITTLE OAK';
// advance widths (em) of the logo letters in Fraunces Black, so narrow letters like I sit snug
const TITLE_ADV = { L: .62, I: .40, T: .64, E: .62, O: .80, A: .76, K: .74, ' ': .34 };
cut(S('t00'), t => {
  const lt = t - S('t00');
  // swoop: Trading Post → Honeycomb Bank → Ant Hill Works → up the Old Oak
  const c = camKF(lt, [[0, [530, 620, 1.05]], [2.2, [1500, 600, 1.0]], [4.2, [2800, 620, 1.0]], [6.0, [4500, 500, .85]], [8.0, [4700, -620, .78]], [11, [4700, -660, .8]]], Ease.sine);
  let inner = '';
  // Sammy flies along with the camera
  const pu = clamp(lt / 7.6);
  const pipX = lerp(200, 4600, Ease.sine(pu)) + Math.sin(lt * 2) * 60, pipY = lerp(600, -560, Ease.in(pu)) + Math.sin(lt * 3) * 40;
  // title letters bloom in leaves
  const tl0 = 7.4; let title = '';
  const letters = TITLE_LETTERS.split('');
  const SZ = 200, TRACK = 10;
  const adv = letters.map(ch => TITLE_ADV[ch] * SZ + TRACK);
  const W0 = adv.reduce((a, b) => a + b, 0) - TRACK;
  const xs = []; { let x = 4700 - W0 / 2; letters.forEach((ch, i) => { xs.push(x + adv[i] / 2 - TRACK / 2); x += adv[i]; }); }
  const un = x => (x - (4700 - W0 / 2)) / W0;
  const arcY = x => -600 - Math.sin(Math.PI * un(x)) * 70, arcR = x => -Math.cos(Math.PI * un(x)) * 12;
  // soft glow behind the logo
  const gl = prog(lt, tl0 - .2, tl0 + 1, Ease.sine);
  if (gl > 0) title += `<ellipse cx="4700" cy="-680" rx="900" ry="300" fill="${STYLE_V2 ? V2K.glow : 'url(#gHalo)'}" opacity="${f2(gl * .8)}"/>`;
  let k = 0;
  letters.forEach((ch, i) => {
    if (ch === ' ') return;
    const p = prog(lt, tl0 + k * .09, tl0 + k * .09 + .45, Ease.back); k++;
    if (p <= 0) return;
    const x = xs[i], y = arcY(x);
    title += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(arcR(x) + (1 - p) * -30)}) scale(${f2(p)})">${STYLE_V2 ? V2K.word(0, 0, ch, { size: SZ, depth: 14, rim: V2K.PAL.milk }) + GEO.leaf(-18, -160, .62, -58, V2K.PAL.sage) + GEO.leaf(30, -164, .56, 44, V2K.PAL.moss) : txt(0, 0, ch, { size: SZ, fill: '#ffe28a', sw: 24 }) + `<path d="M-34 -140 q16 -30 40 -18 q-12 26 -40 18z M10 -144 q24 -18 40 0 q-22 16 -40 0z" fill="#7ab85a" stroke="${OUT}" stroke-width="3.5"/>`}</g>`;
  });
  // a little acorn tucked under the K, the seed the whole town is named for
  const ac = prog(lt, tl0 + 1.1, tl0 + 1.6, Ease.back);
  if (ac > 0) { const ax = xs[9] + 92, ay = arcY(xs[9]) - 8; title += `<g transform="translate(${f1(ax)} ${f1(ay)}) rotate(14) scale(${f2(ac * .62)})">${acorn(0, 0, 1)}</g>`; }
  inner += title;
  // gag: Sammy flies into the "O" and has to wiggle out
  const oi = letters.indexOf('O'), oX = xs[oi], oY = arcY(oX) - 72;
  if (lt < 8.4) inner += CH.sammy({ x: pipX, y: pipY, s: 1.1, t, pose: 'fly', wind: 1, mood: 'excited' });
  else if (lt < 9.9) { const w = Math.sin(lt * 30) * 10 * (lt > 8.6 ? 1 : 0); inner += CH.sammy({ x: oX + 6, y: oY + 50, s: .8, rot: w, t, pose: 'stand', mood: 'worried', look: [0, 0] }); }
  else { const u = clamp((lt - 9.9) / .8); inner += CH.sammy({ x: oX + 6 + u * 300, y: oY + 50 - Math.sin(u * Math.PI) * 160, s: .9, t, pose: 'fly', mood: 'joy' }); }
  // lyric line (sing-along)
  let ui = '';
  const lyr = [[1.0, 'Small seeds! (Small seeds!)'], [3.0, 'Faithful hands! (Faithful hands!)'], [5.0, 'God gives the growth...'], [7.0, '...in LITTLE OAK!']];
  lyr.forEach(([a, l], i) => { const b = i < 3 ? lyr[i + 1][0] : 10.4; const p = env(lt, a, b, .2, .2); if (p > 0) ui += `<g opacity="${f2(p)}">${STYLE_V2 ? V2K.slip(960, 1000, l, { size: 52 }) : txt(960, 1000, l, { size: 52, font: 'Nunito', fill: '#fff7e6', sw: 9 })}</g>`; });
  return { svg: world(c, [[1, P('pano') + inner]]) + ui };
});
cut(S('t01'), t => {
  const lt = t - S('t01');
  const c = [4700, -660 + lt * 6, .8];
  let s = world(c, [[1, P('pano')]]);
  const p = prog(lt, 0, .5, Ease.lin);
  s += FX.parch(960, 560, 1100, 300, txt(0, -54, 'EPISODE 1', { size: 40, font: 'Nunito', fill: '#2a86b8', stroke: false, ls: 6 }) + txt(0, 40, 'Who Owns the Garden?', { size: 84, fill: '#6b3f12', stroke: false }) + `<g transform="translate(0 100)">${STYLE_V2 ? GEO.leaf(-366, 0, .56, -90, V2K.PAL.moss) + GEO.leaf(366, 0, .56, 90, V2K.PAL.sage) + acorn(0, 4, .3) : [-1, 1].map(k => `<path transform="translate(${k * 330} 0) scale(${k} 1)" d="M0 0 C18 -18 44 -18 60 0 C44 16 18 16 0 0Z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/>`).join('')}</g>`, p);
  return { svg: s };
});
trans(S('t00'), 'dip', .5, { col: '#fff4d6' });
