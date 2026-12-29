// ------------------------------------------------------------------------
// Director: horse choreography, compositing, lyrics, titles
// ------------------------------------------------------------------------
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const bufA = off(W, H), bctx = bufA.getContext('2d');
const hbuf = off(W, H), hctx = hbuf.getContext('2d');
const LEAP_T = (evOf('leap')[0] || { t: 68.125 }).t;

const GAIT_SEGS = [
  [-9, 5.0, 'stand'], [5.0, 10.0, 'gallop'], [10.0, 30.0, 'trot'], [30.0, 50.2, 'gallop'], [50.2, 58.8, 'fly'],
  [58.8, 60.4, 'gallop'], [60.4, LEAP_T - 0.55, 'trot'], [LEAP_T - 0.55, LEAP_T + 0.75, 'fly'], [LEAP_T + 0.75, 80.0, 'trot'],
  [80.0, 100.0, 'gallop'], [100.0, 110.3, 'trot'], [110.3, 111.7, 'rear'], [111.7, 999, 'fly']];

function horseState(t) {
  const gaits = {};
  let tot = 0;
  for (const [a, b, g] of GAIT_SEGS) {
    const w = smooth(a - 0.22, a + 0.22, t) * (1 - smooth(b - 0.22, b + 0.22, t));
    if (w > 0) { gaits[g] = (gaits[g] || 0) + w; tot += w; }
  }
  for (const k in gaits) gaits[k] /= tot;
  let x = HX, y = HY0;
  // take-off and sky
  const up = easeInOut(smooth(50.15, 51.6, t)) * (1 - easeInOut(smooth(58.5, 60.2, t)));
  y = lerp(y, 470 + 26 * Math.sin(t * 1.3), up);
  x += 60 * up * Math.sin((t - 50) * 0.5);
  // leap over the stream
  const lu = (t - (LEAP_T - 0.55)) / 1.3;
  if (lu > 0 && lu < 1) y -= 200 * Math.sin(Math.PI * lu);
  // build: rear then rise into the night sky
  const rise = easeInOut(smooth(111.6, 112.8, t));
  y = lerp(y, 440 + 34 * Math.sin(t * 1.15), rise);
  x += rise * (70 * Math.sin((t - 112.5) * 0.33) - 40);
  // glide down at the end of the tag
  const glide = easeInOut(smooth(138.5, 140.4, t));
  y = lerp(y, 520, glide);
  const onGround = 1 - Math.max(up, rise);
  const speedN = clamp(speedAt(t) / 700);
  // eyes: asleep at dawn, wake with the neigh
  const eye = smooth(2.0, 2.5, t);
  const riderEye = smooth(2.9, 3.3, t);
  const blink = (hash(Math.floor(t / 2.7)) > 0.55) && ((t % 2.7) < 0.12) && t > 3;
  const blink2 = (hash(Math.floor(t / 3.1) + 9) > 0.5) && ((t % 3.1) < 0.12) && t > 4;
  const glowA = smooth(0.6, 2.2, t) * (1 - smooth(3.6, 5.5, t)) + 0.6 * Math.max(up, rise) + 0.8 * smooth(110.2, 112.4, t) * (1 - smooth(113, 115, t));
  const alpha = 1 - smooth(139.9, 140.6, t);
  return { x, y, t, p: t / BEAT, gaits, speedN, eye, riderEye, blink, blink2, glow: clamp(glowA), onGround, alpha,
    headTilt: t > 140 ? 0 : 0, smile: 1 };
}

// ---------------------------------------------------------- particles --
function sparkleTrail(c, t) {
  const RATE = 40, LIFE = 1.5;
  const tn = Math.floor(t * RATE);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < LIFE * RATE; k++) {
    const te = (tn - k) / RATE, age = t - te;
    if (te < 0) continue;
    const hs = horseState(te);
    const flying = (hs.gaits.fly || 0) + (hs.gaits.rear || 0) * 0.5 + (te < 5 ? hs.glow * 0.7 : 0);
    if (flying < 0.2 || hs.alpha < 0.05) continue;
    const r = hash(tn - k);
    const shift = (worldX(t) - worldX(te)) * 0.55 + age * 40;
    const x = hs.x - 150 * HS + (r - 0.5) * 60 - shift, y = hs.y - 10 + (hash(tn - k + 7) - 0.5) * 70 + age * 30;
    const a = clamp(1 - age / LIFE) * flying * hs.alpha;
    const col = ['#fff3c0', '#ffd27a', '#ff9ad8', '#9ae8ff'][(tn - k) & 3];
    glow(c, x, y, 26 * a + 6, col, 0.55 * a);
    if (((tn - k) % 3) === 0) { c.fillStyle = rgba('#ffffff', a); star4(c, x, y, 9 * a + 2, age * 3); c.fill(); }
  }
  c.restore();
}
function dust(c, t, color) {
  const b0 = Math.floor(t / (BEAT / 2));
  for (let k = 0; k < 10; k++) {
    const b = b0 - k, te = b * BEAT / 2, age = t - te;
    if (te < 0) continue;
    const hs = horseState(te);
    const g = (hs.gaits.gallop || 0) + 0.5 * (hs.gaits.trot || 0);
    if (g < 0.3 || hs.onGround < 0.9) continue;
    const shift = worldX(t) - worldX(te);
    for (let j = 0; j < 3; j++) {
      const r = hash2(b, j);
      const x = hs.x - 110 + j * 60 - shift - age * 40 * r, y = GY + 4 - age * (18 + 14 * r);
      const rad = 14 + age * 70 * (0.6 + r * 0.6), a = clamp(1 - age / 1.25) * 0.32 * g;
      c.fillStyle = rgba(color, a); circle(c, x, y, rad); c.fill();
    }
  }
}

// ----------------------------------------------------------- lyrics --
const FONT_HI = "800 64px 'Baloo 2'", FONT_RO = "600 31px 'Poppins'";
function lineTiming(ln, i) {
  const notes = ln.notes;
  const first = notes[0].t, last = notes[notes.length - 1];
  const next = SONGD.lines[i + 1];
  const showA = first - 0.32;
  let showB = last.t + Math.min(last.dur, 1.6) + 0.35;
  if (next && next.notes[0].t - 0.32 < showB) showB = next.notes[0].t - 0.32;
  return [showA, showB];
}
function wordLayout(c, ln, font, key, gap = 1) {
  c.font = font;
  const parts = [];
  let x = 0;
  ln.words.forEach((w, i) => {
    const tok = w[key];
    const txt = tok.pre + tok.core + tok.post;
    const wd = c.measureText(txt).width;
    parts.push({ txt, x, w: wd, wi: i });
    x += wd + (tok.hy ? 0 : c.measureText(' ').width * gap + (gap > 1 ? 10 : 0));
  });
  return { parts, width: x };
}
function wordProgress(ln, wi, t) {
  const w = ln.words[wi];
  const a = ln.notes[w.syl0], b = ln.notes[w.syl0 + w.nsyl - 1];
  const ws = a.t - 0.04, we = b.t + Math.min(b.dur, 0.6) * 0.9;
  return clamp((t - ws) / (we - ws));
}
function drawLyrics(c, t) {
  SONGD.lines.forEach((ln, i) => {
    const [a, b] = lineTiming(ln, i);
    if (t < a || t > b) return;
    const fin = smooth(a, a + 0.2, t), fout = 1 - smooth(b - 0.2, b, t);
    const alpha = Math.min(fin, fout);
    const slide = (1 - fin) * 30 - (1 - fout) * 30;
    const L1 = wordLayout(c, ln, FONT_HI, 'hi', 1.35), L2 = wordLayout(c, ln, FONT_RO, 'ro', 1);
    const pw = Math.max(L1.width, L2.width) + 150;
    const py = 884 + slide;
    c.save(); c.globalAlpha = alpha;
    // panel
    const pg = c.createLinearGradient(0, py, 0, py + 166);
    pg.addColorStop(0, 'rgba(28,12,48,0.62)'); pg.addColorStop(1, 'rgba(18,8,32,0.46)');
    c.fillStyle = pg; rrect(c, W / 2 - pw / 2, py, pw, 166, 34); c.fill();
    c.strokeStyle = 'rgba(255,207,74,0.55)'; c.lineWidth = 2.5; rrect(c, W / 2 - pw / 2 + 6, py + 6, pw - 12, 154, 29); c.stroke();
    // little diamonds on the ends
    [-1, 1].forEach(d => { c.fillStyle = '#ffcf4a'; c.save(); c.translate(W / 2 + d * (pw / 2 - 6), py + 83); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore(); });
    // hindi
    const x0 = W / 2 - L1.width / 2, y0 = py + 82;
    c.font = FONT_HI; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    L1.parts.forEach(p => {
      const pr = wordProgress(ln, p.wi, t);
      const pop = 1 + 0.07 * Math.exp(-Math.pow((pr - 0.12) * 5, 2)) * (pr > 0 && pr < 1 ? 1 : 0);
      c.save(); c.translate(x0 + p.x + p.w / 2, y0 - 20); c.scale(pop, pop); c.translate(-(x0 + p.x + p.w / 2), -(y0 - 20));
      c.strokeStyle = 'rgba(30,8,20,0.9)'; c.lineWidth = 9; c.strokeText(p.txt, x0 + p.x, y0);
      c.fillStyle = '#fff7ea'; c.fillText(p.txt, x0 + p.x, y0);
      if (pr > 0) {
        c.save(); c.beginPath(); c.rect(x0 + p.x - 4, y0 - 80, (p.w + 8) * pr, 110); c.clip();
        const hg = c.createLinearGradient(0, y0 - 55, 0, y0 + 12);
        hg.addColorStop(0, '#fff2a8'); hg.addColorStop(0.5, '#ffc23a'); hg.addColorStop(1, '#ff7a1a');
        c.fillStyle = hg; c.fillText(p.txt, x0 + p.x, y0);
        c.restore();
      }
      c.restore();
    });
    // bouncing bindu over the current syllable
    let cur = -1;
    ln.notes.forEach((n, k) => { if (t >= n.t - 0.05 && t < n.t + n.dur) cur = k; });
    if (cur >= 0) {
      const wi = ln.words.findIndex(w => cur >= w.syl0 && cur < w.syl0 + w.nsyl);
      const w = ln.words[wi], p = L1.parts[wi];
      const sfrac = (cur - w.syl0 + 0.5) / w.nsyl;
      const n = ln.notes[cur], u = clamp((t - n.t) / Math.min(n.dur, 0.5));
      const bx = x0 + p.x + p.w * sfrac, by = y0 - 66 - 18 * Math.sin(Math.PI * u);
      c.save(); c.globalCompositeOperation = 'lighter'; glow(c, bx, by, 22, '#ffd27a', 0.8); c.restore();
      c.fillStyle = '#ffe9a0'; circle(c, bx, by, 6); c.fill();
    }
    // roman
    const x1 = W / 2 - L2.width / 2, y1 = py + 134;
    c.font = FONT_RO;
    L2.parts.forEach(p => {
      const pr = wordProgress(ln, p.wi, t);
      c.strokeStyle = 'rgba(30,8,20,0.85)'; c.lineWidth = 6; c.strokeText(p.txt, x1 + p.x, y1);
      c.fillStyle = 'rgba(255,240,220,0.85)'; c.fillText(p.txt, x1 + p.x, y1);
      if (pr > 0) { c.save(); c.beginPath(); c.rect(x1 + p.x - 3, y1 - 40, (p.w + 6) * pr, 60); c.clip(); c.fillStyle = '#ffd04a'; c.fillText(p.txt, x1 + p.x, y1); c.restore(); }
    });
    c.restore();
  });
}

function bubble(c, x, y, txt, sub, a, sc) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc);
  c.font = "700 64px 'Kalam'"; const w = c.measureText(txt).width + 80;
  c.fillStyle = '#fffaf0'; c.strokeStyle = '#3a1a0a'; c.lineWidth = 5;
  rrect(c, -w / 2, -60, w, 110, 50); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(w / 2 - 70, 46); c.lineTo(w / 2 + 10, 96); c.lineTo(w / 2 - 22, 44); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fffaf0'; c.fillRect(w / 2 - 76, 38, 58, 12);
  c.fillStyle = '#d9361a'; c.textAlign = 'center'; c.fillText(txt, 0, 18);
  c.font = "600 26px 'Poppins'"; c.fillStyle = '#ffe9c0'; c.strokeStyle = 'rgba(30,8,20,0.9)'; c.lineWidth = 5;
  c.strokeText(sub, -20, 96); c.fillText(sub, -20, 96);
  c.restore();
}
function drawSpoken(c, t, hs) {
  SONGD.spoken.forEach(sp => {
    const dt = t - sp.t;
    if (dt < -0.2 || dt > 2.6) return;
    if (sp.kind === 'shout') {
      const a = smooth(-0.2, 0.05, dt) * (1 - smooth(1.7, 2.2, dt));
      const sc = 0.6 + 0.4 * easeOutBack(clamp((dt + 0.2) / 0.4));
      bubble(c, hs.x - 300, hs.y - 215, sp.text_hi, sp.text_ro, a, sc);
    }
  });
}
function drawOutroText(c, t) {
  SONGD.spoken.filter(s => s.kind !== 'shout').forEach((sp, i) => {
    const dt = t - sp.t;
    const a = smooth(-0.3, 0.4, dt) * (1 - smooth(2.9, 3.6, dt));
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.textAlign = 'center';
    c.font = "700 76px 'Kalam'"; c.lineJoin = 'round';
    const y = 200 + i * 10 - dt * 6;
    c.strokeStyle = 'rgba(10,5,30,0.85)'; c.lineWidth = 10; c.strokeText(sp.text_hi, 700, y);
    c.fillStyle = '#ffe7b0'; c.fillText(sp.text_hi, 700, y);
    c.font = "600 32px 'Poppins'"; c.lineWidth = 6; c.strokeText(sp.text_ro, 700, y + 54); c.fillStyle = '#d8d0ff'; c.fillText(sp.text_ro, 700, y + 54);
    c.restore();
  });
}

function goldText(c, txt, x, y, font, size, a, outline = 12) {
  c.save(); c.globalAlpha = a; c.font = font; c.textAlign = 'center'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(255,170,60,0.75)'; c.shadowBlur = 36;
  c.strokeStyle = '#4a1606'; c.lineWidth = outline; c.strokeText(txt, x, y);
  c.shadowBlur = 0;
  const g = c.createLinearGradient(0, y - size * 0.9, 0, y + size * 0.2);
  g.addColorStop(0, '#fff7c2'); g.addColorStop(0.45, '#ffcf3a'); g.addColorStop(0.75, '#ff8a1a'); g.addColorStop(1, '#d9481a');
  c.fillStyle = g; c.fillText(txt, x, y);
  c.restore();
}
function drawTitle(c, t) {
  if (t > 9.5) return;
  const out = smooth(7.6, 9.0, t);
  const words = ['लकड़ी', 'का', 'घोड़ा'];
  c.save();
  c.translate(0, -out * 120);
  c.font = "160px 'Yatra One'";
  const ws = words.map(w => c.measureText(w).width), sp = c.measureText(' ').width;
  const total = ws.reduce((a, b) => a + b, 0) + sp * 2;
  let x = W / 2 - total / 2;
  words.forEach((w, i) => {
    const u = clamp((t - 0.6 - i * 0.35) / 0.7);
    if (u > 0) {
      const s = easeOutBack(u);
      c.save(); c.translate(x + ws[i] / 2, 210); c.scale(s, s); c.translate(-(x + ws[i] / 2), -210);
      goldText(c, w, x + ws[i] / 2, 250, "160px 'Yatra One'", 160, clamp(u * 2) * (1 - out));
      c.restore();
    }
    x += ws[i] + sp;
  });
  const sa = smooth(2.0, 2.8, t) * (1 - out);
  c.globalAlpha = sa; c.textAlign = 'center';
  c.font = "700 46px 'Poppins'"; c.fillStyle = '#fff3d6'; c.strokeStyle = 'rgba(40,10,30,0.8)'; c.lineWidth = 7; c.lineJoin = 'round';
  const tag = 'L A K D I   K A   G H O D A';
  c.strokeText(tag, W / 2, 328); c.fillText(tag, W / 2, 328);
  c.globalAlpha = smooth(3.0, 3.8, t) * (1 - out);
  c.font = "700 44px 'Kalam'"; c.fillStyle = '#ffe08a';
  c.strokeText('एक लकड़ी के घोड़े की जादुई सैर', W / 2, 392); c.fillText('एक लकड़ी के घोड़े की जादुई सैर', W / 2, 392);
  c.restore();
  // sparkles around the title
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 26; k++) {
    const ph = (t * 0.7 + hash(k)) % 1, a = Math.sin(ph * Math.PI) * smooth(0.8, 1.6, t) * (1 - out);
    sparkle(c, W / 2 + (hash(k + 1) - 0.5) * 1100, 215 + (hash(k + 2) - 0.5) * 240 - out * 120, 10 + 10 * hash(k + 3), a);
  }
  c.restore();
}
function drawEndCard(c, t) {
  const a = smooth(147.6, 148.8, t);
  if (a <= 0) return;
  c.save();
  c.fillStyle = rgba('#0a0620', 0.55 * a); c.fillRect(0, 0, W, H);
  goldText(c, 'लकड़ी का घोड़ा', W / 2, 455, "150px 'Yatra One'", 150, a);
  c.globalAlpha = smooth(148.4, 149.4, t); c.textAlign = 'center';
  c.font = "700 64px 'Kalam'"; c.fillStyle = '#ffe7b0'; c.fillText('समाप्त', W / 2, 572);
  c.font = "500 28px 'Poppins'"; c.fillStyle = 'rgba(230,220,255,0.85)';
  c.fillText('An original Hindi song for children', W / 2, 652);
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 30; k++) {
    const ph = (t * 0.5 + hash(k + 40)) % 1;
    sparkle(c, W / 2 + (hash(k + 41) - 0.5) * 1200, 440 + (hash(k + 42) - 0.5) * 360, 8 + 10 * hash(k + 43), Math.sin(ph * Math.PI) * a);
  }
  c.restore();
}

// -------------------------------------------------------------- frame --
function sceneLayer(c, name, S, pass) {
  const sc = SCN[name];
  if (pass === 'bg') sc.draw(c, S); else if (sc.fg) sc.fg(c, S);
}
const DUST = { dawn: '#c9a070', village: '#d8b47a', fields: '#d9b77a', river: '#d9b77a', mela: '#dcb87e', night: '#4a4a7a' };

function renderFrame(t) {
  const S = { t, wx: worldX(t) };
  const list = scenesAt(t);
  const hs = horseState(t);
  // camera: beat pulse in choruses, gentle push-in
  const sec = sectionAt(t);
  let zoom = 1;
  if (sec.name.startsWith('chorus') || sec.name === 'tag') zoom += 0.007 * Math.exp(-barPhase(t) * BARD / 0.12);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  // backgrounds (with crossfade)
  list.forEach(([name, w], i) => {
    if (i === 0 || w >= 0.999) { sceneLayer(ctx, name, S, 'bg'); return; }
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, W, H);
    sceneLayer(bctx, name, S, 'bg');
    ctx.globalAlpha = w; ctx.drawImage(bufA, 0, 0); ctx.globalAlpha = 1;
  });
  const main = list[list.length - 1][0];
  if (DUST[main] && t < 112) dust(ctx, t, DUST[main]);
  // shadow
  if (hs.alpha > 0 && t < 112.5) {
    const hgt = clamp((HY0 - hs.y) / 230);
    ctx.fillStyle = `rgba(30,15,10,${0.28 * (1 - hgt) * hs.alpha * hs.onGround})`;
    ellipse(ctx, hs.x + 10, GY + 8, 175 * HS * (1 - 0.5 * hgt), 14 * (1 - 0.5 * hgt)); ctx.fill();
  }
  sparkleTrail(ctx, t);
  // horse
  if (hs.alpha > 0.002) {
    if (hs.alpha >= 0.999) drawHorse(ctx, hs.x, hs.y, HS, hs);
    else {
      hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, W, H);
      drawHorse(hctx, hs.x, hs.y, HS, hs);
      ctx.globalAlpha = hs.alpha; ctx.drawImage(hbuf, 0, 0); ctx.globalAlpha = 1;
    }
  }
  // the toy horse at home
  if (t > 139.8) {
    const ha = smooth(139.8, 141.0, t);
    hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, W, H);
    const lt = t - 139.8, push = 1 + 0.06 * easeInOut(clamp(lt / 12));
    hctx.translate(W / 2, H / 2); hctx.scale(push, push); hctx.translate(-W / 2, -H / 2);
    hctx.save(); hctx.globalCompositeOperation = 'lighter'; glow(hctx, 1330, 760, 260, '#ffd27a', 0.25 * (1 - smooth(144, 149, t))); hctx.restore();
    drawHorse(hctx, 1330, 900 - 165 * 0.78, 0.78, { t, p: 0, gaits: { stand: 1 }, eye: 1 - smooth(145.5, 147.2, t), glow: 0, rider: false, speedN: 0 });
    ctx.globalAlpha = ha; ctx.drawImage(hbuf, 0, 0); ctx.globalAlpha = 1;
  }
  // foregrounds
  list.forEach(([name, w]) => { ctx.globalAlpha = w; sceneLayer(ctx, name, S, 'fg'); ctx.globalAlpha = 1; });
  ctx.restore();
  // flash at the take-off into the final chorus and the finale
  const tfin = (evOf('finale')[0] || { t: 139.4 }).t;
  const fl1 = Math.exp(-Math.pow((t - 112.45) / 0.16, 2)), fl2 = Math.exp(-Math.pow((t - tfin - 0.05) / 0.14, 2));
  [[fl1, hs.x + 40, hs.y - 60], [fl2, W / 2, 380]].forEach(([fl, fx, fy]) => {
    if (fl < 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 1500);
    g.addColorStop(0, rgba('#fff6e0', 0.95 * fl)); g.addColorStop(0.25, rgba('#ffd27a', 0.55 * fl)); g.addColorStop(1, rgba('#ff9a5a', 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  });
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,0,20,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // overlays
  drawTitle(ctx, t);
  drawLyrics(ctx, t);
  drawSpoken(ctx, t, hs);
  drawOutroText(ctx, t);
  drawEndCard(ctx, t);
  // fade from/to black
  const fb = Math.max(1 - smooth(0, 0.8, t), smooth(VIDEO_DUR - 1.4, VIDEO_DUR - 0.1, t));
  if (fb > 0) { ctx.fillStyle = `rgba(0,0,0,${fb})`; ctx.fillRect(0, 0, W, H); }
}

window.renderFrame = renderFrame;
window.VIDEO_DUR = VIDEO_DUR;
window.ready = (async () => {
  const fams = ["800 64px 'Baloo 2'", "600 31px 'Poppins'", "160px 'Yatra One'", "700 64px 'Kalam'", "500 28px 'Poppins'", "700 46px 'Poppins'"];
  await Promise.all(fams.map(f => document.fonts.load(f, 'लकड़ी का घोड़ा Lakdi')));
  await document.fonts.ready;
  return true;
})();

// interactive preview: open index.html?play to watch with sound
if (location.search.includes('play')) {
  const au = new Audio('song.m4a');
  document.body.addEventListener('click', () => au.play());
  const loop = () => { renderFrame(au.currentTime || 0); requestAnimationFrame(loop); };
  window.ready.then(loop);
} else if (location.search.includes('t=')) {
  window.ready.then(() => renderFrame(parseFloat(new URLSearchParams(location.search).get('t'))));
}
