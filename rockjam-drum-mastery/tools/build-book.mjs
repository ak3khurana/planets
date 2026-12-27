// Builds the PDF course book: node tools/build-book.mjs
// Pass 1 renders with hidden page markers to find where each chapter starts;
// pass 2 renders the final body with real page numbers in the contents;
// tools/finish_pdf.py then joins the cover, adds bookmarks and metadata.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import { loadDM, ROOT, structure, chapLabel, chapTitle, tempoUnit } from './load-dm.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const DM = loadDM();
const N = DM.notation;
const esc = DM.md.esc;
const inline = DM.md.inline;
const { front, parts } = structure(DM);
const BOOK = path.join(ROOT, 'book');
const OUT = path.join(ROOT, 'dist');
const TMP = path.join(BOOK, 'build');
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const TITLE = 'Skillful Praise';
const SUB = 'The complete drum course for the RockJam RJTTED02';

/* ------------------------------ pieces ------------------------------ */
function exercise(id, kind) {
  const p = DM.P[id];
  if (!p) return '';
  const r = kind === 'grid' ? N.grid(p) : N.render(p, { maxWidth: 500 });
  // print short examples larger: up to 1.28x, never wider than the text block
  const w = Math.min(640, Math.round(r.width * (kind === 'grid' ? 1.1 : 1.28)));
  const svg = r.svg.replace('<svg ', `<svg style="width:${w}px" `);
  const bpm = p.bpm ? `${p.bpm[0]}–${p.bpm[1]} BPM (${tempoUnit(DM, p)})` : '';
  return `<div class="ex">
    <div class="ex-h"><span class="id">${esc(p.id)}</span><span class="t">${esc(p.title)}</span><span class="m">${esc(p.ts)} · ${bpm}</span></div>
    <div class="nt">${svg}</div>
    ${p.tip && kind !== 'grid' ? `<p class="tip">${inline(p.tip)}</p>` : ''}
    <div class="log"><span>Tempo log</span><i></i><i></i><i></i><i></i><i></i><span class="ok">Mastered ☐</span></div>
  </div>`;
}
function figure(name, fig) {
  if (fig.kind === 'table') {
    const long = fig.rows.length > 14;
    return `<div class="tfig${long ? ' long' : ''}">${fig.caption ? `<div class="cap">${esc(fig.caption)}</div>` : ''}${DM.html.tableHTML(fig.head, fig.rows, fig.widths, 'fig-table' + (name.startsWith('wb-') ? ' wb' : ''))}</div>`;
  }
  return null;
}
const body = (md) => DM.html.blocksToHTML(DM.md.parse(md), { pattern: exercise, figure });

function chapter(c, mark) {
  const checks = (c.checks || []).length
    ? `<div class="mastery"><h3>Mastery checklist</h3><p class="note">Tick an item only when it meets the mastery standard — three in a row, relaxed, counting aloud, with the click — and again the next day.</p><ul class="checklist">${c.checks.map((t) => `<li><span class="box"></span>${inline(t)}<span class="date">date ________</span></li>`).join('')}</ul></div>`
    : '';
  return `<section class="chap" id="${c.id}">${mark ? `<span class="mk">@@${c.id}@@</span>` : ''}
    <div class="opener">
      <div class="kick">${esc(chapLabel(c))}${c.level != null ? ` · Level ${c.level}` : ''}</div>
      <h1>${esc(chapTitle(c))}</h1>
      ${c.summary ? `<p class="lead">${esc(c.summary)}</p>` : ''}
    </div>
    ${body(c.md)}
    ${checks}
  </section>`;
}

function partPage(p, mark) {
  return `<section class="part" id="part-${esc(p.roman || 'app')}">${mark ? `<span class="mk">@@part-${p.roman || 'app'}@@</span>` : ''}
    <div class="pnum">${p.roman ? 'Part ' + p.roman : ''}</div>
    <h1>${esc(p.title)}</h1>
    ${p.levelInfo ? `<div class="plev">Level ${p.levelInfo.n} · ${esc(p.levelInfo.name)} · about ${esc(p.levelInfo.span)}</div>` : ''}
    <p class="pblurb">${esc(p.blurb)}</p>
    <ol class="plist">${p.chapters.map((c) => `<li><b>${esc(chapLabel(c))}</b> ${esc(chapTitle(c))}</li>`).join('')}</ol>
  </section>`;
}

function toc(pages) {
  const n = (id) => `<span class="pg">${pages ? pages[id] || '' : '000'}</span>`;
  let h = `<section class="toc"><h1>Contents</h1><div class="tocl">`;
  h += `<div class="tl"><span class="tt">About this book</span>${n('about')}</div>`;
  for (const c of front) h += `<div class="tl"><span class="tt">${esc(chapTitle(c))}</span>${n(c.id)}</div>`;
  for (const p of parts) {
    h += `<div class="tp"><span class="tt">${p.roman ? 'Part ' + p.roman + ' · ' : ''}${esc(p.title)}</span>${n('part-' + (p.roman || 'app'))}</div>`;
    for (const c of p.chapters) h += `<div class="tl"><span class="tt"><b>${c.id.startsWith('a') ? c.id.slice(1) : +c.id.slice(1)}</b>${esc(chapTitle(c))}</span>${n(c.id)}</div>`;
  }
  return h + '</div></section>';
}

function about(mark) {
  return `<section class="about">${mark ? '<span class="mk">@@about@@</span>' : ''}
  <h1>About this book</h1>
  <p class="lead">${esc(SUB)} — from your very first stroke to playing with mastery in church, in concert, at home and wherever you are called to serve.</p>
  <h2>What is in it</h2>
  <ul>
    <li><b>${DM.course.length - 1} chapters</b> in seven parts, arranged as six levels (0 to 5), each with exercises, practice tips and a mastery checklist.</li>
    <li><b>${DM.patterns.length} exercises</b> in standard drum notation, with counting, sticking and a tempo range — every one of them playable in the web app by its ID.</li>
    <li><b>All 40 international drum rudiments</b>, a hymn tempo-and-feel reference, hand signals, troubleshooting, a glossary, a 52-week roadmap, level exams and workbook pages.</li>
  </ul>
  <h2>Using the book with the web app</h2>
  <p>Open <kbd>app/index.html</kbd> in Chrome, Edge, Firefox or Safari (on a computer, tablet or phone). Every exercise in this book carries an ID such as <kbd>L2-08</kbd>. Type the ID in the app’s Player search to hear it, watch a cursor move through the notation, slow it down, mute the parts you play yourself, and raise the tempo step by step. Connect the RJTTED02 to a computer by USB, and the app’s Timing lab can measure your real strokes.</p>
  <h2>A note on your kit</h2>
  <p>This course was written for the RJTTED02’s five velocity-sensitive pads (snare, two toms, crash and hi-hat), its kick and hi-hat pedals, its built-in kits, demo songs, metronome and recorder. The maker’s guide numbers the pads 1 — open/close hi-hat, 2 — snare, 3 — low tom, 4 — crash, 5 — mid tom; the hi-hat plays open unless the hi-hat pedal is pressed. To learn which pad is which on your own unit, without needing to recognise the sounds, use the web app’s Pad finder (Chapter 2). Keep the guide that came in the box.</p>
  <h2>Notes</h2>
  <p class="small">Scripture quotations are from the King James Version. Hymn titles and tune names refer to public-domain hymns; tempos are typical ranges, not rules — always follow your pastor, music director and congregation. RockJam is a trademark of its owner; this independent course is not affiliated with or endorsed by the manufacturer. Hearing is precious: keep the volume moderate, and take breaks.</p>
  <blockquote class="scripture"><p>Sing unto him a new song; play skilfully with a loud noise.</p><cite>Psalm 33:3 (KJV)</cite></blockquote>
</section>`;
}

/* ------------------------------ styles ------------------------------ */
const CSS = `
@import url('../fonts/fonts.css');
@page{size:Letter;margin:0.72in 0.8in 0.78in 0.8in}
:root{--ink:#1d1e21;--muted:#5d5f66;--acc:#d9531a;--line:#d9d6cf;--panel:#f4f2ee}
*{box-sizing:border-box}
html{font-size:10.4pt}
body{margin:0;font-family:'Source Serif 4',Georgia,serif;color:var(--ink);line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact;hyphens:auto}
h1,h2,h3,h4,.kick,.pnum,.ex-h,table,figcaption,.cap,kbd,.log,.plev,.toc,.callout b,cite{font-family:'Barlow Condensed','Barlow',Arial,sans-serif}
h1{font-size:30pt;line-height:1.04;margin:0 0 10pt;font-weight:700}
h2{font-size:16pt;font-weight:700;margin:18pt 0 5pt;break-after:avoid;line-height:1.12}
h3{font-size:12.5pt;font-weight:700;margin:12pt 0 4pt;break-after:avoid}
h4{font-size:11pt;font-weight:600;margin:10pt 0 3pt;break-after:avoid}
p{margin:0 0 7pt;orphans:3;widows:3}
ul,ol{margin:0 0 8pt;padding-left:18pt}
li{margin:0 0 3pt}
b,strong{font-weight:700}
kbd{font-family:'Barlow',Arial,sans-serif;font-weight:600;font-size:8pt;border:0.6pt solid #b8b5ae;border-bottom-width:1.2pt;border-radius:3pt;padding:0 3pt;background:#faf9f6;white-space:nowrap}
.small{font-size:9pt;color:var(--muted)}
.note{font-size:9pt;color:var(--muted)}
.mk{position:absolute;font-size:2px;color:#fff}
section{position:relative}
.chap,.part,.toc,.about{break-before:page}
.opener{margin:0 0 14pt;padding-bottom:10pt;border-bottom:1.2pt solid var(--ink)}
.kick{color:var(--acc);font-weight:700;font-size:11pt;margin-bottom:4pt}
.lead{font-size:12pt;color:#3a3c41;font-style:italic;margin:0}
.about .lead{margin-bottom:10pt}
.part{padding-top:2.1in}
.part .pnum{color:var(--acc);font-size:16pt;font-weight:700}
.part h1{font-size:44pt;margin:2pt 0 8pt}
.plev{font-size:12pt;font-weight:600;color:var(--muted);margin-bottom:10pt}
.pblurb{font-size:12.5pt;max-width:5in;border-left:3pt solid var(--acc);padding-left:10pt}
.plist{margin-top:20pt;padding:0;list-style:none;columns:1}
.plist li{font-size:11pt;padding:4pt 0;border-bottom:0.5pt solid var(--line)}
.plist b{font-family:'Barlow Condensed',sans-serif;color:var(--acc);display:inline-block;width:1.1in}
.toc h1{margin-bottom:12pt}
.tocl{font-size:10.5pt}
.tl,.tp{display:flex;align-items:baseline;gap:6pt}
.tl{padding:1.6pt 0 1.6pt 12pt}
.tl .tt b{display:inline-block;width:20pt;color:var(--acc)}
.tp{font-weight:700;font-size:12pt;margin-top:8pt;padding-top:3pt}
.tt{flex:none;max-width:80%}
.tl::after,.tp::after{content:'';order:1;flex:1;border-bottom:0.8pt dotted #a9a6a0;transform:translateY(-3pt)}
.pg{order:2;flex:none;width:26pt;text-align:right;font-variant-numeric:tabular-nums}
.ex{border:0.8pt solid var(--line);border-radius:5pt;margin:8pt 0 10pt;padding:6pt 9pt 5pt;break-inside:avoid}
.ex-h{display:flex;gap:7pt;align-items:baseline;border-bottom:0.5pt solid var(--line);padding-bottom:3pt}
.ex-h .id{color:var(--acc);font-weight:700;font-size:10.5pt}
.ex-h .t{font-weight:700;font-size:11.5pt}
.ex-h .m{margin-left:auto;color:var(--muted);font-size:9pt;white-space:nowrap}
.nt{color:#111;padding:4pt 0 0}
.nt svg{display:block;margin:0 auto;max-width:100%;height:auto}
.tip{font-size:9.2pt;color:#3d3f44;margin:2pt 0 3pt}
.log{display:flex;gap:6pt;align-items:center;font-size:8.5pt;color:var(--muted)}
.log i{flex:1;border-bottom:0.6pt solid #b8b5ae;height:10pt}
.log .ok{margin-left:6pt}
figure{margin:10pt 0 12pt;text-align:center;break-inside:avoid}
figure svg{max-width:100%;height:auto}
figure.fig-kitmap svg{max-width:4.6in}
figcaption,.cap{font-size:9pt;color:var(--muted);margin-top:4pt}
.cap{text-align:left;font-weight:600;margin:0 0 3pt}
.tfig{margin:8pt 0 12pt}
.tfig:not(.long){break-inside:avoid}
table{width:100%;border-collapse:collapse;font-family:'Barlow',Arial,sans-serif;font-size:8.6pt;line-height:1.32;margin:6pt 0 10pt}
th{background:#ebe8e2;text-align:left;font-weight:700;padding:3.5pt 5pt;border-bottom:1pt solid #9b978f}
td{padding:3.2pt 5pt;border-bottom:0.5pt solid var(--line);vertical-align:top}
tr{break-inside:avoid}
thead{display:table-header-group}
table.wb td{height:22pt}
table kbd{font-size:7.5pt}
.callout{background:var(--panel);border-left:3pt solid var(--acc);padding:6pt 10pt 4pt;margin:8pt 0 10pt;break-inside:avoid;border-radius:0 4pt 4pt 0}
.callout b{display:block;font-size:10pt;margin-bottom:1pt}
.callout p{margin:0 0 3pt;font-size:9.8pt}
.callout-church{border-left-color:#1d1e21}
.callout-warn{border-left-color:#b3261e}
blockquote{margin:10pt 0 12pt;padding:2pt 0 2pt 12pt;border-left:2pt solid var(--acc);break-inside:avoid}
blockquote.scripture p{font-style:italic;font-size:11.5pt;margin:0 0 2pt}
blockquote cite{font-style:normal;font-size:9pt;font-weight:600;color:var(--muted)}
blockquote.prayer{font-style:italic;color:#3a3c41}
.checklist{list-style:none;padding-left:0}
.checklist li{display:flex;gap:7pt;align-items:baseline;padding:2.5pt 0;border-bottom:0.5pt solid var(--line);break-inside:avoid}
.checklist .box{flex:none;width:9pt;height:9pt;border:0.9pt solid var(--ink);border-radius:1.5pt;transform:translateY(1pt)}
.checklist .date{margin-left:auto;flex:none;font-size:8pt;color:var(--muted);font-family:'Barlow',sans-serif}
.mastery{margin-top:16pt;border:1.2pt solid var(--ink);border-radius:6pt;padding:8pt 12pt 6pt;break-inside:avoid}
.mastery h3{margin-top:0}
.pagebreak{break-after:page}
.tbl-wrap{width:100%}
`;

function bookHTML(pages, mark) {
  let h = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${TITLE} — ${SUB}</title><style>${CSS}</style></head><body>`;
  h += about(mark).replace('class="about"', 'class="about" style="break-before:auto"');
  h += toc(pages);
  for (const c of front) h += chapter(c, mark);
  for (const p of parts) {
    h += partPage(p, mark);
    for (const c of p.chapters) h += chapter(c, mark);
  }
  return h + '</body></html>';
}

function coverHTML() {
  const kit = DM.figure('kitmap', { blank: true }).svg;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  @import url('../fonts/fonts.css');
  @page{size:Letter;margin:0}
  html,body{margin:0;height:100%}
  body{-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#1d1e21;color:#f4f1ea;font-family:'Barlow',sans-serif}
  .c{width:8.5in;height:11in;padding:0.8in 0.8in 0.7in;display:flex;flex-direction:column;overflow:hidden}
  .k{font-family:'Barlow Condensed',sans-serif;font-weight:700;color:#ec6a2c;font-size:15pt}
  h1{font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:76pt;line-height:.95;margin:6pt 0 10pt}
  .s{font-size:17pt;line-height:1.3;max-width:6.2in;color:#d8d5ce}
  .kit{flex:1;display:flex;align-items:center;justify-content:center;padding:10pt 0}
  .kit svg{width:100%;height:auto;max-height:5.2in}
  .f{display:flex;justify-content:space-between;align-items:flex-end;border-top:1pt solid #44454a;padding-top:12pt}
  .v{font-family:'Source Serif 4',serif;font-style:italic;font-size:13pt;color:#e7e4dd}
  .v span{display:block;font-family:'Barlow',sans-serif;font-style:normal;font-size:10pt;color:#a9a6a0;margin-top:3pt}
  .lv{font-family:'Barlow Condensed',sans-serif;font-size:12pt;color:#a9a6a0;text-align:right;line-height:1.35}
  .lv b{color:#ec6a2c}
  </style></head><body><div class="c">
  <div class="k">RockJam RJTTED02 · Levels 0 to 5</div>
  <h1>${TITLE}</h1>
  <div class="s">The complete drum course — from your first stroke to faithful service in church, in concert and at home.</div>
  <div class="kit">${kit}</div>
  <div class="f"><div class="v">“Sing unto him a new song; play skilfully with a loud noise.”<span>Psalm 33:3 (KJV)</span></div>
  <div class="lv"><b>${DM.course.length - 1}</b> chapters · <b>${DM.patterns.length}</b> exercises<br><b>40</b> rudiments · workbook · level exams</div></div>
  </div></body></html>`;
}

/* ------------------------------ render ------------------------------ */
const footer = `<div style="width:100%;font-family:Arial,Helvetica,sans-serif;font-size:7.5px;color:#76787e;padding:0 0.8in;display:flex;justify-content:space-between"><span>${TITLE} · ${SUB}</span><span class="pageNumber"></span></div>`;

const browser = await chromium.launch();
const page = await browser.newPage();
async function pdf(html, file, opts) {
  const f = path.join(TMP, file.replace(/\.pdf$/, '.html'));
  fs.writeFileSync(f, html);
  await page.goto('file://' + f, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf(Object.assign({ path: path.join(TMP, file), format: 'Letter', printBackground: true, preferCSSPageSize: true }, opts));
  return path.join(TMP, file);
}

const pdfOpts = { displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: footer };
const pass1 = await pdf(bookHTML(null, true), 'pass1.pdf', pdfOpts);
const pages = JSON.parse(execFileSync('python3', [path.join(ROOT, 'tools/finish_pdf.py'), 'markers', pass1]).toString());
console.log('markers found:', Object.keys(pages).length);
const final = await pdf(bookHTML(pages, false), 'body.pdf', pdfOpts);
const cover = await pdf(coverHTML(), 'cover.pdf', {});
await browser.close();

// outline: parts and chapters
const outline = [{ t: 'About this book', p: pages.about }, { t: 'Contents', p: (pages.about || 1) + 1 }];
for (const c of front) outline.push({ t: chapTitle(c), p: pages[c.id] });
for (const p of parts) {
  outline.push({ t: (p.roman ? 'Part ' + p.roman + ' — ' : '') + p.title, p: pages['part-' + (p.roman || 'app')], kids: p.chapters.map((c) => ({ t: `${chapLabel(c)}: ${chapTitle(c)}`, p: pages[c.id] })) });
}
const meta = path.join(TMP, 'outline.json');
fs.writeFileSync(meta, JSON.stringify({ outline, title: `${TITLE} — ${SUB}`, subject: 'A drum course from beginner to expert for church, concert and home, with notation, rudiments, hymn feels and workbook pages.' }));
const outFile = path.join(OUT, 'Skillful-Praise-RJTTED02-Drum-Course.pdf');
console.log(execFileSync('python3', [path.join(ROOT, 'tools/finish_pdf.py'), 'finish', cover, final, meta, outFile, String(Object.keys(pages).length)]).toString());
