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
// part 1 dresses the square too: the clock-tower bell (always), Mrs. Turnip's clothesline and the tarp bundle of bare sticks
// under the cart (until the end of the Seed Lab). o.under: drawn behind the dressing; o.over: after the cast (in front)
// o.bell: time the bell was struck; o.line / o.lineO: clothesline state and options (see FUNA.clothesline)
function squareScene(t, c, inner, o = {}) {
  const part1 = t < S('r00');
  const dress = FUNA.towerBell(t, o.bell) + (part1 && !o.noLine ? FUNA.clothesline(t, o.line || {}, o.lineO || {}) : '');
  const sticks = part1 && !o.noCart && !o.noSticks ? FUNA.stickBundle(1478, 1004, .9) + FUNA.placard(SQ.cartX + 320 * SQ.cartS, SQ.cartY - 250 * SQ.cartS, SQ.cartS, t) : '';
  const cartO = Object.assign({ x: SQ.cartX, y: SQ.cartY, s: SQ.cartS, t }, part1 ? { noPlacard: true } : {}, o.cart || {});
  const w = world(c, [[.35, P('sq_back')], [.75, ''], [1, P('sq_mid') + SETS.squareLive(t) + (o.under || '') + dress + (o.hay ? hayBale(1160, 1030, .95) : '') + (o.noCart ? '' : cart(cartO)) + sticks + inner + (o.over || '')], [1.25, P('sq_front')]]);
  // colour grade: the square (sky blue against the plum cart) measures M 70-78 at medium and close range; a gentle
  // saturate(.85) brings it to ~60-66 with no wash or dimming (part one only; part two can opt in with o.grade)
  return (part1 || o.grade) && o.grade !== false ? `<g style="filter:saturate(.85)">${w}</g>` : w;
}

// ═════════════ FUN-PASS KIT (part 1: cold open, Act One, Seed Lab) ═════════════
// Wf(id, word, f): when a word is said. The Whisper words are trusted only when they belong to this beat's current take
// (their first token matches the first word of the beat's text); otherwise f, the word's measured place in the line (0..1).
function Wf(id, word, f, nth = 0, who) {
  const b = B(id), ws = TL.words && TL.words[id], norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 4);
  if (ws && b && b.text) { const w = who || Object.keys(ws)[0], l = ws[w] || []; if (l.length && norm(l[0][0]) === norm(b.text.split(/\s+/)[0])) return W(id, word, nth, who); }
  return frac(id, f);
}
// props and effects drawn by this part's shots (flat planes lit from the upper left, no outlines, tone-on-tone)
const FUNA = (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, lune = STYLE.lune;
  const G = [PAL.honeyLit, PAL.roseLit, PAL.plumLit, PAL.milk, PAL.tealLit, PAL.ochreLit, PAL.goldLit, PAL.coralLit];
  const D2R = Math.PI / 180;
  const T = (x, y, rot = 0, s = 1) => `translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${s !== 1 ? ` scale(${f2(s)})` : ''}`;
  // Catmull-Rom through keys [[t,[a,b,...]],...]; heading in degrees along a 2-D path
  function spline(keys, t) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][1].slice();
    if (t >= keys[n - 1][0]) return keys[n - 1][1].slice();
    let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
    const p0 = keys[Math.max(0, i - 1)][1], p1 = keys[i][1], p2 = keys[i + 1][1], p3 = keys[Math.min(n - 1, i + 2)][1];
    const u = (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), u2 = u * u, u3 = u2 * u;
    return p1.map((_, k) => .5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u3));
  }
  const heading = (keys, t, dt = .04) => { const a = spline(keys, t - dt), b = spline(keys, t + dt); return Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; };
  // Sammy turned about the middle of his body (spins and tumbles pivot there, not at his feet)
  function pipC(cx, cy, rot, o) {
    const s = o.s || 1, f = o.f || 1;
    return `<g transform="${T(cx, cy, rot)}"><g transform="translate(${f1(-6 * s * f)} ${f1(76 * s * (o.sy || 1))})">${CH.sammy(Object.assign({}, o, { x: 0, y: 0, rot: 0 }))}</g></g>`;
  }
  const star4 = (x, y, r, c, op = 1) => r <= .3 ? '' : `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .26)} ${f1(y - r * .26)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .26)} ${f1(y + r * .26)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .26)} ${f1(y + r * .26)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .26)} ${f1(y - r * .26)}Z" fill="${c}"${op < 1 ? ` opacity="${f2(op)}"` : ''}/>`;
  const diamond = (x, y, sz, rot, c, op = 1) => `<g transform="${T(x, y, rot)}"${op < 1 ? ` opacity="${f2(op)}"` : ''}><path d="M${f1(-sz)} 0L0 ${f1(-sz)}L${f1(sz)} 0Z" fill="${c}"/><path d="M${f1(-sz)} 0L0 ${f1(sz)}L${f1(sz)} 0Z" fill="${dk(c, .18)}"/></g>`;
  // a burst of glitter: o.n, seed, dir (deg), spread (rad), speed, g, life, size, drag
  function glitBurst(t, t0, x, y, o = {}) {
    const dt = t - t0, life = o.life || 1.6; if (dt < 0 || dt > life) return '';
    const r = R(o.seed || 5), n = o.n || 30, drag = o.drag || 1.8, g = o.g === undefined ? 700 : o.g; let s = '';
    const dd = (1 - Math.exp(-drag * dt)) / drag;
    for (let i = 0; i < n; i++) {
      const a = (o.dir === undefined ? -90 : o.dir) * D2R + (r() - .5) * (o.spread || 1.6), sp = (o.speed || 520) * (.35 + r() * .8);
      const px = x + Math.cos(a) * sp * dd, py = y + Math.sin(a) * sp * dd + .5 * g * dt * dt;
      const sz = (o.size || 6) * (.6 + r() * .8), c = G[i % G.length], op = clamp((life - dt) / (life * .45));
      s += i % 3 ? diamond(px, py, sz, dt * 420 + i * 47, c, op) : star4(px, py, sz * 1.5, c, op);
    }
    return s;
  }
  // ── Sammy's glitter coat: flecks fitted to his slim body, head (clear of eyes and beak) and tail; k = how much is left
  const COAT = (() => {
    const r = R(77), pts = [];
    while (pts.length < 24) { const x = -30 + r() * 62, y = -86 + r() * 60; if (((x - 1) / 30) ** 2 + ((y + 56) / 28) ** 2 < 1) pts.push([x, y, 0]); }
    let n = 0; while (n < 20) { const a = r() * 6.283, d = Math.sqrt(r()) * 32, x = 14 + Math.cos(a) * d, y = -102 + Math.sin(a) * d; if (Math.hypot(x - 8, y + 105) < 12 || Math.hypot(x - 30, y + 104) < 13 || (x > 34 && y > -104)) continue; pts.push([x, y, 1]); n++; }
    for (let i = 0; i < 7; i++) pts.push([-36 - r() * 22, -48 + r() * 22, 0]);
    return pts.map((p, i) => [p[0], p[1], p[2], G[(i * 3) % G.length], 2.2 + r() * 2.6, r() * 6.28, r() < .4]);
  })();
  function pipGlitter(o, k = 1) {
    if (k <= 0) return '';
    const t = o.t || 0, fly = o.pose === 'fly' || o.pose === 'hover', bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5, s = o.s || 1, f = o.f || 1;
    let body = '', head = '';
    const m = Math.round(COAT.length * clamp(k));
    for (let i = 0; i < m; i++) {
      const [x, y, h, c, sz, ph, st] = COAT[i], tw = .7 + .3 * Math.sin(t * 4 + ph);
      const e = st ? star4(x, y, sz * 1.7 * tw, c) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(sz * .62 * tw)}" fill="${c}"/>`;
      if (h) head += e; else body += e;
    }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)})${o.rot ? ` rotate(${f2(o.rot)})` : ''} scale(${f2(f * s * (o.sx || 1))} ${f2(s * (o.sy || 1))})"><g transform="translate(0 ${f2(bob)})">${body}<g transform="rotate(${f2(o.tilt || 0)} 10 -80) translate(0 ${f1(o.headDy || 0)})">${head}</g></g></g>`;
  }
  const pipGlitC = (cx, cy, rot, o, k) => { const s = o.s || 1, f = o.f || 1; return `<g transform="${T(cx, cy, rot)}"><g transform="translate(${f1(-6 * s * f)} ${f1(76 * s * (o.sy || 1))})">${pipGlitter(Object.assign({}, o, { x: 0, y: 0, rot: 0 }), k)}</g></g>`; };
  // ── a teal polka-dot sock (cuff at 0,0; the leg hangs along +y, the foot turns to +x)
  function sock(o = {}) {
    const c = o.col || PAL.teal, d = 'M-9 0H9L10 27Q11 31 16 32L25 34Q31 37 28 43Q25 48 14 46L-1 44Q-11 42 -10 31Z';
    let s = `<path d="${d}" fill="${c}"/><path d="M3 0H9L10 27Q11 31 16 32L25 34Q31 37 28 43Q25 48 14 46L8 45Q16 40 6 32Z" fill="${dk(c, .16)}"/>`;
    s += [[-3, 10], [4, 19], [-4, 27], [6, 37], [17, 40], [-2, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${PAL.milk}"/>`).join('');
    s += `<path d="M-10 -2H10V6H-10Z" fill="${PAL.milk}"/><path d="M4 -2H10V6H4Z" fill="${PAL.paper2}"/>`;
    return o.x !== undefined ? `<g transform="${T(o.x, o.y, o.rot || 0, o.s || 1)}">${s}</g>` : s;
  }
  // the sock worn as a floppy hat (k 0) or slid down over the near eye (k 1), in Sammy's head frame; same wrap as pipGlitter
  function pipSock(o, k = 0) {
    const t = o.t || 0, fly = o.pose === 'fly' || o.pose === 'hover', bob = fly ? Math.sin(t * 9) * 4 : Math.sin(t * 2.6) * 1.5, s = o.s || 1, f = o.f || 1;
    const x = lerp(10, 26, k), y = lerp(-128, -108, k), rot = lerp(-168, -205, k) + Math.sin(t * 3) * 4;
    const inner = `<g transform="${T(x, y, rot, 1.05)}">${sock()}</g>`;
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)})${o.rot ? ` rotate(${f2(o.rot)})` : ''} scale(${f2(f * s * (o.sx || 1))} ${f2(s * (o.sy || 1))})"><g transform="translate(0 ${f2(bob)}) rotate(${f2(o.tilt || 0)} 10 -80) translate(0 ${f1(o.headDy || 0)})">${inner}</g></g>`;
  }
  const pipSockC = (cx, cy, rot, o, k) => { const s = o.s || 1, f = o.f || 1; return `<g transform="${T(cx, cy, rot)}"><g transform="translate(${f1(-6 * s * f)} ${f1(76 * s * (o.sy || 1))})">${pipSock(Object.assign({}, o, { x: 0, y: 0, rot: 0 }), k)}</g></g>`; };
  // ── glitter on Felix's face (head frame of CH.felix; same transform chain as the rig)
  const FACE = (() => { const r = R(41), pts = []; while (pts.length < 30) { const x = -34 + r() * 116, y = -34 + r() * 66; if (((x - 30) / 56) ** 2 + ((y + 2) / 34) ** 2 > 1 || Math.hypot(x - 12, y + 10) < 12 || Math.hypot(x - 38, y + 10) < 14) continue; pts.push([x, y, G[pts.length % G.length], 2.8 + r() * 2.8, r() * 6.28, r() < .45]); } return pts; })();
  function felixGlitter(o, k = 1) {
    if (k <= 0) return '';
    const t = o.t || 0, s = o.s || 1, f = o.f || 1, talk = o.talk || 0;
    const breathe = Math.sin(t * 2.6) * 2, nod = talk * 2.5 * Math.sin(t * 8), hy = -206 + (o.headDy || 0);
    let g = '';
    const m = Math.round(FACE.length * clamp(k));
    for (let i = 0; i < m; i++) { const [x, y, c, sz, ph, st] = FACE[i], tw = .7 + .3 * Math.sin(t * 4 + ph); g += st ? star4(x, y, sz * 1.7 * tw, c) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(sz * .6 * tw)}" fill="${c}"/>`; }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) scale(${f2(f * s)} ${f2(s)})"><g transform="translate(0 ${f2(breathe + nod)}) rotate(${f2(o.tilt || 0)} 0 -180) translate(0 ${f1(hy)})">${g}</g></g>`;
  }
  // Felix's nose in world space (for the sneeze)
  function felixNose(o) { const s = o.s || 1, f = o.f || 1, tl = (o.tilt || 0) * D2R, hy = -206 + (o.headDy || 0); const lx = 80, ly = 2 + hy + 180; return [o.x + f * s * (lx * Math.cos(tl) - ly * Math.sin(tl)), o.y + s * (lx * Math.sin(tl) + ly * Math.cos(tl) - 180)]; }
  // ── sneeze: a sparkly cloud of puffs and glitter blown along dir (deg)
  function sneeze(t, t0, x, y, dir = 180) {
    const dt = t - t0; if (dt < 0 || dt > 1.6) return '';
    const r = R(19), ca = Math.cos(dir * D2R), sa = Math.sin(dir * D2R); let s = '';
    for (let i = 0; i < 11; i++) {
      const sp = 260 + r() * 260, off = (r() - .5) * .7, a = dir * D2R + off, d = sp * (1 - Math.exp(-3 * dt)) / 3 * 3.2;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d - dt * 30, rad = 10 + dt * 46 + r() * 12;
      const op = .85 * clamp((1.6 - dt) / .9), c = i % 3 === 0 ? PAL.roseLit : PAL.milk;
      s += `<g opacity="${f2(op)}"><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(rad)}" fill="${c}"/>${lune(px, py, rad, rad, 345, 125, dk(c, .08))}</g>`;
    }
    return s + glitBurst(t, t0, x + ca * 20, y + sa * 20, { n: 34, seed: 23, dir, spread: 1.0, speed: 900, g: 160, life: 1.5, size: 6 });
  }
  // ── sweat drop (teardrop, point up)
  const sweat = (x, y, sz = 1, op = 1) => op <= 0 ? '' : `<g transform="${T(x, y, 0, sz)}"${op < 1 ? ` opacity="${f2(op)}"` : ''}><path d="M0 -14C5 -6 8 -1 8 4A8 8 0 0 1 -8 4C-8 -1 -5 -6 0 -14Z" fill="${PAL.tealLit}"/><path d="M0 -14C5 -6 8 -1 8 4A8 8 0 0 1 0 12Z" fill="${dk(PAL.tealLit, .12)}"/><ellipse cx="-3" cy="3" rx="2" ry="3.2" fill="${PAL.milk}"/></g>`;
  // ── motion: speed lines along a heading, puffs along a path
  function speedLines(x, y, ang, n, len, seed, t, col = PAL.milk) {
    const r = R(seed), ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R); let s = '';
    for (let i = 0; i < n; i++) {
      const off = (r() - .5) * 180, back = 60 + ((r() * 300 + t * 900) % 260), L = len * (.6 + r() * .6), w = 3 + r() * 3;
      const x0 = x - ca * back - sa * off, y0 = y - sa * back + ca * off;
      s += `<path d="M${f1(x0)} ${f1(y0)}L${f1(x0 - ca * L)} ${f1(y0 - sa * L)}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity=".6"/>`;
    }
    return s;
  }
  function puffTrail(keys, t, n = 9, gap = .09, size = 16) {
    let s = '';
    for (let i = n; i >= 1; i--) {
      const tt = t - i * gap; if (tt < keys[0][0]) continue;
      const [x, y] = spline(keys, tt), k = 1 - i / (n + 1), rad = size * (1.5 - k) + 6;
      s += `<g opacity="${f2(.55 * k)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="${PAL.milk}"/>${lune(x, y, rad, rad, 345, 125, PAL.paper2)}</g>`;
    }
    return s;
  }
  // ── dizzy stars circling a point
  function dizzy(x, y, t, r = 40, n = 3, op = 1) { let s = ''; for (let i = 0; i < n; i++) { const a = t * 6 + i * 6.283 / n; s += FX.star(x + Math.cos(a) * r, y + Math.sin(a) * r * .35, 7 + 2 * Math.sin(a), op, PAL.honeyLit); } return s; }
  // ── a burst of oak leaves (frame one of the episode)
  function leafBurst(t, t0, x, y, n = 26, seed = 3, sc = 1) {
    const dt = t - t0; if (dt < 0 || dt > 3.2) return '';
    const r = R(seed); let s = ''; const cols = [PAL.sage, PAL.moss, PAL.sageDk, PAL.ochre, PAL.mossDk];
    for (let i = 0; i < n; i++) {
      const a = (-160 + r() * 140) * D2R, sp = (380 + r() * 620) * sc, dd = (1 - Math.exp(-2.2 * dt)) / 2.2;
      const px = x + Math.cos(a) * sp * dd + Math.sin(dt * 3 + i) * 14 * dt, py = y + Math.sin(a) * sp * dd + 90 * dt * dt * sc;
      s += `<g opacity="${f2(clamp((3.2 - dt) / 1.2))}">${GEO.leaf(px, py, (.55 + r() * .5) * sc, r() * 360 + dt * (200 + r() * 300) * (i % 2 ? 1 : -1), cols[i % cols.length])}</g>`;
    }
    return s;
  }
  // ── the square's clock-tower bell (hangs from an iron arm on the tower's right side); swings and rings after hitT
  function towerBell(t, hitT = -99) {
    const dt = t - hitT, a = dt > 0 && dt < 4 ? Math.sin(dt * 12) * 32 * Math.exp(-dt * 1.3) : 0;
    let s = `<path d="M1150 393H1212V400H1150Z" fill="${PAL.slateDk}"/><path d="M1156 400Q1162 428 1190 400" stroke="${PAL.slateDk}" stroke-width="4" fill="none"/><circle cx="1207" cy="396" r="5" fill="${PAL.slate}"/>`;
    const body = 'M-9 8C-11 14 -12 20 -13 30C-15 42 -21 49 -27 53H27C21 49 15 42 13 30C12 20 11 14 9 8Z';
    s += `<g transform="${T(1207, 401, a)}"><path d="M-5 0H5V9H-5Z" fill="${PAL.goldDk}"/>`;
    s += `<g transform="rotate(${f2(-a * .6)} 0 10)"><circle cx="0" cy="52" r="6" fill="${PAL.slateDk}"/></g>`;
    s += `<path d="${body}" fill="${PAL.gold}"/><path d="M3 8H9C11 14 12 20 13 30C15 42 21 49 27 53H10C13 40 9 20 3 8Z" fill="${PAL.goldDk}"/><path d="M-9 8C-11 14 -12 20 -13 30C-15 42 -21 49 -27 53H-19C-14 44 -10 28 -5 8Z" fill="${PAL.goldLit}"/>`;
    s += `<path d="M-28 52H28V57H-28Z" fill="${PAL.goldDk}"/><path d="M-12 24H12V27H-12Z" fill="${PAL.ochreDk}" opacity=".6"/></g>`;
    if (dt > 0 && dt < 1.4) for (let k = 0; k < 3; k++) {
      const u = (dt - k * .18) / 1.1; if (u <= 0 || u >= 1) continue;
      const rr = 40 + u * 110, op = (1 - u) * .8;
      s += `<path d="M${f1(1207 - rr * .7)} ${f1(428 - rr * .7)}A${f1(rr)} ${f1(rr)} 0 0 0 ${f1(1207 - rr * .7)} ${f1(428 + rr * .7)}M${f1(1207 + rr * .7)} ${f1(428 - rr * .7)}A${f1(rr)} ${f1(rr)} 0 0 1 ${f1(1207 + rr * .7)} ${f1(428 + rr * .7)}" stroke="${PAL.honeyLit}" stroke-width="${f1(7 - u * 4)}" fill="none" stroke-linecap="round" opacity="${f2(op)}"/>`;
    }
    return s;
  }
  // ── Mrs. Turnip's clothesline between two T-posts; dip = {x, d} presses it into a V, vib = twang after the release
  const CL = { x0: 350, x1: 905, y: 598, sag: 14, base: 878 };
  function lineY(x, st) {
    const u = clamp((x - CL.x0) / (CL.x1 - CL.x0));
    let y = CL.y + CL.sag * Math.sin(Math.PI * u);
    if (st && st.d) y += st.d * (x < st.x ? (x - CL.x0) / (st.x - CL.x0) : (CL.x1 - x) / (CL.x1 - st.x));
    if (st && st.vib) y += st.vib * Math.sin(Math.PI * u);
    return y;
  }
  function peg(x, y) { return `<path d="M${f1(x - 2.5)} ${f1(y - 7)}H${f1(x + 2.5)}V${f1(y + 7)}H${f1(x - 2.5)}Z" fill="${PAL.woodLit}"/><path d="M${f1(x)} ${f1(y - 7)}H${f1(x + 2.5)}V${f1(y + 7)}H${f1(x)}Z" fill="${PAL.wood}"/>`; }
  function clothesline(t, st = {}, o = {}) {
    const post = x => `<path d="M${x - 6} ${CL.base}V${CL.y - 14}H${x + 6}V${CL.base}Z" fill="${PAL.wood}"/><path d="M${x + 1} ${CL.base}V${CL.y - 14}H${x + 6}V${CL.base}Z" fill="${PAL.woodDk}"/><path d="M${x - 22} ${CL.y - 16}H${x + 22}V${CL.y - 7}H${x - 22}Z" fill="${PAL.woodLit}"/><path d="M${x - 22} ${CL.y - 10}H${x + 22}V${CL.y - 7}H${x - 22}Z" fill="${PAL.wood}"/><ellipse cx="${x}" cy="${CL.base}" rx="14" ry="4" fill="${PAL.barkDk}" opacity=".18"/>`;
    let s = post(CL.x0) + post(CL.x1);
    let d = `M${CL.x0} ${f1(lineY(CL.x0, st))}`; for (let x = CL.x0 + 15; x <= CL.x1; x += 15) d += `L${x} ${f1(lineY(x, st))}`;
    s += `<path d="${d}" stroke="${PAL.milk}" stroke-width="3.5" fill="none"/>`;
    const sw = st.sway || 0;
    // laundry (each item hangs from the line where it is pegged)
    const hang = (x, inner, rot = 0) => { const y = lineY(x, st); return `<g transform="${T(x, y, rot * sw)}">${inner}</g>` + peg(x, y); };
    s += hang(448, sock({ col: PAL.plumLit }), 8);
    s += hang(516, `<path d="M-24 0H24L22 58H-22Z" fill="${PAL.coralLit}"/><path d="M8 0H24L22 58H8Z" fill="${PAL.coral}"/><path d="M-23 14H23V19H-23ZM-22 40H22V45H-22Z" fill="${PAL.milk}"/>`, -6);
    if (!o.noSheet) {
      const yl = lineY(665, st), yr = lineY(755, st), b = st.sheetBulge || 0, flap = st.sheetFlap || 0;
      s += `<path d="M745 ${f1(yl)}L835 ${f1(yr)}Q${f1(842 + flap * 30)} ${f1(yr + 80)} ${f1(838 + flap * 46)} ${f1(yr + 146)}Q790 ${f1(yl + 156 + b * 10)} ${f1(742 + flap * 30)} ${f1(yl + 144)}Q${f1(738 + flap * 14)} ${f1(yl + 70)} 745 ${f1(yl)}Z" fill="${PAL.milk}"/>`;
      s += `<path d="M806 ${f1((yl + yr) / 2)}L835 ${f1(yr)}Q${f1(842 + flap * 30)} ${f1(yr + 80)} ${f1(838 + flap * 46)} ${f1(yr + 146)}Q822 ${f1(yl + 152)} ${f1(806 + flap * 38)} ${f1(yl + 150)}Z" fill="${PAL.paper2}"/>`;
      s += `<path d="M${f1(743 + flap * 20)} ${f1(yl + 118)}Q790 ${f1(yl + 128)} ${f1(839 + flap * 38)} ${f1(yr + 118)}L${f1(839 + flap * 40)} ${f1(yr + 128)}Q790 ${f1(yl + 138)} ${f1(743 + flap * 22)} ${f1(yl + 128)}Z" fill="${PAL.tealLit}"/>`;
      if (b > 0 && st.bx !== undefined) s += `<ellipse cx="${f1(st.bx)}" cy="${f1(st.by)}" rx="${f1(34 * b)}" ry="${f1(40 * b)}" fill="${PAL.paper}"/>` + lune(st.bx, st.by, 34 * b, 40 * b, 340, 160, PAL.paper3);
      s += peg(752, yl) + peg(828, yr);
    }
    if (!o.noSockB) s += hang(788, sock({ col: PAL.teal }), 10);
    s += hang(854, `<path d="M-30 0H30L34 26L22 24L22 70H-22L-22 24L-34 26Z" fill="${PAL.sageLit}"/><path d="M10 0H30L34 26L22 24L22 70H10Z" fill="${PAL.sage}"/><path d="M-6 0L0 12L6 0Z" fill="${PAL.milk}"/>`, -5);
    return s;
  }
  // ── the glitter barrel beside the cart (origin: base centre; staves 150 high); inside = svg in barrel-local space,
  // shown only above the front lip (Sammy in the barrel); rot tips it about the bottom edge it leans on
  const BR = { h: 150, rt: 54, ry: 13 };
  function barrel(x, y, s = 1, o = {}) {
    const rot = o.rot || 0, piv = rot > 0 ? 50 : -50, t = o.t || 0, W = PAL.wood;
    const body = 'M-54 -150C-62 -112 -64 -40 -50 0H50C64 -40 62 -112 54 -150Z';
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)} ${piv * s} 0) scale(${f2(s)})">`;
    g += `<ellipse cx="${f1(-rot * 1.2)}" cy="2" rx="60" ry="9" fill="${PAL.barkDk}" opacity=".2"/>`;
    g += `<path d="${body}" fill="${W}"/><path d="M22 -150H54C62 -112 64 -40 50 0H24C32 -40 32 -112 22 -150Z" fill="${dk(W, .16)}"/><path d="M-54 -150C-62 -112 -64 -40 -50 0H-40C-50 -40 -50 -112 -44 -150Z" fill="${lit(W, .14)}"/>`;
    g += [-26, -4, 18, 38].map(sx => `<path d="M${sx} -148Q${sx * 1.16} -75 ${sx * .92} -2" stroke="${dk(W, .22)}" stroke-width="2" fill="none" opacity=".5"/>`).join('');
    const hoop = (yy, rx) => `<path d="M${-rx} ${yy - 5}A${rx} 11 0 0 0 ${rx} ${yy - 5}V${yy + 5}A${rx} 11 0 0 1 ${-rx} ${yy + 5}Z" fill="${PAL.slate}"/><path d="M${-rx} ${yy - 5}A${rx} 11 0 0 0 ${rx} ${yy - 5}V${yy - 1}A${rx} 11 0 0 1 ${-rx} ${yy - 1}Z" fill="${PAL.slateLit}"/>`;
    g += hoop(-122, 59) + hoop(-30, 60);
    // a painted folk star on the staves (the barrel's "glitter" sign, no words)
    g += `<g transform="translate(-6 -76)">${star4(0, 0, 22, PAL.plumLit)}${star4(0, 0, 11, PAL.honeyLit)}</g>`;
    // the opening: rim, dark interior, glitter surface
    g += `<ellipse cx="0" cy="-150" rx="54" ry="13" fill="${lit(W, .2)}"/><ellipse cx="0" cy="-149" rx="47" ry="10" fill="${PAL.barkDk}"/>`;
    const lvl = o.level === undefined ? 1 : o.level;
    if (lvl > 0) { g += `<ellipse cx="0" cy="${f1(-146 + (1 - lvl) * 4)}" rx="${f1(44 * lvl + 2)}" ry="${f1(8 * lvl + 1)}" fill="${PAL.plum}"/>`; const r = R(9); for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = Math.sqrt(r()); g += `<circle cx="${f1(Math.cos(a) * d * 40 * lvl)}" cy="${f1(-146 + Math.sin(a) * d * 7 * lvl)}" r="${f1(1.4 + r() * 1.4)}" fill="${G[i % G.length]}" opacity="${f2(.6 + .4 * Math.sin(t * 3 + i))}"/>`; } }
    if (o.inside) {
      const id = uid('brl');
      g += `<clipPath id="${id}"><path d="M-400 -900H400V-150H54A54 13 0 0 1 -54 -150H-400Z"/></clipPath><g clip-path="url(#${id})">${o.inside}</g>`;
      g += `<path d="M-54 -150A54 13 0 0 0 54 -150L47 -150A47 10 0 0 1 -47 -150Z" fill="${lit(W, .2)}"/>`;
    }
    return g + `</g>`;
  }
  // ── the tarp bundle under the cart: plain bare sticks with knobbly tops (the twist's clue; look twice)
  function stickBundle(x, y, s = 1) {
    let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="84" ry="8" fill="${PAL.barkDk}" opacity=".2"/>`;
    // the sticks (the same as Grandpa's fence sticks: pale grey-brown, knobbly tops) stick out both ends and over the top
    [[-58, -14, -8, 1], [-64, -24, -2, 1], [-52, -34, -16, 1], [50, -16, 6, 0], [60, -28, 12, 0], [46, -40, 20, 0], [-22, -50, -64, 1], [-6, -54, -78, 1], [14, -52, -100, 0]].forEach(([sx, sy, a, left]) => {
      const L = 58, kx = left ? -L : L;
      g += `<g transform="${T(sx, sy, a)}"><path d="M${left ? -L : -20} -3.5H${left ? 20 : L}V3.5H${left ? -L : -20}Z" fill="${STICK}"/><path d="M${left ? -L : -20} 0.5H${left ? 20 : L}V3.5H${left ? -L : -20}Z" fill="${STICK_D}"/>`;
      g += `<circle cx="${kx}" cy="-1" r="6" fill="${STICK}"/><circle cx="${kx + (left ? 4 : -4)}" cy="-5" r="4" fill="${STICK}"/><path d="M${kx - 6} 0A6 6 0 0 0 ${kx + 6} 0Z" fill="${STICK_D}"/></g>`;
    });
    g += `<path d="M-40 0Q-46 -34 -20 -40Q0 -48 24 -38Q46 -32 42 0Z" fill="${PAL.sageDk}"/><path d="M6 -44Q30 -40 38 -26Q44 -14 42 0H16Q22 -24 6 -44Z" fill="${dk(PAL.sageDk, .14)}"/><path d="M-40 0Q-46 -34 -20 -40L-24 -26Q-36 -18 -32 0Z" fill="${lit(PAL.sageDk, .12)}"/>`;
    g += `<path d="M-28 -36Q-14 -26 -4 -42M12 -42Q22 -26 32 -32" stroke="${dk(PAL.sageDk, .22)}" stroke-width="2.5" fill="none"/><path d="M-44 -6H44V0H-44Z" fill="${PAL.ochreDk}" opacity=".7"/>`;
    return g + `</g>`;
  }
  // the cart's TODAY ONLY placard, hung on the cart's right side in part 1 (same drawing as v2/props.js)
  function placard(x, y, s, t) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)}) rotate(${f2(8 + Math.sin(t * 3) * 2)})"><path d="M-5 36H5V122H-5Z" fill="${PAL.woodDk}"/><path d="M-70 -40H70V40H-70Z" fill="${PAL.honeyLit}"/><path d="M-70 22H70V40H-70Z" fill="${PAL.honey}"/><path d="M-62 -32H62V-29H-62ZM-62 27H62V30H-62Z" fill="${PAL.coral}"/><text x="0" y="-6" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="${PAL.vermDk}">TODAY</text><text x="0" y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="${PAL.vermDk}">ONLY!</text></g>`;
  }
  // ── a coin spinning on its edge (y = where it touches) with a soft shadow and two whirl marks
  function spinCoin(x, y, t, o = {}) {
    const r = o.r || 16, sp = t * (o.rate || 13), wob = o.wobble || 0;
    let s = `<ellipse cx="${f1(x)}" cy="${f1(y + 1)}" rx="${f1(r * 1.1)}" ry="${f1(r * .22)}" fill="${PAL.barkDk}" opacity=".22"/>`;
    s += `<g transform="rotate(${f2(Math.sin(sp * .5) * wob)} ${f1(x)} ${f1(y)})">${STYLE.coin(x, y - r, r, { spin: sp, glow: o.glow || 0 })}</g>`;
    if (o.whirl !== false) { const k = .5 + .5 * Math.sin(sp); s += `<path d="M${f1(x - r - 8)} ${f1(y - r * 1.5)}Q${f1(x - r - 14)} ${f1(y - r)} ${f1(x - r - 8)} ${f1(y - r * .4)}M${f1(x + r + 8)} ${f1(y - r * 1.6)}Q${f1(x + r + 14)} ${f1(y - r)} ${f1(x + r + 8)} ${f1(y - r * .5)}" stroke="${PAL.milk}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${f2(.35 + .4 * k)}"/>`; }
    return s;
  }
  // a coin flipping end over end (ang in radians) at (x,y)
  function flipCoin(x, y, ang, r = 16, glow = 0) { const k = Math.abs(Math.cos(ang)); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(1 ${f2(Math.max(.12, k))})">${STYLE.coin(0, 0, r, { glow })}</g>` + (k < .3 ? `<path d="M${f1(x - r)} ${f1(y - 2)}H${f1(x + r)}V${f1(y + 2)}H${f1(x - r)}Z" fill="${PAL.goldDk}"/>` : ''); }
  // ── tumbleweed: a loose ball of pale twigs
  function tumbleweed(x, y, rot, s = 1) {
    let g = `<g transform="${T(x, y, rot, s)}"><circle r="46" fill="${PAL.woodLit}" opacity=".28"/>`;
    const r = R(14);
    for (let i = 0; i < 13; i++) { const a = r() * 6.28, rr = 20 + r() * 26, c = [PAL.woodLit, PAL.wood, PAL.honey, PAL.woodDk][i % 4]; g += `<path d="M${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)}Q${f1(Math.cos(a + 1.6) * rr * 1.3)} ${f1(Math.sin(a + 1.6) * rr * 1.3)} ${f1(Math.cos(a + 2.9) * rr)} ${f1(Math.sin(a + 2.9) * rr)}" stroke="${c}" stroke-width="${f1(2.5 + (i % 3))}" fill="none" stroke-linecap="round"/>`; }
    return g + `</g>`;
  }
  // ── teacup on a saucer (origin: saucer centre); steam curls up
  function teacup(t, o = {}) {
    let s = `<ellipse cx="0" cy="0" rx="30" ry="7" fill="${PAL.milk}"/><path d="M-30 0A30 7 0 0 0 30 0V3A30 7 0 0 1 -30 3Z" fill="${PAL.tealLit}"/>`;
    s += `<path d="M-17 -26H17C17 -8 10 -2 0 -2C-10 -2 -17 -8 -17 -26Z" fill="${PAL.milk}"/><path d="M6 -26H17C17 -8 10 -2 0 -2C6 -6 8 -14 6 -26Z" fill="${PAL.paper2}"/>`;
    s += `<path d="M-16 -19H16V-14H-15Z" fill="${PAL.teal}"/><path d="M17 -22C28 -22 28 -8 14 -8" stroke="${PAL.milk}" stroke-width="4" fill="none"/><ellipse cx="0" cy="-26" rx="17" ry="4" fill="${PAL.paper2}"/><ellipse cx="0" cy="-25.5" rx="14" ry="3" fill="${PAL.wood}"/>`;
    if (o.steam !== false) for (let i = 0; i < 2; i++) { const k = (t * .6 + i * .5) % 1; s += `<path d="M${-5 + i * 9} ${f1(-32 - k * 30)}q-6 -8 0 -16q6 -8 0 -16" stroke="${PAL.milk}" stroke-width="3" fill="none" stroke-linecap="round" opacity="${f2((1 - k) * .7 * Math.min(1, k * 4))}"/>`; }
    return o.x !== undefined ? `<g transform="${T(o.x, o.y, o.rot || 0, o.s || 1)}">${s}</g>` : s;
  }
  // ── Grandpa's garden fence: thin pale grey-brown sticks with knobbly tops, lashed with twine to two rails; every stick
  // carries a tiny burned oak-leaf mark and "M.G." (only readable close up). miss: indices of missing sticks (gaps)
  const FENCE = { gap: 34, h: 128 };
  const STICK = mx(PAL.greyL, PAL.woodLit, .42), STICK_D = dk(STICK, .17), STICK_L = lit(STICK, .16);
  function fenceStick(x, y, i, o = {}) {
    const h = FENCE.h + ((i * 37) % 11) - 5, lean = ((i * 53) % 7 - 3) * .6, c = o.col || STICK, cD = o.colD || STICK_D;
    let g = `<g transform="${T(x, y, lean)}">`;
    g += `<path d="M-6 0L-5 ${-h + 10}L5 ${-h + 10}L6 0Z" fill="${c}"/><path d="M1 0L1.5 ${-h + 10}L5 ${-h + 10}L6 0Z" fill="${cD}"/>`;
    g += `<circle cx="-1" cy="${-h + 8}" r="7" fill="${c}"/><circle cx="3" cy="${-h + 2}" r="5" fill="${c}"/><path d="M1 ${-h + 1}A7 7 0 0 1 6 ${-h + 9}L1 ${-h + 10}Z" fill="${cD}"/><circle cx="-3" cy="${-h + 6}" r="2.2" fill="${o.lit || STICK_L}"/>`;
    g += `<circle cx="-2" cy="${-h * .55}" r="2.4" fill="${cD}"/><circle cx="2" cy="${-h * .3}" r="2" fill="${cD}"/>`;
    // burned maker's mark: a little oak leaf and M.G.
    g += `<g transform="translate(0 ${f1(-h * .43)}) scale(.13)" opacity=".75">${GEO.leaf(0, 0, 1, 0, PAL.barkDk)}</g><text x="0" y="${f1(-h * .43 + 11)}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="5.2" fill="${PAL.barkDk}" opacity=".75">M.G.</text>`;
    if (o.glit) { const r = R(i + 3); for (let k = 0; k < 7; k++) g += star4(-5 + r() * 10, -r() * h, 2 + r() * 2.5, G[k % G.length]); }
    return g + `</g>`;
  }
  function gardenFence(x0, y, n, o = {}) {
    const miss = o.miss || [], r1 = y - 38, r2 = y - 92, x1 = x0 + (n - 1) * FENCE.gap;
    let s = '';
    const rail = ry => `<path d="M${x0 - 14} ${ry - 4}L${x1 + 14} ${ry - 3}V${ry + 4}L${x0 - 14} ${ry + 3}Z" fill="${PAL.wood}"/><path d="M${x0 - 14} ${ry + 1}L${x1 + 14} ${ry + 1.5}V${ry + 4}L${x0 - 14} ${ry + 3}Z" fill="${PAL.woodDk}"/>`;
    s += rail(r1) + rail(r2);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * FENCE.gap;
      if (miss.includes(i)) {
        // a gap like a missing tooth: a hole in the soil and two snapped twine ends
        s += `<ellipse cx="${x}" cy="${y + 1}" rx="7" ry="3" fill="${PAL.barkDk}" opacity=".7"/>`;
        s += `<path d="M${x - 4} ${r1}q-2 8 1 14M${x + 3} ${r2}q3 7 0 13" stroke="${PAL.ochreLit}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        if (o.clue) s += star4(x - 8, y - 4, 3.2, PAL.plumLit) + star4(x + 6, y - 2, 2.6, PAL.goldLit);
        continue;
      }
      s += fenceStick(x, y, i, o);
      s += [r1, r2].map(ry => `<path d="M${x - 6} ${ry - 5}L${x + 6} ${ry + 5}M${x + 6} ${ry - 5}L${x - 6} ${ry + 5}" stroke="${PAL.ochreLit}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
    }
    return s;
  }
  // ── a vegetable bed behind the fence (cabbages, carrot tops, a pumpkin)
  function gardenBed(x0, x1, y, seed = 4) {
    const r = R(seed); let s = `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y - 18} ${x1} ${y}V${y + 26}H${x0}Z" fill="${PAL.bark}"/><path d="M${x0} ${y + 10}Q${(x0 + x1) / 2} ${y - 6} ${x1} ${y + 10}V${y + 26}H${x0}Z" fill="${PAL.barkDk}" opacity=".5"/>`;
    for (let x = x0 + 30; x < x1 - 20; x += 62 + r() * 20) {
      const k = Math.floor(r() * 3), yy = y - 4 + r() * 8;
      if (k === 0) s += `<g transform="translate(${f1(x)} ${f1(yy)})"><circle cx="0" cy="-16" r="20" fill="${PAL.sageLit}"/><path d="M-20 -16A20 20 0 0 0 20 -16Z" fill="${PAL.sage}"/><path d="M-6 -30Q0 -16 -2 -2M8 -28Q4 -14 6 -2" stroke="${PAL.sageDk}" stroke-width="2" fill="none"/></g>`;
      else if (k === 1) s += `<g transform="translate(${f1(x)} ${f1(yy)})">${[-10, 0, 10].map(a => `<path d="M0 0Q${a} -22 ${a * 1.8} -40" stroke="${PAL.moss}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}<path d="M-6 0L0 8L6 0Z" fill="${PAL.coral}"/></g>`;
      else s += `<g transform="translate(${f1(x)} ${f1(yy)})"><ellipse cx="0" cy="-16" rx="26" ry="18" fill="${PAL.ochre}"/><path d="M8 -33Q26 -30 26 -16Q26 -2 8 1Q18 -16 8 -33Z" fill="${PAL.ochreDk}"/><path d="M-8 -32Q-2 -16 -8 0M4 -34Q8 -16 4 0" stroke="${PAL.ochreDk}" stroke-width="2" fill="none" opacity=".7"/><path d="M-2 -33L1 -42L5 -41L3 -33Z" fill="${PAL.mossDk}"/></g>`;
    }
    return s;
  }
  return { placard, PAL, G, D2R, T, spline, heading, pipC, star4, diamond, glitBurst, pipGlitter, pipGlitC, sock, pipSock, pipSockC, felixGlitter, felixNose, sneeze, sweat, speedLines, puffTrail, dizzy, leafBurst, towerBell, CL, lineY, clothesline, BR, barrel, stickBundle, spinCoin, flipCoin, tumbleweed, teacup, FENCE, STICK, fenceStick, gardenFence, gardenBed };
})();

// ═════════════ COLD OPEN ═════════════
// Blocking: the glitter barrel stands left of Felix's cart; Sammy ends up on the counter, Felix in front of the cart's right
// half; the coin lands on its edge between them. Timing comes from the beats, the sfx list and (guarded) word times.
const CO = { bx: 1000, by: 1016, fpx: 1150, px: 1370, py: 790, fx: 1610, fs: 1.05, ps: 1.05, coinX: 1466 };
const coSfx = (name, near) => { let best = null; for (const e of TL.sfx || []) if (e.name === name && (best === null || Math.abs(e.t - near) < Math.abs(best - near))) best = e.t; return best === null || Math.abs(best - near) > 1.5 ? near : best; };
// Sammy's rig point (lx, ly) in world space, for a pipC-placed Sammy
function coPipPt(cx, cy, rot, o, lx, ly) {
  const s = o.s || 1, f = o.f || 1, sy = o.sy || 1, a = rot * Math.PI / 180;
  const px = -6 * s * f + f * s * lx, py = 76 * s * sy + s * sy * ly;
  return [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)];
}
// the square with this part's dressing: o.line (clothesline state), o.lineO, o.bell (time the bell was hit)
const coSquare = (t, c, inner, o = {}) => squareScene(t, c, inner, Object.assign({ cart: { swingSpin: t * 1.3 } }, o));

// 1) FRAME ONE: leaves and feathers explode from the Old Oak's crown; Sammy rockets out upside down, spinning, coin glinting
const CO_FLY = [[-.3, [4060, -1300]], [0, [3930, -1460]], [.9, [3640, -1600]], [2.0, [3250, -1640]], [3.2, [2850, -1500]], [4.4, [2450, -1120]], [5.0, [2250, -800]], [5.65, [1950, -260]], [6.0, [1830, 0]]];
const CO_CAM = [[0, [3830, -1300, 1.12]], [.9, [3620, -1270, 1.04]], [2.3, [3250, -1210, .92]], [3.8, [2800, -1080, .85]], [5.65, [2300, -640, .8]]];
cut(0, t => {
  const cam = FUNA.spline(CO_CAM, t), sh = shake(t, 0, 10, .5);
  const c = [cam[0] + sh[0], Math.max(cam[1] + sh[1], -1800 + 540 / cam[2]), cam[2]];
  const [x, y] = FUNA.spline(CO_FLY, t), hd = FUNA.heading(CO_FLY, t);
  const tIts = Wf('c01', "it's", 2.46 / 4.65), tAll = Wf('c01', 'all', 3.58 / 4.65), tFall = tAll + .75;
  const talk = mouth('SAMMY', t), s = 2.1;
  let o, rot, fx = '';
  if (t < tIts - .12) { // corkscrew rocket: belly up at frame one, rolling
    const sy = -Math.cos(2 * Math.PI * 1.35 * t);
    o = { t, s, f: -1, sy: Math.abs(sy) < .08 ? .08 * Math.sign(sy || 1) : sy, pose: 'fly', wind: 1, coin: true, coinGlow: .9, mood: 'excited', talk, blink: 0, flapRate: 30 };
    rot = hd - 180;
  } else if (t < tAll - .1) { // "It's MINE!": upside down, hugging the coin
    o = { t, s, f: -1, sy: -1, pose: 'hold', lift: .22, coinGlow: 1.1, mood: 'joy', talk, blink: 0, wind: 1 };
    rot = hd - 180 + 20 * Math.sin((t - tIts) * 5);
  } else if (t < tFall) { // "ALL MIIINE!": the coin up high, wings busy with the coin instead of flying...
    o = { t, s, f: -1, pose: 'raise', lift: 1, coinGlow: 1.3, mood: 'excited', talk, blink: 0, wind: 1 };
    rot = 12 + Math.sin((t - tAll) * 4) * 4;
  } else { // ...so he drops: eye-pop, frantic flapping, nose-dive toward the town
    const k = prog(t, tFall, tFall + .35, Ease.out);
    o = { t, s, f: -1, pose: 'fly', flapRate: 46, wind: 1, coin: true, coinGlow: .8, mood: 'worried', gasp: 1, talk, blink: 0, look: [.2, .9] };
    rot = lerp(12, hd - 180, k);
    fx += FX.star(x - 40, y - 190, 13 * env(t, tFall, tFall + .45, .1, .2), 1, STYLE.PAL.milk);
  }
  let inner = FUNA.leafBurst(t, -.28, 4010, -1380, 34, 3, 1.35) + FX.feathers(t, -.22, 3990, -1420, 9, 4) + FX.feathers(t, -.1, 3940, -1470, 6, 7);
  inner += FUNA.puffTrail(CO_FLY, t, 10, .085, 20) + FUNA.speedLines(x, y, hd, 7, 130, 5, t);
  inner += FUNA.pipC(x, y, rot, o);
  // the coin catches the light (gentle, twice a second at most)
  const gl = Math.max(0, Math.sin(t * 5.2)) ** 6;
  if (gl > .05) { const cp = o.pose === 'raise' ? coPipPt(x, y, rot, o, 41, -149) : o.pose === 'hold' ? coPipPt(x, y, rot, o, -2 + 74 * Math.cos((150 - 142 * .22) * Math.PI / 180), -68 + 74 * Math.sin((150 - 142 * .22) * Math.PI / 180)) : coPipPt(x, y, rot, o, 4, -10); inner += FX.star(cp[0], cp[1], 16 * gl, gl); }
  return { svg: world(c, [[1, P('pano') + inner + fx]]) };
});

// 2) the ricochet: BONG (bell, with his head), BOING (the clothesline), swish (through the laundry: a sock!), the slide
// whistle down, SPLOOSH (head first into the glitter barrel)
const CO_RIC = [[0, [1760, 30]], [.15, [1480, 250]], [.3, [1238, 396]], [.5, [1030, 440]], [.75, [800, 500]], [1.0, [570, 574]], [1.2, [560, 690]], [1.3, [596, 676]], [1.5, [680, 646]], [1.8, [786, 632]], [2.0, [850, 590]], [2.25, [915, 480]], [2.5, [960, 438]], [2.75, [985, 500]], [3.0, [997, 660]], [3.2, [1000, 846]], [3.5, [1000, 930]]];
const CO_RICROT = [[0, -130], [.3, -135], [1.0, 630], [1.3, 640], [2.45, 1170], [3.0, 1260], [4, 1260]];
function coLine(lt) { // clothesline state during the ricochet (lt from S('c02'))
  if (lt < 1.0) return {};
  if (lt < 1.3) { const [x, y] = FUNA.spline(CO_RIC, lt); return { x, d: Math.max(0, y + 34 - FUNA.lineY(x)) }; }
  const [xr, yr] = FUNA.spline(CO_RIC, 1.3), d0 = Math.max(0, yr + 34 - FUNA.lineY(xr)), a = lt - 1.3;
  const st = { x: xr, d: d0 * Math.cos(a * 24) * Math.exp(-a * 3.4), sway: Math.sin(a * 9) * Math.exp(-a * 1.6) };
  if (lt > 1.45 && lt < 1.74) { const [bx, by] = FUNA.spline(CO_RIC, lt); Object.assign(st, { sheetBulge: env(lt, 1.45, 1.74, .06, .08), bx, by }); }
  if (lt > 1.72) st.sheetFlap = Math.sin((lt - 1.72) * 8) * Math.exp(-(lt - 1.72) * 1.4);
  return st;
}
// barrel wobble after the plop: three diminishing swings, then still
const coWobble = t => { const t0 = coSfx('plop', S('c02') + 3.2), a = t - t0; return a > 0 && a < 1.0 ? 9 * Math.sin(a * Math.PI * 2 * 1.6) * Math.pow(1 - a, 1.6) : 0; };
cut(S('c02'), t => {
  const lt = t - S('c02'), tB = coSfx('e1_bong', S('c02') + .3), tP = coSfx('plop', S('c02') + 3.2);
  const sh = shake(t, tB, 6, .3).map((v, i) => v + shake(t, tP, 7, .35)[i]);
  const cam = FUNA.spline([[0, [1250, 500, 1.34]], [.45, [1150, 540, 1.34]], [1.1, [960, 590, 1.32]], [1.8, [960, 600, 1.3]], [2.7, [1050, 640, 1.3]], [3.8, [1090, 700, 1.34]]], lt);
  const c = [cam[0] + sh[0], cam[1] + sh[1], cam[2]];
  const [x, y] = FUNA.spline(CO_RIC, lt), rot = kf(lt, CO_RICROT, Ease.lin);
  const hidden = lt > 1.45 && lt < 1.74, sockOn = lt > 1.82;
  const po = { t, s: CO.ps, f: 1, pose: 'fly', wind: 1, flapRate: 34, mood: lt < tB - S('c02') ? 'excited' : 'worried', gasp: lt > .3 && lt < 1.0 ? 1 : 0, blink: 0, look: [0, 0], talk: 0, noTuft: sockOn };
  let pip = '';
  const inBarrel = lt > 3.0;
  if (!inBarrel) {
    pip += FUNA.pipC(x, y, rot, po);
    if (sockOn) pip += FUNA.pipSockC(x, y, rot, po, 0);
    if (lt > .32 && lt < 1.05) { const hp = coPipPt(x, y, rot, po, 14, -140); pip += FUNA.dizzy(hp[0], hp[1], t, 44, 3, env(lt, .32, 1.05, .1, .15)); }
    pip += FUNA.speedLines(x, y, FUNA.heading(CO_RIC, lt), 5, 90, 11, t);
  }
  // Felix: minding the cart; looks up at the BONG, at the BOING, follows the flight; SPLOOSH makes him jump, then he scrambles over
  const run = prog(t, tP + .15, tP + .6, Ease.io), fx = lerp(CO.fx, CO.fpx, run);
  const fLook = lt < .3 ? [.2, 0] : lt < 1.0 ? [.35, -1] : lt < 1.5 ? [.9, -.3] : lt < 3.2 ? [.7, -.7] : [.9, .2];
  const felix = A('felix', t, { x: fx, y: 1010, s: CO.fs, f: -1, pose: run > 0 && run < 1 ? 'chase' : lt > 3.2 ? 'shock' : lt > .3 ? 'idle' : 'rub', mood: lt > 3.2 ? 'shock' : lt > .3 ? 'oops' : 'sly', look: fLook, hatTip: lt > 3.2 && lt < 3.6 ? -14 : 0 });
  // the barrel, with Sammy going in head first (legs kicking, then gone)
  let inside = '';
  if (inBarrel) { const ly = kf(lt, [[3.0, -356], [3.2, -170], [3.35, -118], [3.62, -108], [3.85, -20]], Ease.lin), kick = lt > 3.3 && lt < 3.8 ? Math.sin(lt * 40) * 8 : 0; inside = FUNA.pipC(-6 + kick * .3, ly, 1260 + kick, Object.assign({}, po, { pose: 'stand', mood: 'worried' })) + FUNA.pipSockC(-6 + kick * .3, ly, 1260 + kick, po, 0); }
  let inner = '';
  inner += felix;
  inner += FUNA.barrel(CO.bx, CO.by, 1, { t, rot: coWobble(t), inside });
  inner += FUNA.glitBurst(t, tP, CO.bx, CO.by - 150, { n: 46, seed: 7, spread: 1.4, speed: 760, g: 950, life: 1.9, size: 6.5 });
  if (lt > 3.35) inner += FX.sparkles(t, CO.bx, CO.by - 190, 90, 7, 3);
  // the sock's peg springs off as he snatches it
  if (lt > 1.8 && lt < 2.6) { const a = lt - 1.8; inner += `<g transform="translate(${f1(788 + a * 160)} ${f1(FUNA.lineY(788, coLine(lt)) - a * 220 + a * a * 700)}) rotate(${f1(a * 900)})"><path d="M-2.5 -7H2.5V7H-2.5Z" fill="${STYLE.PAL.woodLit}"/></g>`; }
  const lineSt = coLine(lt);
  // behind the sheet he is only a moving bulge
  return { svg: squareScene(t, c, '', { under: hidden ? pip : '', bell: tB, line: lineSt, lineO: { noSockB: sockOn }, cart: { swingSpin: t * 1.3 }, over: inner + (hidden ? '' : pip) }) };
});

// 3) the barrel wobbles... silence... POP: Sammy up, glittering head to tail, a polka-dot sock on his head. "Ta-daaa! Nailed the landing."
function coBarrelPip(t, o = {}) { // Sammy standing in the barrel (barrel-local feet y fy), facing right toward Felix
  const tPop = coSfx('pop', S('c03') + .6);
  const up = t < tPop ? 0 : 1, a = t - tPop;
  const fy = o.fy !== undefined ? o.fy : t < tPop ? 40 : kf(a, [[0, 40], [.1, -132], [.24, -92], [.36, -106]], Ease.sine);
  const st = a > 0 && a < .4 ? (a < .1 ? 1.22 : a < .24 ? .86 : 1.04) : 1;
  const base = { t, x: 6, y: fy, s: CO.ps, f: 1, sy: st, sx: 2 - st, pose: 'stand', mood: 'happy', talk: mouth('SAMMY', t), blink: blinkOf('SAMMY', t), noTuft: true };
  return { o: Object.assign(base, o.pip || {}), up };
}
function coBarrel(t, o = {}) {
  const bp = coBarrelPip(t, o);
  let inside = '';
  if (bp.up || o.fy !== undefined) {
    const pc = bp.o;
    inside = CH.sammy(pc) + FUNA.pipGlitter(pc, o.glit === undefined ? 1 : o.glit);
    if (o.sock !== false) inside += FUNA.pipSock(pc, o.sockK || 0);
  }
  return FUNA.barrel(CO.bx, CO.by, 1, { t, rot: (o.rot || 0) + coWobble(t), inside });
}
cut(S('c03'), t => {
  const tPop = coSfx('pop', S('c03') + .6), tNail = Wf('c04', 'nailed', 1.06 / 2.12);
  const c = camKF(t, [[S('c03'), [1088, 842, 2.3]], [S('c05'), [1086, 836, 2.4]]], Ease.sine);
  const a = t - tPop;
  // Sammy: pops up; "Ta-daaa!" coin and wing up; the sock slides down over one eye on "Nailed" (he keeps posing)
  const lift = prog(t, S('c04') - .05, S('c04') + .28, Ease.back);
  const pip = t < S('c04') - .05 ? { mood: a < .5 ? 'wonder' : 'happy', look: [.6, -.2] } : { pose: 'raise', lift: .25 + lift * .75, coinGlow: .9, mood: 'excited', tilt: -6, look: [.5, -.3] };
  const sockK = prog(t, tNail - .05, tNail + .35, Ease.in);
  let inner = coBarrel(t, { pip, sockK });
  if (a > 0) inner += FUNA.glitBurst(t, tPop, CO.bx, CO.by - 160, { n: 30, seed: 13, spread: 1.6, speed: 620, g: 900, life: 1.5, size: 5.5 });
  inner += FX.sparkles(t, CO.bx + 10, CO.by - 230, 110, a > .1 ? 8 : 0, 17);
  // Felix peers in... jolts at the POP (hat jumps)... then the deadpan stare and one very slow blink
  const jolt = a > 0 ? env(a, 0, .9, .06, .5) : 0, peer = t < tPop ? prog(t, S('c03') + .1, S('c03') + .5) : 0;
  const slowBlink = env(t, En('c04') - .75, En('c04') - .1, .25, .3);
  inner += A('felix', t, { x: CO.fpx + jolt * 22, y: 1010, s: CO.fs, f: -1, pose: 'lean', mood: jolt > .3 ? 'shock' : a > 0 ? 'smug' : 'sly', look: a > 0 ? [.7, .1] : [.6, .8], tilt: peer * 10 - jolt * 12, hatTip: -jolt * 26, blink: Math.max(blinkOf('FELIX', t), slowBlink) });
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner }) };
});

// 4) he shakes like a wet puppy: glitter all over Felix's face. "Ah... ah... ah-CHOO!" blows it off in a sparkly cloud (sock too)
cut(S('c05'), t => {
  const tSh = coSfx('e1_shake', S('c05') + .1), tChoo = Wf('c05a', 'choo', 1.6 / 2.14);
  const ah = [S('c05a'), Wf('c05a', 'ah', .56 / 2.14, 1), Wf('c05a', 'ah', 1.22 / 2.14, 2)];
  const sh = shake(t, tChoo, 5, .3);
  const cam = kf(t, [[S('c05'), [1086, 836, 2.4]], [S('c05a'), [1090, 828, 2.46]], [tChoo, [1092, 822, 2.54]], [S('c06'), [1086, 834, 2.4]]], Ease.sine);
  const c = [cam[0] + sh[0], cam[1] + sh[1], cam[2]];
  const a = t - tSh, shaking = a > 0 && a < .8;
  const wag = shaking ? Math.sin(a * 56) * 22 * (1 - a / .8) : 0;
  // Sammy's coat: thins as he shakes it off, comes back double when the sneeze blows it all back at him
  const glit = t < tChoo ? 1 - .55 * prog(t, tSh, tSh + .6) : 1;
  const blown = t > tChoo ? env(t, tChoo, tChoo + .9, .05, .6) : 0;
  const pip = { rot: wag * .6, tilt: wag * .6 - blown * 16 + (t > S('c05a') && t < tChoo ? -6 : 0), mood: shaking ? 'joy' : t > S('c05a') && t < tChoo ? 'worried' : blown > .2 ? 'wonder' : 'happy', look: t > S('c05a') && t < tChoo ? [.8, -.7] : [.5, -.1], wind: blown * 1.2 };
  const sockOn = t < tChoo;
  let inner = coBarrel(t, { pip, glit, sock: sockOn, sockK: 1, rot: -blown * 7, fy: -106 + blown * 18 });
  // the sock flies off, spinning away to the left
  if (!sockOn) { const k = t - tChoo; if (k < 1.2) inner += FUNA.sock({ x: CO.bx + 20 - k * 900, y: 808 - k * 420 + k * k * 260, rot: -k * 900, s: 1.1 }); }
  // the spray off his feathers
  inner += FUNA.glitBurst(t, tSh + .05, CO.bx + 34, 846, { n: 34, seed: 29, dir: -24, spread: 1.1, speed: 820, g: 380, life: 1.1, size: 5 }) + FUNA.glitBurst(t, tSh + .3, CO.bx + 24, 850, { n: 24, seed: 31, dir: -160, spread: 1.2, speed: 600, g: 500, life: 1.0, size: 5 });
  // Felix: glitter lands on his face; each "ah" tips his head further back; CHOO snaps it forward
  const coat = t < tChoo ? prog(t, tSh + .15, tSh + .5) : 0;
  const back = t < S('c05a') ? 0 : t < tChoo ? (t < ah[1] ? 7 : t < ah[2] ? 13 : 19) * prog(t, S('c05a'), S('c05a') + .25) + 3 * Math.sin(t * 7) * (t > ah[2] ? 1 : 0) : 0;
  const snap = t > tChoo ? 16 * env(t, tChoo, tChoo + .7, .04, .5) : 0;
  const fo = { x: CO.fpx, y: 1010, s: CO.fs, f: -1, t, talk: mouth('FELIX', t), pose: t > tChoo + .5 ? 'rub' : 'lean', mood: t < tSh + .15 ? 'smug' : t < tChoo ? 'oops' : t < tChoo + .5 ? 'shock' : 'happy', tilt: -back + snap, look: t < tChoo ? [.3, -.6] : [.7, 0], blink: t > tSh + .1 && t < tSh + .6 ? 1 : t > S('c05a') && t < tChoo ? .55 : blinkOf('FELIX', t) };
  inner += A('felix', t, fo) + FUNA.felixGlitter(fo, coat);
  const nose = FUNA.felixNose(fo);
  inner += FUNA.sneeze(t, tChoo, nose[0] - 6, nose[1] + 4, 168);
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner }) };
});

// 5) Felix slides into his pitch; Sammy flutters from the barrel up onto the counter; the Sparkle Swing sparkles
function coCounterPip(t, o = {}) { // Sammy on the counter, facing right (the swing, Felix)
  return Object.assign({ x: CO.px, y: CO.py, s: CO.ps, f: 1, pose: 'stand', mood: 'happy', look: [.6, -.3] }, o);
}
function coPip(t, o) { return A('sammy', t, o) + FUNA.pipGlitter(Object.assign({ t }, o), o.glit === undefined ? 1 : o.glit); }
cut(S('c06'), t => {
  const fr = f => frac('c06', f);
  const tAir = fr(2.66 / 8.82), tFeast = fr(3.04 / 8.82), tOnly = fr(6.56 / 8.82), tSwing = fr(7.04 / 8.82);
  const push = prog(t, tSwing - .3, tSwing + .9, Ease.io);
  const c = mix(kf(t, [[S('c06'), [1340, 800, 1.5]], [tFeast, [1350, 796, 1.5]], [tFeast + 1.2, [1440, 770, 1.52]], [tSwing - .3, [1450, 766, 1.54]]], Ease.sine), [1500, 700, 1.72], push);
  // Felix: slides in with a twirl, tips his hat, points up ("BY AIR!"), presents, and unveils the swing
  const slide = prog(t, S('c06'), S('c06') + .6, Ease.out), fx = lerp(CO.fpx, CO.fx, slide);
  const fpose = slide < 1 ? 'spin' : t < tAir - .1 ? 'present' : t < tFeast + .3 ? 'point' : t < tSwing ? 'present' : t < tSwing + .8 ? 'flip' : 'present';
  let inner = A('felix', t, { x: fx, y: 1010, s: CO.fs, f: -1, pose: fpose, mood: 'sly', look: t > tFeast && t < tSwing ? [.8, -.2] : t > tAir - .1 && t < tFeast ? [0, -.9] : [.6, 0], hatTip: env(t, S('c06') + .6, S('c06') + 1.6, .2, .3) * -18, toothGlint: env(t, tSwing + .3, tSwing + 1.0, .1, .3) });
  // Sammy: climbs out of the barrel on "Feast your eyes", flutters up onto the counter
  const hop = prog(t, tFeast - .1, tFeast + .85, Ease.io);
  let pipS = '';
  if (hop <= 0) inner = coBarrel(t, { pip: { mood: 'wonder', look: [.7, -.4] }, sock: false, fy: -106 }) + inner;
  else {
    inner = FUNA.barrel(CO.bx, CO.by, 1, { t }) + inner;
    const px = lerp(CO.bx + 6, CO.px, hop), py = lerp(CO.by - 106, CO.py, hop) - Math.sin(hop * Math.PI) * 150;
    const o = coCounterPip(t, { x: px, y: py, pose: hop < 1 ? 'fly' : 'stand', mood: hop < 1 ? 'excited' : t > tSwing ? 'wonder' : 'happy', look: t > tSwing - .2 ? [.9, -.7] : [.7, -.2], sparkle: t > tSwing });
    pipS = coPip(t, o);
    if (hop >= 1) pipS += FUNA.glitBurst(t, tFeast + .85, CO.px, CO.py - 4, { n: 14, seed: 37, spread: 2.2, speed: 300, g: 600, life: .9, size: 4 });
  }
  // the swing's show: sparkles, a little glitter shower off the marquee, then more stars when it is unveiled
  inner += FX.sparkles(t, 1582, 640, 120, t > tOnly - .4 ? 10 : 5, 43);
  inner += FUNA.glitBurst(t, coSfx('sparkle', tOnly), 1582, 520, { n: 30, seed: 41, spread: 2.6, speed: 380, g: 420, life: 1.8, size: 5 });
  if (t > tSwing) inner += FX.sparkles(t * 1.2, 1582, 620, 170, 9, 47, STYLE.PAL.honeyLit);
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, cart: { swingSpin: t * (t > tSwing ? 2.6 : 1.2) }, over: inner + pipS }) };
});
cut(S('c07'), t => { // "Wow! Shiny!": his eyes fill with the swing
  const c = camKF(t, [[S('c07'), [1392, 690, 2.45]], [S('c08'), [1398, 686, 2.58]]], Ease.sine);
  const tShiny = Wf('c07', 'shiny', .92 / 1.81);
  let inner = A('felix', t, { x: CO.fx, y: 1010, s: CO.fs, f: -1, pose: 'present', mood: 'sly', look: [.8, -.2] });
  inner += coPip(t, coCounterPip(t, { mood: 'wonder', sparkle: true, glyph: 'swing', look: [.9, -.6], gasp: t < tShiny ? 1 : 0, tilt: -4 + Math.sin(t * 3) * 2 }));
  inner += FX.sparkles(t, 1392, 668, 80, t > tShiny ? 7 : 3, 53);
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, cart: { swingSpin: t * 2.2 }, over: inner }) };
});
// 6) "Today only... just... one... coin." (gold-tooth glint) / "I HAVE one coin! Look!"
cut(S('c08'), t => {
  const tOne = Wf('c08', 'one', 1.84 / 3.71), tCoin = Wf('c08', 'coin', 2.6 / 3.71), tLook = Wf('c09', 'look', 1.34 / 1.77), tGl = coSfx('glint', S('c09') + .9);
  const c = camKF(t, [[S('c08'), [1508, 766, 1.8]], [En('c08'), [1522, 764, 1.86]], [S('c09') + .1, [1462, 766, 1.82]], [S('c10'), [1456, 760, 1.86]]], Ease.sine);
  const fpose = t < tOne - .1 ? 'lean' : t < tCoin - .1 ? 'point' : t < S('c09') ? 'lean' : 'rub';
  let inner = A('felix', t, { x: CO.fx, y: 1010, s: CO.fs, f: -1, pose: fpose, mood: t > S('c09') ? 'smug' : 'sly', look: t > S('c09') ? [.6, -.5] : [.8, -.3], toothGlint: env(t, tCoin - .1, tCoin + .7, .12, .3) });
  const lift = prog(t, S('c09') - .05, S('c09') + .35, Ease.back);
  const pip = t < S('c09') - .05 ? coCounterPip(t, { mood: 'excited', look: [.8, 0] }) : coCounterPip(t, { pose: 'raise', lift: lerp(.3, 1, lift) - .12 * prog(t, tLook - .1, tLook + .2), coinGlow: 1, mood: 'excited', look: [.3, -.8] });
  inner += coPip(t, pip);
  if (t > S('c09')) { const cp = [CO.px + CO.ps * (-2 + 92 * Math.cos(-50 * Math.PI / 180)), CO.py + CO.ps * (-68 + 92 * Math.sin(-50 * Math.PI / 180))]; inner += FX.star(cp[0], cp[1], 20 * env(t, tGl - .1, tGl + .5, .1, .3), 1); }
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner }) };
});

// 7) STANDOFF. The coin slips from his glittery wing; slow motion: it flips end over end... lands spinning on its edge.
// Wingtip and paw freeze an inch away on either side. (The coin keeps spinning through the whole standoff.)
const coLand = () => coSfx('spin', S('c10') + 1.3);
function coStandCast(t, o = {}) {
  const tLand = coLand(), tr = o.tremble || 0;
  const jx = Math.sin(t * 41) * 1.4 * tr, jy = Math.cos(t * 37) * 1.0 * tr;
  const reach = o.reach === undefined ? 1 : o.reach;
  const pip = coCounterPip(t, { x: CO.px + jx, y: CO.py, pose: 'raise', lift: lerp(.85, .52, reach), coin: false, mood: o.pipMood || 'determined', lid: o.pipLid || 0, look: o.pipLook || [.9, .2], tilt: 4 * reach + jy, gasp: o.gasp || 0 });
  const fel = { x: CO.fx - jx, y: 1010, s: CO.fs, f: -1, pose: reach > .3 ? 'point' : 'rub', mood: o.felMood || 'sly', look: o.felLook || [.8, .1], tilt: jy, t };
  let s = A('felix', t, fel) + coPip(t, pip);
  if (o.sweat) { const k = (t * .45) % 1; s += FUNA.sweat(CO.px + 46, CO.py - 128 + k * 30, .9, env(k, 0, 1, .15, .25)) + FUNA.sweat(CO.fx - 92, 1010 - 244 + ((t * .38 + .5) % 1) * 30, 1, .9); }
  return s;
}
function coCoin(t, o = {}) { // the coin: in the air (slipped) or spinning on its edge on the counter
  const t0 = S('c10'), tLand = coLand();
  if (t < tLand) {
    const u = clamp((t - t0) / (tLand - t0)), x = lerp(1451, CO.coinX, u), y = lerp(670, CO.py - 16, u) - Math.sin(u * Math.PI) * 120;
    return flipCoinAt(x, y, u * Math.PI * 5, coSfx('glint', t0 + .9), t);
  }
  return FUNA.spinCoin(CO.coinX, CO.py, t, { rate: o.rate || 14, r: 16, wobble: 4 });
}
function flipCoinAt(x, y, ang, tG, t) { return FUNA.flipCoin(x, y, ang, 16, .6) + FX.star(x + 6, y - 8, 18 * env(t, tG - .1, tG + .45, .1, .25), 1); }
cut(S('c10'), t => {
  const tLand = coLand(), tSl = S('c10');
  const c = camKF(t, [[tSl, [1460, 744, 1.9]], [S('c10') + 1.6, [1462, 730, 2.02]]], Ease.sine);
  // slow-motion lunge: both reach for it... and stop dead when it lands
  const reach = prog(t, tSl + .15, tLand, Ease.sine);
  let inner = coStandCast(t, { reach, pipMood: t < tLand ? 'worried' : 'determined', gasp: t < tLand ? 1 : 0, pipLook: [.8, -.5], felMood: t < tLand ? 'shock' : 'sly', felLook: [.8, -.4] });
  inner += coCoin(t);
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner }) };
});
cut(S('c10') + 1.6, t => { // a tumbleweed rolls across the square (wide)
  const t0 = coSfx('e1_tumbleweed', S('c10') + 1.6), u = clamp((t - t0) / 1.3);
  const c = [1320, 760, 1.02];
  let inner = coStandCast(t, { tremble: 1 }) + coCoin(t);
  const tx = lerp(2050, 380, u), ty = 1080 - Math.abs(Math.sin(u * Math.PI * 3)) * 60;
  const over = FX.dust(t, t0 + .45, lerp(2050, 380, .33), 1090, 4, 5) + FX.dust(t, t0 + .9, lerp(2050, 380, .66), 1090, 4, 6) + FUNA.tumbleweed(tx, ty, -u * 900, 1.15);
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner + over }) };
});
// Felix, extreme close-up (letterboxed): "Possession is nine-tenths of the law, kid. Whoever grabs it first..."
cut(S('c11') + .6, t => {
  const c = camKF(t, [[S('c11'), [1566, 792, 4.0]], [S('c11') + 3, [1568, 790, 4.25]]], Ease.sine);
  const dart = Math.sin(t * 1.3) > .6 ? .5 : 0;
  let inner = coStandCast(t, { tremble: .4, felMood: 'smug', felLook: [.9 - dart, .1] }) + coCoin(t);
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner }) + FX.letterbox(1) };
});
// split screen: Sammy's eyes narrow (a bead of sweat) | Felix's eyes narrow
cut(Wf('c11', 'whoever', 2.98 / 4.35), t => {
  const t0 = Wf('c11', 'whoever', 2.98 / 4.35), z = 4.8, k = Ease.out(clamp((t - t0) / .45));
  const narrow = prog(t, t0 + .2, t0 + 1.0);
  const cast = coStandCast(t, { tremble: .6, sweat: false, pipMood: 'determined', pipLid: .35 * narrow, pipLook: [1, .1], felMood: narrow > .5 ? 'smug' : 'sly', felLook: [.95, .05] }) + coCoin(t);
  const sw = FUNA.sweat(CO.px + 44, CO.py - 136 + prog(t, t0 + .4, En('c11') + .2, Ease.in) * 34, .8, 1);
  const L = squareScene(t, [CO.px + 16 + 480 / z - (1 - k) * 60, 682, z], '', { line: {}, lineO: { noSockB: true }, over: cast + sw });
  const Rr = squareScene(t, [1578 - 480 / z + (1 - k) * 60, 790, z], '', { line: {}, lineO: { noSockB: true }, over: cast });
  const idL = uid('spl'), idR = uid('spr');
  let s = `<clipPath id="${idL}"><rect x="0" y="0" width="${f1(960 - 4)}" height="1080"/></clipPath><clipPath id="${idR}"><rect x="${f1(964)}" y="0" width="956" height="1080"/></clipPath>`;
  s += `<g clip-path="url(#${idR})">${Rr}</g><g clip-path="url(#${idL})">${L}</g><rect x="956" y="0" width="8" height="1080" fill="${STYLE.PAL.milk}"/>`;
  return { svg: s + FX.letterbox(1) };
});
// tight on the spinning coin; far away, THUD... THUD: eyes dart, nobody blinks
cut(S('c12'), t => {
  const th = [coSfx('thud', S('c12') + .2), coSfx('thud', S('c12') + 1.2)];
  const sh = shake(t, th[0], 2.5, .3).map((v, i) => v + shake(t, th[1], 3, .3)[i]);
  const c = [1466 + sh[0], 742 + sh[1], 2.55];
  const dart = th.some(a => t > a && t < a + .6) ? [-1, .1] : null;
  let inner = coStandCast(t, { tremble: 1, sweat: true, pipMood: 'determined', pipLid: .3, pipLook: dart || [1, .1], felMood: 'smug', felLook: dart ? [-1, .1] : [.9, .1] }) + coCoin(t);
  // each thud makes the counter's loose glitter specks hop
  th.forEach(a => { const k = t - a; if (k > 0 && k < .4) { const h = Math.sin(k / .4 * Math.PI) * 7; [[1418, 3], [1432, 2.4], [1500, 2.8], [1518, 2.2], [1540, 3]].forEach(([x, r], j) => { inner += FUNA.star4(x, CO.py - 3 - h * (1 + j % 2 * .4), r, FUNA.G[j]); }); } });
  return { svg: squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: inner }) };
});
// far, far away: Grandpa on the lane. "Sammy... wait for me..."
cut(S('c13'), t => {
  const c = camKF(t, [[S('c13'), [1400, 720, 1.8]], [S('c14'), [1410, 730, 2.0]]]);
  const step = (t - S('c13')) * 1.1;
  let inner = STYLE_V2 ? laneV2() : '';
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
// FREEZE. The standoff stops dead (coin and all); Sammy, still live, turns and talks to us
const CO_FZ = [1452, 712, 1.6];
function coFrozen() { // the frozen standoff without Sammy (he steps out of it)
  const t = S('c14') + .02;
  const inner = A('felix', t, { x: CO.fx, y: 1010, s: CO.fs, f: -1, pose: 'point', mood: 'smug', look: [.9, .1], talk: 0, blink: 0 }) + FUNA.spinCoin(CO.coinX, CO.py, 1.02, { r: 16, whirl: false });
  return `<g style="filter:saturate(.95) sepia(.14) brightness(1.05)">${squareScene(t, CO_FZ, '', { line: {}, lineO: { noSockB: true }, over: inner })}</g>`;
}
cut(S('c14'), t => {
  const tF = coSfx('freeze', S('c14') + .05), lt = t - tF;
  let s = coFrozen();
  // corner brackets (the frame is "paused")
  s += `<g opacity="${f2(clamp(lt * 4))}"><path d="M60 60h120M60 60v80M1860 60h-120M1860 60v80M60 1020h120M60 1020v-80M1860 1020h-120M1860 1020v-80" stroke="${STYLE.PAL.milk}" stroke-width="10" stroke-linecap="round"/></g>`;
  // Sammy steps forward out of the frozen frame, full colour
  const turn = prog(t, tF + .25, tF + 1.0, Ease.back);
  const sx0 = 960 + (CO.px - CO_FZ[0]) * CO_FZ[2], sy0 = 540 + (CO.py - CO_FZ[1]) * CO_FZ[2];
  const px = lerp(sx0, 700, turn), py = lerp(sy0, 1010, turn), ps = lerp(CO.ps * CO_FZ[2], 2.6, turn);
  const tTort = Wf('c15', 'tortoise', 2.88 / 6.47), tTwenty = Wf('c15', '20', 4.72 / 6.47), tCoin = Wf('c16', 'coin', 2.52 / 6.29), tNever = Wf('c16', 'never', 4.82 / 6.29);
  const hug = env(t, tCoin - .2, tNever - .5, .25, .3), dbl = t > tNever ? env(t, tNever, tNever + 1.4, .1, .5) : 0;
  // gestures on the words: presents Grandpa's window, thinks about "twenty minutes", hugs the coin, double-takes at it
  const tTw = Wf('c15', '20', 4.72 / 6.47);
  let pose = 'stand', lift = .9, mood = 'happy', look = [0, 0];
  if (turn < .5) { pose = 'raise'; lift = .52; }
  else if (t < tTort - .3) pose = 'stand';
  else if (t < tTw - .3) { pose = 'present'; lift = .5; look = [.7, -.4]; }
  else if (t < S('c16')) { pose = 'hold'; lift = .6; mood = 'think'; look = [-.3, -.6]; }
  else if (t < tCoin - .2) { pose = 'present'; lift = .2; mood = 'excited'; }
  else if (t < tNever - .5) { pose = 'hold'; lift = .35; mood = 'joy'; }
  else { pose = 'hold'; lift = .8; mood = dbl > .2 ? 'wonder' : 'happy'; look = dbl > .2 ? [.6, .5] : [0, 0]; }
  const po = { x: px, y: py, s: ps, f: 1, pose, lift, coin: turn >= .5, coinGlow: .8, mood, look, tilt: Math.sin(t * 2) * 3 - dbl * 8, gasp: dbl > .3 ? 1 : 0, item: pose === 'present' ? STYLE.coin(0, 0, 15, { glow: .6 }) : undefined };
  s += coPip(t, po);
  // picture-in-picture: Grandpa... walking... very slowly ("≈ 20 minutes")
  const inset = prog(t, tTort - .2, tTort + .3, Ease.back) * (1 - prog(t, En('c15') - .1, En('c15') + .3));
  if (inset > 0 && STYLE_V2) {
    const k = inset, { PAL, dk } = V2K;
    s += `<g transform="translate(1440 400) scale(${f2(k)})">${V2K.seal(236)}<clipPath id="pip_in"><circle r="212"/></clipPath><g clip-path="url(#pip_in)"><rect x="-240" y="-240" width="480" height="480" fill="${PAL.sky}"/><path d="M-240 40 Q-60 -6 240 50 V260 H-240Z" fill="${PAL.sageLit}"/><path d="M-240 120 Q20 84 240 128 V260 H-240Z" fill="${PAL.sage}"/><path d="M-240 196 Q20 170 240 200 V260 H-240Z" fill="${dk(PAL.sage, .1)}"/>${CH.grandpa({ x: -40, y: 150, s: .62, t, pose: 'walk', walkPhase: t * .7 })}</g>`;
    s += `<g transform="translate(150 -170)">${ICON.clock(.9)}<path d="M0 0 L${f1(Math.cos(t * 6) * 24)} ${f1(Math.sin(t * 6) * 24)}" stroke="${PAL.verm}" stroke-width="5" stroke-linecap="round"/></g>`;
    if (t > tTwenty - .2) s += `<g opacity="${f2(prog(t, tTwenty - .2, tTwenty + .1))}">${V2K.slip(0, 300, '≈ 20 minutes', { size: 46 })}</g>`;
    s += `</g>`;
  }
  // "...never mine in the first place!": a question mark pops off the coin
  const q = prog(t, tNever - .1, tNever + .35, Ease.back);
  if (q > 0) s += `<g transform="translate(1250 430) scale(${f2(q)})">${STYLE.coin(0, 0, 70, { glow: 1 })}${STYLE_V2 ? V2K.word(86, -40, '?', { size: 150, face: V2K.PAL.coral, shade: V2K.PAL.coralDk }) : txt(80, -40, '?', { size: 150, fill: '#f2a83a', sw: 18 })}</g>`;
  return { svg: s };
});
cut(S('c17'), t => {
  let s = coFrozen();
  s += `<rect width="1920" height="1080" fill="${STYLE.PAL.paper}" opacity="${f2(.32 * prog(t, S('c17'), S('c17') + .4))}"/>`;
  const p = prog(t, S('c17') + .05, S('c17') + .6, Ease.lin);
  s += `<g transform="translate(960 300)">${STYLE.coin(0, 0, 90 * popScale(p), { glow: popScale(p) })}</g>`;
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
