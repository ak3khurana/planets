// Builds the editable Word edition: node tools/build-docx.mjs  (run build-book.mjs first for the cover)
// Text, lists, tables, checklists and workbook pages are native Word content;
// notation and drawings are embedded as high-resolution PNG images.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { loadDM, ROOT, structure, chapLabel, chapTitle, tempoUnit } from './load-dm.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const D = require('docx');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  AlignmentType, HeadingLevel, LevelFormat, PageBreak, Footer, PageNumber, TableOfContents, PositionalTab,
  PositionalTabAlignment, PositionalTabRelativeTo, PositionalTabLeader, HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom, TextWrappingType, HeightRule, LineRuleType, TabStopType, Bookmark, InternalHyperlink,
} = D;

const DM = loadDM();
const N = DM.notation;
const { front, parts } = structure(DM);
const TMP = path.join(ROOT, 'book/build');
const OUT = path.join(ROOT, 'dist/Skillful-Praise-RJTTED02-Drum-Course.docx');
fs.mkdirSync(TMP, { recursive: true });

const ACC = 'D9531A', INK = '1D1E21', MUTED = '5D5F66', LINE = 'D9D6CF', PANEL = 'F4F2EE';
const HEAD = 'Arial', BODY = 'Georgia';
const CONTENT_PX = 624; // 6.5 in at 96 px/in
const CONTENT_DXA = 9360;

/* ------------------------------ images ------------------------------ */
const all = DM.course.concat(DM.appendix);
const pats = new Map(); // key -> {id, kind}
const figs = new Set();
for (const c of all) for (const b of DM.md.parse(c.md)) {
  if (b.type === 'pattern' || b.type === 'grid') for (const id of b.ids) if (DM.P[id]) pats.set(b.type + ':' + id, { id, kind: b.type });
  if (b.type === 'figure' && DM.figure(b.name).kind === 'svg') figs.add(b.name);
}
let html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file://${ROOT}/book/fonts/fonts.css"><style>body{margin:0;background:#fff;color:#111}.it{display:inline-block;padding:4px;background:#fff}.it svg{display:block;height:auto}</style></head><body>`;
const keys = [];
for (const [k, { id, kind }] of pats) {
  const p = DM.P[id];
  const r = kind === 'grid' ? N.grid(p) : N.render(p, { maxWidth: 480 });
  const w = Math.min(CONTENT_PX - 10, Math.round(r.width * (kind === 'grid' ? 1.1 : 1.28)));
  keys.push(k);
  html += `<div class="it" data-k="${k}">${r.svg.replace('<svg ', `<svg style="width:${w}px" `)}</div><br>`;
}
for (const f of figs) {
  const fig = DM.figure(f);
  const w = Math.min(CONTENT_PX - 10, f === 'kitmap' ? 480 : fig.w || 600);
  keys.push('fig:' + f);
  html += `<div class="it" data-k="fig:${f}">${fig.svg.replace('<svg ', `<svg style="width:${w}px" `)}</div><br>`;
}
html += '</body></html>';
fs.writeFileSync(path.join(TMP, 'docx-images.html'), html);

const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 2.5, viewport: { width: 900, height: 1000 } });
const page = await ctx.newPage();
await page.goto('file://' + path.join(TMP, 'docx-images.html'));
await page.evaluate(() => document.fonts.ready);
const IMG = {};
for (const k of keys) {
  const el = page.locator(`[data-k="${k}"]`);
  const box = await el.boundingBox();
  IMG[k] = { data: await el.screenshot({ type: 'png' }), w: Math.round(box.width), h: Math.round(box.height) };
}
// cover: the same page as the PDF cover
const cpage = await (await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 816, height: 1056 } })).newPage();
await cpage.goto('file://' + path.join(TMP, 'cover.html'));
await cpage.evaluate(() => document.fonts.ready);
const COVER = await cpage.screenshot({ type: 'png' });
await browser.close();
console.log('images:', keys.length);

/* ------------------------------ text helpers ------------------------------ */
const runs = (text, base = {}) => DM.md.runs(text).map((r) => r.code
  ? new TextRun({ text: r.text, font: HEAD, bold: true, size: Math.round((base.size || 22) * 0.82), shading: { type: ShadingType.CLEAR, fill: 'ECEAE4', color: 'auto' }, color: INK })
  : new TextRun(Object.assign({ text: r.text, bold: !!r.b || base.bold, italics: !!r.i || base.italics }, base.font ? { font: base.font } : {}, base.size ? { size: base.size } : {}, base.color ? { color: base.color } : {})));
const P = (children, o = {}) => new Paragraph(Object.assign({ children }, o));
const T = (text, o = {}) => new TextRun(Object.assign({ text }, o));
const RT = [{ type: TabStopType.RIGHT, position: CONTENT_DXA }];
const spacer = (after = 120) => P([], { spacing: { after } });
let olInstance = 0;

function table(head, rows, widths, opts = {}) {
  const n = head.length;
  let ws;
  if (widths && widths.length === n) {
    const tot = widths.reduce((a, b) => a + b, 0);
    ws = widths.map((w) => Math.round((w / tot) * CONTENT_DXA));
  } else {
    const len = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i] || '').length)));
    const cl = len.map((l) => Math.min(Math.max(l, 4), 60));
    const tot = cl.reduce((a, b) => a + b, 0);
    ws = cl.map((l) => Math.round((l / tot) * CONTENT_DXA));
  }
  ws[ws.length - 1] += CONTENT_DXA - ws.reduce((a, b) => a + b, 0);
  const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const cell = (txt, i, hdr) => new TableCell({
    width: { size: ws[i], type: WidthType.DXA },
    shading: hdr ? { type: ShadingType.CLEAR, fill: 'EBE8E2', color: 'auto' } : undefined,
    margins: { top: 50, bottom: 50, left: 90, right: 90 },
    borders: { top: hdr ? none : border, bottom: hdr ? { style: BorderStyle.SINGLE, size: 8, color: '9B978F' } : border, left: none, right: none },
    children: [P(runs(String(txt || ''), { font: HEAD, size: 17, bold: hdr }), { spacing: { after: 0, line: 252 } })],
  });
  return new Table({
    width: { size: CONTENT_DXA, type: WidthType.DXA },
    columnWidths: ws,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: head.map((h, i) => cell(h, i, true)) }),
      ...rows.map((r) => new TableRow({ cantSplit: true, height: opts.blank ? { value: 440, rule: HeightRule.ATLEAST } : undefined, children: head.map((_, i) => cell(r[i], i, false)) })),
    ],
  });
}

function image(k, align = AlignmentType.CENTER) {
  const im = IMG[k];
  if (!im) return null;
  return P([new ImageRun({ type: 'png', data: im.data, transformation: { width: im.w, height: im.h } })], { alignment: align, keepNext: true, spacing: { before: 60, after: 60, line: 240, lineRule: LineRuleType.AUTO } });
}

function exercise(id, kind) {
  const p = DM.P[id];
  if (!p) return [];
  const bpm = p.bpm ? `${p.bpm[0]}–${p.bpm[1]} BPM (${tempoUnit(DM, p)})` : '';
  const out = [
    P([T(p.id + '   ', { font: HEAD, bold: true, color: ACC, size: 21 }), T(p.title, { font: HEAD, bold: true, size: 22 }),
      new TextRun({ children: ['\t', `${p.ts} · ${bpm}`], font: HEAD, size: 17, color: MUTED })],
    { tabStops: RT, keepNext: true, keepLines: true, spacing: { before: 200, after: 40 }, border: { top: { style: BorderStyle.SINGLE, size: 6, color: LINE, space: 4 }, bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 2 } } }),
    image(kind + ':' + id),
  ];
  if (p.tip && kind !== 'grid') out.push(P(runs(p.tip, { size: 19, color: '3D3F44' }), { keepNext: true, spacing: { after: 40 } }));
  out.push(P([T('Tempo log:  ________   ________   ________   ________', { font: HEAD, size: 17, color: MUTED }),
    new TextRun({ children: ['\t', 'Mastered ☐'], font: HEAD, size: 17, color: MUTED })],
  { tabStops: RT, spacing: { after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: LINE, space: 4 } } }));
  return out.filter(Boolean);
}

function blocks(md) {
  const out = [];
  for (const b of DM.md.parse(md)) {
    switch (b.type) {
      case 'h2': out.push(P(runs(b.text), { heading: HeadingLevel.HEADING_3 })); break;
      case 'h3': out.push(P(runs(b.text), { heading: HeadingLevel.HEADING_4 })); break;
      case 'h4': out.push(P(runs(b.text, { font: HEAD, bold: true }), { keepNext: true, spacing: { before: 160, after: 60 } })); break;
      case 'p': out.push(P(runs(b.text))); break;
      case 'ul': b.items.forEach((i) => out.push(P(runs(i), { numbering: { reference: 'bul', level: 0 }, spacing: { after: 60 } }))); break;
      case 'ol': { const inst = ++olInstance; b.items.forEach((i) => out.push(P(runs(i), { numbering: { reference: 'num', level: 0, instance: inst }, spacing: { after: 60 } }))); break; }
      case 'check': b.items.forEach((i) => out.push(P([T('☐  ', { font: 'Segoe UI Symbol' }), ...runs(i)], { indent: { left: 360, hanging: 360 }, spacing: { after: 60 } }))); break;
      case 'quote': out.push(P(runs(b.text, { italics: true, color: '3A3C41' }), { indent: { left: 360 }, border: { left: { style: BorderStyle.SINGLE, size: 12, color: ACC, space: 10 } }, spacing: { before: 120, after: 160 } })); break;
      case 'scripture':
        out.push(P(runs(b.text, { italics: true, size: 24 }), { indent: { left: 360 }, keepNext: true, border: { left: { style: BorderStyle.SINGLE, size: 12, color: ACC, space: 10 } }, spacing: { before: 160, after: 20 } }));
        out.push(P([T(`${b.ref} (KJV)`, { font: HEAD, size: 17, bold: true, color: MUTED })], { indent: { left: 360 }, border: { left: { style: BorderStyle.SINGLE, size: 12, color: ACC, space: 10 } }, spacing: { after: 180 } }));
        break;
      case 'callout': {
        const col = b.kind === 'warn' ? 'B3261E' : b.kind === 'church' ? INK : ACC;
        const opts = { shading: { type: ShadingType.CLEAR, fill: PANEL, color: 'auto' }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: col, space: 8 } }, indent: { left: 200, right: 120 } };
        out.push(P([T(DM.html.LABEL[b.kind] || 'Note', { font: HEAD, bold: true, size: 20 })], Object.assign({ keepNext: true, spacing: { before: 160, after: 0 } }, opts)));
        out.push(P(runs(b.text, { size: 20 }), Object.assign({ spacing: { after: 180 } }, opts)));
        break;
      }
      case 'table': out.push(table(b.head, b.rows), spacer(160)); break;
      case 'figure': {
        const fig = DM.figure(b.name);
        if (fig.kind === 'table') {
          if (fig.caption) out.push(P([T(fig.caption, { font: HEAD, bold: true, size: 18, color: MUTED })], { keepNext: true, spacing: { before: 120, after: 60 } }));
          out.push(table(fig.head, fig.rows, fig.widths, { blank: b.name.startsWith('wb-') }), spacer(160));
        } else {
          out.push(image('fig:' + b.name));
          if (fig.caption && b.name !== 'levels') out.push(P([T(fig.caption, { font: HEAD, size: 17, color: MUTED })], { alignment: AlignmentType.CENTER, spacing: { after: 200 } }));
        }
        break;
      }
      case 'pattern': case 'grid': b.ids.forEach((id) => out.push(...exercise(id, b.type))); break;
      case 'pagebreak': out.push(P([new PageBreak()])); break;
      default: break;
    }
  }
  return out;
}

function chapter(c) {
  const out = [
    P([T(chapLabel(c) + (c.level != null ? ` · Level ${c.level}` : ''), { font: HEAD, bold: true, color: ACC, size: 21 })], { pageBreakBefore: true, keepNext: true, spacing: { after: 40 } }),
    P([new Bookmark({ id: 'ch_' + c.id, children: [T(chapTitle(c))] })], { heading: HeadingLevel.HEADING_2 }),
  ];
  if (c.summary) out.push(P([T(c.summary, { italics: true, size: 24, color: '3A3C41' })], { spacing: { after: 240 }, border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: INK, space: 8 } } }));
  out.push(...blocks(c.md));
  if ((c.checks || []).length) {
    out.push(P([T('Mastery checklist')], { heading: HeadingLevel.HEADING_4, spacing: { before: 320, after: 60 } }));
    out.push(P([T('Tick an item only when it meets the mastery standard — three in a row, relaxed, counting aloud, with the click — and again the next day.', { size: 18, color: MUTED })], { keepNext: true }));
    c.checks.forEach((t) => out.push(P([T('☐  ', { font: 'Segoe UI Symbol' }), ...runs(t),
      new TextRun({ children: ['\t', 'Date: ________'], font: HEAD, size: 17, color: MUTED })],
    { tabStops: RT, indent: { left: 360, hanging: 360 }, spacing: { after: 60 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 3 } } })));
  }
  return out;
}

function partPage(p) {
  const out = [
    P([T(p.roman ? 'Part ' + p.roman : '', { font: HEAD, bold: true, color: ACC, size: 32 })], { pageBreakBefore: true, spacing: { before: 2600, after: 60 }, keepNext: true }),
    P([new Bookmark({ id: 'pt_' + (p.roman || 'app'), children: [T(p.title)] })], { heading: HeadingLevel.HEADING_1 }),
  ];
  if (p.levelInfo) out.push(P([T(`Level ${p.levelInfo.n} · ${p.levelInfo.name} · about ${p.levelInfo.span}`, { font: HEAD, bold: true, color: MUTED, size: 24 })], { spacing: { after: 200 } }));
  out.push(P([T(p.blurb, { size: 25 })], { indent: { left: 240 }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: ACC, space: 10 } }, spacing: { after: 400 } }));
  p.chapters.forEach((c) => out.push(P([T(chapLabel(c), { font: HEAD, bold: true, color: ACC, size: 21 }), T('\t' + chapTitle(c))], { tabStops: [{ type: 'left', position: 1900 }], spacing: { after: 60 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 3 } } })));
  return out;
}

function aboutPage() {
  const li = (t) => P(runs(t), { numbering: { reference: 'bul', level: 0 }, spacing: { after: 60 } });
  return [
    P([T('About this book')], { heading: HeadingLevel.HEADING_1, pageBreakBefore: false }),
    P([T('The complete drum course for the RockJam RJTTED02 — from your very first stroke to playing with mastery in church, in concert, at home and wherever you are called to serve.', { italics: true, size: 24 })], { spacing: { after: 200 } }),
    P([T('This is the editable Word edition. Every exercise, table, checklist and workbook page can be filled in, printed or adapted for your church, students or family. The PDF edition has the same content.')]),
    P([T('What is in it')], { heading: HeadingLevel.HEADING_3 }),
    li(`**${DM.course.length - 1} chapters** in seven parts, arranged as six levels (0 to 5), each with exercises, practice tips and a mastery checklist.`),
    li(`**${DM.patterns.length} exercises** in standard drum notation, with counting, sticking and a tempo range — every one playable in the web app by its ID.`),
    li('**All 40 international drum rudiments**, a hymn tempo-and-feel reference, hand signals, troubleshooting, a glossary, a 52-week roadmap, level exams and workbook pages.'),
    P([T('Using the book with the web app')], { heading: HeadingLevel.HEADING_3 }),
    P(runs('Open `app/index.html` in Chrome, Edge, Firefox or Safari. Every exercise carries an ID such as `L2-08`. Type the ID in the app’s Player search to hear it, watch a cursor move through the notation, slow it down, mute the parts you play yourself and raise the tempo step by step. Connect the RJTTED02 to a computer by USB, and the Timing lab can measure your real strokes.')),
    P([T('A note on your kit')], { heading: HeadingLevel.HEADING_3 }),
    P([T('This course was written for the RJTTED02’s five velocity-sensitive pads (snare, two toms, crash and hi-hat), its kick and hi-hat pedals, its built-in kits, demo songs, metronome and recorder. The maker’s guide numbers the pads 1 — open/close hi-hat, 2 — snare, 3 — low tom, 4 — crash, 5 — mid tom; the hi-hat plays open unless the hi-hat pedal is pressed. To learn which pad is which on your own unit, without needing to recognise the sounds, use the web app’s Pad finder (Chapter 2). Keep the guide that came in the box.')]),
    P([T('Notes')], { heading: HeadingLevel.HEADING_3 }),
    P([T('Scripture quotations are from the King James Version. Hymn titles and tune names refer to public-domain hymns; tempos are typical ranges, not rules — always follow your pastor, music director and congregation. RockJam is a trademark of its owner; this independent course is not affiliated with or endorsed by the manufacturer. Keep the volume moderate to protect your hearing.', { size: 19, color: MUTED })]),
  ];
}

function contents() {
  const link = (id, kids, o) => P([new InternalHyperlink({ anchor: id, children: kids })], o);
  const out = front.map((c) => link('ch_' + c.id, [T(chapTitle(c), { size: 20 })], { spacing: { after: 30 }, indent: { left: 360 } }));
  for (const p of parts) {
    out.push(link('pt_' + (p.roman || 'app'), [T((p.roman ? 'Part ' + p.roman + ' · ' : '') + p.title, { font: HEAD, bold: true, size: 22 })], { keepNext: true, spacing: { before: 140, after: 30 } }));
    p.chapters.forEach((c) => out.push(link('ch_' + c.id, [T((c.id.startsWith('a') ? c.id.slice(1) : +c.id.slice(1)) + '\t', { font: HEAD, bold: true, color: ACC, size: 19 }), T(chapTitle(c), { size: 20 })], { tabStops: [{ type: TabStopType.LEFT, position: 820 }], indent: { left: 360 }, spacing: { after: 20 } })));
  }
  return out;
}

/* ------------------------------ document ------------------------------ */
const body = [...aboutPage(),
  P([T('Contents', { font: HEAD, bold: true, size: 44 })], { pageBreakBefore: true, spacing: { after: 120 } }),
  P([T('Click a title to jump to it. In Word, View → Navigation Pane also lists every part and chapter.', { size: 17, color: MUTED })], { spacing: { after: 200 } }),
  ...contents(),
];
for (const c of front) body.push(...chapter(c));
for (const p of parts) { body.push(...partPage(p)); for (const c of p.chapters) body.push(...chapter(c)); }

const footer = new Footer({ children: [P([T('Skillful Praise · RJTTED02 drum course', { font: HEAD, size: 15, color: '76787E' }),
  new TextRun({ children: ['\t', PageNumber.CURRENT], font: HEAD, size: 15, color: '76787E' })], { tabStops: RT })] });
const pageProps = { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1300, left: 1440, right: 1440 } } };
const h = (size, before, after, extra = {}) => ({ run: { font: HEAD, size, bold: true, color: INK }, paragraph: Object.assign({ spacing: { before, after }, keepNext: true, keepLines: true }, extra) });

const doc = new Document({
  creator: 'Skillful Praise',
  title: 'Skillful Praise — The complete drum course for the RockJam RJTTED02',
  description: 'A drum course from beginner to expert for church, concert and home.',
  styles: {
    default: { document: { run: { font: BODY, size: 22, color: INK }, paragraph: { spacing: { after: 120, line: 288, lineRule: LineRuleType.AUTO } } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...h(60, 0, 200, { outlineLevel: 0 }) },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...h(48, 0, 160, { outlineLevel: 1 }) },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...h(29, 320, 100, { outlineLevel: 2 }) },
      { id: 'Heading4', name: 'Heading 4', basedOn: 'Normal', next: 'Normal', quickFormat: true, ...h(24, 220, 80, { outlineLevel: 3 }) },
    ],
  },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
  ] },
  sections: [
    { properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: [P([new ImageRun({ type: 'png', data: COVER, transformation: { width: 816, height: 1056 },
        floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 }, wrap: { type: TextWrappingType.NONE }, behindDocument: true },
        altText: { title: 'Cover', description: 'Skillful Praise — the complete drum course for the RockJam RJTTED02', name: 'cover' } })])] },
    { properties: pageProps, footers: { default: footer }, children: body },
  ],
});
fs.writeFileSync(OUT, await Packer.toBuffer(doc));
console.log('wrote', OUT, Math.round(fs.statSync(OUT).size / 1024) + ' KB');
