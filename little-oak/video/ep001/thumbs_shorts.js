// Vertical covers (1080×1920) for the five Episode 1 Shorts (ep001/shorts.json), drawn with the kit in thumbs.js.
// thumbs.cjs --shorts loads thumbs.js first (TB, tbTag, tbStick...), then this file, on a 1080×1920 stage.
//
// Every cover shows only what really happens in its Short. Shorts-player safe zone: the face, the object and the
// words stay inside x 40–900 (the right ~14% holds the like/comment buttons) and y 160–1370 (the top ~8% holds
// the player controls, the bottom ~28% the title and channel). The background still runs full-bleed.
// ≤ 3 words on ≤ 2 lines; the only small text is the series badge (and the Virtue Valley mark beside it).
'use strict';
const SHORT_COVERS = [];
const SC = { x0: 40, x1: 900, y0: 160, y1: 1370, cx: 470 };   // safe zone (and its centre line for headlines)
SC.corners = (ep = 1) => TB.badge(ep, SC.x0, SC.y0 + 14, .82) + TB.vv(SC.x1, SC.y0 + 22, 250);

// a music note (eighth or beamed pair), outlined
function scNote(x, y, k, rot, col = '#ffe066', two = false) {
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})">`;
  const head = (hx, hy) => `<ellipse cx="${hx}" cy="${hy}" rx="15" ry="11" transform="rotate(-20 ${hx} ${hy})" fill="${col}" stroke="#2a1608" stroke-width="5"/>`;
  if (two) g += `<path d="M12 0 V-62 L56 -74 V-12" fill="none" stroke="#2a1608" stroke-width="7"/><path d="M12 -62 L56 -74 L56 -60 L12 -48Z" fill="#2a1608"/>` + head(0, 0) + head(44, -12);
  else g += `<path d="M12 -2 V-64 q22 8 24 30" fill="none" stroke="#2a1608" stroke-width="7"/>` + head(0, 0);
  return g + `</g>`;
}

// 1 ── short-1-mine: "WOW! SHINY!"  (Sammy and his one coin meet Felix's Sparkle Swing)
SHORT_COVERS.push({
  name: 'short-1-mine', title: 'WOW! SHINY!',
  note: 'Short 1 (cold open): Felix shows off the Sparkle Swing, Sammy gasps "Wow! Shiny!" and holds up his one coin ("I HAVE one coin! Look!"). Violet + gold.',
  draw() {
    let s = TB.bg('c1', '#d89bff', '#1a0438', 640, 900, { mid: '#7a2fd0', rays: 22, rayOp: .09, seed: 13, bokeh: 0, r: 1500 });
    // Felix's cart behind, out of focus (its own swing left off: the sharp one below is the star)
    s += TB.blur(12, cart({ x: 600, y: 2050, s: 2.5, t: .4, noSwing: true, noPlacard: true }), { op: .5 });
    s += TB.bokeh(14, 24, [0, 150, 1080, 1500], { rMin: 12, rMax: 46, opMin: .12, opMax: .35, blur: 4, cols: ['#ffe066', '#ff8ac0', '#7fe0ff'] });
    // the Sparkle Swing, glowing, just behind Sammy
    s += TB.light(700, 950, 520, '#ffe9a0', .75);
    s += TB.blur(1.6, TB.pop(`<g transform="translate(700 1290)"><path d="M-120 0 L-88 -140 L88 -140 L120 0Z" fill="url(#gGold)" stroke="#2a1608" stroke-width="9"/><path d="M-100 -40 H100" stroke="#c88a12" stroke-width="8"/>${sparkleSwing(0, -140, 2.4, 1.3)}</g>`, { rims: [{ col: '#fffbe0', op: .6, d: 10, blur: 4, light: [-1, -1] }], shadow: { dx: 14, dy: 20, blur: 16, op: .45 } }));
    s += TB.spark(900, 760, 34) + TB.spark(840, 1180, 22) + TB.spark(560, 700, 20);
    // Sammy, starry-eyed, holding up his one coin
    const SX = 190, SY = 1550, SS = 6.3;
    s += TB.light(SX + 260, SY - 900, 560, '#ffd86b', .4);
    s += TB.pop(CH.sammy({ x: SX, y: SY, s: SS, t: .3, pose: 'hold', lift: .94, coin: false, mood: 'excited', gasp: true, sparkle: true, look: [.75, -.45], blush: .6, wind: .2 }),
      { rims: [{ col: '#ffe8a0', op: .9, d: 40, blur: 12, light: [1, -.4], inset: 20 }, { col: '#e6c4ff', op: .45, d: 20, blur: 7, light: [-1, -.6], inset: 20 }], shade: { col: '#2a0a50', op: .4, d: 170, blur: 55, light: [1, -.4] }, shadow: { dx: -20, dy: 30, blur: 30, op: .5 } });
    // the coin at the holding wing tip (pose 'hold', lift .94: 16.5° from the shoulder, 74 units out)
    const th = lerp(150, 8, .94) * Math.PI / 180, cx = SX + (-2 + Math.cos(th) * 74) * SS, cy = SY + (-68 + Math.sin(th) * 74) * SS;
    s += TB.pop(TB.bigCoin(cx, cy, 15 * SS * 1.15, 1.1), { rim: false, shadow: { dx: -8, dy: 16, blur: 12, op: .4 } }) + TB.spark(cx + 120, cy - 100, 40) + TB.spark(cx - 130, cy - 40, 24);
    s += TB.blur(9, tuft(80, 1900, 6, '#3f7a2a') + tuft(980, 1930, 7, '#4f8a30'), { op: .9 });
    s += TB.bokeh(23, 8, [0, 1450, 1080, 1920], { rMin: 22, rMax: 60, blur: 9, opMin: .35, opMax: .75, cols: ['#ffe066', '#ff8ac0'] });
    s += TB.grade(700, 900, { warmOp: .35, coolOp: .55, cool: '#10022a', vig: .5 });
    s += TB.word(SC.cx, 420, 'WOW!', { size: 220, max: 640, rot: -4, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += TB.word(SC.cx, 630, 'SHINY!', { size: 240, max: 840, rot: -4 });
    s += SC.corners(1);
    return s;
  },
});

// 2 ── short-2-whose-coin: "WHOSE COIN?"  (Grandpa's one question)
SHORT_COVERS.push({
  name: 'short-2-whose-coin', title: 'WHOSE COIN?',
  note: 'Short 2: Grandpa Moss asks his one question, "Whose coin is that?" Coral on Grandpa\'s green.',
  draw() {
    let s = TB.bg('c2', '#ffc09a', '#6e0c22', 700, 760, { mid: '#ec5a3e', rays: 20, rayOp: .09, seed: 17, bokeh: 0, r: 1500 });
    s += TB.blur(11, `<g transform="translate(-900 380) scale(1.15)">${P('sq_back')}${P('sq_mid')}</g>`, { op: .3 });
    s += TB.bokeh(5, 20, [0, 150, 1080, 1500], { rMin: 18, rMax: 60, opMin: .08, opMax: .2, blur: 4, cols: ['#ffffff', '#ffe0c0'] });
    // Sammy's coin, glowing, the subject of the question
    const cx = 735, cy = 835, cr = 138;
    s += TB.light(cx, cy, 520, '#ffe08a', .75);
    s += TB.pop(TB.bigCoin(cx, cy, cr, 1.0), { rims: [{ col: '#fffbe0', op: .6, d: 16, blur: 6, light: [-1, -1], inset: 8 }], shadow: { dx: 10, dy: 24, blur: 20, op: .45 } });
    s += TB.spark(cx + 190, cy - 150, 42) + TB.spark(cx - 200, cy + 120, 26) + TB.spark(cx + 150, cy + 200, 20);
    // Grandpa Moss, close up, one brow raised, looking at the coin
    const GS = 4.3, hx = 360, hy = 1250;
    s += TB.pop(CH.grandpa({ x: hx - 325 * GS, y: hy + 204 * GS, s: GS, t: .3, look: [.9, -.85], browLift: 12, lid: .04, smile: true }),
      { rims: [{ col: '#fff0c0', op: .85, d: 40, blur: 12, light: [1, -.6], inset: 16 }], shade: { col: '#3a0a10', op: .4, d: 170, blur: 55, light: [1, -.6] }, shadow: { dx: -16, dy: 28, blur: 28, op: .5 } });
    s += TB.blur(9, tuft(960, 1900, 7, '#3f7a2a') + tuft(560, 1960, 6, '#4f8a30'), { op: .85 });
    s += TB.grade(cx, cy, { warmOp: .4, coolOp: .55, cool: '#2a0410', vig: .5 });
    s += TB.word(SC.cx, 410, 'WHOSE', { size: 230, max: 760, rot: -4, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += TB.word(SC.cx, 630, 'COIN?', { size: 250, max: 780, rot: -4 });
    s += SC.corners(1);
    return s;
  },
});

// 3 ── short-3-library-book: "WHOSE BOOK?"  (Hazel hugs her library book away from Benny's muddy whistle)
SHORT_COVERS.push({
  name: 'short-3-library-book', title: 'WHOSE BOOK?',
  note: 'Short 3: Benny\'s whistle lands in the mud; Hazel clutches her library book: "BENNY! That is a LIBRARY book!" Blue on Hazel\'s orange.',
  draw() {
    let s = TB.bg('c3', '#a8e2ff', '#08205e', 560, 780, { mid: '#2a82e2', rays: 20, rayOp: .1, seed: 19, bokeh: 0, r: 1500 });
    s += TB.blur(11, `<g transform="translate(-260 300) scale(1.2)">${P('lab_back')}</g>`, { op: .25 });
    s += TB.bokeh(9, 20, [0, 150, 1080, 1500], { rMin: 18, rMax: 60, opMin: .08, opMax: .2, blur: 4, cols: ['#ffffff'] });
    // Hazel, gasping, hugging the library book
    const HS = 5.5, X = 420, Y = 1880;
    s += TB.light(X + 120, Y - 960, 620, '#fff0c8', .5);
    s += TB.pop(CH.hazel({ x: X, y: Y, s: HS, t: .3, pose: 'hug', mood: 'gasp', look: [.55, .1] }),
      { rims: [{ col: '#ffeab0', op: .7, d: 44, blur: 15, light: [1, -.5], inset: 18 }, { col: '#c8ecff', op: .4, d: 24, blur: 10, light: [-1, -.4], inset: 18 }], shade: { col: '#0a2460', op: .4, d: 170, blur: 55, light: [1, -.5] }, shadow: { dx: -18, dy: 30, blur: 30, op: .5 } });
    // Benny's whistle, splatted in the mud, out of focus in front
    let mud = `<ellipse cx="0" cy="40" rx="260" ry="60" fill="#5a3a20"/><ellipse cx="0" cy="28" rx="210" ry="40" fill="#7a5434"/><g transform="translate(10 0) rotate(70)">${ICON.whistle(2.3)}</g>`;
    [[-200, -80, 18], [-120, -150, 12], [150, -120, 16], [230, -40, 11], [60, -190, 10]].forEach(([dx, dy, r]) => mud += `<circle cx="${dx}" cy="${dy}" r="${r}" fill="#5a3a20"/>`);
    s += TB.blur(7, `<g transform="translate(860 1640) rotate(-8)">${mud}</g>`);
    s += TB.grade(700, 700, { warmOp: .35, coolOp: .55, cool: '#04123a', vig: .5 });
    s += TB.word(SC.cx, 390, 'WHOSE', { size: 220, max: 740, rot: -4, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += TB.word(SC.cx, 600, 'BOOK?', { size: 250, max: 780, rot: -4 });
    s += SC.corners(1);
    return s;
  },
});

// 4 ── short-4-painted-sticks: "NO, THANK YOU!"  (Sammy turns Felix down, coin held tight)
SHORT_COVERS.push({
  name: 'short-4-painted-sticks', title: 'NO, THANK YOU!',
  note: 'Short 4: Sammy thinks like a faithful steward and tells Felix "Mr. Fox... no, thank you." (his coin, tagged BELONGS TO GOD, held close). Teal.',
  draw() {
    let s = TB.bg('c4', '#8ff6e2', '#033246', 600, 820, { mid: '#139aa2', rays: 22, rayOp: .09, seed: 23, bokeh: 0, r: 1500 });
    s += TB.blur(12, cart({ x: 820, y: 1760, s: 2.1, t: .6 }), { op: .42 });
    s += TB.bokeh(6, 20, [0, 150, 1080, 1500], { rMin: 18, rMax: 60, opMin: .08, opMax: .2, blur: 4, cols: ['#ffffff', '#ffe9a0'] });
    // Sammy, calm and determined, the coin (with its BELONGS TO GOD tag) held close
    const SX = 760, SY = 1650, SS = 6.4;
    s += TB.light(SX - 200, SY - 900, 640, '#fff0c0', .45);
    s += TB.pop(CH.sammy({ x: SX, y: SY, s: SS, f: -1, t: .3, pose: 'hold', lift: .95, coin: false, mood: 'determined', look: [-.05, -.1], blush: .3, wind: .2, tilt: -5 }),
      { rims: [{ col: '#ffe9b0', op: .9, d: 42, blur: 12, light: [-1, -.5], inset: 22 }, { col: '#c4fff4', op: .45, d: 22, blur: 7, light: [1, -.6], inset: 22 }], shade: { col: '#06303e', op: .4, d: 180, blur: 60, light: [-1, -.5] }, shadow: { dx: 20, dy: 30, blur: 30, op: .5 } });
    const th = lerp(150, 8, .95) * Math.PI / 180, cx = SX - (-2 + Math.cos(th) * 74) * SS, cy = SY + (-68 + Math.sin(th) * 74) * SS;
    s += TB.pop(TB.bigCoin(cx, cy, 15 * SS * 1.2, .9) + tbTag(cx - 40, cy + 60, cx - 150, cy + 150, 2.6, 18), { rim: false, shadow: { dx: 10, dy: 18, blur: 14, op: .45 } });
    s += TB.blur(9, tuft(90, 1900, 7, '#3f7a2a') + tuft(1000, 1950, 6, '#4f8a30'), { op: .85 });
    s += TB.grade(700, 800, { warmOp: .35, coolOp: .55, cool: '#021a24', vig: .5 });
    s += TB.word(SC.cx, 470, 'NO,', { size: 290, max: 600, rot: -4 });
    s += TB.word(SC.cx, 675, 'THANK YOU!', { size: 190, max: 850, rot: -4, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += SC.corners(1);
    return s;
  },
});

// 5 ── short-5-psalm-24: "SING IT!"  (Benny sings the memory verse; the Psalm 24:1 medallion)
SHORT_COVERS.push({
  name: 'short-5-psalm-24', title: 'SING IT!',
  note: 'Short 5: the memory-verse song, "The earth is the LORD\'s" (Psalm 24:1); Benny sings along and the Psalm 24:1 memory-verse badge closes it. Magenta on Benny\'s green.',
  draw() {
    let s = TB.bg('c5', '#ffb0e8', '#3e0650', 600, 800, { mid: '#d23aa8', rays: 22, rayOp: .1, seed: 29, bokeh: 0, r: 1500 });
    s += TB.blur(10, `<g transform="translate(-700 640) scale(1.2)">${P('meadow')}</g>`, { op: .35 });
    s += TB.bokeh(7, 22, [0, 150, 1080, 1500], { rMin: 18, rMax: 60, opMin: .08, opMax: .2, blur: 4, cols: ['#ffffff', '#ffe9a0'] });
    // the memory-verse badge, glowing
    s += TB.light(700, 700, 480, '#fff3c0', .6);
    s += TB.pop(`<g transform="translate(700 690) scale(.8) rotate(8)">${FX.badge(0, 0, 'MEMORY VERSE', 'Psalm 24:1', 1, .3)}</g>`, { rim: false, shadow: { dx: 10, dy: 24, blur: 20, op: .45 } });
    // Benny, singing his heart out
    const BS = 5.4, X = 330, Y = 2140;
    s += TB.pop(CH.benny({ x: X, y: Y, s: BS, t: .3, pose: 'excited', mood: 'joy', talk: 1 }),
      { rims: [{ col: '#fff2b8', op: .85, d: 40, blur: 12, light: [1, -.5], inset: 18 }, { col: '#ffd0f4', op: .5, d: 22, blur: 8, light: [-1, -.4], inset: 18 }], shade: { col: '#3a0640', op: .35, d: 170, blur: 55, light: [1, -.5] }, shadow: { dx: -18, dy: 30, blur: 30, op: .5 } });
    s += TB.pop(scNote(760, 1250, 2.4, 12, '#ffe066', true) + scNote(110, 900, 2.0, -14, '#7fe0ff'), { rim: false, shadow: { dx: 8, dy: 14, blur: 10, op: .45 } });
    s += TB.blur(8, scNote(940, 1560, 3.2, 16, '#ffe066') + scNote(80, 1500, 2.8, -10, '#ffffff', true), { op: .9 });
    s += TB.grade(700, 800, { warmOp: .35, coolOp: .5, cool: '#200028', vig: .5 });
    s += TB.word(300, 420, 'SING', { size: 250, max: 520, rot: -5, top: '#fffbe0', fill: '#fff3b0', bot: '#ffd45a' });
    s += TB.word(280, 650, 'IT!', { size: 270, max: 420, rot: -5 });
    s += SC.corners(1);
    return s;
  },
});
