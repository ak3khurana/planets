// Style-1 invariance check: style 2 must not change a single pixel of style 1.
// Loads each episode twice in style 1, once as it is and once with engine/style.js and every engine/v2/*.js replaced
// by an empty file, and compares hashes of the defs, every plate's SVG and frame SVGs sampled through the episode.
//
// usage: node tools/style1check.cjs [ep001 ep002 ...] [--step 1.7]
// needs the static server on :8765 (python3 -m http.server 8765 --bind 127.0.0.1 from little-oak/video/)
// exit status 1 if anything differs or the page throws.
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const eps = args.filter(a => /^ep\d+$/.test(a));
const STEP = +(args[args.indexOf('--step') + 1] || 0) || 1.7;
if (!eps.length) eps.push('ep001', 'ep002');

async function hashes(browser, ep, stub) {
  const pg = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  if (stub) await pg.route(/\/engine\/(style\.js|v2\/[\w-]+\.js)(\?.*)?$/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: "'use strict';\n" }));
  await pg.goto(`http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js&style=1`, { waitUntil: 'load' });
  const r = await pg.evaluate(step => {
    const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };
    const res = { plates: {}, frames: {} };
    _uid = 0;
    res.defs = h(CH.defs() + (CH.defs2 ? CH.defs2() : '') + FX.defs() + (typeof PROP !== 'undefined' && PROP.defs ? PROP.defs() : '') + EXTRA_DEFS.map(f => f()).join(''));
    for (const n of Object.keys(PLATE_DEFS)) { _uid = 0; res.plates[n] = h(PLATE_DEFS[n].draw()); }
    for (const n of Object.keys(PLATE_DEFS)) PLATE[n] = { url: 'blob:' + n, box: PLATE_DEFS[n].box };
    for (let t = 0; t < TL.total; t += step) {
      _uid = 0;
      try { const o = EPISODE.frame(t); res.frames[t.toFixed(1)] = h(typeof o === 'string' ? o : o.svg); }
      catch (e) { res.frames[t.toFixed(1)] = 'ERR ' + e.message; }
    }
    return res;
  }, STEP);
  await pg.close();
  return { ...r, errs };
}

(async () => {
  const b = await chromium.launch();
  let bad = 0;
  for (const ep of eps) {
    const a = await hashes(b, ep, false), s = await hashes(b, ep, true);
    const diff = [];
    if (a.defs !== s.defs) diff.push('defs');
    for (const k of new Set([...Object.keys(a.plates), ...Object.keys(s.plates)])) if (a.plates[k] !== s.plates[k]) diff.push('plate ' + k);
    for (const k of Object.keys(s.frames)) if (a.frames[k] !== s.frames[k]) diff.push('t=' + k);
    const errs = [...new Set(a.errs.concat(s.errs))];
    console.log(`${ep}: ${Object.keys(s.plates).length} plates, ${Object.keys(s.frames).length} frames -> ${diff.length ? diff.length + ' DIFFER: ' + diff.slice(0, 20).join(', ') + (diff.length > 20 ? ' ...' : '') : 'style 1 identical'}${errs.length ? '\n  page errors: ' + errs.join(' | ') : ''}`);
    bad += diff.length + errs.length;
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
