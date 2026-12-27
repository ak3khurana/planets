/* Skillful Hands — the Hymn Studio: library of hymns and songs, and a player with
   listen / learn (waits for you) / play-along modes, falling notes, hymnal-style sheet music,
   accompaniment levels, four-part harmony, taal and drum grooves, transpose, tempo, loops. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const U = SH.ui, T = SH.T, P = SH.progress, A = SH.audio;
  const esc = U.esc;
  const LANG = { en: 'English', hi: 'Hindi', te: 'Telugu', kn: 'Kannada', pa: 'Punjabi', de: 'German' };
  const CAT = { hymn: 'Great hymns', gospel: 'Gospel songs', spiritual: 'Spirituals', carol: 'Carols', psalm: 'Psalms', classic: 'Sacred classics', satb: 'Four-part chorales', indian: 'Indian worship', kids: 'First songs', scripture: 'Scripture songs', exercise: 'Exercises', mine: 'My songs' };
  const SEASON = { advent: 'Advent', christmas: 'Christmas', lent: 'Lent & Passion', palm: 'Palm Sunday', easter: 'Easter', pentecost: 'Pentecost', harvest: 'Harvest & thanksgiving' };

  // ---------- library ----------
  function library(root, state = {}) {
    const f = Object.assign({ q: '', cat: '', lang: '', season: '' }, state);
    root.innerHTML = `<section class="band"><div class="wrap">
        <h1>Hymns &amp; songs</h1>
        <p class="sub">Every song teaches with fingers, falling notes and sheet music. Choose how much to play: right hand, left hand or both, from one finger up to full four-part harmony.</p>
      </div></section>
      <section class="wrap">
        <div class="filters">
          <input type="search" id="songq" placeholder="Search title, tune or language" value="${esc(f.q)}" aria-label="Search songs">
          <div class="chips" data-k="cat"><button data-v="">All</button>${Object.entries(CAT).map(([k, v]) => `<button data-v="${k}">${v}</button>`).join('')}</div>
          <div class="chips" data-k="season"><button data-v="">Any season</button>${Object.entries(SEASON).map(([k, v]) => `<button data-v="${k}">${v}</button>`).join('')}</div>
          <div class="chips" data-k="lang"><button data-v="">Every language</button>${['en', 'hi', 'te', 'kn', 'pa'].map((k) => `<button data-v="${k}">${LANG[k]}</button>`).join('')}</div>
        </div>
        <a class="chbanner" href="#chorales"><b>The Chorale Book</b><span>Bach’s four-part hymns through the Christian year, learned voice by voice: tune, bass, then all four.</span></a>
        <p class="muted small songcount"></p>
        <div class="songgrid"></div>
        <div class="addown"><h2>Add a song from your own hymnbook</h2><p>Type the melody in letters (C D E…) or sargam (S R G m P D N), the way many Indian hymnbooks print it, and the app will finger it, harmonise it and teach it to you.</p><a class="btn primary" href="#mysong">Add your own song</a></div>
      </section>`;
    const grid = root.querySelector('.songgrid');
    const render = () => {
      root.querySelectorAll('.chips').forEach((c) => c.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === f[c.dataset.k])));
      const q = f.q.toLowerCase();
      const list = U.allSongs().filter((s) => (!f.cat || (s.category || 'mine') === f.cat || (f.cat === 'carol' && s.season === 'christmas')) && (!f.lang || s.lang === f.lang)
        && (!f.season || s.season === f.season || (f.season === 'lent' && s.season === 'palm'))
        && (!q || [s.title, s.titleNative, s.tune, LANG[s.lang], s.category, s.credits, s.story].join(' ').toLowerCase().includes(q)))
        .sort((a, b) => (a.level ?? 9) - (b.level ?? 9));
      grid.innerHTML = list.map((s) => `<a class="songcard" href="#song-${esc(s.id)}">
          <span class="lvl">Level ${s.level ?? '–'}</span>
          <b>${esc(s.title)}</b>${s.titleNative && s.titleNative !== s.title ? `<span class="native" lang="${esc(s.lang)}">${esc(s.titleNative)}</span>` : ''}
          <span class="meta">${esc(CAT[s.category] || '')} · ${esc(T.pretty(s.key))} · ${esc(s.time)}${s.lang !== 'en' ? ' · ' + esc(LANG[s.lang] || '') : ''}${s.parts ? ' · SATB' : ''}${s.raga ? ' · Raag ' + esc(s.raga) : ''}</span>
          ${P.songs[s.id] ? `<span class="best">${U.icon.star} ${P.songs[s.id].best || 0}%</span>` : ''}
        </a>`).join('') || '<p class="muted">No songs match.</p>';
      root.querySelector('.songcount').textContent = `${list.length} song${list.length === 1 ? '' : 's'}`;
      SH.app.remember({ lib: f });
    };
    root.addEventListener('click', (e) => { const b = e.target.closest('.chips button'); if (!b) return; f[b.closest('.chips').dataset.k] = b.dataset.v; render(); });
    root.querySelector('#songq').addEventListener('input', (e) => { f.q = e.target.value; render(); });
    render();
    return () => {};
  }

  // ---------- player ----------
  function player(root, id, state = {}) {
    const song = U.song(id);
    if (!song) { root.innerHTML = '<section class="wrap"><h1>Song not found</h1><p><a href="#studio">Back to the library</a></p></section>'; return () => {}; }
    const hasLH = !!(song.lh || song.parts || /@L/.test(song.rh || ''));
    const prefs = Object.assign({ mode: 'listen', hands: song.melodyHand === 'L' ? 'L' : 'R', acc: song.parts ? 0 : (song.defaultAcc ?? (hasLH ? 0 : 3)), tempo: 100, tr: 0, view: 'notes', metro: false, countIn: true, style: song.taal || '', voice: 'piano', loopOn: false, loop: [1, 4], verse: 0, fingers: true }, (P.songs[id] || {}).prefs || {}, state);
    const meter = SH.song.meterInfo(song.time);
    root.innerHTML = `<section class="songtop wrap">
        <p class="crumb"><a href="#studio">Hymns &amp; songs</a></p>
        <h1>${esc(song.title)}</h1>
        ${song.titleNative && song.titleNative !== song.title ? `<p class="native big" lang="${esc(song.lang)}">${esc(song.titleNative)}</p>` : ''}
        <p class="meta"><span class="keyname"></span> · ${esc(song.time)}${(song.verses || []).length ? ' · ' + esc(LANG[song.lang] || '') : ''}${song.tune ? ' · Tune: ' + esc(song.tune) : ''}</p>
      </section>
      <section class="wrap-wide stage">
        <div class="toolbar" role="toolbar" aria-label="Player controls">
          <div class="seg" data-k="mode" role="group" aria-label="Mode"><button data-v="listen">Listen</button><button data-v="wait">Learn</button><button data-v="along">Play along</button></div>
          <div class="seg" data-k="hands" role="group" aria-label="Hands"><button data-v="R">Right</button><button data-v="L">Left</button><button data-v="both">Both</button></div>
          <button class="btn primary big" data-a="play">${U.icon.play} Play</button>
          <button class="btn" data-a="stop" aria-label="Stop">${U.icon.stop}</button>
          <div class="seg" data-k="view" role="group" aria-label="View"><button data-v="notes">Falling notes</button><button data-v="sheet">Sheet music</button><button data-v="words">Words</button></div>
        </div>
        <details class="moreopts"${matchMedia('(max-width: 760px)').matches ? '' : ' open'}><summary>Tempo, key, accompaniment, rhythm &amp; sound</summary>
        <div class="toolbar tb2">
          <label>Tempo <input type="range" id="tempo" min="40" max="130" step="5" value="${prefs.tempo}"><output></output></label>
          <label>Key <button class="mini" data-a="tr-">−</button><output id="trout"></output><button class="mini" data-a="tr+">+</button></label>
          <label>Accompaniment <select id="acc" ${hasLH ? 'disabled' : ''}>${SH.song.ACC_OPTIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
          <label>Rhythm <select id="style"><option value="">None</option>${Object.entries(A.STYLES).map(([k, s]) => `<option value="${k}">${esc(s.name)}</option>`).join('')}</select></label>
          <label>Sound <select id="voice"><option value="piano">Grand piano</option><option value="organ">Church organ</option><option value="harmonium">Harmonium</option><option value="strings">Strings</option><option value="epiano">Electric piano</option></select></label>
          <label class="tog" title="Roman numerals under the music: I, IV, V7 …"><input type="checkbox" id="romans" ${prefs.romans ? 'checked' : ''}> Harmony (I–IV–V)</label>
          <label class="tog"><input type="checkbox" id="metro" ${prefs.metro ? 'checked' : ''}> Metronome</label>
          <label class="tog"><input type="checkbox" id="countin" ${prefs.countIn ? 'checked' : ''}> Count-in</label>
          <label class="tog"><input type="checkbox" id="loopon" ${prefs.loopOn ? 'checked' : ''}> Loop bars <input type="number" id="loopa" min="1" value="${prefs.loop[0]}"> – <input type="number" id="loopb" min="1" value="${prefs.loop[1]}"></label>
        </div>
        </details>
        <div class="display">
          <div class="sheet" hidden></div>
          <div class="words" hidden></div>
          <div class="nowline"><span class="chordnow"></span><span class="lyricnow"></span><span class="score muted"></span></div>
        </div>
        <div class="kbh songkb"></div>
      </section>
      <section class="wrap songinfo">
        <div class="cols">
          <div>
            <h2>About this song</h2>
            ${song.scripture ? `<blockquote class="verse small">${esc(song.scripture.text)}<cite>${esc(song.scripture.ref)}</cite></blockquote>` : ''}
            ${song.notes ? `<p><b>At the keyboard:</b> ${esc(song.notes)}</p>` : ''}
            ${song.story ? `<p><b>The story:</b> ${esc(song.story)}</p>` : ''}
            ${song.tune ? `<p class="muted small">Tune: ${esc(song.tune)}</p>` : ''}
            ${song.meaning ? `<p><b>Meaning:</b> ${esc(song.meaning)}</p>` : ''}
            ${song.raga ? ragaBox(song.raga) : ''}
            <p class="muted small">${esc(song.credits || '')}</p>
          </div>
          <div>
            <h2>How to learn it</h2>
            <a class="btn primary masterbtn" href="#master-${esc(id)}">${U.icon.hand} ${(P.songs[id] || {}).master ? ((P.songs[id].master.done ? 'Mastered · ' : 'Continue · ') + 'step by step with Teacher Asaph') : 'Learn it step by step with Teacher Asaph'}</a>
            <p class="muted small">Phrase by phrase, each hand, then together, then steady, then the tempo ladder and from memory. <a href="#byear-${esc(id)}">Or learn the tune by ear →</a> Or follow these steps yourself:</p>
            <ol class="howto">
              <li><b>Listen</b> two or three times. Sing along with the words.</li>
              <li><b>Learn</b> the right hand alone. The music waits until you find each note, and the finger numbers show which finger to use.</li>
              <li><b>Learn</b> the left hand alone, then both hands together, slowly.</li>
              <li><b>Loop</b> any hard bars. Practise them five times perfectly before you go on.</li>
              <li><b>Play along</b> at 60%, then 80%, then full tempo. Add accompaniment levels as you grow.</li>
              <li>Play it for someone: your family, your church, or the Lord alone.</li>
            </ol>
          </div>
        </div>
      </section>`;
    const $ = (s) => root.querySelector(s);
    const kb = new SH.Keyboard($('.songkb'), { roll: true, labels: SH.prefs.labels });
    const roll = new SH.Roll(kb, { beatsVisible: 6 });
    kb.host.classList.add('rolling', 'tall');
    $('#acc').value = String(prefs.acc); $('#style').value = prefs.style; $('#voice').value = prefs.voice;
    let parsed, sc = null, pl = null, wp = null, styleTick = null, along = null, alive = true;
    const save = () => { P.songs[id] = Object.assign(P.songs[id] || {}, { prefs }); U.saveProgress(); };

    const rebuild = () => {
      stopAll();
      parsed = SH.song.parse(song, { acc: prefs.acc === 'satb' || prefs.acc === 'drone' ? prefs.acc : +prefs.acc, transpose: prefs.tr });
      $('.keyname').textContent = 'Key of ' + T.pretty(parsed.key) + (prefs.tr ? ` (written in ${T.pretty(song.key)})` : '');
      $('#trout').textContent = (prefs.tr > 0 ? '+' : '') + prefs.tr;
      $('#tempo').nextElementSibling.textContent = Math.round((song.tempo || 80) * prefs.tempo / 100) + ' bpm';
      kb.setLabels(SH.prefs.labels, { tonicPc: T.parsePc(parsed.key.replace(/m$/, '')), key: parsed.key });
      roll.setNotes(parsed.notes, parsed.bars);
      roll.beat = -1; roll.follow(() => (pl && pl.playing ? pl.position() : wp ? wp.pos : 0));
      renderView();
      root.querySelectorAll('.seg').forEach((s) => s.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(prefs[s.dataset.k]) === b.dataset.v)));
      const ms = parsed.notes.map((n) => n.midi); if (ms.length) kb.center(Math.min(...ms), Math.max(...ms));
      save();
    };
    function renderView() {
      const sheet = $('.sheet'), words = $('.words');
      sheet.hidden = prefs.view !== 'sheet'; words.hidden = prefs.view !== 'words';
      kb.host.classList.toggle('rolling', prefs.view === 'notes');
      if (prefs.view === 'sheet') {
        sc = SH.staff.score(sheet, parsed, { width: Math.min(sheet.clientWidth || 900, 1100), fingers: prefs.fingers, romans: prefs.romans, scroller: sheet, g: (sheet.clientWidth || 900) < 560 ? 7 : 8.5 });
      } else sc = null;
      if (prefs.view === 'words') {
        const verses = (song.verses || []).map((v, i) => `<div class="verse"><span class="vn">${i + 1}</span><p>${esc(v.replace(/-(?=\S)/g, '').replace(/\s_\s|_/g, ' ').replace(/\s+/g, ' '))}</p></div>`).join('');
        const more = (song.moreVerses || []).map((v, i) => `<div class="verse"><span class="vn">${(song.verses || []).length + i + 1}</span><p>${esc(v)}</p></div>`).join('');
        words.innerHTML = `${verses}${more}${song.english ? `<h3>English</h3>${[].concat(song.english).map((v) => `<p>${esc(v)}</p>`).join('')}` : ''}${song.native ? `<h3>${esc(LANG[song.lang] || '')} script</h3><p class="native" lang="${esc(song.lang)}">${esc(song.native)}</p>` : ''}${song.meaning ? `<p class="muted">${esc(song.meaning)}</p>` : ''}`;
      }
    }
    const handsList = () => (prefs.hands === 'both' ? ['R', 'L'] : [prefs.hands]);
    const tempo = () => Math.round((song.tempo || 80) * prefs.tempo / 100);
    const loopRange = () => {
      if (!prefs.loopOn) return null;
      const a = Math.max(1, +prefs.loop[0] || 1), b = Math.max(a, +prefs.loop[1] || a);
      return SH.barRange(parsed, [a, b]);
    };
    function stopAll() {
      if (pl) { pl.stop(); pl = null; }
      if (wp) { wp.stop(); wp = null; kb.host.classList.toggle('rolling', prefs.view === 'notes'); }
      if (styleTick) { A.removeTicker(styleTick); styleTick = null; }
      if (along) { along.off(); along = null; }
      if (sc) sc.hide();
      kb.clear();
      $('[data-a="play"]').innerHTML = U.icon.play + ' Play';
      $('.lyricnow').textContent = ''; $('.chordnow').textContent = '';
    }
    const lyricAt = (t) => { const v = parsed.lyrics[prefs.verse] || parsed.lyrics[0] || []; return v.find((x) => x.t <= t + 1e-6 && t < x.end - 1e-6); };
    const chordAt = (t) => parsed.chords.find((c) => c.t <= t + 1e-6 && t < c.t + c.d - 1e-6);
    let lastShown = -1;
    const nowLine = (t) => {
      if (Math.abs(t - lastShown) < 0.02) return; lastShown = t;
      const s = lyricAt(t), c = chordAt(t);
      $('.lyricnow').textContent = s ? s.text + (s.hy ? '-' : '') : '';
      $('.chordnow').textContent = c && c.sym !== 'N' ? T.pretty(c.sym) : '';
      if (sc) sc.at(t);
    };
    let rafId = 0;
    const tickUI = () => { rafId = requestAnimationFrame(tickUI); const t = pl && pl.playing ? pl.position() : wp ? wp.pos : null; if (t != null) nowLine(t); };
    rafId = requestAnimationFrame(tickUI);

    function startStyle() {
      if (!prefs.style || !pl) return;
      const st = A.STYLES[prefs.style];
      pl.on('beat', (b, when) => {
        const idx = Math.round((b - parsed.pickup) / parsed.meter.pulse);
        if (b < pl.pos - 1e-6) return; // not during count-in
        const spp = pl.spq() * parsed.meter.pulse;
        for (let k = 0; k < st.sub; k++) A.playStep(prefs.style, ((idx % st.beats) + st.beats) % st.beats * st.sub + k, when + k * spp / st.sub, 0.8);
      });
    }
    function play() {
      SH.audio.unlock();
      A.voice = prefs.voice;
      if ((pl && pl.playing) || wp) { stopAll(); return; }
      const lr = loopRange();
      $('[data-a="play"]').innerHTML = U.icon.pause + ' Stop';
      if (prefs.mode === 'wait') {
        wp = new SH.WaitPlayer(parsed, { hands: handsList(), kb, roll, from: lr ? lr[0] : 0, to: lr ? lr[1] : parsed.length, tempo: tempo(),
          onDone: (r) => {
            const acc = Math.round(100 * r.notes / Math.max(1, r.notes + r.errors));
            $('.score').textContent = `${r.notes} notes · ${r.errors} slips · ${acc}%`;
            record(acc, true); wp = null; $('[data-a="play"]').innerHTML = U.icon.play + ' Play';
            if (prefs.loopOn) setTimeout(() => alive && play(), 900);
            else SH.voice.say(r.errors === 0 ? 'Perfect! Not one slip.' : `Well done. ${r.errors} slips. Try once more.`);
          } });
        if (prefs.view !== 'notes') kb.host.classList.remove('rolling');
        wp.start();
        return;
      }
      const mine = handsList();
      pl = new SH.song.Player(parsed, { tempo: tempo(), metronome: prefs.metro, countIn: prefs.countIn ? 1 : 0, loop: lr,
        sound: prefs.mode === 'along' ? { R: !mine.includes('R'), L: !mine.includes('L') } : { R: true, L: true } });
      pl.on('note', (n, when, dur) => {
        const ms = Math.max(0, (when - A.now()) * 1000);
        if (prefs.mode === 'listen' || !mine.includes(n.hand)) setTimeout(() => kb.demo(n.midi, dur * 0.95, n.hand), ms);
        else setTimeout(() => { kb.show([{ midi: n.midi, finger: prefs.fingers ? n.finger : null, hand: n.hand, cls: 'next' }], { center: false }); setTimeout(() => { const el = kb.keys.get(n.midi); if (el) el.classList.remove('next'); }, dur * 900); }, ms);
      });
      pl.on('end', () => { if (!alive) return; if (along) finishAlong(); stopAll(); });
      startStyle();
      if (prefs.mode === 'along') startAlong(mine);
      pl.play(lr ? lr[0] : 0);
    }
    function startAlong(mine) {
      const expect = parsed.notes.filter((n) => mine.includes(n.hand)).map((n) => ({ n, hit: false }));
      let extra = 0;
      const off = SH.input.on('on', (m) => {
        if (!pl) return;
        const now = A.now(), spq = pl.spq();
        let best = null, bd = 1e9;
        expect.forEach((e) => { if (e.hit || e.n.midi !== m) return; const d = Math.abs(pl.timeAt(e.n.t) - now); if (d < bd) { bd = d; best = e; } });
        if (best && bd < Math.max(0.16, spq * 0.3)) { best.hit = true; kb.flash(m, 'good'); roll.hit.add(best.n); }
        else { extra++; kb.flash(m, 'bad'); }
        const done = expect.filter((e) => e.hit).length;
        $('.score').textContent = `${done} / ${expect.length} in time`;
      });
      along = { off, expect, get extra() { return extra; } };
    }
    function finishAlong() {
      const hit = along.expect.filter((e) => e.hit).length, n = along.expect.length;
      const acc = Math.round(100 * Math.max(0, hit - along.extra * 0.5) / Math.max(1, n));
      $('.score').textContent = `${hit} of ${n} notes in time · ${acc}%`;
      record(acc);
      SH.voice.say(acc >= 90 ? 'Excellent! Ready for a faster tempo.' : acc >= 70 ? 'Good. Loop the hard bars and play it again.' : 'Slow the tempo down, and use Learn mode for the hard parts.');
    }
    function record(acc, learnMode) {
      const s = P.songs[id] = P.songs[id] || {};
      s.plays = (s.plays || 0) + 1; s.best = Math.max(s.best || 0, learnMode ? Math.min(acc, 79) : acc); s.last = U.today();
      if (SH.coach) { if (learnMode) SH.coach.skill('repertoire', acc / 100, 3); else SH.coach.reviewSong(id, acc / 100); }
      U.saveProgress(); U.addTalents(acc >= 90 ? 5 : 2, 'song practised');
    }

    root.addEventListener('click', (e) => {
      const sb = e.target.closest('.seg button');
      if (sb) { const k = sb.closest('.seg').dataset.k; prefs[k] = sb.dataset.v; if (k === 'view') { renderView(); root.querySelectorAll('.seg[data-k="view"] button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === prefs.view)); save(); } else rebuild(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'play') play();
      if (a.dataset.a === 'stop') stopAll();
      if (a.dataset.a === 'tr-') { prefs.tr = Math.max(-7, prefs.tr - 1); rebuild(); }
      if (a.dataset.a === 'tr+') { prefs.tr = Math.min(7, prefs.tr + 1); rebuild(); }
    });
    root.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'acc') { prefs.acc = t.value === 'satb' || t.value === 'drone' ? t.value : +t.value; rebuild(); }
      if (t.id === 'style') { prefs.style = t.value; save(); }
      if (t.id === 'voice') { prefs.voice = t.value; A.voice = t.value; save(); }
      if (t.id === 'romans') { prefs.romans = t.checked; if (!t.checked || prefs.view === 'sheet') renderView(); else { prefs.view = 'sheet'; rebuild(); } save(); }
      if (t.id === 'metro') { prefs.metro = t.checked; if (pl) pl.o.metronome = t.checked; save(); }
      if (t.id === 'countin') { prefs.countIn = t.checked; save(); }
      if (t.id === 'loopon' || t.id === 'loopa' || t.id === 'loopb') { prefs.loopOn = $('#loopon').checked; prefs.loop = [+$('#loopa').value || 1, +$('#loopb').value || 1]; save(); }
    });
    $('#tempo').addEventListener('input', (e) => { prefs.tempo = +e.target.value; e.target.nextElementSibling.textContent = tempo() + ' bpm'; if (pl) pl.setTempo(tempo()); if (wp) wp.o.tempo = tempo(); save(); });
    const ro = new ResizeObserver(() => { if (prefs.view === 'sheet' && parsed) renderView(); });
    let lastW = 0;
    const roWrap = new ResizeObserver(() => { const w = $('.display').clientWidth; if (Math.abs(w - lastW) > 40) { lastW = w; if (prefs.view === 'sheet' && parsed) renderView(); } });
    roWrap.observe($('.display'));
    rebuild();
    return () => { alive = false; stopAll(); cancelAnimationFrame(rafId); roWrap.disconnect(); ro.disconnect(); roll.destroy(); kb.destroy(); A.voice = 'piano'; };
  }
  function ragaBox(id) {
    const r = T.RAGAS.find((x) => x.id === id); if (!r) return '';
    const names = r.notes.map((iv) => T.SARGAM_LABEL[iv]);
    return `<div class="raga"><b>Raag ${esc(r.name)}</b><p>${esc(r.mood || '')}</p><p class="sargam">${names.map(esc).join(' · ')} · Sa′</p></div>`;
  }

  // ---------- add your own song ----------
  function mySong(root) {
    root.innerHTML = `<section class="band"><div class="wrap"><h1>Add your own song</h1><p class="sub">Bring any hymn from your church's hymnbook. Type the tune; the app adds fingering, chords and four-part harmony, and teaches it like every other song.</p></div></section>
      <section class="wrap prose">
        <div class="formgrid">
          <label>Title <input id="ms-title" placeholder="e.g. Yeshu Naam" maxlength="80"></label>
          <label>Language <select id="ms-lang"><option value="en">English</option><option value="hi">Hindi</option><option value="te">Telugu</option><option value="kn">Kannada</option><option value="pa">Punjabi</option><option value="ml">Malayalam</option><option value="ta">Tamil</option><option value="mr">Marathi</option><option value="ur">Urdu</option></select></label>
          <label>Notation <select id="ms-mode"><option value="sargam">Sargam (S R G m P D N)</option><option value="letters">Letters (C D E F G A B)</option></select></label>
          <label>Sa / key note <select id="ms-sa">${['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map((k) => `<option value="${k}">${T.pretty(k)}</option>`).join('')}</select></label>
          <label>Time <select id="ms-time"><option>4/4</option><option>3/4</option><option>6/8</option><option>2/4</option><option>12/8</option></select></label>
          <label>Tempo <input id="ms-tempo" type="number" min="40" max="160" value="80"></label>
        </div>
        <label class="full">Melody <textarea id="ms-notes" rows="5" placeholder="Sargam: one beat per word, | between bars.  S R G - | m G R S | P, D, S -&#10;Letters: C4q D4q E4h | F4q E4q D4h"></textarea></label>
        <details><summary>How to type the melody</summary>
          <p><b>Sargam:</b> S R G m P D N are Sa Re Ga Ma Pa Dha Ni. Komal (flat) notes are lower case: r g d n. Tivra Ma is capital M. A comma or dot after a note puts it in the lower octave (P, = low Pa); an apostrophe puts it higher (S' = high Sa). Each space-separated word is one beat: “SR” shares a beat between two notes; “-” holds the note one more beat.</p>
          <p><b>Letters:</b> C D E F G A B with an optional octave (4 = middle) and length: w whole, h half, q quarter, e eighth. Example: C4q D4q E4h. A dot makes it longer by half: G4q.</p>
        </details>
        <label class="full">Chords (optional, one group per bar) <input id="ms-chords" placeholder="C | F C | G C"></label>
        <label class="full">Words (optional; split syllables with -) <textarea id="ms-words" rows="3" placeholder="Ye-shu naam ..."></textarea></label>
        <div class="row"><button class="btn" data-a="hear">${U.icon.play} Hear it</button><button class="btn primary" data-a="save">Save and open</button></div>
        <p class="muted small out"></p>
        <h2>My songs</h2>
        <ul class="mylist">${(P.mine || []).map((s) => `<li><a href="#song-${esc(s.id)}">${esc(s.title)}</a> <button class="mini" data-del="${esc(s.id)}">Remove</button></li>`).join('') || '<li class="muted">None yet.</li>'}</ul>
      </section>`;
    const $ = (s) => root.querySelector(s);
    const build = () => {
      const mode = $('#ms-mode').value, sa = $('#ms-sa').value;
      const saMidi = 60 + T.parsePc(sa) - (T.parsePc(sa) > 6 ? 12 : 0);
      const res = SH.song.importNotation($('#ms-notes').value, { mode, saMidi, flats: T.keyUsesFlats(sa) });
      return {
        id: 'my-' + ($('#ms-title').value || 'song').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '-' + Date.now().toString(36),
        title: $('#ms-title').value || 'My song', lang: $('#ms-lang').value, category: 'mine', level: null, key: sa, time: $('#ms-time').value, tempo: +$('#ms-tempo').value || 80,
        rh: res.rh || res, chords: $('#ms-chords').value.trim() || undefined, verses: $('#ms-words').value.trim() ? [$('#ms-words').value.trim()] : [], credits: 'Added by you.', defaultAcc: 3
      };
    };
    root.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del]');
      if (del) { P.mine = P.mine.filter((s) => s.id !== del.dataset.del); U.saveProgress(); mySong(root); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      let s;
      try { s = build(); SH.song.parse(s, {}); } catch (err) { $('.out').textContent = 'Could not read that melody: ' + err.message; return; }
      if (!s.rh || !String(s.rh).trim()) { $('.out').textContent = 'Type a melody first.'; return; }
      if (a.dataset.a === 'hear') { SH.audio.unlock(); const p = SH.song.parse(s, { acc: s.chords ? 3 : 0 }); new SH.song.Player(p, { tempo: s.tempo }).play(0); $('.out').textContent = 'Melody: ' + s.rh; }
      if (a.dataset.a === 'save') { P.mine.push(s); U.saveProgress(); location.hash = 'song-' + s.id; }
    });
    return () => {};
  }

  SH.studio = { library, player, mySong, LANG, CAT };
})();
