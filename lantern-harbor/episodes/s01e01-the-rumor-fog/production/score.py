"""The Episode 1 score: one cue per @music span in the timeline, built from the Lantern Harbor songbook motifs.

python3 -I score.py            -> build/music/<cue>.wav (48 kHz stereo), each exactly its span plus its fade

Every cue is written here as MIDI (mido), played through fluidsynth with the MuseScore General soundfont,
then trimmed and faded to its span. Cues line up their big moments with shot starts from build/timeline.json.
"""
import json
import math
import os
import subprocess
import sys
import tempfile

import mido
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "songs"))
import songbook as SB  # noqa: E402

PROD = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(PROD, "build")
OUT = os.path.join(BUILD, "music")
SF = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"
SR = 48000
TPB = 480

# General MIDI programs (0-based)
GM = dict(piano=0, celesta=8, glock=9, musicbox=10, vibes=11, marimba=12, xylo=13, bells=14, accordion=21,
          nylon=24, violin=40, viola=41, cello=42, bass=43, trem=44, pizz=45, harp=46, timp=47, strings=48,
          slowstr=49, choir=52, oohs=53, trumpet=56, trombone=57, tuba=58, horn=60, brass=61, altosax=65,
          oboe=68, ehorn=69, bassoon=70, clarinet=71, piccolo=72, flute=73, whistle=78, pad=89, halo=94)

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi_of(name):
    """'F#4' -> 66, 'Bb3' -> 58."""
    n = NOTE[name[0]]
    i = 1
    while i < len(name) and name[i] in "#b":
        n += 1 if name[i] == "#" else -1
        i += 1
    return n + 12 * (int(name[i:]) + 1)


def tokens(bars):
    """Songbook bars -> [(pitch or None, beats)]."""
    out = []
    for bar in bars:
        for tok in bar.split():
            parts = tok.rsplit(":", 2)
            if len(parts) != 3:
                continue
            _, p, b = parts
            out.append((None if p == "r" else midi_of(p), float(b)))
    return out


# chord symbols: root + quality
QUAL = {"": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10), "maj7": (0, 4, 7, 11), "sus4": (0, 5, 7),
        "sus2": (0, 2, 7), "dim": (0, 3, 6), "add9": (0, 4, 7, 14)}


def chord(sym):
    root = sym[0]
    rest = sym[1:]
    acc = 0
    if rest[:1] in ("#", "b"):
        acc = 1 if rest[0] == "#" else -1
        rest = rest[1:]
    return (NOTE[root] + acc) % 12, QUAL[rest]


class Cue:
    """A little score: tracks of notes in beats, one tempo, rendered through fluidsynth."""

    def __init__(self, name, dur, bpm, beats_per_bar=4):
        self.name, self.dur, self.bpm, self.bpb = name, dur, bpm, beats_per_bar
        self.parts = {}       # part -> (channel, program, [(start, length, pitch, vel)])
        self.cc = []          # (channel, beat, controller, value)
        self.drums = []       # (start, pitch, vel)

    # ---- time
    def beat(self, seconds):
        return seconds * self.bpm / 60.0

    def bars(self):
        return int(math.ceil(self.beat(self.dur) / self.bpb)) + 2

    # ---- writing
    def part(self, name, program, channel=None):
        if name not in self.parts:
            ch = channel if channel is not None else len(self.parts) + (1 if len(self.parts) >= 9 else 0)
            self.parts[name] = (ch, GM.get(program, program), [])
        return self.parts[name][2]

    def note(self, part, start, length, pitch, vel=70):
        if pitch is None or start < 0:
            return
        self.parts[part][2].append((start, length, int(pitch), int(max(1, min(127, vel)))))

    def melody(self, part, start, toks, transpose=0, vel=72, stretch=1.0, legato=0.95, until=None):
        t = start
        for p, b in toks:
            if until is not None and t >= until:
                break
            if p is not None:
                self.note(part, t, b * stretch * legato, p + transpose, vel)
            t += b * stretch
        return t

    def pad(self, part, start, prog, octave=4, vel=50, bar_len=None, voicing=(0, 1, 2), spread=12, until=None):
        """Held chords: prog is [(symbol, beats)]."""
        t = start
        for sym, b in prog:
            if until is not None and t >= until:
                break
            r, q = chord(sym)
            base = 12 * (octave + 1) + r
            ln = b * 0.98 if until is None else min(b * 0.98, until - t)
            for k, iv in enumerate(q[:4]):
                p = base + iv
                self.note(part, t, ln, p, vel)
            self.note(part, t, ln, base - 12, vel - 8)
            t += b
        return t

    def arp(self, part, start, prog, octave=4, vel=60, step=0.5, pattern=(0, 1, 2, 3, 2, 1), until=None, length=None):
        t = start
        for sym, b in prog:
            r, q = chord(sym)
            notes = [12 * (octave + 1) + r + iv for iv in q[:3]] + [12 * (octave + 2) + r]
            n = int(round(b / step))
            for i in range(n):
                if until is not None and t + i * step >= until:
                    return t + i * step
                self.note(part, t + i * step, length or step * 1.6, notes[pattern[i % len(pattern)] % len(notes)],
                          vel - (0 if i % 2 == 0 else 8))
            t += b
        return t

    def bass(self, part, start, prog, octave=2, vel=72, rhythm=((0, 1.0),), fifth=False, until=None):
        t = start
        for sym, b in prog:
            r, _ = chord(sym)
            root = 12 * (octave + 1) + r
            reps = max(1, int(round(b / self.bpb))) if b >= self.bpb else 1
            for k in range(reps):
                for i, (off, ln) in enumerate(rhythm):
                    if off >= b:
                        continue
                    if until is not None and t + off >= until:
                        return t
                    p = root + (7 if (fifth and i % 2 == 1) else 0)
                    self.note(part, t + k * self.bpb + off, ln, p, vel)
            t += b
        return t

    def drum(self, start, pitch, vel=80):
        self.drums.append((start, pitch, vel))

    def swell(self, part, b0, b1, v0, v1):
        """Expression (CC11) ramp on a part's channel."""
        ch = self.parts[part][0]
        n = max(2, int((b1 - b0) * 4))
        for i in range(n + 1):
            self.cc.append((ch, b0 + (b1 - b0) * i / n, 11, int(v0 + (v1 - v0) * i / n)))

    # ---- output
    def midi(self, path, swing=0.0):
        mf = mido.MidiFile(ticks_per_beat=TPB)
        meta = mido.MidiTrack()
        meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(self.bpm), time=0))
        mf.tracks.append(meta)

        def tick(b):
            if swing:
                whole, frac = divmod(b, 1.0)
                if abs(frac - 0.5) < 1e-6:
                    frac = 0.5 + swing / 2
                b = whole + frac
            return int(round(b * TPB))

        for name, (ch, prog, notes) in self.parts.items():
            tr = mido.MidiTrack()
            ev = [(0, mido.Message("program_change", channel=ch, program=prog, time=0)),
                  (0, mido.Message("control_change", channel=ch, control=91, value=70, time=0)),
                  (0, mido.Message("control_change", channel=ch, control=7, value=100, time=0)),
                  (0, mido.Message("control_change", channel=ch, control=11, value=110, time=0))]
            for c_ch, b, cc, v in self.cc:
                if c_ch == ch:
                    ev.append((tick(b), mido.Message("control_change", channel=ch, control=cc, value=v, time=0)))
            for s, ln, p, v in notes:
                ev.append((tick(s), mido.Message("note_on", channel=ch, note=p, velocity=v, time=0)))
                ev.append((tick(s + ln), mido.Message("note_off", channel=ch, note=p, velocity=0, time=0)))
            ev.sort(key=lambda e: (e[0], 0 if e[1].type == "note_off" else 1))
            last = 0
            for t, m in ev:
                tr.append(m.copy(time=t - last))
                last = t
            mf.tracks.append(tr)
        if self.drums:
            tr = mido.MidiTrack()
            ev = []
            for s, p, v in self.drums:
                ev.append((tick(s), mido.Message("note_on", channel=9, note=p, velocity=v, time=0)))
                ev.append((tick(s) + 60, mido.Message("note_off", channel=9, note=p, velocity=0, time=0)))
            ev.sort(key=lambda e: e[0])
            last = 0
            for t, m in ev:
                tr.append(m.copy(time=t - last))
                last = t
            mf.tracks.append(tr)
        mf.save(path)


def render(cue, length, fade, swing=0.0, gain_db=0.0):
    with tempfile.TemporaryDirectory() as td:
        mid = os.path.join(td, "c.mid")
        wav = os.path.join(td, "c.wav")
        cue.midi(mid, swing=swing)
        subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(SR), "-R", "1", "-C", "1", "-F", wav, SF, mid],
                       check=True, capture_output=True)
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                             capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    n = int((length + fade) * SR)
    if len(a) < n:
        a = np.vstack([a, np.zeros((n - len(a), 2), np.float32)])
    a = a[:n]
    fi = int(0.04 * SR)
    a[:fi] *= np.linspace(0, 1, fi)[:, None]
    nf = int(fade * SR)
    if nf > 0:
        a[-nf:] *= np.linspace(1, 0, nf)[:, None] ** 1.5
    rms = math.sqrt(float((a ** 2).mean()) + 1e-12)
    a *= (10 ** (-20 / 20) / rms) * 10 ** (gain_db / 20)   # every cue at the same loudness; the mix sets levels
    peak = float(np.abs(a).max())
    if peak > 0.95:
        a *= 0.95 / peak
    return a


# ================================================================ motifs from the songbook
THEME_VERSE = tokens(SB.THEME["sections"][0][1])
THEME_CHORUS = tokens(SB.THEME["sections"][1][1])
LIGHT = tokens(["ev-:D4:.5 ery:E4:.5", "lit-:F#4:1 tle:F#4:1 light:A4:1 has:G4:.5 a:F#4:.5", "place:E4:1 to:E4:1 glow!:D4:2"])
NIGHT = tokens(["when:A3:.5 the:A3:.5", "night:D4:1 comes:E4:1 down:F#4:1 and:A4:.5 the:A4:.5", "cold:B4:1 winds:A4:1 blow,:F#4:1"])
SALT = tokens(["salt:D5:1 of:D5:.5 the:C#5:.5 earth!:B4:2"])
BASKET = tokens(["Don't:F#4:.5 you:G4:.5", "hide:A4:1 it:B4:.5 in:A4:.5 a:G4:.5 bas-:F#4:.5 ket,:E4:1", "no!:D4:3"])
LIFT = tokens(["Lift:A4:.5 it:A4:.5", "high:D5:1 and:C#5:.5 let:B4:.5 it:A4:1 glow,:F#4:1"])
HOOK = tokens(SB.GULLS["blocks"]["hook"])
SHORE = tokens(SB.SHORE["melody"])
REFRAIN = tokens(SB.SHORE["refrain"])
RULES_CALL = tokens(SB.RULES["sections"][0][1])
RULES_CHORUS = tokens(SB.RULES["sections"][1][1])
VERSE = tokens(SB.VERSE["sections"][0][1])

D_VERSE = [("D", 4), ("D", 4), ("G", 4), ("A", 4), ("D", 4), ("Bm", 4), ("G", 4), ("A", 2), ("D", 2)]
D_CHORUS = [("D", 4), ("D", 3), ("A", 1), ("A", 4), ("A", 4), ("G", 4), ("D", 4), ("G", 2), ("A", 2), ("A", 4), ("Bm", 4),
            ("G", 2), ("A", 2), ("D", 4), ("D", 4)]


def sbc(rows, mult=1.0):
    """Songbook chord rows (lilypond names: 'f', 'bf', 'd:m', 'g:7', 'fs') -> [(symbol, beats)]."""
    out = []
    for row in rows:
        for name, b in row:
            root, _, qual = name.partition(":")
            sym = root[0].upper() + {"f": "b", "s": "#"}.get(root[1:2], "") + qual
            out.append((sym, b * mult))
    return out


def loop(prog, total_beats):
    out, t = [], 0
    while t < total_beats:
        for s, b in prog:
            out.append((s, b))
            t += b
            if t >= total_beats:
                break
    return out


def minorize(toks, tonic=62):
    """Major melody -> parallel minor (lower the 3rd, 6th and 7th degrees relative to `tonic`)."""
    out = []
    for p, b in toks:
        if p is not None and (p - tonic) % 12 in (4, 9, 11):
            p -= 1
        out.append((p, b))
    return out


# ================================================================ the cues
def marks(tl, cue):
    """Shot start times (seconds from the cue's start) for the shots inside this cue's span."""
    return {s["name"]: s["start"] - cue["start"] for s in tl["shots"] if cue["start"] - 0.01 <= s["start"] < cue["end"]}


def sfx_in(tl, cue, name):
    return [x["t"] - cue["start"] for x in tl["sfx"] if x["name"] == name and cue["start"] <= x["t"] < cue["end"] + 0.5]


def cold_open(c, m, tl, cue):
    prog = loop([("Dm", 4), ("Bb", 4), ("Gm", 4), ("A", 4)], c.bars() * 4)
    c.part("str", "slowstr")
    c.pad("str", 0, prog, octave=3, vel=42)
    c.swell("str", 0, 8, 40, 100)
    c.part("cel", "celesta")
    c.melody("cel", 2, minorize(LIGHT), vel=58, stretch=2.0)
    c.part("harp", "harp")
    for i, (s, b) in enumerate(prog):
        r, _ = chord(s)
        c.note("harp", i * 4, 3, 12 * 3 + r, 50)


def dock_morning(c, m, tl, cue):
    beats = c.bars() * 4
    prog = [("D", 4), ("D", 4)] + loop(D_VERSE, beats - 8)
    c.part("acc", "accordion")
    c.part("bass", "pizz")
    c.part("gtr", "nylon")
    c.part("fl", "flute")
    c.part("cl", "clarinet")
    c.part("glk", "glock")
    c.bass("bass", 0, prog, octave=2, vel=78, rhythm=((0, 0.8), (2, 0.8)), fifth=True)
    t = 0
    for s, b in prog:   # oom-pah: chords on the off-beats
        r, q = chord(s)
        for k in range(int(b)):
            if k % 2 == 1:
                for iv in q[:3]:
                    c.note("gtr", t + k, 0.45, 12 * 5 + r + iv, 46)
        t += b
    c.pad("acc", 0, prog, octave=4, vel=34)
    end = c.melody("fl", 7, THEME_VERSE, vel=66)                       # ends on a bar line (beat 40)
    c.melody("cl", end, THEME_VERSE[2:22], transpose=-12, vel=56)      # "town on a hill..." again, an octave down
    for k in range(int(beats / 16)):
        c.drum(k * 16 + 15, 54, 46)
        c.melody("glk", k * 16 + 14.5, [(81, 0.5), (78, 0.5), (74, 1)], vel=40)
    for k in range(int(beats)):
        if k % 2 == 1:
            c.drum(k, 54, 34)


def under_dock(c, m, tl, cue):
    beats = c.bars() * 4
    prog = [("F", 4), ("Dm", 4), ("Bb", 4), ("C", 4)] + loop([("F", 4), ("Dm", 4), ("C", 4), ("F", 4)], beats - 16)
    c.part("harp", "harp")
    c.arp("harp", 0, prog, octave=3, vel=52, step=0.5, pattern=(0, 1, 2, 3, 2, 1, 2, 1))
    c.part("str", "slowstr")
    c.pad("str", 0, prog, octave=3, vel=36)
    c.part("cel", "celesta")
    c.melody("cel", 14, LIGHT, transpose=3, vel=50, stretch=2.0)
    c.melody("cel", 30, LIGHT, transpose=3, vel=44, stretch=2.0)


def lantern_box(c, m, tl, cue):
    c.part("cel", "celesta")
    c.part("str", "slowstr")
    for i, p in enumerate((69, 74, 76, 81)):
        c.note("cel", i * 0.5, 2.5, p, 58)
    c.pad("str", 0, [("Dsus4", 3), ("D", 3)], octave=4, vel=40)


def steps_dusk(c, m, tl, cue):
    c.part("pizz", "pizz")
    c.part("xylo", "xylo")
    scale = [62, 64, 66, 67, 69, 71, 73, 74]
    t = 0
    k = 0
    while t < c.beat(c.dur) - 2:
        p = scale[k % 8] + 12 * (k // 8)
        c.note("pizz", t, 0.4, p, 70)
        c.note("pizz", t, 0.4, p - 12 + 4, 50)
        if k % 4 == 3:
            c.note("xylo", t, 0.3, p + 12, 60)
        t += 0.5
        k += 1
    c.note("xylo", t, 1.5, 86, 70)
    c.note("pizz", t, 1.5, 62, 80)


def wall_tension(c, m, tl, cue):
    beats = c.bars() * 4
    prog = loop([("Cm", 4), ("Ab", 4), ("Fm", 4), ("G", 4)], beats)
    c.part("trem", "trem")
    c.pad("trem", 0, prog, octave=3, vel=40)
    c.part("bsn", "bassoon")
    c.part("pizz", "pizz")
    t = 0
    for s, b in prog:
        r, q = chord(s)
        for k in range(int(b * 2)):
            if k % 2 == 0:
                c.note("pizz", t + k * 0.5, 0.3, 12 * 3 + r + (q[1] if k % 4 == 2 else 0), 60)
        c.note("bsn", t + 2.5, 0.4, 12 * 3 + r + 7, 52)
        c.note("bsn", t + 3.0, 0.4, 12 * 3 + r + 6, 52)
        t += b


def did_you_hear(c, m, tl, cue):
    beats = c.bars() * 4
    c.part("sax", "altosax")
    c.part("pno", "piano")
    c.part("bass", "bass")
    c.part("oohs", "oohs")
    block = [("C", 4), ("Am", 4), ("F", 4), ("G7", 4), ("C", 4)]
    hook_len = sum(b for _, b in HOOK)
    t = 0
    key = 0
    while t < beats:
        for s, b in block:
            r, q = chord(s)
            r = (r + key) % 12
            root = 12 * 3 + r
            walk = (0, q[1], 7, 10 if len(q) > 3 else 9 if q[1] == 4 else 10)
            for k in range(int(b)):   # walking shuffle bass
                c.note("bass", t + k, 0.9, root + walk[k % 4] - (12 if root > 52 else 0), 76)
                if k % 2 == 1:
                    for iv in q[:3]:
                        c.note("pno", t + k, 0.4, 12 * 4 + r + iv, 52)
            t += b
        c.melody("sax", t - 20, HOOK, transpose=key, vel=58)
        key += 1
    for k in range(int(beats)):
        c.drum(k, 42, 50 if k % 2 else 38)
        if k % 2 == 1:
            c.drum(k, 39, 58)
        if k % 4 == 0:
            c.drum(k, 36, 64)


def basket(c, m, tl, cue):
    beats = c.bars() * 4
    prog = loop([("Bm", 4), ("G", 4), ("Em", 4), ("F#", 4)], beats)
    c.part("str", "slowstr")
    c.pad("str", 0, prog, octave=3, vel=34)
    c.part("eh", "ehorn")
    c.melody("eh", 5.5, minorize([(None if p is None else p - 3, b) for p, b in LIGHT], tonic=59), vel=56, stretch=1.5)


def clumped(c, m, tl, cue):
    beats = c.bars() * 4
    prog = loop([("Dm", 4), ("Dm", 4), ("Bb", 4), ("A", 4)], beats)
    c.part("vc", "cello")
    c.part("cel", "celesta")
    c.part("str", "slowstr")
    c.pad("str", 0, prog, octave=3, vel=30)
    for i, (s, b) in enumerate(prog):
        r, _ = chord(s)
        c.note("vc", i * 4, 3.8, 12 * 3 + r, 50)
    c.melody("cel", 6, minorize(LIGHT)[:6], vel=46, stretch=1.6)
    t_beam = m.get("k05_beam_down")
    if t_beam is not None:
        b = c.beat(t_beam)
        c.part("harp", "harp")
        c.arp("harp", b, [("D", 4), ("G", 4)], octave=4, vel=56, step=0.25, pattern=(0, 1, 2, 3))
        c.pad("str", b, [("D", 4), ("G", 4), ("D", 8)], octave=4, vel=46)


def above_fog(c, m, tl, cue):
    c.part("harp", "harp")
    for i, p in enumerate([62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]):
        c.note("harp", i * 0.18, 3, p, 50 + i * 2)
    c.part("str", "slowstr")
    c.pad("str", 0, [("Dmaj7", 8)], octave=4, vel=44)
    c.part("cel", "celesta")
    c.melody("cel", 2, [(86, 0.5), (83, 0.5), (81, 1), (78, 2)], vel=46)


def breakfast_shore(c, m, tl, cue):
    """The Story Light: the ballad in 6/8 (beats here are eighth notes at a gentle pulse), with turns for the denial,
    the three questions, 'Feed my sheep', the whispered rumor and the scroll."""
    eighth = c.bpm  # c.bpm is eighth notes per minute
    beats = c.beat(c.dur) + 12
    F = [("F", 6), ("C", 6), ("F", 6), ("C", 6), ("Dm", 6), ("F", 6), ("Bb", 6), ("C", 6)]
    c.part("harp", "harp")
    c.part("gtr", "nylon")
    c.part("ob", "oboe")
    c.part("str", "slowstr")
    c.part("vc", "cello")
    c.part("fl", "flute")
    c.part("pizz", "pizz")

    def b(shot, default):
        t = m.get(shot)
        return c.beat(t) if t is not None else default

    t_denial, t_walk, t_sun, t_follow = b("l08_sl_denial", 999), b("l10_sl_walk", 999), b("l12_sl_sunrise", 999), b("l15_sl_follow", 999)
    t_whisp, t_scroll, t_verse = b("l16_sl_whispers", 999), b("l17_sl_scroll", 999), b("l18_scroll_verse", 999)
    # 1) the boat, the net, the swim, the breakfast: the ballad tune
    prog = loop([("F", 6)] + sbc(SB.SHORE["chords"], 2), t_denial)
    c.arp("gtr", 0, prog, octave=3, vel=50, step=1, pattern=(0, 1, 2, 3, 2, 1), until=t_denial)
    c.pad("str", 0, prog, octave=3, vel=30, until=t_denial)
    c.melody("ob", 6, [(p, bb * 2) for p, bb in SHORE], vel=54, until=t_denial - 1)
    # 2) the denial: D minor, low and still
    dm = loop([("Dm", 6), ("Bb", 6), ("Gm", 6), ("A", 6)], t_walk - t_denial)
    c.pad("str", t_denial, dm, octave=3, vel=30, until=t_walk)
    t = t_denial
    for s, bb in dm:
        if t >= t_walk:
            break
        r, _ = chord(s)
        c.note("vc", t, bb * 0.95, 12 * 3 + r, 48)
        t += bb
    # 3) the three questions: the refrain, gently
    rq = loop([("F", 6)] + sbc(SB.SHORE["refrain_chords"], 2), t_sun - t_walk)
    c.arp("harp", t_walk, rq, octave=3, vel=46, step=1, pattern=(0, 2, 1, 3, 1, 2), until=t_sun)
    c.melody("fl", t_walk + 6, [(p, bb * 2) for p, bb in REFRAIN], vel=50, until=t_sun)
    # 4) 'Feed my sheep': the full strings bloom
    c.pad("str", t_sun, [("F", 6), ("Bb", 6), ("F", 12)], octave=3, vel=50, until=t_follow)
    c.melody("vc", t_sun, [(p - 12, bb * 2) for p, bb in REFRAIN[-6:]], vel=56, until=t_follow + 6)
    # 5) 'Follow me' and the rumor: pizzicato, a little crooked
    fl = loop([("F", 6), ("C", 6)], t_whisp - t_follow)
    c.arp("gtr", t_follow, fl, octave=3, vel=42, step=1, until=t_whisp)
    wh = loop([("Dm", 3), ("E7", 3)], t_scroll - t_whisp)
    t = t_whisp
    for s, bb in wh:
        if t >= t_scroll:
            break
        r, q = chord(s)
        for k in range(3):
            c.note("pizz", t + k, 0.5, 12 * 4 + r + q[k % 3], 54)
        t += bb
    # 6) the scroll and the verse: warm and steady
    sv = loop([("F", 6), ("C", 6), ("Bb", 6), ("F", 6)], beats - t_scroll)
    c.pad("str", t_scroll, sv, octave=3, vel=40)
    c.arp("harp", t_scroll, sv, octave=3, vel=40, step=1, pattern=(0, 1, 2, 3, 2, 1))


def zips_spark(c, m, tl, cue):
    beats = c.bars() * 4
    prog = loop([("G", 2), ("Em", 2), ("C", 2), ("D", 2)], beats)
    c.part("pizz", "pizz")
    c.part("xylo", "xylo")
    c.part("bsn", "bassoon")
    c.part("glk", "glock")
    t = 0
    for s, b in prog:
        r, q = chord(s)
        c.note("bsn", t, 0.3, 12 * 3 + r, 60)
        c.note("bsn", t + 1, 0.3, 12 * 3 + r + 7, 54)
        for k in range(4):
            c.note("pizz", t + k * 0.5, 0.25, 12 * 5 + r + q[k % 3], 50)
        t += b
    for k in range(int(beats)):
        c.drum(k + 0.5, 76, 40)   # woodblock off-beats
    for name in ("z02_fog_drops", "z03_scatter", "z04_rime", "z05_salt"):
        if name in m:
            bb = c.beat(m[name])
            c.melody("glk", bb, [(79, 0.25), (83, 0.25), (86, 0.25), (91, 1)], vel=64)
    zb = sfx_in(tl, cue, "zip_by")
    if zb:
        c.melody("xylo", c.beat(zb[-1]), [(91, 0.25), (86, 0.25), (83, 0.25), (79, 0.75)], vel=60)


def the_turn(c, m, tl, cue):
    beats = c.bars() * 4
    t_crack = c.beat(m.get("t04_pinch_cracks", c.dur * 0.8))
    c.part("vc", "cello")
    c.part("str", "strings")
    c.part("horn", "horn")
    c.part("timp", "timp")
    prog = loop([("Dm", 4), ("Bb", 4), ("C", 4), ("A", 4)], t_crack)
    t = 0
    for s, b in prog:
        r, _ = chord(s)
        for k in range(int(b * 2)):
            c.note("vc", t + k * 0.5, 0.35, 12 * 3 + r + (0, 0, 7, 0)[k % 4], 54 + int(20 * t / max(1, t_crack)))
        t += b
    c.pad("str", 0, prog, octave=3, vel=36)
    c.swell("str", 0, t_crack, 50, 115)
    for k in range(8):
        c.note("timp", t_crack - 2 + k * 0.25, 0.25, 38, 40 + k * 8)
    c.melody("horn", t_crack, SALT, transpose=-12, vel=84)
    c.pad("str", t_crack, [("D", 4), ("G", 2), ("A", 2), ("D", 8)], octave=3, vel=64)
    c.note("timp", t_crack, 1, 38, 100)


def square_fog(c, m, tl, cue):
    c.part("trem", "trem")
    for p in (74, 75, 77, 80):
        c.note("trem", 0, 7, p, 40)
    c.part("pizz", "pizz")
    for k in range(6):
        c.note("pizz", k * 0.5, 0.3, 50 + (k % 3), 50)


def reprise_cello(c, m, tl, cue):
    """Pinch half-sings the Gulls' hook, slow and small: the cello sings it with him, in C minor. Then strings."""
    c.part("vc", "cello")
    c.part("str", "slowstr")
    c.part("harp", "harp")
    hook_minor = minorize(HOOK[:16], tonic=60)
    t_truth = c.beat(m.get("q04_pinch_truth", 8.0))
    c.melody("vc", 0.5, hook_minor, transpose=-12, vel=60, stretch=1.25, until=t_truth)
    c.pad("str", 0, loop([("Cm", 4), ("Ab", 4), ("Fm", 4), ("G", 4)], t_truth), octave=3, vel=30, until=t_truth)
    prog = loop([("Ab", 4), ("Eb", 4), ("Fm", 4), ("Bb", 4)], c.bars() * 4 - t_truth)
    c.pad("str", t_truth, prog, octave=3, vel=34)
    c.arp("harp", t_truth, prog, octave=3, vel=36, step=1, pattern=(0, 1, 2, 1))


def every_light(c, m, tl, cue):
    beats = c.bars() * 4
    t_stop = c.beat(m.get("e03_row_stops", c.dur * 0.6))
    t_slide = c.beat(m.get("e04_brass_slides", c.dur * 0.7))
    c.part("horn", "horn")
    c.part("str", "strings")
    c.part("tpt", "trumpet")
    c.part("trem", "trem")
    c.part("xylo", "xylo")
    prog = loop(D_CHORUS, t_stop)
    c.pad("str", 0, prog, octave=3, vel=56, until=t_stop)
    c.swell("str", 0, t_stop, 60, 120)
    c.melody("horn", 0, THEME_CHORUS, transpose=-12, vel=74, until=t_stop - 0.5)
    c.melody("tpt", 15, THEME_CHORUS[18:], vel=60, until=t_stop - 0.5)
    for k in range(int(t_stop)):
        c.drum(k, 38, 50 if k % 2 else 64)
        if k % 4 == 0:
            c.drum(k, 36, 70)
    # the row stops: everything falls away to a held tremolo
    c.pad("trem", t_stop, [("Bm", beats - t_stop)], octave=3, vel=46)
    c.melody("xylo", t_slide, [(79, 0.25), (78, 0.25), (76, 0.25), (74, 0.25), (72, 0.25), (71, 0.25), (69, 1)], vel=60)


def basket_soft(c, m, tl, cue):
    beats = c.bars() * 4
    t_pour = c.beat(m.get("p02_pour_start", c.dur * 0.55))
    t_salt = c.beat(m.get("p03_pour_low", c.dur * 0.7))
    c.part("pno", "piano")
    c.part("str", "slowstr")
    c.part("harp", "harp")
    c.part("horn", "horn")
    prog = loop([("D", 4), ("Bm", 4), ("G", 4), ("A", 4)], t_pour)
    c.arp("pno", 0, prog, octave=3, vel=44, step=1, pattern=(0, 1, 2, 1), until=t_pour)
    c.pad("str", 0, prog, octave=3, vel=28, until=t_pour)
    pp = loop([("G", 4), ("D", 4), ("A", 4), ("D", 4)], beats - t_pour)
    c.arp("harp", t_pour, pp, octave=3, vel=48, step=0.5, pattern=(0, 1, 2, 3))
    c.pad("str", t_pour, pp, octave=3, vel=38)
    c.melody("horn", t_salt + 2, SALT, transpose=-12, vel=56, stretch=1.5)


def lumi_verse(c, m, tl, cue):
    """Inside the basket; Beacon hums the theme from the hill; Lumi's poem rides the theme's verse; she blazes."""
    beats = c.bars() * 4
    t_hum = c.beat(m.get("u02_hill_hum", 2.0))
    t_poem = c.beat(m.get("u05_lumi_rolls", c.dur * 0.3))
    t_walk = c.beat(m.get("u07_lumi_jetty", c.dur * 0.5))
    t_blaze = c.beat(m.get("u10_blaze", c.dur * 0.8))
    c.part("cel", "celesta")
    c.part("hum", "oohs")
    c.part("str", "slowstr")
    c.part("vn", "violin")
    c.part("brass", "brass")
    c.part("timp", "timp")
    c.note("cel", 0.5, 2, 81, 36)
    c.note("cel", 2.5, 2, 78, 32)
    c.melody("hum", t_hum + 0.3, BASKET, transpose=-12, vel=70)          # Beacon, humming: "Don't you hide it in a basket, no..."
    c.pad("str", t_hum, [("D", 4), ("G", 4), ("D", 4)], octave=3, vel=26)
    c.melody("vn", t_poem, NIGHT + LIGHT, vel=54, stretch=1.1, until=t_walk)
    c.pad("str", t_poem, loop([("D", 4), ("Bm", 4), ("G", 4), ("A", 2), ("D", 2)], t_walk - t_poem), octave=3, vel=34, until=t_walk)
    wp = loop([("G", 4), ("A", 4), ("Bm", 4), ("A", 4)], t_blaze - t_walk)
    c.pad("str", t_walk, wp, octave=3, vel=40, until=t_blaze)
    c.swell("str", t_walk, t_blaze, 60, 120)
    for k in range(8):
        c.note("timp", t_blaze - 2 + k * 0.25, 0.25, 38, 40 + k * 9)
    c.melody("brass", t_blaze - 1, LIFT, transpose=-12, vel=86)
    c.pad("str", t_blaze, [("D", 4), ("G", 4), ("D", 8)], octave=3, vel=70)
    c.melody("vn", t_blaze - 1, LIFT, vel=70)


def homecoming(c, m, tl, cue):
    beats = c.bars() * 4
    t_lift = c.beat(m.get("o04_fog_lifts", c.dur * 0.5))
    c.part("brass", "brass")
    c.part("str", "strings")
    c.part("timp", "timp")
    c.part("cel", "celesta")
    c.part("harp", "harp")
    prog = loop(D_CHORUS, t_lift)
    c.pad("str", 0, prog, octave=3, vel=62, until=t_lift)
    c.melody("brass", 0, THEME_CHORUS, transpose=-12, vel=78, until=t_lift)
    t = 0
    for sym, b in prog:
        if t >= t_lift:
            break
        r, _ = chord(sym)
        c.note("timp", t, 1, 36 + (r - 0) % 12 if (r % 12) <= 9 else 24 + r, 70)   # timpani range C2..A2
        t += b
    sp = loop([("D", 4), ("G", 4), ("Bm", 4), ("A", 4)], beats - t_lift)
    c.pad("str", t_lift, sp, octave=4, vel=38)
    c.arp("harp", t_lift, sp, octave=4, vel=40, step=0.5)
    c.melody("cel", t_lift - 1, LIGHT, transpose=12, vel=44)


def dawn_cello(c, m, tl, cue):
    beats = c.bars() * 4
    t_refill = c.beat(m.get("w06_brass_refill", c.dur * 0.75))
    t_beam = c.beat(m.get("w07_new_beam", c.dur * 0.9))
    c.part("vc", "cello")
    c.part("harp", "harp")
    c.part("str", "slowstr")
    c.part("pizz", "pizz")
    c.part("glk", "glock")
    prog = loop([("D", 4), ("D", 4), ("G", 4), ("A", 4), ("D", 4), ("D", 4), ("D", 4), ("Bm", 4), ("G", 4), ("D", 4)], t_refill)
    c.arp("harp", 0, prog, octave=3, vel=40, step=1, pattern=(0, 1, 2, 1), until=t_refill)
    c.pad("str", 0, prog, octave=3, vel=26, until=t_refill)
    c.melody("vc", 2, LIGHT, transpose=-12, vel=54, stretch=2.0, until=t_refill)
    c.melody("vc", 22, NIGHT, transpose=-12, vel=50, stretch=2.0, until=t_refill)
    rp = loop([("G", 2), ("D", 2)], t_beam - t_refill)
    t = t_refill
    for s, b in rp:
        if t >= t_beam:
            break
        r, q = chord(s)
        for k in range(4):
            c.note("pizz", t + k * 0.5, 0.3, 12 * 5 + r + q[k % 3], 52)
        t += b
    c.pad("str", t_beam, [("Dmaj7", 8)], octave=4, vel=46)
    c.melody("glk", t_beam, [(86, 0.25), (90, 0.25), (93, 0.25), (98, 1.5)], vel=56)


def finale_beat(c, m, tl, cue):
    beats = c.bars() * 4
    t_chorus = c.beat(m.get("f06_chorus_a", c.dur * 0.4))
    prog = loop([("D", 4), ("G", 4), ("A", 4), ("D", 4)], beats)
    c.part("bass", "bass")
    c.part("pno", "piano")
    c.part("brass", "brass")
    c.part("glk", "glock")
    c.bass("bass", 0, prog, octave=2, vel=84, rhythm=((0, 0.9), (1.5, 0.4), (2, 0.9), (3, 0.9)))
    t = 0
    for s, b in prog:
        r, q = chord(s)
        for k in (1, 3):
            for iv in q[:3]:
                c.note("pno", t + k, 0.35, 12 * 4 + r + iv, 58)
        t += b
    for k in range(int(beats)):
        if k % 2 == 0:
            c.drum(k, 36, 92)        # stomp
        else:
            c.drum(k, 39, 86)        # clap
        c.drum(k + 0.5, 42, 40)
    c.melody("brass", t_chorus, RULES_CHORUS, transpose=-12, vel=58)
    c.melody("glk", t_chorus, RULES_CHORUS, vel=40)


def mission(c, m, tl, cue):
    beats = c.bars() * 4
    t_turn = c.beat(m.get("m05_your_turn", c.dur * 0.7))
    t_done = c.beat(m.get("m06_well_done", c.dur * 0.95))
    prog = loop([("D", 4), ("G", 4), ("Bm", 4), ("A", 4)], t_turn)
    c.part("pizz", "pizz")
    c.part("str", "slowstr")
    c.part("cel", "celesta")
    c.part("fl", "flute")
    t = 0
    for s, b in prog:
        if t >= t_turn:
            break
        r, q = chord(s)
        for k in range(int(b)):
            c.note("pizz", t + k, 0.4, 12 * 4 + r + q[k % 3], 44)
        t += b
    c.pad("str", 0, prog, octave=3, vel=24, until=t_turn)
    # "Your turn": the memory-verse tune, as a guide while the viewer says it
    span = t_done - t_turn - 1
    total = sum(b for _, b in VERSE)
    k = span / total if total else 1
    c.melody("fl", t_turn + 0.5, VERSE, vel=52, stretch=k)
    c.melody("cel", t_turn + 0.5, VERSE, transpose=12, vel=34, stretch=k)
    c.pad("str", t_turn, [(s, b * k) for row in SB.VERSE["chords"] for (s, b) in
                          [(x[0].replace(":m", "m").upper() if len(x[0]) == 1 else x[0][0].upper() + x[0][1:].replace(":m", "m"), x[1])
                           for x in row]], octave=3, vel=32)
    c.melody("cel", t_done, [(86, 0.25), (90, 0.25), (93, 1)], vel=60)


def next_time(c, m, tl, cue):
    beats = c.bars() * 4
    c.part("str", "slowstr")
    c.part("cel", "celesta")
    c.part("bass", "bass")
    c.pad("str", 0, loop([("Em", 4), ("C", 4), ("Em", 4), ("B7", 4)], beats), octave=3, vel=30)
    ln = sfx_in(tl, cue, "low_note")
    if ln:
        t0 = c.beat(ln[0] + 0.6)
        for k in range(3):
            c.note("cel", t0 + c.beat(0.7) * k, 0.4, 88, 60)
        c.note("bass", c.beat(ln[0]), 6, 40, 80)


CUES = dict(cold_open=(cold_open, 60), dock_morning=(dock_morning, 116), under_dock=(under_dock, 72),
            lantern_box=(lantern_box, 72), steps_dusk=(steps_dusk, 132), wall_tension=(wall_tension, 92),
            did_you_hear=(did_you_hear, 138), basket=(basket, 60), clumped=(clumped, 56), above_fog=(above_fog, 60),
            breakfast_shore=(breakfast_shore, 112), zips_spark=(zips_spark, 140), the_turn=(the_turn, 96),
            square_fog=(square_fog, 80), reprise_cello=(reprise_cello, 66), every_light=(every_light, 116),
            basket_soft=(basket_soft, 66), lumi_verse=(lumi_verse, 72), homecoming=(homecoming, 116),
            dawn_cello=(dawn_cello, 66), finale_beat=(finale_beat, 120), mission=(mission, 100), next_time=(next_time, 60))
SWING = {"did_you_hear": 0.33}
GAIN = {"did_you_hear": 0.0}


def credits_cue(cue):
    """The credits roll over the theme itself (the TV version from the songbook build)."""
    src = os.path.join(PROD, "..", "..", "..", "songs", "out", "salt-and-light-tv.wav")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    n = int((cue["end"] - cue["start"] + cue["fade"]) * SR)
    a = a[:n]
    nf = int(cue["fade"] * SR)
    a[-nf:] *= np.linspace(1, 0, nf)[:, None]
    rms = math.sqrt(float((a ** 2).mean()) + 1e-12)
    return a * (10 ** (-20 / 20) / rms)


def main():
    tl = json.load(open(os.path.join(BUILD, "timeline.json")))
    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[1].split(",")) if len(sys.argv) > 1 else None
    import soundfile as sf
    for cue in tl["music"]:
        name = cue["name"]
        if only and name not in only:
            continue
        length = cue["end"] - cue["start"]
        if name == "credits":
            a = credits_cue(cue)
        else:
            fn, bpm = CUES[name]
            c = Cue(name, length + cue["fade"], bpm, beats_per_bar=6 if name == "breakfast_shore" else 4)
            fn(c, marks(tl, cue), tl, cue)
            a = render(c, length, cue["fade"], swing=SWING.get(name, 0.0), gain_db=GAIN.get(name, 0.0))
        sf.write(os.path.join(OUT, name + ".wav"), a, SR)
        print(f"{name:16s} {length:6.1f}s", flush=True)


if __name__ == "__main__":
    main()
