// EP005 shot list, part A: plates, shared helpers, the cut registry. (Copied from EP004's base; KEY carries the Episode 5
// cast. Episode 5 is drawn in art style 2: render with STYLE=2 / ?style=2.)
'use strict';

// ───────── plates ─────────
// PLATES-BEGIN
// Episode 5 is drawn in art style 2 only (render with ?style=2 / STYLE=2): its new sets, props, characters and Ring Window
// scenes live in engine/s1/ep005.js (SETS.e5 = E5, PROP.*, ICON.*, CH.hazelPaws / CH.graySquirrel / CH.frog / CH.raven,
// the Ep5 opt-ins on CH.hazel and CH.sammy, RW.e5*). Its API block lists every landmark (E5.at.*). Recurring sets keep the
// same boxes and scales as the earlier episodes.
const BOX_SQ = { x: -400, y: -200, w: 3200, h: 1500 };
const BOX_OAK = { x: -600, y: -400, w: 3200, h: 1700 };
const BOX_IN = { x: -400, y: -300, w: 2800, h: 1700 };
const BOX_FULL = { x: -200, y: -200, w: 2320, h: 1480 };
const BOX_RW = { x: 0, y: 0, w: 1920, h: 1080 };
// ── recurring sets
definePlate('sq_back', BOX_SQ, () => SETS.squareBack(), 1.0);          // open loop (e00-e04): the town square
definePlate('sq_mid', BOX_SQ, () => SETS.squareMid(), 1.5);
definePlate('sq_front', BOX_SQ, () => SETS.squareFront(), 1.2);
definePlate('oak_back', BOX_OAK, () => SETS.oakBack({}), 1.0);         // Act One, Act Two (b00-b07, b28-b34)
definePlate('oak_tree', BOX_OAK, () => SETS.oakTree({}), 1.45);
definePlate('oak_back_ev', BOX_OAK, () => SETS.oakBack({ evening: 1 }), 1.0);   // grown-ups' moment (e06-e09)
definePlate('oak_tree_ev', BOX_OAK, () => SETS.oakTree({ evening: 1 }), 1.45);
definePlate('lab_back', BOX_IN, () => SETS.labBack(), 1.35);           // the Seed Lab (s00-s24) and the Ep6 teaser glimpse
definePlate('lab_bench', BOX_IN, () => SETS.labBench(), 1.35);
definePlate('lib_back', BOX_IN, () => SETS.libBack(), 1.3);            // the Owl's Deep Dive (o00-o14)
definePlate('lib_desk', BOX_IN, () => SETS.libDesk(), 1.3);
definePlate('shop_back', BOX_IN, () => SETS.shopBack(), 1.3);          // the Trading Post (b08-b20)
definePlate('shop_counter', BOX_IN, () => SETS.shopCounter(), 1.3);
definePlate('bark', BOX_FULL, () => RW.bark(), 1.3);                   // Ring Window entry (r00-r01)
definePlate('pano', { x: -400, y: -1800, w: 6600, h: 3100 }, () => SETS.pano(), .9);   // title swoop (t00)
definePlate('meadow', BOX_SQ, () => SETS.meadow(), 1.2);
definePlate('recap', BOX_IN, () => SETS.recapStage(), 1.2);            // Seed Recap (q00-q12); E5.acornStones is live
if (STYLE_V2 && SETS.e5) {
  const E5 = SETS.e5;
  // ── the weeping willow at Willow Creek at dusk (cold open c00-c09, Act Two b23-b27): back d .4, mid d 1, front d 1.2.
  //    The flat stone, the seven hop spots, the dig spot and the pinecone's roll into the creek: E5.at.willow, E5.pineconeAt(u).
  definePlate('e5_willow_back', E5.BOX.willow, () => E5.willowBack({ time: 'dusk' }), 1.0);
  definePlate('e5_willow_mid', E5.BOX.willow, () => E5.willowMid({ time: 'dusk' }), 1.3);
  definePlate('e5_willow_front', E5.BOX.willow, () => E5.willowFront({ time: 'dusk' }), 1.2);
  // ── the low close-up between the willow roots (c01-c07, b25 inserts): soil and the hole (back), the near roots (front)
  definePlate('e5_roots', E5.BOX.roots, () => E5.rootsBack({ time: 'dusk' }), 1.2);
  definePlate('e5_roots_front', E5.BOX.roots, () => E5.rootsFront({ time: 'dusk' }), 1.2);
  // ── Willow Creek far downstream by moonlight (End tag z00): the sleeping frog's lily pad, the pinecone drifting past
  definePlate('e5_creek', E5.BOX.creek, () => E5.creekNight(), 1.2);
  definePlate('e5_creek_front', E5.BOX.creek, () => E5.creekNightFront(), 1.2);
  // ── the lane home at golden hour (b21): a wide tracking set; falling leaves, the beetle and Hazel's long shadow are live
  definePlate('e5_lane_back', E5.BOX.lane, () => E5.laneBack(), 1.0);
  definePlate('e5_lane', E5.BOX.lane, () => E5.laneMid(), 1.2);
  definePlate('e5_lane_front', E5.BOX.lane, () => E5.laneFront(), 1.2);
  // ── dressing on recurring sets: the Trading Post's open doorway (Felix appears in it, b12), the library window's frame
  //    (drawn over the gray squirrel on the outside ledge, o14), the far willow on the Old Oak's evening horizon (e06)
  definePlate('e5_shopdoor', E5.BOX.shopDoor, () => E5.shopDoor(), 1.3);
  definePlate('e5_libwin', E5.BOX.libWin, () => E5.libWindowFront(), 1.3);
  definePlate('e5_farwillow_ev', E5.BOX.farWillow, () => E5.farWillow({ evening: 1 }), 1.0);
  // ── Ring Window (no people): the drought and the road to Zarephath, the town gate (sticks, doorway, sparrow), the hearth
  //    (barrel, cruse, bowl, the little cake), the table for three (sunrise after sunrise), the illuminated page (initial B)
  definePlate('rw_e5drought', BOX_RW, () => RW.e5Drought(), 2.0);
  definePlate('rw_e5gate', BOX_RW, () => RW.e5Gate(), 2.0);
  definePlate('rw_e5hearth', BOX_RW, () => RW.e5Hearth(), 2.0);
  definePlate('rw_e5table', BOX_RW, () => RW.e5Table(), 2.0);
  definePlate('rw_illumB', BOX_RW, () => RW.illuminated({ initial: 'B' }), 2.0);
}
// PLATES-END

// ───────── helpers ─────────
const KEY = { sammy: 'SAMMY', grandpa: 'GRANDPA', hazel: 'HAZEL', benny: 'BENNY', felix: 'FELIX', owl: 'OWL', turnip: 'TURNIP', glitz: 'GLITZ', glam: 'GLAM' };
// non-speaking Episode 5 extras drawn through A() too (no voice: talk 0, own blink seed): graySquirrel, frog, beetle (Ep3's),
// hazelPaws (Hazel's two paws in close-up)
function A(name, t, o = {}) {
  const key = KEY[name];
  const base = { t, talk: key ? mouth(key, t) : 0, blink: blinkOf(key || name, t) };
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

// ───────── shot registry ─────────
const CUTS = [], TRANS = [];
function cut(at, draw) { CUTS.push({ at, draw }); }
function trans(at, type, dur = .9, o = {}) { TRANS.push({ at, type, dur, ...o }); }
let _sorted = false;
const EPISODE = {
  frame(t) {
    if (!_sorted) { CUTS.sort((a, b) => a.at - b.at); TRANS.sort((a, b) => a.at - b.at); _sorted = true; }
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


// ───────── series style: the grown-ups' Like/Subscribe/Share reminder at the calm start of the Seed Lab ─────────
EPISODE.style = { cta: S('s00') + 1.2, ctaDur: 7 };

// ───────── EP001 set pieces defined in its shot list (panorama, meadow, recap stage), copied as-is ─────────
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

// ───────── shared drawing helpers (from EP001 parts B and D) ─────────
function chalkText(x, y, s, size, reveal, o = {}) {
  if (reveal <= 0) return '';
  const id = uid('ck');
  const w = s.length * size * .55 + 40;
  const x0 = o.anchor === 'start' ? x : x - w / 2;
  return `<clipPath id="${id}"><rect x="${f1(x0 - 10)}" y="${f1(y - size * 1.1)}" width="${f1((w + 20) * clamp(reveal))}" height="${f1(size * 1.5)}"/></clipPath><g clip-path="url(#${id})"><text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Patrick Hand" font-size="${size}" fill="${o.col || '#f4f1e6'}" opacity=".93">${esc(s)}</text></g>`;
}
function chalkIcon(svg, reveal) { return reveal <= 0 ? '' : `<g opacity="${f2(clamp(reveal))}" style="filter:grayscale(1) brightness(2.2) contrast(.8)">${svg}</g>`; }
// word time with a fallback fraction of the line (for words Whisper spells differently, e.g. Greek)
function Wq(id, word, frac, nth = 0) {
  const b = B(id); const ws = TL.words && TL.words[id];
  if (ws) {
    const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who);
    let n = 0; const target = word.toLowerCase();
    for (const [tok, a] of (ws[who] || [])) { const k = tok.toLowerCase().replace(/[^a-z0-9']/g, ''); if (k.startsWith(target)) { if (n === nth) return clip.start + a; n++; } }
  }
  return b.start + (b.end - b.start) * frac;
}
const GREEK = "'GFS Didot'";
function arrow(x1, y1, x2, y2, col = '#6b3f12', w = 7, p = 1) {
  if (p <= 0) return '';
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p), a = Math.atan2(y - y1, x - x1);
  const hx = x - Math.cos(a) * 18, hy = y - Math.sin(a) * 18;
  return `<path d="M${f1(x1)} ${f1(y1)} L${f1(hx)} ${f1(hy)}" stroke="${col}" stroke-width="${w}" fill="none"/><path d="M${f1(x)} ${f1(y)} L${f1(hx - Math.sin(a) * 13)} ${f1(hy + Math.cos(a) * 13)} L${f1(hx + Math.sin(a) * 13)} ${f1(hy - Math.cos(a) * 13)}Z" fill="${col}"/>`;
}
const pin = (t, a, b, r = .3) => env(t, a, b, r, r);          // fade in at a, out at b
const pop = (t, a, d = .45) => prog(t, a, a + d, Ease.lin);   // 0..1 ramp for FX.parch and popScale
function tile(x, y, w, h, inner, p, o = {}) { return FX.parch(x, y, w, h, inner, p, o); }


// tells at a glance which part of the episode a time falls in (for debugging stills)
function segAt(t) { let s = null; for (const g of (TL.segs || [])) if (t >= g.start) s = g.title || g.name; return s; }

// fallback frame: shown only where no part has registered a cut yet (development aid)
cut(0, t => `<rect width="1920" height="1080" fill="#2a1a10"/><text x="960" y="540" text-anchor="middle" font-family="Fraunces" font-size="48" fill="#fff4d6">${esc(segAt(t) || '')} ${t.toFixed(1)}s</text>${STYLE_V2 ? '' : '<text x="960" y="610" text-anchor="middle" font-family="Fraunces" font-size="30" fill="#e0b870">Episode 5 is drawn in art style 2: render with STYLE=2</text>'}`);
