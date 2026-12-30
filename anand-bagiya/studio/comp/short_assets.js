// Stills for the vertical Shorts and the channel, drawn with the film's own fonts, colours and logo:
// the phone frame (title band + brand band), caption lines, verse panels, count-along numbers, the end tag,
// and the channel's profile picture and banner.
// usage: node short_assets.js items.json        (each item: {kind, out, ...})
const fs = require('fs');
const C = require('./lib/core');
const S = require('./lib/scene');

const SW = 1080, SH = 1920, VY = 240, VH = 1440;
const INK = '#2a1a0a';

function greedy(ctx, para, maxW) {
  const out = [];
  let line = '';
  for (const w of para.split(/[ \t]+/).filter(Boolean)) {
    const tryLine = line ? line + ' ' + w : w;
    if (line && ctx.measureText(tryLine).width > maxW) { out.push(line); line = w; } else line = tryLine;
  }
  if (line) out.push(line);
  return out;
}

function wrap(ctx, text, maxW) {
  // as few lines as fit in maxW, then as even as possible: no single word left alone on the last line.
  // A dash stays with the word before it.
  const out = [];
  for (const para of String(text).replace(/ ([—–])/g, '\u00a0$1').split('\n')) {
    const n = greedy(ctx, para, maxW).length;
    let lo = maxW * 0.4, hi = maxW;
    if (n > 1) for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2; if (greedy(ctx, para, mid).length > n) lo = mid; else hi = mid; }
    out.push(...greedy(ctx, para, n > 1 ? hi : maxW));
  }
  return out;
}

function outlined(ctx, text, x, y, size, fill, stroke, font, weight, lw) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

function frame(it) {
  // the phone canvas: deep garden green, a title band on top, the brand band below the picture
  const cv = C.createCanvas(SW, SH), ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, SH);
  g.addColorStop(0, '#123d24'); g.addColorStop(0.5, '#0d2e1b'); g.addColorStop(1, '#123d24');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  // soft leaf dots
  for (let i = 0; i < 70; i++) {
    const x = C.hash(i * 7.1) * SW, y = C.hash(i * 3.3 + 1) * SH, r = 6 + C.hash(i * 1.7) * 18;
    ctx.fillStyle = `rgba(124,179,66,${0.05 + 0.06 * C.hash(i * 9.9)})`;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, C.hash(i) * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 38px Baloo'; ctx.fillStyle = '#CDEAC0';
  ctx.fillText(it.series, SW / 2, 62);
  ctx.font = '800 76px Baloo';
  const lines = wrap(ctx, it.title, SW - 120).slice(0, 2);
  const size = lines.length > 1 ? 64 : 80;
  const y0 = lines.length > 1 ? 128 : 160;
  lines.forEach((l, i) => outlined(ctx, l, SW / 2, y0 + i * size * 1.05, size, S.BRAND.sun, INK, 'Baloo', '800', 0.14));
  // brand band
  S.drawLogoMark(ctx, 120, VY + VH + 120, 62, 1);
  ctx.textAlign = 'left';
  ctx.font = '800 60px Baloo'; ctx.fillStyle = '#FFF8E7'; ctx.fillText(it.channel, 205, VY + VH + 104);
  ctx.font = '700 34px Baloo'; ctx.fillStyle = '#CDEAC0'; ctx.fillText(it.sub, 207, VY + VH + 162);
  return cv;
}

function caption(it) {
  const cv = C.createCanvas(SW, 300), ctx = cv.getContext('2d');
  let size = 66;
  ctx.font = `800 ${size}px Mukta`;
  let lines = wrap(ctx, it.text, it.maxW || 860);
  if (lines.length > 2) { size = 56; ctx.font = `800 ${size}px Mukta`; lines = wrap(ctx, it.text, it.maxW || 860); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lh = size * 1.22, top = 150 - (lines.length - 1) * lh / 2;
  lines.forEach((l, i) => outlined(ctx, l, it.cx || 510, top + i * lh, size, '#FFFFFF', '#141414', 'Mukta', '800', 0.2));
  return cv;
}

function verse(it) {
  const probe = C.createCanvas(10, 10).getContext('2d');
  const size = 54;
  probe.font = `800 ${size}px Baloo`;
  const lines = wrap(probe, it.text, 860);
  const wmax = Math.max(...lines.map((l) => probe.measureText(l).width), 400);
  const bw = Math.min(SW - 60, wmax + 100), bh = lines.length * size * 1.28 + (it.ref ? 70 : 34) + 24;
  const cv = C.createCanvas(Math.ceil(bw + 20), Math.ceil(bh + 20)), ctx = cv.getContext('2d');
  C.roundRect(ctx, 10, 10, bw, bh, 28);
  const g = ctx.createLinearGradient(0, 10, 0, 10 + bh);
  g.addColorStop(0, 'rgba(255,248,231,0.96)'); g.addColorStop(1, 'rgba(250,232,196,0.96)');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = S.BRAND.sun; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  lines.forEach((l, i) => { ctx.fillStyle = '#3a2410'; ctx.font = `800 ${size}px Baloo`; ctx.fillText(l, 10 + bw / 2, 38 + i * size * 1.28); });
  if (it.ref) { ctx.fillStyle = S.BRAND.leaf; ctx.font = '700 40px Baloo'; ctx.fillText('— ' + it.ref, 10 + bw / 2, 44 + lines.length * size * 1.28); }
  return cv;
}

function big(it) {
  // a count-along number: the Hindi numeral, and the same number in digits beneath it when given
  const size = it.size || 150;
  const probe = C.createCanvas(10, 10).getContext('2d');
  probe.font = `800 ${size}px Baloo`;
  const w = probe.measureText(it.text).width;
  const hgt = it.sub ? size * 2.3 : size * 1.6;
  const cv = C.createCanvas(Math.ceil(w + size * 0.6), Math.ceil(hgt)), ctx = cv.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const y = it.sub ? size * 0.75 : cv.height / 2;
  outlined(ctx, it.text, cv.width / 2, y, size, it.color || S.BRAND.sun, '#3a2410', 'Baloo', '800', 0.14);
  if (it.sub) outlined(ctx, it.sub, cv.width / 2, y + size * 0.82, size * 0.5, '#FFF8E7', '#3a2410', 'Baloo', '800', 0.16);
  return cv;
}

async function endTag(it) {
  // over the picture area: dim the film, show the episode's thumbnail with a play button and "watch the full story"
  const cv = C.createCanvas(SW, VH), ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgba(8,24,14,0.62)'; ctx.fillRect(0, 0, SW, VH);
  const img = await C.loadImage(it.thumb);
  const tw = 900, th = tw * img.height / img.width, tx = (SW - tw) / 2, ty = 300;
  ctx.save(); C.roundRect(ctx, tx, ty, tw, th, 30); ctx.clip(); ctx.drawImage(img, tx, ty, tw, th); ctx.restore();
  C.roundRect(ctx, tx, ty, tw, th, 30); ctx.lineWidth = 8; ctx.strokeStyle = '#FFF8E7'; ctx.stroke();
  // play button
  const px = SW / 2, py = ty + th / 2;
  ctx.fillStyle = 'rgba(220,40,40,0.92)'; C.roundRect(ctx, px - 90, py - 62, 180, 124, 34); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px - 26, py - 36); ctx.lineTo(px + 40, py); ctx.lineTo(px - 26, py + 36); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  outlined(ctx, it.line1, SW / 2, 160, 84, S.BRAND.sun, INK, 'Baloo', '800', 0.14);
  outlined(ctx, it.title, SW / 2, ty + th + 90, 62, '#FFFFFF', INK, 'Baloo', '800', 0.14);
  ctx.font = '700 40px Baloo'; ctx.fillStyle = '#CDEAC0'; ctx.fillText(it.line3, SW / 2, ty + th + 170);
  return cv;
}

function avatar(it) {
  // 800 x 800; YouTube shows it as a circle
  const cv = C.createCanvas(800, 800), ctx = cv.getContext('2d');
  ctx.fillStyle = '#FFF8E7'; ctx.fillRect(0, 0, 800, 800);
  S.drawLogoMark(ctx, 400, 400, 372, 1);
  return cv;
}

async function banner(it) {
  // 2560 x 1440.  Every device shows the centre 1546 x 423 (y 508..931); desktops show the full width of that strip.
  const cv = C.createCanvas(2560, 1440), ctx = cv.getContext('2d');
  const img = await C.loadImage(it.bg);
  const k = 2944 / img.width;               // 2944 x 1656, faces in the strip every device shows
  ctx.drawImage(img, -192, -216, img.width * k, img.height * k);
  const cx = 1280, cy = 719;
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 520);
  g.addColorStop(0, 'rgba(20,40,24,0.55)'); g.addColorStop(1, 'rgba(20,40,24,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 600, cy - 300, 1200, 600);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  outlined(ctx, it.title, cx, cy - 40, 170, S.BRAND.sun, INK, 'Baloo', '800', 0.13);
  outlined(ctx, it.tagline, cx, cy + 105, 64, '#FFFFFF', INK, 'Baloo', '800', 0.16);
  return cv;
}

async function main() {
  const items = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const it of items) {
    const cv = it.kind === 'frame' ? frame(it) : it.kind === 'cap' ? caption(it) : it.kind === 'verse' ? verse(it)
      : it.kind === 'big' ? big(it) : it.kind === 'avatar' ? avatar(it) : it.kind === 'banner' ? await banner(it) : await endTag(it);
    fs.writeFileSync(it.out, cv.toBuffer('image/png'));
  }
  console.log('assets', items.length);
}
main().catch((e) => { console.error(e); process.exit(1); });
