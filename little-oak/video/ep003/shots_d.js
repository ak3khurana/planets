// EP003 Part D: Act Two "Open Hands" (b00-b31) and The Owl's Deep Dive "Good Servant, Bad Master" (o00-o15).
// Style 2 only (style 1 shows the base fallback cut). Every cut lies in [S('b00'), S('k00')).
(function () {
  'use strict';
  if (!STYLE_V2 || !SETS.e3) return;
  const E3 = SETS.e3, PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, coin = STYLE.coin;
  const CREAM = PAL.milk, INK = PAL.ink, BROWN = '#4e2f22', TEAL = '#38636b', TERRA = PAL.vermDk, SAGE = PAL.mossDk, SHD = '#3a2117';
  const SEAT = E3.at.stump.seat;

  // ───────── small kit ─────────
  const ramp = (t, a, d = .5, e = Ease.io) => prog(t, a, a + d, e);
  const scr = (c, x, y) => [960 + (x - c[0]) * c[2], 540 + (y - c[1]) * c[2]];
  const arcPt = (p, a, b, h) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p) - h * 4 * p * (1 - p)];
  const gT = (x, y, s, inner, rot, sy) => `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${f2(rot)})` : ''}${sy !== undefined ? ` scale(${f2(s)} ${f2(sy)})` : (s !== 1 ? ` scale(${f2(s)})` : '')}">${inner}</g>`;
  const clipG = (d, inner, rule) => { const id = uid('dcl'); return `<clipPath id="${id}"><path d="${d}"${rule ? ' clip-rule="evenodd"' : ''}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const opG = (o, inner) => o >= .999 ? inner : o <= .001 ? '' : `<g opacity="${f2(o)}">${inner}</g>`;
  const T = (x, y, s, o = {}) => txt(x, y, s, Object.assign({ font: 'Nunito', weight: 900, fill: INK }, o, { stroke: false }));
  const camIn = (c, box) => { const hw = 960 / c[2], hh = 540 / c[2]; return [clamp(c[0], box.x + hw, box.x + box.w - hw), clamp(c[1], box.y + hh, box.y + box.h - hh), c[2]]; };
  const sfxAt = (name, after, dflt) => { const e = (TL.sfx || []).find(x => x.name === name && x.t >= after - .01); return e ? e.t : dflt; };
  const noShadow = s => s.replace(/<ellipse[^>]*fill="url\(#stShadow\)"[^>]*\/>/g, '');
  const shadowE = (x, y, rx, ry, op = .45) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#stShadow)" opacity="${op}"/>`;
  const heartD = 'M0 9C-13 0 -13 -10 -5.5 -10C-2 -10 0 -7 0 -4.5C0 -7 2 -10 5.5 -10C13 -10 13 0 0 9Z';
  const heart = (x, y, s, col = PAL.coral, op = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})" opacity="${f2(op)}"><path d="${heartD}" fill="${col}"/><path d="M-6 -6Q-9 -3 -7 1" stroke="${lit(col, .35)}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const crownedCoin = (x, y, r, k = 1) => coin(x, y, r) + (k > 0 ? gT(x, y - r * 1.05 - 18 * (1 - k), r / 44 * popScale(k), ICON.crown(.5)) : '');
  const sprout = (x, y, s) => gT(x, y, s, `<path d="M0 0Q-2 -30 0 -52" stroke="${PAL.mossDk}" stroke-width="6" fill="none" stroke-linecap="round"/>` + GEO.leaf(-14, -50, .8, -60, PAL.sage) + GEO.leaf(14, -56, .8, 50, PAL.sageLit) + `<path d="M-26 2H26" stroke="${PAL.wood}" stroke-width="6" stroke-linecap="round"/>`);

  // style-2 UI pieces (the house kit of the Deep Dives)
  function capsule(w, h, bg, r) {
    const R = r === undefined ? h / 2 : r, b = 5, F = PAL.tealDk;
    return `<rect x="${f1(-w / 2 + 6)}" y="${f1(-h / 2 + 8)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(R)}" fill="${SHD}" opacity=".22"/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(R)}" fill="${F}"/><rect x="${f1(-w / 2 + R * .6)}" y="${f1(-h / 2)}" width="${f1(Math.max(0, w - R * 1.2))}" height="2.5" fill="${lit(F, .2)}"/><rect x="${f1(-w / 2 + b)}" y="${f1(-h / 2 + b)}" width="${f1(w - 2 * b)}" height="${f1(h - 2 * b)}" rx="${f1(Math.max(2, R - b))}" fill="${bg || CREAM}"/><rect x="${f1(-w / 2 + b + 4)}" y="${f1(-h / 2 + b + 4)}" width="${f1(w - 2 * b - 8)}" height="${f1(h - 2 * b - 8)}" rx="${f1(Math.max(2, R - b - 4))}" fill="none" stroke="${PAL.ochreLit}" stroke-width="2"/>`;
  }
  function pill(x, y, text, o = {}) {
    const size = o.size || 40, font = o.font || 'Fraunces', wt = o.weight || 900, op = o.op === undefined ? 1 : o.op;
    if (op <= 0) return '';
    const fs = o.max ? fitSize(text, o.max, size, font, wt, o.ls || 0, o.italic) : size;
    const w = textW(text, fs, font, wt, o.ls || 0, o.italic) + (o.pad || 60) + (o.icon ? o.iconW || 70 : 0), h = fs * 1.6;
    const k = o.k === undefined ? 1 : o.k, tx = o.icon ? (o.iconW || 70) / 2 : 0;
    return `<g opacity="${f2(op)}" transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)}) rotate(${o.rot || 0})">${capsule(w, h, o.bg)}${o.icon ? gT(-w / 2 + 24 + (o.iconW || 70) / 2, 0, 1, o.icon) : ''}${T(tx, fs * .34, text, { size: fs, font, weight: wt, fill: o.col || BROWN, ls: o.ls, italic: o.italic })}</g>`;
  }
  function cloud2(rx, ry, puffs = []) {
    const B = [[-.72, -.42, .36], [-.26, -.7, .4], [.26, -.7, .4], [.72, -.42, .36], [.8, .3, .32], [.3, .66, .36], [-.3, .66, .36], [-.8, .3, .32]];
    const body = (dx, dy, k, a) => `<g transform="translate(${dx} ${dy}) scale(${k})" ${a}><ellipse rx="${f1(rx * .86)}" ry="${f1(ry * .74)}"/>${B.map(([x, y, r]) => `<circle cx="${f1(x * rx)}" cy="${f1(y * ry)}" r="${f1(r * ry)}"/>`).join('')}</g>`;
    const puff = (x, y, r, dx, dy, k, a) => `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${f1(r * k)}" ${a}/>`;
    const sh = `fill="${SHD}" opacity=".2"`, dd = `fill="${PAL.paper2}"`, lt = `fill="${PAL.milk}"`;
    return puffs.map(([x, y, r]) => puff(x, y, r, 4, 6, 1, sh) + puff(x, y, r, 0, 0, 1, dd) + puff(x, y, r, -1.5, -2, .8, lt)).join('') + body(7, 9, 1, sh) + body(0, 0, 1, dd) + body(-4, -5, .95, lt);
  }
  // a thought cloud at screen (x,y), trailing puffs toward the thinker's head `from`
  function thought(x, y, rx, ry, p, from, inner = '') {
    if (p <= 0) return '';
    const k = popScale(Math.min(1, p));
    const puffs = from ? [[.5, 16], [.7, 11], [.86, 7]].map(([u, r]) => [lerp(0, from[0] - x, u), lerp(ry * .55, from[1] - y, u), r]) : [];
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${cloud2(rx, ry, puffs)}${inner}</g>`;
  }
  function chip(x, y, r, inner, p, o = {}) {
    if (p <= 0) return '';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(popScale(Math.min(1, p)))})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}><circle cx="5" cy="7" r="${r}" fill="${SHD}" opacity=".22"/><circle r="${r}" fill="${PAL.tealDk}"/>${lune(0, 0, r, r, 200, 340, lit(PAL.tealDk, .15))}<circle r="${r - 6}" fill="${o.bg || PAL.milk}"/><circle r="${r - 11}" fill="none" stroke="${PAL.ochreLit}" stroke-width="2.5"/>${inner}</g>`;
  }
  function softX(x, y, r, p) {
    if (p <= 0) return '';
    const a = clamp(p * 2), b = clamp(p * 2 - 1);
    const st = (x0, y0, x1, y1) => `<path d="M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}" stroke="${CREAM}" stroke-width="22" stroke-linecap="round"/><path d="M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}" stroke="${TERRA}" stroke-width="12" stroke-linecap="round"/>`;
    return `<g transform="translate(${f1(x)} ${f1(y)})" opacity=".9">${st(-r, -r, -r + 2 * r * a, -r + 2 * r * a)}${b > 0 ? st(r, -r, r - 2 * r * b, -r + 2 * r * b) : ''}</g>`;
  }
  const check = (x, y, s = 1, p = 1) => p <= 0 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s * popScale(Math.min(1, p)))})"><circle r="26" fill="${STYLE.mix(PAL.sageLit, PAL.milk, .6)}"/><circle r="26" fill="none" stroke="${SAGE}" stroke-width="3"/><path d="M-12 1 L-3 10 L13 -9" stroke="${SAGE}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
  function curveArrow(a, b, bow, p, col = PAL.ochreDk, w = 6) {
    if (p <= 0) return '';
    const n = 18, k = Math.max(2, Math.round(n * clamp(p)));
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / L * bow, cy = my + dx / L * bow;
    const pt = u => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * cx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * cy + u * u * b[1]];
    const pts = []; for (let i = 0; i <= k; i++) pts.push(pt(clamp(p) * i / k));
    let s = `<path d="M${pts.map(q => `${f1(q[0])} ${f1(q[1])}`).join(' L')}" stroke="${col}" stroke-width="${w}" fill="none" stroke-dasharray="${w * 2.2} ${w * 1.6}"/>`;
    const e = pts[pts.length - 1], e0 = pts[pts.length - 2], ang = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
    return s + `<path transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f2(ang * 180 / Math.PI)})" d="M6 0 L-14 -11 L-14 11Z" fill="${col}"/>`;
  }
  // small radiating strain / impact lines around a point
  const strain = (x, y, r, k, n = 5, a0 = -2.6, span = 2.2) => k <= 0 ? '' : Array.from({ length: n }, (_, i) => { const a = a0 + span * i / (n - 1), r0 = r, r1 = r + 18 * k; return `<path d="M${f1(x + Math.cos(a) * r0)} ${f1(y + Math.sin(a) * r0)}L${f1(x + Math.cos(a) * r1)} ${f1(y + Math.sin(a) * r1)}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity="${f2(.7 * k)}"/>`; }).join('');
  const speed = (x, y, len, n, dir, op = .6, col = CREAM) => op <= 0 ? '' : Array.from({ length: n }, (_, i) => { const yy = y + (i - (n - 1) / 2) * 22, l = len * (.6 + .4 * hash(i * 3.1)); return `<path d="M${f1(x)} ${f1(yy)}h${f1(-dir * l)}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${f2(op)}"/>`; }).join('');
  const leafBurst = (t, t0, x, y, n, seed, spread = 1) => { const a0 = t - t0; if (a0 < 0 || a0 > 1.6) return ''; let s = ''; const cols = [PAL.sage, PAL.moss, PAL.sageLit, PAL.ochre]; for (let i = 0; i < n; i++) { const a = -Math.PI * (.15 + .7 * hash(i * 7.3 + seed)), v = (180 + 160 * hash(i + seed)) * spread; const lx = x + Math.cos(a) * v * a0, ly = y + Math.sin(a) * v * a0 + 260 * a0 * a0; s += opG(clamp(1.6 - a0), GEO.leaf(lx, ly, .5 + .3 * hash(i * 1.7), a0 * 300 + i * 50, cols[i % 4])); } return s; };

  // ───────── Benny, with both hands free to go anywhere ─────────
  // The rig is drawn in its 'reach' pose, with the arm regions clipped away (and the legs too when he sits); the two
  // arms are then drawn here, so a hand can hold a fist of coins, pat, point or hug. Hands are in rig coordinates
  // (f 1: x to his front). o.sit: sits on (x,y) with legs forward (the count pose's legs). o.fist [far, near]: null = the
  // round mitten, a number = his fist of coins opening 0..1.
  const BN = { hand: '#b0d184', handLit: '#c6e0a2', handDk: '#93b86a', limb: '#5f8a3a', leg: '#557c34', shoe: PAL.milk, shoeDk: PAL.paper2, sole: '#8a7d70', stripe: '#5279a3' };
  BN.limbF = dk(BN.limb, .14); BN.legF = dk(BN.leg, .14);
  const OUTER = 'M-300 -520H300V300H-300Z';
  const HOLES = ' M-300 -142H-42V-100H-300Z M-300 -100H-38V-38H-300Z M47 -162H300V-146H47Z M40 -146H300V-126H40Z M47 -126H300V-38H47Z';
  const HOLES_SIT = ' M-300 -20H-38V300H-300Z M-38 -30H-18V300H-38Z M-18 -38H300V300H-18Z';
  const shoeRot = col => `<path d="M-16 0Q-14 -13 2 -13Q18 -14 20 0Z" fill="${col}"/><path d="M-12 -6.3H14V-3.7H-12Z" fill="${BN.stripe}"/><path d="M-16.5 -1.4H20.5V1.6H-16.5Z" fill="${BN.sole}"/>`;
  const limbS = (x0, y0, cx, cy, x1, y1, col, w) => `<path d="M${f1(x0)} ${f1(y0)}Q${f1(cx)} ${f1(cy)} ${f1(x1)} ${f1(y1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const handBall = (x, y, far) => { const c = far ? BN.handDk : BN.hand; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="${c}"/>` + lune(x, y, 10, 10, 330, 100, far ? dk(BN.handDk, .12) : BN.handDk) + lune(x, y, 9.4, 9.4, 170, 270, far ? BN.hand : BN.handLit); };
  const miniFist = (x, y, op, t, o = {}) => PROP.bennyFist(x, y + 11 * (o.k || 1), .1 * (o.k || 1), { open: op, tremble: o.trem || 0, t, arm: false, rot: o.rot || 0 });
  const IDLE_H = [[-54, -78], [56, -80]];
  function bn(t, o) {
    const s = o.s || 1, f = o.f || 1, by = Math.sin(t * 2.2), H = o.hands || IDLE_H;
    const fh = [H[0][0], H[0][1] + by], nh = [H[1][0], H[1][1] + by];
    const ro = { x: 0, y: 0, s: 1, f: 1, pose: 'reach', mood: o.mood || 'happy', look: o.look, _noShadow: true, bulbs: o.bulbs };
    if (o.talk !== undefined) ro.talk = o.talk;
    if (o.blink !== undefined) ro.blink = o.blink;
    const rig = A('benny', t, ro);
    const fist = o.fist || [null, null], fr = o.fistRot || [0, 0];
    let back = limbS(-26, -138 + by, (-26 + fh[0]) / 2 - 10, (-138 + fh[1]) / 2 + 18, fh[0], fh[1], BN.limbF, 7) + (fist[0] !== null && fist[0] !== undefined ? miniFist(fh[0], fh[1], fist[0], t, { trem: o.trem, rot: fr[0], k: o.fistK }) : handBall(fh[0], fh[1], true));
    let front = limbS(30, -138 + by, (30 + nh[0]) / 2 + 10, (-138 + nh[1]) / 2 + 18, nh[0], nh[1], BN.limb, 7.2) + (fist[1] !== null && fist[1] !== undefined ? miniFist(nh[0], nh[1], fist[1], t, { trem: o.trem, rot: fr[1], k: o.fistK }) : handBall(nh[0], nh[1], false));
    if (o.holdF) back = back.replace(/^/, '') + gT(fh[0], fh[1], 1, o.holdF);
    if (o.holdN) front += gT(nh[0], nh[1], 1, o.holdN);
    let eyes = '';
    if (o.sparkle) { const k = .6 + .4 * Math.abs(Math.sin(t * 3)); eyes = FX.star(-3, -203 + by, 7 * k, .95) + FX.star(24, -201 + by, 8 * k, .95); }
    const body = back + clipG(OUTER + HOLES + (o.sit ? HOLES_SIT : ''), rig, true) + front + eyes + (o.over || '');
    let g = '';
    if (o.sit) {
      if (!o.noShadow) g += shadowE(44, 2, 78, 9, .42);
      g += limbS(0, -16, 40, -22, 74, -18, BN.legF, 7) + `<g transform="translate(78 -30) rotate(-84)">${shoeRot(BN.shoeDk)}</g>`;
      g += `<g transform="translate(0 34)">${body}</g>`;
      g += limbS(10, -8, 46, -10, 86, -8, BN.leg, 7.5) + `<g transform="translate(92 -18) rotate(-86)">${shoeRot(BN.shoe)}</g>`;
    } else g += (o.noShadow ? '' : shadowE(0, 2, 56, 9, .5)) + body;
    const sx = (o.sx || 1) * s * f, sy = (o.sy || 1) * s;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)})${o.rot ? ` rotate(${f2(o.rot)})` : ''} scale(${f2(sx)} ${f2(sy)})">${g}</g>`;
  }
  // a hand's world position (ignores rot/sx/sy)
  const bnHand = (t, o, i) => { const s = o.s || 1, f = o.f || 1, h = (o.hands || IDLE_H)[i]; return [o.x + f * s * h[0], o.y + s * ((o.sit ? 34 : 0) + h[1] + Math.sin(t * 2.2))]; };
  const bnHead = (o) => { const s = o.s || 1, f = o.f || 1; return [o.x + f * s * 8, o.y + s * ((o.sit ? 34 : 0) - 200)]; };
  // lying on the back, head left (dir -1) or right (dir 1), face up; (x,g) = feet on the ground line g
  const lie = (inner, x, g, s, dir = -1, k = 1) => `<g transform="translate(${f1(x)} ${f1(g - 40 * s * k)}) rotate(${f2(dir * 90 * k)})${dir > 0 ? ' scale(-1 1)' : ''}">${noShadow(inner)}</g>`;

  // ───────── Felix behind the tall grass to the right of the moat ─────────
  const BUSH = [1718, 966], FXP = [1700, 962];
  function bush(t, rustle = 0) {
    const [x, y] = BUSH, w = rustle * Math.sin(t * 34) * 6;
    let s = shadowE(x, y + 2, 180, 16, .4);
    [[-150, 118, -20], [-118, 150, -14], [-76, 178, -6], [-28, 196, 4], [22, 184, -4], [70, 172, 8], [118, 150, 14], [152, 120, 20]].forEach(([bx, h, ln], i) => {
      const tip = x + bx + ln + w * h / 150;
      s += `<path d="M${x + bx - 8} ${y}Q${f1(x + bx + ln * .3)} ${f1(y - h * .6)} ${f1(tip)} ${y - h}Q${f1(x + bx + ln * .3 + 5)} ${f1(y - h * .5)} ${x + bx + 8} ${y}Z" fill="${i % 2 ? PAL.sage : PAL.sageLit}"/>`;
    });
    const lumps = [[-160, -20, 32], [-118, -38, 44], [-52, -58, 50], [30, -62, 52], [104, -46, 45], [152, -22, 34]];
    s += lumps.map(([lx, ly, r]) => `<circle cx="${f1(x + lx)}" cy="${f1(y + ly + w * .4)}" r="${r}" fill="${PAL.mossDk}"/>`).join('');
    s += `<path d="M${x - 198} ${y + 2}Q${x} ${y - 46} ${x + 194} ${y + 2}Z" fill="${PAL.mossDk}"/>`;
    s += lumps.map(([lx, ly, r]) => lune(x + lx, y + ly + w * .4, r, r, 165, 285, PAL.moss)).join('');
    [[-96, -58, -30], [-10, -92, 10], [70, -80, 40], [130, -50, 70], [-150, -34, -60]].forEach(([lx, ly, a], i) => s += GEO.leaf(x + lx, y + ly + w * .5, .9, a + w * 3, i % 2 ? PAL.sage : PAL.sageLit));
    s += GEO.tuft(x - 160, y + 6, 1, { col: PAL.sage, seed: 3 }) + GEO.tuft(x + 150, y + 8, 1, { col: PAL.sageDk, seed: 5 }) + GEO.tuft(x + 20, y + 10, .9, { col: PAL.sageLit, seed: 7 });
    return s;
  }
  // Felix f -1 (facing Benny), risen by `up` (0 hidden .. 1 standing), clipped at the ground so he rises from behind the grass
  function felix(t, o = {}) {
    const up = o.up === undefined ? 1 : o.up, s = o.s || 1, x = o.x || FXP[0], y = FXP[1] + (1 - up) * 300;
    const r = A('felix', t, Object.assign({ x, y, s, f: -1, pose: 'idle', mood: 'sly', look: [.6, -.1] }, o.rig || {}, { sx: (o.sx || 1), sy: (o.sy || 1) }));
    return up < 1 ? clipG(`M${x - 400} ${FXP[1] - 700}H${x + 400}V${FXP[1] + 4}H${x - 400}Z`, r) : r;
  }
  const FH = { idle: [42, -110], present: [104, -170], paw: [92, -126], lean: [70, -140], flip: [80, -200], shrug: [84, -170], point: [104, -190] };
  const felixHand = (t, pose, o = {}) => { const h = FH[pose] || FH.idle, s = o.s || 1, up = o.up === undefined ? 1 : o.up; return [(o.x || FXP[0]) - h[0] * s, FXP[1] + (1 - up) * 300 + (h[1] + Math.sin(t * 2.6) * 2) * s]; };
  const clothAt = (t, hx, hy, s, o = {}) => `<g transform="translate(${f1(hx)} ${f1(hy)}) scale(-1 1)">${PROP.goldCloth(0, 0, s, Object.assign({ t }, o))}</g>`;

  // Benny's pouch (drawn here: PROP.coinPouch is redefined with another signature by a later episode's kit)
  function pouch(x, y, s, o = {}) {
    const c = STYLE.mix(PAL.wood, PAL.ochre, .3), op = clamp(o.open || 0), bt = o.button === undefined ? 1 : o.button;
    const bd = 'M-38 0C-46 -30 -40 -60 -30 -70H30C40 -60 46 -30 38 0Z';
    let g = shadowE(0, 2, 40, 6, .4) + `<path d="${bd}" fill="${c}"/>` + GEO.split(bd, 'M10 -80H60V10H8Z', dk(c, .18)) + GEO.split(bd, 'M-60 -80H-20C-30 -50 -32 -20 -30 10H-60Z', lit(c, .14));
    g += `<path d="M-34 -10Q0 -2 34 -10" stroke="${dk(c, .3)}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>`;
    if (op > .2 && o.coins) g += coin(-12, -70, 12) + coin(10, -72, 12) + coin(0, -78, 12);
    g += `<g transform="rotate(${f2(-op * 150)} 0 -70)"><path d="M-32 -72H32L24 -40Q0 -30 -24 -40Z" fill="${dk(c, .1)}"/><path d="M8 -72H32L24 -40Q14 -34 8 -34Z" fill="${dk(c, .25)}"/>`;
    if (bt > 0) g += `<circle cx="0" cy="-40" r="${f1(7 * bt)}" fill="${PAL.coral}"/>` + lune(0, -40, 7 * bt, 7 * bt, 150, 300, PAL.coralLit);
    g += `</g><path d="M-28 -70Q-34 -100 0 -104Q34 -100 28 -70" stroke="${PAL.woodDk}" stroke-width="4" fill="none"/>`;
    return gT(x, y, s, g, o.rot || 0);
  }
  const POUCH = [1192, 808, .42];

  // ───────── scenes ─────────
  function oak(t, c, inner, o = {}) {
    const ev = !!o.ev; c = camIn(c, BOX_OAK);
    return world(c, [[.4, P(ev ? 'oak_back_ev' : 'oak_back')], [1, P(ev ? 'oak_tree_ev' : 'oak_tree') + SETS.oakLive(t, { rays: ev ? 0 : .5, evening: ev ? 1 : 0 }) + P(ev ? 'e3_stump_ev' : 'e3_stump') + E3.stumpLive(t) + inner]]) + (o.warm ? `<rect width="1920" height="1080" fill="${PAL.honey}" opacity="${f2(o.warm)}"/>` : '');
  }
  function shop(t, c, inner) { c = camIn(c, E3.BOX.workshop); return world(c, [[1, P('e3_ws') + E3.workshopLive(t, {}) + inner]]); }
  function sea(t, c, inner) { c = camIn(c, E3.BOX.kelp); return world(c, [[1, P('e3_kelp') + E3.kelpLive(t) + inner]]); }
  function lib(t, c, inner) { c = camIn(c, BOX_IN); return world(c, [[.8, P('lib_back')], [1, P('lib_desk') + inner]]); }

  // ═════════════ ACT TWO: OPEN HANDS ═════════════
  const GRIP1 = sfxAt('e3_grip', S('b00'), S('b00') + 1.4), GRIP2 = sfxAt('e3_grip', S('b01'), W('b01', 'come') - .1);
  const POPUP = sfxAt('e3_popup', S('b01'), S('b02') - .15), SPK1 = sfxAt('sparkle', S('b03'), W('b03', 'golden') - .1);
  const STAND = sfxAt('e3_stand', S('b09'), S('b10')), EXHALE = sfxAt('e3_exhale', S('b12'), frac('b12', .42)), GLINT = sfxAt('glint', S('b12'), frac('b12', .75));
  const DUCK = sfxAt('whoosh', W('b13', 'shiny'), En('b13') - .67), BUTTON = sfxAt('e3_button', S('b14'), S('b14') + .4), BOXT = sfxAt('e3_box', S('b14'), S('b14') + 1.2);
  const DASH = sfxAt('whoosh', BOXT, BOXT + .7), NUDGE = sfxAt('e3_acorn_nudge', S('b14'), S('b15') - .6);
  const HUG = sfxAt('e3_hug', S('b19'), En('b19')), WHISTLE = sfxAt('whistle', S('b19'), S('b20') - .55);
  const LEAFP = sfxAt('e3_leafpile', S('b22'), S('b22') + 1.4), ZOOM = sfxAt('swoop', S('b22'), S('b22') + 3.4), TAP = sfxAt('tap_pencil', S('b22'), S('b22') + 5.2);
  const FLOP = sfxAt('e3_flop', S('b23'), S('b23') + .4), SHUFFLE = sfxAt('e3_shuffle', S('b24'), En('b24') + .5);
  const UNFOLD = sfxAt('e3_unfold', S('b31'), S('b31') + .3), SPK2 = sfxAt('sparkle', S('b31'), S('b31') + 1.6);

  // cut times (all from beats / words)
  const C = {
    fist: W('b01', 'come') - .37, felix: S('b02') - .38, cloth: S('b03'), hyp: S('b04') - .16, pitch: S('b05') - .14, reach: S('b06') - .17,
    wait: S('b07') - .12, oops: S('b08') - .16, dream: S('b09') - .15, stand: S('b10') - .12, open: En('b11') + .27, calm: S('b12') + 2.5,
    fine: S('b13') - .13, pouch: En('b13') - .25, shop: S('b14') + .78, side: S('b14') + 2.48, sticky: W('b16', 'not') - .15, friend: W('b16', 'best') - .54,
    five: S('b17') - .15, hazel: WHISTLE - .16, dive: S('b22') - .09, zoom: S('b22') + 3.11, tally: S('b22') + 4.86,
    flop: S('b23'), still: S('b24') - .14, lighter: W('b24', 'lighter') - .54, heart: S('b25') - .14, tool: S('b26') - .13, build: W('b26', 'tools') - .13,
    servant: S('b27') - .14, pray: S('b28') - .09, wide: W('b29', 'hands') + .47, blue: S('b31') - .17,
  };

  // stump positions
  const BS = { x: SEAT[0], y: SEAT[1], sit: true };
  const FIST_UP = [46, -158];     // his fist held up where he can look at it
  const FIST_CHEST = [38, -126];
  // his stump + pouch + Felix's grass (oak, day)
  const stumpKit = (t, o = {}) => pouch(POUCH[0], POUCH[1], POUCH[2], { button: o.button === undefined ? 0 : o.button, open: o.open || 0 });

  // b00-b01: out of the knothole, down to Benny on his stump, fist squeezed shut
  cut(S('b00'), t => {
    const c = camKF(t, [[S('b00'), [1030, 580, 2.3]], [S('b00') + .6, [1040, 590, 2.2]], [S('b00') + 1.7, [900, 650, 1.4], Ease.sine], [C.fist, [890, 648, 1.44]]]);
    let inner = '';
    const rg = 1 - prog(t, S('b00'), S('b00') + 1.4, Ease.out);
    if (rg > 0) for (let i = 0; i < 4; i++) { const r = (70 + i * 46) * (.6 + .4 * rg); inner += `<ellipse cx="1030" cy="575" rx="${f1(r)}" ry="${f1(r * 1.12)}" fill="none" stroke="${PAL.honeyLit}" stroke-width="${f1(10 - i * 2)}" opacity="${f2(rg * (.7 - i * .14))}"/>`; }
    if (rg > 0) inner += `<circle cx="1030" cy="575" r="${f1(120 + 60 * rg)}" fill="url(#stGlow)" opacity="${f2(rg * .8)}"/>`;
    const sq = Math.exp(-Math.pow((t - GRIP1) / .12, 2)), sq2 = Math.exp(-Math.pow((t - W('b01', 'open') - .3) / .25, 2));
    const o = Object.assign({}, BS, { hands: [[-54, -80], [FIST_UP[0], FIST_UP[1] + 6 * sq]], fist: [null, 0], trem: .8 + sq, fistK: 1 - .12 * sq, look: [.5, .45], mood: t < S('b01') ? 'worried' : 'determined', sy: 1 - .03 * (sq + sq2) });
    inner += stumpKit(t) + bush(t) + bn(t, o);
    const hp = bnHand(t, o, 1);
    inner += strain(hp[0], hp[1], 18, Math.max(sq, sq2 * .8), 5);
    return oak(t, c, inner) + FX.segCard('Act Two', 'Open Hands', prog(t, S('b00') - .1, C.fist - .1, Ease.lin));
  });

  // b01 "Come on...": his fist, huge; a finger twitches and snaps back (the grass behind starts to rustle)
  cut(C.fist, t => {
    const rs = prog(t, C.felix - .45, C.felix, Ease.lin);
    let s = oak(t, [1540, 760, 1.7], bush(t, rs) + stumpKit(t));
    s += `<rect width="1920" height="1080" fill="${PAL.milk}" opacity=".2"/>` + FX.vignette(.7);
    const sq = Math.exp(-Math.pow((t - GRIP2) / .12, 2));
    const op = kf(t, [[C.fist, 0], [GRIP2 + .3, 0], [GRIP2 + .6, .11], [GRIP2 + .85, .02], [GRIP2 + 1.1, .13], [GRIP2 + 1.35, 0]]);
    const [jx, jy] = shake(t, GRIP2, 5, .3);
    s += gT(960 + jx, 1030 + jy + 40 * (1 - prog(t, C.fist, C.fist + .4, Ease.out)), 2.35 * (1 - .04 * sq), PROP.bennyFist(0, 0, 1, { open: op, tremble: 1, t }));
    s += strain(960, 700, 300, sq, 7, -2.9, 2.8);
    return s;
  });

  // b02: Felix pops up out of the tall grass. "Psst! Bean!..."
  cut(C.felix, t => {
    const c = camKF(t, [[C.felix, [1480, 700, 1.46]], [C.cloth, [1490, 694, 1.56]]]);
    const rise = prog(t, POPUP, POPUP + .42, Ease.back), st = Math.exp(-Math.pow((t - POPUP - .16) / .12, 2)), land = Math.exp(-Math.pow((t - POPUP - .5) / .1, 2));
    const pose = t < W('b02', 'noticing') - .2 ? 'paw' : t < W('b02', 'fine') - .2 ? 'rub' : 'present';
    let inner = stumpKit(t);
    inner += felix(t, { up: rise, sx: 1 - .1 * st + .06 * land, sy: 1 + .14 * st - .08 * land, rig: { pose, mood: t < W('b02', 'fine') ? 'sly' : 'smug', toothGlint: env(t, W('b02', 'shiny') - .1, W('b02', 'shiny') + .6, .1, .3), hatTip: pose === 'paw' ? .3 : 0, look: [.7, -.2] } });
    inner += bush(t, prog(t, POPUP - .35, POPUP, Ease.lin) * (1 - prog(t, POPUP + .5, POPUP + 1, Ease.lin)));
    inner += leafBurst(t, POPUP + .05, BUSH[0] - 20, BUSH[1] - 120, 9, 3);
    const jump = t > POPUP + .1 ? Math.sin(clamp((t - POPUP - .1) / .4) * Math.PI) * 26 : 0, sur = between(t, POPUP + .1, W('b02', 'noticing'));
    const o = Object.assign({}, BS, { y: SEAT[1] - jump, hands: sur ? [[-64, -150], FIST_CHEST] : [[-54, -80], FIST_CHEST], fist: [null, 0], mood: sur ? 'surprised' : 'skeptic', look: [.9, .05] });
    inner += bn(t, o);
    if (t > W('b02', 'shiny') - .1) { const hp = bnHand(t, o, 1); inner += FX.star(hp[0] + 6, hp[1] - 10, 12 * env(t, W('b02', 'shiny'), W('b02', 'shiny') + 1, .15, .5), .9); }
    return oak(t, c, inner);
  });

  // b03: "May I present... the Golden Polishing Cloth!" (the cloth swirls out on the sparkle)
  cut(C.cloth, t => {
    const c = camKF(t, [[C.cloth, [1600, 720, 2.05]], [C.hyp, [1590, 726, 2.15]]]);
    const out = prog(t, SPK1 - .25, SPK1 + .2, Ease.back), dip = between(t, W('b03', 'present') - .1, SPK1 - .2);
    const pose = out <= 0 ? (dip ? 'lean' : 'present') : t < W('b03', 'only') - .2 ? 'point' : 'flip';
    const up = dip ? 1 - .3 * prog(t, W('b03', 'present') - .1, W('b03', 'present') + .3) : 1;
    let inner = stumpKit(t) + bn(t, Object.assign({}, BS, { hands: [[-54, -80], FIST_CHEST], fist: [null, 0], mood: t > SPK1 ? 'surprised' : 'skeptic', look: [1, -.1], sparkle: t > W('b03', 'makes') }));
    inner += felix(t, { up: dip ? up : 1, rig: { pose, mood: 'smug', look: [.6, -.3], toothGlint: env(t, W('b03', 'two') - .1, W('b03', 'two') + .6, .1, .3) } });
    inner += bush(t, dip ? .4 : 0);
    if (out > 0) {
      const [hx, hy] = felixHand(t, pose);
      inner += clothAt(t, hx, hy, .95 * popScale(out), { wave: .4 + .6 * env(t, SPK1 - .2, SPK1 + 1.2, .2, .6), glitter: 1 });
      inner += FX.sparkles(t, hx - 70, hy + 70, 110, 7, 11);
    }
    let s = oak(t, c, inner);
    const p1 = ramp(t, W('b03', '1') - .15, .4), p2 = ramp(t, W('b03', 'only') - .1, .4);
    s += pill(1240, 150, '1,000% shinier!', { size: 58, k: popScale(p1), op: clamp(p1 * 4), rot: -3 });
    if (p2 > 0) s += pill(1250, 290, 'Only 2 coins!', { size: 50, k: popScale(p2), op: clamp(p2 * 4), rot: 2, icon: coin(-16, 0, 17) + coin(14, 0, 17), iconW: 86 });
    return s;
  });

  // b04: "One thousand percent..." (hypnotised: sparkle eyes, the cloth's gold on his face)
  cut(C.hyp, t => {
    const c = camKF(t, [[C.hyp, [1320, 630, 2.5]], [C.pitch, [1310, 625, 2.7]]]);
    const lean = prog(t, C.hyp, C.pitch, Ease.sine);
    let inner = stumpKit(t) + bn(t, Object.assign({}, BS, { rot: 4 * lean, hands: [[-54, -80], FIST_CHEST], fist: [null, 0], mood: 'surprised', look: [1, -.15], sparkle: true }));
    const [hx, hy] = felixHand(t, 'flip');
    inner += felix(t, { rig: { pose: 'flip', mood: 'smug' } }) + bush(t) + clothAt(t, hx, hy, .95, { wave: .5, glitter: 1 });
    inner += `<circle cx="1290" cy="640" r="${f1(190 + 14 * Math.sin(t * 2))}" fill="url(#stGlow)" opacity=".45"/>`;
    return oak(t, c, inner);
  });

  // b05: "You'll polish faster! Count faster! You'll never have to leave your coins' side again!"
  cut(C.pitch, t => {
    const c = camKF(t, [[C.pitch, [1480, 690, 1.38]], [C.reach, [1490, 690, 1.46]]]);
    const pose = t < W('b05', 'never') - .2 ? 'flip' : 'shrug';
    const [hx, hy] = felixHand(t, pose);
    let inner = stumpKit(t) + bn(t, Object.assign({}, BS, { rot: 3, hands: [[-54, -80], FIST_CHEST], fist: [null, 0], mood: 'happy', look: [1, -.1], sparkle: true }));
    inner += felix(t, { rig: { pose, mood: t < W('b05', 'never') ? 'smug' : 'happy', look: [.6, -.2] } }) + bush(t);
    const rub = t > W('b05', 'polish') - .2 && t < W('b05', 'count') + .8;
    inner += clothAt(t, hx + (rub ? Math.sin(t * 16) * 10 : 0), hy, .95, { wave: rub ? 1 : .4, glitter: 1 });
    if (t > W('b05', 'count') - .2 && t < W('b05', 'never')) inner += [0, 1, 2].map(i => { const k = ramp(t, W('b05', 'count') + i * .22, .25); return k > 0 ? coin(hx - 40 - i * 46, hy - 60 - 30 * Math.sin(k * Math.PI), 16, { spin: t * 9 + i }) : ''; }).join('');
    if (t > W('b05', 'never') - .2) inner += [0, 1, 2].map(i => heart(SEAT[0] + 60 + i * 50 + Math.sin(t * 2 + i) * 8, 560 - ((t * 40 + i * 30) % 90), 1.6, PAL.coral, .7 * ramp(t, W('b05', 'never') - .2 + i * .2, .4))).join('');
    let s = oak(t, c, inner);
    const p1 = ramp(t, W('b05', 'polish') - .1, .35), p2 = ramp(t, W('b05', 'count') - .1, .35);
    s += pill(1270, 130, 'Polish faster!', { size: 50, k: popScale(p1), op: clamp(p1 * 4) * (1 - ramp(t, W('b05', 'never'), .4)), rot: -3 });
    s += pill(1300, 250, 'Count faster!', { size: 50, k: popScale(p2), op: clamp(p2 * 4) * (1 - ramp(t, W('b05', 'never'), .4)), rot: 2 });
    return s;
  });

  // b06 (hold): his free hand drifts toward the pouch... and freezes
  cut(C.reach, t => {
    const c = camKF(t, [[C.reach, [1236, 752, 3.1]], [C.wait, [1232, 756, 3.3]]]);
    const d = prog(t, C.reach + .2, S('b06') + 1.45, Ease.sine), fr = t > S('b06') + 1.45;
    const fh = [lerp(-54, -72, d), lerp(-80, -44, d)];
    const trem = fr ? Math.sin(t * 40) * 1.2 * (1 - prog(t, S('b06') + 1.45, C.wait, Ease.lin)) : 0;
    let inner = stumpKit(t) + bn(t, Object.assign({}, BS, { hands: [[fh[0] + trem, fh[1]], FIST_CHEST], fist: [null, 0], mood: fr ? 'surprised' : 'happy', look: fr ? [-.5, .5] : [1, -.1], sparkle: !fr }));
    inner += felix(t, { rig: { pose: 'flip', mood: 'smug' } }) + bush(t);
    if (fr) { const hp = bnHand(t, Object.assign({}, BS, { hands: [fh, FIST_CHEST] }), 0); inner += strain(hp[0], hp[1], 16, ramp(t, S('b06') + 1.45, .25) * (1 - ramp(t, S('b06') + 2.1, .3)), 4, -2.8, 2.4); }
    return oak(t, c, inner);
  });

  // b07: "Wait. I'd spend two coins... so I could spend MORE time serving the other three?"
  cut(C.wait, t => {
    const c = camKF(t, [[C.wait, [1400, 610, 1.5]], [C.oops, [1392, 604, 1.55]]]);
    const inner = stumpKit(t) + bn(t, Object.assign({}, BS, { hands: [t > W('b07', 'serving') ? [-64, -150] : [-54, -80], FIST_CHEST], fist: [null, 0], mood: t < W('b07', 'two') ? 'skeptic' : t < W('b07', 'serving') ? 'worried' : 'surprised', look: [-.3, -.6] }))
      + felix(t, { rig: { pose: 'flip', mood: t > W('b07', 'serving') ? 'oops' : 'smug', look: [.6, 0] } }) + bush(t)
      + clothAt(t, ...felixHand(t, 'flip'), .95, { wave: .4, glitter: 1 - .6 * ramp(t, W('b07', 'serving'), 1) });
    let s = oak(t, c, inner);
    const head = scr(camIn(c, BOX_OAK), SEAT[0] + 10, SEAT[1] + 34 - 250);
    const bp = ramp(t, C.wait + .35, .45);
    if (bp > 0) {
      let g = '';
      const two = ramp(t, W('b07', 'two') - .05, .8), crown = ramp(t, W('b07', 'three') - .25, .4), serve = ramp(t, W('b07', 'serving') - .2, .4);
      for (let i = 0; i < 5; i++) {
        let x = -210 + i * 78, y = -30;
        if (i >= 3) { const q = arcPt(two, [x, y], [160 + (i - 3) * 30, 40], 60); x = q[0]; y = q[1]; }
        const gone = i >= 3 ? ramp(t, W('b07', 'two') + .75, .3) : 0;
        g += opG(1 - gone, coin(x, y - (i < 3 ? 14 * serve : 0), 26, { glow: i < 3 ? .3 * serve : 0 }));
        if (i < 3 && crown > 0) g += gT(x, y - 14 * serve - 40, .36 * popScale(crown), ICON.crown(1));
      }
      if (two > 0) g += gT(150, 0, .5 * popScale(Math.min(1, two * 2)), PROP.goldCloth(-60, -70, 1, { t, wave: .3, glitter: 1 }));
      if (two > .9) g += T(160, 96, '2 coins', { size: 32, fill: BROWN });
      if (serve > 0) g += gT(-132, 118, .34 * popScale(serve), CH.benny({ t, x: 0, y: 0, pose: 'pray', mood: 'worried', look: [0, -.6] }));
      s += thought(640, 226, 400, 190, bp, head, gT(0, 0, 1.16, g));
    }
    return s;
  });

  // b08: Felix, caught: "...When you say it like that, it sounds bad."
  cut(C.oops, t => {
    const c = camKF(t, [[C.oops, [1620, 700, 2.0]], [C.dream, [1630, 700, 2.08]]]);
    const pose = t < W('b08', 'sounds') - .2 ? 'shrug' : 'paw';
    const [hx, hy] = felixHand(t, pose);
    let inner = stumpKit(t) + bn(t, Object.assign({}, BS, { hands: [[-54, -80], FIST_CHEST], fist: [null, 0], mood: 'skeptic', look: [1, -.1] }));
    inner += felix(t, { rig: { pose, mood: 'oops', tilt: -6 * ramp(t, W('b08', 'when'), .4), look: [-.2, .3] } }) + bush(t);
    inner += clothAt(t, hx, hy, .95, { wave: 0, glitter: .2 });
    const sw = ramp(t, W('b08', 'sounds') - .1, .3);
    if (sw > 0) { const y = 700 + 40 * prog(t, W('b08', 'sounds'), C.dream, Ease.in); inner += `<path d="M${FXP[0] - 96} ${f1(y - 18)}Q${FXP[0] - 106} ${f1(y)} ${FXP[0] - 96} ${f1(y + 6)}Q${FXP[0] - 86} ${f1(y)} ${FXP[0] - 96} ${f1(y - 18)}Z" fill="${PAL.tealLit}" opacity="${f2(sw)}"/>`; }
    return oak(t, c, inner);
  });

  // b09: "That's the dream! That's the bossy-coin dream!" (the cold open's dream in a bubble)
  cut(C.dream, t => {
    const c = camKF(t, [[C.dream, [1340, 610, 1.8]], [C.stand, [1345, 606, 1.86]]]);
    let inner = stumpKit(t) + bn(t, Object.assign({}, BS, { hands: [[-70, -160], FIST_CHEST], fist: [null, 0], mood: t < W('b09', 'bossy') ? 'surprised' : 'determined', look: [.4, -.7] }));
    inner += felix(t, { rig: { pose: 'paw', mood: 'oops', look: [-.3, -.3] } }) + bush(t);
    inner += clothAt(t, ...felixHand(t, 'paw'), .95, { wave: 0, glitter: .2 });
    let s = oak(t, c, inner);
    const bp = ramp(t, W('b09', 'dream') - .3, .45);
    if (bp > 0) {
      const D = E3.at.dream, rx = 330, ry = 175;
      const dream = gT(0, 14, .3, gT(-960, -600, 1, P('e3_dream_back') + E3.dreamLive(t, { lamp: false }) + A('crow', t, { x: D.perch.C[0], y: D.perch.C[1], s: 1.3, pose: 'loom', talk: 0 }) + A('crow2', t, { x: D.perch.L[0], y: D.perch.L[1], s: 1.3, pose: 'point', talk: 0 }) + A('crow3', t, { x: D.perch.R[0], y: D.perch.R[1], s: 1.3, f: -1, pose: 'wag', talk: 0 }) + CH.benny({ t, x: 960, y: 900, s: .42, pose: 'count', mood: 'worried' }) + P('e3_dream_front')));
      const head = scr(camIn(c, BOX_OAK), SEAT[0] + 10, SEAT[1] + 34 - 250);
      s += thought(1330, 250, rx, ry, bp, head, clipG(`M${-rx * .9} 0a${rx * .9} ${ry * .82} 0 1 0 ${rx * 1.8} 0a${rx * .9} ${ry * .82} 0 1 0 ${-rx * 1.8} 0Z`, dream) + `<ellipse rx="${f1(rx * .9)}" ry="${f1(ry * .82)}" fill="none" stroke="${PAL.plumLit}" stroke-width="6"/>`);
    }
    return s;
  });

  // b10-b11: he stands up on the stump. "Nope. Coins, you work for ME. Well, for God. And then me. You know what I mean."
  cut(C.stand, t => {
    const c = camKF(t, [[C.stand, [1360, 620, 1.55]], [C.open, [1340, 610, 1.62]]]);
    const up = t >= STAND, ant = prog(t, STAND - .35, STAND, Ease.in), pop = Math.exp(-Math.pow((t - STAND - .1) / .1, 2)), settle = Math.exp(-Math.pow((t - STAND - .32) / .09, 2));
    let benny;
    const godUp = between(t, W('b11', 'god') - .25, W('b11', 'then') - .1), me1 = between(t, W('b10', 'me') - .2, W('b11', 'well')), me2 = between(t, W('b11', 'me') - .2, W('b11', 'know') - .2), shrugT = t > W('b11', 'know') - .2;
    if (!up) benny = bn(t, Object.assign({}, BS, { sy: 1 - .12 * ant, sx: 1 + .06 * ant, hands: [[-54, -80], FIST_CHEST], fist: [null, 0], mood: 'determined', look: [.2, .3] }));
    else {
      let hands = [[-54, -80], [52, -196]], look = [.2, -.4], mood = 'determined';
      if (t < W('b10', 'coins') - .2) hands = [[-54, -80], [58, -176]];
      if (me1 || me2) { hands = [[-54, -80], [22, -128]]; look = [.2, .1]; }
      if (godUp) { hands = [[-54, -80], [30, -150]]; look = [0, -1]; mood = 'happy'; }
      if (shrugT) { hands = [[-76, -150], [80, -150]]; look = [.6, 0]; mood = 'happy'; }
      benny = bn(t, { x: SEAT[0] - 4, y: E3.at.stump.top + 2, hands, fist: [null, 0], mood, look, sx: 1 - .08 * pop + .05 * settle, sy: 1 + .12 * pop - .07 * settle });
    }
    let inner = stumpKit(t) + benny;
    if (godUp) inner += `<g opacity="${f2(env(t, W('b11', 'god') - .25, W('b11', 'then') - .1, .3, .4))}"><path d="M1160 200L1380 200L1330 560L1210 560Z" fill="${PAL.honeyLit}" opacity=".35"/></g>`;
    inner += felix(t, { rig: { pose: 'paw', mood: t < W('b11', 'well') ? 'shock' : 'oops', look: [-.3, -.2] } }) + bush(t) + clothAt(t, ...felixHand(t, 'paw'), .95, { wave: 0, glitter: .2 });
    if (up) inner += FX.dust(t, STAND, SEAT[0], E3.at.stump.top + 6, 6, 4);
    return oak(t, c, inner);
  });

  // b12 (hold, the key image): the fist opens, one finger at a time
  cut(C.open, t => {
    // his point of view: the sky and the branches above the stump behind his hand
    let s = oak(t, [1520, 470, 2.1], '');
    s += `<rect width="1920" height="1080" fill="${PAL.milk}" opacity=".18"/>` + FX.vignette(.7);
    const op = prog(t, C.open + .3, EXHALE + .1, Ease.sine), tr = 1 - prog(t, C.open + .2, C.open + .8, Ease.lin);
    const low = prog(t, EXHALE - .2, EXHALE + .6, Ease.sine);
    s += gT(960, 1150 + 30 * low, 2.2, PROP.bennyFist(0, 0, 1, { open: op, tremble: tr * .8, t }));
    const gl = env(t, EXHALE + .25, C.calm + .4, .2, .3);
    if (gl > 0) s += FX.star(1030, 765 + 30 * low, 30 * gl, gl) + FX.sparkles(t, 960, 795 + 30 * low, 200, 6, 5);
    return s;
  });
  // b12 cont.: he breathes out, shoulders drop, eyes close, a small smile; the coins glint in his open palm
  cut(C.calm, t => {
    const c = camKF(t, [[C.calm, [1320, 640, 2.2]], [C.fine, [1315, 636, 2.3]]]);
    const drop = prog(t, C.calm, C.calm + .7, Ease.out);
    const o = { x: SEAT[0] - 4, y: E3.at.stump.top + 2, hands: [[-58, -76 + 6 * drop], [60, -138 + 10 * drop]], fist: [null, 1], fistRot: [0, 60], mood: t < GLINT + .5 ? 'pray' : 'joy', look: [.3, .3], sy: 1 - .035 * drop };
    let inner = stumpKit(t) + bn(t, o);
    const pf = ramp(t, C.calm, .8, Ease.out);
    if (pf < 1) inner += `<g opacity="${f2(.5 * (1 - pf))}"><circle cx="${SEAT[0] + 60 + 40 * pf}" cy="${660 - 20 * pf}" r="${f1(10 + 18 * pf)}" fill="${PAL.milk}"/><circle cx="${SEAT[0] + 92 + 50 * pf}" cy="${652 - 26 * pf}" r="${f1(7 + 12 * pf)}" fill="${PAL.milk}"/></g>`;
    const hp = bnHand(t, o, 1), gl = env(t, GLINT - .1, GLINT + 1, .1, .5);
    if (gl > 0) inner += FX.star(hp[0] + 4, hp[1] - 8, 16 * gl, gl) + FX.sparkles(t, hp[0], hp[1] - 10, 50, 4, 8);
    inner += felix(t, { rig: { pose: 'paw', mood: 'oops', look: [-.3, -.1] } }) + bush(t);
    return oak(t, c, inner);
  });

  // b13: Felix backs into the grass. "Fine! But don't come crying to me when your coins are only nine hundred percent as shiny as they could be!"
  cut(C.fine, t => {
    const c = camKF(t, [[C.fine, [1480, 680, 1.36]], [C.pouch, [1500, 690, 1.42]]]);
    const sink = lerp(1, .82, prog(t, W('b13', 'crying'), W('b13', 'shiny'), Ease.sine)), duck = prog(t, DUCK - .12, DUCK + .25, Ease.in);
    const up = sink * (1 - duck) , pose = t < W('b13', 'crying') - .2 ? 'point' : t < W('b13', '900') - .2 ? 'paw' : 'point';
    let inner = stumpKit(t) + bn(t, { x: SEAT[0] - 4, y: E3.at.stump.top + 2, hands: [[-58, -72], [60, -128]], fist: [null, 1], fistRot: [0, 60], mood: 'happy', look: [1, 0] });
    if (up > .02) {
      inner += felix(t, { up, x: FXP[0] + 30 * prog(t, S('b13'), DUCK, Ease.sine), rig: { pose, mood: t < W('b13', 'crying') ? 'shock' : 'sly', look: [.5, -.1] } });
      const [hx, hy] = felixHand(t, pose, { up, x: FXP[0] + 30 * prog(t, S('b13'), DUCK, Ease.sine) });
      inner += clothAt(t, hx, hy, .95, { wave: .2, glitter: .6 });
    }
    inner += bush(t, env(t, DUCK, DUCK + .8, .05, .5)) + leafBurst(t, DUCK + .1, BUSH[0], BUSH[1] - 110, 7, 9);
    let s = oak(t, c, inner);
    const p = ramp(t, W('b13', '900') - .1, .4);
    s += pill(1150, 160, 'only 900% as shiny', { size: 52, k: popScale(p), op: clamp(p * 4) * (1 - ramp(t, DUCK + .2, .4)), rot: -2 });
    return s;
  });

  // b14 (hold): he tips the coins from his open hand into the pouch, closes the flap, and it buttons shut
  cut(C.pouch, t => {
    const c = camKF(t, [[C.pouch, [1296, 664, 2.7]], [C.shop, [1300, 668, 2.8]]]);
    const tip = prog(t, C.pouch, C.pouch + .3, Ease.io), shut = prog(t, BUTTON - .45, BUTTON - .12, Ease.io), pb = prog(t, BUTTON - .2, BUTTON, Ease.back);
    // far hand (coins, palm up) tips over the pouch, then presses the flap down; near hand holds the pouch at his chest
    const fh = shut > 0 ? [lerp(92, 72, shut), lerp(-170, -128, shut)] : [lerp(70, 92, tip), lerp(-150, -170, tip)];
    const o = { x: SEAT[0] - 4, y: E3.at.stump.top + 2, hands: [fh, [62, -104]], fist: [shut > .3 ? null : 1, null], fistRot: [lerp(0, 120, tip), 0], mood: t > BUTTON ? 'joy' : 'happy', look: [.5, .6] };
    let inner = bn(t, o);
    const np = bnHand(t, o, 1), fp = bnHand(t, o, 0);
    const px = np[0] + 6, py = np[1] + 34;
    inner += pouch(px, py, .62, { open: 1 - shut, button: pb });
    inner += handBall(np[0], np[1], false) + (shut > .3 ? handBall(fp[0], fp[1], true) : '');
    for (let i = 0; i < 5; i++) { const a0 = C.pouch + .22 + i * .1, k = prog(t, a0, a0 + .28, Ease.in); if (k > 0 && k < 1) inner += coin(lerp(fp[0] + 8, px - 6 + i * 3, k), lerp(fp[1] - 4, py - 40, k) - 16 * Math.sin(k * Math.PI), 9, { spin: t * 8 + i }); }
    inner += strain(px, py - 26, 14, env(t, BUTTON, BUTTON + .45, .05, .3), 5, -2.8, 2.6);
    return oak(t, c, inner);
  });

  // b14 (hold): the pouch goes into his workshop box, lid down; then he's off like a shot
  cut(C.shop, t => {
    const c = camKF(t, [[C.shop, [990, 770, 1.8]], [DASH, [960, 760, 1.76]]]);
    const lid = 1 - prog(t, BOXT - .3, BOXT, Ease.in), thud = shake(t, BOXT, 4, .25);
    const turn = t > BOXT + .25, ant = prog(t, DASH - .3, DASH, Ease.in), run = prog(t, DASH, DASH + .45, Ease.in);
    const bx = 1010 - run * 900;
    const put = prog(t, C.shop, BOXT - .35, Ease.io);
    let inner = PROP.workBox(900, 900, 1, { lid });
    const o = turn ? { x: bx, y: 900, f: -1, hands: run > 0 ? [[-70, -110], [60, -150]] : [[-54, -80], [56, -90]], mood: run > 0 ? 'excited' : 'happy', look: [1, 0], rot: -14 * run - 4 * ant, sx: 1 + .25 * run, sy: 1 - .1 * ant - .08 * run }
      : { x: 1010, y: 900, hands: [[-54, -80], [lerp(40, -40, put), lerp(-130, -40, put)]], mood: 'happy', look: [-.6, .6] };
    inner += bn(t, o);
    if (!turn && put < 1) { const hp = bnHand(t, o, 1); inner += pouch(hp[0], hp[1] + 64, .7, { button: 1 }); }
    if (run > 0) inner += speed(bx + 120, 760, 160, 5, -1, .7 * (1 - prog(t, DASH + .4, DASH + .8)), PAL.paper2) + FX.dust(t, DASH, 1000, 900, 7, 12);
    return shop(t, [c[0] + thud[0] / c[2], c[1] + thud[1] / c[2], c[2]], inner);
  });

  // the meadow west of the Oak (the game)
  const G = 955, HZ = 410, SM = 640, BNX = 800, ACORN = [685, 958], BOARD = [150, 962, 1.2], GOAL = [-330, 962, .9], PILE = [-110, 988, .8];
  const game = (t, c, inner, o = {}) => oak(t, c, PROP.goal(GOAL[0], GOAL[1], GOAL[2], { wobble: o.wobble || 0, t }) + PROP.leafPile(PILE[0], PILE[1], PILE[2], { burst: o.burst || 0, t }) + (o.board !== false ? PROP.tallyBoard(BOARD[0], BOARD[1], BOARD[2], { n: o.n || [7, 4], names: ['ACORNS', 'LEAVES'] }) : '') + inner);
  const kids = (t, o = {}) => CH.oakKid({ x: o.bx === undefined ? -170 : o.bx, y: G, t, kind: 'bunny', pose: o.bp || 'run', f: o.bf || -1, mood: 'excited' }) + CH.oakKid({ x: GOAL[0] + 10, y: G + 12, t, kind: 'chipmunk', pose: o.cp || 'stand', mood: o.cm || 'determined', f: 1 }) + CH.oakKid({ x: o.rx === undefined ? 60 : o.rx, y: G + 4, t, kind: 'radish', pose: o.rp || 'cheer', f: -1, mood: 'happy' });

  // b14 end - b15: Sammy alone on the sideline, nudging an acorn; Benny skids in. "Sammy." "I'm sorry I snapped at you."
  cut(C.side, t => {
    const c = camKF(t, [[C.side, [830, 790, 2.2]], [S('b15'), [860, 790, 2.05]], [C.sticky, [862, 792, 2.1]]]);
    const nk = prog(t, NUDGE - .15, NUDGE + .5, Ease.out);
    const arr = prog(t, C.side + .35, S('b15') - .15, Ease.out), skid = Math.exp(-Math.pow((t - S('b15') + .2) / .15, 2));
    const bx = lerp(1280, BNX, arr);
    const up = t > S('b15') + .25;
    let inner = kids(t, { bp: 'stand', rp: 'stand', bf: 1 });
    inner += PROP.acornBall(ACORN[0] + 26 * nk, ACORN[1] - 8, .7, { spin: nk * 200 });
    inner += A('sammy', t, { x: SM, y: G, f: 1, pose: 'stand', mood: up ? 'wonder' : 'sad', look: up ? [1, -.2] : [.6, .6], headDy: up ? 0 : 6 });
    const sorry = t > W('b16', 'sorry') - .3;
    inner += bn(t, { x: bx, y: G, f: -1, hands: sorry ? [[-54, -80], [10, -236]] : [[-54, -80], [56, -86]], mood: sorry ? 'worried' : 'happy', look: [1, .3], rot: arr < 1 ? 8 * (1 - arr) : 0, sx: 1 + .1 * skid, sy: 1 - .08 * skid });
    if (arr > 0 && arr < 1) inner += speed(bx + 90, 840, 120, 4, -1, .6, PAL.paper2);
    inner += FX.dust(t, S('b15') - .35, BNX + 20, G, 6, 14);
    return game(t, c, inner);
  });

  // b16: "You're not sticky." ... "Okay, you're a little sticky." (and his hand sticks)
  cut(C.sticky, t => {
    const c = camKF(t, [[C.sticky, [815, 805, 2.45]], [C.friend, [818, 800, 2.5]]]);
    const patT = W('b16', 'sticky', 1) - .2, pat = prog(t, patT - .5, patT, Ease.io), pull = prog(t, patT + .25, patT + .9, Ease.out);
    const sx = 750, head = [SM + 12, G - 128];
    let nh = [60, -90];
    if (t > patT - .5) nh = [lerp(60, (sx - head[0]), pat), lerp(-90, head[1] - G + 6, pat) - 60 * pull];
    const o = { x: sx, y: G, f: -1, hands: [[-54, -80], nh], mood: t < W('b16', 'okay') ? 'happy' : 'cocky', look: [1, .5] };
    let inner = kids(t, { bp: 'stand', rp: 'stand', bf: 1 }) + PROP.acornBall(ACORN[0] + 26, ACORN[1] - 8, .7, { spin: 200 });
    const stuck = t > patT - .05;
    inner += A('sammy', t, { x: SM, y: G, f: 1, pose: 'stand', mood: t < W('b16', 'not') + .5 ? 'wonder' : stuck ? 'happy' : 'excited', look: [1, -.3], headDy: stuck ? -4 * pull : 0 });
    // a dab of honey on his crown feathers
    inner += `<path d="M${head[0] - 14} ${head[1] + 2}Q${head[0]} ${head[1] - 12} ${head[0] + 14} ${head[1] + 2}Q${head[0] + 8} ${head[1] + 14} ${head[0] + 4} ${head[1] + 6}Q${head[0]} ${head[1] + 16} ${head[0] - 4} ${head[1] + 6}Q${head[0] - 10} ${head[1] + 10} ${head[0] - 14} ${head[1] + 2}Z" fill="${PAL.honey}" opacity=".9"/>`;
    inner += bn(t, o);
    if (stuck && pull > 0 && pull < 1) { const hp = bnHand(t, o, 1); inner += `<path d="M${f1(hp[0] - 4)} ${f1(hp[1] + 8)}Q${f1((hp[0] + head[0]) / 2 + 6)} ${f1((hp[1] + head[1]) / 2)} ${head[0] - 3} ${head[1]}L${head[0] + 3} ${head[1]}Q${f1((hp[0] + head[0]) / 2 + 10)} ${f1((hp[1] + head[1]) / 2)} ${f1(hp[0] + 4)} ${f1(hp[1] + 8)}Z" fill="${PAL.honeyLit}" opacity="${f2(1 - pull * .8)}"/>`; }
    return game(t, c, inner);
  });

  // balance: heart (best friend) outweighs the coins; n coins on the left pan
  function balance(t, n, pile, lab) {
    const a = 12 + Math.sin(t * 3) * 1.5 * (pile > 0 ? 1 : .3);
    const ex = 150 * Math.cos(a * Math.PI / 180), ey = 150 * Math.sin(a * Math.PI / 180);
    let s = `<path d="M-6 100H6L4 -50H-4Z" fill="${PAL.woodDk}"/><path d="M-46 100H46V112H-46Z" fill="${PAL.wood}"/>`;
    s += `<g transform="translate(0 -50) rotate(${f2(a)})"><path d="M-160 -5H160V5H-160Z" fill="${PAL.wood}"/></g><circle cx="0" cy="-50" r="9" fill="${PAL.ochreDk}"/>`;
    const pan = (px, py, inner) => `<path d="M${f1(px)} ${f1(py)}L${f1(px - 54)} ${f1(py + 56)}M${f1(px)} ${f1(py)}L${f1(px + 54)} ${f1(py + 56)}" stroke="${PAL.woodDk}" stroke-width="3"/>` + inner + `<path d="M${f1(px - 70)} ${f1(py + 56)}Q${f1(px)} ${f1(py + 86)} ${f1(px + 70)} ${f1(py + 56)}Z" fill="${PAL.ochre}"/>`;
    let coins = '';
    const L = [-ex, -50 - ey];
    for (let i = 0; i < n; i++) { const k = clamp(t - 0 >= 0 ? 1 : 0); coins += coin(L[0] - 40 + (i % 3) * 38 + (i >= 3 ? 19 : 0), L[1] + 44 - (i >= 3 ? 28 : 0), 18); }
    if (pile > 0) { const h = 30 + 90 * pile; coins += `<path d="M${f1(L[0] - 72)} ${f1(L[1] + 58)}Q${f1(L[0])} ${f1(L[1] + 58 - h * 2)} ${f1(L[0] + 72)} ${f1(L[1] + 58)}Z" fill="${PAL.gold}"/>` + Array.from({ length: 12 }, (_, i) => coin(L[0] - 56 + (i % 5) * 28 + (Math.floor(i / 5) % 2) * 14, L[1] + 46 - Math.floor(i / 5) * 24 * pile - 20 * pile, 14)).join(''); }
    s += pan(L[0], L[1], coins);
    const R = [ex, -50 + ey];
    s += pan(R[0], R[1], heart(R[0], R[1] + 34, 3.2, PAL.coral) + gT(R[0], R[1] + 30, .32, ICON.sparrow(1)));
    s += T(L[0], L[1] + 130, lab, { size: 34, fill: BROWN }) + T(R[0], R[1] + 130, 'best friend', { size: 34, fill: BROWN });
    return s;
  }

  // b16 end: "But you're my best friend, and that's worth way more than five coins."
  cut(C.friend, t => {
    const c = camKF(t, [[C.friend, [860, 780, 1.9]], [C.five, [862, 776, 1.95]]]);
    const o = { x: BNX, y: G, f: -1, hands: t > W('b16', 'worth') - .2 ? [[-70, -150], [40, -126]] : [[-54, -80], [56, -86]], mood: 'happy', look: [1, .4] };
    let inner = kids(t, { bp: 'stand', rp: 'stand', bf: 1 }) + PROP.acornBall(ACORN[0] + 26, ACORN[1] - 8, .7, { spin: 200 });
    inner += A('sammy', t, { x: SM, y: G, f: 1, pose: 'stand', mood: t > W('b16', 'best') ? 'wonder' : 'happy', look: [1, -.3], blush: t > W('b16', 'friend') ? 1 : 0 }) + bn(t, o);
    let s = game(t, c, inner);
    const bp = ramp(t, W('b16', 'worth') - .25, .45);
    const n = Math.min(5, Math.floor(clamp((t - W('b16', 'five') + .2) / .5) * 5 + (t > W('b16', 'five') - .2 ? 1 : 0)));
    if (bp > 0) s += thought(1390, 300, 390, 215, bp, scr(camIn(c, BOX_OAK), BNX + 20, G - 290), gT(0, 10, 1.08, balance(t, n, 0, '5 coins')));
    return s;
  });

  // b17-b19: "More than FIVE coins?!" "More than five HUNDRED." "Hip-hip-HOORAY!" (the hug)
  cut(C.five, t => {
    const c = camKF(t, [[C.five, [862, 776, 1.95]], [S('b19'), [850, 790, 2.05]], [C.hazel, [840, 800, 2.15]]]);
    const fly = prog(t, W('b19', 'hip') - .05, HUG - .1, Ease.io), hugK = t > HUG - .1, hb = Math.exp(-Math.pow((t - HUG) / .12, 2));
    let inner = kids(t, { bp: 'cheer', rp: 'stand', bf: 1 }) + PROP.acornBall(ACORN[0] + 26, ACORN[1] - 8, .7, { spin: 200 });
    const bx = BNX;
    const bo = { x: bx, y: G, f: -1, hands: hugK ? [[108, -124], [104, -98]] : t > S('b18') ? [[-70, -160], [60, -200]] : [[-54, -80], [56, -86]], mood: hugK ? 'joy' : t > S('b18') ? 'excited' : 'happy', look: [1, .4], sx: 1 + .05 * hb, sy: 1 - .05 * hb };
    inner += bn(t, bo);
    const sp = arcPt(fly, [SM, G], [bx - 62, G - 64], 70);
    if (!hugK) inner += A('sammy', t, { x: sp[0], y: sp[1], f: 1, pose: fly > 0 ? 'fly' : t > S('b17') ? 'raise' : 'stand', coin: false, mood: 'excited', look: [1, -.2] });
    else {
      inner += A('sammy', t, { x: bx - 62, y: G - 64, s: 1, f: 1, pose: 'stand', mood: 'joy', sx: 1 - .06 * hb, sy: 1 + .06 * hb });
      const by = Math.sin(t * 2.2);
      inner += handBall(bx - 108, G - 124 + by, true) + handBall(bx - 104, G - 98 + by, false);
      inner += [0, 1, 2].map(i => heart(bx - 40 + (i - 1) * 46, G - 330 - ((t - HUG) * 50 + i * 20) % 80, 1.8, PAL.coral, env(t, HUG, C.hazel + .2, .2, .3))).join('');
    }
    let s = game(t, c, inner);
    const bp = 1 - ramp(t, W('b19', 'hip') - .3, .35);
    const pile = ramp(t, W('b18', '500') - .05, .7, Ease.out);
    if (bp > 0 && t < W('b19', 'hip')) s += thought(1390, 300, 390, 215, bp, scr(camIn(c, BOX_OAK), bx + 20, G - 290), gT(0, 10, 1.08, balance(t, pile > 0 ? 0 : 5, pile, pile > .3 ? '500 coins' : '5 coins')));
    return s;
  });

  // b20-b21: Hazel's whistle. "Captain Bean! Your team's down by three!" "Then let's go!"
  cut(C.hazel, t => {
    const c = camKF(t, [[C.hazel, [500, 760, 1.5]], [C.dive, [490, 765, 1.55]]]);
    const wh = env(t, WHISTLE - .15, WHISTLE + .55, .1, .2), pt = t > W('b20', 'down') - .3, hf = pt ? -1 : 1;
    let inner = kids(t, { bp: 'stand', rp: 'wave', bf: 1, rx: -90 }) + PROP.acornBall(ACORN[0] + 26, ACORN[1] - 8, .7, { spin: 200 });
    inner += A('hazel', t, { x: HZ, y: G, f: hf, pose: wh > .05 ? 'gasp' : pt ? 'point' : 'clip', mood: 'determined', look: wh > .05 ? [.5, 0] : [1, 0] });
    if (wh > 0) { inner += gT(HZ + hf * 44, G - 146, .32, ICON.whistle(1), hf * 20) + strain(HZ + hf * 70, G - 160, 26, wh, 4, -.6, 1.6); }
    const go = t > S('b21') - .1, gb = Math.exp(-Math.pow((t - W('b21', 'go')) / .15, 2));
    inner += A('sammy', t, { x: SM, y: G - 10 * gb, f: -1, coin: false, pose: go ? 'raise' : 'stand', mood: go ? 'excited' : 'happy', look: [-1, -.2] });
    inner += bn(t, { x: BNX, y: G, f: -1, hands: go ? [[-54, -80], [40, -250 - 10 * gb]] : [[-54, -80], [56, -86]], fist: [null, go ? null : null], mood: go ? 'excited' : 'surprised', look: [1, -.1], sy: 1 + .05 * gb });
    let s = game(t, c, inner);
    const d3 = ramp(t, W('b20', 'three') - .15, .4);
    if (d3 > 0) { const q = scr(camIn(c, BOX_OAK), BOARD[0], BOARD[1] - 300 * BOARD[2]); s += pill(q[0], q[1], 'down by 3', { size: 40, k: popScale(d3), op: clamp(d3 * 4), col: TERRA, rot: -3 }); }
    return s;
  });

  // montage: Benny dives for the acorn ball, misses, lands in the leaf pile and comes up laughing
  cut(C.dive, t => {
    const c = camKF(t, [[C.dive, [160, 800, 1.6]], [LEAFP - .5, [40, 800, 1.6]], [C.zoom, [20, 790, 1.62]]]);
    const kick = C.dive + .15, ball = prog(t, kick, LEAFP + .3, Ease.out);
    const bxp = lerp(380, -260, ball);
    let inner = kids(t, { bx: -180 + 20 * Math.sin(t * 3), rx: 450, rp: t < kick + .3 ? 'kick' : 'cheer', cp: t > LEAFP + .2 ? 'catch' : 'stand' });
    inner += PROP.acornBall(bxp, G - 14 - Math.abs(Math.sin(ball * 9)) * 30 * (1 - ball), .8, { spin: ball * 900 });
    const run = prog(t, C.dive, LEAFP - .5, Ease.lin), dive = prog(t, LEAFP - .5, LEAFP, Ease.in), pop = prog(t, LEAFP + .45, LEAFP + .8, Ease.back);
    if (t < LEAFP) {
      const x = lerp(520, 120, run) + lerp(0, PILE[0] - 120, dive), y = G - Math.abs(Math.sin(run * 14)) * 10 * (1 - dive) - Math.sin(dive * Math.PI) * 110 + dive * 20;
      inner += bn(t, { x, y, f: -1, rot: dive * 80, hands: dive > 0 ? [[-70, -210], [72, -214]] : [[-66, -100], [60, -150]], mood: 'excited', look: [1, .3], sx: 1 + .1 * run * (1 - dive) });
      if (dive <= 0) inner += speed(x + 90, G - 150, 110, 3, -1, .5, PAL.paper2);
    } else if (pop > 0) {
      const y = PILE[1] + lerp(160, 0, pop);
      inner += clipG(`M-600 0H800V${PILE[1] + 4}H-600Z`, bn(t, { x: PILE[0] + 10, y, f: 1, hands: [[-70, -210], [72, -214]], mood: 'joy', look: [0, -.2], sy: 1 + .06 * Math.sin(t * 16) }) + GEO.leaf(PILE[0] - 4, y - 286, .8, 30, PAL.coral) + GEO.leaf(PILE[0] + 30, y - 276, .7, -40, PAL.ochre));
    }
    return game(t, c, inner, { burst: prog(t, LEAFP, LEAFP + 1.2, Ease.lin), board: true });
  });

  // montage: Sammy zooms the ball into the goal
  cut(C.zoom, t => {
    const c = camKF(t, [[C.zoom, [200, 780, 1.5]], [ZOOM + .6, [-10, 780, 1.5]], [C.tally, [0, 780, 1.52]]]);
    const z = prog(t, ZOOM - .15, ZOOM + .6, Ease.io), score = ZOOM + .62;
    const sx = lerp(900, GOAL[0] + 60, z), sy = G - 60 - Math.sin(z * Math.PI) * 50;
    let inner = kids(t, { bx: 380, bf: -1, rx: 520, rp: t > score ? 'cheer' : 'run', cp: t > score - .1 ? 'jump' : 'stand', cm: 'surprised' });
    const bz = t < score ? sx - 30 : GOAL[0] + 20;
    inner += PROP.acornBall(bz, t < score ? sy + 40 : G - 20, .8, { spin: t * 900 });
    inner += A('sammy', t, { x: sx, y: sy, f: -1, pose: 'fly', mood: 'determined', look: [1, .2] }) + speed(sx + 80, sy - 60, 180, 5, -1, .6 * (z > 0 && z < 1 ? 1 : 0), PAL.paper2);
    if (t > score) inner += FX.sparkles(t, GOAL[0], G - 90, 110, 7, 17);
    let s = game(t, c, inner, { wobble: env(t, score, score + .7, .05, .4) });
    return s;
  });

  // montage: Hazel keeps score in colour-coded tallies (LEAVES catch up and pull ahead)
  cut(C.tally, t => {
    const c = [230, 760, 2.35];
    const nL = 5 + (t > TAP ? 1 : 0) + (t > TAP + .55 ? 1 : 0) + (t > TAP + 1.1 ? 1 : 0);
    let inner = A('hazel', t, { x: HZ, y: G, f: -1, pose: 'tap', mood: nL >= 8 ? 'joy' : 'happy', look: [1, -.2] });
    inner += strain(BOARD[0] + 120, BOARD[1] - 150 * BOARD[2], 20, env(t, TAP, TAP + .3, .05, .2) + env(t, TAP + .55, TAP + .85, .05, .2) + env(t, TAP + 1.1, TAP + 1.4, .05, .2), 4, -2.4, 1.8);
    return game(t, c, inner, { n: [7, nL] });
  });

  // sunset on the west meadow
  const SUN = { benny: 600, sammy: 760, hazel: 1010, gp: 90 };
  function sunsetCast(t, o = {}) {
    const k = o.k === undefined ? 1 : o.k;
    let s = '';
    s += CH.oakKid({ x: 120, y: 900, s: .85, t, kind: 'bunny', pose: o.kp || 'sit', f: 1, mood: 'happy' }) + CH.oakKid({ x: 250, y: 902, s: .85, t, kind: 'chipmunk', pose: o.kp || 'sit', f: 1, mood: 'laugh' }) + CH.oakKid({ x: 1130, y: 902, s: .85, t, kind: 'radish', pose: o.kp || 'sit', f: -1, mood: 'happy' });
    s += shadowE(SUN.hazel - 110 * .85, 906, 110, 9, .35 * k) + lie(A('hazel', t, { x: 0, y: 0, s: .85, pose: 'clip', mood: 'joy', closed: true }), SUN.hazel, 906, .85, -1, k);
    if (o.sammy !== false) s += shadowE(SUN.sammy - 60, G + 2, 70, 8, .35 * k) + lie(A('sammy', t, Object.assign({ x: 0, y: 0, pose: 'stand', mood: 'happy' }, o.sammyO || {})), SUN.sammy, G, 1, -1, k);
    return s;
  }
  const benLie = (t, o = {}) => { const k = o.k === undefined ? 1 : o.k; return shadowE(SUN.benny - 140, G + 2, 150, 10, .35 * k) + lie(bn(t, Object.assign({ x: 0, y: 0, hands: [[4, -118], [12, -116]], mood: 'happy', noShadow: true }, o)), SUN.benny, G, 1, -1, k); };
  const gpWalk = (t, t0, t1) => { const k = prog(t, t0, t1, Ease.lin); return { x: lerp(-420, SUN.gp, k), walking: k > 0 && k < 1 }; };
  const sunset = (t, c, inner) => oak(t, c, inner, { ev: true });

  // b23: sunset; the kids flop onto the grass, out of breath
  cut(C.flop, t => {
    const c = camKF(t, [[C.flop, [430, 760, 1.32]], [C.still, [420, 770, 1.38]]]);
    const k = prog(t, FLOP - .25, FLOP + .1, Ease.in), bo = Math.exp(-Math.pow((t - FLOP - .12) / .08, 2));
    let inner = sunsetCast(t, { k, kp: k < 1 ? 'stand' : 'sit' });
    if (k < .02) inner += bn(t, { x: SUN.benny, y: G, hands: [[-54, -70], [56, -72]], mood: 'happy', look: [0, -.2] });
    else inner += benLie(t, { k, mood: 'joy', sy: 1 - .04 * bo });
    inner += FX.dust(t, FLOP, SUN.benny - 150, G, 6, 22) + FX.dust(t, FLOP, SUN.sammy - 60, G, 4, 23);
    return sunset(t, c, inner);
  });

  // b24: "My coins are still five. Same as this morning."
  cut(C.still, t => {
    const c = camKF(t, [[C.still, [430, 850, 2.2]], [C.lighter, [425, 860, 2.3]]]);
    let inner = sunsetCast(t) + benLie(t, { mood: 'happy', look: [0, -1] });
    let s = sunset(t, c, inner);
    const p1 = ramp(t, W('b24', 'five') - .15, .4), p2 = ramp(t, W('b24', 'same') - .1, .4);
    if (p1 > 0) {
      let g = capsule(560, 120, CREAM, 30);
      for (let i = 0; i < 5; i++) g += coin(-200 + i * 56, 0, 22);
      g += T(140, 14, '= 5', { size: 44, font: 'Fraunces', fill: BROWN });
      s += gT(960, 150, popScale(p1), g);
    }
    if (p2 > 0) s += pill(960, 270, 'same as this morning', { size: 38, k: popScale(p2), op: clamp(p2 * 4) });
    return s;
  });

  // b24 end: "But I feel lighter. Like I got something back." Grandpa Moss strolls up.
  cut(C.lighter, t => {
    const c = camKF(t, [[C.lighter, [420, 830, 2.0]], [SHUFFLE - .3, [330, 800, 1.7]], [C.heart, [300, 800, 1.66]]]);
    const gp = gpWalk(t, SHUFFLE - 2.2, C.heart - .15);
    let inner = sunsetCast(t) + benLie(t, { mood: t > W('b24', 'something') ? 'joy' : 'happy', look: [0, -1], hands: t > W('b24', 'something') - .2 ? [[4, -118], [18, -134]] : [[4, -118], [12, -116]] });
    const fk = prog(t, W('b24', 'lighter') - .2, C.heart, Ease.lin);
    if (fk > 0) { const fx = SUN.benny - 150 + Math.sin(fk * 9) * 40, fy = G - 60 - fk * 300; inner += opG(Math.min(1, fk * 5) * (1 - prog(fk, .8, 1)), gT(fx, fy, 1.3, `<path d="M0 -26Q14 -8 4 22L0 26L-4 22Q-14 -8 0 -26Z" fill="${PAL.milk}"/><path d="M0 -22V24" stroke="${PAL.paper3}" stroke-width="2"/>`, Math.sin(fk * 9) * 30)); }
    inner += A('grandpa', t, { x: gp.x, y: G, s: .8, f: 1, pose: gp.walking ? 'walk' : 'idle', walkPhase: t * 3, smile: 1, look: [.6, .4] });
    return sunset(t, c, inner);
  });

  // b25: "Your heart, son. The coins never should've had it."
  cut(C.heart, t => {
    const c = camKF(t, [[C.heart, [300, 800, 1.66]], [C.tool, [310, 805, 1.72]]]);
    let inner = sunsetCast(t) + benLie(t, { mood: 'happy', look: [-1, -.6], hands: [[4, -118], [18, -134]] });
    inner += A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', smile: 1, look: [.6, .5], headDy: 4 });
    const hk = ramp(t, W('b25', 'heart') - .1, .5);
    if (hk > 0) { const hx = SUN.benny - 124, hy = G - 74 - 14 * hk; inner += `<circle cx="${hx}" cy="${hy}" r="${f1(70 * hk)}" fill="url(#stGlow)" opacity=".8"/>` + heart(hx, hy, 2.6 * popScale(hk) * (1 + .05 * Math.sin(t * 4)), PAL.coral); }
    const ck = env(t, W('b25', 'coins') - .2, C.tool, .3, .6);
    if (ck > 0) { const y = G - 190 - 40 * prog(t, W('b25', 'coins'), C.tool, Ease.lin); inner += opG(ck, crownedCoin(SUN.benny - 60, y, 20, 1) + softX(SUN.benny - 60, y - 10, 34, ramp(t, W('b25', 'never') - .1, .5))); }
    return sunset(t, c, inner);
  });

  // Benny sitting up on the grass, facing Grandpa
  const BSIT = { x: 470, y: G, sit: true, f: -1 };
  // b26: "And I'm done just guarding them. Money's a tool, right?"
  cut(C.tool, t => {
    const c = camKF(t, [[C.tool, [330, 790, 1.85]], [C.build, [340, 785, 1.9]]]);
    const rise = prog(t, C.tool, C.tool + .4, Ease.back);
    let inner = sunsetCast(t) + A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', smile: 1, look: [.8, .3] });
    const tl = t > W('b26', 'tool') - .3;
    inner += bn(t, Object.assign({}, BSIT, { sy: lerp(.8, 1, rise), hands: tl ? [[-64, -150], [60, -160]] : [[-54, -78], [40, -120]], mood: t < W('b26', 'money') ? 'determined' : 'happy', look: [.9, -.2] }));
    let s = sunset(t, c, inner);
    const g1 = ramp(t, W('b26', 'guarding') - .2, .4) * (1 - ramp(t, W('b26', 'money') - .3, .4));
    if (g1 > 0) { let g = ''; for (let i = 0; i < 5; i++) g += coin(-60 + i * 30, 20, 16); g += `<path d="M-100 -60H100V10Q100 60 0 80Q-100 60 -100 10Z" fill="none" stroke="${PAL.slate}" stroke-width="8"/>`; s += thought(1060, 250, 240, 150, g1, scr(camIn(c, BOX_OAK), BSIT.x, G - 240), g + softX(0, 10, 90, ramp(t, W('b26', 'guarding') + .2, .5))); }
    const g2 = ramp(t, W('b26', 'tool') - .25, .4);
    if (g2 > 0) s += thought(1060, 250, 280, 150, g2, scr(camIn(c, BOX_OAK), BSIT.x, G - 240), coin(-110, 0, 36) + curveArrow([-60, 0], [40, 0], -20, ramp(t, W('b26', 'tool'), .4)) + gT(110, 0, 1.1 * popScale(ramp(t, W('b26', 'tool') + .2, .4)), ICON.hammer(1)));
    return s;
  });

  // b26 end: "Tools are for building. I'm gonna build something that helps people."
  cut(C.build, t => {
    const c = camKF(t, [[C.build, [340, 785, 1.9]], [C.servant, [330, 790, 1.8]]]);
    let inner = sunsetCast(t) + A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', smile: 1, look: [.8, .3] });
    inner += bn(t, Object.assign({}, BSIT, { hands: t > W('b26', 'build') - .2 ? [[-74, -160], [78, -170]] : [[-64, -150], [60, -160]], mood: 'excited', look: [.5, -.6], bulbs: prog(t, W('b26', 'build') - .2, W('b26', 'people'), Ease.lin) }));
    let s = sunset(t, c, inner);
    const bp = 1 - ramp(t, En('b26') + .1, .3);
    const bh = ramp(t, W('b26', 'building') - .3, 1.2, Ease.io), hp = ramp(t, W('b26', 'helps') - .1, .5);
    let g = gT(-150, 20, .9, ICON.hammer(1), -20 + 30 * Math.sin(Math.min(1, bh) * 18) * (1 - bh)) + PROP.birdhouse(40, 90, .8, { build: bh, glow: hp });
    g += [0, 1, 2].map(i => heart(120 + i * 40, -60 - i * 26 - 10 * Math.sin(t * 3 + i), 1.6, PAL.coral, hp)).join('');
    if (bp > 0) s += thought(1060, 250, 280, 165, bp, scr(camIn(c, BOX_OAK), BSIT.x, G - 240), g);
    return s;
  });

  // b27: "Mm-hmm. Now that sounds like a servant at work. Shall we thank the Master?"
  cut(C.servant, t => {
    const c = camKF(t, [[C.servant, [320, 790, 1.62]], [C.pray, [320, 795, 1.68]]]);
    const up = t > W('b27', 'master') - .3;
    let inner = sunsetCast(t) + A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', smile: 1, look: up ? [.4, -1] : [.8, .3], browLift: up ? 1 : 0 });
    inner += bn(t, Object.assign({}, BSIT, { hands: [[-54, -78], [40, -120]], mood: 'happy', look: up ? [-.4, -1] : [1, -.2] }));
    if (up) inner += `<g opacity="${f2(.5 * ramp(t, W('b27', 'master') - .3, 1))}"><path d="M-120 -400L600 -400L460 900L40 900Z" fill="${PAL.honeyLit}" opacity=".25"/></g>`;
    let s = sunset(t, c, inner);
    const sp = ramp(t, W('b27', 'servant') - .35, .35), dp = prog(t, W('b27', 'servant') - .1, W('b27', 'servant') + 1.6, Ease.lin);
    if (sp > 0) {
      const g = `<rect x="-346" y="-142" width="692" height="284" rx="18" fill="${PAL.woodDk}"/><rect x="-330" y="-126" width="660" height="252" rx="10" fill="#2f3d3a"/>` + PROP.chalkDiagram('servant', 14, -8, 1, { p: dp });
      s += gT(960, 190, popScale(sp) * (1 - .0 * sp), g) ;
    }
    return s;
  });

  // b28-b29: "Can I?" ... "God, You're my Master, not the coins. Help me keep my hands open."
  cut(C.pray, t => {
    const c = camKF(t, [[C.pray, [440, 800, 2.1]], [C.wide, [450, 808, 2.3]]]);
    const bow = t > S('b29') - .2, open = prog(t, W('b29', 'hands') - .2, W('b29', 'open') + .3, Ease.io);
    const hands = bow ? [[lerp(4, -26, open), lerp(-120, -104, open)], [lerp(14, 54, open), lerp(-120, -104, open)]] : [[-54, -78], [40, -120]];
    let inner = sunsetCast(t, { sammyO: { mood: 'sleepy' } }) + A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', closed: bow, smile: 1, headDy: bow ? 8 : 0, look: [.8, .3] });
    inner += bn(t, Object.assign({}, BSIT, { hands, mood: bow ? 'pray' : 'excited', look: [1, -.3], rot: bow ? -4 : 0 }));
    if (open > 0) inner += FX.sparkles(t, BSIT.x - 14, G - 110, 50, 4, 31);
    return sunset(t, c, inner);
  });

  // b29 end - b30: "And thanks for Sammy. Even the sticky parts. Amen." "Amen!"
  cut(C.wide, t => {
    const c = camKF(t, [[C.wide, [440, 800, 1.5]], [C.blue, [450, 800, 1.56]]]);
    const peek = t > W('b29', 'sammy') - .1, amen = t > S('b30') - .15, ab = Math.exp(-Math.pow((t - S('b30') - .1) / .12, 2));
    const so = { mood: amen ? 'joy' : peek ? 'happy' : 'sleepy', blush: t > W('b29', 'sticky') ? 1 : 0, look: [1, 0] };
    let inner = sunsetCast(t, { sammy: !amen, sammyO: so }) + A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', closed: !amen, smile: 1, headDy: amen ? 0 : 8, look: [.8, .3] });
    if (amen) inner += A('sammy', t, { x: SUN.sammy - 60, y: G - 20 * ab, f: -1, pose: 'raise', coin: false, mood: 'joy', sx: 1 - .05 * ab, sy: 1 + .08 * ab });
    inner += bn(t, Object.assign({}, BSIT, { hands: [[4, -120], [14, -120]], mood: t > S('b30') ? 'joy' : 'pray', look: [1, -.3], rot: amen ? 0 : -4 }));
    return sunset(t, c, inner);
  });

  // b31 (hold): from inside his cap, a crumpled blueprint: "IDEA #9" (a cup, berries, lots of question marks)
  cut(C.blue, t => {
    const c = camKF(t, [[C.blue, [450, 830, 2.2]], [UNFOLD + .2, [440, 800, 2.3]], [S('o00'), [430, 790, 2.36]]]);
    const reach = prog(t, C.blue, UNFOLD - .35, Ease.io), pull = prog(t, UNFOLD - .35, UNFOLD, Ease.io), u = prog(t, UNFOLD, UNFOLD + .8, Ease.out);
    let nh = [lerp(40, 30, reach), lerp(-120, -262, reach)];
    if (pull > 0) nh = [lerp(30, 70, pull), lerp(-262, -170, pull)];
    const o = Object.assign({}, BSIT, { hands: [[-54, -78], nh], mood: u > .5 ? 'excited' : 'happy', look: u > 0 ? [.6, .3] : [.2, -.8] });
    let inner = sunsetCast(t) + A('grandpa', t, { x: SUN.gp, y: G, s: .8, f: 1, pose: 'idle', smile: 1, look: [.8, .2] }) + bn(t, o);
    const hp = bnHand(t, o, 1);
    if (pull > 0 && u <= 0) inner += PROP.blueprint(hp[0], hp[1] - 8, .16, { unfold: .1 });
    let s = sunset(t, c, inner);
    if (u > 0) {
      const q = scr(camIn(c, BOX_OAK), hp[0], hp[1]), k = prog(t, UNFOLD, UNFOLD + .8, Ease.io);
      s += gT(lerp(q[0], 1470, k), lerp(q[1], 320, k), lerp(.35, 1.55, k), PROP.blueprint(0, 0, 1, { unfold: u, rot: lerp(-10, -3, k) }));
      const sp = env(t, SPK2 - .1, SPK2 + 1.2, .1, .5);
      if (sp > 0) s += FX.sparkles(t, 1470, 320, 280, 9, 41) + FX.star(1620, 190, 22 * sp, sp);
    }
    return s;
  });

  // ═════════════ THE OWL'S DEEP DIVE: GOOD SERVANT, BAD MASTER ═════════════
  const SWOOP = sfxAt('swoop', S('o00') - .2, S('o00') + .2), LADDER = sfxAt('e3_ladder', S('o00'), S('o00') + .9), PAGES = sfxAt('pages', S('o00'), S('o00') + 1.9);
  const NOPE = sfxAt('e3_nope', S('o08'), W('o08', 'money') + .5), CORRECT = sfxAt('correct', S('o08'), W('o08', 'love') - .4), STAMP = sfxAt('stamp', S('o09'), W('o09', 'trap'));
  const WATER = sfxAt('e3_water', S('o12'), S('o12')), TAP1 = sfxAt('e3_shell_tap', S('o12'), S('o12') + 1), TAP2 = sfxAt('e3_shell_tap', TAP1 + .1, TAP1 + .6), TAP3 = sfxAt('e3_shell_tap', TAP2 + .1, TAP2 + .6);
  const PAT = sfxAt('e3_pat', S('o15'), S('o15') + .5), SPK3 = sfxAt('sparkle', S('o15'), S('o15') + 1.2);
  const LX = 305, LY = 1040, LS = .9, LAND = SWOOP + .6;
  const ladderX = t => lerp(LX - 50, LX, prog(t, LADDER, LADDER + .8, Ease.out));
  const perch = t => [ladderX(t) + 52 * LS, LY - 560 * LS];
  const J1 = [115, -150], J2 = [140, -60];   // the two journals by her wing (relative to her perch)
  const LC = [860, 610, 1.3];
  const O = {
    land: S('o00'), teaser: W('o01', 'sprouts') - .64, prov: S('o02') - .16, kr: S('o03') - .15, kr2: W('o03', 'lower') - .17, dit: S('o05') - .11, res: S('o06') - .13,
    verse: S('o08'), tool: S('o09') - .14, oaks: S('o10') - .11, master: W('o10', 'frightens') - .6, sprouts: S('o11') - .14, kelp: W('o11', 'see') - .17,
    tap: S('o12') - .13, tuck: S('o13') - .08, boss: S('o14') - .15, pat: S('o15') - .13,
  };
  function owlOn(t, o = {}) {
    const [px, py] = perch(t);
    const swoop = prog(t, SWOOP - .3, LAND, Ease.out);
    let x = px, y = py, pose = o.pose || 'gesture', rot = 0;
    if (swoop < 1) { const q = arcPt(swoop, [2100, -160], [px, py], -160); x = q[0]; y = q[1]; pose = Math.floor(t * 9) % 2 ? 'present' : 'point'; rot = -16 * (1 - swoop); }
    const lb = Math.exp(-Math.pow((t - LAND - .06) / .1, 2));
    let s = A('owl', t, { x, y, s: 1.1, pose, mood: o.mood || 'happy', look: o.look || [.6, -.1], wink: o.wink, tilt: o.tilt, rot, sx: 1 + .06 * lb, sy: 1 - .07 * lb });
    if (swoop < 1) s += FX.feathers(t, SWOOP, x, y - 200, 5, 21);
    return s;
  }
  function journals(t, o = {}) {
    const [px, py] = perch(t); let s = '';
    [[J1, PAL.teal, 0, o.j1], [J2, PAL.plum, 1, o.j2]].forEach(([J, col, i, hide]) => {
      if (hide) return;
      const a = PAGES - .3 + i * .22, k = prog(t, a, a + .9, Ease.io);
      if (k <= 0) return;
      const start = [1300 + i * 240, 280 + i * 120], end = [px + J[0], py + J[1] + Math.sin(t * 2.2 + i) * 6];
      const q = arcPt(k, start, end, 140);
      s += PROP.journal(q[0], q[1], 1.6, { t: t + i, flap: k < 1 ? 1 : 0, col, rot: k < 1 ? lerp(-30, 0, k) : -6 + i * 10 });
    });
    return s;
  }
  const ladder = t => PROP.libLadder(ladderX(t), LY, LS, { roll: (ladderX(t) - LX + 50) * 4.4 });
  const libOwl = (t, o = {}) => ladder(t) + owlOn(t, o) + journals(t, o);
  const BX = 1340;
  const board = (y0 = 60, h = 790, w = 1060) => FX.parch(BX, y0 + h / 2, w, h, '', 1);
  const kicker = (y, s, op = 1) => op <= 0 ? '' : opG(op, T(BX, y, s, { size: 30, fill: TEAL, ls: 5 }));
  const source = (lines, p) => p <= 0 ? '' : `<g transform="translate(40 1046) scale(1.04) translate(-40 -1046)">${FX.source(lines, p)}</g>`;
  const SRC_KR = ['Kasser & Ryan (1993)', '\u201cA Dark Side of the American Dream\u201d', 'Journal of Personality and Social Psychology'];
  const SRC_DIT = ['Dittmar, Bond, Hurst & Kasser (2014)', '\u201cThe Relationship Between Materialism and Personal Well-Being:', 'A Meta-Analysis\u201d \u2014 Journal of Personality and Social Psychology'];
  function bookCover(x, y, w, h, lines, year, col, p, rot = 0) {
    if (p <= 0) return '';
    const F = 'Fraunces', iw = w - 70;
    let g = `<rect x="${f1(-w / 2 + 8)}" y="${f1(-h / 2 + 12)}" width="${w}" height="${h}" rx="12" fill="${SHD}" opacity=".22"/><rect x="${f1(w / 2 - 14)}" y="${f1(-h / 2 + 8)}" width="22" height="${h - 14}" rx="4" fill="${PAL.paper}"/>`;
    g += `<rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${w}" height="${h}" rx="12" fill="${col}"/><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="26" height="${h}" rx="10" fill="${SHD}" opacity=".2"/>`;
    g += `<rect x="${f1(-w / 2 + 38)}" y="${f1(-h / 2 + 18)}" width="${w - 56}" height="${h - 36}" rx="6" fill="none" stroke="${PAL.ochreLit}" stroke-width="3"/>`;
    const lh = 38, top = -h / 2 + 30 + (h - 130 - lines.length * lh) / 2;
    lines.forEach((ln, i) => { const fs = Math.max(28, fitSize(ln, iw, 32, F, 900)); g += T(13, top + (i + 1) * lh - 8, ln, { size: fs, font: F, fill: CREAM }); });
    g += `<path d="M-27 ${f1(h / 2 - 78)}H53" stroke="${PAL.ochreLit}" stroke-width="3"/>` + T(13, h / 2 - 36, year, { size: 32, fill: PAL.honeyLit, ls: 2 });
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${f2(popScale(Math.min(1, p)))})">${g}</g>`;
  }
  // a journal flying from her wing (world) to a board spot (screen), becoming the book cover there
  function flyBook(t, c, t0, J, col, to, cover) {
    const k = prog(t, t0, t0 + .8, Ease.io);
    if (k <= 0) return '';
    if (k < 1) { const [px, py] = perch(t), a = scr(c, px + J[0], py + J[1]), q = arcPt(k, a, to, 120); return gT(q[0], q[1], lerp(1.6 * c[2], 2.6, k), PROP.journal(0, 0, 1, { t, flap: 1, col })); }
    return cover(prog(t, t0 + .8, t0 + 1.2, Ease.lin));
  }
  const target = (x, y, r, centre, p) => p <= 0 ? '' : gT(x, y, popScale(Math.min(1, p)), [1, .7, .42].map((k, i) => `<circle r="${f1(r * k)}" fill="${[PAL.paper2, PAL.milk, PAL.paper3][i]}" stroke="${PAL.ochreLit}" stroke-width="3"/>`).join('') + (centre || ''));
  function meter(x, y, h, k, col, p) { // a well-being bar: base at y, filled to k of h
    if (p <= 0) return '';
    const kk = k * Ease.out(clamp(p));
    return `<rect x="${x - 34}" y="${y - h}" width="68" height="${h}" rx="14" fill="${PAL.paper3}"/><rect x="${x - 24}" y="${f1(y - 10 - (h - 20) * kk)}" width="48" height="${f1((h - 20) * kk)}" rx="10" fill="${col}"/>`;
  }
  const arrowV = (x, y, up, col, s = 1) => gT(x, y, s, `<path d="M-9 ${up ? 18 : -18}V${up ? -4 : 4}H-20L0 ${up ? -24 : 24}L20 ${up ? -4 : 4}H9V${up ? 18 : -18}Z" fill="${col}"/>`);
  const quill = (x, y, s) => gT(x, y, s, `<path d="M-40 40Q-10 -10 40 -50Q10 -4 -34 44Z" fill="${PAL.milk}"/><path d="M-40 40Q-10 -10 40 -50" stroke="${PAL.greyD}" stroke-width="3" fill="none"/><path d="M-40 40L-48 52" stroke="${INK}" stroke-width="4"/>`);
  const servantCoin = (x, y, r, p = 1) => p <= 0 ? '' : gT(x, y, popScale(Math.min(1, p)), coin(0, 0, r) + heart(r * 1.25, -r * .9, r / 22, PAL.coral) + heart(r * 1.6, -r * .2, r / 30, PAL.coral));

  // o00: Professor Hoot swoops in, lands on the rolling ladder; two journals fly to her wing
  cut(O.land, t => {
    const c = camKF(t, [[O.land, [1020, 560, 1.0]], [S('o01') + .4, [1020, 560, 1.0]], [W('o01', 'pull'), LC]]);
    return lib(t, c, libOwl(t, { pose: t < S('o01') ? 'present' : 'gesture', look: [.5, -.1] })) + FX.segCard("Owl's Deep Dive", 'Good Servant, Bad Master', prog(t, S('o00') - .1, S('o01') + 1.0, Ease.lin));
  });

  // o01 end: "Sprouts, don't wander off, because I've got an animal that uses tools." (a teaser card)
  cut(O.teaser, t => {
    let s = lib(t, LC, libOwl(t, { pose: t > W('o01', 'animal') - .2 ? 'present' : 'gesture', look: [1, -.1], wink: env(t, W('o01', 'wander') - .1, W('o01', 'wander') + .5, .1, .1) }));
    const p = ramp(t, W('o01', 'animal') - .4, .5);
    if (p > 0) {
      let g = `<path d="M-300 60Q-150 40 0 60T300 60V190H-300Z" fill="${PAL.teal}"/><path d="M-300 74Q-150 54 0 74T300 74" stroke="${PAL.tealLit}" stroke-width="5" fill="none"/>`;
      g += T(0, 30, '?', { size: 170, font: 'Fraunces', fill: PAL.tealDk });
      g += chip(-190, -90, 64, gT(0, 0, .9, ICON.pebble(1)), ramp(t, W('o01', 'uses') - .2, .4)) + chip(190, -90, 64, gT(0, 0, .85, ICON.hammer(1)), ramp(t, W('o01', 'tools') - .2, .4));
      g += T(0, 250, 'an animal that uses tools', { size: 40, fill: BROWN });
      s += FX.parch(BX, 470, 760, 640, g, p, { _raw: true });
    }
    return s;
  });

  // o02: the old proverb (author unknown), and "research suggests the proverb has a point"
  cut(O.prov, t => {
    const c = camKF(t, [[O.prov, LC], [O.kr, [870, 605, 1.32]]]);
    let s = lib(t, c, libOwl(t, { pose: between(t, W('o02', 'money') - .3, W('o02', 'master') + 1) ? 'present' : 'gesture', look: [1, -.1] })) + board();
    s += kicker(140, 'AN OLD PROVERB', ramp(t, W('o02', 'proverb') - .3, .4));
    const q1 = ramp(t, W('o02', 'nobody') - .25, .4);
    if (q1 > 0) s += opG(q1, quill(960, 235, 1) + T(1005, 222, '?', { size: 56, font: 'Fraunces', fill: TERRA }) + T(1060, 248, 'Who said it first? Nobody is sure.', { size: 36, fill: INK, anchor: 'start', max: 700 }));
    const pv = ramp(t, W('o02', 'money') - .3, .5);
    if (pv > 0) {
      const sv = ramp(t, W('o02', 'servant') - .2, .4), ms = ramp(t, W('o02', 'master') - .2, .4);
      s += opG(pv, T(BX, 390, '\u201cMoney is a good servant', { size: 58, font: 'Fraunces', fill: BROWN, max: 960 }) + T(BX, 470, 'but a bad master.\u201d', { size: 58, font: 'Fraunces', fill: BROWN, max: 960 }));
      if (sv > 0) s += `<path d="M${BX + 60} 406H${f1(BX + 60 + 330 * sv)}" stroke="${SAGE}" stroke-width="6" stroke-linecap="round"/>`;
      if (ms > 0) s += `<path d="M${BX - 110} 486H${f1(BX - 110 + 340 * ms)}" stroke="${TERRA}" stroke-width="6" stroke-linecap="round"/>`;
      s += servantCoin(1090, 610, 44, sv) + (sv > 0 ? opG(sv, T(1090, 700, 'good servant', { size: 34, fill: SAGE })) + check(1170, 570, 1, ramp(t, W('o02', 'servant') + .2, .4)) : '');
      if (ms > 0) s += gT(1590, 610, popScale(ms), crownedCoin(0, 0, 44, 1)) + opG(ms, T(1590, 700, 'bad master', { size: 34, fill: TERRA })) + softX(1590, 600, 56, ramp(t, W('o02', 'master') + .3, .5));
    }
    const rp = ramp(t, W('o02', 'research') - .3, .4);
    if (rp > 0) s += pill(BX, 800, 'Modern research: the proverb has a point', { size: 36, k: popScale(rp), op: clamp(rp * 4), font: 'Nunito', icon: gT(0, 0, .45, ICON.book(1)), iconW: 56 }) + check(BX + 470, 800, .9, ramp(t, W('o02', 'point') - .2, .4));
    return s;
  });

  // o03: Kasser & Ryan: money at the very centre of life goals
  cut(O.kr, t => {
    const c = camKF(t, [[O.kr, [870, 605, 1.32]], [O.kr2, [860, 610, 1.3]]]);
    const flyT = W('o03', 'psychologists') - .1;
    let s = lib(t, c, libOwl(t, { pose: between(t, flyT - .2, flyT + .8) ? 'point' : 'gesture', look: [1, -.1], j1: t > flyT })) + board();
    s += kicker(130, 'PSYCHOLOGISTS', ramp(t, W('o03', 'psychologists') - .2, .4));
    s += flyBook(t, camIn(c, BOX_IN), flyT, J1, PAL.teal, [1060, 420], p => bookCover(1060, 420, 300, 380, ['A Dark Side', 'of the', 'American', 'Dream'], '1993', PAL.tealDk, 1));
    const nm = ramp(t, W('o03', 'tim') - .2, .4);
    if (nm > 0) s += opG(nm, T(1060, 660, 'Tim Kasser', { size: 36, fill: INK }) + T(1060, 706, '& Richard Ryan', { size: 36, fill: INK }));
    const tp = ramp(t, W('o03', 'financial') - .3, .5), ce = ramp(t, W('o03', 'center') - .2, .4);
    s += target(1560, 400, 170, ce > 0 ? gT(0, -ce * 0, popScale(ce), coin(0, 0, 38, { glow: .5 })) : '', tp);
    if (tp > 0) s += opG(tp, T(1560, 620, 'financial success', { size: 36, fill: BROWN }) + T(1560, 664, 'at the very center', { size: 36, fill: BROWN }) + T(1560, 708, 'of life goals', { size: 36, fill: BROWN }));
    s += source(SRC_KR, prog(t, W('o03', 'tim') - .2, En('o04') - .1, Ease.lin));
    return s;
  });

  // o03 end: "...tended to report lower well-being than people who prized relationships, personal growth, and community."
  cut(O.kr2, t => {
    const c = camKF(t, [[O.kr2, [860, 610, 1.3]], [O.dit, [862, 608, 1.32]]]);
    let s = lib(t, c, libOwl(t, { pose: 'gesture', look: [1, -.1], j1: true })) + board(60, 800);
    s += kicker(130, 'KASSER & RYAN, 1993');
    const lw = ramp(t, W('o03', 'lower') - .25, .5);
    s += target(1080, 290, 110, coin(0, 0, 30), 1) + T(1080, 446, 'money at the center', { size: 34, fill: BROWN });
    s += meter(1080, 750, 190, .34, PAL.slate, lw) + (lw > 0 ? arrowV(1180, 700, false, TERRA, 1.2) : '');
    s += meter(1600, 750, 190, .8, PAL.moss, ramp(t, W('o03', 'community') - .1, .6)) + (t > W('o03', 'community') ? arrowV(1500, 640, true, SAGE, 1.2) : '');
    if (lw > 0) s += opG(lw, T(1340, 680, 'well-being', { size: 36, fill: INK }));
    const r1 = ramp(t, W('o03', 'relationships') - .2, .4), r2 = ramp(t, W('o03', 'personal') - .2, .4), r3 = ramp(t, W('o03', 'community') - .2, .4);
    let mid = chip(-70, -40, 44, heart(-8, 2, 1.9, PAL.coral) + heart(12, 8, 1.4, PAL.coralLit), r1) + chip(70, -40, 44, sprout(0, 26, .8), r2) + chip(0, 62, 44, gT(0, 0, .52, ICON.house(1)), r3);
    s += target(1600, 290, 110, mid, r1);
    if (r1 > 0) s += opG(r1, T(1600, 446, 'relationships', { size: 34, fill: BROWN })) + opG(r2, T(1600, 488, 'personal growth', { size: 34, fill: BROWN })) + opG(r3, T(1600, 530, 'community', { size: 34, fill: BROWN }));
    s += source(SRC_KR, prog(t, W('o03', 'tim') - .2, En('o04') - .1, Ease.lin));
    return s;
  });

  // o05: Dittmar and colleagues, two decades later: a meta-analysis, "a study of studies"
  cut(O.dit, t => {
    const c = camKF(t, [[O.dit, [862, 608, 1.32]], [O.res, [860, 610, 1.3]]]);
    const flyT = W('o05', 'helga') - .2;
    let s = lib(t, c, libOwl(t, { pose: between(t, flyT - .2, flyT + .8) ? 'point' : 'gesture', look: [1, -.1], j1: true, j2: t > flyT })) + board(60, 800);
    const tl = ramp(t, W('o05', 'two') - .2, .6);
    if (tl > 0) s += opG(tl, T(920, 150, '1993', { size: 36, fill: TEAL }) + `<path d="M980 138H${f1(980 + 640 * tl)}" stroke="${PAL.ochreDk}" stroke-width="5" stroke-dasharray="12 8"/>` + (tl > .95 ? T(1700, 150, '2014', { size: 36, fill: PAL.plumDk }) + T(1300, 118, 'two decades later', { size: 30, fill: BROWN }) : ''));
    s += flyBook(t, camIn(c, BOX_IN), flyT, J2, PAL.plum, [1030, 470], p => bookCover(1030, 470, 360, 470, ['The Relationship', 'Between', 'Materialism and', 'Personal', 'Well-Being'], '2014', PAL.plumDk, 1));
    const nm = ramp(t, W('o05', 'dittmore') - .1, .4);
    if (nm > 0) s += opG(nm, T(1030, 750, 'Helga Dittmar', { size: 34, fill: INK }) + T(1030, 792, '& colleagues', { size: 34, fill: INK }));
    const hs = prog(t, W('o05', 'hundreds') - .3, W('o05', 'meta') - .1, Ease.lin), meta = ramp(t, W('o05', 'meta') - .2, .4), sos = ramp(t, W('o05', 'study') - .2, .4);
    if (hs > 0) {
      for (let i = 0; i < 26; i++) {
        const a = i / 26, st = W('o05', 'hundreds') - .3 + a * 1.3, k = prog(t, st, st + .7, Ease.in);
        if (k <= 0) continue;
        const x0 = 1560 + (hash(i * 3.3) - .5) * 380, y0 = 290 + hash(i * 1.7) * 130;
        const x = lerp(x0, 1560, k * k), y = lerp(y0, 560, k);
        s += opG(1 - prog(k, .85, 1), gT(x, y, .9 - .5 * k, `<rect x="-22" y="-28" width="44" height="56" rx="4" fill="${PAL.milk}" stroke="${PAL.ochreLit}" stroke-width="2"/><path d="M-12 -12H12M-12 0H12M-12 12H6" stroke="${PAL.greyL}" stroke-width="3"/>`, (hash(i) - .5) * 40));
      }
      s += opG(clamp(hs * 3), T(1560, 250, 'hundreds of samples', { size: 34, fill: BROWN }));
    }
    if (meta > 0) {
      s += gT(1560, 600, popScale(meta), `<path d="M-130 -80H130L60 20V70H-60V20Z" fill="${PAL.tealDk}"/><path d="M-118 -72H118L52 18V62H-52V18Z" fill="${PAL.teal}"/>` + `<rect x="-170" y="82" width="340" height="126" rx="14" fill="${PAL.milk}" stroke="${PAL.tealDk}" stroke-width="5"/>`);
      s += opG(meta, T(1560, 732, 'META-ANALYSIS', { size: 34, fill: TEAL, ls: 1 }));
      if (sos > 0) s += opG(sos, T(1560, 778, 'a study of studies', { size: 32, fill: BROWN }));
    }
    s += source(SRC_DIT, prog(t, W('o05', 'dittmore') - .1, En('o07') - .1, Ease.lin));
    return s;
  });

  // o06: "the more materialistic people's values, the lower their well-being" — modest, correlation is not causation, remarkably consistent
  cut(O.res, t => {
    const c = camKF(t, [[O.res, [860, 610, 1.3]], [O.verse, [866, 606, 1.32]]]);
    let s = lib(t, c, libOwl(t, { pose: between(t, W('o06', 'correlation') - .2, W('o06', 'causation') + .8) ? 'point' : 'gesture', look: [1, -.1], j1: true, j2: true })) + board(60, 800);
    s += kicker(125, 'ON AVERAGE', ramp(t, W('o06', 'average') - .2, .4));
    const x0 = 880, y0 = 620, w = 560, h = 400, ax = ramp(t, W('o06', 'average') - .1, .5);
    if (ax > 0) {
      s += opG(ax, `<path d="M${x0} ${y0 - h}V${y0}H${x0 + w}" stroke="${INK}" stroke-width="5" fill="none"/><path d="M${x0 - 12} ${y0 - h + 14}L${x0} ${y0 - h}L${x0 + 12} ${y0 - h + 14}M${x0 + w - 14} ${y0 - 12}L${x0 + w} ${y0}L${x0 + w - 14} ${y0 + 12}" stroke="${INK}" stroke-width="5" fill="none"/>`);
      s += opG(ax, T(x0 + w / 2, y0 + 50, 'more materialistic values', { size: 32, fill: INK }) + `<g transform="translate(${x0 - 30} ${y0 - h / 2}) rotate(-90)">${T(0, 0, 'well-being', { size: 32, fill: INK })}</g>`);
      const dp = ramp(t, W('o06', 'materialistic') - .2, .8);
      for (let i = 0; i < 34; i++) { const u = hash(i * 2.7), v = .72 - .3 * u + (hash(i * 5.1) - .5) * .42; if (dp * 34 > i) s += `<circle cx="${f1(x0 + 30 + u * (w - 60))}" cy="${f1(y0 - 30 - clamp(v, .05, .95) * (h - 60))}" r="8" fill="${PAL.teal}" opacity=".75"/>`; }
      const lp = ramp(t, W('o06', 'lower') - .2, .7);
      if (lp > 0) s += `<path d="M${x0 + 30} ${f1(y0 - 30 - .72 * (h - 60))}L${f1(x0 + 30 + lp * (w - 60))} ${f1(y0 - 30 - (.72 - .3 * lp) * (h - 60))}" stroke="${TERRA}" stroke-width="8" stroke-linecap="round"/>`;
      if (lp > .9) s += T(x0 + w + 30, y0 - 30 - .42 * (h - 60) + 44, 'lower', { size: 34, fill: TERRA });
    }
    const md = ramp(t, W('o06', 'modest') - .2, .4), cc = ramp(t, W('o06', 'correlation') - .2, .4), rc = ramp(t, W('o06', 'remarkably') - .2, .4);
    s += pill(1640, 260, 'a modest effect', { size: 34, k: popScale(md), op: clamp(md * 4), font: 'Nunito' });
    if (cc > 0) s += opG(clamp(cc * 4), gT(1640, 384, popScale(cc), capsule(390, 104, CREAM, 26) + T(0, -6, 'correlation is', { size: 32 }) + T(0, 30, 'not causation', { size: 32 })));
    if (rc > 0) {
      let g = '';
      for (let i = 0; i < 6; i++) { const gx = (i % 3) * 110 - 110, gy = Math.floor(i / 3) * 90; const kk = ramp(t, W('o06', 'remarkably') - .2 + i * .1, .3); g += opG(kk, `<rect x="${gx - 44}" y="${gy - 34}" width="88" height="68" rx="8" fill="${PAL.milk}" stroke="${PAL.ochreLit}" stroke-width="3"/><path d="M${gx - 30} ${gy - 16}L${gx + 30} ${gy + 16}" stroke="${TERRA}" stroke-width="5" stroke-linecap="round"/>`); }
      s += gT(1640, 530, 1, g) + T(1640, 700, 'remarkably consistent', { size: 34, fill: BROWN, max: 380 }) + check(1800, 480, .9, ramp(t, W('o06', 'consistent') - .1, .4));
    }
    s += source(SRC_DIT, prog(t, W('o05', 'dittmore') - .1, En('o07') - .1, Ease.lin));
    return s;
  });

  // o08: the misquote, gently crossed out; the verse itself (the caret puts "love of" back); the Greek
  cut(O.verse, t => {
    const c = camKF(t, [[O.verse, [866, 606, 1.32]], [O.tool, [860, 612, 1.3]]]);
    let s = lib(t, c, libOwl(t, { pose: between(t, W('o08', 'says') - .3, W('o08', 'greek')) ? 'book' : 'gesture', look: [1, -.1], j1: true, j2: true })) + board(60, 820);
    const mq = ramp(t, W('o08', 'misquote') - .3, .45), nx = ramp(t, NOPE - .1, .5), dim = ramp(t, W('o08', 'says') - .3, .6);
    s += kicker(130, 'A VERSE PEOPLE OFTEN MISQUOTE', mq);
    if (mq > 0) {
      const y = lerp(250, 222, dim), k = lerp(1, .82, dim);
      s += gT(BX, y, k * popScale(mq), capsule(820, 110, PAL.paper2, 24) + T(0, 16, '\u201cMoney is the root of all evil.\u201d', { size: 44, font: 'Fraunces', fill: lerp(0, 1, dim) > .5 ? PAL.greyD : INK, max: 760 }) + opG(1 - dim, T(-300, -74, 'the misquote', { size: 28, fill: TERRA, anchor: 'start' })), 0);
      if (nx > 0) s += gT(BX, y, k, `<path d="M-380 0H${f1(-380 + 760 * nx)}" stroke="${TERRA}" stroke-width="8" stroke-linecap="round" opacity=".85"/>`);
    }
    const vp = ramp(t, W('o08', 'says') - .25, .5), ins = ramp(t, CORRECT - .15, .45);
    if (vp > 0) {
      let g = FX.parch(0, 0, 900, 300, '', 1) + '';
      const l1 = '\u201cFor the', l2 = 'money is', fs = 52, F = 'IM Fell English';
      const wA = textW(l1 + ' ', fs, F, 400), wB = textW(l2, fs, F, 400), wIns = textW('love of ', fs, F, 400) * ins;
      const tot = wA + wIns + wB, x0 = -tot / 2;
      g += `<text x="${f1(x0)}" y="-40" font-family="${F}" font-size="${fs}" fill="#5b2a14">${esc(l1)}</text>`;
      if (ins > 0) g += opG(ins, `<text x="${f1(x0 + wA)}" y="-40" font-family="${F}" font-size="${fs}" fill="${TERRA}">love of</text>`) + `<path d="M${f1(x0 + wA - 4)} -4L${f1(x0 + wA + wIns / 2 - 4)} -24L${f1(x0 + wA + wIns - 4)} -4" stroke="${TERRA}" stroke-width="5" fill="none" opacity="${f2(ins)}"/>`;
      g += `<text x="${f1(x0 + wA + wIns)}" y="-40" font-family="${F}" font-size="${fs}" fill="#5b2a14">${esc(l2)}</text>`;
      g += `<text x="0" y="30" text-anchor="middle" font-family="${F}" font-size="${fs}" fill="#5b2a14">the root of all evil\u201d</text>`;
      g += T(0, 100, '\u2014 1 Timothy 6:10 (KJV)', { size: 34, font: 'Fraunces', weight: 700, fill: TEAL, italic: true });
      s += gT(BX, 500, popScale(vp), g);
    }
    const gk = ramp(t, W('o08', 'greek') - .2, .4), gk2 = ramp(t, W('o08', 'kinds') - .4, .4);
    if (gk > 0) s += opG(gk, T(BX, 730, 'The Greek can also be read:', { size: 34, fill: BROWN }));
    if (gk2 > 0) s += opG(gk2, T(BX, 790, '\u201ca root of all kinds of evil\u201d', { size: 42, font: 'Fraunces', fill: INK, max: 900 }));
    return s;
  });

  // o09: "Money is a tool. Loving it is the trap."
  function cage(x, y, s, drop) {
    let g = heart(0, 30, 3.6, PAL.coral) + coin(0, -40 + 0, 14);
    const yy = lerp(-220, 0, drop);
    g += `<g transform="translate(0 ${f1(yy)})"><path d="M-90 80V-40Q-90 -120 0 -124Q90 -120 90 -40V80" stroke="${PAL.slateDk}" stroke-width="8" fill="none"/>${[-54, -18, 18, 54].map(bx => `<path d="M${bx} 80V-90" stroke="${PAL.slate}" stroke-width="6"/>`).join('')}<path d="M-100 80H100" stroke="${PAL.slateDk}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="-130" r="10" fill="${PAL.slateDk}"/></g>`;
    return gT(x, y, s, g);
  }
  cut(O.tool, t => {
    const c = camKF(t, [[O.tool, [860, 612, 1.3]], [O.oaks, [850, 615, 1.34]]]);
    let s = lib(t, c, libOwl(t, { pose: t > W('o09', 'loving') - .2 ? 'point' : 'present', look: [1, -.1], mood: t > W('o09', 'loving') ? 'stern' : 'happy', j1: true, j2: true })) + board(60, 800);
    const a = ramp(t, W('o09', 'money') - .2, .4), b = ramp(t, W('o09', 'loving') - .2, .4), drop = prog(t, STAMP - .25, STAMP, Ease.in);
    const [jx, jy] = shake(t, STAMP, 6, .3);
    if (a > 0) s += gT(1090, 390, popScale(a), coin(-70, 0, 46) + curveArrow([-14, 0], [40, 0], -10, 1) + gT(90, 0, 1.3, ICON.hammer(1))) + opG(a, T(1090, 580, 'Money is a tool.', { size: 44, font: 'Fraunces', fill: SAGE }));
    if (b > 0) s += gT(1590 + jx, 400 + jy, popScale(b), cage(0, 0, 1, drop)) + opG(b, T(1590, 580, 'Loving it is the trap.', { size: 44, font: 'Fraunces', fill: TERRA, max: 480 }));
    return s;
  });

  // o10: for the Oaks: look at your wallet or banking app: "If this vanished tomorrow, would my sense of who I am vanish with it?"
  const wallet = (x, y, s, gone = 0) => gT(x, y, s, gone < 1 ? opG(1 - gone, `<rect x="-90" y="-60" width="180" height="120" rx="18" fill="${PAL.woodDk}"/><rect x="-90" y="-60" width="180" height="40" rx="14" fill="${PAL.wood}"/><rect x="40" y="-14" width="58" height="36" rx="10" fill="${PAL.wood}"/><circle cx="62" cy="4" r="7" fill="${PAL.ochre}"/>`) + (gone > 0 ? `<rect x="-90" y="-60" width="180" height="120" rx="18" fill="none" stroke="${PAL.greyD}" stroke-width="4" stroke-dasharray="10 8" opacity="${f2(gone)}"/>` : '') : `<rect x="-90" y="-60" width="180" height="120" rx="18" fill="none" stroke="${PAL.greyD}" stroke-width="4" stroke-dasharray="10 8"/>`);
  const phone = (x, y, s, gone = 0) => gT(x, y, s, opG(1 - gone, gT(0, 0, 1.2, ICON.phone(1)) + coin(0, -4, 16)) + (gone > 0 ? `<rect x="-42" y="-70" width="84" height="140" rx="14" fill="none" stroke="${PAL.greyD}" stroke-width="4" stroke-dasharray="10 8" opacity="${f2(gone)}"/>` : ''));
  cut(O.oaks, t => {
    const c = camKF(t, [[O.oaks, [850, 615, 1.34]], [O.master, [855, 612, 1.32]]]);
    let s = lib(t, c, libOwl(t, { pose: 'gesture', look: [1, -.1], j1: true, j2: true })) + board(60, 800);
    s += kicker(130, 'FOR OAKS', ramp(t, W('o10', 'oaks') - .2, .4)) + (t > W('o10', 'oaks') ? opG(ramp(t, W('o10', 'oaks') - .2, .4), GEO.leaf(BX - 150, 120, 1, -30, PAL.sage) + GEO.leaf(BX + 150, 120, 1, 30, PAL.sage)) : '');
    const gone = ramp(t, W('o10', 'vanished') - .1, .8);
    const wp = ramp(t, W('o10', 'wallet') - .2, .4), ap = ramp(t, W('o10', 'app') - .3, .4);
    if (wp > 0) s += gT(1160, 300, popScale(wp), wallet(0, 0, 1, gone));
    if (ap > 0) s += gT(1520, 300, popScale(ap), phone(0, 0, 1, gone));
    const qp = ramp(t, W('o10', 'wallet') + 1.3, .5);
    if (qp > 0) s += gT(BX, 610, popScale(qp), capsule(960, 250, CREAM, 30) + T(0, -54, '\u201cIf this vanished tomorrow,', { size: 42, font: 'Fraunces', fill: BROWN, max: 880 }) + T(0, 4, 'would my sense of who I am', { size: 42, font: 'Fraunces', fill: BROWN, max: 880 }) + T(0, 62, 'vanish with it?\u201d', { size: 42, font: 'Fraunces', fill: BROWN, max: 880 }));
    return s;
  });

  // o10 end: "If that question frightens you, the servant may be becoming the master."
  cut(O.master, t => {
    const c = camKF(t, [[O.master, [855, 612, 1.32]], [O.sprouts, [850, 615, 1.35]]]);
    let s = lib(t, c, libOwl(t, { pose: 'gesture', mood: 'worried', look: [1, -.1], j1: true, j2: true })) + board(60, 800);
    const a = ramp(t, W('o10', 'servant') - .3, .4), k = prog(t, W('o10', 'becoming') - .1, W('o10', 'master') + .1, Ease.io);
    s += servantCoin(1120, 420, 70, a) + (a > 0 ? opG(a, T(1120, 580, 'servant', { size: 40, fill: SAGE })) : '');
    s += curveArrow([1230, 420], [1440, 420], -40, k, PAL.ochreDk, 7);
    if (k > 0) s += gT(1560, 420, 1, coin(0, 0, 70) + gT(0, -78 - 60 * (1 - k), 1.4 * popScale(k), ICON.crown(.5))) + opG(k, T(1560, 580, 'master', { size: 40, fill: TERRA }));
    const q = ramp(t, O.master + .02, .35);
    if (q > 0) s += opG(q * (1 - ramp(t, W('o10', 'servant') - .3, .4)), T(BX, 300, 'If that question frightens you...', { size: 40, font: 'Fraunces', fill: BROWN, max: 900 }));
    return s;
  });

  // o11: "And now, Sprouts!"
  cut(O.sprouts, t => {
    const c = camKF(t, [[O.sprouts, [850, 615, 1.35]], [O.kelp, [700, 560, 1.5]]]);
    let s = lib(t, c, libOwl(t, { pose: 'present', mood: 'joy', look: [1, -.1], wink: env(t, W('o11', 'sprouts') - .1, W('o11', 'sprouts') + .5, .1, .1), j1: true, j2: true }));
    const p = ramp(t, W('o11', 'sprouts') - .3, .4);
    if (p > 0) s += pill(1250, 300, 'For Sprouts!', { size: 60, k: popScale(p), op: clamp(p * 4), icon: sprout(0, 26, .9), iconW: 70, rot: -3 });
    return s;
  });

  // the kelp bed: the sea otter (the rock is its tool)
  const OT = [960, 650];
  const otter = (t, o = {}) => CH.seaOtter(Object.assign({ x: OT[0], y: OT[1], s: 1.3, t, pose: 'float', shell: 'whole', mood: 'happy' }, o));
  cut(O.kelp, t => {
    const c = camKF(t, [[O.kelp, [960, 560, 1.15]], [O.tap, [980, 580, 1.3]]]);
    let s = sea(t, c, otter(t, { pose: t > W('o11', 'crack') - .4 ? 'tap' : 'float', tap: (t * 1.4) % 1 }));
    const cc = camIn(c, E3.BOX.kelp);
    const r = ramp(t, W('o11', 'rocks') - .2, .4), tl = ramp(t, W('o11', 'tools') - .2, .4), sh = ramp(t, W('o11', 'shellfish') - .2, .4);
    const rock = scr(cc, OT[0] + 30 * 1.3, OT[1] - 90 * 1.3), shell = scr(cc, OT[0] - 10 * 1.3, OT[1] - 40 * 1.3);
    if (r > 0) s += pill(rock[0] - 330, rock[1] - 180, 'rock', { size: 40, k: popScale(r), op: clamp(r * 4), icon: gT(0, 0, .5, ICON.pebble(1)), iconW: 56 }) + curveArrow([rock[0] - 250, rock[1] - 140], [rock[0] - 30, rock[1] - 20], 30, r);
    if (tl > 0) s += pill(rock[0] - 330, rock[1] - 80, '= a tool', { size: 40, k: popScale(tl), op: clamp(tl * 4), icon: gT(0, 0, .5, ICON.hammer(1)), iconW: 56 });
    if (sh > 0) s += pill(shell[0] + 360, shell[1] + 160, 'shellfish', { size: 40, k: popScale(sh), op: clamp(sh * 4) }) + curveArrow([shell[0] + 290, shell[1] + 120], [shell[0] + 60, shell[1] + 20], 30, sh);
    return s;
  });

  // o12 (hold): tap, tap, CRACK!
  cut(O.tap, t => {
    const c = camKF(t, [[O.tap, [980, 590, 1.9]], [O.tuck, [990, 595, 2.05]]]);
    let pose = 'float', ph = 0, crack = 0;
    if (t > TAP1 - .3 && t < TAP3) { pose = 'tap'; const per = (TAP2 - TAP1) || .6; ph = (((t - TAP1) / per + .5) % 1 + 1) % 1; }
    if (t >= TAP3) { pose = 'crack'; crack = prog(t, TAP3, TAP3 + .3, Ease.out); }
    let s = sea(t, c, otter(t, { pose, tap: ph, crack, shell: t >= TAP3 ? 'open' : 'whole', mood: t >= TAP3 ? 'joy' : 'focus' }));
    const sp = ramp(t, WATER - .05, .8, Ease.out);
    if (sp > 0 && sp < 1) { const cc = camIn(c, E3.BOX.kelp), q = scr(cc, OT[0], OT[1] + 6); s += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(160 + 260 * sp)}" ry="${f1(24 + 40 * sp)}" fill="none" stroke="${PAL.milk}" stroke-width="5" opacity="${f2(.7 * (1 - sp))}"/>`; }
    const word = (tt, str, x, y, size, col, rot) => { const k = ramp(t, tt - .04, .2, Ease.back); return k > 0 ? opG(1 - ramp(t, tt + .9, .4), gT(x, y, popScale(Math.min(1, k)), T(0, 0, str, { size, font: 'Fraunces', fill: col }), rot)) : ''; };
    s += word(TAP1, 'tap!', 700, 250, 64, BROWN, -8) + word(TAP2, 'tap!', 880, 200, 64, BROWN, 6) + word(TAP3, 'CRACK!', 1180, 230, 96, TERRA, -4);
    if (t >= TAP3) s += strain(1040, 400, 60, 1 - ramp(t, TAP3 + .2, .5), 7, -3, 2.8);
    return s;
  });

  // o13: "Many even keep a favorite rock in a little pocket of loose skin under their arm!"
  cut(O.tuck, t => {
    const c = camKF(t, [[O.tuck, [980, 600, 1.8]], [O.boss, [1010, 610, 2.1]]]);
    const tk = t > W('o13', 'pocket') - .3;
    let s = sea(t, c, otter(t, { pose: tk ? 'tuck' : 'crack', crack: 1, shell: tk ? 'none' : 'open', mood: 'happy' }));
    const cc = camIn(c, E3.BOX.kelp), pk = scr(cc, OT[0] + 70 * 1.3, OT[1] - 36 * 1.3);
    const fv = ramp(t, W('o13', 'favorite') - .2, .4), lp = ramp(t, W('o13', 'skin') - .4, .4), hl = ramp(t, W('o13', 'pocket') - .1, .5);
    if (fv > 0) s += pill(760, 180, 'a favorite rock', { size: 40, k: popScale(fv), op: clamp(fv * 4) * (1 - ramp(t, W('o13', 'skin') - .5, .3)), icon: heart(0, 0, 2.2, PAL.coral), iconW: 50 });
    if (hl > 0) s += `<circle cx="${f1(pk[0])}" cy="${f1(pk[1])}" r="${f1(70 + 6 * Math.sin(t * 4))}" fill="none" stroke="${PAL.honeyLit}" stroke-width="6" stroke-dasharray="14 10" opacity="${f2(hl)}"/>`;
    if (lp > 0) s += pill(1280, 190, 'a little pocket of loose skin', { size: 40, k: popScale(lp), op: clamp(lp * 4), max: 760 }) + curveArrow([1280, 250], [pk[0] + 20, pk[1] - 70], -40, lp) + (t > W('o13', 'under') - .2 ? pill(1380, 300, 'under the arm', { size: 36, k: popScale(ramp(t, W('o13', 'under') - .2, .4)) }) : '');
    return s;
  });

  // o14: "The otter uses the rock. The rock never, ever bosses the otter."
  cut(O.boss, t => {
    const c = camKF(t, [[O.boss, [960, 640, 1.5]], [O.pat, [960, 650, 1.55]]]);
    let s = sea(t, c, otter(t, { pose: 'tuck', shell: 'none', mood: 'happy' }));
    const a = ramp(t, W('o14', 'uses') - .3, .4), b = ramp(t, W('o14', 'never') - .3, .4);
    if (a > 0 || b > 0) {
      let g = '';
      const mini = (x, y, pose) => gT(x, y, .42, CH.seaOtter({ x: 0, y: 0, s: 1, t, pose, shell: 'none', water: false }));
      if (a > 0) g += opG(a, mini(-470, -56, 'tuck') + curveArrow([-390, -86], [-300, -86], -14, a) + gT(-250, -86, .55, ICON.pebble(1)) + T(-150, -70, 'The otter uses the rock.', { size: 42, fill: SAGE, anchor: 'start' })) + check(500, -84, .95, ramp(t, W('o14', 'rock') - .1, .4));
      if (b > 0) g += opG(b, gT(-470, 80, .6, ICON.pebble(1)) + gT(-470, 40, .34, ICON.crown(1)) + curveArrow([-400, 76], [-310, 76], -14, b) + mini(-250, 100, 'float') + T(-150, 70, 'The rock never, ever', { size: 42, fill: TERRA, anchor: 'start' }) + T(-150, 122, 'bosses the otter.', { size: 42, fill: TERRA, anchor: 'start' })) + softX(-470, 66, 48, ramp(t, W('o14', 'bosses') - .1, .5));
      s += FX.parch(960, 232, 1200, 380, g, Math.max(a, .001), { _raw: true });
    }
    return s;
  });

  // o15 (hold): it tucks the rock away and gives it a pat
  cut(O.pat, t => {
    const c = camKF(t, [[O.pat, [980, 610, 1.9]], [S('k00'), [985, 612, 2.05]]]);
    let s = sea(t, c, otter(t, { pose: t > PAT - .2 ? 'pat' : 'tuck', shell: 'none', mood: t > PAT ? 'joy' : 'happy' }));
    const sp = env(t, SPK3 - .1, SPK3 + 1.1, .1, .4);
    if (sp > 0) { const q = scr(camIn(c, E3.BOX.kelp), OT[0] + 70 * 1.3, OT[1] - 50 * 1.3); s += FX.sparkles(t, q[0], q[1], 90, 6, 51) + FX.star(q[0] + 30, q[1] - 40, 18 * sp, sp); }
    return s;
  });

  // transitions into this part's two segments (the one at S('k00') belongs to Part E)
  trans(S('b00'), 'leaf', 1.2, { seed: 6 });
  trans(C.flop, 'fade', 1.0);
  trans(S('o00'), 'leaf', 1.2, { seed: 9 });
  trans(O.kelp, 'fade', .8);
})();
