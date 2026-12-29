// Render an episode: node main.js <build_dir> [--preview t1,t2,...] [--out file.mp4] [--from s --to s]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { W, H, createCanvas } = require('./core');
const { drawFrame } = require('./scenes');

const args = process.argv.slice(2);
const dir = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
const ep = tl.ep;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const F = { tl, ep, t: 0 };

function render(t) { F.t = t; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); drawFrame(ctx, F); }

async function main() {
  const preview = opt('--preview');
  if (preview) {
    const od = opt('--pdir', path.join(dir, 'preview'));
    fs.mkdirSync(od, { recursive: true });
    for (const ts of preview.split(',')) {
      const t = parseFloat(ts);
      const t0 = Date.now(); render(t);
      fs.writeFileSync(path.join(od, `f_${t.toFixed(2)}.png`), canvas.toBuffer('image/png'));
      console.log('frame', t, (Date.now() - t0) + 'ms');
    }
    return;
  }
  const out = opt('--out', path.join(dir, 'video.mp4'));
  const fps = tl.fps, from = parseFloat(opt('--from', '0')), to = parseFloat(opt('--to', String(tl.duration)));
  const n = Math.round((to - from) * fps);
  const ffargs = ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-',
    '-ss', String(from), '-t', String(to - from), '-i', path.join(dir, 'audio.wav'),
    '-c:v', 'libx264', '-preset', opt('--preset', 'medium'), '-crf', opt('--crf', '20'), '-pix_fmt', 'yuv420p', '-tune', 'animation',
    '-threads', opt('--threads', '2'), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out];
  const ff = spawn('ffmpeg', ffargs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    render(from + i / fps);
    const buf = canvas.data();
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`[${ep.key}] frame ${i}/${n}  ${((Date.now() - t0) / (i + 1)).toFixed(1)} ms/f`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`[${ep.key}] done ${out} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
main().catch(e => { console.error(e); process.exit(1); });
