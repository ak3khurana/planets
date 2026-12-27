/* Skillful Hands — guided mastery: learn any hymn phrase by phrase, the way a good teacher does.
   For each phrase: listen and sing, right hand alone, left hand alone, hands together (the music
   waits for you), a steady run with the metronome, then join it to the phrase before. Last, the
   whole hymn climbs a tempo ladder (70%, 85%, full tempo) and is played once from memory.
   Progress is kept per song in P.songs[id].master. */
(function () {
  const SH = window.SH, U = SH.ui, T = SH.T, A = SH.audio, P = SH.progress, esc = U.esc;
  const EPS = 1e-6;

  // ---------------------------------------------------------------- phrases
  const isMel = (n) => n.part === 'M' || n.part === 'S';
  function phrases(parsed) {
    const { bars, pickup, length } = parsed;
    const starts = [...new Set((pickup ? bars.slice(1) : bars).filter((t) => t < length - EPS).map((t) => +t.toFixed(4)))];
    const mel = parsed.notes.filter(isMel);
    const density = mel.length / Math.max(1, starts.length);
    const per = density >= 5.5 ? 2 : density <= 1.6 ? 8 : 4;
    // a phrase usually ends on a long note or a rest: of the two candidates (the bar line, or the bar
    // line less the pickup), take the one that follows the longer note or a rest
    const endScore = (c) => {
      const before = mel.filter((n) => n.t < c - EPS);
      if (!before.length) return -1;
      const last = before[before.length - 1];
      const gap = c - (last.t + last.d);
      return last.d + (gap > 0.2 ? 2 : 0) - (gap < -EPS ? 3 : 0);
    };
    const cuts = [];
    for (let k = per; k < starts.length; k += per) {
      const c1 = starts[k], c2 = pickup ? starts[k] - pickup : null;
      let c = c1;
      if (c2 != null && c2 > (cuts.length ? cuts[cuts.length - 1] : 0) + EPS && endScore(c2) > endScore(c1)) c = c2;
      // never leave a scrap of less than one bar at the end
      if (length - c < parsed.meter.barLen * 1.5) break;
      cuts.push(c);
    }
    // four-part chorales: each line ends with a fermata, so the lines are the phrases
    const ferm = (parsed.fermatas || []).filter((f) => f < length - parsed.meter.barLen);
    if (ferm.length && parsed.song && parsed.song.parts) {
      const onsets = [...new Set(mel.map((n) => +n.t.toFixed(4)))];
      const fc = [];
      ferm.forEach((f) => {
        const held = mel.find((n) => Math.abs(n.t - f) < 1e-3) || mel.filter((n) => n.t <= f + EPS).pop();
        if (!held) return;
        const at = onsets.find((t) => t >= held.t + held.d - EPS);
        if (at != null && at < length - EPS && (!fc.length || at > fc[fc.length - 1] + EPS)) fc.push(at);
      });
      if (fc.length) cuts.splice(0, cuts.length, ...fc);
    }
    // songs with words: hymn lines end at punctuation, and the next line starts with its own pickup
    const lyr = parsed.lyrics[0] || [];
    if (lyr.length >= 8 && !(ferm.length && parsed.song && parsed.song.parts)) {
      const onsets = [...new Set(mel.map((n) => +n.t.toFixed(4)))];
      const count = (a, b) => onsets.filter((t) => t >= a - EPS && t < b - EPS).length;
      const lc = [];
      lyr.forEach((x) => {
        const m = /([,;:.!?])["”’']?$/.exec(x.text); if (!m) return;
        const at = onsets.find((t) => t >= x.end - EPS); if (at == null) return;
        const strong = m[1] !== ',', from = lc.length ? lc[lc.length - 1] : 0, n = count(from, at);
        if (count(at, length) < 4) return;
        const prev = mel.filter((q) => q.t < at - EPS).pop();
        const longEnd = prev && prev.d >= parsed.meter.pulse - EPS;
        if ((strong && n >= 6) || (longEnd && n >= 6) || n >= 10) lc.push(at);
      });
      // a line longer than about a dozen notes is split once more, at a bar-based cut inside it
      const E = [0].concat(lc, [length]), fin = [];
      for (let k = 0; k < E.length - 1; k++) {
        const a = E[k], b = E[k + 1];
        if (k) fin.push(a);
        if (count(a, b) > 13) { const c = cuts.find((x) => x > a + EPS && x < b - EPS && count(a, x) >= 5 && count(x, b) >= 5); if (c != null) fin.push(c); }
      }
      const sizes = [0].concat(fin, [length]).slice(1).map((b, k, arr) => count(k ? arr[k - 1] : 0, b));
      if (fin.length && Math.max(...sizes) <= 24) cuts.splice(0, cuts.length, ...fin);
    }
    // fold any scrap of fewer than six melody notes into its neighbour
    const cnt = (a, b) => mel.filter((n) => n.t >= a - EPS && n.t < b - EPS).length;
    for (let k = 0; k < cuts.length; k++) {
      const a = k ? cuts[k - 1] : 0, b = cuts[k], c = k + 1 < cuts.length ? cuts[k + 1] : length;
      const min = parsed.song && parsed.song.parts && ferm.length ? 4 : 6;
      if (cnt(a, b) < min || cnt(b, c) < min) { cuts.splice(k, 1); k--; }
    }
    const edges = [0].concat(cuts, [length]);
    const barNo = (t) => Math.max(1, starts.filter((s) => s <= t + EPS).length);
    const out = [];
    for (let i = 0; i < edges.length - 1; i++) {
      const a = edges[i], b = edges[i + 1];
      const syl = (parsed.lyrics[0] || []).filter((x) => x.t >= a - EPS && x.t < b - EPS);
      const words = syl.map((x) => x.text + (x.hy ? '' : ' ')).join('').trim();
      out.push({ i, a, b, from: barNo(a), to: Math.max(barNo(a), barNo(b - EPS)), words });
    }
    return out;
  }
  // a self-contained piece of the song that the Player and WaitPlayer can play on their own
  function slice(p, a, b) {
    const notes = p.notes.filter((n) => n.t >= a - EPS && n.t < b - EPS).map((n) => ({ ...n, t: n.t - a, d: Math.min(n.d, b - n.t) }));
    const bars = [0].concat(p.bars.filter((t) => t > a + EPS && t < b - EPS).map((t) => t - a), [b - a]);
    const pickup = bars.length > 2 && bars[1] < p.meter.barLen - EPS ? bars[1] : 0;
    const chords = p.chords.filter((c) => c.t < b - EPS && c.t + c.d > a + EPS).map((c) => ({ ...c, t: Math.max(0, c.t - a), d: Math.min(c.t + c.d, b) - Math.max(c.t, a) }));
    const lyrics = p.lyrics.map((v) => v.filter((x) => x.t >= a - EPS && x.t < b - EPS).map((x) => ({ ...x, t: x.t - a, end: Math.min(x.end, b) - a })));
    return Object.assign({}, p, { notes, bars, pickup, chords, lyrics, length: b - a });
  }

  // ---------------------------------------------------------------- steps
  const PSTEPS = [
    { id: 'listen', short: 'Listen', name: 'Listen and sing' },
    { id: 'R', short: 'Right hand', name: 'Right hand alone' },
    { id: 'L', short: 'Left hand', name: 'Left hand alone' },
    { id: 'both', short: 'Together', name: 'Hands together, slowly' },
    { id: 'steady', short: 'Steady', name: 'Keep going with the metronome' },
    { id: 'join', short: 'Join', name: 'Join it to the phrase before' }
  ];
  // four voices: the way organists and choir directors learn a chorale
  const SATB_STEPS = [
    { id: 'listen', short: 'Listen', name: 'Listen and sing the tune' },
    { id: 'S', short: 'Tune', name: 'The tune (soprano), right hand', hands: ['R'], parts: ['S'] },
    { id: 'B', short: 'Bass', name: 'The bass, left hand', hands: ['L'], parts: ['B'] },
    { id: 'SB', short: 'Tune + bass', name: 'Tune and bass together', hands: ['R', 'L'], parts: ['S', 'B'] },
    { id: 'R', short: 'Right hand', name: 'Right hand: soprano and alto', hands: ['R'] },
    { id: 'L', short: 'Left hand', name: 'Left hand: tenor and bass', hands: ['L'] },
    { id: 'both', short: 'All four', name: 'All four voices, slowly' },
    { id: 'steady', short: 'Steady', name: 'Keep going with the metronome' },
    { id: 'join', short: 'Join', name: 'Join it to the line before' }
  ];
  const WSTEPS = [
    { id: 'w70', short: '70%', name: 'The whole hymn at 70% tempo', f: 0.7, pass: 0.85 },
    { id: 'w85', short: '85%', name: 'The whole hymn at 85% tempo', f: 0.85, pass: 0.88 },
    { id: 'w100', short: 'Full tempo', name: 'The whole hymn at full tempo', f: 1, pass: 0.9 },
    { id: 'memory', short: 'From memory', name: 'Play it from memory' }
  ];

  function page(root, id) {
    const song = U.song(id);
    if (!song) { root.innerHTML = '<section class="wrap"><h1>Song not found</h1><p><a href="#studio">Back to the library</a></p></section>'; return () => {}; }
    const rec = P.songs[id] = P.songs[id] || {};
    const hasLH = !!(song.lh || song.parts || /@L/.test(song.rh || ''));
    const studioAcc = (rec.prefs || {}).acc;
    const M = rec.master = Object.assign({ acc: hasLH ? 0 : (studioAcc ?? song.defaultAcc ?? (song.level && song.level <= 4 ? 1 : 3)), ph: {}, whole: [], cur: { p: 0, s: 'listen' } }, rec.master || {});
    const tr = (rec.prefs || {}).tr || 0;
    let parsed, PH, alive = true, wp = null, pl = null, along = null, raf = 0;

    root.innerHTML = `<section class="band"><div class="wrap">
        <p class="crumb"><a href="#song-${esc(id)}">${U.icon.back} ${esc(song.title)}</a></p>
        <h1>${song.parts ? 'Master it, line by line' : 'Master it, phrase by phrase'}</h1>
        <p class="sub">${song.parts ? `Teacher Asaph takes “${esc(song.title)}” apart line by line, where the fermatas fall. You learn each line voice by voice: the tune, the bass, the two together, each hand, then all four voices, steadily, joined to the line before. Then the whole chorale climbs to full tempo, and last of all you play it from memory.` : `Teacher Asaph takes “${esc(song.title)}” apart into small phrases. You learn each one with each hand, then together, then steadily, and join it to the one before. Then the whole hymn climbs to full tempo, and last of all you play it from memory.`}</p>
      </div></section>
      <section class="wrap mastery">
        <div class="mhead">
          <label>Left hand <select id="macc" ${hasLH ? 'disabled' : ''}>${hasLH ? '<option>As written</option>' : SH.song.ACC_OPTIONS.filter(([v]) => v !== 'satb').map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label>
          <span class="muted small mkey"></span>
          <button class="btn ghost small" data-a="reset">Start this song afresh</button>
        </div>
        <div class="mmap" role="list" aria-label="Phrases"></div>
        <div class="card mstage">
          <div class="coachsteps msteps"></div>
          <h2 class="mtitle"></h2>
          <p class="mtext"></p>
          <p class="mwords" hidden></p>
          <div class="row">
            <button class="btn primary big" data-a="go">${U.icon.play} Start</button>
            <button class="btn" data-a="hear">${U.icon.speaker} Hear it</button>
            <button class="btn ghost" data-a="next">Skip this step ${U.icon.next}</button>
          </div>
          <p class="mresult" aria-live="polite"></p>
        </div>
      </section>
      <section class="wrap-wide"><div class="kbh mkb"></div></section>
      <section class="wrap prose">
        <details class="method"><summary>Why Teacher Asaph teaches this way</summary>
          <ul>
            <li><b>Small pieces.</b> A phrase is about as much music as the mind can hold at once. Mastering one phrase before the next is faster than playing the whole hymn badly many times.</li>
            <li><b>One hand, then the other.</b> Each hand’s notes and fingering become sure before you ask your brain to put them together.</li>
            <li><b>Slow and right.</b> Every repetition teaches your hands something, so make it the right thing. Speed grows out of accuracy, never the other way round.</li>
            <li><b>The seams.</b> Hymns usually fall apart between phrases, so we practise the joins.</li>
            <li><b>The tempo ladder.</b> 70%, 85%, then full tempo: each step is small enough to climb without losing accuracy.</li>
            <li><b>From memory.</b> A church musician who knows the hymn by heart can watch the leader and the people instead of the page.</li>
            <li><b>Come back tomorrow.</b> Sleep settles what you practised. Your daily coach brings this hymn back for review at growing intervals.</li>
          </ul>
          <p>“Whatsoever ye do, do it heartily, as to the Lord, and not unto men.” <cite>Colossians 3:23 (KJV)</cite></p>
        </details>
      </section>`;
    const $ = (s) => root.querySelector(s);
    const kb = new SH.Keyboard($('.mkb'), { roll: true, labels: SH.prefs.labels });
    const roll = new SH.Roll(kb, { beatsVisible: 6 });
    kb.host.classList.add('rolling', 'tall');
    if (!hasLH) $('#macc').value = String(M.acc);

    const handsIn = (p) => ['R', 'L'].filter((h) => p.notes.some((n) => n.hand === h));
    const satb = !!song.parts;
    const stepsFor = (i) => {
      if (satb) return SATB_STEPS.filter((x) => x.id !== 'join' || i > 0);
      const s = slice(parsed, PH[i].a, PH[i].b), hs = handsIn(s);
      return PSTEPS.filter((x) => (x.id === 'R' || x.id === 'L' || x.id === 'both' ? hs.length > 1 : x.id === 'join' ? i > 0 : true));
    };
    // with only one hand in a phrase, "both" becomes "that hand, the music waits"
    const solo = (i) => { if (satb) return null; const hs = handsIn(slice(parsed, PH[i].a, PH[i].b)); return hs.length === 1 ? hs[0] : null; };
    const allSteps = (i) => {
      const st = stepsFor(i);
      const sh = solo(i);
      if (sh && !st.some((x) => x.id === sh)) st.splice(1, 0, Object.assign({}, PSTEPS.find((x) => x.id === sh), { name: (sh === 'R' ? 'Right' : 'Left') + ' hand — the music waits' }));
      return st;
    };
    const passed = (i) => M.ph[i] || (M.ph[i] = []);
    const phraseDone = (i) => allSteps(i).every((x) => passed(i).includes(x.id));
    const base = () => song.tempo || 80;

    function build() {
      stop();
      const acc = hasLH ? 0 : M.acc;
      parsed = SH.song.parse(song, { acc: acc === 'drone' ? 'drone' : +acc, transpose: tr });
      PH = phrases(parsed);
      if (M.cur.p >= PH.length && M.cur.p !== 'w') M.cur = { p: 0, s: 'listen' };
      $('.mkey').textContent = `Key of ${T.pretty(parsed.key)} · ${song.time} · ${PH.length} ${satb ? 'line' : 'phrase'}${PH.length > 1 ? 's' : ''}`;
      const ms = parsed.notes.map((n) => n.midi); if (ms.length) kb.center(Math.min(...ms), Math.max(...ms));
      kb.setLabels(SH.prefs.labels, { tonicPc: T.parsePc(parsed.key.replace(/m$/, '')), key: parsed.key });
      render();
    }
    function save() { U.saveProgress(); }

    function render() {
      const cur = M.cur;
      $('.mmap').innerHTML = PH.map((ph, i) => {
        const st = allSteps(i), n = st.filter((x) => passed(i).includes(x.id)).length;
        return `<button class="mph${cur.p === i ? ' cur' : ''}${n === st.length ? ' done' : ''}" data-p="${i}" role="listitem">
          <span class="mphn">${n === st.length ? U.icon.check : i + 1}</span>
          <span class="mpht"><b>${satb ? 'Line' : 'Phrase'} ${i + 1}</b><small>${ph.words ? '“' + esc(ph.words.length > 34 ? ph.words.slice(0, 32) + '…' : ph.words) + '”' : (ph.from === ph.to ? `Bar ${ph.from}` : `Bars ${ph.from}–${ph.to}`)}</small></span>
          <span class="meter"><i style="width:${Math.round((n / st.length) * 100)}%"></i></span></button>`;
      }).join('') + (() => { const n = WSTEPS.filter((x) => M.whole.includes(x.id)).length; return `<button class="mph whole${cur.p === 'w' ? ' cur' : ''}${n === WSTEPS.length ? ' done' : ''}" data-p="w" role="listitem">
          <span class="mphn">${n === WSTEPS.length ? U.icon.star : U.icon.note}</span><span class="mpht"><b>The whole hymn</b><small>Tempo ladder, then from memory</small></span>
          <span class="meter"><i style="width:${Math.round((n / WSTEPS.length) * 100)}%"></i></span></button>`; })();
      const steps = cur.p === 'w' ? WSTEPS : allSteps(cur.p);
      if (!steps.some((x) => x.id === cur.s)) cur.s = (steps.find((x) => !(cur.p === 'w' ? M.whole : passed(cur.p)).includes(x.id)) || steps[0]).id;
      const done = cur.p === 'w' ? M.whole : passed(cur.p);
      $('.msteps').innerHTML = steps.map((x) => `<span data-s="${x.id}" class="${x.id === cur.s ? 'cur' : ''} ${done.includes(x.id) ? 'ok' : ''}" role="button" tabindex="0">${done.includes(x.id) ? '✓ ' : ''}${esc(x.short)}</span>`).join('');
      const step = steps.find((x) => x.id === cur.s);
      $('.mtitle').textContent = cur.p === 'w' ? step.name : `${satb ? 'Line' : 'Phrase'} ${cur.p + 1} · ${step.name}`;
      $('.mtext').innerHTML = explain(cur.p, step);
      const w = cur.p === 'w' ? '' : PH[cur.p].words;
      $('.mwords').hidden = !w; $('.mwords').textContent = w ? '“' + w + '”' : '';
      $('[data-a="go"]').innerHTML = `${U.icon.play} ${cur.s === 'listen' ? 'Listen' : 'Start'}`;
      $('[data-a="hear"]').hidden = cur.s === 'listen';
      $('.mresult').textContent = '';
      // show the notes of this part on the falling-notes display, still
      const sp = piece();
      roll.setNotes(sp.p.notes, sp.p.bars); roll.follow(() => 0); roll.beat = -1;
    }
    const pct = (f) => Math.round(base() * f);
    function explain(p, step) {
      const ph = p === 'w' ? null : PH[p];
      const where = ph ? (ph.from === ph.to ? `bar ${ph.from}` : `bars ${ph.from}–${ph.to}`) : '';
      const lhDesc = hasLH ? 'the left-hand part as written' : `the left hand (${esc((SH.song.ACC_OPTIONS.find(([v]) => String(v) === String(M.acc)) || [, ''])[1].replace(/^\d · /, '').toLowerCase())})`;
      switch (step.id) {
        case 'listen': return satb ? `Listen to line ${p + 1} (${where}) in four parts. Sing the tune, then listen again and follow the bass. The line ends with a fermata: a held chord and a breath. Then press <b>Next</b>.` : `Listen to phrase ${p + 1} (${where}). Sing the words or hum along. Notice where the tune climbs and falls, and where it rests. Then press <b>Next</b>.`;
        case 'S': return 'Only the tune, as the people sing it. The other three voices play for you as you go, so you hear the harmony under your melody. The music waits for each note. 85% clean passes.';
        case 'B': return 'Only the bass, the foundation of the harmony. Bach’s basses walk and leap with purpose: notice where it falls to the home note at the end of the line. The other voices play for you. 85% clean passes.';
        case 'SB': return 'Tune and bass together, the frame of every hymn. Watch them move: often in opposite directions. The alto and tenor fill in for you. If you can play these two lines, you can already accompany a congregation. 85% clean passes.';
        case 'R': if (satb) return 'Right hand: soprano and alto together. Keep the top note singing and the alto lighter beneath it. Hold common notes instead of striking them again where the score ties them. 85% clean passes.';
          return `${step.name.includes('waits') ? 'Play this phrase.' : 'Right hand alone; the other hand plays for you.'} The music waits for each right note, and the numbers show the fingers. Say the finger numbers aloud if it helps. Aim for no slips at all: 85% clean passes.`;
        case 'L': if (satb) return 'Left hand: tenor and bass. The tenor is the voice players most often neglect; give it its own line. Keep the bass firm. 85% clean passes.';
          return `Now ${lhDesc}, alone. Keep the wrist level and the fingers close to the keys. The music waits. 85% clean passes.`;
        case 'both': if (satb) return 'All four voices, as Bach wrote them. Look ahead to each chord and let both hands find it before you play. Hold the fermata at the end of the line, and breathe. 85% clean passes.';
          return 'Both hands together. The music still waits. Before each note, look ahead and let both hands find their keys. Slowly and right is the whole secret. 85% clean passes.';
        case 'steady': return `Now keep going without stopping, with the metronome at ${pct(0.7)} beats a minute (70%). One bar counts you in. Do not stop for slips: keep the beat, as you would in church. 85% in time passes.`;
        case 'join': return `Join ${satb ? 'line' : 'phrase'} ${p} to ${satb ? 'line' : 'phrase'} ${p + 1}, from bar ${PH[p - 1].from} to bar ${ph.to}, at ${pct(0.75)}. The seam between phrases is where hymns fall apart, so make it smooth. 85% passes.`;
        case 'memory': return 'Play the whole hymn from memory. The keys do not light up; after two slips on one note, the right key is shown. The music waits for you. 90% clean passes.';
        default: return `${step.name}: ${pct(step.f)} beats a minute, with the metronome and a bar of count-in. Keep going whatever happens. ${Math.round(step.pass * 100)}% in time passes.${step.id === 'w100' ? ' This is your performance: play it as an offering.' : ''}`;
      }
    }
    // the music for the current step
    function piece() {
      const c = M.cur;
      if (c.p === 'w') return { p: parsed, hands: handsIn(parsed) };
      const ph = PH[c.p];
      if (c.s === 'join') return { p: slice(parsed, PH[c.p - 1].a, ph.b), hands: handsIn(parsed) };
      const p = slice(parsed, ph.a, ph.b), hs = handsIn(p);
      const st = satb && SATB_STEPS.find((x) => x.id === c.s);
      if (st && st.parts) return { p, hands: st.hands, parts: st.parts };
      return { p, hands: c.s === 'R' ? ['R'] : c.s === 'L' ? ['L'] : hs };
    }

    // ------------------------------------------------------------ running a step
    function stop() {
      if (wp) { wp.stop(); wp = null; }
      if (pl) { pl.stop(); pl = null; }
      if (along) { along(); along = null; }
      cancelAnimationFrame(raf);
      kb.clear(); kb.host.classList.add('rolling');
      if (roll) roll.follow(() => 0);
      const g = $('[data-a="go"]'); if (g) g.innerHTML = `${U.icon.play} ${M.cur.s === 'listen' ? 'Listen' : 'Start'}`;
    }
    function hear(after) {
      stop(); A.unlock();
      const { p } = piece();
      const factor = M.cur.p === 'w' ? 1 : 0.9;
      pl = new SH.song.Player(p, { tempo: pct(factor) });
      roll.setNotes(p.notes, p.bars); roll.follow(() => (pl && pl.playing ? pl.position() : 0));
      pl.on('note', (n, when, dur) => setTimeout(() => alive && kb.demo(n.midi, dur * 0.95, n.hand), Math.max(0, (when - A.now()) * 1000)));
      pl.on('end', () => { if (!alive) return; pl = null; stop(); if (after) after(); });
      $('[data-a="go"]').innerHTML = `${U.icon.stop} Stop`;
      pl.play(0);
    }
    function go() {
      if (wp || pl) { stop(); return; }
      A.unlock();
      const s = M.cur.s;
      if (s === 'listen') { hear(() => pass(1, 'Good. Did you sing it? Now let your hands learn it.')); return; }
      const { p, hands, parts } = piece();
      $('[data-a="go"]').innerHTML = `${U.icon.stop} Stop`;
      if (['R', 'L', 'both', 'memory', 'S', 'B', 'SB'].includes(s)) {
        const memory = s === 'memory';
        $('.mresult').textContent = memory ? 'From memory now. Take your time.' : 'Take your time. The music waits for the right note.';
        wp = new SH.WaitPlayer(p, { hands, parts, kb, roll, tempo: pct(0.8), hideTargets: memory, revealAfter: 2,
          onDone: (r) => {
            if (!alive) return; wp = null; stop();
            // clean notes, but every extra slip also counts: six wrong keys on one note is not "nearly perfect"
            const acc = Math.min(r.accuracy, r.groups / Math.max(1, r.groups + r.errors * 0.5));
            judge(acc, memory ? 0.9 : 0.85, r.errors ? `${r.errors} slip${r.errors > 1 ? 's' : ''}.` : 'Not one slip.');
          } });
        wp.start();
        return;
      }
      // steady runs: the Player keeps time, every expected note is scored by timing
      const f = s === 'steady' ? 0.7 : s === 'join' ? 0.75 : WSTEPS.find((x) => x.id === s).f;
      const need = s === 'steady' || s === 'join' ? 0.85 : WSTEPS.find((x) => x.id === s).pass;
      pl = new SH.song.Player(p, { tempo: pct(f), metronome: true, countIn: 1, sound: { R: !hands.includes('R'), L: !hands.includes('L') } });
      roll.setNotes(p.notes, p.bars); roll.follow(() => (pl && pl.playing ? pl.position() : 0));
      const expect = p.notes.filter((n) => hands.includes(n.hand)).map((n) => ({ n, hit: false }));
      let extra = 0;
      pl.on('note', (n, when, dur) => {
        const ms = Math.max(0, (when - A.now()) * 1000);
        if (!hands.includes(n.hand)) setTimeout(() => alive && kb.demo(n.midi, dur * 0.95, n.hand), ms);
        else setTimeout(() => { if (!alive) return; kb.show([{ midi: n.midi, finger: n.finger, hand: n.hand, cls: 'next' }], { center: false }); setTimeout(() => { const el = kb.keys.get(n.midi); if (el) el.classList.remove('next'); }, dur * 900); }, ms);
      });
      along = SH.input.on('on', (m) => {
        if (!pl) return;
        const now = A.now(), spq = pl.spq();
        let best = null, bd = 1e9;
        expect.forEach((e) => { if (e.hit || e.n.midi !== m) return; const d = Math.abs(pl.timeAt(e.n.t) - now); if (d < bd) { bd = d; best = e; } });
        if (best && bd < Math.max(0.16, spq * 0.3)) { best.hit = true; kb.flash(m, 'good'); roll.hit.add(best.n); } else { extra++; kb.flash(m, 'bad'); }
        $('.mresult').textContent = `${expect.filter((e) => e.hit).length} / ${expect.length} in time`;
      });
      pl.on('end', () => {
        if (!alive) return;
        const hit = expect.filter((e) => e.hit).length, acc = Math.max(0, hit - extra * 0.5) / Math.max(1, expect.length);
        pl = null; stop();
        if (s === 'w100') { rec.best = Math.max(rec.best || 0, Math.round(acc * 100)); rec.plays = (rec.plays || 0) + 1; rec.last = U.today(); if (SH.coach) SH.coach.reviewSong(id, acc); }
        judge(acc, need, `${hit} of ${expect.length} notes in time.`);
      });
      $('.mresult').textContent = 'One bar to count you in…';
      pl.play(0);
    }
    function judge(acc, need, detail) {
      const n = Math.round(acc * 100);
      if (SH.coach) SH.coach.skill('repertoire', acc, 2);
      if (acc >= need - 1e-9) pass(acc, `${n}%. ${detail}`);
      else {
        const tip = acc >= need - 0.15 ? 'Nearly there. Once more, a little more carefully.' : M.cur.s === 'steady' || M.cur.p === 'w' ? 'Go back to “Together”, where the music waits, then try the steady run again.' : 'Slow down and look ahead before each note. Once more.';
        $('.mresult').innerHTML = `<b>${n}%</b> ${esc(detail)} ${esc(tip)}`;
        SH.voice.say(`${n} percent. ${tip}`);
      }
    }
    function pass(acc, msg) {
      const c = M.cur, list = c.p === 'w' ? M.whole : passed(c.p);
      if (!list.includes(c.s)) list.push(c.s);
      if (c.s !== 'listen') U.addTalents(acc >= 0.98 ? 3 : 2);
      // what next?
      let nextText = '';
      const steps = c.p === 'w' ? WSTEPS : allSteps(c.p);
      const nx = steps.find((x) => !list.includes(x.id));
      if (nx) { c.s = nx.id; nextText = `Next: ${c.p === 'w' ? nx.name.replace(/^The whole/, 'the whole') : nx.short.toLowerCase()}.`; }
      else if (c.p !== 'w') {
        const np = PH.findIndex((_, i) => !phraseDone(i));
        if (np >= 0) { M.cur = { p: np, s: allSteps(np)[0].id }; nextText = satb ? `Line ${c.p + 1} is yours. On to line ${np + 1}.` : `Phrase ${c.p + 1} is yours. On to phrase ${np + 1}.`; }
        else { M.cur = { p: 'w', s: WSTEPS.find((x) => !M.whole.includes(x.id)) ? WSTEPS.find((x) => !M.whole.includes(x.id)).id : 'w70' }; nextText = 'Every phrase is learned. Now the whole hymn.'; }
      } else {
        M.done = M.done || U.today();
        nextText = 'You have mastered this hymn. Play it for someone this week — your family, your church, or the Lord alone.';
        U.toast(`${song.title}: mastered`, 'good');
      }
      save();
      const say = c.s === 'listen' && !msg.match(/^\d/) ? msg : `${msg} ${nextText}`;
      render();
      $('.mresult').innerHTML = `<b>${esc(msg)}</b> ${esc(nextText)}`;
      SH.voice.say(say.replace(/(\d+)%/g, '$1 percent'));
    }

    root.addEventListener('click', (e) => {
      const ph = e.target.closest('.mph');
      if (ph) { stop(); const p = ph.dataset.p === 'w' ? 'w' : +ph.dataset.p; const steps = p === 'w' ? WSTEPS : allSteps(p); const list = p === 'w' ? M.whole : passed(p); M.cur = { p, s: (steps.find((x) => !list.includes(x.id)) || steps[0]).id }; save(); render(); return; }
      const sp = e.target.closest('.msteps [data-s]');
      if (sp) { stop(); M.cur.s = sp.dataset.s; save(); render(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'go') go();
      if (a.dataset.a === 'hear') { if (pl) stop(); else hear(); }
      if (a.dataset.a === 'next') {
        stop();
        const steps = M.cur.p === 'w' ? WSTEPS : allSteps(M.cur.p);
        const k = steps.findIndex((x) => x.id === M.cur.s);
        if (M.cur.s === 'listen') { pass(1, 'Good.'); return; }
        if (k < steps.length - 1) M.cur.s = steps[k + 1].id;
        else if (M.cur.p !== 'w') M.cur = M.cur.p + 1 < PH.length ? { p: M.cur.p + 1, s: 'listen' } : { p: 'w', s: 'w70' };
        save(); render();
      }
      if (a.dataset.a === 'reset') {
        U.dialog('Start afresh?', `<p>This clears your step-by-step progress on “${esc(song.title)}”. Your best score stays.</p>`, [{ label: 'Keep my progress', value: false }, { label: 'Start afresh', value: true, primary: true }])
          .then((ok) => { if (!ok || !alive) return; M.ph = {}; M.whole = []; M.cur = { p: 0, s: 'listen' }; delete M.done; save(); render(); });
      }
    });
    root.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.msteps [data-s]')) { e.preventDefault(); e.target.click(); } });
    root.addEventListener('change', (e) => { if (e.target.id === 'macc') { M.acc = e.target.value === 'drone' ? 'drone' : +e.target.value; M.ph = {}; M.whole = []; M.cur = { p: 0, s: 'listen' }; save(); build(); } });
    build();
    SH.mastery.current = { get pl() { return pl; }, get wp() { return wp; }, get state() { return M; }, get phrases() { return PH; }, piece };
    return () => { alive = false; stop(); roll.destroy(); kb.destroy(); SH.mastery.current = null; };
  }

  // a short summary for the studio and the coach
  function status(id) {
    const s = U.song(id), m = (P.songs[id] || {}).master;
    if (!s || !m) return null;
    const phrasesDone = Object.values(m.ph || {}).filter((x) => x.length).length;
    return { done: !!m.done, phrasesStarted: phrasesDone, whole: (m.whole || []).length };
  }

  SH.mastery = { page, phrases, slice, status };
})();
