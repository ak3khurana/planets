// Text-fit audit: finds on-screen words that spill out of their boxes, and lists every on-screen string
// for proofreading. Needs the static server (python3 -m http.server 8765 --bind 127.0.0.1) like render.cjs.
//
//   node textaudit.cjs ep001 [--step 0.25] [--from s] [--to s]
//
// For each sampled frame (and once for every pre-rasterized set plate) it measures every <text> in the
// SVG, finds the shape it sits on (the smallest filled shape drawn before it that covers most of it),
// and reports any text that pokes out of that shape, or out of the 1920x1080 frame, by more than 3 px.
// Writes build/<ep>/textaudit.txt (problems, grouped by string) and build/<ep>/onscreen_text.txt.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const ep = args[0] || 'ep001';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? +args[i + 1] : d; };
const STEP = opt('step', 0.25);

// runs in the page: audit one SVG root; bounds = {x,y,w,h} in client px
function auditPage(rootSel, boundsSel) {
  const root = document.querySelector(rootSel);
  const B = document.querySelector(boundsSel).getBoundingClientRect();
  const out = [];
  const opacityOf = el => { let o = 1; for (let e = el; e && e !== root; e = e.parentElement) { const a = e.getAttribute('opacity'); if (a !== null) o *= +a; if (e.getAttribute('display') === 'none') return 0; } return o; };
  const inDefs = el => !!el.closest('defs,clipPath,mask,pattern,symbol');
  const all = [...root.querySelectorAll('*')];
  const order = new Map(all.map((e, i) => [e, i]));
  const shapes = all.filter(e => /^(rect|path|ellipse|circle|polygon)$/.test(e.tagName) && !inDefs(e)).map(e => {
    const fill = e.getAttribute('fill'), st = e.getAttribute('stroke');
    if ((fill === 'none' || fill === 'transparent') && !(st && st !== 'none')) return null;
    if (fill === 'none') return null; // strokes-only outlines are not boxes
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return null;
    if (/gHalo|gVig|gWarm/.test(fill || '')) return null; // glows and vignettes are not boxes
    return { e, r, i: order.get(e), a: r.width * r.height, op: opacityOf(e) };
  }).filter(Boolean);
  const seen = new Set();
  for (const t of root.querySelectorAll('text')) {
    if (inDefs(t)) continue;
    const op = opacityOf(t); if (op < .25) continue;
    const s = (t.textContent || '').trim(); if (!s) continue;
    const r = t.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const key = s + '|' + Math.round(r.left) + '|' + Math.round(r.top);
    if (seen.has(key)) continue; // the drop-shadow copy sits right under the real text
    seen.add(key);
    const ta = r.width * r.height, ti = order.get(t);
    let best = null;
    for (const sh of shapes) {
      if (sh.i >= ti || sh.op < .6) continue;
      if (sh.a < ta * 1.15 || sh.a > B.width * B.height * .55) continue;
      const ix = Math.max(0, Math.min(r.right, sh.r.right) - Math.max(r.left, sh.r.left));
      const iy = Math.max(0, Math.min(r.bottom, sh.r.bottom) - Math.max(r.top, sh.r.top));
      if (ix * iy < ta * .6) continue;
      if (!best || sh.a < best.a) best = sh;
    }
    const k = B.width / 1920; // client px per frame px
    const rec = { s, x: Math.round((r.left - B.left) / k), y: Math.round((r.top - B.top) / k), w: Math.round(r.width / k), h: Math.round(r.height / k) };
    if (best) {
      const c = best.r;
      const ov = Math.max(c.left - r.left, r.right - c.right, c.top - r.top, r.bottom - c.bottom) / k;
      rec.box = best.e.tagName; rec.over = Math.round(ov);
    }
    // only text that is partly on screen can be cut off by the frame edge
    const vis = Math.max(0, Math.min(r.right, B.right) - Math.max(r.left, B.left)) * Math.max(0, Math.min(r.bottom, B.bottom) - Math.max(r.top, B.top));
    const fo = vis > 0 && vis < ta * .999 ? Math.max(B.left - r.left, r.right - B.right, B.top - r.top, r.bottom - B.bottom) / k : 0;
    rec.frameOver = Math.round(fo);
    out.push(rec);
  }
  return out;
}

(async () => {
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, 'build', ep, 'timeline.json'), 'utf8'));
  const T0 = opt('from', 0), T1 = opt('to', tl.total);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js`, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(async () => { await preloadFonts(); await loadFontsInline(); document.getElementById('defs').innerHTML = CH.defs() + FX.defs(); });
  // plates: draw each plate's SVG live (not rasterized) into a scratch SVG and audit it
  const plateNames = await pg.evaluate(() => Object.keys(PLATE_DEFS));
  const issues = new Map(); const strings = new Map();
  const note = (where, t, r) => {
    const first = strings.get(r.s); if (first === undefined) strings.set(r.s, t);
    const bad = (r.over !== undefined && r.over > 3) || r.frameOver > 3;
    if (!bad) return;
    const k = where + '|' + r.s + '|' + (r.box || '-');
    const it = issues.get(k) || { where, s: r.s, box: r.box, over: -1e9, frameOver: -1e9, t0: t, t1: t, n: 0, at: r };
    if ((r.over || 0) > it.over) { it.over = r.over || 0; it.at = r; it.tWorst = t; }
    it.frameOver = Math.max(it.frameOver, r.frameOver); it.t1 = t; it.n++;
    issues.set(k, it);
  };
  for (const n of plateNames) {
    const res = await pg.evaluate(([n, fn]) => {
      const d = PLATE_DEFS[n], bx = d.box;
      let host = document.getElementById('auditPlate');
      if (!host) { host = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.id = 'auditPlate'; host.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px'; document.body.appendChild(host); }
      host.setAttribute('viewBox', `${bx.x} ${bx.y} ${bx.w} ${bx.h}`);
      host.setAttribute('preserveAspectRatio', 'none');
      _uid = 0; host.innerHTML = `<rect id="auditBounds" x="${bx.x}" y="${bx.y}" width="${bx.w}" height="${bx.h}" fill="none"/>` + d.draw();
      const f = new Function('return ' + fn)();
      const r = f('#auditPlate', '#auditBounds');
      host.innerHTML = '';
      return r;
    }, [n, auditPage.toString()]);
    // plate coordinates are stretched to 1920 wide; frameOver is meaningless for a plate (it pans)
    for (const r of res) { r.frameOver = 0; note('plate:' + n, 0, r); }
  }
  await pg.evaluate(() => { const h = document.getElementById('auditPlate'); if (h) h.remove(); });
  // rasterize plates so frames can be built (P() needs them)
  await pg.evaluate(async () => { for (const n of Object.keys(PLATE_DEFS)) await rasterize(n); });
  await pg.evaluate(() => { const w = document.getElementById('wrap'); w.id = 'wrap'; });
  const fnSrc = auditPage.toString();
  let nf = 0;
  for (let t = T0; t < T1; t += STEP) {
    const res = await pg.evaluate(([t, fn]) => {
      _uid = 0; const o = EPISODE.frame(t); document.getElementById('stage').innerHTML = o.svg;
      return new Function('return ' + fn)()('#stage', '#wrap');
    }, [t, fnSrc]);
    for (const r of res) note('frame', +t.toFixed(2), r);
    nf++;
    if (nf % 400 === 0) process.stdout.write(`  ${t.toFixed(0)}s\n`);
  }
  await b.close();
  const list = [...issues.values()].sort((a, b) => (a.where === b.where ? a.t0 - b.t0 : a.where < b.where ? -1 : 1));
  const lines = [`Text-fit audit for ${ep}: ${nf} frames every ${STEP}s + ${plateNames.length} plates. Flags text >3 px outside its box or the frame.`, ''];
  for (const it of list) {
    const span = it.where === 'frame' ? `${it.t0.toFixed(2)}-${it.t1.toFixed(2)}s (${it.n} samples, worst at ${(it.tWorst ?? it.t0).toFixed(2)})` : it.where;
    lines.push(`${String(Math.max(it.over, 0)).padStart(4)} px out of ${it.box || 'no box'}${it.frameOver > 3 ? `, ${it.frameOver} px off-frame` : ''}  ${span}  "${it.s}"  @${it.at.x},${it.at.y} ${it.at.w}x${it.at.h}`);
  }
  if (errs.length) lines.push('', 'page errors:', ...[...new Set(errs)].slice(0, 10));
  fs.writeFileSync(path.join(__dirname, 'build', ep, 'textaudit.txt'), lines.join('\n') + '\n');
  const sl = [...strings.entries()].sort((a, b) => a[1] - b[1]).map(([s, t]) => `${t.toFixed(1).padStart(6)}  ${s}`);
  fs.writeFileSync(path.join(__dirname, 'build', ep, 'onscreen_text.txt'), sl.join('\n') + '\n');
  console.log(`${list.length} flagged strings; ${strings.size} distinct on-screen strings -> build/${ep}/textaudit.txt, onscreen_text.txt`);
})();
