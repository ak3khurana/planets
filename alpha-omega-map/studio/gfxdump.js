// Write a scene's audio plan and graphics items (type, time, text, options...) to out/<scene>_audio.json and
// out/<scene>_gfx.json, without rendering: node gfxdump.js <scene>...   (audio/shorts.py reads both)
const fs = require('fs');
const { open } = require('./browser');
(async () => {
  const { page, close } = await open({ w: 320, h: 180, msaa: 0 });
  for (const id of process.argv.slice(2)) {
    const info = await page.evaluate((id) => window.api.scene(id), id);
    const items = await page.evaluate(() => JSON.parse(JSON.stringify(window.S.gfxItems, (k, v) => typeof v === 'function' ? undefined : v)));
    fs.mkdirSync('out', { recursive: true });
    fs.writeFileSync(`out/${id}_audio.json`, JSON.stringify(info.audio, null, 1));
    fs.writeFileSync(`out/${id}_gfx.json`, JSON.stringify(items, null, 1));
    console.log(id, info.dur.toFixed(2), 's,', items.length, 'graphics');
  }
  await close();
})();
