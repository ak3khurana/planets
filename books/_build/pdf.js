// Render a built HTML book to a 6x9in PDF with page numbers.
// Usage: node pdf.js input.html output.pdf "Running title"
const { chromium } = require('playwright');
(async () => {
  const [,, input, output, title] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + input, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: output,
    width: '6in', height: '9in',
    printBackground: false,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="width:100%;font-size:7.5px;letter-spacing:2px;text-transform:uppercase;text-align:center;color:#8a8076;font-family:Georgia,serif;padding-top:18px;">${title || ''}</div>`,
    footerTemplate: '<div style="width:100%;font-size:8.5px;text-align:center;color:#6d6358;font-family:Georgia,serif;padding-bottom:16px;"><span class="pageNumber"></span></div>',
  });
  await browser.close();
})();
