// Story-scene backgrounds. Static layers are drawn once and cached; a few
// animated details (bees, washers, stars) are drawn every frame.
import { createCanvas } from '@napi-rs/canvas';
import { W, H, C, F, rr, circle, ellipse, linGrad, radGrad, rgba, shade, mix, text, rng, glowCircle, stars, drawLighthouse, lightRays } from './lib.mjs';

const cache = new Map();

function floorShadow(g, y) {
  g.fillStyle = linGrad(g, 0, y - 10, 0, y + 30, [[0, 'rgba(0,0,0,0.18)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(0, y - 10, W, 40);
}

function hallway(g) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#F6EBD8'], [0.7, '#EAD7B9'], [1, '#D9C3A0']]);
  g.fillRect(0, 0, W, H);
  // ceiling + lights
  g.fillStyle = '#E3D6C2'; g.fillRect(0, 0, W, 110);
  for (let x = 160; x < W; x += 420) {
    rr(g, x, 40, 240, 26, 8); g.fillStyle = '#FFFDF2'; g.fill();
    g.fillStyle = radGrad(g, x + 120, 60, 10, 380, [[0, 'rgba(255,250,225,0.55)'], [1, 'rgba(255,250,225,0)']]);
    g.fillRect(x - 260, 0, 760, 520);
  }
  // wall stripe
  g.fillStyle = '#2C4A8A'; g.fillRect(0, 180, W, 34);
  g.fillStyle = '#FFC24B'; g.fillRect(0, 214, W, 10);
  text(g, 'HARBOR HILL HAWKS', 1460, 290, { font: F.title(54), color: '#2C4A8A', alpha: 0.85 });
  // bulletin board
  rr(g, 150, 250, 520, 220, 12); g.fillStyle = '#B98552'; g.fill();
  rr(g, 166, 266, 488, 188, 6); g.fillStyle = '#D9AE7A'; g.fill();
  const flyers = [['CHESS CLUB', '#FFFFFF', 190, 284, -0.04], ['SCIENCE FAIR', '#FFE58A', 330, 292, 0.05], ['CHOIR', '#9FE3C9', 480, 280, -0.03], ['BE KIND', '#FFB3C7', 560, 350, 0.06]];
  for (const [label, col, x, y, rot] of flyers) {
    g.save(); g.translate(x + 60, y + 70); g.rotate(rot);
    g.fillStyle = col; g.fillRect(-60, -70, 120, 150);
    g.fillStyle = C.red; circle(g, 0, -60, 6); g.fill();
    text(g, label, 0, -30, { font: F.title(19), color: '#333' });
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 4; k++) g.fillRect(-44, -4 + k * 18, 88 - (k % 2) * 30, 6);
    g.restore();
  }
  // lockers
  const top = 330, bot = 880, lw = 118;
  for (let i = 0, x = -30; x < W + lw; i++, x += lw) {
    const col = i % 2 ? '#3F7FBF' : '#3A73AE';
    g.fillStyle = linGrad(g, x, 0, x + lw, 0, [[0, shade(col, 0.08)], [1, shade(col, -0.1)]]);
    g.fillRect(x + 4, top, lw - 8, bot - top);
    g.strokeStyle = shade(col, -0.35); g.lineWidth = 3; g.strokeRect(x + 4, top, lw - 8, bot - top);
    g.strokeStyle = shade(col, -0.3); g.lineWidth = 4;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x + 30, top + 40 + k * 16); g.lineTo(x + lw - 30, top + 40 + k * 16); g.stroke(); }
    rr(g, x + lw - 36, top + 260, 14, 60, 6); g.fillStyle = '#C9D3DE'; g.fill();
    text(g, String(200 + i), x + lw / 2, top + 150, { font: F.title(22), color: rgba('#FFFFFF', 0.6) });
  }
  // floor
  g.fillStyle = linGrad(g, 0, bot, 0, H, [[0, '#BFA889'], [1, '#A68D6C']]); g.fillRect(0, bot, W, H - bot);
  g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 2;
  for (let i = -20; i < 30; i++) { g.beginPath(); g.moveTo(W / 2 + i * 120, bot); g.lineTo(W / 2 + i * 260, H); g.stroke(); }
  floorShadow(g, bot);
}

function cafeteria(g) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#FFF3E0'], [1, '#F3DDBE']]); g.fillRect(0, 0, W, H);
  // big windows
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 440;
    rr(g, x, 120, 360, 420, 16);
    g.fillStyle = linGrad(g, 0, 120, 0, 540, [[0, '#8FD3FF'], [1, '#D9F1FF']]); g.fill();
    g.fillStyle = '#FFFFFF'; for (const [cx, cy, r] of [[x + 90, 210, 34], [x + 130, 200, 44], [x + 175, 214, 30]]) { circle(g, cx, cy, r); g.fill(); }
    g.fillStyle = '#6CBF6A'; g.fillRect(x, 470, 360, 70);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 14; rr(g, x, 120, 360, 420, 16); g.stroke();
    g.beginPath(); g.moveTo(x + 180, 120); g.lineTo(x + 180, 540); g.moveTo(x, 330); g.lineTo(x + 360, 330); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(x + 40, 140); g.lineTo(x + 120, 140); g.lineTo(x + 40, 300); g.closePath(); g.fill();
  }
  // sun shafts
  for (let i = 0; i < 4; i++) {
    g.fillStyle = 'rgba(255,240,200,0.16)';
    g.beginPath(); g.moveTo(140 + i * 440, 540); g.lineTo(460 + i * 440, 540); g.lineTo(700 + i * 440, H); g.lineTo(300 + i * 440, H); g.closePath(); g.fill();
  }
  // menu board
  rr(g, 1560, 590, 300, 150, 12); g.fillStyle = '#2E3B32'; g.fill();
  text(g, "TODAY", 1710, 625, { font: F.title(30), color: '#FFE58A' });
  text(g, 'Pizza · Salad · Fruit', 1710, 680, { font: F.hand(34), color: '#FFFFFF' });
  // wall base + floor
  g.fillStyle = '#E86F51'; g.fillRect(0, 560, W, 24);
  g.fillStyle = linGrad(g, 0, 820, 0, H, [[0, '#D9CDB9'], [1, '#BFB29C']]); g.fillRect(0, 820, W, H - 820);
  for (let x = 0; x < W; x += 90) for (let y = 820; y < H; y += 60) { if (((x / 90) + (y - 820) / 60) % 2 === 0) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(x, y, 90, 60); } }
  // tables in back
  for (const x of [80, 820, 1500]) { rr(g, x, 760, 420, 26, 10); g.fillStyle = '#5B8DCB'; g.fill(); g.fillStyle = '#44464F'; g.fillRect(x + 40, 786, 12, 60); g.fillRect(x + 368, 786, 12, 60); }
  floorShadow(g, 820);
}

function library(g) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#F3E3C6'], [1, '#E0C79F']]); g.fillRect(0, 0, W, H);
  const r = rng(11);
  const cols = ['#C0504D', '#4F81BD', '#9BBB59', '#F79646', '#8064A2', '#4BACC6', '#E8C547', '#6B4F3A'];
  for (const [x0, w] of [[40, 620], [1260, 620]]) {
    g.fillStyle = '#7A5230'; g.fillRect(x0, 120, w, 800);
    for (let shelf = 0; shelf < 5; shelf++) {
      const y = 150 + shelf * 150;
      g.fillStyle = '#5E3D22'; g.fillRect(x0 + 20, y + 120, w - 40, 14);
      let x = x0 + 26;
      while (x < x0 + w - 40) {
        const bw = 18 + r() * 22, bh = 80 + r() * 38;
        g.fillStyle = cols[Math.floor(r() * cols.length)];
        if (r() < 0.12) { g.save(); g.translate(x, y + 120); g.rotate(-0.25); g.fillRect(0, -bh, bw, bh); g.restore(); x += bw + 14; continue; }
        g.fillRect(x, y + 120 - bh, bw, bh);
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 3, y + 120 - bh + 12, bw - 6, 4);
        x += bw + 2;
      }
    }
  }
  // tall window
  rr(g, 760, 100, 400, 560, 200);
  g.fillStyle = linGrad(g, 0, 100, 0, 660, [[0, '#BFE6FF'], [1, '#FFF3D6']]); g.fill();
  g.strokeStyle = '#8A6A45'; g.lineWidth = 14; g.stroke();
  g.beginPath(); g.moveTo(960, 100); g.lineTo(960, 660); g.moveTo(760, 380); g.lineTo(1160, 380); g.stroke();
  lightRays(g, 960, 200, 0, '#FFF1C9', 9, 1100, 0.10, 0);
  g.fillStyle = linGrad(g, 0, 900, 0, H, [[0, '#8C6A4A'], [1, '#6F5238']]); g.fillRect(0, 900, W, H - 900);
  floorShadow(g, 900);
}

function garden(g, mood) {
  const golden = mood === 'golden';
  g.fillStyle = linGrad(g, 0, 0, 0, H * 0.7, golden
    ? [[0, '#FF9E7A'], [0.45, '#FFC77A'], [1, '#FFE9B8']]
    : [[0, '#6EC6FF'], [0.6, '#BFE8FF'], [1, '#EAF8FF']]);
  g.fillRect(0, 0, W, H);
  const sunX = golden ? 520 : 300, sunY = golden ? 520 : 170;
  glowCircle(g, sunX, sunY, 300, golden ? '#FFE3A0' : '#FFFFFF', 0.7);
  circle(g, sunX, sunY, 70); g.fillStyle = golden ? '#FFE9B0' : '#FFFBE6'; g.fill();
  // distant river + hills
  g.fillStyle = golden ? '#E8A47C' : '#9FD3A8';
  g.beginPath(); g.moveTo(0, 640); g.quadraticCurveTo(400, 560, 800, 620); g.quadraticCurveTo(1300, 690, 1920, 600); g.lineTo(1920, 760); g.lineTo(0, 760); g.fill();
  g.fillStyle = golden ? '#F2B98F' : '#7FC6E8'; g.fillRect(0, 700, W, 60);
  // lighthouse
  drawLighthouse(g, 1580, 760, 620, 0, { beam: false, day: true });
  // greenhouse
  g.save(); g.translate(120, 520);
  g.fillStyle = 'rgba(220,245,255,0.55)';
  g.beginPath(); g.moveTo(0, 240); g.lineTo(0, 90); g.lineTo(170, 0); g.lineTo(340, 90); g.lineTo(340, 240); g.closePath(); g.fill();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.stroke();
  for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(k * 85, 240); g.lineTo(k * 85, k === 2 ? 0 : 45); g.stroke(); }
  g.restore();
  // grass
  g.fillStyle = linGrad(g, 0, 740, 0, H, [[0, golden ? '#9CC46A' : '#79C76B'], [1, golden ? '#6E9A49' : '#4E9E4A']]);
  g.fillRect(0, 740, W, H - 740);
  // raised beds with plants
  const r = rng(5);
  for (const [x, w] of [[40, 520], [1320, 560]]) {
    g.fillStyle = '#8A5A36'; g.fillRect(x, 800, w, 90);
    g.fillStyle = '#6E4428'; g.fillRect(x, 870, w, 20);
    for (let k = 0; k < w / 46; k++) {
      const px = x + 24 + k * 46, ph = 50 + r() * 60;
      g.strokeStyle = '#3F8A3A'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(px, 800); g.lineTo(px, 800 - ph); g.stroke();
      g.fillStyle = '#4FA94A'; ellipse(g, px - 14, 800 - ph * 0.6, 16, 8, -0.5); g.fill(); ellipse(g, px + 14, 800 - ph * 0.4, 16, 8, 0.5); g.fill();
      if (k % 3 === 0) { g.fillStyle = ['#FF6B6B', '#FFC24B', '#FF9ECF'][k % 3 === 0 ? (k / 3) % 3 : 0]; circle(g, px, 800 - ph, 12); g.fill(); }
    }
  }
  // sunflowers
  for (const x of [640, 1240]) {
    g.strokeStyle = '#3F8A3A'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, 900); g.lineTo(x, 560); g.stroke();
    for (let k = 0; k < 14; k++) { g.save(); g.translate(x, 540); g.rotate(k * Math.PI / 7); g.fillStyle = '#FFC93C'; ellipse(g, 0, -42, 14, 30); g.fill(); g.restore(); }
    circle(g, x, 540, 30); g.fillStyle = '#6B3E1E'; g.fill();
  }
  // beehives
  for (const x of [1060, 1140]) { g.fillStyle = '#F6F0E2'; for (let k = 0; k < 3; k++) { rr(g, x, 690 + k * 34, 70, 32, 4); g.fill(); } g.fillStyle = '#CFC4AE'; g.fillRect(x - 6, 684, 82, 10); }
}

function laundromat(g, mood) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#E4F4F2'], [1, '#C9E4E0']]); g.fillRect(0, 0, W, H);
  // tiles
  g.strokeStyle = 'rgba(0,0,0,0.06)'; g.lineWidth = 2;
  for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 620); g.stroke(); }
  for (let y = 0; y < 620; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // neon sign (mirror-written as seen from inside? keep readable)
  rr(g, 640, 70, 640, 120, 20); g.fillStyle = '#1D2340'; g.fill();
  text(g, "RAJ'S LAUNDROMAT", 960, 132, { font: F.title(62), color: '#FFE3F0', shadow: { color: '#FF4FA0', blur: 30 } });
  // washers row
  for (let i = 0; i < 7; i++) {
    const x = 70 + i * 260;
    rr(g, x, 380, 230, 300, 18); g.fillStyle = '#FAFBFC'; g.fill();
    g.strokeStyle = '#B9C4CC'; g.lineWidth = 4; g.stroke();
    rr(g, x + 16, 396, 198, 40, 8); g.fillStyle = '#DCE3E8'; g.fill();
    circle(g, x + 190, 416, 9); g.fillStyle = i % 3 ? '#4CC38A' : '#FF6B6B'; g.fill();
    circle(g, x + 115, 560, 82); g.fillStyle = '#9AA6AF'; g.fill();
    circle(g, x + 115, 560, 68); g.fillStyle = '#2B3A4A'; g.fill();
  }
  // counter + stairs hint
  g.fillStyle = '#8C6A4A'; g.fillRect(0, 690, W, 30);
  g.fillStyle = linGrad(g, 0, 720, 0, H, [[0, '#BCC8C6'], [1, '#9FAEAC']]); g.fillRect(0, 720, W, H - 720);
  for (let x = 0; x < W; x += 120) for (let y = 720; y < H; y += 120) if (((x + y) / 120) % 2 === 0) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(x, y, 120, 120); }
  floorShadow(g, 720);
  if (mood === 'warm') { g.fillStyle = 'rgba(255,190,110,0.16)'; g.fillRect(0, 0, W, H); }
}

function eliRoom(g) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, [[0, '#1B2350'], [1, '#121838']]); g.fillRect(0, 0, W, H);
  // window
  rr(g, 1180, 120, 560, 460, 18);
  g.fillStyle = linGrad(g, 0, 120, 0, 580, [[0, '#0A1030'], [1, '#22306A']]); g.fill();
  g.save(); rr(g, 1180, 120, 560, 460, 18); g.clip();
  const r = rng(21);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; circle(g, 1180 + r() * 560, 120 + r() * 460, r() * 2 + 0.6); g.fill(); }
  glowCircle(g, 1600, 230, 120, '#FFF3C4', 0.35); circle(g, 1600, 230, 46); g.fillStyle = '#FFF6D8'; g.fill();
  circle(g, 1620, 220, 40); g.fillStyle = '#0F1640'; g.fill();
  g.fillStyle = '#0B0F26';
  g.beginPath(); g.moveTo(1180, 580); for (let x = 1180; x <= 1740; x += 40) g.lineTo(x, 520 - ((x * 7) % 50)); g.lineTo(1740, 580); g.fill();
  g.restore();
  g.strokeStyle = '#3A4680'; g.lineWidth = 14; rr(g, 1180, 120, 560, 460, 18); g.stroke();
  g.beginPath(); g.moveTo(1460, 120); g.lineTo(1460, 580); g.stroke();
  // moonlight patch
  g.fillStyle = 'rgba(160,190,255,0.08)'; g.beginPath(); g.moveTo(1180, 580); g.lineTo(1740, 580); g.lineTo(1500, H); g.lineTo(800, H); g.closePath(); g.fill();
  // posters
  for (const [x, y, col, label] of [[160, 150, '#C1440E', 'MARS'], [470, 190, '#E8C27A', 'SATURN']]) {
    g.save(); g.translate(x, y); g.rotate(label === 'MARS' ? -0.04 : 0.05);
    g.fillStyle = '#0B1030'; g.fillRect(0, 0, 250, 330);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.strokeRect(0, 0, 250, 330);
    circle(g, 125, 140, 78); g.fillStyle = radGrad(g, 100, 115, 10, 90, [[0, shade(col, 0.3)], [1, shade(col, -0.3)]]); g.fill();
    if (label === 'SATURN') { g.strokeStyle = '#F6E2B0'; g.lineWidth = 8; g.beginPath(); g.ellipse(125, 140, 120, 28, -0.25, 0, Math.PI * 2); g.stroke(); }
    text(g, label, 125, 285, { font: F.bebas(54), color: '#FFFFFF' });
    g.restore();
  }
  // desk + lamp
  g.fillStyle = '#3A2C2A'; g.fillRect(0, 780, 900, 28);
  g.fillStyle = '#2A2020'; g.fillRect(60, 808, 20, 272); g.fillRect(820, 808, 20, 272);
  glowCircle(g, 720, 700, 360, '#FFC46B', 0.35);
  g.strokeStyle = '#5A5A6A'; g.lineWidth = 10; g.beginPath(); g.moveTo(760, 780); g.lineTo(720, 660); g.lineTo(640, 620); g.stroke();
  g.fillStyle = '#FFB84D'; g.beginPath(); g.moveTo(600, 590); g.lineTo(690, 620); g.lineTo(650, 680); g.closePath(); g.fill();
  // sketchbook + pencils
  g.save(); g.translate(360, 770); g.rotate(-0.06); g.fillStyle = '#F4EEDC'; g.fillRect(-120, -26, 240, 26); g.restore();
  g.fillStyle = linGrad(g, 0, 860, 0, H, [[0, '#1A1E3E'], [1, '#121530']]); g.fillRect(0, 860, W, H - 860);
}

const BUILDERS = { hallway, cafeteria, library, garden, laundromat, eli_room: eliRoom };

function tint(g, mood) {
  if (mood === 'tense') { g.fillStyle = 'rgba(30,40,90,0.32)'; g.fillRect(0, 0, W, H); }
  if (mood === 'flashback') {
    g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,0.75)'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(190,140,70,0.25)'; g.fillRect(0, 0, W, H);
  }
  if (mood === 'night') { g.fillStyle = 'rgba(10,14,40,0.15)'; g.fillRect(0, 0, W, H); }
}

export function getBackground(name, mood) {
  const key = name + ':' + (mood || '');
  if (!cache.has(key)) {
    const cv = createCanvas(W, H);
    const g = cv.getContext('2d');
    (BUILDERS[name] || hallway)(g, mood);
    tint(g, mood);
    cache.set(key, cv);
  }
  return cache.get(key);
}

export function animateBackground(g, name, mood, t) {
  if (name === 'garden') {
    const r = rng(9);
    for (let i = 0; i < 7; i++) {
      const cx = 200 + r() * 1500, cy = 520 + r() * 260, sp = 0.4 + r() * 0.5, ph = r() * 6;
      const x = cx + Math.sin(t * sp + ph) * 120, y = cy + Math.sin(t * sp * 2.1 + ph) * 40;
      g.fillStyle = 'rgba(255,255,255,0.7)'; ellipse(g, x - 4, y - 7, 6, 4, -0.5 + Math.sin(t * 40) * 0.4); g.fill(); ellipse(g, x + 4, y - 7, 6, 4, 0.5 - Math.sin(t * 40) * 0.4); g.fill();
      g.fillStyle = '#FFC93C'; ellipse(g, x, y, 8, 6); g.fill();
      g.fillStyle = '#2B2B2B'; g.fillRect(x - 2, y - 6, 3, 12);
    }
  }
  if (name === 'laundromat') {
    for (let i = 0; i < 7; i++) {
      if (i === 2 || i === 5) continue;
      const x = 70 + i * 260 + 115, y = 560, a = t * (2 + i * 0.3);
      g.save(); g.beginPath(); g.arc(x, y, 66, 0, Math.PI * 2); g.clip();
      for (let k = 0; k < 4; k++) {
        g.fillStyle = ['#FF8FA3', '#7FB3FF', '#FFE07A', '#9FE3B0'][(k + i) % 4];
        circle(g, x + Math.cos(a + k * 1.57) * 30, y + 20 + Math.sin(a + k * 1.57) * 22, 26); g.fill();
      }
      g.fillStyle = 'rgba(180,220,255,0.25)'; g.fillRect(x - 70, y - 70, 140, 140);
      g.restore();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(x - 16, y - 20, 40, 3.6, 4.5); g.lineTo(x - 16, y - 20); g.fill();
    }
  }
  if (name === 'eli_room') {
    const r = rng(33);
    for (let i = 0; i < 18; i++) {
      const x = 1190 + r() * 540, y = 130 + r() * 300;
      const a = 0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + r() * 6);
      g.fillStyle = `rgba(255,255,240,${a})`; circle(g, x, y, 1.8); g.fill();
    }
  }
  if (name === 'hallway' || name === 'cafeteria') {
    // dust motes in the light
    const r = rng(4);
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = ((r() * H - t * (6 + r() * 8)) % H + H) % H;
      g.fillStyle = `rgba(255,250,220,${0.25 + 0.25 * Math.sin(t + i)})`; circle(g, x + Math.sin(t * 0.5 + i) * 15, y, 2); g.fill();
    }
  }
}
