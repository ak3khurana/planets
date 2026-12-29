"""Original procedural score + sound effects, and the final mix.
Everything is synthesized here, so the soundtrack is 100% original and license-free."""
import functools

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RNG = np.random.default_rng(7)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, order=2):
    sos = butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos")
    return sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = butter(order, fc, "high", fs=SR, output="sos")
    return sosfilt(sos, x)


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos")
    return sosfilt(sos, x)


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na, endpoint=False)
    nd2 = min(nd, max(0, n - na))
    e[na:na + nd2] = np.linspace(1, s, nd2, endpoint=False)
    if nr and n > nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def noise(n, color="white"):
    w = RNG.standard_normal(n)
    if color == "brown":
        b = np.cumsum(w)
        b = hp(b, 20)
        return b / (np.max(np.abs(b)) + 1e-9)
    if color == "pink":
        return lp(w, 2500, 1) * 0.6 + lp(w, 600, 1) * 0.8
    return w * 0.3


# ---------------------------------------------------------------- instruments
@functools.lru_cache(maxsize=4096)
def note(inst, m, dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    if inst == "pluck":
        y = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1), (2, .45), (3, .25), (4, .12)))
        y *= np.exp(-t * 5.5)
    elif inst == "marimba":
        y = np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18)
        y *= np.exp(-t * 6)
    elif inst == "bell":
        y = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3)
             + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6))
        y *= np.exp(-t * 2.2)
    elif inst == "piano":
        y = sum(a * np.sin(2 * np.pi * f * k * t + k) for k, a in ((1, 1), (2, .5), (3, .22), (4, .1), (5, .05)))
        y *= np.exp(-t * 2.6) * (1 - np.exp(-t * 300))
    elif inst == "bass":
        y = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2 * t)
        y *= np.exp(-t * 2.5) * (1 - np.exp(-t * 200))
    elif inst == "brass":
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5 * t)
        ph = 2 * np.pi * f * np.cumsum(vib) / SR
        y = sum(a * np.sin(k * ph) for k, a in ((1, 1), (2, .6), (3, .45), (4, .3), (5, .2), (6, .1)))
        y *= env_adsr(n, .06, .2, .75, .25)
        y = lp(y, 2400)
    else:
        y = np.sin(2 * np.pi * f * t) * np.exp(-t * 3)
    return (y / (np.max(np.abs(y)) + 1e-9)).astype(np.float32)


def drum(kind):
    if kind == "kick":
        n = int(.35 * SR); t = np.arange(n) / SR
        f = 50 + 90 * np.exp(-t * 30)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)).astype(np.float32)
    if kind == "hat":
        n = int(.06 * SR); t = np.arange(n) / SR
        return (hp(RNG.standard_normal(n), 7000) * np.exp(-t * 70) * .35).astype(np.float32)
    if kind == "clap":
        n = int(.18 * SR); t = np.arange(n) / SR
        return (bp(RNG.standard_normal(n), 900, 3000) * np.exp(-t * 25) * .5).astype(np.float32)
    if kind == "boom":
        n = int(1.6 * SR); t = np.arange(n) / SR
        f = 38 + 50 * np.exp(-t * 6)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5)
        return (y + lp(RNG.standard_normal(n), 200) * np.exp(-t * 5) * .3).astype(np.float32)
    raise KeyError(kind)


def place(buf, y, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(y) <= 0:
        return
    j = min(len(buf), i + len(y))
    s = max(0, -i)
    buf[max(i, 0):j] += y[s:j - i] * gain


def pad(chords, seconds_per_chord, dur, octave_shift=0, bright=1800, gain=1.0):
    """Warm detuned pad following a chord list."""
    n = int(dur * SR)
    out = np.zeros(n, np.float32)
    t = np.arange(n) / SR
    seg = seconds_per_chord
    xf = min(1.2, seg * 0.4)
    k = 0
    start = 0.0
    while start < dur:
        ch = chords[k % len(chords)]
        a, b = int(max(0, start - xf) * SR), int(min(dur, start + seg + xf) * SR)
        tt = t[a:b]
        y = np.zeros(b - a)
        for m in ch:
            f = mtof(m + 12 * octave_shift)
            for det in (-0.12, 0.0, 0.13):
                fd = f * 2 ** (det / 12)
                ph = RNG.uniform(0, 6.28)
                y += np.sin(2 * np.pi * fd * tt + ph) + .28 * np.sin(4 * np.pi * fd * tt + ph) + .1 * np.sin(6 * np.pi * fd * tt)
        # crossfade window
        w = np.ones(b - a)
        nx = int(xf * SR)
        if nx > 0:
            w[:nx] = np.sin(np.linspace(0, np.pi / 2, nx)) ** 2 if a > 0 else 1
            w[-nx:] = np.cos(np.linspace(0, np.pi / 2, nx)) ** 2 if b < n else 1
        out[a:b] += (y * w).astype(np.float32)
        start += seg
        k += 1
    out = lp(out, bright).astype(np.float32)
    out /= (np.max(np.abs(out)) + 1e-9)
    return out * gain


# chord shorthands (MIDI)
def tri(root, kind="maj"):
    iv = {"maj": (0, 4, 7), "min": (0, 3, 7), "sus2": (0, 2, 7), "sus4": (0, 5, 7), "maj7": (0, 4, 7, 11),
          "add9": (0, 4, 7, 14), "dim": (0, 3, 6), "min7": (0, 3, 7, 10)}[kind]
    return tuple(root + i for i in iv)


STYLES = {
    # name: (bpm, chords, pad gain, layers)
    "home":    (88, [tri(50), tri(47, "min"), tri(55), tri(57)], ["pad", "arp:pluck", "bass"]),
    "storm":   (60, [tri(38, "min"), tri(34), tri(38, "min"), tri(33, "sus4")], ["pad_low", "pulse"]),
    "mystery": (70, [tri(50, "sus2"), tri(55, "sus2"), tri(52, "sus4"), tri(57, "sus2")], ["pad", "sparkle"]),
    "villain": (64, [tri(36, "min"), tri(37, "maj"), tri(36, "min"), tri(42, "dim")], ["pad_low", "pulse", "boom"]),
    "wonder":  (72, [tri(48, "add9"), tri(53, "maj7"), tri(45, "min7"), tri(55, "sus4")], ["pad", "arp:bell"]),
    "light":   (80, [tri(48), tri(53), tri(48), tri(55), tri(57, "min"), tri(53), tri(55), tri(48)], ["pad", "brass", "bass", "arp:bell"]),
    "lab":     (112, [tri(48), tri(57, "min"), tri(53), tri(55)], ["arp:marimba", "bass", "drums_light"]),
    "quiz":    (120, [tri(53), tri(50, "min"), tri(46), tri(48)], ["arp:pluck", "bass", "drums"]),
    "thread":  (66, [tri(48), tri(55), tri(57, "min"), tri(53)], ["pad_soft", "arp:piano"]),
    "memory":  (100, [tri(55), tri(52, "min"), tri(48), tri(50)], ["arp:marimba", "bass", "drums"]),
    "theme":   (96, [tri(50), tri(55), tri(47, "min"), tri(57)], ["pad", "melody", "bass", "drums", "arp:bell"]),
    "world":   (104, [tri(48), tri(53), tri(57, "min"), tri(55)], ["pad_soft", "arp:marimba", "bass", "drums"]),
    "garden":  (84, [tri(55), tri(48), tri(52, "min"), tri(50)], ["pad_soft", "arp:pluck", "bass"]),
    "credits": (96, [tri(50), tri(55), tri(47, "min"), tri(57)], ["pad", "melody", "bass", "arp:bell"]),
}

# original series theme melody (scale degrees in D major), 2 bars per chord
THEME = [(66, 1), (69, 1), (74, 2), (73, 1), (71, 1), (69, 2),
         (67, 1), (71, 1), (74, 1.5), (76, .5), (74, 2), (71, 2),
         (71, 1), (69, 1), (67, 1), (66, 1), (64, 2), (62, 2),
         (69, 1), (73, 1), (76, 1.5), (74, .5), (73, 2), (74, 2)]


def music(style, dur, seed=0):
    bpm, chords, layers = STYLES[style]
    beat = 60.0 / bpm
    bar = beat * 4
    n = int(dur * SR) + SR
    out = np.zeros(n, np.float32)
    rng = np.random.default_rng(seed)
    if "pad" in layers:
        out += pad(chords, bar, dur + 1, gain=0.33)
    if "pad_soft" in layers:
        out += pad(chords, bar, dur + 1, bright=1100, gain=0.28)
    if "pad_low" in layers:
        out += pad(chords, bar, dur + 1, octave_shift=-1, bright=700, gain=0.45)
    nb = int(dur / beat) + 1
    for i in range(nb):
        tb = i * beat
        ch = chords[int(tb // bar) % len(chords)]
        for L in layers:
            if L.startswith("arp:"):
                inst = L[4:]
                pattern = [0, 1, 2, 1] if inst != "piano" else [0, 2, 1, 2]
                for h in range(2):
                    m = ch[pattern[(2 * i + h) % len(pattern)] % len(ch)] + 12
                    if inst == "bell":
                        if (2 * i + h) % 4:
                            continue
                        m += 12
                    place(out, note(inst, m), tb + h * beat / 2, 0.16 if inst != "piano" else 0.2)
            elif L == "bass" and i % 2 == 0:
                place(out, note("bass", ch[0] - 12), tb, 0.32)
            elif L == "drums":
                if i % 2 == 0:
                    place(out, drum("kick"), tb, 0.4)
                else:
                    place(out, drum("clap"), tb, 0.22)
                place(out, drum("hat"), tb + beat / 2, 0.25)
            elif L == "drums_light":
                place(out, drum("hat"), tb + beat / 2, 0.18)
                if i % 4 == 0:
                    place(out, drum("kick"), tb, 0.25)
            elif L == "pulse" and i % 2 == 0:
                place(out, note("bass", ch[0] - 12, 2.0), tb, 0.35)
            elif L == "boom" and i % 8 == 0:
                place(out, drum("boom"), tb, 0.35)
            elif L == "sparkle" and rng.random() < 0.5:
                place(out, note("bell", int(rng.choice(ch)) + 24), tb + rng.random() * beat, 0.07)
            elif L == "brass" and i % 4 == 0:
                for m in ch:
                    place(out, note("brass", m, bar * 0.95), tb, 0.09)
    if "melody" in layers:
        t = 0.0
        loop = sum(d for _, d in THEME) * beat
        while t < dur:
            tt = t
            for m, d in THEME:
                place(out, note("bell", m + 12, 2.0), tt, 0.16)
                place(out, note("brass", m, d * beat * 0.95), tt, 0.08)
                tt += d * beat
            t += loop
    out = out[: int(dur * SR)]
    out /= (np.max(np.abs(out)) + 1e-9)
    return out


# ---------------------------------------------------------------- sound effects
def sfx(name):
    def T(d):
        return np.arange(int(d * SR)) / SR
    if name == "thunder":
        t = T(4.5)
        crack = hp(RNG.standard_normal(len(t)), 1500) * np.exp(-t * 18) * .8
        rumble = lp(noise(len(t), "brown"), 180) * (1 - np.exp(-t * 6)) * np.exp(-t * 0.9)
        y = crack + rumble * 2.2 * (1 + .4 * np.sin(2 * np.pi * 3 * t))
    elif name == "thunder_far":
        t = T(4.0)
        y = lp(noise(len(t), "brown"), 140) * (1 - np.exp(-t * 3)) * np.exp(-t * 1.1) * 1.6
    elif name == "whoosh":
        t = T(1.6)
        w = RNG.standard_normal(len(t))
        y = bp(w, 200, 900) * np.sin(np.pi * t / 1.6) ** 2 + bp(w, 900, 4000) * np.sin(np.pi * np.clip(t - .4, 0, 1.2) / 1.2) ** 2
        y *= 0.7
    elif name == "lightburst":
        t = T(5.0)
        y = bp(RNG.standard_normal(len(t)), 2000, 9000) * np.clip(t / 0.6, 0, 1) * np.exp(-np.clip(t - .6, 0, None) * 1.5) * .5
        place_np(y, drum("boom") * .8, 0.55)
        for k, m in enumerate((60, 64, 67, 72, 76, 79, 84)):
            place_np(y, note("bell", m + 12, 3.0) * .25, 0.6 + k * .07)
    elif name == "chime" or name == "correct":
        t = T(2.4)
        y = np.zeros(len(t))
        for k, m in enumerate((72, 76, 79, 84)):
            y += np.pad(note("bell", m, 2.0), (int(k * .09 * SR), len(t)))[: len(t)] * .4
    elif name == "tick":
        t = T(.05)
        y = np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120)
    elif name == "thinkloop":  # 8 seconds of gentle ticking + rising tone
        t = T(8.0)
        y = np.zeros(len(t))
        for i in range(16):
            tick = sfx("tick")
            place_np(y, tick * (0.5 if i % 2 else 0.8), i * 0.5)
        y += np.sin(2 * np.pi * (220 + 30 * t) * t) * 0.04 * np.sin(np.pi * t / 8)
    elif name == "magic":
        t = T(2.5)
        y = np.zeros(len(t))
        for k in range(14):
            m = int(RNG.choice([72, 74, 76, 79, 81, 84, 86, 88, 91]))
            place_np(y, note("bell", m, 1.2) * .22, k * .14 + RNG.random() * .05)
        y += bp(RNG.standard_normal(len(t)), 5000, 12000) * np.sin(np.pi * t / 2.5) * .1
    elif name == "glow":
        t = T(4.0)
        y = np.zeros(len(t))
        for m in (62, 66, 69, 74):
            y += np.sin(2 * np.pi * mtof(m) * t) * np.sin(np.pi * t / 4.0) * .12
    elif name == "roar":
        t = T(2.8)
        f = 95 * np.exp(-t * .35) * (1 + .06 * np.sin(2 * np.pi * 7 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(k * ph) / k for k in range(1, 12))
        y = np.tanh(2.5 * y) * .6 + lp(RNG.standard_normal(len(t)), 900) * .5
        y *= np.clip(t / .15, 0, 1) * np.exp(-np.clip(t - 1.6, 0, None) * 3)
        y = lp(y, 2200)
    elif name == "growl":
        t = T(1.3)
        y = bp(RNG.standard_normal(len(t)), 120, 520) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t))
        y *= np.sin(np.pi * t / 1.3) ** 0.5 * 1.6
    elif name == "bark":
        t = T(0.75)
        y = np.zeros(len(t))
        for s in (0.0, 0.33):
            tt = np.arange(int(.17 * SR)) / SR
            f = 720 - 1400 * tt
            ph = 2 * np.pi * np.cumsum(f) / SR
            b = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.exp(-tt * 14) * np.clip(tt / .01, 0, 1)
            b += bp(RNG.standard_normal(len(tt)), 600, 3000) * np.exp(-tt * 25) * .5
            place_np(y, b * .8, s)
    elif name == "whimper":
        t = T(1.0)
        f = 900 + 250 * np.sin(np.pi * t)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t) ** 2 * .25
    elif name == "powerdown":
        t = T(1.2)
        f = 420 * np.exp(-t * 2.4) + 40
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5) * .5
        y[:400] += RNG.standard_normal(400) * .5
    elif name == "powerup":
        t = T(1.4)
        f = 50 + 400 * (1 - np.exp(-t * 3))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(t / .3, 0, 1) * np.exp(-np.clip(t - 1, 0, None) * 5) * .4
        y += sfx("chime")[: len(t)] * .5
    elif name == "zap":
        t = T(0.9)
        y = RNG.standard_normal(len(t)) * (RNG.random(len(t)) < 0.03) * 2
        y = hp(y, 800) * np.exp(-t * 4)
        y += np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 40) * .4
    elif name == "snatch":
        y = np.concatenate([sfx("whoosh")[: int(.7 * SR)], np.zeros(1)])
        place_np(y, drum("boom")[: int(.6 * SR)] * .6, .2)
    elif name == "hit":
        y = drum("boom") * 1.0
    elif name == "page":
        t = T(.5)
        y = bp(RNG.standard_normal(len(t)), 1500, 6000) * np.sin(np.pi * t / .5) ** 3 * .35
    elif name == "hiss":
        t = T(1.2)
        y = hp(RNG.standard_normal(len(t)), 3000) * np.sin(np.pi * t / 1.2) * .35
    elif name == "pop":
        t = T(.25)
        y = np.sin(2 * np.pi * (600 + 900 * t) * t) * np.exp(-t * 25) * .5
    elif name == "rumble":
        t = T(3.0)
        y = lp(noise(len(t), "brown"), 90) * np.sin(np.pi * t / 3) * 1.5
    else:
        raise KeyError(name)
    y = np.asarray(y, dtype=np.float32)
    return y / (np.max(np.abs(y)) + 1e-9) * 0.9


def place_np(buf, y, t):
    i = int(t * SR)
    j = min(len(buf), i + len(y))
    if i < len(buf):
        buf[i:j] += y[: j - i]


def ambience(kind, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    if kind == "rain":
        w = RNG.standard_normal(n)
        y = bp(w, 400, 7000) * .5 + lp(w, 300) * .25
        y *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t)
    elif kind == "wind":
        w = RNG.standard_normal(n)
        y = bp(w, 150, 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t) * np.sin(2 * np.pi * 0.023 * t + 1))
    elif kind == "deep":
        y = lp(noise(n, "brown"), 120) * 1.2 + bp(RNG.standard_normal(n), 200, 700) * .15 * (1 + np.sin(2 * np.pi * .05 * t))
    elif kind == "birds":
        y = np.zeros(n)
        k = 0
        while k * 1.3 < dur:
            tt = np.arange(int(.25 * SR)) / SR
            f0 = RNG.uniform(2500, 4200)
            chirp = np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(2 * np.pi * 14 * tt)) / SR) * np.sin(np.pi * tt / .25) ** 2
            place_np(y, chirp * .25, k * 1.3 + RNG.random())
            k += 1
        y += lp(RNG.standard_normal(n), 500) * .05
    elif kind == "night":
        y = lp(RNG.standard_normal(n), 400) * .1
    else:
        y = np.zeros(n)
    y = np.asarray(y, dtype=np.float32)
    return y / (np.max(np.abs(y)) + 1e-9)
