/* Skillful Hands — graded examinations, Grades 1 to 8, in the manner of the music boards' practical exams:
   scales and technique (20 marks), two prepared pieces (30), sight-reading (20), aural tests (15)
   and theory questions (15). Pass 66, merit 80, distinction 90. A certificate for every pass.
   Teacher Asaph is the examiner; every result comes with a report and what to practise next. */
(function () {
  const SH = window.SH, U = SH.ui, T = SH.T, P = SH.progress, A = SH.audio, esc = U.esc;

  // ------------------------------------------------------------------ the syllabus
  const G = [null,
    { title: 'First steps', lv: [1, 3], tech: [['C', 'five', 'R'], ['C', 'five', 'L']], sight: 1, sightMode: 'wait', ear: { mode: 'highlow' }, echo: 3, theory: 1, tempo: 0.8, lights: true },
    { title: 'Both hands', lv: [3, 4], tech: [['G', 'five', 'both'], ['C', 'scale', 'R']], sight: 2, sightMode: 'wait', ear: { mode: 'stepskip' }, echo: 4, theory: 2, tempo: 0.8, lights: true },
    { title: 'Scales and chords', lv: [4, 5], tech: [['C', 'scale', 'both'], ['G', 'scale', 'R'], ['C', 'inv', 'R']], sight: 4, sightMode: 'wait', ear: { mode: 'interval', pool: ['M2', 'M3', 'P5'] }, echo: 4, theory: 3, tempo: 0.85, lights: true },
    { title: 'New keys', lv: [5, 6], tech: [['G', 'scale', 'both'], ['F', 'scale', 'L'], ['Am', 'scale', 'R']], sight: 5, sightMode: 'wait', ear: { mode: 'chord', pool: ['major', 'minor'] }, echo: 5, theory: 4, tempo: 0.85, lights: true },
    { title: 'Hymn player', lv: [6, 7], tech: [['D', 'scale', 'both'], ['G', 'arp', 'R'], ['C', 'cad', 'both']], sight: 6, sightMode: 'steady', ear: { mode: 'interval', pool: ['m3', 'M3', 'P4', 'P5', 'P8'] }, echo: 5, theory: 5, tempo: 0.9, lights: false },
    { title: 'Church musician', lv: [7, 9], tech: [['Bb', 'scale', 'both'], ['Em', 'scale', 'both'], ['F', 'cad', 'both']], sight: 7, sightMode: 'steady', ear: { mode: 'degree' }, echo: 6, theory: 6, tempo: 0.9, lights: false },
    { title: 'Four-part harmony', lv: [8, 11], tech: [['A', 'scale', 'both'], ['Eb', 'arp', 'R'], ['Dm', 'cad', 'both']], sight: 8, sightMode: 'steady', ear: { mode: 'chord', pool: ['major', 'minor', 'diminished', 'augmented'] }, echo: 6, theory: 7, tempo: 1, lights: false },
    { title: 'Leader of worship', lv: [10, 12], tech: [['E', 'scale', 'both'], ['Ab', 'scale', 'both'], ['Bm', 'arp', 'L'], ['Bb', 'cad', 'both']], sight: 9, sightMode: 'steady', ear: { mode: 'interval', pool: ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'] }, echo: 7, theory: 8, tempo: 1, lights: false }
  ];
  const SECTIONS = [
    { id: 'tech', t: 'Scales and technique', max: 20 },
    { id: 'pieces', t: 'Two pieces', max: 30 },
    { id: 'sight', t: 'Sight-reading', max: 20 },
    { id: 'aural', t: 'Aural tests', max: 15 },
    { id: 'theory', t: 'Theory questions', max: 15 }
  ];
  const BANDS = [[90, 'Distinction'], [80, 'Merit'], [66, 'Pass'], [0, 'Not yet']];
  const band = (m) => BANDS.find(([x]) => m >= x)[1];
  const EX = (P.exams = P.exams || {});
  const kname = (k) => T.pretty(k.replace(/m$/, ' minor'));
  const HAND = { R: 'right hand', L: 'left hand', both: 'hands together' };
  const EXNAME = { five: 'five-finger pattern', scale: 'scale, two octaves', arp: 'arpeggio, two octaves', inv: 'chord and inversions', cad: 'cadence' };

  // the grade that fits the learner now: from the highest level with most lessons done
  function suggested() {
    const levels = U.levels();
    let lv = 0;
    levels.forEach((L) => { const n = L.lessons.filter((l) => P.done[l.id]).length; if (n >= Math.ceil(L.lessons.length * 0.7)) lv = Math.max(lv, L.level); });
    let g = 1;
    for (let i = 1; i <= 8; i++) if (lv >= G[i].lv[0]) g = i;
    const passed = Object.keys(EX).filter((k) => EX[k].best >= 66).map(Number);
    return Math.max(g, passed.length ? Math.min(8, Math.max(...passed) + 1) : 1);
  }
  function piecesFor(g) {
    const [a, b] = G[g].lv;
    return U.allSongs().filter((s) => s.level != null && s.level >= a && s.level <= b && s.category !== 'exercise' && s.category !== 'mine' && (s.rh || s.parts))
      .sort((x, y) => ((P.songs[y.id] || {}).best || 0) - ((P.songs[x.id] || {}).best || 0) || x.level - y.level);
  }

  // ------------------------------------------------------------------ theory questions
  const MAJ = ['C', 'G', 'F', 'D', 'Bb', 'A', 'Eb', 'E', 'Ab', 'B', 'Db']; // in the order they are usually learned
  const TERMS = [
    ['legato', 'smoothly, the notes joined'], ['staccato', 'short and detached'], ['forte (f)', 'loud'], ['piano (p)', 'soft'], ['mezzo forte (mf)', 'moderately loud'],
    ['crescendo', 'getting gradually louder'], ['diminuendo', 'getting gradually softer'], ['ritardando (rit.)', 'gradually slower'], ['a tempo', 'back to the speed before'],
    ['fermata (𝄐)', 'hold the note or chord longer'], ['andante', 'at a walking pace'], ['allegro', 'quick and lively'], ['largo', 'very slow and broad'],
    ['D.C. (da capo)', 'go back to the beginning'], ['tie', 'a curved line joining two notes of the same pitch into one sound'], ['slur', 'a curved line over different notes: play them smoothly'],
    ['Amen cadence', 'the plagal cadence, IV to I'], ['soprano', 'the highest voice, which usually sings the tune']
  ];
  const opts4 = (right, pool) => { const o = U.shuffle(pool.filter((x) => x !== right)).slice(0, 3).concat([right]); return U.shuffle(o); };
  const pcName = (pc, key) => T.pretty(T.spellInKey(60 + pc, key).name.replace(/-?\d+$/, ''));
  const Q = {
    value: () => { const v = U.pick([['whole note', '4'], ['half note', '2'], ['quarter note', '1'], ['dotted half note', '3'], ['eighth note', '½']]); return { q: `In 4/4 time, how many beats does ${/^[aeiou]/.test(v[0]) ? 'an' : 'a'} ${v[0]} last?`, a: v[1], o: opts4(v[1], ['4', '2', '1', '3', '½']) }; },
    black: () => ({ q: 'On the keyboard, the black keys come in groups of…', a: 'two and three', o: U.shuffle(['two and three', 'three and four', 'one and two', 'four and five']) }),
    time: () => { const t = U.pick([['4/4', '4'], ['3/4', '3'], ['2/4', '2']]); return { q: `In ${t[0]} time, how many quarter-note beats are in each bar?`, a: t[1], o: opts4(t[1], ['2', '3', '4', '6']) }; },
    alpha: () => { const L = 'ABCDEFG', i = Math.floor(Math.random() * 7), up = Math.random() < 0.5; const a = L[(i + (up ? 1 : 6)) % 7]; return { q: `Which letter comes ${up ? 'after' : 'before'} ${L[i]} in the musical alphabet?`, a, o: opts4(a, L.split('')) }; },
    term: (n) => { const t = U.pick(TERMS.slice(0, n || TERMS.length)); return { q: `What does “${t[0]}” mean?`, a: t[1], o: opts4(t[1], TERMS.map((x) => x[1])) }; },
    keysig: (n) => { const k = U.pick(MAJ.slice(0, n)); const acc = T.keyAcc(k); const a = acc === 0 ? 'none' : `${Math.abs(acc)} ${acc > 0 ? 'sharp' : 'flat'}${Math.abs(acc) > 1 ? 's' : ''}`;
      const pool = ['none', '1 sharp', '2 sharps', '3 sharps', '4 sharps', '1 flat', '2 flats', '3 flats', '4 flats', '5 sharps', '5 flats'];
      return { q: `How many sharps or flats are in the key signature of ${T.pretty(k)} major?`, a, o: opts4(a, pool) }; },
    relmin: (n) => { const k = U.pick(MAJ.slice(0, n)); const rel = Object.keys(T.MINOR_REL).find((m) => T.MINOR_REL[m] === k); const a = T.pretty(rel.replace(/m$/, ' minor'));
      return { q: `What is the relative minor of ${T.pretty(k)} major?`, a, o: opts4(a, Object.keys(T.MINOR_REL).map((m) => T.pretty(m.replace(/m$/, ' minor')))) }; },
    ivnum: () => { const n = 2 + Math.floor(Math.random() * 4); const names = ['', '', '2nd', '3rd', '4th', '5th', '6th']; const L = 'CDEFGAB'; const i = Math.floor(Math.random() * 7);
      return { q: `Counting both notes, what interval is it from ${L[i]} up to ${L[(i + n - 1) % 7]}?`, a: names[n], o: opts4(names[n], ['2nd', '3rd', '4th', '5th', '6th']) }; },
    ivq: () => { const iv = U.pick(['M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'm7', 'P8']); const root = U.pick(['C', 'D', 'F', 'G', 'A']); const up = T.spellAbove(root, 0, iv); const a = T.IV_LONG[iv];
      return { q: `What is the interval from ${root} up to ${T.pretty(up.name)}?`, a, o: opts4(a, Object.values(T.IV_LONG)) }; },
    triad: (n) => { const k = U.pick(MAJ.slice(0, n)); const pc = T.parsePc(k); const name = (i) => pcName((pc + i) % 12, k); const a = [0, 4, 7].map(name).join(' – ');
      const wrong = [[0, 3, 7], [0, 4, 8], [0, 5, 7], [0, 4, 9]].map((x) => x.map(name).join(' – '));
      return { q: `Which notes make the chord of ${T.pretty(k)} major?`, a, o: U.shuffle([a].concat(wrong.slice(0, 3))) }; },
    roman: (n) => { const k = U.pick(MAJ.slice(0, n)); const r = U.pick([['I', 0], ['IV', 5], ['V', 7]]); const a = pcName((T.parsePc(k) + r[1]) % 12, k);
      return { q: `In the key of ${T.pretty(k)} major, which chord is ${r[0]}?`, a, o: opts4(a, [0, 2, 4, 5, 7, 9, 11].map((x) => pcName((T.parsePc(k) + x) % 12, k))) }; },
    degree: () => { const d = U.pick([['1st', 'tonic'], ['5th', 'dominant'], ['4th', 'subdominant'], ['7th', 'leading note'], ['6th', 'submediant']]); return { q: `What is the ${d[0]} note of a scale called?`, a: d[1], o: opts4(d[1], ['tonic', 'dominant', 'subdominant', 'leading note', 'submediant', 'mediant']) }; },
    cadence: () => { const c = U.pick([['V to I', 'perfect (authentic) cadence'], ['IV to I', 'plagal (Amen) cadence'], ['I to V', 'imperfect (half) cadence'], ['V to vi', 'interrupted (deceptive) cadence']]);
      return { q: `A phrase that ends with the chords ${c[0]} ends with which cadence?`, a: c[1], o: U.shuffle(['perfect (authentic) cadence', 'plagal (Amen) cadence', 'imperfect (half) cadence', 'interrupted (deceptive) cadence']) }; },
    dom7: (n) => { const k = U.pick(MAJ.slice(0, n)); const pc = T.parsePc(k); const v = (pc + 7) % 12; const a = pcName((v + 10) % 12, k);
      return { q: `In ${T.pretty(k)} major the dominant chord is ${pcName(v, k)}. Which note turns it into a dominant seventh (${pcName(v, k)}7)?`, a, o: opts4(a, [0, 2, 4, 5, 7, 9, 11].map((x) => pcName((pc + x) % 12, k))) }; }
  };
  const CHORALE_Q = [
    { q: 'In a four-part hymn, which voices does the left hand usually play?', a: 'tenor and bass', o: ['soprano and alto', 'tenor and bass', 'alto and tenor', 'soprano and bass'] },
    { q: 'What does a fermata at the end of each line of a chorale mark?', a: 'the end of a line: hold the chord and breathe', o: ['the end of a line: hold the chord and breathe', 'play the chord twice', 'play softly', 'repeat the line'] },
    { q: 'A piece in a minor key ends on a major chord. What is that ending called?', a: 'a Picardy third', o: ['a Picardy third', 'a plagal cadence', 'a key change', 'a suspension'] },
    { q: 'Which two voices together make the “frame” of a hymn?', a: 'soprano and bass', o: ['soprano and bass', 'alto and tenor', 'soprano and alto', 'tenor and bass'] }
  ];
  Q.chorale = () => { const c = U.pick(CHORALE_Q); return { q: c.q, a: c.a, o: U.shuffle(c.o.slice()) }; };
  const THEORY = [null,
    () => [Q.black(), Q.value(), Q.time(), Q.alpha(), Q.term(5)],
    () => [Q.value(), Q.time(), Q.keysig(3), Q.ivnum(), Q.term(9)],
    () => [Q.keysig(5), Q.ivnum(), Q.triad(3), Q.term(13), Q.degree()],
    () => [Q.keysig(6), Q.relmin(4), Q.triad(6), Q.roman(3), Q.term()],
    () => [Q.keysig(8), Q.ivq(), Q.roman(6), Q.cadence(), Q.dom7(3)],
    () => [Q.keysig(10), Q.relmin(8), Q.cadence(), Q.dom7(6), Q.chorale()],
    () => [Q.keysig(11), Q.ivq(), Q.roman(10), Q.cadence(), Q.chorale()],
    () => [Q.relmin(11), Q.ivq(), Q.dom7(11), Q.cadence(), Q.chorale()]
  ];
  // a short tune to sing or play back: steps and small skips in C major
  function echoTune(n) {
    const sc = [60, 62, 64, 65, 67, 69, 71, 72];
    let i = Math.floor(Math.random() * 3), out = [];
    for (let k = 0; k < n; k++) { out.push(sc[i]); i = Math.max(0, Math.min(7, i + U.pick([-2, -1, 1, 1, 2]))); }
    return out.map((m, k) => T.nameOf(m) + (k === n - 1 ? 'h' : 'q')).join(' ');
  }

  // ------------------------------------------------------------------ list page
  function list(root) {
    const sg = suggested();
    root.innerHTML = `<section class="band"><div class="wrap">
        <p class="crumb"><a href="#practice">${U.icon.back} Practice room</a></p>
        <h1>Graded examinations</h1>
        <p class="sub">Eight grades, from your first five notes to leading worship. Each exam has five parts, as in the music boards’ practical exams: scales, two prepared pieces, sight-reading, aural tests and theory. Teacher Asaph is your examiner, marks every part, and tells you what to practise next. Pass, and a certificate is yours.</p>
      </div></section>
      <section class="wrap">
        <div class="examlist">${G.slice(1).map((g, i) => {
          const n = i + 1, r = EX[n];
          return `<a class="examcard${n === sg ? ' sug' : ''}${r && r.best >= 66 ? ' passed' : ''}" href="#exam-${n}">
            <span class="egn">${n}</span>
            <span class="egt"><b>Grade ${n}: ${esc(g.title)}</b><small>Pieces from level ${g.lv[0]}–${g.lv[1]} · ${g.tech.map(([k, ex]) => kname(k) + ' ' + ex.replace('five', 'five-finger').replace('cad', 'cadence').replace('inv', 'inversions').replace('arp', 'arpeggio')).join(', ')}</small></span>
            <span class="egr">${r ? `${U.icon.star} ${esc(band(r.best))} · ${r.best}` : n === sg ? 'Suggested for you' : ''}</span>
          </a>`;
        }).join('')}</div>
        <div class="prose card examhow">
          <h2>How the marks work</h2>
          <table class="marks"><tr>${SECTIONS.map((s) => `<th>${esc(s.t)}</th>`).join('')}<th>Total</th></tr><tr>${SECTIONS.map((s) => `<td>${s.max}</td>`).join('')}<td>100</td></tr></table>
          <p><b>Pass</b> 66 · <b>Merit</b> 80 · <b>Distinction</b> 90. You may take any grade as often as you like; your best result is kept.</p>
          <p>Prepare for an exam the way you would for a real one: learn the pieces in <a href="#studio">Hymns &amp; songs</a> with “step by step”, keep the scales in <a href="#technique">Technique</a> even, read something new every day in <a href="#sight">Sight-reading</a>, and train your ears in the <a href="#ear">Ear trainer</a>.</p>
          <p class="small muted">These exams are Skillful Hands’ own, modelled on the shape of graded music exams. They are not the exams of any examining board.</p>
        </div>
      </section>`;
    return () => {};
  }

  // ------------------------------------------------------------------ the exam
  function exam(root, gn) {
    const g = G[gn];
    if (!g) { root.innerHTML = '<section class="wrap"><h1>No such grade</h1><p><a href="#exam">All grades</a></p></section>'; return () => {}; }
    const marks = {}, notes = {};
    let alive = true, run = null, sightRun = null, current = null;
    const pieces = piecesFor(gn);
    root.innerHTML = `<section class="band slim"><div class="wrap">
        <p class="crumb"><a href="#exam">${U.icon.back} All grades</a></p>
        <h1>Grade ${gn}: ${esc(g.title)}</h1>
        <p class="sub">Take the parts in order. Each one can be taken once in this sitting; to try again, start the exam afresh. Breathe, pray, and play as to the Lord.</p>
      </div></section>
      <section class="wrap examrun">
        <ol class="examsteps">${SECTIONS.map((s) => `<li data-s="${s.id}"><b>${esc(s.t)}</b><span class="mk">– / ${s.max}</span></li>`).join('')}</ol>
        <div class="card exstage"></div>
      </section>
      <section class="wrap-wide"><div class="kbh exkb"></div></section>`;
    const $ = (s) => root.querySelector(s);
    const stage = $('.exstage');
    const kb = new SH.Keyboard($('.exkb'), { roll: true, labels: SH.prefs.labels });
    const roll = new SH.Roll(kb, { beatsVisible: 6 });
    const say = (t) => SH.voice.say(t);
    const setMark = (id, m, note) => {
      marks[id] = Math.max(0, Math.min(SECTIONS.find((s) => s.id === id).max, Math.round(m)));
      notes[id] = note;
      const li = root.querySelector(`.examsteps [data-s="${id}"]`);
      li.classList.add('done'); li.querySelector('.mk').textContent = `${marks[id]} / ${SECTIONS.find((s) => s.id === id).max}`;
    };
    const stopAll = () => { if (run) { run.destroy(); run = null; } if (sightRun) { sightRun.destroy(); sightRun = null; } if (current && current.stop) current.stop(); current = null; kb.clear(); roll.setNotes([], [0, 1]); };
    const next = () => { const s = SECTIONS.find((x) => marks[x.id] == null); if (s) section(s.id); else results(); };
    function section(id) {
      stopAll();
      root.querySelectorAll('.examsteps li').forEach((li) => li.classList.toggle('cur', li.dataset.s === id));
      ({ tech, pieces: piecesSec, sight, aural, theory })[id]();
    }

    // ---- 1. scales and technique
    function tech() {
      const items = g.tech, per = 20 / items.length, got = [];
      let i = 0;
      const one = () => {
        if (!alive) return;
        if (i >= items.length) {
          const avg = got.reduce((a, b) => a + b.q, 0) / got.length;
          setMark('tech', got.reduce((a, b) => a + (b.q / 100) * per, 0), avg >= 85 ? 'Scales even and secure.' : avg >= 70 ? 'Scales mostly secure; work for more evenness.' : 'Scales need more slow, even practice.');
          return next();
        }
        const [k, ex, hand] = items[i];
        const b = SH.technique.build(k, ex, hand);
        stage.innerHTML = `<p class="eyebrow">Scales and technique · ${i + 1} of ${items.length}</p><h2>${esc(kname(k))} ${esc(EXNAME[ex])}, ${esc(HAND[hand])}</h2>
          <p class="muted">Play it once, evenly. Right notes and evenness are both marked.</p><div class="exarea"></div>`;
        say(`Please play ${kname(k)} ${EXNAME[ex]}, ${HAND[hand]}.`);
        const host = stage.querySelector('.exarea');
        const ms = b.task.seq.flatMap((x) => x.midis); kb.center(Math.min(...ms), Math.max(...ms));
        run = SH.tasks.run(b.task, { host, kb, say: () => {}, hint: () => {}, ready: Promise.resolve(), step: {}, uid: Date.now(),
          done: (r) => {
            if (!alive) return;
            const ev = SH.technique.evenness(r.times), acc = r.score != null ? r.score : 1;
            const q = b.kind === 'line' && ev ? ev.even * 0.6 + acc * 100 * 0.4 : acc * 100;
            got.push({ q });
            SH.technique.record(k, ex, hand, r);
            run = null; i++; setTimeout(one, 900);
          } });
      };
      stage.innerHTML = `<h2>Scales and technique</h2><p>You will be asked for ${items.length} exercises: ${items.map(([k, ex, h]) => `${esc(kname(k))} ${esc(EXNAME[ex])} (${esc(HAND[h])})`).join('; ')}. The keys light up as you go, so this part marks evenness and accuracy, not memory.</p>
        <button class="btn primary big" data-a="begin">${U.icon.play} Begin</button>`;
      stage.querySelector('[data-a="begin"]').onclick = () => { A.unlock(); one(); };
    }

    // ---- 2. two pieces
    function piecesSec() {
      const chosen = [];
      const draw = () => {
        stage.innerHTML = `<h2>Two pieces</h2><p>Choose two pieces you have prepared, from level ${g.lv[0]} to ${g.lv[1]}. Each is played once, all the way through, with the metronome at ${Math.round(g.tempo * 100)}% of its tempo. Keep going whatever happens: the music does not wait in an exam.</p>
          <div class="expieces">${pieces.slice(0, 40).map((s) => `<button class="expiece${chosen.includes(s.id) ? ' on' : ''}" data-id="${esc(s.id)}"><b>${esc(s.title)}</b><small>Level ${s.level} · ${esc(T.pretty(s.key))}${(P.songs[s.id] || {}).best ? ' · your best ' + P.songs[s.id].best + '%' : ''}</small></button>`).join('') || '<p class="muted">No pieces at this grade yet.</p>'}</div>
          <button class="btn primary big" data-a="begin" ${chosen.length === 2 ? '' : 'disabled'}>${U.icon.play} Play ${chosen.length === 2 ? 'the two pieces' : '(choose two)'}</button>`;
      };
      draw();
      stage.onclick = (e) => {
        const b = e.target.closest('.expiece');
        if (b) { const id = b.dataset.id; const k = chosen.indexOf(id); if (k >= 0) chosen.splice(k, 1); else { if (chosen.length === 2) chosen.shift(); chosen.push(id); } draw(); return; }
        if (e.target.closest('[data-a="begin"]') && chosen.length === 2) { stage.onclick = null; A.unlock(); playPiece(chosen, 0, []); }
      };
    }
    function playPiece(ids, k, res) {
      if (!alive) return;
      if (k >= ids.length) {
        const m = res.reduce((a, r) => a + r.acc * 15, 0);
        const lo = Math.min(...res.map((r) => r.acc));
        setMark('pieces', m, lo >= 0.9 ? 'Both pieces fluent and steady.' : lo >= 0.75 ? 'Pieces secure in the main; a few notes missed the beat.' : 'Pieces need more “step by step” work before the steady runs.');
        return next();
      }
      const song = U.song(ids[k]);
      const hasLH = !!(song.lh || song.parts || /@L/.test(song.rh || ''));
      const acc = hasLH ? 0 : gn <= 2 ? 1 : gn <= 4 ? 1 : gn <= 6 ? 3 : 4;
      const parsed = SH.song.parse(song, { acc, transpose: ((P.songs[song.id] || {}).prefs || {}).tr || 0 });
      const hands = hasLH || gn >= 3 ? ['R', 'L'].filter((h) => parsed.notes.some((n) => n.hand === h)) : [song.melodyHand === 'L' ? 'L' : 'R'];
      const tempo = Math.round((song.tempo || 80) * g.tempo);
      stage.innerHTML = `<p class="eyebrow">Piece ${k + 1} of 2</p><h2>${esc(song.title)}</h2>
        <p class="muted">${hands.length === 2 ? 'Both hands' : 'Right hand; the left hand is played for you'} · ${tempo} beats a minute · one bar counts you in.</p>
        <button class="btn primary big" data-a="go">${U.icon.play} Start</button><p class="exres" aria-live="polite"></p>`;
      const ms = parsed.notes.map((n) => n.midi); if (ms.length) kb.center(Math.min(...ms), Math.max(...ms));
      roll.setNotes(parsed.notes, parsed.bars); roll.follow(() => 0);
      stage.querySelector('[data-a="go"]').onclick = (e) => {
        e.target.disabled = true;
        current = steadyRun(parsed, hands, tempo, (r) => {
          if (!alive) return;
          current = null; res.push(r);
          const rec = P.songs[song.id] = P.songs[song.id] || {}; rec.best = Math.max(rec.best || 0, Math.round(r.acc * 100)); rec.plays = (rec.plays || 0) + 1; rec.last = U.today(); U.saveProgress();
          stage.querySelector('.exres').innerHTML = `<b>${Math.round(r.acc * 15)} / 15.</b> ${r.hit} of ${r.total} notes in time.`;
          setTimeout(() => playPiece(ids, k + 1, res), 1800);
        }, (t) => { stage.querySelector('.exres').textContent = t; });
      };
    }
    function steadyRun(parsed, hands, tempo, onEnd, onText) {
      const pl = new SH.song.Player(parsed, { tempo, metronome: true, countIn: 1, sound: { R: !hands.includes('R'), L: !hands.includes('L') } });
      roll.setNotes(parsed.notes, parsed.bars); roll.follow(() => (pl.playing ? pl.position() : 0));
      const expect = parsed.notes.filter((n) => hands.includes(n.hand)).map((n) => ({ n, hit: false }));
      let extra = 0, live = true;
      pl.on('note', (n, when, dur) => {
        const ms = Math.max(0, (when - A.now()) * 1000);
        if (!hands.includes(n.hand)) setTimeout(() => live && kb.demo(n.midi, dur * 0.95, n.hand), ms);
        else if (g.lights) setTimeout(() => { if (!live) return; kb.show([{ midi: n.midi, finger: n.finger, hand: n.hand, cls: 'next' }], { center: false }); setTimeout(() => { const el = kb.keys.get(n.midi); if (el) el.classList.remove('next'); }, dur * 900); }, ms);
      });
      const off = SH.input.on('on', (m) => {
        if (!live) return;
        const now = A.now(), spq = pl.spq();
        let best = null, bd = 1e9;
        expect.forEach((e) => { if (e.hit || e.n.midi !== m) return; const d = Math.abs(pl.timeAt(e.n.t) - now); if (d < bd) { bd = d; best = e; } });
        if (best && bd < Math.max(0.16, spq * 0.3)) { best.hit = true; kb.flash(m, 'good'); roll.hit.add(best.n); } else { extra++; kb.flash(m, 'bad'); }
        onText(`${expect.filter((e) => e.hit).length} / ${expect.length} in time`);
      });
      pl.on('end', () => {
        if (!live) return; live = false; off(); roll.follow(() => 0);
        const hit = expect.filter((e) => e.hit).length;
        onEnd({ hit, total: expect.length, extra, acc: Math.max(0, hit - extra * 0.5) / Math.max(1, expect.length) });
      });
      onText('One bar to count you in…');
      pl.play(0);
      return { stop() { live = false; off(); pl.stop(); roll.follow(() => 0); }, pl, expect };
    }

    // ---- 3. sight-reading
    function sight() {
      stage.innerHTML = `<h2>Sight-reading</h2><p>A piece you have never seen, at sight-reading grade ${g.sight}. Study it for half a minute: the key, the time, the first notes, the rhythms. ${g.sightMode === 'steady' ? 'Then play it with the metronome and keep going.' : 'Then play it: the music waits for each note, but the keys do not light up.'} You may not hear it first.</p><div class="exsight"></div>`;
      sightRun = SH.sight.mount(stage.querySelector('.exsight'), kb, { grade: g.sight, mode: g.sightMode, onDone: (r) => {
        if (!alive) return;
        const acc = r.score;
        const host = stage.querySelector('.exsight');
        host.querySelectorAll('[data-a]').forEach((b) => (b.hidden = true));
        setTimeout(() => { setMark('sight', acc * 20, acc >= 0.9 ? 'Fluent, accurate reading.' : acc >= 0.7 ? 'Good reading with some slips.' : 'Reading needs daily practice: a new short piece every day.'); next(); }, 2200);
      } });
      stage.querySelectorAll('.exsight [data-a="hear"], .exsight [data-a="new"]').forEach((b) => (b.hidden = true));
    }

    // ---- 4. aural tests
    let tune = '';
    function aural() {
      tune = echoTune(g.echo);
      stage.innerHTML = `<h2>Aural tests</h2><p><b>A.</b> Listen to a short tune of ${g.echo} notes, starting near middle C, and play it back (7 marks). <b>B.</b> Eight questions on what you hear (8 marks).</p>
        <button class="btn primary big" data-a="begin">${U.icon.play} Begin</button><div class="exarea"></div>`;
      stage.querySelector('[data-a="begin"]').onclick = (e) => {
        e.target.hidden = true; A.unlock();
        const host = stage.querySelector('.exarea');
        kb.center(55, 79);
        let slips = 0;
        run = SH.tasks.run({ type: 'echo', notes: tune }, { host, kb, say: () => {}, hint: () => {}, ready: Promise.resolve(), step: {}, uid: Date.now(),
          done: (r) => {
            if (!alive) return;
            slips = r.errors || 0;
            const echoMark = Math.max(0, 7 - slips * 1.5);
            run.destroy(); run = null;
            host.innerHTML = `<p><b>${Math.round(echoMark)} / 7</b> for playing back the tune${slips ? ` (${slips} slip${slips > 1 ? 's' : ''})` : ''}.</p><div class="exarea2"></div>`;
            setTimeout(() => {
              const h2 = host.querySelector('.exarea2');
              run = SH.tasks.run(Object.assign({ type: 'ear', count: 8 }, g.ear), { host: h2, kb, say: () => {}, hint: () => {}, ready: Promise.resolve(), step: {}, uid: Date.now(),
                done: (q) => {
                  if (!alive) return;
                  const m = echoMark + q.score * 8;
                  setMark('aural', m, m >= 13 ? 'Quick, accurate ears.' : m >= 10 ? 'Good listening; keep training intervals and chords.' : 'Ears need daily training: five minutes in the ear trainer.');
                  setTimeout(next, 1500);
                } });
            }, 1200);
          } });
      };
    }

    // ---- 5. theory
    function theory() {
      const qs = THEORY[g.theory]();
      let i = 0, right = 0;
      const one = () => {
        if (!alive) return;
        if (i >= qs.length) { setMark('theory', right * 3, right >= 5 ? 'Theory secure.' : right >= 4 ? 'Theory mostly secure.' : 'Review the theory chapters in the book.'); return next(); }
        const q = qs[i];
        stage.innerHTML = `<p class="eyebrow">Theory · question ${i + 1} of ${qs.length}</p><h2 class="q">${esc(q.q)}</h2><div class="opts">${q.o.map((o) => `<button class="opt" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div><p class="exres"></p>`;
        stage.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
          stage.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (x.dataset.v === q.a) x.classList.add('ok'); });
          const ok = b.dataset.v === q.a; if (!ok) b.classList.add('no'); else right++;
          i++; setTimeout(one, ok ? 700 : 1600);
        });
      };
      stage.innerHTML = `<h2>Theory questions</h2><p>Five questions, three marks each. One answer only for each question.</p><button class="btn primary big" data-a="begin">Begin</button>`;
      stage.querySelector('[data-a="begin"]').onclick = one;
    }

    // ---- the result
    function results() {
      stopAll();
      root.querySelectorAll('.examsteps li').forEach((li) => li.classList.remove('cur'));
      const total = SECTIONS.reduce((a, s) => a + marks[s.id], 0);
      const res = band(total);
      const prev = EX[gn] || {};
      EX[gn] = { best: Math.max(prev.best || 0, total), last: total, date: U.today(), marks: { ...marks }, tries: (prev.tries || 0) + 1, bestDate: total >= (prev.best || 0) ? U.today() : prev.bestDate };
      if (total >= 66) U.addTalents(total >= 90 ? 30 : total >= 80 ? 20 : 12, `Grade ${gn}: ${res}`);
      U.saveProgress();
      const advice = [];
      if (marks.tech < 15) advice.push('<a href="#technique">Technique</a>: slow, even scales in the keys of this grade, five minutes a day.');
      if (marks.pieces < 24) advice.push('<a href="#studio">Your pieces</a>: go back to “step by step” for the phrases that slipped, then the tempo ladder.');
      if (marks.sight < 15) advice.push('<a href="#sight">Sight-reading</a>: one new piece every day at this grade.');
      if (marks.aural < 11) advice.push('<a href="#ear">Ear trainer</a>: intervals and chords, and sing back short tunes.');
      if (marks.theory < 12) advice.push('<a href="#book">The book</a>: the theory pages of your level.');
      stage.innerHTML = `<div class="exresult ${total >= 66 ? 'pass' : ''}">
          <p class="eyebrow">Grade ${gn} result</p>
          <h2>${total} marks · ${esc(res)}</h2>
          <table class="marks">${SECTIONS.map((s) => `<tr><th>${esc(s.t)}</th><td>${marks[s.id]} / ${s.max}</td><td class="muted">${esc(notes[s.id] || '')}</td></tr>`).join('')}<tr class="tot"><th>Total</th><td>${total} / 100</td><td>${esc(res)}${prev.best && prev.best > total ? ` (your best is still ${prev.best})` : ''}</td></tr></table>
          ${advice.length ? `<h3>What to practise next</h3><ul>${advice.map((a) => `<li>${a}</li>`).join('')}</ul>` : '<p>Every part was strong. Well done, good and faithful servant: on to the next grade when you are ready.</p>'}
          <div class="row">${total >= 66 ? `<button class="btn primary" data-a="cert">${U.icon.star} Your certificate</button>` : ''}<a class="btn" href="#exam">All grades</a><button class="btn ghost" data-a="again">${U.icon.again} Take it again</button></div>
        </div>`;
      say(total >= 66 ? `${total} marks. ${res}. Congratulations!` : `${total} marks. Not yet a pass, but you know now exactly what to practise. Try again soon.`);
      stage.querySelector('[data-a="again"]').onclick = () => SH.app.reload();
      const c = stage.querySelector('[data-a="cert"]'); if (c) c.onclick = () => certificate(gn, total, res);
    }

    stage.innerHTML = `<h2>Before you begin</h2>
      <p>This exam has five parts and takes about twenty minutes. Make sure your keyboard is connected (or use the on-screen keys), sit tall with relaxed shoulders, and play the first part when you are ready.</p>
      <p>Your pieces: choose two from level ${g.lv[0]} to ${g.lv[1]} that you have learned well. Sight-reading grade ${g.sight}. Aural: play back a ${g.echo}-note tune, and eight listening questions.</p>
      <blockquote class="verse">“Commit thy works unto the LORD, and thy thoughts shall be established.”<cite>Proverbs 16:3</cite></blockquote>
      <button class="btn primary big" data-a="start">${U.icon.play} Start the exam</button>`;
    stage.querySelector('[data-a="start"]').onclick = () => { A.unlock(); say(`Grade ${gn}. Let us begin with scales.`); section('tech'); };
    SH.exam.current = { get marks() { return marks; }, get tune() { return tune; }, get run() { return run; }, get sight() { return sightRun; }, get steady() { return current; }, section, setMark };
    return () => { alive = false; stopAll(); roll.destroy(); kb.destroy(); SH.exam.current = null; };
  }

  // ------------------------------------------------------------------ certificate
  function certificateSVG(gn, name, date, total, res) {
    const e = esc;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 780" width="1100" height="780" font-family="Georgia, 'Times New Roman', serif">
  <rect width="1100" height="780" fill="#fbf7ef"/>
  <rect x="26" y="26" width="1048" height="728" fill="none" stroke="#7d1d2f" stroke-width="6"/>
  <rect x="42" y="42" width="1016" height="696" fill="none" stroke="#b8860b" stroke-width="2"/>
  <g transform="translate(550 128)"><circle r="46" fill="#7d1d2f"/><text y="16" text-anchor="middle" font-size="46" fill="#d9a93a">${gn}</text></g>
  <text x="550" y="228" text-anchor="middle" font-size="22" letter-spacing="6" fill="#7d1d2f">SKILLFUL HANDS</text>
  <text x="550" y="290" text-anchor="middle" font-size="48" fill="#2a1a20">Grade ${gn} Examination</text>
  <text x="550" y="342" text-anchor="middle" font-size="22" fill="#5a4a50" font-style="italic">This is to certify that</text>
  <text x="550" y="406" text-anchor="middle" font-size="46" fill="#7d1d2f">${e(name || 'A faithful musician')}</text>
  <line x1="300" y1="424" x2="800" y2="424" stroke="#b8860b" stroke-width="1.5"/>
  <text x="550" y="470" text-anchor="middle" font-size="24" fill="#2a1a20">passed Grade ${gn}: ${e(G[gn].title)}, with ${e(res)}</text>
  <text x="550" y="504" text-anchor="middle" font-size="18" fill="#5a4a50">${total} marks of 100 · scales, pieces, sight-reading, aural and theory</text>
  <text x="550" y="566" text-anchor="middle" font-size="18" font-style="italic" fill="#5a4a50">“Whatsoever ye do, do it heartily, as to the Lord, and not unto men.”</text>
  <text x="550" y="594" text-anchor="middle" font-size="15" fill="#7d1d2f">Colossians 3:23 (KJV)</text>
  <text x="160" y="700" font-size="16" fill="#5a4a50">${e(date)}</text>
  <text x="940" y="700" text-anchor="end" font-size="16" fill="#5a4a50">Teacher Asaph, examiner</text>
  <text x="550" y="700" text-anchor="middle" font-size="14" fill="#b8860b">Soli Deo gloria</text>
</svg>`;
  }
  async function certificate(gn, total, res) {
    const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    let nm = P.name || '';
    const pr = U.dialog(`Grade ${gn} certificate`, `<div class="certwrap"><label>Name on the certificate <input id="certname" value="${esc(nm)}" maxlength="40" placeholder="Your name"></label><div class="certprev">${certificateSVG(gn, nm, date, total, res)}</div></div>`,
      [{ label: 'Close', value: null }, { label: 'Download (SVG)', value: 'dl', primary: true }]);
    const inp = document.getElementById('certname'), prev = document.querySelector('.certprev');
    if (inp) inp.addEventListener('input', () => { nm = inp.value.trim(); prev.innerHTML = certificateSVG(gn, nm, date, total, res); });
    const r = await pr;
    if (nm) { P.name = nm; U.saveProgress(); }
    if (r === 'dl') U.download(`skillful-hands-grade-${gn}.svg`, certificateSVG(gn, nm, date, total, res), 'image/svg+xml');
  }

  SH.exam = { GRADES: G, SECTIONS, list, exam, suggested, certificateSVG, band, theoryFor: (n) => THEORY[n]() };
})();
