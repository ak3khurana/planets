// On-screen learning graphics, typography, particles and icons.
'use strict';
const FX = {};
FX.defs = () => `
<pattern id="chalkDust" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="none"/><circle cx="20" cy="30" r="14" fill="#fff" opacity=".05"/><circle cx="80" cy="70" r="22" fill="#fff" opacity=".04"/><path d="M10 100 q30 -8 60 4" stroke="#fff" stroke-width="6" opacity=".04" fill="none"/></pattern>
<linearGradient id="gParch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7e2"/><stop offset="1" stop-color="#f3e2bb"/></linearGradient>
<linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98048"/><stop offset="1" stop-color="#8a5a30"/></linearGradient>
<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#f2c23a"/><stop offset="1" stop-color="#c88a12"/></linearGradient>
<radialGradient id="gVig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1608" stop-opacity=".45"/></radialGradient>
<radialGradient id="gWarm" cx=".5" cy=".5" r=".72"><stop offset=".45" stop-color="#fff2c8" stop-opacity="0"/><stop offset="1" stop-color="#f6c66e" stop-opacity=".5"/></radialGradient>
<radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity="1"/><stop offset=".35" stop-color="#ffe7a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffc860" stop-opacity="0"/></radialGradient>
<filter id="fShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#2a1608" flood-opacity=".35"/></filter>
`;
const popScale = p => p <= 0 ? 0 : p >= 1 ? 1 : Ease.back(p);
// text helpers
function wrap(text, max) { const w = text.split(' '), out = []; let cur = ''; for (const x of w) { if ((cur + ' ' + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); } if (cur) out.push(cur); return out; }
// o.max: widest the text may be (px); it shrinks to fit
function txt(x, y, s, o = {}) {
  const fam = o.font || 'Fraunces', wt = o.weight || 900, fill = o.fill || '#fff7e6', stroke = o.stroke === undefined ? OUT : o.stroke;
  const size0 = o.size || 48, size = o.max ? fitSize(s, o.max, size0, fam, wt, o.ls, o.italic) : size0;
  const sw = o.sw === undefined ? size * .14 : o.sw * size / size0;
  const anchor = o.anchor || 'middle';
  const attrs = `x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="${wt}" font-size="${size}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.italic ? ' font-style="italic"' : ''}`;
  let out = '';
  if (o.shadow !== false && stroke) out += `<text ${attrs} fill="${OUT}" stroke="${OUT}" stroke-width="${sw}" transform="translate(0 ${f1(size * .07)})" opacity=".55">${esc(s)}</text>`;
  if (stroke) out += `<text ${attrs} fill="${fill}" stroke="${stroke}" stroke-width="${sw}" paint-order="stroke">${esc(s)}</text>`;
  else out += `<text ${attrs} fill="${fill}">${esc(s)}</text>`;
  return out;
}
FX.txt = txt;

// pop-in big headline ("Whose coin is it... REALLY?")
FX.headline = (x, y, lines, p, o = {}) => {
  const k = popScale(p), size = o.size || 92;
  let s = `<g transform="translate(${x} ${y}) scale(${f2(k)}) rotate(${f2((o.rot || -3) * (1 - p * .3))})">`;
  lines.forEach((ln, i) => { s += txt(0, i * size * 1.08, ln, { size, fill: o.fills ? o.fills[i] : (o.fill || '#fff7e6'), sw: size * .16 }); });
  return s + `</g>`;
};

// segment title card (wooden sign drops in on ropes)
FX.segCard = (kicker, title, p, o = {}) => {
  if (p <= 0 || p >= 1) return '';
  const inn = prog(p, 0, .22, Ease.back), out = prog(p, .82, 1, Ease.in);
  const y = lerp(-260, 470, inn) + lerp(0, -760, out);
  const sw = Math.sin(p * 18) * 3 * (1 - inn * .7);
  const w = Math.max(700, title.length * 38 + 160);
  let s = `<g transform="translate(960 ${f1(y)}) rotate(${f2(sw)})">`;
  s += `<path d="M${-w / 2 + 60} -400 V-80 M${w / 2 - 60} -400 V-80" stroke="#8a6a3a" stroke-width="6"/>`;
  s += `<rect x="${-w / 2}" y="-95" width="${w}" height="190" rx="26" fill="url(#gWood)" stroke="${OUT}" stroke-width="7" filter="url(#fShadow)"/>`;
  s += `<rect x="${-w / 2 + 16}" y="-79" width="${w - 32}" height="158" rx="18" fill="none" stroke="#e8b878" stroke-width="3" opacity=".7"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${-w / 2 + 30} ${-50 + i * 32} Q0 ${-56 + i * 34} ${w / 2 - 30} ${-48 + i * 32}" stroke="#7a4a24" stroke-width="2" fill="none" opacity=".35"/>`;
  s += `<path transform="translate(${-w / 2 + 6} -96) rotate(-24)" d="M0 0 C18 -30 54 -30 64 0 C54 26 18 26 0 0Z" fill="#7ab85a" stroke="${OUT}" stroke-width="4"/><path transform="translate(${w / 2 - 6} -96) rotate(204)" d="M0 0 C18 -30 54 -30 64 0 C54 26 18 26 0 0Z" fill="#9ad06a" stroke="${OUT}" stroke-width="4"/>`;
  s += txt(0, -28, kicker.toUpperCase(), { size: 34, font: 'Nunito', fill: '#ffe9a0', ls: 4, sw: 6 });
  s += txt(0, 46, title, { size: 64, fill: '#fff7e6', sw: 10 });
  return s + `</g>`;
};

// parchment card
FX.parch = (x, y, w, h, inner, p, o = {}) => {
  if (p <= 0) return '';
  const k = popScale(Math.min(1, p));
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)}) rotate(${o.rot || 0})" opacity="${f2(o.op === undefined ? 1 : o.op)}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="url(#gParch)" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/><rect x="${-w / 2 + 12}" y="${-h / 2 + 12}" width="${w - 24}" height="${h - 24}" rx="14" fill="none" stroke="#d9b878" stroke-width="3"/>${inner}</g>`;
};

// vocabulary card: icon + WORD + definition
FX.vocab = (x, y, word, def, icon, p, o = {}) => {
  const w = o.w || 620, lines = wrap(def, o.wrap || 30), h = 186 + lines.length * 40;
  let inner = `<circle cx="${-w / 2 + 92}" cy="${-h / 2 + 92}" r="62" fill="${o.iconBg || '#fff0c8'}" stroke="${OUT}" stroke-width="5"/>`;
  inner += `<g transform="translate(${-w / 2 + 92} ${-h / 2 + 92})">${icon}</g>`;
  inner += txt(-w / 2 + 178, -h / 2 + 76, o.kicker || 'NEW WORD', { size: 24, font: 'Nunito', anchor: 'start', fill: '#2a86b8', stroke: false, ls: 3 });
  inner += txt(-w / 2 + 176, -h / 2 + 128, word, { size: 60, anchor: 'start', fill: o.wordCol || '#6b3f12', stroke: false });
  lines.forEach((ln, i) => inner += txt(-w / 2 + 44, -h / 2 + 192 + i * 40, ln, { size: 33, font: 'Nunito', weight: 800, anchor: 'start', fill: '#3b2719', stroke: false }));
  return FX.parch(x, y, w, h, inner, p, o);
};

// "THINK!" viewer-response prompt with an acorn countdown
FX.think = (x, y, prompt, p, frac, o = {}) => {
  if (p <= 0) return '';
  const k = popScale(Math.min(1, p * 1.6));
  const lines = prompt.split('\n').flatMap(l => wrap(l, 22));
  const w = 560, h = 190 + lines.length * 52;
  let s = `<g transform="translate(${x} ${y}) scale(${f2(k)})">`;
  // cloud bubble
  let cl = ''; const n = 14; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; cl += `<circle cx="${f1(Math.cos(a) * w * .46)}" cy="${f1(Math.sin(a) * h * .44)}" r="${f1(62 + (i % 3) * 10)}"/>`; }
  s += `<g fill="${OUT}" transform="scale(1.02)">${cl}</g><g fill="#fffaf0">${cl}</g><ellipse rx="${w * .47}" ry="${h * .45}" fill="#fffaf0"/>`;
  s += `<circle cx="${o.tail === 'left' ? -w * .48 : w * .5}" cy="${h * .55}" r="20" fill="#fffaf0" stroke="${OUT}" stroke-width="5"/><circle cx="${o.tail === 'left' ? -w * .58 : w * .6}" cy="${h * .7}" r="11" fill="#fffaf0" stroke="${OUT}" stroke-width="4"/>`;
  s += txt(0, -h * .5 + 98, 'THINK!', { size: 58, fill: '#f2a83a', sw: 9 });
  lines.forEach((ln, i) => s += txt(0, -h * .5 + 158 + i * 50, ln, { size: 42, font: 'Nunito', weight: 900, fill: '#3b2719', stroke: false }));
  // countdown acorns
  const n2 = o.count || 3;
  for (let i = 0; i < n2; i++) { const on = frac < (n2 - i) / n2; const ax = (i - (n2 - 1) / 2) * 74, ay = h * .5 - 34; s += `<g transform="translate(${ax} ${ay}) scale(.5)" opacity="${on ? 1 : .25}">${acorn(0, 0, 1, 0)}</g>`; }
  return s + `</g>`;
};

// lower-third source card
FX.source = (lines, p) => {
  if (p <= 0) return '';
  const inn = prog(p, 0, .12, Ease.out5), out = prog(p, .9, 1, Ease.in);
  const w = Math.max(...lines.map(l => l.length)) * 17 + 190;
  const x = lerp(-(w + 120), 0, inn) - out * (w + 120);
  let s = `<g transform="translate(${f1(x)} 0)"><rect x="40" y="878" width="${w}" height="${48 + lines.length * 40}" rx="16" fill="#fff7e2" stroke="${OUT}" stroke-width="5" filter="url(#fShadow)"/>`;
  s += `<rect x="40" y="878" width="132" height="${48 + lines.length * 40}" rx="16" fill="#2f6b8f" stroke="${OUT}" stroke-width="5"/>`;
  s += `<g transform="translate(106 ${900 + lines.length * 14})"><rect x="-26" y="-20" width="52" height="40" rx="4" fill="#fff7e2" stroke="${OUT}" stroke-width="3"/><path d="M0 -20 V20 M-18 -10 h12 M-18 0 h12 M6 -10 h12 M6 0 h12" stroke="${OUT}" stroke-width="2.5"/></g>`;
  s += txt(106, 900 + lines.length * 14 + 46, 'SOURCE', { size: 18, font: 'Nunito', fill: '#fff', stroke: false, ls: 2 });
  lines.forEach((ln, i) => s += txt(196, 918 + i * 40, ln, { size: i === 0 ? 30 : 27, font: 'Nunito', weight: i === 0 ? 900 : 700, anchor: 'start', fill: '#3b2719', stroke: false, italic: i === 1 }));
  return s + `</g>`;
};

// scripture card with word-by-word highlight (karaoke) and reference
// curly quotes: a ' at the start of a word opens (‘), anywhere else it closes or is an apostrophe (’)
const smartQ = s => String(s).replace(/(^|[\s(\[])"/g, '$1\u201C').replace(/"/g, '\u201D').replace(/(^|[\s(\[\u201C])'/g, '$1\u2018').replace(/'/g, '\u2019');
FX.verse = (x, y, w, text, ref, p, hl, o = {}) => {
  if (p <= 0) return '';
  text = smartQ(text);
  const size = o.size || 52, maxc = o.wrap || Math.floor(w / (size * .46));
  const lines = wrap(text, maxc);
  const h = lines.length * size * 1.22 + 150 + (o.kid ? 70 : 0);
  let inner = '';
  const total = text.split(' ').length; let wi = 0;
  lines.forEach((ln, i) => {
    const ws = ln.split(' ');
    let lineSvg = `<text x="0" y="${f1(-h / 2 + 96 + i * size * 1.22)}" text-anchor="middle" font-family="IM Fell English" font-size="${size}">`;
    ws.forEach((wd, j) => { const lit = hl === undefined ? 1 : clamp((hl * total - wi) * 1.5); wi++; lineSvg += `<tspan fill="${lit > .5 ? (o.lit || '#7a3d0a') : (o.dim || '#b89a70')}">${esc(wd)}${j < ws.length - 1 ? ' ' : ''}</tspan>`; });
    inner += lineSvg + `</text>`;
  });
  inner += txt(0, h / 2 - (o.kid ? 108 : 40), '— ' + ref, { size: 34, font: 'Fraunces', weight: 700, fill: '#2a86b8', stroke: false, italic: true });
  if (o.kid) inner += txt(0, h / 2 - 40, o.kid, { size: 30, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false });
  // illuminated corner flourishes
  inner += `<path d="M${-w / 2 + 30} ${-h / 2 + 70} q20 -40 60 -40 M${w / 2 - 30} ${-h / 2 + 70} q-20 -40 -60 -40 M${-w / 2 + 30} ${h / 2 - 70} q20 40 60 40 M${w / 2 - 30} ${h / 2 - 70} q-20 40 -60 40" stroke="#c9961e" stroke-width="4" fill="none"/>`;
  return FX.parch(x, y, w, h, inner, p, o);
};

// virtue spotlight medallion
FX.badge = (x, y, kicker, title, p, t) => {
  if (p <= 0) return '';
  const k = popScale(Math.min(1, p)), spin = (t || 0) * 12;
  // text is sized to the chord of the inner disc it sits in (bold caps ~0.68 em wide)
  const fit = (str, maxW, size, ls = 0) => Math.min(size, maxW / (str.length * (.68 + ls / size)));
  let s = `<g transform="translate(${x} ${y}) scale(${f2(k)})">`;
  s += `<g transform="rotate(${f2(spin)})">` + Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M0 -292 L20 -200 L-20 -200Z" fill="#ffe9a0" opacity=".55"/>`).join('') + `</g>`;
  s += `<circle r="200" fill="url(#gGold)" stroke="${OUT}" stroke-width="7"/><circle r="176" fill="#fff7e2" stroke="#c9961e" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) s += `<path transform="rotate(${i * 30 - 75}) translate(0 -154) rotate(90)" d="M0 0 C6 -10 18 -10 22 0 C18 8 6 8 0 0Z" fill="${i % 2 ? '#7ab85a' : '#5f9a45'}"/>`;
  s += txt(0, -52, kicker, { size: fit(kicker, 270, 24, 2) * .92, font: 'Nunito', fill: '#2a86b8', stroke: false, ls: 2 });
  s += `<g transform="translate(0 6) scale(.62)">${acorn(0, 0, 1)}</g>`;
  if (title.length > 12 && title.includes(' ')) {
    const ws = title.split(' '), h = Math.ceil(ws.length / 2), l1 = ws.slice(0, h).join(' '), l2 = ws.slice(h).join(' ');
    const sz = Math.min(fit(l1, 250, 38), fit(l2, 230, 38));
    s += txt(0, 88, l1, { size: sz, fill: '#6b3f12', stroke: false }) + txt(0, 88 + sz * 1.05, l2, { size: sz, fill: '#6b3f12', stroke: false });
  } else s += txt(0, 104, title, { size: fit(title, 268, 46), fill: '#6b3f12', stroke: false });
  return s + `</g>`;
};

// leafy wipe transition: p in 0..1 (covered fully at .5)
FX.leafWipe = (p, seed = 1) => {
  if (p <= 0 || p >= 1) return '';
  const r = R(seed * 31 + 7); let s = '';
  for (let i = 0; i < 46; i++) {
    const row = i % 6, delay = r() * .18, x0 = -400 - r() * 300, y = -60 + row * 220 + r() * 80;
    const u = clamp((p - delay) / .64);
    const x = lerp(x0, 2400 + r() * 300, u);
    const sc = 2.4 + r() * 1.6, rot = r() * 360 + u * 260;
    const c = ['#5f9a45', '#7ab85a', '#9ad06a', '#e0a040', '#c8642e', '#f2c23a'][Math.floor(r() * 6)];
    s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(sc)})"><path d="M-60 0 C-40 -40 30 -50 70 0 C30 50 -40 40 -60 0Z" fill="${c}" stroke="${OUT}" stroke-width="4"/><path d="M-60 0 H60" stroke="${OUT}" stroke-width="3" opacity=".5"/></g>`;
  }
  return s;
};

// particles
FX.feathers = (t, t0, x, y, n = 6, seed = 1) => {
  const dt = t - t0; if (dt < 0 || dt > 4) return '';
  const r = R(seed * 13 + 5); let s = '';
  for (let i = 0; i < n; i++) {
    const vx = (r() - .5) * 220, vy = -120 - r() * 120, sw = r() * 6;
    const px = x + vx * Math.min(dt, 1) + Math.sin(dt * 3 + sw) * 30 * dt, py = y + vy * Math.min(dt, .6) + Math.max(0, dt - .6) * 70;
    s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(Math.sin(dt * 4 + sw) * 40)})" opacity="${f2(clamp(2 - dt * .55))}"><path d="M0 -14 C8 -6 8 8 0 14 C-6 6 -6 -6 0 -14Z" fill="#9a6a42" stroke="${OUT}" stroke-width="2"/><path d="M0 -14 V16" stroke="${OUT}" stroke-width="1.5"/></g>`;
  }
  return s;
};
FX.dust = (t, t0, x, y, n = 7, seed = 2, col = '#e8dcc4') => {
  const dt = t - t0; if (dt < 0 || dt > 1.6) return '';
  const r = R(seed * 17 + 3); let s = '';
  for (let i = 0; i < n; i++) { const a = Math.PI + r() * Math.PI, sp = 60 + r() * 140; const px = x + Math.cos(a) * sp * Ease.out(Math.min(1, dt)), py = y + Math.sin(a) * sp * .4 * Ease.out(Math.min(1, dt)) - dt * 20; s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(14 + dt * 30 + r() * 10)}" fill="${col}" opacity="${f2(.85 * (1 - dt / 1.6))}" stroke="${OUT}" stroke-width="${f2(2.5 * (1 - dt / 1.6))}"/>`; }
  return s;
};
FX.star = (x, y, sz, op = 1, col = '#fff6c0') => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-sz * 2} L${sz * .45} ${-sz * .45} L${sz * 2} 0 L${sz * .45} ${sz * .45} L0 ${sz * 2} L${-sz * .45} ${sz * .45} L${-sz * 2} 0 L${-sz * .45} ${-sz * .45}Z" fill="${col}" opacity="${f2(op)}"/>`;
FX.sparkles = (t, x, y, rad, n = 6, seed = 1, col) => { let s = ''; const r = R(seed * 7 + 1); for (let i = 0; i < n; i++) { const a = r() * 6.28, d = rad * (.4 + r() * .6), ph = r() * 6.28; const k = Math.max(0, Math.sin(t * 4 + ph)); if (k > .05) s += FX.star(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + 7 * k, k, col); } return s; };
FX.glitter = (t, t0, x, y, w, seed = 3) => {
  const dt = t - t0; if (dt < 0 || dt > 3) return '';
  const r = R(seed); let s = '';
  for (let i = 0; i < 40; i++) { const px = x + (r() - .5) * w + Math.sin(dt * 4 + i) * 10, py = y + r() * 30 + dt * dt * 180 + r() * dt * 120; const c = ['#ff8ac0', '#ffe066', '#7fe0ff', '#fff'][i % 4]; s += `<rect x="${f1(px)}" y="${f1(py)}" width="7" height="7" transform="rotate(${f1(dt * 300 + i * 40)} ${f1(px)} ${f1(py)})" fill="${c}" opacity="${f2(clamp(1.6 - dt * .55))}"/>`; }
  return s;
};
FX.notes = (t, t0, x, y, n = 5, dur = 6) => {
  const dt = t - t0; if (dt < 0 || dt > dur + 2) return '';
  let s = '';
  for (let i = 0; i < n * 3; i++) {
    const born = i * dur / (n * 3), a = dt - born; if (a < 0 || a > 2.4) continue;
    const px = x + a * 70 + Math.sin(a * 3 + i) * 24, py = y - a * 90;
    const op = clamp(a * 3) * clamp((2.4 - a) * 1.5);
    s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(Math.sin(a * 2 + i) * 14)})" opacity="${f2(op)}"><ellipse cx="0" cy="0" rx="11" ry="8" fill="#f2c23a" stroke="${OUT}" stroke-width="3" transform="rotate(-20)"/><path d="M9 -2 V-36 ${i % 2 ? 'q12 4 14 16' : 'L26 -32 V-6'}" stroke="${OUT}" stroke-width="4" fill="none"/></g>`;
  }
  return s;
};
FX.vignette = (o = .8) => `<rect width="1920" height="1080" fill="url(#gVig)" opacity="${o}"/>`;
FX.letterbox = (p) => p <= 0 ? '' : `<rect width="1920" height="${f1(110 * p)}" fill="#120a04"/><rect y="${f1(1080 - 110 * p)}" width="1920" height="${f1(110 * p)}" fill="#120a04"/>`;

// ───────── icons (drawn ~100px, centered) ─────────
const ICON = {};
ICON.crown = (s = 1) => `<g transform="scale(${s})"><path d="M-44 24 L-50 -24 L-24 0 L0 -36 L24 0 L50 -24 L44 24Z" fill="url(#gGold)" stroke="${OUT}" stroke-width="5"/><rect x="-46" y="20" width="92" height="16" rx="4" fill="#e0a82a" stroke="${OUT}" stroke-width="4"/><circle cx="0" cy="-2" r="7" fill="#e85a3a" stroke="${OUT}" stroke-width="2.5"/><circle cx="-50" cy="-26" r="6" fill="#4f9ad0" stroke="${OUT}" stroke-width="2.5"/><circle cx="50" cy="-26" r="6" fill="#4f9ad0" stroke="${OUT}" stroke-width="2.5"/></g>`;
ICON.gloves = (s = 1) => `<g transform="scale(${s})">${[-1, 1].map(k => `<g transform="translate(${k * 20} 0) rotate(${k * 12}) scale(${k} 1)"><path d="M-18 34 L-20 -6 L-28 -24 Q-30 -32 -22 -32 L-14 -16 L-14 -36 Q-12 -44 -6 -42 L-4 -22 L-2 -42 Q2 -48 8 -42 L8 -20 L12 -36 Q18 -40 20 -32 L18 0 L16 34Z" fill="${k < 0 ? '#7ab85a' : '#9ad06a'}" stroke="${OUT}" stroke-width="4"/><rect x="-22" y="22" width="42" height="14" rx="4" fill="#f2c23a" stroke="${OUT}" stroke-width="3"/></g>`).join('')}</g>`;
ICON.give = (s = 1) => `<g transform="scale(${s})"><path d="M-56 30 Q-40 8 -10 12 L18 14 Q28 16 26 24 Q24 30 14 30 L-6 30" fill="#f6d4b0" stroke="${OUT}" stroke-width="4"/><path d="M56 -6 Q40 -26 12 -22 L-14 -20 Q-24 -18 -22 -10 Q-20 -4 -10 -4 L8 -4" fill="#e8b890" stroke="${OUT}" stroke-width="4"/>${pouch(0, -32, .9)}</g>`;
ICON.house = (s = 1) => `<g transform="scale(${s})"><path d="M-40 40 V-6 L0 -40 L40 -6 V40Z" fill="#f6e2b8" stroke="${OUT}" stroke-width="5"/><path d="M-52 2 L0 -48 L52 2" fill="none" stroke="#a85a3a" stroke-width="10"/><path d="M-12 40 V12 H12 V40" fill="#7a4a2a" stroke="${OUT}" stroke-width="4"/></g>`;
ICON.scroll = (s = 1) => `<g transform="scale(${s})"><rect x="-34" y="-36" width="68" height="72" rx="6" fill="#fff7e2" stroke="${OUT}" stroke-width="5"/><path d="M-22 -18 h44 M-22 -4 h44 M-22 10 h30" stroke="#9a7440" stroke-width="4"/><path d="M-40 -40 h80 M-40 40 h80" stroke="#c9961e" stroke-width="10"/><circle cx="20" cy="22" r="10" fill="#c43b3b" stroke="${OUT}" stroke-width="3"/></g>`;
ICON.mug = (s = 1) => `<g transform="scale(${s})"><path d="M-28 -30 H28 V24 Q28 36 16 36 H-16 Q-28 36 -28 24Z" fill="#f4f4f0" stroke="${OUT}" stroke-width="5"/><path d="M28 -16 Q50 -16 50 4 Q50 22 28 20" fill="none" stroke="${OUT}" stroke-width="6"/><path d="M-28 -12 H28" stroke="#2a86b8" stroke-width="8"/><path d="M-10 -42 q6 -8 0 -16 M6 -42 q6 -8 0 -16" stroke="#9a9a9a" stroke-width="4" fill="none"/></g>`;
ICON.phone = (s = 1) => `<g transform="scale(${s})"><rect x="-24" y="-42" width="48" height="84" rx="10" fill="#3a3f4a" stroke="${OUT}" stroke-width="4"/><rect x="-18" y="-32" width="36" height="58" rx="3" fill="#bfe6f2"/><circle cx="0" cy="34" r="4" fill="#9aa"/></g>`;
ICON.calendar = (s = 1) => `<g transform="scale(${s})"><rect x="-38" y="-32" width="76" height="70" rx="8" fill="#fff" stroke="${OUT}" stroke-width="5"/><rect x="-38" y="-32" width="76" height="22" rx="8" fill="#e85a3a" stroke="${OUT}" stroke-width="5"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${-28 + c * 15}" y="${-2 + r * 13}" width="10" height="8" fill="#9a8f80"/>`).join('')).join('')}<path d="M-20 -40 V-24 M20 -40 V-24" stroke="${OUT}" stroke-width="6"/></g>`;
ICON.bank = (s = 1) => `<g transform="scale(${s})"><path d="M-46 -14 L0 -42 L46 -14Z" fill="#f2c23a" stroke="${OUT}" stroke-width="5"/>${[-30, -10, 10, 30].map(x => `<rect x="${x - 6}" y="-12" width="12" height="40" fill="#fff2c0" stroke="${OUT}" stroke-width="3"/>`).join('')}<rect x="-50" y="28" width="100" height="12" rx="3" fill="#e0a82a" stroke="${OUT}" stroke-width="4"/></g>`;
ICON.clock = (s = 1) => `<g transform="scale(${s})"><circle r="40" fill="#fff" stroke="${OUT}" stroke-width="5"/><path d="M0 -26 V0 L18 12" stroke="${OUT}" stroke-width="6" fill="none"/></g>`;
ICON.car = (s = 1) => `<g transform="scale(${s})"><path d="M-50 14 V-4 L-30 -10 L-16 -30 H18 L34 -10 L50 -4 V14Z" fill="#4f9ad0" stroke="${OUT}" stroke-width="5"/><circle cx="-26" cy="16" r="12" fill="#3a3f4a" stroke="${OUT}" stroke-width="4"/><circle cx="28" cy="16" r="12" fill="#3a3f4a" stroke="${OUT}" stroke-width="4"/><path d="M-12 -26 H14 L24 -10 H-22Z" fill="#bfe6f2"/></g>`;
ICON.paycheck = (s = 1) => `<g transform="scale(${s})"><rect x="-50" y="-28" width="100" height="56" rx="6" fill="#e9f6e0" stroke="${OUT}" stroke-width="5"/><path d="M-36 -8 h40 M-36 8 h24" stroke="#5f9a45" stroke-width="5"/>${coin(28, 4, 13)}</g>`;
ICON.piggy = (s = 1) => `<g transform="scale(${s})"><ellipse cx="0" cy="4" rx="44" ry="32" fill="#f6a6c8" stroke="${OUT}" stroke-width="5"/><ellipse cx="42" cy="2" rx="10" ry="12" fill="#f08ab0" stroke="${OUT}" stroke-width="4"/><path d="M-14 -24 L-6 -36 L4 -26" fill="#f6a6c8" stroke="${OUT}" stroke-width="4"/><rect x="-14" y="-30" width="22" height="5" rx="2" fill="${OUT}"/><circle cx="18" cy="-6" r="4" fill="${OUT}"/><path d="M-26 32 v10 M20 32 v10" stroke="${OUT}" stroke-width="8"/></g>`;
ICON.shelf = (s = 1) => `<g transform="scale(${s})"><rect x="-44" y="-40" width="88" height="80" fill="#c98f5a" stroke="${OUT}" stroke-width="5"/><path d="M-44 0 H44" stroke="${OUT}" stroke-width="5"/>${['#a83a3a', '#2f6b8f', '#c9961e', '#3f7a4a'].map((c, i) => `<rect x="${-36 + i * 16}" y="-34" width="12" height="32" fill="${c}" stroke="${OUT}" stroke-width="2"/><rect x="${-36 + i * 18}" y="6" width="14" height="30" fill="${c}" stroke="${OUT}" stroke-width="2"/>`).join('')}</g>`;
ICON.door = (s = 1) => `<g transform="scale(${s})"><rect x="-30" y="-46" width="60" height="92" rx="6" fill="#8a5a34" stroke="${OUT}" stroke-width="5"/><rect x="-20" y="-36" width="40" height="34" rx="3" fill="none" stroke="#5a3a20" stroke-width="3"/><circle cx="18" cy="8" r="5" fill="#f2c23a" stroke="${OUT}" stroke-width="2"/></g>`;
ICON.toy = (s = 1) => `<g transform="scale(${s})"><rect x="-34" y="-34" width="68" height="68" rx="8" fill="#e85a3a" stroke="${OUT}" stroke-width="5"/><text y="18" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="48" fill="#fff">A</text></g>`;
ICON.book = (s = 1) => `<g transform="scale(${s})"><rect x="-32" y="-40" width="64" height="80" rx="5" fill="#2f6b8f" stroke="${OUT}" stroke-width="5"/><path d="M-22 -40 V40" stroke="#1f4a6a" stroke-width="5"/><rect x="-12" y="-24" width="36" height="16" rx="2" fill="#f6e2b8"/></g>`;
ICON.whistle = (s = 1) => `<g transform="scale(${s}) rotate(-30)"><rect x="-12" y="-46" width="24" height="92" rx="10" fill="#c8955a" stroke="${OUT}" stroke-width="5"/><circle cy="-16" r="5" fill="${OUT}"/><circle cy="6" r="5" fill="${OUT}"/></g>`;
ICON.sparrow = (s = 1) => `<g transform="scale(${s})"><ellipse cx="0" cy="6" rx="34" ry="28" fill="#b07a4d" stroke="${OUT}" stroke-width="4"/><circle cx="20" cy="-18" r="20" fill="#b07a4d" stroke="${OUT}" stroke-width="4"/><path d="M38 -20 l14 4 l-14 5z" fill="#f2a83a" stroke="${OUT}" stroke-width="2.5"/><circle cx="26" cy="-22" r="4" fill="${OUT}"/><path d="M-32 0 l-20 -6 l2 12z" fill="#6c4224" stroke="${OUT}" stroke-width="3"/><ellipse cx="6" cy="14" rx="18" ry="12" fill="#f3e2c2"/></g>`;
ICON.gift = (s = 1) => `<g transform="scale(${s})"><rect x="-36" y="-14" width="72" height="54" fill="#4f9ad0" stroke="${OUT}" stroke-width="5"/><rect x="-42" y="-30" width="84" height="20" fill="#5fb0e0" stroke="${OUT}" stroke-width="5"/><path d="M0 -30 V40" stroke="#f2c23a" stroke-width="12"/><path d="M0 -30 C-30 -60 -40 -30 0 -30 C40 -30 30 -60 0 -30" fill="none" stroke="#f2c23a" stroke-width="8"/></g>`;
ICON.fist = (s = 1) => `<g transform="scale(${s})"><path d="M-30 40 V0 Q-30 -30 0 -32 Q32 -32 32 -6 V40Z" fill="#e8b890" stroke="${OUT}" stroke-width="5"/>${[-18, -2, 14].map(x => `<path d="M${x} -30 V-6" stroke="${OUT}" stroke-width="3"/>`).join('')}<path d="M-30 6 Q-10 16 10 4" stroke="${OUT}" stroke-width="4" fill="none"/></g>`;
ICON.openHands = (s = 1) => `<g transform="scale(${s})"><path d="M-60 0 Q-50 30 -10 34 L-4 20 Q-30 16 -40 -4Z M60 0 Q50 30 10 34 L4 20 Q30 16 40 -4Z" fill="#e8b890" stroke="${OUT}" stroke-width="5"/></g>`;
ICON.seedcake = (s = 1) => `<g transform="scale(${s})"><ellipse rx="40" ry="16" cy="10" fill="#d9a060" stroke="${OUT}" stroke-width="4"/><path d="M-40 10 V-10 Q0 -32 40 -10 V10" fill="#e8b878" stroke="${OUT}" stroke-width="4"/>${[-20, -6, 8, 22].map(k => `<circle cx="${k}" cy="${-12 + Math.abs(k) * .2}" r="4" fill="#7a4a2a"/>`).join('')}</g>`;
ICON.pebble = (s = 1) => `<g transform="scale(${s})"><path d="M-34 10 C-38 -14 -10 -26 14 -22 C38 -18 44 6 30 18 C14 30 -28 32 -34 10Z" fill="#a6a9a8" stroke="${OUT}" stroke-width="5"/><path d="M-18 -10 q12 -8 26 -4" stroke="#d6d8d6" stroke-width="5" fill="none"/></g>`;

// ───────── grown-ups' reminder: Like · Subscribe · Share (drawn by stage.js when EPISODE.style.cta is set) ─────────
// A cream pill slides down from the top at a calm scene change, the three chips pop in one by one, the thumb
// gives one small wiggle, and the pill slides away. Addressed to grown-ups (made-for-kids content should not push
// children to subscribe). Warm, low-saturation colors; nothing flashes.
FX.cta = (t, t0, dur = 7) => {
  const a = t - t0; if (a < 0 || a > dur) return '';
  const inP = Ease.out(clamp(a / .7)), outP = Ease.in(clamp((a - (dur - .6)) / .6));
  const y = -190 + 190 * inP - 190 * outP;
  const W = 1010, H = 140, x0 = 960 - W / 2;
  let s = `<g transform="translate(0 ${f1(y)})">`;
  s += `<rect x="${x0 + 6}" y="34" width="${W}" height="${H}" rx="${H / 2}" fill="${OUT}" opacity=".22"/>`;
  s += `<rect x="${x0}" y="26" width="${W}" height="${H}" rx="${H / 2}" fill="#fff4dc" stroke="${OUT}" stroke-width="5"/>`;
  s += `<rect x="${x0 + 14}" y="38" width="${W - 28}" height="${H - 24}" rx="${(H - 24) / 2}" fill="none" stroke="#e6cf9e" stroke-width="3"/>`;
  s += txt(960, 70, 'Grown-ups: if Little Oak is blessing your family, please...', { size: 27, font: 'Nunito', weight: 800, fill: '#7a4a1e', stroke: false, max: W - 120 });
  // chips laid out from measured label widths: [icon 52][gap 14][LABEL], separated by dots, centred on 960
  const items = [['LIKE', thumb => thumb, '#e0a43a', .55], ['SUBSCRIBE', null, '#c4553d', .85], ['SHARE', null, '#3f8f86', 1.15]];
  const thumbI = c => `<path d="M-20 -4 h10 v26 h-10z" fill="${c}" stroke="${OUT}" stroke-width="3.5"/><path d="M-8 -4 L2 -20 C5 -27 14 -25 13 -17 L11 -8 H22 C29 -8 31 -1 27 3 C31 6 30 11 26 13 C28 17 25 21 21 22 H-8Z" fill="${c}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const subI = c => `<rect x="-22" y="-16" width="44" height="32" rx="10" fill="${c}" stroke="${OUT}" stroke-width="3.5"/><path d="M-6 -8 L10 0 L-6 8Z" fill="#fff4dc"/>`;
  const shareI = c => `<path d="M-20 14 C-18 -4 -4 -10 6 -10 V-20 L22 -4 L6 12 V2 C-4 2 -14 6 -20 14Z" fill="${c}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const icons = [thumbI, subI, shareI];
  const LS = 38, ICON = 52, GAP = 14, SEP = 64;
  const widths = items.map(([l]) => ICON + GAP + textW(l, LS, 'Fraunces', 900));
  let x = 960 - (widths.reduce((a, b) => a + b, 0) + SEP * (items.length - 1)) / 2;
  const pk = d => popScale(clamp((a - d) / .45));
  const wig = a > 1.7 && a < 2.5 ? Math.sin((a - 1.7) * Math.PI * 2.5) * 12 * (1 - (a - 1.7) / .8) : 0;
  items.forEach(([label, , col, d], i) => {
    const k = pk(d), cx = x + widths[i] / 2;
    if (k > 0) s += `<g transform="translate(${f1(cx)} 126) scale(${f2(k)})"><g transform="translate(${f1(-widths[i] / 2 + ICON / 2)} 0) rotate(${f2(i === 0 ? wig : 0)})">${icons[i](col)}</g>${txt(-widths[i] / 2 + ICON + GAP, 14, label, { size: LS, fill: '#3b2719', stroke: false, anchor: 'start' })}</g>`;
    x += widths[i];
    if (i < items.length - 1) { s += `<circle cx="${f1(x + SEP / 2)}" cy="114" r="5" fill="#c8a46a" opacity="${f2(pk(d + .25))}"/>`; x += SEP; }
  });
  return s + `</g>`;
};
