// Pacing QA: shot lengths of an episode's shot list (every registered cut), against the series standard.
// usage: node tools/pacing.cjs ep002      (needs the static server at http://127.0.0.1:8765 serving little-oak/video/)
// Reports the average shot length (ASL), the median, how many shots are under 1.0 s and 1.5 s, and the ASL of
// every segment. Standard (STANDARDS.md, "Pacing"): ASL >= 4 s over the episode, no shot under 1.0 s except a
// deliberate gag, montages may run 1.5-2 s shots.
const { chromium } = require('playwright');
(async () => {
  const ep = process.argv[2] || 'ep002';
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(`http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js`, { waitUntil: 'load' });
  const r = await pg.evaluate(() => {
    const at = [...new Set(CUTS.map(c => +c.at.toFixed(3)))].sort((a, b) => a - b).filter(t => t >= 0 && t < TL.total);
    const len = at.map((t, i) => (i + 1 < at.length ? at[i + 1] : TL.total) - t);
    const segs = (TL.segs || []).map((s, i, a) => ({ title: s.title, a: s.start, b: i + 1 < a.length ? a[i + 1].start : TL.total }));
    return { at, len, total: TL.total, segs };
  });
  const L = r.len, n = L.length, sorted = [...L].sort((a, b) => a - b);
  const asl = r.total / n, med = sorted[Math.floor(n / 2)];
  console.log(`pacing QA ${ep}: ${n} shots over ${r.total.toFixed(1)} s  ASL ${asl.toFixed(2)} s  median ${med.toFixed(2)} s  shortest ${sorted[0].toFixed(2)} s`);
  console.log(`  shots < 1.0 s: ${L.filter(x => x < 1).length}   < 1.5 s: ${L.filter(x => x < 1.5).length}`);
  for (const s of r.segs) {
    const k = r.at.filter(t => t >= s.a && t < s.b).length || 1;
    console.log(`  ${s.title.padEnd(48)} ${k.toString().padStart(3)} shots  ASL ${((s.b - s.a) / k).toFixed(2)} s`);
  }
  const short = r.at.map((t, i) => [t, L[i]]).filter(([, d]) => d < 1);
  if (short.length) console.log('  under 1 s at: ' + short.slice(0, 30).map(([t, d]) => `${t.toFixed(1)}(${d.toFixed(2)})`).join(' '));
  console.log(`verdict: ${asl >= 4 ? 'PASS' : 'REVIEW'} (ASL >= 4 s)`);
  await b.close();
})();
