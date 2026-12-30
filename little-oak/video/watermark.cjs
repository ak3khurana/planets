// The "Virtue Valley" watermark: a small emblem (a sun rising over two green hills, with a sprout) and the
// name in the show's display face, drawn as SVG and saved as transparent PNGs in build/brand/.
//   wm_episode.png  for the 16:9 episode (bottom-right corner, added by render.cjs while encoding)
//   wm_short.png    for the vertical Shorts (top-right of the picture, added by lib/shorts.py)
//   wm_preview.png  a large copy on a dark and a light background, to check the design
//
// usage: node watermark.cjs        (needs the :8765 static server rooted at video/, for the fonts)
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const OUT = path.join(__dirname, 'build', 'brand');
fs.mkdirSync(OUT, { recursive: true });
const INK = '#3b2412', CREAM = '#fff7e6';

// one mark in a 620 x 140 box; `alpha` is the overall opacity of the watermark
function mark(alpha = 1) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 140" width="100%" height="100%">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset="1" stop-color="#ffd07a"/></linearGradient>
    <clipPath id="disc"><circle cx="70" cy="70" r="54"/></clipPath>
  </defs>
  <g opacity="${alpha}">
    <circle cx="70" cy="70" r="61" fill="${INK}"/>
    <circle cx="70" cy="70" r="57" fill="${CREAM}"/>
    <g clip-path="url(#disc)">
      <rect x="0" y="0" width="140" height="140" fill="url(#sky)"/>
      <circle cx="70" cy="80" r="26" fill="#ffad3b"/>
      <g stroke="#ffad3b" stroke-width="5" stroke-linecap="round">
        <path d="M70 40 V30"/><path d="M42 52 L35 45"/><path d="M98 52 L105 45"/>
      </g>
      <path d="M-4 96 C 22 70, 48 72, 74 92 C 92 80, 118 70, 146 88 V150 H-4 Z" fill="#8cc152" stroke="${INK}" stroke-width="3"/>
      <path d="M-4 112 C 30 92, 70 92, 98 106 C 116 98, 132 98, 146 104 V150 H-4 Z" fill="#5b9a37" stroke="${INK}" stroke-width="3"/>
      <path d="M70 99 V84" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M70 88 C 60 88, 55 81, 56 75 C 64 75, 70 80, 70 88 Z" fill="#a8d86a" stroke="${INK}" stroke-width="2.6"/>
      <path d="M70 85 C 79 85, 85 78, 84 71 C 76 71, 70 77, 70 85 Z" fill="#a8d86a" stroke="${INK}" stroke-width="2.6"/>
    </g>
    <text x="146" y="92" font-family="Fraunces" font-weight="800" font-size="66" letter-spacing="1"
          fill="${CREAM}" stroke="${INK}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">Virtue Valley</text>
  </g>
</svg>`;
}

(async () => {
  const br = await chromium.launch();
  const pg = await br.newPage({ deviceScaleFactor: 1 });
  await pg.goto('http://127.0.0.1:8765/engine/fonts/FONTS.md');     // same origin as the fonts (no CORS on the dev server)
  const shot = async (file, w, body, bg = 'transparent') => {
    const h = Math.round(w * 140 / 620);
    await pg.setViewportSize({ width: w, height: h });
    await pg.setContent(`<!doctype html><html><head><link rel="stylesheet" href="http://127.0.0.1:8765/engine/fonts/local.css">
      <style>html,body{margin:0;background:${bg}}div{width:${w}px;height:${h}px}</style></head><body><div>${body}</div></body></html>`);
    const ok = await pg.evaluate(async () => { await document.fonts.load('800 66px Fraunces'); await document.fonts.ready; return document.fonts.check('800 66px Fraunces'); });
    if (!ok) throw new Error('Fraunces did not load: is the :8765 server running?');
    await pg.screenshot({ path: path.join(OUT, file), omitBackground: bg === 'transparent' });
    console.log('wrote', path.join('build', 'brand', file), `${w}x${h}`);
  };
  await shot('wm_episode.png', 300, mark(.82));
  await shot('wm_short.png', 270, mark(.86));
  // preview: the mark at full size on dark and light grounds
  await pg.setViewportSize({ width: 1300, height: 340 });
  await pg.setContent(`<!doctype html><html><head><link rel="stylesheet" href="http://127.0.0.1:8765/engine/fonts/local.css">
    <style>html,body{margin:0}div{display:inline-block;width:620px;height:140px;padding:15px}</style></head><body>
    <div style="background:#2d4a22">${mark()}</div><div style="background:#f5e9c8">${mark()}</div>
    <div style="background:#6a8fb5">${mark(.82)}</div><div style="background:#c9a36a">${mark(.82)}</div></body></html>`);
  await pg.evaluate(async () => { await document.fonts.load('800 66px Fraunces'); await document.fonts.ready; });
  await pg.screenshot({ path: path.join(OUT, 'wm_preview.png') });
  console.log('wrote build/brand/wm_preview.png');
  await br.close();
})();
