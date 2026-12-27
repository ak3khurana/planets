/* Skillful Hands — a progress report for parents and teachers. Everything the learner has done,
   gathered on one page: practice days, the journey through the lessons, skills, hymns, technique in
   every key, sight-reading, exams and what to work on next. It can be printed or downloaded as a
   single HTML file to send to a teacher, and it has space for the teacher's and parent's comments. */
(function () {
  const SH = window.SH, U = SH.ui, T = SH.T, P = SH.progress, esc = U.esc;
  const LANG = { en: 'English', hi: 'Hindi', te: 'Telugu', kn: 'Kannada', pa: 'Punjabi', de: 'German' };
  const DAYMS = 864e5;
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fmt = (s) => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };
  const pct = (x) => Math.round(x * 100) + '%';
  const meter = (f, label) => `<span class="rp-meter" role="img" aria-label="${esc(label)}"><i style="width:${Math.round(U.clamp(f, 0, 1) * 100)}%"></i></span>`;
  const WEEKS = 16;

  // ------------------------------------------------------------------ gather
  function data() {
    const levels = U.levels();
    const today = U.today();
    const lessonsAll = levels.flatMap((L) => L.lessons.map((l) => ({ ...l, level: L.level })));
    const done = lessonsAll.filter((l) => P.done[l.id]);
    const next = lessonsAll.find((l) => !P.done[l.id]);
    const journey = levels.map((L) => { const n = L.lessons.filter((l) => P.done[l.id]).length; return { level: L.level, title: L.title, n, total: L.lessons.length }; });
    const days = Object.keys(P.days || {}).sort();
    const minutes = Object.values(P.days || {}).reduce((a, b) => a + (+b || 0), 0);
    const cut30 = ymd(new Date(Date.now() - 29 * DAYMS));
    const by = P.byear || {};
    const songs = Object.entries(P.songs || {}).map(([id, r]) => ({ id, r, s: U.song(id) }))
      .filter((x) => x.s && (x.r.plays || x.r.best || (x.r.master && x.r.master.ph && Object.values(x.r.master.ph).some((v) => v.length)) || by[x.s.id]))
      .concat(Object.keys(by).filter((id) => !(P.songs || {})[id] && U.song(id)).map((id) => ({ id, r: {}, s: U.song(id) })))
      .sort((a, b) => (b.r.best || 0) - (a.r.best || 0) || a.s.title.localeCompare(b.s.title));
    const well = songs.filter((x) => (x.r.best || 0) >= 80);
    const due = songs.filter((x) => x.r.due && x.r.due <= today);
    const chor = SH.choraleBook ? SH.choraleBook.all() : [];
    const chorDone = chor.filter((s) => ((P.songs[s.id] || {}).master || {}).done);
    const skills = (SH.coach ? SH.coach.SKILLS : []).map((k) => { const v = (P.skills || {})[k.id] || { xp: 0, n: 0 }; return { ...k, v, rank: SH.coach.rank(v.xp) }; });
    const tech = P.tech || {};
    const techKeys = SH.technique ? SH.technique.MAJ.concat(SH.technique.MIN).filter((k) => tech[k]) : [];
    const sight = P.sight || { grade: 0, hist: [] };
    const sh = sight.hist || [];
    const last10 = sh.slice(-10);
    const exams = SH.exam ? Object.keys(P.exams || {}).map(Number).sort((a, b) => a - b).map((g) => ({ g, ...P.exams[g], title: SH.exam.GRADES[g].title })) : [];
    return {
      name: P.name || '', today, levels, lessonsAll, done, next, journey, days, minutes, last30: days.filter((d) => d >= cut30).length,
      streak: U.streak ? U.streak() : 0, talents: P.talents || 0, songs, well, due, chor, chorDone, skills, tech, techKeys,
      sight, sh, sightAvg: last10.length ? last10.reduce((a, b) => a + b.acc, 0) / last10.length : null,
      sightTop: sh.reduce((a, b) => Math.max(a, b.g || 0), 0), exams, byear: Object.entries(by).filter(([id, r]) => r.done && U.song(id)),
      journal: (P.journal || []).filter((j) => j.note && j.note !== 'Practice session').slice(-8).reverse(), placed: P.placed
    };
  }

  // ------------------------------------------------------------------ the practice calendar
  // one cell per day for the last 16 weeks; the shade says how long (an ordinal wine ramp,
  // checked for even steps and for contrast against the page in light and dark)
  const bin = (v) => (v == null ? 0 : v < 15 ? 1 : v < 30 ? 2 : v < 60 ? 3 : 4);
  const BIN_T = ['No practice', 'Practised (under 15 min or not timed)', '15–29 min', '30–59 min', '1 hour or more'];
  function calendar() {
    const end = new Date(); end.setHours(12, 0, 0, 0);
    const dow = (end.getDay() + 6) % 7; // Monday = 0
    const start = new Date(end.getTime() - (dow + (WEEKS - 1) * 7) * DAYMS);
    const cells = [], months = [];
    let lastM = -1, active = 0, mins = 0;
    for (let w = 0; w < WEEKS; w++) {
      const wd = new Date(start.getTime() + w * 7 * DAYMS);
      if (wd.getMonth() !== lastM) { months.push(`<span style="grid-column:${w + 2}">${wd.toLocaleDateString(undefined, { month: 'short' })}</span>`); lastM = wd.getMonth(); }
      for (let d = 0; d < 7; d++) {
        const day = new Date(start.getTime() + (w * 7 + d) * DAYMS);
        const k = ymd(day), future = day > end;
        const v = (P.days || {})[k];
        if (v != null && !future) { active++; mins += +v || 0; }
        const b = future ? -1 : bin(v);
        const tip = `${day.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}: ${future ? '' : v == null ? 'no practice' : v ? v + ' min' : 'practised'}`;
        cells.push(`<i class="rp-d b${b}" style="grid-column:${w + 2};grid-row:${d + 2}" title="${esc(tip)}"></i>`);
      }
    }
    const list = Object.entries(P.days || {}).filter(([k]) => k >= ymd(start)).sort().reverse();
    return `<div class="rp-cal" role="img" aria-label="${esc(`Practice calendar: practised on ${active} of the last ${WEEKS * 7} days`)}">
        <div class="rp-calgrid">${months.join('')}<span class="rp-dl" style="grid-row:2">Mon</span><span class="rp-dl" style="grid-row:4">Wed</span><span class="rp-dl" style="grid-row:6">Fri</span><span class="rp-dl" style="grid-row:8">Sun</span>${cells.join('')}</div>
        <div class="rp-legend">${BIN_T.map((t, i) => `<span><i class="rp-d b${i}"></i>${esc(t)}</span>`).join('')}</div>
      </div>
      <p class="rp-note">Practised on <b>${active}</b> of the last ${WEEKS * 7} days${mins ? `, <b>${mins}</b> minutes timed with the practice journal` : ''}. Days count when a lesson, song or trainer was used; minutes count only when the journal timer was running.</p>
      ${list.length ? `<details class="rp-list"><summary>Show the days as a list</summary><table class="rp-t"><thead><tr><th>Day</th><th>Minutes timed</th></tr></thead><tbody>${list.map(([k, v]) => `<tr><td>${esc(fmt(k))}</td><td>${v ? v : '–'}</td></tr>`).join('')}</tbody></table></details>` : ''}`;
  }

  // ------------------------------------------------------------------ advice
  function nextSteps(d) {
    const out = [];
    if (d.next) out.push(`<b>Next lesson:</b> Level ${d.next.level}, “${esc(d.next.title)}”.`);
    const tried = d.skills.filter((k) => k.v.n);
    const weak = d.skills.filter((k) => !k.v.n).map((k) => k.name);
    if (weak.length && d.done.length >= 6) out.push(`<b>Not yet practised:</b> ${esc(weak.join(', '))}. A few minutes a week on each keeps the musician balanced.`);
    const low = tried.filter((k) => k.v.avg != null && k.v.avg < 0.75).sort((a, b) => a.v.avg - b.v.avg)[0];
    if (low) out.push(`<b>Needs care:</b> ${esc(low.name)} (recent accuracy ${pct(low.v.avg)}). Slow it down: accuracy first, then speed.`);
    if (d.due.length) out.push(`<b>Hymns due for review:</b> ${d.due.slice(0, 5).map((x) => '“' + esc(x.s.title) + '”').join(', ')}${d.due.length > 5 ? ` and ${d.due.length - 5} more` : ''}. Reviewing at the right time is what keeps a hymn for life.`);
    if (SH.exam) { const g = SH.exam.suggested(); const e = (P.exams || {})[g]; out.push(`<b>Exam:</b> Grade ${g} (${esc(SH.exam.GRADES[g].title)})${e ? `, best so far ${e.best}/100` : ' is the one to prepare for'}.`); }
    if (SH.technique && d.done.length >= 10) out.push(`<b>Key of the day for technique:</b> ${esc(T.pretty(SH.technique.keyOfTheDay().replace(/m$/, ' minor')))}.`);
    if (d.last30 < 12 && d.done.length) out.push(`<b>Practice habit:</b> ${d.last30} day${d.last30 === 1 ? '' : 's'} in the last 30. Fifteen minutes on most days does more than one long session a week.`);
    return out;
  }

  // ------------------------------------------------------------------ the report itself
  function body(d) {
    const lessonsTotal = d.lessonsAll.length;
    const curLevel = (d.journey.find((j) => j.n < j.total) || d.journey[d.journey.length - 1] || { level: 0 }).level;
    const tiles = [
      [d.done.length + ' / ' + lessonsTotal, 'lessons completed'],
      ['Level ' + curLevel, 'working on now'],
      [d.well.length, 'hymns and pieces played well (80%+)'],
      [d.days.length, 'days of practice in all'],
      [d.streak, 'day streak'],
      [d.exams.filter((e) => e.best >= 66).length, 'graded exams passed']
    ];
    const steps = nextSteps(d);
    const sg = d.sight.grade && SH.sight ? SH.sight.GRADES[d.sight.grade] : null;
    const exItems = SH.technique ? SH.technique.EXS : [];
    return `
      <div class="rp-tiles">${tiles.map(([v, t]) => `<div class="rp-tile"><b>${esc(v)}</b><span>${esc(t)}</span></div>`).join('')}</div>

      <h2>Practice</h2>
      ${calendar()}

      ${steps.length ? `<h2>What to work on next</h2><ul class="rp-next">${steps.map((s) => `<li>${s}</li>`).join('')}</ul>` : ''}

      <h2>The journey through the lessons</h2>
      ${d.placed ? `<p class="rp-note">Placed at level ${d.placed.level} by the placement check on ${esc(fmt(d.placed.at))}; earlier lessons are counted as done.</p>` : ''}
      <table class="rp-t rp-journey"><thead><tr><th>Level</th><th>Title</th><th>Lessons</th><th class="rp-wide">Progress</th></tr></thead><tbody>
        ${d.journey.map((j) => `<tr><td>${j.level}</td><td>${esc(j.title)}</td><td>${j.n} / ${j.total}</td><td class="rp-wide">${meter(j.n / Math.max(1, j.total), `${j.n} of ${j.total} lessons`)}${j.n === j.total ? ' <span class="rp-ok">Complete</span>' : ''}</td></tr>`).join('')}
      </tbody></table>

      <h2>Musicianship skills</h2>
      <p class="rp-note">Each skill grows with practice: Beginning, Growing, Steady, Skilled, Advanced, Expert, Master. Recent accuracy is a running average of the last few tries.</p>
      <table class="rp-t"><thead><tr><th>Skill</th><th>Rank</th><th class="rp-wide">Toward the next rank</th><th>Recent accuracy</th><th>Times practised</th></tr></thead><tbody>
        ${d.skills.map((k) => { const f = k.rank.next ? (k.v.xp - k.rank.at) / (k.rank.next - k.rank.at) : 1; return `<tr><td><b>${esc(k.name)}</b><br><small>${esc(k.d)}</small></td><td>${esc(k.rank.name)}</td><td class="rp-wide">${meter(f, k.rank.next ? `${Math.round(f * 100)}% of the way to ${k.rank.nextName}` : 'highest rank')}</td><td>${k.v.avg != null ? pct(k.v.avg) : '–'}</td><td>${k.v.n || 0}</td></tr>`; }).join('')}
      </tbody></table>

      <h2>Hymns and pieces</h2>
      ${d.songs.length ? `<p class="rp-note">${d.well.length} played well (80% or more)${d.byear.length ? ` · ${d.byear.length} learned by ear` : ''}${d.chor.length ? ` · ${d.chorDone.length} of ${d.chor.length} chorales in the Chorale Book mastered` : ''}.</p>
      <table class="rp-t"><thead><tr><th>Title</th><th>Language</th><th>Level</th><th>Best</th><th>Step by step</th><th>By ear</th><th>Last played</th><th>Review</th></tr></thead><tbody>
        ${d.songs.map(({ s, r }) => { const m = r.master; const be = (P.byear || {})[s.id]; return `<tr><td><b>${esc(s.title)}</b>${s.titleNative && s.titleNative !== s.title ? `<br><small lang="${esc(s.lang)}">${esc(s.titleNative)}</small>` : ''}</td><td>${esc(LANG[s.lang] || s.lang || '')}</td><td>${s.level ?? '–'}</td><td>${r.best ? r.best + '%' : '–'}</td><td>${m && m.done ? '<span class="rp-ok">Mastered</span>' : m ? 'Learning' : '–'}</td><td>${be && be.done ? '<span class="rp-ok">Yes</span>' + ((be.keys || []).length > 1 ? ` (${be.keys.length} keys)` : '') : be && (be.ph || []).length ? 'Learning' : '–'}</td><td>${esc(fmt(r.last))}</td><td>${r.due ? (r.due <= d.today ? '<b>Due now</b>' : esc(fmt(r.due))) : '–'}</td></tr>`; }).join('')}
      </tbody></table>` : '<p class="rp-note">No hymns played yet.</p>'}

      <h2>Technique in every key</h2>
      ${d.techKeys.length ? `<p class="rp-note">Best quality for each exercise (accuracy and evenness together). A tick means every hand has reached 70% or more.</p>
      <table class="rp-t rp-tech"><thead><tr><th>Key</th>${exItems.map((e) => `<th>${esc(e.short)}</th>`).join('')}<th class="rp-wide">Mastered in this key</th></tr></thead><tbody>
        ${d.techKeys.map((k) => { const t = d.tech[k]; const km = SH.technique.keyMastery(k); return `<tr><td><b>${esc(T.pretty(k.replace(/m$/, ' minor')))}</b></td>${exItems.map((e) => { const cs = e.hands.map((h) => t[e.id + ':' + h]).filter(Boolean); if (!cs.length) return '<td>–</td>'; const best = Math.max(...cs.map((c) => c.best || 0)); const all = e.hands.every((h) => (t[e.id + ':' + h] || {}).best >= 70); return `<td>${best}%${all ? ' <span class="rp-ok" aria-label="all hands">✓</span>' : ''}</td>`; }).join('')}<td class="rp-wide">${meter(km.pct, `${km.done} of ${km.total} items`)} <small>${km.done} of ${km.total}</small></td></tr>`; }).join('')}
      </tbody></table>` : '<p class="rp-note">The technique trainer has not been used yet.</p>'}

      <h2>Sight-reading</h2>
      ${d.sh.length ? `<p>Reading at <b>grade ${d.sight.grade || d.sightTop}</b>${sg ? ` (${esc(sg.name)})` : ''}. <b>${d.sh.length}</b> brand-new piece${d.sh.length === 1 ? '' : 's'} read${d.sightAvg != null ? `; the last ${Math.min(10, d.sh.length)} averaged <b>${Math.round(d.sightAvg)}%</b>` : ''}.</p>` : '<p class="rp-note">No sight-reading yet.</p>'}

      <h2>Graded exams</h2>
      ${d.exams.length ? `<table class="rp-t"><thead><tr><th>Grade</th><th>Title</th><th>Best mark</th><th>Result</th><th>Date of best</th><th>Attempts</th></tr></thead><tbody>
        ${d.exams.map((e) => `<tr><td>${e.g}</td><td>${esc(e.title)}</td><td>${e.best} / 100</td><td>${e.best >= 66 ? `<span class="rp-ok">${esc(SH.exam.band(e.best))}</span>` : esc(SH.exam.band(e.best))}</td><td>${esc(fmt(e.bestDate || e.date))}</td><td>${e.tries || 1}</td></tr>`).join('')}
      </tbody></table>` : '<p class="rp-note">No exams taken yet.</p>'}

      ${d.journal.length ? `<h2>From the practice journal</h2><ul class="rp-journal">${d.journal.map((j) => `<li><span>${esc(fmt(j.date))}</span> ${esc(j.note)}</li>`).join('')}</ul>` : ''}

      <h2>Comments</h2>
      <div class="rp-comments">
        <div><b>Teacher</b><div class="rp-lines"></div><span>Signed</span></div>
        <div><b>Parent or guardian</b><div class="rp-lines"></div><span>Signed</span></div>
      </div>
      <p class="rp-verse">“And whatsoever ye do, do it heartily, as to the Lord, and not unto men.” Colossians 3:23</p>`;
  }

  // the stand-alone file: the same report, light colours, ready to print
  const FILE_CSS = `body{font:15px/1.5 Georgia,'Times New Roman',serif;color:#1b1418;margin:0 auto;max-width:980px;padding:28px}
h1{font-size:30px;margin:0}h2{font-size:20px;margin:28px 0 8px;color:#7d1d2f;border-bottom:1px solid #e6dfe2;padding-bottom:4px}
.rp-head p{margin:4px 0;color:#6d5f66}small{color:#6d5f66}
${'' /* shared rules follow */}`;
  const SHARED = `.rp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:16px 0}
.rp-tile{border:1px solid var(--line,#e6dfe2);border-radius:12px;padding:10px 12px}.rp-tile b{display:block;font-size:24px;line-height:1.2}.rp-tile span{font-size:13px;color:var(--muted,#6d5f66)}
.rp-t{border-collapse:collapse;width:100%;font-size:14px;margin:6px 0 4px}.rp-t th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.03em;color:var(--muted,#6d5f66);border-bottom:1px solid var(--line,#e6dfe2);padding:6px 8px}
.rp-t td{border-bottom:1px solid var(--line,#f0eaec);padding:6px 8px;vertical-align:top}.rp-wide{min-width:140px}
.rp-meter{display:inline-block;width:110px;height:8px;border-radius:4px;background:var(--line,#f1e9ec);vertical-align:middle;overflow:hidden}.rp-meter i{display:block;height:100%;border-radius:4px;background:var(--wine,#7d1d2f)}
.rp-ok{color:var(--ok,#1a7f4b);font-weight:700}.rp-note{color:var(--muted,#6d5f66);font-size:14px;margin:4px 0 8px}
.rp-calgrid{display:grid;grid-template-columns:34px repeat(${WEEKS},14px);grid-template-rows:16px repeat(7,14px);gap:3px;font-size:11px;color:var(--muted,#6d5f66);overflow-x:auto}
.rp-calgrid>span:not(.rp-dl){grid-row:1;white-space:nowrap}.rp-dl{grid-column:1;line-height:14px}
.rp-d{display:inline-block;width:14px;height:14px;border-radius:3px;background:var(--soft,#f4eff1);box-shadow:inset 0 0 0 1px var(--line,#e6dfe2)}
.rp-d.b-1{background:transparent;box-shadow:none}.rp-d.b1{background:var(--rp1,#dc95a4);box-shadow:none}.rp-d.b2{background:var(--rp2,#b44860);box-shadow:none}.rp-d.b3{background:var(--rp3,#7d1d2f);box-shadow:none}.rp-d.b4{background:var(--rp4,#4f0f1c);box-shadow:none}
.rp-legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;color:var(--muted,#6d5f66);margin:10px 0 0}.rp-legend span{display:inline-flex;align-items:center;gap:6px}
.rp-list summary{cursor:pointer;color:var(--wine,#7d1d2f);font-size:14px}.rp-list table{max-width:340px}
.rp-next{padding-left:20px}.rp-next li{margin:4px 0}
.rp-journal{list-style:none;padding:0}.rp-journal li{margin:4px 0}.rp-journal span{color:var(--muted,#6d5f66);font-size:13px;margin-right:6px}
.rp-comments{display:grid;grid-template-columns:1fr 1fr;gap:20px}.rp-comments>div{border:1px solid var(--line,#e6dfe2);border-radius:12px;padding:12px}
.rp-lines{height:120px;background:repeating-linear-gradient(transparent 0 29px,var(--line,#e6dfe2) 29px 30px);margin:6px 0}.rp-comments span{font-size:13px;color:var(--muted,#6d5f66)}
.rp-verse{text-align:center;font-style:italic;color:var(--muted,#6d5f66);margin:26px 0 6px}
@media print{body{padding:0}.rp-list{display:none}h2{break-after:avoid}tr,.rp-tile{break-inside:avoid}}`;

  function fileHtml(d) {
    const who = d.name || 'Learner';
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Skillful Hands progress report: ${esc(who)}, ${esc(fmt(d.today))}</title><style>${FILE_CSS}${SHARED}</style></head><body>
      <div class="rp-head"><h1>Skillful Hands: progress report</h1><p><b>${esc(who)}</b> · ${esc(fmt(d.today))} · ${d.talents} talents earned</p></div>
      ${body(d)}
      <p class="rp-note" style="text-align:center">Made by the Skillful Hands keyboard course. The marks come from the learner's own practice in the app.</p></body></html>`;
  }

  function page(root) {
    if (!document.getElementById('rp-css')) { const st = document.createElement('style'); st.id = 'rp-css'; st.textContent = SHARED; document.head.appendChild(st); }
    const d = data();
    root.innerHTML = `<section class="band"><div class="wrap">
        <p class="crumb"><a href="#practice">${U.icon.back} Practice room</a></p>
        <h1>Progress report</h1>
        <p class="sub">Everything so far on one page, for parents and teachers. Download it to send to a teacher, or print it and write your comments at the end.</p>
        <div class="row rp-actions">
          <label class="rp-name">Learner’s name <input type="text" value="${esc(d.name)}" placeholder="Name" maxlength="60" data-a="name"></label>
          <button class="btn primary" data-a="dl">${U.icon.download || ''} Download the report</button>
          <button class="btn" data-a="print">Print</button>
        </div>
      </div></section>
      <section class="wrap report">${body(d)}</section>`;
    root.addEventListener('change', (e) => { if (e.target.dataset.a === 'name') { P.name = e.target.value.trim(); U.saveProgress(); } });
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'dl') { const dd = data(); U.download(`skillful-hands-report-${(dd.name || 'learner').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${dd.today}.html`, fileHtml(dd), 'text/html'); }
      if (a.dataset.a === 'print') { try { window.print(); } catch (err) { U.toast('Printing is not available here: download the report and print it from there.'); } }
    });
    return () => {};
  }

  SH.report = { page, data, fileHtml, SHARED_CSS: SHARED };
})();
