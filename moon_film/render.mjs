// Renders a frame range of the film and pipes JPEG frames into ffmpeg (x264).
// usage: node render.mjs <startFrame> <endFrameExclusive> <out.mp4>
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import { spawn } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [f0, f1, out] = [+process.argv[2], +process.argv[3], process.argv[4]];

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-tune', 'film', '-pix_fmt', 'yuv420p', '-g', '60', '-threads', '1', '-r', '30', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });
const ffDone = new Promise(r => ff.on('close', r));
const write = buf => new Promise(r => { if (ff.stdin.write(buf)) r(); else ff.stdin.once('drain', r); });

const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.log('[err]', e.message));
await p.goto('file://' + path.join(here, 'web/index.html'));
await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
const T0 = Date.now();
for (let f = f0; f < f1; f++) {
  const data = await p.evaluate(f => { renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.96); }, f);
  await write(Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'));
  if ((f - f0) % 60 === 0) console.log(`[${path.basename(out)}] frame ${f} (${((Date.now() - T0) / 1000).toFixed(0)}s)`);
}
ff.stdin.end(); await ffDone; await b.close();
console.log(`[${path.basename(out)}] done ${f1 - f0} frames in ${((Date.now() - T0) / 1000).toFixed(0)}s`);
