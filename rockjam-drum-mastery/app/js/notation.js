/* Drum notation engine for the RJTTED02 course.
   Pure string output (SVG), so the same code runs in the browser app,
   in Node (book builder) and in the figure renderer for Word.

   Pattern format
   --------------
   { id, title, ts:'4/4', grid:16, tracks:{HH:'x-x-...', SN:'..', BD:'..'},
     stick:'R L R L ...' (one token per step, '-' for none),
     groups:[2,2,3] (optional, in denominator units, for odd meters),
     bpm:[start, goal], count:true|false, loop:true|false, w:stepWidth }

   Step symbols:  x hit   X accent   g ghost   o open hi-hat   f flam
                  d drag   z buzz   -  rest      (spaces and | are ignored)
*/
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});

  const INST = {
    CR: { name: 'Crash cymbal', short: 'Crash', pos: -2, head: 'x', voice: 0 },
    HH: { name: 'Hi-hat (pad)', short: 'Hi-hat', pos: -1, head: 'x', voice: 0 },
    T1: { name: 'Tom 1 (high)', short: 'Tom 1', pos: 1, head: 'n', voice: 0 },
    SN: { name: 'Snare drum', short: 'Snare', pos: 3, head: 'n', voice: 0 },
    T2: { name: 'Tom 2 (low)', short: 'Tom 2', pos: 5, head: 'n', voice: 0 },
    BD: { name: 'Bass drum (kick pedal)', short: 'Kick', pos: 7, head: 'n', voice: 1 },
    HP: { name: 'Hi-hat pedal (foot)', short: 'HH foot', pos: 9, head: 'x', voice: 1 },
  };
  const ORDER = ['CR', 'HH', 'T1', 'SN', 'T2', 'BD', 'HP'];
  DM.INST = INST;
  DM.INST_ORDER = ORDER;

  const SP = 8; // staff space in px
  const STEM = 3.5 * SP;

  function clean(s) { return String(s || '').replace(/[\s|]/g, ''); }

  function parseTS(ts) {
    const [n, d] = String(ts || '4/4').split('/').map(Number);
    return { n, d };
  }

  function isCompound(t) { return t.d === 8 && t.n % 3 === 0 && t.n >= 6; }

  /* Normalise a pattern: step arrays, bars, beat groups, counts. */
  function prepare(p) {
    const t = parseTS(p.ts);
    const grid = p.grid || 16;
    const stepsPerBar = Math.round((t.n * grid) / t.d);
    const tracks = {};
    let len = 0;
    for (const k of ORDER) {
      if (p.tracks && p.tracks[k]) {
        tracks[k] = clean(p.tracks[k]);
        len = Math.max(len, tracks[k].length);
      }
    }
    if (!len) len = stepsPerBar;
    const bars = Math.max(1, Math.ceil(len / stepsPerBar));
    const total = bars * stepsPerBar;
    for (const k in tracks) tracks[k] = tracks[k].padEnd(total, '-');

    // beat groups (in steps) inside one bar
    let groups;
    const unitSteps = grid / t.d; // steps per denominator unit
    if (p.groups) groups = p.groups.map((g) => g * unitSteps);
    else if (isCompound(t)) groups = Array(t.n / 3).fill(3 * unitSteps);
    else if (t.d === 8) {
      const def = { 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 7: [2, 2, 3], 8: [3, 3, 2], 10: [3, 3, 2, 2], 11: [3, 3, 3, 2] }[t.n] || Array(t.n).fill(1);
      groups = def.map((g) => g * unitSteps);
    } else if (t.d === 2) groups = Array(t.n * 2).fill(grid / 4);
    else groups = Array(t.n).fill(grid / 4);

    const tuplet = grid % 3 === 0 && !isCompound(t) ? (grid === 12 ? 3 : grid === 24 ? 6 : 3) : 0;

    // sticking tokens
    let stick = null;
    if (p.stick) {
      stick = String(p.stick).replace(/\|/g, ' ').trim().split(/\s+/);
      while (stick.length < total) stick.push('-');
    }
    return { p, t, grid, stepsPerBar, bars, total, tracks, groups, tuplet, stick };
  }

  /* Counting syllables for each step of a bar. */
  function countLabels(P) {
    const { t, grid, groups, stepsPerBar } = P;
    const out = [];
    if (isCompound(t)) {
      const per8 = grid / 8; // steps per eighth
      let beat = 1;
      for (const g of groups) {
        const syl = ['', '&', 'a'];
        for (let i = 0; i < g; i++) {
          const e = Math.floor(i / per8);
          const sub = i % per8;
          if (sub) out.push('+');
          else out.push(e === 0 ? String(beat) : syl[e]);
        }
        beat++;
      }
      return out;
    }
    if (t.d === 8) {
      const per8 = grid / 8;
      for (let i = 0; i < stepsPerBar; i++) out.push(i % per8 ? '+' : String(i / per8 + 1));
      return out;
    }
    const perBeat = grid / 4;
    const sets = { 1: [''], 2: ['', '&'], 3: ['', 'trip', 'let'], 4: ['', 'e', '&', 'a'], 6: ['', 'ta', 'la', '&', 'ta', 'la'], 8: ['', '·', 'e', '·', '&', '·', 'a', '·'] };
    const syl = sets[perBeat] || Array(perBeat).fill('');
    for (let i = 0; i < stepsPerBar; i++) {
      const b = Math.floor(i / perBeat) + 1;
      const s = i % perBeat;
      out.push(s === 0 ? String(b) : syl[s]);
    }
    return out;
  }

  /* Duration (in steps) -> display value {b: beams, dot} or null */
  function durInfo(d, P, groupSize) {
    const { grid, tuplet } = P;
    if (tuplet && d === groupSize) return { b: 0, dot: 0, full: 1 };
    const g = tuplet ? (grid / 3) * 2 : grid; // display grid
    const f = d / g; // fraction of whole note
    const table = [
      [1 / 32, 3, 0], [3 / 64, 3, 1], [1 / 16, 2, 0], [3 / 32, 2, 1], [1 / 8, 1, 0],
      [3 / 16, 1, 1], [1 / 4, 0, 0], [3 / 8, 0, 1],
    ];
    for (const [v, b, dot] of table) if (Math.abs(v - f) < 1e-9) return { b, dot };
    return null;
  }
  function bestNote(d, P, gs) {
    for (let k = d; k >= 1; k--) {
      const info = durInfo(k, P, gs);
      if (info) return { k, info };
    }
    return { k: 1, info: { b: 2, dot: 0 } };
  }
  function restPieces(d, P, gs) {
    const out = [];
    let left = d;
    while (left > 0) {
      let k = left;
      let info = null;
      for (; k >= 1; k--) {
        info = durInfo(k, P, gs);
        if (info && (!info.dot || (k === gs && !P.tuplet))) break;
        info = null;
      }
      if (!info) { k = 1; info = { b: 2, dot: 0 }; }
      out.push({ k, info });
      left -= k;
    }
    return out;
  }

  /* --------------------------- SVG primitives --------------------------- */
  const f1 = (n) => Math.round(n * 10) / 10;

  function head(x, y, type, cls) {
    if (type === 'x') {
      const r = 3.6;
      return `<path class="${cls || ''}" d="M${f1(x - r)} ${f1(y - r)}L${f1(x + r)} ${f1(y + r)}M${f1(x - r)} ${f1(y + r)}L${f1(x + r)} ${f1(y - r)}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
    }
    return `<ellipse class="${cls || ''}" cx="${f1(x)}" cy="${f1(y)}" rx="4.7" ry="3.5" transform="rotate(-20 ${f1(x)} ${f1(y)})" fill="currentColor"/>`;
  }
  function smallHead(x, y) {
    return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3.1" ry="2.3" transform="rotate(-20 ${f1(x)} ${f1(y)})" fill="currentColor"/>`;
  }
  function restGlyph(x, y, b, dot) {
    // y = vertical centre for the rest
    let s = '';
    if (b === -1) {
      // whole rest: hangs from the line above y
      s = `<rect x="${f1(x - 5)}" y="${f1(y - 4)}" width="10" height="4.2" fill="currentColor"/>`;
    } else if (b === 0) {
      s = `<path d="M${f1(x - 1.5)} ${f1(y - 11)}L${f1(x + 3.5)} ${f1(y - 4.5)}Q${f1(x + 0.5)} ${f1(y - 1.5)} ${f1(x + 1)} ${f1(y + 1.5)}L${f1(x + 4)} ${f1(y + 5)}Q${f1(x - 2.2)} ${f1(y + 3.6)} ${f1(x + 1.8)} ${f1(y + 11)}Q${f1(x - 5.2)} ${f1(y + 6.5)} ${f1(x - 1.2)} ${f1(y + 4.6)}L${f1(x - 3.6)} ${f1(y + 1.2)}Q${f1(x - 0.2)} ${f1(y - 2.2)} ${f1(x - 1)} ${f1(y - 5)}Z" fill="currentColor"/>`;
    } else {
      const n = b;
      const top = y - 6;
      const bottom = y + 2 + n * 4;
      s += `<path d="M${f1(x + 3.4)} ${f1(top)}L${f1(x - 1 - n * 1.2)} ${f1(bottom)}" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>`;
      for (let i = 0; i < n; i++) {
        const cy = top + 1.6 + i * 4.6;
        const cx = x - 1.6 - i * 1.2;
        s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="2" fill="currentColor"/>`;
        s += `<path d="M${f1(cx)} ${f1(cy + 0.4)}Q${f1(cx + 2.8)} ${f1(cy + 2)} ${f1(x + 3.4 - i * 1.2)} ${f1(cy - 1.4)}" stroke="currentColor" stroke-width="1.2" fill="none"/>`;
      }
    }
    if (dot) s += `<circle cx="${f1(x + 8)}" cy="${f1(y - 2)}" r="1.5" fill="currentColor"/>`;
    return s;
  }
  function flag(x, yEnd, up, n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      if (up) s += `<path d="M${f1(x)} ${f1(yEnd + o)}c0.5 5 7.5 6.5 6.5 14.5c1.2-6.5-4-8.5-6.5-10.5Z" fill="currentColor"/>`;
      else s += `<path d="M${f1(x)} ${f1(yEnd - o)}c0.5-5 7.5-6.5 6.5-14.5c1.2 6.5-4 8.5-6.5 10.5Z" fill="currentColor"/>`;
    }
    return s;
  }
  function accentMark(x, y) {
    return `<path d="M${f1(x - 4.5)} ${f1(y - 3)}L${f1(x + 4.5)} ${f1(y)}L${f1(x - 4.5)} ${f1(y + 3)}" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linejoin="round"/>`;
  }
  function txt(x, y, s, size, anchor, weight, cls) {
    const esc = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" text-anchor="${anchor || 'middle'}" ${weight ? `font-weight="${weight}"` : ''} ${cls ? `class="${cls}"` : ''} fill="currentColor" font-family="Barlow, 'Barlow Condensed', 'Segoe UI', Arial, sans-serif">${esc}</text>`;
  }

  /* --------------------------- Staff renderer --------------------------- */
  function render(p, opt) {
    opt = opt || {};
    const P = prepare(p);
    const maxW = opt.maxWidth || 760;
    const showCount = opt.count !== undefined ? opt.count : p.count !== false;
    const showStick = !!P.stick && opt.stick !== false;
    const stepW = p.w || opt.stepW || ({ 4: 46, 8: 34, 16: 20, 12: 26, 24: 15, 32: 12 }[P.grid] || 22) * (isCompound(P.t) && P.grid === 8 ? 0.95 : 1);
    const barPadL = 14, barPadR = 8;
    const barW = P.stepsPerBar * stepW + barPadL + barPadR;
    const headW = p.noTS ? 28 : 48; // clef + time signature
    const maxPer = Math.max(1, Math.min(P.bars, Math.floor((maxW - headW - 4) / barW)));
    const perLine = Math.ceil(P.bars / Math.ceil(P.bars / maxPer));
    const nLines = Math.ceil(P.bars / perLine);
    const labels = countLabels(P);
    const usedVoices = [0, 1].map((v) => ORDER.some((k) => INST[k].voice === v && P.tracks[k] && /[^-]/.test(P.tracks[k])));
    const twoVoices = usedVoices[0] && usedVoices[1];

    let out = '';
    const cursor = []; // global step -> {line, x}
    const lineBoxes = [];
    let yCursor = 0;
    let width = 0;

    for (let li = 0; li < nLines; li++) {
      const firstBar = li * perLine;
      const lastBar = Math.min(P.bars, firstBar + perLine) - 1;
      // ---- pass 1: compute events per bar/voice for vertical extents
      const lineEls = [];
      const top = 0; // relative staff top, we offset later
      let minY = -2 * SP, maxY = 6 * SP; // staff + ledger
      const barsData = [];
      for (let b = firstBar; b <= lastBar; b++) {
        const bd = { voices: [[], []] };
        for (let v = 0; v < 2; v++) {
          if (!usedVoices[v]) continue;
          const ks = ORDER.filter((k) => INST[k].voice === v && P.tracks[k]);
          const barHas = ks.some((k) => /[^-]/.test(P.tracks[k].substr(b * P.stepsPerBar, P.stepsPerBar)));
          if (!barHas) { bd.voices[v].push({ whole: true }); continue; }
          let gStart = 0;
          for (const gs of P.groups) {
            const evs = [];
            for (let s = gStart; s < gStart + gs; s++) {
              const gi = b * P.stepsPerBar + s;
              const notes = [];
              for (const k of ks) {
                const c = P.tracks[k][gi];
                if (c && c !== '-' && c !== '.') notes.push({ k, c });
              }
              if (notes.length) evs.push({ s, notes });
            }
            const half = gs / 2;
            const plain = P.tuplet && gs % 2 === 0 && evs.length && evs.every((e) => (e.s - gStart) % half === 0);
            const PP = plain ? Object.assign({}, P, { tuplet: 0 }) : P;
            const group = { start: gStart, size: gs, items: [], plain };
            if (!evs.length) {
              for (const r of restPieces(gs, P, gs)) group.items.push({ rest: 1, s: gStart, k: r.k, info: r.info });
              // advance s for multi-piece rests
              let acc = gStart;
              group.items.forEach((it) => { it.s = acc; acc += it.k; });
            } else {
              if (evs[0].s > gStart) {
                let acc = gStart;
                for (const r of restPieces(evs[0].s - gStart, PP, gs)) { group.items.push({ rest: 1, s: acc, k: r.k, info: r.info }); acc += r.k; }
              }
              evs.forEach((e, i) => {
                const end = i + 1 < evs.length ? evs[i + 1].s : gStart + gs;
                const d = end - e.s;
                const bn = bestNote(d, PP, gs);
                group.items.push({ s: e.s, notes: e.notes, k: bn.k, info: bn.info });
                if (bn.k < d) {
                  let acc = e.s + bn.k;
                  for (const r of restPieces(d - bn.k, PP, gs)) { group.items.push({ rest: 1, s: acc, k: r.k, info: r.info }); acc += r.k; }
                }
              });
            }
            bd.voices[v].push(group);
            gStart += gs;
          }
        }
        barsData.push(bd);
      }

      // ---- pass 2: draw (relative coords, staff top = 0)
      const staffX0 = li === 0 ? headW : 26;
      let x = staffX0;
      const accents = []; // {x, kind}
      const tupMarks = [];
      let stemTopMin = 0, stemBotMax = 4 * SP;
      const yPos = (pos) => (pos * SP) / 2;
      let body = '';

      barsData.forEach((bd, bi) => {
        const b = firstBar + bi;
        const bx = x;
        const noteX = (s) => bx + barPadL + s * stepW + stepW * 0.32;
        for (let s = 0; s < P.stepsPerBar; s++) cursor[b * P.stepsPerBar + s] = { line: li, x: noteX(s) };
        for (let v = 0; v < 2; v++) {
          const up = v === 0;
          const restY = twoVoices ? (up ? yPos(1.6) : yPos(6.4)) : yPos(4);
          for (const grp of bd.voices[v]) {
            if (grp.whole) {
              body += restGlyph(bx + barW / 2, twoVoices ? (up ? yPos(0) + 4 : yPos(8) + 4) : yPos(2) + 4, -1, 0);
              continue;
            }
            const items = grp.items;
            // noteheads
            const noteItems = items.filter((it) => !it.rest);
            for (const it of items) {
              const nx = noteX(it.s);
              if (it.rest) {
                body += restGlyph(nx, restY, it.info.b, it.info.dot);
                continue;
              }
              let ys = [];
              for (const n of it.notes) {
                const I = INST[n.k];
                const y = yPos(I.pos);
                ys.push(y);
                if (I.pos <= -2) body += `<line x1="${f1(nx - 7.5)}" x2="${f1(nx + 7.5)}" y1="${f1(y)}" y2="${f1(y)}" stroke="currentColor" stroke-width="1"/>`;
                if (I.pos >= 10) body += `<line x1="${f1(nx - 7.5)}" x2="${f1(nx + 7.5)}" y1="${f1(yPos(10))}" y2="${f1(yPos(10))}" stroke="currentColor" stroke-width="1"/>`;
                body += head(nx, y, I.head);
                if (n.c === 'g') {
                  body += `<path d="M${f1(nx - 6.5)} ${f1(y - 5)}q-3 5 0 10M${f1(nx + 6.5)} ${f1(y - 5)}q3 5 0 10" stroke="currentColor" stroke-width="1.1" fill="none"/>`;
                }
                if (n.c === 'X' && up) accents.push({ x: nx, kind: 'acc' });
                if (n.c === 'o') accents.push({ x: nx, kind: 'open' });
                if (n.c === 'f' || n.c === 'd') {
                  // grace note(s) to the left, stems up with slash
                  const gy = y;
                  const xs = n.c === 'f' ? [nx - 10] : [nx - 15, nx - 9];
                  xs.forEach((gx) => {
                    body += smallHead(gx, gy);
                    body += `<line x1="${f1(gx + 2.8)}" x2="${f1(gx + 2.8)}" y1="${f1(gy - 1)}" y2="${f1(gy - 16)}" stroke="currentColor" stroke-width="0.9"/>`;
                  });
                  if (n.c === 'f') body += `<path d="M${f1(xs[0] + 2.8)} ${f1(gy - 16)}c0.4 3.5 5 4.5 4.4 9.5c0.8-4.2-2.6-5.6-4.4-7Z" fill="currentColor"/><line x1="${f1(xs[0] - 1.5)}" y1="${f1(gy - 6)}" x2="${f1(xs[0] + 6.5)}" y2="${f1(gy - 13)}" stroke="currentColor" stroke-width="0.9"/>`;
                  else body += `<line x1="${f1(xs[0] + 2.8)}" x2="${f1(xs[1] + 2.8)}" y1="${f1(gy - 16)}" y2="${f1(gy - 16)}" stroke="currentColor" stroke-width="2"/><line x1="${f1(xs[0] + 2.8)}" x2="${f1(xs[1] + 2.8)}" y1="${f1(gy - 12.5)}" y2="${f1(gy - 12.5)}" stroke="currentColor" stroke-width="2"/>`;
                }
                if (n.c === 'z') it.buzz = 1;
              }
              it.ys = ys;
              it.x = nx;
              if (it.info.dot) {
                const dy = Math.min(...ys);
                const onLine = Math.round(dy / (SP / 2)) % 2 === 0;
                body += `<circle cx="${f1(nx + 8)}" cy="${f1(onLine ? dy - SP / 2 : dy)}" r="1.5" fill="currentColor"/>`;
              }
            }
            // stems & beams
            if (!noteItems.length) continue;
            const sx = (it) => (up ? it.x + 4.3 : it.x - 4.3);
            let grpTop = yPos(0);
            const beamable = noteItems.filter((it) => it.info.b >= 1);
            const runs = [];
            let cur = [];
            // beam consecutive beamable notes inside the group
            for (const it of noteItems) {
              if (it.info.b >= 1) cur.push(it);
              else { if (cur.length) runs.push(cur); cur = []; }
            }
            if (cur.length) runs.push(cur);
            const beamedSet = new Set();
            for (const run of runs) {
              if (run.length < 2) continue;
              run.forEach((it) => beamedSet.add(it));
              const extreme = up ? Math.min(...run.map((it) => Math.min(...it.ys))) - STEM : Math.max(...run.map((it) => Math.max(...it.ys))) + STEM;
              let beamY = up ? Math.min(extreme, yPos(4) - 2) : Math.max(extreme, yPos(4) + 2);
              const maxB = Math.max(...run.map((it) => it.info.b));
              if (maxB >= 3) beamY += up ? -4 : 4;
              for (const it of run) {
                const yAttach = up ? Math.max(...it.ys) : Math.min(...it.ys);
                body += `<line x1="${f1(sx(it))}" x2="${f1(sx(it))}" y1="${f1(yAttach)}" y2="${f1(beamY)}" stroke="currentColor" stroke-width="1.2"/>`;
                if (it.buzz) body += buzzMark(sx(it), (yAttach + beamY) / 2);
              }
              const bt = 3.6, gap = 6.2;
              const by = (lvl) => (up ? beamY + lvl * gap : beamY - lvl * gap - bt);
              body += `<rect x="${f1(sx(run[0]) - 0.6)}" y="${f1(up ? beamY : beamY - bt)}" width="${f1(sx(run[run.length - 1]) - sx(run[0]) + 1.2)}" height="${bt}" fill="currentColor"/>`;
              for (let lvl = 1; lvl < maxB; lvl++) {
                for (let i = 0; i < run.length; i++) {
                  const it = run[i];
                  if (it.info.b <= lvl) continue;
                  const nxt = run[i + 1];
                  const prv = run[i - 1];
                  if (nxt && nxt.info.b > lvl) {
                    body += `<rect x="${f1(sx(it) - 0.6)}" y="${f1(by(lvl))}" width="${f1(sx(nxt) - sx(it) + 1.2)}" height="${bt}" fill="currentColor"/>`;
                  } else if (!(prv && prv.info.b > lvl)) {
                    const len = Math.min(8, stepW * 0.45);
                    const dirLeft = !!prv && (!nxt || it.info.b > 0);
                    const x0 = dirLeft ? sx(it) - len : sx(it);
                    body += `<rect x="${f1(x0 - (dirLeft ? 0 : 0.6))}" y="${f1(by(lvl))}" width="${f1(len + 0.6)}" height="${bt}" fill="currentColor"/>`;
                  }
                }
              }
              if (up) stemTopMin = Math.min(stemTopMin, beamY - (maxB - 1) * gap);
              else stemBotMax = Math.max(stemBotMax, beamY + (maxB - 1) * gap);
              grpTop = Math.min(grpTop, beamY - (maxB - 1) * gap);
            }
            for (const it of noteItems) {
              if (beamedSet.has(it)) continue;
              const yAttach = up ? Math.max(...it.ys) : Math.min(...it.ys);
              const yEnd = up ? Math.min(Math.min(...it.ys) - STEM, yPos(4) - 2) : Math.max(Math.max(...it.ys) + STEM, yPos(4) + 2);
              body += `<line x1="${f1(sx(it))}" x2="${f1(sx(it))}" y1="${f1(yAttach)}" y2="${f1(yEnd)}" stroke="currentColor" stroke-width="1.2"/>`;
              if (it.buzz) body += buzzMark(sx(it), (yAttach + yEnd) / 2);
              if (it.info.b >= 1) body += flag(sx(it), yEnd, up, it.info.b);
              if (up) stemTopMin = Math.min(stemTopMin, yEnd);
              else stemBotMax = Math.max(stemBotMax, yEnd + (it.info.b ? 6 : 0));
              grpTop = Math.min(grpTop, yEnd);
            }
            const fullBeat = items.length === 1 && items[0].info && items[0].info.full;
            if (P.tuplet && !grp.plain && !fullBeat && (up || !usedVoices[0])) {
              const xs2 = items.map((it) => (it.rest ? noteX(it.s) : sx(it)));
              tupMarks.push({ x: (Math.min(...xs2) + Math.max(...xs2)) / 2, y: grpTop - 5, up: true, n: P.tuplet });
            }
          }
        }
        // barline
        x += barW;
        const isLast = b === P.bars - 1;
        if (isLast && p.loop !== false) {
          body += `<line x1="${f1(x - 6)}" x2="${f1(x - 6)}" y1="0" y2="${4 * SP}" stroke="currentColor" stroke-width="1"/>`;
          body += `<rect x="${f1(x - 3.2)}" y="0" width="3.4" height="${4 * SP}" fill="currentColor"/>`;
          body += `<circle cx="${f1(x - 11)}" cy="${f1(yPos(3))}" r="1.8" fill="currentColor"/><circle cx="${f1(x - 11)}" cy="${f1(yPos(5))}" r="1.8" fill="currentColor"/>`;
        } else if (isLast) {
          body += `<line x1="${f1(x - 6)}" x2="${f1(x - 6)}" y1="0" y2="${4 * SP}" stroke="currentColor" stroke-width="1"/><rect x="${f1(x - 3.2)}" y="0" width="3.4" height="${4 * SP}" fill="currentColor"/>`;
        } else {
          body += `<line x1="${f1(x)}" x2="${f1(x)}" y1="0" y2="${4 * SP}" stroke="currentColor" stroke-width="1"/>`;
        }
      });
      const lineEnd = x;

      // accents & open marks row (dedupe tuplet marks per group)
      const accY = Math.min(stemTopMin - (tupMarks.length ? 14 : 0), -2 * SP) - 8;
      for (const a of accents) {
        if (a.kind === 'acc') body += accentMark(a.x, accY);
        else body += `<circle cx="${f1(a.x)}" cy="${f1(accY - (accents.some((o) => o.kind === 'acc' && Math.abs(o.x - a.x) < 1) ? 9 : 0))}" r="3" stroke="currentColor" stroke-width="1.2" fill="none"/>`;
      }
      const seen = new Set();
      for (const t of tupMarks) {
        const key = Math.round(t.x / 4) + (t.up ? 'u' : 'd');
        if (seen.has(key)) continue;
        seen.add(key);
        body += txt(t.x, t.y, String(t.n), 10, 'middle', 700, 'tup');
      }

      // staff lines + clef + time signature
      let staff = '';
      for (let i = 0; i < 5; i++) staff += `<line x1="0" x2="${f1(lineEnd)}" y1="${i * SP}" y2="${i * SP}" stroke="currentColor" stroke-width="0.8" opacity="0.85"/>`;
      staff += `<line x1="0" x2="0" y1="0" y2="${4 * SP}" stroke="currentColor" stroke-width="1"/>`;
      staff += `<rect x="9" y="${SP}" width="3.2" height="${2 * SP}" fill="currentColor"/><rect x="15" y="${SP}" width="3.2" height="${2 * SP}" fill="currentColor"/>`;
      if (li === 0 && !p.noTS) {
        staff += `<text x="34" y="${SP * 2 - 1.5}" font-size="19" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Georgia, 'Times New Roman', serif">${P.t.n}</text>`;
        staff += `<text x="34" y="${SP * 4 - 1.5}" font-size="19" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Georgia, 'Times New Roman', serif">${P.t.d}</text>`;
      }

      // counts & sticking under the staff
      let under = '';
      let yU = Math.max(stemBotMax, 6 * SP) + 13;
      if (showCount) {
        for (let b = firstBar; b <= lastBar; b++) {
          for (let s = 0; s < P.stepsPerBar; s++) {
            const c = cursor[b * P.stepsPerBar + s];
            const lab = labels[s];
            const main = /^\d/.test(lab);
            under += txt(c.x, yU, lab, main ? 11 : 10, 'middle', main ? 700 : 400, main ? 'cnt cnt-main' : 'cnt');
          }
        }
        yU += 14;
      }
      if (showStick) {
        for (let b = firstBar; b <= lastBar; b++) {
          for (let s = 0; s < P.stepsPerBar; s++) {
            const tok = P.stick[b * P.stepsPerBar + s];
            if (!tok || tok === '-') continue;
            const c = cursor[b * P.stepsPerBar + s];
            under += txt(c.x, yU, tok.replace(/_/g, ' '), 11, 'middle', 600, 'stk');
          }
        }
        yU += 14;
      }
      const topPad = -(Math.min(accY - 10, -2 * SP - 6));
      const h = topPad + yU - 4;
      lineBoxes.push({ y: yCursor, top: yCursor, staffTop: yCursor + topPad, h });
      out += `<g transform="translate(2 ${f1(yCursor + topPad)})">${staff}${body}${under}</g>`;
      yCursor += h + 10;
      width = Math.max(width, lineEnd + 6);
    }
    const H = Math.ceil(yCursor - 6);
    const W = Math.ceil(width);
    // cursor boxes (global steps)
    const cur = cursor.map((c) => ({ x: c.x + 2, y: lineBoxes[c.line].top + 2, h: lineBoxes[c.line].h - 4 }));
    const title = p.title ? `<title>${String(p.title).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="dm-notation" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${title}<g class="dm-cursor-layer"></g>${out}</svg>`;
    return { svg, width: W, height: H, cursor: cur, stepW, total: P.total, stepsPerBar: P.stepsPerBar, bars: P.bars };
  }

  function buzzMark(x, y) {
    return `<path d="M${f1(x - 3.5)} ${f1(y - 3)}h7l-7 6h7" stroke="currentColor" stroke-width="1.1" fill="none"/>`;
  }

  /* ------------------------------ Grid view ------------------------------ */
  function grid(p, opt) {
    opt = opt || {};
    const P = prepare(p);
    const rows = ORDER.filter((k) => P.tracks[k] && /[^-]/.test(P.tracks[k]));
    const labels = countLabels(P);
    const cw = opt.cell || (P.total > 32 ? 15 : P.total > 16 ? 19 : 24);
    const rh = 20, lw = 58, th = 18;
    const W = lw + P.total * cw + 2;
    const H = th + rows.length * rh + (P.stick ? 16 : 0) + 2;
    let s = '';
    // beat shading
    let st = 0, alt = 0;
    for (let b = 0; b < P.bars; b++) {
      for (const g of P.groups) {
        if (alt % 2 === 0) s += `<rect x="${lw + st * cw}" y="${th}" width="${g * cw}" height="${rows.length * rh}" fill="currentColor" opacity="0.06"/>`;
        st += g; alt++;
      }
    }
    for (let i = 0; i < P.total; i++) {
      const lab = labels[i % P.stepsPerBar];
      const main = /^\d/.test(lab);
      s += txt(lw + i * cw + cw / 2, 13, lab, main ? 11 : 9.5, 'middle', main ? 700 : 400);
    }
    rows.forEach((k, r) => {
      const y = th + r * rh;
      s += txt(lw - 6, y + 14, INST[k].short, 10.5, 'end', 600);
      s += `<line x1="${lw}" x2="${W - 2}" y1="${y + rh}" y2="${y + rh}" stroke="currentColor" stroke-width="0.4" opacity="0.4"/>`;
      for (let i = 0; i < P.total; i++) {
        const c = P.tracks[k][i];
        const cx = lw + i * cw + cw / 2, cy = y + rh / 2;
        if (c === 'x') s += `<circle cx="${cx}" cy="${cy}" r="${cw * 0.26}" fill="currentColor"/>`;
        else if (c === 'X') s += `<circle cx="${cx}" cy="${cy}" r="${cw * 0.34}" fill="currentColor"/><circle cx="${cx}" cy="${cy}" r="${cw * 0.14}" fill="var(--dm-bg, #fff)"/>`;
        else if (c === 'g') s += `<circle cx="${cx}" cy="${cy}" r="${cw * 0.18}" fill="none" stroke="currentColor" stroke-width="1"/>`;
        else if (c === 'o') s += `<circle cx="${cx}" cy="${cy}" r="${cw * 0.28}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
        else if (c === 'f' || c === 'd') s += `<circle cx="${cx + 1.5}" cy="${cy}" r="${cw * 0.26}" fill="currentColor"/><circle cx="${cx - cw * 0.25}" cy="${cy}" r="${cw * 0.13}" fill="currentColor"/>`;
        else if (c === 'z') s += `<rect x="${cx - cw * 0.3}" y="${cy - 3}" width="${cw * 0.6}" height="6" rx="3" fill="currentColor"/>`;
      }
    });
    // bar lines
    for (let b = 0; b <= P.bars; b++) s += `<line x1="${lw + b * P.stepsPerBar * cw}" x2="${lw + b * P.stepsPerBar * cw}" y1="${th - 2}" y2="${th + rows.length * rh}" stroke="currentColor" stroke-width="${b % P.bars === 0 ? 1.4 : 1}"/>`;
    if (P.stick) {
      for (let i = 0; i < P.total; i++) {
        const tok = P.stick[i];
        if (tok && tok !== '-') s += txt(lw + i * cw + cw / 2, th + rows.length * rh + 13, tok, 10, 'middle', 600);
      }
    }
    const cur = Array.from({ length: P.total }, (_, i) => ({ x: lw + i * cw, w: cw, y: th, h: rows.length * rh }));
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" class="dm-grid" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><g class="dm-cursor-layer"></g>${s}</svg>`, width: W, height: H, cursor: cur };
  }

  /* Events for audio playback: [{step, inst, vel, kind}] */
  function events(p) {
    const P = prepare(p);
    const ev = [];
    for (const k in P.tracks) {
      const tr = P.tracks[k];
      for (let i = 0; i < P.total; i++) {
        const c = tr[i];
        if (!c || c === '-' || c === '.') continue;
        const vel = c === 'X' ? 1 : c === 'g' ? 0.28 : 0.72;
        ev.push({ step: i, inst: k === 'HH' && c === 'o' ? 'HO' : k, vel, kind: c });
      }
    }
    // stick hand for panning (rudiment trainer)
    if (P.stick) {
      for (const e of ev) {
        const t = P.stick[e.step] || '';
        const main = t.replace(/[a-z]/g, '');
        e.hand = /R/.test(main) ? 'R' : /L/.test(main) ? 'L' : '';
      }
    }
    return { ev, total: P.total, stepsPerBar: P.stepsPerBar, bars: P.bars, grid: P.grid, ts: P.t, groups: P.groups, compound: isCompound(P.t) };
  }

  /* Seconds per step at a given bpm (bpm refers to the felt beat). */
  function stepSeconds(p, bpm) {
    const P = prepare(p);
    const t = P.t;
    if (isCompound(t)) return 60 / bpm / ((3 * P.grid) / 8);
    if (t.d === 8) return 60 / bpm / (P.grid / 8); // eighth-note pulse
    return 60 / bpm / (P.grid / 4);
  }

  DM.notation = { render, grid, events, prepare, countLabels, stepSeconds, isCompound, parseTS, glyph: { head, restGlyph, flag, accentMark, txt } };
})(typeof window !== 'undefined' ? window : globalThis);
