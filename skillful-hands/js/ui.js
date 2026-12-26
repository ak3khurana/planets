/* Skillful Hands — small UI helpers, saved progress, dialogs and toasts. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const U = {};

  U.$ = (sel, root = document) => root.querySelector(sel);
  U.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  U.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  U.pick = (a) => a[Math.floor(Math.random() * a.length)];
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  U.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  U.reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- storage (may be unavailable inside sandboxed frames) ----
  U.load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  U.save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // ---- progress model ----
  const P = U.load('sh.progress', null) || {};
  const blank = { done: {}, step: {}, checks: {}, talents: 0, journal: [], songs: {}, last: null, days: {}, name: '', mine: [], badges: {} };
  Object.keys(blank).forEach((k) => { if (P[k] == null) P[k] = blank[k]; });
  SH.progress = P;
  U.saveProgress = () => { U.save('sh.progress', P); document.dispatchEvent(new CustomEvent('sh:progress')); };
  U.addTalents = (n, why) => {
    P.talents += n;
    P.days[U.today()] = (P.days[U.today()] || 0) + 0; // mark the day as active
    U.saveProgress();
    if (why) U.toast('+' + n + ' talents · ' + why);
  };
  U.markActive = (minutes = 0) => { const d = U.today(); P.days[d] = (P.days[d] || 0) + minutes; U.saveProgress(); };
  U.streak = () => {
    let n = 0; const d = new Date();
    for (;;) {
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (P.days[k] != null) { n++; d.setDate(d.getDate() - 1); } else break;
    }
    return n;
  };

  // ---- curriculum lookups ----
  U.levels = () => (SH.levels || []).slice().sort((a, b) => a.level - b.level);
  U.lesson = (id) => { for (const L of SH.levels) for (const l of L.lessons) if (l.id === id) return { level: L, lesson: l }; return null; };
  U.allLessons = () => U.levels().flatMap((L) => L.lessons.map((l) => ({ level: L, lesson: l })));
  U.nextLesson = () => { const all = U.allLessons(); return all.find((x) => !P.done[x.lesson.id]) || all[all.length - 1]; };
  U.song = (id) => SH.songs.find((s) => s.id === id) || (P.mine || []).find((s) => s.id === id);
  U.allSongs = () => SH.songs.concat(P.mine || []);

  // ---- toasts ----
  let toastBox;
  U.toast = (text, kind = '') => {
    if (!toastBox) { toastBox = U.el('<div class="toasts" role="status" aria-live="polite"></div>'); document.body.appendChild(toastBox); }
    const t = U.el('<div class="toast ' + kind + '"></div>');
    t.textContent = text;
    toastBox.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3100);
  };

  // ---- dialog (built into the page; no alert/confirm) ----
  U.dialog = function (title, bodyHtml, buttons = [{ label: 'Close', value: null }]) {
    return new Promise((resolve) => {
      const d = U.el(`<div class="modal" role="dialog" aria-modal="true" aria-label="${U.esc(title)}">
        <div class="card"><h2>${U.esc(title)}</h2><div class="mbody">${bodyHtml}</div>
        <div class="row end">${buttons.map((b, i) => `<button class="btn ${b.primary ? 'primary' : ''}" data-i="${i}">${U.esc(b.label)}</button>`).join('')}</div></div></div>`);
      const close = (v) => { d.remove(); resolve(v); };
      d.addEventListener('click', (e) => { if (e.target === d) close(null); const b = e.target.closest('[data-i]'); if (b) close(buttons[+b.dataset.i].value); });
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(null); });
      document.body.appendChild(d);
      const f = d.querySelector('.btn.primary') || d.querySelector('.btn');
      if (f) f.focus();
    });
  };

  // ---- downloads (artifact capability; plain link when run locally) ----
  U.download = async (filename, data, type = 'text/plain') => {
    try {
      if (window.claude && window.claude.use) {
        const dl = await Promise.race([window.claude.use('downloads'), U.sleep(4000).then(() => null)]);
        if (dl) { await dl.save({ filename, data }); return true; }
      }
    } catch (e) { U.toast('Download was not saved.'); return false; }
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], { type }));
      a.download = filename; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return true;
    } catch (e) { U.toast('Downloads are not available here.'); return false; }
  };

  // small inline icons (stroke SVG)
  const I = (p, extra = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${p}</svg>`;
  U.icon = {
    play: I('<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>'),
    pause: I('<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>'),
    stop: I('<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor" stroke="none"/>'),
    back: I('<path d="M15 5l-7 7 7 7"/>'),
    next: I('<path d="M9 5l7 7-7 7"/>'),
    again: I('<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>'),
    speaker: I('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
    mute: I('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 5M22 9l-5 5"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
    book: I('<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/>'),
    home: I('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    path: I('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>'),
    note: I('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
    ear: I('<path d="M7 9a5 5 0 0 1 10 0c0 4-4 4-4 8a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/>'),
    tools: I('<path d="M4 20l7-7M14 4a4 4 0 0 0 4 6l2 2-4 4-2-2a4 4 0 0 0-6-4"/>'),
    check: I('<path d="M5 12l5 5 9-10"/>'),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    metro: I('<path d="M8 21h8l-3-17h-2z"/><path d="M12 15l6-8"/>'),
    loop: I('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
    heart: I('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'),
    midi: I('<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 7v5M11 7v5M15 7v5"/>'),
    star: I('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    hand: I('<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5a1.5 1.5 0 0 1 3 0v8M8 13l-1.5-2a1.6 1.6 0 0 0-2.6 1.8L8 19a5 5 0 0 0 4 2h1a5 5 0 0 0 5-5v-3"/>')
  };

  // Teacher Asaph's mark: a small lyre, drawn
  U.lyre = (size = 44) => `<svg class="lyre" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="23" fill="var(--wine)"/>
    <path d="M14 13c-3 6 0 13 4 17v6h12v-6c4-4 7-11 4-17" fill="none" stroke="var(--gold)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M15 17h18" stroke="var(--gold)" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M20 17v18M24 17v18M28 17v18" stroke="#fff" stroke-width="1.2" opacity=".9"/>
    <path d="M17 38h14" stroke="var(--gold)" stroke-width="2.6" stroke-linecap="round"/></svg>`;

  SH.ui = U;
})();
