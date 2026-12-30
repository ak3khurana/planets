// Render the episode's YouTube thumbnails (ep00N/thumbs.js) with the show's engine.
// Each is drawn at 1920×1080, saved as a 1280×720 JPEG (YouTube's recommended size, < 2 MB),
// and a check sheet shows all of them at 640×360 and at 160×90 (the "can you read it tiny?" test).
//
// usage: node thumbs.cjs ep001        (needs the :8765 static server, like render.cjs)
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const ep = process.argv[2] || 'ep001';
const ROOT = __dirname, OUT = path.join(ROOT, 'out', `${ep}-thumbs`), BD = path.join(ROOT, 'build', ep);
fs.mkdirSync(OUT, { recursive: true });
const URL_ = `http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js`;

(async () => {
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL_, { waitUntil: 'load' });
  await pg.evaluate(() => boot(undefined, ['bark', 'eden']));
  await pg.addScriptTag({ url: `http://127.0.0.1:8765/${ep}/thumbs.js` });
  const list = await pg.evaluate(() => THUMBS.map(t => ({ name: t.name, title: t.title, note: t.note })));
  for (let i = 0; i < list.length; i++) {
    await pg.evaluate(i => {
      _uid = 0;
      const st = document.getElementById('stage');
      st.innerHTML = THUMBS[i].draw(); st.style.filter = 'saturate(1.08) contrast(1.04)';
      document.getElementById('grain').style.opacity = .12;
      return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, i);
    const png = path.join(BD, `${list[i].name}.png`);
    await pg.locator('#wrap').screenshot({ path: png });
    const jpg = path.join(OUT, `${list[i].name}.jpg`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', jpg]);
    list[i].kb = Math.round(fs.statSync(jpg).size / 1024);
    console.log(`${list[i].name}.jpg  ${list[i].kb} KB  "${list[i].title}"`);
  }
  await br.close();
  if (errs.length) { console.log('page errors:\n' + errs.join('\n')); process.exitCode = 1; }
  // check sheet: big previews, then the 160×90 row
  const py = `
import sys, json
from PIL import Image, ImageDraw
items = json.loads(sys.argv[1]); out = sys.argv[2]; d = sys.argv[3]
W, H = 640, 360
n = len(items); cols = 2; rows = (n + 1) // 2
sheet = Image.new('RGB', (cols * W + 30, rows * (H + 10) + 140), (30, 30, 30))
for i, it in enumerate(items):
    im = Image.open(f"{d}/{it['name']}.jpg").convert('RGB')
    sheet.paste(im.resize((W, H), Image.LANCZOS), (10 + (i % cols) * (W + 10), 10 + (i // cols) * (H + 10)))
y = rows * (H + 10) + 20
for i, it in enumerate(items):
    im = Image.open(f"{d}/{it['name']}.jpg").convert('RGB')
    sheet.paste(im.resize((160, 90), Image.LANCZOS), (10 + i * 170, y))
sheet.save(out, quality=92)
`;
  execFileSync('python3', ['-c', py, JSON.stringify(list), path.join(OUT, 'check-sheet.jpg'), OUT]);
  fs.writeFileSync(path.join(OUT, 'thumbs.json'), JSON.stringify(list, null, 1));
  console.log('check sheet: ' + path.join(OUT, 'check-sheet.jpg'));
})();
