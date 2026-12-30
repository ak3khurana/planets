// Render frames [f0, f1) of an episode scene to an H.264 file: node render.js <scene> <f0> <f1> <out.mp4> [w h]
const { spawn } = require('child_process');
const { open } = require('./browser');
(async () => {
  const [id, f0s, f1s, out, ws, hs] = process.argv.slice(2);
  const w = +(ws || 1280), h = +(hs || 720);
  const { page, close } = await open({ w, h, msaa: 4 });
  const info = await page.evaluate((id) => window.api.scene(id), id);
  const f0 = +f0s, f1 = Math.min(+f1s, Math.ceil(info.dur * 24));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '24', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const url = await page.evaluate((t) => window.api.frame(t, 0.95), f / 24);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 48 === 0) console.log(`${id} ${f}/${f1} ${((Date.now() - t0) / 1000 / Math.max(1, f - f0)).toFixed(2)} s/frame`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await close();
  console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
