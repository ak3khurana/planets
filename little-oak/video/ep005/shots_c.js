// EP005 shot list, part C: THE SEED LAB (beats s00–s24) and THE RING WINDOW, "A Handful of Flour" (r00–r18).
// The Seed Lab: Mrs. Tilly Turnip's experiment. Ten acorns (Hazel's money), fifteen want cards: scarcity, the trade-off,
// resources, and Hazel's own numbers. The Ring Window tells the widow of Zarephath with places, objects, animals and
// light only (no people): the dry brook and its ravens, the town gate, the hearth, the table for three, the page.
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e5) return;

  // ───────── style-2 kit: printed pills and cards (flat planes, cream faces, no outlines) ─────────
  const PAL = STYLE.PAL, lune = STYLE.lune, { rect, fill, split } = GEO;
  const dk = STYLE.dk, lit = STYLE.lit;
  const C = { ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', shadow: '#3a2117', frame: PAL.tealDk };
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  // a pill or chip centred on (0,0): flat offset shadow, a coloured band (its lower half in shade), the cream face, an ochre rule
  function pill(w, h, o = {}) {
    const col = o.col || C.frame, b = o.band === undefined ? 5 : o.band, r = o.r === undefined ? h / 2 : o.r, x0 = -w / 2, y0 = -h / 2;
    const outer = rr(x0, y0, w, h, r);
    let q = `<path d="${rr(x0 + 6, y0 + 8, w, h, r)}" fill="${C.shadow}" opacity=".22"/>`;
    q += fill(outer, col) + split(outer, rect(x0 - 2, 0, w + 4, h / 2 + 2), dk(col, .2)) + split(outer, rect(x0, y0, w, 2.5), lit(col, .18));
    q += fill(rr(x0 + b, y0 + b, w - 2 * b, h - 2 * b, Math.max(2, r - b)), PAL.milk);
    q += `<path d="${rr(x0 + b - .8, y0 + b - .8, w - 2 * b + 1.6, h - 2 * b + 1.6, Math.max(2, r - b + 1))}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return q;
  }
  const discs = list => list.map(([x, y, r]) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`).join('');
  const show = (t, a, b, r = .3) => env(t, a, b, r, r);
  const toScr = (c, q) => [960 + (q[0] - c[0]) * c[2], 540 + (q[1] - c[1]) * c[2]];   // world point → screen
  const nod = (t, a, d = .7, amp = 7) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) * amp * (1 - u) : 0; };
  const hop = (t, a, d = .45, h = 20) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * h : 0; };
  const arcPt = (a, b, u, h) => [lerp(a[0], b[0], Ease.io(u)), lerp(a[1], b[1], Ease.io(u)) - Math.sin(u * Math.PI) * h];
  // a turn (f flips through a narrow sx, like a body rotating): returns {f, sx}
  const turn = (t, t0, from, to, d = .26) => { const u = clamp((t - (t0 - d / 2)) / d); return { f: u < .5 ? from : to, sx: Math.max(.16, Math.abs(Math.cos(u * Math.PI))) }; };
  // a label pill (screen or world space), popping in with p; o: size, font, wt, col (band), fill (ink), icon (svg at left)
  function tag(x, y, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 38, fam = o.font || 'Nunito', wt = o.wt || 900;
    const w = textW(text, size, fam, wt) + (o.icon ? 118 : 64), h = size + 34, k = popScale(clamp(p));
    const ic = o.icon ? `<g transform="translate(${f1(-w / 2 + 52)} 0)">${o.icon}</g>` : '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(clamp(p * 3))}">${pill(w, h, { col: o.col || C.frame, band: 5 })}${ic}${txt(o.icon ? 27 : 0, size * .35, text, { size, font: fam, weight: wt, fill: o.fill || C.title, stroke: false })}</g>`;
  }
  // a cream card of kid words (one line), like the series' "means" cards
  function kidCard(x, y, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 42, w = Math.min(o.maxW || 1300, textW(text, size, 'Nunito', 900) + 110);
    return FX.parch(x, y, w, size + 54, txt(0, size * .36, text, { size, font: 'Nunito', weight: 900, fill: C.ink, stroke: false, max: w - 70 }), p, { rot: o.rot || 0, _frame: { col: PAL.sageDk } });
  }
  // a small museum-style name tag with a thin pointer to what it names (screen space)
  function nameTag(x, y, text, p, pt) {
    if (p <= 0) return '';
    const size = 38, w = textW(text, size, 'Fraunces', 700) + 56, k = popScale(p);
    let s = '';
    if (pt) s += `<g opacity="${f2(clamp(p * 2))}"><path d="M${f1(x + 3)} ${f1(y + 4)} L${f1(pt[0] + 3)} ${f1(pt[1] + 4)}" stroke="${C.shadow}" stroke-width="5" opacity=".3"/><path d="M${f1(x)} ${f1(y)} L${f1(pt[0])} ${f1(pt[1])}" stroke="${PAL.milk}" stroke-width="5"/><circle cx="${f1(pt[0] + 2)}" cy="${f1(pt[1] + 3)}" r="10" fill="${C.shadow}" opacity=".3"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="10" fill="${C.frame}"/><circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="4.5" fill="${PAL.milk}"/></g>`;
    return s + `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${pill(w, 64, { band: 5 })}${txt(0, 13, text, { size, font: 'Fraunces', weight: 700, fill: C.title, stroke: false })}</g>`;
  }
  // a place card (title + subtitle) in the top-left corner of the picture
  function placeCard(title, sub, p, x = 330, y = 220) {
    if (p <= 0) return '';
    const w = Math.max(textW(title, 46, 'Fraunces', 700), textW(sub, 34, 'Nunito', 800)) + 80;
    return FX.parch(x - 165 + w / 2, y, w, 128, txt(0, -6, title, { size: 46, font: 'Fraunces', weight: 700, fill: C.title, stroke: false }) + txt(0, 40, sub, { size: 34, font: 'Nunito', weight: 800, fill: C.teal, stroke: false }), p, { rot: -1, _frame: { col: PAL.woodDk } });
  }
  // spoken word times of a beat, and karaoke progress over a run of its words (the verse highlight)
  function spoken(id) {
    const ws = TL.words && TL.words[id]; if (!ws) return [];
    const w = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === w);
    return clip ? ws[w].map(([k, a, b]) => [k.toLowerCase().replace(/[^a-z0-9']/g, ''), clip.start + a, clip.start + (b === undefined ? a + .3 : b)]) : [];
  }
  function sung(t, id, first, n, nth = 0) {
    const L0 = spoken(id); let i0 = -1, m = 0;
    for (let i = 0; i < L0.length; i++) if (L0[i][0].startsWith(first)) { if (m === nth) { i0 = i; break; } m++; }
    if (i0 < 0) return 0;
    const run = L0.slice(i0, i0 + n); let k = 0;
    for (const [, a, b] of run) { if (t >= b) k++; else { if (t > a) k += (t - a) / Math.max(.05, b - a); break; } }
    return k / run.length;
  }
  // a flat cream thought cloud (world or screen space): puffs trail from (fx,fy) to the cloud at (x,y)
  function thought(fx, fy, x, y, inner, p, t, sc = 1) {
    if (p <= 0) return '';
    const k = popScale(clamp(p)) * sc, bob = Math.sin(t * 1.8) * 4;
    let s = `<g opacity="${f2(clamp(p * 3))}">`;
    [[.3, 9], [.58, 14]].forEach(([u, r]) => { const cx = lerp(fx, x, u), cy = lerp(fy, y + 60 * sc, u) + bob * u, rk = r * k; s += `<circle cx="${f1(cx + 2)}" cy="${f1(cy + 3)}" r="${f1(rk)}" fill="${C.shadow}" opacity=".16"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rk)}" fill="${PAL.milk}"/>` + lune(cx, cy, rk, rk, 330, 150, PAL.paper2); });
    const L0 = []; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; L0.push([Math.cos(a) * 118, Math.sin(a) * 78, 46 + (i % 3) * 7]); }
    L0.push([0, 0, 110]);
    const d = discs(L0);
    s += `<g transform="translate(${f1(x)} ${f1(y + bob)}) scale(${f2(k)})"><path d="${d}" fill="${C.shadow}" opacity=".16" transform="translate(7 9)"/>${fill(d, PAL.milk)}${split(d, rect(-200, 52, 400, 100), PAL.paper2)}${inner}</g>`;
    return s + `</g>`;
  }
  const acornG = (x, y, s) => GEO.acorn(x, y, s, { col: PAL.ochre, cap: PAL.woodDk });

  // ═════════════════════════════ THE SEED LAB ═════════════════════════════
  // Lab world coordinates: the bench top is y 760; cast behind it stand at y ~790–806. Grandpa Moss at the far left (his
  // head at x ~130), Sammy on the bench, Hazel behind the card rack (on a step: y 734), Benny, the shop shelf on the bench,
  // Mrs. Turnip at the right. The chalkboard hangs above Benny and Mrs. Turnip: any camera either shows all of it or
  // keeps its lettering out of frame (frame top below y 445).
  const L = { gx: -120, gy: 800, gs: .8, px: 280, py: 766, ps: .95, hy: 734, bx: 1400, by: 806, bs: .95, tx: 1700, ty: 790, ts: 1.08, shx: 1545, shy: 762, shs: .6 };
  const BD = { x: 1490, y: 292, w: 540, h: 300 };
  const CX = i => 530 + 56 * i, CY = 752, CS = .6, CROT = i => (i - 7) * .6;       // the 15 want cards (bottom centres)
  const AX = k => 680 + 44 * k, AY = 788, AS = .34, LEDGE = 733, LS = .24;           // the row of 10 acorns; an acorn on a card's ledge
  const PAW = [74, -63];                                                            // Hazel's placing paw (place pose, s .95)
  const HOPD = .3;
  const PLACE = k => S('s06') + .2 + .34 * k;          // acorn k lands on card k (acorn_pop sfx)
  const RUNOUT = () => S('s06') + 3.85;                // the acorns run out (e5_runout sfx)
  const STACK = () => S('s07') + 2.4, SQUISH = () => S('s07') + 3.55, UNSTACK = () => S('s10') + .3;
  const GIVE = () => W('s16', 'give') - .1, GET = () => W('s16', 'another') + .1;   // the trade: puzzle → hat
  const FLIP = () => S('s18') + .2;                    // the board flips to the pie (sign_flip sfx)
  const POP = i => S('s19') + [3.2, 3.76, 4.46, 5.01][i];   // MONEY, TIME, STUFF, ENERGY (pop sfx)
  const HONEY_T = () => W('s12', 'honey') - .4, FLOUR_T = () => W('s12', 'corn') - .2;
  const CHALK = '#f4f1e6', CH_GOLD = '#ffe08a', CH_BLUE = '#cfe9f2', CH_PINK = '#f6c6c0';

  function labScene(t, c, back, front = '') { return world(c, [[.85, P('lab_back')], [1, back + P('lab_bench') + front]]); }
  // chalk lettering, fitted to a width, revealed left to right like a hand writing it
  function chalk(x, y, s, size, reveal, o = {}) {
    if (reveal <= 0) return '';
    const fam = o.font || 'Patrick Hand', wt = o.wt || 400;
    const sz = o.max ? fitSize(s, o.max, size, fam, wt) : size;
    const w = textW(s, sz, fam, wt) + 16, anchor = o.anchor || 'middle';
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const t0 = `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}" fill="${o.col || CHALK}" opacity=".94"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
    if (reveal >= 1) return t0;
    const id = uid('c5ck');
    return `<clipPath id="${id}"><rect x="${f1(x0 - 8)}" y="${f1(y - sz * 1.1)}" width="${f1((w + 16) * clamp(reveal))}" height="${f1(sz * 1.6)}"/></clipPath><g clip-path="url(#${id})">${t0}</g>`;
  }
  const chalkLine = (d, reveal = 1, w = 4, col = CHALK) => reveal <= 0 ? '' : `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(reveal)))}"/>`;
  const chalkAcorn = (x, y, k, p, col = CHALK) => p <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${chalkLine('M-15 -2Q-17 20 0 28Q17 20 15 -2', p, 4, col)}${chalkLine('M-19 -2Q0 -22 19 -2Z', p, 4, col)}${chalkLine('M0 -13V-22', p, 4, col)}</g>`;
  const chalkCard = (x, y, p) => p <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)})">${chalkLine('M-14 -20H14V20H-14Z', p, 3.5)}${chalkLine('M0 -12L8 -2L0 10L-8 -2Z', p, 3, CH_PINK)}</g>`;

  // the board's frame of little bulbs: they come on one after another (bulbs sfx), then glow softly (no blinking)
  function bulbs(t) {
    const on = t - (S('s00') + .85), w = BD.w, h = BD.h, n = 24, per = 2 * (w + h); let s = '';
    for (let i = 0; i < n; i++) {
      const d = i / n * per; let x, y;
      if (d < w) { x = -w / 2 + d; y = -h / 2 + 8; } else if (d < w + h) { x = w / 2 - 8; y = -h / 2 + (d - w); } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); y = h / 2 - 8; } else { x = -w / 2 + 8; y = h / 2 - (d - 2 * w - h); }
      const k = clamp((on - i * .03) / .15);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${k > .5 ? PAL.honeyLit : PAL.woodDk}"/>` + (k > .5 ? `<circle cx="${f1(x - 2)}" cy="${f1(y - 2)}" r="2.2" fill="${PAL.milk}"/>` : '');
      if (k > 0) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="14" fill="url(#stGlow)" opacity="${f2(k * (.5 + .1 * Math.sin(t * 1.3 + i)))}"/>`;
    }
    return s;
  }
  // before the flip: "Welcome!" (s01), then TODAY'S EXPERIMENT written on Benny's words (s02)
  function expBoard(t) {
    let s = '';
    const wipe = prog(t, S('s02') - .15, S('s02') + .3, Ease.lin);
    if (wipe < 1) {
      const w = prog(t, S('s01') + .05, S('s01') + 1.0, Ease.lin);
      s += `<g opacity="${f2(1 - wipe)}">${chalk(40, 44, 'Welcome!', 86, w, { col: CH_GOLD, max: 380 })}${chalkAcorn(-190, 14, 1.5, prog(t, S('s01') + .8, S('s01') + 1.5, Ease.lin))}</g>`;
    }
    if (t < S('s02') - .1) return s;
    const rv = (a, d = .55) => prog(t, a, a + d, Ease.lin);
    s += chalk(0, -86, "TODAY'S EXPERIMENT", 38, rv(S('s02') + .05, .85), { col: CH_GOLD, max: 460, ls: 2 });
    s += chalkLine('M-190 -70H190', rv(S('s02') + .7, .4), 3, CH_GOLD);
    const L1a = '10 acorns', L1b = "= Hazel's money", L1 = L1a + ' ' + L1b;
    const sz = fitSize(L1, 400, 40, 'Patrick Hand', 400), wa = textW(L1a + ' ', sz, 'Patrick Hand', 400);
    s += chalkAcorn(-214, -22, .8, rv(W('s02', '10') - .15, .4));
    s += chalk(-180, -8, L1a, sz, rv(W('s02', '10') - .1), { anchor: 'start' });
    s += chalk(-180 + wa, -8, L1b, sz, rv(W('s02', "hazel's") - .15, .6), { anchor: 'start', col: CH_BLUE });
    s += chalkCard(-214, 50, rv(W('s02', '15') - .15, .4));
    s += chalk(-180, 64, '15 wants', sz, rv(W('s02', '15') - .1), { anchor: 'start' });
    s += chalk(0, 124, '1 want = 1 acorn', sz * 1.05, rv(W('s02', 'every') - .1, .8), { col: CH_GOLD, max: 440 });
    return s;
  }
  // after the flip: the pie with only so many slices; each slice gets its label and picture on Benny's word (pop sfx),
  // then all four drain away on "All of them run out!"
  const PIE = { x: 0, y: 4, r: 96 }, RCOL = [PAL.honeyLit, PAL.tealLit, PAL.roseLit, PAL.sageLit], RNAME = ['MONEY', 'TIME', 'STUFF', 'ENERGY'];
  function pieIcon(i, x, y, p) {
    if (p <= 0) return '';
    const g = [
      chalkLine('M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0', p, 3.5) + chalkLine('M0 -7V7', p, 3.5),
      chalkLine('M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0', p, 3.5) + chalkLine('M0 0V-9M0 0L7 4', p, 3.5),
      chalkLine('M-14 -6H14V14H-14ZM-14 -6L-8 -14H8L14 -6', p, 3.5),
      chalkLine('M4 -16L-8 2H2L-4 16L10 -4H0Z', p, 3.5),
    ][i];
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(.8 + .2 * popScale(p))})">${g}</g>`;
  }
  function pieBoard(t) {
    const { x: cx, y: cy, r } = PIE;
    let s = '';
    const drain = i => prog(t, W('s19', 'all') - .05 + i * .12, W('s19', 'all') + .55 + i * .12, Ease.io);
    for (let i = 0; i < 4; i++) {
      const a0 = (-90 + 90 * i) * Math.PI / 180, a1 = a0 + Math.PI / 2;
      const fp = prog(t, POP(i) - .08, POP(i) + .22, Ease.out), rad = r * fp * (1 - drain(i));
      if (rad > 1) s += `<path d="M${f1(cx)} ${f1(cy)}L${f1(cx + Math.cos(a0) * rad)} ${f1(cy + Math.sin(a0) * rad)}A${f1(rad)} ${f1(rad)} 0 0 1 ${f1(cx + Math.cos(a1) * rad)} ${f1(cy + Math.sin(a1) * rad)}Z" fill="${RCOL[i]}" opacity=".5"/>`;
      const am = a0 + Math.PI / 4;
      s += pieIcon(i, cx + Math.cos(am) * r * .56, cy + Math.sin(am) * r * .56, prog(t, POP(i) - .05, POP(i) + .35, Ease.lin));
      const lx = cx + Math.cos(am) * (r + 88), ly = cy + Math.sin(am) * (r + 46) + 12;
      const lp = prog(t, POP(i) - .08, POP(i) + .3, Ease.lin);
      if (lp > 0) s += `<g transform="translate(${f1(lx)} ${f1(ly - 12)}) scale(${f2(popScale(lp))})">${chalk(0, 12, RNAME[i], 38, 1, { col: RCOL[i] })}</g>`;
    }
    // the circle (chalk sfx), then the four cuts
    const ring = prog(t, S('s18') + .8, S('s18') + 1.5, Ease.io);
    s += chalkLine(`M${cx} ${cy - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`, ring, 5);
    for (let i = 0; i < 4; i++) { const a = (-90 + 90 * i) * Math.PI / 180; s += chalkLine(`M${cx} ${cy}L${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r)}`, prog(t, S('s18') + 1.45 + i * .12, S('s18') + 1.75 + i * .12, Ease.lin), 4); }
    return s;
  }
  function boardInner(t) { return t >= FLIP() + .25 ? pieBoard(t) : expBoard(t); }
  function theBoard(t) {
    const flip = clamp((t - FLIP()) / .5);
    const inner = (flip > 0 && flip < 1) ? (flip < .5 ? boardInner(FLIP() - .01) : boardInner(FLIP() + .3)) : boardInner(t);
    // a warm olive breath over the slate: the dark green board against the honey lab pushed wide shots past the
    // colourfulness limit of the brighter grade; this keeps them under it and the chalk still reads strongly
    const warm = `<rect x="${-BD.w / 2 + 18}" y="${-BD.h / 2 + 18}" width="${BD.w - 36}" height="${BD.h - 36}" rx="4" fill="#766e4a" opacity=".42"/>`;
    let s = chalkboard(BD.x, BD.y, BD.w, BD.h, warm + inner, flip > 0 && flip < 1 ? flip : 0);
    return s + `<g transform="translate(${BD.x} ${BD.y}) scale(1 ${f2(Math.max(.03, Math.abs(Math.cos(flip * Math.PI))))})">${bulbs(t)}</g>`;
  }

  // ───────── the experiment: Hazel, the cards and the acorns ─────────
  function hazelX(t) {
    const base = k => CX(k) - PAW[0];
    let x = base(0);
    for (let k = 1; k <= 10; k++) { const a = PLACE(k - 1) + .02, b = k < 10 ? PLACE(k) - .06 : RUNOUT() - .3; x = lerp(x, base(k), Ease.io(clamp((t - a) / (b - a)))); }
    x = lerp(x, CX(12) - 66, Ease.io(clamp((t - (STACK() - 1.0)) / .7)));
    x = lerp(x, base(9), Ease.io(clamp((t - (S('s16') + .1)) / .8)));
    x = lerp(x, base(10), Ease.io(clamp((t - (GET() - .62)) / .45)));
    return x;
  }
  // on tiptoe while she places, squishes and trades; a little step-hop from card to card
  function hazelY(t) {
    let lift = 16 * Math.max(env(t, S('s06') - .25, RUNOUT() + .9, .25, .3), env(t, GIVE() - .5, GET() + .5, .25, .3), env(t, SQUISH() - .45, UNSTACK(), .2, .3));
    for (let k = 1; k <= 10; k++) { const a = PLACE(k - 1) + .02, b = k < 10 ? PLACE(k) - .06 : RUNOUT() - .3; lift += hop(t, a, b - a, 9); }
    return L.hy - lift;
  }
  const pawAt = t => [hazelX(t) + PAW[0] + 6, hazelY(t) + PAW[1] - 2];
  function hazelState(t) {
    const q = { pose: 'clip', mood: 'happy' };
    const at = (a, b) => t >= a && t < b;
    if (at(S('s05'), W('s05', 'watch') - .1)) { q.mood = 'happy'; q.headDy = nod(t, W('s05', 'plan') - .1, .8, 7) + nod(t, W('s05', 'fit') - .1, .8, 7); }
    if (at(W('s05', 'watch') - .1, RUNOUT() + .75)) { q.pose = 'place'; q.item = 'none'; q.mood = 'determined'; q.look = [.8, .6]; }
    if (at(RUNOUT() - .12, RUNOUT() + .75)) { q.mood = 'gasp'; q.look = [.2, .9]; }
    if (at(RUNOUT() + .75, W('s07', 'what') - .2)) { q.mood = 'worried'; q.look = [.9, .45]; }
    if (at(W('s07', 'what') - .2, SQUISH() - .35)) { q.pose = 'place'; q.item = 'none'; q.mood = 'happy'; q.look = [.9, .5]; }
    if (at(SQUISH() - .35, UNSTACK() - .1)) { q.pose = 'squish'; q.mood = 'determined'; q.look = [.8, .6]; q.lean = 5; }
    if (at(S('s09') - .6, UNSTACK() - .1)) { q.look = [.3, .3]; }
    if (at(UNSTACK() - .1, S('s12'))) { q.mood = 'worried'; q.headDy = nod(t, S('s11') + .3, 1.2, 5); }
    if (at(W('s15', 'eventually') - .1, W('s15', 'eventually') + 1.3)) q.mood = 'joy';
    if (at(S('s16') + .1, GET() + .55)) { q.pose = 'place'; q.item = t > GIVE() + HOPD && t < GET() - HOPD ? 'acorn' : 'none'; q.mood = 'wonder'; q.look = [.7, .6]; }
    if (at(FLIP() - .2, S('s20'))) { q.mood = 'wonder'; q.look = [1, -.7]; }
    if (at(S('s20'), S('s22') + .6)) { q.pose = at(S('s21') + .1, S('s21') + 2.3) ? 'write' : 'board'; q.speed = .8; q.mood = 'worried'; q.look = [.5, .7]; }
    if (at(S('s22') + .6, S('s23'))) { q.pose = 'board'; q.mood = 'worried'; }
    if (at(S('s23'), S('s24'))) { q.pose = 'hug'; q.mood = t > W('s23', 'scared') - .15 ? 'gasp' : 'worried'; q.headDy = t < W('s23', 'but') ? 4 : 0; }
    if (t >= S('s24')) { q.pose = 'hug'; q.mood = 'wonder'; }
    return q;
  }
  // the 15 cards: they ripple on "fifteen wants"; the five left over dim, stack into a pile, get squished, spring back
  function cardState(i, t) {
    let x = CX(i), rot = CROT(i), lift = hop(t, S('s02') + 4.25 + i * .035, .4, 14), sy = 1, dim = 0;
    if (i >= 10) {
      dim = .6 * prog(t, RUNOUT() + .05, RUNOUT() + .6, Ease.lin);
      const j = i - 12, go = clamp((t - (STACK() - .55 + (i - 10) * .05)) / .4), back = clamp((t - (UNSTACK() + (i - 10) * .07)) / .45);
      const k = Ease.io(go) * (1 - Ease.io(back));
      x = lerp(x, CX(12) + j * 3, k); rot = lerp(rot, j * 2.5 - 1, k);
      lift += Math.sin(go * Math.PI) * 44 * (1 - back) + Math.sin(back * Math.PI) * 36;
      if (go >= 1 && back <= 0) {
        const u = (t - (SQUISH() - .06)) / .55;
        let sq = u > 0 && u < 1 ? Math.sin(u * Math.PI) * .32 * (1 - .4 * u) : 0;
        if (t > SQUISH() + .35) sq += .09 * Math.abs(Math.sin(t * 9));
        sy = 1 - sq;
      }
      if (i === 10) dim *= 1 - prog(t, GET() - .1, GET() + .3, Ease.lin);
    }
    if (i === 9) dim = .6 * prog(t, GIVE() + .2, GIVE() + .7, Ease.lin);
    return { x, y: CY - lift, rot, sy, dim };
  }
  function rack(t) {
    const x0 = CX(0) - 40, x1 = CX(14) + 40;
    let s = fill(`M${x0} 760V700Q${x0} 694 ${x0 + 6} 694H${x1 - 6}Q${x1} 694 ${x1} 700V760Z`, PAL.wood) + fill(`M${x0} 700H${x1}V706H${x0}Z`, PAL.woodLit) + fill(`M${x0} 760H${x1}V746H${x0}Z`, PAL.woodDk) + fill(`M${x0} 746H${x1}V742H${x0}Z`, PAL.woodLit);
    for (let i = 0; i < 15; i++) { const c = cardState(i, t); s += `<g transform="translate(${f1(c.x)} ${f1(c.y)}) rotate(${f2(c.rot)}) scale(1 ${f2(c.sy)})">${PROP.wantCard({ s: CS, kind: i, dim: c.dim })}</g>`; }
    return s;
  }
  // an acorn: in the row, hopping to its card, on its ledge (acorn 9 is traded from the puzzle to the hat)
  function acornState(k, t) {
    const a0 = PLACE(k) - HOPD;
    if (t < a0) return { x: AX(k), y: AY - hop(t, W('s02', 'acorns') - .15 + k * .05, .4, 16), s: AS };
    let from = [AX(k), AY], to = [CX(k), LEDGE], t0 = a0, t1 = PLACE(k), s0 = AS, s1 = LS;
    if (k === 9 && t >= GIVE()) {
      if (t < GIVE() + HOPD) { from = [CX(9), LEDGE]; to = pawAt(GIVE() + HOPD); t0 = GIVE(); t1 = GIVE() + HOPD; s0 = LS; s1 = .22; }
      else if (t < GET() - HOPD) return null;   // in her paw (drawn by her rig)
      else { from = pawAt(GET() - HOPD); to = [CX(10), LEDGE]; t0 = GET() - HOPD; t1 = GET(); s0 = .22; }
    }
    const u = clamp((t - t0) / (t1 - t0));
    if (u < 1) { const p = arcPt(from, to, u, 70); return { x: p[0], y: p[1], s: lerp(s0, s1, u), rot: -u * 300 * (to[0] < from[0] ? 1 : -1), sy: 1 + .12 * Math.sin(u * Math.PI) }; }
    const a = t - t1, sq = a < .26 ? Math.sin(a / .26 * Math.PI) * .26 : 0;
    return { x: to[0], y: to[1], s: s1, sy: 1 - sq, sx: 1 + sq * .7 };
  }
  function acornsAt(t) {
    let s = '';
    for (let k = 0; k < 10; k++) {
      const a = acornState(k, t); if (!a) continue;
      const hb = 63 * a.s;   // half the acorn's height: squash about its foot
      s += `<g transform="translate(${f1(a.x)} ${f1(a.y + hb)}) scale(${f2(a.sx || 1)} ${f2(a.sy || 1)}) translate(0 ${f1(-hb)}) rotate(${f2(a.rot || 0)})">${acornG(0, 0, a.s)}</g>`;
    }
    return s;
  }
  // Mrs. Turnip's shelf: a jar of honey drops into a spot (s12), a sack of acorn flour is squeezed out onto the bench
  const patting = t => (t > W('s01', 'not') - .1 && t < W('s01', 'enough') + .55) || (t > W('s12', 'shelf') - .1 && t < W('s12', 'much') + .2);
  const jarV = () => fill('M-16 0V-32Q-16 -38 -10 -38H10Q16 -38 16 -32V0Z', PAL.ochre) + fill('M6 0V-38H10Q16 -38 16 -32V0Z', PAL.ochreDk) + fill('M-14 -38H14V-46H-14Z', PAL.coralDk) + fill(rect(-10, -26, 20, 12), PAL.milk) + `<circle cx="-8" cy="-30" r="2.4" fill="${PAL.honeyLit}"/>`;
  const SACK = 'M-24 0C-28 -40 -20 -60 -8 -66H8C20 -60 28 -40 24 0Z';
  const sackV = () => fill(SACK, PAL.paper2) + split(SACK, 'M4 -80H40V0H4Z', PAL.paper3) + fill('M-10 -66Q0 -74 10 -66L8 -60H-8Z', PAL.woodDk) + GEO.acorn(0, -30, .16, { col: PAL.ochre, cap: PAL.woodDk });
  function shelfAt(t) {
    const dropped = t >= HONEY_T() + .45, out = t >= FLOUR_T();
    let s = PROP.shopShelf({ x: L.shx, y: L.shy, s: L.shs, honey: dropped ? 8 : 7, flour: out ? 1 : 2, pat: patting(t), t });
    let loc = '';
    const hu = (t - HONEY_T()) / .45;
    if (hu > 0 && hu < 1) loc += `<g transform="translate(22 ${f1(lerp(-420, -138, Ease.in(hu)))}) scale(.9)">${jarV()}</g>`;
    if (out) {
      const u = clamp((t - FLOUR_T()) / .6), p = arcPt([-32, -18], [-196, 0], u, 90), a = t - FLOUR_T() - .6, sq = a > 0 && a < .3 ? Math.sin(a / .3 * Math.PI) * .2 : 0;
      loc += `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f2(-84 * Ease.io(u))}) scale(${f2(1 + sq)} ${f2(1 - sq)})">${sackV()}</g>`;
    }
    if (loc) s += `<g transform="translate(${L.shx} ${L.shy}) scale(${L.shs})">${loc}</g>`;
    return s;
  }
  // the cast of the lab (o: per-shot overrides g, h, b, tu, p) → [behind the bench, on the bench]
  function labCast(t, o = {}) {
    const hx = hazelX(t);
    const lm = lookMap(t, { grandpa: 130, sammy: L.px, hazel: hx + 15, benny: L.bx - 20, turnip: L.tx - 20 }, { benny: -1, turnip: -1 });
    const hs = hazelState(t);
    let back = theBoard(t);
    back += A('grandpa', t, Object.assign({ x: L.gx, y: L.gy, s: L.gs, pose: 'idle', look: lm.grandpa, lid: .3 }, o.g || {}));
    back += A('hazel', t, Object.assign({ x: hx, y: hazelY(t), s: .95, look: lm.hazel }, hs, o.h || {}));
    back += A('benny', t, Object.assign({ x: L.bx, y: L.by, s: L.bs, f: -1, pose: 'idle', look: lm.benny, mood: 'happy' }, o.b || {}));
    back += A('turnip', t, Object.assign({ x: L.tx, y: L.ty, s: L.ts, f: -1, look: lm.turnip, mood: 'happy', rot: patting(t) ? -5 : 0 }, o.tu || {}));
    let front = shelfAt(t) + rack(t) + acornsAt(t);
    front += A('sammy', t, Object.assign({ x: L.px, y: L.py, s: L.ps, pose: 'stand', look: lm.sammy, mood: 'happy' }, o.p || {}));
    return [back, front];
  }
  const lab = (t, c, o = {}, ui = '') => { const [b, f] = labCast(t, o); return labScene(t, c, b, f + (o.front || '')) + ui; };
  const WIDE = [960, 560, 1.04];
  // the vocabulary cards: each holds the same screen spot across the cut into its hold
  const vocabP = (t, t0, t1) => prog(t, t0 - .1, t0 + .4, Ease.lin) * (1 - prog(t, t1 - .35, t1, Ease.lin));
  const SCARCITY = t => FX.vocab(420, 262, 'SCARCITY', 'not enough of everything for everyone to have all they want', ICON.scarcity(1), vocabP(t, S('s10') + .3, S('s12')));
  const TRADEOFF = t => FX.vocab(1236, 818, 'TRADE-OFF', 'giving up one thing to get another', ICON.tradeoff(1), vocabP(t, S('s16') + 6.9, S('s18')));
  const RESOURCES = t => FX.vocab(398, 292, 'RESOURCES', 'what we have to use: money, time, stuff, energy', ICON.resources(1), vocabP(t, S('s19') + .9, S('s21')));

  // ───────── s00–s01: the Seed Lab; Mrs. Turnip welcomes the children ─────────
  trans(S('s00'), 'leaf', 1.2, { seed: 55 });
  cut(S('s00'), t => {
    const c = camKF(t, [[S('s00'), [960, 560, 1.04]], [W('s01', "i've"), [972, 556, 1.07]]], Ease.sine);
    const o = t < S('s01') ? { g: { look: [.6, -.2] }, h: { look: [.9, -.2] }, p: { look: [.9, -.2], mood: 'excited' }, b: { look: [1, -.1] }, tu: { look: [.2, -.1] } } : {};
    return lab(t, c, o) + FX.segCard('The Seed Lab', 'Ten Acorns, Fifteen Wants', prog(t, S('s00') + .2, S('s00') + 2.9, Ease.lin));
  });
  cut(W('s01', "i've") - .25, t => {
    const c = camKF(t, [[W('s01', "i've") - .25, [1560, 742, 1.85]], [En('s01') + .3, [1590, 740, 1.95]]], Ease.sine);
    return lab(t, c, { tu: { look: t > W('s01', 'not') - .2 ? [.9, .3] : [.1, -.1], mood: t > W('s01', 'not') - .2 ? 'worried' : 'happy' }, b: { look: [-1, -.1] } });
  });

  // ───────── s02: Benny sets up the experiment (the board writes itself on his words) ─────────
  cut(S('s02'), t => {
    const c = camKF(t, [[S('s02'), [1090, 476, 1.3]], [En('s02') + .3, [1096, 474, 1.32]]], Ease.sine);
    const pt = (t > W('s02', '10') - .2 && t < W('s02', 'money') + .4) || (t > W('s02', '15') - .2 && t < W('s02', 'wants') + .5);
    const lookRow = t > W('s02', '10') - .3 && t < W('s02', 'every') - .3;
    return lab(t, c, {
      b: { pose: pt ? 'point' : 'idle', look: t > W('s02', 'every') - .2 ? [0, -.1] : [.9, .5], mood: 'excited' },
      h: { look: lookRow ? [.9, .6] : [1, -.2], mood: t > W('s02', "hazel's") - .1 && t < W('s02', 'money') + .8 ? 'joy' : 'happy', headDy: nod(t, W('s02', "hazel's"), .8, 6) },
      p: { look: lookRow ? [.9, .3] : [.9, -.1] }, tu: { look: [1, 0] },
    });
  });
  // ───────── s03: "Can Hazel buy all fifteen?" (leaning to camera) ─────────
  cut(S('s03'), t => {
    const lean = prog(t, W('s03', 'can') - .5, W('s03', 'can') + .3, Ease.io);
    const c = camKF(t, [[S('s03'), [1660, 678, 2.35]], [En('s03') + .2, [1668, 676, 2.5]]], Ease.sine);
    return lab(t, c, { tu: { s: L.ts * (1 + .05 * lean), look: t > W('s03', 'hazel') - .1 && t < W('s03', 'all') - .1 ? [1, .2] : [0, 0], mood: 'happy' } });
  });
  // ───────── s04: the pause: "Can she buy all fifteen?" (stillness; everyone looks to the viewer) ─────────
  cut(S('s04'), t => {
    const prompt = String(B('s04').prompt || 'Can she buy all fifteen?');
    const fr = clamp((t - S('s04')) / (En('s04') - S('s04')));
    const still = { look: [0, 0] };
    return lab(t, WIDE, { g: still, h: still, b: still, tu: still, p: still }) + FX.think(900, 312, prompt, prog(t, S('s04') - .1, S('s04') + .3, Ease.lin) * (1 - prog(t, En('s04') - .1, En('s04') + .15, Ease.lin)), fr);
  });
  // ───────── s05: what lots of folks think ... "Watch." ─────────
  cut(S('s05'), t => {
    const c = camKF(t, [[S('s05'), WIDE], [En('s05'), [940, 566, 1.08]]], Ease.sine);
    const p = show(t, S('s05') + .2, W('s05', 'watch') - .1, .35);
    let card = '';
    if (p > 0) {
      const l1 = '“If I just plan hard enough,', l2 = 'I can fit everything in.”', w = Math.max(textW(l1, 40, 'Fraunces', 700), textW(l2, 40, 'Fraunces', 700)) + 110;
      card = FX.parch(930, 256, w, 200, txt(0, -46, 'LOTS OF FOLKS THINK:', { size: 28, font: 'Nunito', weight: 900, fill: C.teal, stroke: false, ls: 2 }) + txt(0, 10, l1, { size: 40, font: 'Fraunces', weight: 700, fill: C.title, stroke: false }) + txt(0, 60, l2, { size: 40, font: 'Fraunces', weight: 700, fill: C.title, stroke: false }), p, { rot: -1 });
    }
    const w = t > W('s05', 'watch') - .2, atH = { look: [1, .3] };
    return lab(t, c, { tu: { look: w ? [1, .3] : [.4, -.1] }, b: w ? { look: [1, .5] } : {}, p: w ? atH : { look: [.9, -.2] }, g: w ? atH : { look: [.8, -.2] } }) + card;
  });

  // ───────── s06: ten acorns, fifteen cards (the camera tracks Hazel along the rack) ─────────
  function counter(t, x, y) {
    let n = 10, last = -9;
    for (let k = 0; k < 10; k++) if (t >= PLACE(k) - HOPD) { n--; last = PLACE(k) - HOPD; }
    const k = popScale(clamp((t - last) / .3)), col = n === 0 ? PAL.vermDk : C.title;
    return `<g transform="translate(${x} ${y})">${pill(300, 116, { col: C.frame, band: 6, r: 30 })}<g transform="translate(-100 4)">${acornG(0, 0, .5)}</g>${txt(38, -14, 'ACORNS LEFT', { size: 28, font: 'Nunito', weight: 900, fill: C.teal, stroke: false })}<g transform="translate(38 38) scale(${f2(.7 + .3 * k)})">${txt(0, 0, String(n), { size: 60, font: 'Fraunces', weight: 800, fill: col, stroke: false })}</g></g>`;
  }
  cut(S('s06'), t => {
    const u = Ease.io(clamp((t - S('s06') - .1) / (RUNOUT() - S('s06') - .1)));
    const c = [lerp(850, 1095, u), 736, 1.9];
    const watch = { look: [1, .5] };
    const ro = t > RUNOUT() - .1;
    const ui = counter(t, 250, 190);
    return lab(t, c, { p: { look: [1, .4], mood: ro ? 'worried' : 'excited' }, b: { look: [1, .5], mood: ro ? 'worried' : 'happy' }, g: watch, tu: watch }) + ui;
  });
  // ───────── s07: "Five left over." ... stack the cards? ... squish them? ─────────
  cut(S('s07'), t => {
    const c = camKF(t, [[S('s07'), [1095, 735, 1.9]], [En('s07') + .3, [1110, 740, 1.96]]], Ease.sine);
    let ui = '';
    // the five are counted (1..5 chips over the cards), and named
    for (let i = 10; i < 15; i++) {
      const p = show(t, W('s07', '5') - .05 + (i - 10) * .1, W('s07', 'what') - .3, .2); if (p <= 0) continue;
      const [sx, sy] = toScr(c, [CX(i), 640]);
      ui += `<g transform="translate(${f1(sx)} ${f1(sy)}) scale(${f2(popScale(p))})"><circle r="25" cx="3" cy="4" fill="${C.shadow}" opacity=".22"/><circle r="25" fill="${PAL.coralDk}"/><circle r="20" fill="${PAL.milk}"/>${txt(0, 11, String(i - 9), { size: 30, font: 'Nunito', weight: 900, fill: C.title, stroke: false })}</g>`;
    }
    const [tx0] = toScr(c, [CX(12), 0]);
    ui += tag(tx0, 300, '5 left over', show(t, W('s07', 'left') - .1, W('s07', 'what') - .2, .3), { size: 40, col: PAL.coralDk });
    return lab(t, c, { b: { look: [1, .4], mood: t > STACK() ? 'skeptic' : 'happy' }, tu: { look: [1, .3] } }, ui);
  });
  // ───────── s08–s09: "You can't out-organize scarcity." "I can try." ─────────
  cut(S('s08'), t => {
    const c = camKF(t, [[S('s08'), [1250, 740, 1.85]], [S('s09') - .4, [1246, 742, 1.88]], [En('s09') + .4, [1196, 748, 1.98]]], Ease.sine);
    return lab(t, c, { b: { look: [1, .25], mood: 'happy', lid: .25 }, tu: { look: [1, .3] } });
  });
  // ───────── s10–s11: "That's scarcity, dear." (the vocabulary card) and Hazel takes it in ─────────
  cut(S('s10'), t => {
    const c = camKF(t, [[S('s10'), [1380, 470, 1.45]], [En('s10') + .3, [1392, 476, 1.5]]], Ease.sine);
    return lab(t, c, { tu: { look: t > W('s10', 'there') - .2 && t < W('s10', 'everyone') ? [0, 0] : [1, .1] }, b: { look: [-1, -.1] } }) + SCARCITY(t);
  });
  cut(S('s11'), t => {
    const c = camKF(t, [[S('s11'), [976, 722, 2.0]], [En('s11') + .2, [986, 720, 2.06]]], Ease.sine);
    return lab(t, c, { h: { look: t < S('s11') + 1.4 ? [.9, .45] : [1, -.1] }, p: { look: [1, -.1], mood: 'worried' } }) + SCARCITY(t);
  });

  // ───────── s12: Mrs. Turnip's shelf only holds so much (honey crowds out the acorn flour) ... even a king ─────────
  cut(S('s12'), t => {
    const c = camKF(t, [[S('s12'), [1652, 722, 2.1]], [W('s12', 'every') - .25, [1642, 716, 2.2]]], Ease.sine);
    return lab(t, c, { tu: { look: t > W('s12', 'shelf') - .3 ? [.9, .45] : [0, 0] }, b: { look: [-1, -.1] } });
  });
  cut(W('s12', 'every') - .25, t => {
    const c = camKF(t, [[W('s12', 'every') - .25, [1545, 694, 3.0]], [En('s12') + .3, [1560, 690, 3.08]]], Ease.sine);
    const sc = q => toScr(c, q);
    const hp = show(t, W('s12', 'honey') + .1, W('s12', 'even') - .3), fp = show(t, W('s12', 'corn') + .25, W('s12', 'even') - .3);
    const hj = sc([L.shx + 22 * L.shs, L.shy - 180 * L.shs]), sk = sc([L.shx - 196 * L.shs, L.shy - 30]);
    let ui = tag(hj[0] + 40, 150, 'HONEY', hp, { size: 38, col: PAL.ochreDk });
    ui += tag(sk[0] + 40, 870, 'ACORN FLOUR', fp, { size: 38, col: PAL.woodDk });
    const kp = show(t, W('s12', 'king') - .2, En('s12') + .6, .3);
    if (kp > 0) ui += tag(960, 140, 'Even a king!', kp, { size: 40, icon: `<g transform="scale(.62)">${ICON.crown(1)}</g>`, col: PAL.ochreDk });
    return lab(t, c, { tu: { look: t < W('s12', 'even') - .2 ? [.9, .5] : [0, -.1], mood: t > W('s12', 'corn') && t < W('s12', 'even') ? 'worried' : 'happy' } }, ui);
  });

  // ───────── s13: Benny, deadpan: "Even Grandpa has scarcity. Of speed." ─────────
  cut(S('s13'), t => {
    const c = camKF(t, [[S('s13'), [1380, 692, 2.4]], [En('s13') + .1, [1372, 690, 2.5]]], Ease.sine);
    const sp = t > W('s13', 'of') - .2;
    return lab(t, c, { b: { look: sp ? [0, 0] : [1, -.1], mood: sp ? 'skeptic' : 'cocky', lid: sp ? .35 : 0 }, tu: { look: [1, .1], mood: t > W('s13', 'speed') ? 'joy' : 'happy' } });
  });
  // ───────── s14–s15: Grandpa turns his head toward Benny ... very ... slowly. "I heard that. Eventually." ─────────
  cut(S('s14'), t => {
    const c = camKF(t, [[S('s14'), [250, 702, 2.2]], [En('s15') + .4, [232, 694, 2.32]]], Ease.sine);
    const u = Ease.io(clamp((t - S('s14') - .2) / 2.1));
    const ev = t > W('s15', 'eventually') - .15;
    return lab(t, c, {
      g: { look: [lerp(-.45, 1, u), lerp(-.15, -.1, u)], headDx: 20 * u, headRot: -3 * u, lid: .45, smile: ev ? .6 : 0 },
      p: { look: t < S('s15') ? [-.9, -.3] : [-1, -.4], mood: ev ? 'joy' : 'happy', pose: ev ? 'raise' : 'stand', lift: .3 },
    });
  });

  // ───────── s16: "So when you can't have everything, you choose." ─────────
  cut(S('s16'), t => {
    const c = camKF(t, [[S('s16'), [1440, 482, 1.5]], [W('s16', 'give') - .6, [1436, 486, 1.55]]], Ease.sine);
    return lab(t, c, { tu: { look: t > W('s16', 'you', 1) - .2 ? [1, .4] : [0, 0] } });
  });
  // "You give up one thing to get another. That's a trade-off." (the acorn moves from the puzzle to the hat)
  cut(W('s16', 'give') - .6, t => {
    const c = camKF(t, [[W('s16', 'give') - .6, [940, 702, 2.5]], [En('s16') + .3, [948, 700, 2.56]]], Ease.sine);
    const a = toScr(c, [CX(9), 760]), b = toScr(c, [CX(10), 760]);
    const gp = show(t, W('s16', 'give') - .05, W('s16', 'trade') - .3), ap = show(t, W('s16', 'get') - .1, W('s16', 'trade') - .3);
    let ui = '';
    if (gp > 0) ui += `<g opacity="${f2(clamp(gp * 2))}"><path d="M${f1(a[0] - 60)} 930 Q${f1(a[0] - 40)} ${f1(a[1] + 30)} ${f1(a[0] - 8)} ${f1(a[1] + 8)}" stroke="${PAL.milk}" stroke-width="6" fill="none"/></g>` + tag(a[0] - 120, 960, 'give up', gp, { size: 40, col: PAL.coralDk });
    if (ap > 0) ui += `<g opacity="${f2(clamp(ap * 2))}"><path d="M${f1(b[0] + 60)} 930 Q${f1(b[0] + 40)} ${f1(b[1] + 30)} ${f1(b[0] + 8)} ${f1(b[1] + 8)}" stroke="${PAL.milk}" stroke-width="6" fill="none"/></g>` + tag(b[0] + 110, 960, 'get', ap, { size: 40, col: PAL.sageDk });
    return lab(t, c, {}, ui) + TRADEOFF(t);
  });
  // ───────── s17: the word sinks in (Sammy thinks it over; Grandpa smiles) ─────────
  cut(S('s17'), t => {
    const c = camKF(t, [[S('s17'), [262, 702, 2.0]], [En('s17') + .2, [272, 700, 2.06]]], Ease.sine);
    return lab(t, c, { p: { pose: 'think', mood: 'think', look: [1, -.3] }, g: { look: [.9, .1], smile: .7, headDy: nod(t, S('s17') + 1.2, .9, 6), lid: .3 } }) + TRADEOFF(t);
  });

  // ───────── s18–s19: the board flips to the pie; Benny names the resources ─────────
  cut(S('s18'), t => {
    const c = camKF(t, [[S('s18'), [1490, 362, 1.85]], [En('s18'), [1490, 368, 1.82]]], Ease.sine);
    const up = { look: [-1, -.8] };
    return lab(t, c, { b: { ...turn(t, S('s18') + .1, -1, 1), look: [1, -.8], mood: 'excited' }, tu: up });
  });
  cut(S('s19'), t => {
    const c = camKF(t, [[S('s19'), [1380, 432, 1.5]], [En('s19') + .3, [1388, 436, 1.54]]], Ease.sine);
    const back = W('s19', 'all') - .35, tr = turn(t, back, 1, -1);
    const pt = t > W('s19', 'resources') - .2 && t < back - .1 || (t > POP(0) - .2 && t < POP(3) + .4);
    return lab(t, c, { b: { f: tr.f, sx: tr.sx, pose: t > back ? 'shrug' : pt ? 'point' : 'idle', look: t > back ? [0, 0] : [1, -.8], mood: t > back ? 'surprised' : 'excited' }, tu: { look: [-1, -.8] }, h: { look: [1, -.7], mood: t > back ? 'worried' : 'wonder' } }) + RESOURCES(t);
  });
  // ───────── s20: Hazel and her clipboard (the card holds) ─────────
  cut(S('s20'), t => {
    const c = camKF(t, [[S('s20'), [856, 722, 2.0]], [En('s20') + .2, [866, 718, 2.08]]], Ease.sine);
    return lab(t, c, { p: { look: [1, .1], mood: 'worried' } }) + RESOURCES(t);
  });
  // ───────── s21: Hazel's own numbers, written on her plan (pencil tap on "2") ─────────
  function planInsert(t) {
    const lt = t - S('s21');
    const inP = prog(lt, -.05, .35, Ease.out) * (1 - prog(t, En('s21') + .1, S('s22') + .25, Ease.lin));
    if (inP <= 0) return '';
    const rv = (a, d) => prog(lt, a, a + d, Ease.lin);
    let inner = PROP.planBoard({ x: 0, y: 0, s: 1, coins: true });
    inner += fill(rect(-128, 42, 256, 132), PAL.milk);   // a clean space under the rule for her sums
    const ink = PAL.inkSoft, fam = 'Patrick Hand';
    const line = (y, s, size, col, p) => { if (p <= 0) return ''; const sz = fitSize(s, 236, size, fam, 400); const w = textW(s, sz, fam, 400) + 10, id = uid('c5pl'); return `<clipPath id="${id}"><rect x="${f1(-w / 2 - 4)}" y="${f1(y - sz)}" width="${f1((w + 8) * clamp(p))}" height="${f1(sz * 1.4)}"/></clipPath><g clip-path="url(#${id})">${txt(0, y, s, { size: sz, font: fam, weight: 400, fill: col, stroke: false })}</g>`; };
    inner += line(78, '3 wants × 2 coins', 27, ink, rv(.2, .8));
    inner += line(118, '= 6 COINS NEEDED', 27, PAL.vermDk, rv(1.0, .8));
    inner += line(162, 'COINS I HAVE: 2', 27, C.teal, rv(1.85, .5));
    const ring = rv(2.35, .4);
    if (ring > 0) inner += `<ellipse cx="86" cy="152" rx="24" ry="20" fill="none" stroke="${PAL.vermDk}" stroke-width="3.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - ring))}"/>`;
    // her pencil writes, then taps the 2 (tap_pencil sfx)
    const px = lt < 1.0 ? lerp(-90, 90, clamp((lt - .2) / .8)) : lt < 1.8 ? lerp(-90, 90, clamp((lt - 1.0) / .8)) : lt < 2.35 ? lerp(-70, 60, clamp((lt - 1.85) / .5)) : 86;
    const py = lt < 1.0 ? 74 : lt < 1.8 ? 114 : lt < 2.35 ? 156 : 146 - hop(t, S('s21') + 2.4, .22, 16);
    inner += `<g transform="translate(${f1(px + 10)} ${f1(py - 8)}) rotate(28)"><path d="M-5 0L5 0L5 -96L-5 -96Z" fill="${PAL.ochre}"/><path d="M1 0L5 0L5 -96L1 -96Z" fill="${PAL.ochreDk}"/><path d="M-5 0L5 0L0 16Z" fill="${PAL.paper2}"/><path d="M-1.6 11L1.6 11L0 16Z" fill="${ink}"/><path d="M-5 -96H5V-110H-5Z" fill="${PAL.rose}"/></g>`;
    return `<g transform="translate(1262 ${f1(560 + (1 - inP) * 60)}) rotate(2) scale(1.5)" opacity="${f2(clamp(inP * 2))}"><path d="M-146 -172H158V196H-146Z" fill="${C.shadow}" opacity=".2" transform="translate(10 12)"/>${inner}</g>`;
  }
  cut(S('s21'), t => {
    const c = camKF(t, [[S('s21'), [1233, 722, 2.2]], [En('s21') + .3, [1226, 720, 2.26]]], Ease.sine);
    return lab(t, c, { h: { look: [1, .1] } }) + planInsert(t);
  });
  // ───────── s22: "So, Hazel. Can you get all three?" ─────────
  cut(S('s22'), t => {
    const c = camKF(t, [[S('s22'), [1340, 472, 1.35]], [En('s22') + .4, [1320, 480, 1.4]]], Ease.sine);
    return lab(t, c, { tu: { look: [1, .3], lid: .2 }, b: { look: [1, .35], mood: 'worried' }, h: { look: t > W('s22', 'hazel') ? [1, -.1] : [.5, .7] } }) + planInsert(t);
  });
  // ───────── s23: "No. I can only get one. But how do I choose ..." (a slow push in) ─────────
  cut(S('s23'), t => {
    const c = camKF(t, [[S('s23'), [1000, 722, 2.0]], [En('s23') + .4, [992, 700, 2.6]]], Ease.io);
    return lab(t, c, { h: { look: t < W('s23', 'but') ? [.5, .8] : [1, -.1] }, b: { look: [1, .3], mood: 'worried' }, p: { look: [1, .1], mood: 'sad' } });
  });
  // ───────── s24: Grandpa: "Mm-hmm. Now that's the real question. Let's count the rings." ─────────
  cut(S('s24'), t => {
    const c = camKF(t, [[S('s24'), [262, 702, 2.1]], [En('s24') + .4, [250, 690, 2.2]]], Ease.sine);
    const cnt = t > W('s24', 'count') - .3;
    return lab(t, c, { g: { look: cnt ? [0, -.2] : [1, -.05], headDy: nod(t, S('s24'), .9, 8), smile: .7, lid: .25 }, p: { look: cnt ? [0, -.2] : [-1, -.3], mood: cnt ? 'excited' : 'happy', pose: cnt ? 'raise' : 'stand', lift: .5 } });
  });

  // ═════════════════════════════ THE RING WINDOW: A Handful of Flour ═════════════════════════════
  // Grandpa touches the oak, the rings ripple, the knothole glows and opens into a window; the paintings are letterboxed,
  // the kids' reactions are cut in, and the window closes back to the oak. No person is ever shown in the paintings.
  const KNOT = [1030, 570], KNOT_COL = PAL.honeyLit, RING_COL = PAL.honeyLit;
  function oakScene(t, c, inner, o = {}) { return world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: o.rays || 0 }) + inner + (o.front || '')]]); }
  function ringCast(t, o = {}) {
    let s = '';
    s += A('grandpa', t, { x: 600, y: 930, s: .8, pose: o.gPose || 'touch', reach: o.gReach !== undefined ? o.gReach : prog(t, S('r00') - .2, S('r00') + 1, Ease.io), look: o.gLook || [.6, -.3], lid: o.gLid !== undefined ? o.gLid : .3, headDy: o.gNod || 0, smile: o.gSmile || 0 });
    s += A('hazel', t, { x: 1250, y: 935, s: .95, f: -1, pose: o.hPose || 'clip', look: o.hLook || [1, -.3], mood: o.hMood || 'wonder', headDy: o.hDy || 0 });
    s += A('benny', t, { x: 1430, y: 940, s: .9, f: -1, pose: o.bPose || 'idle', look: o.bLook || [1, -.4], mood: o.bMood || 'surprised' });
    s += A('sammy', t, { x: 1110, y: 935 + (o.pDy || 0), s: 1, f: -1, pose: o.pPose || 'stand', lift: .6, look: o.pLook || [1, -.6], mood: o.pMood || 'wonder' });
    if (o.glow > 0) s += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="700" ry="520" fill="url(#stGlow)" opacity="${f2(o.glow * .5)}"/>`;
    return s;
  }
  const knotLight = (g = 1) => g <= 0 ? '' : `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="70" ry="88" fill="${KNOT_COL}" opacity="${f2(g)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="260" ry="300" fill="url(#stGlow)" opacity="${f2(g)}"/>`;
  // the kids at the glowing window, lit by it (a reaction shot inside the letterbox; no darkening veil)
  function windowReaction(t, c, o = {}, ui = '') { return oakScene(t, c, ringCast(t, { glow: 1, ...o }) + knotLight(1) + (o.extra || ''), { rays: 1 }) + ui + FX.letterbox(1); }
  // the paintings: plate + its live layer in one camera (kept inside the painting), letterboxed by the caller
  const inPaint = c => { const z = Math.max(1, c[2]); return [clamp(c[0], 960 / z, 1920 - 960 / z), clamp(c[1], 430 / z, 1080 - 430 / z), z]; };
  // the hearth: the lamp trembles until she chooses; then flour sifts, a drop of oil falls, a little cake takes shape
  const SIFT = () => S('r10') + 4.75;
  const hearthO = t => ({ tremble: lerp(1, .35, prog(t, SIFT() - .3, SIFT() + 1.5, Ease.io)), sift: t > SIFT() ? prog(t, SIFT(), SIFT() + 2.2, Ease.lin) : undefined, drop: t > SIFT() + .8 ? prog(t, SIFT() + .8, SIFT() + 1.9, Ease.lin) : undefined, cake: prog(t, SIFT() + 1.6, SIFT() + 4.2, Ease.io) });
  // the table, morning after morning: a sunrise every two seconds; the barrel lid lifts on a handful more (flour sfx)
  const tableO = t => {
    const lt = t - S('r12');
    const lid = Math.max(.08, ...[S('r12') + .6, S('r12') + 2.7, S('r12') + 4.7, W('r14', 'every') - .2].map(a => env(t, a - .35, a + .9, .35, .45)));
    return { day: t < S('r13') ? .2 + lt * .5 : 3.4 + (t - S('r13')) * .12, lid };
  };
  // a twig slips off the widow's bundle of sticks (e5_sticks sfx)
  function twig(t) {
    const a = t - (S('r04') + .6);
    if (a < -.05) return `<path d="M640 884L706 876" stroke="#8a6a44" stroke-width="7" stroke-linecap="round"/>`;
    const u = clamp(a / .7), x = lerp(0, 74, Ease.out(u)), y = lerp(0, 44, Ease.in(u)) - Math.sin(u * Math.PI) * 14, r = 38 * Ease.out(u);
    return `<g transform="translate(${f1(673 + x)} ${f1(880 + y)}) rotate(${f2(r)})"><path d="M-33 4L33 -4" stroke="#8a6a44" stroke-width="7" stroke-linecap="round"/><path d="M8 -1L20 -12" stroke="#8a6a44" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  // the night hearth, lifted for the brighter style-2 grade: a wide, soft lamp-light (clear of the corners, so the
  // vignette stays) that warms a little more once she chooses to bake
  const LIFT = '<defs><radialGradient id="c5lift" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffefc8" stop-opacity=".55"/><stop offset=".5" stop-color="#fbe2ae" stop-opacity=".2"/><stop offset="1" stop-color="#f6d69a" stop-opacity="0"/></radialGradient></defs>';
  const hearthLift = t => LIFT + `<ellipse cx="1040" cy="580" rx="1120" ry="740" fill="url(#c5lift)" opacity="${f2(.5 + .2 * prog(t, SIFT() - .3, SIFT() + 3, Ease.io))}"/>`;
  const PAINT = {
    drought: t => P('rw_e5drought') + RW.e5DroughtLive(t, {}),
    gate: t => P('rw_e5gate') + RW.e5GateLive(t, {}) + twig(t),
    hearth: t => P('rw_e5hearth') + RW.e5HearthLive(t, hearthO(t)) + hearthLift(t),
    table: t => P('rw_e5table') + RW.e5TableLive(t, tableO(t)),
    // a faint parchment breath over the page keeps its gold border under the neon line
    illum: t => P('rw_illumB') + RW.illuminatedLive(t) + '<rect x="-20" y="-20" width="1960" height="1120" fill="#f3e6cc" opacity=".07"/>',
  };
  const paint = (t, name, c, extra = '') => world(inPaint(c), [[1, PAINT[name](t) + extra]]);
  const FO = RW.e5FOCUS;
  const VERSE_TOP = 262;
  const verse = (text, ref, p, hl, o = {}) => FX.verse(960, o.y || VERSE_TOP, o.w || 1500, text, ref, p, hl, { size: o.size || 44 });

  // ───────── r00: Grandpa lays his hand on the bark; the rings ripple; the knothole glows ─────────
  trans(S('r00'), 'fade', 1.0);
  cut(S('r00'), t => {
    const lt = t - S('r00'), glow = prog(lt, 2.1, 3.3, Ease.sine);
    let inner = ringCast(t, { glow, pMood: 'wonder', hMood: 'wonder', hLook: [1, -.4], bMood: 'surprised' });
    for (let k = 0; k < 5; k++) { const a = lt - .4 - k * .35; if (a < 0 || a > 2.6) continue; const r0 = 30 + a * 260; inner += `<ellipse cx="880" cy="${KNOT[1] + 40}" rx="${f1(r0)}" ry="${f1(r0 * 1.2)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(8 * (1 - a / 2.6))}" opacity="${f2(.8 * (1 - a / 2.6))}"/>`; }
    if (glow > 0) inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(58 + glow * 6)}" ry="${f1(74 + glow * 6)}" fill="${KNOT_COL}" opacity="${f2(glow)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(160 + glow * 80)}" ry="${f1(190 + glow * 80)}" fill="url(#stGlow)" opacity="${f2(glow * .9)}"/>`;
    const c = camKF(t, [[S('r00'), [900, 640, 1.2]], [En('r00'), [980, 600, 1.4]]], Ease.sine);
    return oakScene(t, c, inner, { rays: .6 }) + FX.segCard('The Ring Window', 'A Handful of Flour', prog(t, S('r00') + .2, S('r00') + 2.9, Ease.lin));
  });
  // ───────── r01: a hair-thin ring: the drought years ─────────
  function forelegV2() {
    const { poly } = GEO, SK = '#aaa47c', LIT = '#bfba93', DKC = '#8b8562', NAIL = '#efe4c8', NAILDK = '#d6c6a1';
    const leg = 'M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z', paw = 'M-80 -56 C-70 -110 70 -110 84 -56Z';
    let g = fill(leg, SK) + split(leg, poly([[30, -70], [140, -70], [140, 270], [50, 270]]), DKC) + split(leg, poly([[-140, -70], [-80, -70], [-110, 270], [-140, 270]]), LIT);
    g += [[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="${LIT}"/><path d="M${x - 26} ${y} q26 22 52 0 q-26 10 -52 0z" fill="${DKC}" opacity=".7"/>`).join('');
    g += fill(paw, '#a29c74') + split(paw, poly([[-90, -78], [90, -78], [90, -50], [-90, -50]]), DKC);
    g += [-44, 0, 44].map(x => fill(`M${x - 14} -96 L${x} -136 L${x + 14} -96Z`, NAIL) + fill(`M${x} -136 L${x + 14} -96 L${x + 4} -96Z`, NAILDK)).join('');
    return g;
  }
  cut(S('r01'), t => {
    const c = camKF(t, [[S('r01'), [900, 560, 1.0]], [En('r01'), [1040, 520, 1.25]]]);
    const tr = prog(t, W('r01', 'thin') - .1, W('r01', 'years') + .3, Ease.io);
    let inner = P('bark') + RW.barkLive(t, S('r01') - .2, .55 + .25 * prog(t, S('r01'), En('r01')));
    // the ring pulses brighter on "thinnest"
    const pulse = show(t, W('r01', 'thinnest') - .2, En('r01') + .4, .3);
    inner += RW.e5ThinRing(t, tr) + (pulse > 0 ? `<g opacity="${f2(pulse * .8)}">${RW.e5ThinRing(t + 1.3, 1)}</g>` : '');
    // soft time rings sweep inward as he counts back (timesweep sfx)
    const ts = S('r01') + 5.4;
    for (let k = 0; k < 4; k++) { const a = t - ts - k * .22; if (a < 0 || a > 1.6) continue; inner += `<ellipse cx="1040" cy="528" rx="${f1(900 - a * 360)}" ry="${f1(1000 - a * 400)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(14 * (1 - a / 1.6))}" opacity="${f2(.45 * (1 - a / 1.6))}"/>`; }
    // Grandpa's scaly foreleg reaches in from the corner; the claws rest on the ring's lower left and ease along it as it is traced
    const slide = 18 * Math.sin(tr * Math.PI);
    inner += `<g transform="translate(${f1(874 + slide)} ${f1(907 - slide * .5)}) rotate(-38)">${forelegV2()}</g>`;
    const lp = show(t, W('r01', 'drought') - .2, W('r01', 'count') - .2, .35);
    let ui = '';
    if (lp > 0) { const l = 'the drought years', size = 46, w = textW(l, size, 'Fraunces', 700) + 190; ui += `<g opacity="${f2(lp)}" transform="translate(960 170) scale(${f2(.92 + .08 * lp)})">${pill(w, 104, { band: 8 })}<g transform="translate(${f1(-w / 2 + 70)} 0)">${ICON.hourglass ? `<g transform="scale(.62)">${ICON.hourglass(1)}</g>` : ''}</g>${txt(48, 16, l, { size, font: 'Fraunces', weight: 700, fill: C.title, stroke: false })}</g>`; }
    return world(c, [[1, inner]]) + ui + FX.vignette(.9);
  });
  // ───────── r02: the knothole becomes a window onto the drought (wind) ─────────
  cut(S('r02'), t => {
    const lt = t - S('r02'), p = clamp(lt / 2.6);
    const k = lerp(1.25, 2.6, Ease.in(p));
    let s = world([1040, 520, k], [[1, P('bark') + RW.barkLive(t, null, .9)]]);
    const rx = lerp(200, 1500, Ease.in(p)) * k / 1.25 * .52, ry = lerp(245, 1500, Ease.in(p)) * k / 1.25 * .52, id = uid('c5win');
    s += `<clipPath id="${id}"><ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath>`;
    s += `<g clip-path="url(#${id})">${paint(t, 'drought', [lerp(900, 840, Ease.io(clamp(lt / 5.2))), 600, lerp(1.25, 1.08, p)])}</g>`;
    s += `<ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(26 * (1 - p) + 4)}" opacity=".9"/>`;
    return s + FX.letterbox(prog(lt, 1.6, 3.4, Ease.io));
  });
  // ───────── r03: no rain for a long, long time ... then God sent Elijah to Zarephath ─────────
  cut(S('r03'), t => {
    const c = camKF(t, [[S('r03'), [840, 600, 1.08]], [W('r03', 'then') - .3, [FO.drought.ravens[0], 520, 1.16]]], Ease.sine);
    const pc = show(t, W('r03', 'no') - .3, W('r03', 'then') - .5);
    return paint(t, 'drought', c) + placeCard('No rain', 'for a long, long time', pc) + FX.letterbox(1);
  });
  cut(W('r03', 'then') - .3, t => {
    const c = camKF(t, [[W('r03', 'then') - .3, [1060, 640, 1.2]], [En('r03') - .6, [FO.drought.gate[0], FO.drought.road[1] - 90, 1.5]]], Ease.io);
    const pc = show(t, W('r03', 'zari') - .2, W('r03', 'gate') - .7);
    return paint(t, 'drought', c) + placeCard('Zarephath', 'a town by the sea', pc) + FX.letterbox(1);
  });
  // ───────── the gate: a bundle of sticks; the widow's open doorway with a sparrow on the sill ─────────
  cut(W('r03', 'gate') - .5, t => {
    const c = camKF(t, [[W('r03', 'gate') - .5, [FO.gate.arch[0] + 200, 640, 1.3]], [S('r04') + .3, [FO.gate.sticks[0] + 60, 800, 1.7]]], Ease.io);
    const tg = show(t, W('r03', 'sticks') - .25, S('r04') + 2.0);
    return paint(t, 'gate', c) + nameTag(560, 250, 'a bundle of sticks', tg, toScr(inPaint(c), [FO.gate.sticks[0] + 30, FO.gate.sticks[1] - 30])) + FX.letterbox(1);
  });
  cut(S('r04') + .3, t => {
    const c = camKF(t, [[S('r04') + .3, [FO.gate.sticks[0] + 60, 800, 1.7]], [S('r04') + 1.6, [FO.gate.sticks[0] + 90, 796, 1.7]], [En('r04') + .4, [FO.gate.door[0] + 40, FO.gate.door[1] - 20, 1.5]]], Ease.io);
    const tg = show(t, S('r04') + .3, S('r04') + 2.0), td = show(t, S('r04') + 3.0, En('r04') + .6);
    const cc = inPaint(c);
    return paint(t, 'gate', c) + nameTag(560, 250, 'a bundle of sticks', tg, toScr(cc, [FO.gate.sticks[0] + 30, FO.gate.sticks[1] - 30])) + nameTag(760, 240, 'the widow’s home', td, toScr(cc, [FO.gate.door[0] - 40, FO.gate.door[1] + 40])) + FX.letterbox(1);
  });
  // ───────── r05: water, a little bread ... and her words at the hearth ─────────
  cut(S('r05'), t => {
    const c = camKF(t, [[S('r05'), [FO.gate.door[0] + 40, FO.gate.door[1] - 20, 1.5]], [W('r05', 'and', 1) - .15, [FO.gate.door[0], FO.gate.door[1], 2.1]]], Ease.io);
    return paint(t, 'gate', c) + FX.letterbox(1);
  });
  cut(W('r05', 'and', 1) - .15, t => {
    const c = camKF(t, [[W('r05', 'and', 1) - .15, [960, 600, 1.06]], [En('r05') + .4, [900, 640, 1.14]]], Ease.sine);
    const vp = prog(t, W('r05', 'i') - .5, W('r05', 'i') - .05, Ease.lin), hl = sung(t, 'r05', 'i', 19);
    const cc = inPaint(c), b = toScr(cc, FO.hearth.barrel), o = toScr(cc, FO.hearth.oil);
    const gb = env(t, W('r05', 'barrel') - .1, W('r05', 'barrel') + .9, .2, .5), go = env(t, W('r05', 'cruise') - .1, W('r05', 'cruise') + 1.0, .2, .5);
    const ex = (gb > 0 ? FX.star(b[0] + 30, b[1] - 80, 18 * gb, gb, '#fffbe8') : '') + (go > 0 ? FX.star(o[0] + 6, o[1] - 50, 16 * go, go, '#fffbe8') : '');
    return paint(t, 'hearth', c) + ex + verse('"I have not a cake, but an handful of meal in a barrel, and a little oil in a cruse."', '1 Kings 17:12', vp, hl) + FX.letterbox(1);
  });
  // ───────── r06: Sammy: "What's meal?" / "Flour." ─────────
  cut(S('r06'), t => {
    const c = camKF(t, [[S('r06'), [1120, 830, 2.1]], [W('r07', 'handful') - .3, [1116, 826, 2.2]]], Ease.sine);
    const q = W('r06', "what's");
    const kid = prog(t, W('r07', 'flower') - .15, W('r07', 'flower') + .25, Ease.lin);
    return windowReaction(t, c, { pPose: 'think', pMood: 'think', pLook: [.2, -.3], pDy: -hop(t, q - .1, .4, 10), hLook: [-.6, -.1], bLook: [.9, -.1], bMood: 'happy', gLook: [.9, -.1] }, kidCard(960, 250, '“Meal” means flour.', kid));
  });
  // the barrel: just a handful; one last little meal for herself and her son
  cut(W('r07', 'handful') - .3, t => {
    const c = camKF(t, [[W('r07', 'handful') - .3, [FO.hearth.barrel[0] + 20, FO.hearth.barrel[1] + 60, 1.9]], [W('r07', 'she') - .2, [FO.hearth.barrel[0] + 40, FO.hearth.barrel[1] + 80, 2.0]], [En('r07') + .3, [FO.hearth.bowl[0] - 40, FO.hearth.bowl[1] - 100, 1.6]]], Ease.io);
    const tg = show(t, W('r07', 'handful'), W('r07', 'she') + .6);
    return paint(t, 'hearth', c) + nameTag(1340, 250, 'the last handful', tg, toScr(inPaint(c), [FO.hearth.barrel[0], FO.hearth.barrel[1] + 40])) + FX.letterbox(1);
  });
  // ───────── r08: Hazel, very quietly: "That's real scarcity." "It is." ─────────
  cut(S('r08') - .2, t => {
    const c = camKF(t, [[S('r08') - .2, [1000, 800, 1.5]], [W('r09', 'an') - .2, [1020, 796, 1.56]]], Ease.sine);
    const it = t > W('r09', 'it') - .2;
    return windowReaction(t, c, { hMood: 'worried', hLook: [1, -.2], hPose: 'hug', gLook: it ? [1, -.15] : [.6, -.3], gNod: nod(t, W('r09', 'it'), .8, 6), pMood: 'sad', pLook: [1, -.5], bMood: 'worried' });
  });
  // ───────── r09: "Fear not." ... a little cake first ─────────
  cut(W('r09', 'an') - .2, t => {
    const c = camKF(t, [[W('r09', 'an') - .2, [980, 620, 1.1]], [W('r09', 'god') - .2, [FO.hearth.cake[0] - 160, FO.hearth.cake[1] - 120, 1.45]]], Ease.io);
    const vp = prog(t, W('r09', 'fear') - .45, W('r09', 'fear') - .05, Ease.lin), hl = sung(t, 'r09', 'fear', 2);
    return paint(t, 'hearth', c) + verse('"Fear not."', '1 Kings 17:13', vp, hl, { size: 50 }) + FX.letterbox(1);
  });
  // God's promise: her flour and oil would not run out until the rain came back
  cut(W('r09', 'god') - .2, t => {
    const c = camKF(t, [[W('r09', 'god') - .2, [740, 700, 1.5]], [En('r09') + .4, [760, 700, 1.58]]], Ease.sine);
    const cc = inPaint(c);
    const tf = show(t, W('r09', 'flour') - .1, En('r09') + .6), to = show(t, W('r09', 'oil') - .1, En('r09') + .6);
    return paint(t, 'hearth', c) + nameTag(560, 250, 'flour', tf, toScr(cc, [FO.hearth.barrel[0], FO.hearth.barrel[1] + 30])) + nameTag(1240, 250, 'oil', to, toScr(cc, [FO.hearth.oil[0], FO.hearth.oil[1] - 30])) + FX.letterbox(1);
  });
  // ───────── r10: a long breath of stillness (the lamplight trembles) ... then the flour sifts, a drop of oil, a cake ─────────
  cut(S('r10'), t => {
    const c = camKF(t, [[S('r10'), [FO.hearth.barrel[0] + 120, 700, 1.7]], [SIFT() - .2, [FO.hearth.barrel[0] + 190, 720, 1.78]], [En('r10') + .2, [FO.hearth.bowl[0], FO.hearth.bowl[1] - 90, 1.8]]], Ease.io);
    return paint(t, 'hearth', c) + FX.letterbox(1);
  });
  // ───────── r11: "She was scared, Hazel. But she chose." ─────────
  cut(S('r11'), t => {
    const c = camKF(t, [[S('r11'), [FO.hearth.bowl[0], FO.hearth.bowl[1] - 90, 1.8]], [W('r11', 'she', 2) - .2, [FO.hearth.cake[0] - 80, FO.hearth.cake[1] - 100, 1.9]]], Ease.io);
    return paint(t, 'hearth', c) + FX.letterbox(1);
  });
  cut(W('r11', 'she', 2) - .2, t => {
    const c = camKF(t, [[W('r11', 'she', 2) - .2, [1236, 800, 1.95]], [W('r11', 'and', 1) - .2, [1240, 796, 2.06]]], Ease.sine);
    const soft = t > W('r11', 'trusted') - .2;
    return windowReaction(t, c, { hMood: soft ? 'wonder' : 'worried', hLook: [1, -.35], hPose: 'hug', pLook: [-.6, -.3], pMood: 'wonder', bLook: [1, -.3], bMood: 'happy' });
  });
  cut(W('r11', 'and', 1) - .2, t => {
    const c = camKF(t, [[W('r11', 'and', 1) - .2, [760, 660, 1.3]], [En('r11') + .3, [800, 680, 1.4]]], Ease.sine);
    const vp = prog(t, W('r11', 'the', 2) - .5, W('r11', 'the', 2) - .05, Ease.lin), hl = sung(t, 'r11', 'the', 13, 2);
    const cc = inPaint(c), b = toScr(cc, FO.hearth.barrel), o = toScr(cc, FO.hearth.oil);
    const gb = env(t, W('r11', 'barrel') - .1, W('r11', 'barrel') + 1.0, .2, .5), go = env(t, W('r11', 'crews') - .1, W('r11', 'crews') + 1.1, .2, .5);
    const ex = (gb > 0 ? FX.star(b[0] + 30, b[1] - 70, 20 * gb, gb, '#fffbe8') : '') + (go > 0 ? FX.star(o[0] + 6, o[1] - 50, 16 * go, go, '#fffbe8') : '');
    return paint(t, 'hearth', c) + ex + verse('"the barrel of meal wasted not, neither did the cruse of oil fail."', '1 Kings 17:16', vp, hl) + FX.letterbox(1);
  });
  // ───────── r12: morning after morning (sunrise after sunrise; always a handful more) ─────────
  cut(S('r12'), t => {
    const c = camKF(t, [[S('r12'), [1000, 600, 1.12]], [En('r12') + .3, [1060, 580, 1.2]]], Ease.sine);
    let ui = '';
    for (let k = 0; k < 3; k++) {
      const p = prog(t, S('r12') + .7 + 2 * k, S('r12') + 1.1 + 2 * k, Ease.lin); if (p <= 0) continue;
      const x = 180 + k * 92, sc = popScale(p);
      ui += `<g transform="translate(${x} 196) scale(${f2(sc)})"><circle r="38" fill="url(#stGlow)" opacity=".7"/><circle r="22" fill="${PAL.goldLit || PAL.honeyLit}"/><circle r="16" fill="${PAL.honeyLit}"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="M${f1(Math.cos(a) * 28)} ${f1(Math.sin(a) * 28)}L${f1(Math.cos(a) * 36)} ${f1(Math.sin(a) * 36)}" stroke="${PAL.ochre}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}</g>`;
    }
    return paint(t, 'table', c) + ui + FX.letterbox(1);
  });
  // ───────── r13: Benny: "So she got a giant warehouse full of flour?" (the bubble pops on "No.") ─────────
  cut(S('r13'), t => {
    const c = camKF(t, [[S('r13'), [1320, 770, 1.6]], [W('r14', 'enough') - .6, [1326, 766, 1.66]]], Ease.sine);
    const no = W('r14', 'no');
    const bp = prog(t, W('r13', 'giant') - .3, W('r13', 'giant') + .2, Ease.lin), gone = prog(t, no - .05, no + .12, Ease.lin);
    let ui = '';
    if (bp > 0 && gone < 1) {
      const [hx, hy] = toScr(c, [1370, 700]);
      let inner = `<path d="M-84 56V-10L0 -58L84 -10V56Z" fill="${PAL.wood}"/><path d="M0 -58L84 -10V56H40V-10Z" fill="${PAL.woodDk}"/><path d="M-96 -6L0 -66L96 -6L88 4L0 -50L-88 4Z" fill="${PAL.vermDk}"/>`;
      [[-52, 50], [-18, 50], [16, 50], [50, 50], [-36, 18], [0, 18], [34, 18], [-18, -12], [16, -12]].forEach(([x, y]) => { inner += `<g transform="translate(${x} ${y}) scale(.62)">${sackV()}</g>`; });
      ui += `<g transform="translate(${f1(760)} ${f1(330)}) scale(${f2(1 + .25 * gone)})" opacity="${f2(1 - gone)}">` + thought(hx - 760, hy - 330, 0, 0, inner, bp, t) + `</g>`;
    }
    if (gone > 0 && gone < 1) ui += FX.star(760, 330, 60 * (1 - gone), 1 - gone, '#fffbe8');
    const wide = t > W('r13', 'giant') - .2;
    return windowReaction(t, c, { bPose: wide ? 'excited' : 'idle', bMood: t > no ? 'surprised' : 'excited', bLook: [.6, -.2], pLook: [.9, -.2], pMood: 'happy', hLook: [-.6, -.1], hMood: 'happy' }, ui);
  });
  // ───────── r14: "God gave her enough. Every single day." ─────────
  cut(W('r14', 'enough') - .6, t => {
    const c = camKF(t, [[W('r14', 'enough') - .6, [700, 720, 1.5]], [W('r14', 'scarcity') - .3, [660, 740, 1.6]]], Ease.sine);
    const kid = show(t, W('r14', 'every') - .2, W('r14', 'scarcity'), .25);
    return paint(t, 'table', c) + kidCard(960, 250, 'Enough, every single day.', kid) + FX.letterbox(1);
  });
  // Hazel hears it: scarcity was still real, but she didn't have to choose out of fear
  cut(W('r14', 'scarcity') - .3, t => {
    const c = camKF(t, [[W('r14', 'scarcity') - .3, [1236, 800, 1.95]], [En('r14') + .5, [1240, 796, 2.1]]], Ease.sine);
    const f = t > W('r14', 'fear') - .2;
    return windowReaction(t, c, { hMood: f ? 'happy' : 'wonder', hLook: [1, -.35], hPose: f ? 'clip' : 'hug', hDy: f ? -nod(t, W('r14', 'fear') - .1, 1.0, 5) : 0, pLook: [-.6, -.3], pMood: 'happy', bLook: [1, -.3], bMood: 'happy' });
  });
  // ───────── r15–r16: the memory verse glows in golden script (Philippians 4:19), lit word by word ─────────
  const VERSE = 'ut my God shall supply all your need according to his riches in glory by Christ Jesus.';   // the initial B is the page's
  trans(S('r15'), 'fade', 1.0);
  cut(S('r15'), t => {
    const p = prog(t, S('r15') + .5, S('r15') + 1.9, Ease.lin), hl = sung(t, 'r16', 'but', 16);
    return paint(t, 'illum', camKF(t, [[S('r15'), [960, 540, 1.0]], [S('r17'), [960, 540, 1.04]]], Ease.sine), RW.illuminatedText({ text: VERSE, ref: 'Philippians 4:19', p, hl, size: 58 })) + FX.letterbox(1);
  });
  // ───────── r17: what it means, then the window closes back to the oak ─────────
  const CLOSE = () => W('r17', 'you', 2) - 1.0;
  cut(S('r17'), t => {
    const m = prog(t, W('r17', 'means') - .3, W('r17', 'means') + .3, Ease.lin), T = RW.ILLUM.text;
    let meaning = '';
    if (m > 0) {
      const lines = ['God will give you everything', 'you truly need, from His', 'never-ending riches.'];
      meaning = `<g opacity="${f2(m)}">` + lines.map((l, i) => txt(T.x + T.w / 2, T.y + T.h / 2 - 66 + i * 82, l, { size: 60, font: 'Nunito', weight: 900, fill: C.title, stroke: false, max: T.w - 40 })).join('') + `</g>`;
    }
    const page = `<g opacity="${f2(1 - m)}">${RW.illuminatedText({ text: VERSE, ref: 'Philippians 4:19', p: 1, hl: 1, size: 58 })}</g>` + meaning;
    return paint(t, 'illum', camKF(t, [[S('r17'), [960, 540, 1.04]], [CLOSE(), [960, 540, 1.07]]], Ease.sine), page) + FX.letterbox(1);
  });
  // the close: the page dissolves into the oak under a soft swirl of golden petals; the letterbox lifts.
  // "You can't have everything, Hazel. So choose."
  const oakEnd = (t, c, o = {}) => {
    const lt = t - CLOSE();
    const rel = prog(t, CLOSE() + 1.2, CLOSE() + 2.0, Ease.io);
    return oakScene(t, c, ringCast(t, Object.assign({ glow: 1 - prog(lt, .9, 2.2), gPose: 'touch', gReach: 1 - rel, gLook: [1, -.12], gLid: .2, pMood: 'happy', pLook: [1, -.3], hMood: 'wonder', hLook: [1, -.2], hPose: 'clip', bMood: 'happy', bLook: [1, -.25] }, o)) + knotLight(1 - prog(lt, .9, 2.0)), { rays: 1 - prog(lt, .9, 2.2) });
  };
  cut(CLOSE(), t => {
    const lt = t - CLOSE(), x = prog(lt, .45, 1.15, Ease.io);
    let s = '';
    const c = camKF(t, [[CLOSE() + .5, [960, 640, 1.2]], [W('r17', 'but') - .2, [940, 660, 1.3]]], Ease.sine);
    if (x < 1) s += paint(t, 'illum', [960, 540, 1.07 + lt * .05]);
    if (x > 0) s += x < 1 ? `<g opacity="${f2(x)}">${oakEnd(t, c)}</g>` : oakEnd(t, c, { hMood: t > W('r17', 'choose') - .1 ? 'happy' : 'wonder', gNod: nod(t, W('r17', 'choose') - .1, .8, 6) });
    const pp = lt < .8 ? clamp(lt / .8) : 1 - clamp((lt - .8) / 1.0);
    if (pp > 0) s += `<g opacity=".55">${RW.petals(pp)}</g>`;
    return s + FX.letterbox(1 - prog(lt, 1.0, 2.0, Ease.io));
  });
  // "But choose with open hands, not a clenched fist." (he opens his own hand, palm up)
  cut(W('r17', 'but') - .2, t => {
    const c = camKF(t, [[W('r17', 'but') - .2, [905, 784, 2.0]], [S('r18') + .2, [925, 776, 2.08]]], Ease.sine);
    const open = prog(t, W('r17', 'open') - .6, W('r17', 'open') + .15, Ease.io);
    const hand = toScr(c, [806, 872]);
    const op = show(t, W('r17', 'open') - .05, S('r18') + .6), np = show(t, W('r17', 'clenched') - .2, S('r18') + .6);
    let ui = tag(560, 250, 'open hands', op, { size: 42, icon: ICON.openPaw(.72), col: PAL.sageDk });
    ui += tag(560, 366, 'not a clenched fist', np, { size: 36, col: PAL.woodDk });
    if (open > .9) ui += FX.sparkles(t, hand[0], hand[1] - 30, 60, 4, 83, PAL.honeyLit);
    return oakScene(t, c, ringCast(t, { glow: 0, gPose: 'hold', gReach: open, gLook: [1, -.05], gLid: .2, gSmile: .6, hMood: 'happy', hLook: [1, .2], hPose: 'clip', pMood: 'happy', pLook: [1, -.2], bMood: 'happy', bLook: [1, -.2] })) + ui;
  });
  // ───────── r18: the Virtue Spotlight: COURAGE ─────────
  cut(S('r18'), t => {
    const c = camKF(t, [[S('r18'), [990, 600, 1.12]], [En('r18') + .3, [980, 590, 1.06]]], Ease.sine);
    return oakScene(t, c, ringCast(t, { glow: 0, gPose: 'hold', gReach: 1, gLook: [1, -.1], gLid: .2, gSmile: .6, hMood: 'joy', hLook: [1, -.2], hPose: 'clip', pMood: 'joy', pLook: [1, -.3], bMood: 'happy', bLook: [1, -.3] })) + FX.badge(960, 450, 'VIRTUE SPOTLIGHT', 'COURAGE', prog(t, S('r18') + .2, S('r18') + .8, Ease.lin), t);
  });
})();
