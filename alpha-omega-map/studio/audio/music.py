"""Underscore cues for S01E01, written as MIDI and rendered with FluidSynth (FluidR3 General MIDI soundfont).

Each cue is a list of parts: (program, channel, notes) with notes as (beat, length_in_beats, midi_pitch, velocity).
Run: python3 music.py  ->  audio/music/<cue>.wav (48 kHz stereo)
"""
import os
import subprocess
import mido
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "music")
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"

N = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
N.update({"Db": 1, "Eb": 3, "Gb": 6, "Ab": 8, "Bb": 10})


def p(name):
    """'C4' -> 60"""
    name = name.strip()
    k = 2 if len(name) > 2 and name[1] in "#b" else 1
    return 12 * (int(name[k:]) + 1) + N[name[:k]]


def seq(text, start=0.0, vel=80, stacc=1.0):
    """'C5:1 D5:.5 r:.5 E5:2' -> notes; r is a rest; chords as C4+E4+G4:2"""
    out, t = [], start
    for tok in text.split():
        name, d = tok.split(":")
        d = float(d)
        if name != "r":
            for nm in name.split("+"):
                out.append((t, d * stacc, p(nm), vel))
        t += d
    return out


def write_mid(path, bpm, parts, beats):
    mid = mido.MidiFile(ticks_per_beat=480)
    tempo = mido.bpm2tempo(bpm)
    meta = mido.MidiTrack()
    meta.append(mido.MetaMessage("set_tempo", tempo=tempo, time=0))
    meta.append(mido.MetaMessage("end_of_track", time=int(beats * 480)))
    mid.tracks.append(meta)
    for prog, ch, notes, *rest in parts:
        opts = rest[0] if rest else {}
        tr = mido.MidiTrack()
        ev = []
        if ch != 9:
            ev.append((0, mido.Message("program_change", program=prog, channel=ch)))
        ev.append((0, mido.Message("control_change", control=7, value=opts.get("vol", 100), channel=ch)))
        ev.append((0, mido.Message("control_change", control=10, value=opts.get("pan", 64), channel=ch)))
        ev.append((0, mido.Message("control_change", control=91, value=opts.get("rev", 60), channel=ch)))
        for (b, d, n, v) in notes:
            ev.append((int(b * 480), mido.Message("note_on", note=n, velocity=int(v), channel=ch)))
            ev.append((int((b + d) * 480) - 1, mido.Message("note_off", note=n, velocity=0, channel=ch)))
        for cc in opts.get("cc", []):  # (beat, control, value)
            ev.append((int(cc[0] * 480), mido.Message("control_change", control=cc[1], value=int(cc[2]), channel=ch)))
        ev.sort(key=lambda e: (e[0], 0 if e[1].type == "note_off" else 1))
        last = 0
        for t, m in ev:
            tr.append(m.copy(time=max(0, t - last)))
            last = max(last, t)
        mid.tracks.append(tr)
    mid.save(path)


def render(name, bpm, parts, beats, tail=2.0, gain=1.0):
    os.makedirs(OUT, exist_ok=True)
    mpath = os.path.join(OUT, name + ".mid")
    wpath = os.path.join(OUT, name + ".wav")
    write_mid(mpath, bpm, parts, beats)
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", "48000", "-F", wpath + ".tmp.wav", SF2, mpath], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x, sr = sf.read(wpath + ".tmp.wav")
    os.remove(wpath + ".tmp.wav")
    n = int((beats * 60 / bpm + tail) * sr)
    x = x[:n]
    fade = int(0.4 * sr)
    x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    peak = np.abs(x).max() or 1
    x = x / peak * 0.7 * gain
    sf.write(wpath, x.astype(np.float32), sr, subtype="PCM_16")
    print(f"{name}: {len(x) / sr:.1f} s")


# General MIDI programs
PIZZ, STRINGS, TREM, HARP, TIMP, CELESTA, GLOCK, VIBES, CLAR, BASSOON, FLUTE, OBOE = 45, 48, 44, 46, 47, 8, 9, 11, 71, 70, 73, 68
TRUMPET, BRASS, HORN, ACBASS, CHOIR, PIANO, MARIMBA, CELLO = 56, 61, 60, 32, 52, 0, 12, 42


def workshop():
    # C major, playful tinkering: pizzicato bass and off-beat chords, staccato clarinet tune, woodblocks
    bpm = 116
    prog = ["C", "F", "G", "C", "A", "F", "G", "C"]
    bass, stabs = [], []
    chords = {"C": ("C3", "G2", "E4+G4+C5"), "F": ("F2", "C3", "F4+A4+C5"), "G": ("G2", "D3", "D4+G4+B4"), "A": ("A2", "E3", "E4+A4+C5")}
    for i, c in enumerate(prog):
        r, f, ch = chords[c]
        bass += seq(f"{r}:1 {f}:1 {r}:1 {f}:1", start=i * 4, vel=88, stacc=0.6)
        stabs += seq(f"r:.5 {ch}:.5 r:.5 {ch}:.5 r:.5 {ch}:.5 r:.5 {ch}:.5", start=i * 4, vel=62, stacc=0.5)
    mel = seq("E5:.5 G5:.5 E5:.5 C5:.5 D5:1 r:1 "
              "F5:.5 A5:.5 F5:.5 C5:.5 E5:1 r:1 "
              "D5:.5 E5:.5 F5:.5 G5:.5 A5:.5 G5:.5 F5:.5 D5:.5 "
              "E5:.5 C5:.5 G4:1 C5:1 r:1 "
              "A4:.5 C5:.5 E5:.5 A5:.5 G5:1 r:1 "
              "F5:.5 E5:.5 D5:.5 C5:.5 A4:1 r:1 "
              "B4:.5 D5:.5 G5:.5 F5:.5 E5:.5 D5:.5 B4:.5 G4:.5 "
              "C5:1 G4:.5 E4:.5 C4:1 r:1", vel=84, stacc=0.55)
    glock = seq("r:12 G6:.5 E6:.5 C6:1 r:18 C7:.5 G6:.5 E6:.5 C6:1.5", vel=60)
    wood = []
    for b in range(32):
        wood.append((b + 0.5, 0.2, 76, 50 if b % 2 else 64))
    return bpm, [(PIZZ, 0, bass, {"vol": 110}), (PIZZ, 1, stabs, {"vol": 90, "pan": 80}), (CLAR, 2, mel, {"vol": 95, "pan": 50}),
                 (GLOCK, 3, glock, {"vol": 80}), (0, 9, wood, {"vol": 60})], 32


def fanfare():
    # brass "ta-da-da-DAAA", cymbal, then a bouncy game-show vamp
    bpm = 120
    t3 = 1 / 3
    brass = seq(f"G4+C5+E5:{t3} G4+C5+E5:{t3} G4+C5+E5:{t3} C5+E5+G5+C6:2.5 r:.5", vel=110)
    tpt = seq(f"G5:{t3} G5:{t3} G5:{t3} C6:2.5", vel=105)
    perc = [(3 - 0.02, 2.5, 49, 110), (0, 0.2, 38, 90), (t3, 0.2, 38, 90), (2 * t3, 0.2, 38, 95), (1, 0.3, 36, 110)]
    # vamp from beat 4: walking bass + vibes, two times through C-Am-Dm-G
    vb, vv, dr = [], [], []
    walk = ["C3 E3 G3 A3", "A2 C3 E3 G3", "D3 F3 A3 C4", "G2 B2 D3 F3"]
    ch = ["E4+G4+B4", "C4+E4+G4", "F4+A4+C5", "F4+G4+B4"]
    for rep in range(2):
        for i in range(4):
            b0 = 4 + rep * 16 + i * 4
            vb += seq(" ".join(n + ":1" for n in walk[i].split()), start=b0, vel=82, stacc=0.85)
            vv += seq(f"r:.5 {ch[i]}:1 r:.5 {ch[i]}:1 r:1", start=b0, vel=58)
            for k in range(4):
                dr.append((b0 + k, 0.2, 42, 52))
                dr.append((b0 + k + 0.66, 0.2, 42, 38))
                if k % 2 == 1:
                    dr.append((b0 + k, 0.2, 38, 40))
    return bpm, [(BRASS, 0, brass, {"vol": 115}), (TRUMPET, 1, tpt, {"vol": 100}), (0, 9, perc + dr, {"vol": 90}),
                 (ACBASS, 2, vb, {"vol": 105}), (VIBES, 3, vv, {"vol": 85, "pan": 76})], 36


def countdown():
    # three timpani hits rising, string tremolo crescendo, then a held suspended chord
    bpm = 94
    timp = seq("G2:1 A2:1 B2:1.5", vel=105)
    trem = [(0, 3.6, p("G3"), 70), (0, 3.6, p("D4"), 70), (0, 3.6, p("G4"), 70), (1, 2.6, p("A4"), 74), (2, 1.6, p("C5"), 80)]
    cresc = [(0.25 * i, 11, 40 + i * 6) for i in range(14)]
    return bpm, [(TIMP, 0, timp, {"vol": 120}), (TREM, 1, trem, {"vol": 100, "cc": cresc})], 3.6


def wonder():
    # the lamp blooms: harp sweep, celesta arpeggios, warm strings and soft choir in D major
    bpm = 84
    harp = [(i * 0.07, 1.5, p(n), 70 + i * 2) for i, n in enumerate("D3 F#3 A3 D4 F#4 A4 D5 F#5 A5 D6".split())]
    prog = [("D", "D3+A3+D4+F#4"), ("G", "G2+D3+G3+B3"), ("Bm", "B2+F#3+B3+D4"), ("A", "A2+E3+A3+C#4"), ("D", "D3+A3+D4+F#4")]
    arps = {"D": "D5 F#5 A5 D6", "G": "D5 G5 B5 D6", "Bm": "D5 F#5 B5 D6", "A": "C#5 E5 A5 C#6"}
    strings, cel, choir = [], [], []
    for i, (c, v) in enumerate(prog):
        b0 = 1 + i * 4
        strings += seq(f"{v}:4", start=b0, vel=70 + 4 * i)
        notes = arps[c].split()
        for k in range(8):
            cel.append((b0 + k * 0.5, 0.45, p(notes[k % 4]) + (12 if k >= 4 and c == "D" and i == 4 else 0), 64))
        choir += seq(f"{v.split('+')[-1]}:4", start=b0, vel=46)
    swell = [(0, 11, 50), (4, 11, 90), (12, 11, 115), (20, 11, 80)]
    return bpm, [(HARP, 0, harp, {"vol": 110}), (STRINGS, 1, strings, {"vol": 100, "cc": swell}), (CELESTA, 2, cel, {"vol": 100, "pan": 80}),
                 (CHOIR, 3, choir, {"vol": 70}), (GLOCK, 4, seq("r:17 D6:1 A6:3", vel=60), {"vol": 80})], 21


def tension():
    # after the blackout: low strings, a soft heartbeat on timpani
    bpm = 60
    low = seq("D2+A2:8", vel=60)
    hi = seq("r:2 F4:4 E4:2", vel=38)
    timp = seq("D2:1 r:1 D2:1 r:1 D2:1 r:1 D2:1 r:1", vel=48, stacc=0.4)
    return bpm, [(STRINGS, 0, low, {"vol": 110, "cc": [(0, 11, 40), (2, 11, 100), (7, 11, 60)]}), (TREM, 1, hi, {"vol": 70}), (TIMP, 2, timp, {"vol": 90})], 8


def maybe():
    # comic button for "...Maybe?": bassoon wah-wah and a pizzicato pluck
    bpm = 100
    return bpm, [(BASSOON, 0, seq("F3:.75 E3:.75 Eb3:.75 D3:2", vel=90), {"vol": 110}), (PIZZ, 1, seq("r:4.25 D2+A2:.5", vel=100), {"vol": 110})], 5


def candle():
    # candlelight in the blackout: soft piano and strings, D major turning to B minor
    bpm = 66
    pno = seq("r:1 A4:1 D5:1 F#5:1 E5:2 D5:1 A4:1 B4:2 A4:1 F#4:1 G4:2 A4:2", vel=52)
    pno += seq("D3+A3:4 G2+D3:4 B2+F#3:4 A2+E3:4", vel=44)
    st = seq("F#4+A4:4 D4+G4:4 D4+F#4:4 C#4+E4:4", vel=40)
    return bpm, [(PIANO, 0, pno, {"vol": 100, "rev": 80}), (STRINGS, 1, st, {"vol": 80, "cc": [(0, 11, 30), (6, 11, 80), (15, 11, 50)]})], 16


def hurt():
    # after "I don't NEED your help": a lonely oboe over a bare cello
    bpm = 60
    return bpm, [(OBOE, 0, seq("r:1 F#4:1.5 E4:.5 D4:2 B3:2 C#4:1 D4:1 E4:3", vel=60), {"vol": 90, "rev": 80}),
                 (CELLO, 1, seq("B2:4 G2:4 E2:2 F#2:2", vel=50), {"vol": 90})], 12


def drakon():
    # the eyes in the window: low string cluster, tremolo, a slow timpani heartbeat and a low choir
    bpm = 50
    low = seq("D2+Eb2:12", vel=58)
    trem = seq("r:2 A3+Bb3:10", vel=42)
    timp = seq("D2:1 r:2 D2:1 r:2 D2:1 r:2 D2:1 r:2", vel=56, stacc=0.4)
    choir = seq("r:4 D3+F3+Ab3:8", vel=40)
    sw = [(0, 11, 40), (6, 11, 110), (12, 11, 70)]
    return bpm, [(CELLO, 0, low, {"vol": 120, "cc": sw}), (TREM, 1, trem, {"vol": 90, "cc": sw}), (TIMP, 2, timp, {"vol": 100}),
                 (CHOIR, 3, choir, {"vol": 70})], 12


def chest():
    # the glowing chest: celesta and harp, a little mystery (D lydian)
    bpm = 72
    cel = seq("A5:.5 D6:.5 G#5:.5 E6:.5 A5:.5 D6:.5 F#6:1 r:1 E6:.5 B5:.5 G#5:.5 E5:.5 A5:2", vel=58)
    harp = [(i * 0.25, 1.0, p(n), 60) for i, n in enumerate("D3 A3 E4 G#4 D3 A3 E4 G#4 E3 B3 F#4 A4 D3 A3 F#4 A4".split())]
    st = seq("D4+A4:4 E4+B4:4 D4+A4:4", vel=36)
    return bpm, [(CELESTA, 0, cel, {"vol": 100, "rev": 90}), (HARP, 1, harp, {"vol": 90}), (STRINGS, 2, st, {"vol": 80})], 12


def selah():
    # Selah's warm theme: flute over harp and strings; "pause, and listen" ends on a held chord
    bpm = 70
    fl = seq("A4:1 D5:1 F#5:2 E5:1 D5:.5 E5:.5 F#5:2 r:1 A5:1 G5:1 F#5:1 E5:2 D5:1 B4:1 A4:3 r:1"
             " D5:1 F#5:1 A5:2 B5:1 A5:1 F#5:2 G5:1 F#5:1 E5:1 D5:4", vel=62)
    harp = []
    for i, ch in enumerate(["D3 A3 D4 F#4", "B2 F#3 B3 D4", "G2 D3 G3 B3", "A2 E3 A3 C#4"] * 2):
        for k, n in enumerate(ch.split()):
            harp.append((i * 4 + k * 0.5, 1.5, p(n), 58))
            harp.append((i * 4 + 2 + k * 0.5, 1.5, p(n), 52))
    st = seq("D4+F#4:4 B3+D4:4 G3+D4:4 A3+C#4:4 D4+F#4:4 B3+D4:4 G3+B3:4 A3+D4:4", vel=40)
    return bpm, [(FLUTE, 0, fl, {"vol": 95, "rev": 80}), (HARP, 1, harp, {"vol": 90}), (STRINGS, 2, st, {"vol": 85})], 32


def openmap():
    # "OPEN THE MAP!": cymbal swell and brass hit, then the theme's chorus ("Al-pha! O-me-ga!") at full tilt
    bpm = 140
    hit = seq("D4+A4+D5+F#5:3", vel=115)
    tune = seq("r:4 D5:1 A4:1 B4:.5 D5:1 A4:.5 r:.5 B4:.5 D5:1 C#5:.5 B4:.5 A4:1 "
               "F#4:.5 B4:1 A4:.5 B4:.5 D5:1 B4:.5 A4:.5 C#5:1 B4:.5 A4:.5 C#5:1.5 "
               "D5:1 D5:.5 C#5:.5 B4:1 A4:.5 B4:.5 D5:1 B4:.5 A4:.5 A4:2 B4:1 A4:.5 B4:.5 C#5:1 B4:.5 C#5:.5 D5:4", vel=108)
    chords = ["D", "G", "D", "Bm", "G", "A", "D", "G", "A", "D"]
    roots = {"D": ("D2", "D4+F#4+A4"), "G": ("G2", "D4+G4+B4"), "A": ("A2", "C#4+E4+A4"), "Bm": ("B2", "D4+F#4+B4")}
    bass, st, dr = [], [], []
    for i, c in enumerate(chords):
        b0 = 4 + i * 2
        r, ch = roots[c]
        bass += seq(f"{r}:.5 {r}:.5 {r}:.5 {r}:.5", start=b0, vel=96, stacc=0.7)
        st += seq(f"{ch}:2", start=b0, vel=80)
        dr += [(b0, 0.2, 36, 100), (b0 + 1, 0.2, 38, 90), (b0 + 0.5, 0.2, 42, 60), (b0 + 1.5, 0.2, 42, 60)]
    perc = [(0, 3, 49, 120), (4, 2, 49, 100), (24, 4, 49, 110), (0, 0.3, 36, 120)]
    timp = seq("D2:.25 D2:.25 D2:.25 D2:.25 A2:1", vel=110, start=2.5)
    return bpm, [(BRASS, 0, hit, {"vol": 120}), (TRUMPET, 1, tune, {"vol": 110}), (HORN, 2, tune, {"vol": 80}),
                 (STRINGS, 3, st + hit, {"vol": 105}), (ACBASS, 4, bass, {"vol": 100}), (TIMP, 5, timp, {"vol": 110}),
                 (0, 9, perc + dr, {"vol": 100}), (CHOIR, 6, seq("r:4 D4+A4+D5:20 D4+F#4+A4+D5:4", vel=60), {"vol": 75})], 28


def spirit():
    # the Spirit moves on the water: low strings and soft choir "oo" in D, a harp shimmer that rises and falls
    bpm = 60
    st = seq("D2+A2+D3:8 B1+F#2+D3:8 G1+D2+B2:8 A1+E2+C#3:8", vel=52)
    ch = seq("A3+D4:8 B3+D4:8 B3+D4:8 C#4+E4:8", vel=44)
    harp = []
    for i, n in enumerate("D4 F#4 A4 D5 F#5 A5 D6 A5 F#5 D5 A4 F#4".split() * 2):
        harp.append((4 + i * 0.5, 2, p(n), 40 + 25 * np.sin(i / 23 * np.pi)))
    cel = seq("r:12 A5:2 F#5:2 D6:4 r:4 C#6:2 E6:2 A5:6", vel=40)
    swell = [(0, 11, 40), (6, 11, 90), (16, 11, 110), (28, 11, 70)]
    return bpm, [(STRINGS, 0, st, {"vol": 100, "cc": swell, "rev": 110}), (CHOIR, 1, ch, {"vol": 80, "rev": 120}),
                 (HARP, 2, harp, {"vol": 85, "rev": 100}), (CELESTA, 3, cel, {"vol": 70, "rev": 110})], 32


def light():
    # "Let there be light": timpani hit, full orchestra and choir on a huge D major chord, held and blooming,
    # then a bright, flowing underscore (pizzicato, glockenspiel, flute singing the theme) for the joy that follows
    bpm = 100
    big = "D3+A3+D4+F#4+A4+D5"
    hit = seq(f"{big}:7", vel=122)
    choir = seq("D4+F#4+A4+D5:7", vel=110) + seq("D4+A4+D5:4 D4+G4+B4:4 D4+F#4+A4:4 C#4+E4+A4:4", start=8, vel=58) * 1
    timp = [(0, 0.5, p("D2"), 127)] + [(6 + k * 0.125, 0.1, p("A1"), 60 + k * 6) for k in range(8)] + [(7, 1, p("D2"), 100)]
    perc = [(0, 4, 49, 127), (0, 0.3, 36, 127), (7, 3, 49, 90)]
    brass = seq("D3+A3+D4+F#4:7", vel=124)
    # flowing underscore from beat 8
    prog = [("D", "D3", "D5 F#5 A5 F#5"), ("G", "G2", "D5 G5 B5 G5"), ("D", "D3", "F#5 A5 D6 A5"), ("A", "A2", "E5 A5 C#6 A5")] * 4
    pz, gl, bass, pad = [], [], [], []
    for i, (c, r, ar) in enumerate(prog):
        b0 = 8 + i * 4
        notes = ar.split()
        for k in range(8):
            pz.append((b0 + k * 0.5, 0.3, p(notes[k % 4]) - 12, 70))
        gl.append((b0, 1, p(notes[0]) + 12, 55))
        bass += seq(f"{r}:1 {r}:1 {r}:1 {r}:1", start=b0, vel=70, stacc=0.6)
        pad += seq({"D": "D4+F#4+A4", "G": "D4+G4+B4", "A": "C#4+E4+A4"}[c] + ":4", start=b0, vel=46)
    tune = seq("r:24 D5:1.5 A4:.5 B4:1 D5:1 A4:2 r:2 B4:1 D5:1 C#5:1 B4:1 A4:4 "
               "F#5:1.5 E5:.5 D5:1 B4:1 A4:2 r:2 B4:1 C#5:1 D5:2 r:4 "
               "D5:1.5 A4:.5 B4:1 D5:1 A4:2 r:2 G5:1 F#5:1 E5:1 C#5:1 D5:6", vel=72)
    swell = [(0, 11, 127), (4, 11, 100), (8, 11, 80)]
    return bpm, [(BRASS, 0, brass, {"vol": 120}), (STRINGS, 1, hit + pad, {"vol": 110, "cc": swell}), (CHOIR, 2, choir, {"vol": 110, "rev": 110}),
                 (TIMP, 3, timp, {"vol": 120}), (0, 9, perc, {"vol": 110}), (PIZZ, 4, pz, {"vol": 95}), (GLOCK, 5, gl, {"vol": 85}),
                 (ACBASS, 6, bass, {"vol": 90}), (FLUTE, 7, tune, {"vol": 95, "rev": 80}), (HORN, 8, seq(f"D3+A3+D4:7", vel=118), {"vol": 110})], 72


def divide():
    # light and dark ordered, not fighting: harp and celesta answer each other high (light) and low (dark),
    # strings breathe in a slow, steady pulse
    bpm = 72
    hi, lo = [], []
    for i in range(12):
        hi += [(i * 2 + k * 0.25, 0.8, p(n), 62) for k, n in enumerate("D5 F#5 A5 D6".split())]
        lo += [(i * 2 + 1 + k * 0.25, 0.8, p(n), 56) for k, n in enumerate("D3 A3 D4 F#4".split())]
    st = seq("D3+A3+F#4:4 B2+F#3+D4:4 G2+D3+B3:4 A2+E3+C#4:4 D3+A3+F#4:4 G2+D3+B3:4", vel=56)
    return bpm, [(CELESTA, 0, hi, {"vol": 90, "pan": 90}), (HARP, 1, lo, {"vol": 100, "pan": 40}), (STRINGS, 2, st, {"vol": 95})], 24


def _theme_notes():
    """Melody, chords and bass of the series theme from its MIDI (beats at 140 bpm)."""
    m = mido.MidiFile(os.path.join(os.path.dirname(os.path.dirname(HERE)), "production", "series", "music", "theme_open_the_map.midi"))
    out = []
    for tr in m.tracks[1:4]:
        t, on, notes = 0, {}, []
        for msg in tr:
            t += msg.time
            if msg.type == "note_on" and msg.velocity > 0:
                on[msg.note] = t
            elif msg.type in ("note_off", "note_on") and msg.note in on:
                t0 = on.pop(msg.note)
                notes.append((t0 / m.ticks_per_beat, (t - t0) / m.ticks_per_beat, msg.note))
        out.append(sorted(notes))
    return out


def theme():
    # the main-title theme, fully orchestrated: trumpet and flute sing the tune, strings and choir carry the chords,
    # a driving bass and drums, a cymbal swell in and a big ending
    mel, chords, bass = _theme_notes()
    end = max(b + d for b, d, n in mel)
    tune = [(b, d * 0.95, n, 104) for b, d, n in mel]
    flute = [(b, d * 0.95, n + 12, 82) for b, d, n in mel]
    st = [(b, d, n, 78) for b, d, n in chords]
    choir = [(b, d, n, 62) for b, d, n in chords if b >= 20]
    bs = [(b, min(d, 0.9), n - 12, 100) for b, d, n in bass]
    dr = []
    for b in range(4, int(end)):
        dr.append((b, 0.2, 36 if b % 2 == 0 else 38, 96 if b % 2 == 0 else 84))
        dr += [(b, 0.1, 42, 58), (b + 0.5, 0.1, 42, 50)]
    perc = [(0, 4, 49, 70), (4, 2, 49, 115), (20, 2, 49, 110), (end - 1, 4, 49, 120), (end - 1, 0.5, 36, 127)]
    timp = [(2.75 + k * 0.125, 0.1, p("A1"), 50 + k * 7) for k in range(10)] + [(end - 1, 2, p("D2"), 120)]
    hits = seq("r:4 D4+A4+D5:1", vel=110) + [(end - 1, 4, n, 118) for n in (p("D3"), p("A3"), p("D4"), p("F#4"), p("A4"), p("D5"))]
    gl = [(b, 0.5, n + 24, 50) for b, d, n in mel if b >= 20]
    return 140, [(TRUMPET, 0, tune, {"vol": 112}), (FLUTE, 1, flute, {"vol": 80, "rev": 70}), (STRINGS, 2, st, {"vol": 100}),
                 (CHOIR, 3, choir, {"vol": 85, "rev": 100}), (ACBASS, 4, bs, {"vol": 105}), (0, 9, dr + perc, {"vol": 100}),
                 (TIMP, 5, timp, {"vol": 110}), (BRASS, 6, hits, {"vol": 115}), (GLOCK, 7, gl, {"vol": 75})], end + 3


def rollcall():
    # Ark Crew roll call: bouncy marimba and pizzicato over a light drum groove in G, 116 bpm, with a "ding" on each
    # downbeat of every 4 bars so new animals land on the music
    bpm, bars = 116, 24
    prog = ["G", "C", "D", "G", "Em", "C", "D", "D"]
    tri = {"G": ("G2", "G4 B4 D5 B4"), "C": ("C3", "G4 C5 E5 C5"), "D": ("D3", "F#4 A4 D5 A4"), "Em": ("E3", "G4 B4 E5 B4")}
    mar, bass, dr, pz = [], [], [], []
    for b in range(bars):
        c = prog[b % 8]; root, ar = tri[c]; b0 = b * 4
        notes = ar.split()
        for k in range(8):
            mar.append((b0 + k * 0.5, 0.35, p(notes[k % 4]) + (12 if k in (3, 7) else 0), 78 if k % 2 == 0 else 62))
        bass += seq(f"{root}:1 r:.5 {root}:.5 {root}:1 r:1", start=b0, vel=92, stacc=0.6)
        dr += [(b0, 0.2, 36, 90), (b0 + 2, 0.2, 36, 80), (b0 + 1, 0.2, 38, 70), (b0 + 3, 0.2, 38, 76)]
        dr += [(b0 + k * 0.5, 0.1, 42, 44) for k in range(8)]
        if b % 2 == 1:
            pz += seq("D5:.5 B4:.5 G4:.5 B4:.5", start=b0 + 2, vel=60)
    gl = [(b * 4, 1.5, p("G6"), 70) for b in range(0, bars, 4)]
    return bpm, [(MARIMBA, 0, mar, {"vol": 105}), (ACBASS, 1, bass, {"vol": 100}), (0, 9, dr, {"vol": 90}), (PIZZ, 2, pz, {"vol": 85}),
                 (GLOCK, 3, gl, {"vol": 80})], bars * 4


def margins():
    # arriving in the Margins: warm, sunny strings and flute over harp, D major, unhurried
    bpm = 88
    harp = []
    for i, ch in enumerate(["D3 A3 D4 F#4 A4", "G2 D3 G3 B3 D4", "B2 F#3 B3 D4 F#4", "A2 E3 A3 C#4 E4"] * 2):
        for k, n in enumerate(ch.split()):
            harp.append((i * 4 + k * 0.33, 1.4, p(n), 60))
    st = seq("D4+F#4+A4:4 D4+G4+B4:4 D4+F#4+B4:4 C#4+E4+A4:4 D4+F#4+A4:4 D4+G4+B4:4 D4+F#4+B4:4 C#4+E4+A4:4", vel=52)
    fl = seq("r:4 A5:1.5 B5:.5 A5:1 F#5:1 D5:2 E5:1 F#5:1 G5:2 F#5:1 E5:1 D5:3 r:1 A5:1.5 B5:.5 D6:1 B5:1 A5:2 G5:1 F#5:1 E5:4", vel=64)
    return bpm, [(HARP, 0, harp, {"vol": 95}), (STRINGS, 1, st, {"vol": 90}), (FLUTE, 2, fl, {"vol": 90, "rev": 80})], 32


def lab():
    # the Light Lab: curious, sparkly science underscore in F. Vibes and celesta ostinato, pizzicato bass, soft pad,
    # light shaker; no melody to fight the dialogue. 100 bpm, 32 bars (~77 s), loops cleanly.
    bpm, bars = 100, 32
    prog = ["F", "Dm", "Bb", "C", "F", "Am", "Bb", "C"]
    ch = {"F": ("F2", "F4 A4 C5 A4", "F3+A3+C4"), "Dm": ("D3", "D4 F4 A4 F4", "D3+F3+A3"), "Bb": ("Bb2", "D4 F4 Bb4 F4", "Bb2+D3+F3"),
          "C": ("C3", "E4 G4 C5 G4", "C3+E3+G3"), "Am": ("A2", "C4 E4 A4 E4", "A2+C3+E3")}
    vib, cel, bass, pad, dr = [], [], [], [], []
    for b in range(bars):
        c = prog[b % 8]; root, ar, chord = ch[c]; b0 = b * 4
        notes = ar.split()
        for k in range(8):
            vib.append((b0 + k * 0.5, 0.45, p(notes[k % 4]), 58 if k % 2 else 70))
        if b % 2 == 1:
            cel += [(b0 + 2 + k * 0.25, 0.3, p(n) + 12, 52) for k, n in enumerate(notes)]
        bass += seq(f"{root}:1.5 {root}:.5 r:1 {root}:1", start=b0, vel=80, stacc=0.5)
        pad += seq(f"{chord}:4", start=b0, vel=38)
        dr += [(b0 + k * 0.5, 0.1, 70, 34 + (12 if k % 2 else 0)) for k in range(8)]
    return bpm, [(VIBES, 0, vib, {"vol": 92}), (CELESTA, 1, cel, {"vol": 80, "rev": 90}), (PIZZ, 2, bass, {"vol": 96}),
                 (STRINGS, 3, pad, {"vol": 70}), (0, 9, dr, {"vol": 70})], bars * 4


def quiz():
    # SELAH STOP! game-show sting: brass hits and a drum fill, 2 bars at 132 bpm
    bpm = 132
    br = seq("C4+E4+G4+C5:.5 r:.5 C4+E4+G4+C5:.5 r:.25 D4+F4+A4+D5:.25 r:.5 E4+G4+C5+E5:1.5 r:.5 F4+A4+C5+F5:.5 G4+B4+D5+G5:2.5", vel=104)
    dr = [(k * 0.25, 0.1, 38, 70 + k * 3) for k in range(8)] + [(2.0, 0.3, 49, 110), (2.0, 0.2, 36, 110), (5.5, 0.4, 49, 115), (5.5, 0.3, 36, 115)]
    gl = seq("r:5.5 C6:.25 E6:.25 G6:.25 C7:1", vel=80)
    return bpm, [(BRASS, 0, br, {"vol": 115}), (0, 9, dr, {"vol": 100}), (GLOCK, 1, gl, {"vol": 90})], 8


def think():
    # five-second thinking clock: woodblock tick-tock every half second over a pizzicato pulse that climbs, then a
    # little cymbal swell into the reveal. 120 bpm, 10 beats = 5.0 s.
    bpm = 120
    tick = [(k * 1.0, 0.1, 76 if k % 2 == 0 else 77, 96) for k in range(10)]
    pz = seq("C4:1 C4:1 D4:1 D4:1 E4:1 E4:1 F4:1 F#4:1 G4:1 G#4:1", vel=70, stacc=0.4)
    sw = [(8.0, 2.0, 49, 60)]
    return bpm, [(0, 9, tick + sw, {"vol": 100}), (PIZZ, 0, pz, {"vol": 95})], 10


def arp(chords, beats_each=4, vel=48, pattern=(0, 1, 2, 1), step=1.0, start=0.0, bass=True):
    """broken-chord piano: chords like 'C3 G3 E4' per bar; root held in the bass"""
    out, t = [], start
    for ch in chords:
        ns = [p(x) for x in ch.split()]
        if bass:
            out.append((t, beats_each, ns[0], vel - 6))
        k = 0
        b = 0.0
        while b < beats_each - 1e-6:
            idx = pattern[k % len(pattern)] + 1
            out.append((t + b, step * 1.6, ns[min(idx, len(ns) - 1)], vel - (8 if k % 2 else 0)))
            b += step; k += 1
        t += beats_each
    return out


def pad(chords, beats_each=4, vel=36, start=0.0, octave_up=False):
    out, t = [], start
    for ch in chords:
        for x in ch.split()[1:]:
            out.append((t, beats_each, p(x) + (12 if octave_up else 0), vel))
        t += beats_each
    return out


def home():
    # back on the rug, same second they left: a sly, happy pizzicato walk with clarinet (F major)
    bpm = 108
    bass = seq("F2:1 A2:1 C3:1 A2:1 Bb2:1 D3:1 F3:1 D3:1 C3:1 E3:1 G3:1 E3:1 F2:1 C3:1 F3:1 r:1" * 1 +
               " F2:1 A2:1 C3:1 A2:1 Bb2:1 D3:1 F3:1 D3:1 G2:1 Bb2:1 C3:1 E3:1 F2:2 r:2", vel=70, stacc=0.5)
    cl = seq("r:2 C5:.5 D5:.5 F5:1 r:1 D5:.5 F5:.5 Bb5:1 A5:.5 G5:.5 E5:2 r:2 C5:.5 D5:.5 F5:1 "
             "r:2 C5:.5 D5:.5 F5:1 r:1 F5:.5 G5:.5 A5:1 Bb5:.5 G5:.5 E5:1 C5:1 F5:2 r:2", vel=62, stacc=0.7)
    gl = seq("r:7 A6:.5 r:8.5 r:7 C7:.5 r:8.5", vel=50)
    return bpm, [(PIZZ, 0, bass, {"vol": 100}), (CLAR, 1, cl, {"vol": 92, "rev": 50}), (GLOCK, 2, gl, {"vol": 70})], 32


def gospel():
    # the couch: tender piano and strings under the conversation (C major), sparse so every word is heard
    bpm = 63
    prog = ["C3 G3 C4 E4", "A2 E3 A3 C4", "F2 C3 F3 A3", "G2 D3 G3 B3",
            "E2 C3 G3 C4", "F2 C3 F3 A3", "D3 A3 D4 F4", "G2 D3 F3 B3",
            "A2 E3 A3 C4", "E2 B2 E3 G3", "F2 C3 F3 A3", "C3 G3 C4 E4",
            "F2 C3 F3 A3", "G2 D3 G3 B3", "A2 E3 A3 C4", "F2 C3 F3 A3",
            "C3 G3 C4 E4", "F2 C3 A3 C4", "G2 D3 G3 B3", "C3 G3 C4 E4",
            "A2 E3 A3 C4", "F2 C3 F3 A3", "G2 D3 G3 B3", "C3 G3 C4 E4", "C3 G3 C4 E4", "C3 G3 C4 E4"]
    pno = arp(prog, vel=44, pattern=(0, 1, 2, 1), step=1.0)
    mel = seq("r:32 E5:2 D5:1 C5:1 D5:4 r:4 G5:2 F5:1 E5:1 D5:4 r:4 C5:2 B4:1 A4:1 G4:4 r:4 F5:2 E5:1 D5:1 C5:4 r:4 "
              "r:16 E5:2 F5:1 G5:1 A5:3 G5:1 F5:2 E5:2 D5:4 C5:8", vel=40)
    st = pad(prog, vel=30)
    sw = [(0, 11, 30), (16, 11, 70), (48, 11, 95), (80, 11, 80), (100, 11, 40)]
    return bpm, [(PIANO, 0, pno, {"vol": 96, "rev": 85}), (STRINGS, 1, st, {"vol": 74, "cc": sw}), (FLUTE, 2, mel, {"vol": 62, "rev": 90})], 104


def prayer():
    # heads bowed: a soft hymn chorale, choir pad and piano (F major)
    bpm = 56
    prog = ["F2 C3 F3 A3 C4", "Bb2 D3 F3 Bb3 D4", "C3 E3 G3 C4 E4", "F2 C3 F3 A3 C4",
            "D3 A3 D4 F4", "Bb2 F3 Bb3 D4", "C3 G3 C4 E4", "F2 C3 F3 A3 F4"]
    pno = []
    t = 0
    for ch in prog:
        ns = [p(x) for x in ch.split()]
        pno += [(t, 4, n, 42) for n in ns]
        t += 4
    ch = pad(prog, vel=34)
    return bpm, [(PIANO, 0, pno, {"vol": 92, "rev": 90}), (CHOIR, 1, ch, {"vol": 70, "rev": 100})], 32


def mystery():
    # "That's... my father's handwriting." a harp rises, celesta asks a question, a low cello holds it open
    bpm = 60
    harp = [(i * 0.12, 1.5, p(n), 62) for i, n in enumerate("D3 A3 D4 E4 G#4 A4 D5 E5".split())]
    cel = seq("r:1.5 A5:.5 G#5:.5 E5:.5 D6:2 C#6:1 r:1 G#5:3", vel=60)
    vc = seq("D2:10", vel=52)
    st = seq("r:1 D4+G#4+C#5:9", vel=34)
    sw = [(0, 11, 30), (3, 11, 90), (10, 11, 40)]
    return bpm, [(HARP, 0, harp, {"vol": 96, "rev": 90}), (CELESTA, 1, cel, {"vol": 100, "rev": 100}),
                 (CELLO, 2, vc, {"vol": 90, "cc": sw}), (STRINGS, 3, st, {"vol": 80, "cc": sw})], 10


def thread():
    # the Scarlet Thread: simple piano only, unhurried (D major)
    bpm = 66
    prog = ["D3 A3 D4 F#4", "B2 F#3 B3 D4", "G2 D3 G3 B3", "A2 E3 A3 C#4",
            "F#2 D3 F#3 A3", "G2 D3 G3 B3", "E2 B2 E3 G3", "A2 E3 G3 C#4",
            "B2 F#3 B3 D4", "G2 D3 G3 B3", "D3 A3 D4 F#4", "A2 E3 A3 C#4",
            "G2 D3 G3 B3", "A2 E3 A3 C#4", "D3 A3 D4 F#4", "D3 A3 D4 F#4"]
    lh = arp(prog, vel=40, pattern=(0, 1, 2, 1), step=1.0)
    rh = seq("F#5:2 E5:1 D5:1 D5:2 C#5:1 B4:1 B4:2 A4:1 G4:1 A4:4 "
             "A4:2 B4:1 C#5:1 D5:2 B4:2 G4:2 E5:2 C#5:4 "
             "D5:2 F#5:1 E5:1 D5:2 B4:2 A4:2 F#5:2 E5:4 "
             "D5:2 B4:1 G4:1 A4:2 C#5:2 D5:8", vel=50)
    return bpm, [(PIANO, 0, lh + rh, {"vol": 100, "rev": 90})], 64


def _midi_notes(path, track):
    m = mido.MidiFile(path)
    tpb, t, on, out = m.ticks_per_beat, 0, {}, []
    for msg in m.tracks[track]:
        t += msg.time
        if msg.type == "note_on" and msg.velocity > 0:
            on[msg.note] = t
        elif msg.type in ("note_off", "note_on") and msg.note in on:
            b = on.pop(msg.note)
            out.append((b / tpb, (t - b) / tpb, msg.note))
    return sorted(out)


MEMORY_MID = os.path.join(HERE, "..", "..", "production", "series", "music", "memory_verse_genesis_1_1.midi")
MEMORY_INTRO = 4.0   # beats of groove before the first sung note


def memory():
    # Memory Verse Song "In the Beginning" (Genesis 1:1): the melody from the lead sheet, sung by a kids' "ooh" choir
    # doubled by flute, with guitar strums, pizzicato bass, a stompy groove and the claps and stomps built in. 112 bpm.
    bpm, I = 112, MEMORY_INTRO
    mel = [(b + I, d, n) for b, d, n in _midi_notes(MEMORY_MID, 1)]
    ch = [(b + I, d, n) for b, d, n in _midi_notes(MEMORY_MID, 2)]
    bs = [(b + I, d, n) for b, d, n in _midi_notes(MEMORY_MID, 3)]
    end = max(b + d for b, d, n in mel)
    voice = [(b, d * 0.95, n + 12, 100) for b, d, n in mel]
    flute = [(b, d * 0.9, n + 12, 78) for b, d, n in mel]
    gl = [(b, 0.4, n + 24, 46) for b, d, n in mel if b >= I + 24]
    gtr = []
    for b, d, n in ch:
        for k in range(int(max(1, round(d)))):
            gtr.append((b + k, 0.45, n, 74)); gtr.append((b + k + 0.5, 0.3, n, 56))
    st = [(b, d, n - 12, 60) for b, d, n in ch]
    bass = [(b, min(d, 0.9), n, 96) for b, d, n in bs]
    dr = []
    for b in range(0, int(end) + 2):
        dr.append((b, 0.2, 36, 92 if b % 2 == 0 else 0))
        if b % 2 == 1: dr.append((b, 0.2, 54, 70))
        dr += [(b, 0.1, 82, 46), (b + 0.5, 0.1, 82, 34)]
    dr = [x for x in dr if x[3] > 0]
    claps = [I + x for x in (3.5, 4.5, 8.5, 9.5)]
    dr += [(c, 0.2, 39, 120) for c in claps] + [(c, 0.2, 39, 100) for c in claps]
    for c in (I + 15.5, I + 16.5):
        dr += [(c, 0.3, 36, 127), (c, 0.3, 41, 120), (c, 0.3, 43, 110)]
    dr += [(I + 12.4, 1.2, 55, 70)]   # a splash for "the heaven" (the whoosh is a sound effect on top)
    dr += [(end, 3, 49, 118), (end, 0.4, 36, 127)]
    fin = [(end, 3, n, 100) for n in (p("G3"), p("D4"), p("G4"), p("B4"), p("D5"), p("G5"))]
    return bpm, [(53, 0, voice, {"vol": 112, "rev": 80}), (FLUTE, 1, flute, {"vol": 70, "rev": 70}), (25, 2, gtr, {"vol": 90}),
                 (STRINGS, 3, st + fin, {"vol": 80}), (PIZZ, 4, bass, {"vol": 110}), (0, 9, dr, {"vol": 105}), (GLOCK, 5, gl, {"vol": 70}),
                 (BRASS, 6, [(end, 3, n, 110) for n in (p("G3"), p("B3"), p("D4"), p("G4"))], {"vol": 100})], end + 4



MEMORY2_MID = os.path.join(HERE, "..", "..", "production", "series", "music", "memory_verse_psalm_19_1.midi")


def memory2():
    # Memory Verse Song "The Heavens Declare" (Psalm 19:1), D major, 112 bpm, in the style of "In the Beginning": the
    # lead-sheet melody sung by the kids' "ooh" choir doubled by flute, guitar strums, pizzicato bass, the stompy groove,
    # and the actions built in: a splash for the WHOOSH, claps and glockenspiel dings on "point! point!", a glittering run
    # up for "spread it wide", marimba raindrops for "pitter-patter", a stomp for "one!", and the cheer.
    bpm, I = 112, MEMORY_INTRO
    mel = [(b + I, d, n) for b, d, n in _midi_notes(MEMORY2_MID, 1)]
    ch = [(b + I, d, n) for b, d, n in _midi_notes(MEMORY2_MID, 2)]
    bs = [(b + I, d, n) for b, d, n in _midi_notes(MEMORY2_MID, 3)]
    end = max(b + d for b, d, n in mel)
    voice = [(b, d * 0.95, n + 12, 100) for b, d, n in mel]
    flute = [(b, d * 0.9, n + 12, 78) for b, d, n in mel]
    gl = [(b, 0.4, n + 24, 46) for b, d, n in mel if b >= I + 32]
    gtr = []
    for b, d, n in ch:
        for k in range(int(max(1, round(d)))):
            gtr.append((b + k, 0.45, n, 74)); gtr.append((b + k + 0.5, 0.3, n, 56))
    st = [(b, d, n - 12, 60) for b, d, n in ch]
    bass = [(b, min(d, 0.9), n, 96) for b, d, n in bs]
    dr = []
    for b in range(0, int(end) + 2):
        dr.append((b, 0.2, 36, 92 if b % 2 == 0 else 0))
        if b % 2 == 1: dr.append((b, 0.2, 54, 70))
        dr += [(b, 0.1, 82, 46), (b + 0.5, 0.1, 82, 34)]
    dr = [x for x in dr if x[3] > 0]
    dr += [(I + 2.5, 1.4, 55, 84), (I + 2.5, 0.3, 36, 110)]                                    # WHOOSH
    for c in (I + 10.5, I + 11.5):                                                              # point! point!
        dr += [(c, 0.2, 39, 120), (c, 0.2, 39, 100)]
    gl += [(I + 10.5, 0.6, p("A6"), 96), (I + 11.5, 0.8, p("D7"), 100)]
    gl += [(I + 15.5 + k * 0.25, 0.3, n, 70 + k * 4) for k, n in enumerate(                     # spread it wide
        [p(x) for x in ("D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6")])]
    dr += [(I + 17.5, 1.5, 49, 70)]
    mar = [(I + 22.5 + k * 0.25, 0.2, n, 92 - k * 3) for k, n in enumerate(                     # pitter-patter
        [p(x) for x in ("A6", "F#6", "D6", "A6", "E6", "B5", "F#6", "D6")])]
    for c in (I + 27.5,):                                                                       # stomp!
        dr += [(c, 0.3, 36, 127), (c, 0.3, 41, 120), (c, 0.3, 43, 110)]
    dr += [(I + 28.5, 2, 57, 96)]                                                               # cheer
    dr += [(end, 3, 49, 118), (end, 0.4, 36, 127)]
    fin = [(end, 3, n, 100) for n in (p("D3"), p("A3"), p("D4"), p("F#4"), p("A4"), p("D5"))]
    return bpm, [(53, 0, voice, {"vol": 112, "rev": 80}), (FLUTE, 1, flute, {"vol": 70, "rev": 70}), (25, 2, gtr, {"vol": 90}),
                 (STRINGS, 3, st + fin, {"vol": 80}), (PIZZ, 4, bass, {"vol": 110}), (0, 9, dr, {"vol": 105}), (GLOCK, 5, gl, {"vol": 74, "rev": 60}),
                 (MARIMBA, 7, mar, {"vol": 100, "rev": 40}),
                 (BRASS, 6, [(end, 3, n, 110) for n in (p("D3"), p("F#3"), p("A3"), p("D4"))], {"vol": 100})], end + 4

def trunk():
    # Eb's delighted elephant trumpet: a brassy rising blast
    bpm = 120
    tp = [(0, 0.3, p("G4"), 100), (0.25, 0.3, p("B4"), 108), (0.5, 0.3, p("D5"), 116), (0.75, 2.2, p("G5"), 124)]
    hn = [(0.75, 2.2, p("G4"), 100), (0.75, 2.2, p("D4"), 96)]
    return bpm, [(TRUMPET, 0, tp, {"vol": 120, "rev": 50}), (HORN, 1, hn, {"vol": 110})], 3.5


def sign():
    # the Waymarker sign swinging in: a plucky lift-off, a glockenspiel calling the theme's first notes, a timpani
    # landing as the sign settles, and a little shimmer as the gold letters catch the light
    bpm = 120
    pz = seq("G3+D4+B4:.5 r:.5 C4+E4+G4:.5 r:.5 D4+A4+F#4:.5 r:.5 G3+D4+G4:2", vel=96, stacc=0.5)
    gl = seq("r:.5 D5:.5 G5:.5 B5:.5 D6:.5 r:.5 G6:2", vel=84)
    timp = [(0, 0.4, p("G2"), 70)] + [(2.0 + i * 0.125, 0.12, p("D2"), 40 + i * 9) for i in range(8)] + [(3.0, 1.5, p("G2"), 118)]
    br = seq("r:3 G3+B3+D4+G4:1.5", vel=92)
    cel = seq("r:3.5 G6:.25 B6:.25 D7:1", vel=58)
    return bpm, [(PIZZ, 0, pz, {"vol": 104}), (GLOCK, 1, gl, {"vol": 92, "rev": 60}), (TIMP, 2, timp, {"vol": 116}),
                 (BRASS, 3, br, {"vol": 100}), (CELESTA, 4, cel, {"vol": 90, "rev": 90})], 5


# ---------------------------------------------------------------- S01E02
def slowmo():
    # the drop in extreme slow motion: a low string tremolo swelling, celesta notes falling like water
    bpm = 60
    trem = seq("D2+A2+D3:6", vel=70)
    cel = seq("r:.5 A6:1 r:.5 E6:1 r:.5 C6:1.5 r:1", vel=58)
    return bpm, [(TREM, 0, trem, {"vol": 100, "cc": [(0, 11, 20), (4.5, 11, 110), (5.8, 11, 30)]}),
                 (CELESTA, 1, cel, {"vol": 100, "rev": 110})], 6


def leak():
    # the leak: a sneaky D-minor pizzicato walk with marimba "plinks", a clarinet tune that keeps getting interrupted,
    # a bassoon grumbling under it, and an unresolved A7 at the end (the drips are winning)
    bpm = 112
    prog = ["Dm", "Dm", "Gm", "Dm", "Bb", "A7", "Dm", "A7", "Dm", "Dm", "Gm", "Dm", "Bb", "A7", "A7", "A7"]
    V = {"Dm": ("D2", "A2", "D4+F4+A4"), "Gm": ("G2", "D3", "D4+G4+A#4"), "Bb": ("A#1", "F2", "D4+F4+A#4"), "A7": ("A1", "E2", "C#4+E4+G4")}
    bass, stabs, mar = [], [], []
    for i, c in enumerate(prog):
        r, f, ch = V[c]
        if i < 14:
            bass += seq(f"{r}:1 {f}:1 {r}:1 {f}:1", start=i * 4, vel=86, stacc=0.5)
            stabs += seq(f"r:.5 {ch}:.5 r:.5 {ch}:.5 r:.5 {ch}:.5 r:.5 {ch}:.5", start=i * 4, vel=56, stacc=0.4)
        # a two-note drip at the end of most bars: high then low, like a drop and its splash
        if i % 2 == 0 and i < 14:
            mar += seq("A6:.25 E6:.25", start=i * 4 + 3.5, vel=78)
    mel = seq("D5:.5 F5:.5 A#5:1 A5:.5 G5:.5 F5:1 "
              "E5:.5 G5:.5 C#5:1 r:2 "
              "F5:.5 E5:.5 D5:.5 A4:.5 D5:1 r:1 "
              "C#5:.5 E5:.5 G5:.5 A#5:.5 A5:1 r:1", start=16, vel=82, stacc=0.6)
    mel += seq("D5:.5 F5:.5 A#5:1 A5:.5 G5:.5 F5:1 E5:.5 G5:.5 C#5:1 r:2", start=48, vel=86, stacc=0.6)
    bsn = seq("D3:1 r:1 A2:1 r:1 D3:.5 E3:.5 F3:1 r:2", start=32, vel=84, stacc=0.7)
    bsn += seq("G2:1 r:1 D3:1 r:1 A2:2 r:2", start=40, vel=84, stacc=0.7)
    # the end: the band stops and the strings hang on A7, swelling, waiting for the next drip
    trem = seq("A2+G3+C#4+E4:8", start=56, vel=80)
    return bpm, [(PIZZ, 0, bass, {"vol": 110}), (PIZZ, 1, stabs, {"vol": 86, "pan": 80}), (MARIMBA, 2, mar, {"vol": 100, "pan": 40}),
                 (CLAR, 3, mel, {"vol": 95, "pan": 54}), (BASSOON, 4, bsn, {"vol": 105, "pan": 70}),
                 (TREM, 5, trem, {"vol": 95, "cc": [(56, 11, 30), (63, 11, 120)]})], 64


def cloud():
    # inside a cloud sitting on the sea: hushed high strings, a soft "oo" choir, a flute breathing a three-note
    # figure, and slow celesta drops, all hanging on an open fifth that never quite settles
    bpm = 60
    st = seq("D3+A3+E4:8 C3+G3+E4:8 D3+A3+E4:8 B2+F#3+E4:8", vel=44)
    hi = seq("A5+E6:8 G5+E6:8 A5+E6:8 F#5+E6:8", vel=34)
    ch = seq("A3+E4:8 G3+E4:8 A3+E4:8 F#3+D4:8", vel=40)
    fl = seq("r:4 E5:1.5 D5:.5 A4:4 r:6 E5:1.5 F#5:.5 E5:4 r:10", vel=54)
    cel = [(2 + k * 2.75, 1.5, p(n), 40) for k, n in enumerate("E6 B5 A6 E6 D6 B5 E6 A5 E6 B5".split())]
    swell = [(0, 11, 30), (8, 11, 80), (20, 11, 95), (30, 11, 50)]
    return bpm, [(STRINGS, 0, st, {"vol": 95, "cc": swell, "rev": 120}), (TREM, 1, hi, {"vol": 60, "rev": 120}),
                 (CHOIR, 2, ch, {"vol": 75, "rev": 127}), (FLUTE, 3, fl, {"vol": 80, "rev": 110}),
                 (CELESTA, 4, cel, {"vol": 70, "rev": 120, "pan": 90})], 32


def expanse():
    # "Let there be a firmament": not a crash. A long, rising swell, like an orchestra standing up. Low strings
    # alone, then the choir, then horns, the chords climbing until the whole orchestra opens on D major, wide and
    # held, with the harp running up and down like wind and a horn singing a long, spreading line over it
    bpm = 64
    prog = ["D2+A2+D3+E3", "D2+A2+D3+G3", "D2+B2+E3+G3", "D2+A2+E3+A3", "D2+A2+D3+F#3+A3", "G1+D2+B2+D3+G3", "D2+A2+D3+F#3+A3", "D2+A2+D3+F#3+A3"]
    st = []
    for i, c in enumerate(prog):
        up = "+".join(n[:-1] + str(int(n[-1]) + 1) for n in c.split("+")[1:]) if i >= 3 else ""
        st += seq(f"{c + ('+' + up if up else '')}:4", start=i * 4, vel=60 + i * 7)
    choir = seq("r:4 A3+D4:4 B3+E4:4 C#4+E4:4 D4+F#4+A4:4 D4+G4+B4:4 D4+F#4+A4:8", vel=58)
    horns = seq("r:8 E3+B3:4 E3+A3:4 F#3+A3+D4:4 G3+B3+D4:4 F#3+A3+D4:8", vel=92)
    tune = seq("r:16 A4:2 D5:2 E5:1 F#5:1 A5:6 G5:1 F#5:1 E5:2 D5:4 r:2", vel=96)
    harp = []
    for k in range(16):
        notes = "D4 F#4 A4 D5 F#5 A5 D6 A5 F#5 D5 A4 F#4".split()
        for j, n in enumerate(notes):
            harp.append((16 + k + j / 12, 0.3, p(n), 50 + 3 * (k % 4)))
    timp = [(15 + k * 0.125, 0.1, p("D2"), 40 + k * 9) for k in range(8)] + [(16, 2, p("D2"), 96)]
    swell = [(0, 11, 25), (8, 11, 70), (14, 11, 110), (16, 11, 127), (30, 11, 100)]
    return bpm, [(STRINGS, 0, st, {"vol": 115, "cc": swell, "rev": 100}), (CHOIR, 1, choir, {"vol": 100, "cc": swell, "rev": 120}),
                 (HORN, 2, horns, {"vol": 100, "cc": swell}), (HORN, 3, tune, {"vol": 110, "rev": 90}),
                 (HARP, 4, harp, {"vol": 90, "pan": 80, "rev": 100}), (TIMP, 5, timp, {"vol": 110})], 32


def evening():
    # evening and morning: the strings warm into G, dim through E minor and C as the blue comes, a music-box celesta
    # rocks gently like a lullaby, then the light returns on D with a soft harp sweep (no birdsong yet: that's Day Five)
    bpm = 66
    bars = [("G2+D3+B3", 4, "G5", "B5"), ("E2+B2+G3", 2, "E5", "G5"), ("C2+G2+E3", 2, "C5", "E5"), ("D2+A2+F#3", 4, "D5", "F#5"), ("G2+D3+B3", 4, "G5", "B5")]
    st, cel, b0 = [], [], 0
    for ch, n, a, b in bars:
        st += seq(f"{ch}:{n}", start=b0, vel=56)
        for k in range(n):
            cel.append((b0 + k, 0.9, p(a if k % 2 == 0 else b), 48 if ch.startswith(("E2", "C2")) else 54))
        b0 += n
    harp = [(8 + j * 0.08, 1.5, p(n), 60 + j * 2) for j, n in enumerate("D3 A3 D4 F#4 A4 D5 F#5 A5".split())]
    fl = seq("r:9 A5:1 F#5:1 D5:1 G5:4", vel=60)
    swell = [(0, 11, 70), (4, 11, 50), (7, 11, 60), (8, 11, 100)]
    return bpm, [(STRINGS, 0, st, {"vol": 100, "cc": swell, "rev": 110}), (CELESTA, 1, cel, {"vol": 90, "rev": 110}),
                 (HARP, 2, harp, {"vol": 95}), (FLUTE, 3, fl, {"vol": 85, "rev": 100})], 16


def ice():
    # Pemba's ice shelf: a waddling polar romp in G. Bassoon and pizzicato "oom-pah" feet, marimba and glockenspiel
    # sparkle like snow, woodblock ticks; warm enough to sit under talk. 132 bpm, 32 bars (~58 s), loops.
    bpm, bars = 132, 32
    prog = ["G", "G", "C", "D", "G", "Em", "C", "D"]
    ch = {"G": ("G2", "D3", "G4 B4 D5 B4"), "C": ("C3", "G2", "C5 E5 G5 E5"), "D": ("D3", "A2", "D5 F#5 A5 F#5"), "Em": ("E2", "B2", "E4 G4 B4 G4")}
    bsn, pz, mar, gl, wb = [], [], [], [], []
    for b in range(bars):
        c = prog[b % 8]; r1, r2, ar = ch[c]; b0 = b * 4
        pz += seq(f"{r1}:1 r:1 {r2}:1 r:1", start=b0, vel=88, stacc=0.4)
        if b % 4 in (0, 2):
            bsn += seq(f"r:1 {r1[0]}3:.5 r:.5 {r2[0]}3:.5 r:.5 {r1[0]}3:.5 r:.5", start=b0, vel=78, stacc=0.6)
        notes = ar.split()
        for k in range(4):
            mar.append((b0 + k + 0.5, 0.3, p(notes[k]), 60 + (8 if k == 0 else 0)))
        if b % 2 == 1:
            gl += [(b0 + 3 + k * 0.25, 0.2, p(n) + 12, 50) for k, n in enumerate(notes)]
        wb += [(b0 + k, 0.1, 76, 40 + (14 if k % 2 else 0)) for k in range(4)]
    return bpm, [(BASSOON, 0, bsn, {"vol": 96}), (PIZZ, 1, pz, {"vol": 104}), (MARIMBA, 2, mar, {"vol": 96}),
                 (GLOCK, 3, gl, {"vol": 70, "rev": 70}), (0, 9, wb, {"vol": 80})], bars * 4


def menace():
    # the raptors circle: a driving D-minor ostinato in the cellos, tremolo strings leaning on the flat second, a soft
    # timpani heartbeat with a roll every fourth bar, a low choir and a high cluster. 96 bpm, 16 bars, loops cleanly.
    bpm, bars = 96, 16
    osti, timp, trem = [], [], []
    cells = ["D2 D2 F2 D2 Eb2 D2 C2 D2", "D2 D2 F2 D2 Eb2 D2 A1 Bb1"]
    for b in range(bars):
        b0 = b * 4
        for k, n in enumerate(cells[b % 2].split()):
            osti.append((b0 + k * 0.5, 0.32, p(n), 86 if k % 4 == 0 else 66))
        timp += [(b0, 0.5, p("D2"), 62), (b0 + 2, 0.5, p("D2"), 48)]
        if b % 4 == 3:
            timp += [(b0 + 3 + k * 0.125, 0.1, p("A1"), 46 + k * 6) for k in range(8)]
    chords = ["D3+A3", "Eb3+Bb3", "D3+A3", "C3+G3"]
    for b in range(0, bars, 2):
        trem += seq(f"{chords[(b // 2) % 4]}:8", start=b * 4, vel=54)
    choir = seq("r:16 D3+F3+A3:16 Eb3+G3+Bb3:16 D3+F3+A3:16", vel=44)
    hi = seq("r:32 A4+Bb4:16 A4+Bb4:16", vel=32)
    sw = sorted([(b * 8, 11, 60) for b in range(bars // 2)] + [(b * 8 + 6, 11, 112) for b in range(bars // 2)])
    return bpm, [(CELLO, 0, osti, {"vol": 120}), (TREM, 1, trem, {"vol": 92, "cc": sw}), (TIMP, 2, timp, {"vol": 100}),
                 (CHOIR, 3, choir, {"vol": 72, "rev": 100}), (TREM, 4, hi, {"vol": 60, "pan": 90})], bars * 4


def brave():
    # "It is written!": a timpani roll into a bold horn call on rising fifths over bright D-major strings (~10 s).
    # The downbeat lands 0.9 s in.
    bpm = 100
    timp = [(k * 0.125, 0.1, p("A1"), 48 + k * 5) for k in range(12)] + [(1.5, 0.5, p("D2"), 118)]
    horn = seq("r:1.5 D4:1 A4:1 D5:2.5 C#5:.5 D5:.5 E5:.5 F#5:4", vel=110)
    st = seq("r:1.5 D3+A3+D4+F#4:6.5 G3+B3+D4+G4:4 D3+A3+D4+F#4:4", vel=80)
    brass = seq("r:1.5 D3+A3+D4:2 r:6.5 D3+A3+D4+F#4:6", vel=96)
    perc = [(1.5, 3, 49, 100)]
    return bpm, [(HORN, 0, horn, {"vol": 118}), (STRINGS, 1, st, {"vol": 100, "cc": [(1.5, 11, 120), (8, 11, 90), (16, 11, 70)]}),
                 (TIMP, 2, timp, {"vol": 110}), (BRASS, 3, brass, {"vol": 105}), (0, 9, perc, {"vol": 90})], 16


def hope():
    # Grace prays in the dark: a lone celesta ("I will trust in thee") over the softest strings and harp. D major, ~15 s.
    bpm = 64
    cel = seq("A4:1 D5:1 E5:1 F#5:2 E5:1 D5:2 r:1 B4:1 D5:1 E5:1 A4:4", vel=56)
    st = seq("D3+A3+F#4:4 B2+F#3+D4:4 G2+D3+B3:4 A2+E3+C#4:4", vel=40)
    hp = [(i * 1.0, 2, p(n), 44) for i, n in enumerate("D3 A3 F#4 A3 B2 F#3 D4 F#3 G2 D3 B3 D3 A2 E3 C#4 E3".split())]
    return bpm, [(CELESTA, 0, cel, {"vol": 100, "rev": 100}), (STRINGS, 1, st, {"vol": 85, "cc": [(0, 11, 30), (4, 11, 70), (15, 11, 60)]}),
                 (HARP, 2, hp, {"vol": 80})], 16


RISE_SEC = 15.0


def rise():
    # Grace stands up to the dragon: a 15-second build (i - VI - VII - V) in pulsing strings, tremolo, choir and a
    # timpani and snare crescendo. It ends on the dominant exactly at 15.0 s; the triumph cue lands the hit.
    bpm = 96
    plan = [("D3 A3", "D4+F4+A4", "D2", 8), ("Bb2 F3", "D4+F4+Bb4", "Bb1", 8), ("C3 G3", "E4+G4+C5", "C2", 4), ("A2 E3", "E4+A4+C#5", "A1", 4)]
    st, choir, trem, bass, timp, dr = [], [], [], [], [], []
    b0 = 0
    for osti, ch, root, n in plan:
        a, b = osti.split()
        for k in range(n * 2):
            v = int(52 + 48 * (b0 + k * 0.5) / 24)
            st.append((b0 + k * 0.5, 0.3, p(a if k % 2 == 0 else b), v))
        choir += seq(f"{ch}:{n}", start=b0, vel=int(50 + 40 * b0 / 24))
        trem += seq(f"{ch.replace('4', '3').replace('5', '4')}:{n}", start=b0, vel=56)
        for k in range(n):
            bass.append((b0 + k, 0.5, p(root), 80))
            if b0 + k < 20:
                timp.append((b0 + k, 0.4, p("D2"), int(44 + 50 * (b0 + k) / 20)))
        b0 += n
    timp += [(20 + k * 0.125, 0.1, p("A1"), min(127, 60 + k * 2)) for k in range(32)]
    dr += [(22 + k * 0.125, 0.1, 38, min(127, 50 + k * 4)) for k in range(16)]
    ramp = [(0, 11, 50), (8, 11, 75), (16, 11, 100), (22, 11, 127)]
    return bpm, [(STRINGS, 0, st, {"vol": 110, "cc": ramp}), (CHOIR, 1, choir, {"vol": 95, "rev": 100, "cc": ramp}),
                 (TREM, 2, trem, {"vol": 85, "cc": ramp}), (ACBASS, 3, bass, {"vol": 100}), (TIMP, 4, timp, {"vol": 110}),
                 (0, 9, dr, {"vol": 100})], 24


def triumph():
    # "He NAMED it!": the hit lands at 0.0 s (full orchestra, choir, cymbal), then a bold march on the light theme:
    # horns and trumpet over pulsing strings, a light snare, D - D - G - A - D - G - A - D, and a final hit (~24 s).
    bpm = 100
    big = "D3+A3+D4+F#4+A4"
    perc = [(0, 4, 49, 127), (0, 0.3, 36, 127), (36, 4, 49, 120), (36, 0.3, 36, 120)]
    timp = [(0, 0.6, p("D2"), 127), (36, 1, p("D2"), 120)] + [(35 + k * 0.125, 0.1, p("A1"), 60 + k * 7) for k in range(8)]
    brass = seq(f"{big}:3.5", vel=124) + seq(f"{big}:4", start=36, vel=120)
    choir = seq("D4+F#4+A4+D5:4", vel=112) + seq("D4+F#4+A4+D5:4", start=36, vel=110)
    chordn = {"D": "D3+A3+F#4", "G": "D3+G3+B3", "A": "C#3+E3+A3"}
    roots = {"D": "D2", "G": "G2", "A": "A2"}
    prog = ["D", "D", "G", "A", "D", "G", "A", "D"]
    st, bass, sn = [], [], []
    for i, c in enumerate(prog):
        b0 = 4 + i * 4
        for k in range(8):
            st += [(b0 + k * 0.5, 0.32, n, 72 if k % 2 == 0 else 58) for n in (p(x) for x in chordn[c].split("+"))]
        bass += [(b0 + k, 0.6, p(roots[c]), 92) for k in range(4)]
        sn += [(b0 + 1, 0.1, 38, 62), (b0 + 3, 0.1, 38, 66), (b0 + 3.5, 0.1, 38, 48), (b0 + 3.75, 0.1, 38, 54), (b0, 0.2, 36, 80), (b0 + 2, 0.2, 36, 70)]
    st += seq(f"{big}:4", start=36, vel=110)
    tune = seq("r:4 D4:1.5 A3:.5 B3:1 D4:1 A3:2 r:2 B3:1 D4:1 C#4:1 B3:1 A3:4 "
               "F#4:1.5 E4:.5 D4:1 B3:1 A3:2 r:2 B3:1 C#4:1 D4:4", vel=104)
    tpt = [(b, d, n + 12, 82) for b, d, n, v in tune]
    return bpm, [(BRASS, 0, brass, {"vol": 120}), (CHOIR, 1, choir, {"vol": 105, "rev": 110}), (TIMP, 2, timp, {"vol": 118}),
                 (0, 9, perc + sn, {"vol": 105}), (STRINGS, 3, st, {"vol": 100}), (ACBASS, 4, bass, {"vol": 95}),
                 (HORN, 5, tune, {"vol": 118}), (TRUMPET, 6, tpt, {"vol": 88})], 40


CUES = {"workshop": workshop, "fanfare": fanfare, "countdown": countdown, "wonder": wonder, "tension": tension, "maybe": maybe,
        "candle": candle, "hurt": hurt, "drakon": drakon, "chest": chest, "selah": selah, "openmap": openmap,
        "spirit": spirit, "light": light, "divide": divide, "theme": theme, "rollcall": rollcall, "margins": margins,
        "lab": lab, "quiz": quiz, "think": think, "home": home, "gospel": gospel,
        "prayer": prayer, "mystery": mystery, "thread": thread, "memory": memory, "memory2": memory2, "trunk": trunk, "sign": sign,
        "slowmo": slowmo, "leak": leak, "cloud": cloud, "expanse": expanse, "evening": evening, "ice": ice,
        "menace": menace, "brave": brave, "hope": hope, "rise": rise, "triumph": triumph}

if __name__ == "__main__":
    import sys
    for name, fn in CUES.items():
        if len(sys.argv) > 1 and name not in sys.argv[1:]:
            continue
        bpm, parts, beats = fn()
        render(name, bpm, parts, beats)
