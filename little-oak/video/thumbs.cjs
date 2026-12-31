// Render an episode's YouTube thumbnails and Shorts covers with the show's own engine.
//
//   node thumbs.cjs ep001                 episode thumbnails from ep001/thumbs.js (THUMBS)
//                                         drawn at 1920×1080 → out/ep001-thumbs/<name>.jpg (1280×720, YouTube's
//                                         recommended size) and <name>-1920.jpg (1920×1080); both < 2 MB.
//   node thumbs.cjs ep001 --shorts        vertical Shorts covers from ep001/thumbs_shorts.js (SHORT_COVERS)
//                                         drawn at 1080×1920 → out/ep001-shorts/covers/<name>.jpg (< 2 MB).
//   --only name[,name]                    render just these (the check sheet still shows every image on disk)
//
// Each list entry is { name, title, note, draw() → SVG string } (optional: grade = CSS filter, grain = 0..1).
// The page is the engine page itself (characters, sets, fonts); ep00N/thumbs.js is always loaded first because
// it holds the shared thumbnail kit (TB), so a covers file can use TB too. Plates (rasterized sets) used by the
// drawings are listed in THUMB_PLATES (in either file) and rasterized after boot.
// A check sheet shows everything big and at feed size: 160×90 for thumbnails, 108×192 for Shorts covers (with
// the Shorts player's unsafe zones tinted on a second row).
//
// needs the :8765 static server rooted at video/, like render.cjs
'use strict';
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const args = process.argv.slice(2);
const ep = args.find(a => /^ep\d+/.test(a)) || 'ep001';
const SHORTS = args.includes('--shorts');
const oi = args.indexOf('--only'), ONLY = oi >= 0 && args[oi + 1] ? args[oi + 1].split(',') : null;
const ROOT = __dirname;
const MODE = SHORTS
  ? { list: 'SHORT_COVERS', src: [`${ep}/thumbs.js`, `${ep}/thumbs_shorts.js`], W: 1080, H: 1920, out: path.join(ROOT, 'out', `${ep}-shorts`, 'covers') }
  : { list: 'THUMBS', src: [`${ep}/thumbs.js`], W: 1920, H: 1080, out: path.join(ROOT, 'out', `${ep}-thumbs`) };
const OUT = MODE.out, TMP = fs.mkdtempSync(path.join(os.tmpdir(), `thumbs-${ep}-`));
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:8765';
const tl = fs.existsSync(path.join(ROOT, 'build', ep, 'timeline.json')) ? `../build/${ep}/timeline.json` : '../build/ep001/timeline.json';
const URL_ = `${BASE}/engine/index.html?tl=${tl}&ep=../${ep}/shots.js${process.env.STYLE ? '&style=' + process.env.STYLE : ''}`;
const MAX_BYTES = 2 * 1000 * 1000;   // YouTube's limit is 2 MB; stay under it in both readings of "MB"

// encode a JPEG at the best quality that stays under the size limit
function jpeg(png, out, w, h) {
  for (let q = 2; q <= 10; q++) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `scale=${w}:${h}:flags=lanczos`, '-q:v', String(q), out]);
    if (fs.statSync(out).size < MAX_BYTES) return Math.round(fs.statSync(out).size / 1024);
  }
  throw new Error(`${out} stays over 2 MB`);
}

(async () => {
  const listFile = path.join(ROOT, MODE.src[MODE.src.length - 1]);   // ep00N/thumbs.js or ep00N/thumbs_shorts.js
  if (!fs.existsSync(listFile)) throw new Error('missing ' + path.relative(ROOT, listFile));
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: MODE.W, height: MODE.H }, deviceScaleFactor: 1 });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL_, { waitUntil: 'load' });
  await pg.evaluate(() => boot(undefined, []));
  for (const f of MODE.src) if (fs.existsSync(path.join(ROOT, f))) await pg.addScriptTag({ url: `${BASE}/${f}` });
  // rasterize the plates the drawings ask for; size the stage (a vertical stage for Shorts covers)
  const plates = await pg.evaluate(async ([W, H]) => {
    const want = (typeof THUMB_PLATES !== 'undefined' ? THUMB_PLATES : ['bark', 'eden']).filter(n => PLATE_DEFS[n] && !PLATE[n]);
    for (const n of want) await rasterize(n);
    const wrap = document.getElementById('wrap'), st = document.getElementById('stage');
    wrap.style.width = W + 'px'; wrap.style.height = H + 'px';
    st.setAttribute('width', W); st.setAttribute('height', H); st.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (typeof TB !== 'undefined') { TB.W = W; TB.H = H; }
    return want;
  }, [MODE.W, MODE.H]);
  if (plates.length) console.log('plates: ' + plates.join(', '));
  const list = await pg.evaluate(L => window.eval(L).map(t => ({ name: t.name, title: t.title, note: t.note })), MODE.list);
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    if (ONLY && !ONLY.includes(it.name)) continue;
    await pg.evaluate(([L, i]) => {
      _uid = 0;
      const T = window.eval(L)[i], st = document.getElementById('stage');
      st.innerHTML = T.draw();
      st.style.filter = T.grade !== undefined ? T.grade : 'saturate(1.08) contrast(1.04)';
      document.getElementById('grain').style.opacity = T.grain !== undefined ? T.grain : .12;
      return document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    }, [MODE.list, i]);
    const png = path.join(TMP, `${it.name}.png`);
    await pg.locator('#wrap').screenshot({ path: png });
    if (SHORTS) {
      it.kb = jpeg(png, path.join(OUT, `${it.name}.jpg`), MODE.W, MODE.H);
      console.log(`${it.name}.jpg  1080x1920  ${it.kb} KB  "${it.title}"`);
    } else {
      it.kb = jpeg(png, path.join(OUT, `${it.name}.jpg`), 1280, 720);
      it.kb1920 = jpeg(png, path.join(OUT, `${it.name}-1920.jpg`), 1920, 1080);
      console.log(`${it.name}.jpg  1280x720  ${it.kb} KB   ${it.name}-1920.jpg  ${it.kb1920} KB  "${it.title}"`);
    }
  }
  await br.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  if (errs.length) { console.log('page errors:\n' + errs.join('\n')); process.exitCode = 1; }

  // manifest: keep sizes of images not re-rendered this run
  const man = path.join(OUT, SHORTS ? 'covers.json' : 'thumbs.json');
  const old = fs.existsSync(man) ? JSON.parse(fs.readFileSync(man, 'utf8')) : [];
  for (const it of list) {
    const o = old.find(x => x.name === it.name);
    if (it.kb === undefined && o) Object.assign(it, { kb: o.kb, kb1920: o.kb1920 });
    if (it.kb === undefined && fs.existsSync(path.join(OUT, `${it.name}.jpg`))) it.kb = Math.round(fs.statSync(path.join(OUT, `${it.name}.jpg`)).size / 1024);
  }
  const have = list.filter(it => fs.existsSync(path.join(OUT, `${it.name}.jpg`)));
  fs.writeFileSync(man, JSON.stringify(have, null, 1));

  // check sheet
  const py = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
items = json.loads(sys.argv[1]); out = sys.argv[2]; d = sys.argv[3]; shorts = sys.argv[4] == '1'
try: font = ImageFont.load_default(15)
except TypeError: font = ImageFont.load_default()
ims = [Image.open(f"{d}/{it['name']}.jpg").convert('RGB') for it in items]
n = len(ims); BG = (30, 30, 30); LAB = (200, 200, 200)
def label(dr, x, y, s): dr.text((x, y), s, fill=LAB, font=font)
if not shorts:
    W, H = 640, 360; cols = 2; rows = (n + 1) // 2
    sheet = Image.new('RGB', (cols * W + 30, rows * (H + 30) + 20 + 24 + 100 + 24 + 138 + 12), BG); dr = ImageDraw.Draw(sheet)
    for i, im in enumerate(ims):
        x, y = 10 + (i % cols) * (W + 10), 10 + (i // cols) * (H + 30)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y)); label(dr, x, y + H + 4, items[i]['name'] + '  "' + items[i]['title'] + '"')
    y = rows * (H + 30) + 20
    label(dr, 10, y, 'feed size 160x90 (grey box = where YouTube puts the duration stamp)'); y += 24
    for i, im in enumerate(ims):
        x = 10 + i * 170; sheet.paste(im.resize((160, 90), Image.LANCZOS), (x, y))
        dr.rounded_rectangle((x + 160 - 30, y + 90 - 14, x + 160 - 3, y + 90 - 3), 2, fill=(20, 20, 20))
    y += 100
    label(dr, 10, y, 'sidebar size 246x138 (suggested videos)'); y += 24
    for i, im in enumerate(ims): sheet.paste(im.resize((246, 138), Image.LANCZOS), (10 + i * 256, y)) if 10 + i * 256 + 246 <= sheet.width else None
else:
    W, H = 300, 533; gap = 12
    sw = max(n, 1) * (W + gap) + gap
    sheet = Image.new('RGB', (sw, 2 * (H + 30) + 260), BG); dr = ImageDraw.Draw(sheet)
    for i, im in enumerate(ims):
        x = gap + i * (W + gap)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, gap)); label(dr, x, gap + H + 4, items[i]['name'])
        # same cover with the Shorts player's unsafe zones tinted (top 8%, bottom 28%, right 14%)
        ov = im.resize((W, H), Image.LANCZOS).convert('RGBA'); m = Image.new('RGBA', (W, H), (0, 0, 0, 0)); md = ImageDraw.Draw(m)
        md.rectangle((0, 0, W, int(H * .08)), fill=(255, 40, 40, 90)); md.rectangle((0, int(H * .72), W, H), fill=(255, 40, 40, 90))
        md.rectangle((int(W * .86), int(H * .08), W, int(H * .72)), fill=(255, 40, 40, 90))
        sheet.paste(Image.alpha_composite(ov, m).convert('RGB'), (x, gap + H + 30))
    y = 2 * (H + 30) + 20
    label(dr, gap, y, 'feed size 108x192'); y += 24
    for i, im in enumerate(ims): sheet.paste(im.resize((108, 192), Image.LANCZOS), (gap + i * 120, y))
sheet.save(out, quality=92)
`;
  if (have.length) {
    const sheet = path.join(OUT, SHORTS ? 'covers-check-sheet.jpg' : 'check-sheet.jpg');
    execFileSync('python3', ['-c', py, JSON.stringify(have), sheet, OUT, SHORTS ? '1' : '0']);
    console.log('check sheet: ' + sheet);
  }
})().catch(e => { console.error(e); process.exit(1); });
