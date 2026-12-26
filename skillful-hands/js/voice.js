/* Skillful Hands — Teacher Asaph's voice: Claude voice (tts capability) when available,
   otherwise the browser's speech engine; always with on-screen captions. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const V = { enabled: true, rate: 1, claudeVoice: 'rounded', webVoiceName: '', engine: 'none', tts: null, speaking: false };
  const listeners = new Set();
  V.onCaption = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const emit = (text, state) => listeners.forEach((f) => { try { f(text, state); } catch (e) {} });

  // Load preference
  try {
    const p = JSON.parse(localStorage.getItem('sh.voice') || '{}');
    Object.assign(V, { enabled: p.enabled ?? true, rate: p.rate ?? 1, claudeVoice: p.claudeVoice || 'rounded', webVoiceName: p.webVoiceName || '' });
  } catch (e) {}
  V.save = () => { try { localStorage.setItem('sh.voice', JSON.stringify({ enabled: V.enabled, rate: V.rate, claudeVoice: V.claudeVoice, webVoiceName: V.webVoiceName })); } catch (e) {} };

  // Claude voice, when this page runs as an artifact that offers it
  if (window.claude && typeof window.claude.use === 'function') {
    window.claude.use('tts').then((t) => {
      if (t) { V.tts = t; V.engine = 'claude'; document.dispatchEvent(new CustomEvent('sh:voice')); }
    }).catch(() => {});
  }

  function webVoices() {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis.getVoices().filter((v) => /^en|^hi/i.test(v.lang));
  }
  V.webVoices = webVoices;
  function pickWebVoice() {
    const vs = webVoices();
    if (!vs.length) return null;
    if (V.webVoiceName) { const f = vs.find((v) => v.name === V.webVoiceName); if (f) return f; }
    const score = (v) => {
      let s = 0;
      if (/natural|neural|online/i.test(v.name)) s += 6;
      if (/google/i.test(v.name)) s += 4;
      if (/en-IN/i.test(v.lang)) s += 2;
      if (/en-GB|en-US/i.test(v.lang)) s += 1;
      if (/samantha|daniel|karen|moira|serena|neerja|prabhat|aria|jenny|guy|libby|sonia/i.test(v.name)) s += 3;
      if (!/^en/i.test(v.lang)) s -= 5;
      return s;
    };
    return vs.slice().sort((a, b) => score(b) - score(a))[0];
  }
  if ('speechSynthesis' in window) {
    if (V.engine === 'none') V.engine = 'web';
    speechSynthesis.onvoiceschanged = () => document.dispatchEvent(new CustomEvent('sh:voice'));
  }

  let token = 0;
  // speak; resolves when finished (or immediately-ish when muted, after a reading pause)
  V.say = function (text, opts = {}) {
    const my = ++token;
    text = String(text || '').trim();
    if (!text) return Promise.resolve();
    emit(opts.caption || text, 'start');
    const done = () => { if (my === token) { V.speaking = false; emit(opts.caption || text, 'end'); } };
    if (!V.enabled || opts.silent) {
      return new Promise((r) => setTimeout(() => { done(); r(); }, opts.wait === false ? 0 : Math.min(2500, 400 + text.length * 25)));
    }
    V.speaking = true;
    const spoken = text.replace(/♯/g, ' sharp').replace(/♭/g, ' flat');
    if (V.tts && V.engine === 'claude') {
      return V.tts.speak(spoken.slice(0, 2000), { voice: V.claudeVoice, rate: V.rate, language: opts.lang || 'en' })
        .then(done, (e) => {
          done();
          if (e && (e.code === 'not_granted')) { V.engine = 'web'; }
        });
    }
    if ('speechSynthesis' in window) {
      return new Promise((resolve) => {
        try { speechSynthesis.cancel(); } catch (e) {}
        const u = new SpeechSynthesisUtterance(spoken);
        const v = pickWebVoice();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
        u.rate = Math.max(0.6, Math.min(1.5, V.rate * 0.98));
        u.pitch = 1;
        let finished = false;
        const fin = () => { if (finished) return; finished = true; done(); resolve(); };
        u.onend = fin; u.onerror = fin;
        // Safari/Chrome sometimes never fire onend — guard with a timeout
        setTimeout(fin, 1500 + spoken.length * 95 / u.rate);
        speechSynthesis.speak(u);
      });
    }
    return new Promise((r) => setTimeout(() => { done(); r(); }, 300 + text.length * 30));
  };
  V.stop = function () {
    token++;
    V.speaking = false;
    try { if (V.tts) V.tts.stop(); } catch (e) {}
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    emit('', 'stop');
  };

  const PRAISE = ['Well done!', 'Beautiful.', 'Yes — that is right.', 'Lovely playing.', 'Excellent.', 'Perfect. Keep going.', 'Good work — your hands are learning.', 'That is it!', 'Wonderful. Praise God for steady hands.', 'Very good.'];
  const RETRY = ['Not quite — try again.', 'Close. Look at the highlighted key.', 'Take a breath and try once more.', 'That is all right. Mistakes teach us. Try again.', 'Almost. Slow down and look first, then play.'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  V.praise = () => pick(PRAISE);
  V.retry = () => pick(RETRY);

  SH.voice = V;
})();
