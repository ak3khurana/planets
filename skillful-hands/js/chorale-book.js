/* Skillful Hands — the Chorale Book: Bach's four-part chorales gathered through the Christian year,
   with the voice-by-voice method organists and choir directors use, a chorale for the season,
   and each chorale's progress. Learning happens on the song's "step by step" page (mastery.js). */
(function () {
  const SH = window.SH, U = SH.ui, T = SH.T, P = SH.progress, esc = U.esc;

  const SECTIONS = [
    { id: 'advent', t: 'Advent', d: 'Waiting for the coming of Christ.', v: ['Isaiah 40:3', 'Prepare ye the way of the LORD, make straight in the desert a highway for our God.'] },
    { id: 'christmas', t: 'Christmas and Epiphany', d: 'The Word made flesh, and the light to the nations.', v: ['John 1:14', 'And the Word was made flesh, and dwelt among us.'] },
    { id: 'passion', t: 'Lent and the Passion', d: 'The way of the cross.', v: ['Isaiah 53:5', 'But he was wounded for our transgressions, he was bruised for our iniquities.'] },
    { id: 'easter', t: 'Easter', d: 'Christ is risen.', v: ['1 Corinthians 15:57', 'But thanks be to God, which giveth us the victory through our Lord Jesus Christ.'] },
    { id: 'pentecost', t: 'Pentecost', d: 'Come, Holy Spirit.', v: ['Acts 2:4', 'And they were all filled with the Holy Ghost.'] },
    { id: 'praise', t: 'Praise and thanksgiving', d: 'Glory to God in the highest.', v: ['Psalm 103:1', 'Bless the LORD, O my soul: and all that is within me, bless his holy name.'] },
    { id: 'word', t: 'The Word and worship', d: 'Gathering to hear God speak.', v: ['Psalm 119:105', 'Thy word is a lamp unto my feet, and a light unto my path.'] },
    { id: 'trust', t: 'Trust and comfort', d: 'Songs for hard days.', v: ['Psalm 46:1', 'God is our refuge and strength, a very present help in trouble.'] },
    { id: 'catechism', t: 'Luther’s catechism hymns', d: 'The faith in song: the Commandments, the Lord’s Prayer, baptism.', v: ['Deuteronomy 6:7', 'And thou shalt teach them diligently unto thy children.'] },
    { id: 'evening', t: 'Evening', d: 'Rest in God at the close of day.', v: ['Psalm 4:8', 'I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety.'] }
  ];
  // four-part settings that were in the library before the Chorale Book, and where they belong
  const EXTRA = { 'sleepers-wake-bach': 'advent', 'morning-star-bach': 'christmas', 'o-sacred-head-satb': 'passion', 'ah-holy-jesus-bach': 'passion', 'all-glory-laud-satb': 'passion',
    'old-hundredth-satb': 'praise', 'nun-danket-satb': 'praise', 'ein-feste-burg-satb': 'trust', 'jesus-priceless-treasure-bach': 'trust' };
  const SEASON_SECTION = { advent: 'advent', christmas: 'christmas', lent: 'passion', easter: 'easter', pentecost: 'pentecost', harvest: 'praise' };

  function sectionOf(s) { return s.book || EXTRA[s.id] || null; }
  function all() { return SH.songs.filter((s) => sectionOf(s)); }
  function state(s) {
    const r = P.songs[s.id] || {}, m = r.master;
    if (m && m.done) return { k: 'done', t: 'Mastered' };
    if (m && Object.values(m.ph || {}).some((x) => x.length)) return { k: 'going', t: 'Learning' };
    if (r.best) return { k: 'going', t: `Best ${r.best}%` };
    return { k: 'new', t: '' };
  }
  // the chorale to learn now: from the season's section, the easiest one not yet mastered
  function forToday() {
    const cs = SH.app && SH.app.churchSeason ? SH.app.churchSeason() : null;
    const sec = cs ? SEASON_SECTION[cs.id] : null;
    const pool = all().filter((s) => state(s).k !== 'done');
    const pick = (list) => list.sort((a, b) => (a.level ?? 12) - (b.level ?? 12))[0];
    return { song: (sec && pick(pool.filter((s) => sectionOf(s) === sec))) || pick(pool.filter((s) => s.parts)) || null, season: cs, sec };
  }

  function page(root) {
    const list = all();
    const done = list.filter((s) => state(s).k === 'done').length;
    const today = forToday();
    const card = (s) => {
      const st = state(s);
      return `<div class="chcard ${st.k}">
        <a class="chmain" href="#song-${esc(s.id)}"><b>${esc(s.title)}</b>
          ${s.titleNative && s.titleNative !== s.title ? `<span class="native" lang="de">${esc(s.titleNative)}</span>` : ''}
          <span class="meta">Level ${s.level ?? '–'} · ${esc(T.pretty(s.key))} · ${esc(s.time)}${s.bwv ? ' · BWV ' + esc(s.bwv) : ''}${s.parts ? '' : ' · arranged'}${(s.verses || []).length ? (s.lang === 'en' ? ' · English words' : ' · German words') : ' · without words'}</span></a>
        <span class="chst">${st.k === 'done' ? U.icon.star + ' ' : ''}${esc(st.t)}</span>
        <a class="btn small${st.k === 'new' ? '' : ' ghost'}" href="#master-${esc(s.id)}">${st.k === 'new' ? 'Learn it' : st.k === 'done' ? 'Review' : 'Continue'}</a>
      </div>`;
    };
    root.innerHTML = `<section class="band"><div class="wrap">
        <p class="crumb"><a href="#studio">${U.icon.back} Hymns &amp; songs</a></p>
        <h1>The Chorale Book</h1>
        <p class="sub">${list.length} hymns in four parts, most of them harmonized by Johann Sebastian Bach, gathered through the Christian year. For three hundred years organists, choir directors and composers have learned harmony from these settings. Learn them, and you will be able to play any hymnal.</p>
      </div></section>
      <section class="wrap chorbook">
        <div class="chtop">
          ${today.song ? `<div class="card chtoday"><p class="eyebrow">${today.season && today.sec ? 'For ' + esc(today.season.title) : 'Your next chorale'}</p>
            <h2>${esc(today.song.title)}</h2><p class="muted">${[today.song.titleNative ? esc(today.song.titleNative) : '', today.song.bwv ? 'BWV ' + esc(today.song.bwv) : '', 'Level ' + (today.song.level ?? '–')].filter(Boolean).join(' · ')}</p>
            <p>${esc((today.song.notes || '').split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.'))}</p>
            <div class="row"><a class="btn primary" href="#master-${esc(today.song.id)}">${U.icon.play} Learn it step by step</a><a class="btn" href="#song-${esc(today.song.id)}">${U.icon.speaker} Listen</a></div></div>` : ''}
          <div class="card chprog"><p class="eyebrow">Your chorale book</p><p class="big"><b>${done}</b> of ${list.length} mastered</p>
            <span class="meter"><i style="width:${Math.round((done / Math.max(1, list.length)) * 100)}%"></i></span>
            <p class="small muted">A chorale is mastered when every line is learned and the whole has been played at full tempo and from memory.</p></div>
        </div>
        <details class="card method" open><summary>How to learn a chorale, voice by voice</summary>
          <ol class="steps">
            <li><b>Listen and sing the tune.</b> The soprano is the melody the people sing. Know it by heart first.</li>
            <li><b>The tune alone</b>, right hand, while the app plays the other three voices for you.</li>
            <li><b>The bass alone</b>, left hand. The bass is the foundation: it decides the harmony.</li>
            <li><b>Tune and bass together</b>: the frame of the music. If you can play these two lines, you can already lead a congregation.</li>
            <li><b>Right hand: soprano and alto.</b> Keep the top voice singing, the alto softer.</li>
            <li><b>Left hand: tenor and bass.</b> The tenor is the forgotten voice: give it its own line.</li>
            <li><b>All four voices</b>, slowly. Look ahead to each chord and let both hands find it before you play.</li>
            <li><b>Steady, then join</b> each line to the one before, and climb the tempo ladder to full speed and memory.</li>
          </ol>
          <p>Each line of a chorale ends with a <b>fermata</b> (𝄐): hold the chord a little, and breathe, as a choir would. Notice which chord each line ends on: every chorale’s notes name them. A line that ends on V is a question; one that ends on I is an answer. Turn on <b>Harmony (I–IV–V)</b> in the player to see Bach’s chords under every beat.</p>
          <p class="small muted">Most chorales here are by J. S. Bach (1685–1750), who signed many scores “S.D.G.”: <i>Soli Deo Gloria</i>, to God alone the glory. Bach’s notes are taken from his published four-part harmonizations; the German words are as printed with them, and English words appear only where an old public-domain translation fits the same notes.</p>
        </details>
        ${SECTIONS.map((sec) => {
          const items = list.filter((s) => sectionOf(s) === sec.id).sort((a, b) => (a.level ?? 12) - (b.level ?? 12));
          if (!items.length) return '';
          const n = items.filter((s) => state(s).k === 'done').length;
          return `<section class="chsec" id="ch-${sec.id}"><h2>${esc(sec.t)} <small class="muted">${n}/${items.length}</small></h2>
            <p class="muted">${esc(sec.d)} “${esc(sec.v[1])}” <cite>${esc(sec.v[0])}</cite></p>
            <div class="chlist">${items.map(card).join('')}</div></section>`;
        }).join('')}
      </section>`;
    return () => {};
  }

  SH.choraleBook = { page, all, sectionOf, forToday, SECTIONS };
})();
