/* Skillful Hands — interactive exercises used by lessons and trainers.
   SH.tasks.run(task, ctx) → { destroy() }; ctx = { host, kb, say(text), done(result), roll? } */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T, U = SH.ui;
  const esc = (s) => U.esc(s);

  // ---------- helpers ----------
  const midiOf = (n) => (typeof n === 'number' ? n : T.parseNote(String(n).trim()));
  const hasDur = (s) => /[A-Ga-gR][#b]?\d?[whqest]/.test(s) || /\]/.test(s);
  // "C4 D4 [C4E4]" or tokens "C4q D4h" → [{midis:[..], d, finger}]
  function seqOf(notes, fingers) {
    let out;
    if (Array.isArray(notes)) out = notes.map((n) => ({ midis: [midiOf(n)], d: 1 }));
    else if (hasDur(notes)) {
      const P = SH.song.parseTokens(notes);
      out = P.events.filter((e) => !e.rest).map((e) => ({ midis: e.midis, d: e.d, finger: e.fixed ? e.fixed[0] : null, t: e.t, hand: e.hand }));
    } else {
      out = String(notes).split(/[\s|,]+/).filter(Boolean).map((tok) => {
        const m = /^(\[.*\]|[A-Ga-g][#b]?\d)(?:\/(\d))?$/.exec(tok);
        if (!m) return null;
        const midis = m[1][0] === '[' ? m[1].slice(1, -1).match(/[A-Ga-g][#b]?\d/g).map(midiOf) : [midiOf(m[1])];
        return { midis, d: 1, finger: m[2] ? +m[2] : null };
      }).filter(Boolean);
    }
    if (fingers) {
      const fs = Array.isArray(fingers) ? fingers : String(fingers).split(/[\s,]+/).filter(Boolean).map(Number);
      out.forEach((e, i) => { if (fs[i]) e.finger = fs[i]; });
    }
    out.forEach((e) => { if (Array.isArray(e.finger)) e.finger = e.finger[0]; });
    return out;
  }
  SH.seqOf = seqOf;
  // play a sequence of events (from parseTokens) with key lights; resolves at end
  function playEvents(str, { kb, tempo = 84, hand = 'R', voice } = {}) {
    SH.audio.unlock();
    const P = SH.song.parseTokens(str);
    const spq = 60 / tempo, t0 = SH.audio.now() + 0.1;
    const timers = [];
    P.events.forEach((e) => {
      if (e.rest) return;
      const ms = e.midis || [e.midi];
      ms.forEach((m) => {
        SH.audio.play(m, e.d * spq * 0.95, 84, t0 + e.t * spq, voice);
        if (kb) timers.push(setTimeout(() => kb.demo(m, e.d * spq * 0.9, e.hand || hand), (e.t * spq + 0.1) * 1000));
      });
    });
    let cancel;
    const p = new Promise((r) => { const id = setTimeout(r, (P.length * spq + 0.3) * 1000); timers.push(id); cancel = () => { timers.forEach(clearTimeout); r(); }; });
    p.cancel = () => { cancel(); SH.audio.allOff && SH.audio.allOff(); };
    return p;
  }
  SH.playEvents = playEvents;
  const pcName = (m) => T.pretty(T.nameOf(m).replace(/-?\d+$/, ''));
  const noteName = (m) => T.pretty(T.nameOf(m));

  function listenInput(handlers) {
    const offs = [];
    if (handlers.on) offs.push(SH.input.on('on', handlers.on));
    if (handlers.off) offs.push(SH.input.on('off', handlers.off));
    if (handlers.tap) offs.push(SH.input.on('tap', handlers.tap));
    return () => offs.forEach((f) => f());
  }
  function bar(host, html) { const d = U.el(`<div class="taskbar">${html}</div>`); host.appendChild(d); return d; }
  function dots(n) { return `<div class="dots">${Array.from({ length: n }, (_, i) => `<i data-i="${i}"></i>`).join('')}</div>`; }
  function setDot(host, i, cls) { const d = host.querySelector(`.dots i[data-i="${i}"]`); if (d) d.className = cls; }

  const R = {};

  // ---------- find: press keys named X ----------
  R.find = (task, ctx) => {
    const pc = T.parsePc(task.pc), need = task.count || 3, got = new Set();
    ctx.host.innerHTML = `<p class="ask">Find <b>${need}</b> different <b class="big">${esc(T.pretty(task.pc))}</b> keys anywhere on the keyboard.</p>${dots(need)}`;
    const off = listenInput({ on: (m) => {
      if (T.pcOf(m) === pc) {
        if (!got.has(m)) { got.add(m); setDot(ctx.host, got.size - 1, 'ok'); ctx.kb.flash(m, 'good'); }
        if (got.size >= need) { off(); ctx.done({ ok: true }); }
      } else { ctx.kb.flash(m, 'bad'); ctx.hint(`That is ${pcName(m)}.`); }
    } });
    return { destroy: off };
  };

  // ---------- press: specific notes (optionally together) ----------
  R.press = (task, ctx) => {
    const targets = (task.notes || []).map(midiOf);
    const fingers = (ctx.step && ctx.step.kb && ctx.step.kb.fingers) || {};
    const hand = (ctx.step && ctx.step.kb && ctx.step.kb.hand) || (targets[0] < 60 ? 'L' : 'R');
    ctx.kb.show(targets.map((m) => ({ midi: m, finger: fingers[T.nameOf(m)] || fingers[m], hand, cls: 'next' })));
    const got = new Set();
    ctx.host.innerHTML = `<p class="ask">${task.together && targets.length > 1 ? 'Press these keys <b>together</b>: ' : 'Press: '}<b>${targets.map(noteName).join(' · ')}</b></p>`;
    const check = () => {
      const ok = task.together ? targets.every((m) => SH.input.held.has(m)) : targets.every((m) => got.has(m));
      if (ok) { off(); targets.forEach((m) => ctx.kb.flash(m, 'good', 700)); ctx.done({ ok: true }); }
    };
    const off = listenInput({ on: (m) => {
      if (targets.includes(m)) { got.add(m); if (!task.together) ctx.kb.flash(m, 'good'); check(); }
      else { ctx.kb.flash(m, 'bad'); ctx.hint(`That is ${noteName(m)}. Look for the glowing key${targets.length > 1 ? 's' : ''}.`); }
    } });
    return { destroy: off };
  };

  // ---------- sequence: notes in order, with finger numbers ----------
  function runSequence(seq, ctx, opts = {}) {
    const reps = opts.reps || 1;
    const hand = opts.hand || 'R';
    let i = 0, rep = 0, errors = 0, held = new Set();
    const times = [];
    const total = seq.length * reps;
    ctx.host.innerHTML = `<p class="ask">${esc(opts.prompt || 'Play the glowing keys in order.')}${reps > 1 ? ` <span class="muted">${reps} times</span>` : ''}</p><div class="seqline">${seq.map((e, k) => `<span data-k="${k}">${e.label ? esc(e.label) : e.midis.map(pcName).join('')}${e.finger && !e.label ? `<sub>${e.finger}</sub>` : ''}</span>`).join('')}</div><div class="meter"><i style="width:0%"></i></div>`;
    const spans = [...ctx.host.querySelectorAll('.seqline span')];
    const meter = ctx.host.querySelector('.meter i');
    const showNext = () => {
      const e = seq[i], nx = seq[i + 1];
      const list = e.midis.map((m, j) => ({ midi: m, finger: e.fingersArr ? e.fingersArr[j] : j === 0 ? e.finger : null, hand: e.hands ? e.hands[j] : hand, cls: 'next' }));
      if (nx && !opts.noPreview) nx.midis.forEach((m, j) => { if (!e.midis.includes(m)) list.push({ midi: m, hand: nx.hands ? nx.hands[j] : hand, cls: 'later' }); });
      if (!opts.hidden) ctx.kb.show(list, { center: true });
      else ctx.kb.clear();
      if (!opts.hidden && e.finger && e.midis.length === 1 && !e.hands) ctx.kb.ghost(SH.fingering.handPosition(e.midis[0], e.finger, hand), hand);
      spans.forEach((s, k) => s.classList.toggle('cur', k === i));
    };
    showNext();
    const off = listenInput({
      on: (m) => {
        const e = seq[i]; if (!e) return;
        if (e.midis.includes(m)) {
          held.add(m);
          if (e.midis.every((x) => held.has(x) || SH.input.held.has(x))) {
            spans[i].classList.add('ok'); held = new Set();
            times.push(performance.now());
            i++;
            meter.style.width = ((rep * seq.length + i) / total) * 100 + '%';
            if (i >= seq.length) {
              rep++; i = 0;
              if (rep >= reps) { off(); ctx.kb.clear(); ctx.done({ ok: true, errors, times, notes: total, score: total / (total + errors) }); return; }
              spans.forEach((s) => s.classList.remove('ok'));
              ctx.hint(`Good. Again — ${reps - rep} more.`);
            }
            showNext();
          }
        } else {
          errors++; ctx.kb.flash(m, 'bad');
          if (opts.onWrong) opts.onWrong(m, e);
          else if (errors % 3 === 1) ctx.hint(`That was ${pcName(m)}. Look for ${e.midis.map(pcName).join(' + ')}${e.finger ? `, finger ${e.finger}` : ''}.`);
        }
      }
    });
    return { destroy: () => { off(); ctx.kb.clearGhost(); }, reveal: () => { opts.hidden = false; showNext(); } };
  }
  R.seqraw = (task, ctx) => runSequence(task.seq, ctx, { reps: task.reps || 1, hand: task.hand || 'R', prompt: task.prompt });
  R.sequence = (task, ctx) => runSequence(seqOf(task.notes, task.fingers), ctx, { reps: task.reps || 1, hand: task.hand || 'R' });

  // ---------- scale ----------
  R.scale = (task, ctx) => {
    const type = task.scale || 'major', hand = task.hand || 'R', oct = task.octaves || 1;
    const start = task.start ? midiOf(task.start) : T.parsePc(task.key) + (hand === 'L' ? 48 : 60);
    const up = T.scaleNotes(start, type, oct, false);
    const all = T.scaleNotes(start, type, oct, true);
    let fu = T.scaleFingering(task.key, type, hand, oct);
    let fingers;
    if (type === 'chromatic') fingers = all.map((m, k) => T.isBlack(m) ? 3 : k === 0 ? 1 : (hand === 'L' ? [4, 11] : [5, 0]).includes(T.pcOf(m)) ? 2 : 1);
    else if (fu) fingers = fu.concat(fu.slice(0, -1).reverse());
    else { const evs = all.map((m, k) => ({ t: k, d: 1, midis: [m] })); SH.fingering.assign(evs, hand); fingers = evs.map((e) => e.fingers && e.fingers[0]); }
    const seq = all.map((m, k) => ({ midis: [m], d: 1, finger: fingers[k] }));
    return runSequence(seq, ctx, { hand, reps: task.reps || 1, prompt: `${T.pretty(task.key)} ${type} scale, ${hand === 'L' ? 'left' : hand === 'both' ? 'each' : 'right'} hand, up and down.` });
  };

  // ---------- echo: listen, then play it back ----------
  R.echo = (task, ctx) => {
    const P = SH.song.parseTokens(task.notes);
    const seq = P.events.filter((e) => !e.rest).map((e) => ({ midis: e.midis || [e.midi], d: e.d }));
    let attempt = 0, run = null, playing = null;
    ctx.host.innerHTML = `<p class="ask">Listen, then play it back.</p><div class="row"><button class="btn" data-a="hear">${U.icon.play} Hear it again</button><button class="btn ghost" data-a="show">Show me the keys</button></div><div class="echoarea"></div>`;
    const area = ctx.host.querySelector('.echoarea');
    const sub = { ...ctx, host: area };
    const start = (hidden) => {
      if (run) run.destroy();
      run = runSequence(seq, sub, { hidden, noPreview: true, hand: seq[0].midis[0] < 60 ? 'L' : 'R', prompt: hidden ? 'Your turn — play what you heard.' : 'Follow the glowing keys.', onWrong: () => {
        attempt++;
        if (attempt === 3) { ctx.hint('Here are the keys to help you.'); run.reveal(); }
      } });
    };
    const hear = async () => { if (playing) playing.cancel(); ctx.kb.clear(); playing = playEvents(task.notes, { kb: ctx.kb }); await playing; };
    ctx.host.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'hear') hear(); else if (run) run.reveal(); });
    (async () => { await ctx.ready; await hear(); start(true); })();
    return { destroy: () => { if (run) run.destroy(); if (playing) playing.cancel(); } };
  };

  // ---------- listen: hear notes or a song ----------
  R.listen = (task, ctx) => {
    let stopper = null, heard = false;
    ctx.host.innerHTML = `<p class="ask">${task.id ? 'Listen to <b>' + esc((U.song(task.id) || {}).title || task.id) + '</b>.' : 'Listen and watch the keys.'}</p><div class="row"><button class="btn primary" data-a="play">${U.icon.play} Play</button><button class="btn" data-a="stop">${U.icon.stop} Stop</button></div><div class="lyricline"></div>`;
    const lyr = ctx.host.querySelector('.lyricline');
    const play = async () => {
      if (stopper) stopper();
      if (task.id) {
        const song = U.song(task.id); if (!song) return;
        const parsed = SH.song.parse(song, { acc: song.parts ? 0 : (song.defaultAcc ?? 3) });
        const pl = new SH.song.Player(parsed, { tempo: song.tempo });
        let range = null;
        if (task.bars) range = barRange(parsed, task.bars);
        const lyric = parsed.lyrics[0] || [];
        const timers = [];
        pl.on('note', (n, when, dur) => {
          const ms = (when - SH.audio.now()) * 1000;
          timers.push(setTimeout(() => {
            ctx.kb.demo(n.midi, dur * 0.95, n.hand);
            const s = lyric.find((x) => Math.abs(x.t - n.t) < 1e-6);
            if (s && (n.part === 'M' || n.part === 'S')) lyr.textContent = s.text + (s.hy ? '-' : '');
          }, Math.max(0, ms)));
        });
        pl.on('end', () => { heard = true; ctx.done({ ok: true }); });
        if (range) { pl.o.loop = null; pl.play(range[0]); const endAt = range[1]; const chk = setInterval(() => { if (pl.position() >= endAt) { pl.stop(); clearInterval(chk); heard = true; ctx.done({ ok: true }); } }, 50); timers.push(chk); }
        else pl.play(0);
        stopper = () => { pl.stop(); timers.forEach((x) => { clearTimeout(x); clearInterval(x); }); };
      } else {
        const p = playEvents(task.notes, { kb: ctx.kb, tempo: task.bpm || 80 });
        stopper = () => p.cancel();
        await p; heard = true; ctx.done({ ok: true });
      }
    };
    ctx.host.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'play') play(); else if (stopper) stopper(); });
    (async () => { await ctx.ready; if (!ctx.destroyed) play(); })();
    return { destroy: () => { if (stopper) stopper(); } };
  };
  function barRange(parsed, bars) {
    const b = parsed.bars;
    const off = parsed.pickup ? 1 : 0;
    const a = b[Math.max(0, Math.min(b.length - 1, bars[0] - 1 + off))];
    const e = b[Math.max(0, Math.min(b.length - 1, bars[1] + off))];
    return [a, e];
  }
  SH.barRange = barRange;

  // ---------- quiz ----------
  R.quiz = (task, ctx) => {
    const order = task.shuffle ? U.shuffle(task.options.map((_, i) => i)) : task.options.map((_, i) => i);
    ctx.host.innerHTML = `<p class="ask q">${esc(task.q)}</p><div class="opts">${order.map((i) => `<button class="opt" data-i="${i}">${esc(task.options[i])}</button>`).join('')}</div><div class="explain" hidden></div>`;
    let tries = 0, finished = false;
    const onClick = (e) => {
      const b = e.target.closest('.opt'); if (!b || finished) return;
      const i = +b.dataset.i;
      tries++;
      if (i === task.answer) {
        finished = true; b.classList.add('ok');
        const ex = ctx.host.querySelector('.explain'); ex.hidden = false; ex.textContent = task.explain || '';
        ctx.done({ ok: tries === 1, say: (tries === 1 ? SH.voice.praise() + ' ' : 'Yes. ') + (task.explain || '') });
      } else { b.classList.add('no'); b.disabled = true; ctx.hint(SH.voice.retry()); }
    };
    ctx.host.addEventListener('click', onClick);
    return { destroy: () => ctx.host.removeEventListener('click', onClick) };
  };

  // ---------- check list ----------
  R.check = (task, ctx) => {
    ctx.host.innerHTML = `<div class="checks">${task.items.map((it, i) => `<label class="chk"><input type="checkbox" id="chk-${ctx.uid}-${i}"><span>${esc(it)}</span></label>`).join('')}</div>`;
    const boxes = [...ctx.host.querySelectorAll('input')];
    const fn = () => { if (boxes.every((b) => b.checked)) ctx.done({ ok: true }); };
    ctx.host.addEventListener('change', fn);
    return { destroy: () => ctx.host.removeEventListener('change', fn) };
  };

  // ---------- free practice with a timer ----------
  R.free = (task, ctx) => {
    const secs = task.seconds || 60;
    ctx.host.innerHTML = `<p class="ask free">${esc(task.prompt)}</p><div class="timer"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="tr-bg"/><circle cx="22" cy="22" r="19" class="tr-fg" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg><b>${fmt(secs)}</b></div><div class="row"><button class="btn primary" data-a="go">${U.icon.play} Start ${fmt(secs)}</button><button class="btn" data-a="done">I have done it</button></div>`;
    let iv = null, left = secs;
    const ring = ctx.host.querySelector('.tr-fg'), lab = ctx.host.querySelector('.timer b');
    const finish = () => { clearInterval(iv); iv = null; SH.audio.unlock(); [72, 76, 79].forEach((m, k) => SH.audio.play(m, 0.6, 60, SH.audio.now() + k * 0.12)); ctx.done({ ok: true }); };
    const onClick = (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'done') { finish(); return; }
      if (iv) return;
      left = secs; const t0 = Date.now();
      iv = setInterval(() => {
        left = Math.max(0, secs - (Date.now() - t0) / 1000);
        lab.textContent = fmt(Math.ceil(left)); ring.setAttribute('stroke-dashoffset', String(100 - (left / secs) * 100));
        if (left <= 0) finish();
      }, 200);
    };
    ctx.host.addEventListener('click', onClick);
    return { destroy: () => { clearInterval(iv); ctx.host.removeEventListener('click', onClick); } };
  };
  const fmt = (s) => (s >= 60 ? Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0') : Math.round(s) + 's');

  // ---------- reading: a note on the staff → press it ----------
  R.read = (task, ctx) => {
    const pool = (task.pool || ['C4', 'D4', 'E4', 'F4', 'G4']).map(midiOf), count = task.count || 10;
    let n = 0, right = 0, cur = null, t0 = 0, times = [], last = null, locked = false;
    ctx.host.innerHTML = `<div class="readwrap"><div class="readcard"></div><div class="readside"><p class="ask">Name it, then press it.</p>${dots(count)}<div class="letters">${'CDEFGAB'.split('').map((l) => `<button class="lt" data-l="${l}">${l}</button>`).join('')}</div><p class="muted small stat"></p></div></div>`;
    const card = ctx.host.querySelector('.readcard'), stat = ctx.host.querySelector('.stat');
    const next = () => {
      if (n >= count) { off(); const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0; ctx.done({ ok: right >= count * 0.7, score: right / count, say: `${right} out of ${count}. Average ${avg.toFixed(1)} seconds a note.` }); return; }
      let m; do { m = U.pick(pool); } while (pool.length > 1 && m === last);
      last = cur = m; t0 = performance.now(); locked = false;
      SH.staff.single(card, { clef: task.clef || 'treble', midi: m, key: task.key, w: 230 });
      ctx.kb.clear();
    };
    const answer = (ok, exact, m) => {
      if (locked) return; locked = true;
      const dt = (performance.now() - t0) / 1000;
      setDot(ctx.host, n, ok ? 'ok' : 'no'); n++;
      if (ok) { right++; times.push(dt); stat.textContent = `${dt.toFixed(1)} s${exact === false ? ' — right letter; the written note is ' + noteName(cur) : ''}`; }
      else { stat.textContent = `It was ${noteName(cur)}.`; ctx.kb.show([{ midi: cur, cls: 'next' }]); SH.audio.play(cur, 0.8, 70); }
      setTimeout(next, ok ? 450 : 1500);
    };
    const off = listenInput({ on: (m) => { if (cur == null || locked) return; if (m === cur) { ctx.kb.flash(m, 'good'); answer(true, true); } else if (T.pcOf(m) === T.pcOf(cur)) { ctx.kb.flash(m, 'good'); answer(true, false); } else { ctx.kb.flash(m, 'bad'); answer(false); } } });
    ctx.host.addEventListener('click', (e) => { const b = e.target.closest('.lt'); if (!b || cur == null) return; const ok = b.dataset.l === T.nameOf(cur)[0]; SH.audio.unlock(); if (ok) SH.audio.play(cur, 0.6, 70); answer(ok, true); });
    next();
    return { destroy: off };
  };

  // ---------- ear training ----------
  const IVN = { m2: 1, M2: 2, m3: 3, M3: 4, P4: 5, TT: 6, P5: 7, m6: 8, M6: 9, m7: 10, M7: 11, P8: 12 };
  const IVLONG = { m2: 'minor 2nd', M2: 'major 2nd', m3: 'minor 3rd', M3: 'major 3rd', P4: 'perfect 4th', TT: 'tritone', P5: 'perfect 5th', m6: 'minor 6th', M6: 'major 6th', m7: 'minor 7th', M7: 'major 7th', P8: 'octave' };
  R.ear = (task, ctx) => {
    const mode = task.mode || 'highlow', count = task.count || 8;
    let n = 0, right = 0, q = null, locked = false;
    const C_MAJOR = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
    const gen = () => {
      if (mode === 'highlow') { const a = 55 + Math.floor(Math.random() * 18); let b; do { b = a + Math.floor(Math.random() * 15) - 7; } while (b === a); return { notes: [[a], [b]], opts: ['Higher', 'Lower'], ans: b > a ? 0 : 1 }; }
      if (mode === 'stepskip') { const i = Math.floor(Math.random() * 7) + 1; const step = Math.random() < 0.5; const dir = Math.random() < 0.5 ? 1 : -1; const j = U.clamp(i + dir * (step ? 1 : 2), 0, 9); return { notes: [[C_MAJOR[i]], [C_MAJOR[j]]], opts: ['Step', 'Skip'], ans: Math.abs(j - i) === 1 ? 0 : 1 }; }
      if (mode === 'interval') { const pool = task.pool || ['M2', 'M3', 'P4', 'P5', 'P8']; const iv = U.pick(pool); const a = 55 + Math.floor(Math.random() * 10); return { notes: [[a], [a + IVN[iv]]], opts: pool.map((p) => IVLONG[p] || p), ans: pool.indexOf(iv), harmonic: task.harmonic }; }
      if (mode === 'chord') { const pool = task.pool || ['major', 'minor']; const kind = U.pick(pool); const r = 55 + Math.floor(Math.random() * 8); const sh = { major: [0, 4, 7], minor: [0, 3, 7], diminished: [0, 3, 6], augmented: [0, 4, 8], dominant7: [0, 4, 7, 10], major7: [0, 4, 7, 11], minor7: [0, 3, 7, 10] }[kind]; return { notes: [sh.map((x) => r + x)], opts: pool, ans: pool.indexOf(kind), together: true }; }
      if (mode === 'degree') { const deg = Math.floor(Math.random() * 7); const sc = [0, 2, 4, 5, 7, 9, 11]; return { notes: [[60, 64, 67], [60 + sc[deg]]], opts: ['1 Do', '2 Re', '3 Mi', '4 Fa', '5 So', '6 La', '7 Ti'], ans: deg, cadence: true }; }
      return gen.call(null, 'highlow');
    };
    ctx.host.innerHTML = `<p class="ask">${{ highlow: 'Is the second note higher or lower?', stepskip: 'Step (next-door note) or skip (one jumped over)?', interval: 'Which interval do you hear?', chord: 'What kind of chord is it?', degree: 'After the C chord, which scale degree is the note?' }[mode] || 'Listen.'}</p>${dots(count)}<div class="row"><button class="btn" data-a="again">${U.icon.again} Hear again</button></div><div class="opts"></div>`;
    const optsEl = ctx.host.querySelector('.opts');
    const playQ = () => {
      SH.audio.unlock();
      const t = SH.audio.now() + 0.08;
      q.notes.forEach((grp, k) => grp.forEach((m, j) => SH.audio.play(m, 0.9, 80, t + k * 1.0 + (q.together || q.cadence && k === 0 ? 0 : 0))));
    };
    const next = () => {
      if (n >= count) { ctx.done({ ok: right >= count * 0.6, score: right / count, say: `${right} out of ${count}.` + (right === count ? ' Perfect ears!' : '') }); return; }
      q = gen(); locked = false;
      optsEl.innerHTML = q.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('');
      playQ();
    };
    ctx.host.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="again"]')) { playQ(); return; }
      const b = e.target.closest('.opt'); if (!b || locked) return;
      locked = true;
      const ok = +b.dataset.i === q.ans;
      b.classList.add(ok ? 'ok' : 'no');
      if (!ok) optsEl.querySelector(`[data-i="${q.ans}"]`).classList.add('ok');
      setDot(ctx.host, n, ok ? 'ok' : 'no'); n++; if (ok) right++;
      setTimeout(next, ok ? 600 : 1400);
    });
    (async () => { await ctx.ready; if (!ctx.destroyed) next(); })();
    return { destroy() {} };
  };

  // ---------- rhythm: tap a written rhythm with the metronome ----------
  const RSYM = { w: '𝅝', h: '𝅗𝅥', q: '♩', e: '♪', s: '𝅘𝅥𝅯' };
  R.rhythm = (task, ctx) => {
    const meter = SH.song.meterInfo(task.time || '4/4'), bpm = task.bpm || 72;
    const toks = String(task.pattern).split(/\s+/).filter(Boolean);
    const ons = []; let t = 0;
    const show = toks.map((tk) => {
      if (tk === '|') return '<span class="rbar"></span>';
      const m = /^(r?)([whqes])(\.?)$/i.exec(tk); if (!m) return '';
      const d = SH.song.DUR[m[2].toLowerCase()] * (m[3] ? 1.5 : 1);
      if (!m[1]) ons.push(t);
      const s = `<span class="rn ${m[1] ? 'rest' : ''}" data-t="${t}">${m[1] ? '·' : RSYM[m[2].toLowerCase()]}${m[3] ? '.' : ''}<small>${(Math.round(d * 100) / 100)}</small></span>`;
      t += d; return s;
    }).join('');
    const total = t;
    ctx.host.innerHTML = `<p class="ask">Tap the rhythm: press <b>Space</b>, the big button, or any piano key on each note. One bar of clicks first.</p><div class="rline">${show}</div><div class="row"><button class="btn primary" data-a="go">${U.icon.play} Start</button><button class="tapbtn" data-a="tap">Tap</button></div><p class="muted small res"></p>`;
    const res = ctx.host.querySelector('.res');
    let run = null;
    const start = () => {
      SH.audio.unlock();
      const spq = 60 / (bpm * meter.pulse);
      const t0 = SH.audio.now() + 0.15, lead = meter.barLen;
      const clicks = Math.round((lead + total) / meter.pulse);
      for (let k = 0; k <= clicks; k++) { const b = k * meter.pulse; const down = Math.abs((b / meter.barLen) - Math.round(b / meter.barLen)) < 1e-6; SH.audio.click(t0 + b * spq, down ? 2 : 1); }
      const taps = [];
      document.body.dataset.capture = 'space';
      const offT = listenInput({ tap: () => taps.push(SH.audio.now()), on: () => taps.push(SH.audio.now()) });
      ctx.host.querySelectorAll('.rn').forEach((s) => s.classList.remove('ok', 'no'));
      const end = setTimeout(() => {
        offT(); delete document.body.dataset.capture; run = null;
        const want = ons.map((o) => t0 + (lead + o) * spq);
        let hit = 0;
        const used = new Set();
        want.forEach((w, k) => {
          let best = -1, bd = 1e9;
          taps.forEach((x, j) => { if (!used.has(j) && Math.abs(x - w) < bd) { bd = Math.abs(x - w); best = j; } });
          const ok = best >= 0 && bd < Math.max(0.12, spq * 0.22);
          if (ok) { used.add(best); hit++; }
          const el = ctx.host.querySelector(`.rn[data-t="${ons[k]}"]`); if (el) el.classList.add(ok ? 'ok' : 'no');
        });
        const extra = taps.length - used.size;
        const score = Math.max(0, (hit - extra * 0.5) / want.length);
        res.textContent = `${hit} of ${want.length} notes in time${extra > 0 ? `, ${extra} extra tap${extra > 1 ? 's' : ''}` : ''}.`;
        if (score >= 0.75) ctx.done({ ok: true, say: SH.voice.praise() + ' Your rhythm is steady.' });
        else ctx.hint('Count out loud and try again: one, two, three, four.');
      }, ((lead + total) * spq + 0.6) * 1000);
      run = () => { clearTimeout(end); offT(); delete document.body.dataset.capture; };
    };
    const onClick = (e) => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'go' && !run) start(); if (a.dataset.a === 'tap') SH.input.tap('button'); };
    ctx.host.addEventListener('click', onClick);
    return { destroy: () => { if (run) run(); } };
  };

  // ---------- metronome: count and feel the beat ----------
  R.metronome = (task, ctx) => {
    const meter = SH.song.meterInfo(task.time || '4/4'), bpm = task.bpm || 72, bars = task.bars || 4;
    const beats = meter.pulses * bars;
    ctx.host.innerHTML = `<p class="ask">Feel the beat at <b>${bpm}</b>: count out loud and tap along (Space, button or any key).</p><div class="beats">${Array.from({ length: meter.pulses }, (_, i) => `<i data-b="${i}">${i + 1}</i>`).join('')}</div><div class="row"><button class="btn primary" data-a="go">${U.icon.play} Start ${bars} bars</button><button class="tapbtn" data-a="tap">Tap</button></div><p class="muted small res"></p>`;
    let timers = [], off = null;
    const go = () => {
      SH.audio.unlock();
      const spb = 60 / bpm, t0 = SH.audio.now() + 0.15, taps = [];
      off = listenInput({ tap: () => taps.push(SH.audio.now()), on: () => taps.push(SH.audio.now()) });
      document.body.dataset.capture = 'space';
      for (let k = 0; k < beats; k++) {
        SH.audio.click(t0 + k * spb, k % meter.pulses === 0 ? 2 : 1);
        timers.push(setTimeout(() => { ctx.host.querySelectorAll('.beats i').forEach((el, j) => el.classList.toggle('on', j === k % meter.pulses)); }, (0.15 + k * spb) * 1000));
      }
      timers.push(setTimeout(() => {
        off(); delete document.body.dataset.capture;
        const errs = taps.map((x) => { const k = Math.round((x - t0) / spb); return Math.abs(x - (t0 + k * spb)); });
        const good = errs.filter((e) => e < 0.09).length;
        ctx.host.querySelector('.res').textContent = taps.length ? `${good} of ${taps.length} taps right on the beat.` : 'Next time, tap along with the clicks.';
        ctx.done({ ok: true });
      }, (0.3 + beats * spb) * 1000));
    };
    ctx.host.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'go') go(); else SH.input.tap('button'); });
    return { destroy: () => { timers.forEach(clearTimeout); if (off) off(); delete document.body.dataset.capture; } };
  };

  // ---------- chord & progression ----------
  function chordTarget(sym, hand, prev) {
    const ch = T.parseChord(sym); if (!ch) return null;
    const range = hand === 'L' ? [43, 60] : [55, 74];
    let midis = T.voiceLead(ch, prev, range);
    if (!midis || !midis.length) midis = ch.tones.map((t, i) => (hand === 'L' ? 48 : 60) + T.pcOf(t.pc - (hand === 'L' ? 0 : 0)));
    const req = new Set(ch.tones.filter((t, i) => !(ch.tones.length >= 4 && t.iv === 'P5')).map((t) => t.pc));
    if (ch.bass) req.add(ch.bassPc);
    return { ch, midis, req, fingers: SH.fingering.chord(midis, hand) };
  }
  function waitChord(target, ctx, hand, onOk) {
    const sorted = target.midis.slice().sort((a, b) => a - b);
    ctx.kb.show(sorted.map((m, i) => ({ midi: m, finger: target.fingers[i], hand, cls: 'next' })));
    let fired = false;
    const check = () => {
      if (fired) return true;
      const held = [...SH.input.held];
      const pcs = new Set(held.map(T.pcOf));
      if ([...target.req].every((pc) => pcs.has(pc))) { fired = true; held.forEach((m) => ctx.kb.flash(m, 'good', 600)); onOk(); return true; }
      return false;
    };
    return listenInput({ on: (m) => { if (!target.req.has(T.pcOf(m)) && !target.ch.tones.some((t) => t.pc === T.pcOf(m))) ctx.kb.flash(m, 'bad'); setTimeout(check, 40); } });
  }
  R.chord = (task, ctx) => {
    const hand = task.hand || 'R';
    const tg = chordTarget(task.chord, hand);
    if (task.octave) { const base = (task.octave + 1) * 12; tg.midis = tg.ch.tones.map((t) => { let m = base + t.pc; return m; }).sort((a, b) => a - b); for (let i = 1; i < tg.midis.length; i++) while (tg.midis[i] <= tg.midis[i - 1]) tg.midis[i] += 12; if (tg.ch.bass) { let k = 0; while (T.pcOf(tg.midis[0]) !== tg.ch.bassPc && k++ < 4) tg.midis.push(tg.midis.shift() + 12); } tg.fingers = SH.fingering.chord(tg.midis, hand); }
    ctx.host.innerHTML = `<p class="ask">Play <b class="big">${esc(T.pretty(task.chord))}</b> — ${esc(tg.ch.qualityName || '')}: ${tg.ch.tones.map((t) => esc(T.pretty(t.name))).join(' · ')}</p><p class="muted small">Any octave or inversion counts.</p>`;
    let off = waitChord(tg, ctx, hand, () => { off(); ctx.done({ ok: true }); });
    return { destroy: () => off() };
  };
  R.progression = (task, ctx) => {
    const hand = task.hand || 'R';
    const syms = Array.isArray(task.chords) ? task.chords : String(task.chords).split(/[\s|]+/).filter(Boolean);
    let i = 0, prev = null, off = null;
    ctx.host.innerHTML = `<p class="ask">Play each chord, moving as little as you can.</p><div class="seqline">${syms.map((s, k) => `<span data-k="${k}">${esc(T.pretty(s))}</span>`).join('')}</div>`;
    const spans = [...ctx.host.querySelectorAll('.seqline span')];
    const step = () => {
      if (off) off();
      if (i >= syms.length) { ctx.kb.clear(); ctx.done({ ok: true }); return; }
      spans.forEach((s, k) => s.classList.toggle('cur', k === i));
      const tg = chordTarget(syms[i], hand, prev);
      off = waitChord(tg, ctx, hand, () => { spans[i].classList.add('ok'); prev = tg.midis; i++; setTimeout(step, 250); });
    };
    step();
    return { destroy: () => off && off() };
  };

  // ---------- taal (rhythm cycle) ----------
  R.taal = (task, ctx) => {
    const w = SH.taalWidget(ctx.host, { style: task.name || 'keherwa', bpm: task.bpm || 80, onCycle: (n) => { if (n >= 2) ctx.done({ ok: true }); } });
    return { destroy: () => w.stop() };
  };
  SH.taalWidget = function (host, opt) {
    const A = SH.audio;
    let style = opt.style, bpm = opt.bpm || 80, running = false, step = 0, nextT = 0, cycles = 0, tick = null;
    const draw = () => {
      const s = A.STYLES[style];
      const cells = s.family === 'taal' ? s.bols.filter((_, i) => s.sub === 1 || i % s.sub === 0).map((b, i) => ({ b: s.sub > 1 ? s.bols.slice(i * s.sub, i * s.sub + s.sub).filter(Boolean).join(' ') || '–' : b, mark: i === s.sam ? '×' : i === s.khali ? '0' : '' })) : Array.from({ length: s.beats }, (_, i) => ({ b: String(i + 1), mark: i === 0 ? '×' : '' }));
      host.innerHTML = `<div class="taal"><div class="taalhead"><b>${esc(s.name)}</b><span class="muted small">${esc(s.note)}</span></div><div class="cyc">${cells.map((c, i) => `<div class="tb" data-i="${i}"><small>${c.mark}</small><span>${esc(c.b)}</span></div>`).join('')}</div>
      <div class="row"><button class="btn primary" data-a="go">${U.icon.play} Play</button><label class="sl">Tempo <input type="range" min="40" max="200" value="${bpm}" data-a="bpm"><output>${bpm}</output></label></div></div>`;
    };
    draw();
    const s = () => A.STYLES[style];
    const ticker = (horizon) => {
      const st = s(), spb = 60 / bpm / st.sub, n = st.beats * st.sub;
      while (nextT < horizon) {
        A.playStep(style, step, nextT, 0.9);
        const beat = Math.floor((step % n) / st.sub), at = nextT;
        if (step % st.sub === 0) setTimeout(() => host.querySelectorAll('.tb').forEach((el, j) => el.classList.toggle('on', j === beat)), Math.max(0, (at - A.now()) * 1000));
        step++; nextT += spb;
        if (step % n === 0) { cycles++; const c = cycles; setTimeout(() => opt.onCycle && opt.onCycle(c), Math.max(0, (nextT - A.now()) * 1000)); }
      }
    };
    const start = () => { A.unlock(); running = true; step = 0; nextT = A.now() + 0.1; tick = ticker; A.addTicker(tick); host.querySelector('[data-a="go"]').innerHTML = U.icon.stop + ' Stop'; };
    const stop = () => { running = false; if (tick) A.removeTicker(tick); tick = null; const b = host.querySelector('[data-a="go"]'); if (b) b.innerHTML = U.icon.play + ' Play'; };
    host.addEventListener('click', (e) => { const a = e.target.closest('[data-a="go"]'); if (a) running ? stop() : start(); });
    host.addEventListener('input', (e) => { if (e.target.dataset.a === 'bpm') { bpm = +e.target.value; e.target.nextElementSibling.textContent = bpm; } });
    return { stop, start, set(st) { stop(); style = st; draw(); }, setBpm(b) { bpm = b; } };
  };

  // ---------- song (wait mode) ----------
  R.song = (task, ctx) => {
    const song = task.song || U.song(task.id);
    if (!song) { ctx.host.innerHTML = '<p>Song not found.</p>'; ctx.done({ ok: true }); return { destroy() {} }; }
    const hands = task.hand === 'both' ? ['R', 'L'] : [task.hand || 'R'];
    const parsed = SH.song.parse(song, { acc: song.parts || song.lh ? 0 : (task.acc ?? 0) });
    const range = task.bars ? barRange(parsed, task.bars) : [0, parsed.length];
    ctx.host.innerHTML = `<p class="ask"><b>${esc(song.title)}</b>${task.bars ? ` — bars ${task.bars[0]}–${task.bars[1]}` : ''}, ${hands.length === 2 ? 'both hands' : hands[0] === 'L' ? 'left hand' : 'right hand'}. The music waits for you.</p><div class="lyricline big"></div><div class="meter"><i style="width:0%"></i></div><div class="row"><button class="btn" data-a="listen">${U.icon.play} Listen first</button><button class="btn ghost" data-a="restart">${U.icon.again} Start again</button></div>`;
    const lyr = ctx.host.querySelector('.lyricline'), meter = ctx.host.querySelector('.meter i');
    let wp = null, listenP = null;
    const start = () => {
      if (wp) wp.stop();
      wp = new SH.WaitPlayer(parsed, { hands, kb: ctx.kb, roll: ctx.roll, from: range[0], to: range[1],
        onProgress: (f, t) => { meter.style.width = f * 100 + '%'; const s = (parsed.lyrics[0] || []).find((x) => x.t <= t + 1e-6 && t < x.end - 1e-6); lyr.textContent = s ? s.text : ''; },
        onDone: (r) => ctx.done({ ok: true, say: r.errors === 0 ? 'Perfect — not one wrong note!' : SH.voice.praise() + ` ${r.errors} slip${r.errors > 1 ? 's' : ''}; play it once more to make it smooth.` }) });
      wp.start();
    };
    ctx.host.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'restart') start();
      if (a.dataset.a === 'listen') {
        if (wp) wp.stop();
        const pl = new SH.song.Player(parsed, { tempo: song.tempo });
        pl.on('note', (n, when, dur) => setTimeout(() => ctx.kb.demo(n.midi, dur, n.hand), Math.max(0, (when - SH.audio.now()) * 1000)));
        pl.play(range[0]);
        const chk = setInterval(() => { if (!pl.playing || pl.position() >= range[1]) { pl.stop(); clearInterval(chk); start(); } }, 60);
        listenP = () => { pl.stop(); clearInterval(chk); };
      }
    });
    start();
    return { destroy: () => { if (wp) wp.stop(); if (listenP) listenP(); } };
  };

  // ---------- the wait-mode engine (used by lessons and the Studio) ----------
  class WaitPlayer {
    constructor(parsed, o) {
      this.p = parsed; this.o = Object.assign({ hands: ['R'], from: 0, to: parsed.length, tempo: parsed.song.tempo || 80, sound: true }, o);
      const inRange = (n) => n.t >= this.o.from - 1e-6 && n.t < this.o.to - 1e-6;
      // `parts` narrows what you play to some voices of a four-part score (S, A, T, B); the rest plays for you
      const isMine = (n) => this.o.hands.includes(n.hand) && (!this.o.parts || this.o.parts.includes(n.part));
      this.mine = parsed.notes.filter((n) => inRange(n) && isMine(n));
      this.others = parsed.notes.filter((n) => inRange(n) && !isMine(n));
      this.others.forEach((n) => { delete n._played; });
      const g = new Map();
      this.mine.forEach((n) => { const k = n.t.toFixed(4); if (!g.has(k)) g.set(k, { t: n.t, notes: [] }); g.get(k).notes.push(n); });
      this.groups = [...g.values()].sort((a, b) => a.t - b.t);
      this.errors = 0; this.clean = 0; this.groupErr = 0; this.idx = 0; this.pos = this.o.from; this.target = this.o.from; this.got = new Set();
      this.otherIdx = 0; this.raf = 0;
    }
    spq() { return 60 / (this.o.tempo * this.p.meter.pulse); }
    start() {
      SH.audio.unlock();
      const kb = this.o.kb;
      if (this.o.roll) {
        const notes = this.mine.concat(this.others.map((n) => Object.assign(Object.create(n), { auto: true })));
        this.rollNotes = notes;
        this.o.roll.setNotes(notes, this.p.bars);
        this.o.roll.follow(() => this.pos);
        kb.host.classList.add('rolling');
      }
      this.off = SH.input.on('on', (m) => this.press(m));
      this.offUp = SH.input.on('off', (m) => this.got.has(m) && false);
      this.idx = 0; this.moveTo(this.groups.length ? this.groups[0].t : this.o.to);
      this.loop();
    }
    stop() {
      cancelAnimationFrame(this.raf); this.raf = 0;
      if (this.off) this.off(); if (this.offUp) this.offUp();
      if (this.o.kb) { this.o.kb.clear(); this.o.kb.clearGhost(); this.o.kb.host.classList.remove('rolling'); }
      if (this.o.roll) this.o.roll.follow(null);
    }
    moveTo(t) { this.moveFrom = this.pos; this.target = t; this.moveStart = performance.now(); this.moveDur = Math.max(0.05, (t - this.pos) * this.spq()) * 1000; if (this.idx >= this.groups.length) this.moveDur = Math.min(this.moveDur, 1400); this.show(); }
    show() {
      const kb = this.o.kb; if (!kb) return;
      const grp = this.groups[this.idx], nx = this.groups[this.idx + 1];
      if (!grp) { kb.clear(); return; }
      if (this.o.hideTargets && !this.revealed) { kb.clearGhost(); kb.show(grp.notes.filter((n) => this.got.has(n.midi)).map((n) => ({ midi: n.midi, hand: n.hand, cls: 'target' })), { center: false }); return; }
      const list = grp.notes.map((n) => ({ midi: n.midi, finger: n.finger, hand: n.hand, cls: this.got.has(n.midi) ? 'target' : 'next' }));
      if (nx) nx.notes.forEach((n) => { if (!grp.notes.some((x) => x.midi === n.midi)) list.push({ midi: n.midi, hand: n.hand, cls: 'later' }); });
      kb.show(list, { center: true });
      const lead = grp.notes.find((n) => n.finger);
      if (lead && this.o.hands.length === 1) kb.ghost(SH.fingering.handPosition(lead.midi, lead.finger, lead.hand), lead.hand);
      if (this.o.roll) this.o.roll.active = new Set(this.rollNotes.filter((n) => grp.notes.includes(n)));
    }
    playOthers(a, b, inclusive) {
      const spq = this.spq(), now = SH.audio.now();
      this.others.forEach((n) => {
        if (n._played) return;
        if (n.t > a - 1e-6 && (inclusive ? n.t <= b + 1e-6 : n.t < b - 1e-6)) {
          n._played = true;
          const delay = inclusive ? 0 : Math.max(0, (n.t - this.pos) * spq);
          SH.audio.play(n.midi, Math.min(n.d * spq, 3), n.part === 'acc' ? 58 : 66, now + delay);
          if (this.o.kb) setTimeout(() => this.o.kb.demo(n.midi, Math.min(n.d * spq, 1.5), n.hand), delay * 1000);
        }
      });
    }
    loop() {
      this.raf = requestAnimationFrame(() => this.loop());
      if (this.pos < this.target) {
        const f = Math.min(1, (performance.now() - this.moveStart) / this.moveDur);
        const np = this.moveFrom + (this.target - this.moveFrom) * f;
        this.playOthers(this.pos, np, false);
        this.pos = np;
        if (this.o.onProgress) this.o.onProgress((this.pos - this.o.from) / Math.max(1e-6, this.o.to - this.o.from), this.pos);
      }
      if (this.idx >= this.groups.length && this.pos >= this.target - 1e-6 && !this.finished) {
        this.finished = true; this.playOthers(this.pos, this.o.to, true);
        cancelAnimationFrame(this.raf);
        setTimeout(() => { this.stop(); if (this.o.onDone) this.o.onDone({ errors: this.errors, notes: this.mine.length, groups: this.groups.length, clean: this.clean, accuracy: this.groups.length ? this.clean / this.groups.length : 1 }); }, 400);
      }
    }
    press(m) {
      const grp = this.groups[this.idx]; if (!grp) return;
      const want = grp.notes.map((n) => n.midi);
      if (want.includes(m)) {
        this.got.add(m);
        if (want.every((x) => this.got.has(x) || SH.input.held.has(x))) {
          // a group is complete: play the other hand's notes that sound with it, then move on
          this.pos = Math.max(this.pos, grp.t);
          this.playOthers(grp.t - 1e-4, grp.t, true);
          if (this.o.roll) grp.notes.forEach((n) => this.rollNotes.forEach((r) => { if (r === n) this.o.roll.hit.add(r); }));
          if (!this.groupErr) this.clean++;
          this.got = new Set(); this.idx++; this.groupErr = 0; this.revealed = false;
          const nt = this.groups[this.idx] ? this.groups[this.idx].t : this.o.to;
          this.moveTo(nt);
        } else this.show();
      } else {
        this.errors++; this.groupErr = (this.groupErr || 0) + 1; if (this.o.kb) this.o.kb.flash(m, 'bad');
        if (this.o.hideTargets && this.groupErr >= (this.o.revealAfter || 2) && !this.revealed) { this.revealed = true; this.show(); }
        if (this.o.onWrong) this.o.onWrong(m, want);
      }
    }
  }
  SH.WaitPlayer = WaitPlayer;

  SH.tasks = {
    types: R,
    run(task, ctx) {
      const fn = R[task.type];
      if (!fn) { ctx.host.innerHTML = ''; ctx.done({ ok: true }); return { destroy() {} }; }
      return fn(task, ctx);
    }
  };
})();
