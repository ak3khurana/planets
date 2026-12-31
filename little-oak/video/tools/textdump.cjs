// Proofreading aid: every piece of text an episode puts on screen, with the first time it appears.
// Steps through the episode, builds each frame's SVG, and collects the text of every <text> element (tspans joined),
// so spelling, grammar, Scripture wording and facts can be checked in one list instead of frame by frame.
//
// usage: node tools/textdump.cjs ep002 [--step 0.5] [--style 2]   -> build/<ep>/qa/onscreen_text.tsv (+ summary)
// needs the static server on :8765.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const ep = args.find(a => /^ep\d+$/.test(a)) || 'ep002';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const STEP = +opt('step', .5), STYLE = opt('style', process.env.STYLE || '');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js${STYLE ? '&style=' + STYLE : ''}`, { waitUntil: 'load' });
  const rows = await pg.evaluate(step => {
    for (const n of Object.keys(PLATE_DEFS)) PLATE[n] = { url: 'blob:' + n, box: PLATE_DEFS[n].box };
    const seen = new Map(), dp = new DOMParser();
    const segAtT = t => { const s = (TL.segs || []).filter(s => s.start <= t).pop(); return s ? s.title || s.id || '' : ''; };
    for (let t = 0; t < TL.total; t += step) {
      _uid = 0;
      let o; try { o = EPISODE.frame(t); } catch (e) { continue; }
      const svg = typeof o === 'string' ? o : o.svg;
      const doc = dp.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, 'image/svg+xml');
      for (const el of doc.querySelectorAll('text')) {
        const s = el.textContent.replace(/\s+/g, ' ').trim();
        if (!s || /^[\d\s.:,+\-×x=%]*$/.test(s) && s.length < 4) continue;
        if (!seen.has(s)) seen.set(s, { t, seg: segAtT(t), n: 0 });
        seen.get(s).n++;
      }
    }
    return [...seen.entries()].map(([s, v]) => [v.t.toFixed(1), v.seg, v.n, s]);
  }, STEP);
  await b.close();
  const dir = path.join(__dirname, '..', 'build', ep, 'qa'); fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'onscreen_text.tsv');
  fs.writeFileSync(out, 'first_t\tsegment\tframes\ttext\n' + rows.map(r => r.join('\t')).join('\n') + '\n');
  console.log(`${ep}: ${rows.length} distinct on-screen strings -> ${path.relative(process.cwd(), out)}${errs.length ? '\npage errors: ' + [...new Set(errs)].join(' | ') : ''}`);
})().catch(e => { console.error(e); process.exit(1); });
