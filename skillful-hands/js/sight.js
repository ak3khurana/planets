/* Skillful Hands — sight-reading: an endless supply of new, musical reading pieces in ten grades,
   from five notes in C position to four-part hymn style, with an adaptive grade, a "study first"
   routine, wait mode (the music waits, no keys shown) and steady mode (keep going with the beat). */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T, U = SH.ui, P = SH.progress, A = SH.audio;
  const esc = U.esc;

  // ---------------------------------------------------------------- grades
  const GRADES = [null,
    { name: 'First reading', desc: 'Right hand in C position (C to G). Steps only. Quarter, half and whole notes.', keys: ['C'], times: ['4/4'], bars: 4, range: [0, 4], leap: 1, rhythm: 'A', hands: 'R', tempo: 60, prog: 'simple' },
    { name: 'Steps and skips', desc: 'Right hand in C position. Steps and skips (thirds). Four-four and three-four time.', keys: ['C'], times: ['4/4', '3/4'], bars: 4, range: [0, 4], leap: 2, rhythm: 'B', hands: 'R', tempo: 60, prog: 'simple' },
    { name: 'Left hand reading', desc: 'Left hand in bass clef, C position (C below middle C up to G). Steps and skips.', keys: ['C'], times: ['4/4', '3/4'], bars: 4, range: [0, 4], leap: 2, rhythm: 'B', hands: 'L', tempo: 60, prog: 'simple' },
    { name: 'Hands together', desc: 'Right-hand melody in C or G position with long left-hand notes on C, F or G.', keys: ['C', 'G'], times: ['4/4', '3/4'], bars: 4, range: [0, 4], leap: 2, rhythm: 'B', hands: 'both', lh: 'whole', tempo: 60, prog: 'simple' },
    { name: 'New positions', desc: 'Keys of C, G and F. Eighth notes and rests. Eight bars. Left hand plays the bass of each chord.', keys: ['C', 'G', 'F'], times: ['4/4', '3/4'], bars: 8, range: [0, 5], leap: 3, rhythm: 'C', hands: 'both', lh: 'half', tempo: 66, prog: 'normal' },
    { name: 'Wider melodies', desc: 'Keys up to two sharps or flats. Melodies over an octave need shifts. Dotted rhythms. Left hand root and fifth.', keys: ['C', 'G', 'F', 'D', 'Bb'], times: ['4/4', '3/4'], bars: 8, range: [-1, 7], leap: 4, rhythm: 'D', hands: 'both', lh: 'fifth', tempo: 66, prog: 'normal' },
    { name: 'Minor keys and chords', desc: 'Major and minor keys, six-eight time. Left hand plays block chords.', keys: ['C', 'G', 'F', 'D', 'Bb', 'Am', 'Em', 'Dm'], times: ['4/4', '3/4', '6/8'], bars: 8, range: [-2, 7], leap: 4, rhythm: 'D', hands: 'both', lh: 'block', tempo: 66, prog: 'rich' },
    { name: 'Two voices', desc: 'Right hand adds a second note under the melody. Left hand reads a moving bass line. Keys up to three sharps or flats.', keys: ['C', 'G', 'F', 'D', 'Bb', 'A', 'Eb', 'Am', 'Em', 'Dm', 'Gm'], times: ['4/4', '3/4', '6/8'], bars: 8, range: [-1, 7], leap: 4, rhythm: 'D', hands: 'both', lh: 'bass', rh2: true, tempo: 63, prog: 'rich' },
    { name: 'Hymn style', desc: 'Four parts like a hymnal: soprano and alto in the right hand, tenor and bass in the left.', keys: ['C', 'G', 'F', 'D', 'Bb', 'A', 'Eb'], times: ['4/4', '3/4'], bars: 8, range: [0, 7], leap: 3, rhythm: 'H', hands: 'both', satb: true, tempo: 60, prog: 'rich' },
    { name: 'Hymnal fluency', desc: 'Four-part hymn style in keys up to four sharps or flats, as you meet them in a real hymnal.', keys: ['C', 'G', 'F', 'D', 'Bb', 'A', 'Eb', 'E', 'Ab'], times: ['4/4', '3/4'], bars: 8, range: [-1, 7], leap: 4, rhythm: 'H', hands: 'both', satb: true, tempo: 66, prog: 'rich' }
  ];

  // rhythm cells, in quarter-note beats; negative = rest
  const CELLS = {
    '4/4': {
      A: [[1, 1, 1, 1], [2, 2], [1, 1, 2], [2, 1, 1], [4]],
      B: [[1, 1, 1, 1], [2, 2], [1, 1, 2], [2, 1, 1], [3, 1], [1, 2, 1]],
      C: [[1, 1, 1, 1], [2, 2], [1, 1, 2], [2, 1, 1], [3, 1], [0.5, 0.5, 1, 1, 1], [1, 0.5, 0.5, 2], [1, 1, 0.5, 0.5, 1], [-1, 1, 1, 1], [1, 1, 1, -1]],
      D: [[1, 1, 1, 1], [2, 2], [1, 1, 2], [3, 1], [0.5, 0.5, 1, 1, 1], [1, 0.5, 0.5, 2], [1.5, 0.5, 1, 1], [1, 1.5, 0.5, 1], [1.5, 0.5, 2], [-1, 1, 1, 1]],
      H: [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [2, 2], [1.5, 0.5, 1, 1]],
      end: [[4], [2, 2], [1, 1, 2]]
    },
    '3/4': {
      A: [[1, 1, 1], [2, 1], [1, 2], [3]],
      B: [[1, 1, 1], [2, 1], [1, 2], [3]],
      C: [[1, 1, 1], [2, 1], [1, 2], [0.5, 0.5, 1, 1], [1, 0.5, 0.5, 1], [-1, 1, 1]],
      D: [[1, 1, 1], [2, 1], [1, 2], [0.5, 0.5, 1, 1], [1.5, 0.5, 1], [1, 1.5, 0.5]],
      H: [[1, 1, 1], [2, 1], [1, 2], [1.5, 0.5, 1]],
      end: [[3]]
    },
    '6/8': {
      D: [[1.5, 1.5], [1, 0.5, 1, 0.5], [0.5, 0.5, 0.5, 1.5], [1.5, 1, 0.5], [1, 0.5, 1.5], [3]],
      end: [[3], [1.5, 1.5]]
    }
  };
  const TOKEN = { 4: 'w', 3: 'h.', 2: 'h', 1.5: 'q.', 1: 'q', 0.75: 'e.', 0.5: 'e', 0.25: 's' };

  // chord progressions (Roman numerals), one per bar
  const PROGS = {
    simple: { end: [['I', 'IV', 'V', 'I'], ['I', 'V', 'V', 'I'], ['I', 'I', 'V', 'I'], ['I', 'IV', 'I', 'I'], ['I', 'V', 'IV', 'I']], half: [['I', 'IV', 'I', 'V'], ['I', 'I', 'IV', 'V']] },
    normal: { end: [['I', 'IV', 'V', 'I'], ['I', 'vi', 'V', 'I'], ['I', 'ii', 'V', 'I'], ['IV', 'I', 'V', 'I']], half: [['I', 'IV', 'I', 'V'], ['I', 'vi', 'IV', 'V'], ['I', 'V', 'vi', 'V']] },
    rich: { end: [['I', 'IV', 'V', 'I'], ['I', 'vi', 'ii', 'V', 'I'], ['vi', 'IV', 'V', 'I'], ['I', 'ii', 'V', 'I'], ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I']], half: [['I', 'IV', 'I', 'V'], ['I', 'vi', 'IV', 'V'], ['I', 'iii', 'IV', 'V']] }
  };
  // scale-degree (0-6) chord tones
  const ROMAN_DEG = { I: [0, 2, 4], ii: [1, 3, 5], iii: [2, 4, 6], IV: [3, 5, 0], V: [4, 6, 1], vi: [5, 0, 2] };
  const ROMAN_ROOT = { I: 0, ii: 1, iii: 2, IV: 3, V: 4, vi: 5 };

  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const wpick = (items) => { const tot = items.reduce((s, x) => s + x.w, 0); let r = Math.random() * tot; for (const x of items) { r -= x.w; if (r <= 0) return x; } return items[items.length - 1]; };

  function keyInfo(key) {
    const minor = /m$/.test(key);
    const tonicPc = T.parsePc(key.replace(/m$/, ''));
    const steps = minor ? [0, 2, 3, 5, 7, 8, 11] : [0, 2, 4, 5, 7, 9, 11]; // harmonic minor for the leading note
    return { key, minor, tonicPc, steps };
  }
  const degMidi = (ki, base, d) => base + Math.floor(d / 7) * 12 + ki.steps[((d % 7) + 7) % 7];
  function chordSym(ki, roman) {
    const root = ROMAN_ROOT[roman];
    const pc = T.pcOf(ki.tonicPc + ki.steps[root]);
    const name = T.spellInKey(60 + pc, ki.key).name.replace(/-?\d+$/, '');
    let q = '';
    if (ki.minor) q = { 0: 'm', 1: 'dim', 2: 'aug', 3: 'm', 4: '', 5: '' }[root] ?? '';
    else q = { 0: '', 1: 'm', 2: 'm', 3: '', 4: '', 5: 'm' }[root] ?? '';
    return name + q;
  }
  function progressionFor(g, bars) {
    const set = PROGS[g.prog] || PROGS.simple;
    const fit = (arr) => arr.filter((p) => p.length <= bars);
    if (bars <= 4) { const p = rnd(fit(set.end).filter((x) => x.length === 4)); return p.slice(); }
    const a = rnd(set.half.filter((x) => x.length === 4)), b = rnd(set.end.filter((x) => x.length === 4));
    const out = a.concat(b);
    while (out.length < bars) out.splice(out.length - 1, 0, 'V');
    return out.slice(0, bars);
  }
  const minorOk = (ki, roman) => !(ki.minor && (roman === 'ii' || roman === 'iii'));

  // ---------------------------------------------------------------- generator
  function generate(gradeN, opts = {}) {
    const g = GRADES[U.clamp(gradeN | 0, 1, 10)];
    for (let attempt = 0; attempt < 400; attempt++) {
      const r = tryGenerate(g, gradeN, opts);
      if (r) return r;
    }
    return tryGenerate(GRADES[1], 1, {}) || null;
  }
  function tryGenerate(g, gradeN, opts) {
    const key = opts.key || rnd(g.keys), time = opts.time || rnd(g.times);
    const ki = keyInfo(key);
    const cells = CELLS[time][g.rhythm] || CELLS[time].D || CELLS[time].B;
    const bars = g.bars;
    let prog = progressionFor(g, bars);
    if (ki.minor) prog = prog.map((r) => (minorOk(ki, r) ? r : r === 'ii' ? 'IV' : 'vi'));
    // where is the melody?
    const leftMelody = g.hands === 'L';
    let base;
    if (leftMelody) base = 48 + ki.tonicPc - (ki.tonicPc > 7 ? 12 : 0);
    else if (g.range[1] <= 5) base = 60 + ki.tonicPc - (ki.tonicPc > 7 ? 12 : 0);
    else {
      const c1 = 60 + ki.tonicPc, c2 = 48 + ki.tonicPc;
      const mid = (b) => (degMidi(ki, b, g.range[0]) + degMidi(ki, b, g.range[1])) / 2;
      const target = g.satb ? 71 : 69;
      base = Math.abs(mid(c1) - target) <= Math.abs(mid(c2) - target) ? c1 : c2;
    }
    const [lo, hi] = g.range;
    const notes = []; // {d (beats), deg|null}
    let prev = null, lastLeap = 0, repeats = 0;
    for (let b = 0; b < bars; b++) {
      const last = b === bars - 1;
      const cell = (last ? rnd(CELLS[time].end) : rnd(cells)).slice();
      const tones = ROMAN_DEG[prog[b]];
      cell.forEach((dv, i) => {
        if (dv < 0) { notes.push({ d: -dv, deg: null, bar: b }); return; }
        const strong = i === 0 || dv >= 2;
        const finalNote = last && i === cell.length - 1;
        let cands = [];
        for (let d = lo; d <= hi; d++) {
          if (finalNote && ((d % 7) + 7) % 7 !== 0) continue;
          if (strong && !finalNote && !tones.includes(((d % 7) + 7) % 7)) continue;
          if (prev == null) { if (b === 0 && i === 0 && ![0, 2, 4].includes(((d % 7) + 7) % 7)) continue; cands.push({ d, w: d === 0 ? 3 : 1 }); continue; }
          const leap = Math.abs(d - prev);
          if (leap > g.leap) continue;
          if (ki.minor && Math.abs(degMidi(ki, base, d) - degMidi(ki, base, prev)) === 3 && [5, 6].includes(((d % 7) + 7) % 7) && [5, 6].includes(((prev % 7) + 7) % 7)) continue; // no augmented second
          let w = [0.5, 3, 1.4, 0.6, 0.45][leap] || 0.2;
          if (leap === 0 && repeats >= 1) w *= 0.15;
          if (Math.abs(lastLeap) >= 2 && leap >= 1 && Math.sign(d - prev) !== Math.sign(lastLeap)) w *= 2.2; // recover after a leap
          if (Math.abs(lastLeap) >= 2 && leap >= 2 && Math.sign(d - prev) === Math.sign(lastLeap)) w *= 0.3;
          // second-to-last note leads home
          if (last && i === cell.length - 2 && ![1, 6, 4, 2].includes(((d % 7) + 7) % 7)) w *= 0.1;
          cands.push({ d, w });
        }
        if (!cands.length) { notes.push(null); return; }
        const c = wpick(cands);
        if (prev != null) { lastLeap = c.d - prev; repeats = c.d === prev ? repeats + 1 : 0; }
        prev = c.d;
        notes.push({ d: dv, deg: c.d, bar: b });
      });
    }
    if (notes.some((n) => n === null)) return null;
    const sounding = notes.filter((n) => n.deg != null);
    if (sounding.length < bars * 1.5) return null;
    // the melody should move: at least four different pitches
    if (new Set(sounding.map((n) => n.deg)).size < Math.min(4, hi - lo + 1)) return null;

    // ---- melody tokens
    const melTok = (n) => (n.deg == null ? 'R' : T.nameOf(degMidi(ki, base, n.deg))) + TOKEN[n.d];
    const barsTok = [];
    for (let b = 0; b < bars; b++) {
      const inBar = notes.filter((n) => n.bar === b);
      barsTok.push(inBar.map((n) => {
        if (g.rh2 && n.deg != null && (n.d >= 2 || (n === inBar[0] && n.d >= 1))) {
          // add a chord tone a third or sixth below the melody
          const top = degMidi(ki, base, n.deg);
          const tones = ROMAN_DEG[prog[b]].map((dd) => T.pcOf(ki.tonicPc + ki.steps[dd]));
          let low = null;
          for (const gap of [3, 4, 8, 9, 5]) { const m = top - gap; if (tones.includes(T.pcOf(m)) && m >= 55) { low = m; break; } }
          if (low != null) return `[${T.nameOf(low)}${T.nameOf(top)}]${TOKEN[n.d]}`;
        }
        return melTok(n);
      }).join(' '));
    }
    const melody = barsTok.join(' | ');
    const chords = prog.map((r) => chordSym(ki, r)).join(' | ');
    const meter = SH.song.meterInfo(time);
    // ---- left hand
    let lh = null;
    if (g.hands === 'both' && !g.satb) {
      const barLen = meter.barLen;
      let prevV = null;
      lh = prog.map((r) => {
        const sym = chordSym(ki, r);
        const ch = T.parseChord(sym);
        const rootPc = ch.rootPc;
        const rootNear = (centre) => { let m = centre - 6; while (T.pcOf(m) !== rootPc) m++; return m; };
        const dur = (beats) => TOKEN[beats];
        if (g.lh === 'whole') {
          // C/G position left hand: roots inside C3–G3 (or G2–D3 for G)
          let m = 48 + T.pcOf(rootPc - 0); if (m > 55) m -= 12; if (m < 43) m += 12;
          return T.nameOf(m) + dur(barLen);
        }
        if (g.lh === 'half') { const m = rootNear(50); return barLen === 4 ? `${T.nameOf(m)}h ${T.nameOf(m)}h` : barLen === 3 ? `${T.nameOf(m)}h.` : `${T.nameOf(m)}q. ${T.nameOf(m)}q.`; }
        if (g.lh === 'fifth') { const m = rootNear(48), f = m + 7; return barLen === 4 ? `${T.nameOf(m)}h ${T.nameOf(f)}h` : barLen === 3 ? `${T.nameOf(m)}h ${T.nameOf(f)}q` : `${T.nameOf(m)}q. ${T.nameOf(f)}q.`; }
        if (g.lh === 'block') { const v = T.voiceLead(ch, prevV, [45, 57]); prevV = v; return `[${v.map(T.nameOf).join('')}]${dur(barLen)}`; }
        if (g.lh === 'bass') {
          const m = rootNear(45);
          const third = m + (/m(?!aj)/.test(sym) || /dim/.test(sym) ? 3 : 4), fifth = m + 7;
          if (barLen === 4) return `${T.nameOf(m)}h ${T.nameOf(rnd([third, fifth, m - 12 >= 36 ? m - 12 : fifth]))}h`;
          if (barLen === 3) return `${T.nameOf(m)}h ${T.nameOf(rnd([third, fifth]))}q`;
          return `${T.nameOf(m)}q. ${T.nameOf(rnd([third, fifth]))}q.`;
        }
        return T.nameOf(rootNear(50)) + dur(barLen);
      }).join(' | ');
      // the last bar: bass holds the tonic
      const lhBars = lh.split(' | ');
      const tonicM = (() => { let m = 44; while (T.pcOf(m) !== ki.tonicPc) m++; return m; })();
      if (g.lh === 'block') lhBars[lhBars.length - 1] = `[${T.voiceLead(T.parseChord(chordSym(ki, 'I')), prevV, [45, 57]).map(T.nameOf).join('')}]${TOKEN[meter.barLen]}`;
      else if (g.lh !== 'whole') lhBars[lhBars.length - 1] = T.nameOf(tonicM) + TOKEN[meter.barLen];
      lh = lhBars.join(' | ');
    }
    const song = {
      id: 'sight-' + Date.now().toString(36), title: `Reading piece · grade ${gradeN}`, lang: 'en', category: 'exercise', origin: 'generated',
      level: gradeN, key, time, tempo: meter.compound ? Math.round(g.tempo * 0.66) : g.tempo, chords,
      rh: melody,
      melodyHand: leftMelody ? 'L' : 'R', credits: 'Written for you just now by Skillful Hands.'
    };
    if (leftMelody) { song.rh = barsTok.map((bt) => bt.split(' ').map((tk) => tk + '@L').join(' ')).join(' | '); }
    if (lh) { song.lh = lh; song.defaultAcc = 0; }
    song.grade = gradeN;
    song.satb = !!g.satb;
    return song;
  }

  // ---------------------------------------------------------------- adaptive grade
  const state = () => (P.sight = P.sight || { grade: 0, hist: [], up: 0 });
  function startingGrade() {
    const s = state(); if (s.grade) return s.grade;
    const done = Object.keys(P.done);
    const maxL = done.reduce((m, id) => Math.max(m, +(/^L(\d+)/.exec(id) || [0, 0])[1]), 0);
    return U.clamp([1, 1, 1, 2, 3, 4, 5, 6, 7, 7, 8, 9, 9][maxL] || 1, 1, 10);
  }
  function record(grade, acc, mode) {
    const s = state();
    if (!s.grade) s.grade = grade;
    s.hist.push({ g: grade, acc: Math.round(acc * 100), mode, d: U.today() });
    if (s.hist.length > 60) s.hist.shift();
    let msg = '';
    if (grade === s.grade) {
      if (acc >= 0.9) { s.up = (s.up || 0) + 1; if (s.up >= 2 && s.grade < 10) { s.grade++; s.up = 0; msg = `Promoted to grade ${s.grade}: ${GRADES[s.grade].name}!`; } }
      else if (acc < 0.6 && s.grade > 1) { s.up = 0; s.grade--; msg = `Let us strengthen grade ${s.grade} a little more first.`; }
      else s.up = 0;
    }
    U.saveProgress();
    if (SH.coach) SH.coach.skill('sight', acc, 6);
    return msg;
  }

  // ---------------------------------------------------------------- study-first coaching
  function studyNotes(song, parsed) {
    const mel = parsed.notes.filter((n) => n.part === 'M' || n.part === 'S' || (n.hand === 'R' && n.part !== 'acc'));
    const lhN = parsed.notes.filter((n) => n.hand === 'L');
    const nm = (m) => T.pretty(T.spellInKey(m, parsed.key).name);
    const acc = T.keyAcc(song.key);
    const sig = acc === 0 ? 'no sharps or flats' : `${Math.abs(acc)} ${acc > 0 ? 'sharp' : 'flat'}${Math.abs(acc) > 1 ? 's' : ''} (${(acc > 0 ? T.ORDER_SHARPS : T.ORDER_FLATS).slice(0, Math.abs(acc)).map((l) => T.pretty(l + (acc > 0 ? '#' : 'b'))).join(', ')})`;
    const m = parsed.meter;
    const first = (arr) => arr.length ? nm(arr[0].midi) : '';
    const range = (arr) => arr.length ? `${nm(Math.min(...arr.map((n) => n.midi)))} to ${nm(Math.max(...arr.map((n) => n.midi)))}` : '';
    const iv = mel.slice(1).map((n, i) => Math.abs(n.midi - mel[i].midi));
    const reps = iv.filter((d) => d === 0).length, steps = iv.filter((d) => d > 0 && d <= 2).length, skips = iv.filter((d) => d > 2 && d <= 4).length, leaps = iv.filter((d) => d > 4).length;
    const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
    const shape = [steps && plural(steps, 'step'), skips && plural(skips, 'skip'), leaps && plural(leaps, 'leap'), reps && plural(reps, 'repeated note')].filter(Boolean);
    const shapeText = shape.length > 1 ? shape.slice(0, -1).join(', ') + ' and ' + shape[shape.length - 1] : (shape[0] || 'one long note');
    const melHand = song.melodyHand === 'L' ? 'left' : 'right';
    const items = [
      `<b>Key:</b> ${esc(T.pretty(song.key.replace(/m$/, ' minor')))} — ${esc(sig)}.`,
      `<b>Time:</b> ${esc(song.time)} — ${m.compound ? `${m.pulses} big beats in a bar, each split in three` : `${m.n} beats in a bar`}.`,
      `<b>Start:</b> ${melHand} hand on ${esc(first(mel))}${lhN.length && melHand === 'right' ? `, left hand on ${esc(first(lhN))}` : ''}.`,
      `<b>Range:</b> ${esc(range(mel))}${lhN.length ? `; left hand ${esc(range(lhN))}` : ''}.`,
      `<b>Shape:</b> ${shapeText}.${leaps ? ' Look for each leap now, before you play — it is where hands usually stumble.' : ' Find the patterns that repeat.'}`
    ];
    return items;
  }

  // ---------------------------------------------------------------- the reading stage (used by the page and by the coach)
  function mount(host, kb, o = {}) {
    let grade = o.grade || startingGrade();
    let song = null, parsed = null, sc = null, wp = null, pl = null, along = null, raf = 0, alive = true;
    const mode = () => o.mode || 'wait';
    host.innerHTML = `<div class="sightstage">
        <div class="sighthead"><span class="gradechip"></span><span class="muted small sightdesc"></span></div>
        <div class="study"><h4>Study it first — 30 seconds</h4><ul></ul></div>
        <div class="sheet sightsheet"></div>
        <div class="row sightbtns">
          <button class="btn primary" data-a="go">${U.icon.play} I am ready — start</button>
          <button class="btn" data-a="hear">${U.icon.ear} Hear it</button>
          <button class="btn ghost" data-a="new">${U.icon.again} New piece</button>
        </div>
        <p class="sightresult" aria-live="polite"></p>
      </div>`;
    const $ = (s) => host.querySelector(s);
    const build = (g) => {
      stop();
      grade = g || grade;
      song = generate(grade, o.gen || {});
      parsed = SH.song.parse(song, { acc: song.satb ? 'satb' : 0 });
      SH.sight.current = { song, parsed, hands: handsOf };
      $('.gradechip').textContent = `Grade ${grade} · ${GRADES[grade].name}`;
      $('.sightdesc').textContent = GRADES[grade].desc;
      $('.study ul').innerHTML = studyNotes(song, parsed).map((x) => `<li>${x}</li>`).join('');
      const sheet = $('.sightsheet');
      const w = Math.min(sheet.clientWidth || host.clientWidth || 800, 1000, 160 + (parsed.bars.length - 1) * (GRADES[grade].satb || GRADES[grade].hands === 'both' ? 190 : 150));
      sc = SH.staff.score(sheet, parsed, { width: w, fingers: grade <= 2, scroller: sheet, g: w < 560 ? 7 : 8.5 });
      $('.sightresult').textContent = '';
      $('[data-a="go"]').innerHTML = `${U.icon.play} I am ready — start`;
      const ms = parsed.notes.map((n) => n.midi); if (ms.length) kb.center(Math.min(...ms), Math.max(...ms));
      kb.clear();
      if (o.onNew) o.onNew(song);
    };
    function stop() {
      if (wp) { wp.stop(); wp = null; }
      if (pl) { pl.stop(); pl = null; }
      if (along) { along(); along = null; }
      cancelAnimationFrame(raf);
      if (sc) sc.hide();
    }
    const handsOf = () => (song.melodyHand === 'L' ? ['L'] : GRADES[grade].hands === 'both' ? ['R', 'L'] : ['R']);
    const follow = (getT) => { const step = () => { raf = requestAnimationFrame(step); const t = getT(); if (t != null && sc) sc.at(t); }; raf = requestAnimationFrame(step); };
    function finish(acc, extra) {
      const msg = record(grade, acc, mode());
      const pct = Math.round(acc * 100);
      const say = pct >= 95 ? 'Beautiful reading!' : pct >= 80 ? 'Good reading.' : pct >= 60 ? 'Keep going — reading grows with daily practice.' : 'That one was hard. Try the same grade again tomorrow.';
      $('.sightresult').innerHTML = `<b>${pct}%</b> ${mode() === 'steady' ? 'of notes played in time' : 'of notes right the first time'}. ${esc(extra || '')} ${esc(msg)}`;
      SH.voice.say(say + (msg ? ' ' + msg : ''));
      U.addTalents(pct >= 90 ? 4 : 2);
      $('[data-a="go"]').innerHTML = `${U.icon.again} Play it again`;
      if (o.onDone) o.onDone({ ok: acc >= 0.6, score: acc, grade, say: '' });
    }
    function start() {
      stop(); SH.audio.unlock();
      const hands = handsOf();
      $('.sightresult').textContent = mode() === 'steady' ? 'Count in one bar, then keep going — do not stop for mistakes.' : 'Take your time. The music waits for the right note.';
      if (mode() === 'steady') {
        const tempo = o.tempo || song.tempo;
        pl = new SH.song.Player(parsed, { tempo, metronome: true, countIn: 1, sound: { R: false, L: false } });
        const expect = parsed.notes.filter((n) => hands.includes(n.hand)).map((n) => ({ n, hit: false }));
        let extra = 0;
        const off = SH.input.on('on', (m) => {
          if (!pl) return;
          const now = A.now(), spq = pl.spq();
          let best = null, bd = 1e9;
          expect.forEach((e) => { if (e.hit || e.n.midi !== m) return; const d = Math.abs(pl.timeAt(e.n.t) - now); if (d < bd) { bd = d; best = e; } });
          if (best && bd < Math.max(0.18, spq * 0.35)) { best.hit = true; kb.flash(m, 'good'); } else { extra++; kb.flash(m, 'bad'); }
        });
        along = off;
        pl.on('end', () => { if (!alive) return; const hit = expect.filter((e) => e.hit).length; const acc = Math.max(0, hit - extra * 0.5) / Math.max(1, expect.length); stop(); finish(acc, `${hit} of ${expect.length} notes.`); });
        follow(() => (pl && pl.playing ? pl.position() : null));
        pl.play(0);
      } else {
        wp = new SH.WaitPlayer(parsed, { hands, kb, hideTargets: true, revealAfter: 2, tempo: song.tempo,
          onDone: (r) => { if (!alive) return; wp = null; stop(); finish(r.accuracy, r.errors ? `${r.errors} wrong key${r.errors > 1 ? 's' : ''}.` : 'Not one wrong key.'); } });
        follow(() => (wp ? wp.pos : null));
        wp.start();
      }
    }
    function hear() {
      stop(); SH.audio.unlock();
      pl = new SH.song.Player(parsed, { tempo: song.tempo });
      pl.on('note', (n, when, dur) => setTimeout(() => kb.demo(n.midi, dur, n.hand), Math.max(0, (when - A.now()) * 1000)));
      pl.on('end', () => { if (alive) stop(); });
      follow(() => (pl && pl.playing ? pl.position() : null));
      pl.play(0);
    }
    host.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a || !host.contains(a)) return;
      if (a.dataset.a === 'go') start();
      if (a.dataset.a === 'hear') hear();
      if (a.dataset.a === 'new') build();
    });
    build(grade);
    return {
      destroy() { alive = false; stop(); },
      setGrade(g) { build(g); },
      rebuild() { build(); },
      get grade() { return grade; }
    };
  }

  // ---------------------------------------------------------------- the page
  function page(root) {
    const s = state();
    const g0 = startingGrade();
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Sight-reading</h1>
        <p class="sub">A new piece every time, written for your level. Study it, then play it through without stopping. Two clean readings in a row move you up a grade.</p></div></section>
      <section class="wrap sightctl">
        <label>Grade <select id="sg">${GRADES.slice(1).map((g, i) => `<option value="${i + 1}" ${i + 1 === g0 ? 'selected' : ''}>${i + 1} · ${esc(g.name)}</option>`).join('')}</select></label>
        <div class="seg" id="smode" role="group" aria-label="Mode"><button data-v="wait" aria-pressed="true">Wait for me</button><button data-v="steady" aria-pressed="false">Steady beat</button></div>
        <label class="tog"><input type="checkbox" id="snames"> Show note names on the keys</label>
      </section>
      <section class="wrap-wide"><div class="sightbox"></div><div class="kbh sightkb"></div></section>
      <section class="wrap cols2">
        <div class="prose"><h2>How good readers read</h2>
          <ol>
            <li><b>Key and time first.</b> Say the sharps or flats out loud and keep them in mind for the whole piece.</li>
            <li><b>Find your hand positions.</b> Put both hands on the first notes before you begin, without looking down again.</li>
            <li><b>Read in shapes, not letters.</b> Up a step, down a skip, the same note again — notice the direction and the size of each move.</li>
            <li><b>Count one bar before you start</b> and choose a tempo slow enough that you never need to stop.</li>
            <li><b>Look ahead.</b> While you play one note, your eyes are already on the next. Keep going even when you slip; a hymn does not wait for the organist.</li>
          </ol>
          <div class="tip"><strong>Tip.</strong> Ten minutes of new reading every day does more than an hour once a week. Read music you have never seen — that is what this page is for.</div>
        </div>
        <div><h2>Your reading</h2><div class="sighthist"></div></div>
      </section>`;
    const kb = new SH.Keyboard(root.querySelector('.sightkb'), { labels: 'none' });
    let mode = 'wait';
    const opt = { grade: g0, get mode() { return mode; }, onDone: () => hist() };
    const stage = mount(root.querySelector('.sightbox'), kb, opt);
    root.querySelector('#sg').addEventListener('change', (e) => stage.setGrade(+e.target.value));
    root.querySelector('#smode').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.v; root.querySelectorAll('#smode button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); });
    root.querySelector('#snames').addEventListener('change', (e) => kb.setLabels(e.target.checked ? 'letter' : 'none'));
    function hist() {
      const h = (P.sight && P.sight.hist) || [];
      root.querySelector('#sg').value = String(stage.grade);
      root.querySelector('.sighthist').innerHTML = h.length
        ? `<p>Your grade: <b>${(P.sight.grade || stage.grade)}</b> — ${esc(GRADES[P.sight.grade || stage.grade].name)}. Pieces read: <b>${h.length}</b>.</p>
           <div class="spark">${h.slice(-24).map((x) => `<i title="Grade ${x.g}: ${x.acc}%" style="height:${Math.max(6, x.acc)}%" class="${x.acc >= 90 ? 'ok' : x.acc >= 60 ? 'mid' : 'low'}"></i>`).join('')}</div>`
        : '<p class="muted">Your results will appear here.</p>';
    }
    hist();
    return () => { stage.destroy(); kb.destroy(); };
  }

  SH.sight = { GRADES, generate, mount, page, startingGrade };
})();
