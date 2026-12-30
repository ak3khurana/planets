// The Ring Window: bark close-up, watercolor Eden, stained-glass Jerusalem.
// Reverence Rule: Bible people are real humans, depicted modestly; no animals stand in for them.
'use strict';
const RW = {};

// ───────── bark close-up (plate) ─────────
RW.bark = () => {
  let s = `<rect x="-200" y="-200" width="2320" height="1480" fill="#7b5636"/>`;
  const r = R(41);
  for (let i = 0; i < 70; i++) {
    const x = -200 + i * 34 + r() * 20, w = 6 + r() * 14;
    s += `<path d="M${f1(x)} -220 C${f1(x - 30 + r() * 60)} 200 ${f1(x - 40 + r() * 80)} 700 ${f1(x - 20 + r() * 40)} 1300" stroke="${r() > .5 ? '#5a3d24' : '#6a4a2e'}" stroke-width="${f1(w)}" fill="none" opacity=".75"/>`;
  }
  for (let i = 0; i < 40; i++) { const x = -200 + r() * 2320, y = -200 + r() * 1480; s += `<path d="M${f1(x)} ${f1(y)} q${f1(10 + r() * 20)} ${f1(30 + r() * 60)} 0 ${f1(80 + r() * 80)}" stroke="#a87a4e" stroke-width="5" fill="none" opacity=".4"/>`; }
  // knothole (window) centered at 1040,520
  s += `<ellipse cx="1040" cy="520" rx="250" ry="300" fill="#5a3d24" stroke="${OUT}" stroke-width="8"/>`;
  for (let i = 1; i <= 6; i++) s += `<ellipse cx="1040" cy="520" rx="${250 + i * 46}" ry="${300 + i * 50}" fill="none" stroke="#5a3d24" stroke-width="${7 - i}" opacity="${.7 - i * .09}"/>`;
  s += `<ellipse cx="1040" cy="520" rx="200" ry="245" fill="#22140a"/>`;
  s += `<path d="M820 470 C840 230 1240 220 1270 470" stroke="#a87a4e" stroke-width="12" fill="none" opacity=".5"/>`;
  return s;
};
// glow + ripples on the bark (live)
RW.barkLive = (t, ripT0, glow) => {
  let s = '';
  if (ripT0 !== null) for (let k = 0; k < 7; k++) {
    const a = t - ripT0 - k * .35; if (a < 0 || a > 3) continue;
    const rr = 40 + a * 360;
    s += `<ellipse cx="560" cy="700" rx="${f1(rr)}" ry="${f1(rr * .82)}" fill="none" stroke="#ffe7a0" stroke-width="${f1(10 * (1 - a / 3))}" opacity="${f2(.75 * (1 - a / 3))}"/>`;
  }
  if (glow > 0) {
    s += `<ellipse cx="1040" cy="520" rx="${f1(200 + glow * 30)}" ry="${f1(245 + glow * 30)}" fill="#ffd86b" opacity="${f2(glow * .9)}"/>`;
    s += `<ellipse cx="1040" cy="520" rx="${f1(420 + glow * 160)}" ry="${f1(480 + glow * 160)}" fill="url(#gHalo)" opacity="${f2(glow * .8)}"/>`;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .1; s += `<path d="M1040 520 L${f1(1040 + Math.cos(a - .05) * 1400)} ${f1(520 + Math.sin(a - .05) * 1400)} L${f1(1040 + Math.cos(a + .05) * 1400)} ${f1(520 + Math.sin(a + .05) * 1400)}Z" fill="#fff2c0" opacity="${f2(glow * .12)}"/>`; }
  }
  return s;
};

// watercolor filter + paper (used only inside plates)
const WC_DEFS = `
<filter id="wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".8"/></filter>
<filter id="wcSoft" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="3"/></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .32  0 0 0 .5 0"/></filter>
<filter id="blotch" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves="3" seed="12" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 .85  0 0 0 0 .6  0 0 0 .55 -.18"/></filter>
`;

// ───────── EDEN (watercolor plate) ─────────
RW.eden = () => {
  let s = `<defs>${WC_DEFS}${skyGrad('edenSky', [[0, '#9cc6e6'], [.45, '#f3d6c0'], [.7, '#fbe6c6'], [1, '#f6e9cc']])}<radialGradient id="edenSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".4" stop-color="#ffe9b0" stop-opacity=".7"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="1920" height="1080" fill="#f8efd8"/>`;
  s += `<g filter="url(#wcSoft)"><rect width="1920" height="700" fill="url(#edenSky)"/><circle cx="1240" cy="380" r="300" fill="url(#edenSun)"/></g>`;
  // mountains
  s += `<g filter="url(#wcSoft)" opacity=".85"><path d="M-40 560 L180 360 L330 470 L520 300 L720 480 L900 380 L1100 520 L1320 340 L1520 470 L1700 360 L1960 520 L1960 700 L-40 700Z" fill="#aab6d6"/><path d="M180 360 L230 410 L280 400 M520 300 L570 350 L610 340 M1320 340 L1370 390" stroke="#f4f0f8" stroke-width="14" fill="none" opacity=".7"/></g>`;
  // hills
  s += `<g filter="url(#wc)"><path d="M-40 640 C300 540 700 600 1000 610 C1300 590 1600 540 1960 600 L1960 1100 L-40 1100Z" fill="#b8d79c" opacity=".9"/><path d="M-40 720 C400 650 800 690 1100 700 C1400 690 1700 660 1960 690 L1960 1100 L-40 1100Z" fill="#9cc884" opacity=".9"/></g>`;
  // the river flowing out of Eden, parting into heads
  s += `<g filter="url(#wc)" opacity=".92"><path d="M980 640 C960 700 900 760 760 820 C600 890 420 920 200 1100 L420 1100 C560 960 720 900 860 860 C960 830 1010 760 1010 650Z" fill="#9fd0e6"/><path d="M990 660 C1040 720 1150 770 1300 800 C1500 840 1700 880 1960 940 L1960 1010 C1700 950 1480 900 1290 860 C1130 830 1030 760 990 660Z" fill="#9fd0e6"/><path d="M985 650 C930 680 820 700 640 700 C500 700 300 690 -40 720 L-40 760 C300 730 520 740 660 740 C840 740 950 710 990 660Z" fill="#acd8ea"/><path d="M995 650 C1060 670 1200 680 1400 676 C1600 672 1800 660 1960 666 L1960 700 C1780 694 1600 702 1400 708 C1180 714 1050 700 995 660Z" fill="#acd8ea"/></g>`;
  s += `<g opacity=".7"><path d="M840 840 q40 -10 80 0 M600 920 q50 -14 100 0 M1300 830 q40 -8 80 4 M1600 890 q40 -6 80 6 M360 1010 q50 -12 90 0" stroke="#fff" stroke-width="5" fill="none"/></g>`;
  // fruit trees
  const ft = (x, y, k, seed) => { const r = R(seed); let g = `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 0 Q-8 -80 -18 -150 L14 -150 Q8 -80 16 0Z" fill="#8a6a48"/>`; for (let i = 0; i < 7; i++) g += `<circle cx="${f1((r() - .5) * 170)}" cy="${f1(-200 + (r() - .5) * 110)}" r="${f1(60 + r() * 40)}" fill="${['#6fae5a', '#7fbd66', '#5f9e4e'][i % 3]}" opacity=".85"/>`; for (let i = 0; i < 10; i++) g += `<circle cx="${f1((r() - .5) * 180)}" cy="${f1(-200 + (r() - .5) * 120)}" r="9" fill="${['#e86a4a', '#f2a03a', '#e84a5a'][i % 3]}"/>`; return g + `</g>`; };
  s += `<g filter="url(#wc)">${ft(240, 760, 1.2, 3)}${ft(470, 720, .9, 5)}${ft(1620, 740, 1.1, 7)}${ft(1820, 790, 1.3, 9)}${ft(720, 700, .7, 11)}</g>`;
  // animals: deer drinking, resting lion, lamb, rabbits
  const deer = `<g transform="translate(640 830)"><path d="M-60 -40 C-40 -60 20 -60 40 -44 L70 -10 L62 -4 L40 -26 L36 0 L28 0 L26 -24 L-30 -24 L-34 0 L-42 0 L-46 -30 C-56 -30 -62 -36 -60 -40Z" fill="#c8945e"/><path d="M40 -44 L62 -86 M56 -76 L74 -90 M58 -80 L48 -100" stroke="#9a6a3a" stroke-width="5" fill="none"/></g>`;
  const lion = `<g transform="translate(1500 870)"><path d="M-100 -10 q-50 4 -64 -30 q-4 -12 8 -14" stroke="#d8a452" stroke-width="10" fill="none"/><ellipse cx="-160" cy="-56" rx="12" ry="9" fill="#a8642a"/><path d="M-110 0 C-120 -50 -60 -70 20 -64 C80 -60 100 -30 96 0Z" fill="#e2b464"/><path d="M-60 0 q8 -18 30 -14 M20 0 q10 -16 34 -10" stroke="#c48e44" stroke-width="5" fill="none"/>${[...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(96 + Math.cos(a) * 40).toFixed(1)}" cy="${(-62 + Math.sin(a) * 40).toFixed(1)}" r="22" fill="#b8692c"/>`; }).join('')}<circle cx="96" cy="-62" r="40" fill="#c97a34"/><circle cx="70" cy="-96" r="11" fill="#e8b86a"/><circle cx="122" cy="-96" r="11" fill="#e8b86a"/><ellipse cx="96" cy="-56" rx="30" ry="28" fill="#f0c878"/><path d="M80 -64 q6 5 12 0 M102 -64 q6 5 12 0" stroke="#5a3a1a" stroke-width="3.5" fill="none"/><path d="M90 -50 h12 l-6 7z" fill="#6a3a1a"/><path d="M96 -43 q-6 7 -12 4 M96 -43 q6 7 12 4" stroke="#6a3a1a" stroke-width="2.5" fill="none"/><ellipse cx="40" cy="2" rx="26" ry="10" fill="#e8bc6c"/><ellipse cx="110" cy="2" rx="24" ry="10" fill="#e8bc6c"/></g>`;
  const lamb = `<g transform="translate(1390 900)">${[-20, -4, 12, 28].map(x => `<circle cx="${x}" cy="-30" r="20" fill="#fbf6ea"/>`).join('')}<ellipse cx="44" cy="-40" rx="14" ry="11" fill="#5a4a3a"/><path d="M-14 -12 v18 M20 -12 v18" stroke="#5a4a3a" stroke-width="5"/></g>`;
  const rabbit = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-12" rx="18" ry="13" fill="#b8a48c"/><circle cx="14" cy="-24" r="9" fill="#b8a48c"/><path d="M12 -30 l-2 -18 M18 -30 l4 -16" stroke="#b8a48c" stroke-width="5"/></g>`;
  s += `<g filter="url(#wc)">${deer}${lion}${lamb}${rabbit(380, 960)}${rabbit(430, 975)}</g>`;
  // birds
  s += `<g stroke="#6a5a6a" stroke-width="4" fill="none" opacity=".7">${[[700, 220], [760, 250], [820, 210], [1460, 180], [1520, 200]].map(([x, y]) => `<path d="M${x - 16} ${y} q8 -10 16 0 q8 -10 16 0"/>`).join('')}</g>`;
  // ADAM — kneeling, tending a young tree; modest tunic; soft profile
  let a = `<g transform="translate(0 0)">`;
  a += `<path d="M1040 860 C1060 820 1180 812 1240 846 C1200 870 1080 876 1040 860Z" fill="#7a5638"/>`;  // fresh soil
  a += `<path d="M1120 842 C1122 790 1116 740 1126 690" stroke="#7a5a3a" stroke-width="9" fill="none"/>`;  // sapling
  a += `<path d="M1124 720 C1100 700 1084 702 1072 712 C1090 724 1108 726 1124 720Z M1126 700 C1150 680 1168 684 1178 692 C1160 706 1142 708 1126 700Z M1125 690 C1110 664 1116 648 1126 640 C1136 652 1136 670 1125 690Z" fill="#6fb05a"/>`;
  // back leg (knee down), front leg (knee up)
  a += `<path d="M1300 770 C1290 810 1280 836 1276 850 L1360 852 C1366 846 1360 840 1344 838 L1306 836 C1316 812 1326 790 1328 770Z" fill="#c98f66"/>`;
  a += `<path d="M1286 772 C1250 760 1218 756 1200 760 C1194 790 1190 820 1192 850 L1220 852 C1222 826 1224 800 1228 786 C1250 790 1270 794 1292 794Z" fill="#d6a07a"/>`;
  // tunic
  a += `<path d="M1330 790 C1340 740 1320 680 1270 640 C1250 630 1226 636 1214 650 C1212 700 1236 760 1250 800 C1280 806 1310 804 1330 790Z" fill="#c4945e"/>`;
  a += `<path d="M1232 720 C1262 730 1300 730 1326 720" stroke="#8a6040" stroke-width="7" fill="none"/>`;
  // arm reaching to the soil
  a += `<path d="M1238 664 C1214 690 1190 730 1170 770 C1162 786 1150 800 1140 820 L1160 830 C1174 808 1190 784 1200 768 C1218 736 1240 704 1258 680Z" fill="#d6a07a"/>`;
  a += `<path d="M1226 666 C1222 680 1236 694 1252 690 C1262 676 1252 660 1238 658Z" fill="#c4945e"/>`;
  a += `<ellipse cx="1146" cy="826" rx="16" ry="10" fill="#d6a07a"/>`;
  // head (profile, facing left), hair + beard
  a += `<path d="M1232 640 C1226 614 1240 590 1262 588 C1286 586 1296 606 1292 628 C1288 646 1270 654 1252 652 C1244 652 1236 648 1232 640Z" fill="#d6a07a"/>`;
  a += `<path d="M1230 628 l-8 6 l8 4" fill="#d6a07a"/>`;
  a += `<path d="M1244 590 C1262 576 1296 582 1300 608 C1302 626 1294 642 1288 650 C1286 630 1276 612 1262 604 C1254 600 1246 598 1244 590Z" fill="#4a2e1e"/>`;
  a += `<path d="M1236 640 C1240 660 1256 668 1272 662 C1282 656 1286 646 1286 640 C1272 648 1252 648 1236 640Z" fill="#4a2e1e"/>`;
  a += `<path d="M1246 620 q5 3 9 0" stroke="#5a3a28" stroke-width="2.5" fill="none"/>`;
  // warm rim light
  a += `<path d="M1262 590 C1286 586 1298 604 1296 624 M1320 690 C1334 730 1336 760 1330 790" stroke="#fff0c8" stroke-width="5" fill="none" opacity=".7"/>`;
  a += `</g>`;
  s += `<g filter="url(#wc)">${a}</g>`;
  // foreground flowers and grasses
  const r = R(77); let fg = '';
  for (let i = 0; i < 30; i++) { const x = r() * 1920, y = 980 + r() * 100; fg += `<path d="M${f1(x)} ${f1(y + 40)} q${f1((r() - .5) * 30)} -40 ${f1((r() - .5) * 20)} -80" stroke="#6fa45a" stroke-width="5" fill="none"/><circle cx="${f1(x)}" cy="${f1(y - 40)}" r="${f1(8 + r() * 6)}" fill="${['#f6a6c8', '#fff', '#ffd36a', '#b5a0e8'][i % 4]}"/>`; }
  s += `<g filter="url(#wc)" opacity=".95">${fg}</g>`;
  // paper grain + pigment blotches
  s += `<rect width="1920" height="1080" filter="url(#blotch)" style="mix-blend-mode:multiply" opacity=".55"/>`;
  s += `<rect width="1920" height="1080" filter="url(#paper)" style="mix-blend-mode:multiply" opacity=".35"/>`;
  return s;
};

// ───────── JERUSALEM (stained-glass plate) ─────────
RW.jerusalem = () => {
  const LEAD = '#1a1410', lw = 7;
  let s = `<defs><radialGradient id="glassHi" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient></defs>`;
  s += `<rect width="1920" height="1080" fill="#14100c"/>`;
  const pane = (d, c) => `<path d="${d}" fill="${c}" stroke="${LEAD}" stroke-width="${lw}"/><path d="${d}" fill="url(#glassHi)"/>`;
  // sky tessellation inside the arch
  const r = R(19);
  const arch = `M200 1080 V420 C200 120 560 -20 960 -20 C1360 -20 1720 120 1720 420 V1080Z`;
  s += `<clipPath id="archClip"><path d="${arch}"/></clipPath><g clip-path="url(#archClip)">`;
  const cols = ['#2a4f9a', '#3462b0', '#22427f', '#3f72c4', '#2c58a6'];
  const gx = 9, gy = 6, pts = [];
  for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) pts.push([200 + i * 1520 / gx + (i % gx ? (r() - .5) * 110 : 0), -20 + j * 640 / gy + (j % gy ? (r() - .5) * 70 : 0)]);
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    const a = pts[j * (gx + 1) + i], b = pts[j * (gx + 1) + i + 1], c = pts[(j + 1) * (gx + 1) + i + 1], d = pts[(j + 1) * (gx + 1) + i];
    if (r() > .5) { s += pane(`M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])} L${f1(c[0])} ${f1(c[1])}Z`, cols[Math.floor(r() * 5)]) + pane(`M${f1(a[0])} ${f1(a[1])} L${f1(c[0])} ${f1(c[1])} L${f1(d[0])} ${f1(d[1])}Z`, cols[Math.floor(r() * 5)]); }
    else { s += pane(`M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])} L${f1(d[0])} ${f1(d[1])}Z`, cols[Math.floor(r() * 5)]) + pane(`M${f1(b[0])} ${f1(b[1])} L${f1(c[0])} ${f1(c[1])} L${f1(d[0])} ${f1(d[1])}Z`, cols[Math.floor(r() * 5)]); }
  }
  // glory light from above
  for (let i = 0; i < 9; i++) { const a0 = Math.PI / 2 + (i - 4) * .17; s += pane(`M960 40 L${f1(960 + Math.cos(a0 - .06) * 760)} ${f1(40 + Math.sin(a0 - .06) * 760)} L${f1(960 + Math.cos(a0 + .06) * 760)} ${f1(40 + Math.sin(a0 + .06) * 760)}Z`, i % 2 ? '#f6d46a' : '#ffe9a0'); }
  s += pane('M880 40 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0', '#fff2b0');
  // city walls and towers of Jerusalem
  s += pane('M200 640 L200 520 L300 520 L300 470 L360 470 L360 520 L520 520 L520 560 L700 560 L700 500 L760 500 L760 560 L1160 560 L1160 500 L1220 500 L1220 560 L1400 560 L1400 520 L1560 520 L1560 470 L1620 470 L1620 520 L1720 520 L1720 640Z', '#c9a46a');
  // the city gate of David's Jerusalem (the temple was not yet built: these gifts are for it)
  s += pane('M900 560 V452 H1020 V560Z', '#c9a46a');
  s += pane('M930 560 V506 Q960 474 990 506 V560Z', '#5a3a22');
  [[826, 900], [1020, 1094]].forEach(([a, b]) => { s += pane(`M${a} 560 V404 H${b} V560Z`, '#d8b878'); for (let k = 0; k < 3; k++) { const x = a + 4 + k * ((b - a - 8) / 2.5); s += pane(`M${x} 404 V384 H${x + 18} V404Z`, '#d8b878'); } s += pane(`M${(a + b) / 2 - 9} 470 V440 Q${(a + b) / 2} 428 ${(a + b) / 2 + 9} 440 V470Z`, '#3a2a1a'); });
  s += pane('M1057 384 V330 M1057 330 L1092 342 L1057 354Z', '#c43b3b');
  // ground
  s += pane('M200 1080 V640 H1720 V1080Z', '#7a5a3a');
  s += pane('M200 820 C600 760 1300 760 1720 820 V1080 H200Z', '#8a6a44');
  // crowd (left and right) offering gifts
  const person = (x, y, k, robe, head, gift, flip = 1) => {
    let g = `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})">`;
    g += pane('M-40 0 L-30 -150 C-20 -180 20 -180 30 -150 L40 0Z', robe);
    g += pane('M-30 -150 C-26 -190 26 -190 30 -150 C20 -140 -20 -140 -30 -150Z', head);
    g += pane('M-18 -186 a22 26 0 1 0 44 0 a22 26 0 1 0 -44 0', '#d9a27a');
    g += pane('M24 -120 L70 -150 L76 -136 L34 -100Z', robe);
    if (gift === 'gold') g += pane('M60 -186 L96 -186 L90 -150 L66 -150Z', '#f2c23a');
    if (gift === 'silver') g += pane('M58 -180 C60 -200 96 -200 98 -180 L92 -150 L64 -150Z', '#d8dce2');
    if (gift === 'wood') g += pane('M44 -170 L112 -190 L116 -176 L48 -156Z', '#9a6a3a');
    if (gift === 'stone') g += pane('M78 -186 L94 -168 L78 -150 L62 -168Z', '#3aa07a');
    return g + `</g>`;
  };
  s += person(340, 960, 1.15, '#3f8a5a', '#2f6a48', 'gold') + person(470, 930, 1, '#b03a3a', '#8a2a2a', 'silver') + person(590, 980, 1.2, '#d0782e', '#a85a1e', 'wood');
  s += person(1580, 960, 1.15, '#2f8a8a', '#1f6a6a', 'stone', -1) + person(1450, 930, 1, '#8a4ab0', '#6a3490', 'gold', -1) + person(1330, 980, 1.2, '#4a7ac0', '#345aa0', 'silver', -1);
  // KING DAVID — old, gray-bearded, arms raised in prayer
  let d = `<g transform="translate(960 1000)">`;
  d += pane('M-110 0 L-80 -300 C-60 -350 60 -350 80 -300 L110 0Z', '#5a2f8a');
  d += pane('M-80 -300 C-60 -350 60 -350 80 -300 L60 -280 C40 -300 -40 -300 -60 -280Z', '#f2c23a');
  d += pane('M-14 -320 L14 -320 L30 0 L-30 0Z', '#f2c23a');
  d += pane('M-110 0 L-80 -300 L-60 -280 L-70 0Z', '#7a2f2f');
  d += pane('M110 0 L80 -300 L60 -280 L70 0Z', '#7a2f2f');
  // arms raised
  d += pane('M-70 -290 L-170 -440 L-140 -456 L-50 -320Z', '#5a2f8a');
  d += pane('M70 -290 L170 -440 L140 -456 L50 -320Z', '#5a2f8a');
  d += pane('M-176 -444 L-186 -490 L-160 -500 L-140 -458Z', '#d9a27a');
  d += pane('M176 -444 L186 -490 L160 -500 L140 -458Z', '#d9a27a');
  // head, gray beard, crown
  d += pane('M-46 -380 C-50 -440 50 -440 46 -380 C40 -350 -40 -350 -46 -380Z', '#d9a27a');
  d += pane('M-48 -380 C-50 -330 -20 -290 0 -284 C20 -290 50 -330 48 -380 C30 -360 -30 -360 -48 -380Z', '#dcdcd4');
  d += pane('M-50 -400 C-56 -440 -40 -460 -20 -456 L0 -470 L20 -456 C40 -460 56 -440 50 -400 C40 -420 -40 -420 -50 -400Z', '#c9c9c0');
  d += pane('M-44 -440 L-50 -490 L-24 -464 L0 -500 L24 -464 L50 -490 L44 -440Z', '#f2c23a');
  d += `<circle cx="0" cy="-470" r="8" fill="#c43b3b" stroke="${LEAD}" stroke-width="4"/>`;
  d += `</g>`;
  s += d;
  // the gathered offering: gold, silver, wood, precious stones
  const pile = (x, y, c1, c2, n, seed) => { const rr = R(seed); let g = ''; for (let i = 0; i < n; i++) { const px = x + (rr() - .5) * 220, py = y - rr() * 60 * (1 - Math.abs(px - x) / 120); g += pane(`M${f1(px - 26)} ${f1(py)} L${f1(px)} ${f1(py - 26)} L${f1(px + 26)} ${f1(py)} L${f1(px)} ${f1(py + 22)}Z`, i % 2 ? c1 : c2); } return g; };
  s += pile(700, 1040, '#f2c23a', '#ffe08a', 12, 3) + pile(1220, 1040, '#d8dce2', '#b8bec8', 12, 5);
  s += pane('M480 1080 L500 1020 L640 1004 L660 1064Z', '#9a6a3a') + pane('M500 1020 L520 970 L650 956 L640 1004Z', '#b07a44');
  [[1420, 1040, '#c43b5a'], [1460, 1050, '#3aa07a'], [1500, 1036, '#3a6ac0'], [1440, 1010, '#e8a03a'], [1480, 1016, '#8a4ab0']].forEach(([x, y, c]) => s += pane(`M${x - 22} ${y} L${x} ${y - 24} L${x + 22} ${y} L${x} ${y + 24}Z`, c));
  s += `</g>`;
  // window frame (stone) + arch lead
  s += `<path d="${arch}" fill="none" stroke="#5a4a3a" stroke-width="40"/><path d="${arch}" fill="none" stroke="#8a7a62" stroke-width="16"/><path d="M960 -20 V1080" stroke="${LEAD}" stroke-width="5" opacity=".25"/>`;
  s += `<rect width="1920" height="1080" filter="url(#paper)" style="mix-blend-mode:multiply" opacity=".18"/>`;
  return `<defs>${WC_DEFS}</defs>` + s;
};
// light streaming through the glass (live)
RW.glassLive = (t, k = 1) => {
  let s = `<rect width="1920" height="1080" fill="#ffe7a0" opacity="${f2((.05 + .03 * Math.sin(t * 1.3)) * k)}" style="mix-blend-mode:screen"/>`;
  for (let i = 0; i < 6; i++) { const x = 500 + i * 180 + Math.sin(t * .4 + i) * 30; s += `<path d="M${f1(x)} 0 L${f1(x + 90)} 0 L${f1(x + 260)} 1080 L${f1(x + 120)} 1080Z" fill="#fff4c8" opacity="${f2((.05 + .04 * Math.sin(t * .8 + i * 1.9)) * k)}"/>`; }
  return s;
};
// window closing like a flower in reverse: petals sweep in over the frame (p 0..1)
RW.petals = (p, cx = 960, cy = 540) => {
  if (p <= 0) return '';
  let s = '';
  for (let i = 0; i < 10; i++) {
    const a = i * 36, rot = a + lerp(35, 0, Ease.io(p));
    const len = lerp(400, 1400, Ease.io(p));
    s += `<g transform="translate(${cx} ${cy}) rotate(${f2(rot)})"><path d="M0 0 C${f1(len * .35)} ${f1(-len * .38)} ${f1(len * .9)} ${f1(-len * .25)} ${f1(len)} 0 C${f1(len * .9)} ${f1(len * .25)} ${f1(len * .35)} ${f1(len * .38)} 0 0Z" fill="${i % 2 ? '#f2c23a' : '#e8a83a'}" stroke="#c4892c" stroke-width="5" opacity="${f2(clamp(p * 3))}"/><path d="M0 0 L${f1(len * .9)} 0" stroke="#fff2b0" stroke-width="5" opacity=".6"/></g>`;
  }
  return s;
};
