/* Pad finder: works out which sound each pad of the user's own kit plays.
   - From MIDI: the RJTTED02 sends a note number for each hit; General MIDI note numbers name the sound.
   - From the microphone: each pad is struck while the app listens. The five recordings are compared
     with each other: the two brightest are the cymbals (the one that rings longer is the crash, the other
     the hi-hat), the brightest of the other three is the snare, and of the last two the higher-pitched
     is the mid tom (Tom 1) and the lower the low tom (Tom 2).
   Pure functions only; the app supplies the audio and the user interface. */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  const POS = ['UL', 'LL', 'C', 'UR', 'LR'];

  /* ---------------- MIDI ---------------- */
  const GM = {
    HH: [42, 44, 46, 22, 26], SN: [38, 40, 37, 39], CR: [49, 57, 55, 52, 51, 59, 53],
    TOM: [41, 43, 45, 47, 48, 50], BD: [35, 36],
  };
  function gmFamily(n) { for (const k in GM) if (GM[k].includes(n)) return k; return null; }

  // notes: {UL: n, LL: n, C: n, UR: n, LR: n} -> {ok, layout, problem}
  function classifyMidi(notes) {
    const layout = {}, toms = [];
    const seen = {};
    for (const pos of POS) {
      const n = notes[pos];
      const fam = gmFamily(n);
      if (n == null) return { ok: false, problem: 'No note was received for one of the pads.' };
      if (!fam || fam === 'BD') return { ok: false, problem: `The pad at ${pos} sent note ${n}, which is not a General MIDI pad sound.` };
      if (fam === 'TOM') { toms.push([pos, n]); continue; }
      if (seen[fam]) return { ok: false, problem: `Two pads sent ${fam === 'HH' ? 'hi-hat' : fam === 'SN' ? 'snare' : 'crash'} notes. Hit each glowing pad once, cleanly.` };
      seen[fam] = 1;
      layout[pos] = fam;
    }
    if (toms.length !== 2 || !seen.HH || !seen.SN || !seen.CR) return { ok: false, problem: 'The notes did not include one hi-hat, one snare, one crash and two toms.' };
    if (toms[0][1] === toms[1][1]) return { ok: false, problem: 'Both tom pads sent the same note.' };
    toms.sort((a, b) => b[1] - a[1]); // higher note = higher-pitched tom
    layout[toms[0][0]] = 'T1';
    layout[toms[1][0]] = 'T2';
    return { ok: true, layout };
  }

  /* ---------------- audio analysis ---------------- */
  function fft(re, im) { // in place, length must be a power of two
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const ur = re[i + k], ui = im[i + k];
          const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
          const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k] = ur + vr; im[i + k] = ui + vi;
          re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  function spectrum(x, start, size) {
    const re = new Float64Array(size), im = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      const v = x[start + i] || 0;
      re[i] = v * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1)));
    }
    fft(re, im);
    const mag = new Float64Array(size / 2);
    for (let i = 0; i < size / 2; i++) mag[i] = Math.hypot(re[i], im[i]);
    return mag;
  }

  // x: samples starting a few ms before the hit; sr: sample rate.
  function features(x, sr) {
    const frame = Math.round(sr * 0.01);
    const env = [];
    for (let i = 0; i + frame <= x.length; i += frame) {
      let s = 0;
      for (let j = 0; j < frame; j++) s += x[i + j] * x[i + j];
      env.push(Math.sqrt(s / frame));
    }
    let pk = 0;
    for (let i = 1; i < env.length; i++) if (env[i] > env[pk]) pk = i;
    let end = env.length;
    for (let i = pk; i < env.length; i++) if (env[i] < env[pk] * 0.1) { end = i; break; }
    const decay = (end - pk) * 0.01; // seconds to fall 20 dB
    const onset = Math.max(0, pk * frame - frame);
    // brightness of the attack (about 90 ms)
    const N1 = 4096, sp = spectrum(x, onset, N1), bin = sr / N1;
    let tot = 0, cen = 0, hi = 0, lo = 0;
    for (let i = 1; i < sp.length; i++) {
      const e = sp[i] * sp[i], f = i * bin;
      tot += e; cen += f * e;
      if (f > 4000) hi += e;
      if (f < 150) lo += e;
    }
    // pitch of the body (about 180 ms), strongest peak between 50 and 600 Hz
    const N2 = 8192, sp2 = spectrum(x, onset + Math.round(sr * 0.01), N2), b2 = sr / N2;
    let best = 0, f0 = 0;
    for (let i = Math.floor(50 / b2); i <= Math.ceil(600 / b2); i++) if (sp2[i] > best) { best = sp2[i]; f0 = i * b2; }
    return { decay, centroid: tot ? cen / tot : 0, hf: tot ? hi / tot : 0, low: tot ? lo / tot : 0, f0, peak: env[pk] || 0 };
  }

  const avg = (list) => {
    const o = {};
    for (const k of Object.keys(list[0])) o[k] = list.reduce((a, f) => a + f[k], 0) / list.length;
    // pitch: median is steadier than mean
    const fs = list.map((f) => f.f0).sort((a, b) => a - b);
    o.f0 = fs[Math.floor(fs.length / 2)];
    return o;
  };

  // feats: {UL: [features...], ...} -> {ok, layout, unsure: [..]}
  function classifyMic(feats) {
    const F = POS.map((p) => Object.assign({ pos: p }, avg(feats[p])));
    const bright = (f) => f.centroid * (0.5 + f.hf);
    const byBright = F.slice().sort((a, b) => bright(b) - bright(a));
    const cymbals = byBright.slice(0, 2), drums = byBright.slice(2);
    const unsure = [];
    // cymbals: the crash rings clearly longer; otherwise the brighter one is the hi-hat
    let [c1, c2] = cymbals;
    let crash, hat;
    const ratio = Math.max(c1.decay, c2.decay) / Math.max(0.01, Math.min(c1.decay, c2.decay));
    if (ratio > 1.25) { crash = c1.decay > c2.decay ? c1 : c2; hat = crash === c1 ? c2 : c1; }
    else { hat = bright(c1) >= bright(c2) ? c1 : c2; crash = hat === c1 ? c2 : c1; unsure.push('cymbals'); }
    // drums: the snare is the brightest; of the two toms, the higher pitch is the mid tom
    const snare = drums[0];
    if (bright(drums[0]) < bright(drums[1]) * 1.15) unsure.push('snare');
    let [t1, t2] = [drums[1], drums[2]];
    if (Math.abs(t1.f0 - t2.f0) / Math.max(t1.f0, t2.f0, 1) > 0.06) { if (t2.f0 > t1.f0) [t1, t2] = [t2, t1]; }
    else { if (t2.centroid > t1.centroid) [t1, t2] = [t2, t1]; unsure.push('toms'); }
    // a cymbal should be much brighter than the snare
    if (bright(cymbals[1]) < bright(snare) * 1.1) unsure.push('cymbals');
    const layout = {};
    layout[crash.pos] = 'CR'; layout[hat.pos] = 'HH'; layout[snare.pos] = 'SN'; layout[t1.pos] = 'T1'; layout[t2.pos] = 'T2';
    return { ok: true, layout, unsure: Array.from(new Set(unsure)) };
  }

  // pedals: {PL: features|null, PR: features|null} -> 'normal' (kick under right foot) | 'swapped'
  function classifyPedals(p) {
    if (!p.PL && p.PR) return 'normal';
    if (p.PL && !p.PR) return 'swapped';
    if (!p.PL && !p.PR) return null;
    const kickness = (f) => f.low * 2 + 1 / Math.max(200, f.centroid) * 1000;
    return kickness(p.PR) >= kickness(p.PL) ? 'normal' : 'swapped';
  }

  DM.padfind = { POS, GM, gmFamily, classifyMidi, features, classifyMic, classifyPedals, fft };
})(typeof window !== 'undefined' ? window : globalThis);
