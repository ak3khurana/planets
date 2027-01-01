// EP006 shot list, part C: THE SEED LAB, "The Ghost Tag" (beats s00–s22), and THE RING WINDOW, "The Prince Who Walked
// Away" (r00–r16). The Seed Lab: Sammy hosts a board game on the bench, two chalk paths at five coins each (the kit or the
// stand); the lights dim and a ghost tag rises over the kit: opportunity cost, then cost and benefit, the chalkboard, and
// everyone's own ghost tags. The Ring Window tells Moses' choice with places, objects and light only (no figure is ever
// drawn, not even a silhouette): the bark's scar, the Nile palace, a basket in the reeds, the brickyard and the footprints
// that stop, the cup set down, the footprints out through the gate, the ghost tag on the palace, and the page (Joshua 24:15).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e6) return;
  const E6 = SETS.e6, LAB = E6.at.lab;

  // ───────── style-2 kit: printed pills and cards (flat planes, cream faces, no outlines) ─────────
  const PAL = STYLE.PAL, lune = STYLE.lune, dk = STYLE.dk, { rect, fill, split } = GEO;
  const C = { ink: PAL.ink, brown: '#5a3420', teal: '#38636b', title: '#4e2f22', shadow: '#3a2117', frame: PAL.tealDk, cream: '#fff4d6' };
  const cam = (t, keys, e) => kf(t, keys, e);
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`; };
  // a pill or chip centred on (0,0): flat offset shadow, a coloured band (its lower half in shade), the cream face, an ochre rule
  function pill(w, h, o = {}) {
    const col = o.col || C.frame, b = o.band === undefined ? 5 : o.band, r = o.r === undefined ? h / 2 : o.r, x0 = -w / 2, y0 = -h / 2;
    const outer = rr(x0, y0, w, h, r);
    let q = `<path d="${rr(x0 + 6, y0 + 8, w, h, r)}" fill="${C.shadow}" opacity=".22"/>`;
    q += fill(outer, col) + split(outer, rect(x0 - 2, 0, w + 4, h / 2 + 2), dk(col, .2)) + split(outer, rect(x0, y0, w, 2.5), STYLE.lit(col, .18));
    q += fill(rr(x0 + b, y0 + b, w - 2 * b, h - 2 * b, Math.max(2, r - b)), PAL.milk);
    q += `<path d="${rr(x0 + b - .8, y0 + b - .8, w - 2 * b + 1.6, h - 2 * b + 1.6, Math.max(2, r - b + 1))}" fill="none" stroke="${PAL.ochre}" stroke-width="2.4"/>`;
    return q;
  }
  const show = (t, a, b, r = .3) => env(t, a, b, r, r);
  const toScr = (c, q) => [960 + (q[0] - c[0]) * c[2], 540 + (q[1] - c[1]) * c[2]];   // world point → screen (parallax 1)
  const nod = (t, a, d = .7, amp = 7) => { const u = (t - a) / d; return u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) * amp * (1 - u) : 0; };
  // a turn (f flips through a narrow sx, like a body rotating): returns {f, sx}
  const turn = (t, t0, from, to, d = .26) => { const u = clamp((t - (t0 - d / 2)) / d); return { f: u < .5 ? from : to, sx: Math.max(.16, Math.abs(Math.cos(u * Math.PI))) }; };
  function faceAt(t, keys) { let r = { f: keys[0][1], sx: 1 }; for (let i = 1; i < keys.length; i++) { if (t < keys[i][0] - .13) break; r = keys[i - 1][1] === keys[i][1] ? { f: keys[i][1], sx: 1 } : turn(t, keys[i][0], keys[i - 1][1], keys[i][1]); } return r; }
  // a label pill (screen space), popping in with p; o: size, font, wt, col (band), icon (svg at left)
  function tag(x, y, text, p, o = {}) {
    if (p <= 0) return '';
    const size = o.size || 40, fam = o.font || 'Nunito', wt = o.wt || 900;
    const w = textW(text, size, fam, wt) + (o.icon ? 124 : 66), h = size + 34, k = popScale(clamp(p));
    const ic = o.icon ? `<g transform="translate(${f1(-w / 2 + 54)} 0)">${o.icon}</g>` : '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" opacity="${f2(clamp(p * 3))}">${pill(w, h, { col: o.col || C.frame, band: 5 })}${ic}${txt(o.icon ? 29 : 0, size * .35, text, { size, font: fam, weight: wt, fill: o.fill || C.title, stroke: false })}</g>`;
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
  // the vocabulary card (FX.vocab's look, with the 28/34 px minimums): icon seal, kicker, WORD, a dotted rule, the
  // definition (o.defP reveals it later than the card)
  function vocabCard(x, y, word, def, icon, p, o = {}) {
    if (p <= 0) return '';
    const w = o.w || 760, lines = wrap(def, o.wrap || 34), kick = o.kicker === undefined ? 'NEW WORD' : o.kicker;
    const top = kick ? 0 : -36, h = 196 + top + lines.length * 46;
    const cx = -w / 2 + 96, cy = -h / 2 + 96;
    let inner = `<circle cx="${cx}" cy="${cy}" r="64" fill="${PAL.paper2}"/>` + lune(cx, cy, 64, 64, 320, 140, dk(PAL.paper2, .07));
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; inner += `<circle cx="${f1(cx + Math.cos(a) * 57)}" cy="${f1(cy + Math.sin(a) * 57)}" r="2.2" fill="${PAL.ochre}"/>`; }
    inner += `<g transform="translate(${cx} ${cy})">${icon}</g>`;
    const tx0 = -w / 2 + 186, tw = w / 2 - 44 - tx0;
    if (kick) inner += txt(tx0, -h / 2 + 72, kick, { size: 28, font: 'Nunito', weight: 900, fill: C.teal, stroke: false, anchor: 'start', ls: 3, max: tw });
    inner += txt(tx0, -h / 2 + 136 + top, word, { size: fitSize(word, tw, 60, 'Fraunces', 700), font: 'Fraunces', weight: 700, fill: C.title, stroke: false, anchor: 'start' });
    inner += `<path d="M${f1(tx0 + 4)} ${f1(-h / 2 + 160 + top)}H${f1(w / 2 - 44)}" stroke="${PAL.ochre}" stroke-width="3.2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`;
    const dp = o.defP === undefined ? 1 : clamp(o.defP);
    if (dp > 0) inner += `<g opacity="${f2(dp)}">` + lines.map((ln, i) => txt(-w / 2 + 48, -h / 2 + 208 + top + i * 46, ln, { size: 36, font: 'Nunito', weight: 800, fill: C.ink, stroke: false, anchor: 'start', max: w - 96 })).join('') + `</g>`;
    return FX.parch(x, y, w, h, inner, p, { _raw: true, rot: o.rot || 0 });
  }
  // a sound caption in the house style: cream italic on a deep-brown pill, low in the frame, clear of faces
  function soundCap(str, p, x = 960, y = 944) {
    if (p <= 0) return '';
    const size = 40, w = textW(str, size, 'Nunito', 800, 0, true) + 70, h = size + 30;
    return `<g opacity="${f2(clamp(p))}" transform="translate(${x} ${f1(y + (1 - clamp(p)) * 8)})"><path d="${rr(-w / 2 + 4, -h / 2 + 5, w, h, h / 2)}" fill="${C.shadow}" opacity=".25"/><path d="${rr(-w / 2, -h / 2, w, h, h / 2)}" fill="${C.brown}" opacity=".92"/>` + txt(0, size * .36, str, { size, font: 'Nunito', weight: 800, fill: C.cream, stroke: false, italic: true }) + `</g>`;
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
    if (i0 < 0) return clamp((t - frac(id, .3)) / (En(id) - frac(id, .3)));
    const run = L0.slice(i0, i0 + n); let k = 0;
    for (const [, a, b] of run) { if (t >= b) k++; else { if (t > a) k += (t - a) / Math.max(.05, b - a); break; } }
    return k / run.length;
  }
  // word time: the first of several spellings Whisper may have used (W() would fall back to mid-beat silently; this falls
  // back to a fraction of the line)
  function Wx(id, alts, nth = 0, fb = .5) {
    const ws = TL.words && TL.words[id];
    if (ws) {
      const who = Object.keys(ws)[0], clip = TL.clips.find(c => c.beat === id && c.who === who);
      if (clip) for (const w of [].concat(alts)) { let n = 0; for (const [tok, a] of (ws[who] || [])) { if (tok.toLowerCase().replace(/[^a-z0-9']/g, '').startsWith(w)) { if (n === nth) return clip.start + a; n++; } } }
    }
    return frac(id, fb);
  }
  // an sfx time from the timeline (the nearest cue of that name to the beat's offset), else the offset itself
  const SX = (name, id, off) => { const t0 = S(id) + off; let best = t0, bd = 1.2; for (const e of (TL.sfx || [])) if (e.name === name && Math.abs(e.t - t0) < bd) { bd = Math.abs(e.t - t0); best = e.t; } return best; };

  // ═════════════════════════════ THE SEED LAB ═════════════════════════════
  // Lab world: the bench top is y 760 with the slate game board on it (E6.labTable); the cast behind the bench: Grandpa
  // Moss at the far left (his face at ~[260,643]), Hazel and Benny at the right under the wall chalkboard (parallax .85).
  // Sammy stands on the bench's front edge (y 772) and hops along the paths. Any camera either shows a face whole or
  // keeps it out of frame.
  const LB = { gx: 10, gy: 800, gs: .8, hx: 1262, hy: 802, hs: .95, bx: 1444, by: 818, bs: .95 };
  const GFACE = 260, HOME = 880, XA = 640, XB = 1060, XK = 668, SY = 772, SS = .85;
  const CHK0 = SX('chalk', 's00', 1.6);                                        // the chalk paths draw in
  const POP1 = SX('pop', 's01', 1.75), POP2 = SX('pop', 's01', 2.55), DING = SX('ding', 's01', 3.4);
  const WELCOME = Wx('s01', ['welcome'], 0, .05), FIVE1 = Wx('s01', ['five', '5'], 0, .8);
  const FLY0 = S('s06') + .1, FLY1 = FLY0 + .95;                              // Sammy flutters over to the kit's tag
  const TAP = Wx('s06', ['tag'], 0, .45), FIVE6 = Wx('s06', ['five', '5'], 0, .6);
  const DIM = SX('e6_dim', 's07', .1), GHOST = SX('e6_ghost', 's07', 1.0), GTURN = SX('e6_ghost_turn', 's09', .3), GHOST2 = SX('e6_ghost2', 's12', .3);
  const LOVE = Wx('s08', ['love'], 0, .7), OOH = S('s18') + .05, COUNT = Wx('s22', ['count'], 0, .85);
  const CHALK = [.2, 1.2, 2.4, 3.4].map(o => SX('chalk', 's17', o));          // the wall board fills in four chalk beats
  // Sammy's moves, in time order: [start, land, from x, to x, arc height, kind] (a hop crouches first and lands squashed)
  const MOVES = [
    [POP1 - .46, POP1, HOME, XA, 58, 'hop'],
    [POP2 - .6, POP2, XA, XB, 84, 'hop'],
    [FLY0, FLY1, XB, XK, 110, 'fly'],
    [TAP - .3, TAP + .14, XK, XK, 72, 'hop'],      // up to tap the kit's tag with a wing
    [LOVE - .12, LOVE + .3, XK, XK, 34, 'hop'],
    [OOH - .05, OOH + .33, XK, XK, 26, 'hop'],
    [COUNT - .1, COUNT + .32, XK, XK, 34, 'hop'],
  ];
  function sammyAt(t) {
    let x = HOME, lift = 0, sq = 0, st = 0, fly = 0;
    for (const [a, b, x0, x1, h, kind] of MOVES) {
      if (t < a - .2) break;
      if (t < a) { if (kind !== 'fly') sq = Math.max(sq, Ease.io(clamp((t - (a - .2)) / .2))); x = x0; break; }
      if (t < b) {
        const u = (t - a) / (b - a);
        x = lerp(x0, x1, Ease.io(u)); lift = Math.sin(u * Math.PI) * h;
        if (kind === 'fly') fly = 1; else st = Math.abs(Math.cos(u * Math.PI)) * .8 + .2;
        break;
      }
      x = x1;
      const l = t - b; if (l < .24) sq = Math.max(sq, Math.sin(l / .24 * Math.PI) * (kind === 'fly' ? .6 : 1));
    }
    return { x, y: SY - lift, lift, fly, sx: 1 + .14 * sq - .08 * st, sy: 1 - .16 * sq + .12 * st };
  }
  const pegWob = t => Math.max(0, ...MOVES.map(m => { const a = t - m[1]; return a > 0 && a < .6 ? 1 - a / .6 : 0; }));
  // facing: Sammy turns to whoever he is with; Hazel turns to Benny for her line (s14)
  const SF = [[-1e9, 1], [POP1 - .46, -1], [POP2 - .6, 1], [Wx('s04', ["what's", 'whats'], 0, .5) - .05, -1], [S('s05') - .15, 1], [FLY0, -1], [S('s13') - .25, 1], [S('s15') - .2, -1], [S('s18') - .3, 1], [S('s20') - .1, -1]];
  const HF = [[-1e9, -1], [S('s14') - .35, 1], [S('s15') - .15, -1]];

  // the table's two paper tags (PROP.priceTag6, bigger than the art's own): they swing on the ding, on "five", and when
  // Sammy taps the kit's tag
  const swingK = (t, a, amp = 1) => { const u = (t - a) / .9; return u > 0 && u < 1 ? Math.sin(u * Math.PI * 3) * (1 - u) * amp : 0; };
  function tableTags(t) {
    const pIn = prog(t, CHK0 - .2, CHK0 + .5, Ease.lin);
    if (pIn <= 0) return '';
    let s = '';
    [LAB.tagA, LAB.tagB].forEach(([x, y], i) => {
      let sw = Math.sin(t * 1.5 + i * 2.1) * 2.5 + 16 * (swingK(t, DING) + swingK(t, FIVE1, .7));
      if (i === 0) sw += 24 * swingK(t, TAP) + 12 * swingK(t, FIVE6);
      s += PROP.priceTag6({ x: x + 26, y: y - 6, s: .55, rot: (i ? 6 : -6) + sw, t, front: '5 COINS' });
    });
    return `<g opacity="${f2(pIn)}">${s}</g>`;
  }
  // the ghost tags: G1 rises over the kit (s07), turns (s09); G2 rises over the stand (s12); both gone by s15
  const G1 = { x: 548, y: 462, s: .8, text: ['THE BERRY-ADE', 'STAND YOU’LL', 'NEVER BUILD'] };
  const G2 = { x: 972, y: 462, s: .8, text: ['THE KIT… AND', 'YOUR SATURDAY', 'AFTERNOONS'] };
  function labGhosts(t) {
    if (t >= S('s15')) return '';
    let s = '';
    const p1 = prog(t, DIM + .3, DIM + 1.7, Ease.lin);
    if (p1 > 0) s += PROP.ghostPriceTag({ x: G1.x, y: G1.y, s: G1.s, t, p: p1, turn: prog(t, GTURN, GTURN + .55, Ease.io), text: G1.text, oo: prog(t, GHOST, GHOST + 1.7, Ease.lin), mood: t > LOVE - .15 && t < LOVE + .9 ? 'wink' : t > GHOST + 2.7 ? 'smile' : 'oo' });
    const p2 = prog(t, GHOST2 - .1, GHOST2 + 1.0, Ease.lin);
    if (p2 > 0) s += PROP.ghostPriceTag({ x: G2.x, y: G2.y, s: G2.s, t: t + 1.3, p: p2, turn: prog(t, GHOST2 + 1.25, GHOST2 + 1.75, Ease.io), text: G2.text, oo: prog(t, GHOST2 + .05, GHOST2 + 1.2, Ease.lin), mood: 'oo' });
    return s;
  }
  const dimK = t => prog(t, DIM, DIM + .8, Ease.io) * (1 - prog(t, S('s10') + .3, S('s10') + 1.9, Ease.io));
  // the wall board: a chalk price tag with a question mark, wiped as the kit's real price is worked out (s13); the board
  // fills in the chalk beats of s17 (E6.pathBoard)
  const REAL13 = Wx('s13', ['real'], 0, .2);
  function boardDoodle(t) {
    const p = prog(t, CHK0, CHK0 + 1.1, Ease.lin), off = 1 - prog(t, REAL13 - .25, REAL13 + .3, Ease.lin);
    if (p <= 0 || off <= 0) return '';
    const ch = '#f1ece0', L = (d, k, w = 7) => k <= 0 ? '' : `<path d="${d}" stroke="${ch}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100 * (1 - clamp(k)))}"/>`;
    let s = L('M1344 384L1390 318Q1396 310 1408 310H1636Q1650 310 1650 324V444Q1650 458 1636 458H1408Q1396 458 1390 450Z', p * 1.3);
    s += L('M1368 384m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', p * 2 - 1, 5.5) + L('M1359 384C1320 376 1290 340 1254 330', p * 1.6 - .5, 5.5);
    s += L('M1486 356C1484 322 1546 316 1548 350C1550 376 1516 378 1516 406', p * 2 - 1, 12);
    if (p > .8) s += `<circle cx="1516" cy="436" r="9" fill="${ch}" opacity="${f2(clamp(p * 5 - 4))}"/>`;
    return `<g opacity="${f2(off * .9)}" transform="translate(1390 470) scale(.68) translate(-1497 -384)">${s}</g>`;
  }
  const boardP = t => CHALK.reduce((a, c) => a + prog(t, c, c + .9, Ease.lin), 0) / 4;

  // the cast of the lab (o: per-shot overrides g, h, b, p; front / over: extra world art) → [behind the bench, on it]
  function labCast(t, o = {}) {
    const m = sammyAt(t), fc = faceAt(t, SF), hf = faceAt(t, HF);
    const lm = lookMap(t, { grandpa: GFACE, sammy: m.x, hazel: LB.hx, benny: LB.bx }, { hazel: hf.f, benny: -1, sammy: fc.f });
    let back = '';
    back += A('grandpa', t, Object.assign({ x: LB.gx, y: LB.gy, s: LB.gs, pose: 'idle', look: lm.grandpa, lid: .25 }, o.g || {}));
    back += A('hazel', t, Object.assign({ x: LB.hx, y: LB.hy, s: LB.hs, f: hf.f, sx: hf.sx, pose: 'clip', look: lm.hazel, mood: 'happy' }, o.h || {}));
    back += A('benny', t, Object.assign({ x: LB.bx, y: LB.by, s: LB.bs, f: -1, pose: 'idle', look: lm.benny, mood: 'happy' }, o.b || {}));
    const po = Object.assign({ pose: 'stand', look: lm.sammy, mood: 'happy' }, o.p || {});
    if (m.fly) po.pose = 'fly';
    else if (m.lift > 0 && po.pose === 'stand') po.wingA = -52;
    let front = tableTags(t);
    front += `<ellipse cx="${f1(m.x)}" cy="${SY + 1}" rx="${f1(30 * (1 - m.lift / 260))}" ry="5" fill="${C.brown}" opacity="${f2(.22 * (1 - m.lift / 200))}"/>`;
    front += A('sammy', t, Object.assign({ x: m.x, y: m.y, s: SS, f: fc.f }, po, { sx: (po.sx || 1) * m.sx * fc.sx, sy: (po.sy || 1) * m.sy }));
    front += o.front || '';
    const k = dimK(t); if (k > 0) front += E6.labDim(k, [600, 540], 280);
    return [back, front + labGhosts(t) + (o.over || '')];
  }
  // the lab's ochre back wall measures near M 66 in close framings: the accepted light cream veil (.12) over the back layer
  const LAB_VEIL = `<rect x="-400" y="-300" width="2800" height="1700" fill="#fff6e6" opacity=".12"/>`;
  const veil = (o) => `<rect x="-400" y="-300" width="2800" height="1700" fill="#fff6e6" opacity="${o}"/>`;
  function lab(t, c, o = {}) {
    const [back, front] = labCast(t, o);
    const table = E6.labTable(t, { p: prog(t, CHK0, CHK0 + 1.1, Ease.lin), tags: 0, peg: { wob: pegWob(t) } });
    return world(c, [[.85, P('lab_back') + LAB_VEIL + E6.pathBoard(t, { p: boardP(t) }) + boardDoodle(t)], [1, back + P('lab_bench') + LAB_VEIL + table + front]]);
  }
  // a paper tag or a ghost tag hanging in the air beside someone (a memory): world space
  function airTag(x, y, s, text, p, t, rot = -5) {
    if (p <= 0) return '';
    const k = popScale(clamp(p));
    return `<g transform="translate(${f1(x)} ${f1(y + Math.sin(t * 1.3 + x) * 4)}) scale(${f2(k)})" opacity="${f2(clamp(p * 3))}">${PROP.priceTag6({ s, t, front: text, rot: rot + Math.sin(t * 1.4 + y) * 3 })}</g>`;
  }
  const airGhost = (x, y, s, text, p, tu, t, o = {}) => p <= 0 ? '' : PROP.ghostPriceTag(Object.assign({ x, y, s, t, p, turn: tu, text, oo: 0, mood: 'smile' }, o));
  // a card of the real price, built from tags: [paper 5 COINS] + [ghost ...] (screen space). items: {kind, text, p}
  function priceRow(x, y, kicker, items, pCard, t) {
    if (pCard <= 0) return '';
    const sc = .8, gap = 18, wOf = it => it.kind === 'plus' ? 44 : it.kind === 'paper' ? 280 * sc : 300 * sc;
    const total = items.reduce((a, it) => a + wOf(it), 0) + gap * (items.length - 1), w = total + 150, h = 236;
    let inner = txt(0, -h / 2 + 52, kicker, { size: 30, font: 'Nunito', weight: 900, fill: C.teal, stroke: false, ls: 2, max: w - 80 });
    let cx = -total / 2 + 30;
    items.forEach((it, i) => {
      const iw = wOf(it), mx = cx + iw / 2, my = 34, k = popScale(clamp(it.p));
      if (it.p > 0) {
        if (it.kind === 'plus') inner += `<g opacity="${f2(clamp(it.p * 2))}">` + txt(mx, my + 20, '+', { size: 60, font: 'Fraunces', weight: 900, fill: C.title, stroke: false }) + `</g>`;
        else if (it.kind === 'paper') inner += `<g transform="translate(${f1(mx)} ${my}) scale(${f2(k)})">${PROP.priceTag6({ s: sc, t, front: it.text, rot: -3 })}</g>`;
        else inner += `<g transform="translate(${f1(mx)} ${my}) scale(${f2(k)})">${PROP.ghostPriceTag({ s: sc, t: t + i * .7, p: 1, turn: 1, text: it.text, glow: .45, string: false })}</g>`;
      }
      cx += iw + gap;
    });
    return FX.parch(x, y, w, h, inner, pCard, { _raw: true, rot: -1 });
  }
  const WIDE = [960, 560, 1.04];

  // ───────── s00–s01: the Seed Lab; Sammy, game-show host: "Welcome to the Seed Lab! Two paths! Same price!" ─────────
  trans(S('s00'), 'leaf', 1.2, { seed: 61 });
  cut(S('s00'), t => {
    const c = cam(t, [[S('s00'), WIDE], [POP1 - .8, [968, 556, 1.08]]], Ease.sine);
    const pre = t < S('s01') - .1, wel = env(t, WELCOME - .25, WELCOME + 1.05, .25, .35);
    return lab(t, c, {
      g: pre ? { look: [1, .25] } : {}, h: pre ? { look: [1, .5] } : {}, b: pre ? { look: [1, .5], mood: 'excited' } : { mood: 'excited' },
      p: { look: [0, 0], mood: 'excited', pose: wel > .03 ? 'raise' : 'stand', coin: false, lift: wel },
    }) + `<g opacity="${f2(1 - prog(t, S('s00') + 2.55, S('s00') + 2.95, Ease.lin))}">${t < S('s00') + 2.95 ? FX.segCard('The Seed Lab', 'The Ghost Tag', .8 * prog(t, S('s00') + .2, S('s00') + 2.5, Ease.lin)) : ''}</g>`;
  });
  // the game board: he hops to Path A (pop), over the fork to Path B (pop); "Same price!" (ding) "Five coins each!"
  cut(POP1 - .8, t => {
    const c = cam(t, [[POP1 - .8, [750, 650, 1.6]], [S('s02'), [764, 644, 1.66]]], Ease.sine);
    const m = sammyAt(t), same = env(t, DING - .15, FIVE1 - .35, .2, .2), each = env(t, FIVE1 - .25, S('s02') + .2, .2, .3);
    let p = { look: m.lift > 0 || t < POP2 + .35 ? [1, .3] : [0, -.05], mood: 'excited' };
    if (same > .03) p = { look: [.15, -.7], mood: 'excited', pose: 'raise', coin: false, lift: .85 * same };
    if (each > .03) p = { look: [0, 0], mood: t > FIVE1 + .3 ? 'joy' : 'excited', pose: 'present', lift: .65 * each };
    return lab(t, c, { b: { mood: t > DING - .1 ? 'joy' : 'excited' }, h: { mood: 'happy' }, p });
  });
  // ───────── s02–s03: "So it doesn't matter which one Benny picks, right?" / Hazel: "Hmm. Is it, really?" ─────────
  cut(S('s02'), t => {
    const HM = Wx('s03', ['hmm', 'mmm', 'hm', 'mm'], 0, .1), REALLY = Wx('s03', ['really'], 0, .8);
    const right = Wx('s02', ['right'], 0, .6), same = Wx('s02', ['same'], 0, .85);
    const c = cam(t, [[S('s02'), [1282, 630, 2.0]], [S('s03') - .4, [1285, 632, 2.04]], [S('s03') + .9, [1290, 640, 2.2], Ease.io], [S('s04'), [1292, 638, 2.26]]], Ease.sine);
    const doubt = t > S('s03') - .35, pr = env(t, right - .35, right + .55, .2, .3);
    return lab(t, c, {
      p: { mood: t > REALLY - .1 ? 'worried' : doubt ? 'think' : 'happy', look: doubt ? [1, -.05] : [1, -.15], pose: pr > .03 ? 'present' : 'stand', lift: .5 * pr, tilt: doubt ? 6 : 0 },
      b: { mood: doubt ? 'skeptic' : t > same - .2 ? 'cocky' : 'happy', look: doubt ? [1, 0] : [1, .1] },
      h: { mood: doubt ? (t > REALLY - .1 ? 'smug' : 'determined') : 'happy', look: doubt ? [1, .05] : [1, .1], pose: t > HM - .25 ? 'tap' : 'clip' },
      g: { look: [1, 0], smile: doubt ? .4 : 0 },
    });
  });
  // ───────── s04: Sammy to camera: "What do YOU think? What's the REAL cost of buying the kit?" ─────────
  cut(S('s04') - .1, t => {
    const you = Wx('s04', ['you'], 0, .2), kit = Wx('s04', ['kit'], 0, .9), whats = Wx('s04', ["what's", 'whats'], 0, .5);
    const c = cam(t, [[S('s04') - .1, [1212, 652, 2.35]], [En('s04') + .2, [1196, 646, 2.45]]], Ease.sine);
    const lean = prog(t, you - .5, you + .1, Ease.io) * (1 - .5 * prog(t, whats - .3, whats + .2, Ease.io));
    const pres = env(t, kit - .5, En('s04') + .6, .3, .3);
    return lab(t, c, {
      p: { s: SS * (1 + .06 * lean), headDy: -4 * lean, look: t > kit - .35 && t < kit + .5 ? [.8, .25] : [0, 0], mood: t < whats - .2 ? 'excited' : 'determined', pose: pres > .03 ? 'present' : 'stand', lift: .45 * pres, tilt: -4 * lean },
      h: { look: [1, .2], mood: 'smug' }, b: { look: [1, .15], mood: 'skeptic' },
    });
  });
  // ───────── s05: the pause, "What's the REAL cost?" (stillness; everyone looks to the viewer) ─────────
  cut(S('s05'), t => {
    const prompt = smartQ(String(B('s05').prompt || 'What’s the REAL cost?'));
    const fr = clamp((t - S('s05')) / (En('s05') - S('s05'))), still = { look: [0, 0] };
    const c = cam(t, [[S('s05'), [980, 590, 1.12]], [En('s05'), [982, 588, 1.14]]], Ease.sine);
    return lab(t, c, { g: still, h: still, b: still, p: { look: [0, 0], mood: 'happy' } }) +
      FX.think(960, 300, prompt, prog(t, S('s05') - .1, S('s05') + .3, Ease.lin) * (1 - prog(t, En('s05') - .1, En('s05') + .15, Ease.lin)), fr);
  });
  // ───────── s06: "Most people think the cost is just the number on the tag. Five coins. Done. But watch this..." ─────────
  cut(S('s06'), t => {
    const most = Wx('s06', ['most'], 0, .05), done = Wx('s06', ['done'], 0, .7), but = Wx('s06', ['but'], 0, .85);
    const c = cam(t, [[S('s06'), [860, 640, 1.5]], [FLY1 + .4, [770, 634, 1.6]], [but - .25, [766, 632, 1.63]], [En('s06') + .25, [706, 650, 1.86], Ease.io]], Ease.sine);
    const m = sammyAt(t), tapUp = t > TAP - .32 && t < TAP + .2;
    let p = { look: [.9, -.3], mood: 'happy' };
    if (tapUp) p = { look: [.6, -.8], mood: 'excited', pose: 'raise', coin: false, lift: .92 };
    else if (t > FIVE6 - .3 && t < done - .2) p = { look: [.2, -.05], mood: 'happy', pose: 'present', lift: .7 };
    else if (t >= done - .2 && t < but - .3) p = { look: [0, 0], mood: 'happy', lid: .3, headDy: nod(t, done, .6, 5) };
    else if (t >= but - .3) p = { look: [-.05, .05], mood: 'determined', lid: .28, pose: 'think', sy: .95, headDy: 3 };
    if (m.fly) p = { look: [1, .2], mood: 'excited' };
    let card = '';
    const cp = show(t, most - .1, but - .15, .35);
    if (cp > 0) {
      const l1 = '“The cost is just the number on the tag.”', w = textW(l1, 42, 'Fraunces', 700) + 110;
      card = FX.parch(960, 214, w, 150, txt(0, -26, 'MOST PEOPLE THINK:', { size: 30, font: 'Nunito', weight: 900, fill: C.teal, stroke: false, ls: 2 }) + txt(0, 36, l1, { size: 42, font: 'Fraunces', weight: 700, fill: C.title, stroke: false }), cp, { rot: -1, _raw: true });
    }
    const w = t > but - .2;
    return lab(t, c, { p, g: { look: w ? [1, .2] : undefined, smile: w ? .5 : 0 }, h: { mood: w ? 'wonder' : 'smug' }, b: { mood: w ? 'surprised' : 'happy' } }) + card;
  });
  // ───────── s07–s08: the lights dim; the ghost tag floats up from the kit path ("Ooooooo"); "A GHOST TAG! I love it!" ─────────
  cut(S('s07'), t => {
    const c = cam(t, [[S('s07'), [520, 560, 1.45]], [S('s08'), [566, 550, 1.58]], [S('s09') - .2, [570, 548, 1.61]]], Ease.sine);
    const up = t > DIM + .5, gasp = env(t, DIM + 1.2, DIM + 2.3, .2, .4);
    const p = t < S('s08') - .05
      ? { look: up ? [.55, -1] : [0, 0], mood: up ? 'wonder' : 'happy', gasp, headDy: -3 * gasp }
      : { look: [.45, -.85], mood: t > LOVE - .2 ? 'joy' : 'excited', pose: 'raise', coin: false, lift: prog(t, S('s08') - .05, S('s08') + .25, Ease.back) };
    const ups = { look: [1, -.6] };
    return lab(t, c, { p, g: Object.assign({ browLift: up ? .6 : 0 }, up ? ups : {}), h: Object.assign({ mood: up ? 'gasp' : 'happy' }, up ? { look: [1, -.7] } : {}), b: Object.assign({ mood: up ? 'surprised' : 'happy' }, up ? { look: [1, -.7] } : {}) }) +
      soundCap('[ghostly Ooooooo]', show(t, GHOST - .05, GHOST + 2.5, .2));
  });
  // ───────── s09: the ghost tag turns: THE BERRY-ADE STAND YOU'LL NEVER BUILD ─────────
  cut(S('s09') - .2, t => {
    const c = cam(t, [[S('s09') - .2, [526, 490, 2.1]], [S('s10'), [540, 480, 2.34]]], Ease.sine);
    return lab(t, c, { p: { look: [.5, -.9], mood: t > GTURN + .4 ? 'wonder' : 'excited', gasp: env(t, GTURN + .3, GTURN + 1.3, .2, .4) }, g: { look: [1, -.5], browLift: .4 } });
  });
  // ───────── s10: Grandpa: "When you choose something, you give up the next-best thing you could have had." ─────────
  const THATS = Wx('s10', ["that's", 'thats'], 0, .45), OPP = Wx('s10', ['opportunity', 'oppor'], 0, .6), GHOST10 = Wx('s10', ['ghost'], 0, .82);
  cut(S('s10'), t => {
    const choose = Wx('s10', ['choose'], 0, .1), next = Wx('s10', ['next'], 0, .3);
    const c = cam(t, [[S('s10'), [360, 630, 2.15]], [THATS - .3, [376, 634, 2.24]]], Ease.sine);
    const open = prog(t, next - .5, next + .2, Ease.io) * (1 - prog(t, THATS - .7, THATS - .2, Ease.io));
    return lab(t, c, { g: { look: [1, -.15], pose: open > .02 ? 'hold' : 'idle', reach: open, headDy: nod(t, choose - .1, .8, 6), smile: .3, lid: .2 }, p: { look: [1, .1], mood: 'wonder' } });
  });
  // "That's called opportunity cost. It's the ghost tag on every choice." (s10) and the card held to read twice (s11)
  const OPPCARD = t => vocabCard(1340, 250, 'OPPORTUNITY COST', 'the next-best thing you give up when you choose', ICON.ghostTag ? ICON.ghostTag(1) : '', prog(t, OPP - .15, OPP + .35, Ease.lin) * (1 - prog(t, S('s12') - .35, S('s12'), Ease.lin)), { w: 820 });
  cut(THATS - .3, t => {
    const c = cam(t, [[THATS - .3, [690, 590, 1.42]], [S('s12'), [682, 586, 1.47]]], Ease.sine);
    const pt = env(t, GHOST10 - .4, GHOST10 + 1.2, .3, .4), hold = t > S('s11');
    return lab(t, c, {
      g: { look: pt > .3 ? [1, -.5] : [1, -.1], pose: pt > .03 ? 'reach' : 'idle', reach: .7 * pt, smile: .4, headDy: nod(t, OPP + .3, .9, 5) },
      p: { look: hold ? [.2, -.5] : [1, 0], mood: 'wonder' },
      h: { pose: t > OPP && t < S('s11') + 1.5 ? 'tap' : 'clip', mood: hold ? 'wonder' : 'happy', look: hold ? [1, -.4] : undefined },
      b: { mood: hold ? 'worried' : 'happy', look: hold ? [1, -.35] : undefined, pose: hold ? 'think' : 'idle' },
    }) + OPPCARD(t);
  });
  // ───────── s12: a second ghost tag rises over the berry-ade stand: THE KIT... AND YOUR SATURDAY AFTERNOONS ─────────
  cut(S('s12'), t => {
    const c = cam(t, [[S('s12'), [760, 510, 1.6]], [S('s13'), [770, 500, 1.66]]], Ease.sine);
    const up = t > GHOST2 + .2;
    return lab(t, c, { p: { look: up ? [-.6, -.9] : [.3, -.5], mood: up ? 'wonder' : 'happy', gasp: env(t, GHOST2 + .3, GHOST2 + 1.2, .2, .4) }, h: { look: up ? [1, -.7] : undefined, mood: up ? 'gasp' : 'wonder' }, g: { look: [1, -.4] } });
  });
  // ───────── s13: Benny: "So the kit's REAL price isn't five coins. It's five coins plus my whole stand." ─────────
  cut(S('s13'), t => {
    const real = REAL13, five = Wx('s13', ['five', '5'], 0, .4), plus = Wx('s13', ['plus'], 0, .8), stand = Wx('s13', ['stand'], 0, .92);
    const c = cam(t, [[S('s13'), [1368, 560, 1.7]], [S('s14'), [1366, 556, 1.74]]], Ease.sine);
    const row = priceRow(1380, 204, 'THE KIT’S REAL PRICE', [{ kind: 'paper', text: '5 COINS', p: prog(t, five - .15, five + .35, Ease.lin) }, { kind: 'plus', p: prog(t, plus - .15, plus + .2, Ease.lin) }, { kind: 'ghost', text: ['MY STAND'], p: prog(t, plus, plus + .5, Ease.lin) }], prog(t, real - .25, real + .2, Ease.lin), t);
    const drop = t > plus - .2;
    return lab(t, c, {
      b: { pose: drop ? 'idle' : 'think', mood: t > stand - .1 ? 'worried' : drop ? 'surprised' : 'skeptic', look: t > stand - .3 ? [1, -.45] : [1, .05], wilt: .5 * prog(t, stand, stand + .6, Ease.io) },
      h: { look: [-.7, -.05], mood: t > stand ? 'wonder' : 'happy' }, p: { look: [1, -.1], mood: 'wonder' },
    }) + row;
  });
  // ───────── s14: Hazel (to Benny): "And the stand has a ghost tag too. It costs five coins, plus time and work." ─────────
  cut(S('s14'), t => {
    const gh = Wx('s14', ['ghost'], 0, .2), five = Wx('s14', ['five', '5'], 0, .55), time = Wx('s14', ['time'], 0, .8), work = Wx('s14', ['work'], 0, .9);
    const c = cam(t, [[S('s14'), [1282, 600, 2.0]], [S('s15'), [1284, 598, 2.05]]], Ease.sine);
    const pI = (a) => prog(t, a - .15, a + .3, Ease.lin);
    const row = priceRow(1310, 204, 'THE STAND’S REAL PRICE', [{ kind: 'paper', text: '5 COINS', p: pI(five) }, { kind: 'plus', p: pI(time - .1) }, { kind: 'ghost', text: ['TIME'], p: pI(time) }, { kind: 'plus', p: pI(work - .1) }, { kind: 'ghost', text: ['WORK'], p: pI(work) }], prog(t, gh - .3, gh + .15, Ease.lin), t);
    const tp = (t > five - .2 && t < five + .4) || (t > time - .2 && t < time + .35) || (t > work - .2 && t < work + .4);
    return lab(t, c, {
      h: { pose: tp ? 'tap' : 'clip', mood: 'determined', look: [1, -.05], headDy: nod(t, gh, .7, 4) },
      b: { look: [1, .05], mood: t > work ? 'happy' : 'worried', wilt: .5 * (1 - prog(t, work, work + .8, Ease.io)), headDy: nod(t, work + .2, .8, 5) },
      p: { look: [1, -.05], mood: 'wonder' },
    }) + row;
  });
  // ───────── s15–s16: Grandpa: "Every choice has a cost and a benefit..." COST = what you give · BENEFIT = the good you get ─────────
  const COST0 = Wx('s15', ['cost'], 0, .15), BEN0 = Wx('s15', ['benefit'], 0, .3), COST1 = Wx('s15', ['cost'], 1, .55), BEN1 = Wx('s15', ['benefit'], 1, .8);
  const CBout = t => 1 - prog(t, S('s17') - .3, S('s17'), Ease.lin);
  const COSTCARD = t => vocabCard(560, 250, 'COST =', 'what you give', ICON.cost ? ICON.cost(1) : '', prog(t, COST0 - .15, COST0 + .3, Ease.lin) * CBout(t), { w: 640, kicker: '', defP: prog(t, COST1 + .2, COST1 + .7, Ease.lin) });
  const BENCARD = t => vocabCard(1380, 250, 'BENEFIT =', 'the good you get', ICON.benefit ? ICON.benefit(1) : '', prog(t, BEN0 - .15, BEN0 + .3, Ease.lin) * CBout(t), { w: 640, kicker: '', defP: prog(t, BEN1 + .2, BEN1 + .7, Ease.lin) });
  cut(S('s15'), t => {
    const c = cam(t, [[S('s15'), [352, 630, 2.1]], [COST1 - .9, [358, 628, 2.15]], [COST1 + 1.7, [800, 600, 1.2], Ease.io], [S('s16'), [806, 598, 1.22]]], Ease.sine);
    const give = prog(t, COST1 - .3, COST1 + .3, Ease.io) * (1 - prog(t, BEN1 - .5, BEN1 - .1, Ease.io)), get = prog(t, BEN1 - .3, BEN1 + .3, Ease.io);
    return lab(t, c, {
      g: { look: [1, -.05], pose: give + get > .03 ? 'hold' : 'idle', reach: Math.max(give, get), smile: .4, headDy: nod(t, COST0, .7, 5) + nod(t, BEN0, .7, 5) },
      p: { look: [1, .05], mood: 'happy' }, h: { pose: t > COST1 ? 'tap' : 'clip', mood: 'happy' }, b: { mood: t > BEN1 ? 'happy' : 'skeptic' },
    }) + COSTCARD(t) + BENCARD(t);
  });
  cut(S('s16'), t => {
    const c = cam(t, [[S('s16'), [1060, 600, 1.45]], [S('s17'), [1050, 604, 1.48]]], Ease.sine);
    const a = S('s16');
    return lab(t, c, {
      p: { pose: 'think', mood: 'think', look: [.3, -.6], headDy: nod(t, a + 1.2, .8, 4) }, h: { pose: 'tap', look: [1, .3], mood: 'happy' },
      b: { pose: 'think', mood: 'happy', look: [1, -.5], headDy: nod(t, a + .6, .8, 5) }, g: { look: [1, -.1], smile: .5 },
    }) + COSTCARD(t) + BENCARD(t);
  });
  // ───────── s17: the chalkboard fills, side by side: PATH A | PATH B (four chalk beats) ─────────
  cut(S('s17'), t => {
    const c = cam(t, [[S('s17'), [1560, 402, 1.45]], [S('s18'), [1562, 396, 1.48]]], Ease.sine);
    return lab(t, c, {
      h: { look: [t < CHALK[2] ? -.2 : -.7, -1], mood: t > CHALK[3] ? 'happy' : 'wonder', pose: 'clip' },
      b: { look: [t < CHALK[2] ? .3 : -.3, -1], mood: t > CHALK[1] + .3 && t < CHALK[2] ? 'skeptic' : t > CHALK[2] + .3 ? 'excited' : 'happy' },
    });
  });
  // ───────── s18: Sammy: "Ooh! I've had ghost tags! When I picked my scarf, the ghost tag was the swing!" ─────────
  const SPLIT = Wx('s18', ['and'], 0, .6) - .3;
  cut(S('s18'), t => {
    const scarf = Wx('s18', ['scarf'], 0, .3), gh = Wx('s18', ['ghost'], 1, .36), swing = Wx('s18', ['swing'], 0, .42);
    const c = cam(t, [[S('s18'), [748, 610, 2.3]], [SPLIT, [750, 606, 2.32]]], Ease.sine);
    const out = 1 - prog(t, SPLIT - .35, SPLIT, Ease.lin);
    const tags = airTag(545, 520, .5, 'MY SCARF', prog(t, scarf - .15, scarf + .3, Ease.lin) * out, t) + airGhost(850, 500, .55, ['THE SWING'], prog(t, gh - .1, gh + .7, Ease.lin) * out, prog(t, swing - .3, swing + .15, Ease.io), t);
    const sc = env(t, scarf - .3, gh - .1, .2, .25), pr = env(t, swing - .3, SPLIT, .2, .2);
    return lab(t, c, { p: { mood: 'excited', look: t > swing - .4 ? [.6, -.5] : t > scarf - .3 && t < gh ? [-.6, -.3] : [0, 0], pose: pr > .03 ? 'present' : sc > .03 ? 'hold' : 'stand', lift: pr > .03 ? .8 * pr : .5 * sc }, over: tags });
  });
  // "And when I nap all afternoon, the ghost tag is flying practice!" (the last bit sheepish; Grandpa chuckles)
  cut(SPLIT, t => {
    const nap = Wx('s18', ['nap'], 0, .72), gh = Wx('s18', ['ghost'], 2, .8), fly = Wx('s18', ['flying', 'fly'], 0, .88);
    const c = cam(t, [[SPLIT, [598, 620, 1.7]], [S('s19'), [602, 616, 1.72]]], Ease.sine);
    const tags = airTag(545, 520, .56, 'A LONG NAP', prog(t, nap - .15, nap + .3, Ease.lin), t, 5) + airGhost(850, 500, .55, ['FLYING', 'PRACTICE'], prog(t, gh - .1, gh + .7, Ease.lin), prog(t, fly - .3, fly + .15, Ease.io), t);
    const sheep = prog(t, fly - .4, fly + .2, Ease.io);
    return lab(t, c, {
      p: { mood: sheep > .5 ? 'happy' : t > nap - .2 ? 'sleepy' : 'excited', look: sheep > .5 ? [-.4, .5] : [-.2, -.2], blush: sheep * .8, tilt: 8 * sheep, lid: sheep * .25 },
      g: { look: [1, 0], smile: .3 + .4 * sheep, headDy: nod(t, fly + .2, .9, 5), lid: .2 },
      over: tags,
    });
  });
  // ───────── s19: Hazel: "And when I bur— when I put my coins somewhere safe, the ghost tag was... nothing! Nothing at all." ─────────
  cut(S('s19'), t => {
    const bur = Wx('s19', ['bur'], 0, .08), safe = Wx('s19', ['safe'], 0, .35), gh = Wx('s19', ['ghost'], 0, .55), no = Wx('s19', ['nothing'], 0, .72), no2 = Wx('s19', ['nothing'], 1, .88);
    const c = cam(t, [[S('s19'), [1440, 522, 1.5]], [S('s20'), [1410, 506, 1.58]]], Ease.sine);
    const gp = prog(t, gh - .15, gh + .5, Ease.lin) * (1 - prog(t, no - .1, no + .3, Ease.in));
    const tags = airTag(1120, 472, .56, 'SAFE COINS', prog(t, safe - .15, safe + .3, Ease.lin), t, 4) + airGhost(1120, 380, .55, ['?'], gp, 0, t, { faint: .55, mood: 'oo' });
    const mood = t > no2 - .1 ? 'happy' : t > no - .15 ? 'joy' : t > gh - .2 ? 'worried' : t > bur + .3 && t < safe ? 'gasp' : 'happy';
    return lab(t, c, {
      h: { mood, look: t > no2 ? [-.6, .35] : t > gh && t < no ? [.5, -.7] : [1, -.05], pose: t > bur + .3 && t < safe - .2 ? 'gasp' : 'clip', headDy: -nod(t, no, .6, 6) },
      b: { look: [1, .05], mood: 'happy' },
      p: { look: [1, -.05], mood: t > no ? 'happy' : 'wonder' },
      over: tags,
    });
  });
  // ───────── s20: Grandpa Moss looks at Hazel over his spectacles a moment longer than the others (silence) ─────────
  cut(S('s20'), t => {
    const c = cam(t, [[S('s20'), [386, 640, 2.3]], [S('s21'), [404, 636, 2.42]]], Ease.sine);
    return lab(t, c, { g: { look: [1, -.02], peer: prog(t, S('s20') + .1, S('s20') + .6, Ease.io), browLift: .3, lid: .1 }, p: { look: [-.8, -.05], mood: 'happy' } });
  });
  // ───────── s21: "Even "free" things have ghost tags. A free afternoon costs the afternoon." ─────────
  cut(S('s21'), t => {
    const free = Wx('s21', ['free'], 0, .1), gh = Wx('s21', ['ghost'], 0, .3), costs = Wx('s21', ['costs', 'cost'], 0, .8);
    const c = cam(t, [[S('s21'), [580, 630, 1.65]], [S('s22'), [596, 625, 1.7]]], Ease.sine);
    const tags = airTag(430, 500, .5, 'FREE', prog(t, free - .15, free + .3, Ease.lin), t, -4) + airGhost(700, 478, .6, ['THE', 'AFTERNOON'], prog(t, gh - .1, gh + .7, Ease.lin), prog(t, costs - .2, costs + .3, Ease.io), t);
    const palm = env(t, free - .4, gh + .6, .3, .4);
    return lab(t, c, {
      g: { look: [1, -.1], peer: 1 - prog(t, S('s21'), S('s21') + .5, Ease.io), pose: palm > .03 ? 'hold' : 'idle', reach: palm, smile: .3, headDy: nod(t, costs + .3, .9, 5) },
      p: { look: t > costs ? [-.3, -.6] : [1, -.05], mood: t > costs + .2 ? 'wonder' : 'happy' },
      over: tags,
    });
  });
  // ───────── s22: "Want to see someone who looked at both price tags, even the ghost one? Let's count the rings." ─────────
  cut(S('s22'), t => {
    const want = Wx('s22', ['want'], 0, .05), lets = Wx('s22', ["let's", 'lets'], 0, .8);
    const c = cam(t, [[S('s22'), [956, 588, 1.1]], [S('r00'), [962, 580, 1.08]]], Ease.sine);
    const go = t > lets - .2, reach = env(t, lets - .3, S('r00') + 1, .4, .4);
    return lab(t, c, {
      g: { look: [1, -.15], pose: reach > .03 ? 'reach' : 'idle', reach: .6 * reach, smile: .5, headDy: nod(t, want, .8, 4) },
      p: { mood: go ? 'joy' : 'excited', look: [-.2, -.2] },
      h: { mood: go ? 'joy' : 'wonder', look: go ? [1, -.2] : undefined },
      b: { mood: go ? 'excited' : 'happy', pose: go ? 'excited' : 'idle', look: go ? [1, -.2] : undefined },
    });
  });

  // ═════════════════════════════ THE RING WINDOW: The Prince Who Walked Away ═════════════════════════════
  // Grandpa touches the oak, the rings ripple, the knothole glows and opens into a window; the paintings are letterboxed,
  // the kids' reactions are cut in, and the window closes back to the oak. No person is ever shown in the paintings.
  const KNOT = [1030, 570], KNOT_COL = PAL.honeyLit, RING_COL = PAL.honeyLit;
  function oakScene(t, c, inner, o = {}) { return world(c, [[.4, P('oak_back')], [1, P('oak_tree') + SETS.oakLive(t, { rays: o.rays || 0 }) + inner]]); }
  function ringCast(t, o = {}) {
    let s = '';
    s += A('grandpa', t, Object.assign({ x: 600, y: 930, s: .8, pose: 'touch', reach: prog(t, S('r00') - .2, S('r00') + 1, Ease.io), look: [.6, -.3], lid: .3 }, o.g || {}));
    s += A('hazel', t, Object.assign({ x: 1250, y: 935, s: .95, f: -1, pose: 'clip', look: [1, -.3], mood: 'wonder' }, o.h || {}));
    s += A('benny', t, Object.assign({ x: 1430, y: 940, s: .9, f: -1, pose: 'idle', look: [1, -.4], mood: 'surprised' }, o.b || {}));
    s += A('sammy', t, Object.assign({ x: 1110, y: 935, s: 1, f: -1, pose: 'stand', look: [1, -.6], mood: 'wonder' }, o.p || {}));
    if (o.glow > 0) s += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="700" ry="520" fill="url(#stGlow)" opacity="${f2(o.glow * .5)}"/>`;
    return s;
  }
  const knotLight = (g = 1) => g <= 0 ? '' : `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="70" ry="88" fill="${KNOT_COL}" opacity="${f2(g)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="260" ry="300" fill="url(#stGlow)" opacity="${f2(g)}"/>`;
  // the kids at the glowing window, lit by it (a reaction shot inside the letterbox; no darkening veil)
  function windowReaction(t, c, o = {}, ui = '') { return oakScene(t, c, ringCast(t, Object.assign({ glow: 1 }, o)) + knotLight(1), { rays: 1 }) + ui + FX.letterbox(1); }
  // the paintings: plate + its live layer in one camera (kept inside the painting), letterboxed by the caller
  const inPaint = c => { const z = Math.max(1, c[2]); return [clamp(c[0], 960 / z, 1920 - 960 / z), clamp(c[1], 430 / z, 1080 - 430 / z), z]; };
  const FO = RW.e6FOCUS;
  const HE = Wx('r05', ['he'], 0, .5), CUP = SX('e6_cup_down', 'r10', 1.0), STEPS = SX('e6_sand_steps', 'r10', 2.8);
  // a feather fan on its stand by the banquet (the servants, told with an object)
  function fan(t) {
    const x = 1300, y0 = 1004, top = 706, sw = Math.sin(t * .9) * 1.5;
    let g = `<ellipse cx="${x + 10}" cy="${y0 + 4}" rx="46" ry="8" fill="#6a4a30" opacity=".2"/><path d="M${x} ${y0}V${top}" stroke="#a8742e" stroke-width="10" stroke-linecap="round"/><path d="M${x + 3} ${y0}V${top}" stroke="#8a5a20" stroke-width="4"/>`;
    g += `<path d="M${x - 30} ${y0}H${x + 30}" stroke="#8a5a20" stroke-width="12" stroke-linecap="round"/>`;
    let fe = '';
    for (let i = 0; i < 9; i++) {
      const a = (-80 + i * 20) * Math.PI / 180, L = 112, s1 = Math.sin(a), c1 = Math.cos(a);
      fe += `<path d="M0 0L${f1(s1 * L - c1 * 17)} ${f1(-c1 * L - s1 * 17)}Q${f1(s1 * (L + 30))} ${f1(-c1 * (L + 30))} ${f1(s1 * L + c1 * 17)} ${f1(-c1 * L + s1 * 17)}Z" fill="${i % 2 ? '#fbf6ea' : '#efe4cc'}"/>`;
      fe += `<path d="M0 0L${f1(s1 * (L + 18))} ${f1(-c1 * (L + 18))}" stroke="#e2d2b0" stroke-width="2"/>`;
    }
    fe += `<path d="M-24 6Q0 -22 24 6Z" fill="${PAL.gold}"/><circle cy="-2" r="6" fill="#4f6a86"/>`;
    return g + `<g transform="translate(${x} ${top}) rotate(${f2(sw)})">${fe}</g>`;
  }
  // a small woven basket among the reeds of the Nile (r03: "born a Hebrew, a son of slaves"), glowing softly
  function basket(t, glow) {
    const bob = Math.sin(t * 1.6) * 3, rot = Math.sin(t * 1.1) * 2;
    let g = '';
    for (let i = 0; i < 2; i++) { const a = (t * .45 + i * .5) % 1; g += `<ellipse cx="0" cy="20" rx="${f1(70 + a * 70)}" ry="${f1(8 + a * 7)}" fill="none" stroke="#e4f4f8" stroke-width="2.5" opacity="${f2(.6 * (1 - a))}"/>`; }
    const body = 'M-62 -6Q-60 22 0 24Q60 22 62 -6Z', lid = 'M-58 -6Q-50 -30 0 -32Q50 -30 58 -6Z';
    g += `<ellipse cx="0" cy="18" rx="66" ry="9" fill="#4f8fa6" opacity=".45"/>` + fill(body, '#c99a5a') + split(body, rect(-70, 8, 140, 30), '#a87a44');
    g += [-40, -20, 0, 20, 40].map(x => `<path d="M${x} -4Q${x + 4} 10 ${x} 22" stroke="#8a5f32" stroke-width="3" fill="none" opacity=".7"/>`).join('');
    g += fill(lid, '#d9ad6a') + split(lid, rect(-60, -14, 120, 10), '#b98a4e') + `<path d="M-58 -6H58" stroke="#5a3a1c" stroke-width="4"/>`;
    g += [-30, 0, 30].map(x => `<path d="M${x - 10} -24Q${x} -14 ${x + 10} -24" stroke="#a87a44" stroke-width="3" fill="none"/>`).join('');
    const halo = glow > 0 ? `<ellipse cx="840" cy="610" rx="170" ry="110" fill="url(#stGlow)" opacity="${f2(.7 * glow)}"/>` : '';
    return halo + `<g transform="translate(840 ${f1(624 + bob)}) rotate(${f2(rot)})">${g}</g>`;
  }
  const ledgeO = t => ({ set: clamp((t - (CUP - .8)) / 1.0), ring: prog(t, CUP + .2, CUP + .9, Ease.lin), clink: t - CUP });
  const gateO = t => ({ steps: clamp((t - STEPS + .2) / 3.6), warm: lerp(.35, 1, prog(t, STEPS, S('r11') + .3, Ease.io)) });
  const PAINT = {
    palace: t => P('rw_e6palace') + fan(t) + RW.e6PalaceLive(t, {}),
    brick: t => P('rw_e6brick') + RW.e6BrickLive(t, { steps: t < S('r07') ? prog(t, HE, S('r06') + 1.0, Ease.lin) : 1 }),
    ledge: t => P('rw_e6ledge') + RW.e6LedgeLive(t, ledgeO(t)),
    gate: t => P('rw_e6gate') + RW.e6GateLive(t, gateO(t)),
    illum: t => P('rw_illum') + RW.illuminatedLive(t) + veil(.12),   // the page's gold border measured 1.2 % neon: the cream veil
  };
  const paint = (t, name, c, extra = '') => world(inPaint(c), [[1, PAINT[name](t) + extra]]);
  const VERSE_TOP = 262;
  const verse = (text, ref, p, hl, o = {}) => FX.verse(960, o.y || VERSE_TOP, o.w || 1500, text, ref, p, hl, { size: o.size || 44 });
  const starAt = (c, q, k, dx = 0, dy = 0) => { if (k <= 0) return ''; const s = toScr(inPaint(c), q); return FX.star(s[0] + dx, s[1] + dy, 20 * k, k, '#fffbe8'); };

  // ───────── r00: Grandpa lays his hand on the bark; the rings ripple; the knothole glows ─────────
  trans(S('r00'), 'fade', 1.0);
  const RIP = [SX('ripple', 'r00', .4), SX('ripple', 'r00', 1.6)], RGLOW = SX('glow', 'r00', 2.2);
  cut(S('r00'), t => {
    const glow = prog(t, RGLOW - .1, RGLOW + 1.1, Ease.sine);
    let inner = ringCast(t, { glow, h: { mood: 'wonder', look: [1, -.4] } });
    RIP.forEach((r0, j) => { for (let k = 0; k < 3 - j; k++) { const a = t - r0 - k * .35; if (a < 0 || a > 2.6) continue; const r = 30 + a * 260; inner += `<ellipse cx="880" cy="${KNOT[1] + 40}" rx="${f1(r)}" ry="${f1(r * 1.2)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(8 * (1 - a / 2.6))}" opacity="${f2(.8 * (1 - a / 2.6))}"/>`; } });
    if (glow > 0) inner += `<ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(58 + glow * 6)}" ry="${f1(74 + glow * 6)}" fill="${KNOT_COL}" opacity="${f2(glow)}"/><ellipse cx="${KNOT[0]}" cy="${KNOT[1]}" rx="${f1(160 + glow * 80)}" ry="${f1(190 + glow * 80)}" fill="url(#stGlow)" opacity="${f2(glow * .9)}"/>`;
    const c = cam(t, [[S('r00'), [900, 640, 1.2]], [En('r00'), [980, 600, 1.4]]], Ease.sine);
    return oakScene(t, c, inner, { rays: .6 }) + FX.segCard('The Ring Window', 'The Prince Who Walked Away', prog(t, S('r00') + .2, S('r00') + 2.9, Ease.lin));
  });
  // ───────── r01: "Some rings show a sudden change: a lightning scar, a fire mark." (his claws trace the dark scar) ─────────
  function forelegV2() {
    const { poly } = GEO, SK = '#aaa47c', LIT = '#bfba93', DKC = '#8b8562', NAIL = '#efe4c8', NAILDK = '#d6c6a1';
    const leg = 'M-124 900L-120 260C-130 120 -100 10 -70 -60L80 -60C100 10 120 120 120 260L126 900Z', paw = 'M-80 -56C-70 -110 70 -110 84 -56Z';
    let g = fill(leg, SK) + split(leg, poly([[30, -70], [140, -70], [150, 910], [50, 910]]), DKC) + split(leg, poly([[-140, -70], [-80, -70], [-110, 910], [-140, 910]]), LIT);
    g += [[-50, 40], [20, 10], [70, 70], [-30, 130], [50, 150], [-80, 200], [20, 220], [-40, 300], [60, 330]].map(([x, y]) => `<path d="M${x - 26} ${y} q26 -22 52 0 q-26 22 -52 0z" fill="${LIT}"/><path d="M${x - 26} ${y} q26 22 52 0 q-26 10 -52 0z" fill="${DKC}" opacity=".7"/>`).join('');
    g += fill(paw, '#a29c74') + split(paw, poly([[-90, -78], [90, -78], [90, -50], [-90, -50]]), DKC);
    g += [-44, 0, 44].map(x => fill(`M${x - 14} -96 L${x} -136 L${x + 14} -96Z`, NAIL) + fill(`M${x} -136 L${x + 14} -96 L${x + 4} -96Z`, NAILDK)).join('');
    return g;
  }
  const OPEN = Wx('r01', ['palace'], 0, .85) - .55;      // "...to a palace by the Nile": the knothole opens
  cut(S('r01'), t => {
    const sud = Wx('r01', ['sudden'], 0, .1), scar = Wx('r01', ['scar'], 0, .25), fire = Wx('r01', ['fire'], 0, .33), lets = Wx('r01', ["let's", 'lets'], 0, .45);
    const c = cam(t, [[S('r01'), [900, 560, 1.0]], [lets - .2, [960, 548, 1.1]], [OPEN, [1040, 520, 1.25]]], Ease.sine);
    const sp = lerp(.35, 1, prog(t, sud - .3, scar + .2, Ease.io)), glow = .7 * env(t, scar - .3, fire + 1.2, .3, .6);
    let inner = P('bark') + RW.barkLive(t, S('r01') - .2, .55 + .25 * prog(t, S('r01'), OPEN)) + veil(.06) + RW.e6Scar(t, sp, { glow });
    // soft time rings sweep inward as he counts back (timesweep sfx)
    const ts = SX('timesweep', 'r01', 5.6);
    for (let k = 0; k < 4; k++) { const a = t - ts - k * .22; if (a < 0 || a > 1.6) continue; inner += `<ellipse cx="1040" cy="528" rx="${f1(900 - a * 360)}" ry="${f1(1000 - a * 400)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(14 * (1 - a / 1.6))}" opacity="${f2(.45 * (1 - a / 1.6))}"/>`; }
    // Grandpa's scaly foreleg reaches in from below; the claws trace the scar upward, then draw back on "Let's count back"
    const tr = prog(t, sud - .2, fire + .4, Ease.io), ang = (160 + 38 * tr) * Math.PI / 180;
    const tip = [1040 + Math.cos(ang) * 352, 528 + Math.sin(ang) * 352 * 1.16];
    const away = (1 - prog(t, S('r01') - .3, S('r01') + .9, Ease.out)) + prog(t, lets - .4, lets + .7, Ease.in);
    if (away < 1) inner += `<g transform="translate(${f1(tip[0] - 88 - away * 300)} ${f1(tip[1] + 153 + away * 560)}) rotate(30) scale(1.3)">${forelegV2()}</g>`;
    const lp = show(t, sud - .2, lets - .2, .35);
    return world(c, [[1, inner]]) + nameTag(560, 250, 'a sudden change', lp, toScr(c, [712, 470])) + FX.vignette(.7);
  });
  // ───────── r01 end → r02: the knothole becomes a window onto the palace by the Nile ─────────
  cut(OPEN, t => {
    const lt = t - OPEN, p = clamp(lt / 2.6), k = lerp(1.25, 2.6, Ease.in(p));
    const pc0 = cam(t, [[OPEN, [900, 600, 1.25]], [OPEN + 2.6, [920, 590, 1.1]], [S('r03'), [960, 566, 1.15]]], Ease.sine);
    let s = '';
    const gl = env(t, SX('glint', 'r02', 2.6) - .1, SX('glint', 'r02', 2.6) + .8, .15, .5);
    const pic = paint(t, 'palace', pc0) + starAt(pc0, FO.palace.cup, gl, 30, -30);
    if (p < 1) {
      s += world([1040, 520, k], [[1, P('bark') + RW.barkLive(t, null, .9) + veil(.06) + RW.e6Scar(t, 1, {})]]);
      const rx = lerp(200, 1500, Ease.in(p)) * k / 1.25 * .52, ry = lerp(245, 1500, Ease.in(p)) * k / 1.25 * .52, id = uid('c6win');
      s += `<clipPath id="${id}"><ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath><g clip-path="url(#${id})">${pic}</g>`;
      s += `<ellipse cx="960" cy="540" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${RING_COL}" stroke-width="${f1(26 * (1 - p) + 4)}" opacity=".9"/>`;
    } else s += pic;
    return s + placeCard('Egypt', 'a palace by the Nile', show(t, S('r02') + .3, S('r03') - .4)) + FX.letterbox(prog(lt, 1.6, 3.4, Ease.io));
  });
  // ───────── r03: "Moses was born a Hebrew, a son of slaves." (a woven basket among the reeds) ─────────
  const BUT3 = Wx('r03', ['but'], 0, .35), GOLD = Wx('r03', ['gold'], 0, .6), FEAST = Wx('r03', ['feast'], 0, .7), SERV = Wx('r03', ['servant'], 0, .78), ALL3 = Wx('r03', ['all'], 0, .88);
  cut(S('r03'), t => {
    const c = cam(t, [[S('r03'), [800, 604, 1.6]], [BUT3 - .3, [836, 612, 1.7]]], Ease.sine);
    return paint(t, 'palace', c, basket(t, show(t, S('r03') + .2, BUT3, .6))) + FX.letterbox(1);
  });
  // "But he was raised in Pharaoh's palace as the son of Pharaoh's daughter." (the camera glides to the empty thrones)
  cut(BUT3 - .3, t => {
    const c = cam(t, [[BUT3 - .3, [760, 700, 1.4]], [GOLD - .4, [619, 790, 1.55]]], Ease.io);
    return paint(t, 'palace', c) + FX.letterbox(1);
  });
  // "Gold. Feasts. Servants. All the treasures of Egypt." (the cup, the banquet, the feather fan; then the whole hall)
  cut(GOLD - .4, t => {
    const c = cam(t, [[GOLD - .4, [640, 793, 1.5]], [SERV + .5, [1280, 790, 1.5]], [ALL3 - .1, [1270, 772, 1.46]], [En('r03') + .4, [960, 580, 1.04]]], Ease.io);
    const out = 1 - prog(t, ALL3 + .9, ALL3 + 1.3, Ease.lin), chip = a => prog(t, a - .12, a + .3, Ease.lin) * out;
    const g3 = SX('glint', 'r03', 9.4), pl = SX('e6_platter', 'r03', 10.4);
    let ex = starAt(c, FO.palace.cup, env(t, g3 - .1, g3 + .8, .15, .5), 30, -30);
    const tp = toScr(inPaint(c), FO.palace.table);
    if (t > pl - .1 && t < pl + 1.4) ex += FX.sparkles(t, tp[0], tp[1] - 40, 110, 5, 67, PAL.honeyLit);
    const ui = tag(560, 240, 'Gold', chip(GOLD), { size: 44, col: PAL.ochreDk }) + tag(960, 240, 'Feasts', chip(FEAST), { size: 44, col: PAL.coral }) + tag(1360, 240, 'Servants', chip(SERV), { size: 44, col: C.frame });
    return paint(t, 'palace', c) + ex + ui + FX.letterbox(1);
  });
  // ───────── r04: Benny: "Okay, that's way better than five hundred coins." → r05: "And then the Bible says..." ─────────
  cut(S('r04'), t => {
    const five = Wx('r04', ['five', '500'], 0, .6), r5 = S('r05');
    const c = cam(t, [[S('r04'), [1060, 770, 1.3]], [r5 - .2, [1010, 770, 1.3]], [HE - .4, [980, 776, 1.33]]], Ease.sine);
    const coin = env(t, five - .1, r5 + .7, .2, .4), g5 = t > r5 - .1;
    return windowReaction(t, c, {
      b: { pose: t < five - .35 ? 'whistle' : 'idle', mood: t < five - .2 ? 'surprised' : 'excited', coinEyes: coin, look: g5 ? [1, -.05] : [1, -.4] },
      p: { look: g5 ? [1, -.2] : [-.8, -.1], mood: 'happy' }, h: { look: g5 ? [1, -.2] : [-.7, -.1], mood: 'happy' },
      g: { look: g5 ? [.9, -.25] : [1, -.05], smile: t < r5 + .4 ? .5 : .1, headDy: nod(t, r5 + .1, .8, 5) },
    });
  });
  // ───────── r05–r06: "he went out unto his brethren, and looked on their burdens." (Exodus 2:11): the brickyard ─────────
  cut(HE - .4, t => {
    const c = cam(t, [[HE - .4, [760, 760, 1.3]], [S('r06') + 2.5, [1000, 744, 1.42]]], Ease.sine);
    const vp = prog(t, HE - .45, HE - .05, Ease.lin) * (1 - prog(t, S('r06') + 1.6, S('r06') + 2.3, Ease.lin)), hl = sung(t, 'r05', 'he', 11);
    return paint(t, 'brick', c) + verse('“…he went out unto his brethren, and looked on their burdens.”', 'Exodus 2:11', vp, hl) + FX.letterbox(1);
  });
  // the line of footprints stops at the edge of the yard, as if someone stood there a long while, watching; then the donkey
  cut(S('r06') + 2.5, t => {
    const a = S('r06') + 2.5;
    const c = cam(t, [[a, [890, 820, 1.75]], [a + .9, [896, 818, 1.76]], [S('r07') + .1, [1290, 770, 1.6]]], Ease.io);
    return paint(t, 'brick', c) + FX.letterbox(1);
  });
  // ───────── r07: "Many years later, the book of Hebrews explained Moses' choice:" (listening) ─────────
  const BY = Wx('r07', ['by'], 0, .25), CHOOSING = Wx('r07', ['choosing'], 0, .62);
  cut(S('r07'), t => {
    const c = cam(t, [[S('r07'), [1240, 800, 1.9]], [BY - .4, [1236, 796, 1.96]]], Ease.sine);
    return windowReaction(t, c, { h: { mood: 'wonder', look: [1, -.35], pose: 'hug' }, p: { look: [1, -.5], mood: 'wonder' }, b: { look: [1, -.4], mood: 'happy', pose: 'think' }, g: { look: [.9, -.25] } });
  });
  // "By faith Moses, when he was come to years, refused to be called the son of Pharaoh's daughter;" (the empty thrones)
  cut(BY - .4, t => {
    const c = cam(t, [[BY - .4, [720, 770, 1.35]], [CHOOSING - .4, [760, 750, 1.4]]], Ease.sine);
    return paint(t, 'palace', c) + verse('“By faith Moses, when he was come to years, refused to be called the son of Pharaoh’s daughter;”', 'Hebrews 11:24', prog(t, BY - .45, BY - .05, Ease.lin), sung(t, 'r07', 'by', 18)) + FX.letterbox(1);
  });
  // "Choosing rather to suffer affliction with the people of God, than to enjoy the pleasures of sin for a season." (brickyard)
  cut(CHOOSING - .4, t => {
    const c = cam(t, [[CHOOSING - .4, [1120, 760, 1.3]], [S('r08'), [1200, 742, 1.38]]], Ease.sine);
    return paint(t, 'brick', c) + verse('“Choosing rather to suffer affliction with the people of God, than to enjoy the pleasures of sin for a season.”', 'Hebrews 11:25', prog(t, CHOOSING - .45, CHOOSING - .05, Ease.lin), sung(t, 'r07', 'choosing', 20)) + FX.letterbox(1);
  });
  // ───────── r08–r09: Sammy: "He gave up the PALACE?" / "He looked at both price tags." ─────────
  const EGYPT = Wx('r09', ['egypt'], 0, .2), HEB = Wx('r09', ['hebrews'], 0, .35), HIS = Wx('r09', ['his'], 0, .75);
  cut(S('r08'), t => {
    const pal = Wx('r08', ['palace'], 0, .6), r9 = S('r09'), tags9 = Wx('r09', ['tags', 'tag'], 0, .1);
    const c = cam(t, [[S('r08'), [860, 800, 1.45]], [EGYPT - .3, [872, 798, 1.5]]], Ease.sine);
    const g9 = t > r9 - .1;
    return windowReaction(t, c, {
      p: { mood: g9 ? 'wonder' : t > pal - .15 ? 'excited' : 'wonder', gasp: env(t, pal - .1, pal + .8, .15, .3), look: g9 ? [1, -.15] : [1, -.45], pose: t > pal - .2 && t < r9 + .3 ? 'raise' : 'stand', coin: false, lift: .8 },
      g: { look: g9 ? [1, .05] : [.8, -.2], smile: g9 ? .45 : .1, headDy: nod(t, tags9, .8, 5), lid: .2 },
      h: { look: [1, -.2], mood: 'wonder' }, b: { look: [1, -.2], mood: 'surprised' },
    });
  });
  // "Egypt's treasure was real, but only "for a season."" (the golden cup)
  cut(EGYPT - .3, t => {
    const only = Wx('r09', ['only'], 0, .28);
    const c = cam(t, [[EGYPT - .3, [560, 800, 1.7]], [HEB - .4, [566, 806, 1.78]]], Ease.sine);
    const hg = ICON.hourglass ? `<g transform="scale(.62)">${ICON.hourglass(1)}</g>` : '';
    return paint(t, 'palace', c) + starAt(c, FO.palace.cup, env(t, EGYPT + .2, EGYPT + 1.1, .2, .5), 30, -30) + tag(1240, 300, 'only “for a season”', show(t, only - .15, HEB - .5, .3), { size: 42, icon: hg, col: PAL.ochreDk }) + FX.letterbox(1);
  });
  // "Hebrews says he was "Esteeming the reproach of Christ greater riches than the treasures in Egypt."" (the whole hall)
  cut(HEB - .4, t => {
    const c = cam(t, [[HEB - .4, [960, 640, 1.06]], [HIS - .3, [960, 620, 1.12]]], Ease.sine);
    return paint(t, 'palace', c) + verse('“Esteeming the reproach of Christ greater riches than the treasures in Egypt.”', 'Hebrews 11:26', prog(t, HEB - .45, HEB + .1, Ease.lin), sung(t, 'r09', 'esteeming', 12)) + FX.letterbox(1);
  });
  // "His choice pointed ahead to Jesus, and to a reward that lasts forever." (warm faces at the window)
  cut(HIS - .3, t => {
    const jesus = Wx('r09', ['jesus'], 0, .85), ever = Wx('r09', ['forever', 'ever'], 0, .95);
    const c = cam(t, [[HIS - .3, [1150, 800, 1.5]], [S('r10'), [1140, 796, 1.56]]], Ease.sine);
    const warm = t > jesus - .1;
    return windowReaction(t, c, {
      glow: 1.2, h: { mood: warm ? 'happy' : 'wonder', look: [1, -.35], pose: warm ? 'hug' : 'clip' }, p: { mood: warm ? 'happy' : 'wonder', look: [1, -.45] },
      b: { mood: 'happy', look: [1, -.4], headDy: nod(t, ever, .8, 4) }, g: { look: [.9, -.2], smile: warm ? .6 : .2 },
    });
  });
  // ───────── r10: the golden cup is set down on the marble ledge (clink), the royal ring beside it ─────────
  cut(S('r10'), t => {
    const c = cam(t, [[S('r10'), [960, 600, 1.15]], [STEPS - .15, [990, 640, 1.3]]], Ease.sine);
    return paint(t, 'ledge', c) + FX.letterbox(1);
  });
  // footprints lead out through the palace gate toward the humble tents; the light ahead is warmer (sand steps)
  cut(STEPS - .15, t => {
    const c = cam(t, [[STEPS - .15, [960, 640, 1.04]], [S('r11') + .2, [960, 600, 1.2]]], Ease.sine);
    return paint(t, 'gate', c) + FX.letterbox(1);
  });
  // ───────── r11: Benny, quietly: "So he picked the harder road on purpose?" ─────────
  cut(S('r11'), t => {
    const pur = Wx('r11', ['purpose', 'on'], 0, .7);
    const c = cam(t, [[S('r11'), [1400, 800, 2.0]], [S('r12'), [1396, 796, 2.06]]], Ease.sine);
    return windowReaction(t, c, {
      b: { pose: 'think', mood: 'surprised', lids: .3, look: t > pur - .3 ? [1, -.1] : [1, -.45] },
      h: { look: [-.7, -.1], mood: 'wonder' }, p: { look: [-.8, -.2], mood: 'wonder' }, g: { look: [1, -.1] },
    });
  });
  // ───────── r12: "Because he could see the ghost tag on the palace: everything that really mattered." ─────────
  cut(S('r12'), t => {
    const gh = Wx('r12', ['ghost'], 0, .3), ev = Wx('r12', ['everything', 'every'], 0, .7);
    const c = cam(t, [[S('r12'), [960, 600, 1.04]], [S('r13') + .5, [960, 580, 1.12]]], Ease.sine);
    const g = PROP.ghostPriceTag({ x: 960, y: 330, s: 1.25, t, p: prog(t, gh - .2, gh + .9, Ease.lin), turn: prog(t, ev - .25, ev + .3, Ease.io), text: ['EVERYTHING', 'THAT REALLY', 'MATTERED'], oo: 0, mood: 'smile' });
    return paint(t, 'palace', c, g) + FX.letterbox(1);
  });
  // ───────── r13–r15: the memory verse glows in golden script (Joshua 24:15), lit word by word; then what it means ─────────
  const VERSE = '…choose you this day whom ye will serve; …but as for me and my house, we will serve the LORD.';
  const CHOOSE14 = Wx('r14', ['choose'], 0, .35), MEANS = Wx('r15', ['means', 'mean'], 0, .05), AND15 = Wx('r15', ['and'], 0, .6);
  const CLOSE = AND15 - .3;
  function page(t, p, hl, m) {
    const T = RW.ILLUM.text;
    let s = m < 1 ? `<g opacity="${f2(1 - m)}">${RW.illuminatedText({ text: VERSE, ref: 'Joshua 24:15', p, hl, size: 60 })}</g>` : '';
    if (m > 0) s += `<g opacity="${f2(m)}">` + ['Every day we choose', 'who we’ll follow.'].map((l, i) => txt(T.x + T.w / 2, T.y + T.h / 2 - 18 + i * 88, l, { size: 66, font: 'Nunito', weight: 900, fill: C.title, stroke: false, max: T.w - 40 })).join('') + `</g>`;
    return s;
  }
  trans(S('r13'), 'fade', 1.0);
  cut(S('r13'), t => {
    const p = prog(t, S('r13') + .4, S('r13') + 2.0, Ease.lin), hl = sung(t, 'r14', 'choose', 20), m = prog(t, MEANS - .3, MEANS + .3, Ease.lin);
    const c = cam(t, [[S('r13'), [960, 540, 1.0]], [CHOOSE14 - 1.0, [968, 537, 1.03]], [CHOOSE14 + 2.2, [1080, 520, 1.2], Ease.io], [CLOSE, [1076, 522, 1.25]]], Ease.sine);
    const sh = SX('shimmer', 'r13', .6);
    const sp = t > sh - .1 && t < sh + 1.6 ? FX.sparkles(t, 1080, 500, 380, 7, 29, PAL.honeyLit) : '';
    return paint(t, 'illum', c, page(t, p, hl, m)) + sp + FX.letterbox(1);
  });
  // the close: the page dissolves into the oak under a soft swirl of golden petals; the letterbox lifts.
  // "And my family and I choose God."
  const oakEnd = (t, c) => {
    const lt = t - CLOSE, rel = prog(t, CLOSE + 1.2, CLOSE + 2.0, Ease.io), god = Wx('r15', ['god'], 0, .92);
    return oakScene(t, c, ringCast(t, {
      glow: 1 - prog(lt, .9, 2.2), g: { pose: 'touch', reach: 1 - rel, look: [1, -.05], lid: .2, smile: .6, headDy: nod(t, god - .1, .9, 6) },
      p: { mood: 'happy', look: [1, -.1] }, h: { mood: t > god ? 'happy' : 'wonder', look: [1, -.1] }, b: { mood: 'happy', look: [1, -.1] },
    }) + knotLight(1 - prog(lt, .9, 2.0)), { rays: 1 - prog(lt, .9, 2.2) });
  };
  cut(CLOSE, t => {
    const lt = t - CLOSE, x = prog(lt, .45, 1.15, Ease.io);
    const c = cam(t, [[CLOSE + .5, [960, 660, 1.2]], [S('r16') + .2, [930, 700, 1.32]]], Ease.sine);
    let s = '';
    if (x < 1) s += paint(t, 'illum', [1076, 522, 1.25 + lt * .04], page(t, 1, 1, 1));
    if (x > 0) s += x < 1 ? `<g opacity="${f2(x)}">${oakEnd(t, c)}</g>` : oakEnd(t, c);
    const pp = lt < .8 ? clamp(lt / .8) : 1 - clamp((lt - .8) / 1.0);
    if (pp > 0) s += `<g opacity=".55">${RW.petals(pp)}</g>`;
    return s + FX.letterbox(1 - prog(lt, 1.0, 2.0, Ease.io));
  });
  // ───────── r16: the Virtue Spotlight: WISDOM (the kicker drawn as a ribbon at full size) ─────────
  function spotRibbon(x, y, p) {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p)), str = 'VIRTUE SPOTLIGHT', size = fitSize(str, 420, 34, 'Nunito', 900, 2), w = textW(str, size, 'Nunito', 900, 2) + 90, h = 66, y0 = 172;
    const band = `M${f1(-w / 2)} ${y0 - h / 2}H${f1(w / 2)}V${y0 + h / 2}H${f1(-w / 2)}Z`;
    const tail = sd => `M${f1(sd * (w / 2 - 20))} ${y0 - h / 2 + 14}H${f1(sd * (w / 2 + 50))}L${f1(sd * (w / 2 + 28))} ${y0 + 8}L${f1(sd * (w / 2 + 50))} ${y0 + h / 2 + 14}H${f1(sd * (w / 2 - 20))}Z`;
    let s = fill(tail(-1), '#4a2a18') + fill(tail(1), '#4a2a18');
    s += `<path d="${band}" fill="${C.shadow}" opacity=".25" transform="translate(5 7)"/>` + fill(band, C.brown) + split(band, rect(-w / 2, y0, w, h / 2 + 2), '#4a2a18');
    s += `<path d="M${f1(-w / 2 + 10)} ${y0 - h / 2 + 7}H${f1(w / 2 - 10)}M${f1(-w / 2 + 10)} ${y0 + h / 2 - 7}H${f1(w / 2 - 10)}" stroke="${PAL.ochreLit}" stroke-width="2" stroke-dasharray="0.1 8" stroke-linecap="round"/>`;
    s += txt(0, y0 + size * .36, str, { size, font: 'Nunito', weight: 900, fill: C.cream, stroke: false, ls: 2 });
    return `<g transform="translate(${x} ${y}) scale(${f2(k)})">${s}</g>`;
  }
  cut(S('r16'), t => {
    const c = cam(t, [[S('r16'), [990, 600, 1.12]], [S('b00') + .3, [980, 590, 1.06]]], Ease.sine);
    const bp = prog(t, S('r16') + .2, S('r16') + .8, Ease.lin);
    return oakScene(t, c, ringCast(t, { glow: 0, g: { pose: 'hold', reach: 1, look: [1, -.1], lid: .2, smile: .6 }, h: { mood: 'joy', look: [1, -.2] }, p: { mood: 'joy', look: [1, -.3] }, b: { mood: 'happy', look: [1, -.3] } })) +
      FX.badge(960, 430, '', 'WISDOM', bp, t) + spotRibbon(960, 430, bp);
  });
})();
