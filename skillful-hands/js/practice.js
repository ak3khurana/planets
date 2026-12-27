/* Skillful Hands — practice room: ear trainer, note reading, rhythm, taal & grooves, scales,
   chord & raga dictionary, transposer, free play with recorder, and the practice journal. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const U = SH.ui, T = SH.T, P = SH.progress, A = SH.audio;
  const esc = U.esc;

  const TRAINERS = [
    { id: 'coach', t: 'Daily coach', d: 'Today’s personal practice plan: technique, reading, ear and a hymn to review.', ic: 'star' },
    { id: 'sight', t: 'Sight-reading', d: 'A brand-new piece every time, in ten grades from five notes to four-part hymns.', ic: 'book' },
    { id: 'technique', t: 'Technique in all keys', d: 'Scales, arpeggios, inversions and cadences in 24 keys, with an evenness meter.', ic: 'hand' },
    { id: 'exam', t: 'Graded exams', d: 'Grades 1 to 8: scales, pieces, sight-reading, aural and theory, marked out of 100, with a certificate.', ic: 'star' },
    { id: 'byear', t: 'Hymns by ear', d: 'Hear a phrase of a hymn and find it on the keys with your ear alone, the way church musicians have always learned.', ic: 'ear' },
    { id: 'chorales', t: 'The Chorale Book', d: 'Bach’s four-part hymns through the Christian year, learned voice by voice.', ic: 'note' },
    { id: 'leader', t: 'Worship leader’s toolkit', d: 'Change key, introduce a hymn, end well, link two hymns, play under prayer.', ic: 'heart' },
    { id: 'play', t: 'Free play', d: 'All 61 keys, any sound, sustain pedal, metronome and a recorder.', ic: 'note' },
    { id: 'ear', t: 'Ear trainer', d: 'High or low, steps and skips, intervals, chords, scale degrees.', ic: 'ear' },
    { id: 'reading', t: 'Note reading', d: 'Treble, bass and grand staff: landmarks to ledger lines, against the clock.', ic: 'book' },
    { id: 'rhythm', t: 'Rhythm', d: 'Tap written rhythms in 4/4, 3/4 and 6/8 with the metronome.', ic: 'metro' },
    { id: 'scales', t: 'Scales & arpeggios', d: 'Every major and minor scale and Indian raga, with correct fingering.', ic: 'hand' },
    { id: 'chords', t: 'Chords & ragas', d: 'Build any chord, see the diatonic chords and numbers of any key, explore ragas.', ic: 'tools' },
    { id: 'taal', t: 'Taal & grooves', d: 'Keherwa, Dadra, Rupak, Teentaal, Bhajani, Chaal and church grooves.', ic: 'metro' },
    { id: 'transpose', t: 'Transposer', d: 'Move chords to any key; see safed and kali numbers for harmonium players.', ic: 'loop' },
    { id: 'report', t: 'Progress report', d: 'Everything so far on one page for parents and teachers: practice days, lessons, skills, hymns, exams. Print or download it.', ic: 'book' },
    { id: 'journal', t: 'Practice journal', d: 'Timer, streak, minutes per day, notes to yourself, backup.', ic: 'heart' }
  ];

  function hub(root) {
    root.innerHTML = `<section class="band"><div class="wrap"><h1>Practice room</h1><p class="sub">Short daily drills build skilful hands. Ten focused minutes beat an hour of wandering.</p></div></section>
      <section class="wrap"><div class="tgrid">${TRAINERS.map((x) => `<a class="tcard" href="#${x.id}">${U.icon[x.ic]}<b>${esc(x.t)}</b><span>${esc(x.d)}</span></a>`).join('')}</div>
      <div class="plan"><h2>A balanced 20-minute practice</h2><div class="planbars">
        ${[['Prayer & warm-up', 2], ['Scales or five-finger patterns', 4], ['Note reading or ear', 3], ['New piece (Learn mode, hands separately)', 6], ['Old piece (Play along)', 3], ['Play for joy', 2]].map(([n, m]) => `<div class="pb"><span>${n}</span><i style="width:${m * 5}%"></i><b>${m} min</b></div>`).join('')}
      </div></div></section>`;
    return () => {};
  }

  // shared shell: settings form + exercise area + keyboard
  function shell(root, title, sub, form) {
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p></div></section>
      <section class="wrap trainer"><div class="tform">${form}</div><div class="task tarea"></div></section>
      <section class="wrap-wide"><div class="kbh trainkb"></div></section>`;
    const kb = new SH.Keyboard(root.querySelector('.trainkb'), { roll: true, labels: SH.prefs.labels });
    return kb;
  }
  function runIn(root, kb, task, onDone) {
    const area = root.querySelector('.tarea');
    area.innerHTML = '';
    const host = document.createElement('div'); host.className = 'taskin'; area.appendChild(host);
    let ready; const pr = new Promise((r) => (ready = r));
    const ctx = { host, kb, say: (t) => SH.voice.say(t), hint: (t) => { U.toast(t); }, done: (r) => { if (ctx.fin) return; ctx.fin = true; if (SH.coach) SH.coach.fromTask(task, r); const s = r.say || SH.voice.praise(); SH.voice.say(s); U.addTalents(r.ok ? 3 : 1); host.insertAdjacentHTML('beforeend', `<div class="result"><b>${esc(s)}</b><button class="btn primary" data-a="again">${U.icon.again} Again</button></div>`); if (onDone) onDone(r); }, ready: pr, uid: Date.now(), step: {} };
    const run = SH.tasks.run(task, ctx);
    ready();
    return run;
  }

  function ear(root) {
    const kb = shell(root, 'Ear trainer', 'Musicians hear before they play. Listen, then answer; press “Hear again” as often as you like.',
      `<label>Exercise <select id="em"><option value="highlow">Higher or lower</option><option value="stepskip">Step or skip</option><option value="interval">Intervals</option><option value="chord">Chord quality</option><option value="degree">Scale degree (after a C chord)</option></select></label>
       <label>Intervals <select id="ep"><option value="M2,M3,P5,P8">Beginner: 2nd, 3rd, 5th, octave</option><option value="m3,M3,P4,P5,M6,P8">Intermediate</option><option value="m2,M2,m3,M3,P4,TT,P5,m6,M6,m7,M7,P8">All intervals</option></select></label>
       <label>Chords <select id="ec"><option value="major,minor">Major or minor</option><option value="major,minor,diminished,augmented">With diminished and augmented</option><option value="major,minor,dominant7,major7,minor7">Seventh chords</option></select></label>
       <button class="btn primary" data-a="go">${U.icon.play} Start 10 questions</button>
       <p class="muted small">Tip: sing the interval to yourself. Many people remember intervals by songs: a perfect 4th opens “Here Comes the Bride”, a major 6th opens “My Bonnie”, and an octave opens “Somewhere over the Rainbow”.</p>`);
    let run = null;
    const go = () => { if (run) run.destroy(); const mode = root.querySelector('#em').value; run = runIn(root, kb, { type: 'ear', mode, count: 10, pool: mode === 'interval' ? root.querySelector('#ep').value.split(',') : mode === 'chord' ? root.querySelector('#ec').value.split(',') : undefined }); };
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (a && (a.dataset.a === 'go' || a.dataset.a === 'again')) { SH.audio.unlock(); go(); } });
    return () => { if (run) run.destroy(); kb.destroy(); };
  }

  const READ_SETS = {
    'treble-landmarks': { clef: 'treble', pool: ['C4', 'G4', 'C5', 'F5'] },
    'treble-cpos': { clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4'] },
    'treble-all': { clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'] },
    'treble-ledger': { clef: 'treble', pool: ['G5', 'A5', 'B5', 'C6', 'D6', 'A3', 'B3', 'C4'] },
    'bass-landmarks': { clef: 'bass', pool: ['G2', 'C3', 'F3', 'C4'] },
    'bass-cpos': { clef: 'bass', pool: ['C3', 'D3', 'E3', 'F3', 'G3'] },
    'bass-all': { clef: 'bass', pool: ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'] },
    'bass-ledger': { clef: 'bass', pool: ['C2', 'D2', 'E2', 'F2', 'C4', 'D4', 'E4'] },
    'grand-all': { clef: 'grand', pool: ['C2', 'E2', 'G2', 'B2', 'D3', 'F3', 'A3', 'C4', 'E4', 'G4', 'B4', 'D5', 'F5', 'A5', 'C6'] },
    'key-g': { clef: 'treble', pool: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5'], key: 'G' },
    'key-f': { clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5'], key: 'F' },
    'sharps-flats': { clef: 'grand', pool: ['C#4', 'Eb4', 'F#4', 'Ab4', 'Bb4', 'F#3', 'Bb2', 'C#3', 'Eb3'] }
  };
  function reading(root) {
    const kb = shell(root, 'Note reading', 'Read by landmarks first, then by step and skip. Press the key — or tap the letter — as fast as you can read it.',
      `<label>Set <select id="rs"><option value="treble-landmarks">Treble landmarks</option><option value="treble-cpos">Treble C position</option><option value="treble-all">Treble, middle C to G5</option><option value="treble-ledger">Treble ledger lines</option><option value="bass-landmarks">Bass landmarks</option><option value="bass-cpos">Bass C position</option><option value="bass-all">Bass, G2 to middle C</option><option value="bass-ledger">Bass ledger lines</option><option value="grand-all">Grand staff, every line</option><option value="key-g">Key of G (F sharp)</option><option value="key-f">Key of F (B flat)</option><option value="sharps-flats">Sharps and flats</option></select></label>
       <label>Notes <select id="rc"><option>10</option><option selected>20</option><option>40</option></select></label>
       <button class="btn primary" data-a="go">${U.icon.play} Start</button>`);
    let run = null;
    const go = () => { if (run) run.destroy(); const set = READ_SETS[root.querySelector('#rs').value]; kb.setLabels('none'); run = runIn(root, kb, Object.assign({ type: 'read', count: +root.querySelector('#rc').value }, set)); };
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (a && (a.dataset.a === 'go' || a.dataset.a === 'again')) { SH.audio.unlock(); go(); } });
    return () => { if (run) run.destroy(); kb.destroy(); };
  }

  const RHYTHMS = [
    ['Quarters and halves', 'q q h | q q h | q q q q | w', '4/4'],
    ['Walking quarters', 'q q q q | q q q q | h h | w', '4/4'],
    ['Quarter rests', 'q rq q rq | q q h | rq q q q | w', '4/4'],
    ['Pairs of eighths', 'q e e q q | e e e e h | q e e q e e | w', '4/4'],
    ['Dotted half', 'h. | q q q | h q | h.', '3/4'],
    ['Waltz of Amazing Grace', 'q | h q | h q | h q | h. ', '3/4'],
    ['Dotted quarter', 'q. e q q | q. e h | q. e q. e | w', '4/4'],
    ['Six-eight lilt', 'q e q e | q. q. | q e q e | q. q.', '6/8'],
    ['Syncopation', 'e q e q q | e q e h | q e e e q e | w', '4/4'],
    ['Sixteenths', 's s s s q q q | s s s s s s s s h | q q s s e q | w', '4/4']
  ];
  function rhythm(root) {
    const kb = shell(root, 'Rhythm', 'Rhythm is the heartbeat of music and of a congregation singing together. Count out loud, tap on each note.',
      `<label>Rhythm <select id="rp">${RHYTHMS.map((r, i) => `<option value="${i}">${esc(r[0])} (${r[2]})</option>`).join('')}</select></label>
       <label>Tempo <input type="number" id="rb" value="72" min="40" max="160"></label>
       <button class="btn primary" data-a="go">Load</button>`);
    let run = null;
    const go = () => { if (run) run.destroy(); const r = RHYTHMS[+root.querySelector('#rp').value]; run = runIn(root, kb, { type: 'rhythm', pattern: r[1], time: r[2], bpm: +root.querySelector('#rb').value || 72 }); };
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (a && (a.dataset.a === 'go' || a.dataset.a === 'again')) go(); });
    go();
    return () => { if (run) run.destroy(); kb.destroy(); };
  }

  function scales(root) {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
    const kb = shell(root, 'Scales & arpeggios', 'Scales teach the hand its map. Follow the finger numbers exactly: the thumb tucks under, the hand glides over.',
      `<label>Key <select id="sk">${keys.map((k) => `<option value="${k}">${T.pretty(k)}</option>`).join('')}</select></label>
       <label>Scale <select id="st"><option value="major">Major</option><option value="natural minor">Natural minor</option><option value="harmonic minor">Harmonic minor</option><option value="melodic minor">Melodic minor</option><option value="major pentatonic">Major pentatonic</option>${T.RAGAS.map((r) => `<option value="${r.id}">Raag ${esc(r.name.split(' ·')[0])}</option>`).join('')}</select></label>
       <label>Hand <select id="sh"><option value="R">Right</option><option value="L">Left</option></select></label>
       <label>Octaves <select id="so"><option>1</option><option>2</option></select></label>
       <button class="btn primary" data-a="go">${U.icon.play} Start</button><button class="btn" data-a="hear">Hear it</button><button class="btn" data-a="arp">Arpeggio</button>`);
    let run = null;
    const cfg = () => ({ key: root.querySelector('#sk').value, scale: root.querySelector('#st').value, hand: root.querySelector('#sh').value, octaves: +root.querySelector('#so').value });
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      SH.audio.unlock(); const c = cfg();
      if (run) run.destroy();
      if (a.dataset.a === 'go' || a.dataset.a === 'again') run = runIn(root, kb, Object.assign({ type: 'scale' }, c));
      if (a.dataset.a === 'hear') { const start = T.parsePc(c.key) + (c.hand === 'L' ? 48 : 60); const ns = T.scaleNotes(start, c.scale, c.octaves, true); ns.forEach((m, i) => { A.play(m, 0.32, 78, A.now() + 0.1 + i * 0.3); setTimeout(() => kb.demo(m, 0.3, c.hand), 100 + i * 300); }); }
      if (a.dataset.a === 'arp') {
        const r = T.parsePc(c.key) + (c.hand === 'L' ? 48 : 60), minor = /minor/.test(c.scale);
        const one = [0, minor ? 3 : 4, 7];
        const notes = []; for (let o = 0; o < c.octaves; o++) one.forEach((x) => notes.push(r + 12 * o + x)); notes.push(r + 12 * c.octaves);
        const seq = notes.concat(notes.slice(0, -1).reverse());
        const evs = seq.map((m, i) => ({ t: i, d: 1, midis: [m] })); SH.fingering.assign(evs, c.hand);
        run = runIn(root, kb, { type: 'sequence', notes: seq.map((m) => T.nameOf(m)).join(' '), fingers: evs.map((e) => e.fingers[0]).join(' '), hand: c.hand });
      }
    });
    return () => { if (run) run.destroy(); kb.destroy(); };
  }

  // ---------- chords & ragas ----------
  function chords(root) {
    const roots = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    const quals = [['', 'major'], ['m', 'minor'], ['7', 'dominant 7th'], ['maj7', 'major 7th'], ['m7', 'minor 7th'], ['dim', 'diminished'], ['dim7', 'diminished 7th'], ['m7b5', 'half-diminished'], ['aug', 'augmented'], ['sus4', 'suspended 4th'], ['sus2', 'suspended 2nd'], ['6', 'major 6th'], ['m6', 'minor 6th'], ['9', 'dominant 9th'], ['add9', 'add 9']];
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Chords &amp; ragas</h1><p class="sub">Every chord in every key, with fingering and inversions; the chords of each key with their numbers; and the ragas of Indian worship music.</p></div></section>
      <section class="wrap tools2">
        <div class="tcol">
          <h2>Chord finder</h2>
          <div class="row wrapr"><label>Root <select id="cr">${roots.map((r) => `<option value="${r}">${T.pretty(r)}</option>`).join('')}</select></label>
          <label>Type <select id="cq">${quals.map(([q, n]) => `<option value="${q}">${n}</option>`).join('')}</select></label>
          <label>Hand <select id="ch"><option value="R">Right</option><option value="L">Left</option></select></label></div>
          <div class="row"><button class="btn" data-inv="0">Root position</button><button class="btn" data-inv="1">1st inversion</button><button class="btn" data-inv="2">2nd inversion</button><button class="btn" data-inv="3">3rd</button></div>
          <p class="chordinfo"></p>
          <p class="muted small">Or play any chord on the keyboard: its name appears here → <b class="heard">—</b></p>
        </div>
        <div class="tcol">
          <h2>Chords of a key</h2>
          <label>Key <select id="dk">${['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb', 'Ab'].map((k) => `<option value="${k}">${T.pretty(k)} major</option>`).join('')}</select></label>
          <label class="tog"><input type="checkbox" id="d7"> Seventh chords</label>
          <div class="diat"></div>
          <p class="muted small">The numbers (I IV V…) are how church musicians talk: “one–four–five” works in every key. Most hymns use mainly I, IV and V, with ii and vi for colour.</p>
        </div>
      </section>
      <section class="wrap-wide"><div class="kbh chordkb"></div></section>
      <section class="wrap"><h2>Circle of fifths</h2><div class="cof"></div><p class="muted small">Each step clockwise adds one sharp; anticlockwise adds one flat. Neighbours on the circle share the most notes, so hymns often move to a neighbour key and back.</p>
      <h2>Ragas for worship</h2><div class="ragas">${T.RAGAS.map((r) => `<div class="raga"><b>${esc(r.name)}</b><p>${esc(r.mood)}</p><p class="sargam">${r.notes.map((iv) => T.SARGAM_LABEL[iv]).join(' · ')} · Sa′</p><button class="btn mini" data-raga="${r.id}">${U.icon.play} Hear it</button></div>`).join('')}</div></section>`;
    const $ = (s) => root.querySelector(s);
    const kb = new SH.Keyboard($('.chordkb'), { labels: 'letter' });
    let inv = 0;
    const show = (play = true) => {
      const sym = $('#cr').value + $('#cq').value, hand = $('#ch').value;
      const ch = T.parseChord(sym); if (!ch) return;
      let ms = ch.tones.map((t) => (hand === 'L' ? 48 : 60) + T.pcOf(t.pc - T.parsePc($('#cr').value)) + T.parsePc($('#cr').value));
      ms = ms.map((m, i) => m); for (let i = 1; i < ms.length; i++) while (ms[i] <= ms[i - 1]) ms[i] += 12;
      for (let k = 0; k < Math.min(inv, ms.length - 1); k++) ms.push(ms.shift() + 12);
      const f = SH.fingering.chord(ms, hand);
      kb.show(ms.map((m, i) => ({ midi: m, finger: f[i], hand, cls: 'target' })));
      $('.chordinfo').innerHTML = `<b class="big">${esc(T.pretty(sym))}</b> ${esc(ch.qualityName || '')}: ${ch.tones.map((t) => `<span class="tone">${esc(T.pretty(t.name))}<small>${esc(t.iv)}</small></span>`).join(' ')}`;
      if (play) { SH.audio.unlock(); A.chord(ms, 1.4, 78); }
    };
    const diat = () => {
      const k = $('#dk').value, s7 = $('#d7').checked;
      const list = T.diatonicChords(k, s7);
      $('.diat').innerHTML = list.map((c) => `<button class="dchord" data-sym="${esc(c.symbol || c.sym || c.name)}"><b>${esc(c.roman)}</b><span>${esc(T.pretty(c.symbol || c.sym || c.name))}</span></button>`).join('');
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-inv]'); if (b) { inv = +b.dataset.inv; show(); return; }
      const d = e.target.closest('.dchord'); if (d) { SH.audio.unlock(); const ch = T.parseChord(d.dataset.sym); const ms = T.voiceLead(ch, null, [55, 74]); kb.show(ms.map((m) => ({ midi: m, hand: 'R', cls: 'target' }))); A.chord(ms, 1.4, 78); return; }
      const r = e.target.closest('[data-raga]'); if (r) { SH.audio.unlock(); const ns = T.scaleNotes(60, r.dataset.raga, 1, true); A.play(48, ns.length * 0.38 + 0.6, 50, A.now() + 0.05, 'harmonium'); A.play(55, ns.length * 0.38 + 0.6, 40, A.now() + 0.05, 'harmonium'); ns.forEach((m, i) => { A.play(m, 0.36, 78, A.now() + 0.1 + i * 0.38, 'harmonium'); setTimeout(() => kb.demo(m, 0.35), 100 + i * 380); }); }
      const c = e.target.closest('.cof [data-k]'); if (c) { $('#dk').value = c.dataset.k; if (![...$('#dk').options].some((o) => o.value === c.dataset.k)) $('#dk').insertAdjacentHTML('beforeend', `<option value="${c.dataset.k}">${T.pretty(c.dataset.k)} major</option>`); $('#dk').value = c.dataset.k; diat(); SH.audio.unlock(); A.chord(T.voiceLead(T.parseChord(c.dataset.k), null, [55, 74]), 1.2, 75); }
    });
    root.addEventListener('change', (e) => { if (['cr', 'cq', 'ch'].includes(e.target.id)) show(); if (['dk', 'd7'].includes(e.target.id)) diat(); });
    const offOn = SH.input.on('on', () => setTimeout(() => { const id = T.identifyChord([...SH.input.held]); $('.heard').textContent = id ? T.pretty(id.symbol || id.name || String(id)) : '—'; }, 30));
    // circle of fifths
    const ring = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'], minors = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
    $('.cof').innerHTML = `<svg viewBox="0 0 300 300" class="cofsvg" role="img" aria-label="Circle of fifths">${ring.map((k, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; const x = 150 + Math.cos(a) * 118, y = 150 + Math.sin(a) * 118, x2 = 150 + Math.cos(a) * 76, y2 = 150 + Math.sin(a) * 76; const n = T.keyAcc(k); return `<g data-k="${k}" class="cofk"><circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y + 6}" text-anchor="middle">${T.pretty(k)}</text><text x="${x2}" y="${y2 + 4}" text-anchor="middle" class="min">${T.pretty(minors[i])}</text><text x="${150 + Math.cos(a) * 146}" y="${150 + Math.sin(a) * 146 + 4}" text-anchor="middle" class="acc">${n > 0 ? n + '♯' : n < 0 ? -n + '♭' : ''}</text></g>`; }).join('')}</svg>`;
    show(false); diat();
    return () => { offOn(); kb.destroy(); };
  }

  function taal(root) {
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Taal &amp; grooves</h1><p class="sub">A taal is a rhythm cycle. <b>×</b> marks sam, the strong first beat where the cycle lands; <b>0</b> marks khali, the “empty” wave-of-the-hand beat. Clap on tali beats, wave on khali.</p></div></section>
      <section class="wrap"><div class="row wrapr"><label>Rhythm <select id="ts">${Object.entries(A.STYLES).map(([k, s]) => `<option value="${k}">${esc(s.name)}</option>`).join('')}</select></label></div><div class="taalhost"></div>
      <div class="prose"><h2>Using taals in worship</h2><p><b>Keherwa</b> (8 beats) fits any song in 4/4: two bars make one cycle. <b>Dadra</b> (6 beats) fits songs in 3/4 or 6/8. <b>Bhajani</b> gives the swinging feel of kirtan and congregational bhajans. <b>Chaal</b> is the bouncing Punjabi dhol groove, in four with each beat split in three.</p><p>On a keyboard, the left hand can play a drone — Sa and Pa (C and G in the key of C) — while the right hand sings the melody, exactly as a harmonium player does. Turn on “Rhythm” and “Drone” in any song in the Studio to practise with them.</p></div></section>`;
    const w = SH.taalWidget(root.querySelector('.taalhost'), { style: 'keherwa', bpm: 80 });
    root.querySelector('#ts').addEventListener('change', (e) => w.set(e.target.value));
    return () => w.stop();
  }

  function transpose(root) {
    const keys = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Transposer</h1><p class="sub">Move a song to a key that suits your congregation’s voices. Write chords, or a melody in letters, and choose the new key.</p></div></section>
      <section class="wrap prose"><label class="full">Chords or notes <textarea id="tin" rows="3">G | C G | D7 G | Em C D G</textarea></label>
      <div class="row wrapr"><label>From key <select id="tf">${keys.map((k) => `<option ${k === 'G' ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>To key <select id="tt">${keys.map((k) => `<option ${k === 'A' ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
      <div class="tout"></div>
      <h2>Safed and kali (harmonium numbers)</h2><p>Many Indian church musicians name the “Sa” by its key: <b>Safed</b> means white and <b>Kali</b> means black. Counting from C: Safed 1 = C, Kali 1 = C♯, Safed 2 = D, Kali 2 = D♯, Safed 3 = E, Safed 4 = F, Kali 3 = F♯, Safed 5 = G, Kali 4 = G♯, Safed 6 = A, Kali 5 = A♯, Safed 7 = B. “Sing in Kali 2” means Sa is E♭.</p>
      <div class="sk">${T.SAFED_KALI.map((s, i) => `<div class="${s.startsWith('K') ? 'kali' : 'safed'}"><b>${esc(s)}</b><span>${esc(T.SAFED_KALI_HI[i])}</span><small>${T.pretty(T.SHARP_NAMES[i])}</small></div>`).join('')}</div></section>`;
    const $ = (s) => root.querySelector(s);
    const upd = () => {
      const from = $('#tf').value, to = $('#tt').value;
      const n = (T.parsePc(to) - T.parsePc(from) + 12) % 12, semis = n > 6 ? n - 12 : n;
      const out = $('#tin').value.split('\n').map((line) => line.split(/(\s+|\|)/).map((tok) => {
        if (!tok.trim() || tok === '|') return tok;
        if (/^[A-G][#b]?\d[whqes]?\.?$/.test(tok)) { const m = /^([A-G][#b]?\d)(.*)$/.exec(tok); return T.nameOf(T.parseNote(m[1]) + semis, T.keyUsesFlats(to)) + m[2]; }
        return T.parseChord(tok) ? T.transposeChord(tok, semis, to) : tok;
      }).join('')).join('\n');
      const skFrom = T.SAFED_KALI[T.parsePc(from)], skTo = T.SAFED_KALI[T.parsePc(to)];
      $('.tout').innerHTML = `<pre class="transposed">${esc(out)}</pre><p>${semis === 0 ? 'Same key.' : `Moved ${semis > 0 ? 'up' : 'down'} ${Math.abs(semis)} semitone${Math.abs(semis) > 1 ? 's' : ''}.`} On harmonium: from <b>${esc(skFrom)}</b> to <b>${esc(skTo)}</b>.</p><button class="btn" data-copy>Copy</button>`;
    };
    root.addEventListener('input', upd); root.addEventListener('change', upd);
    root.addEventListener('click', (e) => { if (e.target.closest('[data-copy]')) { try { navigator.clipboard.writeText(root.querySelector('.transposed').textContent); U.toast('Copied'); } catch (_) { U.toast('Copy is not available here'); } } });
    upd();
    return () => {};
  }

  // ---------- free play with recorder ----------
  function play(root) {
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Free play</h1><p class="sub">Play, explore, improvise a prayer. Record yourself and listen back.</p></div></section>
      <section class="wrap"><div class="toolbar">
        <label>Sound <select id="fv"><option value="piano">Grand piano</option><option value="organ">Church organ</option><option value="harmonium">Harmonium</option><option value="strings">Strings</option><option value="epiano">Electric piano</option></select></label>
        <label>Labels <select id="fl"><option value="none">None</option><option value="letter">Letters</option><option value="octave">Letters + octave</option><option value="solfege">Do Re Mi</option><option value="sargam">Sa Re Ga</option><option value="number">Numbers</option><option value="safed">Safed / Kali</option></select></label>
        <label>Metronome <input type="number" id="fb" value="72" min="30" max="200"></label><button class="btn" data-a="metro">${U.icon.metro} On/off</button>
        <button class="btn" data-a="rec"><span class="recdot"></span> Record</button><button class="btn" data-a="playback">${U.icon.play} Play back</button>
        <button class="btn" data-a="pedal">Sustain pedal</button>
        <span class="chordname muted"></span>
      </div></section>
      <section class="wrap-wide"><div class="kbh freekb"></div></section>`;
    const $ = (s) => root.querySelector(s);
    const kb = new SH.Keyboard($('.freekb'), { labels: SH.prefs.labels, minWhite: 30 });
    $('#fl').value = SH.prefs.labels;
    let rec = null, take = [], metro = null, beat = 0, next = 0;
    const offs = [SH.input.on('on', (m, v) => { if (rec) take.push({ t: performance.now() - rec, m, v, on: true }); setTimeout(() => { const id = T.identifyChord([...SH.input.held]); $('.chordname').textContent = id ? T.pretty(id.symbol || id.name || '') : ''; }, 30); }),
      SH.input.on('off', (m) => { if (rec) take.push({ t: performance.now() - rec, m, on: false }); })];
    root.addEventListener('change', (e) => { if (e.target.id === 'fv') A.voice = e.target.value; if (e.target.id === 'fl') { kb.setLabels(e.target.value); SH.prefs.labels = e.target.value; SH.app.savePrefs(); } });
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return; SH.audio.unlock();
      if (a.dataset.a === 'rec') { if (rec) { rec = null; a.classList.remove('on'); U.toast(`Recorded ${take.filter((x) => x.on).length} notes`); } else { take = []; rec = performance.now(); a.classList.add('on'); } }
      if (a.dataset.a === 'playback') { const t0 = A.now() + 0.1; const ons = {}; take.forEach((x) => { if (x.on) ons[x.m] = x; else if (ons[x.m]) { const s = ons[x.m]; A.play(x.m, (x.t - s.t) / 1000, s.v, t0 + s.t / 1000); setTimeout(() => kb.demo(x.m, (x.t - s.t) / 1000), s.t); delete ons[x.m]; } }); }
      if (a.dataset.a === 'metro') { if (metro) { A.removeTicker(metro); metro = null; a.classList.remove('on'); } else { beat = 0; next = A.now() + 0.1; metro = (h) => { const spb = 60 / (+$('#fb').value || 72); while (next < h) { A.click(next, beat % 4 === 0 ? 2 : 1); beat++; next += spb; } }; A.addTicker(metro); a.classList.add('on'); } }
      if (a.dataset.a === 'pedal') { const on = !A.sustainOn(); SH.input.pedal(on); a.classList.toggle('on', on); }
    });
    return () => { offs.forEach((f) => f()); if (metro) A.removeTicker(metro); A.voice = 'piano'; kb.destroy(); };
  }

  // ---------- journal ----------
  function journal(root) {
    const draw = () => {
      const days = []; const d = new Date();
      for (let i = 13; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); const k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); days.push([k, P.days[k]]); }
      const max = Math.max(20, ...days.map((x) => x[1] || 0));
      const doneN = Object.keys(P.done).length, total = U.allLessons().length;
      root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Practice journal</h1><p class="sub">“Whatsoever ye do, do it heartily, as to the Lord” (Colossians 3:23).</p></div></section>
        <section class="wrap">
          <div class="stats"><div><b>${U.streak()}</b><span>day streak</span></div><div><b>${P.talents}</b><span>talents</span></div><div><b>${doneN}</b><span>of ${total} lessons</span></div><div><b>${Object.keys(P.songs).length}</b><span>songs practised</span></div></div>
          <div class="timerbox"><b class="tclock">0:00</b><button class="btn primary" data-a="t">${U.icon.play} Start practice timer</button></div>
          <h2>Last two weeks</h2>
          <div class="daybars">${days.map(([k, v]) => `<div class="db" title="${k}: ${v || 0} min"><i style="height:${((v || 0) / max) * 100}%"></i><span>${k.slice(8)}</span></div>`).join('')}</div>
          <h2>Notes to yourself</h2>
          <div class="row"><input id="jn" placeholder="What did you practise? What will you fix tomorrow?" maxlength="300"><button class="btn" data-a="add">Add</button></div>
          <ul class="jlist">${P.journal.slice().reverse().slice(0, 40).map((j) => `<li><span class="muted">${esc(j.date)}${j.min ? ' · ' + j.min + ' min' : ''}</span> ${esc(j.note || '')}</li>`).join('')}</ul>
          <h2>Back up your progress</h2>
          <p><a href="#report">Make a progress report for a parent or teacher →</a></p>
          <p class="muted">Progress is kept in this browser only. Save a backup file to move it to another device.</p>
          <div class="row"><button class="btn" data-a="export">Download backup</button><label class="btn">Restore from file <input type="file" id="jimp" accept=".json,application/json" hidden></label></div>
        </section>`;
    };
    draw();
    let t0 = null, iv = null;
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 't') {
        if (t0) { const min = Math.max(1, Math.round((Date.now() - t0) / 60000)); clearInterval(iv); t0 = null; U.markActive(min); P.journal.push({ date: U.today(), min, note: 'Practice session' }); U.saveProgress(); U.addTalents(Math.min(20, min), 'practice time'); draw(); }
        else { t0 = Date.now(); a.innerHTML = U.icon.stop + ' Stop and log'; iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); const c = root.querySelector('.tclock'); if (c) c.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500); }
      }
      if (a.dataset.a === 'add') { const v = root.querySelector('#jn').value.trim(); if (v) { P.journal.push({ date: U.today(), note: v }); U.markActive(0); draw(); } }
      if (a.dataset.a === 'export') U.download('skillful-hands-progress.json', JSON.stringify(P, null, 1), 'application/json');
    });
    root.addEventListener('change', (e) => {
      if (e.target.id !== 'jimp' || !e.target.files[0]) return;
      e.target.files[0].text().then((txt) => { try { const d = JSON.parse(txt); if (typeof d !== 'object' || !d.done) throw new Error('not a backup'); Object.assign(P, d); U.saveProgress(); U.toast('Progress restored'); draw(); } catch (err) { U.toast('That file is not a Skillful Hands backup.'); } });
    });
    return () => clearInterval(iv);
  }

  SH.practice = { hub, ear, reading, rhythm, scales, chords, taal, transpose, play, journal, TRAINERS };
})();
