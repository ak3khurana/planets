"""Original music and sound effects for सब्ज़ी सितारे, synthesized from scratch with numpy.

Every sound here is generated procedurally: no samples, no third-party audio.
All functions return float32 stereo arrays of shape (n, 2) at SR.
"""
import zlib

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100


# ----------------------------------------------------------------------------- helpers
def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def tarr(dur):
    return np.arange(int(dur * SR)) / SR


def stereo(mono, pan=0.0):
    """pan -1 (left) .. +1 (right), constant power."""
    a = (pan + 1) * np.pi / 4
    return np.stack([mono * np.cos(a), mono * np.sin(a)], axis=1).astype(np.float32)


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def adsr(n, a=0.005, d=0.1, s=0.6, r=0.05, hold=None):
    """Envelope of n samples. hold = seconds before release (default: until n - r)."""
    env = np.zeros(n)
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    H = n - R if hold is None else min(n - R, int(hold * SR))
    H = max(H, A + 1)
    i = np.arange(n)
    env[:A] = i[:A] / max(A, 1)
    dd = np.clip((i[A:H] - A) / max(D, 1), 0, 1)
    env[A:H] = 1 - (1 - s) * dd
    lvl = env[H - 1] if H > 0 else s
    if R > 0 and H < n:
        env[H:] = lvl * np.clip(1 - (i[H:] - H) / R, 0, 1)
    return env


class Track:
    """A stereo buffer you can drop sounds into at a time offset."""

    def __init__(self, dur):
        self.buf = np.zeros((int(dur * SR) + SR, 2), np.float32)

    def add(self, snd, t, gain=1.0):
        if snd.ndim == 1:
            snd = stereo(snd)
        i = int(round(t * SR))
        if i < 0:
            snd = snd[-i:]
            i = 0
        j = min(len(self.buf), i + len(snd))
        if j > i:
            self.buf[i:j] += snd[: j - i] * gain

    def out(self, dur=None):
        return self.buf if dur is None else self.buf[: int(dur * SR)]


# ----------------------------------------------------------------------------- instruments
_rng = np.random.default_rng(1234)


def pluck(f, dur=1.2, bright=1.0, nh=12):
    """Ukulele/guitar-like plucked string via additive partials with frequency-dependent decay."""
    t = tarr(dur)
    y = np.zeros_like(t)
    for k in range(1, nh + 1):
        fk = f * k * (1 + 0.0004 * k * k)
        if fk > SR / 2.2:
            break
        amp = (1.0 / k ** 1.1) * (bright ** (k - 1) if bright < 1 else 1)
        dec = 2.2 + 0.9 * k * k * (f / 400)
        y += amp * np.sin(2 * np.pi * fk * t + _rng.uniform(0, 6.28)) * np.exp(-t * dec)
    att = np.minimum(1, t / 0.002)
    noise = hp(_rng.standard_normal(len(t)), 2000) * np.exp(-t * 120) * 0.15
    y = (y * att + noise) * adsr(len(t), 0.001, 0.01, 1, 0.04)
    return y * 0.35


def mallet(f, dur=0.9):
    """Marimba-ish: fundamental + 4th partial, wooden click."""
    t = tarr(dur)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5)
    y += 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 16)
    y += 0.08 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)
    y += bp(_rng.standard_normal(len(t)), 800, 3000) * np.exp(-t * 200) * 0.1
    return y * np.minimum(1, t / 0.001) * adsr(len(t), 0.001, 0.01, 1, 0.05) * 0.4


def glock(f, dur=1.6):
    t = tarr(dur)
    parts = [(1, 1, 2.2), (2.76, 0.4, 5), (5.4, 0.2, 9), (8.93, 0.1, 14)]
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in parts)
    return y * np.minimum(1, t / 0.0015) * adsr(len(t), 0.001, 0.01, 1, 0.1) * 0.25


def bass(f, dur=0.5):
    t = tarr(dur)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t)
    y = np.tanh(1.5 * y) * adsr(len(t), 0.004, 0.18, 0.55, 0.06)
    return y * 0.5


def pizz(f, dur=0.45):
    t = tarr(dur)
    y = sum((1 / k) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (8 + 3 * k)) for k in range(1, 7))
    return y * np.minimum(1, t / 0.003) * 0.35


def pad(freqs, dur, cutoff=1400, a=0.35, r=0.5):
    t = tarr(dur)
    y = np.zeros_like(t)
    for f in freqs:
        for det in (-0.006, 0.0, 0.0065):
            ph = _rng.uniform(0, 1)
            y += 2 * (((f * (1 + det) * t + ph) % 1.0) - 0.5)
    y = lp(y, cutoff, 2) / (len(freqs) * 3)
    return y * adsr(len(t), a, 0.3, 0.85, r) * 0.6


def flute(notes, bpm, vib=0.006):
    """Bansuri-like melody with glides (meend). notes = [(midi or None, beats), ...]."""
    beat = 60.0 / bpm
    total = sum(b for _, b in notes) * beat + 0.4
    n = int(total * SR)
    freq = np.zeros(n)
    amp = np.zeros(n)
    i = 0
    prev = None
    for m, b in notes:
        L = int(b * beat * SR)
        seg = slice(i, min(n, i + L))
        ln = seg.stop - seg.start
        if m is None:
            freq[seg] = prev if prev else 440
            amp[seg] = 0
        else:
            f = mtof(m)
            fr = np.full(ln, f)
            if prev:
                g = min(ln, int(0.045 * SR))
                fr[:g] = prev + (f - prev) * (np.arange(g) / g) ** 0.6
            freq[seg] = fr
            e = np.ones(ln)
            a = min(ln, int(0.03 * SR))
            e[:a] = np.linspace(0.3, 1, a)
            rr = min(ln, int(0.05 * SR))
            e[-rr:] *= np.linspace(1, 0.55, rr)
            amp[seg] = e
            prev = f
        i += L
    t = np.arange(n) / SR
    vibr = 1 + vib * np.sin(2 * np.pi * 5.3 * t) * np.clip((t % 10) * 3, 0, 1)
    phase = 2 * np.pi * np.cumsum(freq * vibr) / SR
    y = np.sin(phase) + 0.18 * np.sin(2 * phase) + 0.06 * np.sin(3 * phase)
    breath = bp(_rng.standard_normal(n), 1800, 4500, 3) * 0.012
    amp = lp(amp, 30, 1)
    return ((y + breath) * amp * 0.32).astype(np.float32)


# ----------------------------------------------------------------------------- drums
def dha(gain=1.0):
    t = tarr(0.5)
    f = 85 + 85 * np.exp(-t * 28)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    y += 0.4 * ta_raw(0.5)
    return y * gain * 0.6


def ge(gain=1.0):
    t = tarr(0.45)
    f = 80 + 60 * np.exp(-t * 18) + 12 * np.clip(t - 0.08, 0, 1) * 30 * np.exp(-t * 6)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
    return y * gain * 0.55


def ta_raw(dur=0.25):
    t = tarr(dur)
    y = np.sin(2 * np.pi * 640 * t) * np.exp(-t * 32)
    y += 0.5 * np.sin(2 * np.pi * 1310 * t) * np.exp(-t * 45)
    y += bp(_rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t * 70) * 0.6
    return y


def ta(gain=1.0):
    return ta_raw() * gain * 0.42


def kick(gain=1.0):
    t = tarr(0.4)
    f = 45 + 90 * np.exp(-t * 30)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)
    return np.tanh(2 * y) * gain * 0.7


def snare(gain=1.0):
    t = tarr(0.3)
    y = bp(_rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 22) * 0.6
    y += np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return y * gain * 0.5


def clap(gain=1.0):
    t = tarr(0.3)
    nz = bp(_rng.standard_normal(len(t)), 900, 3500)
    e = np.zeros_like(t)
    for k, off in enumerate((0, 0.009, 0.018)):
        e += (t >= off) * np.exp(-(t - off) * (180 if k < 2 else 22)) * (t >= off)
    return nz * e * gain * 0.45


def shaker(gain=1.0):
    t = tarr(0.12)
    y = hp(_rng.standard_normal(len(t)), 6000) * adsr(len(t), 0.012, 0.05, 0.0, 0.01)
    return y * gain * 0.18


def woodblock(f=1800, gain=1.0):
    t = tarr(0.15)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + 0.3 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 90)
    return y * gain * 0.35


def cymbal(dur=1.8, gain=1.0):
    t = tarr(dur)
    y = hp(_rng.standard_normal(len(t)), 5000, 3) * np.exp(-t * 2.8)
    return y * gain * 0.12


# ----------------------------------------------------------------------------- harmony
MAJOR = [0, 2, 4, 5, 7, 9, 11]
PENTA = [0, 2, 4, 7, 9]


def triad(root, deg):
    """midi notes of diatonic triad on scale degree deg (0-based) in major key root."""
    sc = [root + s for s in MAJOR] + [root + 12 + s for s in MAJOR] + [root + 24 + s for s in MAJOR]
    return [sc[deg], sc[deg + 2], sc[deg + 4]]


PROGS = {
    "pop": [0, 4, 5, 3],  # I V vi IV
    "classic": [0, 3, 4, 0],  # I IV V I
    "happy": [0, 5, 3, 4],  # I vi IV V
    "hero": [0, 4, 3, 4],
}


# ----------------------------------------------------------------------------- beds (looping background music)
def make_bed(style, dur, key=60, bpm=100, seed=0, intensity=1.0):
    rng = np.random.default_rng(seed)
    beat = 60.0 / bpm
    bar = 4 * beat
    tr = Track(dur + 2)
    nbars = int(np.ceil(dur / bar)) + 1
    prog = PROGS["happy" if style in ("bed", "outro") else "pop" if style in ("song", "kitchen") else "hero" if style == "hero" else "classic"]
    # a motif for this bed: pentatonic, two bars long, reused with variation
    motif = [(rng.integers(0, 8) / 2, rng.choice(PENTA) + 12 * rng.integers(0, 2)) for _ in range(5)]
    motif.sort()
    for b in range(nbars):
        t0 = b * bar
        deg = prog[b % len(prog)]
        ch = triad(key, deg)
        root = key - 12 + MAJOR[deg]
        if style in ("bed", "outro", "song"):
            # ukulele strum: down-down-up-up-down-up
            pat = [0, 1, 1.5, 2.5, 3, 3.5] if style != "song" else [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
            for k, p in enumerate(pat):
                up = (p % 1) != 0
                for j, m in enumerate(ch if not up else ch[::-1]):
                    tr.add(stereo(pluck(mtof(m + 12), 0.9, 0.8), 0.25 if j % 2 else -0.15), t0 + p * beat + j * 0.012, (0.5 if up else 0.75) * intensity)
            for p in (0, 2) if style != "song" else (0, 1.5, 2, 3.5):
                tr.add(stereo(bass(mtof(root), beat * 1.2)), t0 + p * beat, 0.8 * intensity)
            # dholak keherwa
            dk = [(0, dha, 1), (0.5, ge, 0.5), (1, ta, 0.8), (1.5, ta, 0.45), (2, ta, 0.8), (2.5, ta, 0.4), (3, dha, 0.9), (3.5, ta, 0.7)]
            for p, fn, g in dk:
                gg = g * (0.55 if style != "song" else 1.0) * intensity
                tr.add(stereo(fn(gg), 0.1), t0 + p * beat + (0.025 if p % 1 else 0))
            for k in range(8):
                tr.add(stereo(shaker(0.6 if k % 2 else 1.0), 0.4), t0 + k * beat / 2, intensity * (1.0 if style == "song" else 0.6))
            if style == "song":
                for p in (1, 3):
                    tr.add(stereo(clap(0.8), -0.2), t0 + p * beat, intensity)
                if b % 2 == 1:
                    tr.add(stereo(kick(0.6)), t0, intensity)
            if style != "song" and b % 2 == 0:
                for off, deg_m in motif:
                    m = key + 12 + deg_m
                    tr.add(stereo(mallet(mtof(m)), 0.3), t0 + off * beat, 0.35 * intensity)
            if style == "song" and b % 4 == 3:
                # little marimba fill at the end of every 4 bars
                for k, s in enumerate([0, 2, 4, 7]):
                    tr.add(stereo(mallet(mtof(key + 12 + s + (12 if k == 3 else 0))), 0.3), t0 + (2 + k * 0.5) * beat, 0.55 * intensity)
        elif style == "kitchen":
            for k in range(8):
                m = ch[k % 3] + (12 if k in (3, 6) else 0)
                tr.add(stereo(mallet(mtof(m + 12)), -0.3 + 0.6 * (k % 2)), t0 + k * beat / 2, 0.45 * intensity)
            for p in (0, 1.5, 2, 3):
                tr.add(stereo(pizz(mtof(root))), t0 + p * beat, 0.9 * intensity)
            for k in range(8):
                tr.add(stereo(shaker(0.7 if k % 2 else 1.0), 0.4), t0 + k * beat / 2, 0.6 * intensity)
            for p in (1, 3):
                tr.add(stereo(woodblock(1500, 0.5)), t0 + p * beat, intensity)
        elif style == "hero":
            tr.add(stereo(pad([mtof(m) for m in ch] + [mtof(ch[0] - 12)], bar, 2200, 0.05, 0.2)), t0, 0.7 * intensity)
            for p in (0, 1.5, 2.5):
                tr.add(stereo(kick(0.8)), t0 + p * beat, intensity)
            for p in (1, 3):
                tr.add(stereo(snare(0.7)), t0 + p * beat, intensity)
            for k in range(8):
                tr.add(stereo(bass(mtof(root), beat / 2)), t0 + k * beat / 2, 0.6 * intensity)
                tr.add(stereo(shaker(0.8), 0.3), t0 + k * beat / 2, 0.7 * intensity)
            if b % 2 == 1:
                for k, s in enumerate([0, 4, 7, 12]):
                    tr.add(stereo(glock(mtof(key + 12 + s)), 0.2), t0 + (2 + k * 0.5) * beat, 0.5 * intensity)
        elif style == "wonder":
            tr.add(stereo(pad([mtof(m) for m in ch], bar + 0.4, 900, 0.6, 0.8)), t0, 0.55 * intensity)
            arp = ch + [ch[0] + 12, ch[1] + 12, ch[2], ch[1], ch[0] + 12]
            for k, m in enumerate(arp):
                tr.add(stereo(glock(mtof(m + 12)), -0.4 + 0.8 * (k % 2)), t0 + k * beat / 2, 0.45 * intensity)
        elif style == "riddle":
            mkey = key - 3  # relative minor
            walk = [0, 3, 7, 10, 7, 3, 5, 7] if b % 2 == 0 else [0, 3, 7, 12, 10, 7, 5, 3]
            for k, s in enumerate(walk):
                tr.add(stereo(pizz(mtof(mkey - 12 + s), 0.4), -0.2), t0 + k * beat / 2, 0.9 * intensity)
            for k in range(4):
                tr.add(stereo(shaker(0.5), 0.5), t0 + k * beat + beat / 2, intensity)
            if b % 2 == 1:
                for k, s in enumerate([7, 10, 12]):
                    tr.add(stereo(glock(mtof(mkey + 12 + s)), 0.4), t0 + (1 + k * 1.0) * beat, 0.35 * intensity)
        elif style == "quiz":
            for k in range(8):
                tr.add(stereo(woodblock(2000 if k % 2 == 0 else 1400, 0.8), -0.5 + (k % 2)), t0 + k * beat / 2, intensity)
            for p, s in zip((0, 1, 2, 3), (0, 7, 12, 7)):
                tr.add(stereo(pizz(mtof(root + s))), t0 + p * beat, 0.8 * intensity)
            if b % 2 == 0:
                tr.add(stereo(pad([mtof(m) for m in ch], bar, 800, 0.3, 0.4)), t0, 0.35 * intensity)
    y = tr.out(dur)
    # fades
    fi, fo = int(0.25 * SR), int(0.6 * SR)
    y[:fi] *= np.linspace(0, 1, fi)[:, None]
    y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return y


def jingle(key=60):
    """The series theme: ~5.5 s, identical in every episode (key fixed)."""
    bpm = 132
    beat = 60 / bpm
    tr = Track(7)
    mel = [(67, 0.5), (69, 0.5), (72, 1), (74, 0.5), (76, 0.5), (74, 0.5), (72, 0.5),
           (76, 0.75), (79, 0.75), (81, 0.5), (79, 2)]
    fl = flute([(m - 60 + key + 0, b) for m, b in mel], bpm)
    tr.add(stereo(fl, 0.1), 0.0, 0.9)
    prog = [0, 3, 4, 0]
    for i, deg in enumerate(prog):
        t0 = i * 2 * beat
        ch = triad(key - 12, deg)
        for j, m in enumerate(ch):
            tr.add(stereo(pluck(mtof(m + 12), 1.0), -0.2 + 0.2 * j), t0 + j * 0.015, 0.7)
            tr.add(stereo(pluck(mtof(m + 12), 0.8), -0.2 + 0.2 * j), t0 + beat + j * 0.015, 0.45)
        tr.add(stereo(bass(mtof(key - 24 + MAJOR[deg]), 2 * beat)), t0, 0.9)
    # dholak fill
    fill = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.25, 3.5, 3.75, 4, 4.5, 5, 5.5, 6, 6.25, 6.5, 6.75, 7, 7.25, 7.5, 7.75]
    for k, p in enumerate(fill):
        fn = dha if p in (0, 2, 4, 6) else ta
        tr.add(stereo(fn(0.9 if p >= 6 else 0.7)), p * beat)
    hit = 8 * beat
    for m in triad(key, 0) + [key + 12, key - 12]:
        tr.add(stereo(pluck(mtof(m), 1.6)), hit, 0.6)
    tr.add(stereo(dha(1.2)), hit)
    tr.add(stereo(kick(1.0)), hit)
    tr.add(cymbal(2.2, 1.6), hit)
    for k, s in enumerate([0, 4, 7, 12, 16]):
        tr.add(stereo(glock(mtof(key + 12 + s)), -0.5 + 0.25 * k), hit + 0.05 * k, 0.5)
    return tr.out(hit + 2.0)


def song_intro_fill(key, bpm):
    beat = 60 / bpm
    tr = Track(4 * beat + 1)
    for k, p in enumerate([0, 1, 2, 3, 3.5]):
        tr.add(stereo(dha(0.9) if k < 3 else ta(1.0)), p * beat)
    for k, s in enumerate([0, 4, 7, 12]):
        tr.add(stereo(mallet(mtof(key + 12 + s))), (k * 0.5 + 2) * beat, 0.6)
    return tr.out()


# ----------------------------------------------------------------------------- sound effects
def sfx(name, key=60):
    r = np.random.default_rng(zlib.crc32(name.encode()) % 1000)
    if name == "whoosh":
        d = 0.55
        t = tarr(d)
        nz = r.standard_normal(len(t))
        out = np.zeros_like(t)
        # sweep a band-pass by blocks
        blk = 512
        for i in range(0, len(t), blk):
            fc = 300 + 4000 * (i / len(t)) ** 1.5
            seg = bp(nz[max(0, i - 2048): i + blk], fc * 0.6, min(fc * 1.6, 20000))[-min(blk, len(t) - i):]
            out[i: i + len(seg)] = seg
        env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
        y = out * env * 0.5
        return np.stack([y * np.linspace(1, 0.3, len(y)), y * np.linspace(0.3, 1, len(y))], 1).astype(np.float32)
    if name == "clap":
        return stereo(clap(1.0))
    if name == "pop":
        t = tarr(0.15)
        f = 300 + 900 * np.exp(-t * 40)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.6
        return stereo(y)
    if name == "boing":
        t = tarr(0.6)
        f = 180 + 220 * np.exp(-t * 4) * (1 + 0.25 * np.sin(2 * np.pi * 14 * t))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.5
        return stereo(y)
    if name == "sparkle":
        tr = Track(1.6)
        notes = [0, 4, 7, 12, 16, 19, 24]
        for k, s in enumerate(notes):
            tr.add(stereo(glock(mtof(key + 24 + s), 1.0), r.uniform(-0.7, 0.7)), k * 0.055, 0.6)
        tr.add(cymbal(1.2, 0.8), 0)
        return tr.out(1.6)
    if name == "tada":
        tr = Track(2.2)
        for m in triad(key, 0) + [key + 12]:
            tr.add(stereo(pluck(mtof(m), 1.6)), 0.0, 0.5)
            tr.add(stereo(mallet(mtof(m + 12))), 0.0, 0.4)
        tr.add(stereo(dha(1.0)), 0)
        tr.add(cymbal(1.8, 1.4), 0)
        tr.add(sfx("sparkle", key), 0.05, 0.7)
        return tr.out(2.2)
    if name == "ding":
        return stereo(glock(mtof(key + 24), 1.4) * 1.6)
    if name == "correct":
        tr = Track(1.6)
        tr.add(stereo(glock(mtof(key + 19), 1.2) * 1.5), 0)
        tr.add(stereo(glock(mtof(key + 24), 1.4) * 1.5), 0.12)
        tr.add(stereo(mallet(mtof(key + 12)) * 0.8), 0.12)
        return tr.out(1.6)
    if name == "tick":
        return stereo(woodblock(2200, 1.3))
    if name == "tock":
        return stereo(woodblock(1500, 1.3))
    if name == "drumroll":
        d = 1.2
        tr = Track(d + 0.5)
        n = 40
        for k in range(n):
            tr.add(stereo(snare(0.25 + 0.75 * k / n)), d * (k / n) ** 0.9)
        tr.add(cymbal(1.2, 1.2), d)
        return tr.out(d + 0.4)
    if name == "applause":
        d = 2.4
        tr = Track(d + 0.4)
        for k in range(160):
            tt = r.uniform(0, d)
            g = np.sin(np.pi * min(1, tt / d)) ** 0.6
            tr.add(stereo(clap(r.uniform(0.3, 0.8)), r.uniform(-0.8, 0.8)), tt, g * 0.6)
        return tr.out(d + 0.3)
    if name == "wow":
        t = tarr(0.7)
        f = 500 + 900 * (t / 0.7) ** 1.3
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.7) * 0.25
        return stereo(y)
    if name == "bubble":
        tr = Track(0.8)
        for k in range(5):
            tt = k * 0.11
            t = tarr(0.08)
            f = 500 + 800 * k / 5 + 600 * t / 0.08
            tr.add(stereo(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.35, r.uniform(-0.5, 0.5)), tt)
        return tr.out(0.8)
    if name == "chime":
        tr = Track(2.0)
        for k, s in enumerate([0, 7, 12]):
            tr.add(stereo(glock(mtof(key + 12 + s), 1.6)), k * 0.1, 0.8)
        return tr.out(2.0)
    if name == "grow":
        t = tarr(0.9)
        f = 300 + 700 * (t / 0.9)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.5 * np.sin(2 * np.pi * 18 * t)) * np.sin(np.pi * t / 0.9) * 0.15
        return stereo(y)
    raise ValueError(name)
