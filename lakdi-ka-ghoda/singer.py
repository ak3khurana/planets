"""
Singing synthesis from Hindi neural TTS.

1. Edge TTS speaks the lyric line (with word-boundary timings).
2. WORLD vocoder analyses it (f0, spectral envelope, aperiodicity).
3. Each word is split into its syllables (sonority peaks), each syllable into
   onset-consonant / vowel / coda.
4. A piecewise-linear time map places every vowel exactly on its note
   (consonants sung just ahead of the beat), vowels stretch, consonants keep
   their natural length.
5. The pitch is replaced by the melody (scoops, portamento, delayed vibrato,
   drift) and the formants can be shifted (child-like timbre).
"""
import asyncio, hashlib, json, os, subprocess
import numpy as np
import pyworld as pw
import certifi

# behind a TLS-inspecting proxy, point certifi at its CA bundle (e.g. SSL_CERT_FILE)
if os.environ.get("SSL_CERT_FILE") or os.path.exists("/root/.ccr/ca-bundle.crt"):
    _ca = os.environ.get("SSL_CERT_FILE") or "/root/.ccr/ca-bundle.crt"
    certifi.where = lambda: _ca
import edge_tts  # noqa: E402

FS = 24000
FP = 5.0  # WORLD frame period (ms)
CACHE = os.path.join(os.environ.get("BUILD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build")), "tts_cache")
VOICES = {"swara": "hi-IN-SwaraNeural", "madhur": "hi-IN-MadhurNeural"}


# ---------------------------------------------------------------- TTS ----
async def _tts(text, voice, rate, pitch, path_mp3, path_json):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(path_mp3, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append(dict(t=ch["offset"] / 1e7, d=ch["duration"] / 1e7, text=ch["text"]))
    with open(path_json, "w") as f:
        json.dump(words, f, ensure_ascii=False)


def tts(text, voice="swara", rate="-8%", pitch="+0Hz"):
    os.makedirs(CACHE, exist_ok=True)
    key = hashlib.sha1(f"{text}|{voice}|{rate}|{pitch}".encode()).hexdigest()[:16]
    mp3, js, wav = (os.path.join(CACHE, key + e) for e in (".mp3", ".json", ".wav"))
    if not os.path.exists(wav):
        for attempt in range(4):
            try:
                asyncio.run(_tts(text, VOICES[voice], rate, pitch, mp3, js))
                break
            except Exception as e:  # network hiccup
                print("tts retry", attempt, e)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp3, "-ar", str(FS), "-ac", "1",
                        "-c:a", "pcm_f32le", wav], check=True)
    import soundfile as sf
    x, fs = sf.read(wav, dtype="float64")
    words = json.load(open(js))
    return x, words


# -------------------------------------------------------------- WORLD ----
class Analysis:
    def __init__(self, x):
        x = np.concatenate([np.zeros(int(0.05 * FS)), x, np.zeros(int(0.1 * FS))])
        self.x = x
        self.pad = 0.05
        f0, t = pw.harvest(x, FS, f0_floor=70.0, f0_ceil=600.0, frame_period=FP)
        self.f0 = f0
        self.t = t
        self.sp = pw.cheaptrick(x, f0, t, FS)
        self.ap = pw.d4c(x, f0, t, FS)
        self.n = len(f0)
        freqs = np.linspace(0, FS / 2, self.sp.shape[1])
        band = (freqs > 250) & (freqs < 4000)
        e = np.log10(self.sp[:, band].sum(axis=1) + 1e-12) * 10.0  # dB
        self.edb = e
        voiced = (f0 > 0).astype(float)
        # sonority: energy favouring voiced frames
        son = e + 6.0 * voiced
        k = np.hanning(7); k /= k.sum()
        self.son = np.convolve(son, k, mode="same")

    def fr(self, sec):  # seconds (original timeline, without pad) -> frame index
        return int(round((sec + self.pad) * 1000.0 / FP))


def split_syllables(an, f_a, f_b, n):
    """Return list of n syllables (s0, v0, v1, s1) in frame indices within [f_a, f_b)."""
    f_a = max(0, f_a); f_b = min(an.n, max(f_b, f_a + 4))
    seg = an.son[f_a:f_b]
    L = len(seg)
    if n == 1 or L < 6 * n:
        cuts = [f_a + int(L * i / n) for i in range(n + 1)]
    else:
        # local maxima
        pk = [i for i in range(1, L - 1) if seg[i] >= seg[i - 1] and seg[i] >= seg[i + 1]]
        pk.sort(key=lambda i: -seg[i])
        chosen = []
        for i in pk:
            if all(abs(i - j) >= 9 for j in chosen):  # >= 45 ms apart
                chosen.append(i)
            if len(chosen) == n:
                break
        chosen.sort()
        if len(chosen) < n:
            cuts = [f_a + int(L * i / n) for i in range(n + 1)]
        else:
            cuts = [f_a]
            for a, b in zip(chosen[:-1], chosen[1:]):
                m = a + int(np.argmin(seg[a:b + 1]))
                cuts.append(f_a + m)
            cuts.append(f_b)
    syls = []
    for i in range(n):
        s0, s1 = cuts[i], max(cuts[i + 1], cuts[i] + 2)
        part = an.son[s0:s1]
        peak = part.max()
        thr = peak - 7.0
        above = np.where(part >= thr)[0]
        v0 = s0 + int(above[0]) if len(above) else s0
        v1 = s0 + int(above[-1]) + 1 if len(above) else s1
        if v1 - v0 < 2:
            v1 = min(s1, v0 + 2)
        syls.append([s0, v0, v1, s1])
    return syls


def warp_sp(sp, alpha):
    """formant shift: sp_new(f) = sp(f/alpha)"""
    if abs(alpha - 1.0) < 1e-3:
        return sp
    nb = sp.shape[1]
    src = np.arange(nb) / alpha
    lo = np.clip(np.floor(src).astype(int), 0, nb - 1)
    hi = np.clip(lo + 1, 0, nb - 1)
    w = np.clip(src - lo, 0, 1)
    lsp = np.log(sp + 1e-16)
    out = lsp[:, lo] * (1 - w) + lsp[:, hi] * w
    # beyond source range: tilt down
    out[:, src > nb - 1] = lsp[:, -1:] - 3.0
    return np.exp(out)


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def sing_line(an, words_tts, line_words, notes, t_origin, *, alpha=1.0, pitch_shift=0.0,
              vibrato=0.28, seed=0, timing_jitter=0.0, harmony=None, gain_norm=0.65,
              breath=0.0, tail=0.4):
    """Render a sung line.
    an: Analysis of TTS audio; words_tts: TTS word boundaries;
    line_words: list of dict(nsyl, syl0); notes: list of dict(t, dur, midi) with absolute times.
    Returns (start_time, audio @FS)."""
    rng = np.random.default_rng(seed)
    nw = len(line_words)
    if len(words_tts) != nw:
        # fallback: distribute evenly over voiced region
        print(f"  ! word count mismatch tts={len(words_tts)} lyric={nw}; using even split")
        voiced = np.where(an.son > an.son.max() - 30)[0]
        a, b = (voiced[0], voiced[-1]) if len(voiced) else (0, an.n)
        tot = sum(w["nsyl"] for w in line_words)
        edges = np.linspace(a, b, tot + 1).astype(int)
        syl_frames = []
        for i in range(tot):
            syl_frames += split_syllables(an, edges[i], edges[i + 1], 1)
    else:
        syl_frames = []
        for i, (wt, lw) in enumerate(zip(words_tts, line_words)):
            a = an.fr(wt["t"])
            end = wt["t"] + wt["d"] + 0.03
            if i + 1 < nw:
                end = min(end, words_tts[i + 1]["t"])
            b = an.fr(end)
            syl_frames += split_syllables(an, a, b, lw["nsyl"])
    assert len(syl_frames) == len(notes), (len(syl_frames), len(notes))

    # target timing --------------------------------------------------------
    sec = lambda f: f * FP / 1000.0
    anchors = []  # (target_time, source_frame)
    segs = []     # (tgt_start, tgt_end) active ranges
    tg = []
    for i, ((s0, v0, v1, s1), nt) in enumerate(zip(syl_frames, notes)):
        jit = rng.normal(0, timing_jitter) if timing_jitter else 0.0
        on = nt["t"] + jit
        cons = min(sec(v0 - s0), 0.11)
        coda_src = sec(s1 - v1)
        tg.append(dict(on=on, cons=cons, coda_src=coda_src, dur=nt["dur"]))
    for i, g in enumerate(tg):
        start = g["on"] - g["cons"]
        if i + 1 < len(tg):
            nxt = tg[i + 1]
            gap_to_next = (nxt["on"] - nxt["cons"]) - g["on"]
            # contiguous if next note starts right after this note's slot
            contiguous = (nxt["on"] - (g["on"] + g["dur"])) < 0.02
            end = (nxt["on"] - nxt["cons"]) if contiguous else g["on"] + g["dur"] - 0.06
            end = min(end, g["on"] + max(gap_to_next, 0.05))
        else:
            end = g["on"] + g["dur"] * 0.92 - 0.04
        end = max(end, g["on"] + 0.06)
        g["start"], g["end"] = start, end
        coda = min(g["coda_src"], 0.07, 0.3 * (end - g["on"]))
        g["coda"] = coda
    for (s0, v0, v1, s1), g in zip(syl_frames, tg):
        anchors.append((g["start"], s0))
        anchors.append((g["on"], v0))
        anchors.append((g["end"] - g["coda"], max(v1, v0 + 1)))
        anchors.append((g["end"], max(s1, v1 + 1)))
        segs.append((g["start"], g["end"]))

    t0 = tg[0]["start"] - 0.05
    t1 = tg[-1]["end"] + tail
    nfr = int(np.ceil((t1 - t0) * 1000.0 / FP)) + 1
    tt = t0 + np.arange(nfr) * FP / 1000.0
    nb = an.sp.shape[1]
    sp = np.full((nfr, nb), 1e-14)
    ap = np.ones((nfr, nb))
    f0 = np.zeros(nfr)
    active = np.zeros(nfr, bool)
    srcf = np.zeros(nfr)
    syl_of = np.full(nfr, -1)
    for k, (a, b) in enumerate(segs):
        m = (tt >= a) & (tt < b)
        active |= m
        syl_of[m] = k
    # per-syllable piecewise mapping
    for k, ((s0, v0, v1, s1), g) in enumerate(zip(syl_frames, tg)):
        m = syl_of == k
        if not m.any():
            continue
        xs = [g["start"], g["on"], g["end"] - g["coda"], g["end"]]
        ys = [s0, v0, max(v1, v0 + 1), max(s1, v1 + 1)]
        xs = np.maximum.accumulate(np.array(xs) + np.arange(4) * 1e-6)
        srcf[m] = np.interp(tt[m], xs, ys)
    # sample sp / ap (log-linear interp)
    lsp = np.log(an.sp + 1e-16)
    idx = np.where(active)[0]
    sf = np.clip(srcf[idx], 0, an.n - 1.001)
    lo = np.floor(sf).astype(int); w = (sf - lo)[:, None]
    sp[idx] = np.exp(lsp[lo] * (1 - w) + lsp[lo + 1] * w)
    ap[idx] = an.ap[lo] * (1 - w) + an.ap[lo + 1] * w
    voiced_src = np.zeros(nfr, bool)
    voiced_src[idx] = an.f0[np.clip(np.round(sf).astype(int), 0, an.n - 1)] > 0

    # loudness normalisation per syllable (vowel energy) -------------------
    freqs = np.linspace(0, FS / 2, nb)
    band = (freqs > 250) & (freqs < 4000)
    vow_e = []
    for k, ((s0, v0, v1, s1), g) in enumerate(zip(syl_frames, tg)):
        vow_e.append(np.median(an.sp[v0:max(v1, v0 + 1), band].sum(axis=1)) + 1e-14)
    vow_e = np.array(vow_e)
    ref = np.exp(np.mean(np.log(vow_e)))
    for k in range(len(tg)):
        m = syl_of == k
        gpow = (ref / vow_e[k]) ** gain_norm
        sp[m] *= np.clip(gpow, 0.25, 4.0)

    # pitch curve ----------------------------------------------------------
    target = harmony if harmony is not None else [n["midi"] for n in notes]
    pc = np.zeros(nfr)
    # step function with transitions at syllable start
    for k, g in enumerate(tg):
        m = tt >= g["start"] - 0.02
        pc[m] = target[k] + pitch_shift
    # smooth transitions (portamento ~45 ms)
    ker = np.hanning(int(45 / FP) * 2 + 1); ker /= ker.sum()
    pcs = np.convolve(np.pad(pc, (len(ker), len(ker)), mode="edge"), ker, mode="same")[len(ker):-len(ker)]
    # scoop into each note + vibrato on long notes
    for k, g in enumerate(tg):
        m = (tt >= g["start"]) & (tt < (g["end"] if k + 1 < len(tg) else g["end"] + tail))
        local = tt[m] - g["on"]
        scoop = -0.35 * np.exp(-np.clip(local + 0.03, 0, None) / 0.05) * (local > -0.08)
        L = g["end"] - g["on"]
        vib = np.zeros_like(local)
        if L > 0.3:
            depth = vibrato * np.clip((local - 0.18) / 0.35, 0, 1)
            rate = 5.4 + 0.4 * rng.random()
            vib = depth * np.sin(2 * np.pi * rate * local + rng.random() * 6.28)
        pcs[m] += scoop + vib
    drift = np.cumsum(rng.normal(0, 1, nfr)); drift -= np.convolve(drift, np.ones(80) / 80, mode="same")
    pcs += 0.04 * drift / (np.abs(drift).max() + 1e-9)
    f0 = np.where(active & voiced_src, midi_hz(pcs), 0.0)
    # fill tiny unvoiced holes inside vowels
    # envelope smoothing at segment edges to avoid clicks
    env = active.astype(float)
    ek = np.hanning(5); ek /= ek.sum()
    env = np.convolve(env, ek, mode="same")
    sp *= (env[:, None] ** 2 + 1e-12)
    if breath > 0:
        ap = np.clip(ap + breath * (1 - ap) * 0.5, 0, 1)
    sp = warp_sp(sp, alpha)
    y = pw.synthesize(f0, np.ascontiguousarray(sp), np.ascontiguousarray(ap), FS, FP)
    return t0, y


def speak(an, *, pitch_mult=1.0, alpha=1.0, rate=1.0):
    """Resynthesise speech with pitch raised and formants shifted (keeps timing)."""
    f0 = an.f0 * pitch_mult
    sp = warp_sp(an.sp, alpha)
    y = pw.synthesize(f0, np.ascontiguousarray(sp), np.ascontiguousarray(an.ap), FS, FP)
    return y
