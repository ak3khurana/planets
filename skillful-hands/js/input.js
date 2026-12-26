/* Skillful Hands — unified input: on-screen keys, computer keyboard, USB-MIDI keyboards, microphone pitch detection. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const I = { held: new Set(), baseOctave: 4, midiAccess: null, midiInputs: [], midiThru: false, micOn: false };
  const subs = { on: new Set(), off: new Set(), tap: new Set(), pedal: new Set(), device: new Set() };
  I.on = (type, fn) => { subs[type].add(fn); return () => subs[type].delete(fn); };
  const fire = (type, ...a) => subs[type].forEach((f) => { try { f(...a); } catch (e) { console.error(e); } });

  try { const p = JSON.parse(localStorage.getItem('sh.input') || '{}'); I.midiThru = !!p.midiThru; I.baseOctave = p.baseOctave || 4; } catch (e) {}
  I.save = () => { try { localStorage.setItem('sh.input', JSON.stringify({ midiThru: I.midiThru, baseOctave: I.baseOctave })); } catch (e) {} };

  // central entry points — every source goes through here
  I.noteOn = function (midi, vel = 90, src = 'screen') {
    if (midi < SH.T.LOW || midi > SH.T.HIGH) return;
    SH.audio.unlock();
    const silent = (src === 'midi' && !I.midiThru) || src === 'mic';
    if (!silent) SH.audio.noteOn(midi, vel);
    I.held.add(midi);
    fire('on', midi, vel, src);
  };
  I.noteOff = function (midi, src = 'screen') {
    if (!I.held.has(midi)) return;
    const silent = (src === 'midi' && !I.midiThru) || src === 'mic';
    if (!silent) SH.audio.noteOff(midi);
    I.held.delete(midi);
    fire('off', midi, src);
  };
  I.tap = (src = 'key') => { SH.audio.unlock(); fire('tap', src); };
  I.pedal = (on) => { SH.audio.setSustain(on); fire('pedal', on); };

  // ---- computer keyboard (uses physical key positions, works on any layout) ----
  const CODE_MAP = {
    KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11,
    KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16, Quote: 17, BracketRight: 18, Enter: 19
  };
  I.CODE_MAP = CODE_MAP;
  const down = new Map();
  const typing = (e) => { const t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
  window.addEventListener('keydown', (e) => {
    if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') { if (!e.repeat) I.tap('space'); if (document.body.dataset.capture === 'space') e.preventDefault(); return; }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { if (!e.repeat) I.pedal(true); return; }
    if (e.code === 'KeyZ') { I.baseOctave = Math.max(2, I.baseOctave - 1); I.save(); fire('device', 'octave'); return; }
    if (e.code === 'KeyX') { I.baseOctave = Math.min(6, I.baseOctave + 1); I.save(); fire('device', 'octave'); return; }
    if (e.code in CODE_MAP) {
      e.preventDefault();
      if (e.repeat || down.has(e.code)) return;
      const midi = (I.baseOctave + 1) * 12 + CODE_MAP[e.code];
      down.set(e.code, midi);
      I.noteOn(midi, 96, 'pc');
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { I.pedal(false); return; }
    if (down.has(e.code)) { I.noteOff(down.get(e.code), 'pc'); down.delete(e.code); }
  });
  window.addEventListener('blur', () => { down.forEach((m) => I.noteOff(m, 'pc')); down.clear(); });

  // ---- USB / Bluetooth MIDI -----------------------------------------------------------
  I.midiSupported = () => !!navigator.requestMIDIAccess;
  I.connectMIDI = async function () {
    if (!navigator.requestMIDIAccess) throw new Error('This browser has no Web MIDI. Use Chrome or Edge on a computer or Android.');
    const acc = await navigator.requestMIDIAccess({ sysex: false });
    I.midiAccess = acc;
    const bind = () => {
      I.midiInputs = [];
      acc.inputs.forEach((inp) => { inp.onmidimessage = onMidi; I.midiInputs.push(inp.name || 'MIDI keyboard'); });
      fire('device', 'midi');
    };
    acc.onstatechange = bind;
    bind();
    return I.midiInputs;
  };
  function onMidi(ev) {
    const [st, d1, d2] = ev.data, cmd = st & 0xf0;
    if (cmd === 0x90 && d2 > 0) I.noteOn(d1, d2, 'midi');
    else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) I.noteOff(d1, 'midi');
    else if (cmd === 0xb0 && d1 === 64) I.pedal(d2 >= 64);
  }

  // ---- Microphone: monophonic pitch detection (YIN) for keyboards without USB ------------
  let micStream = null, micTimer = null;
  I.startMic = async function () {
    SH.audio.unlock();
    const ctx = SH.audio.ctx();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const src = ctx.createMediaStreamSource(micStream);
    const an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
    const buf = new Float32Array(an.fftSize);
    let cur = null, cand = null, candN = 0, lastRms = 0;
    I.micOn = true; fire('device', 'mic');
    micTimer = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
      rms = Math.sqrt(rms / buf.length);
      const onset = rms > lastRms * 1.9 && rms > 0.02;
      lastRms = rms * 0.6 + lastRms * 0.4;
      if (rms < 0.012) { if (cur != null) { I.noteOff(cur, 'mic'); cur = null; } cand = null; candN = 0; return; }
      const f = yin(buf, ctx.sampleRate);
      if (!f) return;
      const m = Math.round(69 + 12 * Math.log2(f / 440));
      if (m === cand) candN++; else { cand = m; candN = 1; }
      if (candN >= 2 && (m !== cur || onset)) {
        if (cur != null) I.noteOff(cur, 'mic');
        cur = m; I.noteOn(m, 80, 'mic');
      }
    }, 30);
  };
  I.stopMic = function () {
    clearInterval(micTimer); micTimer = null;
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    micStream = null; I.micOn = false; fire('device', 'mic');
  };
  function yin(buf, sr) {
    const n = Math.floor(buf.length / 2), d = new Float32Array(n);
    for (let tau = 1; tau < n; tau++) {
      let s = 0;
      for (let i = 0; i < n; i++) { const x = buf[i] - buf[i + tau]; s += x * x; }
      d[tau] = s;
    }
    let run = 0; d[0] = 1;
    for (let tau = 1; tau < n; tau++) { run += d[tau]; d[tau] = d[tau] * tau / (run || 1); }
    const minTau = Math.floor(sr / 2200), maxTau = Math.min(n - 1, Math.floor(sr / 60));
    for (let tau = minTau; tau < maxTau; tau++) {
      if (d[tau] < 0.12) {
        while (tau + 1 < maxTau && d[tau + 1] < d[tau]) tau++;
        const a = d[tau - 1], b = d[tau], c = d[tau + 1];
        const shift = (a - c) / (2 * (a - 2 * b + c) || 1);
        return sr / (tau + (isFinite(shift) ? shift : 0));
      }
    }
    return null;
  }

  SH.input = I;
})();
