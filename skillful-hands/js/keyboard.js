/* Skillful Hands — the 61-key keyboard (C2–C7): touch/mouse play with glissando, coloured hands,
   finger-number badges, key labels in letters / solfège / sargam / numbers / safed-kali, and a scroll map on small screens. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T;
  // black-key offsets inside the gap (fraction of a white key) — real pianos are not symmetric
  const BOFF = { 1: -0.12, 3: 0.12, 6: -0.15, 8: 0, 10: 0.15 };

  class Keyboard {
    constructor(host, opts = {}) {
      this.host = host;
      this.o = Object.assign({ lo: T.LOW, hi: T.HIGH, labels: 'none', minWhite: 26, interactive: true, tonicPc: 0, key: 'C', mark: true, roll: false }, opts);
      this.keys = new Map();
      this.pointers = new Map();
      this.targets = new Map();
      this.build();
      this.offOn = SH.input.on('on', (m, v, src) => this.light(m, true));
      this.offOff = SH.input.on('off', (m) => this.light(m, false));
    }
    destroy() { this.offOn(); this.offOff(); if (this.ro) this.ro.disconnect(); this.host.innerHTML = ''; }
    whites() { const w = []; for (let m = this.o.lo; m <= this.o.hi; m++) if (!T.isBlack(m)) w.push(m); return w; }
    build() {
      const whites = this.whites(), W = 100 / whites.length;
      this.W = W; this.nWhite = whites.length;
      let html = '';
      whites.forEach((m, i) => {
        html += `<div class="k w${m === 60 && this.o.mark ? ' mid' : ''}" data-m="${m}" style="left:${i * W}%;width:${W}%"><span class="fg"></span><span class="lab"></span></div>`;
      });
      for (let m = this.o.lo; m <= this.o.hi; m++) {
        if (!T.isBlack(m)) continue;
        const i = whites.indexOf(m - 1) + 1, bw = W * 0.6;
        const left = i * W - bw / 2 + (BOFF[T.pcOf(m)] || 0) * W;
        html += `<div class="k b" data-m="${m}" style="left:${left}%;width:${bw}%"><span class="fg"></span><span class="lab"></span></div>`;
      }
      this.host.classList.add('kbhost');
      this.host.innerHTML = `<div class="kbmap" hidden><div class="kbwin"></div></div><div class="kbscroll"><div class="kb">${this.o.roll ? '<canvas class="roll"></canvas>' : ''}<div class="keys">${html}</div></div></div>`;
      this.scroller = this.host.querySelector('.kbscroll');
      this.kb = this.host.querySelector('.kb');
      this.keysEl = this.host.querySelector('.keys');
      this.map = this.host.querySelector('.kbmap');
      this.win = this.host.querySelector('.kbwin');
      this.canvas = this.host.querySelector('canvas.roll');
      this.host.querySelectorAll('.k').forEach((el) => this.keys.set(+el.dataset.m, el));
      this.layout();
      this.ro = new ResizeObserver(() => this.layout());
      this.ro.observe(this.host);
      this.scroller.addEventListener('scroll', () => this.syncMap(), { passive: true });
      this.bindMap();
      if (this.o.interactive) this.bindPointer();
      this.setLabels(this.o.labels);
    }
    layout() {
      const avail = this.host.clientWidth || 600;
      const need = this.nWhite * this.o.minWhite;
      const width = Math.max(avail, need);
      this.kb.style.width = width + 'px';
      this.map.hidden = width <= avail + 2;
      this.syncMap();
      if (this.onLayout) this.onLayout();
    }
    syncMap() {
      if (this.map.hidden) return;
      const sw = this.scroller.scrollWidth, cw = this.scroller.clientWidth;
      this.win.style.left = (this.scroller.scrollLeft / sw) * 100 + '%';
      this.win.style.width = (cw / sw) * 100 + '%';
    }
    bindMap() {
      let drag = false;
      const go = (e) => {
        const r = this.map.getBoundingClientRect();
        const f = (e.clientX - r.left) / r.width;
        this.scroller.scrollLeft = f * this.scroller.scrollWidth - this.scroller.clientWidth / 2;
      };
      this.map.addEventListener('pointerdown', (e) => { drag = true; this.map.setPointerCapture(e.pointerId); go(e); });
      this.map.addEventListener('pointermove', (e) => { if (drag) go(e); });
      this.map.addEventListener('pointerup', () => (drag = false));
    }
    // scroll so that [lo, hi] is visible (centred)
    center(lo, hi = lo) {
      if (this.map.hidden) return;
      const a = this.keys.get(T.isBlack(lo) ? lo - 1 : lo), b = this.keys.get(T.isBlack(hi) ? hi + 1 : hi) || a;
      if (!a) return;
      const mid = (a.offsetLeft + b.offsetLeft + b.offsetWidth) / 2;
      this.scroller.scrollTo({ left: mid - this.scroller.clientWidth / 2, behavior: SH.ui.reduced() ? 'auto' : 'smooth' });
    }
    keyX(midi) { const el = this.keys.get(midi); return el ? { x: el.offsetLeft, w: el.offsetWidth, black: T.isBlack(midi) } : null; }
    bindPointer() {
      const keyAt = (x, y) => { const el = document.elementFromPoint(x, y); const k = el && el.closest && el.closest('.k'); return k && this.keysEl.contains(k) ? +k.dataset.m : null; };
      const velFrom = (e, m) => {
        const el = this.keys.get(m); if (!el) return 90;
        const r = el.getBoundingClientRect();
        const depth = U.clamp((e.clientY - r.top) / r.height, 0, 1);
        return Math.round(60 + depth * 50); // nearer the front of the key = louder, as on a real key
      };
      const U = SH.ui;
      this.keysEl.addEventListener('pointerdown', (e) => {
        const m = keyAt(e.clientX, e.clientY); if (m == null) return;
        e.preventDefault();
        try { this.keysEl.setPointerCapture(e.pointerId); } catch (_) {}
        this.pointers.set(e.pointerId, m);
        SH.input.noteOn(m, velFrom(e, m), 'screen');
      });
      this.keysEl.addEventListener('pointermove', (e) => {
        if (!this.pointers.has(e.pointerId)) return;
        const m = keyAt(e.clientX, e.clientY), old = this.pointers.get(e.pointerId);
        if (m == null || m === old) return;
        SH.input.noteOff(old, 'screen');
        this.pointers.set(e.pointerId, m);
        SH.input.noteOn(m, 80, 'screen');
      });
      const up = (e) => { const m = this.pointers.get(e.pointerId); if (m == null) return; this.pointers.delete(e.pointerId); SH.input.noteOff(m, 'screen'); };
      this.keysEl.addEventListener('pointerup', up);
      this.keysEl.addEventListener('pointercancel', up);
      this.keysEl.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    setLabels(mode, opts = {}) {
      this.o.labels = mode;
      if (opts.tonicPc != null) this.o.tonicPc = opts.tonicPc;
      if (opts.key) this.o.key = opts.key;
      this.keys.forEach((el, m) => {
        let t = '';
        if (mode === 'safed') t = T.SAFED_KALI[T.pcOf(m)].replace('Safed ', 'S').replace('Kali ', 'K');
        else if (mode === 'pc') t = '';
        else if (mode && mode !== 'none' && mode !== 'finger') t = T.keyLabel(m, mode, { tonicPc: this.o.tonicPc, key: this.o.key });
        if (mode === 'letter' && T.isBlack(m)) t = '';
        if (mode === 'cs' && T.pcOf(m) === 0) t = 'C' + (Math.floor(m / 12) - 1);
        el.querySelector('.lab').textContent = t;
      });
      this.keysEl.dataset.labels = mode;
    }
    light(m, on, hand) {
      const el = this.keys.get(m); if (!el) return;
      el.classList.toggle('on', on);
      if (on && hand) el.dataset.hand = hand; else if (!on && !this.targets.has(m)) delete el.dataset.hand;
    }
    // show targets: [{midi, finger, hand, cls}] — finger badges appear above the key
    show(list = [], opts = {}) {
      this.clear();
      list.forEach((t) => {
        const el = this.keys.get(t.midi); if (!el) return;
        el.classList.add(t.cls || 'target');
        if (t.hand) el.dataset.hand = t.hand;
        if (t.finger) { const fg = el.querySelector('.fg'); fg.textContent = t.finger; fg.classList.add('show'); }
        this.targets.set(t.midi, t);
      });
      if (opts.center !== false && list.length) {
        const ms = list.map((t) => t.midi);
        this.center(Math.min(...ms), Math.max(...ms));
      }
    }
    // a soft "ghost hand" — the five fingers resting over their keys
    ghost(pos, hand) {
      this.clearGhost();
      if (!pos) return;
      Object.entries(pos).forEach(([f, m]) => {
        const el = this.keys.get(m); if (!el) return;
        el.classList.add('ghost'); el.dataset.hand = el.dataset.hand || hand;
        const fg = el.querySelector('.fg');
        if (!fg.classList.contains('show')) { fg.textContent = f; fg.classList.add('soft'); }
      });
    }
    clearGhost() { this.keys.forEach((el) => { if (el.classList.contains('ghost')) { el.classList.remove('ghost'); const fg = el.querySelector('.fg'); if (fg.classList.contains('soft')) { fg.classList.remove('soft'); fg.textContent = ''; } } }); }
    clear() {
      this.targets.clear();
      this.keys.forEach((el) => {
        el.classList.remove('target', 'next', 'later', 'good', 'bad', 'ghost', 'hint');
        delete el.dataset.hand;
        const fg = el.querySelector('.fg'); fg.textContent = ''; fg.className = 'fg';
      });
    }
    flash(m, cls = 'good', ms = 380) {
      const el = this.keys.get(m); if (!el) return;
      el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms);
    }
    // light keys without sound (used when Teacher Asaph plays)
    demo(m, dur = 0.4, hand) { this.light(m, true, hand); setTimeout(() => { if (!SH.input.held.has(m)) this.light(m, false); }, dur * 1000); }
  }
  SH.Keyboard = Keyboard;
})();
