// EP004 shot list, part D: ACT TWO "The Steward Stripe" (b00-b35: Turnip's Trading Post in winter, the mended scarf, the
// seatless Swing 2.0 outside, the thank-you prayer) and THE OWL'S DEEP DIVE "The Pyramid That Wasn't" (o00-o12: the hearth
// corner, Maslow's levels in words, the pyramid myth, needs vs. unlimited wants, mending, the camel's lunchbox hump).
// Calm cameras that drift and push; shots of about 3-9 s; learning graphics pop on the words; no flashes (the photo
// "click" is a small sparkle). Text is ink on cream. Cast rule: animals, birds, fruits and vegetables only; Maslow and the
// 2019 authors appear only as a journal, dates and source cards.
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e4) return;      // Episode 4 is drawn in art style 2 only (style 1 shows the base's fallback)

  // ═════════════ shared bits for this part ═════════════
  const E4 = SETS.e4, PAL = STYLE.PAL, lune = STYLE.lune, dkc = STYLE.dk, litc = STYLE.lit, mixc = STYLE.mix;
  const CREAM = PAL.milk, INK = PAL.ink, BROWN = '#4e2f22', TEAL = '#38636b', TERRA = PAL.vermDk, SAGE = PAL.mossDk, SHD = '#3a2117';
  const ramp = (t, a, d = .5, e = Ease.io) => prog(t, a, a + d, e);
  const G = (x, y, k, s, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''} scale(${f2(k)})">${s}</g>`;
  const op = (a, s) => a <= 0 || !s ? '' : a >= 1 ? s : `<g opacity="${f2(a)}">${s}</g>`;
  // 0..1..0 bump over [a, a+d] (a nod, a bounce)
  const bump = (t, a, d = .6) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); };
  // a hop of height h starting at t0 lasting d: [dy, sx, sy] with a crouch before and a squash on landing
  function hop(t, t0, d, h) {
    const u = (t - t0) / d;
    if (u < -.25 || u > 1.3) return [0, 1, 1];
    if (u < 0) { const k = Math.sin((u + .25) / .25 * Math.PI) * .1; return [0, 1 + k, 1 - k]; }
    if (u > 1) { const k = Math.sin((u - 1) / .3 * Math.PI) * .12; return [0, 1 + k, 1 - k]; }
    const s = Math.sin(u * Math.PI);
    return [-h * s, 1 - .07 * s, 1 + .09 * s];
  }
  const T = (x, y, s, size, o = {}) => txt(x, y, s, Object.assign({ size, font: 'Nunito', weight: 900, fill: INK, stroke: false }, o));
  const TF = (x, y, s, size, o = {}) => txt(x, y, s, Object.assign({ size, font: 'Fraunces', weight: 900, fill: BROWN, stroke: false }, o));
  // style 2 capsule (teal band, cream face, ochre rule) of w x h centred on 0,0
  function capsule(w, h, bg, r) {
    const R = r === undefined ? h / 2 : r, b = 5, F = PAL.tealDk;
    return `<rect x="${f1(-w / 2 + 6)}" y="${f1(-h / 2 + 8)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(R)}" fill="${SHD}" opacity=".22"/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(R)}" fill="${F}"/><rect x="${f1(-w / 2 + R * .6)}" y="${f1(-h / 2)}" width="${f1(Math.max(0, w - R * 1.2))}" height="2.5" fill="${litc(F, .2)}"/><rect x="${f1(-w / 2 + b)}" y="${f1(-h / 2 + b)}" width="${f1(w - 2 * b)}" height="${f1(h - 2 * b)}" rx="${f1(Math.max(2, R - b))}" fill="${bg || CREAM}"/><rect x="${f1(-w / 2 + b + 4)}" y="${f1(-h / 2 + b + 4)}" width="${f1(w - 2 * b - 8)}" height="${f1(h - 2 * b - 8)}" rx="${f1(Math.max(2, R - b - 4))}" fill="none" stroke="${PAL.ochreLit}" stroke-width="2"/>`;
  }
  // a cream pill with dark lettering, sized to its words
  function pill(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900, a = o.op === undefined ? 1 : o.op;
    if (a <= 0) return '';
    const fs = o.max ? fitSize(text, o.max, size, font, wt, o.ls || 0, o.italic) : size;
    const w = textW(text, fs, font, wt, o.ls || 0, o.italic) + (o.pad || 64), h = fs * 1.62;
    const k = o.k === undefined ? 1 : o.k;
    return `<g opacity="${f2(a)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)}) rotate(${o.rot || 0})">${capsule(w, h, o.bg)}${txt(0, fs * .34, text, { size: fs, font, weight: wt, fill: o.col || BROWN, stroke: false, ls: o.ls, italic: o.italic })}</g>`;
  }
  // a round cream chip holding an icon, popping in with p
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)) * (o.k || 1))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}><circle cx="5" cy="7" r="${r}" fill="${SHD}" opacity=".22"/><circle r="${r}" fill="${PAL.tealDk}"/>${lune(0, 0, r, r, 200, 340, litc(PAL.tealDk, .15))}<circle r="${r - 6}" fill="${o.bg || CREAM}"/><circle r="${r - 11}" fill="none" stroke="${PAL.ochreLit}" stroke-width="2.5"/>${inner}</g>`;
  }
  // a soft X drawn over something (two rounded strokes)
  function softX(x, y, r, p) {
    if (p <= 0) return '';
    const a = clamp(p * 2), b = clamp(p * 2 - 1);
    const stroke = (x0, y0, x1, y1) => `<path d="M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)}" stroke="${CREAM}" stroke-width="22" stroke-linecap="round"/><path d="M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)}" stroke="${TERRA}" stroke-width="12" stroke-linecap="round"/>`;
    return `<g transform="translate(${f1(x)} ${f1(y)})" opacity=".92">${stroke(-r, -r, -r + 2 * r * a, -r + 2 * r * a)}${b > 0 ? stroke(r, -r, r - 2 * r * b, -r + 2 * r * b) : ''}</g>`;
  }
  const check = (x, y, s = 1, p = 1) => p <= 0 ? '' : G(x, y, s * popScale(Math.min(1, p)), `<circle cx="3" cy="4" r="27" fill="${SHD}" opacity=".2"/><circle r="27" fill="${PAL.sageLit}"/>${lune(0, 0, 27, 27, 320, 140, PAL.sage)}<path d="M-12 1 L-3 10 L13 -9" stroke="${SAGE}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  const board = (cx, cy, w, h, p = 1) => FX.parch(cx, cy, w, h, '', p);
  // a small heart (for love, likes)
  const heart = (x, y, r, col = PAL.coral) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 20)})" d="M0 18 C-26 0 -22 -20 -10 -20 C-4 -20 0 -14 0 -10 C0 -14 4 -20 10 -20 C22 -20 26 0 0 18Z" fill="${col}"/>`;
  const star5 = (x, y, r, col = PAL.gold) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * rr) + ' ' + f1(y + Math.sin(a) * rr); } return `<path d="${d}Z" fill="${col}"/>`; };
  // the NEED chip (house) with a caption, the WANT chip (star) with a caption: the same icons mean the same thing all episode
  const needChip = (x, y, p, label, o = {}) => chip(x, y, 72, ICON.need(1), p, o) + (label ? pill(x, y + 118, label, { size: 36, font: 'Nunito', op: clamp(p * 2) * (o.op === undefined ? 1 : o.op) }) : '');
  const wantChip = (x, y, p, label, o = {}) => chip(x, y, 72, ICON.want(1), p, o) + (label ? pill(x, y + 118, label, { size: 36, font: 'Nunito', op: clamp(p * 2) * (o.op === undefined ? 1 : o.op) }) : '');

  // ═════════════ ACT TWO: TURNIP'S TRADING POST IN WINTER ═════════════
  // Turnip stands behind the counter (inner layer), Sammy on the counter top, Grandpa on the floor at the left, in front.
  const CT = 730, TUR = { x: 1200, y: 760, s: 1.15 }, SAM = 820, GPA = { x: -40, y: 1110, s: .9 };
  const HANDS = [TUR.x, TUR.y - 88 * TUR.s];                       // where Turnip's mittens meet (world)
  const BASKET = [1010, CT], PILES = [1140, CT], MOUSE = [1660, CT], OATS = [1720, CT];
  // the wrap: the scarf flies from Turnip's mittens to Sammy's neck; the swap to the new scarf hides in a sparkle puff
  const WRAP0 = W('b19', 'faithful') - .05, WRAP1 = WRAP0 + .6, SWAP = WRAP0 + .5;
  // Felix's tinsel cart outside the window: rolls in, stops for his pitch, then trundles away after "Again!"
  const CART0 = S('b03') + .25, CART1 = S('b04') + .8, CARTGO = W('b04', 'again') + .2;
  function cartP(t) {
    if (t < CART0) return 0;
    if (t < CART1) return .44 * Ease.out(prog(t, CART0, CART1, Ease.lin));
    if (t < CARTGO) return .44;
    return .44 + .56 * Ease.in(prog(t, CARTGO, CARTGO + 2.6, Ease.lin));
  }
  // a tiny Felix beside his cart in the window (clipped to the glass; the mullions redrawn over him)
  function windowFelix(t) {
    const p = cartP(t); if (p <= 0 || p >= 1) return '';
    const cx = lerp(1210, 1790, p), id = uid('wf'), again = t > W('b04', 'again') - .1;
    const rolling = t < CART1 - .1 || t > CARTGO;
    const fx = A('felix', t, { x: cx - 74, y: 406 - (rolling ? Math.abs(Math.sin(t * 10)) * 3 : 0), s: .24, f: 1, pose: again ? 'shrug' : t > S('b04') - .2 ? 'present' : 'idle', mood: again ? 'oops' : 'happy', look: [-.3, .1] });
    let sp = '';
    if (t > W('b04', 'sparkle') - .2 && t < W('b04', 'today') + .8) sp = FX.sparkles(t, cx + 10, 350, 44, 5, 8);
    return `<clipPath id="${id}"><rect x="1350" y="180" width="300" height="240"/></clipPath><g clip-path="url(#${id})">${fx}${sp}</g><path d="M1500 180V420M1350 300H1650" stroke="${PAL.woodDk}" stroke-width="9"/>`;
  }
  function shop(t, c, o = {}) {
    const back = P('shop_back') + E4.shopWinter(t, { cart: cartP(t), glow: o.glow === undefined ? 1 : o.glow }) + windowFelix(t) + (o.back || '');
    return world(c, [[.85, back], [1, (o.inner || '') + P('shop_counter') + (o.top || '')]]);
  }
  // Sammy: in his dry-leaf shawl until the wrap, then in the new scarf with the gold Steward Stripe
  function sammy(t, o = {}) {
    const base = t >= SWAP ? { stripe: true } : { shawl: 1, knot: true };
    return A('sammy', t, Object.assign({ x: SAM, y: CT, s: 1, f: 1 }, base, o));
  }
  const turnip = (t, o = {}) => A('turnip', t, Object.assign({ x: TUR.x, y: TUR.y, s: TUR.s, f: 1, look: [-.7, .1], mood: 'happy' }, o));
  const grandpa = (t, o = {}) => A('grandpa', t, Object.assign({ x: GPA.x, y: GPA.y, s: GPA.s, f: 1, muffler: 1, look: [.7, -.7], smile: .6 }, o));
  const SAMHEAD = [SAM + 14, CT - 102];
  // Hazel and Benny, blown in by the gust at b24, tumble onto the counter and stay there
  const HAZ = 610, BEN = 430;
  const IN_B = S('b24') + .22, IN_H = S('b24') + .4;
  function arrive(t, t0, x1, s, name, o) {
    const u = prog(t, t0, t0 + .85, Ease.lin);
    if (u <= 0) return '';
    if (u < 1) {
      const x = lerp(-260, x1, Ease.out(u)), y = CT - 90 * Math.sin(u * Math.PI) - (1 - u) * 60, rot = lerp(-300, 0, Ease.out(u));
      return A(name, t, Object.assign({ x, y, s, f: 1, rot, mood: name === 'hazel' ? 'gasp' : 'surprised', look: [.5, 0] }, o.fly || {}));
    }
    const [dy, sx, sy] = hop(t, t0 + .85, .01, 0);
    return A(name, t, Object.assign({ x: x1, y: CT + dy, s, f: 1, sx, sy }, o.stand || {}));
  }
  // loose snowflakes in the gust (world space, drifting right from the doorway off the left edge)
  function gust(t, t0) {
    const a = t - t0; if (a < 0 || a > 3.2) return '';
    const r = R(44); let s = '';
    for (let i = 0; i < 26; i++) {
      const d = r() * .6, u = (a - d) / 2.2; if (u <= 0 || u >= 1) continue;
      const x = -200 + u * (900 + r() * 700), y = 380 + r() * 420 + Math.sin(u * 8 + i) * 24;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + r() * 4)}" fill="#fbfbf6" opacity="${f2(.85 * Math.sin(u * Math.PI))}"/>`;
    }
    return s;
  }
  const hazel = (t, o = {}) => arrive(t, IN_H, HAZ, 1, 'hazel', { stand: Object.assign({ pose: 'idle', mood: 'happy', look: [.6, -.1] }, o) });
  const benny = (t, o = {}) => arrive(t, IN_B, BEN, .9, 'benny', { stand: Object.assign({ pose: 'idle', mood: 'happy', look: [.6, -.1] }, o) });

  // ─── b00-b01: the shop, toasty and glowing; Sammy (still in his leaf) asks for the cozy scarf ───
  trans(S('b00'), 'leaf', 1.2, { seed: 6 });
  const C02 = W('b01', 'grandpa') - .3;
  cut(S('b00'), t => {
    const c = camKF(t, [[S('b00'), [960, 540, 1.0]], [C02, [925, 562, 1.07]]], Ease.sine);
    const cozy = W('b01', 'cozy') - .25, please = W('b01', 'please');
    const glow = pin(t, cozy, please + .8, .4);
    const back = glow > 0 ? `<circle cx="1730" cy="330" r="${f1(160 + 8 * Math.sin(t * 3))}" fill="url(#stGlow)" opacity="${f2(.6 * glow)}"/>` + op(glow, FX.sparkles(t, 1730, 330, 100, 5, 4)) : '';
    const bw = bump(t, please - .05, .6), lookScarf = t > cozy && t < please + .3;
    const top = sammy(t, { pose: 'stand', look: lookScarf ? [.9, -.9] : [.8, -.2], tilt: bw * 10, headDy: bw * 4, mood: 'happy' }) + grandpa(t, { look: [.8, -.6] });
    const inner = turnip(t, { look: lookScarf ? [.6, -.6] : [-.7, .1] });
    return shop(t, c, { back, inner, top }) + FX.segCard('Act Two', 'The Steward Stripe', prog(t, S('b00') - .1, En('b00') + .9, Ease.lin));
  });
  // "Grandpa says a faithful steward can use his coin for a real need." Sammy glances back at Grandpa, who nods
  cut(C02, t => {
    const c = camKF(t, [[C02, [560, 740, 1.3]], [S('b02'), [598, 730, 1.34]]], Ease.sine);
    const back2 = W('b01', 'can') - .15, coinAt = W('b01', 'coin') - .4;
    const lk = t < back2 ? [-1, .5] : [.9, -.1];
    const top = sammy(t, t > coinAt ? { pose: 'hold', lift: lerp(.2, .8, ramp(t, coinAt, .45)), coinGlow: .35 + .4 * ramp(t, coinAt + .2, .5), look: lk, mood: 'determined' } : { pose: 'stand', look: lk, mood: 'happy' });
    const nodG = bump(t, W('b01', 'faithful') - .1, .7) + bump(t, W('b01', 'need') - .05, .6);
    let s = shop(t, c, { inner: turnip(t), top: top + grandpa(t, { look: [.75, -.8], bow: nodG * .6, smile: .9 }) });
    s += needChip(880, 190, pop(t, W('b01', 'real') - .15, .45), 'a real NEED');
    return s;
  });
  // b02-b03: "Good choice, dear. One coin." Sammy holds out his coin; Felix's tinsel cart rolls past the window
  cut(S('b02'), t => {
    const c = camKF(t, [[S('b02'), [1030, 560, 1.28]], [S('b04'), [1075, 548, 1.33]]], Ease.sine);
    const offer = S('b03') - .1, glint = S('b03') + .3, squeal = S('b03') + .9;
    const atWin = t > squeal - .15;
    let top;
    if (t < offer) top = sammy(t, { pose: 'hold', lift: .8, coinGlow: .35, look: [.9, -.2], mood: 'happy' });
    else top = sammy(t, { pose: 'offer', coinGlow: .3 + .7 * bump(t, glint - .05, .9), look: atWin ? [.6, -1] : [.9, -.2], mood: atWin ? 'wonder' : 'happy' });
    if (t > glint - .1 && t < glint + 1) top += FX.sparkles(t, SAM + 73, CT - 65, 30, 4, 3);
    const tn = bump(t, W('b02', 'good') - .05, .7) + bump(t, W('b02', 'one') - .05, .6);
    const inner = turnip(t, { rot: -4 * tn, look: atWin ? [.8, -.8] : [-.7, .15], mood: atWin ? 'surprised' : 'happy' });
    let s = shop(t, c, { inner, top: top + grandpa(t) });
    s += needChip(880, 190, 1, 'a real NEED', { op: 1 - ramp(t, S('b02') + .4, .5) });
    return s;
  });
  // b04: Felix calls from outside (offscreen voice; he is a tiny figure at his cart in the window). "...Again!"
  cut(S('b04'), t => {
    const c = camKF(t, [[S('b04'), [1330, 440, 1.42]], [S('b05'), [1352, 430, 1.46]]], Ease.sine);
    const again = W('b04', 'again');
    const lk = t < again + .25 ? [1, -1] : [1, -.25];
    const top = sammy(t, { pose: 'offer', coinGlow: .25, look: lk, mood: t > again ? 'determined' : 'wonder', tilt: t > again ? 4 : 0 });
    const inner = turnip(t, { look: t < again + .35 ? [.8, -.9] : [-.7, .2], mood: t > again ? 'happy' : 'worried' });
    return shop(t, c, { inner, top });
  });
  // b05: "No thanks, Mr. Fox! Needs first!"
  cut(S('b05'), t => {
    const c = camKF(t, [[S('b05'), [1000, 560, 1.45]], [S('b06'), [988, 566, 1.5]]], Ease.sine);
    const nf = W('b05', 'needs') - .15;
    let top;
    if (t < nf) top = sammy(t, { pose: 'raise', lift: .45 + .1 * Math.sin(t * 9), look: [1, -.7], mood: 'happy' });
    else { const [dy, sx, sy] = hop(t, nf, .35, 14); top = sammy(t, { y: CT + dy, sx, sy, pose: 'hold', lift: .95, coinGlow: .7, look: [.8, -.5], mood: 'determined' }); }
    let s = shop(t, c, { inner: turnip(t, { look: [-.8, .2], mood: t > nf + .3 ? 'joy' : 'happy' }), top });
    s += needChip(720, 250, pop(t, nf, .45), 'Needs first!');
    return s;
  });
  // b06: "Before you pay, dear, let me see what's left of your old scarf."
  cut(S('b06'), t => {
    const c = camKF(t, [[S('b06'), [1010, 600, 1.32]], [S('b07'), [985, 612, 1.42]]], Ease.sine);
    const lean = ramp(t, W('b06', 'let') - .2, .7), old = W('b06', 'old') - .1;
    const top = sammy(t, { pose: 'hold', lift: lerp(.7, .35, ramp(t, S('b06'), .6)), coinGlow: .3, look: t > old ? [.2, .9] : [.7, -.5], mood: t > old ? 'worried' : 'happy' });
    return shop(t, c, { inner: turnip(t, { rot: -7 * lean, look: [-.8, .35 * lean] }), top });
  });
  // b07: Sammy pulls a tangled red wad of yarn from under his leaf and hands it up to Mrs. Turnip
  const WAD_OUT = S('b07') + .25, WAD_TOSS = S('b07') + 1.75, WAD_IN = WAD_TOSS + .55;
  function wadFlight(t) {
    if (t < WAD_TOSS || t >= WAD_IN) return '';
    const u = Ease.io(prog(t, WAD_TOSS, WAD_IN, Ease.lin)), a = [SAM + 80, CT - 75], b = [HANDS[0], HANDS[1]];
    return G(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 110 * Math.sin(u * Math.PI), lerp(.6, .8 * TUR.s, u), PROP.yarnWad(0, 0, 1, { t }), u * 300);
  }
  cut(S('b07'), t => {
    const c = camKF(t, [[S('b07'), [990, 640, 1.5]], [S('b08'), [1015, 630, 1.52]]], Ease.sine);
    let top;
    if (t < WAD_OUT) top = sammy(t, { pose: 'stand', look: [.2, .9], tilt: Math.sin(t * 22) * 4 * clamp((t - S('b07')) * 5), mood: 'worried' });
    else if (t < WAD_TOSS) { const e = ramp(t, WAD_OUT, .6, Ease.out); top = sammy(t, { pose: 'present', lift: .5 * e, item: G(0, 0, lerp(.25, 1, e), PROP.yarnWad(0, 0, .6, { t })), look: [.6, -.4], mood: 'happy', coin: false }); }
    else top = sammy(t, { pose: 'offer', coin: false, look: [.9, -.5], mood: 'happy' });
    top += wadFlight(t);
    const has = t >= WAD_IN;
    const inner = turnip(t, has ? { hold: G(0, 0, 1, PROP.yarnWad(0, 0, .8, { t }), Math.sin(t * 1.6) * 10), look: [-.3, .5] } : { look: t > WAD_TOSS ? [-.6, -.2] : [-.8, .3] });
    return shop(t, c, { inner, top });
  });
  // b08: "Hmm. Good wool. Strong. It isn't worn out, Sammy. It's only unraveled."
  cut(S('b08'), t => {
    const c = camKF(t, [[S('b08'), [1110, 600, 1.45]], [S('b09'), [1092, 610, 1.52]]], Ease.sine);
    const strong = W('b08', 'strong') - .05, tug = bump(t, strong, .5);
    const wad = G(0, 0, 1, `<g transform="scale(${f2(1 + .3 * tug)} ${f2(1 - .12 * tug)})">${PROP.yarnWad(0, 0, .8, { t })}</g>`, Math.sin(t * 1.4) * 14 * (1 - tug));
    const atSam = t > W('b08', 'it') - .2;
    const inner = turnip(t, { hold: wad, look: atSam ? [-.8, .2] : [0, .6], rot: 3 * bump(t, W('b08', 'good') - .05, .7) });
    const top = sammy(t, { pose: 'stand', look: [.8, -.4], mood: t > W('b08', 'unraveled') - .1 ? 'wonder' : 'happy', tilt: 6 * bump(t, W('b08', 'worn'), .8) });
    let s = shop(t, c, { inner, top });
    const w1 = pop(t, W('b08', 'worn') - .15, .45), w2 = pop(t, W('b08', 'unraveled') - .1, .45);
    if (w1 > 0) s += pill(1560, 300, 'worn out?', { size: 40, font: 'Nunito', k: popScale(w1) }) + softX(1560 - 178, 300, 24, ramp(t, W('b08', 'isn') + .2, .4));
    if (w2 > 0) s += pill(1560, 430, 'only unraveled', { size: 40, font: 'Nunito', k: popScale(w2) }) + check(1560 - 200, 430, 1, w2);
    // a little "boing" of the strand on "Strong."
    if (tug > 0) s += `<g opacity="${f2(tug)}"><path d="M${f1(1090 - 120)} 470 q-16 -10 -30 0 M${f1(1090 + 120)} 470 q16 -10 30 0" stroke="${PAL.ochreDk}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
    return s;
  });
  // b09: "A new scarf costs a coin. But mending this one... costs nothing at all, if you'll help me sort this yarn basket."
  const LIFT = S('b09') + 3.1;                                         // e4_basket_lift
  function basketAt(t, o = {}) {
    // rises from behind the counter (inner layer while below the counter top), lands with a squash
    const u = prog(t, LIFT - .35, LIFT + .35, Ease.out);
    if (u <= 0) return { inner: '', top: '' };
    const x = lerp(1120, BASKET[0], u), y = lerp(880, BASKET[1], u) - 60 * Math.sin(u * Math.PI);
    const land = bump(t, LIFT + .35, .3), k = 1.0;
    const svg = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k * (1 + .1 * land))} ${f2(k * (1 - .12 * land))})">${PROP.yarnBasket(0, 0, 1, { sorted: o.sorted || 0, t })}</g>` + (o.extra || '');
    return u < .75 ? { inner: svg, top: '' } : { inner: '', top: svg };
  }
  function costCards(t) {
    let s = '';
    const a = pop(t, W('b09', 'new') - .15, .45), ac = pop(t, W('b09', 'costs') + .3, .4);
    const b = pop(t, W('b09', 'mending') - .15, .45), b0 = pop(t, W('b09', 'nothing') - .1, .4), bh = pop(t, W('b09', 'help') - .1, .4);
    if (a > 0) {
      let inner = T(0, -70, 'NEW SCARF', 30, { fill: TEAL, ls: 4 }) + G(-140, 18, .72, PROP.scarf(0, -70, 1, { kind: 'cozy', t }));
      if (ac > 0) inner += G(16, 30, popScale(ac), coin(0, 0, 30)) + op(ac, TF(60, 46, '1 coin', 44, { anchor: 'start' }));
      s += FX.parch(560, 210, 480, 250, inner, a, { _raw: true });
    }
    if (b > 0) {
      let inner = T(0, -70, 'MEND IT', 30, { fill: TEAL, ls: 4 }) + G(-130, 20, .8, ICON.mend(1));
      inner += b0 > 0 ? op(b0, TF(60, 40, '0 coins', 52, { fill: SAGE })) : TF(60, 40, '?', 52);
      if (bh > 0) inner += op(bh, T(60, 92, '+ a little help', 34, { fill: BROWN }));
      s += FX.parch(1360, 210, 480, 250, inner, b, { _raw: true });
    }
    if (a > 0 && b > 0) s += op(Math.min(a, b), TF(960, 236, 'or', 46, { font: 'Caveat', weight: 700, fill: INK }));
    return s;
  }
  const C10 = W('b09', 'basket') - .15;
  cut(S('b09'), t => {
    const c = camKF(t, [[S('b09'), [1000, 545, 1.15]], [C10, [1012, 550, 1.2]]], Ease.sine);
    const bk = basketAt(t);
    const holdWad = t < LIFT - .45;
    const inner = turnip(t, holdWad ? { hold: G(0, 0, 1, PROP.yarnWad(0, 0, .8, { t }), Math.sin(t * 1.4) * 8), look: [-.7, .2] } : { look: t > LIFT + .4 ? [-.8, .3] : [-.4, .6] }) + bk.inner;
    // once the basket is up, the wad sits on top of it
    const wadTop = !holdWad ? G(BASKET[0] + 10, BASKET[1] - 96 + (t < LIFT + .35 ? (1 - ramp(t, LIFT - .45, .8)) * 60 : 0), .55, PROP.yarnWad(0, 0, 1, { t })) : '';
    const top = bk.top + (bk.top ? wadTop : '') + sammy(t, { pose: 'stand', look: t > LIFT - .2 ? [.7, .4] : [.8, -.4], mood: t > W('b09', 'nothing') ? 'wonder' : 'happy', tilt: 8 * bump(t, W('b09', 'nothing'), 1.2) });
    return shop(t, c, { inner: (bk.inner ? bk.inner + wadTop : '') + inner, top }) + costCards(t);
  });
  // "...this yarn basket. It's been a mess since spring." (a loop boings up out of the tangle on "spring")
  cut(C10, t => {
    const c = camKF(t, [[C10, [1000, 650, 1.6]], [S('b10'), [1010, 660, 1.66]]], Ease.sine);
    const sp = W('b09', 'spring') - .1, boing = prog(t, sp, sp + 1.1, Ease.lin);
    let loop = '';
    if (boing > 0 && boing < 1) {
      const h = 120 * Math.sin(boing * Math.PI) * (1 + .25 * Math.sin(boing * 18) * (1 - boing)), x = BASKET[0] + 14;
      loop = `<path d="M${x - 10} ${CT - 80} C${x - 60} ${f1(CT - 80 - h)} ${x + 60} ${f1(CT - 80 - h)} ${x + 14} ${CT - 80}" stroke="${PAL.verm}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    }
    const top = G(BASKET[0], BASKET[1], 1, PROP.yarnBasket(0, 0, 1, { sorted: 0, t })) + G(BASKET[0] + 10, BASKET[1] - 96, .55, PROP.yarnWad(0, 0, 1, { t })) + loop;
    const startle = bump(t, sp + .1, .7);
    const sam = sammy(t, { pose: 'stand', look: [.6, .5 - startle], mood: startle > .2 ? 'wonder' : 'happy', tilt: -10 * startle, blink: startle > .6 ? 1 : undefined });
    return shop(t, c, { inner: turnip(t, { look: [-.4, .5], rot: -3 }), top: top + sam });
  });
  // b10: "Wait... WHAT?! I can be warm AND keep my coin?"
  cut(S('b10'), t => {
    const c = camKF(t, [[S('b10'), [900, 600, 1.55]], [S('b11'), [896, 606, 1.58]]], Ease.sine);
    const what = W('b10', 'what') - .12, warm = W('b10', 'warm') - .15, coinW = W('b10', 'coin') - .2;
    const [dy, sx, sy] = hop(t, what, .55, 64);
    let sam;
    if (t < what) sam = sammy(t, { pose: 'stand', look: [.8, -.3], mood: 'wonder' });
    else if (t < warm - .2) sam = sammy(t, { y: CT + dy, sx, sy, pose: 'raise', lift: 1, mood: 'excited', gasp: true, look: [.5, -.5] });
    else if (t < coinW) sam = sammy(t, { pose: 'stand', mood: 'joy', look: [.8, -.4] });
    else sam = sammy(t, { pose: 'hold', lift: .95, coinGlow: .8, mood: 'joy', look: [.6, -.5] });
    const top = G(BASKET[0], BASKET[1], 1, PROP.yarnBasket(0, 0, 1, { sorted: 0, t })) + G(BASKET[0] + 10, BASKET[1] - 96, .55, PROP.yarnWad(0, 0, 1, { t })) + sam;
    let s = shop(t, c, { inner: turnip(t, { look: [-.8, .1], mood: t > what ? 'joy' : 'happy' }), top });
    const a = pop(t, warm, .45), b = pop(t, coinW, .45), and = pop(t, W('b10', 'and') - .1, .4);
    s += chip(560, 250, 74, G(0, 12, .62, PROP.scarf(0, -70, 1, { kind: 'plain', t })), a) + op(clamp(a * 2), T(560, 380, 'warm', 38, { fill: BROWN })) + check(620, 196, .9, a);
    s += op(and, TF(860, 266, 'AND', 56, { fill: TEAL }));
    s += chip(1160, 250, 74, coin(0, 0, 38), b) + op(clamp(b * 2), T(1160, 380, 'keep my coin', 38, { fill: BROWN })) + check(1220, 196, .9, b);
    return s;
  });
  // b11: Grandpa: "That's prudence, Sammy. Meet the need in the wisest way."
  cut(S('b11'), t => {
    const c = camKF(t, [[S('b11'), [380, 780, 1.35]], [S('b12'), [395, 775, 1.38]]], Ease.sine);
    const top = G(BASKET[0], BASKET[1], 1, PROP.yarnBasket(0, 0, 1, { sorted: 0, t })) + sammy(t, { pose: 'stand', look: [-.9, .7], mood: 'happy', tilt: 5 * bump(t, W('b11', 'prudence'), 1) });
    let s = shop(t, c, { inner: turnip(t, { look: [-.9, .6] }), top: top + grandpa(t, { look: [.7, -.85], smile: 1, bow: .4 * bump(t, W('b11', 'wisest') - .1, .8) }) });
    const p = pop(t, W('b11', 'prudence') - .15, .45), nd = ramp(t, W('b11', 'meet') - .1, .5);
    s += chip(1000, 250, 78, ICON.prudence(1.08), p) + pill(1000, 380, 'PRUDENCE', { size: 46, op: clamp(p * 2), ls: 3 });
    if (nd > 0) s += op(nd, FX.parch(1000, 510, 700, 96, T(0, 12, 'meet the need in the wisest way', 36, { fill: BROWN, max: 640 }), 1, { _raw: true }));
    return s;
  });

  // ─── b12-b13: the mending montage (gentle crossfades); Sammy sorts, Mrs. Turnip knits, Sammy hums, then sings ───
  const M2 = S('b12') + 3.2, M3 = S('b13'), M4 = S('b13') + 4.8, M5 = S('b13') + 8.25, M6 = S('b13') + 13.1;
  const HUM = S('b13') + 1.35;                                          // Sammy begins to hum (the sung clip starts)
  const SING_END = En('b13') - 1.5;
  const sortP = t => ramp(t, S('b12'), M6 - S('b12'), Ease.lin);        // 0..1 through the montage
  const piles = t => 1 + Math.floor(clamp(sortP(t) * 3.99, 0, 3));
  const knitP = t => .05 + .8 * ramp(t, M2, S('b14') - M2, Ease.lin);
  const montTop = (t, o = {}) => G(BASKET[0], BASKET[1], 1, PROP.yarnBasket(0, 0, 1, { sorted: Math.min(1, sortP(t) * 1.15), t })) + G(PILES[0], PILES[1], .85, PROP.yarnPiles(0, 0, 1, { n: piles(t) })) + (o.mouse === false ? '' : mouseAt(t));
  const knitting = (t, o = {}) => turnip(t, Object.assign({ knit: knitP(t), knitRate: o.rate === undefined ? .8 : o.rate, knitStripe: knitP(t) > .4, look: [-.5, .4] }, o.tur || {}));
  // the field mouse counts oats on the counter, then stops to listen
  const MOUSE_STOP = M4 + 1.3;
  function mouseAt(t) {
    const n = t < MOUSE_STOP ? 2 + Math.floor(clamp((t - M4 + 4) * 1.4, 0, 3)) : 5;
    const listen = ramp(t, MOUSE_STOP, .8);
    return PROP.oatPile(OATS[0], OATS[1], 1.1, { counted: n }) + A('mouse', t, { x: MOUSE[0], y: MOUSE[1], s: 1.25, f: -1, tilt: 14 * listen, hearts: listen > .5 ? .8 : 0, look: listen > .3 ? [1, -.3] : [-.2, .8] });
  }
  // a yarn ball tossed from the basket to the piles at time a
  function toss(t, a, col) {
    const u = prog(t, a - .35, a, Ease.lin); if (u <= 0 || u >= 1) return '';
    return PROP.yarnBall(lerp(BASKET[0] - 60, PILES[0], u), lerp(CT - 80, CT - 40, u) - 90 * Math.sin(u * Math.PI), 16, { col });
  }
  trans(S('b12'), 'fade', .8);
  cut(S('b12'), t => {
    const c = camKF(t, [[S('b12'), [960, 660, 1.55]], [M2, [990, 648, 1.56]]], Ease.sine);
    const y1 = S('b12') + .4, y2 = S('b12') + 2.0;
    const reach = bump(t, y1 - .9, .7) + bump(t, y2 - .9, .7);
    const sam = sammy(t, { pose: reach > .05 ? 'present' : 'stand', lift: .3, item: PROP.yarnBall(0, 0, 16, { col: t < y1 ? PAL.verm : PAL.ochre }), look: [.8, .4], mood: 'happy', coin: false });
    return shop(t, c, { inner: knitting(t), top: montTop(t) + sam + toss(t, y1, PAL.verm) + toss(t, y2, PAL.ochre) });
  });
  trans(M2, 'fade', .6);
  cut(M2, t => {
    const c = camKF(t, [[M2, [1110, 600, 1.5]], [M3, [1120, 596, 1.52]]], Ease.sine);
    const sam = sammy(t, { pose: 'present', lift: .4 + .1 * Math.sin(t * 3), item: PROP.yarnBall(0, 0, 14, { col: PAL.sage }), look: [.9, -.3], mood: 'wonder', tilt: 6 * Math.sin(t * 2), coin: false });
    return shop(t, c, { inner: knitting(t, { rate: .55, tur: { look: [-.6, .5] } }), top: montTop(t) + sam });
  });
  trans(M3, 'fade', .6);
  cut(M3, t => {
    const c = camKF(t, [[M3, [900, 640, 1.5]], [M4, [930, 630, 1.52]]], Ease.sine);
    const hum = t > HUM;
    const sam = hum ? sammy(t, { pose: 'sing', notes: true, mood: 'happy', headDy: 2 * Math.sin(t * 2.4) }) : sammy(t, { pose: 'present', lift: .3, item: PROP.yarnBall(0, 0, 16, { col: PAL.sage }), look: [.8, .4], mood: 'happy', coin: false });
    let s = shop(t, c, { inner: knitting(t), top: montTop(t) + sam + toss(t, M3 + .9, PAL.sage) });
    return s;
  });
  trans(M4, 'fade', .6);
  cut(M4, t => {
    const c = camKF(t, [[M4, [1560, 640, 1.6]], [M5, [1545, 636, 1.62]]], Ease.sine);
    const notes = FX.notes(t, M4 - 2, 1180, 600, 4, 6);
    return shop(t, c, { inner: knitting(t, { tur: { look: [-.5, .3] } }), top: montTop(t) + notes });
  });
  // the customers (a hedgehog and two rabbits) slow down and sway to the song
  const custs = (t, dream) => {
    const sw = dream ? .9 : 0;
    return A('hedgehog', t, { x: 1450, y: 1078, s: 1.15, f: -1, mood: dream ? 'dreamy' : 'happy', sway: sw }) + A('rabbit', t, { x: 1640, y: 1082, s: 1.0, f: -1, variant: 'a', mood: dream ? 'dreamy' : 'happy', sway: sw }) + A('rabbit', t, { x: 1800, y: 1080, s: .95, f: -1, variant: 'b', mood: dream ? 'dreamy' : 'happy', sway: sw * .8 });
  };
  trans(M5, 'fade', .6);
  cut(M5, t => {
    const c = camKF(t, [[M5, [1250, 780, 1.2]], [M6, [1230, 770, 1.22]]], Ease.sine);
    const dream = t > M5 + .8;
    const sam = sammy(t, { pose: 'sing', notes: true, mood: 'joy', headDy: 2 * Math.sin(t * 2.4) });
    return shop(t, c, { inner: knitting(t, { rate: .3, tur: { look: [-.8, .2], mood: 'happy' } }), top: montTop(t) + sam + grandpa(t, { closed: true, smile: 1 }) + custs(t, dream) });
  });
  trans(M6, 'fade', .8);
  cut(M6, t => {
    const c = camKF(t, [[M6, [1000, 592, 1.08]], [S('b14'), [980, 575, 1.0]]], Ease.sine);
    const singing = t < SING_END;
    const sam = sammy(t, singing ? { pose: 'sing', notes: true, mood: 'joy', headDy: 2 * Math.sin(t * 2.4) } : { pose: 'stand', mood: 'happy', look: [.2, .6] });
    return shop(t, c, { inner: knitting(t, { rate: 0, tur: { look: [-.8, .2], mood: singing ? 'joy' : 'happy' } }), top: montTop(t) + sam + grandpa(t, { closed: singing, smile: 1 }) + custs(t, true) });
  });

  // ─── b14-b16: "Sammy... where did you learn to sing like that?" ───
  const fin = t => G(BASKET[0], BASKET[1], 1, PROP.yarnBasket(0, 0, 1, { sorted: 1, t })) + G(PILES[0], PILES[1], .85, PROP.yarnPiles(0, 0, 1, { n: 4 })) + mouseAt(t);
  cut(S('b14'), t => {
    const c = camKF(t, [[S('b14'), [1060, 600, 1.4]], [S('b15'), [1072, 594, 1.45]]], Ease.sine);
    const inner = knitting(t, { rate: 0, tur: { look: [-.8, .25], mood: t < W('b14', 'where') ? 'surprised' : 'happy' } });
    return shop(t, c, { inner, top: fin(t) + sammy(t, { pose: 'stand', mood: 'happy', look: [.8, -.4] }) });
  });
  cut(S('b15'), t => {
    const c = camKF(t, [[S('b15'), [860, 622, 1.6]], [S('b16'), [866, 618, 1.62]]], Ease.sine);
    const shrug = bump(t, W('b15', 'just') - .1, 1.3), ev = t > W('b15', 'doesn') - .1;
    const sam = sammy(t, { pose: 'stand', mood: 'happy', tilt: 12 * shrug + (ev ? 6 : 0), headDy: -4 * shrug, look: ev ? [.9, .3] : [.8, -.4] });
    return shop(t, c, { inner: knitting(t, { rate: 0, tur: { look: [-.8, .25] } }), top: fin(t) + sam });
  });
  cut(S('b16'), t => {
    const c = camKF(t, [[S('b16'), [1180, 600, 1.45]], [S('b17'), [1186, 590, 1.6]]], Ease.sine);
    const resume = t > W('b16', 'not') - .2;
    const inner = knitting(t, { rate: resume ? .9 : 0, tur: { look: [-.8, .25], rot: 4 * bump(t, W('b16', 'no'), 1.2), lid: .25 } });
    return shop(t, c, { inner, top: fin(t) + sammy(t, { pose: 'stand', mood: 'happy', look: [.8, -.4] }) });
  });
  // ─── b17-b18: the finished scarf, whole again, with one bright gold stripe. "A gold stripe!" ───
  const SCARF_TOP = [HANDS[0], HANDS[1] - 8];
  const heldScarf = (t, x, y, k, rot = 0) => G(x, y, k, PROP.scarf(0, 0, 1, { kind: 'steward', t }), rot);
  cut(S('b17'), t => {
    const c = camKF(t, [[S('b17'), [1030, 590, 1.35]], [S('b19'), [1008, 596, 1.41]]], Ease.sine);
    const up = ramp(t, S('b17') - .1, .6, Ease.out), sh = S('b17') + .3, spk = S('b17') + 1.0;
    const y = SCARF_TOP[1] + (1 - up) * 50;
    let top = fin(t) + heldScarf(t, SCARF_TOP[0], y, .78, Math.sin(t * 1.5) * 2);
    // shimmer across the gold stripe, then a sparkle
    if (t > sh - .1 && t < sh + 1.6) top += FX.sparkles(t, SCARF_TOP[0], y + 92, 50, 4, 11);
    if (t > spk - .1) top += op(1 - ramp(t, spk + 2, .6), FX.sparkles(t, SCARF_TOP[0], y + 70, 90, 6, 12));
    const gold = W('b18', 'gold') - .25;
    const [dy, sx, sy] = hop(t, gold, .4, 22);
    top += sammy(t, { y: CT + dy, sx, sy, pose: 'stand', mood: t > gold ? 'wonder' : 'happy', gasp: t > gold && t < En('b18') + .4, sparkle: t > gold, look: [.9, -.6] });
    return shop(t, c, { inner: turnip(t, { hold: '', look: [-.6, .0], mood: 'joy' }), top });
  });
  // ─── b19: "For a faithful little steward. I call it... the Steward Stripe." Mrs. Turnip wraps it round Sammy ───
  function leafFall(t) {
    const u = prog(t, SWAP, SWAP + 1.6, Ease.lin); if (u <= 0) return '';
    const x = SAM + 30 + 90 * u + 26 * Math.sin(u * 9), y = lerp(CT - 70, CT - 8, Ease.in(u)), rot = lerp(-30, 96, u) + 20 * Math.sin(u * 9);
    return GEO.leaf(x, y, 1.25, rot, PAL.ochre);
  }
  cut(S('b19'), t => {
    const c = camKF(t, [[S('b19'), [990, 600, 1.4]], [WRAP1 + .6, [960, 610, 1.46]], [S('b20'), [935, 616, 1.52]]], Ease.sine);
    let top = fin(t);
    const neck = [SAM - 14, CT - 76 + Math.sin(t * 2.6) * 1.5];         // the scarf root (same point as CH.sammy.e4Neck)
    if (t < WRAP0) top += heldScarf(t, SCARF_TOP[0], SCARF_TOP[1], .78);
    else if (t < WRAP1) {
      const u = Ease.io(prog(t, WRAP0, WRAP1, Ease.lin));
      top += heldScarf(t, lerp(SCARF_TOP[0], neck[0], u), lerp(SCARF_TOP[1], neck[1] - 20, u) - 90 * Math.sin(u * Math.PI), lerp(.78, .3, u), u * -40);
    }
    // a red-and-gold swirl round Sammy, with a puff of sparkles hiding the swap
    const sw = prog(t, SWAP - .25, SWAP + .5, Ease.lin);
    if (sw > 0 && sw < 1) {
      const a = sw * 540, al = Math.sin(sw * Math.PI);
      top += `<g transform="translate(${SAMHEAD[0]} ${SAMHEAD[1] + 30})" opacity="${f2(al)}"><ellipse rx="74" ry="26" fill="none" stroke="${PAL.verm}" stroke-width="10" stroke-dasharray="120 300" stroke-dashoffset="${f1(-a)}"/><ellipse rx="74" ry="26" fill="none" stroke="${PAL.honeyLit}" stroke-width="5" stroke-dasharray="60 360" stroke-dashoffset="${f1(-a - 150)}"/></g>`;
      top += FX.sparkles(t, SAMHEAD[0], SAMHEAD[1] + 30, 70 * al + 10, 7, 17);
    }
    const snug = t > SWAP + .3 && t < W('b19', 'call') - .1;
    const stripe = W('b19', 'stripe');
    const glint = bump(t, stripe - .25, 1.2);
    top += sammy(t, { pose: 'stand', mood: snug ? 'joy' : 'happy', look: [.8, -.4], headDy: snug ? 5 : 0, glint: Math.max(glint, t > SWAP ? .15 : 0) }) + leafFall(t);
    if (glint > 0) top += FX.sparkles(t, neck[0], neck[1], 40, 5, 19);
    const inner = turnip(t, { hold: t < WRAP0 ? '' : undefined, look: [-.7, .15], mood: t > SWAP ? 'joy' : 'happy', rot: -5 * bump(t, WRAP0 - .2, 1.2) });
    let s = shop(t, c, { inner, top });
    const hp = pop(t, stripe - .2, .5);
    if (hp > 0) s += FX.headline(960, 190, ['The Steward Stripe'], popScale(hp), { size: 74, rot: -2 });
    return s;
  });

  // ─── b20-b23: outside, Glitz plops onto the Swing 2.0 for a MagPics photo... and drops straight through ───
  const POST = { g: 1000 }, SW = { x: 1110, k: 1.5 }, GZ0 = 960, GLAM = 760;
  const HOP0 = S('b20') + .3, HOP1 = HOP0 + .45, DROP0 = S('b20') + 1.32, DROP1 = S('b20') + 1.98, FLOP = S('b20') + 2.05;
  const SEAT_Y = POST.g - 60 * SW.k - 6;
  function postScene(t, c, inner, front = '') {
    return world(c, [[.45, P('post_back_fr')], [1, P('post_mid_fr') + E4.postScarf(t, {}) + inner], [1.2, P('post_front_fr') + front]]);
  }
  const swingAt = t => PROP.swing2(SW.x, POST.g, SW.k, { t, price: '2 COINS', sway: .4 });
  const felixCart = t => cart({ x: 1760, y: POST.g, s: .62, t, noSwing: true, noPlacard: false });
  function glitz(t, o = {}) {
    if (t < HOP0) return A('glitz', t, Object.assign({ x: GZ0, y: POST.g, s: 1.25, f: 1, look: [.6, -.2] }, o));
    if (t < HOP1) { const u = Ease.io(prog(t, HOP0, HOP1, Ease.lin)); return A('glitz', t, { x: lerp(GZ0, SW.x, u), y: lerp(POST.g, SEAT_Y, u) - 70 * Math.sin(u * Math.PI), s: 1.25, f: 1, look: [.3, -.3] }); }
    if (t < DROP0) { const look = t > DROP0 - .35 ? [0, 1] : [-1, -.1]; return A('glitz', t, { x: SW.x, y: SEAT_Y, s: 1.25, f: -1, look, lean: t < DROP0 - .35 ? 1 : 0 }); }
    if (t < DROP1) { const u = Ease.in(prog(t, DROP0, DROP1, Ease.lin)); return A('glitz', t, { x: SW.x, y: lerp(SEAT_Y, POST.g, u), s: 1.25, f: -1, flail: 1, look: [0, -1] }); }
    const pl = 1 - ramp(t, FLOP, .45, Ease.out);
    return A('glitz', t, Object.assign({ x: SW.x, y: POST.g, s: 1.25, f: -1, sit: true, plop: pl, dizzy: clamp((t - FLOP) * 2) * (1 - ramp(t, S('b21') - .3, .6)) }, o));
  }
  const glam = (t, o = {}) => A('glam', t, Object.assign({ x: GLAM, y: POST.g, s: 1.25, f: 1, look: [.7, -.3] }, o));
  // the MagPics "click": a small soft sparkle at the phone (no flash)
  const click = (t, a, x, y) => t > a - .05 && t < a + .6 ? op(1 - ramp(t, a + .2, .4), FX.sparkles(t, x, y, 26, 4, 31)) : '';
  trans(S('b20'), 'fade', .8);
  cut(S('b20'), t => {
    const c = camKF(t, [[S('b20'), [960, 850, 1.55]], [S('b22'), [990, 856, 1.6]]], Ease.sine);
    const seat = t > S('b21') - .1;
    let inner = felixCart(t) + swingAt(t) + glam(t, { look: seat ? [.6, -.1] : [.7, -.3] }) + glitz(t, seat ? { flail: .6 * bump(t, S('b21') - .1, 1.2), look: [.1, -1], dizzy: 0 } : {});
    inner += click(t, S('b20') + .8, GLAM + 52, POST.g - 118);
    if (t > FLOP - .05 && t < FLOP + 1.2) inner += FX.dust(t, FLOP, SW.x, POST.g - 4, 7, 5, '#e8e0cb');
    return postScene(t, c, inner);
  });
  // b22: Felix taps the tag: "Seat sold separately! Two coins!"
  const FEL = 1330;
  function tagCard(t, p, two) {
    if (p <= 0) return '';
    let inner = `<circle cx="-196" cy="0" r="16" fill="${PAL.paper3}"/><circle cx="-196" cy="0" r="8" fill="${SHD}" opacity=".5"/>`;
    inner += T(30, -44, 'SEAT SOLD', 46, { fill: BROWN, font: 'Fraunces' }) + T(30, 8, 'SEPARATELY', 46, { fill: BROWN, font: 'Fraunces', max: 330 });
    const k2 = popScale(clamp(two));
    if (two > 0) inner += `<g transform="translate(30 70) scale(${f2(k2)})">${coin(-112, -6, 20)}${coin(-68, -6, 20)}${T(40, 8, '2 COINS', 38, { fill: TERRA, font: 'Nunito' })}</g>`;
    return FX.parch(1480, 250, 500, 250, inner, p, { _raw: true, rot: -3 });
  }
  cut(S('b22'), t => {
    const c = camKF(t, [[S('b22'), [1200, 820, 1.3]], [S('b23'), [1215, 816, 1.32]]], Ease.sine);
    const tap = bump(t, S('b22'), .25) + bump(t, S('b22') + .35, .25);
    let inner = felixCart(t) + swingAt(t) + glam(t, { look: [1, -.2] }) + glitz(t, { look: [.9, -.6], dizzy: 0 });
    inner += A('felix', t, { x: FEL, y: POST.g, s: 1.0, f: -1, pose: 'point', mood: 'sly', rot: -3 * tap, look: [1, .1] });
    let s = postScene(t, c, inner);
    s += tagCard(t, pop(t, W('b22', 'sold') - .3, .45), pop(t, W('b22', 'two') - .15, .45));
    return s;
  });
  // b23: Glam films: "Like it... want it... ...actually, kinda don't?"
  cut(S('b23'), t => {
    const c = camKF(t, [[S('b23'), [830, 862, 1.5]], [S('b24'), [842, 858, 1.55]]], Ease.sine);
    const act = W('b23', 'actually') - .1;
    let inner = felixCart(t) + swingAt(t) + glam(t, { phone: t < act + .3, look: t < act ? [.7, -.3] : [.9, .2] }) + glitz(t, { look: [-.9, -.2], dizzy: 0 });
    inner += A('felix', t, { x: FEL, y: POST.g, s: 1.0, f: -1, pose: 'idle', mood: t > W('b23', 'kinda') ? 'oops' : 'sly', look: [1, .1] });
    inner += click(t, S('b23') + .05, GLAM + 52, POST.g - 118);
    let s = postScene(t, c, inner);
    const h = pop(t, W('b23', 'like') - .1, .4), w = pop(t, W('b23', 'want') - .15, .45), x = ramp(t, W('b23', 'kinda') - .1, .45);
    s += op(1 - x * .6, chip(700, 300, 66, heart(0, 4, 34), h)) + op(1 - x * .6, T(700, 420, 'like it', 36, { fill: BROWN }));
    s += wantChip(1020, 300, w, 'want it?', { op: 1 - .45 * x }) + softX(1020, 300, 46, x);
    return s;
  });

  // ─── b24-b25: the bell jingles; Hazel and Benny tumble in out of the cold ───
  trans(S('b24'), 'fade', .7);
  cut(S('b24'), t => {
    const c = camKF(t, [[S('b24'), [780, 590, 1.12]], [S('b25') + .4, [760, 596, 1.2]], [S('b26'), [728, 602, 1.3]]], Ease.sine);
    const bell = S('b24') + .2;
    const turned = t > bell + .1;
    const gold = W('b25', 'gold') - .15, code = W('b25', 'color') - .3;
    const sam = sammy(t, { f: turned ? -1 : 1, pose: 'stand', look: turned ? [.9, -.1] : [.8, -.3], mood: t > bell && t < S('b25') ? 'wonder' : 'happy', glint: bump(t, gold, 1.0), tilt: 6 * bump(t, gold, 1.0) });
    let hp = 'idle', hm = 'happy';
    if (t > S('b25') - .05) { hp = 'gasp'; hm = 'gasp'; }
    if (t > W('b25', 'your') - .1) { hp = 'point'; hm = 'happy'; }
    if (t > gold) { hp = 'gasp'; hm = 'wonder'; }
    if (t > code) { hp = 'clip'; hm = 'happy'; }
    const top = fin(t) + sam + hazel(t, { pose: hp, mood: hm, look: [.7, -.1], tilt: t > code ? 8 : 0 }) + benny(t, { look: [.9, -.1], mood: 'surprised', pose: 'idle' }) + grandpa(t, { look: [.8, -.6] }) + gust(t, bell);
    return shop(t, c, { inner: turnip(t, { look: [-1, .1], mood: t > gold ? 'joy' : 'happy' }), top });
  });
  // b26: "It's a Steward Stripe! And I still have my coin!"
  cut(S('b26'), t => {
    const c = camKF(t, [[S('b26'), [760, 620, 1.55]], [S('b27'), [770, 616, 1.58]]], Ease.sine);
    const coinW = W('b26', 'coin') - .5, glint = S('b26') + 2.2;
    const sam = t < W('b26', 'and') - .1 ? sammy(t, { f: -1, pose: 'stand', mood: 'joy', glint: .8, look: [.9, -.1], tilt: -4 }) : sammy(t, { f: -1, pose: 'hold', lift: lerp(.3, .95, ramp(t, W('b26', 'and') - .1, .5)), coinGlow: .4 + .6 * bump(t, glint - .1, .9), mood: 'joy', look: [.9, -.2] });
    let top = fin(t) + sam + hazel(t, { pose: 'gasp', mood: 'wonder', look: [.8, -.2] }) + benny(t, { mood: 'surprised', look: [1, -.2] });
    if (t > glint - .1 && t < glint + 1) top += FX.sparkles(t, SAM - 73, CT - 136, 30, 4, 7);
    return shop(t, c, { inner: turnip(t, { look: [-1, .1] }), top });
  });
  // b27: Benny: "Wait. You got warm AND kept the coin? That's a BEAN-iant deal. Mrs. Turnip, do you mend goggles?"
  cut(S('b27'), t => {
    const c = camKF(t, [[S('b27'), [580, 600, 1.35]], [S('b28'), [610, 595, 1.38]]], Ease.sine);
    const bean = W('b27', 'bean') - .2, mrs = W('b27', 'mrs') - .15;
    let bp = 'idle', bm = 'skeptic', bl = [.9, -.1];
    if (t > W('b27', 'you') - .1) { bp = 'count'; bm = 'surprised'; }
    if (t > bean) { bp = 'excited'; bm = 'excited'; }
    if (t > mrs) { bp = 'point'; bm = 'happy'; bl = [1, -.3]; }
    const [dy, sx, sy] = hop(t, bean, .4, 24);
    let top = fin(t) + sammy(t, { f: -1, pose: 'stand', mood: 'happy', look: [.9, 0], glint: .3 }) + hazel(t, { pose: 'idle', mood: 'happy', look: [-.8, .1] });
    top += arrive(t, IN_B, BEN, .9, 'benny', { stand: { pose: bp, mood: bm, look: bl, y: CT + dy * .5, sx, sy } });
    let s = shop(t, c, { inner: turnip(t, { look: t > mrs ? [-1, .2] : [-1, .1], mood: t > mrs + .6 ? 'surprised' : 'happy' }), top: top + grandpa(t, { look: [.6, -.9] }) });
    const bp2 = pop(t, bean, .45);
    if (bp2 > 0) s += pill(560, 200, 'BEAN-iant!', { size: 52, k: popScale(bp2) * (1 - .4 * ramp(t, mrs, .4)), op: 1 - ramp(t, mrs, .4), rot: -4 });
    return s;
  });
  // b28-b29: "Only on Tuesdays, dear." ...everyone laughs; Sammy holds up his coin, still safe
  cut(S('b28'), t => {
    const c = camKF(t, [[S('b28'), [880, 590, 1.12]], [S('b30'), [900, 586, 1.16]]], Ease.sine);
    const laugh = S('b29'), glint = S('b29') + .6;
    const lg = t > laugh - .1;
    const bob = (ph) => lg ? -Math.abs(Math.sin((t - laugh) * 7 + ph)) * 8 * (1 - ramp(t, S('b30') - .4, .4)) : 0;
    const sam = lg ? sammy(t, { f: -1, y: CT + bob(0), pose: 'hold', lift: .95, coinGlow: .4 + .6 * bump(t, glint - .1, .9), mood: 'joy', look: [.9, 0] }) : sammy(t, { f: -1, pose: 'stand', mood: 'happy', look: [-.9, -.2] });
    let top = fin(t) + sam + A('hazel', t, { x: HAZ, y: CT + bob(1), s: 1, f: 1, pose: 'idle', mood: lg ? 'joy' : 'happy', look: lg ? [.6, -.1] : [1, -.1] }) + A('benny', t, { x: BEN, y: CT + bob(2), s: .9, f: 1, pose: lg ? 'excited' : 'idle', mood: lg ? 'joy' : 'surprised', look: [1, -.1] });
    if (t > glint - .1 && t < glint + 1) top += FX.sparkles(t, SAM - 20, CT - 150, 32, 4, 9);
    const inner = turnip(t, { look: lg ? [-.8, .1] : [-1, .1], mood: lg ? 'joy' : 'happy', lid: lg ? 0 : .3, rot: lg ? 4 * Math.sin((t - laugh) * 8) : 0 });
    return shop(t, c, { inner, top: top + grandpa(t, { look: [.7, -.7], smile: 1 }) });
  });
  // b30-b31: "Grandpa, can I say thank you to God? Right here?" "Best place there is."
  cut(S('b30'), t => {
    const c = camKF(t, [[S('b30'), [560, 760, 1.3]], [S('b32'), [585, 750, 1.33]]], Ease.sine);
    const sam = sammy(t, { f: -1, pose: 'stand', mood: 'happy', look: [-.2, .9], tilt: -4 });
    let top = fin(t) + A('benny', t, { x: BEN, y: CT, s: .9, f: 1, pose: 'idle', mood: 'happy', look: [.8, .1] }) + A('hazel', t, { x: HAZ, y: CT, s: 1, f: 1, pose: 'idle', mood: 'happy', look: [.8, -.1] }) + sam;
    const best = S('b31') - .1;
    top += grandpa(t, { look: [.7, -.85], smile: 1, bow: .5 * bump(t, best, .9) });
    return shop(t, c, { inner: turnip(t, { look: [-1, .3] }), top });
  });
  // b32: Sammy's thank-you prayer; every head bows
  const PRAY2 = W('b32', 'mrs') - .15, PRAY3 = W('b32', 'and', 2) - .1;
  const prayerCast = (t, o = {}) => fin(t) + A('benny', t, { x: BEN, y: CT, s: .9, f: 1, pose: 'pray', mood: 'pray', rot: o.bennyShake ? Math.sin(t * 30) * 1.5 * o.bennyShake : 0 }) + A('hazel', t, { x: HAZ, y: CT, s: 1, f: 1, pose: 'pray', mood: 'pray' }) + sammy(t, { pose: 'stand', mood: 'pray', headDy: 4, glint: .2 }) + (o.gpa === false ? '' : grandpa(t, { closed: true, smile: .8, bow: .5 }));
  cut(S('b32'), t => {
    const c = camKF(t, [[S('b32'), [800, 620, 1.7]], [PRAY2, [806, 622, 1.76]]], Ease.sine);
    return shop(t, c, { inner: turnip(t, { blink: 1 }), top: prayerCast(t, { gpa: false }) });
  });
  cut(PRAY2, t => {
    const c = camKF(t, [[PRAY2, [1040, 600, 1.3]], [PRAY3, [1030, 604, 1.34]]], Ease.sine);
    const blush = pin(t, W('b32', 'turnip') - .1, W('b32', 'manna'), .3);
    let inner = turnip(t, { blink: 1, mood: 'happy' });
    if (blush > 0) inner += op(blush * .8, `<circle cx="${TUR.x - 58}" cy="${TUR.y - 92}" r="15" fill="${PAL.coral}" opacity=".6"/><circle cx="${TUR.x + 58}" cy="${TUR.y - 92}" r="15" fill="${PAL.coral}" opacity=".6"/>`);
    return shop(t, c, { inner, top: prayerCast(t) });
  });
  cut(PRAY3, t => {
    const c = camKF(t, [[PRAY3, [880, 600, 1.1]], [S('b33'), [900, 595, 1.14]]], Ease.sine);
    const grin = pin(t, W('b32', 'swing') - .1, W('b32', 'seat') + .8, .25);
    return shop(t, c, { inner: turnip(t, { blink: 1, mood: grin > .3 ? 'joy' : 'happy' }), top: prayerCast(t, { bennyShake: grin }) });
  });
  // b33-b35: "Amen!" "Amen." The shop glows; Sammy tucks his chin into his warm scarf
  cut(S('b33'), t => {
    const c = camKF(t, [[S('b33'), [900, 590, 1.15]], [S('o00'), [960, 566, 1.04]]], Ease.sine);
    const tuck = ramp(t, S('b35') - .1, .8);
    const glow = 1 + .25 * ramp(t, S('b35') - .4, 1.2);
    let top = fin(t) + A('benny', t, { x: BEN, y: CT, s: .9, f: 1, pose: 'idle', mood: 'happy', look: [.8, -.1] }) + A('hazel', t, { x: HAZ, y: CT, s: 1, f: 1, pose: 'idle', mood: 'happy', look: [.7, -.1] });
    top += sammy(t, { pose: 'stand', mood: tuck > .5 ? 'sleepy' : 'happy', headDy: 8 * tuck, glint: .3 + .5 * bump(t, S('b35') + .2, 1.2), look: [.7, -.2] });
    top += grandpa(t, { closed: t < S('b34') - .1, smile: 1, look: [.7, -.7] });
    return shop(t, c, { glow, inner: turnip(t, { mood: 'joy', look: [-.7, .1] }), top });
  });

  // ═════════════ THE OWL'S DEEP DIVE: THE HEARTH CORNER ═════════════
  const OWL = { x: 760, y: 830, s: 1.15 }, BX = 1330, BCAM = [1137, 640, 1.3];
  function hearth(t, c, inner = '', front = '') {
    return world(c, [[1, P('e4_hearth') + E4.hearthLive(t, {}) + inner + P('e4_hearth_front') + front]]);
  }
  const owl = (t, o = {}) => A('owl', t, Object.assign({ x: OWL.x, y: OWL.y, s: OWL.s, f: 1, pose: 'gesture', look: [.5, -.1], mood: 'happy' }, o));
  // her book, open on her lap over the chair arm (the arm hides the rig's own book); flip 0..1 turns a page
  function openBook(t, x, y, k, flip = 0) {
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><ellipse cx="4" cy="4" rx="100" ry="12" fill="${SHD}" opacity=".2"/>`;
    s += `<path d="M-100 0 L-94 -30 Q-48 -44 0 -32 Q48 -44 94 -30 L100 0 Q48 -12 0 0 Q-48 -12 -100 0Z" fill="${PAL.plumDk}"/>`;
    s += `<path d="M-90 -6 L-86 -34 Q-44 -46 0 -34 L0 -6 Q-44 -16 -90 -6Z" fill="${CREAM}"/><path d="M90 -6 L86 -34 Q44 -46 0 -34 L0 -6 Q44 -16 90 -6Z" fill="${PAL.paper2}"/>`;
    for (let i = 0; i < 3; i++) s += `<path d="M${-76 + i * 6} ${-28 + i * 7} q34 -9 64 -2 M${14 + i * 4} ${-28 + i * 7} q34 -9 62 0" stroke="${PAL.paper3}" stroke-width="2.4" fill="none"/>`;
    if (flip > 0 && flip < 1) { const ex = 86 * Math.cos(flip * Math.PI); s += `<path d="M0 -34 Q${f1(ex * .5)} ${f1(-44 - 14 * Math.sin(flip * Math.PI))} ${f1(ex)} -34 L${f1(ex)} -8 Q${f1(ex * .5)} -16 0 -6Z" fill="${flip < .5 ? PAL.paper2 : CREAM}"/>`; }
    s += `<path d="M0 -34 V-4" stroke="${PAL.paper3}" stroke-width="2"/>`;
    return s + `</g>`;
  }
  const closedBook = `<g transform="translate(918 752)"><rect x="-44" y="-18" width="88" height="18" rx="3" fill="${PAL.plumDk}"/><rect x="-40" y="-15" width="80" height="4" fill="${CREAM}" opacity=".8"/></g>`;
  // a little perch by her chair, "saved" for the viewer
  function perch(x, y) {
    let s = `<ellipse cx="${x}" cy="${y}" rx="60" ry="9" fill="${SHD}" opacity=".18"/><path d="M${x - 46} ${y} L${x - 36} ${y - 14} H${x + 36} L${x + 46} ${y}Z" fill="${PAL.woodDk}"/>`;
    s += `<rect x="${x - 7}" y="${y - 250}" width="14" height="238" fill="${PAL.wood}"/><rect x="${x}" y="${y - 250}" width="7" height="238" fill="${PAL.woodDk}" opacity=".5"/>`;
    s += `<rect x="${x - 76}" y="${y - 262}" width="152" height="16" rx="8" fill="${PAL.woodLit}"/><ellipse cx="${x}" cy="${y - 270}" rx="56" ry="15" fill="${PAL.coral}"/>${lune(x, y - 270, 56, 15, 330, 150, PAL.coralDk)}`;
    return s + `<circle cx="${x - 30}" cy="${y - 272}" r="4" fill="${PAL.honeyLit}"/><circle cx="${x + 30}" cy="${y - 272}" r="4" fill="${PAL.honeyLit}"/>`;
  }
  const kicker = (x, y, s) => T(x, y, s, 30, { fill: TEAL, ls: 5 });

  // o00-o01: the hearth; Hoot looks up from her book. "Ah, there you are! I've been saving you a perch."
  trans(S('o00'), 'leaf', 1.2, { seed: 9 });
  const O2 = W('o01', 'big') - .3, PAGE = S('o00') + 1.4;
  cut(S('o00'), t => {
    const c = camKF(t, [[S('o00'), [960, 520, 1.0]], [S('o01'), [940, 535, 1.04]], [O2, [890, 565, 1.12]]], Ease.sine);
    const reading = t < S('o01') - .1, pc = W('o01', 'perch') - .3;
    const o = reading ? { pose: 'idle', look: [.3, .9] } : { pose: t > pc ? 'present' : 'gesture', look: t > pc && t < pc + 1.2 ? [1, .4] : [.2, -.1], mood: 'happy' };
    const flip = prog(t, PAGE - .2, PAGE + .45, Ease.io);
    return hearth(t, c, perch(1060, 980) + owl(t, o), openBook(t, 800, 760, 1, flip)) + FX.segCard("Owl's Deep Dive", 'The Pyramid That Wasn\u2019t', prog(t, S('o00') - .1, S('o01') + 1.6, Ease.lin));
  });
  // "Big kids and grown-ups, let's go deeper. Sprouts, stay cozy, because a desert animal with a secret lunchbox is on its way."
  function lunchboxIcon(t) {
    let s = `<circle r="120" fill="${mixc(PAL.honeyLit, CREAM, .5)}"/>`;
    s += `<path d="M-120 40 Q-40 0 30 30 Q80 10 120 26 V120 H-120Z" fill="${PAL.ochreLit}"/>` + GEO.sun(60, -58, 20, {});
    s += `<g transform="translate(-10 20) rotate(${f2(Math.sin(t * 2) * 4)})"><path d="M-30 -46 Q0 -74 30 -46" stroke="${PAL.slateDk}" stroke-width="9" fill="none"/><rect x="-62" y="-46" width="124" height="82" rx="14" fill="${PAL.coral}"/><rect x="-62" y="-46" width="124" height="22" rx="10" fill="${PAL.coralDk}"/><rect x="-10" y="-30" width="20" height="14" rx="3" fill="${PAL.honeyLit}"/></g>`;
    return s + TF(84, -18, '?', 80, { fill: PAL.ochreDk });
  }
  cut(O2, t => {
    const c = camKF(t, [[O2, [1000, 600, 1.15]], [S('o02'), [1040, 610, 1.22]]], Ease.sine);
    const sp = W('o01', 'sprouts') - .25, sec = W('o01', 'secret') - .1;
    const wink = t > sec && t < sec + .8;
    const o = { pose: wink ? 'wink' : t > sp ? 'present' : 'gesture', wink, look: [.2, -.1], mood: t > sp ? 'joy' : 'happy' };
    let s = hearth(t, c, perch(1060, 980) + owl(t, o), closedBook);
    const a = pin(t, O2 + .1, sp + .1, .35);
    if (a > 0) s += op(a, FX.parch(1380, 300, 700, 200, G(-250, 0, 1, `<circle r="58" fill="${PAL.sageLit}"/>` + GEO.acorn(0, 8, 1.6)) + TF(56, -14, 'For Saplings & Oaks', 44, { max: 440 }) + T(56, 42, '(big kids and grown-ups)', 32, { fill: TEAL, max: 440 }), 1, { _raw: true }));
    const g = pop(t, W('o01', 'desert') - .4, .6);
    if (g > 0) s += G(1400, 380, popScale(g), lunchboxIcon(t)) + pill(1400, 590, 'Sprouts: a surprise at the end!', { size: 38, font: 'Nunito', op: clamp(g * 2) });
    return s;
  });
  // o02: "In 1943, the psychologist Abraham Maslow proposed that human needs come in a rough order:"
  function journal(x, y, k, p, o = {}) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k * popScale(Math.min(1, p)))}) rotate(${o.rot || 0})">`;
    s += `<rect x="-152" y="-206" width="316" height="424" rx="8" fill="${SHD}" opacity=".22"/><rect x="-160" y="-214" width="316" height="424" rx="8" fill="${PAL.paper2}"/><rect x="-160" y="-214" width="316" height="96" rx="8" fill="${PAL.slateDk}"/>`;
    s += T(-2, -176, 'PSYCHOLOGICAL', 28, { fill: CREAM, ls: 2 }) + T(-2, -140, 'REVIEW', 28, { fill: CREAM, ls: 6 });
    s += TF(-2, -44, 'A Theory of', 34) + TF(-2, -4, 'Human', 34) + TF(-2, 36, 'Motivation', 34);
    s += `<path d="M-100 70 H96" stroke="${PAL.ochre}" stroke-width="3"/>`;
    for (let i = 0; i < 4; i++) s += `<path d="M-110 ${100 + i * 18} H${90 - (i % 2) * 40}" stroke="${PAL.paper3}" stroke-width="5"/>`;
    s += T(-2, 194, '1943', 34, { fill: BROWN, ls: 3 });
    return s + `</g>`;
  }
  const O3 = W('o02', 'first') - .3;
  cut(S('o02'), t => {
    const c = camKF(t, [[S('o02'), BCAM], [O3, [1142, 636, 1.31]]], Ease.sine);
    const j = pop(t, W('o02', '1943') - .1, .5), m = pop(t, W('o02', 'psychologist') - .1, .5), h = pop(t, W('o02', 'human') - .15, .5), ro = pop(t, W('o02', 'rough') - .1, .5);
    const o = { pose: t > W('o02', 'human') - .2 ? 'present' : 'gesture', look: [1, -.1] };
    let s = hearth(t, c, owl(t, o), closedBook) + board(BX, 480, 1100, 820);
    s += journal(BX - 290, 470, 1, j, { rot: -3 });
    if (m > 0) s += op(clamp(m * 2), kicker(BX + 200, 200, 'A PSYCHOLOGIST') + TF(BX + 200, 272, 'Abraham Maslow', 56, { max: 460 }));
    if (h > 0) s += op(clamp(h * 2), TF(BX + 200, 420, 'human needs', 50, { fill: TEAL, max: 460 }));
    if (ro > 0) {
      s += op(clamp(ro * 2), T(BX + 200, 486, 'come in a rough order', 36, { fill: BROWN, max: 460 }));
      for (let i = 0; i < 5; i++) { const a = clamp(ro * 3 - i * .35); if (a > 0) s += `<rect x="${BX + 80 + i * 10}" y="${f1(760 - i * 56)}" width="${240 - i * 20}" height="40" rx="10" fill="${[PAL.sage, PAL.teal, PAL.coral, PAL.ochre, PAL.plumLit][i]}" opacity="${f2(a)}"/>`; }
    }
    return s;
  });
  // "...first physical needs like food, water, and warmth; then safety; then love and belonging; then esteem; and finally
  // what he called self-actualization, becoming all you can be." The five levels, in words, as a list
  const LEVELS = [
    { name: 'Physical', sub: 'food · water · warmth', w: 'physical', col: PAL.sage },
    { name: 'Safety', w: 'safety', col: PAL.teal },
    { name: 'Love & Belonging', w: 'love', col: PAL.coral },
    { name: 'Esteem', w: 'esteem', col: PAL.ochre },
    { name: 'Self-Actualization', sub: 'becoming all you can be', w: 'self', col: PAL.plumLit },
  ];
  function levelIcon(i, t) {
    if (i === 0) return `<path d="M-22 -2 H22 Q20 20 0 20 Q-20 20 -22 -2Z" fill="${PAL.woodLit}"/><circle cx="-8" cy="-8" r="6" fill="${PAL.honeyLit}"/><circle cx="6" cy="-9" r="6" fill="${PAL.coral}"/>`;
    if (i === 1) return `<path d="M-22 2 L0 -20 L22 2Z" fill="${PAL.coralDk}"/><rect x="-16" y="2" width="32" height="20" fill="${PAL.paper2}"/><rect x="-5" y="8" width="10" height="14" fill="${PAL.woodDk}"/>`;
    if (i === 2) return heart(0, 0, 20, PAL.coral);
    if (i === 3) return `<circle cy="-4" r="15" fill="${PAL.ochre}"/><circle cy="-4" r="8" fill="${PAL.honeyLit}"/><path d="M-10 8 L-16 24 L-6 20 L0 26 L2 10Z M10 8 L16 24 L6 20 L0 26 L-2 10Z" fill="${PAL.vermDk}"/>`;
    return `<path d="M0 22 V-4" stroke="${PAL.mossDk}" stroke-width="5"/>` + GEO.leaf(-2, -6, .5, -50, PAL.sage) + GEO.leaf(2, -10, .5, 40, PAL.moss);
  }
  const rowY = i => 222 + i * 128;
  function levelsBoard(t, o = {}) {
    let s = board(BX, 480, 1100, 820);
    s += kicker(BX, 130, 'HIS IDEA, IN WORDS (1943)');
    LEVELS.forEach((L, i) => {
      const a = o.all ? 1 : pop(t, W('o02', L.w) - .15, .45); if (a <= 0) return;
      const y = rowY(i), k = popScale(a);
      s += `<g transform="translate(${BX - 430} ${y}) scale(${f2(k)})"><circle r="40" fill="${L.col}"/>${lune(0, 0, 40, 40, 320, 140, dkc(L.col, .15))}<circle r="30" fill="${CREAM}"/>${levelIcon(i, t)}</g>`;
      s += op(clamp(a * 2), TF(BX - 360, y + (L.sub ? -2 : 16), L.name, 46, { anchor: 'start', max: 620 }));
      if (L.sub) {
        const sa = o.all ? 1 : ramp(t, (i === 0 ? W('o02', 'food') : W('o02', 'becoming')) - .1, .4);
        s += op(sa, T(BX - 360, y + 42, L.sub, 34, { anchor: 'start', fill: TEAL, max: 620 }));
      }
      if (i < 4 && !o.noArrows) { const b = o.all ? 1 : pop(t, W('o02', LEVELS[i + 1].w) - .3, .3); if (b > 0) s += op(b, `<path d="M${BX - 430} ${y + 48} V${y + 80}" stroke="${PAL.ochre}" stroke-width="5"/><path d="M${BX - 440} ${y + 74} L${BX - 430} ${y + 86} L${BX - 420} ${y + 74}Z" fill="${PAL.ochre}"/>`); }
    });
    return s;
  }
  const SRC1 = ['Abraham H. Maslow (1943)', '\u201cA Theory of Human Motivation,\u201d Psychological Review'];
  const src1 = t => FX.source(SRC1, clamp((t - (S('o03') - .6)) / 5.6));
  cut(O3, t => {
    const c = camKF(t, [[O3, BCAM], [S('o03'), [1152, 632, 1.33]]], Ease.sine);
    let pose = 'gesture';
    LEVELS.forEach((L, i) => { if (t > W('o02', L.w) - .2) pose = i % 2 ? 'present' : 'gesture'; });
    return hearth(t, c, owl(t, { pose, look: [1, -.1] }), closedBook) + levelsBoard(t) + src1(t);
  });
  // o03: the journal page itself: the levels described in words (text only, no portrait); the source card
  cut(S('o03'), t => {
    const k = lerp(1, 1.04, prog(t, S('o03'), S('o04'), Ease.sine));
    let s = `<rect width="1920" height="1080" fill="${PAL.woodDk}"/>` + STYLE.pat('M0 0H1920V1080H0Z', 'hstripes', 'd', .12);
    s += `<g transform="translate(960 520) scale(${f2(k)}) translate(-960 -520)">`;
    s += `<rect x="236" y="96" width="1460" height="820" rx="12" fill="${SHD}" opacity=".3"/><path d="M220 80 H950 Q960 90 970 80 H1700 V900 H970 Q960 910 950 900 H220Z" fill="${CREAM}"/><path d="M960 86 V904" stroke="${PAL.paper3}" stroke-width="4"/><path d="M960 80 H1700 V900 H960Z" fill="${PAL.paper2}" opacity=".5"/>`;
    s += T(590, 170, 'PSYCHOLOGICAL REVIEW · 1943', 30, { fill: TEAL, ls: 3, max: 640 });
    s += TF(590, 270, 'A Theory of', 60) + TF(590, 346, 'Human Motivation', 60, { max: 640 });
    s += `<path d="M380 400 H800" stroke="${PAL.ochre}" stroke-width="4"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M320 ${470 + i * 44} H${860 - (i % 3) * 60}" stroke="${PAL.paper3}" stroke-width="8" stroke-linecap="round"/>`;
    s += T(1330, 170, 'THE LEVELS, IN WORDS', 30, { fill: TEAL, ls: 3 });
    LEVELS.forEach((L, i) => {
      const y = 280 + i * 124;
      s += TF(1330, y, L.name, 52, { max: 640, font: 'IM Fell English', weight: 400, italic: true, fill: BROWN });
      if (i < 4) s += `<path d="M1330 ${y + 22} V${y + 62}" stroke="${PAL.ochre}" stroke-width="5"/><path d="M1320 ${y + 56} L1330 ${y + 70} L1340 ${y + 56}Z" fill="${PAL.ochre}"/>`;
    });
    s += `</g>`;
    return s + src1(t);
  });
  // o04-o05: "You've probably seen it drawn as a pyramid. Myth or fact? 'Maslow drew the pyramid.'" ...the viewer's turn
  const PYR = { x: BX - 150, y: 820, k: 1.1 };
  const tierY = i => PYR.y - (i * 84 + 40) * PYR.k;
  function pyramidBoard(t, o = {}) {
    let s = board(BX, 480, 1100, 820);
    const p = o.p === undefined ? 1 : o.p;
    s += PROP.pyramid(PYR.x, PYR.y, PYR.k, { p, q: o.q || 0, myth: o.myth || 0, labels: false, t });
    LEVELS.forEach((L, i) => {
      const a = clamp(p * 5 - i) * (o.labels === undefined ? 1 : o.labels); if (a <= 0) return;
      const xr = PYR.x + (280 - i * 56 - 28) * PYR.k, y = tierY(i);
      s += op(a, `<path d="M${f1(xr + 8)} ${f1(y)} H${BX + 196}" stroke="${PAL.paper3}" stroke-width="3" stroke-dasharray="4 7"/>` + T(BX + 210, y + 11, L.name, 32, { anchor: 'start', fill: BROWN, max: 300 }));
    });
    return s;
  }
  function mythFact(t, p, o = {}) {
    if (p <= 0) return '';
    let s = `<g transform="translate(${BX} 158) scale(${f2(popScale(p))})">`;
    s += `<g transform="translate(-170 0)">${capsule(240, 86, PAL.roseLit)}${T(0, 17, 'MYTH', 46, { fill: TERRA, font: 'Fraunces' })}</g>`;
    s += TF(0, 14, 'or', 44, { font: 'Caveat', weight: 700, fill: INK });
    s += `<g transform="translate(170 0)">${capsule(240, 86, PAL.sageLit)}${T(0, 17, 'FACT', 46, { fill: SAGE, font: 'Fraunces' })}</g>`;
    return s + `</g>`;
  }
  // the MYTH stamp (pyramid-local coords, as PROP.pyramid's), on a cream ground so the letters read over the tiers
  function mythStamp(my) {
    if (my <= 0) return '';
    const kk = my < .4 ? lerp(2.2, .92, Ease.in(my / .4)) : lerp(.92, 1, clamp((my - .4) / .3));
    return `<g transform="translate(150 -200) rotate(-14) scale(${f2(kk)})" opacity="${f2(clamp(my * 3))}"><rect x="-150" y="-60" width="300" height="120" rx="6" fill="${CREAM}" opacity=".94"/><rect x="-150" y="-60" width="300" height="120" rx="6" fill="none" stroke="${PAL.vermDk}" stroke-width="12"/><rect x="-138" y="-48" width="276" height="96" rx="3" fill="none" stroke="${PAL.vermDk}" stroke-width="4"/>${txt(0, 36, 'MYTH', { size: 100, font: 'Fraunces', weight: 900, fill: PAL.vermDk, stroke: false, ls: 6, max: 250 })}</g>`;
  }
  cut(S('o04'), t => {
    const c = camKF(t, [[S('o04'), BCAM], [En('o04'), [1142, 636, 1.31]]], Ease.sine);
    const stone = S('o04') + .6, mf = W('o04', 'myth') - .15, qt = W('o04', 'maslow') - .15, P5 = B('o05');
    const prompt = t > P5.start - .1;
    const o = prompt ? { pose: 'idle', look: [-.2, .1], mood: 'happy' } : { pose: t > qt ? 'present' : 'gesture', look: [1, -.1] };
    let s = hearth(t, c, owl(t, o), closedBook);
    const bp = prog(t, stone - .5, stone + .6, Ease.lin);
    s += pyramidBoard(t, { p: bp, q: ramp(t, P5.start - .2, .5, Ease.lin) });
    s += mythFact(t, pop(t, mf, .45));
    const q = pop(t, qt, .45);
    if (q > 0) s += pill(BX, 262, '\u201cMaslow drew the pyramid.\u201d', { size: 40, italic: true, k: popScale(q), max: 800 });
    if (prompt) {
      const fr = clamp((t - P5.start) / (P5.end - P5.start)), pa = pop(t, P5.start - .15, .45);
      s += FX.think(470, 190, P5.prompt || 'Myth or fact?', pa, fr, { tail: 'left' });
    }
    return s;
  });
  // o06: "Myth! Maslow described his levels in words; the famous pyramid was drawn by others, years later."
  const O6_MOVE = W('o06', 'described') - .3;
  cut(S('o06'), t => {
    const c = camKF(t, [[S('o06'), BCAM], [S('o07'), [1146, 634, 1.32]]], Ease.sine);
    const o = { pose: t < S('o06') + .8 ? 'point' : t > W('o06', 'famous') - .2 ? 'present' : 'gesture', look: [1, -.1], mood: t < S('o06') + .9 ? 'joy' : 'happy' };
    let s = hearth(t, c, owl(t, o), closedBook) + board(BX, 480, 1100, 820);
    const mv = ramp(t, O6_MOVE, .7);
    // the pyramid (stamped MYTH) shrinks over to the right-hand column
    const px = lerp(PYR.x, BX + 250, mv), py = lerp(PYR.y, 620, mv), pk = lerp(PYR.k, .62, mv);
    s += PROP.pyramid(px, py, pk, { p: 1, labels: false, t }) + G(px, py, pk, mythStamp(ramp(t, S('o06') + .02, .7, Ease.lin)));
    if (mv < 1) LEVELS.forEach((L, i) => { s += op(1 - mv * 2, T(BX + 210, tierY(i) + 11, L.name, 32, { anchor: 'start', fill: BROWN, max: 300 })); });
    const w1 = pop(t, W('o06', 'words') - .2, .45), w2 = pop(t, W('o06', 'others') - .2, .45), w3 = ramp(t, W('o06', 'years') - .1, .4);
    if (w1 > 0) {
      let pg = `<rect x="-110" y="-150" width="220" height="290" rx="8" fill="${PAL.paper2}"/>`;
      for (let i = 0; i < 5; i++) pg += `<circle cx="-78" cy="${-104 + i * 52}" r="11" fill="${LEVELS[i].col}"/><path d="M-56 ${-104 + i * 52} H${70 - (i % 2) * 30}" stroke="${PAL.paper3}" stroke-width="9" stroke-linecap="round"/>`;
      s += G(BX - 260, 420, popScale(w1), pg) + op(clamp(w1 * 2), TF(BX - 260, 640, 'Maslow, 1943:', 40) + T(BX - 260, 694, 'in words', 38, { fill: TEAL })) + check(BX - 140, 300, 1.1, w1);
    }
    if (w2 > 0) s += op(clamp(w2 * 2), TF(BX + 250, 694, 'drawn by others,', 38, { max: 420 }));
    if (w3 > 0) s += op(w3, T(BX + 250, 744, 'years later', 38, { fill: TEAL }));
    return s;
  });
  // o07: "And later research suggests people pursue several needs at once."
  const O7B = W('o07', 'family') - .35;
  cut(S('o07'), t => {
    const c = camKF(t, [[S('o07'), BCAM], [O7B, [1150, 630, 1.33]]], Ease.sine);
    let s = hearth(t, c, owl(t, { pose: t > W('o07', 'several') - .2 ? 'present' : 'gesture', look: [1, -.1] }), closedBook) + board(BX, 480, 1100, 820);
    s += kicker(BX, 130, 'LATER RESEARCH');
    const at = ramp(t, W('o07', 'several') - .2, .6), spin = (t - S('o07')) * .35;
    LEVELS.forEach((L, i) => {
      const a = pop(t, S('o07') + .3 + i * .18, .45); if (a <= 0) return;
      const ang = -Math.PI / 2 + i * 2 * Math.PI / 5 + spin, rx = 270, ry = 200;
      const x = BX + Math.cos(ang) * rx, y = 450 + Math.sin(ang) * ry, glow = at * (.6 + .4 * Math.sin(t * 4 + i));
      s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(a))})">${glow > 0 ? `<circle r="84" fill="url(#stGlow)" opacity="${f2(glow)}"/>` : ''}<circle r="52" fill="${L.col}"/>${lune(0, 0, 52, 52, 320, 140, dkc(L.col, .15))}<circle r="40" fill="${CREAM}"/><g transform="scale(1.25)">${levelIcon(i, t)}</g></g>`;
    });
    if (at > 0) s += op(at, TF(BX, 460, 'all at', 46, { fill: TEAL }) + TF(BX, 512, 'once', 46, { fill: TEAL }));
    if (at > 0) s += op(at, T(BX, 790, 'several needs at once', 40, { fill: BROWN }));
    return s;
  });
  // "A family with very little money can still be rich in love and meaning." (a rabbit family in their burrow)
  definePlate('d_burrow', BOX_RW, () => {
    const { rect, poly, fill, split } = GEO;
    let s = fill(rect(0, 0, 1920, 1080), '#74533f');
    s += `<ellipse cx="960" cy="560" rx="900" ry="560" fill="#8c6a52"/><ellipse cx="960" cy="600" rx="640" ry="420" fill="#a07f64"/>`;
    s += STYLE.pat(rect(0, 0, 1920, 1080), 'seeds', 'd', .08);
    // roots hanging from the ceiling
    for (let i = 0; i < 7; i++) { const x = 180 + i * 260; s += `<path d="M${x} -10 Q${x + 30} 80 ${x - 10} ${140 + (i % 3) * 40}" stroke="#5a4232" stroke-width="${10 - (i % 3) * 2}" fill="none" stroke-linecap="round"/>`; }
    // the round window with the winter night and the moon
    s += `<circle cx="380" cy="380" r="150" fill="#5a4232"/><circle cx="380" cy="380" r="128" fill="#3b4a66"/><circle cx="420" cy="330" r="34" fill="${PAL.honeyLit}"/><circle cx="436" cy="320" r="30" fill="#3b4a66"/>`;
    for (let i = 0; i < 9; i++) s += `<circle cx="${290 + (i * 53) % 180}" cy="${300 + (i * 37) % 160}" r="3.5" fill="#fbfbf6" opacity=".85"/>`;
    s += `<path d="M252 380 H508 M380 252 V508" stroke="#5a4232" stroke-width="10"/><path d="M262 460 Q380 430 498 462 V470 Q380 520 262 470Z" fill="#eef2f4"/>`;
    // a shelf with two jars and a little patched quilt on the wall
    s += `<rect x="1380" y="420" width="360" height="18" rx="4" fill="#5a4232"/><rect x="1420" y="352" width="60" height="68" rx="10" fill="${PAL.ochreLit}"/><rect x="1420" y="352" width="60" height="16" rx="4" fill="${PAL.coral}"/><rect x="1520" y="370" width="50" height="50" rx="10" fill="${PAL.sageLit}"/>`;
    const Q = [PAL.coral, PAL.ochreLit, PAL.sage, PAL.tealLit, PAL.roseLit, PAL.honeyLit];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) s += `<rect x="${1430 + q * 60}" y="${520 + r * 60}" width="60" height="60" fill="${Q[(r * 4 + q) % 6]}"/>`;
    s += `<rect x="1430" y="520" width="240" height="180" fill="none" stroke="${PAL.milk}" stroke-width="3" stroke-dasharray="8 6"/>`;
    // floor, rug, the small table
    s += fill(rect(0, 880, 1920, 200), '#6a4f3e') + `<ellipse cx="960" cy="940" rx="560" ry="74" fill="${PAL.coralDk}"/><ellipse cx="960" cy="936" rx="520" ry="62" fill="${PAL.coral}"/>` + STYLE.pat('M440 936a520 62 0 1 0 1040 0a520 62 0 1 0 -1040 0Z', 'stripes', 'l', .25);
    s += `<rect x="800" y="770" width="320" height="22" rx="6" fill="${PAL.woodLit}"/><rect x="830" y="792" width="16" height="130" fill="${PAL.woodDk}"/><rect x="1074" y="792" width="16" height="130" fill="${PAL.woodDk}"/>`;
    s += `<path d="M900 740 H1020 Q1014 770 960 770 Q906 770 900 740Z" fill="${PAL.paper2}"/><path d="M908 744 H1012" stroke="${PAL.ochre}" stroke-width="6"/>`;
    return s;
  }, 1.2);
  const SRC2 = ['Bridgman, Cummings & Ballard (2019)', '\u201cWho Built Maslow\u2019s Pyramid?\u201d', 'Academy of Management Learning & Education'];
  const src2 = t => FX.source(SRC2, clamp((t - (S('o08') - 1.2)) / 5.6));
  trans(O7B, 'fade', .7);
  cut(O7B, t => {
    const k = lerp(1.0, 1.06, prog(t, O7B, S('o09'), Ease.sine));
    const c = [960, 560, k];
    const love = t > W('o07', 'love') - .2;
    let inner = `<g transform="translate(1060 740)"><rect x="-6" y="-44" width="12" height="40" rx="4" fill="${CREAM}"/><path d="M0 -46 q-9 -16 0 -30 q9 14 0 30z" fill="${PAL.honey}" transform="rotate(${f2(Math.sin(t * 7) * 4)} 0 -46)"/><circle cx="0" cy="-60" r="${f1(50 + Math.sin(t * 5) * 4)}" fill="url(#stGlow)" opacity=".7"/></g>`;
    inner += A('rabbit', t, { x: 700, y: 900, s: 1.2, f: 1, variant: 'a', mood: love ? 'dreamy' : 'happy', sway: .5 });
    inner += A('rabbit', t, { x: 1230, y: 900, s: 1.15, f: -1, variant: 'b', mood: love ? 'dreamy' : 'happy', sway: .5 });
    inner += A('rabbit', t, { x: 960, y: 905, s: .6, f: 1, variant: 'b', mood: 'happy', sway: .8 });
    if (love) for (let i = 0; i < 4; i++) { const u = ((t - W('o07', 'love')) * .4 + i / 4) % 1; inner += op(Math.sin(u * Math.PI), heart(960 + Math.sin(u * 6 + i) * 80 + (i - 1.5) * 90, 620 - u * 260, 16 + i * 2)); }
    let s = world(c, [[1, P('d_burrow') + inner]]);
    const lm = pop(t, W('o07', 'little') - .1, .45), rich = pop(t, W('o07', 'rich') - .15, .45);
    if (lm > 0) s += FX.parch(420, 180, 560, 140, G(-180, 0, 1, coin(0, 0, 34)) + T(50, 14, 'very little money', 38, { fill: BROWN, max: 330 }), lm, { _raw: true });
    if (rich > 0) s += FX.parch(1400, 180, 640, 140, G(-230, 4, 1, heart(0, 0, 36)) + T(40, 14, 'rich in love & meaning', 38, { fill: BROWN, max: 420 }), rich, { _raw: true });
    return s + src2(t);
  });
  // o09: "Economists add one more insight. Needs can be met. But wants? Wants are unlimited. Satisfy one, and three more appear."
  const O9B = W('o09', 'that') - .3;
  const WANTS1 = Wq('o09', 'once', .3, 0), WANTS2 = Wq('o09', 'once', .37, 1);
  trans(S('o09'), 'fade', .7);
  cut(S('o09'), t => {
    const c = camKF(t, [[S('o09'), BCAM], [O9B, [1150, 630, 1.33]]], Ease.sine);
    const o = { pose: t > WANTS1 - .2 ? 'present' : 'gesture', look: [1, -.1], mood: t > W('o09', 'three') ? 'joy' : 'happy' };
    let s = hearth(t, c, owl(t, o), closedBook) + board(BX, 480, 1100, 820) + src2(t);
    s += kicker(BX, 130, 'ECONOMISTS ADD');
    const n = pop(t, W('o09', 'needs') - .15, .45), met = pop(t, W('o09', 'met') - .1, .45);
    s += needChip(BX - 270, 300, n, '') + op(clamp(n * 2), TF(BX - 270, 448, 'Needs', 46));
    if (met > 0) s += op(clamp(met * 2), T(BX - 270, 504, 'can be met', 38, { fill: TEAL })) + check(BX - 190, 240, 1.1, met);
    // a full bowl: a need, met
    if (met > 0) s += G(BX - 270, 640, popScale(met), `<path d="M-70 -10 H70 Q64 50 0 50 Q-64 50 -70 -10Z" fill="${PAL.woodLit}"/>${lune(0, 20, 70, 30, 0, 180, PAL.wood)}<ellipse cx="0" cy="-12" rx="66" ry="14" fill="${PAL.honeyLit}"/><circle cx="-20" cy="-18" r="9" fill="${PAL.coral}"/><circle cx="14" cy="-20" r="9" fill="${PAL.sage}"/>`);
    const w = pop(t, WANTS1 - .15, .45), un = pop(t, W('o09', 'unlimited') - .15, .45);
    s += wantChip(BX + 270, 300, w, '') + op(clamp(w * 2), TF(BX + 270, 448, 'Wants', 46));
    if (un > 0) s += op(clamp(un * 2), T(BX + 270, 504, 'are unlimited', 38, { fill: TERRA }));
    // one want satisfied (ticked, then gone)... and three more appear
    const sat = W('o09', 'satisfy') - .1, three = W('o09', 'three') - .1;
    if (un > 0) {
      const gone = ramp(t, sat + .7, .5);
      s += op(1 - gone, G(BX + 270, 650, popScale(un) * (1 - .4 * gone), star5(0, 0, 46))) + op(1 - gone, check(BX + 310, 612, .8, pop(t, sat, .4)));
      const pts = [[-110, 660], [0, 600], [110, 660]];
      pts.forEach(([dx, y], i) => { const a = pop(t, three + i * .16, .4); if (a > 0) s += G(BX + 270 + dx, y, popScale(a), star5(0, 0, 38, [PAL.gold, PAL.ochreLit, PAL.goldLit][i])); });
      const more = pop(t, three + .7, .5);
      if (more > 0) s += op(more, T(BX + 270, 760, '+3 more!', 38, { fill: TERRA }));
    }
    return s;
  });
  // "That leads us straight to next episode's big idea: scarcity."
  cut(O9B, t => {
    const c = camKF(t, [[O9B, [1140, 630, 1.32]], [S('o10'), [1118, 640, 1.38]]], Ease.sine);
    const sc = pop(t, W('o09', 'scarcity') - .15, .5), nx = pop(t, W('o09', 'next') - .2, .45);
    let s = hearth(t, c, owl(t, { pose: t > W('o09', 'big') - .2 ? 'point' : 'gesture', look: [1, -.1] }), closedBook);
    s += FX.parch(BX, 480, 900, 600, '', 1);
    if (nx > 0) s += op(clamp(nx * 2), kicker(BX, 250, 'NEXT EPISODE\u2019S BIG IDEA'));
    // an almost-empty flour barrel: only a handful left
    const bl = pop(t, W('o09', 'big') - .1, .5);
    if (bl > 0) s += G(BX, 470, popScale(bl), `<ellipse cx="0" cy="84" rx="92" ry="14" fill="${SHD}" opacity=".18"/><path d="M-80 -70 Q-96 10 -80 84 H80 Q96 10 80 -70Z" fill="${PAL.wood}"/>${lune(0, 7, 88, 80, 300, 80, PAL.woodDk)}<path d="M-88 -30 H88 M-90 40 H90" stroke="${PAL.slateDk}" stroke-width="8"/><ellipse cx="0" cy="-70" rx="80" ry="18" fill="${PAL.woodDk}"/><ellipse cx="0" cy="-66" rx="64" ry="11" fill="#3a2a24"/><ellipse cx="10" cy="-64" rx="22" ry="5" fill="${PAL.paper}"/>`);
    if (sc > 0) s += G(BX, 690, popScale(sc), TF(0, 0, 'SCARCITY', 96, { fill: TERRA, ls: 4 }));
    return s;
  });
  // o10: "Oaks, a practical habit: before replacing something, ask, 'Can it be repaired?'"
  const O10B = W('o10', 'mending') - .3;
  cut(S('o10'), t => {
    const c = camKF(t, [[S('o10'), BCAM], [O10B, [1145, 634, 1.32]]], Ease.sine);
    let s = hearth(t, c, owl(t, { pose: t > W('o10', 'ask') - .2 ? 'present' : 'gesture', look: [1, -.1] }), closedBook) + board(BX, 480, 1100, 820);
    const ok = pop(t, S('o10') - .1, .45), hb = pop(t, W('o10', 'practical') - .1, .45), rp = pop(t, W('o10', 'ask') - .1, .5), ic = pop(t, W('o10', 'repaired') - .2, .5);
    if (ok > 0) s += chip(BX - 400, 170, 52, GEO.acorn(0, 6, 1.4), ok) + op(clamp(ok * 2), T(BX - 330, 181, 'FOR OAKS', 32, { fill: TEAL, ls: 4, anchor: 'start' }));
    if (hb > 0) s += op(clamp(hb * 2), TF(BX, 300, 'A practical habit:', 50) + T(BX, 360, 'before replacing something, ask...', 36, { fill: BROWN, max: 920 }));
    if (rp > 0) s += G(BX, 560, popScale(rp), capsule(760, 150, null, 40) + TF(70, 24, 'Can it be repaired?', 60, { max: 560 }) + G(-290, 0, 1.0, ICON.mend(1)));
    if (ic > 0) s += check(BX + 340, 480, 1.1, ic);
    return s;
  });
  // "Mending, fixing, and maintaining are among the most powerful and least celebrated money skills there are.
  // Generations before us knew it well."
  function skillIcon(i) {
    if (i === 0) return ICON.mend(1);
    if (i === 1) return `<g transform="rotate(-30)"><rect x="-6" y="-10" width="12" height="70" rx="5" fill="${PAL.woodLit}"/><rect x="-34" y="-38" width="68" height="30" rx="6" fill="${PAL.slate}"/><rect x="-34" y="-38" width="68" height="10" rx="4" fill="${PAL.slateLit}"/></g>`;
    return `<path d="M-30 30 H30 L24 -14 H-24Z" fill="${PAL.tealDk}"/><path d="M-16 -14 V-26 H16 V-14" fill="${PAL.slateDk}"/><path d="M24 -4 L56 -34 L60 -28 L30 6Z" fill="${PAL.slate}"/><path d="M-30 30 H30" stroke="${PAL.tealDk}" stroke-width="6"/><circle cx="62" cy="-40" r="5" fill="${PAL.honey}"/>`;
  }
  function quilt(x, y, k, t) {
    const Q = [PAL.coral, PAL.ochreLit, PAL.sage, PAL.tealLit, PAL.roseLit, PAL.honeyLit, PAL.plumLit];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><rect x="-154" y="-94" width="316" height="196" rx="6" fill="${SHD}" opacity=".2"/>`;
    for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) s += `<rect x="${-160 + q * 64}" y="${-100 + r * 64}" width="64" height="64" fill="${Q[(r * 5 + q * 2) % 7]}"/>`;
    s += `<rect x="-160" y="-100" width="320" height="192" fill="none" stroke="${CREAM}" stroke-width="3" stroke-dasharray="9 7"/>`;
    s += `<rect x="-20" y="-30" width="50" height="40" fill="${PAL.paper2}" transform="rotate(-6)"/><path d="M-22 -32 l54 -4 M-22 14 l54 -4" stroke="${PAL.vermDk}" stroke-width="3" stroke-dasharray="5 5" transform="rotate(-6)"/>`;
    return s + `</g>`;
  }
  cut(O10B, t => {
    const c = camKF(t, [[O10B, [1145, 634, 1.32]], [S('o11'), [1130, 640, 1.34]]], Ease.sine);
    const gen = W('o10', 'generations') - .2;
    let s = hearth(t, c, owl(t, { pose: t > gen ? 'book' : 'present', look: [1, -.1], mood: 'happy' }), t > gen ? openBook(t, 800, 760, 1, 0) : closedBook) + board(BX, 480, 1100, 820);
    const names = [['Mending', 'mending'], ['Fixing', 'fixing'], ['Maintaining', 'maintaining']];
    const up = ramp(t, gen - .2, .6);
    names.forEach(([nm, w], i) => {
      const a = pop(t, W('o10', w) - .15, .45); if (a <= 0) return;
      const x = BX - 330 + i * 330, y = lerp(290, 220, up);
      s += chip(x, y, 80, G(0, 0, i === 0 ? .95 : 1, skillIcon(i)), a, { k: lerp(1, .8, up) }) + op(clamp(a * 2), TF(x, y + lerp(132, 106, up), nm, 40));
    });
    const pw = pop(t, W('o10', 'powerful') - .15, .45), lc = pop(t, W('o10', 'least') - .1, .45);
    if (pw > 0) s += op(clamp(pw * 2) * (1 - up), pill(BX, 540, 'powerful money skills', { size: 42 }) + G(BX - 300, 540, 1, coin(0, 0, 22)) + G(BX + 300, 540, 1, coin(0, 0, 22)));
    if (lc > 0) s += op(clamp(lc * 2) * (1 - up), T(BX, 640, '(and hardly anyone cheers for them!)', 34, { fill: TEAL }));
    const g = pop(t, gen, .5);
    if (g > 0) s += quilt(BX, 540, popScale(g) * 1.2, t) + op(clamp(g * 2), T(BX, 770, 'Generations before us knew it well.', 36, { fill: BROWN, max: 900 }));
    return s;
  });
  // o11: "And now, Sprouts!" ...into the desert: "A camel's hump isn't full of water. It's full of fat!"
  const O11B = W('o11', 'camel') - .25;
  cut(S('o11'), t => {
    const c = camKF(t, [[S('o11'), [1000, 600, 1.2]], [O11B, [920, 620, 1.3]]], Ease.sine);
    const sp = pop(t, S('o11') + .1, .45);
    let s = hearth(t, c, perch(1060, 980) + owl(t, { pose: 'present', mood: 'joy', look: [.2, -.2] }), closedBook);
    if (sp > 0) s += chip(1460, 360, 90, `<path d="M0 46 V0" stroke="${PAL.mossDk}" stroke-width="9"/>` + GEO.leaf(-4, -4, .9, -50, PAL.sage) + GEO.leaf(4, -12, .9, 40, PAL.moss), sp) + pill(1460, 520, 'Sprouts!', { size: 48, op: clamp(sp * 2) });
    return s;
  });
  // the desert at midday (Part D's own plate): sky bands, the sun, rolling dunes, a far oasis palm, dry tufts
  const D_BOX = { x: -300, y: -200, w: 2520, h: 1480 };
  definePlate('d_desert', D_BOX, () => {
    const { rect, fill, split } = GEO;
    const dune = (y0, amp, ph, col, shade) => {
      let d = `M-300 ${y0}`; const n = 7;
      for (let i = 0; i < n; i++) { const x0 = -300 + i * 360, xm = x0 + 180, x1 = x0 + 360; d += ` Q${xm} ${f1(y0 - amp * (1 + .4 * Math.sin(i * 1.7 + ph)))} ${x1} ${f1(y0 + amp * .2 * Math.cos(i * 2.3 + ph))}`; }
      d += ' V1280 H-300Z';
      return fill(d, col) + split(d, rect(-300, y0 + amp * .6, 2520, 1000), shade) + STYLE.pat(d, 'hstripes', 'l', .12);
    };
    let s = fill(rect(-300, -200, 2520, 1480), '#cfdedb') + fill(rect(-300, 180, 2520, 200), '#dde5dc') + fill(rect(-300, 380, 2520, 260), '#ece8d6');
    s += GEO.sun(330, 190, 64, {}) + GEO.cloud(1250, 210, .7, {}) + GEO.cloud(1020, 110, .5, {});
    s += dune(560, 60, 0, '#ecdcbe', '#e4d1ad');
    // a far oasis: a pool and two palms
    s += `<ellipse cx="1700" cy="600" rx="150" ry="16" fill="${PAL.tealLit}"/>`;
    const palm = (x, y, k, lean) => { let p = `<g transform="translate(${x} ${y}) scale(${k}) rotate(${lean})"><path d="M0 0 Q-10 -80 6 -160" stroke="${PAL.woodDk}" stroke-width="12" fill="none"/>`; for (let i = 0; i < 6; i++) { const a = -160 + i * 64; p += `<path d="M6 -160 q${f1(Math.cos(a * Math.PI / 180) * 50)} ${f1(Math.sin(a * Math.PI / 180) * 30 - 20)} ${f1(Math.cos(a * Math.PI / 180) * 90)} ${f1(Math.sin(a * Math.PI / 180) * 40 + 10)}" stroke="${i % 2 ? PAL.sage : PAL.sageDk}" stroke-width="14" fill="none" stroke-linecap="round"/>`; } return p + `</g>`; };
    s += palm(1640, 600, .55, -6) + palm(1770, 604, .45, 8);
    s += dune(700, 80, 1.3, '#e4cda4', '#d9bf92');
    s += dune(880, 70, 2.6, '#ecd6ae', '#e2c89a');
    // near ground
    s += fill(rect(-300, 960, 2520, 320), '#efdcb6') + split(rect(-300, 960, 2520, 320), rect(-300, 1040, 2520, 300), '#e7d0a4') + STYLE.pat(rect(-300, 960, 2520, 320), 'dots', 'd', .06);
    for (let i = 0; i < 9; i++) s += GEO.tuft(-100 + i * 280 + (i % 2) * 90, 1000 + (i % 3) * 40, .9, { col: PAL.ochreDk, seed: i + 3 });
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${60 + i * 310}" cy="${1060 + (i % 2) * 50}" rx="${12 + (i % 3) * 5}" ry="7" fill="${PAL.woodLit}"/>`;
    return s;
  }, 1.1);
  const CAM = { x: 820, y: 1010, s: 1.45 };
  // the camel's hump centre, from the rig at s 1: the lid dome spans x -100..92, y -416..-340
  const HUMP = [CAM.x - 4 * CAM.s, CAM.y - 360 * CAM.s];
  function desert(t, c, inner) {
    let sand = '';
    for (let i = 0; i < 6; i++) { const u = ((t * .12 + i / 6) % 1); sand += `<circle cx="${f1(-100 + u * 2200)}" cy="${f1(980 + (i % 3) * 30 - Math.sin(u * 12 + i) * 8)}" r="3" fill="${PAL.honeyLit}" opacity="${f2(.6 * Math.sin(u * Math.PI))}"/>`; }
    return world(c, [[1, P('d_desert') + sand + inner]]);
  }
  const scrX = (c, x) => 960 + (x - c[0]) * c[2], scrY = (c, y) => 540 + (y - c[1]) * c[2];
  const camel = (t, o = {}) => A('camel', t, Object.assign({ x: CAM.x, y: CAM.y, s: CAM.s, f: 1, mood: 'happy', look: [.3, 0] }, o));
  trans(O11B, 'fade', .8);
  const O11C = W('o11', 'when') - .2;
  cut(O11B, t => {
    const c = camKF(t, [[O11B, [960, 560, 1.0]], [O11C, [990, 570, 1.06]]], Ease.sine);
    const fat = W('o11', 'fat') - .15;
    let s = desert(t, c, camel(t, { nod: t > fat ? bump(t, fat, 1.2) : 0, look: t > W('o11', 'hump') - .2 && t < fat ? [-.6, -.6] : [.3, 0] }));
    const w = pop(t, W('o11', 'water') - .2, .45), x = ramp(t, W('o11', 'isn') + .3, .45), f = pop(t, fat, .45);
    if (w > 0) s += chip(1480, 330, 78, `<path d="M0 -40 C18 -12 30 4 30 18 A30 30 0 0 1 -30 18 C-30 4 -18 -12 0 -40Z" fill="${PAL.tealLit}"/><path d="M-12 14 A12 12 0 0 0 0 26" stroke="${CREAM}" stroke-width="5" fill="none"/>`, w) + op(clamp(w * 2), T(1480, 460, 'water?', 38, { fill: BROWN })) + softX(1480, 330, 52, x);
    if (f > 0) s += chip(1740, 330, 78, `<ellipse cx="0" cy="8" rx="38" ry="26" fill="${PAL.honeyLit}"/>${lune(0, 8, 38, 26, 330, 150, PAL.honey)}<ellipse cx="-10" cy="0" rx="12" ry="6" fill="${CREAM}" opacity=".8"/>`, f) + op(clamp(f * 2), T(1740, 460, 'FAT!', 44, { fill: SAGE, font: 'Fraunces' })) + check(1800, 276, .9, f);
    if (f > 0) s += G(scrX(c, HUMP[0]), scrY(c, HUMP[1]), c[2], `<circle r="150" fill="url(#stGlow)" opacity="${f2(.55 * f)}"/>`);
    return s;
  });
  // "When food is scarce, the camel's body uses that fat for energy. A built-in lunchbox for the desert!"
  cut(O11C, t => {
    const c = camKF(t, [[O11C, [900, 560, 1.25]], [S('o12'), [880, 540, 1.32]]], Ease.sine);
    const en = W('o11', 'energy') - .3, lb = W('o11', 'lunchbox') - .2;
    let inner = camel(t, { look: t > lb ? [.2, 0] : t > en ? [-.5, -.5] : [.3, 0], nod: bump(t, lb + .2, 1.2) });
    // energy: warm sparks run from the hump down the legs
    const ea = pin(t, en, lb + .4, .3);
    if (ea > 0) for (let i = 0; i < 8; i++) { const u = ((t - en) * .8 + i / 8) % 1, leg = i % 2 ? 120 : -200; inner += op(ea * Math.sin(u * Math.PI), star5(lerp(HUMP[0], CAM.x + leg * CAM.s * .5, u), lerp(HUMP[1], CAM.y - 60, u), 11, PAL.honeyLit)); }
    let s = desert(t, c, inner);
    const fd = pop(t, W('o11', 'food') - .15, .45), sc = ramp(t, W('o11', 'scarce') - .1, .5);
    if (fd > 0) s += chip(640, 180, 72, `<path d="M-40 -4 H40 Q36 32 0 32 Q-36 32 -40 -4Z" fill="${PAL.woodLit}"/><ellipse cx="0" cy="-5" rx="38" ry="9" fill="${PAL.wood}"/>` + op(1 - sc, `<ellipse cx="0" cy="-8" rx="32" ry="8" fill="${PAL.honeyLit}"/>`), fd) + op(clamp(fd * 2), T(640, 300, sc > .5 ? 'food is scarce' : 'food', 36, { fill: BROWN }));
    const e = pop(t, en, .45);
    if (e > 0) s += op(clamp(e * 2) * (1 - ramp(t, lb - .3, .4)), pill(380, 520, 'fat \u2192 energy', { size: 44 }));
    const l = pop(t, lb, .5);
    if (l > 0) s += pill(400, 520, 'a built-in lunchbox!', { size: 48, k: popScale(l) });
    return s;
  });
  // o12: the camel unzips its hump like a lunchbox, peeks inside, and nods, satisfied
  cut(S('o12'), t => {
    const c = camKF(t, [[S('o12'), [860, 560, 1.32]], [S('k00'), [850, 555, 1.36]]], Ease.sine);
    const z = S('o12') + .5, pk = S('o12') + 1.4, ting = S('o12') + 2.4;
    const zip = t < z - .25 ? 0 : t < z + .3 ? .6 * prog(t, z - .25, z + .3, Ease.io) : .6 + .4 * prog(t, z + .3, z + .8, Ease.out);
    const peek = prog(t, pk - .3, pk + .2, Ease.io);
    const content = t > ting - .15;
    let inner = camel(t, { zip, peek, nod: content ? .6 + .4 * Math.sin((t - ting) * 5) * (1 - ramp(t, ting + 1, .5)) : 0, mood: content ? 'content' : 'happy', look: peek > .5 ? [-.4, .6] : [.3, 0] });
    if (content) inner += op(1 - ramp(t, ting + .9, .5), FX.sparkles(t, HUMP[0], HUMP[1] - 40, 80, 6, 23));
    return desert(t, c, inner);
  });
})();
