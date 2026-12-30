// Little Oak sets. Static layers are rasterized once into "plates" (see stage.js);
// animated details are drawn live each frame.
'use strict';
const SETS = {};
const R = (seed) => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

// ───────── primitives ─────────
function skyGrad(id, stops) { return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`; }
function cloud(x, y, s = 1, col = '#fffaf0', o = .95) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" opacity="${o}"><path d="M-120 20 C-130 -10 -100 -30 -76 -22 C-70 -56 -20 -66 0 -40 C16 -70 70 -64 76 -26 C110 -34 136 -6 120 20 Z" fill="${col}"/><path d="M-110 20 C-60 30 60 30 116 20" stroke="#e8d8c0" stroke-width="6" fill="none" opacity=".5"/></g>`;
}
function hill(d, fill, stroke) { return `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ''}/>`; }
// storybook tree: outline union trick (thick dark strokes first, fills on top)
function blobTree(x, y, s, cols = ['#5f9a45', '#76b356', '#93c96c'], trunk = '#7a5434', seed = 1) {
  const r = R(seed * 97 + 13);
  const circ = [];
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; circ.push([Math.cos(a) * 46 * (0.7 + r() * .4), -150 + Math.sin(a) * 34 * (0.7 + r() * .4), 40 + r() * 16]); }
  circ.push([0, -160, 58]);
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">`;
  g += `<path d="M-14 0 Q-10 -60 -12 -110 L12 -110 Q10 -60 16 0Z" fill="${trunk}" stroke="${OUT}" stroke-width="4"/>`;
  g += circ.map(([cx, cy, rr]) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr + 3)}" fill="${OUT}"/>`).join('');
  g += circ.map(([cx, cy, rr]) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr)}" fill="${cols[0]}"/>`).join('');
  g += circ.slice(0, 5).map(([cx, cy, rr]) => `<circle cx="${f1(cx - rr * .2)}" cy="${f1(cy - rr * .25)}" r="${f1(rr * .7)}" fill="${cols[1]}"/>`).join('');
  g += circ.slice(2, 6).map(([cx, cy, rr]) => `<circle cx="${f1(cx - rr * .35)}" cy="${f1(cy - rr * .45)}" r="${f1(rr * .32)}" fill="${cols[2]}"/>`).join('');
  return g + `</g>`;
}
function pine(x, y, s, col = '#3f7a4a') {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><rect x="-7" y="-30" width="14" height="30" fill="#6b4a2e" stroke="${OUT}" stroke-width="3"/><path d="M0 -190 L46 -100 L28 -100 L60 -30 L-60 -30 L-28 -100 L-46 -100Z" fill="${col}" stroke="${OUT}" stroke-width="4"/><path d="M0 -190 L-20 -150 L-6 -150 L-24 -100" stroke="#6aa86f" stroke-width="5" fill="none" opacity=".6"/></g>`;
}
function tuft(x, y, s = 1, col = '#5f9a3c') { return `<path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M-14 0 Q-12 -18 -18 -28 Q-6 -16 -4 0 Q-2 -26 2 -36 Q6 -18 6 0 Q10 -20 20 -26 Q12 -12 14 0Z" fill="${col}" stroke="${OUT}" stroke-width="2.5"/>`; }
function flowerS(x, y, s, col) { return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path d="M0 0 V-26" stroke="#4f8a30" stroke-width="3"/>${flower(0, -28, 5, col)}</g>`; }
function bunting(x1, y1, x2, y2, sag, n, cols, t = 0) {
  let s = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="#7a5434" stroke-width="3" fill="none"/>`;
  for (let i = 1; i < n; i++) {
    const u = i / n, x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * (x1 + x2) / 2 + u * u * x2, y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * ((y1 + y2) / 2 + sag) + u * u * y2;
    const sw = Math.sin(t * 2.2 + i * .9) * 6;
    s += `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(sw)})" d="M-14 0 L14 0 L0 30Z" fill="${cols[i % cols.length]}" stroke="${OUT}" stroke-width="2.5"/>`;
  }
  return s;
}
function stones(x0, y0, x1, y1, seed, rows = 9) {
  const r = R(seed); let s = '';
  for (let j = 0; j < rows; j++) {
    const v = j / (rows - 1), y = lerp(y0, y1, v), h = lerp(10, 26, v), w = lerp(34, 92, v);
    for (let x = x0 - (j % 2) * w / 2; x < x1 + w; x += w + 4) {
      const c = ['#d9c4a0', '#cdb58e', '#e2cfab', '#c7ad86'][Math.floor(r() * 4)];
      s += `<rect x="${f1(x + r() * 4)}" y="${f1(y)}" width="${f1(w - 6)}" height="${f1(h)}" rx="${f1(h * .45)}" fill="${c}" stroke="#a88d66" stroke-width="2"/>`;
    }
  }
  return s;
}
function sign(x, y, w, h, text, o = {}) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${o.rot || 0})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${o.rx || 8}" fill="${o.bg || '#f6e7c4'}" stroke="${OUT}" stroke-width="4"/>${o.inner !== false ? `<rect x="${-w / 2 + 7}" y="${-h / 2 + 7}" width="${w - 14}" height="${h - 14}" rx="${Math.max(2, (o.rx || 8) - 4)}" fill="none" stroke="${o.trim || '#b48a4a'}" stroke-width="2"/>` : ''}<text x="0" y="${f1(h * .14)}" text-anchor="middle" font-family="${o.font || 'Fraunces'}" font-weight="${o.weight || 800}" font-size="${f1(fitSize(text, w - 34, o.size || h * .42, o.font || 'Fraunces', o.weight || 800, o.ls || 1))}" fill="${o.col || '#5a3415'}" letter-spacing="${o.ls || 1}">${esc(text)}</text></g>`;
}
function windowBox(x, y, w, h, glow = '#ffe9a8') {
  return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="${glow}" stroke="${OUT}" stroke-width="4"/><path d="M0 ${-h / 2} V${h / 2} M${-w / 2} 0 H${w / 2}" stroke="${OUT}" stroke-width="3.5"/><path d="M${-w / 2 + 8} ${-h / 2 + 14} l12 -8" stroke="#fff" stroke-width="4" opacity=".7"/><rect x="${-w / 2 - 6}" y="${h / 2}" width="${w + 12}" height="14" rx="4" fill="#8a5a34" stroke="${OUT}" stroke-width="3"/>${[-.3, 0, .3].map(u => flower(u * w, h / 2 - 4, 6, ['#f07c7c', '#ffd36a', '#b58ae0'][Math.round(u * 3.4 + 1)]).toString()).join('')}</g>`;
}

// ───────── THE OLD OAK (hero tree) ─────────
function oakTrunk(cx, gy, scale = 1, o = {}) {
  const k = scale;
  const bark = o.bark || '#7b5636', dark = o.dark || '#5a3d24', light = o.light || '#9a7048';
  let s = `<g transform="translate(${cx} ${gy}) scale(${k})">`;
  // roots
  s += `<path d="M-560 0 C-470 -30 -380 -50 -300 -120 L-250 -40 C-330 -20 -420 -6 -560 0Z" fill="${dark}" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M560 0 C470 -30 380 -54 300 -130 L250 -40 C330 -20 420 -6 560 0Z" fill="${dark}" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M-330 6 C-260 -40 -220 -70 -200 -150 L-120 -60 C-180 -40 -230 -10 -330 6Z" fill="${bark}" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M340 6 C270 -40 230 -70 210 -150 L120 -60 C180 -40 240 -10 340 6Z" fill="${bark}" stroke="${OUT}" stroke-width="5"/>`;
  // trunk
  s += `<path d="M-260 0 C-210 -120 -230 -380 -250 -620 C-260 -760 -330 -880 -420 -980 L420 -980 C330 -880 270 -760 260 -620 C240 -380 220 -120 270 0 Z" fill="${bark}" stroke="${OUT}" stroke-width="6"/>`;
  // bark grooves
  const r = R(7);
  for (let i = 0; i < 18; i++) {
    const x = -200 + i * 24 + r() * 10, w = 6 + r() * 6;
    s += `<path d="M${f1(x)} ${f1(-20 - r() * 40)} C${f1(x - 14 + r() * 28)} -260 ${f1(x - 20 + r() * 40)} -520 ${f1(x * 1.25)} ${f1(-760 - r() * 120)}" stroke="${dark}" stroke-width="${f1(w)}" fill="none" opacity=".55"/>`;
  }
  for (let i = 0; i < 10; i++) { const x = -150 + i * 34; s += `<path d="M${x} -120 C${x + 6} -300 ${x - 6} -460 ${x + 10} -640" stroke="${light}" stroke-width="5" fill="none" opacity=".35"/>`; }
  // knothole (Ring Window) at kid height
  const kx = o.kx ?? 70, ky = o.ky ?? -330;
  s += `<ellipse cx="${kx}" cy="${ky}" rx="74" ry="92" fill="${dark}" stroke="${OUT}" stroke-width="5"/>`;
  s += `<ellipse cx="${kx}" cy="${ky}" rx="58" ry="74" fill="#2a1a10"/>`;
  s += `<path d="M${kx - 70} ${ky - 10} C${kx - 60} ${ky - 90} ${kx + 60} ${ky - 100} ${kx + 72} ${ky - 6}" stroke="${light}" stroke-width="6" fill="none" opacity=".5"/>`;
  for (let i = 1; i <= 3; i++) s += `<ellipse cx="${kx}" cy="${ky}" rx="${74 + i * 18}" ry="${92 + i * 20}" fill="none" stroke="${dark}" stroke-width="3" opacity="${.5 - i * .12}"/>`;
  // bench made by a root
  s += `<path d="M-250 -40 C-140 -80 60 -84 120 -60 L130 -30 C40 -46 -150 -40 -240 -10Z" fill="${light}" stroke="${OUT}" stroke-width="5"/>`;
  s += `</g>`;
  return s;
}
function oakCanopy(cx, gy, scale = 1, cols = ['#4f8a3e', '#66a24c', '#86bf64'], seed = 3) {
  const r = R(seed); let back = '', mid = '', hi = '';
  const blobs = [];
  for (let i = 0; i < 26; i++) { const a = Math.PI * (1.05 + i / 25 * .9), rr = 640 + r() * 140; blobs.push([Math.cos(a) * rr * 1.25, -980 + Math.sin(a) * rr * .62 - 60, 150 + r() * 90]); }
  for (let i = 0; i < 10; i++) blobs.push([-700 + i * 155 + r() * 40, -1010 + r() * 60, 170 + r() * 50]);
  // interior fill so no sky shows through the middle of the crown
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) blobs.push([-560 + row * 110 + i * 224 + r() * 40, -1180 - row * 150 + r() * 40, 200 + r() * 40]);
  blobs.forEach(([x, y, rr]) => { back += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr + 5)}" fill="${OUT}"/>`; mid += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${cols[0]}"/>`; hi += `<circle cx="${f1(x - rr * .22)}" cy="${f1(y - rr * .3)}" r="${f1(rr * .62)}" fill="${cols[1]}"/><circle cx="${f1(x - rr * .4)}" cy="${f1(y - rr * .5)}" r="${f1(rr * .26)}" fill="${cols[2]}"/>`; });
  // big branches
  const br = `<path d="M-120 -900 C-260 -980 -420 -1000 -620 -960 L-600 -930 C-420 -960 -270 -940 -140 -860Z M120 -900 C260 -990 440 -1010 640 -980 L620 -950 C440 -970 270 -940 140 -860Z" fill="#6a4a2e" stroke="${OUT}" stroke-width="5"/>`;
  return `<g transform="translate(${cx} ${gy}) scale(${scale})">${br}${back}${mid}${hi}</g>`;
}

// ───────── SET: TOWN SQUARE (morning) ─────────
SETS.squareBack = (o = {}) => {
  const ev = o.evening || 0;
  let s = `<defs>${skyGrad('skySq', [[0, '#8fcbe8'], [.55, '#cfe8e6'], [1, '#fbe3b0']])}<radialGradient id="sunG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#fff0b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect x="-400" y="-200" width="3200" height="1400" fill="url(#skySq)"/>`;
  s += `<circle cx="380" cy="190" r="260" fill="url(#sunG)"/><circle cx="380" cy="190" r="62" fill="#fff8d8"/>`;
  s += hill('M-400 700 C0 520 500 560 900 610 C1300 560 1700 500 2800 640 L2800 1300 L-400 1300Z', '#a9cfa0');
  // distant Old Oak on the hill
  s += `<g opacity=".9"><path d="M1438 762 C1446 700 1440 600 1428 500 L1492 500 C1480 600 1474 700 1482 762Z" fill="#8a7a5a"/>${oakCanopy(1460, 760, .3, ['#7fae78', '#93c08a', '#a9d29c'], 5)}</g>`;
  s += hill('M-400 760 C200 640 700 700 1100 720 C1500 680 2000 640 2800 720 L2800 1300 L-400 1300Z', '#8dbb7f');
  // far trees
  [[-200, 760, .8], [60, 740, .7], [180, 760, .9], [2000, 740, .8], [2140, 760, .7], [2300, 740, .9]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ['#6fa45a', '#86b86c', '#a3cd86'], '#7a5f44', i + 2));
  s += pine(1760, 760, .7, '#4f8a5a') + pine(1840, 770, .6, '#4f8a5a');
  return s;
};
function tradingPost(x, y, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += `<path d="M-210 0 L-210 -300 L210 -300 L210 0Z" fill="#c98f5a" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 1; i < 10; i++) g += `<path d="M-210 ${-i * 30} H210" stroke="#a9733f" stroke-width="3"/>`;
  g += `<path d="M-240 -296 L0 -420 L240 -296Z" fill="#8a4a2e" stroke="${OUT}" stroke-width="5"/><path d="M-200 -312 L0 -404 L200 -312" stroke="#a85e3a" stroke-width="6" fill="none"/>`;
  g += sign(0, -340, 300, 56, "TURNIP'S TRADING POST", { size: 24, bg: '#f6e7c4' });
  // awning purple/white
  const n = 9; for (let i = 0; i < n; i++) g += `<path d="M${-220 + i * (440 / n)} -250 L${-220 + (i + 1) * (440 / n)} -250 L${-220 + (i + 1) * (440 / n)} -200 Q${-220 + (i + .5) * (440 / n)} -186 ${-220 + i * (440 / n)} -200Z" fill="${i % 2 ? '#fbf3e6' : '#9a56a0'}" stroke="${OUT}" stroke-width="3"/>`;
  g += windowBox(-120, -130, 110, 90) + windowBox(130, -130, 110, 90);
  g += `<path d="M-40 0 V-150 Q0 -190 40 -150 V0Z" fill="#6b3f22" stroke="${OUT}" stroke-width="5"/><circle cx="24" cy="-70" r="6" fill="#f2c23a" stroke="${OUT}" stroke-width="2"/>`;
  // produce crates
  g += `<rect x="-200" y="-56" width="80" height="56" fill="#b07a44" stroke="${OUT}" stroke-width="4"/>` + [[-182, -60], [-160, -64], [-138, -60]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="14" fill="#e85a3a" stroke="${OUT}" stroke-width="2.5"/>`).join('');
  g += `<rect x="120" y="-56" width="80" height="56" fill="#b07a44" stroke="${OUT}" stroke-width="4"/>` + [[138, -62], [160, -66], [182, -62]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy}" rx="12" ry="15" fill="#b86cb8" stroke="${OUT}" stroke-width="2.5"/><path d="M${cx} ${cy - 14} l-4 -10 M${cx} ${cy - 14} l5 -9" stroke="#4f8a30" stroke-width="3"/>`).join('');
  return g + `</g>`;
}
function honeyBank(x, y, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += `<path d="M-200 0 V-220 H200 V0Z" fill="#f1c24a" stroke="${OUT}" stroke-width="5"/>`;
  // hexagon pattern
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const hx = -170 + c * 56 + (r % 2) * 28, hy = -190 + r * 48; g += `<path transform="translate(${hx} ${hy})" d="M-24 0 L-12 -21 L12 -21 L24 0 L12 21 L-12 21Z" fill="#f6d36a" stroke="#c9961e" stroke-width="3"/>`; }
  g += `<path d="M-220 -220 C-200 -420 200 -420 220 -220Z" fill="#e8ab2e" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 1; i < 4; i++) g += `<path d="M${-220 + i * 10} ${-220 - i * 46} Q0 ${-260 - i * 50} ${220 - i * 10} ${-220 - i * 46}" stroke="#c9861e" stroke-width="4" fill="none"/>`;
  g += `<path d="M-14 -400 q14 -30 28 0" stroke="${OUT}" stroke-width="5" fill="#f1c24a"/>`;
  g += [-130, -46, 46, 130].map(cx => `<rect x="${cx - 16}" y="-200" width="32" height="200" fill="#fbe7a6" stroke="${OUT}" stroke-width="4"/>`).join('');
  g += `<path d="M-46 0 V-120 Q0 -170 46 -120 V0Z" fill="#8a5a1e" stroke="${OUT}" stroke-width="5"/>`;
  g += sign(0, -244, 270, 50, 'HONEYCOMB BANK', { size: 25, bg: '#fff2c0', trim: '#c9961e' });
  return g + `</g>`;
}
function cottage(x, y, s, wall = '#e9d2a6', roof = '#a85a3a', door = '#4f7a9a') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0 V-150 H110 V0Z" fill="${wall}" stroke="${OUT}" stroke-width="5"/><path d="M-135 -140 Q0 -300 135 -140 Q0 -180 -135 -140Z" fill="${roof}" stroke="${OUT}" stroke-width="5"/><path d="M-30 0 V-80 Q0 -112 30 -80 V0Z" fill="${door}" stroke="${OUT}" stroke-width="4"/>${windowBox(62, -80, 50, 46)}<rect x="40" y="-250" width="30" height="70" fill="#9a6a4a" stroke="${OUT}" stroke-width="4"/></g>`;
}
SETS.squareMid = (o = {}) => {
  let s = '';
  s += cottage(-120, 790, .9, '#efd9b0', '#7a8a4a', '#9a4a4a') + cottage(2160, 800, .95, '#e6d0a8', '#9a5a7a', '#4f7a9a');
  s += tradingPost(330, 820, 1);
  s += honeyBank(1720, 820, .95);
  s += cottage(1050, 780, .7, '#f0dcb6', '#b0643a', '#5f8a5a');
  // square ground
  s += `<path d="M-400 800 L2800 800 L2800 1400 L-400 1400Z" fill="#dcc7a0"/>`;
  s += stones(-400, 812, 2800, 1300, 11, 10);
  // lamp post
  s += `<g transform="translate(1290 860)"><rect x="-8" y="-300" width="16" height="300" fill="#3f4a4a" stroke="${OUT}" stroke-width="3"/><path d="M-30 -300 L30 -300 L20 -350 L-20 -350Z" fill="#fff2b0" stroke="${OUT}" stroke-width="4"/><path d="M-36 -350 L36 -350 L0 -376Z" fill="#3f4a4a" stroke="${OUT}" stroke-width="4"/><rect x="-22" y="-10" width="44" height="14" rx="4" fill="#3f4a4a"/></g>`;
  // flower barrels
  [[640, 880], [940, 860]].forEach(([x, y]) => { s += `<g transform="translate(${x} ${y})"><path d="M-40 0 L-34 -60 L34 -60 L40 0Z" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/><path d="M-37 -20 H37 M-35 -44 H35" stroke="#5a3d24" stroke-width="4"/>${tuft(-20, -60, 1.1)}${tuft(18, -60, 1)}${flower(-12, -84, 7, '#f07c7c')}${flower(14, -88, 7, '#ffd36a')}${flower(0, -74, 6, '#b58ae0')}</g>`; });
  return s;
};
SETS.squareFront = (o = {}) => {
  let s = '';
  for (let i = 0; i < 16; i++) s += tuft(-300 + i * 190 + (i % 3) * 30, 1090 + (i % 2) * 20, 1.6, i % 2 ? '#5f9a3c' : '#6fae48');
  s += flowerS(120, 1080, 1.6, '#f07c7c') + flowerS(1780, 1084, 1.6, '#ffd36a') + flowerS(1880, 1090, 1.3, '#b58ae0');
  return s;
};
// bunting (live: sways)
SETS.squareLive = (t) => bunting(-200, 360, 1100, 300, 120, 14, ['#e8604a', '#f2c23a', '#4f9ad0', '#7ab85a', '#b56ab8'], t) + bunting(1100, 300, 2600, 380, 130, 15, ['#f2c23a', '#4f9ad0', '#e8604a', '#b56ab8', '#7ab85a'], t + 1);

// ───────── FELIX'S CART (live prop) ─────────
function cart(o) {
  const t = o.t || 0;
  let s = '';
  const sp = o.swingSpin || 0;
  // wheels
  const wr = o.wheelRot || 0;
  const wheel = (x) => `<g transform="translate(${x} -60) rotate(${f2(wr)})"><circle r="58" fill="#7a4a2a" stroke="${OUT}" stroke-width="5"/><circle r="44" fill="none" stroke="#c98f5a" stroke-width="5"/>${[0, 45, 90, 135].map(a => `<path transform="rotate(${a})" d="M-44 0 H44" stroke="#c98f5a" stroke-width="6"/>`).join('')}<circle r="10" fill="#f2c23a" stroke="${OUT}" stroke-width="3"/></g>`;
  // base box
  s += `<path d="M-250 -80 L250 -80 L262 -250 L-262 -250Z" fill="#6b3a8a" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M-240 -110 H240 M-246 -220 H246" stroke="#f2c23a" stroke-width="6"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${-210 + i * 70}" cy="-165" r="10" fill="${['#ff8ac0', '#ffe066', '#7fe0ff'][i % 3]}" stroke="${OUT}" stroke-width="2.5" opacity="${f2(.75 + .25 * Math.sin(t * 2 + i))}"/>`;
  s += wheel(-170) + wheel(170);
  // velvet back panel with painted stars (keeps the stall from being see-through)
  s += `<path d="M-236 -250 V-522 H236 V-250Z" fill="#4a2766" stroke="${OUT}" stroke-width="4"/><path d="M-236 -522 Q-160 -470 -80 -522 Q0 -470 80 -522 Q160 -470 236 -522" fill="#5b3280" stroke="${OUT}" stroke-width="3"/>`;
  for (let i = 0; i < 9; i++) { const sx = -200 + (i * 53) % 400, sy = -300 - (i * 71) % 190; s += `<path transform="translate(${sx} ${sy}) scale(${.6 + (i % 3) * .2})" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#ffe066" opacity="${f2(.55 + .35 * Math.sin(t * 2.4 + i))}"/>`; }
  // posts + awning
  s += `<path d="M-240 -250 V-520 M240 -250 V-520" stroke="#5a3d24" stroke-width="14"/><path d="M-240 -250 V-520 M240 -250 V-520" stroke="#8a5a34" stroke-width="8"/>`;
  const n = 10;
  for (let i = 0; i < n; i++) {
    const x0 = -290 + i * 58, x1 = x0 + 58, c = ['#e8408f', '#ffe066', '#6b4bc5'][i % 3];
    s += `<path d="M${x0 + 10} -600 L${x1 + 10} -600 L${x1} -520 Q${x0 + 29} ${-500 + Math.sin(t * 2 + i) * 3} ${x0} -520Z" fill="${c}" stroke="${OUT}" stroke-width="3.5"/>`;
  }
  s += `<path d="M-280 -600 L300 -600 L290 -630 L-270 -630Z" fill="#ffe066" stroke="${OUT}" stroke-width="4"/>`;
  // marquee sign with bulbs
  const closed = o.closed || 0;
  // one-line marquee sitting right on the awning, so it stays in frame in the close cart shots
  const mq = `FELIX'S ${closed > .5 ? 'FAST EXIT!' : 'FAST DEALS'}`, mqSize = f1(fitSize(mq.replace("'", '’'), 520, 40, 'Fraunces', 900, 1));
  s += `<g transform="translate(0 -672)"><rect x="-292" y="-40" width="584" height="80" rx="16" fill="#3a1f5a" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 0; i < 22; i++) { const u = i / 21, px = -276 + u * 552; s += `<circle cx="${f1(px)}" cy="-31" r="4.5" fill="#fff2a0" opacity="${f2(.7 + .3 * Math.sin(t * 3 + i * .7))}"/><circle cx="${f1(px)}" cy="31" r="4.5" fill="#fff2a0" opacity="${f2(.7 + .3 * Math.cos(t * 3 + i * .7))}"/>`; }
  s += `<text x="0" y="13" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${mqSize}" letter-spacing="1" stroke="#a8306a" stroke-width="2" paint-order="stroke"><tspan fill="#ffe066">FELIX’S</tspan> <tspan fill="#ff8ac0">${closed > .5 ? 'FAST EXIT!' : 'FAST DEALS'}</tspan></text></g>`;
  // TODAY ONLY placard
  if (!o.noPlacard) s += `<g transform="translate(-320 -250) rotate(${f2(-8 + Math.sin(t * 3) * 2)})"><rect x="-70" y="-40" width="140" height="80" rx="8" fill="#ffe066" stroke="${OUT}" stroke-width="4"/><text x="0" y="-6" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="#c43b3b">TODAY</text><text x="0" y="24" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="24" fill="#c43b3b">ONLY!</text><path d="M0 40 V120" stroke="#5a3d24" stroke-width="8"/></g>`;
  // CLOSED flip sign on counter
  if (closed > 0) {
    const fl = Math.abs(Math.cos(closed * Math.PI));
    s += `<g transform="translate(180 -310) scale(${f2(Math.max(.05, fl))} 1)"><rect x="-70" y="-36" width="140" height="72" rx="8" fill="${closed > .5 ? '#c43b3b' : '#4f9a5a'}" stroke="${OUT}" stroke-width="4"/><text x="0" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="#fff">${closed > .5 ? 'CLOSED' : 'OPEN'}</text></g>`;
  }
  // pedestal + sparkle swing
  if (!o.noSwing) {
    s += `<g transform="translate(70 -250)"><path d="M-50 0 L-36 -60 L36 -60 L50 0Z" fill="#ffe066" stroke="${OUT}" stroke-width="4"/>`;
    s += sparkleSwing(0, -60, 1, t, sp, o.swingBroken);
    s += `</g>`;
  }
  return place(o, s);
}
function sparkleSwing(x, y, sc, t, spin = 0, broken = 0) {
  const k = Math.cos(spin);
  let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
  s += `<g transform="scale(${f2(Math.max(.15, Math.abs(k)))} 1)">`;
  s += `<path d="M-60 0 L-60 -180 Q0 -240 60 -180 L60 0" fill="none" stroke="#f2c23a" stroke-width="10"/>`;
  s += `<path d="M-60 0 L-60 -180 Q0 -240 60 -180 L60 0" fill="none" stroke="#fff6c0" stroke-width="3" stroke-dasharray="6 14"/>`;
  s += `<path d="M-30 -196 V-60 M30 -196 V-60" stroke="#f2c23a" stroke-width="4"/>`;
  s += `<rect x="-44" y="-66" width="88" height="14" rx="6" fill="${broken ? '#9a9a90' : '#ff8ac0'}" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `</g>`;
  for (let i = 0; i < 6; i++) { const a = t * 1.7 + i * 1.05, rr = 90 + Math.sin(t * 2 + i) * 14; const px = Math.cos(a) * rr, py = -110 + Math.sin(a) * rr * .7; const sz = 5 + 4 * (.5 + .5 * Math.sin(t * 5 + i * 2)); s += `<path transform="translate(${f1(px)} ${f1(py)})" d="M0 ${-sz * 2} L${sz * .5} ${-sz * .5} L${sz * 2} 0 L${sz * .5} ${sz * .5} L0 ${sz * 2} L${-sz * .5} ${sz * .5} L${-sz * 2} 0 L${-sz * .5} ${-sz * .5}Z" fill="#fff6c0" opacity=".9"/>`; }
  return s + `</g>`;
}

// ───────── SET: OLD OAK ROOTS ─────────
SETS.oakBack = (o = {}) => {
  const ev = o.evening ? 1 : 0;
  const sky = ev ? [[0, '#f5a35a'], [.5, '#f8c77a'], [1, '#fbe3b0']] : [[0, '#9fd3ec'], [.6, '#d9eee6'], [1, '#f8e8c0']];
  let s = `<defs>${skyGrad('skyOak' + ev, sky)}</defs><rect x="-600" y="-400" width="3200" height="1600" fill="url(#skyOak${ev})"/>`;
  if (ev) s += `<circle cx="1640" cy="560" r="220" fill="url(#sunG2)"/><defs><radialGradient id="sunG2"><stop offset="0" stop-color="#fff2c0"/><stop offset=".25" stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient></defs><circle cx="1640" cy="560" r="70" fill="#fff0c8"/>`;
  s += hill('M-600 720 C-100 600 400 640 960 660 C1500 620 2000 580 2600 660 L2600 1400 L-600 1400Z', ev ? '#b9b77a' : '#a8cf9c');
  [[-380, 720, .9], [-200, 700, .7], [2120, 700, .8], [2320, 720, .9]].forEach(([x, y, k], i) => s += blobTree(x, y, k, ev ? ['#8a9a5a', '#a0ad6a', '#b9c07a'] : ['#6fa45a', '#86b86c', '#a3cd86'], '#7a5f44', i + 9));
  s += hill('M-600 800 C0 720 600 760 960 770 C1400 750 2000 720 2600 780 L2600 1400 L-600 1400Z', ev ? '#a6a85e' : '#8dbb6f');
  return s;
};
SETS.oakTree = (o = {}) => {
  const ev = o.evening ? 1 : 0;
  const cols = ev ? ['#6a7a3a', '#86934a', '#a8a85a'] : ['#4f8a3e', '#66a24c', '#86bf64'];
  let s = oakTrunk(960, 900, 1, ev ? { bark: '#7d5232', dark: '#583820', light: '#a8744a' } : {});
  s += oakCanopy(960, 900, 1, cols, 3);
  // lower branch where Sammy perches
  s += `<path d="M1160 600 C1280 590 1420 560 1600 548 L1604 574 C1430 590 1290 620 1160 640Z" fill="#6a4a2e" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M1460 566 q24 -38 66 -34 q-16 30 -66 34z M1540 556 q30 -10 50 6 q-26 12 -50 -6z" fill="#5d9a44" stroke="${OUT}" stroke-width="3"/>`;
  // side branch (upper right)
  s += `<path d="M1180 -10 C1300 0 1480 40 1640 30 L1640 56 C1480 70 1300 40 1170 40Z" fill="#6a4a2e" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M1500 40 q30 -40 70 -30 q-20 30 -70 30z" fill="#5d9a44" stroke="${OUT}" stroke-width="3"/>`;
  // ground
  s += `<path d="M-600 880 C0 860 800 870 960 880 C1300 870 2000 860 2600 880 L2600 1400 L-600 1400Z" fill="${ev ? '#8f9a50' : '#7fb35a'}" stroke="${OUT}" stroke-width="4"/>`;
  for (let i = 0; i < 20; i++) s += tuft(-500 + i * 160 + (i % 3) * 20, 900 + (i % 4) * 40, 1.2, ev ? '#7a8a40' : '#5f9a3c');
  [[220, 930, '#f4f0ff'], [380, 980, '#ffd36a'], [1560, 950, '#f07c9c'], [1720, 1000, '#8fb7ff'], [640, 1010, '#ffffff']].forEach(([x, y, c]) => s += flowerS(x, y, 1.2, c));
  // mushrooms
  s += `<g transform="translate(1420 900)"><path d="M-8 0 V-26 H8 V0Z" fill="#f4ead8" stroke="${OUT}" stroke-width="3"/><path d="M-30 -24 Q0 -60 30 -24Z" fill="#d9553a" stroke="${OUT}" stroke-width="3"/><circle cx="-10" cy="-36" r="4" fill="#fff"/><circle cx="10" cy="-32" r="3" fill="#fff"/></g>`;
  return s;
};
// hanging lanterns + dappled light (live)
SETS.oakLive = (t, o = {}) => {
  let s = '';
  [[560, 120, 180], [1360, 110, 160], [1780, 80, 140]].forEach(([x, y, len], i) => {
    const sw = Math.sin(t * 1.2 + i) * 4;
    s += `<g transform="translate(${x} ${y}) rotate(${f2(sw)})"><path d="M0 -200 V${len - 200}" stroke="#4a3420" stroke-width="3"/><g transform="translate(0 ${len - 200})"><circle r="60" fill="url(#gGlow)" opacity="${o.evening ? .9 : .45}"/><path d="M-16 -18 H16 L20 14 Q0 26 -20 14Z" fill="#ffe08a" stroke="${OUT}" stroke-width="3"/><path d="M-12 -18 L-6 -28 H6 L12 -18" fill="#7a5434" stroke="${OUT}" stroke-width="3"/></g></g>`;
  });
  if (o.rays) for (let i = 0; i < 5; i++) { const x = 500 + i * 230 + Math.sin(t * .3 + i) * 20; s += `<path d="M${f1(x)} -100 L${f1(x + 120)} -100 L${f1(x + 420)} 1100 L${f1(x + 160)} 1100Z" fill="#fff4c8" opacity="${f2((.08 + .05 * Math.sin(t * .7 + i * 1.7)) * o.rays)}"/>`; }
  return s;
};

// ───────── SET: SEED LAB ─────────
SETS.labBack = () => {
  let s = `<defs>${skyGrad('labWall', [[0, '#c9955e'], [1, '#e7c08a']])}<radialGradient id="labLight" cx=".35" cy=".1" r=".9"><stop offset="0" stop-color="#fff6d8" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect x="-400" y="-300" width="2800" height="1700" fill="url(#labWall)"/>`;
  // wood grain rings on the wall
  for (let i = 0; i < 14; i++) s += `<path d="M-400 ${60 + i * 60} C200 ${30 + i * 62} 900 ${90 + i * 58} 2400 ${50 + i * 60}" stroke="#b07a44" stroke-width="3" fill="none" opacity=".35"/>`;
  // root arches framing
  s += `<path d="M-400 -300 L-400 1400 L-120 1400 C-160 900 -120 400 120 120 C300 -60 700 -140 960 -140 C1220 -140 1620 -60 1800 120 C2040 400 2080 900 2040 1400 L2400 1400 L2400 -300Z" fill="#6a4426" stroke="${OUT}" stroke-width="6"/>`;
  s += `<path d="M-60 1400 C-100 900 -40 420 180 170" stroke="#8a5a34" stroke-width="18" fill="none"/><path d="M1980 1400 C2020 900 1960 420 1740 170" stroke="#8a5a34" stroke-width="18" fill="none"/>`;
  // round window with light
  s += `<circle cx="560" cy="210" r="110" fill="#bfe6f2" stroke="${OUT}" stroke-width="7"/><path d="M450 210 H670 M560 100 V320" stroke="#7a5434" stroke-width="8"/><circle cx="560" cy="210" r="110" fill="none" stroke="#9a6a3a" stroke-width="16"/>`;
  s += `<rect x="-400" y="-300" width="2800" height="1700" fill="url(#labLight)"/>`;
  // shelves with jars
  const jar = (x, y, h, fillC, kind) => { let j = `<g transform="translate(${x} ${y})"><rect x="-22" y="${-h}" width="44" height="${h}" rx="8" fill="#e8f6f8" fill-opacity=".55" stroke="${OUT}" stroke-width="3"/>`; j += `<rect x="-20" y="${-h * .62}" width="40" height="${h * .62 - 2}" rx="6" fill="${fillC}"/>`; if (kind === 'dots') for (let i = 0; i < 6; i++) j += `<circle cx="${-12 + (i % 3) * 12}" cy="${-8 - Math.floor(i / 3) * 12}" r="4" fill="#fff" opacity=".45"/>`; j += `<rect x="-24" y="${-h - 10}" width="48" height="12" rx="3" fill="#b0643a" stroke="${OUT}" stroke-width="3"/><rect x="-16" y="${-h * .5}" width="32" height="16" rx="2" fill="#fbf1d6" stroke="#9a7440" stroke-width="1.5"/><path d="M${-16} -${h * .5 - 8} h32" stroke="none"/><path d="M-12 ${-h - 4} l8 -2" stroke="#fff" stroke-width="2"/></g>`; return j; };
  const shelf = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="16" rx="4" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/><path d="M${x + 20} ${y + 16} l14 26 M${x + w - 20} ${y + 16} l-14 26" stroke="#7a5434" stroke-width="8"/>`;
  s += shelf(140, 470, 420) + jar(190, 468, 74, '#c8904a', 'dots') + jar(260, 468, 90, '#7a9a3a', 'dots') + jar(330, 468, 66, '#e8c86a', 'dots') + jar(400, 468, 84, '#9a5a3a', 'dots') + jar(480, 468, 72, '#d9a0c0', 'dots');
  s += shelf(140, 640, 420) + jar(200, 638, 80, '#b0643a', 'dots') + jar(280, 638, 62, '#f2c23a', 'dots') + jar(360, 638, 92, '#6a8a3a', 'dots') + jar(450, 638, 70, '#c89a6a', 'dots');
  // acorns on shelf
  [[1510, 470], [1560, 476], [1610, 470]].forEach(([x, y]) => s += acorn(x, y, .7));
  s += shelf(1440, 480, 260);
  // potted seedlings
  s += `<g transform="translate(1660 470)"><path d="M-30 0 L-24 -46 L24 -46 L30 0Z" fill="#c8643a" stroke="${OUT}" stroke-width="3"/><path d="M0 -46 V-90" stroke="#5f9a3c" stroke-width="4"/><path d="M0 -76 q-24 -10 -26 -26 q20 2 26 26z M0 -84 q22 -12 26 -28 q-22 4 -26 28z" fill="#7ab85a" stroke="${OUT}" stroke-width="2.5"/></g>`;
  return s;
};
function acorn(x, y, s = 1, open = 0) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path d="M-34 -40 C-34 10 -14 40 0 48 C14 40 34 10 34 -40Z" fill="#c98a3a" stroke="${OUT}" stroke-width="4"/><path d="M-20 -30 C-20 0 -8 22 0 30" stroke="#e8b46a" stroke-width="6" fill="none" opacity=".6"/><g transform="translate(0 -40) rotate(${f2(-open * 40)} -40 0) translate(0 ${f2(-open * 30)})"><path d="M-42 4 C-44 -30 44 -30 42 4 Z" fill="#8a5a2e" stroke="${OUT}" stroke-width="4"/>${[-26, -10, 6, 22].map(x2 => `<path d="M${x2} -2 l8 -12" stroke="#6a4224" stroke-width="3"/>`).join('')}<path d="M0 -20 q4 -16 12 -18" stroke="${OUT}" stroke-width="5" fill="none"/></g></g>`;
}
SETS.labBench = () => {
  let s = `<rect x="160" y="760" width="1600" height="40" rx="10" fill="#b0743e" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M200 800 H1720 L1700 1100 H220Z" fill="#8a5a30" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${260 + i * 260} 820 V1080" stroke="#6a4224" stroke-width="5"/>`;
  s += `<path d="M180 770 H1740" stroke="#d9a060" stroke-width="5" opacity=".7"/>`;
  return s;
};
// brass bell (live: rings)
function brassBell(x, y, ring = 0, s = 1) {
  const a = Math.sin(ring * 30) * 18 * Math.exp(-ring * 2.5) * (ring > 0 ? 1 : 0);
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-8" width="68" height="10" rx="4" fill="#7a4a2a" stroke="${OUT}" stroke-width="3"/><g transform="translate(0 -12) rotate(${f2(a)} 0 -60)"><path d="M-30 0 C-30 -40 -22 -62 0 -64 C22 -62 30 -40 30 0Z" fill="#e0b040" stroke="${OUT}" stroke-width="3.5"/><path d="M-16 -10 C-16 -36 -10 -52 0 -54" stroke="#fff2b0" stroke-width="5" fill="none" opacity=".7"/><circle cx="0" cy="-70" r="6" fill="#c9961e" stroke="${OUT}" stroke-width="3"/></g></g>`;
}
function chalkboard(x, y, w, h, inner = '', flip = 0) {
  const k = Math.cos(flip * Math.PI);
  return `<g transform="translate(${x} ${y})"><path d="M${-w / 2 + 30} ${h / 2} L${-w / 2 + 10} ${h / 2 + 170} M${w / 2 - 30} ${h / 2} L${w / 2 - 10} ${h / 2 + 170}" stroke="#7a4a2a" stroke-width="14"/><g transform="scale(1 ${f2(Math.max(.03, Math.abs(k)))})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="#9a6a3a" stroke="${OUT}" stroke-width="5"/><rect x="${-w / 2 + 18}" y="${-h / 2 + 18}" width="${w - 36}" height="${h - 36}" rx="4" fill="${flip > .5 ? '#2f4a3a' : '#2f4a3a'}"/><rect x="${-w / 2 + 18}" y="${-h / 2 + 18}" width="${w - 36}" height="${h - 36}" rx="4" fill="url(#chalkDust)" opacity=".5"/>${inner}</g></g>`;
}

// ───────── SET: LIBRARY (Little Oak Library) ─────────
SETS.libBack = () => {
  let s = `<defs>${skyGrad('libWall', [[0, '#5a3a2a'], [1, '#8a5a3a']])}<radialGradient id="libGlow" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffd890" stop-opacity=".55"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect x="-400" y="-300" width="2800" height="1700" fill="url(#libWall)"/>`;
  const r = R(21);
  // curved tiers of bookshelves (spiral impression)
  for (let tier = 0; tier < 6; tier++) {
    const y = 1000 - tier * 190, curve = 60 + tier * 8, sc = 1 - tier * .08;
    s += `<path d="M-300 ${y} Q960 ${y + curve} 2220 ${y}" stroke="#4a2e1e" stroke-width="${f1(24 * sc)}" fill="none"/>`;
    for (let x = -280; x < 2200; x += 26 * sc + r() * 10 * sc) {
      const u = (x + 300) / 2520, yy = y + curve * 4 * u * (1 - u) * .5 * 2 - 12;
      const bh = (70 + r() * 50) * sc, bw = (16 + r() * 12) * sc;
      const c = ['#a83a3a', '#2f6b8f', '#3f7a4a', '#c9961e', '#6b4bc5', '#d9773a', '#8a5a3a', '#1f5a5a'][Math.floor(r() * 8)];
      s += `<rect x="${f1(x)}" y="${f1(yy - bh)}" width="${f1(bw)}" height="${f1(bh)}" rx="2" fill="${c}" stroke="#2a1a10" stroke-width="2"/><path d="M${f1(x + 3)} ${f1(yy - bh * .8)} h${f1(bw - 6)} M${f1(x + 3)} ${f1(yy - bh * .25)} h${f1(bw - 6)}" stroke="#f2d48a" stroke-width="2" opacity=".7"/>`;
    }
  }
  s += `<rect x="-400" y="-300" width="2800" height="1700" fill="url(#libGlow)"/>`;
  // tall arched window at back
  s += `<path d="M860 520 V160 Q960 40 1060 160 V520Z" fill="#cfe9f2" stroke="${OUT}" stroke-width="7"/><path d="M960 80 V520 M860 300 H1060" stroke="#4a2e1e" stroke-width="7"/>`;
  return s;
};
SETS.libDesk = () => {
  let s = `<path d="M420 840 H1500 L1540 880 H380Z" fill="#7a4a2a" stroke="${OUT}" stroke-width="5"/><path d="M400 880 H1520 V1100 H400Z" fill="#5a3420" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M440 860 H1480" stroke="#a87048" stroke-width="5" opacity=".6"/>`;
  // book stacks + globe + ink
  [[520, 840, ['#a83a3a', '#2f6b8f', '#c9961e']], [1380, 840, ['#3f7a4a', '#6b4bc5']]].forEach(([x, y, cs]) => cs.forEach((c, i) => s += `<rect x="${x - 70 + i * 4}" y="${y - 26 - i * 26}" width="140" height="26" rx="4" fill="${c}" stroke="${OUT}" stroke-width="3"/>`));
  s += `<g transform="translate(1250 840)"><path d="M-20 0 h40 l-8 -16 h-24z" fill="#c9961e" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-60" r="44" fill="#6fb0d0" stroke="${OUT}" stroke-width="4"/><path d="M-30 -80 q20 -10 30 8 q10 16 30 6 M-36 -50 q16 6 24 -4" stroke="#7ab85a" stroke-width="10" fill="none"/><path d="M-50 -60 a50 50 0 0 0 100 0" stroke="#c9961e" stroke-width="4" fill="none"/></g>`;
  return s;
};

// ───────── SET: TURNIP'S TRADING POST (interior) ─────────
SETS.shopBack = () => {
  let s = `<defs>${skyGrad('shopWall', [[0, '#e9c98f'], [1, '#f6e2b8']])}</defs><rect x="-400" y="-300" width="2800" height="1700" fill="url(#shopWall)"/>`;
  for (let i = 0; i < 30; i++) s += `<path d="M${-400 + i * 100} -300 V1400" stroke="#d9b070" stroke-width="4" opacity=".5"/>`;
  s += windowBox(1500, 300, 300, 240, '#cdeaf2');
  const shelf = (y) => `<rect x="120" y="${y}" width="900" height="18" rx="4" fill="#9a6a3a" stroke="${OUT}" stroke-width="4"/>`;
  s += shelf(330) + shelf(560);
  const r = R(5);
  for (let i = 0; i < 9; i++) { const x = 170 + i * 98; const c = ['#e85a3a', '#f2c23a', '#7ab85a', '#b86cb8', '#d9773a'][i % 5]; s += `<rect x="${x - 30}" y="250" width="60" height="80" rx="10" fill="#e8f6f8" fill-opacity=".6" stroke="${OUT}" stroke-width="3"/><rect x="${x - 27}" y="286" width="54" height="42" rx="6" fill="${c}"/><rect x="${x - 32}" y="240" width="64" height="12" rx="3" fill="#b0643a" stroke="${OUT}" stroke-width="3"/>`; }
  for (let i = 0; i < 7; i++) { const x = 200 + i * 120; s += `<path d="M${x - 40} 560 Q${x} 470 ${x + 40} 560Z" fill="${['#c8904a', '#e8c86a', '#9a5a3a'][i % 3]}" stroke="${OUT}" stroke-width="3"/>`; for (let k = 0; k < 4; k++) s += `<circle cx="${x - 18 + k * 12}" cy="${535 - (k % 2) * 8}" r="${4 + r() * 2}" fill="#fff" opacity=".4"/>`; }
  // seed cakes in a glass case on the counter (drawn on counter)
  s += sign(1500, 120, 360, 64, 'SEED CAKES · 1 COIN', { size: 28, bg: '#fff6dc' });
  return s;
};
SETS.shopCounter = () => {
  let s = `<path d="M300 760 H1760 V1100 H300Z" fill="#9a5a34" stroke="${OUT}" stroke-width="6"/><rect x="280" y="730" width="1500" height="40" rx="8" fill="#c98f5a" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${340 + i * 240}" y="800" width="200" height="250" rx="10" fill="none" stroke="#7a4424" stroke-width="5"/>`;
  // seed cake case
  s += `<g transform="translate(1440 730)"><rect x="-130" y="-120" width="260" height="120" rx="10" fill="#e8f6f8" fill-opacity=".5" stroke="${OUT}" stroke-width="4"/>${[-80, 0, 80].map(x => `<g transform="translate(${x} -30)"><ellipse rx="34" ry="14" fill="#d9a060" stroke="${OUT}" stroke-width="3"/><path d="M-34 0 V-20 Q0 -36 34 -20 V0" fill="#e8b878" stroke="${OUT}" stroke-width="3"/>${[-16, -4, 10, 20].map(k => `<circle cx="${k}" cy="${-22 + Math.abs(k) * .2}" r="3" fill="#7a4a2a"/>`).join('')}</g>`).join('')}</g>`;
  return s;
};
function honestScale(x, y, tilt = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0 H40 L30 -16 H-30Z" fill="#c9961e" stroke="${OUT}" stroke-width="4"/><rect x="-6" y="-170" width="12" height="156" fill="#d9a62a" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-176" r="12" fill="#f2c23a" stroke="${OUT}" stroke-width="3"/><g transform="translate(0 -170) rotate(${f2(tilt)})"><rect x="-120" y="-5" width="240" height="10" rx="4" fill="#d9a62a" stroke="${OUT}" stroke-width="3"/>${[-110, 110].map(px => `<g transform="translate(${px} 0) rotate(${f2(-tilt)})"><path d="M0 0 L-36 70 M0 0 L36 70" stroke="#8a6a2a" stroke-width="2.5"/><path d="M-46 70 H46 Q40 92 0 92 Q-40 92 -46 70Z" fill="#e8b84a" stroke="${OUT}" stroke-width="3.5"/></g>`).join('')}</g><rect x="-40" y="-50" width="80" height="26" rx="6" fill="#fbf1d6" stroke="${OUT}" stroke-width="2.5"/><text x="0" y="-31" text-anchor="middle" font-family="Fraunces" font-weight="800" font-size="15" fill="#5a3415" letter-spacing="1">HONEST</text></g>`;
}
