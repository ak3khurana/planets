// Inlines the web app's CSS and scripts into one HTML file you can copy to any device:
// node tools/build-single.mjs  ->  dist/Skillful-Praise-App.html
import fs from 'fs';
import path from 'path';
import { ROOT } from './load-dm.mjs';

const app = path.join(ROOT, 'app');
let html = fs.readFileSync(path.join(app, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="style\.css">/, () => `<style>\n${fs.readFileSync(path.join(app, 'style.css'), 'utf8')}\n</style>`);
html = html.replace(/<script src="(js\/[a-z0-9-]+\.js)"><\/script>/g, (_, f) => `<script>\n${fs.readFileSync(path.join(app, f), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);
if (/src="js\//.test(html) || /href="style\.css"/.test(html)) throw new Error('an asset was not inlined');
const out = path.join(ROOT, 'dist/Skillful-Praise-App.html');
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(fs.statSync(out).size / 1024) + ' KB');
