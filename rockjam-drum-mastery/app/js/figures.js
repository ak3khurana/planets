/* Figures shared by the app, the PDF and the Word document.
   DM.figure(name) -> { kind:'svg', svg, w, h, caption } or { kind:'table', head, rows, widths, caption } */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const FONT = "Barlow, 'Barlow Condensed', 'Segoe UI', Arial, sans-serif";
  const T = (x, y, s, o) => {
    o = o || {};
    return `<text x="${x}" y="${y}" font-family="${o.cond ? "'Barlow Condensed', Barlow, Arial Narrow, sans-serif" : FONT}" font-size="${o.size || 13}" font-weight="${o.weight || 500}" text-anchor="${o.anchor || 'middle'}" fill="${o.fill || 'currentColor'}"${o.cls ? ` class="${o.cls}"` : ''}>${esc(s)}</text>`;
  };

  /* --------------------------- The kit drawing --------------------------- */
  function kitmap(opt) {
    opt = opt || {};
    const POS = { UL: [218, 214, 74], LL: [158, 452, 76], C: [388, 360, 78], UR: [500, 178, 76], LR: [640, 380, 78] };
    // With opt.layout ({UL:'CR',...}) each pad is labelled with its sound; without it, with its position
    // (the book cannot know a reader's unit); opt.blank draws no labels (cover art).
    const layout = opt.layout || { UL: 'CR', LL: 'HH', C: 'SN', UR: 'T1', LR: 'T2' };
    const names = { CR: 'Crash', HH: 'Hi-hat', SN: 'Snare', T1: 'Mid tom', T2: 'Low tom' };
    const subs = { T1: 'Tom 1 · higher', T2: 'Tom 2 · deeper' };
    const posNames = { UL: ['Upper', 'left'], LL: ['Lower', 'left'], C: ['Centre', ''], UR: ['Upper', 'right'], LR: ['Lower', 'right'] };
    const keys = opt.keys || {};
    let s = '';
    // shadow + body
    const body = 'M70 120 L170 30 Q190 18 215 18 L640 18 Q668 18 690 36 L778 120 Q792 134 792 156 L792 470 Q792 492 776 508 L700 584 Q684 598 660 598 L140 598 Q116 598 100 584 L24 508 Q8 492 8 470 L8 186 Q8 160 26 146 Z';
    s += `<path d="${body}" transform="translate(6 10)" fill="#000" opacity="0.18"/>`;
    s += `<path d="${body}" fill="#1b1c1f" stroke="#2c2d31" stroke-width="3"/>`;
    s += `<path d="M84 128 L178 44 L636 44 L752 140" fill="none" stroke="#2f3035" stroke-width="2"/>`;
    // speaker grilles
    const grille = (x, y, w, h) => {
      let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#141518"/>`;
      for (let yy = y + 8; yy < y + h - 4; yy += 9) for (let xx = x + 8; xx < x + w - 4; xx += 9) g += `<circle cx="${xx}" cy="${yy}" r="2" fill="#2b2c30"/>`;
      return g;
    };
    s += grille(40, 260, 64, 120);
    s += grille(712, 150, 62, 140);
    // logo
    s += `<text x="372" y="96" font-family="'Barlow Condensed', Impact, sans-serif" font-size="44" font-weight="800" fill="#f4f1ea" text-anchor="middle" letter-spacing="1">RockJam</text>`;
    s += `<text x="372" y="122" font-family="'Barlow Condensed', Arial, sans-serif" font-size="18" font-weight="700" fill="#ec6a2c" text-anchor="middle" letter-spacing="2">RJTTED02</text>`;
    // control panel
    s += `<path d="M268 470 L532 470 L572 590 L228 590 Z" fill="#232428" stroke="#3a3b40" stroke-width="2"/>`;
    const btn = (x, y, lab, orange) => `<rect x="${x}" y="${y}" width="34" height="16" rx="4" fill="${orange ? '#ec6a2c' : '#ecebe6'}"/>` + `<text x="${x + 17}" y="${y + 11.5}" font-family="${FONT}" font-size="6.6" font-weight="700" fill="${orange ? '#fff' : '#222'}" text-anchor="middle">${lab}</text>`;
    const rows = [
      [['START/STOP'], ['DEMO'], ['POWER', 1], ['CLICK'], ['CLICK TYPE']],
      [['SONG−'], ['SONG+'], ['DRUM OFF'], ['CLICK VOL'], ['REC']],
      [['TEMPO−'], ['TEMPO+'], ['PLAY'], ['REVERB−'], ['REVERB+']],
      [['KIT−'], ['KIT+'], ['VOL−'], ['VOL+']],
    ];
    rows.forEach((r, i) => {
      const y = 480 + i * 22;
      const w = r.length * 40;
      const x0 = 400 - w / 2 + (i === 3 ? 0 : 0);
      r.forEach(([lab, o], j) => { s += btn(x0 + j * 40 + 3, y, lab, o); });
    });
    s += `<rect x="378" y="570" width="44" height="16" rx="2" fill="#0d0d0f"/><text x="400" y="583" font-family="monospace" font-size="13" font-weight="700" fill="#ff4d3a" text-anchor="middle">888</text>`;
    // pads
    for (const pos in POS) {
      const k = layout[pos];
      const [x, y, r] = POS[pos];
      const lab = opt.layout ? names[k] : posNames[pos].join(' ');
      s += `<g class="pad" data-k="${k}" data-pos="${pos}" tabindex="0" role="button" aria-label="${lab}">`;
      s += `<circle class="pad-ring" cx="${x}" cy="${y}" r="${r + 14}" fill="none" stroke="#ec6a2c" stroke-width="5" opacity="0"/>`;
      s += `<circle cx="${x}" cy="${y + 4}" r="${r + 8}" fill="#000" opacity="0.35"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${r + 8}" fill="#111214"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ec6a2c"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${r - 5}" fill="#f6f4ef"/>`;
      s += `<circle class="pad-face" cx="${x}" cy="${y}" r="${r - 8}" fill="#1d1e21"/>`;
      s += `<circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.45}" fill="#fff" opacity="0.035"/>`;
      if (opt.blank) { /* artwork only */ }
      else if (opt.layout) {
        s += T(x, y + 2, names[k], { size: 20, weight: 700, fill: '#f6f4ef', cond: 1 });
        if (subs[k]) s += T(x, y + 20, subs[k], { size: 11, weight: 500, fill: '#c9c6bf' });
        if (keys[k]) s += T(x, y + (subs[k] ? 38 : 24), keys[k], { size: 13, weight: 600, fill: '#ec6a2c' });
      } else {
        s += T(x, y - 2, posNames[pos][0], { size: 18, weight: 700, fill: '#f6f4ef', cond: 1 });
        if (posNames[pos][1]) s += T(x, y + 18, posNames[pos][1], { size: 18, weight: 700, fill: '#f6f4ef', cond: 1 });
      }
      s += `</g>`;
    }
    // pedals
    const kickLeft = opt.pedals === 'swapped';
    const pedal = (x, k, lab, key, side) => `<g class="pad" data-k="${k}" data-pos="${side}" tabindex="0" role="button" aria-label="${lab}"><rect class="pad-ring" x="${x - 6}" y="612" width="132" height="62" rx="13" fill="none" stroke="#ec6a2c" stroke-width="4" opacity="0"/><rect x="${x}" y="618" width="120" height="50" rx="10" fill="#1b1c1f" stroke="#ec6a2c" stroke-width="2"/>` + T(x + 60, 640, opt.blank ? '' : lab, { size: 15, weight: 700, fill: '#f6f4ef', cond: 1 }) + (key ? T(x + 60, 659, key, { size: 12, weight: 600, fill: '#ec6a2c' }) : T(x + 60, 659, side === 'PL' ? 'left foot' : 'right foot', { size: 12, fill: '#c9c6bf' })) + `</g>`;
    s += kickLeft ? pedal(190, 'BD', 'Kick pedal', keys.BD, 'PL') : pedal(190, 'HP', 'Hi-hat pedal', keys.HP, 'PL');
    s += kickLeft ? pedal(490, 'HP', 'Hi-hat pedal', keys.HP, 'PR') : pedal(490, 'BD', 'Kick pedal', keys.BD, 'PR');
    const W = 800, H = 676;
    return { kind: 'svg', w: W, h: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" class="dm-kitmap" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>RJTTED02 seen from the drummer’s seat</title>${s}</svg>`, caption: opt.layout ? 'Your RJTTED02 seen from the drummer’s seat.' : 'The five pad positions as seen from the drummer’s seat. The app’s Pad finder tells you which sound each one plays on your unit.' };
  }

  /* --------------------------- Note values --------------------------- */
  function notevalues() {
    const g = DM.notation.glyph;
    const cols = [
      { n: 'Whole', beats: '4 beats', b: -2 }, { n: 'Half', beats: '2 beats', b: -1 }, { n: 'Quarter', beats: '1 beat', b: 0 },
      { n: 'Eighth', beats: '½ beat', b: 1 }, { n: 'Sixteenth', beats: '¼ beat', b: 2 },
    ];
    const cw = 150, W = cols.length * cw, H = 210;
    let s = '';
    cols.forEach((c, i) => {
      const x = i * cw + cw / 2;
      // note
      const y = 60;
      if (c.b <= -1) s += `<ellipse cx="${x - 18}" cy="${y}" rx="6.5" ry="4.6" transform="rotate(-20 ${x - 18} ${y})" fill="none" stroke="currentColor" stroke-width="2.2"/>`;
      else s += `<ellipse cx="${x - 18}" cy="${y}" rx="6.5" ry="4.6" transform="rotate(-20 ${x - 18} ${y})" fill="currentColor"/>`;
      if (c.b >= -1) s += `<line x1="${x - 12}" x2="${x - 12}" y1="${y - 1}" y2="${y - 38}" stroke="currentColor" stroke-width="1.5"/>`;
      if (c.b >= 1) s += g.flag(x - 12, y - 38, true, c.b);
      // rest
      const rx = x + 26, ry = 56;
      if (c.b === -2) s += `<line x1="${rx - 12}" x2="${rx + 12}" y1="${ry - 8}" y2="${ry - 8}" stroke="currentColor" stroke-width="1"/><rect x="${rx - 7}" y="${ry - 8}" width="14" height="6" fill="currentColor"/>`;
      else if (c.b === -1) s += `<line x1="${rx - 12}" x2="${rx + 12}" y1="${ry}" y2="${ry}" stroke="currentColor" stroke-width="1"/><rect x="${rx - 7}" y="${ry - 6}" width="14" height="6" fill="currentColor"/>`;
      else s += g.restGlyph(rx, ry, c.b, 0);
      s += T(x, 112, c.n, { size: 17, weight: 700, cond: 1 });
      s += T(x, 132, c.beats + ' in 4/4', { size: 13 });
      s += T(x - 18, 160, 'note', { size: 11, fill: 'currentColor' });
      s += T(x + 26, 160, 'rest', { size: 11 });
      const per = { '-2': '1', '-1': '2', 0: '4', 1: '8', 2: '16' }[c.b];
      s += T(x, 188, per + ' per bar', { size: 12, weight: 600 });
      if (i) s += `<line x1="${i * cw}" x2="${i * cw}" y1="14" y2="196" stroke="currentColor" stroke-width="0.6" opacity="0.3"/>`;
    });
    return { kind: 'svg', w: W, h: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>Note and rest values</title>${s}</svg>`, caption: 'Note and rest values. Each is half the length of the one before.' };
  }

  /* --------------------------- Drum key --------------------------- */
  function drumkey() {
    const nb = '_';
    const p = { id: 'KEY', ts: '8/4', grid: 4, loop: false, count: false, noTS: true, w: 84,
      tracks: { CR: 'x-------', HH: '-xo-----', T1: '---x----', SN: '----x---', T2: '-----x--', BD: '------x-', HP: '-------x' },
      stick: ['Crash', 'Hi-hat', 'Open' + nb + 'hi-hat', 'Tom' + nb + '1', 'Snare', 'Tom' + nb + '2', 'Kick', 'Hi-hat' + nb + 'foot'].join(' ') };
    const r = DM.notation.render(p, { maxWidth: 760 });
    return { kind: 'svg', w: r.width, h: r.height, svg: r.svg, caption: 'The drum key used throughout this course. Hands: stems up. Feet: stems down. Accent: >. Ghost note: ( ). Open hi-hat: o.' };
  }

  /* --------------------------- Four strokes --------------------------- */
  function strokes() {
    const items = [['Full stroke', 'high', 'high'], ['Down stroke', 'high', 'low'], ['Tap', 'low', 'low'], ['Up stroke', 'low', 'high']];
    const cw = 170, W = items.length * cw + 40, H = 200, pad = 150, hi = 40, lo = 120;
    let s = '';
    items.forEach(([n, a, b], i) => {
      const ox = 40 + i * cw, x0 = ox + 30, x1 = x0 + 50, x2 = x0 + 100;
      const ya = a === 'high' ? hi : lo, yb = b === 'high' ? hi : lo;
      s += `<line x1="${ox + 14}" x2="${ox + cw - 14}" y1="${pad}" y2="${pad}" stroke="currentColor" stroke-width="3"/>`;
      s += `<path d="M${x0} ${ya} Q${x0 + 20} ${pad - 2} ${x1} ${pad - 3} Q${x1 + 30} ${pad - 2} ${x2} ${yb}" fill="none" stroke="#ec6a2c" stroke-width="3" stroke-linecap="round"/>`;
      s += `<circle cx="${x0}" cy="${ya}" r="6" fill="currentColor"/><circle cx="${x2}" cy="${yb}" r="6" fill="none" stroke="currentColor" stroke-width="2"/>`;
      s += T(ox + cw / 2, 178, n, { size: 17, weight: 700, cond: 1 });
      s += T(ox + cw / 2, 196, `starts ${a}, ends ${b}`, { size: 12 });
    });
    s += T(4, hi + 4, 'high', { size: 12, anchor: 'start' }) + T(4, lo + 4, 'low', { size: 12, anchor: 'start' }) + `<line x1="34" x2="34" y1="${hi}" y2="${pad}" stroke="currentColor" stroke-width="0.8" stroke-dasharray="3 3"/>`;
    return { kind: 'svg', w: W, h: H + 6, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + 6}" width="${W}" height="${H + 6}" role="img"><title>The four strokes</title>${s}</svg>`, caption: 'The four strokes. Filled dot: where the stick starts. Open dot: where it stops.' };
  }

  /* --------------------------- Level roadmap --------------------------- */
  function levels() {
    const L = DM.LEVELS;
    const W = 780, H = 300, cw = W / L.length;
    let s = '';
    L.forEach((l, i) => {
      const h = 70 + i * 34;
      const x = i * cw + 4, y = H - 20 - h;
      s += `<rect x="${x}" y="${y}" width="${cw - 8}" height="${h}" rx="6" fill="${i === 5 ? '#ec6a2c' : 'currentColor'}" opacity="${i === 5 ? 1 : 0.12 + i * 0.1}"/>`;
      s += T(x + (cw - 8) / 2, y + 30, String(l.n), { size: 26, weight: 800, cond: 1, fill: i >= 3 ? '#fff' : 'currentColor' });
      s += T(x + (cw - 8) / 2, y - 22, l.name.split(' ')[0], { size: 15, weight: 700, cond: 1 });
      s += T(x + (cw - 8) / 2, y - 6, l.span, { size: 11.5 });
    });
    s += T(W / 2, H - 2, 'Level 0 to Level 5 — each step builds on the one before', { size: 12 });
    return { kind: 'svg', w: W, h: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>The six levels</title>${s}</svg>`, caption: DM.LEVELS.map((l) => `Level ${l.n} — ${l.name}: ${l.goal}`).join('  ') };
  }

  const table = (head, rows, widths, caption) => ({ kind: 'table', head, rows, widths, caption });
  const blank = (n, cols) => Array.from({ length: n }, (_, i) => cols.map((c, j) => (j === 0 && c === '#' ? String(i + 1) : '')));

  DM.figure = function (name) {
    switch (name) {
      case 'kitmap': return kitmap(arguments[1]);
      case 'notevalues': return notevalues();
      case 'drumkey': return drumkey();
      case 'strokes': return strokes();
      case 'levels': return levels();
      case 'controls': return table(['Button', 'What it does', 'How to use it'], DM.CONTROLS.map((c) => [c.key, c.what, c.how]), [18, 37, 45]);
      case 'ports': return table(['Connection', 'Use'], DM.PORTS.map((c) => [c.key, c.what]), [25, 75]);
      case 'settings': return table(['Setting', 'Volume', 'Kit sound', 'Approach'], DM.SETTINGS.map((c) => [c.s, c.vol, c.kit, c.play]), [22, 13, 20, 45]);
      case 'patternindex': return table(['ID', 'Exercise', 'Lvl', 'Meter', 'BPM'], DM.patterns.map((p) => [p.id, p.title.replace(/^\d+\.\s*/, ''), String(p.level), p.ts, p.bpm ? p.bpm.join('–') : '']), [10, 58, 8, 10, 14]);
      case 'rudiments': {
        const inC = new Set(DM.rudiments.map((r) => r.num));
        return table(['#', 'Rudiment', 'Family', 'In course'], DM.RUDIMENT_NAMES.map(([n, nm, f]) => [String(n), nm, f, inC.has(n) ? '●' : '']), [8, 52, 22, 18]);
      }
      case 'hymns': return table(['Hymn', 'Tune', 'Meter', 'BPM', 'Approach'], DM.HYMNS.map((h) => [h.t, h.tune, h.ts, h.bpm.join('–'), h.approach]), [26, 17, 8, 9, 40]);
      case 'trouble': return table(['Problem', 'Try this'], DM.TROUBLE, [30, 70]);
      case 'glossary': return table(['Term', 'Meaning'], DM.GLOSSARY, [24, 76]);
      case 'verses': return table(['Reference', 'Text (KJV)'], DM.VERSES, [20, 80]);
      case 'wb-pads': return table(['Position (from the drummer’s seat)', 'Sound on my kit (Pad finder)', 'I play it with'], ['Upper left', 'Lower left', 'Centre', 'Upper right', 'Lower right', 'Pedal under left foot', 'Pedal under right foot'].map((x) => [x, '', '']), [34, 38, 28]);
      case 'wb-kits': return table(['#', 'Character of the sound', 'Crash (gentle/harsh)', 'Best use', 'Reverb'], blank(12, ['#', '', '', '', '']), [6, 38, 18, 24, 14]);
      case 'wb-songs': return table(['#', 'Style', 'Tempo', 'Meter', 'Play-along notes'], blank(10, ['#', '', '', '', '']), [6, 24, 12, 12, 46]);
      case 'wb-log': return table(['Date', 'Minutes', 'Focus', 'Tempos reached', 'Notes / prayer'], blank(14, ['', '', '', '', '']), [14, 10, 26, 18, 32]);
      case 'wb-service': return table(['Song / hymn', 'Meter', 'BPM', 'Feel', 'Dynamic plan', 'Ending'], blank(8, ['', '', '', '', '', '']), [24, 9, 8, 17, 26, 16]);
      default: return null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
