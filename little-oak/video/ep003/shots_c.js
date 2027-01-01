// EP003 shot list, part C: THE SEED LAB ("Hammer Time": the hammer that builds or breaks, servant and master, Benny's
// Tuesday) and THE RING WINDOW (the young man who walked away; Barnabas; Matthew 6:24). Beats s00–s26, r00–r21.
(function () {
  'use strict';
  if (!STYLE_V2) return;   // this episode is drawn in style 2 only (style 1 shows the fallback cut)

  // ───────── style 2 kit: palette, pills, cards, text ─────────
  const PAL = STYLE.PAL, dk = STYLE.dk, { rect, fill, split } = GEO;
  const C = { ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', shadow: '#3a2117', frame: PAL.tealDk };
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  // a pill centred on (0,0): flat offset shadow, a coloured band (lower half in shade), the cream face, an ochre rule
  function pill(w, h, o = {}) {
    const col = o.col || C.frame, b = o.band === undefined ? 5 : o.band, r = h / 2, x0 = -w / 2, y0 = -h / 2, outer = rr(x0, y0, w, h, r);
    let q = `<path d="${rr(x0 + 6, y0 + 8, w, h, r)}" fill="${C.shadow}" opacity=".22"/>`;
    q += fill(outer, col) + split(outer, rect(x0 - 2, 0, w + 4, h / 2 + 2), dk(col, .2));
    q += fill(rr(x0 + b, y0 + b, w - 2 * b, h - 2 * b, Math.max(2, r - b)), PAL.milk);
    q += `<path d="${rr(x0 + b - .8, y0 + b - .8, w - 2 * b + 1.6, h - 2 * b + 1.6, Math.max(2, r - b + 1))}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return q;
  }
  const T = (x, y, s, size, o = {}) => txt(x, y, s, { size, font: o.font || 'Nunito', weight: o.weight || 900, fill: o.fill || C.ink, stroke: false, max: o.max, anchor: o.anchor, italic: o.italic, ls: o.ls });
  const show = (t, a, b, r = .3) => env(t, a, b, r, r);
  const sq = (svg, x, y, sx, sy) => (Math.abs(sx - 1) < .004 && Math.abs(sy - 1) < .004) ? svg : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(sx)} ${f2(sy)}) translate(${f1(-x)} ${f1(-y)})">${svg}</g>`;
  // a landing squash that settles (wide and low, then back), at t0 over d seconds
  const landSq = (t, t0, amt = .13, d = .34) => { const a = (t - t0) / d; if (a < 0 || a > 1) return [1, 1]; const k = Math.sin(a * Math.PI) * (1 - a) * amt * 2; return [1 + k, 1 - k]; };
  const bez = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];
  const hopY = (t, a, d, h) => { const u = (t - a) / d; return u > 0 && u < 1 ? -Math.sin(u * Math.PI) * h : 0; };
  const nod = (t, a, d = .7) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) * 7 * (1 - u) : 0; };
  const crownedCoin = (s = 1) => `<g transform="scale(${s})">${coin(0, 12, 34)}<g transform="translate(0 -30) scale(.62)">${ICON.crown(1)}</g></g>`;
  // a kid-voice card: bold ink on a printed card (sage frame); optional icon on the left
  function kidCard(x, y, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 42, iw = o.icon ? 110 : 0, w = Math.min(o.maxW || 1500, textW(text, size, 'Nunito', 900) + 110 + iw);
    const inner = (o.icon ? `<g transform="translate(${f1(-w / 2 + 70)} 0)">${o.icon}</g>` : '') + T(iw / 2, size * .36, text, size, { max: w - 80 - iw, fill: o.col || C.ink });
    return FX.parch(x, y, w, o.h || size + 64, inner, p, { rot: o.rot || 0, _frame: { col: o.frame || PAL.sageDk } });
  }
  function placeCard(title, sub, p, x = 330, y = 212) {
    if (p <= 0) return '';
    const w = Math.max(textW(title, 46, 'Fraunces', 700), sub ? textW(sub, 34, 'Nunito', 800) : 0) + 90;
    return FX.parch(x - 165 + w / 2, y, w, sub ? 128 : 96, T(0, sub ? -6 : 16, title, 46, { font: 'Fraunces', weight: 700, fill: C.title }) + (sub ? T(0, 40, sub, 34, { weight: 800, fill: C.teal }) : ''), p, { rot: -1, _frame: { col: PAL.woodDk } });
  }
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
  const verse = (text, ref, p, hl, o = {}) => FX.verse(960, o.y, o.w || 1440, text, ref, p, hl, { size: o.size || 46, wrap: o.wrap });

  // ═════════════════════════════ THE SEED LAB: Hammer Time ═════════════════════════════
  // Lab world coordinates: bench top y 760 (props stand on it at y 772); characters behind it stand at y ~800.
  // Left to right: Grandpa, Sammy on his upturned acorn cap, the window pane, the birdhouse build, Barnaby (with the
  // hammer in his near paw), the boards, the toolbox; Hazel beside the board.
  const LB = { gx: 280, gy: 800, gs: .8, cap: [640, 772], pane: [790, 772], house: [1060, 772], hs: .8, boards: [1250, 772], tbox: [1420, 772], ts: .75, bx: 1240, by: 806, hx: 1700, hy: 800, board: [1470, 372], bw: 740, bh: 450 };
  const SAM = [LB.cap[0], LB.cap[1] - PROP.acornCap.TOP];            // Sammy standing on the cap
  const PAW = [LB.bx - 66, LB.by - 98];                              // Barnaby's near paw (he faces left)
  const DOOR = [LB.house[0], LB.house[1] - 96 * LB.hs];              // the birdhouse door
  const INHOUSE = [DOOR[0] - 14 * .55, DOOR[1] + 102 * .55];         // Sammy inside, his face in the door
  const LIE = [1290, 748, -90];                                      // the hammer lying on the bench
  const HS = .7;                                                     // hammer size
  const CK = '#f4f1e6', CK_GOLD = '#ffe08a';
  const HEADS = { grandpa: 500, sammy: 650, barnaby: 1200, hazel: 1690 };

  // key times (sound effects sit at fixed offsets from their beats)
  const HITS = () => [1.0, 1.5, 2.0, 2.5].map(d => S('s05') + d);
  const K = {
    flyA: () => S('s00') + .45, land: () => S('s00') + 1.85,
    push1: () => S('s01') - .2, slide2: () => W('s01', 'is') + .3, push2: () => S('s02') - .55,
    shout: () => S('s04'), gasp: () => S('s05') + 2.75, hop: () => S('s05') + 3.6,
    out: () => W('s07', 'sami') - .05, imagine: () => W('s07', 'imagine'), crack: () => S('s08') + .9,
    cover: () => S('s08') + .2, uncover: () => S('s08') + 1.85,
    pick: () => W('s11', 'holding') - .3,
    pup: () => S('s17') - .25, knock1: () => S('s17') + 1.25, knock2: () => S('s17') + 1.95, thumb: () => W('s17', 'thumb'),
    toss: () => W('s18', 'toolbox') - .3, lid: () => S('s18') + 2.15,
    flip: () => S('s19') + .1, chalk1: () => S('s19') + .8, chalk2: () => S('s19') + 1.8,
    chart: () => S('s23') + 1.8, pie: () => S('s24') + .2, pops: () => [1.0, 1.5, 2.0, 2.5].map(d => S('s24') + d), empty: () => S('s25') + 3.6,
  };
  const speakerIs = (t, who) => speakerAt(t) === who;

  // ───────── Sammy: where he is and how he holds himself ─────────
  function sammyAt(t) {
    const o = { x: SAM[0], y: SAM[1], s: 1, f: 1, pose: 'stand', mood: 'happy', look: [0, 0], layer: 'front', sx: 1, sy: 1 };
    const land = K.land(), hop = K.hop(), out = K.out();
    // s00: flies in from the left and lands on the cap
    if (t < land) {
      const u = prog(t, K.flyA(), land, Ease.io);
      const [x, y] = bez([-160, 520], [250, 330], SAM, u);
      return Object.assign(o, { x, y, pose: 'fly', mood: 'excited', look: [1, .2], layer: u <= 0 ? 'none' : 'front' });
    }
    // s05: gasps, then hops into the birdhouse; s06: lives there; s07: pops back out at his name
    if (t >= hop - .32 && t < out + .62) {
      if (t < hop) { const a = prog(t, hop - .32, hop, Ease.io); return Object.assign(o, { mood: 'excited', gasp: true, look: [1, .1], sx: 1 + .12 * a, sy: 1 - .14 * a }); }
      if (t < hop + .42) {
        const u = prog(t, hop, hop + .42, Ease.io), [x, y] = bez(SAM, [870, 520], INHOUSE, u);
        return Object.assign(o, { x, y, s: lerp(1, .55, prog(u, .55, 1, Ease.io)), pose: 'fly', mood: 'joy', look: [1, .3], layer: u > .9 ? 'house' : 'front', sx: 1 - .1 * Math.sin(u * Math.PI), sy: 1 + .12 * Math.sin(u * Math.PI) });
      }
      if (t < out) return Object.assign(o, { x: INHOUSE[0], y: INHOUSE[1], s: .55, mood: 'happy', lid: .35, look: [.1, .1], layer: 'house' });
      const u = prog(t, out, out + .62, Ease.io), [x, y] = bez(INHOUSE, [860, 520], SAM, u);
      return Object.assign(o, { x, y, s: lerp(.55, 1, prog(u, 0, .35, Ease.out)), pose: 'fly', f: -1, mood: 'excited', look: [1, 0], layer: 'front' });
    }
    const [lx, ly] = landSq(t, land), [jx, jy] = landSq(t, K.shout() + .42, .12), [ox, oy] = landSq(t, out + .62, .1);
    o.sx = lx * jx * ox; o.sy = ly * jy * oy;
    o.y += hopY(t, K.shout(), .42, 46) + hopY(t, S('s13'), .36, 24) + hopY(t, S('s21'), .36, 22);
    // facing: toward Grandpa when he speaks (and for the whisper), otherwise out toward the bench and us
    const gTalk = speakerIs(t, 'GRANDPA') && !(t >= S('s16') && t < En('s16') + .3) && !(t >= S('s20') && t < En('s20'));
    if ((t >= K.push2() + .45 && t < K.shout() - .04) || gTalk || (t >= S('s07') && t < En('s08'))) o.f = -1;
    // mood and pose by beat
    const b = (id) => t >= S(id) && t < (B(id).end + .3);
    if (t < S('s02')) o.mood = 'excited';
    if (t >= S('s02') - .1 && t < S('s03')) Object.assign(o, { mood: 'worried', tilt: 9, headDy: 4 });
    if (b('s03')) Object.assign(o, { mood: 'wonder', headDy: nod(t, En('s03') - .1) });
    if (t >= S('s04') && t < S('s05')) o.mood = 'excited';
    if (t >= S('s05') && t < hop) Object.assign(o, { mood: t > K.gasp() ? 'excited' : 'wonder', gasp: t > K.gasp(), look: [.9, .15] });
    if (t >= out && t < S('s08')) o.mood = t > K.imagine() ? 'wonder' : 'happy';
    if (t >= S('s08') && t < S('s09')) {
      const cv = show(t, K.cover(), K.uncover(), .22);
      if (cv > .02) Object.assign(o, { pose: 'raise', coin: false, lift: lerp(.35, .8, cv), mood: 'worried', lid: .9 * cv });
      else Object.assign(o, { mood: t > K.uncover() ? 'wonder' : 'worried', gasp: t > K.uncover() });
    }
    if (t >= S('s09') && t < S('s10')) Object.assign(o, { mood: 'excited', look: [0, 0], headDy: 3 });
    if (b('s10')) Object.assign(o, { mood: 'think', look: [0, 0], tilt: 7 });
    if (t >= S('s11') && t < S('s12')) Object.assign(o, { mood: t > W('s11', 'but') ? 'determined' : 'happy', look: t > W('s11', 'person') - .2 ? [1, -.2] : [0, 0] });
    if (b('s12')) o.mood = 'wonder';
    if (t >= S('s13') && t < S('s15')) o.mood = t < En('s13') + .3 ? 'excited' : 'happy';
    if (t >= S('s15') && t < S('s16')) Object.assign(o, { pose: 'think', mood: t > W('s15', 'boss') - .1 ? 'worried' : 'think', look: [.3, -.6] });
    if (t >= S('s16') && t < S('s19')) Object.assign(o, { mood: t > K.thumb() - .05 && t < K.thumb() + .7 ? 'worried' : t > S('s17') ? 'joy' : 'wonder', gasp: t > K.thumb() - .05 && t < K.thumb() + .7, look: [1, -.1] });
    if (t >= S('s19') && t < S('s21')) Object.assign(o, { mood: 'wonder', look: [.9, -.7] });
    if (t >= S('s21') && t < S('s23')) o.mood = t < En('s21') ? 'excited' : 'happy';
    if (t >= S('s23') && t < S('s24')) Object.assign(o, { pose: 'hold', coin: false, lift: 1, mood: 'excited', look: [1, -.2] });
    if (t >= S('s24') && t < S('s25')) Object.assign(o, { mood: 'wonder', look: [.9, -.6] });
    if (t >= S('s25') && t < S('s26')) {
      Object.assign(o, { mood: 'worried', look: [.9, -.5] });
      if (t > W('s25', 'he') - .15) Object.assign(o, { mood: 'determined', pose: 'raise', coin: false, lift: prog(t, W('s25', 'he') - .15, W('s25', 'he') + .2, Ease.out) * .95, look: [0, 0] });
    }
    if (t >= S('s26')) Object.assign(o, { mood: t > W('s26', 'count') - .2 ? 'excited' : 'wonder' });
    // the goggles: pushed up with a raised wing (after landing, and again before the whisper)
    [K.push1(), K.push2()].forEach(a => { const k = show(t, a, a + .62, .16); if (k > .02) Object.assign(o, { pose: 'raise', coin: false, lift: lerp(.55, .97, k) }); });
    return o;
  }
  const gogSlide = t => kf(t, [[K.land() + .05, 0], [K.land() + .45, 1, Ease.in], [K.push1() + .14, 1], [K.push1() + .46, 0], [K.slide2(), 0], [K.slide2() + .36, 1, Ease.in], [K.push2() + .12, 1], [K.push2() + .44, 0]]);
  const gogAskew = t => { const a = t - (K.shout() + .08); return a < 0 ? 0 : 15 + 9 * Math.exp(-a * 4) * Math.cos(a * 18); };
  function sammyDraw(t, o) {
    const pl = { x: o.x, y: o.y, s: o.s, f: o.f, pose: o.pose, tilt: o.tilt, headDy: o.headDy };
    const svg = A('sammy', t, o) + PROP.sammyGoggles(Object.assign({ t, slide: gogSlide(t), askew: gogAskew(t) }, pl));
    return sq(svg, o.x, o.y, o.sx, o.sy);
  }

  // ───────── the hammer: in Barnaby's paw, building, lying on the bench, the bossy puppet, into the toolbox ─────────
  function hammerAt(t) {
    const H = HITS(), RS = -55, WU = 50, P0 = { x: PAW[0], y: PAW[1], r: RS };
    const inPaw = r => ({ x: PAW[0], y: PAW[1], r });
    const set0 = S('s05') + 3.1, pick = K.pick(), pup = K.pup();
    if (t < H[0] - .5) return inPaw(RS + 40 * show(t, K.shout() + .05, K.shout() + 1.2, .22));
    if (t < set0) return inPaw(kf(t, [[H[0] - .5, RS], [H[0] - .15, WU], [H[0], -115, Ease.in], [H[0] + .12, -101], [H[1] - .15, WU], [H[1], -95, Ease.in], [H[1] + .12, -81], [H[2] - .15, WU], [H[2], -70, Ease.in], [H[2] + .12, -56], [H[3] - .15, WU], [H[3], -80, Ease.in], [H[3] + .12, -66], [H[3] + .55, RS]]));
    if (t < set0 + .4) { const u = prog(t, set0, set0 + .4, Ease.io); return { x: lerp(P0.x, LIE[0], u), y: lerp(P0.y, LIE[1], u) - Math.sin(u * Math.PI) * 30, r: lerp(RS, LIE[2], u) }; }
    if (t < pick) return { x: LIE[0], y: LIE[1], r: LIE[2] };
    if (t < pick + .45) { const u = prog(t, pick, pick + .45, Ease.io); return { x: lerp(LIE[0], P0.x, u), y: lerp(LIE[1], P0.y, u) - Math.sin(u * Math.PI) * 24, r: lerp(LIE[2], RS, u) }; }
    if (t < pup) return inPaw(RS + 30 * prog(t, W('s16', 'hammer') - .2, W('s16', 'hammer') + .4, Ease.io) - 30 * prog(t, S('s17') - .8, S('s17') - .3, Ease.io));
    // the puppet: stands on its handle on the bench, hops, slams, knocks the birdhouse, lunges at Barnaby's thumb
    const k1 = K.knock1(), k2 = K.knock2(), th = K.thumb(), toss = K.toss();
    if (t < toss) {
      if (t < pup + .3) { const u = prog(t, pup, pup + .3, Ease.io); return { x: lerp(PAW[0], 1205, u), y: lerp(PAW[1], 770, u), r: lerp(RS, 0, u) }; }
      const hops = [[S('s17'), S('s17') + .36], [S('s17') + .42, S('s17') + .78], [k1 - .38, k1], [k2 - .55, k2 - .17]];
      let hop = 0, lift = 0;
      hops.forEach(([a, b], i) => { if (t > a && t < b) { hop = (t - a) / (b - a); if (i === 2) lift = Math.sin(hop * Math.PI) * 50; } });
      const x = t < k2 - .55 ? 1205 : lerp(1205, 1150, prog(t, k2 - .55, k2 - .17, Ease.io)) + 24 * show(t, th - .2, th + .35, .12);
      const r = kf(t, [[k2 - .17, 0], [k2, -38, Ease.in], [k2 + .2, 0], [th - .2, 0], [th, 50, Ease.in], [th + .35, 20], [toss, 0]]);
      return { x, y: 770 - lift, r, hop };
    }
    if (t < toss + .7) { const u = prog(t, toss, toss + .7, Ease.io), [x, y] = bez([1150 + 0, 770], [1300, 480], [1390, 700], u); return { x, y, r: lerp(0, 125, u), box: u > .6 }; }
    if (t < K.lid() - .3) return { x: 1390, y: lerp(700, 730, prog(t, toss + .7, K.lid() - .35, Ease.io)), r: 125, box: true };
    return null;
  }
  // the imagined hammer (s07–s08): a ghostly, dotted hammer that swings at the pane in Sammy's imagination
  function ghostHammer(t) {
    const a = K.imagine() - .1, b = K.crack() + .8;
    const op = show(t, a, b, .5); if (op <= 0) return '';
    const sw = W('s07', 'swinging'), cr = K.crack();
    const r = kf(t, [[sw - .3, 20], [sw + .5, 55], [W('s07', 'window') + .2, 40], [cr - .45, 70], [cr, -40, Ease.in], [cr + .25, -30]]);
    const x = 900 + Math.sin(t * 1.3) * 6, y = 724 + Math.sin(t * 1.9) * 5;
    let g = `<circle cx="${f1(x - 40)}" cy="${f1(y - 70)}" r="120" fill="url(#stGlow)" opacity="${f2(.5 * op)}"/>`;
    g += `<g opacity="${f2(.5 * op)}">${PROP.hammer(x, y, HS, { rot: r })}</g>`;
    return g;
  }
  const buildAt = t => { const H = HITS(); return kf(t, [[H[0] - .22, 0], [H[0], 2 / 6, Ease.out], [H[1] - .2, 2 / 6], [H[1], 3 / 6, Ease.out], [H[2] - .2, 3 / 6], [H[2], 5 / 6, Ease.out], [H[3] - .2, 5 / 6], [H[3], 1, Ease.out]]); };
  const boardsN = t => 4 - HITS().filter(h => t > h - .1).length;
  const lidAt = t => { const a = K.toss(); return kf(t, [[a - .25, 0], [a, 1, Ease.out], [K.lid() - .24, 1], [K.lid(), 0, Ease.in], [K.lid() + .1, .12, Ease.out], [K.lid() + .22, 0, Ease.in]]); };

  // ───────── the chalkboard ─────────
  function chalk(x, y, s, size, reveal, o = {}) {
    if (reveal <= 0) return '';
    const fam = o.font || 'Patrick Hand', wt = 400;
    const sz = o.max ? fitSize(s, o.max, size, fam, wt) : size;
    const w = textW(s, sz, fam, wt) + 16, anchor = o.anchor || 'middle';
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const t0 = `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="${wt}" font-size="${f1(sz)}" fill="${o.col || CK}" opacity=".94"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
    if (reveal >= 1) return t0;
    const id = uid('c3k');
    return `<clipPath id="${id}"><rect x="${f1(x0 - 8)}" y="${f1(y - sz * 1.1)}" width="${f1((w + 16) * clamp(reveal))}" height="${f1(sz * 1.6)}"/></clipPath><g clip-path="url(#${id})">${t0}</g>`;
  }
  const chalkLine = (d, reveal = 1, w = 5, col = CK) => reveal <= 0 ? '' : `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity=".9" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(reveal)))}"/>`;
  // marquee bulbs around the frame light up one after another (bulbs sfx), then glow softly until the flip
  function marquee(t) {
    const on = t - (S('s00') + 1.0), w = LB.bw, h = LB.bh, n = 26; let s = '';
    if (t > K.flip() + .25) return '';
    for (let i = 0; i < n; i++) {
      const d = i / n * 2 * (w + h); let x, y;
      if (d < w) { x = -w / 2 + d; y = -h / 2 + 9; } else if (d < w + h) { x = w / 2 - 9; y = -h / 2 + (d - w); } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); y = h / 2 - 9; } else { x = -w / 2 + 9; y = h / 2 - (d - 2 * w - h); }
      const k = clamp((on - i * .03) / .15);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${k > .5 ? PAL.honeyLit : PAL.woodDk}"/>` + (k > .5 ? `<circle cx="${f1(x - 2.2)}" cy="${f1(y - 2.2)}" r="2.6" fill="${PAL.milk}"/>` : '');
      if (k > 0) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="url(#stGlow)" opacity="${f2(k * (.55 + .12 * Math.sin(t * 1.3 + i)))}"/>`;
    }
    return s;
  }
  const chalkHammer = r => `<g transform="translate(250 24) rotate(-24) scale(.9)">${chalkLine('M0 64V-34', r, 7)}${chalkLine('M-36 -54H26L36 -46V-32H-36Z', r, 6, CK_GOLD)}</g>`;
  const boxD = (x, y, w, h) => rr(x, y, w, h, 18);
  function boardInner(t, phase) {
    let s = '';
    if (phase === 0) {
      s += chalk(0, -140, 'THE SEED LAB', 50, 1, { col: CK_GOLD, ls: 3, max: 600 }) + chalkLine('M-200 -122H200', 1, 4, CK_GOLD);
      s += chalk(0, -78, 'Host: Sammy Sparrow', 38, prog(t, W('s01', 'sammy') - .1, W('s01', 'sammy') + .7, Ease.lin), { max: 620 });
      s += chalk(0, -24, "Today's experiment:", 44, prog(t, W('s01', 'today') - .1, W('s01', 'today') + .8, Ease.lin), { max: 620 });
      const q = prog(t, W('s01', 'is') + .1, W('s01', 'is') + .4, Ease.lin) * (1 - prog(t, K.shout() + .02, K.shout() + .14, Ease.lin));
      if (q > 0) s += `<g opacity="${f2(q)}" transform="translate(0 40) rotate(${f2(Math.sin(t * 2) * 4)})">${chalk(0, 30, '?', 96, 1, { col: CK_GOLD })}</g>`;
      const hm = prog(t, K.shout() + .08, K.shout() + .45, Ease.lin);
      s += chalk(-60, 70, 'HAMMER!', 92, hm, { col: CK_GOLD });
      if (hm >= 1) s += chalkHammer(prog(t, K.shout() + .45, K.shout() + .95, Ease.lin));
      return s;
    }
    s += PROP.chalkDiagram('servant', 0, -100, .85, { p: prog(t, K.chalk1(), K.chalk1() + .9, Ease.lin) });
    // (the ground line under the tired bean is lifted off the MASTER label)
    s += PROP.chalkDiagram('master', 0, 92, .85, { p: prog(t, K.chalk2(), K.chalk2() + .9, Ease.lin) }).replace('M40 74H120', 'M40 56H120');
    // the row Grandpa is talking about gets a chalk box; a circle round the hearts at "God ... people";
    // two sweat drops on the tired bean at "working for it"
    const sv = show(t, W('s20', 'servant') - .1, W('s20', 'when', 1) - .1, .25);
    if (sv > 0) s += `<g opacity="${f2(sv)}">${chalkLine(boxD(-300, -184, 600, 178), prog(t, W('s20', 'servant') - .1, W('s20', 'servant') + .5, Ease.lin), 4, CK_GOLD)}</g>`;
    const gp = prog(t, W('s20', 'god') - .1, W('s20', 'people') + .3, Ease.lin) * (1 - prog(t, W('s20', 'when', 1) - .3, W('s20', 'when', 1), Ease.lin));
    if (gp > 0) s += chalkLine('M160 -146C222 -146 238 -112 224 -82C208 -50 140 -52 122 -80C104 -110 122 -146 164 -146', gp, 4, CK_GOLD);
    const ms = prog(t, W('s20', 'master') - .1, W('s20', 'master') + .5, Ease.lin);
    if (ms > 0) s += chalkLine(boxD(-300, 4, 600, 182), ms, 4, CK_GOLD);
    const sw = prog(t, W('s20', 'working') - .1, W('s20', 'working') + .4, Ease.lin);
    if (sw > 0) [[108, 88], [34, 86]].forEach(([x, y], i) => s += `<g opacity="${f2(clamp(sw * 2 - i * .5))}" transform="translate(${x} ${f1(y + Math.sin(t * 3 + i) * 2)})">${chalkLine('M0 -10Q6 0 0 6Q-6 0 0 -10Z', 1, 3, '#bfe6ff')}</g>`);
    return s;
  }
  function theBoard(t) {
    const fl = clamp((t - K.flip()) / .5), flipping = fl > 0 && fl < 1;
    const phase = fl < .5 ? 0 : 1;
    const slateWash = `<rect x="${-LB.bw / 2 + 18}" y="${-LB.bh / 2 + 18}" width="${LB.bw - 36}" height="${LB.bh - 36}" rx="4" fill="${PAL.milk}" opacity=".12"/>`;
    let s = chalkboard(LB.board[0], LB.board[1], LB.bw, LB.bh, slateWash + boardInner(t, phase), flipping ? fl : 0);
    s += `<g transform="translate(${LB.board[0]} ${LB.board[1]}) scale(1 ${f2(Math.max(.03, Math.abs(Math.cos(fl * Math.PI))))})">${marquee(t)}</g>`;
    return s;
  }
  // Hazel's chart: a cream paper sheet that unrolls down over the board (flip sfx), then BENNY'S TUESDAY
  function pieP(t) { return K.pops().reduce((a, pt) => a + prog(t, pt - .32, pt, Ease.out) / 4, 0); }
  function chartSheet(t) {
    const t0 = K.chart(); if (t < t0 - .06) return '';
    const u = prog(t, t0 - .06, t0 + .42, Ease.out), X = LB.board[0], Y0 = 112, Wd = 860, H = 520 * u;
    let s = `<rect x="${X - Wd / 2 + 9}" y="${Y0 + 10}" width="${Wd}" height="${f1(H)}" fill="${C.shadow}" opacity=".22"/>`;
    s += `<rect x="${X - Wd / 2}" y="${Y0}" width="${Wd}" height="${f1(H)}" fill="${PAL.milk}"/><rect x="${X - Wd / 2}" y="${Y0}" width="${Wd}" height="${f1(Math.min(H, 16))}" fill="${PAL.paper2}"/>`;
    if (u > .95) {
      const op = prog(t, K.pie() - .1, K.pie() + .35, Ease.lin);
      let hl;
      if (t > W('s25', 'counting') - .15 && t < W('s25', 'four') - .1) hl = 0;
      if (t > W('s25', 'worrying') - .15 && t < W('s25', 'zero') - .1) hl = 1;
      if (op > 0) s += `<g opacity="${f2(op)}">${PROP.pieChart(X, 345, .46, { p: pieP(t), labels: 1, hl })}</g>`;
      // the two empty labels get a red marker ring at "zero hours with friends"
      [0, 1].forEach(i => {
        const k = prog(t, K.empty() + i * .3, K.empty() + i * .3 + .45, Ease.lin); if (k <= 0) return;
        const cx = X + (i ? 140 : -140) * .46, cy = 345 + 340 * .46;
        s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="78" ry="30" fill="none" stroke="${PAL.vermDk}" stroke-width="5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - k))}" transform="rotate(-4 ${f1(cx)} ${f1(cy)})"/>`;
      });
    }
    // the rolled lower edge and two clips at the top
    s += `<rect x="${X - Wd / 2 - 10}" y="${f1(Y0 + H - 12)}" width="${Wd + 20}" height="24" rx="12" fill="${PAL.paper2}"/><rect x="${X - Wd / 2 - 10}" y="${f1(Y0 + H)}" width="${Wd + 20}" height="12" rx="6" fill="${dk(PAL.paper2, .12)}"/>`;
    [-300, 300].forEach(dx => s += `<rect x="${X + dx - 22}" y="${Y0 - 14}" width="44" height="30" rx="6" fill="${PAL.slate}"/><rect x="${X + dx - 22}" y="${Y0 - 14}" width="44" height="8" rx="4" fill="${PAL.slateLit}"/>`);
    return s;
  }

  // ───────── the cast ─────────
  function grandpaAt(t, lm) {
    const o = { x: LB.gx, y: LB.gy, s: LB.gs, pose: 'idle', look: lm.grandpa, smile: .6 };
    if (t >= S('s02') && t < En('s03') + .3) Object.assign(o, { look: [.8, .1], headDy: 8 + nod(t, En('s02') + .1), smile: .8 });
    if (t >= S('s19') && t < S('s21')) o.look = [1, -.45];
    if (t >= S('s24') && t < W('s25', 'he')) o.look = [1, -.5];
    if (t > W('s26', 'count') - .2) Object.assign(o, { look: [.3, -.35], browLift: .6, smile: 1 });
    o.headDy = (o.headDy || 0) + nod(t, W('s11', 'decided') + .1) + nod(t, S('s13') + .3);
    return o;
  }
  function barnabyAt(t, lm) {
    const o = { x: LB.bx, y: LB.by, s: 1, f: -1, pose: 'idle', mood: 'happy', look: lm.barnaby };
    const H = HITS();
    if (t >= H[0] - .6 && t < H[3] + .6) Object.assign(o, { mood: 'determined', look: [.7, .45] });
    if (t >= S('s16') && t < S('s17') - .3) Object.assign(o, { look: t > W('s16', 'hammer') - .2 ? [.4, -.5] : lm.barnaby, mood: t > W('s16', 'orders') ? 'surprised' : 'happy' });
    if (t >= S('s17') - .3 && t < S('s18')) Object.assign(o, { mood: 'determined', look: [.5, .5] });
    if (t >= K.thumb() - .05 && t < K.thumb() + .9) Object.assign(o, { pose: 'shrug', mood: 'surprised', look: [.2, .6] });
    if (t >= S('s18') && t < S('s19')) Object.assign(o, { mood: t > K.lid() + .2 ? 'happy' : 'determined', look: t < K.lid() + .3 ? [-.8, .4] : lm.barnaby, lid: t > W('s18', "that's") - .1 && t < En('s18') ? .8 : 0 });
    if (t >= S('s19') && t < S('s23')) o.look = [-.6, -.7];
    if (t >= S('s24') && t < S('s26')) o.look = [-.3, -.6];
    return o;
  }
  function hazelAt(t, lm) {
    const o = { x: LB.hx, y: LB.hy, s: 1, f: -1, pose: 'clip', mood: 'happy', look: lm.hazel };
    if (t >= S('s19') && t < S('s23')) o.look = [.8, -.6];
    if (t >= K.chart() - .5 && t < K.chart() + .6) Object.assign(o, { pose: 'point', mood: 'determined', look: [.6, -.7] });
    if (t >= K.chart() + .6 && t < S('s25')) Object.assign(o, { mood: 'smug', look: [.7, -.5] });
    if (t >= S('s25') && t < S('s26')) Object.assign(o, { mood: 'worried', look: [.7, -.4] });
    return o;
  }
  // the whole lab: board, cast, bench, props; o.front is drawn over everything in the world layer
  // a thin cream wash over the back wall keeps the warm lab from out-shouting the rest of the episode (colourfulness QA)
  const WASH = `<rect x="-400" y="-300" width="2800" height="1700" fill="${PAL.milk}" opacity=".09"/>`;
  function lab(t, c, o = {}) {
    const sm = sammyAt(t), hm = hammerAt(t);
    const lm = lookMap(t, HEADS, { grandpa: 1, sammy: sm.f, barnaby: -1, hazel: -1 });
    let back = theBoard(t) + chartSheet(t);
    back += A('hazel', t, hazelAt(t, lm)) + A('barnaby', t, barnabyAt(t, lm)) + A('grandpa', t, grandpaAt(t, lm));
    let f = PROP.acornCap(LB.cap[0], LB.cap[1], 1);
    const sh = show(t, K.imagine() - .1, K.crack() + .9, .4);
    f += PROP.glassPane(LB.pane[0], LB.pane[1], .8, { t, shimmer: sh, crack: prog(t, K.crack() - .05, K.crack() + .9, Ease.lin) });
    const n = boardsN(t); if (n > 0) f += PROP.boards(LB.boards[0], LB.boards[1], .45, { n });
    const bd = buildAt(t);
    f += PROP.birdhouse(LB.house[0], LB.house[1], LB.hs, { build: bd, part: 'back' });
    if (sm.layer === 'house') f += sammyDraw(t, sm);
    f += PROP.birdhouse(LB.house[0], LB.house[1], LB.hs, { build: bd, part: 'front' });
    if (hm && hm.box) { const id = uid('c3bx'); f += `<clipPath id="${id}"><rect x="1250" y="0" width="340" height="770"/></clipPath><g clip-path="url(#${id})">${PROP.hammer(hm.x, hm.y, HS, { rot: hm.r })}</g>`; }
    f += PROP.toolbox(LB.tbox[0], LB.tbox[1], LB.ts, { lid: lidAt(t) });
    if (sm.layer === 'front') f += sammyDraw(t, sm);
    if (hm && !hm.box) f += PROP.hammer(hm.x, hm.y, HS, { rot: hm.r, hop: hm.hop });
    f += ghostHammer(t) + labFx(t) + (o.front || '');
    return world(c, [[.85, P('lab_back') + WASH], [1, back + P('lab_bench') + f]]);
  }
  // little world effects: hammer strikes, the slam, the knocks, the lid, Sammy's landings
  // a small puff of sawdust: a few pale discs fanning up and out, fading in 0.6 s
  function puff(t, t0, x, y, n = 5, seed = 1, sc = 1) {
    const a = t - t0; if (a < 0 || a > .6) return '';
    const u = a / .6; let s = '';
    for (let i = 0; i < n; i++) { const ang = Math.PI * (1.08 + .84 * i / Math.max(1, n - 1)) + (hash(seed * 7 + i) - .5) * .3, d = (8 + 24 * Ease.out(u)) * sc; s += `<circle cx="${f1(x + Math.cos(ang) * d * 1.4)}" cy="${f1(y + Math.sin(ang) * d * .7)}" r="${f1((3 + 5 * u) * sc)}" fill="${PAL.paper2}" opacity="${f2(.75 * (1 - u))}"/>`; }
    return s;
  }
  const spark = (t, t0, x, y, sz = 12) => { const a = t - t0; return a > 0 && a < .3 ? FX.star(x, y, sz * (1 - a / .3), 1 - a / .3, PAL.milk) : ''; };
  function labFx(t) {
    let s = '';
    const H = HITS(), pts = [[1082, 752], [1074, 716], [1080, 676], [1076, 692]];
    H.forEach((h, i) => s += spark(t, h, pts[i][0], pts[i][1], 13) + puff(t, h, pts[i][0], pts[i][1] + 6, 5, 3 + i));
    s += puff(t, K.knock1(), 1205, 772, 6, 11, 1.2) + spark(t, K.knock2(), 1098, 690) + spark(t, K.thumb(), 1232, 700);
    s += puff(t, K.lid(), LB.tbox[0], LB.tbox[1] - 56, 6, 13, 1.3);
    return s;
  }

  // ───────── lab shots ─────────
  trans(S('s00'), 'leaf', 1.2, { seed: 3 });
  // s00–s01: the lab wakes up; Sammy flies in, lands on his acorn cap, the goggles slide down, "Welcome to the Seed Lab!"
  cut(S('s00'), t => lab(t, camKF(t, [[S('s00'), [960, 480, 1.0]], [S('s01'), [955, 484, 1.02]], [W('s01', 'today') - .2, [930, 500, 1.07]]], Ease.sine))
    + FX.segCard('The Seed Lab', 'Hammer Time', prog(t, S('s00') - .1, En('s00') + .2, Ease.lin)));
  // "Today's experiment is..." (the board writes it; the goggles slide down again)
  cut(W('s01', 'today') - .2, t => lab(t, camKF(t, [[W('s01', 'today') - .2, [1120, 480, 1.12]], [S('s02'), [1110, 486, 1.15]]], Ease.sine)));
  // s02–s03: the whisper ("Grandpa, what's today's experiment?" "Hammer.")
  cut(S('s02') - .25, t => lab(t, camKF(t, [[S('s02') - .25, [585, 610, 1.5]], [En('s03'), [575, 612, 1.6]]], Ease.sine)));
  // s04–s05: "HAMMER!" and Barnaby's quick build
  cut(S('s04') - .08, t => lab(t, camKF(t, [[S('s04'), [980, 560, 1.08]], [S('s05') + .6, [990, 580, 1.12]], [K.hop() - .3, [990, 590, 1.22]]])));
  // s06: "I live here now." (one eye in the round door)
  cut(S('s06') - .12, t => lab(t, camKF(t, [[S('s06') - .12, [1062, 700, 2.3]], [En('s06') + .3, [1062, 702, 2.42]]], Ease.sine)));
  // s07: "Same hammer, Sammy. Now imagine somebody swinging it at that window."
  cut(S('s07') - .15, t => lab(t, camKF(t, [[S('s07') - .15, [600, 660, 1.5]], [W('s07', 'imagine'), [610, 664, 1.52]], [En('s07'), [660, 690, 1.65]]], Ease.sine)));
  // s08: the glass shimmers; Sammy covers his eyes; an imagined crack; nothing breaks
  cut(S('s08'), t => lab(t, camKF(t, [[S('s08'), [730, 680, 1.95]], [En('s08'), [728, 682, 2.0]]], Ease.sine)));
  // s09–s10: "Is the hammer good... or bad?" and the pause to think
  cut(S('s09'), t => {
    const c = camKF(t, [[S('s09'), [1120, 566, 1.32]], [S('s10'), [1130, 562, 1.35]]], Ease.sine);
    let ui = '';
    // a soft sparkle on the birdhouse at "good", the pane shimmers at "bad"
    const g = t - W('s09', 'good'); if (g > 0 && g < 1.4) ui += FX.sparkles(t, 960 + (1050 - c[0]) * c[2], 540 + (640 - c[1]) * c[2], 90, 5, 4, PAL.honeyLit);
    const bp = B('s10');
    ui += FX.think(560, 270, bp.prompt || 'Is the hammer good... or bad?', prog(t, S('s10'), S('s10') + .5, Ease.lin) * (1 - prog(t, En('s10') - .25, En('s10'), Ease.lin)), clamp((t - S('s10')) / (En('s10') - S('s10'))), { tail: 'left' });
    const bad = show(t, W('s09', 'bad') - .1, En('s09') + .6, .3);
    return lab(t, c, { front: bad > 0 ? `<g opacity="${f2(bad)}">${PROP.glassPane(LB.pane[0], LB.pane[1], .8, { t, shimmer: 1 })}</g>` : '' }) + ui;
  });
  // s11: "Lots of people think tools are either good or bad." (the idea is crossed out at "But")
  cut(S('s11'), t => {
    const c = camKF(t, [[S('s11'), [1000, 520, 1.04]], [W('s11', 'but'), [1000, 524, 1.06]]], Ease.sine);
    const p = prog(t, W('s11', 'think') - .2, W('s11', 'think') + .25, Ease.lin), x = prog(t, W('s11', 'but') - .1, W('s11', 'but') + .35, Ease.lin);
    let ui = '';
    if (p > 0) {
      let inner = T(0, -28, 'LOTS OF PEOPLE THINK:', 30, { fill: C.teal, ls: 2 }) + T(0, 36, 'Tools are either good or bad.', 46, { max: 700 });
      if (x > 0) inner += `<path d="M-350 22 L${f1(-350 + 700 * x)} ${f1(22 - 18 * x)}" stroke="${PAL.vermDk}" stroke-width="9" stroke-linecap="round"/>`;
      ui += FX.parch(560, 222, 800, 170, inner, p, { rot: -1, _raw: true, _frame: { col: PAL.sageDk } });
    }
    return lab(t, c) + ui;
  });
  // "...the hammer didn't decide anything! The person holding it decided!" (the hammer just lies there; Barnaby picks it up)
  cut(W('s11', 'but') + .9, t => lab(t, camKF(t, [[W('s11', 'but') + .9, [1232, 726, 2.0]], [En('s11'), [1222, 722, 2.06]]], Ease.sine)));
  // s12: "Money's the same. It's a tool. It can build a home, feed a family, help a neighbor... or it can be used to hurt."
  function useChip(x, y, icon, label, p, o = {}) {
    if (p <= 0) return '';
    const k = popScale(p), col = o.col || PAL.sageDk;
    let g = `<circle cx="5" cy="8" r="64" fill="${C.shadow}" opacity=".2"/><circle r="64" fill="${col}"/><circle r="56" fill="${PAL.milk}"/>`;
    g += `<g transform="scale(.82)">${icon}</g>`;
    g += T(0, 106, label, 30, { fill: o.txt || C.ink, max: 230 });
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${g}</g>`;
  }
  cut(S('s12'), t => {
    const c = camKF(t, [[S('s12'), [540, 630, 1.35]], [W('s12', 'hands') - .3, [536, 634, 1.37]]], Ease.sine);
    const out = 1 - prog(t, W('s12', 'hands') - .35, W('s12', 'hands') - .05, Ease.lin);
    let ui = '';
    const cp = prog(t, W('s12', 'tool') - .2, W('s12', 'tool') + .25, Ease.lin) * out;
    if (cp > 0) ui += kidCard(700, 190, "It's a tool.", cp, { icon: `<g transform="scale(.8)">${coin(0, 0, 38)}</g>`, size: 40 });
    const items = [['build', ICON.house(1), 'build a home'], ['feed', ICON.seedcake(1), 'feed a family'], ['help', ICON.give(1), 'help a neighbor']];
    items.forEach(([w, ic, l], i) => ui += useChip(1020 + i * 250, 300, ic, l, prog(t, W('s12', w) - .15, W('s12', w) + .3, Ease.lin) * out));
    ui += useChip(1770, 300, ICON.fist(1), 'hurt', prog(t, W('s12', 'hurt') - .15, W('s12', 'hurt') + .3, Ease.lin) * out, { col: PAL.vermDk, txt: PAL.vermDk });
    const hp = prog(t, W('s12', 'hands') - .1, W('s12', 'hands') + .35, Ease.lin);
    if (hp > 0) ui += kidCard(1160, 250, 'The hands and the heart decide.', hp, { icon: `<g transform="scale(.82)">${ICON.openHands(1)}</g>`, size: 44 });
    return lab(t, c) + ui;
  });
  // s13–s14: TOOL
  cut(S('s13') - .1, t => lab(t, camKF(t, [[S('s13') - .1, [580, 620, 1.45]], [En('s14'), [574, 622, 1.49]]], Ease.sine))
    + FX.vocab(1300, 330, 'TOOL', 'something that helps you do a job', ICON.hammer(1), prog(t, S('s13'), S('s13') + .45, Ease.lin), { wrap: 24 }));
  // s15: "But Benny's dream... can a tool turn into a boss?" (a dream bubble: the hammer, then a crown lands on it)
  cut(S('s15'), t => {
    const c = camKF(t, [[S('s15'), [700, 600, 1.75]], [En('s15'), [706, 596, 1.85]]], Ease.sine);
    const p = prog(t, W('s15', 'dream') - .3, W('s15', 'dream') + .3, Ease.lin), [sx, sy] = [960 + (SAM[0] + 20 - c[0]) * c[2], 540 + (SAM[1] - 110 - c[1]) * c[2]];
    let ui = '';
    if (p > 0) {
      const bx = 1390, by = 330, k = popScale(p);
      ui += [[.3, 22], [.55, 32]].map(([u, r]) => `<circle cx="${f1(lerp(sx + 40, bx - 200, u))}" cy="${f1(lerp(sy - 20, by + 110, u))}" r="${r * clamp(p * 2)}" fill="${PAL.milk}"/>`).join('');
      let inner = `<ellipse cx="6" cy="10" rx="270" ry="170" fill="${C.shadow}" opacity=".18"/><ellipse rx="270" ry="170" fill="${PAL.milk}"/><ellipse rx="252" ry="152" fill="#e9dff0" opacity=".55"/>`;
      const hp = prog(t, W('s15', 'tool') - .2, W('s15', 'tool') + .3, Ease.lin);
      if (hp > 0) inner += `<g transform="translate(0 ${f1(74 + hopY(t, W('s15', 'boss') + .2, .35, 14))}) scale(${f2(popScale(hp))})">${PROP.hammer(0, 0, 1.0, {})}</g>`;
      const cr = prog(t, W('s15', 'boss') - .25, W('s15', 'boss') + .15, Ease.in);
      if (cr > 0) inner += `<g transform="translate(-4 ${f1(lerp(-240, -124 + hopY(t, W('s15', 'boss') + .2, .35, 14), cr))})">${ICON.crown(1.0)}</g>`;
      ui += `<g transform="translate(${bx} ${by}) scale(${f2(k)})">${inner}</g>`;
    }
    return lab(t, c) + ui;
  });
  // s16: "Barnaby, what if your hammer started giving YOU orders?"
  cut(S('s16'), t => lab(t, camKF(t, [[S('s16'), [960, 560, 1.02]], [En('s16'), [1000, 580, 1.1]]], Ease.sine)));
  // s17–s18: the bossy hammer ("Hit everything! The table! The door! Your THUMB!") and into the toolbox it goes
  cut(S('s17') - .3, t => {
    const sh = shake(t, K.knock1(), 5, .3);
    const c0 = camKF(t, [[S('s17') - .3, [1170, 726, 2.0]], [S('s18'), [1190, 726, 2.0]], [K.lid(), [1236, 728, 1.95]]], Ease.sine);
    return lab(t, [c0[0] + sh[0] / c0[2], c0[1] + sh[1] / c0[2], c0[2]]);
  });
  // s19: the board flips to the two arrow diagrams
  cut(S('s19'), t => lab(t, camKF(t, [[S('s19'), [1470, 384, 1.85]], [S('s20'), [1470, 380, 1.9]]], Ease.sine)));
  // s20: "When money is a servant, it works for you, and you use it for God and for people..."
  cut(S('s20'), t => lab(t, camKF(t, [[S('s20'), [1050, 476, 1.2]], [W('s20', 'when', 1), [1070, 470, 1.24]]], Ease.sine)));
  // "...When money becomes a master, you start working for it."
  cut(W('s20', 'when', 1) - .2, t => lab(t, camKF(t, [[W('s20', 'when', 1) - .2, [1470, 440, 1.95]], [En('s20') + .3, [1470, 452, 2.05]]], Ease.sine)));
  // s21–s22: MASTER
  cut(S('s21') - .1, t => lab(t, camKF(t, [[S('s21') - .1, [580, 620, 1.45]], [En('s22'), [574, 622, 1.49]]], Ease.sine))
    + FX.vocab(1300, 330, 'MASTER', 'the boss who gives the orders', crownedCoin(1.2), prog(t, S('s21'), S('s21') + .45, Ease.lin), { wrap: 19 }));
  // s23: "Like Benny's day! Hazel made a chart!" (Hazel pulls the chart down over the board)
  cut(S('s23'), t => lab(t, camKF(t, [[S('s23'), [1150, 520, 1.1]], [En('s23') + .3, [1240, 480, 1.22]]], Ease.sine)));
  // s24–s25: BENNY'S TUESDAY ("Six hours counting! Four hours worrying! Zero hours with friends!")
  cut(S('s24'), t => lab(t, camKF(t, [[S('s24'), [1470, 350, 1.88]], [W('s25', 'he'), [1466, 338, 1.96]]], Ease.sine)));
  // "He's working for the coins!" / s26 "Those coins were supposed to serve Benny. Now let's count the rings."
  cut(W('s25', 'he') - .15, t => lab(t, camKF(t, [[W('s25', 'he') - .15, [520, 610, 1.5]], [W('s26', 'count') - .4, [512, 612, 1.52]], [S('r00') + .5, [500, 606, 1.64]]], Ease.sine)));

  // ═════════════════════════════ THE RING WINDOW: The Young Man Who Walked Away ═════════════════════════════
  // Grandpa touches the oak, the rings ripple, the knothole glows and opens into a window; the Bible scenes are
  // painted, letterboxed and told in symbols (a golden light on the road, running prints, two knee hollows, a money
  // bag); the kids' reactions are cut in; Benny has been listening behind the trunk; the window closes back to the oak.
  const KNOT = [1030, 570];
  const KNOT_COL = PAL.honeyLit, RING_COL = PAL.honeyLit;
  function oakScene(t, c, inner, o = {}) {
    return world(c, [[.4, P('oak_back')], [1, (o.behind || '') + P('oak_tree') + SETS.oakLive(t, { rays: o.rays || 0 }) + P('e3_stump') + SETS.e3.stumpLive(t) + inner]]);
  }
  // Benny: hidden behind the trunk until he steps out (leaves sfx) to the right of the stump
  function bennyAt(t) {
    const a = S('r12') - .55, b = S('r12') + .5, u = prog(t, a, b, Ease.io);
    const walking = t > a && t < b;
    const o = { x: lerp(1060, 1480, u), y: 860 + (walking ? -Math.abs(Math.sin((t - a) * 11)) * 6 : 0), s: .85, f: t < b - .12 ? 1 : -1, pose: 'idle', mood: 'worried', look: [1, -.1], bowtie: 'maple' };
    return o;
  }
  // the family at the trunk; o overrides looks, moods and poses for each reaction
  function ringCast(t, o = {}) {
    let s = '';
    s += A('grandpa', t, { x: 600, y: 930, s: .8, pose: 'touch', reach: prog(t, S('r00') - .2, S('r00') + 1, Ease.io), look: o.gLook || [.6, -.3], lid: o.gLid !== undefined ? o.gLid : .3, headDy: o.gNod || 0, smile: o.gSmile });
    s += A('hazel', t, { x: 1010, y: 935, s: .95, f: -1, pose: o.hPose || 'clip', look: o.hLook || [.1, -.9], mood: o.hMood || 'wonder', tilt: o.hTilt || 0 });
    s += A('sammy', t, { x: 1270, y: 800, s: .9, f: o.pF || -1, pose: o.pPose || 'stand', look: o.pLook || [.6, -.7], mood: o.pMood || 'wonder', tilt: o.pTilt || 0 });
    if (o.glow > 0) s += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="700" ry="520" fill="url(#stGlow)" opacity="${f2(o.glow * .5)}"/>`;
    return s;
  }
  const bennyLayer = (t, o = {}) => t < S('r12') - .6 ? '' : A('benny', t, Object.assign(bennyAt(t), o.b || {}));
  const knotLight = (g = 1) => g <= 0 ? '' : `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="70" ry="88" fill="${KNOT_COL}" opacity="${f2(g)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="260" ry="300" fill="url(#stGlow)" opacity="${f2(g)}"/>`;
  // the kids at the glowing window, lit by it (a reaction shot inside the letterbox)
  function windowReaction(t, c, o = {}, ui = '') {
    const inner = ringCast(t, { glow: 1, ...o }) + knotLight(1) + (o.extra || '');
    return oakScene(t, c, inner, { rays: 1, behind: bennyLayer(t, o) }) + `<rect width="1920" height="1080" fill="#2a1a08" opacity=".18"/>` + ui + FX.letterbox(1);
  }
  // the painted scenes (plate + Live in one camera)
  function roadAt(t) {
    return {
      light: prog(t, S('r02') + .5, S('r02') + 1.5, Ease.sine),
      love: prog(t, W('r05', 'then', 1) - .4, W('r05', 'loved') + .8, Ease.sine),
      run: prog(t, S('r02') + 1.4, S('r02') + 3.45, Ease.lin), kneel: prog(t, S('r02') + 3.6, S('r02') + 4.3, Ease.lin),
      bag: prog(t, S('r02') + 3.9, S('r02') + 4.5, Ease.lin),
      away: kf(t, [[S('r08') + 2.0, 0], [S('r08') + 3.6, .5], [S('r08') + 4.9, .5], [S('r09') + 1.2, .78], [S('r09') + 3.4, 1]]),
    };
  }
  const road = (t, c, extra = '') => world(c, [[1, P('rw_e3road') + RW.e3RoadLive(t, roadAt(t)) + extra]]);
  const toScr = (c, q) => [960 + (q[0] - c[0]) * c[2], 540 + (q[1] - c[1]) * c[2]];
  // cards placed above the road (the light and the hollows are low in the picture)
  const VY1 = 236, VY3 = 282;
  const M1017 = 'Good Master, what shall I do that I may inherit eternal life?';
  const M1021A = 'Then Jesus beholding him loved him.';
  const M1021B = 'One thing thou lackest: go thy way, sell whatsoever thou hast, and give to the poor, and thou shalt have treasure in heaven: and come, take up the cross, and follow me.';
  const M1022 = 'And he was sad at that saying, and went away grieved: for he had great possessions.';
  const A437 = "Having land, sold it, and brought the money, and laid it at the apostles' feet.";

  // ───────── r00: Grandpa touches the bark; rings ripple; the knothole glows ─────────
  trans(S('r00'), 'fade', 1.0);
  cut(S('r00'), t => {
    const lt = t - S('r00'), glow = prog(lt, 2.0, 3.2, Ease.sine);
    let inner = ringCast(t, { glow, pMood: 'wonder', hMood: 'wonder' });
    [.4, 1.6].forEach(r0 => { for (let k = 0; k < 3; k++) { const a = lt - r0 - k * .35; if (a < 0 || a > 2.4) continue; const R = 30 + a * 260; inner += `<ellipse cx="880" cy="${KNOT[1] + 40}" rx="${f1(R)}" ry="${f1(R * 1.2)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(8 * (1 - a / 2.4))}" opacity="${f2(.8 * (1 - a / 2.4))}"/>`; } });
    if (glow > 0) inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(58 + glow * 6)}" ry="${f1(74 + glow * 6)}" fill="${KNOT_COL}" opacity="${f2(glow)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(160 + glow * 80)}" ry="${f1(190 + glow * 80)}" fill="url(#stGlow)" opacity="${f2(glow * .9)}"/>`;
    const c = camKF(t, [[S('r00'), [930, 640, 1.18]], [En('r00'), [990, 600, 1.38]]], Ease.sine);
    return oakScene(t, c, inner, { rays: .6 }) + FX.segCard('The Ring Window', 'The Young Man Who Walked Away', prog(t, S('r00') + .2, S('r00') + 2.9, Ease.lin));
  });
  // ───────── r01: "Some rings are wide, from good rainy years. Some are thin, from hard ones..." ─────────
  function forelegV2() {
    const SK = '#aaa47c', LIT = '#bfba93', DKC = '#8b8562', NAIL = '#efe4c8', NAILDK = '#d6c6a1', poly = GEO.poly;
    const leg = 'M-120 260 C-130 120 -100 10 -70 -60 L80 -60 C100 10 120 120 120 260Z', paw = 'M-80 -56 C-70 -110 70 -110 84 -56Z';
    let g = fill(leg, SK) + split(leg, poly([[30, -70], [140, -70], [140, 270], [50, 270]]), DKC) + split(leg, poly([[-140, -70], [-80, -70], [-110, 270], [-140, 270]]), LIT);
    g += [[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="${LIT}"/><path d="M${x - 26} ${y} q26 22 52 0 q-26 10 -52 0z" fill="${DKC}" opacity=".7"/>`).join('');
    g += fill(paw, '#a29c74') + split(paw, poly([[-90, -78], [90, -78], [90, -50], [-90, -50]]), DKC);
    g += [-44, 0, 44].map(x => fill(`M${x - 14} -96 L${x} -136 L${x + 14} -96Z`, NAIL) + fill(`M${x} -136 L${x + 14} -96 L${x + 4} -96Z`, NAILDK)).join('');
    return `<g transform="translate(470 900) rotate(-38)">${g}</g>`;
  }
  const rainIcon = `<g transform="scale(.9)"><path d="M-34 0C-50 0 -50 -26 -30 -26C-28 -44 0 -48 8 -32C24 -40 40 -26 32 -10C44 -8 42 8 30 8H-30C-40 8 -42 2 -34 0Z" fill="${PAL.paper2}"/><path d="M-34 0C-50 0 -50 -26 -30 -26C-28 -44 0 -48 8 -32" fill="none" stroke="${PAL.slateLit}" stroke-width="3"/>${[-22, 0, 22].map((x, i) => `<path d="M${x} ${18 + i * 4}q-6 10 0 14q6 -4 0 -14Z" fill="${PAL.tealLit}"/>`).join('')}</g>`;
  const dryIcon = `<g transform="scale(.9)"><circle cx="0" cy="-8" r="20" fill="${PAL.ochre}"/>${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `<path d="M${f1(Math.cos(a) * 26)} ${f1(-8 + Math.sin(a) * 26)}L${f1(Math.cos(a) * 36)} ${f1(-8 + Math.sin(a) * 36)}" stroke="${PAL.ochreDk}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}<path d="M-40 34H40M-20 34l8 -8l6 6l10 -10" stroke="${PAL.woodDk}" stroke-width="3.5" fill="none"/></g>`;
  cut(S('r01'), t => {
    const c = camKF(t, [[S('r01'), [900, 560, 1.0]], [En('r01'), [1040, 520, 1.25]]]);
    let inner = P('bark') + RW.barkLive(t, S('r01') + 6.6, .55 + .3 * prog(t, S('r01'), En('r01'))) + forelegV2();
    // a wide ring and a thin ring light up as he names them
    const wide = show(t, W('r01', 'wide') - .2, W('r01', 'thin') - .3, .3), thin = show(t, W('r01', 'thin') - .2, W('r01', 'count') - .2, .3);
    if (wide > 0) inner += `<ellipse cx="1040" cy="520" rx="330" ry="360" fill="none" stroke="${PAL.honeyLit}" stroke-width="30" opacity="${f2(wide * .5)}"/>`;
    if (thin > 0) inner += `<ellipse cx="1040" cy="520" rx="228" ry="250" fill="none" stroke="${PAL.honeyLit}" stroke-width="7" opacity="${f2(thin * .8)}"/>`;
    const labs = [
      ['Wide rings: good, rainy years', W('r01', 'wide') - .3, W('r01', 'thin') - .4, rainIcon],
      ['Thin rings: hard years', W('r01', 'thin') - .3, W('r01', 'count') - .3, dryIcon],
      ['Nearly 2,000 years ago', W('r01', '2000') - .3, En('r01') + 1, ICON.calendar(.5)],
    ];
    let ui = '';
    labs.forEach(([l, a, b, ic]) => {
      const p = show(t, a, b, .35); if (p <= 0) return;
      const size = fitSize(l, 760, 46, 'Fraunces', 700), w = textW(l, size, 'Fraunces', 700) + 190;
      ui += `<g opacity="${f2(p)}" transform="translate(960 160) scale(${f2(.92 + .08 * p)})">${pill(w, 104, { band: 8 })}<g transform="translate(${f1(-w / 2 + 70)} 0)">${ic}</g>${T(48, 16, l, size, { font: 'Fraunces', weight: 700, fill: C.title })}</g>`;
    });
    return world(c, [[1, inner]]) + ui + FX.vignette(.9);
  });
  // ───────── r02: the knothole becomes a window onto a dusty road in Judea; running prints; he kneels ─────────
  cut(S('r02'), t => {
    const lt = t - S('r02'), p = clamp(lt / 1.9);
    const rc = camKF(t, [[S('r02'), [980, 650, 1.3]], [S('r02') + 1.9, [970, 660, 1.12]], [En('r02'), [955, 700, 1.24]]], Ease.sine);
    if (p >= 1) return road(t, rc) + FX.letterbox(1);
    const k = lerp(1.25, 2.6, Ease.in(p));
    let s = world([1040, 520, k], [[1, P('bark') + RW.barkLive(t, null, .9)]]);
    const rx = lerp(200, 1500, Ease.in(p)) * k / 1.25 * .52, ry = lerp(245, 1500, Ease.in(p)) * k / 1.25 * .52;
    s += `<clipPath id="c3win"><ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath><g clip-path="url(#c3win)">${road(t, rc)}</g>`;
    s += `<ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(26 * (1 - p) + 4)}" opacity=".9"/>`;
    return s + FX.letterbox(prog(lt, 1.0, 2.4, Ease.io));
  });
  // ───────── r03: "A young man came running and knelt before Jesus. He asked, 'Good Master...'" ─────────
  cut(S('r03'), t => {
    const c = camKF(t, [[S('r03'), [945, 760, 1.5]], [En('r03'), [935, 790, 1.62]]], Ease.sine);
    let ex = '';
    const jz = show(t, W('r03', 'jesus') - .2, W('r03', 'jesus') + 1.6, .5);
    if (jz > 0) ex += `<ellipse cx="930" cy="860" rx="300" ry="120" fill="url(#stGlow)" opacity="${f2(jz * .45)}"/>`;
    const kn = t - W('r03', 'knelt'); if (kn > 0 && kn < 1.3) ex += FX.sparkles(t, 918, 846, 60, 4, 6, PAL.milk);
    let ui = placeCard('Judea', 'nearly 2,000 years ago', show(t, S('r03') + .3, W('r03', 'asked') - .2, .35));
    ui += verse(M1017, 'Mark 10:17', prog(t, W('r03', 'good') - .35, W('r03', 'good') + .1, Ease.lin), sung(t, 'r03', 'good', 12), { y: VY1 });
    return road(t, c, ex) + ui + FX.letterbox(1);
  });
  // ───────── r04: Hazel (whispering): "He ran. He really wanted to know." ─────────
  cut(S('r04') - .2, t => windowReaction(t, camKF(t, [[S('r04') - .2, [1000, 770, 1.7]], [En('r04') + .3, [1004, 766, 1.78]]], Ease.sine), { hMood: 'wonder', hLook: [-.1, -.9], hTilt: 6, pLook: [-.6, .3], pMood: 'wonder' }));
  // ───────── r05: "He'd kept God's commandments since he was a boy..." ─────────
  cut(S('r05') - .2, t => {
    const c = camKF(t, [[S('r05') - .2, [970, 700, 1.22]], [W('r05', 'then', 1) - .5, [960, 716, 1.3]]], Ease.sine);
    const ui = kidCard(960, 228, "He kept God's commandments since he was a boy.", show(t, W('r05', 'commandment') - .4, W('r05', 'bible') + .4, .35), { icon: ICON.scroll(.7), size: 40, frame: PAL.woodDk });
    return road(t, c) + ui + FX.letterbox(1);
  });
  // "...Then Jesus beholding him loved him." (the light grows warm and wide; the leaves fall still) + r06 hold
  cut(W('r05', 'then', 1) - .5, t => {
    const c = camKF(t, [[W('r05', 'then', 1) - .5, [930, 800, 1.7]], [En('r06'), [928, 812, 1.92]]], Ease.sine);
    const ui = verse(M1021A, 'Mark 10:21', show(t, W('r05', 'then', 1) - .3, En('r06') - .7, .4), sung(t, 'r05', 'then', 6, 1), { y: VY1 });
    return road(t, c) + ui + FX.letterbox(1);
  });
  // ───────── r07: "One thing thou lackest: go thy way, sell whatsoever thou hast, and give to the poor..." ─────────
  const v1021 = t => verse(M1021B, 'Mark 10:21', show(t, W('r07', 'one') - .35, En('r07') + .35, .3), sung(t, 'r07', 'one', 31), { y: VY3, w: 1620, size: 42 });
  cut(S('r07') - .1, t => {
    const c = camKF(t, [[S('r07') - .1, [960, 790, 1.55]], [W('r07', 'and', 2), [966, 800, 1.66]]], Ease.sine);
    let ex = '';
    const g = t - W('r07', 'whatsoever'); if (g > 0 && g < 2.2) ex += FX.sparkles(t, RW.E3.road.bag[0], RW.E3.road.bag[1] - 40, 70, 5, 8, PAL.milk);
    return road(t, c, ex) + v1021(t) + FX.letterbox(1);
  });
  cut(W('r07', 'and', 2) - .15, t => {
    const c = camKF(t, [[W('r07', 'and', 2) - .15, [980, 720, 1.2]], [En('r07'), [990, 700, 1.15]]], Ease.sine);
    const tr = show(t, W('r07', 'treasure') - .2, W('r07', 'heaven') + 1.2, .45);
    const ex = tr > 0 ? `<ellipse cx="1060" cy="620" rx="520" ry="360" fill="url(#stGlow)" opacity="${f2(tr * .35)}"/>` : '';
    return road(t, c, ex) + v1021(t) + FX.letterbox(1);
  });
  // ───────── r08: he gets up and walks away down the road, dragging his riches; he looks back once ─────────
  cut(S('r08') - .1, t => road(t, camKF(t, [[S('r08') - .1, [1000, 640, 1.08]], [En('r08'), [1020, 600, 1.12]]], Ease.sine)) + FX.letterbox(1));
  // ───────── r09: "And he was sad at that saying, and went away grieved: for he had great possessions." ─────────
  cut(S('r09') - .1, t => road(t, camKF(t, [[S('r09') - .1, [1010, 540, 1.1]], [En('r09') + .3, [1010, 560, 1.12]]], Ease.sine))
    + verse(M1022, 'Mark 10:22', show(t, W('r09', 'and') - .3, En('r09') + .4, .3), sung(t, 'r09', 'and', 16), { y: 252, w: 1500, size: 44 }) + FX.letterbox(1));
  // ───────── r10: Sammy (softly): "He had everything... and he walked away sad?" ─────────
  cut(S('r10') - .25, t => windowReaction(t, camKF(t, [[S('r10') - .25, [1250, 700, 1.75]], [En('r10') + .3, [1256, 704, 1.82]]], Ease.sine), { pMood: 'sad', pLook: [.5, -.5], pTilt: 6, hMood: 'sad', hLook: [-.2, -.6] }));
  // ───────── r11: "Jesus wasn't taking away his joy, Sammy..." ─────────
  cut(S('r11') - .2, t => windowReaction(t, camKF(t, [[S('r11') - .2, [880, 740, 1.3]], [W('r11', 'offering') - .3, [890, 736, 1.34]]], Ease.sine), { gLook: [1, -.15], gLid: .15, pF: -1, pMood: 'sad', pLook: [.7, .2], hMood: 'wonder', hLook: [.5, -.2] }));
  // "...He was offering the greatest treasure of all: Himself." (the light on the road)
  cut(W('r11', 'offering') - .3, t => {
    const c = camKF(t, [[W('r11', 'offering') - .3, [930, 830, 1.75]], [W('r11', 'but') - .25, [930, 846, 1.95]]], Ease.sine);
    const hz = show(t, W('r11', 'himself') - .3, W('r11', 'but') + 1, .5);
    return road(t, c, hz > 0 ? `<ellipse cx="930" cy="850" rx="360" ry="150" fill="url(#stGlow)" opacity="${f2(hz * .5)}"/>` : '') + FX.letterbox(1);
  });
  // "...But the young man's riches had become his master, and he couldn't let go." (the bag, far up the road)
  cut(W('r11', 'but') - .25, t => {
    const c = camKF(t, [[W('r11', 'but') - .25, [1060, 560, 1.5]], [En('r11'), [1080, 530, 1.7]]], Ease.sine);
    const ui = kidCard(960, 236, 'His riches had become his master.', prog(t, W('r11', 'riches') - .2, W('r11', 'riches') + .25, Ease.lin), { icon: crownedCoin(.9), size: 44, frame: PAL.vermDk });
    return road(t, c) + ui + FX.letterbox(1);
  });
  // ───────── r12: Benny steps out from behind the trunk: "Does Jesus want everybody to sell everything?" ─────────
  cut(S('r12') - .6, t => windowReaction(t, camKF(t, [[S('r12') - .6, [1160, 720, 1.18]], [En('r12') + .3, [1180, 716, 1.22]]], Ease.sine),
    { gLook: [1, -.1], pF: t > S('r12') - .3 ? 1 : -1, pLook: [.8, .1], pMood: 'wonder', hLook: t > S('r12') - .3 ? [-.9, -.1] : [.1, -.9], hMood: 'wonder', b: { mood: t > S('r12') ? 'worried' : 'surprised', look: [1, -.15] } }));
  // ───────── r13: "The Bible shows plenty of faithful people who owned things. But Jesus asks each of us..." ─────────
  cut(S('r13') - .2, t => windowReaction(t, camKF(t, [[S('r13') - .2, [1120, 740, 1.2]], [W('r13', 'who', 1), [1110, 746, 1.24]]], Ease.sine),
    { gLook: [1, -.1], gLid: .1, gNod: nod(t, W('r13', 'faithful')), pF: 1, pLook: [.8, 0], pMood: 'happy', hLook: [-.9, -.1], hMood: 'happy', b: { mood: t > W('r13', 'but') ? 'wonder' : 'worried', look: [1, 0] } }));
  // "...who sits on the throne of your heart?"
  const circ0 = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
  function heartThrone(x, y, s, o = {}) {
    const heart = 'M0 90C-120 20 -170 -40 -140 -100C-110 -160 -30 -150 0 -90C30 -150 110 -160 140 -100C170 -40 120 20 0 90Z';
    let g = `<path d="${heart}" fill="${PAL.rose || PAL.coral}" opacity=".9"/><path d="${heart}" fill="none" stroke="${PAL.vermDk}" stroke-width="8"/>`;
    // the throne: a small carved seat
    g += fill('M-42 14V-66Q0 -96 42 -66V14Z', PAL.woodDk) + fill('M-30 8V-56Q0 -78 30 -56V8Z', PAL.coral) + circ0(0, -90, 9, PAL.ochre);
    g += fill('M-54 14H54V30H-54Z', PAL.woodLit) + fill('M-48 30H-36V58H-48ZM36 30H48V58H36Z', PAL.woodDk) + fill('M-62 -16H-46V14H-62ZM46 -16H62V14H46Z', PAL.wood) + fill('M-66 -22H-42V-14H-66ZM42 -22H66V-14H42Z', PAL.ochre);
    if (o.light > 0) g += `<circle cx="0" cy="-10" r="${f1(70 * o.light)}" fill="url(#stGlow)"/><circle cx="0" cy="-10" r="${f1(26 * o.light)}" fill="${PAL.honeyLit}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  }
  cut(W('r13', 'who', 1) - .35, t => {
    const p = prog(t, W('r13', 'who', 1) - .3, W('r13', 'who', 1) + .2, Ease.lin);
    const card = FX.parch(960, 520, 1080, 560, heartThrone(0, -40, 1.1) + T(0, 210, 'Who sits on the throne of your heart?', 48, { max: 960 }), p, { rot: -1, _raw: true, _frame: { col: PAL.vermDk } });
    return windowReaction(t, [1110, 746, 1.24], { gLook: [1, -.1], pF: 1, pLook: [.8, 0], hLook: [-.9, -.1], b: { mood: 'wonder', look: [1, 0] } }, `<rect width="1920" height="1080" fill="#2a1a08" opacity="${f2(.3 * p)}"/>` + card);
  });
  // ───────── r14: "Years later, a man named Barnabas, 'having land, sold it, and brought the money, and laid it at the apostles' feet.'" ─────────
  const vActs = t => verse(A437, 'Acts 4:37', show(t, W('r14', 'having') - .35, S('r15') + .3, .35), sung(t, 'r14', 'having', 14), { y: 254 });
  trans(S('r14'), 'fade', .8);
  cut(S('r14'), t => {
    const c = camKF(t, [[S('r14'), [960, 700, 1.1]], [W('r14', 'laid'), [1010, 690, 1.2]]], Ease.sine);
    let ex = '';
    const lg = show(t, W('r14', 'land') - .2, W('r14', 'brought') + .3, .4);
    if (lg > 0) ex += `<ellipse cx="960" cy="780" rx="760" ry="220" fill="url(#stGlow)" opacity="${f2(lg * .4)}"/>`;
    const sd = t - W('r14', 'sold'); if (sd > 0 && sd < 1.5) ex += FX.sparkles(t, RW.E3.field.marker[0], RW.E3.field.marker[1] - 50, 60, 5, 9, PAL.milk);
    const ui = placeCard('Years later...', '', show(t, S('r14') + .2, W('r14', 'having') - .5, .35)) + vActs(t);
    return world(c, [[1, P('rw_e3field') + RW.e3FieldLive(t) + ex]]) + ui + FX.letterbox(1);
  });
  // the doorway of the house where the believers meet: the bag is set down on the step (coinbag sfx), the doors open
  // onto the shared table, coins go to every place (clinks), and the door dissolves into the room
  const doorT = () => W('r14', 'laid') - .75;
  trans(doorT(), 'fade', .8);
  const spillAt = t => prog(t, S('r15') + .25, S('r15') + 2.1, Ease.io);
  cut(doorT(), t => {
    const land = S('r14') + 7.4, c = camKF(t, [[doorT(), [960, 600, 1.0]], [S('r15'), [960, 600, 1.04]], [S('r15') + 2.4, [960, 590, 1.5]]], Ease.sine);
    const bag = prog(t, land - .62, land + .18, Ease.lin), open = prog(t, S('r15'), S('r15') + .85, Ease.io);
    const dz = 1 - prog(t, S('r15') + 2.0, S('r15') + 3.0, Ease.io);
    let inner = P('rw_e3table') + RW.e3TableLive(t, { spill: spillAt(t) });
    if (dz > 0) inner += `<g opacity="${f2(dz)}">${P('rw_e3door')}${RW.e3DoorLive(t, { open, bag })}</g>`;
    return world(c, [[1, inner]]) + vActs(t) + FX.letterbox(1);
  });
  // ───────── r16: "Same kind of money. Different master. Barnabas held his money with open hands." ─────────
  cut(S('r15') + 3.2, t => {
    const c = camKF(t, [[S('r15') + 3.2, [960, 720, 1.15]], [En('r16'), [960, 748, 1.24]]], Ease.sine);
    let ui = kidCard(960, 236, 'Same kind of money. Different master.', show(t, S('r16') + .1, W('r16', 'barnabas') - .15, .3), { size: 44, icon: `<g transform="scale(.9)">${ICON.mammon(1)}</g>` });
    ui += kidCard(960, 236, 'Barnabas held his money with open hands.', prog(t, W('r16', 'barnabas') - .05, W('r16', 'barnabas') + .35, Ease.lin), { size: 44, icon: `<g transform="scale(.9)">${ICON.openCoin(1)}</g>`, frame: PAL.mossDk });
    return world(c, [[1, P('rw_e3table') + RW.e3TableLive(t, { spill: spillAt(t) })]]) + ui + FX.letterbox(1);
  });
  // ───────── r17–r18: Matthew 6:24 on the illuminated page ("No man can serve two masters... Ye cannot serve God and mammon.") ─────────
  // reading progress: words 1–6 with "No man can serve two masters", a quick sweep across the words Grandpa leaves out,
  // then "Ye cannot serve God and mammon" (the last six words)
  const V_W = 35, at = n => (n - .6) / V_W;
  function verseHL(t) {
    if (t < W('r18', 'no') - .05) return 0;
    const a = sung(t, 'r18', 'no', 6), b = prog(t, W('r18', 'masters') + .45, W('r18', 'masters') + 1.35, Ease.io), c = sung(t, 'r18', 'he', 6);
    if (c > 0) return lerp(at(29) + .6 / V_W, 1, c);
    if (b > 0) return lerp(at(6) + .6 / V_W, at(29) + .6 / V_W, b);
    return a * (at(6) + .6 / V_W);
  }
  const mammon = t => FX.vocab(1536, 796, 'MAMMON', 'an old Bible word for money and riches', ICON.mammon(1), prog(t, S('r18') + 8.2, S('r18') + 8.65, Ease.lin) * (1 - prog(t, S('r19') + 2.2, S('r19') + 2.6, Ease.lin)), { w: 580, wrap: 25 });
  const CLOSE = () => S('r19') - .3;
  // a whisper of milk over the gilded page keeps its gold border under the neon limit after the episode grade
  const PAGE_WASH = `<rect x="-100" y="-100" width="2120" height="1280" fill="${PAL.milk}" opacity=".08"/>`;
  trans(S('r17'), 'fade', .9);
  cut(S('r17'), t => {
    const c = camKF(t, [[S('r17'), [960, 540, 1.0]], [CLOSE(), [960, 540, 1.05]]], Ease.sine);
    const wg = show(t, S('r17') + .1, S('r17') + 1.8, .6);
    let s = world(c, [[1, P('rw_illumN') + RW.illuminatedLive(t) + PAGE_WASH + RW.e3Verse(prog(t, S('r17') + .5, En('r17') + .2, Ease.lin), verseHL(t))]]);
    if (wg > 0) s += `<ellipse cx="960" cy="540" rx="900" ry="600" fill="url(#stGlow)" opacity="${f2(wg * .35)}"/>`;
    return s + mammon(t) + FX.letterbox(1);
  });
  // ───────── the close: the page dissolves into the oak under golden petals; the letterbox lifts ─────────
  // r19: "That means you can't have two bosses. Either God is in charge of your heart, or money is. And only God is a good Boss."
  function bossCard(t) {
    const p = prog(t, W('r19', 'bosses') - .3, W('r19', 'bosses') + .2, Ease.lin) * (1 - prog(t, S('r20') - .25, S('r20') + .1, Ease.lin));
    if (p <= 0) return '';
    const gl = prog(t, W('r19', 'either') - .1, W('r19', 'either') + .6, Ease.io), mn = prog(t, W('r19', 'money') - .2, W('r19', 'money') + .3, Ease.out);
    const off = prog(t, W('r19', 'only') - .1, W('r19', 'only') + .6, Ease.in), cap = prog(t, W('r19', 'good') - .2, W('r19', 'good') + .2, Ease.lin);
    let inner = heartThrone(0, -40, .95, { light: .35 + .65 * gl });
    // the crowned coin tries to climb onto the throne too, then tumbles off
    if (mn > 0) {
      const cx = lerp(250, 96, mn) + off * 120, cy = lerp(-40, -60, mn) + off * off * 260, rot = Math.sin(t * 9) * 6 * (1 - off) + off * 160;
      inner += `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f2(rot)})" opacity="${f2(1 - prog(off, .6, 1, Ease.lin))}">${crownedCoin(.9)}</g>`;
    }
    if (cap > 0) inner += `<g opacity="${f2(cap)}">${T(0, 190, 'Only God is a good Boss.', 46, { max: 620, fill: C.title })}</g>`;
    return FX.parch(960, 380, 720, 470, inner, p, { rot: 1, _raw: true, _frame: { col: PAL.ochreDk } });
  }
  cut(CLOSE(), t => {
    const lt = t - CLOSE(), x = prog(lt, .45, 1.15, Ease.io);
    let s = '';
    const oak = () => oakScene(t, camKF(t, [[CLOSE() + .5, [990, 640, 1.14]], [S('r20'), [975, 660, 1.04]]], Ease.sine),
      ringCast(t, { glow: 1 - prog(lt, .9, 2.2), gLook: [.7, -.1], gLid: .2, pF: -1, pMood: 'happy', pLook: [-.2, -.1], hMood: 'happy', hLook: [.5, -.2] }) + knotLight(1 - prog(lt, .9, 2.0)),
      { rays: 1 - prog(lt, .9, 2.2), behind: bennyLayer(t, { b: { mood: 'wonder', look: [1, -.1] } }) });
    if (x < 1) s += world([960, 540, 1.05 + lt * .05], [[1, P('rw_illumN') + RW.illuminatedLive(t) + PAGE_WASH + RW.e3Verse(1, 1)]]);
    if (x > 0) s += x < 1 ? `<g opacity="${f2(x)}">${oak()}</g>` : oak();
    const pp = lt < .8 ? clamp(lt / .8) : 1 - clamp((lt - .8) / 1.0);
    if (pp > 0) s += `<g opacity=".55">${RW.petals(pp)}</g>`;
    s += FX.letterbox(1 - prog(lt, 1.0, 2.0, Ease.io));
    return s + bossCard(t) + mammon(t);
  });
  // ───────── r20–r21: VIRTUE SPOTLIGHT: SELF-CONTROL ("Self-control means holding money with open hands, so it never holds you.") ─────────
  function spotlight(t) {
    const p = prog(t, S('r20') + .3, S('r20') + .9, Ease.lin); if (p <= 0) return '';
    const k = popScale(p);
    return FX.badge(1080, 330, 'VIRTUE SPOTLIGHT', 'SELF-CONTROL', p, t) + `<g transform="translate(1080 334) scale(${f2(k)})"><circle r="50" fill="${PAL.milk}"/>${ICON.openCoin(.78)}</g>`;
  }
  cut(S('r20'), t => oakScene(t, camKF(t, [[S('r20'), [960, 660, 1.0]], [W('r21', 'so') - .3, [968, 668, 1.04]]], Ease.sine),
    ringCast(t, { gLook: [.6, -.5], gLid: .1, gNod: nod(t, W('r21', 'open')), pF: -1, pMood: 'joy', pLook: [-.6, -.7], hMood: 'happy', hLook: [-.6, -.8] }),
    { behind: bennyLayer(t, { b: { mood: 'wonder', look: [-.5, -.8] } }) }) + spotlight(t));
  // "...so it never holds you." (Benny glances down at his own closed hand)
  cut(W('r21', 'so') - .3, t => oakScene(t, camKF(t, [[W('r21', 'so') - .3, [1440, 700, 1.75]], [S('b00'), [1446, 706, 1.82]]], Ease.sine),
    ringCast(t, { gLook: [1, -.1], pF: 1, pMood: 'happy', pLook: [.8, 0], hMood: 'happy', hLook: [-.8, -.1] }),
    { behind: bennyLayer(t, { b: { mood: t > W('r21', 'holds') - .2 ? 'worried' : 'wonder', look: t > W('r21', 'never') - .1 ? [.15, .95] : [1, -.1] } }) }));
})();
