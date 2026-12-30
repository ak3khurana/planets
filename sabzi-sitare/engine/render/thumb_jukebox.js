// Thumbnail for the all-songs compilation: node thumb_jukebox.js <out.png>
const fs = require('fs');
const path = require('path');
const C = require('./core');
const { W, H, createCanvas, shade, star, rrect, text, emoji } = C;
const { V, drawVeg, drawParrot, fillStroke } = require('./chars');
const BG = require('./bg');

const cdir = path.join(__dirname, '..', '..', 'content');
const eps = fs.readdirSync(cdir).filter(f => /^\d\d_.*\.json$/.test(f)).sort()
  .map(f => JSON.parse(fs.readFileSync(path.join(cdir, f), 'utf8')));
const cv = createCanvas(W, H), ctx = cv.getContext('2d');
BG.burst(ctx, 1.1, '#7e57c2', { cx: W / 2, cy: 520, speed: 0 });

// back row (smaller), front row (bigger): a crowd of all 20 vegetables
const back = eps.filter((_, i) => i % 2), front = eps.filter((_, i) => !(i % 2));
const row = (list, y, hgt, x0, x1, poseA) => list.forEach((e, i) => {
  const v = V[e.key];
  const x = x0 + (x1 - x0) * (i + 0.5) / list.length;
  drawVeg(ctx, e.key, { x, y, s: hgt / v.h, t: 0.3 + i * 0.7, pose: i % 2 ? poseA : 'cheer', mouth: 0.6, blink: 0, beat: i * 0.25, flip: x > W / 2 });
});
ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
row(back, 840, 250, 40, W - 40, 'wave');
row(front, 1075, 330, -20, W + 20, 'dance');
ctx.restore();

// title
text(ctx, 'सारे गाने!', W / 2, 330, { size: 250, color: '#ffffff', stroke: '#311b92', strokeW: 36, shadowColor: 'rgba(0,0,0,0.45)' });
ctx.save(); ctx.translate(W / 2, 520); ctx.rotate(-0.02);
rrect(ctx, -560, -62, 1120, 124, 40); ctx.fillStyle = '#ffeb3b'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
text(ctx, 'सब्ज़ियों के 20 गाने – एक साथ 🎵', 0, 6, { size: 76, color: '#3e2723', shadow: false });
ctx.restore();
// logo
ctx.save(); ctx.translate(60, 80);
rrect(ctx, 0, -52, 450, 104, 52); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#4527a0'; ctx.stroke();
star(ctx, 58, 0, 34, 15, 5); fillStroke(ctx, '#ffd740', '#c77800', 5);
text(ctx, 'सब्ज़ी सितारे', 258, 4, { size: 62, color: '#311b92', shadow: false });
ctx.restore();
// badge
ctx.save(); ctx.translate(W - 160, 130); ctx.rotate(0.12);
star(ctx, 0, 0, 130, 100, 14); fillStroke(ctx, '#ff4081', '#ffffff', 8);
text(ctx, '20', 0, -14, { size: 110, color: '#ffffff', shadow: false });
text(ctx, 'गाने', 0, 62, { size: 52, color: '#ffffff', shadow: false });
ctx.restore();
drawParrot(ctx, { x: 250, y: 600, s: 0.9, t: 0.2, mouth: 0.6, blink: 0, pose: 'cheer' });
emoji(ctx, '🎤', 1640, 480, 120);

const th = createCanvas(1280, 720);
th.getContext('2d').drawImage(cv, 0, 0, 1280, 720);
fs.writeFileSync(process.argv[2], th.toBuffer('image/png'));
