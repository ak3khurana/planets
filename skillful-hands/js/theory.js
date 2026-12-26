/* Skillful Hands — music theory core: notes, intervals, scales, chords, sargam, solfège, safed/kali names. */
(function () {
  const SH = (window.SH = window.SH || { levels: [], songs: [] });

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const LOW = 36, HIGH = 96; // C2..C7 — the 61 keys

  const isBlack = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const pcOf = (m) => ((m % 12) + 12) % 12;

  // "C#4", "Bb3", "E##4", "Cb5" → midi number (C4 = 60)
  function parseNote(s) {
    const m = /^([A-Ga-g])([#b♯♭x]*)(-?\d)$/.exec(String(s).trim());
    if (!m) return null;
    let pc = LETTER_PC[m[1].toUpperCase()];
    for (const a of m[2]) pc += a === '#' || a === '♯' ? 1 : a === 'x' ? 2 : -1;
    return pc + (parseInt(m[3], 10) + 1) * 12;
  }
  // pitch class from "C#", "Db", "F"
  function parsePc(s) {
    const m = /^([A-Ga-g])([#b♯♭]*)$/.exec(String(s).trim());
    if (!m) return null;
    let pc = LETTER_PC[m[1].toUpperCase()];
    for (const a of m[2]) pc += a === '#' || a === '♯' ? 1 : -1;
    return pcOf(pc);
  }
  function nameOf(midi, flats) {
    const n = (flats ? FLAT_NAMES : SHARP_NAMES)[pcOf(midi)];
    return n + (Math.floor(midi / 12) - 1);
  }
  const pretty = (s) => String(s).replace(/#/g, '♯').replace(/b(?=\d|$|\/|m|7|\s|\))/g, '♭').replace(/([A-G])b/g, '$1♭');
  const pcName = (pc, flats) => (flats ? FLAT_NAMES : SHARP_NAMES)[pcOf(pc)];
  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---- Keys and spelling --------------------------------------------------
  // Major keys and how many sharps (+) / flats (-)
  const KEY_ACC = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7 };
  const MINOR_REL = { Am: 'C', Em: 'G', Bm: 'D', 'F#m': 'A', 'C#m': 'E', 'G#m': 'B', 'D#m': 'F#', Dm: 'F', Gm: 'Bb', Cm: 'Eb', Fm: 'Ab', Bbm: 'Db', Ebm: 'Gb' };
  const ORDER_SHARPS = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
  const ORDER_FLATS = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
  function keyAcc(key) {
    if (key in KEY_ACC) return KEY_ACC[key];
    if (key in MINOR_REL) return KEY_ACC[MINOR_REL[key]];
    return 0;
  }
  const keyUsesFlats = (key) => keyAcc(key) < 0;
  // letter -> accidental offset in key signature
  function keySigMap(key) {
    const n = keyAcc(key), map = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 };
    if (n > 0) ORDER_SHARPS.slice(0, n).forEach((l) => (map[l] = 1));
    if (n < 0) ORDER_FLATS.slice(0, -n).forEach((l) => (map[l] = -1));
    return map;
  }
  // spell a midi note in a key: prefer diatonic letter, else sharps in sharp keys / flats in flat keys
  function spellInKey(midi, key) {
    const sig = keySigMap(key || 'C'), pc = pcOf(midi), oct = Math.floor(midi / 12) - 1;
    for (const L of LETTERS) {
      if (pcOf(LETTER_PC[L] + sig[L]) === pc) return { letter: L, acc: sig[L], name: L + accStr(sig[L]) + octFix(L, sig[L], oct, midi) };
    }
    const flats = keyUsesFlats(key);
    const nm = (flats ? FLAT_NAMES : SHARP_NAMES)[pc];
    return { letter: nm[0], acc: nm.length > 1 ? (nm[1] === '#' ? 1 : -1) : 0, name: nm + oct };
  }
  function octFix(L, acc, oct, midi) {
    // B# belongs to the octave below, Cb to the octave above
    const base = LETTER_PC[L] + acc;
    const o = Math.round((midi - base) / 12) - 1;
    return o;
  }
  const accStr = (a) => (a > 0 ? '#'.repeat(a) : a < 0 ? 'b'.repeat(-a) : '');

  // ---- Intervals ----------------------------------------------------------
  // name: [semitones, letter steps]
  const IV = {
    P1: [0, 0], m2: [1, 1], M2: [2, 1], A2: [3, 1], m3: [3, 2], M3: [4, 2], P4: [5, 3], A4: [6, 3], TT: [6, 3], d5: [6, 4], P5: [7, 4],
    A5: [8, 4], m6: [8, 5], M6: [9, 5], d7: [9, 6], m7: [10, 6], M7: [11, 6], P8: [12, 7], m9: [13, 8], M9: [14, 8], P11: [17, 10], A11: [18, 10], M13: [21, 12], m13: [20, 12]
  };
  const IV_LONG = {
    m2: 'minor second', M2: 'major second', m3: 'minor third', M3: 'major third', P4: 'perfect fourth', TT: 'tritone', P5: 'perfect fifth',
    m6: 'minor sixth', M6: 'major sixth', m7: 'minor seventh', M7: 'major seventh', P8: 'octave'
  };
  // a hymn the student may know for each interval (ascending)
  const IV_SONGS = {
    M2: 'Silent Night ("Si-lent")', M3: 'When the Saints ("Oh when")', P4: 'Amazing Grace ("A-maz-")', P5: 'Twinkle-style leap; Joyful, Joyful bar 12 (down)',
    M6: 'My Bonnie / "Hark the herald" leap', P8: '"Somewhere" leap — the octave', m3: 'Jesus Loves Me ("Je-sus", down)', m6: 'The Entertainer opening', TT: 'Maria (West Side Story)', m7: 'Somewhere (There\'s a place)', M7: 'Take on Me chorus leap', m2: 'Jaws theme'
  };

  // letter-aware transposition of a spelled pitch: {letter, acc, oct} + interval
  function spellAbove(rootLetter, rootAcc, ivName) {
    const [semi, steps] = IV[ivName];
    const li = LETTERS.indexOf(rootLetter);
    const L = LETTERS[(li + steps) % 7];
    const rootPc = LETTER_PC[rootLetter] + rootAcc;
    let acc = rootPc + semi - LETTER_PC[L];
    acc = ((acc % 12) + 12) % 12; if (acc > 6) acc -= 12;
    return { letter: L, acc, name: L + accStr(acc) };
  }

  // ---- Chords -------------------------------------------------------------
  const CHORD_Q = {
    '': ['P1', 'M3', 'P5'], m: ['P1', 'm3', 'P5'], dim: ['P1', 'm3', 'd5'], aug: ['P1', 'M3', 'A5'], '+': ['P1', 'M3', 'A5'],
    '7': ['P1', 'M3', 'P5', 'm7'], maj7: ['P1', 'M3', 'P5', 'M7'], m7: ['P1', 'm3', 'P5', 'm7'], m7b5: ['P1', 'm3', 'd5', 'm7'], dim7: ['P1', 'm3', 'd5', 'd7'],
    sus4: ['P1', 'P4', 'P5'], sus2: ['P1', 'M2', 'P5'], '7sus4': ['P1', 'P4', 'P5', 'm7'], add9: ['P1', 'M3', 'P5', 'M9'], madd9: ['P1', 'm3', 'P5', 'M9'],
    '6': ['P1', 'M3', 'P5', 'M6'], m6: ['P1', 'm3', 'P5', 'M6'], '9': ['P1', 'M3', 'P5', 'm7', 'M9'], maj9: ['P1', 'M3', 'P5', 'M7', 'M9'], m9: ['P1', 'm3', 'P5', 'm7', 'M9'],
    '13': ['P1', 'M3', 'm7', 'M9', 'M13'], '5': ['P1', 'P5'], mmaj7: ['P1', 'm3', 'P5', 'M7'], '7b9': ['P1', 'M3', 'P5', 'm7', 'm9']
  };
  const Q_ALIAS = { M: '', maj: '', min: 'm', '-': 'm', mi: 'm', 'ø': 'm7b5', 'ø7': 'm7b5', '°': 'dim', o: 'dim', '°7': 'dim7', o7: 'dim7', M7: 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7', sus: 'sus4', '2': 'sus2', '4': 'sus4', min7: 'm7', '-7': 'm7', add2: 'add9' };
  const Q_NAME = {
    '': 'major', m: 'minor', dim: 'diminished', aug: 'augmented', '+': 'augmented', '7': 'dominant seventh', maj7: 'major seventh', m7: 'minor seventh',
    m7b5: 'half-diminished seventh', dim7: 'diminished seventh', sus4: 'suspended fourth', sus2: 'suspended second', '7sus4': 'seventh suspended fourth',
    add9: 'added ninth', madd9: 'minor added ninth', '6': 'major sixth', m6: 'minor sixth', '9': 'dominant ninth', maj9: 'major ninth', m9: 'minor ninth', '13': 'dominant thirteenth', '5': 'power chord (fifth)', mmaj7: 'minor-major seventh', '7b9': 'seventh flat nine'
  };

  // "F#m7/C#" → { root:'F#', rootPc, quality:'m7', tones:[{name,pc}], bass:'C#', bassPc, symbol }
  function parseChord(sym) {
    sym = String(sym || '').trim().replace(/♯/g, '#').replace(/♭/g, 'b');
    if (!sym || sym === 'N' || sym === 'NC' || sym === '-') return null;
    const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(sym);
    if (!m) return null;
    let q = m[3];
    if (q in Q_ALIAS) q = Q_ALIAS[q];
    if (!(q in CHORD_Q)) return null;
    const rootAcc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
    const tones = CHORD_Q[q].map((iv) => {
      const sp = spellAbove(m[1], rootAcc, iv);
      return { name: sp.name, pc: pcOf(LETTER_PC[m[1]] + rootAcc + IV[iv][0]), iv };
    });
    const rootPc = pcOf(LETTER_PC[m[1]] + rootAcc);
    const bass = m[4] || null;
    return { symbol: sym, root: m[1] + m[2], rootPc, quality: q, qualityName: Q_NAME[q], tones, bass, bassPc: bass != null ? parsePc(bass) : rootPc };
  }
  // voice a chord: inversion 0..n, lowest note near `around` midi
  function voiceChord(ch, opts = {}) {
    if (typeof ch === 'string') ch = parseChord(ch);
    if (!ch) return [];
    const inv = opts.inversion || 0, around = opts.around || 60;
    let pcs = ch.tones.map((t) => t.pc);
    if (pcs.length > 4 && opts.trim !== false) pcs = [pcs[0], pcs[1], pcs[3] ?? pcs[2], pcs[4]]; // drop 5th of extended chords
    const order = pcs.slice(inv).concat(pcs.slice(0, inv));
    let base = order[0];
    let m = around - 6 + pcOf(base - (around - 6));
    const out = [m];
    for (let i = 1; i < order.length; i++) {
      let n = out[i - 1] + 1;
      while (pcOf(n) !== order[i]) n++;
      out.push(n);
    }
    if (ch.bass && ch.bassPc !== ch.rootPc && opts.slashBass !== false) {
      let b = out[0] - 1; while (pcOf(b) !== ch.bassPc) b--;
      out.unshift(b);
    }
    return out;
  }
  // smoothest voicing of chord near previous voicing (for accompaniment); 7th chords drop the 5th unless full
  function voiceLead(ch, prev, range = [48, 67], full) {
    if (typeof ch === 'string') ch = parseChord(ch);
    if (!ch) return [];
    let pcs = ch.tones.map((t) => t.pc);
    if (pcs.length >= 4 && !full) pcs = ch.tones.filter((t) => t.iv !== 'P5').map((t) => t.pc).slice(0, 4);
    if (pcs.length > 4) pcs = pcs.slice(0, 4);
    const cands = [];
    for (let inv = 0; inv < pcs.length; inv++) {
      const order = pcs.slice(inv).concat(pcs.slice(0, inv));
      for (let b = range[0]; b <= range[1]; b++) {
        if (pcOf(b) !== order[0]) continue;
        const v = [b];
        for (let i = 1; i < order.length; i++) { let n = v[i - 1] + 1; while (pcOf(n) !== order[i]) n++; v.push(n); }
        if (v[v.length - 1] <= range[1] + 9) cands.push(v);
      }
    }
    if (!cands.length) return voiceChord(ch, { around: 54 });
    const center = (range[0] + range[1]) / 2;
    if (!prev || !prev.length) {
      cands.sort((a, b) => Math.abs(a[0] + a[a.length - 1] - 2 * center) - Math.abs(b[0] + b[b.length - 1] - 2 * center));
      return cands[0];
    }
    const cost = (v) => v.reduce((s, x) => s + Math.min(...prev.map((p) => Math.abs(p - x))), 0) + Math.abs((v[0] + v[v.length - 1]) / 2 - center) * 0.12;
    cands.sort((a, b) => cost(a) - cost(b));
    return cands[0];
  }
  // identify a chord from midi notes
  function identifyChord(midis) {
    if (!midis || midis.length < 2) return null;
    const pcs = [...new Set(midis.map(pcOf))];
    const bassPc = pcOf(Math.min(...midis));
    let best = null;
    for (const r of pcs) {
      for (const [q, ivs] of Object.entries(CHORD_Q)) {
        if (q === '+' || q === '5' && pcs.length > 2) continue;
        const set = ivs.map((iv) => pcOf(r + IV[iv][0]));
        if (set.length !== pcs.length) continue;
        if (!pcs.every((p) => set.includes(p))) continue;
        const score = (r === bassPc ? 0 : 1) + (q.length > 3 ? 0.5 : 0);
        if (!best || score < best.score) best = { r, q, score };
      }
    }
    if (!best) return null;
    const flats = [1, 3, 8, 10].includes(best.r) && ![6, 1].includes(best.r) ? true : false;
    let name = pcName(best.r, flats) + best.q;
    if (best.r !== bassPc) name += '/' + pcName(bassPc, flats);
    return name;
  }

  // ---- Scales -------------------------------------------------------------
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], 'natural minor': [0, 2, 3, 5, 7, 8, 10], 'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
    'melodic minor': [0, 2, 3, 5, 7, 9, 11], 'major pentatonic': [0, 2, 4, 7, 9], 'minor pentatonic': [0, 3, 5, 7, 10],
    blues: [0, 3, 5, 6, 7, 10], chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10]
  };
  // Ragas common in Indian Christian music (Hindustani name / Carnatic equivalent)
  const RAGAS = [
    { id: 'bilawal', name: 'Bilawal (Hindustani thaat) · Shankarabharanam (Carnatic)', notes: [0, 2, 4, 5, 7, 9, 11], mood: 'bright, open, joyful — identical to the Western major scale; the most common sound in church songs' },
    { id: 'kalyan', name: 'Kalyan / Yaman · Kalyani', notes: [0, 2, 4, 6, 7, 9, 11], mood: 'devotional, evening, prayerful; tivra Ma (raised fourth) gives it a lifting, longing colour' },
    { id: 'khamaj', name: 'Khamaj · Harikambhoji', notes: [0, 2, 4, 5, 7, 9, 10], mood: 'light, romantic, folk-like; komal Ni (flat seventh), used in many bhajans and folk hymns' },
    { id: 'kafi', name: 'Kafi · Kharaharapriya', notes: [0, 2, 3, 5, 7, 9, 10], mood: 'earthy, tender, folk; the sound of much Punjabi and Sufi-style singing' },
    { id: 'asavari', name: 'Asavari · Natabhairavi', notes: [0, 2, 3, 5, 7, 8, 10], mood: 'serious, reflective — the natural minor scale' },
    { id: 'bhairavi', name: 'Bhairavi · Hanumatodi', notes: [0, 1, 3, 5, 7, 8, 10], mood: 'deep devotion and surrender; traditionally sung last, often for closing prayers' },
    { id: 'bhairav', name: 'Bhairav · Mayamalavagowla', notes: [0, 1, 4, 5, 7, 8, 11], mood: 'dawn, solemn, majestic; the first raga taught in Carnatic music' },
    { id: 'bhupali', name: 'Bhupali · Mohanam', notes: [0, 2, 4, 7, 9], mood: 'peaceful and radiant; five notes (major pentatonic) — very easy to sing and to play beautifully' },
    { id: 'durga', name: 'Durga · Shuddha Saveri', notes: [0, 2, 5, 7, 9], mood: 'calm and sweet pentatonic (no Ga, no Ni)' },
    { id: 'malkauns', name: 'Malkauns · Hindolam', notes: [0, 3, 5, 8, 10], mood: 'meditative, night; five notes, minor colour' },
    { id: 'pahadi', name: 'Pahadi (folk, Bilawal-based)', notes: [0, 2, 4, 5, 7, 9, 11], mood: 'mountain folk lilt, often with Ga–Re–Sa–Dha (lower) phrases; much loved in light devotional songs' }
  ];
  function scaleNotes(tonicMidi, type, octaves = 1, descending = true) {
    const ivs = SCALES[type] || (RAGAS.find((r) => r.id === type) || {}).notes || SCALES.major;
    const up = [];
    for (let o = 0; o < octaves; o++) ivs.forEach((iv) => up.push(tonicMidi + 12 * o + iv));
    up.push(tonicMidi + 12 * octaves);
    if (type === 'melodic minor' && descending) {
      const down = [];
      for (let o = octaves - 1; o >= 0; o--) [...SCALES['natural minor']].reverse().forEach((iv) => down.push(tonicMidi + 12 * o + iv));
      return up.concat(down);
    }
    return descending ? up.concat(up.slice(0, -1).reverse()) : up;
  }
  // Standard one-octave major scale fingerings (ascending, 8 notes). Same fingers reversed descending.
  const MAJOR_FINGERING = {
    C: ['12312345', '54321321'], G: ['12312345', '54321321'], D: ['12312345', '54321321'], A: ['12312345', '54321321'], E: ['12312345', '54321321'],
    B: ['12312345', '43214321'], F: ['12341234', '54321321'], 'F#': ['23412312', '43213214'], Gb: ['23412312', '43213214'],
    'C#': ['23123412', '32143213'], Db: ['23123412', '32143213'], Ab: ['34123123', '32143213'], Eb: ['31234123', '32143213'], Bb: ['41231234', '32143213']
  };
  const MINOR_FINGERING = { // harmonic minor, ascending
    A: ['12312345', '54321321'], E: ['12312345', '54321321'], D: ['12312345', '54321321'], G: ['12312345', '54321321'], C: ['12312345', '54321321'],
    B: ['12312345', '43214321'], F: ['12341234', '54321321'], 'F#': ['34123123', '43213214'], 'C#': ['34123123', '32143213'],
    'G#': ['34123123', '32143213'], Bb: ['21231234', '21321432'], Eb: ['31234123', '21432132']
  };
  function scaleFingering(key, type, hand, octaves = 1) {
    const table = type === 'major' ? MAJOR_FINGERING : /minor/.test(type) ? MINOR_FINGERING : null;
    const k = key.replace('♯', '#').replace('♭', 'b');
    const alt = { 'D#': 'Eb', 'A#': 'Bb', 'G#': 'Ab', Ab: 'G#', Db: 'C#', 'C#': 'Db', Gb: 'F#', 'F#': 'Gb' };
    const row = table && (table[k] || table[alt[k]]);
    if (!row) return null;
    const f = row[hand === 'L' ? 1 : 0].split('').map(Number);
    // multi-octave: repeat middle part; top note uses last finger only at the very top
    let up = [];
    for (let o = 0; o < octaves; o++) {
      const seg = f.slice(0, 7);
      if (hand === 'R') up = up.concat(o === 0 ? seg : seg.map((x, i) => (i === 0 ? 1 : x)));
      else up = up.concat(o === 0 ? seg : seg.map((x, i) => (i === 0 ? (f[7] === 1 ? f[0] : f[0]) : x)));
    }
    up.push(f[7]);
    // LH multi-octave: at the octave joins the thumb (1) on the tonic becomes the starting finger
    if (hand === 'L' && octaves > 1) for (let o = 1; o < octaves; o++) up[o * 7] = f[7] === 1 ? 1 : f[0];
    if (hand === 'R' && octaves > 1) for (let o = 1; o < octaves; o++) up[o * 7] = f[0] === 1 ? 1 : f[0];
    const down = up.slice(0, -1).reverse();
    return up.concat(down);
  }

  // ---- Solfège, sargam, numbers ------------------------------------------
  const SOLFEGE = ['do', 'di', 're', 'ri', 'mi', 'fa', 'fi', 'sol', 'si', 'la', 'li', 'ti'];
  const SOLFEGE_FLAT = ['do', 'ra', 're', 'me', 'mi', 'fa', 'se', 'sol', 'le', 'la', 'te', 'ti'];
  const SARGAM_SHORT = ['S', 'r', 'R', 'g', 'G', 'm', 'M', 'P', 'd', 'D', 'n', 'N'];
  const SARGAM_LONG = ['Sa', 'komal Re', 'Re', 'komal Ga', 'Ga', 'Ma', 'tivra Ma', 'Pa', 'komal Dha', 'Dha', 'komal Ni', 'Ni'];
  const SARGAM_LABEL = ['Sa', 're', 'Re', 'ga', 'Ga', 'Ma', 'Ma′', 'Pa', 'dha', 'Dha', 'ni', 'Ni'];
  const SARGAM_DEV = ['सा', 'रे॒', 'रे', 'ग॒', 'ग', 'म', 'म॑', 'प', 'ध॒', 'ध', 'नि॒', 'नि'];
  const NUMBERS = ['1', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
  // Indian harmonium "safed / kali" (white / black) key names used by singers to name their Sa
  const SAFED_KALI = ['Safed 1', 'Kali 1', 'Safed 2', 'Kali 2', 'Safed 3', 'Safed 4', 'Kali 3', 'Safed 5', 'Kali 4', 'Safed 6', 'Kali 5', 'Safed 7'];
  const SAFED_KALI_HI = ['सफ़ेद 1', 'काली 1', 'सफ़ेद 2', 'काली 2', 'सफ़ेद 3', 'सफ़ेद 4', 'काली 3', 'सफ़ेद 5', 'काली 4', 'सफ़ेद 6', 'काली 5', 'सफ़ेद 7'];
  function sargamOf(midi, saPc = 0) {
    const deg = pcOf(midi - saPc);
    return SARGAM_LABEL[deg];
  }
  function solfegeOf(midi, doPc = 0) { return SOLFEGE[pcOf(midi - doPc)]; }

  // label for a key in a given label mode
  function keyLabel(midi, mode, opts = {}) {
    const tonic = opts.tonicPc ?? 0;
    switch (mode) {
      case 'letter': return pretty(spellInKey(midi, opts.key || (opts.flats ? 'F' : 'C')).name.replace(/-?\d+$/, ''));
      case 'octave': return pretty(nameOf(midi, opts.flats));
      case 'solfege': return solfegeOf(midi, tonic);
      case 'sargam': return sargamOf(midi, tonic);
      case 'number': return NUMBERS[pcOf(midi - tonic)];
      default: return '';
    }
  }

  // Interval between two midi notes
  function intervalName(a, b) {
    const d = Math.abs(b - a);
    const names = ['P1', 'm2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
    return d <= 12 ? names[d] : 'compound';
  }

  // Diatonic chords of a major key: I ii iii IV V vi vii°
  function diatonicChords(key, sevenths) {
    const tonic = parsePc(key);
    const flats = keyUsesFlats(key);
    const qual = sevenths ? ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'] : ['', 'm', 'm', '', '', 'm', 'dim'];
    const roman = sevenths ? ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'] : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    return SCALES.major.map((iv, i) => {
      const sp = spellInKey(60 + tonic + iv, key).name.replace(/-?\d+$/, '');
      return { roman: roman[i], symbol: sp + qual[i], degree: i + 1 };
    });
  }
  // Roman-numeral analysis of a chord symbol in a key: ('G','D7') → 'V7', ('G','C/E') → 'IV⁶',
  // ('C','D7') → 'V7/V', ('C','C#dim7') → 'vii°7/ii', ('Am','E7') → 'V7'. '' when it cannot be named.
  function romanOf(sym, key) {
    const ch = parseChord(sym); if (!ch || !key) return '';
    const minor = /m$/.test(key), tonic = parsePc(key.replace(/m$/, ''));
    const deg = pcOf(ch.rootPc - tonic), q = ch.quality;
    const NUM = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♯IV', 'V', '♭VI', 'VI', '♭VII', 'VII'];
    const NUM_MIN = ['I', '♭II', 'II', 'III', '♯III', 'IV', '♯IV', 'V', 'VI', '♮VI', 'VII', 'VII'];
    const isMin = /^m(?!aj)/.test(q), isDim = /dim|m7b5/.test(q), isAug = /aug|\+/.test(q);
    const isMaj = !isMin && !isDim && !isAug && !/^sus|^5$/.test(q);
    // diatonic triad qualities: major key I ii iii IV V vi vii°, minor key i ii° III iv V VI vii°
    const DIA = minor ? { 0: 'm', 2: 'dim', 3: '', 5: 'm', 7: '', 8: '', 10: '', 11: 'dim' } : { 0: '', 2: 'm', 4: 'm', 5: '', 7: '', 9: 'm', 11: 'dim' };
    const romanBase = (d, lower) => { const r = (minor ? NUM_MIN : NUM)[d]; return lower ? r.replace(/[IV]+/, (x) => x.toLowerCase()) : r; };
    const suffix = (q === '7' || q === 'm7') ? '7' : q === 'maj7' ? 'maj7' : q === 'dim7' ? '°7' : q === 'm7b5' ? 'ø7' : q === 'dim' ? '°' : isAug ? '+' : /sus/.test(q) ? q.replace('7sus4', '7sus4') : q === '6' || q === 'm6' ? '6' : q === '9' || q === 'm9' ? '9' : q === 'add9' || q === 'madd9' ? 'add9' : '';
    // inversion figures
    let fig = '';
    if (ch.bass && ch.bassPc !== ch.rootPc) {
      const bi = ch.tones.findIndex((t) => t.pc === ch.bassPc);
      const seventh = ch.tones.length >= 4;
      fig = bi === 1 ? (seventh ? '⁶₅' : '⁶') : bi === 2 ? (seventh ? '⁴₃' : '⁶₄') : bi === 3 ? '⁴₂' : '';
      if (bi < 0) fig = '';
    }
    if (minor && deg === 0 && q === '') return 'I' + fig; // the Picardy third: a major chord to end a minor hymn
    const target = (d) => { const tq = DIA[d]; if (tq == null || tq === 'dim') return null; return romanBase(d, tq === 'm'); };
    // secondary dominants and leading-tone chords
    if (isMaj && (q === '' || q === '7') && !(DIA[deg] === '' && !(deg === 0 && q === '7')) && !(minor && deg === 7)) {
      const t = target(pcOf(deg + 5));
      if (t && pcOf(deg + 5) !== 0) return 'V' + (q === '7' ? (fig ? '' : '7') : '') + fig + '/' + t;
      if (deg === 0 && q === '7') return 'V' + (fig ? '' : '7') + fig + '/IV';
    }
    if (isDim && DIA[deg] !== 'dim') { const t = target(pcOf(deg + 1)); if (t) return 'vii' + (q === 'dim7' ? '°7' : q === 'm7b5' ? 'ø7' : '°') + '/' + t; }
    const base = romanBase(deg, isMin || isDim);
    if (/[°ø]/.test(suffix) || suffix === '+') return base + suffix + fig;
    return base + (fig && suffix === '7' ? '' : suffix) + fig;
  }
  // Nashville number → chord symbol in key, e.g. ('G','4') → 'C', ('G','6m') → 'Em', ('G','5/7') → 'D/F#'
  function numberToChord(key, num) {
    const m = /^([b#]?)([1-7])([^/]*)(?:\/([b#]?)([1-7]))?$/.exec(num.trim());
    if (!m) return num;
    const deg = (acc, d) => {
      let midi = 60 + parsePc(key) + SCALES.major[+d - 1] + (acc === 'b' ? -1 : acc === '#' ? 1 : 0);
      return spellInKey(midi, key).name.replace(/-?\d+$/, '');
    };
    let s = deg(m[1], m[2]) + (m[3] === '-' ? 'm' : m[3]);
    if (m[5]) s += '/' + deg(m[4], m[5]);
    return s;
  }
  function chordToNumber(key, sym) {
    const ch = parseChord(sym); if (!ch) return sym;
    const t = parsePc(key);
    const n = (pc) => { const d = pcOf(pc - t); const i = SCALES.major.indexOf(d); return i >= 0 ? String(i + 1) : (SCALES.major.indexOf(d + 1) >= 0 ? 'b' + (SCALES.major.indexOf(d + 1) + 1) : '#' + (SCALES.major.indexOf(d - 1) + 1)); };
    let s = n(ch.rootPc) + ch.quality;
    if (ch.bass && ch.bassPc !== ch.rootPc) s += '/' + n(ch.bassPc);
    return s;
  }
  // transpose a chord symbol by semitones, spelling for target key
  function transposeChord(sym, semis, toKey) {
    const ch = parseChord(sym); if (!ch) return sym;
    const flats = toKey ? keyUsesFlats(toKey) : semis < 0;
    const sp = (pc) => toKey ? spellInKey(60 + pcOf(pc + semis), toKey).name.replace(/-?\d+$/, '') : pcName(pc + semis, flats);
    let s = sp(ch.rootPc) + ch.quality;
    if (ch.bass) s += '/' + sp(ch.bassPc);
    return s;
  }
  function transposeKey(key, semis) {
    const minor = /m$/.test(key);
    const pc = pcOf(parsePc(key.replace(/m$/, '')) + semis);
    const majors = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    const minors = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
    return minor ? minors[pc] + 'm' : majors[pc];
  }

  SH.T = {
    LETTERS, LETTER_PC, SHARP_NAMES, FLAT_NAMES, LOW, HIGH, isBlack, pcOf, parseNote, parsePc, nameOf, pretty, pcName, freq,
    KEY_ACC, keyAcc, keyUsesFlats, keySigMap, spellInKey, ORDER_SHARPS, ORDER_FLATS, MINOR_REL,
    IV, IV_LONG, IV_SONGS, intervalName, spellAbove, CHORD_Q, Q_NAME, parseChord, voiceChord, voiceLead, identifyChord,
    SCALES, RAGAS, scaleNotes, scaleFingering, MAJOR_FINGERING,
    SOLFEGE, SOLFEGE_FLAT, SARGAM_SHORT, SARGAM_LONG, SARGAM_LABEL, SARGAM_DEV, NUMBERS, SAFED_KALI, SAFED_KALI_HI,
    sargamOf, solfegeOf, keyLabel, diatonicChords, romanOf, numberToChord, chordToNumber, transposeChord, transposeKey
  };
})();
