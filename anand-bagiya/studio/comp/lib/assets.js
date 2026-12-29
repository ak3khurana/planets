// Asset loading: character sprites (+ graded variants), set plates (+ blurred variants), projection.
const fs = require('fs');
const path = require('path');
const { ROOT, createCanvas, loadImage } = require('./core');
const { Image } = require('@napi-rs/canvas');

// Drawing a Canvas onto a canvas makes a native snapshot of the source every time, and those are never freed
// (a 3200-px plate leaks ~30 MB per frame).  Everything cached is therefore "frozen" into an Image once.
// Image decoding is deferred: an Image reports complete=true but draws nothing until its onload has fired.
// freeze() therefore records a promise; callers await settle() and redraw any frame drawn before it resolved.
const pending = [];
function freeze(c) {
  const im = new Image();
  pending.push(new Promise((res) => { im.onload = res; im.onerror = res; }));
  im.src = c.toBuffer('image/png');
  return im;
}
async function settle() { if (!pending.length) return false; await Promise.all(pending.splice(0)); return true; }

const SPR = path.join(ROOT, 'assets', 'sprites');
const PLT = process.env.PLATES || path.join(ROOT, 'assets', 'plates');
const cache = { sprites: {}, plates: {}, graded: {}, gradedC: {}, blurred: {}, silh: {} };

// character grade per lighting preset: multiply colour + additive glow
const GRADES = {
  day: null,
  dawn: ['#ffe4d0', 'rgba(255,150,90,0.05)'],
  dusk: ['#ffcfae', 'rgba(255,120,60,0.07)'],
  night: ['#a2a8cc', 'rgba(60,50,120,0.04)'],
  interior: ['#ffd8b0', 'rgba(255,140,60,0.06)'],
  fire: ['#ffd0a0', 'rgba(255,120,40,0.08)'],
};

async function loadSprite(name) {
  if (cache.sprites[name]) return cache.sprites[name];
  const meta = JSON.parse(fs.readFileSync(path.join(SPR, `${name}.json`), 'utf8'));
  const views = {};
  for (const v of Object.keys(meta.views)) {
    const img = await loadImage(path.join(SPR, `${name}_${v}.png`));
    const op = path.join(SPR, `${name}_${v}_over.png`);
    const over = meta.views[v].overlay && fs.existsSync(op) ? await loadImage(op) : null;
    views[v] = { img, over, ...meta.views[v] };
  }
  const s = { name, meta, views };
  cache.sprites[name] = s;
  return s;
}

function graded(img, preset, key) {
  const g = GRADES[preset];
  if (!img) return img;
  const k = key + '|' + preset;
  if (cache.graded[k]) return cache.graded[k];
  const c = createCanvas(img.width, img.height), x = c.getContext('2d');
  x.filter = 'saturate(1.22) contrast(1.08) brightness(0.97)';
  x.drawImage(img, 0, 0);
  x.filter = 'none';
  if (g) {
    x.globalCompositeOperation = 'multiply'; x.fillStyle = g[0]; x.fillRect(0, 0, img.width, img.height);
    x.globalCompositeOperation = 'lighter'; x.fillStyle = g[1]; x.fillRect(0, 0, img.width, img.height);
  }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0);
  cache.gradedC[k] = c;
  cache.graded[k] = freeze(c);
  return cache.graded[k];
}

function gradedCanvas(img, preset, key) { // the canvas behind graded(): for pixel sampling
  graded(img, preset, key);
  return cache.gradedC[key + '|' + preset];
}

function silhouette(img, key, color = '#1a0f08') {
  const k = key + '|' + color;
  if (cache.silh[k]) return cache.silh[k];
  const c = createCanvas(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, img.width, img.height);
  cache.silh[k] = freeze(c);
  return cache.silh[k];
}

const PLATE_EXT = 1.25;
async function loadPlate(name) {
  if (cache.plates[name]) return cache.plates[name];
  const meta = JSON.parse(fs.readFileSync(path.join(PLT, `${name}.json`), 'utf8'));
  const img = await loadImage(path.join(PLT, `${name}.png`));
  const fp = path.join(PLT, `${name}_fg.png`);
  const fg = fs.existsSync(fp) ? await loadImage(fp) : null;
  // extend the ground below the frame (mirrored strip) so close-ups on actors near the camera can centre on them
  const ext = (src, mirror) => {
    if (!src) return null;
    const eh = Math.round(src.height * (PLATE_EXT - 1));
    const c = createCanvas(src.width, src.height + eh), x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    if (mirror) { x.save(); x.translate(0, src.height * 2); x.scale(1, -1); x.drawImage(src, 0, src.height - eh, src.width, eh, 0, src.height - eh, src.width, eh); x.restore(); }
    return freeze(c);
  };
  const p = { name, meta, img: ext(img, true), fg: ext(fg, false), cam: makeCamera(meta.camera) };
  cache.plates[name] = p;
  return p;
}

function blurred(img, key, px) {
  const k = key + '|' + px;
  if (cache.blurred[k]) return cache.blurred[k];
  const s = 0.5; // blur at half resolution (cheaper, softer)
  const c = createCanvas(Math.round(img.width * s), Math.round(img.height * s)), x = c.getContext('2d');
  x.filter = `blur(${px * s}px)`;
  x.drawImage(img, 0, 0, c.width, c.height);
  cache.blurred[k] = freeze(c);
  return cache.blurred[k];
}

// Blender camera -> projection of world points into plate pixels
function makeCamera(c) {
  const M = c.matrix_world; // rows
  // inverse of rigid transform: R^T, -R^T t
  const Rm = [[M[0][0], M[0][1], M[0][2]], [M[1][0], M[1][1], M[1][2]], [M[2][0], M[2][1], M[2][2]]];
  const t = [M[0][3], M[1][3], M[2][3]];
  const f = (c.lens / c.sensor_width) * c.width;
  function project(p) {
    const d = [p[0] - t[0], p[1] - t[1], p[2] - t[2]];
    const x = Rm[0][0] * d[0] + Rm[1][0] * d[1] + Rm[2][0] * d[2];
    const y = Rm[0][1] * d[0] + Rm[1][1] * d[1] + Rm[2][1] * d[2];
    const z = Rm[0][2] * d[0] + Rm[1][2] * d[1] + Rm[2][2] * d[2];
    const depth = -z;
    return { x: c.width / 2 + (x / depth) * f, y: c.height / 2 - (y / depth) * f, scale: f / depth, depth };
  }
  return { project, width: c.width, height: c.height };
}

module.exports = { PLATE_EXT, freeze, settle, gradedCanvas, loadSprite, loadPlate, graded, blurred, silhouette, GRADES };
