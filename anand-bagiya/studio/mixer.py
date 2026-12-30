"""Episode mixdown: dialogue (with room tone), songs, underscore (ducked), SFX and ambience."""
import os
import subprocess
import sys
import wave

import numpy as np
from pedalboard import Compressor, HighpassFilter, HighShelfFilter, Limiter, LowShelfFilter, Pedalboard, PeakFilter, Reverb

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "audio"))
import arrange as A  # noqa: E402
import cues  # noqa: E402
import drums as D  # noqa: E402

SR = 44100
RNG = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def lp(x, a):
    """one-pole low-pass, a in (0,1): smaller = darker"""
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def bandnoise(d, lo, hi):
    n = int(d * SR)
    X = np.fft.rfft(RNG.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def fluid_note(program, notes, dur=2.0, vel=110, drum=False):
    """Render a few GM notes (list of (beat, dur, pitch)) -> mono."""
    S = A.Score(60)
    S.program(9 if drum else 0, program, 120, 64, rev=40)
    for b, d, p in notes:
        S.note(9 if drum else 0, b, d, p, vel)
    path = os.path.join(HERE, "cache", f"sting_{program}_{abs(hash(str(notes))) % 10**8}.mid")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    S.save(path)
    a = A.render_midi(path, dur).mean(1)
    return a


_SFX = {}


def sfx(name):
    if name in _SFX:
        return _SFX[name]
    if name in ("clap", "whoosh", "pop", "boing", "sparkle", "tada", "ding", "tick", "drumroll", "applause", "wow", "chime", "grow"):
        x = D.sfx(name)
    elif name == "boom":  # giant footstep
        t = t_(1.6)
        x = np.sin(2 * np.pi * (38 + 40 * np.exp(-t * 9)) * t) * np.exp(-t * 2.6) + 0.35 * bandnoise(1.6, 30, 400) * np.exp(-t * 6)
    elif name == "thud":
        t = t_(0.6)
        x = np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 9) + 0.3 * bandnoise(0.6, 60, 900) * np.exp(-t * 18)
    elif name == "tink":
        t = t_(0.5)
        x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (8 + i * 4)) / (i + 1) for i, f in enumerate([2490, 3980, 5820]))
    elif name == "tink3":
        parts = [sfx("tink") * g for g in (1.0, 0.9, 0.8)]
        x = np.zeros(int(0.9 * SR))
        for i, p in enumerate(parts):
            o = int(i * 0.17 * SR)
            x[o:o + len(p)] += p[: len(x) - o] * (1.0 + 0.12 * i)
    elif name == "clank":
        t = t_(0.7)
        x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 7) for f in (520, 1370, 2210, 3170)) * 0.3 + 0.4 * bandnoise(0.7, 1000, 6000) * np.exp(-t * 30)
    elif name == "boink":
        t = t_(0.8)
        x = np.sin(2 * np.pi * np.cumsum(220 + 380 * np.exp(-t * 6) * (1 + 0.3 * np.sin(t * 60))) / SR) * np.exp(-t * 4)
    elif name == "crash":  # धड़ाम
        t = t_(2.2)
        x = 0.9 * np.sin(2 * np.pi * (45 + 50 * np.exp(-t * 7)) * t) * np.exp(-t * 2.2) + 0.6 * bandnoise(2.2, 40, 3000) * np.exp(-t * 3) + 0.3 * bandnoise(2.2, 2000, 9000) * np.exp(-t * 6)
    elif name == "tann":  # stone hits bronze helmet: bell ring
        t = t_(2.5)
        x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) for f, a, dcy in [(587, 1.0, 1.4), (1474, 0.6, 2.2), (2640, 0.4, 3.0), (3990, 0.25, 4.5)]) + 0.5 * bandnoise(2.5, 2000, 9000) * np.exp(-t * 40)
    elif name == "whirl":  # sling spinning
        t = t_(2.0)
        x = bandnoise(2.0, 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + 3 * t) * t)) ** 2 * np.minimum(1, t * 2)
    elif name == "zoom":  # stone flight
        t = t_(0.9)
        x = bandnoise(0.9, 500, 6000) * np.exp(-((t - 0.45) / 0.22) ** 2) + 0.4 * np.sin(2 * np.pi * np.cumsum(1600 - 900 * t) / SR) * np.exp(-((t - 0.45) / 0.25) ** 2)
    elif name == "roar":
        t = t_(1.6)
        x = bandnoise(1.6, 80, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.minimum(1, t * 6) * np.exp(-t * 1.2)
    elif name == "growl":
        t = t_(1.2)
        x = bandnoise(1.2, 60, 600) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t)) * np.minimum(1, t * 5) * np.exp(-t * 1.5)
    elif name == "baa":
        t = t_(0.7)
        f0 = 480 * (1 + 0.03 * np.sin(2 * np.pi * 11 * t))
        saw = 2 * ((np.cumsum(f0) / SR) % 1) - 1
        X = np.fft.rfft(saw)
        f = np.fft.rfftfreq(len(saw), 1 / SR)
        X *= np.exp(-((f - 900) / 250) ** 2) + 0.6 * np.exp(-((f - 1500) / 300) ** 2) + 0.2
        x = np.fft.irfft(X, len(saw)) * np.minimum(1, t / 0.04) * np.exp(-t * 2.5)
    elif name == "bell":
        t = t_(1.5)
        x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(1320, 1, 2.5), (2640, 0.4, 4), (3960, 0.2, 6)])
    elif name == "cheer":
        t = t_(3.0)
        ap = D.sfx("applause")
        ap = ap.mean(1) if ap.ndim == 2 else ap
        x = ap[: len(t)] if len(ap) >= len(t) else np.pad(ap, (0, len(t) - len(ap)))
        x = x + 0.5 * bandnoise(3.0, 300, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)) * np.exp(-t * 0.6)
    elif name == "harp":
        x = fluid_note(A.HARP, [(i * 0.06, 1.5, p) for i, p in enumerate([53, 57, 60, 65, 69, 72, 77, 81, 84, 89])], dur=2.6)
    elif name == "brass_stab":
        x = fluid_note(A.BRASS, [(0, 0.6, p) for p in (38, 50, 53, 57)], dur=2.0, vel=127)
    elif name == "sting_sad":
        x = fluid_note(A.PANFLUTE, [(0, 0.6, 76), (0.6, 0.6, 74), (1.2, 1.4, 69)], dur=3.2, vel=90)
    elif name == "sting_comic":
        x = fluid_note(A.BASSOON, [(0, 0.25, 55), (0.3, 0.25, 54), (0.6, 0.25, 53), (0.9, 0.8, 52)], dur=2.2, vel=100)
    elif name == "sting_wonder":
        x = fluid_note(A.GLOCK, [(i * 0.12, 1.0, p) for i, p in enumerate([72, 76, 79, 84, 88])], dur=2.2, vel=90)
    elif name == "gulp":
        t = t_(0.35)
        x = np.sin(2 * np.pi * np.cumsum(300 + 500 * t) / SR) * np.exp(-((t - 0.12) / 0.06) ** 2)
    elif name == "page":
        t = t_(0.8)
        x = bandnoise(0.8, 1500, 8000) * np.exp(-((t - 0.3) / 0.15) ** 2) * 0.6
    else:
        raise KeyError(name)
    x = np.asarray(x, np.float32)
    if x.ndim == 2:
        x = x.mean(1)
    x = x / (np.abs(x).max() + 1e-9)
    _SFX[name] = x
    return x


def ambience(name, d):
    t = t_(d)
    n = len(t)
    if name == "birds":
        x = 0.25 * bandnoise(d, 200, 1200) * 0.15
        for k in range(int(d * 1.2)):
            t0 = RNG.uniform(0, max(0.1, d - 1))
            f = RNG.uniform(2600, 4200)
            m = RNG.integers(2, 6)
            for j in range(m):
                s = int((t0 + j * 0.09) * SR)
                tt = t_(0.07)
                ch = np.sin(2 * np.pi * np.cumsum(f + 1500 * np.sin(np.pi * tt / 0.07)) / SR) * np.sin(np.pi * tt / 0.07) ** 2
                e = min(n, s + len(ch))
                x[s:e] += 0.25 * ch[: e - s]
    elif name == "crickets":
        x = np.zeros(n)
        for k, f in enumerate((4200, 4700, 5100)):
            pulse = (np.sin(2 * np.pi * (18 + k * 3) * t) > 0.6) * (np.sin(2 * np.pi * 0.5 * t + k) > -0.3)
            x += 0.2 * np.sin(2 * np.pi * f * t) * pulse
    elif name == "wind":
        x = bandnoise(d, 100, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.08 * t)) * 0.5
    elif name == "brook":
        x = bandnoise(d, 400, 5000) * 0.35
        for k in range(int(d * 6)):
            s = int(RNG.uniform(0, d - 0.1) * SR)
            tt = t_(0.05)
            b = np.sin(2 * np.pi * np.cumsum(RNG.uniform(500, 1400) + 2000 * tt) / SR) * np.exp(-tt * 60)
            x[s:s + len(b)] += 0.25 * b[: max(0, min(len(b), n - s))]
    elif name == "fire":
        x = bandnoise(d, 60, 500) * 0.4
        for k in range(int(d * 14)):
            s = int(RNG.uniform(0, d - 0.02) * SR)
            x[s:s + 30] += RNG.uniform(-1, 1, min(30, n - s)) * RNG.uniform(0.2, 0.8)
    elif name == "crowd":
        x = bandnoise(d, 250, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)) * 0.4
    elif name == "interior":
        x = bandnoise(d, 80, 400) * 0.25
    else:
        x = np.zeros(n)
    x = x / (np.abs(x).max() + 1e-9)
    fi = int(min(1.5, d / 3) * SR)
    x[:fi] *= np.linspace(0, 1, fi)
    x[-fi:] *= np.linspace(1, 0, fi)
    return x.astype(np.float32)


# Rooms are kept light: a touch of air outdoors, a little more indoors.  No echo effects, no bass boost:
# voices should sound simple, close and calm.
ROOMS = {
    "outdoor": Pedalboard([HighpassFilter(80), Reverb(room_size=0.2, damping=0.8, wet_level=0.03, dry_level=1.0, width=0.6)]),
    "interior": Pedalboard([HighpassFilter(80), Reverb(room_size=0.3, damping=0.7, wet_level=0.06, dry_level=1.0, width=0.7)]),
    "vo": Pedalboard([HighpassFilter(70), Reverb(room_size=0.15, damping=0.85, wet_level=0.02, dry_level=1.0, width=0.5)]),
}
ROOMS["valley"] = ROOMS["outdoor"]
VOICE_CHAIN = Pedalboard([PeakFilter(250, -1.5, 1.0), PeakFilter(3000, 1.5, 1.0),
                          Compressor(threshold_db=-20, ratio=2.5, attack_ms=8, release_ms=100)])


def read_wav(path):
    with wave.open(path) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
        return a.reshape(-1, w.getnchannels())


def place(buf, x, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    if x.ndim == 1:
        x = np.stack([x * np.sqrt(0.5 * (1 - pan)), x * np.sqrt(0.5 * (1 + pan))], 1) * np.sqrt(2)
    j = min(len(buf), i + len(x))
    if i < 0:
        x = x[-i:]
        i = 0
        j = min(len(buf), len(x))
    buf[i:j] += x[: j - i] * gain


def mix(film, out_wav, dur):
    n = int((dur + 1.0) * SR)
    dial = np.zeros((n, 2), np.float32)
    music = np.zeros((n, 2), np.float32)
    songs = np.zeros((n, 2), np.float32)
    fx = np.zeros((n, 2), np.float32)
    amb = np.zeros((n, 2), np.float32)
    for ev in film.audio:
        if ev["kind"] == "dialogue":
            y = VOICE_CHAIN(ev["data"].astype(np.float32), SR)
            y = np.concatenate([y, np.zeros(int(0.6 * SR), np.float32)])
            y = ROOMS.get(ev.get("room", "outdoor"), ROOMS["outdoor"])(y, SR)
            place(dial, y * 1.6, ev["t"], ev.get("gain", 1.0))
        elif ev["kind"] == "song":
            place(songs, read_wav(ev["path"]), ev["t"], ev.get("gain", 1.0))
        elif ev["kind"] == "sfx":
            place(fx, sfx(ev["name"]) * 0.5, ev["t"], ev.get("gain", 0.8), ev.get("pan", 0.0))
    for t0, t1, style, g in film.music_spans:
        if t1 - t0 < 1.0:
            continue
        m = cues.cue(style, t1 - t0)
        m = m * (0.1 / (np.sqrt((m ** 2).mean()) + 1e-9))   # cue styles differ a lot in level: even them out
        place(music, m, t0, g)
    for t0, t1, name, g in film.amb_spans:
        if t1 - t0 < 1.0:
            continue
        a = ambience(name, t1 - t0)
        place(amb, np.stack([a, np.roll(a, 2000)], 1), t0, g)
    # duck music + ambience under dialogue
    e = np.abs(dial).max(1)
    w = int(0.12 * SR)
    c = np.cumsum(np.concatenate([[0], e]))
    sm = (c[w:] - c[:-w]) / w
    sm = np.concatenate([sm, np.zeros(n - len(sm))])
    sm = np.clip(sm / (np.percentile(sm[sm > 1e-4], 80) + 1e-9), 0, 1) if (sm > 1e-4).any() else sm
    # smooth release
    rel = np.copy(sm)
    k = np.exp(-1 / (0.35 * SR / 64))
    for i in range(64, n, 64):
        rel[i:i + 64] = np.maximum(sm[i:i + 64], rel[i - 1] * k)
    duck = (1 - 0.55 * rel)[:, None]   # music already sits low; dip it a little more under speech
    mixd = dial + songs * 1.5 + music * duck + fx + amb * duck * 0.8
    master = Pedalboard([Compressor(threshold_db=-16, ratio=2.2, attack_ms=15, release_ms=180), Limiter(threshold_db=-1.5, release_ms=100)])
    mixd = master(mixd.T.copy().astype(np.float32), SR).T
    tmp = out_wav + ".raw.wav"
    with wave.open(tmp, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((np.clip(mixd / (np.abs(mixd).max() + 1e-9) * 0.95, -1, 1) * 32767).astype("<i2").tobytes())
    import produce
    produce.loudnorm(tmp, out_wav, I=-14, TP=-1.5)
    os.remove(tmp)
    # stems for later remixing / dubbing into other languages
    stem_dir = os.path.join(os.path.dirname(out_wav), "stems")
    os.makedirs(stem_dir, exist_ok=True)
    for nm, s in (("dialogue", dial), ("songs_music_fx", songs * 1.5 + music * duck + fx + amb * duck * 0.8)):
        with wave.open(os.path.join(stem_dir, nm + ".wav"), "wb") as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
            wf.writeframes((np.clip(s * 0.5, -1, 1) * 32767).astype("<i2").tobytes())
