/* Skillful Hands — the Daily Coach: a personal practice session planned each day from your level,
   your weakest skills and the hymns due for review (spaced repetition), plus the musicianship
   dashboard that tracks seven skills from "Beginning" to "Master". */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T, U = SH.ui, P = SH.progress;
  const esc = U.esc;

  // ---------------------------------------------------------------- skills
  const SKILLS = [
    { id: 'technique', name: 'Technique', d: 'Scales, arpeggios, chords and evenness in every key' },
    { id: 'reading', name: 'Note reading', d: 'Finding any note of the treble and bass staff quickly' },
    { id: 'sight', name: 'Sight-reading', d: 'Playing music you have never seen before' },
    { id: 'rhythm', name: 'Rhythm', d: 'A steady beat, and reading rhythms exactly' },
    { id: 'ear', name: 'Ear', d: 'Hearing intervals, chords and scale degrees' },
    { id: 'harmony', name: 'Harmony', d: 'Chords, progressions and accompanying a congregation' },
    { id: 'repertoire', name: 'Repertoire', d: 'Hymns and pieces you can play well' }
  ];
  const RANKS = [[0, 'Beginning'], [40, 'Growing'], [120, 'Steady'], [300, 'Skilled'], [700, 'Advanced'], [1400, 'Expert'], [2500, 'Master']];
  const skills = () => (P.skills = P.skills || {});
  function skill(id, acc, weight = 3) {
    const s = skills(); const k = s[id] = s[id] || { xp: 0, avg: null, n: 0 };
    acc = U.clamp(+acc || 0, 0, 1);
    k.xp = Math.round((k.xp + weight * (0.4 + acc)) * 10) / 10;
    k.avg = k.avg == null ? acc : k.avg * 0.8 + acc * 0.2;
    k.n++; k.last = U.today();
    U.saveProgress();
  }
  function rank(xp) { let r = RANKS[0], next = RANKS[1]; for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i][0]) { r = RANKS[i]; next = RANKS[i + 1]; } return { name: r[1], at: r[0], next: next ? next[0] : null, nextName: next ? next[1] : null }; }
  const TASK_SKILL = { read: 'reading', ear: 'ear', rhythm: 'rhythm', metronome: 'rhythm', taal: 'rhythm', scale: 'technique', seqraw: 'technique', sequence: 'technique', chord: 'harmony', progression: 'harmony', song: 'repertoire', echo: 'ear', find: 'reading', press: 'reading', quiz: null };
  function fromTask(task, r) {
    if (!task || !r) return;
    const id = TASK_SKILL[task.type]; if (!id) return;
    const acc = r.score != null ? r.score : r.ok === false ? 0.4 : 1;
    skill(id, acc, task.type === 'song' ? 5 : 2);
  }

  // ---------------------------------------------------------------- spaced review of songs
  const GAPS = [1, 2, 4, 8, 16, 32, 64];
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function reviewSong(id, acc) {
    const s = P.songs[id] = P.songs[id] || {};
    s.box = acc >= 0.9 ? Math.min((s.box || 0) + 1, GAPS.length - 1) : acc >= 0.7 ? (s.box || 0) : Math.max(0, (s.box || 0) - 1);
    s.due = addDays(GAPS[s.box]);
    U.saveProgress();
    skill('repertoire', acc, 5);
  }
  const learned = () => Object.entries(P.songs).filter(([id, s]) => (s.best || 0) >= 80 && U.song(id));
  function songToReview() {
    const today = U.today();
    const due = Object.entries(P.songs).filter(([id, s]) => s.due && s.due <= today && U.song(id)).sort((a, b) => (a[1].due < b[1].due ? -1 : 1));
    if (due.length) return { id: due[0][0], why: 'review' };
    return null;
  }
  function songToLearn(stage) {
    const tried = new Set(Object.keys(P.songs));
    const fit = SH.songs.filter((s) => !tried.has(s.id) && !s.parts && s.level != null && s.level <= Math.max(3, stage + 1) && s.category !== 'exercise')
      .sort((a, b) => Math.abs(a.level - stage) - Math.abs(b.level - stage));
    return fit.length ? { id: fit[0].id, why: 'new' } : null;
  }

  // ---------------------------------------------------------------- the student's stage
  function stage() {
    const done = Object.keys(P.done);
    const maxL = done.reduce((m, id) => Math.max(m, +(/^L(\d+)/.exec(id) || [0, 0])[1]), 0);
    const nx = U.nextLesson();
    return Math.max(maxL, nx ? nx.level.level : 0);
  }

  // ---------------------------------------------------------------- scripture for each day (KJV)
  const VERSES = [
    ['Psalm 33:3', 'Sing unto him a new song; play skilfully with a loud noise.'],
    ['Psalm 95:1', 'O come, let us sing unto the LORD: let us make a joyful noise to the rock of our salvation.'],
    ['Psalm 100:1–2', 'Make a joyful noise unto the LORD, all ye lands. Serve the LORD with gladness: come before his presence with singing.'],
    ['Psalm 150:6', 'Let every thing that hath breath praise the LORD. Praise ye the LORD.'],
    ['Colossians 3:23', 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men;'],
    ['Colossians 3:16', 'Let the word of Christ dwell in you richly in all wisdom; teaching and admonishing one another in psalms and hymns and spiritual songs, singing with grace in your hearts to the Lord.'],
    ['Psalm 96:1', 'O sing unto the LORD a new song: sing unto the LORD, all the earth.'],
    ['Psalm 98:4', 'Make a joyful noise unto the LORD, all the earth: make a loud noise, and rejoice, and sing praise.'],
    ['Psalm 92:1', 'It is a good thing to give thanks unto the LORD, and to sing praises unto thy name, O most High:'],
    ['Ephesians 5:19', 'Speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord;'],
    ['1 Corinthians 10:31', 'Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.'],
    ['Philippians 4:13', 'I can do all things through Christ which strengtheneth me.'],
    ['Galatians 6:9', 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.'],
    ['Proverbs 22:29', 'Seest thou a man diligent in his business? he shall stand before kings; he shall not stand before mean men.'],
    ['Psalm 78:72', 'So he fed them according to the integrity of his heart; and guided them by the skilfulness of his hands.'],
    ['Psalm 57:8', 'Awake up, my glory; awake, psaltery and harp: I myself will awake early.'],
    ['Isaiah 40:31', 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.'],
    ['Lamentations 3:22–23', 'It is of the LORD\'s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.'],
    ['Zephaniah 3:17', 'The LORD thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing.'],
    ['Psalm 40:3', 'And he hath put a new song in my mouth, even praise unto our God: many shall see it, and fear, and shall trust in the LORD.'],
    ['Psalm 147:1', 'Praise ye the LORD: for it is good to sing praises unto our God; for it is pleasant; and praise is comely.'],
    ['Psalm 104:33', 'I will sing unto the LORD as long as I live: I will sing praise to my God while I have my being.'],
    ['Matthew 25:21', 'His lord said unto him, Well done, thou good and faithful servant: thou hast been faithful over a few things, I will make thee ruler over many things: enter thou into the joy of thy lord.'],
    ['Luke 16:10', 'He that is faithful in that which is least is faithful also in much: and he that is unjust in the least is unjust also in much.'],
    ['Psalm 90:17', 'And let the beauty of the LORD our God be upon us: and establish thou the work of our hands upon us; yea, the work of our hands establish thou it.'],
    ['Psalm 46:10', 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.'],
    ['Proverbs 16:3', 'Commit thy works unto the LORD, and thy thoughts shall be established.'],
    ['Psalm 118:24', 'This is the day which the LORD hath made; we will rejoice and be glad in it.'],
    ['1 Chronicles 15:22', 'And Chenaniah, chief of the Levites, was for song: he instructed about the song, because he was skilful.'],
    ['Psalm 108:1', 'O God, my heart is fixed; I will sing and give praise, even with my glory.']
  ];
  const PRAYERS = [
    'Lord, thank You for this day and for music. Guide my hands and keep my heart humble. Amen.',
    'Father, help me to practise patiently and faithfully, and let every note honour You. Amen.',
    'Lord Jesus, I offer You my hands and my time. Teach me to play for Your glory and for the good of others. Amen.',
    'Holy Spirit, give me a quiet mind, a joyful heart and attentive ears as I practise. Amen.',
    'Lord, when this is hard, give me perseverance; when it goes well, keep me thankful. Amen.'
  ];
  const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const verseOfDay = () => VERSES[dayNo() % VERSES.length];

  // ---------------------------------------------------------------- planning a session
  const READ_POOLS = [
    { clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4'] },
    { clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] },
    { clef: 'bass', pool: ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'] },
    { clef: 'grand', pool: ['F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5'] },
    { clef: 'grand', pool: ['C2', 'E2', 'G2', 'C3', 'E3', 'G3', 'B3', 'C4', 'E4', 'G4', 'B4', 'D5', 'F5', 'A5', 'C6'] },
    { clef: 'grand', pool: ['A1', 'C2', 'D2', 'F2', 'A2', 'C3', 'F3', 'A3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5', 'B5', 'D6', 'E6'].filter((n) => T.parseNote(n) >= 36) }
  ];
  const RHYTHMS = [
    ['q q h | q q h', '4/4'], ['q q q q | h h', '4/4'], ['h. q | q q h', '4/4'], ['e e q q q | e e e e h', '4/4'],
    ['q. e q q | q. e h', '4/4'], ['q q q | h q | e e q q | h.', '3/4'], ['q e q e | q. q.', '6/8'], ['Rq q q q | e e q h', '4/4'],
    ['q. e e e q | h Rq q', '4/4'], ['e q e q q | q. e h', '4/4']
  ];
  function plan(minutes = 20) {
    const S = stage();
    const day = dayNo();
    const key = SH.technique ? SH.technique.keyOfTheDay(S < 5 ? ['C', 'G', 'F'] : S < 7 ? ['C', 'G', 'D', 'F', 'Bb', 'Am', 'Em', 'Dm'] : null) : 'C';
    const hand = S < 5 ? (day % 2 ? 'L' : 'R') : (day % 3 === 0 ? 'both' : day % 2 ? 'L' : 'R');
    const blocks = [];
    const [ref, text] = verseOfDay();
    blocks.push({ id: 'open', title: 'Prayer and posture', icon: 'heart', why: 'We begin by offering our practice to God and setting up the body well — good posture prevents pain and makes everything easier.', kind: 'devotion', ref, text, prayer: PRAYERS[day % PRAYERS.length] });
    if (SH.technique) {
      const b = SH.technique.build(key, 'five', S < 5 ? hand.replace('both', 'R') : hand);
      blocks.push({ id: 'warm', title: `Warm-up in ${T.pretty(key.replace(/m$/, ' minor'))}`, icon: 'hand', why: 'A gentle five-finger pattern wakes up each finger and trains evenness before harder work.', kind: 'task', task: b.task, note: b.note, skill: 'technique', tech: [key, 'five', b.task.hand === 'R' && hand === 'both' ? 'both' : hand] });
      if (minutes >= 20) {
        const ex = S < 5 ? null : S < 7 ? 'scale' : ['scale', 'arp', 'cad', 'inv'][day % 4];
        if (ex) {
          const h = ex === 'cad' ? 'both' : ex === 'arp' || ex === 'inv' ? (hand === 'both' ? 'R' : hand) : hand;
          const b2 = SH.technique.build(key, ex, h);
          blocks.push({ id: 'tech', title: `${SH.technique.EXS.find((e) => e.id === ex).name} in ${T.pretty(key.replace(/m$/, ' minor'))}`, icon: 'hand', why: 'Scales, arpeggios and cadences are the building blocks of every hymn. Practising one key a day takes you round all twelve.', kind: 'task', task: b2.task, note: b2.note, skill: 'technique', tech: [key, ex, h] });
        } else blocks.push({ id: 'tech', title: 'Scale of C major', icon: 'hand', why: 'The C major scale teaches the thumb to pass under — the movement every pianist needs.', kind: 'task', task: { type: 'scale', key: 'C', scale: 'major', hand: hand === 'L' ? 'L' : 'R' }, skill: 'technique' });
      }
    }
    const rp = READ_POOLS[U.clamp(S < 3 ? 0 : S < 4 ? 1 : S < 5 ? (day % 2 ? 1 : 2) : S < 7 ? 3 : S < 9 ? 4 : 5, 0, 5)];
    const readBlock = { id: 'read', title: 'Note reading', icon: 'book', why: 'Fast note reading frees your mind for musicianship. A few minutes daily makes the staff as easy as words.', kind: 'task', task: { type: 'read', clef: rp.clef, pool: rp.pool, count: minutes >= 20 ? 10 : 8 }, skill: 'reading' };
    const earMode = S < 3 ? { mode: 'highlow' } : S < 5 ? { mode: 'stepskip' } : S < 7 ? { mode: 'interval', pool: ['M2', 'M3', 'P4', 'P5', 'P8'] } : S < 9 ? { mode: 'chord', pool: ['major', 'minor', 'diminished', 'augmented'] } : { mode: day % 2 ? 'degree' : 'interval', pool: ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'] };
    const earBlock = { id: 'ear', title: 'Ear training', icon: 'ear', why: 'Church musicians play by ear as much as by eye. Training the ear daily lets you hear a tune and find it on the keys.', kind: 'task', task: Object.assign({ type: 'ear', count: 6 }, earMode), skill: 'ear' };
    if (minutes >= 20) blocks.push(readBlock); else blocks.push(day % 2 ? readBlock : earBlock);
    if (S >= 2) blocks.push({ id: 'sight', title: 'Sight-reading', icon: 'note', why: 'Reading new music every day is the single best way to become a fluent church pianist.', kind: 'sight', skill: 'sight' });
    if (minutes >= 20) blocks.push(earBlock);
    if (minutes >= 30 || (minutes >= 20 && S < 2)) { const r = RHYTHMS[U.clamp(Math.floor(S * 0.8) + (day % 2), 0, RHYTHMS.length - 1)]; blocks.push({ id: 'rhythm', title: 'Rhythm', icon: 'metro', why: 'A steady, exact rhythm is what lets a congregation sing together with confidence.', kind: 'task', task: { type: 'rhythm', pattern: r[0], time: r[1], bpm: 66 + S * 2 }, skill: 'rhythm' }); }
    if (minutes >= 30 && S >= 6) {
      const prog = S < 9 ? 'I IV V7 I' : ['I vi IV V7 I', 'I IV ii V7 I', 'I iii vi IV V7 I'][day % 3];
      const k = key.replace(/m$/, ''); const syms = prog.split(' ').map((r) => T.numberToChord(isNaN(+k) ? k : 'C', ({ I: '1', ii: '2-', iii: '3-', IV: '4', V7: '57', vi: '6-' })[r] || '1').replace('-', 'm'));
      blocks.push({ id: 'harm', title: `Chord progression in ${T.pretty(k)}`, icon: 'tools', why: 'These progressions are under almost every hymn. Moving between them smoothly is how you learn to accompany.', kind: 'task', task: { type: 'progression', chords: syms.join(' '), hand: 'R' }, skill: 'harmony' });
    }
    const sg = songToReview() || songToLearn(S);
    if (sg) {
      const song = U.song(sg.id);
      const hands = S >= 7 && (song.lh || song.parts) ? 'both' : 'R';
      blocks.push({ id: 'song', title: (sg.why === 'review' ? 'Review: ' : 'New hymn: ') + song.title, icon: 'note', why: sg.why === 'review' ? 'Hymns come back for review just before you would forget them, so they stay in your hands for life.' : 'Every week, a new hymn joins your repertoire. Today, a first look; then learn it phrase by phrase with Teacher Asaph.', kind: 'task', task: { type: 'song', id: sg.id, hand: hands, bars: minutes >= 20 ? null : [1, 4] }, skill: 'repertoire', songId: sg.id });
    }
    if (minutes >= 20) blocks.push({ id: 'close', title: 'Play for joy', icon: 'heart', why: 'End by simply playing — a hymn you love, slowly, as a prayer. This is why we practise.', kind: 'task', task: { type: 'free', prompt: 'Play a hymn or melody you love, slowly and with feeling, as a prayer of thanks.', seconds: 60 } });
    return { minutes, stage: S, key, blocks };
  }

  // ---------------------------------------------------------------- dashboard
  function dashboard() {
    const s = skills();
    const keysM = SH.technique ? SH.technique.MAJ.concat(SH.technique.MIN).filter((k) => SH.technique.keyMastery(k).pct >= 0.5).length : 0;
    const total = U.allLessons().length, doneN = Object.keys(P.done).length;
    const sg = (P.sight && P.sight.grade) || (SH.sight ? SH.sight.startingGrade() : 1);
    return `<div class="dash">
      <div class="dstats">
        <div><b>${doneN}<small>/${total}</small></b><span>lessons</span></div>
        <div><b>${learned().length}</b><span>hymns learned</span></div>
        <div><b>${sg}<small>/10</small></b><span>reading grade</span></div>
        <div><b>${keysM}<small>/24</small></b><span>keys in hand</span></div>
        <div><b>${U.streak()}</b><span>day streak</span></div>
      </div>
      <div class="skillbars">${SKILLS.map((k) => { const v = s[k.id] || { xp: 0 }; const r = rank(v.xp); const f = r.next ? (v.xp - r.at) / (r.next - r.at) : 1; return `<div class="skill"><div class="skillt"><b>${esc(k.name)}</b><span class="rank r${RANKS.findIndex((x) => x[1] === r.name)}">${esc(r.name)}</span></div><span class="meter" style="margin-top:6px"><i style="width:${Math.round(U.clamp(f, 0, 1) * 100)}%"></i></span><small class="muted">${esc(k.d)}${v.avg != null ? ` · recent accuracy ${Math.round(v.avg * 100)}%` : ''}</small></div>`; }).join('')}</div>
    </div>`;
  }

  // ---------------------------------------------------------------- the coach page
  function page(root) {
    const C = (P.coach = P.coach || { sessions: [], minutes: 20 });
    const todays = C.sessions.filter((x) => x.d === U.today());
    root.innerHTML = `<section class="band"><div class="wrap">
        <h1>Daily coach</h1>
        <p class="sub">Teacher Asaph plans today’s practice for you: technique in the key of the day, reading, ear, rhythm and the hymn that is due for review. Every session adapts to how you are growing.</p>
        <div class="row coachstart">
          <div class="seg" id="cmins" role="group" aria-label="Session length">${[10, 20, 30].map((m) => `<button data-v="${m}" aria-pressed="${C.minutes === m}">${m} minutes</button>`).join('')}</div>
          <button class="btn gold big" data-a="start">${U.icon.play} ${todays.length ? 'Practise again' : 'Begin today’s practice'}</button>
        </div>
        ${todays.length ? `<p class="small">${U.icon.check} You practised ${todays.length === 1 ? 'once' : todays.length + ' times'} today. Well done, good and faithful servant.</p>` : ''}
      </div></section>
      <section class="wrap coachplan"></section>
      <section class="wrap"><h2>Your musicianship</h2>${dashboard()}</section>`;
    const renderPlan = () => {
      const pl = plan(C.minutes);
      root.querySelector('.coachplan').innerHTML = `<h2>Today’s plan · ${pl.minutes} minutes</h2><ol class="planlist">${pl.blocks.map((b) => `<li>${U.icon[b.icon] || ''}<b>${esc(b.title)}</b><span class="muted small">${esc(b.why)}${b.songId ? ` <a href="#master-${esc(b.songId)}">Learn it step by step →</a>` : ''}</span></li>`).join('')}</ol>`;
    };
    renderPlan();
    root.addEventListener('click', (e) => {
      const m = e.target.closest('#cmins button'); if (m) { C.minutes = +m.dataset.v; U.saveProgress(); root.querySelectorAll('#cmins button').forEach((x) => x.setAttribute('aria-pressed', String(x === m))); renderPlan(); return; }
      if (e.target.closest('[data-a="start"]')) { SH.audio.unlock(); session(root, plan(C.minutes)); }
    });
    return () => { if (root._sessionEnd) root._sessionEnd(); };
  }

  function session(root, pl) {
    let i = 0, cur = null, sight = null, results = [], t0 = Date.now(), alive = true;
    root.innerHTML = `<section class="wrap coachrun">
        <div class="coachsteps">${pl.blocks.map((b, k) => `<span data-k="${k}">${esc(b.title)}</span>`).join('')}</div>
        <div class="lessonhead"><div class="teacher">${U.lyre(54)}<small>Teacher<br>Asaph</small></div><div class="bubble"><p class="say"></p><p class="extra muted small"></p></div></div>
        <div class="row stepnav"><button class="btn primary" data-a="next">Skip ${U.icon.next}</button><span class="stepcount"></span><button class="btn ghost" data-a="quit">End session</button></div>
        <div class="task coachtask"></div>
      </section>
      <section class="wrap-wide"><div class="kbh coachkb"></div></section>`;
    const kb = new SH.Keyboard(root.querySelector('.coachkb'), { labels: SH.prefs.labels, roll: true });
    const roll = new SH.Roll(kb, { beatsVisible: 5 });
    const $ = (s) => root.querySelector(s);
    const nextBtn = $('[data-a="next"]');
    const end = () => { alive = false; if (cur) cur.destroy(); if (sight) sight.destroy(); kb.destroy(); };
    root._sessionEnd = end;
    function show(k) {
      if (cur) { cur.destroy(); cur = null; } if (sight) { sight.destroy(); sight = null; }
      kb.clear(); kb.clearGhost();
      i = k;
      if (i >= pl.blocks.length) return finish();
      const b = pl.blocks[i];
      root.querySelectorAll('.coachsteps span').forEach((s, j) => { s.classList.toggle('cur', j === i); s.classList.toggle('ok', j < i); });
      $('.stepcount').textContent = `${i + 1} / ${pl.blocks.length}`;
      nextBtn.innerHTML = 'Skip ' + U.icon.next; nextBtn.classList.remove('glow');
      $('.say').textContent = b.why;
      $('.extra').textContent = b.note || '';
      const area = $('.coachtask'); area.innerHTML = '';
      const host = document.createElement('div'); area.appendChild(host);
      const done = (r) => {
        if (!alive || i !== k) return;
        results[k] = r || { ok: true };
        if (b.tech && SH.technique && r) SH.technique.record(b.tech[0], b.tech[1], b.tech[2], r);
        else if (b.skill && b.kind === 'task') fromTask(b.task, r);
        if (b.songId && r) reviewSong(b.songId, r.score != null ? r.score : 0.9);
        nextBtn.innerHTML = 'Next ' + U.icon.next; nextBtn.classList.add('glow');
        const say = (r && r.say) || SH.voice.praise();
        SH.voice.say(say);
      };
      SH.voice.say(b.title + '. ' + b.why);
      if (b.kind === 'devotion') {
        host.innerHTML = `<div class="devot"><blockquote>${esc(b.text)}<cite>${esc(b.ref)} (KJV)</cite></blockquote><p class="prayer">${esc(b.prayer)}</p></div><div class="chk"></div>`;
        const chk = host.querySelector('.chk');
        cur = SH.tasks.run({ type: 'check', items: ['I am sitting tall on the front half of the bench', 'My elbows are level with the keys', 'My fingers are curved, as if holding a small ball', 'My shoulders are relaxed and my feet are flat'] }, { host: chk, kb, say: () => {}, hint: (t) => U.toast(t), ready: Promise.resolve(), step: {}, uid: Date.now(), done });
        return;
      }
      if (b.kind === 'sight') {
        sight = SH.sight.mount(host, kb, { mode: 'wait', onDone: (r) => done({ ok: r.ok, score: r.score }) });
        return;
      }
      const ctx = { host, kb, roll, say: (t) => SH.voice.say(t), hint: (t) => U.toast(t), ready: Promise.resolve(), step: {}, uid: Date.now(), done };
      cur = SH.tasks.run(b.task, ctx);
    }
    function finish() {
      const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
      U.markActive(mins);
      const C = P.coach; const scored = results.filter((r) => r && r.score != null);
      const avg = scored.length ? scored.reduce((a, r) => a + r.score, 0) / scored.length : 1;
      C.sessions.push({ d: U.today(), mins, blocks: results.filter(Boolean).length, score: Math.round(avg * 100) });
      if (C.sessions.length > 400) C.sessions.shift();
      U.addTalents(10, 'daily practice');
      const [ref, text] = verseOfDay();
      root.querySelector('.coachrun').innerHTML = `<div class="donecard"><h2>${U.icon.star} Today’s practice is complete</h2>
        <p>${mins} minute${mins > 1 ? 's' : ''} · ${results.filter(Boolean).length} of ${pl.blocks.length} parts done${scored.length ? ` · average ${Math.round(avg * 100)}%` : ''} · ${U.streak()} day streak.</p>
        <blockquote>${esc(text)}<cite>${esc(ref)} (KJV)</cite></blockquote>
        <h3>Your musicianship</h3>${dashboard()}
        <div class="row"><a class="btn primary" href="#journey">Continue the lessons</a><a class="btn" href="#studio">Hymns &amp; songs</a></div></div>`;
      kb.clear();
      SH.voice.say('Well done! Today’s practice is complete. ' + (U.streak() > 1 ? `That is ${U.streak()} days in a row.` : 'See you tomorrow.'));
    }
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'next') { SH.voice.stop(); show(i + 1); }
      if (a.dataset.a === 'quit') { SH.voice.stop(); finish(); }
    });
    show(0);
  }

  SH.coach = { SKILLS, skill, fromTask, reviewSong, plan, page, dashboard, verseOfDay, stage, rank };
})();
