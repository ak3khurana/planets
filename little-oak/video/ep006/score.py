"""Original score for EP006 "Opportunity Cost: The Hidden Price Tag", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Shared cues come from lib/music.py (the series sound: title, Felix's clarinet, morning,
lab, wonder, verses, torn, heart, prayer, owl, challenge, recap, question, grown-ups, outro); the new ones are
written for this story. The ghost tag has its own instrument, a soft theremin: one sustained note steered by pitch
bends, so it glides and wobbles like the real thing (silly and friendly, never scary).

  bassoon     the empty pouch: a single comic bassoon note that droops (and again, exactly, in Act Two)
  rewind      "let me back up": a xylophone and harp run spooling backwards, faster and faster, to THIS MORNING
  reveal      the town square bustles; then the velvet comes off: a glittery brass TA-DA for the Get Rich Quick Kit
  felix1      Felix's clarinet (shared) under the pitch
  hint        "Is the price on the tag the REAL price?": harp, celesta and a whisper of theremin
  title       the series title (shared)
  jewels      Felix lays out the kit like a jeweller: his theme on vibes and harp, velvet-soft
  idea        Benny's blueprint: a bouncy marimba inventor's tune in D with a light-bulb ding
  felix2      Felix scoffs at "ten" (shared clarinet)
  dream       the GOLDEN Squeeze-o-Matic: harp glissando, celesta, heavenly oohs (a little too grand)
  torn        five hundred or ten: the shared "torn" celesta and music box
  memory      the two memory inserts: the series theme on piano and flute (shared cue_heart)
  moss        Grandpa is simply there (shared morning theme)
  zip         Sammy zips off for a sheet: a pizzicato run up into the lab
  labintro    the Seed Lab opens: marimba and glock, with the theremin's first "woo-oo"
  lab1..3     the plucky experiment theme (shared) with a theremin twist now and then
  ghost       the lights dim and the ghost tag rises: tiptoe pizzicato, hushed tremolo, the theremin sings "Ooooo"
  define      opportunity cost: warm strings, harp and flute (shared cue_verses)
  ghost2      the second ghost tag: a short theremin sting
  secret      Grandpa looks at Hazel a moment too long: a low clarinet and a minor celesta (Hazel's buried coins)
  segue       "Let's count the rings": strings and harp lead into the Ring Window
  ring        the Ring Window leitmotif (shared cue_wonder: cello and harp)
  palace      the palace by the Nile in gold and lapis: harp, nylon "oud", frame drum, a Hijaz-mode flute
  brick       the brickyard in dusty ochre: a heavy cello ostinato, slow frame drum, an oboe lament
  hebrews     the Scripture: hushed strings, harp and a noble horn
  walkaway    the golden cup set down; the footprints lead out: one harp note, then a horn theme of hope that rises
  verse       the memory verse glows: the flute plays the song's "Choose you this day" over harp and strings
  virtue      Virtue Spotlight sting (D major glock, harp, strings)
  felix3      Felix's clarinet (shared), cut dead at "Name one."
  caught      "...Me.": a bassoon "uh-oh" and tiptoeing pizzicato as Felix sweats
  stand       "I'll take the stand": warm brass and strings, resolved
  felix4      Felix's last pitch and huffy exit (shared clarinet)
  shopping    the shopping montage: pizzicato and xylophone, one bright note per coin spent
  bassoon2    the empty pouch again (the same droop as the cold open)
  build       the building montage: the series theme on upbeat banjo and fiddle, a TA-DA for opening day
  wilt        nobody comes (after four seconds of real silence): a lonely clarinet, then warm strings for Hazel
  firstcup    Mrs. Turnip's cup: soft piano, harp and flute, gentle as a first customer
  earned      "I EARNED it!": strings swell into a brass and glockenspiel burst
  flip        the coin flip: a xylophone run up, a wobbling tremolo, a pizzicato catch
  secret2     Hazel glances at the willow (her motif again)
  sure        "I looked at both price tags": shared cue_heart
  prayer      Benny's prayer (shared organ and strings)
  owl         the Owl's pizzicato thinking theme (shared)
  bees        the waggle dance: a buzzy xylophone zig-zag that stops dead when the book falls
  challenge   the challenge fanfare (shared)
  recap       the Seed Recap (shared)
  anthem      the memory-verse song accompaniment (4/4, D major, 96 BPM; built from songdefs.py)
  evening     Sammy's soft "la la" at the stand: nylon guitar on the song's chords, then piano for Mrs. Turnip
  question    "Why would anybody want THAT?" (shared bassoon question)
  teaser      NEXT TIME bed for Episode 7 (The Three Jars): a bright pizzicato walk, Felix's sly clarinet lick,
              a question, then a warm G major chord on the title
  grownups    the grown-ups' moment (shared)
  outro       the end (shared)

Fun pass (January 2027):
  tug / tug2 / tug3   the two Bennys: a heave-ho see-saw of tuba and trombone, timpani and a snare roll climbing a
                      semitone a bar; it opens the episode on frame one and stops dead on the SPROING (and on the
                      BOING when the two Bennys find they share one pouch)
  exitslow    Felix's Fast EXIT at a snail's pace: the getaway galop crawling on tuba and bassoon, one weary hop a
              beat, cut dead before "...This is the QUICK part."
  pitch       the twist: Felix boings back with his FREE offer (shared cue_pitch, his bouncy clarinet)
  ghost3      the biggest ghost tag rises over the free kit (this episode's ghost cue again)
  free / free2  "Free costs the most of all" and Hazel's "For once, I'm really not." (shared cue_heart); the music
              is out for Felix's "pebble with a FACE... I mean, a seed."
  joy1, joy2  the two joyful-laughter moments (shared cue_joy, the bright folk trot)
  exitfast    "NOW it's quick!": the same getaway galop at full speed (shared cue_exit)
  magpies     the tag: Glitz and Glam find the kit (shared cue_magpies)
  swap        the magpies trade the kit back and forth: a xylophone figure that speeds up into a blur, then stops dead
  bassoon3    the third moth: the empty-pouch bassoon droop, once more
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
import mido  # noqa: E402
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, bars_for,  # noqa: E402
                   THEME_A, THEME_CH, FELIX_MEL, FELIX_CH,
                   cue_fenton, cue_title, cue_morning, cue_lab, cue_wonder, cue_verses, cue_torn, cue_heart,
                   cue_prayer, cue_owl, cue_challenge, cue_recap, cue_question, cue_grownups, cue_outro,
                   cue_exit, cue_joy, cue_magpies, cue_pitch)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep006_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def beats(sec, bpm): return int(math.ceil(sec * bpm / 60))


# ───────── a Song that can bend pitch (the theremin, the drooping bassoon) ─────────
class TSong(Song):
    """Song plus pitch-bend curves per channel (bend range set to +-12 semitones with RPN 0)."""

    def __init__(self, bpm, swing=0.0):
        super().__init__(bpm, swing); self.bends = {}

    def write(self, path):
        mf = mido.MidiFile(type=1, ticks_per_beat=480)
        meta = mido.MidiTrack(); mf.tracks.append(meta)
        meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm), time=0))
        end = max([b + d for t in self.tracks for b, d, _, _ in t.notes] + [self.length]) + 4
        for t in self.tracks:
            tr = mido.MidiTrack(); mf.tracks.append(tr)
            ev = [(0, 0, mido.Message('control_change', channel=t.ch, control=c, value=v)) for c, v in ((7, t.vol), (10, t.pan), (91, t.rev), (93, t.cho))]
            if not t.drum:
                ev.append((0, 1, mido.Message('program_change', channel=t.ch, program=t.prog)))
                if t.ch in self.bends:
                    for c, v in ((101, 0), (100, 0), (6, 12), (38, 0)):
                        ev.append((0, 1, mido.Message('control_change', channel=t.ch, control=c, value=v)))
                    for b, val in self.bends[t.ch]:
                        ev.append((int(b * 480), 2, mido.Message('pitchwheel', channel=t.ch, pitch=int(max(-8192, min(8191, val))))))
            for b, d, p, v in t.notes:
                ev.append((int(b * 480), 3, mido.Message('note_on', channel=t.ch, note=p, velocity=v)))
                ev.append((int((b + d) * 480), 2, mido.Message('note_off', channel=t.ch, note=p, velocity=0)))
            ev.append((int(end * 480), 4, mido.MetaMessage('end_of_track')))
            ev.sort(key=lambda e: (e[0], e[1])); last = 0
            for tick, _, m in ev:
                m.time = tick - last; last = tick; tr.append(m)
        mf.save(path)


def theremin(s, tr, start, phrase, vel=70, glide=.3, vib=.32, vib_hz=5.3):
    """One continuous note steered by pitch bends: phrase [(note, beats)], gliding between notes, with a vibrato
    that blooms on each note (vib in semitones). Range of a phrase: within an octave either side of its centre."""
    ps = [midi(n) for n, _ in phrase]; total = sum(d for _, d in phrase)
    c = round((max(ps) + min(ps)) / 2)
    tr.n(start, total, c, vel)
    pts = s.bends.setdefault(tr.ch, [])
    step = 1 / 24; cyc = vib_hz * 60 / s.bpm
    b0 = 0.0; prev = ps[0]
    for (n, d), p in zip(phrase, ps):
        x = 0.0
        while x < d - 1e-9:
            g = min(1.0, x / glide) if glide > 0 else 1.0
            g = .5 - .5 * math.cos(math.pi * g)
            semis = prev + (p - prev) * g - c + vib * min(1.0, x / .6) * math.sin(2 * math.pi * cyc * (b0 + x))
            pts.append((start + b0 + x, semis / 12 * 8191)); x += step
        b0 += d; prev = p
    pts.append((start + total + .05, 0))


# ───────── cold open ─────────
def cue_bassoon(sec):
    """The empty pouch: one low comic bassoon note that droops a semitone as it dies away, over a soft pizzicato."""
    s = TSong(80); bn = s.track(P['bassoon'], vol=112, rev=45, pan=58); pz = s.track(P['pizz'], vol=80, rev=40)
    bn.n(0, 1.8, 'G2', 104); pz.n(0, .5, 'G2', 70)
    s.bends[bn.ch] = [(x / 24, -max(0, (x / 24 - .8)) / 1.0 * 1 / 12 * 8191) for x in range(0, 44)] + [(2.0, 0)]
    s.length = beats(sec, 80)
    return s


def cue_rewind(sec):
    """'Let me back up': a run spooling backwards, faster and faster, landing on a bright THIS MORNING chime."""
    bpm = 120; s = Song(bpm); n = beats(sec, bpm)
    xy = s.track(P['xylo'], vol=84, rev=50, pan=78); hp = s.track(P['harp'], vol=78, rev=70, pan=34)
    vb = s.track(P['vibes'], vol=60, rev=70); tm = s.track(P['timp'], vol=80, rev=50); gl = s.track(P['glock'], vol=74, rev=75)
    scale = [midi(x) for x in ('D7', 'C#7', 'B6', 'A6', 'G6', 'F#6', 'E6', 'D6', 'C#6', 'B5', 'A5', 'G5', 'F#5', 'E5', 'D5')]
    b = 0.0; k = 0; land = n - 2.0
    while b < land - .1:
        d = max(.0625, .25 - .19 * b / land)                   # each note shorter: the spool speeds up
        xy.n(b, d * 1.5, scale[k % len(scale)], 70 + 20 * b / land); k += 1; b += d
    for j in range(int(land * 2)): hp.n(land - j * .5, .6, midi('D6') - (j * 3) % 24, 48)
    for j in range(int(land * 4)): tm.n(j * .25, .25, 'A1', 30 + int(60 * j / (land * 4)))
    for p in voicing('D7', midi('F#4')): vb.n(0, land, p, 40)
    for i, nm in enumerate(('A5', 'D6', 'F#6', 'A6')): gl.n(land + i * .12, 2, nm, 70)     # THIS MORNING
    s.length = n
    return s


def cue_reveal(sec, hit):
    """The square bustles in the morning (pizzicato, guitar, flute); at `hit` seconds the velvet comes off:
    a glittery brass TA-DA, cymbal, harp sweep, glockenspiel, held under Felix's arrival."""
    bpm = 112; s = Song(bpm); n = beats(sec, bpm) + 2; H = round(hit * bpm / 60 * 2) / 2
    gt = s.track(P['nylon'], vol=80, rev=55, pan=40); fl = s.track(P['flute'], vol=70, rev=70, pan=78)
    pz = s.track(P['pizz'], vol=78, rev=40); br = s.track(P['brass'], vol=104, rev=65)
    tp = s.track(P['trumpet'], vol=96, rev=60, pan=60); hp = s.track(P['harp'], vol=80, rev=80, pan=30)
    gl = s.track(P['glock'], vol=80, rev=80, pan=86); dr = s.track(0, drum=True, vol=84)
    prog = [('D', 4), ('G', 2), ('A', 2)]
    arp(gt, prog, 0, H, pat=(0, 2, 1, 2), sub=.5, octave=3, vel=58, span=1.5)
    bass(pz, prog, 0, H, 'oompah', octave=2, vel=66)
    grid(dr, 0, H, {'shaker': [.5, 1.5, 2.5, 3.5]}, 46)
    fl.mel(0, 'F#5:.5 A5:.5 D6:1 C#6:.5 B5:.5 A5:1 | G5:.5 B5:.5 A5:2', 60)
    for k in range(8): dr.n(H - 1 + k * .125, .1, DR['snare'], 50 + k * 6)              # a drum roll into the reveal
    tp.mel(H, 'D5:.33 F#5:.33 A5:.34 D6:2.5', 104)
    for p in voicing('D', midi('A3')) + [midi('D3'), midi('D5')]: br.n(H + 1, max(1, n - H - 1), p, 92)
    dr.n(H + 1, 2, DR['crash'], 108); dr.n(H + 1, 1, DR['kick'], 100)
    for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): hp.n(H + 1 + j * .06, 3, p, 66)
    for j in range(10): gl.n(H + 1.2 + j * .17, 1.2, midi(['D6', 'F#6', 'A6', 'D7'][j % 4]), 60 - j * 2)
    s.length = n
    return s


def cue_hint(sec, kind='tag'):
    """Something hidden: a low harp note and two celesta notes; 'tag' adds a whisper of theremin (the ghost tag to
    come); 'hazel' is Hazel's buried-coins motif, a low clarinet under a minor third."""
    bpm = 72; s = TSong(bpm); n = beats(sec, bpm) + 1
    hp = s.track(P['harp'], vol=78, rev=90, pan=36); ce = s.track(P['celesta'], vol=70, rev=92, pan=74)
    st = s.track(P['slowstr'], vol=56, rev=95)
    if kind == 'tag':
        th = s.track(78, vol=60, rev=90, pan=60)
        hp.n(0, 3, 'D2', 60); ce.n(.5, 2, 'A5', 50); ce.n(1.5, 2, 'F5', 46)
        for p in (midi('D3'), midi('A3'), midi('F4')): st.n(0, n, p, 40)
        theremin(s, th, 1.2, [('A5', .8), ('D6', 1.2), ('C#6', 1.5)], vel=44, glide=.45)
    else:
        cl = s.track(P['clarinet'], vol=70, rev=85, pan=40)
        cl.n(0, max(2, n - .5), 'A2', 50); ce.n(.3, 2, 'C6', 46); ce.n(1.1, 2.5, 'A5', 42)
        for p in (midi('A3'), midi('C4'), midi('E4')): st.n(0, n, p, 34)
    s.length = n
    return s


# ───────── act one ─────────
def cue_jewels(sec):
    """Felix lays out the kit like a jeweller: his theme on vibes over pizzicato and brushes, a harp glissando
    every two bars, all velvet-soft."""
    s = Song(100, swing=.14); n = bars_for(sec, 100) * 4
    vb = s.track(P['vibes'], vol=84, rev=70, pan=62); cl = s.track(P['clarinet'], vol=70, rev=60, pan=74)
    bs = s.track(P['pizz'], vol=88, rev=35); hp = s.track(P['harp'], vol=70, rev=85, pan=30)
    dr = s.track(0, drum=True, vol=54)
    bass(bs, FELIX_CH, 0, n, 'walk', octave=2, vel=84)
    grid(dr, 0, n, {'brush': [1, 3], 'ride': [0, 1.5, 2, 3.5]}, 52)
    for b in range(0, n, 8):
        for j, p in enumerate(['A3', 'C4', 'E4', 'A4', 'C5', 'E5', 'A5']): hp.n(b + j * .07, 2, p, 46)
    b = 0; k = 0
    while b < n - 1:
        b = (vb if k % 2 == 0 else cl).mel(b, FELIX_MEL, 66 if k % 2 == 0 else 56, oct_shift=1 if k % 2 == 0 else 0); k += 1
    return s


def cue_idea(sec):
    """Benny's blueprint: a light-bulb ding, then a bouncy inventor's tune in D: marimba ostinato, oom-pah pizzicato,
    woodblock, and a whistled melody that climbs like a plan coming together."""
    bpm = 108; s = Song(bpm); n = bars_for(sec, bpm) * 4
    mb = s.track(P['marimba'], vol=82, rev=45, pan=36); pz = s.track(P['pizz'], vol=84, rev=35)
    fl = s.track(P['flute'], vol=70, rev=65, pan=80); gl = s.track(P['glock'], vol=74, rev=75, pan=86)
    dr = s.track(0, drum=True, vol=54)
    prog = [('D', 4), ('G', 4), ('A', 4), ('D', 4), ('Bm', 4), ('G', 4), ('E7', 4), ('A7', 4)]
    for i, nm in enumerate(('D6', 'A6')): gl.n(1 + i * .25, 1.5, nm, 70)             # the light bulb
    arp(mb, prog, 4, n - 4, pat=(0, 2, 1, 2), sub=.5, octave=4, vel=56, span=1)
    bass(pz, prog, 4, n - 4, 'oompah', octave=2, vel=74)
    grid(dr, 4, n - 4, {'wbhi': [1, 3], 'wblo': [1.5, 3.5]}, 46)
    tune = ('A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 B4:1 | D5:.5 G5:.5 B5:1 A5:2 | A4:.5 C#5:.5 E5:1 G5:.5 F#5:.5 E5:1 | F#5:1 A5:1 D5:2 | '
            'B4:.5 D5:.5 F#5:1 E5:.5 D5:.5 C#5:1 | B4:.5 D5:.5 G5:1 F#5:2 | E5:.5 G#5:.5 B5:1 A5:.5 G#5:.5 E5:1 | C#5:1 E5:1 A5:2')
    b = 4
    while b < n - 1: b = fl.mel(b, tune, 62)
    return s


def cue_dream(sec):
    """The golden Squeeze-o-Matic: a harp glissando up, celesta twinkles, heavenly oohs on a D major 7th, warm strings:
    a little too grand for a lemon squeezer."""
    bpm = 72; s = Song(bpm); n = bars_for(sec, bpm) * 4
    hp = s.track(P['harp'], vol=86, rev=90, pan=36); ce = s.track(P['celesta'], vol=74, rev=92, pan=74)
    oo = s.track(P['choir'], vol=64, rev=96, cho=40); st = s.track(P['slowstr'], vol=70, rev=95)
    gl = s.track(P['glock'], vol=60, rev=90, pan=88); dr = s.track(0, drum=True, vol=50, rev=80)
    for j, p in enumerate(['D3', 'F#3', 'A3', 'C#4', 'D4', 'F#4', 'A4', 'C#5', 'D5', 'F#5', 'A5', 'C#6', 'D6']): hp.n(j * .09, 4, p, 60)
    prog = [('Dmaj7', 4), ('G', 4), ('Dmaj7', 4), ('A', 4)]
    pad(oo, prog, 0, n, octave=4, vel=48); pad(st, prog, 0, n, octave=3, vel=50)
    b = 1.5
    while b < n - 1: b = ce.mel(b, 'A5:1 F#5:.5 A5:.5 D6:2 | C#6:1 B5:.5 A5:.5 F#5:2', 52) + 2
    for x in range(0, n, 4): dr.n(x, 2, DR['tri'], 40)
    gl.n(max(1, n - 3), 3, 'D7', 44)
    return s


def cue_zip(sec):
    """Sammy zips off for a sheet and back: a pizzicato run up, a glockenspiel ding, a whistle swoop into the lab."""
    bpm = 140; s = Song(bpm); n = beats(sec, bpm) + 1
    pz = s.track(P['pizz'], vol=88, rev=45); gl = s.track(P['glock'], vol=74, rev=75, pan=84)
    wh = s.track(P['flute'], vol=64, rev=70, pan=70)
    for k, p in enumerate(range(midi('D4'), midi('D6') + 1, 2)): pz.n(k * .25, .3, p, 64 + k * 2)
    gl.n(3.2, 2, 'D6', 70); gl.n(3.45, 2, 'A6', 60)
    wh.mel(n - 4, 'A5:.25 B5:.25 C#6:.25 D6:1.5', 56)
    s.length = n
    return s


# ───────── the seed lab ─────────
def cue_labintro(sec):
    """The Seed Lab opens: a marimba and glockenspiel flourish in F, woodblocks, then the theremin's first 'woo-oo'."""
    bpm = 112; s = TSong(bpm); n = beats(sec, bpm) + 1
    mb = s.track(P['marimba'], vol=88, rev=45, pan=34); gl = s.track(P['glock'], vol=78, rev=75, pan=86)
    pz = s.track(P['pizz'], vol=82, rev=40); th = s.track(78, vol=66, rev=90, pan=60); dr = s.track(0, drum=True, vol=60)
    mb.mel(0, 'F4:.25 A4:.25 C5:.25 F5:.25 A5:.5 C6:1', 80)
    for i, nm in enumerate(('F5', 'A5', 'C6', 'F6')): gl.n(.5 + i * .25, 1.5, nm, 66)
    for x, nm in ((0, 'F2'), (1, 'C3'), (2, 'F2')): pz.n(x, .4, nm, 72)
    grid(dr, 0, 3, {'wbhi': [0, 1, 2], 'wblo': [.5, 1.5]}, 56)
    theremin(s, th, 2.8, [('C5', .6), ('F5', 1.0), ('D5', .8), ('C5', .8)], vel=56, glide=.35)
    s.length = n
    return s


def cue_ghostlab(sec, spooky_every=16):
    """The shared plucky experiment theme with a theremin twist: every few bars the theremin floats a phrase above it."""
    s = cue_lab(sec); s.__class__ = TSong; s.bends = {}
    th = s.track(78, vol=54, rev=92, pan=66); n = bars_for(sec, 112) * 4
    for b in range(8, n - 4, spooky_every):
        theremin(s, th, b + 1, [('C5', 1), ('A5', 1.5), ('G5', 1), ('E5', .5)], vel=42, glide=.4)
    return s


def cue_ghost(sec):
    """The lights dim and the ghost tag rises: tiptoe pizzicato in D minor, hushed tremolo strings, celesta drops; the
    theremin answers the ghost's 'Ooooo' with its own wobbly phrase, then a soft, rueful chord as the tag turns."""
    bpm = 84; s = TSong(bpm); n = bars_for(sec, bpm) * 4
    pz = s.track(P['pizz'], vol=80, rev=55); tr_ = s.track(P['tremolo'], vol=60, rev=90)
    ce = s.track(P['celesta'], vol=66, rev=92, pan=76); th = s.track(78, vol=70, rev=92, pan=58)
    bn = s.track(P['bassoon'], vol=64, rev=70, pan=40); hp = s.track(P['harp'], vol=66, rev=90, pan=30)
    for b in range(0, n - 2):
        pz.n(b, .3, ['D3', 'A2', 'F3', 'A2'][b % 4], 56 + (b % 2) * 6)                # tip... toe...
    for p in (midi('D3'), midi('A3'), midi('F4')): tr_.n(0, n, p, 38)
    ce.mel(.5, 'A5:1 F5:1 D5:2', 46)
    theremin(s, th, 6.5, [('D5', 1), ('A5', 1.5), ('G5', .75), ('F5', .75), ('E5', 1), ('D5', 2)], vel=58, glide=.45)   # after the ghost's own "Ooooo"
    bn.mel(6.5, 'D2:2 A1:2 D2:2', 50)
    at = max(8, n - 6)                                                                   # the tag turns: a rueful Bb major 7
    for j, p in enumerate(['Bb2', 'F3', 'A3', 'D4', 'F4']): hp.n(at + j * .1, 4, p, 54)
    s.length = n
    return s


def cue_ghost2(sec):
    """The second ghost tag rises over the stand: a short theremin sting over a soft celesta chord."""
    bpm = 84; s = TSong(bpm); n = beats(sec, bpm) + 1
    th = s.track(78, vol=64, rev=92, pan=58); ce = s.track(P['celesta'], vol=60, rev=92, pan=76)
    st = s.track(P['tremolo'], vol=52, rev=92)
    for p in (midi('G3'), midi('D4'), midi('Bb4')): st.n(0, n, p, 34)
    ce.n(.2, 2, 'D6', 44); ce.n(.7, 2, 'Bb5', 40)
    theremin(s, th, .3, [('G5', .6), ('D6', 1.2), ('Bb5', 1.0), ('A5', .8)], vel=54, glide=.35)
    s.length = n
    return s


def cue_segue(sec):
    """'Let's count the rings': soft strings and harp in D that open out onto the A chord, into the Ring Window."""
    bpm = 66; s = Song(bpm); n = bars_for(sec, bpm) * 4
    st = s.track(P['slowstr'], vol=66, rev=95); hp = s.track(P['harp'], vol=70, rev=90, pan=34)
    prog = [('D', 4), ('Bm', 4), ('G', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=3, vel=44)
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=46, span=3)
    return s


# ───────── the ring window ─────────
def cue_palace(sec):
    """The palace by the Nile, gold and lapis: harp, a nylon 'oud', frame drum (doum and tek), finger cymbals,
    and a flute in the Hijaz mode on D (D Eb F# G A Bb C), with a glint of glockenspiel."""
    bpm = 84; s = Song(bpm); n = bars_for(sec, bpm) * 4
    hp = s.track(P['harp'], vol=80, rev=82, pan=36); gt = s.track(P['nylon'], vol=78, rev=60, pan=62)
    fl = s.track(P['flute'], vol=68, rev=85, pan=80); st = s.track(P['slowstr'], vol=58, rev=92)
    gl = s.track(P['glock'], vol=48, rev=90, pan=88); dr = s.track(0, drum=True, vol=58)
    prog = [('D', 4), ('Eb', 4), ('D', 4), ('Cm', 2), ('D', 2)]
    pad(st, prog, 0, n, octave=3, vel=44)
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, .5, 1.5, 2, 3, 3.5)):
            if x < d: gt.n(b + x, .4, tones[k % 3] + (12 if k > 2 else 0), 58)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 4, 2, 1), sub=.667, octave=3, vel=48, span=2.5)
    grid(dr, 0, n, {'tomlo': [0, 2.5], 'tomhi': [1, 1.5, 3], 'tri': [2]}, 50)
    b = 4
    while b < n - 1:
        b = fl.mel(b, 'D5:1 Eb5:.5 F#5:1.5 G5:1 | A5:1.5 G5:.5 F#5:1 Eb5:1 | F#5:1 G5:.5 F#5:.5 Eb5:1 D5:1 | C5:1 Eb5:1 D5:2', 58) + 4
    for x in range(6, n, 8): gl.n(x, 2, 'A6', 40)
    return s


def cue_brick(sec):
    """The brickyard, dusty ochre: a heavy cello ostinato like loads being carried, a slow frame drum, and an oboe
    lament in D minor over low strings."""
    bpm = 60; s = Song(bpm); n = bars_for(sec, bpm) * 4
    ce = s.track(P['cello'], vol=92, rev=70, pan=56); ob = s.track(P['oboe'], vol=76, rev=85, pan=74)
    st = s.track(P['slowstr'], vol=62, rev=92); dr = s.track(0, drum=True, vol=56, rev=60)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=3, vel=42)
    for b, c, d in expand(prog, n):
        r = root(c, 'C2')
        for x in range(int(d)): ce.n(b + x, .9, r if x % 2 == 0 else r + 7, 70 - (x % 2) * 10)
    grid(dr, 0, n, {'tomlo': [0, 2]}, 48)
    ob.mel(2, 'A4:2 F4:1 E4:1 | D4:3 E4:1 | F4:2 G4:1 A4:1 | E4:4 | A4:1.5 Bb4:.5 A4:1 G4:1 | F4:2 E4:2', 60)
    return s


def cue_hebrews(sec):
    """The Scripture: hushed strings, a rolling harp and a noble horn line, tender and steady."""
    bpm = 64; s = Song(bpm); n = bars_for(sec, bpm) * 4
    st = s.track(P['strings'], vol=76, rev=90); hn = s.track(P['horn'], vol=70, rev=85, pan=68)
    hp = s.track(P['harp'], vol=60, rev=88, pan=34)
    prog = [('Bm', 4), ('G', 4), ('D', 4), ('A', 4), ('G', 4), ('D', 4), ('Em', 2), ('A', 2), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=48)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.667, octave=3, vel=42, span=2)
    b = 4
    while b < n - 1: b = hn.mel(b, 'F#4:2 G4:1 A4:1 | B4:3 A4:1 | F#4:2 E4:1 D4:1 | E4:4 | D4:2 E4:1 F#4:1 | A4:3 G4:1 | F#4:2 E4:2 | D4:4', 60) + 4
    return s


def cue_walkaway(sec):
    """The golden cup set down: one harp note over a held high string chord; then, as the footprints lead out, a horn
    theme of hope rises over strings and harp (the choice points ahead), and settles gently."""
    bpm = 66; s = Song(bpm); n = bars_for(sec, bpm) * 4
    hp = s.track(P['harp'], vol=80, rev=92, pan=34); st = s.track(P['strings'], vol=74, rev=92)
    hn = s.track(P['horn'], vol=74, rev=88, pan=66); ce = s.track(P['celesta'], vol=52, rev=92, pan=80)
    hp.n(1.1, 4, 'D5', 62); hp.n(1.15, 4, 'A4', 50)                                  # the cup
    for p in (midi('A4'), midi('D5'), midi('F#5')): st.n(0, 3, p, 40)
    prog = [('D', 4), ('G', 4), ('Bm', 4), ('A', 4), ('G', 4), ('D', 4), ('Em', 2), ('A', 2), ('D', 4)]
    pad(st, prog, 3, n - 3, octave=3, vel=50)
    arp(hp, prog, 3, n - 3, pat=(0, 1, 2, 4, 2, 1), sub=.5, octave=3, vel=46, span=2.5)
    hn.mel(3, 'D4:2 F#4:1 A4:1 | B4:3 A4:1 | D5:2 C#5:1 B4:1 | A4:4 | G4:2 A4:1 B4:1 | A4:2 F#4:2 | E4:2 A4:2 | D4:4', 64)
    for x in range(8, n, 8): ce.n(x, 2, 'A6', 40)
    return s


def cue_verse(sec):
    """The memory verse glows: the flute plays the song's 'Choose you this day... whom ye will serve' over harp, strings
    and oohs in D (the song will feel like home when it arrives)."""
    bpm = 80; s = Song(bpm); n = bars_for(sec, bpm) * 4
    fl = s.track(P['flute'], vol=70, rev=88, pan=74); hp = s.track(P['harp'], vol=70, rev=88, pan=34)
    st = s.track(P['slowstr'], vol=62, rev=95); oo = s.track(P['oohs'], vol=52, rev=95)
    prog = [('D', 4), ('G', 2), ('A', 2), ('D', 4), ('G', 2), ('D', 2)]
    pad(st, prog, 0, n, octave=3, vel=44); pad(oo, prog, 0, n, octave=4, vel=36)
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=48, span=3)
    fl.mel(2, 'A4:1 A4:.5 B4:.5 D5:2 | B4:1 A4:.5 G4:.5 E4:2 | A4:1 A4:.5 B4:.5 D5:2 | B4:1 A4:.5 G4:.5 F#4:2', 56, oct_shift=1)
    return s


def cue_virtue(sec):
    s = Song(110); gl = s.track(P['glock'], vol=86, rev=70); st = s.track(P['strings'], vol=76, rev=80)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    for i, nm in enumerate(('D5', 'F#5', 'A5', 'D6')): gl.n(i * .5, 2.5, nm, 78)
    for p in chord('D', 4): st.n(0, 5, p, 64)
    for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): hp.n(j * .1, 4, p, 60)
    s.length = 6
    return s


# ───────── act two ─────────
def cue_caught(sec):
    """'...Me.': a bassoon 'uh-oh' slides down; then pizzicato tiptoes faster and faster as Felix sweats."""
    bpm = 100; s = Song(bpm); n = beats(sec, bpm) + 1
    bn = s.track(P['bassoon'], vol=100, rev=50, pan=56); pz = s.track(P['pizz'], vol=84, rev=45)
    bn.mel(0, 'A3:.5 G#3:.5 G3:.5 F#3:1.5', 86)
    b = 3.0; d = .5
    while b < n - .5:
        pz.n(b, .25, 'E3' if int(b * 4) % 2 else 'B2', 64 + int(10 * b / n)); b += d; d = max(.2, d * .9)
    s.length = n
    return s


def cue_stand(sec):
    """'I'll take the stand': warm strings and horn in D, steady and resolved, with a soft glockenspiel on the last chord."""
    bpm = 76; s = Song(bpm); n = bars_for(sec, bpm) * 4
    st = s.track(P['strings'], vol=80, rev=88); hn = s.track(P['horn'], vol=76, rev=85, pan=66)
    pz = s.track(P['pizz'], vol=70, rev=50); gl = s.track(P['glock'], vol=60, rev=85, pan=86)
    prog = [('D', 4), ('G', 4), ('A', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=52); bass(pz, prog, 0, n, 'root5', octave=2, vel=62)
    b = 0
    while b < n - 1: b = hn.mel(b, 'F#4:2 A4:2 | B4:2 A4:2 | G4:1 A4:1 B4:1 C#5:1 | D5:4', 64)
    gl.n(max(0, n - 4), 3, 'D6', 50); gl.n(max(0, n - 3.5), 3, 'A6', 44)
    return s


def cue_shopping(sec):
    """The shopping montage: oom-pah tuba, pizzicato and a xylophone that climbs a bright note for each coin spent."""
    bpm = 120; s = Song(bpm); n = bars_for(sec, bpm) * 4
    tu = s.track(P['tuba'], vol=84, rev=30); xy = s.track(P['xylo'], vol=80, rev=45, pan=80)
    pz = s.track(P['pizz'], vol=72, rev=40, pan=40); dr = s.track(0, drum=True, vol=54)
    prog = [('D', 4), ('A7', 4), ('D', 4), ('G', 2), ('A7', 2)]
    bass(tu, prog, 0, n, 'oompah', octave=2, vel=76)
    for b, c, d in expand(prog, n):
        for x in (1, 3):
            if x < d: [pz.n(b + x, .3, p, 52) for p in chord(c, 4)]
    grid(dr, 0, n, {'wbhi': [1, 3]}, 44)
    b = 0
    while b < n - 1: b = xy.mel(b, 'D5:.5 F#5:.5 A5:1 R:2 | E5:.5 G5:.5 C#6:1 R:2 | F#5:.5 A5:.5 D6:1 R:2 | B5:.5 G5:.5 E5:.5 C#5:.5 A4:2', 62)
    return s


def cue_build(sec, hit):
    """The building montage: the series theme on upbeat banjo, fiddle answering, oom-pah bass, woodblock 'hammers' on
    2 and 4; at `hit` seconds (opening day) a TA-DA on G with glockenspiel, held."""
    bpm = 132; s = Song(bpm); n = beats(sec, bpm) + 2; H = int(round(hit * bpm / 60))
    bj = s.track(P['banjo'], vol=92, rev=35, pan=42); fd = s.track(P['fiddle'], vol=84, rev=50, pan=84)
    gt = s.track(P['steel'], vol=72, rev=40, pan=58); bs = s.track(P['abass'], vol=92, rev=25)
    gl = s.track(P['glock'], vol=78, rev=75, pan=88); br = s.track(P['brass'], vol=96, rev=60)
    dr = s.track(0, drum=True, vol=74)
    strum(gt, THEME_CH, 0, H, octave=3, vel=56)
    bass(bs, THEME_CH, 0, H, 'oompah', vel=82)
    grid(dr, 0, H, {'kick': [0, 2], 'wbhi': [1, 3], 'shaker': [.5, 1.5, 2.5, 3.5]}, 60)
    b = 0; k = 0
    while b < H - 1:
        if k % 2 == 0: b = bj.mel(b, THEME_A, 84, legato=.6)
        else: b = fd.mel(b, THEME_A, 70)
        k += 1
    for j, p in enumerate(chord('G', 4) + [midi('G5'), midi('B5'), midi('D6')]): br.n(H, max(2, n - H), p, 92 - j * 2)
    dr.n(H, 2, DR['crash'], 104); dr.n(H, 1, DR['kick'], 96)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(H + .25 + i * .25, 2.5, nm, 66)
    s.length = n
    return s


def cue_wilt(sec):
    """Nobody comes: a lonely clarinet sags over soft strings; then the strings warm up for 'Good things take time to grow.'"""
    bpm = 66; s = Song(bpm); n = bars_for(sec, bpm) * 4
    cl = s.track(P['clarinet'], vol=72, rev=85, pan=40); st = s.track(P['slowstr'], vol=60, rev=95)
    hp = s.track(P['harp'], vol=56, rev=90, pan=70)
    prog = [('Em', 4), ('C', 4), ('G', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    cl.mel(0, 'B4:2 A4:1 G4:1 | E4:4', 54)
    arp(hp, prog, 8, max(0, n - 8), pat=(0, 1, 2, 1), sub=1, octave=3, vel=42, span=3)
    return s


def cue_firstcup(sec):
    """Mrs. Turnip's first cup: soft piano and harp in G, a flute singing the series theme, gentle as a first customer."""
    bpm = 80; s = Song(bpm); n = bars_for(sec, bpm) * 4
    pn = s.track(P['piano'], vol=80, rev=78, pan=52); hp = s.track(P['harp'], vol=60, rev=88, pan=30)
    fl = s.track(P['flute'], vol=62, rev=85, pan=78); st = s.track(P['slowstr'], vol=54, rev=92)
    arp(pn, THEME_CH, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=52, span=2)
    pad(st, THEME_CH, 0, n, octave=3, vel=40)
    b = 4
    while b < n - 1: b = fl.mel(b, THEME_A, 54) + 8
    return s


def cue_earned(sec):
    """'My first coin. I EARNED it!': strings swell; a brass and glockenspiel burst lands on the last word."""
    bpm = 100; s = Song(bpm); n = beats(sec, bpm) + 3; H = max(1, n - 4)
    st = s.track(P['tremolo'], vol=74, rev=85); br = s.track(P['brass'], vol=100, rev=65)
    gl = s.track(P['glock'], vol=80, rev=80, pan=86); tm = s.track(P['timp'], vol=84, rev=50); dr = s.track(0, drum=True, vol=80)
    for p in (midi('D4'), midi('F#4'), midi('A4')): st.n(0, H, p, 44)
    for k in range(int(H * 4)): tm.n(k * .25, .25, 'A1', 30 + int(50 * k / max(1, H * 4)))
    for p in voicing('D', midi('A3')) + [midi('D3'), midi('D5')]: br.n(H, 3, p, 96)
    dr.n(H, 2, DR['crash'], 100)
    for i, nm in enumerate(('D6', 'F#6', 'A6', 'D7')): gl.n(H + i * .12, 2, nm, 70)
    s.length = n
    return s


def cue_flip(sec):
    """The coin flip: a xylophone run up as it sails, a wobbling tremolo as it drifts toward the creek, a pizzicato and
    glockenspiel 'catch!' on the save (3.0 s in)."""
    bpm = 100; s = Song(bpm); n = beats(sec, bpm) + 2; C = 5.0
    xy = s.track(P['xylo'], vol=84, rev=50, pan=78); tr_ = s.track(P['tremolo'], vol=70, rev=80)
    pz = s.track(P['pizz'], vol=88, rev=40); gl = s.track(P['glock'], vol=78, rev=75, pan=86)
    for k, p in enumerate(range(midi('D5'), midi('D7') + 1, 2)): xy.n(k * .16, .3, p, 60 + k * 2)
    for k in range(8):                                                                    # the wobble
        for p in (midi('A4'), midi('C5') + (k % 2), midi('Eb5')): tr_.n(2 + k * .375, .375, p, 44 + k * 3)
    for p in (midi('D3'), midi('A3'), midi('D4')): pz.n(C, .4, p, 92)
    for i, nm in enumerate(('A5', 'D6')): gl.n(C + i * .15, 2, nm, 72)
    s.length = n
    return s


def cue_waggle(sec, stop):
    """The waggle dance: a buzzy, bouncy tune in F (bassoon oom-pah, pizzicato, a xylophone zig-zag that waggles up and
    back), blooming when the dance starts, stopping dead with a timpani thump when the book falls (`stop` seconds)."""
    bpm = 132; s = Song(bpm); n = beats(sec, bpm) + 2; X = int(stop * bpm / 60)
    bn = s.track(P['bassoon'], vol=84, rev=45, pan=40); pz = s.track(P['pizz'], vol=80, rev=40)
    xy = s.track(P['xylo'], vol=80, rev=45, pan=80); tm = s.track(P['timp'], vol=96, rev=50)
    dr = s.track(0, drum=True, vol=56)
    prog = [('F', 4), ('C7', 4), ('F', 4), ('Bb', 2), ('C7', 2)]
    bass(bn, prog, 0, X, 'oompah', octave=2, vel=70)
    for b, c, d in expand(prog, X):
        for x in (1, 3):
            if x < d: [pz.n(b + x, .25, p, 50) for p in chord(c, 4)]
    grid(dr, 0, X, {'shaker': [.5, 1.5, 2.5, 3.5]}, 46)
    b = 0
    while b < X - 2:
        b = xy.mel(b, 'F5:.25 G5:.25 F5:.25 E5:.25 F5:.5 A5:.5 C6:.5 A5:.5 | G5:.25 A5:.25 G5:.25 F#5:.25 G5:.5 Bb5:.5 C6:1 | '
                      'A5:.25 Bb5:.25 A5:.25 G#5:.25 A5:.5 C6:.5 F6:.5 C6:.5 | D6:.5 Bb5:.5 G5:.5 E5:.5 F5:1 R:1', 60)
    tm.n(X, 1.5, 'F2', 110); dr.n(X, 1, DR['kick'], 100)
    s.length = n
    return s


# ───────── memory verse anthem ─────────
def cue_anthem(sec):
    """The Joshua 24:15 anthem (D major, 4/4, 96 BPM; the voices are built by songs.py from songdefs.py).
    Intro: the stomp-stomp-clap groove with a strummed guitar. First pass (Sammy leads): guitar, a light kick and
    shaker, and the big stomps and claps in the gaps, with a brass 'ba-da' fill leading on. Second pass (everyone):
    bass and brass stabs join. The hymn line: organ, strings and choir oohs swell, brass holds broad chords, a
    timpani roll into 'LORD', held over a plagal G-to-D 'amen'. Tag 1 (Sammy alone) thins to guitar and bass; tag 2
    brings everyone back, banjo rolls and all; the button is a last stomp, stomp, CLAP on a full D chord."""
    s = Song(SD.SONG_BPM); O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS; CH = SD.SONG_CHORDS
    gt = s.track(P['steel'], vol=84, rev=45, pan=40); bs = s.track(P['abass'], vol=92, rev=25)
    br = s.track(P['brass'], vol=88, rev=65, pan=60); og = s.track(P['organ'], vol=70, rev=90)
    st = s.track(P['strings'], vol=76, rev=90, pan=74); oo = s.track(P['oohs'], vol=58, rev=95, cho=40)
    bj = s.track(P['banjo'], vol=74, rev=35, pan=84); gl = s.track(P['glock'], vol=60, rev=85, pan=88)
    vb = s.track(P['vibes'], vol=58, rev=80, pan=50); tm = s.track(P['timp'], vol=90, rev=55)
    dr = s.track(0, drum=True, vol=92, rev=35)
    spans = expand(CH, n)

    def in_range(b0, a, b): return a <= b0 < b

    def stomp(b, v=120): dr.n(b, .5, DR['kick'], v); dr.n(b, .5, 41, v - 10); dr.n(b + .01, .3, DR['tomlo'], v - 30)

    def clap(b, v=118): dr.n(b, .3, DR['clap'], v); dr.n(b + .018, .3, DR['clap'], v - 18); dr.n(b + .035, .3, DR['clap'], v - 30)

    # intro: stomp, stomp, clap (rest) x2, guitar strums in
    for bar in (0, 4): stomp(bar, 104); stomp(bar + 1, 104); clap(bar + 2, 100)
    # the scripted stomps and claps, big and clear in the gaps
    for b in SD.STOMPS: stomp(b)
    for b in SD.CLAPS: clap(b)
    # guitar: strums the whole song (lighter under Sammy's solos)
    for b0, c, d in spans:
        if b0 >= END: break
        solo = in_range(b0, O, O + 16) or in_range(b0, O + 48, O + 56)
        tones = [root(c, 'E2')] + voicing(c, midi('D3')) + [voicing(c, midi('D3'))[0] + 12]
        for x, dd in ((0, 1), (1, .5), (1.5, .5), (2, 1), (3, .5), (3.5, .5)):
            if x >= d - 1e-6: continue
            up = (x % 1) > 1e-6
            for j, p in enumerate(tones[::-1] if up else tones): gt.n(b0 + x + j * .02, dd * .9, p, (54 if solo else 62) - (10 if up else 0) - j * 2)
    # pulse: a light kick on 1 and 3 and a shaker under the singing (not under the stomp/clap gaps' first two beats)
    gaps = set(SD.STOMPS + SD.CLAPS)
    for b in range(O, END):
        if b in gaps: continue
        if (b - O) % 2 == 0: dr.n(b, .3, DR['kick'], 70)
        dr.n(b + .5, .2, DR['shaker'], 40)
    # brass 'ba-da' fills in the rests after the stomps and claps (first and second pass)
    for b in (O + 6, O + 22): br.mel(b, 'F#4:.5 A4:.5 C5:1', 74)                          # D7 leading to G
    for b in (O + 14,): br.mel(b, 'E4:.5 G4:.5 C#5:1', 74)                                   # A7 leading home to D
    # bass and brass stabs join for the second pass, and stay
    for b0, c, d in spans:
        if b0 < O + 16 or b0 >= END: continue
        tag1 = in_range(b0, O + 48, O + 56)
        r = root(c, 'D2') if root(c, 'D2') <= midi('A2') else root(c, 'D2') - 12
        bs.n(b0, min(d, 2) * .9, r, 86 if not tag1 else 74)
        if d >= 2: bs.n(b0 + d / 2, d / 2 * .9, r + 7 if r + 7 <= midi('D3') else r - 5, 78 if not tag1 else 66)
        if in_range(b0, O + 16, O + 30) and (b0 - O) % 4 == 0:
            for p in voicing(c, midi('F#3')): br.n(b0, .4, p, 70)
    # the hymn line: organ, strings and oohs swell; brass holds broad chords; timpani roll into "LORD"
    H0, H1 = O + 30, O + 48
    for b0, c, d in spans:
        if not in_range(b0, H0 - 2, H1): continue
        for p in voicing(c, midi('D3')) + [root(c, 'D2')]: og.n(b0, d * .98, p, 56)
        for p in voicing(c, midi('A3')): st.n(b0, d * .98, p, 56); oo.n(b0, d * .98, p, 42)
        if b0 >= O + 32: [br.n(b0, d * .95, p, 64) for p in voicing(c, midi('A3'))]
    for k in range(8): tm.n(O + 40 + k * .25, .25, 'A1', 50 + k * 8)                     # roll into "LORD" (beat O+42)
    tm.n(O + 42, 2, 'D2', 104); dr.n(O + 42, 2, DR['crash'], 96)
    # tag 2: everyone, banjo rolls, strings, brass on the downbeats, glock on "teen"
    T2 = O + 56
    for b0, c, d in spans:
        if not in_range(b0, T2, END): continue
        for p in voicing(c, midi('A3')): st.n(b0, d * .98, p, 58)
        for p in voicing(c, midi('F#3')): br.n(b0, d * .9, p, 70)
    arp(bj, [(c, d) for b0, c, d in spans if in_range(b0, T2, END)], T2, END - T2, pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=58, span=1.2)
    grid(dr, T2, END - T2, {'clap': [1, 3]}, 70)
    for i, nm in enumerate(('D6', 'F#6', 'A6', 'D7')): gl.n(O + 62 + i * .25, 2.5, nm, 60)
    # the tune doubled very softly an octave up (vibes), so the melody is always clear and in tune
    for line in SD.SONG:
        role, at, notes = line[0], line[1], line[2]
        b = at
        for nm, d, _syl in notes:
            vb.n(b, min(d, 1.5), midi(nm) + 12, 36 if role == 'SAMMY' else 30); b += d
    # the button: stomp, stomp, CLAP! on a full D chord, ringing out
    stomp(END, 124); stomp(END + 1, 124); clap(END + 2, 124)
    for p in voicing('D', midi('A3')) + [midi('D3'), midi('D5'), midi('F#5')]: br.n(END + 2, 3.5, p, 100)
    for p in voicing('D', midi('A3')): st.n(END + 2, 3.8, p, 64); og.n(END + 2, 3.8, p, 56)
    bs.n(END + 2, 3.5, 'D2', 96); tm.n(END + 2, 2, 'D2', 110); dr.n(END + 2, 3, DR['crash'], 110)
    for j, p in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']): gt.n(END + 2 + j * .03, 3.5, p, 72)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_evening(sec):
    """Sammy's soft 'la la' at the stand (88 BPM, on the song's chords: nylon guitar, a breath of strings), then a soft
    piano for Mrs. Turnip's invitation with the flute recalling 'we will serve the LORD', ending open on A."""
    bpm = SD.HUM_BPM; s = Song(bpm); n = beats(sec, bpm) + 1
    gt = s.track(P['nylon'], vol=82, rev=70, pan=42); st = s.track(P['slowstr'], vol=56, rev=95)
    pn = s.track(P['piano'], vol=74, rev=80, pan=56); fl = s.track(P['flute'], vol=56, rev=90, pan=78)
    hum_len = sum(d for _, d in SD.HUM_CHORDS)
    arp(gt, SD.HUM_CHORDS, 0, hum_len, pat=(0, 2, 1, 2), sub=.5, octave=3, vel=52, span=2)
    pad(st, SD.HUM_CHORDS, 0, hum_len, octave=3, vel=36)
    prog = [('G', 4), ('D', 4), ('Em', 4), ('A', 4)]
    if n > hum_len:
        arp(pn, prog, hum_len, n - hum_len, pat=(0, 1, 2, 1), sub=1, octave=3, vel=46, span=2)
        pad(st, prog, hum_len, n - hum_len, octave=3, vel=36)
        fl.mel(hum_len + 4, 'G4:.5 A4:.5 B4:1.5 C#5:.5 D5:3', 46, oct_shift=1)
    s.length = n
    return s


# ───────── NEXT TIME teaser bed (about 12 s): Episode 7, The Three Jars ─────────
def cue_teaser(sec, t_felix, t_q, t_title):
    """A banner sting in G; a bright pizzicato walk with a glockenspiel 'clink' motif (Sammy gets paid to sing); Felix's
    sly clarinet lick under his line; a little question for 'which one comes FIRST?'; then a warm G major chord with a
    harp sweep and glockenspiel on the title."""
    bpm = 112; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2
    F = round(t_felix / b2s * 2) / 2; Q = round(t_q / b2s * 2) / 2; T = round(t_title / b2s * 2) / 2
    pz = s.track(P['pizz'], vol=84, rev=45, pan=50); gl = s.track(P['glock'], vol=64, rev=75, pan=84)
    fl = s.track(P['flute'], vol=62, rev=75, pan=70); cl = s.track(P['clarinet'], vol=76, rev=60, pan=36)
    st = s.track(P['slowstr'], vol=66, rev=90); hp = s.track(P['harp'], vol=80, rev=85, pan=40)
    dr = s.track(0, drum=True, vol=54, rev=40)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .5, 1.5, nm, 70)        # the NEXT TIME banner
    b = 2
    while b < F - .5:
        for k, nm in enumerate(('G2', 'D3', 'B2', 'D3')):
            if b + k < F - .25: pz.n(b + k, .4, nm, 68 + (8 if k == 0 else 0))
        b += 4
    fl.mel(2, 'D5:.5 E5:.5 G5:1 B5:1 A5:1 | G5:2', 52)                                    # Sammy's song
    for x, nm in ((4, 'D6'), (5, 'G6'), (6, 'B6')): gl.n(x, .5, nm, 44)
    cl.mel(F, 'A4:.75 C5:.25 E5:1 D#5:.5 E5:.5', 70)                                       # Felix's lick
    for x in (F, F + 2): pz.n(x, .4, 'A2', 66)
    gl.mel(Q, 'D5:.5 E5:.5 F#5:1', 52)                                                      # which one comes FIRST?
    pz.n(Q, .4, 'D3', 60); pz.n(Q + 1, .4, 'A2', 56)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5']): hp.n(T + j * .08, 4, p, 72 - j * 2)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(T + .25 + i * .25, 2, nm, 62)
    for p in chord('G', 3) + chord('G', 4): st.n(T, 4.5, p, 62)
    dr.n(T, 2, DR['tri'], 54)
    s.length = n
    return s


# ───────── fun pass (January 2027) ─────────
def cue_tug(sec):
    """The two Bennys: a heave-ho see-saw, tuba on the pull one way and trombone on the pull the other, timpani under
    both, a snare roll that gets louder; everything climbs a semitone every bar. Stops dead wherever it is cut."""
    bpm = 104; s = Song(bpm); n = beats(sec, bpm) + 1
    tu = s.track(P['tuba'], vol=108, rev=30, pan=40); tb = s.track(P['trombone'], vol=100, rev=40, pan=88)
    tm = s.track(P['timp'], vol=100, rev=40); dr = s.track(0, drum=True, vol=80)
    for b in range(n):
        up = b // 4
        if b % 2 == 0: tu.n(b, .85, midi('D2') + up, 100)
        else: tb.n(b, .85, midi('A2') + up, 96)
        tm.n(b, .3, midi('D2') + up, 80 + (14 if b % 4 == 0 else 0))
        for k in range(4): dr.n(b + k * .25, .2, DR['snare'], 46 + k * 6 + min(30, b * 3))
    s.length = n
    return s


def cue_slowexit(sec):
    """Felix's Fast EXIT at a snail's pace: the getaway galop's tune (shared cue_exit) crawling at 56 BPM on tuba and
    bassoon, with one low woodblock 'hop' a beat."""
    bpm = 56; s = Song(bpm); n = beats(sec, bpm) + 1
    tu = s.track(P['tuba'], vol=100, rev=30); bn = s.track(P['bassoon'], vol=96, rev=45, pan=76)
    dr = s.track(0, drum=True, vol=70)
    bass(tu, [('Cm', 4), ('G7', 4)], 0, n, 'oompah', octave=2, vel=88)
    for b in range(n): dr.n(b, .2, DR['wblo'], 62)
    bn.mel(0, 'C4:.5 D4:.5 Eb4:.5 F4:.5 G4:.5 Ab4:.5 G4:.5 F4:.5 | D4:.5 F4:.5 Ab4:.5 B4:.5 D5:1 R:1', 82)
    s.length = n
    return s


def cue_swap(sec):
    """The magpies trade the kit back and forth: a xylophone 'clink-swap' figure over kick and clap that speeds up
    and up into a blur (the acceleration is written into the note lengths), then stops dead."""
    bpm = 120; s = Song(bpm); n = beats(sec, bpm)
    xy = s.track(P['xylo'], vol=90, pan=76, rev=40); sb = s.track(P['synbass'], vol=84, rev=20)
    dr = s.track(0, drum=True, vol=78)
    fig = ['C6', 'G5', 'E6', 'G5']
    b, d, k = 0.0, .75, 0
    while b < n - .3:
        xy.n(b, d * .9, fig[k % 4], 84)
        if k % 2 == 0: sb.n(b, d * 1.8, 'C2' if k % 4 == 0 else 'G1', 80)
        dr.n(b, .1, DR['clap'] if k % 2 else DR['kick'], 66 + min(34, k))
        b += d; d = max(.12, d * .9); k += 1
    s.length = b + .1
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)
    cues = [
        ('tug', cue_tug, S('c10'), S('c14') + .15, -15, 0, .05, True),          # frame one, stops dead on the SPROING
        ('bassoon', cue_bassoon, S('c00') + 1.15, S('c01') - .05, -12, 0, .4, False),
        ('rewind', cue_rewind, S('c03'), S('c03b'), -14, 0, .3, False),
        ('reveal', lambda sec: cue_reveal(sec, 3.0), S('c03b'), S('c04') - .05, -14, .2, .4, True),
        ('felix1', cue_fenton, S('c04') - .05, E('c06') + .2, -19, .2, .5, True),
        ('hint', cue_hint, S('c07'), E('c07'), -16, .2, .8, False),
        ('title', cue_title, S('t00'), E('t01'), -9, 0, .8, False),
        ('jewels', cue_jewels, S('a00'), S('a10') - .1, -20, .6, .8, True),
        ('idea', cue_idea, S('a10') - .1, E('a14b'), -20, .3, .8, True),
        ('felix2', lambda sec: cue_fenton(sec, soft=True), S('a15') - .05, E('a15b'), -21, .2, .5, True),
        ('dream', cue_dream, S('a16') - .05, E('a16b'), -17, .8, .3, True),
        ('torn', cue_torn, S('a18') - .05, E('a18b'), -20, .6, .8, True),
        ('memory', cue_heart, S('a19') - .05, E('a20b'), -21, .6, .8, True),
        ('tug2', cue_tug, S('a20c') - .05, S('a20g') + 1.1, -16, .05, .05, True),   # stops dead on the BOING; "Aw, beans" in silence
        ('tug3', cue_tug, S('a20i'), S('a20i') + .9, -16, 0, .05, True),           # the tug again, cut on the SPROING; the spin and "Oof." in silence
        ('moss', cue_morning, S('a21') - .05, E('a26') + .3, -22, 1.2, .8, True),
        ('zip', cue_zip, S('a27'), E('a27'), -15, 0, .3, False),
        ('labintro', cue_labintro, S('s00'), E('s00'), -15, 0, .4, False),
        ('lab1', cue_ghostlab, S('s01') - .05, S('s07'), -22, .4, .8, True),
        ('ghost', cue_ghost, S('s07'), E('s09'), -18, .3, .8, True),
        ('define', cue_verses, S('s10') - .05, E('s11'), -20, 1.0, .8, True),
        ('ghost2', cue_ghost2, S('s12'), E('s12'), -17, 0, .6, False),
        ('lab2', lambda sec: cue_ghostlab(sec, 24), S('s13') - .05, E('s19') + .1, -23, .8, .8, True),
        ('secret', lambda sec: cue_hint(sec, 'hazel'), S('s20'), E('s20'), -18, .2, .6, False),
        ('segue', cue_segue, S('s21') - .05, E('s22') + .3, -22, 1.0, .8, True),
        ('ring', cue_wonder, S('r00'), S('r02') - .1, -18, .8, 1.0, True),
        ('palace', cue_palace, S('r02') - .1, E('r04') + .3, -19, 1.2, 1.0, True),
        ('brick', cue_brick, S('r05') - .05, E('r06'), -19, 1.0, 1.0, True),
        ('hebrews', cue_hebrews, S('r07') - .05, E('r09') + .2, -20, 1.2, 1.0, True),
        ('walkaway', cue_walkaway, S('r10'), E('r12') + .4, -18, .3, 1.2, True),
        ('verse', cue_verse, S('r13'), E('r15') + .2, -19, .8, .8, True),
        ('virtue', cue_virtue, S('r16'), E('r16'), -14, 0, .8, False),
        ('felix3', cue_fenton, S('b00'), E('b03') + .1, -20, .3, .15, True),
        ('caught', cue_caught, S('b05') - .05, E('b06') + .2, -18, 0, .4, True),
        ('stand', cue_stand, S('b07') - .05, E('b09') + .3, -20, 1.0, .8, True),
        ('felix4', cue_fenton, S('b10') - .05, E('b12'), -20, .2, .8, True),
        ('exitslow', cue_slowexit, S('b12a') - .3, S('b12b') - .05, -16, .1, .05, True),   # cut dead before "...This is the QUICK part."
        ('shopping', cue_shopping, S('b13'), S('b14') + 1.0, -18, .2, .4, True),
        ('bassoon2', cue_bassoon, S('b14') + 1.15, S('b15') - .05, -12, 0, .4, False),
        ('build', lambda sec: cue_build(sec, S('b20') - S('b16')), S('b16'), E('b20'), -17, .2, .8, True),
        ('wilt', cue_wilt, S('b22') - .05, E('b24') + .2, -23, 1.0, .8, True),
        ('pitch', cue_pitch, S('b24a') + .2, E('b24d'), -19, .2, .3, True),
        ('ghost3', cue_ghost, S('b24e'), E('b24f'), -18, .2, .6, True),
        ('free', cue_heart, S('b24g') - .05, E('b24h') + .1, -22, .6, .3, True),     # then out for "pebble with a FACE"
        ('free2', cue_heart, S('b24j') - .05, S('b24k'), -22, .5, .2, True),
        ('joy1', cue_joy, S('b24k'), E('b24n') + .3, -17, .1, .4, True),             # out again for "Nobody wants FREE?"
        ('exitfast', cue_exit, S('b24p') + .95, E('b24q') + .3, -15, 0, .5, True),   # "NOW it's quick!": the same galop at full speed
        ('firstcup', cue_firstcup, S('b25') + 1.0, E('b28') + .2, -22, 1.0, .6, True),
        ('earned', cue_earned, S('b29') - .05, S('b30'), -17, .3, .3, True),
        ('flip', cue_flip, S('b30'), E('b30'), -16, 0, .4, False),
        ('secret2', lambda sec: cue_hint(sec, 'hazel'), S('b33'), E('b33'), -18, .2, .6, False),
        ('sure', cue_heart, S('b34') - .05, S('b36'), -22, .8, .8, True),
        ('prayer', cue_prayer, S('b36'), E('b38') + .3, -24, 1.0, 1.0, True),
        ('joy2', cue_joy, S('b38e') - .05, S('o00') - .1, -17, .1, .8, True),       # after "...Ninety-nine." (b38a-b38d in silence)
        ('owl', cue_owl, S('o00'), S('o12') - .1, -24, .5, 1.2, True),
        ('bees', lambda sec: cue_waggle(sec, S('o13') + 3.1 - (S('o12') - .1)), S('o12') - .1, S('o13') + 3.6, -20, .6, .3, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .05, -17, 0, 1.0, True),
        ('recap', cue_recap, S('q00'), S('m00') - .05, -21, .3, 1.0, True),
        ('anthem', cue_anthem, S('m00'), E('m00'), -11, 0, 1.2, False),
        ('evening', cue_evening, S('e00'), E('e02') + .1, -21, .4, .8, True),
        ('question', cue_question, S('e03'), S('e04') - .05, -15, 0, .4, False),
        ('teaser', lambda sec: cue_teaser(sec, S('n02') - S('e04'), S('n03') - S('e04'), S('n04') - S('e04')), S('e04'), E('n04'), -14, .1, .8, True),
        ('grownups', cue_grownups, S('e05'), S('x00') - .05, -22, 1.4, 1.0, True),
        ('magpies', cue_magpies, S('x00'), S('x06'), -17, .1, .2, True),
        ('swap', cue_swap, S('x06'), S('x08') + .2, -15, 0, .05, True),            # stops dead at sunset; "Are we rich yet?" in silence
        ('bassoon3', cue_bassoon, S('x10') + .6, S('z00') - .05, -12, 0, .4, False),
        ('outro', cue_outro, S('z00'), tl['total'], -15, .5, 1.2, False),
    ]
    # no two cues overlap: each ends where the next begins at the latest
    out = []
    for i, c in enumerate(cues):
        nxt = cues[i + 1][2] if i + 1 < len(cues) else tl['total']
        out.append(c[:3] + (min(c[3], nxt),) + c[4:])
    return out


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(tug=-28, tug2=-28, tug3=-28, exitslow=-28, pitch=-29, ghost3=-29, free=-32, free2=-32, joy1=-27,
                exitfast=-27, joy2=-27, magpies=-28, swap=-27, bassoon3=-24,
                bassoon=-24, rewind=-26, reveal=-26, felix1=-29, hint=-29, title=-25.5, jewels=-30, idea=-30, felix2=-30,
                dream=-28, torn=-31, memory=-32, moss=-31, zip=-27, labintro=-25, lab1=-32, ghost=-29, define=-31,
                ghost2=-27, lab2=-33, secret=-30, segue=-32, ring=-30, palace=-30, brick=-30, hebrews=-31, walkaway=-29,
                verse=-30, virtue=-26, felix3=-29, caught=-28, stand=-30, felix4=-29, shopping=-28, bassoon2=-24,
                build=-27, wilt=-32, firstcup=-31, earned=-26, flip=-27, secret2=-30, sure=-32, prayer=-34, owl=-33,
                bees=-29, challenge=-29, recap=-31, anthem=-25, evening=-31, question=-26, teaser=-25, grownups=-33,
                outro=-24)
SONG_AT = dict(title='t00', song='m00', hum='e00')
SONG_LUFS = dict(title=-19.5, song=-19.5, hum=-22.0)
SONG_WET = dict(title=.16, song=.2, hum=.14)
SFX_DB = dict(e6_pouch=-12, e6_moth=-15, e6_rewind=-14, e6_birds=-21, e6_cart=-17, e6_velvet=-14, e6_fireworks=-16,
              e6_bling=-15, e6_page=-14, e6_snatch=-13, e6_crumple=-14, e6_shudder=-13, e6_rustle=-18, e6_rummage=-16,
              e6_dim=-13, e6_ghost=-11, e6_ghost2=-12, e6_ghost_turn=-16, e6_nile=-20, e6_platter=-18, e6_brickyard=-21,
              e6_cup_down=-12, e6_sand_steps=-15, e6_gulp=-12, e6_pack=-14, e6_cups=-13, e6_saw=-15, e6_ratchet=-14,
              e6_paint=-16, e6_squirt=-11, e6_leaf=-15, e6_cricket=-15, e6_bell=-10, e6_squeeze=-13, e6_pour=-13,
              e6_sip=-13, e6_coinflip=-12, e6_willow=-19, e6_quill=-17, e6_glass=-14, e6_waggle=-15, e6_bookfall=-11,
              e6_mmhm=-12, e6_wipe=-17, e6_sign_creak=-16, e6_till=-12, crickets=-22, buzz=-16, clink=-13, hammer=-13,
              cart_squeal=-14, acorn_pop=-14,
              e6_split=-12, e6_sproing=-11, e6_wobble=-15, e6_pogo=-13, e6_launch=-11, e6_goggles=-14,
              e6_squeak=-12, e6_swap=-13)
