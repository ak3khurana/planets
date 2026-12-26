/* Skillful Hands — audio engine: sampled grand piano, organ / harmonium / strings / e-piano voices,
   reverb, metronome click, tabla / dhol / drum-kit synthesis and a look-ahead scheduler. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const A = {};
  let ctx = null, master, comp, dry, wet, conv, voiceBus, percBus;
  const buffers = {}; // midi -> AudioBuffer
  let sampleMidis = [];
  let sustain = false;
  const active = new Map(); // midi -> [voice]
  const sustained = new Set();
  A.voice = 'piano';
  A.volume = 0.8;
  A.ready = false;
  A.loaded = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain(); master.gain.value = A.volume;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    dry = ctx.createGain(); dry.gain.value = 1;
    wet = ctx.createGain(); wet.gain.value = 0.22;
    conv = ctx.createConvolver(); conv.buffer = impulse(2.4, 2.8);
    voiceBus = ctx.createGain(); percBus = ctx.createGain(); percBus.gain.value = 0.9;
    voiceBus.connect(dry); voiceBus.connect(conv); conv.connect(wet);
    percBus.connect(dry);
    dry.connect(master); wet.connect(master); master.connect(comp); comp.connect(ctx.destination);
    loadSamples();
    return ctx;
  }
  A.ctx = () => ensure();
  A.now = () => (ctx ? ctx.currentTime : 0);

  // must be called from a user gesture
  A.unlock = function () {
    ensure();
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    A.ready = !!ctx;
    return A.ready;
  };

  function impulse(sec, decay) {
    const rate = ctx.sampleRate, len = Math.floor(rate * sec);
    const b = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // early reflections cluster then diffuse tail, like a small stone church
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < rate * 0.012 ? 0.2 : 1);
      }
    }
    return b;
  }

  let loadingSamples = false;
  function loadSamples() {
    const S = window.PIANO_SAMPLES;
    if (!S || loadingSamples) return;
    loadingSamples = true;
    const jobs = Object.entries(S).map(([name, b64]) => {
      const midi = SH.T.parseNote(name);
      const bin = atob(b64), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return new Promise((res) => {
        try {
          ctx.decodeAudioData(u8.buffer, (buf) => { buffers[midi] = buf; res(); }, () => res());
        } catch (e) { res(); }
      });
    });
    Promise.all(jobs).then(() => {
      sampleMidis = Object.keys(buffers).map(Number).sort((a, b) => a - b);
      A.loaded = sampleMidis.length > 0;
      document.dispatchEvent(new CustomEvent('sh:samples', { detail: { count: sampleMidis.length } }));
    });
  }

  // the sample file may arrive after the first touch: load it as soon as both exist
  window.addEventListener('load', () => { if (ctx) loadSamples(); });
  A.samplesReady = () => { if (ctx) loadSamples(); };

  const velGain = (v) => 0.06 + 0.94 * Math.pow(Math.max(1, Math.min(127, v)) / 127, 1.7);

  // ---- voices ---------------------------------------------------------------
  function pianoVoice(midi, vel, when) {
    let best = null, bd = 99;
    for (const m of sampleMidis) { const d = Math.abs(m - midi); if (d < bd) { bd = d; best = m; } }
    if (best == null) return synthPiano(midi, vel, when);
    const src = ctx.createBufferSource();
    src.buffer = buffers[best];
    src.playbackRate.value = Math.pow(2, (midi - best) / 12);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    const v = vel / 127;
    lp.frequency.value = 900 + Math.pow(v, 1.6) * 15000; lp.Q.value = 0.3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(velGain(vel) * 0.95, when + 0.004);
    src.connect(lp); lp.connect(g); g.connect(voiceBus);
    src.start(when);
    const rel = midi < 48 ? 0.32 : midi < 72 ? 0.22 : 0.14;
    return {
      stop(t) {
        t = Math.max(t, when + 0.02);
        g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, rel / 3);
        try { src.stop(t + rel * 3); } catch (e) {}
      }, kill(t) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.015); try { src.stop(t + 0.1); } catch (e) {} }
    };
  }
  function synthPiano(midi, vel, when) {
    const f = SH.T.freq(midi), g = ctx.createGain(), out = ctx.createGain();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200 + vel * 40;
    const oscs = [[1, 1], [2, 0.42], [3, 0.2], [4, 0.1], [5, 0.05]].map(([h, a]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * h * (1 + 0.0004 * h * h);
      const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(when); return o;
    });
    const dec = Math.max(0.6, 4.5 - (midi - 36) * 0.06);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(velGain(vel) * 0.45, when + 0.005);
    g.gain.setTargetAtTime(0, when + 0.01, dec / 4);
    lp.frequency.setTargetAtTime(500, when + 0.05, dec / 3);
    g.connect(lp); lp.connect(out); out.connect(voiceBus);
    return {
      stop(t) { t = Math.max(t, when + 0.02); out.gain.setTargetAtTime(0, t, 0.06); oscs.forEach((o) => { try { o.stop(t + 0.4); } catch (e) {} }); },
      kill(t) { out.gain.setTargetAtTime(0, t, 0.01); oscs.forEach((o) => { try { o.stop(t + 0.08); } catch (e) {} }); }
    };
  }
  function sustainVoice(kind, midi, vel, when) {
    const f = SH.T.freq(midi);
    const g = ctx.createGain(), out = ctx.createGain(), filt = ctx.createBiquadFilter();
    let parts, atk, rel, level;
    if (kind === 'organ') {
      // drawbars 8' 4' 2 2/3' 2' — a gentle church principal
      parts = [[1, 'sine', 0.8], [2, 'sine', 0.45], [3, 'sine', 0.18], [4, 'sine', 0.22], [0.5, 'sine', 0.25]]; atk = 0.03; rel = 0.09; level = 0.18;
      filt.type = 'lowpass'; filt.frequency.value = 6000;
    } else if (kind === 'harmonium') {
      // free-reed: two slightly detuned sawtooth reeds + bassoon-like lower reed, nasal band
      parts = [[1, 'sawtooth', 0.5, -5], [1, 'sawtooth', 0.5, 5], [0.5, 'square', 0.18, 0]]; atk = 0.05; rel = 0.12; level = 0.13;
      filt.type = 'lowpass'; filt.frequency.value = 2600; filt.Q.value = 1.2;
    } else if (kind === 'strings') {
      parts = [[1, 'sawtooth', 0.4, -8], [1, 'sawtooth', 0.4, 7], [2, 'sawtooth', 0.12, 3]]; atk = 0.28; rel = 0.7; level = 0.11;
      filt.type = 'lowpass'; filt.frequency.value = 1800; filt.Q.value = 0.5;
    } else { // epiano: soft FM bell
      const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
      car.frequency.value = f; mod.frequency.value = f * 7; mg.gain.value = f * 1.2 * (vel / 127);
      mg.gain.setTargetAtTime(f * 0.15, when, 0.25);
      mod.connect(mg); mg.connect(car.frequency); car.connect(g);
      g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(velGain(vel) * 0.35, when + 0.004);
      g.gain.setTargetAtTime(velGain(vel) * 0.08, when + 0.01, 0.9);
      g.connect(out); out.connect(voiceBus); car.start(when); mod.start(when);
      return {
        stop(t) { t = Math.max(t, when + 0.02); out.gain.setTargetAtTime(0, t, 0.08); [car, mod].forEach((o) => { try { o.stop(t + 0.5); } catch (e) {} }); },
        kill(t) { out.gain.setTargetAtTime(0, t, 0.01); [car, mod].forEach((o) => { try { o.stop(t + 0.08); } catch (e) {} }); }
      };
    }
    const oscs = parts.map(([h, type, a, cents = 0]) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * h; o.detune.value = cents;
      const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(when); return o;
    });
    if (kind === 'strings' || kind === 'harmonium') { // slow vibrato / bellows shimmer
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = kind === 'strings' ? 5.2 : 4; lg.gain.value = kind === 'strings' ? 6 : 2;
      lfo.connect(lg); oscs.forEach((o) => lg.connect(o.detune)); lfo.start(when); oscs.push(lfo);
    }
    const lvl = level * (kind === 'organ' ? 1 : 0.6 + 0.4 * vel / 127);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(lvl, when + atk);
    g.connect(filt); filt.connect(out); out.connect(voiceBus);
    return {
      stop(t) { t = Math.max(t, when + atk); out.gain.setTargetAtTime(0, t, rel / 3); oscs.forEach((o) => { try { o.stop(t + rel * 3 + 0.1); } catch (e) {} }); },
      kill(t) { out.gain.setTargetAtTime(0, t, 0.01); oscs.forEach((o) => { try { o.stop(t + 0.08); } catch (e) {} }); }
    };
  }
  function makeVoice(midi, vel, when, voice) {
    voice = voice || A.voice;
    if (voice === 'piano') return pianoVoice(midi, vel, when);
    return sustainVoice(voice, midi, vel, when);
  }

  // ---- public note API --------------------------------------------------------
  A.noteOn = function (midi, vel = 90, opt = {}) {
    if (!ensure()) return null;
    const when = opt.when ?? ctx.currentTime;
    const list = active.get(midi) || [];
    // re-striking a key damps the previous sound of that string (as on a real piano)
    list.forEach((v) => v.kill(when));
    sustained.delete(midi);
    const v = makeVoice(midi, vel, when, opt.voice);
    active.set(midi, [v]);
    return v;
  };
  A.noteOff = function (midi, opt = {}) {
    if (!ctx) return;
    const when = opt.when ?? ctx.currentTime;
    if (sustain && !opt.force) { sustained.add(midi); return; }
    const list = active.get(midi);
    if (list) list.forEach((v) => v.stop(when));
    active.delete(midi);
  };
  // fire-and-forget scheduled note (does not interfere with live keys)
  A.play = function (midi, dur, vel = 80, when, voice) {
    if (!ensure()) return;
    when = when ?? ctx.currentTime;
    const v = makeVoice(midi, vel, when, voice);
    if (v) v.stop(when + Math.max(0.05, dur));
    return v;
  };
  A.chord = function (midis, dur = 1.2, vel = 80, when, spread = 0) {
    when = when ?? A.now();
    midis.forEach((m, i) => A.play(m, dur, vel, when + i * spread));
  };
  A.setSustain = function (on) {
    sustain = !!on;
    if (!sustain && ctx) {
      const t = ctx.currentTime;
      sustained.forEach((m) => { const l = active.get(m); if (l) l.forEach((v) => v.stop(t)); active.delete(m); });
      sustained.clear();
    }
    document.dispatchEvent(new CustomEvent('sh:sustain', { detail: sustain }));
  };
  A.sustainOn = () => sustain;
  A.allOff = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    active.forEach((l) => l.forEach((v) => v.kill(t))); active.clear(); sustained.clear();
  };
  A.setVolume = (v) => { A.volume = v; if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02); };
  A.setReverb = (v) => { if (wet) wet.gain.setTargetAtTime(v, ctx.currentTime, 0.05); };

  // ---- percussion -------------------------------------------------------------
  function noiseBuf() {
    if (A._noise) return A._noise;
    const len = ctx.sampleRate * 1, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return (A._noise = b);
  }
  function tone(f, when, dur, vol, type = 'sine', f2, glide = 0.05, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, when);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, when + glide);
    g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    o.connect(g); g.connect(dest || percBus); o.start(when); o.stop(when + dur + 0.05);
  }
  function noise(when, dur, vol, ftype, freqv, q = 1) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf(); f.type = ftype; f.frequency.value = freqv; f.Q.value = q;
    g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    s.connect(f); f.connect(g); g.connect(percBus); s.start(when); s.stop(when + dur + 0.05);
  }
  A.click = function (when, level = 1) { // level 2 = downbeat, 1 = beat, 0.5 = subdivision
    if (!ensure()) return;
    when = when ?? ctx.currentTime;
    const f = level >= 2 ? 1760 : level >= 1 ? 1180 : 900;
    tone(f, when, 0.045, level >= 2 ? 0.5 : level >= 1 ? 0.32 : 0.14, 'triangle');
  };
  // tabla: dayan tuned near Sa (default C#4 area), bayan low
  A.tablaSa = 277;
  const T = {
    na: (t, v) => { const f = A.tablaSa; tone(f, t, 0.35, 0.32 * v); tone(f * 2.01, t, 0.22, 0.18 * v); tone(f * 3.02, t, 0.12, 0.1 * v); noise(t, 0.03, 0.25 * v, 'highpass', 3000); },
    tin: (t, v) => { const f = A.tablaSa; tone(f, t, 0.7, 0.3 * v); tone(f * 1.5, t, 0.3, 0.06 * v); noise(t, 0.02, 0.12 * v, 'highpass', 2500); },
    tun: (t, v) => { const f = A.tablaSa; tone(f, t, 0.9, 0.36 * v); tone(f * 2, t, 0.4, 0.06 * v); },
    ti: (t, v) => { noise(t, 0.05, 0.4 * v, 'bandpass', 1800, 2); tone(A.tablaSa * 1.2, t, 0.05, 0.1 * v); },
    te: (t, v) => { noise(t, 0.05, 0.32 * v, 'bandpass', 1400, 2); },
    ge: (t, v) => { tone(92, t, 0.75, 0.6 * v, 'sine', 118, 0.18); noise(t, 0.03, 0.12 * v, 'lowpass', 600); },
    ka: (t, v) => { noise(t, 0.06, 0.45 * v, 'lowpass', 500); tone(120, t, 0.05, 0.2 * v); }
  };
  const BOL = {
    dha: ['ge', 'na'], dhin: ['ge', 'tin'], dhi: ['ge', 'ti'], dhe: ['ge', 'te'], na: ['na'], ta: ['na'], tin: ['tin'], tun: ['tun'], tu: ['tun'],
    ti: ['ti'], te: ['te'], re: ['te'], ra: ['te'], ge: ['ge'], ghe: ['ge'], ga: ['ge'], ka: ['ka'], ke: ['ka'], kat: ['ka'], ki: ['ka']
  };
  A.bol = function (name, when, v = 1) {
    if (!ensure()) return;
    const parts = BOL[String(name).toLowerCase()];
    if (!parts) return;
    when = when ?? ctx.currentTime;
    parts.forEach((p) => T[p](when, v));
  };
  // dhol (bhangra): dagga = bass side, tilli = treble stick
  A.dhol = function (name, when, v = 1) {
    if (!ensure()) return;
    when = when ?? ctx.currentTime;
    if (name === 'dagga' || name === 'both') { tone(78, when, 0.42, 0.75 * v, 'sine', 52, 0.25); noise(when, 0.06, 0.3 * v, 'lowpass', 300); }
    if (name === 'tilli' || name === 'both') { noise(when, 0.07, 0.5 * v, 'bandpass', 2600, 1.5); tone(420, when, 0.05, 0.12 * v, 'triangle'); }
  };
  A.drum = function (name, when, v = 1) {
    if (!ensure()) return;
    when = when ?? ctx.currentTime;
    if (name === 'kick') tone(140, when, 0.32, 0.9 * v, 'sine', 45, 0.12);
    else if (name === 'snare') { noise(when, 0.16, 0.45 * v, 'highpass', 1500); tone(190, when, 0.08, 0.3 * v, 'triangle'); }
    else if (name === 'hat') noise(when, 0.04, 0.18 * v, 'highpass', 8000);
    else if (name === 'shaker') noise(when, 0.07, 0.1 * v, 'bandpass', 6000, 1);
    else if (name === 'rim') tone(1700, when, 0.03, 0.25 * v, 'square');
    else if (name === 'tamb') { noise(when, 0.12, 0.22 * v, 'bandpass', 9000, 0.8); }
  };

  // ---- look-ahead scheduler -----------------------------------------------------
  const tickers = new Set();
  let timer = null;
  A.LOOKAHEAD = 0.14;
  A.addTicker = function (fn) {
    tickers.add(fn);
    if (!timer) timer = setInterval(() => {
      if (!ctx) return;
      const horizon = ctx.currentTime + A.LOOKAHEAD;
      tickers.forEach((f) => { try { f(horizon, ctx.currentTime); } catch (e) { console.error(e); } });
    }, 25);
    return () => A.removeTicker(fn);
  };
  A.removeTicker = function (fn) {
    tickers.delete(fn);
    if (!tickers.size && timer) { clearInterval(timer); timer = null; }
  };

  // ---- rhythm patterns (metronome, taals, styles) ---------------------------------
  // each pattern: beats (counted pulses), sub (subdivisions per pulse), steps = array of sounds per subdivision
  A.STYLES = {
    keherwa: { name: 'Keherwa (8 beats)', family: 'taal', beats: 8, sub: 1, bols: ['dha', 'ge', 'na', 'ti', 'na', 'ka', 'dhi', 'na'], sam: 0, khali: 4, note: 'The most common rhythm of Hindi bhajans and North Indian church songs. Feels like two bars of four-four.' },
    dadra: { name: 'Dadra (6 beats)', family: 'taal', beats: 6, sub: 1, bols: ['dha', 'dhin', 'na', 'dha', 'tin', 'na'], sam: 0, khali: 3, note: 'A lilting six-beat cycle, like six-eight time. Very common in devotional and folk hymns.' },
    rupak: { name: 'Rupak (7 beats)', family: 'taal', beats: 7, sub: 1, bols: ['tin', 'tin', 'na', 'dhi', 'na', 'dhi', 'na'], sam: 0, khali: 0, note: 'Seven beats grouped 3 + 2 + 2. Unusually, the first beat (sam) is also the "empty" beat (khali).' },
    teentaal: { name: 'Teentaal (16 beats)', family: 'taal', beats: 16, sub: 1, bols: ['dha', 'dhin', 'dhin', 'dha', 'dha', 'dhin', 'dhin', 'dha', 'dha', 'tin', 'tin', 'ta', 'ta', 'dhin', 'dhin', 'dha'], sam: 0, khali: 8, note: 'The great sixteen-beat cycle of Hindustani music, grouped 4 + 4 + 4 + 4.' },
    bhajani: { name: 'Bhajani (8 beats)', family: 'taal', beats: 8, sub: 2, bols: ['dhin', '', 'na', 'dhin', '', 'dhin', 'na', '', 'dhin', '', 'na', 'tin', '', 'tin', 'na', ''], sam: 0, khali: 4, note: 'The swinging bhajan theka used for kirtan and congregational songs; it has many regional forms.' },
    chaal: { name: 'Chaal (bhangra, 4 beats)', family: 'dhol', beats: 4, sub: 3, dhol: ['both', '', 'tilli', 'dagga', '', 'tilli', 'both', '', 'tilli', 'dagga', 'tilli', 'tilli'], sam: 0, note: 'The bouncing dhol groove of Punjabi bhangra: every beat divides into three. Lovely for joyful Punjabi worship songs.' },
    ballad: { name: 'Ballad (4/4)', family: 'kit', beats: 4, sub: 2, kit: [['kick', 'hat'], ['hat'], ['snare', 'hat'], ['hat'], ['kick', 'hat'], ['kick', 'hat'], ['snare', 'hat'], ['hat']], sam: 0, note: 'Gentle pop/worship pulse: kick on 1 and 3, snare on 2 and 4.' },
    waltz: { name: 'Waltz (3/4)', family: 'kit', beats: 3, sub: 1, kit: [['kick'], ['hat'], ['hat']], sam: 0, note: 'Strong–weak–weak, the feel of Amazing Grace and many gospel hymns.' },
    sixeight: { name: 'Six-eight', family: 'kit', beats: 6, sub: 1, kit: [['kick', 'hat'], ['hat'], ['hat'], ['snare', 'hat'], ['hat'], ['hat']], sam: 0, note: 'Two big beats, each divided into three: Silent Night, many carols and Dadra-like songs.' },
    march: { name: 'March (2/4)', family: 'kit', beats: 2, sub: 2, kit: [['kick'], ['hat'], ['snare'], ['hat']], sam: 0, note: 'Left–right walking feel for processionals.' },
    gospel: { name: 'Gospel shuffle (12/8 feel)', family: 'kit', beats: 4, sub: 3, kit: [['kick', 'hat'], [], ['hat'], ['snare', 'hat'], [], ['hat'], ['kick', 'hat'], [], ['kick', 'hat'], ['snare', 'hat'], [], ['hat']], sam: 0, note: 'Swung triplet feel for joyful gospel songs.' }
  };
  A.playStep = function (style, stepIndex, when, vel = 1) {
    const s = A.STYLES[style]; if (!s) return;
    const n = s.beats * s.sub, i = stepIndex % n;
    if (s.family === 'taal') { const b = s.bols[i]; if (b) A.bol(b, when, vel * (i === 0 ? 1.15 : 1)); }
    else if (s.family === 'dhol') { const d = s.dhol[i]; if (d) A.dhol(d, when, vel); }
    else { (s.kit[i] || []).forEach((k) => A.drum(k, when, vel * (k === 'hat' ? 0.8 : 1))); }
  };

  SH.audio = A;
})();
