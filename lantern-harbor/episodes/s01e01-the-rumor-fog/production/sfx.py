"""Episode 1 sound: every @sfx in the timeline, a few word-timed extras, and a quiet ambience bed per scene.

python3 -I sfx.py [name,name]      -> build/sfx/*.wav (48 kHz stereo) and build/sfx/sfx.json

Everything is made here, from nothing: synthesised in numpy (noise, oscillators, filters, a convolution
reverb), played on the MuseScore General soundfont through fluidsynth (bell, horns, low strings), or spoken
by the show's own voice engine (laughs, cheers, crowd murmurs; whispers are the same voices with the pitch
taken out). No outside recordings, so nothing to license.

sfx.json lists every sound as {file, t, gain, kind}; comp.py places them in the mix.
"""
import json
import os
import re
import subprocess
import sys
import tempfile

import mido
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
OUT = os.path.join(BUILD, "sfx")
SF2 = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"
SR = 48000
sys.path.insert(0, HERE)


# ================================================================ DSP toolkit
def n_of(d):
    return max(1, int(round(d * SR)))


def T(d):
    return np.arange(n_of(d)) / SR


def white(d, seed=0):
    return np.random.default_rng(seed).standard_normal(n_of(d)).astype(np.float32)


def colored(d, seed=0, slope=-3.0):
    """Noise with a spectral slope in dB/octave: -3 pink, -6 brown."""
    n = n_of(d)
    X = np.fft.rfft(np.random.default_rng(seed).standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    X *= (f / 1000.0) ** (slope / 6.02)
    x = np.fft.irfft(X, n)
    return (x / (np.std(x) + 1e-12)).astype(np.float32)


def fftfilt(x, gain):
    """Zero-phase static filter: gain(f) -> linear gain."""
    n = len(x)
    pad = min(SR, n) // 2 + 1024
    xp = np.pad(x, (0, pad))
    f = np.fft.rfftfreq(len(xp), 1 / SR)
    y = np.fft.irfft(np.fft.rfft(xp) * gain(f), len(xp))[:n]
    return y.astype(np.float32)


def lp(fc, order=2):
    return lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order))


def hp(fc, order=2):
    return lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))


def bp(fc, q=1.0):
    return lambda f: 1 / np.sqrt(1 + (q * (f / fc - fc / np.maximum(f, 1e-3))) ** 2)


def chain(*gs):
    return lambda f: np.prod([g(f) for g in gs], axis=0)


def peakeq(fc, q, db):
    g = 10 ** (db / 20) - 1
    return lambda f: 1 + g * bp(fc, q)(f)


def tvf(x, fn, n=2048, hop=512):
    """Time-varying filter by STFT overlap-add: fn(t_seconds, freqs) -> gains."""
    w = np.sqrt(np.hanning(n + 1)[:-1])
    L = len(x)
    xp = np.pad(x, (n, n + hop))
    y = np.zeros_like(xp)
    norm = np.zeros_like(xp)
    f = np.fft.rfftfreq(n, 1 / SR)
    for s in range(0, len(xp) - n, hop):
        fr = xp[s:s + n] * w
        tc = (s + n / 2 - n) / SR
        Y = np.fft.rfft(fr) * fn(tc, f)
        y[s:s + n] += np.fft.irfft(Y, n) * w
        norm[s:s + n] += w * w
    y = y / np.maximum(norm, 1e-6)
    return y[n:n + L].astype(np.float32)


def adsr(d, a=0.01, dk=0.1, s=0.7, r=0.2):
    n = n_of(d)
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-6), 1.0)
    e = np.where((t >= a) & (t < a + dk), 1 - (1 - s) * (t - a) / max(dk, 1e-6), e)
    e = np.where(t >= a + dk, s, e)
    rs = max(0.0, d - r)
    e = np.where(t >= rs, e * np.clip(1 - (t - rs) / max(r, 1e-6), 0, 1), e)
    return e.astype(np.float32)


def decay(d, tau, a=0.002):
    t = T(d)
    return (np.minimum(t / a, 1.0) * np.exp(-t / tau)).astype(np.float32)


def osc(freq, harmonics=((1, 1.0),), phase0=0.0):
    """Additive oscillator following a frequency array (Hz per sample); partials above 18 kHz are dropped."""
    freq = np.asarray(freq, np.float64)
    ph = 2 * np.pi * np.cumsum(freq) / SR + phase0
    out = np.zeros(len(freq))
    fmax = float(freq.max()) if len(freq) else 0
    for k, a in harmonics:
        if k * fmax < 18000:
            out += a * np.sin(k * ph)
    return out.astype(np.float32)


def saw_h(n=12, roll=1.0):
    return tuple((k, 1.0 / k ** roll) for k in range(1, n + 1))


def glide(d, pts):
    """Frequency curve through (time, Hz) points, interpolated in log frequency."""
    t = T(d)
    ts, fs = zip(*pts)
    return np.exp(np.interp(t, ts, np.log(fs)))


def ping(d, partials, seed=0):
    """Struck resonances: partials = [(Hz, amp, decay_s)]."""
    t = T(d)
    rnd = np.random.default_rng(seed)
    out = np.zeros(len(t))
    for f, a, tau in partials:
        out += a * np.sin(2 * np.pi * f * t + rnd.uniform(0, 6.28)) * np.exp(-t / tau)
    out *= np.minimum(t / 0.0015, 1)
    return out.astype(np.float32)


def place(dst, src, t, gain=1.0):
    """Mix src into dst starting at t seconds (both mono or both stereo)."""
    i = int(round(t * SR))
    if i >= len(dst) or i + len(src) <= 0:
        return dst
    s0 = max(0, -i)
    i = max(0, i)
    m = min(len(src) - s0, len(dst) - i)
    dst[i:i + m] += src[s0:s0 + m] * gain
    return dst


def pan(x, p=0.0):
    """Mono -> stereo, constant power; p in [-1, 1], scalar or per-sample array."""
    p = np.clip(np.asarray(p, np.float32), -1, 1)
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1).astype(np.float32)


def stereo(x):
    return x if x.ndim == 2 else pan(x, 0.0)


def widen(x, ms=9.0):
    """Mono -> a wide stereo image by a small delay on one side."""
    d = int(ms * SR / 1000)
    r = np.concatenate([np.zeros(d, np.float32), x])[:len(x)]
    return np.stack([x, r * 0.92], axis=1).astype(np.float32)


def reverb(x, rt60=1.2, mix=0.25, pre=0.015, damp=5000.0, seed=7):
    """Convolution with a synthetic room: decorrelated noise tails, darker as they decay."""
    x = stereo(x)
    L = n_of(rt60 * 1.3)
    t = np.arange(L) / SR
    out = np.zeros((len(x) + L + n_of(pre), 2), np.float32)
    for ch in range(2):
        nz = np.random.default_rng(seed + ch).standard_normal(L)
        lo = fftfilt(nz, lp(damp * 0.35, 1)) * np.exp(-6.9 * t / rt60)
        hi = fftfilt(nz, hp(damp * 0.35, 1)) * np.exp(-6.9 * t / (rt60 * 0.45))
        ir = (lo + hi * 0.6)
        ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        ir = np.concatenate([np.zeros(n_of(pre)), ir])
        N = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
        wet = np.fft.irfft(np.fft.rfft(x[:, ch], N) * np.fft.rfft(ir, N), N)[:len(x) + len(ir)]
        out[:len(wet), ch] = wet * mix
    out[:len(x)] += x * (1 - mix * 0.5)
    return out


def doppler(x, dist_fn, c=343.0):
    """Moving source: dist_fn(t) -> metres; delay and 1/r level follow it."""
    t = np.arange(len(x)) / SR
    d = dist_fn(t)
    src_t = t - d / c
    y = np.interp(src_t, t, x, left=0, right=0)
    return (y / np.maximum(d, 1.0)).astype(np.float32)


def granular(d, rate, seed=0, kernel_ms=2.0, rate_env=None):
    """Poisson clicks (grains of salt, sand, wicker): each grain is its own little burst of fresh noise,
    so no two grains share a spectrum (a fixed kernel would ring at one pitch)."""
    n = n_of(d)
    rnd = np.random.default_rng(seed)
    r = rate * (rate_env if rate_env is not None else np.ones(n))
    imp = (rnd.random(n) < r / SR) * rnd.uniform(0.3, 1.0, n)
    kl = n_of(kernel_ms / 1000 * 3)
    k = np.exp(-np.arange(kl) / max(1.0, SR * kernel_ms / 3000))
    N = 1 << int(np.ceil(np.log2(n + kl)))
    env = np.fft.irfft(np.fft.rfft(imp, N) * np.fft.rfft(k, N), N)[:n]
    return (rnd.standard_normal(n) * np.maximum(env, 0)).astype(np.float32)


def lfo(d, rate, seed=0, depth=1.0, parts=4):
    """Smooth random modulation in [-depth, depth]."""
    t = T(d)
    rnd = np.random.default_rng(seed)
    y = sum(np.sin(2 * np.pi * rate * rnd.uniform(0.5, 1.6) * t + rnd.uniform(0, 6.28)) / (k + 1) for k in range(parts))
    return (depth * y / np.max(np.abs(y) + 1e-9)).astype(np.float32)


def fade(x, a=0.01, r=0.05):
    n = len(x)
    na, nr = min(n, n_of(a)), min(n, n_of(r))
    e = np.ones(n, np.float32)
    e[:na] = np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr)
    return x * (e[:, None] if x.ndim == 2 else e)


def fit(x, d):
    n = n_of(d)
    x = x[:n]
    if len(x) < n:
        x = np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:], np.float32)])
    return x


def norm(x, rms_db=-20.0, peak=0.89):
    """Loudness of the active part to rms_db, peak capped: every effect leaves here at a like level."""
    x = stereo(x).astype(np.float32)
    m = np.abs(x).max(axis=1)
    if m.max() <= 0:
        return x
    w = n_of(0.02)
    env = np.convolve(m, np.ones(w) / w, mode="same")
    act = x[env > env.max() * 0.03]
    rms = np.sqrt(np.mean(act ** 2)) if len(act) else 1e-6
    x = x * (10 ** (rms_db / 20) / max(rms, 1e-6))
    pk = np.abs(x).max()
    if pk > peak:
        x *= peak / pk
    return x.astype(np.float32)


# ================================================================ soundfont and voices
def gm(notes, program, d, drum=False, reverb_send=40):
    """notes [(t, dur, pitch, vel)] on a General MIDI program -> stereo audio of length d."""
    mf = mido.MidiFile(ticks_per_beat=480)
    tr = mido.MidiTrack()
    mf.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=500000, time=0))   # 120 bpm: 1 s = 960 ticks
    ch = 9 if drum else 0
    ev = [(0, mido.Message("program_change", channel=ch, program=program, time=0)),
          (0, mido.Message("control_change", channel=ch, control=91, value=reverb_send, time=0))]
    for t, du, p, v in notes:
        ev.append((int(t * 960), mido.Message("note_on", channel=ch, note=int(p), velocity=int(v), time=0)))
        ev.append((int((t + du) * 960), mido.Message("note_off", channel=ch, note=int(p), velocity=0, time=0)))
    ev.sort(key=lambda e: (e[0], 0 if e[1].type == "note_off" else 1))
    last = 0
    for tk, m in ev:
        tr.append(m.copy(time=tk - last))
        last = tk
    with tempfile.TemporaryDirectory() as td:
        mid, wav = os.path.join(td, "s.mid"), os.path.join(td, "s.wav")
        mf.save(mid)
        subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.7", "-r", str(SR), "-F", wav, SF2, mid], check=True,
                       capture_output=True)
        a, sr = sf.read(wav, dtype="float32")
    if a.ndim == 1:
        a = pan(a)
    return fit(a, d)


_V = None


def V():
    global _V
    if _V is None:
        import voices
        _V = voices
    return _V


def say(speaker, text, tags=("",)):
    return V().render_voice(speaker, text, list(tags))


def crowd_voice(text, k, semis=0.0, speed=1.05):
    """One townsperson saying text: Kokoro voice k from the crowd list."""
    v = V()
    name, base = v.CROWD_VOICES[k % len(v.CROWD_VOICES)]
    a, sr = v.tts(text, {name: 1.0}, speed)
    return v.ffmpeg_fx(v.trim(a, sr), sr, [f"rubberband=pitch={2 ** ((base + semis) / 12):.5f}", "highpass=f=90"])


def whisperize(x, seed=0):
    """Voice -> whisper: keep the spectral envelope (formants), drop the pitch (harmonics) and the phase."""
    n, hop = 1024, 256
    w = np.hanning(n + 1)[:-1]
    xp = np.pad(x, (n, n))
    rnd = np.random.default_rng(seed)
    y = np.zeros(len(xp))
    nm = np.zeros(len(xp))
    k = np.ones(9) / 9
    for s in range(0, len(xp) - n, hop):
        X = np.fft.rfft(xp[s:s + n] * w)
        mag = np.convolve(np.abs(X), k, mode="same")
        Y = mag * np.exp(1j * rnd.uniform(0, 2 * np.pi, len(mag)))
        y[s:s + n] += np.fft.irfft(Y, n) * w
        nm[s:s + n] += w * w
    y = (y / np.maximum(nm, 1e-6))[n:n + len(x)]
    return fftfilt(y.astype(np.float32), chain(hp(300, 2), peakeq(4200, 0.8, 5)))


# ================================================================ building blocks
def foghorn(d=3.6, f0=98.0, bright=900.0, seed=1):
    """A diaphone foghorn: a reedy low tone that swells, holds, and drops in pitch at the end (the 'grunt')."""
    t = T(d)
    f = f0 * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t))
    f = f * (1 - 0.13 * np.clip((t - (d - 0.55)) / 0.55, 0, 1) ** 1.5)
    x = osc(f, saw_h(30, 0.9)) + 0.6 * osc(f * 1.006, saw_h(30, 0.9), 1.0)
    x = fftfilt(x, chain(lp(bright, 2), peakeq(f0 * 3, 1.5, 6), hp(50, 2)))
    env = adsr(d, a=0.45, dk=0.3, s=0.85, r=0.5)
    return x * env


def whoosh(d=0.5, f0=400, f1=3000, q=1.2, seed=0, shape=1.0):
    x = colored(d, seed, -1.5)
    e = adsr(d, a=d * 0.45, dk=0.01, s=1.0, r=d * 0.55) ** shape
    return tvf(x, lambda tc, f: bp(f0 * (f1 / f0) ** np.clip(tc / d, 0, 1), q)(f)) * e


def puff_burst(d=0.3, fc=1800, seed=0):
    x = colored(d, seed, -2)
    x = fftfilt(x, chain(bp(fc, 0.7), hp(300)))
    return x * decay(d, d * 0.3, a=0.012)


def gasp(d=0.45, f1=850, f2=1900, seed=0, pitch=1.0):
    """An inhaled 'hah!': breath noise through two formants, a sharp rise, a quick stop."""
    x = white(d, seed)
    x = fftfilt(x, chain(lambda f: bp(f1 * pitch, 2.5)(f) + 0.7 * bp(f2 * pitch, 3)(f) + 0.25 * bp(3200 * pitch, 2)(f), hp(400)))
    t = T(d)
    e = np.clip(t / (d * 0.55), 0, 1) ** 1.6 * np.where(t > d * 0.62, np.exp(-(t - d * 0.62) / 0.03), 1.0)
    return (x * e).astype(np.float32)


def clap(seed=0, n=3):
    """A small group clapping once."""
    out = np.zeros(n_of(0.35), np.float32)
    rnd = np.random.default_rng(seed)
    for k in range(n):
        c = fftfilt(white(0.12, seed * 10 + k), chain(bp(rnd.uniform(1100, 2200), 1.2), hp(500)))
        c *= decay(0.12, 0.018, a=0.0008)
        place(out, c, rnd.uniform(0, 0.022), rnd.uniform(0.6, 1.0))
    return out


def gull_call(seed=0, kind="kyow", scale=1.0):
    """A seagull: a raspy, nasal glide."""
    rnd = np.random.default_rng(seed)
    if kind == "kyow":
        d = rnd.uniform(0.32, 0.45)
        pts = [(0, 1150), (0.07, 1900), (d * 0.6, 1500), (d, 950)]
    else:  # 'ha' laugh note
        d = rnd.uniform(0.12, 0.17)
        pts = [(0, 1350), (0.03, 1700), (d, 1100)]
    f = glide(d, [(a, b * scale * rnd.uniform(0.94, 1.06)) for a, b in pts])
    x = osc(f, saw_h(8, 0.7))
    t = T(d)
    x *= 1 + 0.5 * np.sin(2 * np.pi * 70 * t)              # rasp
    x = fftfilt(x, chain(bp(2400 * scale, 1.4), hp(700)))
    x += 0.12 * fftfilt(white(d, seed), bp(3000, 1.0))
    return x * adsr(d, a=0.015, dk=0.05, s=0.8, r=0.08)


def wave_bed(d, seed=0, calm=0.0, size=1.0):
    """Ocean waves: swells that crest and wash, each a little different; stereo."""
    chans = []
    for ch in range(2):
        rnd = np.random.default_rng(seed * 7 + ch)
        x = colored(d, seed * 7 + ch, -3.5)
        env = np.zeros(n_of(d), np.float32) + 0.18
        bright = np.zeros(n_of(d), np.float32)
        t0 = -rnd.uniform(0, 4)
        while t0 < d:
            per = rnd.uniform(5.5, 8.5) * size
            rise, wash = per * 0.42, per * 0.58
            tt = T(per)
            e = np.where(tt < rise, (tt / rise) ** 2, np.exp(-(tt - rise) / (wash * 0.35)))
            place(env, (e * rnd.uniform(0.6, 1.0) * (1 - 0.5 * calm)).astype(np.float32), t0)
            place(bright, np.where(tt < rise, 0, np.exp(-(tt - rise) / 0.6)).astype(np.float32) * (1 - calm), t0)
            t0 += per * rnd.uniform(0.75, 1.0)
        tvec = np.arange(len(env)) / SR

        def g(tc, f, env=env, bright=bright):
            i = min(len(env) - 1, max(0, int(tc * SR)))
            fc = 350 + 2200 * bright[i] + 500 * env[i]
            return lp(fc, 2)(f) * hp(60, 2)(f)
        chans.append(tvf(x, g) * env)
    return np.stack(chans, axis=1)


def wind_bed(d, seed=0, center=500.0, whistle=False):
    chans = []
    for ch in range(2):
        x = colored(d, seed * 5 + ch, -4.5)
        m = lfo(d, 0.08, seed * 5 + ch, 1.0)
        fcs = center * 2 ** (0.8 * m)

        def g(tc, f, fcs=fcs):
            i = min(len(fcs) - 1, max(0, int(tc * SR)))
            return (bp(fcs[i], 1.1)(f) + 0.3 * lp(250)(f)) * hp(35, 2)(f)
        y = tvf(x, g) * (0.55 + 0.45 * (m + 1) / 2)
        if whistle:
            y += 0.06 * tvf(white(d, seed + 40 + ch), lambda tc, f, fcs=fcs: bp(fcs[min(len(fcs) - 1, int(max(0, tc) * SR))] * 3.2, 25)(f))
        chans.append(y)
    return np.stack(chans, axis=1)


def lap_bed(d, seed=0, rate=0.7):
    """Water lapping at posts: sloshes and the odd plip."""
    out = np.zeros(n_of(d), np.float32)
    rnd = np.random.default_rng(seed)
    t = rnd.uniform(0, 0.6)
    while t < d:
        sd = rnd.uniform(0.35, 0.7)
        s = fftfilt(colored(sd, int(t * 100) + seed, -2), chain(bp(rnd.uniform(450, 900), 1.1), hp(120)))
        s *= adsr(sd, a=sd * 0.25, dk=0.05, s=0.7, r=sd * 0.6)
        place(out, s, t, rnd.uniform(0.5, 1.0))
        if rnd.random() < 0.35:
            pd = 0.07
            p = osc(glide(pd, [(0, 500), (pd, rnd.uniform(1100, 1500))])) * decay(pd, 0.02)
            place(out, p, t + rnd.uniform(0.1, 0.3), 0.3)
        t += rnd.uniform(0.8, 1.8) / rate
    return widen(out, 7)


def crowd_murmur(d, seed=0, lines=None, n=8, cutoff=900.0, whisper=False, level_shape=None):
    """Many townsfolk at once, not quite intelligible (low-passed), or whispering (pitch removed)."""
    lines = lines or ["Well, I never.", "Did you hear about that?", "Oh, my goodness.", "Hmm, hmm.", "That's what they say.",
                      "I don't know about that.", "Really? Really!", "Who told you?", "Oh dear, oh dear."]
    out = np.zeros((n_of(d), 2), np.float32)
    rnd = np.random.default_rng(seed)
    for k in range(n):
        txt = lines[k % len(lines)]
        v = crowd_voice(txt, k, semis=rnd.uniform(-2, 2), speed=rnd.uniform(0.98, 1.12))
        v = whisperize(v, seed + k) if whisper else fftfilt(v, chain(lp(cutoff, 2), hp(120)))
        t0 = rnd.uniform(-0.3, max(0.1, d - len(v) / SR * 0.6))
        place(out, pan(v, rnd.uniform(-0.8, 0.8)), max(0, t0), rnd.uniform(0.5, 1.0))
    if level_shape is not None:
        out *= level_shape(T(d))[:, None]
    return reverb(out, rt60=0.9, mix=0.3)[:n_of(d)]


def glitter(d, n=14, seed=0, lo=3000, hi=9000):
    out = np.zeros(n_of(d), np.float32)
    rnd = np.random.default_rng(seed)
    for k in range(n):
        f = rnd.uniform(lo, hi)
        p = ping(0.5, [(f, 1, 0.12), (f * 2.76, 0.3, 0.05)], seed + k)
        place(out, p, rnd.uniform(0, max(0.01, d - 0.3)), rnd.uniform(0.2, 0.6))
    return out


# ================================================================ the effects (one per timeline name)
def fx_foghorn_far(ev, c):
    x = foghorn(3.6, 92, 650)
    return reverb(pan(x, -0.15), rt60=3.2, mix=0.55, pre=0.08)


def fx_foghorn_near(ev, c):
    x = foghorn(3.2, 104, 1900, seed=2)
    return reverb(pan(x, 0.25), rt60=2.2, mix=0.3, pre=0.03)


def fx_tink(ev, c):
    f = 3600 * (1 + 0.04 * (ev["i"] % 3))
    x = ping(0.6, [(f, 1, 0.22), (f * 1.52, 0.5, 0.15), (f * 2.41, 0.3, 0.08), (f * 3.9, 0.12, 0.05)], ev["i"])
    return reverb(pan(x, 0.1), rt60=0.8, mix=0.2)


def fx_swirl(ev, c):
    d = 1.8
    x = whoosh(d, 250, 7000, q=2.0, seed=3, shape=0.8)
    x = x + 0.5 * fit(glitter(d - 0.2, 22, 3, 2500, 8000), d) * np.linspace(0.3, 1.0, n_of(d))
    end = ping(1.2, [(2093, 1, 0.5), (3136, 0.6, 0.4), (4186, 0.4, 0.3)])
    out = fit(x, d + 1.2)
    place(out, end, d - 0.15, 0.6)
    p = np.linspace(-0.6, 0.6, len(out))
    return reverb(pan(out, np.sin(p * 4) * 0.6), rt60=1.4, mix=0.3)


def fx_gulls(ev, c):
    d = max(6.0, c["shot_left"])
    out = np.zeros((n_of(d), 2), np.float32)
    rnd = np.random.default_rng(11)
    t = 0.1
    k = 0
    while t < d - 0.5:
        g = gull_call(k, "kyow", rnd.uniform(0.9, 1.1))
        place(out, pan(g, rnd.uniform(-0.9, 0.9)), t, rnd.uniform(0.3, 1.0))
        if rnd.random() < 0.4:
            place(out, pan(gull_call(k + 50, "kyow"), rnd.uniform(-0.9, 0.9)), t + 0.45, 0.5)
        t += rnd.uniform(0.9, 2.2)
        k += 1
    return reverb(out, rt60=1.8, mix=0.35, pre=0.05)


def fx_waves(ev, c):
    return wave_bed(max(4.0, c["shot_left"] + 2.0), seed=ev["i"] + 3)


def fx_waves_soft(ev, c):
    return wave_bed(max(4.0, c["shot_left"] + 2.0), seed=ev["i"] + 9, calm=0.6)


def fx_yawn_horn(ev, c):
    d = 2.8
    t = T(d)
    f = glide(d, [(0, 70), (0.6, 112), (1.5, 128), (2.3, 84), (d, 66)]) * (1 + 0.012 * np.sin(2 * np.pi * 4.5 * t))
    x = osc(f, saw_h(30, 0.85)) + 0.5 * osc(f * 1.008, saw_h(30, 0.85), 0.5)
    x = fftfilt(x, chain(lp(1300, 2), peakeq(330, 1.2, 5), hp(40)))
    x *= adsr(d, a=0.5, dk=0.4, s=0.9, r=0.7)
    rattle = np.zeros(n_of(d), np.float32)
    rnd = np.random.default_rng(4)
    for k in range(int(1.6 * 26)):
        tk = 0.7 + k / 26 + rnd.uniform(0, 0.01)
        cl = fftfilt(white(0.03, k), chain(bp(rnd.uniform(2500, 4200), 3))) * decay(0.03, 0.004)
        place(rattle, cl, tk, 0.2 * np.sin(np.pi * k / 41.6))
    out = pan(x, 0) + widen(rattle, 12)
    return reverb(out, rt60=2.0, mix=0.3)


def fx_skid(ev, c):
    d = 0.7
    t = T(d)
    sq = osc(1750 + 120 * lfo(d, 30, 2), ((1, 1), (2, 0.3), (3, 0.15))) * adsr(d, 0.02, 0.1, 0.6, 0.35)
    sc = fftfilt(white(d, 5), chain(bp(3200, 1.5))) * adsr(d, 0.01, 0.1, 0.5, 0.4)
    clink = ping(0.4, [(3100, 1, 0.12), (4800, 0.5, 0.08)])
    out = fit(sq * 0.35 + sc * 0.6, d + 0.4)
    place(out, clink, d - 0.05, 0.5)
    return reverb(pan(out, np.linspace(-0.4, 0.2, len(out))), rt60=0.7, mix=0.15)


def fx_puff(ev, c):
    x = puff_burst(0.35, 1900, ev["i"])
    out = fit(x, 0.6)
    place(out, glitter(0.3, 5, ev["i"], 5000, 9000), 0.05, 0.5)
    return reverb(pan(out, 0.15), rt60=0.6, mix=0.15)


def fx_chime_giggle(ev, c):
    notes = [(0.00, 0.3, 84, 70), (0.09, 0.3, 88, 66), (0.18, 0.3, 91, 64), (0.30, 0.3, 88, 60), (0.40, 0.3, 91, 62),
             (0.50, 0.5, 96, 58)]
    a = gm(notes, 8, 1.6, reverb_send=70)          # celesta
    b = gm([(t + 0.02, d, p + 12, v - 20) for t, d, p, v in notes], 9, 1.6)   # glockenspiel sparkle on top
    return a + 0.4 * b


def fx_zip_by(ev, c):
    d = 1.3
    t = T(d)
    buzz = osc(210 + 10 * lfo(d, 3, 1), saw_h(18, 1.0)) * (0.6 + 0.4 * np.sin(2 * np.pi * 32 * t))
    buzz = fftfilt(buzz, chain(bp(1200, 0.6), hp(150)))
    x = doppler(buzz, lambda tt: np.sqrt(1.0 + (14.0 * (tt - d / 2)) ** 2))
    x *= adsr(d, 0.1, 0.05, 1.0, 0.2)
    out = pan(x, np.linspace(-0.95, 0.95, len(x)))
    out += pan(fit(glitter(0.6, 6, ev["i"], 6000, 10000), d), 0.6) * 0.3
    return out


def fx_water_lap(ev, c):
    return lap_bed(max(3.0, c["shot_left"] + 1.0), seed=ev["i"] + 2)


def fx_cap_click(ev, c):
    out = np.zeros(n_of(0.6), np.float32)
    for k in range(4):        # the thread turning
        r = fftfilt(white(0.02, k + 3), chain(bp(5200, 3))) * decay(0.02, 0.003)
        place(out, r, 0.03 + k * 0.055, 0.25)
    click = ping(0.25, [(2900, 1, 0.03), (4400, 0.6, 0.02), (900, 0.5, 0.04)])
    click += fftfilt(white(0.25, 9), hp(2000)) * decay(0.25, 0.004)
    place(out, click, 0.27, 1.0)
    return reverb(pan(out, 0.05), rt60=0.5, mix=0.15)


def fx_gasp_puff(ev, c):
    out = fit(gasp(0.4, 950, 2200, 1, 1.15), 1.0)
    place(out, puff_burst(0.5, 1500, 4), 0.32, 1.2)
    place(out, glitter(0.5, 8, 2, 4000, 9000), 0.35, 0.4)
    return reverb(pan(out, 0.0), rt60=1.0, mix=0.25)


def fx_scurry(ev, c):
    d = 2.2
    out = np.zeros(n_of(d), np.float32)
    rnd = np.random.default_rng(7)
    t = 0.0
    k = 0
    while t < d - 0.1:
        f = rnd.uniform(1500, 2300)
        tap = ping(0.06, [(f, 1, 0.012), (f * 2.3, 0.4, 0.008), (380, 0.6, 0.02)], k)
        place(out, tap, t, (1 - t / d) ** 1.5)
        t += 1 / 11.5 + rnd.uniform(-0.01, 0.01)
        k += 1
    out = tvf(out, lambda tc, f: lp(6000 - 4500 * min(1, max(0, tc) / d))(f))
    return reverb(pan(out, np.linspace(0, -0.6, len(out))), rt60=1.1, mix=0.3)


def fx_maraca(ev, c):
    d = 2.6
    out = np.zeros(n_of(d), np.float32)
    rnd = np.random.default_rng(3)
    t = 0.0
    k = 0
    while t < d:
        burst = fftfilt(granular(0.09, 900, k), chain(hp(4000), bp(7000, 0.8))) * decay(0.09, 0.03, a=0.004)
        place(out, burst, t, 1.0 if k % 2 == 0 else 0.6)
        t += 0.125 + rnd.uniform(-0.01, 0.01)
        k += 1
    return reverb(pan(out * adsr(d, 0.05, 0.1, 1, 0.4), 0.1), rt60=0.6, mix=0.15)


def fx_pop3(ev, c):
    out = np.zeros(n_of(0.9), np.float32)
    for k, (t0, f0) in enumerate(((0.0, 260), (0.17, 330), (0.34, 200))):
        d = 0.12
        s = osc(glide(d, [(0, f0), (d, f0 * 3.2)])) * decay(d, 0.04, a=0.002)
        place(out, s, t0, 1.0)
    p = np.array([-0.5] * n_of(0.17) + [0.5] * n_of(0.17) + [0.0] * (n_of(0.9) - 2 * n_of(0.17)))[:n_of(0.9)]
    return reverb(pan(out, p), rt60=0.6, mix=0.15)


def fx_pop_big(ev, c):
    d = 0.6
    body = osc(glide(d, [(0, 520), (0.05, 260), (d, 140)]), ((1, 1), (2, 0.25))) * decay(d, 0.09, a=0.001)
    snap = fftfilt(white(0.05, 2), chain(hp(1200), bp(3000, 0.7))) * decay(0.05, 0.006, a=0.0005)
    out = fit(body, d)
    place(out, snap, 0, 1.4)
    place(out, puff_burst(0.4, 1400, 8), 0.02, 0.6)
    return reverb(pan(out, 0), rt60=0.8, mix=0.2)


def fx_puff_fog(ev, c):
    d = 1.4
    x = colored(d, ev["i"] + 20, -4)
    x = tvf(x, lambda tc, f: lp(300 + 900 * np.exp(-max(0, tc) / 0.35))(f) * hp(45)(f))
    x *= adsr(d, a=0.12, dk=0.25, s=0.55, r=0.9)
    air = fftfilt(white(d, ev["i"] + 40), chain(bp(2600, 0.8))) * adsr(d, 0.05, 0.2, 0.2, 0.9) * 0.25
    return reverb(widen(x + air, 8), rt60=1.6, mix=0.35)


def fx_gasp_duo(ev, c):
    out = np.zeros(n_of(0.8), np.float32)
    place(out, gasp(0.42, 900, 2100, 3, 1.2), 0.0, 1.0)
    place(out, gasp(0.40, 760, 1750, 4, 0.95), 0.09, 0.85)
    return reverb(widen(out, 11), rt60=0.8, mix=0.2)


def fx_faint_thud(ev, c):
    d = 1.0
    th = osc(glide(0.4, [(0, 120), (0.4, 48)])) * decay(0.4, 0.09, a=0.002)
    th += fftfilt(white(0.4, 1), lp(500)) * decay(0.4, 0.03) * 0.6
    out = fit(th, d)
    for k in range(5):     # the tin lantern's handle rattling
        r = ping(0.08, [(2600 + 300 * k, 1, 0.02), (4100, 0.4, 0.01)], k)
        place(out, r, 0.06 + k * 0.07, 0.35 * (1 - k / 6))
    return reverb(pan(out, -0.2), rt60=0.8, mix=0.2)


def fx_shutters(ev, c):
    d = 1.8
    out = np.zeros((n_of(d), 2), np.float32)
    rnd = np.random.default_rng(5)
    for k in range(6):
        sd = 0.25
        s = fftfilt(white(sd, k + 9), chain(bp(rnd.uniform(160, 260), 1.6))) * decay(sd, 0.05, a=0.001)
        s += fftfilt(white(sd, k + 30), hp(1800)) * decay(sd, 0.008) * 0.5
        place(out, pan(s, rnd.uniform(-0.9, 0.9)), 0.05 + k * 0.24 + rnd.uniform(0, 0.08), rnd.uniform(0.5, 1.0))
    return reverb(out, rt60=1.0, mix=0.3)


def fx_spotlight_on(ev, c):
    d = 1.0
    out = fit(whoosh(0.45, 300, 1800, 1.5, 4), d) * 0.5
    thunk = osc(glide(0.3, [(0, 160), (0.3, 70)])) * decay(0.3, 0.06) + fftfilt(white(0.3, 3), chain(bp(2500, 1.2))) * decay(0.3, 0.01)
    place(out, thunk, 0.4, 1.0)
    return reverb(pan(out, np.linspace(-0.5, 0.1, len(out))), rt60=1.0, mix=0.25)


def fx_spotlight_swing(ev, c):
    x = whoosh(0.7, 300, 1600, 1.3, 6)
    return reverb(pan(x, np.linspace(0.6, -0.6, len(x))), rt60=0.8, mix=0.2)


def fx_whoosh_turn(ev, c):
    x = whoosh(0.4, 500, 2600, 1.6, 8)
    return reverb(pan(x, np.linspace(-0.3, 0.3, len(x))), rt60=0.6, mix=0.15)


def fx_laugh_gulls(ev, c):
    d = 2.0
    out = np.zeros((n_of(d), 2), np.float32)
    for k, (who, txt, p, t0) in enumerate((("GILLY", "Ha ha ha ha!", -0.5, 0.0), ("GULLY", "Ha ha ha ha ha!", 0.5, 0.08),
                                           ("GUS", "Huh. Huh. Huh.", 0.0, 0.35))):
        v = say(who, txt, ("mocking",))
        place(out, pan(v, p), t0, 0.9 if who != "GUS" else 0.7)
    rnd = np.random.default_rng(9)
    for k in range(5):     # and the gull in them, cackling
        place(out, pan(gull_call(100 + k, "ha"), rnd.uniform(-0.6, 0.6)), 0.1 + k * 0.2, 0.35)
    return reverb(out, rt60=0.9, mix=0.2)


def fx_spotlight_off(ev, c):
    d = 1.2
    click = fftfilt(white(0.2, 1), chain(bp(2200, 1.3))) * decay(0.2, 0.008, a=0.0005)
    click += osc(glide(0.2, [(0, 120), (0.2, 60)])) * decay(0.2, 0.05) * 0.8
    out = fit(click, d)
    drop = fftfilt(colored(0.9, 4, -5), lp(250)) * adsr(0.9, 0.02, 0.2, 0.3, 0.6) * 0.3
    place(out, drop, 0.03, 1.0)
    return reverb(pan(out, 0), rt60=1.4, mix=0.35)


def fx_whisper_fog(ev, c):
    """The wisp says it, then splits into three that each say it again."""
    d = max(3.0, c["shot_left"])
    out = np.zeros((n_of(d), 2), np.float32)
    one = whisperize(say("GILLY", "is scared... of the dark!", ("",)), 1)
    place(out, pan(one, 0.0), 0.1, 1.0)
    for k, p in enumerate((-0.7, 0.0, 0.7)):
        v = whisperize(say(("GILLY", "GULLY", "GUS")[k], "is scared of the dark!", ("",)), 10 + k)
        place(out, pan(v, p), 1.25 + k * 0.17, 0.6)
    return reverb(out, rt60=1.8, mix=0.45)


def fx_clump_shake(ev, c):
    d = 1.8
    out = np.zeros(n_of(d), np.float32)
    for k in range(10):
        th = fftfilt(granular(0.07, 300, k, kernel_ms=6), chain(lp(700), hp(90))) * decay(0.07, 0.02, a=0.003)
        th += osc(np.full(n_of(0.07), 180.0 + 10 * (k % 2))) * decay(0.07, 0.015) * 0.3
        place(out, th, k * 0.15, 1.0 if k % 2 == 0 else 0.7)
    return reverb(pan(out * adsr(d, 0.01, 0.2, 0.8, 0.5), 0.05), rt60=0.6, mix=0.15)


def fx_light_thunk(ev, c):
    d = 2.4
    boom = osc(glide(1.0, [(0, 85), (1.0, 55)]), ((1, 1), (2, 0.3))) * decay(1.0, 0.35, a=0.01)
    warm = gm([(0.15, 2.0, 62, 50), (0.15, 2.0, 66, 46), (0.15, 2.0, 69, 46), (0.15, 2.0, 74, 40)], 94, d)  # halo pad
    out = pan(fit(boom, d), 0) + warm * 0.5
    return reverb(out, rt60=1.8, mix=0.3)


def fx_story_light_on(ev, c):
    d = 2.6
    harp = gm([(i * 0.045, 1.6, p, 60) for i, p in enumerate([62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88])], 46, d, reverb_send=80)
    sw = pan(fit(whoosh(1.3, 200, 2500, 1.0, 12, shape=1.4), d), 0) * 0.35
    return harp + sw + pan(fit(glitter(1.5, 16, 4, 3500, 9000), d), 0.2) * 0.3


def fx_whisper_chain(ev, c):
    d = max(3.0, c["shot_left"])
    out = np.zeros((n_of(d), 2), np.float32)
    phrases = [("GILLY", "He's never going to die."), ("GULLY", "Did you hear? John won't die."),
               ("BRASS", "Never going to die."), ("LUMI", "He won't ever die."), ("GUS", "Never... die...")]
    for k, (who, txt) in enumerate(phrases):
        v = whisperize(say(who, txt, ("",)), 30 + k)
        place(out, pan(v, -0.85 + 1.7 * k / (len(phrases) - 1)), 0.2 + k * 0.55, 0.8)
    return reverb(out, rt60=1.5, mix=0.4)


def fx_tower_laugh(ev, c):
    """Beacon laughs (his voice is the dialogue line); this is the tower shaking with it."""
    d = 2.6
    t = T(d)
    rum = fftfilt(colored(d, 3, -6), chain(lp(140, 2), hp(28)))
    rum *= (0.55 + 0.45 * np.maximum(0, np.sin(2 * np.pi * 4.6 * t))) * adsr(d, 0.08, 0.3, 0.8, 0.9)
    rattle = np.zeros(n_of(d), np.float32)
    rnd = np.random.default_rng(2)
    for k in range(int(d * 18)):
        cl = ping(0.05, [(rnd.uniform(2200, 3800), 1, 0.012)], k)
        place(rattle, cl, k / 18 + rnd.uniform(0, 0.02), 0.2 * (1 - k / (d * 18)))
    return reverb(pan(rum, 0) + widen(rattle, 14), rt60=1.6, mix=0.3)


def fx_clump_crack(ev, c):
    d = 2.0
    crack = granular(0.07, 9000, 4, kernel_ms=0.6) * decay(0.07, 0.02, a=0.001)
    crack = fftfilt(crack, hp(900))
    ring = ping(1.0, [(2480, 1, 0.25), (3710, 0.6, 0.18), (5230, 0.4, 0.12)])
    out = fit(crack, d)
    place(out, ring, 0.01, 0.35)
    pour = fftfilt(granular(1.4, 2500, 7), chain(hp(2500), bp(6000, 0.7))) * adsr(1.4, 0.05, 0.3, 0.6, 0.8)
    place(out, pour, 0.12, 0.45)
    place(out, glitter(1.2, 12, 9, 4500, 9500), 0.15, 0.35)
    return reverb(pan(out, 0), rt60=1.0, mix=0.25)


def fx_whispers_crowd(ev, c):
    d = max(4.0, c["shot_left"] + 1.0)
    lines = ["Did you hear?", "A monster, they say.", "Falling into the sea!", "Tentacles!", "Last night, he said.",
             "Beacon's going out.", "I heard it from a crab.", "Is it true?", "Shh, listen."]
    return crowd_murmur(d, seed=21, lines=lines, n=10, whisper=True)


def fx_bell(ev, c):
    """The harbor bell, rung twice: hum, prime, tierce, quint and nominal partials of a cast bell."""
    d = 5.5
    f0 = 330.0
    parts = [(0.5, 0.5, 3.0), (1.0, 1.0, 2.2), (1.183, 0.7, 1.6), (1.506, 0.45, 1.3), (2.0, 0.6, 1.1),
             (2.514, 0.3, 0.8), (2.662, 0.25, 0.7), (3.011, 0.2, 0.5), (4.166, 0.12, 0.35)]
    out = np.zeros(n_of(d), np.float32)
    for k, t0 in enumerate((0.05, 0.75)):
        strike = ping(d - t0, [(f0 * r, a, tau) for r, a, tau in parts], k)
        strike[:n_of(0.03)] += fftfilt(white(0.03, k), hp(2000)) * decay(0.03, 0.004) * 0.3      # the clapper's hit
        place(out, strike, t0, 1.0 if k == 0 else 0.85)
    return reverb(pan(out, 0.1), rt60=2.6, mix=0.35, pre=0.03)


def fx_murmur(ev, c):
    d = max(3.0, c["shot_left"])
    lines = ["Hmph.", "Well!", "He started it?", "All of it?", "Oh, Pinch.", "Hmm.", "I don't know.", "Tsk, tsk."]
    return crowd_murmur(d, seed=33, lines=lines, n=8, cutoff=1100,
                        level_shape=lambda t: np.interp(t, [0, 0.4, 2.0, d], [0.2, 1.0, 0.7, 0.15]))


def fx_ice_slide(ev, c):
    """Brass slides out onto the rime (0.5 s in), spins, and clanks."""
    d = 2.0
    sd = 0.95
    t = T(sd)
    scrape = fftfilt(white(sd, 3), chain(bp(1900, 1.0))) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    squeak = osc(1300 + 600 * np.sin(2 * np.pi * 2.6 * t), ((1, 1), (2, 0.3))) * 0.18
    s = (scrape + squeak) * adsr(sd, 0.05, 0.1, 0.8, 0.3)
    out = np.zeros(n_of(d), np.float32)
    place(out, s, 0.5, 1.0)
    clank = ping(0.6, [(610, 1, 0.25), (1380, 0.7, 0.18), (2470, 0.5, 0.1), (3600, 0.3, 0.06)], 2)
    place(out, clank, 1.42, 0.8)
    place(out, ping(0.4, [(890, 1, 0.15), (1990, 0.5, 0.08)], 3), 1.62, 0.4)
    return reverb(pan(out, np.linspace(-0.2, 0.3, len(out))), rt60=1.1, mix=0.2)


def fx_salt_pour(ev, c):
    d = c["pour_len"]
    t = T(d)
    g = granular(d, 2600, ev["i"] + 4) * (0.8 + 0.2 * lfo(d, 2.0, ev["i"]))
    x = fftfilt(g, chain(hp(1800), bp(5200, 0.6))) + 0.35 * fftfilt(granular(d, 600, ev["i"] + 9, 4), chain(bp(900, 1.0)))
    return pan(fade(x, 0.15, 0.5), 0.05)


def fx_ice_hiss(ev, c):
    d = c["pour_len"]
    t = T(d)
    hiss = fftfilt(white(d, 6), chain(hp(3200), lp(12000)))
    env = np.interp(t, [0, 0.3, 1.6, d], [0, 1.0, 0.45, 0.4])
    crackle = fftfilt(granular(d, 70, 8, kernel_ms=0.8), hp(1500)) * 1.5
    return widen(fade((hiss * (0.7 + 0.3 * lfo(d, 3, 2)) + crackle) * env, 0.05, 0.6), 6)


def fx_beacon_hum(ev, c):
    """Beacon's hum is in the score (lumi_verse, on voice 'oohs'): nothing to add here."""
    return np.zeros((n_of(0.1), 2), np.float32)


def fx_basket_roll(ev, c):
    d = 1.9
    out = np.zeros(n_of(d), np.float32)
    creak = osc(glide(0.35, [(0, 300), (0.35, 210)]), saw_h(10, 1.2)) * adsr(0.35, 0.05, 0.1, 0.7, 0.15)
    place(out, fftfilt(creak, bp(900, 1.2)) * 0.5, 0.0, 1.0)
    rnd = np.random.default_rng(4)
    t = 0.3
    k = 0
    while t < d - 0.2:   # rolling: wicker crackle on every turn, slowing
        b = fftfilt(granular(0.12, 2200, k, kernel_ms=1.2), chain(bp(3000, 0.8))) * decay(0.12, 0.05, a=0.005)
        b += osc(np.full(n_of(0.12), 140.0)) * decay(0.12, 0.03) * 0.6
        place(out, b, t, 1 - (t / d) * 0.6)
        t += 0.22 + 0.12 * (t / d) + rnd.uniform(-0.02, 0.02)
        k += 1
    return reverb(pan(out, np.linspace(0.0, -0.8, len(out))), rt60=0.9, mix=0.2)


def fx_flame_whoosh(ev, c):
    d = 2.8
    x = colored(d, 5, -2)
    x = tvf(x, lambda tc, f: lp(220 * (5200 / 220) ** np.clip(max(0, tc) / 0.35, 0, 1) if tc < 0.6 else 1800 + 3400 * np.exp(-(tc - 0.6) / 0.5))(f) * hp(70)(f))
    x *= adsr(d, a=0.12, dk=0.4, s=0.5, r=1.6)
    crackle = fftfilt(granular(d, 45, 3, kernel_ms=1.0), hp(1200)) * adsr(d, 0.3, 0.2, 0.7, 1.5) * 2.0
    return reverb(widen(x + crackle, 10), rt60=1.4, mix=0.25)


def fx_toot_toot(ev, c):
    """Three boats answer, each with two toots of its own horn."""
    d = 3.4
    out = np.zeros((n_of(d), 2), np.float32)
    for k, (f, t0, p) in enumerate(((233.0, 0.0, -0.6), (277.0, 0.8, 0.0), (311.0, 1.55, 0.6))):
        for j in range(2):
            td = 0.26 if j == 0 else 0.42
            x = osc(np.full(n_of(td), f), saw_h(14, 1.1)) + osc(np.full(n_of(td), f * 1.5), saw_h(8, 1.2)) * 0.5
            x = fftfilt(x, chain(lp(1700), peakeq(f * 2, 2, 4))) * adsr(td, 0.03, 0.05, 0.9, 0.08)
            place(out, pan(x, p), t0 + j * 0.36, 0.9)
    return reverb(out, rt60=2.4, mix=0.45, pre=0.06)


def fx_cheer(ev, c):
    d = 3.4
    out = np.zeros((n_of(d), 2), np.float32)
    shouts = ["Hooray!", "They're home!", "Yay!", "Woo-hoo!", "Hooray!", "Hurrah!", "Yes!"]
    rnd = np.random.default_rng(12)
    for k, s in enumerate(shouts):
        v = crowd_voice(s, k, semis=rnd.uniform(-1, 3), speed=1.1)
        place(out, pan(v, rnd.uniform(-0.8, 0.8)), rnd.uniform(0.0, 0.5), rnd.uniform(0.6, 1.0))
    kid = crowd_voice("Yaaay!", 4, semis=7, speed=1.0)            # the lantern-kid, lifted high
    place(out, pan(kid, 0.35), 0.55, 0.9)
    claps = np.zeros(n_of(d), np.float32)
    for k in range(int(d * 26)):
        place(claps, clap(k, 1), k / 26 + rnd.uniform(0, 0.03), rnd.uniform(0.3, 1.0))
    out += widen(claps * adsr(d, 0.3, 0.5, 0.7, 1.4), 13) * 0.5
    return reverb(out, rt60=1.0, mix=0.3)


def fx_salt_refill(ev, c):
    """Salt pouring into a glass jar: the cavity's note rises as it fills; a sparkle when he's full."""
    d = 2.2
    g = granular(d, 3000, 5)
    x = tvf(g, lambda tc, f: (bp(600 * (2400 / 600) ** np.clip(max(0, tc) / 1.7, 0, 1), 4)(f) * 0.8 + hp(3000)(f) * 0.4))
    x *= adsr(d, 0.1, 0.1, 1.0, 0.4)
    out = fit(x, d + 1.0)
    place(out, ping(1.0, [(2637, 1, 0.4), (3951, 0.6, 0.3), (5274, 0.4, 0.2)]), d - 0.2, 0.5)
    place(out, glitter(0.8, 9, 6, 5000, 10000), d - 0.15, 0.3)
    return reverb(pan(out, 0.1), rt60=0.9, mix=0.2)


def fx_shimmer(ev, c):
    d = 3.2
    notes = [(i * 0.06, 2.4, p, 50) for i, p in enumerate([74, 78, 81, 85, 86, 90, 93, 97, 98])]
    a = gm(notes, 9, d, reverb_send=90)
    pad = gm([(0.0, 2.8, 62, 40), (0.0, 2.8, 69, 36), (0.0, 2.8, 73, 34), (0.0, 2.8, 78, 32)], 94, d)
    return a * 0.7 + pad * 0.5


def fx_firework(ev, c):
    d = 3.6
    out = np.zeros((n_of(d), 2), np.float32)
    for k, (t0, p) in enumerate(((0.0, -0.5), (0.45, 0.4), (0.85, 0.0))):
        wd = 0.7
        wh = osc(glide(wd, [(0, 700), (wd, 2600)])) * adsr(wd, 0.05, 0.1, 0.7, 0.1) * 0.25
        wh += fftfilt(white(wd, k), bp(3000, 2)) * 0.1 * adsr(wd, 0.05, 0.1, 0.7, 0.1)
        bang = fftfilt(white(0.8, k + 5), lp(1800)) * decay(0.8, 0.12, a=0.002)
        bang += osc(glide(0.8, [(0, 90), (0.8, 40)])) * decay(0.8, 0.2) * 0.8
        crackle = fftfilt(granular(1.3, 160, k + 9, kernel_ms=0.7), hp(2000)) * decay(1.3, 0.5, a=0.05) * 2.5
        place(out, pan(wh, p), t0, 1.0)
        place(out, pan(bang, p), t0 + wd, 0.9)
        place(out, widen(crackle, 9), t0 + wd + 0.1, 0.8)
    return reverb(out, rt60=1.8, mix=0.35)


def fx_clap_beat(ev, c):
    """Claps on beats 2 and 4 of the 'mission' cue, so the viewer can say the verse in time."""
    d = c["shot_left"]
    out = np.zeros(n_of(d + 0.5), np.float32)
    cue = next((m for m in c["tl"]["music"] if m["name"] == "mission"), None)
    bpm = 100.0
    beat = 60.0 / bpm
    t0 = cue["start"] if cue else ev["t"]
    k = int(np.ceil((ev["t"] - t0) / beat))
    while t0 + k * beat < ev["t"] + d - 0.3:
        if k % 2 == 1:
            place(out, clap(k, 4), t0 + k * beat - ev["t"], 1.0)
        k += 1
    return reverb(widen(out, 8), rt60=0.8, mix=0.25)


def fx_bottle_tonk(ev, c):
    x = ping(0.6, [(310, 1, 0.09), (870, 0.45, 0.05), (1650, 0.25, 0.03), (2900, 0.15, 0.015)], ev["i"])
    x += fftfilt(white(0.6, ev["i"]), bp(220, 1.5)) * decay(0.6, 0.02) * 0.7
    return reverb(pan(x * (1.0 if ev["k"] == 0 else 0.85), 0.25), rt60=0.7, mix=0.2)


def fx_flicker(ev, c):
    d = 1.1
    t = T(d)
    x = fftfilt(colored(d, 4, -1.5), chain(bp(1300, 0.8)))
    am = np.clip(np.sin(2 * np.pi * 14 * t + 3 * lfo(d, 4, 1)), 0, 1) ** 2
    crackle = fftfilt(granular(d, 30, 5, 1.0), hp(1500)) * 1.5
    return reverb(pan((x * am + crackle) * adsr(d, 0.03, 0.2, 0.8, 0.4), 0.2), rt60=0.7, mix=0.2)


def fx_low_note(ev, c):
    d = 4.2
    bass = gm([(0.0, 3.6, 26, 90), (0.0, 3.6, 38, 70)], 43, d, reverb_send=60)          # contrabass D
    timp = gm([(0.0 + k * 0.08, 0.08, 38, 30 + k * 3) for k in range(18)], 47, d)       # a soft timpani roll
    return bass + timp * 0.5


# ================================================================ ambience beds, per scene
BEDS = {
    "SC01": ("wind_sea", 0.8), "SC03": ("harbor_day", 1.0), "SC04": ("under_dock", 1.0), "SC05": ("hill_dusk", 0.8),
    "SC06": ("harbor_dusk", 0.7), "SC07": ("harbor_dusk", 0.8), "SC08": ("fog_night", 1.0), "SC09": ("high_wind", 0.7),
    "SC11": ("fog_night", 1.0), "SC12": ("square_fog", 0.9), "SC13": ("fog_night", 0.6), "SC14": ("fog_night", 1.0),
    "SC15": ("fog_night", 0.9), "SC16": ("harbor_night", 0.9), "SC17": ("dawn", 1.0), "SC19": ("harbor_day", 0.5),
    "SC20": ("harbor_dusk", 0.9),
}


def bed(kind, d, seed):
    if kind == "wind_sea":
        return wind_bed(d, seed, 380) * 0.8 + wave_bed(d, seed, calm=0.5) * 0.5
    if kind == "harbor_day":
        b = wave_bed(d, seed, calm=0.3) * 0.8
        rnd = np.random.default_rng(seed)
        t = rnd.uniform(2, 6)
        while t < d - 1:
            place(b, pan(gull_call(int(t * 10), "kyow", rnd.uniform(0.85, 1.1)), rnd.uniform(-0.9, 0.9)) * 0.12, t)
            t += rnd.uniform(5, 12)
        return b
    if kind == "under_dock":
        return lap_bed(d, seed) * 0.9 + wave_bed(d, seed, calm=0.7) * 0.25
    if kind == "hill_dusk":
        return wind_bed(d, seed, 600) * 0.6 + wave_bed(d, seed, calm=0.6) * 0.3
    if kind == "harbor_dusk":
        return wave_bed(d, seed, calm=0.5) * 0.7 + lap_bed(d, seed + 1, 0.4) * 0.3
    if kind == "fog_night":
        return wind_bed(d, seed, 320) * 0.7 + lap_bed(d, seed + 2, 0.5) * 0.35
    if kind == "high_wind":
        return wind_bed(d, seed, 700, whistle=True) * 0.8
    if kind == "square_fog":
        loop = fade(crowd_murmur(24.0, seed + 1, n=14, whisper=True), 1.0, 1.0)
        reps = np.tile(loop, (int(np.ceil(d / 23.0)) + 1, 1))
        return wind_bed(d, seed, 300) * 0.5 + reps[:n_of(d)] * 0.35
    if kind == "harbor_night":
        return wave_bed(d, seed, calm=0.4) * 0.8
    if kind == "dawn":
        return wave_bed(d, seed, calm=0.75) * 0.7 + lap_bed(d, seed + 3, 0.35) * 0.3
    raise KeyError(kind)


# ================================================================ main
def word_time(tl, words, shot, pattern):
    """Absolute time of the first word matching `pattern` in a shot's lines."""
    lines = {l["id"]: l for l in tl["lines"]}
    for s in tl["shots"]:
        if s["name"] != shot:
            continue
        for lid in s["lines"]:
            for w, a, b in words.get(lid, []):
                if re.match(pattern, w.strip(" ,.!?\"'").lower()):
                    return lines[lid]["start"] + a
    return None


def main():
    tl = json.load(open(os.path.join(BUILD, "timeline.json")))
    words = json.load(open(os.path.join(BUILD, "words.json")))
    only = set(sys.argv[1].split(",")) if len(sys.argv) > 1 else None
    os.makedirs(OUT, exist_ok=True)
    shots = {s["name"]: s for s in tl["shots"]}
    events = [dict(x, i=i) for i, x in enumerate(tl["sfx"])]
    # word-timed extras the script's @sfx lines can't place exactly
    t = word_time(tl, words, "w03_pinch_promise", r"^lid")
    if t is not None:
        events.append(dict(name="cap_click", t=t, gain=0.9, shot="w03_pinch_promise", i=len(events)))
    count = {}
    manifest = []
    for ev in events:
        ev["k"] = count.get(ev["name"], 0)
        count[ev["name"]] = ev["k"] + 1
        s = shots[ev["shot"]]
        ctx = dict(tl=tl, shot_left=s["end"] - ev["t"])
        if ev["name"] == "salt_pour" or ev["name"] == "ice_hiss":
            # p02's pour carries on through p03 (no new cue there) to p04's own cue; p04's runs to the shot's end
            nxt = [x["t"] for x in events if x["name"] == ev["name"] and x["t"] > ev["t"] + 0.1]
            ctx["pour_len"] = (nxt[0] - ev["t"] + 0.4) if nxt else ctx["shot_left"] + 0.5
            if ev["name"] == "ice_hiss" and not nxt:
                ctx["pour_len"] = shots["p04_pour_far"]["end"] - ev["t"] + 0.5
        fn = globals()["fx_" + ev["name"]]
        name = f"{ev['i']:03d}_{ev['name']}.wav"
        path = os.path.join(OUT, name)
        manifest.append(dict(file=name, t=round(ev["t"], 3), gain=ev.get("gain", 1.0), kind="sfx", name=ev["name"]))
        if only and ev["name"] not in only:
            continue
        a = norm(fn(ev, ctx), rms_db=-20.0)
        sf.write(path, a, SR)
        print(f"{name:28s} {len(a) / SR:5.2f}s", flush=True)
    # one bed per scene that has one
    scenes = tl["scenes"]
    for k, sc in enumerate(scenes):
        if sc["id"] not in BEDS:
            continue
        kind, g = BEDS[sc["id"]]
        end = scenes[k + 1]["start"] if k + 1 < len(scenes) else tl["duration"]
        d = end - sc["start"] + 1.5
        name = f"bed_{sc['id']}_{kind}.wav"
        manifest.append(dict(file=name, t=round(sc["start"], 3), gain=g, kind="bed", name=kind))
        if only and "beds" not in only and kind not in only:
            continue
        a = norm(fade(bed(kind, d, k + 100), 1.2, 1.5), rms_db=-20.0)
        sf.write(os.path.join(OUT, name), a, SR)
        print(f"{name:28s} {d:5.1f}s", flush=True)
    json.dump(manifest, open(os.path.join(OUT, "sfx.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
