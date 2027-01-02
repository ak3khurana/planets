// EP001 shot list, part B: Act One (flashback + return) and the Seed Lab.
'use strict';

// ───────── shared scene: THE OLD OAK ─────────
function oakScene(t, c, inner, o = {}) {
  const ev = o.ev ? '_ev' : '';
  let s = world(c, [[.4, P('oak_back' + ev)], [1, P('oak_tree' + ev) + SETS.oakLive(t, { rays: o.rays || 0, evening: o.ev }) + inner + (o.front || '')]]);
  if (o.flash) s += `<rect width="1920" height="1080" fill="url(#gWarm)"/>`;
  return s;
}
const OAK = { gx: 560, gy: 925, gs: .8, hx: 1190, bx: 1390, kidY: 935 };
function basket(x, y, full = 1) { return `<g transform="translate(${x} ${y})"><path d="M-46 0 L-38 -40 H38 L46 0Z" fill="#c8955a" stroke="${OUT}" stroke-width="4"/><path d="M-42 -14 H42 M-40 -28 H40" stroke="#8a5a30" stroke-width="3"/>${full ? pouch(-18, -46, .8) + pouch(4, -50, .75, '#9fb6d8') + pouch(24, -44, .7, '#e0a0a0') : ''}<path d="M-34 -40 Q0 -90 34 -40" stroke="#8a5a30" stroke-width="6" fill="none"/></g>`; }
// pouch flight from Grandpa's foot to a kid
function pouchArc(t, t0, from, to, col) { const u = clamp((t - t0) / .7); if (u <= 0 || u >= 1) return ''; return pouch(lerp(from[0], to[0], Ease.io(u)), lerp(from[1], to[1], Ease.io(u)) - Math.sin(u * Math.PI) * 140, .9, col, u * 360); }
function coinRow(x, y, n, p, size = 22) { let s = ''; for (let i = 0; i < n; i++) { const k = popScale(clamp(p * n - i)); if (k > 0) s += `<g transform="translate(${f1(x + (i - (n - 1) / 2) * size * 2.1)} ${y}) scale(${f2(k)})">${coin(0, 0, size)}</g>`; } return s; }


// ───────── fun-pass props for Act One and the Seed Lab (flat planes, light from the upper left) ─────────
const FUNB = (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, lune = STYLE.lune, T = FUNA.T;
  // Hazel's tiny lockbox (origin: bottom centre; 60 wide, 46 high); o.lid 0 shut .. 1 open
  function lockbox(x, y, s = 1, o = {}) {
    let g = `<g transform="${T(x, y, o.rot || 0, s)}"><ellipse cx="0" cy="1" rx="34" ry="5" fill="${PAL.barkDk}" opacity=".2"/>`;
    g += `<path d="M-30 0V-30H30V0Z" fill="${PAL.slate}"/><path d="M12 0V-30H30V0Z" fill="${PAL.slateDk}"/><path d="M-30 0V-30H-24V0Z" fill="${PAL.slateLit}"/>`;
    g += `<path d="M-30 -13H30V-9H-30Z" fill="${PAL.ochreDk}"/><path d="M-30 -13H12V-11H-30Z" fill="${PAL.ochre}"/>`;
    g += `<g transform="rotate(${f2(-(o.lid || 0) * 75)} -30 -30)"><path d="M-32 -30V-38Q-32 -46 -24 -46H24Q32 -46 32 -38V-30Z" fill="${PAL.slateLit}"/><path d="M14 -30V-46H24Q32 -46 32 -38V-30Z" fill="${PAL.slate}"/><path d="M-32 -33H32V-30H-32Z" fill="${PAL.slateDk}"/></g>`;
    g += `<path d="M-7 -36H7V-17H-7Z" fill="${PAL.gold}"/><path d="M2 -36H7V-17H2Z" fill="${PAL.goldDk}"/><circle cx="0" cy="-29" r="2.6" fill="${PAL.ink}"/><path d="M-1 -28H1L1.8 -22H-1.8Z" fill="${PAL.ink}"/>`;
    g += [[-24, -24], [24, -24], [-24, -5], [24, -5]].map(([rx, ry]) => `<circle cx="${rx}" cy="${ry}" r="2" fill="${PAL.slateLit}"/>`).join('');
    return g + `</g>`;
  }
  // the bundle Hazel wraps her two coins in: 0 coins, 1 leaf, 2 leaf, 3 sock, 4 string, 5 walnut shell, 6 lockbox
  function hzBundle(stage, x, y, s = 1, pop = 1) {
    let g = '';
    if (stage <= 2) { g += STYLE.coin(-7, 0, 11) + STYLE.coin(7, 3, 11); if (stage >= 1) g += GEO.leaf(0, 2, .7, -32, PAL.sage); if (stage >= 2) g += GEO.leaf(2, 0, .72, 48, PAL.moss); }
    else if (stage === 3 || stage === 4) {
      g += `<ellipse cx="0" cy="0" rx="25" ry="21" fill="${PAL.plumLit}"/><path d="M8 -20A25 21 0 0 1 8 20Q18 0 8 -20Z" fill="${PAL.plum}"/>` + [[-12, -8], [2, -12], [-4, 8], [12, 4], [-14, 6]].map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="2.8" fill="${PAL.milk}"/>`).join('');
      g += `<path d="M-6 -20Q0 -30 8 -22L6 -18Q0 -24 -4 -17Z" fill="${PAL.milk}"/>`;
      if (stage === 4) g += `<path d="M-24 -4Q0 6 24 -2M-14 -18Q-4 0 -10 20M12 -19Q4 0 10 20" stroke="${PAL.ochreLit}" stroke-width="2.6" fill="none"/><path d="M0 -21Q-12 -34 -6 -22Q0 -18 0 -21Q12 -34 6 -22Q0 -18 0 -21Z" fill="${PAL.ochreLit}"/>`;
    } else if (stage === 5) {
      g += `<ellipse cx="0" cy="0" rx="30" ry="25" fill="${PAL.woodLit}"/><path d="M10 -23A30 25 0 0 1 10 23Q22 0 10 -23Z" fill="${PAL.wood}"/><path d="M0 -25V25" stroke="${PAL.woodDk}" stroke-width="2.4"/><path d="M-18 -12Q-10 -6 -20 2M-14 10Q-6 14 -16 20M14 -14Q8 -6 18 0M12 10Q6 16 16 20" stroke="${PAL.woodDk}" stroke-width="1.8" fill="none" opacity=".7"/>`;
      g += `<path d="M0 -25Q-10 -36 -4 -26Q0 -22 0 -25Q10 -36 4 -26Q0 -22 0 -25Z" fill="${PAL.ochreLit}"/>`;
    } else g += lockbox(0, 24, 1);
    return `<g transform="${T(x, y, 0, s * popScale(pop))}">${g}</g>`;
  }
  // a dug hole with its mound (o.m mound 0..1, o.coin in it, o.wet 0..1, o.open: hole showing)
  function hole(x, y, o = {}) {
    const m = o.m === undefined ? 1 : o.m;
    let g = '';
    if (o.wet) g += `<ellipse cx="${x}" cy="${y + 1}" rx="${f1(24 * o.wet)}" ry="${f1(8 * o.wet)}" fill="${PAL.barkDk}" opacity=".45"/>`;
    if (m > 0) g += `<path d="M${x + 7} ${y + 2}Q${f1(x + 17)} ${f1(y - 15 * m)} ${x + 32} ${y + 2}Z" fill="${PAL.bark}"/><path d="M${x + 7} ${y + 2}Q${f1(x + 14)} ${f1(y - 12 * m)} ${x + 19} ${f1(y - 11 * m)}L${x + 17} ${y + 2}Z" fill="${lit(PAL.bark, .14)}"/>`;
    if (o.open !== false) g += `<ellipse cx="${x}" cy="${y}" rx="13" ry="5" fill="${PAL.bark}"/><ellipse cx="${x}" cy="${y + .8}" rx="10.5" ry="3.6" fill="${PAL.barkDk}"/>`;
    if (o.coin) g += `<ellipse cx="${x}" cy="${y + .5}" rx="6" ry="2.4" fill="${PAL.gold}"/>`;
    return g;
  }
  // dirt clods flung from a spot
  function clods(t, t0, x, y, n = 12, seed = 3, sc = 1) {
    const dt = t - t0; if (dt < 0 || dt > 1.1) return '';
    const r = R(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const a = (-150 + r() * 120) * Math.PI / 180, sp = (180 + r() * 260) * sc;
      const px = x + Math.cos(a) * sp * dt, py = y + Math.sin(a) * sp * dt + 520 * sc * dt * dt, rr = (3 + r() * 4) * sc;
      s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(rr)}" fill="${i % 3 ? PAL.bark : PAL.woodDk}" opacity="${f2(clamp((1.1 - dt) * 3))}"/>`;
    }
    return s;
  }
  // water drops falling from a point (Benny's wet cap), period p
  function drips(t, x, y, p = .5, n = 2, len = 60) {
    let s = '';
    for (let i = 0; i < n; i++) { const k = ((t / p) + i / n) % 1; s += `<g opacity="${f2(1 - k)}"><path d="M${f1(x + i * 10)} ${f1(y + k * len - 5)}C${f1(x + i * 10 + 3)} ${f1(y + k * len)} ${f1(x + i * 10 + 3)} ${f1(y + k * len + 4)} ${f1(x + i * 10)} ${f1(y + k * len + 4)}C${f1(x + i * 10 - 3)} ${f1(y + k * len + 4)} ${f1(x + i * 10 - 3)} ${f1(y + k * len)} ${f1(x + i * 10)} ${f1(y + k * len - 5)}Z" fill="${PAL.tealLit}"/></g>`; }
    return s;
  }
  // a tear of joy at an eye
  const tear = (x, y, k) => k <= 0 ? '' : `<g transform="${T(x, y + k * 8, 0, .8)}" opacity="${f2(clamp(k * 3))}"><path d="M0 -8C3 -3 5 0 5 3A5 5 0 0 1 -5 3C-5 0 -3 -3 0 -8Z" fill="${PAL.tealLit}"/><circle cx="-1.5" cy="2" r="1.4" fill="${PAL.milk}"/></g>`;
  // Benny's backward cap held upside down (pour: 0 upright .. 1 tipped)
  function capPour(x, y, s, tip) {
    const C = '#5279a3', CD = dk('#5279a3', .22), CL = '#6d93b9';
    return `<g transform="${T(x, y, 180 - tip * 60, s)}"><path d="M-40 -232Q-38 -282 2 -284Q40 -282 42 -234Q2 -244 -40 -232Z" transform="translate(0 258)" fill="${C}"/><path d="M16 -290Q30 -262 26 -230H50V-290Z" transform="translate(0 258)" fill="${CD}" opacity=".6"/><path d="M-38 -236Q-70 -238 -84 -226Q-62 -220 -36 -226Z" transform="translate(0 258)" fill="${CD}"/><circle cx="2" cy="-25" r="5.4" fill="${PAL.ochre}"/><path d="M-38 24Q2 12 40 24" stroke="${CL}" stroke-width="3" fill="none"/></g>`;
  }
  return { lockbox, hzBundle, hole, clods, drips, tear, capPour };
})();
const HOLES = [1296, 1342, 1388, 1434, 1480].map(x => [x, 968]);
// Benny's coin farm and Hazel's wrapping, in time
function farmT() {
  const d = [coSfx('e1_dig', S('a10a') + .1), coSfx('e1_dig', S('a10a') + .6)];
  const pl = [coSfx('plop', S('a10a') + 1.0), coSfx('plop', S('a10a') + 1.3), coSfx('plop', S('a10a') + 1.6)];
  const drop = [pl[0], (pl[0] + pl[1]) / 2, pl[1], (pl[1] + pl[2]) / 2, pl[2]];
  const pour = coSfx('e1_pour', S('a10a') + 2.1), up = Wf('a10d', 'coins', 1.54 / 5.73);
  return { d, drop, pour, up };
}
function wrapT() {
  const sw = [coSfx('swish', S('a12a') + .1), coSfx('swish', S('a12a') + .6)], ru = [coSfx('e1_rustle', S('a12a') + 1.1), coSfx('e1_rustle', S('a12a') + 1.6)];
  const clank = coSfx('clank', S('a12a') + 2.3), sit = coSfx('stamp', S('a12a') + 2.9);
  return { layers: [sw[0], sw[1], ru[0], ru[1], (ru[1] + clank) / 2, clank], sit };
}
function farmGround(t) { // the holes, at every stage (dug on the digs, planted, watered, emptied again)
  if (t < S('a10a')) return '';
  const F = farmT(); let s = '';
  HOLES.forEach(([x, y], i) => {
    const dug = t > F.d[i < 3 ? 0 : 1] + .05 * (i % 3);
    if (!dug) return;
    const planted = t > F.drop[i] && t < F.up + .25 * i, wet = clamp((t - F.pour - i * .12) / .3) * (t < F.up + 2 ? 1 : 1 - clamp((t - F.up - 2) / 4));
    s += FUNB.hole(x, y, { m: 1, coin: planted, wet: t > F.pour ? wet : 0, open: true });
  });
  return s;
}
function actOneCast(t, o = {}) {
  const tReach = S('a05'), tGot = S('a06');
  const reach = t < tReach ? 0 : t < tGot ? Ease.sine(clamp((t - tReach) / 5.2)) : 1;
  const gave = [W('a09', 'five') + .2, W('a11', 'two') + .2, W('a13', 'one') + .2];
  const footPos = [OAK.gx + 230, OAK.gy - 60];
  const F = farmT(), Wr = wrapT();
  // Sammy: on the branch until "MONEY?!", then swoops down to the grass
  const pipDown = prog(t, S('a08') + .1, S('a08') + .8, Ease.io);
  const zoomOff = t > S('a21') + .25;
  const cast = { grandpa: OAK.gx + 250, hazel: OAK.hx, benny: OAK.bx, sammy: lerp(1520, 1010, pipDown) };
  const lm = lookMap(t, cast, { hazel: -1, benny: -1, sammy: -1 });
  let s = '';
  const walking = t > S('a22') + 1.5;
  const gWalk = walking ? (t - (S('a22') + 1.5)) : 0;
  // Grandpa (a knowing chuckle on "Dig them up, son": eyes shut, shoulders bobbing)
  const holding = reach > .96 && t < gave[2] + .2 ? [pouch(-26, 0, 1.1), pouch(0, -6, 1.05, '#9fb6d8'), pouch(26, 0, 1, '#e0a0a0')].filter((_, i) => t < gave[i]).join('') : '';
  const gpose = walking ? 'walk' : (reach > 0 && t < gave[2] + .8) ? 'reach' : 'idle';
  const chuckle = env(t, S('a10d') - .3, Wf('a10d', 'coins', 1.54 / 5.73) - .2, .2, .3);
  s += basket(OAK.gx + 270, OAK.gy - 2, t < tGot);
  s += A('grandpa', t, { x: OAK.gx + gWalk * 18, y: OAK.gy - chuckle * Math.abs(Math.sin(t * 9)) * 3, s: OAK.gs, pose: gpose, reach: gpose === 'reach' ? (t < gave[2] + .3 ? Math.max(reach, .2) : 1 - prog(t, gave[2] + .3, gave[2] + .8)) : 0, holding, walkPhase: gWalk * 1.4, look: o.gLook || (t > S('a05') && t < tGot ? [.8, .4] : t > S('a10a') && t < S('a11') ? [.9, .3] : lm.grandpa), lid: t > S('a22') && t < S('a22') + .9 ? .9 * env(t, S('a22'), S('a22') + .9, .4, .4) + .22 : undefined, happy: chuckle > .3, closed: chuckle > .3, browLift: o.browLift || 0 });
  // Benny's farm (in front of him)
  s += farmGround(t);
  // Hazel: nervous with her two coins, wraps them up layer by layer, then SITS on the lockbox; carries it when they go
  const wrapping = t > S('a12a') && t < Wr.sit;
  const sitting = t >= Wr.sit && t < S('a21');
  const carrying = t >= S('a21');
  const tremble = t > S('a12') && t < Wr.sit ? 1 : 0;
  const hzy = sitting ? OAK.kidY - 14 : OAK.kidY;
  let hPose = t > gave[1] ? (t > S('a16') && t < En('a16') ? 'clip' : 'coins') : (t > S('a05') + 1.2 && t < tGot ? 'tap' : 'clip');
  if (wrapping || carrying) hPose = 'pray';
  if (sitting) hPose = t > S('a16') && t < En('a16') ? 'clip' : 'idle';
  const breath = env(t, W('a12', 'deep') - .1, W('a12', 'hazel') + .2, .4, .3);
  const hMood = t > S('a12') && t < Wr.sit ? (breath > .3 ? 'determined' : 'worried') : t > S('a12c') && t < En('a12c') + .4 ? 'smug' : t > S('a10b') && t < S('a10d') ? 'determined' : 'happy';
  const hz = { x: OAK.hx + Math.sin(t * 43) * 1.2 * tremble, y: hzy, s: .95, f: -1, pose: hPose, look: t > S('a05') + 1 && t < tGot ? [.6, .5] : wrapping ? [.3, .8] : lm.hazel, mood: hMood, tilt: tremble * Math.sin(t * 37) * 2, sy: sitting ? .9 : 1 + breath * .06 };
  s += A('hazel', t, hz);
  if (sitting) s += FUNB.lockbox(OAK.hx + 4, OAK.kidY + 2, 1.05) + (t < Wr.sit + .5 ? FX.dust(t, Wr.sit, OAK.hx, OAK.kidY + 4, 3, 7) : '');
  if (wrapping) { const L = Wr.layers; let st = 0; L.forEach((a, i) => { if (t >= a) st = i + 1; }); const k = st > 0 ? clamp((t - L[st - 1]) / .22) : 1; s += FUNB.hzBundle(st, OAK.hx - 18 * .95, OAK.kidY - 96 * .95, .95, st > 0 ? k : 1); }
  if (carrying) s += FUNB.lockbox(OAK.hx - 18, OAK.kidY - 72, .8);
  // Benny: digs five holes, plants a coin in each, waters them from his cap (it drips for a while), then digs them up again
  let bPose = t > S('a05') + 1 && t < tGot ? 'drum' : (t > S('a03') && t < En('a03')) ? 'excited' : (t > S('a10') && t < En('a10')) ? 'excited' : 'idle', bMood = bPose === 'drum' ? 'skeptic' : 'happy', bRot = 0, bx = OAK.bx, bHold = '';
  if (t > S('a10a') && t < F.pour + .9) { bPose = t < F.drop[0] - .25 ? 'reach' : t < F.pour - .3 ? 'reach' : 'cap'; bMood = 'excited'; bRot = t < F.drop[0] - .25 ? Math.sin(t * 34) * 6 : 0; }
  else if (t > F.pour + .9 && t < S('a10c')) { bPose = 'point'; bMood = 'cocky'; }
  else if (t > S('a10c') && t < S('a10d')) { bPose = 'shrug'; bMood = 'cocky'; }
  else if (t > F.up - .4 && t < F.up + 1.6) { bPose = 'reach'; bMood = 'worried'; bRot = t < F.up + .9 ? Math.sin(t * 30) * 5 : 0; }
  else if (t > F.up + 1.6 && t < S('a11')) { bPose = 'hold'; bMood = 'happy'; bHold = [0, 1, 2, 3, 4].map(i => STYLE.coin(70 + (i % 2) * 6, -128 - i * 7, 11)).join(''); }
  const bo = { x: bx, y: OAK.kidY + 4, s: .9, f: -1, pose: bPose, look: t > S('a10a') && t < S('a10b') ? [.5, .7] : lm.benny, mood: bMood, rot: bRot };
  s += A('benny', t, bo);
  if (bHold) s += `<g transform="translate(${bx} ${OAK.kidY + 4}) scale(-.9 .9)">${bHold}</g>`;
  if (t > F.pour + .3 && t < S('a11') + 4) s += FUNB.drips(t, bx - 4, OAK.kidY + 4 - 236 * .9, .45, 3, 70);
  s += FUNB.clods(t, F.d[0], 1330, 964, 14, 5) + FUNB.clods(t, F.d[1], 1450, 964, 14, 6) + FUNB.clods(t, F.up, 1330, 964, 10, 7) + FUNB.clods(t, F.up + .35, 1440, 964, 10, 8);
  if (t > F.up && t < F.up + 1.2) HOLES.forEach(([x, y], i) => { const u = clamp((t - F.up - i * .14) / .5); if (u > 0 && u < 1) s += STYLE.coin(lerp(x, bx - 62, u), lerp(y - 6, OAK.kidY - 120, u) - Math.sin(u * Math.PI) * 60, 10); });
  // Sammy
  if (!zoomOff) {
    const asleep = t > S('a05') + 2.4 && t < S('a08');
    const px = cast.sammy, py = lerp(556, OAK.kidY, pipDown) - (pipDown > 0 && pipDown < 1 ? Math.sin(pipDown * Math.PI) * 120 : 0);
    const holdingCoin = t > gave[2] + .6;
    const staring = t > S('a18') && t < S('a20');
    const giggle = t > S('a10c') && t < S('a10c') + 1.6 || t > S('a12b') && t < S('a12c') + .4;
    s += A('sammy', t, { x: px, y: py, s: lerp(.85, 1, pipDown), f: -1, pose: pipDown > 0 && pipDown < 1 ? 'fly' : holdingCoin ? 'hold' : 'stand', lift: .8, mood: asleep ? 'sleep' : giggle ? 'joy' : (t > S('a14') && t < En('a14')) ? 'sad' : (t > S('a08') && t < En('a08') + .5) ? 'excited' : staring ? 'wonder' : 'happy', look: staring ? [.9, .2] : (t > S('a14') && t < En('a14')) ? [-.8, 0] : t > S('a10a') && t < S('a11') ? [-.9, .3] : lm.sammy, glyph: staring || (t > S('a19') && t < En('a19')) ? 'swing' : undefined, coinGlow: staring ? 1.2 : .5, coin: holdingCoin, tilt: giggle ? -6 + Math.sin(t * 14) * 3 : 0 });
  } else {
    const u = clamp((t - (S('a21') + .25)) / .5);
    if (u < 1) s += CH.sammy({ x: lerp(1010, 1900, Ease.in(u)), y: lerp(OAK.kidY, 200, Ease.in(u)), s: 1, t, pose: 'fly', wind: 1, mood: 'excited' });
    s += FX.feathers(t, S('a21') + .3, 1010, 860, 7, 21);
  }
  // coin tallies (dual coding: 5, 2, 1), each for a few seconds after the gift
  if (t > gave[0] && t < gave[0] + 3) s += `<g opacity="${f2(1 - prog(t, gave[0] + 2.6, gave[0] + 3))}">${coinRow(OAK.bx, OAK.kidY - 300, 5, prog(t, gave[0] + .3, gave[0] + 1.3, Ease.lin))}</g>`;
  if (t > gave[1] && t < gave[1] + 3) s += `<g opacity="${f2(1 - prog(t, gave[1] + 2.6, gave[1] + 3))}">${coinRow(OAK.hx, OAK.kidY - 290, 2, prog(t, gave[1] + .3, gave[1] + .9, Ease.lin))}</g>`;
  if (t > gave[2] && t < gave[2] + 3) s += `<g opacity="${f2(1 - prog(t, gave[2] + 2.6, gave[2] + 3))}">${coinRow(cast.sammy, OAK.kidY - 190, 1, prog(t, gave[2] + .3, gave[2] + .6, Ease.lin))}</g>`;
  s += pouchArc(t, gave[0] - .5, footPos, [OAK.bx - 40, OAK.kidY - 120]) + pouchArc(t, gave[1] - .5, footPos, [OAK.hx - 20, OAK.kidY - 100], '#9fb6d8') + pouchArc(t, gave[2] - .5, footPos, [cast.sammy, OAK.kidY - 60], '#e0a0a0');
  return s;
}

trans(S('a00'), 'leaf', 1.2, { seed: 2 });
cut(S('a00'), t => {
  // crane down from the crown of the Old Oak to the morning scene
  const c = camKF(t, [[S('a00') - .4, [980, 140, .82]], [En('a00') + .3, [980, 560, 1.0]]], Ease.io);
  return { svg: oakScene(t, c, actOneCast(t), { flash: 1 }) + FX.segCard('Earlier this morning...', 'Three Little Pouches', prog(t, S('a00') - .1, En('a00') + .2, Ease.lin)) };
});
cut(S('a01'), t => oakScene(t, camKF(t, [[S('a01'), [980, 560, 1.0]], [En('a01'), [860, 640, 1.25]]]), actOneCast(t), { flash: 1 }));
cut(S('a02'), t => oakScene(t, camKF(t, [[S('a02'), [1290, 720, 1.45]], [En('a03'), [1300, 730, 1.55]]]), actOneCast(t), { flash: 1 }));
cut(S('a04') - 1.3, t => oakScene(t, camKF(t, [[S('a04') - 1.3, [780, 700, 1.7]], [En('a04'), [800, 690, 1.85]]]), actOneCast(t, { gLook: t < S('a04') ? [.3, -.8] : undefined }), { flash: 1 }));
// the five-second reach (wide: everybody waits)
cut(S('a05'), t => {
  let s = oakScene(t, camKF(t, [[S('a05'), [1000, 600, 1.05]], [En('a05'), [1010, 590, 1.1]]]), actOneCast(t), { flash: 1 });
  // little "...." patience dots over Grandpa
  const n = Math.floor(clamp((t - S('a05')) / 1.2) * 4);
  const dots = Math.max(1, n % 5);
  s += `<g opacity="${f2(env(t, S('a05') + .4, En('a05') - .2, .3, .3))}">${STYLE_V2 ? [...Array(dots)].map((_, i) => { const x = 560 + (i - (dots - 1) / 2) * 28; return `<circle cx="${f1(x + 2)}" cy="293" r="9" fill="${V2K.PAL.barkDk}" opacity=".35"/>` + GEO.seedDot(x, 290, 9, V2K.PAL.milk); }).join('') : txt(560, 300, '.'.repeat(dots), { size: 90, fill: '#fff7e6', sw: 10 })}</g>`;
  return s;
});
cut(S('a06'), t => oakScene(t, camKF(t, [[S('a06'), [790, 820, 2.4]], [En('a06'), [790, 810, 2.6]]]), actOneCast(t), { flash: 1 }));
cut(S('a07'), t => {
  let s = oakScene(t, camKF(t, [[S('a07'), [850, 700, 1.5]], [En('a07'), [900, 690, 1.45]]]), actOneCast(t), { flash: 1 });
  const p = prog(t, W('a07', 'entrust') - .1, W('a07', 'entrust') + .4, Ease.lin) * (1 - prog(t, En('a08') + 1.2, En('a08') + 1.6));
  s += FX.vocab(1430, 300, 'ENTRUST', 'to hand something to someone because you trust them', ICON.give(1), p, { w: 640 });
  return s;
});
cut(S('a08'), t => oakScene(t, camKF(t, [[S('a08'), [1450, 520, 1.8]], [S('a08') + .9, [1150, 700, 1.3]]]), actOneCast(t), { flash: 1 }) + FX.vocab(1430, 300, 'ENTRUST', 'to hand something to someone because you trust them', ICON.give(1), 1 - prog(t, En('a08') + 1.2, En('a08') + 1.6), { w: 640 }));
// "Benny... five coins." / "Five?! BEAN-iant! I'll turn this into a FORTUNE!"
cut(S('a09'), t => oakScene(t, camKF(t, [[S('a09'), [1080, 660, 1.2]], [S('a10'), [1150, 680, 1.3]], [S('a10a'), [1200, 690, 1.38]]]), actOneCast(t), { flash: 1 }));
// his plan: dig, dig (five holes in a blur of dirt)...
cut(S('a10a'), t => oakScene(t, camKF(t, [[S('a10a'), [1380, 810, 2.05]], [S('a10a') + 1.0, [1386, 820, 2.15]]]), actOneCast(t), { flash: 1 }));
// ...down at ground level: a coin in each hole (plop... plop... plop), then a cap-full of water over all five
cut(farmT().drop[0] - .35, t => {
  const F = farmT(), c = camKF(t, [[F.drop[0] - .35, [1388, 960, 4.5]], [S('a10b'), [1392, 962, 4.7]]]);
  let s = actOneCast(t);
  // Benny's hand dips into frame with each coin
  F.drop.forEach((a, i) => { const u = clamp((t - (a - .28)) / .28), x = HOLES[i][0]; if (t > a - .28 && t < a + .12) s += `<path d="M${x + 30} 800Q${x + 22} 900 ${x + 4} ${f1(lerp(930, 950, Ease.out(u)))}" stroke="#5f8a3a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${f1(lerp(930, 950, Ease.out(u)))}" r="6" fill="#b0d184"/>` + (t < a - .06 ? STYLE.coin(x, lerp(936, 956, Ease.out(u)), 4.2) : ''); if (t > a - .06 && t < a) s += STYLE.coin(x, lerp(956, 967, (t - a + .06) / .06), 4.2); if (t > a && t < a + .35) s += FUNA.star4(x + 5, 960 - (t - a) * 20, 2.4 * (1 - (t - a) / .35), STYLE.PAL.milk); });
  // the cap tips: water sweeps along the row of holes
  const tip = prog(t, F.pour - .35, F.pour, Ease.out) * (1 - prog(t, F.pour + 1.0, F.pour + 1.25));
  if (tip > 0) {
    const sweep = prog(t, F.pour, F.pour + .9, Ease.io), cx = lerp(HOLES[0][0] - 10, HOLES[4][0] + 10, sweep);
    s += `<path d="M${f1(cx + 60)} 800Q${f1(cx + 50)} 880 ${f1(cx + 30)} 934" stroke="#5f8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>` + FUNB.capPour(cx + 16, 934, .26, tip) + `<circle cx="${f1(cx + 30)}" cy="934" r="6" fill="#b0d184"/>`;
    if (t > F.pour && t < F.pour + 1.0) { const r = R(Math.floor(t * 20)); for (let i = 0; i < 9; i++) { const k = r(); s += `<path d="M${f1(cx + r() * 6)} ${f1(940 + k * 24)}q1.4 2.6 0 4.6q-1.4 -2 0 -4.6Z" fill="${STYLE.PAL.tealLit}"/>`; } s += `<path d="M${f1(cx + 2)} 940Q${f1(cx + 1)} 955 ${f1(cx - 2)} 967" stroke="${STYLE.PAL.tealLit}" stroke-width="2.4" fill="none" opacity=".8"/>`; }
  }
  return oakScene(t, c, s, { flash: 1 });
});
// "Benny... money doesn't grow in the ground." "Not with THAT attitude!" (his cap drips)
cut(S('a10b'), t => oakScene(t, camKF(t, [[S('a10b'), [1300, 790, 1.75]], [S('a10d'), [1296, 784, 1.82]]]), actOneCast(t), { flash: 1 }));
// Grandpa's knowing chuckle: "Dig them up, son. Coins don't sprout... but you're closer to the truth than you know."
cut(S('a10d'), t => {
  const c = camKF(t, [[S('a10d'), [1000, 700, 1.22]], [En('a10d'), [1010, 700, 1.26]]]);
  let s = oakScene(t, c, actOneCast(t, { gLook: t > Wf('a10d', 'closer', 3.66 / 5.73) - .3 && t < En('a10d') ? [.4, -.2] : undefined }), { flash: 1 });
  // a twinkle in his spectacles on "closer to the truth"
  const tw = env(t, Wf('a10d', 'truth', 4.38 / 5.73) - .2, Wf('a10d', 'truth', 4.38 / 5.73) + .6, .15, .3);
  if (tw > 0) s += FX.star(960 + (OAK.gx + 312 * OAK.gs + 30 - c[0]) * c[2], 540 + (OAK.gy - 196 * OAK.gs - 12 - c[1]) * c[2], 14 * tw, tw);
  return s;
});
cut(S('a11'), t => oakScene(t, camKF(t, [[S('a11'), [1040, 680, 1.3]], [En('a11'), [1080, 690, 1.36]]]), actOneCast(t), { flash: 1 }));
// "Two! Okay, okay, okay, okay. Deep breath, Hazel..." (trembling)
cut(S('a12'), t => oakScene(t, camKF(t, [[S('a12'), [1196, 790, 2.0]], [En('a12'), [1192, 800, 2.2]]]), actOneCast(t), { flash: 1 }));
// wrap: leaf, leaf, sock, string, walnut shell, tiny lockbox... and she sits on it
cut(S('a12a'), t => oakScene(t, camKF(t, [[S('a12a'), [1184, 824, 2.7]], [wrapT().sit - .5, [1186, 828, 2.8]], [wrapT().sit + .2, [1190, 842, 2.45]]]), actOneCast(t), { flash: 1 }));
// "Hazel, you can't even SEE them anymore." / "Exactly! Nobody can. Safe!"
cut(S('a12b'), t => oakScene(t, camKF(t, [[S('a12b'), [1250, 790, 1.7]], [En('a12c'), [1240, 786, 1.78]]]), actOneCast(t), { flash: 1 }));
cut(S('a13'), t => oakScene(t, camKF(t, [[S('a13'), [1060, 660, 1.22]], [En('a13'), [1050, 650, 1.25]]]), actOneCast(t), { flash: 1 }));
cut(S('a14'), t => oakScene(t, camKF(t, [[S('a14'), [1030, 780, 2.0]], [En('a14'), [1030, 770, 2.15]]]), actOneCast(t), { flash: 1 }));
cut(S('a15'), t => {
  // mustard plant close-up in the middle of the line
  const cu = env(t, W('a15', 'mustard') - .5, W('a15', 'become') + .9, .7, .7);
  const c = mix([800, 700, 1.5], [570, 610, 3.2], cu);
  let s = oakScene(t, c, actOneCast(t), { flash: 1 });
  const lab = prog(t, W('a15', 'smallest') - .3, W('a15', 'smallest') + .2, Ease.lin) * (1 - prog(t, W('a15', 'become') + .4, W('a15', 'become') + .9));
  s += FX.parch(1380, 820, 620, 150, `<circle cx="-230" cy="0" r="7" fill="#c9961e" stroke="${OUT}" stroke-width="2"/><path d="M-230 -20 V-46" stroke="#c9961e" stroke-width="3"/>` + txt(40, -12, 'a mustard seed:', { size: 34, font: 'Nunito', fill: '#3b2719', stroke: false }) + txt(40, 34, 'one of the smallest seeds', { size: 34, font: 'Nunito', fill: '#6b3f12', stroke: false }), lab);
  return s;
});
cut(S('a16'), t => {
  let s = oakScene(t, camKF(t, [[S('a16'), [1200, 700, 1.35]], [En('a17'), [1180, 700, 1.4]]]), actOneCast(t), { flash: 1 });
  const p = prog(t, W('a16', 'five') - .2, W('a16', 'eight') + .3, Ease.lin);
  if (p > 0 && STYLE_V2) { // style 2: the sum is written on a printed card (ink on cream), the total in vermilion
    const parts = ['5', '+', '2', '+', '1', '=', '8']; let x = 960 - 3 * 90;
    s += `<g transform="translate(960 262) scale(${f2(popScale(clamp(p * 7)))}) translate(-960 -262)">${V2K.card(960, 262, 720, 224)}</g>`;
    parts.forEach((ch, i) => { const k = popScale(clamp(p * 7 - i)); if (k > 0) s += `<g transform="translate(${x + i * 90} 240) scale(${f2(k)})">${V2K.T(0, 0, ch, { size: 110, font: 'Caveat', fill: ch === '8' ? V2K.C.verm : V2K.C.brown })}</g>`; });
    s += `<g opacity="${f2(prog(t, W('a16', 'trust') - .2, W('a16', 'trust') + .3))}">${V2K.T(960, 330, 'coins entrusted', { size: 40, font: 'Nunito', fill: V2K.C.teal })}</g>`;
  } else if (p > 0) { const parts = ['5', '+', '2', '+', '1', '=', '8']; let x = 960 - 3 * 90; parts.forEach((ch, i) => { const k = popScale(clamp(p * 7 - i)); if (k > 0) s += `<g transform="translate(${x + i * 90} 240) scale(${f2(k)})">${txt(0, 0, ch, { size: 110, font: 'Caveat', fill: ch === '8' ? '#ffd84a' : '#fff7e6', sw: 12 })}</g>`; }); s += `<g opacity="${f2(prog(t, W('a16', 'trust') - .2, W('a16', 'trust') + .3))}">${txt(960, 330, 'coins entrusted', { size: 40, font: 'Nunito', fill: '#fff7e6', sw: 7 })}</g>`; }
  return s;
});
cut(S('a18'), t => oakScene(t, camKF(t, [[S('a18'), [1010, 760, 2.3]], [En('a19'), [1005, 760, 2.55]]]), actOneCast(t), { flash: 1 }) + FX.sparkles(t, 960, 760, 60, 5, 31));
cut(S('a20'), t => oakScene(t, camKF(t, [[S('a20'), [900, 680, 1.3]], [En('a21') + .4, [980, 620, 1.15]]]), actOneCast(t), { flash: 1 }));
cut(S('a22'), t => {
  let s = oakScene(t, camKF(t, [[S('a22'), [880, 650, 1.3]], [En('a24'), [960, 620, 1.1]]]), actOneCast(t), { flash: 1 });
  const p = env(t, S('a22') + 1.6, S('a22') + 3.3, .3, .3);
  const cv = (x, y, w) => STYLE_V2 ? V2K.slip(x, y, w, { size: 64, font: 'Caveat', weight: 700 }) : txt(x, y, w, { size: 64, font: 'Caveat', fill: '#fff7e6', sw: 8 });
  if (p > 0) s += `<g opacity="${f2(p)}">${cv(700, 360, 'Very.')}${t > S('a22') + 2.3 ? cv(880, 400, 'Slowly.') : ''}</g>`;
  return s;
});
// ───────── on the way to town: Grandpa's garden fence, five sticks missing ("Funny wind we've been having.") ─────────
const FEN = { x0: 1480, y: 884, n: 25, miss: [4, 8, 9, 14, 19] };
function fenceCast(t) {
  const t0 = S('a24a'), th = [coSfx('thud', t0 + .4), coSfx('thud', t0 + 1.4)];
  const ph = Math.PI * (t - th[0]) / (th[1] - th[0]) + Math.PI;           // a foot lands on each thud
  const gx = 1150 + (t - t0) * 12;
  const tPt = S('a24b') + .2, tWind = Wf('a24c', 'wind', .9 / 2.54);
  let s = FUNA.gardenBed(FEN.x0 - 40, FEN.x0 + (FEN.n - 1) * FUNA.FENCE.gap + 40, FEN.y - 40, 6);
  s += FUNA.gardenFence(FEN.x0, FEN.y, FEN.n, { miss: FEN.miss, clue: true });
  // a glint from a speck of glitter in one gap (look closely)
  const gl = Math.max(0, Math.sin((t - t0) * 2.2)) ** 8;
  s += FX.star(FEN.x0 + 9 * FUNA.FENCE.gap - 8, FEN.y - 6, 7 * gl, gl, STYLE.PAL.honeyLit);
  s += A('grandpa', t, { x: gx, y: 944, s: .8, pose: 'walk', walkPhase: ph, look: t > tWind - 1.2 && t < En('a24c') ? [.6, -.5] : [.3, 0], lid: t > S('a24c') ? .35 : undefined });
  // Hazel (her lockbox under her arm) points at the gaps; Benny licks a finger and tests the wind
  const hzPt = t > tPt && t < En('a24b') + .6;
  s += A('hazel', t, { x: 2060, y: 946, s: .95, f: -1, pose: hzPt ? 'point' : 'pray', mood: t > S('a24c') ? 'determined' : hzPt ? 'gasp' : 'happy', look: hzPt ? [.6, .6] : t > S('a24c') ? [.9, .3] : [.5, 0], tailFlick: 1 });
  if (!hzPt) s += FUNB.lockbox(2060 + 18, 946 - 72, .8);
  else s += FUNB.lockbox(2060 + 36, 946 - 4, .8);
  const lick = t > S('a24c') + .2 && t < tWind, test = t > tWind && t < En('a24c') + .4;
  s += A('benny', t, { x: 2250, y: 950, s: .9, f: -1, pose: lick ? 'think' : test ? 'point' : 'idle', mood: test ? 'skeptic' : 'happy', look: test ? [-.2, -.9] : [.6, 0] });
  if (test) s += GEO.leaf(lerp(2300, 1900, clamp((t - tWind) / 1.6)), 700 + Math.sin(t * 5) * 20, .4, t * 200, STYLE.PAL.ochre);
  return s;
}
cut(S('a24a'), t => oakScene(t, camKF(t, [[S('a24a'), [1690, 800, 1.16]], [En('a24b'), [1730, 800, 1.2]]], Ease.sine), fenceCast(t), { flash: 1 }));
cut(S('a24c'), t => oakScene(t, camKF(t, [[S('a24c'), [1700, 780, 1.5]], [En('a24c') + .5, [1712, 780, 1.56]]], Ease.sine), fenceCast(t), { flash: 1 }));

// ───────── back to the present (square), twenty minutes later ─────────
// Grandpa is ALREADY at the cart, sipping tea. Sammy and Felix are STILL frozen over the spinning coin (trembling).
const PR = { gx: 640, hx: 330, bx: 190 };
function prT() {
  const sk = [coSfx('skid', S('a25') + .9), coSfx('skid', S('a25') + 1.2)];
  return { sk, sip: coSfx('e1_sip', S('a25b') + .9), ting: coSfx('ting', S('a25c') + .3), flop: coSfx('deflate', S('a25c') + .9) };
}
function gpSip(t, t0, d = .9) { return t0 === undefined ? 0 : env(t, t0 - .25, t0 + d, .25, .3); }
// Grandpa with his cup of tea: on a sip (sp 0..1) the head leans down to the tipped cup, eyes half shut
function gpTea(t, sp) { return { pose: 'touch', reach: lerp(.72, .98, sp), holding: `<g transform="rotate(${f2(14 * sp)})">${FUNA.teacup(t, { steam: sp < .3 })}</g>`, headDx: -62 * sp, bow: .4 * sp, lid: sp > .3 ? .6 : undefined }; }
function presentCast(t, o = {}) {
  const P = prT(), a25 = S('a25');
  const cast = { grandpa: PR.gx + 240, sammy: CO.px, felix: CO.fx, hazel: PR.hx, benny: PR.bx };
  const lm = lookMap(t, cast, { felix: -1, sammy: -1 });
  let s = '';
  // the kids race in and skid to a stop (gasping), then the double take
  const bRun = prog(t, P.sk[0] - .75, P.sk[0], Ease.out), hRun = prog(t, P.sk[1] - .75, P.sk[1], Ease.out);
  const pant = k => Math.sin(t * 11) * 3 * k;
  const bPant = env(t, P.sk[0], S('a26') + 1, .2, .8), hPant = env(t, P.sk[1], S('a26') + 1.5, .2, .8);
  const dbl = t > P.sk[1] + .5 && t < P.sk[1] + 1.4;
  const bx = lerp(-180, PR.bx, bRun), hx = lerp(-120, PR.hx, hRun);
  const bo = { x: bx, y: 1015 - pant(bPant), s: .95, pose: o.bPose || (bRun < 1 ? 'excited' : t < S('a26') ? 'shrug' : 'idle'), mood: bRun < 1 ? 'excited' : t < S('a26') ? 'surprised' : 'happy', look: dbl ? [-.6, 0] : t < S('a26') ? [1, -.1] : lm.benny, rot: bRun > 0 && bRun < 1 ? 10 : 0 };
  s += A('benny', t, bo);
  if (bRun > 0 && bRun < 1 || t < P.sk[0] + .5) s += FX.dust(t, P.sk[0] - .05, bx + 20, 1016, 5, 3);
  const hSay = t > S('a28') && t < En('a28');
  const ho = { x: hx, y: 1020 - pant(hPant), s: 1.0, pose: 'pray', mood: hRun < 1 ? 'gasp' : t < S('a26') ? 'gasp' : hSay ? 'smug' : 'happy', look: dbl ? [-.6, 0] : hSay ? [.9, -.1] : t < S('a26') ? [1, -.1] : lm.hazel, tilt: hSay ? -8 : 0 };
  s += A('hazel', t, ho) + FUNB.lockbox(hx + 18, 1020 - pant(hPant) - 76, .84);
  if (hRun > 0 && hRun < 1 || t < P.sk[1] + .5) s += FX.dust(t, P.sk[1] - .05, hx + 20, 1021, 5, 4);
  // Grandpa: tea in one claw; a sip now and then
  const sips = [a25 + 1.9, P.sip, S('a27') - .5, W('a27', 'well') + .5, S('a34') + 3.0];
  const sp = Math.max(...sips.map(a => gpSip(t, a)));
  const glint = env(t, W('a27', 'pretty') - .1, W('a27', 'well') + .5, .1, .4);
  const go = Object.assign({ x: PR.gx, y: 1030, s: .85, look: sp > .3 ? [.3, .6] : lm.grandpa }, gpTea(t, sp));
  s += A('grandpa', t, go);
  if (glint > 0) s += FX.star(PR.gx + 312 * .85 + 30, 1030 - 196 * .85 - 18, 14 * glint, glint);
  // Sammy and Felix: frozen in the standoff (trembling, sweating, a cobweb!) until Grandpa stops the coin; then they flop
  if (t < P.flop) {
    s += coStandCast(t, { tremble: 1.4, sweat: true, pipMood: 'determined', pipLid: .3, pipLook: [1, .1], felMood: 'smug', felLook: [.95, .1] });
    s += `<g opacity=".7" stroke="${STYLE.PAL.milk}" stroke-width="1.3" fill="none"><path d="M${CO.fx - 60} 730L${CO.fx - 96} 792M${CO.fx - 60} 730L${CO.fx - 112} 760M${CO.fx - 60} 730L${CO.fx - 80} 800M${CO.fx - 72} 750Q${CO.fx - 90} 756 ${CO.fx - 96} 770M${CO.fx - 80} 768Q${CO.fx - 92} 776 ${CO.fx - 100} 786"/></g>`;
    if (t < P.ting) s += coCoin(t);
  } else {
    const fl = t - P.flop, rec = prog(t, S('a26') - .2, S('a26') + .6);
    const pipPose = o.pipPose || (t > S('a30') && t < En('a30') ? 'raise' : 'hold');
    if (rec < 1) s += CH.sammy({ x: CO.px, y: CO.py, s: CO.ps, f: -1, t, pose: 'deflate', deflate: (1 - rec) * clamp(fl / .5), mood: 'happy', look: [0, .3], talk: 0, blink: blinkOf('SAMMY', t) }) + FUNA.pipGlitter({ x: CO.px, y: CO.py, s: CO.ps, f: -1, t, sy: lerp(1, .6, (1 - rec) * clamp(fl / .5)), headDy: 8 * (1 - rec) }, .8);
    else s += coPip(t, { x: CO.px, y: CO.py, s: CO.ps, f: -1, pose: pipPose, lift: pipPose === 'raise' ? .9 : .7, look: lm.sammy, mood: o.pipMood || 'happy', coinGlow: .8, gasp: o.gasp || 0, glit: .8 });
    const slump = 1 - prog(t, S('a26') - .4, S('a26') + .4);
    s += A('felix', t, { x: CO.fx, y: 1010, s: CO.fs, f: -1, pose: o.fPose || (slump > .5 ? 'shrug' : t > S('a33') && t < En('a33') ? 'lean' : t > S('a26') && t < En('a26') ? 'present' : 'rub'), mood: slump > .5 ? 'oops' : o.fMood || 'sly', look: lm.felix, headDy: slump * 14, tilt: slump * 8 });
  }
  return s;
}
const prSq = (t, c, o = {}) => squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: FUNA.barrel(CO.bx, CO.by, 1, { t }) + presentCast(t, o) });
trans(S('a25'), 'fade', .8);
cut(S('a25'), t => prSq(t, camKF(t, [[S('a25'), [900, 790, 1.15]], [En('a25'), [910, 786, 1.18]]], Ease.sine)));
cut(S('a25a'), t => prSq(t, camKF(t, [[S('a25a'), [430, 800, 1.9]], [En('a25a'), [440, 800, 1.96]]], Ease.sine)));
cut(S('a25b'), t => prSq(t, camKF(t, [[S('a25b'), [846, 852, 2.5]], [S('a25c'), [842, 852, 2.6]]], Ease.sine)));
// tight on the coin: one claw stops it (ting) and slides it to Sammy's wing
cut(S('a25c'), t => {
  const P = prT(), c = [CO.coinX - 24, CO.py - 26, 5.2];
  let s = coStandCast(t, { tremble: 1.4, sweat: true, pipMood: 'determined', pipLid: .3, pipLook: [1, .1], felMood: 'smug' });
  const press = prog(t, P.ting - .3, P.ting, Ease.out), slide = prog(t, P.ting + .15, P.ting + .45, Ease.io);
  const cx = lerp(CO.coinX, 1446, slide);
  if (t < P.ting) s += coCoin(t); else s += STYLE.coin(cx, CO.py - 16, 16, { glow: .5 });
  // Grandpa's claw (from the left, over the counter)
  const kx = lerp(CO.coinX - 90, CO.coinX - 6, press) - (CO.coinX - cx) - 60 * prog(t, P.ting + .5, P.ting + .8, Ease.in), ky = CO.py - 40;
  const SK = '#aaa47c', SKD = '#8b8562', SKL = '#bfba93', NL = '#efe4c8';
  s += `<g transform="translate(${f1(kx)} ${f1(ky)}) rotate(-8)"><path d="M-140 -26C-90 -34 -40 -28 -8 -14C2 -8 2 8 -8 12C-40 20 -90 24 -140 20Z" fill="${SK}"/><path d="M-140 6C-90 8 -40 8 -8 12C-40 20 -90 24 -140 20Z" fill="${SKD}"/><path d="M-140 -26C-90 -34 -40 -28 -8 -14L-14 -10C-50 -22 -90 -26 -140 -20Z" fill="${SKL}"/>`;
  s += [-22, -4].map((yy, i) => `<path d="M-6 ${yy}L12 ${yy + 5}L-4 ${yy + 10}Z" fill="${NL}"/>`).join('') + `<path d="M-60 -20q8 6 16 0M-96 -18q8 6 16 0M-70 4q8 6 16 0" stroke="${SKD}" stroke-width="2" fill="none" opacity=".7"/></g>`;
  if (t > P.ting && t < P.ting + .4) s += FX.star(CO.coinX, CO.py - 30, 12 * (1 - (t - P.ting) / .4), 1, STYLE.PAL.milk);
  return squareScene(t, c, '', { line: {}, lineO: { noSockB: true }, over: s });
});
// ...and the two of them flop, exhausted (pfffff)
cut(prT().ting + .5, t => prSq(t, camKF(t, [[prT().ting + .5, [1480, 780, 1.9]], [S('a26'), [1470, 776, 1.94]]], Ease.sine)));
cut(S('a26'), t => prSq(t, camKF(t, [[S('a26'), [1120, 780, 1.24]], [En('a26'), [1140, 776, 1.3]]], Ease.sine)));
cut(S('a27'), t => prSq(t, camKF(t, [[S('a27'), [640, 800, 1.5]], [En('a28'), [620, 806, 1.55]]], Ease.sine)));
cut(S('a29'), t => {
  const push = prog(t, W('a29', 'whose') - 1.2, W('a29', 'whose') + .4, Ease.io);
  let s = prSq(t, mix([1000, 780, 1.2], [1060, 770, 1.5], push));
  const q = env(t, W('a29', 'whose'), En('a29') + .8, .25, .4);
  if (q > 0) { const qw = textW('Whose coin is that?', 60, 'Fraunces', 900) + 80; s += `<g transform="translate(720 210) rotate(-2) scale(${f2(popScale(q))})">${STYLE_V2 ? V2K.chip(0, -8, qw, 100, { T: 8, r: 24 }) : `<rect x="${f1(-qw / 2)}" y="-58" width="${f1(qw)}" height="100" rx="50" fill="#fbf1d6" stroke="${OUT}" stroke-width="6" filter="url(#fShadow)"/>`}${txt(0, 12, 'Whose coin is that?', { size: 60, fill: '#6b3f12', stroke: false })}</g>`; }
  return s;
});
cut(S('a30'), t => prSq(t, camKF(t, [[S('a30'), [1380, 716, 2.15]], [En('a30'), [1382, 714, 2.25]]], Ease.sine), { pipMood: 'excited' }));
cut(S('a31'), t => {
  let s = prSq(t, camKF(t, [[S('a31'), [1000, 770, 1.24]], [En('a32'), [1030, 770, 1.3]]]), { pipMood: t > S('a32') - .9 ? 'think' : 'happy', gasp: t > S('a32') - .9 && t < S('a32') ? (Math.sin((t - S('a32')) * 12) > 0 ? .6 : 0) : 0 });
  // learning visual: GIVE vs GIVE TO LOOK AFTER
  const p1 = prog(t, W('a31', 'give') - .1, W('a31', 'give') + .4, Ease.lin), p2 = prog(t, W('a31', 'after') - .4, W('a31', 'after') + .1, Ease.lin);
  const out = 1 - prog(t, En('a32') + .3, En('a32') + .7);
  s += FX.parch(560, 260, 640, 260, `<g transform="translate(-220 0)">${ICON.gift(1)}</g>` + txt(60, -40, 'GIVE it to you', { size: 44, fill: '#6b3f12', stroke: false }) + txt(60, 30, "→ it's yours", { size: 40, font: 'Nunito', fill: '#3b2719', stroke: false }), p1 * out);
  s += FX.parch(1360, 260, 700, 260, `<g transform="translate(-250 0)">${ICON.gloves(1)}</g>` + txt(60, -50, 'GIVE it to you', { size: 40, fill: '#6b3f12', stroke: false }) + txt(60, -4, 'TO LOOK AFTER', { size: 40, fill: '#2a86b8', stroke: false }) + txt(60, 54, "→ you take care of it", { size: 36, font: 'Nunito', fill: '#3b2719', stroke: false }), p2 * out);
  return s;
});
cut(S('a33'), t => {
  let s = prSq(t, camKF(t, [[S('a33'), [1480, 780, 1.45]], [En('a33'), [1520, 776, 1.55]]]));
  const p = prog(t, W('a33', 'possession') - .1, W('a33', 'possession') + .4, Ease.lin) * (1 - prog(t, En('a33') + .2, En('a33') + .6));
  s += FX.parch(700, 260, 760, 200, txt(0, -18, STYLE_V2 ? '“If it’s in my hands...' : "\"If it's in my hands...", { size: 46, fill: '#6b3f12', stroke: false, italic: true }) + txt(0, 46, STYLE_V2 ? '...it must be mine.”  Hmm?' : "...it must be mine.\"  Hmm?", { size: 46, fill: '#6b3f12', stroke: false, italic: true }), p, { rot: -2 });
  return s;
});
cut(S('a34'), t => prSq(t, camKF(t, [[S('a34'), [960, 790, 1.2]], [En('a34'), [920, 786, 1.12]]])));
cut(S('a35'), t => prSq(t, [360, 790, 1.6], { bPose: 'point' })); // Benny to camera


// ═════════════ THE SEED LAB ═════════════
const LAB = { hx: 760, bx: 1090, py: 762, px: 520, kidY: 800, board: [1500, 380] };
function labScene(t, c, inner, front = '') { if (Array.isArray(inner)) { front = inner[1] + front; inner = inner[0]; } return world(c, [[.85, P('lab_back')], [1, inner + P('lab_bench') + front]]); }
function chalkText(x, y, s, size, reveal, o = {}) {
  if (reveal <= 0) return '';
  const id = uid('ck');
  const w = s.length * size * .55 + 40;
  const x0 = o.anchor === 'start' ? x : x - w / 2;
  return `<clipPath id="${id}"><rect x="${f1(x0 - 10)}" y="${f1(y - size * 1.1)}" width="${f1((w + 20) * clamp(reveal))}" height="${f1(size * 1.5)}"/></clipPath><g clip-path="url(#${id})"><text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-family="Patrick Hand" font-size="${size}" fill="${o.col || '#f4f1e6'}" opacity=".93">${esc(s)}</text></g>`;
}
// style 2: the icon is redrawn in chalk tones of the label's colour (no CSS filter); style 1 keeps the grey filter
function chalkIcon(svg, reveal, tint) { return reveal <= 0 ? '' : STYLE_V2 ? `<g opacity="${f2(clamp(reveal))}">${V2K.chalk(svg, tint)}</g>` : `<g opacity="${f2(clamp(reveal))}" style="filter:grayscale(1) brightness(2.2) contrast(.8)">${svg}</g>`; }
const CK_OWN = STYLE_V2 ? STYLE.mix(STYLE.PAL.honeyLit, STYLE.PAL.milk, .35) : '#ffe9a0', CK_STW = STYLE_V2 ? STYLE.mix(STYLE.PAL.tealLit, STYLE.PAL.milk, .5) : '#bfe6ff';
function boardContent(t) {
  const flipT = S('s12') + 1.1;
  if (t < flipT + .25) {
    const r1 = prog(t, W('s01', 'today') - .2, W('s01', 'experiment') + .3, Ease.lin), r2 = prog(t, W('s01', 'owner') - .1, W('s01', 'steward') + .4, Ease.lin);
    return chalkText(0, -70, "Today's experiment:", 46, r1) + chalkText(0, 20, 'OWNER', 70, r2 * 2, { col: CK_OWN }) + chalkText(0, 80, 'or', 40, r2 * 2 - .6) + chalkText(0, 146, 'STEWARD?', 70, r2 * 2 - 1, { col: CK_STW });
  }
  const a = prog(t, flipT + .3, flipT + 1.4, Ease.lin), b = prog(t, flipT + 1.6, flipT + 3.2, Ease.lin);
  let s = `<path d="M0 -150 V160" stroke="#f4f1e6" stroke-width="3" opacity=".5"/>`;
  s += chalkIcon(`<g transform="translate(-130 -92)">${ICON.crown(1)}</g>`, a * 2, CK_OWN) + chalkText(-130, -10, 'OWNER', 52, a * 2 - .4, { col: CK_OWN });
  s += chalkText(-130, 40, 'the one it truly', 30, a * 2.4 - 1) + chalkText(-130, 74, 'belongs to', 30, a * 2.4 - 1.2);
  s += chalkIcon(`<g transform="translate(130 -92)">${ICON.gloves(1)}</g>`, b * 2, CK_STW) + chalkText(130, -10, 'STEWARD', 52, b * 2 - .4, { col: CK_STW });
  s += chalkText(130, 36, 'someone trusted to', 27, b * 2.6 - 1) + chalkText(130, 66, 'take care of what', 27, b * 2.6 - 1.15) + chalkText(130, 96, 'belongs to', 27, b * 2.6 - 1.3) + chalkText(130, 126, 'someone else', 27, b * 2.6 - 1.45);
  // goalie doodle
  const g = prog(t, S('s15'), S('s15') + 1.2, Ease.lin);
  if (g > 0) s += `<g opacity="${f2(g)}" transform="translate(-130 136)"><path d="M-30 -30 v40 M-15 -30 v40 M0 -30 v40 M15 -30 v40 M30 -30 v40 M-44 -16 h88 M-44 -2 h88" stroke="#f4f1e6" stroke-width="1.5" opacity=".55" fill="none"/><path d="M-46 12 V-32 H46 V12" stroke="#f4f1e6" stroke-width="4" fill="none"/><circle cx="24" cy="2" r="12" fill="#2f4a3a" stroke="#f4f1e6" stroke-width="3"/><path d="M24 -4 l5 3.5 -2 6 h-6 l-2 -6z" fill="#f4f1e6"/></g>`;
  return s;
}
// style 2: the mud tray as flat planes (wood box, lit rim, shaded right side, a wet mud top with a sheen)
function mudTrayV2() {
  const { PAL, dk, lit } = V2K, bx = 'M-90 0 L-80 -26 H80 L90 0Z';
  return `<g transform="translate(1260 768)"><path d="${bx}" fill="${PAL.wood}"/><path d="M40 0 L50 -26 H80 L90 0Z" fill="${dk(PAL.wood, .18)}"/><path d="M-90 0 L-80 -26 H-66 L-74 0Z" fill="${lit(PAL.wood, .12)}"/><path d="M-84 -20 H84 L82 -26 H-82Z" fill="${lit(PAL.wood, .22)}"/>` +
    `<ellipse cx="0" cy="-26" rx="78" ry="10" fill="${PAL.barkDk}"/><ellipse cx="-14" cy="-28" rx="40" ry="4" fill="${lit(PAL.bark, .12)}" opacity=".7"/></g>`;
}
// the race into the lab (Sammy first, then Hazel and Benny skid in) and the double take at Grandpa, already there with tea
function labRace(t) {
  const sk = [coSfx('skid', S('s00a') + .3), coSfx('skid', S('s00a') + .5)];
  return { sk, pFly: prog(t, S('s00a'), S('s00a') + .45, Ease.out), hRun: prog(t, sk[0] - .38, sk[0], Ease.out), bRun: prog(t, sk[1] - .42, sk[1], Ease.out),
    hPant: Math.sin(t * 11) * 3 * env(t, sk[0], S('s01') + .5, .2, .6), bPant: Math.sin(t * 10) * 3 * env(t, sk[1], S('s01') + .5, .2, .6), dbl: t > sk[1] + .45 && t < S('s01'), snap: env(t, sk[1] + .45, sk[1] + 1.1, .06, .3) };
}
// the first big laugh: Benny snort-laughs, Sammy cracks up, then Hazel: heads back, bodies bouncing on every "ha"
function labLaugh(t) {
  const k = (id, pad = .5) => env(t, S(id) - .05, En(id) + pad, .15, .4);
  const b = k('s04a', .7), p = k('s04b', .5), h = k('s04c', .45);
  return { b, p, h, bb: mouth('BENNY', t) * 10 * b, pb: mouth('SAMMY', t) * 9 * p, hb: mouth('HAZEL', t) * 9 * h };
}
function labCast(t, o = {}) {
  const cast = { hazel: LAB.hx, benny: LAB.bx, sammy: LAB.px, grandpa: 330 };
  const lm = lookMap(t, cast, { hazel: 1, benny: -1, sammy: 1 });
  let s = '';
  // chalkboard
  const flipT = S('s12') + 1.1;
  const flip = clamp((t - flipT) / .5);
  s += chalkboard(LAB.board[0], LAB.board[1], 600, 380, flip > .5 || flip === 0 ? boardContent(t) : '', flip > 0 && flip < 1 ? flip : 0);
  s += brassBell(400, 762, t > S('s00') + .1 && t < S('s00') + 2 ? t - (S('s00') + .1) : 0, 1);
  // mud tray on the bench
  s += STYLE_V2 ? mudTrayV2() : `<g transform="translate(1260 768)"><path d="M-90 0 L-80 -26 H80 L90 0Z" fill="#8a5a30" stroke="${OUT}" stroke-width="4"/><ellipse cx="0" cy="-26" rx="78" ry="10" fill="#5a3a20"/></g>`;
  // Hazel (goggles for no reason)
  const R0 = labRace(t), L = labLaugh(t);
  let hPose = t > S('s05') && t < S('s06') + .7 ? 'book' : t > S('s06') + .7 && t < En('s07') + 1 ? 'hug' : t > S('s18') ? 'clip' : 'point';
  if (t < S('s01')) hPose = R0.hRun < 1 ? 'gasp' : 'pray';
  if (L.h > 0) hPose = 'pray';
  if (t > R0.sk[0] - .05 && t < R0.sk[1] + .8) s += FX.dust(t, R0.sk[0] - .05, LAB.hx + 30, LAB.kidY, 4, 3) + FX.dust(t, R0.sk[1] - .05, LAB.bx - 40, LAB.kidY + 6, 4, 4);
  if (R0.hRun > 0 && R0.hRun < 1) s += FUNA.speedLines(lerp(-160, LAB.hx, R0.hRun), LAB.kidY - 110, 0, 5, 120, 6, t);
  if (R0.bRun > 0 && R0.bRun < 1) s += FUNA.speedLines(lerp(-260, LAB.bx, R0.bRun), LAB.kidY - 120, 0, 5, 140, 7, t);
  if (R0.hRun > 0) s += FUNB.lockbox(LAB.hx - 92, LAB.kidY, .9);
  if (R0.hRun > 0) s += A('hazel', t, { x: lerp(-160, LAB.hx, R0.hRun), y: LAB.kidY - R0.hPant - L.hb, s: 1.0, pose: hPose, goggles: true, look: R0.dbl ? [-.9, .7] : t < S('s01') ? [-.6, .5] : lm.hazel, mood: L.h > .2 ? 'joy' : R0.snap > .3 ? 'gasp' : t < S('s01') && R0.hRun >= 1 ? 'happy' : t > S('s06') + .6 && t < En('s07') ? 'gasp' : (t > S('s18') ? 'wonder' : 'happy'), tilt: -10 * L.h + Math.sin(t * 13) * 3 * L.h - 8 * R0.snap });
  s += FUNB.tear(LAB.hx + 30, LAB.kidY - 158, prog(t, S('s04c') + .3, S('s04c') + 1.0) * L.h);
  // Benny + whistle juggling
  const jt = t - S('s03');
  let wh = '', bPose = t > S('s02') && t < S('s03') ? 'whistle' : (jt > 0 && jt < 3) ? 'whistle' : t > S('s04') && t < En('s04') ? 'shrug' : t > S('s06') && t < S('s06') + .8 ? 'reach' : t > S('s15') && t < En('s15') ? 'goalie' : 'idle';
  if (jt > 0 && jt < 3) {
    const hand = [LAB.bx + 64, LAB.kidY - 150];
    const p = kf(jt, [[0, hand], [.7, [hand[0] - 20, 420]], [1.0, hand], [1.6, [hand[0] + 10, hand[1] - 40]], [2.0, [LAB.bx - 60, LAB.kidY - 120]], [2.4, [1270, 740]], [3, [1270, 745]]]);
    const rot = jt * 720 * (jt < 2.4 ? 1 : 0);
    wh = `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f2(rot)})">${ICON.whistle(.7)}</g>`;
    if (jt > 2.4) wh += `<g transform="translate(1260 742)">${[...Array(8)].map((_, i) => { const a = -Math.PI * (i + .5) / 8, d = (jt - 2.4) * 160; return `<circle cx="${f1(Math.cos(a) * d)}" cy="${f1(Math.sin(a) * d * .8 + (jt - 2.4) * (jt - 2.4) * 300)}" r="7" fill="${STYLE_V2 ? V2K.PAL.barkDk : '#5a3a20'}" opacity="${f2(1 - (jt - 2.4) * 1.5)}"/>`; }).join('')}</g>`;
  }
  const behind = jt > 1.6 && jt < 2.1;
  if (behind) s += wh;
  let bMood = bPose === 'shrug' ? 'cocky' : 'happy', bLook = lm.benny;
  if (t < S('s01')) { bPose = R0.bRun < 1 ? 'excited' : t > S('s00b') && t < En('s00b') + .3 ? 'shrug' : 'idle'; bMood = R0.bRun < 1 ? 'excited' : 'surprised'; bLook = R0.dbl ? [.9, .8] : [.7, .5]; }
  if (L.b > 0) { bPose = 'pray'; bMood = L.b > .2 ? 'joy' : bMood; }
  if (R0.bRun > 0) s += A('benny', t, { x: lerp(-260, LAB.bx, R0.bRun), y: LAB.kidY + 6 - R0.bPant - L.bb, s: .98, f: -1, pose: bPose, prop: !(jt > 0 && jt < 3) && t < S('s04') && t > S('s01'), look: bLook, mood: bMood, bulbs: 0, rot: 7 * L.b });
  s += FUNB.tear(LAB.bx - 28, LAB.kidY - 190, prog(t, S('s04a') + .8, S('s04a') + 1.6) * L.b);
  if (!behind) s += wh;
  // muddy whistle resting in the tray afterwards
  if (jt >= 3) s += `<g transform="translate(1270 748) rotate(70)">${ICON.whistle(.6)}</g><path d="M1250 740 q10 -8 20 0" stroke="${STYLE_V2 ? V2K.PAL.barkDk : '#5a3a20'}" stroke-width="6"${STYLE_V2 ? ' stroke-linecap="round"' : ''}/>`;
  // Sammy on the bench
  if (R0.pFly > 0) s += A('sammy', t, { x: lerp(-120, LAB.px, R0.pFly), y: LAB.py - Math.sin(R0.pFly * Math.PI) * 120 - L.pb, s: 1.0, pose: R0.pFly < 1 ? 'fly' : 'hold', lift: .7, coinGlow: .6, tilt: -14 * L.p, look: t < S('s01') ? (R0.dbl ? [-.8, .8] : [-.5, .5]) : lm.sammy, mood: L.p > .2 ? 'joy' : R0.snap > .3 ? 'gasp' : t < S('s01') && R0.pFly >= 1 ? 'happy' :  t > S('s19') && t < En('s19') ? 'wonder' : t > S('s11') && t < En('s11') ? 'think' : 'happy', tagOnCoin: t > S('s18') + 1.4 ? 1 : 0, tagOnBeak: t > S('s18') + 5.4 ? 1 : 0 });
  s += FUNB.tear(LAB.px + 38, LAB.py - 96, prog(t, S('s04b') + .3, S('s04b') + 1.0) * L.p);
  // Grandpa: already here, tea in claw (sips), the cup set down on the bench before the lesson
  const sp = Math.max(gpSip(t, S('s00') + 1.2), gpSip(t, S('s00a') + 1.5), gpSip(t, coSfx('e1_sip', S('s00c') + .9)));
  const hasTea = t < S('s02');
  const fr = A('grandpa', t, Object.assign({ x: 20, y: 1090, s: .72, look: o.gLook || (sp > .3 ? [.3, .6] : t > S('s08') && t < En('s10') ? [0, 0] : lm.grandpa) }, hasTea ? gpTea(t, sp) : {}));
  if (!hasTea) s += FUNA.teacup(t, { x: 300, y: LAB.kidY - 2, s: .72, steam: false });
  return [s, fr];
}
trans(S('s00'), 'leaf', 1.2, { seed: 4 });
cut(S('s00'), t => labScene(t, [960, 600, 1.0], labCast(t)) + FX.segCard('Experiment time', 'The Seed Lab', prog(t, S('s00') - .1, En('s00') + .2, Ease.lin)));
// they race in panting... and Grandpa is already here, sipping tea. "How does he DO that?!"
cut(S('s00a'), t => labScene(t, camKF(t, [[S('s00a'), [900, 640, 1.08]], [En('s00b'), [860, 660, 1.12]]], Ease.sine), labCast(t)));
cut(S('s00c'), t => labScene(t, camKF(t, [[S('s00c'), [430, 800, 1.5]], [S('s01'), [426, 806, 1.55]]], Ease.sine), labCast(t)));
cut(S('s01'), t => labScene(t, camKF(t, [[S('s01'), [1100, 560, 1.12]], [En('s01'), [1200, 520, 1.25]]]), labCast(t)));
cut(S('s02'), t => labScene(t, camKF(t, [[S('s02'), [1080, 620, 1.4]], [En('s04'), [1120, 600, 1.35]]]), labCast(t)));
// "Heh heh heh! HA!" ...it spreads: Sammy, then Hazel
cut(S('s04a'), t => labScene(t, camKF(t, [[S('s04a'), [812, 690, 1.72]], [S('s05'), [806, 686, 1.82]]], Ease.sine), labCast(t)));
cut(S('s05'), t => labScene(t, camKF(t, [[S('s05'), [640, 640, 1.6]], [En('s05'), [660, 640, 1.75]]]), labCast(t)));
cut(S('s06'), t => labScene(t, camKF(t, [[S('s06'), [1010, 610, 1.1]], [En('s07'), [1010, 610, 1.12]]]), labCast(t)));
// style 2: while the two question cards are up (s08-s10) the camera pulls back a little and lifts, so the kids' heads sit
// below the cards (style 1's framing put Hazel's face behind the "Library book" card); its right edge stops short of the
// chalkboard's writing, and the THINK cloud sits over the bench front instead of over the kids
const QCAM = [536, 612, 1.29];
cut(S('s08'), t => {
  let s = labScene(t, STYLE_V2 ? camKF(t, [[S('s08'), [420, 760, 1.6]], [W('s08', 'whistle') - 1.3, [432, 754, 1.58]], [W('s08', 'whistle') + .15, QCAM], [En('s08'), [538, 611, 1.29]]]) : camKF(t, [[S('s08'), [420, 760, 1.6]], [En('s08'), [460, 740, 1.5]]]), labCast(t));
  const p = prog(t, W('s08', 'whistle') - .3, W('s08', 'whistle') + .2, Ease.lin), p2 = prog(t, W('s08', 'library') - .3, W('s08', 'library') + .2, Ease.lin);
  s += qPanels(t, p, p2, 0);
  return s;
});
function qPanels(t, p, p2, ans) {
  let s = '';
  const mud = STYLE_V2 ? `<ellipse cx="0" cy="40" rx="120" ry="26" fill="${V2K.PAL.bark}"/><ellipse cx="0" cy="34" rx="100" ry="18" fill="${V2K.lit(V2K.PAL.bark, .1)}"/><ellipse cx="-30" cy="30" rx="44" ry="5" fill="${V2K.lit(V2K.PAL.bark, .24)}" opacity=".7"/>` : `<ellipse cx="0" cy="40" rx="120" ry="26" fill="#6a4426"/><ellipse cx="0" cy="34" rx="100" ry="18" fill="#7a5434"/>`;
  s += FX.parch(560, 250, 480, 300, mud + `<g transform="translate(0 6) rotate(70)">${ICON.whistle(.8)}</g>` + txt(0, -96, "Benny's whistle", { size: 38, fill: '#6b3f12', stroke: false }) + (ans > 0 ? `<g opacity="${f2(ans)}">${`<g transform="translate(-150 112) scale(.4)">${ICON.crown(1)}</g>`}${txt(20, 124, "Owner: Benny", { size: 34, font: 'Nunito', fill: '#2a86b8', stroke: false })}</g>` : ''), p);
  s += FX.parch(1360, 250, 480, 300, mud + `<g transform="translate(0 4) rotate(-80) scale(.8)">${ICON.book(1)}</g>` + txt(0, -96, 'Library book', { size: 38, fill: '#6b3f12', stroke: false }) + (ans > 0 ? `<g opacity="${f2(ans)}">${`<g transform="translate(-170 112) scale(.4)">${ICON.crown(1)}</g>`}${txt(20, 124, 'Owner: the library', { size: 34, font: 'Nunito', fill: '#2a86b8', stroke: false })}</g>` : ''), p2);
  return s;
}
cut(S('s09'), t => {
  let s = labScene(t, STYLE_V2 ? [538, 611, 1.29] : [460, 740, 1.5], labCast(t));
  s += qPanels(t, 1, 1, 0);
  const fr = (t - S('s09')) / (En('s09') - S('s09'));
  s += FX.think(STYLE_V2 ? 1040 : 960, STYLE_V2 ? 900 : 760, B('s09').prompt, prog(t, S('s09'), S('s09') + .4, Ease.lin), fr);
  return s;
});
cut(S('s10'), t => {
  let s = labScene(t, camKF(t, STYLE_V2 ? [[S('s10'), [538, 611, 1.29]], [En('s10'), [542, 606, 1.28]]] : [[S('s10'), [460, 740, 1.5]], [En('s10'), [520, 720, 1.4]]]), labCast(t));
  const out = 1 - prog(t, En('s10') - .1, En('s10') + .4);
  s += qPanels(t, out, out, prog(t, W('s10', 'whistle') - .1, W('s10', 'library') + .3, Ease.lin));
  return s;
});
cut(S('s11'), t => labScene(t, camKF(t, [[S('s11'), [640, 640, 1.6]], [En('s12'), [1000, 600, 1.1]]]), labCast(t)));
// the board flips: OWNER / STEWARD (hold to read twice)
cut(S('s12') + 1.0, t => labScene(t, camKF(t, [[S('s12') + 1.0, [1300, 520, 1.3]], [S('s12') + 2.0, [1500, 400, 1.75]], [En('s13'), [1500, 400, 1.8]]]), labCast(t)));
cut(S('s14'), t => {
  let s = labScene(t, camKF(t, [[S('s14'), [700, 640, 1.2]], [En('s14'), [740, 620, 1.25]]]), labCast(t));
  const p = prog(t, W('s14', 'hands') - .2, W('s14', 'hands') + .3, Ease.lin) * (1 - prog(t, En('s14') - .2, En('s14') + .3));
  s += FX.parch(560, 220, 700, 170, txt(0, -10, 'In my hands  ≠  mine', { size: 52, fill: '#6b3f12', stroke: false }) + txt(0, 46, '(I might be the STEWARD)', { size: 32, font: 'Nunito', fill: '#2a86b8', stroke: false }), p);
  return s;
});
cut(S('s15'), t => labScene(t, camKF(t, [[S('s15'), [1250, 560, 1.3]], [En('s16'), [1300, 540, 1.35]]]), labCast(t)));
cut(S('s17'), t => labScene(t, camKF(t, [[S('s17'), [700, 640, 1.35]], [En('s17'), [960, 560, 1.0]]]), labCast(t)));
// tags fall everywhere: lab → whole town → Sammy
function tagRain(t, t0, seed, n, area, land) {
  let s = ''; const r = R(seed);
  for (let i = 0; i < n; i++) {
    const x0 = area[0] + r() * area[2], delay = r() * 2.2, dur = 2.4 + r() * 1.2, sw = r() * 6.28;
    const u = clamp((t - t0 - delay) / dur); if (u <= 0) continue;
    const y = area[1] - 80 + u * (area[3] + 160), x = x0 + Math.sin(u * 6 + sw) * 50;
    s += godTag(x, y, .55, Math.sin(u * 8 + sw) * 25, { op: clamp(u * 5) * (1 - clamp((u - .9) * 10)) });
  }
  for (const [x, y, sc, at, rot] of land) { const u = prog(t, t0 + at - .6, t0 + at, Ease.out); if (u > 0) s += godTag(x, y - (1 - u) * 200, sc, rot + (1 - u) * 30, { op: clamp(u * 3) }); }
  return s;
}
cut(S('s18'), t => {
  const lt = t - S('s18');
  if (lt < 2.6) {
    let s = labScene(t, [900, 600, 1.05], labCast(t), tagRain(t, S('s18'), 3, 12, [0, -100, 1900, 1000], [[LAB.hx + 40, LAB.kidY - 110, .5, 1.6, -10], [LAB.bx + 10, LAB.kidY - 260, .45, 2.2, 12]]));
    return s;
  }
  if (lt < 5.2) {
    const c = camKF(lt, [[2.6, [1100, 520, 1.05]], [5.2, [1100, 560, .82]]]);
    const land = [[1460, 520, .9, 3.0, 8], [380, 200, .9, 3.4, -6], [520, 620, .8, 3.8, 10], [1720, 560, .8, 4.2, -8], [200, 120, .8, 4.6, 0], [900, 160, .9, 4.4, 6]];
    return world(c, [[1, P('sq_back') + P('sq_mid') + tagRain(t, S('s18') + 2.4, 7, 22, [-300, -200, 2600, 1200], land.map(([x, y, s2, a, r2]) => [x, y, s2, a - 2.4 + .3, r2]))], [1.25, P('sq_front')]]);
  }
  return labScene(t, camKF(lt, [[5.2, [560, 640, 1.8]], [6, [560, 650, 2.0]]]), labCast(t));
});
cut(S('s19'), t => labScene(t, camKF(t, [[S('s19'), [560, 650, 2.0]], [En('s19'), [560, 650, 2.15]]]), labCast(t)));
cut(S('s20'), t => labScene(t, camKF(t, [[S('s20'), [420, 700, 1.4]], [En('s20'), [380, 700, 1.5]]]), labCast(t)));
