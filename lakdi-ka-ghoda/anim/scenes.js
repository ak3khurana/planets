// ------------------------------------------------------------------------
// Scenes: procedural, parallax-layered painted worlds
// ------------------------------------------------------------------------
const GY = 800;                 // ground line where hooves land
const HS = 1.05;                // horse scale
const HX = 760;                 // horse screen x
const HY0 = GY - 165 * HS;      // horse body centre on ground

// place items along an infinite strip with parallax offset
function strip(off, spacing, seed, x0, x1, fn) {
  const i0 = Math.floor((off + x0) / spacing) - 1, i1 = Math.floor((off + x1) / spacing) + 1;
  for (let i = i0; i <= i1; i++) {
    const r = hash2(i, seed);
    const x = i * spacing + (r - 0.5) * spacing * 0.6 - off;
    fn(x, i, r);
  }
}
function hills(ctx, off, baseY, amp, wl, c0, c1, seed, step = 12) {
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = -step; x <= W + step; x += step) ctx.lineTo(x, baseY - amp * fbm((x + off) / wl + seed * 37.1, 4));
  ctx.lineTo(W + step, H); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, baseY - amp, baseY + 120, [[0, c0], [1, c1]]); ctx.fill();
}
function cloud(ctx, x, y, s, a = 1, tint = '#ffffff', shade = '#c9d6f0') {
  ctx.save(); ctx.globalAlpha = a;
  const puffs = [[0, 0, 60], [55, -18, 52], [105, 2, 46], [-50, 8, 42], [30, 20, 50], [80, 22, 40]];
  ctx.fillStyle = shade; puffs.forEach(([px, py, r]) => { circle(ctx, x + px * s, y + (py + 10) * s, r * s); ctx.fill(); });
  ctx.fillStyle = tint; puffs.forEach(([px, py, r]) => { circle(ctx, x + px * s - 4 * s, y + py * s, r * s * 0.94); ctx.fill(); });
  ctx.restore();
}
function sunDisk(ctx, x, y, r, core = '#fff7d6', halo = '#ffd27a', a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r * 7, halo, 0.35 * a); glow(ctx, x, y, r * 2.6, halo, 0.6 * a);
  ctx.restore();
  ctx.fillStyle = core; ctx.globalAlpha = a; circle(ctx, x, y, r); ctx.fill(); ctx.globalAlpha = 1;
}
function godRays(ctx, x, y, t, color, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) {
    const ang = 1.7 + (k - 4) * 0.22 + Math.sin(t * 0.2 + k) * 0.03;
    const w = 0.05 + 0.04 * hash(k);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 1500);
    g.addColorStop(0, rgba(color, a * (0.5 + 0.5 * hash(k + 9)))); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, 1500, ang - w, ang + w); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function tree(ctx, x, y, s, c = ['#2f7d32', '#43a047', '#7cc35a'], trunk = '#6b4226') {
  ctx.fillStyle = trunk;
  ctx.beginPath(); ctx.moveTo(x - 10 * s, y); ctx.lineTo(x - 5 * s, y - 90 * s); ctx.lineTo(x + 5 * s, y - 90 * s); ctx.lineTo(x + 12 * s, y); ctx.fill();
  const blobs = [[0, -150, 62], [-48, -118, 46], [48, -116, 48], [-20, -190, 44], [28, -180, 46]];
  ctx.fillStyle = c[0]; blobs.forEach(([a, b, r]) => { circle(ctx, x + a * s, y + b * s + 8 * s, r * s); ctx.fill(); });
  ctx.fillStyle = c[1]; blobs.forEach(([a, b, r]) => { circle(ctx, x + a * s - 4 * s, y + b * s, r * s * 0.88); ctx.fill(); });
  ctx.fillStyle = c[2]; blobs.forEach(([a, b, r]) => { circle(ctx, x + a * s - 14 * s, y + b * s - 14 * s, r * s * 0.42); ctx.fill(); });
}
function palm(ctx, x, y, s, t, c = '#2e7d32') {
  ctx.strokeStyle = '#8d6e46'; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
  const tx = x + 30 * s, ty = y - 210 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 10 * s, y - 120 * s, tx, ty); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 2 * s;
  for (let k = 1; k < 9; k++) { const u = k / 9; const px = lerp(x, tx, u) - 6 * s * Math.sin(u * 3), py = lerp(y, ty, u); ctx.beginPath(); ctx.moveTo(px - 6 * s, py); ctx.lineTo(px + 6 * s, py - 2 * s); ctx.stroke(); }
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.55 + Math.sin(t * 1.5 + k) * 0.05;
    const L = 95 * s;
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.6 + 40 * s;
    ctx.fillStyle = k % 2 ? c : '#388e3c';
    ctx.beginPath(); ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 - 18 * s, ex, ey);
    ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 + 6 * s, tx, ty); ctx.fill();
  }
  ctx.fillStyle = '#6d4c2c'; circle(ctx, tx, ty + 6 * s, 9 * s); ctx.fill();
}
const WALLS = ['#e9b872', '#f0c987', '#dca25e', '#f3d3a0'];
const ROOFS = ['#b5482b', '#9c3d22', '#c0612f'];
function hut(ctx, x, y, s, r, t) {
  const w = 230 * s, h = 132 * s;
  const wall = WALLS[Math.floor(r * 4)], roof = ROOFS[Math.floor(r * 7) % 3];
  const thatch = r > 0.55;
  // wall
  ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + w * 0.25, y - h, w * 0.25, h);
  // painted base band (warli-like)
  ctx.fillStyle = '#8c2f1b'; ctx.fillRect(x - w / 2, y - 26 * s, w, 26 * s);
  ctx.fillStyle = '#fff3e0';
  for (let k = 0; k < 10; k++) {
    const bx = x - w / 2 + (k + 0.5) * w / 10;
    ctx.beginPath(); ctx.moveTo(bx - 7 * s, y - 6 * s); ctx.lineTo(bx, y - 20 * s); ctx.lineTo(bx + 7 * s, y - 6 * s); ctx.fill();
  }
  // wall dots motif
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let k = 0; k < 7; k++) { circle(ctx, x - w / 2 + 20 * s + k * 32 * s, y - h + 16 * s, 3.2 * s); ctx.fill(); }
  // door
  const dx = x - 30 * s, dw = 56 * s, dh = 86 * s;
  ctx.fillStyle = '#5d3a1a'; rrect(ctx, dx - 6 * s, y - dh - 6 * s, dw + 12 * s, dh + 6 * s, 26 * s); ctx.fill();
  ctx.fillStyle = '#3b2412'; rrect(ctx, dx, y - dh, dw, dh, 22 * s); ctx.fill();
  ctx.fillStyle = '#ffcf4a'; circle(ctx, dx + dw * 0.75, y - dh * 0.45, 3 * s); ctx.fill();
  // toran (marigold + mango leaves)
  for (let k = 0; k <= 8; k++) {
    const u = k / 8, tx = dx - 8 * s + u * (dw + 16 * s), ty = y - dh - 8 * s + Math.sin(u * Math.PI) * 12 * s;
    ctx.fillStyle = k % 2 ? '#ff9f1c' : '#ffd23f'; circle(ctx, tx, ty, 5.5 * s); ctx.fill();
    if (k % 2 === 0) { ctx.fillStyle = '#2e7d32'; ellipse(ctx, tx, ty + 11 * s, 3.5 * s, 8 * s); ctx.fill(); }
  }
  // window with lattice
  const wx = x + 55 * s, wy = y - 92 * s;
  ctx.fillStyle = '#3b2412'; ctx.fillRect(wx, wy, 42 * s, 38 * s);
  ctx.strokeStyle = '#c58b4a'; ctx.lineWidth = 3 * s;
  ctx.strokeRect(wx, wy, 42 * s, 38 * s);
  for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(wx + k * 14 * s, wy); ctx.lineTo(wx + k * 14 * s, wy + 38 * s); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(wx, wy + 19 * s); ctx.lineTo(wx + 42 * s, wy + 19 * s); ctx.stroke();
  // roof
  if (thatch) {
    ctx.fillStyle = '#c99a4b';
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 26 * s, y - h + 6 * s); ctx.quadraticCurveTo(x, y - h - 120 * s, x + w / 2 + 26 * s, y - h + 6 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a3772f'; ctx.lineWidth = 2.5 * s;
    for (let k = 0; k < 14; k++) { const u = k / 13; const bx = lerp(x - w / 2 - 20 * s, x + w / 2 + 20 * s, u); ctx.beginPath(); ctx.moveTo(bx, y - h + 4 * s); ctx.lineTo(lerp(bx, x, 0.55), y - h - 58 * s * Math.sin(u * Math.PI) - 10 * s); ctx.stroke(); }
    ctx.fillStyle = '#e6bf74'; ctx.fillRect(x - w / 2 - 26 * s, y - h, w + 52 * s, 8 * s);
  } else {
    ctx.fillStyle = roof;
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 22 * s, y - h + 4 * s); ctx.lineTo(x - w / 2 + 34 * s, y - h - 64 * s);
    ctx.lineTo(x + w / 2 - 34 * s, y - h - 64 * s); ctx.lineTo(x + w / 2 + 22 * s, y - h + 4 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,15,5,0.45)'; ctx.lineWidth = 3 * s;
    for (let k = 1; k < 5; k++) { const yy = y - h + 4 * s - k * 14 * s; const inset = (k * 56 / 5) * s; ctx.beginPath(); ctx.moveTo(x - w / 2 - 22 * s + inset, yy); ctx.lineTo(x + w / 2 + 22 * s - inset, yy); ctx.stroke(); }
  }
  // pot
  ctx.fillStyle = '#b5532b'; circle(ctx, x - w / 2 + 26 * s, y - 14 * s, 14 * s); ctx.fill();
  ctx.fillStyle = '#8c3a1b'; ctx.fillRect(x - w / 2 + 19 * s, y - 32 * s, 14 * s, 6 * s);
}
function temple(ctx, x, y, s, t) {
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath(); ctx.moveTo(x - 70 * s, y); ctx.lineTo(x - 70 * s, y - 70 * s); ctx.lineTo(x + 70 * s, y - 70 * s); ctx.lineTo(x + 70 * s, y); ctx.fill();
  ctx.fillStyle = '#f0d9ae';
  ctx.beginPath(); ctx.moveTo(x - 52 * s, y - 70 * s);
  ctx.bezierCurveTo(x - 50 * s, y - 160 * s, x - 18 * s, y - 210 * s, x, y - 230 * s);
  ctx.bezierCurveTo(x + 18 * s, y - 210 * s, x + 50 * s, y - 160 * s, x + 52 * s, y - 70 * s); ctx.fill();
  ctx.strokeStyle = 'rgba(160,110,60,0.5)'; ctx.lineWidth = 2 * s;
  for (let k = 1; k < 7; k++) { const yy = y - 70 * s - k * 22 * s; const ww = 52 * s * (1 - k / 8.5); ctx.beginPath(); ctx.moveTo(x - ww, yy); ctx.lineTo(x + ww, yy); ctx.stroke(); }
  ctx.fillStyle = '#ffcf4a'; circle(ctx, x, y - 236 * s, 7 * s); ctx.fill();
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(x, y - 236 * s); ctx.lineTo(x, y - 300 * s); ctx.stroke();
  ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(x, y - 300 * s);
  const fw = Math.sin(t * 5) * 6 * s;
  ctx.quadraticCurveTo(x + 30 * s, y - 296 * s + fw, x + 52 * s, y - 286 * s + fw); ctx.lineTo(x, y - 272 * s); ctx.fill();
  ctx.fillStyle = '#7a3e1a'; rrect(ctx, x - 16 * s, y - 52 * s, 32 * s, 52 * s, 14 * s); ctx.fill();
}
function birds(ctx, t, x0, y0, n, seed, col = '#3a2f4a', sc = 1) {
  ctx.strokeStyle = col; ctx.lineWidth = 3 * sc; ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const r = hash2(k, seed);
    const x = ((x0 + k * 46 + t * (60 + 30 * r)) % (W + 400)) - 200, y = y0 + (k % 2) * 26 + Math.sin(t * 1.3 + k) * 10 + r * 40;
    const f = Math.sin(t * 9 + k * 1.7) * 9 * sc;
    ctx.beginPath(); ctx.moveTo(x - 14 * sc, y - f); ctx.quadraticCurveTo(x - 6 * sc, y - 4 * sc, x, y); ctx.quadraticCurveTo(x + 6 * sc, y - 4 * sc, x + 14 * sc, y - f); ctx.stroke();
  }
}
function kite(ctx, x, y, s, t, c1, c2) {
  const sway = Math.sin(t * 1.7 + x) * 0.15;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
  ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(0, -38 * s); ctx.lineTo(30 * s, 0); ctx.lineTo(0, 40 * s); ctx.lineTo(-30 * s, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(0, -38 * s); ctx.lineTo(30 * s, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,40,20,0.7)'; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(0, -38 * s); ctx.lineTo(0, 40 * s); ctx.moveTo(-30 * s, 0); ctx.lineTo(30 * s, 0); ctx.stroke();
  ctx.strokeStyle = c2; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(0, 40 * s);
  for (let k = 1; k <= 6; k++) ctx.lineTo(Math.sin(t * 4 + k) * 8 * s, 40 * s + k * 12 * s); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 40 * s); ctx.quadraticCurveTo(x - 120, y + 300, x - 260, H); ctx.stroke();
}
function ground(ctx, off, top, cGrass, cPath, cPathD, t) {
  // grass verge, then path
  ctx.fillStyle = cGrass; ctx.fillRect(0, top - 30, W, H - top + 30);
  ctx.fillStyle = vgrad(ctx, top, H, [[0, cPath], [1, cPathD]]);
  ctx.beginPath(); ctx.moveTo(0, top + 10);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, top + 6 + 6 * vnoise((x + off) / 90));
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  // pebbles / ruts
  strip(off, 70, 5, -50, W + 50, (x, i, r) => {
    ctx.fillStyle = 'rgba(90,60,30,0.25)'; ellipse(ctx, x, top + 40 + r * 180, 10 + r * 16, 4 + r * 3); ctx.fill();
  });
  // grass tufts on verge
  strip(off, 26, 9, -40, W + 40, (x, i, r) => {
    ctx.strokeStyle = r > 0.5 ? '#3f8f2f' : '#5fae3e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, top + 8); ctx.quadraticCurveTo(x - 4, top - 10, x - 8, top - 18 - r * 12); ctx.moveTo(x, top + 8); ctx.quadraticCurveTo(x + 3, top - 12, x + 7, top - 16 - r * 10); ctx.stroke();
  });
}
function fgGrass(ctx, off, t, dark = false) {
  strip(off, 140, 21, -200, W + 200, (x, i, r) => {
    const y = H + 10, h = 90 + r * 80;
    ctx.fillStyle = dark ? '#0e1a24' : (r > 0.5 ? '#3d7f2a' : '#2f6e22');
    for (let k = 0; k < 7; k++) {
      const bx = x + (k - 3) * 9, lean = (k - 3) * 6 + Math.sin(t * 2 + i + k) * 5;
      ctx.beginPath(); ctx.moveTo(bx - 6, y); ctx.quadraticCurveTo(bx + lean * 0.4, y - h * 0.6, bx + lean, y - h * (0.7 + 0.3 * hash2(i, k))); ctx.lineTo(bx + 6, y); ctx.fill();
    }
    if (!dark && r > 0.6) {
      ctx.fillStyle = r > 0.8 ? '#ff9f1c' : '#ffd23f';
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circle(ctx, x + Math.cos(a) * 9, y - h + 10 + Math.sin(a) * 9, 7); ctx.fill(); }
      ctx.fillStyle = '#c2410c'; circle(ctx, x, y - h + 10, 6); ctx.fill();
    }
  });
}
function petals(ctx, t, n, seed, t0, t1) {
  const a = smooth(t0, t0 + 1.5, t) * (1 - smooth(t1 - 1.5, t1, t));
  if (a <= 0) return;
  for (let k = 0; k < n; k++) {
    const sp = 260 + 220 * hash2(k, seed), ph = hash2(k, seed + 1);
    const x = W + 100 - ((t * sp + ph * (W + 300)) % (W + 300));
    const y = 120 + hash2(k, seed + 2) * 760 + Math.sin(t * 2 + k) * 40;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t * 3 + k); ctx.scale(1, 0.5 + 0.5 * Math.sin(t * 5 + k));
    ctx.fillStyle = ['#ff9f1c', '#ffd23f', '#ff6f3c', '#ff4f8b'][k % 4];
    ellipse(ctx, 0, 0, 11, 6); ctx.fill(); ctx.restore();
  }
}
function butterflies(ctx, t, n, seed) {
  for (let k = 0; k < n; k++) {
    const r = hash2(k, seed);
    const x = (r * W + t * (40 + 30 * hash(k + 3)) + Math.sin(t * 0.7 + k) * 80) % (W + 200) - 100;
    const y = 640 + 200 * hash(k + 7) + Math.sin(t * 1.9 + k * 2) * 40;
    const f = Math.abs(Math.sin(t * 14 + k));
    const c = ['#ff5fa2', '#ffd23f', '#4cc9f0', '#ff9f1c'][k % 4];
    ctx.fillStyle = c;
    ellipse(ctx, x - 7 * f, y - 4, 9 * f + 1, 7, -0.4); ctx.fill();
    ellipse(ctx, x + 7 * f, y - 4, 9 * f + 1, 7, 0.4); ctx.fill();
    ctx.fillStyle = '#3a2410'; ellipse(ctx, x, y - 3, 2, 7); ctx.fill();
  }
}
function stars(ctx, t, n, seed, y1 = 700, a = 1) {
  for (let k = 0; k < n; k++) {
    const x = hash2(k, seed) * W, y = Math.pow(hash2(k, seed + 1), 1.4) * y1;
    const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + 3 * hash(k)) + k);
    const r = 0.8 + 2.2 * Math.pow(hash2(k, seed + 2), 3);
    ctx.globalAlpha = a * tw; ctx.fillStyle = k % 9 === 0 ? '#ffe7b0' : '#ffffff';
    if (r > 2.4) { star4(ctx, x, y, r * 2.4, 0); ctx.fill(); } else { ctx.fillRect(x - r / 2, y - r / 2, r, r); }
  }
  ctx.globalAlpha = 1;
}
function moon(ctx, x, y, r, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r * 5, '#9fb7ff', 0.25 * a); glow(ctx, x, y, r * 2, '#fff1c8', 0.35 * a);
  ctx.restore();
  ctx.globalAlpha = a;
  ctx.fillStyle = vgrad(ctx, y - r, y + r, [[0, '#fffbe9'], [1, '#f2e2b4']]); circle(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = 'rgba(200,180,140,0.35)';
  [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [0.0, 0.42, 0.12], [0.4, -0.35, 0.09]].forEach(([a1, b, c]) => { circle(ctx, x + a1 * r, y + b * r, c * r); ctx.fill(); });
  ctx.globalAlpha = 1;
}
function diya(ctx, x, y, s, t, k) {
  ctx.fillStyle = '#a0461e'; ctx.beginPath(); ctx.moveTo(x - 18 * s, y); ctx.quadraticCurveTo(x, y + 16 * s, x + 18 * s, y); ctx.quadraticCurveTo(x + 22 * s, y - 4 * s, x + 26 * s, y - 6 * s); ctx.lineTo(x - 18 * s, y - 2 * s); ctx.fill();
  const fl = 1 + 0.15 * Math.sin(t * 17 + k) + 0.1 * Math.sin(t * 29 + k * 3);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x + 4 * s, y - 16 * s, 70 * s * fl, '#ffb347', 0.55); ctx.restore();
  ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 34 * s * fl); ctx.quadraticCurveTo(x + 13 * s, y - 12 * s, x + 4 * s, y - 4 * s); ctx.quadraticCurveTo(x - 5 * s, y - 12 * s, x + 4 * s, y - 34 * s * fl); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ellipse(ctx, x + 4 * s, y - 11 * s, 3 * s, 6 * s); ctx.fill();
}

// --------------------------------------------------------------- scenes --
// each scene: draw(ctx, S) background, fg(ctx, S) after horse. S = {t, lt, wx}
const SCN = {};

SCN.dawn = {
  draw(ctx, S) {
    const { t } = S; const u = smooth(0, 10, t);
    ctx.fillStyle = vgrad(ctx, 0, 820, [[0, mixc('#151a4a', '#3a5ab8', u)], [0.45, mixc('#6b3a7d', '#e48aa0', u)], [0.78, mixc('#f08a4b', '#ffc27a', u)], [1, mixc('#ffd08a', '#ffe9b8', u)]]);
    ctx.fillRect(0, 0, W, H);
    stars(ctx, t, 220, 3, 600, 1 - smooth(1, 7, t));
    const sy = lerp(820, 420, easeOut(clamp(t / 10)));
    godRays(ctx, 1320, sy, t, '#ffd9a0', 0.16 * smooth(1, 6, t));
    sunDisk(ctx, 1320, sy, 70, '#fff3d0', '#ffb36b', 1);
    const wx = S.wx;
    hills(ctx, wx * 0.05, 610, 150, 520, mixc('#4b2f6b', '#8a6aa8', u), mixc('#6b4a7a', '#b08aa8', u), 1);
    // temple silhouette on far hill
    ctx.globalAlpha = 0.55; temple(ctx, 420 - wx * 0.05, 560, 0.55, t); ctx.globalAlpha = 1;
    hills(ctx, wx * 0.12, 690, 120, 380, mixc('#3a2a5a', '#7d5d8c', u), mixc('#5a3b5a', '#9a6f7a', u), 2);
    // mist
    ctx.fillStyle = vgrad(ctx, 560, 760, [[0, 'rgba(255,220,200,0)'], [1, rgba('#ffd8c0', 0.5 * (1 - u * 0.4))]]); ctx.fillRect(0, 560, W, 200);
    strip(wx * 0.35, 380, 11, -300, W + 300, (x, i, r) => {
      if (Math.abs(x - HX) < 300 && t < 6.5) return;
      if (r < 0.5) tree(ctx, x, 780, 0.8 + r * 0.4, [mixc('#1d1836', '#3f6a4a', u), mixc('#251e42', '#4f8a52', u), mixc('#2f2650', '#78b860', u)], mixc('#1a1020', '#5a3a26', u));
      else hut(ctx, x, 784, 0.7, r, t);
    });
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = mixc('#6a5090', '#f4e6e0', u); ctx.fillRect(0, 560, W, 232); ctx.restore();
    birds(ctx, t, 200, 260, 7, 1, mixc('#2a1f3a', '#4a3a5a', u), 0.9);
    ground(ctx, wx, 790, mixc('#3e5a2a', '#5f9e3a', u), mixc('#a37a4a', '#d8b47a', u), mixc('#6b4a2a', '#b08a55', u), t);
    // warm grade
    ctx.fillStyle = rgba('#ff9a5a', 0.12 * (1 - u)); ctx.fillRect(0, 0, W, H);
  },
  fg(ctx, S) { fgGrass(ctx, S.wx * 1.5, S.t); },
};

SCN.village = {
  draw(ctx, S) {
    const { t, wx } = S;
    ctx.fillStyle = vgrad(ctx, 0, 800, [[0, '#3f8fe0'], [0.55, '#8fd0fa'], [1, '#e9f7ff']]); ctx.fillRect(0, 0, W, H);
    sunDisk(ctx, 1560, 170, 62, '#fffbe6', '#ffe08a', 1);
    godRays(ctx, 1560, 170, t, '#fff1c0', 0.07);
    strip(wx * 0.03 + t * 12, 620, 4, -300, W + 300, (x, i, r) => cloud(ctx, x, 120 + r * 160, 0.8 + r * 0.6, 0.95));
    hills(ctx, wx * 0.06, 560, 120, 600, '#8ec5a8', '#b9dcc6', 3);
    ctx.globalAlpha = 0.7; strip(wx * 0.06, 1700, 6, -300, W + 300, (x, i, r) => temple(ctx, x, 560, 0.5, t)); ctx.globalAlpha = 1;
    hills(ctx, wx * 0.14, 640, 110, 420, '#5fa36f', '#7fbf7a', 4);
    // kites
    strip(wx * 0.08, 900, 8, -100, W + 100, (x, i, r) => kite(ctx, x, 200 + r * 200 + Math.sin(t * 0.8 + i) * 20, 0.7 + r * 0.4, t + i,
      ['#ff4f8b', '#ffd23f', '#4cc9f0', '#8ac926'][i & 3], ['#ff9f1c', '#e63946', '#3a86ff', '#ffbe0b'][(i + 1) & 3]));
    birds(ctx, t, 600, 230, 6, 7, '#2a3a5a', 0.8);
    // mid trees
    strip(wx * 0.3, 260, 12, -300, W + 300, (x, i, r) => { if (r > 0.45) tree(ctx, x, 720, 0.7 + r * 0.3, ['#2f7d32', '#43a047', '#86c75a']); else palm(ctx, x, 720, 0.8 + r * 0.3, t); });
    // houses row
    strip(wx * 0.6, 420, 13, -400, W + 400, (x, i, r) => {
      if (r < 0.75) hut(ctx, x, 792, 0.95 + r * 0.2, r, t);
      else {
        // clothesline with saris
        ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 120, 792); ctx.lineTo(x - 120, 650); ctx.moveTo(x + 120, 792); ctx.lineTo(x + 120, 650); ctx.stroke();
        ctx.strokeStyle = '#eee'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 120, 658); ctx.quadraticCurveTo(x, 676, x + 120, 658); ctx.stroke();
        ['#e63946', '#ffd23f', '#2ec4b6', '#ff5fa2'].forEach((c, k) => {
          const sx = x - 95 + k * 58, sw = Math.sin(t * 3 + k) * 6;
          ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(sx, 664 + Math.sin((k + 0.5) / 4 * Math.PI) * 10); ctx.lineTo(sx + 44, 664 + Math.sin((k + 1) / 4 * Math.PI) * 10);
          ctx.lineTo(sx + 44 + sw, 740); ctx.lineTo(sx + sw, 740); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,215,0,0.8)'; ctx.fillRect(sx + sw, 732, 44, 6);
        });
      }
    });
    ground(ctx, wx, 792, '#6fae45', '#e0bf86', '#c19a62', t);
    // rangoli on the path, occasionally
    strip(wx, 900, 31, -200, W + 200, (x, i, r) => {
      if (r < 0.5) return;
      ctx.save(); ctx.translate(x, 900); ctx.scale(1, 0.35);
      ['#e63946', '#ffd23f', '#2ec4b6', '#ff5fa2', '#ffffff'].forEach((c, k) => {
        ctx.fillStyle = c; for (let p = 0; p < 8; p++) { const a = p * TAU / 8 + k * 0.2; ellipse(ctx, Math.cos(a) * (70 - k * 13), Math.sin(a) * (70 - k * 13), 16 - k * 2, 9, a); ctx.fill(); }
      });
      ctx.restore();
    });
  },
  fg(ctx, S) { fgGrass(ctx, S.wx * 1.5, S.t); butterflies(ctx, S.t, 4, 2); },
};

SCN.fields = {
  draw(ctx, S) {
    const { t, wx } = S;
    const lift = SCN.fields.lift(t);
    ctx.fillStyle = vgrad(ctx, 0, 800, [[0, '#2f86e8'], [0.6, '#7cc7ff'], [1, '#dff3ff']]); ctx.fillRect(0, 0, W, H);
    sunDisk(ctx, 1400, 140 + lift * 0.3, 66, '#fffef0', '#fff0a0', 1);
    godRays(ctx, 1400, 140 + lift * 0.3, t, '#fff6c8', 0.06);
    strip(wx * 0.04 + t * 18, 540, 5, -300, W + 300, (x, i, r) => cloud(ctx, x, 110 + r * 170 + lift * 0.2, 0.7 + r * 0.7, 0.95));
    ctx.save(); ctx.translate(0, lift);
    hills(ctx, wx * 0.05, 560, 70, 700, '#9cc9b0', '#bfe0c8', 6);
    // distant tree line
    strip(wx * 0.12, 70, 40, -100, W + 100, (x, i, r) => { ctx.fillStyle = r > 0.5 ? '#3f7d4a' : '#4c8c52'; circle(ctx, x, 575 - r * 20, 30 + r * 22); ctx.fill(); });
    ctx.fillStyle = '#4c8c52'; ctx.fillRect(0, 575, W, 20);
    // field bands (far -> near)
    const bands = [[590, 640, 0.18, '#f6d02f', '#e9b90e', 3], [640, 700, 0.3, '#ffd92e', '#f0b90b', 4], [700, 790, 0.5, '#ffdf3a', '#f2b705', 6]];
    bands.forEach(([y0, y1, par, c0, c1, ds], bi) => {
      ctx.fillStyle = vgrad(ctx, y0, y1, [[0, c0], [1, c1]]); ctx.fillRect(0, y0, W, y1 - y0);
      ctx.fillStyle = bi % 2 ? '#7bb33a' : '#6aa632'; ctx.fillRect(0, y1 - 4, W, 4);
      const off = wx * par;
      for (let k = 0; k < 150 + bi * 60; k++) {
        const x = ((hash2(k, bi) * W * 1.3 - off) % (W * 1.3) + W * 1.3) % (W * 1.3) - 100;
        const y = y0 + hash2(k, bi + 9) * (y1 - y0);
        ctx.fillStyle = hash(k) > 0.5 ? '#fff27a' : '#e6a700'; circle(ctx, x, y, ds * (0.5 + hash2(k, 4))); ctx.fill();
      }
    });
    // scarecrow & tubewell hut & trees
    strip(wx * 0.5, 1150, 41, -200, W + 200, (x, i, r) => {
      if (r < 0.4) {
        ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, 790); ctx.lineTo(x, 640); ctx.moveTo(x - 50, 680); ctx.lineTo(x + 50, 680); ctx.stroke();
        ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(x - 46, 676); ctx.lineTo(x + 46, 676); ctx.lineTo(x + 30, 740); ctx.lineTo(x - 30, 740); ctx.fill();
        ctx.fillStyle = '#f1d6a8'; circle(ctx, x, 628, 22); ctx.fill();
        ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.moveTo(x - 36, 618); ctx.lineTo(x, 588); ctx.lineTo(x + 36, 618); ctx.fill();
        ctx.fillStyle = '#222'; circle(ctx, x - 7, 628, 3); circle(ctx, x + 7, 628, 3); ctx.fill();
      } else if (r < 0.7) tree(ctx, x, 792, 0.9, ['#2f7d32', '#43a047', '#86c75a']);
      else {
        hut(ctx, x, 792, 0.75, 0.9, t);
      }
    });
    ground(ctx, wx, 792, '#5fa83a', '#d9b77a', '#b58f55', t);
    ctx.restore();
  },
  lift(t) { return 620 * easeInOut(smooth(50.1, 51.6, t)); },
  fg(ctx, S) {
    ctx.save(); ctx.translate(0, SCN.fields.lift(S.t));
    fgGrass(ctx, S.wx * 1.5, S.t); butterflies(ctx, S.t, 6, 5); ctx.restore();
    petals(ctx, S.t, 34, 3, 30, 50.4);
  },
};

SCN.sky = {
  draw(ctx, S) {
    const { t, wx } = S;
    const drop = -560 * easeInOut(smooth(58.4, 60.4, t)) + 300 * (1 - easeOut(smooth(50.8, 52.5, t)));
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#1d5fd0'], [0.5, '#4aa3f5'], [1, '#bfe6ff']]); ctx.fillRect(0, 0, W, H);
    sunDisk(ctx, 1500, 200 + drop * 0.2, 70, '#fffef0', '#fff0a0', 1);
    // rainbow
    ctx.save(); ctx.globalAlpha = 0.33 * smooth(51, 53, t); ctx.lineWidth = 22;
    ['#ff3b3b', '#ff9f1c', '#ffe14a', '#4cd964', '#3aa0ff', '#6a5bff', '#b25bff'].forEach((c, k) => {
      ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(1200 - wx * 0.03, 1100 + drop * 0.3, 760 - k * 22, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    });
    ctx.restore();
    // land far below
    ctx.save(); ctx.translate(0, drop);
    ctx.fillStyle = vgrad(ctx, 900, 1300, [[0, '#9fd4a8'], [1, '#5a9e5a']]); ctx.fillRect(0, 900, W, 900);
    for (let row = 0; row < 7; row++) {
      const y0 = 905 + row * row * 9 + row * 22, hh = 20 + row * 14, par = 0.08 + row * 0.05;
      strip(wx * par, 150 + row * 40, 70 + row, -300, W + 300, (x, i, r) => {
        ctx.fillStyle = ['#ffd92e', '#8bc34a', '#a5d66a', '#e9c46a', '#6fae45'][Math.floor(r * 5)];
        const w2 = (150 + row * 40) * (0.8 + 0.18 * r);
        ctx.fillRect(x, y0, w2 - 6, hh - 5);
        if (r > 0.8) { ctx.fillStyle = '#e8d2a8'; ctx.fillRect(x + w2 * 0.3, y0 + hh * 0.2, 14 + row * 3, 10 + row * 2); ctx.fillStyle = '#b5482b'; ctx.fillRect(x + w2 * 0.3 - 2, y0 + hh * 0.2 - 5, 18 + row * 3, 6); }
      });
    }
    ctx.strokeStyle = 'rgba(80,160,220,0.8)'; ctx.lineWidth = 10; ctx.beginPath();
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 990 + 50 * Math.sin((x + wx * 0.2) / 300)); ctx.stroke();
    ctx.fillStyle = vgrad(ctx, 860, 1000, [[0, 'rgba(200,230,255,0.9)'], [1, 'rgba(200,230,255,0)']]); ctx.fillRect(0, 860, W, 140);
    ctx.restore();
    // cloud layers
    const layers = [[0.12, 0.6, 0.7, 6], [0.3, 0.95, 0.95, 7], [0.6, 1.4, 1, 8]];
    layers.forEach(([par, sc, a, seed], li) => {
      strip(wx * par, 520 / (li + 1) + 300, seed, -500, W + 500, (x, i, r) => cloud(ctx, x, 150 + r * 700 + drop * (0.4 + li * 0.3), sc * (0.7 + r * 0.6), a, '#ffffff', '#d4def5'));
    });
    birds(ctx, t, 100, 320 + drop * 0.5, 9, 4, '#2a3a6a', 1.0);
    strip(wx * 0.2, 800, 18, -100, W + 100, (x, i, r) => kite(ctx, x, 240 + r * 300 + drop * 0.6, 0.8, t + i, ['#ff4f8b', '#ffd23f', '#4cc9f0'][i % 3], ['#e63946', '#3a86ff', '#ffbe0b'][i % 3]));
  },
  fg(ctx, S) {
    const { t, wx } = S;
    const drop = -560 * easeInOut(smooth(58.4, 60.4, t));
    strip(wx * 1.6, 1400, 19, -600, W + 600, (x, i, r) => cloud(ctx, x, 980 + r * 120 + drop, 2.2, 0.85, '#ffffff', '#dfe7fa'));
  },
};

// river: wide background river; a stream crossing the path at the leap
function streamScreenX(t) {
  const leap = (evOf('leap')[0] || { t: 68.1 }).t;
  const Xs = worldX(leap + 0.35) + HX + 40;
  return Xs - worldX(t);
}
SCN.river = {
  draw(ctx, S) {
    const { t, wx } = S;
    ctx.fillStyle = vgrad(ctx, 0, 620, [[0, '#4a90e2'], [0.7, '#9ad3f7'], [1, '#fdf0d8']]); ctx.fillRect(0, 0, W, H);
    sunDisk(ctx, 1450, 210, 60, '#fffbe6', '#ffe6a0', 1);
    strip(wx * 0.03 + t * 14, 640, 14, -300, W + 300, (x, i, r) => cloud(ctx, x, 120 + r * 150, 0.8 + r * 0.5, 0.95));
    hills(ctx, wx * 0.05, 520, 90, 520, '#86b3a8', '#a9cfc0', 8);
    // far bank with ghats and temples
    ctx.fillStyle = '#7fae76'; ctx.fillRect(0, 548, W, 26);
    strip(wx * 0.1, 520, 22, -300, W + 300, (x, i, r) => {
      if (r > 0.55) { ctx.globalAlpha = 0.9; temple(ctx, x, 560, 0.55, t); ctx.globalAlpha = 1; }
      else tree(ctx, x, 562, 0.5, ['#2f6d3a', '#3e8b45', '#6db45a']);
      ctx.fillStyle = '#e8d2a8'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 90 + k * 6, 562 + k * 6, 180 - k * 12, 6);
    });
    // the river
    ctx.fillStyle = vgrad(ctx, 570, 760, [[0, '#7cc4e4'], [1, '#2f86b5']]); ctx.fillRect(0, 570, W, 200);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
    for (let k = 0; k < 60; k++) {
      const y = 580 + hash(k) * 170, sp = 0.15 + (y - 570) / 200 * 0.35;
      const x = ((hash(k + 50) * W * 1.2 - wx * sp - t * 30) % (W * 1.2) + W * 1.2) % (W * 1.2) - 100;
      const len = 20 + (y - 570) * 0.25;
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 3 + k);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // sun glitter
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 40; k++) { const x = 1450 + (hash(k) - 0.5) * 300, y = 590 + hash(k + 1) * 150; const a = Math.max(0, Math.sin(t * 6 + k * 2.1)); sparkle(ctx, x, y, 5 * a, a * 0.8); }
    ctx.restore();
    // boats
    strip(wx * 0.22 - t * 25, 700, 27, -300, W + 300, (x, i, r) => {
      const y = 660 + r * 60, bob = Math.sin(t * 2 + i) * 3;
      ctx.fillStyle = '#6b3e1f'; ctx.beginPath(); ctx.moveTo(x - 70, y + bob); ctx.quadraticCurveTo(x, y + 30 + bob, x + 70, y + bob); ctx.lineTo(x + 84, y - 10 + bob); ctx.lineTo(x - 84, y - 10 + bob); ctx.fill();
      ctx.strokeStyle = '#4a2a12'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 8 + bob); ctx.lineTo(x, y - 120 + bob); ctx.stroke();
      ctx.fillStyle = ['#fff3e0', '#ffcf4a', '#ff7a5a'][i % 3]; ctx.beginPath(); ctx.moveTo(x + 4, y - 116 + bob); ctx.quadraticCurveTo(x + 60, y - 70 + bob, x + 4, y - 20 + bob); ctx.fill();
    });
    // lotus pads near bank
    strip(wx * 0.45, 160, 29, -100, W + 100, (x, i, r) => {
      ctx.fillStyle = '#3c8d4a'; ellipse(ctx, x, 750 + r * 10, 26, 8); ctx.fill();
      if (r > 0.6) { ctx.fillStyle = '#ff8fb8'; ellipse(ctx, x, 742 + r * 10, 7, 10); ctx.fill(); ellipse(ctx, x - 7, 744 + r * 10, 6, 8, -0.5); ctx.fill(); ellipse(ctx, x + 7, 744 + r * 10, 6, 8, 0.5); ctx.fill(); }
    });
    ctx.fillStyle = '#7cb85a'; ctx.fillRect(0, 760, W, 36);
    ground(ctx, wx, 792, '#6aac45', '#d9b77a', '#b58f55', t);
    // the stream crossing the path
    const sx = streamScreenX(t);
    if (sx > -500 && sx < W + 500) {
      ctx.fillStyle = '#6b4a2a';
      ctx.beginPath(); ctx.moveTo(sx - 250, 790); ctx.bezierCurveTo(sx - 200, 800, sx - 215, 900, sx - 190, 1080); ctx.lineTo(sx + 190, 1080); ctx.bezierCurveTo(sx + 215, 900, sx + 200, 800, sx + 250, 790); ctx.fill();
      ctx.fillStyle = vgrad(ctx, 812, 1080, [[0, '#6cc6ec'], [0.4, '#3a9bd0'], [1, '#1f6fa0']]);
      ctx.beginPath(); ctx.moveTo(sx - 214, 812); ctx.bezierCurveTo(sx - 196, 880, sx - 196, 960, sx - 175, 1080); ctx.lineTo(sx + 175, 1080); ctx.bezierCurveTo(sx + 196, 960, sx + 196, 880, sx + 214, 812); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5fae3e'; [[-250, 1], [250, -1]].forEach(([dx, d]) => { for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(sx + dx - d * k * 8, 794); ctx.lineTo(sx + dx - d * (k * 8 + 4), 770 - (k % 2) * 10); ctx.lineTo(sx + dx - d * (k * 8 + 8), 794); ctx.fill(); } });
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
      for (let k = 0; k < 14; k++) { const yy = 820 + k * 18, ph = (t * 140 + k * 37) % 120; ctx.beginPath(); ctx.moveTo(sx - 150 + ph, yy); ctx.lineTo(sx - 120 + ph, yy + 4); ctx.stroke(); }
    }
  },
  fg(ctx, S) {
    fgGrass(ctx, S.wx * 1.5, S.t);
    // splash droplets at the leap
    const leap = (evOf('leap')[0] || { t: 68.1 }).t, lt = S.t - leap;
    if (lt > -0.2 && lt < 1.6) {
      const sx = streamScreenX(S.t);
      for (let k = 0; k < 26; k++) {
        const a = -Math.PI / 2 + (hash(k) - 0.5) * 1.6, v = 300 + hash(k + 1) * 400, tt = Math.max(0, lt - 0.05 * hash(k + 2));
        const x = sx + Math.cos(a) * v * tt, y = 830 + Math.sin(a) * v * tt + 600 * tt * tt;
        ctx.fillStyle = rgba('#d8f3ff', clamp(1 - tt / 1.2)); circle(ctx, x, y, 5 + 4 * hash(k + 3)); ctx.fill();
      }
    }
  },
};

function giantWheel(ctx, x, y, R, t, lit) {
  const rot = t * 0.25;
  ctx.strokeStyle = '#5a3d7a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x - R * 0.55, y + R + 60); ctx.lineTo(x, y); ctx.lineTo(x + R * 0.55, y + R + 60); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; circle(ctx, x, y, R); ctx.stroke();
  ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 3; circle(ctx, x, y, R * 0.92); ctx.stroke();
  const n = 12;
  for (let k = 0; k < n; k++) {
    const a = rot + k * TAU / n;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.stroke();
  }
  // lights on rim
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 48; k++) {
    const a = rot + k * TAU / 48, on = Math.sin(t * 6 + k * 0.8) > -0.2;
    if (on) glow(ctx, x + Math.cos(a) * R, y + Math.sin(a) * R, 14, k % 3 ? '#ffe28a' : '#ff8ad8', 0.9 * lit);
  }
  ctx.restore();
  for (let k = 0; k < n; k++) {
    const a = rot + k * TAU / n, cx = x + Math.cos(a) * R, cy = y + Math.sin(a) * R;
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 16); ctx.stroke();
    ctx.fillStyle = ['#e63946', '#ffd23f', '#2ec4b6', '#ff5fa2', '#3a86ff', '#8ac926'][k % 6];
    rrect(ctx, cx - 18, cy + 14, 36, 28, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(cx - 12, cy + 19, 24, 8);
  }
  ctx.fillStyle = '#ffd23f'; circle(ctx, x, y, 14); ctx.fill();
}
function tent(ctx, x, y, w, h, c1, c2) {
  const n = 6;
  for (let k = 0; k < n; k++) {
    ctx.fillStyle = k % 2 ? c1 : c2;
    ctx.beginPath(); ctx.moveTo(x, y - h - 50);
    ctx.lineTo(x - w / 2 + k * w / n, y - h); ctx.lineTo(x - w / 2 + (k + 1) * w / n, y - h); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - w / 2 + k * w / n, y - h, w / n + 1, h);
  }
  for (let k = 0; k < n; k++) { ctx.fillStyle = k % 2 ? c2 : c1; ctx.beginPath(); ctx.arc(x - w / 2 + (k + 0.5) * w / n, y - h, w / n / 2, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = 'rgba(40,10,30,0.55)'; rrect(ctx, x - w * 0.18, y - h * 0.62, w * 0.36, h * 0.62, 16); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x, y - h - 50); ctx.lineTo(x, y - h - 90); ctx.lineTo(x + 28, y - h - 80); ctx.lineTo(x, y - h - 70); ctx.fill();
}
function bunting(ctx, x0, x1, y, sag, t, n = 16) {
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); ctx.stroke();
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, px = lerp(x0, x1, u), py = y + sag * 4 * u * (1 - u);
    ctx.fillStyle = ['#e63946', '#ffd23f', '#2ec4b6', '#ff5fa2', '#3a86ff', '#ff9f1c'][k % 6];
    const sw = Math.sin(t * 4 + k) * 3;
    ctx.beginPath(); ctx.moveTo(px - 13, py); ctx.lineTo(px + 13, py); ctx.lineTo(px + sw, py + 30); ctx.fill();
  }
}
function lightsString(ctx, x0, x1, y, sag, t, a = 1) {
  ctx.strokeStyle = 'rgba(30,20,40,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const n = Math.floor((x1 - x0) / 40);
  for (let k = 0; k <= n; k++) {
    const u = k / n, px = lerp(x0, x1, u), py = y + sag * 4 * u * (1 - u);
    const c = ['#ffe28a', '#ff8ad8', '#8ae8ff', '#ffb36b'][k % 4];
    glow(ctx, px, py + 6, 18, c, a * (0.7 + 0.3 * Math.sin(t * 5 + k)));
  }
  ctx.restore();
}
function balloons(ctx, x, y, t, n, seed) {
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k - (n - 1) / 2) * 0.22, L = 120 + hash2(k, seed) * 40;
    const bx = x + Math.cos(a) * L * 0.6 + Math.sin(t * 2 + k) * 6, by = y + Math.sin(a) * L;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by + 24); ctx.stroke();
    const c = ['#e63946', '#ffd23f', '#2ec4b6', '#ff5fa2', '#3a86ff', '#ff9f1c', '#8ac926'][(k + seed) % 7];
    ctx.fillStyle = c; ellipse(ctx, bx, by, 20, 25); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(ctx, bx - 7, by - 9, 5, 8, -0.4); ctx.fill();
  }
}
function vendor(ctx, x, y, t, k) {
  // simple silhouette person with balloons
  ctx.fillStyle = '#3a2340';
  circle(ctx, x, y - 120, 16); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x - 18, y - 100); ctx.quadraticCurveTo(x, y - 110, x + 18, y - 100); ctx.lineTo(x + 22, y); ctx.fill();
  ctx.fillStyle = ['#ff9f1c', '#e63946', '#2ec4b6'][k % 3]; ctx.beginPath(); ctx.moveTo(x - 18, y - 132); ctx.quadraticCurveTo(x, y - 156, x + 18, y - 132); ctx.fill();
  balloons(ctx, x + 20, y - 110, t, 7, k);
}
SCN.mela = {
  draw(ctx, S) {
    const { t, wx } = S;
    const dusk = smooth(78, 100, t);
    ctx.fillStyle = vgrad(ctx, 0, 800, [[0, mixc('#5a6fd6', '#3b2a7a', dusk)], [0.5, mixc('#ff9a8a', '#e4577a', dusk)], [0.85, mixc('#ffc46b', '#ff8a4b', dusk)], [1, mixc('#ffe0a0', '#ffb36b', dusk)]]);
    ctx.fillRect(0, 0, W, H);
    stars(ctx, t, 90, 12, 400, dusk * 0.7);
    sunDisk(ctx, 1500, lerp(420, 640, dusk), 80, '#fff2c8', '#ff9a5a', 1);
    strip(wx * 0.03 + t * 10, 700, 33, -300, W + 300, (x, i, r) => cloud(ctx, x, 140 + r * 150, 0.9 + r * 0.5, 0.75, mixc('#ffe1d0', '#ffb0a0', dusk), mixc('#e8a8b8', '#b06a9a', dusk)));
    hills(ctx, wx * 0.05, 600, 80, 600, mixc('#8a6aa8', '#5a3a7a', dusk), mixc('#b08aa8', '#7a4a8a', dusk), 9);
    // giant wheels in the distance
    const lit = 0.4 + 0.6 * dusk;
    strip(wx * 0.18, 1500, 44, -500, W + 500, (x, i, r) => giantWheel(ctx, x, 380, 230 + r * 40, t + i, lit));
    // tents and stalls
    strip(wx * 0.45, 330, 45, -300, W + 300, (x, i, r) => {
      const cs = [['#e63946', '#fff3e0'], ['#ffd23f', '#e63946'], ['#2ec4b6', '#fff3e0'], ['#ff5fa2', '#ffd23f']][i & 3];
      tent(ctx, x, 770, 210 + r * 60, 120 + r * 40, cs[0], cs[1]);
    });
    strip(wx * 0.45, 330, 46, -300, W + 300, (x, i, r) => { bunting(ctx, x - 165, x + 165, 560 + r * 20, 30, t); lightsString(ctx, x - 165, x + 165, 600, 24, t, lit); });
    // vendors with balloons
    strip(wx * 0.7, 620, 47, -300, W + 300, (x, i, r) => vendor(ctx, x, 792, t, i));
    ground(ctx, wx, 792, '#7a9e45', '#dcb87e', '#b88f58', t);
    // rising balloons in chorus 2
    if (t > 79) for (let k = 0; k < 18; k++) {
      const t0 = 80 + hash(k) * 18, tt = t - t0; if (tt < 0 || tt > 9) continue;
      const x = hash(k + 4) * W + Math.sin(tt * 1.4 + k) * 30, y = 900 - tt * 130;
      ctx.fillStyle = ['#e63946', '#ffd23f', '#2ec4b6', '#ff5fa2', '#3a86ff', '#ff9f1c'][k % 6];
      ellipse(ctx, x, y, 24, 30); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, x - 8, y - 10, 6, 10, -0.4); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x - 10, y + 70, x + 4, y + 110); ctx.stroke();
    }
    ctx.fillStyle = rgba('#ff7a5a', 0.08 + 0.1 * dusk); ctx.fillRect(0, 0, W, H);
  },
  fg(ctx, S) { fgGrass(ctx, S.wx * 1.5, S.t); petals(ctx, S.t, 30, 8, 80, 100); },
};

function nightVillage(ctx, S, glowA = 1) {
  const { t, wx } = S;
  hills(ctx, wx * 0.05, 600, 120, 600, '#1e2a63', '#26357a', 10);
  hills(ctx, wx * 0.12, 680, 100, 420, '#16204e', '#1d2a63', 11);
  strip(wx * 0.4, 360, 50, -300, W + 300, (x, i, r) => {
    if (r < 0.6) {
      const s = 0.9 + r * 0.2, w = 220 * s, h = 120 * s;
      ctx.fillStyle = '#121a40'; ctx.fillRect(x - w / 2, 792 - h, w, h);
      ctx.beginPath(); ctx.moveTo(x - w / 2 - 20, 792 - h + 4); ctx.lineTo(x, 792 - h - 80 * s); ctx.lineTo(x + w / 2 + 20, 792 - h + 4); ctx.fill();
      // glowing window + door
      const fl = 0.85 + 0.15 * Math.sin(t * 7 + i);
      ctx.fillStyle = rgba('#ffc46b', 0.95 * fl); ctx.fillRect(x + 40 * s, 792 - 90 * s, 40 * s, 36 * s);
      ctx.fillStyle = rgba('#ffb04a', 0.9 * fl); rrect(ctx, x - 40 * s, 792 - 80 * s, 50 * s, 80 * s, 20 * s); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, x + 60 * s, 792 - 72 * s, 120 * s, '#ffb04a', 0.35 * glowA * fl); ctx.restore();
    } else tree(ctx, x, 790, 0.9, ['#0f1838', '#142048', '#1b2a5a'], '#0c1230');
  });
  ctx.fillStyle = '#16224a'; ctx.fillRect(0, 790, W, H - 790);
  ctx.fillStyle = vgrad(ctx, 792, H, [[0, '#2a2f5a'], [1, '#1a1d3a']]); ctx.fillRect(0, 800, W, H - 800);
}
function fireflies(ctx, t, n, seed, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < n; k++) {
    const x = (hash2(k, seed) * W + Math.sin(t * 0.6 + k) * 60 + t * 8) % W, y = 500 + hash2(k, seed + 1) * 420 + Math.sin(t * 0.9 + k * 2) * 30;
    const b = Math.max(0, Math.sin(t * (1.5 + hash(k)) + k * 3));
    glow(ctx, x, y, 16, '#d8ff7a', a * b); ctx.fillStyle = rgba('#f4ffc0', a * b); circle(ctx, x, y, 2.2); ctx.fill();
  }
  ctx.restore();
}
SCN.night = {
  draw(ctx, S) {
    const { t } = S;
    ctx.fillStyle = vgrad(ctx, 0, 800, [[0, '#070b2e'], [0.6, '#16226a'], [1, '#2c3c8a']]); ctx.fillRect(0, 0, W, H);
    stars(ctx, t, 340, 21, 720, 1);
    // milky way haze
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(960, 300); ctx.rotate(-0.35);
    const mg = ctx.createLinearGradient(0, -120, 0, 120); mg.addColorStop(0, 'rgba(120,100,255,0)'); mg.addColorStop(0.5, 'rgba(160,140,255,0.16)'); mg.addColorStop(1, 'rgba(120,100,255,0)');
    ctx.fillStyle = mg; ctx.fillRect(-1300, -120, 2600, 240); ctx.restore();
    moon(ctx, 1420, 230, 92);
    // shooting star
    const ss = (t - 107.6) / 0.9;
    if (ss > 0 && ss < 1) {
      const x = lerp(1700, 700, ss), y = lerp(80, 360, ss);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(x, y, x + 300, y - 85); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 300, y - 85); ctx.stroke();
      sparkle(ctx, x, y, 12, 1); ctx.restore();
    }
    nightVillage(ctx, S);
    // rising light during the build
    const rise = smooth(110, 112.4, t);
    if (rise > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, HX, 560, 900 * rise + 100, '#ffd27a', 0.5 * rise); ctx.restore(); }
  },
  fg(ctx, S) {
    const { t, wx } = S;
    strip(wx * 1.0, 300, 61, -100, W + 100, (x, i, r) => diya(ctx, x, 880 + r * 30, 1.2, t, i));
    fireflies(ctx, t, 40, 3);
    fgGrass(ctx, wx * 1.5, t, true);
  },
};

function palaceSilhouette(ctx, x, y, s, t) {
  const col = '#1a1240';
  ctx.fillStyle = col;
  // base platform
  ctx.fillRect(x - 520 * s, y - 40 * s, 1040 * s, 40 * s);
  // main hall
  ctx.fillRect(x - 260 * s, y - 230 * s, 520 * s, 190 * s);
  // central dome
  ctx.beginPath(); ctx.moveTo(x - 170 * s, y - 230 * s);
  ctx.bezierCurveTo(x - 190 * s, y - 380 * s, x - 70 * s, y - 440 * s, x, y - 470 * s);
  ctx.bezierCurveTo(x + 70 * s, y - 440 * s, x + 190 * s, y - 380 * s, x + 170 * s, y - 230 * s); ctx.fill();
  ctx.fillRect(x - 4 * s, y - 530 * s, 8 * s, 70 * s); circle(ctx, x, y - 500 * s, 12 * s); ctx.fill();
  // side domes / chhatris
  [-1, 1].forEach(d => {
    const cx = x + d * 340 * s;
    ctx.fillRect(cx - 80 * s, y - 180 * s, 160 * s, 140 * s);
    ctx.beginPath(); ctx.moveTo(cx - 70 * s, y - 180 * s); ctx.bezierCurveTo(cx - 80 * s, y - 250 * s, cx - 20 * s, y - 280 * s, cx, y - 295 * s);
    ctx.bezierCurveTo(cx + 20 * s, y - 280 * s, cx + 80 * s, y - 250 * s, cx + 70 * s, y - 180 * s); ctx.fill();
    ctx.fillRect(cx - 3 * s, y - 330 * s, 6 * s, 40 * s);
    // minarets
    const mx = x + d * 480 * s;
    ctx.fillRect(mx - 20 * s, y - 360 * s, 40 * s, 320 * s);
    ctx.beginPath(); ctx.moveTo(mx - 30 * s, y - 360 * s); ctx.quadraticCurveTo(mx, y - 430 * s, mx + 30 * s, y - 360 * s); ctx.fill();
    ctx.fillRect(mx - 30 * s, y - 250 * s, 60 * s, 10 * s); ctx.fillRect(mx - 30 * s, y - 150 * s, 60 * s, 10 * s);
  });
  // lit arches & windows
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) {
    const ax = x - 210 * s + k * 70 * s, fl = 0.8 + 0.2 * Math.sin(t * 4 + k);
    ctx.fillStyle = rgba('#ffb64a', 0.9 * fl); ctx.beginPath(); ctx.moveTo(ax - 20 * s, y - 50 * s); ctx.lineTo(ax - 20 * s, y - 130 * s); ctx.quadraticCurveTo(ax, y - 165 * s, ax + 20 * s, y - 130 * s); ctx.lineTo(ax + 20 * s, y - 50 * s); ctx.fill();
  }
  [-1, 1].forEach(d => { for (let k = 0; k < 3; k++) { const ax = x + d * 340 * s + (k - 1) * 45 * s; ctx.fillStyle = rgba('#ffcf6a', 0.85); rrect(ctx, ax - 12 * s, y - 140 * s, 24 * s, 60 * s, 10 * s); ctx.fill(); } });
  // outline lamps along the dome
  for (let k = 0; k <= 24; k++) {
    const u = k / 24;
    const px = x + (u - 0.5) * 340 * s * (1 - 0.6 * Math.pow(Math.abs(u - 0.5) * 2, 3)), py = y - 230 * s - Math.sin(u * Math.PI) * 230 * s;
    glow(ctx, px, py, 10 * s + 4, '#ffd27a', 0.6 + 0.4 * Math.sin(t * 6 + k));
  }
  ctx.restore();
}
function skyLanterns(ctx, t, t0, n, seed, a = 1) {
  ctx.save();
  for (let k = 0; k < n; k++) {
    const st = t0 + hash2(k, seed) * 26, tt = t - st; if (tt < 0 || tt > 16) continue;
    const x = hash2(k, seed + 1) * W + Math.sin(tt * 0.8 + k) * 30, y = 980 - tt * (55 + 25 * hash(k)), s = 0.6 + 0.6 * hash2(k, seed + 3);
    const fl = 0.85 + 0.15 * Math.sin(t * 9 + k);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 60 * s, '#ff9a3a', 0.5 * a * fl);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgba('#ffcf7a', a); ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 20 * s); ctx.lineTo(x + 14 * s, y - 20 * s); ctx.lineTo(x + 10 * s, y + 18 * s); ctx.lineTo(x - 10 * s, y + 18 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba('#fff3c0', a * fl); ellipse(ctx, x, y + 10 * s, 6 * s, 8 * s); ctx.fill();
  }
  ctx.restore();
}
function aurora(ctx, t, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let b = 0; b < 3; b++) {
    const c = ['#3cffc8', '#ff6ad5', '#7a8bff'][b];
    for (let j = 0; j < 14; j++) {
      ctx.strokeStyle = rgba(c, a * 0.045 * (1 - j / 14)); ctx.lineWidth = 16;
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 40) {
        const y = 210 + b * 75 + Math.sin(x / 260 + t * 0.4 + b) * 60 + Math.sin(x / 90 + t * 0.9 + b) * 12 - j * 9;
        x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
SCN.palace = {
  draw(ctx, S) {
    const { t, wx } = S;
    ctx.fillStyle = vgrad(ctx, 0, 760, [[0, '#0a0530'], [0.55, '#2a1466'], [1, '#6a2a7a']]); ctx.fillRect(0, 0, W, H);
    stars(ctx, t, 380, 31, 700, 1);
    aurora(ctx, t, 1);
    moon(ctx, 300, 180, 70, 0.9);
    const px = 1180 - (wx - worldX(112.5)) * 0.04;
    // reflection lake
    ctx.fillStyle = vgrad(ctx, 760, H, [[0, '#2a1a5a'], [1, '#0a0828']]); ctx.fillRect(0, 760, W, H - 760);
    ctx.save(); ctx.translate(0, 1520); ctx.scale(1, -1); ctx.globalAlpha = 0.35; palaceSilhouette(ctx, px, 760, 0.95, t); ctx.restore();
    ctx.strokeStyle = 'rgba(255,210,140,0.35)'; ctx.lineWidth = 2;
    for (let k = 0; k < 40; k++) { const y = 780 + hash(k) * 280, x = px + (hash(k + 1) - 0.5) * 900 + Math.sin(t * 2 + k) * 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 + hash(k + 2) * 60, y); ctx.stroke(); }
    // far city silhouette
    hills(ctx, wx * 0.03, 760, 50, 300, '#160e3a', '#1a1240', 12, 20);
    palaceSilhouette(ctx, px, 760, 0.95, t);
    skyLanterns(ctx, t, 110, 60, 5, 1);
    drawFireworks(ctx, t);
  },
  fg(ctx, S) {
    const { t } = S;
    // confetti
    for (let k = 0; k < 90; k++) {
      const t0 = 112.5 + hash(k) * 27, tt = t - t0; if (tt < 0 || tt > 5) continue;
      const x = hash(k + 1) * W + Math.sin(tt * 2 + k) * 40 - tt * 60, y = -20 + tt * 230;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tt * 6 + k); ctx.scale(1, Math.sin(tt * 8 + k));
      ctx.fillStyle = ['#ffd23f', '#ff5fa2', '#2ec4b6', '#ffffff', '#ff9f1c'][k % 5]; ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
  },
};

function drawFireworks(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  evOf('firework').forEach((e, n) => {
    const dt = t - e.t;
    if (dt < -0.8 || dt > 2.6) return;
    const x = e.x * W, y = e.y * H + 80;
    if (dt < 0) { // rocket trail
      const u = (dt + 0.8) / 0.8, ry = lerp(H, y, easeOut(u));
      glow(ctx, x, ry, 18, '#fff0c0', 0.9);
      ctx.strokeStyle = 'rgba(255,220,160,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x, ry + 80); ctx.stroke();
      return;
    }
    const N = 96, hue = e.hue;
    if (dt < 0.35) glow(ctx, x, y, 320 * (1 - dt / 0.35) + 60, '#fff6e0', 0.95 * (1 - dt / 0.35));
    ctx.fillStyle = hsl(hue, 100, 60, 0.10 * clamp(1 - dt / 2.2)); circle(ctx, x, y + 40 * dt, 300 * (1 - Math.exp(-dt * 2.2)) / 2.2 * 1.1 + 20); ctx.fill();
    for (let k = 0; k < N; k++) {
      const a = k * TAU / N + hash(n * 100 + k) * 0.1, v = 260 + 140 * hash(n * 50 + k);
      const d = v * (1 - Math.exp(-dt * 2.2)) / 2.2;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + 60 * dt * dt;
      const fade = clamp(1 - dt / 2.4), tw = 0.6 + 0.4 * Math.sin(dt * 30 + k);
      const h2 = (hue + (k % 2) * 40) % 360;
      ctx.fillStyle = hsl(h2, 100, 68, fade * tw); circle(ctx, px, py, 4.6 * fade + 1.4); ctx.fill();
      ctx.fillStyle = hsl(h2, 100, 92, fade * tw * 0.9); circle(ctx, px, py, 1.8 * fade + 0.6); ctx.fill();
      const d2 = v * (1 - Math.exp(-(dt - 0.08) * 2.2)) / 2.2;
      if (dt > 0.08) { ctx.strokeStyle = hsl(h2, 100, 62, fade * 0.5); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d2 * 0.8, y + Math.sin(a) * d2 * 0.8); ctx.lineTo(px, py); ctx.stroke(); }
    }
  });
  ctx.restore();
}

SCN.home = {
  draw(ctx, S) {
    const { t } = S;
    const lt = t - 139.8, push = 1 + 0.06 * easeInOut(clamp(lt / 12));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
    // wall
    ctx.fillStyle = vgrad(ctx, 0, 820, [[0, '#1c1f52'], [1, '#2c2a66']]); ctx.fillRect(0, 0, W, H);
    // wall pattern (block print motifs)
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 60; y < 800; y += 110) for (let x = 40 + (y / 110 % 2) * 55; x < W; x += 110) { for (let p = 0; p < 6; p++) { const a = p * TAU / 6; ellipse(ctx, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 8, 4, a); ctx.fill(); } }
    // window (jharokha arch)
    const wx0 = 1180, wy0 = 160, ww = 380, wh = 420;
    // moonbeam
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const bg = ctx.createLinearGradient(wx0, wy0, 700, 1000); bg.addColorStop(0, 'rgba(160,180,255,0.20)'); bg.addColorStop(1, 'rgba(160,180,255,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(wx0, wy0 + 60); ctx.lineTo(wx0 + ww, wy0 + 60); ctx.lineTo(1000, 1080); ctx.lineTo(300, 1080); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.moveTo(wx0, wy0 + wh); ctx.lineTo(wx0, wy0 + 140); ctx.quadraticCurveTo(wx0, wy0, wx0 + ww / 2, wy0 - 30); ctx.quadraticCurveTo(wx0 + ww, wy0, wx0 + ww, wy0 + 140); ctx.lineTo(wx0 + ww, wy0 + wh); ctx.closePath();
    ctx.clip();
    ctx.fillStyle = vgrad(ctx, wy0 - 30, wy0 + wh, [[0, '#0a1240'], [1, '#2a3c8a']]); ctx.fillRect(wx0, wy0 - 40, ww, wh + 40);
    for (let k = 0; k < 60; k++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 2 + k)) + ')'; ctx.fillRect(wx0 + hash(k) * ww, wy0 - 30 + hash(k + 3) * wh * 0.8, 2, 2); }
    moon(ctx, wx0 + ww * 0.62, wy0 + 120, 54);
    ctx.restore();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(wx0, wy0 + wh); ctx.lineTo(wx0, wy0 + 140); ctx.quadraticCurveTo(wx0, wy0, wx0 + ww / 2, wy0 - 30); ctx.quadraticCurveTo(wx0 + ww, wy0, wx0 + ww, wy0 + 140); ctx.lineTo(wx0 + ww, wy0 + wh); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx0 + ww / 2, wy0 - 30); ctx.lineTo(wx0 + ww / 2, wy0 + wh); ctx.moveTo(wx0, wy0 + 220); ctx.lineTo(wx0 + ww, wy0 + 220); ctx.stroke();
    ctx.fillStyle = '#6b4220'; ctx.fillRect(wx0 - 30, wy0 + wh, ww + 60, 26);
    // floor
    ctx.fillStyle = vgrad(ctx, 800, H, [[0, '#3a2a4a'], [1, '#241a32']]); ctx.fillRect(0, 800, W, H - 800);
    // rug
    ctx.save(); ctx.translate(820, 930); ctx.scale(1, 0.28);
    ['#8c2f39', '#d9a441', '#1d6f8a', '#8c2f39'].forEach((c, k) => { ctx.fillStyle = c; ellipse(ctx, 0, 0, 560 - k * 90, 560 - k * 90); ctx.fill(); });
    ctx.restore();
    // bed (charpai) with sleeping child
    const bx = 260, by = 760;
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(bx, by, 560, 26); ctx.fillRect(bx + 10, by, 22, 130); ctx.fillRect(bx + 528, by, 22, 130);
    ctx.fillStyle = '#e9e1cf'; rrect(ctx, bx - 10, by - 40, 580, 50, 18); ctx.fill();
    ctx.fillStyle = '#fff6e6'; rrect(ctx, bx + 10, by - 86, 150, 56, 26); ctx.fill(); // pillow
    // child head
    const breathe = Math.sin(t * 1.6) * 3;
    ctx.fillStyle = SKIN; circle(ctx, bx + 110, by - 92, 34); ctx.fill(); ctx.strokeStyle = '#5a2e12'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#1a0f0a'; ctx.beginPath(); ctx.arc(bx + 110, by - 92, 34, Math.PI * 0.9, Math.PI * 1.9); ctx.fill();
    ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 124, by - 88, 7, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.strokeStyle = '#7a1f1f'; ctx.beginPath(); ctx.arc(bx + 128, by - 74, 7, 0.3, Math.PI - 0.6); ctx.stroke();
    ctx.fillStyle = 'rgba(255,110,110,0.4)'; circle(ctx, bx + 132, by - 80, 6); ctx.fill();
    // blanket (block print)
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(bx + 140, by - 60 - breathe); ctx.quadraticCurveTo(bx + 330, by - 120 - breathe, bx + 560, by - 46); ctx.lineTo(bx + 570, by + 14); ctx.lineTo(bx + 130, by + 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffcf4a';
    for (let k = 0; k < 14; k++) for (let j = 0; j < 2; j++) { const xx = bx + 170 + k * 28, yy = by - 40 + j * 30 - Math.sin((k / 14) * Math.PI) * 20 * (1 - j * 0.5); circle(ctx, xx, yy, 4); ctx.fill(); }
    ctx.fillStyle = '#ffcf4a'; ctx.fillRect(bx + 130, by + 6, 440, 8);
    // turban resting at the foot of the bed
    ctx.fillStyle = '#ff4f8b'; ellipse(ctx, bx + 520, by - 40, 36, 20); ctx.fill(); ctx.strokeStyle = '#7a1a3a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(bx + 520, by - 42, 28, 12, 0, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; circle(ctx, bx + 520, by - 52, 6); ctx.fill();
    // side table with lamp
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(930, 690, 120, 16); ctx.fillRect(950, 706, 14, 120); ctx.fillRect(1016, 706, 14, 120);
    diya(ctx, 990, 690, 1.4, t, 1);
    ctx.restore();
  },
  fg(ctx, S) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 30; k++) { // dust motes in the moonbeam
      const x = 500 + hash(k) * 700 + Math.sin(S.t * 0.3 + k) * 30, y = 300 + hash(k + 1) * 700 + Math.cos(S.t * 0.25 + k) * 20;
      ctx.fillStyle = 'rgba(200,210,255,' + (0.3 + 0.3 * Math.sin(S.t + k)) + ')'; circle(ctx, x, y, 1.8); ctx.fill();
    }
    ctx.restore();
  },
};

const SCENE_LIST = [
  ['dawn', 0, 10.6], ['village', 9.6, 30.6], ['fields', 29.7, 51.9], ['sky', 50.9, 60.6], ['river', 59.8, 70.8],
  ['mela', 70.0, 100.6], ['night', 99.6, 112.7], ['palace', 112.3, 140.6], ['home', 139.8, 999],
];
function scenesAt(t) {
  const out = [];
  for (const [name, a, b] of SCENE_LIST) {
    if (t < a || t >= b) continue;
    // fade in over the overlap with the previous scene
    const prev = SCENE_LIST.find(s => s[2] > a && s[1] < a);
    let w = 1;
    if (prev) w = smooth(a, prev[2], t);
    out.push([name, w]);
  }
  return out;
}
