"""Procedural orchestral score: each cue is composed as MIDI (chords, bass, arps, motif-based
melody, percussion) and rendered with FluidSynth + the FluidR3 General MIDI soundfont."""
import os
import random
import subprocess

import mido
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, "build", "music")
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
SR = 48000
TPB = 480

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
QUAL = {"": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11],
        "sus4": [0, 5, 7], "dim": [0, 3, 6], "add9": [0, 4, 7, 14], "sus2": [0, 2, 7]}
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]


def chord(name):
    bass = None
    if "/" in name:
        name, b = name.split("/")
        bass = NOTE[b[0]] + (1 if b[1:2] == "#" else -1 if b[1:2] == "b" else 0)
    r = NOTE[name[0]]
    i = 1
    if name[1:2] == "#":
        r += 1; i = 2
    elif name[1:2] == "b":
        r -= 1; i = 2
    q = name[i:]
    tones = [(r + x) % 12 for x in QUAL[q]]
    return {"root": r % 12, "tones": tones, "bass": (bass if bass is not None else r) % 12, "rel": QUAL[q]}


def near(pc, ref):
    """MIDI note with pitch class pc closest to ref."""
    base = ref - ((ref - pc) % 12)
    return base if ref - base <= 6 else base + 12


class Song:
    def __init__(self, bpm, beats=4):
        self.bpm = bpm
        self.beats = beats
        self.tracks = {}   # ch -> list of (tick, msg)
        self.setup = {}

    def inst(self, ch, program, vol=100, pan=64, rev=50, cho=0):
        self.setup[ch] = (program, vol, pan, rev, cho)
        self.tracks.setdefault(ch, [])

    def note(self, ch, beat, dur, pitch, vel):
        if pitch < 0 or pitch > 127:
            return
        self.tracks.setdefault(ch, [])
        t0 = int(round(beat * TPB))
        t1 = int(round((beat + dur) * TPB)) - 2
        vel = int(max(1, min(127, vel)))
        self.tracks[ch].append((t0, mido.Message("note_on", channel=ch, note=pitch, velocity=vel)))
        self.tracks[ch].append((max(t0 + 1, t1), mido.Message("note_off", channel=ch, note=pitch, velocity=0)))

    def cc(self, ch, beat, ctl, val):
        self.tracks[ch].append((int(beat * TPB), mido.Message("control_change", channel=ch, control=ctl, value=int(val))))

    def save(self, path):
        mf = mido.MidiFile(ticks_per_beat=TPB)
        t0 = mido.MidiTrack()
        t0.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(self.bpm), time=0))
        t0.append(mido.MetaMessage("time_signature", numerator=self.beats, denominator=4, time=0))
        mf.tracks.append(t0)
        for ch, evs in self.tracks.items():
            tr = mido.MidiTrack()
            program, vol, pan, rev, cho = self.setup.get(ch, (0, 100, 64, 40, 0))
            init = [] if ch == 9 else [mido.Message("program_change", channel=ch, program=program, time=0)]
            init += [mido.Message("control_change", channel=ch, control=7, value=vol, time=0),
                     mido.Message("control_change", channel=ch, control=10, value=pan, time=0),
                     mido.Message("control_change", channel=ch, control=91, value=rev, time=0),
                     mido.Message("control_change", channel=ch, control=93, value=cho, time=0)]
            for m in init:
                tr.append(m)
            evs = sorted(evs, key=lambda e: (e[0], 0 if e[1].type == "note_off" else 1))
            last = 0
            for tick, msg in evs:
                tr.append(msg.copy(time=tick - last))
                last = tick
            mf.tracks.append(tr)
        mf.save(path)


# ------------------------------------------------------------------ layer generators
def voicing(ch_, ref_notes, low, high):
    """Voice-led chord in [low, high] closest to previous notes."""
    pcs = ch_["tones"][:4]
    center = sum(ref_notes) / len(ref_notes) if ref_notes else (low + high) / 2
    notes = sorted(near(pc, int(center)) for pc in pcs)
    notes = [n if n >= low else n + 12 for n in notes]
    notes = [n if n <= high else n - 12 for n in notes]
    return sorted(set(notes))


def pad(song, ch, chords, bar_beats, low=55, high=72, vel=56, start=0):
    prev = []
    for i, c in enumerate(chords):
        v = voicing(c, prev, low, high)
        prev = v
        for n in v:
            song.note(ch, start + i * bar_beats, bar_beats, n, vel)


def arp(song, ch, chords, bar_beats, step=0.5, low=60, vel=62, shape="up", start=0, octaves=2, accent=10):
    for i, c in enumerate(chords):
        base = near(c["tones"][0], low + 6)
        if base < low:
            base += 12
        notes = []
        for o in range(octaves):
            for x in c["rel"][:3]:
                notes.append(base + x + 12 * o)
        if shape == "updown":
            notes = notes + notes[-2:0:-1]
        n = int(bar_beats / step)
        for k in range(n):
            p = notes[k % len(notes)]
            song.note(ch, start + i * bar_beats + k * step, step * 1.6, p, vel + (accent if k % int(1 / step if step < 1 else 1) == 0 else 0))


def bass(song, ch, chords, bar_beats, style="root", octave=36, vel=80, start=0):
    for i, c in enumerate(chords):
        b = near(c["bass"], octave + 6)
        if b < octave:
            b += 12
        fifth = b + 7
        t = start + i * bar_beats
        if style == "root":
            song.note(ch, t, bar_beats, b, vel)
        elif style == "half":
            song.note(ch, t, bar_beats / 2, b, vel)
            song.note(ch, t + bar_beats / 2, bar_beats / 2, fifth if bar_beats >= 4 else b, vel - 10)
        elif style == "pizz":
            for k in range(int(bar_beats)):
                song.note(ch, t + k, 0.45, [b, fifth, b + 12, fifth][k % 4], vel - (0 if k % 2 == 0 else 12))
        elif style == "walk":
            seq = [b, b + c["rel"][1], fifth, b + c["rel"][1] + 12 - 12]
            for k in range(int(bar_beats)):
                song.note(ch, t + k, 0.9, seq[k % 4], vel - (0 if k == 0 else 10))
        elif style == "ostinato":
            for k in range(int(bar_beats * 2)):
                song.note(ch, t + k * 0.5, 0.4, b if k % 2 == 0 else b + 12, vel - (0 if k % 4 == 0 else 14))


def comp(song, ch, chords, bar_beats, hits, low=60, high=76, vel=60, dur=0.35, start=0):
    prev = []
    for i, c in enumerate(chords):
        v = voicing(c, prev, low, high)
        prev = v
        for h in hits:
            for n in v:
                song.note(ch, start + i * bar_beats + h, dur, n, vel)


RHYTHMS4 = [[1, 0.5, 0.5, 1, 1], [0.5, 0.5, 1, 2], [1, 1, 1.5, 0.5], [0.5, 0.5, 0.5, 0.5, 2], [1.5, 0.5, 1, 1],
            [1, 0.5, 0.5, 2], [0.75, 0.25, 1, 2]]
RHYTHMS3 = [[1, 1, 1], [1.5, 0.5, 1], [2, 1], [1, 0.5, 0.5, 1]]


def melody(song, ch, chords, bar_beats, scale_root, scale, center=72, vel=84, seed=1, start=0, density=1.0,
           rest_prob=0.0, legato=0.95, transpose=0):
    rnd = random.Random(seed)
    rh_pool = RHYTHMS4 if bar_beats == 4 else RHYTHMS3
    scale_notes = [scale_root + o * 12 + s for o in range(-2, 4) for s in scale]
    scale_notes = sorted(n for n in scale_notes if center - 14 <= n <= center + 14)

    def nearest_idx(p):
        return min(range(len(scale_notes)), key=lambda i: abs(scale_notes[i] - p))

    def make_phrase(chs, prev_pitch):
        motif_r = [rnd.choice(rh_pool) for _ in range(2)]
        notes = []
        pitch = prev_pitch
        for bi, c in enumerate(chs):
            rh = motif_r[bi % 2] if bi < len(chs) - 1 else ([2, 2] if bar_beats == 4 else [3])
            if density < 1 and bi % 2 == 1 and rnd.random() > density:
                rh = [bar_beats]
            beat = 0
            for k, d in enumerate(rh):
                chord_pcs = c["tones"]
                if k == 0 or d >= 1.5:
                    cands = [n for n in scale_notes if n % 12 in chord_pcs]
                    pitch = min(cands, key=lambda n: abs(n - pitch) + rnd.random() * 3)
                else:
                    i = nearest_idx(pitch)
                    step = rnd.choice([-1, 1, 1, -1, 2, -2, 0]) if rnd.random() < 0.85 else rnd.choice([3, -3])
                    i = max(0, min(len(scale_notes) - 1, i + step))
                    pitch = scale_notes[i]
                if pitch > center + 9:
                    pitch -= 12 if pitch - 12 >= center - 12 else 0
                rest = rnd.random() < rest_prob and k > 0
                notes.append((bi * bar_beats + beat, d, None if rest else pitch))
                beat += d
        return notes, pitch

    n = len(chords)
    phrase_len = 4
    phrases = []
    pitch = center
    a_phrase = None
    for p0 in range(0, n, phrase_len):
        chs = chords[p0:p0 + phrase_len]
        idx = p0 // phrase_len
        if idx % 4 in (0, 1, 3) and a_phrase is not None and len(chs) == phrase_len:
            notes = list(a_phrase)
            if idx % 4 == 1:  # answer: vary last bar
                tail, pitch = make_phrase(chs[-1:], pitch)
                notes = [x for x in notes if x[0] < (phrase_len - 1) * bar_beats] + [((phrase_len - 1) * bar_beats + b, d, p) for b, d, p in tail]
            # re-fit pitches to current chords on strong beats
            fixed = []
            for b, d, p in notes:
                if p is not None and b % bar_beats == 0:
                    c = chs[int(b // bar_beats)]
                    if p % 12 not in c["tones"]:
                        p = min([near(pc, p) for pc in c["tones"]], key=lambda q: abs(q - p))
                fixed.append((b, d, p))
            notes = fixed
        else:
            notes, pitch = make_phrase(chs, pitch)
            if a_phrase is None:
                a_phrase = notes
        phrases.append((p0, notes))
    for p0, notes in phrases:
        for b, d, p in notes:
            if p is not None:
                accent = 8 if b % bar_beats == 0 else 0
                song.note(ch, start + p0 * bar_beats + b, d * legato, p + transpose, vel + accent + random.Random(int(b * 7) + p0).randint(-6, 4))


def drums(song, chords_n, bar_beats, pattern, vel=70, start=0):
    """pattern: dict note -> list of beat offsets within a bar (or 'eighths')."""
    for i in range(chords_n):
        for note_, hits in pattern.items():
            if hits == "eighths":
                hits = [k * 0.5 for k in range(int(bar_beats * 2))]
            elif hits == "sixteenths":
                hits = [k * 0.25 for k in range(int(bar_beats * 4))]
            for h in hits:
                v = vel if (h % 1 == 0) else vel - 18
                song.note(9, start + i * bar_beats + h, 0.2, note_, v)


# ------------------------------------------------------------------ cues
def prog(s, reps=1):
    return [chord(x) for x in s.split()] * reps


def compose(cue):
    seed = sum(map(ord, cue))
    if cue == "theme":
        s = Song(112)
        A = prog("C G Am F C G F C")
        B = prog("F G Em Am Dm G C C")
        ch = A + A + B + A
        s.inst(0, 9, 92, 70, 60)        # glockenspiel melody
        s.inst(1, 73, 84, 58, 60)       # flute doubling
        s.inst(2, 45, 92, 50, 40)       # pizzicato bass/comp
        s.inst(3, 0, 74, 72, 50)        # piano comp
        s.inst(4, 48, 66, 64, 70)       # strings pad
        s.inst(9, 0, 82, 64, 30)
        melody(s, 0, ch, 4, 60, MAJOR, center=79, vel=80, seed=seed)
        melody(s, 1, ch, 4, 60, MAJOR, center=79, vel=58, seed=seed, transpose=-12)
        bass(s, 2, ch, 4, "pizz", 36, 86)
        comp(s, 3, ch, 4, [0.5, 1.5, 2.5, 3.5], 60, 74, 48, 0.3)
        pad(s, 4, ch, 4, 55, 70, 44)
        drums(s, len(ch), 4, {36: [0, 2], 54: [1, 3], 70: "eighths"}, 62)
        return s
    if cue == "pastoral":
        s = Song(88)
        A = prog("G D Em C G C D G")
        B = prog("C D Bm Em C Am D D")
        ch = A + B + A
        s.inst(0, 73, 86, 64, 70)
        s.inst(1, 24, 80, 52, 50)
        s.inst(2, 48, 60, 64, 80)
        s.inst(3, 42, 70, 70, 50)
        melody(s, 0, ch, 4, 67, MAJOR, center=79, vel=72, seed=seed, density=0.7, legato=1.0)
        arp(s, 1, ch, 4, 0.5, 52, 58, "updown")
        pad(s, 2, ch, 4, 55, 71, 40)
        bass(s, 3, ch, 4, "half", 36, 64)
        drums(s, len(ch), 4, {81: [0], 70: [1, 3]}, 30)
        return s
    if cue == "playful":
        s = Song(124)
        A = prog("F C Dm Bb F C Bb C")
        B = prog("Bb C Am Dm Gm C F F")
        ch = A + A + B + A
        s.inst(0, 71, 88, 70, 40)       # clarinet
        s.inst(1, 13, 80, 50, 40)       # xylophone
        s.inst(2, 45, 92, 64, 40)       # pizz
        s.inst(3, 70, 80, 60, 40)       # bassoon bass
        s.inst(9, 0, 80, 64, 20)
        melody(s, 0, ch, 4, 65, MAJOR, center=77, vel=78, seed=seed, legato=0.55)
        melody(s, 1, ch, 4, 65, MAJOR, center=84, vel=60, seed=seed + 7, legato=0.4, density=0.5, rest_prob=0.35)
        comp(s, 2, ch, 4, [1, 3], 57, 72, 60, 0.25)
        bass(s, 3, ch, 4, "walk", 36, 76)
        drums(s, len(ch), 4, {76: [0.5, 1.5, 2.5, 3.5], 77: [0, 2], 36: [0]}, 48)
        return s
    if cue == "tension":
        s = Song(84)
        ch = prog("Dm Dm Bb A Dm Gm A A", 3)
        s.inst(0, 48, 70, 64, 60)
        s.inst(1, 45, 80, 70, 40)
        s.inst(2, 42, 84, 54, 40)
        s.inst(3, 71, 70, 76, 60)
        s.inst(4, 47, 84, 64, 50)
        pad(s, 0, ch, 4, 50, 65, 42)
        arp(s, 1, ch, 4, 0.5, 62, 46, "up", octaves=1, accent=0)
        bass(s, 2, ch, 4, "ostinato", 38, 70)
        melody(s, 3, ch, 4, 62, MINOR, center=67, vel=56, seed=seed, density=0.4, rest_prob=0.4, legato=1.0)
        for i in range(len(ch)):
            if i % 2 == 0:
                s.note(4, i * 4, 1.0, 38, 70)
        return s
    if cue == "sad":
        s = Song(66)
        ch = prog("Am F C G Am Dm E Am", 3)
        s.inst(0, 0, 80, 64, 70)
        s.inst(1, 42, 86, 60, 70)
        s.inst(2, 49, 60, 64, 80)
        arp(s, 0, ch, 4, 0.5, 57, 46, "updown", accent=6)
        melody(s, 1, ch, 4, 57, MINOR, center=62, vel=66, seed=seed, density=0.55, legato=1.0)
        pad(s, 2, ch, 4, 52, 67, 40)
        return s
    if cue == "wonder":
        s = Song(72)
        ch = prog("Eb Ab/Eb Cm Bb Eb Ab Fm Bb", 3)
        s.inst(0, 8, 90, 70, 80)        # celesta
        s.inst(1, 46, 84, 54, 70)       # harp
        s.inst(2, 52, 62, 64, 90)       # choir
        s.inst(3, 49, 56, 64, 90)       # strings slow
        s.inst(4, 73, 74, 64, 80)       # flute
        arp(s, 0, ch, 4, 0.25, 72, 46, "updown", octaves=2, accent=8)
        arp(s, 1, ch, 4, 0.5, 51, 52, "up", octaves=2)
        pad(s, 2, ch, 4, 58, 72, 40)
        pad(s, 3, ch, 4, 46, 62, 40)
        melody(s, 4, ch, 4, 63, MAJOR, center=75, vel=62, seed=seed, density=0.5, legato=1.0)
        drums(s, len(ch), 4, {81: [0, 2]}, 36)
        return s
    if cue == "triumph":
        s = Song(108)
        A = prog("C F G C Am F G C")
        B = prog("F G Em Am F G C C")
        ch = A + B + A
        s.inst(0, 56, 92, 64, 50)       # trumpet
        s.inst(1, 60, 80, 50, 50)       # horns
        s.inst(2, 48, 80, 70, 60)       # strings
        s.inst(3, 47, 90, 64, 40)       # timpani
        s.inst(4, 57, 74, 60, 40)       # trombone bass
        s.inst(9, 0, 80, 64, 40)
        melody(s, 0, ch, 4, 60, MAJOR, center=74, vel=82, seed=seed, legato=0.85)
        comp(s, 1, ch, 4, [0, 1.5, 2.5], 55, 67, 64, 0.6)
        arp(s, 2, ch, 4, 0.5, 60, 56, "updown")
        bass(s, 4, ch, 4, "half", 36, 74)
        for i in range(len(ch)):
            s.note(3, i * 4, 0.5, 36 + (7 if i % 2 else 0), 80)
        drums(s, len(ch), 4, {49: [0] if True else [], 38: [1, 3], 36: [0, 2]}, 58)
        return s
    if cue == "night":
        s = Song(60, 3)
        ch = prog("F Dm Bb C F Bb C F", 3)
        s.inst(0, 10, 86, 64, 80)       # music box
        s.inst(1, 46, 72, 50, 70)
        s.inst(2, 89, 56, 64, 90)       # warm pad
        melody(s, 0, ch, 3, 65, MAJOR, center=77, vel=66, seed=seed, density=0.8, legato=1.0)
        arp(s, 1, ch, 3, 1.0, 53, 46, "up", octaves=1)
        pad(s, 2, ch, 3, 53, 69, 34)
        return s
    if cue == "think":
        s = Song(100)
        ch = prog("G Em C D G Em Am D", 3)
        s.inst(0, 12, 86, 70, 40)       # marimba
        s.inst(1, 45, 80, 56, 40)
        s.inst(2, 71, 64, 64, 50)
        s.inst(9, 0, 70, 64, 20)
        arp(s, 0, ch, 4, 0.5, 60, 54, "updown", accent=6)
        bass(s, 1, ch, 4, "pizz", 36, 72)
        melody(s, 2, ch, 4, 67, MAJOR, center=74, vel=50, seed=seed, density=0.4, rest_prob=0.3, legato=0.7)
        drums(s, len(ch), 4, {76: [0, 2], 77: [1, 3]}, 44)
        return s
    if cue == "storm":
        s = Song(92)
        ch = prog("Cm Ab Fm G Cm Ab Fm G", 3)
        s.inst(0, 44, 80, 64, 60)       # tremolo strings
        s.inst(1, 47, 92, 64, 50)
        s.inst(2, 52, 64, 64, 80)
        s.inst(3, 57, 76, 60, 50)
        pad(s, 0, ch, 4, 48, 64, 60)
        for i in range(len(ch)):
            for k in range(8):
                s.note(1, i * 4 + 2 + k * 0.125, 0.12, 36, 40 + k * 6)
            s.note(1, i * 4, 0.6, 36, 90)
        pad(s, 2, ch, 4, 60, 74, 40)
        melody(s, 3, ch, 4, 48, MINOR, center=52, vel=62, seed=seed, density=0.5, legato=1.0)
        return s
    if cue == "warm":
        s = Song(72)
        ch = prog("Bb F/A Gm Eb Bb F Eb F", 3)
        s.inst(0, 49, 66, 64, 80)
        s.inst(1, 0, 72, 70, 70)
        s.inst(2, 60, 80, 56, 70)
        s.inst(3, 42, 70, 60, 60)
        pad(s, 0, ch, 4, 53, 69, 44)
        arp(s, 1, ch, 4, 0.5, 58, 44, "updown", accent=6)
        melody(s, 2, ch, 4, 58, MAJOR, center=67, vel=68, seed=seed, density=0.6, legato=1.0)
        bass(s, 3, ch, 4, "root", 34, 60)
        return s
    if cue == "mystery":
        s = Song(88)
        ch = prog("Em C Am B7 Em C Am B7", 3)
        s.inst(0, 45, 84, 64, 50)
        s.inst(1, 11, 76, 74, 70)
        s.inst(2, 71, 74, 56, 60)
        s.inst(3, 70, 70, 60, 40)
        comp(s, 0, ch, 4, [0, 0.75, 1.5, 2.5, 3.0], 52, 67, 46, 0.2)
        arp(s, 1, ch, 4, 1.0, 64, 46, "up", octaves=1)
        melody(s, 2, ch, 4, 64, MINOR, center=71, vel=62, seed=seed, density=0.6, rest_prob=0.25, legato=0.7)
        bass(s, 3, ch, 4, "walk", 36, 62)
        return s
    raise ValueError(cue)


CUES = ["theme", "pastoral", "playful", "tension", "sad", "wonder", "triumph", "night", "think", "storm", "warm", "mystery"]


def render_cue(cue, force=False):
    os.makedirs(CACHE, exist_ok=True)
    wav = os.path.join(CACHE, f"{cue}.wav")
    npy = os.path.join(CACHE, f"{cue}.npy")
    if os.path.exists(npy) and not force:
        return np.load(npy)
    song = compose(cue)
    mid = os.path.join(CACHE, f"{cue}.mid")
    song.save(mid)
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.5", "-r", str(SR), "-F", wav, SF2, mid], check=True,
                   capture_output=True)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()
    # trim trailing silence (keep reverb tail short) and normalise loudness
    mag = np.abs(a).max(axis=1)
    idx = np.where(mag > 1e-3)[0]
    if len(idx):
        a = a[: idx[-1] + int(0.5 * SR)]
    rms = np.sqrt(np.mean(a ** 2)) + 1e-9
    a = a * (0.12 / rms)
    peak = np.abs(a).max()
    if peak > 0.95:
        a *= 0.95 / peak
    np.save(npy, a.astype(np.float32))
    return a


if __name__ == "__main__":
    import sys
    for cue in (sys.argv[1:] or CUES):
        a = render_cue(cue, force=True)
        print(cue, f"{len(a) / SR:.1f}s")
