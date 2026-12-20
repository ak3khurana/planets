// Render a built HTML book to a 6x9in PDF with page numbers, a paged table of
// contents, and a bookmark outline.
// Usage: node pdf.js input.html output.pdf "Running title"
//
// Chromium cannot resolve CSS target-counter(), so the contents page is filled in
// by rendering twice. The first pass reserves room for the numbers. Each chapter's
// opening page is then found in the PDF's text, and the numbers are written in.
// The script re-renders until the numbers stop changing.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');

const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

function pagesOf(pdf) {
  const txt = execFileSync('pdftotext', ['-layout', pdf, '-'], { maxBuffer: 1 << 28 }).toString();
  return txt.split('\f').map(p => p.split('\n').filter(l => l.trim()));
}

// For each contents entry, find the page on which its heading opens.
function locate(entries, pages) {
  const last = norm(entries[entries.length - 1].title);
  let start = pages.findIndex(lines => norm(lines.join(' ')).includes(last));
  if (start < 0) return null;
  start += 1;
  const found = [];
  for (const e of entries) {
    const label = norm(e.label), title = norm(e.title);
    let hit = -1;
    for (let i = start; i < pages.length; i++) {
      // Line 0 is the running head; an opening page carries its heading just below.
      const head = norm(pages[i].slice(0, 3).join(' '));
      const top = norm(pages[i].slice(0, label ? 6 : 3).join(' '));
      if ((!label || head.includes(label)) && top.includes(title)) { hit = i; break; }
    }
    if (hit < 0) return null;
    found.push(hit + 1);
    start = hit;
  }
  return found;
}

(async () => {
  const [,, input, output, title] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + input, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  // Lay the contents out as a paged list with room reserved for the numbers.
  const entries = await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = `
      nav#TOC.paged li { display: flex; align-items: baseline; text-align: left; gap: .35em; }
      nav#TOC.paged li a { flex: 0 1 auto; }
      nav#TOC.paged .dots { flex: 1 1 1.5em; border-bottom: 1px dotted #b3a794; transform: translateY(-.3em); }
      nav#TOC.paged .pg { flex: none; min-width: 1.6em; text-align: right; font-variant-numeric: oldstyle-nums; }
      nav#TOC.paged li.part .pg { font-variant: normal; letter-spacing: 0; }`;
    document.head.appendChild(style);
    const nav = document.querySelector('nav#TOC');
    if (!nav) return [];
    nav.classList.add('paged');
    return [...nav.querySelectorAll('li')].map(li => {
      const a = li.querySelector('a');
      const dots = document.createElement('span'); dots.className = 'dots';
      const pg = document.createElement('span'); pg.className = 'pg'; pg.textContent = '000';
      li.append(dots, pg);
      const text = a.textContent.trim();
      const m = text.match(/^((?:Chapter|Part)\s+[\w-]+|Prologue|Epilogue)\s*:\s*(.+)$/);
      return m ? { label: m[1], title: m[2] } : { label: '', title: text };
    });
  });

  const options = {
    width: '6in', height: '9in',
    printBackground: false,
    preferCSSPageSize: true,
    outline: true,
    tagged: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="width:100%;font-size:7.5px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:#8a8076;font-family:Georgia,serif;padding-top:18px;">${title || ''}</div>`,
    footerTemplate: '<div style="width:100%;font-size:8.5px;text-align:center;color:#6d6358;font-family:Georgia,serif;padding-bottom:16px;"><span class="pageNumber"></span></div>',
  };

  let numbers = null;
  for (let pass = 1; pass <= 4; pass++) {
    await page.pdf({ ...options, path: output });
    if (!entries.length) break;
    const found = locate(entries, pagesOf(output));
    if (!found) { console.warn('pdf.js: could not locate every contents entry; numbers omitted'); break; }
    if (numbers && found.every((n, i) => n === numbers[i])) break;
    numbers = found;
    await page.evaluate(nums => {
      document.querySelectorAll('nav#TOC li .pg').forEach((el, i) => { el.textContent = String(nums[i]); });
    }, numbers);
  }
  await browser.close();
  if (numbers) console.log(`pdf.js: contents paged (${numbers.length} entries, last on p. ${numbers[numbers.length - 1]})`);
})();
