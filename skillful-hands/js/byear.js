/* Skillful Hands — hymns by ear. Many church musicians, in India and everywhere, learn hymns by ear
   before they ever read them. Here the learner hears one phrase of a real hymn, is given only the
   first note, and finds the rest with the ear: no lights, no notes on the screen. The harmony plays
   underneath as each right note is found. After two wrong notes the right key is shown. */
(function () {
  const SH = window.SH, U = SH.ui, T = SH.T, P = SH.progress, A = SH.audio, esc = U.esc;
  const EPS = 1e-6;
  const store = () => (P.byear = P.byear || {});
  const isMel = (n) => n.part === 'M' || n.part === 'S';

  function candidates() {
    const played = (id) => (P.songs[id] ? 1 : 0);
    return U.allSongs().filter((s) => (s.rh || s.parts) && s.category !== 'exercise' && (s.verses || []).length)
      .sort((a, b) => played(b.id) - played(a.id) || (a.level ?? 9) - (b.level ?? 9));
  }

  function list(root) {
    const st = store();
    const songs = candidates();
    root.innerHTML = `<section class="band"><div class="wrap">
        <p class="crumb"><a href="#practice">${U.icon.back} Practice room</a></p>
        <h1>Hymns by ear</h1>
        <p class="sub">Hear a phrase of a hymn, then find it on the keys with your ear alone. You are given only the first note. As you find each right note, the harmony sounds beneath it. This is how many church musicians learned to play, and it trains the ear faster than anything else.</p>
      </div></section>
      <section class="wrap">
        <div class="card prose"><h2>How to find a tune by ear</h2><ul>
          <li><b>Sing it first.</b> If you can sing it, you can find it. Hum the phrase after you hear it.</li>
          <li><b>Up or down? Step or leap?</b> For each next note, ask: does the tune go up or down, and by a step (the next key) or a leap?</li>
          <li><b>Most hymn tunes move by step.</b> Try the next-door white key first; in keys with sharps or flats, try the black key too.</li>
          <li><b>Leaps usually land on notes of the chord</b>: the 1st, 3rd and 5th notes of the scale.</li>
          <li><b>Wrong notes are friends.</b> Each one tells you which way to go.</li>
        </ul></div>
        <h2>Choose a hymn</h2>
        <p class="muted">Hymns you have played are first: a tune you know is the best place to start.</p>
        <div class="songgrid">${songs.map((s) => { const r = st[s.id]; return `<a class="songcard" href="#byear-${esc(s.id)}"><span class="lvl">Level ${s.level ?? '–'}</span><b>${esc(s.title)}</b>${s.titleNative && s.titleNative !== s.title ? `<span class="native" lang="${esc(s.lang)}">${esc(s.titleNative)}</span>` : ''}<span class="meta">${esc(T.pretty(s.key))} · ${esc(s.time)}${r ? ` · ${r.done ? 'learned by ear ' + U.icon.star : (r.ph || []).length + ' phrase' + ((r.ph || []).length === 1 ? '' : 's') + ' found'}` : ''}</span></a>`; }).join('')}</div>
      </section>`;
    return () => {};
  }

  function page(root, id) {
    const song = U.song(id);
    if (!song) { root.innerHTML = '<section class="wrap"><h1>Song not found</h1><p><a href="#byear">Back</a></p></section>'; return () => {}; }
    const st = store(), rec = (st[id] = st[id] || { ph: [] });
    const tr = rec.tr ?? (((P.songs[id] || {}).prefs || {}).tr || 0);
    const hasLH = !!(song.lh || song.parts || /@L/.test(song.rh || ''));
    const parsed = SH.song.parse(song, { acc: hasLH ? 0 : 1, transpose: tr });
    const PH = SH.mastery.phrases(parsed);
    let cur = Math.min(PH.length, rec.ph.length ? Math.max(...rec.ph) + 1 : 0), wp = null, pl = null, alive = true, tries = 0;
    root.innerHTML = `<section class="band slim"><div class="wrap">
        <p class="crumb"><a href="#byear">${U.icon.back} Hymns by ear</a></p>
        <h1>${esc(song.title)}, by ear</h1>
        <p class="sub">${PH.length} phrases. Listen, sing, then find it. <label class="bkey">Key <select data-a="key">${[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((k) => { const kk = T.transposeKey(song.key, k); return `<option value="${k}"${k === tr ? ' selected' : ''}>${esc(T.pretty(kk.replace(/m$/, ' minor')))}${k === 0 ? ' (as written)' : ''}</option>`; }).join('')}</select></label></p>
      </div></section>
      <section class="wrap">
        <div class="mmap byearmap"></div>
        <div class="card mstage">
          <h2 class="btitle"></h2>
          <p class="btext"></p>
          <p class="mwords" hidden></p>
          <div class="row">
            <button class="btn primary big" data-a="hear">${U.icon.play} Hear the phrase</button>
            <button class="btn" data-a="go">${U.icon.ear} Find it on the keys</button>
            <button class="btn ghost" data-a="first">Play the first note</button>
          </div>
          <p class="mresult" aria-live="polite"></p>
        </div>
      </section>
      <section class="wrap-wide"><div class="kbh bkb"></div></section>`;
    const $ = (s) => root.querySelector(s);
    const kb = new SH.Keyboard($('.bkb'), { labels: SH.prefs.labels });
    const ms = parsed.notes.map((n) => n.midi); if (ms.length) kb.center(Math.min(...ms), Math.max(...ms));
    const whole = () => cur >= PH.length;
    const piece = () => (whole() ? parsed : SH.mastery.slice(parsed, PH[cur].a, PH[cur].b));
    const firstNote = () => piece().notes.filter(isMel).sort((a, b) => a.t - b.t)[0];
    const nm = (m) => T.pretty(T.spellInKey(m, parsed.key).name.replace(/-?\d+$/, ''));

    function render() {
      $('.byearmap').innerHTML = PH.map((ph, i) => `<button class="mph${i === cur ? ' cur' : ''}${rec.ph.includes(i) ? ' done' : ''}" data-p="${i}"><span class="mphn">${rec.ph.includes(i) ? U.icon.check : i + 1}</span><span class="mpht"><b>Phrase ${i + 1}</b><small>${ph.words ? '“' + esc(ph.words.length > 30 ? ph.words.slice(0, 28) + '…' : ph.words) + '”' : 'Bars ' + ph.from + '–' + ph.to}</small></span></button>`).join('')
        + `<button class="mph whole${whole() ? ' cur' : ''}${rec.done ? ' done' : ''}" data-p="w"><span class="mphn">${rec.done ? U.icon.star : U.icon.note}</span><span class="mpht"><b>The whole tune</b><small>Every phrase, by ear</small></span></button>`;
      const f = firstNote();
      $('.btitle').textContent = whole() ? 'The whole tune, by ear' : `Phrase ${cur + 1}`;
      $('[data-a="hear"]').innerHTML = `${U.icon.play} Hear ${whole() ? 'the whole tune' : 'the phrase'}`;
      $('.btext').innerHTML = whole()
        ? `Now the whole melody from beginning to end, by ear. It starts on <b>${esc(nm(f.midi))}</b>. Hear it once more if you like, then play.`
        : `Listen to phrase ${cur + 1} and sing it back. It starts on <b>${esc(nm(f.midi))}</b>${cur > 0 ? ' (where the last phrase left off, or close by)' : ''}. Then find it on the keys: nothing lights up until you have tried twice.`;
      const w = whole() ? '' : PH[cur].words;
      $('.mwords').hidden = !w; $('.mwords').textContent = w ? '“' + w + '”' : '';
      $('.mresult').textContent = '';
    }
    function stop() {
      if (wp) { wp.stop(); wp = null; }
      if (pl) { pl.stop(); pl = null; }
      kb.clear();
      $('[data-a="go"]').innerHTML = `${U.icon.ear} Find it on the keys`;
    }
    function hear() {
      stop(); A.unlock();
      const p = piece();
      pl = new SH.song.Player(p, { tempo: Math.round((song.tempo || 80) * 0.85) });
      pl.on('note', (n, when, dur) => { if (isMel(n)) setTimeout(() => alive && kb.demo(n.midi, dur * 0.9, n.hand), Math.max(0, (when - A.now()) * 1000)); });
      pl.on('end', () => { if (alive) pl = null; });
      pl.play(0);
    }
    function go() {
      if (wp) { stop(); return; }
      stop(); A.unlock(); tries++;
      const p = piece(), f = firstNote();
      const mel = p.notes.filter(isMel);
      const hand = mel[0] ? mel[0].hand : 'R';
      $('.mresult').textContent = `It starts on ${nm(f.midi)}. Take your time.`;
      kb.flash(f.midi, 'good', 900);
      wp = new SH.WaitPlayer(p, { hands: [hand], parts: [mel[0] ? mel[0].part : 'M'], kb, tempo: Math.round((song.tempo || 80) * 0.8), hideTargets: true, revealAfter: 2,
        onDone: (r) => {
          if (!alive) return; wp = null; stop();
          const acc = Math.min(r.accuracy, r.groups / Math.max(1, r.groups + r.errors * 0.5));
          const n = Math.round(acc * 100);
          if (SH.coach) SH.coach.skill('ear', acc, 2);
          if (acc >= 0.7) {
            U.addTalents(acc >= 0.95 ? 3 : 2);
            if (whole()) { rec.done = U.today(); rec.keys = [...new Set((rec.keys || []).concat(parsed.key))]; U.toast(`${song.title}: learned by ear`, 'good'); }
            else { if (!rec.ph.includes(cur)) rec.ph.push(cur); cur++; tries = 0; }
            U.saveProgress();
            const nk = (rec.keys || []).length;
            const msg = whole() && rec.done ? `${n}%. You can play “${song.title}” by ear${nk > 1 ? ` in ${nk} keys` : ''}. ${nk >= 3 ? 'A church musician can now ask you for it in any key.' : 'Now choose another key at the top and find it there: the ear does not care which key it is in.'}` : `${n}%. ${r.errors ? r.errors + ' wrong note' + (r.errors > 1 ? 's' : '') + ' on the way: that is how the ear learns.' : 'Not one wrong note!'} ${cur < PH.length ? 'On to phrase ' + (cur + 1) + '.' : 'Now the whole tune.'}`;
            render(); $('.mresult').innerHTML = `<b>${esc(msg)}</b>`; SH.voice.say(msg.replace(/(\d+)%/, '$1 percent'));
          } else {
            const msg = `${n}%. Listen again and sing it before you play. ${tries >= 2 ? 'Sing it slowly, one note at a time, and ask: up or down? step or leap?' : ''}`;
            $('.mresult').innerHTML = `<b>${esc(msg)}</b>`; SH.voice.say(msg.replace(/(\d+)%/, '$1 percent'));
          }
        } });
      wp.start();
      $('[data-a="go"]').innerHTML = `${U.icon.stop} Stop`;
    }
    root.addEventListener('change', (e) => {
      if (e.target.dataset.a === 'key') { stop(); rec.tr = +e.target.value; rec.ph = []; U.saveProgress(); SH.app.reload(); }
    });
    root.addEventListener('click', (e) => {
      const ph = e.target.closest('.mph'); if (ph) { stop(); cur = ph.dataset.p === 'w' ? PH.length : +ph.dataset.p; tries = 0; render(); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'hear') hear();
      if (a.dataset.a === 'go') go();
      if (a.dataset.a === 'first') { A.unlock(); const f = firstNote(); kb.demo(f.midi, 0.9, f.hand); SH.audio.play(f.midi, 0.9, 80); }
    });
    kb.setLabels(SH.prefs.labels, { tonicPc: T.parsePc(parsed.key.replace(/m$/, '')), key: parsed.key });
    render();
    SH.byear.current = { get wp() { return wp; }, get cur() { return cur; }, phrases: PH, piece };
    return () => { alive = false; stop(); kb.destroy(); SH.byear.current = null; };
  }

  SH.byear = { list, page };
})();
