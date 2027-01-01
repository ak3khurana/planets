// ============================================================================
//  scenes.js — backgrounds (pre-rendered parallax layers), shots, director
// ============================================================================
const TESTS = {};
const L = {}; // layers: {c: canvas, ox, oy, res, p}
function layer(name, x0, y0, w, h, p, res, fn) {
  const c = mk(w * res, h * res), x = c.getContext('2d'); x.scale(res, res); x.translate(-x0, -y0); fn(x);
  L[name] = { c, ox: x0, oy: y0, w, h, res, p };
}
// camera: C = {x, y, z} world point at screen centre; parallax p
function camT(C, p) { const z = C.z; return [z, 0, 0, z, 960 - (960 + (C.x - 960) * p) * z, 540 - (540 + (C.y - 540) * p) * z]; }
function applyCam(ctx, C, p) { ctx.setTransform(...camT(C, p)); }
function drawLayer(ctx, name, C, alpha = 1) {
  const l = L[name]; applyCam(ctx, C, l.p); ctx.globalAlpha = alpha;
  ctx.drawImage(l.c, l.ox, l.oy, l.w, l.h); ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
}
const rst = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
// keyframe helpers
function K(t, keys, fn = ease.io) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) { const u = fn(inv(t0, t1, t)); if (typeof a === 'number') return lerp(a, b, u);
      const o = {}; for (const k in b) o[k] = typeof b[k] === 'number' ? lerp(a[k] ?? b[k], b[k], u) : (u < .5 ? a[k] ?? b[k] : b[k]); for (const k in a) if (!(k in o)) o[k] = a[k]; return o; }
  }
  return keys[keys.length - 1][1];
}
const camK = (t, keys, fn) => K(t, keys, fn);
const SEED = { papa: 1.3, mama: 2.7, big: 4.1, little: 5.9, sister: 7.3, galileo: 3.3 };
// full behaviour wrapper: speech-driven mouth/nods/brows + blinks + idle sway
function P(ctx, key, t, o) {
  const sp = speech(key, t); const sd = SEED[key];
  const st = Object.assign({ t, seed: sd }, o);
  st.blink = Math.max(o.blink || 0, blinkAt(sd, t, o.blinks || []));
  st.mouth = sp.talking > .01 ? sp.mouth : (o.mouth || VIS.X);
  st.nod = (o.nod || 0) + sp.nod * (o.nodAmt ?? 1) + Math.sin(t * .9 + sd) * .15;
  st.brow = (o.brow || 0) + sp.brow * .9;
  st.tilt = (o.tilt || 0) + Math.sin(t * 1.9 + sd) * .025 * (sp.talking ? 1 : .5) + sp.env * .02;
  st.headDX = (o.headDX || 0) + Math.sin(t * 1.3 + sd * 2) * 1.5;
  if (o.look && sp.talking) st.look = [o.look[0] + Math.sin(t * 2.7 + sd) * .06, o.look[1]];
  drawPerson(ctx, key, st);
  return st;
}
// light/atmosphere helpers
function vignette(ctx, a = .55) { const g = ctx.createRadialGradient(960, 540, 380, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(5,3,20,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function grain(ctx, f, a = .085) { ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a; ctx.drawImage(TEX.grain[Math.floor(f / 2) % 3], 0, 0); ctx.restore(); }

// ============================================================================
//  TERRACE
// ============================================================================
function buildTerrace() {
  const r = RNG(2024);
  layer('tSky', -400, -1400, 2720, 2480, .15, 1, x => {
    const g = x.createLinearGradient(0, -1400, 0, 1080);
    g.addColorStop(0, '#060b22'); g.addColorStop(.45, '#0e1a45'); g.addColorStop(.72, '#1b2a62'); g.addColorStop(.82, '#3a3a78'); g.addColorStop(.9, '#5a4680'); g.addColorStop(1, '#3a3366');
    x.fillStyle = g; x.fillRect(-400, -1400, 2720, 2480);
    // milky way band
    x.save(); x.translate(960, -300); x.rotate(-.35);
    const mg = x.createLinearGradient(0, -260, 0, 260); mg.addColorStop(0, 'rgba(150,140,220,0)'); mg.addColorStop(.5, 'rgba(170,160,235,.16)'); mg.addColorStop(1, 'rgba(150,140,220,0)');
    x.fillStyle = mg; x.fillRect(-1900, -260, 3800, 520);
    for (let i = 0; i < 5200; i++) { const u = (r() - .5) * 3800, v = (r() + r() + r() - 1.5) * 200; x.fillStyle = `rgba(235,230,255,${r() * .5})`; x.fillRect(u, v, 1.3, 1.3); }
    x.restore();
    for (let i = 0; i < 2600; i++) { const px = -400 + r() * 2720, py = -1400 + Math.pow(r(), 1.3) * 2100; const s = r() < .04 ? 2.6 : 1 + r() * 1.2; x.fillStyle = `rgba(255,250,235,${.35 + r() * .6})`; x.beginPath(); x.arc(px, py, s * .6, 0, TAU); x.fill(); }
    // tiny 4-point stars
    for (let i = 0; i < 60; i++) star4(x, -400 + r() * 2720, -1400 + r() * 1900, 4 + r() * 6, '#fff4cf', .5 + r() * .4);
  });
  layer('tHills', -600, 380, 3120, 700, .35, 1, x => {
    const ridge = (y0, amp, f, ph, c1, c2, seed) => {
      x.beginPath(); x.moveTo(-600, 1080);
      for (let px = -600; px <= 2520; px += 20) x.lineTo(px, y0 + Math.sin(px * f + ph) * amp + Math.sin(px * f * 2.7 + ph * 2) * amp * .35);
      x.lineTo(2520, 1080); x.closePath(); x.fillStyle = c1; x.fill(); texturize(x, seed, .6);
      x.save(); x.clip(); stipple(x, -600, y0 - amp * 1.4, 3120, amp * 3, c2, 9000, 'up', RNG(seed * 7), 1.6); x.restore();
    };
    ridge(600, 34, .004, 1, '#2c3672', 'rgba(140,150,220,.35)', 1);
    // observatory hill
    x.beginPath(); x.moveTo(260, 700); x.bezierCurveTo(380, 560, 480, 520, 560, 518); x.bezierCurveTo(660, 520, 760, 560, 880, 700); x.closePath(); x.fillStyle = '#27326a'; x.fill(); texturize(x, 2, .6);
    ridge(655, 26, .006, 3, '#223063', 'rgba(130,140,210,.3)', 2);
    // observatory
    x.save(); x.translate(560, 522);
    x.fillStyle = '#c9c6dc'; x.fillRect(-46, -48, 92, 50); x.fillStyle = '#a9a6c4'; x.fillRect(12, -48, 34, 50);
    x.beginPath(); x.arc(0, -48, 48, Math.PI, 0); x.fillStyle = '#eceef8'; x.fill(); texturize(x, 0, .4);
    x.fillStyle = '#2a2d50'; x.save(); x.rotate(-.35); x.fillRect(-7, -98, 14, 52); x.restore();
    x.save(); x.rotate(-.55); x.fillStyle = '#c99a4a'; x.fillRect(-6, -118, 12, 52); x.restore();
    for (const wx of [-30, -8, 14]) { x.fillStyle = '#ffd27a'; x.fillRect(wx, -34, 10, 14); }
    x.fillStyle = '#b5b2cc'; x.fillRect(46, -26, 60, 28); x.fillStyle = '#ffd27a'; x.fillRect(60, -18, 9, 10); x.fillRect(80, -18, 9, 10);
    x.restore();
    // winding lantern path
    x.strokeStyle = 'rgba(230,210,170,.35)'; x.lineWidth = 5; x.beginPath(); x.moveTo(560, 530); x.bezierCurveTo(640, 580, 470, 610, 560, 650); x.bezierCurveTo(640, 680, 600, 700, 660, 720); x.stroke();
    for (let i = 0; i < 9; i++) { const u = i / 8; const px = lerp(570, 650, u) + Math.sin(u * 9) * 40, py = lerp(545, 715, u); glow(x, px, py, 14, '#ffc86a', .9); x.fillStyle = '#ffe3a0'; x.fillRect(px - 1.5, py - 1.5, 3, 3); }
    ridge(705, 22, .005, 5, '#1c2955', 'rgba(120,130,200,.28)', 3);
    // village lights right
    for (let i = 0; i < 26; i++) { const px = 1350 + r() * 900, py = 650 + r() * 60; x.fillStyle = '#1a2450'; x.fillRect(px - 10, py - 14, 22, 18); x.beginPath(); x.moveTo(px - 13, py - 14); x.lineTo(px + 1, py - 26); x.lineTo(px + 15, py - 14); x.fill(); if (r() < .7) { x.fillStyle = '#ffcf70'; x.fillRect(px - 3, py - 8, 5, 6); } }
    // small dome far right
    x.fillStyle = '#1e2a58'; x.beginPath(); x.arc(1980, 640, 34, Math.PI, 0); x.fill(); x.fillRect(1946, 640, 68, 40); x.fillRect(1976, 590, 8, 20);
    for (let i = 0; i < 30; i++) { const px = -500 + r() * 3000; chevronTree(x, px, 700 + r() * 20, 18 + r() * 14, 40 + r() * 40, '#1a3a44', '#2d5a5a', 3); }
  });
  layer('tTrees', -600, 520, 3120, 560, .6, 1, x => {
    const rr = RNG(55);
    for (let i = 0; i < 26; i++) { const px = -560 + i * 125 + rr() * 60, h = 170 + rr() * 150;
      if (rr() < .55) cypress(x, px, 810, 46 + rr() * 16, h, i % 2 ? '#1a4a44' : '#1d3f4f', 'rgba(120,180,160,.35)');
      else roundTree(x, px, 810, 50 + rr() * 26, 50 + rr() * 60, i % 2 ? '#214a3c' : '#2a3f5a', 'rgba(150,200,170,.45)', rr); }
    x.fillStyle = '#16303a'; x.beginPath(); x.moveTo(-600, 1080); for (let px = -600; px <= 2520; px += 30) x.lineTo(px, 790 + Math.sin(px * .02) * 10 + rr() * 8); x.lineTo(2520, 1080); x.fill();
  });
  layer('tTerrace', -300, 560, 2520, 540, 1, 1.25, x => {
    // floor with perspective tiles
    const fy = 792; const fg = x.createLinearGradient(0, fy, 0, 1100); fg.addColorStop(0, '#6f6284'); fg.addColorStop(1, '#8a7684');
    x.fillStyle = fg; x.fillRect(-300, fy, 2520, 310);
    x.beginPath(); x.rect(-300, fy, 2520, 310); texturize(x, 0, .7);
    const vx = 960, vy = 420;
    x.strokeStyle = 'rgba(40,30,60,.45)'; x.lineWidth = 2.5;
    for (let i = -14; i <= 14; i++) { const bx = 960 + i * 190; x.beginPath(); x.moveTo(lerp(vx, bx, (fy - vy) / (1100 - vy)), fy); x.lineTo(bx, 1100); x.stroke(); }
    const rows = [fy, 812, 838, 872, 916, 972, 1040, 1100];
    rows.forEach(y => { x.beginPath(); x.moveTo(-300, y); x.lineTo(2220, y); x.stroke(); });
    // diamond inlays at intersections
    for (let j = 1; j < rows.length - 1; j++) for (let i = -14; i <= 14; i++) {
      const y = rows[j], u = (y - vy) / (1100 - vy), px = lerp(vx, 960 + i * 190, u), s = 7 + u * 16;
      x.fillStyle = (i + j) % 2 ? 'rgba(170,80,60,.8)' : 'rgba(60,110,110,.8)'; poly(x, [[px, y - s * .5], [px + s, y], [px, y + s * .5], [px - s, y]]); x.fill();
    }
    // balustrade
    const by = 700;
    x.fillStyle = '#8e7e92'; x.fillRect(-300, by + 86, 2520, 12);
    for (let bx = -290; bx < 2220; bx += 44) {
      x.beginPath(); x.moveTo(bx - 9, by + 24); x.bezierCurveTo(bx - 20, by + 44, bx - 4, by + 56, bx - 12, by + 86); x.lineTo(bx + 12, by + 86); x.bezierCurveTo(bx + 4, by + 56, bx + 20, by + 44, bx + 9, by + 24); x.closePath();
      x.fillStyle = '#a896a4'; x.fill(); x.fillStyle = 'rgba(40,30,70,.3)'; x.fillRect(bx + 2, by + 24, 9, 62);
    }
    x.fillStyle = '#b8a6b2'; x.fillRect(-300, by, 2520, 26); x.beginPath(); x.rect(-300, by, 2520, 26); texturize(x, 1, .6);
    x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(-300, by, 2520, 5);
    for (const px of [140, 660, 1180, 1700]) {
      x.fillStyle = '#a99aa8'; x.fillRect(px - 34, by - 40, 68, 140); x.beginPath(); x.rect(px - 34, by - 40, 68, 140); texturize(x, 2, .6);
      x.fillStyle = '#c3b3bd'; x.fillRect(px - 42, by - 48, 84, 14);
      x.beginPath(); x.rect(px - 24, by - 20, 48, 48); fillPattern(x, 'diamond', ['#2d4f62', '#c06048', '#e8c36a']);
      // lantern body
      x.fillStyle = '#3a2a2a'; x.fillRect(px - 16, by - 60, 32, 12); x.fillRect(px - 3, by - 110, 6, 14);
      x.fillStyle = '#ffd98a'; poly(x, [[px - 18, by - 60], [px + 18, by - 60], [px + 14, by - 100], [px - 14, by - 100]]); x.fill();
      x.strokeStyle = '#3a2a2a'; x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(px, by - 60); x.lineTo(px, by - 100); x.stroke();
      x.fillStyle = '#3a2a2a'; poly(x, [[px - 22, by - 100], [px + 22, by - 100], [px, by - 122]]); x.fill();
    }
    // vegetable crate (left, near lamb)
    x.save(); x.translate(40, 1010);
    const veg = () => {
      // pumpkin
      x.save(); x.translate(-10, -70); for (let k = -2; k <= 2; k++) { x.fillStyle = k % 2 ? '#e07a2e' : '#ef8f3a'; x.beginPath(); x.ellipse(k * 16, 0, 26, 40, 0, 0, TAU); x.fill(); } x.fillStyle = '#4c6a2a'; x.fillRect(-4, -48, 8, 14); x.restore();
      // cabbages
      for (const [cx, cy, s] of [[70, -70, 1], [130, -62, .85]]) { x.save(); x.translate(cx, cy); x.scale(s, s); for (let k = 3; k >= 0; k--) { x.fillStyle = ['#cfe59a', '#a9d07a', '#86b85a', '#5f9a44'][k]; x.beginPath(); x.ellipse(0, 0, 18 + k * 10, 14 + k * 8, 0, 0, TAU); x.fill(); } x.strokeStyle = '#e9f5c8'; x.lineWidth = 2; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(k * 1.3) * 40, Math.sin(k * 1.3) * 26); x.stroke(); } x.restore(); }
      // eggplants
      for (const [cx, cy, a] of [[180, -64, .5], [200, -56, .9]]) { x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = '#5a2a6a'; x.beginPath(); x.ellipse(0, 0, 14, 34, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(-5, -8, 3, 12, 0, 0, TAU); x.fill(); x.fillStyle = '#4c7a3a'; poly(x, [[-12, -30], [12, -30], [0, -46]]); x.fill(); x.restore(); }
      // tomatoes
      for (const [cx, cy] of [[30, -40], [50, -34], [110, -36], [150, -30]]) { x.fillStyle = '#d63b2e'; x.beginPath(); x.arc(cx, cy, 13, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(cx - 4, cy - 4, 3.5, 0, TAU); x.fill(); star4(x, cx, cy - 11, 6, '#3f7a2a', 1, .3); }
      // carrots
      for (const [cx, a] of [[-50, -.5], [-38, -.2]]) { x.save(); x.translate(cx, -40); x.rotate(a); x.fillStyle = '#ee8a2a'; poly(x, [[-8, 0], [8, 0], [0, 60]]); x.fill(); x.fillStyle = '#5fa040'; poly(x, [[-6, 0], [-14, -26], [0, -8], [4, -30], [6, 0]]); x.fill(); x.restore(); }
    };
    veg();
    x.fillStyle = '#8a5a34'; x.fillRect(-80, -40, 320, 46); x.fillStyle = '#6e4426'; x.fillRect(-80, -40, 320, 8); x.fillRect(-80, -12, 320, 6);
    x.strokeStyle = '#5a3620'; x.lineWidth = 3; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(-80 + k * 64, -40); x.lineTo(-80 + k * 64, 6); x.stroke(); }
    x.restore();
    // left arch pillar with bougainvillea
    x.fillStyle = '#a9929e'; x.fillRect(-300, 560, 250, 240);
  });
  layer('tFG', -500, -700, 2920, 1780, 1.15, 1, x => {
    const rr = RNG(9);
    // right tree: trunk + branches + leaves with red flowers
    x.fillStyle = '#2a1e2c'; x.beginPath(); x.moveTo(1930, 1080); x.bezierCurveTo(1880, 700, 1930, 350, 1860, -60); x.lineTo(1990, -60); x.bezierCurveTo(2050, 350, 2020, 700, 2080, 1080); x.fill();
    x.strokeStyle = '#2a1e2c'; x.lineCap = 'round';
    const br = (x0, y0, x1, y1, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 40, x1, y1); x.stroke(); };
    br(1900, 80, 1500, -40, 26); br(1880, 260, 1560, 180, 18); br(1700, 10, 1380, -120, 12); br(1890, -200, 1560, -330, 20);
    for (let i = 0; i < 260; i++) { const a = rr(); const px = 1350 + rr() * 700, py = -420 + rr() * 720; if (px < 1400 && py > 150) continue;
      leaf(x, px, py, 40 + rr() * 30, 12 + rr() * 6, rr() * TAU, ['#1f4d3a', '#2a6a45', '#3e8a4e', '#173c30'][i % 4], 'rgba(200,240,190,.3)'); }
    for (let i = 0; i < 46; i++) { const px = 1380 + rr() * 640, py = -380 + rr() * 640; if (px < 1420 && py > 120) continue; flower(x, px, py, 9 + rr() * 7, rr() < .5 ? '#e0453e' : '#ee6a4a', '#ffd36a', rr() * TAU); }
    // left bougainvillea arch
    x.fillStyle = '#9d8896'; x.beginPath(); x.moveTo(-500, 1080); x.lineTo(-500, -100); x.lineTo(-250, -100); x.quadraticCurveTo(-200, 300, -250, 1080); x.fill(); texturize(x, 1, .5);
    x.save(); x.beginPath(); x.rect(-500, -100, 250, 1180); x.clip(); x.beginPath(); x.rect(-470, 100, 200, 900); fillPattern(x, 'diamond', ['#8a7484', '#a35040', '#d8b060']); x.restore();
    for (let i = 0; i < 180; i++) { const px = -420 + rr() * 330, py = -150 + rr() * 1000; leaf(x, px, py, 30 + rr() * 20, 10, rr() * TAU, ['#1f5a3a', '#2f7a45'][i % 2], null); }
    for (let i = 0; i < 90; i++) { const px = -400 + rr() * 330, py = -120 + rr() * 900; flower(x, px, py, 8 + rr() * 6, ['#c2307a', '#e04a8a', '#a8286a'][i % 3], '#ffe6a0', rr() * TAU); }
    // foreground pots
    const pot = (px, py, s, fn) => { x.save(); x.translate(px, py); x.scale(s, s); fn(); x.fillStyle = '#b35a3a'; poly(x, [[-70, -70], [70, -70], [54, 20], [-54, 20]]); x.fill(); x.beginPath(); poly(x, [[-70, -70], [70, -70], [54, 20], [-54, 20]]); texturize(x, 2, .8); x.fillStyle = '#c86a44'; x.fillRect(-78, -84, 156, 18); x.beginPath(); x.rect(-60, -50, 120, 30); fillPattern(x, 'zigzag', ['#b35a3a', '#f1c670']); x.restore(); };
    pot(-120, 1080, 1.3, () => { for (let i = 0; i < 30; i++) leaf(x, (rr() - .5) * 60, -80, 60 + rr() * 50, 14, -Math.PI / 2 + (rr() - .5) * 2.2, ['#2c6a3e', '#3c8a4a'][i % 2], 'rgba(220,255,200,.35)'); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (rr() - .5) * 1.8; const d = 70 + rr() * 50; x.fillStyle = '#f29a2a'; x.beginPath(); x.arc(Math.cos(a) * d, -80 + Math.sin(a) * d, 14, 0, TAU); x.fill(); x.fillStyle = '#f7c04a'; x.beginPath(); x.arc(Math.cos(a) * d, -80 + Math.sin(a) * d, 7, 0, TAU); x.fill(); } });
    pot(2160, 1090, 1.4, () => { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .28; leaf(x, 0, -80, 150 + rr() * 60, 36, a, ['#24603c', '#34804a'][i % 2], 'rgba(220,255,200,.35)'); } });
  });
}
function terraceSky(ctx, C, t, o = {}) {
  drawLayer(ctx, 'tSky', C);
  // twinkling stars (scintillation)
  applyCam(ctx, C, .15); const r = RNG(404);
  for (let i = 0; i < 70; i++) { const px = -300 + r() * 2500, py = -1300 + r() * 1850, ph = r() * TAU, sp = 1.5 + r() * 3, s = 3 + r() * 7;
    const a = .45 + .55 * Math.pow(Math.max(0, Math.sin(t * sp + ph)), 3); star4(ctx, px, py, s * (.6 + a * .5), '#fff8dc', a); }
  rst(ctx);
  // moon
  const mo = Object.assign({ x: 1240, y: 190, r: 110, phase: .17, ang: .5, es: .12, outline: 0 }, o.moon || {});
  if (mo.screen) { rst(ctx); } else applyCam(ctx, C, .2);
  drawMoon(ctx, mo.x, mo.y, mo.r, mo.phase, mo.ang, { earthshine: mo.es, outline: mo.outline, t, dark: mo.dark });
  rst(ctx);
  // drifting spiral clouds
  applyCam(ctx, C, .26);
  const cl = o.clouds || [[-200, 120, 7, .9], [900, -160, 5, .75], [1500, 420, 6, .7], [200, -520, 5, .7], [1100, -760, 6, .6]];
  for (const [cx, cy, n, s] of cl) spiralCloud(ctx, ((cx + t * 14 + 600) % 2600) - 600, cy, n * 60, s, '#c8c6e8', .35);
  rst(ctx);
}
function terraceEnv(ctx, C, t, o = {}) {
  terraceSky(ctx, C, t, o);
  drawLayer(ctx, 'tHills', C); drawLayer(ctx, 'tTrees', C); drawLayer(ctx, 'tTerrace', C);
  // lantern glows (flicker)
  applyCam(ctx, C, 1);
  ctx.globalCompositeOperation = 'lighter';
  for (const [i, px] of [140, 660, 1180, 1700].entries()) { const fl = .8 + .2 * fbm(t * 3 + i * 10); glow(ctx, px, 620, 150 * fl, '#ffb04a', .28 * fl); glow(ctx, px, 620, 40, '#fff0c0', .5); }
  ctx.globalCompositeOperation = 'source-over';
  // moths orbiting the lantern (phototaxis)
  for (let k = 0; k < 3; k++) { const a = t * (2.2 + k * .7) + k * 2, rr = 34 + 10 * Math.sin(t * 3 + k);
    const mx = 660 + Math.cos(a) * rr, my = 612 + Math.sin(a * 1.3) * rr * .6; const fl = Math.sin(t * 40 + k) * .8;
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(mx - 4, my, 5, 3 * Math.abs(fl) + 1, .5, 0, TAU); ctx.ellipse(mx + 4, my, 5, 3 * Math.abs(fl) + 1, -.5, 0, TAU); ctx.fill(); }
  rst(ctx);
}
function fireflies(ctx, C, t, n, area, rise = 0, tRise = 99) {
  applyCam(ctx, C, 1); ctx.globalCompositeOperation = 'lighter';
  const r = RNG(808);
  for (let i = 0; i < n; i++) {
    const bx = area[0] + r() * area[2], by = area[1] + r() * area[3], ph = r() * 100, fr = .6 + r() * 1.5;
    let x = bx + fbm(t * .4 * fr + ph) * 60, y = by + fbm(t * .35 * fr + ph + 50) * 40;
    const k = clamp((t - tRise - r() * .6) / 2.4); if (rise && k > 0) { const e = ease.io(k); y -= e * (600 + r() * 900) * rise; x += fbm(ph + t) * 120 * e; }
    const pulse = Math.pow(Math.max(0, Math.sin(t * (2 + r() * 2) + ph)), 2) * .8 + .2 + (k > 0 ? .5 : 0);
    glow(ctx, x, y, 26, '#d8ff7a', .5 * pulse); glow(ctx, x, y, 7, '#fbffd0', .9 * pulse);
  }
  ctx.globalCompositeOperation = 'source-over'; rst(ctx);
}

// ============================================================================
//  STUDY
// ============================================================================
function buildStudy() {
  const r = RNG(77);
  layer('sWin', 1100, 0, 900, 800, .5, 1, x => {
    const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, '#0b1538'); g.addColorStop(.7, '#22306a'); g.addColorStop(1, '#4a3f7a');
    x.fillStyle = g; x.fillRect(1100, 0, 900, 800);
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,250,230,${r() * .8})`; x.fillRect(1100 + r() * 900, r() * 560, 1.6, 1.6); }
    for (let i = 0; i < 10; i++) star4(x, 1120 + r() * 860, 20 + r() * 480, 5 + r() * 5, '#fff2c4', .8);
    drawMoon(x, 1660, 230, 62, .17, .5, { earthshine: .12 });
    x.fillStyle = '#1c2656'; x.beginPath(); x.moveTo(1100, 800); for (let px = 1100; px <= 2000; px += 20) x.lineTo(px, 560 + Math.sin(px * .01) * 30); x.lineTo(2000, 800); x.fill();
    x.fillStyle = '#14203f'; x.beginPath(); x.moveTo(1100, 800); for (let px = 1100; px <= 2000; px += 20) x.lineTo(px, 620 + Math.sin(px * .017 + 2) * 20); x.lineTo(2000, 800); x.fill();
    for (let i = 0; i < 8; i++) cypress(x, 1150 + i * 110 + r() * 40, 640, 26, 90 + r() * 80, '#13302f', 'rgba(120,170,150,.3)');
    x.fillStyle = '#c9c6dc'; x.beginPath(); x.arc(1360, 560, 18, Math.PI, 0); x.fill();
  });
  layer('sWall', -300, -200, 2520, 1400, .85, 1.15, x => {
    x.fillStyle = '#23305a'; x.fillRect(-300, -200, 2520, 1400); x.beginPath(); x.rect(-300, -200, 2520, 1400); texturize(x, 0, .8);
    x.strokeStyle = 'rgba(255,255,255,.03)'; x.lineWidth = 14; for (let px = -300; px < 2220; px += 60) { x.beginPath(); x.moveTo(px, -200); x.lineTo(px, 700); x.stroke(); }
    // ceiling beams
    x.fillStyle = '#4a2f2a'; x.fillRect(-300, -200, 2520, 120); x.fillStyle = '#5c3a30';
    for (const [a, b] of [[-200, 500], [700, 1300], [1500, 2100]]) { x.beginPath(); x.moveTo(a, -80); x.quadraticCurveTo((a + b) / 2, 80, b, -80); x.lineTo(b, -60); x.quadraticCurveTo((a + b) / 2, 110, a, -60); x.fill(); }
    // greek key frieze
    x.beginPath(); x.rect(-300, -80, 2520, 40); fillPattern(x, 'greekKey', ['#1b2548', '#d9a94a'], new DOMMatrix().scale(1));
    // moon-phase mural arc
    for (let i = 0; i < 9; i++) { const u = i / 8, px = 160 + u * 820, py = 120 - Math.sin(u * Math.PI) * 70;
      drawMoon(x, px, py, 30, u * .5 + .02, 0, { halo: false, dark: .6 }); }
    x.strokeStyle = 'rgba(217,169,74,.5)'; x.setLineDash([6, 10]); x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; const px = 160 + u * 820, py = 120 - Math.sin(u * Math.PI) * 70; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.setLineDash([]);
    // compass-star medallion
    x.save(); x.translate(110, 420); x.strokeStyle = '#d9a94a'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 130, 0, TAU); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 112, 0, TAU); x.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.fillStyle = i % 2 ? '#b8862e' : '#e8c36a'; poly(x, [[0, 0], [Math.cos(a - .18) * 30, Math.sin(a - .18) * 30], [Math.cos(a) * (i % 2 ? 80 : 110), Math.sin(a) * (i % 2 ? 80 : 110)], [Math.cos(a + .18) * 30, Math.sin(a + .18) * 30]]); x.fill(); }
    x.restore();
    // shelves
    for (let s = 0; s < 3; s++) { const sy = 330 + s * 135; x.fillStyle = '#6a4030'; x.fillRect(330, sy, 700, 16); x.fillStyle = '#4a2a22'; x.fillRect(330, sy + 16, 700, 8);
      let bx = 350; const rr = RNG(30 + s);
      while (bx < 1000) { const bw = 16 + rr() * 22, bh = 70 + rr() * 45; if (s === 0 && bx > 760 && bx < 900) { bx += 150; continue; } if (s === 1 && bx > 560 && bx < 700) { bx += 150; continue; }
        const col = ['#a8383a', '#2f6a6a', '#e0a83a', '#5a3a7a', '#3a5a8a', '#c0603a', '#7a8a3a'][Math.floor(rr() * 7)];
        x.fillStyle = col; const tilt = rr() < .1 ? .12 : 0; x.save(); x.translate(bx, sy); x.rotate(tilt); x.fillRect(0, -bh, bw, bh); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(3, -bh + 10, bw - 6, 4); x.fillRect(3, -20, bw - 6, 4); x.restore(); bx += bw + 2; }
    }
    // globe on shelf 2 gap
    x.save(); x.translate(630, 465 - 60); x.fillStyle = '#6a4030'; x.fillRect(-20, 48, 40, 12); x.fillRect(-4, 30, 8, 20);
    x.beginPath(); x.arc(0, 0, 44, 0, TAU); x.fillStyle = '#3a7a8a'; x.fill(); x.save(); x.clip(); x.fillStyle = '#d9b860'; for (const [a, b, c, d] of [[-20, -10, 18, 26], [14, 8, 14, 20], [-6, 24, 10, 8]]) { x.beginPath(); x.ellipse(a, b, c, d, .4, 0, TAU); x.fill(); } x.restore();
    x.strokeStyle = '#d9a94a'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 52, -2.4, .8); x.stroke(); x.restore();
    // hourglass + scrolls on shelf 3
    x.save(); x.translate(470, 600 - 2); x.fillStyle = '#6a4030'; x.fillRect(-22, -86, 44, 8); x.fillRect(-22, -8, 44, 8); x.fillStyle = 'rgba(220,230,255,.5)'; poly(x, [[-16, -78], [16, -78], [2, -46], [16, -8], [-16, -8], [-2, -46]]); x.fill(); x.fillStyle = '#e8c36a'; poly(x, [[-12, -8], [12, -8], [0, -26]]); x.fill(); x.restore();
    for (let i = 0; i < 3; i++) { x.fillStyle = '#efe0c0'; x.beginPath(); x.roundRect(880 + i * 8, 540 + i * 18, 110, 20, 10); x.fill(); x.fillStyle = '#c9a060'; x.beginPath(); x.arc(990 + i * 8, 550 + i * 18, 10, 0, TAU); x.fill(); }
    // arched window frame (cut out pane)
    const wx0 = 1300, wx1 = 1800, wy0 = 120, wy1 = 690, wm = (wx0 + wx1) / 2;
    const arch = (inset) => { x.beginPath(); x.moveTo(wx0 + inset, wy1 - inset); x.lineTo(wx0 + inset, wy0 + 200); x.quadraticCurveTo(wx0 + inset, wy0 + inset, wm, wy0 + inset - 20); x.quadraticCurveTo(wx1 - inset, wy0 + inset, wx1 - inset, wy0 + 200); x.lineTo(wx1 - inset, wy1 - inset); x.closePath(); };
    arch(-44); x.fillStyle = '#5a3a2e'; x.fill();
    arch(-44); x.save(); x.clip(); const rr = RNG(3);
    for (let i = 0; i < 160; i++) { const a = i / 160; x.fillStyle = ['#c0503a', '#e0b050', '#2f6a6a', '#f0e0c0'][i % 4]; const px = wx0 - 44 + rr() * 590, py = wy0 - 60 + rr() * 660; poly(x, [[px, py], [px + 24, py + 12], [px + 4, py + 28]]); x.fill(); }
    x.restore();
    arch(0); x.save(); x.globalCompositeOperation = 'destination-out'; x.fill(); x.restore();
    // mullions
    x.strokeStyle = '#3a2620'; x.lineWidth = 12; x.beginPath(); x.moveTo(wm, wy0 - 10); x.lineTo(wm, wy1); x.moveTo(wx0, 420); x.lineTo(wx1, 420); x.stroke();
    x.lineWidth = 8; x.beginPath(); x.moveTo(wx0 + 125, 160); x.lineTo(wx0 + 125, wy1); x.moveTo(wx1 - 125, 160); x.lineTo(wx1 - 125, wy1); x.stroke();
    x.fillStyle = '#6a4434'; x.fillRect(wx0 - 60, wy1, wx1 - wx0 + 120, 26);
    // dado tiles
    x.beginPath(); x.rect(-300, 700, 2520, 200); fillPattern(x, 'diamond', ['#2a3a62', '#b8553e', '#e8c36a'], new DOMMatrix().scale(2.2));
    x.fillStyle = '#5c3a30'; x.fillRect(-300, 690, 2520, 14); x.fillRect(-300, 895, 2520, 12);
    x.fillStyle = '#6a4434'; x.fillRect(-300, 905, 2520, 300); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 3; for (let px = -300; px < 2220; px += 140) { x.beginPath(); x.moveTo(px, 905); x.lineTo(px - 60, 1200); x.stroke(); }
  });
  layer('sTable', -300, 860, 2520, 340, 1.1, 1, x => {
    x.fillStyle = '#5a3426'; x.fillRect(-300, 900, 2520, 40);
    x.beginPath(); x.rect(-300, 930, 2520, 280); fillPattern(x, 'diamond', ['#a52f32', '#e6b24a', '#2a4a5a'], new DOMMatrix().scale(1.4));
    x.beginPath(); x.rect(-300, 930, 2520, 280); texturize(x, 1, .7);
    x.beginPath(); x.rect(-300, 930, 2520, 34); fillPattern(x, 'zigzag', ['#7a1f2a', '#f1d08a']);
    x.beginPath(); x.rect(-300, 1040, 2520, 30); fillPattern(x, 'zigzag', ['#7a1f2a', '#f1d08a']);
    x.fillStyle = 'rgba(255,220,160,.18)'; x.fillRect(-300, 900, 2520, 6);
    // props on the table
    x.fillStyle = '#2f5a6a'; x.fillRect(150, 840, 60, 64); x.beginPath(); x.rect(150, 840, 60, 64); fillPattern(x, 'zigzag', ['#2f5a6a', '#e8c36a']);
    for (let i = 0; i < 5; i++) { x.save(); x.translate(165 + i * 8, 842); x.rotate(-.3 + i * .15); x.fillStyle = ['#e8c36a', '#c0503a', '#4a8a5a', '#3a5a9a', '#e8c36a'][i]; x.fillRect(-3, -70, 6, 70); x.fillStyle = '#f4d7b0'; poly(x, [[-3, -70], [3, -70], [0, -82]]); x.fill(); x.restore(); }
    for (let i = 0; i < 3; i++) { x.fillStyle = ['#7a2f3c', '#2f5a4a', '#e0a83a'][i]; x.fillRect(1740 - i * 6, 880 - i * 22, 170, 22); x.fillStyle = '#f7efdc'; x.fillRect(1744 - i * 6, 884 - i * 22, 160, 4); }
  });
}
function lanternHang(ctx, C, t, x0, lit) {
  applyCam(ctx, C, .92);
  const th = .06 * Math.cos(t * Math.sqrt(9.8 / 1.6)) ; // pendulum
  ctx.save(); ctx.translate(x0, -120); ctx.rotate(th);
  ctx.strokeStyle = '#2a1a16'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 190); ctx.stroke();
  ctx.translate(0, 230);
  if (lit > 0) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, 0, 0, 380, '#ffb85a', .45 * lit); glow(ctx, 0, 0, 90, '#fff0c0', .6 * lit); ctx.globalCompositeOperation = 'source-over'; }
  const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = i % 2 ? 24 : 48; pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 1.1]); }
  poly(ctx, pts); ctx.fillStyle = lit > .3 ? '#ffd98a' : '#8a7a6a'; ctx.fill(); ctx.strokeStyle = '#4a2e1e'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(160,60,40,.5)'; for (let i = 0; i < 16; i += 2) { poly(ctx, [[0, 0], pts[i], pts[(i + 1) % 16]]); ctx.fill(); }
  ctx.restore(); rst(ctx);
}
function armillary(ctx, C, t, px, py, s) {
  applyCam(ctx, C, .85); ctx.save(); ctx.translate(px, py);
  ctx.fillStyle = '#6a4030'; ctx.fillRect(-26 * s, 56 * s, 52 * s, 10 * s); ctx.fillRect(-4 * s, 30 * s, 8 * s, 28 * s);
  ctx.strokeStyle = '#d9a94a'; ctx.lineWidth = 3.5 * s;
  for (let i = 0; i < 4; i++) { const a = t * .6 + i * Math.PI / 4; ctx.beginPath(); ctx.ellipse(0, 0, 44 * s * Math.abs(Math.cos(a)) + 2, 44 * s, 0, 0, TAU); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 44 * s, 12 * s, -.35, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#e8c36a'; ctx.beginPath(); ctx.arc(0, 0, 9 * s, 0, TAU); ctx.fill();
  ctx.restore(); rst(ctx);
}
function studyEnv(ctx, C, t, lampLit) {
  drawLayer(ctx, 'sWin', C); drawLayer(ctx, 'sWall', C);
  armillary(ctx, C, t, 800, 392, 1.1);
  lanternHang(ctx, C, t, 960, lampLit);
}

// ============================================================================
//  GALILEO (Padua, 1610) — book-style vignette
// ============================================================================
function buildGalileo() {
  const r = RNG(1610);
  layer('gSky', -300, -300, 2520, 1500, .2, 1, x => {
    const g = x.createLinearGradient(0, -300, 0, 1000); g.addColorStop(0, '#0c1d36'); g.addColorStop(.45, '#17455a'); g.addColorStop(.7, '#2f7474'); g.addColorStop(.84, '#d88a54'); g.addColorStop(1, '#f0b060');
    x.fillStyle = g; x.fillRect(-300, -300, 2520, 1500); x.beginPath(); x.rect(-300, -300, 2520, 1500); texturize(x, 0, .8);
    for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(255,250,230,${r() * .7})`; x.fillRect(-300 + r() * 2520, -300 + Math.pow(r(), 1.5) * 900, 1.6, 1.6); }
    for (let i = 0; i < 8; i++) spiralCloud(x, -200 + r() * 2300, 120 + r() * 500, 300 + r() * 300, .7 + r() * .5, '#f4e8d0', .5);
  });
  layer('gCity', -300, 420, 2520, 700, .5, 1, x => {
    const rr = RNG(7);
    const cols = ['#e0653e', '#2f6a6a', '#e8b84a', '#f0e2c4', '#3a4a6a', '#c0403a', '#6a8a5a'];
    const bld = (bx, by, w, h, c, roof) => {
      x.fillStyle = c; x.fillRect(bx, by - h, w, h); x.beginPath(); x.rect(bx, by - h, w, h); texturize(x, Math.floor(rr() * 3), .8);
      x.fillStyle = 'rgba(20,20,40,.35)'; x.fillRect(bx + w * .7, by - h, w * .3, h);
      const wc = rr() < .5 ? '#ffd27a' : 'rgba(20,20,40,.55)';
      for (let yy = by - h + 14; yy < by - 20; yy += 26) for (let xx = bx + 8; xx < bx + w - 14; xx += 18) { x.fillStyle = rr() < .35 ? '#ffd27a' : 'rgba(20,20,40,.5)'; x.beginPath(); x.roundRect(xx, yy, 8, 14, [4, 4, 0, 0]); x.fill(); }
      if (roof === 'dome') { x.fillStyle = rr() < .5 ? '#e8b84a' : '#3a6a7a'; x.beginPath(); x.arc(bx + w / 2, by - h, w / 2, Math.PI, 0); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 2; for (let k = 1; k < 5; k++) { x.beginPath(); x.ellipse(bx + w / 2, by - h, w / 2 * k / 5, w / 2, 0, Math.PI, 0); x.stroke(); } x.fillStyle = '#2a2a3a'; x.fillRect(bx + w / 2 - 2, by - h - w / 2 - 18, 4, 18); x.beginPath(); x.arc(bx + w / 2, by - h - w / 2 - 20, 5, 0, TAU); x.fill(); }
      else if (roof === 'gable') { x.fillStyle = rr() < .5 ? '#c0403a' : '#e0653e'; poly(x, [[bx - 6, by - h], [bx + w / 2, by - h - w * .45], [bx + w + 6, by - h]]); x.fill(); x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 2; for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(bx + w * k / 6, by - h); x.lineTo(bx + w / 2, by - h - w * .45); x.stroke(); } }
      else if (roof === 'tower') { x.fillStyle = '#c0403a'; poly(x, [[bx - 4, by - h], [bx + w / 2, by - h - w * 1.6], [bx + w + 4, by - h]]); x.fill(); }
    };
    for (let i = 0; i < 34; i++) { const w = 60 + rr() * 110, h = 120 + rr() * 220, bx = -300 + i * 76 + rr() * 30; bld(bx, 1000 - rr() * 60, w, h, cols[i % cols.length], ['dome', 'gable', 'gable', 'tower', 'flat'][Math.floor(rr() * 5)]); }
    for (let i = 0; i < 14; i++) roundTree(x, -280 + rr() * 2500, 1000, 26 + rr() * 16, 40, '#3a6a5a', 'rgba(220,240,180,.5)', rr);
    // campanile
    bld(1280, 980, 90, 480, '#e8d8b8', 'tower'); bld(1600, 990, 240, 260, '#2f6a6a', 'dome');
  });
  layer('gBalc', -200, 560, 2320, 620, 1, 1, x => {
    x.fillStyle = '#b89a78'; x.fillRect(-200, 860, 1400, 320); x.beginPath(); x.rect(-200, 860, 1400, 320); texturize(x, 1, .8);
    x.beginPath(); x.rect(-200, 900, 1400, 56); fillPattern(x, 'greekKey', ['#8a6a4a', '#f0e0c0']);
    x.fillStyle = '#d4b894'; x.fillRect(-200, 846, 1420, 22);
    // little table with manuscript, quill & astrolabe
    x.fillStyle = '#5a3426'; x.fillRect(760, 780, 200, 18); x.fillRect(780, 798, 12, 64); x.fillRect(928, 798, 12, 64);
    x.fillStyle = '#f2e6c8'; x.save(); x.translate(820, 776); x.rotate(-.08); x.fillRect(-30, -10, 110, 12);
    x.strokeStyle = '#6a4a3a'; x.lineWidth = 1.5; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-24, -7 + k * 2.2); x.lineTo(70, -7 + k * 2.2); x.stroke(); } x.restore();
    x.strokeStyle = '#f4f0e8'; x.lineWidth = 3; x.beginPath(); x.moveTo(900, 770); x.quadraticCurveTo(930, 720, 960, 700); x.stroke();
    x.save(); x.translate(880, 750); x.strokeStyle = '#d9a94a'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 26, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-26, 0); x.lineTo(26, 0); x.moveTo(0, -26); x.lineTo(0, 26); x.stroke(); x.restore();
  });
}
// Venus phases as Galileo saw them: small & nearly full when far, large crescent when near
function venusSeq(ctx, t, t0, cx, cy) {
  const N = 5, ga = ctx.globalAlpha; if (ga <= 0) return;
  for (let i = 0; i < N; i++) {
    const k = ease.back(inv(t0 + i * .32, t0 + i * .32 + .4, t)); if (k <= 0) continue;
    const u = i / (N - 1); const frac = lerp(.95, .12, u), rad = lerp(16, 52, u);
    const px = cx + i * 150, py = cy + Math.sin(u * Math.PI) * -40;
    ctx.save(); ctx.globalAlpha = clamp(k) * ga;
    glow(ctx, px, py, rad * 2.6, '#fff2c4', .35);
    litBall(ctx, px, py, rad * k, Math.PI * .85, frac, { lit: '#fff6dc', litEdge: '#f0d8a0', dark: 'rgba(30,50,70,.5)' });
    ctx.restore();
  }
}

// ============================================================================
//  HELIOCENTRIC DIAGRAM (Kepler's 3rd law speeds)
// ============================================================================
function solarSystem(ctx, t, cx, cy, s, alpha, speed) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); ctx.scale(s, s);
  const planets = [['Mercury', 90, '#b8a89a', 8], ['Venus', 140, '#f0d090', 13], ['Earth', 200, '#4a8ad0', 14], ['Mars', 265, '#d0603a', 11], ['Jupiter', 370, '#d9a878', 26]];
  ctx.setLineDash([6, 9]); ctx.lineWidth = 2;
  for (const [, a] of planets) { ctx.strokeStyle = 'rgba(255,235,190,.4)'; ctx.beginPath(); ctx.ellipse(0, 0, a, a * .42, 0, 0, TAU); ctx.stroke(); }
  ctx.setLineDash([]);
  sunburst(ctx, 0, 0, 62, t, {});
  planets.forEach(([n, a, c, r], i) => {
    const w = speed * Math.pow(200 / a, 1.5); const ang = t * w + i * 1.7;
    const px = Math.cos(ang) * a, py = Math.sin(ang) * a * .42;
    glow(ctx, px, py, r * 2.6, c, .35);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,30,.35)'; ctx.beginPath(); ctx.arc(px, py, r, ang - Math.PI / 2 + Math.PI, ang + Math.PI / 2 + Math.PI); ctx.fill();
    if (n === 'Earth') { const ma = t * w * 6; ctx.fillStyle = '#eee8d8'; ctx.beginPath(); ctx.arc(px + Math.cos(ma) * 26, py + Math.sin(ma) * 11, 5, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a9a5a'; ctx.beginPath(); ctx.ellipse(px - 3, py - 2, 6, 4, .5, 0, TAU); ctx.fill(); }
    if (n === 'Jupiter') { ctx.strokeStyle = 'rgba(140,90,60,.7)'; ctx.lineWidth = 3; for (const dy of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(px - r + 3, py + dy); ctx.lineTo(px + r - 3, py + dy); ctx.stroke(); } }
    ctx.font = '700 17px Cinzel'; ctx.fillStyle = 'rgba(255,240,210,.85)'; ctx.textAlign = 'center'; ctx.fillText(n.toUpperCase(), px, py + r + 24);
  });
  ctx.restore();
}
