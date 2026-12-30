// Five YouTube thumbnails for Episode 1, drawn with the show's own rigs and props.
// thumbs.cjs loads this into the engine page (after boot) and screenshots each at 1920×1080.
// Rules (bible/05 §1): one face with one clear emotion, one striking object, ≤ 3 words,
// a saturated background, a small series badge, and only things that really happen in the episode.
'use strict';
const THUMBS = [];

const TB = {
  // saturated radial background with soft sun rays and a few light bokeh dots
  bg(id, inner, outer, cx, cy, o = {}) {
    let s = `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${o.r || 1250}"><stop offset="0" stop-color="${inner}"/><stop offset="1" stop-color="${outer}"/></radialGradient></defs>`;
    s += `<rect x="-20" y="-20" width="1960" height="1120" fill="url(#${id})"/>`;
    const n = o.rays || 20;
    for (let i = 0; i < n; i += 2) {
      const a0 = i / n * Math.PI * 2 + (o.rot || 0), a1 = (i + 1) / n * Math.PI * 2 + (o.rot || 0);
      s += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a0) * 2600)} ${f1(cy + Math.sin(a0) * 2600)} L${f1(cx + Math.cos(a1) * 2600)} ${f1(cy + Math.sin(a1) * 2600)}Z" fill="${o.rayCol || '#fff'}" opacity="${o.rayOp || .09}"/>`;
    }
    const r = R(o.seed || 7);
    for (let i = 0; i < (o.bokeh === undefined ? 14 : o.bokeh); i++) s += `<circle cx="${f1(r() * 1920)}" cy="${f1(r() * 1080)}" r="${f1(14 + r() * 46)}" fill="#fff" opacity="${f2(.05 + r() * .09)}"/>`;
    return s;
  },
  vignette: () => `<rect x="-20" y="-20" width="1960" height="1120" fill="url(#gVig)"/>`,
  // sticker-style headline: white outer rim, dark outline, drop shadow
  word(x, y, str, o = {}) {
    const size = o.size || 180, fam = o.font || 'Fraunces', wt = o.weight || 900;
    const sz = o.max ? fitSize(str, o.max, size, fam, wt, o.ls) : size;
    const ls = o.ls === undefined ? Math.round(sz * .03) : o.ls;
    const a = `x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor || 'middle'}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}"${ls ? ` letter-spacing="${ls}"` : ''}`;
    const e = esc(str);
    let s = `<g${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ''}>`;
    s += `<text ${a} fill="#1c0f08" stroke="#1c0f08" stroke-width="${f1(sz * .30)}" stroke-linejoin="round" transform="translate(0 ${f1(sz * .07)})" opacity=".6">${e}</text>`;
    s += `<text ${a} fill="#fff" stroke="#fff" stroke-width="${f1(sz * .28)}" stroke-linejoin="round">${e}</text>`;
    s += `<text ${a} fill="${o.fill || '#ffe14d'}" stroke="#2a1608" stroke-width="${f1(sz * .16)}" stroke-linejoin="round" paint-order="stroke">${e}</text>`;
    return s + `</g>`;
  },
  // oak leaf (points up, about 100 units tall)
  leaf: (x, y, s = 1, rot = 0, col = '#5fa83e') => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${s})"><path d="M0 50 C-4 32 -20 34 -26 22 C-18 17 -16 10 -24 2 C-16 -2 -14 -9 -20 -18 C-10 -18 -8 -27 -12 -36 C-4 -34 -2 -44 0 -50 C2 -44 4 -34 12 -36 C8 -27 10 -18 20 -18 C14 -9 16 -2 24 2 C16 10 18 17 26 22 C20 34 4 32 0 50Z" fill="${col}" stroke="#2a1608" stroke-width="5"/><path d="M0 48 V-40 M0 10 L-14 0 M0 -12 L12 -20" stroke="#2a1608" stroke-width="3.5" fill="none" opacity=".55"/></g>`,
  // series badge, top-left: oak leaf + LITTLE OAK + EP 1
  badge(ep = 1, x = 34, y = 30) {
    const w1 = textW('LITTLE OAK', 40, 'Fraunces', 900, 2) + 120, pw = textW('EP ' + ep, 36, 'Nunito', 1000, 1) + 36;
    let s = `<g transform="translate(${x} ${y})">`;
    s += `<rect x="4" y="8" width="${f1(w1 + pw + 18)}" height="78" rx="39" fill="#1c0f08" opacity=".45"/>`;
    s += `<rect x="0" y="0" width="${f1(w1 + pw + 18)}" height="78" rx="39" fill="#fff7e2" stroke="#2a1608" stroke-width="5"/>`;
    s += TB.leaf(48, 39, .62, -18);
    s += `<text x="88" y="53" font-family="Fraunces" font-weight="900" font-size="40" letter-spacing="2" fill="#2f6b3e">LITTLE OAK</text>`;
    s += `<rect x="${f1(w1)}" y="12" width="${f1(pw)}" height="54" rx="27" fill="#f2c23a" stroke="#2a1608" stroke-width="4"/>`;
    s += `<text x="${f1(w1 + pw / 2)}" y="52" text-anchor="middle" font-family="Nunito" font-weight="1000" font-size="36" letter-spacing="1" fill="#2a1608">EP ${ep}</text>`;
    return s + `</g>`;
  },
  // a four-point sparkle
  spark: (x, y, r, col = '#fff6c0', op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${-r} L${f1(r * .22)} ${f1(-r * .22)} L${r} 0 L${f1(r * .22)} ${f1(r * .22)} L0 ${r} L${f1(-r * .22)} ${f1(r * .22)} L${-r} 0 L${f1(-r * .22)} ${f1(-r * .22)}Z" fill="${col}" opacity="${op}"/>`,
  // big shiny coin with an outline, for when the rig's own coin is too small
  bigCoin(x, y, r, glow = 1) {
    let s = glow ? `<circle cx="${x}" cy="${y}" r="${f1(r * 2.6 * glow)}" fill="url(#gGlow)"/>` : '';
    s += `<circle cx="${x}" cy="${y + r * .06}" r="${r}" fill="#8a5a0a"/>`;
    s += coin(x, y, r, {});
    s += TB.spark(x - r * .42, y - r * .42, r * .3);
    return s;
  },
};

// 1 ── "MINE...?"  (the mystery: Sammy shouts MINE, Grandpa's eyebrow says "is it?")
THUMBS.push({
  name: 'thumb-1-mine', title: 'MINE...?',
  note: 'Cold open (0:00–0:10) + Grandpa\'s question (Act One). Teal on Sammy\'s warm brown.',
  draw() {
    let s = TB.bg('bg1', '#49d3c8', '#0a4f5c', 1330, 560, { rays: 22, rayOp: .1, seed: 3 });
    // Grandpa Moss peeking in from the lower left, one brow up, not smiling
    s += CH.grandpa({ x: -440, y: 1300, s: 2.55, t: .4, look: [1, -.35], browLift: 7, smile: false, lid: .3 });
    // Sammy close-up, beak wide open, holding up the coin
    // Sammy close-up, beak wide open, holding the coin out in front of his chest
    const SX = 1240, SY = 1090, SS = 6.3;
    s += CH.sammy({ x: SX, y: SY, s: SS, t: .3, pose: 'hold', lift: .8, coin: false, mood: 'excited', talk: 1, gasp: true, sparkle: true, look: [-.25, .1], blush: .6, wind: .2 });
    s += TB.bigCoin(SX + 64 * SS, SY - 50 * SS, 29 * SS, 1.2);
    s += TB.spark(1860, 520, 34) + TB.spark(1880, 980, 24) + TB.spark(1420, 1000, 20);
    s += TB.vignette();
    s += TB.word(500, 330, 'MINE...?', { size: 230, rot: -5 });
    s += TB.badge(1);
    return s;
  },
});

// 2 ── "WAIT... WHAT?!"  (the shock: the coin wears a BELONGS TO GOD tag)
THUMBS.push({
  name: 'thumb-2-wait-what', title: 'WAIT... WHAT?!',
  note: 'The Seed Lab (≈5:05): the "Belongs to God" tag lands on Sammy\'s coin. Golden orange.',
  draw() {
    let s = TB.bg('bg2', '#ffe07a', '#d4561a', 640, 620, { rays: 24, rayOp: .13, seed: 11 });
    s += TB.bigCoin(620, 640, 290, 1.05);
    // the tag on its string, hanging from the coin's rim
    s += godTag(745, 950, 3.2, -6, { string: true });
    s += CH.sammy({ x: 1590, y: 1300, s: 6.6, f: -1, t: .2, pose: 'stand', wingA: 6, coin: false, mood: 'wonder', gasp: true, sparkle: true, look: [.75, .15], wind: .2 });
    s += TB.vignette();
    s += TB.word(960, 215, 'WAIT... WHAT?!', { size: 168, max: 1500, rot: -3, fill: '#fff4c2' });
    s += TB.badge(1);
    return s;
  },
});

// 3 ── "PAINTED STICKS?!"  (the villain's trick, exposed: the Sparkle Swing snaps)
THUMBS.push({
  name: 'thumb-3-painted-sticks', title: 'PAINTED STICKS?!',
  note: 'Act Two (≈8:20): Glam\'s Sparkle Swing snaps; it was painted twigs. Felix panics. Magenta.',
  draw() {
    let s = TB.bg('bg3', '#e36bd8', '#3f1066', 1380, 640, { rays: 18, rayOp: .1, seed: 5 });
    // the snapped swing seat: two halves of plain grey twig, painted pink on the outside
    const stick = (x, y, rot, len) => {
      let g = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
      g += `<path d="M0 -30 H${len} l22 12 l-16 10 l24 10 l-20 10 l10 14 H0Z" fill="#a39d90" stroke="#2a1608" stroke-width="9"/>`;
      g += `<rect x="0" y="-30" width="${len - 20}" height="60" rx="14" fill="#ff8ac0" stroke="#2a1608" stroke-width="9"/>`;
      g += `<path d="M${len * .34} -30 q22 18 4 60 h54 q-20 -30 8 -60z" fill="#a39d90" stroke="#2a1608" stroke-width="5"/>`;
      g += `<path d="M${len * .66} -30 q14 12 2 26 h30 q-10 -14 6 -26z" fill="#a39d90"/>`;
      g += `<path d="M14 -14 H${len * .26}" stroke="#ffd3e8" stroke-width="9"/>`;
      return g + `</g>`;
    };
    // the ropes it hung from, swinging loose
    s += `<path d="M1260 -20 Q1250 300 1215 610 M1640 -20 Q1660 300 1690 600" fill="none" stroke="#2a1608" stroke-width="16"/><path d="M1260 -20 Q1250 300 1215 610 M1640 -20 Q1660 300 1690 600" fill="none" stroke="#f2c23a" stroke-width="9"/>`;
    s += `<g transform="translate(1440 720) scale(1.35) translate(-1440 -720)">` + stick(1160, 700, 24, 270) + `<g transform="translate(3420 0) scale(-1 1)">${stick(1700, 690, 30, 260)}</g></g>`;
    // glitter falling off
    const r = R(9);
    for (let i = 0; i < 30; i++) { const x = 1100 + r() * 700, y = 560 + r() * 500; s += TB.spark(x, y, 12 + r() * 18, ['#fff6c0', '#ff8ac0', '#bfe6ff'][i % 3], .95); }
    s += CH.felix({ x: 500, y: 1480, s: 5.1, t: .2, pose: 'shrug', mood: 'panic', look: [.6, -.2] });
    // sweat drops
    s += `<path d="M960 180 q18 32 0 50 q-18 -18 0 -50z" fill="#bfe6ff" stroke="#2a1608" stroke-width="5"/><path d="M1010 250 q13 24 0 38 q-13 -14 0 -38z" fill="#bfe6ff" stroke="#2a1608" stroke-width="4"/>`;
    s += TB.vignette();
    s += TB.word(1450, 230, 'PAINTED', { size: 160, rot: -4, fill: '#ffd3ec' });
    s += TB.word(1450, 430, 'STICKS?!', { size: 190, rot: -4 });
    s += TB.badge(1);
    return s;
  },
});

// 4 ── "OWNER or STEWARD?"  (the choice, straight from the Seed Lab chalkboard)
THUMBS.push({
  name: 'thumb-4-owner-steward', title: 'OWNER or STEWARD?',
  note: 'The Seed Lab chalkboard (≈4:30): OWNER (crown) vs STEWARD (gloves). Sammy thinks. Blue.',
  draw() {
    let s = TB.bg('bg4', '#6cc0ff', '#123a86', 960, 520, { rays: 20, rayOp: .1, seed: 2 });
    const plaque = (x, y, icon, word, col) => {
      let g = `<circle cx="${x}" cy="${y}" r="230" fill="url(#gGlow)" opacity=".9"/>`;
      g += `<g transform="translate(${x} ${y}) scale(4)">${icon}</g>`;
      return g + TB.word(x, y + 290, word, { size: 124, max: 600, fill: col });
    };
    s += plaque(355, 330, ICON.crown(1), 'OWNER', '#ffe14d');
    s += plaque(1560, 330, ICON.gloves(1), 'STEWARD?', '#c9f0ff');
    s += CH.sammy({ x: 900, y: 1470, s: 6, t: .5, pose: 'stand', mood: 'think', look: [.1, -.8], wind: .2, coin: false, tilt: -6 });
    s += TB.word(960, 600, 'or', { size: 92, fill: '#fff' });
    s += TB.word(1150, 560, '?', { size: 200, rot: 12, fill: '#fff' });
    s += TB.vignette();
    s += TB.badge(1);
    return s;
  },
});

// 5 ── "WHOSE WORLD?"  (wonder: the Ring Window opens on the first garden)
THUMBS.push({
  name: 'thumb-5-whose-world', title: 'WHOSE WORLD?',
  note: 'The Ring Window (≈5:20): the knothole glows and opens on Eden, the first garden. Warm bark + green.',
  draw() {
    const cx = 1230, cy = 520, rx = 330, ry = 405;
    let s = `<g transform="translate(${cx} ${cy}) scale(1.62) translate(-1040 -520)">${P('bark')}</g>`;
    s += `<rect x="-20" y="-20" width="1960" height="1120" fill="#2a1608" opacity=".25"/>`;
    // glow and rays around the window
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 260}" ry="${ry + 260}" fill="url(#gHalo)" opacity=".85"/>`;
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + .1; s += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a - .05) * 1500)} ${f1(cy + Math.sin(a - .05) * 1500)} L${f1(cx + Math.cos(a + .05) * 1500)} ${f1(cy + Math.sin(a + .05) * 1500)}Z" fill="#ffe7a0" opacity=".16"/>`; }
    const cid = 'thClip5';
    s += `<defs><clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>`;
    s += `<g clip-path="url(#${cid})"><g transform="translate(${cx} ${cy}) scale(.86) translate(-960 -560)">${P('eden')}</g></g>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#ffd86b" stroke-width="16"/><ellipse cx="${cx}" cy="${cy}" rx="${rx + 14}" ry="${ry + 14}" fill="none" stroke="#2a1608" stroke-width="8"/>`;
    s += CH.sammy({ x: 470, y: 1250, s: 5.6, t: .4, pose: 'stand', mood: 'wonder', gasp: true, sparkle: true, look: [.8, -.45], wind: .25, wingA: -40 });
    s += TB.spark(860, 260, 36) + TB.spark(1660, 160, 28) + TB.spark(1700, 860, 30);
    s += TB.vignette();
    s += TB.word(560, 300, 'WHOSE', { size: 150, rot: -4, fill: '#fff4c2' });
    s += TB.word(560, 470, 'WORLD?', { size: 170, rot: -4 });
    s += TB.badge(1);
    return s;
  },
});
