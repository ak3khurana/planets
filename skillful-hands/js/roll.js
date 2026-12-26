/* Skillful Hands — falling-notes view drawn on a canvas that scrolls with the keyboard.
   Notes fall onto the keys; blue = right hand, orange = left hand; the finger number rides on each note. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });

  class Roll {
    constructor(keyboard, opts = {}) {
      this.kb = keyboard;
      this.c = keyboard.canvas;
      this.o = Object.assign({ beatsVisible: 6, showFingers: true, showNames: false, key: 'C' }, opts);
      this.notes = [];
      this.beat = 0;
      this.hit = new Set();
      this.active = new Set();
      this.bars = [];
      this.raf = 0;
      this.dirty = true;
      keyboard.onLayout = () => { this.size(); this.draw(); };
      this.mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
      this.onTheme = () => { this.resolveColors(); this.dirty = true; };
      if (this.mq && this.mq.addEventListener) this.mq.addEventListener('change', this.onTheme);
      this.themeObs = new MutationObserver(this.onTheme);
      this.themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      this.size();
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
    }
    destroy() { cancelAnimationFrame(this.raf); this.kb.onLayout = null; if (this.mq && this.mq.removeEventListener) this.mq.removeEventListener('change', this.onTheme); this.themeObs.disconnect(); }
    size() {
      const r = this.c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = r.width; this.h = r.height;
      this.c.width = Math.max(1, Math.round(r.width * dpr)); this.c.height = Math.max(1, Math.round(r.height * dpr));
      this.ctx = this.c.getContext('2d');
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.geo = new Map();
      for (let m = SH.T.LOW; m <= SH.T.HIGH; m++) { const g = this.kb.keyX(m); if (g) this.geo.set(m, g); }
      this.resolveColors();
      this.dirty = true;
    }
    // canvas cannot read CSS light-dark() values: resolve them through a probe element
    resolveColors() {
      const probe = document.createElement('i');
      probe.style.display = 'none';
      this.kb.host.appendChild(probe);
      this.colors = {};
      ['--rh', '--lh', '--line', '--ink', '--rollbg', '--gold'].forEach((v) => { probe.style.color = `var(${v})`; this.colors[v] = getComputedStyle(probe).color; });
      probe.remove();
    }
    setNotes(notes, bars = []) { this.notes = notes; this.bars = bars; this.hit.clear(); this.dirty = true; }
    // getBeat: function returning the current position in beats (quarter notes)
    follow(getBeat) { this.getBeat = getBeat; }
    loop() {
      this.raf = requestAnimationFrame(this.loop);
      if (this.getBeat) { const b = this.getBeat(); if (b !== this.beat) { this.beat = b; this.dirty = true; } }
      if (this.dirty) this.draw();
    }
    draw() {
      this.dirty = false;
      const ctx = this.ctx; if (!ctx) return;
      const col = (v, d) => this.colors[v] || d;
      const rh = col('--rh', '#1f6feb'), lh = col('--lh', '#e0712c'), line = col('--line', '#ddd'), ink = col('--ink', '#222'), bg = col('--rollbg', '#faf8f9');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, this.w, this.h);
      const ppb = this.h / this.o.beatsVisible; // pixels per beat
      const yOf = (t) => this.h - (t - this.beat) * ppb;
      // octave guide lines at each C
      ctx.fillStyle = line;
      for (let m = 36; m <= 96; m += 12) { const g = this.geo.get(m); if (g) ctx.fillRect(Math.round(g.x) - 0.5, 0, 1, this.h); }
      // bar lines
      ctx.strokeStyle = line; ctx.lineWidth = 1;
      this.bars.forEach((b) => { const y = yOf(b); if (y >= 0 && y <= this.h) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(this.w, y + 0.5); ctx.stroke(); } });
      // notes
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const top = this.beat + this.o.beatsVisible + 0.5;
      for (const n of this.notes) {
        if (n.t > top || n.t + n.d < this.beat - 0.5) continue;
        const g = this.geo.get(n.midi); if (!g) continue;
        const y1 = yOf(n.t), y0 = yOf(n.t + n.d);
        const pad = g.black ? 1 : 3;
        const x = g.x + pad, w = g.w - pad * 2, hgt = Math.max(6, y1 - y0 - 2);
        const c = n.hand === 'L' ? lh : rh;
        const done = this.hit.has(n);
        const auto = n.auto;
        ctx.globalAlpha = done ? 0.35 : auto ? 0.45 : 1;
        ctx.fillStyle = c;
        roundRect(ctx, x, y0 + 1, w, hgt, Math.min(6, w / 3));
        ctx.fill();
        if (this.active.has(n)) { ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.globalAlpha = 1;
        if (this.o.showFingers && n.finger && hgt > 14 && w > 10 && !auto) {
          ctx.fillStyle = '#fff';
          ctx.font = '600 ' + Math.min(14, w * 0.7) + 'px Inter, system-ui, sans-serif';
          ctx.fillText(String(n.finger), x + w / 2, y1 - 10);
        }
      }
      // hit line
      ctx.fillStyle = col('--gold', '#b8860b');
      ctx.fillRect(0, this.h - 2, this.w, 2);
    }
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  SH.Roll = Roll;
})();
