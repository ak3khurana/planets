// usage: node snap.mjs out.png test:cast:1.0   |  node snap.mjs outdir 12.3 14.0 ...
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const [out, ...specs] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto('file://' + path.resolve('web/index.html'));
await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
for (const sp of specs) {
  const t0 = Date.now();
  let file;
  if (sp.startsWith('test:')) { const [, name, t] = sp.split(':'); await p.evaluate(([n, t]) => renderTest(n, +t), [name, t]); file = out.endsWith('.png') ? out : `${out}/${name}_${t}.png`; }
  else { const f = Math.round(parseFloat(sp) * 30); await p.evaluate(f => renderFrame(f), f); file = `${out}/t${(+sp).toFixed(2)}.png`; }
  const data = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  console.log(file, Date.now() - t0, 'ms');
}
await b.close();
