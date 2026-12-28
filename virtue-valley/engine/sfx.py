"""Sound effects: tonal ones rendered from General MIDI instruments with FluidSynth,
noisy/foley ones synthesised with numpy. Cached in build/sfx as float32 mono @48k."""
import os
import subprocess

import numpy as np

import music

SR = 48000
CACHE = os.path.join(music.ROOT, "build", "sfx")
rng = np.random.default_rng(7)


def _t(d):
    return np.arange(int(d * SR)) / SR


def env_exp(n, tau):
    return np.exp(-np.arange(n) / SR / tau)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # small buffers only
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff, passes=2):
    """Cheap moving-average lowpass (vectorised)."""
    w = max(1, int(SR / cutoff / 2))
    k = np.ones(w) / w
    for _ in range(passes):
        x = np.convolve(x, k, mode="same")
    return x


def hp_fast(x, cutoff):
    return x - lp_fast(x, cutoff)


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def norm(x, peak=0.8):
    m = np.abs(x).max() or 1
    return (x / m * peak).astype(np.float32)


def gm(notes, program, bpm=120, drum=False, gain=0.5, tail=1.2):
    """notes: list of (beat, dur, pitch, vel)."""
    s = music.Song(bpm)
    ch = 9 if drum else 0
    s.inst(ch, program, 110, 64, 40)
    for b, d, p, v in notes:
        s.note(ch, b, d, p, v)
    os.makedirs(CACHE, exist_ok=True)
    mid = os.path.join(CACHE, "_tmp.mid")
    wav = os.path.join(CACHE, "_tmp.wav")
    s.save(mid)
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", str(gain), "-r", str(SR), "-F", wav, music.SF2, mid], check=True, capture_output=True)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).copy()
    idx = np.where(np.abs(a) > 1e-3)[0]
    if len(idx):
        a = a[idx[0]: idx[-1] + int(0.05 * SR)]
    return a


# ------------------------------------------------------------------ individual effects
def make(name):
    if name == "chime":
        return norm(gm([(i * 0.25, 1.5, p, 90) for i, p in enumerate([72, 76, 79, 84, 88])], 9, 120), 0.6)
    if name == "ding":
        return norm(gm([(0, 2, 84, 110), (0, 2, 91, 70)], 11, 120), 0.7)
    if name == "bell":
        return norm(gm([(0, 2.5, 72, 110)], 14, 120), 0.7)
    if name == "tick":  # a soft, round marimba "boop" (no clock clicks)
        return norm(gm([(0, 0.6, 79, 78)], 12, 120), 0.45)
    if name.startswith("count"):  # countdown: one gentle rising note per second
        k = int(name[5:])
        p = [67, 69, 72, 74, 76, 79, 81, 84, 86, 88][min(k, 9)]
        a = gm([(0, 0.8, p, 84)], 12, 120)
        b = gm([(0, 0.8, p + 12, 52)], 8, 120)
        m = max(len(a), len(b))
        a = np.pad(a, (0, m - len(a))) + 0.5 * np.pad(b, (0, m - len(b)))
        return norm(a, 0.42)
    if name == "clap":  # soft hand clap for "say it with me" beats
        return norm(gm([(0, 0.2, 39, 72)], 0, 120, drum=True), 0.4)
    if name == "knock":
        a = gm([(0, 0.2, 77, 127), (0.45, 0.2, 77, 120)], 0, 120, drum=True)
        return norm(a, 0.8)
    if name == "drumroll":
        notes = [(k * 0.0625, 0.06, 38, 50 + int(60 * k / 32)) for k in range(32)] + [(2.0, 0.5, 49, 120), (2.0, 0.5, 36, 120)]
        return norm(gm(notes, 0, 120, drum=True), 0.75)
    if name == "applause":
        return norm(gm([(0, 3.5, 60, 110)], 126, 120), 0.6)
    if name == "birds":
        a = gm([(0, 0.5, 84, 90), (0.8, 0.4, 88, 80), (1.6, 0.6, 86, 85), (2.5, 0.4, 91, 70)], 123, 120)
        return norm(a, 0.4)
    if name == "tada":
        notes = [(0, 0.18, p, 100) for p in (60, 64, 67)] + [(0.25, 1.8, p, 115) for p in (60, 64, 67, 72)]
        a = gm(notes, 61, 120)
        b = gm([(0.25, 1.5, 49, 110)], 0, 120, drum=True)
        n = max(len(a), len(b))
        out = np.zeros(n, np.float32)
        out[:len(a)] += a
        out[:len(b)] += 0.6 * b
        return norm(out, 0.8)
    if name == "magic":
        notes = [(i * 0.07, 1.2, p, 70 + i * 3) for i, p in enumerate([72, 76, 79, 83, 84, 88, 91, 95, 96, 100])]
        a = gm(notes, 8, 120)
        sp = make("sparkle")
        out = np.zeros(max(len(a), len(sp)), np.float32)
        out[:len(a)] += a
        out[:len(sp)] += 0.5 * sp
        return norm(out, 0.65)
    if name == "heartbeat":
        a = gm([(0, 0.2, 36, 120), (0.35, 0.2, 36, 95)], 0, 120, drum=True)
        return norm(lp_fast(a, 300), 0.9)
    if name == "pop":
        t = _t(0.12)
        f = 900 * np.exp(-t * 30) + 300
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(t), 0.03)
        return norm(x, 0.7)
    if name == "boing":
        t = _t(0.7)
        f = 180 + 120 * np.exp(-t * 3) * (1 + 0.5 * np.sin(2 * np.pi * 14 * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(len(t), 0.25)
        return norm(x, 0.7)
    if name == "slide":
        t = _t(0.6)
        f = 500 + 900 * t / 0.6
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.6)
        return norm(x, 0.5)
    if name == "gulp":
        t = _t(0.35)
        f = 420 * np.exp(-t * 5) + 120
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(t / 0.3, 0, 1)) ** 2
        return norm(x, 0.6)
    if name == "whoosh":
        d = 0.8
        x = noise(d)
        t = _t(d)
        e = np.sin(np.pi * t / d) ** 2
        lo = lp_fast(x, 1800)
        hi = hp_fast(lo, 300)
        return norm(hi * e, 0.55)
    if name == "sparkle":
        d = 1.4
        out = np.zeros(int(d * SR), np.float32)
        for k in range(14):
            st = int(rng.uniform(0, 0.9) * SR)
            f = rng.uniform(2500, 6000)
            n = int(0.35 * SR)
            t = np.arange(n) / SR
            tone = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.08)
            out[st:st + n] += tone[: len(out) - st] * rng.uniform(0.3, 1.0)
        return norm(out, 0.4)
    if name == "crash":  # ceramic pot breaking
        d = 1.2
        x = noise(d) * env_exp(int(d * SR), 0.12)
        x = hp_fast(x, 1200)
        out = x * 0.8
        for k in range(18):
            st = int(rng.uniform(0, 0.6) * SR)
            f = rng.uniform(1800, 5200)
            n = int(0.25 * SR)
            t = np.arange(n) / SR
            tone = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.05)
            out[st:st + n] += tone[: len(out) - st] * rng.uniform(0.2, 0.7)
        thud = gm([(0, 0.3, 41, 110)], 0, 120, drum=True)
        out[:len(thud)] += 0.8 * thud[:len(out)]
        return norm(out, 0.85)
    if name == "crack":
        d = 0.5
        x = noise(d) * env_exp(int(d * SR), 0.02)
        x = hp_fast(x, 1500)
        x[:int(0.003 * SR)] *= 3
        return norm(x, 0.8)
    if name == "thunder":
        d = 3.5
        x = noise(d)
        x = lp_fast(x, 160, 3)
        t = _t(d)
        e = (1 - np.exp(-t / 0.05)) * np.exp(-t / 1.2) * (1 + 0.6 * np.sin(2 * np.pi * 1.3 * t))
        crack = hp_fast(noise(d), 2000) * np.exp(-t / 0.08) * 0.5
        return norm(x * e + crack, 0.9)
    if name == "splash":
        d = 1.2
        t = _t(d)
        x = lp_fast(noise(d), 4000) * np.exp(-t / 0.25)
        for k in range(10):
            st = int(rng.uniform(0.05, 0.7) * SR)
            n = int(0.08 * SR)
            tt = np.arange(n) / SR
            f = rng.uniform(600, 1400) * (1 + 3 * tt)
            b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.03)
            x[st:st + n] += b[: len(x) - st] * 0.4
        return norm(x, 0.75)
    if name == "wind":
        d = 4.0
        t = _t(d)
        x = lp_fast(noise(d), 500, 3)
        e = np.sin(np.pi * t / d) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.6 * t))
        return norm(x * e, 0.5)
    if name == "snore":
        d = 1.6
        t = _t(d)
        x = lp_fast(noise(d), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t))
        e = np.sin(np.pi * np.clip(t / 1.1, 0, 1)) ** 2
        return norm(x * e, 0.45)
    if name == "page":
        d = 0.5
        t = _t(d)
        x = hp_fast(lp_fast(noise(d), 6000), 900) * np.sin(np.pi * t / d) ** 3
        return norm(x, 0.45)
    if name == "rustle":
        d = 1.0
        t = _t(d)
        x = hp_fast(noise(d), 1500) * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * t) ** 2) * np.sin(np.pi * t / d)
        return norm(lp_fast(x, 7000), 0.4)
    raise ValueError(name)


ALL = ("crash crack pop whoosh ding sparkle chime tick bell thunder splash boing knock magic "
       "drumroll applause birds wind heartbeat snore slide page gulp tada rustle clap").split() + \
    [f"count{k}" for k in range(10)]

GAIN = {"heartbeat": 0.9, "tick": 0.5, "clap": 0.45,
        **{f"count{k}": 0.5 for k in range(10)}, "crash": 0.75, "thunder": 0.8, "birds": 0.35, "wind": 0.4, "applause": 0.5,
        "snore": 0.45, "whoosh": 0.5, "sparkle": 0.45, "magic": 0.6, "chime": 0.55, "ding": 0.6, "tada": 0.65}


def get(name):
    if name not in ALL:
        raise ValueError(name)
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, name + ".npy")
    if os.path.exists(p):
        return np.load(p)
    a = make(name).astype(np.float32)
    np.save(p, a)
    return a


def ambience(kind, dur):
    """Looping ambience beds."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    if kind == "birds":
        base = lp_fast(noise(dur), 300) * 0.05
        out = base.copy()
        b = get("birds")
        k = 0.0
        r = np.random.default_rng(3)
        while k < dur:
            st = int(k * SR)
            seg = b * r.uniform(0.2, 0.5)
            out[st:st + len(seg)] += seg[: n - st]
            k += r.uniform(4, 9)
        return out
    if kind == "night":  # crickets
        out = np.zeros(n, np.float32)
        def soft(x, th, w):  # smooth 0..1 gate with no hard edges (hard gates click)
            u = np.clip((x - th) / w, 0, 1)
            return u * u * (3 - 2 * u)
        car = np.sin(2 * np.pi * 4300 * t)
        gate = soft(np.sin(2 * np.pi * 28 * t), 0.2, 0.6) * soft(np.sin(2 * np.pi * 0.9 * t), -0.2, 0.5)
        out += (car * gate * 0.07).astype(np.float32)
        car2 = np.sin(2 * np.pi * 3700 * t + 1)
        gate2 = soft(np.sin(2 * np.pi * 24 * t + 2), 0.3, 0.55) * soft(np.sin(2 * np.pi * 0.7 * t + 1), 0.0, 0.5)
        out += (car2 * gate2 * 0.05).astype(np.float32)
        return lp_fast(out, 6000, 1)
    if kind in ("room", "fire"):  # warm indoor room tone + birds far outside the window (no crackle clicks)
        out = lp_fast(noise(dur), 220, 3) * 0.6 * (0.85 + 0.15 * np.sin(2 * np.pi * 0.07 * t))
        b = get("birds")
        r = np.random.default_rng(11)
        k = r.uniform(1, 4)
        base = np.sqrt(np.mean(out ** 2)) + 1e-9
        while k < dur:
            st = int(k * SR)
            seg = lp_fast(b, 2500, 1) * r.uniform(0.25, 0.4) * base * 12
            out[st:st + len(seg)] += seg[: n - st]
            k += r.uniform(6, 12)
        return out
    if kind == "water":
        x = lp_fast(noise(dur), 1500, 2)
        x = hp_fast(x, 200)
        return x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t))
    if kind == "rain":
        x = hp_fast(lp_fast(noise(dur), 6000, 1), 800)
        return x * 0.8
    if kind == "wind":
        x = lp_fast(noise(dur), 400, 3)
        return x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t))
    return np.zeros(n, np.float32)


if __name__ == "__main__":
    for nm in ALL:
        a = get(nm)
        print(nm, f"{len(a) / SR:.2f}s")
