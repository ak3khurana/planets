// Little Oak character rigs. Each returns an SVG string for a pose at time t.
// Local coordinates: origin at the feet, facing right (+x); f=-1 mirrors.
'use strict';

const CH = {};

function place(o, inner) {
  const s = o.s || 1, f = o.f || 1;
  return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)})${o.rot ? ` rotate(${f2(o.rot)})` : ''} scale(${f2(f * s * (o.sx || 1))} ${f2(s * (o.sy || 1))})">${inner}</g>`;
}

// shared defs (gradients), injected once into the stage
CH.defs = () => `
<radialGradient id="gPip" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#d8a173"/><stop offset=".65" stop-color="#b07a4d"/><stop offset="1" stop-color="#8c5b35"/></radialGradient>
<radialGradient id="gPipHead" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#cf9667"/><stop offset="1" stop-color="#9a663c"/></radialGradient>
<linearGradient id="gScarf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8493a"/><stop offset="1" stop-color="#b92e24"/></linearGradient>
<radialGradient id="gShell" cx=".45" cy=".3" r=".85"><stop offset="0" stop-color="#b48a52"/><stop offset=".7" stop-color="#8b6a3c"/><stop offset="1" stop-color="#6c522d"/></radialGradient>
<radialGradient id="gSkin" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#b9b48c"/><stop offset="1" stop-color="#8d8a66"/></radialGradient>
<radialGradient id="gMoss" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#9cc562"/><stop offset="1" stop-color="#5d8a33"/></radialGradient>
<radialGradient id="gHazel" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#e08447"/><stop offset="1" stop-color="#b0521f"/></radialGradient>
<radialGradient id="gTail" cx=".35" cy=".4" r=".9"><stop offset="0" stop-color="#e59359"/><stop offset="1" stop-color="#b7582a"/></radialGradient>
<linearGradient id="gBean" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5fa83a"/><stop offset=".5" stop-color="#9cd858"/><stop offset="1" stop-color="#78bf45"/></linearGradient>
<radialGradient id="gFox" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#f09a4f"/><stop offset="1" stop-color="#c7601f"/></radialGradient>
<linearGradient id="gMagWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b4f8f"/><stop offset=".5" stop-color="#1f7f8f"/><stop offset="1" stop-color="#3a9a6a"/></linearGradient>
<radialGradient id="gOwl" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#a5825a"/><stop offset="1" stop-color="#6f5236"/></radialGradient>
<linearGradient id="gTurnip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d3f8f"/><stop offset=".42" stop-color="#b86cb8"/><stop offset=".62" stop-color="#f4eadf"/><stop offset="1" stop-color="#e9dccb"/></linearGradient>
<radialGradient id="gCoin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2a8"/><stop offset=".55" stop-color="#f2c23a"/><stop offset="1" stop-color="#c88a12"/></radialGradient>
<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd86b" stop-opacity=".45"/><stop offset="1" stop-color="#ffc040" stop-opacity="0"/></radialGradient>
<radialGradient id="gSoft" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="gPouch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c08f"/><stop offset="1" stop-color="#a98a55"/></linearGradient>
`;

// ───────── shared parts ─────────
function eye(cx, cy, rx, ry, o = {}) {
  const close = clamp(Math.max(o.blink || 0, o.lid || 0));
  const sw = o.sw || 3;
  if (o.closed === 'happy') return `<path d="M${f1(cx - rx)} ${f1(cy + ry * .25)} Q${f1(cx)} ${f1(cy - ry * .75)} ${f1(cx + rx)} ${f1(cy + ry * .25)}" fill="none" stroke="${OUT}" stroke-width="${sw + 1}"/>`;
  if (close > .93 || o.closed) return `<path d="M${f1(cx - rx)} ${f1(cy)} Q${f1(cx)} ${f1(cy + ry * .55)} ${f1(cx + rx)} ${f1(cy)}" fill="none" stroke="${OUT}" stroke-width="${sw + .5}"/>`;
  const id = uid('ec');
  const lk = o.look || [0, 0];
  const pr = o.pr || rx * .64;
  const px = cx + clamp(lk[0], -1, 1) * (rx - pr * .7), py = cy + clamp(lk[1], -1, 1) * (ry - pr * .7) * .8;
  let s = `<clipPath id="${id}"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath>`;
  s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fffdf4"/>`;
  s += `<g clip-path="url(#${id})">`;
  if (o.iris) {
    s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${o.iris}"/>`;
    s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr * .55)}" fill="#1c120b"/>`;
  } else if (o.glyph === 'swing') {
    s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="#24160d"/><path d="M${f1(px - pr * .6)} ${f1(py + pr * .5)} V${f1(py - pr * .3)} Q${f1(px)} ${f1(py - pr * .9)} ${f1(px + pr * .6)} ${f1(py - pr * .3)} V${f1(py + pr * .5)} M${f1(px - pr * .5)} ${f1(py + pr * .5)} H${f1(px + pr * .5)}" stroke="#ffd84a" stroke-width="${f2(pr * .22)}" fill="none"/>`;
  } else s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="#24160d"/>`;
  if (o.sparkle) s += `<path d="M${f1(px)} ${f1(py - pr * .8)} L${f1(px + pr * .18)} ${f1(py - pr * .18)} L${f1(px + pr * .8)} ${f1(py)} L${f1(px + pr * .18)} ${f1(py + pr * .18)} L${f1(px)} ${f1(py + pr * .8)} L${f1(px - pr * .18)} ${f1(py + pr * .18)} L${f1(px - pr * .8)} ${f1(py)} L${f1(px - pr * .18)} ${f1(py - pr * .18)}Z" fill="#fff6c0"/>`;
  s += `<circle cx="${f1(px + pr * .34)}" cy="${f1(py - pr * .38)}" r="${f1(pr * .34)}" fill="#fff"/>`;
  s += `<circle cx="${f1(px - pr * .32)}" cy="${f1(py + pr * .36)}" r="${f1(pr * .14)}" fill="#fff" opacity=".85"/>`;
  if (close > .01) {
    const ly = cy - ry + 2 * ry * close;
    s += `<path d="M${f1(cx - rx - 3)} ${f1(cy - ry - 3)} H${f1(cx + rx + 3)} V${f1(ly)} Q${f1(cx)} ${f1(ly + ry * .3)} ${f1(cx - rx - 3)} ${f1(ly)} Z" fill="${o.skin || '#a06a42'}"/>`;
    s += `<path d="M${f1(cx - rx - 3)} ${f1(ly)} Q${f1(cx)} ${f1(ly + ry * .3)} ${f1(cx + rx + 3)} ${f1(ly)}" fill="none" stroke="${OUT}" stroke-width="${sw}"/>`;
  }
  s += `</g><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${OUT}" stroke-width="${sw}"/>`;
  return s;
}
function brow(cx, cy, w, ang, th = 4, col = OUT, bend = 3) {
  const a = ang * Math.PI / 180, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2;
  return `<path d="M${f1(cx - dx)} ${f1(cy - dy)} Q${f1(cx)} ${f1(cy - bend)} ${f1(cx + dx)} ${f1(cy + dy)}" fill="none" stroke="${col}" stroke-width="${th}"/>`;
}
function coin(x, y, r = 16, o = {}) {
  const spin = o.spin === undefined ? 1 : Math.abs(Math.cos(o.spin));
  let s = '';
  if (o.glow) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 3.4 * o.glow)}" fill="url(#gGlow)"/>`;
  s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(Math.max(.12, spin))} 1)">`;
  s += `<circle r="${r}" fill="url(#gCoin)" stroke="#8a5a0a" stroke-width="${Math.max(2, r * .14)}"/>`;
  s += `<circle r="${f1(r * .7)}" fill="none" stroke="#c88a12" stroke-width="${f1(r * .09)}"/>`;
  // oak-leaf stamp
  s += `<path d="M0 ${f1(-r * .45)} C${f1(r * .3)} ${f1(-r * .3)} ${f1(r * .32)} ${f1(r * .1)} 0 ${f1(r * .45)} C${f1(-r * .32)} ${f1(r * .1)} ${f1(-r * .3)} ${f1(-r * .3)} 0 ${f1(-r * .45)}Z" fill="#d79b1c"/>`;
  s += `<path d="M${f1(-r * .5)} ${f1(-r * .55)} Q${f1(-r * .1)} ${f1(-r * .78)} ${f1(r * .35)} ${f1(-r * .6)}" fill="none" stroke="#fff8d0" stroke-width="${f1(r * .12)}" opacity=".8"/>`;
  s += `</g>`;
  return s;
}
// "BELONGS TO GOD" tag (hand-lettered card on a string)
function godTag(x, y, s = 1, rot = 0, o = {}) {
  const w = 150, h = 54;
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})" opacity="${f2(o.op === undefined ? 1 : o.op)}">`;
  if (o.string !== false) g += `<path d="M${-w / 2 + 8} 0 Q${-w / 2 - 10} -20 ${-w / 2 - 22} -30" fill="none" stroke="#8a6a3a" stroke-width="2.5"/>`;
  g += `<path d="M${-w / 2} ${-h / 2 + 10} L${-w / 2 + 14} ${-h / 2} H${w / 2 - 4} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 4} V${h / 2 - 4} Q${w / 2} ${h / 2} ${w / 2 - 4} ${h / 2} H${-w / 2 + 14} L${-w / 2} ${h / 2 - 10} Z" fill="#fbf1d6" stroke="#9a7440" stroke-width="2.5"/>`;
  g += `<circle cx="${-w / 2 + 12}" cy="0" r="4.5" fill="none" stroke="#9a7440" stroke-width="2"/>`;
  g += `<text x="8" y="-3" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#6b3f12">BELONGS</text>`;
  g += `<text x="8" y="17" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="22" fill="#6b3f12">TO GOD</text>`;
  g += `<path d="M${w / 2 - 22} ${-h / 2 + 8} q6 -6 10 0 q-4 6 -10 0z" fill="#7aa84a"/>`;
  g += `</g>`;
  return g;
}
function shadow(x, y, rx, ry = rx * .18, o = .5) { return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#gSoft)" opacity="${o}"/>`; }
function pouch(x, y, s = 1, col = '#c7a46a', rot = 0) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${s})"><path d="M-20 -14 Q-28 10 -18 22 Q0 30 18 22 Q28 10 20 -14 Q0 -8 -20 -14Z" fill="url(#gPouch)" stroke="${OUT}" stroke-width="3"/><path d="M-20 -14 Q-12 -24 -6 -22 Q0 -16 6 -22 Q12 -24 20 -14" fill="${col}" stroke="${OUT}" stroke-width="3"/><path d="M-17 -12 Q0 -5 17 -12" stroke="#7a3d22" stroke-width="3" fill="none"/><path d="M0 2 C6 4 7 12 0 16 C-7 12 -6 4 0 2Z" fill="#6f9a3a" stroke="#4a6a22" stroke-width="1.5"/></g>`;
}

// ───────── SAMMY SPARROW ─────────
function scarfTail(x, y, len, w, phase, wind, droop) {
  const n = 7, top = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const ang = lerp(droop, Math.PI * .97, wind) + Math.sin(phase - u * 4) * (.12 + .25 * wind) * u;
    const px = x + Math.cos(ang) * len * u, py = y + Math.sin(ang) * len * u;
    const ww = w * (1 - u * .25) / 2;
    top.push([px - Math.sin(ang) * ww, py + Math.cos(ang) * ww]);
    bot.push([px + Math.sin(ang) * ww, py - Math.cos(ang) * ww]);
  }
  const pts = top.concat(bot.reverse());
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += ` L${f1(pts[i][0])} ${f1(pts[i][1])}`;
  const end = top[n], endb = bot[0];
  let fr = '';
  for (let k = 0; k < 4; k++) { const u = (k + .5) / 4; const ex = lerp(end[0], endb[0], u), ey = lerp(end[1], endb[1], u); const ang = lerp(droop, Math.PI * .97, wind); fr += `<path d="M${f1(ex)} ${f1(ey)} l${f1(Math.cos(ang) * 9)} ${f1(Math.sin(ang) * 9)}" stroke="#b92e24" stroke-width="3"/>`; }
  return `<path d="${d}Z" fill="url(#gScarf)" stroke="${OUT}" stroke-width="3"/>${fr}`;
}
function pipWing(o, near) {
  // wing shape points back (-x), anchored at shoulder
  const col = near ? '#7d4c2a' : '#5f3a20';
  const shape = `<path d="M4 0 C-14 -12 -44 -6 -58 10 C-64 18 -60 30 -50 34 C-34 36 -14 28 0 16 C8 10 9 4 4 0Z" fill="${col}" stroke="${OUT}" stroke-width="3"/>` +
    `<path d="M-14 8 Q-30 12 -44 22 M-6 14 Q-20 22 -36 30" stroke="#c9a06b" stroke-width="4" fill="none" opacity=".9"/>` +
    `<path d="M-52 22 L-62 26 M-46 30 L-56 36" stroke="${OUT}" stroke-width="2.5"/>`;
  return shape;
}
CH.sammy = function (o) {
  const t = o.t || 0, mood = o.mood || 'happy', pose = o.pose || 'stand';
  const talk = o.talk || 0;
  const fly = pose === 'fly' || pose === 'hover';
  const breathe = Math.sin(t * 2.6) * 1.5;
  let s = '';
  if (pose === 'ball') return place(o, pipBall(o));
  if (pose === 'deflate') return place(o, pipDeflate(o));
  const sing = pose === 'sing', present = pose === 'present';
  const wind = o.wind !== undefined ? o.wind : (fly ? .85 : .08);
  const bob = fly ? Math.sin(t * 9) * 4 : breathe;
  // tail
  const tailA = fly ? -8 + Math.sin(t * 9) * 4 : Math.sin(t * 1.7) * 3;
  s += `<g transform="translate(-40 ${f1(-50 + bob * .5)}) rotate(${f2(tailA)})">` +
    [-26, -10, 6].map(a => `<path transform="rotate(${a})" d="M0 -6 L-48 -12 Q-56 -4 -48 4 L0 6Z" fill="#6c4224" stroke="${OUT}" stroke-width="3"/>`).join('') + `</g>`;
  // legs
  if (!fly) { if (!o._noLegs) {
    s += `<path d="M-10 -16 L-12 0 M10 -16 L12 0" stroke="#c7823a" stroke-width="4.5"/>`;
    s += `<path d="M-22 1 L-12 0 L-4 2 M-12 0 L-14 4 M2 1 L12 0 L22 2 M12 0 L12 4" stroke="#c7823a" stroke-width="3.5" fill="none"/>`;
  } } else {
    if (o.coin) s += coin(4, -4, 15, { glow: o.coinGlow || .6 });
    s += `<path d="M-6 -16 Q-14 -10 -20 -12 M8 -16 Q2 -8 -6 -10" stroke="#c7823a" stroke-width="4" fill="none"/>`;
    if (o.coin) s += `<path d="M-10 -10 q6 6 14 2 M2 -10 q6 6 14 0" stroke="#c7823a" stroke-width="4" fill="none"/>`;
  }
  // far wing
  const flap = fly ? Math.sin(t * (o.flapRate || 22)) : 0;
  const farA = fly ? -35 + flap * 45 : -8;
  const lift = present ? clamp(o.lift === undefined ? .3 : o.lift) : 0, item = present ? [80, -58 - lift * 34] : null;
  if (present) { const k = Math.hypot(item[0] - 14 - 8, item[1] + 4 + 74) / 64; s += `<g transform="translate(8 ${f1(-74 + bob)}) rotate(${f2(Math.atan2(item[1] + 4 - (-74), item[0] - 14 - 8) * 180 / Math.PI + 163)}) scale(${f2(k)} ${f2(-k)})">${pipWing(o, false)}</g>`; }
  else s += `<g transform="translate(8 ${f1(-74 + bob)}) rotate(${f2(farA + 180)}) scale(1 -1)">${pipWing(o, false)}</g>`;
  // scarf tails (behind body)
  s += o.scarfAskew ? scarfTail(-10, -84 + bob, (o.scarfLen || 46) * .8, 14, t * 3, wind, Math.PI * .4) : scarfTail(-14, -76 + bob, o.scarfLen || 46, 15, t * (fly ? 14 : 3), wind, Math.PI * .62);
  // body
  s += `<g transform="translate(0 ${f1(bob)})">`;
  s += `<ellipse cx="0" cy="-58" rx="${present ? 54 : 50}" ry="${present ? 48 : 46}" fill="url(#gPip)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<ellipse cx="${present ? 16 : 12}" cy="-46" rx="${present ? 35 : 31}" ry="${present ? 31 : 28}" fill="#f3e2c2"/>`;
  s += `<path d="M-30 -40 q4 4 8 0 M-36 -56 q4 4 8 0 M-24 -70 q4 4 8 0" stroke="#7d4c2a" stroke-width="2.5" fill="none" opacity=".7"/>`;
  const heldWing = (th, dist) => {
    let w = `<g transform="translate(-2 -68) rotate(${f2(th - 170)}) scale(${f2(dist / 62)})">${pipWing(o, true)}</g>`;
    if (o.coin !== false) {
      const a = th * Math.PI / 180, cx = -2 + Math.cos(a) * dist, cy = -68 + Math.sin(a) * dist;
      w += coin(cx, cy, 15, { glow: o.coinGlow || 0, spin: o.coinSpin });
      if (o.tagOnCoin) w += godTag(cx + 6, cy + 24, .3, Math.sin(t * 3) * 8, { op: o.tagOnCoin, string: true });
    }
    return w;
  };
  if (pose === 'raise') s += heldWing(lerp(150, -62, o.lift === undefined ? 1 : o.lift), 92);
  // head
  const hx = 14, hy = -102 + (o.headDy || 0) + (sing ? -5 : 0), tilt = (o.tilt || 0) + (sing ? -12 : present ? -5 : 0);
  s += `<g transform="rotate(${f2(tilt)} 10 -80)">`;
  s += `<circle cx="${hx}" cy="${hy}" r="35" fill="url(#gPipHead)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<ellipse cx="${hx + 14}" cy="${hy + 10}" rx="20" ry="15" fill="#f3e2c2"/>`;
  s += `<path d="M${hx - 33} ${hy + 2} Q${hx - 28} ${hy - 34} ${hx + 2} ${hy - 35} Q${hx + 30} ${hy - 33} ${hx + 33} ${hy - 12} Q${hx + 18} ${hy - 18} ${hx + 2} ${hy - 16} Q${hx - 16} ${hy - 13} ${hx - 33} ${hy + 2}Z" fill="#7a4527" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M${hx - 8} ${hy - 30} Q${hx + 6} ${hy - 33} ${hx + 18} ${hy - 26}" stroke="#9a948a" stroke-width="5" fill="none" opacity=".8"/>`;
  // eyes
  const look = o.look || [0, 0], blink = o.blink || 0;
  const eo = { look, blink, skin: '#a87048', sparkle: o.sparkle, lid: o.lid || (mood === 'sleepy' ? .55 : 0), glyph: o.glyph };
  if (mood === 'sleep' || mood === 'pray') { eo.closed = true; }
  if (mood === 'joy') eo.closed = 'happy';
  if (sing && !o.eyesOpen) eo.closed = 'happy';
  const wide = (mood === 'excited' || mood === 'wonder') ? 1.15 : 1;
  s += eye(hx - 6, hy - 3, 8.5 * wide, 11 * wide, { ...eo, pr: 5.5 * wide });
  s += eye(hx + 16, hy - 2, 10 * wide, 12.5 * wide, { ...eo, pr: 6.5 * wide });
  // brows
  const bA = { happy: [0, 0], excited: [-8, -6], worried: [18, -16], determined: [-18, 16], sad: [20, -18], wonder: [-6, -8], sleep: [0, 0], pray: [8, -6], joy: [-4, -4], think: [10, -2], sleepy: [-6, 6] }[mood] || [0, 0];
  const bl = mood === 'excited' || mood === 'wonder' ? -4 : 0;
  s += brow(hx - 6, hy - 19 + bl, 13, bA[0], 3.5) + brow(hx + 17, hy - 20 + bl, 15, -bA[1] * -1, 3.5);
  // blush
  s += `<ellipse cx="${hx + 25}" cy="${hy + 12}" rx="7" ry="4" fill="#f07c7c" opacity="${f2(.45 + (o.blush || 0) * .5)}"/>`;
  // beak
  if (sing) s += pipSingBeak(hx, hy, clamp(talk), t, o.notes);
  else {
  const open = clamp(talk) * 24 + (o.gasp ? 18 : 0);
  s += `<g transform="translate(${hx + 30} ${hy + 5})">`;
  s += `<path d="M-2 1 L18 2 L-2 8Z" fill="#8a2f22"/>`;
  s += `<g transform="rotate(${f2(open)} -2 2)"><path d="M-3 2 Q10 2 18 3 Q10 9 -3 9 Z" fill="#e48b25" stroke="${OUT}" stroke-width="2.5"/></g>`;
  s += `<path d="M-4 -8 Q12 -6 22 1 Q10 4 -4 3 Z" fill="#f2a83a" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `</g>`;
  }
  if (mood === 'sleep') s += `<path d="M${hx + 30} ${hy + 4} q3 -2 6 0" stroke="${OUT}" stroke-width="2" fill="none"/>`;
  s += `</g>`; // head tilt
  // scarf band
  if (o.scarfAskew) s += `<g transform="rotate(-15 14 -76) translate(-3 -2)">`;
  s += `<path d="M-18 -82 Q12 -70 44 -82 L46 -68 Q12 -56 -18 -68 Z" fill="url(#gScarf)" stroke="${OUT}" stroke-width="3"/>`;
  s += [-8, 2, 12, 22, 32].map(x => `<path d="M${x} ${-76 + Math.abs(x - 12) * .1} v9" stroke="#a5281f" stroke-width="2.5"/>`).join('');
  if (o.scarfAskew) s += `<path d="M40 -76 q10 -2 14 6 q-8 4 -14 -2Z" fill="url(#gScarf)" stroke="${OUT}" stroke-width="2.5"/></g>`;
  // near wing
  let nearA = fly ? -35 + flap * 50 : (o.wingA !== undefined ? o.wingA : sing ? -24 + Math.sin(t * 2.4) * 5 : Math.sin(t * 2.2) * 2);
  if (pose === 'raise') {
  } else if (present) {
    const dx = item[0] - 6 - (-2), dy = item[1] + 14 - (-68), k = Math.hypot(dx, dy) / 64;
    s += `<g transform="translate(-2 -68) rotate(${f2(Math.atan2(dy, dx) * 180 / Math.PI + 163)}) scale(${f2(k)} ${f2(-k)})">${pipWing(o, true)}</g>`;
    if (o.item) s += `<g transform="translate(${f1(item[0])} ${f1(item[1])})">${o.item}</g>`;
  } else if (pose === 'hold' || pose === 'offer') {
    const lift = o.lift === undefined ? 1 : o.lift;
    s += heldWing(pose === 'offer' ? 4 : lerp(150, 8, lift), 74);
  } else if (pose === 'think') {
    s += `<g transform="translate(-2 -68) rotate(${f2(-26 - 170)}) scale(.78)">${pipWing(o, true)}</g>`;
  } else {
    s += `<g transform="translate(-2 -70) rotate(${f2(nearA)})">${pipWing(o, true)}</g>`;
  }
  s += `</g>`; // bob
  if (o.tagOnBeak) s += godTag(hx + 60, hy + 18 + bob, .34, 18 + Math.sin(t * 4) * 5, { op: o.tagOnBeak, string: false });
  if (mood === 'sleep') {
    const z = (t * .7) % 1;
    s += `<text x="${f1(40 + z * 40)}" y="${f1(-150 - z * 50)}" font-family="Fraunces" font-weight="900" font-size="${f1(18 + z * 14)}" fill="#fff" stroke="${OUT}" stroke-width="3" paint-order="stroke" opacity="${f2(1 - z)}">z</text>`;
  }
  return place(o, s);
};
// Ep2: Sammy slowly slumps flat like a sad balloon (o.deflate 0..1)
function pipDeflate(o) {
  const t = o.t || 0, d = clamp(o.deflate === undefined ? 1 : o.deflate), e = Ease.io(d);
  const wob = Math.sin(t * 9) * d * (1 - d) * .16;
  const sx = lerp(1, 1.34, e) - wob, sy = lerp(1, .44, e) + wob;
  const inner = CH.sammy({ ...o, x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, pose: 'stand', mood: o.mood || (d > .12 ? 'sad' : 'happy'),
    lid: o.lid !== undefined ? o.lid : .5 * e, wingA: 26 * e, tilt: (o.tilt || 0) + 10 * e, headDy: (o.headDy || 0) + 10 * e, scarfLen: lerp(46, 34, e), wind: .02, _noLegs: e > .55 });
  let s = `<g transform="translate(0 ${f2(e > .55 ? 7 * e : 0)}) scale(${f2(sx)} ${f2(sy)})">${inner}</g>`;
  if (e > .55) s = `<path d="M-14 ${f1(-2 + 7 * e)} q-6 6 -14 6 M14 ${f1(-2 + 7 * e)} q6 6 14 6" stroke="#c7823a" stroke-width="3.5" fill="none"/>` + s;
  if (d > .05 && d < .9) { const k = (t * 1.6) % 1; s += `<path d="M${f1(-60 - k * 30)} ${f1(-60 * sy - k * 6)} q-10 -6 -16 2 q8 4 14 -2" stroke="#fff" stroke-width="3" fill="none" opacity="${f2((1 - k) * .8)}"/>`; }
  return s;
}
// Ep2: an open round "O" beak for singing (still opens wider with talk) + optional floating notes
function pipSingBeak(hx, hy, talk, t, notes) {
  const op = .55 + talk * .45;
  let s = `<g transform="translate(${hx + 30} ${hy + 5})">`;
  s += `<ellipse cx="6" cy="${f1(2 + op * 2)}" rx="${f1(6 + op * 3)}" ry="${f1(5 + op * 6)}" fill="#8a2f22" stroke="${OUT}" stroke-width="2.2"/><ellipse cx="6" cy="${f1(5 + op * 5)}" rx="${f1(3.5 + op * 1.5)}" ry="${f1(2 + op * 1.6)}" fill="#e46a6a"/>`;
  s += `<g transform="rotate(${f2(12 + op * 20)} -2 3)"><path d="M-3 2 Q10 2 18 3 Q10 9 -3 9 Z" fill="#e48b25" stroke="${OUT}" stroke-width="2.5"/></g>`;
  s += `<g transform="rotate(${f2(-8 - op * 10)} -3 0)"><path d="M-4 -8 Q12 -6 22 1 Q10 4 -4 3 Z" fill="#f2a83a" stroke="${OUT}" stroke-width="2.5"/></g>`;
  s += `</g>`;
  if (notes) for (let i = 0; i < 3; i++) {
    const k = (t * .5 + i / 3) % 1, x = hx + 60 + k * 70 + Math.sin(k * 7 + i) * 10, y = hy - 10 - k * 80;
    s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(Math.sin(t * 3 + i) * 12)})" opacity="${f2(Math.sin(k * Math.PI) * clamp(notes === true ? 1 : notes))}"><ellipse cx="0" cy="0" rx="6" ry="4.5" transform="rotate(-20)" fill="#3b2719"/><path d="M5 -1 V-24 Q12 -20 14 -12" stroke="#3b2719" stroke-width="3" fill="none"/></g>`;
  }
  return s;
}
function pipBall(o) {
  const t = o.t || 0, p = o.puff === undefined ? 1 : o.puff;
  const r = lerp(52, 66, p);
  let s = `<g transform="translate(0 ${f1(-r)})">`;
  // fluff
  let fl = '';
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; const rr = r + 4 + Math.sin(i * 3.1) * 3; fl += `${i ? 'L' : 'M'}${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)} `; }
  s += `<path d="${fl}Z" fill="#c38758" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<circle r="${f1(r - 2)}" fill="url(#gPip)"/>`;
  s += `<ellipse cx="6" cy="18" rx="${f1(r * .62)}" ry="${f1(r * .5)}" fill="#f3e2c2"/>`;
  s += `<path d="M-${f1(r * .7)} -${f1(r * .45)} Q0 -${f1(r * 1.15)} ${f1(r * .7)} -${f1(r * .45)} Q0 -${f1(r * .75)} -${f1(r * .7)} -${f1(r * .45)}Z" fill="#7a4527" stroke="${OUT}" stroke-width="3"/>`;
  s += eye(-14, -8, 9, 9, { closed: 'happy' }) + eye(18, -8, 10, 10, { closed: 'happy' });
  s += `<ellipse cx="-30" cy="8" rx="13" ry="8" fill="#f06a7a" opacity=".85"/><ellipse cx="34" cy="8" rx="13" ry="8" fill="#f06a7a" opacity=".85"/>`;
  s += `<path d="M0 0 L16 5 L0 10Z" fill="#f2a83a" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `<path d="M-${f1(r * .8)} ${f1(r * .3)} Q0 ${f1(r * .55)} ${f1(r * .8)} ${f1(r * .3)} L${f1(r * .76)} ${f1(r * .5)} Q0 ${f1(r * .75)} -${f1(r * .76)} ${f1(r * .5)}Z" fill="url(#gScarf)" stroke="${OUT}" stroke-width="3"/>`;
  s += `</g>`;
  s += `<path d="M-10 -2 L-12 2 M10 -2 L12 2" stroke="#c7823a" stroke-width="4"/>`;
  return s;
}

// ───────── GRANDPA MOSS (tortoise) ─────────
function mustard(x, y, t, s = 1) {
  const sway = Math.sin(t * 1.25) * 5 + Math.sin(t * 2.9) * 1.5;
  let g = `<g transform="translate(${x} ${y}) scale(${s}) rotate(${f2(sway)})">`;
  g += `<path d="M0 0 C-3 -40 4 -70 0 -110" stroke="#5e8a2e" stroke-width="5" fill="none"/>`;
  g += `<path d="M0 -48 C14 -58 22 -72 26 -86 M0 -66 C-12 -74 -20 -86 -22 -98" stroke="#5e8a2e" stroke-width="3.5" fill="none"/>`;
  g += `<path d="M0 -30 C-18 -30 -26 -40 -24 -46 C-14 -46 -4 -40 0 -30Z" fill="#79a843" stroke="#4d7225" stroke-width="2"/>`;
  g += `<path d="M0 -40 C16 -42 26 -52 24 -58 C12 -58 4 -52 0 -40Z" fill="#79a843" stroke="#4d7225" stroke-width="2"/>`;
  const cl = (cx, cy) => { let c = ''; for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 5 + (i % 2) * 3; c += `<g transform="translate(${f1(cx + Math.cos(a) * r)} ${f1(cy + Math.sin(a) * r * .8)})"><path d="M0 -3.5 L1.4 0 L0 3.5 L-1.4 0Z M-3.5 0 L0 1.4 L3.5 0 L0 -1.4Z" fill="#f5c919" stroke="#b58a10" stroke-width=".8"/></g>`; } return c; };
  g += cl(0, -112) + cl(26, -88) + cl(-22, -100);
  g += `</g>`;
  return g;
}
function flower(x, y, r, col, center = '#f3c33b') {
  let p = ''; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p += `<circle cx="${f1(x + Math.cos(a) * r)}" cy="${f1(y + Math.sin(a) * r)}" r="${f1(r * .75)}" fill="${col}"/>`; }
  return p + `<circle cx="${x}" cy="${y}" r="${f1(r * .6)}" fill="${center}"/>`;
}
CH.grandpa = function (o) {
  const t = o.t || 0, pose = o.pose || 'idle', talk = o.talk || 0;
  const breathe = Math.sin(t * 1.4) * 2;
  const walk = pose === 'walk' ? (o.walkPhase !== undefined ? o.walkPhase : t * 1.6) : null;
  let s = '';
  s += shadow(20, 2, 250, 26, .55);
  // legs
  const legLift = (ph) => walk === null ? 0 : Math.max(0, Math.sin(ph)) * 16;
  const legFwd = (ph) => walk === null ? 0 : Math.cos(ph) * 14;
  const leg = (x, lift, fwd, far) => `<g transform="translate(${f1(x + fwd)} ${f1(-lift)})"><path d="M-34 0 Q-40 -46 -26 -86 L26 -86 Q36 -44 30 0 Z" fill="${far ? '#7f7c5c' : 'url(#gSkin)'}" stroke="${OUT}" stroke-width="3.5"/><path d="M-26 -2 q6 -9 12 0 M-8 -2 q6 -9 12 0 M10 -2 q6 -9 12 0" fill="#e8dcc0" stroke="${OUT}" stroke-width="2"/><path d="M-22 -40 q12 5 30 0 M-20 -58 q14 4 28 0" stroke="#6d6a4c" stroke-width="2" fill="none"/></g>`;
  const w = walk || 0;
  s += leg(-110, legLift(w + Math.PI), legFwd(w + Math.PI), true) + leg(150, legLift(w), legFwd(w), true);
  // tail nub
  s += `<path d="M-222 -70 q-26 6 -30 18 q18 2 32 -6z" fill="url(#gSkin)" stroke="${OUT}" stroke-width="3"/>`;
  // shell
  const sy = breathe * .6;
  s += `<g transform="translate(0 ${f2(sy)})">`;
  s += `<path d="M-226 -62 Q0 -34 230 -62 L224 -92 Q0 -70 -220 -92 Z" fill="#6c522d" stroke="${OUT}" stroke-width="3.5"/>`;
  for (let i = -5; i <= 5; i++) s += `<path d="M${i * 40} ${-50 + Math.abs(i) * 2.2} L${i * 40 + 2} ${-80 + Math.abs(i) * 1.8}" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `<path d="M-218 -84 C-220 -238 -112 -306 8 -306 C132 -306 226 -228 222 -84 Q0 -64 -218 -84Z" fill="url(#gShell)" stroke="${OUT}" stroke-width="4"/>`;
  // scutes
  const sc = [
    'M-60 -296 L50 -298 L80 -236 L28 -196 L-34 -196 L-88 -236Z',
    'M-88 -236 L-34 -196 L-46 -128 L-120 -112 L-176 -150 L-160 -222Z',
    'M80 -236 L28 -196 L42 -128 L118 -112 L178 -150 L160 -222Z',
    'M-34 -196 L28 -196 L42 -128 L0 -100 L-46 -128Z',
    'M-176 -150 L-120 -112 L-128 -86 L-212 -90Z',
    'M178 -150 L118 -112 L128 -84 L214 -88Z',
    'M-46 -128 L0 -100 L42 -128 L118 -112 L128 -84 L-128 -86 L-120 -112Z',
  ];
  sc.forEach((d, i) => { s += `<path d="${d}" fill="${i % 2 ? '#9c7746' : '#a98450'}" stroke="#5a4223" stroke-width="3" opacity=".9"/>`; });
  sc.slice(0, 4).forEach(d => { s += `<path d="${d}" fill="none" stroke="#c9a46a" stroke-width="2" opacity=".5" transform="translate(0 0) scale(.92) translate(0 -10)"/>`; });
  // moss garden
  s += `<path d="M-140 -262 C-150 -280 -120 -290 -104 -284 C-96 -304 -60 -312 -40 -300 C-24 -318 18 -318 34 -302 C54 -316 92 -308 102 -290 C126 -298 152 -280 140 -262 C126 -250 104 -258 90 -252 C60 -262 28 -254 4 -262 C-24 -254 -56 -262 -80 -254 C-104 -262 -126 -250 -140 -262Z" fill="url(#gMoss)" stroke="#3f5f20" stroke-width="3"/>`;
  for (let i = 0; i < 14; i++) { const x = -130 + i * 20, y = -268 - Math.sin(i * 1.7) * 12 - 18 * Math.sin(Math.PI * i / 13); s += `<path d="M${x} ${f1(y)} q3 -10 6 0" stroke="#4d7a26" stroke-width="2.5" fill="none"/>`; }
  s += flower(-96, -292, 5, '#f4f0ff') + flower(-50, -308, 4.5, '#8fb7ff') + flower(70, -302, 5, '#ffffff') + flower(110, -286, 4, '#f6a6c8') + flower(-118, -276, 3.5, '#ffd36a', '#e08a1a');
  s += mustard(14, -304, t, .9);
  // rim highlight
  s += `<path d="M-180 -170 C-150 -250 -80 -288 -10 -294" stroke="#e8c98a" stroke-width="5" fill="none" opacity=".35"/>`;
  // suspenders peeking at the front rim
  s += `<path d="M178 -92 L196 -60 M202 -96 L214 -66" stroke="#8c3b3b" stroke-width="9"/><circle cx="196" cy="-62" r="4" fill="#d9b048" stroke="${OUT}" stroke-width="1.5"/><circle cx="214" cy="-68" r="4" fill="#d9b048" stroke="${OUT}" stroke-width="1.5"/>`;
  s += `</g>`;
  // near legs (front)
  if (pose === 'reach' || pose === 'touch' || pose === 'hold') {
    const r = o.reach === undefined ? 1 : o.reach;
    const ang = pose === 'touch' ? lerp(0, -112, r) : lerp(0, -88, r);
    s += `<g transform="translate(176 -62) rotate(${f2(ang)})"><path d="M-30 -10 Q-34 40 -24 70 L28 70 Q34 40 30 -10Z" fill="url(#gSkin)" stroke="${OUT}" stroke-width="3.5"/><path d="M-22 68 q6 -9 12 0 M-6 68 q6 -9 12 0 M10 68 q6 -9 12 0" fill="#e8dcc0" stroke="${OUT}" stroke-width="2"/>`;
    if (o.holding) s += `<g transform="translate(0 78) rotate(${f2(-ang)}) translate(0 -26)">${o.holding}</g>`;
    s += `</g>`;
    s += leg(-70, legLift(w), legFwd(w), false);
  } else {
    s += leg(-70, legLift(w), legFwd(w), false) + leg(190, legLift(w + Math.PI), legFwd(w + Math.PI), false);
  }
  // neck + head
  const bow = o.bow || 0;  // 0..1 head bowed
  const nod = talk * 3 * Math.sin(t * 7);
  const hx = 312 + (o.headDx || 0), hy = -196 + bow * 60 + breathe + nod + (o.headDy || 0);
  s += `<path d="M180 -150 C220 -170 ${hx - 60} ${hy - 30} ${hx - 26} ${hy - 26} L${hx - 10} ${hy + 26} C${hx - 50} ${hy + 30} 230 -86 186 -92 Z" fill="url(#gSkin)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M212 -138 q10 14 6 30 M232 -148 q12 16 6 34 M252 ${f1(hy + 6)} q10 12 4 26" stroke="#6d6a4c" stroke-width="2.5" fill="none"/>`;
  s += `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f2(bow * 18 + (o.headRot || 0))}) scale(1.28)">`;
  s += `<circle data-head="1" cx="10" cy="-6" r="1" fill="none"/>`;  // invisible marker: lets the Shorts reframer find his head
  s += `<path d="M-50 -10 C-50 -44 -14 -56 16 -52 C50 -48 70 -24 66 4 C62 30 34 42 0 40 C-34 38 -52 22 -50 -10Z" fill="url(#gSkin)" stroke="${OUT}" stroke-width="3.5"/>`;
  // mouth
  const mo = clamp(talk);
  if (mo > .08) s += `<path d="M14 18 Q38 16 60 8 Q52 ${f1(22 + mo * 16)} 34 ${f1(26 + mo * 14)} Q20 ${f1(26 + mo * 10)} 14 18Z" fill="#6b2a22" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `<path d="M10 18 Q36 ${f1(o.smile === false ? 16 : 22)} 62 8" fill="none" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M58 -6 q4 2 6 0" stroke="${OUT}" stroke-width="2.5" fill="none"/>`;
  s += `<path d="M-30 20 q8 6 16 4 M-36 6 q10 6 20 2" stroke="#6d6a4c" stroke-width="2" fill="none"/>`;
  // eyes + spectacles
  const lid = o.lid !== undefined ? o.lid : .22;
  const eo = { look: o.look || [0, 0], blink: o.blink || 0, lid, skin: '#a6a17c', iris: '#5a4a2a' };
  if (o.closed) eo.closed = true;
  if (o.happy) eo.closed = 'happy';
  s += eye(-2, -14, 11, 12, { ...eo, pr: 7 }) + eye(34, -12, 13, 14, { ...eo, pr: 8 });
  if (o.tear) s += `<path d="M44 2 q4 8 0 12 q-4 -4 0 -12z" fill="#bfe6ff" stroke="#6aa6cf" stroke-width="1.5" opacity="${f2(o.tear)}"/>`;
  s += `<circle cx="-2" cy="-14" r="19" fill="#fff" fill-opacity=".12" stroke="#c99a3b" stroke-width="4"/><circle cx="34" cy="-12" r="21" fill="#fff" fill-opacity=".12" stroke="#c99a3b" stroke-width="4"/>`;
  s += `<path d="M17 -14 Q16 -20 13 -14" stroke="#c99a3b" stroke-width="3.5" fill="none"/><path d="M-21 -16 L-46 -20" stroke="#c99a3b" stroke-width="3"/>`;
  s += `<path d="M26 -26 l8 -4 M-10 -28 l6 -3" stroke="#fff" stroke-width="3" opacity=".7"/>`;
  // eyebrows (white, bushy)
  const bl = o.browLift || 0;
  s += `<path d="M-18 ${-36 - bl} q8 -8 16 -4 q6 -6 12 0" stroke="#f4f1e8" stroke-width="6" fill="none"/><path d="M20 ${-36 - bl} q8 -9 18 -4 q8 -5 14 2" stroke="#f4f1e8" stroke-width="6" fill="none"/>`;
  // visor
  s += `<path d="M-46 -24 C-30 -48 30 -52 62 -30" stroke="#2f6b3e" stroke-width="7" fill="none"/>`;
  s += `<path d="M-8 -44 C20 -74 66 -66 84 -36 C64 -44 40 -46 -4 -40Z" fill="#3fa266" fill-opacity=".82" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M10 -50 C30 -62 52 -60 66 -48" stroke="#bff0cf" stroke-width="3" fill="none" opacity=".6"/>`;
  s += `</g>`;
  if (o.pant) s += `<path d="M${hx + 74} ${hy - 4} q10 -4 18 2 M${hx + 76} ${hy + 8} q10 0 16 6" stroke="#fff" stroke-width="3" fill="none" opacity="${f2(o.pant)}"/>`;
  return place(o, s);
};

// ───────── HAZEL NUTLEY (red squirrel) ─────────
CH.hazel = function (o) {
  const t = o.t || 0, pose = o.pose || 'clip', mood = o.mood || 'happy', talk = o.talk || 0;
  const breathe = Math.sin(t * 2.4) * 1.5;
  const tailW = Math.sin(t * 1.6) * 4 + (o.tailFlick || 0);
  let s = shadow(0, 2, 60, 9, .5);
  // tail
  s += `<g transform="translate(-26 -36) rotate(${f2(tailW)})">`;
  s += `<path d="M6 6 C-58 10 -96 -74 -70 -140 C-54 -182 -10 -196 10 -172 C24 -156 14 -136 -4 -140 C-26 -146 -40 -120 -34 -92 C-26 -56 -2 -30 6 6Z" fill="url(#gTail)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M-8 -4 C-50 -20 -70 -80 -56 -126 M-20 -40 q-10 -6 -14 -16 M-46 -90 q-10 -4 -12 -14" stroke="#f0b07a" stroke-width="4" fill="none" opacity=".75"/>`;
  s += `</g>`;
  // feet
  s += `<ellipse cx="-16" cy="-5" rx="17" ry="7" fill="#a44a1c" stroke="${OUT}" stroke-width="3"/><ellipse cx="20" cy="-5" rx="17" ry="7" fill="#a44a1c" stroke="${OUT}" stroke-width="3"/>`;
  s += `<g transform="translate(0 ${f2(breathe)})">`;
  // body
  s += `<path d="M-38 -38 C-46 -98 -22 -128 4 -128 C30 -128 46 -98 38 -38 C32 -10 -32 -10 -38 -38Z" fill="url(#gHazel)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<ellipse cx="6" cy="-60" rx="23" ry="36" fill="#f6e0bd"/>`;
  // head
  const hy = -160 + (o.headDy || 0);
  s += `<g transform="rotate(${f2(o.tilt || 0)} 4 -124)">`;
  // ears with tufts
  s += `<path d="M-30 ${hy - 22} L-24 ${hy - 66} L-4 ${hy - 34}Z" fill="#c2581f" stroke="${OUT}" stroke-width="3"/><path d="M-24 ${hy - 66} l-6 -12 M-24 ${hy - 66} l2 -14 M-24 ${hy - 66} l8 -10" stroke="#a44a1c" stroke-width="3"/>`;
  s += `<path d="M14 ${hy - 36} L34 ${hy - 70} L44 ${hy - 26}Z" fill="#c2581f" stroke="${OUT}" stroke-width="3"/><path d="M34 ${hy - 70} l-4 -14 M34 ${hy - 70} l6 -12 M34 ${hy - 70} l12 -6" stroke="#a44a1c" stroke-width="3"/>`;
  s += `<path d="M22 ${hy - 38} L32 ${hy - 58} L38 ${hy - 32}Z" fill="#f3c9a8"/>`;
  s += `<ellipse cx="8" cy="${hy}" rx="44" ry="40" fill="url(#gHazel)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<ellipse cx="28" cy="${hy + 14}" rx="22" ry="16" fill="#f6e0bd"/>`;
  // bow (teal)
  s += `<g transform="translate(30 ${hy - 34}) rotate(14)"><path d="M0 0 C-18 -14 -24 6 -6 6Z M0 0 C18 -14 24 6 6 6Z" fill="#2a86b8" stroke="${OUT}" stroke-width="2.5"/><circle r="5" fill="#2f9bd3" stroke="${OUT}" stroke-width="2"/></g>`;
  // eyes
  const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: '#c2581f' };
  if (mood === 'pray') eo.closed = true;
  if (mood === 'joy') eo.closed = 'happy';
  const wide = (mood === 'gasp' || mood === 'wonder') ? 1.15 : 1;
  s += eye(2, hy - 6, 9.5 * wide, 12 * wide, { ...eo, pr: 6 * wide }) + eye(28, hy - 6, 11 * wide, 13 * wide, { ...eo, pr: 7 * wide });
  s += `<path d="M36 ${hy - 20} l5 -5 M39 ${hy - 16} l6 -3" stroke="${OUT}" stroke-width="2"/>`;
  const bA = { happy: [0, 0], worried: [16, 16], gasp: [-10, -10], wonder: [-6, -6], determined: [-14, -14], pray: [6, 6], joy: [0, 0], smug: [6, -8] }[mood] || [0, 0];
  s += brow(2, hy - 24, 13, bA[0], 3.5) + brow(29, hy - 25, 15, -bA[1], 3.5);
  s += `<ellipse cx="40" cy="${hy + 8}" rx="6" ry="3.5" fill="#f07c7c" opacity=".5"/>`;
  // nose + mouth
  s += `<path d="M44 ${hy + 4} q6 -3 8 2 q-4 5 -8 -2z" fill="#5a2e1a"/>`;
  const mo = clamp(talk) + (mood === 'gasp' ? .8 : 0);
  if (mo > .08) {
    s += `<path d="M30 ${hy + 20} Q40 ${hy + 18} 48 ${hy + 16} Q46 ${f1(hy + 22 + mo * 12)} 38 ${f1(hy + 24 + mo * 12)} Q30 ${f1(hy + 24 + mo * 8)} 30 ${hy + 20}Z" fill="#7a2a22" stroke="${OUT}" stroke-width="2.5"/>`;
    s += `<rect x="36" y="${hy + 18}" width="8" height="${f1(5 + mo * 2)}" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.5"/>`;
  } else s += `<path d="M30 ${hy + 19} Q39 ${hy + 24} 48 ${hy + 15}" stroke="${OUT}" stroke-width="2.8" fill="none"/><rect x="37" y="${hy + 19}" width="7" height="5" rx="1.5" fill="#fff" stroke="${OUT}" stroke-width="1.3"/>`;
  if (o.goggles) s += `<path d="M-34 ${hy - 10} Q14 ${hy - 26} 52 ${hy - 10}" stroke="#4a6fa0" stroke-width="6" fill="none"/><rect x="-10" y="${hy - 24}" width="56" height="30" rx="14" fill="#cfefff" fill-opacity=".45" stroke="#3b5f8f" stroke-width="4"/><path d="M0 ${hy - 18} l12 -2" stroke="#fff" stroke-width="3"/>`;
  s += `</g>`;
  // arms + props
  const arm = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${f1((x1 + x2) / 2 - 6)} ${f1((y1 + y2) / 2 + 10)} ${f1(x2)} ${f1(y2)}" stroke="#b0521f" stroke-width="11" fill="none"/><path d="M${x1} ${y1} Q${f1((x1 + x2) / 2 - 6)} ${f1((y1 + y2) / 2 + 10)} ${f1(x2)} ${f1(y2)}" stroke="${OUT}" stroke-width="15" fill="none" opacity="0"/><circle cx="${f1(x2)}" cy="${f1(y2)}" r="7" fill="#c2581f" stroke="${OUT}" stroke-width="2.5"/>`;
  if (pose === 'clip' || pose === 'tap') {
    const tap = pose === 'tap' ? Math.abs(Math.sin(t * 9)) * 6 : 0;
    s += `<g transform="translate(26 -82) rotate(-12)"><rect x="-26" y="-34" width="52" height="66" rx="4" fill="#a8743f" stroke="${OUT}" stroke-width="3"/><rect x="-21" y="-24" width="42" height="52" fill="#fffaf0"/>`;
    s += [-12, -4, 4, 12, 20].map((y, i) => `<path d="M-16 ${y} h${i === 2 ? 22 : 30}" stroke="${i === 0 ? '#2a86b8' : '#9a8f80'}" stroke-width="2.5"/>`).join('');
    s += `<rect x="-10" y="-38" width="20" height="10" rx="3" fill="#c9ccd1" stroke="${OUT}" stroke-width="2.5"/></g>`;
    if (o.stopwatch) s += arm(-22, -104, 2, -64) + arm(30, -104, 58, -112) + hazelStopwatch(60, -128 - tap, t, o.watchA) + `<circle cx="58" cy="-112" r="7" fill="#c2581f" stroke="${OUT}" stroke-width="2.5"/>`;
    else {
    s += arm(-22, -104, 2, -64) + arm(30, -104, 48, -96);
    s += `<path d="M48 ${-96 - tap} l18 -30" stroke="#f2c23a" stroke-width="6"/><path d="M66 ${-126 - tap} l3 -6" stroke="#f3a6a6" stroke-width="6"/>`;
    }
  } else if (pose === 'book') {
    s += `<g transform="translate(22 -78) rotate(-6)"><rect x="-30" y="-36" width="60" height="70" rx="5" fill="#2f6b8f" stroke="${OUT}" stroke-width="3"/><rect x="-24" y="-30" width="48" height="58" fill="none" stroke="#e8c56a" stroke-width="2"/><circle cx="0" cy="-6" r="11" fill="#c8622e" stroke="${OUT}" stroke-width="2"/><path d="M-8 -16 l8 -10 l8 10" fill="#c9ccd1" stroke="${OUT}" stroke-width="2"/><path d="M-16 16 h32 M-12 22 h24" stroke="#e8c56a" stroke-width="2.5"/></g>`;
    s += arm(-22, -104, -6, -76) + arm(30, -104, 46, -76);
  } else if (pose === 'hug') {
    s += `<g transform="translate(12 -84) rotate(-24)"><rect x="-30" y="-36" width="60" height="70" rx="5" fill="#2f6b8f" stroke="${OUT}" stroke-width="3"/><rect x="-24" y="-30" width="48" height="58" fill="none" stroke="#e8c56a" stroke-width="2"/></g>`;
    s += arm(-22, -104, 30, -70) + arm(30, -104, 4, -100);
  } else if (pose === 'coins') {
    s += coin(4, -92, 12) + coin(20, -86, 12);
    s += arm(-22, -104, 2, -88) + arm(30, -104, 22, -94);
  } else if (pose === 'stickers') {
    s += `<g transform="translate(40 -120) rotate(6)"><rect x="-44" y="-50" width="88" height="100" rx="6" fill="#fffaf0" stroke="${OUT}" stroke-width="3"/>` + [[-20, -26], [20, -26], [-20, 4], [20, 4], [-20, 34], [20, 34]].map(([x, y]) => `<rect x="${x - 17}" y="${y - 11}" width="34" height="22" rx="4" fill="#fbe7b0" stroke="#9a7440" stroke-width="1.5"/><path d="M${x - 10} ${y - 3} h20 M${x - 8} ${y + 4} h16" stroke="#6b3f12" stroke-width="2"/>`).join('') + `</g>`;
    s += arm(-22, -104, -2, -110) + arm(30, -104, 82, -128);
  } else if (pose === 'gasp') {
    s += arm(-22, -104, -20, -140) + arm(30, -104, 44, -146);
  } else if (pose === 'pray') {
    s += arm(-22, -104, 18, -96) + arm(30, -104, 22, -98);
  } else if (pose === 'point') {
    s += arm(-22, -104, -10, -70) + arm(30, -104, 76, -126);
  } else {
    s += arm(-22, -104, -24, -64) + arm(30, -104, 40, -64);
  }
  if (o.stopwatch && pose !== 'clip' && pose !== 'tap') {
    const nh = { book: [46, -76], hug: [4, -100], coins: [22, -94], stickers: [82, -128], gasp: [44, -146], pray: [22, -98], point: [76, -126] }[pose] || [40, -64];
    s += hazelStopwatch(nh[0] + 2, nh[1] - 16, t, o.watchA) + `<circle cx="${nh[0]}" cy="${nh[1]}" r="7" fill="#c2581f" stroke="${OUT}" stroke-width="2.5"/>`;
  }
  s += `</g>`;
  return place(o, s);
};
// Hazel's stopwatch (centre x,y; sweep hand runs with t unless a = angle in degrees)
function hazelStopwatch(x, y, t, a) {
  const ang = a ?? (t * 360) % 360, r = ang * Math.PI / 180;
  let s = `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M-3 -17 h6 v-5 h-6Z" fill="#c9ccd1" stroke="${OUT}" stroke-width="2"/><rect x="-6" y="-26" width="12" height="5" rx="2" fill="#e0574a" stroke="${OUT}" stroke-width="2"/><path d="M10 -12 l5 -5" stroke="${OUT}" stroke-width="5"/><path d="M10 -12 l5 -5" stroke="#c9ccd1" stroke-width="2.5"/>`;
  s += `<circle r="15" fill="#d6dade" stroke="${OUT}" stroke-width="3"/><circle r="11" fill="#fffdf6" stroke="#9aa1aa" stroke-width="1.5"/>`;
  for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2; s += `<path d="M${f1(Math.sin(q) * 8.5)} ${f1(-Math.cos(q) * 8.5)} L${f1(Math.sin(q) * 10.5)} ${f1(-Math.cos(q) * 10.5)}" stroke="#5a5f66" stroke-width="${i % 3 ? 1 : 2}"/>`; }
  s += `<path d="M0 0 L${f1(Math.sin(r) * 9)} ${f1(-Math.cos(r) * 9)}" stroke="#d23a2a" stroke-width="2"/><circle r="2" fill="#d23a2a"/><path d="M-9 -7 Q-6 -11 -1 -12" stroke="#fff" stroke-width="2.4" fill="none" opacity=".9"/></g>`;
  return s;
}

// ───────── BENNY BEAN (runner bean) ─────────
CH.benny = function (o) {
  const t = o.t || 0, pose = o.pose || 'idle', mood = o.mood || 'happy', talk = o.talk || 0;
  if (pose === 'flop') return place(o, bennyFlop(o));
  const breathe = Math.sin(t * 2.2) * 2;
  const bounce = pose === 'excited' ? Math.abs(Math.sin(t * 8)) * 8 : 0;
  const sit = pose === 'count', armful = o.carry === 'scratchers';
  let s = o._noShadow ? '' : shadow(0, 2, 56, 9, .5);
  // legs + sneakers
  if (sit) s += bennySitLegs();
  else if (pose !== '_flop') {
  s += `<path d="M-12 -50 Q-14 -28 -18 -10 M14 -50 Q16 -28 20 -10" stroke="#3f7a2a" stroke-width="7" fill="none"/>`;
  s += `<path d="M-38 -2 Q-36 -16 -18 -14 Q-6 -12 -6 -2Z" fill="#f6f6f2" stroke="${OUT}" stroke-width="3"/><path d="M-34 -7 h22" stroke="#2f6db5" stroke-width="3"/>`;
  s += `<path d="M8 -2 Q8 -14 22 -14 Q38 -16 40 -2Z" fill="#f6f6f2" stroke="${OUT}" stroke-width="3"/><path d="M12 -7 h24" stroke="#2f6db5" stroke-width="3"/>`;
  }
  const bodyDy = -bounce + breathe * .5 + (sit ? 34 : 0);
  s += `<g transform="translate(0 ${f2(bodyDy)})">`;
  // arms behind? (far arm)
  const shoulderY = -138;
  const handPos = armful && (pose === 'idle' || pose === 'walk') ? [[-10, -92], [44, -116]] : {
    trophy: [[-46, -306], [58, -308]], count: [[38, -132], [58 + Math.cos(t * 9) * 5, -150 + Math.sin(t * 9) * 5]], _flop: [[-30, -150], [44, -150]],
    idle: [[-54, -78], [56, -80]], point: [[-50, -80], [92, -170]], shrug: [[-74, -150], [78, -152]],
    excited: [[-70, -210], [72, -214]], whistle: [[-50, -80], [64, -150]], drum: [[-50, -80], [58, -100 + Math.abs(Math.sin(t * 14)) * 6]],
    goalie: [[-80, -190], [84, -192]], pray: [[4, -118], [12, -118]], hold: [[-50, -80], [70, -120]], cap: [[-50, -80], [30, -250]], think: [[-50, -80], [36, -150]],
    reach: [[-50, -80], [96, -136]], wave: [[-50, -80], [80, -200 + Math.sin(t * 10) * 14]],
  }[pose] || [[-54, -78], [56, -80]];
  const armP = (sx, sy, [hx, hy], bend) => `<path d="M${sx} ${sy} Q${f1((sx + hx) / 2 + bend)} ${f1((sy + hy) / 2 + 18)} ${f1(hx)} ${f1(hy)}" stroke="${OUT}" stroke-width="10" fill="none"/><path d="M${sx} ${sy} Q${f1((sx + hx) / 2 + bend)} ${f1((sy + hy) / 2 + 18)} ${f1(hx)} ${f1(hy)}" stroke="#4d8a30" stroke-width="5" fill="none"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="9" fill="#9ed36b" stroke="${OUT}" stroke-width="3"/>`;
  s += armP(-26, shoulderY, handPos[0], -10);
  // body
  s += `<path d="M-24 -50 Q-46 -46 -58 -28 Q-40 -34 -20 -38Z" fill="#6fae3c" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M-6 -252 C26 -254 42 -232 40 -204 C48 -186 46 -164 38 -150 C47 -132 45 -112 36 -100 C43 -82 38 -62 24 -48 C12 -36 -8 -34 -20 -42 C-32 -52 -38 -70 -34 -96 C-41 -110 -41 -130 -36 -150 C-43 -166 -43 -186 -38 -204 C-42 -230 -34 -250 -6 -252Z" fill="url(#gBean)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M30 -200 C36 -186 34 -170 30 -158 M30 -146 C36 -130 34 -116 28 -106 M28 -94 C32 -80 28 -66 20 -56" stroke="#d6f7a8" stroke-width="5" fill="none" opacity=".6"/>`;
  s += `<path d="M-28 -200 C-34 -150 -32 -100 -24 -56" stroke="#4f8f2c" stroke-width="3" fill="none" opacity=".7"/>`;
  [[-2, -128, 22, 18], [0, -86, 20, 16]].forEach(([x, y, rx, ry]) => s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#c3ef8a" opacity=".35"/>`);
  // face
  const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: '#78b84a' };
  if (mood === 'pray') eo.closed = true;
  if (mood === 'joy') eo.closed = 'happy';
  if (mood === 'flop') eo.closed = true;
  if (sit) { eo.sparkle = true; eo.lid = .18; if (!o.look) eo.look = [.6, .55]; }
  s += eye(-6, -198, 10, 13, { ...eo, pr: 6.5 }) + eye(20, -196, 12, 14, { ...eo, pr: 7.5 });
  const bA = { happy: [0, 0], cocky: [-6, 12], worried: [16, 16], surprised: [-10, -10], determined: [-14, -14], pray: [6, 6], joy: [0, 0], skeptic: [0, 14], flop: [16, 16] }[mood] || [0, 0];
  s += brow(-6, -220, 14, bA[0], 4.5) + brow(21, -220, 16, -bA[1], 4.5);
  const mo = clamp(talk);
  if (mo > .08 || mood === 'joy') {
    const m = Math.max(mo, mood === 'joy' ? .5 : 0);
    s += `<path d="M-8 -168 Q12 -164 34 -172 Q30 ${f1(-160 + m * 20)} 12 ${f1(-156 + m * 20)} Q-4 ${f1(-158 + m * 16)} -8 -168Z" fill="#5a1f1a" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M-4 -167 Q12 -164 30 -170 L28 -165 Q12 -160 -2 -163Z" fill="#fff"/>`;
    if (m > .4) s += `<ellipse cx="12" cy="${f1(-158 + m * 14)}" rx="9" ry="4" fill="#e0606a"/>`;
  } else {
    s += `<path d="M-8 -170 Q12 ${mood === 'worried' || mood === 'flop' ? -170 : -158} 34 -172" stroke="${OUT}" stroke-width="3.5" fill="none"/><path d="M30 -174 q5 2 6 6" stroke="${OUT}" stroke-width="2.5" fill="none"/>`;
  }
  // backward cap + goggles
  s += `<path d="M-40 -232 Q-38 -282 2 -284 Q40 -282 42 -234 Q2 -244 -40 -232Z" fill="#2f6db5" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M-38 -236 Q-70 -238 -84 -226 Q-62 -220 -36 -226Z" fill="#245a98" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M-20 -276 Q2 -284 26 -276" stroke="#5f95d6" stroke-width="4" fill="none" opacity=".8"/><circle cx="2" cy="-283" r="5" fill="#f2c23a" stroke="${OUT}" stroke-width="2"/>`;
  s += `<path d="M-42 -238 Q2 -250 44 -236" stroke="#5a4a3a" stroke-width="6" fill="none"/>`;
  s += `<circle cx="6" cy="-246" r="12" fill="#a8dcef" stroke="#b8862c" stroke-width="5"/><circle cx="32" cy="-242" r="12" fill="#a8dcef" stroke="#b8862c" stroke-width="5"/><path d="M1 -251 l6 -3 M27 -247 l6 -3" stroke="#fff" stroke-width="3"/>`;
  s += `<circle cx="6" cy="-246" r="17" fill="none" stroke="${OUT}" stroke-width="2"/><circle cx="32" cy="-242" r="17" fill="none" stroke="${OUT}" stroke-width="2"/>`;
  if (o.bowtie === 'maple') s += mapleBowtie(8, -147);
  if (pose === 'trophy' && o.holding) s += `<g transform="translate(6 -322)">${o.holding}</g><circle cx="-46" cy="-306" r="9" fill="#9ed36b" stroke="${OUT}" stroke-width="3"/>`;
  if (sit) s += coin(38, -150, 15, { glow: .7 }) + `<circle cx="38" cy="-132" r="9" fill="#9ed36b" stroke="${OUT}" stroke-width="3"/>` + `<path transform="translate(28 -160) scale(${f2(.5 + .5 * Math.abs(Math.sin(t * 3)))})" d="M0 -12 L2 -2 L12 0 L2 2 L0 12 L-2 2 L-12 0 L-2 -2Z" fill="#fff8c0"/>`;
  if (armful) s += bennyScratchers();
  // near arm
  s += armP(30, shoulderY, handPos[1], 10);
  if (sit) { const [cx, cy] = handPos[1]; s += `<path d="M${f1(cx - 8)} ${f1(cy - 6)} Q${f1(cx + 6)} ${f1(cy - 12)} ${f1(cx + 12)} ${f1(cy)} Q${f1(cx + 16)} ${f1(cy + 16)} ${f1(cx + 8)} ${f1(cy + 26)} Q${f1(cx)} ${f1(cy + 18)} ${f1(cx - 4)} ${f1(cy + 22)} Q${f1(cx - 10)} ${f1(cy + 8)} ${f1(cx - 8)} ${f1(cy - 6)}Z" fill="#e9f4ff" stroke="${OUT}" stroke-width="2.6"/><path d="M${f1(cx + 2)} ${f1(cy + 6)} q6 6 4 16" stroke="#a9c8e8" stroke-width="2" fill="none"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="9" fill="#9ed36b" stroke="${OUT}" stroke-width="3"/>`; }
  if (armful) s += `<circle cx="${f1(handPos[1][0])}" cy="${f1(handPos[1][1])}" r="9" fill="#9ed36b" stroke="${OUT}" stroke-width="3"/>`;
  if (pose === 'whistle' && o.prop !== false) s += `<g transform="translate(${handPos[1][0]} ${handPos[1][1]}) rotate(-30)"><rect x="-6" y="-26" width="12" height="40" rx="5" fill="#c8955a" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-12" r="2.5" fill="${OUT}"/><circle cx="0" cy="-2" r="2.5" fill="${OUT}"/></g>`;
  if (o.bulbs) {
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * .55, k = clamp((o.bulbs - i * .18) * 3); if (k <= 0) continue; const bx = 4 + Math.cos(a) * 120, by = -200 + Math.sin(a) * 110; s += `<g transform="translate(${f1(bx)} ${f1(by)}) scale(${f2(Ease.back(k) * .9)})"><circle r="30" fill="url(#gGlow)"/><path d="M-10 6 C-22 -4 -16 -24 0 -24 C16 -24 22 -4 10 6 L8 14 H-8Z" fill="#fff6b0" stroke="${OUT}" stroke-width="3"/><rect x="-8" y="14" width="16" height="8" rx="2" fill="#b0b4ba" stroke="${OUT}" stroke-width="2.5"/></g>`; }
  }
  s += `</g>`;
  if (sit) s += bennySitLegsFront();
  if (sit && o.row) for (let i = 0; i < o.row; i++) s += coin(118 + i * 24, -10, 9, { glow: .25 });
  if (o.flour) s = bennyFlour(s, o, bodyDy, shadow(0, 2, 56, 9, .5));
  return place(o, s);
};
// ───────── Benny Ep2 extras (all opt-in) ─────────
function bennySitLegs() {
  let s = `<path d="M0 -16 Q40 -22 74 -18" stroke="#2f6420" stroke-width="7" fill="none"/>`;
  s += `<g transform="translate(78 -30) rotate(-84)"><path d="M-16 0 Q-14 -13 2 -13 Q18 -14 20 0Z" fill="#e6e6e0" stroke="${OUT}" stroke-width="3"/><path d="M-12 -5 h26" stroke="#2f6db5" stroke-width="3"/></g>`;
  return s;
}
function bennySitLegsFront() {
  let s = `<path d="M10 -8 Q46 -10 86 -8" stroke="${OUT}" stroke-width="10" fill="none"/><path d="M10 -8 Q46 -10 86 -8" stroke="#3f7a2a" stroke-width="5" fill="none"/>`;
  s += `<g transform="translate(92 -18) rotate(-86)"><path d="M-16 0 Q-14 -13 2 -13 Q18 -14 20 0Z" fill="#f6f6f2" stroke="${OUT}" stroke-width="3"/><path d="M-12 -5 h26" stroke="#2f6db5" stroke-width="3"/><path d="M-18 1 H22" stroke="${OUT}" stroke-width="4"/></g>`;
  return s;
}
function mapleLeaf(x, y, rot, sc, col) {
  return `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(sc)})" d="M0 0 L-1 -6 L-9 -4 L-7 -8 L-13 -13 L-9 -14 L-11 -20 L-5 -17 L-4 -21 L0 -27 L4 -21 L5 -17 L11 -20 L9 -14 L13 -13 L7 -8 L9 -4 L1 -6 Z" fill="${col}" stroke="${OUT}" stroke-width="2.2"/>`;
}
function mapleBowtie(x, y) {
  let s = mapleLeaf(x - 2, y, -96, 1.05, '#e8582a') + mapleLeaf(x + 2, y, 96, 1.05, '#e8582a');
  s += `<path d="M${x - 24} ${y} H${x - 6} M${x + 6} ${y} H${x + 24}" stroke="#a8381a" stroke-width="1.6"/>`;
  s += `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="6.5" fill="#c8441f" stroke="${OUT}" stroke-width="2.2"/><path d="M${x - 2} ${y - 3} q2 -2 4 0" stroke="#ffb08a" stroke-width="1.6" fill="none"/>`;
  return s;
}
function bennyScratchers() {
  let s = '';
  if (typeof backScratcher !== 'function') return s; // prop lives in chars2.js
  [[-22, -78, 62], [-16, -86, 70], [-24, -94, 76], [-12, -72, 56], [-18, -100, 82], [-8, -90, 66]].forEach(([x, y, a]) => { s += backScratcher(x, y, .86, a); });
  s += `<circle cx="-10" cy="-92" r="9" fill="#9ed36b" stroke="${OUT}" stroke-width="3"/>`;
  return s;
}
function bennyFlourSack(x, y) {
  let s = `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M-48 0 Q-56 -30 -44 -52 Q-30 -64 0 -62 Q30 -64 44 -52 Q56 -30 48 0 Q0 6 -48 0Z" fill="#efe3c8" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M-30 -60 Q-38 -72 -24 -76 Q-18 -66 -12 -62" fill="#e6d6b4" stroke="${OUT}" stroke-width="2.4"/><path d="M-40 -20 l8 2 M30 -30 l8 -2 M-10 -8 l6 3" stroke="#c9b48a" stroke-width="1.6"/>`;
  s += `<text x="0" y="-20" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="13" fill="#8a6a3a">ACORN</text><text x="0" y="-7" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="11" fill="#8a6a3a">FLOUR</text></g>`;
  return s;
}
function bennyFlourPuff(x, y, k, t) {
  if (k <= 0) return '';
  let s = `<g opacity="${f2(k)}">`;
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + t * .4, r = 16 + hash(i * 3.3) * 14; s += `<circle cx="${f1(x + Math.cos(a) * r * 1.5)}" cy="${f1(y + Math.sin(a) * r * .7)}" r="${f1(12 + hash(i * 1.7) * 10)}" fill="#fffaf0" opacity=".75"/>`; }
  s += `</g>`;
  return s;
}
// flour dusting: speckles at low amounts, a ghost-white Benny at 1 (outlines stay readable), and falling flour
function bennyFlour(s, o, dy, sh) {
  const t = o.t || 0, k = clamp(o.flour === true ? 1 : o.flour);
  const pre = s.startsWith(sh) ? sh : '', inner = s.slice(pre.length);
  const g = clamp((k - .3) / .7);
  let out = pre;
  if (g > 0) {
    const id = uid('flr');
    out += `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .55 .15 0 0 .3 .55 .15 0 0 .3 .55 .15 0 0 0 0 0 1 0" result="l"/><feComponentTransfer in="l" result="w"><feFuncR type="table" tableValues=".34 .7 .94 .99 1"/><feFuncG type="table" tableValues=".32 .68 .93 .985 1"/><feFuncB type="table" tableValues=".3 .64 .89 .96 .98"/></feComponentTransfer><feComposite in="w" in2="SourceGraphic" operator="arithmetic" k1="0" k2="${f2(g)}" k3="${f2(1 - g)}" k4="0"/></filter>`;
    out += `<g filter="url(#${id})">${inner}</g>`;
  } else out += inner;
  // dusty patches
  const pa = clamp(k * 2.4) * (1 - g * .5);
  if (pa > .01 && o.pose !== '_flop') {
    out += `<g transform="translate(0 ${f2(dy)})" opacity="${f2(pa)}">`;
    out += `<path d="M-34 -268 Q-20 -290 4 -288 Q30 -286 38 -266 Q20 -276 4 -272 Q-14 -276 -34 -268Z" fill="#fffaf2" opacity=".9"/>`;
    [[-20, -232, 14, -10], [26, -220, 10, 20], [-28, -150, 13, -30], [30, -132, 11, 15], [-6, -104, 15, 5], [20, -74, 12, -20], [-24, -62, 10, 30]].forEach(([x, y, r, a], j) => {
      out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * .55)}" transform="rotate(${a} ${x} ${y})" fill="#fffaf2" opacity=".55"/>`;
      for (let i = 0; i < 6; i++) out += `<circle cx="${f1(x + (hash(j * 9 + i) - .5) * r * 2.4)}" cy="${f1(y + (hash(j * 7 + i * 3) - .5) * r * 1.4)}" r="${f1(1.2 + hash(j + i * 5) * 2.2)}" fill="#fffaf2" opacity=".9"/>`;
    });
    out += `</g>`;
  }
  // flour sifting down + a little puff at his feet
  if (!o._noFall) {
    for (let i = 0; i < 12; i++) { const ph = (t * .55 + hash(i * 2.7)) % 1, x = -34 + hash(i * 1.3) * 76 + Math.sin(t * 2 + i) * 4, y = lerp(-240, -4, ph); out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.4 + hash(i * 4.1) * 1.8)}" fill="#fffaf0" opacity="${f2(k * (1 - ph) * .9)}"/>`; }
    out += bennyFlourPuff(4, -6, k * .55, t);
  }
  return out;
}
// face-first flop onto the floor (o.sack: an acorn-flour sack under his head; o.puff 0..1: flour cloud)
function bennyFlop(o) {
  const t = o.t || 0;
  let s = shadow(0, 2, 150, 11, .5);
  const raise = o.sack ? 1 : 0;
  // legs straight back, soles up
  s += `<path d="M-80 -34 Q-110 -32 -140 -26 M-82 -16 Q-112 -14 -146 -10" stroke="#3f7a2a" stroke-width="7" fill="none"/>`;
  s += `<g transform="translate(-142 -28) rotate(-100)"><path d="M-16 0 Q-14 -13 2 -13 Q18 -14 20 0Z" fill="#f6f6f2" stroke="${OUT}" stroke-width="3"/><path d="M-12 -5 h26" stroke="#2f6db5" stroke-width="3"/></g>`;
  s += `<g transform="translate(-150 -12) rotate(-96)"><path d="M-16 0 Q-14 -13 2 -13 Q18 -14 20 0Z" fill="#f6f6f2" stroke="${OUT}" stroke-width="3"/><path d="M-12 -5 h26" stroke="#2f6db5" stroke-width="3"/></g>`;
  const inner = CH.benny({ ...o, x: 0, y: 0, s: 1, f: 1, rot: 0, sx: 1, sy: 1, pose: '_flop', mood: o.mood || 'flop', look: [0, 0], flour: 0, _noShadow: true, talk: (o.talk || 0) * .5 });
  s += `<g transform="translate(-112 ${raise ? -48 : -42}) rotate(${raise ? 80 : 92})">${inner}</g>`;
  if (o.flour) s = bennyFlour(s, { ...o, pose: '_flop', _noFall: true }, 0, shadow(0, 2, 150, 11, .5));
  if (o.sack) s = s.replace(shadow(0, 2, 150, 11, .5), shadow(0, 2, 150, 11, .5) + bennyFlourSack(150, 0));
  s += bennyFlourPuff(raise ? 96 : 150, raise ? -70 : -20, clamp(o.puff || 0), t);
  return s;
}

// ───────── FELIX FOX (fox) ─────────
CH.felix = function (o) {
  const t = o.t || 0, pose = o.pose || 'idle', mood = o.mood || 'sly', talk = o.talk || 0;
  const chase = pose === 'chase', crank = pose === 'crank', ph = t * 13;
  const breathe = chase ? -Math.abs(Math.sin(ph)) * 7 : Math.sin(t * 2.6) * 2;
  let s = shadow(0, 2, 64, 10, .5);
  if (chase) s += `<g transform="rotate(14 0 -8)">`;
  // tail
  const tw = chase ? -46 + Math.sin(ph) * 7 : Math.sin(t * 2.1) * 8;
  s += `<g transform="translate(-22 -92) rotate(${f2(tw)})"><path d="M6 0 C-36 0 -74 -26 -82 -74 C-88 -112 -70 -146 -46 -160 C-56 -128 -50 -98 -32 -76 C-20 -60 -4 -44 10 -24Z" fill="url(#gFox)" stroke="${OUT}" stroke-width="3.5"/><path d="M-46 -160 C-62 -150 -74 -132 -78 -114 C-66 -120 -56 -128 -50 -136 C-50 -146 -48 -154 -46 -160Z" fill="#fbf3e6" stroke="${OUT}" stroke-width="3"/></g>`;
  // legs
  if (chase) s += felixRunLegs(ph);
  else {
  s += `<path d="M-14 -92 Q-16 -50 -18 -10 M16 -92 Q18 -50 20 -10" stroke="#4e3020" stroke-width="13" fill="none"/>`;
  s += `<ellipse cx="-22" cy="-6" rx="18" ry="8" fill="#2a1a12"/><ellipse cx="26" cy="-6" rx="18" ry="8" fill="#2a1a12"/>`;
  }
  s += `<g transform="translate(0 ${f2(breathe)})">`;
  const ca = o.crankA ?? t * 5, ccx = 88, ccy = -128 - breathe;
  const hands = crank ? [[-44, -110], [ccx + Math.cos(ca) * 22, ccy + Math.sin(ca) * 22]] : chase ? [[92 + Math.cos(ph) * 10, -176 + Math.sin(ph) * 8], [112 - Math.cos(ph) * 10, -146 - Math.sin(ph) * 8]] : {
    idle: [[-40, -110], [42, -110]], present: [[-44, -110], [104, -170]], paw: [[-44, -110], [92, -126]], lean: [[-44, -116], [70, -140]],
    spin: [[-44, -110], [96, -150 + Math.sin(t * 12) * 10]], flip: [[-44, -110], [80, -200]], shrug: [[-80, -168], [84, -170]], point: [[-44, -110], [104, -190]],
    rub: [[8 + Math.sin(t * 10) * 5, -128], [24 - Math.sin(t * 10) * 5, -130]],
  }[pose] || [[-40, -110], [42, -110]];
  const arm = (sx, sy, [hx, hy]) => `<path d="M${sx} ${sy} Q${f1((sx + hx) / 2)} ${f1((sy + hy) / 2 + 22)} ${f1(hx)} ${f1(hy)}" stroke="${OUT}" stroke-width="16" fill="none"/><path d="M${sx} ${sy} Q${f1((sx + hx) / 2)} ${f1((sy + hy) / 2 + 22)} ${f1(hx)} ${f1(hy)}" stroke="#e07a33" stroke-width="10" fill="none"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="10" fill="#3a2418" stroke="${OUT}" stroke-width="2.5"/>`;
  s += arm(-26, -158, hands[0]);
  // torso + vest
  s += `<path d="M-34 -172 C-42 -130 -38 -100 -26 -84 L28 -84 C40 -100 42 -130 34 -172 Z" fill="url(#gFox)" stroke="${OUT}" stroke-width="3.5"/>`;
  const vid = uid('vest');
  s += `<clipPath id="${vid}"><path d="M-33 -166 C-40 -128 -36 -104 -28 -88 L2 -76 L30 -88 C38 -104 40 -128 33 -166 Q18 -150 2 -150 Q-16 -150 -33 -166Z"/></clipPath>`;
  s += `<g clip-path="url(#${vid})"><rect x="-50" y="-180" width="100" height="110" fill="#f3d98a"/>` + [-40, -24, -8, 8, 24, 40].map(x => `<rect x="${x}" y="-180" width="8" height="110" fill="#c43b3b"/>`).join('') + `</g>`;
  s += `<path d="M-33 -166 C-40 -128 -36 -104 -28 -88 L2 -76 L30 -88 C38 -104 40 -128 33 -166 Q18 -150 2 -150 Q-16 -150 -33 -166Z" fill="none" stroke="${OUT}" stroke-width="3"/>`;
  // neck: a furry column rising out of the vest into the head, so the head always sits on the body
  const hy = -206 + (o.headDy || 0), nod = talk * 2.5 * Math.sin(t * 8), nk = hy + 10;
  s += `<path d="M-24 -158 C-26 -174 -22 ${nk + 8} -14 ${nk} L32 ${nk + 4} C34 ${nk + 16} 30 -172 28 -158 Z" fill="url(#gFox)"/>`;
  s += `<path d="M-24 -158 C-26 -174 -22 ${nk + 8} -14 ${nk}" fill="none" stroke="${OUT}" stroke-width="3.5"/><path d="M32 ${nk + 4} C34 ${nk + 16} 30 -172 28 -158" fill="none" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M-10 ${nk + 6} C-12 -174 -4 -160 4 -152 C12 -160 22 -174 22 ${nk + 10} Z" fill="#fbf3e6"/>`;
  s += `<path d="M-14 -156 L2 -132 L18 -156" fill="#fbf3e6" stroke="${OUT}" stroke-width="2.5"/>`;
  [-124, -108, -92].forEach(y => s += `<circle cx="2" cy="${y}" r="3.5" fill="#f2c23a" stroke="${OUT}" stroke-width="1.5"/>`);
  // head
  s += `<g transform="translate(0 ${f2(nod)}) rotate(${f2(o.tilt || 0)} 0 -180)">`;
  s += `<path d="M-14 ${hy - 26} L-6 ${hy - 70} L14 ${hy - 34}Z" fill="#c7601f" stroke="${OUT}" stroke-width="3"/><path d="M-6 ${hy - 70} L-11 ${hy - 50} L2 ${hy - 52}Z" fill="#2a1a12"/>`;
  s += `<path d="M-30 ${hy + 10} C-36 ${hy - 30} -10 ${hy - 40} 16 ${hy - 36} C40 ${hy - 32} 58 ${hy - 16} 80 ${hy + 4} C76 ${hy + 14} 58 ${hy + 22} 30 ${hy + 26} C0 ${hy + 32} -26 ${hy + 28} -30 ${hy + 10}Z" fill="url(#gFox)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M-6 ${hy + 26} C10 ${hy + 6} 40 ${hy + 6} 78 ${hy + 6} C70 ${hy + 16} 50 ${hy + 24} 26 ${hy + 28} C10 ${hy + 30} 0 ${hy + 30} -6 ${hy + 26}Z" fill="#fbf3e6"/>`;
  s += `<path d="M16 ${hy - 34} L30 ${hy - 76} L44 ${hy - 28}Z" fill="#e07a33" stroke="${OUT}" stroke-width="3"/><path d="M30 ${hy - 76} L24 ${hy - 54} L38 ${hy - 54}Z" fill="#2a1a12"/><path d="M26 ${hy - 40} L31 ${hy - 60} L37 ${hy - 38}Z" fill="#f6c9a6"/>`;
  s += `<circle cx="80" cy="${hy + 2}" r="6.5" fill="#1a110c"/><circle cx="78" cy="${hy}" r="2" fill="#fff" opacity=".7"/>`;
  const lid = { sly: .42, shock: 0, happy: .25, smug: .5, panic: 0, oops: .1 }[mood] ?? .4;
  const eo = { look: o.look || [0, 0], blink: o.blink || 0, lid, skin: '#d8692a', iris: '#efa62f' };
  s += eye(12, hy - 10, 9, 11, { ...eo, pr: 6.5 }) + eye(38, hy - 10, 11, 12, { ...eo, pr: 7.5 });
  const bA = { sly: [-4, 14], shock: [-16, -16], happy: [0, 0], smug: [-2, 16], panic: [18, 18], oops: [10, 10] }[mood] || [0, 0];
  s += brow(12, hy - 26, 14, bA[0], 4.5) + brow(40, hy - 28, 16, -bA[1], 4.5);
  // grin
  const mo = clamp(talk) + (mood === 'shock' || mood === 'panic' ? .6 : 0);
  s += `<path d="M28 ${hy + 14} Q52 ${f1(hy + 22 + mo * 14)} 74 ${hy + 10}" fill="${mo > .08 ? '#5a1f1a' : 'none'}" stroke="${OUT}" stroke-width="3"/>`;
  s += `<path d="M34 ${hy + 15} Q52 ${f1(hy + 20 + mo * 4)} 70 ${hy + 12}" fill="none" stroke="#fff" stroke-width="${f1(3 + mo * 3)}"/>`;
  s += `<rect x="48" y="${f1(hy + 15 + mo * 2)}" width="7" height="${f1(6 + mo * 2)}" rx="1.5" fill="#f5c62a" stroke="${OUT}" stroke-width="1.5"/>`;
  if (o.toothGlint) s += `<path d="M52 ${hy + 10} l2 -9 l2 9 l9 2 l-9 2 l-2 9 l-2 -9 l-9 -2z" fill="#fff8c0" opacity="${f2(o.toothGlint)}"/>`;
  // boater
  s += `<g transform="translate(6 ${hy - 32}) rotate(${f2(-8 + (o.hatTip || 0))})"><ellipse cx="0" cy="0" rx="56" ry="10" fill="#e6c068" stroke="${OUT}" stroke-width="3"/><path d="M-32 -2 L-30 -30 L32 -30 L34 -2 Z" fill="#edc970" stroke="${OUT}" stroke-width="3"/><rect x="-32" y="-14" width="66" height="10" fill="#2d3560"/><rect x="-32" y="-11" width="66" height="3" fill="#c43b3b"/><ellipse cx="1" cy="-30" rx="31" ry="5" fill="#f3d488" stroke="${OUT}" stroke-width="2.5"/><path d="M-26 -22 h10 M-6 -24 h12 M14 -22 h12" stroke="#c9a04a" stroke-width="2"/></g>`;
  s += `</g>`;
  if (crank && o.crankArm !== false) s += `<circle cx="${ccx}" cy="${f1(ccy)}" r="11" fill="#9aa1aa" stroke="${OUT}" stroke-width="3"/><path d="M${ccx} ${f1(ccy)} L${f1(hands[1][0])} ${f1(hands[1][1])}" stroke="${OUT}" stroke-width="10"/><path d="M${ccx} ${f1(ccy)} L${f1(hands[1][0])} ${f1(hands[1][1])}" stroke="#c9ccd1" stroke-width="5"/><circle cx="${ccx}" cy="${f1(ccy)}" r="4" fill="#5a5f66"/><circle cx="${f1(hands[1][0])}" cy="${f1(hands[1][1])}" r="7" fill="#c43b3b" stroke="${OUT}" stroke-width="2.5"/>`;
  s += arm(28, -158, hands[1]);
  if (chase) s += felixGrab(hands[1], -30) + felixGrab(hands[0], -60);
  if (o.holdSign) s += o.holdSign;
  s += `</g>`;
  if (chase) s += `</g>`;
  return place(o, s);
};
function felixRunLegs(ph) {
  let s = '';
  [[-14, ph + Math.PI, '#3e2618'], [16, ph, '#4e3020']].forEach(([hx, p, col]) => {
    const sw = Math.sin(p), lift = Math.max(0, Math.cos(p));
    const fx = hx + sw * 40, fy = -10 - lift * 30, kx = hx + sw * 18 + 16 * lift + 6, ky = -54 - lift * 16;
    s += `<path d="M${hx} -92 Q${f1(kx)} ${f1(ky)} ${f1(fx)} ${f1(fy)}" stroke="${col}" stroke-width="13" fill="none"/>`;
    s += `<ellipse cx="${f1(fx + 4)}" cy="${f1(fy + 4)}" rx="18" ry="8" fill="#2a1a12" transform="rotate(${f2(-sw * 18 - lift * 14)} ${f1(fx + 4)} ${f1(fy + 4)})"/>`;
  });
  return s;
}
function felixGrab([x, y], a) {
  let s = '';
  for (let i = -1; i <= 1; i++) { const r = (a + i * 32) * Math.PI / 180; s += `<path d="M${f1(x + Math.cos(r) * 8)} ${f1(y + Math.sin(r) * 8)} l${f1(Math.cos(r) * 8)} ${f1(Math.sin(r) * 8)}" stroke="${OUT}" stroke-width="7"/><path d="M${f1(x + Math.cos(r) * 8)} ${f1(y + Math.sin(r) * 8)} l${f1(Math.cos(r) * 7)} ${f1(Math.sin(r) * 7)}" stroke="#3a2418" stroke-width="3.5"/>`; }
  return s;
}

// ───────── MAGPIE (Glitz & Glam) ─────────
CH.magpie = function (o) {
  const t = o.t || 0, talk = o.talk || 0, twin = o.twin || 'glitz';
  let s = '';
  s += `<g transform="rotate(${f2(o.lean || 0)})">`;
  // long tail
  s += `<path d="M-28 -36 C-60 -44 -96 -58 -124 -66 C-128 -58 -124 -52 -118 -50 C-90 -40 -60 -28 -26 -20Z" fill="url(#gMagWing)" stroke="${OUT}" stroke-width="3"/>`;
  // body
  s += `<ellipse cx="0" cy="-44" rx="40" ry="34" fill="#1d2029" stroke="${OUT}" stroke-width="3"/>`;
  s += `<ellipse cx="10" cy="-30" rx="24" ry="18" fill="#f8f8f4"/>`;
  s += `<path d="M-30 -56 C-10 -70 14 -60 18 -44 C0 -30 -24 -34 -36 -40Z" fill="url(#gMagWing)" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `<path d="M-26 -56 C-14 -62 -2 -60 6 -54" stroke="#f8f8f4" stroke-width="7" fill="none"/>`;
  // head
  s += `<circle cx="26" cy="-84" r="24" fill="#1d2029" stroke="${OUT}" stroke-width="3"/>`;
  const mo = clamp(talk);
  s += `<path d="M44 -88 L66 -84 L44 -80Z" fill="#2a2a2a" stroke="${OUT}" stroke-width="2"/>`;
  s += `<g transform="rotate(${f2(mo * 18)} 44 -82)"><path d="M44 -82 L62 -80 L44 -76Z" fill="#3a3a3a" stroke="${OUT}" stroke-width="2"/></g>`;
  s += eye(32, -90, 8, 9, { look: o.look || [.4, 0], blink: o.blink || 0, skin: '#1d2029', pr: 5 });
  s += `<path d="M36 -101 l4 -6 M40 -99 l6 -4" stroke="#fff" stroke-width="2"/>`;
  if (twin === 'glitz') s += `<g transform="translate(22 -108) rotate(-10)"><path d="M-16 0 l3 -9 l3 9 l9 0 l-7 6 l3 9 l-8 -6 l-8 6 l3 -9 l-7 -6z" fill="#ff8ac0" stroke="${OUT}" stroke-width="2"/><path d="M2 0 l3 -9 l3 9 l9 0 l-7 6 l3 9 l-8 -6 l-8 6 l3 -9 l-7 -6z" fill="#ff8ac0" stroke="${OUT}" stroke-width="2"/></g>`;
  else s += `<g transform="translate(14 -108)"><path d="M0 0 C-14 -12 -18 6 -4 4Z M0 0 C14 -12 18 6 4 4Z" fill="#43c7c2" stroke="${OUT}" stroke-width="2"/><circle r="4" fill="#43c7c2" stroke="${OUT}" stroke-width="1.5"/></g>`;
  // feet
  s += `<path d="M-6 -12 v10 M10 -12 v10" stroke="#2a2a2a" stroke-width="4"/>`;
  // leaf phone
  if (o.phone !== false) s += `<g transform="translate(58 -60) rotate(-14)"><path d="M0 -26 C18 -22 20 18 0 26 C-20 18 -18 -22 0 -26Z" fill="#5fae3e" stroke="${OUT}" stroke-width="2.5"/><rect x="-9" y="-14" width="18" height="26" rx="3" fill="#e9fbff" stroke="${OUT}" stroke-width="1.5"/><circle cx="0" cy="-1" r="4" fill="#ff6fa8"/></g>`;
  s += `</g>`;
  return place(o, s);
};

// ───────── PROFESSOR HOOT (great horned owl) ─────────
CH.owl = function (o) {
  const t = o.t || 0, talk = o.talk || 0, pose = o.pose || 'idle';
  const breathe = Math.sin(t * 1.8) * 2;
  let s = shadow(0, 2, 80, 12, .5);
  s += `<path d="M-24 -4 l-8 6 M-24 -4 l0 8 M-24 -4 l8 6 M24 -4 l-8 6 M24 -4 l0 8 M24 -4 l8 6" stroke="#d9a62a" stroke-width="5"/>`;
  s += `<g transform="translate(0 ${f2(breathe)})">`;
  // wings (behind cape)
  const wA = { idle: [8, -8], gesture: [6, -40 + Math.sin(t * 3) * 10], present: [10, -70], book: [10, -40], wink: [8, -8], point: [10, -90] }[pose] || [8, -8];
  const wing = (x, a, flip) => `<g transform="translate(${x} -150) rotate(${f2(a)}) scale(${flip} 1)"><path d="M0 0 C40 10 60 60 52 120 C40 110 20 100 6 90 C-6 60 -6 20 0 0Z" fill="#7a5a3a" stroke="${OUT}" stroke-width="3"/><path d="M14 40 l20 10 M12 60 l24 12 M10 80 l24 12" stroke="#c9a77a" stroke-width="3"/></g>`;
  s += wing(-64, -wA[0], -1) + wing(64, wA[1], 1);
  // body
  s += `<path d="M-74 -40 C-94 -150 -64 -236 0 -236 C64 -236 94 -150 74 -40 C52 -4 -52 -4 -74 -40Z" fill="url(#gOwl)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M-46 -40 C-56 -110 -30 -150 0 -150 C30 -150 56 -110 46 -40 C30 -18 -30 -18 -46 -40Z" fill="#e6cfa4"/>`;
  for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) { const x = c * 16 + (r % 2) * 8, y = -126 + r * 22; if (Math.abs(x) < 40 - r * 2) s += `<path d="M${x - 5} ${y} l5 6 l5 -6" stroke="#8a6a47" stroke-width="2.5" fill="none"/>`; }
  // cape (tweed)
  const cid = uid('cape');
  s += `<clipPath id="${cid}"><path d="M-82 -150 C-70 -190 70 -190 82 -150 L92 -70 C60 -90 30 -100 0 -100 C-30 -100 -60 -90 -92 -70Z"/></clipPath>`;
  s += `<g clip-path="url(#${cid})"><rect x="-100" y="-200" width="200" height="140" fill="#6d6046"/>`;
  for (let x = -100; x < 100; x += 10) s += `<path d="M${x} -200 l5 140" stroke="#5a4e36" stroke-width="3"/><path d="M${x + 5} -200 l-5 140" stroke="#7d7052" stroke-width="1.5"/>`;
  s += `<path d="M-100 -150 h200 M-100 -110 h200" stroke="#8a4a3a" stroke-width="2" opacity=".6"/></g>`;
  s += `<path d="M-82 -150 C-70 -190 70 -190 82 -150 L92 -70 C60 -90 30 -100 0 -100 C-30 -100 -60 -90 -92 -70Z" fill="none" stroke="${OUT}" stroke-width="3"/>`;
  s += `<circle cx="0" cy="-160" r="8" fill="#d9b048" stroke="${OUT}" stroke-width="2.5"/>`;
  // head
  const hy = -196 + talk * 2 * Math.sin(t * 7);
  s += `<g transform="rotate(${f2(o.tilt || 0)} 0 -170)">`;
  s += `<path d="M-50 ${hy - 26} L-62 ${hy - 76} L-24 ${hy - 44}Z M50 ${hy - 26} L62 ${hy - 76} L24 ${hy - 44}Z" fill="#6f5236" stroke="${OUT}" stroke-width="3"/>`;
  s += `<ellipse cx="0" cy="${hy}" rx="70" ry="56" fill="url(#gOwl)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M0 ${hy - 8} C-10 ${hy - 46} -62 ${hy - 44} -60 ${hy} C-58 ${hy + 40} -10 ${hy + 44} 0 ${hy + 20} C10 ${hy + 44} 58 ${hy + 40} 60 ${hy} C62 ${hy - 44} 10 ${hy - 46} 0 ${hy - 8}Z" fill="#dcbc8f" stroke="#8a6a47" stroke-width="3"/>`;
  const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: '#c9a77a', iris: '#f0b13a' };
  s += eye(-28, hy - 2, 18, 18, { ...eo, pr: 12 });
  s += o.wink ? `<path d="M14 ${hy - 2} Q28 ${hy - 14} 42 ${hy - 2}" stroke="${OUT}" stroke-width="4" fill="none"/>` : eye(28, hy - 2, 18, 18, { ...eo, pr: 12 });
  s += `<path d="M-46 ${hy - 24} Q-28 ${hy - 34} -10 ${hy - 24} M10 ${hy - 24} Q28 ${hy - 34} 46 ${hy - 24}" stroke="#6f5236" stroke-width="4" fill="none"/>`;
  // beak
  const mo = clamp(talk);
  s += `<path d="M-9 ${hy + 12} Q0 ${hy + 6} 9 ${hy + 12} L0 ${f1(hy + 30)}Z" fill="#8a8072" stroke="${OUT}" stroke-width="2.5"/>`;
  if (mo > .1) s += `<path d="M-6 ${hy + 22} L0 ${f1(hy + 26 + mo * 10)} L6 ${hy + 22}Z" fill="#5a2a22" stroke="${OUT}" stroke-width="2"/>`;
  // reading glasses (low on the beak) + chain
  s += `<rect x="-38" y="${hy + 10}" width="30" height="18" rx="7" fill="#fff" fill-opacity=".18" stroke="#b88a2a" stroke-width="3"/><rect x="8" y="${hy + 10}" width="30" height="18" rx="7" fill="#fff" fill-opacity=".18" stroke="#b88a2a" stroke-width="3"/><path d="M-8 ${hy + 16} Q0 ${hy + 10} 8 ${hy + 16}" stroke="#b88a2a" stroke-width="2.5" fill="none"/>`;
  s += `<path d="M-38 ${hy + 18} C-70 ${hy + 50} -60 ${hy + 90} -20 ${hy + 70} M38 ${hy + 18} C70 ${hy + 50} 60 ${hy + 90} 20 ${hy + 70}" stroke="#d9b048" stroke-width="1.8" fill="none" stroke-dasharray="3 3"/>`;
  s += `</g></g>`;
  return place(o, s);
};

// ───────── MRS. TILLY TURNIP ─────────
CH.turnip = function (o) {
  const t = o.t || 0, talk = o.talk || 0;
  const breathe = Math.sin(t * 2) * 1.5;
  let s = shadow(0, 2, 64, 10, .45);
  s += `<path d="M-14 -6 l-6 6 M14 -6 l6 6" stroke="#cdbfa8" stroke-width="5"/>`;
  s += `<g transform="translate(0 ${f2(breathe)})">`;
  // leaves
  const sw = Math.sin(t * 1.5) * 4;
  [[-30, -170, -40], [-10, -176, -14], [12, -176, 12], [32, -168, 36]].forEach(([x, y, a], i) => {
    s += `<g transform="translate(${x} ${y}) rotate(${f2(a + sw * (i % 2 ? 1 : -1))})"><path d="M0 0 C-18 -20 -14 -60 0 -78 C14 -60 18 -20 0 0Z" fill="${i % 2 ? '#5aa24a' : '#4a8f3c'}" stroke="${OUT}" stroke-width="3"/><path d="M0 -4 V-66" stroke="#2f6a2a" stroke-width="2"/></g>`;
  });
  s += `<g transform="translate(26 -176)">${flower(0, 0, 6, '#ffd36a', '#e07a2a')}</g>`;
  // bulb
  s += `<path d="M0 -18 C-70 -22 -92 -86 -74 -128 C-56 -170 56 -170 74 -128 C92 -86 70 -22 0 -18Z" fill="url(#gTurnip)" stroke="${OUT}" stroke-width="3.5"/>`;
  s += `<path d="M-6 -18 Q0 -4 8 2" stroke="#d9cbb5" stroke-width="5" fill="none"/>`;
  // apron
  const aid = uid('apr');
  s += `<clipPath id="${aid}"><path d="M-42 -96 L42 -96 L50 -36 Q0 -22 -50 -36Z"/></clipPath><g clip-path="url(#${aid})"><rect x="-60" y="-100" width="120" height="80" fill="#fff6dc"/>`;
  for (let x = -60; x < 60; x += 12) s += `<rect x="${x}" y="-100" width="6" height="80" fill="#f2c94c" opacity=".55"/>`;
  for (let y = -100; y < -20; y += 12) s += `<rect x="-60" y="${y}" width="120" height="6" fill="#f2c94c" opacity=".55"/>`;
  s += `</g><path d="M-42 -96 L42 -96 L50 -36 Q0 -22 -50 -36Z" fill="none" stroke="${OUT}" stroke-width="3"/><rect x="-18" y="-80" width="36" height="20" rx="4" fill="none" stroke="#c9a03a" stroke-width="2.5"/>`;
  // face
  const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: '#a75ca8' };
  const dab = o.pose === 'dab';
  if (dab) eo.closed = 'happy';
  s += eye(-20, -126, 10, 11, { ...eo, pr: 6.5 }) + eye(18, -126, 10, 11, { ...eo, pr: 6.5 });
  s += `<circle cx="-20" cy="-126" r="16" fill="#fff" fill-opacity=".15" stroke="#7a5a3a" stroke-width="3"/><circle cx="18" cy="-126" r="16" fill="#fff" fill-opacity=".15" stroke="#7a5a3a" stroke-width="3"/><path d="M-4 -128 Q0 -132 4 -128" stroke="#7a5a3a" stroke-width="3" fill="none"/>`;
  if (dab) s += brow(-20, -150, 14, -12, 3.5) + brow(18, -150, 14, 12, 3.5);
  else s += brow(-20, -148, 14, 8, 3.5) + brow(18, -148, 14, -8, 3.5);
  s += `<ellipse cx="-36" cy="-108" rx="8" ry="5" fill="#f07c9c" opacity=".6"/><ellipse cx="34" cy="-108" rx="8" ry="5" fill="#f07c9c" opacity=".6"/>`;
  if (dab) { const ph = (t * .9) % 1; s += `<path transform="translate(-33 ${f1(-118 + ph * 22)}) scale(${f2(1 - ph * .3)})" d="M0 -7 C3 -2 5 1 5 3 A5 5 0 0 1 -5 3 C-5 1 -3 -2 0 -7Z" fill="#bfe6ff" stroke="#5a8fc0" stroke-width="1.6" opacity="${f2(1 - ph * .6)}"/><path d="M-32 -116 q-2 4 0 7" stroke="#bfe6ff" stroke-width="2.5" fill="none"/>`; }
  const mo = clamp(talk);
  if (dab && mo <= .08) s += `<path d="M-12 -106 Q-6 -99 0 -102 Q6 -99 12 -106" stroke="${OUT}" stroke-width="3" fill="none"/>`;
  else if (mo > .08) s += `<path d="M-12 -106 Q0 -104 12 -106 Q8 ${f1(-100 + mo * 12)} 0 ${f1(-98 + mo * 12)} Q-8 ${f1(-100 + mo * 12)} -12 -106Z" fill="#6b2a3a" stroke="${OUT}" stroke-width="2.5"/>`;
  else s += `<path d="M-12 -106 Q0 -96 12 -106" stroke="${OUT}" stroke-width="3" fill="none"/>`;
  // arms
  if (dab) {
    const b = Math.sin(t * 7) * 2.5, hx = 22 + b * .6, hy = -112 + b;
    s += `<path d="M-60 -84 Q-80 -64 -66 -46" stroke="#e6d7c0" stroke-width="10" fill="none"/><circle cx="-66" cy="-46" r="8" fill="#efe3cf" stroke="${OUT}" stroke-width="2.5"/>`;
    // apron corner lifted up to the eye
    const cid = uid('apc');
    s += `<clipPath id="${cid}"><path d="M50 -38 Q60 -74 ${f1(hx + 4)} ${f1(hy - 4)} L${f1(hx - 12)} ${f1(hy + 8)} Q36 -76 36 -40Z"/></clipPath><g clip-path="url(#${cid})"><rect x="0" y="-140" width="80" height="110" fill="#fff6dc"/>`;
    for (let x = 0; x < 80; x += 12) s += `<rect x="${x}" y="-140" width="6" height="110" fill="#f2c94c" opacity=".55"/>`;
    for (let y = -140; y < -30; y += 12) s += `<rect x="0" y="${y}" width="80" height="6" fill="#f2c94c" opacity=".55"/>`;
    s += `</g><path d="M50 -38 Q60 -74 ${f1(hx + 4)} ${f1(hy - 4)} L${f1(hx - 12)} ${f1(hy + 8)} Q36 -76 36 -40Z" fill="none" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M60 -84 Q${f1(hx + 44)} ${f1(hy + 10)} ${f1(hx + 6)} ${f1(hy)}" stroke="#e6d7c0" stroke-width="10" fill="none"/><circle cx="${f1(hx + 4)}" cy="${f1(hy)}" r="8" fill="#efe3cf" stroke="${OUT}" stroke-width="2.5"/>`;
  } else
  s += `<path d="M-60 -84 Q-80 -64 -66 -46 M60 -84 Q80 -64 66 -46" stroke="#e6d7c0" stroke-width="10" fill="none"/><circle cx="-66" cy="-46" r="8" fill="#efe3cf" stroke="${OUT}" stroke-width="2.5"/><circle cx="66" cy="-46" r="8" fill="#efe3cf" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `</g>`;
  return place(o, s);
};

// little birds that stop to listen to Sammy (simple)
CH.birdie = function (o) {
  const t = o.t || 0, col = o.col || '#6f9ad0';
  let s = `<ellipse cx="0" cy="-14" rx="16" ry="13" fill="${col}" stroke="${OUT}" stroke-width="2.5"/><circle cx="10" cy="-28" r="10" fill="${col}" stroke="${OUT}" stroke-width="2.5"/>`;
  s += `<path d="M18 -29 l8 2 l-8 3z" fill="#f2a83a" stroke="${OUT}" stroke-width="1.5"/>`;
  s += `<path d="M-14 -16 l-14 -4 l2 8z" fill="${col}" stroke="${OUT}" stroke-width="2"/>`;
  s += o.listen ? `<path d="M9 -30 q3 -3 6 0" stroke="${OUT}" stroke-width="2" fill="none"/>` : `<circle cx="13" cy="-30" r="2.6" fill="${OUT}"/>`;
  s += `<path d="M-2 -2 v3 M4 -2 v3" stroke="#c7823a" stroke-width="2.5"/>`;
  return place(o, s);
};
