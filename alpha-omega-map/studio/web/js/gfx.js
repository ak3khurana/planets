// On-screen graphics: stamps, verse cards, quiz panel, fact cards, name tags, titles and the end slate.
// Drawn on a transparent 1920x1080 canvas as a pure function of time, then laid over the picture in the
// finishing pass so text stays sharp. Colors and fonts follow production/series/BRAND_KIT.md.
const C = {
  gold: '#E8C56A', parch: '#F3E3BD', scarlet: '#C0161D', night: '#1D1B3A', lgold: '#FFCF3F', sky: '#7EC8F2',
  red: '#E8343B', green: '#1F9D55',
};
const W = 1920, H = 1080;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const outBack = (x) => { x = clamp(x, 0, 1); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const outCubic = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export async function loadFonts() {
  const list = [['Luckiest', 'LuckiestGuy-Regular.ttf', {}], ['Fredoka', 'Fredoka[wdth,wght].ttf', { weight: '300 700' }],
    ['Lora', 'Lora[wght].ttf', { weight: '400 700' }], ['Lora', 'Lora-Italic[wght].ttf', { style: 'italic', weight: '400 700' }],
    ['Baloo', 'Baloo2[wght].ttf', { weight: '400 800' }]];
  for (const [fam, file, desc] of list) {
    const f = new FontFace(fam, `url("assets/fonts/${encodeURIComponent(file)}")`, desc);
    await f.load(); document.fonts.add(f);
  }
}

function rrect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
// in, hold, out envelope for an item that starts at 0 and lasts `dur`
function env(u, dur, tin = 0.3, tout = 0.3) { return clamp(u / tin, 0, 1) * clamp((dur - u) / tout, 0, 1); }

function wrap(g, text, maxW) {
  const words = text.split(/\s+/), lines = [];
  let cur = [];
  for (const w of words) {
    const test = [...cur, w].join(' ');
    if (cur.length && g.measureText(test).width > maxW) { lines.push(cur); cur = [w]; } else cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------- stamps (LIE DETECTED, BUSTED)
const stampCache = {};
function stampCanvas(text, color, sub) {
  const key = text + color + (sub || '');
  if (stampCache[key]) return stampCache[key];
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  g.font = '132px Luckiest';
  const tw = g.measureText(text).width;
  // the line under the stamp word wraps (never wider than 900 px) and the stamp grows to hold it
  let lines = [], sw = 0;
  if (sub) {
    g.font = '700 50px Fredoka';
    let cur = '';
    for (const word of sub.split(' ')) {
      const t = cur ? cur + ' ' + word : word;
      if (cur && g.measureText(t).width > 900) { lines.push(cur); cur = word; } else cur = t;
    }
    lines.push(cur);
    // 'LIE #1: "..."' reads best split at the colon, with the whole lie on one line
    const k = sub.indexOf(': ');
    if (lines.length > 1 && k > 0 && g.measureText(sub.slice(k + 2)).width <= 1000) lines = [sub.slice(0, k + 1), sub.slice(k + 2)];
    sw = Math.max(...lines.map(l => g.measureText(l).width));
  }
  const w = Math.ceil(Math.max(tw + 140, sw + 200)), h = sub ? 240 + 60 * lines.length : 240;
  cv.width = w; cv.height = h;
  g.fillStyle = 'rgba(255,250,240,0.92)'; rrect(g, 12, 12, w - 24, h - 24, 26); g.fill();
  g.strokeStyle = color; g.fillStyle = color;
  g.lineWidth = 14; rrect(g, 12, 12, w - 24, h - 24, 26); g.stroke();
  g.lineWidth = 5; rrect(g, 34, 34, w - 68, h - 68, 14); g.stroke();
  g.font = '132px Luckiest'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, sub ? 128 : h / 2 + 8);
  if (sub) { g.font = '700 50px Fredoka'; lines.forEach((l, i) => g.fillText(l, w / 2, 222 + i * 60)); }
  // rubber-stamp wear: knock out speckles and a few scratches
  g.globalCompositeOperation = 'destination-out';
  const r = rng(text.length * 97 + 13);
  for (let i = 0; i < 320; i++) { g.globalAlpha = 0.25 + r() * 0.5; g.beginPath(); g.arc(r() * w, r() * h, 0.6 + r() * 2.0, 0, 7); g.fill(); }
  g.lineWidth = 2;
  for (let i = 0; i < 8; i++) { g.globalAlpha = 0.35; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + 40 + r() * 90, y + (r() - 0.5) * 16); g.stroke(); }
  return (stampCache[key] = cv);
}

function drawStamp(g, u, it, text, color) {
  const dur = it.dur ?? 1.7;
  const a = clamp(u / 0.06, 0, 1) * clamp((dur - u) / 0.25, 0, 1);
  if (a <= 0) return;
  const s = lerp(2.3, 1, outBack(u / 0.2)) * (it.scale ?? 1);
  const cv = stampCanvas(text, color, it.sub);
  const shake = u > 0.18 && u < 0.5 ? Math.sin(u * 90) * (0.5 - u) * 22 : 0;
  g.save();
  g.translate((it.x ?? 0.5) * W + shake, (it.y ?? 0.3) * H);
  g.rotate((it.rot ?? -9) * Math.PI / 180);
  g.scale(s, s);
  g.globalAlpha = a;
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  g.drawImage(cv, -cv.width / 2, -cv.height / 2);
  g.restore();
}

function edgePulse(g, u, dur, color) {
  const a = clamp(u / 0.1, 0, 1) * clamp((dur - u) / 0.4, 0, 1) * (0.55 + 0.45 * Math.cos(u * Math.PI * 2 * 2.2));
  if (a <= 0) return;
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, color.replace('A', String(0.55 * a)));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- items
const DRAW = {
  lie(g, u, it) {
    edgePulse(g, u, it.dur ?? 1.7, 'rgba(232,52,59,A)');
    drawStamp(g, u, it, 'LIE DETECTED!', C.red);
  },
  busted(g, u, it) {
    edgePulse(g, u, it.dur ?? 1.7, 'rgba(31,157,85,A)');
    drawStamp(g, u, { ...it, rot: it.rot ?? 7 }, 'BUSTED!', C.green);
  },
  // LIES BUSTED n/4 in the top left: `n` busted so far, `from` the count before this item started (for the tick-in)
  score(g, u, it) {
    const a = env(u, it.dur ?? 4, 0.35, 0.4);
    if (a <= 0) return;
    const total = it.total ?? 4, n = it.n ?? 0;
    const x = 70 - (1 - outCubic(u / 0.4)) * 520, y = 66;
    g.save(); g.globalAlpha = a;
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 16; g.shadowOffsetY = 5;
    g.fillStyle = C.night; rrect(g, x, y, 470, 92, 46); g.fill();
    g.shadowColor = 'transparent';
    g.lineWidth = 5; g.strokeStyle = C.gold; rrect(g, x, y, 470, 92, 46); g.stroke();
    g.fillStyle = C.parch; g.font = '38px Luckiest'; g.textBaseline = 'middle'; g.fillText('LIES BUSTED', x + 34, y + 50);
    for (let i = 0; i < total; i++) {
      const cx = x + 300 + i * 40, cy = y + 46;
      const on = i < n - 1 || (i === n - 1 && u > (it.tick ?? 0.6));
      const pop = i === n - 1 ? outBack((u - (it.tick ?? 0.6)) / 0.25) : 1;
      g.beginPath(); g.arc(cx, cy, 15, 0, 7); g.fillStyle = on ? C.green : 'rgba(243,227,189,0.25)'; g.fill();
      if (on) {
        g.save(); g.translate(cx, cy); g.scale(pop, pop);
        g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-7, 0); g.lineTo(-2, 6); g.lineTo(8, -6); g.stroke(); g.restore();
      }
    }
    g.restore();
  },
  // scripture card with the words lighting up as they are spoken: words = [[word, start, end], ...] relative to it.t
  verse(g, u, it) {
    const dur = it.dur ?? 6, a = env(u, dur, 0.35, 0.35);
    if (a <= 0) return;
    const yOff = (1 - outCubic(u / 0.45)) * 90 + (1 - clamp((dur - u) / 0.35, 0, 1)) * 40;
    const big = it.big;
    g.save(); g.globalAlpha = a;
    g.font = `italic 500 ${big ? 60 : 50}px Lora`;
    const maxW = big ? 1400 : 1320;
    const lines = wrap(g, it.text, maxW);
    const lh = big ? 82 : 68;
    const bw = Math.min(maxW, Math.max(...lines.map(l => g.measureText(l.join(' ')).width))) + 140;
    const bh = lines.length * lh + 120;
    const bx = (W - bw) / 2, by = (it.y ?? (big ? 0.5 : 0.78)) * H - bh / 2 + yOff;
    // card
    g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
    const pg = g.createLinearGradient(0, by, 0, by + bh); pg.addColorStop(0, '#f8ecce'); pg.addColorStop(1, '#ecd8a8');
    g.fillStyle = pg; rrect(g, bx, by, bw, bh, 26); g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = C.gold; g.lineWidth = 6; rrect(g, bx + 10, by + 10, bw - 20, bh - 20, 20); g.stroke();
    // scarlet thread along the bottom
    g.strokeStyle = C.scarlet; g.lineWidth = 4; g.beginPath();
    for (let x = bx + 40; x <= bx + bw - 40; x += 8) g.lineTo(x, by + bh - 30 + Math.sin(x * 0.03) * 3);
    g.stroke();
    // reference tab
    g.font = '700 34px Fredoka';
    const rw = g.measureText(it.ref).width + 60;
    g.fillStyle = C.night; rrect(g, bx + bw / 2 - rw / 2, by - 26, rw, 56, 28); g.fill();
    g.fillStyle = C.lgold; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.ref, bx + bw / 2, by + 2);
    // words
    g.font = `italic 500 ${big ? 60 : 50}px Lora`;
    g.textAlign = 'left';
    const toks = lines.flat();
    const times = it.words ? mapTimes(toks, it.words) : null;
    let k = 0;
    lines.forEach((ln, li) => {
      const lw = g.measureText(ln.join(' ')).width;
      let x = W / 2 - lw / 2;
      const y = by + 72 + li * lh;
      for (const w of ln) {
        const ww = g.measureText(w + ' ').width;
        let col = C.night, alpha = 1;
        if (times) {
          const [t0, t1] = times[k];
          if (u < t0) alpha = 0.42; else if (u < t1 + 0.15) { col = C.scarlet; }
        }
        g.globalAlpha = a * alpha; g.fillStyle = col; g.fillText(w, x, y);
        if (times && u >= times[k][0] && u < times[k][1] + 0.15) { g.fillRect(x, y + 30, g.measureText(w).width, 4); }
        x += ww; k++;
      }
    });
    g.restore();
  },
  fact(g, u, it) {
    const dur = it.dur ?? 5, a = env(u, dur, 0.3, 0.3);
    if (a <= 0) return;
    const x = W - 770 + (1 - outBack(u / 0.45)) * 820, y = it.y ?? 150;
    g.save(); g.globalAlpha = a;
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
    g.fillStyle = C.night; rrect(g, x, y, 700, 300, 30); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = C.sky; g.lineWidth = 5; rrect(g, x + 8, y + 8, 684, 284, 24); g.stroke();
    g.fillStyle = C.sky; g.font = '700 34px Fredoka'; g.textBaseline = 'middle'; g.fillText(it.title, x + 40, y + 52);
    const v = it.value * outCubic((u - 0.3) / (it.count ?? 1.6));
    const txt = (it.fmt ? it.fmt(v) : Math.round(v).toLocaleString('en-US'));
    g.font = '800 104px Baloo'; g.lineWidth = 10; g.strokeStyle = '#0d0c20'; g.strokeText(txt, x + 40, y + 150);
    g.fillStyle = C.lgold; g.fillText(txt, x + 40, y + 150);
    const nw = g.measureText(txt).width;
    if (it.unit) { g.font = '700 40px Fredoka'; g.fillStyle = C.parch; g.fillText(it.unit, x + 56 + nw, y + 160); }
    if (it.sub) { g.font = '500 32px Fredoka'; g.fillStyle = C.parch; wrap(g, it.sub, 620).forEach((l, i) => g.fillText(l.join(' '), x + 40, y + 232 + i * 38)); }
    g.restore();
  },
  tryit(g, u, it) {
    const dur = it.dur ?? 4, a = env(u, dur, 0.25, 0.3);
    if (a <= 0) return;
    const s = outBack(u / 0.35);
    g.save(); g.globalAlpha = a; g.translate(W * (it.x ?? 0.27), H * (it.y ?? 0.18)); g.rotate(-0.05); g.scale(s, s);
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
    g.fillStyle = C.lgold; rrect(g, -330, -70, 660, 140, 70); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = C.night; g.lineWidth = 8; rrect(g, -330, -70, 660, 140, 70); g.stroke();
    g.fillStyle = C.night; g.font = '72px Luckiest'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.head || 'TRY IT AT HOME!', 0, 8);
    if (it.sub) { g.font = '600 38px Fredoka'; const sw = g.measureText(it.sub).width + 60; g.fillStyle = C.night; rrect(g, -sw / 2, 92, sw, 64, 32); g.fill(); g.fillStyle = '#fff'; g.fillText(it.sub, 0, 126); }
    if (it.lines) {   // a few steps, one under another
      g.font = '600 36px Fredoka'; const lw = Math.max(...it.lines.map(l => g.measureText(l).width)) + 70;
      g.fillStyle = 'rgba(13,12,32,0.88)'; rrect(g, -lw / 2, 92, lw, it.lines.length * 52 + 34, 30); g.fill();
      it.lines.forEach((l, i) => { const k = clamp((u - 0.5 - i * 0.35) / 0.3, 0, 1); g.globalAlpha = a * k; g.fillStyle = '#fff'; g.fillText(l, 0, 134 + i * 52); });
      g.globalAlpha = a;
    }
    g.restore();
  },
  // the water cycle: a bouncy four-step circle; each step pops in, then a bright dot runs round and round
  cycle(g, u, it) {
    const dur = it.dur ?? 5, a = env(u, dur, 0.3, 0.35);
    if (a <= 0) return;
    const cx = W * (it.x ?? 0.5), cy = H * (it.y ?? 0.45), R = 215, IR = 70;
    g.save(); g.globalAlpha = a;
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24;
    g.fillStyle = 'rgba(13,12,32,0.8)'; rrect(g, cx - R - 400, cy - R - 150, 2 * (R + 400), 2 * (R + 150), R + 150); g.fill(); g.shadowColor = 'transparent';
    // classic layout, clockwise: sea warms and rises on the left, cloud on top, rain on the right, the sea collects below
    const ang = [Math.PI, Math.PI * 1.5, Math.PI * 2, Math.PI * 2.5];
    const run = clamp((u - 0.2) / 1.2, 0, 1);
    g.strokeStyle = C.sky; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.arc(cx, cy, R, Math.PI, Math.PI + run * Math.PI * 2); g.stroke();
    // arrowheads between the steps
    g.fillStyle = C.sky;
    for (let i = 0; i < 4; i++) {
      const m = Math.PI * (1.25 + i * 0.5);
      if (run < (i + 0.5) / 4) continue;
      g.save(); g.translate(cx + Math.cos(m) * R, cy + Math.sin(m) * R); g.rotate(m + Math.PI / 2);
      g.beginPath(); g.moveTo(22, 0); g.lineTo(-14, -20); g.lineTo(-14, 20); g.closePath(); g.fill(); g.restore();
    }
    const steps = [['EVAPORATE', '#ff9a40', 'up'], ['CONDENSE', '#ffffff', 'cloud'], ['PRECIPITATE', '#7EC8F2', 'rain'], ['COLLECT', '#2a7fc0', 'sea']];
    steps.forEach(([label, col, icon], i) => {
      const k = outBack((u - 0.35 - i * 0.3) / 0.35);
      if (k <= 0) return;
      const x = cx + Math.cos(ang[i]) * R, y = cy + Math.sin(ang[i]) * R;
      g.save(); g.translate(x, y); g.scale(k, k);
      g.fillStyle = col; g.beginPath(); g.arc(0, 0, IR, 0, 7); g.fill();
      g.strokeStyle = C.night; g.lineWidth = 6; g.stroke();
      g.strokeStyle = C.night; g.fillStyle = C.night; g.lineWidth = 9; g.lineCap = 'round';
      if (icon === 'up') { for (const dx of [-22, 0, 22]) { g.beginPath(); g.moveTo(dx, 32); g.bezierCurveTo(dx - 14, 10, dx + 14, -6, dx, -28); g.stroke(); } }
      if (icon === 'cloud') { g.fillStyle = '#9fb0c8'; g.beginPath(); g.arc(-24, 8, 22, 0, 7); g.arc(4, -10, 28, 0, 7); g.arc(28, 8, 20, 0, 7); g.fill(); g.fillRect(-24, 8, 52, 22); }
      if (icon === 'rain') { for (const [dx, dy] of [[-22, -20], [6, -4], [26, -26], [-6, 22], [22, 18]]) { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx - 6, dy + 18); g.stroke(); } }
      if (icon === 'sea') { g.strokeStyle = '#fff'; for (const dy of [-12, 14]) { g.beginPath(); for (let x = -40; x <= 40; x += 4) g.lineTo(x, dy + Math.sin(x * 0.15) * 8); g.stroke(); } }
      g.restore();
      // labels sit outside the ring: left of the left step, right of the right one, above the top, below the bottom
      g.font = '46px Luckiest'; g.textBaseline = 'middle';
      const side = [[-IR - 22, 4, 'right'], [0, -IR - 36, 'center'], [IR + 22, 4, 'left'], [0, IR + 36, 'center']][i];
      g.textAlign = side[2];
      g.globalAlpha = a * clamp(k, 0, 1); g.lineWidth = 8; g.strokeStyle = C.night; g.fillStyle = col === '#2a7fc0' ? '#5aaee8' : col;
      g.strokeText(label, x + side[0], y + side[1]); g.fillText(label, x + side[0], y + side[1]); g.globalAlpha = a;
    });
    // a bright drop running round and round
    if (u > 1.6) { const p = Math.PI + (u - 1.6) * 2.2; g.fillStyle = C.lgold; g.shadowColor = C.lgold; g.shadowBlur = 30; g.beginPath(); g.arc(cx + Math.cos(p) * R, cy + Math.sin(p) * R, 17, 0, 7); g.fill(); g.shadowColor = 'transparent'; }
    g.fillStyle = C.lgold; g.font = '50px Luckiest'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tl = (it.title || 'ROUND AND|ROUND!').split('|');
    tl.forEach((s, j) => g.fillText(s, cx, cy + (j - (tl.length - 1) / 2) * 56 + 4));
    g.restore();
  },
  // quiz panel: q, options [a, b, c], answer index, ring = seconds counted down from `ringAt`, reveal at `reveal`
  quiz(g, u, it) {
    const dur = it.dur ?? 10, a = env(u, dur, 0.35, 0.4);
    if (a <= 0) return;
    const yOff = (1 - outBack(u / 0.5)) * 500;
    g.save(); g.globalAlpha = a; g.translate(0, yOff);
    // header
    g.font = '64px Luckiest'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = C.scarlet; rrect(g, W / 2 - 330, 560, 660, 96, 48); g.fill();
    g.fillStyle = '#fff'; g.fillText(it.title || 'SELAH STOP!', W / 2, 614);
    g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
    g.fillStyle = C.parch; rrect(g, 210, 660, W - 420, 380, 34); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = C.gold; g.lineWidth = 6; rrect(g, 222, 672, W - 444, 356, 26); g.stroke();
    g.fillStyle = C.night; g.font = '600 50px Fredoka';
    wrap(g, it.q, W - 640).forEach((l, i, arr) => g.fillText(l.join(' '), W / 2 - 60, 735 + i * 58 - (arr.length - 1) * 20));
    const rv = it.reveal !== undefined && u >= it.reveal;
    const n = it.options.length, ow = (W - 560 - (n - 1) * 30) / n;
    it.options.forEach((o, i) => {
      const x = 280 + i * (ow + 30), y = 840;
      const right = i === it.answer;
      const pop = rv && right ? 1 + 0.08 * Math.sin(clamp((u - it.reveal) / 0.3, 0, 1) * Math.PI) : 1;
      g.save(); g.translate(x + ow / 2, y + 70); g.scale(pop, pop);
      g.globalAlpha = a * (rv && !right ? 0.4 : 1);
      g.fillStyle = rv && right ? C.green : C.night; rrect(g, -ow / 2, -62, ow, 124, 30); g.fill();
      g.fillStyle = C.lgold; g.beginPath(); g.arc(-ow / 2 + 64, 0, 40, 0, 7); g.fill();
      g.fillStyle = C.night; g.font = '54px Luckiest'; g.fillText('ABC'[i], -ow / 2 + 64, 4);
      g.fillStyle = '#fff'; g.font = '600 40px Fredoka'; g.textAlign = 'left';
      const ls = wrap(g, o, ow - 150);
      ls.forEach((l, k) => g.fillText(l.join(' '), -ow / 2 + 122, 2 + (k - (ls.length - 1) / 2) * 44));
      g.textAlign = 'center';
      if (rv && right) { g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(ow / 2 - 80, 0); g.lineTo(ow / 2 - 62, 18); g.lineTo(ow / 2 - 34, -20); g.stroke(); }
      g.restore();
    });
    // countdown ring
    if (it.ringAt !== undefined) {
      const left = clamp((it.ring ?? 5) - (u - it.ringAt), 0, it.ring ?? 5);
      if (u >= it.ringAt && !rv) {
        const cx = W - 300, cy = 700;
        g.fillStyle = C.night; g.beginPath(); g.arc(cx, cy, 78, 0, 7); g.fill();
        g.strokeStyle = 'rgba(243,227,189,0.25)'; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, 60, 0, 7); g.stroke();
        g.strokeStyle = left < 1.5 ? C.red : C.lgold; g.lineCap = 'round';
        g.beginPath(); g.arc(cx, cy, 60, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left / (it.ring ?? 5)); g.stroke();
        g.fillStyle = '#fff'; g.font = '800 72px Baloo'; g.fillText(String(Math.ceil(left - 1e-6) || 0), cx, cy + 6);
      }
    }
    g.restore();
  },
  // confetti burst for a right answer: pieces shoot up from two bottom corners and flutter down
  confetti(g, u, it) {
    const dur = it.dur ?? 3.2;
    if (u < 0 || u > dur) return;
    const cols = [C.scarlet, C.lgold, C.green, C.sky, '#ffffff', '#ff8fb0'];
    const hs = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    g.save();
    for (let i = 0; i < 180; i++) {
      const side = i % 2 ? 1 : -1;
      const x0 = W / 2 + side * (W / 2 - 40), y0 = H + 20;
      const vx = -side * (300 + hs(i, 1) * 900), vy = -(1100 + hs(i, 2) * 900);
      const tt = Math.max(0, u - hs(i, 3) * 0.25);
      const drag = 1 - Math.exp(-tt * 2.2);
      const x = x0 + vx * drag / 2.2 + Math.sin(tt * (3 + hs(i, 4) * 4) + i) * 30;
      const y = y0 + vy * drag / 2.2 + 260 * tt * tt * 0.5 + 120 * tt;
      const a = clamp((dur - u) / 0.6, 0, 1);
      if (y > H + 40 || a <= 0) continue;
      g.save(); g.translate(x, y); g.rotate(tt * (4 + hs(i, 5) * 8)); g.scale(1, Math.cos(tt * (6 + hs(i, 6) * 6)));
      g.globalAlpha = a; g.fillStyle = cols[i % cols.length];
      if (i % 3 === 0) { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); } else g.fillRect(-12, -6, 24, 12);
      g.restore();
    }
    g.restore();
  },
  // name tag for the roll call: name, place, color
  name(g, u, it) {
    const dur = it.dur ?? 2.5, a = env(u, dur, 0.2, 0.3);
    if (a <= 0) return;
    const x = (it.x ?? 90) - (1 - outBack(u / 0.4)) * 700, y = it.y ?? 820;
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-0.03);
    g.font = '86px Luckiest';
    const nw = g.measureText(it.text).width;
    g.font = '600 38px Fredoka';
    const pw = it.place ? g.measureText(it.place).width : 0;
    const w = Math.max(nw, pw) + 90;
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.fillStyle = it.color || C.scarlet; rrect(g, 0, 0, w, it.place ? 170 : 120, 24); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#fff'; g.font = '86px Luckiest'; g.textBaseline = 'middle'; g.fillText(it.text, 45, 66);
    if (it.place) {
      g.fillStyle = C.night; rrect(g, 30, 118, pw + 30, 50, 25); g.fill();
      g.fillStyle = C.parch; g.font = '600 38px Fredoka'; g.fillText(it.place, 45, 144);
    }
    g.restore();
  },
  // sing-along lyrics: lines = [[[syllable, t0, t1], ...], ...] (seconds from it.t); "-" joins a syllable to the next
  lyrics(g, u, it) {
    const dur = it.dur ?? 30, a = env(u, dur, 0.3, 0.6);
    if (a <= 0) return;
    const lines = it.lines;
    // a line comes in 0.7 s before its first syllable, but never before the last syllable of the line before it
    const start = lines.map((l, i) => i === 0 ? l[0][1] - 0.7 : Math.max(lines[i - 1][lines[i - 1].length - 1][1] + 0.12, l[0][1] - 0.7));
    let li = -1;
    for (let i = 0; i < lines.length; i++) if (u >= start[i]) li = i;
    if (li < 0) return;
    const line = lines[li];
    const tIn = start[li], tOut = li + 1 < lines.length ? start[li + 1] : dur;
    const la = clamp((u - tIn) / 0.25, 0, 1) * clamp((tOut - u) / 0.2, 0, 1);
    g.save(); g.globalAlpha = a * la;
    g.font = '64px Luckiest'; g.textBaseline = 'alphabetic';
    // build words from syllables
    const parts = line.map(([s, t0, t1]) => ({ s: s.replace(/-$/, ''), join: s.endsWith('-'), t0, t1 }));
    let total = 0;
    const widths = parts.map((q, i) => { const w = g.measureText(q.s + (q.join || i === parts.length - 1 ? '' : ' ')).width; total += w; return w; });
    const y = it.y ?? 1000;
    let x = W / 2 - total / 2;
    // pill behind
    g.fillStyle = 'rgba(29,27,58,0.72)'; rrect(g, x - 40, y - 74, total + 80, 100, 50); g.fill();
    let ballX = null, ballY = 0;
    parts.forEach((q, i) => {
      const sung = u >= q.t0;
      g.lineWidth = 9; g.strokeStyle = '#120f28'; g.strokeText(q.s, x, y);
      g.fillStyle = sung ? C.lgold : C.parch; g.fillText(q.s, x, y);
      const sw = g.measureText(q.s).width;
      if (u >= q.t0 - 0.05 && u < q.t1 + 0.05) { const k = clamp((u - q.t0) / Math.max(0.1, q.t1 - q.t0), 0, 1); ballX = x + sw / 2; ballY = y - 84 - Math.sin(Math.PI * Math.min(1, k * 1.6)) * 22; }
      x += widths[i];
    });
    if (ballX !== null) {
      g.fillStyle = C.scarlet; g.beginPath(); g.arc(ballX, ballY, 13, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(ballX - 4, ballY - 4, 4, 0, 7); g.fill();
    }
    g.restore();
  },
  // big centered title (location cards, segment titles)
  title(g, u, it) {
    const dur = it.dur ?? 3, a = env(u, dur, 0.3, 0.5);
    if (a <= 0) return;
    const s = lerp(0.85, 1, outBack(u / 0.5)) + u * 0.01;
    g.save(); g.globalAlpha = a; g.translate(W / 2, H * (it.y ?? 0.42)); g.scale(s, s);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${it.size ?? 130}px Luckiest`;
    g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = C.night; g.strokeText(it.text, 0, 0);
    const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, '#FFE58A'); gr.addColorStop(1, C.gold);
    g.fillStyle = gr; g.fillText(it.text, 0, 0);
    if (it.sub) { g.font = '600 46px Fredoka'; g.lineWidth = 10; g.strokeText(it.sub, 0, 110); g.fillStyle = C.parch; g.fillText(it.sub, 0, 110); }
    g.restore();
  },
  logo(g, u, it) {
    const dur = it.dur ?? 4, a = env(u, dur, 0.2, 0.5);
    if (a <= 0) return;
    const s = outBack(u / 0.6);
    g.save(); g.globalAlpha = a; g.translate(W / 2, H * (it.y ?? 0.45)); g.scale(s, s);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    // Alpha and Omega flanking the title
    g.font = 'bold 150px Lora'; g.lineWidth = 16; g.strokeStyle = C.night;
    for (const [ch, x] of [['Α', -660], ['Ω', 660]]) { g.strokeText(ch, x, 30); g.fillStyle = C.scarlet; g.fillText(ch, x, 30); }
    g.font = '64px Luckiest'; g.lineWidth = 14; g.strokeText('THE', 0, -112); g.fillStyle = C.parch; g.fillText('THE', 0, -112);
    g.font = '150px Luckiest'; g.lineWidth = 26; g.strokeText('ALPHA & OMEGA', 0, 0);
    const gr = g.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#FFF0A8'); gr.addColorStop(0.5, C.lgold); gr.addColorStop(1, '#D89A2A');
    g.fillStyle = gr; g.fillText('ALPHA & OMEGA', 0, 0);
    g.font = '190px Luckiest'; g.lineWidth = 28; g.strokeText('MAP', 0, 160); g.fillStyle = gr; g.fillText('MAP', 0, 160);
    // the scarlet thread draws itself underneath
    const k = clamp((u - 0.4) / 1.0, 0, 1);
    g.strokeStyle = C.scarlet; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath();
    for (let x = -560; x <= -560 + 1120 * k; x += 10) g.lineTo(x, 262 + Math.sin(x * 0.012) * 14);
    g.stroke();
    // a sparkle sweeping across
    const sx = lerp(-800, 800, clamp((u - 0.8) / 0.9, 0, 1));
    if (u > 0.8 && u < 1.7) { const sg = g.createRadialGradient(sx, -20, 0, sx, -20, 120); sg.addColorStop(0, 'rgba(255,255,240,0.9)'); sg.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = sg; g.globalCompositeOperation = 'lighter'; g.fillRect(sx - 120, -140, 240, 240); }
    g.restore();
  },
  // memory verse: huge card, words light up as sung/spoken
  memory(g, u, it) { DRAW.verse(g, u, { ...it, big: true, y: it.y ?? 0.5 }); },
  // full-screen end slate (the video's last 20 seconds, burned in: "Made for Kids" videos get no end screens).
  // Memory verse, then "Next time on the Map", then the logo; it opens on a hard cut (no fade up from black).
  endslate(g, u, it) {
    const T1 = it.verseDur ?? 7.5, T2 = T1 + (it.nextDur ?? 5.5);
    g.save();
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2c2766'); bg.addColorStop(1, '#1D1B3A');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const r = rng(7);
    for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * H, tw = 0.5 + 0.5 * Math.sin(u * 2 + i); g.fillStyle = `rgba(255,230,160,${0.12 + 0.35 * tw})`; g.beginPath(); g.arc(x, y, 1 + r() * 2.5, 0, 7); g.fill(); }
    // the scarlet thread drifting across the bottom
    g.strokeStyle = C.scarlet; g.lineWidth = 7; g.lineCap = 'round'; g.globalAlpha = 0.85; g.beginPath();
    for (let x = -20; x <= W + 20; x += 12) g.lineTo(x, H - 110 + Math.sin(x * 0.006 + u * 0.8) * 26);
    g.stroke(); g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const fade = (a0, a1) => clamp((u - a0) / 0.4, 0, 1) * clamp((a1 - u) / 0.4, 0, 1);
    // 1. the memory verse
    let a = fade(-1, T1);
    if (a > 0) {
      g.globalAlpha = a;
      g.font = '92px Luckiest'; g.lineWidth = 16; g.strokeStyle = C.night; g.strokeText('MEMORY VERSE', W / 2, 170);
      g.fillStyle = C.lgold; g.fillText('MEMORY VERSE', W / 2, 170);
      g.font = 'italic 600 74px Lora';
      const lines = wrap(g, it.verse || 'In the beginning God created the heaven and the earth.', 1500);
      const toks = lines.flat(), per = Math.min(0.45, 4.2 / toks.length);
      let k = 0;
      lines.forEach((ln, li) => {
        const lw = g.measureText(ln.join(' ')).width; let x = W / 2 - lw / 2; const y = 420 + li * 104;
        g.textAlign = 'left';
        for (const w of ln) {
          const on = u > 0.6 + k * per;
          g.fillStyle = on ? C.parch : 'rgba(243,227,189,0.35)'; g.fillText(w, x, y);
          x += g.measureText(w + ' ').width; k++;
        }
        g.textAlign = 'center';
      });
      g.font = '700 54px Fredoka'; g.fillStyle = C.gold; g.fillText(it.ref || 'Genesis 1:1', W / 2, 440 + lines.length * 104 + 30);
      if (it.mission) {
        // the Map Mission: one thing to do at home before next week (made-for-kids videos have no comments, so the
        // call to action is something to do, not something to type)
        const y0 = 440 + lines.length * 104 + 108;
        g.font = '52px Luckiest'; g.lineWidth = 10; g.strokeStyle = C.night; g.strokeText('MAP MISSION', W / 2, y0); g.fillStyle = C.lgold; g.fillText('MAP MISSION', W / 2, y0);
        g.font = '600 40px Fredoka'; g.fillStyle = C.parch;
        wrap(g, it.mission, 1400).forEach((ln, i) => g.fillText(ln.join(' '), W / 2, y0 + 58 + i * 48));
      } else {
        g.font = '500 38px Fredoka'; g.fillStyle = 'rgba(243,227,189,0.8)'; g.fillText(it.verseNote || 'Say it with your family tonight!', W / 2, 440 + lines.length * 104 + 120);
      }
    }
    // 2. next time on the Map: Day Two, the waters above and the waters below
    a = fade(T1, T2);
    if (a > 0) {
      g.globalAlpha = a;
      const v = u - T1;
      if (it.window) {
        // a window onto next week's footage: the hole is cut out of this layer and the clips play underneath
        const wx = W / 2 - 480, wy = 268, ww = 960, wh = 540;
        g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = `rgba(0,0,0,${a})`; rrect(g, wx, wy, ww, wh, 26); g.fill(); g.restore();
        g.strokeStyle = C.gold; g.lineWidth = 8; rrect(g, wx - 4, wy - 4, ww + 8, wh + 8, 30); g.stroke();
        const pop = 1 + 0.08 * Math.max(0, 1 - v / 0.35);
        g.save(); g.translate(W / 2, 150); g.scale(pop, pop);
        g.font = '92px Luckiest'; g.lineWidth = 16; g.strokeStyle = C.night; g.strokeText(it.head || 'NEXT TIME ON THE MAP', 0, 0);
        g.fillStyle = C.lgold; g.fillText(it.head || 'NEXT TIME ON THE MAP', 0, 0); g.restore();
        g.font = '600 56px Fredoka'; g.lineWidth = 10; g.strokeStyle = C.night; g.strokeText(it.next, W / 2, 878); g.fillStyle = C.parch; g.fillText(it.next, W / 2, 878);
        g.font = '500 36px Fredoka'; g.fillStyle = 'rgba(243,227,189,0.85)'; g.fillText(it.read || '', W / 2, 938);
      } else {
      g.font = '84px Luckiest'; g.lineWidth = 16; g.strokeStyle = C.night; g.strokeText(it.head || 'NEXT TIME ON THE MAP', W / 2, 190);
      g.fillStyle = C.lgold; g.fillText(it.head || 'NEXT TIME ON THE MAP', W / 2, 190);
      // a little picture: sky above, the firmament, the waters below
      const px = W / 2, py = 520, pw = 760, ph = 330;
      g.save(); rrect(g, px - pw / 2, py - ph / 2, pw, ph, 28); g.clip();
      const sk = g.createLinearGradient(0, py - ph / 2, 0, py); sk.addColorStop(0, '#5aa8e8'); sk.addColorStop(1, '#bfe4ff');
      g.fillStyle = sk; g.fillRect(px - pw / 2, py - ph / 2, pw, ph / 2);
      const sea = g.createLinearGradient(0, py, 0, py + ph / 2); sea.addColorStop(0, '#2f7fc8'); sea.addColorStop(1, '#1c4f8a');
      g.fillStyle = sea; g.fillRect(px - pw / 2, py, pw, ph / 2);
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = `rgba(255,255,255,${0.5 - k * 0.1})`; g.lineWidth = 5; g.beginPath();
        for (let x = px - pw / 2; x <= px + pw / 2; x += 8) g.lineTo(x, py + 40 + k * 32 + Math.sin(x * 0.03 + v * 3 + k) * 8);
        g.stroke();
      }
      for (let k = 0; k < 3; k++) { const cx = px - 240 + k * 230 + Math.sin(v * 0.6 + k) * 20, cy = py - 100 + (k % 2) * 30; g.fillStyle = 'rgba(255,255,255,0.92)'; for (const [dx, dy, rr] of [[0, 0, 34], [36, -12, 40], [74, 0, 32]]) { g.beginPath(); g.arc(cx + dx, cy + dy, rr, 0, 7); g.fill(); } }
      if (it.pic === 'land') {
        // Day Three: dry land rises out of the sea and the first green things come up on it
        const rise = outCubic(clamp(v / 1.4, 0, 1));
        g.fillStyle = '#8a6a3c'; g.beginPath(); g.moveTo(px - 300, py + ph / 2);
        for (let x = -300; x <= 300; x += 10) g.lineTo(px + x, py + 60 - rise * (120 * Math.cos(x / 300 * Math.PI / 2)) + Math.sin(x * 0.05) * 6);
        g.lineTo(px + 300, py + ph / 2); g.fill();
        g.fillStyle = '#4fae4a'; g.beginPath(); g.moveTo(px - 300, py + ph / 2);
        for (let x = -300; x <= 300; x += 10) g.lineTo(px + x, py + 66 - rise * (120 * Math.cos(x / 300 * Math.PI / 2)));
        g.lineTo(px + 300, py + 76); g.lineTo(px - 300, py + 76); g.fill();
        for (let k = 0; k < 9; k++) {
          const x = -240 + k * 60, top = py + 62 - 120 * Math.cos(x / 300 * Math.PI / 2), grow = clamp((v - 1.2 - k * 0.12) / 0.5, 0, 1);
          if (grow <= 0) continue;
          g.strokeStyle = '#2f8a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(px + x, top); g.lineTo(px + x, top - 34 * grow); g.stroke();
          g.fillStyle = '#6cc35a'; for (const sgn of [-1, 1]) { g.beginPath(); g.ellipse(px + x + sgn * 10 * grow, top - 30 * grow, 11 * grow, 5 * grow, sgn * 0.5, 0, 7); g.fill(); }
        }
      } else {
        const sep = clamp(v / 1.2, 0, 1);
        g.fillStyle = `rgba(255,236,170,${0.85 * sep})`; g.fillRect(px - pw / 2, py - 6 * sep, pw, 12 * sep);
      }
      g.restore();
      g.strokeStyle = C.gold; g.lineWidth = 6; rrect(g, px - pw / 2, py - ph / 2, pw, ph, 28); g.stroke();
      g.font = '600 58px Fredoka'; g.fillStyle = C.parch; g.fillText(it.next || 'Day Two: the waters above and the waters below!', W / 2, 805);
      g.font = '500 38px Fredoka'; g.fillStyle = 'rgba(243,227,189,0.8)'; g.fillText(it.read || 'Read ahead: Genesis 1:6-8', W / 2, 885);
      }
    }
    // 3. the logo, and this episode's Map Clue: one letter of Grandpa's margin note (Season 1 spells a word per arc)
    if (u > T2 - 0.2) { g.globalAlpha = 1; DRAW.logo(g, u - T2 + 0.2, { dur: (it.dur ?? 20) - T2 + 0.2, y: it.clue ? 0.36 : 0.42 }); }
    if (it.clue && u > T2 + 0.5) {
      const v = u - T2 - 0.5, end = (it.dur ?? 20) - T2 - 0.5;
      const a3 = clamp(v / 0.25, 0, 1) * clamp((end - v) / 0.5, 0, 1), pop = outBack(v / 0.45), y = 850;
      g.globalAlpha = a3; g.textBaseline = 'middle';
      g.save(); g.translate(W / 2, y); g.scale(pop, pop); g.rotate(-0.06 + 0.03 * Math.sin(v * 3));
      g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
      g.fillStyle = C.parch; rrect(g, -78, -78, 156, 156, 18); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = C.gold; g.lineWidth = 6; rrect(g, -70, -70, 140, 140, 14); g.stroke();
      g.font = '120px Luckiest'; g.fillStyle = C.scarlet; g.textAlign = 'center'; g.fillText(it.clue.letter, 0, 10);
      g.restore();
      g.textAlign = 'right'; g.font = '62px Luckiest'; g.lineWidth = 12; g.strokeStyle = C.night;
      g.strokeText(`MAP CLUE #${it.clue.n}`, W / 2 - 120, y); g.fillStyle = C.lgold; g.fillText(`MAP CLUE #${it.clue.n}`, W / 2 - 120, y);
      g.textAlign = 'left'; g.font = '600 42px Fredoka'; g.fillStyle = C.parch;
      g.fillText(it.clue.note || `Write it down! Collect all ${it.clue.total ?? 8}.`, W / 2 + 120, y);
      g.textAlign = 'center';
    }
    g.restore();
  },
  // a quick color wash (e.g. the white of "Let there be light" on top of everything)
  wash(g, u, it) {
    const a = clamp(u / (it.in ?? 0.2), 0, 1) * clamp(((it.dur ?? 1) - u) / (it.out ?? 0.6), 0, 1) * (it.amt ?? 1);
    if (a <= 0) return;
    g.fillStyle = it.color || '#fff'; g.globalAlpha = a; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  },
};

// spread spoken word times over the card's words (they can differ in count from the recording)
function mapTimes(toks, words) {
  if (words.length === toks.length) return words.map(w => [w[1], w[2]]);
  const t0 = words[0][1], t1 = words[words.length - 1][2];
  return toks.map((_, i) => [lerp(t0, t1, i / toks.length), lerp(t0, t1, (i + 1) / toks.length)]);
}

export class Gfx {
  constructor() {
    this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = H;
    this.g = this.cv.getContext('2d');
  }
  active(items, t) { return items.filter(it => t >= it.t && t < it.t + (it.dur ?? 3) + 0.05); }
  draw(items, t) {
    const g = this.g;
    g.clearRect(0, 0, W, H);
    for (const it of this.active(items, t)) { g.save(); DRAW[it.kind](g, t - it.t, it); g.restore(); }
    return this.cv;
  }
}
