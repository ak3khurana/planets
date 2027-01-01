// EP004 shot list, part C: THE SEED LAB (the Great Basket Sort: need, want, priority, the house of needs, one coin)
// and THE RING WINDOW (Bread from Heaven: manna in the wilderness, clothes that never wore out, 1 Timothy 6:8).
// Beats s00–s29, r00–r20. Drawn in art style 2 only (Episode 4 has no style-1 art).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e4) return;

  // ───────── style-2 kit: palette, pills and small printed parts (as in Episode 2's part C) ─────────
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, { rect, poly, fill, split } = GEO;
  const C = { ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', shadow: '#3a2117', frame: PAL.tealDk, verm: PAL.vermDk, moss: PAL.mossDk };
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  // a pill or chip centred on (0,0): flat offset shadow, a coloured band (its lower half in shade), the cream face, an ochre rule
  function pill(w, h, o = {}) {
    const col = o.col || C.frame, b = o.band === undefined ? 5 : o.band, r = o.r === undefined ? h / 2 : o.r, x0 = -w / 2, y0 = -h / 2;
    const outer = rr(x0, y0, w, h, r);
    let q = o.shadow === false ? '' : `<path d="${rr(x0 + 6, y0 + 8, w, h, r)}" fill="${C.shadow}" opacity="${o.shOp || .22}"/>`;
    q += fill(outer, col) + split(outer, rect(x0 - 2, 0, w + 4, h / 2 + 2), dk(col, .2)) + split(outer, rect(x0, y0, w, 2.5), lit(col, .18));
    q += fill(rr(x0 + b, y0 + b, w - 2 * b, h - 2 * b, Math.max(2, r - b)), o.face || PAL.milk);
    if (o.rule !== false) q += `<path d="${rr(x0 + b - .8, y0 + b - .8, w - 2 * b + 1.6, h - 2 * b + 1.6, Math.max(2, r - b + 1))}" fill="none" stroke="${o.rule || PAL.ochre}" stroke-width="2.4"/>`;
    return q;
  }
  const T = (x, y, s, o = {}) => txt(x, y, s, Object.assign({ font: 'Nunito', weight: 900, fill: C.ink, stroke: false }, o));
  const show = (t, a, b, r = .3) => env(t, a, b, r, r);
  const arcPt = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * h];
  const hop = (t, a, d = .42, h = 26) => { const u = (t - a) / d; return u > 0 && u < 1 ? -Math.sin(u * Math.PI) * h : 0; };
  const nod = (t, a, d = .7) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) * 7 * (1 - u) : 0; };
  // a little squash-and-stretch pulse after an impact at a (1 = rest)
  const squash = (t, a, amt = .12, d = .4) => { const u = (t - a) / d; return u > 0 && u < 1 ? amt * Math.sin(u * Math.PI * 2.2) * (1 - u) : 0; };
  const star4 = (x, y, r, col = PAL.milk, op = 1) => r <= 0 || op <= 0 ? '' : `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)}Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)}Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  const heart = (x, y, r, col = PAL.coral) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 10)})"><path d="M0 8C-12 0 -12 -9 -5 -9C-2 -9 0 -6 0 -4C0 -6 2 -9 5 -9C12 -9 12 0 0 8Z" fill="${col}"/><path d="M0 8C12 0 12 -9 5 -9C2 -9 0 -6 0 -4Z" fill="${dk(col, .16)}"/></g>`;
  const toScr = (c, q) => [960 + (q[0] - c[0]) * c[2], 540 + (q[1] - c[1]) * c[2]];   // world point → screen
  // spoken word times of a beat, and karaoke progress over a run of its words (for the Scripture highlight)
  function spoken(id) {
    const ws = TL.words && TL.words[id]; if (!ws) return [];
    const w = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === w);
    return clip ? ws[w].map(([k, a, b]) => [k.toLowerCase().replace(/[^a-z0-9']/g, ''), clip.start + a, clip.start + (b === undefined ? a + .3 : b)]) : [];
  }
  function sung(t, id, first, n, nth = 0) {
    const L = spoken(id); let i0 = -1, m = 0;
    for (let i = 0; i < L.length; i++) if (L[i][0].startsWith(first)) { if (m === nth) { i0 = i; break; } m++; }
    if (i0 < 0) return 0;
    const run = L.slice(i0, i0 + n); let k = 0;
    for (const [, a, b] of run) { if (t >= b) k++; else { if (t > a) k += (t - a) / Math.max(.05, b - a); break; } }
    return k / run.length;
  }

  // ═════════════════════════════ THE SEED LAB: THE GREAT BASKET SORT ═════════════════════════════
  // Layout (lab world coordinates; the bench top is y 760, characters behind it stand at y ~800, Sammy stands ON it).
  // Left to right: Grandpa (the judge) · the NEED basket (house) · the WANT basket (star) · Sammy, the player, on the bench ·
  // Hazel, the host · the pile of things to sort · Benny, her helper, in front of the game-show chalkboard.
  const LB = { gx: 236, gy: 800, gs: .8, nx: 590, wx: 826, bk: .72, py: 762, px: 1012, hx: 1196, hy: 800, bx: 1548, by: 806, bs: .95 };
  const BEN = { y: 772 };                         // things resting on the bench stand on its front edge (front layer)
  const SPOT = [1104, 772];                       // where Hazel sets things down for Sammy
  const BOARD = { x: 1604, y: 318, w: 600, h: 396 };
  const MOUTH = { need: [LB.nx, 772 - 150 * LB.bk], want: [LB.wx, 772 - 150 * LB.bk] };
  const CHALK = '#f4f1e6', CH_GOLD = '#f6dc8e', CH_BLUE = '#bfe0da', CH_PINK = '#f3c4b8', CH_GREEN = '#cfe8b0';
  const GCOL = { need: PAL.sageLit, want: PAL.roseLit };

  // chalk lettering, fitted to a width, revealed left to right like a hand writing it
  function chalk(x, y, s, size, reveal, o = {}) {
    if (reveal <= 0) return '';
    const fam = o.font || 'Patrick Hand', wt = o.wt || 400;
    const sz = o.max ? fitSize(s, o.max, size, fam, wt) : size;
    const w = textW(s, sz, fam, wt) + 16, anchor = o.anchor || 'middle';
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const t0 = `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}" fill="${o.col || CHALK}" opacity="${o.op === undefined ? .94 : o.op}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
    if (reveal >= 1) return t0;
    const id = uid('c4c');
    return `<clipPath id="${id}"><rect x="${f1(x0 - 8)}" y="${f1(y - sz * 1.1)}" width="${f1((w + 16) * clamp(reveal))}" height="${f1(sz * 1.6)}"/></clipPath><g clip-path="url(#${id})">${t0}</g>`;
  }
  const chalkLine = (d, reveal = 1, w = 5, col = CHALK) => reveal <= 0 ? '' : `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity=".9" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(reveal)))}"/>`;
  // chalk icons: the little house (NEED) and the star (WANT), the same shapes as the basket tags
  const chalkHouse = (x, y, k, rv = 1, col = CH_GREEN) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${chalkLine('M-22 0V-26H22V0Z', rv * 1.6, 4, col)}${chalkLine('M-30 -22L0 -46L30 -22', rv * 1.6 - .4, 4, col)}${chalkLine('M-6 0V-12H6V0', rv * 2 - 1, 3.4, col)}</g>`;
  const STAR_D = 'M0 -26L7 -8L26 -8L11 4L17 23L0 12L-17 23L-11 4L-26 -8L-7 -8Z';
  const chalkStar = (x, y, k, rv = 1, col = CH_GOLD) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${chalkLine(STAR_D, rv, 4, col)}</g>`;

  // ───────── the things to sort (world scales; PROP art from engine/s1/ep004.js) ─────────
  // each: draw(x, y, k, t) with (x,y) its base centre (the scarves hang from their top), its height, and where it rests in its basket
  const ITEMS = {
    cup: { k: .74, h: 52, d: (x, y, k, t) => PROP.waterCup(x, y, k, { t }), slot: [-58, -132], rot: -6 },
    pop: { k: .64, h: 76, d: (x, y, k, t) => PROP.berryPop(x, y, k, { t, fizz: popFizz(t) }), slot: [-40, -126], rot: 8 },
    warm: { k: .6, h: 66, d: (x, y, k, t) => PROP.boots(x, y, k, { t, kind: 'warm' }), slot: [8, -128], rot: 4 },
    light: { k: .6, h: 66, d: (x, y, k, t) => PROP.boots(x, y, k, { t, kind: 'lightup', on: bootsOn(t) }), slot: [24, -126], rot: -5 },
    med: { k: .7, h: 74, d: (x, y, k, t) => PROP.medicine(x, y, k, { t }), slot: [66, -132], rot: 7 },
    beetle: { k: .74, h: 44, d: (x, y, k, t) => PROP.windupBeetle(x, y, k, { t, skitter: beetleRun(t) > 0 && beetleRun(t) < 1 ? 1 : 0 }) },
    plain: { k: .68, h: 122, hang: true, d: (x, y, k, t) => PROP.scarf(x, y, k, { t, kind: 'plain' }), slot: [-6, -190], rot: -10 },
    diamond: { k: .68, h: 122, hang: true, d: (x, y, k, t) => PROP.scarf(x, y, k, { t, kind: 'diamond' }), slot: [-64, -186], rot: 12 },
  };
  // where each thing sits in the pile on the bench between Hazel and Benny (base centres, world)
  const PILE = { cup: [1276, 772], pop: [1304, 772], warm: [1342, 772], light: [1392, 772], med: [1452, 772], beetle: [1490, 772], plain: [1318, 704], diamond: [1370, 708] };
  const PILE_ORDER = ['plain', 'diamond', 'light', 'warm', 'beetle', 'pop', 'cup', 'med'];

  // ───────── the choreography: who holds each thing, second by second (times from the words and the sfx) ─────────
  // Each thing moves through keys [time, state, ...]: 'pile', 'hazel' (held up by Hazel), 'sammy' (held in Sammy's wings),
  // 'benny', 'spot' (on the bench by Sammy), 'need'/'want' (in a basket), 'gone' (the beetle, off the bench).
  // A move between two keys flies on an arc over .dur seconds ending at the key's time.
  let _chore = null;
  function chore() {
    if (_chore) return _chore;
    const land = { cup: S('s07') + .35, pop: S('s09') + 2.3, warm: S('s12') + 1.5, light: S('s12') + 3.4 };
    _chore = {
      cup: [[0, 'pile'], [W('s06', 'item') + .45, 'hazel', .32], [W('s06', 'water') + .5, 'sammy', .36], [land.cup, 'need', .36, 70]],
      pop: [[0, 'pile'], [W('s08', 'item') + .5, 'hazel', .32], [W('s08', 'pop') + .4, 'sammy', .4], [land.pop, 'want', .34, 26]],
      warm: [[0, 'pile'], [W('s10', 'warm') - .25, 'hazel', .32], [S('s10') + 1.2, 'spot', .3], [W('s12', 'warm') + .1, 'sammy', .22], [land.warm, 'need', .42, 90]],
      light: [[0, 'pile'], [W('s10', 'item', 1) + .35, 'hazel', .32], [En('s11') + .2, 'spot2', .3], [W('s12', 'light') + .12, 'sammy', .22], [land.light, 'want', .42, 80]],
      med: [[0, 'pile'], [W('s14', 'medicine') - .25, 'benny', .3], [W('s16', 'medicines') + .95, 'need', .75, 230]],
      beetle: [[0, 'pile'], [W('s14', 'wind') - .2, 'benny2', .3], [S('s15') + .7, 'bench', .25]],
      plain: [[0, 'pile'], [W('s17', 'tricky') + .1, 'hazel', .34], [W('s19', 'warm') - .1, 'sammy', .4], [W('s19', 'need') + .05, 'need', .4, 70]],
      diamond: [[0, 'pile'], [W('s19', 'diamond') - .05, 'hazel', .3], [W('s19', 'want') + .55, 'want', .55, 110]],
    };
    return _chore;
  }
  const beetleT0 = () => S('s15') + .9;            // the skitter sfx: it is off
  const beetleRun = t => prog(t, beetleT0(), beetleT0() + 1.15, Ease.in);   // 0..1 along the bench, gathering speed
  const popFizz = t => .4 + .6 * env(t, S('s08') + 1.2, S('s08') + 2.4, .15, .6);
  const bootsOn = t => prog(t, S('s10') + 3.6, S('s10') + 3.75, Ease.lin) * (1 - prog(t, S('s14') - .6, S('s14'), Ease.lin));

  // the facing of Sammy and Hazel over time (Sammy turns to whoever hands him something, then to the basket)
  const SAMMY_F = () => [[0, -1], [W('s06', 'item') + .2, 1], [W('s07', 'need') - .22, -1], [W('s08', 'bottle'), 1], [W('s09', 'need', 3) + .15, -1],
    [W('s10', 'item'), 1], [W('s12', 'warm') - .2, 1], [W('s12', 'ones') + .2, -1], [W('s12', 'light') - .12, 1], [W('s12', 'ones', 1) + .15, -1],
    [S('s14'), 1], [S('s15') + 1.3, -1], [W('s17', 'tricky'), 1], [W('s19', 'scarf') + .05, -1]];
  function keyAt(t, list) { let v = list[0][1]; for (const [a, b] of list) if (t >= a) v = b; return v; }
  const sammyF = t => keyAt(t, SAMMY_F());
  // Hazel turns to the pile (f 1) to pick each thing up, then back to Sammy (f -1)
  const HAZEL_TURNS = () => [[W('s06', 'item') - .05, W('s06', 'item') + .45], [W('s08', 'item') - .05, W('s08', 'item') + .5], [W('s10', 'warm') - .55, W('s10', 'warm') - .25],
    [W('s10', 'item', 1) + .05, W('s10', 'item', 1) + .35], [W('s17', 'tricky') - .25, W('s17', 'tricky') + .1], [W('s19', 'diamond') - .35, W('s19', 'diamond') - .05]];
  const hazelF = t => HAZEL_TURNS().some(([a, b]) => t >= a && t < b) ? 1 : -1;

  // hand points (world) of the holders at time t: Sammy's wing in 'present', Hazel's near paw in 'point',
  // Benny's two hands in 'shrug'
  const sammyHand = t => [LB.px + 80 * sammyF(t), LB.py - 68];
  const hazelHand = t => [LB.hx + 76 * hazelF(t), LB.hy - 126];
  const bennyHand = (t, far) => far ? [LB.bx + 74 * LB.bs, LB.by - 150 * LB.bs] : [LB.bx - 78 * LB.bs, LB.by - 152 * LB.bs];
  const basketPt = (kind, name) => { const sl = ITEMS[name].slot, b = kind === 'need' ? LB.nx : LB.wx; return [b + sl[0] * LB.bk, 772 + sl[1] * LB.bk]; };
  function placeOf(name, st, t) {
    switch (st) {
      case 'pile': return PILE[name];
      case 'hazel': { const h = hazelHand(t); return [h[0], h[1] + (ITEMS[name].hang ? -8 : ITEMS[name].h * .4)]; }
      case 'sammy': { const h = sammyHand(t); return [h[0], h[1] + (ITEMS[name].hang ? -8 : ITEMS[name].h * .45)]; }
      case 'benny': { const h = bennyHand(t, false); return [h[0], h[1] + ITEMS[name].h * .4]; }
      case 'benny2': { const h = bennyHand(t, true); return [h[0], h[1] + ITEMS[name].h * .4]; }
      case 'spot': return SPOT;
      case 'spot2': return [SPOT[0] + 62, SPOT[1]];
      case 'bench': return [LB.bx - 110, 772];
      case 'need': case 'want': return basketPt(st, name);
    }
    return PILE[name];
  }
  // the state of a thing at t: {st, x, y, rot, fly}
  function itemAt(name, t) {
    const K = chore()[name];
    let i = 0; while (i + 1 < K.length && t >= K[i + 1][0] - (K[i + 1][2] || 0)) i++;
    const st = K[i][1];
    if (i > 0 && t < K[i][0]) {   // in flight from the previous key into this one
      const nx = K[i], a = placeOf(name, K[i - 1][1], nx[0] - nx[2]), b = placeOf(name, nx[1], nx[0]), u = clamp((t - (nx[0] - nx[2])) / nx[2]);
      const high = nx[3] !== undefined ? nx[3] : 36;
      const [x, y] = arcPt(a, b, Ease.io(u), high);
      return { st: 'fly', to: nx[1], x, y, rot: Math.sin(u * Math.PI) * (b[0] < a[0] ? -22 : 22), u };
    }
    const [x, y] = placeOf(name, st, t);
    return { st, x, y, rot: 0 };
  }
  // the moment a thing lands in a basket (for the basket's bounce and the tally on the board)
  const landT = name => { const K = chore()[name]; const k = K.find(q => q[1] === 'need' || q[1] === 'want'); return k ? k[0] : Infinity; };
  const basketOf = name => { const K = chore()[name]; const k = K.find(q => q[1] === 'need' || q[1] === 'want'); return k ? k[1] : null; };
  const drawItem = (name, x, y, t, rot = 0, kk = 1) => { const it = ITEMS[name]; const inner = it.d(0, 0, it.k * kk, t); return `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}">${inner}</g>`; };

  // the two baskets, with what has landed in them (drawn inside, between the back rim and the front weave)
  function basket(kind, t, o = {}) {
    const x = kind === 'need' ? LB.nx : LB.wx, k = LB.bk;
    const items = [];
    Object.keys(ITEMS).forEach(n => { if (basketOf(n) === kind && t >= landT(n)) { const it = ITEMS[n]; items.push(`<g transform="translate(${it.slot[0]} ${it.slot[1]}) rotate(${it.rot || 0})">${it.d(0, 0, it.k / k, t)}</g>`); } });
    // bounce when something lands
    let sq = 0; Object.keys(ITEMS).forEach(n => { if (basketOf(n) === kind) sq += squash(t, landT(n), .09, .45); });
    const glow = o.glow || 0;
    let s = PROP.sortBasket(0, 0, k, { kind, t, items, glow });
    s = `<g transform="translate(${x} ${BEN.y}) scale(${f2(1 + sq)} ${f2(1 - sq)})">${s}</g>`;
    // a puff of sparkle over the rim on landing
    Object.keys(ITEMS).forEach(n => { if (basketOf(n) === kind) { const a = t - landT(n); if (a > 0 && a < .6) s += star4(x + 40, MOUTH[kind][1] - 30, 16 * Math.sin(a / .6 * Math.PI), PAL.milk, Math.sin(a / .6 * Math.PI)) + star4(x - 52, MOUTH[kind][1] - 14, 10 * Math.sin(a / .6 * Math.PI), PAL.honeyLit, Math.sin(a / .6 * Math.PI)); } });
    return s;
  }

  // ───────── the game-show chalkboard: title, the live tally, then the house of needs and the coin sums ─────────
  const ERASE = () => S('s24');                    // the board is wiped for the house of needs (between shots)
  // During the sort the board keeps score in pictures, not words (it is often only partly in frame): the house and the star
  // at the top, and a chalk doodle of each thing under its sign as it lands in its basket.
  const DOODLE = {
    cup: ['M-16 -20H16L12 20H-12Z', 'M-12 -8Q-6 -13 0 -8T12 -8'],
    warm: ['M-12 -22V8Q-12 20 0 20H22V10Q22 4 14 4H6V-22Z', 'M-12 -12H6'],
    med: ['M-8 -24H8V-16H14V22H-14V-16H-8Z', 'M0 -6V12M-9 3H9'],
    plain: ['M-26 -14Q0 -2 26 -14', 'M-26 -2Q0 10 26 -2', 'M8 4V26M16 2V24'],
    pop: ['M-5 -26H5V-14Q14 -8 14 4V22H-14V4Q-14 -8 -5 -14Z', 'M20 -20a3 3 0 1 0 .1 0M24 -8a2.4 2.4 0 1 0 .1 0M-20 -14a2.4 2.4 0 1 0 .1 0'],
    light: ['M-12 -22V8Q-12 20 0 20H22V10Q22 4 14 4H6V-22Z', 'M28 -22l7 -7M30 -8h10M-20 -28l-6 -6'],
    beetle: ['M-20 8Q-20 -14 0 -14Q20 -14 20 8Z', 'M-13 8l-7 9M0 8v10M13 8l7 9', 'M0 -14V-26M-7 -26H7'],
    diamond: ['M-26 -14Q0 -2 26 -14', 'M-26 -2Q0 10 26 -2', 'M8 4V26M16 2V24', 'M-30 -30l4 8l8 4l-8 4l-4 8l-4 -8l-8 -4l8 -4Z'],
  };
  const TALLY = { need: ['cup', 'warm', 'med', 'plain'], want: ['pop', 'light', 'beetle', 'diamond'] };
  const tallyT = n => n === 'beetle' ? W('s16', 'beetles') : landT(n);
  function boardTally(t) {
    const hN = prog(t, W('s02', 'need') - .1, W('s02', 'need') + .6, Ease.lin), hW = prog(t, W('s04', 'want') - .1, W('s04', 'want') + .6, Ease.lin);
    let s = chalkLine('M0 -150V150', Math.max(hN, hW) * 1.3, 3, CHALK);
    s += chalkHouse(-150, -62, 1.5, hN) + chalkStar(150, -96, 1.5, hW);
    ['need', 'want'].forEach(k => TALLY[k].forEach((n, i) => {
      const p = prog(t, tallyT(n) + .05, tallyT(n) + .6, Ease.lin); if (p <= 0) return;
      const x = (k === 'need' ? -150 : 150) + (i % 2 ? 60 : -60), y = i < 2 ? 20 : 106;
      s += `<g transform="translate(${x} ${y}) scale(1.1)">` + DOODLE[n].map((d, j) => chalkLine(d, p * DOODLE[n].length - j, 3.6, k === 'need' ? CH_GREEN : CH_GOLD)).join('') + `</g>`;
    }));
    return s;
  }
  // the house of needs (s24–s25), then (wiped between shots) the numbers (s26–s27): the board is always fully in frame
  // while it carries words, and big enough that its labels read at 28 px or more
  const HOUSE = { y: 170, k: .76 };
  function boardHouse(t) {
    let s = '';
    if (t < S('s26')) {
      const a = S('s24'), hk = HOUSE.k, hy = HOUSE.y;
      const glowF = env(t, W('s25', 'foundation') - .2, W('s25', 'once') - .1, .25, .35), glowV = env(t, W('s25', 'weather') - .2, W('s25', 'you') - .1, .25, .35);
      if (glowF > 0) s += `<rect x="${f1(-250 * hk)}" y="${f1(hy - 64 * hk)}" width="${f1(500 * hk)}" height="${f1(72 * hk)}" rx="10" fill="${CH_GREEN}" opacity="${f2(.2 * glowF)}"/>`;
      if (glowV > 0) s += `<circle cx="0" cy="${f1(hy - 428 * hk)}" r="${f1(52 * hk)}" fill="${CH_GOLD}" opacity="${f2(.22 * glowV)}"/>`;
      s += PROP.houseOfNeeds(0, hy, hk, { t, draw: prog(t, a + .1, a + 1.15, Ease.lin), stones: prog(t, a + .95, a + 3.25, Ease.lin), vane: prog(t, a + 3.35, a + 3.9, Ease.lin) });
      // "You build from the bottom up!": a chalk arrow climbs the side of the house from the stones to the roof
      const up = prog(t, W('s25', 'build') - .1, W('s25', 'up') + .3, Ease.lin), ax = 236 * hk;
      if (up > 0) s += chalkLine(`M${f1(ax)} ${f1(hy - 10)}V${f1(hy - 330 * hk)}`, up, 5, CH_GOLD) + chalkLine(`M${f1(ax - 16)} ${f1(hy - 308 * hk)}L${f1(ax)} ${f1(hy - 334 * hk)}L${f1(ax + 16)} ${f1(hy - 308 * hk)}`, up * 2 - 1, 5, CH_GOLD);
      return s;
    }
    // the numbers: SAMMY'S COINS 1 · SCARF 1 coin · SWING 1 coin (the pop sfx), then "you can't have both": SCARF + SWING = 2 coins
    const p0 = S('s26') + .2, np = t < p0 ? 0 : clamp(.34 + (t - p0) / 1.4 * .66);
    s += PROP.coinMath(-228, -92, .74, { p: np });
    const both = prog(t, W('s27', 'both') - .55, W('s27', 'both') + .1, Ease.lin);
    if (both > 0) s += chalkLine('M96 -60Q112 -60 112 -40V-22Q112 -10 124 -9Q112 -8 112 4V22Q112 42 96 42', both * 1.5, 4, CH_PINK) + chalk(200, 2, '= 2 coins', 34, both * 1.6 - .5, { col: CH_PINK, max: 150 });
    return s;
  }
  function theBoard(t) {
    const inner = t < ERASE() ? boardTally(t) : boardHouse(t);
    return chalkboard(BOARD.x, BOARD.y, BOARD.w, BOARD.h, inner, 0) + marquee(t);
  }
  // marquee bulbs round the board light up one after another (bulbs sfx), then glow softly (no blinking)
  function marquee(t) {
    const on = t - (S('s00') + .9), w = BOARD.w, h = BOARD.h, n = 26; let s = '';
    for (let i = 0; i < n; i++) {
      const per = 2 * (w + h), d = i / n * per; let x, y;
      if (d < w) { x = -w / 2 + d; y = -h / 2 + 9; } else if (d < w + h) { x = w / 2 - 9; y = -h / 2 + (d - w); } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); y = h / 2 - 9; } else { x = -w / 2 + 9; y = h / 2 - (d - 2 * w - h); }
      const k = clamp((on - i * .03) / .15);
      x += BOARD.x; y += BOARD.y;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${k > .5 ? PAL.honeyLit : PAL.woodDk}"/>` + (k > .5 ? `<circle cx="${f1(x - 2.2)}" cy="${f1(y - 2.2)}" r="2.6" fill="${PAL.milk}"/>` : '');
      if (k > 0) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#stGlow)" opacity="${f2(k * (.5 + .1 * Math.sin(t * 1.1 + i)))}"/>`;
    }
    return s;
  }


  // ───────── the cast ─────────
  // o: per-shot overrides (look, mood, pose for each; extra layers). Defaults follow the choreography above.
  const HAZEL_HOLDS = ['cup', 'pop', 'warm', 'light', 'plain', 'diamond'];
  const hugging = t => itemAt('pop', t).st === 'sammy' && t < W('s09', 'need', 3) + .15;
  function labCast(t, o = {}) {
    const cast = { grandpa: LB.gx + 300, sammy: LB.px, hazel: LB.hx, benny: LB.bx };
    const sf = o.pF || sammyF(t), hf = o.hF || hazelF(t);
    const lm = lookMap(t, cast, { grandpa: 1, sammy: sf, hazel: hf, benny: -1 });
    let back = '', front = '', top = '';
    back += theBoard(t);
    // Grandpa, the judge, behind the bench on the left
    if (!o.noGrandpa) back += A('grandpa', t, { x: LB.gx, y: LB.gy, s: LB.gs, muffler: 1, look: o.gLook || lm.grandpa, lid: o.gLid, smile: o.gSmile, headDy: o.gDy || 0 });
    // Benny behind the bench on the right
    if (!o.noBenny) {
      const holding = itemAt('med', t).st === 'benny' || itemAt('beetle', t).st === 'benny2';
      back += A('benny', t, { x: LB.bx, y: LB.by + (o.bDy || 0), s: LB.bs, f: o.bF || -1, pose: o.bPose || (holding ? 'shrug' : 'idle'), look: o.bLook || lm.benny, mood: o.bMood || 'happy' });
    }
    // Hazel, the host: her clipboard when her paws are free; a held-out paw (or both paws up) when she shows a thing
    if (!o.noHazel) {
      const held = HAZEL_HOLDS.some(n => itemAt(n, t).st === 'hazel');
      const pose = o.hPose || (held ? 'point' : 'clip');
      back += A('hazel', t, { x: LB.hx, y: LB.hy, s: 1, f: hf, pose, clipLabel: hf > 0 && (pose === 'clip' || pose === 'tap') ? 'SORTING' : undefined, look: o.hLook || lm.hazel, mood: o.hMood || 'happy', headDy: o.hDy || 0 });
    }
    // the pile and the baskets sit on the bench top (in front of the bench plate)
    PILE_ORDER.forEach(n => { const it = itemAt(n, t); if (it.st === 'pile') front += drawItem(n, it.x, it.y, t); });
    front += basket('need', t, { glow: o.glowN || 0 }) + basket('want', t, { glow: o.glowW || 0 });
    ['spot', 'spot2'].forEach(p => Object.keys(ITEMS).forEach(n => { if (itemAt(n, t).st === p) { const it = itemAt(n, t); front += drawItem(n, it.x, it.y, t); } }));
    // Sammy stands on the bench between the baskets and Hazel
    if (!o.noSammy) {
      const holding = Object.keys(ITEMS).find(n => itemAt(n, t).st === 'sammy');
      const hug = hugging(t);
      const pose = o.pPose || (hug ? 'hold' : holding ? 'present' : 'stand');
      const rock = hug ? Math.sin((t - W('s09', 'need')) * 9) * 5 : 0;
      top += A('sammy', t, { x: LB.px + (o.pDx || 0), y: LB.py + (o.pDy || 0), s: 1, f: sf, rot: rock + (o.pRot || 0), pose, lift: o.pLift !== undefined ? o.pLift : hug ? .62 : .3, coin: false, shawl: 1, knot: true, look: o.pLook || lm.sammy, mood: o.pMood || (hug ? 'joy' : 'happy'), tilt: o.pTilt || 0, gasp: o.pGasp || 0, blush: o.pBlush || 0 });
    }
    if (!o.noSammy && hugging(t)) {
      const sf2 = sammyF(t), rock = Math.sin((t - W('s09', 'need')) * 9) * 5;
      top += drawItem('pop', LB.px + 30 * sf2, LB.py - 26, t, rock * .8 - 12 * sf2);
      for (let i = 0; i < 3; i++) { const u = ((t - W('s09', 'need')) * .8 + i / 3) % 1; top += `<g opacity="${f2(Math.sin(u * Math.PI))}">${heart(LB.px + 20 * sf2 + (i - 1) * 26, LB.py - 150 - u * 60, 7 + u * 3)}</g>`; }
    }
    // things in hands and in the air (over the holders)
    Object.keys(ITEMS).forEach(n => {
      if (n === 'beetle' || (n === 'pop' && hugging(t))) return;
      const it = itemAt(n, t);
      if (it.st === 'hazel' || it.st === 'sammy' || it.st === 'benny' || it.st === 'fly') top += drawItem(n, it.x, it.y, t, it.rot || 0);
    });
    top += beetleLayer(t);
    return [back + (o.extra || ''), front + top + (o.front || '')];
  }
  // the wind-up beetle: in Benny's far hand, set down on the bench, then away along the bench and off its end
  function beetleLayer(t) {
    const it = itemAt('beetle', t);
    if (it.st === 'pile') return '';
    if (it.st !== 'bench') return drawItem('beetle', it.x, it.y, t, it.rot || 0);
    const r = beetleRun(t), x0 = LB.bx - 110, x1 = 150, x = lerp(x0, x1, r);
    const wob = t < beetleT0() ? 0 : Math.sin(t * 60) * 1.5;
    if (r < 1) return `<g transform="translate(${f1(x)} ${f1(772 + wob)}) scale(-1 1)">${ITEMS.beetle.d(0, 0, ITEMS.beetle.k, t)}</g>` + (r > .04 ? puffs(t, x + 36, 768) : '');
    const a = t - (beetleT0() + 1.15);     // off the end of the bench: a little arc down out of sight
    if (a > .5) return '';
    return `<g transform="translate(${f1(x1 - a * 300)} ${f1(772 + a * a * 2600)}) rotate(${f2(-a * 320)}) scale(-1 1)">${ITEMS.beetle.d(0, 0, ITEMS.beetle.k, t)}</g>`;
  }
  // small dust puffs kicked up behind the running beetle
  const puffs = (t, x, y) => { let q = ''; for (let i = 0; i < 3; i++) { const u = (t * 5 + i / 3) % 1; q += `<circle cx="${f1(x + u * 26)}" cy="${f1(y - u * 10)}" r="${f1(3 + u * 6)}" fill="${PAL.paper2}" opacity="${f2(.7 * (1 - u))}"/>`; } return q; };
  const beetleX = t => itemAt('beetle', t).st === 'bench' ? lerp(LB.bx - 110, 150, beetleRun(t)) : LB.bx;
  const labScene = (t, c, back, front = '') => world(c, [[.85, P('lab_back')], [1, back + P('lab_bench') + front]]);
  const lab = (t, c, o = {}, ui = '') => { const [b, f] = labCast(t, o); return labScene(t, c, b, f) + ui; };
  const TO_CAM = [.22, .1];
  const V_XY = [430, 330];                          // the vocabulary cards always sit upper left, clear of the grown-ups' card
  const vocabP = (t, a, out) => prog(t, a - .1, a + .35, Ease.lin) * (1 - prog(t, out - .35, out, Ease.lin));
  // the Seed Lab's teal wall, ochre floor and green board run colourful under the style-2 grade: a shot-local
  // saturation trim keeps it calm (and the board shots, the busiest, a little more)
  const labCut = (at, draw) => cut(at, t => ({ svg: draw(t), grade: t >= S('s24') && t < W('s27', 'so') + .35 ? 'saturate(0.88)' : 'saturate(0.93)' }));

  // ═════════ s00–s01: the game show opens ═════════
  trans(S('s00'), 'leaf', 1.2, { seed: 11 });
  // (the grown-ups' card covers the top band from s00+1.2 for 7 s: faces and text stay below it)
  labCut(S('s00'), t => {
    const c = camKF(t, [[S('s00'), [960, 540, 1.0]], [S('s01'), [975, 534, 1.04]], [En('s01') + .3, [990, 528, 1.08]]]);
    const g = W('s01', 'great'), show1 = t >= g - .15 && t < En('s01') + .2;
    return lab(t, c, {
      hPose: show1 ? 'gasp' : t >= S('s01') ? 'tap' : 'clip', hF: -1, hMood: show1 ? 'joy' : 'happy', hLook: t >= S('s01') ? [-.2, -.05] : [-.4, 0],
      pMood: 'excited', pDy: hop(t, W('s01', 'sort'), .45, 30), pLook: [.5, -.2], pF: 1,
      bPose: show1 ? 'excited' : 'idle', bMood: 'excited', bLook: [-.5, 0], gSmile: true, gLook: [.6, -.1],
    }) + FX.segCard('The Seed Lab', 'The Great Basket Sort', prog(t, S('s00') - .1, En('s00') + .2, Ease.lin));
  });

  // ═════════ s02–s05: NEED and WANT (the two baskets) ═════════
  labCut(S('s02'), t => {
    const w = W('s02', 'need'), c = camKF(t, [[S('s02'), [900, 600, 1.3]], [S('s04'), [884, 606, 1.36]]]);
    const vp = vocabP(t, w, S('s04'));
    return lab(t, c, {
      hPose: t >= w && t < W('s02', 'live') + .4 ? 'point' : 'clip', hF: -1, glowN: show(t, w, S('s04'), .4),
      pLook: t >= w ? [-.8, .2] : [.5, -.1], pMood: 'wonder', pF: -1, gLook: [.2, .1], gSmile: true,
    }) + FX.vocab(V_XY[0], V_XY[1], 'NEED', 'something you must have to live and be well', ICON.need(1.02), vp, { w: 660, wrap: 28 });
  });
  labCut(S('s04'), t => {
    const w = W('s04', 'want'), c = camKF(t, [[S('s04'), [990, 596, 1.34]], [S('s06'), [1004, 590, 1.4]]]);
    const vp = vocabP(t, w, S('s06'));
    return lab(t, c, {
      hPose: t >= w && t < W('s04', 'nice') + .6 ? 'point' : 'clip', hF: -1, glowW: show(t, w, S('s06'), .4),
      pLook: t >= w ? [-.6, .25] : [.5, -.1], pMood: t >= W('s04', 'nice') ? 'happy' : 'wonder', pF: -1, bLook: [-.6, .1],
    }) + FX.vocab(V_XY[0], V_XY[1], 'WANT', 'something nice to have, but you can live without it', ICON.want(1.02), vp, { w: 660, wrap: 28 });
  });

  // ═════════ s06–s08: item one, the cup of water (NEED!); item two, the berry-pop ═════════
  labCut(S('s06'), t => {
    const c = camKF(t, [[S('s06'), [940, 628, 1.52]], [S('s07') + .5, [905, 640, 1.6]], [S('s09'), [930, 632, 1.6]]]);
    const landed = t >= S('s07') + .35 && t < S('s08');
    return lab(t, c, {
      pPose: landed ? 'raise' : undefined, pLift: landed ? .9 : undefined, pDy: hop(t, S('s07') + .35, .4, 24),
      pMood: t >= W('s07', 'need') - .3 && t < S('s08') ? 'excited' : t >= W('s08', 'fizzy') ? 'wonder' : 'happy', pGasp: t >= W('s08', 'fizzy') ? .6 : 0,
      hMood: t >= S('s07') + .35 && t < S('s08') ? 'joy' : 'happy', gLook: t >= S('s07') - .2 && t < S('s08') ? [.3, .3] : undefined, gSmile: true,
    });
  });
  // ═════════ s09: "Need-need-need-need... ...want." ═════════
  labCut(S('s09'), t => {
    const c = camKF(t, [[S('s09'), [1070, 650, 2.0]], [W('s09', 'need', 3), [1060, 655, 2.12]], [S('s09') + 2.1, [1010, 660, 2.0]], [En('s09'), [1000, 662, 1.96]]]);
    const eb = S('s09') + 1.45, sheep = W('s09', 'need', 3) + .15;
    return lab(t, c, {
      hMood: t >= eb ? 'smug' : 'happy', hLook: [-.6, .15], hDy: t >= eb && t < eb + .9 ? -3 : 0,
      pMood: t >= sheep ? (t >= W('s09', 'once') - .1 ? 'sad' : 'worried') : undefined, pLook: t >= sheep && t < S('s09') + 2.1 ? [.6, -.1] : t >= W('s09', 'once') ? TO_CAM : undefined,
      pBlush: t >= sheep ? .8 : 0,
    });
  });
  // ═════════ s10–s11: items three and four: the warm boots, the light-up boots; "Ooh, fancy." ═════════
  labCut(S('s10'), t => {
    const c = camKF(t, [[S('s10'), [1170, 606, 1.5]], [W('s10', 'light'), [1196, 596, 1.58]], [En('s11'), [1210, 590, 1.62]]]);
    const on = bootsOn(t), fancy = t >= S('s11');
    return lab(t, c, {
      pMood: on > .5 ? 'wonder' : 'happy', pGasp: on > .5 ? .5 : 0,
      bPose: fancy ? 'reach' : on > .5 ? 'excited' : 'idle', bMood: fancy ? 'surprised' : on > .5 ? 'excited' : 'happy', bLook: [-.7, .1], bDy: fancy ? -4 : 0,
      hMood: t >= W('s10', 'light') ? 'joy' : 'happy',
    });
  });
  // ═════════ s12–s13: Sammy sorts the boots; "Exactly!" ═════════
  labCut(S('s12'), t => {
    const c = camKF(t, [[S('s12'), [880, 622, 1.42]], [En('s12'), [860, 626, 1.45]]]);
    return lab(t, c, { pMood: 'determined', hLook: [-.5, .1], bLook: [-.5, .1], gSmile: true });
  });
  labCut(S('s13'), t => {
    const n = W('s13', 'need'), l = W('s13', 'lights');
    const c = camKF(t, [[S('s13'), [1010, 620, 1.58]], [n - .45, [1000, 624, 1.6]], [n + .25, [730, 676, 1.9]], [En('s13'), [720, 680, 1.96]]]);
    return lab(t, c, {
      hPose: t >= n - .2 ? 'point' : 'gasp', hMood: t < n ? 'joy' : 'happy', hF: -1,
      glowN: show(t, n, l - .1, .3), glowW: show(t, l, S('s14'), .3),
      pDy: hop(t, S('s13') + .05, .45, 30), pMood: t < n ? 'joy' : 'happy', pLook: t >= n ? [-.7, .3] : [.5, -.1],
    });
  });

  // ═════════ s14–s16: item five: the medicine and the wind-up beetle (a very fast want) ═════════
  labCut(S('s14'), t => {
    const c = camKF(t, [[S('s14'), [1330, 594, 1.66]], [En('s14'), [1350, 588, 1.72]]]);
    return lab(t, c, { bMood: t >= W('s14', 'wind') ? 'cocky' : 'happy', hLook: [.6, -.05], hF: 1, pLook: [.7, -.1] });
  });
  labCut(S('s15'), t => {
    const b0 = beetleT0(), bx = beetleX(t);
    const c = camKF(t, [[S('s15'), [1150, 590, 1.3]], [b0, [1120, 596, 1.28]], [b0 + 1.1, [880, 610, 1.2]], [W('s16', 'very') - .6, [880, 612, 1.2]], [En('s16') + .4, [920, 616, 1.26]]]);
    const run = t >= b0 && t < b0 + 1.7;
    const lk = x => [clamp((bx - x) / 300, -1, 1), .35];
    const gone = t >= b0 + 1.2, deadpan = t >= W('s16', 'very') - .3;
    return lab(t, c, {
      bPose: t < S('s15') + .7 ? 'shrug' : t < W('s16', 'medicines') + .1 ? (run ? 'shrug' : 'idle') : t < W('s16', 'medicines') + .4 ? 'reach' : 'idle',
      bMood: run ? 'shock' : 'happy', bLook: run ? lk(LB.bx) : undefined,
      hMood: run ? 'gasp' : 'happy', hLook: run ? lk(LB.hx) : undefined, hPose: run ? 'gasp' : undefined,
      pMood: deadpan ? 'think' : run ? 'wonder' : 'happy', pGasp: run ? 1 : 0, pLook: run ? [-1, .4] : deadpan ? TO_CAM : undefined, pDy: hop(t, b0 + .2, .35, 34),
      gLook: run || (gone && t < W('s16', 'medicines')) ? [clamp((bx - 540) / 300, -1, 1), .6] : undefined, gDy: gone && t < W('s16', 'medicines') ? 4 : 0,
    });
  });

  // ═════════ s17–s19: the tricky one: a scarf (the viewer pause), then the diamond-studded scarf ═════════
  const scarfCam = [1050, 606, 1.56];
  labCut(S('s17'), t => {
    const c = camKF(t, [[S('s17'), [1040, 612, 1.46]], [En('s17'), scarfCam]]);
    const n = W('s17', 'need'), w = W('s17', 'want');
    return lab(t, c, { glowN: show(t, n, w - .1, .25), glowW: show(t, w, En('s17') + .6, .25), pLook: t >= n ? [-.8, .3] : undefined, pMood: t >= n ? 'think' : 'happy', hLook: [-.5, 0] });
  });
  // the pause: everyone holds still (breathing and blinking), the basket tags glow slowly in turn, the question floats
  labCut(S('s18'), t => {
    const a = S('s18'), z = En('s18'), u = (t - a) / (z - a), ph = .5 + .5 * Math.sin((t - a) * Math.PI * .8);
    const tp = prog(t, a + .1, a + .5, Ease.lin), fr = clamp(u);
    return lab(t, scarfCam, { glowN: .3 + .5 * ph, glowW: .3 + .5 * (1 - ph), pLook: TO_CAM, pMood: 'think', hLook: TO_CAM, hMood: 'happy', bLook: TO_CAM })
      + FX.think(600, 290, B('s18').prompt, tp, fr, { tail: 'right' });
  });
  labCut(S('s19'), t => {
    const c = camKF(t, [[S('s19'), [930, 630, 1.52]], [W('s19', 'need') + .3, [905, 638, 1.56]]]);
    return lab(t, c, { pMood: t >= W('s19', 'need') - .3 ? 'determined' : 'happy', pDy: hop(t, W('s19', 'need') + .05, .4, 24), gSmile: true });
  });
  labCut(W('s19', 'but') - .06, t => {
    const bl = S('s19') + 4.4, th = W('s19', 'that');
    const c = camKF(t, [[W('s19', 'but') - .06, [1190, 610, 2.0]], [th - .2, [1176, 614, 2.08]], [th + .35, [990, 640, 1.52]], [S('s20'), [980, 642, 1.5]]]);
    const dazzle = t >= bl - .1 && t < th;
    const burst = env(t, bl - .05, bl + .9, .12, .6);
    let front = '';
    if (burst > 0) { const h = hazelHand(t); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3, d = 40 + 50 * prog(t, bl - .05, bl + .6, Ease.out); front += star4(h[0] + Math.cos(a) * d, h[1] + 30 + Math.sin(a) * d * .8, 11 * burst, i % 2 ? PAL.honeyLit : PAL.milk, burst); } }
    return lab(t, c, {
      hMood: dazzle ? 'smug' : 'happy', hLook: dazzle ? [.5, -.5] : undefined,
      pMood: dazzle ? 'wonder' : t >= th ? 'happy' : undefined, pGasp: dazzle ? 1 : 0, pDx: dazzle ? -6 : 0,
      bMood: dazzle ? 'shock' : 'happy', bPose: dazzle ? 'shrug' : undefined, bLook: dazzle ? [-.7, -.3] : undefined,
      front,
    });
  });

  // ═════════ s20: Sammy, to camera: a need isn't about how big your feeling is ═════════
  function folksCard(t, p, strike) {
    if (p <= 0) return '';
    let inner = T(0, -58, 'LOTS OF FOLKS THINK:', { size: 28, fill: C.teal, ls: 2 }) + T(0, 0, '“I want it SO badly…', { size: 42, max: 600 }) + T(0, 52, '…so it’s a NEED!”', { size: 42, max: 600, fill: C.verm });
    if (strike > 0) inner += `<path d="M-290 -70L290 80" stroke="${PAL.coralDk}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - strike))}"/><path d="M-290 80L290 -70" stroke="${PAL.coralDk}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(strike * 2 - 1)))}"/>`;
    return FX.parch(480, 252, 680, 220, inner, p, { _raw: true });
  }
  labCut(S('s20'), t => {
    const c = camKF(t, [[S('s20'), [1010, 678, 2.22]], [W('s20', 'but') - .06, [1014, 674, 2.32]]]);
    const fp = prog(t, W('s20', 'think') - .1, W('s20', 'think') + .35, Ease.lin), sup = W('s20', 'super');
    return lab(t, c, {
      pF: 1, pLook: TO_CAM, pMood: t >= sup && t < W('s20', 'need') + .4 ? 'excited' : 'happy', pPose: t >= sup && t < W('s20', 'need') + .4 ? 'raise' : undefined, pLift: .8,
      pDy: hop(t, W('s20', 'badly') - .1, .5, 20), hLook: [-.6, .1],
    }, folksCard(t, fp, 0));
  });
  labCut(W('s20', 'but') - .06, t => {
    const b = W('s20', 'but'), big = W('s20', 'big'), kw = W('s20', 'keeps');
    const c = camKF(t, [[b - .06, [820, 636, 1.56]], [En('s20'), [800, 642, 1.62]]]);
    const fp = 1 - prog(t, b + .8, b + 1.1, Ease.in), st = prog(t, b + .05, b + .55, Ease.lin);
    // the feeling heart swells on "how big your feeling is", then shrinks away: it isn't what makes a need
    const hs = prog(t, big - .3, big + .6, Ease.out) * (1 - prog(t, W('s20', 'is', 1) + .2, W('s20', 'is', 1) + .7, Ease.in));
    let front = hs > 0 ? heart(LB.px - 10, LB.py - 196, 12 + 30 * hs, PAL.coral) : '';
    const tp = prog(t, kw - .3, kw + .15, Ease.lin);
    let ui = fp > 0 ? folksCard(t, Math.min(1, fp + (t < b + .8 ? 1 : 0)), st) : '';
    if (tp > 0) ui += FX.parch(960, 236, 980, 150, `<g transform="translate(-390 0)">${ICON.need(.82)}</g>` + T(48, 16, 'A need keeps you alive and well.', { size: 46, max: 760 }), tp, { _raw: true });
    return lab(t, c, {
      pF: -1, pLook: t >= kw ? [-.7, .3] : [-.8, 0], pMood: t >= kw ? 'determined' : 'happy', pPose: t >= kw - .2 ? 'present' : undefined,
      glowN: show(t, kw, S('s21') + .2, .3), gLook: [.7, 0], gSmile: t >= kw, gDy: nod(t, W('s20', 'alive'), .8),
      front,
    }, ui);
  });

  // ═════════ s21–s23: "Well said." Wants aren't bad. Needs just come first: PRIORITY ═════════
  labCut(S('s21'), t => {
    const c = camKF(t, [[S('s21'), [790, 604, 1.3]], [W('s22', 'god'), [840, 600, 1.34]], [W('s22', 'needs') - .3, [860, 600, 1.36]]]);
    const ab = W('s22', 'aren'), gd = W('s22', 'god');
    return lab(t, c, {
      gDy: nod(t, S('s21') + .2, .8), gSmile: true, gLid: t < S('s21') + 1.2 ? .3 : 0,
      pMood: t < ab ? 'joy' : 'happy', pBlush: t < ab ? .8 : 0, pLook: t < ab ? [-.7, -.1] : undefined, pF: t < ab ? -1 : 1,
      hPose: t >= gd && t < W('s22', 'enjoy') + .6 ? 'gasp' : undefined, hMood: t >= gd ? 'joy' : 'happy', hF: -1,
      glowW: show(t, ab - .1, W('s22', 'enjoy') + .6, .4),
    });
  });
  function rankChip(x, y, n, p) {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p));
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><circle r="30" fill="${n === 1 ? PAL.teal : PAL.greyL}"/><circle r="25" fill="${PAL.milk}"/>` + T(0, 14, n === 1 ? '1' : '2', { size: 40, font: 'Fraunces', fill: n === 1 ? C.teal : PAL.grey }) + `</g>`;
  }
  labCut(W('s22', 'needs') - .3, t => {
    const c = camKF(t, [[W('s22', 'needs') - .3, [980, 622, 1.42]], [S('s24'), [960, 630, 1.48]]]);
    const f = W('s22', 'first'), pr = W('s22', 'priority');
    const front = rankChip(LB.nx, 590, 1, prog(t, f - .1, f + .3, Ease.lin)) + rankChip(LB.wx, 590, 2, prog(t, f + .35, f + .75, Ease.lin));
    const vp = vocabP(t, pr, S('s24') + 1);
    return lab(t, c, {
      hPose: t >= f - .3 && t < f + 1.2 ? 'point' : 'clip', hF: -1, glowN: show(t, f - .1, f + 1.2, .3), pLook: t >= f - .2 ? [-.7, .3] : undefined,
      front,
    }) + FX.vocab(V_XY[0], V_XY[1], 'PRIORITY', 'what comes first', ICON.priority(.9), vp, { w: 660 });
  });

  // ═════════ s24–s25: the house of needs on the board ═════════
  labCut(S('s24'), t => {
    const c = camKF(t, [[S('s24'), [1604, 318, 2.3]], [En('s25'), [1604, 318, 2.4]]]);
    const fo = W('s25', 'foundation'), wv = W('s25', 'weather'), bu = W('s25', 'build');
    return lab(t, c, {
      hF: 1, hPose: t >= S('s25') - .2 && t < bu + 1.2 ? 'point' : 'clip', hLook: [.5, -.6], hMood: 'happy',
      bF: 1, bLook: [.4, -.7], bMood: t >= S('s24') + 3.4 && t < S('s25') ? 'excited' : 'happy',
      pLook: [.9, -.6],
    });
  });
  // ═════════ s26–s27: the numbers: one coin, two choices ═════════
  labCut(S('s26'), t => {
    const c = camKF(t, [[S('s26'), [1602, 396, 1.82]], [W('s27', 'so') + .3, [1596, 400, 1.8]]]);
    const co = W('s27', '1'), ch = W('s27', '2'), bo = W('s27', 'both'), so = W('s27', 'so');
    const bp = t >= co - .2 && t < W('s27', 'you') ? 'count' : t >= bo - .4 && t < so ? 'shrug' : 'idle';
    return lab(t, c, {
      bF: t >= so - .3 ? -1 : 1, bPose: bp, bMood: t >= bo - .4 && t < so ? 'skeptic' : 'happy', bLook: t >= so - .3 ? [-.8, .2] : [.4, -.6],
      hF: 1, hLook: [.5, -.5], pLook: [.9, -.5],
    });
  });
  // ═════════ s28: "...needs first." ═════════
  labCut(W('s27', 'so') + .35, t => {
    const c = camKF(t, [[W('s27', 'so') + .35, [926, 702, 2.56]], [S('s29'), [932, 700, 2.62]]]);
    const fi = W('s28', 'first');
    return lab(t, c, { pF: 1, pLook: [.6, -.15], pMood: 'determined', pPose: t >= fi - .15 ? 'raise' : undefined, pLift: .95, pDy: hop(t, fi - .1, .42, 22), hLook: [-.6, .1] });
  });
  // ═════════ s29: Grandpa: a story about God meeting needs for forty years ═════════
  labCut(S('s29'), t => {
    const c = camKF(t, [[S('s29'), [590, 612, 1.38]], [En('s29') + .3, [580, 616, 1.44]]]);
    const st = W('s29', 'story'), lc = W('s29', 'let');
    return lab(t, c, {
      gDy: nod(t, S('s29') + .05, .7), gSmile: true, gLid: t < S('s29') + .8 ? .35 : 0,
      pF: -1, pLook: [-.8, -.05], pMood: t >= st ? 'wonder' : 'happy', pDx: -prog(t, st, st + .6, Ease.io) * 26, pDy: hop(t, lc, .45, 24),
      hF: -1, hLook: [-.8, -.05], hMood: t >= st ? 'wonder' : 'happy', bMood: 'happy',
    });
  });

  // ═════════════════════════════ THE RING WINDOW: Bread from Heaven ═════════════════════════════
  // Episode 1's convention on a frosty morning: Grandpa touches the oak, the rings ripple, the knothole glows and opens into a
  // window; the Bible scenes are painted (no people in them) and letterboxed, the kids' reactions are cut in, and the window
  // closes back into frosty bark. Scripture is on screen in exact KJV words; Grandpa tells the story.
  const KNOT = [1030, 570], RING_COL = PAL.honeyLit, KNOT_COL = PAL.honeyLit;
  const oakScene = (t, c, inner, o = {}) => world(c, [[.4, P('oak_back_fr')], [1, P('oak_tree_fr') + SETS.oakLive(t, { rays: o.rays || 0 }) + SETS.e4.frostLive(t, { x0: -200, x1: 2300, y0: 900, y1: 1060 }) + inner]]);
  // the family at the trunk: Grandpa's paw on the bark keeps the window open; Sammy in his leaf shawl, his breath puffing
  function ringCast(t, o = {}) {
    let s = '';
    s += A('grandpa', t, { x: 600, y: 930, s: .8, pose: 'touch', reach: o.reach !== undefined ? o.reach : prog(t, S('r00') - .2, S('r00') + 1, Ease.io), muffler: 1, look: o.gLook || [.6, -.3], lid: o.gLid !== undefined ? o.gLid : .3, headDy: o.gDy || 0, smile: o.gSmile });
    s += A('hazel', t, { x: 1250, y: 935, s: .95, f: -1, pose: o.hPose || 'hug', look: o.hLook || [1, -.3], mood: o.hMood || 'wonder', headDy: o.hDy || 0 });
    s += A('benny', t, { x: 1430, y: 940, s: .9, f: -1, pose: o.bPose || 'idle', look: o.bLook || [1, -.4], mood: o.bMood || 'surprised' });
    s += A('sammy', t, { x: 1110, y: 935 + (o.pDy || 0), s: 1, f: -1, pose: o.pPose || 'stand', lift: o.pLift !== undefined ? o.pLift : .6, coin: false, shawl: 1, knot: true, breath: 1, shiver: o.shiver || 0, look: o.pLook || [1, -.6], mood: o.pMood || 'wonder', tilt: o.pTilt || 0, gasp: o.pGasp || 0 });
    if (o.glow > 0) s += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="700" ry="520" fill="url(#stGlow)" opacity="${f2(o.glow * .5)}"/>`;
    return s;
  }
  const knotLight = (g = 1) => g <= 0 ? '' : `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="70" ry="88" fill="${KNOT_COL}" opacity="${f2(g)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="260" ry="300" fill="url(#stGlow)" opacity="${f2(g)}"/>`;
  // a reaction at the glowing window, inside the letterbox
  function windowReaction(t, c, o = {}, ui = '') {
    const inner = ringCast(t, { glow: 1, ...o }) + knotLight(1) + (o.extra || '');
    return oakScene(t, c, inner, { rays: 1 }) + `<rect width="1920" height="1080" fill="#2a1a08" opacity=".14"/>` + ui + FX.letterbox(1);
  }
  // the painted scenes (plate + Live layer in one camera)
  const manna = t => t < S('r04') ? .35 * prog(t, S('r02') + 1.8, S('r02') + 2.6, Ease.lin) : .35 + .65 * prog(t, S('r04') + .3, S('r04') + 1.2, Ease.lin);
  const PAINT = {
    camp: (t, o) => P('rw_e4camp') + RW.e4CampLive(t, { flap: o.flap !== undefined ? o.flap : .4 + .6 * prog(t, S('r04'), S('r04') + 2.5), glitter: manna(t) }),
    gather: (t, o) => P('rw_e4gather') + RW.e4GatherLive(t, { fill: o.fill !== undefined ? o.fill : 1, bowls: o.bowls !== undefined ? o.bowls : 1, fall: o.fall }),
    robe: (t, o) => P('rw_e4robe') + RW.e4RobeLive(t, { glint: o.glint, bird: o.bird !== undefined ? o.bird : 0 }),
    illum: (t) => P('rw_illumA') + RW.illuminatedLive(t),
  };
  // the paintings are exactly one frame big: keep the camera on the painting (inside the letterbox bars)
  const rwc = c => { const z = c[2], hx = 960 / z, hy = 430 / z; return [clamp(c[0], hx, 1920 - hx), clamp(c[1], hy, 1080 - hy), z]; };
  const paint = (t, name, c, extra = '', o = {}) => world(rwc(c), [[1, PAINT[name](t, o) + extra]]);

  // ───────── the window's words: cream cards, dark ink ─────────
  const VERSE_Y = 826;
  const verse = (text, ref, p, hl, o = {}) => FX.verse(960, o.y || VERSE_Y, o.w || 1440, text, ref, p, hl, { size: o.size || 46, wrap: o.wrap });
  function kidCard(x, y, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 42, w = Math.min(o.maxW || 1300, textW(text, size, 'Nunito', 900) + 110);
    return FX.parch(x, y, w, size + 54, T(0, size * .36, text, { size, fill: C.title, max: w - 70 }), p, { rot: o.rot || 0, _frame: { col: PAL.sageDk } });
  }
  function nameTag(x, y, text, p, pt) {
    if (p <= 0) return '';
    const size = 38, w = textW(text, size, 'Fraunces', 700) + 56, k = popScale(p);
    let s = '';
    if (pt) s += `<g opacity="${f2(clamp(p * 2))}"><path d="M${f1(x + 3)} ${f1(y + 4)} L${f1(pt[0] + 3)} ${f1(pt[1] + 4)}" stroke="${C.shadow}" stroke-width="5" opacity=".3"/><path d="M${f1(x)} ${f1(y)} L${f1(pt[0])} ${f1(pt[1])}" stroke="${PAL.milk}" stroke-width="5"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="10" fill="${C.frame}"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="4.5" fill="${PAL.milk}"/></g>`;
    return s + `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${pill(w, 64, { band: 5 })}${T(0, 13, text, { size, font: 'Fraunces', weight: 700, fill: C.title })}</g>`;
  }
  function placeCard(title, sub, p, x = 330, y = 220) {
    if (p <= 0) return '';
    const w = Math.max(textW(title, 46, 'Fraunces', 700), textW(sub, 34, 'Nunito', 800)) + 80;
    return FX.parch(x - 165 + w / 2, y, w, 128, T(0, -6, title, { size: 46, font: 'Fraunces', weight: 700, fill: C.title }) + T(0, 40, sub, { size: 34, weight: 800, fill: C.teal }), p, { rot: -1, _frame: { col: PAL.woodDk } });
  }
  // a chip with an icon on its left: the learning graphics of the window (house = NEED, star = WANT, as in the Seed Lab)
  function iconChip(x, y, icon, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 40, w = textW(text, size, 'Nunito', 900) + 150, k = popScale(Math.min(1, p));
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(clamp(p * 2))}">${pill(w, 92, { band: 6, col: o.col })}<g transform="translate(${f1(-w / 2 + 56)} 0)">${icon}</g>${T(38, size * .36, text, { size, fill: o.ink || C.title })}${o.strike ? `<path d="M${f1(-w / 2 + 24)} 4H${f1(-w / 2 + 24 + (w - 48) * clamp(o.strike))}" stroke="${PAL.coralDk}" stroke-width="7" stroke-linecap="round"/>` : ''}</g>`;
  }
  const noSign = (s = 1) => `<g transform="scale(${s})"><circle r="26" fill="none" stroke="${PAL.coralDk}" stroke-width="7"/><path d="M-18 -18L18 18" stroke="${PAL.coralDk}" stroke-width="7" stroke-linecap="round"/></g>`;
  const heartIcon = (s = 1) => `<g transform="scale(${s})"><circle r="34" fill="${PAL.roseLit}"/>${heart(0, 2, 20, PAL.coral)}</g>`;

  // ───────── r00: Grandpa touches the frosty bark; the rings ripple; the knothole glows ─────────
  trans(S('r00'), 'fade', 1.0);
  cut(S('r00'), t => {
    const lt = t - S('r00'), glow = prog(lt, 2.1, 3.3, Ease.sine);
    let inner = ringCast(t, { glow, pMood: lt < 1.4 ? 'happy' : 'wonder', hMood: lt < 1.4 ? 'happy' : 'wonder', bMood: lt < 1.4 ? 'happy' : 'surprised', pLook: [-.9, -.4], hLook: [-.9, -.3], bLook: [-.9, -.3], pDy: hop(t, S('r00') + 2.35, .4, 20) });
    for (let k = 0; k < 5; k++) { const a = lt - .4 - k * .35 - (k > 2 ? .85 : 0); if (a < 0 || a > 2.6) continue; const r = 30 + a * 260; inner += `<ellipse cx="880" cy="${KNOT[1] + 40}" rx="${f1(r)}" ry="${f1(r * 1.2)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(8 * (1 - a / 2.6))}" opacity="${f2(.75 * (1 - a / 2.6))}"/>`; }
    if (glow > 0) inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(58 + glow * 6)}" ry="${f1(74 + glow * 6)}" fill="${KNOT_COL}" opacity="${f2(glow)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(160 + glow * 80)}" ry="${f1(190 + glow * 80)}" fill="url(#stGlow)" opacity="${f2(glow * .9)}"/>`;
    const c = camKF(t, [[S('r00'), [900, 640, 1.2]], [En('r00'), [980, 600, 1.38, Ease.sine]]]);
    return oakScene(t, c, inner, { rays: .6 }) + FX.segCard('The Ring Window', 'Bread from Heaven', prog(t, S('r00') + .2, S('r00') + 3.0, Ease.lin));
  });
  // ───────── r01: counting back through the rings ─────────
  function forelegV2() {
    const SK = '#aaa47c', LT = '#bfba93', DK = '#8b8562', NAIL = '#efe4c8', NAILDK = '#d6c6a1';
    const leg = 'M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z', paw = 'M-80 -56 C-70 -110 70 -110 84 -56Z';
    let g = fill(leg, SK) + split(leg, poly([[30, -70], [140, -70], [140, 270], [50, 270]]), DK) + split(leg, poly([[-140, -70], [-80, -70], [-110, 270], [-140, 270]]), LT);
    g += [[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="${LT}"/><path d="M${x - 26} ${y} q26 22 52 0 q-26 10 -52 0z" fill="${DK}" opacity=".7"/>`).join('');
    g += fill(paw, '#a29c74') + split(paw, poly([[-90, -78], [90, -78], [90, -50], [-90, -50]]), DK);
    g += [-44, 0, 44].map(x => fill(`M${x - 14} -96 L${x} -136 L${x + 14} -96Z`, NAIL) + fill(`M${x} -136 L${x + 14} -96 L${x + 4} -96Z`, NAILDK)).join('');
    // the end of his striped muffler hangs over the wrist
    g += `<path d="M-96 180 L96 160 L104 214 L-92 236Z" fill="${PAL.honey}"/><path d="M-60 176 L-52 230 M0 170 L8 224 M56 164 L64 218" stroke="${PAL.milk}" stroke-width="12" opacity=".8"/>`;
    return `<g transform="translate(470 900) rotate(-38)">${g}</g>`;
  }
  // a ring label: an icon and words on a cream pill, top centre (one at a time)
  function ringLabel(l, p, ic) {
    if (p <= 0) return '';
    const size = fitSize(l, 900, 46, 'Fraunces', 700), w = textW(l, size, 'Fraunces', 700) + 190;
    return `<g opacity="${f2(p)}" transform="translate(960 176) scale(${f2(.92 + .08 * p)})">${pill(w, 104, { band: 8 })}<g transform="translate(${f1(-w / 2 + 70)} 0)">${ic}</g>${T(48, size * .35, l, { size, font: 'Fraunces', weight: 700, fill: C.title })}</g>`;
  }
  const snowIc = `<g stroke="${PAL.slate}" stroke-width="5" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -26V26M-8 -18L0 -26L8 -18M-8 18L0 26L8 18"/>`).join('')}</g>`;
  const sunIc = `<circle r="17" fill="${PAL.honey}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path transform="rotate(${a})" d="M0 -24V-32" stroke="${PAL.ochre}" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
  const duneIc = `<path d="M-34 14Q-14 -14 6 6Q20 -8 34 14Z" fill="${PAL.ochre}"/><path d="M-34 14Q-14 -14 6 6Q20 -8 34 14" fill="none" stroke="${PAL.ochreDk}" stroke-width="3"/><circle cx="20" cy="-18" r="8" fill="${PAL.honey}"/>`;
  cut(S('r01'), t => {
    const c = camKF(t, [[S('r01'), [900, 560, 1.0]], [W('r01', 'but') - .1, [960, 548, 1.12]]]);
    let inner = P('bark_fr') + RW.barkLive(t, S('r01') + 4.2, .5 + .2 * prog(t, S('r01'), W('r01', 'but'))) + forelegV2();
    const ui = ringLabel('past more frosty winters than anyone can remember', show(t, W('r01', 'frosty') - .5, W('r01', 'but') + .2, .35), snowIc);
    return world(c, [[1, inner]]) + ui + FX.vignette(.9);
  });
  cut(W('r01', 'but') - .1, t => {
    const a = W('r01', 'but') - .1, d = W('r01', 'desert');
    const c = camKF(t, [[a, [990, 548, 1.18]], [W('r01', 'way') - .2, [1010, 540, 1.3]], [En('r01') + .3, [1040, 520, 1.5]]]);
    let inner = P('bark_fr') + RW.barkLive(t, W('r01', 'way') - .3, .7 + .3 * prog(t, a, En('r01')));
    let ui = ringLabel('way back…', show(t, W('r01', 'way') - .3, W('r01', 'to') - .35, .3), `<g transform="scale(.9)">${RW.petals ? '' : ''}</g>` + `<path d="M22 -14A26 26 0 1 0 22 14" fill="none" stroke="${C.teal}" stroke-width="6" stroke-linecap="round"/><path d="M14 -24L24 -14L12 -6" fill="none" stroke="${C.teal}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
    ui += ringLabel('to a place with no winter at all', show(t, W('r01', 'to') - .3, d - .3, .3), sunIc);
    ui += ringLabel('A desert.', show(t, d - .25, En('r01') + 1.2, .3), duneIc);
    return world(c, [[1, inner]]) + ui + FX.vignette(.9);
  });
  // ───────── r02: the knothole becomes a window onto the desert camp at dawn ─────────
  cut(S('r02'), t => {
    const lt = t - S('r02'), p = clamp(lt / 2.6), k = lerp(1.5, 2.6, Ease.in(p));
    let s = world([1040, 520, k], [[1, P('bark_fr') + RW.barkLive(t, null, .9)]]);
    const rx = lerp(200, 1500, Ease.in(p)) * k / 1.25 * .52, ry = lerp(245, 1500, Ease.in(p)) * k / 1.25 * .52, id = uid('c4w');
    s += `<clipPath id="${id}"><ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath>`;
    s += `<g clip-path="url(#${id})">${paint(t, 'camp', [960, 560, lerp(1.25, 1.05, p)])}</g>`;
    s += `<ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(26 * (1 - p) + 4)}" opacity=".9"/>`;
    return s + FX.letterbox(prog(lt, 1.6, 3.4, Ease.io));
  });
  // ───────── r03: the wilderness: no farms, no shops, no Trading Post ─────────
  cut(S('r03'), t => {
    const c = camKF(t, [[S('r03'), [960, 560, 1.05]], [W('r03', 'now'), [1000, 566, 1.08]], [En('r03') + .3, [1080, 600, 1.16]]]);
    const pc = show(t, W('r03', 'wilderness') - .5, En('r03') + .3);
    const fa = W('r03', 'farms'), sh = W('r03', 'shops'), tr = W('r03', 'trading');
    const out = 1 - prog(t, En('r03') + .1, En('r03') + .4, Ease.lin);
    let ui = placeCard('The Wilderness', 'after leaving Egypt', pc);
    ui += iconChip(520, 870, noSign(), 'farms', prog(t, fa - .25, fa + .15, Ease.lin) * out);
    ui += iconChip(960, 870, noSign(), 'shops', prog(t, sh - .25, sh + .15, Ease.lin) * out);
    ui += iconChip(1420, 870, noSign(), 'Trading Post', prog(t, tr - .25, tr + .15, Ease.lin) * out);
    return paint(t, 'camp', c) + ui + FX.letterbox(1);
  });
  // ───────── r04: bread from heaven every morning: manna (Exodus 16:31) ─────────
  cut(S('r04'), t => {
    const c = rwc(camKF(t, [[S('r04'), [1080, 600, 1.16]], [W('r04', 'like') - .7, [1100, 700, 1.36]]]));
    const mt = show(t, W('r04', 'called') - .1, W('r04', 'like'));
    return paint(t, 'camp', c) + nameTag(760, 300, 'manna', mt, toScr(c, [980, 800])) + FX.letterbox(1);
  });
  cut(W('r04', 'like') - .7, t => {
    const a = W('r04', 'like') - .7, c = camKF(t, [[a, [1040, 760, 1.5]], [En('r04') + .3, [1000, 780, 1.62]]]);
    const w = W('r04', 'like'), vp = prog(t, w - .6, w - .1, Ease.lin), hl = sung(t, 'r04', 'like', 15);
    return paint(t, 'camp', c) + verse('"like coriander seed, white; and the taste of it was like wafers made with honey."', 'Exodus 16:31', vp, hl) + FX.letterbox(1);
  });
  // ───────── r05: Sammy: "Honey wafers... from the SKY?! Every morning?" ─────────
  cut(S('r05'), t => {
    const sky = W('r05', 'sky');
    const c = camKF(t, [[S('r05'), [1120, 800, 2.0]], [En('r05') + .3, [1116, 796, 2.1]]]);
    return windowReaction(t, c, { pMood: t >= sky - .3 ? 'excited' : 'wonder', pGasp: t >= sky - .3 && t < sky + .8 ? 1 : 0, pPose: t >= sky - .2 && t < W('r05', 'every') ? 'raise' : 'stand', pLift: .9, pDy: hop(t, sky - .15, .45, 30), pLook: [-.9, -.5], hLook: [-.6, .1], hMood: 'happy' });
  });
  // ───────── r06: every morning; he that gathered much had nothing over (Exodus 16:18) ─────────
  cut(S('r06'), t => {
    const c = camKF(t, [[S('r06'), [1000, 560, 1.08]], [W('r06', 'he') - .5, [1040, 590, 1.14]]]);
    return paint(t, 'camp', c, '', { flap: 1 }) + FX.letterbox(1);
  });
  cut(W('r06', 'he') - .5, t => {
    const a = W('r06', 'he') - .5, c = camKF(t, [[a, [960, 540, 1.04]], [S('r07'), [990, 580, 1.12]]]);
    const vp = prog(t, a + .1, a + .5, Ease.lin), hl = sung(t, 'r06', 'he', 15);
    return paint(t, 'gather', c, '', { fill: prog(t, a, S('r07'), Ease.sine), bowls: 0, fall: true }) + verse('"he that gathered much had nothing over, and he that gathered little had no lack."', 'Exodus 16:18', vp * (1 - prog(t, S('r07') - .4, S('r07'), Ease.lin)), hl, { y: 292 }) + FX.letterbox(1);
  });
  // ───────── r07: the measuring bowls fill, each just to the brim ─────────
  cut(S('r07'), t => {
    const a = S('r07'), c = camKF(t, [[a, [960, 820, 1.34]], [En('r07'), [960, 850, 1.44]]]);
    return paint(t, 'gather', c, '', { fill: 1, bowls: prog(t, a + .4, a + 4.0, Ease.lin), fall: false }) + FX.letterbox(1);
  });
  // ───────── r08: Hazel, hushed: "Not a feast. Not a parade. Just... enough." ─────────
  cut(S('r08'), t => {
    const c = camKF(t, [[S('r08'), [1370, 800, 2.2]], [En('r08') + .3, [1374, 798, 2.28]]]);
    const en = W('r08', 'enough'), kp = prog(t, en - .2, en + .25, Ease.lin);
    return windowReaction(t, c, { hPose: 'hug', hMood: t >= en - .2 ? 'happy' : 'wonder', hLook: [-.9, -.4], pLook: [.7, -.2], pMood: 'happy', bLook: [-.9, -.3], bMood: 'happy' }, kidCard(960, 236, 'Just… enough.', kp));
  });
  // ───────── r09: forty years later: "Thy raiment waxed not old upon thee" (Deuteronomy 8:4) ─────────
  cut(S('r09'), t => {
    const c = camKF(t, [[S('r09'), [870, 764, 1.84]], [W('r09', '40') - .6, [880, 760, 1.92]]]);
    return windowReaction(t, c, { gSmile: true, gLid: .15, gLook: [.5, -.35], gDy: nod(t, S('r09') + .1, .7), pLook: [-.8, -.2], pMood: 'happy' });
  });
  const fortyLater = (t, a, b) => { const p = show(t, a, b); return p > 0 ? `<g opacity="${f2(p)}"><ellipse cx="968" cy="550" rx="560" ry="96" fill="${C.shadow}" opacity=".18"/><ellipse cx="960" cy="540" rx="560" ry="96" fill="${PAL.milk}" opacity=".92"/><ellipse cx="960" cy="540" rx="546" ry="84" fill="none" stroke="${PAL.ochre}" stroke-width="2.5" opacity=".8"/>${T(960, 562, 'Forty years later…', { size: 70, font: 'IM Fell English', weight: 400, fill: C.title, italic: true })}</g>` : ''; };
  cut(W('r09', '40') - .6, t => {
    const a = W('r09', '40') - .6, lt = t - a, x = prog(lt, .1, 1.1, Ease.io);
    let s = x < 1 ? paint(t, 'camp', [1000, 560, 1.1 + lt * .02], '', { flap: 1 }) : '';
    if (x > 0) s += `<g opacity="${f2(x)}">${paint(t, 'robe', camKF(t, [[a, [960, 630, 1.04]], [S('r10'), [960, 640, 1.06]]]), '', { glint: 0 })}</g>`;
    for (let k = 0; k < 6; k++) { const q = lt - k * .22; if (q < 0 || q > 1.8) continue; s += `<circle cx="960" cy="540" r="${f1(q * 760)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(22 * (1 - q / 1.8))}" opacity="${f2(.5 * (1 - q / 1.8))}"/>`; }
    const th = W('r09', 'thy'), vp = prog(t, th - .6, th - .1, Ease.lin), hl = sung(t, 'r09', 'thy', 15);
    return s + fortyLater(t, a + .3, W('r09', 'moses') + .2) + verse('"Thy raiment waxed not old upon thee, neither did thy foot swell, these forty years."', 'Deuteronomy 8:4', vp, hl) + FX.letterbox(1);
  });
  // ───────── r10–r11: "What's raiment?" "Clothes." ─────────
  cut(S('r10'), t => {
    const cl = W('r11', 'clothes'), c = camKF(t, [[S('r10'), [930, 770, 1.5]], [W('r11', 'god') - .1, [910, 774, 1.56]]]);
    const kp = prog(t, cl - .15, cl + .3, Ease.lin);
    return windowReaction(t, c, {
      pPose: t < S('r11') ? 'think' : 'stand', pMood: t < S('r11') ? 'think' : 'happy', pTilt: t < S('r11') ? -6 : 0, pLook: t < S('r11') ? [-.9, -.3] : [-.9, -.1],
      gLook: t >= S('r11') - .3 ? [.9, .05] : [.6, -.3], gSmile: t >= S('r11'), gLid: 0, gDy: nod(t, cl, .6),
    }, kidCard(960, 236, 'Raiment means clothes.', kp));
  });
  // ───────── r11–r12: forty years, and their clothes never wore out (the robe on the tent peg; a sparrow hops on) ─────────
  cut(W('r11', 'god') - .1, t => {
    const a = W('r11', 'god') - .1, g0 = S('r12') + 3.2;
    const c = camKF(t, [[a, [960, 560, 1.12]], [S('r12') + .3, [990, 540, 1.3]], [En('r12') + .3, [1010, 520, 1.48]]]);   // the peg (and the sparrow) and the hem stay in
    const glint = prog(t, g0 - .1, g0 + 1.4, Ease.lin), bird = prog(t, S('r12') + .6, S('r12') + 2.4, Ease.lin);
    return paint(t, 'robe', c, '', { glint: glint > 0 && glint < 1 ? glint : 0, bird }) + FX.letterbox(1);
  });
  // ───────── r13: "God cares about... clothes?" ─────────
  cut(S('r13'), t => {
    const c = camKF(t, [[S('r13'), [1110, 800, 2.1]], [En('r13') + .4, [1106, 804, 2.2]]]);
    return windowReaction(t, c, { pPose: 'think', pMood: 'wonder', pTilt: -8, pLook: [-.9, -.4], hLook: [-.7, 0], hMood: 'happy' });
  });
  // ───────── r14: every need: food, water, warmth; not every shiny thing ─────────
  cut(W('r14', 'god') - .25, t => {
    const a = W('r14', 'god') - .25, c = camKF(t, [[a, [820, 740, 1.34]], [W('r14', 'not') - .4, [860, 744, 1.4]]]);
    const fo = W('r14', 'food'), wa = W('r14', 'water'), wm = W('r14', 'warmth');
    const out = 1 - prog(t, W('r14', 'not') - .7, W('r14', 'not') - .4, Ease.lin);
    let ui = iconChip(500, 236, `<g transform="scale(.82)">${ICON.seedcake(1)}</g>`, 'food', prog(t, fo - .2, fo + .2, Ease.lin) * out);
    ui += iconChip(960, 236, `<g transform="translate(0 18)">${PROP.waterCup(0, 0, .62, { t })}</g>`, 'water', prog(t, wa - .2, wa + .2, Ease.lin) * out);
    ui += iconChip(1420, 236, `<g transform="translate(0 -26) scale(.9)">${PROP.scarf(0, 0, .4, { t, kind: 'cozy' })}</g>`, 'warmth', prog(t, wm - .2, wm + .2, Ease.lin) * out);
    return windowReaction(t, c, { gSmile: true, gLid: .1, gLook: [.9, -.05], gDy: nod(t, W('r14', 'needed') - .1, .7), pLook: [-.9, -.1], pMood: 'happy', hLook: [-.8, -.1] }, ui);
  });
  cut(W('r14', 'not') - .4, t => {
    const a = W('r14', 'not') - .4, c = camKF(t, [[a, [960, 820, 1.3]], [S('r15'), [960, 836, 1.36]]]);
    // the shiny things they might have wanted: a star that dims on "shiny", while the full bowls stay
    const sh = W('r14', 'shiny'), sp = prog(t, a + .1, a + .5, Ease.lin), dim = prog(t, sh, W('r14', 'wanted') + .2, Ease.lin);
    const star = sp > 0 ? `<g transform="translate(1500 300) scale(${f2(popScale(sp) * 1.3)})" opacity="${f2(1 - .65 * dim)}">${ICON.want(1)}</g>` + (dim > 0 ? `<path d="M1438 238L1562 362" stroke="${PAL.coralDk}" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - dim))}"/>` : '') : '';
    return paint(t, 'gather', c, '', { fill: 1, bowls: 1, fall: false }) + star + FX.letterbox(1);
  });
  // ───────── r15: Benny: "So God put needs first too." ─────────
  cut(S('r15'), t => {
    const c = camKF(t, [[S('r15'), [1420, 784, 2.3]], [En('r15') + .3, [1424, 786, 2.4]]]);
    const fi = W('r15', 'too'), kp = prog(t, W('r15', 'needs') - .1, W('r15', 'needs') + .3, Ease.lin);
    return windowReaction(t, c, { bMood: 'happy', bPose: t >= W('r15', 'needs') - .2 ? 'point' : 'idle', bLook: [-.9, -.2], hLook: [.7, -.1], hMood: 'happy' }, iconChip(960, 236, ICON.priority(.62), 'Needs first', kp));
  });
  // ───────── r16–r17: the illuminated page: 1 Timothy 6:8, lit word by word, then what it means ─────────
  const TIM = 'nd having food and raiment let us be therewith content.';
  const ILLUM_G = 'saturate(0.86)';                // the page's gold border runs hot under the style-2 grade: trimmed here
  cut(S('r16'), t => {
    const p = prog(t, S('r16') + .2, S('r16') + 1.6, Ease.lin), hl = sung(t, 'r17', 'and', 10);
    const c = camKF(t, [[S('r16'), [960, 540, 1.0]], [W('r17', 'that') - .3, [960, 540, 1.04]]]);
    return { svg: paint(t, 'illum', c, RW.illuminatedText({ text: TIM, ref: '1 Timothy 6:8', p, hl, size: 66 })) + FX.letterbox(1), grade: ILLUM_G };
  });
  cut(W('r17', 'that') - .3, t => {
    const a = W('r17', 'that') - .3, m = prog(t, a + .1, a + .6, Ease.lin), TX = RW.ILLUM.text;
    const lines = ['If we have food to eat', 'and clothes to wear,', 'we can be happy and thankful.'];
    const meaning = m > 0 ? `<g opacity="${f2(m)}">` + lines.map((l, i) => T(TX.x + TX.w / 2, TX.y + TX.h / 2 - 66 + i * 84, l, { size: 60, fill: C.title, max: TX.w - 60 })).join('') + `</g>` : '';
    const page = `<g opacity="${f2(1 - m)}">${RW.illuminatedText({ text: TIM, ref: '1 Timothy 6:8', p: 1, hl: 1, size: 66 })}</g>` + meaning;
    return { svg: paint(t, 'illum', camKF(t, [[a, [960, 540, 1.04]], [S('r18'), [960, 540, 1.07]]]), page) + FX.letterbox(1), grade: ILLUM_G };
  });
  // ───────── r18–r19: VIRTUE SPOTLIGHT: PRUDENCE ─────────
  cut(S('r18'), t => {
    const c = camKF(t, [[S('r18'), [960, 560, 1.06]], [W('r19', 'needs') - .3, [960, 580, 1.12]]]);
    const bp = prog(t, S('r18') + .3, S('r18') + .9, Ease.lin) * (1 - prog(t, W('r19', 'needs') - .6, W('r19', 'needs') - .3, Ease.lin));
    const wc = prog(t, W('r19', 'wisely') - .2, W('r19', 'wisely') + .3, Ease.lin) * (1 - prog(t, W('r19', 'needs') - .6, W('r19', 'needs') - .3, Ease.lin));
    return paint(t, 'gather', c, '', { fill: 1, bowls: 1, fall: false }) + `<rect width="1920" height="1080" fill="#2a1a08" opacity="${f2(.18 * bp)}"/>` + FX.badge(960, 470, 'VIRTUE SPOTLIGHT', 'PRUDENCE', bp, t)
      + kidCard(960, 870, 'choosing wisely and carefully', wc, { size: 40 }) + FX.letterbox(1);
  });
  // ───────── r19–r20: needs first, a want or two, a thankful heart; then the window closes into frosty bark ─────────
  cut(W('r19', 'needs') - .3, t => {
    const a = W('r19', 'needs') - .3, z = S('r20'), lt = t - z;
    const close = prog(lt, .1, 1.6, Ease.io), bloom = env(lt, .1, 1.3, .35, .8);
    const c = camKF(t, [[a, [1000, 760, 1.5]], [z, [1010, 740, 1.42]], [En('r20'), [980, 640, 1.16]]]);
    const out = 1 - prog(lt, .2, .6, Ease.lin);
    const n = W('r19', 'needs'), w = W('r19', 'want'), h = W('r19', 'heart');
    let ui = iconChip(470, 236, ICON.need(.62), 'Needs first', prog(t, n - .2, n + .2, Ease.lin) * out);
    ui += iconChip(960, 236, ICON.want(.62), 'a want or two', prog(t, w - .2, w + .2, Ease.lin) * out);
    ui += iconChip(1450, 236, heartIcon(.9), 'a thankful heart', prog(t, h - .2, h + .2, Ease.lin) * out);
    // the close: the knothole's glow blooms softly, then fades; the rings draw back in; the letterbox lifts
    const g = Math.max(0, 1 - close) + .4 * bloom;
    let inner = ringCast(t, { glow: g, gSmile: true, gLid: .2, gLook: [.6, -.2], reach: 1 - .6 * prog(lt, .8, 1.9, Ease.io), pMood: 'happy', pLook: lt > .8 ? [-.6, 0] : [-.9, -.4], hMood: 'happy', hLook: [-.8, -.2], bMood: 'happy', bLook: [-.8, -.2] }) + knotLight(g);
    for (let k = 0; k < 4; k++) { const q = lt - .15 - k * .3; if (q < 0 || q > 1.6) continue; const r = 420 - q * 240; inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(r)}" ry="${f1(r * 1.15)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(6 * (1 - q / 1.6))}" opacity="${f2(.6 * (1 - q / 1.6))}"/>`; }
    const dim = .14 * (1 - prog(lt, .6, 1.6, Ease.lin));
    return oakScene(t, c, inner, { rays: Math.max(.3, 1 - close) }) + `<rect width="1920" height="1080" fill="#2a1a08" opacity="${f2(dim)}"/>` + ui + FX.letterbox(1 - prog(lt, .7, 1.8, Ease.io));
  });
})();
