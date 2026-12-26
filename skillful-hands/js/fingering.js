/* Skillful Hands — automatic piano fingering.
   Melodies: dynamic programming over fingers 1–5 with a span-comfort model (after Parncutt et al. 1997),
   black-key rules, thumb-crossing rules, and fixed fingers from the score. Chords: standard rules. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  // [minPractical, minComfortable, minRelaxed, maxRelaxed, maxComfortable, maxPractical] in semitones, lower finger → higher finger, right hand
  const SPAN = {
    '1-2': [-5, -3, 1, 5, 8, 10], '1-3': [-4, -2, 3, 7, 10, 12], '1-4': [-3, -2, 5, 9, 12, 14], '1-5': [-1, 1, 7, 10, 13, 15],
    '2-3': [1, 1, 1, 2, 3, 5], '2-4': [1, 1, 3, 4, 5, 7], '2-5': [2, 2, 5, 6, 8, 10], '3-4': [1, 1, 1, 2, 2, 4], '3-5': [1, 1, 3, 4, 5, 7], '4-5': [1, 1, 1, 2, 3, 5]
  };
  const black = (m) => SH.T.isBlack(Math.abs(m));
  // white-key index of where the thumb sits (mirrored values work because whites are symmetric under -midi)
  const wi = (m) => { const a = Math.abs(m), o = Math.floor(a / 12), pc = a % 12; const w = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6][pc]; return Math.sign(m || 1) * (o * 7 + w); };
  const thumbAt = (f, n) => Math.round(wi(n) - (f - 1));

  function trans(f1, n1, f2, n2, small) {
    let d = n2 - n1;
    if (f1 === f2) return d === 0 ? 0 : 9 + Math.abs(d);
    const lo = Math.min(f1, f2), hi = Math.max(f1, f2);
    const s = f1 < f2 ? d : -d;
    const t = SPAN[lo + '-' + hi].slice();
    if (small) { t[4] -= 2; t[5] -= 2; t[3] -= 1; }
    let c = 0;
    if (s < t[0] || s > t[5]) c += 25 + 3 * Math.max(t[0] - s, s - t[5]);
    if (lo === 1 && s < 0) {
      // a thumb crossing: costs a little, more the further it reaches
      c += 2.0 + (s < t[1] ? 2 * (t[1] - s) : 0);
      // passing the thumb under a finger that stands on a black key is easy (F major, B flat major …)
      const other = f1 === 1 ? n2 : n1, th = f1 === 1 ? n1 : n2;
      if (black(other) && !black(th)) c -= 1.5;
    } else {
      if (s < t[1]) c += 2 * (t[1] - s); else if (s > t[4]) c += 2 * (s - t[4]);
      if (s < t[2]) c += t[2] - s; else if (s > t[3]) c += s - t[3];
    }
    // thumb crossings
    if (f2 === 1 && f1 !== 1 && d > 0) { c += 0.5; if (black(n2) && !black(n1)) c += 3; }       // thumb passes under (ascending)
    if (f1 === 1 && f2 !== 1 && d < 0) { c += 0.5; if (black(n1) && !black(n2)) c += 2; }       // finger crosses over thumb (descending)
    // stepwise motion wants neighbouring fingers (thumb crossings excepted)
    if (Math.abs(d) <= 2 && d !== 0 && Math.abs(f1 - f2) >= 2 && f1 !== 1 && f2 !== 1) c += 0.8;
    return c;
  }
  function node(f, n, prevN, nextN) {
    let c = 0;
    if (f === 4) c += 0.3;
    if (f === 5) c += 0.15;
    if (f === 1 && black(n)) { c += 1.5; if ((prevN != null && !black(prevN)) || (nextN != null && !black(nextN))) c += 1; }
    if (f === 5 && black(n)) c += 0.7;
    return c;
  }

  // melody: array of midi numbers (or null for rests); fixed: array of finger|undefined; gaps: array of beat gaps before each note
  function melody(midis, hand = 'R', fixed = [], gaps = [], opts = {}) {
    const N = midis.length;
    if (!N) return [];
    const sign = hand === 'L' ? -1 : 1; // mirror the left hand
    const m = midis.map((x) => x * sign);
    const INF = 1e9;
    const cost = Array.from({ length: N }, () => new Float64Array(6).fill(INF));
    const back = Array.from({ length: N }, () => new Int8Array(6));
    for (let f = 1; f <= 5; f++) {
      if (fixed[0] && fixed[0] !== f) continue;
      let c = node(f, midis[0], null, midis[1]);
      if (opts.startFinger && f !== opts.startFinger) c += 1;
      cost[0][f] = c;
    }
    for (let i = 1; i < N; i++) {
      const relax = gaps[i] && gaps[i] >= 1.5 ? 0.25 : gaps[i] >= 1 ? 0.6 : 1; // long rests allow free position change
      for (let f2 = 1; f2 <= 5; f2++) {
        if (fixed[i] && fixed[i] !== f2) continue;
        const nc = node(f2, midis[i], midis[i - 1], midis[i + 1]);
        let best = INF, bf = 1;
        for (let f1 = 1; f1 <= 5; f1++) {
          if (cost[i - 1][f1] >= INF) continue;
          const c = cost[i - 1][f1] + trans(f1, m[i - 1], f2, m[i], opts.small) * relax + nc;
          if (c < best) { best = c; bf = f1; }
        }
        cost[i][f2] = best; back[i][f2] = bf;
      }
    }
    let bf = 1, bc = INF;
    for (let f = 1; f <= 5; f++) if (cost[N - 1][f] < bc) { bc = cost[N - 1][f]; bf = f; }
    const out = new Array(N);
    for (let i = N - 1; i >= 0; i--) { out[i] = bf; bf = back[i][bf]; }
    return out;
  }

  // chord fingering rules (notes ascending)
  function chord(midis, hand = 'R') {
    const n = midis.slice().sort((a, b) => a - b), k = n.length;
    if (k === 1) return [hand === 'R' ? 1 : 5];
    const span = n[k - 1] - n[0];
    if (hand === 'R') {
      if (k === 2) return [1, span <= 2 ? 2 : span <= 4 ? 3 : span <= 6 ? 4 : 5];
      if (k === 3) return n[2] - n[1] >= 5 ? [1, 2, 5] : [1, 3, 5];
      if (k === 4) return n[3] - n[2] >= 3 ? [1, 2, 3, 5] : [1, 2, 4, 5];
      return [1, 2, 3, 4, 5].slice(0, k);
    }
    if (k === 2) return [span <= 2 ? 2 : span <= 4 ? 3 : span <= 6 ? 4 : 5, 1];
    if (k === 3) return n[1] - n[0] >= 5 ? [5, 2, 1] : [5, 3, 1];
    if (k === 4) return n[1] - n[0] >= 3 ? [5, 3, 2, 1] : [5, 4, 2, 1];
    return [5, 4, 3, 2, 1].slice(5 - k);
  }

  // assign fingers to parsed note events {midis:[..], t, d, fingers?}; returns events with .fingers
  function assign(events, hand, opts = {}) {
    const mono = [], idx = [], fixed = [], gaps = [];
    let lastEnd = null;
    events.forEach((ev, i) => {
      if (!ev.midis || !ev.midis.length) return;
      if (ev.midis.length > 1) {
        ev.fingers = ev.fixed && ev.fixed.length === ev.midis.length ? ev.fixed : chord(ev.midis, hand);
        // the melody line (top for RH, bottom for LH) participates in DP for continuity
        const sorted = ev.midis.slice().sort((a, b) => a - b);
        const lead = hand === 'R' ? sorted[sorted.length - 1] : sorted[0];
        mono.push(lead); idx.push([i, 'chord']); fixed.push(hand === 'R' ? ev.fingers[ev.fingers.length - 1] : ev.fingers[0]);
      } else {
        mono.push(ev.midis[0]); idx.push([i, 'single']); fixed.push(ev.fixed && ev.fixed[0]);
      }
      gaps.push(lastEnd == null ? 0 : ev.t - lastEnd);
      lastEnd = ev.t + ev.d;
    });
    const f = melody(mono, hand, fixed, gaps, opts);
    idx.forEach(([i, kind], j) => { if (kind === 'single') events[i].fingers = [f[j]]; });
    return events;
  }

  // the five keys a hand covers when finger `f` is on `midi` (natural white-key hand position)
  function handPosition(midi, f, hand) {
    const whites = [];
    for (let m = SH.T.LOW; m <= SH.T.HIGH; m++) if (!black(m)) whites.push(m);
    const anchor = black(midi) ? midi - 1 : midi;
    const w = whites.indexOf(anchor);
    const pos = {};
    for (let j = 1; j <= 5; j++) {
      const off = hand === 'R' ? j - f : f - j;
      const k = whites[Math.max(0, Math.min(whites.length - 1, w + off))];
      pos[j] = j === f ? midi : k;
    }
    return pos;
  }

  SH.fingering = { melody, chord, assign, handPosition };
})();
