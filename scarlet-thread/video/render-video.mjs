// Renders an episode to MP4, frame-accurately, from player.html.
//   node render-video.mjs build/001 out/001-in-the-beginning.mp4 [--fps 24] [--workers 3] [--from 0 --to 30]
// Needs: build/<ep>/{timeline.json,mix.wav}, ../art/build/<ep>/<scene>/*.png (node ../art/render.mjs layers ...)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const [build, out] = args;
const FPS = +opt('fps', 24), WORKERS = +opt('workers', 3);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ep = path.basename(build);

// tiny static server (fetch() is not allowed from file://)
const types = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;
const url = `http://127.0.0.1:${port}/video/player.html?build=${build}&layers=../art/build/${ep}`;

const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'video', build, 'timeline.json')));
const t0 = +opt('from', 0), t1 = Math.min(+opt('to', TL.duration), TL.duration);
const frames = Math.round((t1 - t0) * FPS);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const tmp = path.resolve(path.dirname(path.resolve(out)), `.parts-${ep}`);
fs.mkdirSync(tmp, { recursive: true });

async function worker(w, a, b) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('page error', e.message));
  await page.goto(url);
  await page.evaluate(() => window.ready);
  const part = path.join(tmp, `part${w}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-tune', 'animation', '-pix_fmt', 'yuv420p', part], { stdio: ['pipe', 'inherit', 'inherit'] });
  const started = Date.now();
  for (let f = a; f < b; f++) {
    await page.evaluate(t => window.renderFrame(t), t0 + f / FPS);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(jpg)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 240 === 0) console.log(`worker ${w}: frame ${f - a}/${b - a}  ${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  return part;
}

const snap = opt('snap', null);   // --snap 12,40.5,80 -> PNG stills for review instead of a video
if (snap) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('page error', e.message));
  await page.goto(url);
  await page.evaluate(() => window.ready);
  for (const t of snap.split(',').map(Number)) {
    await page.evaluate(t => window.renderFrame(t), t);
    await page.screenshot({ path: `${out}-${String(t).padStart(6, '0')}.png` });
    console.log('snap', t);
  }
  await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(0);
}
const per = Math.ceil(frames / WORKERS);
const parts = await Promise.all([...Array(WORKERS)].map((_, w) => worker(w, w * per, Math.min(frames, (w + 1) * per))));
server.close();
fs.writeFileSync(path.join(tmp, 'list.txt'), parts.map(p => `file '${p}'`).join('\n'));
const mux = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'),
  '-ss', String(t0), '-t', String(t1 - t0), '-i', path.join(ROOT, 'video', build, 'mix.wav'),
  '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', path.resolve(out)], { stdio: 'inherit' });
await new Promise(r => mux.on('close', r));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', out);
