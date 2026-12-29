// Starts a tiny web server for web/ and node_modules/, opens headless Chromium on it,
// and hands back the page so scripts can call window.api.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.bin': 'application/octet-stream',
  '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav' };

function serve(port) {
  return new Promise((resolve) => {
    const srv = http.createServer((q, s) => {
      let u = decodeURIComponent(q.url.split('?')[0]);
      if (u === '/') u = '/index.html';
      const f = u.startsWith('/node_modules/') ? path.join(ROOT, u) : path.join(ROOT, 'web', u);
      fs.readFile(f, (e, d) => {
        if (e) { s.writeHead(404); s.end(); return; }
        s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
        s.end(d);
      });
    }).listen(port || 0, () => resolve(srv));
  });
}

async function open({ w = 1920, h = 1080, msaa = 4, port = 0 } = {}) {
  const srv = await serve(port);
  port = srv.address().port;   // the OS picks a free port, so parallel renders never collide
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('console', (m) => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('[page]', t); });
  page.on('pageerror', (e) => console.log('[page error]', e.message));
  await page.goto(`http://localhost:${port}/index.html?w=${w}&h=${h}&msaa=${msaa}`);
  await page.waitForFunction('window.ready === true');
  return { page, close: async () => { await browser.close(); srv.close(); } };
}

function saveDataURL(url, file) {
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
}

module.exports = { open, saveDataURL };
