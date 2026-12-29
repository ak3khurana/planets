"""Procedural music beds and sound effects for SALT & LIGHT.

Everything is synthesized from scratch with numpy, so the soundtrack is
original and free to use. Call `ensure_sounds(dir)` to build every bed and
effect as 48 kHz stereo float32 .npy files (cached).
"""
import os
import numpy as np

SR = 48000
RNG = np.random.default_rng(7)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12.0)


NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5,
        "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def chord(root, kind="maj", octave=4):
    r = 12 * (octave + 1) + NOTE[root]
    iv = {"maj": [0, 4, 7], "min": [0, 3, 7], "sus2": [0, 2, 7], "sus4": [0, 5, 7],
          "maj7": [0, 4, 7, 11], "min7": [0, 3, 7, 10], "add9": [0, 4, 7, 14], "5": [0, 7]}[kind]
    return [r + i for i in iv]


def env_adsr(n, a, d, s, r, sr=SR):
    a, d, r = int(a * sr), int(d * sr), int(r * sr)
    e = np.full(n, s, dtype=np.float32)
    a = max(1, min(a, n)); e[:a] = np.linspace(0, 1, a)
    d2 = max(0, min(d, n - a))
    if d2: e[a:a + d2] = np.linspace(1, s, d2)
    r = max(1, min(r, n)); e[n - r:] *= np.linspace(1, 0, r)
    return e


def additive(freq, n, harmonics=16, rolloff=1.6, detune_cents=0.0, decay=None, inharm=0.0, phase_rand=True):
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    f = freq * 2 ** (detune_cents / 1200)
    for h in range(1, harmonics + 1):
        fh = f * h * (1 + inharm * h * h)
        if fh > 9000: break
        amp = 1.0 / h ** rolloff
        ph = RNG.uniform(0, 2 * np.pi) if phase_rand else 0
        part = amp * np.sin(2 * np.pi * fh * t + ph)
        if decay is not None:
            part *= np.exp(-t * decay * (1 + 0.35 * (h - 1)))
        out += part.astype(np.float32)
    return out


def pad_note(freq, dur, bright=1.7, attack=0.8, release=1.2):
    n = int(dur * SR)
    x = sum(additive(freq, n, harmonics=14, rolloff=bright, detune_cents=c) for c in (-7, 0, 7)) / 3
    return x * env_adsr(n, attack, 0.5, 0.85, release)


def pluck(freq, dur=1.2, bright=1.3, decay=3.5):
    n = int(dur * SR)
    x = additive(freq, n, harmonics=18, rolloff=bright, decay=decay)
    x[:120] *= np.linspace(0, 1, 120)
    return x


def piano(freq, dur=2.0):
    n = int(dur * SR)
    x = additive(freq, n, harmonics=12, rolloff=1.4, decay=1.6, inharm=0.0004)
    x[:60] *= np.linspace(0, 1, 60)
    return x


def bell(freq, dur=2.5, decay=2.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n, dtype=np.float32)
    for ratio, amp in ((1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)):
        x += (amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t * decay * ratio ** 0.5)).astype(np.float32)
    x[:30] *= np.linspace(0, 1, 30)
    return x


def onepole_lp(x, cutoff):
    """Time-varying one-pole lowpass. cutoff may be scalar or array (Hz)."""
    cutoff = np.broadcast_to(np.asarray(cutoff, dtype=np.float64), x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def fft_lp(x, cutoff, hp=0.0):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (f / cutoff) ** 4)
    if hp: m *= 1 / (1 + (hp / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X * m, len(x)).astype(np.float32)


def kick(dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 9)).astype(np.float32)


def hat(dur=0.08, level=0.3):
    n = int(dur * SR)
    x = RNG.standard_normal(n).astype(np.float32)
    x = x - fft_lp(x, 6000)
    return level * x * np.exp(-np.arange(n) / SR * 60)


def clap(dur=0.25):
    n = int(dur * SR)
    x = RNG.standard_normal(n).astype(np.float32)
    x = fft_lp(x, 3500, hp=900)
    e = np.exp(-np.arange(n) / SR * 22)
    for off in (0.0, 0.012, 0.024):
        k = int(off * SR); e[k:k + 200] += 0.6
    return 0.5 * x * e


def reverb(st, seconds=2.4, wet=0.28):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.zeros_like(st)
    for ch in range(2):
        ir = RNG.standard_normal(n).astype(np.float32) * np.exp(-t * 3.0 / seconds * 2.2)
        ir = fft_lp(ir, 5000)
        ir[0] = 0
        ir /= np.sqrt((ir ** 2).sum())
        L = len(st) + n
        nfft = 1 << (L - 1).bit_length()
        y = np.fft.irfft(np.fft.rfft(st[:, ch], nfft) * np.fft.rfft(ir, nfft), nfft)[:len(st)]
        out[:, ch] = st[:, ch] * (1 - wet) + y * wet * 0.9
    return out


def place(buf, x, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    l = gain * np.cos((pan + 1) * np.pi / 4)
    r = gain * np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * l
    buf[i:i + len(x), 1] += x * r


def normalize(st, peak=0.9):
    m = np.abs(st).max()
    return st * (peak / m) if m > 0 else st


# ---------------------------------------------------------------- music beds
def bed(progression, bpm, bars_per_chord=1, pad_oct=3, pad_gain=0.5, arp=None, arp_gain=0.32,
        bass=True, drums=None, bells=False, tremolo=False, drone=None, reps=4, extra=None):
    beat = 60.0 / bpm
    bar = 4 * beat
    cyc = len(progression) * bars_per_chord * bar
    total = cyc
    buf = np.zeros((int(total * SR) + SR * 3, 2), dtype=np.float32)
    t0 = 0.0
    for (root, kind) in progression:
        dur = bars_per_chord * bar
        notes = chord(root, kind, pad_oct)
        for k, n_ in enumerate(notes + [notes[0] + 12]):
            place(buf, pad_note(midi(n_), dur + 1.2, attack=min(1.0, dur * 0.3)), t0, pad_gain / 4, pan=(k - 1.5) * 0.35)
        if bass:
            b = midi(notes[0] - 12)
            x = additive(b, int(dur * SR), harmonics=6, rolloff=2.2) * env_adsr(int(dur * SR), 0.05, 0.3, 0.7, 0.3)
            place(buf, x, t0, 0.35)
        if arp:
            pattern, step, oct_ = arp
            nsteps = int(round(dur / (beat * step)))
            seq = chord(root, kind, oct_)
            seq = seq + [s + 12 for s in seq]
            for i in range(nsteps):
                idx = pattern[i % len(pattern)]
                f = midi(seq[idx % len(seq)])
                x = pluck(f, 1.0) if not tremolo else pluck(f, 0.5, decay=6)
                place(buf, x, t0 + i * beat * step, arp_gain / 2, pan=0.4 * np.sin(i))
        if bells and RNG.random() < 0.9:
            top = chord(root, kind, 6)
            place(buf, bell(midi(top[int(RNG.integers(0, len(top)))]), 3.0), t0 + beat * 2, 0.08, pan=0.5)
        t0 += dur
    if drone is not None:
        n = int(total * SR)
        x = additive(midi(drone), n, harmonics=10, rolloff=1.3) + additive(midi(drone + 7), n, harmonics=8, rolloff=1.5) * 0.6
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * np.arange(n) / SR * 0.15)
        place(buf, (x * lfo).astype(np.float32) * 0.5, 0, 0.12)
    if tremolo:
        n = int(total * SR)
        t = np.arange(n) / SR
        root = chord(progression[0][0], progression[0][1], 5)
        x = sum(additive(midi(m), n, harmonics=10, rolloff=1.2, detune_cents=d) for m, d in zip(root, (-5, 3, 6)))
        x *= (0.55 + 0.45 * np.sin(2 * np.pi * 7 * t)).astype(np.float32)
        x *= np.minimum(1, t / 3).astype(np.float32)
        place(buf, x.astype(np.float32), 0, 0.03)
    if drums:
        nbeats = int(round(total / beat))
        for i in range(nbeats):
            tb = i * beat
            if "kick" in drums and (i % 4 in (0, 2) if drums.get("kick") == "half" else True):
                place(buf, kick(), tb, 0.55)
            if "hat" in drums:
                place(buf, hat(level=0.25), tb + beat / 2, 0.5, pan=0.3)
                if drums.get("hat") == "16":
                    place(buf, hat(level=0.12), tb + beat / 4, 0.5, pan=-0.3)
                    place(buf, hat(level=0.12), tb + 3 * beat / 4, 0.5, pan=-0.3)
            if "clap" in drums and i % 4 in (1, 3):
                place(buf, clap(), tb, 0.45)
            if "tick" in drums:
                place(buf, pluck(midi(86), 0.15, decay=30), tb, 0.05, pan=0.6)
                place(buf, pluck(midi(81), 0.15, decay=30), tb + beat / 2, 0.035, pan=-0.6)
    if extra: extra(buf, beat, total)
    # wrap the reverb/release tail around so the loop is seamless
    n = int(total * SR)
    tail = buf[n:]
    loop = buf[:n].copy()
    loop[: len(tail)] += tail[: n]
    loop = reverb(loop, 2.6, 0.3)
    loop = np.tile(loop, (reps, 1))
    return normalize(loop, 0.8)


def vinyl(buf, beat, total):
    n = int(total * SR)
    x = RNG.standard_normal(n).astype(np.float32) * 0.004
    pops = RNG.random(n) < 0.0004
    x[pops] += RNG.uniform(-0.25, 0.25, pops.sum())
    buf[:n, 0] += x; buf[:n, 1] += x


def make_beds():
    beds = {}
    beds["mystery"] = bed([("D", "min"), ("Bb", "maj"), ("G", "min"), ("A", "sus4")], 76, 2,
                          pad_gain=0.55, arp=([0, 2, 1, 2, 3, 2, 1, 2], 0.5, 4), arp_gain=0.22,
                          drums={"tick": 1}, bells=True, drone=38, reps=3)
    beds["warm"] = bed([("C", "add9"), ("G", "maj"), ("A", "min7"), ("F", "maj7")], 92, 1,
                       pad_gain=0.45, arp=([0, 1, 2, 3, 4, 3, 2, 1], 0.5, 4), arp_gain=0.38,
                       drums={"hat": "8"}, reps=6)
    beds["tender"] = bed([("F", "maj7"), ("C", "maj"), ("D", "min7"), ("Bb", "add9")], 68, 1,
                         pad_gain=0.5, arp=([0, 2, 4, 2], 0.5, 4), arp_gain=0.3, bells=True, reps=6)
    beds["tension"] = bed([("E", "min"), ("C", "maj"), ("E", "min"), ("B", "sus4")], 84, 2,
                          pad_gain=0.4, arp=([0, 0, 0, 0, 1, 0, 0, 0], 0.5, 2), arp_gain=0.4,
                          tremolo=True, drone=28, drums={"kick": "half"}, reps=3)
    beds["lab"] = bed([("A", "min7"), ("F", "maj7"), ("C", "add9"), ("G", "sus4")], 112, 1,
                      pad_gain=0.35, arp=([0, 2, 4, 5, 4, 2, 1, 3], 0.25, 4), arp_gain=0.3,
                      drums={"kick": "half", "hat": "16"}, reps=6)
    beds["hero"] = bed([("G", "maj"), ("E", "min"), ("C", "maj"), ("D", "sus4")], 80, 1,
                       pad_gain=0.3, arp=([0, 1, 2, 1], 1.0, 4), arp_gain=0.45, extra=vinyl, reps=6)
    beds["vault"] = bed([("E", "maj"), ("C#", "min7"), ("A", "add9"), ("B", "sus4")], 60, 1,
                        pad_gain=0.7, bells=True, bass=True, drone=40, reps=4)
    beds["triumph"] = bed([("D", "maj"), ("A", "maj"), ("B", "min"), ("G", "add9")], 100, 1,
                          pad_gain=0.45, arp=([0, 1, 2, 4, 2, 1, 3, 2], 0.5, 4), arp_gain=0.38,
                          drums={"kick": "half", "hat": "8", "clap": 1}, reps=6)
    beds["title"] = title_theme()
    return beds


def title_theme():
    dur = 15.0
    buf = np.zeros((int(dur * SR) + SR * 3, 2), dtype=np.float32)
    # rising swell
    n = int(3.0 * SR)
    noise = RNG.standard_normal(n).astype(np.float32)
    noise = fft_lp(noise, 4000, hp=300) * np.linspace(0, 1, n) ** 2
    place(buf, noise * 0.25, 0.0)
    prog = [("D", "maj", 3.0), ("B", "min", 3.0), ("G", "add9", 3.0), ("A", "sus4", 1.5), ("A", "maj", 1.5), ("D", "add9", 3.5)]
    t = 3.0
    melody = [74, 76, 78, 81, 78, 79, 83, 81, 78, 76, 78, 74, 74]
    mt = [3.0, 3.75, 4.5, 6.0, 6.75, 7.5, 9.0, 9.75, 10.5, 11.25, 12.0, 12.75, 13.5]
    for i, (r, k, d) in enumerate(prog):
        for j, m in enumerate(chord(r, k, 3) + [chord(r, k, 3)[0] + 12]):
            place(buf, pad_note(midi(m), d + 1.5, attack=0.15), t, 0.16, pan=(j - 1.5) * 0.3)
        place(buf, kick(0.8), t, 0.9)
        place(buf, additive(midi(chord(r, k, 1)[0]), int(d * SR), harmonics=5, rolloff=2) *
              env_adsr(int(d * SR), 0.02, 0.4, 0.6, 0.4), t, 0.4)
        t += d
    for m, tt in zip(melody, mt):
        place(buf, bell(midi(m), 2.2, 1.6), tt, 0.22, pan=0.1)
        place(buf, pluck(midi(m - 12), 1.5), tt, 0.18, pan=-0.1)
    for k in range(4):
        place(buf, clap(), 12.0 + k * 0.375, 0.3)
    buf = reverb(buf, 3.0, 0.35)
    return normalize(buf[: int(17 * SR)], 0.85)


# ---------------------------------------------------------------------- sfx
def sfx_all():
    s = {}
    n = lambda d: int(d * SR)
    t = lambda d: np.arange(n(d)) / SR

    # phone vibrate: two buzzes
    x = np.zeros(n(1.0), dtype=np.float32)
    for st in (0.0, 0.5):
        tt = t(0.32)
        b = np.sign(np.sin(2 * np.pi * 170 * tt)) * 0.5 + np.sin(2 * np.pi * 340 * tt) * 0.3
        b *= env_adsr(len(tt), 0.01, 0.05, 0.9, 0.05)
        b = fft_lp(b.astype(np.float32), 1200)
        x[n(st):n(st) + len(b)] += b
    s["buzz"] = x
    s["ding"] = bell(midi(88), 1.6, 3) * 0.6 + bell(midi(95), 1.6, 3) * 0.3
    # whoosh
    d = 0.8; nn = n(d)
    w = RNG.standard_normal(nn).astype(np.float32)
    cut = 300 + 3500 * np.sin(np.linspace(0, np.pi, nn)) ** 2
    w = onepole_lp(w, cut) * np.sin(np.linspace(0, np.pi, nn)) ** 1.5
    s["whoosh"] = (w * 2.2).astype(np.float32)
    # pop (bubble)
    tt = t(0.14); f = 900 * np.exp(-tt * 18) + 400
    s["pop"] = (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)).astype(np.float32) * 0.7
    # swell
    d = 2.2; nn = n(d); tt = t(d)
    sw = RNG.standard_normal(nn).astype(np.float32)
    sw = fft_lp(sw, 6000, hp=500) * (tt / d) ** 3
    tone = sum(np.sin(2 * np.pi * midi(m) * tt) for m in (62, 69, 74, 78)) * (tt / d) ** 2 * 0.15
    s["swell"] = (sw * 0.5 + tone).astype(np.float32)
    # sting: low boom + cluster
    d = 3.0; tt = t(d)
    boom = np.sin(2 * np.pi * np.cumsum(45 + 60 * np.exp(-tt * 12)) / SR) * np.exp(-tt * 2.2)
    stab = sum(additive(midi(m), n(d), harmonics=10, rolloff=1.1) for m in (50, 53, 56, 62)) * np.exp(-tt * 1.8) * 0.15
    st = np.stack([boom + stab, boom + stab], 1).astype(np.float32)
    s["sting"] = reverb(st, 2.5, 0.4)[:, 0]
    # scribble (marker on paper)
    d = 1.6; nn = n(d)
    sc = fft_lp(RNG.standard_normal(nn).astype(np.float32), 5000, hp=1800)
    gate = np.zeros(nn, dtype=np.float32)
    pos = 0.0
    while pos < d - 0.1:
        L = RNG.uniform(0.05, 0.18)
        a, b = n(pos), n(pos + L)
        gate[a:b] = np.sin(np.linspace(0, np.pi, b - a)) * RNG.uniform(0.5, 1)
        pos += L + RNG.uniform(0.02, 0.08)
    s["scribble"] = sc * gate * 0.6
    # send (upward chirp)
    tt = t(0.25); f = 500 + 1400 * (tt / 0.25) ** 2
    s["send"] = (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.25) * 0.4).astype(np.float32)
    s["sniff"] = np.zeros(10, dtype=np.float32)
    # power up / down
    for name, a_, b_ in (("power_up", 200, 1600), ("power_down", 1400, 150)):
        d = 0.9; tt = t(d)
        f = a_ * (b_ / a_) ** (tt / d)
        x = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + np.sign(np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR)) * 0.08)
        x *= np.sin(np.pi * tt / d) ** 0.7
        s[name] = fft_lp(x.astype(np.float32), 4000)
    # paper rustle
    d = 0.7; nn = n(d)
    p = fft_lp(RNG.standard_normal(nn).astype(np.float32), 8000, hp=2500)
    crack = (RNG.random(nn) < 0.01).astype(np.float32) * RNG.uniform(-1, 1, nn)
    s["paper"] = ((p * 0.5 + crack) * np.sin(np.linspace(0, np.pi, nn))).astype(np.float32) * 0.5
    # door: thud + latch
    d = 0.9; tt = t(d)
    th = np.sin(2 * np.pi * np.cumsum(70 + 40 * np.exp(-tt * 20)) / SR) * np.exp(-tt * 10)
    latch = np.zeros(n(d)); k = n(0.12)
    latch[k:k + 400] = RNG.standard_normal(400) * np.exp(-np.arange(400) / 60)
    s["door"] = (th * 0.8 + latch * 0.4).astype(np.float32)
    # typewriter
    d = 2.6; x = np.zeros(n(d), dtype=np.float32)
    for i in range(14):
        k = n(0.1 + i * 0.13 + RNG.uniform(-0.02, 0.02))
        c = fft_lp(RNG.standard_normal(700).astype(np.float32), 6000, hp=1500) * np.exp(-np.arange(700) / 90)
        x[k:k + 700] += c * 0.6
    bl = bell(midi(96), 0.6, 6) * 0.25
    k = n(2.0); x[k:k + len(bl)] += bl[: len(x) - k]
    s["typewriter"] = x
    # radio static
    d = 1.4; nn = n(d)
    stc = fft_lp(RNG.standard_normal(nn).astype(np.float32), 4000, hp=600)
    s["static"] = stc * np.linspace(1, 0, nn) ** 1.5 * 0.35
    # wind
    d = 4.0; nn = n(d); tt = t(d)
    wn = RNG.standard_normal(nn).astype(np.float32)
    wn = onepole_lp(wn, 500 + 700 * (0.5 + 0.5 * np.sin(2 * np.pi * tt * 0.6)))
    s["wind"] = (wn * np.sin(np.pi * tt / d) * 2.5).astype(np.float32)
    # chime (arpeggiated bells)
    x = np.zeros(n(3.5), dtype=np.float32)
    for i, m in enumerate((76, 80, 83, 88)):
        b_ = bell(midi(m), 2.8, 1.8) * 0.3
        k = n(i * 0.14); x[k:k + len(b_)] += b_[: len(x) - k]
    s["chime"] = x
    # stamp
    d = 0.6; tt = t(d)
    s["stamp"] = (np.sin(2 * np.pi * np.cumsum(90 + 80 * np.exp(-tt * 40)) / SR) * np.exp(-tt * 14) * 0.9 +
                  fft_lp(RNG.standard_normal(n(d)).astype(np.float32), 3000) * np.exp(-tt * 40) * 0.5).astype(np.float32)
    # radar ping
    x = np.zeros(n(2.4), dtype=np.float32)
    for i, g in enumerate((1, 0.45, 0.2, 0.08)):
        p_ = (np.sin(2 * np.pi * 1250 * t(0.5)) * np.exp(-t(0.5) * 9)).astype(np.float32) * g * 0.4
        k = n(i * 0.45); x[k:k + len(p_)] += p_
    s["radar"] = x
    return s


def ensure_sounds(outdir):
    os.makedirs(outdir, exist_ok=True)
    marker = os.path.join(outdir, "v3.done")
    if os.path.exists(marker):
        return
    for k, v in make_beds().items():
        np.save(os.path.join(outdir, f"bed_{k}.npy"), v.astype(np.float32))
        print("bed", k, f"{len(v) / SR:.1f}s")
    for k, v in sfx_all().items():
        v = np.asarray(v, dtype=np.float32)
        np.save(os.path.join(outdir, f"sfx_{k}.npy"), v)
    open(marker, "w").write("ok")


if __name__ == "__main__":
    import sys
    ensure_sounds(sys.argv[1] if len(sys.argv) > 1 else "build/sound")
