"""Original score for EP001, composed in code and rendered with FluidSynth (FluidR3 GM soundfont).

  python3 lib/music.py ep001            -> build/ep001/music/<cue>.wav + cues.json (placement for mix.py)

A tiny composition kit: chords, arpeggios, strums, bass lines, drum grids and melody strings.
Every cue is sized to its scene from timeline.json, so music follows the picture.
"""
import json, math, os, subprocess, sys
import mido

sys.path.insert(0, os.path.dirname(__file__))
from songdefs import midi, tr, TITLE_CHORDS, SONG_CHORDS, TITLE, SONG, PIPSONG, TITLE_BPM, SONG_BPM, PIP_BPM

SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 48000

# GM programs (0-based)
P = dict(piano=0, harpsi=6, celesta=8, glock=9, musicbox=10, vibes=11, marimba=12, xylo=13, bells=14,
         accordion=21, nylon=24, steel=25, abass=32, fbass=33, synbass=38, violin=40, cello=42, tremolo=44,
         pizz=45, harp=46, timp=47, strings=48, slowstr=49, choir=52, oohs=53, trumpet=56, trombone=57,
         tuba=58, horn=60, brass=61, oboe=68, bassoon=70, clarinet=71, piccolo=72, flute=73, recorder=74,
         whistle=78, ocarina=79, banjo=105, fiddle=110, warmpad=89, organ=19)
DR = dict(kick=36, rim=37, snare=38, clap=39, hat=42, ohat=46, crash=49, ride=51, tamb=54, cowbell=56,
          shaker=70, wbhi=76, wblo=77, tri=81, tomlo=45, tomhi=50, brush=40)

QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'maj7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10),
        'sus4': (0, 5, 7), 'dim': (0, 3, 6), 'aug': (0, 4, 8), '6': (0, 4, 7, 9), 'add9': (0, 4, 7, 14)}


def chord(name, octave=4):
    root = name[0]; i = 1
    if len(name) > 1 and name[1] in '#b': root += name[1]; i = 2
    q = name[i:]
    r = midi(root + str(octave))
    return [r + k for k in QUAL[q]]


class Track:
    def __init__(self, song, prog, ch, vol=100, pan=64, rev=50, cho=0, drum=False):
        self.song, self.prog, self.ch, self.vol, self.pan, self.rev, self.cho, self.drum = song, prog, ch, vol, pan, rev, cho, drum
        self.notes = []

    def n(self, beat, dur, pitch, vel=90):
        if isinstance(pitch, str): pitch = midi(pitch)
        sw = self.song.swing
        if sw and abs((beat % 1) - .5) < 1e-6: beat += sw
        self.notes.append((beat, max(.05, dur), int(pitch), int(max(1, min(127, vel)))))
        return self

    def mel(self, start, text, vel=92, oct_shift=0, legato=.95):
        """'G4:1 B4:.5 R:.5 ...' -> notes. Returns end beat."""
        b = start
        for tok in text.split():
            if tok == '|': continue
            nm, d = tok.split(':'); d = float(d)
            if nm != 'R': self.n(b, d * legato, midi(nm) + 12 * oct_shift, vel)
            b += d
        return b


class Song:
    def __init__(self, bpm, swing=0.0):
        self.bpm, self.swing, self.tracks, self._ch = bpm, swing, [], 0
        self.length = 0

    def track(self, prog, **kw):
        drum = kw.pop('drum', False)
        if drum: ch = 9
        else:
            ch = self._ch; self._ch += 1
            if self._ch == 9: self._ch = 10
        t = Track(self, prog if not drum else 0, ch, drum=drum, **kw); self.tracks.append(t); return t

    def sec(self, beats): return beats * 60 / self.bpm

    def write(self, path):
        mf = mido.MidiFile(type=1, ticks_per_beat=480)
        meta = mido.MidiTrack(); mf.tracks.append(meta)
        meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm), time=0))
        end = max([b + d for t in self.tracks for b, d, _, _ in t.notes] + [self.length]) + 4
        for t in self.tracks:
            tr = mido.MidiTrack(); mf.tracks.append(tr)
            ev = [(0, 0, mido.Message('control_change', channel=t.ch, control=c, value=v)) for c, v in ((7, t.vol), (10, t.pan), (91, t.rev), (93, t.cho))]
            if not t.drum: ev.append((0, 1, mido.Message('program_change', channel=t.ch, program=t.prog)))
            for b, d, p, v in t.notes:
                ev.append((int(b * 480), 3, mido.Message('note_on', channel=t.ch, note=p, velocity=v)))
                ev.append((int((b + d) * 480), 2, mido.Message('note_off', channel=t.ch, note=p, velocity=0)))
            ev.append((int(end * 480), 4, mido.MetaMessage('end_of_track')))
            ev.sort(key=lambda e: (e[0], e[1])); last = 0
            for tick, _, m in ev:
                m.time = tick - last; last = tick; tr.append(m)
        mf.save(path)


# ───────── patterns ─────────
def expand(prog, beats):
    """repeat a progression [(chord, beats)...] to fill `beats`; yields (start, chord, dur)."""
    out, b, i = [], 0, 0
    while b < beats - 1e-6:
        c, d = prog[i % len(prog)]; d = min(d, beats - b); out.append((b, c, d)); b += d; i += 1
    return out


def arp(tr, prog, start, beats, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=70, span=1.6, accent=8):
    for b, c, d in expand(prog, beats):
        tones = chord(c, octave); tones = tones + [x + 12 for x in tones]
        k = 0; x = 0.0
        while x < d - 1e-6:
            p = tones[pat[k % len(pat)] % len(tones)]
            tr.n(start + b + x, sub * span, p, vel + (accent if (x % 1) < 1e-6 else 0)); x += sub; k += 1


def strum(tr, prog, start, beats, rhythm=((0, 1), (1, .5), (1.5, .5), (2, 1), (3, .5), (3.5, .5)), octave=3, vel=70, spread=.025):
    for b, c, d in expand(prog, beats):
        tones = chord(c, octave + 1); tones = [tones[0] - 12] + tones + [tones[0] + 12]
        for (x, dd) in rhythm:
            if x >= d - 1e-6: continue
            up = (x % 1) > 1e-6
            seq = tones[::-1] if up else tones
            for j, p in enumerate(seq): tr.n(start + b + x + j * spread, dd * .9, p, vel - (12 if up else 0) - j * 2)


def bass(tr, prog, start, beats, style='root5', octave=2, vel=88):
    for b, c, d in expand(prog, beats):
        r = chord(c, octave)[0]; fifth = r + 7 if r + 7 <= midi('E3') + 3 else r - 5
        if style == 'root5':
            tr.n(start + b, min(d, 2) * .9, r, vel)
            if d >= 4: tr.n(start + b + 2, 1.8, fifth, vel - 8)
            elif d >= 2 and d < 4: pass
        elif style == 'oompah':
            x = 0.0
            while x < d - 1e-6:
                tr.n(start + b + x, .45, r if int(x) % 2 == 0 else fifth, vel); x += 1
        elif style == 'walk':
            tones = chord(c, octave); steps = [tones[0], tones[1], tones[2], tones[1] + 2]
            for k in range(int(d)): tr.n(start + b + k, .9, steps[k % 4], vel - (k % 2) * 6)
        elif style == 'whole':
            tr.n(start + b, d * .98, r, vel)
        elif style == 'eighths':
            x = 0.0
            while x < d - 1e-6: tr.n(start + b + x, .4, r, vel - (0 if x % 1 < 1e-6 else 14)); x += .5


def pad(tr, prog, start, beats, octave=4, vel=55, inv=True):
    for b, c, d in expand(prog, beats):
        ts = chord(c, octave)
        if inv and ts[0] > midi('A4'): ts = [t - 12 for t in ts]
        for p in ts: tr.n(start + b, d * .99, p, vel)


def grid(tr, start, beats, pats, vel=80, human=0):
    """pats: {drum_name: [beat positions within a bar of 4]} repeated."""
    for bar in range(int(math.ceil(beats / 4))):
        for nm, pos in pats.items():
            for x in pos:
                b = bar * 4 + x
                if b < beats: tr.n(start + b, .2, DR[nm], vel - (10 if (x % 1) else 0) - (8 if nm in ('hat', 'shaker') else 0))


def ending(tr, start, chordname, octave, vel=80, dur=4):
    for p in chord(chordname, octave): tr.n(start, dur, p, vel)


THEME_A = 'G4:1 B4:1 D5:1 D5:1 | E5:1 D5:1 B4:1 G4:1 | C5:1 A4:1 F#4:1 A4:1 | D5:4 | G4:1 B4:1 D5:1 G5:1 | F#5:1 E5:1 D5:1 B4:1 | C5:1 B4:1 A4:1 F#4:1 | G4:4'
THEME_CH = [('G', 4), ('C', 2), ('G', 2), ('Am', 2), ('D', 2), ('D', 4), ('G', 4), ('D', 2), ('Em', 2), ('C', 2), ('D', 2), ('G', 4)]


def bars_for(sec, bpm, per=4): return max(1, int(math.ceil(sec / (per * 60 / bpm))))


# ───────── cues ─────────
def cue_chase(sec):
    s = Song(144); n = bars_for(sec, 144) * 4
    prog = [('D', 4), ('G', 4), ('D', 4), ('A', 4), ('D', 4), ('G', 4), ('A', 4), ('D', 4)]
    banjo = s.track(P['banjo'], vol=92, pan=44, rev=30); fid = s.track(P['fiddle'], vol=96, pan=84, rev=45)
    bs = s.track(P['abass'], vol=100, rev=20); dr = s.track(0, drum=True, vol=80)
    arp(banjo, prog, 0, n, pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=72, span=1.2)
    bass(bs, prog, 0, n, 'oompah', vel=90)
    grid(dr, 0, n, {'brush': [1, 3], 'hat': [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], 'kick': [0, 2]}, 70)
    run = 'D5:.5 F#5:.5 A5:.5 F#5:.5 G5:.5 F#5:.5 E5:.5 D5:.5 | B4:.5 D5:.5 G5:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 | D5:.5 F#5:.5 A5:.5 D6:.5 C#6:.5 A5:.5 F#5:.5 D5:.5 | E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 C#6:.5 E6:1'
    b = 0
    while b < n - 1: b = fid.mel(b, run + ' | ' + 'F#5:1 A5:1 D6:1 A5:1 | B5:1 G5:1 E5:1 G5:.5 B5:.5 | A5:.5 G5:.5 F#5:.5 E5:.5 C#5:1 E5:1 | D5:2 A4:1 D5:1', 84)
    return s


FELIX_MEL = 'A4:.75 C5:.25 E5:1 D#5:.5 E5:.5 R:1 | F5:.75 E5:.25 D5:1 A4:1 R:1 | G#4:.5 B4:.5 D5:.5 F5:.5 E5:1 D5:.5 B4:.5 | C5:.5 B4:.5 A4:1 E4:1 R:1'
FELIX_CH = [('Am', 4), ('Dm', 4), ('E7', 4), ('Am', 4)]


def cue_fenton(sec, soft=False):
    s = Song(104, swing=.16); n = bars_for(sec, 104) * 4
    cl = s.track(P['clarinet'], vol=86 if soft else 98, pan=74, rev=50)
    bs = s.track(P['pizz'], vol=96, pan=60, rev=30); vb = s.track(P['vibes'], vol=60, pan=40, rev=60)
    dr = s.track(0, drum=True, vol=62)
    bass(bs, FELIX_CH, 0, n, 'walk', octave=2, vel=92)
    grid(dr, 0, n, {'brush': [1, 3], 'ride': [0, 1, 1.5, 2, 3, 3.5]}, 60)
    for b, c, d in expand(FELIX_CH, n):
        for x in (1.5, 3.5):
            if x < d: [vb.n(b + x, .4, p, 52) for p in chord(c, 4)]
    b = 0; k = 0
    while b < n - 1:
        if soft and k % 2: b += 16
        else: b = cl.mel(b, FELIX_MEL, 88 if soft else 96)
        k += 1
    return s


def cue_tiptoe(sec):
    s = Song(92); n = bars_for(sec, 92) * 4
    pz = s.track(P['pizz'], vol=88, rev=50); gl = s.track(P['glock'], vol=58, rev=70, pan=80)
    prog = [('C', 4), ('G7', 4), ('C', 4), ('F', 2), ('G7', 2)]
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, 1, 2, 3)):
            if x < d: pz.n(b + x, .3, tones[k % len(tones)] + (12 if k % 2 else 0), 78)
    b = 0
    while b < n - 1: b = gl.mel(b, 'E5:1.5 G5:.5 R:2 | D5:1.5 F5:.5 R:2 | E5:.5 G5:.5 C6:1 R:2 | A5:1 B5:1 C6:2', 62)
    return s


def cue_sting(sec):
    s = Song(100); br = s.track(P['brass'], vol=110, rev=60); tm = s.track(P['timp'], vol=110, rev=40)
    st = s.track(P['tremolo'], vol=90, rev=70); dr = s.track(0, drum=True, vol=100)
    for i, x in enumerate((0, .5, 1.0)):
        for p in chord(['Dm', 'Dm', 'Bb'][i], 4): br.n(x, .35 if i < 2 else 2.4, p, 100 + i * 8)
    for k in range(10): tm.n(1.0 + k * .12, .12, 'D2', 70 + k * 4)
    tm.n(2.2, 1.6, 'D2', 120); dr.n(2.2, 1.5, DR['crash'], 110)
    for p in chord('Bb', 3): st.n(1.0, 3.0, p, 80)
    s.length = 4
    return s


def cue_title(sec):
    s = Song(TITLE_BPM); n = 22 + 6  # 22 beats + card hold (2.6 s ~ 5 beats) + tail
    banjo = s.track(P['banjo'], vol=92, pan=44, rev=35); fid = s.track(P['fiddle'], vol=90, pan=84, rev=50)
    gt = s.track(P['steel'], vol=80, pan=56, rev=40); bs = s.track(P['abass'], vol=100, rev=25)
    dr = s.track(0, drum=True, vol=92); bl = s.track(P['glock'], vol=80, rev=70)
    mel = s.track(P['whistle'], vol=70, rev=60, pan=70)
    prog = TITLE_CHORDS
    arp(banjo, prog, 0, 22, pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=66, span=1.2)
    strum(gt, prog, 0, 22, octave=3, vel=66)
    bass(bs, prog, 0, 22, 'oompah', vel=92)
    grid(dr, 0, 22, {'kick': [0, 2], 'clap': [1, 3], 'tamb': [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]}, 82)
    dr.n(0, .5, DR['crash'], 100)
    for role, at, notes, _ in TITLE:  # the whistle doubles the chant melody softly
        b = at
        for nm, d, _syl in notes: mel.n(b, d * .9, nm, 60); b += d
    # ta-da on the title + held card chord
    dr.n(18, 2, DR['crash'], 110)
    for p in chord('G', 4) + [midi('G5'), midi('B5'), midi('D6')]: bl.n(18 + (p % 3) * .08, 3, p, 80)
    for p in chord('G', 3): fid.n(18, 9, p + 12, 70)
    bs.n(18, 9, 'G1', 90)
    s.length = n
    return s


def cue_morning(sec, bpm=88):
    s = Song(bpm); n = bars_for(sec, bpm) * 4
    gt = s.track(P['nylon'], vol=88, pan=50, rev=60); fl = s.track(P['flute'], vol=78, pan=74, rev=70)
    bs = s.track(P['abass'], vol=80, rev=40); sh = s.track(0, drum=True, vol=45)
    arp(gt, THEME_CH, 0, n, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=64, span=2)
    bass(bs, THEME_CH, 0, n, 'root5', vel=72)
    grid(sh, 0, n, {'shaker': [.5, 1.5, 2.5, 3.5]}, 44)
    b = 0; k = 0
    while b < n - 1:
        if k % 2 == 0: b = fl.mel(b, THEME_A, 70)
        else: b += 32
        k += 1
    return s


def cue_lab(sec):
    s = Song(112); n = bars_for(sec, 112) * 4
    pz = s.track(P['pizz'], vol=92, rev=40, pan=50); gl = s.track(P['glock'], vol=70, rev=60, pan=80)
    mb = s.track(P['marimba'], vol=78, rev=40, pan=30); dr = s.track(0, drum=True, vol=50)
    prog = [('F', 4), ('C7', 4), ('F', 4), ('C7', 2), ('F', 2)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=86)
    arp(mb, prog, 0, n, pat=(0, 1, 2, 3), sub=.5, octave=4, vel=60, span=1)
    grid(dr, 0, n, {'wbhi': [1, 3], 'wblo': [2.5]}, 52)
    mel = 'C5:.5 A4:.5 F4:.5 A4:.5 C5:.5 R:.5 C5:.5 D5:.5 | Bb4:.5 G4:.5 E4:.5 G4:.5 Bb4:1 R:1 | A4:.5 C5:.5 F5:.5 C5:.5 A4:.5 C5:.5 F5:.5 A5:.5 | G5:.5 E5:.5 C5:.5 Bb4:.5 A4:1 R:1'
    b = 0; k = 0
    while b < n - 1:
        if k % 3 != 2: b = gl.mel(b, mel, 64)
        else: b += 16
        k += 1
    return s


def cue_wonder(sec):
    s = Song(70); n = bars_for(sec, 70) * 4
    hp = s.track(P['harp'], vol=88, rev=80, pan=40); st = s.track(P['slowstr'], vol=72, rev=90)
    ce = s.track(P['cello'], vol=88, rev=80, pan=70); cl = s.track(P['celesta'], vol=56, rev=90, pan=90)
    prog = [('D', 4), ('A', 4), ('G', 4), ('D', 4), ('Bm', 4), ('G', 4), ('G', 2), ('A', 2), ('D', 4)]
    arp(hp, prog, 0, n, pat=(0, 1, 2, 4, 5, 4, 2, 1), sub=.5, octave=3, vel=62, span=3)
    pad(st, prog, 0, n, octave=3, vel=50)
    mel = 'F#3:2 A3:1 D4:1 | C#4:2 B3:1 A3:1 | B3:2 G3:1 E3:1 | F#3:4 | D4:2 E4:1 F#4:1 | G4:2 F#4:1 E4:1 | D4:1 C#4:1 B3:1 C#4:1 | D4:4'
    b = 8
    while b < n - 1: b = ce.mel(b, mel, 78)
    b = 16
    while b < n - 1: b = cl.mel(b, 'A5:2 F#5:2 | E5:4 | D5:2 B4:2 | A4:4', 50) + 16
    return s


def cue_jerusalem(sec):
    s = Song(72); n = bars_for(sec, 72) * 4
    ch = s.track(P['choir'], vol=90, rev=95); hn = s.track(P['horn'], vol=92, rev=80, pan=70)
    st = s.track(P['strings'], vol=80, rev=85); tm = s.track(P['timp'], vol=88, rev=50); hp = s.track(P['harp'], vol=70, rev=80, pan=40)
    prog = [('D', 4), ('G', 4), ('Bm', 4), ('A', 4), ('D', 4), ('G', 2), ('A', 2), ('D', 4)]
    pad(ch, prog, 0, n, octave=4, vel=64); pad(st, prog, 0, n, octave=3, vel=58)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 3, 4, 3, 2, 1), sub=.5, octave=3, vel=56, span=3)
    for b, c, d in expand(prog, n):
        if b % 8 == 0:
            for k in range(6): tm.n(b + k * .25, .25, chord(c, 2)[0], 50 + k * 8)
    b = 0
    while b < n - 1: b = hn.mel(b, 'D4:1 F#4:1 A4:2 | B4:1 A4:1 F#4:2 | F#4:1 G4:1 A4:1 B4:1 | A4:4 | D5:2 C#5:1 B4:1 | A4:2 B4:1 C#5:1 | D5:4 | R:4', 84)
    return s


def cue_verses(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    st = s.track(P['slowstr'], vol=76, rev=95); hp = s.track(P['harp'], vol=74, rev=85, pan=40)
    fl = s.track(P['flute'], vol=64, rev=90, pan=76); oo = s.track(P['oohs'], vol=58, rev=95)
    prog = [('D', 4), ('Bm', 4), ('G', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=3, vel=56); pad(oo, prog, 0, n, octave=4, vel=40)
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=56, span=3)
    b = 4
    while b < n - 1: b = fl.mel(b, 'F#5:3 E5:1 | D5:4 | B4:2 D5:2 | C#5:4', 56) + 4
    return s


def cue_magpies(sec):
    s = Song(124); n = bars_for(sec, 124) * 4
    xy = s.track(P['xylo'], vol=84, pan=80, rev=40); vb = s.track(P['vibes'], vol=66, pan=40, rev=50)
    sb = s.track(P['synbass'], vol=84, rev=20); dr = s.track(0, drum=True, vol=80)
    prog = [('C', 4), ('Am', 4), ('F', 4), ('G', 4)]
    bass(sb, prog, 0, n, 'eighths', octave=2, vel=84)
    grid(dr, 0, n, {'kick': [0, 1, 2, 3], 'clap': [1, 3], 'hat': [.5, 1.5, 2.5, 3.5]}, 76)
    arp(vb, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=54, span=1)
    b = 0
    while b < n - 1: b = xy.mel(b, 'C6:.5 E6:.5 G6:.5 E6:.5 C6:.5 G5:.5 E5:.5 G5:.5 | A5:.5 C6:.5 E6:.5 C6:.5 A5:1 R:1 | F5:.5 A5:.5 C6:.5 F6:.5 E6:.5 C6:.5 A5:.5 C6:.5 | B5:.5 G5:.5 D6:.5 B5:.5 G5:1 R:1', 80)
    return s


def cue_torn(sec):
    s = Song(78); n = bars_for(sec, 78) * 4
    ce = s.track(P['celesta'], vol=80, rev=85, pan=60); mb = s.track(P['musicbox'], vol=58, rev=90, pan=30)
    pd = s.track(P['warmpad'], vol=60, rev=90)
    prog = [('C', 4), ('Am', 4), ('F', 4), ('G', 4)]
    pad(pd, prog, 0, n, octave=3, vel=48)
    arp(mb, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.667, octave=4, vel=48, span=2)
    b = 0
    while b < n - 1: b = ce.mel(b, 'E5:1 D5:1 C5:2 | D5:1 C5:1 A4:2 | F4:1 A4:1 C5:1 E5:1 | D5:4', 62)
    return s


def cue_resolve(sec):
    s = Song(76); n = bars_for(sec, 76) * 4
    st = s.track(P['strings'], vol=88, rev=85); hn = s.track(P['horn'], vol=78, rev=80, pan=70)
    prog = [('F', 4), ('G', 4), ('C', 8)]
    pad(st, prog, 0, n, octave=3, vel=64)
    hn.mel(0, 'A4:2 C5:2 | B4:2 D5:2 | E5:8', 74)
    s.length = n
    return s


def cue_exit(sec):
    s = Song(160); n = bars_for(sec, 160) * 4
    tu = s.track(P['tuba'], vol=104, rev=30); cl = s.track(P['clarinet'], vol=92, rev=40, pan=76)
    dr = s.track(0, drum=True, vol=80)
    prog = [('Cm', 4), ('G7', 4)]
    bass(tu, prog, 0, n, 'oompah', octave=2, vel=96)
    grid(dr, 0, n, {'snare': [1, 3], 'kick': [0, 2], 'hat': [.5, 1.5, 2.5, 3.5]}, 76)
    b = 0
    while b < n - 1: b = cl.mel(b, 'C5:.5 D5:.5 Eb5:.5 F5:.5 G5:.5 Ab5:.5 G5:.5 F5:.5 | D5:.5 F5:.5 Ab5:.5 B5:.5 D6:1 R:1', 88)
    return s


def cue_heart(sec):
    s = Song(76); n = bars_for(sec, 76) * 4
    pn = s.track(P['piano'], vol=84, rev=75, pan=54); st = s.track(P['slowstr'], vol=70, rev=90)
    fl = s.track(P['flute'], vol=60, rev=85, pan=76)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4)]
    arp(pn, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=58, span=2)
    pad(st, prog, 0, n, octave=3, vel=50)
    b = 8
    while b < n - 1: b = fl.mel(b, THEME_A, 58) + 8
    return s


def cue_prayer(sec):
    s = Song(60); n = bars_for(sec, 60) * 4
    og = s.track(P['organ'], vol=60, rev=95); st = s.track(P['slowstr'], vol=64, rev=95)
    prog = [('G', 4), ('C', 4), ('G', 4), ('D', 4)]
    pad(og, prog, 0, n, octave=3, vel=44); pad(st, prog, 0, n, octave=4, vel=40)
    s.length = n
    return s


def cue_pipsong(sec):
    s = Song(PIP_BPM); n = bars_for(sec, PIP_BPM) * 4
    gt = s.track(P['nylon'], vol=80, rev=70, pan=44); st = s.track(P['slowstr'], vol=54, rev=90)
    prog = [('G', 4), ('C', 2), ('D', 2), ('G', 4), ('G', 4)]
    arp(gt, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=3, vel=56, span=2)
    pad(st, prog, 0, n, octave=3, vel=42)
    return s


def cue_owl(sec):
    s = Song(96); n = bars_for(sec, 96) * 4
    hc = s.track(P['harpsi'], vol=66, rev=50, pan=40); pz = s.track(P['pizz'], vol=80, rev=40)
    bn = s.track(P['bassoon'], vol=74, rev=60, pan=70); cl = s.track(P['clarinet'], vol=60, rev=60, pan=80)
    prog = [('Dm', 4), ('Gm', 4), ('A7', 4), ('Dm', 4), ('Bb', 4), ('Gm', 4), ('A7', 4), ('Dm', 4)]
    bass(pz, prog, 0, n, 'walk', octave=2, vel=72)
    arp(hc, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=4, vel=50, span=.8)
    mel = 'D3:1 F3:1 A3:1 D4:1 | Bb3:2 G3:2 | A3:1 C#4:1 E4:1 G4:1 | F4:2 D4:2 | D4:1 C4:1 Bb3:1 D4:1 | G3:2 Bb3:2 | E3:1 G3:1 C#4:1 E4:1 | D4:4'
    b = 0; k = 0
    while b < n - 1:
        if k % 3 == 0: b = bn.mel(b, mel, 66)
        elif k % 3 == 1: b = cl.mel(b, mel, 54, oct_shift=1)
        else: b += 32
        k += 1
    return s


def cue_musicbox(sec):
    s = Song(84); n = bars_for(sec, 84) * 4
    mb = s.track(P['musicbox'], vol=82, rev=85, pan=60); hp = s.track(P['harp'], vol=56, rev=85, pan=40)
    arp(hp, THEME_CH, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=48, span=3)
    b = 0
    while b < n - 1: b = mb.mel(b, THEME_A, 64, oct_shift=1)
    return s


def cue_challenge(sec):
    s = Song(120); n = bars_for(sec, 120) * 4
    tp = s.track(P['trumpet'], vol=104, rev=60, pan=60); br = s.track(P['brass'], vol=88, rev=60)
    banjo = s.track(P['banjo'], vol=80, pan=44, rev=35); bs = s.track(P['abass'], vol=90, rev=25)
    dr = s.track(0, drum=True, vol=80)
    tp.mel(0, 'G4:.333 G4:.333 G4:.333 D5:1 R:.5 B4:.5 D5:.5 G5:3', 104)
    for p in chord('G', 4): br.n(1, .8, p, 90); br.n(3, 3, p, 96)
    dr.n(3, 1, DR['crash'], 110)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    arp(banjo, prog, 8, n - 8, pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=60, span=1.2)
    bass(bs, prog, 8, n - 8, 'oompah', vel=82)
    grid(dr, 8, n - 8, {'kick': [0, 2], 'clap': [1, 3], 'shaker': [.5, 1.5, 2.5, 3.5]}, 64)
    return s


def cue_recap(sec):
    s = Song(112); n = bars_for(sec, 112) * 4
    mb = s.track(P['marimba'], vol=82, rev=40, pan=40); bs = s.track(P['abass'], vol=84, rev=25)
    xy = s.track(P['xylo'], vol=64, rev=40, pan=80); dr = s.track(0, drum=True, vol=62)
    prog = [('F', 4), ('Dm', 4), ('Bb', 4), ('C', 4)]
    arp(mb, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=4, vel=60, span=1)
    bass(bs, prog, 0, n, 'root5', vel=80)
    grid(dr, 0, n, {'wbhi': [0, 2], 'wblo': [1, 3], 'shaker': [.5, 1.5, 2.5, 3.5]}, 56)
    b = 0; k = 0
    while b < n - 1:
        if k % 2 == 0: b = xy.mel(b, 'A5:.5 C6:.5 F6:1 E6:.5 D6:.5 C6:1 | D6:.5 C6:.5 A5:1 F5:2 | D6:.5 Bb5:.5 F5:1 G5:.5 A5:.5 Bb5:1 | C6:1 G5:1 C6:2', 58)
        else: b += 16
        k += 1
    return s


def cue_song(sec):
    """The memory-verse song (F major, 100 BPM, 44 beats): a warm acoustic band under the singers.
    Intro (beats 0-4): a little glockenspiel and harp motif, the kids clap in. Call and echo (4-19.5):
    nylon guitar picking, a gentle two-feel bass, soft kick and shaker, claps on 2 and 4; the glockenspiel
    sparkles an octave above every echo. The soaring second half (19.5-39): strings and choir 'oohs' bloom,
    piano chords, a flute doubles the tune. Ending (39-44): a rolled harp chord and a rising glock arpeggio."""
    s = Song(SONG_BPM); n = 44; END = 39
    CH = SONG_CHORDS; HOME = CH[-1][0]

    def voicing(c, lo):
        """Chord tones packed into the octave from `lo` up (smooth voice leading, no leaps)."""
        return sorted(lo + (p - lo) % 12 for p in chord(c, 4))

    def root(c, lo='E2'): m = midi(lo); return m + (chord(c, 4)[0] - m) % 12
    gt = s.track(P['nylon'], vol=92, pan=48, rev=55)
    bs = s.track(P['abass'], vol=96, rev=30)
    st = s.track(P['slowstr'], vol=78, pan=78, rev=90, cho=30)
    oo = s.track(P['oohs'], vol=62, pan=40, rev=95, cho=40)
    pn = s.track(P['piano'], vol=70, pan=70, rev=70)
    fl = s.track(P['flute'], vol=58, pan=84, rev=80)
    gl = s.track(P['glock'], vol=64, pan=88, rev=85)
    hp = s.track(P['harp'], vol=80, pan=30, rev=85)
    dr = s.track(0, drum=True, vol=80, rev=40)
    # intro: a bright little call on glock + harp over a soft F chord, everyone clapping in
    motif = ' '.join(f'{tr(t.split(":")[0]) if not t.startswith("R") else "R"}:{t.split(":")[1]}'
                     for t in 'R:.5 D5:.5 G5:1 A5:.5 B5:.5 D6:1'.split())
    gl.mel(0, motif, vel=70); hp.mel(0, motif, vel=58, oct_shift=-1)
    gl.mel(2, motif, vel=62, oct_shift=-1)
    pad(st, CH, 0, 4, octave=4, vel=40)
    grid(dr, 0, 4, {'clap': [0, 1, 2, 3]}, 78)
    # guitar picking (bass note, then the chord rising and falling in eighths)
    for b0, c_, d in expand(CH, END):
        if b0 < 2: continue
        u = voicing(c_, midi('G3')); pat = [root(c_), u[0], u[1], u[2], u[1], u[0], u[1], u[2]]
        x = 0.0; k = 0
        while x < d - 1e-6:
            gt.n(b0 + x, .9, pat[k % 8], 66 + (8 if k % 4 == 0 else 0) - (6 if k % 2 else 0)); x += .5; k += 1
    # bass: root on 1, fifth on 3; a passing note leans into the next chord in the soaring half
    for b0, c_, d in expand(CH, END):
        if b0 < 4: continue
        r = root(c_); fifth = r + 7 if r + 7 <= midi('D3') else r - 5
        bs.n(b0, min(d, 2) * .92, r, 90)
        if d >= 4: bs.n(b0 + 2, 1.8, fifth, 80)
        elif d == 2 and b0 >= 19.5: bs.n(b0 + 1.5, .45, fifth, 70)
    bs.n(END, 5, root(HOME), 92)
    # drums: soft kick on 1 and 3, shaker eighths, claps on 2 and 4; a little lift into the second half
    grid(dr, 4, END - 4, {'kick': [0, 2], 'clap': [1, 3], 'shaker': [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]}, 70)
    for x, v in ((18.5, 60), (19, 66), (19.25, 72)): dr.n(x, .2, DR['tomhi'] if x < 19 else DR['tomlo'], v)
    dr.n(20, 1, DR['tri'], 70); dr.n(END, 2, DR['tri'], 78); dr.n(END, 2, DR['ride'], 50)
    # strings: a soft bed from the second call, blooming in the second half
    for b0, c_, d in expand(CH, END):
        if b0 < 12: continue
        v = 44 if b0 < 19.5 else 56
        for p in voicing(c_, midi('E4')): st.n(b0, d * .99, p, v)
        if b0 >= 19.5: st.n(b0, d * .99, root(c_, 'C3'), v - 6)
    for p in voicing(HOME, midi('E4')) + [root(HOME, 'C3')]: st.n(END, 5, p, 60)
    # choir oohs and piano in the soaring half
    for b0, c_, d in expand(CH, END):
        if b0 < 20: continue
        for p in voicing(c_, midi('A3')): oo.n(b0, d * .98, p, 46)
        top = voicing(c_, midi('C5'))
        for x in range(int(d)):
            for j, p in enumerate(top): pn.n(b0 + x + j * .02, .9, p, (50 if x % 2 == 0 else 42) - j * 2)
    for p in voicing(HOME, midi('A3')): oo.n(END, 5, p, 52)
    # the tune: flute doubles the full choir softly; glock sparkles an octave above the echoes
    for line in SONG:
        role, at, notes = line[0], line[1], line[2]
        b = at
        for nm, d, _syl in notes:
            if role == 'KIDS': gl.n(b, min(d, 1), midi(nm) + 12, 50)
            elif at >= 19.5: fl.n(b, d * .95, midi(nm) + 12, 40)    # an octave above the singers, so it never covers a word
            b += d
    # ending: rolled harp chord, rising glock arpeggio, guitar lets the last chord ring
    for j, p in enumerate([midi(tr(x)) for x in ('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5')]): hp.n(END + j * .12, 4.5, p, 72 - j * 2)
    for j, p in enumerate([midi(tr(x)) for x in ('G5', 'B5', 'D6', 'G6')]): gl.n(END + .5 + j * .5, 2.5, p, 66 - j * 3)
    for j, p in enumerate([root(HOME)] + voicing(HOME, midi('G3'))): gt.n(END + j * .04, 4.5, p, 74)
    s.length = n
    return s


def cue_shop(sec):
    s = Song(104, swing=.12); n = bars_for(sec, 104) * 4
    ac = s.track(P['accordion'], vol=78, rev=50, pan=40); bs = s.track(P['tuba'], vol=80, rev=30)
    pz = s.track(P['pizz'], vol=66, rev=40, pan=80)
    prog = [('F', 4), ('C7', 4), ('F', 4), ('C7', 2), ('F', 2)]
    bass(bs, prog, 0, n, 'oompah', octave=2, vel=80)
    for b, c, d in expand(prog, n):
        for x in (1, 3):
            if x < d: [pz.n(b + x, .3, p, 60) for p in chord(c, 4)]
    b = 0
    while b < n - 1: b = ac.mel(b, 'A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 | Bb4:.5 C5:.5 D5:1 C5:2 | A4:.5 C5:.5 F5:1 A5:.5 G5:.5 F5:1 | E5:1 G5:1 F5:2', 70)
    return s


def cue_question(sec):
    s = Song(90); bs = s.track(P['bassoon'], vol=96, rev=50); pz = s.track(P['pizz'], vol=90, rev=50)
    bs.mel(0, 'G3:.5 A3:.5 Bb3:.5 C#4:1.5', 88)
    for p in chord('A7', 3): pz.n(3.0, .4, p, 92)
    s.length = 4
    return s


def cue_nexttime(sec):
    s = Song(110); gl = s.track(P['glock'], vol=86, rev=70); st = s.track(P['strings'], vol=76, rev=80)
    for i, nm in enumerate(('C5', 'E5', 'G5', 'C6')): gl.n(i * .5, 2, nm, 80)
    for p in chord('C', 4): st.n(0, 4, p, 66)
    s.length = 5
    return s


def cue_teaser(sec, title_at):
    """NEXT TIME teaser bed (bright): a banner sting, a bouncy pizzicato-and-bassoon walk with a light glock
    tick, a little lift over the last line, then a warm C major chord with a harp sweep and glockenspiel when the
    next episode's title appears (title_at = seconds into the cue)."""
    bpm = 112; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2; T = round(title_at / b2s * 2) / 2
    pz = s.track(P['pizz'], vol=86, rev=45, pan=50); bn = s.track(P['bassoon'], vol=78, rev=60, pan=70)
    gl = s.track(P['glock'], vol=60, rev=70, pan=84); st = s.track(P['slowstr'], vol=68, rev=90)
    hp = s.track(P['harp'], vol=80, rev=85, pan=40); dr = s.track(0, drum=True, vol=54, rev=40)
    for i, nm in enumerate(('C5', 'E5', 'G5', 'C6')): gl.n(i * .5, 1.5, nm, 70)
    b = 2
    while b < T - 2:
        for k, nm in enumerate(('C3', 'G3', 'E3', 'G3')): pz.n(b + k, .4, nm, 70 + (8 if k == 0 else 0))
        gl.n(b + 1.5, .2, 'G6', 28); gl.n(b + 3.5, .2, 'G6', 28)
        b += 4
    bn.mel(2, 'C3:1 D3:1 E3:1 F3:1 | G3:2 E3:1 C3:1 | F3:1 E3:1 D3:1 B2:1 | G2:3', 64)
    for x in range(2, max(3, int(T) - 1), 4): st.n(x, 4, 'C3', 38); st.n(x, 4, 'G3', 34)
    for j, p in enumerate(['C3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5']): hp.n(T + j * .08, 4, p, 72 - j * 2)
    for i, nm in enumerate(('G5', 'C6', 'E6', 'G6')): gl.n(T + .25 + i * .25, 2, nm, 64)
    for p in chord('C', 3) + chord('C', 4): st.n(T, 4.5, p, 62)
    dr.n(T, 2, DR['tri'], 54)
    s.length = n
    return s


def cue_grownups(sec):
    s = Song(76); n = bars_for(sec, 76) * 4
    gt = s.track(P['nylon'], vol=82, rev=70, pan=44); st = s.track(P['slowstr'], vol=62, rev=90)
    fl = s.track(P['flute'], vol=56, rev=85, pan=76)
    arp(gt, THEME_CH, 0, n, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=56, span=2)
    pad(st, THEME_CH, 0, n, octave=3, vel=44)
    b = 16
    while b < n - 1: b = fl.mel(b, THEME_A, 52) + 16
    return s


def cue_outro(sec):
    s = Song(80); n = 16
    gt = s.track(P['nylon'], vol=88, rev=70, pan=44); fl = s.track(P['flute'], vol=72, rev=85, pan=76)
    st = s.track(P['slowstr'], vol=66, rev=90); gl = s.track(P['glock'], vol=56, rev=85, pan=80)
    prog = [('G', 4), ('D', 2), ('Em', 2), ('C', 2), ('D', 2), ('G', 4)]
    arp(gt, prog, 0, 12, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=60, span=2)
    pad(st, prog, 0, 12, octave=3, vel=50)
    fl.mel(0, 'G4:1 B4:1 D5:1 G5:1 | F#5:1 E5:1 D5:1 B4:1 | C5:1 B4:1 A4:1 F#4:1 | G4:4', 66)
    ending(gt, 12, 'G', 3, 64, 4); ending(st, 12, 'G', 3, 56, 4)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(12 + i * .25, 3, nm, 54)
    s.length = n
    return s


# ───────── fun-pass cues (January 2027) ─────────
def cue_standoff(sec):
    """the coin spins on the counter: a dusty western standoff (slow twang, low tremolo pedal, a ticking rim)"""
    s = Song(66); n = bars_for(sec, 66) * 4
    gt = s.track(P['steel'], vol=84, pan=40, rev=75); st = s.track(P['tremolo'], vol=70, rev=80)
    dr = s.track(0, drum=True, vol=58)
    for b in range(0, n, 4):
        st.n(b, 4, 'E2', 62); st.n(b, 4, 'B2', 54)
        gt.n(b, 1.5, 'E3', 80); gt.n(b + 1.5, .5, 'G3', 66); gt.n(b + 2, 2, 'B2', 72)
        for x in (0, 1, 2, 3): dr.n(b + x, .2, DR['rim'], 50 + (12 if x == 0 else 0))
    return s


def cue_pitch(sec):
    """Felix's escalating sales pitch: his clarinet theme, bouncier, climbing a step each time"""
    s = Song(126, swing=.12); n = bars_for(sec, 126) * 4
    cl = s.track(P['clarinet'], vol=100, pan=74, rev=45); bs = s.track(P['tuba'], vol=92, pan=56, rev=25)
    dr = s.track(0, drum=True, vol=70)
    bass(bs, FELIX_CH, 0, n, 'oompah', octave=2, vel=92)
    grid(dr, 0, n, {'snare': [1, 3], 'hat': [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], 'kick': [0, 2]}, 64)
    b = 0
    while b < n - 1: b = cl.mel(b, FELIX_MEL, 98)
    return s


def cue_mystery(sec):
    """the twist: Hazel squints at the brand on the stick; detective pizzicato on tiptoe, then a question"""
    s = Song(84); n = bars_for(sec, 84) * 4
    pz = s.track(P['pizz'], vol=92, rev=50); cel = s.track(P['celesta'], vol=66, rev=75, pan=78)
    cb = s.track(P['cello'], vol=70, rev=60)
    walk = ['A2', 'C3', 'E3', 'G#3', 'A3', 'G#3', 'E3', 'C3']
    for b in range(n * 2):
        pz.n(b * .5, .3, walk[b % 8], 70 + (10 if b % 4 == 0 else 0))
    for b in range(0, n, 8):
        cel.mel(b, 'E6:1 R:1 D#6:1 R:1 | E6:.5 F6:.5 G#6:1 R:2', 62)
    cb.n(max(0, n - 4), 4, 'E2', 70)
    return s


def cue_joy(sec):
    """the homemade swing: the Little Oak theme at a bright, bouncy folk trot (banjo, fiddle, claps)"""
    s = Song(116); n = bars_for(sec, 116) * 4
    banjo = s.track(P['banjo'], vol=90, pan=44, rev=35); fid = s.track(P['fiddle'], vol=92, pan=84, rev=55)
    gt = s.track(P['steel'], vol=76, pan=56, rev=40); bs = s.track(P['abass'], vol=96, rev=25)
    dr = s.track(0, drum=True, vol=80); gl = s.track(P['glock'], vol=62, rev=70, pan=70)
    arp(banjo, THEME_CH, 0, n, pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=66, span=1.2)
    strum(gt, THEME_CH, 0, n, octave=3, vel=62)
    bass(bs, THEME_CH, 0, n, 'oompah', vel=88)
    grid(dr, 0, n, {'kick': [0, 2], 'clap': [1, 3], 'tamb': [.5, 1.5, 2.5, 3.5]}, 74)
    b = 0
    while b < n - 1: b = fid.mel(b, THEME_A, 86)
    for k in range(0, n, 8): gl.n(k, 2, 'D6', 50)
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)
    return [
        ('chase', cue_chase, 0.0, S('c03') + .35, -14, 0, .5, True),                 # the crash; stops dead as the barrel wobbles
        ('fenton1', cue_fenton, S('c06') - .2, S('c10') + .05, -16, .4, .15, True),
        ('standoff', cue_standoff, S('c10') + .9, S('c14'), -19, .3, .2, True),
        ('tiptoe', cue_tiptoe, S('c14') + .9, S('c17'), -22, .6, .4, True),
        ('sting', cue_sting, S('c17'), S('c17') + 3.2, -10, 0, .6, False),
        ('title', cue_title, S('t00'), E('t01') + 1.0, -9, 0, 1.0, False),
        ('morning', cue_morning, S('a00') - .5, S('a25') - .2, -21, 1.5, 1.2, True),
        ('fenton2', lambda sec: cue_fenton(sec, soft=True), S('a25') - .3, S('s00') - .3, -22, 1.0, 1.2, True),
        ('lab', cue_lab, S('s00') - .4, S('r00') - .2, -21, .4, 1.4, True),
        ('wonder', cue_wonder, S('r00') - .2, S('r07') + 1.2, -18, 1.5, 1.6, True),
        ('jerusalem', cue_jerusalem, S('r07') + .4, S('r11') + .8, -17, 1.6, 1.6, True),
        ('verses', cue_verses, S('r11') - .2, E('r15') + 1.2, -18, 1.5, 1.4, True),
        ('fenton3', cue_fenton, S('b00') - .4, S('b04'), -20, .8, .3, True),
        ('magpies', cue_magpies, S('b04') - .1, S('b08') + .2, -19, .2, .6, True),
        ('torn', cue_torn, S('b08') + .2, S('b14') + .3, -20, 1.0, .8, True),
        ('resolve', cue_resolve, S('b14') + .2, S('b15') + .2, -20, .8, .4, True),
        ('pitch', cue_pitch, S('b15') + .1, S('b15f') + .1, -19, .2, .15, True),       # Felix's kazoo song plays alone
        ('mystery', cue_mystery, S('b17a') + .1, S('b17f') + .3, -20, .3, .6, True),
        ('exit', cue_exit, S('b18') - .3, E('b19b') + .3, -18, .2, .6, True),
        ('heart', cue_heart, S('b20') + .2, S('b25c') + .2, -21, 1.4, 1.0, True),
        ('joy', cue_joy, S('b25c') + .1, S('b25k') - .3, -17, .4, .3, True),           # stops for Grandpa's late "Ho. Ho. Ho."
        ('heart2', cue_heart, S('b26') - .5, S('b27') + .4, -22, 1.2, 1.6, True),
        ('prayer', cue_prayer, S('b27') - .3, S('b29') + .2, -24, 1.6, 1.2, True),
        ('pipsong', cue_pipsong, S('b29') - .3, S('o00') - .3, -20, .6, 1.4, True),
        ('owl', cue_owl, S('o00'), S('o08') + .3, -24, .5, 1.6, True),
        ('sprouts', cue_musicbox, S('o08') + .2, S('k00') - .1, -23, 1.2, 1.0, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .2, -17, 0, 1.2, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.2, True),
        ('song', cue_song, S('m00'), E('m00') + 1.5, -11, 0, 1.0, False),
        ('shop', cue_shop, S('e00'), S('e04') + .2, -22, .4, .6, True),
        ('question', cue_question, S('e04') + 2.3, S('e05') + .3, -14, 0, .4, False),
        ('teaser', lambda sec: cue_teaser(sec, S('n03') - S('e05') - .1), S('e05') + .1, E('n03') + .2, -14, .2, .8, True),
        ('grownups', cue_grownups, S('e06') - .6, S('x00') + .3, -22, 1.8, 1.0, True),
        ('sneak', cue_tiptoe, S('x00') + .1, S('x02') + .3, -20, .3, .5, True),
        ('swinghum', cue_musicbox, S('x02') + .2, S('x04') + .12, -24, .8, .05, True),  # cuts off at the freeze
        ('outro', cue_outro, S('z00') - .1, tl['total'], -15, .5, 1.2, False),
    ]


def render(song, mid, wav):
    song.write(mid)
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.7', '-r', str(SR), '-F', wav, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main():
    ep = sys.argv[1] if len(sys.argv) > 1 else 'ep001'
    root = os.path.join(os.path.dirname(__file__), '..', 'build', ep)
    tl = json.load(open(os.path.join(root, 'timeline.json')))
    out = os.path.join(root, 'music'); os.makedirs(out, exist_ok=True)
    only = set(sys.argv[2:])
    cues = []
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from tts import episode_module
    score = episode_module(ep, 'score')            # EP002 on: the episode's own cues and placement
    for name, fn, a, b, g, fi, fo, duck in (score.plan(tl) if score else plan(tl)):
        wav = os.path.join(out, name + '.wav')
        if not only or name in only:
            render(fn(b - a), os.path.join(out, name + '.mid'), wav)
        cues.append(dict(name=name, file=wav, start=round(a, 3), end=round(b, 3), gain=g, fade_in=fi, fade_out=fo, duck=duck))
        print(f'{name:10s} {a:7.2f} -> {b:7.2f} ({b - a:5.1f}s)')
    json.dump(cues, open(os.path.join(root, 'cues.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
