/* Skillful Hands — music notation in SVG: single-note reading cards and full hymn scores
   (grand staff, key and time signatures, ties, fermatas, chord symbols, all verses between the staves). */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T;
  const NS = 'http://www.w3.org/2000/svg';
  const LI = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  const TOP = { treble: 38, bass: 26 }; // diatonic step of the top line: F5, A3
  const SHARP_STEPS = { treble: [38, 35, 39, 36, 33, 37, 34], bass: [24, 21, 25, 22, 19, 23, 20] };
  const FLAT_STEPS = { treble: [34, 37, 33, 36, 32, 35, 31], bass: [20, 23, 19, 22, 18, 21, 17] };
  const ACC = { 1: '♯', '-1': '♭', 0: '♮', 2: '𝄪', '-2': '𝄫' };
  const MUSIC = "'Noto Music', 'Bravura Text', 'Segoe UI Symbol', 'Apple Symbols', serif";

  function spell(midi, key) {
    const s = T.spellInKey(midi, key || 'C');
    const oct = parseInt(s.name.match(/-?\d+$/)[0], 10);
    return { letter: s.letter, acc: s.acc, oct, step: oct * 7 + LI[s.letter] };
  }
  const yOf = (staffY, clef, step, g) => staffY + (TOP[clef] - step) * g / 2;

  // ---------- low-level svg builder ----------
  class Pen {
    constructor() { this.parts = []; }
    line(x1, y1, x2, y2, w = 1, cls = '') { this.parts.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width="${w}" class="${cls || 'ln'}"/>`); }
    text(x, y, s, size, opt = {}) {
      this.parts.push(`<text x="${f(x)}" y="${f(y)}" font-size="${f(size)}" ${opt.anchor ? `text-anchor="${opt.anchor}"` : ''} ${opt.font ? `font-family="${opt.font}"` : ''} ${opt.weight ? `font-weight="${opt.weight}"` : ''} class="${opt.cls || 'tx'}">${SH.ui.esc(s)}</text>`);
    }
    raw(s) { this.parts.push(s); }
    svg(w, h, cls = '') { return `<svg xmlns="${NS}" class="staffsvg ${cls}" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}">${this.parts.join('')}</svg>`; }
  }
  const f = (x) => Math.round(x * 10) / 10;

  function drawStaffLines(p, x1, x2, y, g) { for (let i = 0; i < 5; i++) p.line(x1, y + i * g, x2, y + i * g, 1, 'sl'); }
  function drawClef(p, clef, x, y, g) {
    if (clef === 'treble') p.text(x, y + 3 * g, '𝄞', g * 4, { font: MUSIC, cls: 'glyph' });
    else p.text(x, y + 1 * g, '𝄢', g * 4, { font: MUSIC, cls: 'glyph' });
  }
  function drawKeySig(p, clef, key, x, y, g) {
    const n = T.keyAcc(key || 'C');
    const steps = n > 0 ? SHARP_STEPS[clef] : FLAT_STEPS[clef];
    for (let i = 0; i < Math.abs(n); i++) {
      p.text(x + i * g * 0.95, yOf(y, clef, steps[i], g) + g * 0.45, n > 0 ? '♯' : '♭', g * 2.1, { font: MUSIC, cls: 'glyph' });
    }
    return Math.abs(n) * g * 0.95;
  }
  function drawTime(p, meter, x, y, g) {
    p.text(x, y + 2 * g - 1, String(meter.n), g * 2.2, { anchor: 'middle', weight: 800, cls: 'ts' });
    p.text(x, y + 4 * g - 1, String(meter.d), g * 2.2, { anchor: 'middle', weight: 800, cls: 'ts' });
  }
  function ledgers(p, x, y, clef, step, g, hw) {
    const top = TOP[clef], bottom = top - 8;
    for (let s = bottom - 2; s >= step; s -= 2) p.line(x - hw - 3, yOf(y, clef, s, g), x + hw + 3, yOf(y, clef, s, g), 1.2, 'sl');
    for (let s = top + 2; s <= step; s += 2) p.line(x - hw - 3, yOf(y, clef, s, g), x + hw + 3, yOf(y, clef, s, g), 1.2, 'sl');
  }
  function head(p, x, y, g, hollow, whole, cls) {
    const rx = g * (whole ? 0.78 : 0.66), ry = g * 0.5;
    if (whole) {
      p.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" class="nh ${cls}"/>`);
      p.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx * 0.45)}" ry="${f(ry * 0.72)}" transform="rotate(-40 ${f(x)} ${f(y)})" class="hole"/>`);
    } else if (hollow) {
      p.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(-22 ${f(x)} ${f(y)})" class="nh ${cls}"/>`);
      p.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx * 0.62)}" ry="${f(ry * 0.45)}" transform="rotate(-22 ${f(x)} ${f(y)})" class="hole"/>`);
    } else p.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(-22 ${f(x)} ${f(y)})" class="nh ${cls}"/>`);
    return rx;
  }

  // ---------- single note card (reading drills) ----------
  function single(host, opt) {
    const g = opt.g || 14, clefs = opt.clef === 'grand' ? ['treble', 'bass'] : [opt.clef || 'treble'];
    const w = opt.w || 260, p = new Pen();
    const staffGap = 7 * g;
    const y0 = 4.5 * g;
    const ys = { treble: y0, bass: opt.clef === 'grand' ? y0 + 4 * g + staffGap : y0 };
    clefs.forEach((c) => { drawStaffLines(p, 8, w - 8, ys[c], g); drawClef(p, c, 12, ys[c], g); });
    if (clefs.length === 2) { p.line(8, ys.treble, 8, ys.bass + 4 * g, 1.6, 'sl'); p.raw(`<path d="M5 ${ys.treble} q-6 ${3 * g} 0 ${f((ys.bass + 4 * g - ys.treble) / 2)} q6 ${3 * g} 0 ${f((ys.bass + 4 * g - ys.treble) / 2)}" class="brace"/>`); }
    let kx = 12 + g * 3.2;
    if (opt.key && opt.key !== 'C') clefs.forEach((c) => drawKeySig(p, c, opt.key, kx, ys[c], g));
    if (opt.midi != null) {
      const ms = [].concat(opt.midi);
      ms.forEach((m) => {
        const sp = spell(m, opt.key || 'C');
        const clef = clefs.length === 2 ? (opt.place || (m >= 60 ? 'treble' : 'bass')) : clefs[0];
        const x = w * 0.62, y = yOf(ys[clef], clef, sp.step, g);
        ledgers(p, x, ys[clef], clef, sp.step, g, g * 0.78);
        const sig = T.keySigMap(opt.key || 'C')[sp.letter];
        if (sp.acc !== sig) p.text(x - g * 2.2, y + g * 0.45, ACC[sp.acc], g * 2.1, { font: MUSIC, cls: 'glyph' });
        head(p, x, y, g, true, true, opt.cls || '');
      });
    }
    const h = (clefs.length === 2 ? ys.bass + 4 * g : y0 + 4 * g) + 4.5 * g;
    host.innerHTML = p.svg(w, h, 'card');
  }

  // ---------- full score ----------
  const STD = [4, 3, 2, 1.5, 1, 0.75, 0.5, 1 / 3, 0.25, 1 / 6, 0.125];
  function decompose(d) {
    const out = []; let r = d;
    for (const v of STD) while (r >= v - 1e-4) { out.push(v); r -= v; }
    if (r > 1e-3) out.push(r);
    return out;
  }
  function kindOf(d) {
    const near = (a) => Math.abs(d - a) < 1e-3;
    if (d >= 4 - 1e-3) return { hollow: true, whole: true, stem: false, flags: 0, dot: d > 4.5 };
    if (near(3)) return { hollow: true, stem: true, flags: 0, dot: true };
    if (d >= 2 - 1e-3) return { hollow: true, stem: true, flags: 0, dot: false };
    if (near(1.5)) return { stem: true, flags: 0, dot: true };
    if (d >= 1 - 1e-3) return { stem: true, flags: 0 };
    if (near(0.75)) return { stem: true, flags: 1, dot: true };
    if (d >= 1 / 3 - 1e-3) return { stem: true, flags: 1 };
    return { stem: true, flags: 2 };
  }

  // name the chord sounding on each beat of a four-part score (passing notes are simply skipped)
  function analyseHarmony(parsed) {
    const key = parsed.key, pulse = parsed.meter.pulse, pk = parsed.pickup || 0, out = [];
    const nm = (pc) => T.spellInKey(60 + pc, key.replace(/m$/, '')).name.replace(/-?\d+$/, '');
    const name = (midis) => {
      const pcs = [...new Set(midis.map(T.pcOf))], bass = T.pcOf(Math.min(...midis));
      if (pcs.length < 2) return null;
      const full = T.identifyChord(midis);
      if (full && !/5$|sus|add|6|9/.test(full.split('/')[0])) return full;
      for (const r of pcs) for (const q of ['', 'm', '7', 'm7', 'maj7']) {
        const set = T.CHORD_Q[q].map((iv) => T.pcOf(r + T.IV[iv][0])), fifth = T.pcOf(r + 7);
        if (pcs.every((x) => set.includes(x)) && set.filter((x) => !pcs.includes(x)).every((x) => x === fifth) && pcs.includes(set[1])) return nm(r) + q + (bass !== r ? '/' + nm(bass) : '');
      }
      return null;
    };
    const times = [...new Set(parsed.notes.map((n) => +n.t.toFixed(4)))].filter((t) => Math.abs(((t - pk) / pulse) - Math.round((t - pk) / pulse)) < 1e-3 || parsed.notes.some((n) => n.part === 'B' && Math.abs(n.t - t) < 1e-4)).sort((a, b) => a - b);
    let prev = '';
    times.forEach((t) => {
      const sounding = parsed.notes.filter((n) => n.t <= t + 1e-4 && t < n.t + n.d - 1e-4).map((n) => n.midi);
      const sym = name(sounding);
      if (sym && sym !== prev) { out.push({ t, sym }); prev = sym; }
    });
    return out;
  }
  function score(host, parsed, opt = {}) {
    const g = opt.g || 8.5;
    const width = Math.max(300, opt.width || host.clientWidth || 700);
    const key = parsed.key, meter = parsed.meter;
    const notes = parsed.notes.filter((n) => !opt.hands || opt.hands.includes(n.hand));
    const hasR = notes.some((n) => n.hand === 'R'), hasL = notes.some((n) => n.hand === 'L');
    const clefs = [];
    if (hasR || !hasL) clefs.push('treble');
    if (hasL) clefs.push('bass');
    const staffOf = (n) => (n.hand === 'L' && clefs.includes('bass') ? 'bass' : 'treble');
    const bars = parsed.bars.slice();
    if (bars[bars.length - 1] < parsed.length - 1e-6) bars.push(parsed.length);
    const barIdx = (t) => { let i = 0; while (i < bars.length - 2 && t >= bars[i + 1] - 1e-6) i++; return i; };

    // split notes at bar lines and into printable durations
    const pieces = [];
    notes.forEach((n) => {
      let t = n.t, end = n.t + n.d, first = true;
      while (t < end - 1e-6) {
        const bi = barIdx(t), be = bars[bi + 1] ?? end;
        const segEnd = Math.min(end, be);
        // within the bar, align pieces to the beat where possible
        decompose(segEnd - t).forEach((d) => {
          pieces.push({ n, t, d, staff: staffOf(n), voice: n.part || (n.hand === 'L' ? 'L' : 'M'), tieIn: !first, bar: bi });
          first = false; t += d;
        });
        t = segEnd;
      }
    });
    // tie-out flags
    pieces.forEach((pc, i) => { pc.tieOut = pieces.some((q) => q.n === pc.n && q.tieIn && Math.abs(q.t - (pc.t + pc.d)) < 1e-6); });

    // rests: fill gaps of the main voice on each staff
    const rests = [];
    clefs.forEach((clef) => {
      const voices = [...new Set(pieces.filter((pc) => pc.staff === clef).map((pc) => pc.voice))];
      const main = voices.includes('S') && clef === 'treble' ? ['S'] : voices.includes('B') && clef === 'bass' ? ['B'] : voices.length ? [voices[0]] : ['M'];
      main.forEach((v) => {
        for (let bi = 0; bi < bars.length - 1; bi++) {
          const a = bars[bi], b = bars[bi + 1];
          const cov = pieces.filter((pc) => pc.staff === clef && (pc.voice === v || voices.length === 1) && pc.t < b - 1e-6 && pc.t + pc.d > a + 1e-6).map((pc) => [Math.max(a, pc.t), Math.min(b, pc.t + pc.d)]).sort((x, y) => x[0] - y[0]);
          let t = a;
          const gaps = [];
          cov.forEach(([s, e]) => { if (s > t + 1e-6) gaps.push([t, s]); t = Math.max(t, e); });
          if (t < b - 1e-6) gaps.push([t, b]);
          gaps.forEach(([s, e]) => {
            if (Math.abs(s - a) < 1e-6 && Math.abs(e - b) < 1e-6 && b - a >= meter.barLen - 1e-6) { rests.push({ t: s, d: e - s, staff: clef, whole: true, bar: bi }); return; }
            let tt = s; decompose(e - s).forEach((d) => { rests.push({ t: tt, d, staff: clef, bar: bi }); tt += d; });
          });
        }
      });
    });

    // columns (onsets) per bar
    const chords = (parsed.chords || []).filter((c) => c.sym && c.sym !== 'N');
    // four-part music has no chord symbols: analyse the sounding voices on each beat instead
    const analysed = opt.romans && !chords.length && parsed.notes.some((n) => n.part === 'B') ? analyseHarmony(parsed) : [];
    const colSet = bars.slice(0, -1).map(() => new Set());
    pieces.forEach((pc) => colSet[pc.bar].add(+pc.t.toFixed(4)));
    rests.forEach((r) => colSet[r.bar].add(+r.t.toFixed(4)));
    chords.forEach((c) => { const bi = barIdx(c.t); if (colSet[bi]) colSet[bi].add(+c.t.toFixed(4)); });
    (parsed.lyrics || []).forEach((v) => v.forEach((s) => { const bi = barIdx(s.t); if (colSet[bi]) colSet[bi].add(+s.t.toFixed(4)); }));
    const accAt = new Set();
    pieces.forEach((pc) => { const sp = spell(pc.n.midi, key); if (sp.acc !== T.keySigMap(key)[sp.letter]) accAt.add(pc.t.toFixed(4)); });
    const lyrLen = new Map();
    (parsed.lyrics || []).forEach((v) => v.forEach((s) => { const k = s.t.toFixed(4); lyrLen.set(k, Math.max(lyrLen.get(k) || 0, (s.text.length + (s.hy ? 1 : 0)) * g * 0.62)); }));
    const barCols = colSet.map((s, bi) => {
      const ts = [...s].sort((a, b) => a - b);
      return ts.map((t, i) => {
        const next = i < ts.length - 1 ? ts[i + 1] : bars[bi + 1];
        const d = next - t;
        let w = g * 1.6 + g * 2.6 * Math.sqrt(d);
        w = Math.max(w, (lyrLen.get(t.toFixed(4)) || 0) + g * 0.6);
        return { t, w, acc: accAt.has(t.toFixed(4)) ? g * 1.3 : 0 };
      });
    });
    const barW = barCols.map((cols) => cols.reduce((a, c) => a + c.w + c.acc, 0) + g * 1.4);

    // systems (line breaking)
    const left = g * 1.2, right = width - g * 1.2;
    const prefixW = (first) => g * 3.6 + Math.abs(T.keyAcc(key)) * g * 0.95 + (first ? g * 2.4 : 0) + g * 0.8;
    const systems = [];
    let cur = { bars: [], w: 0 };
    barW.forEach((w, bi) => {
      const avail = right - left - prefixW(systems.length === 0 && cur.bars.length === 0 ? true : systems.length === 0);
      if (cur.bars.length && cur.w + w > avail) { systems.push(cur); cur = { bars: [], w: 0 }; }
      cur.bars.push(bi); cur.w += w;
    });
    if (cur.bars.length) systems.push(cur);

    const nVerses = (parsed.lyrics || []).filter((v) => v.length).length;
    const lyricH = nVerses * g * 1.85;
    const chordH = chords.length ? g * 2.2 : 0;
    // how far notes reach beyond each staff (ledger lines), so nothing collides with the verses
    const stepsOn = (clef) => pieces.filter((pc) => pc.staff === clef).map((pc) => spell(pc.n.midi, key).step);
    const ext = (clef) => { const st = stepsOn(clef); return st.length ? [Math.min(...st), Math.max(...st)] : [TOP[clef] - 8, TOP[clef]]; };
    const [tLo, tHi] = ext('treble'), [bLo, bHi] = ext('bass');
    const vcount = (clef) => new Set(pieces.filter((pc) => pc.staff === clef).map((pc) => pc.voice)).size;
    const multiT = vcount('treble') > 1, multiB = vcount('bass') > 1;
    if (multiT && multiB) opt.fingers = false; // four-part scores are read without fingering
    const fingH = opt.fingers ? g * 1.6 : 0;
    const top0 = clefs[0];
    const aboveFirst = Math.max(0, ((top0 === 'treble' ? tHi : bHi) - TOP[top0])) * g / 2;
    const belowT = clefs.includes('treble') ? Math.max(0, (TOP.treble - 8) - tLo) * g / 2 + (multiT ? g * 2.6 : 0) : 0;
    const aboveB = clefs.length === 2 ? Math.max(0, bHi - TOP.bass) * g / 2 + (multiB ? g * 2.6 : 0) : 0;
    const lastClef = clefs[clefs.length - 1];
    const belowLast = Math.max(0, (TOP[lastClef] - 8) - (lastClef === 'treble' ? tLo : bLo)) * g / 2;
    const topPad = g * 2.4 + chordH + aboveFirst + fingH;
    const midGap = Math.max(g * 5.5, belowT + lyricH + g * 2.4 + aboveB);
    const romH = opt.romans && (chords.length || analysed.length) ? g * 2.6 : 0;
    const botPad = g * 2.6 + belowLast + fingH + (clefs.length === 1 ? lyricH + g * 1.5 : 0) + romH;
    const sysH = topPad + 4 * g + (clefs.length === 2 ? midGap + 4 * g : 0) + botPad;
    const p = new Pen();
    const xMap = []; // {t, x, sys}
    const groupsOut = [];
    let tiePending = new Map();
    systems.forEach((sys, si) => {
      const y0 = si * sysH;
      const ys = { treble: y0 + topPad, bass: y0 + topPad + 4 * g + midGap };
      if (clefs[0] === 'bass') ys.bass = ys.treble;
      const yBottom = clefs.length === 2 ? ys.bass + 4 * g : ys[clefs[0]] + 4 * g;
      const lyrY = clefs.length === 2 ? ys.treble + 4 * g + belowT + g * 2.4 : ys[clefs[0]] + 4 * g + belowLast + g * 2.4;
      clefs.forEach((c) => { drawStaffLines(p, left, right, ys[c], g); drawClef(p, c, left + g * 0.3, ys[c], g); });
      if (clefs.length === 2) p.line(left, ys.treble, left, yBottom, 1.4, 'bl');
      let x = left + g * 3.4;
      const ks = Math.abs(T.keyAcc(key)) * g * 0.95;
      clefs.forEach((c) => drawKeySig(p, c, key, x, ys[c], g));
      x += ks + g * 0.5;
      if (si === 0) { clefs.forEach((c) => drawTime(p, meter, x + g * 0.9, ys[c], g)); x += g * 2.4; }
      x += g * 0.6;
      const avail = right - x;
      const last = si === systems.length - 1;
      const stretch = last && sys.w < avail * 0.7 ? 1 : avail / sys.w;
      sys.bars.forEach((bi) => {
        const bx0 = x;
        x += g * 0.8 * stretch;
        barCols[bi].forEach((c) => { x += c.acc * stretch; c.x = x + g * 0.8; c.sys = si; xMap.push({ t: c.t, x: c.x, sys: si }); x += c.w * stretch; });
        x += g * 0.6 * stretch;
        const finalBar = bi === bars.length - 2;
        if (finalBar) { p.line(x - 4, ys[clefs[0]], x - 4, yBottom, 1.2, 'bl'); p.line(x, ys[clefs[0]], x, yBottom, 3.4, 'bl'); }
        else p.line(x, ys[clefs[0]], x, yBottom, 1.1, 'bl');
        sys.bx = sys.bx || []; sys.bx.push([bx0, x]);
      });
      // bar numbers at the start of each system
      const firstBar = sys.bars[0];
      if (si > 0) p.text(left, ys[clefs[0]] - g * 1.6, String(firstBar + (parsed.pickup ? 0 : 1)), g * 1.15, { cls: 'bn' });
      sys.y0 = y0; sys.ys = ys; sys.yBottom = yBottom; sys.lyrY = lyrY; sys.x1 = left; sys.x2 = right;
    });
    const colX = (t) => { for (const cols of barCols) for (const c of cols) if (Math.abs(c.t - t) < 1e-4) return c; return null; };

    // chord symbols
    chords.forEach((c) => { const col = colX(c.t); if (!col) return; const s = systems[col.sys]; p.text(col.x - g * 0.6, s.ys[clefs[0]] - aboveFirst - fingH - g * 1.6, c.sym, g * 1.45, { cls: 'chsym', weight: 600 }); });
    // Roman-numeral analysis under the lowest staff (for harmony study)
    if (romH) {
      const ry = (sy) => sy.yBottom + belowLast + fingH + (clefs.length === 1 ? lyricH + g * 1.5 : 0) + g * 2.6;
      systems.forEach((sy, si) => { if (si === 0) p.text(sy.x1, ry(sy), T.pretty(key.replace(/m$/, ' minor')) + ':', g * 1.25, { cls: 'roman rkey', weight: 700 }); });
      (chords.length ? chords : analysed).forEach((c) => { const col = colX(c.t); if (!col) return; const r = T.romanOf(c.sym, key); if (r) p.text(col.x - g * 0.6, ry(systems[col.sys]), r, g * 1.4, { cls: 'roman', weight: 600 }); });
    }
    // fermatas
    (parsed.fermatas || []).forEach((t) => { const col = colX(t); if (!col) return; const s = systems[col.sys]; p.text(col.x, s.ys[clefs[0]] - g * 0.9, '𝄐', g * 2.6, { anchor: 'middle', font: MUSIC, cls: 'glyph' }); });

    // rests
    rests.forEach((r) => {
      const col = colX(r.t); if (!col) return;
      const s = systems[col.sys], y = s.ys[r.staff];
      const d = r.d;
      if (r.whole || d >= 4 - 1e-3) {
        const bx = s.bx[s.bars.indexOf(r.bar)];
        const cx = bx ? (bx[0] + bx[1]) / 2 : col.x;
        p.raw(`<rect x="${f(cx - g * 0.6)}" y="${f(y + g)}" width="${f(g * 1.2)}" height="${f(g * 0.5)}" class="rest"/>`);
      } else if (d >= 2 - 1e-3) p.raw(`<rect x="${f(col.x - g * 0.6)}" y="${f(y + 1.5 * g)}" width="${f(g * 1.2)}" height="${f(g * 0.5)}" class="rest"/>`);
      else if (d >= 1 - 1e-3) p.text(col.x, y + 2.9 * g, '𝄽', g * 3.2, { anchor: 'middle', font: MUSIC, cls: 'glyph' });
      else if (d >= 1 / 3 - 1e-3) p.text(col.x, y + 2.6 * g, '𝄾', g * 3.2, { anchor: 'middle', font: MUSIC, cls: 'glyph' });
      else p.text(col.x, y + 2.9 * g, '𝄿', g * 3.2, { anchor: 'middle', font: MUSIC, cls: 'glyph' });
      if (Math.abs(d - 1.5) < 1e-3 || Math.abs(d - 3) < 1e-3) p.raw(`<circle cx="${f(col.x + g)}" cy="${f(y + 1.5 * g)}" r="${f(g * 0.2)}" class="nh"/>`);
    });

    // notes, grouped by staff + voice + onset
    const groups = new Map();
    pieces.forEach((pc) => { const k = pc.staff + '|' + pc.voice + '|' + pc.t.toFixed(4) + '|' + pc.d.toFixed(4); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(pc); });
    const voicesOn = {};
    pieces.forEach((pc) => { (voicesOn[pc.staff] = voicesOn[pc.staff] || new Set()).add(pc.voice); });
    const barAcc = new Map(); // `${bar}|${step}` -> acc shown
    [...groups.values()].sort((a, b) => a[0].t - b[0].t).forEach((grp) => {
      const pc0 = grp[0], col = colX(pc0.t); if (!col) return;
      const s = systems[col.sys], clef = pc0.staff, y = s.ys[clef];
      const k = kindOf(pc0.d);
      const sp = grp.map((pc) => ({ pc, ...spell(pc.n.midi, key) })).sort((a, b) => a.step - b.step);
      const multi = voicesOn[clef].size > 1;
      let up;
      if (multi) up = ['S', 'T', 'M'].includes(pc0.voice) || (pc0.voice === 'L' && clef === 'bass' && false);
      else { const avg = sp.reduce((a, q) => a + q.step, 0) / sp.length; up = avg < TOP[clef] - 4; }
      if (multi && (pc0.voice === 'L' || pc0.voice === 'acc')) up = false;
      const hw = g * 0.66;
      const gid = 'g' + groupsOut.length;
      const t0 = pc0.n.t, t1 = pc0.n.t + pc0.n.d;
      groupsOut.push({ id: gid, t: pc0.t, d: pc0.d, sys: col.sys, hand: pc0.n.hand });
      p.raw(`<g id="${gid}" class="ng ${pc0.n.hand === 'L' ? 'lh' : 'rh'}" data-t="${f(t0)}" data-e="${f(t1)}">`);
      let prevStep = -99, side = 0;
      sp.forEach((q, i) => {
        const yy = yOf(y, clef, q.step, g);
        ledgers(p, col.x, y, clef, q.step, g, hw);
        // seconds in a chord sit on the other side of the stem
        side = q.step - prevStep === 1 && side === 0 ? (up ? 1 : -1) : 0;
        prevStep = q.step;
        const hx = col.x + side * hw * 2;
        const ak = pc0.bar + '|' + q.step;
        const sig = T.keySigMap(key)[q.letter];
        const want = barAcc.has(ak) ? barAcc.get(ak) : sig;
        if (q.acc !== want && !pc0.tieIn) { p.text(col.x - hw - g * 1.1, yy + g * 0.45, ACC[q.acc] || '', g * 2, { font: MUSIC, cls: 'glyph', anchor: 'middle' }); barAcc.set(ak, q.acc); }
        head(p, hx, yy, g, k.hollow, k.whole, '');
        if (k.dot) p.raw(`<circle cx="${f(col.x + hw + g * 0.55)}" cy="${f(yy - ((q.step % 2 === TOP[clef] % 2) ? g / 2 : 0))}" r="${f(g * 0.2)}" class="nh"/>`);
        // ties
        const tk = q.pc.n;
        if (q.pc.tieIn && tiePending.has(tk)) {
          const st = tiePending.get(tk);
          const dir = up ? 1 : -1;
          if (st.sys === col.sys) p.raw(`<path d="M${f(st.x + hw)} ${f(st.y + dir * g * 0.6)} Q${f((st.x + hx) / 2)} ${f(st.y + dir * g * 1.6)} ${f(hx - hw)} ${f(yy + dir * g * 0.6)}" class="tie"/>`);
          else p.raw(`<path d="M${f(hx - g * 2.5)} ${f(yy + dir * g * 0.6)} Q${f(hx - g * 1.2)} ${f(yy + dir * g * 1.6)} ${f(hx - hw)} ${f(yy + dir * g * 0.6)}" class="tie"/>`);
          tiePending.delete(tk);
        }
        if (q.pc.tieOut) tiePending.set(tk, { x: hx, y: yy, sys: col.sys });
        if (opt.fingers && q.pc.n.finger && !q.pc.tieIn && q.pc.n.part !== 'acc') {
          const yTop = yOf(y, clef, sp[sp.length - 1].step, g), yLow = yOf(y, clef, sp[0].step, g);
          const stemTop = k.stem && up ? Math.min(yTop - g * 3.4, y + 2 * g) : yTop;
          const stemBot = k.stem && !up ? Math.max(yLow + g * 3.4, y + 2 * g) : yLow;
          const fy = clef === 'treble' || clefs.length === 1
            ? Math.min(y - g * 0.9, stemTop - g * 1.2) - i * g * 1.15
            : Math.max(y + 5.9 * g, stemBot + g * 1.9) + (sp.length - 1 - i) * g * 1.15;
          p.text(col.x, fy, String(q.pc.n.finger), g * 1.15, { anchor: 'middle', cls: 'fing', weight: 700 });
        }
      });
      if (k.stem) {
        const lo = yOf(y, clef, sp[0].step, g), hi = yOf(y, clef, sp[sp.length - 1].step, g);
        const len = g * 3.4 + (k.flags > 1 ? g * 0.6 : 0);
        const sx = up ? col.x + hw - 0.6 : col.x - hw + 0.6;
        const yA = up ? lo : hi, yB = up ? Math.min(hi - len, y + 2 * g) : Math.max(lo + len, y + 2 * g);
        p.line(sx, yA, sx, yB, 1.2, 'stem');
        for (let fl = 0; fl < k.flags; fl++) {
          const fy = yB + (up ? 1 : -1) * fl * g * 0.8;
          p.raw(up ? `<path d="M${f(sx)} ${f(fy)} c${f(g * 0.2)} ${f(g * 1.2)} ${f(g * 1.6)} ${f(g * 1.4)} ${f(g * 0.9)} ${f(g * 3)}" class="flag"/>`
            : `<path d="M${f(sx)} ${f(fy)} c${f(g * 0.2)} ${f(-g * 1.2)} ${f(g * 1.6)} ${f(-g * 1.4)} ${f(g * 0.9)} ${f(-g * 3)}" class="flag"/>`);
        }
      }
      p.raw('</g>');
    });

    // lyrics (hymnal style: every verse between the staves)
    let vi = 0;
    (parsed.lyrics || []).forEach((v) => {
      if (!v.length) return;
      const row = vi++;
      v.forEach((s, i) => {
        const col = colX(s.t); if (!col) return;
        const sys = systems[col.sys];
        const y = sys.lyrY + row * g * 1.85;
        if (i === 0 || !v[i - 1] || colX(v[i - 1].t)?.sys !== col.sys) { /* verse number at first syllable on the first system */ }
        p.text(col.x, y, s.text, g * 1.35, { anchor: 'middle', cls: 'lyr' });
        if (s.hy && v[i + 1]) {
          const nc = colX(v[i + 1].t);
          if (nc && nc.sys === col.sys) p.text((col.x + nc.x) / 2, y, '-', g * 1.35, { anchor: 'middle', cls: 'lyr' });
        }
      });
      if (systems[0]) p.text(g * 0.2, systems[0].lyrY + row * g * 1.85, (row + 1) + '.', g * 1.1, { cls: 'vn' });
    });

    // cursor
    p.raw(`<rect id="cursor" x="0" y="0" width="${f(g * 2.2)}" height="0" rx="${f(g * 0.4)}" class="cursor" opacity="0"/>`);
    const totalH = systems.length * sysH;
    host.innerHTML = p.svg(width, totalH, 'score');
    const svg = host.querySelector('svg');
    const cursor = svg.querySelector('#cursor');
    xMap.sort((a, b) => a.t - b.t);
    const gEls = [...svg.querySelectorAll('.ng')].map((el) => ({ el, t: +el.dataset.t, e: +el.dataset.e }));
    let lastSys = -1;
    return {
      svg, systems, height: totalH,
      xAt(t) {
        if (!xMap.length) return null;
        let i = 0; while (i < xMap.length - 1 && xMap[i + 1].t <= t + 1e-6) i++;
        const a = xMap[i], b = xMap[i + 1];
        if (b && b.sys === a.sys && t > a.t) return { x: a.x + (b.x - a.x) * Math.min(1, (t - a.t) / (b.t - a.t)), sys: a.sys };
        return { x: a.x, sys: a.sys };
      },
      at(t, follow = true) {
        const pos = this.xAt(t); if (!pos) return;
        const s = systems[pos.sys];
        cursor.setAttribute('x', f(pos.x - g * 1.1)); cursor.setAttribute('y', f(s.ys[clefs[0]] - g * 1.2));
        cursor.setAttribute('height', f(s.yBottom - s.ys[clefs[0]] + g * 2.4)); cursor.setAttribute('opacity', '1');
        gEls.forEach((o) => o.el.classList.toggle('now', t >= o.t - 1e-6 && t < o.e - 1e-6));
        if (follow && pos.sys !== lastSys && opt.scroller) {
          lastSys = pos.sys;
          const sc = opt.scroller, top = (s.y0 / totalH) * svg.getBoundingClientRect().height;
          sc.scrollTo({ top: Math.max(0, top - 8), behavior: SH.ui.reduced() ? 'auto' : 'smooth' });
        }
      },
      hide() { cursor.setAttribute('opacity', '0'); gEls.forEach((o) => o.el.classList.remove('now')); }
    };
  }

  SH.staff = { single, score, spell };
})();
