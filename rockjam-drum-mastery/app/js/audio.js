/* Audio engine: synthesised drum kit (no samples), metronome clicks,
   and a look-ahead transport shared by the groove player, metronome,
   rudiment trainer and timing lab.                                      */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});

  /* ---------- tiny DSP helpers (run once, results cached) ---------- */
  function biquad(buf, type, f, q, sr) {
    const w = (2 * Math.PI * f) / sr, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q);
    let b0, b1, b2;
    if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
    else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
    else { b0 = a; b1 = 0; b2 = -a; } // band-pass
    const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < buf.length; i++) {
      const x = buf[i];
      const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      buf[i] = y;
    }
    return buf;
  }
  function norm(buf, peak) {
    let m = 0;
    for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
    if (m > 0) for (let i = 0; i < buf.length; i++) buf[i] *= peak / m;
    return buf;
  }
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;

  const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];
  function metallic(n, sr, mul) {
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let v = 0;
      for (const f of METAL) v += Math.sin(2 * Math.PI * f * mul * t) > 0 ? 1 : -1;
      out[i] = v / 6 * 0.6 + rnd() * 0.4;
    }
    return out;
  }

  const SYN = {
    BD(sr) {
      const n = Math.floor(sr * 0.55), b = new Float32Array(n);
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const f = 46 + 120 * Math.exp(-t * 30);
        ph += (2 * Math.PI * f) / sr;
        b[i] = Math.tanh(1.6 * Math.sin(ph) * Math.exp(-t * 6.5)) + rnd() * Math.exp(-t * 260) * 0.35;
      }
      return norm(b, 0.95);
    },
    SN(sr) {
      const n = Math.floor(sr * 0.4), body = new Float32Array(n), nz = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        body[i] = Math.sin(2 * Math.PI * 186 * t) * Math.exp(-t * 24) * 0.7 + Math.sin(2 * Math.PI * 334 * t) * Math.exp(-t * 32) * 0.35;
        nz[i] = rnd() * Math.exp(-t * 15);
      }
      biquad(nz, 'hp', 1400, 0.7, sr);
      biquad(nz, 'lp', 9000, 0.7, sr);
      for (let i = 0; i < n; i++) body[i] = body[i] + nz[i] * 1.1;
      return norm(body, 0.9);
    },
    HH(sr) {
      const n = Math.floor(sr * 0.14), b = metallic(n, sr, 2.2);
      biquad(b, 'hp', 7000, 0.8, sr);
      for (let i = 0; i < n; i++) b[i] *= Math.exp(-(i / sr) * 55);
      return norm(b, 0.55);
    },
    HO(sr) {
      const n = Math.floor(sr * 0.9), b = metallic(n, sr, 2.2);
      biquad(b, 'hp', 6500, 0.8, sr);
      for (let i = 0; i < n; i++) b[i] *= Math.exp(-(i / sr) * 5.2);
      return norm(b, 0.5);
    },
    HP(sr) {
      const n = Math.floor(sr * 0.09), b = metallic(n, sr, 2.0);
      biquad(b, 'hp', 5500, 0.9, sr);
      for (let i = 0; i < n; i++) { const t = i / sr; b[i] = b[i] * Math.exp(-t * 70) * (t < 0.004 ? t / 0.004 : 1); }
      return norm(b, 0.4);
    },
    CR(sr) {
      const n = Math.floor(sr * 2.4), b = metallic(n, sr, 3.1), nz = new Float32Array(n);
      for (let i = 0; i < n; i++) nz[i] = rnd();
      biquad(nz, 'hp', 4200, 0.6, sr);
      biquad(b, 'hp', 3500, 0.6, sr);
      for (let i = 0; i < n; i++) { const t = i / sr; b[i] = (b[i] * 0.5 + nz[i] * 0.8) * (Math.exp(-t * 1.9) * 0.85 + Math.exp(-t * 18) * 0.5); }
      return norm(b, 0.6);
    },
    T1(sr) { return tom(sr, 215, 160); },
    T2(sr) { return tom(sr, 128, 92); },
    CLK_HI(sr) { return blip(sr, 1760, 0.03); },
    CLK_MID(sr) { return blip(sr, 1245, 0.025); },
    CLK_LO(sr) { return blip(sr, 932, 0.02); },
    STICK(sr) {
      const n = Math.floor(sr * 0.06), b = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr; b[i] = (Math.sin(2 * Math.PI * 2500 * t) * 0.5 + rnd() * 0.5) * Math.exp(-t * 90); }
      biquad(b, 'bp', 2400, 2, sr);
      return norm(b, 0.7);
    },
  };
  function tom(sr, f0, f1) {
    const n = Math.floor(sr * 0.75), b = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const f = f1 + (f0 - f1) * Math.exp(-t * 9);
      ph += (2 * Math.PI * f) / sr;
      b[i] = Math.sin(ph) * Math.exp(-t * 7) + rnd() * Math.exp(-t * 90) * 0.25;
    }
    return norm(b, 0.9);
  }
  function blip(sr, f, len) {
    const n = Math.floor(sr * len), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / sr; b[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * (4 / len)) * Math.min(1, t * 2000); }
    return norm(b, 0.8);
  }

  const GAIN = { BD: 1, SN: 0.85, HH: 0.6, HO: 0.55, HP: 0.55, CR: 0.6, T1: 0.85, T2: 0.9, CLK_HI: 0.55, CLK_MID: 0.45, CLK_LO: 0.32, STICK: 0.6 };
  const PAN = { HH: -0.25, HO: -0.25, HP: -0.2, CR: -0.35, T1: 0.2, T2: 0.35, SN: 0, BD: 0 };

  class Engine {
    constructor() { this.ctx = null; this.bufs = {}; this.openHat = null; this.volume = 0.9; this.clickVol = 0.9; this.kitVol = 0.9; }
    ensure() {
      if (!this.ctx) {
        const AC = G.AudioContext || G.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC({ latencyHint: 'interactive' });
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -10; comp.ratio.value = 3;
        this.master.connect(comp).connect(this.ctx.destination);
        const sr = this.ctx.sampleRate;
        for (const k in SYN) {
          const data = SYN[k](sr);
          const ab = this.ctx.createBuffer(1, data.length, sr);
          ab.getChannelData(0).set(data);
          this.bufs[k] = ab;
        }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    }
    now() { return this.ctx ? this.ctx.currentTime : 0; }
    setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }
    play(inst, when, vel, pan) {
      const ctx = this.ensure();
      if (!ctx) return;
      const buf = this.bufs[inst];
      if (!buf) return;
      when = Math.max(when || 0, ctx.currentTime);
      vel = vel == null ? 0.8 : vel;
      // hi-hat choke: a closed hat or the foot cuts a ringing open hat
      if ((inst === 'HH' || inst === 'HP') && this.openHat) {
        try { this.openHat.g.gain.setTargetAtTime(0, when, 0.012); } catch (e) { /* ignore */ }
        this.openHat = null;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      const isClick = inst.startsWith('CLK') || inst === 'STICK';
      g.gain.value = Math.pow(vel, 1.4) * (GAIN[inst] || 0.7) * (isClick ? this.clickVol : this.kitVol);
      let node = src.connect(g);
      const p = pan != null ? pan : PAN[inst] || 0;
      if (ctx.createStereoPanner && p) {
        const sp = ctx.createStereoPanner();
        sp.pan.value = p;
        node = node.connect(sp);
      }
      node.connect(this.master);
      src.start(when);
      if (inst === 'HO') this.openHat = { src, g };
      return src;
    }
  }
  DM.engine = new Engine();

  /* ---------- Transport: look-ahead scheduler ----------
     tick(stepIndex, time, stepDur) is called for every step slightly ahead
     of time; visual callbacks are queued and fired on animation frames. */
  class Transport {
    constructor(engine) { this.e = engine; this.timer = null; this.visual = []; this.raf = null; }
    start(opts) {
      const ctx = this.e.ensure();
      if (!ctx) return false;
      this.stop();
      this.opts = opts;
      this.step = 0;
      this.next = ctx.currentTime + 0.08;
      this.running = true;
      const look = 0.12;
      const loop = () => {
        if (!this.running) return;
        while (this.next < ctx.currentTime + look) {
          const dur = this.opts.stepDur(this.step);
          const r = this.opts.tick(this.step, this.next, dur);
          if (this.opts.onVisual) this.visual.push({ t: this.next, step: this.step, info: r });
          this.next += dur;
          this.step++;
          if (this.opts.length && this.step >= this.opts.length) { this.endAt = this.next; this.running = false; break; }
        }
      };
      this.timer = setInterval(loop, 20);
      loop();
      const draw = () => {
        const now = ctx.currentTime - (ctx.outputLatency || 0);
        while (this.visual.length && this.visual[0].t <= now) {
          const v = this.visual.shift();
          this.opts.onVisual && this.opts.onVisual(v.step, v.info);
        }
        if (this.running || this.visual.length) this.raf = requestAnimationFrame(draw);
        else if (this.opts.onEnd) this.opts.onEnd();
      };
      this.raf = requestAnimationFrame(draw);
      return true;
    }
    stop() {
      this.running = false;
      clearInterval(this.timer);
      cancelAnimationFrame(this.raf);
      this.visual = [];
    }
  }
  DM.Transport = Transport;
})(typeof window !== 'undefined' ? window : globalThis);
