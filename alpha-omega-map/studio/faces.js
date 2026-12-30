// node faces.js dad,mom,...  -> out/preview/faces.jpg (a head-and-shoulders shot of each)
const { open, saveDataURL } = require('./browser');
const { execSync } = require('child_process');
(async () => {
  const names = (process.argv[2] || 'grace').split(',');
  const face = process.argv[3] ? JSON.parse(process.argv[3]) : {};
  const { page, close } = await open({ w: 640, h: 720 });
  await page.evaluate((n) => window.api.preview(n, { gap: 1.2 }), names);
  const files = [];
  for (let i = 0; i < names.length; i++) {
    const url = await page.evaluate(([i, face]) => {
      const c = window.chars[i]; window.api.pose(i, {}, face); c.update();
      const h = c.headPoint();
      return window.api.shot([h.x + 0.28, h.y + 0.03, h.z + 1.05], [h.x, h.y - 0.08, h.z], 24);
    }, [i, face]);
    const f = `out/preview/face_${i}.jpg`; saveDataURL(url, f); files.push(f);
  }
  await close();
  execSync(`ffmpeg -y -loglevel error ${files.map(f => '-i ' + f).join(' ')} -filter_complex "hstack=inputs=${files.length}" out/preview/faces.jpg`);
})();
