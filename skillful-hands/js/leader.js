/* Skillful Hands — the worship leader's toolkit (modulations between keys, hymn introductions,
   endings, a soft prayer pad, hymn-to-hymn transitions), level certificates, and the placement check
   for players who already know some music. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T, U = SH.ui, P = SH.progress, A = SH.audio;
  const esc = U.esc;
  const MAJORS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const nameKey = (k) => T.pretty(k);
  const dia = (k) => T.diatonicChords(k).map((c) => c.symbol);
  const V7 = (k) => dia(k)[4] + '7';
  const romanIn = (k, sym) => { const i = dia(k).indexOf(sym); return i >= 0 ? T.diatonicChords(k)[i].roman : null; };

  // ---------------------------------------------------------------- modulation
  function modulation(from, to, method) {
    if (from === to) return { chords: [dia(from)[0], dia(from)[3], V7(from), dia(from)[0]], text: 'Same key: a short I – IV – V7 – I prepares the singers.' };
    if (method === 'lift') {
      const d = dia(to)[4];
      const up = T.pcOf(T.parsePc(to) - T.parsePc(from));
      return { chords: [dia(from)[0], d + 'sus4', d + '7', dia(to)[0]], text: `The "lift" for a last verse: from ${nameKey(from)}, hold the dominant of ${nameKey(to)} with a suspended fourth, resolve it, and the congregation feels the whole hymn rise.${up === 1 || up === 2 ? '' : ' (A lift normally rises only a half step or a whole step — choose a key one or two semitones higher.)'}` };
    }
    if (method === 'pivot') {
      const a = dia(from), b = dia(to);
      const pref = [1, 3, 5, 2]; // ii, IV, vi, iii of the new key
      let pivot = null;
      for (const i of pref) if (a.includes(b[i])) { pivot = b[i]; break; }
      if (pivot) return { chords: [a[0], pivot, V7(to), b[0]], text: `${T.pretty(pivot)} belongs to both keys: it is ${romanIn(from, pivot)} in ${nameKey(from)} and ${romanIn(to, pivot)} in ${nameKey(to)}. The ear accepts it in the old key and hears it in the new key — the smoothest way to change.` };
      return { chords: [a[0], b[1], V7(to), b[0]], text: `No chord is shared by ${nameKey(from)} and ${nameKey(to)}, so we step straight to ${T.pretty(b[1])} (ii of the new key), then its V7 and home.` };
    }
    return { chords: [dia(from)[0], V7(to), dia(to)[0]], text: `Direct: from ${nameKey(from)} go straight to ${T.pretty(V7(to))}, the dominant seventh of ${nameKey(to)}. Quick and clear — good between verses.` };
  }
  function voicings(chords) {
    let prev = null;
    return chords.map((sym) => {
      const ch = T.parseChord(sym);
      const rh = T.voiceLead(ch, prev, [57, 72]); prev = rh;
      let bass = 40; while (T.pcOf(bass) !== (ch.bass ? ch.bassPc : ch.rootPc)) bass++;
      return { sym, rh, bass };
    });
  }
  function playChords(chords, kb, { beats = 2, tempo = 72, voice } = {}) {
    SH.audio.unlock();
    const v = voicings(chords), spb = 60 / tempo, t0 = A.now() + 0.1, timers = [];
    v.forEach((c, i) => {
      const when = t0 + i * beats * spb, dur = beats * spb * (i === v.length - 1 ? 1.6 : 0.96);
      [c.bass].concat(c.rh).forEach((m, j) => {
        A.play(m, dur, j === 0 ? 72 : 64, when, voice);
        if (kb) timers.push(setTimeout(() => kb.demo(m, dur * 0.9, j === 0 ? 'L' : 'R'), (when - A.now()) * 1000));
      });
    });
    return { stop: () => { timers.forEach(clearTimeout); A.allOff && A.allOff(); }, ms: (v.length * beats * spb + 0.5) * 1000 };
  }
  const endings = (k) => {
    const d = dia(k), I = d[0], IV = d[3], ii = d[1], V = d[4];
    const ivMinor = IV + 'm';
    return [
      { id: 'amen', name: 'Amen (plagal cadence)', chords: [IV, I], text: 'IV to I — the sound of “A-men”. Keep the common note held, move the others to the nearest notes.' },
      { id: 'perfect', name: 'Full close (perfect cadence)', chords: [ii, V7(k), I], text: 'ii – V7 – I: the strongest ending. Slow down a little on the last two chords and hold the final chord.' },
      { id: 'minorplagal', name: 'Tender close (minor plagal)', chords: [IV, ivMinor, I], text: 'IV – iv – I: the fourth chord turns minor for a moment before home. Beautiful after a quiet last verse.' },
      { id: 'grand', name: 'Grand ending', chords: [I, IV, I + '/' + V, V7(k), I], text: 'I – IV – I/5 – V7 – I with a broad ritardando: for a festive last verse, Easter or Christmas.' }
    ];
  };

  // ---------------------------------------------------------------- toolkit page
  function page(root) {
    const hymns = SH.songs.filter((s) => !s.parts && s.category !== 'exercise' && s.category !== 'kids' && s.rh).sort((a, b) => a.title.localeCompare(b.title));
    const keyOpts = (sel) => MAJORS.map((k) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${nameKey(k)}</option>`).join('');
    const songOpts = (sel) => hymns.map((s) => `<option value="${esc(s.id)}" ${s.id === sel ? 'selected' : ''}>${esc(s.title)} (${nameKey(s.key)})</option>`).join('');
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Worship leader’s toolkit</h1>
        <p class="sub">The practical skills of the church musician: giving the introduction, moving from one key to another, ending well, and playing softly under prayer.</p></div></section>
      <section class="wrap tools2">
        <div class="toolcard"><h2>Change key</h2>
          <div class="row"><label>From <select id="mfrom">${keyOpts('C')}</select></label><label>To <select id="mto">${keyOpts('D')}</select></label>
          <div class="seg" id="mmeth" role="group" aria-label="Method"><button data-v="pivot" aria-pressed="true">Pivot chord</button><button data-v="direct" aria-pressed="false">Direct</button><button data-v="lift" aria-pressed="false">Last-verse lift</button></div></div>
          <div class="chordrow" id="mrow"></div><p class="muted" id="mtext"></p>
          <div class="row"><button class="btn primary" data-a="mplay">${U.icon.play} Hear it</button><button class="btn" data-a="mpractise">${U.icon.hand} Practise it</button></div></div>
        <div class="toolcard"><h2>Hymn introduction</h2>
          <div class="row"><label>Hymn <select id="ihymn">${songOpts('doxology')}</select></label>
          <div class="seg" id="itype" role="group" aria-label="Introduction"><button data-v="last" aria-pressed="true">Last line</button><button data-v="first" aria-pressed="false">First line</button><button data-v="whole" aria-pressed="false">Whole verse</button></div></div>
          <p class="muted" id="itext"></p>
          <div class="row"><button class="btn primary" data-a="iplay">${U.icon.play} Hear the introduction</button><button class="btn" data-a="ipractise">${U.icon.hand} Practise in the studio</button></div></div>
        <div class="toolcard"><h2>Endings</h2>
          <div class="row"><label>Key <select id="ekey">${keyOpts('G')}</select></label></div>
          <div class="endlist"></div></div>
        <div class="toolcard"><h2>From one hymn to the next</h2>
          <div class="row"><label>After <select id="ha">${songOpts('amazing-grace')}</select></label><label>Next <select id="hb">${songOpts('doxology')}</select></label></div>
          <div class="chordrow" id="hrow"></div><p class="muted" id="htext"></p>
          <div class="row"><button class="btn primary" data-a="hplay">${U.icon.play} Hear the link</button></div></div>
        <div class="toolcard"><h2>Prayer pad</h2>
          <p>Soft, slowly moving chords to play under prayer, communion or an altar call. Let them breathe; never draw attention to the music.</p>
          <div class="row"><label>Key <select id="pkey">${keyOpts('D')}</select></label><label>Sound <select id="pvoice"><option value="strings">Strings</option><option value="organ">Organ</option><option value="epiano">Electric piano</option><option value="harmonium">Harmonium</option><option value="piano">Piano</option></select></label>
          <label>Pattern <select id="ppat"><option value="I vi IV V">I – vi – IV – V</option><option value="I IV I V">I – IV – I – V</option><option value="I iii IV I">I – iii – IV – I</option><option value="vi IV I V">vi – IV – I – V</option></select></label></div>
          <div class="row"><button class="btn primary" data-a="pad">${U.icon.play} Start</button><span class="muted small" id="pnow"></span></div></div>
        <div class="toolcard prose"><h2>Ten habits of a good church musician</h2><ol>
          <li><b>Pray before you play.</b> You are serving God and His people, not performing.</li>
          <li><b>Give a clear introduction</b> at the tempo you will sing, and end it with a breath so everyone starts together.</li>
          <li><b>Breathe with the singers</b> at the end of each line and between verses — keep a steady beat, but leave room to breathe.</li>
          <li><b>Choose the tempo from the words:</b> joyful texts move, prayerful texts are unhurried, but never drag.</li>
          <li><b>Play the melody clearly</b> when a hymn is new, so the congregation can learn it.</li>
          <li><b>Pitch for the people:</b> most congregations sing comfortably between about middle C and the D an octave and a bit above. Transpose if needed.</li>
          <li><b>Lift the last verse</b> up a half or whole step only when the hymn and the moment call for it.</li>
          <li><b>Watch the leader</b> and know the order of service; have the next hymn ready.</li>
          <li><b>Mistakes:</b> keep going, keep the beat. The congregation needs the beat more than every note.</li>
          <li><b>Practise the hymns during the week</b> — including the introduction and the link into the next song.</li></ol></div>
      </section>
      <section class="wrap-wide"><div class="kbh leadkb"></div></section>
      <section class="wrap trainer leadrun" hidden><div class="task tarea"></div></section>`;
    const kb = new SH.Keyboard(root.querySelector('.leadkb'), { labels: SH.prefs.labels });
    const $ = (s) => root.querySelector(s);
    let meth = 'pivot', itype = 'last', playing = null, pad = null, run = null;
    const stopAll = () => { if (playing) { playing.stop(); playing = null; } if (pad) { clearInterval(pad.timer); pad = null; $('[data-a="pad"]').innerHTML = `${U.icon.play} Start`; $('#pnow').textContent = ''; A.allOff && A.allOff(); } };
    const chordRow = (el, chords, key) => { el.innerHTML = chords.map((c) => `<span class="cchip"><b>${esc(T.pretty(c))}</b><small>${esc(romanIn(key, c) || '')}</small></span>`).join('<span class="arrow">→</span>'); };
    const mod = () => { const m = modulation($('#mfrom').value, $('#mto').value, meth); chordRow($('#mrow'), m.chords, $('#mto').value); $('#mtext').textContent = m.text; return m; };
    const introRange = (song, type) => {
      const parsed = SH.song.parse(song, { acc: 3 });
      const n = parsed.bars.length - 1 - (parsed.pickup ? 1 : 0);
      const line = n >= 16 ? 4 : n >= 8 ? 4 : 2;
      if (type === 'first') return { parsed, bars: [1, line] };
      if (type === 'whole') return { parsed, bars: [1, n] };
      return { parsed, bars: [Math.max(1, n - line + 1), n] };
    };
    const intro = () => {
      const s = U.song($('#ihymn').value); if (!s) return null;
      const r = introRange(s, itype);
      $('#itext').textContent = `${itype === 'last' ? 'The last line' : itype === 'first' ? 'The first line' : 'The whole verse'} of ${s.title}: bars ${r.bars[0]}–${r.bars[1]} in ${nameKey(s.key)}, at ${s.tempo} beats a minute. Play the melody clearly with chords, slow a touch at the end, lift your hands for a breath, and begin verse one together.`;
      return { s, r };
    };
    const renderEndings = () => {
      const k = $('#ekey').value;
      $('.endlist').innerHTML = endings(k).map((e, i) => `<div class="endrow"><div><b>${esc(e.name)}</b><div class="chordrow">${e.chords.map((c) => `<span class="cchip"><b>${esc(T.pretty(c))}</b></span>`).join('<span class="arrow">→</span>')}</div><p class="muted small">${esc(e.text)}</p></div><div class="row"><button class="btn" data-end="${i}">${U.icon.play}</button><button class="btn ghost" data-endp="${i}">${U.icon.hand}</button></div></div>`).join('');
    };
    const link = () => {
      const a = U.song($('#ha').value), b = U.song($('#hb').value); if (!a || !b) return null;
      const ka = a.key.replace(/m$/, ''), kbk = b.key.replace(/m$/, '');
      const m = modulation(ka, kbk, 'pivot');
      chordRow($('#hrow'), m.chords, kbk);
      $('#htext').textContent = `${a.title} ends in ${nameKey(a.key)}; ${b.title} is in ${nameKey(b.key)}. ${m.text} Then play the last line of ${b.title} as its introduction.`;
      return { a, b, m };
    };
    function practise(chords, prompt) {
      if (run) run.destroy();
      const area = $('.leadrun'); area.hidden = false;
      const t = area.querySelector('.tarea'); t.innerHTML = ''; const host = document.createElement('div'); t.appendChild(host);
      run = SH.tasks.run({ type: 'progression', chords: chords.join(' '), hand: 'R' }, { host, kb, say: (x) => SH.voice.say(x), hint: (x) => U.toast(x), ready: Promise.resolve(), step: {}, uid: Date.now(),
        done: () => { SH.voice.say('Well done. ' + (prompt || '')); U.addTalents(2); if (SH.coach) SH.coach.skill('harmony', 1, 3); host.insertAdjacentHTML('beforeend', '<p class="result"><b>Smoothly done.</b></p>'); } });
      area.scrollIntoView({ behavior: U.reduced() ? 'auto' : 'smooth', block: 'center' });
    }
    function startPad() {
      stopAll(); SH.audio.unlock();
      const k = $('#pkey').value, voice = $('#pvoice').value, romans = $('#ppat').value.split(' ');
      const d = dia(k), map = { I: d[0], ii: d[1], iii: d[2], IV: d[3], V: d[4], vi: d[5] };
      const chords = romans.map((r) => map[r]);
      const v = voicings(chords);
      let i = 0; const bar = 4 * 60 / 56;
      const tick = () => {
        const c = v[i % v.length]; const t0 = A.now() + 0.05;
        A.play(c.bass, bar * 1.05, 50, t0, voice);
        c.rh.forEach((m, j) => A.play(m, bar * 1.02, 40, t0 + j * 0.25, voice));
        kb.clear(); kb.show([{ midi: c.bass, hand: 'L', cls: 'target' }].concat(c.rh.map((m) => ({ midi: m, hand: 'R', cls: 'target' }))), { center: false });
        $('#pnow').textContent = `${T.pretty(c.sym)} · ${romans[i % romans.length]}`;
        i++;
      };
      tick();
      pad = { timer: setInterval(tick, bar * 1000) };
      $('[data-a="pad"]').innerHTML = `${U.icon.stop} Stop`;
    }
    root.addEventListener('change', (e) => { if (/^(mfrom|mto)$/.test(e.target.id)) mod(); if (e.target.id === 'ihymn') intro(); if (e.target.id === 'ekey') renderEndings(); if (/^(ha|hb)$/.test(e.target.id)) link(); });
    root.addEventListener('click', (e) => {
      const s = e.target.closest('.seg button');
      if (s) { const g = s.closest('.seg'); g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === s))); if (g.id === 'mmeth') { meth = s.dataset.v; mod(); } if (g.id === 'itype') { itype = s.dataset.v; intro(); } return; }
      const a = e.target.closest('[data-a]');
      const en = e.target.closest('[data-end]'), ep = e.target.closest('[data-endp]');
      if (en) { stopAll(); playing = playChords(endings($('#ekey').value)[+en.dataset.end].chords, kb, { beats: 3, tempo: 66 }); return; }
      if (ep) { const E = endings($('#ekey').value)[+ep.dataset.endp]; practise(E.chords, E.name + '.'); return; }
      if (!a) return;
      SH.audio.unlock();
      if (a.dataset.a === 'mplay') { stopAll(); playing = playChords(mod().chords, kb); }
      if (a.dataset.a === 'mpractise') practise(mod().chords, 'Now try it with the left hand playing the bass notes.');
      if (a.dataset.a === 'iplay') {
        stopAll(); const it = intro(); if (!it) return;
        const rr = SH.barRange(it.r.parsed, it.r.bars);
        const pl = new SH.song.Player(it.r.parsed, { tempo: it.s.tempo, loop: null });
        pl.on('note', (n, when, dur) => setTimeout(() => kb.demo(n.midi, dur, n.hand), Math.max(0, (when - A.now()) * 1000)));
        pl.play(rr[0]);
        const chk = setInterval(() => { if (!pl.playing || pl.position() >= rr[1]) { pl.stop(); clearInterval(chk); A.allOff && setTimeout(() => A.allOff(), 900); } }, 50);
        playing = { stop: () => { clearInterval(chk); pl.stop(); } };
      }
      if (a.dataset.a === 'ipractise') {
        const it = intro(); if (!it) return;
        const sp = P.songs[it.s.id] = P.songs[it.s.id] || {};
        sp.prefs = Object.assign(sp.prefs || {}, { loopOn: true, loop: it.r.bars, mode: 'wait', acc: 3 });
        U.saveProgress(); location.hash = 'song-' + it.s.id;
      }
      if (a.dataset.a === 'hplay') {
        stopAll(); const l = link(); if (!l) return;
        playing = playChords(l.m.chords, kb);
      }
      if (a.dataset.a === 'pad') { if (pad) stopAll(); else startPad(); }
    });
    mod(); intro(); renderEndings(); link();
    return () => { stopAll(); if (run) run.destroy(); kb.destroy(); };
  }

  // ---------------------------------------------------------------- certificates
  function certificateSVG(L, name, date) {
    const e = (s) => esc(s);
    const verse = L.verse ? L.verse.text : 'Sing unto him a new song; play skilfully with a loud noise.';
    const ref = L.verse ? L.verse.ref : 'Psalm 33:3 (KJV)';
    const wrap = (txt, n) => { const w = txt.split(' '); const lines = []; let cur = ''; w.forEach((x) => { if ((cur + ' ' + x).trim().length > n) { lines.push(cur.trim()); cur = x; } else cur += ' ' + x; }); if (cur.trim()) lines.push(cur.trim()); return lines; };
    const vl = wrap(verse, 78);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 780" width="1100" height="780" font-family="Georgia, 'Times New Roman', serif">
  <rect width="1100" height="780" fill="#fbf7ef"/>
  <rect x="26" y="26" width="1048" height="728" fill="none" stroke="#7d1d2f" stroke-width="6"/>
  <rect x="42" y="42" width="1016" height="696" fill="none" stroke="#b8860b" stroke-width="2"/>
  <g transform="translate(550 130)"><circle r="46" fill="#7d1d2f"/><path d="M-20 -30c-6 12 0 26 8 34v12h24v-12c8-8 14-22 8-34" fill="none" stroke="#d9a93a" stroke-width="5" stroke-linecap="round"/><path d="M-18 -22h36M-14 20h28" stroke="#d9a93a" stroke-width="5" stroke-linecap="round"/><path d="M-8 -22v38M0 -22v38M8 -22v38" stroke="#fff" stroke-width="2.4"/></g>
  <text x="550" y="230" text-anchor="middle" font-size="22" letter-spacing="6" fill="#7d1d2f">SKILLFUL HANDS</text>
  <text x="550" y="292" text-anchor="middle" font-size="50" fill="#2a1a20">Certificate of Achievement</text>
  <text x="550" y="345" text-anchor="middle" font-size="22" fill="#5a4a50" font-style="italic">This is to certify that</text>
  <text x="550" y="410" text-anchor="middle" font-size="46" fill="#7d1d2f">${e(name || 'A faithful musician')}</text>
  <line x1="300" y1="428" x2="800" y2="428" stroke="#b8860b" stroke-width="1.5"/>
  <text x="550" y="472" text-anchor="middle" font-size="22" fill="#2a1a20">has completed Level ${L.level}: ${e(L.title)}</text>
  <text x="550" y="504" text-anchor="middle" font-size="18" fill="#5a4a50">of the Skillful Hands keyboard course — ${L.lessons.length} lessons</text>
  ${vl.map((l, i) => `<text x="550" y="${562 + i * 26}" text-anchor="middle" font-size="18" font-style="italic" fill="#5a4a50">${i === 0 ? '“' : ''}${e(l)}${i === vl.length - 1 ? '”' : ''}</text>`).join('')}
  <text x="550" y="${574 + vl.length * 26}" text-anchor="middle" font-size="15" fill="#7d1d2f">${e(ref)}</text>
  <text x="160" y="700" font-size="16" fill="#5a4a50">${e(date)}</text>
  <text x="940" y="700" text-anchor="end" font-size="16" fill="#5a4a50">Teacher Asaph</text>
  <text x="550" y="700" text-anchor="middle" font-size="14" fill="#b8860b">Soli Deo gloria</text>
</svg>`;
  }
  async function certificate(levelN) {
    const L = U.levels().find((l) => l.level === +levelN); if (!L) return;
    const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    let nm = P.name || '';
    const pr = U.dialog(`Level ${L.level} certificate`, `<div class="certwrap"><label>Name on the certificate <input id="certname" value="${esc(nm)}" maxlength="40" placeholder="Your name"></label><div class="certprev">${certificateSVG(L, nm, date)}</div></div>`,
      [{ label: 'Close', value: null }, { label: 'Download (SVG)', value: 'dl', primary: true }]);
    const inp = document.getElementById('certname'), prev = document.querySelector('.certprev');
    if (inp) inp.addEventListener('input', () => { nm = inp.value.trim(); prev.innerHTML = certificateSVG(L, nm, date); });
    const r = await pr;
    if (nm) { P.name = nm; U.saveProgress(); }
    if (r === 'dl') U.download(`skillful-hands-level-${L.level}.svg`, certificateSVG(L, nm, date), 'image/svg+xml');
  }

  // ---------------------------------------------------------------- placement check
  const STAGES = [
    { lvl: 1, title: 'Find every C on the keyboard', task: { type: 'find', pc: 'C', count: 4 } },
    { lvl: 2, title: 'Keep a steady beat with the click', task: { type: 'metronome', bpm: 72, time: '4/4', bars: 2 } },
    { lvl: 3, title: 'Play a short melody with the right fingers', task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 E4 C4', fingers: '1 2 3 4 5 3 1', hand: 'R' } },
    { lvl: 4, title: 'Read notes in the treble clef', task: { type: 'read', clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'], count: 6 } },
    { lvl: 4, title: 'Read notes in the bass clef', task: { type: 'read', clef: 'bass', pool: ['F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3'], count: 6 } },
    { lvl: 4, title: 'Read and tap a rhythm', task: { type: 'rhythm', pattern: 'q e e q q | h. q', bpm: 72, time: '4/4' } },
    { lvl: 5, title: 'Read a short piece with both hands', kind: 'sight', grade: 4 },
    { lvl: 6, title: 'Play the G major scale', task: { type: 'scale', key: 'G', scale: 'major', hand: 'R' } },
    { lvl: 7, title: 'Play the chords C, F, G7 and C', task: { type: 'progression', chords: 'C F G7 C', hand: 'R' } },
    { lvl: 8, title: 'Read a hymn in four parts', kind: 'sight', grade: 9 },
    { lvl: 11, title: 'Name chords by ear', task: { type: 'ear', mode: 'chord', pool: ['major', 'minor', 'diminished', 'augmented'], count: 6 } }
  ];
  function placement(root) {
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#journey">The journey</a></p><h1>Where should I start?</h1>
        <p class="sub">If you already play, this short check finds the right level for you. Each step gets a little harder. Do your best without hurrying; when a step is too hard, we stop and recommend where to begin.</p>
        <div class="row"><button class="btn gold big" data-a="pstart">${U.icon.play} Begin the check</button><a class="btn light" href="#lesson-L0-1">I am a beginner — start at the beginning</a></div></div></section>
      <section class="wrap prun"></section>
      <section class="wrap-wide"><div class="kbh pkb"></div></section>`;
    const kb = new SH.Keyboard(root.querySelector('.pkb'), { labels: 'none', roll: true });
    const roll = new SH.Roll(kb, { beatsVisible: 5 });
    let i = 0, cur = null, alive = true;
    const area = root.querySelector('.prun');
    function show(k) {
      if (cur) { cur.destroy(); cur = null; }
      kb.clear(); i = k;
      if (i >= STAGES.length) return result(null);
      const st = STAGES[i];
      area.innerHTML = `<div class="pstage"><p class="muted small">Step ${i + 1} of ${STAGES.length}</p><h2>${esc(st.title)}</h2><div class="task ptask"></div><div class="row"><button class="btn ghost" data-a="ptoo">This is too hard for me</button></div></div>`;
      const host = area.querySelector('.ptask');
      const done = (r) => {
        if (!alive || i !== k) return;
        const ok = r && r.ok !== false && (r.score == null || r.score >= 0.75);
        setTimeout(() => (ok ? show(k + 1) : result(st)), 900);
      };
      SH.voice.say(st.title + '.');
      if (st.kind === 'sight') { cur = SH.sight.mount(host, kb, { grade: st.grade, mode: 'wait', onDone: (r) => done({ ok: r.score >= 0.75, score: r.score }) }); return; }
      cur = SH.tasks.run(st.task, { host, kb, roll, say: (t) => SH.voice.say(t), hint: (t) => U.toast(t), ready: Promise.resolve(), step: {}, uid: Date.now(), done });
    }
    function result(failed) {
      if (cur) { cur.destroy(); cur = null; }
      kb.clear();
      const lvl = failed ? failed.lvl : 10;
      const L = U.levels().find((x) => x.level === lvl) || U.levels()[0];
      const first = L.lessons[0];
      area.innerHTML = `<div class="donecard"><h2>${U.icon.star} We recommend Level ${lvl}: ${esc(L.title)}</h2>
        <p>${failed ? `You did well up to “${esc(failed.title.toLowerCase())}”. Level ${lvl} teaches exactly that.` : 'You passed every step — wonderful! Start with Level 10, and visit Level 9 for Indian Christian music whenever you like.'} You can always go back to earlier lessons to fill any gaps.</p>
        <div class="row"><button class="btn primary" data-a="pmark" data-l="${lvl}">Mark Levels 0–${lvl - 1} as done and begin Level ${lvl}</button><a class="btn" href="#lesson-${esc(first.id)}">Just open Level ${lvl}</a></div></div>`;
      SH.voice.say(`We recommend starting at level ${lvl}: ${L.title}.`);
    }
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      SH.audio.unlock();
      if (a.dataset.a === 'pstart') show(0);
      if (a.dataset.a === 'ptoo') result(STAGES[i]);
      if (a.dataset.a === 'pmark') {
        const lvl = +a.dataset.l;
        U.levels().filter((L) => L.level < lvl && L.level !== 9).forEach((L) => L.lessons.forEach((l) => { if (!P.done[l.id]) P.done[l.id] = { at: U.today(), placed: true }; }));
        P.placed = { level: lvl, at: U.today() };
        U.saveProgress();
        const L = U.levels().find((x) => x.level === lvl);
        location.hash = 'lesson-' + L.lessons[0].id;
      }
    });
    return () => { alive = false; if (cur) cur.destroy(); kb.destroy(); };
  }

  SH.leader = { page, modulation, endings, certificate, certificateSVG, placement };
})();
