// Episode stills and error sweep.
//   EP=ep002 node stills.cjs out_prefix t1 t2 ...      times in seconds, or S:id / E:id / M:id with optional +/-offset
//   EP=ep002 node stills.cjs --sweep a b step          render every frame time from a to b (s) in steps; report page errors and slow frames
//   ONLY=b  restrict the sweep to one part (reads nothing else; just a convenience label)
const { chromium } = require('playwright');
(async () => {
  const ep = process.env.EP || 'ep002';
  const args = process.argv.slice(2);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await pg.goto(`http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js${process.env.STYLE ? "&style=" + process.env.STYLE : ""}`, { waitUntil: 'load' });
  const t0 = Date.now();
  try { const r = await pg.evaluate(ep => boot(`../build/${ep}/timeline.json`), ep); console.log('boot', JSON.stringify(r), (Date.now() - t0) + 'ms'); }
  catch (e) { console.log('BOOT FAIL', e.message); }
  if (args[0] === '--sweep') {
    const [a, z, st] = args.slice(1).map(Number);
    let bad = 0, slow = [];
    for (let t = a; t <= z + 1e-9; t += st) {
      const r = await pg.evaluate(t => { const s = performance.now(); try { _uid = 0; const o = EPISODE.frame(t); const svg = typeof o === 'string' ? o : o.svg; if (!svg || svg.length < 50) return { err: 'empty frame' }; if (/NaN|undefined/.test(svg)) return { err: 'NaN/undefined in svg: ' + (svg.match(/.{60}(NaN|undefined).{20}/) || [''])[0] }; return { ms: performance.now() - s, len: svg.length }; } catch (e) { return { err: e.message }; } }, t);
      if (r.err) { bad++; if (bad <= 40) console.log('ERR', t.toFixed(2), r.err.slice(0, 200)); }
      else if (r.ms > 120) slow.push(t.toFixed(1) + ':' + Math.round(r.ms) + 'ms');
    }
    console.log(`sweep ${a}-${z} step ${st}: ${bad} bad frames; slow(>120ms build): ${slow.length} ${slow.slice(0, 12).join(' ')}`);
  } else {
    const prefix = args[0];
    for (const raw of args.slice(1)) {
      let t = raw;
      try {
        t = await pg.evaluate(raw => { const m = /^([SEM]):(\w+)([+-][\d.]+)?$/.exec(raw); if (!m) return +raw; const b = TL.beats[m[2]]; if (!b) throw new Error('no beat ' + m[2]); const base = m[1] === 'S' ? b.start : m[1] === 'E' ? b.end : (b.start + b.end) / 2; return base + (+m[3] || 0); }, raw);
        await pg.evaluate(t => renderFrame(t), t);
        const name = `${prefix}_${raw.replace(/[:+]/g, '_')}.jpg`;
        await pg.screenshot({ path: name, type: 'jpeg', quality: 80 });
        console.log('ok', raw, t.toFixed ? t.toFixed(2) : t);
      } catch (e) { console.log('FAIL', raw, t, e.message.split('\n')[0]); }
    }
  }
  if (errs.length) console.log('console:', [...new Set(errs)].slice(0, 20).join('\n'));
  await b.close();
})();
