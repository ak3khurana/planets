"""Studio-made sound effects (synthesised here, no outside recordings): rain, thunder, a whoosh, an electric spark,
footsteps on a wooden floor and two dog barks. They replace eight share-alike recordings so the series' audio is
entirely its own or public domain.

    python3 sfxgen.py [names...]      # writes audio/sfx/<name>.wav (48 kHz mono 16-bit, peak -3 dBFS)
"""
import os
import sys

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
OUT = os.environ.get("SFX_OUT") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "sfx")
rng = np.random.default_rng(7)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def bp(x, lo, hi, order=4):
    return signal.sosfilt(signal.butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)


def lp(x, f, order=4):
    return signal.sosfilt(signal.butter(order, f, "lowpass", fs=SR, output="sos"), x)


def hp(x, f, order=4):
    return signal.sosfilt(signal.butter(order, f, "highpass", fs=SR, output="sos"), x)


def pink(n):
    w = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]
    return np.fft.irfft(w / np.sqrt(f), n)


def brown(n):
    w = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]
    return np.fft.irfft(w / f, n)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-12)


def fades(x, a=0.004, b=0.02):
    na, nb = max(1, int(a * SR)), max(1, int(b * SR))
    x = x.copy(); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb) ** 1.5
    return x


def smooth_noise(n, rate, seed=None):
    """slow random wobble between 0 and 1 at about `rate` Hz"""
    k = max(4, int(n / SR * rate) + 4)
    pts = (seed or rng).random(k)
    return np.interp(np.linspace(0, k - 3, n), np.arange(k), pts)


# loudness (RMS dBFS) of the recordings these replace, so every scene's mix levels still hold
RMS = dict(rain_loop=-17.4, thunder_crack=-24.1, thunder_far=-21.5, whoosh=-21.1, spark_pop=-20.7, footsteps_wood=-26.2, dog_bark=-16.0, dog_bark2=-19.2)


def save(name, x, peak_db=-1.0):
    x = hp(x, 20, 2)
    x = x - np.mean(x)
    x = norm(x)
    if name in RMS:   # bring to the target loudness, then round off any peaks above the ceiling
        for _ in range(4):
            x = x * 10 ** ((RMS[name] - 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)) / 20)
            c = 10 ** (peak_db / 20)
            x = np.where(np.abs(x) > 0.7 * c, np.sign(x) * (0.7 * c + 0.3 * c * np.tanh((np.abs(x) - 0.7 * c) / (0.3 * c))), x)
    else:
        x = x * 10 ** (peak_db / 20)
    sf.write(os.path.join(OUT, name + ".wav"), x.astype(np.float32), SR, subtype="PCM_16")
    print(f"{name}: {len(x) / SR:.2f} s")


def loopify(x, xf):
    """equal-power crossfade of the last xf seconds into the head, so the file loops without a seam"""
    n = int(xf * SR); body = x[:-n].copy()
    k = np.linspace(0, np.pi / 2, n)
    body[:n] = body[:n] * np.sin(k) + x[-n:] * np.cos(k)
    return body


# ------------------------------------------------------------------ rain on a window and a roof
def rain_loop():
    dur = 30.0; n = int(dur * SR)
    bed = bp(pink(n), 250, 7000, 2) * (0.75 + 0.25 * smooth_noise(n, 0.3))
    hiss = hp(rng.standard_normal(n), 5000, 2) * 0.08
    x = bed * 0.5 + hiss
    # thousands of tiny drops: short bright ticks
    for _ in range(int(dur * 260)):
        i = rng.integers(0, n - 2000); f = rng.uniform(1800, 6500); L = int(rng.uniform(0.002, 0.007) * SR)
        tt = np.arange(L) / SR
        x[i:i + L] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / (L / SR / 4)) * rng.uniform(0.02, 0.12)
    # heavier drips on the sill: rounder, lower, a little pitch drop
    for _ in range(int(dur * 9)):
        i = rng.integers(0, n - 6000); f0 = rng.uniform(700, 1500); L = int(0.05 * SR)
        tt = np.arange(L) / SR
        ph = 2 * np.pi * np.cumsum(f0 * (1 - 0.35 * tt / 0.05)) / SR
        x[i:i + L] += np.sin(ph) * np.exp(-tt / 0.012) * rng.uniform(0.08, 0.25)
    return loopify(lp(x, 9000, 2), 2.0)


# ------------------------------------------------------------------ thunder
def rumble(n, cut, rate, seed):
    r = lp(brown(n), cut, 4)
    wob = 0.35 + 0.65 * smooth_noise(n, rate, np.random.default_rng(seed)) ** 1.6
    return norm(r) * wob


def thunder_crack():
    dur = 5.7; n = int(dur * SR); t = t_(dur)
    # the crack: a ripping burst of broadband noise made of many fast tears
    crack = np.zeros(n)
    for _ in range(70):
        i = int(abs(rng.normal(0, 0.06)) * SR) + int(0.01 * SR); L = int(rng.uniform(0.004, 0.03) * SR)
        if i + L >= n: continue
        crack[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 3)) * rng.uniform(0.3, 1.0)
    crack = hp(crack, 300, 2) * 0.9 + lp(crack, 1500, 2) * 0.8
    # the boom and the roll that follows
    env = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - 0.06) / 2.0)
    boom = rumble(n, 160, 6, 3) * env * 1.3
    mid = lp(hp(rng.standard_normal(n), 120, 2), 1400, 2) * np.exp(-t / 1.6) * (0.3 + smooth_noise(n, 7) ** 2) * 0.5
    for _ in range(25):   # the sky tearing on after the first crack
        i = int(rng.uniform(0.15, 2.2) * SR); L = int(rng.uniform(0.02, 0.12) * SR)
        mid[i:i + L] += lp(rng.standard_normal(L), 2500, 2) * np.hanning(L) * rng.uniform(0.1, 0.4) * np.exp(-i / SR / 1.2)
    sub = np.sin(2 * np.pi * (38 + 10 * np.exp(-t / 0.3)) * t) * np.exp(-t / 0.8) * 0.5
    x = crack + boom + mid + sub
    return fades(x, 0.002, 1.6)


def thunder_far():
    dur = 7.95; n = int(dur * SR); t = t_(dur)
    env = np.zeros(n)
    for c, a, w in [(0.6, 0.7, 0.9), (1.7, 1.0, 1.4), (3.1, 0.75, 1.3), (4.6, 0.5, 1.6), (6.0, 0.3, 1.5)]:
        env += a * np.exp(-0.5 * ((t - c) / (w / 2)) ** 2)
    x = rumble(n, 120, 4, 11) * env + lp(rng.standard_normal(n), 500, 2) * env * 0.08
    for _ in range(18):   # distant cracks inside the roll
        c = rng.uniform(0.4, 5.5); i = int(c * SR); L = int(rng.uniform(0.05, 0.2) * SR)
        x[i:i + L] += lp(rng.standard_normal(L), 900, 2) * np.hanning(L) * rng.uniform(0.05, 0.18) * np.interp(c, t, env)
    return fades(x, 0.15, 2.0)


# ------------------------------------------------------------------ a whoosh: noise through a band that sweeps up and back
def whoosh():
    dur = 0.48; n = int(dur * SR) + 4096
    x = rng.standard_normal(n)
    f, tt, Z = signal.stft(x, SR, nperseg=1024, noverlap=896)
    u = np.clip(tt / dur, 0, 1)
    centre = 350 + 1900 * np.sin(np.pi * u) ** 1.4
    width = 0.5 + 0.4 * np.sin(np.pi * u)
    for j in range(Z.shape[1]):
        Z[:, j] *= np.exp(-0.5 * (np.log2((f + 1) / centre[j]) / width[j]) ** 2)
    y = signal.istft(Z, SR, nperseg=1024, noverlap=896)[1][:int(dur * SR)]
    tn = t_(dur)
    env = np.sin(np.pi * np.clip(tn / dur, 0, 1)) ** 1.8
    return fades(y * env, 0.01, 0.12)


# ------------------------------------------------------------------ an electric spark: pop, a crackling buzz, gone
def spark_pop():
    dur = 0.6; n = int(dur * SR); t = t_(dur)
    pop = np.zeros(n); pop[int(0.004 * SR)] = 1.0
    pop = bp(pop, 400, 9000, 2) * 30 + lp(np.r_[np.zeros(int(0.004 * SR)), np.exp(-np.arange(n - int(0.004 * SR)) / SR / 0.01)], 300, 2) * 0.4
    f0 = 118 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    saw = 2 * ((np.cumsum(f0) / SR) % 1) - 1
    buzz = bp(np.sign(saw) * 0.5 + saw, 150, 6000, 2)
    crackle = np.zeros(n)
    for _ in range(140):
        i = int(rng.uniform(0.0, 0.32) * SR); L = int(rng.uniform(0.0005, 0.003) * SR)
        crackle[i:i + L] += rng.standard_normal(L) * rng.uniform(0.3, 1)
    crackle = hp(crackle, 1500, 2)
    env = np.exp(-np.maximum(0, t - 0.05) / 0.14) * np.minimum(1, t / 0.004)
    gate = lp(0.55 + 0.45 * (smooth_noise(n, 45) > 0.3), 200, 2)
    x = pop * 0.5 + (buzz * 0.9 * gate + crackle * 0.45) * env
    return fades(x, 0.002, 0.3)


# ------------------------------------------------------------------ footsteps on a wooden floor: heel, toe, the boards answer
def footsteps_wood():
    dur = 3.38; n = int(dur * SR); x = np.zeros(n)
    times = [0.05, 0.70, 1.36, 2.0, 2.66]
    modes = [(96, 0.11, 1.0), (172, 0.08, 0.6), (318, 0.05, 0.4), (540, 0.035, 0.25), (910, 0.02, 0.15)]
    for k, t0 in enumerate(times):
        for dt, amp, bright in [(0.0, 1.0, 1.0), (0.075 + rng.uniform(-0.01, 0.01), 0.45, 1.6)]:
            i = int((t0 + dt + rng.uniform(-0.012, 0.012)) * SR); L = int(0.3 * SR)
            tt = np.arange(L) / SR
            hit = lp(rng.standard_normal(L) * np.exp(-tt / 0.004), 1300 * bright, 2) * 0.6
            body = sum(a * np.sin(2 * np.pi * f * (1 + rng.uniform(-0.03, 0.03)) * tt) * np.exp(-tt / d) for f, d, a in modes)
            s = (hit + body * 0.5) * amp * rng.uniform(0.85, 1.0)
            x[i:i + L] += s[:max(0, min(L, n - i))]
    ir_t = t_(0.45); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.09); ir = lp(ir, 3500, 2); ir[0] = 6.0
    x = signal.fftconvolve(x, ir)[:n]
    return fades(lp(x, 6000, 2), 0.002, 0.15)


# ------------------------------------------------------------------ dog barks: a pulsed voice through a short dog's mouth
def bark(dur, f0s, formants, rough, breath, open_at=0.25):
    n = int(dur * SR); t = t_(dur); u = t / dur
    f0 = np.interp(u, np.linspace(0, 1, len(f0s)), f0s) * (1 + 0.02 * rng.standard_normal(n).cumsum() / np.sqrt(n))
    ph = np.cumsum(f0) / SR
    # glottal-like pulses: sharp closing, rich in harmonics
    frac = ph % 1
    src = np.where(frac < 0.6, np.sin(np.pi * frac / 0.6) ** 2, 0) - 0.3
    src = np.diff(np.r_[0, src]) * SR / 2000
    cyc = np.floor(ph).astype(int)
    src *= 1 + 0.18 * np.random.default_rng(5).standard_normal(cyc.max() + 2)[cyc]   # cycle-to-cycle shimmer
    if rough:   # period doubling makes a rougher, bigger dog
        src *= np.where(cyc % 2 == 0, 1.0, 1 - rough)
    src += hp(rng.standard_normal(n), 900, 2) * np.exp(-t / 0.025) * 0.9                # the harsh burst as the bark starts
    src += rng.standard_normal(n) * breath * (0.3 + frac)
    # the jaw opens fast then closes: formants rise and fall with it
    jaw = np.minimum(1, u / open_at) ** 0.7 * np.clip((1 - u) / 0.45, 0, 1) ** 0.6
    out = np.zeros(n)
    hop = 256
    for j in range(0, n, hop):
        seg = src[j:j + hop * 2]
        if len(seg) < 8: break
        o = np.zeros(len(seg))
        for (fa, fb, bw, g) in formants:
            fc = fa + (fb - fa) * jaw[j]
            b, a = signal.iirpeak(min(fc, SR / 2 - 100), fc / bw, fs=SR)
            o += signal.lfilter(b, a, seg) * g
        w = np.hanning(len(seg))
        out[j:j + len(seg)] += o * w
    env = np.minimum(1, t / 0.008) * np.clip((dur - t) / 0.07, 0, 1) ** 1.3
    return fades(hp(out * env, 150, 2), 0.002, 0.03)


def dog_bark():      # Truth: a bright puppy "arf!"
    return bark(0.22, [560, 780, 820, 640, 460], [(650, 1100, 5, 1.0), (1500, 2100, 7, 0.7), (3000, 3500, 9, 0.35)], rough=0.0, breath=0.18)


def dog_bark2():     # a deeper, rougher "ruff!"
    return bark(0.34, [330, 470, 480, 400, 280], [(480, 820, 4, 1.0), (1150, 1600, 6, 0.7), (2400, 2800, 8, 0.35)], rough=0.35, breath=0.32, open_at=0.2)


ALL = dict(rain_loop=rain_loop, thunder_crack=thunder_crack, thunder_far=thunder_far, whoosh=whoosh, spark_pop=spark_pop,
           footsteps_wood=footsteps_wood, dog_bark=dog_bark, dog_bark2=dog_bark2)

if __name__ == "__main__":
    for name in (sys.argv[1:] or ALL):
        save(name, ALL[name]())
