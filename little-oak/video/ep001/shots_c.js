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
const PIP_COUNTER = [1330, 785];
function actTwoCast(t, o = {}) {
  const landed = prog(t, S('b00'), S('b00') + 1.2, Ease.out);
  const cartGone = prog(t, S('b19'), S('b19') + 2.2, Ease.in);
  const swingAt = S('b04');
  const pipDown = prog(t, S('b20'), S('b20') + 1.2, Ease.io);
  const cast = { grandpa: 880, hazel: 500, benny: 340, sammy: lerp(PIP_COUNTER[0], 1080, pipDown), felix: FEN_X + cartGone * 900, glitz: 900, glam: 1260 };
  const lm = lookMap(t, cast, { felix: -1, glitz: 1, glam: -1 });
  let s = '';
  // magpies swoop overhead on their swings
  if (t > swingAt && t < S('b19')) {
    const u = clamp((t - swingAt) / 1.3);
    const swing = (twin, x0, ph, broken) => {
      const ang = Math.sin(t * 2.2 + ph) * 18 * (1 - (broken ? 1 : 0));
      const px = lerp(-300, x0, Ease.out(u)) + (twin === 'glam' ? 200 * (1 - u) : 0);
      let g = `<g transform="translate(${f1(px)} -120) rotate(${f2(ang)})"><path d="M-50 0 V420 M50 0 V420" stroke="${STYLE_V2 ? STYLE.PAL.ochre : '#f2c23a'}" stroke-width="5"/>`;
      const snapped = broken && t > S('b16');
      if (!snapped) g += (STYLE_V2 ? `<rect x="-62" y="416" width="124" height="16" rx="6" fill="${STYLE.PAL.rose}"/><path d="M-62 425 H62 V426 a6 6 0 0 1 -6 6 H-56 a6 6 0 0 1 -6 -6Z" fill="${STYLE.dk(STYLE.PAL.rose, .2)}"/>` : `<rect x="-62" y="416" width="124" height="16" rx="6" fill="#ff8ac0" stroke="${OUT}" stroke-width="3.5"/>`) + A(twin, t, { x: 0, y: 418, s: 1.0, look: [.4, .2], phone: true });
      g += `</g>`;
      return g;
    };
    s += swing('glitz', 820, 0, false);
    if (t < S('b16') + .25) s += swing('glam', 1240, 1.3, true);
  }
  // Glam tumbling into the hay
  if (t > S('b16') && t < S('b19') + 3) {
    const u = clamp((t - S('b16') - .2) / 1.4);
    const gx = lerp(1240, 1150, u), gy = lerp(300, 990, Ease.bounce(u));
    s += A('glam', t, { x: gx, y: gy, s: 1.0, rot: u < 1 ? u * 540 : 0, look: [.3, 0], phone: false });
    if (u >= 1) s += `<g transform="translate(1160 ${940})">${[...Array(5)].map((_, i) => `<path d="M${-30 + i * 14} 0 l${(i % 2) * 8 - 4} -26" stroke="${STYLE_V2 ? STYLE.PAL.ochreLit : '#e8c86a'}" stroke-width="4"${STYLE_V2 ? ' stroke-linecap="round"' : ''}/>`).join('')}</g>`;
    s += FX.glitter(t, S('b16') + .1, 1240, 290, 260, 7);
    // the painted twigs revealed
    if (t > S('b16') + .3) s += `<g transform="translate(1240 ${f1(300 + clamp((t - S('b16') - .3) / .9) * 690)}) rotate(${f2(clamp((t - S('b16') - .3) / .9) * 80)})">${STYLE_V2 ? `<path d="M-70 0 H70" stroke="${STYLE.PAL.grey}" stroke-width="12" stroke-linecap="round"/><path d="M-66 3 H66" stroke="${STYLE.PAL.greyD}" stroke-width="5" stroke-linecap="round"/><path d="M-30 0 l-14 -18 M30 0 l12 -16" stroke="${STYLE.PAL.grey}" stroke-width="6" stroke-linecap="round"/>` : `<path d="M-70 0 H70" stroke="#8a8a80" stroke-width="12"/><path d="M-30 0 l-14 -18 M30 0 l12 -16" stroke="#8a8a80" stroke-width="6"/>`}</g>`;
  }
  // Grandpa, Hazel, Benny
  s += A('benny', t, { x: 340, y: 1015, s: .95, pose: t > S('b23') && t < En('b23') + .5 ? 'excited' : 'idle', look: lm.benny, bulbs: t > S('b23') ? prog(t, S('b23') + 1.4, S('b23') + 3) : 0, mood: t > S('b27') && t < En('b28') ? 'pray' : 'happy' });
  s += A('hazel', t, { x: 500, y: 1020, s: 1.0, pose: t > S('b24') ? 'coins' : 'coins', look: lm.hazel, mood: t > S('b24') && t < En('b24') + 2 ? 'worried' : 'happy' });
  const gGlance = t > S('b25') && t < S('b26');
  s += A('grandpa', t, { x: 600, y: 1030, s: .85, look: gGlance ? [-1, .1] : lm.grandpa, tear: t > S('b22') && t < En('b22') + 1 ? .8 : 0, smile: gGlance && t < S('b25') + 1.4 ? false : undefined, lid: gGlance && t < S('b25') + 1.4 ? .38 : undefined });
  // cart + Felix
  if (cartGone < 1) {
    s += cart({ x: SQ.cartX + cartGone * 1100, y: SQ.cartY, s: SQ.cartS, t, swingSpin: t > S('b03') ? (t - S('b03')) * 4 * Math.exp(-(t - S('b03')) * .3) + t * .6 : t * .6, closed: clamp((t - S('b18')) / .45), wheelRot: cartGone * 900 });
    const fp = t > S('b03') && t < En('b03') ? 'spin' : t > S('b15') && t < S('b17') ? 'shrug' : t > S('b18') ? 'flip' : 'present';
    s += A('felix', t, { x: cast.felix, y: 1010, s: 1.05, f: -1, pose: fp, look: lm.felix, mood: t > S('b15') && t < S('b17') ? 'shock' : t > S('b16') ? 'panic' : 'sly' });
    // FREE Glitter Perch
    const gp = prog(t, W('b03', 'glitter') - .2, W('b03', 'glitter') + .3, Ease.back);
    if (gp > 0 && t < S('b16')) s += `<g transform="translate(1660 760) scale(${f2(gp)})">${STYLE_V2 ? `<path d="M0 0 V40 M-24 40 H24" stroke="${STYLE.PAL.ochre}" stroke-width="8" stroke-linecap="round"/><path d="M-40 0 H40" stroke="${STYLE.PAL.rose}" stroke-width="10" stroke-linecap="round"/>` : `<path d="M-40 0 H40" stroke="#ff8ac0" stroke-width="10"/><path d="M0 0 V40 M-24 40 H24" stroke="#f2c23a" stroke-width="8"/>`}${FX.sparkles(t, 0, -10, 50, 5, 51)}</g>`;
  }
  if (cartGone > 0) s += FX.dust(t, S('b19') + .3, 1500 + cartGone * 600, 1010, 8, 61);
  // Sammy on the counter → flutters down to Grandpa
  const hover = t > S('b19') && pipDown === 0 ? -40 * prog(t, S('b19'), S('b19') + .4, Ease.out) + Math.sin(t * 9) * 5 : 0;
  const pipY = lerp(PIP_COUNTER[1] + hover, 1010, pipDown) - Math.sin(pipDown * Math.PI) * 80;
  const pipPose = t > S('b21') && t < En('b22') ? 'offer' : (pipDown > 0 && pipDown < 1) || (t > S('b19') && pipDown === 0) ? 'fly' : 'hold';
  const pipX = landed < 1 ? lerp(1100, PIP_COUNTER[0], landed) : cast.sammy;
  const pipF = t > S('b20') ? -1 : 1;
  s += A('sammy', t, { x: pipX, y: landed < 1 ? lerp(500, PIP_COUNTER[1], landed) : pipY, s: 1.05, f: pipF, pose: landed < 1 ? 'fly' : pipPose, lift: .8, look: o.pipLook || lm.sammy, mood: o.pipMood || 'happy', tagOnCoin: .65, coinGlow: .7, coin: true });
  return s;
}
trans(S('b00'), 'leaf', 1.1, { seed: 6 });
function a2(t, c, o = {}) { return squareScene(t, c, actTwoCast(t, o), { noCart: true, hay: true }); }
cut(S('b00'), t => a2(t, camKF(t, [[S('b00'), [1300, 700, 1.15]], [En('b00'), [1360, 720, 1.25]]])));
cut(S('b01'), t => a2(t, camKF(t, [[S('b01'), [1400, 720, 1.25]], [En('b01'), [1460, 720, 1.3]]])));
cut(S('b02'), t => a2(t, camKF(t, [[S('b02'), [900, 780, 1.7]], [En('b02'), [900, 780, 1.75]]])));
cut(S('b03'), t => a2(t, camKF(t, [[S('b03'), [1500, 700, 1.3]], [En('b03'), [1560, 680, 1.4]]])));
cut(S('b04'), t => a2(t, camKF(t, [[S('b04'), [1150, 560, 1.12]], [En('b07'), [1100, 520, 1.18]]]), { pipLook: [.2, -1] }) + magPicsUI(t));
function magPicsUI(t) {
  const p = env(t, S('b05') - .1, En('b07') + .4, .3, .3); if (p <= 0) return '';
  const V = STYLE_V2 ? V2K : null;
  let s = V ? `<g opacity="${f2(p)}">${V.chip(270, 104, 420, 88, { T: 8, r: 40 })}<circle cx="110" cy="104" r="28" fill="${V.PAL.rose}"/>${V.lune(110, 104, 28, 28, 315, 135, V.dk(V.PAL.rose, .18))}<circle cx="110" cy="104" r="9" fill="${V.PAL.milk}"/>${V.T(290, 120, 'MagPics', { size: 48, font: 'Fraunces', fill: V.PAL.plum })}` : `<g opacity="${f2(p)}"><rect x="60" y="60" width="420" height="88" rx="44" fill="#fff" stroke="${OUT}" stroke-width="5"/><circle cx="110" cy="104" r="28" fill="#ff8ac0" stroke="${OUT}" stroke-width="3"/>${txt(290, 120, 'MagPics', { size: 48, font: 'Fraunces', fill: '#c43b8a', stroke: false })}`;
  const heart = 'M0 12 C-26 -8 -14 -28 0 -14 C14 -28 26 -8 0 12Z';
  for (let i = 0; i < 8; i++) { const a = (t - S('b05')) - i * .35; if (a < 0 || a > 2.4) continue; s += `<g transform="translate(${f1(1700 + Math.sin(a * 3 + i) * 30)} ${f1(900 - a * 260)})" opacity="${f2(1 - a / 2.4)}">${V ? `<path d="${heart}" fill="${V.PAL.coral}"/><path d="M0 -14 C14 -28 26 -8 0 12Z" fill="${V.PAL.coralDk}"/>` : `<path d="${heart}" fill="#ff5a8a" stroke="${OUT}" stroke-width="3"/>`}</g>`; }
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
cut(S('b14'), t => a2(t, camKF(t, [[S('b14'), [1440, 720, 1.4]], [En('b15'), [1500, 700, 1.45]]]), { pipMood: 'happy' }));
cut(S('b16'), t => a2(t, camKF(t, [[S('b16'), [1200, 520, 1.05]], [S('b16') + 1.4, [1050, 760, 1.15]], [En('b17'), [1000, 820, 1.4]]])));
cut(S('b18'), t => a2(t, camKF(t, [[S('b18'), [1600, 680, 1.25]], [En('b19'), [1500, 700, 1.0]]])));
cut(S('b20'), t => a2(t, camKF(t, [[S('b20'), [1150, 760, 1.2]], [En('b20'), [980, 800, 1.5]]])));
cut(S('b21'), t => a2(t, camKF(t, [[S('b21'), [960, 800, 1.6]], [En('b22'), [920, 790, 1.85]]]), { pipLook: [.8, -.5] }));
cut(S('b23'), t => a2(t, camKF(t, [[S('b23'), [520, 760, 1.5]], [En('b24'), [560, 780, 1.6]]])));
cut(S('b25'), t => a2(t, camKF(t, [[S('b25'), [760, 760, 1.9]], [En('b26'), [800, 760, 1.7]]])));
// prayer beneath the Old Oak
function prayerCast(t, walk = 0) {
  let s = '';
  const w = walk;
  s += A('grandpa', t, { x: 520 + w * 120, y: 930, s: .8, bow: t < En('b28') ? prog(t, S('b27') - .4, S('b27') + .6) : 0, closed: t > S('b27') && t < En('b28'), pose: w > 0 ? 'walk' : 'idle', walkPhase: t * 1.2, look: w > 0 ? [.6, 0] : [0, 0] });
  const pr = t > S('b27') - .5 && t < En('b28') + .2;
  s += A('hazel', t, { x: 1060 + w * 160, y: 935, s: .95, f: -1, pose: pr ? 'pray' : 'clip', mood: pr ? 'pray' : 'happy' });
  s += A('benny', t, { x: 1240 + w * 160, y: 940, s: .9, f: -1, pose: pr ? 'pray' : 'idle', mood: pr ? 'pray' : 'happy' });
  s += A('sammy', t, { x: 900 + w * 200, y: 935, s: 1, f: w > 0 ? 1 : -1, pose: 'stand', mood: pr ? 'pray' : (t > S('b29') && t < S('b30') ? 'joy' : 'happy'), wingA: pr ? 30 : undefined, headDy: pr ? 6 : 0 });
  return s;
}
trans(S('b27'), 'fade', 1.0);
cut(S('b27'), t => oakScene(t, camKF(t, [[S('b27'), [880, 740, 1.4]], [En('b28'), [890, 750, 1.52]]]), prayerCast(t), { rays: 1 }));
cut(S('b29'), t => {
  const w = prog(t, S('b29'), S('b31') + 2, Ease.sine);
  let inner = prayerCast(t, w);
  // birds on the branch stop to listen
  const listen = t > S('b29') + 1.2;
  inner += CH.birdie({ x: 1320, y: 580, s: 1.2, f: -1, t, listen, col: '#6f9ad0' }) + CH.birdie({ x: 1420, y: 570, s: 1.1, f: -1, t, listen, col: '#e8a05a' }) + CH.birdie({ x: 1500, y: 560, s: 1.0, f: -1, t, listen, col: '#9ad06a' });
  inner += FX.notes(t, S('b29') + .3, 920 + w * 200, 820, 4, 5.4);
  return oakScene(t, camKF(t, [[S('b29'), [1040, 700, 1.3]], [En('b31'), [1180, 680, 1.25]]]), inner, { rays: .7 });
});
