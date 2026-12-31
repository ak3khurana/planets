// Render an episode to video: N headless Chromium workers each draw a contiguous run of frames
// (renderFrame(t) is a pure function of time), stream JPEG frames into their own ffmpeg encoder,
// then the chunks are joined and muxed with the mix, soft subtitles and chapter marks.
//
// usage: node render.cjs ep001 [--workers 4] [--from 0] [--to <end>] [--out out/ep001.mp4] [--bench 48] [--no-watermark]
// needs: a static server on :8765 rooted at video/ (python3 -m http.server 8765 --bind 127.0.0.1)
'use strict';
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const args = process.argv.slice(2);
const ep = args[0] && !args[0].startsWith('--') ? args[0] : 'ep001';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const ROOT = __dirname, BD = path.join(ROOT, 'build', ep);
const TL = JSON.parse(fs.readFileSync(path.join(BD, 'timeline.json')));
const FPS = TL.fps, WORKERS = +opt('workers', 4);
const T0 = +opt('from', 0), T1 = +opt('to', TL.total);
const OUT = path.resolve(ROOT, opt('out', `out/${ep}.mp4`));
const BENCH = +opt('bench', 0);
const CRF = opt('crf', '19');
const URL_ = `http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js${process.env.STYLE ? '&style=' + process.env.STYLE : ''}`;
const CH_DIR = path.resolve(ROOT, opt('chunks', path.join(BD, 'chunks'))); fs.mkdirSync(CH_DIR, { recursive: true }); fs.mkdirSync(path.dirname(OUT), { recursive: true });
// the Virtue Valley watermark (node watermark.cjs), bottom-right, burned in while each chunk is encoded
const WM = path.join(ROOT, 'build', 'brand', 'wm_episode.png'), WM_ON = !args.includes('--no-watermark');
if (WM_ON && !fs.existsSync(WM)) { console.error('missing ' + WM + ': run  node watermark.cjs  first (or pass --no-watermark)'); process.exit(1); }
const WM_ARGS = WM_ON ? ['-i', WM, '-filter_complex', '[0:v][1:v]overlay=W-w-36:H-h-30'] : [];

const f0 = Math.round(T0 * FPS), f1 = Math.round(T1 * FPS);
const total = f1 - f0;

async function worker(w, a, b, progress) {
  const br = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(URL_, { waitUntil: 'load' });
  await pg.evaluate(() => boot());
  const cdp = await pg.context().newCDPSession(pg);
  const file = path.join(CH_DIR, `${ep}_f${String(a).padStart(6, '0')}-${String(b).padStart(6, '0')}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...WM_ARGS,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-tune', 'animation', '-pix_fmt', 'yuv420p', '-threads', '1',
    '-x264-params', 'keyint=48:min-keyint=24', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  let tR = 0, tS = 0;
  for (let f = a; f < b; f++) {
    const t = (f + .0001) / FPS;
    const s0 = Date.now();
    await pg.evaluate(t => renderFrame(t), t);
    const s1 = Date.now();
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true, captureBeyondViewport: false });
    tR += s1 - s0; tS += Date.now() - s1;
    const buf = Buffer.from(data, 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    progress(w, f - a + 1);
  }
  ff.stdin.end(); await ffDone; await br.close();
  return { file, errs, tR, tS, n: b - a };
}

(async () => {
  const t0 = Date.now();
  if (BENCH) {
    // time a spread of frames on one worker, to size the job
    const step = Math.floor(total / BENCH);
    const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
    await pg.goto(URL_, { waitUntil: 'load' }); await pg.evaluate(() => boot());
    const cdp = await pg.context().newCDPSession(pg);
    let r = 0, s = 0;
    for (let i = 0; i < BENCH; i++) {
      const t = (f0 + i * step) / FPS; const a = Date.now();
      await pg.evaluate(t => renderFrame(t), t); const b = Date.now();
      await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true }); r += b - a; s += Date.now() - b;
    }
    console.log(`bench: render ${(r / BENCH).toFixed(0)} ms + capture ${(s / BENCH).toFixed(0)} ms per frame`);
    await br.close(); return;
  }
  // split into contiguous runs, one per worker
  const per = Math.ceil(total / WORKERS), done = new Array(WORKERS).fill(0);
  let last = 0;
  const progress = (w, n) => {
    done[w] = n; const now = Date.now();
    if (now - last > 15000) { last = now; const d = done.reduce((a, b) => a + b, 0), el = (now - t0) / 1000;
      console.log(`${d}/${total} frames  ${(d / el).toFixed(2)} fps  eta ${((total - d) / (d / el) / 60).toFixed(1)} min`); }
  };
  const jobs = [];
  if (!args.includes('--mux-only'))   // chunks this run replaces
    for (const f of fs.readdirSync(CH_DIR)) { const m = new RegExp('^' + ep + '_f(\\d+)-(\\d+)\\.mp4$').exec(f); if (m && +m[1] < f1 && +m[2] > f0) fs.unlinkSync(path.join(CH_DIR, f)); }
  for (let w = 0; w < WORKERS && !args.includes('--mux-only'); w++) { const a = f0 + w * per, b = Math.min(f1, a + per); if (a < b) jobs.push(worker(w, a, b, progress)); }
  // --mux-only: reuse the chunks already rendered (e.g. after a new audio mix)
  const res = args.includes('--mux-only')
    ? fs.readdirSync(CH_DIR).filter(f => new RegExp('^' + ep + '_f\\d+-\\d+\\.mp4$').test(f)).sort().map(f => ({ file: path.join(CH_DIR, f), errs: [], tR: 0, tS: 0, n: 1 }))
    : await Promise.all(jobs);
  const errs = [...new Set(res.flatMap(r => r.errs))];
  if (errs.length) console.log('page errors:\n' + errs.slice(0, 20).join('\n'));
  const n = res.reduce((a, r) => a + r.n, 0);
  console.log(`frames ${n} in ${((Date.now() - t0) / 60000).toFixed(1)} min; render ${(res.reduce((a, r) => a + r.tR, 0) / n).toFixed(0)} ms, capture ${(res.reduce((a, r) => a + r.tS, 0) / n).toFixed(0)} ms per frame`);
  // join, mux audio + subtitles + chapters
  const list = path.join(CH_DIR, 'list.txt');
  fs.writeFileSync(list, res.map(r => `file '${r.file}'`).join('\n') + '\n');
  const meta = path.join(CH_DIR, 'chapters.txt');
  const segs = TL.segs.filter(s => s.start >= T0 && s.start < T1);
  let m = ';FFMETADATA1\ntitle=Little Oak - Episode 1: Who Owns the Garden?\nartist=Little Oak\n';
  segs.forEach((s, i) => { const a = Math.round((s.start - T0) * 1000), b = Math.round(((segs[i + 1] ? segs[i + 1].start : T1) - T0) * 1000);
    m += `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${a}\nEND=${b}\ntitle=${s.title.replace(/[=;#\\\n]/g, ' ')}\n`; });
  fs.writeFileSync(meta, m);
  const ffargs = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-ss', String(T0), '-t', String(T1 - T0), '-i', path.join(BD, 'mix.wav'), '-i', meta];
  const srt = path.join(BD, 'captions.srt');
  const fullRun = T0 === 0 && Math.abs(T1 - TL.total) < .01;
  if (fullRun) ffargs.push('-i', srt);
  ffargs.push('-map', '0:v', '-map', '1:a');
  if (fullRun) ffargs.push('-map', '3:s', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English');
  ffargs.push('-map_metadata', '2', '-map_chapters', '2', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-metadata:s:a:0', 'language=eng', '-movflags', '+faststart', '-t', String(T1 - T0), OUT);
  execFileSync('ffmpeg', ffargs, { stdio: 'inherit' });
  console.log('wrote', OUT, (fs.statSync(OUT).size / 1048576).toFixed(1) + ' MiB', `total ${((Date.now() - t0) / 60000).toFixed(1)} min`);
})().catch(e => { console.error(e); process.exit(1); });
