/* Skillful Praise — web app for the RJTTED02 course. */
{
  const DM = window.DM;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = DM.md.esc;
  const E = DM.engine;
  const TR = new DM.Transport(E);
  const N = DM.notation;

  /* ------------------------------ storage ------------------------------ */
  const KEY = 'rjdm.v1';
  const defaults = () => ({ checks: {}, journal: [], services: [], noteMap: null, layout: null, layoutInfo: null, pedals: null, settings: { latency: 0, midiSound: false }, timing: [], last: 'c00', player: 'L1-05', rud: 'R01', svc: 0 });
  let S = defaults();
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const parseDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

  const CHAPTERS = DM.course;
  const APPX = DM.appendix;
  const ALLDOCS = CHAPTERS.concat(APPX.map((a) => Object.assign({ part: 'Appendices', level: null, checks: [] }, a)));
  const docById = (id) => ALLDOCS.find((c) => c.id === id);
  const chapProgress = (c) => { const n = (c.checks || []).length; const d = (c.checks || []).filter((_, i) => S.checks[c.id + ':' + i]).length; return { n, d }; };
  function levelProgress(lv) {
    let n = 0, d = 0;
    for (const c of CHAPTERS) if (c.level === lv) { const p = chapProgress(c); n += p.n; d += p.d; }
    return n ? d / n : 0;
  }
  function currentLevel() { for (let l = 0; l <= 5; l++) if (levelProgress(l) < 0.999) return l; return 5; }

  /* ------------------------------ sound control ------------------------------ */
  let active = null; // object with stop()
  function stopAll() { TR.stop(); if (active && active.onStopped) active.onStopped(); active = null; $('#stopAll').hidden = true; }
  $('#stopAll').addEventListener('click', stopAll);
  function claim(owner) { if (active && active !== owner) stopAll(); active = owner; $('#stopAll').hidden = false; }

  /* ------------------------------ Pattern player ------------------------------ */
  const INSTN = { HH: 'Hi-hat', CR: 'Crash', SN: 'Snare', T1: 'Mid tom', T2: 'Low tom', BD: 'Kick', HP: 'HH foot' };
  // Plain-language descriptions, for players who do not yet know the names of the drums.
  const DESC = {
    HH: '<b>Hi-hat</b> — a short “tss” cymbal that keeps the steady beat. On the RJTTED02 it rings open unless you hold the hi-hat pedal down.',
    SN: '<b>Snare</b> — the sharp “crack” you play on beats 2 and 4.',
    CR: '<b>Crash</b> — the big splashing cymbal that rings a long time; it marks the start of a new section.',
    T1: '<b>Mid tom</b> (Tom 1) — a round “dum”, the higher of the two toms.',
    T2: '<b>Low tom</b> (Tom 2) — a deep “doom”, the lower of the two toms.',
  };
  const DEFAULT_LAYOUT = { UL: 'CR', LL: 'HH', C: 'SN', UR: 'T1', LR: 'T2' };
  class Player {
    constructor(el, p, opt) {
      this.el = el; this.p = p; this.opt = opt || {};
      this.bpm = p.bpm ? p.bpm[0] : 80;
      this.view = 'notation'; this.mutes = new Set(); this.click = true; this.countIn = true;
      this.ladder = { on: false, inc: 4, every: 4, goal: p.bpm ? p.bpm[1] : 120, occ: false };
      this.pan = !!this.opt.pan;
      this.build();
    }
    meta() {
      const p = this.p;
      const unit = N.isCompound(N.parseTS(p.ts)) ? ' (dotted quarter)' : N.parseTS(p.ts).d === 8 ? ' (eighth note)' : '';
      return `${esc(p.ts)} · ${p.bpm ? p.bpm[0] + '–' + p.bpm[1] + ' BPM' + unit : ''}${p.level != null ? ' · Level ' + p.level : ''}`;
    }
    build() {
      const p = this.p, full = this.opt.full;
      const used = N.prepare(p);
      const insts = Object.keys(used.tracks).filter((k) => /[^-]/.test(used.tracks[k]));
      this.el.classList.add('ex');
      if (this.opt.full) this.el.classList.add('full');
      this.el.innerHTML = `
        <div class="ex-head"><span class="id">${esc(p.id)}</span><h4>${esc(p.title)}</h4><span class="meta">${this.meta()}</span></div>
        <div class="ex-nt"></div>
        ${p.tip ? `<p class="ex-tip">${DM.md.inline(p.tip)}</p>` : ''}
        <div class="ex-ctl">
          <button class="btn primary play">Play</button>
          <div class="tempo"><button class="round dn" aria-label="Slower">−</button><output>${this.bpm}</output><button class="round up" aria-label="Faster">+</button><small>BPM</small></div>
          <button class="chip clk" aria-pressed="true">Click</button>
          ${full ? `<button class="chip cin" aria-pressed="true">Count-in</button><button class="chip vw" aria-pressed="false">Grid view</button>` : `<a class="chip" href="#player" data-open="${esc(p.id)}">Open in player</a>`}
          <span class="loopinfo"></span>
        </div>
        ${full ? `<div class="adv">
          <div><span class="note">I play these parts (mute them):</span><div class="chips mutes">${insts.map((k) => `<button class="chip" data-m="${k}" aria-pressed="false">${INSTN[k]}</button>`).join('')}</div></div>
          <label class="chk"><input type="checkbox" class="lad"> Tempo ladder</label>
          <label>+BPM <input type="number" class="linc" min="1" max="20" value="4"></label>
          <label>every loops <input type="number" class="levery" min="1" max="32" value="4"></label>
          <label>goal <input type="number" class="lgoal" min="20" max="300" value="${this.ladder.goal}"></label>
          ${this.opt.pan ? `<label class="chk"><input type="checkbox" class="occ"> Slow–fast–slow</label><label class="chk"><input type="checkbox" class="panc" checked> Hands in left/right ear</label>` : ''}
        </div>` : ''}`;
      this.draw();
      const q = (s) => $(s, this.el);
      q('.play').addEventListener('click', () => (this.playing ? stopAll() : this.start()));
      q('.dn').addEventListener('click', () => this.setBpm(this.bpm - 4));
      q('.up').addEventListener('click', () => this.setBpm(this.bpm + 4));
      q('.clk').addEventListener('click', (e) => { this.click = !this.click; e.currentTarget.setAttribute('aria-pressed', this.click); });
      const open = q('[data-open]');
      if (open) open.addEventListener('click', () => { S.player = p.id; save(); });
      if (full) {
        q('.cin').addEventListener('click', (e) => { this.countIn = !this.countIn; e.currentTarget.setAttribute('aria-pressed', this.countIn); });
        q('.vw').addEventListener('click', (e) => { this.view = this.view === 'grid' ? 'notation' : 'grid'; e.currentTarget.setAttribute('aria-pressed', this.view === 'grid'); this.draw(); });
        $$('[data-m]', this.el).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.m; this.mutes.has(k) ? this.mutes.delete(k) : this.mutes.add(k); b.setAttribute('aria-pressed', this.mutes.has(k)); }));
        q('.lad').addEventListener('change', (e) => { this.ladder.on = e.target.checked; });
        q('.linc').addEventListener('change', (e) => { this.ladder.inc = +e.target.value || 4; });
        q('.levery').addEventListener('change', (e) => { this.ladder.every = +e.target.value || 4; });
        q('.lgoal').addEventListener('change', (e) => { this.ladder.goal = +e.target.value || 120; });
        if (this.opt.pan) {
          q('.occ').addEventListener('change', (e) => { this.ladder.occ = e.target.checked; if (e.target.checked) { this.ladder.on = true; q('.lad').checked = true; } });
          q('.panc').addEventListener('change', (e) => { this.pan = e.target.checked; });
        }
      }
    }
    draw() {
      const box = $('.ex-nt', this.el);
      const avail = box.clientWidth ? box.clientWidth - 24 : 760;
      const sc = this.opt.full ? 1.35 : 1;
      const r = this.view === 'grid' ? N.grid(this.p) : N.render(this.p, { maxWidth: Math.max(300, Math.min(this.opt.full ? 900 : 760, avail / sc)) });
      box.innerHTML = r.svg;
      this.cur = r.cursor;
      this.svg = $('svg', box);
      this.stepW = r.stepW || (r.cursor[0] && r.cursor[0].w) || 20;
      const layer = $('.dm-cursor-layer', this.svg);
      layer.innerHTML = '<rect class="dm-cursor" x="-100" y="0" width="0" height="0" rx="3"/>';
      this.rect = $('rect', layer);
      if (this.opt.full && this.view !== 'grid') { this.svg.style.width = Math.round(r.width * sc) + 'px'; this.svg.style.maxWidth = '100%'; }
    }
    setBpm(v) { this.bpm = Math.max(20, Math.min(300, Math.round(v))); $('.tempo output', this.el).textContent = this.bpm; }
    showStep(s) {
      const c = this.cur[s];
      if (!c || !this.rect) return;
      const w = c.w || this.stepW;
      this.rect.setAttribute('x', c.w ? c.x : c.x - w / 2);
      this.rect.setAttribute('y', c.y); this.rect.setAttribute('width', w); this.rect.setAttribute('height', c.h);
    }
    start() {
      claim(this);
      const p = this.p;
      const info = N.events(p);
      const by = Array.from({ length: info.total }, () => []);
      for (const e of info.ev) by[e.step].push(e);
      const beats = new Set();
      let acc = 0;
      for (const g of info.groups) { beats.add(acc); acc += g; }
      const spb = info.stepsPerBar;
      const cin = this.countIn ? spb : 0;
      let loops = 0, dir = 1;
      const start0 = this.bpm;
      this.playing = true;
      $('.play', this.el).textContent = 'Stop';
      const li = $('.loopinfo', this.el);
      li.textContent = '';
      const ok = TR.start({
        stepDur: () => N.stepSeconds(p, this.bpm),
        tick: (i, t, dur) => {
          if (i < cin) {
            if (beats.has(i % spb)) E.play(i === 0 ? 'CLK_HI' : 'CLK_MID', t, 0.95);
            return { cin: 1 };
          }
          const k = i - cin, s = k % info.total;
          if (s === 0 && k > 0) {
            loops++;
            const L = this.ladder;
            if (L.on && loops % L.every === 0) {
              if (L.occ && dir < 0) { this.bpm = Math.max(start0, this.bpm - L.inc); if (this.bpm <= start0) { L.on = false; } }
              else { this.bpm = Math.min(L.goal, this.bpm + L.inc); if (L.occ && this.bpm >= L.goal) dir = -1; }
            }
          }
          if (this.click && beats.has(s % spb)) E.play(s % spb === 0 ? 'CLK_HI' : 'CLK_LO', t, 0.85);
          for (const e of by[s]) {
            const base = e.inst === 'HO' ? 'HH' : e.inst;
            if (this.mutes.has(base)) continue;
            const pan = this.pan && e.hand ? (e.hand === 'R' ? 0.65 : -0.65) : undefined;
            if (e.kind === 'f') E.play(e.inst, t - 0.028, e.vel * 0.4, pan != null ? -pan : undefined);
            if (e.kind === 'd') { E.play(e.inst, t - 0.06, e.vel * 0.35, pan != null ? -pan : undefined); E.play(e.inst, t - 0.03, e.vel * 0.35, pan != null ? -pan : undefined); }
            if (e.kind === 'z') { for (let j = 0; j < 4; j++) E.play(e.inst, t + (dur / 4) * j, 0.45, pan); continue; }
            E.play(e.inst, t, e.vel, pan);
          }
          return { s, loops, bpm: this.bpm };
        },
        onVisual: (step, r) => {
          if (!r) return;
          if (r.cin) { li.textContent = 'Count-in…'; return; }
          this.showStep(r.s);
          $('.tempo output', this.el).textContent = r.bpm;
          li.textContent = `Loop ${r.loops + 1}`;
        },
      });
      if (!ok) { li.textContent = 'Audio is not available in this browser.'; this.onStopped(); }
    }
    onStopped() {
      this.playing = false;
      $('.play', this.el).textContent = 'Play';
      if (this.rect) this.rect.setAttribute('x', -100);
    }
  }
  DM.Player = Player;

  function mountPatterns(root) {
    $$('[data-pattern]', root).forEach((el) => {
      const p = DM.P[el.dataset.pattern];
      if (!p) return;
      const pl = new Player(el, p, {});
      if (el.dataset.kind === 'grid') { pl.view = 'grid'; pl.draw(); }
    });
  }

  /* ------------------------------ Router ------------------------------ */
  const VIEWS = ['today', 'course', 'lesson', 'player', 'metronome', 'rudiments', 'kit', 'timing', 'practice', 'journal', 'service', 'quiz', 'reference'];
  const inited = {};
  function route() {
    let h = (location.hash || '#today').slice(1);
    let arg = null;
    if (h.startsWith('lesson-')) { arg = h.slice(7); h = 'lesson'; }
    if (!VIEWS.includes(h)) h = 'today';
    if (active && !(active.keep && h === active.keep)) stopAll();
    if (finder && h !== 'kit') pfStop('');
    $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + h));
    $$('.tabs a').forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + (h === 'lesson' ? 'course' : h) ? 'page' : 'false'));
    const fn = { today: initToday, course: initCourse, lesson: () => showLesson(arg), player: initPlayer, metronome: initMetro, rudiments: initRud, kit: initKit, timing: initTiming, practice: initPractice, journal: initJournal, service: initService, quiz: initQuiz, reference: initRef }[h];
    fn && fn(!inited[h]);
    inited[h] = true;
    if (h !== 'lesson') window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ------------------------------ Today ------------------------------ */
  let heroLayout = null;
  function kitSVG(keys) { return DM.figure('kitmap', { layout: S.layout || DEFAULT_LAYOUT, keys, pedals: S.pedals || undefined }).svg; }
  function bindPads(root) {
    $$('.pad', root).forEach((g) => {
      const hit = (e) => {
        const k = g.dataset.k;
        let vel = 0.85;
        const c = $('circle.pad-face', g);
        if (c && e && e.clientX != null) {
          const r = c.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / (r.width / 2);
          vel = Math.max(0.3, Math.min(1, 1.05 - d * 0.6));
        }
        triggerInst(k, vel, 'screen', e && e.timeStamp);
      };
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(e); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(null); } });
    });
  }
  function flashPad(k) {
    $$(`.pad[data-k="${k === 'HO' ? 'HH' : k}"]`).forEach((g) => { g.classList.add('hit'); setTimeout(() => g.classList.remove('hit'), 110); });
  }
  function initToday(first) {
    const lk = JSON.stringify([S.layout, S.pedals]);
    if (first || heroLayout !== lk) { $('#heroKit').innerHTML = kitSVG(); bindPads($('#heroKit')); heroLayout = lk; }
    $('#heroKitNote').innerHTML = S.layoutInfo ? '' : 'The pad labels are a guess until the app learns your kit. <a href="#kit">Run the Pad finder</a> — it takes about a minute and needs no drum knowledge.';
    const lv = currentLevel();
    const tot = CHAPTERS.reduce((a, c) => a + chapProgress(c).n, 0), dn = CHAPTERS.reduce((a, c) => a + chapProgress(c).d, 0);
    $('#heroProgress').innerHTML = `<div class="prog">${DM.LEVELS.map((l) => `<i title="Level ${l.n}"><b style="width:${Math.round(levelProgress(l.n) * 100)}%"></b></i>`).join('')}</div><div class="progtxt">You are working on <b>Level ${lv} — ${esc(DM.LEVELS[lv].name)}</b> · ${dn} of ${tot} checklist items mastered</div>`;
    const next = CHAPTERS.find((c) => chapProgress(c).d < chapProgress(c).n) || CHAPTERS[0];
    const cb = $('#continueBtn');
    cb.href = '#lesson-' + (dn ? next.id : 'c00');
    cb.textContent = dn ? `Continue: ${next.title}` : 'Start the course';
    const d = new Date();
    const vi = (d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % DM.VERSES.length;
    const v = DM.VERSES[vi];
    $('#verseDay').innerHTML = `<p>${esc(v[1])}</p><cite>${esc(v[0])} (KJV)</cite>`;
    const mins = S.journal.filter((j) => (Date.now() - parseDay(j.date)) < 7 * 864e5).reduce((a, j) => a + (+j.min || 0), 0);
    const best = S.timing.length ? Math.max(...S.timing.map((t) => t.score)) : null;
    $('#todayCards').innerHTML = [
      `<div class="card"><h3>This week</h3><div class="big">${mins} min</div><p class="note">Practice logged in the last 7 days. Aim for 5 days a week.</p><a class="btn small" href="#journal">Open journal</a></div>`,
      `<div class="card"><h3>Next lesson</h3><p><b>${esc(next.title)}</b></p><p class="note">${esc(next.summary || '')}</p><a class="btn small" href="#lesson-${next.id}">Open lesson</a></div>`,
      `<div class="card"><h3>Timing</h3><div class="big">${best != null ? best : '—'}</div><p class="note">${best != null ? 'Your best timing-lab score.' : 'Take your first timing test to measure your steadiness.'}</p><a class="btn small" href="#timing">Timing lab</a></div>`,
    ].join('');
    $('#levelBars').innerHTML = DM.LEVELS.map((l) => { const pc = Math.round(levelProgress(l.n) * 100); return `<div class="lvl"><h4>Level ${l.n} · ${esc(l.name)}<small>${esc(l.span)}</small></h4><div class="bar"><b style="width:${pc}%"></b><span>${pc}% — ${esc(l.goal)}</span></div></div>`; }).join('');
  }

  /* ------------------------------ Course ------------------------------ */
  function initCourse() {
    let html = '', part = '';
    ALLDOCS.forEach((c) => {
      if (c.part !== part) { part = c.part; html += `<div class="part">${esc(part)}</div>`; }
      const pr = chapProgress(c);
      const num = c.id.startsWith('a') ? c.id.slice(1) : String(+c.id.slice(1));
      html += `<a class="chap" href="#lesson-${c.id}"><span class="num">${num}</span><span><h3>${esc(c.title.replace(/^Appendix [A-Z] — /, ''))}</h3>${c.summary ? `<p>${esc(c.summary)}</p>` : ''}</span><span class="pc ${pr.n && pr.d === pr.n ? 'done' : ''}">${pr.n ? `${pr.d}/${pr.n}` : c.level != null ? '' : ''}${c.level != null ? ` <span class="badge">L${c.level}</span>` : ''}</span></a>`;
    });
    $('#courseList').innerHTML = html;
  }
  function showLesson(id) {
    const c = docById(id) || CHAPTERS[0];
    S.last = c.id; save();
    const blocks = DM.md.parse(c.md);
    const body = DM.html.blocksToHTML(blocks, {
      pattern: (pid, kind) => `<div data-pattern="${esc(pid)}" data-kind="${kind}"></div>`,
      figure: (name) => (name === 'kitmap' ? `<figure class="fig"><div class="kitfig">${kitSVG()}</div><figcaption>${S.layoutInfo ? 'Your RJTTED02 seen from the drummer’s seat, as the Pad finder found it.' : 'The labels are a guess until you run the <a href="#kit">Pad finder</a>, which learns your own kit.'}</figcaption></figure>` : null),
    });
    const i = ALLDOCS.indexOf(c);
    const prev = ALLDOCS[i - 1], next = ALLDOCS[i + 1];
    const checks = (c.checks || []).map((t, j) => `<li><input type="checkbox" id="ck-${c.id}-${j}" data-ck="${c.id}:${j}" ${S.checks[c.id + ':' + j] ? 'checked' : ''}><label for="ck-${c.id}-${j}" style="color:var(--ink);font-weight:500;font-size:16px">${DM.md.inline(t)}</label></li>`).join('');
    $('#lesson').innerHTML = `
      <div class="kicker">${esc(c.part)}${c.level != null ? ` · Level ${c.level}` : ''}</div>
      <h1>${esc(c.title)}</h1>
      ${c.summary ? `<p class="lead">${esc(c.summary)}</p>` : ''}
      ${body}
      ${checks ? `<div class="mastery"><h3>Mastery checklist</h3><p class="note">Tick an item only when it meets the mastery standard: three in a row, relaxed, counting aloud, with the click — and again the next day.</p><ul class="mychecks">${checks}</ul></div>` : ''}
      <div class="lesson-nav">${prev ? `<a class="btn" href="#lesson-${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#lesson-${next.id}">${esc(next.title)} →</a>` : ''}</div>`;
    mountPatterns($('#lesson'));
    bindPads($('#lesson'));
    $$('[data-ck]', $('#lesson')).forEach((b) => b.addEventListener('change', () => { if (b.checked) S.checks[b.dataset.ck] = Date.now(); else delete S.checks[b.dataset.ck]; save(); }));
    window.scrollTo(0, 0);
  }

  /* ------------------------------ Player view ------------------------------ */
  let mainPlayer = null;
  function initPlayer(first) {
    if (first) {
      const cs = $('#pCat');
      for (const k in DM.CATS) cs.insertAdjacentHTML('beforeend', `<option value="${k}">${esc(DM.CATS[k])}</option>`);
      ['#pSearch', '#pLevel', '#pCat'].forEach((s) => $(s).addEventListener('input', listPatterns));
    }
    listPatterns();
    openPattern(S.player);
  }
  function listPatterns() {
    const q = $('#pSearch').value.trim().toLowerCase(), lv = $('#pLevel').value, cat = $('#pCat').value;
    const items = DM.patterns.filter((p) => (!lv || String(p.level) === lv) && (!cat || p.cat === cat) && (!q || (p.id + ' ' + p.title + ' ' + p.ts + ' ' + (p.style || '') + ' ' + p.cat).toLowerCase().includes(q)));
    let g = '', html = '';
    for (const p of items) {
      const grp = 'Level ' + p.level;
      if (grp !== g) { g = grp; html += `<div class="grp">${esc(g)} — ${esc(DM.LEVELS[p.level].name)}</div>`; }
      html += `<button data-id="${esc(p.id)}" aria-current="${p.id === S.player}"><b>${esc(p.id)}</b>${esc(p.title)}</button>`;
    }
    $('#pList').innerHTML = html || '<p class="note" style="padding:12px">No exercises match.</p>';
    $$('#pList button').forEach((b) => b.addEventListener('click', () => { openPattern(b.dataset.id); $$('#pList button').forEach((x) => x.setAttribute('aria-current', x === b)); }));
  }
  function openPattern(id) {
    const p = DM.P[id] || DM.P['L1-05'];
    if (mainPlayer && mainPlayer.playing) stopAll();
    S.player = p.id; save();
    const el = document.createElement('div');
    $('#playerMain').replaceChildren(el);
    mainPlayer = new Player(el, p, { full: true, pan: p.cat === 'rudiment' });
  }

  /* ------------------------------ Rudiments ------------------------------ */
  function initRud(first) {
    if (first) {
      let html = '', fam = '';
      for (const r of DM.rudiments) {
        if (r.family !== fam) { fam = r.family; html += `<div class="grp">${esc(fam)}</div>`; }
        html += `<button data-id="${r.id}" aria-current="${r.id === S.rud}"><b>${r.num}</b>${esc(r.name)}${r.essential ? ' ●' : ''}</button>`;
      }
      $('#rList').innerHTML = html;
      $$('#rList button').forEach((b) => b.addEventListener('click', () => { openRud(b.dataset.id); $$('#rList button').forEach((x) => x.setAttribute('aria-current', x === b)); }));
    }
    openRud(S.rud);
  }
  function openRud(id) {
    S.rud = id; save();
    const el = document.createElement('div');
    $('#rudMain').replaceChildren(el);
    const r = DM.rudiments.find((x) => x.id === id);
    new Player(el, DM.P[id], { full: true, pan: true });
    el.insertAdjacentHTML('afterend', `<p class="note">● marks the essential rudiments taught in Chapter 9. ${r && r.essential ? 'This is one of them.' : ''} Practise with both hands leading: after a set starting right, repeat it starting left.</p>`);
  }

  /* ------------------------------ Metronome ------------------------------ */
  const TS = [
    { l: '4/4', beats: 4, subs: [[1, 'Beats only'], [2, 'Eighths'], [3, 'Triplets'], [4, 'Sixteenths']] },
    { l: '3/4', beats: 3, subs: [[1, 'Beats only'], [2, 'Eighths'], [3, 'Triplets'], [4, 'Sixteenths']] },
    { l: '2/4', beats: 2, subs: [[1, 'Beats only'], [2, 'Eighths'], [3, 'Triplets'], [4, 'Sixteenths']] },
    { l: '5/4', beats: 5, subs: [[1, 'Beats only'], [2, 'Eighths']] },
    { l: '6/8', beats: 2, subs: [[3, 'Eighths'], [1, 'Big beats only'], [6, 'Sixteenths']] },
    { l: '9/8', beats: 3, subs: [[3, 'Eighths'], [1, 'Big beats only']] },
    { l: '12/8', beats: 4, subs: [[3, 'Eighths'], [1, 'Big beats only']] },
    { l: '7/8 (2+2+3)', beats: 7, groups: [2, 2, 3], subs: [[1, 'Eighths']] },
    { l: '5/8 (3+2)', beats: 5, groups: [3, 2], subs: [[1, 'Eighths']] },
  ];
  const M = { bpm: 80, ts: 0, sub: 1, accent: true, on: false, gap: false, gapOn: 2, gapOff: 2, speed: false, inc: 4, every: 8, max: 120, taps: [] };
  function initMetro(first) {
    if (!first) return;
    $('#mTs').innerHTML = TS.map((t, i) => `<option value="${i}">${t.l}</option>`).join('');
    const subsFill = () => { $('#mSub').innerHTML = TS[M.ts].subs.map(([v, l]) => `<option value="${v}">${l}</option>`).join(''); M.sub = TS[M.ts].subs[0][0]; drawBeats(); };
    subsFill();
    const setB = (v) => { M.bpm = Math.max(20, Math.min(300, Math.round(v))); $('#mBpm').value = M.bpm; $('#mBpmOut').textContent = M.bpm; };
    $('#mBpm').addEventListener('input', (e) => setB(+e.target.value));
    $('#mMinus').addEventListener('click', () => setB(M.bpm - 1));
    $('#mPlus').addEventListener('click', () => setB(M.bpm + 1));
    $('#mTs').addEventListener('change', (e) => { M.ts = +e.target.value; subsFill(); });
    $('#mSub').addEventListener('change', (e) => { M.sub = +e.target.value; });
    $('#mAccent').addEventListener('change', (e) => { M.accent = e.target.checked; });
    $('#mVol').addEventListener('input', (e) => { E.clickVol = +e.target.value; });
    $('#mGap').addEventListener('change', (e) => { M.gap = e.target.checked; });
    $('#mGapOn').addEventListener('change', (e) => { M.gapOn = Math.max(1, +e.target.value || 2); });
    $('#mGapOff').addEventListener('change', (e) => { M.gapOff = Math.max(1, +e.target.value || 2); });
    $('#mSpeed').addEventListener('change', (e) => { M.speed = e.target.checked; });
    $('#mSpeedInc').addEventListener('change', (e) => { M.inc = +e.target.value || 4; });
    $('#mSpeedEvery').addEventListener('change', (e) => { M.every = +e.target.value || 8; });
    $('#mSpeedMax').addEventListener('change', (e) => { M.max = +e.target.value || 120; });
    $('#mStart').addEventListener('click', () => (M.on ? stopAll() : startMetro()));
    $('#mTap').addEventListener('click', () => {
      const t = performance.now();
      M.taps = M.taps.filter((x) => t - x < 3000); M.taps.push(t);
      if (M.taps.length >= 2) { const iv = (M.taps[M.taps.length - 1] - M.taps[0]) / (M.taps.length - 1); setB(60000 / iv); }
      E.ensure(); E.play('STICK', 0, 0.7);
    });
    const pre = [['Reflective hymn', 66, 1], ['Moderate hymn 3/4', 88, 1], ['Moderate 4/4', 92, 0], ['Worship ballad', 68, 0], ['Bright processional', 112, 0], ['6/8 carol', 48, 4], ['12/8 gospel', 60, 6], ['Two-beat', 150, 0]];
    $('#mPresets').innerHTML = pre.map((p, i) => `<button class="chip" data-pre="${i}">${p[0]} · ${p[1]}</button>`).join('');
    $$('[data-pre]').forEach((b) => b.addEventListener('click', () => { const p = pre[+b.dataset.pre]; setB(p[1]); M.ts = p[2]; $('#mTs').value = p[2]; subsFill(); }));
    M.setB = setB;
  }
  function drawBeats() { const t = TS[M.ts]; $('#mBeats').innerHTML = Array.from({ length: t.beats }, (_, i) => `<i class="${i === 0 ? 'first' : ''}"></i>`).join(''); }
  function startMetro() {
    const owner = { onStopped: () => { M.on = false; $('#mStart').textContent = 'Start'; $$('#mBeats i').forEach((x) => x.classList.remove('on', 'mute')); $('#mStatus').textContent = ''; } };
    claim(owner);
    M.on = true; $('#mStart').textContent = 'Stop';
    const t = TS[M.ts];
    const gstarts = new Set();
    if (t.groups) { let a = 0; for (const g of t.groups) { gstarts.add(a); a += g; } }
    let lastBar = 0;
    TR.start({
      stepDur: () => 60 / M.bpm / M.sub,
      tick: (i, time) => {
        const per = t.beats * M.sub, pos = i % per, bar = Math.floor(i / per), beat = Math.floor(pos / M.sub), sub = pos % M.sub;
        if (M.speed && pos === 0 && bar > 0 && bar !== lastBar && bar % M.every === 0) { M.bpm = Math.min(M.max, M.bpm + M.inc); }
        lastBar = bar;
        const muted = M.gap && bar % (M.gapOn + M.gapOff) >= M.gapOn;
        if (!muted) {
          if (pos === 0 && M.accent) E.play('CLK_HI', time, 1);
          else if (sub === 0) E.play(t.groups && !gstarts.has(beat) ? 'CLK_LO' : 'CLK_MID', time, 0.9);
          else E.play('CLK_LO', time, 0.55);
        }
        return { beat, sub, muted, bar, bpm: M.bpm };
      },
      onVisual: (i, r) => {
        if (r.sub !== 0) return;
        $$('#mBeats i').forEach((x, j) => { x.classList.toggle('on', j === r.beat); x.classList.toggle('mute', r.muted); });
        if (M.setB && +$('#mBpmOut').textContent !== r.bpm) M.setB(r.bpm);
        $('#mStatus').textContent = `Bar ${r.bar + 1}${r.muted ? ' — silent: keep the time!' : ''}`;
      },
    });
  }

  /* ------------------------------ MIDI & keyboard input ------------------------------ */
  const GM = { HH: [42, 22], HO: [46, 26], HP: [44], SN: [38, 40, 37], T1: [48, 50, 47], T2: [45, 43, 41], CR: [49, 57, 55, 52, 51, 59], BD: [36, 35] };
  const noteMap = () => S.noteMap || GM;
  function instForNote(n) { const m = noteMap(); for (const k in m) if (m[k].includes(n)) return k; return null; }
  const KEYS = { f: 'HH', d: 'HO', u: 'CR', j: 'SN', k: 'T1', l: 'T2', ' ': 'BD', v: 'HP' };
  const KEYLAB = { HH: 'F', CR: 'U', SN: 'J', T1: 'K', T2: 'L', BD: 'Space', HP: 'V' };
  let learnFor = null;
  const listeners = new Set(); // timing lab etc.
  function triggerInst(k, vel, src, ts) {
    flashPad(k);
    for (const fn of listeners) fn(k, vel, src, ts);
    if (src === 'midi' && !S.settings.midiSound) return;
    E.play(k, 0, vel);
  }
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
    const view = (location.hash || '').slice(1);
    if (view === 'timing' && timingRun) { e.preventDefault(); timingHit(e.timeStamp); flashTap(); return; }
    if (view !== 'kit' && view !== 'today' && view !== '') return;
    const k = KEYS[e.key.toLowerCase()];
    if (k) { e.preventDefault(); triggerInst(k, 0.85, 'key', e.timeStamp); }
  });
  let midiAccess = null;
  const monLines = [];
  function midiMsg(e) {
    const [st, n, v] = e.data;
    if ((st & 0xf0) !== 0x90 || !v) return;
    if (finder && finder.mode === 'midi') { pfMidiNote(n, e.timeStamp); return; }
    if (learnFor) {
      const m = JSON.parse(JSON.stringify(noteMap()));
      for (const k in m) m[k] = m[k].filter((x) => x !== n);
      m[learnFor] = [n].concat(m[learnFor] || []);
      S.noteMap = m; save(); learnFor = null; drawNoteMap();
    }
    const k = instForNote(n);
    monLines.unshift(`note ${String(n).padStart(3)}  vel ${String(v).padStart(3)}  → ${k ? INSTN[k === 'HO' ? 'HH' : k] + (k === 'HO' ? ' (open)' : '') : 'unmapped'}`);
    monLines.length = Math.min(monLines.length, 6);
    const mon = $('#midiMon'); if (mon) mon.textContent = monLines.join('\n');
    if (timingRun) timingHit(e.timeStamp);
    if (k) triggerInst(k, Math.max(0.15, v / 127), 'midi', e.timeStamp);
  }
  async function connectMidi() {
    const st = $('#midiStatus');
    if (!navigator.requestMIDIAccess) { st.textContent = 'This browser does not offer Web MIDI. Use Chrome or Edge on a computer, opening the app file directly (MIDI may be blocked inside embedded previews).'; return; }
    try {
      midiAccess = await navigator.requestMIDIAccess();
      const hook = () => {
        const names = [];
        midiAccess.inputs.forEach((inp) => { inp.onmidimessage = midiMsg; names.push(inp.name); });
        st.textContent = names.length ? 'Listening to: ' + names.join(', ') : 'MIDI allowed, but no device found. Connect the kit by USB and switch it on.';
      };
      hook();
      midiAccess.onstatechange = hook;
    } catch (err) { st.textContent = 'MIDI access was refused or is blocked here. Open the app file directly in Chrome or Edge and allow MIDI.'; }
  }

  /* ------------------------------ Kit view ------------------------------ */
  const POSN = { UL: 'Upper left', LL: 'Lower left', C: 'Centre', UR: 'Upper right', LR: 'Lower right' };
  function initKit(first) {
    $('#kitBig').innerHTML = kitSVG(KEYLAB);
    bindPads($('#kitBig'));
    if (first) {
      $('#midiBtn').addEventListener('click', connectMidi);
      $('#midiSound').checked = !!S.settings.midiSound;
      $('#midiSound').addEventListener('change', (e) => { S.settings.midiSound = e.target.checked; save(); });
      $('#mapReset').addEventListener('click', () => { S.noteMap = null; save(); drawNoteMap(); });
      $('#pfMidi').addEventListener('click', pfStartMidi);
      $('#pfMic').addEventListener('click', pfStartMic);
      $('#pfCancel').addEventListener('click', () => pfStop('Pad finder stopped.'));
      $('#pfNone').addEventListener('click', pfNothing);
    }
    const lay = S.layout || { UL: 'CR', LL: 'HH', C: 'SN', UR: 'T1', LR: 'T2' };
    drawBadge();
    $('#layoutEd').innerHTML = Object.keys(POSN).map((pos) => `<div class="layrow"><b>${POSN[pos]}</b><select data-lpos="${pos}" aria-label="${POSN[pos]} pad">${['CR', 'HH', 'SN', 'T1', 'T2'].map((k) => `<option value="${k}" ${lay[pos] === k ? 'selected' : ''}>${INSTN[k]}</option>`).join('')}</select></div>`).join('') + '<button class="btn small" id="layReset">Reset layout</button>';
    $$('[data-lpos]').forEach((s) => s.addEventListener('change', () => { const l = Object.assign({}, S.layout || lay); l[s.dataset.lpos] = s.value; S.layout = l; S.layoutInfo = { how: 'hand', date: today() }; save(); initKit(false); }));
    $('#layReset').addEventListener('click', () => { S.layout = null; S.layoutInfo = null; S.pedals = null; save(); $('#pfResult').innerHTML = ''; initKit(false); });
    drawNoteMap();
  }
  function drawNoteMap() {
    const m = noteMap();
    const parts = [['HH', 'Hi-hat closed'], ['HO', 'Hi-hat open'], ['HP', 'Hi-hat pedal'], ['SN', 'Snare'], ['T1', 'Mid tom (Tom 1)'], ['T2', 'Low tom (Tom 2)'], ['CR', 'Crash'], ['BD', 'Kick']];
    $('#noteMap').innerHTML = parts.map(([k, l]) => `<div class="maprow"><b>${l}</b><input aria-label="${l} MIDI notes" data-map="${k}" value="${(m[k] || []).join(', ')}"><button class="btn small ${learnFor === k ? 'learning' : ''}" data-learn="${k}">${learnFor === k ? 'Strike pad…' : 'Learn'}</button></div>`).join('');
    $$('[data-map]').forEach((i) => i.addEventListener('change', () => { const mm = JSON.parse(JSON.stringify(noteMap())); mm[i.dataset.map] = i.value.split(/[,\s]+/).map(Number).filter((x) => x >= 0 && x < 128); S.noteMap = mm; save(); }));
    $$('[data-learn]').forEach((b) => b.addEventListener('click', () => { learnFor = learnFor === b.dataset.learn ? null : b.dataset.learn; if (!midiAccess) connectMidi(); drawNoteMap(); }));
  }


  /* ------------------------------ Pad finder ------------------------------ */
  const PF_STEPS = ['UL', 'LL', 'C', 'UR', 'LR', 'PL', 'PR'];
  const PF_NAME = { UL: 'upper-left', LL: 'lower-left', C: 'centre', UR: 'upper-right', LR: 'lower-right', PL: 'pedal under your LEFT foot', PR: 'pedal under your RIGHT foot' };
  let finder = null;
  function drawBadge() {
    const i = S.layoutInfo, b = $('#layoutBadge');
    b.className = 'layout-badge' + (i ? ' ok' : '');
    b.textContent = i ? `Pad labels: ${i.how === 'midi' ? 'read from your kit’s MIDI notes' : i.how === 'mic' ? 'found by listening to your kit' : 'set by hand'} (${i.date})` : 'Pad labels: a guess — run the Pad finder';
  }
  function pfTarget(pos) { $$('#kitBig .pad').forEach((g) => g.classList.toggle('target', g.dataset.pos === pos)); }
  function pfShow() {
    const f = finder, st = PF_STEPS[f.i], pedal = st[0] === 'P';
    pfTarget(st);
    $('#pfNone').hidden = !pedal;
    $('#pfStep').innerHTML = `Step ${f.i + 1} of 7: ` + (pedal ? `press the <b>${PF_NAME[st]}</b> once.` : `hit the glowing <b>${PF_NAME[st]}</b> pad${f.mode === 'mic' ? ` (hit ${f.hits + 1} of 2)` : ''}.`);
  }
  function pfStop(msg) {
    if (finder && finder.stopAudio) finder.stopAudio();
    finder = null;
    pfTarget(null);
    $('#pfNone').hidden = true; $('#pfCancel').hidden = true;
    $('#pfMidi').disabled = false; $('#pfMic').disabled = false;
    if (msg != null) $('#pfStep').textContent = msg;
  }
  function pfBegin(f) {
    finder = f;
    $('#pfResult').innerHTML = '';
    $('#pfMidi').disabled = true; $('#pfMic').disabled = true; $('#pfCancel').hidden = false;
    $('#kitBig').scrollIntoView({ block: 'nearest' });
  }
  function pfNext() {
    finder.i++;
    if (finder.i >= PF_STEPS.length) pfFinish(); else pfShow();
  }
  function pfNothing() {
    const f = finder; if (!f) return;
    const st = PF_STEPS[f.i];
    if (f.mode === 'midi') f.notes[st] = null; else f.pedals[st] = null;
    pfNext();
  }
  async function pfStartMidi() {
    pfStop('');
    if (!midiAccess) await connectMidi();
    let n = 0;
    if (midiAccess) midiAccess.inputs.forEach(() => n++);
    if (!n) { $('#pfStep').textContent = 'No kit found over USB. Connect the kit’s USB-C cable, switch the kit on and open the app file directly in Chrome or Edge — or use “Find by listening”.'; return; }
    pfBegin({ mode: 'midi', i: 0, notes: {}, last: -1e9 });
    pfShow();
  }
  function pfMidiNote(n, ts) {
    const f = finder, st = PF_STEPS[f.i];
    if (ts - f.last < 300) return; // one hit can send more than one note
    const fam = DM.padfind.gmFamily(n);
    if (st[0] !== 'P' && (fam === 'BD' || n === 44)) { $('#pfStep').innerHTML = 'That was a pedal. Hit the <b>glowing pad</b> with a stick.'; return; }
    f.notes[st] = n; f.last = ts;
    pfNext();
  }
  async function pfStartMic() {
    pfStop('');
    const ctx = E.ensure();
    if (!ctx || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('#pfStep').textContent = 'This browser cannot listen here. Open the app file directly in Chrome, Edge, Firefox or Safari — or use the USB cable.'; return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (err) { $('#pfStep').textContent = 'The microphone is blocked here. Open the app file directly in your browser and allow the microphone — or use the USB cable.'; return; }
    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(2048, 1, 1);
    const mute = ctx.createGain(); mute.gain.value = 0;
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
    const sr = ctx.sampleRate;
    pfBegin({ mode: 'mic', i: 0, hits: 0, feats: {}, pedals: {}, state: 'calib', noise: [], prev: null,
      stopAudio: () => { proc.onaudioprocess = null; proc.disconnect(); src.disconnect(); stream.getTracks().forEach((t) => t.stop()); } });
    $('#pfStep').textContent = 'Listening to the room — stay quiet for two seconds…';
    proc.onaudioprocess = (ev) => {
      const f = finder;
      if (!f || f.mode !== 'mic') return;
      const blk = new Float32Array(ev.inputBuffer.getChannelData(0));
      let sum = 0;
      for (let i = 0; i < blk.length; i++) sum += blk[i] * blk[i];
      const rms = Math.sqrt(sum / blk.length), now = performance.now();
      if (f.state === 'calib') {
        f.noise.push(rms);
        if (f.noise.length * blk.length / sr > 1.8) { const nz = f.noise.slice().sort((a, b) => a - b)[Math.floor(f.noise.length / 2)]; f.thr = Math.max(nz * 8, 0.006); f.state = 'armed'; pfShow(); }
        f.prev = blk;
      } else if (f.state === 'armed') {
        if (rms > f.thr) { f.cap = f.prev ? [f.prev, blk] : [blk]; f.len = f.cap.reduce((a, c) => a + c.length, 0); f.state = 'cap'; }
        else f.prev = blk;
      } else if (f.state === 'cap') {
        f.cap.push(blk); f.len += blk.length;
        if (f.len >= sr * 1.3) {
          const all = new Float32Array(f.len); let o = 0;
          for (const c of f.cap) { all.set(c, o); o += c.length; }
          f.state = 'cool'; f.coolAt = now; f.quiet = 0;
          $('#pfStep').textContent = 'Heard it — let it ring…';
          pfMicHit(DM.padfind.features(all, sr));
        }
      } else if (f.state === 'cool') {
        f.quiet = rms < f.thr * 1.2 ? f.quiet + 1 : 0;
        if (now - f.coolAt > 500 && (f.quiet >= 4 || now - f.coolAt > 2600)) { f.state = 'armed'; f.prev = blk; if (finder) pfShow(); }
      }
    };
  }
  function pfMicHit(ft) {
    const f = finder, st = PF_STEPS[f.i];
    if (st[0] === 'P') { f.pedals[st] = ft; f.i++; if (f.i >= PF_STEPS.length) pfFinish(); return; }
    (f.feats[st] = f.feats[st] || []).push(ft);
    f.hits++;
    if (f.hits >= 2) { f.hits = 0; f.i++; if (f.i >= PF_STEPS.length) pfFinish(); }
  }
  function pfFinish() {
    const f = finder;
    let r, pedals = 'normal';
    if (f.mode === 'midi') {
      r = DM.padfind.classifyMidi(f.notes);
      const fam = (n) => (n == null ? null : DM.padfind.gmFamily(n));
      if (fam(f.notes.PL) === 'BD' && fam(f.notes.PR) !== 'BD') pedals = 'swapped';
    } else {
      r = DM.padfind.classifyMic(f.feats);
      pedals = DM.padfind.classifyPedals(f.pedals) || 'normal';
    }
    const how = f.mode;
    pfStop('');
    if (!r.ok) {
      const pn = { UL: 'upper-left', LL: 'lower-left', C: 'centre', UR: 'upper-right', LR: 'lower-right' };
      $('#pfStep').textContent = r.problem.replace(/\b(UL|LL|C|UR|LR)\b/g, (m) => pn[m]) + ' Try again, or use “Find by listening”.';
      return;
    }
    S.layout = r.layout;
    S.pedals = pedals === 'swapped' ? 'swapped' : null;
    S.layoutInfo = { how, date: today(), unsure: r.unsure || [] };
    if (how === 'midi') { // teach the note map the notes this kit really sends
      const m = JSON.parse(JSON.stringify(noteMap()));
      for (const pos of DM.padfind.POS) {
        const k = r.layout[pos], n = f.notes[pos];
        if (k === 'HH') continue; // 42 closed / 46 open stay as they are
        for (const x in m) m[x] = m[x].filter((v) => v !== n);
        m[k] = [n].concat(m[k] || []);
      }
      S.noteMap = m;
    }
    save();
    initKit(false);
    const un = (r.unsure || []).map((u) => ({ cymbals: 'the two cymbals', snare: 'the snare', toms: 'the two toms' }[u]));
    $('#pfStep').innerHTML = '<b>Done.</b> Here is your kit:';
    $('#pfResult').innerHTML = `<ul class="pf-res">${DM.padfind.POS.map((pos) => `<li><b>${POSN[pos]}:</b> ${DESC[r.layout[pos]]}</li>`).join('')}
      <li><b>Pedals:</b> ${pedals === 'swapped' ? 'your kick pedal is under your <b>left</b> foot. For the usual set-up, swap the two pedals so the kick is under your right foot (left foot only if you play left-handed).' : 'kick under your right foot, hi-hat pedal under your left — the usual set-up.'}</li></ul>
      ${un.length ? `<p class="note">I was less sure about ${un.join(' and ')}. Run the finder again with firm, even hits — or use the USB cable for an exact answer.</p>` : ''}
      <p class="note">Every drawing and lesson in the app now uses this layout. Tap a pad on the drawing to hear the app’s version of that sound.</p>`;
  }

  /* ------------------------------ Timing lab ------------------------------ */
  let timingRun = null;
  function flashTap() { const b = $('#tPad'); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 90); }
  function initTiming(first) {
    if (first) {
      $('#tLat').value = S.settings.latency || 0;
      $('#tLat').addEventListener('change', (e) => { S.settings.latency = +e.target.value || 0; save(); });
      $('#tStart').addEventListener('click', () => (timingRun ? stopAll() : startTiming(false)));
      $('#tCal').addEventListener('click', () => (timingRun ? stopAll() : startTiming(true)));
      $('#tPad').addEventListener('pointerdown', (e) => { e.preventDefault(); flashTap(); if (timingRun) timingHit(e.timeStamp); else E.play('SN', 0, 0.8); });
    }
    drawTimingHistory();
  }
  function toCtxTime(evTs) {
    const ctx = E.ctx;
    return ctx.currentTime - (performance.now() - evTs) / 1000;
  }
  function startTiming(cal) {
    const ctx = E.ensure();
    if (!ctx) { $('#tStatus').textContent = 'Audio is not available in this browser.'; return; }
    const bpm = cal ? 80 : Math.max(30, Math.min(240, +$('#tBpm').value || 80));
    const sub = cal ? 1 : +$('#tSub').value;
    const bars = cal ? 4 : +$('#tBars').value;
    const beatsPerBar = 4;
    const total = (bars + 1) * beatsPerBar * sub; // + count-in bar
    const targets = [];
    const owner = { onStopped: () => finishTiming(), keep: 'timing' };
    claim(owner);
    timingRun = { cal, bpm, sub, targets, hits: [], cin: beatsPerBar * sub };
    $('#tStart').textContent = 'Stop'; $('#tStatus').textContent = cal ? 'Calibrating: tap quarter notes with the click after the count-in…' : 'One bar count-in, then play…';
    TR.start({
      length: total,
      stepDur: () => 60 / bpm / sub,
      tick: (i, t) => {
        const pos = i % (beatsPerBar * sub);
        if (i < timingRun.cin) { if (pos % sub === 0) E.play(pos === 0 ? 'CLK_HI' : 'CLK_MID', t, 1); return { cin: 1 }; }
        targets.push(t);
        if (pos % sub === 0) E.play(pos === 0 ? 'CLK_HI' : 'CLK_MID', t, 0.95);
        return {};
      },
      onVisual: (i, r) => { if (!r.cin) $('#tStatus').textContent = (timingRun && timingRun.cal ? 'Calibrating… ' : 'Playing… ') + `${timingRun ? timingRun.hits.length : 0} strokes`; },
      onEnd: () => { if (active === owner) stopAll(); },
    });
  }
  function timingHit(evTs) {
    const R = timingRun;
    if (!R || !E.ctx) return;
    const t = toCtxTime(evTs);
    const lat = (E.ctx.outputLatency || E.ctx.baseLatency || 0) + (R.cal ? 0 : (S.settings.latency || 0) / 1000);
    if (!R.targets.length) return;
    let best = null;
    for (const x of R.targets) { const d = t - (x + lat); if (!best || Math.abs(d) < Math.abs(best)) best = d; }
    const step = 60 / R.bpm / R.sub;
    if (best != null && Math.abs(best) < step / 2) { R.hits.push(best * 1000); drawTiming(R.hits); }
  }
  function statsOf(h) {
    const n = h.length;
    const mean = h.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(h.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
    const w15 = h.filter((x) => Math.abs(x) <= 15).length / n, w30 = h.filter((x) => Math.abs(x) <= 30).length / n;
    const score = Math.max(0, Math.min(100, Math.round(100 - Math.abs(mean) * 0.8 - sd * 1.6)));
    return { n, mean, sd, w15, w30, score };
  }
  function drawTiming(h) {
    if (!h.length) return;
    const s = statsOf(h);
    $('#tStats').innerHTML = [
      [`${s.mean >= 0 ? '+' : ''}${s.mean.toFixed(0)} ms`, s.mean >= 0 ? 'average: late' : 'average: early'], [`${s.sd.toFixed(0)} ms`, 'spread (lower is steadier)'],
      [`${Math.round(s.w15 * 100)}%`, 'within ±15 ms'], [String(s.score), 'timing score'],
    ].map(([b, l]) => `<div class="stat"><b>${b}</b><span>${l}</span></div>`).join('');
    const svg = $('#tPlot'), W = svg.clientWidth || 600, H = 240, lim = 80;
    const y = (v) => H / 2 - (Math.max(-lim, Math.min(lim, v)) / lim) * (H / 2 - 14);
    let g = `<line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="var(--acc)" stroke-width="2"/>`;
    for (const v of [-50, -25, 25, 50]) g += `<line x1="34" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".15"/><text x="4" y="${y(v) + 4}" font-size="11" fill="currentColor" opacity=".7">${v > 0 ? '+' : ''}${v}</text>`;
    g += `<text x="${W - 6}" y="14" font-size="12" text-anchor="end" fill="currentColor" opacity=".7">late</text><text x="${W - 6}" y="${H - 6}" font-size="12" text-anchor="end" fill="currentColor" opacity=".7">early</text>`;
    const dx = (W - 44) / Math.max(1, h.length - 1);
    g += `<polyline fill="none" stroke="currentColor" stroke-opacity=".35" points="${h.map((v, i) => `${40 + i * dx},${y(v)}`).join(' ')}"/>`;
    g += h.map((v, i) => `<circle cx="${40 + i * dx}" cy="${y(v)}" r="3.5" fill="${Math.abs(v) <= 15 ? 'var(--acc)' : 'currentColor'}"/>`).join('');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g;
    const bins = Array(13).fill(0);
    for (const v of h) bins[Math.max(0, Math.min(12, Math.round(v / 10) + 6))]++;
    const mx = Math.max(...bins);
    $('#tHist').innerHTML = bins.map((b, i) => `<div class="${i === 6 ? 'mid' : ''}" style="height:${mx ? (b / mx) * 100 : 0}%" title="${(i - 6) * 10} ms: ${b}"></div>`).join('');
    if (!$('.histlab')) $('#tHist').insertAdjacentHTML('afterend', `<div class="histlab">${Array.from({ length: 13 }, (_, i) => `<span>${i === 0 ? '≤−60' : i === 12 ? '≥+60' : (i - 6) * 10}</span>`).join('')}</div>`);
  }
  function finishTiming() {
    const R = timingRun;
    timingRun = null;
    $('#tStart').textContent = 'Start test';
    if (!R) return;
    if (R.hits.length < 4) { $('#tStatus').textContent = 'Not enough strokes were detected. Use a key, the button or your pads over USB MIDI.'; return; }
    const s = statsOf(R.hits);
    if (R.cal) {
      S.settings.latency = Math.round(s.mean); save();
      $('#tLat').value = S.settings.latency;
      $('#tStatus').textContent = `Calibrated: your system and reaction offset is about ${S.settings.latency} ms. This is now subtracted from every test.`;
    } else {
      S.timing.unshift({ date: today(), bpm: R.bpm, sub: R.sub, n: s.n, mean: Math.round(s.mean), sd: Math.round(s.sd), score: s.score });
      S.timing = S.timing.slice(0, 60); save();
      $('#tStatus').textContent = `Done: score ${s.score}. ${s.mean > 8 ? 'You tend to play late — listen for the click and lean slightly forward.' : s.mean < -8 ? 'You tend to rush — relax and let the beat come to you.' : 'Your average is well centred.'} ${s.sd > 25 ? 'Work on consistency: practise slowly with the gap click.' : ''}`;
      drawTimingHistory();
    }
  }
  function drawTimingHistory() {
    $('#tHistory').innerHTML = S.timing.length ? `<div class="tbl-wrap"><table class="stack"><thead><tr><th>Date</th><th>Tempo</th><th>Notes</th><th>Average</th><th>Spread</th><th>Score</th></tr></thead><tbody>${S.timing.slice(0, 12).map((t) => `<tr><td data-l="Date">${esc(t.date)}</td><td data-l="Tempo">${t.bpm} · ${{ 1: 'quarters', 2: 'eighths', 4: 'sixteenths' }[t.sub]}</td><td data-l="Notes">${t.n}</td><td data-l="Average">${t.mean > 0 ? '+' : ''}${t.mean} ms</td><td data-l="Spread">${t.sd} ms</td><td data-l="Score"><b>${t.score}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="note">No tests yet.</p>';
  }

  /* ------------------------------ Practice plan ------------------------------ */
  let planSeed = 0, plan = [], sessionTimer = null;
  function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function pick(arr, r, n) { const a = arr.slice(); const out = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; }
  function initPractice(first) {
    if (first) {
      $('#prLevel').value = String(currentLevel());
      ['#prMin', '#prLevel', '#prFocus'].forEach((s) => $(s).addEventListener('change', buildPlan));
      $('#prNew').addEventListener('click', () => { planSeed++; buildPlan(); });
    }
    buildPlan();
  }
  function buildPlan() {
    const min = Math.max(10, Math.min(180, +$('#prMin').value || 30));
    const lv = +$('#prLevel').value, focus = $('#prFocus').value;
    const d = new Date();
    const r = rng(d.getFullYear() * 1000 + d.getMonth() * 40 + d.getDate() + planSeed * 7919 + lv * 31);
    const pats = (f) => DM.patterns.filter((p) => p.level <= Math.max(1, lv) && p.level >= Math.max(1, lv - 1) && f(p));
    const rud = DM.patterns.filter((p) => p.cat === 'rudiment' && (lv >= 4 || DM.rudiments.find((x) => x.id === p.id && x.essential)) && (lv >= 2 || ['R01', 'R06', 'R16'].includes(p.id)));
    const hymn = DM.HYMNS[Math.floor(r() * DM.HYMNS.length)];
    const v = DM.VERSES[Math.floor(r() * DM.VERSES.length)];
    const items = {
      'Prayer & warm-up': { text: `Pray, check posture, then the 5-minute warm-up (Chapter 3). Read: “${v[1]}” — ${v[0]}.`, links: [lv <= 1 ? 'L1-02' : 'R01'] },
      'Technique & rudiments': { text: lv === 0 ? 'Grip, the four strokes and eight on a hand (Chapter 4).' : 'Slow–fast–slow on each, both hands leading. Log your top relaxed tempo.', links: lv === 0 ? ['L1-01', 'L1-02'] : pick(rud, r, 3).map((p) => p.id) },
      'Time & reading': { text: 'Gap click 2 on / 2 off for 2 minutes, then read slowly with counting aloud.', links: pick(pats((p) => p.cat === 'reading'), r, 1).map((p) => p.id).concat(['@metronome']) },
      Grooves: { text: 'Layer each groove (hat, + kick, + snare). Use the tempo ladder; play at two dynamic levels.', links: pick(pats((p) => ['groove', 'style', 'worship', 'coordination', 'advanced'].includes(p.cat)), r, 3).map((p) => p.id) },
      'Fills & phrasing': { text: 'Play each fill inside a four-bar phrase. Land every crash exactly on 1.', links: pick(pats((p) => ['fill', 'phrase'].includes(p.cat) || (p.style || '').match(/Linear|Groupings/)), r, 2).map((p) => p.id) },
      'Repertoire / play-along': { text: `Play along with a demo song (DRUM OFF) or a hymn recording via AUX. Suggested hymn: ${hymn.t} (${hymn.ts}, ${hymn.bpm.join('–')} BPM) — ${hymn.approach}`, links: hymn.pid ? [hymn.pid] : [] },
      'Set list run-through': { text: 'Run every song of the coming service or concert in order with your service planner open: count-in, feel, dynamics, ending.', links: ['@service'] },
      'Transitions, intros & endings': { text: 'Practise count-ins, tom swells into first verses, verse-to-verse changes and ritardando endings.', links: ['W-01', 'L3-05', 'W-03'] },
      'Recording & listening back': { text: 'Record the set (REC or phone). Listen without the click: time, dynamics, endings. Fix the two biggest issues.', links: [] },
      'Review & journal': { text: 'Write what improved and what to do tomorrow. Thank God for the time.', links: ['@journal'] },
    };
    plan = DM.TEMPLATES[focus].map(([name, pc]) => ({ name, min: Math.max(2, Math.round((min * pc) / 100)), ...items[name] }));
    const tot = plan.reduce((a, b) => a + b.min, 0);
    plan[plan.length - 1].min += min - tot;
    const colors = ['var(--acc)', 'var(--ink)', 'var(--muted)'];
    $('#prSession').innerHTML = `<div class="clock" id="prClock">${min}:00</div><button class="btn primary" id="prGo">Start session timer</button><span class="note" id="prNow">A gentle chime marks each new section.</span><div class="timebar" style="flex-basis:100%">${plan.map((b, i) => `<i style="width:${(b.min / min) * 100}%;background:${colors[i % 3]};opacity:${0.35 + (i % 3) * 0.2}" title="${esc(b.name)}"></i>`).join('')}</div>`;
    $('#prPlan').innerHTML = plan.map((b, i) => `<li data-i="${i}"><div class="min">${b.min}<small>minutes</small></div><div><h3>${esc(b.name)}</h3><p>${esc(b.text)}</p><div class="items">${b.links.map((l) => l.startsWith('@') ? `<a class="chip" href="#${l.slice(1)}">${l.slice(1)[0].toUpperCase() + l.slice(2)}</a>` : DM.P[l] ? `<a class="chip" href="#player" data-open="${l}">${esc(l)} · ${esc(DM.P[l].title.replace(/^\d+\.\s*/, ''))}</a>` : '').join('')}</div></div></li>`).join('');
    $$('#prPlan [data-open]').forEach((a) => a.addEventListener('click', () => { S.player = a.dataset.open; save(); }));
    $('#prGo').addEventListener('click', toggleSession);
  }
  function toggleSession() {
    if (sessionTimer) { clearInterval(sessionTimer); sessionTimer = null; $('#prGo').textContent = 'Start session timer'; $$('#prPlan li').forEach((l) => l.classList.remove('now')); return; }
    E.ensure();
    const total = plan.reduce((a, b) => a + b.min, 0) * 60;
    const t0 = Date.now();
    let idx = -1;
    $('#prGo').textContent = 'Stop timer';
    const tick = () => {
      const el = (Date.now() - t0) / 1000;
      const left = Math.max(0, total - el);
      $('#prClock').textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
      let acc = 0, cur = plan.length - 1;
      for (let i = 0; i < plan.length; i++) { acc += plan[i].min * 60; if (el < acc) { cur = i; break; } }
      if (cur !== idx) {
        idx = cur;
        $$('#prPlan li').forEach((l, i) => l.classList.toggle('now', i === cur));
        $('#prNow').textContent = 'Now: ' + plan[cur].name;
        const t = E.now();
        E.play('CLK_MID', t + 0.01, 0.6); E.play('CLK_HI', t + 0.18, 0.6);
      }
      if (left <= 0) {
        toggleSession();
        $('#prNow').textContent = 'Session complete — well done. Log it in your journal.';
        S.pendingMin = Math.round(total / 60); save();
      }
    };
    tick();
    sessionTimer = setInterval(tick, 500);
  }

  /* ------------------------------ Journal ------------------------------ */
  function initJournal(first) {
    if (first) {
      $('#jDate').value = today();
      $('#jForm').addEventListener('submit', (e) => {
        e.preventDefault();
        S.journal.unshift({ id: Date.now(), saved: new Date().toISOString(), date: $('#jDate').value || today(), min: +$('#jMin').value || 0, focus: $('#jFocus').value, tempo: $('#jTempo').value, notes: $('#jNotes').value, prayer: $('#jPrayer').value });
        S.journal.sort((a, b) => (a.date < b.date ? 1 : -1));
        save();
        ['#jFocus', '#jTempo', '#jNotes', '#jPrayer'].forEach((s) => { $(s).value = ''; });
        $('#jMsg').textContent = 'Entry saved.';
        drawJournal();
      });
      $('#jExport').addEventListener('click', () => {
        try {
          const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `drum-course-backup-${today()}.json`; document.body.appendChild(a); a.click(); a.remove();
          $('#jMsg').textContent = 'Backup downloaded. If nothing downloaded, use “Copy backup” instead.';
        } catch (err) { $('#jMsg').textContent = 'Downloads are blocked here; use “Copy backup”.'; }
      });
      $('#jCopy').addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(JSON.stringify(S)); $('#jMsg').textContent = 'Backup copied. Paste it into a note or email to yourself.'; } catch (err) { $('#jMsg').textContent = 'Copy was refused by the browser.'; }
      });
      $('#jImport').addEventListener('change', async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { const d = JSON.parse(await f.text()); if (typeof d !== 'object' || !d) throw 0; S = Object.assign(defaults(), d); save(); $('#jMsg').textContent = 'Backup restored.'; drawJournal(); } catch (err) { $('#jMsg').textContent = 'That file is not a valid backup.'; }
      });
    }
    if (S.pendingMin) { $('#jMin').value = S.pendingMin; delete S.pendingMin; save(); }
    drawJournal();
  }
  function drawJournal() {
    const J = S.journal;
    const totalMin = J.reduce((a, j) => a + (+j.min || 0), 0);
    const days = new Set(J.map((j) => j.date));
    let streak = 0; const d = new Date();
    for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (days.has(k)) { streak++; d.setDate(d.getDate() - 1); } else if (streak === 0 && k === today()) { d.setDate(d.getDate() - 1); } else break; }
    const wk = J.filter((j) => Date.now() - parseDay(j.date) < 7 * 864e5).reduce((a, j) => a + (+j.min || 0), 0);
    $('#jStats').innerHTML = [[`${(totalMin / 60).toFixed(1)} h`, 'total practice'], [String(J.length), 'sessions'], [`${streak}`, 'day streak'], [`${wk} min`, 'last 7 days']].map(([b, l]) => `<div class="stat"><b>${b}</b><span>${l}</span></div>`).join('');
    const per = []; const base = new Date();
    for (let i = 29; i >= 0; i--) { const x = new Date(base); x.setDate(x.getDate() - i); const k = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; per.push([k, J.filter((j) => j.date === k).reduce((a, j) => a + (+j.min || 0), 0)]); }
    const mx = Math.max(30, ...per.map((p) => p[1]));
    $('#jBars').innerHTML = per.map(([k, m]) => `<div style="height:${(m / mx) * 100}%" title="${k}: ${m} min"></div>`).join('');
    $('#jList').innerHTML = J.length ? J.slice(0, 40).map((j) => `<div class="entry"><h4>${esc(j.date)} · ${+j.min || 0} min${j.focus ? ' · ' + esc(j.focus) : ''}</h4>${j.tempo ? `<p><b>Tempos:</b> ${esc(j.tempo)}</p>` : ''}${j.notes ? `<p>${esc(j.notes)}</p>` : ''}${j.prayer ? `<p class="note"><i>${esc(j.prayer)}</i></p>` : ''}<button class="btn small danger" data-del="${j.id}">Delete</button></div>`).join('') : '<p class="note">No entries yet. Your first one is a milestone.</p>';
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const i = S.journal.findIndex((j) => String(j.id) === b.dataset.del); if (i < 0) return;
      const [gone] = S.journal.splice(i, 1); save(); drawJournal();
      $('#jMsg').innerHTML = 'Entry deleted. <button class="btn small" id="jUndo">Undo</button>';
      $('#jUndo').addEventListener('click', () => { S.journal.splice(i, 0, gone); save(); drawJournal(); $('#jMsg').textContent = 'Restored.'; });
    }));
  }

  /* ------------------------------ Service planner ------------------------------ */
  function sampleService() {
    const h = (t) => DM.HYMNS.find((x) => x.t === t);
    const fromH = (x, feel, plan, ending) => ({ title: x.t, ts: x.ts, bpm: Math.round((x.bpm[0] + x.bpm[1]) / 2), feel, plan, ending, notes: '' });
    return { name: 'Sample: Sunday morning worship', date: today(), kit: 'Kit 1 (warm)', vol: '', sample: true,
      items: [
        fromH(h('Holy, Holy, Holy'), 'Quarter-note support', 'Intro tacet · V1 tacet · V2 light quarter-note · V3 add crash on phrase starts · V4 full, tom swell into it', 'Ritardando on last line; hold the final chord'),
        fromH(h('Great Is Thy Faithfulness'), 'Flowing 3/4', 'V1 tacet · Refrain kick + HH foot · V2 flowing 3/4 · V3 moving 3/4 · Final refrain big 3/4', 'Rit. with the pianist'),
        fromH(h('It Is Well with My Soul'), 'Tacet (no drums)', 'Very sparse — refrain only, soft kick on 1', 'Hold, no final hit'),
        fromH(h('Joyful, Joyful, We Adore Thee'), 'Straight eighths', 'Count-in · all verses straight eighths · last verse anthem groove', 'Fill into final chord; crash + kick on 1'),
      ] };
  }
  function svc() { if (!S.services.length) { S.services.push(sampleService()); save(); } S.svc = Math.min(S.svc || 0, S.services.length - 1); return S.services[S.svc]; }
  function initService(first) {
    if (first) {
      $('#hymnList').innerHTML = DM.HYMNS.map((h) => `<option value="${esc(h.t)}">`).join('');
      $('#sSel').addEventListener('change', (e) => { S.svc = +e.target.value; save(); drawService(); });
      $('#sNew').addEventListener('click', () => { S.services.unshift({ name: 'New service', date: today(), kit: '', vol: '', items: [] }); S.svc = 0; save(); drawService(); });
      $('#sDel').addEventListener('click', () => {
        const i = S.svc, gone = S.services.splice(i, 1)[0]; S.svc = 0; save(); drawService();
        $('#sMsg').innerHTML = `Deleted “${esc(gone.name)}”. <button class="btn small" id="sUndo">Undo</button>`;
        $('#sUndo').addEventListener('click', () => { S.services.splice(i, 0, gone); S.svc = i; save(); drawService(); $('#sMsg').textContent = 'Restored.'; });
      });
      $('#sAddHymn').addEventListener('click', () => {
        const t = $('#sHymn').value.trim(); const h = DM.HYMNS.find((x) => x.t.toLowerCase() === t.toLowerCase());
        const s = svc();
        if (h) { const feel = (DM.FEELS.find((f) => f[1] === h.pid) || DM.FEELS[0])[0]; s.items.push({ title: h.t, ts: h.ts, bpm: Math.round((h.bpm[0] + h.bpm[1]) / 2), feel, plan: h.approach, ending: '', notes: '' }); }
        else if (t) s.items.push({ title: t, ts: '4/4', bpm: 80, feel: DM.FEELS[0][0], plan: '', ending: '', notes: '' });
        $('#sHymn').value = ''; save(); drawService();
      });
      $('#sAddBlank').addEventListener('click', () => { svc().items.push({ title: '', ts: '4/4', bpm: 80, feel: DM.FEELS[0][0], plan: '', ending: '', notes: '' }); save(); drawService(); });
      $('#sCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(serviceText(svc())); $('#sMsg').textContent = 'Set list copied as text.'; } catch (e) { $('#sMsg').textContent = 'Copy was refused by the browser.'; } });
      $('#sPrint').addEventListener('click', () => { $('#sMsg').textContent = 'If no print window opened, printing is blocked in this view: use “Copy as text”, or open the app file directly in your browser.'; try { window.print(); } catch (e) { /* blocked */ } });
    }
    drawService();
  }
  function serviceText(s) {
    return `${s.name} — ${s.date}\nKit: ${s.kit || '-'}   Volume: ${s.vol || '-'}\n\n` + s.items.map((it, i) => `${i + 1}. ${it.title}  [${it.ts}, ${it.bpm} BPM, ${it.feel}]\n   Plan: ${it.plan || '-'}\n   Ending: ${it.ending || '-'}${it.notes ? '\n   Notes: ' + it.notes : ''}`).join('\n\n');
  }
  function drawService() {
    const s = svc();
    $('#sSel').innerHTML = S.services.map((x, i) => `<option value="${i}" ${i === S.svc ? 'selected' : ''}>${esc(x.name)} · ${esc(x.date)}</option>`).join('');
    $('#sHead').innerHTML = `<label>Service name <input id="sv-name" value="${esc(s.name)}"></label><label>Date <input type="date" id="sv-date" value="${esc(s.date)}"></label><label>Kit number & sound <input id="sv-kit" value="${esc(s.kit || '')}" placeholder="e.g. Kit 3, reverb 1"></label><label>Volume setting <input id="sv-vol" value="${esc(s.vol || '')}" placeholder="e.g. VOL 6"></label>` + (s.sample ? '<p class="note" style="grid-column:1/-1">Sample service — edit or replace it with your own.</p>' : '');
    [['sv-name', 'name'], ['sv-date', 'date'], ['sv-kit', 'kit'], ['sv-vol', 'vol']].forEach(([id, k]) => $('#' + id).addEventListener('input', (e) => { s[k] = e.target.value; save(); if (k === 'name' || k === 'date') { const o = $('#sSel').options[S.svc]; if (o) o.textContent = `${s.name} · ${s.date}`; } }));
    const tsOpts = ['2/4', '3/4', '4/4', '5/4', '6/8', '9/8', '12/8', '7/8'];
    $('#sItems').innerHTML = s.items.length ? s.items.map((it, i) => `<div class="song" data-i="${i}">
      <div class="song-top"><span class="n">${i + 1}</span><input class="t" data-f="title" aria-label="Song title" value="${esc(it.title)}" placeholder="Song or hymn title">
      <button class="btn small" data-act="count">Count-in</button><button class="btn small" data-act="feel">Play feel</button><button class="round" data-act="up" aria-label="Move up">↑</button><button class="round" data-act="down" aria-label="Move down">↓</button><button class="round" data-act="del" aria-label="Remove">×</button></div>
      <div class="song-grid"><label>Meter <select data-f="ts">${tsOpts.map((t) => `<option ${t === it.ts ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>BPM <input type="number" data-f="bpm" min="30" max="260" value="${+it.bpm || 80}"></label><label>Feel <select data-f="feel">${DM.FEELS.map(([f]) => `<option ${f === it.feel ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select></label><label>Ending <input data-f="ending" value="${esc(it.ending || '')}" placeholder="e.g. rit., hold"></label></div>
      <label>Dynamic plan (verse by verse) <textarea data-f="plan" rows="2">${esc(it.plan || '')}</textarea></label>
      <label>Notes <input data-f="notes" value="${esc(it.notes || '')}"></label></div>`).join('') : '<p class="note">No songs yet. Add a hymn below.</p>';
    $$('.song').forEach((el) => {
      const i = +el.dataset.i, it = s.items[i];
      $$('[data-f]', el).forEach((f) => f.addEventListener('input', () => { it[f.dataset.f] = f.dataset.f === 'bpm' ? +f.value : f.value; save(); }));
      $$('[data-act]', el).forEach((b) => b.addEventListener('click', () => {
        const a = b.dataset.act;
        if (a === 'del') { const gone = s.items.splice(i, 1)[0]; save(); drawService(); $('#sMsg').innerHTML = `Removed “${esc(gone.title || 'song')}”. <button class="btn small" id="sUndo2">Undo</button>`; $('#sUndo2').addEventListener('click', () => { s.items.splice(i, 0, gone); save(); drawService(); $('#sMsg').textContent = 'Restored.'; }); }
        if (a === 'up' && i > 0) { [s.items[i - 1], s.items[i]] = [s.items[i], s.items[i - 1]]; save(); drawService(); }
        if (a === 'down' && i < s.items.length - 1) { [s.items[i + 1], s.items[i]] = [s.items[i], s.items[i + 1]]; save(); drawService(); }
        if (a === 'count') countIn(it);
        if (a === 'feel') { const f = DM.FEELS.find((x) => x[0] === it.feel); if (f && f[1]) { S.player = f[1]; save(); location.hash = '#player'; setTimeout(() => { if (mainPlayer) mainPlayer.setBpm(it.bpm); }, 50); } else $('#sMsg').textContent = 'This song is marked tacet — no drums.'; }
      }));
    });
  }
  function countIn(it) {
    const [n, d] = String(it.ts).split('/').map(Number);
    const comp = d === 8 && n % 3 === 0;
    const beats = comp ? n / 3 : n;
    claim({ onStopped: () => {} });
    TR.start({ length: beats * 2, stepDur: () => 60 / (+it.bpm || 80), tick: (i, t) => { E.play(i % beats === 0 ? 'CLK_HI' : 'STICK', t, 0.95); return {}; }, onEnd: () => stopAll() });
  }

  /* ------------------------------ Quiz ------------------------------ */
  let quiz = null;
  function initQuiz(first) { if (first) $('#qStart').addEventListener('click', newQuiz); if (!quiz) newQuiz(); }
  function notationQ(r) {
    const pool = DM.patterns.filter((p) => p.level <= 3 && ['groove', 'worship', 'style'].includes(p.cat) && p.tracks.BD && !N.isCompound(N.parseTS(p.ts)) && p.grid <= 16);
    const p = pool[Math.floor(r() * pool.length)];
    const P = N.prepare(p), lab = N.countLabels(P);
    const counts = (pp) => { const Q = N.prepare(pp), L2 = N.countLabels(Q); const t = Q.tracks.BD || ''; const out = []; for (let i = 0; i < Q.stepsPerBar; i++) if (t[i] && t[i] !== '-') { let b = Math.floor(i / (Q.grid / 4)) + 1; out.push(/^\d/.test(L2[i]) ? L2[i] : `${L2[i]} of ${b}`); } return out.join(', '); };
    const right = counts(p);
    const wrong = new Set();
    for (const q of pick(pool, r, 12)) { const c = counts(q); if (c !== right && c) wrong.add(c); if (wrong.size >= 3) break; }
    const opts = [right].concat(Array.from(wrong)).slice(0, 4);
    const sh = pick(opts, r, opts.length);
    return { cat: 'Read the notation', q: 'Look at this bar. On which counts does the kick (bass drum) play?', svg: N.render(Object.assign({}, p, { tracks: Object.fromEntries(Object.entries(p.tracks).map(([k, v]) => [k, v.replace(/[\s|]/g, '').slice(0, P.stepsPerBar)])) }), { count: false }).svg, opts: sh, ans: sh.indexOf(right), why: `The kick notes sit in the bottom space with stems down: ${right}. (Exercise ${p.id}.)` };
  }
  function newQuiz() {
    const cat = $('#qCat').value;
    const r = rng(Date.now() % 100000);
    let qs = [];
    if (cat !== 'nota') qs = pick(DM.QUIZ.filter((q) => !cat || q[0] === cat), r, cat ? 10 : 8).map((q) => ({ cat: q[0], q: q[1], opts: q[2], ans: q[3], why: q[4] }));
    while (qs.length < 10 && (!cat || cat === 'nota')) qs.push(notationQ(r));
    qs = pick(qs, r, qs.length);
    quiz = { qs, answered: 0, right: 0 };
    $('#qBox').innerHTML = qs.map((q, i) => `<div class="q" data-q="${i}"><span class="badge">${esc(q.cat)}</span><h3>${i + 1}. ${esc(q.q)}</h3>${q.svg ? `<div class="ex-nt">${q.svg}</div>` : ''}<div class="opts">${q.opts.map((o, j) => `<button class="opt" data-o="${j}">${esc(o)}</button>`).join('')}</div><p class="why" hidden></p></div>`).join('') + '<div class="card" id="qScore" hidden></div>';
    $$('.q').forEach((el) => {
      const q = qs[+el.dataset.q];
      $$('.opt', el).forEach((b) => b.addEventListener('click', () => {
        if (el.dataset.done) return;
        el.dataset.done = 1;
        const j = +b.dataset.o;
        $$('.opt', el)[q.ans].classList.add('right');
        if (j !== q.ans) b.classList.add('wrong'); else quiz.right++;
        quiz.answered++;
        const w = $('.why', el); w.hidden = false; w.textContent = (j === q.ans ? 'Correct. ' : 'Not quite. ') + q.why;
        if (quiz.answered === qs.length) { const sc = $('#qScore'); sc.hidden = false; sc.innerHTML = `<h3>Score: ${quiz.right} / ${qs.length}</h3><p class="note">${quiz.right >= 9 ? 'Excellent — keep reviewing weekly.' : quiz.right >= 7 ? 'Good. Re-read the chapters behind the questions you missed.' : 'Review the chapters behind the missed questions, then try again.'}</p>`; }
      }));
    });
  }

  /* ------------------------------ Reference ------------------------------ */
  const REF = [
    ['controls', 'Control panel', () => DM.html.figureHTML('controls')],
    ['ports', 'Connections', () => DM.html.figureHTML('ports')],
    ['drumkey', 'Drum key', () => DM.html.figureHTML('drumkey')],
    ['notes', 'Note values', () => DM.html.figureHTML('notevalues')],
    ['hymns', 'Hymn tempos', () => `<p class="note">Meters as commonly printed; confirm with your hymnal.</p>` + DM.html.figureHTML('hymns')],
    ['settings', 'Occasions', () => DM.html.figureHTML('settings')],
    ['rudiments', 'All 40 rudiments', () => DM.html.figureHTML('rudiments')],
    ['signals', 'Hand signals', () => DM.html.blocksToHTML(DM.md.parse(APPX.find((a) => a.id === 'aD').md))],
    ['trouble', 'Troubleshooting', () => DM.html.figureHTML('trouble')],
    ['glossary', 'Glossary', () => `<label>Search <input type="search" id="gSearch" placeholder="e.g. flam"></label>` + DM.html.figureHTML('glossary')],
    ['verses', 'Scripture', () => DM.html.figureHTML('verses')],
  ];
  let refCur = 'controls';
  function initRef(first) {
    if (first) {
      $('#refNav').innerHTML = REF.map(([k, l]) => `<a href="#reference" data-ref="${k}">${l}</a>`).join('');
      $$('[data-ref]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); refCur = a.dataset.ref; drawRef(); }));
    }
    drawRef();
  }
  function drawRef() {
    const r = REF.find((x) => x[0] === refCur);
    $$('[data-ref]').forEach((a) => a.setAttribute('aria-current', a.dataset.ref === refCur));
    $('#refBody').innerHTML = r[2]();
    const gs = $('#gSearch');
    if (gs) gs.addEventListener('input', () => { const q = gs.value.toLowerCase(); $$('#refBody tbody tr').forEach((tr) => { tr.hidden = q && !tr.textContent.toLowerCase().includes(q); }); });
  }

  /* ------------------------------ boot ------------------------------ */
  route();
}
