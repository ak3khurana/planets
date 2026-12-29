// ------------------------------------------------------------------------
// The wooden horse (Indian folk-toy style, lacquered & painted) + its rider
// ------------------------------------------------------------------------
const WOOD = { hi: '#f28a4a', mid: '#d9542b', lo: '#9e3517', line: '#4a1a0b' };
const JHOOL = { base: '#145c7a', border: '#ffcf4a', dot: '#ffe9a8', pink: '#ff6fa8' };
const MANE = ['#e63946', '#ffb703', '#2ec4b6', '#ff5fa2', '#ffd23f', '#8ac926'];

const GAITS = {
  stand: { A: 0.0, B: 0.0, ph: [0, 0, 0, 0], bob: 0, pitch: 0 },
  trot: { A: 0.42, B: 0.85, ph: [0.5, 0.0, 0.0, 0.5], bob: 5, pitch: 0.02, double: true },
  gallop: { A: 0.72, B: 1.15, ph: [0.05, 0.0, 0.52, 0.42], bob: 13, pitch: 0.07 },
};
// leg order: [hindFar, hindNear, foreFar, foreNear]

function legAngles(gait, p, i) {
  const g = GAITS[gait];
  const w = TAU * (p + g.ph[i]);
  const fore = i >= 2;
  let a1 = g.A * Math.sin(w) + (fore ? 0.05 : -0.08);
  let bend = g.B * Math.max(0, Math.sin(w + 1.3));
  let a2 = fore ? a1 - bend : a1 + bend * 0.75 - 0.15 * g.A;
  return [a1, a2];
}

function poseFor(state) {
  // blend gait angles
  const out = [[0, 0], [0, 0], [0, 0], [0, 0]];
  let bob = 0, pitch = 0, tot = 0;
  for (const [gname, wgt] of Object.entries(state.gaits)) {
    if (wgt <= 0) continue;
    tot += wgt;
    if (gname === 'fly') {
      const s = Math.sin(TAU * state.p * 0.5);
      const fly = [[-0.95 + 0.12 * s, -0.25], [-0.75 + 0.12 * s, -0.35], [0.95 - 0.1 * s, -1.55], [0.75 - 0.1 * s, -1.35]];
      fly.forEach((a, i) => { out[i][0] += a[0] * wgt; out[i][1] += a[1] * wgt; });
      bob += (-6 * Math.sin(TAU * state.p * 0.5)) * wgt; pitch += -0.1 * wgt;
      continue;
    }
    if (gname === 'rear') {
      const s = Math.sin(TAU * state.p * 1.0);
      const rr = [[0.25, 0.05], [0.1, 0.12], [0.9 + 0.35 * s, -1.6], [1.1 - 0.35 * s, -1.4]];
      rr.forEach((a, i) => { out[i][0] += a[0] * wgt; out[i][1] += a[1] * wgt; });
      pitch += -0.5 * wgt; bob += -30 * wgt;
      continue;
    }
    const g = GAITS[gname];
    for (let i = 0; i < 4; i++) {
      const [a1, a2] = legAngles(gname, state.p, i);
      out[i][0] += a1 * wgt; out[i][1] += a2 * wgt;
    }
    const pb = g.double ? Math.abs(Math.sin(TAU * state.p)) : Math.max(0, Math.sin(TAU * state.p + 0.6));
    bob += -g.bob * pb * wgt;
    pitch += g.pitch * Math.sin(TAU * state.p + 1.0) * wgt;
  }
  if (tot > 0) { out.forEach(a => { a[0] /= tot; a[1] /= tot; }); bob /= tot; pitch /= tot; }
  return { legs: out, bob, pitch };
}

function drawLeg(ctx, x, y, a1, a2, far, s) {
  const L1 = 62, L2 = 60;
  const kx = x + Math.sin(a1) * L1, ky = y + Math.cos(a1) * L1;
  const fx = kx + Math.sin(a2) * L2, fy = ky + Math.cos(a2) * L2;
  const col = far ? '#8e2f14' : WOOD.mid, colHi = far ? '#a63c1c' : WOOD.hi;
  ctx.lineCap = 'round';
  // outline
  ctx.strokeStyle = WOOD.line; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
  ctx.lineWidth = 25; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
  ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  // highlight stripe
  ctx.strokeStyle = rgba(far ? '#c0542e' : '#ffb37a', 0.55); ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 5, y + 4); ctx.lineTo(kx - 5, ky); ctx.stroke();
  // painted bands
  ctx.strokeStyle = far ? '#b89220' : JHOOL.border; ctx.lineWidth = 19;
  ctx.lineCap = 'butt';
  const bx = lerp(kx, fx, 0.62), by = lerp(ky, fy, 0.62);
  ctx.beginPath(); ctx.moveTo(lerp(kx, fx, 0.55), lerp(ky, fy, 0.55)); ctx.lineTo(bx, by); ctx.stroke();
  // hoof
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(-a2);
  ctx.fillStyle = far ? '#1d1410' : '#2b1d16'; rrect(ctx, -13, -6, 26, 17, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-10, -4, 20, 3);
  ctx.restore();
  // joint peg
  ctx.fillStyle = far ? '#8a6d1c' : '#f6c945'; circle(ctx, kx, ky, 9); ctx.fill();
  ctx.strokeStyle = WOOD.line; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; circle(ctx, kx - 3, ky - 3, 3); ctx.fill();
  ctx.lineCap = 'round';
  return [fx, fy];
}

function bodyPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-120, -42);
  ctx.bezierCurveTo(-60, -58, 40, -60, 92, -50);
  ctx.bezierCurveTo(140, -42, 160, 0, 132, 34);
  ctx.bezierCurveTo(110, 56, 40, 52, 0, 50);
  ctx.bezierCurveTo(-50, 52, -110, 56, -138, 30);
  ctx.bezierCurveTo(-165, 5, -158, -32, -120, -42);
  ctx.closePath();
}
function neckHeadPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(55, -40);
  ctx.bezierCurveTo(70, -95, 92, -140, 112, -168); // back of neck
  ctx.bezierCurveTo(125, -186, 160, -184, 178, -166); // poll / forehead
  ctx.bezierCurveTo(196, -148, 212, -128, 224, -108); // nose bridge
  ctx.bezierCurveTo(232, -94, 222, -78, 204, -80); // muzzle
  ctx.bezierCurveTo(186, -82, 172, -92, 160, -104); // chin / jaw
  ctx.bezierCurveTo(150, -112, 146, -96, 150, -70); // throat
  ctx.bezierCurveTo(154, -40, 150, -10, 132, 20);
  ctx.closePath();
}

function drawHorse(ctx, x, y, sc, st) {
  // st: {t, p, gaits:{...}, eye:0..1 (open), glow:0..1, blink}
  const pose = poseFor(st);
  ctx.save();
  ctx.translate(x, y + pose.bob * sc);
  ctx.scale(sc, sc);
  ctx.rotate(pose.pitch);
  const t = st.t;
  // magic glow aura
  if (st.glow > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 20, -40, 330, '#ffd27a', 0.38 * st.glow); ctx.restore();
  }
  const LEG = [[-108, 28], [-92, 34], [88, 30], [104, 36]];
  // far legs
  drawLeg(ctx, LEG[0][0], LEG[0][1], pose.legs[0][0], pose.legs[0][1], true, sc);
  drawLeg(ctx, LEG[2][0], LEG[2][1], pose.legs[2][0], pose.legs[2][1], true, sc);
  // tail
  const sw = Math.sin(t * 7.0) * 0.25 + (st.speedN || 0) * 0.5;
  for (let k = 0; k < 7; k++) {
    const a = 2.55 + (k - 3) * 0.1 + sw * 0.6 + Math.sin(t * 9 + k) * 0.06 - (st.speedN || 0) * 0.55;
    const len = 120 + (k % 3) * 18;
    const cx1 = -150 + Math.cos(a - 0.4) * len * 0.5, cy1 = -30 + Math.sin(a - 0.4) * len * 0.5;
    const ex = -150 + Math.cos(a) * len, ey = -30 + Math.sin(a) * len + 10 * Math.sin(t * 8 + k);
    ctx.strokeStyle = WOOD.line; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-145, -28); ctx.quadraticCurveTo(cx1, cy1, ex, ey); ctx.stroke();
    ctx.strokeStyle = MANE[k % MANE.length]; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-145, -28); ctx.quadraticCurveTo(cx1, cy1, ex, ey); ctx.stroke();
  }
  ctx.fillStyle = '#ffcf4a'; circle(ctx, -146, -28, 11); ctx.fill(); ctx.strokeStyle = WOOD.line; ctx.lineWidth = 2.5; ctx.stroke();
  // body
  const bg = ctx.createLinearGradient(0, -60, 0, 56);
  bg.addColorStop(0, WOOD.hi); bg.addColorStop(0.45, WOOD.mid); bg.addColorStop(1, WOOD.lo);
  ctx.fillStyle = bg; bodyPath(ctx); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = WOOD.line; ctx.stroke();
  // wood grain
  ctx.save(); bodyPath(ctx); ctx.clip();
  ctx.strokeStyle = 'rgba(90,25,8,0.18)'; ctx.lineWidth = 2;
  for (let k = 0; k < 6; k++) {
    ctx.beginPath(); ctx.moveTo(-150, 20 + k * 6);
    ctx.bezierCurveTo(-60, 10 + k * 7, 40, 30 + k * 4, 150, 12 + k * 6); ctx.stroke();
  }
  // painted flowers on rump and chest
  const flower = (fx, fy, r, c1, c2) => {
    ctx.fillStyle = c1;
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ellipse(ctx, fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.7, r * 0.45, a); ctx.fill(); }
    ctx.fillStyle = c2; circle(ctx, fx, fy, r * 0.55); ctx.fill();
  };
  flower(-118, -2, 9, '#fff3d6', '#ffcf4a');
  flower(108, 4, 8, '#fff3d6', '#ff6fa8');
  ctx.fillStyle = '#fff3d6'; [[-128, 22], [-104, 24], [118, 24], [96, -20]].forEach(([a, b]) => { circle(ctx, a, b, 3); ctx.fill(); });
  // glossy highlight
  const hg = ctx.createLinearGradient(0, -60, 0, -20);
  hg.addColorStop(0, 'rgba(255,255,255,0.45)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg; ellipse(ctx, 10, -44, 120, 12, -0.02); ctx.fill();
  ctx.restore();
  // jhool (saddle cloth) with scalloped edge
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-78, -56); ctx.bezierCurveTo(-40, -62, 20, -62, 52, -56);
  ctx.lineTo(56, 22);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const xa = 56 - (i * 134) / n, xb = 56 - ((i + 1) * 134) / n;
    ctx.quadraticCurveTo((xa + xb) / 2, 42, xb, 22);
  }
  ctx.closePath();
  ctx.fillStyle = JHOOL.base; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = JHOOL.border; ctx.stroke();
  ctx.clip();
  ctx.fillStyle = '#0e4560'; ctx.fillRect(-80, 8, 140, 40);
  ctx.strokeStyle = JHOOL.border; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-80, 10); ctx.lineTo(60, 10); ctx.stroke();
  ctx.fillStyle = JHOOL.dot;
  for (let i = 0; i < 12; i++) { circle(ctx, -72 + i * 11.5, 17, 2.6); ctx.fill(); }
  // central mandala
  ctx.save(); ctx.translate(-12, -22);
  for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.fillStyle = i % 2 ? JHOOL.pink : '#ffcf4a'; ellipse(ctx, 0, -13, 5, 10); ctx.fill(); }
  ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, 6); ctx.fill(); ctx.fillStyle = '#e63946'; circle(ctx, 0, 0, 3); ctx.fill();
  ctx.restore();
  ctx.restore();
  // tassels hanging from jhool points
  for (let i = 0; i <= n; i++) {
    const tx = 56 - (i * 134) / n, ty = 24;
    const sway = Math.sin(t * 6 + i) * 4 - (st.speedN || 0) * 6;
    ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + sway, ty + 14); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#e63946' : '#ff6fa8'; ellipse(ctx, tx + sway, ty + 18, 4, 6); ctx.fill();
  }
  // near hind leg (in front of body)
  drawLeg(ctx, LEG[1][0], LEG[1][1], pose.legs[1][0], pose.legs[1][1], false, sc);
  // neck + head
  const ng = ctx.createLinearGradient(80, -180, 200, -40);
  ng.addColorStop(0, WOOD.hi); ng.addColorStop(0.55, WOOD.mid); ng.addColorStop(1, WOOD.lo);
  ctx.fillStyle = ng; neckHeadPath(ctx); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = WOOD.line; ctx.stroke();
  ctx.save(); neckHeadPath(ctx); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ellipse(ctx, 150, -168, 34, 9, 0.5); ctx.fill();
  // muzzle darker
  ctx.fillStyle = '#7a2a12'; ellipse(ctx, 214, -92, 22, 16, 0.6); ctx.fill();
  // neck necklace with bells
  ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(62, -52); ctx.quadraticCurveTo(105, -20, 152, -48); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const bx = lerp(72, 146, i / 4), by = -42 + Math.sin(i / 4 * Math.PI) * 18 + 8;
    ctx.fillStyle = '#ffd54a'; circle(ctx, bx, by, 6.5); ctx.fill(); ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#7a4b00'; circle(ctx, bx, by + 2.5, 1.6); ctx.fill();
  }
  // bridle
  ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(150, -175); ctx.quadraticCurveTo(170, -130, 196, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(176, -120); ctx.lineTo(214, -116); ctx.stroke();
  ctx.fillStyle = '#e63946'; circle(ctx, 176, -121, 6); ctx.fill();
  // nostril + mouth
  ctx.fillStyle = '#2a0e05'; ellipse(ctx, 220, -99, 4, 3, 0.6); ctx.fill();
  ctx.strokeStyle = '#2a0e05'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(206, -84); ctx.quadraticCurveTo(214, -80, 222, -86); ctx.stroke();
  // eye
  const eyeOpen = clamp(st.eye ?? 1) * (st.blink ? 0.1 : 1);
  ctx.save(); ctx.translate(160, -146);
  ctx.fillStyle = '#ffffff'; ellipse(ctx, 0, 0, 15, Math.max(1.5, 15 * eyeOpen)); ctx.fill();
  ctx.strokeStyle = WOOD.line; ctx.lineWidth = 3; ctx.stroke();
  if (eyeOpen > 0.25) {
    ctx.fillStyle = '#1b0a03'; circle(ctx, 4, 1, 9 * Math.min(1, eyeOpen * 1.2)); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, 7, -3, 3.5); ctx.fill(); circle(ctx, 1, 4, 1.6); ctx.fill();
  } else {
    ctx.strokeStyle = WOOD.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -2, 13, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // lashes
  ctx.strokeStyle = WOOD.line; ctx.lineWidth = 2.5;
  for (let k = 0; k < 3; k++) { const a = -2.4 + k * 0.45; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 15, Math.sin(a) * 15 * eyeOpen); ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22 * eyeOpen - 3); ctx.stroke(); }
  ctx.restore();
  // ear
  ctx.fillStyle = WOOD.mid; ctx.strokeStyle = WOOD.line; ctx.lineWidth = 4;
  const ew = Math.sin(t * 3) * 0.08;
  ctx.save(); ctx.translate(128, -176); ctx.rotate(-0.25 + ew);
  ctx.beginPath(); ctx.moveTo(-10, 6); ctx.quadraticCurveTo(-8, -30, 2, -44); ctx.quadraticCurveTo(12, -26, 12, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff9a7a'; ctx.beginPath(); ctx.moveTo(-3, 2); ctx.quadraticCurveTo(-2, -22, 2, -32); ctx.quadraticCurveTo(7, -20, 6, 2); ctx.fill();
  ctx.restore();
  // kalgi (plume)
  ctx.save(); ctx.translate(146, -184);
  const pf = Math.sin(t * 5) * 0.12 - (st.speedN || 0) * 0.35;
  ctx.rotate(pf - 0.35);
  for (let k = 0; k < 5; k++) {
    ctx.save(); ctx.rotate((k - 2) * 0.22);
    const g = ctx.createLinearGradient(0, 0, 0, -58);
    g.addColorStop(0, '#e63946'); g.addColorStop(0.6, '#ff5fa2'); g.addColorStop(1, '#ffd23f');
    ctx.fillStyle = g; ellipse(ctx, 0, -32, 7, 30); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#ffcf4a'; circle(ctx, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2ec4b6'; circle(ctx, 0, 0, 3); ctx.fill();
  ctx.restore();
  // mane tufts
  for (let k = 0; k < 8; k++) {
    const u = k / 7;
    const mx = lerp(118, 62, u), my = lerp(-170, -48, u);
    const fl = Math.sin(t * 11 + k * 0.9) * 0.18 - (st.speedN || 0) * 0.4;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(-2.4 + fl + u * 0.3);
    ctx.fillStyle = MANE[k % MANE.length]; ctx.strokeStyle = WOOD.line; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(34, -12, 42, 0); ctx.quadraticCurveTo(34, 12, 0, 9); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // near fore leg
  drawLeg(ctx, LEG[3][0], LEG[3][1], pose.legs[3][0], pose.legs[3][1], false, sc);
  // rider
  if (st.rider !== false) drawRider(ctx, -18, -54, st);
  ctx.restore();
  return pose;
}

const SKIN = '#b87445', SKIN_D = '#8f5530';
function drawRider(ctx, x, y, st) {
  const t = st.t;
  const bob = Math.sin(TAU * st.p + 0.9) * 3 * (st.speedN || 0);
  ctx.save(); ctx.translate(x, y + bob);
  const lean = 0.08 + 0.12 * (st.speedN || 0);
  // scarf (behind)
  const nx = 4, ny = -70;
  const sp = st.speedN || 0;
  ctx.save(); ctx.translate(nx, ny);
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    pts.push([-u * (70 + 70 * sp), u * (26 - 18 * sp) + Math.sin(t * 9 - u * 5) * (4 + 14 * u) * (0.4 + sp)]);
  }
  ctx.fillStyle = '#e63946'; ctx.strokeStyle = '#7a1018'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b - 6 * (1 - i / 10)) : ctx.moveTo(a, b - 6));
  for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + 6 * (1 - i / 14));
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffcf4a';
  const tip = pts[pts.length - 1]; circle(ctx, tip[0], tip[1], 4); ctx.fill();
  ctx.restore();
  ctx.rotate(lean);
  // far arm (back)
  ctx.strokeStyle = SKIN_D; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -56); ctx.quadraticCurveTo(14, -30, 40, -34); ctx.stroke();
  // torso (kurta)
  const kg = ctx.createLinearGradient(-30, -70, 30, 10);
  kg.addColorStop(0, '#ffb347'); kg.addColorStop(1, '#f2791c');
  ctx.fillStyle = kg; ctx.strokeStyle = '#7a3a06'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-14, -66); ctx.quadraticCurveTo(-28, -30, -34, 4); ctx.quadraticCurveTo(-4, 12, 30, 4);
  ctx.quadraticCurveTo(24, -30, 16, -66); ctx.quadraticCurveTo(0, -72, -14, -66); ctx.closePath(); ctx.fill(); ctx.stroke();
  // kurta embroidery
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(4, -64); ctx.lineTo(6, -36); ctx.stroke();
  ctx.fillStyle = '#e63946'; [-56, -48, -40].forEach(yy => { circle(ctx, 6, yy, 2.2); ctx.fill(); });
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-33, 2); ctx.quadraticCurveTo(-4, 10, 30, 2); ctx.stroke();
  // leg (near) white pajama + jutti
  ctx.save(); ctx.rotate(-lean);
  ctx.strokeStyle = '#7a6a5a'; ctx.lineWidth = 19; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 20); ctx.lineTo(20, 56); ctx.stroke();
  ctx.strokeStyle = '#fbf6ec'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 20); ctx.lineTo(20, 56); ctx.stroke();
  ctx.fillStyle = '#e63946'; ctx.strokeStyle = '#6a0f16'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(10, 56); ctx.quadraticCurveTo(22, 50, 36, 58); ctx.quadraticCurveTo(44, 54, 42, 62); ctx.quadraticCurveTo(26, 70, 10, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffcf4a'; circle(ctx, 24, 59, 2.5); ctx.fill();
  ctx.restore();
  // head
  const hx = 2, hy = -100;
  ctx.save(); ctx.translate(hx, hy);
  ctx.rotate(Math.sin(t * 2.2) * 0.04 + (st.headTilt || 0));
  // neck
  ctx.fillStyle = SKIN_D; ctx.fillRect(-7, 20, 14, 14);
  // face
  ctx.fillStyle = SKIN; ctx.strokeStyle = '#5a2e12'; ctx.lineWidth = 3.5;
  circle(ctx, 0, 0, 30); ctx.fill(); ctx.stroke();
  // ear
  ctx.fillStyle = SKIN; ellipse(ctx, -16, 2, 7, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffcf4a'; circle(ctx, -17, 12, 2.6); ctx.fill();
  // hair under turban
  ctx.fillStyle = '#1a0f0a';
  ctx.beginPath(); ctx.arc(0, 0, 30, Math.PI * 0.85, Math.PI * 1.55); ctx.lineTo(-4, -8); ctx.closePath(); ctx.fill();
  // cheek
  ctx.fillStyle = 'rgba(255,110,110,0.45)'; circle(ctx, 16, 9, 6.5); ctx.fill();
  // eye
  const ex = 14, ey = -4;
  const open = clamp(st.riderEye ?? 1) * (st.blink2 ? 0.1 : 1);
  if (open > 0.3) {
    ctx.fillStyle = '#ffffff'; ellipse(ctx, ex, ey, 7, 8 * open); ctx.fill();
    ctx.fillStyle = '#1a0f0a'; circle(ctx, ex + 2, ey + 0.5, 5 * open); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, ex + 3.5, ey - 2, 1.8); ctx.fill();
  } else {
    ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(ex, ey - 2, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex - 6, ey - 13); ctx.quadraticCurveTo(ex + 1, ey - 17, ex + 9, ey - 13); ctx.stroke();
  // nose + smile
  ctx.strokeStyle = '#5a2e12'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(28, 2); ctx.quadraticCurveTo(32, 8, 27, 9); ctx.stroke();
  const smile = st.smile ?? 1;
  ctx.fillStyle = '#7a1f1f';
  ctx.beginPath(); ctx.moveTo(12, 16); ctx.quadraticCurveTo(20, 16 + 9 * smile, 27, 14); ctx.quadraticCurveTo(20, 18, 12, 16); ctx.fill();
  ctx.strokeStyle = '#5a1515'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(12, 16); ctx.quadraticCurveTo(20, 16 + 9 * smile, 27, 14); ctx.stroke();
  // turban (safa)
  ctx.save();
  const tg = ctx.createLinearGradient(-30, -40, 30, -10);
  tg.addColorStop(0, '#ff4f8b'); tg.addColorStop(1, '#ff9f1c');
  ctx.fillStyle = tg; ctx.strokeStyle = '#7a1a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-31, -4); ctx.quadraticCurveTo(-36, -40, 0, -46); ctx.quadraticCurveTo(34, -44, 31, -10);
  ctx.quadraticCurveTo(0, -20, -31, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 2.5;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-28, -12 - k * 10); ctx.quadraticCurveTo(0, -24 - k * 9, 29, -16 - k * 9); ctx.stroke(); }
  // tail of the turban
  const tw = Math.sin(t * 8) * 4;
  ctx.fillStyle = '#ff4f8b'; ctx.beginPath(); ctx.moveTo(-29, -12); ctx.quadraticCurveTo(-40 - 8 * sp, 6 + tw * 0.5, -38 - 16 * sp, 30 - 8 * sp + tw);
  ctx.quadraticCurveTo(-30, 26, -24, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // kalgi + jewel
  ctx.fillStyle = '#ffd23f'; circle(ctx, 8, -30, 6); ctx.fill(); ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2ec4b6'; circle(ctx, 8, -30, 3); ctx.fill();
  ctx.save(); ctx.translate(6, -36); ctx.rotate(-0.5 + Math.sin(t * 6) * 0.1 - sp * 0.4);
  ctx.fillStyle = '#ffffff'; ellipse(ctx, 0, -14, 5, 15); ctx.fill(); ctx.strokeStyle = '#d0c8b0'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.restore(); // head
  // near arm + reins
  ctx.strokeStyle = '#f2791c'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, -58); ctx.quadraticCurveTo(22, -40, 44, -40); ctx.stroke();
  ctx.fillStyle = SKIN; circle(ctx, 48, -40, 7.5); ctx.fill(); ctx.strokeStyle = '#5a2e12'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  // reins (in horse space)
  ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 46, y - 46 + bob); ctx.quadraticCurveTo(x + 140, y - 20, 214, -102); ctx.stroke();
}
