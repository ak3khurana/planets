// The school gym on science-fair morning (S01E02): maple floor with court lines, painted cinderblock with the school
// stripe, a band of high windows full of grey drizzle, a drop ceiling with a water stain spreading over Section C,
// pulled-out bleachers with a dim crawl space beneath, rows of folding tables and tri-fold posters, a few families in
// the background, and the drips.
import * as THREE from 'three';
import { bakeStatic, canvasTex, clamp, glowSprite, lerp, rbox, rng, shadowAll, smooth, std, woodFloor } from '../kit.js';
import { sunriseLamp } from './livingroom.js';
import { Character } from '../character.js';
import { Track, perform } from '../acting.js';

export const GYM = { x0: -11, x1: 11, z0: -8.9, z1: 7, h: 6.4 };
export const ROW_Z = -3.55;                       // the Section C row of tables (centre line)
// bleachers along the back wall: row i's deck is at base + i*rise, its front edge at front - i*depth
export const PA = new THREE.Vector3(3.7, 3.9, -8.6);   // the PA horn (for cameras)
export const BL = { front: -4.85, rows: 6, rise: 0.42, depth: 0.62, base: 0.5, x0: -10.2, x1: 6.8 };
export const STAIN = { x: 0.05, z: ROW_Z - 0.05 };   // over the gap between Eternity's table and Blessing's
const TABLE_H = 0.74, KID_TABLE_H = 0.56;

export const SPOTS = {
  eternityTable: new THREE.Vector3(-1.45, 0, ROW_Z), graceTable: new THREE.Vector3(0.05, 0, ROW_Z + 0.05),
  blessingTable: new THREE.Vector3(1.55, 0, ROW_Z),
  lamp: new THREE.Vector3(-0.75, TABLE_H, ROW_Z + 0.05),
  eternity: new THREE.Vector3(-1.35, 0, ROW_Z + 0.95), grace: new THREE.Vector3(0.1, 0, ROW_Z + 0.85),
  blessing: new THREE.Vector3(1.5, 0, ROW_Z + 0.95), truth: new THREE.Vector3(0.45, 0, ROW_Z + 0.75),
  dad: new THREE.Vector3(-0.45, 0, ROW_Z + 2.0), mom: new THREE.Vector3(0.75, 0, ROW_Z + 2.05),
  baxter: new THREE.Vector3(2.9, 0, ROW_Z + 1.4), satchel: new THREE.Vector3(0.9, 0, BL.front - 0.75),
  under: new THREE.Vector3(0.6, 0, BL.front - 1.1),   // where the kids gather under the bleachers
  doors: new THREE.Vector3(GYM.x1 - 0.9, 0, -0.6),
};

// ---------------------------------------------------------------- textures
function cinderblock(base = '#ECE4D2') {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const bw = w / 4, bh = h / 8;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) {
      const x = i * bw + (j % 2) * bw / 2, y = j * bh;
      const col = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.025);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      c.globalAlpha = 0.08;   // the pitted face of painted block
      for (let k = 0; k < 40; k++) { c.fillStyle = r() < 0.5 ? '#000' : '#fff'; c.fillRect(x + r() * bw, y + r() * bh, 2, 2); }
      c.globalAlpha = 1;
    }
    c.strokeStyle = 'rgba(120,105,85,0.55)'; c.lineWidth = 4;
    for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(0, j * bh); c.lineTo(w, j * bh); c.stroke(); }
    for (let j = 0; j < 8; j++) for (let i = 0; i <= 4; i++) {
      const x = i * bw + (j % 2) * bw / 2; c.beginPath(); c.moveTo(x, j * bh); c.lineTo(x, j * bh + bh); c.stroke();
    }
  });
}

function ceilingTiles() {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(8);
    c.fillStyle = '#F3F1EA'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(120,115,105,0.35)';
    for (let i = 0; i < 900; i++) { c.beginPath(); c.arc(r() * w, r() * h, 0.8 + r() * 1.6, 0, 7); c.fill(); }   // fissures
    c.fillStyle = '#C9CDD2';   // the metal grid
    c.fillRect(0, 0, w, 7); c.fillRect(0, 0, 7, h);
  });
}

// The stain: tide rings of brown, darkest at the edge of each ring, as water spreads and dries in a ceiling tile.
function stainTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(44);
    c.clearRect(0, 0, w, h);
    const blob = (cx, cy, R, a) => {
      c.beginPath();
      for (let k = 0; k <= 64; k++) {
        const th = k / 64 * Math.PI * 2, rr = R * (1 + 0.12 * Math.sin(th * 3 + cx) + 0.07 * Math.sin(th * 7 + cy));
        const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr;
        k ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.fillStyle = `rgba(150,105,55,${a})`; c.fill();
      c.strokeStyle = `rgba(105,68,30,${a * 1.8})`; c.lineWidth = 5; c.stroke();
    };
    for (let i = 0; i < 6; i++) blob(w / 2 + (r() - 0.5) * 40, h / 2 + (r() - 0.5) * 40, 230 - i * 36, 0.10 + i * 0.03);
    blob(w / 2 + 20, h / 2 - 10, 34, 0.35);
  }, { srgb: true });
}

// Court lines on a transparent sheet laid over the floor (centre circle, half-court line, the key at each end).
function courtLines(W, D) {
  const S = 100;   // px per metre
  return canvasTex(W * S / 2, D * S / 2, (c, w, h) => {
    const m = (v) => v * S / 2;
    c.clearRect(0, 0, w, h);
    c.lineWidth = m(0.06);
    c.strokeStyle = '#ffffff';
    c.strokeRect(m(0.7), m(0.7), w - m(1.4), h - m(1.4));
    c.beginPath(); c.moveTo(w / 2, m(0.7)); c.lineTo(w / 2, h - m(0.7)); c.stroke();
    c.beginPath(); c.arc(w / 2, h / 2, m(1.8), 0, 7); c.stroke();
    c.fillStyle = 'rgba(45,93,161,0.85)';
    c.beginPath(); c.arc(w / 2, h / 2, m(0.6), 0, 7); c.fill();
    for (const sx of [0, 1]) {
      const x = sx ? w - m(0.7) : m(0.7), dir = sx ? -1 : 1;
      c.fillStyle = 'rgba(45,93,161,0.85)';
      c.fillRect(sx ? x - m(5.8) : x, h / 2 - m(2.45), m(5.8), m(4.9));
      c.strokeRect(sx ? x - m(5.8) : x, h / 2 - m(2.45), m(5.8), m(4.9));
      c.beginPath(); c.arc(x + dir * m(5.8), h / 2, m(1.8), sx ? Math.PI / 2 : -Math.PI / 2, sx ? Math.PI * 1.5 : Math.PI / 2); c.stroke();
      c.beginPath(); c.arc(x + dir * m(1.6), h / 2, m(6.75), sx ? Math.PI - 1.25 : -1.25, sx ? Math.PI + 1.25 : 1.25); c.stroke();
    }
  }, { srgb: true });
}

function textCanvas(w, h, draw) { return canvasTex(w, h, draw, { srgb: true }); }

// Wrap and fit text into a box; returns the lines drawn.
function fitText(c, text, x, y, maxW, size, font = 'bold', color = '#222', lineH = 1.15, align = 'center') {
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'top';
  let s = size, lines;
  for (; s > 8; s -= 2) {
    c.font = `${font} ${s}px "DejaVu Sans", sans-serif`;
    lines = []; let cur = '';
    for (const word of text.split(' ')) { const t = cur ? cur + ' ' + word : word; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = word; } else cur = t; }
    lines.push(cur);
    if (lines.length <= 3) break;
  }
  lines.forEach((l, i) => c.fillText(l, x, y + i * s * lineH));
  return y + lines.length * s * lineH;
}

// ---------------------------------------------------------------- tri-fold posters
// The painting of each poster: a title, and a few things drawn on the three panels.
const POSTERS = {
  sunrise: { board: '#ffffff', draw(c, w, h) {
    fitText(c, 'THE SUNRISE LAMP', w / 2, 24, w * 0.5, 58, 'bold', '#c0392b');
    fitText(c, 'by Eternity', w / 2, 92, w * 0.4, 26, 'italic', '#333');
    // the circuit on the left wing
    c.strokeStyle = '#2a6f97'; c.lineWidth = 5;
    c.strokeRect(40, 190, w * 0.18, 170);
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#c0392b', '#e67e22', '#f1c40f', '#ffe08a'][i]; c.beginPath(); c.arc(60 + i * 40, 190, 13, 0, 7); c.fill(); }
    fitText(c, 'RED → ORANGE → GOLD', w * 0.125, 380, w * 0.2, 22, 'bold', '#333');
    // the sun on the centre panel
    const g = c.createRadialGradient(w / 2, h * 0.58, 10, w / 2, h * 0.58, 150);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(1, 'rgba(255,120,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(w / 2, h * 0.58, 150, 0, 7); c.fill();
    fitText(c, '"And God said, Let there be light" Genesis 1:3', w / 2, h - 110, w * 0.42, 26, 'italic', '#333');
    fitText(c, 'BATTERIES ONLY (6 VOLTS). SAFE!', w * 0.875, 200, w * 0.2, 24, 'bold', '#2a6f97');
    fitText(c, '3 weeks of work', w * 0.875, 330, w * 0.2, 22, 'normal', '#555');
  } },
  colors: { board: '#fffaf0', draw(c, w, h) {
    // crayon: a wobbly, waxy line
    const crayon = (col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.globalAlpha = 0.9; };
    c.save(); c.translate(w / 2, 70); c.rotate(-0.03);
    fitText(c, 'WHAT COLORS CAN TRUTH SEE?', 0, -40, w * 0.62, 56, 'bold', '#7a3fb0'); c.restore();
    crayon('#2a6fd6', 10); c.strokeRect(w * 0.06, h * 0.35, w * 0.16, h * 0.3);
    c.fillStyle = '#2a6fd6'; c.globalAlpha = 0.55; c.fillRect(w * 0.07, h * 0.36, w * 0.14, h * 0.28);
    crayon('#f2c230', 10); c.strokeRect(w * 0.78, h * 0.35, w * 0.16, h * 0.3);
    c.fillStyle = '#f2c230'; c.globalAlpha = 0.55; c.fillRect(w * 0.79, h * 0.36, w * 0.14, h * 0.28);
    c.globalAlpha = 1;
    fitText(c, 'YES!', w * 0.14, h * 0.7, w * 0.14, 40, 'bold', '#2a6fd6');
    fitText(c, 'YES!', w * 0.86, h * 0.7, w * 0.14, 40, 'bold', '#d9a400');
    // Truth, in crayon
    crayon('#8a5a2b', 9);
    c.beginPath(); c.ellipse(w / 2, h * 0.62, 110, 70, 0, 0, 7); c.stroke();
    c.beginPath(); c.arc(w / 2 + 120, h * 0.45, 55, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(w / 2 + 160, h * 0.4, 18, 40, 0.5, 0, 7); c.stroke();
    for (const lx of [-70, -30, 40, 80]) { c.beginPath(); c.moveTo(w / 2 + lx, h * 0.62 + 60); c.lineTo(w / 2 + lx, h * 0.62 + 120); c.stroke(); }
    c.beginPath(); c.moveTo(w / 2 - 110, h * 0.6); c.quadraticCurveTo(w / 2 - 170, h * 0.45, w / 2 - 150, h * 0.4); c.stroke();
    c.fillStyle = '#222'; c.beginPath(); c.arc(w / 2 + 135, h * 0.43, 7, 0, 7); c.fill();
    fitText(c, 'red + green = ???', w / 2, h - 90, w * 0.4, 32, 'bold', '#c0392b');
    fitText(c, 'by Grace, age 6', w / 2, h - 46, w * 0.3, 24, 'normal', '#7a3fb0');
  } },
  clouds: { board: '#eef6ff', draw(c, w, h) {
    c.fillStyle = '#1d3354'; c.fillRect(0, 0, w, 64);
    fitText(c, '"He bindeth up the waters in his thick clouds; and the cloud is not rent under them." Job 26:8', w / 2, 8, w * 0.95, 26, 'italic', '#fff6d8', 1.1);
    fitText(c, 'WHERE DO CLOUDS COME FROM?', w / 2, 82, w * 0.56, 50, 'bold', '#1d3354');
    const labels = [['CIRRUS', 0.12, 0.38], ['CUMULUS', 0.5, 0.42], ['STRATUS', 0.88, 0.38], ['NIMBOSTRATUS', 0.12, 0.72], ['CUMULONIMBUS', 0.88, 0.72]];
    for (const [t, x, y] of labels) {
      c.fillStyle = '#ffffff'; c.strokeStyle = '#9bb3d0'; c.lineWidth = 3;
      c.fillRect(w * x - 85, h * y + 62, 170, 34); c.strokeRect(w * x - 85, h * y + 62, 170, 34);
      fitText(c, t, w * x, h * y + 68, 160, 22, 'bold', '#1d3354');
    }
    // the water cycle arrows on the centre panel
    c.strokeStyle = '#2a6f97'; c.lineWidth = 7;
    c.beginPath(); c.arc(w / 2, h * 0.8, 70, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    fitText(c, 'by Blessing', w / 2, h - 50, w * 0.3, 24, 'italic', '#333');
  } },
  potato: { board: '#fff8e8', draw(c, w, h) {
    fitText(c, 'POTATO POWER!', w / 2, 30, w * 0.55, 60, 'bold', '#6b3d22');
    for (let i = 0; i < 3; i++) { c.fillStyle = '#c69c6d'; c.beginPath(); c.ellipse(w * (0.3 + i * 0.2), h * 0.55, 60, 42, 0.2, 0, 7); c.fill(); }
    c.strokeStyle = '#c0392b'; c.lineWidth = 5; c.beginPath(); c.moveTo(w * 0.3, h * 0.45); c.bezierCurveTo(w * 0.4, h * 0.3, w * 0.6, h * 0.3, w * 0.7, h * 0.45); c.stroke();
    fitText(c, 'zinc + copper = 0.9 volts', w / 2, h * 0.78, w * 0.5, 30, 'bold', '#333');
  } },
  towels: { board: '#ffffff', draw(c, w, h) {
    fitText(c, 'WHICH PAPER TOWEL IS STRONGEST?', w / 2, 30, w * 0.6, 50, 'bold', '#16a085');
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#16a085', '#e67e22', '#8e44ad', '#2980b9'][i]; c.fillRect(w * 0.2 + i * w * 0.15, h * 0.85 - (i + 1) * 60, w * 0.1, (i + 1) * 60); }
    fitText(c, 'pennies held before tearing', w / 2, h * 0.88, w * 0.5, 26, 'normal', '#333');
  } },
  volcano: { board: '#fff4ec', draw(c, w, h) {
    fitText(c, 'ERUPTION!', w / 2, 30, w * 0.5, 66, 'bold', '#c0392b');
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(w * 0.3, h * 0.85); c.lineTo(w * 0.47, h * 0.38); c.lineTo(w * 0.53, h * 0.38); c.lineTo(w * 0.7, h * 0.85); c.fill();
    c.fillStyle = '#e74c3c'; c.beginPath(); c.arc(w / 2, h * 0.36, 50, Math.PI, 0); c.fill();
    fitText(c, 'baking soda + vinegar', w / 2, h * 0.88, w * 0.5, 28, 'bold', '#333');
  } },
  plants: { board: '#f2fff0', draw(c, w, h) {
    fitText(c, 'DO PLANTS LIKE MUSIC?', w / 2, 30, w * 0.55, 54, 'bold', '#2e7d32');
    for (let i = 0; i < 3; i++) { const x = w * (0.3 + i * 0.2); c.fillStyle = '#2e7d32'; c.fillRect(x - 6, h * 0.8 - (i + 2) * 40, 12, (i + 2) * 40); c.beginPath(); c.ellipse(x + 20, h * 0.8 - (i + 2) * 40, 26, 12, -0.5, 0, 7); c.fill(); }
    fitText(c, 'quiet   hymns   drums', w / 2, h * 0.85, w * 0.5, 28, 'bold', '#333');
  } },
  magnets: { board: '#fff', draw(c, w, h) {
    fitText(c, 'MAGNETS: PUSH & PULL', w / 2, 30, w * 0.55, 52, 'bold', '#c0392b');
    c.fillStyle = '#c0392b'; c.fillRect(w * 0.3, h * 0.5, w * 0.15, 60); c.fillStyle = '#2980b9'; c.fillRect(w * 0.55, h * 0.5, w * 0.15, 60);
  } },
  bridges: { board: '#fffdf2', draw(c, w, h) {
    fitText(c, 'POPSICLE-STICK BRIDGES', w / 2, 30, w * 0.55, 50, 'bold', '#8e44ad');
    c.strokeStyle = '#c69c6d'; c.lineWidth = 8;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w * 0.25 + i * w * 0.1, h * 0.75); c.lineTo(w * 0.3 + i * w * 0.1, h * 0.5); c.lineTo(w * 0.35 + i * w * 0.1, h * 0.75); c.stroke(); }
  } },
};

// A tri-fold board: centre panel 0.9 m and two 0.45 m wings angled forward, 0.9 m tall. `kind` picks the painting.
// The returned group carries userData.curl(v): the right wing's top corner curling over as it gets wet.
export function trifold(kind, { W = 0.9, H = 0.9, wing = 0.45, angle = 0.55 } = {}) {
  const P = POSTERS[kind];
  const tex = textCanvas(1024, 512, (c, w, h) => { c.fillStyle = P.board; c.fillRect(0, 0, w, h); P.draw(c, w, h); });
  const total = W + wing * 2;
  const g = new THREE.Group();
  const back = std('#b98a56', 0.9);   // the brown card on the back
  const panel = (x0, x1, pw, px, rotY, name) => {
    const geo = new THREE.PlaneGeometry(pw, H, 10, 8);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (x0 + uv.getX(i) * (x1 - x0)) / total);
    const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const rear = new THREE.Mesh(geo, back); rear.rotation.y = Math.PI; rear.position.z = -0.004;
    const p = new THREE.Group(); p.add(front, rear); p.name = name;
    p.position.set(px, H / 2, 0); p.rotation.y = rotY;
    front.castShadow = rear.castShadow = true; front.receiveShadow = true;
    return p;
  };
  const centre = panel(wing, wing + W, W, 0, 0, 'centre');
  // wings hinge at the centre panel's edges; their own centres sit half a wing out from the hinge
  const mk = (sgn) => {
    const hinge = new THREE.Group(); hinge.position.set(sgn * W / 2, 0, 0); hinge.rotation.y = -sgn * angle;
    const p = panel(sgn < 0 ? 0 : wing + W, sgn < 0 ? wing : total, wing, sgn * wing / 2, 0, sgn < 0 ? 'left' : 'right');
    hinge.add(p); return { hinge, p };
  };
  const L = mk(-1), R = mk(1);
  g.add(centre, L.hinge, R.hinge);
  // the curl: bend the right wing's top outer corner forward and down
  const fr = R.p.children[0], rr = R.p.children[1];
  const base = Float32Array.from(fr.geometry.attributes.position.array);
  g.userData = {
    tex, centre, left: L.p, right: R.p,
    curl(v) {
      const pos = fr.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1];
        const u = clamp((x / wing + 0.5) * 0.6 + (y / H + 0.5) * 0.7 - 0.55, 0, 1) * v;   // 0 at the hinge-bottom, 1 at the outer top
        const a = u * u * 2.2;
        pos.setXYZ(i, x - Math.sin(a) * 0.02, y - (1 - Math.cos(a)) * 0.12, Math.sin(a) * 0.12);
      }
      pos.needsUpdate = true; fr.geometry.computeVertexNormals();
      rr.geometry = fr.geometry;
    },
  };
  return g;
}

// ---------------------------------------------------------------- furniture and props
function foldingTable(w = 1.8, d = 0.76, h = TABLE_H, cloth = '#ffffff', skirt = null) {
  const g = new THREE.Group();
  const top = rbox(w, 0.04, d, 0.01, std(cloth, 0.75)); top.position.y = h - 0.02; g.add(top);
  if (skirt) {   // a paper table skirt down the front
    const sk = new THREE.Mesh(new THREE.PlaneGeometry(w, h - 0.08), std(skirt, 0.9)); sk.position.set(0, (h - 0.04) / 2 + 0.02, d / 2 + 0.003); g.add(sk);
  }
  const legM = std('#8a9099', 0.4, { metalness: 0.6 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, h - 0.04, 8), legM);
      l.position.set(sx * (w / 2 - 0.12), (h - 0.04) / 2, sz * (d / 2 - 0.08)); g.add(l);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, d - 0.16, 6), legM);
    bar.rotation.x = Math.PI / 2; bar.position.set(sx * (w / 2 - 0.12), 0.12, 0); g.add(bar);
  }
  return shadowAll(g);
}

// Mom's roasting pan: speckled blue-black enamel, oval, with rolled handles. `fill` 0..1 raises the water inside.
export function roastingPan() {
  const g = new THREE.Group();
  const speck = canvasTex(256, 256, (c, w, h) => {
    const r = rng(17); c.fillStyle = '#1f2a3d'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { c.fillStyle = r() < 0.8 ? 'rgba(235,240,255,0.85)' : 'rgba(120,150,200,0.7)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  }, { repeat: [3, 2] });
  const enamel = new THREE.MeshPhysicalMaterial({ map: speck, roughness: 0.25, clearcoat: 0.8, side: THREE.DoubleSide });
  // a lathe profile, squashed into an oval
  const prof = [[0, 0], [0.13, 0], [0.155, 0.01], [0.17, 0.05], [0.18, 0.1], [0.19, 0.115], [0.2, 0.118]].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(prof, 40);
  geo.scale(1.45, 1, 1);
  const body = new THREE.Mesh(geo, enamel); g.add(body);
  for (const s of [-1, 1]) {
    const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), enamel);
    hnd.position.set(s * 0.29, 0.1, 0); hnd.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); g.add(hnd);
  }
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshPhysicalMaterial({
    color: '#9cc4e8', roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 }));
  water.rotation.x = -Math.PI / 2; water.scale.set(1.42, 1, 1); water.visible = false; g.add(water);
  g.userData = {
    water,
    fill(v) { water.visible = v > 0.01; water.position.y = 0.005 + v * 0.1; const s = 0.78 + v * 0.22; water.scale.set(1.42 * s, s, 1); },
  };
  return shadowAll(g);
}

// Ms. Osei's clipboard: hardboard, a scoring sheet, a steel clip. Faces +z, held upright.
export function clipboard() {
  const g = new THREE.Group();
  const board = rbox(0.23, 0.31, 0.008, 0.012, std('#9a6a3a', 0.7)); g.add(board);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.205, 0.26), new THREE.MeshStandardMaterial({ roughness: 0.9,
    map: canvasTex(205, 260, (c, w, h) => {
      c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a3a6a'; c.font = 'bold 15px sans-serif'; c.fillText('JUDGING - SECTION C', 12, 34);
      c.strokeStyle = '#b8c4d8'; c.lineWidth = 1.2;
      for (let y = 56; y < h - 10; y += 22) { c.beginPath(); c.moveTo(12, y); c.lineTo(w - 12, y); c.stroke(); }
      c.strokeStyle = '#3a4a7a'; c.lineWidth = 2; c.beginPath(); c.moveTo(16, 74); c.bezierCurveTo(40, 60, 70, 84, 110, 70); c.stroke();
      c.beginPath(); c.moveTo(16, 118); c.bezierCurveTo(60, 104, 80, 126, 140, 112); c.stroke();
    }) }));
  sheet.position.set(0, -0.015, 0.0055); g.add(sheet);
  const clip = rbox(0.09, 0.035, 0.014, 0.006, std('#c8ccd2', 0.25, { metalness: 0.9 })); clip.position.set(0, 0.145, 0.008); g.add(clip);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// A ribbon rosette: a pleated ring, a printed centre and two notched tails. Faces +z; r is the centre's radius.
export function rosette({ r = 0.045, color = '#2E6FD8', rim = '#f3d27a', text = ['HONORABLE', 'MENTION'], ink = '#1b2c5a', tails = 2.4 } = {}) {
  const g = new THREE.Group();
  const R = r * 1.65;
  const ring = new THREE.CircleGeometry(R, 120);
  const pos = ring.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), d = Math.hypot(x, y) / R, a = Math.atan2(y, x);
    pos.setZ(i, r * 0.12 * Math.sin(a * 30) * d - r * 0.1 * d);
    const k = 1 + 0.06 * Math.sin(a * 30) * d; pos.setX(i, x * k); pos.setY(i, y * k);
  }
  ring.computeVertexNormals();
  g.add(new THREE.Mesh(ring, std(color, 0.55, { side: THREE.DoubleSide })));
  const tex = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#f1ead8');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = text.length;
    text.forEach((t, i) => { c.font = `bold ${Math.min(52, Math.floor(300 / Math.max(5, t.length)))}px sans-serif`; c.fillText(t, w / 2, h / 2 + (i - (n - 1) / 2) * 50); });
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  disc.position.z = r * 0.06; g.add(disc);
  const rimM = std(rim, 0.3, { metalness: 0.6 });
  const rimT = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.07, 8, 64), rimM); rimT.position.z = r * 0.06; g.add(rimT);
  const L = r * tails, w = r * 0.8;
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, -L); sh.lineTo(0, -L + w * 0.45); sh.lineTo(-w / 2, -L); sh.lineTo(-w / 2, 0);
  for (const sx of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.ShapeGeometry(sh), std(color, 0.5, { side: THREE.DoubleSide }));
    t.position.set(sx * r * 0.42, -r * 0.55, -r * 0.08); t.rotation.z = sx * 0.22; g.add(t);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// Mr. Baxter's work cap (to take off and put back on) and his canvas tool bag.
export function workCap(color = '#2f4a6a') {
  const g = new THREE.Group();
  const m = std(color, 0.75, { side: THREE.DoubleSide });
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); crown.scale.set(1, 0.72, 1.08); g.add(crown);
  const brim = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24, -Math.PI * 0.2, Math.PI * 1.4), m);
  brim.rotation.x = -Math.PI / 2 + 0.12; brim.position.set(0, 0.005, 0.06); brim.scale.set(1, 0.85, 1); g.add(brim);
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), m); button.position.y = 0.072; g.add(button);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function toolBag() {
  const g = new THREE.Group();
  const body = rbox(0.4, 0.2, 0.18, 0.04, std('#8a6a3a', 0.85)); body.position.y = 0.1; g.add(body);
  const trim = rbox(0.41, 0.04, 0.185, 0.01, std('#4a3a2a', 0.7)); trim.position.y = 0.19; g.add(trim);
  for (const [x, c] of [[-0.12, '#c33'], [-0.02, '#d8a822'], [0.09, '#6a6f78']]) { const h = rbox(0.025, 0.12, 0.025, 0.008, std(c, 0.5)); h.position.set(x, 0.24, 0); h.rotation.z = x * 2; g.add(h); }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 24, Math.PI), std('#4a3a2a', 0.7)); strap.position.y = 0.2; g.add(strap);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// The yellow A-frame CAUTION: WET FLOOR sign.
export function wetFloorSign() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#F7C600'; c.fillRect(0, 0, w, h);
    fitText(c, 'CAUTION', w / 2, 40, w * 0.85, 52, 'bold', '#111');
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(w / 2, 150); c.lineTo(w / 2 + 70, 280); c.lineTo(w / 2 - 70, 280); c.fill();
    c.fillStyle = '#F7C600'; c.font = 'bold 90px sans-serif'; c.textAlign = 'center'; c.fillText('!', w / 2, 270);
    fitText(c, 'WET FLOOR', w / 2, 320, w * 0.8, 44, 'bold', '#111');
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const p = rbox(0.3, 0.62, 0.012, 0.01, m); p.position.set(0, 0.31, s * 0.1); p.rotation.x = s * 0.17; g.add(p);
  }
  return shadowAll(g);
}

// A janitor's mop bucket with wringer, and the mop.
export function mopBucket() {
  const g = new THREE.Group();
  const yel = std('#F2B705', 0.45);
  const tub = rbox(0.42, 0.32, 0.34, 0.05, yel); tub.position.y = 0.22; g.add(tub);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), std('#8a8f7a', 0.15)); water.rotation.x = -Math.PI / 2; water.position.y = 0.33; g.add(water);
  const wr = rbox(0.18, 0.2, 0.3, 0.02, std('#5a5f66', 0.4, { metalness: 0.5 })); wr.position.set(0.14, 0.45, 0); g.add(wr);
  for (const sx of [-0.17, 0.17]) for (const sz of [-0.13, 0.13]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), std('#222', 0.5)); w.position.set(sx, 0.03, sz); g.add(w); }
  const mop = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.35, 8), std('#c9a46b', 0.6)); stick.position.y = 0.68; mop.add(stick);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), std('#d8d2c0', 1)); head.scale.set(1, 0.7, 1); mop.add(head);
  mop.position.set(-0.08, 0.28, 0); mop.rotation.z = -0.25; g.add(mop);
  g.userData.mop = mop;
  return shadowAll(g);
}

export function walkieTalkie() {
  const g = new THREE.Group();
  const body = rbox(0.06, 0.12, 0.035, 0.01, std('#1c1c1c', 0.5)); body.position.y = 0.06; g.add(body);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), std('#111', 0.5)); ant.position.set(0.018, 0.155, 0); g.add(ant);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.004, 6, 6), new THREE.MeshBasicMaterial({ color: '#ff3b30' })); led.position.set(-0.018, 0.112, 0.018); g.add(led);
  return g;
}

// Little table-top projects.
function potatoClock() {
  const g = new THREE.Group();
  const pm = std('#b8875a', 0.85);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), pm); p.scale.set(1.4, 0.8, 1); p.position.set(-0.15 + i * 0.13, 0.04, 0.05); g.add(p); }
  const clock = rbox(0.12, 0.08, 0.03, 0.01, std('#eeeeee', 0.4)); clock.position.set(0.3, 0.05, 0.02); g.add(clock);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.04), new THREE.MeshBasicMaterial({ color: '#9fc89a' })); lcd.position.set(0.3, 0.055, 0.036); g.add(lcd);
  return g;
}
function volcano() {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 24, 1, true), std('#7a4a2a', 0.9)); cone.position.y = 0.15; g.add(cone);
  const lava = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), std('#e74c3c', 0.5)); lava.scale.set(1, 0.5, 1); lava.position.y = 0.29; g.add(lava);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 28), std('#2b6e3a', 0.7)); tray.position.y = 0.01; g.add(tray);
  return g;
}
function plantsRow() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 14), std('#b5651d', 0.6)); pot.position.set(-0.25 + i * 0.25, 0.05, 0); g.add(pot);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07 + i * 0.02, 10, 8), std('#3c8a3a', 0.6)); leaf.scale.set(1, 1.2, 1); leaf.position.set(-0.25 + i * 0.25, 0.16 + i * 0.03, 0); g.add(leaf);
  }
  return g;
}
function towelRolls() {
  const g = new THREE.Group();
  ['#ffffff', '#f4f1e6', '#eef4ff'].forEach((col, i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 18), std(col, 0.95)); r.position.set(-0.2 + i * 0.17, 0.13, 0); g.add(r); });
  return g;
}
// Blessing's cotton-ball clouds, stuck on his poster; userData.sag(v) lets the wet cirrus droop.
function cottonClouds(poster) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 1, sheen: 1, sheenColor: new THREE.Color('#ffffff') });
  const r = rng(91);
  const puffs = [];
  const add = (panel, u, v, n, spread, flat) => {
    const grp = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.022 + r() * 0.016, 10, 8), m);
      s.position.set((r() - 0.5) * spread, (r() - 0.5) * spread * flat, 0.012); s.scale.z = 0.6; grp.add(s);
    }
    grp.position.set(u, v, 0.006); panel.add(grp); puffs.push(grp); return grp;
  };
  const { centre, left, right } = poster.userData;
  const cirrus = add(left, 0, 0.09, 9, 0.2, 0.25);
  add(centre, 0, 0.08, 14, 0.18, 0.8);
  add(right, 0, 0.09, 8, 0.24, 0.2);
  add(left, 0, -0.2, 10, 0.2, 0.35);
  add(right, 0, -0.2, 12, 0.18, 0.9);
  shadowAll(poster);
  return { puffs, cirrus, sag(v) { cirrus.scale.set(1 + v * 0.1, 1 - v * 0.55, 1); cirrus.position.y = 0.09 - v * 0.05; } };
}

// ---------------------------------------------------------------- outside the windows
function drizzle(z0) {
  const N = 1400;
  const pos = new Float32Array(N * 6);
  const r = rng(6);
  const seeds = [];
  for (let i = 0; i < N; i++) seeds.push([(r() - 0.5) * 30, r() * 10, z0 - 1.5 - r() * 10, 0.8 + r() * 0.5]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#dfe6ee', transparent: true, opacity: 0.22 }));
  lines.frustumCulled = false;
  lines.userData.update = (t) => {
    for (let i = 0; i < N; i++) {
      const [x, y0, z, sp] = seeds[i];
      const y = 12 - ((y0 + t * 7 * sp) % 10);
      pos.set([x - 0.04, y, z, x, y - 0.28, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return lines;
}

// ---------------------------------------------------------------- the drips
// A pool of drops. set.drip(t0, {x, z, y}) schedules one: it swells on the ceiling for 0.7 s, lets go, falls under
// real gravity (9.8 m/s²) to height y, and splashes: a ring and a few beads. Pure function of t, so any frame renders alone.
function dripSystem(h) {
  const g = new THREE.Group();
  const dropM = new THREE.MeshPhysicalMaterial({ color: '#dfefff', roughness: 0.02, transmission: 0, transparent: true, opacity: 0.85,
    clearcoat: 1, emissive: new THREE.Color('#9fc8ff'), emissiveIntensity: 0.25, envMapIntensity: 2.5 });
  const ringM = new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  // a thin dark-blue rim, drawn from the back faces: the cartoon outline that makes clear water read against a bright wall
  const rimM = new THREE.MeshBasicMaterial({ color: '#24507a', transparent: true, opacity: 0.6, side: THREE.BackSide });
  const outlined = (m) => { const o = new THREE.Mesh(m.geometry, rimM); o.scale.setScalar(1.22); m.add(o); return m; };
  const pool = [];
  for (let i = 0; i < 10; i++) {
    const d = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), dropM)); d.visible = false;
    const glint = glowSprite('#ffffff', 0.05, 0.9); glint.visible = false;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32), ringM.clone()); ring.rotation.x = -Math.PI / 2; ring.visible = false;
    const beads = [0, 1, 2, 3].map(() => { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), dropM)); b.visible = false; g.add(b); return b; });
    g.add(d, glint, ring); pool.push({ d, glint, ring, beads });
  }
  const list = [];
  const G = 9.8, R = 0.013;   // a big, readable drop (real ones are 2-3 mm; at this distance they would vanish)
  return {
    group: g, list,
    add(t0, { x, z, y, size = 1 }) { list.push({ t0, x, z, y, size }); },
    clear() { list.length = 0; },
    update(t) {
      for (const p of pool) { p.d.visible = p.glint.visible = p.ring.visible = false; p.beads.forEach(b => (b.visible = false)); }
      let k = 0;
      for (const D of list) {
        if (k >= pool.length) break;
        const fallT = Math.sqrt(2 * (h - D.y) / G);
        const dt = t - D.t0;
        if (dt < -0.7 || dt > fallT + 0.5) continue;
        const p = pool[k++], r = R * D.size;
        if (dt < 0) {   // swelling on the stain
          const s = smooth(-0.7, 0, dt);
          p.d.visible = true; p.d.position.set(D.x, h - 0.004 - r * s * 0.9, D.z); p.d.scale.set(r * s, r * s * (1 + s * 0.4), r * s);
        } else if (dt < fallT) {   // falling, stretched a little by its speed
          const y = h - 0.5 * G * dt * dt, v = G * dt;
          p.d.visible = p.glint.visible = true;
          // a 1/60 s shutter smears it into a streak as long as the distance it falls in that time
          const half = Math.max(r * 1.2, v / 120);
          p.d.position.set(D.x, y + half - r, D.z); p.d.scale.set(r * 0.9, half, r * 0.9);
          p.glint.position.set(D.x + r * 0.3, y + r * 0.5, D.z + r); p.glint.material.opacity = 0.7;
        } else {   // splash
          const u = (dt - fallT) / 0.5;
          p.ring.visible = true; p.ring.position.set(D.x, D.y + 0.002, D.z);
          const rs = 0.012 + u * 0.07 * D.size; p.ring.scale.set(rs, rs, rs); p.ring.material.opacity = 0.75 * (1 - u);
          p.beads.forEach((b, i) => {
            const a = i * Math.PI / 2 + 0.6, sp = 0.45, tt = dt - fallT;
            const by = D.y + sp * 1.4 * tt - 0.5 * G * tt * tt;
            if (by < D.y - 0.001) return;
            b.visible = true; const bs = r * 0.45; b.scale.set(bs, bs, bs);
            b.position.set(D.x + Math.cos(a) * sp * tt, by, D.z + Math.sin(a) * sp * tt);
          });
        }
      }
    },
  };
}

// ---------------------------------------------------------------- the background families
// Re-dressed copies of the guest cast so the fair is full without new models. Each keeps a gentle idle and looks
// at a poster. Hidden by default in shots where they would compete: set.crowd[i].root.visible.
const CROWD = [
  { n: 'kid1', x: -4.9, z: ROW_Z + 0.95, yaw: -0.1, look: [-5.0, 1.0, ROW_Z], recolor: { tee: '#F2C230' } },
  { n: 'osei', x: -4.1, z: ROW_Z + 1.7, yaw: -0.35, look: [-5.0, 1.1, ROW_Z], recolor: { blazer: '#7a5a8a', top: '#e8e0f0' }, hide: ['glasses', 'scarf'] },
  { n: 'kid2', x: 3.4, z: ROW_Z + 1.0, yaw: 0.15, look: [3.3, 0.9, ROW_Z], recolor: { tee: '#E5484D' } },
  { n: 'baxter', x: 4.3, z: ROW_Z + 1.75, yaw: 0.4, look: [3.3, 1.0, ROW_Z], recolor: { shirt: '#6a8f5a', pants: '#3b3f4a' }, hide: ['cap', 'keys', 'stache', 'patch'] },
  { n: 'kid1', x: 5.3, z: ROW_Z + 0.9, yaw: 0.0, look: [5.2, 0.9, ROW_Z], recolor: { tee: '#2E86DE', legs: '#5a3a7a' } },
  { n: 'kid2', x: -6.6, z: ROW_Z + 1.1, yaw: -0.2, look: [-6.8, 0.9, ROW_Z], recolor: { tee: '#8E44AD' } },
];

async function loadCrowd(root) {
  const out = [];
  for (const [i, s] of CROWD.entries()) {
    let c;
    try { c = await Character.load(s.n); } catch (e) { continue; }
    for (const [grp, col] of Object.entries(s.recolor || {})) {
      const m = c.meshes[grp]; if (m) { m.material = m.material.clone(); m.material.color.set(col); }
    }
    for (const grp of s.hide || []) if (c.meshes[grp]) c.meshes[grp].visible = false;
    const tr = new Track(`${s.n}#${i}`, { kid: c.meta.height < 1.4 });
    tr.places.push({ t: 0, x: s.x, z: s.z, yaw: s.yaw });
    tr.poses.push({ t: 0, name: i % 3 === 1 ? 'armsCrossed' : 'stand', blend: 0 });
    tr.faces.push({ t: 0, name: 'neutral', blend: 0 });
    tr.looks.push({ t: 0, target: new THREE.Vector3(...s.look) });
    // now and then a nod, a point or a tilt, as people do at a science fair
    for (let t = 1.5 + i * 1.7; t < 400; t += 6 + (i % 3) * 2.3) tr.gestures.push({ t, dur: 1.2, name: ['nod', 'tilt', 'headTilt'][Math.floor(t + i) % 3] });
    root.add(c.root);
    out.push({ c, tr, spec: s });
  }
  return out;
}

// ---------------------------------------------------------------- the gym
export async function buildGym(stage, { crowd = true } = {}) {
  const { scene } = stage;
  const root = new THREE.Group();
  scene.add(root);
  const { x0, x1, z0, z1, h } = GYM;
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;

  // floor: glossy maple with the court painted on
  const maple = woodFloor('#D2A064'); maple.repeat.set(5, 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshPhysicalMaterial({ map: maple, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); floor.receiveShadow = true; root.add(floor);
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: courtLines(W, D), transparent: true, roughness: 0.35, depthWrite: false }));
  lines.rotation.x = -Math.PI / 2; lines.position.set(cx, 0.002, cz); lines.receiveShadow = true; root.add(lines);

  // walls: painted block with a blue-and-gold school stripe
  const blockTex = cinderblock(); blockTex.repeat.set(W / 1.6, h / 1.6);
  const wallM = new THREE.MeshStandardMaterial({ map: blockTex, roughness: 0.92 });
  const blockTexS = cinderblock(); blockTexS.repeat.set(D / 1.6, h / 1.6);
  const wallMS = new THREE.MeshStandardMaterial({ map: blockTexS, roughness: 0.92 });
  const WIN = { y0: 4.25, y1: 5.75, x0: -9.2, x1: 9.2, n: 8 };
  // the back wall, built around the window band
  const back = new THREE.Group();
  const bpanel = (px0, px1, py0, py1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(px1 - px0, py1 - py0), wallM.clone());
    m.material.map = blockTex.clone(); m.material.map.needsUpdate = true;
    m.material.map.repeat.set((px1 - px0) / 1.6, (py1 - py0) / 1.6); m.material.map.offset.set(px0 / 1.6, py0 / 1.6);
    m.position.set((px0 + px1) / 2, (py0 + py1) / 2, z0); m.receiveShadow = true; back.add(m);
  };
  bpanel(x0, x1, 0, WIN.y0); bpanel(x0, x1, WIN.y1, h); bpanel(x0, WIN.x0, WIN.y0, WIN.y1); bpanel(WIN.x1, x1, WIN.y0, WIN.y1);
  root.add(back);
  for (const [x, ry] of [[x0, Math.PI / 2], [x1, -Math.PI / 2]]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(D, h), wallMS);
    wall.position.set(x, h / 2, cz); wall.rotation.y = ry; wall.receiveShadow = true; root.add(wall);
  }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, h), wallM); front.position.set(cx, h / 2, z1); front.rotation.y = Math.PI; root.add(front);
  const stripe = (y, hh, col) => {
    const m = std(col, 0.6);
    for (const [w, x, z, ry] of [[W, cx, z0 + 0.01, 0], [W, cx, z1 - 0.01, Math.PI], [D, x0 + 0.01, cz, Math.PI / 2], [D, x1 - 0.01, cz, -Math.PI / 2]]) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); s.position.set(x, y, z); s.rotation.y = ry; root.add(s);
    }
  };
  stripe(1.32, 0.36, '#2D5DA1'); stripe(1.08, 0.08, '#E8B43A');

  // the windows: frames, glass with water on it, and the drizzle and grey sky beyond
  const frameM = std('#d8dde3', 0.4, { metalness: 0.4 });
  const pw = (WIN.x1 - WIN.x0) / WIN.n;
  const winFrame = new THREE.Group();
  const bar = (w, hh, x, y) => { const b = rbox(w, hh, 0.1, 0.01, frameM); b.position.set(x, y, z0 + 0.02); winFrame.add(b); };
  bar(WIN.x1 - WIN.x0 + 0.1, 0.08, 0, WIN.y1); bar(WIN.x1 - WIN.x0 + 0.1, 0.12, 0, WIN.y0);
  for (let i = 0; i <= WIN.n; i++) bar(0.08, WIN.y1 - WIN.y0, WIN.x0 + i * pw, (WIN.y0 + WIN.y1) / 2);
  for (let i = 0; i < WIN.n; i++) bar(pw, 0.04, WIN.x0 + (i + 0.5) * pw, (WIN.y0 + WIN.y1) / 2);
  root.add(winFrame);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({
    map: canvasTex(64, 256, (c, w, hh) => { const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#8d97a6'); gr.addColorStop(0.6, '#b8c0cb'); gr.addColorStop(1, '#a3aab3'); c.fillStyle = gr; c.fillRect(0, 0, w, hh); }) }));
  sky.position.set(0, 15, z0 - 14); root.add(sky);   // tall enough for a steep look up through the windows
  const trees = new THREE.Mesh(new THREE.PlaneGeometry(60, 3), new THREE.MeshBasicMaterial({ transparent: true,
    map: canvasTex(1024, 64, (c, w, hh) => { const r = rng(4); c.fillStyle = '#6e7a72'; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(r() * w, hh, 10 + r() * 26, 0, 7); c.fill(); } }) }));
  trees.position.set(0, 4.3, z0 - 12); root.add(trees);
  const rainOut = drizzle(z0); root.add(rainOut);
  const glassTex = canvasTex(512, 256, (c, w, hh) => {
    const r = rng(15); c.clearRect(0, 0, w, hh);
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(230,240,255,${0.25 + r() * 0.4})`; c.beginPath(); c.arc(r() * w, r() * hh, 1 + r() * 2.5, 0, 7); c.fill(); }
    for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * hh, len = 20 + r() * 60; c.strokeStyle = 'rgba(220,235,255,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 4, y + len); c.stroke(); }
  });
  glassTex.repeat.set(4, 1);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0), new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  glass.position.set(0, (WIN.y0 + WIN.y1) / 2, z0 + 0.005); root.add(glass);

  // the banner over the bleachers
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.9,
    map: canvasTex(2048, 256, (c, w, hh) => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, hh);
      const cols = ['#c0392b', '#e67e22', '#f1c40f', '#27ae60', '#2980b9', '#8e44ad'];
      c.font = 'bold 150px "DejaVu Sans", sans-serif'; c.textBaseline = 'middle';
      const txt = 'FAMILY SCIENCE FAIR'; let x = (w - c.measureText(txt).width) / 2;
      [...txt].forEach((ch, i) => { c.fillStyle = cols[i % cols.length]; c.fillText(ch, x, hh / 2 + Math.sin(i) * 8); x += c.measureText(ch).width; });
    }) }));
  banner.position.set(-1.2, 3.75, z0 + 0.03); root.add(banner);
  // paper bunting along the top of the banner
  const flagM = ['#c0392b', '#f1c40f', '#2980b9', '#27ae60', '#e67e22'].map(c => std(c, 0.9));
  for (let i = 0; i < 24; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 3), flagM[i % 5]);
    const x = -5.2 + i * 0.35; f.position.set(x, 4.12 - 0.08 * Math.sin((i / 23) * Math.PI), z0 + 0.06); f.rotation.set(Math.PI, 0, 0); f.scale.z = 0.15; root.add(f);
  }

  // the PA horn on the back wall, right of the banner, angled down at the floor
  const pa = new THREE.Group();
  const paM = std('#b9bcc0', 0.45, { metalness: 0.4 });
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.26, 0.42, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#b9bcc0', roughness: 0.45, metalness: 0.4, side: THREE.DoubleSide }));
  horn.rotation.x = Math.PI / 2 + 0.6; horn.position.set(0, -0.05, 0.24); pa.add(horn);
  const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 20), paM); driver.rotation.x = Math.PI / 2 + 0.6; driver.position.set(0, 0.07, 0.04); pa.add(driver);
  const bracket = rbox(0.06, 0.3, 0.14, 0.01, paM); bracket.position.set(0, 0.12, -0.04); pa.add(bracket);
  const grille = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), std('#2a2c30', 0.8)); grille.position.set(0, -0.17, 0.4); grille.rotation.x = -Math.PI / 2 + 0.95; pa.add(grille);
  pa.position.set(3.7, 3.95, z0 + 0.12); root.add(shadowAll(pa));
  // the scoreboard on the front wall, the doors and the EXIT sign on the right wall, hoops folded up at each end
  const score = new THREE.Group();
  const sb = rbox(2.6, 1.1, 0.16, 0.03, std('#1a1a1a', 0.5)); score.add(sb);
  const sbFace = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 0.95), new THREE.MeshBasicMaterial({
    map: canvasTex(512, 200, (c, w, hh) => {
      c.fillStyle = '#111'; c.fillRect(0, 0, w, hh);
      c.fillStyle = '#E8B43A'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('HOME', w * 0.2, 40); c.fillText('GUEST', w * 0.8, 40); c.fillText('PERIOD', w / 2, 40);
      c.fillStyle = '#ff3b30'; c.font = 'bold 90px monospace'; c.fillText('00', w * 0.2, 150); c.fillText('00', w * 0.8, 150); c.font = 'bold 60px monospace'; c.fillText('1', w / 2, 130);
    }) }));
  sbFace.position.z = 0.085; score.add(sbFace);
  score.position.set(0, 4.5, z1 - 0.1); score.rotation.y = Math.PI; root.add(score);
  // doors (a double pair with push bars and wired-glass slots of rainy daylight)
  const doors = new THREE.Group();
  const doorM = std('#2D5DA1', 0.45, { metalness: 0.2 });
  for (const s of [-1, 1]) {
    const d = rbox(0.06, 2.15, 0.9, 0.01, doorM); d.position.set(0, 1.075, s * 0.46); doors.add(d);
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.75), new THREE.MeshBasicMaterial({ color: '#c9d2dc' })); slot.position.set(0.032, 1.45, s * 0.46); slot.rotation.y = Math.PI / 2; doors.add(slot);
    const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), std('#c9ced4', 0.3, { metalness: 0.8 })); pb.rotation.x = Math.PI / 2; pb.position.set(0.09, 1.0, s * 0.46); doors.add(pb);
  }
  const frameD = rbox(0.1, 2.3, 2.0, 0.01, frameM); frameD.position.set(-0.03, 1.15, 0); frameD.scale.x = 0.5; doors.add(frameD);
  const exit = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({
    map: canvasTex(256, 96, (c, w, hh) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, hh); c.fillStyle = '#ff3b30'; c.font = 'bold 70px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', w / 2, hh / 2 + 4); }) }));
  exit.position.set(0.04, 2.5, 0); exit.rotation.y = Math.PI / 2; doors.add(exit);
  const exitGlow = glowSprite('#ff4a3a', 0.9, 0.35); exitGlow.position.set(0.1, 2.5, 0); doors.add(exitGlow);
  doors.position.set(x1 - 0.03, 0, SPOTS.doors.z); doors.rotation.y = Math.PI; root.add(doors);
  for (const [x, s] of [[x0, 1], [x1, -1]]) {
    const hoop = new THREE.Group();
    const bb = rbox(1.8, 1.05, 0.04, 0.02, new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.1 })); hoop.add(bb);
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(0.59, 0.45), new THREE.MeshBasicMaterial({ color: '#c0392b', wireframe: false, transparent: true, opacity: 0.9,
      map: canvasTex(64, 64, (c, w, hh) => { c.clearRect(0, 0, w, hh); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, hh - 6); }) }));
    sq.position.z = 0.025; hoop.add(sq);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.01, 8, 30), std('#e2572b', 0.4, { metalness: 0.5 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, -0.4, 0.25); hoop.add(rim);
    const arm = rbox(0.08, 0.08, 1.2, 0.01, std('#888', 0.4, { metalness: 0.6 })); arm.position.set(0, 0.6, -0.55); hoop.add(arm);
    hoop.position.set(x + s * 1.2, 4.3, cz + 1.5); hoop.rotation.y = s * Math.PI / 2; root.add(hoop);
  }

  // the drop ceiling with its lights
  const tiles = ceilingTiles(); tiles.repeat.set(W / 0.61, D / 0.61);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.95, emissive: new THREE.Color('#ffffff'), emissiveMap: tiles, emissiveIntensity: 0.38 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, h, cz); root.add(ceil);
  const stain = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshStandardMaterial({ map: stainTex(), transparent: true, roughness: 1, depthWrite: false }));
  stain.rotation.x = Math.PI / 2; stain.position.set(STAIN.x, h - 0.004, STAIN.z); root.add(stain);
  const fixtureM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: new THREE.Color('#fff8ea'), emissiveIntensity: 2.2 });
  const housingM = std('#9aa1a8', 0.4, { metalness: 0.6 });
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 1; j++) {
    const fx = i * 3.0, fz = j * 3.6 + 1.2;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.22, 24, 1, true), housingM); lamp.position.set(fx, h - 0.55, fz); root.add(lamp);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), fixtureM); lens.rotation.x = Math.PI / 2; lens.position.set(fx, h - 0.66, fz); root.add(lens);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 6), housingM); rod.position.set(fx, h - 0.22, fz); root.add(rod);
  }

  // ---------------------------------------------------------------- the bleachers
  const bleach = new THREE.Group();
  const seatM = std('#C99A5E', 0.5), deckM = std('#9b8a74', 0.8), kickM = std('#6d6458', 0.8), steel = std('#6a7078', 0.5, { metalness: 0.6 });
  const BW = BL.x1 - BL.x0, bxC = (BL.x0 + BL.x1) / 2;
  for (let i = 0; i < BL.rows; i++) {
    const dy = BL.base + i * BL.rise, zf = BL.front - i * BL.depth;
    const deck = rbox(BW, 0.04, BL.depth, 0.008, deckM); deck.position.set(bxC, dy - 0.02, zf - BL.depth / 2); bleach.add(deck);
    // the seat plank sits on the front of the next row up
    const seat = rbox(BW, 0.05, 0.3, 0.015, seatM); seat.position.set(bxC, dy + BL.rise - 0.005, zf - BL.depth + 0.15); bleach.add(seat);
    // a low kick plate above each deck: the gap above it is where the slats of light come through
    const kick = rbox(BW, 0.12, 0.02, 0.004, kickM); kick.position.set(bxC, dy + 0.06, zf - BL.depth + 0.01); bleach.add(kick);
    // the steel frame underneath: posts at every bay and an X brace between them
    for (let x = BL.x0 + 0.3; x < BL.x1; x += 1.6) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, dy, 0.05), steel); post.position.set(x, dy / 2, zf - 0.05); bleach.add(post);
      // (one bay is left open: SPOTS.under, where the kids gather with the Map)
      if (i > 0 && x + 1.6 < BL.x1 && Math.abs(x + 0.8 - SPOTS.under.x) > 0.5) {
        const len = Math.hypot(1.6, dy - 0.1);
        for (const s of [-1, 1]) {
          const br = new THREE.Mesh(new THREE.BoxGeometry(len, 0.03, 0.02), steel);
          br.position.set(x + 0.8, dy / 2, zf - 0.07); br.rotation.z = s * Math.atan2(dy - 0.1, 1.6); bleach.add(br);
        }
      }
    }
    // the stringer along the front of each row
    const beam = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.08, 0.06), steel); beam.position.set(bxC, dy - 0.08, zf - 0.04); bleach.add(beam);
  }
  // end panels
  for (const x of [BL.x0, BL.x1]) {
    const shape = new THREE.Shape();
    shape.moveTo(BL.front, 0);
    for (let i = 0; i < BL.rows; i++) { const zf = BL.front - i * BL.depth, dy = BL.base + i * BL.rise; shape.lineTo(zf, dy); shape.lineTo(zf - BL.depth, dy); }
    shape.lineTo(BL.front - BL.rows * BL.depth, 0); shape.lineTo(BL.front, 0);
    const geo = new THREE.ShapeGeometry(shape);
    const m = new THREE.Mesh(geo, std('#3f4650', 0.6, { side: THREE.DoubleSide }));
    m.rotation.y = -Math.PI / 2; m.position.x = x; bleach.add(m);
  }
  // dust and forgotten things under the bleachers
  const dust = new THREE.Mesh(new THREE.PlaneGeometry(BW, BL.rows * BL.depth), new THREE.MeshStandardMaterial({ color: '#8a7a66', roughness: 1, transparent: true, opacity: 0.5 }));
  dust.rotation.x = -Math.PI / 2; dust.position.set(bxC, 0.003, BL.front - BL.rows * BL.depth / 2); bleach.add(dust);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), std('#d35400', 0.7)); ball.position.set(-1.8, 0.12, BL.front - 1.8); bleach.add(ball);
  const shoe = rbox(0.26, 0.09, 0.1, 0.04, std('#e8e8e8', 0.6)); shoe.position.set(2.1, 0.045, BL.front - 1.3); shoe.rotation.y = 0.7; bleach.add(shoe);
  const mats = rbox(1.2, 0.25, 0.9, 0.05, std('#3a6fb0', 0.7)); mats.position.set(-3.6, 0.125, BL.front - 2.6); bleach.add(mats);
  root.add(shadowAll(bleach));
  // slats of light: the gap above each kick plate throws a thin blade of gym light down into the dark (under-bleacher shots)
  const shaftTex = canvasTex(64, 256, (c, w, hh) => { const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,248,230,0.9)'); gr.addColorStop(1, 'rgba(255,248,230,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, hh); });
  const shafts = new THREE.Group();
  for (let i = 0; i < BL.rows; i++) {
    const dy = BL.base + i * BL.rise, zf = BL.front - i * BL.depth - BL.depth;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(BW, dy + 0.3), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    sh.position.set(bxC, (dy + 0.3) / 2, zf + 0.25); sh.rotation.x = -0.55; shafts.add(sh);
  }
  root.add(shafts);

  // ---------------------------------------------------------------- the science fair
  const fair = new THREE.Group();
  const rowDefs = [
    { x: -6.9, kind: 'bridges', prop: null, cloth: '#ffffff', skirt: '#2D5DA1' },
    { x: -5.05, kind: 'potato', prop: potatoClock, cloth: '#ffffff', skirt: '#E8B43A' },
    { x: -3.2, kind: 'towels', prop: towelRolls, cloth: '#ffffff', skirt: '#2D5DA1' },
    { x: SPOTS.eternityTable.x, kind: 'sunrise', prop: null, cloth: '#ffffff', skirt: '#E8B43A', id: 'eternity' },
    { x: SPOTS.blessingTable.x, kind: 'clouds', prop: null, cloth: '#ffffff', skirt: '#2D5DA1', id: 'blessing' },
    { x: 3.4, kind: 'volcano', prop: volcano, cloth: '#ffffff', skirt: '#E8B43A' },
    { x: 5.25, kind: 'plants', prop: plantsRow, cloth: '#ffffff', skirt: '#2D5DA1' },
  ];
  const posters = {};
  for (const r of rowDefs) {
    const t = foldingTable(1.72, 0.76, TABLE_H, r.cloth, r.skirt); t.position.set(r.x, 0, ROW_Z); fair.add(t);
    // Eternity's board stands left of his lamp; Blessing's stands mid-table so he can reach it to press on the clouds
    const p = trifold(r.kind); p.position.set(r.x + (r.id === 'eternity' ? -0.35 : 0), TABLE_H, ROW_Z + (r.id === 'blessing' ? 0.05 : -0.28)); fair.add(shadowAll(p));
    if (r.prop) { const pr = r.prop(); pr.position.set(r.x, TABLE_H, ROW_Z + 0.12); fair.add(shadowAll(pr)); }
    if (r.id) posters[r.id] = p;
  }
  // Grace's little table in the gap, with her coloured cards
  const kidT = foldingTable(0.82, 0.55, KID_TABLE_H, '#FFF3C4', null); kidT.position.copy(SPOTS.graceTable); fair.add(kidT);
  const gp = trifold('colors', { W: 0.6, H: 0.6, wing: 0.3, angle: 0.5 }); gp.position.set(SPOTS.graceTable.x, KID_TABLE_H, SPOTS.graceTable.z - 0.18); fair.add(shadowAll(gp));
  posters.grace = gp;
  // blue, yellow, red, green: a scene that hands one to Grace hides the set's copy (set.cards[i].visible = false)
  const cards = ['#2a6fd6', '#f2c230', '#c0392b', '#27ae60'].map((col, i) => {
    const card = rbox(0.12, 0.004, 0.16, 0.002, std(col, 0.7)); card.position.set(SPOTS.graceTable.x - 0.2 + i * 0.13, KID_TABLE_H + 0.003, SPOTS.graceTable.z + 0.1); card.rotation.y = (i - 1.5) * 0.1; fair.add(card);
    return card;
  });
  const clouds = cottonClouds(posters.blessing);
  // Eternity's box of parts under his table
  const box = rbox(0.45, 0.3, 0.35, 0.01, std('#b98a56', 0.9)); box.position.set(SPOTS.eternityTable.x + 0.4, 0.15, ROW_Z + 0.05); fair.add(box);
  // the far row (backs of posters) behind the camera, and the section sign
  for (let i = 0; i < 7; i++) {
    const x = -5.6 + i * 1.85;
    const t = foldingTable(1.72, 0.76, TABLE_H, '#ffffff', null); t.position.set(x, 0, 2.6); t.rotation.y = Math.PI; fair.add(t);
    const p = trifold(['magnets', 'bridges', 'plants', 'potato', 'volcano', 'towels', 'magnets'][i]); p.position.set(x, TABLE_H, 2.88); p.rotation.y = Math.PI; fair.add(shadowAll(p));
  }
  const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 8), steel); signPole.position.set(-8.2, 1.15, ROW_Z + 0.2); fair.add(signPole);
  const signBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 20), steel); signBase.position.set(-8.2, 0.02, ROW_Z + 0.2); fair.add(signBase);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.8,
    map: canvasTex(360, 200, (c, w, hh) => { c.fillStyle = '#2D5DA1'; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = 'bold 54px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SECTION C', w / 2, hh / 2); }) }));
  sign.position.set(-8.2, 2.3, ROW_Z + 0.22); fair.add(sign);
  root.add(fair);

  // props that scenes move
  const lamp = sunriseLamp(); lamp.position.copy(SPOTS.lamp); root.add(lamp);
  const pan = roastingPan(); pan.position.set(SPOTS.eternityTable.x + 0.4, 0.31, ROW_Z + 0.05); root.add(pan);
  const drips = dripSystem(h); root.add(drips.group);

  // ---------------------------------------------------------------- light: a bright, cool school morning on a grey day
  const hemi = new THREE.HemisphereLight('#f3f6ff', '#d9c4a4', 0.95); root.add(hemi);
  const key = new THREE.DirectionalLight('#fff4e4', 2.1);
  key.position.set(2.5, 7.5, 4.5); key.target.position.set(0, 0.5, ROW_Z);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, near: 1, far: 24 });
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 6;
  root.add(key, key.target);
  const windowLight = new THREE.DirectionalLight('#c7d3e4', 0.8); windowLight.position.set(-1, 6, -14); windowLight.target.position.set(0, 1, 0); root.add(windowLight, windowLight.target);
  const fill = new THREE.DirectionalLight('#ffe6c8', 0.45); fill.position.set(-6, 3, 6); root.add(fill);
  // under the bleachers it is dim: a cool fill that only the crawl space would notice, plus the Map's glow (a scene adds it)
  const underLight = new THREE.PointLight('#8fa6c8', 0, 4, 2); underLight.position.set(SPOTS.under.x, 0.6, SPOTS.under.z); root.add(underLight);

  bakeStatic(root, new Set([lamp, pan, drips.group, rainOut, glass, stain, posters.blessing, clouds.cirrus, exitGlow, underLight, shafts]));
  // Act Three: the drizzle breaks up into big, slow, shining white clouds with blue between (through the high windows)
  const clearSky = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false,
    map: canvasTex(2048, 640, (c, w, hh) => {
      const r = rng(23);
      const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#3f86d8'); gr.addColorStop(0.55, '#7fb4ea'); gr.addColorStop(1, '#bcd8f2');
      c.fillStyle = gr; c.fillRect(0, 0, w, hh);
      // cumulus: soft-shaded heaps of white, grey-blue underneath
      for (let k = 0; k < 9; k++) {
        const cx = 120 + k * 230 + (r() - 0.5) * 90, cy = 260 + (r() - 0.5) * 160, sc = 0.7 + r() * 0.6;
        for (let j = 0; j < 16; j++) {
          const x = cx + (r() - 0.5) * 230 * sc, y = cy - Math.abs(r() - 0.5) * 120 * sc, rad = (40 + r() * 55) * sc;
          const g2 = c.createRadialGradient(x, y - rad * 0.3, rad * 0.1, x, y, rad);
          g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.7, 'rgba(242,246,252,0.95)'); g2.addColorStop(1, 'rgba(200,214,232,0)');
          c.fillStyle = g2; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
        }
        c.fillStyle = 'rgba(170,190,215,0.35)'; c.beginPath(); c.ellipse(cx, cy + 30 * sc, 170 * sc, 26 * sc, 0, 0, 7); c.fill();
      }
    }) }));
  clearSky.material.map.wrapS = THREE.RepeatWrapping;
  clearSky.position.set(0, 6, z0 - 13.9); root.add(clearSky);
  const clearTop = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.MeshBasicMaterial({ color: '#3f86d8', transparent: true, opacity: 0, depthWrite: false, fog: false }));
  clearTop.position.set(0, 26.95, z0 - 13.9); root.add(clearTop);
  const people = crowd ? await loadCrowd(root) : [];

  const set = {
    root, lamp, pan, drips, posters, cards, clouds, stain, bleachers: bleach, crowd: people.map(p => p.c),
    obstacles: [
      // tables (the Section C row, the far row) and the bleachers
      [-7.8, 0, ROW_Z - 0.45, 6.2, TABLE_H + 0.95, ROW_Z + 0.4], [-6.6, 0, 2.2, 6.6, TABLE_H + 0.95, 3.0],
      [BL.x0, 0, z0, BL.x1, BL.base + BL.rows * BL.rise + 0.5, BL.front],
    ],
    lights: { hemi, key, windowLight, fill, underLight },
    state: { stain: 1, under: 0, t: 0 },
    update(t) {
      const s = set.state; s.t = t;
      rainOut.userData.update(t);
      glass.material.map.offset.y = -t * 0.03;
      stain.material.opacity = s.stain; const sc = 0.55 + 0.45 * s.stain; stain.scale.set(sc, sc, 1);
      drips.update(t);
      for (const p of people) {
        if (!p.c.root.visible) continue;
        perform(p.c, p.tr.evaluate(t, p.c, { headOf: () => null }), t);
        p.c.applyFace();
      }
    },
    drip(t0, spec) { drips.add(t0, spec); },
    // the sky clearing (0..1): call from the scene's after(), after under(), so it applies to the frame being rendered
    clear(cl, t) {
      clearSky.material.opacity = cl; clearTop.material.opacity = cl; clearSky.material.map.offset.x = t * 0.003;
      rainOut.material.opacity = 0.22 * (1 - cl); glass.material.opacity = 0.6 * (1 - 0.7 * cl);
      const u = set.state.under || 0; windowLight.intensity = lerp(0.8, 0.15, u) + 0.9 * cl; windowLight.color.set('#c7d3e4').lerp(new THREE.Color('#fff0d6'), cl);
      key.intensity = lerp(2.1, 0.35, u) + 0.3 * cl;
    },
    // Under the bleachers (0..1): the room's light falls away, and only the slats (and the Map) light the dust.
    // Call it from the scene's after() so it applies to the frame being rendered.
    under(u) {
      set.state.under = u;
      hemi.intensity = lerp(0.95, 0.1, u); key.intensity = lerp(2.1, 0.35, u); fill.intensity = lerp(0.45, 0.0, u); windowLight.intensity = lerp(0.8, 0.15, u);
      underLight.intensity = u * 1.2;
      for (const sh of shafts.children) sh.material.opacity = u * 0.16;
    },
  };
  return set;
}
