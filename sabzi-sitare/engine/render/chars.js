// The cast: 20 vegetable characters + Mitthu the parrot. All drawn procedurally.
const { clamp, lerp, shade, rgba, ellipse, star, rrect, rand } = require('./core');

const OUTW = 6;
const TAU = Math.PI * 2;

// ------------------------------------------------------------------------------ primitives
function gradFill(ctx, x, y, r, C, hx = -0.35, hy = -0.45) {
  const g = ctx.createRadialGradient(x + hx * r, y + hy * r, r * 0.05, x, y, r * 1.08);
  g.addColorStop(0, C.light); g.addColorStop(0.45, C.col); g.addColorStop(1, C.dark);
  return g;
}
function linGrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function fillStroke(ctx, fill, stroke, lw = OUTW) {
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function leafPath(ctx, len, wid, curl = 0) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.25, -wid * 1.1, len * 0.75, -wid * 0.9 + curl, len, curl);
  ctx.bezierCurveTo(len * 0.75, wid * 0.9 + curl, len * 0.25, wid * 1.1, 0, 0);
  ctx.closePath();
}
function leaf(ctx, x, y, len, wid, ang, fill, stroke, vein = true, curl = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  leafPath(ctx, len, wid, curl);
  fillStroke(ctx, fill, stroke, 5);
  if (vein) {
    ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.quadraticCurveTo(len * 0.5, curl * 0.4, len * 0.92, curl);
    ctx.strokeStyle = rgba('#ffffff', 0.45); ctx.lineWidth = 3; ctx.stroke();
    for (let i = 1; i <= 3; i++) {
      const px = len * (0.2 + i * 0.18);
      ctx.beginPath(); ctx.moveTo(px, curl * px / len * 0.5); ctx.lineTo(px + len * 0.1, -wid * 0.5);
      ctx.moveTo(px, curl * px / len * 0.5); ctx.lineTo(px + len * 0.1, wid * 0.5); ctx.stroke();
    }
  }
  ctx.restore();
}
function frond(ctx, x, y, len, ang, col, out, sway = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + sway);
  ctx.strokeStyle = out; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -10, len, 0); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const px = len * (0.3 + i * 0.16), sz = 26 - i * 3;
    for (const sgn of [-1, 1]) {
      ctx.save(); ctx.translate(px, -4); ctx.rotate(sgn * 0.9);
      leafPath(ctx, sz, sz * 0.45); fillStroke(ctx, col, out, 3.5); ctx.restore();
    }
  }
  ctx.save(); ctx.translate(len, 0); leafPath(ctx, 30, 13); fillStroke(ctx, col, out, 3.5); ctx.restore();
  ctx.restore();
}
function stem(ctx, x, y, w, h, col, out, bend = 8) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w / 2 + bend, y - h * 0.6, x - w / 2 + bend * 1.6, y - h);
  ctx.lineTo(x + w / 2 + bend * 1.6, y - h);
  ctx.quadraticCurveTo(x + w / 2 + bend, y - h * 0.6, x + w / 2, y);
  ctx.closePath();
  fillStroke(ctx, col, out, 5);
}
function highlight(ctx, x, y, rx, ry, rot, a = 0.55) {
  ellipse(ctx, x, y, rx, ry, rot); ctx.fillStyle = rgba('#ffffff', a); ctx.fill();
}
// closed path through points of a "polar" shape r(θ)
function polar(ctx, cx, cy, fn, n = 90) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU, [rx, ry] = fn(a);
    const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function dots(ctx, pts, r, col) { ctx.fillStyle = col; for (const [x, y, k] of pts) { ellipse(ctx, x, y, r * (k || 1), r * 0.8 * (k || 1)); ctx.fill(); } }

// ------------------------------------------------------------------------------ face
function face(ctx, x, y, s, st, C) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const out = C.faceOut || '#2b1a10';
  const blink = st.blink || 0, look = st.look || [0, 0];
  const wow = st.mood === 'wow';
  // cheeks
  ctx.fillStyle = rgba(C.cheek || '#ff6f6f', 0.45);
  ellipse(ctx, -74, 36, 22, 13); ctx.fill(); ellipse(ctx, 74, 36, 22, 13); ctx.fill();
  if (st.mask) {
    ctx.beginPath();
    ctx.moveTo(-98, -18); ctx.quadraticCurveTo(-60, -52, 0, -30); ctx.quadraticCurveTo(60, -52, 98, -18);
    ctx.quadraticCurveTo(84, 30, 40, 30); ctx.quadraticCurveTo(10, 30, 0, 14); ctx.quadraticCurveTo(-10, 30, -40, 30);
    ctx.quadraticCurveTo(-84, 30, -98, -18); ctx.closePath();
    ctx.fillStyle = st.mask; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = out; ctx.stroke();
  }
  // eyes
  for (const sx of [-1, 1]) {
    const ex = sx * 44, ey = -4;
    ctx.save(); ctx.translate(ex, ey);
    if (blink > 0.85) {
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.quadraticCurveTo(0, 14, 24, 2);
      ctx.strokeStyle = out; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    } else {
      ctx.scale(1, 1 - blink);
      ellipse(ctx, 0, 0, 27, wow ? 36 : 33); fillStroke(ctx, '#ffffff', out, 5);
      const px = look[0] * 9, py = look[1] * 9 + 3;
      ellipse(ctx, px, py, 15, 16); ctx.fillStyle = '#1d1d1d'; ctx.fill();
      ellipse(ctx, px - 5, py - 7, 6, 6); ctx.fillStyle = '#fff'; ctx.fill();
      ellipse(ctx, px + 6, py + 5, 2.6, 2.6); ctx.fill();
    }
    ctx.restore();
    // brows
    ctx.beginPath();
    const by = wow ? -58 : -48;
    ctx.moveTo(ex - 18, by + 4); ctx.quadraticCurveTo(ex, by - 8 - (st.brow || 0), ex + 18, by + 4);
    ctx.strokeStyle = out; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  }
  // mouth
  const m = clamp(st.mouth || 0);
  ctx.translate(0, 46);
  if (wow && m < 0.1) {
    ellipse(ctx, 0, 6, 13, 16); fillStroke(ctx, '#7a1c1c', out, 4.5);
  } else if (m > 0.06) {
    const w = 26 + 8 * m, h = 10 + 34 * m;
    ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, 7, w, 0);
    ctx.bezierCurveTo(w * 0.9, h * 0.9, w * 0.4, h * 1.25, 0, h * 1.25);
    ctx.bezierCurveTo(-w * 0.4, h * 1.25, -w * 0.9, h * 0.9, -w, 0); ctx.closePath();
    ctx.fillStyle = '#7a1c1c'; ctx.fill();
    ctx.save(); ctx.clip(); ellipse(ctx, 0, h * 1.2, w * 0.62, h * 0.55); ctx.fillStyle = '#ff7f8e'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.6, -2, w * 1.2, Math.min(8, h * 0.25)); ctx.restore();
    ctx.lineWidth = 4.5; ctx.strokeStyle = out; ctx.lineJoin = 'round'; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.quadraticCurveTo(0, 26, 28, 0);
    ctx.strokeStyle = out; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------------------ limbs
function limb(ctx, x0, y0, x1, y1, bend, w, col) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx - dy / L * bend, my + dx / L * bend, x1, y1);
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function hand(ctx, x, y, r, out) {
  ellipse(ctx, x, y, r, r * 0.92); fillStroke(ctx, '#ffffff', out, 4.5);
  ctx.beginPath(); ctx.moveTo(x - r * 0.3, y - r * 0.55); ctx.lineTo(x - r * 0.3, y - r * 0.05);
  ctx.moveTo(x + r * 0.15, y - r * 0.6); ctx.lineTo(x + r * 0.15, y - r * 0.05);
  ctx.strokeStyle = rgba('#000000', 0.25); ctx.lineWidth = 3; ctx.stroke();
}
function shoe(ctx, x, y, dir, out, col = '#5d4037') {
  ellipse(ctx, x + dir * 12, y - 12, 32, 17); fillStroke(ctx, col, out, 4.5);
  highlight(ctx, x + dir * 4, y - 20, 12, 5, 0, 0.35);
}

function poseHands(pose, t, side, sh, beat, faceP) {
  // returns hand offset from shoulder for side (-1 left, +1 right)
  const w = Math.sin(t * 2.1 + side) * 6;
  switch (pose) {
    case 'wave':
      if (side > 0) return [70 + 18 * Math.sin(t * 11), -120 + 6 * Math.cos(t * 11)];
      return [-58, 78 + w];
    case 'cheer':
      return [side * (85 + 6 * Math.sin(t * 9)), -125 + 8 * Math.sin(t * 9 + side)];
    case 'dance': {
      const ph = Math.sin(beat * Math.PI + (side > 0 ? 0 : Math.PI));
      return [side * (90 + 10 * ph), -40 - 80 * Math.max(0, ph)];
    }
    case 'point':
      if (side > 0) return [140, -12 + 4 * Math.sin(t * 3)];
      return [-58, 78 + w];
    case 'think':
      if (side > 0) return [faceP[0] + 30 - sh[0], faceP[1] + 78 - sh[1]];
      return [-58, 78 + w];
    case 'hips':
      return [side * 40, 60];
    default:
      return [side * 62, 78 + w];
  }
}

// ------------------------------------------------------------------------------ vegetables
// Each: colours, face [x,y,scale], shoulders [x,y], hips [x,y], height, body(), optional back()/top()
const V = {};

V.tamatar = {
  col: '#e53935', face: [0, -192, 1], sh: [150, -180], hip: [52, -58], h: 400,
  body(ctx, C) {
    ellipse(ctx, 0, -200, 160, 145); fillStroke(ctx, gradFill(ctx, 0, -200, 160, C), C.out);
    ctx.strokeStyle = rgba(C.dark, 0.35); ctx.lineWidth = 5;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 40, -335); ctx.quadraticCurveTo(sx * 150, -200, sx * 45, -64); ctx.stroke(); }
    highlight(ctx, -82, -275, 38, 18, -0.6); highlight(ctx, -122, -232, 9, 7, 0);
  },
  top(ctx, C) {
    ctx.save(); ctx.translate(0, -338); ctx.scale(1, 0.5);
    star(ctx, 0, 0, 82, 22, 6, -Math.PI / 2 + 0.25); fillStroke(ctx, '#43a047', '#1b5e20', 8); ctx.restore();
    stem(ctx, 0, -340, 18, 42, '#388e3c', '#1b5e20', 6);
  },
};

V.aloo = {
  col: '#c89b5a', face: [0, -178, 1], sh: [158, -168], hip: [58, -60], h: 330,
  body(ctx, C) {
    polar(ctx, 0, -180, (a) => { const k = 1 + 0.05 * Math.sin(3 * a + 1) + 0.035 * Math.sin(5 * a + 2) + 0.02 * Math.sin(8 * a); return [168 * k, 128 * k]; });
    fillStroke(ctx, gradFill(ctx, 0, -180, 168, C), C.out);
    dots(ctx, [[-110, -230, 1], [95, -250, 0.8], [120, -150, 1.1], [-60, -100, 0.7], [40, -300, 0.6], [-135, -150, 0.6]], 9, rgba(C.dark, 0.55));
    ctx.strokeStyle = rgba(C.dark, 0.5); ctx.lineWidth = 3.5;
    for (const [x, y] of [[-100, -232], [118, -152]]) { ctx.beginPath(); ctx.arc(x, y, 15, 0.3, 2.2); ctx.stroke(); }
    highlight(ctx, -80, -268, 40, 14, -0.35, 0.4);
  },
};

V.gajar = {
  col: '#fb8c00', face: [0, -262, 0.92], sh: [92, -228], hip: [40, -78], h: 470,
  back(ctx, C, t) {
    const sw = Math.sin(t * 2.3) * 0.05;
    frond(ctx, -10, -350, 120, -1.95, '#66bb6a', '#2e7d32', sw);
    frond(ctx, 10, -350, 120, -1.2, '#66bb6a', '#2e7d32', -sw);
    frond(ctx, 0, -352, 135, -1.57, '#81c784', '#2e7d32', sw * 0.6);
  },
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-108, -330); ctx.quadraticCurveTo(0, -372, 108, -330);
    ctx.bezierCurveTo(118, -230, 70, -110, 8, -38);
    ctx.quadraticCurveTo(0, -30, -8, -38);
    ctx.bezierCurveTo(-70, -110, -118, -230, -108, -330); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, -110, 0, 110, 0, [[0, C.light], [0.4, C.col], [1, C.dark]]), C.out);
    ctx.strokeStyle = rgba(C.dark, 0.55); ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    for (const [x, y, w] of [[-60, -170, 34], [50, -140, 28], [-40, -100, 22], [60, -205, 30], [-75, -235, 24]]) {
      ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + 6, x + w / 2, y); ctx.stroke();
    }
    highlight(ctx, -62, -305, 26, 12, -0.3, 0.45);
  },
};

V.pyaz = {
  col: '#b0417a', face: [0, -175, 1], sh: [146, -170], hip: [50, -58], h: 420,
  back(ctx, C) {
    ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const x of [-22, -8, 6, 20]) { ctx.beginPath(); ctx.moveTo(x, -58); ctx.quadraticCurveTo(x * 1.6, -38, x * 1.3 + 6, -22); ctx.stroke(); }
  },
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(0, -372);
    ctx.bezierCurveTo(30, -300, 160, -280, 160, -170);
    ctx.bezierCurveTo(160, -90, 90, -55, 0, -55);
    ctx.bezierCurveTo(-90, -55, -160, -90, -160, -170);
    ctx.bezierCurveTo(-160, -280, -30, -300, 0, -372); ctx.closePath();
    fillStroke(ctx, gradFill(ctx, 0, -175, 165, C), C.out);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = rgba('#ffffff', 0.35); ctx.lineWidth = 4;
    for (const k of [-0.75, -0.4, 0.4, 0.75]) { ctx.beginPath(); ctx.moveTo(0, -365); ctx.bezierCurveTo(k * 60, -300, k * 200, -230, k * 70, -58); ctx.stroke(); }
    ctx.restore();
    highlight(ctx, -85, -235, 30, 16, -0.7, 0.45);
  },
  top(ctx, C, t) {
    const sw = Math.sin(t * 2) * 4;
    ctx.strokeStyle = '#2e7d32'; ctx.lineCap = 'round';
    for (const [dx, h, c] of [[-8, 60, '#66bb6a'], [8, 50, '#81c784']]) {
      ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(dx * 0.5, -360); ctx.quadraticCurveTo(dx * 2 + sw, -360 - h * 0.6, dx * 3 + sw, -360 - h); ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = c; ctx.stroke(); ctx.strokeStyle = '#2e7d32';
    }
  },
};

V.baingan = {
  col: '#6a3fb5', face: [0, -170, 1], sh: [138, -165], hip: [50, -55], h: 440,
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-55, -330);
    ctx.bezierCurveTo(-65, -280, -150, -250, -150, -160);
    ctx.bezierCurveTo(-150, -80, -80, -45, 0, -45);
    ctx.bezierCurveTo(80, -45, 150, -80, 150, -160);
    ctx.bezierCurveTo(150, -250, 65, -280, 55, -330);
    ctx.quadraticCurveTo(0, -350, -55, -330); ctx.closePath();
    fillStroke(ctx, gradFill(ctx, 0, -170, 165, C, -0.4, -0.3), C.out);
    ctx.save(); ctx.translate(-88, -175); ctx.rotate(0.12);
    rrect(ctx, -12, -70, 24, 120, 12); ctx.fillStyle = rgba('#ffffff', 0.35); ctx.fill(); ctx.restore();
    highlight(ctx, -86, -268, 10, 8, 0, 0.5);
  },
  top(ctx, C, t) {
    ctx.beginPath();
    ctx.moveTo(-80, -318);
    const pts = [[-95, -262], [-45, -300], [-20, -250], [10, -298], [45, -255], [62, -302], [100, -268], [82, -318]];
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.quadraticCurveTo(0, -370, -80, -318); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, 0, -360, 0, -250, [[0, '#7cb342'], [1, '#33691e']]), '#1b5e20', 5);
    ctx.strokeStyle = '#33691e'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -345); ctx.quadraticCurveTo(8, -385, 30 + Math.sin(t * 2) * 3, -400); ctx.stroke();
    ctx.strokeStyle = '#689f38'; ctx.lineWidth = 10; ctx.stroke();
  },
};

V.bhindi = {
  col: '#7cb342', face: [0, -258, 0.86], sh: [84, -230], hip: [36, -80], h: 500,
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-62, -380);
    ctx.bezierCurveTo(-110, -320, -100, -160, -10, -40);
    ctx.quadraticCurveTo(0, -28, 10, -40);
    ctx.bezierCurveTo(100, -160, 110, -320, 62, -380);
    ctx.quadraticCurveTo(0, -398, -62, -380); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, -100, 0, 100, 0, [[0, C.light], [0.45, C.col], [1, C.dark]]), C.out);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = rgba(C.dark, 0.5); ctx.lineWidth = 4;
    for (const k of [-0.55, -0.2, 0.2, 0.55]) { ctx.beginPath(); ctx.moveTo(k * 110, -385); ctx.bezierCurveTo(k * 140, -300, k * 120, -150, 0, -35); ctx.stroke(); }
    ctx.restore();
    highlight(ctx, -50, -330, 12, 34, 0.15, 0.4);
  },
  top(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-66, -378);
    ctx.quadraticCurveTo(-40, -420, 0, -418); ctx.quadraticCurveTo(40, -420, 66, -378);
    ctx.quadraticCurveTo(0, -362, -66, -378); ctx.closePath();
    fillStroke(ctx, '#9ccc65', '#33691e', 5);
    stem(ctx, 0, -414, 20, 36, '#689f38', '#33691e', 5);
  },
};

V.phoolgobhi = {
  col: '#fff3d6', face: [0, -238, 0.95], sh: [150, -170], hip: [52, -58], h: 400,
  back(ctx, C, t) {
    const lc = '#66bb6a', lo = '#2e7d32';
    const sw = Math.sin(t * 1.8) * 0.03;
    leaf(ctx, -40, -110, 200, 70, Math.PI + 0.55 + sw, lc, lo);
    leaf(ctx, 40, -110, 200, 70, -0.55 - sw, lc, lo);
    leaf(ctx, -30, -70, 190, 66, Math.PI + 0.15, '#81c784', lo);
    leaf(ctx, 30, -70, 190, 66, -0.15, '#81c784', lo);
  },
  body(ctx, C) {
    const bumps = [];
    for (let i = 0; i < 26; i++) {
      const a = Math.PI + (i / 25) * Math.PI;
      bumps.push([Math.cos(a) * 150, -170 + Math.sin(a) * 170 * 1.05, 44]);
    }
    ctx.beginPath();
    ellipse(ctx, 0, -195, 150, 150);
    for (const [x, y, r] of bumps) ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = C.out; ctx.save(); ctx.translate(0, 0);
    // outline pass
    for (const [x, y, r] of bumps) { ellipse(ctx, x, y, r + 5, r + 5); ctx.fill(); }
    ellipse(ctx, 0, -190, 155, 150); ctx.fill();
    ctx.restore();
    const g = gradFill(ctx, 0, -210, 190, { light: '#ffffff', col: C.col, dark: '#e8c98a' });
    for (const [x, y, r] of bumps) { ellipse(ctx, x, y, r, r); ctx.fillStyle = g; ctx.fill(); }
    ellipse(ctx, 0, -190, 150, 145); ctx.fillStyle = g; ctx.fill();
    // inner floret texture
    ctx.strokeStyle = rgba('#d9b26a', 0.55); ctx.lineWidth = 3.5;
    const inner = [[-90, -300], [-20, -320], [60, -305], [110, -250], [-120, -230], [100, -150], [-110, -130], [-40, -110], [50, -100]];
    for (const [x, y] of inner) { ctx.beginPath(); ctx.arc(x, y, 30, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke(); }
    // front leaves hug the bottom
    leaf(ctx, -10, -55, 170, 52, Math.PI + 0.42, '#7cb342', '#2e7d32');
    leaf(ctx, 10, -55, 170, 52, -0.42, '#7cb342', '#2e7d32');
  },
};

V.pattagobhi = {
  col: '#8bc34a', face: [0, -198, 1], sh: [160, -180], hip: [52, -58], h: 380,
  body(ctx, C) {
    ellipse(ctx, 0, -200, 170, 155); fillStroke(ctx, gradFill(ctx, 0, -200, 170, C), C.out);
    // wrapped leaves
    ctx.save(); ellipse(ctx, 0, -200, 170, 155); ctx.clip();
    for (const [sx, k] of [[-1, 1], [1, 1], [-1, 0.6], [1, 0.6]]) {
      ctx.beginPath(); ctx.moveTo(sx * 10, -350);
      ctx.bezierCurveTo(sx * 200 * k, -330, sx * 210 * k, -120, sx * 30, -48);
      ctx.strokeStyle = rgba(C.dark, 0.55); ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.strokeStyle = rgba('#ffffff', 0.5); ctx.lineWidth = 4;
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(sx * 20, -90 - i * 50); ctx.quadraticCurveTo(sx * 80, -120 - i * 55, sx * 150, -110 - i * 60); ctx.stroke();
    }
    ctx.restore();
    // outer curly leaves at sides
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 60, -55);
      ctx.bezierCurveTo(sx * 200, -60, sx * 215, -200, sx * 175, -280);
      ctx.quadraticCurveTo(sx * 160, -240, sx * 140, -250);
      ctx.quadraticCurveTo(sx * 150, -200, sx * 120, -200);
      ctx.quadraticCurveTo(sx * 140, -140, sx * 100, -130);
      ctx.quadraticCurveTo(sx * 120, -90, sx * 60, -55); ctx.closePath();
      fillStroke(ctx, rgba('#aed581', 0.95), C.out, 5);
    }
    highlight(ctx, -60, -310, 36, 14, -0.2, 0.4);
  },
};

V.matar = {
  col: '#7cb342', face: [0, -265, 0.9], sh: [98, -230], hip: [42, -70], h: 470,
  body(ctx, C) {
    ctx.beginPath();
    const L = -60, T = -400;
    ctx.moveTo(0, L + 10);
    // scalloped right side
    const n = 5;
    for (let i = 0; i < n; i++) {
      const y0 = L + (T - L) * i / n, y1 = L + (T - L) * (i + 1) / n;
      const w = 110 - Math.abs(i - 1.8) * 14;
      ctx.quadraticCurveTo(w + 18, (y0 + y1) / 2, w * 0.85, y1);
    }
    ctx.quadraticCurveTo(20, T - 40, 0, T - 20);
    ctx.quadraticCurveTo(-20, T - 40, -95, T + 6);
    for (let i = n - 1; i >= 0; i--) {
      const y0 = L + (T - L) * (i + 1) / n, y1 = L + (T - L) * i / n;
      const w = 110 - Math.abs(i - 1.8) * 14;
      ctx.quadraticCurveTo(-w - 18, (y0 + y1) / 2, -w * 0.85, y1);
    }
    ctx.closePath();
    fillStroke(ctx, linGrad(ctx, -120, 0, 120, 0, [[0, C.light], [0.5, C.col], [1, C.dark]]), C.out);
    // seam
    ctx.beginPath(); ctx.moveTo(0, T - 18); ctx.quadraticCurveTo(14, -230, 0, L + 8);
    ctx.strokeStyle = rgba(C.dark, 0.5); ctx.lineWidth = 4; ctx.stroke();
    // open slit with peas peeking
    ctx.save(); ctx.translate(0, -125);
    ellipse(ctx, 0, 0, 62, 34); fillStroke(ctx, '#33691e', C.out, 4);
    for (const [x, y, r] of [[-30, 2, 20], [0, -2, 22], [30, 2, 20]]) {
      ellipse(ctx, x, y, r, r); fillStroke(ctx, linGrad(ctx, x - r, y - r, x + r, y + r, [[0, '#c5e1a5'], [1, '#689f38']]), '#33691e', 3);
      ellipse(ctx, x - 6, y - 2, 2.6, 3.2); ctx.fillStyle = '#1d1d1d'; ctx.fill();
      ellipse(ctx, x + 6, y - 2, 2.6, 3.2); ctx.fill();
    }
    ctx.restore();
    highlight(ctx, -55, -330, 12, 36, 0.1, 0.4);
  },
  top(ctx, C, t) {
    ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -418); ctx.quadraticCurveTo(10, -450, 40, -455);
    ctx.bezierCurveTo(70, -460, 75 + Math.sin(t * 2) * 4, -430, 55, -428); ctx.bezierCurveTo(42, -428, 45, -445, 58, -442); ctx.stroke();
    leaf(ctx, 0, -420, 55, 20, -2.4, '#8bc34a', '#33691e', false);
  },
};

V.palak = {
  col: '#43a047', face: [0, -262, 0.9], sh: [100, -200], hip: [42, -62], h: 470,
  back(ctx, C, t) {
    const sw = Math.sin(t * 2) * 0.04;
    for (const [ang, len, col] of [[-2.45, 250, '#388e3c'], [-0.69, 250, '#388e3c'], [-2.05, 290, '#43a047'], [-1.09, 290, '#43a047']]) {
      leaf(ctx, 0, -95, len, 80, ang + sw, col, '#1b5e20', true);
    }
  },
  body(ctx, C) {
    // central big leaf
    ctx.save(); ctx.translate(0, -95); ctx.rotate(-Math.PI / 2);
    leafPath(ctx, 340, 125); fillStroke(ctx, linGrad(ctx, 0, -120, 0, 120, [[0, '#66bb6a'], [0.5, '#4caf50'], [1, '#2e7d32']]), '#1b5e20');
    ctx.strokeStyle = rgba('#ffffff', 0.45); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(320, 0); ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const px = 40 + i * 48; ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + 40, -70 + i * 6); ctx.moveTo(px, 0); ctx.lineTo(px + 40, 70 - i * 6); ctx.stroke();
    }
    ctx.restore();
    // stems + band
    ctx.strokeStyle = '#7cb342'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(dx, -100); ctx.lineTo(dx * 0.7, -55); ctx.stroke(); }
    rrect(ctx, -36, -98, 72, 22, 8); fillStroke(ctx, '#e53935', '#8e1c1c', 4);
  },
};

V.kheera = {
  col: '#2e7d32', face: [0, -265, 0.95], sh: [86, -225], hip: [40, -68], h: 450,
  body(ctx, C) {
    rrect(ctx, -82, -415, 164, 370, 82); fillStroke(ctx, linGrad(ctx, -82, 0, 82, 0, [[0, '#4caf50'], [0.4, '#388e3c'], [1, '#1b5e20']]), '#0d3b12');
    ctx.save(); rrect(ctx, -82, -415, 164, 370, 82); ctx.clip();
    ctx.strokeStyle = rgba('#a5d6a7', 0.35); ctx.lineWidth = 12;
    for (const x of [-48, 0, 48]) { ctx.beginPath(); ctx.moveTo(x, -420); ctx.quadraticCurveTo(x * 1.25, -230, x, -40); ctx.stroke(); }
    ctx.restore();
    dots(ctx, [[-55, -360], [40, -380], [60, -300], [-60, -180], [55, -140], [-30, -100], [20, -330], [-45, -280], [62, -210]], 4.5, rgba('#e8f5e9', 0.7));
    highlight(ctx, -50, -360, 12, 40, 0.05, 0.4);
  },
  top(ctx, C) { stem(ctx, 0, -412, 20, 22, '#8d6e63', '#4e342e', 3); },
};

V.kaddu = {
  col: '#f57c00', face: [0, -180, 1.05], sh: [190, -170], hip: [60, -55], h: 390,
  body(ctx, C) {
    const g = gradFill(ctx, 0, -185, 200, C, -0.3, -0.4);
    const lobes = [[-120, 95], [120, 95], [-62, 120], [62, 120], [0, 125]];
    for (const [x, rx] of lobes) { ellipse(ctx, x, -182, rx, 140); fillStroke(ctx, g, C.out); }
    ctx.strokeStyle = rgba(C.dark, 0.45); ctx.lineWidth = 4;
    for (const x of [-35, 35]) { ctx.beginPath(); ctx.moveTo(x * 0.6, -315); ctx.quadraticCurveTo(x * 1.6, -185, x * 0.6, -48); ctx.stroke(); }
    highlight(ctx, -110, -255, 22, 34, 0.3, 0.4);
  },
  top(ctx, C, t) {
    ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -318); ctx.bezierCurveTo(60, -350, 95, -330, 85, -305); ctx.bezierCurveTo(78, -290, 62, -305, 72, -312); ctx.stroke();
    leaf(ctx, -10, -320, 90, 34, -2.7 + Math.sin(t * 2) * 0.05, '#7cb342', '#33691e');
    stem(ctx, 0, -310, 30, 50, '#6d4c41', '#3e2723', 12);
  },
};

V.mooli = {
  col: '#f4f7f2', face: [0, -262, 0.92], sh: [94, -226], hip: [40, -80], h: 500,
  back(ctx, C, t) {
    const sw = Math.sin(t * 2.1) * 0.05;
    leaf(ctx, -10, -345, 150, 44, -1.95 + sw, '#66bb6a', '#2e7d32', true, -8);
    leaf(ctx, 10, -345, 150, 44, -1.2 - sw, '#66bb6a', '#2e7d32', true, 8);
    leaf(ctx, 0, -348, 170, 48, -1.57 + sw * 0.5, '#81c784', '#2e7d32');
  },
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-100, -340); ctx.quadraticCurveTo(0, -372, 100, -340);
    ctx.bezierCurveTo(112, -240, 80, -120, 16, -52);
    ctx.quadraticCurveTo(6, -20, 4, 0);
    ctx.quadraticCurveTo(-2, -24, -16, -52);
    ctx.bezierCurveTo(-80, -120, -112, -240, -100, -340); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, 0, -360, 0, -40, [[0, '#dcedc8'], [0.25, '#ffffff'], [0.8, '#f3f3ef'], [1, '#e0e0d8']]), '#7d8a80');
    ctx.strokeStyle = rgba('#9aa59c', 0.5); ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const [x, y, w] of [[-55, -180, 30], [45, -150, 26], [-30, -110, 20], [55, -230, 26], [-70, -260, 22]]) {
      ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + 5, x + w / 2, y); ctx.stroke();
    }
    highlight(ctx, -60, -300, 18, 40, 0.15, 0.7);
  },
};

V.chukandar = {
  col: '#a4134d', face: [0, -178, 1], sh: [142, -175], hip: [50, -60], h: 440,
  back(ctx, C, t) {
    const sw = Math.sin(t * 2) * 0.05;
    for (const [ang, len] of [[-2.1, 150], [-1.05, 150], [-1.57, 175]]) {
      ctx.save(); ctx.translate(0, -300); ctx.rotate(ang + sw);
      ctx.strokeStyle = '#ad1457'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.45, 0); ctx.stroke();
      ctx.translate(len * 0.4, 0); leafPath(ctx, len * 0.75, 42); fillStroke(ctx, '#558b2f', '#1b5e20', 5);
      ctx.strokeStyle = '#d81b60'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.7, 0); ctx.stroke();
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * len * 0.16, 0); ctx.lineTo(i * len * 0.16 + 20, -24); ctx.moveTo(i * len * 0.16, 0); ctx.lineTo(i * len * 0.16 + 20, 24); ctx.stroke(); }
      ctx.restore();
    }
  },
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(0, -310);
    ctx.bezierCurveTo(100, -315, 150, -250, 150, -180);
    ctx.bezierCurveTo(150, -100, 70, -70, 18, -50);
    ctx.quadraticCurveTo(6, -22, 14, 4);
    ctx.quadraticCurveTo(-8, -20, -18, -50);
    ctx.bezierCurveTo(-70, -70, -150, -100, -150, -180);
    ctx.bezierCurveTo(-150, -250, -100, -315, 0, -310); ctx.closePath();
    fillStroke(ctx, gradFill(ctx, 0, -185, 160, C), C.out);
    ctx.strokeStyle = rgba(C.dark, 0.5); ctx.lineWidth = 3.5;
    for (const [x, y] of [[-90, -130], [100, -150], [-110, -220]]) { ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.quadraticCurveTo(x, y + 6, x + 14, y); ctx.stroke(); }
    highlight(ctx, -80, -255, 32, 15, -0.6, 0.45);
  },
};

V.shimla = {
  col: '#43a047', face: [0, -205, 1], sh: [150, -190], hip: [52, -60], h: 410,
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-40, -330);
    ctx.bezierCurveTo(-110, -350, -165, -310, -158, -220);
    ctx.bezierCurveTo(-152, -140, -150, -70, -95, -48);
    ctx.quadraticCurveTo(-55, -30, -30, -60);
    ctx.quadraticCurveTo(0, -35, 30, -60);
    ctx.quadraticCurveTo(55, -30, 95, -48);
    ctx.bezierCurveTo(150, -70, 152, -140, 158, -220);
    ctx.bezierCurveTo(165, -310, 110, -350, 40, -330);
    ctx.quadraticCurveTo(0, -310, -40, -330); ctx.closePath();
    fillStroke(ctx, gradFill(ctx, 0, -195, 175, C, -0.35, -0.35), C.out);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = rgba(C.dark, 0.45); ctx.lineWidth = 6;
    for (const x of [-60, 60]) { ctx.beginPath(); ctx.moveTo(x * 0.6, -320); ctx.quadraticCurveTo(x * 1.25, -200, x * 0.55, -55); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.translate(-105, -215);
    rrect(ctx, -11, -70, 22, 130, 11); ctx.fillStyle = rgba('#ffffff', 0.35); ctx.fill(); ctx.restore();
    highlight(ctx, 108, -265, 9, 22, 0, 0.35);
  },
  top(ctx, C) {
    ellipse(ctx, 0, -325, 45, 15); fillStroke(ctx, '#2e7d32', '#1b5e20', 5);
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -330); ctx.quadraticCurveTo(4, -380, 34, -392); ctx.stroke();
    ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 16; ctx.stroke();
  },
};

V.karela = {
  col: '#558b2f', face: [0, -262, 0.92], sh: [92, -228], hip: [40, -80], h: 500,
  body(ctx, C) {
    // spindle with warty edge
    polar(ctx, 0, -235, (a) => {
      const bump = 1 + 0.045 * Math.sin(a * 26) ;
      const ry = 195, rx = 102 * (0.72 + 0.28 * Math.abs(Math.cos(a)) ** 0.2);
      return [rx * bump * (0.9 + 0.1 * Math.cos(2 * a)), ry * bump];
    }, 200);
    ctx.save();
    ctx.translate(0, 0);
    fillStroke(ctx, linGrad(ctx, -100, 0, 100, 0, [[0, '#8bc34a'], [0.45, C.col], [1, '#2f5d1b']]), '#1b3d10');
    ctx.clip();
    ctx.fillStyle = rgba('#c5e1a5', 0.75);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) {
      const x = -80 + r * 27, y = -400 + i * 30 + (r % 2) * 15;
      const k = 1 - Math.abs(x) / 120;
      ellipse(ctx, x, y, 7 * k + 3, 10 * k + 3); ctx.fill();
    }
    ctx.restore();
    highlight(ctx, -48, -340, 12, 40, 0.1, 0.35);
  },
  top(ctx, C) { stem(ctx, 0, -425, 18, 34, '#689f38', '#33691e', 6); },
};

V.lauki = {
  col: '#9ccc65', face: [0, -182, 1], sh: [138, -175], hip: [50, -58], h: 520,
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-34, -470);
    ctx.quadraticCurveTo(0, -488, 34, -470);
    ctx.bezierCurveTo(40, -380, 70, -330, 120, -280);
    ctx.bezierCurveTo(170, -220, 155, -60, 0, -45);
    ctx.bezierCurveTo(-155, -60, -170, -220, -120, -280);
    ctx.bezierCurveTo(-70, -330, -40, -380, -34, -470); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, -150, 0, 150, 0, [[0, '#dcedc8'], [0.4, C.col], [1, '#689f38']]), '#33691e');
    dots(ctx, [[-80, -150], [60, -130], [100, -220], [-110, -230], [20, -300], [-30, -380], [10, -430], [-60, -100], [80, -80], [-10, -250]], 5, rgba('#f1f8e9', 0.8));
    highlight(ctx, -90, -220, 14, 50, 0.2, 0.45);
  },
  top(ctx, C) { stem(ctx, 0, -476, 18, 30, '#7cb342', '#33691e', 6); },
};

V.mirch = {
  col: '#43a047', face: [0, -300, 0.82], sh: [78, -262], hip: [32, -80], h: 500,
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(-70, -395);
    ctx.quadraticCurveTo(0, -420, 70, -395);
    ctx.bezierCurveTo(95, -270, 70, -150, 10, -60);
    ctx.quadraticCurveTo(-20, -15, -55, -18);
    ctx.quadraticCurveTo(-30, -40, -30, -80);
    ctx.bezierCurveTo(-75, -180, -95, -290, -70, -395); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, -90, 0, 90, 0, [[0, '#81c784'], [0.45, C.col], [1, '#1b5e20']]), '#0d3b12');
    ctx.save(); ctx.translate(-40, -300); ctx.rotate(0.08);
    rrect(ctx, -8, -70, 16, 150, 8); ctx.fillStyle = rgba('#ffffff', 0.4); ctx.fill(); ctx.restore();
  },
  top(ctx, C) {
    ctx.beginPath(); ctx.moveTo(-76, -392); ctx.quadraticCurveTo(-40, -440, 0, -435); ctx.quadraticCurveTo(40, -440, 76, -392);
    ctx.quadraticCurveTo(0, -372, -76, -392); ctx.closePath(); fillStroke(ctx, '#689f38', '#1b5e20', 5);
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -430); ctx.quadraticCurveTo(-8, -470, 24, -488); ctx.stroke();
    ctx.strokeStyle = '#7cb342'; ctx.lineWidth = 8; ctx.stroke();
  },
};

V.bhutta = {
  col: '#fdd835', face: [0, -265, 0.92], sh: [118, -220], hip: [44, -62], h: 500,
  back(ctx, C, t) {
    ctx.strokeStyle = '#c69c3f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * 6, -420); ctx.quadraticCurveTo(i * 14 + Math.sin(t * 2 + i) * 6, -470, i * 22, -490 - Math.abs(i) * -4); ctx.stroke();
    }
  },
  body(ctx, C) {
    ellipse(ctx, 0, -245, 108, 185); ctx.save(); fillStroke(ctx, '#fbc02d', '#a77b06');
    ellipse(ctx, 0, -245, 104, 181); ctx.clip();
    for (let r = 0; r < 15; r++) for (let c = -5; c <= 5; c++) {
      const y = -415 + r * 25, x = c * 21 + (r % 2) * 10;
      rrect(ctx, x - 9.5, y - 11, 19, 22, 8);
      ctx.fillStyle = linGrad(ctx, x - 9, y - 11, x + 9, y + 11, [[0, '#fff59d'], [0.5, '#fdd835'], [1, '#f9a825']]);
      ctx.fill(); ctx.strokeStyle = rgba('#c49000', 0.6); ctx.lineWidth = 2; ctx.stroke();
    }
    const sh = ctx.createLinearGradient(-104, 0, 104, 0);
    sh.addColorStop(0, rgba('#ffffff', 0.25)); sh.addColorStop(0.4, rgba('#ffffff', 0)); sh.addColorStop(1, rgba('#7a5200', 0.35));
    ctx.fillStyle = sh; ctx.fillRect(-110, -440, 220, 400);
    ctx.restore();
    // husks
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 10, -60);
      ctx.bezierCurveTo(sx * 140, -80, sx * 150, -250, sx * 95, -330);
      ctx.bezierCurveTo(sx * 105, -230, sx * 80, -130, sx * 10, -60); ctx.closePath();
      fillStroke(ctx, linGrad(ctx, sx * 20, 0, sx * 140, 0, [[0, '#9ccc65'], [1, '#558b2f']]), '#33691e', 5);
      ctx.beginPath(); ctx.moveTo(sx * 20, -70); ctx.quadraticCurveTo(sx * 110, -150, sx * 98, -300);
      ctx.strokeStyle = rgba('#ffffff', 0.4); ctx.lineWidth = 3; ctx.stroke();
    }
  },
};

V.shakarkand = {
  col: '#b5525c', face: [0, -232, 0.95], sh: [128, -200], hip: [46, -62], h: 450,
  body(ctx, C) {
    ctx.beginPath();
    ctx.moveTo(14, -428);
    ctx.bezierCurveTo(95, -405, 142, -305, 130, -212);
    ctx.bezierCurveTo(120, -122, 62, -62, -4, -40);
    ctx.bezierCurveTo(-82, -60, -138, -132, -130, -222);
    ctx.bezierCurveTo(-122, -322, -62, -405, 14, -428); ctx.closePath();
    fillStroke(ctx, gradFill(ctx, 0, -230, 170, C, -0.35, -0.4), C.out);
    ctx.strokeStyle = rgba(C.dark, 0.5); ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const [x, y, w] of [[-88, -150, 26], [84, -130, 22], [-84, -300, 20], [92, -290, 24], [30, -370, 18], [-20, -92, 22]]) {
      ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + 6, x + w / 2, y); ctx.stroke();
    }
    ctx.strokeStyle = '#8d5a4a'; ctx.lineWidth = 3;
    for (const [x, y, a] of [[128, -220, 0.2], [-130, -190, 2.9], [-112, -300, 3.4], [100, -330, -0.4]]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); ctx.stroke();
    }
    highlight(ctx, -64, -340, 30, 13, -1.0, 0.4);
  },
  top(ctx, C) {
    ctx.strokeStyle = C.out; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, -426); ctx.quadraticCurveTo(22, -452, 4, -466); ctx.stroke();
  },
};

// derive palette
for (const k in V) {
  const v = V[k];
  v.key = k;
  v.light = v.light || shade(v.col, 0.45);
  v.dark = v.dark || shade(v.col, -0.35);
  v.out = v.out || shade(v.col, -0.62);
  v.limb = v.limb || shade(v.col, -0.55);
}
V.mooli.out = '#6b7a70'; V.mooli.limb = '#6b7a70'; V.mooli.light = '#ffffff'; V.mooli.dark = '#cfd8dc';
V.phoolgobhi.out = '#8a6d3b'; V.phoolgobhi.limb = '#5d7a3a';
V.kheera.limb = '#1b5e20';
const SHOES = { tamatar: '#1e88e5', aloo: '#e53935', gajar: '#5e35b1', pyaz: '#00897b', baingan: '#fb8c00', bhindi: '#d81b60',
  phoolgobhi: '#1e88e5', pattagobhi: '#8e24aa', matar: '#f4511e', palak: '#fdd835', kheera: '#e53935', kaddu: '#3949ab',
  mooli: '#43a047', chukandar: '#fbc02d', shimla: '#e53935', karela: '#ff7043', lauki: '#7e57c2', mirch: '#e53935',
  bhutta: '#43a047', shakarkand: '#1e88e5' };
for (const k in SHOES) V[k].shoe = SHOES[k];

// ------------------------------------------------------------------------------ draw a vegetable character
function blinkAt(t, seed) {
  const period = 3.2 + rand(seed) * 1.6;
  const ph = (t + rand(seed + 3) * 5) % period;
  return ph < 0.14 ? Math.sin(Math.PI * ph / 0.14) : 0;
}

function drawVeg(ctx, key, o = {}) {
  const v = V[key];
  const t = o.t || 0, s = o.s || 1;
  const C = { col: v.col, light: v.light, dark: v.dark, out: v.out };
  const pose = o.pose || 'idle';
  const beat = o.beat !== undefined ? o.beat : t * 1.8;
  ctx.save();
  ctx.translate(o.x || 0, o.y || 0);
  ctx.scale(s * (o.flip ? -1 : 1), s);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  // bounce / squash
  let by = 0, sq = 1, rot = o.rot || 0;
  if (pose === 'dance') { const b = Math.abs(Math.sin(beat * Math.PI)); by = -26 * b; sq = 1 + 0.05 * (1 - b) ** 4; rot += Math.sin(beat * Math.PI) * 0.06; }
  else if (pose === 'cheer') { by = -18 * Math.abs(Math.sin(t * 7)); }
  else if (!o.still) { by = -6 * Math.abs(Math.sin(t * 2.2 + (rand(key.length) * 3))); }
  if (o.hop) by -= o.hop;
  const legs = !o.noLimbs;
  const hip = v.hip, sh = v.sh;
  // legs
  if (legs) {
    for (const sd of [-1, 1]) {
      let fy = 0;
      if (pose === 'dance') fy = -Math.max(0, Math.sin(beat * Math.PI * 1 + (sd > 0 ? 0 : Math.PI))) * 22;
      const fx = sd * (hip[0] + 14);
      limb(ctx, sd * hip[0], hip[1] + by * 0.7, fx, fy - 14, sd * 10, 13, v.limb);
      shoe(ctx, fx, fy, sd, v.out, o.shoe || v.shoe || '#5d4037');
    }
  }
  ctx.save();
  ctx.translate(0, by);
  ctx.translate(0, -v.h * 0.3); ctx.rotate(rot); ctx.scale(1 / Math.sqrt(sq), sq); ctx.translate(0, v.h * 0.3);
  if (o.cape) drawCape(ctx, v, o.cape, t);
  if (v.back) v.back(ctx, C, t);
  v.body(ctx, C, t);
  if (v.top) v.top(ctx, C, t);
  if (o.hat === 'chef') chefHat(ctx, v);
  if (!o.faceless) {
    const look = o.look || [Math.sin(t * 0.7 + key.length) * 0.35, Math.cos(t * 0.5) * 0.2];
    face(ctx, v.face[0], v.face[1], v.face[2], { mouth: o.mouth || 0, blink: o.blink !== undefined ? o.blink : blinkAt(t, key.length), look, mood: o.mood, mask: o.mask }, { faceOut: o.faceOut, cheek: key === 'tamatar' || key === 'chukandar' || key === 'shakarkand' ? '#ffb3b3' : '#ff6f6f' });
  }
  // arms
  if (legs) {
    for (const sd of [-1, 1]) {
      const [hx, hy] = poseHands(pose, t, sd, [sd * sh[0], sh[1]], beat, v.face);
      const x0 = sd * sh[0], y0 = sh[1];
      const x1 = x0 + hx, y1 = y0 + hy;
      limb(ctx, x0, y0, x1, y1, -sd * 22, 13, v.limb);
      hand(ctx, x1, y1, 21, v.out);
    }
  }
  ctx.restore();
  ctx.restore();
}

function drawCape(ctx, v, col, t) {
  const top = v.sh[1] - 40, w = v.sh[0];
  const bot = Math.min(v.sh[1] + 170, v.hip[1] - 10);
  ctx.beginPath();
  ctx.moveTo(-w * 0.55, top);
  ctx.quadraticCurveTo(-w * 1.5, top + 40, -w * 1.85 + Math.sin(t * 6) * 16, bot + Math.sin(t * 7) * 8);
  const n = 6;
  for (let i = 1; i <= n; i++) {
    const x = -w * 1.85 + (w * 3.7) * i / n + Math.sin(t * 6 + i) * 10;
    ctx.quadraticCurveTo(x - w * 0.3, bot + 28 + Math.sin(t * 7 + i * 1.3) * 10, x, bot + Math.sin(t * 7 + i) * 8);
  }
  ctx.quadraticCurveTo(w * 1.5, top + 40, w * 0.55, top);
  ctx.closePath();
  fillStroke(ctx, linGrad(ctx, 0, top, 0, bot + 30, [[0, shade(col, 0.15)], [1, shade(col, -0.3)]]), shade(col, -0.6), 5);
}

function chefHat(ctx, v) {
  const topY = -v.h + (v.key === 'tamatar' ? 30 : 10);
  ctx.save(); ctx.translate(0, topY);
  ctx.beginPath();
  ctx.arc(-45, -40, 40, Math.PI * 0.7, Math.PI * 1.8);
  ctx.arc(0, -65, 45, Math.PI * 1.1, Math.PI * 1.9);
  ctx.arc(45, -40, 40, Math.PI * 1.2, Math.PI * 2.3);
  ctx.lineTo(50, 10); ctx.lineTo(-50, 10); ctx.closePath();
  fillStroke(ctx, '#ffffff', '#9e9e9e', 5);
  rrect(ctx, -55, -5, 110, 32, 10); fillStroke(ctx, '#f5f5f5', '#9e9e9e', 5);
  ctx.restore();
}

// Draw only the body (no face/limbs), e.g. as a fruit on a plant.
function drawVegBody(ctx, key, x, y, s, t = 0, faceless = true) {
  drawVeg(ctx, key, { x, y, s, t, noLimbs: true, faceless, still: true });
}

// ------------------------------------------------------------------------------ Mitthu the parrot
function drawParrot(ctx, o = {}) {
  const t = o.t || 0, s = o.s || 1, m = clamp(o.mouth || 0);
  const pose = o.pose || 'idle';
  const beat = o.beat !== undefined ? o.beat : t * 1.6;
  ctx.save();
  ctx.translate(o.x || 0, o.y || 0);
  ctx.scale(s * (o.flip ? -1 : 1), s);
  const out = '#173d12';
  if (o.perch !== false) {
    ctx.save();
    rrect(ctx, -150, 2, 300, 26, 13); fillStroke(ctx, linGrad(ctx, 0, 2, 0, 28, [[0, '#a1887f'], [1, '#5d4037']]), '#3e2723', 5);
    leaf(ctx, 140, 12, 60, 22, 0.4, '#66bb6a', '#2e7d32', false);
    leaf(ctx, -140, 12, 55, 20, Math.PI - 0.5, '#66bb6a', '#2e7d32', false);
    ctx.restore();
  }
  let by = -4 * Math.abs(Math.sin(t * 2.4)), tilt = Math.sin(t * 1.3) * 0.04;
  if (pose === 'dance') { by = -16 * Math.abs(Math.sin(beat * Math.PI)); tilt = Math.sin(beat * Math.PI) * 0.12; }
  if (pose === 'cheer') { by = -14 * Math.abs(Math.sin(t * 7)); }
  // feet
  ctx.strokeStyle = '#ef8f00'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const fx of [-18, 18]) { ctx.beginPath(); ctx.moveTo(fx, -28 + by * 0.5); ctx.lineTo(fx, 4); ctx.moveTo(fx - 10, 10); ctx.lineTo(fx + 12, 10); ctx.stroke(); }
  ctx.translate(0, by);
  ctx.rotate(tilt);
  // tail
  for (const [dx, ang, len, col] of [[-10, 2.0, 170, '#1e88e5'], [0, 1.82, 190, '#2e7d32'], [10, 1.65, 160, '#43a047']]) {
    ctx.save(); ctx.translate(dx, -36); ctx.rotate(ang); leafPath(ctx, len * 0.85, 22); fillStroke(ctx, col, out, 5); ctx.restore();
  }
  // body
  ellipse(ctx, 0, -98, 66, 84); fillStroke(ctx, gradFill(ctx, 0, -98, 90, { light: '#a5d66f', col: '#5cb85c', dark: '#2e7d32' }), out);
  ellipse(ctx, 4, -86, 42, 56); ctx.fillStyle = '#d4ec9f'; ctx.fill();
  // wings
  const flap = pose === 'cheer' || o.flap ? Math.sin(t * 16) * 0.5 : pose === 'dance' ? Math.sin(beat * Math.PI) * 0.35 : Math.sin(t * 1.5) * 0.05;
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 56, -140); ctx.rotate(sd * (0.3 + flap)); ctx.scale(0.85, 0.85);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(sd * 40, 30, sd * 40, 110, sd * 10, 140);
    ctx.bezierCurveTo(sd * -10, 110, sd * -18, 40, 0, 0); ctx.closePath();
    fillStroke(ctx, linGrad(ctx, 0, 0, 0, 140, [[0, '#43a047'], [0.7, '#2e7d32'], [1, '#1565c0']]), out, 5);
    ctx.strokeStyle = rgba('#ffffff', 0.35); ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sd * 4, 30 * i); ctx.quadraticCurveTo(sd * 24, 30 * i + 10, sd * 22, 30 * i + 26); ctx.stroke(); }
    ctx.restore();
  }
  // head
  ctx.save();
  ctx.translate(0, -214);
  ctx.scale(1.18, 1.18);
  ctx.rotate(pose === 'dance' ? Math.sin(beat * Math.PI + 0.5) * 0.1 : Math.sin(t * 1.1) * 0.05);
  // crest
  for (const [x, a, l] of [[-10, -1.9, 44], [4, -1.6, 50], [16, -1.3, 40]]) leaf(ctx, x, -56, l, 12, a, '#7cc56a', out, false);
  ellipse(ctx, 0, 0, 66, 62); fillStroke(ctx, gradFill(ctx, 0, 0, 66, { light: '#b9e588', col: '#66bb6a', dark: '#2e7d32' }), out);
  // neck ring
  ctx.beginPath(); ctx.arc(0, 2, 62, 0.25 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = '#111'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 2, 68, 0.27 * Math.PI, 0.73 * Math.PI); ctx.strokeStyle = '#f06292'; ctx.lineWidth = 6; ctx.stroke();
  // eyes
  const blink = o.blink !== undefined ? o.blink : blinkAt(t, 99);
  const look = o.look || [Math.sin(t * 0.8) * 0.4, 0];
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 26, -12);
    if (blink > 0.85) { ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(0, 10, 15, 0); ctx.strokeStyle = out; ctx.lineWidth = 5; ctx.stroke(); }
    else {
      ctx.scale(1, 1 - blink);
      ellipse(ctx, 0, 0, 21, 25); fillStroke(ctx, '#fff', out, 4);
      ellipse(ctx, look[0] * 6, 3, 11.5, 12.5); ctx.fillStyle = '#1d1d1d'; ctx.fill();
      ellipse(ctx, look[0] * 6 - 4, -3, 4, 4); ctx.fillStyle = '#fff'; ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = rgba('#ff8a80', 0.5); ellipse(ctx, -44, 14, 12, 7); ctx.fill(); ellipse(ctx, 44, 14, 12, 7); ctx.fill();
  // beak: lower part opens with mouth
  ctx.save(); ctx.translate(0, 8); ctx.scale(0.82, 0.82); ctx.translate(0, 14); ctx.rotate(m * 0.55);
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, 26, 12, 4); ctx.closePath();
  fillStroke(ctx, '#b71c1c', '#5d0f0f', 4); ctx.restore();
  ctx.translate(0, 8); ctx.scale(0.82, 0.82);
  ctx.beginPath(); ctx.moveTo(-20, 2); ctx.bezierCurveTo(-18, -22, 22, -24, 22, 0);
  ctx.bezierCurveTo(22, 20, 12, 34, 2, 40); ctx.quadraticCurveTo(4, 22, -20, 2); ctx.closePath();
  fillStroke(ctx, linGrad(ctx, 0, -20, 0, 40, [[0, '#ff6f60'], [1, '#d32f2f']]), '#5d0f0f', 4);
  highlight(ctx, -2, -6, 8, 4, -0.3, 0.6);
  ctx.restore();
  ctx.restore();
}

module.exports = { V, drawVeg, drawVegBody, drawParrot, leaf, leafPath, fillStroke, linGrad, gradFill, highlight, face, stem };
