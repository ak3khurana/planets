/* Skillful Hands — the lesson player: Teacher Asaph speaks each step, shows the keys and fingers,
   and checks the exercise; plus the lesson's reading page, practice plan, self-check and devotion. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const U = SH.ui, T = SH.T, P = SH.progress;
  const esc = U.esc;
  let uid = 0;

  function view(root, id, tab) {
    const found = U.lesson(id);
    if (!found) { root.innerHTML = '<section class="wrap"><h1>Lesson not found</h1><p><a href="#journey">Back to the journey</a></p></section>'; return () => {}; }
    const { level, lesson } = found;
    const all = U.allLessons(), at = all.findIndex((x) => x.lesson.id === id);
    const prevL = all[at - 1], nextL = all[at + 1];
    P.last = id; U.saveProgress();
    const steps = lesson.steps || [];
    root.innerHTML = `
    <section class="lesson">
      <header class="lhead wrap">
        <p class="crumb"><a href="#level-${level.level}">Level ${level.level} · ${esc(level.title)}</a> <span class="muted">· ${lesson.minutes || 10} min</span></p>
        <h1>${esc(lesson.title)}</h1>
        <div class="tabs" role="tablist">
          <button role="tab" data-tab="teach">${U.icon.hand} Lesson</button>
          <button role="tab" data-tab="read">${U.icon.book} Read</button>
          <button role="tab" data-tab="practice">${U.icon.check} Practise &amp; check</button>
        </div>
      </header>
      <div class="pane" data-pane="teach">
        <div class="wrap teachwrap">
          <div class="teacher">
            <div class="avatar">${U.lyre(52)}<span>Teacher Asaph</span></div>
            <div class="bubble"><p class="say" aria-live="polite"></p><p class="extra muted"></p><p class="hint" aria-live="polite"></p></div>
          </div>
          <div class="stepnav">
            <button class="btn ghost" data-a="prev" aria-label="Previous step">${U.icon.back}</button>
            <button class="btn ghost" data-a="repeat" aria-label="Say it again">${U.icon.again}<span class="hide-s"> Again</span></button>
            <span class="stepcount muted"></span>
            <div class="stepbar"><i></i></div>
            <button class="btn primary" data-a="next">Next ${U.icon.next}</button>
          </div>
          <div class="task"></div>
        </div>
        <div class="kbzone wrap-wide"><div class="kbh lessonkb"></div><p class="kbtip muted small">Play with your fingers on the screen, your computer keys (A S D F G H J K = white keys, W E T Y U = black, Z/X change octave, Shift = pedal) or a USB/Bluetooth MIDI keyboard.</p></div>
      </div>
      <div class="pane" data-pane="read" hidden>
        <article class="wrap prose">
          ${lesson.goals ? `<div class="goals"><h3>In this lesson</h3><ul>${lesson.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>` : ''}
          ${lesson.read || ''}
          <p class="row"><button class="btn primary" data-a="toteach">${U.icon.hand} Start the lesson with Teacher Asaph</button></p>
        </article>
      </div>
      <div class="pane" data-pane="practice" hidden>
        <div class="wrap prose">
          <h2>Daily practice</h2>
          <ol class="practice">${(lesson.practice || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
          <h2>Can you do it?</h2>
          <p class="muted">Tick each one honestly. When all are ticked, the lesson is complete.</p>
          <div class="checks selfcheck">${(lesson.check || []).map((c, i) => `<label class="chk"><input type="checkbox" id="sc-${esc(id)}-${i}" data-i="${i}" ${(P.checks[id] || [])[i] ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div>
          ${lesson.devotion ? `<aside class="devotion"><p class="ref">${esc(lesson.devotion.ref)}</p><blockquote>${esc(lesson.devotion.text)}</blockquote><p>${esc(lesson.devotion.thought)}</p></aside>` : ''}
          <div class="row">
            <button class="btn primary" data-a="complete">${P.done[id] ? U.icon.check + ' Completed' : 'Mark lesson complete'}</button>
            ${nextL ? `<a class="btn" href="#lesson-${esc(nextL.lesson.id)}">Next: ${esc(nextL.lesson.title)} ${U.icon.next}</a>` : ''}
          </div>
        </div>
      </div>
      <nav class="wrap lessonnav">
        ${prevL ? `<a href="#lesson-${esc(prevL.lesson.id)}">${U.icon.back} ${esc(prevL.lesson.title)}</a>` : '<span></span>'}
        ${nextL ? `<a href="#lesson-${esc(nextL.lesson.id)}">${esc(nextL.lesson.title)} ${U.icon.next}</a>` : '<span></span>'}
      </nav>
    </section>`;

    const $ = (s) => root.querySelector(s);
    const kb = new SH.Keyboard($('.lessonkb'), { roll: true, labels: SH.prefs.labels });
    const roll = new SH.Roll(kb, { beatsVisible: 5 });
    const sayEl = $('.say'), extraEl = $('.extra'), hintEl = $('.hint'), taskEl = $('.task');
    const nextBtn = $('[data-a="next"]');
    let idx = Math.min(P.step[id] || 0, Math.max(0, steps.length - 1));
    let cur = null, ctx = null, alive = true;
    const offCap = SH.voice.onCaption((text, state) => { root.classList.toggle('speaking', state === 'start'); });

    const setTab = (t) => {
      root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
      root.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== t));
      if (t !== 'teach') { SH.voice.stop(); }
      if (t === 'teach' && !cur) runStep(idx);
      SH.app.remember({ tab: t });
    };

    const hint = (t) => { hintEl.textContent = t; SH.voice.say(t, { caption: t }); };
    const stepsDone = () => idx >= steps.length - 1;

    function finishTask(res = {}) {
      if (!alive || ctx.finished) return;
      ctx.finished = true;
      if (SH.coach && ctx.step && ctx.step.task) SH.coach.fromTask(ctx.step.task, res);
      nextBtn.classList.add('glow');
      nextBtn.innerHTML = (stepsDone() ? 'Finish ' : 'Next ') + U.icon.next;
      const text = res.say || SH.voice.praise();
      hintEl.textContent = text;
      U.addTalents(res.ok === false ? 1 : 2);
      SH.voice.say(text).then(() => {
        if (!alive) return;
        const auto = ['press', 'find', 'chord'].includes(ctx.type) && SH.prefs.autoAdvance;
        if (auto && ctx === curCtx) go(idx + 1);
      });
    }
    let curCtx = null;
    async function runStep(i) {
      if (!alive) return;
      if (cur) { try { cur.destroy(); } catch (e) {} cur = null; }
      if (ctx) ctx.destroyed = true;
      SH.voice.stop();
      idx = U.clamp(i, 0, Math.max(0, steps.length - 1));
      P.step[id] = idx; U.saveProgress();
      const st = steps[idx] || { say: 'This lesson is for reading. Open the Read tab.' };
      $('.stepcount').textContent = `${idx + 1} / ${steps.length}`;
      $('.stepbar i').style.width = ((idx + 1) / Math.max(1, steps.length)) * 100 + '%';
      sayEl.textContent = st.say || '';
      extraEl.textContent = st.text || '';
      hintEl.textContent = '';
      nextBtn.classList.remove('glow');
      nextBtn.innerHTML = st.task ? 'Skip ' + U.icon.next : (stepsDone() ? 'Finish ' : 'Next ') + U.icon.next;
      nextBtn.classList.toggle('primary', !st.task);
      kb.clear(); kb.clearGhost(); kb.host.classList.remove('rolling');
      if (st.kb) {
        const k = st.kb, hand = k.hand || 'R';
        if (k.labels) kb.setLabels(k.labels === 'finger' ? 'none' : k.labels); else kb.setLabels(SH.prefs.labels);
        const show = (k.show || []).map((n) => { const m = T.parseNote(n); return { midi: m, finger: k.fingers ? k.fingers[n] : null, hand: k.hand || (m < 60 ? 'L' : 'R'), cls: 'target' }; });
        kb.show(show);
      } else kb.setLabels(SH.prefs.labels);
      let readyResolve; const ready = new Promise((r) => (readyResolve = r));
      taskEl.innerHTML = '';
      const hostEl = document.createElement('div'); hostEl.className = 'taskin'; taskEl.appendChild(hostEl);
      ctx = curCtx = { host: hostEl, kb, roll, say: (t) => SH.voice.say(t), hint, done: (r) => finishTask(r), ready, step: st, uid: ++uid, type: st.task && st.task.type, finished: false };
      if (st.task) cur = SH.tasks.run(st.task, ctx);
      await SH.voice.say(st.say || '');
      if (!alive || ctx !== curCtx) return;
      if (st.play) {
        const pl = SH.playEvents(st.play, { kb, hand: (st.kb && st.kb.hand) || 'R' });
        await pl;
      }
      readyResolve();
      if (!st.task) nextBtn.classList.add('glow');
    }
    function go(i) {
      if (i >= steps.length) { if (finished && nextL) { location.hash = 'lesson-' + nextL.lesson.id; return; } if (finished) { location.hash = 'journey'; return; } complete(); return; }
      finished = false;
      runStep(i);
    }
    let finished = false;
    async function complete() {
      finished = true;
      SH.voice.stop();
      if (cur) { cur.destroy(); cur = null; }
      kb.clear();
      const first = !P.done[id];
      P.done[id] = { at: U.today() };
      P.step[id] = 0;
      U.saveProgress();
      if (first) U.addTalents(10, 'lesson complete');
      const dv = lesson.devotion;
      sayEl.textContent = 'Well done! You have finished this lesson.';
      extraEl.textContent = '';
      hintEl.textContent = '';
      nextBtn.classList.remove('glow'); nextBtn.classList.add('primary');
      nextBtn.innerHTML = (nextL ? 'Next lesson ' : 'Journey ') + U.icon.next;
      taskEl.innerHTML = `<div class="donecard"><h2>${U.icon.star} Lesson complete</h2>
        ${dv ? `<p class="ref">${esc(dv.ref)}</p><blockquote>${esc(dv.text)}</blockquote><p>${esc(dv.thought)}</p>` : ''}
        <div class="row"><button class="btn" data-a="topractice">Practise &amp; check</button>${nextL ? `<a class="btn primary" href="#lesson-${esc(nextL.lesson.id)}">Next lesson ${U.icon.next}</a>` : '<a class="btn primary" href="#journey">Back to the journey</a>'}</div></div>`;
      await SH.voice.say('Well done! You have finished this lesson. ' + (dv ? dv.thought : ''));
    }

    root.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]'); if (t) { setTab(t.dataset.tab); return; }
      const a = e.target.closest('[data-a]'); if (!a) return;
      SH.audio.unlock();
      switch (a.dataset.a) {
        case 'next': go(idx + 1); break;
        case 'prev': go(Math.max(0, idx - 1)); break;
        case 'repeat': { const st = steps[idx]; if (st) SH.voice.say(st.say || ''); if (st && st.play) SH.voice.say('').then(() => SH.playEvents(st.play, { kb })); break; }
        case 'toteach': setTab('teach'); break;
        case 'topractice': setTab('practice'); break;
        case 'complete': {
          const first = !P.done[id];
          P.done[id] = { at: U.today() }; U.saveProgress();
          if (first) U.addTalents(10, 'lesson complete');
          a.innerHTML = U.icon.check + ' Completed';
          break;
        }
      }
    });
    root.addEventListener('change', (e) => {
      const c = e.target.closest('.selfcheck input'); if (!c) return;
      const arr = P.checks[id] || []; arr[+c.dataset.i] = c.checked; P.checks[id] = arr; U.saveProgress();
      const n = (lesson.check || []).length;
      if (n && arr.filter(Boolean).length === n && !P.done[id]) { P.done[id] = { at: U.today() }; U.saveProgress(); U.addTalents(10, 'lesson complete'); root.querySelector('[data-a="complete"]').innerHTML = U.icon.check + ' Completed'; }
    });
    setTab(tab || 'teach');
    return () => { alive = false; SH.voice.stop(); offCap(); if (cur) cur.destroy(); roll.destroy(); kb.destroy(); };
  }

  // level page: intro, verse, lesson list
  function levelView(root, n) {
    const L = U.levels().find((l) => l.level === +n);
    if (!L) { root.innerHTML = '<section class="wrap"><h1>Level not found</h1></section>'; return () => {}; }
    const done = L.lessons.filter((l) => P.done[l.id]).length;
    root.innerHTML = `<section class="levelhero"><div class="wrap">
        <p class="crumb"><a href="#journey">The journey</a></p>
        <p class="lvnum">Level ${L.level}</p><h1>${esc(L.title)}</h1><p class="sub">${esc(L.subtitle || '')}</p>
        ${L.verse ? `<blockquote class="verse">${esc(L.verse.text)}<cite>${esc(L.verse.ref)}</cite></blockquote>` : ''}
        <div class="lvprog"><div class="meter"><i style="width:${(done / L.lessons.length) * 100}%"></i></div><span>${done} of ${L.lessons.length} lessons</span>${done === L.lessons.length ? `<button class="btn gold" data-cert="${L.level}">${U.icon.star} Your certificate</button>` : ''}</div>
      </div></section>
      <section class="wrap prose levelintro">${L.intro || ''}</section>
      <section class="wrap"><h2>Lessons</h2><ol class="lessonlist">${L.lessons.map((l) => `<li class="${P.done[l.id] ? 'done' : ''}"><a href="#lesson-${esc(l.id)}"><span class="lid">${esc(l.id)}</span><span class="lt">${esc(l.title)}</span><span class="lm muted">${l.minutes || 10} min</span>${P.done[l.id] ? `<span class="tick">${U.icon.check}</span>` : ''}</a></li>`).join('')}</ol></section>`;
    root.addEventListener('click', (e) => { const c = e.target.closest('[data-cert]'); if (c && SH.leader) SH.leader.certificate(c.dataset.cert); });
    return () => {};
  }

  SH.lessonView = view;
  SH.levelView = levelView;
})();
