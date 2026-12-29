"""Music engine: MIDI parts rendered with FluidSynth + numpy-synthesised
Indian percussion and toy-world sound design."""
import math, os, re, subprocess
import numpy as np
import mido
from scipy.signal import butter, sosfilt

SR = 48000
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.environ.get("BUILD", os.path.join(ROOT, "build"))
rng = np.random.default_rng(7)

NOTE_PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def chord(sym, offset=0):
    m = re.fullmatch(r"([A-G])([#b]?)(m?)(7?)", sym)
    root = (NOTE_PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)] + offset) % 12
    minor = bool(m.group(3))
    pcs = [root, (root + (3 if minor else 4)) % 12, (root + 7) % 12]
    if m.group(4):
        pcs.append((root + 10) % 12)
    return dict(root=root, minor=minor, pcs=pcs)


def near(pc, center):
    """MIDI note of pitch class pc closest to center."""
    base = center - ((center - pc) % 12)
    return base if center - base <= 6 else base + 12


def voicing(c, center, n=3):
    notes = sorted(near(pc, center) for pc in c["pcs"][:3])
    while len(notes) < n:
        notes.append(notes[len(notes) - 3] + 12)
    return notes[:n]


class Part:
    def __init__(self, name, program, channel=0, vol=100, drum=False):
        self.name, self.program, self.channel, self.vol = name, program, (9 if drum else channel), vol
        self.notes = []
        self.bends = []

    def add(self, t, dur, pitch, vel=90, human=0.004):
        if human:
            t += rng.normal(0, human)
            vel = vel + rng.normal(0, 4)
        self.notes.append((max(0.0, t), max(0.03, dur), int(pitch), int(np.clip(vel, 1, 127))))

    def chord(self, t, dur, pitches, vel=80, strum=0.0):
        for i, p in enumerate(pitches):
            self.add(t + i * strum, dur, p, vel)


TPS = 1920  # ticks per second (tempo 500000 us/beat, ppq 960)


def write_midi(part, path):
    mid = mido.MidiFile(ticks_per_beat=960)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=500000, time=0))
    ch = part.channel
    if ch != 9 or part.program:
        tr.append(mido.Message("program_change", program=part.program, channel=ch, time=0))
    tr.append(mido.Message("control_change", control=7, value=part.vol, channel=ch, time=0))
    tr.append(mido.Message("control_change", control=91, value=0, channel=ch, time=0))
    tr.append(mido.Message("control_change", control=93, value=0, channel=ch, time=0))
    ev = []
    for t, d, p, v in part.notes:
        ev.append((int(t * TPS), 1, mido.Message("note_on", note=p, velocity=v, channel=ch)))
        ev.append((int((t + d) * TPS), 0, mido.Message("note_off", note=p, velocity=0, channel=ch)))
    ev.sort(key=lambda x: (x[0], x[1]))
    last = 0
    for tick, _, m in ev:
        m.time = tick - last
        last = tick
        tr.append(m)
    tr.append(mido.MetaMessage("end_of_track", time=int(3 * TPS)))
    mid.save(path)


def render_part(part, outdir):
    os.makedirs(outdir, exist_ok=True)
    mpath = os.path.join(outdir, part.name + ".mid")
    write_midi(part, mpath)
    wpath = os.path.join(outdir, part.name + ".wav")
    subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.8", "-r", str(SR),
                    "-F", wpath, SF2, mpath], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return wpath


# ------------------------------------------------------------- DSP ------
def env_exp(n, tau, sr=SR):
    return np.exp(-np.arange(n) / (tau * sr))


def bp(x, lo, hi, order=2):
    sos = butter(order, [max(10, lo) / (SR / 2), min(hi / (SR / 2), 0.99)], btype="band", output="sos")
    return sosfilt(sos, x)


def lp(x, hi, order=2):
    return sosfilt(butter(order, min(hi / (SR / 2), 0.99), output="sos"), x)


def hp(x, lo, order=2):
    return sosfilt(butter(order, lo / (SR / 2), btype="high", output="sos"), x)


def place(buf, t, x, gain=1.0, pan=0.0):
    """Add mono x into stereo buf at time t with constant-power pan."""
    s = int(round(t * SR))
    if s >= buf.shape[0] or s + len(x) <= 0:
        return
    if s < 0:
        x = x[-s:]
        s = 0
    e = min(buf.shape[0], s + len(x))
    gl = gain * math.cos((pan + 1) * math.pi / 4) * 1.414
    gr = gain * math.sin((pan + 1) * math.pi / 4) * 1.414
    buf[s:e, 0] += x[:e - s] * gl
    buf[s:e, 1] += x[:e - s] * gr


def stroke(kind, vel=1.0, tune=1.0):
    """dholak strokes"""
    L = int(0.7 * SR)
    t = np.arange(L) / SR
    out = np.zeros(L)
    noise = rng.standard_normal(L)
    if kind in ("ge", "dha", "dhin"):
        f = 92 * tune * (1 + 0.55 * np.exp(-t / 0.03))
        ph = 2 * np.pi * np.cumsum(f) / SR
        bass = (np.sin(ph) + 0.25 * np.sin(2 * ph)) * env_exp(L, 0.22 if kind != "dhin" else 0.3)
        click = lp(noise * env_exp(L, 0.004), 1800) * 0.9
        out += 0.9 * bass + click
    if kind in ("na", "dha", "dhin", "tin", "ta"):
        f0 = 460 * tune
        modes = [(1.0, 1.0, .16), (1.47, .55, .11), (1.98, .5, .09), (2.44, .3, .07), (3.0, .22, .05)]
        dec = 1.0 if kind != "tin" else 0.45
        if kind == "dhin":
            dec = 1.6
        for r, a, tau in modes:
            out += a * np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * env_exp(L, tau * dec) * 0.55
        out += bp(noise, 2000, 7000) * env_exp(L, 0.006) * 0.8
    if kind == "ka":
        out += bp(noise, 700, 3500) * env_exp(L, 0.018) * 1.2
        out += np.sin(2 * np.pi * 180 * t) * env_exp(L, 0.02) * 0.5
    if kind == "tr":  # soft roll stroke
        out += bp(noise, 900, 4000) * env_exp(L, 0.012) * 0.8
        out += 0.4 * np.sin(2 * np.pi * 520 * tune * t) * env_exp(L, 0.04)
    return out * vel


def hoof(vel=1.0, hi=True):
    L = int(0.15 * SR)
    t = np.arange(L) / SR
    noise = rng.standard_normal(L)
    exc = noise * env_exp(L, 0.0025)
    f1 = (1150 if hi else 820) * (1 + rng.normal(0, 0.04))
    f2 = f1 * 2.3
    x = bp(exc, f1 * 0.85, f1 * 1.15, 2) * 9 + bp(exc, f2 * 0.88, f2 * 1.12, 2) * 4
    x += np.sin(2 * np.pi * (140 if hi else 110) * t) * env_exp(L, 0.018) * 0.9
    x += lp(noise, 5000) * env_exp(L, 0.0015) * 0.6
    return x * vel


def jingle(vel=1.0):
    L = int(0.25 * SR)
    t = np.arange(L) / SR
    out = np.zeros(L)
    for k in range(9):
        d = int(rng.random() * 0.018 * SR)
        f = 3800 + rng.random() * 5200
        seg = np.sin(2 * np.pi * f * t[:L - d] + rng.random() * 6) * env_exp(L - d, 0.03 + rng.random() * 0.06)
        out[d:] += seg * (0.4 + rng.random() * 0.6)
    out += hp(rng.standard_normal(L), 6000) * env_exp(L, 0.01) * 0.6
    return out * vel * 0.25


def neigh(dur=1.25, vel=1.0):
    """cartoon horse whinny: pulsed, descending, nasal"""
    L = int(dur * SR)
    t = np.arange(L) / SR
    u = t / dur
    base = 520 + 520 * np.clip(u / 0.12, 0, 1) - 640 * np.clip((u - 0.12) / 0.88, 0, 1) ** 0.8
    trem = 1 + 0.13 * np.sin(2 * np.pi * (11 - 4 * u) * t)
    f = base * trem
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = np.zeros(L)
    for h in range(1, 14):
        src += np.sin(h * ph) / h ** 1.1
    src += 0.25 * rng.standard_normal(L)
    y = bp(src, 700, 1300) * 1.2 + bp(src, 1700, 2600) * 0.8 + bp(src, 2900, 3800) * 0.35
    amp = np.clip(u / 0.05, 0, 1) * (1 - u) ** 0.6 * (0.75 + 0.25 * np.sin(2 * np.pi * (11 - 4 * u) * t))
    y *= amp
    # snort at the end
    S = int(0.35 * SR)
    sn = lp(rng.standard_normal(S), 900) * np.hanning(S) * 0.5
    out = np.zeros(L + S)
    out[:L] += y
    out[L - int(0.05 * SR):L - int(0.05 * SR) + S] += sn
    return out / (np.abs(out).max() + 1e-9) * vel


def whoosh(dur=1.2, vel=1.0, up=True):
    L = int(dur * SR)
    n = rng.standard_normal(L)
    out = np.zeros(L)
    hop = 1024
    for i in range(0, L - hop, hop):
        u = i / L
        c = 300 + 3500 * (u if up else 1 - u)
        seg = n[i:i + hop * 2]
        out[i:i + len(seg)] += bp(seg, c * 0.7, c * 1.3) * np.hanning(len(seg))
    env = np.sin(np.pi * np.linspace(0, 1, L)) ** 1.5
    return out * env * vel / (np.abs(out).max() + 1e-9)


def reverse_cymbal(dur=2.5, vel=1.0):
    L = int(dur * SR)
    n = hp(rng.standard_normal(L), 3000)
    env = (np.linspace(0, 1, L) ** 3)
    return n * env * vel * 0.5


def cricket(dur):
    L = int(dur * SR)
    t = np.arange(L) / SR
    out = np.zeros(L)
    for c in range(3):
        f = 4300 + c * 450
        period = 0.9 + c * 0.23
        phase = rng.random() * period
        gate = ((t + phase) % period) < 0.12
        am = (np.sin(2 * np.pi * 32 * t) > 0) * gate
        k = np.hanning(64); k /= k.sum()
        am = np.convolve(am.astype(float), k, mode="same")
        out += np.sin(2 * np.pi * f * t) * am * (0.6 + 0.4 * c / 2)
    return out * 0.1


def firework(vel=1.0):
    L = int(2.2 * SR)
    t = np.arange(L) / SR
    n = rng.standard_normal(L)
    boom = lp(n, 300) * env_exp(L, 0.25) * 2.5 + np.sin(2 * np.pi * 55 * t) * env_exp(L, 0.18)
    crackle = np.zeros(L)
    for k in range(70):
        p = int((0.15 + rng.random() * 1.6) * SR)
        if p < L - 400:
            crackle[p:p + 300] += hp(rng.standard_normal(300), 2500) * env_exp(300, 0.0012) * (0.4 + rng.random())
    return (boom * 0.7 + crackle * 0.5) * vel


