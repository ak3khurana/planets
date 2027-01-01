// Render an episode to video: N headless Chromium workers each draw a contiguous run of frames
// (renderFrame(t) is a pure function of time), stream JPEG frames into their own ffmpeg encoder,
// then the chunks are joined and muxed with the mix, soft subtitles and chapter marks.
//
// usage: node render.cjs ep001 [--workers 4] [--from 0] [--to <end>] [--out out/ep001.mp4] [--bench 48] [--no-watermark]
//        [--chunk 1440] (frames per retryable chunk) [--resume] (keep chunks a crashed run already finished)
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
const BASE = process.env.LO_BASE || 'http://127.0.0.1:8765';   // tools/produce.sh points this at a frozen snapshot
const URL_ = `${BASE}/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js${process.env.STYLE ? '&style=' + process.env.STYLE : ''}`;
const CH_DIR = path.resolve(ROOT, opt('chunks', path.join(BD, 'chunks'))); fs.mkdirSync(CH_DIR, { recursive: true }); fs.mkdirSync(path.dirname(OUT), { recursive: true });
// the Virtue Valley watermark (node watermark.cjs), bottom-right, burned in while each chunk is encoded
const WM = path.join(ROOT, 'build', 'brand', 'wm_episode.png'), WM_ON = !args.includes('--no-watermark');
if (WM_ON && !fs.existsSync(WM)) { console.error('missing ' + WM + ': run  node watermark.cjs  first (or pass --no-watermark)'); process.exit(1); }
const WM_ARGS = WM_ON ? ['-i', WM, '-filter_complex', '[0:v][1:v]overlay=W-w-36:H-h-30'] : [];

const f0 = Math.round(T0 * FPS), f1 = Math.round(T1 * FPS);
const total = f1 - f0;

// Frames are rendered in short chunks (--chunk, default 1440 = 60 s) from a shared queue. A chunk that finishes gets a
// .ok marker; a crashed browser (e.g. killed for memory) costs only its current chunk, which is retried with a fresh
// browser, and --resume skips every chunk already marked .ok.
const CHUNK = +opt('chunk', 1440), RESUME = args.includes('--resume');
const chunkFile = (a, b) => path.join(CH_DIR, `${ep}_f${String(a).padStart(6, '0')}-${String(b).padStart(6, '0')}.mp4`);
async function openPage(errs) {
  const br = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto(URL_, { waitUntil: 'load' });
  await pg.evaluate(() => boot());
  const cdp = await pg.context().newCDPSession(pg);
  return { br, pg, cdp };
}
async function renderRange(ctx, a, b, file, tick) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...WM_ARGS,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-tune', 'animation', '-pix_fmt', 'yuv420p', '-threads', '1',
    '-x264-params', 'keyint=48:min-keyint=24', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  let tR = 0, tS = 0;
  try {
    for (let f = a; f < b; f++) {
      const t = (f + .0001) / FPS;
      const s0 = Date.now();
      await ctx.pg.evaluate(t => renderFrame(t), t);
      const s1 = Date.now();
      const { data } = await ctx.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true, captureBeyondViewport: false });
      tR += s1 - s0; tS += Date.now() - s1;
      const buf = Buffer.from(data, 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      tick(1);
    }
    ff.stdin.end(); await ffDone;
  } catch (e) { try { ff.kill('SIGKILL'); } catch (_) {} try { fs.unlinkSync(file); } catch (_) {} throw e; }
  return { tR, tS };
}
async function worker(w, queue, tick) {
  const errs = []; let ctx = null, tR = 0, tS = 0, n = 0;
  while (queue.length) {
    const [a, b] = queue.shift(), file = chunkFile(a, b);
    if (fs.existsSync(file + '.ok') && fs.existsSync(file)) { tick(b - a); continue; }
    let got = 0;
    for (let attempt = 1; ; attempt++) {
      try {
        if (!ctx) ctx = await openPage(errs);
        got = 0;
        const r = await renderRange(ctx, a, b, file, k => { got += k; tick(k); });
        tR += r.tR; tS += r.tS; n += b - a; fs.writeFileSync(file + '.ok', '');
        break;
      } catch (e) {
        tick(-got);
        console.log(`worker ${w}: chunk ${a}-${b} failed (attempt ${attempt}): ${String(e.message).split('\n')[0]}`);
        try { if (ctx) await ctx.br.close(); } catch (_) {}
        ctx = null;
        if (attempt >= 5) throw e;
        await new Promise(r => setTimeout(r, 30000 * attempt));
      }
    }
  }
  if (ctx) await ctx.br.close();
  return { errs, tR, tS, n };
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
  // the chunks of this run, fed to the workers from one queue
  const ranges = []; for (let a = f0; a < f1; a += CHUNK) ranges.push([a, Math.min(f1, a + CHUNK)]);
  const planned = new Set(ranges.map(([a, b]) => path.basename(chunkFile(a, b))));
  let doneN = 0, last = 0;
  const tick = k => {
    doneN += k; const now = Date.now();
    if (now - last > 15000) { last = now; const el = (now - t0) / 1000;
      console.log(`${doneN}/${total} frames  ${(doneN / el).toFixed(2)} fps  eta ${((total - doneN) / Math.max(.01, doneN / el) / 60).toFixed(1)} min`); }
  };
  if (!args.includes('--mux-only'))   // chunks this run replaces (with --resume, finished chunks of the same plan stay)
    for (const f of fs.readdirSync(CH_DIR)) {
      const m = new RegExp('^' + ep + '_f(\\d+)-(\\d+)\\.mp4$').exec(f);
      if (!m || !(+m[1] < f1 && +m[2] > f0)) continue;
      if (RESUME && planned.has(f) && fs.existsSync(path.join(CH_DIR, f + '.ok'))) continue;
      fs.unlinkSync(path.join(CH_DIR, f)); try { fs.unlinkSync(path.join(CH_DIR, f + '.ok')); } catch (_) {}
    }
  const queue = ranges.slice(), jobs = [];
  for (let w = 0; w < WORKERS && !args.includes('--mux-only'); w++) jobs.push(worker(w, queue, tick));
  // --mux-only: reuse the chunks already rendered (e.g. after a new audio mix)
  const wres = args.includes('--mux-only') ? [] : await Promise.all(jobs);
  const res = args.includes('--mux-only')
    ? fs.readdirSync(CH_DIR).filter(f => new RegExp('^' + ep + '_f\\d+-\\d+\\.mp4$').test(f)).sort().map(f => ({ file: path.join(CH_DIR, f), errs: [], tR: 0, tS: 0, n: 1 }))
    : ranges.map(([a, b], i) => ({ file: chunkFile(a, b), errs: i ? [] : wres.flatMap(r => r.errs), tR: i ? 0 : wres.reduce((x, r) => x + r.tR, 0), tS: i ? 0 : wres.reduce((x, r) => x + r.tS, 0), n: i ? 0 : Math.max(1, wres.reduce((x, r) => x + r.n, 0)) }));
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
