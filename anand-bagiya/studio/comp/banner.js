// Song-cut title banner (transparent PNG, 1920x1080): song name + series line, lower-left third.
// node banner.js "<title>" "<subtitle>" out.png
const fs = require('fs');
const C = require('./lib/core');
const S = require('./lib/scene');

const [title, sub, out] = process.argv.slice(2);
const cv = C.createCanvas(C.W, C.H), ctx = cv.getContext('2d');
ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
ctx.font = '800 96px Baloo';
const tw = Math.max(ctx.measureText(title).width, 520);
const x = 90, y = C.H * 0.74;
const g = ctx.createLinearGradient(x, 0, x + tw + 260, 0);
g.addColorStop(0, 'rgba(30,70,20,0.82)'); g.addColorStop(1, 'rgba(30,70,20,0)');
ctx.fillStyle = g; C.roundRect(ctx, x - 30, y - 90, tw + 300, 200, 40); ctx.fill();
S.drawLogoMark(ctx, x + 52, y - 4, 52, 1);
S.outlinedText(ctx, title, x + 130, y - 22, 96, '#FFD23F', '#3a1405');
S.outlinedText(ctx, sub, x + 134, y + 56, 46, '#ffffff', '#1b3a1b', 'Baloo', '700');
fs.writeFileSync(out, cv.toBuffer('image/png'));
