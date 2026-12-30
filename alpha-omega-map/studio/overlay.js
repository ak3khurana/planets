// Render the graphics layer of a scene as a transparent 1080p video: node overlay.js <scene> <out.mov>
// Frames with nothing on screen reuse one empty PNG, so this is quick.
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const { open } = require('./browser');
(async () => {
  const [id, out] = process.argv.slice(2);
  const { page, close } = await open({ w: 320, h: 180, msaa: 0 });
  const info = await page.evaluate((id) => window.api.scene(id), id);
  const N = Math.ceil(info.dur * 24);
  const empty = 'cache/empty_1080.png';
  if (!fs.existsSync(empty)) execSync(`ffmpeg -y -loglevel error -f lavfi -i color=c=black@0.0:s=1920x1080,format=rgba -frames:v 1 ${empty}`);
  const blank = fs.readFileSync(empty);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'png', '-i', '-',
    '-c:v', 'qtrle', '-pix_fmt', 'argb', '-r', '24', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  let used = 0;
  for (let f = 0; f < N; f++) {
    const url = await page.evaluate((t) => window.api.overlay(t), f / 24);
    const buf = url ? Buffer.from(url.split(',')[1], 'base64') : blank;
    if (url) used++;
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await close();
  console.log('overlay', out, N, 'frames,', used, 'with graphics');
})();
