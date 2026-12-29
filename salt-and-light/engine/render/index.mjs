// Frame driver: timeline.json -> frames -> ffmpeg (or PNG stills).
//   node render/index.mjs <build/ep> video <startFrame> <endFrame> <out.mp4>
//   node render/index.mjs <build/ep> stills <t1,t2,...> <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createCanvas } from '@napi-rs/canvas';
import { W, H, clamp, wrap } from './lib.mjs';
import { SCENES, NO_SUBS, SMALL_SUBS, LEFT_SUBS, BADGES, badge, subtitles } from './scenes.mjs';

const [, , buildDir, mode, a1, a2, a3] = process.argv;
const tl = JSON.parse(fs.readFileSync(path.join(buildDir, 'timeline.json'), 'utf8'));
const FPS = tl.fps || 30;
const lines = tl.lines;
const scenes = tl.scenes;

// ------------------------------------------------------------------ context
const firstAppearance = {};
const tagSlot = {};
for (const sc of scenes) {
  if (sc.type !== 'story') continue;
  let k = 0;
  for (const id of sc.params.chars.split(',').map((s) => s.trim())) {
    if (!(id in firstAppearance)) { firstAppearance[id] = sc.start; tagSlot[id] = k++; }
  }
}
const chunkCache = new Map();
const ctx = {
  meta: tl.meta,
  firstAppearance,
  lineAt(t) {
    let lo = 0, hi = lines.length - 1, best = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (lines[m].start <= t) { best = m; lo = m + 1; } else hi = m - 1; }
    if (best < 0) return null;
    const ln = lines[best];
    return t <= ln.end + 0.25 ? ln : null;
  },
  ampAt(ln, t) {
    if (!ln || t > ln.end) return 0;
    const i = Math.floor((t - ln.start) * FPS);
    const e = ln.env;
    const v = ((e[i] || 0) * 0.6 + (e[i - 1] || 0) * 0.25 + (e[i + 1] || 0) * 0.15);
    return Math.pow(clamp(v), 0.8);
  },
  lastEmotion(id, t, since) {
    const up = id.toUpperCase();
    for (let i = lines.length - 1; i >= 0; i--) {
      const ln = lines[i];
      if (ln.start > t) continue;
      if (ln.end < since || t - ln.end > 8) return null;
      if (ln.speaker === up) return ln.emotion;
    }
    return null;
  },
  tagProgress(id, t) {
    const st = firstAppearance[id] + 0.8 + (tagSlot[id] || 0) * 4.6;
    return (t - st) / 4.4;
  },
  chunks(ln, g, maxW, fs) {
    const key = ln.start + ':' + fs;
    if (!chunkCache.has(key)) {
      const ls = wrap(g, ln.text, maxW);
      const out = [];
      for (let i = 0; i < ls.length; i += 2) { const part = ls.slice(i, i + 2); out.push({ lines: part, len: part.join(' ').length }); }
      chunkCache.set(key, out);
    }
    return chunkCache.get(key);
  },
};

import { nameTag } from './characters.mjs';

function sceneIndexAt(t) {
  let lo = 0, hi = scenes.length - 1, best = 0;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (scenes[m].start <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}

function paint(g, sc, t) {
  const fn = SCENES[sc.type];
  if (!fn) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  g.save();
  fn(g, sc, t, ctx);
  g.restore();
  const b = BADGES[sc.type];
  if (b) badge(g, b[0], b[1], t, sc);
}

const canvas = createCanvas(W, H);
const g = canvas.getContext('2d');
const off = createCanvas(W, H);
const og = off.getContext('2d');
const XF = 0.28;

function renderFrame(t) {
  const i = sceneIndexAt(t);
  const sc = scenes[i];
  const since = t - sc.start;
  if (i > 0 && since < XF && sc.type !== 'title') {
    paint(g, scenes[i - 1], t);
    og.clearRect(0, 0, W, H);
    paint(og, sc, t);
    g.save(); g.globalAlpha = clamp(since / XF); g.drawImage(off, 0, 0); g.restore();
  } else {
    paint(g, sc, t);
  }
  if (!NO_SUBS.has(sc.type)) subtitles(g, ctx, t, SMALL_SUBS.has(sc.type), LEFT_SUBS.has(sc.type));
  // global fades
  const fin = clamp(t / 0.8), fout = clamp((tl.duration - t) / 1.5);
  const f = Math.min(fin, fout);
  if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - f})`; g.fillRect(0, 0, W, H); }
}

async function video(start, end, out) {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', process.env.X264_PRESET || 'medium', '-crf', process.env.CRF || '21', '-tune', 'animation',
    '-pix_fmt', 'yuv420p', '-threads', process.env.X264_THREADS || '2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = start; f < end; f++) {
    renderFrame(f / FPS);
    const data = g.getImageData(0, 0, W, H).data;
    const buf = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - start) % 600 === 0) {
      const el = (Date.now() - t0) / 1000;
      process.stderr.write(`[${path.basename(out)}] frame ${f - start}/${end - start}  ${((f - start) / Math.max(el, 0.001)).toFixed(1)} fps\n`);
    }
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg exit ' + c)))));
}

async function stills(times, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const ts of times) {
    const t = Number(ts);
    renderFrame(t);
    fs.writeFileSync(path.join(outDir, `t${t.toFixed(1).padStart(7, '0')}.png`), await canvas.encode('png'));
  }
}

if (mode === 'video') await video(Number(a1), Number(a2), a3);
else if (mode === 'stills') await stills(a1.split(','), a2);
else { console.error('usage: index.mjs <buildDir> video|stills ...'); process.exit(1); }
