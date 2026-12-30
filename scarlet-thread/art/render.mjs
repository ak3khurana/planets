// Renders scene SVGs.
//   node render.mjs still  <out-dir> a.svg b.svg ...   -> 1920x1080 PNG per scene (book / web)
//   node render.mjs layers <out-dir> a.svg b.svg ...   -> one transparent PNG per layer, with bleed,
//                                                        plus <scene>.json (depths, origins, thread paths)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
import path from 'node:path';

const [mode, outDir, ...files] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();

for (const file of files) {
  const name = path.basename(file, '.svg');
  const src = fs.readFileSync(file, 'utf8');
  const [bx, by, bw, bh] = (src.match(/data-bleed="([^"]+)"/)?.[1] ?? '0 0 1920 1080').split(' ').map(Number);
  const still = mode === 'still';
  const page = await browser.newPage({ viewport: still ? { width: 1920, height: 1080 } : { width: bw, height: bh } });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${src}</body></html>`);
  if (still) {
    await page.screenshot({ path: path.join(outDir, `${name}.png`), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    console.log('still', name);
  } else {
    const info = await page.evaluate(([bx, by, bw, bh]) => {
      const svg = document.querySelector('svg');
      svg.setAttribute('viewBox', `${bx} ${by} ${bw} ${bh}`);
      svg.setAttribute('width', bw); svg.setAttribute('height', bh);
      return [...svg.children].filter(g => g.tagName === 'g' && /^L/.test(g.id)).map(g => ({
        id: g.id,
        depth: +(g.dataset.depth ?? 0.5),
        origin: g.dataset.origin ? g.dataset.origin.split(' ').map(Number) : null,
        threads: [...g.querySelectorAll('path.thread')].map(p => p.outerHTML),
      }));
    }, [bx, by, bw, bh]);
    const dir = path.join(outDir, name);
    fs.mkdirSync(dir, { recursive: true });
    for (const L of info) {
      if (L.id === 'LG-grain') continue;
      await page.evaluate(id => {
        for (const g of document.querySelector('svg').children)
          if (g.tagName === 'g') g.style.display = g.id === id ? '' : 'none';
        // the thread itself is drawn live by the video player (it animates on)
        for (const p of document.querySelectorAll('path.thread')) p.style.display = 'none';
      }, L.id);
      await page.screenshot({ path: path.join(dir, `${L.id}.png`), omitBackground: true });
    }
    fs.writeFileSync(path.join(dir, 'scene.json'), JSON.stringify({ name, bleed: [bx, by, bw, bh], layers: info.filter(l => l.id !== 'LG-grain') }, null, 1));
    console.log('layers', name, info.length);
  }
  await page.close();
}
await browser.close();
