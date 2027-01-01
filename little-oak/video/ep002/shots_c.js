// EP002 shot list, part C: THE SEED LAB (the Great Little Oak Trading Game, the six traits of money) and
// THE RING WINDOW (Joseph's brothers and the silver in the sacks). Beats s00–s37, r00–r24.
(function () {
  'use strict';

  // ───────── style 2 (folk-modern): this file's own cards, pills, chips and small props ─────────
  // Flat colour planes, no outlines, light from the upper left. Cards are the engine's printed cards (cream face, flat
  // teal key frame, acorn knots, flat offset shadow: engine/v2/fx.js); pills and chips use the same parts at a small
  // size. All of it runs only when STYLE_V2: style 1 draws exactly as before (NS / K below return style 1's values).
  const V = STYLE_V2 ? (() => {
    const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, { rect, poly, fill, split } = GEO;
    const C = { ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', shadow: '#3a2117', frame: PAL.tealDk };
    const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
    // the engine's printed card centred on (0,0), drawn at full size (o: col, T, r, face, knots, keys)
    const card = (w, h, o = {}) => FX.parch(0, 0, w, h, '', 1, { _raw: true, _frame: o });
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
    // a cloud of discs as one path (flat fills and shade splits)
    const discs = list => list.map(([x, y, r]) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`).join('');
    // style-1 text colours of this file, mapped to the style-2 palette (ink, deep brown or deep teal on cream)
    const KC = { '#6b3f12': C.title, '#5a3412': C.title, '#7a3d0a': C.brown, '#3b2719': C.ink, '#a8483a': PAL.vermDk, '#c4553d': PAL.vermDk, '#3f7a3a': PAL.mossDk, '#2a7a4a': PAL.mossDk, '#2a86b8': C.teal };
    return { PAL, dk, lit, lune, rect, poly, fill, split, C, rr, card, pill, discs, KC };
  })() : null;
  const K = c => (V && V.KC[c]) || c;              // a text colour in the current style
  const NS = STYLE_V2 ? false : undefined;          // txt() stroke: style 2 prints text flat (no outline)

  // ═════════════════════════════ THE SEED LAB ═════════════════════════════
  // Layout (lab world coordinates; the bench top is y 760, characters behind it stand at y ~800).
  // The three players stand side by side (Grandpa, Sammy on the bench, Hazel); Benny hosts beside the board.
  const LB = { gx: 280, gy: 800, gs: .8, px: 715, py: 762, hx: 880, hy: 800, bx: 1050, by: 806, board: [1470, 372], bw: 740, bh: 450 };
  const BOARD_IN = { w: LB.bw - 36, h: LB.bh - 36 };
  const CHALK = '#f4f1e6', CHALK_GOLD = '#ffe08a', CHALK_BLUE = '#bfe6ff', CHALK_PINK = '#f6c6c0';
  const SUB = { durable: "doesn't rot", portable: 'easy to carry', divisible: 'makes change', uniform: 'all the same', limited: "can't make more", accepted: 'everyone agrees' };
  const TBEAT = { durable: 's21', portable: 's23', divisible: 's25', uniform: 's29', limited: 's30', accepted: 's33' };
  const TWORD = { durable: 'durable', portable: 'portable', divisible: 'divisible', uniform: 'uniform', limited: 'limited', accepted: 'accept' };
  const traitPop = n => S(TBEAT[n]) + .2;           // the pop sfx sits on the spoken number
  const traitWord = n => W(TBEAT[n], TWORD[n]);
  const FLIP = () => S('s20') + 3.2;                 // the board flips to the six-traits chart (flip sfx)

  function labScene(t, c, back, front = '') { return world(c, [[.85, P('lab_back')], [1, back + P('lab_bench') + front]]); }
  // chalk lettering, fitted to a width, revealed left to right like a hand writing it
  function chalk(x, y, s, size, reveal, o = {}) {
    if (reveal <= 0) return '';
    const fam = o.font || 'Patrick Hand', wt = o.wt || 400;
    const sz = o.max ? fitSize(s, o.max, size, fam, wt) : size;
    const w = textW(s, sz, fam, wt) + 16, anchor = o.anchor || 'middle';
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const txt0 = `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}" fill="${o.col || CHALK}" opacity=".94"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
    if (reveal >= 1) return txt0;
    const id = uid('ckc');
    return `<clipPath id="${id}"><rect x="${f1(x0 - 8)}" y="${f1(y - sz * 1.1)}" width="${f1((w + 16) * clamp(reveal))}" height="${f1(sz * 1.6)}"/></clipPath><g clip-path="url(#${id})">${txt0}</g>`;
  }
  const chalkLine = (d, reveal = 1, w = 5, col = CHALK) => reveal <= 0 ? '' : `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity=".9" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(reveal)))}"/>`;
  // a chalk check mark
  const chalkTick = (x, y, s, p) => p <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">${chalkLine('M-22 2 L-6 18 L24 -20', p, 9, '#c8f0a8')}</g>`;

  // ───────── the game-show chalkboard ─────────
  // marquee bulbs around the frame light up one after another (bulbs sfx), then glow softly (no blinking)
  function marquee(t) {
    const on = t - (S('s00') + .7), w = LB.bw, h = LB.bh, n = 26; let s = '';
    if (t > FLIP() + .25) return '';
    const pts = [];
    for (let i = 0; i < n; i++) { const u = i / n, per = 2 * (w + h), d = u * per; let x, y; if (d < w) { x = -w / 2 + d; y = -h / 2 + 9; } else if (d < w + h) { x = w / 2 - 9; y = -h / 2 + (d - w); } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); y = h / 2 - 9; } else { x = -w / 2 + 9; y = h / 2 - (d - 2 * w - h); } pts.push([x, y]); }
    pts.forEach(([x, y], i) => {
      const k = clamp((on - i * .03) / .15);
      if (STYLE_V2) {   // flat bulbs: a honey disc with a cream lit spot when on, a dark socket when off; a soft stGlow
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${k > .5 ? V.PAL.honeyLit : V.PAL.woodDk}"/>` + (k > .5 ? `<circle cx="${f1(x - 2.2)}" cy="${f1(y - 2.2)}" r="2.6" fill="${V.PAL.milk}"/>` : '');
        if (k > 0) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#stGlow)" opacity="${f2(k * (.55 + .12 * Math.sin(t * 1.3 + i)))}"/>`;
        return;
      }
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6.5" fill="${k > .5 ? '#ffe9a0' : '#8a6a3a'}" stroke="${OUT}" stroke-width="2"/>`; if (k > 0) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#gGlow)" opacity="${f2(k * (.55 + .12 * Math.sin(t * 1.3 + i)))}"/>`;
    });
    return s;
  }
  // corner positions of the barter triangle (board-local): Sammy top, Hazel bottom-right, Grandpa bottom-left
  const TRI = { c: [-150, 34], r: 134 };
  const triPts = () => [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [TRI.c[0] + TRI.r * Math.cos(a), TRI.c[1] + TRI.r * Math.sin(a)]; });
  function triCorners(t, k) {
    if (k <= 0) return '';
    const [ps, ph, pg] = triPts();
    const item = (x, y, svg, name, lx, ly, anchor) => `<g opacity="${f2(k)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="42" fill="#3a5a48" stroke="${CHALK}" stroke-width="3" opacity=".9"/>${svg}${chalk(lx, ly, name, 34, 1, { anchor })}</g>`;
    let s = '';
    s += item(ps[0], ps[1], PROP.acornPile(ps[0], ps[1] + 24, .3, 3), 'Sammy', ps[0] + 54, ps[1] + 12, 'start');
    s += item(ph[0], ph[1], PROP.berryBasket(ph[0], ph[1] + 32, .3), 'Hazel', ph[0], ph[1] + 80, 'middle');
    s += item(pg[0], pg[1], PROP.featherBundle(pg[0], pg[1] + 32, .28), 'Grandpa', pg[0], pg[1] + 80, 'middle');
    return s;
  }
  // which trader has finished trading (coins round): Sammy, Hazel, Grandpa
  const tradeT = () => [S('s16') + 1.2, S('s16') + 2.0, S('s16') + 2.8];
  function boardTriangle(t) {
    const lt = t - S('s12'), st = [.2, 1.0, 1.8];
    const u = st.map(a => clamp((lt - a) / .72));
    const p = (u[0] + u[1] + u[2]) / 3;
    let s = triCorners(t, clamp((lt + .05) / .25));
    s += PROP.arrowsTriangle(TRI.c[0], TRI.c[1], TRI.r, p, { style: 'chalk', board: '#2f4a3a', t, q: 0, w: .8 });
    // question marks spin above each trader (pop sfx); each turns into a tick once that trader has traded with coins
    const q = prog(lt, 2.45, 2.85, Ease.lin), [ps, ph, pg] = triPts(), tt = tradeT();
    [[ps, 0, [-58, -36]], [ph, 1, [52, -40]], [pg, 2, [-52, -40]]].forEach(([pt, i, off]) => {
      const done = prog(t, tt[i] - .05, tt[i] + .25, Ease.lin);
      const k = popScale(q) * (1 - done), bob = Math.sin(t * 2.4 + i * 2.1) * 5, sx = Math.cos(t * 3 + i * 2.1);
      if (k > 0) s += `<g transform="translate(${f1(pt[0] + off[0])} ${f1(pt[1] + off[1] + bob)}) scale(${f2(k * Math.sign(sx || 1) * Math.max(.2, Math.abs(sx)))} ${f2(k)})"><text x="0" y="22" text-anchor="middle" font-family="Patrick Hand" font-size="70" fill="${CHALK}" opacity=".93">?</text></g>`;
      s += chalkTick(pt[0] + off[0], pt[1] + off[1] + 4, 1.1, done);
    });
    // the coin that unknots the triangle
    const cp = prog(t, W('s15', 'coins') - .15, W('s15', 'coins') + .35, Ease.lin);
    if (cp > 0) s += `<g transform="translate(${TRI.c[0]} ${TRI.c[1] + 8}) scale(${f2(popScale(cp))})">${coin(0, 0, 30, { glow: .5 })}</g>`;
    // right-hand captions: the double coincidence of wants
    const x0 = 56, cap = (t >= S('s15') + 1.2) ? 1 - prog(t, S('s15') + 1.2, S('s15') + 1.6, Ease.lin) : 1;
    if (cap > 0) {
      let c = '';
      c += chalk(x0, -128, 'For a trade:', 36, prog(t, W('s13', 'barter') - .2, W('s13', 'barter') + .5, Ease.lin), { anchor: 'start', max: 290, col: CHALK_GOLD });
      c += chalk(x0, -66, 'I want YOURS', 40, prog(t, W('s13', 'your') - .1, W('s13', 'your') + .45, Ease.lin), { anchor: 'start', max: 290 });
      c += chalk(x0, -12, 'AND you want MINE', 40, prog(t, W('s13', 'mine') - .55, W('s13', 'mine') + .2, Ease.lin), { anchor: 'start', max: 290, col: CHALK_BLUE });
      const cl = prog(t, W('s13', 'exact') - .15, W('s13', 'exact') + .4, Ease.lin);
      if (cl > 0) c += `<g opacity="${f2(cl)}" transform="translate(${x0 + 30} 54)"><circle r="24" fill="none" stroke="${CHALK}" stroke-width="4"/><path d="M0 0 V-15 M0 0 L11 6" stroke="${CHALK}" stroke-width="4"/></g>` + chalk(x0 + 66, 66, 'at the SAME time!', 36, cl * 1.4, { anchor: 'start', max: 230 });
      c += chalk(x0 + 4, 150, 'Hard to match!', 34, prog(t, En('s13') - .2, En('s13') + .4, Ease.lin), { anchor: 'start', max: 280, col: CHALK_PINK });
      s += `<g opacity="${f2(cap)}">${c}</g>`;
    }
    // after the coins arrive: everybody accepts the coin
    const ok = prog(t, W('s15', 'agrees') - .1, W('s15', 'agrees') + .5, Ease.lin);
    if (ok > 0) {
      s += `<g transform="translate(${x0 + 140} -60)">${coin(-110, 0, 26) + chalk(-70, 12, '= OK', 44, ok * 1.5, { anchor: 'start' })}</g>`;
      s += chalk(x0 + 4, 20, 'with everyone!', 40, ok * 1.5 - .5, { anchor: 'start', max: 290, col: CHALK_GOLD });
      const dn = prog(t, tradeT()[2] + .5, tradeT()[2] + 1.0, Ease.lin);
      s += chalk(x0 + 4, 110, '3 trades: easy!', 40, dn, { anchor: 'start', max: 290, col: '#c8f0a8' });
    }
    return s;
  }
  function boardTitle(t) {
    let s = '';
    s += chalk(0, -118, 'The Great Little Oak', 44, prog(t, S('s00') + .9, S('s00') + 1.8, Ease.lin), { max: 600 });
    s += chalk(0, -30, 'TRADING GAME', 92, prog(t, S('s00') + 1.4, S('s00') + 2.4, Ease.lin), { max: 640, col: CHALK_GOLD, ls: 3 });
    // three players, three treasures
    const p1 = prog(t, W('s01', 'players') - .3, W('s01', 'players') + .3, Ease.lin), p2 = prog(t, W('s01', 'treasures') - .3, W('s01', 'treasures') + .3, Ease.lin);
    s += chalk(-176, 52, '3 players', 46, p1, { max: 300 });
    s += chalk(176, 52, '3 treasures', 46, p2, { max: 300 });
    if (p2 > 0) s += `<g opacity="${f2(p2)}">${PROP.acornPile(110, 136, .26, 3)}${PROP.berryBasket(176, 140, .27)}${PROP.featherBundle(244, 140, .25)}</g>`;
    if (p1 > 0) s += `<g opacity="${f2(p1)}" transform="translate(-176 112)">${[-60, 0, 60].map(x => `<circle cx="${x}" cy="-8" r="13" fill="none" stroke="${CHALK}" stroke-width="4"/><path d="M${x - 20} 26 Q${x} -2 ${x + 20} 26" fill="none" stroke="${CHALK}" stroke-width="4"/>`).join('')}</g>`;
    // NO MONEY ALLOWED: the rule of barter
    const nm = prog(t, W('s04', 'money') - .2, W('s04', 'allowed') + .3, Ease.lin);
    if (nm > 0) {
      s += `<g transform="translate(0 0)"><rect x="-352" y="-207" width="704" height="414" fill="#2f4a3a" opacity="${f2(nm)}"/><rect x="-352" y="-207" width="704" height="414" fill="url(#chalkDust)" opacity="${f2(nm * .5)}"/></g>`;
      s += `<g opacity="${f2(nm)}" transform="translate(-200 -70)">${coin(0, 0, 54)}<circle r="72" fill="none" stroke="${CHALK_PINK}" stroke-width="9"/><path d="M-50 50 L50 -50" stroke="${CHALK_PINK}" stroke-width="9"/></g>`;
      s += chalk(90, -86, 'NO MONEY', 70, nm * 1.6, { max: 380, col: CHALK_PINK });
      s += chalk(90, -24, 'allowed!', 46, nm * 1.6 - .4, { max: 380 });
      const sf = prog(t, W('s04', 'stuff') - .1, W('s04', 'stuff', 1) + .3, Ease.lin);
      if (sf > 0) {
        s += `<g opacity="${f2(sf)}">${PROP.acornPile(-160, 118, .42, 3)}${PROP.berryBasket(160, 122, .42)}</g>`;
        s += chalkLine('M-80 74 H70', sf * 1.4, 5) + chalkLine('M48 60 L72 74 L48 88', sf * 1.4 - .6, 5) + chalkLine('M80 104 H-70', sf * 1.4 - .3, 5) + chalkLine('M-48 90 L-72 104 L-48 118', sf * 1.4 - .9, 5);
        s += chalk(0, 160, 'stuff for stuff', 40, sf * 1.6 - .5, { max: 300 });
      }
    }
    return s;
  }
  // ───────── the six traits chart ─────────
  const CELL = (i) => ({ x: i < 3 ? -268 : 84, y: -118 + (i % 3) * 132 });
  function traitGlow(t, n) {
    // s33: when the chart completes a warm wave runs down the list; s34: 'accepted' and 'limited' glow on Grandpa's words
    const i = PROP.TRAITS.indexOf(n);
    let g = env(t, En('s33') - .3 + i * .16, En('s33') + .5 + i * .16, .25, .35) * .9;
    if (n === 'accepted') g = Math.max(g, env(t, W('s34', 'agree') - .2, W('s34', 'scoop') - .3, .3, .4));
    if (n === 'limited') g = Math.max(g, env(t, W('s34', 'scoop') - .2, En('s34') + .6, .3, .5));
    return g;
  }
  function traitChart(t, o = {}) {
    let s = '';
    PROP.TRAITS.forEach((n, i) => {
      const { x, y } = CELL(i);
      const pp = prog(t, traitPop(n), traitPop(n) + .5, Ease.lin), lw = prog(t, traitWord(n) - .1, traitWord(n) + .5, Ease.lin);
      const sub = prog(t, traitWord(n) + .5, traitWord(n) + 1.3, Ease.lin);
      // empty slot with its number until the icon lands
      s += `<circle cx="${x}" cy="${y}" r="46" fill="none" stroke="${CHALK}" stroke-width="3" stroke-dasharray="8 8" opacity="${f2(.45 * (1 - clamp(pp * 3)))}"/>`;
      s += chalk(x - 52, y - 30, String(i + 1), 40, 1, { col: CHALK_GOLD });
      const g = traitGlow(t, n);
      s += PROP.trait(n, x, y, .66, { pop: pp, glow: g > 0 ? g : 0, t });
      // name and a short reminder
      if (lw > 0) s += `<g opacity="${f2(clamp(lw * 2))}" transform="translate(${x + 62} ${y - 2}) scale(${f2(.85 + .15 * popScale(lw))})">${txt(0, 0, n.toUpperCase(), { size: 38, font: 'Nunito', weight: 900, fill: '#fff4d6', anchor: 'start', max: 196, sw: 5, stroke: NS })}</g>`;
      s += chalk(x + 64, y + 40, SUB[n], 30, sub, { anchor: 'start', max: 196, col: CHALK_GOLD });
    });
    return s;
  }
  function boardInner(t) {
    if (t >= FLIP() + .25) return traitChart(t);
    if (t >= S('s12') - .5) return boardTriangle(t);
    return boardTitle(t);
  }
  // style 2: the chart's header plaque, a flat wooden sign (lit top, shaded foot, honey inlay, acorn studs)
  function plaqueV2() {
    const { PAL, rr, fill, split, rect, C } = V, d = rr(-250, -34, 500, 64, 14);
    return `<path d="${rr(-244, -26, 500, 64, 14)}" fill="${C.shadow}" opacity=".24"/>` + fill(d, PAL.wood) + split(d, rect(-252, -36, 504, 10), PAL.woodLit) + split(d, rect(-252, 20, 504, 12), PAL.woodDk) +
      `<path d="${rr(-240, -25, 480, 46, 9)}" fill="none" stroke="${PAL.honeyLit}" stroke-width="2.5" opacity=".75"/>` +
      GEO.acorn(-224, 2, .2, { col: PAL.ochre, cap: PAL.woodDk }) + GEO.acorn(224, 2, .2, { col: PAL.ochre, cap: PAL.woodDk }) +
      txt(0, 13, 'GOOD MONEY IS...', { size: 38, font: 'Nunito', weight: 900, fill: PAL.milk, stroke: false, max: 400 });
  }
  function theBoard(t) {
    const flip = clamp((t - FLIP()) / .5);
    const inner = (flip > 0 && flip < 1) ? (flip < .5 ? boardInner(FLIP() - .01) : boardInner(FLIP() + .3)) : boardInner(t);
    let s = chalkboard(LB.board[0], LB.board[1], LB.bw, LB.bh, inner, flip > 0 && flip < 1 ? flip : 0);
    s += `<g transform="translate(${LB.board[0]} ${LB.board[1]}) scale(1 ${f2(Math.max(.03, Math.abs(Math.cos(flip * Math.PI))))})">${marquee(t)}</g>`;
    // the header plaque of the chart drops in at the flip
    const hp = prog(t, FLIP() + .35, FLIP() + .9, Ease.back);
    if (hp > 0) s += `<g transform="translate(${LB.board[0]} ${f1(LB.board[1] - LB.bh / 2 + 4 - (1 - hp) * 60)})" opacity="${f2(clamp(hp * 2))}">${STYLE_V2 ? plaqueV2() : `<rect x="-250" y="-34" width="500" height="64" rx="14" fill="url(#gWood)" stroke="${OUT}" stroke-width="5"/><rect x="-240" y="-25" width="480" height="46" rx="9" fill="none" stroke="#e8b878" stroke-width="2.5" opacity=".7"/>${txt(0, 13, 'GOOD MONEY IS...', { size: 38, font: 'Nunito', weight: 900, fill: '#fff4d6', sw: 6, max: 450 })}`}</g>`;
    return s;
  }

  // ───────── trading: who holds what ─────────
  // trades (coins round): 0 Sammy pays Hazel for berries, 1 Hazel pays Grandpa for feathers, 2 Grandpa pays Sammy for acorns.
  // A coin flies to the seller and lands on the clink; the goods fly back right after.
  const HOLD = {
    sammy: () => [LB.px - 80, LB.py - 68],
    hazel: () => [LB.hx - 22, LB.hy - 52],
    grandpa: () => [LB.gx + 203, LB.gy - 74],
  };
  const STACK = { sammy: [LB.px + 60, 768], hazel: [LB.hx + 66, 768], grandpa: [LB.gx + 112, 768] };
  const TRADES = [['sammy', 'hazel', 'berries'], ['hazel', 'grandpa', 'feathers'], ['grandpa', 'sammy', 'acorns']];
  const GOOD = {
    acorns: (x, y, k = 1) => PROP.acornPile(x, y, .3 * k, 5),
    berries: (x, y, k = 1) => PROP.berryBasket(x, y, .42 * k),
    feathers: (x, y, k = 1) => PROP.featherBundle(x, y, .4 * k),
  };
  const START = { acorns: 'sammy', berries: 'hazel', feathers: 'grandpa' };
  // owner of a good at time t ('fly' while in the air)
  function ownerOf(good, t) {
    const tt = tradeT();
    let o = START[good];
    TRADES.forEach(([buyer, seller, g], i) => { if (g !== good) return; if (t >= tt[i] + .5) o = buyer; else if (t >= tt[i]) o = 'fly'; });
    return o;
  }
  function coinsOf(name, t) {
    if (t < W('s15', 'coins') - .1) return 0;
    const tt = tradeT(); let n = 3;
    TRADES.forEach(([buyer, seller], i) => { if (t >= tt[i] - .45 && buyer === name) n--; if (t >= tt[i] && seller === name) n++; });
    return n;
  }
  const arcPt = (a, b, u, h) => [lerp(a[0], b[0], Ease.io(u)), lerp(a[1], b[1], Ease.io(u)) - Math.sin(u * Math.PI) * h];
  function tradeFlights(t) {
    const tt = tradeT(); let s = '';
    TRADES.forEach(([buyer, seller, g], i) => {
      const uc = (t - (tt[i] - .45)) / .45;
      if (uc > 0 && uc < 1) { const a = STACK[buyer], b = STACK[seller], p = arcPt([a[0], a[1] - 30], [b[0], b[1] - 30], uc, 150); s += `<g transform="translate(${f1(p[0])} ${f1(p[1])})">${coin(0, 0, 18, { spin: uc * 9 })}</g>`; }
      const ug = (t - tt[i]) / .5;
      if (ug > 0 && ug < 1) { const a = HOLD[seller](), b = HOLD[buyer](), p = arcPt(a, b, ug, 170); s += `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f2(Math.sin(ug * Math.PI) * 14)})">${GOOD[g](0, 0)}</g>`; }
      if (t > tt[i] - .02 && t < tt[i] + .5) { const b = STACK[seller]; s += FX.star(b[0], b[1] - 40, 12 * (1 - (t - tt[i]) * 2), 1 - (t - tt[i]) * 2); }
    });
    return s;
  }
  // a thought bubble (world space) holding what someone wants; puffs trail from (fx,fy) up to the bubble
  function wantBubble(fx, fy, x, y, inner, p, t, seed = 0) {
    if (p <= 0) return '';
    const k = popScale(p), bob = Math.sin(t * 1.8 + seed) * 4;
    let s = `<g opacity="${f2(clamp(p * 3))}">`;
    if (STYLE_V2) {   // a flat cream cloud: offset shadow, a paper shade band under the scallops, puffs with a shade lune
      const { PAL, C, fill, split, rect, lune, discs } = V;
      [[.25, 7], [.5, 11]].forEach(([u, r]) => { const cx = lerp(fx, x, u), cy = lerp(fy, y + 50, u) + bob * u, rk = r * k; s += `<circle cx="${f1(cx + 2)}" cy="${f1(cy + 3)}" r="${f1(rk)}" fill="${C.shadow}" opacity=".16"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rk)}" fill="${PAL.milk}"/>` + lune(cx, cy, rk, rk, 330, 150, PAL.paper2); });
      const L = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; L.push([Math.cos(a) * 50, Math.sin(a) * 38, 26 + (i % 3) * 4]); }
      L.push([0, 0, 50]);
      const d = discs(L);
      s += `<g transform="translate(${f1(x)} ${f1(y + bob)}) scale(${f2(k)})"><path d="${d}" fill="${C.shadow}" opacity=".16" transform="translate(6 8)"/>${fill(d, PAL.milk)}${split(d, rect(-100, 26, 200, 60), PAL.paper2)}${inner}</g>`;
      return s + `</g>`;
    }
    [[.25, 7], [.5, 11]].forEach(([u, r]) => s += `<circle cx="${f1(lerp(fx, x, u))}" cy="${f1(lerp(fy, y + 50, u) + bob * u)}" r="${f1(r * k)}" fill="#fffaf0" stroke="${OUT}" stroke-width="3"/>`);
    let cl = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; cl += `<circle cx="${f1(Math.cos(a) * 50)}" cy="${f1(Math.sin(a) * 38)}" r="${f1(26 + (i % 3) * 4)}"/>`; }
    s += `<g transform="translate(${f1(x)} ${f1(y + bob)}) scale(${f2(k)})"><g fill="${OUT}" transform="scale(1.05)">${cl}</g><g fill="#fffaf0">${cl}</g><ellipse rx="56" ry="42" fill="#fffaf0"/>${inner}</g>`;
    return s + `</g>`;
  }
  // little "OK!" chip of agreement over a head
  function okChip(x, y, p) { if (p <= 0) return ''; const k = popScale(p); return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${STYLE_V2 ? V.pill(92, 52, { col: V.PAL.sageDk, band: 5 }) : `<rect x="-46" y="-26" width="92" height="52" rx="26" fill="#fff4dc" stroke="${OUT}" stroke-width="4"/>`}${chalkTickInk(-20, 0, .62)}${txt(16, 11, 'OK', { size: 28, font: 'Nunito', weight: 900, fill: K('#3f7a3a'), stroke: false })}</g>`; }
  const chalkTickInk = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-22 2 L-6 18 L24 -20" stroke="${STYLE_V2 ? V.PAL.moss : '#3f8f4a'}" stroke-width="10" fill="none"${STYLE_V2 ? ' stroke-linecap="round" stroke-linejoin="round"' : ''}/>`;
  const nod = (t, a, d = .7) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) * 7 * (1 - u) : 0; };

  // ───────── the cast ─────────
  // o: per-shot overrides. Phase 'game' (s00–s19): everyone holds their treasure. Phase 'traits' (s20–): the goods rest on the bench.
  function labCast(t, o = {}) {
    const traits = t >= S('s20');
    const cast = { grandpa: LB.gx + 250, benny: LB.bx, sammy: LB.px, hazel: LB.hx };
    const lm = lookMap(t, cast, { grandpa: 1, benny: o.bF || 1, sammy: o.pF || -1, hazel: o.hF || -1 });
    let back = '', front = '';
    back += theBoard(t);
    const tt = tradeT(), joy = t > S('s16') + 3.3 && t < S('s17') + .2;
    // the goods on the bench (traits phase) and the coin stacks
    // (things resting on the bench go in front of the bench plate, so they sit on its top)
    if (traits) front += PROP.acornPile(LB.gx + 130, 772, .3, 5) + PROP.berryBasket(LB.px + 92, 772, .34) + PROP.featherBundle(LB.hx + 96, 772, .34);
    ['grandpa', 'sammy', 'hazel'].forEach(n => { const c = coinsOf(n, t); if (c > 0 && t < S('s20')) { const [x, y] = STACK[n], k = popScale(prog(t, W('s15', 'coins') - .1, W('s15', 'coins') + .3, Ease.lin)); front += `<g transform="translate(${x} ${y}) scale(${f2(k)})">${PROP.coinStack(0, 0, 1, c)}</g>`; } });
    // Grandpa
    const held = n => traits ? [] : ['acorns', 'berries', 'feathers'].filter(g => ownerOf(g, t) === n);
    const gH = held('grandpa');
    const gHold = gH.length ? GOOD[gH[0]](0, -8, 1.35) : '';
    const gNod = nod(t, W('s15', 'agrees') + .1) + nod(t, W('s33', 'everybody') + .15) + (o.gNod || 0);
    if (!o.noGrandpa) back += A('grandpa', t, { x: LB.gx, y: LB.gy, s: LB.gs, pose: gH.length ? 'hold' : 'idle', reach: 1, holding: gHold, look: o.gLook || lm.grandpa, lid: o.gLid, browLift: o.gBrow || 0, happy: joy || o.gHappy, headDy: gNod, smile: o.gSmile });
    // Benny the host
    const bDrop = o.bDrop || 0;
    if (!o.noBenny) back += A('benny', t, { x: LB.bx, y: LB.by + bDrop, s: .98, f: o.bF || 1, pose: o.bPose || (joy ? 'excited' : 'idle'), look: o.bLook || lm.benny, mood: o.bMood || (joy ? 'joy' : 'happy'), bowtie: 'maple', flour: .32, bulbs: o.bBulbs || 0 });
    // Hazel
    const hH = held('hazel');
    const hNod = nod(t, W('s15', 'agrees') + .3) + nod(t, W('s33', 'everybody') + .3);
    if (!o.noHazel) back += A('hazel', t, { x: LB.hx, y: LB.hy, s: 1, f: o.hF || -1, pose: o.hPose || (hH.length ? 'pray' : 'clip'), look: o.hLook || lm.hazel, mood: o.hMood || (joy ? 'joy' : 'happy'), headDy: hNod, tilt: o.hTilt || 0, stopwatch: o.hWatch });
    if (hH.length && !o.noHazel) { const [x, y] = HOLD.hazel(); back += GOOD[hH[0]](x, y); }
    // Sammy (on the bench): in the game he holds out his treasure in both wings
    if (!o.noSammy) {
      const sH = held('sammy');
      let item = '';
      if (sH.length === 1) item = GOOD[sH[0]](0, 26);
      if (sH.length === 2) item = GOOD.acorns(-34, 26) + GOOD.berries(30, 30, .85);
      const sNod = nod(t, W('s15', 'agrees')) + nod(t, W('s33', 'everybody'));
      const sx = o.pX !== undefined ? o.pX : LB.px, sy = o.pY !== undefined ? o.pY : LB.py;
      let pose = o.pPose || (item ? 'present' : 'hold');
      if (pose === 'hold' && o.pCoin === false) pose = 'stand';      // an empty raised wing reads oddly: just stand
      back += A('sammy', t, { x: sx, y: sy, s: 1, f: o.pF || -1, pose, item, lift: pose === 'present' ? .3 : 1, look: o.pLook || lm.sammy, mood: o.pMood || (joy ? 'joy' : 'happy'), headDy: sNod, tilt: o.pTilt || 0, gasp: o.pGasp || 0, coin: o.pCoin, coinGlow: o.pCoinGlow, notes: o.pNotes, lid: o.pLid });
    }
    back += tradeFlights(t);
    return [back + (o.extra || ''), front];
  }
  const lab = (t, c, o = {}, ui = '') => { const [b, f] = labCast(t, o); return labScene(t, c, b, f + (o.front || '')) + ui; };
  // look straight out at the viewer (Sammy faces left: x>0 turns the pupils toward the lens)
  const TO_CAM = [.25, .1];

  // ───────── s00–s01: the game show opens ─────────
  trans(S('s00'), 'leaf', 1.2, { seed: 5 });
  // (the grown-ups' Like/Subscribe pill sits over the top band from s00+1.2 to s00+8.2: these two shots keep faces and text below it)
  cut(S('s00'), t => lab(t, camKF(t, [[S('s00'), [990, 522, 1.08]], [En('s00') + .3, [998, 518, 1.11]]], Ease.sine), { bLook: [.3, -.2], pLook: [.6, -.3], hLook: [.3, -.4] })
    + FX.segCard('The Seed Lab', 'The Great Trading Game', prog(t, S('s00') - .1, En('s00') + .2, Ease.lin)));
  cut(S('s01'), t => {
    const wp = W('s01', 'players'), wt = W('s01', 'treasures');
    const c = camKF(t, [[S('s01'), [1205, 455, 1.45]], [wp - .5, [1210, 452, 1.5]], [wp + .5, [1000, 520, 1.12]], [En('s01') + .3, [1004, 518, 1.14]]]);
    const bp = t < W('s01', 'trading') ? 'excited' : t < wp - .2 ? 'excited' : 'shrug';
    // spotlights on the three players, then a sparkle on each treasure
    let ex = '';
    const sp = prog(t, wp - .1, wp + .4, Ease.lin);
    if (sp > 0) [[LB.gx + 230, 580, 0], [LB.px, 640, .12], [LB.hx, 580, .24]].forEach(([x, y, d]) => { const k = prog(t, wp - .1 + d, wp + .4 + d, Ease.lin); ex += `<ellipse cx="${x}" cy="${y + 140}" rx="${f1(110 * k)}" ry="${f1(26 * k)}" fill="#fff4c8" opacity="${f2(.45 * k)}"/><path d="M${x - 40} ${y - 260} L${x + 40} ${y - 260} L${x + 110 * k} ${y + 140} L${x - 110 * k} ${y + 140}Z" fill="#fff4c8" opacity="${f2(.16 * k)}"/>`; });
    if (t > wt - .1) [[HOLD.grandpa()[0], HOLD.grandpa()[1] - 50, 0], [HOLD.sammy()[0], HOLD.sammy()[1] - 20, .1], [HOLD.hazel()[0], HOLD.hazel()[1] - 50, .2]].forEach(([x, y, d], i) => { const a = t - (wt + d); if (a > 0 && a < 1.2) ex += FX.star(x, y, 16 * Math.sin(a / 1.2 * Math.PI), Math.sin(a / 1.2 * Math.PI)); });
    return lab(t, c, { bPose: bp, bF: t < wp ? 1 : -1, bMood: 'joy', bLook: t < wp ? [.2, 0] : undefined, extra: ex });
  });
  // ───────── s02–s03: who has what, who wants what ─────────
  const WANT = {
    sammy: (t, p) => wantBubble(LB.px - 6, 600, LB.px + 30, 440, GOOD.berries(0, 32, .78), p, t, 1),
    hazel: (t, p) => wantBubble(LB.hx + 10, 520, LB.hx + 66, 384, GOOD.feathers(0, 36, .72), p, t, 2),
    grandpa: (t, p) => wantBubble(LB.gx + 236, 566, LB.gx + 160, 410, GOOD.acorns(0, 26, 1.2), p, t, 3),
  };
  const wantP = (who, t) => {
    const w = { sammy: W('s02', 'berries'), hazel: W('s02', 'feathers'), grandpa: W('s02', 'acorns', 1) }[who];
    return prog(t, w - .15, w + .3, Ease.lin) * (1 - prog(t, S('s04') - .2, S('s04') + .2, Ease.lin));
  };
  const wantAll = t => WANT.grandpa(t, wantP('grandpa', t)) + WANT.sammy(t, wantP('sammy', t)) + WANT.hazel(t, wantP('hazel', t));
  cut(S('s02'), t => {
    const c = camKF(t, [[S('s02'), [1070, 505, 1.2]], [W('s02', 'grandpa') - .3, [1064, 505, 1.22]], [En('s02') + .3, [1060, 505, 1.23]]], Ease.sine);
    // the treasure of whoever is named hops
    const hop = (w) => { const a = t - w; return a > 0 && a < .5 ? -Math.sin(a / .5 * Math.PI) * 14 : 0; };
    const who = t < W('s02', 'hazel') ? 'sammy' : t < W('s02', 'grandpa') ? 'hazel' : 'grandpa';
    const bF = -1;
    let ex = wantAll(t);
    // "has" labels under the treasures
    const lab2 = (x, y, s, w) => { const p = prog(t, w - .1, w + .3, Ease.lin) * (1 - prog(t, En('s02') + .1, En('s02') + .4, Ease.lin)); if (p <= 0) return '';
      if (STYLE_V2) { const cw = textW(s, 30, 'Nunito', 900) + 24; return `<g opacity="${f2(p)}" transform="translate(${x} ${y - 10})">${V.pill(cw, 46, { col: V.PAL.woodDk, band: 4, shOp: .28 })}${txt(0, 11, s, { size: 30, font: 'Nunito', weight: 900, fill: V.C.title, stroke: false })}</g>`; }
      return `<g opacity="${f2(p)}">${txt(x, y, s, { size: 30, font: 'Nunito', weight: 900, fill: '#fff4d6', sw: 6 })}</g>`; };
    // (style 2 prints them on chips, spaced a little wider so the chips never touch)
    const has = lab2(STYLE_V2 ? 668 : LB.px - 70, 792, 'HAS acorns', W('s02', 'acorns')) + lab2(STYLE_V2 ? 892 : LB.hx, 792, 'HAS berries', W('s02', 'berries', 1)) + lab2(STYLE_V2 ? 425 : LB.gx + 150, 792, 'HAS feathers', W('s02', 'feathers', 1));
    return lab(t, c, { bPose: 'point', bF, bLook: [.5, .1], pY: LB.py + hop(W('s02', 'sammy')), extra: ex, front: has });
  });
  cut(S('s03'), t => lab(t, camKF(t, [[S('s03'), [540, 600, 2.1]], [S('s04'), [544, 596, 2.2]]]), { gLid: .45, gSmile: true, gLook: [.2, -.2], extra: WANT.grandpa(t, wantP('grandpa', t)) + WANT.sammy(t, wantP('sammy', t)) }));
  // ───────── s04–s05: the rule. BARTER ─────────
  cut(S('s04'), t => {
    const c = camKF(t, [[S('s04'), [1205, 472, 1.45]], [S('s06'), [1212, 468, 1.48]]], Ease.sine);
    const vp = prog(t, W('s04', 'barter') - .1, W('s04', 'barter') + .35, Ease.lin) * (1 - prog(t, S('s06') + 1.3, S('s06') + 1.7, Ease.lin));
    const icon = `<g transform="translate(-26 4)">${PROP.acornPile(-6, 14, .22, 3)}</g><path d="M-8 -14 H10 M4 -20 L12 -14 L4 -8 M10 6 H-8 M-2 0 L-10 6 L-2 12" stroke="${STYLE_V2 ? V.C.teal : OUT}" stroke-width="3.5" fill="none"${STYLE_V2 ? ' stroke-linecap="round" stroke-linejoin="round"' : ''}/><g transform="translate(28 22)">${PROP.berry(0, 0, .55)}</g>`;
    const bp = t < W('s04', 'stuff') ? 'point' : t < W('s04', 'called') ? 'shrug' : 'idle';
    return lab(t, c, { bPose: bp, bF: 1, bLook: [.8, -.3], bMood: t < W('s04', 'stuff') ? 'determined' : 'happy' }) + FX.vocab(430, 300, 'BARTER', 'trading things for things, without money', icon, vp, { w: 640 });
  });
  cut(S('s06'), t => {
    const c = camKF(t, [[S('s06'), [650, 600, 1.8]], [En('s06') + .3, [660, 602, 1.9]]], Ease.sine);
    const vp = 1 - prog(t, S('s06') + 1.3, S('s06') + 1.7, Ease.lin);
    const one = prog(t, W('s06', 'one') - .15, W('s06', 'one') + .3, Ease.lin);
    let ui = FX.vocab(430, 300, 'BARTER', 'trading things for things, without money', '', vp > 0 && vp < 1 ? vp : 0, { w: 640 });
    if (one > 0) ui += `<g transform="translate(1420 250) rotate(-3) scale(${f2(popScale(one))})">${STYLE_V2 ? V.card(500, 140, { r: 20 }) : `<rect x="-250" y="-70" width="500" height="140" rx="30" fill="#fff4dc" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/>`}${txt(-60, 24, 'just ONE trade?', { size: 54, fill: K('#6b3f12'), stroke: false, max: 330 })}<g transform="translate(160 26)">${GOOD.acorns(-34, 0, .8)}${GOOD.berries(34, 4, .55)}</g></g>`;
    return lab(t, c, { bPose: t < W('s06', 'can') ? 'think' : 'point', bF: t < W('s06', 'can') ? 1 : -1, bLook: t < W('s06', 'can') ? [.1, -.4] : [.8, .2], pLook: [-.6, -.2], pMood: t > W('s06', 'one') ? 'think' : 'happy' }) + ui;
  });
  // the viewer-response pause: a still, friendly beat to answer
  cut(S('s07'), t => {
    const c = camKF(t, [[S('s07'), [740, 562, 2.2]], [S('s08'), [741, 562, 2.22]]], Ease.sine);
    const fr = (t - S('s07')) / (En('s07') - S('s07'));
    // the same words as the script's prompt, broken after the first question so each line reads whole
    const prompt = String(B('s07').prompt).replace(/\?\s+/, '?\n');
    return lab(t, c, { bPose: 'idle', bF: -1, bLook: [.3, .05], pLook: TO_CAM, pMood: 'think', hLook: [.4, 0], gLook: [.6, 0] }) + FX.think(1250, 262, prompt, prog(t, S('s07'), S('s07') + .4, Ease.lin), fr, { tail: 'left' });
  });
  cut(S('s08'), t => {
    const c = camKF(t, [[S('s08'), [675, 585, 1.9]], [W('s08', 'let') - .2, [675, 585, 1.95]], [En('s08') + .3, [588, 592, 1.62]]], Ease.sine);
    const e = prog(t, W('s08', 'easy') - .2, W('s08', 'easy') + .25, Ease.lin) * (1 - prog(t, W('s08', 'let') + .2, W('s08', 'let') + .5, Ease.lin));
    const imp = t > W('s08', 'easy') - .2 && t < W('s08', 'let') - .1;
    let ui = '';
    if (e > 0) ui += `<g transform="translate(1250 236) rotate(3) scale(${f2(popScale(e))})">${STYLE_V2 ? `<path d="M128 86 L238 160 L190 86Z" fill="${V.C.shadow}" opacity=".22" transform="translate(8 10)"/><path d="M128 86 L238 160 L190 86Z" fill="${V.C.frame}"/><path d="M190 86 L238 160 L206 86Z" fill="${V.dk(V.C.frame, .2)}"/>${V.card(600, 192, { r: 20 })}` : `<rect x="-300" y="-96" width="600" height="192" rx="40" fill="#fff4dc" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/><path d="M180 92 L230 150 L120 94Z" fill="#fff4dc" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><rect x="100" y="80" width="90" height="18" fill="#fff4dc"/>`}${txt(0, -36, 'LOTS OF FOLKS THINK:', { size: 28, font: 'Nunito', weight: 900, fill: K('#2a86b8'), stroke: false, ls: 2 })}${txt(0, 44, '“Easy! Just trade!”', { size: 62, fill: K('#6b3f12'), stroke: false, max: 540 })}</g>`;
    return lab(t, c, { bPose: imp ? 'excited' : t > W('s08', 'let') ? 'point' : 'idle', bF: t > W('s08', 'let') ? -1 : 1, bMood: imp ? 'cocky' : 'happy', bLook: imp ? [.4, -.5] : [.8, .2] }) + ui;
  });
  // ───────── s09–s11: barter, live ─────────
  cut(S('s09'), t => {
    const c = camKF(t, [[S('s09'), [800, 615, 2.25]], [S('s11'), [806, 610, 2.34]]], Ease.sine);
    const leanIn = prog(t, S('s09'), S('s09') + .4) * (1 - prog(t, S('s10') + .2, S('s10') + .6));
    const shake = t > S('s10') && t < W('s10', 'i') ? Math.sin((t - S('s10')) * 14) * 7 : 0;
    const wf = prog(t, W('s10', 'feathers') - .15, W('s10', 'feathers') + .3, Ease.lin);
    const ex = WANT.hazel(t, wf);
    return lab(t, c, { pF: 1, pX: LB.px + 18 * leanIn, pLook: [.7, -.3], pMood: t > W('s10', 'want') ? 'sad' : 'excited', hF: -1, hTilt: shake, hLook: t > W('s10', 'i') ? [.9, -.4] : [.5, 0], hMood: t > S('s10') ? 'worried' : 'happy', extra: ex });
  });
  cut(S('s11'), t => {
    const c = camKF(t, [[S('s11'), [690, 600, 1.9]], [S('s11') + .8, [625, 602, 2.1]], [S('s12'), [628, 600, 2.18]]], Ease.sine);
    const fl = prog(t, S('s11') - .1, S('s11') + .7, Ease.io), x = lerp(LB.px, 668, fl), y = LB.py - Math.sin(fl * Math.PI) * 90;
    const flying = fl > 0 && fl < 1;
    const oh = W('s11', 'oh'), noWant = W('s11', 'i');
    const hope = env(t, W('s11', 'acorns') - .2, oh + .1, .3, .3);
    const dShake = t > noWant && t < noWant + .7 ? Math.sin((t - noWant) * 16) * 6 : 0;
    let ex = '';
    if (t > oh && t < oh + 1.4) ex += FX.sparkles(t, HOLD.grandpa()[0], HOLD.grandpa()[1] - 40, 40, 4, 9);
    return lab(t, c, { pX: x, pY: y, pF: -1, pPose: flying ? 'fly' : undefined, pLook: t > oh ? [.3, .9] : [.6, -.4], pMood: t > noWant ? 'worried' : t > oh ? 'think' : 'excited', pTilt: dShake, gBrow: 8 * hope, gHappy: hope > .5, gLid: t > noWant ? .45 : undefined, gLook: t > oh ? [.2, .5] : [.7, -.1], extra: ex });
  });
  // ───────── s12–s13: the barter triangle (the double coincidence of wants) ─────────
  cut(S('s12'), t => lab(t, camKF(t, [[S('s12'), [1470, 386, 1.9]], [S('s13'), [1468, 384, 1.96]]], Ease.sine), { noBenny: true, noHazel: true }));
  cut(S('s13'), t => {
    const c = camKF(t, [[S('s13'), [1240, 462, 1.45]], [En('s13') + .3, [1250, 456, 1.5]]], Ease.sine);
    const pointing = t < W('s13', 'mine') + .6;
    return lab(t, c, { bPose: pointing ? 'point' : 'shrug', bF: 1, bLook: pointing ? [.8, -.5] : [0, 0], bMood: t > W('s13', 'exact') ? 'skeptic' : 'happy' });
  });
  // ───────── s14–s15: Back Scratchers (we don't talk about them) and coins ─────────
  cut(S('s14'), t => {
    const c = camKF(t, [[S('s14'), [716, 614, 2.35]], [S('s15'), [733, 611, 2.45]]], Ease.sine);
    const p = prog(t, W('s14', 'back') - .3, W('s14', 'back') + .15, Ease.lin) * (1 - prog(t, En('s14') + .2, En('s14') + .45, Ease.lin));
    const ui = FX.parch(560, 300, 560, 250, `<g transform="translate(-150 70)">${[-30, 0, 30].map((x, i) => backScratcher(x, 0, .78, -14 + i * 14)).join('')}</g>` + txt(70, -30, '2 hr 14 min', { size: 50, fill: K('#6b3f12'), stroke: false }) + txt(70, 30, '0 trades', { size: 40, font: 'Nunito', fill: K('#c4553d'), stroke: false }), p, { rot: -2 });
    return lab(t, c, { hMood: 'smug', hLook: [-.2, 0], hTilt: -6 }) + ui;
  });
  cut(S('s15'), t => {
    const wc = W('s15', 'now');
    const c = camKF(t, [[S('s15'), [1230, 470, 1.45]], [wc, [1235, 468, 1.48]], [wc + 1.0, [1000, 520, 1.12]], [S('s16'), [1004, 518, 1.14]]], Ease.sine);
    // a back scratcher pokes up from behind the bench; Benny pushes it back down without looking
    const up = prog(t, S('s15') + .15, S('s15') + .5, Ease.back), down = prog(t, W('s15', 'scratchers') - .2, W('s15', 'scratchers') + .15, Ease.in);
    const sy = 880 - 130 * up * (1 - down);
    let ex = '';
    if (up > 0 && down < 1) ex += backScratcher(LB.bx + 96, sy, .9, 8);
    const pushing = t > W('s15', 'scratchers') - .5 && t < W('s15', 'scratchers') + .4;
    const ok = [['grandpa', LB.gx + 250, 520, .1], ['sammy', LB.px, 540, 0], ['hazel', LB.hx, 470, .3]].map(([n, x, y, d]) => okChip(x, y, prog(t, W('s15', 'agrees') + d, W('s15', 'agrees') + d + .4, Ease.lin) * (1 - prog(t, S('s16') + .3, S('s16') + .7, Ease.lin)))).join('');
    let coinsFx = '';
    if (t > W('s15', 'coins') - .1) ['grandpa', 'sammy', 'hazel'].forEach((n, i) => { const [x, y] = STACK[n]; coinsFx += FX.sparkles(t, x, y - 30, 40, 3, 11 + i); });
    return lab(t, c, { bPose: pushing ? 'reach' : t > wc ? 'excited' : 'idle', bF: 1, bMood: t < wc ? 'skeptic' : 'joy', bLook: t < wc ? [-.2, -.1] : [.3, 0], extra: ex, front: ok + coinsFx });
  });
  // ───────── s16: the same trades with coins (stopwatch) ─────────
  function stopwatchUI(t, x, y, k, label = true) {
    const lt = t - (S('s16') + .2), secs = Math.max(0, Math.min(3, lt)), done = t > S('s16') + 3.3;
    const shown = done ? 3 : Math.floor(secs);
    let s = `<g transform="translate(${x} ${y}) scale(${f2(k)})">${STYLE_V2 ? `<g transform="translate(0 15)">${V.card(300, 250, { r: 18 })}</g>` : `<rect x="-150" y="-110" width="300" height="250" rx="30" fill="#fff4dc" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/>`}`;
    s += PROP.stopwatch(0, -12, .95, { angle: (done ? 3 : secs) * 120 });
    s += txt(0, 112, done ? '3 SECONDS!' : `0:0${shown}`, { size: done ? 40 : 46, font: 'Nunito', weight: 900, fill: K(done ? '#3f7a3a' : '#6b3f12'), stroke: false, max: 270 });
    return s + `</g>`;
  }
  cut(S('s16'), t => {
    const c = camKF(t, [[S('s16'), [1080, 540, 1.25]], [En('s16'), [1084, 536, 1.27]]], Ease.sine);
    const sw = prog(t, S('s16') - .1, S('s16') + .3, Ease.lin);
    let ex = '';
    if (t > S('s16') + 3.3) ex += FX.sparkles(t, 640, 600, 420, 10, 17);
    // each trader looks at the partner of the trade in progress
    const tt = tradeT(), k = t < tt[0] + .3 ? 0 : t < tt[1] + .3 ? 1 : 2;
    return lab(t, c, { pF: -1, pLook: k === 0 ? [-.8, 0] : k === 1 ? [.2, -.2] : [.8, 0], hF: -1, hLook: k === 1 ? [.9, 0] : [.6, 0], gLook: [.9, -.2], bF: -1, bLook: [.3, -.2], extra: ex }) + `<g opacity="${f2(clamp(sw * 2))}">${stopwatchUI(t, 700, 250, popScale(sw) * .95)}</g>`;
  });
  // ───────── s17–s19: WHAT?! three seconds. MONEY ─────────
  function compareCard(t, p) {
    if (p <= 0) return '';
    let inner = '';
    inner += STYLE_V2 ? `<rect x="-520" y="-96" width="500" height="192" rx="12" fill="${V.lit(V.PAL.rose, .45)}" opacity=".7"/><rect x="20" y="-96" width="500" height="192" rx="12" fill="${V.lit(V.PAL.sage, .45)}" opacity=".75"/>` : `<rect x="-520" y="-96" width="500" height="192" rx="18" fill="#f3dccb" opacity=".55"/><rect x="20" y="-96" width="500" height="192" rx="18" fill="#d9ecc6" opacity=".6"/>`;
    inner += txt(-270, -48, 'BARTER', { size: 34, font: 'Nunito', weight: 900, fill: K('#a8483a'), stroke: false, ls: 3 }) + txt(-270, 14, '2 hours 14 min', { size: 48, fill: K('#6b3f12'), stroke: false, max: 460 }) + txt(-270, 66, '0 trades', { size: 36, font: 'Nunito', weight: 800, fill: K('#3b2719'), stroke: false });
    inner += txt(270, -48, 'COINS', { size: 34, font: 'Nunito', weight: 900, fill: K('#3f7a3a'), stroke: false, ls: 3 }) + txt(270, 14, '3 seconds', { size: 54, fill: K('#6b3f12'), stroke: false, max: 460 }) + txt(270, 66, '3 trades', { size: 36, font: 'Nunito', weight: 800, fill: K('#3b2719'), stroke: false });
    inner += (STYLE_V2 ? `<circle r="35" fill="${V.C.frame}"/>${V.lune(0, 0, 35, 35, 315, 135, V.dk(V.C.frame, .2))}<circle r="28" fill="${V.PAL.milk}"/>` : `<circle r="34" fill="#fff4dc" stroke="${OUT}" stroke-width="4"/>`) + txt(0, 11, 'vs', { size: 30, font: 'Nunito', weight: 900, fill: STYLE_V2 ? V.C.teal : '#6b3f12', stroke: false });
    return FX.parch(960, 196, 1100, 236, inner, p);
  }
  const cmpP = t => prog(t, W('s17', '3') - .1, W('s17', '3') + .35, Ease.lin) * (1 - prog(t, W('s18', 'money') + .4, W('s18', 'money') + .8, Ease.lin));
  cut(S('s17'), t => {
    const c = camKF(t, [[S('s17'), [715, 655, 2.45]], [En('s17') + .3, [715, 650, 2.6]]], Ease.sine);
    const wh = W('s17', 'what');
    const jump = (() => { const a = t - wh; return a > 0 && a < .45 ? -Math.sin(a / .45 * Math.PI) * 30 : 0; })();
    return lab(t, c, { pY: LB.py + jump, pMood: t > wh - .1 ? 'excited' : 'wonder', pGasp: t > wh - .1 && t < wh + .5 ? 1 : 0, pLook: t < wh ? [.2, -.1] : TO_CAM }) + compareCard(t, cmpP(t));
  });
  cut(S('s18'), t => {
    const c = camKF(t, [[S('s18'), [1160, 520, 1.38]], [S('s20'), [1160, 516, 1.41]]], Ease.sine);
    const vp = prog(t, W('s18', 'money', 1) + .35, W('s18', 'money', 1) + .75, Ease.lin) * (1 - prog(t, S('s20') + .3, S('s20') + .7, Ease.lin));
    const ui = compareCard(t, cmpP(t)) + FX.vocab(560, 250, 'MONEY', 'something everyone agrees to accept in trade', coin(0, 0, 40, { glow: .4 }), vp, { w: 660 });
    return lab(t, c, { bPose: t < W('s18', 'that') ? 'shrug' : 'excited', bF: 1, bMood: 'joy', bLook: [.2, -.3] }) + ui;
  });

  // ═════════ s20–s33: THE SIX TRAITS OF GOOD MONEY ═════════
  // The board flips to the chart; each badge pops on Hazel's number, its name on the word; a quick gag proves each one.
  const MASTER = (t, a, b) => camKF(t, [[a, [1196, 468, 1.42]], [b, [1204, 462, 1.45]]], Ease.sine);
  const BOARD_CU = (t, a, b) => camKF(t, [[a, [1470, 384, 1.9]], [b, [1468, 383, 1.96]]], Ease.sine);
  const hazelPoint = (t, beat) => t > S(beat) - .1 && t < En(beat) + .15;
  cut(S('s20'), t => {
    const c = MASTER(t, S('s20'), S('s21'));
    const chk = t > W('s20', 'check') - .3;
    return lab(t, c, { hF: chk ? -1 : 1, hPose: chk ? 'clip' : 'point', hWatch: chk, hLook: chk ? [.1, .5] : [.8, -.4], pLook: [-.8, -.4], bLook: [.8, -.4] });
  });
  // board close-ups for the six numbers
  // (a tight shot on the chart: the presenters standing just off its left edge are left out of these frames)
  const boardShot = (beat, end) => cut(S(beat), t => lab(t, BOARD_CU(t, S(beat), end()), { noBenny: true, noHazel: true }));
  boardShot('s21', () => S('s22'));
  // s22: durable. The test weight drops: the berry squishes, the coin is fine
  cut(S('s22'), t => {
    const c = camKF(t, [[S('s22'), [1262, 640, 2.2]], [S('s23'), [1262, 644, 2.3]]], Ease.sine);
    const lt = t - S('s22'), X = 1300;
    const drop = lt < .3 ? Ease.in(clamp(lt / .3)) : lt < .55 ? 1 : 1 - Ease.io(clamp((lt - .55) / .4));
    const wy = lerp(380, 722, drop) + (lt > .3 && lt < .4 ? 4 : 0);
    let ex = PROP.berry(X - 36, 772, 1.15, prog(lt, .28, .4, Ease.lin)) + coin(X + 36, 752, 20, { glow: lt > 1 ? .5 : 0 });
    ex += `<g transform="translate(${X} ${f1(wy)})">${STYLE_V2 ? testWeightV2() : `<rect x="-80" y="-56" width="160" height="58" rx="10" fill="#6a6e72" stroke="${OUT}" stroke-width="5"/><path d="M-30 -56 Q0 -96 30 -56" stroke="${OUT}" stroke-width="10" fill="none"/><path d="M-30 -56 Q0 -96 30 -56" stroke="#8a8e92" stroke-width="5" fill="none"/>`}${txt(0, -14, 'TEST', { size: 30, font: 'Nunito', weight: 900, fill: STYLE_V2 ? V.PAL.milk : '#e8e4d8', stroke: false })}</g>`;
    if (lt > .3 && lt < .9) ex += FX.dust(t, S('s22') + .3, X, 770, 6, 5);
    if (lt > .95) ex += FX.sparkles(t, X + 36, 752, 34, 4, 21) + FX.star(X + 42, 742, 10 * env(lt, .95, 1.6, .15, .3), env(lt, .95, 1.6, .15, .3));
    return lab(t, c, { bF: 1, bLook: [.6, .9], bMood: lt > .35 ? 'surprised' : 'happy', front: ex });
  });
  boardShot('s23', () => S('s24'));
  // style 2: the test weight in flat slate-grey planes (lit top, shaded right and foot), its handle a solid loop
  function testWeightV2() {
    const { PAL, rr, fill, split, rect, dk, lit } = V, d = rr(-80, -56, 160, 58, 10), g = PAL.slate;
    return `<path d="M-30 -54 Q0 -98 30 -54" stroke="${dk(g, .2)}" stroke-width="11" fill="none"/><path d="M-27 -60 Q0 -92 27 -60" stroke="${lit(g, .22)}" stroke-width="3.5" fill="none"/>` +
      fill(d, g) + split(d, rect(-82, -58, 164, 10), lit(g, .2)) + split(d, rect(52, -58, 32, 62), dk(g, .18)) + split(d, rect(-82, -8, 164, 12), dk(g, .26));
  }
  // s24: portable. Benny tries to lift the MONEY? boulder and sits down hard
  cut(S('s24'), t => {
    const c = camKF(t, [[S('s24'), [960, 724, 1.9]], [En('s24'), [960, 736, 1.95]]], Ease.sine);
    const lt = t - S('s24');
    const strain = lt > .2 && lt < 1.45 ? Math.sin(lt * 40) * 3 : 0;
    const sit = prog(lt, 1.45, 1.62, Ease.in);
    const rise = prog(lt, 2.05, 2.35, Ease.out);
    const bDrop = 150 * sit * (1 - rise * .0);
    const tilt = lt > .5 && lt < 1.45 ? Math.sin(lt * 9) * 1.5 : 0;
    const rock = PROP.boulder(LB.bx + 10 + strain * .5, 772, .5, { tilt });
    let ex = '';
    if (lt > 1.5) ex += FX.dust(t, S('s24') + 1.5, LB.bx, 770, 8, 7);
    if (lt > .3 && lt < 1.45) ex += `<g opacity=".8">${[-1, 1].map(d => `<path d="M${LB.bx + d * 70} 560 q${d * 10} -10 ${d * 20} 0 M${LB.bx + d * 80} 590 q${d * 10} -10 ${d * 20} 0" stroke="${STYLE_V2 ? V.PAL.inkSoft : OUT}" stroke-width="4" fill="none"${STYLE_V2 ? ' stroke-linecap="round"' : ''}/>`).join('')}</g>`;
    // the bench edge is drawn by the plate; Benny sinks behind it (his cap pops back up dizzy)
    if (sit > .9) ex += FX.sparkles(t, LB.bx, 650, 50, 4, 31, '#ffe08a');
    return lab(t, c, { bPose: lt < 1.45 ? 'reach' : 'idle', bF: -1, bMood: lt < 1.45 ? 'determined' : 'worried', bLook: lt < 1.45 ? [.3, .9] : [0, -.5], bDrop, hLook: [-.5, .3], hMood: lt > 1.5 ? 'gasp' : 'happy', extra: ex, front: rock });
  });
  boardShot('s25', () => S('s26'));
  // s26–s28: can you divide a song? "La—" ... half a song is just "La."
  cut(S('s26'), t => {
    const c = camKF(t, [[S('s26'), [675, 620, 2.1]], [S('s29'), [683, 614, 2.2]]], Ease.sine);
    const singing = t > S('s27') - .05 && t < En('s27') + .05;
    let ex = '';
    // one sung note floats up... and Hazel's "Half" snips it in two
    const nt = t - S('s27');
    if (nt > 0) {
      const half = W('s28', 'half'), cutP = prog(t, half - .05, half + .35, Ease.lin), fall = prog(t, half + .2, half + 1.0, Ease.in);
      const x = LB.px + 70 + Math.min(nt, 1.6) * 40, y = 560 - Math.min(nt, 1.6) * 70;
      const op = 1 - prog(t, En('s28') + .2, En('s28') + .5, Ease.lin);
      if (op > 0) {
        const note = STYLE_V2 ? `<path d="M15.5 -4 V-70 L52 -60 V-34" stroke="${V.PAL.plumDk}" stroke-width="7" fill="none" stroke-linejoin="round"/><g transform="rotate(-20)"><ellipse rx="22" ry="16" fill="${V.PAL.plum}"/>${V.lune(0, 0, 22, 16, 165, 275, V.PAL.plumLit)}${V.lune(0, 0, 22, 16, 330, 120, V.PAL.plumDk)}</g>` : `<ellipse cx="0" cy="0" rx="22" ry="16" fill="#f2c23a" stroke="${OUT}" stroke-width="5" transform="rotate(-20)"/><path d="M18 -4 V-70 L52 -60 V-34" stroke="${OUT}" stroke-width="7" fill="none"/>`;
        ex += `<g opacity="${f2(op * clamp(nt * 4))}" transform="translate(${f1(x)} ${f1(y)}) scale(1.2)">`;
        if (cutP <= 0) ex += note;
        else {
          ex += `<clipPath id="nh1"><rect x="-60" y="-100" width="${60 + 16}" height="160"/></clipPath><clipPath id="nh2"><rect x="16" y="-100" width="80" height="160"/></clipPath>`;
          ex += `<g clip-path="url(#nh1)" transform="translate(${f1(-8 * cutP)} 0)">${note}</g><g clip-path="url(#nh2)" transform="translate(${f1(10 * cutP)} ${f1(fall * 420)}) rotate(${f2(fall * 60)})">${note}</g>`;
          ex += `<path d="M16 -90 V40" stroke="${STYLE_V2 ? V.PAL.milk : '#fff'}" stroke-width="4" stroke-dasharray="8 8" opacity="${f2(1 - cutP)}"/>`;
        }
        ex += `</g>`;
      }
    }
    return lab(t, c, { pPose: singing ? 'sing' : 'hold', pCoin: false, pF: 1, pNotes: singing, pMood: t > W('s28', 'la') ? 'sad' : 'happy', pLook: t < S('s27') ? [.6, -.4] : [.8, -.5], hF: -1, hMood: t > S('s27') ? 'smug' : 'happy', hLook: [.6, 0], hPose: 'clip', extra: ex });
  });
  // s29: uniform. Three coins hop onto the bench in a perfect row
  cut(S('s29'), t => {
    const c = MASTER(t, S('s29'), S('s30'));
    let ex = '';
    const w = W('s29', 'every');
    [0, 1, 2].forEach(i => { const p = prog(t, w + i * .22, w + i * .22 + .35, Ease.out); if (p > 0) ex += `<g transform="translate(${1250 + i * 62} ${f1(752 - (1 - p) * 120 - Math.sin(p * Math.PI) * 30)})">${coin(0, 0, 24)}</g>`; });
    const eq = prog(t, w + .9, w + 1.3, Ease.lin);
    if (eq > 0) ex += `<g opacity="${f2(eq)}">${txt(1281, 766, '=', { size: 40, font: 'Nunito', fill: '#fff4d6', sw: 5, stroke: NS })}${txt(1343, 766, '=', { size: 40, font: 'Nunito', fill: '#fff4d6', sw: 5, stroke: NS })}</g>` + FX.sparkles(t, 1312, 740, 90, 4, 41);
    return lab(t, c, { hF: 1, hPose: hazelPoint(t, 's29') ? 'point' : 'clip', hLook: [.8, -.4], pLook: [-.7, .3], bLook: [.8, .3], front: ex });
  });
  boardShot('s30', () => S('s31'));
  // s31–s32: "a MILLION pebbles!" ... "one seed cake would cost a million pebbles."
  function pebbleHeap(t) {
    const w = W('s31', 'million'), lt = t - (w - .2);
    if (lt <= 0) return '';
    let s = '';
    const n = 70, r = R(88);
    for (let i = 0; i < n; i++) {
      const d = r() * 1.1, x0 = LB.px + (r() - .5) * 340, sz = .5 + r() * .45, rot = r() * 360;
      const row = Math.floor(i / 12), lx = LB.px + (r() - .5) * (300 - row * 40), ly = 772 - row * 22 - r() * 10;
      const u = clamp((lt - d) / .5); if (u <= 0) continue;
      const y = lerp(250, ly, Ease.in(u)), x = lerp(x0, lx, u);
      s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot + u * 90)}) scale(${f2(sz)})">${ICON.pebble(1)}</g>`;
    }
    return s;
  }
  cut(S('s31'), t => {
    const c = camKF(t, [[S('s31'), [686, 640, 2.15]], [W('s31', 'million') - .3, [690, 640, 2.2]], [S('s32'), [612, 610, 1.85]]], Ease.sine);
    const w = W('s31', 'million');
    const buried = prog(t, w + .3, w + 1.4, Ease.lin);
    const ex = pebbleHeap(t);
    return lab(t, c, { pPose: 'hold', pCoin: false, pF: -1, pMood: t > W('s31', 'if') ? 'excited' : 'wonder', pLook: t < W('s31', 'if') ? [.1, -.5] : TO_CAM, pY: LB.py + 40 * buried, front: ex, hLook: [.7, .2], bLook: [.7, .2] });
  });
  cut(S('s32'), t => {
    const c = camKF(t, [[S('s32'), [612, 600, 1.85]], [En('s32') + .4, [622, 596, 1.9]]], Ease.sine);
    const tg = prog(t, W('s32', 'cost') - .1, W('s32', 'cost') + .35, Ease.lin);
    const ex = pebbleHeap(t);
    // the price card: one seed cake = a million pebbles
    const ui = FX.parch(470, 236, 600, 300, `<g transform="translate(-178 10)">${ICON.seedcake(2.15)}</g>` + txt(118, -62, '1 seed cake =', { size: 38, font: 'Nunito', weight: 900, fill: K('#6b3f12'), stroke: false, max: 320 }) + txt(118, 20, '1,000,000', { size: 72, fill: K('#a8483a'), stroke: false, max: 300 }) + txt(118, 82, 'pebbles!', { size: 44, font: 'Nunito', weight: 900, fill: K('#6b3f12'), stroke: false, max: 320 }), tg, { rot: -2 });
    return lab(t, c, { pPose: 'hold', pCoin: false, pF: -1, pMood: t > W('s32', 'million') ? 'sad' : 'excited', pLook: t > W('s32', 'cost') ? [.7, -.6] : [-.7, -.2], pY: LB.py + 40, front: ex, hF: -1, hPose: 'clip', hMood: 'smug', hLook: [.6, .1] }) + ui;
  });
  // s33: accepted. Everyone nods; the finished chart glows from top to bottom
  cut(S('s33'), t => {
    const c = camKF(t, [[S('s33'), [1004, 474, 1.11]], [S('s34'), [1010, 472, 1.13]]], Ease.sine);
    const ok = [['grandpa', LB.gx + 250, 520, .1], ['sammy', LB.px, 540, 0], ['benny', LB.bx, 440, .2]].map(([n, x, y, d]) => okChip(x, y, prog(t, W('s33', 'everybody') + d, W('s33', 'everybody') + d + .4, Ease.lin) * (1 - prog(t, S('s34') - .1, S('s34') + .2, Ease.lin)))).join('');
    return lab(t, c, { hF: 1, hPose: hazelPoint(t, 's33') ? 'point' : 'clip', hLook: [.8, -.4], gLook: [.6, -.2], pLook: [.7, -.3], bLook: [.8, -.3], front: ok });
  });
  // ───────── s34–s36: VALUE ─────────
  const SMILE_PEBBLE = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${ICON.pebble(1)}<circle cx="-8" cy="-2" r="2.6" fill="${STYLE_V2 ? V.PAL.ink : OUT}"/><circle cx="10" cy="-4" r="2.6" fill="${STYLE_V2 ? V.PAL.ink : OUT}"/><path d="M-10 8 Q2 16 14 6" stroke="${STYLE_V2 ? V.PAL.ink : OUT}" stroke-width="2.6" fill="none"${STYLE_V2 ? ' stroke-linecap="round"' : ''}/></g>`;
  const valueP = t => prog(t, W('s34', "doesn't") - .2, W('s34', "doesn't") + .2, Ease.lin);
  const VALUE_CARD = (t, p, x = 1400, y = 262) => FX.vocab(x, y, 'VALUE', 'how much something is worth to people', `<g transform="translate(-14 6)">${coin(0, 0, 26, { glow: .3 })}</g>${STYLE_V2 ? `<g transform="translate(22 -18) scale(.9)"><path d="M0 12 C-26 -8 -14 -28 0 -14 C14 -28 26 -8 0 12Z" fill="${V.PAL.coral}"/><path d="M0 12 C14 -2 22 -12 18 -20 C24 -8 14 2 0 12Z" fill="${V.PAL.coralDk}"/></g>` : `<path transform="translate(22 -18) scale(.9)" d="M0 12 C-26 -8 -14 -28 0 -14 C14 -28 26 -8 0 12Z" fill="#e07a6a" stroke="${OUT}" stroke-width="3"/>`}`, p, { w: 640 });
  cut(S('s34'), t => {
    const c = camKF(t, [[S('s34'), [560, 580, 1.85]], [W('s34', 'we') - .15, [572, 576, 1.92]]], Ease.sine);
    const p1 = prog(t, W('s34', 'tiny') - .1, W('s34', 'tiny') + .3, Ease.lin), p2 = prog(t, W('s34', 'smiling') - .1, W('s34', 'smiling') + .3, Ease.lin);
    let ui = '';
    ui += FX.parch(1060, 250, 300, 250, coin(0, -20, 44, { glow: .5 }) + txt(0, 80, 'tiny coin', { size: 34, font: 'Nunito', weight: 900, fill: K('#6b3f12'), stroke: false }) + `<g transform="translate(110 -80)">${chalkTickInk(0, 0, 1.4)}</g>`, p1, { rot: -2 });
    ui += FX.parch(1400, 250, 300, 250, SMILE_PEBBLE(0, -14, 2.4) + txt(0, 80, 'big rock', { size: 34, font: 'Nunito', weight: 900, fill: K('#6b3f12'), stroke: false }) + (p2 > 0 ? `<g transform="translate(110 -80)" opacity="${f2(prog(t, W('s34', "doesn't") - .2, W('s34', "doesn't") + .1, Ease.lin))}"><path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke="#c4553d" stroke-width="11"/></g>` : ''), p2, { rot: 2 });
    return lab(t, c, { gLook: [.6, -.1], pLook: [-.7, -.2], bLook: [-.6, -.1], bF: -1, pPose: 'hold', pCoinGlow: .7 }) + `<g opacity="${f2(1 - valueP(t))}">${ui}</g>` + VALUE_CARD(t, valueP(t));
  });
  cut(W('s34', 'we') - .15, t => {
    const c = camKF(t, [[W('s34', 'we') - .15, [652, 560, 2.0]], [S('s36'), [675, 566, 2.1]]], Ease.sine);
    const a = prog(t, W('s34', 'agree') - .15, W('s34', 'agree') + .4, Ease.lin), l = prog(t, W('s34', 'scoop') - .15, W('s34', 'scoop') + .4, Ease.lin);
    // the two traits that give the coin its value pop above it (the same badges as the chart), the VALUE card beside them
    const badge = (n, x, p) => p <= 0 ? '' : PROP.trait(n, x, -22, 1.05, { pop: p, t, glow: p > .99 ? .5 : 0 }) + `<g opacity="${f2(clamp(p * 2))}">${txt(x, 108, n.toUpperCase(), { size: 38, font: 'Nunito', weight: 900, fill: K('#6b3f12'), stroke: false, max: 250 })}</g>`;
    const ui = FX.parch(520, 250, 660, 300, badge('accepted', -160, a) + badge('limited', 160, l), clamp(a * 1.5), { rot: -1 });
    return lab(t, c, { pPose: 'hold', pLook: [.4, .2], pMood: 'wonder', pCoinGlow: .9 }) + ui + VALUE_CARD(t, valueP(t), 1400, 250);
  });
  cut(S('s36'), t => {
    const c = camKF(t, [[S('s36'), [690, 650, 2.8]], [S('s37'), [688, 646, 2.95]]], Ease.sine);
    const g = env(t, S('s36') + .15, S('s36') + 1.2, .2, .5);
    return lab(t, c, { pPose: 'hold', pLook: [-.9, .3], pMood: t > W('s36', 'interesting') - .3 ? 'happy' : 'wonder', pCoinGlow: .7 + g, extra: FX.star(LB.px - 100, LB.py - 92, 14 * g, g) });
  });
  cut(S('s37'), t => {
    const c = camKF(t, [[S('s37'), [560, 584, 1.85]], [En('s37') + .5, [575, 570, 1.72]]], Ease.sine);
    return lab(t, c, { gLook: [.7, -.3], gSmile: true, pLook: [.7, -.3], bLook: [-.7, -.2], bF: -1, hLook: [.9, -.2], pPose: 'hold' });
  });

  // ═════════════════════════════ THE RING WINDOW: Silver in the Sacks ═════════════════════════════
  // Episode 1's convention: Grandpa touches the oak, the rings ripple, the knothole glows and opens into a window;
  // the Bible scenes are painted and letterboxed, the kids' reactions are cut in, and the window closes back to the oak.
  const KNOT = [960 + 70, 900 - 330];   // the knothole, in oak_tree coordinates
  // window light: style 2 uses its own soft glow and honey tones (no bright saturated halo)
  const HALO = STYLE_V2 ? 'stGlow' : 'gHalo', KNOT_COL = STYLE_V2 ? V.PAL.honeyLit : '#ffd86b', RING_COL = STYLE_V2 ? V.PAL.honeyLit : '#ffe7a0';
  function oakScene(t, c, inner, o = {}) {
    return world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: o.rays || 0 }) + inner + (o.front || '')]]);
  }
  // the family at the trunk (the same places as Episode 1); o overrides moods and poses for each reaction
  function ringCast(t, o = {}) {
    let s = '';
    s += A('grandpa', t, { x: 600, y: 930, s: .8, pose: 'touch', reach: prog(t, S('r00') - .2, S('r00') + 1, Ease.io), look: o.gLook || [.6, -.3], lid: o.gLid !== undefined ? o.gLid : .3, headDy: o.gNod || 0 });
    s += A('hazel', t, { x: 1250, y: 935, s: .95, f: -1, pose: o.hPose || 'clip', look: o.hLook || [1, -.3], mood: o.hMood || 'wonder', tilt: o.hTilt || 0, headDy: o.hDy || 0 });
    s += A('benny', t, { x: 1430, y: 940, s: .9, f: -1, pose: o.bPose || 'idle', look: o.bLook || [1, -.4], mood: o.bMood || 'surprised', bowtie: 'maple', flour: .2 });
    s += A('sammy', t, { x: 1110, y: 935 + (o.pDy || 0), s: 1, f: -1, pose: o.pPose || 'hold', lift: .6, look: o.pLook || [1, -.6], mood: o.pMood || 'wonder', coinGlow: .4 });
    if (o.glow > 0) s += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="700" ry="520" fill="url(#${HALO})" opacity="${f2(o.glow * .5)}"/>`;
    return s;
  }
  const knotLight = (g = 1) => `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="70" ry="88" fill="${KNOT_COL}" opacity="${f2(g)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="260" ry="300" fill="url(#${HALO})" opacity="${f2(g)}"/>`;
  // the kids at the glowing window, lit by it (a reaction shot inside the letterbox)
  function windowReaction(t, c, o = {}, ui = '') {
    const inner = ringCast(t, { glow: 1, ...o }) + knotLight(1) + (o.extra || '');
    return oakScene(t, c, inner, { rays: 1 }) + `<rect width="1920" height="1080" fill="#2a1a08" opacity=".18"/>` + ui + FX.letterbox(1);
  }
  // a painted Bible scene: plate + its Live layer inside one camera, letterboxed
  const PAINT = {
    canaan: t => P('rw_canaan') + RW.canaanLive(t),
    granary: t => P('rw_granary') + RW.granaryLive(t, { t0: W('r05', 'weighed') + .2 }),
    joseph: t => P('rw_joseph') + RW.josephLive(t),
    sack: t => P('rw_sack') + RW.sackMouthLive(t),
    jacob: t => P('rw_jacob2') + RW.jacobDoubleLive(t),
    lydia: t => P('rw_lydia') + RW.lydiaLive(t, { strike: lydiaStrike(t) }),
    illum: t => P('rw_illumH') + RW.illuminatedLive(t),
  };
  const paint = (t, name, c, extra = '') => world(c, [[1, PAINT[name](t) + extra]]);

  // ───────── on-screen words for the window (cream backing, dark ink: always readable on the paintings) ─────────
  // spoken word times of a beat, and karaoke progress over a run of its words (for the verse highlight)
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
  const VERSE_Y = 848;
  const verse = (text, ref, p, hl, o = {}) => FX.verse(960, o.y || VERSE_Y, o.w || 1440, text, ref, p, hl, { size: o.size || 46, wrap: o.wrap });
  function kidCard(x, y, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 42, w = Math.min(o.maxW || 1300, textW(text, size, 'Nunito', 900) + 110);
    return FX.parch(x, y, w, size + 54, txt(0, size * .36, text, { size, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, max: w - 70 }), p, { rot: o.rot || 0, _frame: STYLE_V2 ? { col: V.PAL.sageDk } : undefined });
  }
  // a small museum-style name tag with a thin pointer to what it names
  function nameTag(x, y, text, p, pt) {
    if (p <= 0) return '';
    const size = 38, w = textW(text, size, 'Fraunces', 700) + 56, k = popScale(p);
    let s = '';
    if (STYLE_V2) {   // a cream pill with a teal band; the pointer is a cream line on a soft shadow, ending in a teal pin
      const { PAL, C } = V;
      if (pt) s += `<g opacity="${f2(clamp(p * 2))}"><path d="M${f1(x + 3)} ${f1(y + 4)} L${f1(pt[0] + 3)} ${f1(pt[1] + 4)}" stroke="${C.shadow}" stroke-width="5" opacity=".3"/><path d="M${f1(x)} ${f1(y)} L${f1(pt[0])} ${f1(pt[1])}" stroke="${PAL.milk}" stroke-width="5"/><circle cx="${f1(pt[0] + 2)}" cy="${f1(pt[1] + 3)}" r="10" fill="${C.shadow}" opacity=".3"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="10" fill="${C.frame}"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="4.5" fill="${PAL.milk}"/></g>`;
      return s + `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${V.pill(w, 64, { band: 5 })}${txt(0, 13, text, { size, font: 'Fraunces', weight: 700, fill: C.title, stroke: false })}</g>`;
    }
    if (pt) s += `<path d="M${f1(x)} ${f1(y)} L${f1(pt[0])} ${f1(pt[1])}" stroke="#fff4dc" stroke-width="5" opacity="${f2(clamp(p * 2) * .9)}"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="7" fill="#fff4dc" stroke="${OUT}" stroke-width="3" opacity="${f2(clamp(p * 2))}"/>`;
    s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})"><rect x="${f1(-w / 2)}" y="-32" width="${f1(w)}" height="64" rx="32" fill="#fff4dc" stroke="${OUT}" stroke-width="4"/>${txt(0, 13, text, { size, font: 'Fraunces', weight: 700, fill: K('#5a3412'), stroke: false })}</g>`;
    return s;
  }
  // a place card (title + subtitle) in the top-left corner of the picture
  function placeCard(title, sub, p, x = 330, y = 210) {
    if (p <= 0) return '';
    const w = Math.max(textW(title, 46, 'Fraunces', 700), textW(sub, 34, 'Nunito', 800)) + 80;
    return FX.parch(x - 165 + w / 2, y, w, 128, txt(0, -6, title, { size: 46, font: 'Fraunces', weight: 700, fill: K('#5a3412'), stroke: false }) + txt(0, 40, sub, { size: 34, font: 'Nunito', weight: 800, fill: STYLE_V2 ? V.C.teal : '#3b2719', stroke: false }), p, { rot: -1, _frame: STYLE_V2 ? { col: V.PAL.woodDk } : undefined });
  }
  const show = (t, a, b, r = .3) => env(t, a, b, r, r);
  const toScr = (c, q) => [960 + (q[0] - c[0]) * c[2], 540 + (q[1] - c[1]) * c[2]];   // world point → screen, for tag pointers

  // ───────── r00: Grandpa touches the bark; rings ripple; the knothole glows ─────────
  trans(S('r00'), 'fade', 1.0);
  cut(S('r00'), t => {
    const lt = t - S('r00');
    const glow = prog(lt, 2.1, 3.3, Ease.sine);
    let inner = ringCast(t, { glow, pMood: 'wonder', hMood: 'wonder', bMood: 'surprised' });
    // ripples on the trunk from Grandpa's touch (ripple sfx at +0.4 and +1.6)
    for (let k = 0; k < 5; k++) { const a = lt - .4 - k * .35; if (a < 0 || a > 2.6) continue; const rr = 30 + a * 260; inner += `<ellipse cx="880" cy="${KNOT[1] + 40}" rx="${f1(rr)}" ry="${f1(rr * 1.2)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(8 * (1 - a / 2.6))}" opacity="${f2(.8 * (1 - a / 2.6))}"/>`; }
    if (glow > 0) inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(58 + glow * 6)}" ry="${f1(74 + glow * 6)}" fill="${KNOT_COL}" opacity="${f2(glow)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(160 + glow * 80)}" ry="${f1(190 + glow * 80)}" fill="url(#${HALO})" opacity="${f2(glow * .9)}"/>`;
    const c = camKF(t, [[S('r00'), [900, 640, 1.2]], [En('r00'), [980, 600, 1.4]]], Ease.sine);
    return oakScene(t, c, inner, { rays: .6 }) + FX.segCard('The Ring Window', 'Silver in the Sacks', prog(t, S('r00') + .2, S('r00') + 2.9, Ease.lin));
  });
  // ───────── r01: counting back through the rings ─────────
  // style 2: Grandpa Moss's foreleg (the colours of his style-2 rig): a skin plane split lit/shade, scale plates, cream claws
  function forelegV2() {
    const { fill, split, poly } = V, SK = '#aaa47c', LIT = '#bfba93', DK = '#8b8562', NAIL = '#efe4c8', NAILDK = '#d6c6a1';
    const leg = 'M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z', paw = 'M-80 -56 C-70 -110 70 -110 84 -56Z';
    let g = fill(leg, SK) + split(leg, poly([[30, -70], [140, -70], [140, 270], [50, 270]]), DK) + split(leg, poly([[-140, -70], [-80, -70], [-110, 270], [-140, 270]]), LIT);
    g += [[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="${LIT}"/><path d="M${x - 26} ${y} q26 22 52 0 q-26 10 -52 0z" fill="${DK}" opacity=".7"/>`).join('');
    g += fill(paw, '#a29c74') + split(paw, poly([[-90, -78], [90, -78], [90, -50], [-90, -50]]), DK);
    g += [-44, 0, 44].map(x => fill(`M${x - 14} -96 L${x} -136 L${x + 14} -96Z`, NAIL) + fill(`M${x} -136 L${x + 14} -96 L${x + 4} -96Z`, NAILDK)).join('');
    return `<g transform="translate(470 900) rotate(-38)">${g}</g>`;
  }
  cut(S('r01'), t => {
    const c = camKF(t, [[S('r01'), [900, 560, 1.0]], [En('r01'), [1040, 520, 1.25]]]);
    let inner = P('bark') + RW.barkLive(t, S('r01') - .2, .55 + .25 * prog(t, S('r01'), En('r01')));
    // Grandpa's scaly foreleg reaches in from the corner; claws rest on the bark
    inner += STYLE_V2 ? forelegV2() : `<g transform="translate(470 900) rotate(-38)"><path d="M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z" fill="#9a9a6a" stroke="${OUT}" stroke-width="6"/>${[[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="#b4b07a" stroke="#6f6c48" stroke-width="3"/>`).join('')}<path d="M-80 -56 C-70 -110 70 -110 84 -56Z" fill="#a8a674" stroke="${OUT}" stroke-width="6"/>${[-44, 0, 44].map(x => `<path d="M${x - 14} -96 L${x} -136 L${x + 14} -96Z" fill="#efe4c4" stroke="${OUT}" stroke-width="4"/>`).join('')}</g>`;
    // ring labels as he counts back (one at a time, in the same place)
    const labs = [
      ['past the Harvest Fairs', W('r01', 'harvest') - .3, W('r01', 'first') - .6, ICON.calendar(.5)],
      ['past the very first coin ever stamped', W('r01', 'first') - .4, W('r01', 'time') - .5, `<g transform="scale(.9)">${coin(0, 0, 30)}</g>`],
      ['to a time with no coins at all', W('r01', 'time') - .3, En('r01') + 1, `<g transform="translate(0 22)">${PROP.hacksilver(0, 0, .42, 7, 3)}</g>`],
    ];
    let ui = '';
    labs.forEach(([l, a, b, ic]) => {
      const p = show(t, a, b, .35); if (p <= 0) return;
      const size = fitSize(l, 760, 46, 'Fraunces', 700), w = textW(l, size, 'Fraunces', 700) + 190;
      ui += `<g opacity="${f2(p)}" transform="translate(960 160) scale(${f2(.92 + .08 * p)})">${STYLE_V2 ? V.pill(w, 104, { band: 8 }) : `<rect x="${f1(-w / 2)}" y="-52" width="${f1(w)}" height="104" rx="52" fill="#2a1a10" opacity=".72"/>`}<g transform="translate(${f1(-w / 2 + 70)} 0)">${ic}</g>${txt(48, 16, l, { size, font: 'Fraunces', weight: 700, fill: STYLE_V2 ? V.C.title : '#ffe9a0', stroke: false })}</g>`;
    });
    return world(c, [[1, inner]]) + ui + FX.vignette(.9);
  });
  // ───────── r02: the knothole becomes a window onto Canaan ─────────
  cut(S('r02'), t => {
    const lt = t - S('r02'), p = clamp(lt / 2.6);
    const k = lerp(1.25, 2.6, Ease.in(p));
    let s = world([1040, 520, k], [[1, P('bark') + RW.barkLive(t, null, .9)]]);
    const rx = lerp(200, 1500, Ease.in(p)) * k / 1.25 * .52, ry = lerp(245, 1500, Ease.in(p)) * k / 1.25 * .52;
    s += `<clipPath id="c_win"><ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath>`;
    s += `<g clip-path="url(#c_win)">${paint(t, 'canaan', [960, 560, lerp(1.25, 1.05, p)])}</g>`;
    s += `<ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(26 * (1 - p) + 4)}" opacity=".9"/>`;
    return s + FX.letterbox(prog(lt, 1.6, 3.4, Ease.io));
  });
  // ───────── r03: famine in Canaan; the brothers go down to buy grain ─────────
  cut(S('r03'), t => {
    const c = camKF(t, [[S('r03'), [960, 560, 1.05]], [W('r03', "joseph's") - .5, [930, 566, 1.1]], [En('r03') + .4, [1010, 580, 1.2]]], Ease.sine);
    const pc = show(t, W('r03', 'famine') - .5, W('r03', 'bible') - .2);
    const wv = W('r03', "joseph's"), endV = W('r03', 'egypt', 1) + .6;
    const vp = prog(t, wv - .6, wv - .1, Ease.lin), hl = sung(t, 'r03', "joseph's", 10);
    const kid = prog(t, W('r03', 'corn', 1) - .25, W('r03', 'corn', 1) + .2, Ease.lin);
    return paint(t, 'canaan', c) + placeCard('Canaan', 'a terrible famine', pc) + verse('"Joseph\'s ten brethren went down to buy corn in Egypt."', 'Genesis 42:3', vp, hl) + kidCard(960, 666, '“Corn” means grain.', kid) + FX.letterbox(1);
  });
  // ───────── r04: Benny: "How did they pay?" ─────────
  cut(S('r04'), t => {
    const c = camKF(t, [[S('r04'), [1300, 790, 1.8]], [En('r04'), [1310, 786, 1.86]]], Ease.sine);
    const q = prog(t, W('r04', 'pay') - .1, W('r04', 'pay') + .35, Ease.lin);
    const qm = q > 0 ? `<g transform="translate(1500 620) scale(${f2(popScale(q) * .42)})">${PROP.questionMark(0, 0, 1, { t, spin: Math.sin(t * 2) * .5 })}</g>` : '';
    return windowReaction(t, c, { bPose: 'shrug', bMood: 'skeptic', bLook: [.4, -.2], pLook: [-.6, -.3], hLook: [-.6, -.2], extra: qm });
  });
  // ───────── r05–r06: the granary in Egypt: silver weighed on a balance ─────────
  cut(S('r05'), t => {
    const c = camKF(t, [[S('r05'), [1120, 560, 1.42]], [En('r05') + .2, [1112, 556, 1.48]]], Ease.sine);
    const tg = show(t, W('r05', 'silver') + .15, En('r05') + .3);
    const tw = show(t, W('r05', 'weighed') - .1, En('r05') + .3);
    return paint(t, 'granary', c) + nameTag(520, 250, 'silver', tg, toScr(c, [905, 676])) + nameTag(1380, 250, 'weighed on a scale', tw, toScr(c, [1150, 516])) + FX.letterbox(1);
  });
  cut(S('r06'), t => paint(t, 'granary', camKF(t, [[S('r06'), [1010, 560, 1.22]], [En('r06') + .3, [960, 556, 1.06]]], Ease.sine)) + FX.letterbox(1));
  // ───────── r07: Hazel: silver works like money (three of the six traits, same badges as the chart) ─────────
  cut(S('r07'), t => {
    const c = camKF(t, [[S('r07'), [1200, 790, 1.74]], [En('r07'), [1206, 786, 1.8]]], Ease.sine);
    const tr = [['durable', W('r07', 'rot'), 600], ['portable', W('r07', 'carry'), 960], ['accepted', W('r07', 'wants'), 1320]];
    let ui = '';
    tr.forEach(([n, w, x]) => { const p = prog(t, w - .2, w + .3, Ease.lin); if (p > 0) ui += PROP.trait(n, x, 236, 1, { pop: p, label: true, t, glow: p > .99 ? .35 : 0 }); });
    return windowReaction(t, c, { hPose: 'tap', hMood: 'determined', hLook: [-.5, -.2], pLook: [-.7, -.3], bLook: [.9, -.2] }, ui);
  });
  // ───────── r08–r10: Joseph knows his brothers; the silver goes back into the sacks ─────────
  // (style 2's hall shows no people: the tags name the ten sacks and the seal ring, and their pins touch them)
  cut(S('r08'), t => {
    const c = camKF(t, [[S('r08'), [720, 560, 1.24]], [W('r08', 'joseph') - .3, [900, 556, 1.08]], [En('r08') + .2, [1060, 536, 1.16]]], Ease.sine);
    const tj = show(t, W('r08', 'joseph') - .1, W('r08', 'recognize') - .4), tb = show(t, W('r08', 'brother') - .1, W('r08', 'recognize') - .4);
    return paint(t, 'joseph', c) + nameTag(520, 230, STYLE_V2 ? 'the brothers’ sacks' : 'his brothers', tb, toScr(c, STYLE_V2 ? [582, 655] : [590, 455])) + nameTag(1640, 250, STYLE_V2 ? 'Joseph’s seal ring' : 'Joseph', tj, toScr(c, STYLE_V2 ? [1348, 488] : [1345, 430])) + FX.letterbox(1);
  });
  // the slow push-in: he knows them, and hides his tears (4.6 s)
  cut(S('r09'), t => paint(t, 'joseph', camKF(t, [[S('r09'), [1150, 516, 1.18]], [En('r09'), [RW.FOCUS2.josephFace[0], RW.FOCUS2.josephFace[1], 1.6]]], Ease.io)) + FX.letterbox(1));
  // he quietly has the silver put back (the camera eases back off his face)
  cut(S('r10'), t => paint(t, 'joseph', camKF(t, [[S('r10'), [RW.FOCUS2.josephFace[0], RW.FOCUS2.josephFace[1], 1.6]], [W('r10', 'on'), [1170, 500, 1.36]]], Ease.sine)) + FX.letterbox(1));
  // on the way home: behold, the silver in the sack's mouth (glint sfx)
  cut(W('r10', 'on') - .1, t => {
    const c = camKF(t, [[W('r10', 'on') - .1, [960, 560, 1.06]], [W('r10', 'behold') - .2, [985, 622, 1.12]], [En('r10') + .4, [1000, 662, 1.2]]], Ease.sine);
    const vp = prog(t, W('r10', 'behold') - .45, W('r10', 'behold') + .05, Ease.lin), hl = sung(t, 'r10', 'behold', 7);
    const gl = env(t, W('r10', 'mouth') - .95, W('r10', 'mouth') + .4, .15, .5);
    const ex = gl > 0 ? FX.star(1030, 760, 22 * gl, gl, '#ffffff') + FX.sparkles(t, 1030, 766, 46, 4, 51) : '';
    return paint(t, 'sack', c, ex) + verse('"behold, it was in his sack\'s mouth."', 'Genesis 42:27', vp, hl) + FX.letterbox(1);
  });
  // ───────── r11: Sammy: JACKPOT! ─────────
  cut(S('r11'), t => {
    const c = camKF(t, [[S('r11'), [1112, 834, 2.35]], [En('r11'), [1112, 830, 2.45]]], Ease.sine);
    const jk = W('r11', 'jackpot'), hop = (() => { const a = t - (jk - .1); return a > 0 && a < .5 ? -Math.sin(a / .5 * Math.PI) * 40 : 0; })();
    const ex = t > jk - .15 ? FX.sparkles(t, 1110, 840, 90, 7, 61, '#ffe08a') : '';
    return windowReaction(t, c, { pPose: t > jk - .2 ? 'raise' : 'hold', pMood: 'excited', pLook: [.2, -.2], pDy: hop, hMood: 'worried', hLook: [.9, .2], bLook: [.9, .2], extra: ex });
  });
  // ───────── r12: "What is this that God hath done unto us?" ─────────
  cut(S('r12'), t => {
    const c = camKF(t, [[S('r12'), [900, 470, 1.3]], [En('r12') + .4, [890, 450, 1.4]]], Ease.sine);
    const vp = prog(t, W('r12', 'what') - .45, W('r12', 'what') + .05, Ease.lin), hl = sung(t, 'r12', 'what', 9);
    return paint(t, 'sack', c) + verse('"What is this that God hath done unto us?"', 'Genesis 42:28', vp, hl) + FX.letterbox(1);
  });
  // ───────── r13–r14: back in Canaan, Jacob sends double silver ─────────
  cut(S('r13'), t => {
    const c = camKF(t, [[S('r13'), [960, 560, 1.05]], [W('r14', 'take') - .5, [940, 572, 1.12]]], Ease.sine);
    return paint(t, 'jacob', c) + placeCard('Back home in Canaan', 'the next trip', show(t, S('r13') + .2, W('r14', 'take') - .6)) + FX.letterbox(1);
  });
  cut(W('r14', 'take') - .5, t => {
    const c = camKF(t, [[W('r14', 'take') - .5, [932, 630, 1.28]], [En('r14') + .3, [940, 624, 1.36]]], Ease.sine);
    const w1 = W('r14', 'take'), w2 = W('r14', 'per');
    const v1 = prog(t, w1 - .45, w1 - .05, Ease.lin) * (1 - prog(t, w2 - .55, w2 - .25, Ease.lin)), h1 = sung(t, 'r14', 'take', 6);
    const v2 = prog(t, w2 - .25, w2 + .1, Ease.lin), h2 = sung(t, 'r14', 'per', 6);
    const kid = prog(t, W('r14', 'maybe') - .2, W('r14', 'maybe') + .25, Ease.lin);
    let s = paint(t, 'jacob', c);
    s += verse('"take double money in your hand"', 'Genesis 43:12', v1, h1);
    s += verse('"peradventure it was an oversight."', 'Genesis 43:12', v2, h2);
    return s + kidCard(960, 688, 'Maybe it was a mistake.', kid) + FX.letterbox(1);
  });
  // ───────── r15: Hazel, softly: they gave it back ─────────
  cut(S('r15'), t => windowReaction(t, camKF(t, [[S('r15'), [1236, 800, 1.95]], [En('r15') + .3, [1240, 796, 2.08]]], Ease.sine), { hPose: 'hug', hMood: 'happy', hLook: [.9, -.4], hTilt: 4, pLook: [-.7, -.2], pMood: 'happy', bLook: [.9, -.3], bMood: 'happy' }));
  // ───────── r16: money works when people trust each other; the brothers learn honesty ─────────
  cut(S('r16'), t => {
    const c = camKF(t, [[S('r16'), [1040, 520, 1.25]], [En('r16') + .4, [1080, 500, 1.34]]], Ease.sine);
    const p = prog(t, W('r16', 'money') - .2, W('r16', 'money') + .3, Ease.lin);
    const tr = prog(t, W('r16', 'trust') - .1, W('r16', 'trust') + .5, Ease.lin), ho = prog(t, W('r16', 'honesty') - .1, W('r16', 'honesty') + .4, Ease.lin);
    const L1 = 'Money only works when people', L2 = 'each other.', wL = textW(L1, 44, 'Nunito', 900), wT = textW('TRUST', 50, 'Nunito', 900), wR = textW(L2, 44, 'Nunito', 900);
    const tot = wL + 18 + wT + 16 + wR;
    let inner = txt(0, 14, L1, { size: 44, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, anchor: 'end' });
    inner += `<g transform="translate(${f1(18 + wT / 2)} 0) scale(${f2(.6 + .4 * popScale(tr))})" opacity="${f2(clamp(tr * 2))}">${txt(0, 14, 'TRUST', { size: 50, font: 'Nunito', weight: 900, fill: K('#2a7a4a'), stroke: false })}</g>`;
    inner += `<g opacity="${f2(clamp(tr * 2))}">${txt(18 + wT + 16, 14, L2, { size: 44, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, anchor: 'start' })}</g>`;
    const card = FX.parch(960, VERSE_Y, Math.min(1500, tot + 120), 120, `<g transform="translate(${f1(wL - tot / 2)} 0)">${inner}</g>`, p);
    const hon = ho > 0 ? `<g transform="translate(960 668) scale(${f2(popScale(ho))})">${STYLE_V2 ? V.pill(340, 80, { col: V.PAL.ochreDk, band: 6 }) : `<rect x="-170" y="-40" width="340" height="80" rx="40" fill="#fff4dc" stroke="#c9961e" stroke-width="5"/>`}${txt(0, 14, 'HONESTY', { size: 42, font: 'Nunito', weight: 900, fill: K('#7a3d0a'), stroke: false, ls: 3 })}</g>` : '';
    return paint(t, 'jacob', c) + card + hon + FX.letterbox(1);
  });
  // ───────── r17–r19: centuries later, in Lydia: the first stamped coins (engraving) ─────────
  // the moneyer's hammer lands on the hammer sfx (r17) and on the ting (r19); between strikes it rests, half raised
  function lydiaStrike(t) {
    let st = .2 + .03 * Math.sin(t * 1.6);
    for (const ti of [S('r17') + .9, S('r17') + 1.9, S('r19') + .4]) {
      const a = t - ti;
      if (a > -.5 && a < -.12) st = lerp(.2, 0, Ease.io((a + .5) / .38));
      else if (a >= -.12 && a < 0) st = Ease.in((a + .12) / .12);
      else if (a >= 0 && a < .14) st = 1;
      else if (a >= .14 && a < .62) st = lerp(1, .2, Ease.io((a - .14) / .48));
    }
    return st;
  }
  const centuries = t => { const p = show(t, S('r17') + .45, W('r18', 'lydia') - .3); return p > 0 ? `<g opacity="${f2(p)}">${STYLE_V2 ? `<ellipse cx="968" cy="550" rx="560" ry="96" fill="${V.C.shadow}" opacity=".18"/><ellipse cx="960" cy="540" rx="560" ry="96" fill="${V.PAL.milk}" opacity=".9"/><ellipse cx="960" cy="540" rx="546" ry="84" fill="none" stroke="${V.PAL.ochre}" stroke-width="2.5" opacity=".8"/>` : `<ellipse cx="960" cy="540" rx="560" ry="96" fill="#fff4dc" opacity=".82"/>`}${txt(960, 562, 'Centuries later...', { size: 72, font: 'IM Fell English', fill: K('#5a3412'), stroke: false, italic: true })}</g>` : ''; };
  cut(S('r17'), t => {
    const lt = t - S('r17'), x = prog(lt, .15, 1.25, Ease.io);
    let s = x < 1 ? paint(t, 'jacob', [1080 + lt * 10, 500, 1.34 + lt * .02]) : '';
    if (x > 0) s += `<g opacity="${f2(x)}">${paint(t, 'lydia', [960, 560, 1.12 - .06 * x])}</g>`;
    // soft time rings sweep outward (no flash)
    for (let k = 0; k < 6; k++) { const a = lt - k * .22; if (a < 0 || a > 1.8) continue; s += `<circle cx="960" cy="540" r="${f1(a * 760)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(22 * (1 - a / 1.8))}" opacity="${f2(.55 * (1 - a / 1.8))}"/>`; }
    return s + centuries(t) + FX.letterbox(1);
  });
  cut(S('r18'), t => {
    const c = camKF(t, [[S('r18'), [960, 560, 1.06]], [En('r18') + .3, [930, 556, 1.12]]], Ease.sine);
    const pl = show(t, W('r18', 'lydia') - .2, En('r18') + .5);
    const el = prog(t, W('r18', 'electron') - .2, W('r18', 'electron') + .3, Ease.lin) * (1 - prog(t, En('r18') + .1, En('r18') + .4, Ease.lin));
    const gs = prog(t, W('r18', 'gold') - .1, W('r18', 'gold') + .3, Ease.lin), nw = prog(t, W('r18', 'weigh') - .3, W('r18', 'weigh') + .2, Ease.lin);
    let call = '';
    if (el > 0) {
      let inner = `<g transform="translate(-150 -18)">${PROP.electrum(0, 0, .8, { stamped: 1 })}</g>`;
      inner += txt(70, -34, 'electrum', { size: 48, font: 'Fraunces', weight: 700, fill: K('#5a3412'), stroke: false, max: 240 });
      inner += `<g opacity="${f2(gs)}">${txt(70, 14, 'gold + silver', { size: 36, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, max: 250 })}</g>`;
      inner += `<g opacity="${f2(nw)}">${txt(0, 70, 'stamped: no need to weigh!', { size: 34, font: 'Nunito', weight: 900, fill: K('#2a7a4a'), stroke: false, max: 430 })}</g>`;
      call = FX.parch(1500, 300, 480, 210, inner, el, { rot: 1 });
    }
    return paint(t, 'lydia', c) + placeCard('Lydia', 'now part of Turkey', pl, 300, 210) + call + centuries(t) + FX.letterbox(1);
  });
  cut(S('r19'), t => {
    const c = camKF(t, [[S('r19'), [1040, 420, 1.3]], [En('r19') + .3, [1083, 340, 1.58]]], Ease.sine);
    const tg = prog(t, S('r19') + .4, S('r19') + .9, Ease.lin);
    const p1 = prog(t, W('r19', 'first') - .2, W('r19', 'first') + .3, Ease.lin), p2 = prog(t, W('r19', '2600') - .15, W('r19', '2600') + .3, Ease.lin);
    const ex = tg > 0 && tg < 1 ? FX.star(1083, 264, 26 * Math.sin(tg * Math.PI), Math.sin(tg * Math.PI), '#fffbe8') : '';
    let card = '';
    if (p1 > 0) card = FX.parch(960, 846, 760, 170, txt(0, -26, 'some of the very first coins', { size: 38, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, max: 680 }) + `<g opacity="${f2(p2)}" transform="translate(0 44) scale(${f2(.8 + .2 * popScale(p2))})">${txt(0, 0, 'about 2,600 years ago', { size: 54, font: 'Fraunces', weight: 700, fill: K('#7a3d0a'), stroke: false, max: 680 })}</g>`, p1);
    return paint(t, 'lydia', c, ex) + card + FX.letterbox(1);
  });
  // ───────── r20–r21: something more precious than silver: the illuminated page ─────────
  cut(S('r20'), t => {
    const x = prog(t, S('r21') - .7, S('r21') + .5, Ease.io);
    let s = x < 1 ? paint(t, 'lydia', camKF(t, [[S('r20'), [1083, 340, 1.58]], [S('r21') + .5, [1000, 420, 1.3]]], Ease.sine)) : '';
    if (x > 0) s += `<g opacity="${f2(x)}">${paint(t, 'illum', [960, 540, lerp(1.08, 1.0, x)])}</g>`;
    // a warm (not bright) glow carries the change of scene
    const g = Math.sin(clamp(x) * Math.PI);
    if (g > 0) s += `<circle cx="960" cy="540" r="900" fill="url(#${HALO})" opacity="${f2(g * .45)}"/>`;
    return s + FX.letterbox(1);
  });
  // ───────── r22: Proverbs 16:16 on the page, lit word by word ─────────
  const PROV = 'ow much better is it to get wisdom than gold! and to get understanding rather to be chosen than silver!';
  cut(S('r22'), t => {
    const p = prog(t, S('r22') - .3, S('r22') + .5, Ease.lin), hl = sung(t, 'r22', 'how', 19);
    return paint(t, 'illum', camKF(t, [[S('r22'), [960, 540, 1.0]], [En('r22') + .5, [960, 540, 1.03]]], Ease.sine), RW.illuminatedText({ text: PROV, ref: 'Proverbs 16:16', p, hl, size: 62 })) + FX.letterbox(1);
  });
  // ───────── r23: what it means, then the window closes back to the oak ─────────
  const CLOSE = () => W('r23', "money's") - 1.0;
  cut(S('r23'), t => {
    const m = prog(t, W('r23', 'means') - .3, W('r23', 'means') + .3, Ease.lin);
    const T = RW.ILLUM.text;
    let txtS = RW.illuminatedText({ text: PROV, ref: 'Proverbs 16:16', p: 1, hl: 1, size: 62 });
    let meaning = '';
    if (m > 0) {
      const lines = ['Getting wisdom is way better', 'than getting gold!'];
      meaning = `<g opacity="${f2(m)}">` + lines.map((l, i) => txt(T.x + T.w / 2, T.y + T.h / 2 - 20 + i * 84, l, { size: 64, font: 'Nunito', weight: 900, fill: K('#5a3412'), stroke: false, max: T.w - 40 })).join('') + `</g>`;
    }
    const page = `<g opacity="${f2(1 - m)}">${txtS}</g>` + meaning;
    return paint(t, 'illum', camKF(t, [[S('r23'), [960, 540, 1.03]], [CLOSE(), [960, 540, 1.06]]], Ease.sine), page) + FX.letterbox(1);
  });
  // the close: petals, the letterbox lifts, the family at the oak; the two big ideas, then the Virtue Spotlight
  cut(CLOSE(), t => {
    const lt = t - CLOSE();
    // the page dissolves into the oak under a soft swirl of golden petals (kept translucent: a warm veil, never a flash)
    const x = prog(lt, .45, 1.15, Ease.io);
    let s = '';
    const oak = () => oakScene(t, camKF(t, [[CLOSE() + .5, [990, 600, 1.12]], [En('r24'), [980, 580, 1.04]]], Ease.sine), ringCast(t, { glow: 1 - prog(lt, .9, 2.2), gLook: [.7, -.1], gLid: .2, pMood: 'happy', pLook: [1, -.2], hMood: 'happy', hLook: [1, -.2], bMood: 'happy', bLook: [1, -.2] }) + knotLight(1 - prog(lt, .9, 2.0)), { rays: 1 - prog(lt, .9, 2.2) });
    if (x < 1) s += paint(t, 'illum', [960, 540, 1.06 + lt * .05]);
    if (x > 0) s += x < 1 ? `<g opacity="${f2(x)}">${oak()}</g>` : oak();
    const pp = lt < .8 ? clamp(lt / .8) : 1 - clamp((lt - .8) / 1.0);
    if (pp > 0) s += `<g opacity=".55">${RW.petals(pp)}</g>`;
    s += FX.letterbox(1 - prog(lt, 1.0, 2.0, Ease.io));
    // the two big ideas (fade before the badge arrives)
    const out = 1 - prog(t, S('r24') - .1, S('r24') + .3, Ease.lin);
    const a = prog(t, Math.max(W('r23', "money's") - .1, CLOSE() + 1.15), Math.max(W('r23', "money's") + .4, CLOSE() + 1.6), Ease.lin) * out, b = prog(t, W('r23', 'wisdom', 1) - .1, W('r23', 'wisdom', 1) + .4, Ease.lin) * out;
    if (a > 0) s += FX.parch(590, 250, 660, 150, `<g transform="translate(-246 0)">${coin(0, 0, 44, { glow: .3 })}</g>` + txt(48, 15, 'Money’s a fine tool.', { size: 44, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, max: 470 }), a, { rot: -1.5 });
    if (b > 0) s += FX.parch(1330, 250, 700, 150, `<g transform="translate(-266 0)">${ICON.book(.8)}</g>` + txt(52, -8, 'Wisdom tells you', { size: 44, font: 'Nunito', weight: 900, fill: K('#3b2719'), stroke: false, max: 500 }) + txt(52, 42, 'how to use it.', { size: 44, font: 'Nunito', weight: 900, fill: K('#2a7a4a'), stroke: false, max: 500 }), b, { rot: 1.5 });
    s += FX.badge(960, 450, 'VIRTUE SPOTLIGHT', 'HONESTY', prog(t, S('r24') + .2, S('r24') + .8, Ease.lin), t);
    return s;
  });
})();
