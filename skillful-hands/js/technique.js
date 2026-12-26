/* Skillful Hands — technique in all twelve keys: five-finger patterns, two-octave scales,
   arpeggios, chord inversions and cadences, each hand and hands together, with a mastery grid
   and an evenness meter (how steady your notes are). Also Hanon No. 1. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T, U = SH.ui, P = SH.progress;
  const esc = U.esc;

  const MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const MIN = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
  const EXS = [
    { id: 'five', name: 'Five-finger pattern', short: 'Five-finger', hands: ['R', 'L', 'both'] },
    { id: 'scale', name: 'Scale, two octaves', short: 'Scale', hands: ['R', 'L', 'both'] },
    { id: 'arp', name: 'Arpeggio, two octaves', short: 'Arpeggio', hands: ['R', 'L'] },
    { id: 'inv', name: 'Chord and inversions', short: 'Inversions', hands: ['R', 'L'] },
    { id: 'cad', name: 'Cadence', short: 'Cadence', hands: ['both'] }
  ];
  const HANDNAME = { R: 'right hand', L: 'left hand', both: 'hands together' };
  const isMinor = (k) => /m$/.test(k);
  const tonicPc = (k) => T.parsePc(k.replace(/m$/, ''));
  const letterOf = (k) => k.replace(/m$/, '');
  const nm = (m, key) => T.pretty(T.spellInKey(m, key).name.replace(/-?\d+$/, ''));
  const steps = (k) => (isMinor(k) ? [0, 2, 3, 5, 7, 8, 11] : [0, 2, 4, 5, 7, 9, 11]);
  // starting notes that keep both hands comfortably on a 61-key keyboard
  const rhStart = (k) => { const pc = tonicPc(k); return pc <= 7 ? 60 + pc : 48 + pc; };
  const lhStart = (k) => rhStart(k) - 12;

  // confident standard fingerings for arpeggios with a white-key root (others: computed)
  const ARP_RH_WHITE = [1, 2, 3, 1, 2, 3, 5];
  const ARP_LH_542 = { C: 1, F: 1, G: 1, Am: 1, Dm: 1, Em: 1 };

  function fingersFor(midis, hand) {
    const evs = midis.map((m, i) => ({ t: i, d: 1, midis: [m] }));
    SH.fingering.assign(evs, hand);
    return evs.map((e) => (e.fingers ? e.fingers[0] : null));
  }
  function zipHands(rh, lh, rf, lf, key) {
    return rh.map((m, i) => ({ midis: [lh[i], m], hands: ['L', 'R'], fingersArr: [lf[i], rf[i]], d: 1, label: nm(m, key) }));
  }
  const single = (ms, fs, hand, key) => ms.map((m, i) => ({ midis: [m], d: 1, finger: fs[i], label: nm(m, key) + (fs[i] ? '' : '') }));

  function fivePattern(key, hand) {
    const st = steps(key), base = hand === 'L' ? lhStart(key) : rhStart(key);
    const deg = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 2, 0];
    const ms = deg.map((d) => base + st[d]);
    const fR = [1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 5, 3, 1], fL = [5, 4, 3, 2, 1, 2, 3, 4, 5, 3, 1, 3, 5];
    return { ms, fs: hand === 'L' ? fL : fR, fR, fL, msL: deg.map((d) => lhStart(key) + st[d]), msR: deg.map((d) => rhStart(key) + st[d]) };
  }
  function scaleOf(key, hand) {
    const type = isMinor(key) ? 'harmonic minor' : 'major';
    const start = hand === 'L' ? lhStart(key) : rhStart(key);
    const ms = T.scaleNotes(start, type, 2, true);
    let fs = T.scaleFingering(letterOf(key), type, hand === 'L' ? 'L' : 'R', 2);
    if (!fs || fs.length !== ms.length) fs = fingersFor(ms, hand);
    return { ms, fs };
  }
  function arpOf(key, hand) {
    const st = steps(key), base = hand === 'L' ? lhStart(key) : rhStart(key);
    const up = [0, 2, 4, 7, 9, 11, 14].map((d) => base + Math.floor(d / 7) * 12 + st[d % 7]);
    const ms = up.concat(up.slice(0, -1).reverse());
    const white = !T.isBlack(base) && letterOf(key) !== 'B';
    let fUp;
    if (hand === 'R' && white) fUp = ARP_RH_WHITE;
    else if (hand === 'L' && ARP_LH_542[key]) fUp = [5, 4, 2, 1, 4, 2, 1];
    const fs = fUp ? fUp.concat(fUp.slice(0, -1).reverse()) : fingersFor(ms, hand);
    return { ms, fs, suggested: !fUp };
  }
  function inversions(key, hand) {
    const st = steps(key), base = hand === 'L' ? lhStart(key) : rhStart(key);
    const r = base, t3 = base + st[2], t5 = base + st[4];
    const shapes = [[r, t3, t5], [t3, t5, r + 12], [t5, r + 12, t3 + 12], [r + 12, t3 + 12, t5 + 12], [t5, r + 12, t3 + 12], [t3, t5, r + 12], [r, t3, t5]];
    const fR = [[1, 3, 5], [1, 2, 5], [1, 3, 5], [1, 3, 5], [1, 3, 5], [1, 2, 5], [1, 3, 5]];
    const fL = [[5, 3, 1], [5, 3, 1], [5, 2, 1], [5, 3, 1], [5, 2, 1], [5, 3, 1], [5, 3, 1]];
    const names = ['root position', 'first inversion', 'second inversion', 'root position', 'second inversion', 'first inversion', 'root position'];
    return shapes.map((sh, i) => ({ midis: sh, hands: [hand, hand, hand], fingersArr: hand === 'L' ? fL[i] : fR[i], d: 1, label: names[i].replace('position', 'pos.').replace(' inversion', ' inv.') }));
  }
  function cadence(key) {
    const st = steps(key), r = rhStart(key) > 64 ? rhStart(key) - 12 : rhStart(key); // keep the right hand around middle C
    const t3 = r + st[2], t5 = r + st[4];
    const I = [r, t3, t5];
    const IV = [r, r + st[3], r + st[5]];          // second inversion: 5th, root, 3rd of IV
    const V7 = [r + st[6] - 12, r + st[3], r + st[4]]; // leading note, 7th, root of V7
    const lb = lhStart(key) > 50 ? lhStart(key) - 12 : lhStart(key);
    const roots = [lb, lb + st[3], lb, lb + st[4] - 12 >= 36 ? lb + st[4] - 12 : lb + st[4], lb];
    const rh = [I, IV, I, V7, I], fr = [[1, 3, 5], [1, 4, 5], [1, 3, 5], [1, 4, 5], [1, 3, 5]];
    const labels = isMinor(key) ? ['i', 'iv', 'i', 'V7', 'i'] : ['I', 'IV', 'I', 'V7', 'I'];
    return rh.map((ch, i) => ({ midis: [roots[i]].concat(ch), hands: ['L', 'R', 'R', 'R'], fingersArr: [null].concat(fr[i]), d: 1, label: labels[i] }));
  }
  function hanon(hand) {
    // Hanon No. 1, ascending: C E F G A G F E, moving up one step at a time
    const C = [0, 2, 4, 5, 7, 9, 11];
    const deg = (d, base) => base + Math.floor(d / 7) * 12 + C[((d % 7) + 7) % 7];
    const out = [];
    const baseR = 60, baseL = 48;
    for (let i = 0; i < 14; i++) {
      const pat = [i, i + 2, i + 3, i + 4, i + 5, i + 4, i + 3, i + 2];
      const fR = [1, 2, 3, 4, 5, 4, 3, 2], fL = [5, 4, 3, 2, 1, 2, 3, 4];
      pat.forEach((d, j) => {
        if (hand === 'both') out.push({ midis: [deg(d, baseL), deg(d, baseR)], hands: ['L', 'R'], fingersArr: [fL[j], fR[j]], d: 1, label: nm(deg(d, baseR), 'C') });
        else out.push({ midis: [deg(d, hand === 'L' ? baseL : baseR)], d: 1, finger: hand === 'L' ? fL[j] : fR[j], label: nm(deg(d, 60), 'C') });
      });
    }
    out.push(hand === 'both' ? { midis: [deg(14, baseL), deg(14, baseR)], hands: ['L', 'R'], fingersArr: [1, 5], d: 1, label: 'C' } : { midis: [deg(14, hand === 'L' ? baseL : baseR)], d: 1, finger: hand === 'L' ? 1 : 5, label: 'C' });
    return out;
  }

  // build a task for (key, exercise, hand)
  function build(key, ex, hand) {
    const kname = T.pretty(key.replace(/m$/, ' minor'));
    let seq, prompt, kind = 'line', note = '';
    if (ex === 'five') {
      const f = fivePattern(key, hand === 'both' ? 'R' : hand);
      seq = hand === 'both' ? zipHands(f.msR, f.msL, f.fR, f.fL, key) : single(f.ms, f.fs, hand, key);
      prompt = `${kname} five-finger pattern and triad, ${HANDNAME[hand]}.`;
      note = 'Keep every finger curved and resting on its own key. Play each note with the same weight, like steady footsteps.';
    } else if (ex === 'scale') {
      if (hand === 'both') { const r = scaleOf(key, 'R'), l = scaleOf(key, 'L'); seq = zipHands(r.ms, l.ms, r.fs, l.fs, key); }
      else { const s = scaleOf(key, hand); seq = single(s.ms, s.fs, hand, key); }
      prompt = `${kname} scale${isMinor(key) ? ' (harmonic minor)' : ''}, two octaves, ${HANDNAME[hand]}.`;
      note = 'The thumb passes under smoothly — move it early, while the finger before it is still playing. Keep the wrist level and quiet.';
    } else if (ex === 'arp') {
      const a = arpOf(key, hand); seq = single(a.ms, a.fs, hand, key);
      prompt = `${kname} arpeggio, two octaves, ${HANDNAME[hand]}.`;
      note = (a.suggested ? 'The fingering shown is a suggestion worked out for your hand; some teachers prefer another. ' : '') + 'Let the wrist and arm glide sideways; the thumb reaches under without twisting the hand.';
    } else if (ex === 'inv') {
      seq = inversions(key, hand); kind = 'chords';
      prompt = `${kname} chord: root position, first and second inversion, up and back, ${HANDNAME[hand]}.`;
      note = 'Press all three notes at exactly the same moment. Keep the shape in your hand as you move: look for which note moves and which stay.';
    } else if (ex === 'cad') {
      seq = cadence(key); kind = 'chords';
      prompt = `${kname} cadence ${isMinor(key) ? 'i – iv – i – V7 – i' : 'I – IV – I – V7 – I'}: left hand plays the bass, right hand the chords.`;
      note = 'This is the most useful pattern in church music. Notice that the right hand barely moves: one note stays, the others step to the nearest note.';
    } else if (ex === 'hanon') {
      seq = hanon(hand);
      prompt = `Hanon No. 1, ascending, ${HANDNAME[hand]}.`;
      note = 'Lift each finger and let it fall from the knuckle. Start slowly; speed comes from evenness, never the other way round.';
    }
    return { task: { type: 'seqraw', seq, hand: hand === 'both' ? 'R' : hand, prompt }, kind, note };
  }

  // evenness from note times
  function evenness(times) {
    if (!times || times.length < 5) return null;
    const iv = times.slice(1).map((t, i) => t - times[i]).filter((x) => x > 30 && x < 4000);
    if (iv.length < 4) return null;
    const m = iv.reduce((a, b) => a + b, 0) / iv.length;
    const sd = Math.sqrt(iv.reduce((a, b) => a + (b - m) * (b - m), 0) / iv.length);
    return { even: Math.max(0, Math.round(100 - (sd / m) * 100)), bpm: Math.round(60000 / m) };
  }

  const tech = () => (P.tech = P.tech || {});
  const cellKey = (ex, hand) => ex + ':' + hand;
  function record(key, ex, hand, r) {
    const t = tech(); t[key] = t[key] || {};
    const c = t[key][cellKey(ex, hand)] = t[key][cellKey(ex, hand)] || { n: 0, best: 0 };
    c.n++; c.last = U.today();
    const ev = evenness(r.times);
    const acc = r.score != null ? r.score : 1;
    const q = Math.round((ev ? ev.even * 0.6 + acc * 100 * 0.4 : acc * 100));
    c.best = Math.max(c.best || 0, q);
    if (ev) { c.even = ev.even; c.bpm = Math.max(c.bpm || 0, ev.bpm); }
    U.saveProgress();
    if (SH.coach) SH.coach.skill('technique', q / 100, 4, key);
    return { ev, q, acc };
  }
  const ITEMS = EXS.flatMap((e) => e.hands.map((h) => cellKey(e.id, h)));
  function keyMastery(key) {
    const t = tech()[key] || {};
    const done = ITEMS.filter((k) => t[k] && t[k].best >= 70).length;
    return { done, total: ITEMS.length, pct: done / ITEMS.length };
  }
  // which key to practise next: least recently / least mastered, unlocked by level
  function keyOfTheDay(pool) {
    const keys = pool || MAJ.slice(0, 7).concat(['F', 'Bb', 'Eb', 'Am', 'Em', 'Dm']);
    const t = tech();
    const score = (k) => { const c = t[k] || {}; const lasts = Object.values(c).map((x) => x.last || '').sort(); const last = lasts[lasts.length - 1] || ''; return [keyMastery(k).pct, last]; };
    const sorted = keys.slice().sort((a, b) => { const A = score(a), B = score(b); return A[1] === B[1] ? A[0] - B[0] : A[1] < B[1] ? -1 : 1; });
    const day = Math.floor(Date.now() / 864e5);
    return sorted[0] || keys[day % keys.length];
  }

  // ---------------------------------------------------------------- page
  function page(root) {
    root.innerHTML = `<section class="band slim"><div class="wrap"><p class="crumb"><a href="#practice">Practice room</a></p><h1>Technique in all keys</h1>
        <p class="sub">Five exercises in every major and minor key. Each one measures not only right notes but how even your playing is — the secret of a beautiful touch.</p></div></section>
      <section class="wrap techtop">
        <div class="seg" id="tmode" role="group" aria-label="Major or minor"><button data-v="maj" aria-pressed="true">Major keys</button><button data-v="min" aria-pressed="false">Minor keys</button></div>
        <p class="muted small">Tap any square to practise it. A square turns gold at 70 points or more (accuracy and evenness together). Master a key by filling its row.</p>
      </section>
      <section class="wrap"><div class="techgrid"></div></section>
      <section class="wrap trainer techrun" hidden><div class="techhead"></div><div class="task tarea"></div><p class="technote muted"></p></section>
      <section class="wrap-wide"><div class="kbh techkb"></div></section>
      <section class="wrap cols2">
        <div class="prose"><h2>Hanon No. 1</h2><p>Charles-Louis Hanon's <i>The Virtuoso Pianist</i> (1873) has trained pianists' fingers for 150 years. Exercise 1 moves a five-note pattern up the keyboard one step at a time.</p>
          <div class="row"><button class="btn" data-hanon="R">Right hand</button><button class="btn" data-hanon="L">Left hand</button><button class="btn" data-hanon="both">Hands together</button></div></div>
        <div class="prose"><h2>How to practise technique</h2><ul>
          <li><b>Slow and even first.</b> Evenness is worth more than speed. Aim for 85 or more on the evenness meter, then go a little faster.</li>
          <li><b>Relaxed.</b> Shoulders down, wrists level, fingers curved. If anything aches, stop and shake the hands loose.</li>
          <li><b>Little and often.</b> Five minutes daily, one key each day, around the circle of fifths.</li>
          <li><b>Listen.</b> A scale should sound like a string of pearls: every note the same size and the same distance apart.</li></ul></div>
      </section>`;
    const kb = new SH.Keyboard(root.querySelector('.techkb'), { labels: SH.prefs.labels });
    let mode = 'maj', run = null;
    const grid = root.querySelector('.techgrid');
    const render = () => {
      const keys = mode === 'maj' ? MAJ : MIN;
      const t = tech();
      grid.innerHTML = `<table class="tgridtbl"><thead><tr><th>Key</th>${EXS.map((e) => `<th colspan="${e.hands.length}">${esc(e.short)}</th>`).join('')}<th>Mastery</th></tr>
        <tr class="sub"><th></th>${EXS.map((e) => e.hands.map((h) => `<th>${h === 'both' ? 'Both' : h}</th>`).join('')).join('')}<th></th></tr></thead>
        <tbody>${keys.map((k) => { const km = keyMastery(k); return `<tr><th>${esc(T.pretty(k.replace(/m$/, ' m')))}</th>${EXS.map((e) => e.hands.map((h) => { const c = (t[k] || {})[cellKey(e.id, h)]; return `<td><button class="tcell ${c ? (c.best >= 70 ? 'gold' : 'tried') : ''}" data-k="${k}" data-ex="${e.id}" data-h="${h}" aria-label="${esc(k)} ${esc(e.name)} ${HANDNAME[h]}${c ? ', best ' + c.best : ''}">${c ? c.best : ''}</button></td>`; }).join('')).join('')}<td><span class="meter"><i style="width:${km.pct * 100}%"></i></span>${km.done === km.total ? ' ' + U.icon.star : ''}</td></tr>`; }).join('')}</tbody></table>`;
    };
    const runArea = root.querySelector('.techrun');
    function start(key, ex, hand) {
      if (run) run.destroy();
      const b = build(key, ex, hand);
      runArea.hidden = false;
      root.querySelector('.techhead').innerHTML = `<h2>${ex === 'hanon' ? 'Hanon No. 1' : esc(T.pretty(key.replace(/m$/, ' minor')) + ' · ' + EXS.find((e) => e.id === ex).name)} <span class="muted">· ${HANDNAME[hand]}</span></h2>`;
      root.querySelector('.technote').textContent = b.note;
      const area = root.querySelector('.tarea'); area.innerHTML = '';
      const host = document.createElement('div'); area.appendChild(host);
      const ctx = { host, kb, say: (t) => SH.voice.say(t), hint: (t) => U.toast(t), ready: Promise.resolve(), step: {}, uid: Date.now(),
        done: (r) => {
          const res = ex === 'hanon' ? { ev: evenness(r.times), q: 0 } : record(key, ex, hand, r);
          const ev = res.ev;
          const msg = ev && b.kind === 'line' ? `Evenness ${ev.even} — ${ev.even >= 90 ? 'like a string of pearls!' : ev.even >= 80 ? 'very steady.' : ev.even >= 65 ? 'getting steadier; try once more a little slower.' : 'uneven; slow down and listen to every note.'} About ${ev.bpm} notes a minute.` : 'Clean and together.';
          host.insertAdjacentHTML('beforeend', `<div class="result"><b>${r.errors ? r.errors + ' slip' + (r.errors > 1 ? 's' : '') + '. ' : 'No wrong notes. '}${esc(msg)}</b><button class="btn primary" data-a="again">${U.icon.again} Again</button></div>`);
          SH.voice.say(r.errors ? 'Good. ' + msg : 'Well done. ' + msg);
          U.addTalents(2);
          render();
        } };
      run = SH.tasks.run(b.task, ctx);
      host.addEventListener('click', (e) => { if (e.target.closest('[data-a="again"]')) start(key, ex, hand); });
      runArea.scrollIntoView({ behavior: U.reduced() ? 'auto' : 'smooth', block: 'start' });
      kb.setLabels(SH.prefs.labels, { tonicPc: tonicPc(key), key });
    }
    root.addEventListener('click', (e) => {
      const c = e.target.closest('.tcell'); if (c) { SH.audio.unlock(); start(c.dataset.k, c.dataset.ex, c.dataset.h); return; }
      const h = e.target.closest('[data-hanon]'); if (h) { SH.audio.unlock(); start('C', 'hanon', h.dataset.hanon); return; }
      const m = e.target.closest('#tmode button'); if (m) { mode = m.dataset.v; root.querySelectorAll('#tmode button').forEach((x) => x.setAttribute('aria-pressed', String(x === m))); render(); }
    });
    render();
    return () => { if (run) run.destroy(); kb.destroy(); };
  }

  SH.technique = { MAJ, MIN, EXS, build, record, evenness, keyMastery, keyOfTheDay, page };
})();
