// EP001 shot list, part C: the Ring Window and Act Two.
'use strict';
// style 2: glows use the folk stGlow and honey tones (style 1 keeps its gHalo and pale golds)
const HALO = STYLE_V2 ? 'url(#stGlow)' : 'url(#gHalo)', GLINT = STYLE_V2 ? STYLE.PAL.honeyLit : '#ffe7a0', KNOTC = STYLE_V2 ? STYLE.PAL.goldLit : '#ffd86b';

// ═════════════ THE RING WINDOW ═════════════
const KNOT = [960 + 70, 900 - 330]; // knothole in oak_tree coords
function ringCast(t, o = {}) {
  let s = '';
  s += A('grandpa', t, { x: 600, y: 930, s: .8, pose: 'touch', reach: prog(t, S('r00') - .2, S('r00') + 1, Ease.io), look: [.6, -.3], lid: .3 });
  const glowFace = o.glow || 0;
  s += A('hazel', t, { x: 1250, y: 935, s: .95, f: -1, pose: 'clip', look: [1, -.3], mood: 'wonder' });
  s += A('benny', t, { x: 1430, y: 940, s: .9, f: -1, look: [1, -.4], mood: 'surprised' });
  s += A('sammy', t, { x: 1110, y: 935, s: 1, f: -1, pose: 'hold', lift: .6, look: [1, -.6], mood: o.pipMood || 'wonder', tagOnCoin: .6, coinGlow: .4 });
  if (glowFace > 0) s += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="700" ry="520" fill="${HALO}" opacity="${f2(glowFace * .5)}"/>`;
  return s;
}
cut(S('r00'), t => {
  const lt = t - S('r00');
  const glow = prog(lt, 2.0, 3.4, Ease.sine);
  let inner = ringCast(t, { glow });
  // ripples on the trunk from Grandpa's touch
  for (let k = 0; k < 5; k++) { const a = lt - .4 - k * .35; if (a < 0 || a > 2.6) continue; const rr = 30 + a * 260; inner += `<ellipse cx="880" cy="${KNOT[1] + 40}" rx="${f1(rr)}" ry="${f1(rr * 1.2)}" fill="none" stroke="${GLINT}" stroke-width="${f1(8 * (1 - a / 2.6))}" opacity="${f2(.8 * (1 - a / 2.6))}"/>`; }
  if (glow > 0) inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(58 + glow * 6)}" ry="${f1(74 + glow * 6)}" fill="${KNOTC}" opacity="${f2(glow)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(160 + glow * 80)}" ry="${f1(190 + glow * 80)}" fill="${HALO}" opacity="${f2(glow * .9)}"/>`;
  const c = camKF(t, [[S('r00'), [900, 640, 1.2]], [En('r00'), [980, 600, 1.4]]]);
  return { svg: oakScene(t, c, inner, { rays: .6 }) + FX.segCard('The Ring Window', 'The First Gardener', prog(t, S('r00') - .1, S('r00') + 2.4, Ease.lin)) };
});
// counting back through the rings (bark close-up)
cut(S('r01'), t => {
  const lt = t - S('r01');
  const c = camKF(t, [[S('r01'), [900, 560, 1.0]], [En('r01'), [1040, 520, 1.25]]]);
  let inner = P('bark') + RW.barkLive(t, S('r01') - .2, .55 + .25 * prog(t, S('r01'), En('r01')));
  // Grandpa's scaly foreleg reaches in from the corner; claws rest on the bark
  if (STYLE_V2) inner += gpForelegV2();
  else inner += `<g transform="translate(470 900) rotate(-38)"><path d="M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z" fill="#9a9a6a" stroke="${OUT}" stroke-width="6"/>${[[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="#b4b07a" stroke="#6f6c48" stroke-width="3"/>`).join('')}<path d="M-80 -56 C-70 -110 70 -110 84 -56Z" fill="#a8a674" stroke="${OUT}" stroke-width="6"/>${[-44, 0, 44].map(x => `<path d="M${x - 14} -96 L${x} -136 L${x + 14} -96Z" fill="#efe4c4" stroke="${OUT}" stroke-width="4"/>`).join('')}</g>`;
  // ring labels as he counts back
  const labs = [['past the Harvest Fairs', W('r01', 'harvest'), ICON.calendar(.5)], ['past the kings and the kingdoms', W('r01', 'kings'), ICON.crown(.55)], ['to the very first garden', W('r01', 'garden') - .4, STYLE_V2 ? sproutV2() : `<g transform="scale(.7)"><path d="M0 30 V-10" stroke="#5f9a3c" stroke-width="6"/><path d="M0 -6 q-30 -10 -32 -34 q24 2 32 34z M0 -14 q28 -14 30 -38 q-26 6 -30 38z" fill="#7ab85a" stroke="${OUT}" stroke-width="3"/></g>`]];
  let ui = '';
  labs.forEach(([l, at, ic], i) => { const p = env(t, at - .2, i === 2 ? En('r01') + 2 : at + 2.6, .3, .4); if (p > 0 && STYLE_V2) ui += ringLabelV2(l, ic, p); else if (p > 0) ui += `<g opacity="${f2(p)}" transform="translate(960 ${150 + i * 0}) scale(${f2(.9 + .1 * p)})"><rect x="-380" y="-50" width="760" height="100" rx="50" fill="#2a1a10" opacity=".55"/><g transform="translate(-320 0)">${ic}</g>${txt(30, 16, l, { size: 44, font: 'Fraunces', fill: '#ffe9a0', sw: 0, stroke: false })}</g>`; });
  return { svg: world(c, [[1, inner]]) + ui + FX.vignette(.9) };
});
// style 2: Grandpa's foreleg in flat planes (his v2 skin tones, no outline), scales as lit ovals, pale claws
function gpForelegV2() {
  const skin = '#aaa47c', skinLit = '#bfba93', skinDk = '#8b8562', nail = '#efe4c8', nailDk = '#d6c6a1';
  let g = `<g transform="translate(470 900) rotate(-38)"><path d="M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z" fill="${skin}"/>`;
  g += `<path d="M40 -60 L80 -60 C100 10 120 120 120 260 L60 260 C70 150 66 40 40 -60Z" fill="${skinDk}" opacity=".55"/>`;
  g += [[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y + 3} q26 -22 52 0 q-26 22 -52 0z" fill="${skinDk}" opacity=".6"/><path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="${skinLit}"/>`).join('');
  g += `<path d="M-80 -56 C-70 -110 70 -110 84 -56Z" fill="${skinLit}"/><path d="M20 -98 C50 -92 74 -80 84 -56 L20 -56Z" fill="${skin}" opacity=".7"/>`;
  g += [-44, 0, 44].map(x => `<path d="M${x - 14} -96 L${x} -136 L${x + 14} -96Z" fill="${nail}"/><path d="M${x} -136 L${x + 14} -96 L${x} -96Z" fill="${nailDk}"/>`).join('');
  return g + `</g>`;
}
function sproutV2() { const P = STYLE.PAL; return `<path d="M0 26 V-4" stroke="${P.mossDk}" stroke-width="5" stroke-linecap="round"/>` + GEO.leaf(-3, -6, .34, -52, P.sage) + GEO.leaf(3, -12, .32, 46, P.moss); }
// style 2: ring label on a cream card, its icon in a teal seal at the left so it never touches the words
function ringLabelV2(l, ic, p) {
  let g = `<g opacity="${f2(p)}" transform="translate(960 150) scale(${f2(.9 + .1 * p)})">` + V2K.chip(30, 0, 820, 104, { T: 8, r: 26 });
  g += `<g transform="translate(-332 0)">${V2K.seal(44)}<g transform="scale(.8)">${ic}</g></g>`;
  return g + V2K.T(50, 15, l, { size: 44, font: 'Fraunces', fill: V2K.C.title, max: 660 }) + `</g>`;
}
// the knothole becomes a window: Eden in watercolor
function windowOpen(p) { // ellipse mask growing from the knothole to full screen
  const rx = lerp(200, 1500, Ease.in(p)), ry = lerp(245, 1500, Ease.in(p));
  return { rx, ry };
}
cut(S('r02'), t => {
  const lt = t - S('r02'), p = clamp(lt / 2.6);
  const c = [lerp(1040, 1040, p), lerp(520, 520, p), lerp(1.25, 2.6, Ease.in(p))];
  let s = world(c, [[1, P('bark') + RW.barkLive(t, null, .9)]]);
  const { rx, ry } = windowOpen(p);
  const k = c[2];
  s += `<clipPath id="win"><ellipse cx="960" cy="540" rx="${f1(rx * k / 1.25 * .52)}" ry="${f1(ry * k / 1.25 * .52)}"/></clipPath>`;
  s += `<g clip-path="url(#win)">${world([960, 560, lerp(1.25, 1.05, p)], [[1, P('eden')]])}</g>`;
  s += `<ellipse cx="960" cy="540" rx="${f1(rx * k / 1.25 * .52)}" ry="${f1(ry * k / 1.25 * .52)}" fill="none" stroke="${GLINT}" stroke-width="${f1(26 * (1 - p) + 4)}" opacity=".9"/>`;
  s += FX.letterbox(prog(lt, 1.6, 3.4, Ease.io));
  return { svg: s };
});
function edenShot(t, c, extra = '') {
  return world(c, [[1, P('eden') + edenLive(t)]]) + extra + FX.letterbox(1);
}
function edenLive(t) { // drifting birds, sun shimmer, river glints
  let s = `<circle cx="1240" cy="380" r="${f1(240 + Math.sin(t * .8) * 10)}" fill="${HALO}" opacity=".35"/>`;
  for (let i = 0; i < 4; i++) { const x = (t * 40 + i * 300) % 2200 - 200, y = 170 + i * 26 + Math.sin(t + i) * 8; s += `<path d="M${f1(x - 14)} ${f1(y)} q7 ${f1(-8 - 4 * Math.sin(t * 6 + i))} 14 0 q7 ${f1(-8 - 4 * Math.sin(t * 6 + i))} 14 0" stroke="${STYLE_V2 ? STYLE.PAL.slate : '#6a5a6a'}" stroke-width="3.5" fill="none" opacity=".7"${STYLE_V2 ? ' stroke-linecap="round" stroke-linejoin="round"' : ''}/>`; }
  for (let i = 0; i < 6; i++) { const k = Math.max(0, Math.sin(t * 2 + i * 1.7)); s += FX.star(700 + i * 180, 830 + (i % 3) * 30, 4 * k, k * .8, '#ffffff'); }
  return s;
}
cut(S('r03'), t => {
  const c = camKF(t, [[S('r03'), [960, 540, 1.05]], [En('r03') + 1.6, [1120, 640, 1.35]]]);
  const p = prog(t, W('r03', 'took') - .4, W('r03', 'took'), Ease.lin) * (1 - prog(t, En('r03') + 1.2, En('r03') + 1.6));
  const hl = prog(t, W('r03', 'took') - .1, En('r03'), Ease.lin);
  return { svg: edenShot(t, c, FX.verse(960, 860, 1500, '"the LORD God took the man, and put him into the garden of Eden to dress it and to keep it."', 'Genesis 2:15', p, hl, { size: 40, wrap: 62 })) };
});
// kids at the glowing window (reaction)
function windowReaction(t, pipMood) {
  const c = [1160, 700, 1.55];
  let inner = ringCast(t, { glow: 1, pipMood });
  inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="70" ry="88" fill="${KNOTC}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="260" ry="300" fill="${HALO}"/>`;
  return oakScene(t, c, inner, { rays: 1 }) + `<rect width="1920" height="1080" fill="#2a1a08" opacity=".18"/>` + FX.letterbox(1);
}
cut(S('r04'), t => windowReaction(t));
cut(S('r05'), t => {
  const c = camKF(t, [[S('r05'), [1120, 640, 1.3]], [En('r05'), [1200, 680, 1.5]]]);
  const p1 = prog(t, W('r05', 'deed') - .3, W('r05', 'deed') + .2, Ease.lin), p2 = prog(t, W('r05', 'gloves') - .5, W('r05', 'gloves'), Ease.lin);
  const out = 1 - prog(t, En('r05') + .2, En('r05') + .6);
  let ex = FX.parch(470, 330, 520, 230, `<g transform="translate(-170 0)">${ICON.scroll(1)}</g>` + txt(60, -26, 'OWNER', { size: 30, font: 'Nunito', fill: '#2a86b8', stroke: false, ls: 3 }) + txt(60, 34, 'God', { size: 64, fill: '#6b3f12', stroke: false }) + `<g transform="translate(160 -60) scale(.45)">${ICON.crown(1)}</g>`, p1 * out);
  ex += FX.parch(1450, 330, 520, 230, `<g transform="translate(-170 0)">${ICON.gloves(1)}</g>` + txt(60, -26, 'STEWARD', { size: 30, font: 'Nunito', fill: '#2a86b8', stroke: false, ls: 3 }) + txt(60, 34, 'Adam', { size: 64, fill: '#6b3f12', stroke: false }), p2 * out);
  return { svg: edenShot(t, c, ex) };
});
cut(S('r06'), t => windowReaction(t));
// time sweeps forward: rings ripple across, MANY CENTURIES LATER
cut(S('r07'), t => {
  const lt = t - S('r07'), p = clamp(lt / 3.2);
  let s = p < .5 ? edenShot(t, [1200, 680, 1.5]) : world([960, 540 + (1 - p) * 40, 1.0 + (1 - p) * .1], [[1, P('jeru') + RW.glassLive(t)]]) + FX.letterbox(1);
  for (let k = 0; k < 8; k++) { const a = lt - k * .25; if (a < 0 || a > 2.2) continue; const rr = a * 900; s += `<circle cx="960" cy="540" r="${f1(rr)}" fill="none" stroke="${GLINT}" stroke-width="${f1(30 * (1 - a / 2.2))}" opacity="${f2(.85 * (1 - a / 2.2))}"/>`; }
  s += `<circle cx="960" cy="540" r="1200" fill="#fff4d6" opacity="${f2(Ease.sine(1 - Math.abs(p * 2 - 1)) * .9)}"/>`;
  const tp = env(lt, .6, 3.0, .3, .3);
  if (tp > 0) s += `<g opacity="${f2(tp)}">${txt(960, 560, 'Many centuries later...', { size: 72, font: 'IM Fell English', fill: '#6b3f12', stroke: false, italic: true })}</g>`;
  return { svg: s };
});
function jeruShot(t, c, extra = '') { return world(c, [[1, P('jeru')]]) + RW.glassLive(t) + extra + FX.letterbox(1); }
cut(S('r08'), t => {
  const c = camKF(t, [[S('r08'), [960, 820, 1.5]], [W('r08', 'prayed'), [960, 560, 1.05]], [En('r08') + 1.6, [960, 470, 1.25]]]);
  const p = prog(t, W('r08', 'things') - .9, W('r08', 'things') - .4, Ease.lin) * (1 - prog(t, En('r08') + 1.2, En('r08') + 1.6));
  const hl = prog(t, W('r08', 'things') - .5, En('r08'), Ease.lin);
  return { svg: jeruShot(t, c, FX.verse(960, 870, 1400, '"all things come of thee, and of thine own have we given thee."', '1 Chronicles 29:14', p, hl, { size: 44, wrap: 50 })) };
});
cut(S('r09'), t => windowReaction(t, 'determined'));
cut(S('r10'), t => {
  const c = camKF(t, [[S('r10'), [960, 520, 1.1]], [En('r10'), [960, 540, 1.0]]]);
  // gifts flow from God's light down to David's hands... and back up again
  const p = prog(t, W('r10', 'everything') - .3, En('r10') + .4, Ease.io);
  let ex = '';
  if (p > 0) {
    const arc = (dir, u) => { const pts = []; for (let i = 0; i <= 30; i++) { const v = i / 30 * u; const a = dir > 0 ? Math.PI * (1.5 - v) : Math.PI * (-.5 + v); pts.push([960 + Math.cos(a) * 330 * (dir > 0 ? -1 : 1), 300 + Math.sin(a) * -220 + 220]); } return pts; };
    const a1 = arc(1, clamp(p * 2)), a2 = arc(-1, clamp(p * 2 - 1));
    const path = pts => pts.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join(' ');
    if (STYLE_V2) {
      // style 2: each arc is a honey band with a lighter core (round ends), and the words sit on cream slips over the glass
      const band = d => `<path d="${d}" stroke="${V2K.PAL.ochre}" stroke-width="18" fill="none" stroke-linecap="round" opacity=".95"/><path d="${d}" stroke="${V2K.PAL.honeyLit}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      ex += band(path(a1));
      if (a2.length > 1 && p > .5) ex += band(path(a2));
      ex += `<g opacity="${f2(clamp(p * 3))}">${V2K.slip(520, 330, 'from God', { size: 46, font: 'Fraunces' })}</g><g opacity="${f2(clamp(p * 3 - 1.6))}">${V2K.slip(1400, 330, 'back to God', { size: 46, font: 'Fraunces' })}</g>`;
      return { svg: jeruShot(t, c, ex) };
    }
    ex += `<path d="${path(a1)}" stroke="#ffe08a" stroke-width="16" fill="none" opacity=".9"/>`;
    if (a2.length > 1 && p > .5) ex += `<path d="${path(a2)}" stroke="#ffe08a" stroke-width="16" fill="none" opacity=".9"/>`;
    ex += `<g opacity="${f2(clamp(p * 3))}">${txt(520, 330, 'from God', { size: 48, font: 'Fraunces', fill: '#fff7e6', sw: 8 })}</g><g opacity="${f2(clamp(p * 3 - 1.6))}">${txt(1400, 330, 'back to God', { size: 48, font: 'Fraunces', fill: '#fff7e6', sw: 8 })}</g>`;
  }
  return { svg: jeruShot(t, c, ex) };
});
// the verse glows in golden script
function goldenBG(t) { return world([960, 470, 1.25], [[1, P('jeru')]]) + RW.glassLive(t, 1.6) + `<rect width="1920" height="1080" fill="#fff0c0" opacity=".38"/><circle cx="960" cy="500" r="900" fill="${HALO}" opacity="${STYLE_V2 ? .5 : .65}"/>`; }
cut(S('r11'), t => ({ svg: goldenBG(t) + FX.letterbox(1) + FX.sparkles(t, 960, 500, 500, 14, 41) }));
cut(S('r12'), t => {
  const p = prog(t, S('r12') - .3, S('r12') + .3, Ease.lin);
  const hl = prog(t, S('r12'), W('r12', 'therein') + .4, Ease.lin);
  const kid = prog(t, W('r12', 'means') - .2, W('r12', 'means') + .3);
  return { svg: goldenBG(t) + FX.verse(960, 520, 1500, '"The earth is the LORD\'s, and the fulness thereof; the world, and they that dwell therein."', 'Psalm 24:1', p, hl, { size: 58, wrap: 44, kid: kid > 0 ? 'Everything in the whole world belongs to God, even you and me.' : null }) + FX.letterbox(1) };
});
cut(S('r13'), t => {
  const p = prog(t, W('r13', 'moreover') - .5, W('r13', 'moreover'), Ease.lin);
  const hl = prog(t, W('r13', 'moreover') - .1, W('r13', 'faithful') + .3, Ease.lin);
  let s = goldenBG(t);
  const intro = 1 - p;
  if (intro > 0) s += `<g opacity="${f2(intro)}">${txt(960, 300, 'Here is what God asks of His stewards...', { size: 54, font: 'IM Fell English', fill: '#6b3f12', stroke: false, italic: true })}</g>`;
  s += FX.verse(960, 470, 1400, '"Moreover it is required in stewards, that a man be found faithful."', '1 Corinthians 4:2', p, hl, { size: 58, wrap: 40 });
  const q1 = prog(t, W('r13', 'trustworthy') - .3, W('r13', 'trustworthy'), Ease.lin), q2 = prog(t, W('r13', 'faithful', 1) - .3, W('r13', 'faithful', 1), Ease.lin);
  if (q1 > 0) s += `<g transform="translate(700 850) scale(${f2(popScale(q1))})">${STYLE_V2 ? V2K.ribbon(0, 0, 'Be trustworthy.', { size: 56 }) : txt(0, 0, 'Be trustworthy.', { size: 60, fill: '#fff7e6', sw: 10 })}</g>`;
  if (q2 > 0) s += `<g transform="translate(1260 850) scale(${f2(popScale(q2))})">${STYLE_V2 ? V2K.ribbon(0, 0, 'Be faithful.', { size: 56, fill: '#ffe08a' }) : txt(0, 0, 'Be faithful.', { size: 60, fill: '#ffe08a', sw: 10 })}</g>`;
  return { svg: s + FX.letterbox(1) };
});
cut(S('r14'), t => ({ svg: goldenBG(t) + FX.badge(960, 520, 'VIRTUE SPOTLIGHT', 'FAITHFULNESS', prog(t, S('r14') + .1, S('r14') + .7, Ease.lin), t) + FX.letterbox(1) }));
cut(S('r15'), t => {
  const lt = t - S('r15'), p = clamp(lt / 1.4);
  let s = lt < 1.2 ? goldenBG(t) + FX.badge(960, 520, 'VIRTUE SPOTLIGHT', 'FAITHFULNESS', 1 - prog(lt, 0, .5), t) : '';
  if (lt >= 1.2) s += oakScene(t, [980, 600, 1.15], ringCast(t, { glow: 1 - prog(lt, 1.2, 2.4) }), { rays: 1 - prog(lt, 1.2, 2.4) });
  s += RW.petals(lt < 1.2 ? p : 1 - clamp((lt - 1.2) / 1.0));
  s += FX.letterbox(1 - prog(lt, 1.4, 2.4, Ease.io));
  return { svg: s };
});

// ═════════════ ACT TWO: THE SPARKLE SWING ═════════════
// Fun pass (January 2027): Felix's pitch told three times and flipped (bell, mirror, a song), the twist (the swings
// are Grandpa's missing fence sticks), Felix's fast exit on one wheel, and the Great Ending under the Old Oak (one
// borrowed stick, Hazel's string, the best swing in Little Oak, and the laugh that comes back twice).
// The shot files share one global scope: every name this pass adds starts with p2.
const p2P = STYLE.PAL, p2dk = STYLE.dk, p2lt = STYLE.lit, p2mx = STYLE.mix, p2lune = STYLE.lune;

// ───────── timing, always from the timeline ─────────
// the voiced phrases of a line (from its mouth envelope: a pause of .12 s or more splits two phrases), so a reaction
// can land on "Shortcut." or the third "Ho." even where Whisper has no word times for a new line
const _p2phc = {};
function p2phrases(id, who) {
  const key = id + '|' + (who || '');
  if (_p2phc[key]) return _p2phc[key];
  const c = TL.clips.find(c => c.beat === id && (!who || c.who === who)), out = [];
  if (c && c.env) {
    let on = -1, last = -1;
    for (let i = 0; i < c.env.length; i++) {
      const tt = i / TL.fps;
      if (c.env[i] > .08) { if (on < 0) on = tt; last = tt; }
      else if (on >= 0 && tt - last > .12) { out.push([c.start + on, c.start + last + 1 / TL.fps]); on = -1; }
    }
    if (on >= 0) out.push([c.start + on, c.start + last + 1 / TL.fps]);
  }
  return (_p2phc[key] = out);
}
// start / end of phrase k of a line (k < 0 counts from the end); fb: a fraction of the beat if the phrase is missing
const p2ph = (id, k, fb = .5, who) => { const p = p2phrases(id, who), i = k < 0 ? p.length + k : k; return p[i] ? p[i][0] : frac(id, fb); };
const p2pe = (id, k, fb = .5, who) => { const p = p2phrases(id, who), i = k < 0 ? p.length + k : k; return p[i] ? p[i][1] : frac(id, fb); };
// the time of a sound effect inside a beat (TL.sfx), with a fraction of the beat as fallback
function p2sx(id, name, n = 0, fb = .5) {
  const a = S(id) - .06, b = En(id) + .35, l = TL.sfx.filter(s => s.name === name && s.t >= a && s.t <= b);
  return l[n] ? l[n].t : frac(id, fb);
}
// a Whisper word time, used only when the words still belong to the line (changed lines keep stale words)
function p2w(id, word, fb = .5, nth = 0) {
  const ws = TL.words && TL.words[id];
  if (ws) {
    const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who), list = ws[who] || [];
    if (clip && list.length && list[list.length - 1][2] <= clip.end - clip.start + .3) {
      let n = 0; const tg = word.toLowerCase();
      for (const [tok, a] of list) { const k = tok.toLowerCase().replace(/[^a-z0-9']/g, ''); if (k.startsWith(tg)) { if (n === nth) return clip.start + a; n++; } }
    }
  }
  return frac(id, fb);
}
const p2rot = (svg, a, cx, cy) => Math.abs(a) < .01 ? svg : `<g transform="rotate(${f2(a)} ${f1(cx)} ${f1(cy)})">${svg}</g>`;
// a decaying wobble that starts at t0 (amp, hz), zero outside [t0, t0+dur]
const p2wob = (t, t0, dur, amp, hz) => { const a = t - t0; return a < 0 || a > dur ? 0 : Math.sin(a * hz * 2 * Math.PI) * amp * (1 - a / dur); };
// 0 -> 1 -> 0 hump over [a, b]
const p2hump = (t, a, b) => { const u = clamp((t - a) / ((b - a) || 1e-6)); return Math.sin(u * Math.PI); };

// ───────── GRANDPA'S GARDEN FENCE STICK (the twist) ─────────
// Thin, pale grey-brown, a knobbly top and a side knot; each carries a tiny burned oak-leaf with "M.G." (Moss Garden),
// readable only in the close-up. The Sparkle Swings are the same sticks painted plum and gold with glitter.
const P2W = (() => { const w = STYLE.mix(STYLE.PAL.greyL, STYLE.PAL.woodLit, .42); return { wood: w, lit: STYLE.lit(w, .16), dk: STYLE.dk(w, .17), knob: STYLE.dk(w, .06), knobDk: STYLE.dk(w, .22), knot: STYLE.dk(w, .34), burn: '#4d3527', twine: '#cdb079', twineDk: '#a58a58' }; })();   // part 1's STICK colour
// upright stick, foot at (0,0), len up -y, width w. o.mark: the brand; o.paint 0..1: how much Sparkle-Swing paint is
// still on (it flakes off in patches, o.seed chooses which go first)
function p2stick(len = 130, w = 11, o = {}) {
  const h = len, a = w / 2, b = w * .43;
  let s = `<path d="M${f1(-a)} 0L${f1(-b)} ${f1(-h + 6)}L${f1(b)} ${f1(-h + 6)}L${f1(a)} 0Z" fill="${P2W.wood}"/>`;
  s += `<path d="M${f1(-a)} 0L${f1(-b)} ${f1(-h + 6)}L${f1(-b * .2)} ${f1(-h + 6)}L${f1(-a * .25)} 0Z" fill="${P2W.lit}"/>`;
  s += `<path d="M${f1(a * .45)} 0L${f1(b * .4)} ${f1(-h + 6)}L${f1(b)} ${f1(-h + 6)}L${f1(a)} 0Z" fill="${P2W.dk}"/>`;
  s += `<path d="M${f1(-a * .05)} ${f1(-h * .12)}V${f1(-h * .4)}M${f1(a * .15)} ${f1(-h * .7)}V${f1(-h * .88)}" stroke="${P2W.dk}" stroke-width="${f1(Math.max(1, w * .1))}" opacity=".55"/>`;
  s += `<ellipse cx="${f1(a * .12)}" cy="${f1(-h * .58)}" rx="${f1(w * .22)}" ry="${f1(w * .36)}" fill="${P2W.knot}"/>`;
  s += `<ellipse cx="${f1(-a * .25)}" cy="${f1(-h + 6)}" rx="${f1(w * .62)}" ry="${f1(w * .5)}" fill="${P2W.knob}"/><ellipse cx="${f1(a * .4)}" cy="${f1(-h + 2)}" rx="${f1(w * .42)}" ry="${f1(w * .38)}" fill="${P2W.knob}"/>`;
  s += p2lune(-a * .25, -h + 6, w * .62, w * .5, 330, 130, P2W.knobDk) + p2lune(a * .4, -h + 2, w * .42, w * .38, 180, 270, P2W.lit);
  if (o.mark) s += `<path d="M0 ${f1(-h * .34 - w * .3)}C${f1(w * .3)} ${f1(-h * .34 - w * .15)} ${f1(w * .28)} ${f1(-h * .34 + w * .2)} 0 ${f1(-h * .34 + w * .32)}C${f1(-w * .28)} ${f1(-h * .34 + w * .2)} ${f1(-w * .3)} ${f1(-h * .34 - w * .15)} 0 ${f1(-h * .34 - w * .3)}Z" fill="${P2W.burn}" opacity=".8"/><path d="M${f1(-w * .2)} ${f1(-h * .34 + w * .55)}h${f1(w * .4)}" stroke="${P2W.burn}" stroke-width="${f1(w * .12)}" opacity=".7"/>`;
  const p = o.paint || 0;
  if (p > .001) {
    const n = 8, seg = (h - 4) / n, sd = o.seed || 1;
    for (let i = 0; i < n; i++) {
      if (hash(sd * 13.7 + i * 3.1) > p) continue;
      const y0 = -i * seg, y1 = y0 - seg - .6, g = i % 3 === 1, c = g ? p2P.gold : p2P.plum;
      s += `<path d="M${f1(-a - .4)} ${f1(y0)}V${f1(y1)}H${f1(a + .4)}V${f1(y0)}Z" fill="${c}"/><path d="M${f1(a * .35)} ${f1(y0)}V${f1(y1)}H${f1(a + .4)}V${f1(y0)}Z" fill="${p2dk(c, .18)}"/>`;
      if (!g) s += `<path d="M${f1(-a - .4)} ${f1(y0 - seg * .2)}L${f1(a + .4)} ${f1(y0 - seg * .55)}V${f1(y0 - seg * .72)}L${f1(-a - .4)} ${f1(y0 - seg * .37)}Z" fill="${p2P.goldLit}"/>`;
      if (i % 2 === 0) s += `<circle cx="${f1(-a * .3)}" cy="${f1(y0 - seg * .78)}" r="${f1(Math.max(1.2, w * .14))}" fill="${p2P.milk}"/>`;
    }
    if (hash(sd * 5.3) < p) s += `<ellipse cx="${f1(-a * .25)}" cy="${f1(-h + 6)}" rx="${f1(w * .64)}" ry="${f1(w * .52)}" fill="${p2P.gold}"/>` + p2lune(-a * .25, -h + 6, w * .64, w * .52, 330, 130, p2P.goldDk);
  }
  return s;
}
// a stick centred on (cx, cy), turned ang degrees from upright (90 = lying along +x)
const p2stickC = (cx, cy, len, ang, o = {}) => `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f2(ang)}) translate(0 ${f1(len / 2)})">${p2stick(len, o.w || 11, o)}</g>`;
// the burned brand, large (the close-up): the same mark as part 1's fence sticks (FUNA.fenceStick: a two-tone oak leaf
// in bark-dark over "M.G." in Nunito), centred on (x, y), k = scale (k 1: about 120 px tall)
function p2brand(x, y, k = 1, op = 1) {
  const c = STYLE.PAL.barkDk;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(op * .85)}">${GEO.leaf(0, -26, 1.05, 0, c)}<text x="0" y="60" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="44" letter-spacing="1" fill="${c}">M.G.</text></g>`;
}
// GRANDPA'S GARDEN FENCE: n sticks lashed with twine to two rails; o.gone(i) 0..1 how far stick i is out of its
// place (1 = missing: a gap like a missing tooth), o.sp spacing, o.len stick length
function p2fence(x0, y, n, o = {}) {
  const sp = o.sp || 34, len = o.len || 120, x1 = x0 + (n - 1) * sp, rails = [y - 34, y - 82];
  let s = `<ellipse cx="${f1((x0 + x1) / 2)}" cy="${f1(y + 4)}" rx="${f1((x1 - x0) / 2 + 40)}" ry="12" fill="url(#stShadow)" opacity=".8"/>`;
  for (const ry of rails) s += `<path d="M${f1(x0 - 24)} ${f1(ry)}L${f1(x1 + 24)} ${f1(ry - 3)}" stroke="${P2W.dk}" stroke-width="10" stroke-linecap="round"/><path d="M${f1(x0 - 24)} ${f1(ry - 3)}L${f1(x1 + 24)} ${f1(ry - 6)}" stroke="${P2W.lit}" stroke-width="3.5" stroke-linecap="round"/>`;
  for (let i = 0; i < n; i++) {
    const g = o.gone ? o.gone(i) : 0; if (g >= .999) continue;
    const x = x0 + i * sp, l = len * (.94 + hash(i * 7.3) * .12), lean = (hash(i * 3.9) - .5) * 5;
    s += `<g transform="translate(${f1(x)} ${f1(y - g * 60)}) rotate(${f2(lean)})">${p2stick(l, 11, { mark: true })}</g>`;
    if (g < .05) for (const ry of rails) s += `<path d="M${f1(x - 7)} ${f1(ry - 5)}L${f1(x + 7)} ${f1(ry + 4)}M${f1(x - 7)} ${f1(ry + 3)}L${f1(x + 7)} ${f1(ry - 5)}" stroke="${P2W.twine}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return s;
}

// ───────── props for the gags (style 2: flat planes, no outlines, light from the upper left) ─────────
function p2bell(x, y, k = 1, ring = 0) {   // a little brass shop bell, its base at (x, y); ring 0..1 swings and rings
  const a = Math.sin(ring * 26) * 14 * ring;
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><ellipse cx="0" cy="0" rx="26" ry="6" fill="${p2P.woodDk}"/><g transform="rotate(${f2(a)} 0 -40)">`;
  s += `<path d="M-22 -4C-22 -26 -14 -40 0 -40C14 -40 22 -26 22 -4Z" fill="${p2P.gold}"/><path d="M4 -40C14 -38 22 -26 22 -4H8C10 -20 8 -32 4 -40Z" fill="${p2P.goldDk}"/><path d="M-16 -10C-16 -24 -10 -34 -2 -37C-8 -30 -10 -20 -10 -10Z" fill="${p2P.goldLit}"/>`;
  s += `<circle cx="0" cy="-44" r="5" fill="${p2P.goldDk}"/><circle cx="0" cy="-1" r="4" fill="${p2P.woodDk}"/></g>`;
  if (ring > .05) for (let i = 0; i < 3; i++) { const r = 34 + i * 10 + ring * 8; s += `<path d="M${f1(-r * .7)} ${f1(-44 - r * .5)}Q0 ${f1(-44 - r)} ${f1(r * .7)} ${f1(-44 - r * .5)}" stroke="${p2P.honeyLit}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${f2(ring * (1 - i * .28))}"/>`; }
  return s + `</g>`;
}
// Felix's hand mirror, the glass centred on (x, y), its handle running to the paw at (hx, hy); inner: what it reflects
function p2mirror(x, y, hx, hy, inner = '', glint = 0) {
  const id = uid('p2mr');
  let s = `<path d="M${f1(x)} ${f1(y + 50)}L${f1(hx)} ${f1(hy)}" stroke="${p2P.ochreDk}" stroke-width="12" stroke-linecap="round"/><path d="M${f1(x - 3)} ${f1(y + 50)}L${f1(hx - 3)} ${f1(hy)}" stroke="${p2P.ochreLit}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="52" ry="64" fill="${p2P.ochreDk}"/><ellipse cx="${f1(x - 2)}" cy="${f1(y - 2)}" rx="50" ry="62" fill="${p2P.ochre}"/>` + p2lune(x - 2, y - 2, 50, 62, 150, 300, p2P.ochreLit);
  s += `<clipPath id="${id}"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="41" ry="53"/></clipPath><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="41" ry="53" fill="#d6e4e0"/>`;
  s += `<g clip-path="url(#${id})">${inner}<path d="M${f1(x - 60)} ${f1(y - 10)}L${f1(x + 10)} ${f1(y - 80)}L${f1(x + 26)} ${f1(y - 80)}L${f1(x - 44)} ${f1(y - 10)}Z" fill="${p2P.milk}" opacity=".45"/></g>`;
  if (glint > 0) s += FX.star(x - 18, y - 30, 9 * glint, glint, '#ffffff');
  return s;
}
function p2kazoo(x, y, ang, k = 1) {       // a red-and-gold kazoo, mouth end at (x, y)
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(ang)}) scale(${f2(k)})"><path d="M0 -7L44 -11L44 11L0 7Z" fill="${p2P.verm}"/><path d="M0 1L44 2L44 11L0 7Z" fill="${p2P.vermDk}"/><path d="M44 -13H52V13H44Z" fill="${p2P.gold}"/><path d="M48 -13H52V13H48Z" fill="${p2P.goldDk}"/><circle cx="24" cy="-9" r="5" fill="${p2P.gold}"/></g>`;
}
function p2sweat(x, y, k = 1, op = 1) {    // a cartoon sweat drop
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(op)}"><path d="M0 -14C6 -4 10 2 10 7C10 13 5 17 0 17C-5 17 -10 13 -10 7C-10 2 -6 -4 0 -14Z" fill="#a9cfd6"/><path d="M0 -14C6 -4 10 2 10 7C10 13 5 17 0 17Z" fill="#8bbac4"/><ellipse cx="-4" cy="6" rx="2.6" ry="4" fill="${p2P.milk}" opacity=".85"/></g>`;
}
function p2dizzy(t, x, y, rx, k = 1, op = 1) {   // stars circling a head (bonks never hurt)
  let s = `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(rx * .32)}" fill="none" stroke="${p2P.milk}" stroke-width="3" opacity="${f2(op * .55)}"/>`;
  for (let i = 0; i < 4; i++) { const a = t * 5 + i * Math.PI / 2, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * rx * .32; s += FX.star(px, py, (7 + 2 * Math.sin(a)) * k, op * (.8 + .2 * Math.sin(a)), i % 2 ? p2P.coralLit : p2P.tealLit); }
  return s;
}
function p2teacup(x, y, k = 1, tilt = 0) {  // cup and saucer, saucer centre at (x, y)
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><ellipse cx="0" cy="0" rx="30" ry="7" fill="${p2P.tealDk}"/><ellipse cx="0" cy="-2" rx="28" ry="6" fill="${p2P.tealLit}"/><g transform="rotate(${f2(tilt)} 0 -4)">`;
  s += `<path d="M-17 -30H17L13 -6Q0 0 -13 -6Z" fill="${p2P.milk}"/><path d="M4 -30H17L13 -6Q8 -3 4 -3Z" fill="${p2P.paper2}"/><path d="M17 -24Q30 -24 27 -14Q24 -8 15 -10" stroke="${p2P.paper2}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-17 -19H17L16 -15H-16Z" fill="${p2P.teal}"/><ellipse cx="0" cy="-30" rx="17" ry="4" fill="${p2P.woodDk}"/>`;
  return s + `</g></g>`;
}
function p2watch(x, y, k = 1, open = 1) {   // Felix's gold pocket watch, centre (x, y)
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><circle r="24" fill="${p2P.goldDk}"/><circle cx="-1" cy="-1" r="22" fill="${p2P.gold}"/>` + p2lune(-1, -1, 22, 22, 150, 300, p2P.goldLit);
  s += `<circle r="16" fill="${p2P.milk}"/><path d="M0 0V-11M0 0L8 4" stroke="${p2P.ink}" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-27" r="4" fill="${p2P.goldDk}"/>`;
  return s + `</g>`;
}
function p2wheel(x, y, r, rot) {            // a loose cart wheel (the cart's own wheel, redrawn)
  let w = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(r / 58)})"><circle r="58" fill="${p2P.woodDk}"/><circle r="50" fill="${p2P.wood}"/>` + p2lune(0, 0, 50, 50, 150, 330, p2P.woodLit) + `<circle r="41" fill="${p2dk(p2P.woodDk, .1)}"/>`;
  for (let i = 0; i < 8; i++) w += `<path transform="rotate(${i * 22.5})" d="M-42 -3.5H42V3.5H-42Z" fill="${i % 2 ? p2P.woodLit : p2P.wood}"/>`;
  return w + `<circle r="12" fill="${p2P.ochre}"/>` + p2lune(0, 0, 12, 12, 150, 330, p2P.ochreLit) + `<circle r="4" fill="${p2P.woodDk}"/></g>`;
}
// a soft pile of autumn leaves, base centre (x, y); burst (seconds since a landing) throws leaves up to drift down
function p2leafPile(t, x, y, k = 1, burst = -1) {
  const cols = [p2P.ochre, p2P.coral, p2P.ochreLit, p2P.coralDk, p2P.sage, p2P.honey];
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><ellipse cx="0" cy="4" rx="150" ry="16" fill="url(#stShadow)"/>`;
  s += `<path d="M-140 4C-120 -60 -60 -92 0 -94C60 -92 120 -60 140 4Z" fill="${p2mx(p2P.ochre, p2P.coralDk, .35)}"/><path d="M20 -92C70 -86 118 -56 140 4H40C60 -30 50 -66 20 -92Z" fill="${p2dk(p2mx(p2P.ochre, p2P.coralDk, .35), .14)}"/>`;
  for (let i = 0; i < 22; i++) { const u = hash(i * 4.7), v = hash(i * 9.1), lx = (u - .5) * 240 * (1 - v * .45), ly = -v * 86 + Math.abs(lx) * .22 - 8; s += GEO.leaf(lx, ly, .42 + hash(i * 2.3) * .2, hash(i * 5.9) * 360, cols[i % cols.length]); }
  s += `</g>`;
  return s + p2leafBurst(burst, x, y, k);
}
function p2leafBurst(d, x, y, k = 1) {
  if (d < 0 || d > 3.2) return '';
  const cols = [p2P.ochre, p2P.coral, p2P.ochreLit, p2P.coralDk, p2P.sage, p2P.honey];
  let s = '';
  for (let i = 0; i < 16; i++) {
    const vx = (hash(i * 3.3) - .5) * 520, vy = -380 - hash(i * 6.1) * 360;
    const px = x + (vx * Math.min(d, .9) + Math.sin(d * 3 + i) * 40 * d) * k, py = y - 60 * k + (vy * Math.min(d, .55) + Math.max(0, d - .55) * 120 + d * d * 30) * k;
    if (py > y + 10) continue;
    s += GEO.leaf(px, py, .5 * k, d * 260 + i * 40, cols[i % cols.length]);
  }
  return s;
}
// the swoosh of motion lines behind something moving (dir: unit vector of travel)
function p2speed(x, y, dx, dy, len, op = 1, n = 3) {
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; let s = '';
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 16, sx = x - uy * o, sy = y + ux * o, l = len * (1 - Math.abs(o) / 60); s += `<path d="M${f1(sx - ux * 20)} ${f1(sy - uy * 20)}L${f1(sx - ux * (20 + l))} ${f1(sy - uy * (20 + l))}" stroke="${p2P.milk}" stroke-width="5" stroke-linecap="round" opacity="${f2(op * .8)}"/>`; }
  return s;
}
// Hazel's goggles (a slate frame, sky lenses) at her neck (u 0) or over her eyes (u 1); drawn in her own frame
function p2hazelGoggles(u) {
  const hy = lerp(-112, -169, Ease.io(u)), sc = lerp(.86, 1, u);
  let s = `<g transform="translate(18 ${f1(hy)}) scale(${f2(sc)})">`;
  if (u > .5) s += `<path d="M-53 2Q-4 -14 35 2L33 -4Q-4 -20 -51 -4Z" fill="${p2P.slateDk}"/>`;
  s += `<path d="M-14 -15H14Q28 -15 28 0Q28 15 14 15H-14Q-28 15 -28 0Q-28 -15 -14 -15Z M-10 -11H10Q24 -11 24 0Q24 11 10 11H-10Q-24 11 -24 0Q-24 -11 -10 -11Z" fill="${p2P.slate}" fill-rule="evenodd"/>`;
  s += `<path d="M-10 -11H10Q24 -11 24 0Q24 11 10 11H-10Q-24 11 -24 0Q-24 -11 -10 -11Z" fill="${p2P.skyTop}" opacity=".42"/><path d="M-1.5 -11h3v22h-3Z" fill="${p2P.slate}"/><path d="M-19 -5l9 -2.4l.8 2.4l-9 2.4ZM4 -5l9 -2.4l.8 2.4l-9 2.4Z" fill="${p2P.milk}" opacity=".8"/>`;
  return s + `</g>`;
}
// Hazel's lumpy bundle (leaf, sock, string, walnut shell: her two coins are in there somewhere), centre (x, y)
function p2bundle(x, y, k = 1) {
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><path d="M-26 6C-30 -14 -16 -28 0 -26C18 -30 30 -14 26 6C22 22 -22 24 -26 6Z" fill="${p2P.sage}"/><path d="M4 -27C20 -28 31 -12 26 6C23 18 10 22 0 22C14 10 16 -12 4 -27Z" fill="${p2P.sageDk}"/>`;
  s += `<path d="M-18 -8C-6 -14 10 -14 22 -6" stroke="${p2P.coralLit}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-16 -1C-10 -4 -2 -4 4 -2" stroke="${p2P.milk}" stroke-width="3" fill="none" stroke-dasharray="3 4"/>`;
  s += `<path d="M-24 2C-8 12 10 12 25 0M-2 -26C-6 -6 -4 10 2 21" stroke="${P2W.twine}" stroke-width="3" fill="none"/><circle cx="0" cy="3" r="5" fill="${P2W.twineDk}"/><path d="M0 3C-6 10 -10 14 -14 22M0 3C4 10 10 12 12 20" stroke="${P2W.twine}" stroke-width="2.6" fill="none"/>`;
  return s + `</g>`;
}
// two fluttering wing-strokes over a flying bird (the rigs for the magpies and little birds have folded wings)
function p2flap(x, y, k, t, rate = 16, col = p2P.slateDk) {
  const a = Math.sin(t * rate) * 34;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><path d="M0 0Q-14 ${f1(-16 - a * .4)} -30 ${f1(-6 - a * .7)}Q-16 -2 0 4Z" fill="${col}"/><path d="M0 0Q14 ${f1(-16 - a * .4)} 30 ${f1(-6 - a * .7)}Q16 -2 0 4Z" fill="${p2dk(col, .15)}"/></g>`;
}
// sour kazoo notes: wobbly notes drifting out of the kazoo, some bent flat
function p2sourNotes(t, t0, t1, x, y, dir = -1) {
  if (t < t0 || t > t1 + 2) return '';
  let s = '';
  for (let i = 0; i < 14; i++) {
    const born = t0 + i * .3, a = t - born; if (a < 0 || a > 2 || born > t1) continue;
    const px = x + dir * (a * 120 + Math.sin(a * 5 + i) * 18), py = y - a * 90 - Math.sin(a * 7 + i) * 10, c = i % 3 === 2 ? p2P.ochreDk : i % 3 ? p2P.plum : p2P.tealDk;
    const bend = i % 2 ? 24 : -18, op = clamp(a * 4) * clamp((2 - a) * 1.2);
    s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f2(Math.sin(a * 6 + i) * 22 + bend)})" opacity="${f2(op)}"><ellipse rx="12" ry="8.5" transform="rotate(-20)" fill="${c}"/><path d="M8 -2V-34H12V-2Z" fill="${c}"/><path d="M12 -34Q26 -30 18 -14Q20 -24 12 -26Z" fill="${p2dk(c, .12)}"/></g>`;
  }
  return s;
}
// a string of twine from (x1, y1) to (x2, y2), sagging by sag px (slack string) — drawn two-tone
const p2twine = (x1, y1, x2, y2, sag = 0, w = 3.4) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag; return `<path d="M${f1(x1)} ${f1(y1)}Q${f1(mx)} ${f1(my)} ${f1(x2)} ${f1(y2)}" stroke="${P2W.twineDk}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/><path d="M${f1(x1 - .8)} ${f1(y1)}Q${f1(mx - .8)} ${f1(my)} ${f1(x2 - .8)} ${f1(y2)}" stroke="${P2W.twine}" stroke-width="${f1(w * .45)}" fill="none" stroke-linecap="round"/>`; };
const p2knot = (x, y, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><path d="M0 0C-9 -8 -14 -2 -10 3C-7 7 -3 4 0 0C3 4 7 7 10 3C14 -2 9 -8 0 0Z" fill="${P2W.twine}"/><path d="M0 0C3 4 7 7 10 3C14 -2 9 -8 0 0Z" fill="${P2W.twineDk}"/><path d="M-1 1L-5 12M1 1L4 12" stroke="${P2W.twineDk}" stroke-width="2.4" stroke-linecap="round"/><circle r="3" fill="${P2W.twineDk}"/></g>`;
// Hazel's arms up over her ears (the kazoo song): two bent arms drawn over the rig's 'gasp' pose, the elbows on its
// paws (so they hide them) and the paws on her ear roots; in Hazel's own frame (feet 0,0, facing right)
function p2hazelEars(t) {
  const arm = '#b95f37', armDk = '#94472b', fur = '#c96c3f', sq = Math.sin(t * 17) * 1.6;
  const limb = (pts, w) => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" stroke="${armDk}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${pts.map(p => f1(p[0] - 1) + ' ' + f1(p[1] - 1)).join('L')}" stroke="${arm}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const paw = (x, y, a) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a})"><ellipse rx="12" ry="9.5" fill="${fur}"/><path d="M-12 0A12 9.5 0 0 0 12 0Z" fill="${armDk}" opacity=".55"/><path d="M-6 -8V-2M0 -9V-2M6 -8V-2" stroke="${armDk}" stroke-width="1.6" opacity=".6"/></g>`;
  return limb([[-22, -104], [-24, -140], [-38, -186 + sq]], 12) + limb([[30, -104], [46, -144], [56, -190 - sq]], 12) + paw(-38, -190 + sq, -30) + paw(56, -194 - sq, 30);
}
// Benny's body bob (the rig's bodyDy for his standing poses), so a crack can sit exactly on his goggle lens
const p2bennyDy = (t, pose) => -(pose === 'excited' ? Math.abs(Math.sin(t * 8)) * 8 : 0) + Math.sin(t * 2.2) * 2 * .5;
// a zigzag crack across Benny's near goggle lens, in his frame
const p2lensCrack = (p, dy) => { if (p <= 0) return ''; const pts = [[-3.5, -254], [1, -249], [4, -251], [7, -245], [11, -247], [14, -241]], n = Math.max(2, Math.ceil(pts.length * clamp(p * 1.4))); return `<path d="M${pts.slice(0, n).map(q => f1(q[0]) + ' ' + f1(q[1] + dy)).join('L')}" stroke="${p2P.milk}" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 ${f1(-251 + dy)}L2 ${f1(-256 + dy)}M7 ${f1(-245 + dy)}L10 ${f1(-240 + dy)}" stroke="${p2P.milk}" stroke-width="1.5" opacity="${f2(clamp(p * 2 - 1))}"/>`; };
// a fog of breath over both of Benny's goggle lenses (he is heaving), in his frame
const p2lensFog = (k, dy) => k <= 0 ? '' : [[6, -246], [32, -242]].map(([x, y]) => `<circle cx="${x}" cy="${f1(y + dy)}" r="9.8" fill="${p2P.milk}" opacity="${f2(.75 * k)}"/>`).join('');

// ───────── ACT TWO in the square: who stands where ─────────
// Grandpa far left (so Benny and Hazel read clearly in front of the hay), Felix in front of his cart, Sammy on the counter
const PIP_COUNTER = [1330, 785];
const P2S = { gx: 250, gy: 1030, gs: .85, bx: 860, by: 1015, bs: .95, hx: 1010, hy: 1020, hs: 1, hay: [1160, 1030, .95], pipX: 700, fx0: 1880, fx1: 1720, fx2: 1860 };
const P2HEAD = { grandpa: [515, 863], benny: [871, 825], hazel: [1018, 860], sammy: [1345, 678], felix: [1690, 796] };
let _p2k = null;
function p2K() {       // the story's sound cues (the timeline's sfx list), read once
  if (_p2k) return _p2k;
  return (_p2k = {
    bell: p2sx('b15', 'ding', 0, .74), mirror: p2sx('b15b', 'glint', 0, .56), spark: p2sx('b15c', 'sparkle', 0, .12),
    kazoo: p2sx('b15f', 'e1_kazoo', 0, .02), flee: p2sx('b15g', 'flutter', 0, .08), lens: p2sx('b15g', 'crack', 0, .5),
    snap: p2sx('b16', 'crack', 0, 0), glit: p2sx('b16', 'glitter_fall', 0, .12), hay: p2sx('b16', 'hay', 0, .65),
    clack: p2sx('b17a', 'clack', 0, .09), squint: p2sx('b17a', 'e1_squint', 0, .6), gulp: p2sx('b17c', 'e1_gulp', 0, .6),
    boom: p2sx('b17f', 'e1_boomerang', 0, .07), sign: p2sx('b18', 'sign_flip', 0, 0),
    squeal: p2sx('b19', 'cart_squeal', 0, 0), boing: p2sx('b19', 'boing', 0, .4), bike: p2sx('b19', 'e1_bike_bell', 0, .67),
    bulbs: p2sx('b23', 'bulbs', 0, .45),
  });
}
// the magpies' swings: gold cords from above, a seat made of a painted fence stick. x: pivot, ang: swing angle
function p2magSwing(x, ang, inner, o = {}) {
  let g = `<g transform="translate(${f1(x)} -120) rotate(${f2(ang)})">`;
  g += `<path d="M-58 0V418M58 0V418" stroke="${p2P.goldDk}" stroke-width="5.5"/><path d="M-59.5 0V418M56.5 0V418" stroke="${p2P.goldLit}" stroke-width="2"/>`;
  if (!o.noSeat) g += p2stickC(0, 424, 150, 90, { w: 14, paint: 1, seed: o.seed || 3 }) + `<circle cx="-58" cy="420" r="6" fill="${p2P.gold}"/><circle cx="58" cy="420" r="6" fill="${p2P.gold}"/>`;
  return g + (inner || '') + `</g>`;
}
function p2magpies(t, K) {
  const at = S('b04'); if (t < at || t > En('b25')) return '';
  const u = clamp((t - at) / 1.3), k = Ease.out(u);
  let s = '';
  // Glitz keeps swinging (and filming) the whole time
  if (t < S('b20')) {
    const ang = Math.sin(t * 2.2) * 16, px = lerp(-300, 820, k);
    s += p2magSwing(px, ang, A('glitz', t, { x: 0, y: 418, s: 1, look: t > K.snap ? [.5, .6] : [.4, .2], phone: true }), { seed: 5 });
  }
  // Glam's swing: swinging until the CRACK, then the seat snaps in the middle
  const gx = lerp(-100, 1240, k);
  if (t < K.snap) {
    const strain = clamp((t - (K.snap - .4)) / .4), ang = Math.sin(t * 2.2 + 1.3) * 16 * (1 - strain);
    const bend = strain * 14 + Math.sin(t * 60) * 2 * strain;
    let g = `<g transform="translate(${f1(gx)} -120) rotate(${f2(ang)})"><path d="M-58 0V418M58 0V418" stroke="${p2P.goldDk}" stroke-width="5.5"/><path d="M-59.5 0V418M56.5 0V418" stroke="${p2P.goldLit}" stroke-width="2"/>`;
    g += p2stickC(-36, 424 + bend * .5, 76, 90 + bend * .6, { w: 14, paint: 1, seed: 7 }) + p2stickC(36, 424 + bend * .5, 76, 90 - bend * .6, { w: 14, paint: 1, seed: 8 });
    g += A('glam', t, { x: 0, y: 418 + bend, s: 1, look: strain > .2 ? [0, 1] : [-.4, .2], phone: true }) + `</g>`;
    s += g;
  } else if (t < En('b17') + 6) {
    // the two cords swing free; the left half of the seat dangles from its cord
    const a = t - K.snap, sw = Math.sin(a * 5) * 24 * Math.exp(-a * 1.1);
    s += `<g transform="translate(${f1(gx)} -120)"><g transform="rotate(${f2(sw)})"><path d="M-58 0V418" stroke="${p2P.goldDk}" stroke-width="5.5"/>${p2stickC(-58, 456, 76, 8 + Math.sin(a * 6) * 20 * Math.exp(-a), { w: 14, paint: 1, seed: 7 })}</g>`;
    s += `<g transform="rotate(${f2(-sw * 1.2)})"><path d="M58 0V${f1(300 + 118 * Math.exp(-a * 3))}" stroke="${p2P.goldDk}" stroke-width="5.5"/></g></g>`;
  }
  return s;
}
// where the snapped half (the stick that gives the game away) is at time t: [x, y, angle, paint left] or null
function p2flungStick(t, K) {
  if (t < K.snap) return null;
  const x0 = 1240 + 36, y0 = 304;
  if (t < K.snap + .7) { const a = t - K.snap; return [x0 + a * 260, y0 - 1100 * a + 700 * a * a, 90 + a * 700, 1 - a * .6]; }
  const land = K.clack, fall0 = land - .32;
  if (t < fall0) return null;
  const X = P2S.hx + 52, Y = 1036;
  if (t < land) { const u = (t - fall0) / .32; return [X + 10 * (1 - u), lerp(-260, Y, u * u), 40 + u * 420, 0]; }
  const b = t - land;
  if (b < .45) { const h = Math.abs(Math.sin(b / .45 * Math.PI * 2)) * 34 * (1 - b / .45); return [X + b * 30, Y - h, 100 + Math.sin(b * 30) * 10 * (1 - b / .45), 0]; }
  return [X + 13.5, Y, 96, 0];
}
function p2actTwo(t, o = {}) {
  const K = p2K(), Sx = P2S;
  let s = '', behind = '', front = '';
  // ── the cart (it bolts at the squeal) and the things Felix piles on its counter
  const cdx = t < K.squeal ? 0 : 1350 * Ease.in(clamp((t - K.squeal - .18) / 1.05));
  const rattle = t > K.squeal && t < K.squeal + .3 ? Math.sin(t * 80) * 4 : 0;
  const cartOn = cdx < 1300;
  // Felix: in front of his cart until the dive, then behind its counter (bolting with it), then tiny on one wheel
  const fx = t < S('b15') ? Sx.fx0 : t < S('b18') - .2 ? lerp(Sx.fx0, Sx.fx1, Ease.io(clamp((t - S('b15')) / .5))) : lerp(Sx.fx1, Sx.fx2, Ease.io(clamp((t - S('b18') + .2) / .5)));
  const dive0 = p2ph('b18', 2, .65) + .55, dive = clamp((t - dive0) / .5);
  // magpies and their swings (over the square, behind everything near)
  s += p2magpies(t, K);
  // the flung stick on its way up (it comes back down in b17a)
  const fs = p2flungStick(t, K);
  // Glam after the snap: a cartoon hang in mid-air, then the drop into the hay
  let glamFall = '';
  if (t >= K.snap && t < S('b20')) {
    const fall0 = K.hay - .62, x0 = 1240;
    if (t < fall0) {
      const a = t - K.snap, pop = Math.sin(clamp(a / .3) * Math.PI) * 22;
      glamFall = A('glam', t, { x: x0, y: 298 - pop, s: 1, look: a > .35 ? [0, .9] : [0, -.2], phone: false, blink: a > .5 && a < .6 ? 1 : undefined }) + (a > .45 ? p2flap(x0 + 4, 298 - 52 - pop, 1.3, t, 22, p2P.slateDk) : '');
    } else if (t < K.hay) {
      const u = (t - fall0) / .62;
      glamFall = A('glam', t, { x: lerp(x0, Sx.hay[0], u), y: lerp(298, 940, u * u), s: 1, rot: u * 380, look: [0, -1], phone: false }) + p2flap(lerp(x0, Sx.hay[0], u), lerp(298, 940, u * u) - 52, 1.3, t, 26);
    } else {
      const b = t - K.hay, sink = Math.exp(-b * 6) * Math.sin(b * 20) * 10;
      glamFall = A('glam', t, { x: Sx.hay[0] + 10, y: 962 + sink, s: .95, look: t > S('b17') ? [-.5, 0] : [.2, -.6], phone: false, rot: b < .6 ? Math.sin(b * 18) * 8 * (1 - b / .6) : 0 });
      glamFall += [0, 1, 2, 3].map(i => `<path d="M${f1(Sx.hay[0] - 14 + i * 9)} ${f1(790 + sink + (i % 2) * 4)}l${(i % 2) * 8 - 4} -18" stroke="${p2P.ochreLit}" stroke-width="3.6" stroke-linecap="round"/>`).join('');
    }
  }
  // ── the friends: Grandpa, Benny, Hazel (their looks follow whoever talks, the wheel, or Felix)
  const who = speakerAt(t);
  const lookAt = (name, tx, ty = -.1) => { const h = P2HEAD[name]; return [clamp((tx - h[0]) / 260, -1, 1), ty]; };
  const spk = who && { SAMMY: 'sammy', GRANDPA: 'grandpa', HAZEL: 'hazel', BENNY: 'benny', FELIX: 'felix', GLITZ: 'glitz', GLAM: 'glam' }[who];
  const spkX = { sammy: t > S('b20') ? Sx.pipX : PIP_COUNTER[0], grandpa: 515, hazel: 1018, benny: 871, felix: fx - 30, glitz: 820, glam: 1200 }[spk];
  const wheelX = t > K.boing && t < K.boing + 2 ? 2150 - 1300 * (t - K.boing) : null;
  const def = name => {
    if (t > S('b17c') && t < S('b18')) { const order = { hazel: 0, benny: .2, sammy: .4, grandpa: .6 }[name] || 0; if (t > S('b17c') + order) return lookAt(name, 1690, -.05); }
    if (wheelX !== null && wheelX > -100 && name !== 'felix') return lookAt(name, wheelX, .5);
    if (t > K.bike && t < En('b19b') + .5 && name !== 'grandpa') return lookAt(name, 1550, -.3);
    if (spkX !== undefined && spk !== name) return lookAt(name, spkX);
    return [0, 0];
  };
  // Grandpa
  {
    let gl = def('grandpa'), brow = 0, smile, lid, closed = false, happy = false, tear = 0, hr = 0, hd = 0;
    if (t > S('b17e') - .3 && t < En('b17e') + .2) { gl = lookAt('grandpa', 1690, -.1); brow = .7; }
    if (t > S('b19a') - .2 && t < En('b19b') + .6) { gl = [1, -.35]; }
    if (t > S('b22') && t < En('b22') + 1) tear = .8;
    if (t > S('b25') && t < S('b25a')) { gl = [1, .25]; happy = t > S('b25') + .6 && t < S('b25') + 1.6; hd = happy ? Math.abs(Math.sin((t - S('b25')) * 9)) * 4 : 0; }
    if (t > S('b25a') && t < S('b25b')) gl = lookAt('grandpa', Sx.pipX, .2);
    if (t > S('b25b') - .1 && t < S('b25c')) { const a = t - S('b25b'); closed = a > .05 && a < .75; brow = closed ? .3 : 0; gl = [.6, .25]; }
    s += A('grandpa', t, { x: Sx.gx, y: Sx.gy, s: Sx.gs, look: gl, browLift: brow, tear, smile, lid, closed, happy, headRot: hr, headDy: hd });
  }
  // Benny
  {
    const bPose = t > S('b23') && t < En('b23') + .4 ? (t < p2pe('b23', 0, .2) + .3 ? 'excited' : 'idle') : t > S('b17g') && t < En('b17g') + .2 ? 'think' : t > K.lens - .1 && t < S('b16') ? 'idle' : t > S('b15h') && t < En('b15h') + .2 ? 'excited' : 'idle';
    let bl = def('benny'), mood = 'happy', tilt = 0;
    if (t > S('b15f') + .3 && t < K.lens) { mood = 'worried'; bl = lookAt('benny', 1690, -.1); }
    if (t > K.lens - .1 && t < S('b15h')) { mood = 'surprised'; bl = [.2, -1]; }
    if (t > S('b15h') && t < En('b15h') + .2) mood = 'determined';
    if (t > S('b16') && t < S('b17a')) { mood = 'surprised'; bl = lookAt('benny', 1200, t < K.hay ? -.9 : .3); }
    if (t > S('b17g') && t < En('b17g') + .2) { bl = [0, 0]; mood = t > frac('b17g', .62) ? 'joy' : 'cocky'; tilt = t > frac('b17g', .62) ? 4 : 0; }
    if (t > S('b19') && t < S('b20')) mood = 'surprised';
    const dy = p2bennyDy(t, bPose);
    const crack = t > K.lens ? clamp((t - K.lens) / .12) : 0;
    const bulbs = t > K.bulbs - .2 && t < S('b25') ? prog(t, K.bulbs - .2, K.bulbs + .9) : 0;
    let b = A('benny', t, { x: Sx.bx, y: Sx.by, s: Sx.bs, pose: bPose, look: bl, mood, bulbs, tilt });
    if (crack > 0 && t < S('b20')) b += `<g transform="translate(${Sx.bx} ${Sx.by}) scale(${Sx.bs})">${p2lensCrack(crack, dy)}</g>`;
    s += b;
  }
  // Hazel (goggles round her neck; up over her eyes to read the stick)
  {
    const gogUp = t < S('b17a') ? 0 : t < S('b17c') ? clamp((t - (S('b17a') + 1.0)) / .3) : 1 - clamp((t - S('b17c')) / .3);
    let hp = 'pray', hm = 'happy', hl = def('hazel'), blink, tilt = 0, hdy = 0;
    const ears = t > K.kazoo + .35 && t < S('b15h') - .05;
    if (ears) { hp = 'gasp'; hm = 'worried'; blink = 1; }
    if (t > S('b15h') && t < En('b15h') + .2) { hm = 'determined'; hl = lookAt('hazel', 1690); }
    if (t > S('b16') && t < S('b17a')) { hm = 'gasp'; hp = 'gasp'; hl = lookAt('hazel', 1200, t < K.hay ? -.9 : .3); }
    const st = p2flungStick(t, K);
    let hold = null;
    if (t > S('b17a') && t < S('b17c') + .2) {
      const lift = clamp((t - (K.clack + .45)) / .35), toss0 = p2ph('b17b', 5, .9), tossU = clamp((t - toss0) / .55);
      if (t < K.clack + .1) { hl = [0, -.8]; hm = 'gasp'; }
      else if (lift < 1 && t < K.clack + .9) { hl = [.4, .9]; hm = 'wonder'; hp = lift > .3 ? 'pray' : 'coins'; if (lift > .3) hold = [lerp(st ? st[0] : 1060, 1030, lift), lerp(st ? st[1] : 1036, 925, lift), lerp(96, 60, lift)]; }
      else if (tossU <= 0) { hp = 'pray'; hold = [1030, 925, 60]; hm = t > K.squint - .05 && t < S('b17b') ? 'determined' : t > p2ph('b17b', 4, .72) ? 'smug' : 'wonder'; hl = t > p2ph('b17b', 5, .9) - .3 ? [0, 0] : t < S('b17b') ? [.2, .8] : [.5, .3]; blink = t > K.squint - .05 && t < K.squint + .9 ? .55 : undefined; }
      else { hp = tossU < .35 ? 'point' : 'coins'; hm = 'smug'; hl = [0, 0]; }
      tilt = t > S('b17b') && t < En('b17b') ? Math.sin((t - S('b17b')) * 2.1) * 3 : 0;
    }
    // b24: "Very, very, VERY safe." — one tight squeeze of the bundle per "very"
    let bk = .8;
    if (t > S('b24') && t < S('b25')) { let q = 0; for (let i = 0; i < 3; i++) q = Math.max(q, p2hump(t, p2w('b24', 'very', .55 + i * .12, i) - .05, p2w('b24', 'very', .55 + i * .12, i) + .3) * (1 + i * .25)); bk = .8 - q * .09; hm = t > p2w('b24', 'very', .55) - .1 ? 'determined' : 'happy'; tilt = -q * 5; }
    const gHide = gogUp > .98;
    let h = A('hazel', t, { x: Sx.hx, y: Sx.hy, s: Sx.hs, pose: hp, mood: hm, look: hl, blink, goggles: gHide, tilt, headDy: hdy });
    let over = '';
    if (!gHide) over += p2hazelGoggles(gogUp);
    if (ears) over += p2hazelEars(t);
    if (hp === 'pray' && !hold) over += p2bundle(20, -104, bk);
    if (hold) over += p2stickC(hold[0] - Sx.hx + 8, hold[1] - Sx.hy, 96, hold[2] - 90 + 90, { w: 10 });
    if (over) h += `<g transform="translate(${Sx.hx} ${Sx.hy}) scale(${Sx.hs})">${over}</g>`;
    if (!(hp === 'pray' && !hold)) h = p2bundle(Sx.hx - 44, Sx.hy - 18, .72) + h;
    s += h;
    // the stick after the toss: over her shoulder, landing near where Sammy will stand
    const toss0 = p2ph('b17b', 5, .9);
    if (t > toss0 && t < S('b25a') + 1.5) {
      const u = clamp((t - toss0) / .8), x = lerp(1040, 772, u), y = lerp(925, 1040, u) - Math.sin(u * Math.PI) * 260;
      const pick = p2ph('b25a', 1, .3) + .35;
      if (t < pick) s += p2stickC(x, u < 1 ? y : 1040 - Math.abs(Math.sin(clamp((t - toss0 - .8) / .3) * Math.PI)) * 14 * (1 - clamp((t - toss0 - .8) / .3)), 96, u < 1 ? 60 + u * 700 : 92, { w: 10 });
    }
  }
  // the hay bale (Glam lands in it)
  const hayS = t > K.hay && t < K.hay + .5 ? 1 + Math.sin((t - K.hay) / .5 * Math.PI) * .06 : 1;
  if (glamFall && t >= K.hay) s += glamFall;
  s += `<g transform="translate(${Sx.hay[0]} ${Sx.hay[1]}) scale(1 ${f2(hayS)}) translate(${-Sx.hay[0]} ${-Sx.hay[1]})">${hayBale(Sx.hay[0], Sx.hay[1], Sx.hay[2])}</g>`;
  if (t > K.hay && t < K.hay + 1.6) for (let i = 0; i < 12; i++) { const a = t - K.hay, vx = (hash(i * 3.7) - .5) * 360, vy = -200 - hash(i * 5.1) * 220, px = Sx.hay[0] + vx * a, py = 925 + vy * a + 420 * a * a; if (py < 1040) s += `<path d="M${f1(px)} ${f1(py)}l${f1(Math.cos(a * 9 + i) * 14)} ${f1(Math.sin(a * 9 + i) * 14)}" stroke="${i % 2 ? p2P.ochreLit : p2P.honey}" stroke-width="4" stroke-linecap="round" opacity="${f2(1 - a / 1.6)}"/>`; }
  if (t > S('b17') - .4 && t < S('b20')) s += p2stickC(Sx.hay[0] + 70, 900, 80, 18, { w: 14, paint: .55, seed: 8 });
  // the stick clattering down at Hazel's feet
  if (fs && t >= K.clack - .32 && t < K.clack + .45 + .35) s += p2stickC(fs[0], fs[1] - 5, 96, fs[2] - 90 + 90, { w: 10 });
  else if (fs && t >= K.clack + .45 && t < K.clack + .8) s += p2stickC(fs[0], fs[1] - 5, 96, 96, { w: 10 });
  if (t > K.clack && t < K.clack + .9) s += FX.dust(t, K.clack, P2S.hx + 60, 1040, 5, 91);
  // ── cart, counter props and Felix
  let cartSvg = '', fel = '', felBehind = '';
  if (cartOn) {
    const cx = SQ.cartX + cdx + rattle;
    cartSvg = cart({ x: cx, y: SQ.cartY, s: SQ.cartS, t, swingSpin: t > S('b03') ? (t - S('b03')) * 4 * Math.exp(-(t - S('b03')) * .3) + t * .6 : t * .6, closed: clamp((t - K.sign) / .45), wheelRot: cdx * 1.1 });
    // Glitter Perch (a painted stick on a gold stand) and the pile of freebies on the counter
    const gp = prog(t, W('b03', 'glitter') - .2, W('b03', 'glitter') + .3, Ease.back);
    if (gp > 0) cartSvg += `<g transform="translate(${f1(1660 + cdx + rattle)} 760) scale(${f2(popScale(gp))})"><path d="M-3 0V30H3V0Z" fill="${p2P.goldDk}"/><path d="M-20 26H20V31H-20Z" fill="${p2P.gold}"/>${p2stickC(0, -4, 88, 90, { w: 11, paint: 1, seed: 11 })}${FX.sparkles(t, 0, -10, 50, 4, 51)}</g>`;
    if (t > S('b18')) cartSvg += `<g transform="translate(${f1(1742 + cdx + rattle)} 946)"><path d="M-40 0H40V12H-40Z" fill="${p2P.woodDk}"/><path d="M-40 0H40V4H-40Z" fill="${p2P.woodLit}"/><path d="M-30 12L-36 40M30 12L36 40" stroke="${p2P.woodDk}" stroke-width="6"/></g>`;
    const bp = prog(t, K.bell - .05, K.bell + .3, Ease.lin);
    if (bp > 0) cartSvg += p2bell(1440 + cdx + rattle, 790 + (1 - popScale(bp)) * 0, popScale(bp) * .95, t < K.bell + 1.2 ? 1 - clamp((t - K.bell) / 1.2) : 0);
    if (t > S('b15e') - .2) cartSvg += `<g transform="translate(${f1(1500 + cdx + rattle)} 790) rotate(-14) scale(.55)">${p2mirror(0, -70, 30, 30, `<rect x="-60" y="-140" width="120" height="140" fill="#cfe0da"/>`, 0)}</g>`;
  }
  // Felix
  {
    let fp = 'present', fm = 'sly', fl = [0, 0], tilt = 0, hdy = 0, hat = 0, talk, blink, fy = 1010, fxx = fx, glint = 0, fr = 0;
    const b15 = S('b15');
    if (t > S('b03') && t < En('b03')) fp = 'spin';
    if (t > b15 && t < S('b15a')) {
      const a = t - b15, jump = a < .5 ? Math.sin(a / .5 * Math.PI) * 38 : 0;
      fy -= jump; hat = a < .7 ? Math.sin(clamp(a / .7) * Math.PI) : 0;
      fm = a < .5 ? 'shock' : 'sly';
      fp = a < .5 ? 'shrug' : t < p2ph('b15', 2, .45) ? 'rub' : t < p2ph('b15', 4, .85) ? 'present' : 'flip';
      if (t > K.bell - .1) { fm = 'happy'; glint = 1; }
    }
    if (t > S('b15a') && t < S('b15b')) { fp = 'rub'; fm = 'oops'; }
    let mirror = '';
    if (t > S('b15b') && t < S('b15e') - .2) {
      fp = t < K.mirror - .15 ? 'point' : 'present'; fm = t < K.mirror - .15 ? 'sly' : t < S('b15d') ? 'smug' : 'oops';
      const mp = clamp((t - (K.mirror - .15)) / .3);
      if (mp > 0) {
        const hx = fxx - 104 * 1.05, hy = fy - 170 * 1.05, gx = lerp(hx, 1470, Ease.back(mp)), gy = lerp(hy, 700, Ease.back(mp));
        // the reflection copies Sammy (mirrored)
        const sm = p2sammyMood(t, K), k = .92;
        const refl = CH.sammy({ x: gx + 14 * k - 6, y: gy + 8 + 102 * k, s: k, f: -1, t, pose: 'stand', mood: sm.mood, tilt: sm.tilt, headDy: sm.hdy, wingA: sm.wingA, sparkle: sm.sparkle, look: [-.3, 0], talk: 0, blink: blinkOf('SAMMY', t), coin: false });
        mirror = p2mirror(gx, gy, hx, hy, refl, t > K.mirror && t < K.mirror + .5 ? Math.sin((t - K.mirror) / .5 * Math.PI) : 0);
      }
      if (t > S('b15c') && t < S('b15d')) { fm = 'smug'; tilt = -4; }
    }
    let kaz = '';
    if (t > S('b15e') && t < S('b15f')) {
      fp = t < p2pe('b15e', 0, .5) ? 'point' : t < p2ph('b15e', 2, .76) ? 'rub' : 'present';
      fm = t < p2ph('b15e', 2, .76) ? 'sly' : 'happy';
      tilt = t < p2pe('b15e', 0, .5) ? Math.sin((t - S('b15e')) * 6.2) * 5 : 0;
      if (t > p2ph('b15e', 2, .76)) kaz = p2kazoo(fxx - 104 * 1.05 - 8, fy - 170 * 1.05 - 10, 200, 1.05);
    }
    if (t > S('b15f') && t < S('b15h')) {
      fp = 'shrug'; fm = 'happy'; blink = 1; tilt = Math.sin((t - S('b15f')) * 3.2) * 6; hdy = -Math.abs(Math.sin((t - S('b15f')) * 3.2)) * 5;
      kaz = p2kazoo(fxx - 84 * 1.05, fy - 170 * 1.05 - 12, 180 + Math.sin(t * 6) * 10, 1.05);
      if (t > K.lens) { fm = 'oops'; blink = 0; }
    }
    if (t > S('b15h') && t < S('b16') + .1) { fp = 'shrug'; fm = 'shock'; hat = clamp((t - S('b15h')) / .25); tilt = 6; fxx += Ease.out(clamp((t - S('b15h')) / .3)) * 26; }
    if (t > S('b16') && t < S('b17c')) { fp = 'idle'; fm = t < K.hay ? 'shock' : 'oops'; fl = [-.5, t < K.hay ? -.8 : .3]; fxx += 26; }
    if (t > S('b17a') && t < S('b17c')) fl = [-1, .3];
    if (t > S('b17c') && t < S('b17e')) {
      fxx += 26; fp = t < S('b17d') ? 'rub' : 'shrug'; fm = 'oops'; talk = t < S('b17d') ? .28 + Math.sin(t * 14) * .04 : undefined;
      fl = t < S('b17d') ? [Math.sin(t * 5) * .6, -.1] : [-.6, 0]; tilt = t > S('b17d') ? -6 : Math.sin(t * 11) * 1.5;
      if (t > K.gulp - .08 && t < K.gulp + .35) hdy = Math.sin(clamp((t - K.gulp + .08) / .43) * Math.PI) * 9;
    }
    if (t > S('b17e') && t < S('b17f')) { fxx += 26; fp = 'rub'; fm = 'oops'; fl = [-1, -.1]; }
    if (t > S('b17f') && t < S('b18') - .2) {
      fxx += 26; fp = 'idle'; fm = 'oops';
      const a = t - S('b17f'), bonk = En('b17f') - .08;
      talk = a < .12 ? .7 : a < .3 ? 0 : a < .45 ? .6 : 0;
      fl = t < bonk ? [-.6, t > S('b17f') + .7 ? -.8 : 0] : [0, .2];
      if (t > bonk) { fm = 'happy'; hat = clamp((t - bonk) / .15) * .6; tilt = p2wob(t, bonk, .8, 7, 3); blink = .5; }
    }
    if (t > S('b18') - .2 && t < K.squeal) {
      fp = t < p2pe('b18', 0, .25) + .2 ? 'present' : 'point'; fm = t < p2ph('b18', 2, .65) ? 'sly' : 'smug';
      fl = [-.5, -.1];
      if (t > p2ph('b18', 0, .02) - .05 && t < p2pe('b18', 0, .25) + .25) kaz = p2watch(fxx - 104 * 1.05, fy - 170 * 1.05 - 18, 1.05);
    }
    // the hop onto the cart's back step: he turns to face the exit and rides it off
    const rideX = 1742 + cdx + rattle, rideY = 946;
    let ff = -1;
    if (t > dive0 && t < K.squeal + 2) {
      const u = Ease.io(dive); fxx = lerp(Sx.fx2, rideX, u); fy = lerp(1010, rideY, u) - Math.sin(dive * Math.PI) * 90; fp = dive < 1 ? 'chase' : 'lean'; fm = dive < 1 ? 'happy' : 'smug'; ff = dive > .5 ? 1 : -1; fl = [.6, 0];
      if (t > K.squeal) { fp = 'lean'; fm = 'happy'; fxx = rideX; fy = rideY; hat = clamp((t - K.squeal) / .25); fl = [1, -.1]; fr = 6; }
    }
    const felixDraw = A('felix', t, { x: fxx, y: fy, s: 1.05, f: ff, pose: fp, look: fl, mood: fm, tilt, headDy: hdy, hatTip: hat, toothGlint: glint, talk, blink, rot: fr });
    if (t < K.squeal + 2 && (t < K.squeal || cartOn)) fel = felixDraw + mirror + kaz;
    if (t > K.squeal && cartOn) cartSvg += FX.dust(t, K.squeal + .2, SQ.cartX + cdx - 200, 1010, 8, 61);
  }
  s += felBehind + cartSvg + fel;
  // the pitch's flop: sweat, the boomerang ribbon, stars
  if (t > K.gulp - .5 && t < S('b17e')) s += p2sweat(1776, 766 + clamp((t - K.gulp + .5) / 1.6) * 34, 1.15, clamp((t - K.gulp + .5) * 4));
  // the loose wheel bouncing back and rolling away past the friends
  if (wheelX !== null && wheelX > -160) { const a = t - K.boing, hop = Math.abs(Math.sin(a * 5.2)) * 70 * Math.exp(-a * 1.3); s += p2wheel(wheelX, 1046 - hop, 58 * .95, -(2150 - wheelX) / 55 * 57.3); }
  // Felix wobbling off on the last wheel (a unicycle), ringing his bicycle bell
  if (t > K.bike - .3 && t < S('b20') + 1) {
    const kf0 = [[K.bike - .3, [2180, 1050, .95]], [K.bike + 1.1, [1760, 905, .58]], [S('b19a') + 2.2, [1600, 840, .42]], [En('b19b') + .8, [1530, 812, .32]]];
    const [ux, uy, us] = kf(t, kf0), wob = Math.sin(t * 7) * 9, r = 58 * us;
    const spin = -(2180 - ux) / r * 57.3;
    let uni = p2wheel(ux, uy - r, r, spin);
    const wave = t > S('b19b') - .1;
    uni += A('felix', t, { x: ux, y: uy - r * 1.05, s: us * 1.02, f: -1, pose: wave ? 'present' : 'chase', mood: wave ? 'happy' : 'panic', look: wave ? [.6, 0] : [-.6, 0], rot: wob, t: wave ? t : t * 1.6 });
    if (t > K.bike - .05 && t < K.bike + .6) uni += p2bell(ux - 60 * us, uy - 240 * us, us * .8, 1 - (t - K.bike) / .6);
    s += uni;
  }
  // ── Sammy: on the counter, then hovering when the cart bolts, then down beside Grandpa
  s += p2sammySquare(t, K, o);
  // Glam falling in front of everyone
  if (glamFall && t < K.hay) s += glamFall;
  if (t > K.glit - .05 && t < K.glit + 3.2) s += FX.glitter(t, K.glit, 1240, 290, 300, 7) + FX.glitter(t, K.glit + .5, 1200, 330, 380, 9);
  if (fs && t < K.snap + .7) s += p2stickC(fs[0], fs[1], 76, fs[2], { w: 14, paint: fs[3], seed: 8 }) + FX.glitter(t, K.snap, fs[0], fs[1], 60, 13);
  // the little birds in the square's tree, who flee from the song
  s += p2treeBirds(t, K);
  // Felix's own words, boomeranging
  if (t > K.boom - .02 && t < En('b17f') + .02) s += p2boomerang(t, K.boom, En('b17f') - .08);
  if (t > En('b17f') - .08 && t < S('b18') + .6) s += p2dizzy(t, 1752, 712, 58, 1.6, 1 - clamp((t - S('b18') - .2) / .4));
  return s;
}
// Sammy at the mirror (b15c): admires himself, fluffs his crest, catches himself, shakes his head. The reflection copies it.
function p2sammyMood(t, K) {
  const r = { mood: 'happy', tilt: 0, hdy: 0, wingA: undefined, sparkle: false, gasp: false, look: [.7, -.1] };
  const a0 = S('b15c');
  if (t < a0 - .4 || t > En('b15d') + .3) return r;
  const fl0 = K.spark + .22, fl1 = fl0 + .62, catch1 = fl1 + .16, sh1 = S('b15d');
  if (t < K.spark) { r.mood = 'wonder'; r.look = [.8, .1]; }
  else if (t < fl0) { r.mood = 'excited'; r.sparkle = true; r.tilt = 6 * clamp((t - K.spark) / .15); }
  else if (t < fl1) { const u = (t - fl0) / (fl1 - fl0); r.mood = 'joy'; r.tilt = 8; r.wingA = 96 + Math.sin(u * Math.PI * 4) * 14; r.hdy = -Math.abs(Math.sin(u * Math.PI * 4)) * 4; r.sparkle = true; }
  else if (t < catch1) { r.mood = 'worried'; r.tilt = 8 - (t - fl1) / .16 * 8; r.wingA = lerp(96, 0, (t - fl1) / .16); r.gasp = true; r.look = [.2, 0]; }
  else if (t < sh1) { const u = (t - catch1) / Math.max(.2, sh1 - catch1); r.mood = 'determined'; r.tilt = Math.sin(u * Math.PI * 4) * 12 * (1 - u * .5); r.look = [0, 0]; }
  else { r.mood = 'determined'; r.look = [.9, -.1]; }
  return r;
}
function p2sammySquare(t, K, o = {}) {
  const landed = prog(t, S('b00'), S('b00') + 1.2, Ease.out);
  if (landed < 1) return A('sammy', t, { x: lerp(1100, PIP_COUNTER[0], landed), y: lerp(500, PIP_COUNTER[1], landed), s: 1.05, pose: 'fly', coin: true, coinGlow: .7, look: [.5, 0] });
  const hov0 = K.squeal, down0 = S('b20'), pipDown = prog(t, down0, down0 + 1.2, Ease.io);
  let x = PIP_COUNTER[0], y = PIP_COUNTER[1], f = 1, pose = 'hold', mood = o.pipMood || 'happy', look = o.pipLook || [.6, -.1], tilt = 0, hdy = 0, wingA, sparkle = false, gasp = false, item, lift = .8, coin = true, talk, blink;
  if (t > S('b01') && t < S('b15')) look = o.pipLook || (speakerAt(t) === 'GRANDPA' ? [-1, .1] : speakerAt(t) === 'GLITZ' || speakerAt(t) === 'GLAM' ? [-.3, -1] : [.7, -.1]);
  if (t > S('b15') && t < S('b16')) {
    look = [.8, -.1]; mood = 'happy';
    if (t < S('b15a')) { mood = t < S('b15') + .4 ? 'wonder' : 'happy'; if (t > K.bell - .05 && t < K.bell + .5) { mood = 'excited'; look = [.6, .3]; } }
    if (t > S('b15a') - .1 && t < S('b15b')) { mood = 'happy'; tilt = 5; }
    const m = p2sammyMood(t, K);
    if (t > S('b15b') && t < S('b15e')) { mood = m.mood; tilt = m.tilt; hdy = m.hdy; wingA = m.wingA; sparkle = m.sparkle; gasp = m.gasp; look = m.look; if (t > K.mirror - .1 && t < En('b15d')) { pose = wingA !== undefined ? 'stand' : 'hold'; } if (t > K.mirror && t < S('b15c')) { mood = 'wonder'; look = [.8, 0]; } }
    if (t > S('b15e') && t < S('b15f')) { mood = t > p2ph('b15e', 2, .76) ? 'worried' : 'happy'; }
    if (t > S('b15f') && t < S('b15h')) { mood = 'worried'; blink = t > K.kazoo + .3 ? .85 : 0; hdy = 5; tilt = -7 + Math.sin(t * 13) * 1.5; look = [.5, .2]; }
    if (t > S('b15h') && t < S('b16')) { mood = 'determined'; tilt = 6; look = [.9, -.1]; }
  }
  if (t > S('b16') && t < S('b17a')) { mood = 'wonder'; look = [-.4, t < K.hay ? -1 : .4]; }
  if (t > S('b17a') && t < S('b17c')) { mood = 'wonder'; look = [-1, .3]; }
  if (t > S('b17c') + .4 && t < S('b18')) { look = [1, -.1]; mood = t > S('b17g') ? 'happy' : 'wonder'; if (t > S('b17f') && t < S('b17g')) mood = 'excited'; }
  if (t > S('b18') && t < hov0) { look = [.8, -.1]; mood = 'worried'; }
  // the cart bolts from under him: he keeps hovering where the counter was
  if (t > hov0 && pipDown <= 0) {
    pose = 'fly'; y = PIP_COUNTER[1] - 40 * prog(t, hov0, hov0 + .35, Ease.out) + Math.sin(t * 9) * 5; mood = t < K.boing ? 'worried' : 'wonder';
    look = t > K.boing && t < K.boing + 1.6 ? [clamp((2150 - 1300 * (t - K.boing) - x) / 260, -1, 1), .8] : t > K.bike - .2 ? [.8, -.2] : [.9, .2];
  }
  if (pipDown > 0) {
    x = lerp(PIP_COUNTER[0], P2S.pipX, pipDown); y = lerp(PIP_COUNTER[1] - 40, 1010, pipDown) - Math.sin(pipDown * Math.PI) * 90; f = -1;
    pose = pipDown < 1 ? 'fly' : 'hold'; look = [.5, 0]; mood = 'happy';
  }
  if (t > S('b21') && t < En('b22')) { pose = 'offer'; look = o.pipLook || [.8, -.5]; mood = t > S('b22') ? 'wonder' : 'happy'; }
  if (t > S('b23') && t < S('b25')) { look = [-.9, -.1]; }
  if (t > S('b25') && t < S('b25a')) { look = [.4, -.5]; mood = 'happy'; }
  // b25a: "Could I borrow ONE stick?" — he fetches the stick Hazel tossed, holds it up, then wing on heart
  if (t > S('b25a') && t < S('b25c') + 1) {
    const turn = p2ph('b25a', 1, .3), pick = turn + .35, back = pick + .45, honor = p2ph('b25a', 3, .78);
    look = [.9, -.5];
    if (t > turn && t < back) { f = 1; const u = clamp((t - turn) / .35); x = lerp(P2S.pipX, 742, u); y = 1010 - Math.sin(u * Math.PI) * 26; look = [.3, .9]; mood = 'wonder'; }
    if (t > back) { x = 742; f = -1; pose = 'present'; lift = .9; coin = false; item = p2stickC(0, -30, 96, -6, { w: 10 }); mood = 'excited'; look = [.8, -.5]; }
    if (t > honor) { pose = 'stand'; wingA = -150; tilt = -7; mood = 'determined'; item = undefined; look = [.9, -.6]; }
    if (t > S('b25b') + .1) { mood = t > En('b25b') ? 'joy' : 'wonder'; tilt = t > En('b25b') ? -4 : 0; wingA = t > En('b25b') ? undefined : -150; }
  }
  let s = A('sammy', t, { x, y, s: 1.05, f, pose, mood, look, tilt, headDy: hdy, wingA, sparkle, gasp, item, lift, coin, tagOnCoin: coin && pose !== 'fly' ? .65 : 0, coinGlow: .7, talk, blink });
  // after "Steward's honor!" the stick stands upright beside him
  if (t > S('b25a') && t < S('b25c') + 1 && t > p2ph('b25a', 3, .78)) s += p2stickC(742 - 52, 1010 - 48, 96, 0, { w: 10 });
  return s;
}
// the boomerang: Felix's own "nine-tenths of the law" flies out of his mouth, loops round, bonks him
function p2boomerang(t, t0, t1) {
  const d = t1 - t0, u = clamp((t - t0) / d);
  if (u <= 0 || u >= 1) return '';
  const P = [[0, [1640, 800, .35, 0]], [.2, [1430, 770, 1, -2]], [.5, [1380, 740, 1, 2]], [.66, [1420, 560, .85, -40]], [.8, [1680, 500, .7, -160]], [.92, [1860, 640, .6, -250]], [1, [1762, 744, .5, -330]]];
  const [x, y, k, rot] = kf(u, P.map(([a, v]) => [a, v]));
  let s = '';
  if (u > .55) s += p2speed(x, y, Math.cos((rot - 90) * Math.PI / 180), Math.sin((rot - 90) * Math.PI / 180), 70, 1, 3);
  s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(k)})">${FX.headline(0, 0, ['nine-tenths of the law'], 1, { size: 46, rot: .001, fills: ['#fff7e6'] })}</g>`;
  return s;
}
// the little birds in the square's trees: perched and bobbing, then gone in a flurry when Felix sings
function p2treeBirds(t, K) {
  if (t < S('b14') - 2 || t > S('b16')) return '';
  const B = [[868, 612, '#6f9ad0', -1], [968, 640, '#e8a05a', 1], [1196, 634, '#9ad06a', -1], [1290, 656, '#d98aa0', 1]];
  let s = '';
  B.forEach(([x, y, col, f], i) => {
    const a = t - (K.flee + i * .07);
    if (a < 0) { const bob = Math.abs(Math.sin(t * 2 + i)) * 2; s += CH.birdie({ x, y: y - bob, s: .8, f, t, col, listen: t > K.kazoo }); return; }
    if (a > 2.2) return;
    const dir = i % 2 ? 1 : -1, px = x + dir * (a * 520 + a * a * 200), py = y - a * 420 - Math.sin(a * 6) * 20;
    s += CH.birdie({ x: px, y: py, s: .8, f: dir, t, col }) + p2flap(px, py - 30, .7, t, 30, col);
  });
  if (t > K.flee && t < K.flee + 3) s += FX.feathers(t, K.flee, 920, 600, 4, 31) + FX.feathers(t, K.flee + .05, 1240, 620, 4, 37);
  return s;
}

// ───────── the close-up of the stick (seen through Hazel's goggles) ─────────
definePlate('p2_stick_cu', { x: 0, y: 0, w: 1920, h: 1080 }, () => {
  let s = `<rect width="1920" height="1080" fill="${p2mx(p2P.paper2, p2P.ochreLit, .25)}"/>`;
  // the square's cobbles, soft and far behind
  for (let i = 0; i < 26; i++) { const x = (i * 211) % 2100 - 80, y = 80 + ((i * 137) % 900); s += `<ellipse cx="${x}" cy="${y}" rx="${90 + (i % 3) * 30}" ry="${50 + (i % 2) * 18}" fill="${i % 2 ? p2P.paper3 : p2lt(p2P.paper2, .2)}" opacity=".55"/>`; }
  // the stick, huge, lying across the frame (held in Hazel's paws at either side)
  s += `<g transform="translate(960 560) rotate(-8)">`;
  s += `<path d="M-1200 -118H1200V118H-1200Z" fill="${P2W.wood}"/><path d="M-1200 -118H1200V-64H-1200Z" fill="${P2W.lit}"/><path d="M-1200 64H1200V118H-1200Z" fill="${P2W.dk}"/>`;
  for (let i = 0; i < 9; i++) { const y = -96 + i * 24, x0 = -1200 + (i * 173) % 300; s += `<path d="M${x0} ${y}C${x0 + 500} ${y - 8} ${x0 + 900} ${y + 10} ${x0 + 1500} ${y}S${x0 + 2200} ${y - 6} ${x0 + 2500} ${y + 4}" stroke="${i % 2 ? P2W.dk : P2W.knob}" stroke-width="${i % 3 ? 3 : 5}" fill="none" opacity=".55"/>`; }
  s += `<ellipse cx="-560" cy="-10" rx="46" ry="30" fill="${P2W.knot}"/><ellipse cx="-560" cy="-10" rx="30" ry="18" fill="${p2dk(P2W.knot, .2)}"/><ellipse cx="640" cy="40" rx="34" ry="22" fill="${P2W.knot}"/>`;
  // last flakes of Sparkle-Swing paint, peeling at the ends
  for (const [x, y, w, h, c] of [[-980, -80, 160, 70, p2P.plum], [-900, 20, 110, 60, p2P.gold], [860, -60, 190, 80, p2P.plum], [1000, 30, 120, 70, p2P.gold], [-1120, -20, 120, 120, p2P.plum]]) s += `<path d="M${x} ${y}l${w * .3} -8l${w * .4} 10l${w * .3} -4l-6 ${h}l${-w * .5} 8l${-w * .5} -6Z" fill="${c}"/><path d="M${x + w * .6} ${y + 2}l${w * .4} -6l-6 ${h}l${-w * .3} 4Z" fill="${p2dk(c, .18)}"/>`;
  for (let i = 0; i < 14; i++) s += `<circle cx="${-1100 + (i * 157) % 2200}" cy="${-90 + (i * 53) % 180}" r="${4 + i % 3}" fill="${i % 2 ? p2P.goldLit : p2P.milk}" opacity=".8"/>`;
  s += p2brand(0, -4, 2.25, 1);
  s += `</g>`;
  // Hazel's paws, holding it
  for (const [x, y, a] of [[250, 700, -20], [1680, 470, 200]]) s += `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="150" ry="120" fill="#c96c3f"/><path d="M-150 0A150 120 0 0 0 150 0Z" fill="#b95f37"/><path d="M-70 -104C-74 -60 -70 -30 -60 0M0 -120C-4 -70 0 -40 6 0M70 -104C66 -60 70 -30 60 0" stroke="#94472b" stroke-width="8" fill="none" opacity=".5"/></g>`;
  return s;
}, 1.0);
// the goggle lenses' edge over the close-up (two rounded lenses, slate frame, a sky tint and a glint)
function p2gogglePOV(t, k = 1) {
  const id = uid('p2gp'), L = 'M40 540C40 250 250 80 620 80C800 80 900 160 960 250C1020 160 1120 80 1300 80C1670 80 1880 250 1880 540C1880 830 1670 1000 1300 1000C1120 1000 1020 920 960 830C900 920 800 1000 620 1000C250 1000 40 830 40 540Z';
  let s = `<path d="M-20 -20H1940V1100H-20Z${L}" fill="${p2P.slateDk}" fill-rule="evenodd"/>`;
  s += `<path d="${L}" fill="none" stroke="${p2P.slate}" stroke-width="34"/><path d="${L}" fill="none" stroke="${p2P.slateLit}" stroke-width="6" transform="translate(-6 -6)" opacity=".7"/>`;
  s += `<path d="${L}" fill="${p2P.skyTop}" opacity=".16"/>`;
  s += `<path d="M260 240C330 180 420 150 520 150" stroke="${p2P.milk}" stroke-width="18" fill="none" stroke-linecap="round" opacity=".45"/><path d="M1180 190C1250 160 1320 150 1400 152" stroke="${p2P.milk}" stroke-width="14" fill="none" stroke-linecap="round" opacity=".38"/>`;
  return s;
}

trans(S('b00'), 'leaf', 1.1, { seed: 6 });
// the square with part 1's colour grade (saturate .85), so it looks the same in both parts and stays under M 70
function a2(t, c, o = {}) { return squareScene(t, c, p2actTwo(t, o), { noCart: true, grade: true }); }
cut(S('b00'), t => a2(t, camKF(t, [[S('b00'), [1300, 700, 1.15]], [En('b00'), [1360, 720, 1.25]]])));
cut(S('b01'), t => a2(t, camKF(t, [[S('b01'), [1400, 720, 1.25]], [En('b01'), [1460, 720, 1.3]]])));
cut(S('b02'), t => a2(t, camKF(t, [[S('b02'), [620, 800, 1.7]], [En('b02'), [615, 805, 1.76]]])));
cut(S('b03'), t => a2(t, camKF(t, [[S('b03'), [1500, 700, 1.3]], [En('b03'), [1560, 680, 1.4]]])));
cut(S('b04'), t => a2(t, camKF(t, [[S('b04'), [1150, 560, 1.12]], [En('b07'), [1100, 520, 1.18]]]), { pipLook: [.2, -1] }) + magPicsUI(t));
function magPicsUI(t, a0 = S('b05'), a1 = En('b07')) {
  const p = env(t, a0 - .1, a1 + .4, .3, .3); if (p <= 0) return '';
  const V = STYLE_V2 ? V2K : null;
  let s = V ? `<g opacity="${f2(p)}">${V.chip(270, 104, 420, 88, { T: 8, r: 40 })}<circle cx="110" cy="104" r="28" fill="${V.PAL.rose}"/>${V.lune(110, 104, 28, 28, 315, 135, V.dk(V.PAL.rose, .18))}<circle cx="110" cy="104" r="9" fill="${V.PAL.milk}"/>${V.T(290, 120, 'MagPics', { size: 48, font: 'Fraunces', fill: V.PAL.plum })}` : `<g opacity="${f2(p)}"><rect x="60" y="60" width="420" height="88" rx="44" fill="#fff" stroke="${OUT}" stroke-width="5"/><circle cx="110" cy="104" r="28" fill="#ff8ac0" stroke="${OUT}" stroke-width="3"/>${txt(290, 120, 'MagPics', { size: 48, font: 'Fraunces', fill: '#c43b8a', stroke: false })}`;
  const heart = 'M0 12 C-26 -8 -14 -28 0 -14 C14 -28 26 -8 0 12Z';
  for (let i = 0; i < 8; i++) { const a = (t - a0) - i * .35; if (a < 0 || a > 2.4) continue; s += `<g transform="translate(${f1(1700 + Math.sin(a * 3 + i) * 30)} ${f1(900 - a * 260)})" opacity="${f2(1 - a / 2.4)}">${V ? `<path d="${heart}" fill="${V.PAL.coral}"/><path d="M0 -14 C14 -28 26 -8 0 12Z" fill="${V.PAL.coralDk}"/>` : `<path d="${heart}" fill="#ff5a8a" stroke="${OUT}" stroke-width="3"/>`}</g>`; }
  return s + `</g>`;
}
cut(S('b08'), t => a2(t, camKF(t, [[S('b08'), [1330, 640, 2.2]], [En('b08'), [1330, 640, 2.35]]]), { pipLook: t < S('b08') + 1 ? [-.4, -1] : [.3, .5], pipMood: 'sad' }));
// inner thought: the world fades to soft gold
function thoughtBG(t, k) {
  return `<rect width="1920" height="1080" fill="#f8dc8a" opacity="${f2(k)}"/><circle cx="960" cy="540" r="900" fill="${HALO}" opacity="${f2(k * .9)}"/>`;
}
cut(S('b09'), t => {
  const k = prog(t, S('b09'), En('b09'), Ease.sine);
  const c = [1330, 660, 2.0];
  let s = a2(t, c, { pipMood: 'think' }) + thoughtBG(t, k);
  s += A('sammy', t, { x: 960, y: lerp(1500, 1000, k), s: 3.2, pose: 'think', mood: 'think', look: [.2, -.6], tagOnCoin: 0 });
  return s;
});
cut(S('b10'), t => {
  let s = a2(t, [1330, 660, 2.0]) + thoughtBG(t, 1);
  s += A('sammy', t, { x: 760, y: 1000, s: 3.2, pose: 'think', mood: 'think', look: [.6, -.7] });
  // thought images timed to his words
  const p1 = prog(t, W('b10', 'coin') - .2, W('b10', 'coin') + .3, Ease.lin), p2 = prog(t, W('b10', 'grandpa') - .2, W('b10', 'grandpa') + .3, Ease.lin), p3 = prog(t, W('b10', 'faithful') - .3, W('b10', 'faithful') + .2, Ease.lin);
  const bub = (x, y, inner, p, label) => { if (p <= 0) return ''; const id = uid('bub'); return `<g transform="translate(${x} ${y}) scale(${f2(popScale(p))})"><clipPath id="${id}"><circle r="146"/></clipPath>${STYLE_V2 ? V2K.bubble(150) : `<circle r="150" fill="#fffaf0" stroke="${OUT}" stroke-width="6"/>`}<g clip-path="url(#${id})">${inner}</g>${label ? txt(0, 96, label, { size: 30, font: 'Nunito', fill: '#3b2719', stroke: false, max: 200 }) : ''}</g>`; };
  s += bub(1260, 260, coin(-20, -10, 60, { glow: .6 }) + godTag(40, 60, .7, -8), p1);
  s += bub(1640, 420, `<g transform="translate(-6 40) scale(.36)">${CH.grandpa({ x: -260, y: 0, t, s: 1, smile: true })}</g>`, p2, 'take care of it');
  s += bub(1360, 700, sparkleSwing(-14, 66, .74, t, Math.sin(t * 1.6) * .45) + (STYLE_V2 ? V2K.word(78, -24, '?', { size: 96, face: V2K.PAL.honey, shade: V2K.PAL.ochre }) : txt(78, -24, '?', { size: 96, fill: '#f2a83a', sw: 12 })), p3);
  return s;
});
cut(S('b11'), t => {
  let s = a2(t, [1330, 660, 2.0]) + thoughtBG(t, 1);
  s += A('sammy', t, { x: 960, y: 1060, s: 3.6, pose: 'hold', lift: .5, mood: 'happy', look: [0, 0], coin: true, tagOnCoin: .8 });
  return s;
});
cut(S('b12'), t => {
  let s = a2(t, [1330, 660, 2.0]) + thoughtBG(t, 1);
  s += A('sammy', t, { x: 700, y: 1060, s: 3.6, pose: 'hold', lift: .5, mood: 'happy', look: [.3, -.2], coin: true, tagOnCoin: .8, tilt: Math.sin(t * 2) * 4 });
  const fr = (t - S('b12')) / (En('b12') - S('b12'));
  s += FX.think(1360, 400, B('b12').prompt, prog(t, S('b12'), S('b12') + .4, Ease.lin), fr, { tail: 'left' });
  return s;
});
cut(S('b13'), t => {
  const k = 1 - prog(t, En('b13') - .2, En('b13') + .5, Ease.sine);
  let s = a2(t, mix([1330, 640, 1.9], [1340, 700, 1.4], 1 - k), { pipMood: 'determined' }) + thoughtBG(t, k);
  if (k > .02) s += A('sammy', t, { x: 960, y: lerp(1500, 1060, k), s: 3.6, pose: 'hold', lift: .5, mood: 'determined', look: [0, 0], coin: true, tagOnCoin: .8 });
  return s;
});
cut(S('b14'), t => a2(t, camKF(t, [[S('b14'), [1440, 720, 1.4]], [En('b14'), [1470, 715, 1.45]]]), { pipMood: 'happy' }));
// the pitch, three times: a bell, a mirror, a song (and three NO, THANK YOUs)
cut(S('b15'), t => a2(t, camKF(t, [[S('b15'), [1540, 730, 1.42]], [S('b15b'), [1520, 725, 1.5]]])));
cut(S('b15b'), t => a2(t, camKF(t, [[S('b15b'), [1480, 720, 1.6]], [S('b15c'), [1460, 715, 1.7]]])));
cut(S('b15c'), t => a2(t, camKF(t, [[S('b15c'), [1410, 700, 2.5]], [S('b15e'), [1400, 700, 2.65]]])));
cut(S('b15e'), t => a2(t, camKF(t, [[S('b15e'), [1560, 720, 1.5]], [S('b15f'), [1550, 715, 1.56]]])));
cut(S('b15f'), t => { const K = p2K(); return a2(t, camKF(t, [[S('b15f'), [1210, 640, 1.08]], [K.lens, [1190, 650, 1.12]]])) + p2sourNotes(t, K.kazoo, En('b15f'), 1600, 700, -1); });
cut(p2K().lens - .3, t => a2(t, [930, 790, 2.5]));
cut(S('b15h'), t => a2(t, camKF(t, [[S('b15h'), [1160, 740, 1.35]], [En('b15h'), [1165, 738, 1.38]]])));
// CRACK: Glam's swing snaps overhead; a cartoon hang; down into the hay
cut(En('b15h'), t => { const K = p2K(), [sx, sy] = shake(t, K.snap, 9, .45), [hx, hy] = shake(t, K.hay, 5, .3); return a2(t, camKF(t, [[En('b15h'), [1200, 520, 1.02]], [K.snap + .9, [1195, 560, 1.04]], [K.hay, [1165, 760, 1.25]], [S('b17'), [1165, 770, 1.3]]])).replace(/^/, `<g transform="translate(${f1(sx + hx)} ${f1(sy + hy)})">`) + '</g>'; });
cut(S('b17'), t => a2(t, camKF(t, [[S('b17'), [1170, 850, 2.1]], [En('b17'), [1170, 855, 2.2]]])));
// the stick comes down at Hazel's feet: she puts her goggles on and squints...
cut(S('b17a') - .25, t => a2(t, camKF(t, [[S('b17a') - .25, [1040, 880, 1.9]], [p2K().squint, [1035, 870, 2.05]]])));
// ...CLOSE-UP: a tiny burned oak leaf and "M.G."
const p2cuEnd = () => p2pe('b17b', 1, .2) + .35;
cut(p2K().squint + .3, t => {
  const a = t - (p2K().squint + .3), k = 1 + a * .02, dx = Math.sin(a * .8) * 6;
  return `<g transform="translate(${f1(960 + dx)} 540) scale(${f2(k)}) translate(-960 -540)">${P('p2_stick_cu')}</g>` + p2gogglePOV(t);
});
cut(p2cuEnd(), t => a2(t, camKF(t, [[p2cuEnd(), [1020, 850, 2.0]], [En('b17b'), [1020, 845, 2.5]]])));
// everyone turns, slowly, to Felix ... who tugs his collar
cut(En('b17b'), t => a2(t, [1120, 760, 1.15]));
cut(S('b17c') + 1.0, t => a2(t, camKF(t, [[S('b17c') + 1.0, [1700, 790, 2.3]], [S('b17e'), [1700, 785, 2.4]]])));
cut(S('b17e'), t => a2(t, camKF(t, [[S('b17e'), [560, 830, 2.0]], [S('b17f'), [555, 835, 2.15]]])));
cut(S('b17f'), t => a2(t, [1640, 720, 1.7]));
cut(S('b17g'), t => a2(t, camKF(t, [[S('b17g'), [875, 810, 2.6]], [S('b18'), [875, 805, 2.75]]])));
// Felix's Fast EXIT: the sign flips, the cart bolts, a wheel rolls home, Felix pedals off on the last one
cut(S('b18'), t => a2(t, camKF(t, [[S('b18'), [1560, 700, 1.3]], [En('b18'), [1540, 690, 1.33]]])));
cut(S('b19'), t => a2(t, [1150, 660, 1.0]));
cut(S('b19a'), t => a2(t, camKF(t, [[S('b19a'), [1120, 720, 1.12]], [S('b19b') - .25, [1100, 725, 1.16]]])));
// "...Deal!": close on Felix wobbling away on his one wheel, waving
cut(S('b19b') - .25, t => a2(t, camKF(t, [[S('b19b') - .25, [1525, 738, 2.6]], [S('b20'), [1530, 734, 2.7]]])));
cut(S('b20'), t => a2(t, camKF(t, [[S('b20'), [1150, 760, 1.2]], [En('b20'), [820, 820, 1.5]]])));
cut(S('b21'), t => a2(t, camKF(t, [[S('b21'), [620, 820, 1.75]], [En('b22'), [610, 830, 1.95]]]), { pipLook: [.8, -.5] }));
cut(S('b23'), t => a2(t, camKF(t, [[S('b23'), [940, 820, 1.6]], [En('b24'), [960, 830, 1.7]]])));
cut(S('b25'), t => a2(t, camKF(t, [[S('b25'), [760, 830, 1.5]], [S('b25a'), [740, 830, 1.55]]])));
cut(S('b25a'), t => a2(t, camKF(t, [[S('b25a'), [680, 840, 1.75]], [En('b25a'), [670, 845, 1.85]]])));
cut(S('b25b'), t => a2(t, camKF(t, [[S('b25b'), [560, 850, 2.4]], [S('b25c'), [555, 850, 2.5]]])));

// ═════════════ THE GREAT ENDING: the best swing in Little Oak ═════════════
// One borrowed stick, Hazel's string, the low branch of the Old Oak. The swing hangs from two knots under the branch;
// each string pivots on its own knot, so the seat stays level as it swings (angle th, one period every 2 s).
const P2SW = { lx: 1405, ly: 598, rx: 1555, ry: 582, L: 254, R: 270, pile: [1790, 990], gx: 560, gy: 925, gs: .8, hx: 1090, bx: 1245, kidY: 935 };
let _p2k2 = null;
function p2K2() {
  if (_p2k2) return _p2k2;
  return (_p2k2 = {
    rustle: p2sx('b25c', 'e1_rustle', 0, .08), knot1: p2sx('b25c', 'e1_knot', 0, .32), knot2: p2sx('b25c', 'e1_knot', 1, .44), spin: p2sx('b25c', 'spin_swing', 0, .64),
    ping: p2sx('b25d', 'phone_ping', 0, 0), shutter: p2sx('b25f', 'shutter', 0, .2), slide: p2sx('b25g', 'e1_slide_up', 0, .08),
    boing: p2sx('b25g', 'boing', 0, .5), bonk: p2sx('b25g', 'bonk', 0, .67), snort: p2sx('b25l', 'e1_snort', 0, .2),
  });
}
// the swing's amplitude (degrees) over the story
function p2swAmp(t, K) {
  if (t < K.spin) return 0;
  if (t < S('b25g')) return 26 * Ease.out(clamp((t - K.spin) / 2.2));
  if (t < K.boing) return lerp(26, 76, Ease.in(clamp((t - S('b25g')) / (K.boing - S('b25g')))));
  if (t < S('b26')) return 12 + 64 * Math.exp(-(t - K.boing) * .9);
  if (t < S('b29')) return lerp(12, 3, clamp((t - S('b26')) / 2));
  return lerp(3, 11, clamp((t - S('b29') - .6) / 2));
}
function p2swState(t, K) {
  let th;
  if (t < K.knot2) th = 0;
  else if (t < K.spin) { const a = t - K.knot2; th = 6 * Math.sin(a * 7) * Math.exp(-a * 3); }
  else th = p2swAmp(t, K) * Math.cos(Math.PI * (t - K.boing));
  const v = t < K.spin ? 0 : -p2swAmp(t, K) * Math.PI * Math.sin(Math.PI * (t - K.boing));
  const r = th * Math.PI / 180, sn = Math.sin(r), cs = Math.cos(r);
  const L = [P2SW.lx + P2SW.L * sn, P2SW.ly + P2SW.L * cs], R = [P2SW.rx + P2SW.R * sn, P2SW.ry + P2SW.R * cs];
  return { th, v, L, R, c: [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2], ang: Math.atan2(R[1] - L[1], R[0] - L[0]) * 180 / Math.PI };
}
// the homemade swing (strings + the bare stick), hung, with its two knots; seat ends L and R
function p2homeSwing(L, R, knots = [1, 1]) {
  let s = p2twine(P2SW.lx, P2SW.ly, L[0], L[1], 0) + p2twine(P2SW.rx, P2SW.ry, R[0], R[1], 0);
  const cx = (L[0] + R[0]) / 2, cy = (L[1] + R[1]) / 2, ang = Math.atan2(R[1] - L[1], R[0] - L[0]) * 180 / Math.PI;
  s += p2fs(cx, cy + 4, 90 + ang, P2SEAT, { k: 1.3 });
  s += p2knot(L[0], L[1] + 2, .8) + p2knot(R[0], R[1] + 2, .8);
  if (knots[0]) s += p2knot(P2SW.lx, P2SW.ly, knots[0]);
  if (knots[1]) s += p2knot(P2SW.rx, P2SW.ry, knots[1]);
  return s;
}
// Grandpa's garden fence at the Old Oak (upstage right, behind the leaf pile), with its vegetable bed: part 1's very
// fence (FEN in shots_b, drawn with FUNA.gardenFence and FUNA.gardenBed, same arguments), so the gaps Act One showed are
// the gaps here. p2fence is the same design, only for the case the shared kit is missing.
const P2F = typeof FEN !== 'undefined' ? { x0: FEN.x0, y: FEN.y, n: FEN.n, gaps: [...FEN.miss].sort((a, b) => b - a) } : { x0: 1480, y: 884, n: 25, gaps: [19, 14, 9, 8, 4] };   // gaps in the order Felix plants them back (right to left)
const P2GAP = typeof FUNA !== 'undefined' && FUNA.FENCE ? FUNA.FENCE.gap : 34;
const p2gapX = i => P2F.x0 + i * P2GAP;
function p2garden(miss = P2F.gaps) {
  const F = typeof FUNA !== 'undefined' ? FUNA : null, x1 = P2F.x0 + (P2F.n - 1) * P2GAP;
  let s = F && F.gardenBed ? F.gardenBed(P2F.x0 - 40, x1 + 40, P2F.y - 40, 6) : '';
  return s + (F && F.gardenFence ? F.gardenFence(P2F.x0, P2F.y, P2F.n, { miss, clue: true }) : p2fence(P2F.x0, P2F.y, P2F.n, { gone: i => miss.includes(i) ? 1 : 0 }));
}
const P2SEAT = 25;   // the swing seat's stick (its own knots and lean; not one of the five the fence is missing)
// one of the fence sticks, loose: part 1's FUNA.fenceStick (stick i of the fence, so it is that very stick), centred on
// (cx, cy) and turned ang degrees from upright; o: fenceStick's colours (col, colD, lit, glit) and k, a scale
function p2fs(cx, cy, ang, i, o = {}) {
  const k = o.k || 1;
  if (typeof FUNA === 'undefined' || !FUNA.fenceStick) return p2stickC(cx, cy, 124 * k, ang, { w: 11 * k, mark: true });
  return `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f2(ang)})${k !== 1 ? ` scale(${f2(k)})` : ''}">${FUNA.fenceStick(0, 64, i, o)}</g>`;
}
// the warm glow of the last big laugh: golden leaves drifting down, soft stars
function p2glow(t, t0, k) {
  if (k <= 0) return '';
  let s = '';
  for (let i = 0; i < 12; i++) { const a = t - t0 - i * .25; if (a < 0) continue; const x = 700 + (i * 173) % 1100 + Math.sin(a * 1.4 + i) * 60, y = 260 + a * 110; if (y > 1000) continue; s += GEO.leaf(x, y, .55, a * 80 + i * 30, i % 3 ? p2P.honey : p2P.ochreLit); }
  return `<g opacity="${f2(k)}">${s}${FX.sparkles(t, 1150, 620, 520, 9, 77, '#fff3c4')}</g>`;
}
function p2tear(x, y, k = 1, op = 1) { return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(op)}"><path d="M0 -7C4 -1 6 3 6 6C6 10 3 12 0 12C-3 12 -6 10 -6 6C-6 3 -4 -1 0 -7Z" fill="#a9cfd6"/><ellipse cx="-2" cy="5" rx="1.6" ry="2.6" fill="${p2P.milk}"/></g>`; }
function p2snort(t, t0, x, y) { const a = t - t0; if (a < 0 || a > .8) return ''; let s = ''; for (let i = 0; i < 3; i++) { const r = 8 + a * 30 + i * 4, px = x - 10 - a * 60 - i * 14, py = y - a * 20 + i * 6; s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r)}" fill="${p2P.milk}" opacity="${f2((1 - a / .8) * .85)}"/>`; } return s; }
// laughing (heads back, shaking with each "ha"): tilt and bounce from the mouth's open-ness
const p2laugh = (m, t) => ({ tilt: -10 - m * 8, bob: -Math.abs(Math.sin(t * 11)) * 5 * (m > .05 ? 1 : 0) });
function p2oakEnd(t, o = {}) {
  const K = p2K2(), G = P2SW;
  let s = '', back = '';
  const sw = p2swState(t, K);
  const hung = t > K.knot2;
  // ── the swing (before it is hung, Sammy carries it up)
  s += p2garden();
  // ── Grandpa
  {
    let gy = G.gy, sy = 1, look = [1, .1], happy = false, headRot = 0, talk, tear = 0, closed = false;
    const ho = [0, 1, 2].map(i => p2ph('b25k', i, .1 + i * .35));
    if (t > S('b25k') - .2 && t < S('b25l')) { let b = 0; for (const h of ho) b = Math.max(b, p2hump(t, h - .05, h + .38)); gy -= b * 12; sy = 1 + b * .035; look = [.9, .1]; }
    if (t > S('b25l') && t < S('b25m')) look = [.9, 0];
    if (t > S('b25m') - .1 && t < S('b26') - .1) { happy = true; headRot = -6; talk = .35 + Math.abs(Math.sin(t * 10)) * .4; tear = .7; const b = Math.abs(Math.sin(t * 10)); gy -= b * 6; }
    if (t > S('b27') && t < En('b28')) closed = true;
    s += A('grandpa', t, { x: G.gx, y: gy, s: G.gs, sy, look, happy, headRot, talk, tear, closed, bow: t > S('b27') - .5 && t < En('b28') ? prog(t, S('b27') - .5, S('b27') + .5) : 0 });
  }
  // the leaf pile (Benny lands in it); his legs stick out until he pops up
  const burst = t > K.bonk ? t - K.bonk : -1, pop = S('b25h');
  let inPile = '';
  if (t > K.bonk && t < pop + .05) {
    const kick = Math.sin(t * 16) * 7;
    inPile = `<clipPath id="p2pc"><path d="M1500 0H2100V${G.pile[1] - 20}H1500Z"/></clipPath><g clip-path="url(#p2pc)">${A('benny', t, { x: G.pile[0] + 6, y: 858 + Math.exp(-(t - K.bonk) * 8) * -30, s: .85, rot: 180 + kick, pose: 'excited', mood: 'surprised' })}</g>`;
  }
  s += inPile + p2leafPile(t, G.pile[0], G.pile[1], 1, burst);
  if (t > pop - .05) s += p2leafBurst(t - pop, G.pile[0], G.pile[1] - 10, .7);
  // ── Hazel (holding her bundle: leaf, sock, string, walnut shell)
  {
    let hp = 'pray', hm = 'happy', hl = [.7, -.2], tilt = 0, hdy = 0, f = 1;
    const mH = mouth('HAZEL', t);
    if (t > K.rustle - .1 && t < K.rustle + .6) { hp = 'point'; hl = [.8, -.2]; }
    if (t > K.boing - .4 && t < K.bonk + .6) { hm = 'gasp'; hp = 'gasp'; hl = [1, -.3]; }
    if (t > S('b25j') - .05 && t < En('b25j') + .3) { const L = p2laugh(mH, t); hm = 'joy'; tilt = L.tilt; hdy = L.bob; }
    else if (t > En('b25j') + .3 && t < S('b25k')) { hm = 'happy'; hdy = Math.sin(t * 6) * 2; }
    if (t > S('b25k') && t < S('b25m')) { hm = 'happy'; hl = [-1, -.1]; }
    if (t > S('b25k') + .8 && t < S('b29') + .5) { f = -1; hl = [.9, -.1]; }
    if (t > S('b27') - .5 && t < En('b28') + .2) hm = 'pray';
    if (t > S('b25m') - .05 && t < S('b26')) { hm = 'joy'; const m = .4 + Math.abs(Math.sin(t * 11)) * .4; tilt = -10 - m * 6; hdy = -Math.abs(Math.sin(t * 11)) * 5; }
    let h = A('hazel', t, { x: G.hx, y: G.kidY, s: .95, f, pose: hp, mood: hm, look: hl, tilt, headDy: hdy, talk: t > S('b25m') && t < S('b26') ? Math.max(mH, .3) : undefined });
    if (hp === 'pray') h += `<g transform="translate(${G.hx} ${G.kidY}) scale(${.95 * f} .95)">${p2bundle(20, -104, .8)}</g>`;
    if (t > En('b25j') && t < S('b25k') + .6) h += p2tear(G.hx + 34 * f, G.kidY - 150, 1, 1 - clamp((t - S('b25k')) / .6));
    s += h;
    // the string, tossed from her bundle to Sammy's stick
    if (t > K.rustle && t < K.rustle + .45) { const u = clamp((t - K.rustle) / .35); s += p2twine(G.hx + 60, G.kidY - 100, lerp(G.hx + 60, 1310, u), lerp(G.kidY - 100, 900, u), -60 * u) + p2twine(G.hx + 60, G.kidY - 100, lerp(G.hx + 60, 1410, u), lerp(G.kidY - 100, 905, u), -40 * u); }
  }
  // ── Benny: watches, itches for a turn, squeezes on, goes too high, flips into the leaves, pops up laughing
  const onSeat0 = K.slide + .05, onSeat1 = K.boing;
  let bennyFront = '';
  {
    const mB = mouth('BENNY', t);
    if (t < onSeat0 - .3 || (t > S('b26') - .2)) {
      let pose = 'idle', mood = 'happy', look = [.8, -.3], bx = G.bx, rot = 0, f = 1, by = G.kidY + 5;
      if (t > S('b26') - .2) { const u = clamp((t - S('b26') + .2) / 1.5); bx = lerp(G.pile[0] - 10, 1270, Ease.io(u)); by -= u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 4)) * 14 : 0; f = -1; look = [-1, -.1]; }
      if (t > S('b25d') && t < onSeat0) { pose = 'excited'; mood = 'excited'; }
      if (t > S('b27') - .5 && t < En('b28') + .2) { pose = 'pray'; mood = 'pray'; }
      if (t > S('b29') + 1) { f = 1; look = [.8, -.4]; mood = 'happy'; }
      s += A('benny', t, { x: bx, y: by, s: .85, f, pose, mood, look, rot });
    } else if (t < onSeat0) {
      const u = clamp((t - (onSeat0 - .3)) / .3), tx = sw.c[0] + 36, ty = sw.c[1] - 6;
      bennyFront = A('benny', t, { x: lerp(G.bx, tx, u), y: lerp(G.kidY + 5, ty, u) - Math.sin(u * Math.PI) * 80, s: lerp(.85, .78, u), pose: 'excited', mood: 'joy' });
    } else if (t < onSeat1) {
      bennyFront = A('benny', t, { x: sw.c[0] + 36, y: sw.c[1] - 6, s: .78, pose: 'excited', mood: t > onSeat1 - .35 ? 'surprised' : 'joy', rot: -sw.th * .2 });
    } else if (t < K.bonk) {
      const st = p2swState(K.boing, K), u = (t - K.boing) / (K.bonk - K.boing);
      const x = lerp(st.c[0] + 36, G.pile[0] + 6, u), y = st.c[1] - 6 - 560 * u + (858 - st.c[1] + 6 + 560) * u * u;
      bennyFront = A('benny', t, { x, y, s: .8, pose: 'excited', mood: 'surprised', rot: -u * 540 }) + p2speed(x, y - 120, 1, -1 + 2 * u, 60, 1 - u, 3);
    } else if (t < pop) {
      // (drawn in the pile above)
    } else {
      const a = t - pop, up = a < .35 ? Math.sin(a / .35 * Math.PI) * 90 : 0;
      let mood = 'joy', rot = 0, pose = 'excited';
      if (t < En('b25h') + .2) { const L = p2laugh(mB, t); rot = mB > .05 ? -6 - mB * 5 : 0; } else pose = 'idle';
      if (t > S('b25k') && t < S('b25m')) { mood = 'happy'; }
      if (t > S('b25m') - .05) { mood = 'joy'; rot = -8 - Math.abs(Math.sin(t * 11)) * 5; pose = 'excited'; }
      s += A('benny', t, { x: G.pile[0] - 10, y: G.pile[1] - 14 - up, s: .85, f: -1, pose, mood, look: t > S('b25k') + .5 ? [-1, -.1] : [-.6, 0], rot });
      s += GEO.leaf(G.pile[0] - 14, G.pile[1] - 14 - up - 258, .5, 30, p2P.coral) + GEO.leaf(G.pile[0] + 8, G.pile[1] - 14 - up - 262, .42, -40, p2P.ochre);
      if (t > K.snort - .05 && t < K.snort + .8) s += p2snort(t, K.snort, G.pile[0] - 40, G.pile[1] - 170);
    }
  }
  // ── Sammy and the swing
  {
    let sv = '';
    const mS = mouth('SAMMY', t);
    if (t < K.rustle + .3) {
      // holding the borrowed stick, ready
      sv += A('sammy', t, { x: 1350, y: G.kidY, s: 1, f: -1, pose: 'present', lift: .9, coin: false, item: p2stickC(0, -30, 96, -6, { w: 10 }), mood: 'excited', look: [.8, -.2] });
    } else if (t < K.knot1) {
      const u = Ease.io(clamp((t - (K.rustle + .3)) / (K.knot1 - K.rustle - .35))), x = lerp(1350, G.lx, u), y = lerp(G.kidY, 572, u) - Math.sin(u * Math.PI) * 70;
      const sway = Math.sin(t * 6) * 6;
      sv += p2twine(x - 4, y - 18, x - 75 + sway, y + 130, 0) + p2twine(x + 4, y - 18, x + 75 + sway, y + 130, 0) + p2fs(x + sway, y + 134, 90, P2SEAT, { k: 1.3 });
      sv += A('sammy', t, { x, y, s: 1, pose: 'fly', coin: false, mood: 'determined', look: [.5, -.3] });
    } else if (t < K.knot2) {
      const u = Ease.io(clamp((t - K.knot1 - .07) / (K.knot2 - K.knot1 - .14))), x = lerp(G.lx, G.rx, u), y = lerp(572, 554, u) - Math.sin(u * Math.PI) * 30;
      const Lend = [G.lx, G.ly + G.L], phi = lerp(58, 0, u) * Math.PI / 180, Rend = [Lend[0] + 150 * Math.cos(phi), Lend[1] + 150 * Math.sin(phi)];
      sv += p2twine(G.lx, G.ly, Lend[0], Lend[1], 0) + p2twine(x + 4, y - 4, Rend[0], Rend[1], 0) + p2fs((Lend[0] + Rend[0]) / 2, (Lend[1] + Rend[1]) / 2 + 4, 90 + phi * 180 / Math.PI, P2SEAT, { k: 1.3 }) + p2knot(G.lx, G.ly, popScale(clamp((t - K.knot1) / .25)));
      sv += A('sammy', t, { x, y, s: 1, pose: u > 0 && u < 1 ? 'fly' : 'stand', coin: false, mood: 'determined', look: [.6, .6] });
      if (t - K.knot1 < .5) sv += FX.star(G.lx, G.ly, 10 * (1 - (t - K.knot1) / .5), 1);
    } else {
      sv += p2homeSwing(sw.L, sw.R, [1, popScale(clamp((t - K.knot2) / .25))]);
      if (t - K.knot2 < .5) sv += FX.star(G.rx, G.ry, 10 * (1 - (t - K.knot2) / .5), 1);
      const dn0 = K.knot2 + .15, dn1 = K.spin - .2;
      const wind = clamp(Math.abs(sw.v) / 160), seatX = sw.c[0] - 30, seatY = sw.c[1] - 7;
      let x, y, pose = 'stand', mood = 'joy', tilt = 0, wingA, rot = 0, look = [.4, -.2], hdy = 0, blink, fly = false;
      if (t < dn1) { const u = Ease.io(clamp((t - dn0) / (dn1 - dn0))); x = lerp(G.rx, seatX, u); y = lerp(554, seatY, u) - Math.sin(u * Math.PI) * 40; fly = u > 0 && u < 1; mood = 'excited'; look = [0, .8]; }
      else if (t < S('b26') - .3 || t > S('b29') + 1.1) {
        x = seatX; y = seatY; rot = -sw.th * .18;
        if (t > K.boing - .3 && t < K.bonk + .5) { mood = 'excited'; look = [1, .2]; }
        if (t > K.bonk + .5 && t < S('b25i')) { mood = 'happy'; look = [1, .4]; }
        if (t > S('b25i') - .05 && t < En('b25i') + .3) { const L = p2laugh(mS, t); mood = 'joy'; tilt = L.tilt; hdy = L.bob; wingA = -118 + Math.sin(t * 11) * 6; }
        else if (t > En('b25i') + .3 && t < S('b25k')) { mood = 'happy'; wingA = -110; hdy = Math.sin(t * 7) * 2; }
        if (t > S('b25k') && t < S('b25m')) { mood = 'happy'; look = [-1, -.1]; }
        if (t > S('b25m') - .05 && t < S('b26') - .3) { const m = .5 + Math.abs(Math.sin(t * 11)) * .4; mood = 'joy'; tilt = -12 - m * 6; hdy = -Math.abs(Math.sin(t * 11)) * 5; wingA = -118; }
        if (t > S('b29') + 1.1) { pose = 'sing'; mood = 'happy'; tilt = 0; }
      } else if (t < S('b29') + 1.1) {
        // down beside Grandpa for the prayer, then back up to the swing to sing
        const P0 = [seatX, seatY], P1 = [985, G.kidY];
        if (t < S('b29')) { const u = Ease.io(clamp((t - (S('b26') - .3)) / 1.1)); x = lerp(P0[0], P1[0], u); y = lerp(P0[1], P1[1], u) - Math.sin(u * Math.PI) * 60; fly = u > 0 && u < 1; mood = t > S('b27') - .5 && t < En('b28') ? 'pray' : 'happy'; look = [-1, -.2]; wingA = mood === 'pray' ? 30 : undefined; hdy = mood === 'pray' ? 6 : 0; }
        else { const u = Ease.io(clamp((t - S('b29') - .2) / .9)); x = lerp(P1[0], seatX, u); y = lerp(P1[1], seatY, u) - Math.sin(u * Math.PI) * 90; fly = u > 0 && u < 1; mood = 'excited'; }
      }
      sv += A('sammy', t, { x, y, s: 1, f: (t > S('b26') - .3 && t < S('b29')) ? -1 : 1, pose: fly ? 'fly' : pose, mood, tilt, wingA, rot, look, headDy: hdy, wind: fly ? undefined : .08 + wind * .9, coin: false, talk: pose === 'sing' ? Math.max(.35, mS) : undefined, notes: pose === 'sing' });
      if (t > S('b25i') && t < S('b25k') + .5) sv += p2tear(x + 34, y - 100, 1, 1 - clamp((t - S('b25k')) / .5));
      if (t > S('b29') + 1.1) sv += FX.notes(t, S('b29') + 1.2, x + 50, y - 110, 4, 4.8);
    }
    s += sv + bennyFront;
  }
  // ── Glitz & Glam swoop in filming
  if (t > K.ping - .2 && t < S('b26')) {
    const a = t - K.ping, u = Ease.out(clamp(a / .9));
    const hov = (tw, x1, y1, ph) => {
      const x = lerp(2250, x1, u), y = lerp(320, y1, u) + Math.sin(t * 3 + ph) * 8;
      const canBuy = t > S('b25f') && t < En('b25f') + .5, lk = t > K.boing - .3 && t < K.bonk + 1 ? [.3, 1] : canBuy ? [tw === 'glitz' ? .6 : -.6, 0] : [-.6, .3];
      let g = A(tw, t, { x, y, s: .95, f: -1, phone: true, look: lk, lean: 6 }) + p2flap(x + 10, y - 48, 1.35, t + ph, 14, p2P.slateDk);
      if (tw === 'glitz' && t > K.shutter - .02 && t < K.shutter + .35) g += FX.star(x - 62, y - 160, 16 * Math.sin(clamp((t - K.shutter) / .35) * Math.PI), 1, '#ffffff');
      return g;
    };
    s += hov('glitz', 1690, 470, 0) + hov('glam', 1850, 530, 1.7);
  }
  // ── the last laugh glows
  if (t > S('b25m') - .2 && t < S('b27')) s += p2glow(t, S('b25m') - .2, clamp((t - S('b25m') + .2) / .6) * (1 - clamp((t - S('b26') - 1.2) / .8)));
  // ── little birds come to listen to the song
  if (t > S('b29')) {
    const BD = [[1232, '#6f9ad0', -1, 1.0], [1300, '#e8a05a', -1, 1.5], [1604, '#9ad06a', -1, 2.0]];
    BD.forEach(([bx, col, f, d]) => {
      const u = Ease.out(clamp((t - S('b29') - d) / 1.1)); if (u <= 0) return;
      const yb = 602 - (bx - 1146) * 57 / 466, x = lerp(bx + 500, bx, u), y = lerp(yb - 300, yb, u);
      s += CH.birdie({ x, y, s: .9, f, t, col, listen: u >= 1 }) + (u < 1 ? p2flap(x, y - 34, .7, t, 28, col) : '');
    });
  }
  return s;
}
trans(S('b25c'), 'leaf', 1.1, { seed: 8 });
function p2oak(t, c, o = {}) { return oakScene(t, c, p2oakEnd(t, o), { rays: o.rays === undefined ? .5 : o.rays }); }
cut(S('b25c'), t => p2oak(t, camKF(t, [[S('b25c'), [1380, 740, 1.4]], [En('b25c'), [1400, 730, 1.45]]])));
cut(S('b25d'), t => p2oak(t, camKF(t, [[S('b25d'), [1500, 680, 1.35]], [En('b25f'), [1520, 670, 1.4]]])) + magPicsUI(t, S('b25d'), En('b25f')));
cut(S('b25g'), t => { const K = p2K2(), [sx, sy] = shake(t, K.bonk, 6, .3); return `<g transform="translate(${f1(sx)} ${f1(sy)})">${p2oak(t, camKF(t, [[S('b25g'), [1480, 700, 1.3]], [K.bonk, [1520, 700, 1.32]], [S('b25k'), [1460, 720, 1.3]]]))}</g>`; });
cut(S('b25k'), t => p2oak(t, camKF(t, [[S('b25k'), [880, 760, 1.85]], [S('b25l'), [870, 760, 1.95]]])));
cut(S('b25l'), t => p2oak(t, camKF(t, [[S('b25l'), [1220, 740, 1.2]], [S('b25m'), [1220, 740, 1.2]], [S('b26'), [1200, 745, 1.28]]]), { rays: lerp(.5, 1, clamp((t - S('b25m')) / .8)) }));
// the prayer beneath the Old Oak (the empty swing sways behind them)
cut(S('b26'), t => p2oak(t, camKF(t, [[S('b26'), [880, 760, 1.5]], [S('b27'), [890, 755, 1.55]]]), { rays: .8 }));
cut(S('b27'), t => p2oak(t, camKF(t, [[S('b27'), [930, 740, 1.38]], [En('b28'), [935, 750, 1.5]]]), { rays: 1 }));
// the song from the homemade swing; little birds land on the branch to listen
cut(S('b29'), t => p2oak(t, camKF(t, [[S('b29'), [1200, 720, 1.25]], [S('b30'), [1260, 710, 1.32]]]), { rays: .7 }));
cut(S('b30'), t => p2oak(t, camKF(t, [[S('b30'), [1150, 745, 1.45]], [En('b31') + 1, [1175, 740, 1.56]]]), { rays: .7 }));
