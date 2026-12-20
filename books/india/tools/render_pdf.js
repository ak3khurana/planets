// Render a print HTML file to a 6x9 inch PDF.
// Usage: node render_pdf.js input.html output.pdf [--no-footer]
// With a footer, every page carries a centred page number. The PDF is tagged and
// carries an outline built from the headings, which build.py reads to number the contents.
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const [, , input, output, flag] = process.argv;
  const footer = flag !== '--no-footer';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.resolve(input), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: output,
    width: '6in',
    height: '9in',
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
    outline: true,
    displayHeaderFooter: footer,
    headerTemplate: '<span></span>',
    footerTemplate:
      '<div style="width:100%;text-align:center;font-family:\'EB Garamond\',serif;font-size:8.5pt;color:#555;">' +
      '<span class="pageNumber"></span></div>',
  });
  await browser.close();
})();
