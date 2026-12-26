/* Skillful Hands — song engine: token parser, lyrics alignment, chord tracks, automatic left-hand
   accompaniment (5 levels + drone), transposition, sargam / letter-note import, playback transport. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });
  const T = SH.T;
  const DUR = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, t: 1 / 3, x: 1 / 6 };

  function meterInfo(time) {
    const [n, d] = String(time || '4/4').split('/').map(Number);
    const barLen = (n * 4) / d;
    let pulse = 4 / d, pulses = n;
    if (d === 8 && n % 3 === 0 && n > 3) { pulse = 1.5; pulses = n / 3; }
    return { n, d, barLen, pulse, pulses, sub: d === 8 ? 3 : 2, compound: d === 8 && n % 3 === 0 && n > 3 };
  }

  // "C4q/1 [C4E4G4]h. Rq | D#4e~ D#4e" → events
  const TOK = /^(\[(?:[A-Ga-g][#b]?\d)+\]|R|[A-Ga-g][#b]?\d)([whqestx])(\.{0,2})(~?)(?:\/([\d,]+))?(?:@([LR]))?$/;
  function parseTokens(str, opts = {}) {
    const out = [], bars = [0];
    let t = opts.start || 0;
    const tokens = String(str || '').replace(/\|/g, ' | ').trim().split(/\s+/).filter(Boolean);
    let pendingTie = null;
    for (const tk of tokens) {
      if (tk === '|') { bars.push(t); continue; }
      const m = TOK.exec(tk);
      if (!m) { console.warn('Bad token', tk, 'in', (opts.where || '')); continue; }
      let d = DUR[m[2]];
      if (m[3] === '.') d *= 1.5; else if (m[3] === '..') d *= 1.75;
      const fingers = m[5] ? m[5].split(',').map(Number) : null;
      if (m[1] === 'R') { out.push({ t, d, rest: true }); t += d; pendingTie = null; continue; }
      const midis = m[1].startsWith('[') ? m[1].slice(1, -1).match(/[A-Ga-g][#b]?\d/g).map(T.parseNote) : [T.parseNote(m[1])];
      if (pendingTie && pendingTie.midis.join() === midis.join()) {
        pendingTie.d += d;
        pendingTie.tied = (pendingTie.tied || 0) + 1;
        if (!m[4]) pendingTie = null;
      } else {
        const ev = { t, d, midis, fixed: fingers, hand: m[6] || null };
        out.push(ev);
        pendingTie = m[4] ? ev : null;
      }
      t += d;
    }
    bars.push(t);
    return { events: out, bars: [...new Set(bars)].sort((a, b) => a - b), length: t };
  }

  // lyrics: "A-maz-ing _ grace how sweet" → [{text:'A', hy:true}, …] ; '_' = melisma (no new syllable)
  function parseLyric(line) {
    const out = [];
    String(line || '').trim().split(/\s+/).filter(Boolean).forEach((w) => {
      if (w === '_') { out.push({ text: '', mel: true }); return; }
      const parts = w.split('-');
      parts.forEach((p, i) => {
        if (p === '_') out.push({ text: '', mel: true });
        else out.push({ text: p.replace(/\+/g, ' '), hy: i < parts.length - 1 });
      });
    });
    return out;
  }

  // chords: "N | C | F C | G7:2 C:1 | …" aligned to bar starts
  function parseChords(str, bars, barLen) {
    if (!str) return [];
    const segs = String(str).split('|').map((s) => s.trim());
    const out = [];
    let prev = null;
    segs.forEach((seg, bi) => {
      if (bi >= bars.length - 1) return;
      const start = bars[bi], len = bars[bi + 1] - bars[bi];
      if (!seg) return;
      const toks = seg.split(/\s+/);
      const withDur = toks.map((tk) => { const [s, d] = tk.split(':'); return { s, d: d ? parseFloat(d) : null }; });
      const known = withDur.reduce((a, x) => a + (x.d || 0), 0);
      const unknownN = withDur.filter((x) => !x.d).length;
      const each = unknownN ? (len - known) / unknownN : 0;
      let t = start;
      withDur.forEach((x) => {
        const d = x.d || each;
        let sym = x.s === '%' ? prev : x.s;
        if (sym && sym !== 'N' && sym !== '-') { out.push({ t, d, sym }); prev = sym; }
        t += d;
      });
    });
    // merge consecutive identical chords
    const merged = [];
    out.forEach((c) => {
      const last = merged[merged.length - 1];
      if (last && last.sym === c.sym && Math.abs(last.t + last.d - c.t) < 1e-6) last.d += c.d; else merged.push({ ...c });
    });
    return merged;
  }

  function toNotes(events, hand, part) {
    const notes = [];
    events.forEach((ev) => {
      if (ev.rest) return;
      ev.midis.forEach((m, i) => notes.push({ t: ev.t, d: ev.d, midi: m, hand: ev.hand || hand, part, finger: null, fixed: ev.fixed ? ev.fixed[Math.min(i, ev.fixed.length - 1)] : null, tied: ev.tied || 0 }));
    });
    return notes;
  }

  // ---- accompaniment ---------------------------------------------------------------------------
  const ACC_LEVELS = ['None', 'Root notes', 'Root and fifth', 'Block chords', 'Broken chords', 'Flowing style'];
  const ACC_OPTIONS = [[0, 'Melody only'], [1, '1 · Root notes'], [2, '2 · Root and fifth'], [3, '3 · Block chords'], [4, '4 · Broken chords'], [5, '5 · Flowing style'], ['satb', '6 · Four-part hymn style'], ['drone', 'Drone (Sa–Pa)']];
  function rootIn(pc, lo, hi) { for (let m = lo; m <= hi; m++) if (T.pcOf(m) === pc) return m; return lo; }
  function accompany(chords, meter, level, opts = {}) {
    const out = [];
    let prev = null;
    const bassLo = opts.bassLo || 43, bassHi = bassLo + 11;
    chords.forEach((c) => {
      const ch = T.parseChord(c.sym); if (!ch) return;
      const bass = rootIn(ch.bassPc, bassLo, bassHi);
      const fifth = bass + (ch.tones.find((x) => x.iv === 'P5' || x.iv === 'd5' || x.iv === 'A5') ? IVsemi(ch, ['P5', 'd5', 'A5']) : 7);
      const third = bass + IVsemi(ch, ['M3', 'm3', 'P4', 'M2']);
      const push = (t, d, midis) => { if (d > 0.01) out.push({ t, d, midis }); };
      if (level === 1) push(c.t, c.d, [bass]);
      else if (level === 2) push(c.t, c.d, [bass, fifth]);
      else if (level === 3) { const v = T.voiceLead(ch, prev, [48, 60]); prev = v; push(c.t, c.d, v); }
      else if (level === 4) {
        // broken chord: one note per pulse (1-5-3-5 / 1-5-3 / 6/8: 1-5-8 10-8-5 in eighths)
        const V = { R: bass, 5: fifth, 8: bass + 12, 3: third + 12 };
        const pat = meter.compound ? ['R', 5, 8, 3, 8, 5] : meter.barLen === 3 ? ['R', 5, 3] : ['R', 5, 3, 5];
        const step = meter.compound ? 0.5 : meter.pulse;
        let k = 0;
        for (let t = c.t; t < c.t + c.d - 1e-6; t += step, k++) push(t, Math.min(step, c.t + c.d - t), [V[pat[k % pat.length]]]);
      } else if (level === 5) {
        if (meter.compound) { // rolling six-eight arpeggio
          const pat = [bass, fifth, bass + 12, third + 12, bass + 12, fifth];
          let k = 0; for (let t = c.t; t < c.t + c.d - 1e-6; t += 0.5, k++) push(t, Math.min(0.5, c.t + c.d - t), [pat[k % 6]]);
        } else if (meter.barLen === 3) { // waltz: bass, chord, chord
          const v = T.voiceLead(ch, prev, [52, 64]); prev = v;
          let k = 0; for (let t = c.t; t < c.t + c.d - 1e-6; t += 1, k++) push(t, Math.min(1, c.t + c.d - t), k % 3 === 0 ? [bass] : v);
        } else { // flowing eighths 1-5-8-10-8-5-…
          const pat = [bass, fifth, bass + 12, third + 12, bass + 12, fifth, bass + 12, fifth];
          let k = 0; for (let t = c.t; t < c.t + c.d - 1e-6; t += 0.5, k++) push(t, Math.min(0.5, c.t + c.d - t), [pat[k % 8]]);
        }
      }
    });
    return out;
  }
  function IVsemi(ch, names) {
    for (const n of names) { const tn = ch.tones.find((x) => x.iv === n); if (tn) return T.IV[n][0]; }
    return 7;
  }
  function drone(length, barLen, tonicPc, pickup) {
    const sa = rootIn(tonicPc, 43, 54), out = [];
    for (let t = pickup || 0; t < length - 1e-6; t += barLen) out.push({ t, d: Math.min(barLen, length - t), midis: [sa, sa + 7] });
    return out;
  }

  // ---- full song parse ---------------------------------------------------------------------------
  function parse(song, opt = {}) {
    const meter = meterInfo(song.time);
    const tr = opt.transpose || 0;
    let rh = [], lh = [], bars, length, melodyEvents;
    if (song.parts) {
      const P = {};
      ['S', 'A', 'T', 'B'].forEach((k) => (P[k] = parseTokens(song.parts[k], { where: song.id + ' ' + k })));
      bars = P.S.bars; length = P.S.length; melodyEvents = P.S.events;
      rh = toNotes(P.S.events, 'R', 'S').concat(toNotes(P.A.events, 'R', 'A'));
      lh = toNotes(P.T.events, 'L', 'T').concat(toNotes(P.B.events, 'L', 'B'));
    } else {
      const R = parseTokens(song.rh, { where: song.id + ' rh' });
      bars = R.bars; length = R.length; melodyEvents = R.events;
      rh = toNotes(R.events, song.melodyHand || 'R', 'M');
      if (song.lh) lh = toNotes(parseTokens(song.lh, { where: song.id + ' lh' }).events, 'L', 'L');
    }
    const pickup = bars.length > 1 && bars[1] - bars[0] < meter.barLen - 1e-6 ? bars[1] : 0;
    const chords = parseChords(song.chords, bars, meter.barLen);
    // lyrics aligned to melody onsets
    const onsets = melodyEvents.filter((e) => !e.rest);
    const lyrics = (song.verses || []).map((v) => {
      const syl = parseLyric(v), res = [];
      let i = 0, last = null;
      onsets.forEach((ev) => {
        const s = syl[i++];
        if (!s) return;
        if (s.mel) { if (last) last.end = ev.t + ev.d; return; }
        last = { t: ev.t, end: ev.t + ev.d, text: s.text, hy: s.hy };
        res.push(last);
      });
      res.mismatch = syl.length !== onsets.length ? syl.length - onsets.length : 0;
      return res;
    });
    // accompaniment (only when the song has no written left-hand part)
    const accLevel = opt.acc ?? 0;
    const hasLH = lh.length > 0 || rh.some((n) => n.hand === 'L');
    if (!hasLH || opt.forceAcc) {
      if (accLevel === 'drone') lh = toNotes(drone(length, meter.barLen, T.parsePc(song.key.replace(/m$/, '')), pickup), 'L', 'acc');
      else if (accLevel === 'satb') {
        const v = satb(rh.filter((n) => n.part === 'M'), chords, song.key);
        rh = rh.concat(v.A); lh = v.T.concat(v.B);
      } else if (accLevel > 0) lh = toNotes(accompany(chords, meter, accLevel), 'L', 'acc');
    }
    // fingering per hand (onset groups)
    const all = rh.concat(lh);
    const fingerHand = (notes, hand) => {
      const groups = new Map();
      notes.forEach((n) => { const k = n.t.toFixed(4); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); });
      const evs = [...groups.values()].sort((a, b) => a[0].t - b[0].t).map((g) => {
        const sorted = g.slice().sort((a, b) => a.midi - b.midi);
        const fixed = sorted.every((n) => n.fixed) ? sorted.map((n) => n.fixed) : null;
        return { t: g[0].t, d: Math.max(...g.map((n) => n.d)), midis: sorted.map((n) => n.midi + tr), fixed, g: sorted };
      });
      SH.fingering.assign(evs, hand, { small: opt.smallHands });
      evs.forEach((ev) => ev.g.forEach((n, i) => (n.finger = ev.fingers ? ev.fingers[Math.min(i, ev.fingers.length - 1)] : null)));
    };
    fingerHand(all.filter((n) => n.hand === 'R'), 'R');
    fingerHand(all.filter((n) => n.hand === 'L'), 'L');
    const notes = all.map((n) => ({ ...n, midi: n.midi + tr })).sort((a, b) => a.t - b.t || a.midi - b.midi);
    const key = tr ? T.transposeKey(song.key, tr) : song.key;
    return {
      song, meter, key, transpose: tr, notes, bars, length, pickup,
      chords: chords.map((c) => ({ ...c, sym: tr ? T.transposeChord(c.sym, tr, key) : c.sym })),
      lyrics, accLevel, fermatas: song.fermatas || []
    };
  }

  // Four-part hymn-style harmony from melody + chord symbols: alto in the right hand, tenor and bass in the left.
  function satb(mel, chords, key) {
    const out = { A: [], T: [], B: [] };
    const tonic = T.parsePc(String(key).replace(/m$/, ''));
    const lead = T.pcOf(tonic + 11);
    const chordAt = (t) => chords.find((c) => t >= c.t - 1e-6 && t < c.t + c.d - 1e-6);
    const pc = T.pcOf;
    let prev = null;
    const extend = (end) => ['A', 'T', 'B'].forEach((k) => { const l = out[k][out[k].length - 1]; if (l && end > l.t + l.d) l.d = end - l.t; });
    mel.slice().sort((a, b) => a.t - b.t).forEach((n) => {
      const c = chordAt(n.t), ch = c && T.parseChord(c.sym), end = n.t + n.d;
      if (!ch) { extend(end); return; }
      const pcs = ch.tones.map((x) => x.pc);
      if (!pcs.includes(pc(n.midi)) && prev && prev.sym === c.sym) { extend(end); return; }
      const S = n.midi, third = ch.tones[1] ? ch.tones[1].pc : ch.rootPc;
      let best = null, bc = 1e9;
      for (let B = 40; B <= 60; B++) {
        if (pc(B) !== ch.bassPc || B >= S - 7) continue;
        for (let Tn = Math.max(48, B + 1); Tn <= 67; Tn++) {
          if (!pcs.includes(pc(Tn))) continue;
          for (let A = Tn + 1; A <= Math.min(74, S - 1); A++) {
            if (!pcs.includes(pc(A)) || S - A > 12 || A - Tn > 12) continue;
            const v = [S, A, Tn, B], set = new Set(v.map(pc));
            let cost = 0;
            if (!set.has(third)) cost += 12;
            if (!set.has(ch.rootPc)) cost += 9;
            if (ch.tones.length >= 4 && !set.has(ch.tones[3].pc)) cost += 6;
            if (ch.tones[2] && !set.has(ch.tones[2].pc)) cost += 1.5;
            if (v.filter((x) => pc(x) === lead).length > 1) cost += 7;
            if (ch.quality === '' && v.filter((x) => pc(x) === third).length > 1) cost += 2.5;
            if (prev) {
              cost += Math.abs(A - prev.A) + Math.abs(Tn - prev.T) + Math.abs(B - prev.B) * 0.35;
              const pv = [prev.S, prev.A, prev.T, prev.B];
              for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) {
                if (pv[x] === v[x] || pv[y] === v[y]) continue;
                if (Math.sign(v[x] - pv[x]) !== Math.sign(v[y] - pv[y])) continue;
                const i1 = pc(pv[x] - pv[y]), i2 = pc(v[x] - v[y]);
                if ((i1 === 7 && i2 === 7) || (i1 === 0 && i2 === 0)) cost += 30;
              }
            } else cost += Math.abs(A - (S - 4)) * 0.3 + Math.abs(Tn - 57) * 0.25 + Math.abs(B - 47) * 0.2;
            cost += Math.abs(B - 46) * 0.06;
            if (cost < bc) { bc = cost; best = { A, T: Tn, B }; }
          }
        }
      }
      if (!best) { extend(end); return; }
      out.A.push({ t: n.t, d: n.d, midi: best.A, hand: 'R', part: 'A' });
      out.T.push({ t: n.t, d: n.d, midi: best.T, hand: 'L', part: 'T' });
      out.B.push({ t: n.t, d: n.d, midi: best.B, hand: 'L', part: 'B' });
      prev = { S, ...best, sym: c.sym };
    });
    return out;
  }

  // onset groups for wait mode: [{t, notes:[…]}]
  function onsetGroups(parsed, hands) {
    const map = new Map();
    parsed.notes.forEach((n) => {
      if (!hands.includes(n.hand)) return;
      const k = n.t.toFixed(4);
      if (!map.has(k)) map.set(k, { t: n.t, notes: [] });
      map.get(k).notes.push(n);
    });
    return [...map.values()].sort((a, b) => a.t - b.t);
  }

  // ---- transport ---------------------------------------------------------------------------------
  class Player {
    constructor(parsed, opts = {}) {
      this.p = parsed; this.o = Object.assign({ tempo: parsed.song.tempo || 80, sound: { R: true, L: true }, metronome: false, countIn: 0, loop: null, vel: { R: 84, L: 70 } }, opts);
      this.playing = false; this.pos = 0; this.listeners = { note: [], end: [], beat: [] };
      this._tick = this._tick.bind(this);
    }
    on(type, fn) { this.listeners[type].push(fn); }
    emit(type, ...a) { this.listeners[type].forEach((f) => f(...a)); }
    spq() { return 60 / (this.o.tempo * this.p.meter.pulse); }
    beatAt(time) { return this.startBeat + (time - this.startTime) / this.spq(); }
    timeAt(beat) { return this.startTime + (beat - this.startBeat) * this.spq(); }
    position() { if (!this.playing) return this.pos; return Math.max(this.startBeat - 0.0001, this.beatAt(SH.audio.now())); }
    play(from) {
      SH.audio.unlock();
      if (from != null) this.pos = from;
      const lead = 0.08, ci = this.o.countIn ? this.p.meter.barLen : 0;
      this.startBeat = this.pos - ci;
      this.startTime = SH.audio.now() + lead;
      this.cursor = this.startBeat;
      this.noteIdx = this.p.notes.findIndex((n) => n.t >= this.pos - 1e-6);
      if (this.noteIdx < 0) this.noteIdx = this.p.notes.length;
      this.nextClick = Math.ceil((this.startBeat - this.p.pickup) / this.p.meter.pulse - 1e-6) * this.p.meter.pulse + this.p.pickup;
      this.playing = true;
      SH.audio.addTicker(this._tick);
    }
    pause() { if (!this.playing) return; this.pos = this.position(); this.stop(true); }
    stop(keep) { this.playing = false; SH.audio.removeTicker(this._tick); if (!keep) this.pos = 0; }
    setTempo(bpm) { if (this.playing) { const b = this.position(); this.o.tempo = bpm; this.startBeat = b; this.startTime = SH.audio.now(); } else this.o.tempo = bpm; }
    _tick(horizon) {
      if (!this.playing) return;
      const hb = this.beatAt(horizon);
      const loop = this.o.loop; // [startBeat, endBeat]
      const end = loop ? loop[1] : this.p.length;
      // metronome / count-in clicks
      while (this.nextClick < Math.min(hb, end)) {
        const b = this.nextClick, inCount = b < this.pos - 1e-6 && this.o.countIn;
        if (this.o.metronome || inCount) {
          const rel = (b - this.p.pickup) / this.p.meter.barLen;
          const down = Math.abs(rel - Math.round(rel)) < 1e-6;
          SH.audio.click(this.timeAt(b), down ? 2 : 1);
        }
        this.emit('beat', b, this.timeAt(b));
        this.nextClick += this.p.meter.pulse;
      }
      const notes = this.p.notes;
      while (this.noteIdx < notes.length && notes[this.noteIdx].t < Math.min(hb, end) - 1e-9) {
        const n = notes[this.noteIdx++];
        if (n.t < this.pos - 1e-6) continue;
        const when = this.timeAt(n.t), dur = n.d * this.spq() * 0.98;
        if (this.o.sound[n.hand]) SH.audio.play(n.midi, dur, n.part === 'S' || n.part === 'M' ? this.o.vel.R : n.hand === 'R' ? this.o.vel.R - 14 : this.o.vel.L);
        this.emit('note', n, when, dur);
      }
      if (hb >= end) {
        const endTime = this.timeAt(end);
        if (loop) {
          this.pos = loop[0]; this.startBeat = loop[0]; this.startTime = endTime;
          this.noteIdx = notes.findIndex((n) => n.t >= loop[0] - 1e-6);
          this.nextClick = Math.ceil((loop[0] - this.p.pickup) / this.p.meter.pulse - 1e-6) * this.p.meter.pulse + this.p.pickup;
        } else {
          this.playing = false; SH.audio.removeTicker(this._tick); this.pos = 0;
          setTimeout(() => this.emit('end'), Math.max(0, (endTime - SH.audio.now()) * 1000));
        }
      }
    }
  }

  // ---- import: sargam or letter notation → song ---------------------------------------------------
  // Sargam: one space-separated token per beat; several swaras in a token share the beat ("SR" = two halves);
  // "-" extends the previous note one beat; "." or "," after a swara = lower octave, "'" = upper octave;
  // komal: r g d n, tivra: M. Letters: C D E … with optional octave and duration (C4q, D, E h).
  function importNotation(text, opts = {}) {
    const saMidi = opts.saMidi ?? 60;
    const isSargam = opts.mode === 'sargam' || (!opts.mode && /\b(S|Sa)\b|[SRGmMPDNrgdn]{2,}/.test(text) && !/[A-G]\d/.test(text));
    const tokens = [];
    const lines = String(text).split(/\n/);
    let bars = [];
    if (isSargam) {
      const SW = { S: 0, r: 1, R: 2, g: 3, G: 4, m: 5, M: 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
      const words = lines.join(' | ').replace(/Sa/g, 'S').replace(/Re/g, 'R').replace(/Ga/g, 'G').replace(/Ma/g, 'm').replace(/Pa/g, 'P').replace(/Dha/g, 'D').replace(/Ni/g, 'N').split(/\s+/).filter(Boolean);
      let t = 0, last = null;
      words.forEach((w) => {
        if (w === '|') { bars.push(t); return; }
        if (/^-+$/.test(w)) { if (last) last.d += w.length; t += w.length; return; }
        const items = w.match(/[SrRgGmMPdDnN][.,']*|-/g) || [];
        if (!items.length) return;
        const share = 1 / items.length;
        items.forEach((it) => {
          if (it === '-') { if (last) last.d += share; t += share; return; }
          let midi = saMidi + SW[it[0]];
          for (const c of it.slice(1)) midi += c === "'" ? 12 : -12;
          last = { t, d: share, midi }; tokens.push(last); t += share;
        });
      });
    } else {
      const words = lines.join(' | ').split(/\s+/).filter(Boolean);
      let t = 0, oct = 4, last = null;
      words.forEach((w) => {
        if (w === '|') { bars.push(t); return; }
        if (/^-+$/.test(w)) { if (last) last.d += w.length; t += w.length; return; }
        const m = /^([A-Ga-g])([#b]?)(\d?)([whqes]?)(\.?)$/.exec(w);
        if (!m) return;
        if (m[3]) oct = +m[3];
        let d = m[4] ? DUR[m[4]] : 1; if (m[5]) d *= 1.5;
        const midi = T.parseNote(m[1].toUpperCase() + m[2] + oct);
        last = { t, d, midi }; tokens.push(last); t += d;
      });
    }
    // to token string
    const toDur = (d) => {
      const map = [[4, 'w'], [3, 'h.'], [2, 'h'], [1.5, 'q.'], [1, 'q'], [0.75, 'e.'], [0.5, 'e'], [1 / 3, 't'], [0.25, 's']];
      const f = map.find(([v]) => Math.abs(v - d) < 1e-3); if (f) return [f[1]];
      // split long or odd durations into tied pieces
      const parts = []; let r = d;
      for (const [v, s] of map) while (r >= v - 1e-3) { parts.push(s); r -= v; }
      return parts.length ? parts : ['q'];
    };
    const str = tokens.map((n) => {
      const nm = T.nameOf(n.midi, opts.flats);
      const ds = toDur(n.d);
      return ds.map((d, i) => nm + d + (i < ds.length - 1 ? '~' : '')).join(' ');
    }).join(' ');
    return { rh: str, count: tokens.length };
  }

  SH.song = { DUR, meterInfo, parseTokens, parseLyric, parseChords, parse, accompany, onsetGroups, Player, importNotation, ACC_LEVELS, ACC_OPTIONS, satb };
})();
