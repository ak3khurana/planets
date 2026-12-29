"""
Arrangement + rendering of all instrumental stems.
 * Melodic / orchestral parts -> MIDI -> FluidSynth (FluidR3 GM) -> WAV stems
 * Indian percussion (dholak), hooves, ghungroo and SFX are synthesised here.
Also writes BUILD/events.json (fireworks, neighs, etc.) for the animation.
"""
import json, os, subprocess, math
import numpy as np
import soundfile as sf
import mido
from scipy.signal import butter, sosfilt

BUILD = os.environ.get("BUILD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build"))
STEMS = os.path.join(BUILD, "stems")
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
SR = 48000
song = json.load(open(os.path.join(BUILD, "song.json")))
E = song["eighth"]; BAR = song["bar"]
DUR = song["duration"] + 4.0
SEC = {s["name"]: s for s in song["sections"]}
BARS = song["bars"]
rng = np.random.default_rng(7)
os.makedirs(STEMS, exist_ok=True)


def bt(b, e=0.0):
    return b * BAR + e * E


def chord_pcs(c):
    r = c["root"]
    return [r, (r + (3 if c["minor"] else 4)) % 12, (r + 7) % 12]


def key_tonic(offset):
    return (2 + offset) % 12


def near(pc, center):
    """midi pitch with pitch-class pc nearest to center"""
    base = center - ((center - pc) % 12)
    return base if center - base <= 6 else base + 12


def voicing(c, center, n=3, prev=None):
    pcs = chord_pcs(c)
    notes = sorted(near(p, center) for p in pcs)
    if n >= 4:
        notes.append(notes[0] + 12)
    return sorted(notes)


# ------------------------------------------------------------ MIDI parts --
class Part:
    def __init__(self, name, program, channel=0, vol=100):
        self.name, self.program, self.channel, self.vol = name, program, channel, vol
        self.notes = []  # (t, dur, pitch, vel)

    def add(self, t, dur, pitch, vel=90, human=True):
        if human:
            t += rng.normal(0, 0.004)
            vel = int(np.clip(vel + rng.normal(0, 4), 1, 127))
        self.notes.append((max(0.0, t), max(0.03, dur), int(pitch), int(np.clip(vel, 1, 127))))

    def chord(self, t, dur, pitches, vel=80, strum=0.0):
        for i, p in enumerate(pitches):
            self.add(t + i * strum, dur, p, vel)


TPS = 1920  # ticks per second (tempo 120, ppq 960)


def write_midi(part, path, extra_programs=None):
    mid = mido.MidiFile(ticks_per_beat=960)
    tr = mido.MidiTrack(); mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=500000, time=0))
    ch = part.channel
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
        m.time = tick - last; last = tick
        tr.append(m)
    tr.append(mido.MetaMessage("end_of_track", time=int(2 * TPS)))
    mid.save(path)


def render_part(part):
    mpath = os.path.join(BUILD, "midi", part.name + ".mid")
    os.makedirs(os.path.dirname(mpath), exist_ok=True)
    write_midi(part, mpath)
    wpath = os.path.join(STEMS, "mus_" + part.name + ".wav")
    subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.8", "-r", str(SR),
                    "-F", wpath, SF2, mpath], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return wpath


P = {
    "flute": Part("flute", 73, 0, 110),
    "sitar": Part("sitar", 104, 0, 110),
    "shehnai": Part("shehnai", 111, 0, 105),
    "santoor": Part("santoor", 15, 0, 100),
    "harmonium": Part("harmonium", 21, 0, 90),
    "strings": Part("strings", 48, 0, 100),
    "pizz": Part("pizz", 45, 0, 105),
    "brass": Part("brass", 61, 0, 100),
    "horns": Part("horns", 60, 0, 100),
    "choir": Part("choir", 52, 0, 100),
    "bells": Part("bells", 9, 0, 90),
    "celesta": Part("celesta", 8, 0, 105),
    "bass": Part("bass", 32, 0, 115),
    "timp": Part("timp", 47, 0, 110),
    "harp": Part("harp", 46, 0, 100),
    "perc": Part("perc", 0, 9, 100),
}


def bars_of(name):
    s = SEC[name]
    return [BARS[b] for b in range(s["bar0"], s["bar0"] + s["bars"])]


def parse_mel(mel, offset):
    out = []; e = 0.0
    for tok in mel.replace("|", " ").split():
        p, d = tok.split("/")
        d = float(d)
        if p != "r":
            import re
            m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", p)
            pc = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[m.group(1)] + \
                {"#": 1, "b": -1, "": 0}[m.group(2)]
            out.append((e, d, 12 * (int(m.group(3)) + 1) + pc + offset))
        e += d
    return out


def gliss(part, t, dur, lo, hi, offset, up=True, vel=70):
    tonic = key_tonic(offset)
    scale = [p for p in range(lo, hi + 1) if (p - tonic) % 12 in (0, 2, 4, 5, 7, 9, 11)]
    if not up:
        scale = scale[::-1]
    n = len(scale)
    for i, p in enumerate(scale):
        part.add(t + dur * i / n, 0.6, p, vel - 15 + int(25 * i / n) if up else vel - int(20 * i / n), human=False)


def sus_chords(part, name, center, vel, n=3, every=1, dur_scale=1.0):
    for i, b in enumerate(bars_of(name)):
        if i % every:
            continue
        part.chord(b["t"], BAR * every * dur_scale - 0.02, voicing(b["chord"], center, n), vel)


def offbeats(part, name, center, vel, pos=(1, 2, 4, 5), dur=0.8, n=3):
    for b in bars_of(name):
        v = voicing(b["chord"], center, n)
        for p in pos:
            part.chord(b["t"] + p * E, dur * E, v, vel - (8 if p in (2, 5) else 0))


def bassline(name, style, vel=96):
    for i, b in enumerate(bars_of(name)):
        r = b["chord"]["root"]
        root = near(r, 41)
        fifth = root + 7 if root + 7 <= 52 else root - 5
        t = b["t"]
        if style == "verse":
            P["bass"].add(t, 2.6 * E, root, vel)
            P["bass"].add(t + 3 * E, 2.6 * E, fifth, vel - 10)
        elif style == "gallop":
            P["bass"].add(t, 1.8 * E, root, vel)
            P["bass"].add(t + 2 * E, 0.9 * E, root, vel - 18)
            P["bass"].add(t + 3 * E, 1.8 * E, fifth, vel - 6)
            P["bass"].add(t + 5 * E, 0.9 * E, root + 12, vel - 16)
        elif style == "long":
            P["bass"].add(t, 5.8 * E, root, vel)


def santoor_arp(t, c, center, up=True, n=6, step=1.0, vel=70):
    pcs = chord_pcs(c)
    seq = []
    p = near(pcs[0], center - 6)
    while len(seq) < n:
        for pc in pcs:
            q = near(pc, p + 3)
            while q <= (seq[-1] if seq else p - 1):
                q += 12
            seq.append(q)
            if len(seq) >= n:
                break
        p = seq[-1]
    if not up:
        seq = seq[::-1]
    for i, q in enumerate(seq):
        P["santoor"].add(t + i * step * E, 1.4 * E, q, vel - i * 2)


def scale_run(part, t, start_pitch, n, step_e, offset, down=True, vel=70, dur=0.6):
    tonic = key_tonic(offset)
    sc = [p for p in range(start_pitch - 30, start_pitch + 30) if (p - tonic) % 12 in (0, 2, 4, 5, 7, 9, 11)]
    i0 = min(range(len(sc)), key=lambda i: abs(sc[i] - start_pitch))
    for k in range(n):
        idx = i0 - k if down else i0 + k
        part.add(t + k * step_e * E, dur * step_e * E * 1.5, sc[idx], vel)


# GM percussion keys
CRASH, CRASH2, TAMB, TRI_O, TRI_M, CABASA, SPLASH, CHINA, RIDE_BELL = 49, 57, 54, 81, 80, 69, 55, 52, 53


def arrange():
    sec = SEC
    # ---------------- INTRO ----------------
    intro = bars_of("intro"); off = sec["intro"]["offset"]
    gliss(P["harp"], 0.05, 1.1, 55, 84, off, up=True, vel=72)
    for n in song["instr"]:
        pass
    for ins in song["instr"]:
        part = {"bansuri": "flute", "sitar": "sitar", "shehnai": "shehnai", "celesta": "celesta"}[ins["inst"]]
        for nt in ins["notes"]:
            vel = {"flute": 92, "sitar": 100, "shehnai": 88, "celesta": 84}[part]
            P[part].add(nt["t"], nt["dur"] * 0.96, nt["midi"] + (12 if part == "flute" else 0), vel)
    sus_chords(P["strings"], "intro", 64, 62, 4)
    sus_chords(P["choir"], "intro", 67, 40, 3)
    for i, b in enumerate(intro):
        santoor_arp(b["t"], b["chord"], 66, up=(i % 2 == 0), n=6, vel=64 if i < 4 else 56)
        P["bells"].add(b["t"], 0.8, near(b["chord"]["root"], 84), 70 if i < 4 else 58)
    # groove from bar 4
    for i, b in enumerate(intro[4:]):
        pass
    sub = dict(name="intro_groove")
    for b in intro[4:]:
        r = b["chord"]["root"]; root = near(r, 41)
        P["bass"].add(b["t"], 1.8 * E, root, 96); P["bass"].add(b["t"] + 2 * E, .9 * E, root, 78)
        P["bass"].add(b["t"] + 3 * E, 1.8 * E, root + 7 if root + 7 <= 52 else root - 5, 88)
        P["bass"].add(b["t"] + 5 * E, .9 * E, root + 12, 80)
        v = voicing(b["chord"], 64)
        for p in (1, 2, 4, 5):
            P["harmonium"].chord(b["t"] + p * E, 0.8 * E, v, 70 - (8 if p in (2, 5) else 0))
        for k in range(6):
            P["perc"].add(b["t"] + k * E, 0.1, TAMB, 70 if k in (0, 3) else 46)
    P["timp"].add(bt(3) + 3 * E, 0.3, 43, 50)
    for k in range(9):  # little timpani roll into the groove
        P["timp"].add(bt(3) + 3 * E + k * E / 3, 0.15, 43, 45 + k * 6, human=False)
    P["perc"].add(bt(4), 1.5, CRASH, 100)

    # ---------------- VERSES ----------------
    for name, fill in (("verse1", "santoor"), ("verse2", "sitar")):
        off = sec[name]["offset"]
        bassline(name, "verse", 92)
        offbeats(P["pizz"], name, 62, 74, pos=(1, 2, 4, 5), dur=0.7)
        sus_chords(P["harmonium"], name, 60, 46, 3)
        sus_chords(P["strings"], name, 57, 40, 3, every=2)
        bl = bars_of(name)
        for i, b in enumerate(bl):
            P["perc"].add(b["t"], 0.1, CABASA, 50)
            P["perc"].add(b["t"] + 3 * E, 0.1, CABASA, 44)
            if i % 2 == 1:  # line ends: fill on the last eighths
                if fill == "santoor":
                    santoor_arp(b["t"] + 3 * E, b["chord"], 74, up=False, n=6, step=0.5, vel=62)
                else:
                    top = near(chord_pcs(b["chord"])[0], 76)
                    scale_run(P["sitar"], b["t"] + 3 * E, top, 6, 0.5, off, down=True, vel=76)
            if i % 4 == 0:
                P["bells"].add(b["t"], 0.6, near(b["chord"]["root"], 84), 48)
        gliss(P["harp"], sec[name]["t0"] - 0.55, 0.5, 60, 84, off, up=False, vel=60)

    # ---------------- CHORUSES ----------------
    for name in ("chorus1", "chorus2", "chorus3"):
        off = sec[name]["offset"]
        grand = name == "chorus3"
        bassline(name, "gallop", 100 if grand else 96)
        offbeats(P["harmonium"], name, 64, 78 if not grand else 74)
        sus_chords(P["strings"], name, 67, 70 if grand else 60, 4)
        sus_chords(P["strings"], name, 55, 52 if grand else 44, 3, every=2)
        # bansuri doubling the tune an octave up
        for ln in song["lines"]:
            if ln["section"] == name:
                for nt in ln["notes"]:
                    P["flute"].add(nt["t"], nt["dur"] * 0.9, nt["midi"] + 12, 60 if not grand else 66)
        for i, b in enumerate(bars_of(name)):
            for k in range(6):
                P["perc"].add(b["t"] + k * E, 0.1, TAMB, 74 if k in (0, 3) else 50)
            if i % 2 == 0:
                P["bells"].add(b["t"], 0.7, near(b["chord"]["root"], 88), 62)
                P["timp"].add(b["t"], 0.6, near(b["chord"]["root"], 45), 70 if grand else 58)
            if name == "chorus2" and i % 2 == 1:
                santoor_arp(b["t"] + 3 * E, b["chord"], 76, up=True, n=6, step=0.5, vel=58)
            if grand:
                v = voicing(b["chord"], 67, 4)
                P["brass"].chord(b["t"], 1.2 * E, v, 92)
                P["brass"].chord(b["t"] + 3 * E, 1.0 * E, v, 80)
                P["choir"].chord(b["t"], BAR - 0.02, voicing(b["chord"], 69, 3), 64)
                hv = voicing(b["chord"], 62, 3)
                P["horns"].chord(b["t"], BAR - 0.05, hv, 66)
        P["perc"].add(sec[name]["t0"], 2.0, CRASH, 108 if grand else 96)
        if grand:
            P["perc"].add(sec[name]["t0"] + 0.01, 2.0, CRASH2, 100)
        gliss(P["harp"], sec[name]["t0"] - 0.62, 0.6, 62, 86, off, up=True, vel=70)

    # ---------------- INTERLUDE ----------------
    name = "inter"; off = sec[name]["offset"]
    bassline(name, "gallop", 94)
    offbeats(P["harmonium"], name, 64, 70)
    sus_chords(P["strings"], name, 64, 62, 4)
    sus_chords(P["choir"], name, 69, 50, 3)
    for i, b in enumerate(bars_of(name)):
        for k in range(6):
            P["perc"].add(b["t"] + k * E, 0.1, TAMB, 66 if k in (0, 3) else 44)
        if i % 2 == 0:
            P["timp"].add(b["t"], 0.6, near(b["chord"]["root"], 45), 60)
    P["perc"].add(sec[name]["t0"], 2.0, CRASH, 100)
    gliss(P["harp"], sec[name]["t0"] + 0.05, 1.0, 55, 91, off, up=True, vel=75)

    # ---------------- BRIDGE ----------------
    name = "bridge"; off = sec[name]["offset"]
    bassline(name, "long", 70)
    sus_chords(P["strings"], name, 62, 48, 4)
    sus_chords(P["choir"], name, 67, 38, 3)
    for i, b in enumerate(bars_of(name)):
        pcs = chord_pcs(b["chord"])
        r = near(pcs[0], 72); seq = [r, r + 7, near(pcs[1], r + 14), r + 7, r + 12, r + 7]
        for k, q in enumerate(seq):
            P["celesta"].add(b["t"] + k * E, 1.5 * E, q, 58 - (k % 3) * 4)
        if i % 2 == 0:
            P["perc"].add(b["t"], 0.5, TRI_O, 44)
    for e0, d, p in parse_mel("F#5/3 E5/3 | D5/6 | B4/3 E5/3 | C#5/6", off):
        P["flute"].add(bt(sec[name]["bar0"] + 4) + e0 * E, d * E * 0.95, p, 64)
    gliss(P["harp"], sec[name]["t0"] - 0.1, 1.2, 60, 88, off, up=False, vel=64)

    # ---------------- BUILD ----------------
    name = "build"; off = sec[name]["offset"]; t0 = sec[name]["t0"]
    n = 60
    for k in range(n):
        P["timp"].add(t0 + k * (2 * BAR) / n, 0.12, 45, int(40 + 70 * k / n), human=False)
    P["strings"].chord(t0, 2 * BAR, [57, 61, 64, 69, 73], 60)
    for k in range(24):  # string tremolo rising
        P["strings"].chord(t0 + k * 2 * BAR / 24, 2 * BAR / 24, [69 + (k // 6) * 2, 73 + (k // 6) * 2], 50 + k * 2)
    P["brass"].chord(t0 + BAR, BAR, [57, 61, 64, 69], 70)
    P["brass"].chord(t0 + 1.5 * BAR, 0.5 * BAR, [57, 61, 64, 69, 73], 95)
    scale_run(P["flute"], t0 + BAR + 2 * E, 81, 8, 0.5, off, down=False, vel=80)
    gliss(P["harp"], t0 + BAR, BAR - 0.05, 57, 93, off, up=True, vel=80)
    P["bass"].add(t0, 2 * BAR - 0.05, 45, 90)

    # ---------------- TAG ----------------
    name = "tag"; off = sec[name]["offset"]; tb = bars_of(name)
    for i, b in enumerate(tb):
        if i < 3:
            r = near(b["chord"]["root"], 41)
            P["bass"].add(b["t"], 1.8 * E, r, 100); P["bass"].add(b["t"] + 2 * E, .9 * E, r, 80)
            P["bass"].add(b["t"] + 3 * E, 1.8 * E, r + 7 if r + 7 <= 52 else r - 5, 92)
            P["bass"].add(b["t"] + 5 * E, .9 * E, r + 12, 84)
            v = voicing(b["chord"], 64)
            for p in (1, 2, 4, 5):
                P["harmonium"].chord(b["t"] + p * E, .8 * E, v, 74)
            P["brass"].chord(b["t"], 1.2 * E, voicing(b["chord"], 67, 4), 94)
            P["brass"].chord(b["t"] + 3 * E, 1.0 * E, voicing(b["chord"], 67, 4), 82)
            P["strings"].chord(b["t"], BAR - .02, voicing(b["chord"], 67, 4), 72)
            P["choir"].chord(b["t"], BAR - .02, voicing(b["chord"], 69, 3), 66)
            for k in range(6):
                P["perc"].add(b["t"] + k * E, 0.1, TAMB, 74 if k in (0, 3) else 50)
            for ln in song["lines"]:
                if ln["section"] == name:
                    for nt in ln["notes"]:
                        if b["t"] <= nt["t"] < b["t"] + BAR:
                            P["flute"].add(nt["t"], min(nt["dur"], 3 * BAR) * 0.9, nt["midi"] + 12, 66)
    # the big held 'hum' (bars 3-5): sustained D major, timpani roll, final hit
    th = tb[3]["t"]
    P["strings"].chord(th, 2 * BAR + 3 * E, [50, 57, 62, 66, 69, 74, 78], 82)
    P["choir"].chord(th, 2 * BAR + 3 * E, [62, 66, 69, 74], 72)
    P["horns"].chord(th, 2 * BAR + 3 * E, [57, 62, 66, 69], 78)
    P["brass"].chord(th, 0.5, [62, 66, 69, 74], 100)
    P["bass"].add(th, 2 * BAR + 3 * E, 38, 100)
    for k in range(48):
        P["timp"].add(th + BAR + k * (BAR + 3 * E) / 48, 0.1, 50, int(50 + 60 * k / 48), human=False)
    tf = tb[5]["t"] + 3 * E   # final hit
    P["brass"].chord(tf, 1.0, [50, 62, 66, 69, 74, 78], 120)
    P["strings"].chord(tf, 2.5, [38, 50, 57, 62, 66, 69, 74, 78, 81], 100)
    P["timp"].add(tf, 2.0, 38, 120)
    P["timp"].add(tf, 2.0, 50, 110)
    P["bass"].add(tf, 2.0, 38, 120)
    P["choir"].chord(tf, 2.2, [62, 66, 69, 74, 78], 90)
    P["perc"].add(tf, 3.0, CRASH, 120); P["perc"].add(tf, 3.0, CRASH2, 110)
    P["bells"].chord(tf, 1.5, [86, 90, 93], 80)
    P["perc"].add(th, 2.0, CRASH, 104)
    P["timp"].add(th, 0.8, 50, 110)

    # ---------------- OUTRO ----------------
    name = "outro"; off = sec[name]["offset"]
    ob = bars_of(name)
    for i, b in enumerate(ob):
        P["strings"].chord(b["t"], BAR - .02, voicing(b["chord"], 62, 4), 40 - i * 2)
        if i < 7:
            P["bass"].add(b["t"], 5.6 * E, near(b["chord"]["root"], 41), 58 - i * 3)
        P["harp"].chord(b["t"], 1.0, voicing(b["chord"], 72, 3), 44, strum=0.09)
    P["harp"].chord(ob[7]["t"], 3.0, [50, 57, 62, 66, 69, 74, 78, 81], 60, strum=0.12)
    P["bells"].chord(ob[7]["t"] + 0.6, 2.0, [86, 93], 50)


# ---------------------------------------------------------- synthesis ----
def env_exp(n, tau, sr=SR):
    return np.exp(-np.arange(n) / (tau * sr))


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.99)], btype="band", output="sos")
    return sosfilt(sos, x)


def lp(x, hi, order=2):
    return sosfilt(butter(order, hi / (SR / 2), output="sos"), x)


def hp(x, lo, order=2):
    return sosfilt(butter(order, lo / (SR / 2), btype="high", output="sos"), x)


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


def place(buf, t, x, gain=1.0, pan=0.0):
    s = int(round(t * SR))
    if s >= buf.shape[0] or s + len(x) <= 0:
        return
    if s < 0:
        x = x[-s:]; s = 0
    e = min(buf.shape[0], s + len(x))
    gl = gain * math.cos((pan + 1) * math.pi / 4) * 1.414
    gr = gain * math.sin((pan + 1) * math.pi / 4) * 1.414
    buf[s:e, 0] += x[:e - s] * gl
    buf[s:e, 1] += x[:e - s] * gr


def synth_percussion():
    N = int(DUR * SR)
    dh = np.zeros((N, 2)); hv = np.zeros((N, 2)); gh = np.zeros((N, 2)); fx = np.zeros((N, 2))
    events = []
    VERSE_PAT = [(0, "dha", 1.0), (2, "na", .6), (3, "ge", .7), (4, "tin", .55), (5, "na", .6), (5.5, "ka", .3)]
    CHORUS_PAT = [(0, "dha", 1.0), (1, "dhin", .7), (2, "na", .6), (2.5, "ka", .35), (3, "dha", .9), (4, "tin", .6),
                  (5, "na", .65), (5.5, "ka", .4)]
    FILL = [(0, "dha", 1.0), (1, "dhin", .7), (2, "na", .6), (3, "tr", .6), (3.5, "tr", .65), (4, "tr", .7),
            (4.5, "tr", .75), (5, "dha", .9), (5.5, "dha", .95)]
    BRIDGE_PAT = [(3, "na", .25)]
    tune = {}
    for b in BARS:
        sname = b["section"]
        s = SEC[sname]
        i = b["bar"] - s["bar0"]
        t = b["t"]
        tn = 1.0 + 0.0 * (s["offset"])
        pat = None
        if sname == "intro":
            pat = CHORUS_PAT if i >= 4 else None
            if i == 3:
                pat = [(3, "tr", .3), (3.5, "tr", .4), (4, "tr", .5), (4.5, "tr", .6), (5, "tr", .7), (5.5, "dha", .9)]
        elif sname.startswith("verse"):
            pat = FILL if i % 4 == 3 else VERSE_PAT
            if i == s["bars"] - 1:
                pat = FILL
        elif sname.startswith("chorus") or sname == "inter":
            pat = FILL if i % 4 == 3 else CHORUS_PAT
        elif sname == "bridge":
            pat = BRIDGE_PAT
        elif sname == "build":
            pat = [(k * 0.5, "tr", 0.3 + 0.7 * ((i * 12 + k) / 24)) for k in range(12)]
        elif sname == "tag":
            pat = CHORUS_PAT if i < 3 else ([(k * 0.5, "tr", 0.4 + 0.5 * k / 12) for k in range(12)] if i == 4 else None)
            if i == 5:
                pat = [(3, "dha", 1.2)]
        elif sname == "outro":
            pat = None
        if pat:
            for pos, kind, v in pat:
                place(dh, t + pos * E + rng.normal(0, 0.003), stroke(kind, v * (0.92 + 0.16 * rng.random()),
                                                                     tune=tn * (1 + rng.normal(0, 0.01))),
                      0.55, pan=-0.1 if kind in ("ge",) else 0.12)
        # hooves
        hpat = None
        if sname in ("verse1", "verse2") or (sname == "intro" and i >= 4 and False):
            hpat = [(0, True, .9), (1, False, .7), (3, True, .85), (4, False, .65)]  # trot clip-clop
        elif sname in ("chorus1", "chorus2", "chorus3") or (sname == "intro" and i >= 4) or (sname == "tag" and i < 3):
            hpat = [(0, True, 1.0), (0.5, False, .7), (1, True, .85), (3, True, 1.0), (3.5, False, .7), (4, True, .85)]
        elif sname == "bridge":
            hpat = [(0, True, .5), (3, False, .45)]
        elif sname == "outro" and i < 4:
            hpat = [(0, True, .5 - i * .1), (3, False, .45 - i * .1)]
        if hpat:
            for k, (pos, hi_, v) in enumerate(hpat):
                place(hv, t + pos * E + rng.normal(0, 0.004), hoof(v, hi_), 0.32,
                      pan=(-0.25 if k % 2 else 0.25))
        # ghungroo
        if sname.startswith("chorus") or sname in ("inter", "tag") or (sname == "intro" and i >= 4):
            if not (sname == "tag" and i >= 3):
                for k in range(6):
                    place(gh, t + k * E, jingle(1.0 if k in (0, 3) else 0.55), 0.5, pan=0.35)
        elif sname.startswith("verse"):
            for k in (0, 3):
                place(gh, t + k * E, jingle(0.6), 0.4, pan=0.35)
    # SFX ------------------------------------------------------------------
    def ev(t, kind, **kw):
        events.append(dict(t=round(t, 3), kind=kind, **kw))
    # intro: magic awakening
    place(fx, 0.2, reverse_cymbal(2.2, 0.5), 0.6)
    ev(0.0, "dawn")
    place(fx, 2.3, neigh(1.2, 0.9), 0.5, pan=-0.1); ev(2.3, "neigh")
    place(fx, bt(4) - 1.0, whoosh(1.0, 0.8), 0.35)
    # interlude: take-off
    t_in = SEC["inter"]["t0"]
    place(fx, t_in - 0.2, neigh(1.1, 1.0), 0.55, pan=0.1); ev(t_in - 0.2, "neigh")
    place(fx, t_in + 0.3, whoosh(1.8, 1.0), 0.6); ev(t_in + 0.3, "takeoff")
    place(fx, SEC["inter"]["t1"] - 1.4, whoosh(1.4, 0.7, up=False), 0.45); ev(SEC["inter"]["t1"] - 1.4, "landing")
    # verse 2: leap over the river (line 4 'chhalaang' = bars 54-55)
    t_leap = bt(SEC["verse2"]["bar0"] + 6) + 3 * E
    place(fx, t_leap - 0.3, whoosh(0.9, 0.8), 0.45); ev(t_leap, "leap")
    # chorus transitions whooshes
    for nm in ("chorus1", "chorus2", "verse2", "bridge", "outro"):
        place(fx, SEC[nm]["t0"] - 0.9, whoosh(1.0, 0.5), 0.3)
    # bridge: crickets
    tb0, tb1 = SEC["bridge"]["t0"], SEC["bridge"]["t1"]
    cr = cricket(tb1 - tb0 + 1.0)
    fade = np.minimum(1, np.minimum(np.arange(len(cr)) / SR / 1.0, (len(cr) - np.arange(len(cr))) / SR / 1.0))
    place(fx, tb0, cr * fade, 0.8, pan=-0.3)
    # build: neigh + reverse cymbal
    tbu = SEC["build"]["t0"]
    place(fx, tbu, neigh(1.3, 1.0), 0.6); ev(tbu, "neigh")
    place(fx, tbu, reverse_cymbal(2 * BAR, 0.9), 0.7)
    ev(tbu, "rise")
    # fireworks on alternate bars of the final chorus + tag
    for k, b in enumerate(range(SEC["chorus3"]["bar0"], SEC["tag"]["bar0"] + 4, 2)):
        tt = bt(b) + (0 if k % 2 == 0 else 3 * E)
        pan = float(np.clip(rng.normal(0, 0.5), -0.8, 0.8))
        place(fx, tt, firework(0.8 + 0.2 * rng.random()), 0.35, pan=pan)
        ev(tt, "firework", x=round(0.5 + pan * 0.45, 3), y=round(0.18 + 0.2 * rng.random(), 3),
           hue=int(rng.integers(0, 360)))
    tf = bt(SEC["tag"]["bar0"] + 5) + 3 * E
    for k in range(4):
        tt = tf + k * 0.12
        place(fx, tt, firework(0.9), 0.35, pan=float(rng.uniform(-0.7, 0.7)))
        ev(tt, "firework", x=round(0.2 + 0.2 * k, 3), y=round(0.15 + 0.1 * (k % 2), 3), hue=int(40 + 80 * k))
    ev(tf, "finale")
    # outro crickets + final soft neigh
    to0 = SEC["outro"]["t0"]
    cr = cricket(SEC["outro"]["t1"] - to0 + 2.0)
    fade = np.minimum(1, np.minimum(np.arange(len(cr)) / SR / 1.5, (len(cr) - np.arange(len(cr))) / SR / 2.5))
    place(fx, to0 + 0.5, cr * fade, 0.6, pan=0.3)
    place(fx, to0 + 6.6 * BAR, neigh(1.0, 0.6), 0.3, pan=0.2); ev(to0 + 6.6 * BAR, "neigh_soft")

    for nm, x in (("dholak", dh), ("hooves", hv), ("ghungroo", gh), ("sfx", fx)):
        sf.write(os.path.join(STEMS, f"syn_{nm}.wav"), x.astype(np.float32), SR, subtype="FLOAT")
    with open(os.path.join(BUILD, "events.json"), "w") as f:
        json.dump(events, f, indent=1)
    print("events", len(events))


if __name__ == "__main__":
    arrange()
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        for p in ex.map(render_part, [p for p in P.values() if p.notes]):
            print("rendered", os.path.basename(p))
    synth_percussion()
