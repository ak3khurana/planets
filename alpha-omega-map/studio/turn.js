// node turn.js mom -> out/preview/turn_mom.jpg : head at 0, 45, 90, 180 degrees
const { open, saveDataURL } = require('./browser');
const { execSync } = require('child_process');
(async () => {
  const name = process.argv[2] || 'mom';
  const { page, close } = await open({ w: 480, h: 540 });
  await page.evaluate((n) => window.api.preview([n]), name);
  const files = [];
  for (const a of [0, 45, 90, 180]) {
    const url = await page.evaluate((a) => {
      const c = window.chars[0]; c.update(); const h = c.headPoint(); const r = a * Math.PI / 180;
      return window.api.shot([h.x + Math.sin(r) * 1.0, h.y + 0.05, h.z + Math.cos(r) * 1.0], [h.x, h.y - 0.05, h.z], 26);
    }, a);
    const f = `out/preview/t_${a}.jpg`; saveDataURL(url, f); files.push(f);
  }
  await close();
  execSync(`ffmpeg -y -loglevel error ${files.map(f => '-i ' + f).join(' ')} -filter_complex "hstack=inputs=${files.length}" out/preview/turn_${name}.jpg`);
})();
