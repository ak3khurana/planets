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
  return A('owl', t, { x, y, s: 1.25, pose, look: o.look || [.5, -.1], wink: o.wink, tilt: o.tilt, mood: o.mood }) + (swoop < 1 ? FX.feathers(t, S('o00') + .2, x, y - 200, 5, 21) : '');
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
// o01 / o01a / o01b: "Whooo's ready to go deeper?" — "Me! Wait. How deep? I can't swim!" (Benny, off-screen left):
// Hoot turns his head right round toward the voice, holds, then turns back with a chuckle: "Not that kind of deep, Benny."
function p2owlBack(k) {   // the back of Hoot's head, centred on 0,0 (rig units)
  let s = `<ellipse rx="70" ry="56" fill="#c9955a"/>` + STYLE.lune(0, 0, 70, 56, 330, 125, '#a7743f') + STYLE.lune(0, 0, 68, 54, 178, 262, '#d9ad73');
  for (let r = 0; r < 3; r++) for (let c = -3; c <= 3; c++) { const x = c * 18 + (r % 2) * 9, y = -22 + r * 18; if (Math.abs(x) < 56 - r * 6) s += `<path d="M${x - 8} ${y}Q${x} ${y + 9} ${x + 8} ${y}" stroke="#a7743f" stroke-width="3" fill="none" opacity=".7"/>`; }
  return s + `<path d="M-6 -50Q0 0 -4 52M6 -50Q2 0 6 52" stroke="#86583a" stroke-width="3" fill="none" opacity=".45"/>`;
}
function p2owlTurn(t, q, o) {
  const owl = owlAt(t, o);
  if (q <= 0) return owl;
  const k = 1.25, br = Math.sin(t * 1.8) * 2, hx = LIB.ox, hy = LIB.oy + (-196 + br) * k, id = uid('p2oh');
  let s = owl + `<clipPath id="${id}"><ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(72 * k)}" ry="${f1(58 * k)}"/></clipPath>`;
  s += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(71 * k)}" ry="${f1(57 * k)}" fill="#c9955a"/><g clip-path="url(#${id})">`;
  const sf = Math.max(.001, 1 - q), sb = Math.max(.001, q), D = 90 * k;
  if (q < 1) s += `<g transform="translate(${f1(hx - q * D)} 0) scale(${f2(sf)} 1) translate(${f1(-hx)} 0)">${owl}</g>`;
  s += `<g transform="translate(${f1(hx + (1 - q) * D)} ${f1(hy)}) scale(${f2(sb * k)} ${f2(k)})">${p2owlBack(k)}</g>`;
  return s + `</g>`;
}
cut(S('o01'), t => {
  const c = camKF(t, [[S('o01'), [960, 600, 1.05]], [S('o01a') - .2, [760, 630, 1.3]], [En('o01b'), [760, 640, 1.34]]]);
  const turn0 = S('o01a') + .05, back0 = S('o01b') - .4;
  const q = t < back0 ? Ease.io(clamp((t - turn0) / .35)) : 1 - Ease.io(clamp((t - back0) / .4));
  const chuckle = t > back0 + .3 && t < p2pe('o01b', 1, .18) + .5;
  const o = { pose: chuckle ? 'idle' : 'gesture', look: q > .5 ? [-1, -.1] : [.5, -.1], tilt: chuckle ? Math.sin((t - back0) * 14) * 4 : 0 };
  let s = libScene(t, c, deskProps(t) + (chuckle ? owlAt(t, Object.assign(o, { mood: 'joy' })) : p2owlTurn(t, q, o)));
  // "For Saplings & Oaks" tag, then the surprise gift for Sprouts
  const a = pin(t, p2ph('o01b', 2, .22) + .4, p2ph('o01b', 5, .66));
  if (a > 0 && STYLE_V2) s += `<g opacity="${f2(a)}">${tile(1380, 300, 640, 190, `<g transform="translate(-230 0)">${V2K.seal(56, { face: STYLE.mix(STYLE.PAL.sageLit, STYLE.PAL.milk, .55) })}<g transform="translate(0 4) scale(1.25)">${sproutV2()}</g></g>` + txt(50, -18, 'For Saplings & Oaks', { size: 40, fill: '#6b3f12', stroke: false }) + txt(50, 36, '(and curious grown-ups)', { size: 30, font: 'Nunito', fill: '#2a86b8', stroke: false }), 1)}</g>`;
  else if (a > 0) s += `<g opacity="${f2(a)}">${tile(1380, 300, 640, 190, `<g transform="translate(-230 0)"><circle r="56" fill="#e8f0d8" stroke="${OUT}" stroke-width="4"/><path d="M0 40 V-10" stroke="#5f9a3c" stroke-width="8"/><path d="M0 -6 q-36 -8 -40 -40 q30 2 40 40z M0 -16 q34 -14 38 -44 q-30 4 -38 44z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>` + txt(50, -18, 'For Saplings & Oaks', { size: 40, fill: '#6b3f12', stroke: false }) + txt(50, 36, '(and curious grown-ups)', { size: 30, font: 'Nunito', fill: '#2a86b8', stroke: false }), 1)}</g>`;
  const g = pop(t, p2ph('o01b', 6, .77) + .85 - .2);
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
// the Old Oak after Act Two: Grandpa's fence (gaps until Felix brings the sticks back), the leaf pile, Sammy's swing
function p2oakDress(t, o = {}) {
  const th = 2.5 * Math.sin(t * 1.3) + (o.sway || 0), r = th * Math.PI / 180;
  const L = [P2SW.lx + P2SW.L * Math.sin(r), P2SW.ly + P2SW.L * Math.cos(r)], R = [P2SW.rx + P2SW.R * Math.sin(r), P2SW.ry + P2SW.R * Math.cos(r)];
  return { back: p2garden(o.miss || P2F.gaps) + (o.noPile ? '' : p2leafPile(t, P2SW.pile[0], P2SW.pile[1], 1)), swing: o.noSwing ? '' : p2homeSwing(L, R, [1, 1]), L, R };
}
// the ENTRUSTED TO ME label Benny slaps on Grandpa's shell
function p2label(x, y, k = 1, rot = -8) {
  const P = STYLE.PAL;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${f2(k)})"><path d="M-114 -48H114V48H-114Z" fill="${P.barkDk}" opacity=".18" transform="translate(4 5)"/><path d="M-114 -48H114V48H-114Z" fill="${P.milk}"/><path d="M-114 -48H114V-39H-114Z" fill="${P.coral}"/><path d="M-114 37H114V48H-114Z" fill="${P.paper2}"/>` +
    `<text x="0" y="-4" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="36" fill="${P.vermDk}">ENTRUSTED</text><text x="0" y="31" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="36" fill="${P.inkSoft}">TO ME</text></g>`;
}
function chalCast(t) {
  let s = '';
  const D = p2oakDress(t);
  s += D.back + D.swing;
  const cast = { hazel: 760, benny: 1060, sammy: 1340 };
  const lm = lookMap(t, cast);
  s += A('hazel', t, { x: 760, y: 935, s: 1.0, pose: t > S('k03') && t < En('k03') ? 'stickers' : 'clip', look: lm.hazel, mood: 'happy' });
  s += A('benny', t, { x: 1060, y: 940, s: .98, pose: t > S('k02') && t < En('k02') ? 'point' : 'idle', look: lm.benny, mood: 'happy' });
  const tagS = t > Wq('k04', 'scarf', .5) - .1, tagB = t > Wq('k04', 'beak', .85) - .1;
  s += A('sammy', t, { x: 1340, y: 935, s: 1.05, f: -1, pose: 'stand', look: lm.sammy, mood: t > S('k04') ? 'excited' : 'happy', tagOnBeak: tagB ? 1 : 0 });
  if (tagS) s += godTag(1330, 830, .5, 14, { op: 1 });
  return s;
}
// k05–k09: Benny labels Grandpa. "Well then, son... you'd better carry me home." Benny heaves; Grandpa doesn't budge.
const P2GK = { gx: 430, gy: 935, gs: .8, bx: 178, lab: [292, 806] };
function p2chalEnd(t) {
  const tag = p2sx('k05', 'tag', 0, .33), st = [p2sx('k08', 'strain', 0, .1), p2sx('k08', 'strain', 1, .5)];
  const D = p2oakDress(t);
  let s = D.back + D.swing;
  // Hazel and Sammy watch from the right
  s += A('hazel', t, { x: 1010, y: 935, s: 1.0, f: -1, pose: 'clip', mood: t > S('k08') ? 'smug' : 'happy', look: [-1, 0] });
  s += A('sammy', t, { x: 1190, y: 935, s: 1.05, f: -1, pose: 'stand', look: [-1, -.1], mood: t > S('k09') ? 'joy' : t > S('k07') ? 'excited' : 'happy', tagOnBeak: 1 }) + godTag(1180, 830, .5, 14, { op: 1 });
  // Grandpa: turns his head slowly to read the label on his back, then the twinkle
  let gl = [1, 0], hdx = 0, lid, brow = 0, happy = false, closed = false;
  if (t > tag + .2 && t < S('k07')) { const u = Ease.io(clamp((t - tag - .4) / 1.6)); gl = [lerp(1, -1, u), lerp(0, .35, u)]; hdx = -26 * u; lid = .3 * u; }
  if (t > S('k07') - .1 && t < S('k08')) { gl = [-1, .1]; hdx = -14; brow = t > p2ph('k07', 1, .4) ? .6 : 0; }
  if (t > S('k08')) { happy = true; gl = [1, 0]; }
  s += A('grandpa', t, { x: P2GK.gx, y: P2GK.gy, s: P2GK.gs, look: gl, headDx: hdx, lid, browLift: brow, happy, closed });
  if (t > tag - .02) { const k = popScale(clamp((t - tag) / .25)); s += p2label(P2GK.lab[0], P2GK.lab[1], .72 * k + .001, -10); if (t - tag < .4) s += FX.star(P2GK.lab[0] + 40, P2GK.lab[1] - 30, 12 * (1 - (t - tag) / .4), 1); }
  // Benny
  let bx, by = 940, f = 1, pose = 'idle', mood = 'happy', look = [.6, 0], rot = 0, fog = 0, sweat = '';
  if (t < tag) { const u = Ease.out(clamp((t - S('k05')) / .45)); bx = lerp(1500, P2GK.bx, u); pose = u < 1 ? 'excited' : 'reach'; mood = 'determined'; if (u < 1) sweat += p2speed(bx + 60, 800, -1, 0, 120, 1 - u, 3); }
  else if (t < S('k08')) { bx = P2GK.bx; pose = t < tag + .35 ? 'reach' : 'idle'; mood = t > S('k06') ? 'cocky' : 'happy'; look = t > S('k07') ? [.8, -.2] : [.5, -.3]; if (t > S('k07') + .3) mood = 'surprised'; }
  else if (t < S('k09')) {
    const a = t - S('k08'), heave = Math.max(p2hump(t, st[0] - .05, st[0] + .7), p2hump(t, st[1] - .05, st[1] + .8));
    bx = P2GK.bx - 6 + Math.sin(t * 40) * 3 * heave; pose = 'reach'; mood = 'determined'; rot = 14 + heave * 10; fog = clamp(a / 1.6); look = [1, 0];
    sweat += p2sweat(bx - 30, 660 + (a * 60) % 40, .9, heave) + p2sweat(bx + 44, 650 + (a * 50 + 20) % 40, .8, heave * .8);
  } else { bx = P2GK.bx - 20; pose = 'flop'; mood = 'flop'; fog = 1; look = [0, 0]; }
  s += A('benny', t, { x: bx, y: by, s: .95, f, pose, mood, look, rot });
  if (fog > 0 && pose !== 'flop') s += `<g transform="translate(${f1(bx)} ${by}) rotate(${f2(rot)}) scale(.95)">${p2lensFog(fog, p2bennyDy(t, pose))}</g>`;
  return s + sweat;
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
cut(S('k05'), t => oakScene(t, camKF(t, [[S('k05'), [760, 780, 1.4]], [S('k08'), [740, 785, 1.48]]]), p2chalEnd(t), { rays: .4 }));
cut(S('k08'), t => oakScene(t, camKF(t, [[S('k08'), [520, 800, 1.6]], [En('k09') + .5, [510, 805, 1.68]]]), p2chalEnd(t), { rays: .4 }));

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
  return teaseFrame(t, squareScene(t, c, inner, { noCart: true, grade: true }), TZ.g2() - .15) + nextBanner(t);
});
// 3) "...and a very serious goose!" then the HONK
function gooseShot(t, honk) {
  const inner = A('goose', t, { x: 900, y: 1010, s: 1.0, pose: honk ? 'honk' : 'idle', mood: honk ? 'alarm' : 'stern', look: honk ? [0, -.4] : [.2, 0] });
  return inner;
}
cut(Wq('n01', 'and', .68) - .1, t => {
  const c = camKF(t, [[TZ.g3() - .1, [910, 790, 1.4]], [En('n01'), [905, 770, 1.52]]], Ease.sine);
  return teaseFrame(t, squareScene(t, c, gooseShot(t, false), { noCart: true, grade: true }), TZ.g3() - .1) + nextBanner(t);
});
cut(S('n02'), t => {
  const lt = t - S('n02'), honk = lt < .9;
  const sk = shake(t, S('n02'), 7, .45);
  const c = camKF(t, [[S('n02'), [910, 740, 1.55]], [En('n02'), [910, 750, 1.66]]], Ease.sine);
  return teaseFrame(t, `<g transform="translate(${f1(sk[0])} ${f1(sk[1])})">${squareScene(t, c, gooseShot(t, honk), { noCart: true, grade: true })}</g>`, S('n02') - 1) + nextBanner(t);
});
// 3b) n02a: "Will Little Oak fall for Felix's Fox Bucks?!" — Fox Bucks rain on the square; Sammy looks up, beak open
cut(S('n02a'), t => {
  const lt = t - S('n02a');
  let inner = PROP.press(SQ.cartX, SQ.cartY, SQ.cartS, { state: 'run', t, placard: true });
  inner += A('felix', t, { x: SQ.cartX - 360, y: 1010, s: 1.05, pose: 'present', mood: 'sly', toothGlint: .6, look: [-.6, -.2] });
  for (let i = 0; i < 16; i++) { const a = (lt + i * .41) % 3.4, x = 560 + (i * 191) % 940 + Math.sin(a * 2 + i) * 40, y = 120 + a * 290; if (y < 980) inner += foxBuck(x, y, .5, Math.sin(a * 3 + i) * 28); }
  const c = camKF(t, [[S('n02a'), [1180, 680, 1.1]], [En('n02a'), [1160, 670, 1.16]]], Ease.sine);
  let sv = squareScene(t, c, inner, { noCart: true, grade: true });
  const end = p2pe('n02a', 0, .95);
  sv += A('sammy', t, { x: 520, y: 1110, s: 1.9, pose: 'stand', mood: t > end - .9 ? 'worried' : 'wonder', look: [.6, -1], wingA: t > end - .9 ? 100 : undefined, tilt: -6 });
  const q = pop(t, end - .7, .4);
  if (q > 0 && STYLE_V2) sv += `<g transform="translate(790 500) scale(${f2(popScale(q))}) rotate(8)">${V2K.word(0, 0, '?!', { size: 150, depth: 10, rim: V2K.PAL.milk })}</g>`;
  return teaseFrame(t, sv, S('n02a')) + nextBanner(t);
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
  const D = p2oakDress(t);
  let s = D.back + D.swing;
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

// ═════════════ SUNSET SURPRISE (x00–x09) ═════════════
// Felix tiptoes back with the fence sticks and plants them, one per clack, muttering; tries Sammy's swing, hums the
// memory verse off-key, catches us watching ("It's on loan."); Grandpa takes his shortcut: into a knothole, down the
// root-slide ("Wheeeee!"), up beside the swing with his tea. Felix tumbles into the leaves. "Evening, Felix. ...Shortcut."
let _p2k3 = null;
function p2K3() {
  if (_p2k3) return _p2k3;
  const c1 = p2sx('x00', 'clack', 0, .44), c2 = p2sx('x00', 'clack', 1, .75);
  return (_p2k3 = {
    tip: p2sx('x00', 'e1_tiptoe', 0, .06), plant: [c1, c2, p2ph('x01', 0, .02) + .45, p2ph('x01', 1, .45) + .35, p2ph('x01', 2, .75) + .3],
    spin: p2sx('x02', 'spin_swing', 0, .5), freeze: p2sx('x04', 'freeze', 0, .1), thud: p2sx('x06', 'thud', 0, .2),
    slide: p2sx('x07', 'e1_slide_down', 0, 0), pop: p2sx('x08', 'pop', 0, .12), rustle: p2sx('x08', 'e1_rustle', 0, .44),
  });
}
const P2X = { knot: [936, 930], exitX: 1150, gx: 1090 };
// the swing under Felix: still until he sits, swinging, frozen mid-air when he sees us, then on again
function p2xSwingTh(t, K) {
  if (t < K.spin) return 2 * Math.sin(t * 1.3);
  const A = 17 * Ease.out(clamp((t - K.spin) / 1.5)), th = A * Math.sin(Math.PI * .9 * (t - K.spin));
  if (t < K.freeze) return th;
  const thF = 17 * Math.sin(Math.PI * .9 * (K.freeze - K.spin)), un = p2pe('x05', 1, .9) + .35;
  if (t < un) return thF;
  const decay = t > K.rustle ? Math.exp(-(t - K.rustle) * .5) : 1;
  return thF * Math.cos(Math.PI * .9 * (t - un)) * decay * (t > En('x09') ? Math.exp(-(t - En('x09')) * .4) : 1) + (t > En('x09') ? 2 * Math.sin(t * 1.3) * clamp(t - En('x09')) : 0);
}
function p2xSwing(t, K) {
  const th = p2xSwingTh(t, K), r = th * Math.PI / 180;
  const L = [P2SW.lx + P2SW.L * Math.sin(r), P2SW.ly + P2SW.L * Math.cos(r)], R = [P2SW.rx + P2SW.R * Math.sin(r), P2SW.ry + P2SW.R * Math.cos(r)];
  return { th, L, R, c: [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2] };
}
// a knothole at the foot of the Old Oak (his shortcut's door), and the root hole it comes out of by the swing
const p2knothole = (x, y, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><path d="M-52 4C-56 -40 -34 -76 0 -78C34 -76 56 -40 52 4Z" fill="${STYLE.PAL.barkDk}"/><path d="M-40 4C-42 -30 -26 -60 0 -62C26 -60 42 -30 40 4Z" fill="#2b1a14"/><path d="M-52 4C-56 -40 -34 -76 0 -78L-2 -64C-28 -60 -42 -32 -40 4Z" fill="${STYLE.PAL.bark}"/></g>`;
function p2rootHole(x, y, k = 1, open = 1) {
  if (open <= 0) return '';
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k * open)} ${f2(k)})"><ellipse rx="150" ry="24" fill="${STYLE.PAL.woodDk}"/><ellipse cy="2" rx="128" ry="17" fill="#2b1a14"/>${[-130, -70, 0, 70, 130].map((dx, i) => `<ellipse cx="${dx}" cy="${-14 + (i % 2) * 4}" rx="22" ry="10" fill="${i % 2 ? STYLE.PAL.wood : STYLE.PAL.woodLit}"/>`).join('')}</g>`;
}
// the cutaway: a cross-section of the ground under the Old Oak with the spiral root-slide (path shared with Grandpa)
function p2slidePt(u) {
  if (u < .62) { const v = u / .62, a = v * Math.PI * 2 * 2.25; return [700 + Math.sin(a) * 190 * (1 - v * .15), 380 + v * 420 + Math.sin(a + Math.PI / 2) * 38]; }
  const v = (u - .62) / .38, P0 = p2slidePt(.6199), P1 = [1050, 1010], P2 = [1620, 360];
  return [(1 - v) * (1 - v) * P0[0] + 2 * v * (1 - v) * P1[0] + v * v * P2[0], (1 - v) * (1 - v) * P0[1] + 2 * v * (1 - v) * P1[1] + v * v * P2[1]];
}
definePlate('p2_slide_cut', { x: 0, y: 0, w: 1920, h: 1080 }, () => {
  const P = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit;
  let s = `<rect width="1920" height="360" fill="#f3b98a"/><rect y="150" width="1920" height="210" fill="#f6cf98"/><circle cx="1500" cy="250" r="90" fill="#fbe3a6"/>`;
  // the soil in calm, greyed earth tones, so the honey slide is the one bright thing down here
  const soil = ['#ad9078', '#9c8069', '#8a705c'];
  s += `<rect y="360" width="1920" height="720" fill="${soil[0]}"/><rect y="560" width="1920" height="520" fill="${soil[1]}"/><rect y="820" width="1920" height="260" fill="${soil[2]}"/>`;
  for (let i = 0; i < 40; i++) { const x = (i * 211) % 1920, y = 400 + (i * 137) % 640; s += `<ellipse cx="${x}" cy="${y}" rx="${10 + i % 4 * 5}" ry="${6 + i % 3 * 3}" fill="${i % 2 ? dk(soil[1], .16) : lit(soil[0], .12)}" opacity=".7"/>`; }
  // the roots, spreading under the ground
  for (const [x1, y1, x2, y2, x3, y3, w] of [[640, 360, 420, 520, 200, 700, 46], [760, 360, 900, 600, 860, 900, 40], [560, 380, 300, 460, 60, 520, 30], [820, 370, 1200, 470, 1500, 640, 34], [700, 380, 620, 700, 700, 1000, 30]]) s += `<path d="M${x1} ${y1}Q${x2} ${y2} ${x3} ${y3}" stroke="${P.woodDk}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="M${x1 - 4} ${y1}Q${x2 - 4} ${y2 - 6} ${x3 - 4} ${y3}" stroke="${P.wood}" stroke-width="${w * .35}" fill="none" stroke-linecap="round"/>`;
  // grass line and the foot of the trunk (cut away), the swing's ground on the right
  s += `<path d="M0 352H1920V372H0Z" fill="${P.moss}"/><path d="M0 346H1920V356H0Z" fill="${P.sage}"/>`;
  s += `<path d="M420 360C460 220 480 60 470 -20H980C970 60 990 220 1040 360Z" fill="${P.wood}"/><path d="M800 360C800 200 790 60 800 -20H980C970 60 990 220 1040 360Z" fill="${P.woodDk}"/><path d="M470 -20H560C552 120 560 260 540 360H420C460 220 480 60 470 -20Z" fill="${P.woodLit}"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${520 + i * 80} 0C${510 + i * 80} 120 ${530 + i * 80} 240 ${520 + i * 80} 340" stroke="${dk(P.wood, .16)}" stroke-width="5" fill="none" opacity=".6"/>`;
  s += `<path d="M560 360C560 300 600 262 640 262C680 262 720 300 720 360Z" fill="#2b1a14"/>`;
  // the slide: a polished honey tube with a lit rim
  let d = ''; for (let i = 0; i <= 160; i++) { const [x, y] = p2slidePt(i / 160); d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); }
  s += `<path d="${d}" stroke="${P.ochreDk}" stroke-width="64" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${P.honey}" stroke-width="48" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${P.honeyLit}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-6 -8)" opacity=".8"/>`;
  s += `<path d="M1540 360C1540 320 1580 300 1620 300C1660 300 1700 320 1700 360Z" fill="#2b1a14"/>`;
  // the swing's strings coming down into the top right (where he comes out)
  s += `<path d="M1760 -10V250M1880 -10V250" stroke="#a58a58" stroke-width="5"/><path d="M1740 252H1900V266H1740Z" fill="${P.greyL}"/>`;
  return s;
}, 1.0);
function p2slideFrame(t) {
  const t0 = S('x07') - .2, t1 = S('x08') + .12, u = clamp((t - t0) / (t1 - t0)), v = Ease.in(u) * .85 + u * .15;
  const [x, y] = p2slidePt(v), [x2, y2] = p2slidePt(Math.min(1, v + .01)), ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
  let s = P('p2_slide_cut');
  s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(ang)})">` + A('grandpa', t, { x: -92, y: 46, s: .46, happy: true, headRot: -10 }) + `</g>`;
  s += p2speed(x, y, Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180), 90, 1, 3);
  return s;
}
// Felix sitting on the swing (his rig only stands): the body is clipped at the seat, the legs dangle over its front
// edge and kick with the swing. Local frame: origin on the seat top, y down.
function p2felixSit(t, fo, kick = 0) {
  const id = uid('p2fs'), sh = 'M-18 6Q-20 -4 -8 -7Q8 -9 16 -2Q20 2 18 6Z';
  const leg = (hx, kx, col, w) => { const ax = kx - 4 - kick, ay = 60; return `<path d="M${hx} -5L${kx} 0L${f1(ax)} ${ay}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${f1(ax - 8)} ${ay + 5}) scale(-1 1) rotate(${f2(-kick * 1.2)})"><path d="${sh}" fill="#33241f"/><path d="M-16 -1Q-14 -6 -6 -6.5Q4 -7.5 10 -4Q2 -4.5 -6 -3.5Q-12 -3 -16 -1Z" fill="#54403a"/></g>`; };
  return leg(8, -24, '#45291d', 12) + `<clipPath id="${id}"><path d="M-200 -400H200V3H-200Z"/></clipPath><g clip-path="url(#${id})">${A('felix', t, { ...fo, x: 0, y: 77, s: .95, f: -1, rot: 0 })}</g>` + leg(-10, -44, '#553828', 13);
}
// Felix with the fence sticks (the ones he has not planted yet are in his arms)
function p2sunsetCast(t, o = {}) {
  const K = p2K3(), pl = K.plant;
  let planted = 0; for (const tp of pl) if (t >= tp) planted++;
  const miss = P2F.gaps.slice(planted);
  const D = p2oakDress(t, { miss, noSwing: true, noPile: true });
  let s = D.back;
  let felixBack = '', felixFront = '', pileOver = '';
  // the knothole and the root hole
  s += p2knothole(P2X.knot[0], P2X.knot[1], 1);
  const holeOpen = t > K.pop - .25 ? clamp((t - K.pop + .25) / .2) : 0;
  s += p2rootHole(P2X.exitX, 942, .8, holeOpen);
  // the swing
  const sw = p2xSwing(t, K);
  s += p2homeSwing(sw.L, sw.R, [1, 1]);
  // Grandpa: steps into the knothole (x06), pops out of the root hole by the swing (x08)
  if (t > S('x06') - .5 && t < S('x07')) {
    const a = t - K.thud;
    if (a < 0) s += A('grandpa', t, { x: 600, y: 935, s: .8, look: [0, 0], smile: true, lid: .25 });
    else if (a < .35) { const id = uid('p2kh'), u = a / .35; s += `<clipPath id="${id}"><path d="M${P2X.knot[0] - 40} ${P2X.knot[1] + 4}C${P2X.knot[0] - 42} ${P2X.knot[1] - 30} ${P2X.knot[0] - 26} ${P2X.knot[1] - 60} ${P2X.knot[0]} ${P2X.knot[1] - 62}C${P2X.knot[0] + 26} ${P2X.knot[1] - 60} ${P2X.knot[0] + 42} ${P2X.knot[1] - 30} ${P2X.knot[0] + 40} ${P2X.knot[1] + 4}Z"/></clipPath><g clip-path="url(#${id})">${A('grandpa', t, { x: lerp(700, P2X.knot[0] - 150, u), y: 935 + u * 120, s: lerp(.5, .2, u), happy: true })}</g>`; }
    if (a > 0 && a < .9) s += FX.dust(t, K.thud, P2X.knot[0], P2X.knot[1], 5, 95);
  }
  let gStand = '';
  if (t > K.pop - .12) {
    const u = clamp((t - K.pop + .12) / .3), hop = u < 1 ? -Math.sin(u * Math.PI) * 60 : 0, id = uid('p2gp');
    const sip = t > p2ph('x09', 1, .7) - .1 && t < p2pe('x09', 1, .95) + .45, held = typeof FUNA !== 'undefined' && FUNA.teacup ? FUNA.teacup(t) : p2teacup(0, 0);
    const g = A('grandpa', t, { x: P2X.gx, y: lerp(1120, 935, Ease.out(u)) + hop, s: .8, pose: 'hold', holding: held, reach: sip ? 1.3 : .92, look: t > S('x09') - .2 ? [1, .1] : [0, 0], smile: true, lid: sip ? .9 : .28, bow: sip ? .12 : 0 });
    gStand = u < 1 ? `<clipPath id="${id}"><path d="M0 0H1920V942H0Z"/></clipPath><g clip-path="url(#${id})">${g}</g>` : g;
    if (t - K.pop < .8 && t > K.pop) s += FX.dust(t, K.pop, P2X.exitX, 940, 6, 97);
  }
  // Felix
  let fx = 2250, fy = 905, f = -1, pose = 'chase', mood = 'sly', look = [-.6, 0], tilt = 0, hat = 0, rot = 0, blink, ft = t * .45, holdN = 5 - planted, seat = false;
  if (t < S('x02')) {
    const keys = [[S('x00'), 2260]]; pl.forEach((tp, i) => { keys.push([tp - .42, p2gapX(P2F.gaps[i]) + 34]); keys.push([tp + .12, p2gapX(P2F.gaps[i]) + 34]); });
    fx = kf(t, keys.map(([a, b]) => [a, [b]]))[0];
    const moving = !pl.some(tp => t > tp - .42 && t < tp + .12);
    pose = moving ? 'chase' : 'lean'; fy = 905 - (moving ? Math.abs(Math.sin(t * 4.2)) * 12 : 0); mood = t > S('x01') ? (t > p2ph('x01', 2, .75) ? 'oops' : 'sly') : 'sly';
    look = moving ? [-.7, .2] : [-.5, .6];
    if (t > p2ph('x01', 2, .75) - .05 && t < En('x01')) { look = [0, 0]; tilt = -8; }
  } else if (t < K.spin - .15) {
    const a = t - S('x02'); fx = p2gapX(P2F.gaps[4]) + 34; pose = 'idle'; mood = 'sly'; holdN = 0;
    if (a < .25) look = [-1, .2]; else if (a < .45) { look = [0, 0]; mood = 'shock'; } else if (a < .6) look = [-1, .2]; else if (a < .8) look = [-1, 0]; else if (a < 1.0) { look = [1, 0]; }
    const hop0 = K.spin - .75; if (t > hop0) { const u = clamp((t - hop0) / .6); fx = lerp(fx, sw.c[0], Ease.io(u)); fy = lerp(905, sw.c[1] + 75, u) - Math.sin(u * Math.PI) * 70; pose = 'chase'; ft = t; }
  } else seat = true;
  if (seat && t < K.rustle) {
    holdN = 0; fx = sw.c[0] + 4; fy = sw.c[1] - 2; pose = 'shrug'; rot = -sw.th * .25; mood = 'happy'; look = [-.4, -.2];
    if (t > S('x03') && t < En('x03') + .2) { blink = 1; tilt = Math.sin(t * 3) * 5; }
    if (t > K.freeze - .05 && t < S('x06')) { blink = 0; look = [0, 0]; mood = 'shock'; tilt = 0; hat = t < S('x05') ? .4 : 0; }
    if (t > S('x05') && t < S('x06')) { mood = t > p2ph('x05', 1, .55) - .1 ? 'smug' : 'oops'; hat = t > p2ph('x05', 1, .55) ? .8 : 0; look = t > p2ph('x05', 1, .55) ? [-1, -.3] : [0, 0]; }
    if (t > K.pop - .05) { mood = 'shock'; look = [-1, 0]; hat = .7; fy -= p2hump(t, K.pop, K.pop + .35) * 30; }
  }
  if (t >= K.rustle - .3 && seat) {
    if (t < K.rustle) { /* still on the seat (startled) */ }
    else if (t < K.rustle + .45) {
      const u = (t - K.rustle) / .45, x0 = sw.c[0] + 4, y0 = sw.c[1] + 75;
      fx = lerp(x0, P2SW.pile[0] + 10, u); fy = lerp(y0, 930, u) - Math.sin(u * Math.PI) * 90; rot = u * 200; pose = 'shrug'; mood = 'shock'; hat = 1;
    } else {
      // in the leaves: legs up, then he sits up, dazed, a leaf on his hat
      const up = clamp((t - (S('x09') + .2)) / .4), id = uid('p2fl');
      if (up <= 0) { pileOver = `<clipPath id="${id}"><path d="M1500 0H2100V${P2SW.pile[1] - 30}H1500Z"/></clipPath><g clip-path="url(#${id})">${A('felix', t, { x: P2SW.pile[0] + 10, y: 846, s: .95, f: -1, rot: 190 + Math.sin(t * 14) * 6, pose: 'chase', mood: 'shock', t: t * 1.6 })}</g>`; fx = null; }
      else { fx = P2SW.pile[0] + 8; fy = lerp(1060, 990, Ease.out(up)); pose = 'idle'; mood = 'oops'; hat = .6; blink = .45; look = [-1, -.1]; rot = -6; }
    }
  }
  if (fx !== null) {
    const sitting = seat && t < K.rustle;
    const fl = sitting ? `<g transform="translate(${f1(fx)} ${f1(fy)}) rotate(${f2(rot)})">${p2felixSit(t, { pose, mood, look, tilt, hatTip: hat, blink, t: ft }, t > K.freeze - .05 && t < p2pe('x05', 1, .9) + .35 ? 0 : -sw.th * .45)}</g>` : A('felix', t, { x: fx, y: fy, s: .95, f, pose, mood, look, tilt, hatTip: hat, blink, rot, t: ft });
    let arm = '';
    if (holdN > 0) { for (let i = 0; i < holdN; i++) arm += p2fs(fx - 18 + i * 5, fy - 124 - i * 3, -28 + i * 6, P2F.gaps[planted + i], { k: .92 }); }
    const inPile = t > K.rustle + .45;
    const id = uid('p2fc');
    const body = inPile ? `<clipPath id="${id}"><path d="M1500 0H2100V${P2SW.pile[1] - 24}H1500Z"/></clipPath><g clip-path="url(#${id})">${fl}</g>` : fl + arm;
    if (t < S('x02') || inPile) felixBack = body; else felixFront = body;
    if (inPile && t > S('x09') + .5) felixFront += GEO.leaf(fx + 10, fy - 262, .55, 30, STYLE.PAL.coral);
  }
  // a stick on its way into the fence (it drops in with a clack)
  pl.forEach((tp, i) => { const a = t - (tp - .28); if (a > 0 && a < .28) { const x = p2gapX(P2F.gaps[i]); s += p2fs(x, lerp(724, P2F.y - 64, Ease.in(a / .28)), lerp(-24, 0, a / .28), P2F.gaps[i]); } if (t > tp && t < tp + .5) s += FX.star(p2gapX(P2F.gaps[i]), 780, 8 * (1 - (t - tp) / .5), 1); });
  // humming: wobbly notes
  if (t > S('x03') && t < En('x03') + 1.5) s += p2sourNotes(t, S('x03') + .1, En('x03'), sw.c[0] - 60, sw.c[1] - 180, -1);
  s += felixBack + p2leafPile(t, P2SW.pile[0], P2SW.pile[1], 1, t > K.rustle + .4 ? t - K.rustle - .4 : -1) + pileOver + felixFront + gStand;
  return s;
}
trans(S('x00'), 'leaf', 1.1, { seed: 24 });
function p2sun(t, c) { return oakScene(t, c, p2sunsetCast(t), { ev: 1, rays: .9 }); }
cut(S('x00'), t => p2sun(t, camKF(t, [[S('x00'), [1820, 800, 1.45]], [S('x02'), [1760, 800, 1.5]]])));
cut(S('x02'), t => p2sun(t, camKF(t, [[S('x02'), [1600, 770, 1.45]], [S('x04'), [1560, 760, 1.55]]])));
cut(S('x04'), t => p2sun(t, camKF(t, [[S('x04'), [1490, 730, 2.1]], [S('x06'), [1490, 730, 2.2]]])));
cut(S('x06'), t => p2sun(t, camKF(t, [[S('x06'), [800, 790, 1.7]], [S('x07'), [830, 800, 1.8]]])));
cut(S('x07') - .2, t => p2slideFrame(t));
cut(S('x08') + .12, t => p2sun(t, camKF(t, [[S('x08'), [1440, 790, 1.4]], [S('x09'), [1450, 790, 1.42]]])));
cut(S('x09'), t => p2sun(t, camKF(t, [[S('x09'), [1470, 800, 1.55]], [S('z00'), [1480, 800, 1.6]]])));

// ═════════════ END: sunset pullback, logo ═════════════
cut(S('z00'), t => {
  const lt = t - S('z00');
  const c = camKF(lt, [[0, [1480, 800, 1.6]], [4.2, [960, 420, .78]]], Ease.io);
  let s = oakScene(t, c, p2sunsetCast(t), { ev: 1, rays: 1 });
  const lg = pop(t, S('z00') + 3.6, .9);
  if (lg > 0) {
    s += `<rect width="1920" height="1080" fill="#2e2219" opacity="${f2(lg * .55)}"/>`;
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
