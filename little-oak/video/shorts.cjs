// Vertical Shorts, drawn by the engine itself (crisp vectors, no upscaling of the 16:9 master).
// Each Short shows a 3:4 window of the stage (1080×1440 px) that follows camera keyframes from
// ep00N/shorts.json; lib/shorts.py then frames it to 1080×1920 with captions, headline and end card.
//
// usage: node shorts.cjs ep001 --sheets            contact sheet of every shot in each Short (to pick windows)
//        node shorts.cjs ep001 [--only id,id] [--workers 4]   render build/ep001/shorts/<id>.video.mp4
// needs: the :8765 static server rooted at video/, like render.cjs
'use strict';
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const args = process.argv.slice(2);
const ep = args[0] && !args[0].startsWith('--') ? args[0] : 'ep001';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const ROOT = __dirname, BD = path.join(ROOT, 'build', ep), SD = path.join(BD, 'shorts');
fs.mkdirSync(SD, { recursive: true });
const SPEC = JSON.parse(fs.readFileSync(path.join(ROOT, ep, 'shorts.json')));
const TL = JSON.parse(fs.readFileSync(path.join(BD, 'timeline.json')));
const FPS = TL.fps, VW = 1080, VH = 1440;
const URL_ = `http://127.0.0.1:8765/engine/index.html?tl=../build/${ep}/timeline.json&ep=../${ep}/shots.js${process.env.STYLE ? '&style=' + process.env.STYLE : ''}`;
const only = opt('only', '') ? opt('only').split(',') : null;
const shorts = SPEC.shorts.filter(s => !only || only.includes(s.id));

// the window at time t. Default: the auto-reframe track (track mode below). sh.override lists spans
// {from, to, keys, blend} where hand-set keys [t, cx, cy, w, mode] take over (mode 'cut' jumps, 'hold'
// holds until the next key, anything else eases from the previous key); the hand window blends in and
// out over `blend` seconds (default .4; use 0 when the span starts and ends on cuts).
const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
function keysAt(cam, t) {
  let i = 0; while (i + 1 < cam.length && cam[i + 1][0] <= t) i++;
  let [, cx, cy, w] = cam[i];
  const nx = cam[i + 1];
  if (nx && nx[4] !== 'cut' && nx[4] !== 'hold') {
    const u = ease(Math.min(1, Math.max(0, (t - cam[i][0]) / (nx[0] - cam[i][0]))));
    cx += (nx[1] - cx) * u; cy += (nx[2] - cy) * u; w += (nx[3] - w) * u;
  }
  return [cx, cy, w];
}
function trackAt(trk, t) {
  let i = 0; while (i + 1 < trk.length && trk[i + 1][0] <= t) i++;
  const A = trk[i], B = trk[i + 1];
  let [, cx, cy, w] = A;
  if (B && B[4] === A[4] && B[0] > A[0]) { const u = Math.min(1, Math.max(0, (t - A[0]) / (B[0] - A[0]))); cx += (B[1] - cx) * u; cy += (B[2] - cy) * u; w += (B[3] - w) * u; }
  return [cx, cy, w];
}
function windowAt(sh, t, trk) {
  let win = trk && trk.length ? trackAt(trk, t) : (sh.cam && sh.cam.length ? keysAt(sh.cam, t) : [960, 540, 810]);
  for (const ov of sh.override || []) {
    if (t < ov.from || t >= ov.to) continue;
    const man = keysAt(ov.keys, t), b = ov.blend === undefined ? .4 : ov.blend;
    const k = b > 0 ? ease(Math.min(1, (t - ov.from) / b, (ov.to - t) / b)) : 1;
    win = win.map((v, n) => v + (man[n] - v) * k);
  }
  return clampWin(...win);
}
// windows wider than 810 are letterboxed: the whole width shows, centered, with bars in sh.fitBg
function clampWin(cx, cy, w) {
  if (w > 810) { w = Math.min(1920, w); const x = Math.min(1920 - w, Math.max(0, cx - w / 2)); return `${x.toFixed(1)} 0 ${w.toFixed(1)} 1080`; }
  w = Math.min(810, w); const h = w * VH / VW;
  const x = Math.min(1920 - w, Math.max(0, cx - w / 2)), y = Math.min(1080 - h, Math.max(0, cy - h / 2));
  return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}
// every frame time of a Short, segment by segment
function framesOf(sh) { const out = []; for (const [a, b] of sh.segments) for (let f = Math.round(a * FPS); f < Math.round(b * FPS); f++) out.push((f + .0001) / FPS); return out; }

async function openPage(w, h, bg) {
  const br = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL_, { waitUntil: 'load' });
  await pg.evaluate(() => { NO_CTA = true; return boot(); });   // no grown-ups' reminder inside a Short
  await pg.evaluate(([w, h, bg]) => {
    const wr = document.getElementById('wrap'); wr.style.width = w + 'px'; wr.style.height = h + 'px'; if (bg) wr.style.background = bg;
    const st = document.getElementById('stage'); st.setAttribute('width', w); st.setAttribute('height', h); st.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  }, [w, h, bg]);
  return { br, pg, errs };
}
const draw = (pg, t, vb) => pg.evaluate(([t, vb]) => { document.getElementById('stage').setAttribute('viewBox', vb); return renderFrame(t); }, [t, vb]);

async function sheets() {
  const { br, pg, errs } = await openPage(1920, 1080);
  const cuts = await pg.evaluate(() => CUTS.map(c => c.at));
  for (const sh of shorts) {
    const pts = [];
    for (const [a, b] of sh.segments) {
      const inside = cuts.filter(c => c > a && c < b);
      const bounds = [a, ...inside, b];
      for (let i = 0; i + 1 < bounds.length; i++) {
        const A = bounds[i], B = bounds[i + 1];
        pts.push([A + .15, A, B]);
        if (B - A > 7) for (let t = A + 3.5; t < B - 1; t += 3.5) pts.push([t, A, B]); else pts.push([(A + B) / 2, A, B]);
      }
    }
    const files = [];
    for (let i = 0; i < pts.length; i++) {
      await draw(pg, pts[i][0], '0 0 1920 1080');
      const f = path.join(SD, `${sh.id}_s${String(i).padStart(2, '0')}.jpg`);
      await pg.screenshot({ path: f, type: 'jpeg', quality: 80 });
      const tf = path.join(SD, `${sh.id}.track.json`), trk = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf)) : null;
      files.push([f, pts[i], true ? windowAt(sh, pts[i][0], trk).split(' ').map(Number) : null]);
    }
    // tile with a 100 px grid and labels, plus the current window drawn on top
    const py = `
import sys, json
from PIL import Image, ImageDraw
items = json.loads(sys.argv[1]); cam = json.loads(sys.argv[2]); out = sys.argv[3]
W, H = 640, 360; cols = 3; rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGB', (cols * W, rows * (H + 24)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
def win(t):
    i = 0
    while i + 1 < len(cam) and cam[i + 1][0] <= t: i += 1
    k = cam[i]; cx, cy, w = k[1], k[2], k[3]
    if i + 1 < len(cam) and cam[i + 1][4] not in ('cut', 'hold'):
        n = cam[i + 1]; u = min(1, max(0, (t - k[0]) / (n[0] - k[0]))); u = 2*u*u if u < .5 else 1 - (-2*u + 2)**2 / 2
        cx += (n[1] - cx) * u; cy += (n[2] - cy) * u; w += (n[3] - w) * u
    w = min(810, w); h = w * 4 / 3
    x = min(1920 - w, max(0, cx - w / 2)); y = min(1080 - h, max(0, cy - h / 2)); return x, y, w, h
for i, (f, (t, a, b), rect) in enumerate(items):
    im = Image.open(f).resize((W, H)); g = ImageDraw.Draw(im)
    for x in range(0, 1920, 100): g.line([(x / 3, 0), (x / 3, H)], fill=(255, 255, 255) if x % 500 == 0 else (120, 120, 120), width=1)
    if rect:
        x, y, w, h = rect; g.rectangle([x / 3, y / 3, (x + w) / 3, (y + h) / 3], outline=(255, 60, 60), width=3)
    X, Y = (i % cols) * W, (i // cols) * (H + 24)
    sheet.paste(im, (X, Y)); d.text((X + 6, Y + H + 4), f"#{i}  t={t:.2f}  shot {a:.2f}-{b:.2f}", fill=(255, 230, 120))
sheet.save(out, quality=85)
`;
    const out = path.join(SD, `${sh.id}_sheet.jpg`);
    execFileSync('python3', ['-c', py, JSON.stringify(files), JSON.stringify(sh.cam || []), out]);
    files.forEach(([f]) => fs.unlinkSync(f));
    console.log(sh.id, pts.length, 'stills ->', out);
  }
  await br.close();
  if (errs.length) console.log('page errors:\n' + [...new Set(errs)].join('\n'));
}

async function renderShort(sh, wk) {
  const { br, pg, errs } = await openPage(VW, VH, sh.fitBg);
  const cdp = await pg.context().newCDPSession(pg);
  const file = path.join(SD, `${sh.id}.video.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-threads', '1', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  const fr = framesOf(sh);
  const tf = path.join(SD, `${sh.id}.track.json`), trk = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf)) : null;
  for (let i = 0; i < fr.length; i++) {
    await draw(pg, fr[i], windowAt(sh, fr[i], trk));
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94, optimizeForSpeed: true });
    const buf = Buffer.from(data, 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 240 === 0) console.log(`[${wk}] ${sh.id} ${i}/${fr.length}`);
  }
  ff.stdin.end(); await done; await br.close();
  if (errs.length) console.log(sh.id, 'page errors:\n' + [...new Set(errs)].join('\n'));
  console.log(`[${wk}] wrote ${file} (${(fr.length / FPS).toFixed(1)} s)`);
}

// ── auto-reframe: where should the 3:4 window look? ──
// Every rig is tagged (data-who) at load; each sampled frame we read the on-screen box of every
// character, pick the speaker (or everyone, in pauses), and aim the window at them. The target is then
// smoothed both ways in time (so pans start a little before a new speaker talks) and reset at every cut.
const TRACK_FPS = 8, SMOOTH = .3;
const WHO2CH = w => ({ GLITZ: 'magpie', GLAM: 'magpie', 'GLITZ+GLAM': 'magpie', OWL: 'owl' }[w] || (w || '').toLowerCase());
async function track() {
  const { br, pg, errs } = await openPage(1920, 1080);
  await pg.evaluate(() => {
    for (const k of Object.keys(CH)) if (k !== 'defs' && typeof CH[k] === 'function') { const f = CH[k]; CH[k] = o => f(o).replace(/^<g /, `<g data-who="${k}" `); }
  });
  const cuts = await pg.evaluate(() => CUTS.map(c => c.at));
  for (const sh of shorts) {
    const samples = [];
    for (const [a, b] of sh.segments) for (let t = a; t < b; t += 1 / TRACK_FPS) {
      await draw(pg, t, '0 0 1920 1080');
      const r = await pg.evaluate(t => {
        const out = [];
        for (const el of document.querySelectorAll('#stage [data-who]')) {
          if (el.parentElement.closest('[data-who]')) continue;
          const bb = el.getBoundingClientRect();
          const x0 = Math.max(0, bb.left), x1 = Math.min(1920, bb.right), y0 = Math.max(0, bb.top), y1 = Math.min(1080, bb.bottom);
          if (x1 - x0 < 30 || y1 - y0 < 60) continue;            // off screen, or a tiny figure in a bubble
          let op = 1; for (let e = el; e && e.id !== 'stage'; e = e.parentElement) { const o = e.getAttribute && e.getAttribute('opacity'); if (o !== null && o !== undefined) op *= +o; }
          if (op < .5) continue;
          const hd = el.querySelector('[data-head]');
          let fx = (x0 + x1) / 2, fy = y0 + (y1 - y0) * .3;
          if (hd) { const hb = hd.getBoundingClientRect(); fx = hb.left + hb.width / 2; fy = hb.top; }
          out.push({ who: el.getAttribute('data-who'), x0, x1, y0, y1, fx, fy });
        }
        return { chars: out, speaker: speakerAt(t) };
      }, t);
      samples.push({ t, ...r });
    }
    // per-sample target window [cx, cy, w]
    const tgt = samples.map(s => {
      const sp = WHO2CH(s.speaker);
      let focus = s.chars.filter(c => c.who === sp);
      const all = s.chars;
      if (!focus.length) focus = all;
      if (!focus.length) return null;
      const U = list => ({ x0: Math.min(...list.map(c => c.x0)), x1: Math.max(...list.map(c => c.x1)), y0: Math.min(...list.map(c => c.y0)), y1: Math.max(...list.map(c => c.y1)), fx: list.reduce((a, c) => a + c.fx, 0) / list.length, fy: Math.min(...list.map(c => c.fy)) });
      const f = U(focus), u = all.length ? U(all) : f;
      // show everyone if they fit in a full-height window, otherwise follow the speaker
      const pick = (u.x1 - u.x0) <= 700 ? u : f;
      const H = Math.min(1080, Math.max(900, (pick.y1 - pick.y0) * 2.1));
      const w = H * .75;
      const cx = (pick === u ? (u.x0 + u.x1) / 2 : f.fx);
      const cy = Math.max(H / 2, Math.min(1080 - H / 2, pick.fy + H * .22));
      return [cx, cy, w];
    });
    // fill gaps (no characters) with the previous/next target, then smooth within each shot
    for (let i = 0; i < tgt.length; i++) if (!tgt[i]) tgt[i] = tgt[i - 1] || tgt.slice(i).find(Boolean) || [960, 540, 810];
    const shotOf = t => cuts.filter(c => c <= t + 1e-6).length;
    const a = Math.exp(-1 / (TRACK_FPS * SMOOTH));
    const sm = tgt.map(v => v.slice());
    for (let i = 1; i < sm.length; i++) if (shotOf(samples[i].t) === shotOf(samples[i - 1].t) && samples[i].t - samples[i - 1].t < .5) for (let k = 0; k < 3; k++) sm[i][k] = a * sm[i - 1][k] + (1 - a) * sm[i][k];
    for (let i = sm.length - 2; i >= 0; i--) if (shotOf(samples[i].t) === shotOf(samples[i + 1].t) && samples[i + 1].t - samples[i].t < .5) for (let k = 0; k < 3; k++) sm[i][k] = a * sm[i + 1][k] + (1 - a) * sm[i][k];
    const out = samples.map((s, i) => [+s.t.toFixed(3), +sm[i][0].toFixed(1), +sm[i][1].toFixed(1), +sm[i][2].toFixed(1), shotOf(s.t)]);
    fs.writeFileSync(path.join(SD, `${sh.id}.track.json`), JSON.stringify(out));
    console.log(sh.id, 'track', out.length, 'samples');
  }
  await br.close();
  if (errs.length) console.log('page errors:\n' + [...new Set(errs)].join('\n'));
}

// headline overlay and end card, 1080×1920 transparent PNGs drawn with the thumbnail helpers (TB)
async function overlays() {
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(URL_, { waitUntil: 'load' });
  await pg.evaluate(() => boot(undefined, []));
  await pg.addScriptTag({ url: `http://127.0.0.1:8765/${ep}/thumbs.js` });
  const thumb = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'out', `${ep}-thumbs`, SPEC.endThumb || 'thumb-1-mine.jpg')).toString('base64');
  await pg.evaluate(() => {
    document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent';
    const wr = document.getElementById('wrap'); wr.style.width = '1080px'; wr.style.height = '1920px'; wr.style.background = 'transparent';
    document.getElementById('grain').style.display = 'none';
    const st = document.getElementById('stage'); st.setAttribute('width', 1080); st.setAttribute('height', 1920); st.setAttribute('viewBox', '0 0 1080 1920'); st.style.filter = '';
  });
  for (const sh of shorts) {
    for (const kind of ['head', 'end']) {
      await pg.evaluate(([sh, kind, thumb, ep, epTitle]) => {
        _uid = 0;
        const bw = textW('LITTLE OAK', 40, 'Fraunces', 900, 2) + 120 + textW('EP ' + ep, 36, 'Nunito', 1000, 1) + 36 + 18;
        const badge = `<g transform="translate(${540 - bw * .4} 34) scale(.8)">${TB.badge(ep)}</g>`;
        let s = '';
        if (kind === 'head') {
          s += `<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140a04" stop-opacity=".55"/><stop offset="1" stop-color="#140a04" stop-opacity="0"/></linearGradient></defs>`;
          s += `<rect x="0" y="0" width="1080" height="360" fill="url(#hg)"/>`;
          s += `<rect x="0" y="352" width="1080" height="8" fill="#140a04" opacity=".7"/><rect x="0" y="1800" width="1080" height="8" fill="#140a04" opacity=".7"/>`;
          s += badge;
          s += TB.word(540, 222, sh.headline[0], { size: 82, max: 960, fill: '#fff4c2' });
          s += TB.word(540, 326, sh.headline[1], { size: 96, max: 960 });
        } else {
          s += `<rect x="0" y="0" width="1080" height="1920" fill="#1a0e06"/>`;
          s += `<circle cx="540" cy="700" r="640" fill="url(#gHalo)" opacity=".35"/>`;
          s += badge;
          const pw = textW('FULL EPISODE', 54, 'Nunito', 1000, 3) + 150;
          s += `<rect x="${540 - pw / 2}" y="${292}" width="${pw}" height="92" rx="46" fill="#f2c23a" stroke="#2a1608" stroke-width="6"/>`;
          s += `<path d="M${540 - pw / 2 + 44} 314 l40 24 l-40 24z" fill="#2a1608"/>`;
          s += `<text x="${540 + 30}" y="356" text-anchor="middle" font-family="Nunito" font-weight="1000" font-size="54" letter-spacing="3" fill="#2a1608">FULL EPISODE</text>`;
          s += `<defs><clipPath id="tc"><rect x="60" y="430" width="960" height="540" rx="30"/></clipPath></defs>`;
          s += `<rect x="52" y="422" width="976" height="556" rx="36" fill="#fff7e2"/><image href="${thumb}" x="60" y="430" width="960" height="540" clip-path="url(#tc)" preserveAspectRatio="xMidYMid slice"/>`;
          s += txt(540, 1066, epTitle, { size: 62, max: 960, fill: '#fff7e6' });
          s += TB.word(540, 1200, sh.end[0], { size: 88, max: 960, fill: '#fff4c2' });
          s += TB.word(540, 1312, sh.end[1], { size: 104, max: 960 });
          s += `<text x="540" y="1410" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="42" letter-spacing="2" fill="#f3e2bb">LITTLE OAK · EPISODE ${ep}</text>`;
        }
        document.getElementById('stage').innerHTML = s;
        return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, [sh, kind, thumb, SPEC.episode || 1, SPEC.episodeTitle || 'Who Owns the Garden?']);
      await pg.waitForTimeout(150);
      const f = path.join(SD, `${sh.id}.${kind}.png`);
      await pg.locator('#wrap').screenshot({ path: f, omitBackground: true });
    }
    console.log('overlays', sh.id);
  }
  await br.close();
  if (errs.length) { console.log('page errors:\n' + [...new Set(errs)].join('\n')); process.exitCode = 1; }
}

(async () => {
  if (args.includes('--sheets')) return sheets();
  if (args.includes('--overlays')) return overlays();
  if (args.includes('--track')) return track();
  const W = +opt('workers', 4), queue = [...shorts];
  await Promise.all([...Array(Math.min(W, queue.length))].map(async (_, k) => { while (queue.length) await renderShort(queue.shift(), k); }));
})().catch(e => { console.error(e); process.exit(1); });
