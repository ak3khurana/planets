// YouTube thumbnail (1280x720) for an episode: node thumb.js <content.json> <out.png>
const fs = require('fs');
const C = require('./core');
const { W, H, createCanvas, shade, star, ellipse, rrect, text, measure, emoji } = C;
const { V, drawVeg, drawParrot, fillStroke } = require('./chars');
const BG = require('./bg');

const ep = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3];
const cv = createCanvas(W, H), ctx = cv.getContext('2d');
// high-contrast backdrop: pale veg on sky blue, green veg on sunny orange
const GREEN = ['bhindi', 'pattagobhi', 'matar', 'palak', 'kheera', 'shimla', 'karela', 'lauki', 'mirch'];
const col = ep.key === 'mooli' || ep.key === 'phoolgobhi' ? '#4fc3f7' : GREEN.includes(ep.key) ? (GREEN.indexOf(ep.key) % 2 ? '#29b6f6' : '#ff9800') : ep.color;

BG.burst(ctx, 1.3, col, { cx: 1350, cy: 560, speed: 0 });
// character
const v = V[ep.key];
const s = 760 / v.h;
ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
drawVeg(ctx, ep.key, { x: 1390, y: 1040, s, t: 0.4, pose: 'cheer', mouth: 0.75, blink: 0, look: [-0.3, 0] });
ctx.restore();
drawParrot(ctx, { x: 1780, y: 1030, s: 0.85, t: 0.2, mouth: 0.5, blink: 0, flip: true, perch: true, pose: 'cheer' });
// logo
ctx.save(); ctx.translate(70, 90);
rrect(ctx, 0, -55, 470, 110, 55); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = shade(col, -0.3); ctx.stroke();
star(ctx, 60, 0, 36, 16, 5); fillStroke(ctx, '#ffd740', '#c77800', 5);
text(ctx, 'सब्ज़ी सितारे', 270, 4, { size: 66, color: shade(col, -0.45), shadow: false });
ctx.restore();
// episode badge
ctx.save(); ctx.translate(W - 150, 120); ctx.rotate(0.12);
star(ctx, 0, 0, 120, 92, 14); fillStroke(ctx, '#ffeb3b', '#e65100', 8);
text(ctx, 'एपिसोड', 0, -26, { size: 40, color: '#bf360c', shadow: false });
text(ctx, String(ep.num), 0, 34, { size: 84, color: '#bf360c', shadow: false });
ctx.restore();
// big name
const name = ep.hi;
let size = 290;
while (measure(ctx, name, size) > 900 && size > 120) size -= 10;
text(ctx, name, 530, 420, { size, color: '#ffffff', stroke: shade(col, -0.6), strokeW: size * 0.14, shadowColor: 'rgba(0,0,0,0.45)' });
// title strip
const title = ep.title;
let ts = 78;
while (measure(ctx, title, ts) > 1060 && ts > 40) ts -= 2;
const tw = measure(ctx, title, ts) + 90;
ctx.save(); ctx.translate(560, 700); ctx.rotate(-0.025);
rrect(ctx, -tw / 2, -ts * 0.85, tw, ts * 1.7, 30); ctx.fillStyle = '#ffeb3b'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
text(ctx, title, 0, 6, { size: ts, color: '#3e2723', shadow: false });
ctx.restore();
// english chip + learning tags
ctx.save(); ctx.translate(560, 880);
const en = `${ep.en} in Hindi`;
const ew = measure(ctx, en, 56) + 70;
rrect(ctx, -ew / 2, -46, ew, 92, 46); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
text(ctx, en, 0, 4, { size: 56, color: '#ffffff', shadow: false });
ctx.restore();
['🎵', '🧠', '❓'].forEach((e, i) => { ellipse(ctx, 160 + i * 130, 1000, 52, 52); ctx.fillStyle = '#ffffff'; ctx.fill(); emoji(ctx, e, 160 + i * 130, 1000, 64); });

// downscale to 1280x720
const th = createCanvas(1280, 720);
th.getContext('2d').drawImage(cv, 0, 0, 1280, 720);
fs.writeFileSync(out, th.toBuffer('image/png'));
