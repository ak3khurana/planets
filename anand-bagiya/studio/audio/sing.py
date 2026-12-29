"""Speech-to-singing: turn a Hindi neural-TTS reading of a lyric into a sung melody.

Pipeline per line:
  1. TTS reads the line (edge-tts), with word timings.
  2. WORLD vocoder analysis (f0, spectral envelope, aperiodicity) at 5 ms frames.
  3. Each word is split into its spoken syllables (the composer marks them with '-'),
     by finding the voiced-energy nuclei inside the word.
  4. Time warp: each syllable's consonant onset is placed just before its note, so the
     vowel lands on the beat; the steady part of the vowel is stretched to the note's length.
  5. Pitch: the note melody with a small scoop into each note, portamento between notes,
     delayed vibrato on long notes and tiny drift, so it sings rather than steps.
  6. Optional formant shift (child / giant timbre), breathiness, then WORLD resynthesis.

Melody notation (one token per sung syllable, '|' bar lines ignored):
  G4:1        note G4 for 1 beat           r:0.5   rest half a beat
  G4:0.5+A4:0.5   melisma: one syllable over two notes
"""
import math
import os
import re
import sys

import numpy as np
import pyworld as pw
from scipy.ndimage import uniform_filter1d

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts

SR = tts.SR
FP = 5.0  # WORLD frame period, ms
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi_of(name):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", name)
    n = NOTE[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + n


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def parse_melody(s):
    """-> list of events: ('rest', beats) or ('syl', [(midi, beats), ...])."""
    ev = []
    for tok in s.replace("|", " ").split():
        if tok.startswith("r:"):
            ev.append(("rest", float(tok[2:])))
            continue
        parts = []
        for p in tok.split("+"):
            n, b = p.split(":")
            parts.append((midi_of(n), float(b)))
        ev.append(("syl", parts))
    return ev


def split_syllables(lyric):
    """'ब-ड़ा है, मे-रा' -> words [['ब','ड़ा'], ['है'], ['मे','रा']] and the plain text for TTS."""
    words = []
    for w in lyric.split():
        core = w.strip(",.!?।—-…\"'")
        if not core:
            continue
        words.append([s for s in core.split("-") if s])
    text = re.sub(r"(?<=\S)-(?=\S)", "", lyric)
    return words, text


# ---------------------------------------------------------------- analysis
def sonority(sp, lo=400, hi=3000):
    """Per-frame log energy in the formant band, scaled 0..1 within the clip."""
    fft = (sp.shape[1] - 1) * 2
    a, b = int(lo * fft / SR), int(hi * fft / SR)
    e = np.log10(sp[:, a:b].sum(1) + 1e-12)
    e = uniform_filter1d(e, 3)
    return np.clip((e - (e.max() - 4.0)) / 4.0, 0, 1)


def analyze(y):
    y64 = y.astype(np.float64)
    f0, t = pw.harvest(y64, SR, frame_period=FP, f0_floor=70, f0_ceil=600)
    sp = pw.cheaptrick(y64, f0, t, SR)
    ap = pw.d4c(y64, f0, t, SR)
    hop = int(SR * FP / 1000)
    n = len(f0)
    pad = np.pad(y64, (0, max(0, n * hop - len(y64))))
    rms = np.sqrt(np.mean(pad[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    return f0, sp, ap, rms


LONG_MATRAS = set("ाीूेैोौ")
SHORT_MATRAS = set("िुृ")
VIRAMA = "्"


def syl_weight(syl):
    """Rough expected spoken length of a written syllable (consonants + vowel length)."""
    cons = sum(1 for ch in syl if "\u0915" <= ch <= "\u0939" or ch in "क़ख़ग़ज़ड़ढ़फ़य़")
    vow = 2.0 if any(ch in LONG_MATRAS for ch in syl) or any(ch in "आईऊएऐओऔ" for ch in syl) else 1.2
    if any(ch in "ंँ" for ch in syl):
        vow += 0.3
    return 0.55 * cons + vow


def syllable_segments(words_tts, syl_words, f0, rms, son=None):
    """Segment the spoken line into exactly N syllables with dynamic programming.

    Boundaries prefer low-energy frames; each segment's length is pulled toward its expected
    length (from the written syllable); word starts are weakly pulled toward the TTS word
    timings after correcting their global offset. Returns per syllable
    (active_start, vowel_start, vowel_end, active_end) in input frames."""
    n = len(f0)
    env = uniform_filter1d(rms, 5)
    env = env / (env.max() + 1e-9)
    voiced = f0 > 0
    # sonority (vowel-ness): formant-band energy, used for boundaries and vowel detection
    sv = env if son is None else son
    act = np.where(env > 0.04)[0]
    S, E = int(act[0]), int(act[-1]) + 1
    sylls = [s for w in syl_words for s in w]
    N = len(sylls)
    word_start = []
    for w in syl_words:
        word_start += [True] + [False] * (len(w) - 1)
    wts = np.array([syl_weight(s) for s in sylls])
    # expected lengths over the active span, minus pause time (silence frames)
    sil = int(np.sum(env[S:E] < 0.04))
    exp = wts / wts.sum() * max(N * 8, (E - S - sil))
    # TTS word starts, globally shifted so the first word starts at the speech onset
    tw = [w for w in words_tts if re.sub(r"[^\w\u0900-\u097F]", "", w[2])]
    wb = None
    if len(tw) == len(syl_words):
        off = S - tw[0][0] * 1000 / FP
        wb = [tw[k][0] * 1000 / FP + off for k in range(len(tw))]
    # boundary cost per frame: energy + voicing
    # boundary cost: valley depth relative to the peaks either side (+ a little absolute level)
    from scipy.ndimage import maximum_filter1d
    lm = maximum_filter1d(sv, 15, origin=7)    # max over the previous ~75 ms
    rm = maximum_filter1d(sv, 15, origin=-7)   # max over the next ~75 ms
    bc = 0.3 * sv + (sv - np.minimum(lm, rm)) + 0.05 * voiced
    INF = 1e18
    Lmin, Lmax = 8, 160
    T = E - S
    cost = np.full((N + 1, T + 1), INF)
    back = np.zeros((N + 1, T + 1), dtype=np.int32)
    cost[0, 0] = 0.0
    wi_of = np.cumsum(word_start) - 1  # word index of each syllable
    for j in range(1, N + 1):
        e_j = exp[j - 1]
        for t in range(j * Lmin, T + 1):
            lo = max((j - 1) * Lmin, t - Lmax)
            hi = t - Lmin
            if hi < lo:
                continue
            prev = cost[j - 1, lo:hi + 1]
            L = t - np.arange(lo, hi + 1)
            pen = 0.6 * ((L - e_j) / max(e_j, 6)) ** 2
            # every syllable must contain a vowel peak
            seg = sv[S + lo:S + t]
            segmax = np.maximum.accumulate(seg[::-1])[::-1][: hi - lo + 1]
            pen = pen + 12.0 * np.clip(0.7 - segmax, 0, None)
            tot = prev + pen
            k = int(np.argmin(tot))
            c = tot[k]
            if j < N:  # boundary after syllable j at frame S+t
                c += 3.0 * bc[min(S + t, n - 1)]
                if wb is not None and word_start[j]:
                    d = (S + t - wb[wi_of[j]]) / 25.0
                    c += 0.8 * min(d * d, 4.0)
            cost[j, t] = c
            back[j, t] = lo + k
    # trace back
    bounds = [T]
    t = T
    for j in range(N, 0, -1):
        t = back[j, t]
        bounds.append(t)
    bounds = [S + b for b in bounds[::-1]]
    segs = []
    for j in range(N):
        s, e = bounds[j], bounds[j + 1]
        a = s
        while a < e - 1 and env[a] < 0.05:
            a += 1
        b = e
        while b > a + 1 and env[b - 1] < 0.05:
            b -= 1
        pk = a + int(np.argmax(sv[a:b] * (0.4 + 0.6 * voiced[a:b])))
        thr = sv[pk] - 0.22 if son is not None else sv[pk] * 0.35
        vs = pk
        while vs > a and voiced[vs - 1] and sv[vs - 1] > thr:
            vs -= 1
        ve = pk
        while ve < b - 1 and voiced[ve + 1] and sv[ve + 1] > thr:
            ve += 1
        segs.append((a, vs, max(ve, vs + 2), b))
    return segs


# ---------------------------------------------------------------- pitch contour
def pitch_track(notes, n_out, scoop=0.6, vib_depth=0.28, vib_rate=5.6, seed=0):
    """notes: list of (start_frame, end_frame, midi). Returns per-frame midi (float) or nan for rests."""
    rng = np.random.default_rng(seed)
    m = np.full(n_out, np.nan)
    for i, (s, e, p) in enumerate(notes):
        L = max(1, e - s)
        t = np.arange(L) * FP / 1000
        c = np.full(L, float(p))
        # scoop up into the note
        sc = int(0.055 * 1000 / FP)
        c[: min(sc, L)] -= scoop * (1 - np.linspace(0, 1, min(sc, L))) ** 2
        # delayed vibrato on notes longer than ~0.35 s
        if L * FP / 1000 > 0.35:
            ramp = np.clip((t - 0.22) / 0.2, 0, 1)
            c += vib_depth * ramp * np.sin(2 * np.pi * vib_rate * t + rng.uniform(0, 6))
        m[s:e] = c
    # portamento: smooth transitions between adjacent notes over ~35 ms
    for i in range(1, len(notes)):
        s_prev, e_prev, p_prev = notes[i - 1]
        s, e, p = notes[i]
        if s - e_prev <= 2:
            w = int(0.035 * 1000 / FP)
            a, b = max(s_prev, s - w), min(e, s + w)
            if b > a:
                m[a:b] = np.linspace(m[a] if not np.isnan(m[a]) else p_prev, m[b - 1] if not np.isnan(m[b - 1]) else p, b - a)
    # slow drift
    drift = uniform_filter1d(rng.normal(0, 1, n_out), 80) * 0.08
    return m + drift


# ---------------------------------------------------------------- spectral tools
def formant_shift(sp, alpha):
    """alpha > 1 moves formants up (smaller/child), < 1 down (bigger/giant)."""
    if abs(alpha - 1) < 1e-3:
        return sp
    nb = sp.shape[1]
    src = np.arange(nb) / alpha
    out = np.empty_like(sp)
    for i in range(sp.shape[0]):
        out[i] = np.interp(src, np.arange(nb), sp[i], right=sp[i, -1])
    return out


# ---------------------------------------------------------------- main
def sing_line(lyric, melody, bpm, voice="hi-IN-SwaraNeural", tts_pitch="+0Hz", tts_rate="-10%",
              transpose=0, formant=1.0, breath=0.0, vib_depth=0.28, scoop=0.6, lead_in=0.25, seed=0):
    """Returns (audio float32, onset_times) where audio starts `lead_in` s before the first note."""
    syl_words, text = split_syllables(lyric)
    # each word read on its own: exact word boundaries, robust syllable split inside the word
    plain = ["".join(w) for w in syl_words]
    keys = tts.synth_many([(w, voice, tts_pitch, tts_rate) for w in plain])
    F0, SP, AP, RMS, segs = [], [], [], [], []
    base = 0
    gap = 6
    for kk, syls in zip(keys, syl_words):
        y, _ = tts.load(kk)
        f0w, spw, apw, rmsw = analyze(y)
        env = uniform_filter1d(rmsw, 5)
        act = np.where(env > env.max() * 0.04)[0]
        a, b = max(0, act[0] - 2), min(len(f0w), act[-1] + 3)
        f0w, spw, apw, rmsw = f0w[a:b], spw[a:b], apw[a:b], rmsw[a:b]
        ss = syllable_segments([], [syls], f0w, rmsw, sonority(spw))
        segs += [(s0 + base, vs + base, ve + base, e + base) for (s0, vs, ve, e) in ss]
        F0.append(f0w); SP.append(spw); AP.append(apw); RMS.append(rmsw)
        # silent spacer between words
        F0.append(np.zeros(gap)); SP.append(np.repeat(spw[:1] * 1e-4, gap, 0)); AP.append(np.ones((gap, apw.shape[1])) * 0.99); RMS.append(np.full(gap, 1e-6))
        base += len(f0w) + gap
    f0, sp, ap, rms = np.concatenate(F0), np.concatenate(SP), np.concatenate(AP), np.concatenate(RMS)
    ev = parse_melody(melody)
    sylev = [e for e in ev if e[0] == "syl"]
    if len(sylev) != len(segs):
        raise ValueError(f"{len(segs)} syllables in lyric but {len(sylev)} sung notes in melody: {lyric}")
    beat = 60.0 / bpm
    fpb = beat * 1000 / FP  # frames per beat
    # note timeline (output frames), starting after lead_in
    t = lead_in * 1000 / FP
    note_spans, syl_spans, onsets = [], [], []
    si = 0
    for kind, val in ev:
        if kind == "rest":
            t += val * fpb
            continue
        s0 = t
        for midi, b in val:
            note_spans.append((int(round(t)), int(round(t + b * fpb)), midi + transpose))
            t += b * fpb
        syl_spans.append((int(round(s0)), int(round(t))))
        onsets.append(s0 * FP / 1000)
        si += 1
    n_out = int(t + 0.35 * 1000 / FP)
    # time map: output frame -> input frame (float), plus voicing flag
    src = np.full(n_out, -1.0)
    silent_frame = int(np.argmin(rms))
    for (s, vs, ve, e), (o0, o1), nxt in zip(segs, syl_spans, syl_spans[1:] + [(n_out, n_out)]):
        onset_len = vs - s                    # consonant before the vowel, natural length
        coda_len = e - ve                     # consonant after the vowel, natural length
        a = max(0, o0 - onset_len)
        src[a:o0] = np.linspace(s, vs, o0 - a, endpoint=False) if o0 > a else src[a:o0]
        body_end = max(o0 + 2, o1 - min(coda_len, int((o1 - o0) * 0.3)))
        vl = ve - vs
        # vowel: keep 25% transitions natural-ish, stretch the steady middle
        L = body_end - o0
        tr = max(1, min(int(vl * 0.25), L // 4))
        mid_in0, mid_in1 = vs + tr, ve - tr
        idx = np.empty(L)
        idx[:tr] = np.linspace(vs, mid_in0, tr, endpoint=False)
        idx[L - tr:] = np.linspace(mid_in1, ve, tr, endpoint=False)
        idx[tr:L - tr] = np.linspace(mid_in0, max(mid_in0, mid_in1), max(0, L - 2 * tr), endpoint=False)
        src[o0:body_end] = idx
        ce = min(o1, body_end + coda_len)
        if ce > body_end:
            src[body_end:ce] = np.linspace(ve, e, ce - body_end, endpoint=False)
    rest = src < 0
    src_c = np.clip(src, 0, len(f0) - 1)
    lo = np.floor(src_c).astype(int)
    hi = np.minimum(lo + 1, len(f0) - 1)
    w = (src_c - lo)[:, None]
    sp2 = sp[lo] * (1 - w) + sp[hi] * w
    ap2 = ap[lo] * (1 - w) + ap[hi] * w
    sp2[rest] = sp[silent_frame] * 0.05
    voiced_in = (f0[lo] > 0) & (f0[hi] > 0) & ~rest
    track = pitch_track(note_spans, n_out, scoop=scoop, vib_depth=vib_depth, seed=seed)
    # consonants just before a note take that note's pitch (backfill)
    filled = track.copy()
    last = np.nan
    for i in range(n_out - 1, -1, -1):  # backfill nan before notes with the upcoming pitch
        if np.isnan(filled[i]):
            filled[i] = last
        else:
            last = filled[i]
    f0_out = np.where(voiced_in & ~np.isnan(filled), hz(np.nan_to_num(filled, nan=60.0)), 0.0)
    sp2 = formant_shift(sp2, formant)
    if breath > 0:
        ap2 = np.clip(ap2 + breath * (1 - ap2) * 0.5, 0, 1)
    out = pw.synthesize(f0_out.astype(np.float64), np.ascontiguousarray(sp2), np.ascontiguousarray(ap2), SR, FP)
    # click-free edges + gentle note-end release before rests
    out = out.astype(np.float32)
    fade = int(0.01 * SR)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out, onsets, f0_out


def pitch_report(audio, f0_target):
    """Median absolute pitch error in cents over voiced frames (sanity check of the result)."""
    f0, _ = pw.harvest(audio.astype(np.float64), SR, frame_period=FP, f0_floor=70, f0_ceil=900)
    n = min(len(f0), len(f0_target))
    a, b = f0[:n], f0_target[:n]
    m = (a > 0) & (b > 0)
    if not m.any():
        return None
    cents = 1200 * np.abs(np.log2(a[m] / b[m]))
    return float(np.median(cents)), float(np.percentile(cents, 90)), float(m.mean())
