"""Singing engine v2: Hindi neural TTS -> sung line (WORLD vocoder, 48 kHz).

What changed from v1 (to sound sung, not stretched speech):
 * the TTS is spoken slowly and near the melody's pitch, so vowels need far
   less stretching and pitch moves are small;
 * a held vowel keeps its natural on-glide and off-glide; only its stable
   core is sustained, by slowly wandering back and forth through it (no
   frozen frame), with a spectrally averaged nucleus;
 * aperiodicity of sustained vowels is smoothed (removes hoarse buzz) and
   breath is added at the top end;
 * per-note dynamics (swell + release), breath intakes before phrases,
   singer's-formant lift, voice-specific vibrato and pitch idioms.
"""
import math
import numpy as np
import pyworld as pw

FS = 48000
FP = 5.0


class Analysis:
    def __init__(self, x):
        self.pad = 0.05
        x = np.concatenate([np.zeros(int(self.pad * FS)), x, np.zeros(int(0.1 * FS))]).astype(np.float64)
        self.x = x
        f0, t = pw.harvest(x, FS, f0_floor=70.0, f0_ceil=750.0, frame_period=FP)
        self.f0, self.t = f0, t
        self.sp = pw.cheaptrick(x, f0, t, FS)
        self.ap = pw.d4c(x, f0, t, FS)
        self.n = len(f0)
        freqs = np.linspace(0, FS / 2, self.sp.shape[1])
        band = (freqs > 250) & (freqs < 4000)
        self.edb = 10 * np.log10(self.sp[:, band].sum(axis=1) + 1e-12)
        son = self.edb + 6.0 * (f0 > 0)
        k = np.hanning(7)
        self.son = np.convolve(son, k / k.sum(), mode="same")
        v = f0[f0 > 0]
        self.f0med = float(np.median(v)) if len(v) else 200.0

    def fr(self, sec):
        return int(round((sec + self.pad) * 1000.0 / FP))


def split_syllables(an, f_a, f_b, n):
    f_a = max(0, f_a)
    f_b = min(an.n, max(f_b, f_a + 4))
    seg = an.son[f_a:f_b]
    L = len(seg)
    if n == 1 or L < 6 * n:
        cuts = [f_a + int(L * i / n) for i in range(n + 1)]
    else:
        pk = [i for i in range(1, L - 1) if seg[i] >= seg[i - 1] and seg[i] >= seg[i + 1]]
        pk.sort(key=lambda i: -seg[i])
        chosen = []
        for i in pk:
            if all(abs(i - j) >= 9 for j in chosen):
                chosen.append(i)
            if len(chosen) == n:
                break
        chosen.sort()
        if len(chosen) < n:
            cuts = [f_a + int(L * i / n) for i in range(n + 1)]
        else:
            cuts = [f_a]
            for a, b in zip(chosen[:-1], chosen[1:]):
                cuts.append(f_a + a + int(np.argmin(seg[a:b + 1])))
            cuts.append(f_b)
    syls = []
    for i in range(n):
        s0, s1 = cuts[i], max(cuts[i + 1], cuts[i] + 2)
        part = an.son[s0:s1]
        thr = part.max() - 7.0
        above = np.where(part >= thr)[0]
        v0 = s0 + int(above[0]) if len(above) else s0
        v1 = s0 + int(above[-1]) + 1 if len(above) else s1
        if v1 - v0 < 2:
            v1 = min(s1, v0 + 2)
        syls.append([s0, v0, v1, s1])
    return syls


def warp_sp(sp, alpha):
    if abs(alpha - 1.0) < 1e-3:
        return sp
    nb = sp.shape[1]
    src = np.arange(nb) / alpha
    lo = np.clip(np.floor(src).astype(int), 0, nb - 1)
    hi = np.clip(lo + 1, 0, nb - 1)
    w = np.clip(src - lo, 0, 1)
    lsp = np.log(sp + 1e-16)
    out = lsp[:, lo] * (1 - w) + lsp[:, hi] * w
    out[:, src > nb - 1] = lsp[:, -1:] - 3.0
    return np.exp(out)


def midi_hz(m):
    return 440.0 * 2 ** ((np.asarray(m) - 69) / 12.0)


def vowel_map(local, vdur_src, tdur, rng):
    """Map target time inside a vowel (0..tdur) to source position (0..vdur_src).
    Natural speed for the on-glide/off-glide, wandering sustain in the core."""
    if tdur <= vdur_src * 1.15 or vdur_src < 0.04:
        return np.clip(local / max(tdur, 1e-6), 0, 1) * vdur_src
    g_on = min(0.045, vdur_src * 0.3)
    g_off = min(0.05, vdur_src * 0.3)
    core0, core1 = g_on, vdur_src - g_off
    core_len = max(core1 - core0, 1e-3)
    sus = tdur - g_on - g_off
    out = np.empty_like(local)
    a = local < g_on
    out[a] = local[a]
    c = (local >= g_on) & (local < g_on + sus)
    u = (local[c] - g_on) / max(sus, 1e-6)
    # slow triangle wander through the core (~0.9 s per sweep), never frozen
    period = 0.9 + 0.3 * rng.random()
    ph = (local[c] - g_on) / period
    tri = 1 - np.abs((ph % 2) - 1)
    pos = 0.15 + 0.7 * (0.5 * tri + 0.5 * u)
    out[c] = core0 + pos * core_len
    d = local >= g_on + sus
    out[d] = core1 + (local[d] - g_on - sus)
    return np.clip(out, 0, vdur_src)


def sing_line(an, words_tts, line_words, notes, *, alpha=1.0, pitch_shift=0.0, vibrato=0.3, vib_rate=5.5,
              seed=0, timing_jitter=0.0, harmony=None, gain_norm=0.6, breath=0.08, tail=0.35,
              robot=False, scoop=0.3, swell=0.25, intake=True):
    """notes: list of dict(t, d, p) absolute times / midi. Returns (t0, audio @FS)."""
    rng = np.random.default_rng(seed)
    nw = len(line_words)
    if len(words_tts) != nw:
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
            a = an.fr(wt["t0"])
            end = wt["t1"] + 0.03
            if i + 1 < nw:
                end = min(end, words_tts[i + 1]["t0"])
            syl_frames += split_syllables(an, a, an.fr(end), lw["nsyl"])
    assert len(syl_frames) == len(notes), (len(syl_frames), len(notes))
    sec = lambda f: f * FP / 1000.0

    tg = []
    for (s0, v0, v1, s1), nt in zip(syl_frames, notes):
        jit = rng.normal(0, timing_jitter) if timing_jitter else 0.0
        on = nt["t"] + jit
        tg.append(dict(on=on, cons=min(sec(v0 - s0), 0.10), coda_src=sec(s1 - v1), dur=nt["d"]))
    for i, g in enumerate(tg):
        start = g["on"] - g["cons"]
        if i + 1 < len(tg):
            nxt = tg[i + 1]
            contiguous = (nxt["on"] - (g["on"] + g["dur"])) < 0.02
            end = (nxt["on"] - nxt["cons"]) if contiguous else g["on"] + g["dur"] - 0.05
            end = min(end, g["on"] + max((nxt["on"] - nxt["cons"]) - g["on"], 0.05))
        else:
            end = g["on"] + g["dur"] * 0.94 - 0.03
        end = max(end, g["on"] + 0.07)
        g["start"], g["end"] = start, end
        g["coda"] = min(g["coda_src"], 0.07, 0.3 * (end - g["on"]))

    t0 = tg[0]["start"] - (0.35 if intake else 0.05)
    t1 = tg[-1]["end"] + tail
    nfr = int(np.ceil((t1 - t0) * 1000.0 / FP)) + 1
    tt = t0 + np.arange(nfr) * FP / 1000.0
    nb = an.sp.shape[1]
    lsp_src = np.log(an.sp + 1e-16)
    lsp = np.full((nfr, nb), np.log(1e-14))
    ap = np.ones((nfr, nb))
    active = np.zeros(nfr, bool)
    voiced = np.zeros(nfr, bool)
    syl_of = np.full(nfr, -1)
    gain = np.zeros(nfr)
    for k, ((s0, v0, v1, s1), g) in enumerate(zip(syl_frames, tg)):
        v1 = max(v1, v0 + 1)
        s1 = max(s1, v1 + 1)
        m = (tt >= g["start"]) & (tt < g["end"])
        if not m.any():
            continue
        active |= m
        syl_of[m] = k
        idx = np.where(m)[0]
        loc = tt[idx]
        src = np.empty(len(idx))
        cons = loc < g["on"]
        # onset consonant: natural speed, ending exactly at the vowel start
        src[cons] = v0 - (g["on"] - loc[cons]) * 1000.0 / FP * min(1.0, (v0 - s0) * FP / 1000.0 / max(g["cons"], 1e-3))
        vow_end = g["end"] - g["coda"]
        vv = (~cons) & (loc < vow_end)
        vdur_src = (v1 - v0) * FP / 1000.0
        src[vv] = v0 + vowel_map(loc[vv] - g["on"], vdur_src, vow_end - g["on"], rng) * 1000.0 / FP
        cd = loc >= vow_end
        src[cd] = v1 + (loc[cd] - vow_end) / max(g["coda"], 1e-3) * (s1 - v1)
        src = np.clip(src, 0, an.n - 1.001)
        lo = np.floor(src).astype(int)
        w = (src - lo)[:, None]
        L = lsp_src[lo] * (1 - w) + lsp_src[lo + 1] * w
        A = an.ap[lo] * (1 - w) + an.ap[lo + 1] * w
        # sustained core: blend towards the vowel's average envelope + smooth aperiodicity
        core = (~cons) & (loc >= g["on"] + 0.06) & (loc < vow_end - 0.05)
        if core.sum() > 4:
            a_ = int(v0 + (v1 - v0) * 0.2)
            b_ = max(a_ + 1, int(v0 + (v1 - v0) * 0.8))
            nucleus = lsp_src[a_:b_].mean(axis=0)
            ap_n = np.median(an.ap[a_:b_], axis=0)
            ramp = np.clip((loc[core] - g["on"] - 0.06) / 0.15, 0, 1)[:, None] * 0.55
            L[core] = L[core] * (1 - ramp) + nucleus[None, :] * ramp
            A[core] = A[core] * (1 - ramp) + ap_n[None, :] * ramp
        lsp[idx] = L
        ap[idx] = A
        voiced[idx] = an.f0[np.clip(np.round(src).astype(int), 0, an.n - 1)] > 0
        # long vowels stay voiced even if the source frame was marked unvoiced
        voiced[idx[(~cons) & (loc < vow_end)]] = True
        # dynamics: gentle swell then release on held notes
        Ln = vow_end - g["on"]
        u = np.clip((loc - g["on"]) / max(Ln, 1e-3), 0, 1)
        dyn = np.ones(len(idx))
        if Ln > 0.35:
            dyn = 1 + swell * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) * 0.6 - swell * 0.4 * u ** 3
        gain[idx] = dyn

    # per-syllable loudness normalisation (vowel energy)
    freqs = np.linspace(0, FS / 2, nb)
    band = (freqs > 250) & (freqs < 4000)
    vow_e = np.array([np.median(an.sp[v0:max(v1, v0 + 1), band].sum(axis=1)) + 1e-14 for (s0, v0, v1, s1) in syl_frames])
    ref = np.exp(np.mean(np.log(vow_e)))
    for k in range(len(tg)):
        m = syl_of == k
        lsp[m] += 2 * gain_norm * 0.5 * np.log(np.clip((ref / vow_e[k]), 0.06, 16))
    lsp += 2 * np.log(np.maximum(gain, 1e-3))[:, None] * active[:, None]

    # pitch curve
    target = harmony if harmony is not None else [n["p"] for n in notes]
    pc = np.zeros(nfr)
    for k, g in enumerate(tg):
        pc[tt >= g["start"] - 0.02] = target[k] + pitch_shift
    if not robot:
        ker = np.hanning(int(50 / FP) * 2 + 1)
        ker /= ker.sum()
        pcs = np.convolve(np.pad(pc, (len(ker), len(ker)), mode="edge"), ker, mode="same")[len(ker):-len(ker)]
        for k, g in enumerate(tg):
            m = (tt >= g["start"]) & (tt < (g["end"] if k + 1 < len(tg) else g["end"] + tail))
            local = tt[m] - g["on"]
            up = k > 0 and target[k] > target[k - 1]
            sc = -scoop * (1.3 if up else 0.7) * np.exp(-np.clip(local + 0.03, 0, None) / 0.06) * (local > -0.08)
            # tiny overshoot after an upward leap
            ov = (0.12 if up and target[k] - target[k - 1] >= 3 else 0.0) * np.exp(-((local - 0.11) / 0.05) ** 2)
            Lh = g["end"] - g["on"]
            vib = np.zeros_like(local)
            if Lh > 0.34:
                depth = vibrato * np.clip((local - 0.2) / 0.3, 0, 1) * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * local))
                rate = vib_rate + 0.35 * rng.standard_normal()
                vib = depth * np.sin(2 * np.pi * rate * local + rng.random() * 6.28)
            pcs[m] += sc + ov + vib
        drift = np.cumsum(rng.normal(0, 1, nfr))
        drift -= np.convolve(drift, np.ones(80) / 80, mode="same")
        pcs += 0.05 * drift / (np.abs(drift).max() + 1e-9)
    else:
        ker = np.hanning(5)
        ker /= ker.sum()
        pcs = np.convolve(np.pad(pc, (5, 5), mode="edge"), ker, mode="same")[5:-5]
    f0 = np.where(active & voiced, midi_hz(pcs), 0.0)

    env = active.astype(float)
    ek = np.hanning(7)
    env = np.convolve(env, ek / ek.sum(), mode="same")
    sp = np.exp(lsp) * (env[:, None] ** 2 + 1e-12)
    # breath: open up aperiodicity above 5 kHz on voiced frames
    if breath > 0:
        hi = freqs > 5000
        ap[:, hi] = np.clip(ap[:, hi] + breath * (1 - ap[:, hi]), 0, 1)
    sp = warp_sp(sp, alpha)
    # singer's formant (~3 kHz) lift, small
    sf_gain = 1 + 0.45 * np.exp(-((freqs - 3000) / 700) ** 2)
    sp *= sf_gain[None, :] ** 2
    y = pw.synthesize(np.ascontiguousarray(f0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), FS, FP)
    # breath intake before the phrase
    if intake:
        Lb = int(0.26 * FS)
        nz = np.random.default_rng(seed + 5).standard_normal(Lb)
        from scipy.signal import butter, sosfilt
        nz = sosfilt(butter(2, [700 / (FS / 2), 6500 / (FS / 2)], btype="band", output="sos"), nz)
        envb = np.sin(np.pi * np.linspace(0, 1, Lb)) ** 2
        s = max(0, int((tg[0]["start"] - 0.3 - t0) * FS))
        rms = np.sqrt(np.mean(y ** 2) + 1e-12)
        y[s:s + Lb] += nz[:len(y[s:s + Lb])] * envb[:len(y[s:s + Lb])] * rms * 0.35
    return t0, y
