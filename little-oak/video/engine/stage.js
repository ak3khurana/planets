// Stage: plate rasterization, frame composition, and the render hook used by render.cjs.
'use strict';
const PLATE = {};      // name -> {url, box}
const PLATE_DEFS = {}; // name -> {box:{x,y,w,h}, k, draw:()=>svg}
let FONTCSS = '';

function definePlate(name, box, draw, k = 1.5) { PLATE_DEFS[name] = { box, draw, k }; }
// place a rasterized plate in world coordinates
function P(name, extra = '') {
  const p = PLATE[name]; if (!p) throw new Error('plate not ready: ' + name);
  return `<image href="${p.url}" x="${p.box.x}" y="${p.box.y}" width="${p.box.w}" height="${p.box.h}" preserveAspectRatio="none"${extra ? ' ' + extra : ''}/>`;
}

async function loadFontsInline() {
  const files = [['Fraunces', 'Fraunces.woff2', '100 900', 'normal'], ['Nunito', 'Nunito.woff2', '200 1000', 'normal'], ['Caveat', 'Caveat.woff2', '400 700', 'normal'], ['Patrick Hand', 'PatrickHand-400.woff2', '400', 'normal'], ['IM Fell English', 'IMFellEnglish-400.woff2', '400', 'normal'], ['IM Fell English', 'IMFellEnglish-400i.woff2', '400', 'italic'], ['GFS Didot', 'GFSDidot-greek.woff2', '400', 'normal', 'U+0370-03FF'], ['GFS Didot', 'GFSDidot-greekext.woff2', '400', 'normal', 'U+1F00-1FFF']];
  const parts = [];
  for (const [fam, file, wt, st, ur] of files) {
    const buf = await (await fetch('fonts/' + file)).arrayBuffer();
    let bin = ''; const u8 = new Uint8Array(buf); for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    parts.push(`@font-face{font-family:'${fam}';font-style:${st};font-weight:${wt};src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2')${ur ? ';unicode-range:' + ur : ''}}`);
  }
  FONTCSS = parts.join('\n');
}

async function rasterize(name) {
  const d = PLATE_DEFS[name], b = d.box, k = d.k;
  _uid = 0;
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(b.w * k)}" height="${Math.round(b.h * k)}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}"><style>${FONTCSS} *{stroke-linejoin:round;stroke-linecap:round}</style><defs>${CH.defs()}${CH.defs2 ? CH.defs2() : ""}${FX.defs()}${typeof PROP !== "undefined" ? PROP.defs() : ""}${EXTRA_DEFS.map(f => f()).join("")}</defs>${d.draw()}</svg>`;
  const url = URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml' }));
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas'); c.width = Math.round(b.w * k); c.height = Math.round(b.h * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const purl = URL.createObjectURL(blob);
  const im2 = new Image(); im2.src = purl; await im2.decode();
  PLATE[name] = { url: purl, box: b, img: im2 };
}

// load every face up front: canvas text measurement (textW) needs the real fonts, not fallbacks
async function preloadFonts() {
  const faces = ['900 40px "Fraunces"', '800 40px "Fraunces"', '600 40px "Fraunces"', '400 40px "Fraunces"', '1000 40px "Nunito"', '900 40px "Nunito"', '800 40px "Nunito"', '700 40px "Nunito"', '400 40px "Nunito"',
    '700 40px "Caveat"', '400 40px "Caveat"', '400 40px "Patrick Hand"', '400 40px "IM Fell English"', 'italic 400 40px "IM Fell English"', '400 40px "GFS Didot"'];
  await Promise.all(faces.map(f => document.fonts.load(f, f.includes('Didot') ? 'οἶκος' : 'Aa')));
  await document.fonts.ready;
}
async function boot(tlUrl, only) {
  await preloadFonts();
  await loadFontsInline();
  if (tlUrl) TL = await (await fetch(tlUrl)).json();
  document.getElementById('defs').innerHTML = CH.defs() + (CH.defs2 ? CH.defs2() : "") + FX.defs() + (typeof PROP !== "undefined" ? PROP.defs() : "") + EXTRA_DEFS.map(f => f()).join("");
  const names = only ? only.filter(n => PLATE_DEFS[n]) : Object.keys(PLATE_DEFS);
  for (const n of names) await rasterize(n);
  // warm the compositor with every plate once so first use doesn't hitch
  const st = document.getElementById('stage');
  st.innerHTML = names.map(n => P(n, 'opacity="0.01"')).join('');
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return { plates: names.length, total: TL ? TL.total : 0 };
}

// Series style, applied to every frame of every episode (see STANDARDS.md):
//  - WARM_GRADE: a gentle warm grade that trims saturation a little (calmer, warmer picture);
//  - EPISODE.style = { grade, cta, ctaDur }: an episode may replace the grade, and sets `cta` (seconds) for the
//    grown-ups' Like/Subscribe/Share reminder (FX.cta). Shorts and stills set NO_CTA = true.
// Style 2 is matched to the brightness and clarity of the original style-1 Episode 1 (the user's bar): its grade
// deepens the darks a little and adds colour, and its paper grain is lighter (measured on Ep1/Ep2 stills, style 1
// vs style 2: mean brightness, shadow depth, contrast and colourfulness).
const WARM_GRADE = STYLE_V2 ? 'saturate(1.08) contrast(1.12) brightness(0.99) sepia(0.02)' : 'saturate(0.95) sepia(0.035)';
let NO_CTA = false;
let GRADE = '';
function renderFrame(t) {
  _uid = 0;
  const out = EPISODE.frame(t), st = EPISODE.style || {};
  let svg = out.svg;
  if (!NO_CTA && typeof st.cta === 'number') svg += FX.cta(t, st.cta, st.ctaDur || 7);
  document.getElementById('stage').innerHTML = svg;
  const g = [st.grade === undefined ? WARM_GRADE : st.grade, out.grade || ''].join(' ').trim();
  if (g !== GRADE) { document.getElementById('stage').style.filter = g; GRADE = g; }
  document.getElementById('grain').style.opacity = out.grain === undefined ? (STYLE_V2 ? .2 : .32) : out.grain;
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
}
