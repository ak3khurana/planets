// EP001 shot list, part D: Owl's Deep Dive, Steward Challenge, Seed Recap, Memory Verse Song,
// Next Time, the Grown-ups' Moment, and the end card.
'use strict';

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
  if (STYLE_V2) return V2K.arrow(x1, y1, x2, y2, col, w, p);   // style 2: flat shaft and head with a shade half
  if (p <= 0) return '';
  const x = lerp(x1, x2, p), y = lerp(y1, y2, p), a = Math.atan2(y - y1, x - x1);
  const hx = x - Math.cos(a) * 18, hy = y - Math.sin(a) * 18;
  return `<path d="M${f1(x1)} ${f1(y1)} L${f1(hx)} ${f1(hy)}" stroke="${col}" stroke-width="${w}" fill="none"/><path d="M${f1(x)} ${f1(y)} L${f1(hx - Math.sin(a) * 13)} ${f1(hy + Math.cos(a) * 13)} L${f1(hx + Math.sin(a) * 13)} ${f1(hy - Math.cos(a) * 13)}Z" fill="${col}"/>`;
}
const pin = (t, a, b, r = .3) => env(t, a, b, r, r);          // fade in at a, out at b
const pop = (t, a, d = .45) => prog(t, a, a + d, Ease.lin);   // 0..1 ramp for FX.parch and popScale
function tile(x, y, w, h, inner, p, o = {}) { return FX.parch(x, y, w, h, inner, p, o); }
// style 2 helpers: a two-tone pill (no outline) and a flat dot
function pillV2(x, y, w, h, col) { const r = h / 2; return `<path d="${V2K.rr(x, y, w, h, r)}" fill="${col}"/><path d="M${f1(x)} ${f1(y + r)} H${f1(x + w)} a${f1(r)} ${f1(r)} 0 0 1 ${f1(-r)} ${f1(r)} H${f1(x + r)} a${f1(r)} ${f1(r)} 0 0 1 ${f1(-r)} ${f1(-r)}Z" fill="${V2K.dk(col, .16)}"/>`; }
function dotV2(x, y, r, col) { return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}"/>${V2K.lune(x, y, r, r, 315, 135, V2K.dk(col, .16))}`; }
// the big word board of o02/o03: a cream card in the episode's card language (style 1: outlined parchment)
function wordBoard(X) { return STYLE_V2 ? V2K.card(X, 480, 1120, 820) : `<rect x="${X - 560}" y="70" width="1120" height="820" rx="30" fill="#fbf1d6" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/><rect x="${X - 540}" y="90" width="1080" height="780" rx="20" fill="none" stroke="#c9961e" stroke-width="3"/>`; }
const WR_TEAL = STYLE_V2 ? '#38636b' : '#2a86b8';
const econPill = () => STYLE_V2 ? V2K.chip(0, -7, 400, 110, { T: 8, r: 55, face: V2K.PAL.honeyLit }) : `<rect x="-200" y="-62" width="400" height="110" rx="55" fill="#ffe08a" stroke="${OUT}" stroke-width="5"/>`;
const rootChip = (w, h) => STYLE_V2 ? V2K.chip(0, 0, w, h, { T: 7, r: 20 }) : `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="20" fill="#fff7e2" stroke="${OUT}" stroke-width="4"/>`;
const iconSeal = (r, sw) => STYLE_V2 ? V2K.seal(r) : `<circle r="${r}" fill="#fff7e2" stroke="${OUT}" stroke-width="${sw}"/>`;

// ═════════════ OWL'S DEEP DIVE (the library) ═════════════
const LIB = { ox: 520, oy: 846 };
function libScene(t, c, inner) { return world(c, [[.8, P('lib_back')], [1, inner + P('lib_desk')]]); }
function owlAt(t, o = {}) {
  const swoop = prog(t, S('o00'), S('o00') + 1.6, Ease.out);
  const x = lerp(2100, LIB.ox, swoop), y = lerp(200, LIB.oy, swoop) - Math.sin(swoop * Math.PI) * 120;
  let pose = o.pose || 'gesture';
  if (swoop < 1) pose = 'present';
  return A('owl', t, { x, y, s: 1.25, pose, look: o.look || [.5, -.1], wink: o.wink, tilt: o.tilt }) + (swoop < 1 ? FX.feathers(t, S('o00') + .2, x, y - 200, 5, 21) : '');
}
// desk props: candle, open books, globe, a coffee mug (for the endowment effect)
function deskProps(t, mug = true) {
  if (STYLE_V2) return deskPropsV2(t, mug);
  let s = `<g transform="translate(1320 846)"><rect x="-14" y="-90" width="28" height="90" rx="6" fill="#fff4dc" stroke="${OUT}" stroke-width="4"/><path d="M0 -92 q-12 -22 0 -40 q12 18 0 40z" fill="#ffc83a" stroke="${OUT}" stroke-width="3" transform="rotate(${f2(Math.sin(t * 7) * 4)} 0 -92)"/><circle cx="0" cy="-110" r="${f1(46 + Math.sin(t * 5) * 4)}" fill="url(#gHalo)" opacity=".7"/></g>`;
  s += `<g transform="translate(1000 846)"><path d="M-120 0 L-110 -26 Q-60 -40 0 -24 Q60 -40 110 -26 L120 0 Q60 -14 0 0 Q-60 -14 -120 0Z" fill="#fbf1d6" stroke="${OUT}" stroke-width="4"/><path d="M0 -24 V0" stroke="${OUT}" stroke-width="3"/>${[0, 1, 2].map(i => `<path d="M${-96 + i * 8} ${-22 + i * 6} q40 -10 80 0 M${16 + i * 6} ${-22 + i * 6} q40 -10 80 0" stroke="#b89a70" stroke-width="2" fill="none"/>`).join('')}</g>`;
  if (mug) s += `<g transform="translate(800 846)">${ICON.mug(.9)}</g>`;
  return s;
}
// style 2: wax candle in two planes with a folk flame, the open book in flat paper tones (no outlines)
function deskPropsV2(t, mug) {
  const P = STYLE.PAL;
  let s = `<g transform="translate(1320 846)"><circle cx="0" cy="-110" r="${f1(46 + Math.sin(t * 5) * 4)}" fill="url(#stGlow)" opacity=".8"/><rect x="-14" y="-90" width="28" height="90" rx="6" fill="${P.milk}"/><rect x="2" y="-90" width="12" height="90" rx="6" fill="${P.paper2}"/><g transform="rotate(${f2(Math.sin(t * 7) * 4)} 0 -90)">${GEO.flame(0, -88, .44, { t })}</g></g>`;
  s += `<g transform="translate(1000 846)"><path d="M-120 0 L-110 -26 Q-60 -40 0 -24 V0 Q-60 -14 -120 0Z" fill="${P.milk}"/><path d="M0 -24 Q60 -40 110 -26 L120 0 Q60 -14 0 0Z" fill="${P.paper2}"/><path d="M-120 0 Q-60 -14 0 0 Q60 -14 120 0 L120 5 Q60 -8 0 6 Q-60 -8 -120 5Z" fill="${P.bark}"/>${[0, 1, 2].map(i => `<path d="M${-96 + i * 8} ${-22 + i * 6} q40 -10 80 0 M${16 + i * 6} ${-22 + i * 6} q40 -10 80 0" stroke="${P.paper3}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  if (mug) s += `<g transform="translate(800 846)">${ICON.mug(.9)}</g>`;
  return s;
}
trans(S('o00'), 'leaf', 1.2, { seed: 9 });
cut(S('o00'), t => libScene(t, [960, 600, 1.05], deskProps(t) + owlAt(t)) + FX.segCard("Owl's Deep Dive", 'Words, Minds & Hearts', prog(t, S('o00') - .1, S('o01') + 1.6, Ease.lin)));
cut(S('o01'), t => {
  let s = libScene(t, camKF(t, [[S('o01'), [960, 600, 1.05]], [En('o01'), [760, 640, 1.3]]]), deskProps(t) + owlAt(t, { pose: 'gesture' }));
  // "for big brothers, sisters and grown-ups" tag, then the surprise gift for Sprouts
  const a = pin(t, Wq('o01', 'sprouts', .15) + .4, Wq('o01', 'stick', .7));
  if (a > 0 && STYLE_V2) s += `<g opacity="${f2(a)}">${tile(1380, 300, 640, 190, `<g transform="translate(-230 0)">${V2K.seal(56, { face: STYLE.mix(STYLE.PAL.sageLit, STYLE.PAL.milk, .55) })}<g transform="translate(0 4) scale(1.25)">${sproutV2()}</g></g>` + txt(50, -18, 'For Saplings & Oaks', { size: 40, fill: '#6b3f12', stroke: false }) + txt(50, 36, '(and curious grown-ups)', { size: 30, font: 'Nunito', fill: '#2a86b8', stroke: false }), 1)}</g>`;
  else if (a > 0) s += `<g opacity="${f2(a)}">${tile(1380, 300, 640, 190, `<g transform="translate(-230 0)"><circle r="56" fill="#e8f0d8" stroke="${OUT}" stroke-width="4"/><path d="M0 40 V-10" stroke="#5f9a3c" stroke-width="8"/><path d="M0 -6 q-36 -8 -40 -40 q30 2 40 40z M0 -16 q34 -14 38 -44 q-30 4 -38 44z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>` + txt(50, -18, 'For Saplings & Oaks', { size: 40, fill: '#6b3f12', stroke: false }) + txt(50, 36, '(and curious grown-ups)', { size: 30, font: 'Nunito', fill: '#2a86b8', stroke: false }), 1)}</g>`;
  const g = pop(t, Wq('o01', 'surprise', .85) - .2);
  if (g > 0) s += `<g transform="translate(1380 640) scale(${f2(popScale(g) * 1.6)}) rotate(${f2(Math.sin(t * 6) * 6)})">${ICON.gift(1)}</g>` + (STYLE_V2 ? V2K.slip(1380, 790, 'Sprouts: a surprise at the end!', { size: 40 }) : txt(1380, 790, 'Sprouts: a surprise at the end!', { size: 40, font: 'Nunito', fill: '#fff7e6', sw: 8 }));
  return s;
});
// οἰκονόμος → οἶκος + νόμος → οἰκονομία → ECONOMY
function greekBoard(t) {
  const t1 = Wq('o02', 'greek', .2) + .5, t2 = Wq('o02', 'oricos', .3), t3 = Wq('o02', 'nomos', .38), t4 = Wq('o02', 'household', .5), t5 = Wq('o02', 'oriconomia', .78), t6 = Wq('o02', 'economy', .97);
  const X = 1340;
  let s = wordBoard(X);
  s += txt(X, 140, 'WORD ROOTS', { size: 30, font: 'Nunito', fill: WR_TEAL, stroke: false, ls: 5 });
  // headword
  const p1 = pop(t, t1);
  if (p1 > 0) s += `<g transform="translate(${X} 240) scale(${f2(popScale(p1))})">${txt(0, 0, 'οἰκονόμος', { size: 92, font: GREEK, weight: 400, fill: '#6b3f12', stroke: false })}${txt(0, 48, 'oikonomos  =  steward', { size: 34, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false, italic: true })}</g>`;
  // split into roots
  const p2 = pop(t, t2), p3 = pop(t, t3);
  if (p2 > 0) s += arrow(X - 60, 310, X - 240, 360, '#b8863a', 6, p2) + `<g transform="translate(${X - 270} 440) scale(${f2(popScale(p2))})">${rootChip(400, 140)}<g transform="translate(-130 0) scale(.8)">${ICON.house(1)}</g>${txt(40, -8, 'οἶκος', { size: 60, font: GREEK, weight: 400, fill: '#6b3f12', stroke: false })}${txt(40, 40, 'oikos = house', { size: 28, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
  if (p3 > 0) s += arrow(X + 60, 310, X + 240, 360, '#b8863a', 6, p3) + `<g transform="translate(${X + 270} 440) scale(${f2(popScale(p3))})">${rootChip(400, 140)}<g transform="translate(-130 0) scale(.8)">${ICON.scroll(1)}</g>${txt(40, -8, 'νόμος', { size: 60, font: GREEK, weight: 400, fill: '#6b3f12', stroke: false })}${txt(40, 40, 'nomos = law, rule', { size: 28, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
  const p4 = pop(t, t4);
  if (p4 > 0) s += `<g opacity="${f2(p4)}">${txt(X, 568, '“house rule” = the household manager', { size: 38, font: 'Fraunces', weight: 700, fill: '#7a3d0a', stroke: false })}${txt(X, 610, 'who ran an estate for its owner', { size: 30, font: 'Nunito', weight: 700, fill: '#3b2719', stroke: false })}</g>`;
  const p5 = pop(t, t5), p6 = pop(t, t6, .6);
  if (p5 > 0) s += `<g transform="translate(${X - 250} 730) scale(${f2(popScale(p5))})">${txt(0, 0, 'οἰκονομία', { size: 64, font: GREEK, weight: 400, fill: '#6b3f12', stroke: false })}${txt(0, 42, 'household management', { size: 26, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
  if (p6 > 0) {
    s += arrow(X - 60, 720, X + 70, 720, '#b8863a', 7, clamp(p6 * 2));
    const k = popScale(clamp(p6 * 2 - .5));
    if (k > 0) s += `<g transform="translate(${X + 270} 735) scale(${f2(k)})">${econPill()}${txt(0, 16, 'ECONOMY', { size: 62, fill: '#6b3f12', stroke: false, ls: 3 })}</g>` + FX.sparkles(t, X + 270, 735, 230, 8, 33);
  }
  return s;
}
cut(S('o02'), t => libScene(t, camKF(t, [[S('o02'), [900, 640, 1.3]], [En('o02'), [940, 650, 1.34]]]), deskProps(t) + owlAt(t, { pose: 'point', look: [1, -.3] })) + greekBoard(t) + FX.source(['Greek New Testament: Luke 16:1–4; 1 Corinthians 4:1–2'], clamp((t - S('o02') - 1.5) / 9)));
cut(S('o03'), t => {
  let s = libScene(t, [940, 650, 1.34], deskProps(t) + owlAt(t, { pose: 'gesture' }));
  const X = 1340;
  s += wordBoard(X);
  // ECONOMY began as stewardship
  const hl = pop(t, Wq('o03', 'stewardship', .3) - .2, .6);
  s += `<g transform="translate(${X} 230)">${econPill()}${txt(0, 16, 'ECONOMY', { size: 62, fill: '#6b3f12', stroke: false, ls: 3 })}</g>`;
  if (hl > 0) s += `<g opacity="${f2(hl)}">${arrow(X, 300, X, 360, '#b8863a', 7, 1)}${txt(X, 420, 'began as STEWARDSHIP', { size: 54, fill: '#7a3d0a', stroke: false })}</g>`;
  // steward ← stigweard: keeper of the hall
  const p2 = pop(t, Wq('o03', 'stuart', .55) - .2), p3 = pop(t, Wq('o03', 'keeper', .85) - .2);
  if (p2 > 0) s += `<g transform="translate(${X} 560) scale(${f2(popScale(p2))})">${rootChip(940, 140)}${txt(-250, 16, 'steward', { size: 60, fill: '#6b3f12', stroke: false })}${arrow(-40, 0, -130, 0, '#b8863a', 6, 1)}${txt(180, 4, 'stigweard', { size: 56, font: 'IM Fell English', weight: 400, fill: '#6b3f12', stroke: false, italic: true })}${txt(180, 46, 'Old English', { size: 26, font: 'Nunito', weight: 800, fill: WR_TEAL, stroke: false })}</g>`;
  if (p3 > 0) s += `<g transform="translate(${X} 750) scale(${f2(popScale(p3))})"><g transform="translate(-300 0)">${ICON.house(1.1)}</g>${txt(-210, 10, 'stig (hall) + weard (keeper)', { size: 34, font: 'Nunito', weight: 800, anchor: 'start', fill: '#3b2719', stroke: false })}${txt(-210, 56, '= “keeper of the hall”', { size: 40, font: 'Fraunces', weight: 700, anchor: 'start', fill: '#7a3d0a', stroke: false })}</g>`;
  return s;
});
// the endowment effect: the moment the mug is "mine", its value balloons
cut(S('o04'), t => {
  const mugMine = prog(t, Wq('o04', 'theirs', .42) - .2, Wq('o04', 'theirs', .42) + .5, Ease.back);
  const grip = prog(t, Wq('o04', 'grip', .62) - .2, Wq('o04', 'grip', .62) + .3, Ease.out);
  let s = libScene(t, camKF(t, [[S('o04'), [800, 640, 1.2]], [En('o04'), [860, 600, 1.3]]]), deskProps(t, false) + owlAt(t, { pose: 'gesture', look: [1, .2] }));
  const MX = 1300, MY = 520;
  s += tile(MX, MY - 10, 820, 640, '', 1);
  s += txt(MX, MY - 270, 'A plain coffee mug...', { size: 40, font: 'Fraunces', weight: 700, fill: '#6b3f12', stroke: false });
  // mug, then two paws clutch it
  s += `<g transform="translate(${MX - 120} ${MY + 40}) scale(${f2(2.0 + mugMine * .4)})">${ICON.mug(1)}</g>`;
  const V = STYLE_V2 ? V2K : null;
  if (mugMine > 0) s += `<g transform="translate(${MX - 120} ${MY - 90}) scale(${f2(popScale(clamp(mugMine)))})">${V ? V.chip(0, -2, 160, 56, { T: 6, r: 12 }) + txt(0, 12, 'MINE!', { size: 36, fill: V.PAL.vermDk, stroke: false }) : `<rect x="-80" y="-30" width="160" height="56" rx="12" fill="#fff" stroke="${OUT}" stroke-width="4"/>${txt(0, 12, 'MINE!', { size: 36, fill: '#c43b3b', stroke: false })}`}</g>`;
  const paw = 'M0 -40 C30 -46 46 -10 40 30 C34 44 4 44 -6 30Z';
  if (grip > 0) [-1, 1].forEach(k => s += `<g transform="translate(${f1(MX - 120 + k * lerp(170, 92, grip))} ${MY + 50}) scale(${k} 1)">${V ? `<path d="${paw}" fill="${V.PAL.wood}"/><path d="M22 -43 C38 -34 45 -6 40 30 C36 40 24 44 14 42 C26 20 28 -14 22 -43Z" fill="${V.PAL.woodDk}"/><path d="M8 -20 h18 M10 0 h20 M10 18 h16" stroke="${V.PAL.woodDk}" stroke-width="3" stroke-linecap="round"/>` : `<path d="${paw}" fill="#c8945e" stroke="${OUT}" stroke-width="4"/><path d="M6 -20 h22 M8 0 h24 M8 18 h20" stroke="${OUT}" stroke-width="3"/>`}</g>`);
  // value meter
  const v = .28 + mugMine * .5 + grip * .1;
  s += `<g transform="translate(${MX + 230} ${MY + 200})">${V ? `<rect x="-40" y="-360" width="80" height="360" rx="18" fill="${V.C.frame}"/><rect x="0" y="-360" width="40" height="360" rx="18" fill="${V.dk(V.C.frame, .2)}"/><rect x="-33" y="-353" width="66" height="346" rx="13" fill="${V.PAL.milk}"/><rect x="-30" y="${f1(-10 - 340 * v)}" width="60" height="${f1(340 * v)}" rx="12" fill="${V.PAL.ochre}"/><rect x="-30" y="${f1(-10 - 340 * v)}" width="26" height="${f1(340 * v)}" rx="12" fill="${V.PAL.honeyLit}"/>` : `<rect x="-40" y="-360" width="80" height="360" rx="18" fill="#fff" stroke="${OUT}" stroke-width="4"/><rect x="-30" y="${f1(-10 - 340 * v)}" width="60" height="${f1(340 * v)}" rx="12" fill="#f2b43a"/>`}${txt(0, 46, 'how much', { size: 26, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}${txt(0, 76, 'it feels worth', { size: 26, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
  const ef = pop(t, Wq('o04', 'endowment', .9) - .3);
  if (ef > 0) s += `<g transform="translate(${MX} ${MY + 340}) scale(${f2(popScale(ef))})">${V ? `<path d="${V.rr(-296, -38, 600, 84, 42)}" fill="${V.C.shadow}" opacity=".22"/>` + pillV2(-300, -46, 600, 84, V.PAL.slate) : `<rect x="-300" y="-46" width="600" height="84" rx="42" fill="#2f6b8f" stroke="${OUT}" stroke-width="5"/>`}${txt(0, 14, 'the “endowment effect”', { size: 44, fill: '#fff7e6', stroke: false })}</g>`;
  s += FX.source(['Kahneman, Knetsch & Thaler (1990)', 'Journal of Political Economy 98(6): 1325–1348'], clamp((t - S('o04') - 3.4) / 11.5));
  return s;
});
// fist → open hands; everything is held as entrusted
cut(S('o05'), t => {
  const kq = Wq('o05', 'dutch', .74);
  let s = libScene(t, [860, 600, 1.3], deskProps(t, false) + owlAt(t, { pose: t > kq ? 'present' : 'gesture' }));
  if (t < kq - .2) {
    const op = prog(t, Wq('o05', 'open', .45) - .3, Wq('o05', 'open', .45) + .5, Ease.io);
    const CX = 1300, CY = 470;
    s += STYLE_V2 ? `<g transform="translate(${CX} ${CY})">${V2K.seal(300)}</g>` : `<circle cx="${CX}" cy="${CY}" r="300" fill="#fbf1d6" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/>`;
    s += `<g transform="translate(${CX} ${CY + 40}) scale(${f2(2.2 * (1 - op))})" opacity="${f2(1 - op)}">${ICON.fist(1)}</g>`;
    s += `<g transform="translate(${CX} ${CY + 60}) scale(${f2(2.2 * op)})" opacity="${f2(op)}">${ICON.openHands(1)}</g>`;
    const items = [['paycheck', ICON.paycheck], ['phone', ICON.phone], ['car', ICON.car], ['time', ICON.clock]];
    items.forEach(([w, ic], i) => {
      const at = Wq('o05', w, .12 + i * .06); const p = pop(t, at - .2);
      if (p <= 0) return;
      const slot = [[-190, -150], [190, -150], [-210, 90], [210, 90]][i];
      const x = CX + slot[0] * (1 - op * .12) + Math.sin(t * 1.2 + i) * 6, y = CY + slot[1] - op * 30 + Math.cos(t * 1.1 + i) * 6;
      s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(p) * .9)})">${iconSeal(58, 4)}${ic(.85)}</g>`;
      if (t > Wq('o05', 'entrusted', .33)) s += godTag(x + 40, y + 40, .45, -10, { op: pop(t, Wq('o05', 'entrusted', .33) + i * .15) });
    });
    const c = pop(t, Wq('o05', 'careful', .55) - .2);
    if (c > 0) s += `<g opacity="${f2(c)}">${STYLE_V2 ? V2K.slip(CX, CY + 360, 'careful,  but not clutching', { size: 46, font: 'Fraunces' }) : txt(CX, CY + 360, 'careful,  but not clutching', { size: 48, font: 'Fraunces', fill: '#fff7e6', sw: 9 })}</g>`;
  } else {
    const p = pop(t, kq - .2, .6);
 // style 2 (cast rule: no people outside the Ring Window): the thinker is shown by his book and quill, not a silhouette
    if (STYLE_V2) s += `<g transform="translate(1300 430) scale(${f2(popScale(p))})">${V2K.seal(190, { col: STYLE.PAL.ochreDk })}<g transform="translate(-34 26)">${ICON.book(2.3)}</g>${quillV2(70, -14, 1.15)}</g>`;
    else s += `<g transform="translate(1300 430) scale(${f2(popScale(p))})"><circle r="190" fill="url(#gGold)" stroke="${OUT}" stroke-width="7"/><circle r="166" fill="#fbf1d6" stroke="#c9961e" stroke-width="4"/><path d="M-70 120 C-70 40 -40 10 0 10 C40 10 70 40 70 120Z M0 -110 C40 -110 56 -76 52 -46 C48 -10 26 4 0 4 C-26 4 -48 -10 -52 -46 C-56 -76 -40 -110 0 -110Z" fill="#8a6a4a" opacity=".85"/></g>`;
    s += FX.parch(1300, 730, 640, 160, txt(0, -14, 'Abraham Kuyper', { size: 56, fill: '#6b3f12', stroke: false, max: 580 }) + txt(0, 42, 'Dutch theologian & prime minister · 1837–1920', { size: 27, font: 'Nunito', weight: 800, fill: '#2a86b8', stroke: false, max: 580 }), p);
    s += FX.source(['Abraham Kuyper, “Sphere Sovereignty” (1880)', 'tr. J. D. Bratt, Abraham Kuyper: A Centennial Reader (1998)'], clamp((t - kq) / (En('o05') - kq + 9.6)));
  }
  return s;
});
function quillV2(x, y, k) {
  const P = STYLE.PAL;
  return `<g transform="translate(${x} ${y}) rotate(24) scale(${k})"><path d="M0 -112 C44 -70 40 24 6 70 L-6 70 C-40 24 -44 -70 0 -112Z" fill="${P.milk}"/><path d="M0 -112 C44 -70 40 24 6 70 L0 70Z" fill="${P.paper3}"/><path d="M-22 -30 l14 8 M-24 0 l16 8 M22 -40 l-14 10 M24 -8 l-16 10" stroke="${P.paper3}" stroke-width="3" stroke-linecap="round"/><path d="M0 -96 V112" stroke="${P.barkDk}" stroke-width="5" stroke-linecap="round"/><path d="M-4 96 L0 124 L4 96Z" fill="${P.ink}"/></g>`;
}
cut(S('o06'), t => {
  let s = libScene(t, [860, 600, 1.3], deskProps(t, false) + owlAt(t, { pose: 'book' })) + `<rect width="1920" height="1080" fill="#2a1a10" opacity=".35"/>`;
  const p = pop(t, S('o06') - .2), hl = prog(t, S('o06'), En('o06') - .5, Ease.lin);
  s += FX.verse(1180, 470, 1240, '"There is not a square inch in the whole domain of our human existence over which Christ, who is Sovereign over all, does not cry: \'Mine!\'"', 'Abraham Kuyper, 1880', p, hl, { size: 46, wrap: 48 });
  const m = pop(t, Wq('o06', 'mine', .92) - .1, .5);
  if (m > 0) s += `<g transform="translate(1180 860) scale(${f2(popScale(m))}) rotate(-4)">${STYLE_V2 ? V2K.ribbon(0, 0, 'MINE!', { size: 110, fill: '#ffe08a' }) : txt(0, 0, 'MINE!', { size: 120, fill: '#ffe08a', sw: 16 })}</g>`;
  return s;
});
// Oaks: a one-week relabel experiment
cut(S('o07'), t => {
  let s = libScene(t, camKF(t, [[S('o07'), [860, 600, 1.3]], [En('o07'), [800, 620, 1.36]]]), deskProps(t, false) + owlAt(t, { pose: 'gesture', look: [1, 0] }));
  s += tile(1300, 480, 880, 720, '', 1);
  s += txt(1300, 200, 'OAKS: THE ONE-WEEK RELABEL', { size: 36, font: 'Nunito', fill: '#2a86b8', stroke: false, ls: 3 });
  [['bank', ICON.bank, 'bank account'], ['phone', ICON.phone, 'phone'], ['calendar', ICON.calendar, 'calendar']].forEach(([w, ic, lab], i) => {
    const at = Wq('o07', w, .3 + i * .1), p = pop(t, at - .3);
    if (p <= 0) return;
    const x = 1300 + (i - 1) * 260, y = 360;
    s += `<g transform="translate(${x} ${y}) scale(${f2(popScale(p))})">${iconSeal(84, 5)}${ic(1.2)}${txt(0, 130, lab, { size: 30, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
    const tg = prog(t, Wq('o07', 'entrusted', .55) + i * .25, Wq('o07', 'entrusted', .55) + i * .25 + .5, Ease.back);
    if (tg > 0) s += godTag(x + 60, y - 70 - (1 - tg) * 120, .6, -12 + (1 - tg) * 40, { op: clamp(tg * 2) });
  });
  const lab = pop(t, Wq('o07', 'entrusted', .55));
  if (lab > 0) s += `<g transform="translate(1300 600) scale(${f2(popScale(lab))})">${STYLE_V2 ? V2K.chip(0, -4, 520, 84, { T: 8, r: 14 }) : `<rect x="-260" y="-46" width="520" height="84" rx="14" fill="#fff" stroke="${OUT}" stroke-width="5"/>`}${txt(0, 14, '“Entrusted to me.”', { size: 46, fill: '#6b3f12', stroke: false })}</g>`;
  const n = pop(t, Wq('o07', 'notice', .85) - .2);
  if (n > 0) s += `<g opacity="${f2(n)}">${[...Array(7)].map((_, i) => { const on = t > Wq('o07', 'notice', .85) + i * .2; return STYLE_V2 ? dotV2(1300 + (i - 3) * 56, 700, 18, on ? V2K.PAL.sage : V2K.PAL.paper3) : `<circle cx="${1300 + (i - 3) * 56}" cy="700" r="18" fill="${on ? '#7ab85a' : '#fff'}" stroke="${OUT}" stroke-width="3"/>`; }).join('')}${txt(1300, 760, 'then notice what changes', { size: 28, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
  return s;
});
// Sprouts' surprise: two sparrows for one tiny coin
cut(S('o08'), t => {
  const gift = prog(t, S('o08'), S('o08') + 1.2, Ease.out);
  let s = libScene(t, [860, 600, 1.3], deskProps(t, false) + owlAt(t, { pose: 'present', look: [1, -.2] }));
  // Sammy pops out of the gift
  const pipIn = prog(t, S('o08') + .6, S('o08') + 1.4, Ease.back);
  s += `<g transform="translate(1240 812)">${ICON.gift(1.6 - gift * .2)}</g>`;
  if (pipIn > 0) s += A('sammy', t, { x: 1240, y: lerp(830, 740, pipIn), s: 1.1, f: -1, pose: 'stand', mood: t > Wq('o08', 'eye', .95) ? 'joy' : 'wonder', look: [-.6, -.2], blush: t > Wq('o08', 'eye', .95) ? 1 : 0 });
  // a little market stall price card: 2 sparrows = 1 tiny coin
  const sp = pop(t, Wq('o08', 'sparrows', .3) - .4, .6);
  if (sp > 0) {
    s += `<g transform="translate(1180 330) scale(${f2(popScale(sp))})">${STYLE_V2 ? V2K.card(0, 0, 600, 300) : `<rect x="-300" y="-150" width="600" height="300" rx="26" fill="#fbf1d6" stroke="${OUT}" stroke-width="6"/>`}`;
    s += `<g transform="translate(-170 0)">${ICON.sparrow(1.2)}</g><g transform="translate(-60 6)">${ICON.sparrow(1.2)}</g>`;
    s += txt(40, 22, '=', { size: 80, fill: '#6b3f12', stroke: false }) + coin(160, 0, 26) + txt(160, 70, 'one tiny coin', { size: 26, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false });
    const nm = pop(t, Wq('o08', 'much', .45) - .2);
    if (nm > 0) s += `<g transform="translate(0 -86) rotate(-4) scale(${f2(popScale(nm))})">${txt(0, 0, 'Not much!', { size: 44, fill: STYLE_V2 ? V2K.PAL.vermDk : '#c43b3b', stroke: false })}</g>`;
    s += `</g>`;
  }
  const vp = pop(t, Wq('o08', 'jesus', .55, 1) - .3);
  if (vp > 0) s += FX.verse(1060, 800, 1300, '"Are not two sparrows sold for a farthing? and one of them shall not fall on the ground without your Father."', 'Matthew 10:29', vp, prog(t, Wq('o08', 'jesus', .55, 1), Wq('o08', 'knowing', .8) + .5, Ease.lin), { size: 38, wrap: 60 });
  return s;
});
cut(S('o09'), t => {
  if (STYLE_V2) {
    // style 2: the gift and Sammy stay ON the desk where o08 left them (drawn after the desk plate, in its world place)
    const c = [920, 680, 1.4];
    return libScene(t, c, deskProps(t, false) + owlAt(t, { pose: 'idle', wink: t > S('o09') + .2 && t < S('o09') + 1.2 })) + world(c, [[1, `<g transform="translate(1075 809)">${ICON.gift(1.08)}</g>` + A('sammy', t, { x: 1075, y: 754, s: .85, f: -1, pose: 'ball', mood: 'joy', blush: 1 })]]);
  }
  let s = libScene(t, [920, 680, 1.4], deskProps(t, false) + owlAt(t, { pose: 'idle', wink: t > S('o09') + .2 && t < S('o09') + 1.2 }) + `<g transform="translate(1240 812)">${ICON.gift(1.4)}</g>` + A('sammy', t, { x: 1240, y: 770, s: 1.1, f: -1, pose: 'ball', mood: 'joy', blush: 1 }));
  return s;
});

// ═════════════ STEWARD CHALLENGE ═════════════
function chalCast(t) {
  let s = '';
  const ch = ['hazel', 'benny', 'sammy'];
  const cast = { hazel: 760, benny: 1060, sammy: 1340 };
  const lm = lookMap(t, cast);
  s += A('hazel', t, { x: 760, y: 935, s: 1.0, pose: t > S('k03') && t < En('k03') ? 'stickers' : 'clip', look: lm.hazel, mood: 'happy' });
  s += A('benny', t, { x: 1060, y: 940, s: .98, pose: t > S('k02') && t < En('k02') ? 'point' : 'idle', look: lm.benny, mood: 'happy' });
  const tagS = t > Wq('k04', 'scarf', .5) - .1, tagB = t > Wq('k04', 'beak', .85) - .1;
  s += A('sammy', t, { x: 1340, y: 935, s: 1.05, f: -1, pose: 'stand', look: lm.sammy, mood: t > S('k04') ? 'excited' : 'happy', tagOnBeak: tagB ? 1 : 0 });
  if (tagS) s += godTag(1330, 830, .5, 14, { op: 1 });
  return s;
}
trans(S('k00'), 'leaf', 1.1, { seed: 12 });
cut(S('k00'), t => {
  let s = oakScene(t, [1060, 640, 1.15], chalCast(t), { rays: .4 });
  const p = prog(t, S('k00'), S('k00') + .6, Ease.lin);
  s += FX.badge(960, 480, 'THIS WEEK\'S', 'STEWARD CHALLENGE', p, t) + FX.sparkles(t, 960, 480, 380, 14, 61);
  return s;
});
cut(S('k01'), t => oakScene(t, camKF(t, [[S('k01'), [900, 700, 1.4]], [En('k01'), [900, 700, 1.45]]]), chalCast(t), { rays: .4 }) + `<g transform="translate(1460 200) scale(.5)">${FX.badge(0, 0, 'THIS WEEK\'S', 'STEWARD CHALLENGE', 1, t)}</g>`);
cut(S('k02'), t => {
  let s = oakScene(t, camKF(t, [[S('k02'), [1340, 690, 1.08]], [En('k02'), [1360, 690, 1.1]]]), chalCast(t), { rays: .4 }) + '<g transform="translate(80 0)">';
  // implementation-intention card: WHEN... I'LL ASK...
  const p = pop(t, Wq('k02', 'when', .1) - .2), p2 = pop(t, Wq('k02', 'ask', .5) - .2), ic = ['toy', 'book', 'coin'];
  s += tile(1340, 420, 900, 560, '', p);
  if (p > 0) {
    s += `<g opacity="${f2(p)}">${STYLE_V2 ? pillV2(930, 190, 170, 64, V2K.PAL.slate) : `<rect x="930" y="190" width="170" height="64" rx="32" fill="#2f6b8f"/>`}${txt(1015, 234, 'WHEN', { size: 36, font: 'Nunito', fill: '#fff', stroke: false, ls: 2 })}${txt(1120, 234, 'I pick up...', { size: 40, font: 'Fraunces', weight: 700, anchor: 'start', fill: '#3b2719', stroke: false })}</g>`;
    ic.forEach((k, i) => { const q = pop(t, Wq('k02', k, .2 + i * .06) - .2); if (q > 0) s += `<g transform="translate(${1120 + i * 170} 330) scale(${f2(popScale(q))})">${iconSeal(56, 4)}${k === 'coin' ? coin(0, 0, 30) : ICON[k](.9)}</g>`; });
  }
  if (p2 > 0) s += `<g opacity="${f2(p2)}">${STYLE_V2 ? pillV2(930, 420, 220, 64, V2K.PAL.ochreDk) : `<rect x="930" y="420" width="220" height="64" rx="32" fill="#c9861e"/>`}${txt(1040, 464, 'I\'LL ASK', { size: 36, font: 'Nunito', fill: '#fff', stroke: false, ls: 2 })}${txt(1340, 540, '“Who does this really belong to?', { size: 38, font: 'Fraunces', weight: 700, fill: '#6b3f12', stroke: false })}${txt(1340, 592, 'How would God want me to', { size: 38, font: 'Fraunces', weight: 700, fill: '#6b3f12', stroke: false })}${txt(1340, 644, 'take care of it?”', { size: 38, font: 'Fraunces', weight: 700, fill: '#6b3f12', stroke: false })}</g>`;
  return s + '</g>';
});
cut(S('k03'), t => {
  let s = oakScene(t, camKF(t, [[S('k03'), [1360, 690, 1.1]], [En('k03'), [1350, 690, 1.1]]]), chalCast(t), { rays: .4 }) + '<g transform="translate(80 0)">';
  const p = pop(t, Wq('k03', 'labels', .2) - .3);
  s += tile(1340, 420, 900, 600, '', p);
  if (p > 0) {
    s += txt(1340, 190, 'Make “Entrusted to Me” labels', { size: 40, font: 'Fraunces', fill: '#6b3f12', stroke: false });
    [['piggy', ICON.piggy, 'piggy bank'], ['bookshelf', ICON.shelf, 'bookshelf'], ['door', ICON.door, 'bedroom door']].forEach(([w, ic, l], i) => {
      const q = pop(t, Wq('k03', w, .4 + i * .08) - .2); if (q <= 0) return;
      const x = 1080 + i * 260, y = 360;
      s += `<g transform="translate(${x} ${y}) scale(${f2(popScale(q))})">${iconSeal(80, 5)}${ic(1.1)}${txt(0, 124, l, { size: 28, font: 'Nunito', weight: 800, fill: '#3b2719', stroke: false })}</g>`;
      s += godTag(x + 56, y - 62, .5, -10, { op: prog(t, Wq('k03', w, .4 + i * .08) + .2, Wq('k03', w, .4 + i * .08) + .5) });
    });
    const j = pop(t, Wq('k03', 'journal', .8) - .3);
    if (j > 0 && STYLE_V2) { const P = V2K.PAL; s += `<g transform="translate(1340 610) scale(${f2(popScale(j))})"><path d="M-196 -52 H204 V80 H-196Z" fill="${V2K.C.shadow}" opacity=".2"/><path d="M-200 -60 H200 V70 H-200Z" fill="${P.tealDk}"/><path d="M-192 -54 H0 V62 H-192Z" fill="${P.milk}"/><path d="M0 -54 H192 V62 H0Z" fill="${P.paper}"/><path d="M-3 -54 H3 V62 H-3Z" fill="${P.paper3}"/><path d="M-180 -30 h150 M-180 0 h150 M-180 30 h110" stroke="${P.paper3}" stroke-width="5" stroke-linecap="round"/>${V2K.chip(100, -18, 140, 44, { T: 5, r: 8 })}${txt(100, -10, 'Entrusted', { size: 20, font: 'Nunito', fill: '#3b2719', stroke: false })}${V2K.slip(0, 124, 'Steward’s Seed Journal · page 1', { size: 30 })}</g>`; }
    else if (j > 0) s += `<g transform="translate(1340 610) scale(${f2(popScale(j))})"><path d="M-200 -60 H0 V70 H-200Z M0 -60 H200 V70 H0Z" fill="#fff7e2" stroke="${OUT}" stroke-width="5"/><path d="M-180 -30 h150 M-180 0 h150 M-180 30 h110" stroke="#c9b48a" stroke-width="5"/><rect x="30" y="-40" width="140" height="44" rx="8" fill="#fff" stroke="${OUT}" stroke-width="3"/>${txt(100, -10, 'Entrusted', { size: 20, font: 'Nunito', fill: '#3b2719', stroke: false })}${txt(0, 120, 'Steward’s Seed Journal · page 1', { size: 32, font: 'Nunito', weight: 900, fill: '#fff7e6', sw: 6 })}</g>`;
  }
  return s + '</g>';
});
cut(S('k04'), t => oakScene(t, camKF(t, [[S('k04'), [1300, 760, 2.0]], [En('k04'), [1320, 770, 2.15]]]), chalCast(t), { rays: .4 }));

// ═════════════ SEED RECAP ═════════════
const RQ = [
  { q: 'q01', pause: 'q02', a: 'q03', n: 'Question 1', text: 'Who owns everything in the whole world?', ans: 'God does!', sub: '“The earth is the LORD’s”  · Psalm 24:1', icon: () => ICON.crown(1.4) },
  { q: 'q04', pause: 'q05', a: 'q06', n: 'Question 2', text: 'What’s a steward?', ans: 'Someone trusted to take care of', sub: 'what belongs to someone else', icon: () => ICON.gloves(1.4) },
  { q: 'q07', pause: 'q08', a: 'q09', n: 'Question 3', text: 'What’s a steward’s number-one job?', ans: 'Be FAITHFUL!', sub: 'Be trustworthy.  · 1 Corinthians 4:2', icon: () => `<g transform="scale(.8)">${acorn(0, 0, 1.4)}</g>` },
];
function recapCast(t) {
  let s = '';
  const sp = speakerAt(t);
  s += A('sammy', t, { x: 470, y: 1000, s: 1.1, pose: 'stand', mood: sp === 'SAMMY' ? 'excited' : 'happy', look: [.4, -.4] });
  s += A('hazel', t, { x: 780, y: 1010, s: 1.05, pose: 'clip', mood: 'happy', look: [.3, -.4] });
  s += A('benny', t, { x: 1080, y: 1010, s: 1.0, f: -1, pose: t > S('q09') && t < En('q09') + .6 ? 'excited' : 'idle', mood: 'happy', look: [-.3, -.4] });
  s += A('grandpa', t, { x: 1380, y: 1040, s: .62, look: [-.4, -.3] });
  return s;
}
function recapBoard(t) {
  let s = '';
  // three acorns along the top of the board: open as each is answered
  RQ.forEach((r, i) => { const open = prog(t, S(r.a), S(r.a) + .5, Ease.back); const cur = t >= S(r.q) && t < S(i < 2 ? RQ[i + 1].q : 'q10'); s += `<g transform="translate(${760 + i * 200} 230) scale(${f2(cur ? 1.05 + .05 * Math.sin(t * 6) : .85)})">${acorn(0, 0, .9, open)}${open > .5 ? `<path d="M-14 0 l10 12 l20 -26" stroke="${STYLE_V2 ? STYLE.PAL.mossDk : '#2f8a4a'}" stroke-width="8" fill="none"${STYLE_V2 ? ' stroke-linecap="round" stroke-linejoin="round"' : ''}/>` : ''}</g>`; });
  const cur = RQ.find((r, i) => t >= S(r.q) - .3 && t < S(i < 2 ? RQ[i + 1].q : 'q10') - .3);
  if (cur) {
    const p = pop(t, S(cur.q) - .2, .5);
    s += `<g opacity="${f2(p)}">${txt(960, 340, cur.n.toUpperCase(), { size: 34, font: 'Nunito', fill: '#ffe9a0', stroke: false, ls: 5 })}${txt(960, 420, cur.text, { size: 68, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false })}</g>`;
    // the pause: an acorn timer + "say it out loud!"
    const pa = B(cur.pause), fr = clamp((t - pa.start) / (pa.end - pa.start));
    if (t > pa.start - .1 && t < S(cur.a)) s += `<g transform="translate(960 560)">${txt(0, -14, 'Say it out loud!', { size: 46, font: 'Caveat', weight: 700, fill: '#ffe08a', stroke: false })}${[0, 1, 2].map(k => `<g transform="translate(${(k - 1) * 70} 50) scale(.42)" opacity="${fr > (k + 1) / 3 ? .25 : 1}">${acorn(0, 0, 1)}</g>`).join('')}</g>`;
    const a = pop(t, S(cur.a) - .1, .5);
    if (a > 0) s += `<g transform="translate(960 570) scale(${f2(popScale(a))})"><g transform="translate(-480 0)">${cur.icon()}</g>${txt(40, 0, cur.ans, { size: 58, fill: '#ffe08a', stroke: false })}${txt(40, 60, cur.sub, { size: 34, font: 'Nunito', weight: 800, fill: '#f4f1e6', stroke: false })}</g>` + FX.sparkles(t, 960, 560, 420, 10, 71);
  }
  return s;
}
trans(S('q00'), 'leaf', 1.1, { seed: 15 });
cut(S('q00'), t => world([960, 560, 1.0], [[1, P('recap') + recapBoard(t) + recapCast(t)]]));
cut(S('q01'), t => world(camKF(t, [[S('q01'), [960, 560, 1.0]], [En('q09'), [960, 540, 1.05]]]), [[1, P('recap') + recapBoard(t) + recapCast(t)]]));
cut(S('q10'), t => {
  const c = camKF(t, [[S('q10'), [960, 540, 1.05]], [S('q10') + 1.2, [1100, 640, 1.25]], [En('q10'), [1080, 640, 1.3]]]);
  let board = '';
  const p = pop(t, Wq('q10', 'seed', .1) - .2), p2 = pop(t, Wq('q10', 'pebble', .55) - .3), p3 = pop(t, Wq('q10', 'think', .8) - .2);
  board += `<g opacity="${f2(p)}">${txt(960, 300, 'A SEED FOR THE FUTURE', { size: 40, font: 'Nunito', fill: '#ffe9a0', stroke: false, ls: 5 })}</g>`;
  if (p2 > 0) board += `<g transform="translate(960 480) scale(${f2(popScale(p2))})"><g transform="translate(-260 0)">${ICON.pebble(2.2)}</g>${arrow(-140, 0, 120, 0, '#f4f1e6', 8, 1)}<g transform="translate(260 0)">${ICON.seedcake(2.2)}</g>${txt(0, -60, '?', { size: 110, font: 'Caveat', fill: '#ffe08a', stroke: false })}</g>`;
  if (p3 > 0) board += `<g opacity="${f2(p3)}">${txt(960, 660, 'Will it work? Think about it...', { size: 46, font: 'Caveat', weight: 700, fill: '#f4f1e6', stroke: false })}</g>`;
  const cast = A('sammy', t, { x: 470, y: 1000, s: 1.1, pose: 'think', mood: 'think', look: [.4, -.6] }) + A('hazel', t, { x: 780, y: 1010, s: 1.05, pose: 'clip', mood: 'wonder', look: [.6, -.3] }) + A('benny', t, { x: 1080, y: 1010, s: 1.0, f: -1, pose: 'think', mood: 'happy', look: [.3, -.3] }) + A('grandpa', t, { x: 1380, y: 1040, s: .62, look: [-.4, 0] });
  return world(c, [[1, P('recap') + board + cast]]);
});

// ═════════════ MEMORY VERSE SONG (11 bars @ 100 BPM = 2.4 s per bar) ═════════════
const SONG = [ // [bar, bars, text, echo?]  (bars are the fallback timing; TL.sungwords has the sung word onsets)
  [1, 1, 'The earth is the LORD’s!', 0], [2, 1, 'The earth is the LORD’s!', 1],
  [3, 1, 'And the fulness thereof!', 0], [4, 1, 'And the fulness thereof!', 1],
  [5, 2, 'The world, and they that dwell therein,', 0], [7, 1, 'every one is His to love!', 0],
  [8, 1, 'Psalm twenty-four, verse one!', 0], [9, 1, 'Psalm twenty-four, verse one!', 0],
];
const BAR = 2.4;
// each line: absolute start/end and the moment each word is sung (from the song builder), or an even split
let _songLines = null;
function songLines() {
  if (_songLines) return _songLines;
  const sw = (TL.sungwords || []).filter(l => l.beat === 'm00');
  _songLines = SONG.map(([b, n, text, echo], i) => {
    const words = text.split(' ');
    const l = sw[i];
    if (l && l.words.length === words.length) return { text, words, echo, start: l.start, end: l.end, at: l.words };
    const a = S('m00') + b * BAR, d = n * BAR * .85;
    return { text, words, echo, start: a, end: a + d, at: words.map((w, k) => a + d * k / words.length) };
  });
  return _songLines;
}
function songLineAt(t) {
  const L = songLines();
  let cur = null;
  for (let i = 0; i < L.length; i++) {
    const nxt = L[i + 1] ? L[i + 1].at[0] - .45 : Infinity;
    if (t >= L[i].at[0] - .45 && t < Math.min(nxt, L[i].end + .9)) cur = L[i];
  }
  return cur;
}
function songCast(t, lt) {
  const beat = lt / (BAR / 4), ph = beat % 1, clap = Math.exp(-ph * 7);
  const bob = Math.abs(Math.sin(beat * Math.PI)) * 14;
  let s = '';
  const line = songLineAt(t), echo = line && line.echo && t >= line.at[0] - .2 && t < line.end + .3 ? line : null;
  const singing = lt >= BAR && lt < 10 * BAR;
  // mouths follow the sung voices themselves (sung envelopes in the timeline): Grandpa rests during the kids' echoes
  s += A('grandpa', t, { x: 360, y: 1000 - bob * .3, s: .8, smile: true, look: [.3, -.2] });
  s += A('hazel', t, { x: 980, y: 1010 - bob, s: 1.0, pose: clap > .5 ? 'hug' : 'clip', mood: 'joy', tilt: Math.sin(beat * Math.PI) * 5 });
  s += A('benny', t, { x: 1230, y: 1015 - bob, s: .98, f: -1, pose: clap > .5 ? 'excited' : 'idle', mood: 'happy', tilt: -Math.sin(beat * Math.PI) * 5 });
  s += A('sammy', t, { x: 1460, y: 1000 - bob * 1.4, s: 1.05, f: -1, pose: 'hover', mood: 'joy', wind: .3 });
  // claps: little star bursts on every beat
  if (clap > .3 && singing) s += FX.star(1100, 860, 10 * clap, clap, '#fff6c0') + FX.star(980 + 40, 840, 7 * clap, clap) + FX.star(1460, 820, 8 * clap, clap);
  // birds join the echoes
  if (echo) s += CH.birdie({ x: 1660, y: 900 - bob, s: 1.2, f: -1, t, col: '#6f9ad0' }) + CH.birdie({ x: 1760, y: 910 - bob, s: 1.1, f: -1, t, col: '#e8a05a' }) + FX.notes(t, echo.at[0] - .2, 1700, 820, 3, BAR);
  return s;
}
function songLyrics(lt) {
  const t = lt + S('m00'), cur = songLineAt(t);
  let s = `<g transform="translate(960 110)">${STYLE_V2 ? V2K.chip(0, -4, 460, 80, { T: 8, r: 40 }) : `<rect x="-230" y="-44" width="460" height="80" rx="40" fill="#fff7e2" stroke="${OUT}" stroke-width="5"/>`}${txt(0, 12, 'Psalm 24:1', { size: 44, fill: '#6b3f12', stroke: false })}</g>`;
  if (!cur) return s;
  const { text, words, echo, at } = cur;
  const size = Math.min(70, 1080 / (text.length * .47)), wch = size * .47, total = text.length * wch;   // long lines shrink: the pill stays clear of the corner watermark
  // a word lights up the moment it is sung
  let curW = -1;
  words.forEach((w, i) => { if (t >= at[i] - .06) curW = i; });
  const tsp = (fillFn) => words.map((w, i) => `<tspan fill="${fillFn(i <= curW)}">${esc(w)}${i < words.length - 1 ? ' ' : ''}</tspan>`).join('');
  const attrs = `x="960" y="1010" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="${size}"`;
  if (STYLE_V2) {
    // style 2: the lyric sits on a cream card; unsung words a soft brown, sung words dark brown (echoes teal), no outline
    s += V2K.card(960, 985, total + 120, 118, { T: 8, r: 30 });
    s += `<text ${attrs}>${tsp(lit => lit ? (echo ? '#38636b' : '#5b2a14') : '#a88f72')}</text>`;
    if (echo) s += V2K.slip(960, 858, '(echo!)', { size: 32, fill: '#38636b' });   // above the hopping acorn
  } else {
  s += `<rect x="${f1(960 - total / 2 - 60)}" y="926" width="${f1(total + 120)}" height="118" rx="59" fill="#2a1a10" opacity=".5"/>`;
  s += `<text ${attrs} stroke="${OUT}" stroke-width="12" paint-order="stroke">${tsp(lit => lit ? (echo ? '#bfe6ff' : '#ffe08a') : '#fff7e6')}</text>`;
  if (echo) s += txt(960, 858, '(echo!)', { size: 34, font: 'Nunito', fill: '#bfe6ff', sw: 6 });   // above the hopping acorn
  }
  // the acorn hops from word to word, landing on each one as it is sung
  const k = Math.max(0, curW), nx = Math.min(words.length - 1, k + 1);
  const span = Math.max(.15, (curW + 1 < words.length ? at[curW + 1] : cur.end) - (curW >= 0 ? at[k] : at[0] - .45));
  const u = clamp((t - (curW >= 0 ? at[k] : at[0] - .45)) / span);
  const centre = i => { const pre = words.slice(0, i).join(' ').length + (i ? 1 : 0); return 960 - total / 2 + (pre + words[i].length / 2) * wch; };
  const x0 = curW >= 0 ? centre(k) : centre(0) - 120, x1 = curW >= 0 && curW + 1 < words.length ? centre(nx) : x0;
  const glideU = clamp((u - .55) / .45), bx = lerp(x0, x1, Ease.sine(glideU));
  const hop = Math.sin(Math.PI * glideU) * 34 + (u < .12 ? (1 - u / .12) * 6 : 0);
  s += `<g transform="translate(${f1(bx)} ${f1(918 - hop)}) scale(.34)">${acorn(0, 0, 1)}</g>`;
  return s;
}
trans(S('m00'), 'leaf', 1.1, { seed: 18 });
cut(S('m00'), t => {
  const lt = t - S('m00');
  const c = camKF(lt, [[0, [960, 600, 1.0]], [3, [940, 790, 1.3]], [20, [980, 800, 1.36]], [24, [960, 700, 1.1]], [26.4, [960, 660, 1.05]]], Ease.sine);
  let s = world(c, [[1, P('meadow') + songCast(t, lt)]]);
  s += songLyrics(lt);
  if (lt > 23.6) s += FX.badge(960, 480, 'MEMORY VERSE', 'Psalm 24:1', pop(t, S('m00') + 23.8, .5), t);
  return s;
});

// ═════════════ NEXT TIME: Turnip's Trading Post ═════════════
function shopScene(t, c, inner, front = '') { return world(c, [[.85, P('shop_back')], [1, inner + P('shop_counter') + front]]); }
function shopCast(t) {
  const slap = t > S('e01') + .5;
  let s = '', fr = '';
  s += A('turnip', t, { x: 1200, y: 760, s: 1.15, look: t > S('e02') - .3 && t < En('e03') ? [-.6, .4] : [-.6, 0] });
  fr += honestScale(1460, 732, Math.sin(t * 1.3) * 2, 1.1);
  fr += A('sammy', t, { x: 820, y: 732, s: 1.0, coin: false, pose: t > S('e04') ? 'stand' : (slap ? 'offer' : 'stand'), mood: t > S('e03') && t < S('e04') ? 'determined' : (t > S('e04') ? 'wonder' : 'excited'), look: t > S('e04') ? [0, 0] : [.8, -.2] });
  if (slap) fr += `<g transform="translate(960 728)">${ICON.pebble(1.3)}</g>` + (t < S('e01') + 1.1 ? FX.dust(t, S('e01') + .5, 960, 730, 4, 81) : '');
  return [s, fr];
}
trans(S('e00'), 'leaf', 1.1, { seed: 21 });
cut(S('e00'), t => { const [a, b] = shopCast(t); const nm = pin(t, S('e00') - .2, S('e00') + 2.6); return shopScene(t, camKF(t, [[S('e00'), [1060, 560, 1.0]], [En('e01'), [1000, 600, 1.15]]]), a, b) + (nm > 0 && STYLE_V2 ? `<g opacity="${f2(nm)}">${V2K.slip(960, 116, 'The next morning...', { size: 44, font: 'IM Fell English', weight: 400, italic: true })}</g>` : nm > 0 ? `<g opacity="${f2(nm)}"><rect x="660" y="60" width="600" height="84" rx="42" fill="#2a1a10" opacity=".55"/>${txt(960, 116, 'The next morning...', { size: 44, font: 'IM Fell English', weight: 400, fill: '#fff7e6', stroke: false, italic: true })}</g>` : ''); });
cut(S('e02'), t => { const [a, b] = shopCast(t); return shopScene(t, camKF(t, [[S('e02'), [1080, 600, 1.4]], [En('e02'), [1100, 600, 1.5]]]), a, b); });
cut(S('e03'), t => { const [a, b] = shopCast(t); return shopScene(t, camKF(t, [[S('e03'), [880, 640, 1.6]], [En('e03'), [870, 640, 1.7]]]), a, b); });
cut(S('e04'), t => { const [a, b] = shopCast(t); return shopScene(t, camKF(t, [[S('e04'), [830, 620, 2.4]], [En('e04'), [830, 625, 2.55]]]), a, b); });
// ═════════════ NEXT TIME teaser: glimpses of Episode 2, "What Is Money, Anyway?" ═════════════
// the banner swoops in big, then tucks into the top-left corner while three glimpses play under a filmic letterbox
function nextBanner(t) {
  const t0 = S('e05'), k = popScale(clamp((t - t0) / .5));
  if (k <= 0) return '';
  const sh = Ease.io(clamp((t - (t0 + .95)) / .45));
  const x = lerp(960, 300, sh), y = lerp(520, 168, sh), sc = lerp(1, .46, sh) * k;
  const band = STYLE_V2 ? `<path d="M-480 -74 H480 L440 0 L480 74 H-480 L-440 0Z" fill="${V2K.PAL.vermDk}"/><path d="M-440 0 H440 L480 74 H-480Z" fill="${V2K.dk(V2K.PAL.vermDk, .2)}"/>` + V2K.card(0, 0, 880, 120, { T: 8, r: 12 }) : `<path d="M-480 -74 H480 L440 0 L480 74 H-480 L-440 0Z" fill="#8a4a34" stroke="${OUT}" stroke-width="6"/>` +
    `<rect x="-440" y="-60" width="880" height="120" rx="12" fill="#fff4dc" stroke="${OUT}" stroke-width="5"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(sc)}) rotate(${f2(-2 * (1 - sh))})">` + band +
    txt(0, -10, 'NEXT TIME on', { size: 40, font: 'Nunito', weight: 900, fill: '#8a5a2a', stroke: false, ls: 6 }) + txt(0, 44, 'LITTLE OAK', { size: 58, fill: '#3b2719', stroke: false, ls: 4 }) + `</g>`;
}
const teaseFrame = (t, svg, t0) => { const k = Ease.out(clamp((t - t0) / .35)); return svg + FX.letterbox(1) + `<rect width="1920" height="1080" fill="#2a1a10" opacity="${f2(.35 * (1 - k))}"/>`; };
const TZ = { g2: () => Wq('n01', 'fox', .42), g3: () => Wq('n01', 'and', .68) };
cut(S('e05'), t => {
  const [a, b] = shopCast(t);
  return `<g style="filter:blur(4px)">${shopScene(t, [900, 600, 1.4], a, b)}</g><rect width="1920" height="1080" fill="#2a1a10" opacity=".35"/>` + nextBanner(t);
});
// 1) "Back Scratchers!": Benny bursts into the Trading Post, arms full
cut(S('n01'), t => {
  const lt = t - S('n01');
  const inner = A('turnip', t, { x: 1200, y: 760, s: 1.15, look: [-.7, .1], mood: 'surprised' });
  const bx = lerp(520, 800, Ease.out(clamp(lt / .8)));
  const front = A('benny', t, { x: bx, y: 1150, s: 1.6, carry: 'scratchers', mood: 'excited', tilt: Math.sin(lt * 9) * 2 * (1 - clamp(lt / .8)) });
  return teaseFrame(t, shopScene(t, camKF(t, [[S('n01'), [960, 700, 1.1]], [TZ.g2(), [980, 690, 1.16]]], Ease.sine), inner, front), S('n01')) + nextBanner(t);
});
// 2) "Fox Bucks!": Felix cranks his printing press on the square, bills fluttering out
cut(Wq('n01', 'fox', .42) - .15, t => {
  const st = { state: 'run', t, placard: true };
  let inner = PROP.press(SQ.cartX, SQ.cartY, SQ.cartS, st);
  inner += A('felix', t, { x: SQ.cartX - 360, y: 1010, s: 1.05, pose: 'present', mood: 'sly', toothGlint: .6, look: [.5, -.2] });
  const c = camKF(t, [[TZ.g2() - .15, [1360, 720, 1.18]], [TZ.g3(), [1380, 700, 1.27]]], Ease.sine);
  return teaseFrame(t, squareScene(t, c, inner, { noCart: true }), TZ.g2() - .15) + nextBanner(t);
});
// 3) "...and a very serious goose!" then the HONK
function gooseShot(t, honk) {
  const inner = A('goose', t, { x: 900, y: 1010, s: 1.0, pose: honk ? 'honk' : 'idle', mood: honk ? 'alarm' : 'stern', look: honk ? [0, -.4] : [.2, 0] });
  return inner;
}
cut(Wq('n01', 'and', .68) - .1, t => {
  const c = camKF(t, [[TZ.g3() - .1, [910, 790, 1.4]], [En('n01'), [905, 770, 1.52]]], Ease.sine);
  return teaseFrame(t, squareScene(t, c, gooseShot(t, false), { noCart: true }), TZ.g3() - .1) + nextBanner(t);
});
cut(S('n02'), t => {
  const lt = t - S('n02'), honk = lt < .9;
  const sk = shake(t, S('n02'), 7, .45);
  const c = camKF(t, [[S('n02'), [910, 740, 1.55]], [En('n02'), [910, 750, 1.66]]], Ease.sine);
  return teaseFrame(t, `<g transform="translate(${f1(sk[0])} ${f1(sk[1])})">${squareScene(t, c, gooseShot(t, honk), { noCart: true })}</g>`, S('n02') - 1) + nextBanner(t);
});
// 4) the title: What Is Money, Anyway?  (Episode 2)
trans(S('n03'), 'dip', .5, { col: '#fff4d6' });
cut(S('n03'), t => {
  const [a, b] = shopCast(t);
  let s = `<g style="filter:blur(5px)">${shopScene(t, [900, 600, 1.3], a, b)}</g><rect width="1920" height="1080" fill="#2a1a10" opacity=".4"/>`;
  const p = pop(t, S('n03'), .5);
  s += FX.parch(960, 540, 1140, 400, txt(0, -112, 'NEXT TIME  ·  EPISODE 2', { size: 40, font: 'Nunito', fill: '#3f7f86', stroke: false, ls: 6 }) +
    txt(0, -6, 'What Is Money,', { size: 84, fill: '#6b3f12', stroke: false }) + txt(0, 88, 'Anyway?', { size: 84, fill: '#6b3f12', stroke: false }) +
    `<g transform="translate(-430 110)">${ICON.pebble(1)}</g><g transform="translate(-300 130)">${coin(0, 0, 26)}</g><g transform="translate(380 116)">${foxBuck(0, 0, .8, -8)}</g>`, p);
  return s;
});

// ═════════════ GROWN-UPS' MOMENT (golden evening) ═════════════
function eveCast(t, o = {}) {
  let s = '';
  s += A('grandpa', t, { x: 700, y: 935, s: .95, look: o.look || [.15, .05], smile: true, lid: .3 });
  if (!o.noKids) {
    s += A('hazel', t, { x: 1250, y: 940, s: .9, f: -1, pose: 'book', mood: 'happy', look: [-.4, 0] });
    s += A('benny', t, { x: 1420, y: 945, s: .88, f: -1, pose: 'idle', mood: 'sleep' });
    s += A('sammy', t, { x: 1380, y: 590, s: .8, f: -1, pose: 'stand', mood: 'sleep' });
  }
  return s;
}
trans(S('e06'), 'fade', 1.2);
cut(S('e06'), t => oakScene(t, camKF(t, [[S('e06'), [1000, 600, 1.0]], [S('e07') + 4, [900, 680, 1.35]]]), eveCast(t), { ev: 1, rays: .6 }));
cut(S('e07') + 4, t => {
  let s = oakScene(t, camKF(t, [[S('e07') + 4, [900, 680, 1.35]], [En('e07'), [940, 650, 1.45]]]), eveCast(t, { look: [.25, .1] }), { ev: 1, rays: .6 });
  // six things good stewards learn to do, timed to his words
  const vb = [['work', ICON.gloves], ['give', ICON.give], ['save', ICON.piggy], ['spend', ICON.seedcake], ['invest', ICON.bank], ['build', ICON.house]];
  const fade = 1 - prog(t, Wq('e07', 'blessing', .5) - .4, Wq('e07', 'blessing', .5) + .2);
  if (fade > 0) vb.forEach(([w, ic], i) => {
    const p = pop(t, Wq('e07', w, .2 + i * .03) - .15, .4); if (p <= 0) return;
    const x = 410 + i * 220, y = 170;
    s += `<g transform="translate(${x} ${y}) scale(${f2(popScale(p))})" opacity="${f2(fade)}">${iconSeal(74, 5)}${ic(1)}${STYLE_V2 ? V2K.slip(0, 118, w, { size: 34 }) : txt(0, 118, w, { size: 36, font: 'Nunito', fill: '#fff7e6', sw: 7 })}</g>`;
  });
  // style 2 also takes the second "little" ("Little by little"): the first is "Little Oak", which made the share card
  // never show and the closing line come in early (style 1 is kept as it was)
  const nthL = STYLE_V2 ? 1 : 0;
  const sh = pin(t, Wq('e07', 'subscribing', .7) - .2, Wq('e07', 'little', .9, nthL) - .2);
  if (sh > 0) s += `<g opacity="${f2(sh)}">${STYLE_V2 ? V2K.card(1430, 820, 700, 120, { T: 8, r: 40 }) : `<rect x="1080" y="760" width="700" height="120" rx="60" fill="#fff7e2" stroke="${OUT}" stroke-width="5"/>`}<g transform="translate(1150 820) scale(.7)">${ICON.gift(1)}</g>${txt(1470, 836, 'Share it with a family you love', { size: 38, font: 'Nunito', fill: '#6b3f12', stroke: false })}</g>`;
  const ll = pop(t, Wq('e07', 'little', .9, nthL) - .2, .6);
  if (ll > 0) s += `<g opacity="${f2(ll)}">${STYLE_V2 ? V2K.slip(960, 980, 'Little by little, faithful and true...', { size: 54, font: 'Caveat', weight: 700 }) : txt(960, 980, 'Little by little, faithful and true...', { size: 54, font: 'Caveat', weight: 700, fill: '#fff7e6', sw: 9 })}</g>`;
  return s;
});
cut(S('e08'), t => {
  // the mustard plant on Grandpa's shell: close and swaying
  let s = oakScene(t, camKF(t, [[S('e08'), [760, 640, 2.0]], [En('e08') + .6, [740, 620, 2.2]]]), eveCast(t), { ev: 1, rays: .8 });
  s += `<g opacity="${f2(pop(t, S('e08'), .4))}">${STYLE_V2 ? V2K.slip(960, 150, '...that’s how a mustard seed grows!', { size: 56, font: 'Caveat', weight: 700 }) : txt(960, 150, '...that’s how a mustard seed grows!', { size: 58, font: 'Caveat', weight: 700, fill: '#ffe08a', sw: 9 })}</g>`;
  return s;
});

// ═════════════ END: sunset pullback, logo ═════════════
cut(S('z00'), t => {
  const lt = t - S('z00');
  const c = camKF(lt, [[0, [760, 620, 2.2]], [4.2, [960, 420, .78]]], Ease.io);
  let s = oakScene(t, c, eveCast(t), { ev: 1, rays: 1 });
  const lg = pop(t, S('z00') + 3.6, .9);
  if (lg > 0) {
    s += `<rect width="1920" height="1080" fill="#2a1408" opacity="${f2(lg * .55)}"/>`;
    s += `<g transform="translate(960 420) scale(${f2(popScale(lg))})">`;
 // oak-leaf emblem (style 2: an ochre seal with a flat two-tone oak leaf; the wordmark printed like the title card)
    if (STYLE_V2) {
      const P = V2K.PAL;
      s += V2K.seal(120, { col: P.ochreDk }) + `<path d="M-6 66 V-60" stroke="${P.mossDk}" stroke-width="7" stroke-linecap="round" transform="rotate(-18)"/>` + GEO.leaf(-4, 8, 2.1, -18, P.moss) + `<g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g>`;
      const w1 = textW('LITTLE', 132), w2 = textW('OAK', 132), gap = 46, x0 = -(w1 + gap + w2) / 2;
      s += V2K.word(x0 + w1 / 2, 262, 'LITTLE', { size: 132, depth: 12, rim: P.milk }) + V2K.word(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, depth: 12, rim: P.milk });
    } else {
    s += `<circle r="120" fill="url(#gGold)" stroke="${OUT}" stroke-width="7"/><circle r="100" fill="#fbf1d6" stroke="#c9961e" stroke-width="4"/>`;
    s += `<g transform="translate(-6 -6) rotate(-18)"><path d="M0 70 V-74" stroke="#4f7a32" stroke-width="7"/><path d="M0 -84 C16 -84 22 -70 16 -60 C34 -64 42 -48 30 -38 C48 -38 54 -18 38 -10 C56 -6 58 16 40 20 C52 30 46 50 26 44 C22 56 8 62 0 60 C-8 62 -22 56 -26 44 C-46 50 -52 30 -40 20 C-58 16 -56 -6 -38 -10 C-54 -18 -48 -38 -30 -38 C-42 -48 -34 -64 -16 -60 C-22 -70 -16 -84 0 -84Z" fill="#7ab85a" stroke="${OUT}" stroke-width="4.5"/><path d="M0 -60 V56 M0 -30 L22 -44 M0 -30 L-22 -44 M0 0 L28 -10 M0 0 L-28 -10 M0 26 L22 18 M0 26 L-22 18" stroke="#4f7a32" stroke-width="3.5" fill="none"/></g><g transform="translate(46 56) scale(.42)">${acorn(0, 0, 1)}</g>`;
    { const w1 = textW('LITTLE', 132), w2 = textW('OAK', 132), gap = 46, x0 = -(w1 + gap + w2) / 2;
      s += txt(x0 + w1 / 2, 262, 'LITTLE', { size: 132, fill: '#ffe28a', sw: 18 }) + txt(x0 + w1 + gap + w2 / 2, 262, 'OAK', { size: 132, fill: '#ffe28a', sw: 18 }); }
    }
    s += `</g>`;
    const n = pop(t, S('z00') + 5.2, .6);
    if (n > 0 && STYLE_V2) s += `<g opacity="${f2(n)}">${V2K.slip(960, 880, 'Next: Episode 2 · What Is Money, Anyway?', { size: 38 })}${V2K.T(960, 950, 'Little by little, faithful and true.', { size: 42, font: 'Caveat', weight: 700, fill: '#ffe9a0' })}</g>`;
    else if (n > 0) s += `<g opacity="${f2(n)}">${txt(960, 880, 'Next: Episode 2 · What Is Money, Anyway?', { size: 40, font: 'Nunito', fill: '#fff7e6', sw: 7 })}${txt(960, 950, 'Little by little, faithful and true.', { size: 40, font: 'Caveat', weight: 700, fill: '#ffe9a0', sw: 6 })}</g>`;
  }
  const out = prog(t, En('z00') - 1.2, En('z00'), Ease.sine);
  if (out > 0) s += `<rect width="1920" height="1080" fill="#000" opacity="${f2(out)}"/>`;
  return s;
});
