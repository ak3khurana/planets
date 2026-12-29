// Parallel frame capture: node render.mjs <outdir> [fps] [workers]
// Each worker owns a headless Chromium and renders a contiguous range of frames.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const [, , outdir, fpsArg = '60', wArg = '4'] = process.argv;
const FPS = +fpsArg, WORKERS = +wArg;
fs.mkdirSync(outdir, { recursive: true });

async function worker(id, frames) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log(`[w${id}] PAGEERROR`, e.message));
  await p.goto('file://' + path.join(here, 'anim', 'index.html'));
  await p.evaluate(() => window.ready);
  let n = 0; const t0 = Date.now();
  for (const f of frames) {
    const file = path.join(outdir, `f_${String(f).padStart(5, '0')}.jpg`);
    if (fs.existsSync(file)) continue;
    await p.evaluate((t) => window.renderFrame(t), f / FPS);
    await p.screenshot({ path: file + '.tmp', type: 'jpeg', quality: 94 });
    fs.renameSync(file + '.tmp', file);
    if (++n % 300 === 0) console.log(`[w${id}] ${n}/${frames.length}  ${(n * 1000 / (Date.now() - t0)).toFixed(1)} fps`);
  }
  await b.close();
}

const total = await (async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(here, 'anim', 'index.html'));
  const d = await p.evaluate(() => window.VIDEO_DUR); await b.close(); return Math.round(d * FPS);
})();
console.log('frames', total, 'fps', FPS, 'workers', WORKERS);
const all = [...Array(total).keys()];
// interleave in blocks so all workers finish together
const parts = [...Array(WORKERS)].map(() => []);
all.forEach((f) => parts[Math.floor(f / 30) % WORKERS].push(f));
const s = Date.now();
await Promise.all(parts.map((fr, i) => worker(i, fr)));
console.log('done in', ((Date.now() - s) / 1000).toFixed(0), 's');
