/* Skillful Hands — app shell: routes, home, the journey, the book, options, and boot. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const U = SH.ui, T = SH.T, P = SH.progress;
  const esc = U.esc;

  SH.prefs = Object.assign({ labels: 'letter', autoAdvance: true, theme: '' }, U.load('sh.prefs', {}));
  const app = { state: {} };
  app.savePrefs = () => U.save('sh.prefs', SH.prefs);
  app.remember = (o) => { Object.assign(app.state, o); };
  app.reload = () => route();
  SH.app = app;

  const main = () => document.getElementById('main');
  let cleanup = null;

  const ROUTES = [
    [/^$|^home$/, (r) => home(r)],
    [/^journey$/, (r) => journey(r)],
    [/^level-(\d+)$/, (r, m) => SH.levelView(r, m[1])],
    [/^lesson-(L\d+-\d+)$/, (r, m) => SH.lessonView(r, m[1], app.state.tab)],
    [/^studio$/, (r) => SH.studio.library(r, app.state.lib)],
    [/^song-([a-z0-9-]+)$/, (r, m) => SH.studio.player(r, m[1])],
    [/^mysong$/, (r) => SH.studio.mySong(r)],
    [/^master-([a-z0-9-]+)$/, (r, m) => SH.mastery.page(r, m[1])],
    [/^chorales$/, (r) => SH.choraleBook.page(r)],
    [/^exam$/, (r) => SH.exam.list(r)],
    [/^exam-(\d)$/, (r, m) => SH.exam.exam(r, +m[1])],
    [/^byear$/, (r) => SH.byear.list(r)],
    [/^byear-([a-z0-9-]+)$/, (r, m) => SH.byear.page(r, m[1])],
    [/^report$/, (r) => SH.report.page(r)],
    [/^practice$/, (r) => SH.practice.hub(r)],
    [/^coach$/, (r) => SH.coach.page(r)],
    [/^sight$/, (r) => SH.sight.page(r)],
    [/^technique$/, (r) => SH.technique.page(r)],
    [/^leader$/, (r) => SH.leader.page(r)],
    [/^placement$/, (r) => SH.leader.placement(r)],
    [/^(play|ear|reading|rhythm|scales|chords|taal|transpose|journal)$/, (r, m) => SH.practice[m[1]](r)],
    [/^book$/, (r) => book(r)],
    [/^options$/, (r) => options(r)],
    [/^about$/, (r) => about(r)]
  ];
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    SH.voice.stop(); SH.audio.allOff && SH.audio.allOff();
    const root = main();
    root.innerHTML = '';
    for (const [re, fn] of ROUTES) {
      const m = re.exec(h);
      if (m) { cleanup = fn(root, m) || null; break; }
    }
    if (!root.innerHTML) cleanup = home(root);
    document.querySelectorAll('[data-nav]').forEach((a) => a.setAttribute('aria-current', navOf(h) === a.dataset.nav ? 'page' : 'false'));
    window.scrollTo(0, 0);
    app.state.route = h;
    document.body.dataset.view = h.split('-')[0] || 'home';
    if (!/^lesson-/.test(h)) app.state.tab = null;
  }
  const navOf = (h) => (/^(lesson|level|journey|placement)/.test(h) ? 'journey' : /^coach/.test(h) ? 'coach' : /^(studio|song|mysong|master|chorales)/.test(h) ? 'studio' : /^(practice|play|ear|reading|rhythm|scales|chords|taal|transpose|journal|sight|technique|leader|exam|byear|report)/.test(h) ? 'practice' : /^book/.test(h) ? 'book' : h ? '' : 'home');

  // ---------- home ----------
  function easterDate(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  // the church year: which songs to suggest today
  function churchSeason(d = new Date()) {
    const y = d.getFullYear(), day = (x) => Math.round((x - new Date(y, 0, 1)) / 864e5);
    const t = day(d), E = day(easterDate(y)), mo = d.getMonth(), dt = d.getDate();
    if (mo === 11 && dt <= 24) return { id: 'advent', seasons: ['advent', 'christmas'], title: 'Advent and Christmas', ref: 'Luke 2:11', text: 'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.' };
    if ((mo === 11 && dt >= 25) || (mo === 0 && dt <= 6)) return { id: 'christmas', seasons: ['christmas'], title: 'Christmas', ref: 'Luke 2:11', text: 'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.' };
    if (t >= E - 46 && t < E) return { id: 'lent', seasons: ['lent', 'palm'], title: t >= E - 7 ? 'Holy Week' : 'Lent', ref: 'Isaiah 53:5', text: 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.' };
    if (t >= E && t < E + 49) return { id: 'easter', seasons: ['easter'], title: 'Easter', ref: 'Matthew 28:6', text: 'He is not here: for he is risen, as he said. Come, see the place where the Lord lay.' };
    if (t >= E + 49 && t < E + 56) return { id: 'pentecost', seasons: ['pentecost'], title: 'Pentecost', ref: 'Acts 2:4', text: 'And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.' };
    if ((mo === 8 && dt >= 15) || mo === 9 || mo === 10) return { id: 'harvest', seasons: ['harvest'], title: 'Harvest and thanksgiving', ref: 'Psalm 65:11', text: 'Thou crownest the year with thy goodness; and thy paths drop fatness.' };
    return null;
  }
  app.churchSeason = churchSeason;

  function home(root) {
    const nx = U.nextLesson();
    const levels = U.levels();
    const doneN = Object.keys(P.done).length, total = U.allLessons().length;
    const cs = churchSeason();
    const seasonAll = cs ? U.allSongs().filter((s) => cs.seasons.includes(s.season)).sort((a, b) => (a.level ?? 9) - (b.level ?? 9)) : [];
    const season = seasonAll.filter((s) => !s.book).slice(0, 8).concat(seasonAll.filter((s) => s.book).slice(0, 2));
    const [vref, vtext] = SH.coach ? SH.coach.verseOfDay() : ['Psalm 33:3', 'Sing unto him a new song; play skilfully with a loud noise.'];
    const coachDone = ((P.coach && P.coach.sessions) || []).some((x) => x.d === U.today());
    const tkey = SH.technique ? SH.technique.keyOfTheDay() : 'C';
    root.innerHTML = `
      <section class="hero">
        <div class="wrap herogrid">
          <div class="herotext">
            <h1>Skillful Hands</h1>
            <p class="lede">Learn the 61-key keyboard from your very first note to leading a congregation, with Teacher Asaph beside you in every lesson.</p>
            <blockquote class="verse">“Sing unto him a new song; play skilfully with a loud noise.”<cite>Psalm 33:3</cite></blockquote>
            <div class="row">
              ${nx ? `<a class="btn gold big" href="#lesson-${esc(nx.lesson.id)}">${U.icon.play} ${doneN ? 'Continue' : 'Begin'}: ${esc(nx.lesson.title)}</a>` : ''}
              <a class="btn light" href="#coach">${U.icon.star} Daily coach</a>
              <a class="btn light" href="#studio">${U.icon.note} Hymns &amp; songs</a>
            </div>
            ${doneN ? '' : '<p class="small"><a class="herolink" href="#placement">Already play a little? Find your level →</a></p>'}
            <p class="small herostat">${doneN} of ${total} lessons · ${P.talents} talents · ${U.streak()} day streak</p>
          </div>
        </div>
        <div class="wrap-wide herokb"><div class="kbh homekb"></div><p class="small kbcap">Try it: touch the keys, use your computer keyboard (A S D F G H J K), or plug in a MIDI keyboard.</p></div>
      </section>
      <section class="wrap coachband">
        <div class="cbtext">
          <h2>Today’s practice</h2>
          <blockquote class="verse">${esc(vtext)}<cite>${esc(vref)} (KJV)</cite></blockquote>
          <p>${coachDone ? 'You have practised today — well done! Come back tomorrow, or practise again.' : 'Your coach has planned twenty minutes for you: a warm-up in the key of ' + esc(T.pretty(tkey.replace(/m$/, ' minor'))) + ', reading, ear training and a hymn to learn or review.'}</p>
          <div class="row"><a class="btn primary big" href="#coach">${U.icon.play} ${coachDone ? 'Practise again' : 'Start today’s practice'}</a>${nx ? `<a class="btn" href="#lesson-${esc(nx.lesson.id)}">${U.icon.hand} Lesson ${esc(nx.lesson.id)}: ${esc(nx.lesson.title)}</a>` : ''}</div>
        </div>
        <div class="cbdash">${SH.coach ? SH.coach.dashboard() : ''}</div>
      </section>
      ${season.length ? `<section class="wrap seasonal"><h2>Songs for ${esc(cs.title)}</h2><p>“${esc(cs.text)}” (${esc(cs.ref)})</p><div class="songrow">${season.map((s) => `<a class="songcard" href="#song-${esc(s.id)}"><b>${esc(s.title)}</b><span class="meta">Level ${s.level ?? '–'} · ${esc(T.pretty(s.key))} · ${esc(s.time)}${s.parts ? ' · SATB' : ''}</span></a>`).join('')}</div>${seasonAll.length > season.length ? `<p class="small"><a href="#studio" data-season="${esc(cs.seasons[0])}">All ${seasonAll.length} songs for ${esc(cs.title)} →</a> · <a href="#chorales">The Chorale Book →</a></p>` : ''}</section>` : ''}
      <section class="wrap">
        <h2>Grow every skill</h2>
        <div class="today">
          <a class="tcard" href="#sight">${U.icon.book}<b>Sight-reading</b><span>A brand-new piece at your grade</span></a>
          <a class="tcard" href="#technique">${U.icon.hand}<b>Technique in all keys</b><span>Key of the day: ${esc(T.pretty(tkey.replace(/m$/, ' minor')))}</span></a>
          <a class="tcard" href="#ear">${U.icon.ear}<b>Ear trainer</b><span>Intervals, chords, scale degrees</span></a>
          <a class="tcard" href="#leader">${U.icon.heart}<b>Worship leader’s toolkit</b><span>Introductions, key changes, endings</span></a>
          <a class="tcard" href="#chorales">${U.icon.note}<b>The Chorale Book</b><span>Bach’s four-part hymns, voice by voice</span></a>
          <a class="tcard" href="#exam">${U.icon.star}<b>Graded exams</b><span>Grades 1–8, marked, with certificates</span></a>
          <a class="tcard" href="#byear">${U.icon.ear}<b>Hymns by ear</b><span>Hear a phrase, find it on the keys</span></a>
          <a class="tcard" href="#${favSong()}">${U.icon.note}<b>Play a hymn</b><span>Learn mode, hands separately</span></a>
        </div>
      </section>
      <section class="wrap">
        <h2>The journey: thirteen levels to mastery</h2>
        <ol class="journey">${levels.map((L) => levelRow(L)).join('')}</ol>
        <p class="muted small">${levels.length < 13 ? 'More levels are being added.' : ''}</p>
      </section>
      <section class="wrap teachnote">
        <div>${U.lyre(64)}</div>
        <div><h2>A teacher in the app</h2><p>Teacher Asaph speaks every step aloud, shows which finger goes on which key, waits patiently while you find the notes, and tells you when you are right. Every lesson also has a chapter to read, a daily practice plan, a checklist and a short devotion. Parents and church teachers can follow along in <a href="#book">the book</a>.</p></div>
      </section>`;
    const kb = new SH.Keyboard(root.querySelector('.homekb'), { labels: SH.prefs.labels });
    setTimeout(() => kb.center(55, 72), 50);
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-season]'); if (a) app.remember({ lib: { q: '', cat: '', lang: '', season: a.dataset.season } }); });
    return () => kb.destroy();
  }
  const favSong = () => { const ids = Object.keys(P.songs); return 'song-' + (ids.length ? ids[ids.length - 1] : 'joyful-joyful'); };
  function levelRow(L) {
    const n = L.lessons.length, done = L.lessons.filter((l) => P.done[l.id]).length;
    return `<li class="${done === n ? 'done' : done ? 'part' : ''}"><a href="#level-${L.level}"><span class="ln">${L.level}</span><span class="lt"><b>${esc(L.title)}</b><small>${esc(L.subtitle || '')}</small></span><span class="lp"><span class="meter"><i style="width:${(done / n) * 100}%"></i></span><small>${done === n ? U.icon.star + ' ' : ''}${done}/${n}</small></span></a></li>`;
  }

  function journey(root) {
    root.innerHTML = `<section class="band"><div class="wrap"><h1>The journey</h1><p class="sub">From “where is middle C?” to playing hymns in four parts, accompanying a congregation, playing Indian worship music, and improvising. Go in order; every level builds on the one before. Finish a level to receive its certificate.</p>
        <div class="row"><a class="btn light" href="#placement">Already play? Find your level</a><a class="btn light" href="#book">${U.icon.book} Read the whole book</a></div></div></section>
      <section class="wrap"><ol class="journey big">${U.levels().map(levelRow).join('')}</ol></section>`;
    return () => {};
  }

  // ---------- the book: every chapter, printable / downloadable ----------
  function book(root) {
    const levels = U.levels();
    root.innerHTML = `<section class="band"><div class="wrap"><h1>The Skillful Hands book</h1><p class="sub">Every chapter of the course in one place, for reading away from the keyboard, for parents, and for church music teachers.</p><div class="row"><button class="btn light" data-a="dl">Download the book (HTML)</button></div></div></section>
      <nav class="wrap scroll booknav">${levels.map((L) => `<a href="#book" data-jump="bk-${L.level}">Level ${L.level}</a>`).join('')}</nav>
      <article class="wrap prose bookbody">${bookHtml(levels)}</article>`;
    root.addEventListener('click', (e) => {
      const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView({ behavior: U.reduced() ? 'auto' : 'smooth' }); }
      if (e.target.closest('[data-a="dl"]')) {
        const css = 'body{font:17px/1.6 Georgia,serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1b1418}h1,h2,h3{font-family:Georgia,serif;color:#7d1d2f}blockquote{border-left:3px solid #b88a1e;margin:1em 0;padding:.2em 1em;font-style:italic}.tip,.warn,.kid,.parent,.why{border:1px solid #ddd;padding:.6em 1em;border-radius:8px;margin:1em 0}.key{border:1px solid #999;border-radius:4px;padding:0 .3em}section.lv{page-break-before:always}';
        U.download('skillful-hands-book.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Skillful Hands — the book</title><style>${css}</style></head><body><h1>Skillful Hands</h1><p>Learning the keyboard from the first note to mastery, for the glory of God.</p>${bookHtml(levels)}</body></html>`, 'text/html');
      }
    });
    return () => {};
  }
  function bookHtml(levels) {
    return levels.map((L) => `<section class="lv" id="bk-${L.level}"><h1>Level ${L.level}: ${esc(L.title)}</h1><p><i>${esc(L.subtitle || '')}</i></p>
      ${L.verse ? `<blockquote>${esc(L.verse.text)} <cite>${esc(L.verse.ref)}</cite></blockquote>` : ''}${L.intro || ''}
      ${L.lessons.map((l) => `<h2>${esc(l.id)} · ${esc(l.title)}</h2>${l.read || ''}
        ${l.practice ? `<h3>Practice</h3><ol>${l.practice.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}
        ${l.check ? `<h3>Can you do it?</h3><ul>${l.check.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        ${l.devotion ? `<blockquote>${esc(l.devotion.text)} <cite>${esc(l.devotion.ref)}</cite></blockquote><p>${esc(l.devotion.thought)}</p>` : ''}`).join('')}</section>`).join('');
  }

  // ---------- options ----------
  function options(root) {
    const V = SH.voice, I = SH.input;
    root.innerHTML = `<section class="band slim"><div class="wrap"><h1>Options</h1></div></section>
      <section class="wrap prose opts2">
        <h2>Teacher Asaph’s voice</h2>
        <label class="tog"><input type="checkbox" id="o-voice" ${V.enabled ? 'checked' : ''}> Speak the lessons aloud (words always appear on screen)</label>
        <label>Speed <input type="range" id="o-rate" min="0.7" max="1.3" step="0.05" value="${V.rate}"></label>
        <label id="o-cv-wrap" ${V.engine === 'claude' ? '' : 'hidden'}>Voice <select id="o-cv">${['rounded', 'buttery', 'airy', 'glassy'].map((v) => `<option ${V.claudeVoice === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label id="o-wv-wrap" ${V.engine === 'web' ? '' : 'hidden'}>Voice <select id="o-wv"><option value="">Best available</option>${V.webVoices().map((v) => `<option ${V.webVoiceName === v.name ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>
        <button class="btn" data-a="test">${U.icon.speaker} Test the voice</button>
        <h2>Keyboard</h2>
        <label>Key labels <select id="o-labels">${[['none', 'None (like a real piano)'], ['letter', 'Letters (C D E)'], ['octave', 'Letters with octave (C4)'], ['solfege', 'Do Re Mi'], ['sargam', 'Sa Re Ga'], ['number', 'Numbers 1–7'], ['safed', 'Safed / Kali']].map(([v, l]) => `<option value="${v}" ${SH.prefs.labels === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="tog"><input type="checkbox" id="o-auto" ${SH.prefs.autoAdvance ? 'checked' : ''}> Move to the next step automatically after simple exercises</label>
        <h2>MIDI keyboard</h2>
        <p>Connect a USB or Bluetooth MIDI keyboard to play along with your own instrument. Your keyboard makes its own sound; turn on “Play through the app” to hear the app’s piano instead.</p>
        <div class="row"><button class="btn" data-a="midi">${U.icon.midi} Connect MIDI keyboard</button><span class="midistat muted"></span></div>
        <label class="tog"><input type="checkbox" id="o-thru" ${I.midiThru ? 'checked' : ''}> Play through the app</label>
        <h2>Microphone (acoustic piano)</h2>
        <p>On a real acoustic piano or keyboard without MIDI, the app can listen through the microphone for single notes. This works when the app is opened directly in a browser; it is not available inside some embedded views.</p>
        <button class="btn" data-a="mic">Listen with microphone</button>
        <h2>Sound</h2>
        <label>Volume <input type="range" id="o-vol" min="0" max="1" step="0.05" value="${SH.audio.volume}"></label>
        <label>Room reverb <input type="range" id="o-rev" min="0" max="0.6" step="0.02" value="0.22"></label>
        <h2>Your progress</h2>
        <p>${Object.keys(P.done).length} lessons complete · ${P.talents} talents. <a href="#journal">Back up or restore</a>.</p>
        <button class="btn" data-a="reset">Start over</button>
      </section>`;
    const $ = (s) => root.querySelector(s);
    root.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'o-voice') { V.enabled = t.checked; V.save(); }
      if (t.id === 'o-cv') { V.claudeVoice = t.value; V.save(); }
      if (t.id === 'o-wv') { V.webVoiceName = t.value; V.save(); }
      if (t.id === 'o-labels') { SH.prefs.labels = t.value; app.savePrefs(); }
      if (t.id === 'o-auto') { SH.prefs.autoAdvance = t.checked; app.savePrefs(); }
      if (t.id === 'o-thru') { I.midiThru = t.checked; I.save(); }
    });
    root.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'o-rate') { V.rate = +t.value; V.save(); }
      if (t.id === 'o-vol') { SH.audio.unlock(); SH.audio.setVolume(+t.value); }
      if (t.id === 'o-rev') { SH.audio.unlock(); SH.audio.setReverb(+t.value); }
    });
    root.addEventListener('click', async (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      SH.audio.unlock();
      if (a.dataset.a === 'test') V.say('Peace be with you. I am Teacher Asaph. Together we will learn to play skilfully, to the glory of God.');
      if (a.dataset.a === 'midi') { try { const n = await I.connectMIDI(); $('.midistat').textContent = I.midiInputs && I.midiInputs.length ? 'Connected: ' + I.midiInputs.map((x) => x.name).join(', ') : 'No MIDI keyboard found. Plug it in and try again.'; } catch (err) { $('.midistat').textContent = 'MIDI is not available in this browser or view. Try Chrome or Edge, opened directly.'; } }
      if (a.dataset.a === 'mic') { try { await I.startMic(); U.toast('Listening. Play one note at a time.'); } catch (err) { U.toast('The microphone is not available here.'); } }
      if (a.dataset.a === 'reset') {
        const ok = await U.dialog('Start over?', '<p>This clears your lessons, talents and journal in this browser. Download a backup first if you may want it back.</p>', [{ label: 'Cancel', value: false }, { label: 'Clear my progress', value: true, primary: true }]);
        if (ok) { ['done', 'step', 'checks', 'songs', 'days'].forEach((k) => (P[k] = {})); P.talents = 0; P.journal = []; U.saveProgress(); U.toast('Progress cleared'); }
      }
    });
    return () => {};
  }

  function about(root) {
    root.innerHTML = `<section class="band slim"><div class="wrap"><h1>About Skillful Hands</h1></div></section>
      <section class="wrap prose">
        <p>“And David… fed them according to the integrity of his heart; and guided them by the skilfulness of his hands” (Psalm 78:72). This course exists to help children and adults learn the keyboard well, so they can serve God and his people with music.</p>
        <h2>What is inside</h2>
        <ul><li>Thirteen levels: foundations, keyboard geography, rhythm, melodies, reading, both hands, chords, hymn accompaniment, four-part playing, Indian Christian music, worship leading, improvisation and expert artistry.</li>
        <li>A hymn studio with fingered arrangements, four-part harmony, accompaniment patterns, taals and transposition.</li>
        <li>Trainers for ears, reading, rhythm, scales and chords, and a practice journal.</li></ul>
        <h2>Sources and credits</h2>
        <ul><li>Piano sound: Salamander Grand Piano by Alexander Holm, CC BY 3.0.</li>
        <li>Four-part chorales: J. S. Bach’s harmonizations (public domain), from the music21 corpus.</li>
        <li>Hymn melodies and words are in the public domain. Arrangements, exercises and the Indian-language songs “after Psalm 23” were written for this app; the Kannada and Punjabi words are the app’s own and should be checked by a native speaker before use in church.</li>
        <li>Bible quotations are from the King James Version.</li></ul>
        <p>A human teacher, a church music leader or an experienced pianist is a great blessing alongside any app: ask one to hear you play every few weeks.</p>
      </section>`;
    return () => {};
  }

  // ---------- captions bar (always visible while Teacher Asaph speaks) ----------
  function captions() {
    const bar = document.getElementById('caption');
    let hideT;
    SH.voice.onCaption((text, state) => {
      if (state === 'start' && text) { clearTimeout(hideT); bar.querySelector('span').textContent = text; bar.hidden = false; }
      else hideT = setTimeout(() => (bar.hidden = true), 900);
    });
    bar.querySelector('button').addEventListener('click', () => { SH.voice.stop(); bar.hidden = true; });
  }

  function boot() {
    captions();
    window.addEventListener('hashchange', route);
    document.addEventListener('sh:progress', () => { const t = document.getElementById('talents'); if (t) t.textContent = P.talents; });
    document.addEventListener('sh:sustain', (e) => document.body.classList.toggle('sustain', e.detail));
    document.getElementById('talents').textContent = P.talents;
    document.getElementById('voicebtn').addEventListener('click', () => {
      SH.voice.enabled = !SH.voice.enabled; SH.voice.save(); if (!SH.voice.enabled) SH.voice.stop();
      document.getElementById('voicebtn').innerHTML = SH.voice.enabled ? U.icon.speaker : U.icon.mute;
      U.toast(SH.voice.enabled ? 'Teacher Asaph will speak' : 'Voice off — words stay on screen');
    });
    document.getElementById('voicebtn').innerHTML = SH.voice.enabled ? U.icon.speaker : U.icon.mute;
    // unlock audio on the first gesture anywhere
    const unlock = () => { SH.audio.unlock(); window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
    window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
    // keep the place across a reload
    const hot = window.claude && window.claude.hot;
    const start = (data) => {
      if (data && data.route != null && !location.hash) { app.state.tab = data.tab; location.hash = data.route; }
      route();
    };
    if (hot && hot.snapshot) hot.snapshot(() => ({ route: app.state.route || '', tab: app.state.tab || null }));
    if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
