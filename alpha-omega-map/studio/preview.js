// node preview.js grace,blessing  -> out/preview/<names>_*.jpg (front, three-quarter, close-up)
const { open, saveDataURL } = require('./browser');
(async () => {
  const names = (process.argv[2] || 'grace').split(',');
  const { page, close } = await open({ w: 1280, h: 720 });
  await page.evaluate((n) => window.api.preview(n), names);
  const tag = names.join('_');
  const n = names.length, wide = Math.max(2.2, n * 0.9);
  const views = {
    front: [[0, 0.9, wide * 1.9], [0, 0.75, 0], 30],
    tq: [[wide * 1.1, 1.1, wide * 1.55], [0, 0.7, 0], 30],
    close: [[0.35, 1.0, 1.3], [-(n - 1) * 0.375, 0.88, 0], 24],
  };
  for (const [k, v] of Object.entries(views)) {
    const t = Date.now();
    const url = await page.evaluate((v) => window.api.shot(...v), v);
    saveDataURL(url, `out/preview/${tag}_${k}.jpg`);
    console.log(k, Date.now() - t, 'ms');
  }
  await close();
})();
