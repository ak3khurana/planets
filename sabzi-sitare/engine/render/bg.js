// Backgrounds. Static layers are cached to offscreen canvases; only moving parts are drawn per frame.
const C = require('./core');
const { W, H, createCanvas, ellipse, rrect, star, rgba, shade, mix, rand } = C;
const { leaf, linGrad } = require('./chars');

const cache = {};
function cached(key, fn) {
  if (!cache[key]) { const cv = createCanvas(W, H); fn(cv.getContext('2d')); cache[key] = cv; }
  return cache[key];
}

// ------------------------------------------------------------------ garden
function cloud(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  for (const [cx, cy, r] of [[-70, 10, 45], [-20, -20, 60], [40, -5, 50], [85, 15, 38], [10, 20, 50]]) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); }
  ctx.fill();
  ctx.fillStyle = 'rgba(180,215,240,0.35)'; ellipse(ctx, 5, 45, 110, 14); ctx.fill();
  ctx.restore();
}
function flower(ctx, x, y, r, col, sway = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sway, -r * 1.5, sway * 1.5, -r * 3); ctx.stroke();
  ctx.translate(sway * 1.5, -r * 3);
  ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ellipse(ctx, Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * 0.6, r * 0.6); ctx.fill(); }
  ctx.fillStyle = '#ffeb3b'; ellipse(ctx, 0, 0, r * 0.45, r * 0.45); ctx.fill();
  ctx.restore();
}
function gardenStatic(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 700);
  sky.addColorStop(0, '#5ec4ff'); sky.addColorStop(1, '#d6f2ff');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // far hills
  ctx.fillStyle = '#a8dba0';
  ctx.beginPath(); ctx.moveTo(0, 640);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 600 - 60 * Math.sin(x / 260) - 30 * Math.sin(x / 97 + 1));
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  // trees on hills
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 225 + rand(i) * 60, y = 600 - 60 * Math.sin(x / 260) - 30 * Math.sin(x / 97 + 1) + 10;
    ctx.fillStyle = '#6d4c41'; ctx.fillRect(x - 6, y - 40, 12, 40);
    ctx.fillStyle = i % 2 ? '#66bb6a' : '#4caf50'; ellipse(ctx, x, y - 70, 42, 48); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ellipse(ctx, x - 12, y - 86, 16, 14); ctx.fill();
  }
  ctx.fillStyle = '#8bcf7a';
  ctx.beginPath(); ctx.moveTo(0, 720);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 700 - 40 * Math.sin(x / 330 + 2));
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  // ground
  const g = ctx.createLinearGradient(0, 760, 0, H);
  g.addColorStop(0, '#8dc85a'); g.addColorStop(1, '#5f9e34');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, 790); ctx.quadraticCurveTo(W / 2, 740, W, 790); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  // path
  ctx.fillStyle = '#e8d3a2';
  ctx.beginPath(); ctx.moveTo(760, 790); ctx.quadraticCurveTo(900, 760, 1160, 790); ctx.lineTo(1500, H); ctx.lineTo(420, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,120,70,0.25)';
  for (let i = 0; i < 30; i++) { ellipse(ctx, 600 + rand(i + 3) * 800, 820 + rand(i + 9) * 250, 8 + rand(i) * 8, 5); ctx.fill(); }
  // fence
  ctx.fillStyle = '#f6e7c8'; ctx.strokeStyle = '#a0825a'; ctx.lineWidth = 3;
  for (const [x0, x1] of [[0, 520], [1400, W]]) {
    ctx.fillRect(x0, 735, x1 - x0, 14); ctx.strokeRect(x0, 735, x1 - x0, 14);
    ctx.fillRect(x0, 690, x1 - x0, 14); ctx.strokeRect(x0, 690, x1 - x0, 14);
    for (let x = x0 + 20; x < x1; x += 70) {
      ctx.beginPath(); ctx.moveTo(x, 790); ctx.lineTo(x, 665); ctx.lineTo(x + 15, 648); ctx.lineTo(x + 30, 665); ctx.lineTo(x + 30, 790); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  // grass tufts
  ctx.strokeStyle = '#4e8a2a'; ctx.lineWidth = 3;
  for (let i = 0; i < 70; i++) {
    const x = rand(i * 7) * W, y = 800 + rand(i * 3 + 1) * 270;
    if (x > 450 && x < 1450 && y > 800) continue;
    for (const d of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d, y - 12, x + d * 1.6, y - 22); ctx.stroke(); }
  }
}
function garden(ctx, t, o = {}) {
  ctx.drawImage(cached('garden', gardenStatic), 0, 0);
  // sun
  const sx = 1680, sy = 150;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.15);
  ctx.fillStyle = 'rgba(255,236,120,0.45)';
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(18, -150); ctx.lineTo(-18, -150); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  const sg = ctx.createRadialGradient(sx - 20, sy - 20, 10, sx, sy, 85);
  sg.addColorStop(0, '#fff9c4'); sg.addColorStop(1, '#ffd54f');
  ctx.fillStyle = sg; ellipse(ctx, sx, sy, 80, 80); ctx.fill();
  // clouds
  for (let i = 0; i < 4; i++) {
    const sp = 12 + i * 6, base = rand(i + 11) * (W + 400);
    const x = ((base + t * sp) % (W + 500)) - 250;
    cloud(ctx, x, 110 + i * 70 + rand(i) * 40, 0.8 + rand(i + 5) * 0.5);
  }
  // swaying flowers (front)
  const cols = ['#ff7043', '#ec407a', '#ffca28', '#ab47bc', '#29b6f6'];
  for (let i = 0; i < 14; i++) {
    const x = rand(i * 13 + 2) * W, y = 830 + rand(i * 5 + 4) * 220;
    if (x > 430 && x < 1490) continue;
    flower(ctx, x, y, 11 + rand(i) * 5, cols[i % 5], Math.sin(t * 2 + i) * 4);
  }
}

// ------------------------------------------------------------------ night (riddle)
function night(ctx, t, glow = 0) {
  ctx.drawImage(cached('night', (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f1446'); g.addColorStop(1, '#3d1a6e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#25124d'; ellipse(c, W / 2, 1000, 1100, 160); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.06)'; ellipse(c, W / 2, 960, 600, 80); c.fill();
  }), 0, 0);
  for (let i = 0; i < 70; i++) {
    const x = rand(i) * W, y = rand(i + 100) * 650, a = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rand(i + 7)) + i));
    ctx.fillStyle = `rgba(255,255,230,${a})`;
    if (i % 7 === 0) { star(ctx, x, y, 9, 4, 4); ctx.fill(); } else { ellipse(ctx, x, y, 2.4, 2.4); ctx.fill(); }
  }
  // spotlight cone
  const sg = ctx.createLinearGradient(0, 0, 0, 980);
  sg.addColorStop(0, 'rgba(255,250,210,0.0)'); sg.addColorStop(1, `rgba(255,250,210,${0.22 + glow * 0.2})`);
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.moveTo(880, 0); ctx.lineTo(1040, 0); ctx.lineTo(1300, 960); ctx.lineTo(620, 960); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,250,210,${0.25 + glow * 0.2})`; ellipse(ctx, 960, 960, 340, 55); ctx.fill();
}

// ------------------------------------------------------------------ burst (title, power, end)
function burst(ctx, t, col, o = {}) {
  const c1 = shade(col, 0.25), c2 = shade(col, 0.45);
  const cx = o.cx || W / 2, cy = o.cy || H / 2;
  ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * (o.speed || 0.12));
  ctx.fillStyle = c2;
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a0 = i * 2 * Math.PI / n, a1 = a0 + Math.PI / n;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * 2400, Math.sin(a0) * 2400); ctx.lineTo(Math.cos(a1) * 2400, Math.sin(a1) * 2400); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const v = ctx.createRadialGradient(cx, cy, 200, cx, cy, 1250);
  v.addColorStop(0, 'rgba(255,255,255,0.35)'); v.addColorStop(0.5, 'rgba(255,255,255,0)'); v.addColorStop(1, rgba(shade(col, -0.5), 0.45));
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ stage (song)
function stage(ctx, t, col, beat) {
  ctx.drawImage(cached('stage', (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2b0d57'); g.addColorStop(0.7, '#5a1f8f'); g.addColorStop(1, '#3a1260');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // stage floor
    const f = c.createLinearGradient(0, 820, 0, H);
    f.addColorStop(0, '#8d5b3a'); f.addColorStop(1, '#5d3a22');
    c.fillStyle = f; c.beginPath(); c.moveTo(0, 860); c.quadraticCurveTo(W / 2, 800, W, 860); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 3;
    for (let x = -400; x < W + 400; x += 160) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * 0.55, 830); c.lineTo(x, H); c.stroke(); }
    // curtains
    for (const sd of [0, 1]) {
      c.save(); if (sd) { c.translate(W, 0); c.scale(-1, 1); }
      const cg = c.createLinearGradient(0, 0, 260, 0);
      cg.addColorStop(0, '#8e0f24'); cg.addColorStop(0.5, '#d32f2f'); cg.addColorStop(1, '#7f0b1f');
      c.fillStyle = cg; c.beginPath(); c.moveTo(0, 0); c.lineTo(300, 0); c.quadraticCurveTo(180, 400, 230, 900); c.lineTo(0, 900); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 6;
      for (const x of [60, 130, 200]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x - 30, 450, x * 0.9, 900); c.stroke(); }
      c.restore();
    }
    // valance
    c.fillStyle = '#b71c1c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 70);
    for (let x = W; x >= 0; x -= 120) c.quadraticCurveTo(x - 60, 120, x - 120, 70);
    c.fill();
    c.fillStyle = '#ffca28'; for (let x = 60; x < W; x += 120) { ellipse(c, x, 92, 10, 10); c.fill(); }
  }), 0, 0);
  // moving spotlights
  const cols = ['rgba(255,235,59,', 'rgba(64,196,255,', 'rgba(255,64,129,', 'rgba(105,240,174,'];
  for (let i = 0; i < 4; i++) {
    const bx = 300 + i * 440, ang = Math.sin(beat * Math.PI / 4 + i * 1.7) * 0.35;
    ctx.save(); ctx.translate(bx, -20); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 0, 950);
    g.addColorStop(0, cols[i] + '0.45)'); g.addColorStop(1, cols[i] + '0.0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.lineTo(200, 950); ctx.lineTo(-200, 950); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // bunting
  const bc = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb'];
  for (let row = 0; row < 1; row++) {
    for (let i = 0; i < 24; i++) {
      const x = 120 + i * 72, y = 140 + 40 * Math.sin(i / 23 * Math.PI) + Math.sin(t * 2 + i) * 3;
      ctx.fillStyle = bc[i % 5]; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 30, y); ctx.lineTo(x, y + 52); ctx.closePath(); ctx.fill();
    }
  }
  ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const x = 90 + i * 72, y = 140 + 40 * Math.sin(Math.min(i, 23) / 23 * Math.PI); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  // disco floor glow on beat
  const p = Math.pow(1 - (beat % 1), 3);
  ctx.fillStyle = `rgba(255,255,255,${0.08 + 0.12 * p})`; ellipse(ctx, W / 2, 930, 520, 70); ctx.fill();
}

// ------------------------------------------------------------------ kitchen
function kitchenStatic(c) {
  c.fillStyle = '#fff4e0'; c.fillRect(0, 0, W, H);
  // tiles
  c.strokeStyle = 'rgba(210,170,120,0.35)'; c.lineWidth = 3;
  for (let y = 0; y < 720; y += 80) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let x = 0; x < W; x += 80) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 720); c.stroke(); }
  c.fillStyle = 'rgba(255,183,77,0.25)';
  for (let y = 0; y < 720; y += 160) for (let x = (y / 160) % 2 ? 80 : 0; x < W; x += 160) c.fillRect(x + 2, y + 2, 76, 76);
  // window
  rrect(c, 120, 90, 420, 320, 24); c.fillStyle = '#8d6e63'; c.fill();
  const sk = c.createLinearGradient(0, 110, 0, 390); sk.addColorStop(0, '#81d4fa'); sk.addColorStop(1, '#e1f5fe');
  rrect(c, 140, 110, 380, 280, 14); c.fillStyle = sk; c.fill();
  c.fillStyle = '#a5d6a7'; c.beginPath(); c.moveTo(140, 330); c.quadraticCurveTo(330, 260, 520, 330); c.lineTo(520, 390); c.lineTo(140, 390); c.fill();
  c.fillStyle = '#8d6e63'; c.fillRect(322, 110, 16, 280); c.fillRect(140, 242, 380, 16);
  // curtain
  c.fillStyle = '#ef5350'; c.beginPath(); c.moveTo(100, 70); c.lineTo(250, 70); c.quadraticCurveTo(170, 230, 120, 420); c.lineTo(100, 420); c.fill();
  c.beginPath(); c.moveTo(560, 70); c.lineTo(410, 70); c.quadraticCurveTo(490, 230, 540, 420); c.lineTo(560, 420); c.fill();
  // shelf with jars
  c.fillStyle = '#8d6e63'; rrect(c, 980, 300, 820, 26, 8); c.fill();
  const jars = [['#ffca28', 1020], ['#ef5350', 1140], ['#66bb6a', 1260], ['#8d6e63', 1380], ['#ffa726', 1500], ['#ab47bc', 1620], ['#29b6f6', 1720]];
  for (const [col, x] of jars) {
    rrect(c, x, 190, 80, 110, 18); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill(); c.strokeStyle = '#90a4ae'; c.lineWidth = 3; c.stroke();
    rrect(c, x + 8, 230, 64, 64, 12); c.fillStyle = col; c.fill();
    rrect(c, x - 4, 176, 88, 22, 8); c.fillStyle = '#6d4c41'; c.fill();
  }
  // hanging utensils
  c.fillStyle = '#8d6e63'; c.fillRect(640, 120, 260, 12);
  c.strokeStyle = '#78909c'; c.lineWidth = 8; c.lineCap = 'round';
  for (const [x, len] of [[680, 140], [760, 170], [840, 130]]) {
    c.beginPath(); c.moveTo(x, 132); c.lineTo(x, 132 + len); c.stroke();
    c.fillStyle = '#90a4ae'; ellipse(c, x, 132 + len + 18, 22, 26); c.fill();
  }
  // counter
  const ct = c.createLinearGradient(0, 760, 0, 820); ct.addColorStop(0, '#d7a86e'); ct.addColorStop(1, '#a1734a');
  c.fillStyle = ct; c.fillRect(0, 760, W, 60);
  c.fillStyle = '#c19a6b'; c.fillRect(0, 820, W, 260);
  c.strokeStyle = '#8d6e63'; c.lineWidth = 5;
  for (let x = 0; x < W; x += 320) { rrect(c, x + 20, 845, 280, 210, 14); c.stroke(); c.fillStyle = '#8d6e63'; ellipse(c, x + 160, 870, 26, 7); c.fill(); }
}
function kitchen(ctx, t) { ctx.drawImage(cached('kitchen', kitchenStatic), 0, 0); }

// ------------------------------------------------------------------ quiz / wonder / habit
function quiz(ctx, t) {
  ctx.drawImage(cached('quiz', (c) => {
    const g = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200);
    g.addColorStop(0, '#1e63d6'); g.addColorStop(1, '#0a1f5c');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }), 0, 0);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.08);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1500); ctx.lineTo(90, -1500); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  for (let i = 0; i < 18; i++) {
    const x = rand(i + 40) * W, y = (rand(i + 60) * H - t * (10 + rand(i) * 20)) % H;
    ctx.fillStyle = `rgba(120,200,255,${0.08 + 0.08 * rand(i + 2)})`; ellipse(ctx, x, (y + H) % H, 20 + rand(i) * 40, 20 + rand(i) * 40); ctx.fill();
  }
  // marquee bulbs
  for (let i = 0; i < 40; i++) {
    const on = (Math.floor(t * 6) + i) % 3 === 0;
    ctx.fillStyle = on ? '#fff59d' : 'rgba(255,245,157,0.35)';
    ellipse(ctx, 24 + i * 48.6, 18, 8, 8); ctx.fill(); ellipse(ctx, 24 + i * 48.6, H - 18, 8, 8); ctx.fill();
  }
}
function wonder(ctx, t) {
  ctx.drawImage(cached('wonder', (c) => {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0d4d73'); g.addColorStop(0.5, '#1a237e'); g.addColorStop(1, '#4a148c');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.06)'; ellipse(c, W / 2, 1010, 1100, 140); c.fill();
  }), 0, 0);
  for (let i = 0; i < 40; i++) {
    const x = rand(i * 3) * W, y = rand(i * 5 + 1) * H, a = Math.max(0, Math.sin(t * (1 + rand(i)) + i * 2));
    ctx.fillStyle = `rgba(255,255,200,${a * 0.9})`; star(ctx, x, y, 10 * a + 2, 3, 4); ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = rand(i + 300) * W + Math.sin(t + i) * 20, y = H - ((t * (20 + rand(i) * 30) + rand(i + 7) * H) % (H + 100));
    ctx.strokeStyle = 'rgba(200,230,255,0.3)'; ctx.lineWidth = 3; ellipse(ctx, x, y, 18 + rand(i) * 18, 18 + rand(i) * 18); ctx.stroke();
  }
}
function habit(ctx, t, col) {
  ctx.drawImage(cached('habit', (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b3e5fc'); g.addColorStop(1, '#e1f5fe');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff'; c.globalAlpha = 0.5;
    for (let i = 0; i < 10; i++) { ellipse(c, rand(i) * W, rand(i + 5) * 600, 60 + rand(i + 1) * 60, 30); c.fill(); }
    c.globalAlpha = 1;
    const f = c.createLinearGradient(0, 830, 0, H); f.addColorStop(0, '#a5d6a7'); f.addColorStop(1, '#66bb6a');
    c.fillStyle = f; c.beginPath(); c.moveTo(0, 860); c.quadraticCurveTo(W / 2, 800, W, 860); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  }), 0, 0);
  for (let i = 0; i < 16; i++) {
    const r = 16 + rand(i) * 30, x = rand(i + 20) * W + Math.sin(t * 1.3 + i) * 25;
    const y = H - ((t * (40 + rand(i + 3) * 40) + rand(i + 9) * H) % (H + 200)) + 100;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.6, 'rgba(200,240,255,0.25)'); g.addColorStop(1, 'rgba(150,200,255,0.5)');
    ctx.fillStyle = g; ellipse(ctx, x, y, r, r); ctx.fill();
  }
}

function soft(ctx, t, col) {
  ctx.drawImage(cached('soft' + col, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, shade(col, 0.82)); g.addColorStop(1, shade(col, 0.6));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = rgba(shade(col, 0.4), 0.35);
    for (let y = 40; y < H; y += 120) for (let x = (y / 120) % 2 ? 60 : 0; x < W; x += 120) { ellipse(c, x, y, 14, 14); c.fill(); }
    const f = c.createLinearGradient(0, 860, 0, H); f.addColorStop(0, '#9ccc65'); f.addColorStop(1, '#689f38');
    c.fillStyle = f; c.beginPath(); c.moveTo(0, 880); c.quadraticCurveTo(W / 2, 830, W, 880); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  }), 0, 0);
}

module.exports = { garden, night, burst, stage, kitchen, quiz, wonder, habit, soft, flower, cloud };
