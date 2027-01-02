"""Original score for EP004 "Needs vs. Wants: Cozy or Shiny?", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Shared cues come from lib/music.py (the series sound: title, lab, wonder, verses, heart,
prayer, owl, music box, challenge, recap, shop, magpies, tiptoe, morning, question, grown-ups, outro, Felix's
clarinet); the new ones are written for this story. Most of the episode lives in G major, the key of the
memory-verse lullaby, so the song feels like home when it arrives.

  frostflight  cold open: banjo and fiddle in G with icy glockenspiel sparkles (Sammy's frosty loops)
  unravel      the scarf unspools: a pizzicato-and-xylophone spiral that runs down like a wind-up toy
  brrr         the giant red web: shivering tremolo strings, celesta icicles, chattering pizzicato
  felix        Felix's clarinet (shared cue_fenton)
  choice       sparkly harp-and-glock for the swing, then a warm clarinet for the scarf; they take turns
  hook         "Cozy... or SHINY?": a question left hanging
  thaw         the frozen title card drips: celesta drops, then a sparkle
  leafshawl    Act One: a strutting bassoon in G ("Fashion.") over pizzicato and woodblock
  flashback    the first Sparkle Swing falls apart (Episode 1): harp shimmer, a wobbly music box, a tuba plunk
  banter       shared cue_tiptoe under the clipboard banter
  moss         shared cue_morning: Grandpa shuffles up
  sortit       Hazel's twelfth clipboard: a xylophone run up into a chime
  basketsort   the Seed Lab fanfare for the Great Basket Sort (marimba, brass, glock)
  beetle       the wind-up beetle skitters off the table
  house        the chalkboard house: one rising glockenspiel note per foundation stone, the vane on top
  needsfirst   "Needs first": piano, strings and flute, leading into the story
  desert       the wilderness: harp, nylon "oud", frame drum, a modal flute; manna like frost at dawn
  enough       every basket just right: celesta and harp settle on "just... enough"
  robe         forty years and the clothes never wore out: a warm cello song over harp and strings
  virtue       Virtue Spotlight sting (G major glock, harp, strings)
  prudence     the Ring Window closes on a soft harp
  mend         Mrs. Turnip turns the old scarf over: a thinking clarinet that warms up
  payoff       "WHAT?!": a glockenspiel burst, then a warm chord for Grandpa's line
  montage      the yarn montage, 6/8 in G at the song's tempo: four bars of fiddle and glock playing the song's
               "Food to eat" tune, then guitar alone under Sammy's hum (built on songdefs.HUM_CHORDS)
  tender       "Where did you learn to sing like that?": hushed strings and horn
  stripe       the finished scarf with its gold stripe: shimmer and a string swell
  friends      Hazel and Benny tumble in: a bouncy marimba-and-pizzicato bed
  lullaby      the memory-verse song accompaniment (6/8, G major, dotted quarter = 72; see songdefs.py)
  hazelnight   Hazel's math at night: celesta clock and bassoon, a little too tidy, then worried
  teaser       NEXT TIME bed for Episode 5 (Scarcity): worried tiptoe, a hush for the whisper, a lift, a held
               breath for the cliffhanger question (the pinecone wobbles), the title

Fun pass (January 2027): the new beats get music cut to their gags, and the comic silences stay silent.
  frostflight  now starts on frame one under the toboggan run and stops dead as frost creeps over the lens; silence for
               the squeak-squeak peephole; frostflight2 picks up on "Frosty mornings are the BEST!"
  felix        cut on the icicle (c07a), so the tink and the flick land in silence
  spider       NEW: the little spider's theme, a two-steps-up-one-back pizzicato walk with a celesta twinkle: her
               secret clue (a02a), and the twist, when the giant yarn ball rolls into the shop (b08b-b08d); spider
               night, on music box and harp, is the Moonlight Surprise tag (x00-x03)
  dewdrop      NEW: Benny's BEAN-iant dewdrop scarf, a jeweller's pizzicato vamp whose glockenspiel tinks multiply
               with every string of ice beads; it stops dead so Sammy's shiver tune rings alone
  joy          the two joyful-laughter moments (shared folk trot); then silence for the melt, and moss2 (Grandpa's
               warm theme) comes back with Hazel's tail-blanket
  pitch        Felix's bouncy sales clarinet (shared) under SAMMY's "Sammy's Scarf 2.0!"
  exit         Felix's Fast EXIT (shared galop), stopped dead for the FLUMP through the seatless sled, then off again
  magpies2     "Like it... want it... NEED it!"; silence for the gulp; joy2 for everyone's laughter
  (the frozen shortcut, the kazoo fanfare, "You still owe me a coin" and the four thumbs up play in silence)
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, bars_for,  # noqa: E402
                   cue_fenton, cue_title, cue_morning, cue_lab, cue_wonder, cue_verses, cue_heart, cue_prayer,
                   cue_owl, cue_musicbox, cue_challenge, cue_recap, cue_shop, cue_question, cue_grownups,
                   cue_outro, cue_magpies, cue_tiptoe, cue_joy, cue_pitch, cue_exit)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep004_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def secs(sec, bpm):
    """Number of beats (rounded up) that fill `sec` at `bpm`."""
    return int(math.ceil(sec / (60 / bpm)))


def guitar68(tr, prog, start, beats, vel=56, lo='D3'):
    """Nylon guitar in 6/8: bass note on the bar, then the chord rocking up and back in eighths."""
    for b0, c, d in expand(prog, beats):
        r = root(c, 'E2'); vc = voicing(c, midi(lo))
        seq = [r, vc[1], vc[2], vc[0] + 12, vc[2], vc[1]]
        for x in range(int(round(d))):
            tr.n(start + b0 + x, 1.6, seq[x % 6], vel + (8 if x % 6 == 0 else 0) - (4 if x % 3 else 0))


# ───────── cold open ─────────
def cue_frostflight(sec):
    s = Song(132); n = bars_for(sec, 132) * 4
    bj = s.track(P['banjo'], vol=90, pan=44, rev=35); fd = s.track(P['fiddle'], vol=88, pan=84, rev=50)
    gl = s.track(P['glock'], vol=66, pan=96, rev=85); bs = s.track(P['abass'], vol=92, rev=25)
    dr = s.track(0, drum=True, vol=66)
    prog = [('G', 4), ('C', 4), ('G', 4), ('D', 4)]
    arp(bj, prog, 0, n, pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=64, span=1.2)
    bass(bs, prog, 0, n, 'oompah', vel=84)
    grid(dr, 0, n, {'shaker': [0, .5, 1, 1.5, 2, 2.5, 3, 3.5], 'kick': [0, 2], 'brush': [1, 3]}, 58)
    for k, nm in enumerate(['D6', 'G6', 'B6', 'D7']): gl.n(k * .25, 1.5, nm, 64)           # frost twinkle
    b = 2
    while b < n - 1: b = fd.mel(b, 'D5:.5 G5:.5 B5:1 A5:.5 G5:.5 | E5:1 G5:1 C6:1 B5:.5 A5:.5 | B5:.5 G5:.5 D5:1 G5:.5 B5:.5 | A5:2 F#5:1 A5:1', 80)
    for x in range(4, n, 4): gl.n(x + 1.5, .6, 'B6' if x % 8 else 'D7', 44)                 # icicle glints
    return s


def cue_unravel(sec):
    """The scarf unspools: a pizzicato line spirals down the G scale and slows like a wind-up toy running down,
    xylophone flicks on the zigzags, then one small plink when Sammy notices."""
    s = Song(60); n = secs(sec, 60)
    pz = s.track(P['pizz'], vol=92, rev=50, pan=40); xy = s.track(P['xylo'], vol=74, rev=50, pan=84)
    bn = s.track(P['bassoon'], vol=74, rev=55, pan=60)
    scale = [midi(x) for x in ('G5', 'F#5', 'E5', 'D5', 'C5', 'B4', 'A4', 'G4', 'F#4', 'E4', 'D4', 'C4', 'B3', 'A3', 'G3')]
    t, gap, k = 0.0, .11, 0
    while t < min(sec - 1.6, 5.2):
        pz.n(t, .2, scale[k % len(scale)] - 12 * (k // len(scale)), 82 - k)
        t += gap; gap *= 1.07; k += 1
    for x in (1.9, 3.3):                                                                    # the zigzags
        xy.mel(x, 'G6:.06 E6:.06 C6:.06 A5:.06 F#5:.06', 66)
    bn.mel(.4, 'G3:.6 F#3:.6 F3:.6 E3:.9 Eb3:1.4', 56)
    st = s.track(P['tremolo'], vol=58, rev=92)                                              # a chilly draught
    for p in (midi('E4'), midi('B4')): st.n(4.2, max(1, sec - 4.6), p, 48)
    if sec > 6.5: pz.n(min(sec - 1.2, 7.4), .3, 'G4', 60)                                  # "...breezy?"
    s.length = n
    return s


def cue_brrr(sec):
    s = Song(72); n = bars_for(sec, 72) * 4
    tr_ = s.track(P['tremolo'], vol=72, rev=90); ce = s.track(P['celesta'], vol=60, rev=95, pan=88)
    pz = s.track(P['pizz'], vol=70, rev=40, pan=36); fl = s.track(P['flute'], vol=48, rev=90, pan=70)
    for b in range(0, n, 4):
        c = 'Em' if (b // 4) % 2 == 0 else 'C'
        for p in voicing(c, midi('E4')): tr_.n(b, 3.95, p, 40)
    for x, nm in ((.5, 'B6'), (1.75, 'G6'), (2.5, 'E7'), (4.5, 'F#6'), (5.25, 'B6'), (6.5, 'E6'), (8.5, 'B6'), (9.5, 'G6')):
        if x < n: ce.n(x, 1.5, nm, 46)                                                     # icicles
    for b in range(6, n, 4):                                                                # b-b-b-brrr (teeth)
        for k in range(5): pz.n(b + k * .2, .1, 'E5', 50 - k * 4)
    fl.mel(1, 'B5:2 R:2 | G5:2 R:2', 36)                                                    # the cold wind sighs
    return s


def cue_choice(sec):
    """c08: Sammy looks at the swing (glitter) ... then at the scarf (warmth); c09: the two take turns."""
    s = Song(80); n = bars_for(sec, 80) * 4
    gl = s.track(P['glock'], vol=70, rev=85, pan=86); hp = s.track(P['harp'], vol=76, rev=85, pan=30)
    cl = s.track(P['clarinet'], vol=70, rev=70, pan=60); st = s.track(P['slowstr'], vol=64, rev=92)
    for j, nm in enumerate(['A5', 'C#6', 'E6', 'A6', 'C#7']): gl.n(.3 + j * .15, 1.4, nm, 60 - j * 3)   # shiny
    for j, p in enumerate(['A3', 'E4', 'A4', 'C#5', 'E5']): hp.n(.3 + j * .08, 2.5, p, 56)
    for p in voicing('A', midi('E3')): st.n(.3, 2.5, p, 34)
    cl.mel(2.8, 'B3:1 D4:1 G4:2', 62)                                                       # cozy
    for p in voicing('G', midi('D3')): st.n(2.8, 3.6, p, 44)
    b = 8
    while b < n - 1:
        for j, nm in enumerate(['E6', 'A6', 'C#7']): gl.n(b + 1.5 + j * .15, 1, nm, 50)     # "...or the shiniest swing"
        for p in voicing('C', midi('E3')): st.n(b, 4, p, 40)
        cl.mel(b, 'G4:1 E4:1', 54)
        b += 4
    return s


def cue_hook(sec):
    s = Song(80); n = 4
    pz = s.track(P['pizz'], vol=92, rev=50); gl = s.track(P['glock'], vol=70, rev=90, pan=86)
    cl = s.track(P['clarinet'], vol=70, rev=70, pan=40); st = s.track(P['slowstr'], vol=62, rev=95)
    pz.n(0, .4, 'G3', 84); cl.mel(0, 'B3:1.2', 60)                                          # "Cozy..."
    for j, nm in enumerate(['D6', 'G6', 'A6', 'D7']): gl.n(1.4 + j * .12, 1.6, nm, 66)      # "...or SHINY?"
    for p in (midi('G3'), midi('C4'), midi('D4'), midi('A4')): st.n(1.4, 2.4, p, 48)        # Gsus, left hanging
    s.length = n
    return s


def cue_thaw(sec):
    s = Song(60); ce = s.track(P['celesta'], vol=76, rev=90, pan=60); gl = s.track(P['glock'], vol=64, rev=90, pan=86)
    hp = s.track(P['harp'], vol=60, rev=90, pan=30)
    for x, nm in ((.2, 'E6'), (.75, 'D6'), (1.2, 'B5')): ce.n(x, .6, nm, 58)                # drip... drip... drip
    for j, nm in enumerate(['G5', 'B5', 'D6', 'G6']): gl.n(1.6 + j * .1, 1.2, nm, 58)       # the H thaws: sparkle
    for j, p in enumerate(['G3', 'D4', 'G4', 'B4']): hp.n(1.6 + j * .06, 1.6, p, 50)
    s.length = max(3, secs(sec, 60))
    return s


# ───────── act one ─────────
def cue_leafshawl(sec):
    """Sammy struts in his leaf shawl: bassoon tune over pizzicato oom-pah and woodblock, a flute giggle."""
    s = Song(100, swing=.12); n = bars_for(sec, 100) * 4
    bn = s.track(P['bassoon'], vol=88, rev=50, pan=60); pz = s.track(P['pizz'], vol=80, rev=40, pan=40)
    fl = s.track(P['flute'], vol=58, rev=70, pan=84); dr = s.track(0, drum=True, vol=52)
    prog = [('G', 4), ('D7', 4), ('G', 4), ('C', 2), ('D7', 2)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=72)
    for b, c, d in expand(prog, n):
        for x in (1, 3):
            if x < d: [pz.n(b + x, .25, p, 50) for p in voicing(c, midi('B3'))]
    grid(dr, 0, n, {'wbhi': [1, 3], 'wblo': [2.5]}, 46)
    tune = 'D3:.5 G3:.5 B3:1 A3:.5 G3:.5 F#3:1 | A3:.5 F#3:.5 D3:1 C3:1 R:1 | D3:.5 G3:.5 B3:1 D4:.5 C4:.5 B3:1 | C4:1 A3:.5 F#3:.5 G3:1 R:1'
    b = 0; k = 0
    while b < n - 1:
        b = bn.mel(b, tune, 70) if k % 2 == 0 else b + 16
        k += 1
    for x in range(14, n, 32): fl.mel(x, 'G5:.25 A5:.25 B5:.25 D6:.75', 48)                # a giggle
    return s


def cue_flashback(sec):
    s = Song(60); hp = s.track(P['harp'], vol=72, rev=90, pan=36); mb = s.track(P['musicbox'], vol=70, rev=85, pan=70)
    tu = s.track(P['tuba'], vol=84, rev=40)
    for j, p in enumerate(['C4', 'E4', 'G4', 'C5', 'E5', 'G5']): hp.n(j * .05, 1.2, p, 54)  # into the memory
    for x, nm in ((.35, 'C6'), (.6, 'E6'), (.85, 'G6'), (1.1, 'F#6'), (1.3, 'F6'), (1.45, 'E6')): mb.n(x, .3, nm, 56)
    tu.n(1.5, .5, 'C2', 70); tu.n(1.75, .9, 'B1', 64)                                       # ...painted sticks
    s.length = max(3, secs(sec, 60))
    return s


def cue_sortit(sec):
    s = Song(60); xy = s.track(P['xylo'], vol=80, rev=50, pan=70); gl = s.track(P['glock'], vol=70, rev=85, pan=86)
    st = s.track(P['strings'], vol=60, rev=85)
    xy.mel(.3, 'G5:.08 A5:.08 B5:.08 C6:.08 D6:.08 E6:.08 F#6:.08 G6:.4', 70)               # clipboard number twelve
    for j, nm in enumerate(['G6', 'D7']): gl.n(1.0 + j * .2, 1.2, nm, 62)
    for p in voicing('D', midi('D4')): st.n(1.9, 1.5, p, 50)                                 # the wipe lifts to the lab
    s.length = max(4, secs(sec, 60))
    return s


# ───────── seed lab ─────────
def cue_basketsort(sec):
    s = Song(126); mb = s.track(P['marimba'], vol=88, rev=50, pan=36); br = s.track(P['brass'], vol=86, rev=60)
    gl = s.track(P['glock'], vol=74, rev=75, pan=86); dr = s.track(0, drum=True, vol=80)
    mb.mel(0, 'G4:.25 B4:.25 D5:.25 G5:.75 E5:.25 F#5:.25 G5:1.5', 84)
    for x, c in ((1.5, 'C'), (2.5, 'D'), (3.0, 'G')): [br.n(x, .9 if x < 3 else 1.8, p, 84) for p in chord(c, 4)]
    for k in range(4): dr.n(2.0 + k * .25, .2, DR['snare'], 56 + k * 8)
    dr.n(3.0, 1.5, DR['crash'], 96); dr.n(3.0, .5, DR['kick'], 90)
    for j, nm in enumerate(['G6', 'B6', 'D7']): gl.n(3.0 + j * .12, 1.5, nm, 64)
    s.length = 5
    return s


def cue_beetle(sec):
    s = Song(60); xy = s.track(P['xylo'], vol=80, rev=40, pan=80); pz = s.track(P['pizz'], vol=76, rev=40, pan=30)
    for k in range(10): pz.n(k * .07, .05, 'G3' if k % 2 else 'A3', 60)                    # winding up
    t = .9; k = 0
    while t < 1.9:
        xy.n(t, .05, midi('C5') + (k * 5) % 14, 64); t += .045; k += 1                     # skitter-skitter
    xy.n(1.95, .3, 'G6', 70)
    s.length = max(3, secs(sec, 60))
    return s


def cue_house(sec):
    """In seconds (60 BPM): the house draws itself, a stone lands at 1.2, 1.65, 2.1, 2.55, 3.0 (each a rising
    glock note: FOOD, WATER, CLOTHES, SHELTER...), the weather vane spins on at 3.4."""
    s = Song(60); gl = s.track(P['glock'], vol=80, rev=80, pan=80); st = s.track(P['strings'], vol=72, rev=85)
    pz = s.track(P['pizz'], vol=82, rev=50, pan=40); hp = s.track(P['harp'], vol=66, rev=85, pan=30)
    for x, nm in ((1.2, 'G5'), (1.65, 'A5'), (2.1, 'B5'), (2.55, 'C6'), (3.0, 'D6')): gl.n(x, .6, nm, 70); pz.n(x, .2, midi(nm) - 24, 66)
    for j, nm in enumerate(['G6', 'B6', 'D7', 'G7']): gl.n(3.4 + j * .07, 1.2, nm, 52)      # the vane
    for p in [midi('G3')] + voicing('G', midi('B3')): st.n(1.2, 3.2, p, 50)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4']): hp.n(3.4 + j * .05, 1.4, p, 54)
    s.length = max(5, secs(sec, 60))
    return s


def cue_needsfirst(sec):
    s = Song(76); n = bars_for(sec, 76) * 4
    pn = s.track(P['piano'], vol=82, rev=75, pan=54); st = s.track(P['slowstr'], vol=64, rev=90)
    fl = s.track(P['flute'], vol=58, rev=85, pan=76)
    prog = [('G', 4), ('C', 4), ('Em', 4), ('D', 4), ('C', 4), ('G', 4), ('Am', 2), ('D', 2), ('G', 4)]
    arp(pn, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=54, span=2)
    pad(st, prog, 0, n, octave=3, vel=44)
    b = 4
    while b < n - 1: b = fl.mel(b, 'B4:2 A4:1 G4:1 | E5:3 D5:1 | B4:2 A4:1 G4:1 | A4:4 | C5:2 B4:1 A4:1 | B4:3 G4:1 | A4:2 D5:2 | G4:4', 54) + 4
    return s


# ───────── ring window ─────────
def cue_desert(sec):
    """The wilderness at dawn: a modal flute (D Dorian) over harp, nylon 'oud' and a frame drum; the manna
    arrives as a celesta shimmer like frost on the sand."""
    s = Song(72); n = bars_for(sec, 72) * 4
    hp = s.track(P['harp'], vol=80, rev=85, pan=36); gt = s.track(P['nylon'], vol=76, rev=60, pan=60)
    fl = s.track(P['flute'], vol=64, rev=88, pan=80); st = s.track(P['slowstr'], vol=60, rev=92)
    ce = s.track(P['celesta'], vol=56, rev=95, pan=90); dr = s.track(0, drum=True, vol=52)
    prog = [('Dm', 4), ('C', 4), ('Dm', 4), ('G', 2), ('Dm', 2)]
    pad(st, prog, 0, n, octave=3, vel=42)
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, .5, 1.5, 2, 3)):
            if x < d: gt.n(b + x, .4, tones[k % 3] + (12 if k > 2 else 0), 56)
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=46, span=2.5)
    grid(dr, 0, n, {'tomlo': [0, 1.5], 'tomhi': [2.5]}, 46)
    b = 4
    while b < n - 1: b = fl.mel(b, 'A4:1.5 B4:.5 C5:1 D5:1 | E5:2 D5:2 | F5:1 E5:.5 D5:.5 C5:1 A4:1 | B4:1 G4:1 A4:2', 58) + 8
    for x in range(3, n, 8):                                                                # manna, like frost
        for j, nm in enumerate(['A6', 'D7', 'E7', 'A7']): ce.n(x + j * .25, 1, nm, 40)
    return s


def cue_enough(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    ce = s.track(P['celesta'], vol=70, rev=92, pan=70); hp = s.track(P['harp'], vol=74, rev=88, pan=34)
    st = s.track(P['slowstr'], vol=62, rev=95)
    prog = [('G', 4), ('Em', 4), ('C', 2), ('D', 2), ('G', 4)]
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=48, span=2.5)
    pad(st, prog, 0, n, octave=3, vel=40)
    ce.mel(0, 'D6:1 B5:1 G5:2 | E6:1 B5:1 G5:2 | E6:1 D6:1 A5:1 F#5:1 | G5:4', 50)         # "just... enough"
    s.length = n
    return s


def cue_robe(sec):
    """Forty years, and their clothes never wore out: a warm (not sad) cello song in G over harp and strings;
    the little robe on the tent peg is the emotional button, and the line lifts on "God cares about every need"."""
    s = Song(64); n = bars_for(sec, 64) * 4
    ce = s.track(P['cello'], vol=94, rev=85, pan=60); st = s.track(P['slowstr'], vol=66, rev=95)
    hp = s.track(P['harp'], vol=58, rev=90, pan=30); hn = s.track(P['horn'], vol=58, rev=85, pan=74)
    prog = [('G', 4), ('D', 4), ('Em', 4), ('C', 4), ('G', 4), ('Am', 4), ('D', 4), ('G', 4)]
    pad(st, prog, 0, n, octave=3, vel=44)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.667, octave=3, vel=42, span=2)
    mel = 'B3:2 A3:1 G3:1 | F#3:3 A3:1 | G3:2 E3:1 G3:1 | C4:4 | B3:2 D4:1 B3:1 | A3:2 C4:1 E4:1 | D4:3 C4:1 | B3:4'
    b = 4
    while b < n - 1: b = ce.mel(b, mel, 72) + 4
    b = 36
    while b < n - 1: b = hn.mel(b, 'D4:2 E4:1 F#4:1 | G4:4 | E4:2 F#4:1 G4:1 | A4:4', 54) + 16
    return s


def cue_virtue(sec):
    s = Song(110); gl = s.track(P['glock'], vol=86, rev=70); st = s.track(P['strings'], vol=76, rev=80)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .5, 2.5, nm, 78)
    for p in chord('G', 4): st.n(0, 5, p, 64)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4']): hp.n(j * .1, 4, p, 60)
    s.length = 6
    return s


def cue_prudence(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    hp = s.track(P['harp'], vol=76, rev=90, pan=36); st = s.track(P['slowstr'], vol=60, rev=95)
    fl = s.track(P['flute'], vol=52, rev=90, pan=78)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=48, span=3)
    pad(st, prog, 0, n, octave=3, vel=42)
    fl.mel(8, 'D5:2 B4:2 | A4:2 F#4:2 | G4:4', 48)
    return s


# ───────── act two ─────────
def cue_mend(sec):
    """Mrs. Turnip turns the tangle over ("Hmm..."): clarinet thinking in E minor over pizzicato, warming to G
    when she says it is only tangled, and a celesta glint on "costs nothing"."""
    s = Song(84); n = bars_for(sec, 84) * 4
    cl = s.track(P['clarinet'], vol=76, rev=70, pan=60); pz = s.track(P['pizz'], vol=74, rev=50, pan=36)
    st = s.track(P['slowstr'], vol=58, rev=92); ce = s.track(P['celesta'], vol=56, rev=92, pan=86)
    prog = [('Em', 4), ('Am', 4), ('Em', 4), ('B7', 4), ('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, 1, 2, 3)):
            if x < d: pz.n(b + x, .3, tones[k % len(tones)] + (12 if k % 2 else 0), 58)
    pad(st, prog, 16, max(0, n - 16), octave=3, vel=40)
    b = 0
    while b < n - 1:
        b = cl.mel(b, 'B4:1.5 G4:.5 E4:2 | C5:1.5 A4:.5 E4:2 | B4:1 A4:1 G4:1 E4:1 | F#4:4 | '
                      'D5:1.5 B4:.5 G4:2 | E5:1.5 C5:.5 G4:2 | F#4:1 A4:1 D5:1 C5:1 | B4:4', 62)
    for x in range(24, n, 32): ce.n(x, 1.5, 'G6', 44); ce.n(x + .5, 1.5, 'D7', 40)
    return s


def cue_payoff(sec):
    """b10 "Wait... WHAT?!" (the WHAT lands about .75 s in): a glockenspiel and xylophone burst; then a warm G
    chord on strings and horn under Grandpa's "That's prudence, Sammy"."""
    s = Song(60); n = secs(sec, 60)
    gl = s.track(P['glock'], vol=80, rev=75, pan=84); xy = s.track(P['xylo'], vol=70, rev=50, pan=30)
    st = s.track(P['strings'], vol=70, rev=88); hn = s.track(P['horn'], vol=62, rev=85, pan=70)
    hp = s.track(P['harp'], vol=60, rev=88, pan=40)
    xy.mel(.55, 'G5:.05 B5:.05 D6:.05 G6:.3', 70)
    for j, nm in enumerate(['D6', 'G6', 'B6', 'D7']): gl.n(.75 + j * .08, 1.2, nm, 70)
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(3.4, n - 3.4, p, 46)
    hn.mel(3.6, 'D4:1.5 G4:2.5', 50)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4']): hp.n(3.4 + j * .08, 3, p, 48)
    s.length = n
    return s


def cue_montage(sec):
    """The yarn montage at the song's own tempo (6/8, 216 eighths a minute; dotted quarter = 72).
    Beats 0-24 (b12, four bars): the fiddle plays the lullaby's "Food to eat and clothes to wear" tune with a
    glockenspiel an octave above, over nylon guitar and pizzicato. From beat 24 (b13, where songs.py's 'hum'
    starts) the fiddle and glock stop and the guitar plays softly on songdefs.HUM_CHORDS, so Sammy's humming is
    the melody; a soft string pad joins when he starts to sing, and the cue closes on a rolled G chord."""
    bpm = SD.HUM_BPM; H0 = 24
    s = Song(bpm); n = max(secs(sec, bpm), H0 + int(SD.HUM_LEN_BEATS) + 4)
    gt = s.track(P['nylon'], vol=86, rev=70, pan=44); pz = s.track(P['pizz'], vol=72, rev=45, pan=60)
    fd = s.track(P['fiddle'], vol=80, rev=80, pan=80); gl = s.track(P['glock'], vol=54, rev=85, pan=90)
    st = s.track(P['slowstr'], vol=56, rev=95); hp = s.track(P['harp'], vol=60, rev=90, pan=30)
    intro = [('G', 6), ('C', 3), ('D', 3), ('G', 6), ('D7', 3), ('G', 3)]
    guitar68(gt, intro, 0, H0, vel=58)
    for b0, c, d in expand(intro, H0):
        for x in range(0, int(d), 3): pz.n(b0 + x, .8, root(c, 'G2') if x == 0 else root(c, 'G2') + 7, 60)
    tune = SD._HUM_TUNE
    b = 0
    for nm, d in tune:
        fd.n(b, d * .95, midi(nm) + 12, 66); gl.n(b, min(d, 1.2), midi(nm) + 24, 46); b += d
    # under the hum: guitar alone, softly
    guitar68(gt, SD.HUM_CHORDS, H0, int(SD.HUM_LEN_BEATS), vel=44)
    for b0, c, d in expand(SD.HUM_CHORDS, int(SD.HUM_LEN_BEATS)):
        if b0 >= 24: [st.n(H0 + b0, d * .98, p, 30) for p in voicing(c, midi('D4'))]     # he sings: strings breathe in
    end = H0 + int(SD.HUM_LEN_BEATS)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4']): hp.n(end - 3 + j * .15, 6, p, 44 - j * 2)
    for p in voicing('G', midi('D4')): st.n(end - 3, n - end + 3, p, 34)                     # and rests there
    s.length = n
    return s


def cue_tender(sec):
    s = Song(62); n = bars_for(sec, 62) * 4
    st = s.track(P['strings'], vol=72, rev=90); hn = s.track(P['horn'], vol=60, rev=85, pan=70)
    hp = s.track(P['harp'], vol=54, rev=90, pan=36)
    prog = [('C', 4), ('G', 4), ('Am', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=46)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.667, octave=3, vel=40, span=2)
    hn.mel(4, 'E4:2 D4:1 E4:1 | G4:4 | A4:2 B4:1 A4:1 | F#4:4', 52)
    return s


def cue_stripe(sec):
    s = Song(72); n = bars_for(sec, 72) * 4
    gl = s.track(P['glock'], vol=74, rev=85, pan=84); st = s.track(P['strings'], vol=78, rev=88)
    hp = s.track(P['harp'], vol=70, rev=88, pan=30); fl = s.track(P['flute'], vol=58, rev=88, pan=70)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5']): hp.n(.2 + j * .07, 4, p, 60 - j * 2)
    for j, nm in enumerate(['B5', 'D6', 'G6', 'B6']): gl.n(.4 + j * .3, 2, nm, 64)          # the gold stripe gleams
    prog = [('G', 4), ('C', 4), ('G', 4), ('D', 4)]
    for b, c, d in expand(prog, n):
        for p in voicing(c, midi('D4')) + [root(c, 'G2')]: st.n(b, d * .98, p, 40 + min(16, b * 2))
    fl.mel(4, 'D5:2 E5:1 D5:1 | B4:4 | A4:2 B4:1 D5:1 | G4:4', 52)
    return s


def cue_friends(sec):
    s = Song(116); n = bars_for(sec, 116) * 4
    mb = s.track(P['marimba'], vol=80, rev=40, pan=40); pz = s.track(P['pizz'], vol=76, rev=40, pan=70)
    xy = s.track(P['xylo'], vol=58, rev=45, pan=86); dr = s.track(0, drum=True, vol=54)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4)]
    arp(mb, prog, 0, n, pat=(0, 1, 2, 1, 3, 1, 2, 1), sub=.5, octave=4, vel=56, span=1)
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=70)
    grid(dr, 0, n, {'wbhi': [0, 2], 'shaker': [.5, 1.5, 2.5, 3.5]}, 46)
    b = 0; k = 0
    while b < n - 1:
        if k % 2 == 0: b = xy.mel(b, 'B5:.5 D6:.5 G6:1 F#6:.5 E6:.5 D6:1 | E6:.5 D6:.5 B5:1 G5:2 | C6:.5 E6:.5 G6:1 E6:.5 C6:.5 A5:1 | B5:1 A5:1 D6:2', 54)
        else: b += 16
        k += 1
    return s


# ───────── fun pass ─────────
SPIDER = 'G5:.5 B5:.5 A5:.5 C6:.5 B5:.5 D6:.5 C6:.5 E6:.5 | D6:1 G6:.5 R:.5 D6:1 R:1'   # two steps up, one back


def cue_spider(sec, night=False):
    """The little spider's theme: eight tiny pizzicato steps (one per leg), two up and one back, then a hop and a
    celesta twinkle for her thumbs-up; under it a bassoon and a low pizzicato roll along like the giant yarn ball
    (a02a, b08b-b08d). night=True is the moonlit tag (x00-x03): slower, on music box and harp over a soft pad."""
    bpm = 72 if night else 96
    s = Song(bpm); n = bars_for(sec, bpm) * 4
    if night:
        mb = s.track(P['musicbox'], vol=76, rev=90, pan=60); hp = s.track(P['harp'], vol=54, rev=90, pan=36)
        st = s.track(P['slowstr'], vol=46, rev=95)
        prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4)]
        pad(st, prog, 0, n, octave=3, vel=30)
        arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=38, span=2)
        b = 1
        while b < n - 1: b = mb.mel(b, SPIDER, 52) + 4
        return s
    pz = s.track(P['pizz'], vol=88, rev=50, pan=40); ce = s.track(P['celesta'], vol=60, rev=85, pan=84)
    bn = s.track(P['bassoon'], vol=66, rev=60, pan=60); dr = s.track(0, drum=True, vol=46, rev=40)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=62)
    grid(dr, 0, n, {'wbhi': [1, 3]}, 40)                                                    # tiny footsteps
    b = 0
    while b < n - 1:
        b = pz.mel(b, SPIDER, 70)
        ce.n(b - 3, 1.5, 'G6', 46); ce.n(b - 2.5, 1.5, 'D7', 40)                           # the thumbs-up
    bn.mel(0, 'G2:2 A2:2 | B2:2 C3:2 | D3:3 R:1 | G2:4', 52)                                # the big ball rolls
    return s


def cue_dewdrop(sec):
    """Benny's BEAN-iant dewdrop scarf (a18a-a18f): a jeweller's pizzicato vamp in G; the glockenspiel tinks one
    to a beat, then two, three, four, as string after string of ice beads goes on, with a celesta tune on top as
    the collar grows as big as a lampshade. It is cut dead for Sammy's shiver tune (a18g)."""
    s = Song(112); n = bars_for(sec, 112) * 4
    pz = s.track(P['pizz'], vol=84, rev=45, pan=40); gl = s.track(P['glock'], vol=62, rev=80, pan=86)
    ce = s.track(P['celesta'], vol=56, rev=88, pan=70); bn = s.track(P['bassoon'], vol=60, rev=55, pan=56)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=70)
    tinks = ['D6', 'G6', 'B6', 'D7', 'A6', 'F#6']
    for b in range(n):
        dens = 1 + min(3, b // 6)
        for k in range(dens): gl.n(b + k / dens, .4, tinks[(b * 3 + k) % len(tinks)], 38 + 4 * dens)
    b = 8
    while b < n - 1: b = ce.mel(b, 'B5:.5 D6:.5 G6:1 F#6:.5 E6:.5 | D6:1 B5:1 G5:2', 44)
    bn.mel(0, 'G2:1 R:1 D3:1 R:1 | C3:1 R:1 E3:1 R:1 | D3:1 R:1 F#3:1 R:1 | G2:2 R:2', 50)
    return s


# ───────── memory verse song ─────────
def cue_lullaby(sec):
    """The 1 Timothy 6:8 lullaby (G major, 6/8, 216 eighths a minute = dotted quarter 72; the voices are built
    by songs.py from songdefs.py). Intro: a music box plays the "Food to eat" tune over the guitar. Verse:
    nylon guitar rocking in eighths with the bass on each dotted quarter, the tune doubled very softly an octave
    up on the music box so the melody is always clear and in tune; soft 'oohs' (the humming the script asks for)
    and strings bloom from the second time through; Sammy's solo strips back to guitar and music box; the
    reference line gets a gentle flute answer; the tag closes plagally (C to G) on a rolled harp chord."""
    s = Song(SD.SONG_BPM); M = SD.SONG_METER; O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS
    CH = SD.SONG_CHORDS
    gt = s.track(P['nylon'], vol=90, rev=72, pan=44)
    bs = s.track(P['abass'], vol=84, rev=35)
    mb = s.track(P['musicbox'], vol=80, rev=88, pan=64)
    hp = s.track(P['harp'], vol=72, rev=88, pan=30)
    st = s.track(P['slowstr'], vol=70, rev=94, cho=30, pan=74)
    oo = s.track(P['oohs'], vol=56, rev=95, cho=40, pan=50)
    fl = s.track(P['flute'], vol=58, rev=90, pan=84)
    gl = s.track(P['glock'], vol=50, rev=90, pan=90)
    dr = s.track(0, drum=True, vol=50, rev=60)
    solo = (O + 48, O + 60)
    verse2 = O + 72
    spans = list(expand(CH, n))
    # intro: music box "Food to eat and clothes to wear" over guitar
    b = 0
    for nm, d, _ in SD._S: mb.n(b, min(d, 1.5), midi(nm) + 12, 64); b += d
    # guitar throughout (softer in the solo), bass on each dotted quarter from the first sung bar
    for b0, c, d in spans:
        if b0 >= END: break
        v = 46 if solo[0] <= b0 < solo[1] else 54
        guitar68(gt, [(c, d)], b0, d, vel=v)
        if b0 >= O:
            for x in range(0, int(d), 3):
                bs.n(b0 + x, 2.6, root(c, 'G2') if x == 0 else root(c, 'G2') + (7 if root(c, 'G2') + 7 <= midi('D3') else -5),
                     70 if not (solo[0] <= b0 < solo[1]) else 56)
    # strings and oohs from the second time through (not under the solo)
    for b0, c, d in spans:
        if b0 < verse2 or b0 >= END: continue
        for p in voicing(c, midi('D4')): st.n(b0, d * .98, p, 40)
        for p in voicing(c, midi('B3')): oo.n(b0, d * .98, p, 36)
    # soft strings under the first verse, to warm it
    for b0, c, d in spans:
        if O <= b0 < solo[0]:
            for p in voicing(c, midi('D4')): st.n(b0, d * .98, p, 30)
    # the tune, very softly, an octave up on the music box
    for line in SD.SONG:
        role, at, notes = line[0], line[1], line[2]
        b = at
        for nm, d, _syl in notes:
            mb.n(b, min(d, 1.5), midi(nm) + 12, 38 if role == 'SAMMY' else 32); b += d
    # a gentle flute answer after each line end of the reference
    fl.mel(O + 133, 'D5:1 C5:1 B4:1', 44)
    fl.mel(O + 151, 'B4:1 A4:1 G4:3', 42)
    # glock sparkles on line ends; a soft triangle on the big downbeats of the last line
    for x, nm in ((O + 18, 'D7'), (O + 42, 'G6'), (O + 58, 'B6'), (O + 70, 'G6'), (O + 114, 'G6')): gl.n(x, 2, nm, 44)
    for x in (O + 120, O + 126, O + 138, O + 144): dr.n(x, .5, DR['tri'], 30)
    # tag: C then G, rolled harp, music box twinkle, everyone holds G
    for p in voicing('C', midi('E3')) + [midi('C3')]: st.n(END, 6, p, 46)
    guitar68(gt, [('C', 6)], END, 6, vel=48)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5']): hp.n(END + 6 + j * .15, 8, p, 62 - j * 2)
    for j, nm in enumerate(['G6', 'B6', 'D7', 'G7']): mb.n(END + 7 + j * .75, 3, nm, 52 - j * 3)
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(END + 6, 6, p, 46)
    for p in voicing('G', midi('B3')): oo.n(END + 6, 6, p, 36)
    bs.n(END, 5.5, 'C3', 64); bs.n(END + 6, 6, 'G2', 66)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_hazelnight(sec):
    """Hazel's math by lantern light: a celesta tune and a ticking pizzicato clock in D minor, a bassoon adding
    up the coins; it thins out as she erases and her pencil snaps."""
    s = Song(66); n = bars_for(sec, 66) * 4
    ce = s.track(P['celesta'], vol=72, rev=90, pan=60); st = s.track(P['slowstr'], vol=52, rev=95)
    pz = s.track(P['pizz'], vol=58, rev=60, pan=30); bn = s.track(P['bassoon'], vol=58, rev=70, pan=76)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A7', 4)]
    pad(st, prog, 0, n, octave=3, vel=36)
    for b in range(n): pz.n(b, .2, 'A4' if b % 2 == 0 else 'E4', 34)                        # tick, tock
    b = 0; k = 0
    while b < n - 1:
        b = ce.mel(b, 'F5:1 A5:1 D6:2 | D6:1 Bb5:1 F5:2 | G5:1 Bb5:1 D6:1 G5:1 | E5:2 C#5:2', 48)
        if k % 2: bn.mel(b - 16, 'D3:2 F3:2 | Bb2:4 | G2:2 Bb2:2 | A2:4', 46)
        k += 1
    return s


def cue_teaser(sec, marks):
    """NEXT TIME bed for Episode 5, "Scarcity" (marks: seconds into the cue where the whisper (n02), Sammy's
    question (n03), the cliffhanger question (n03a, optional) and the title (n04) start). A banner glissando, then a worried tiptoe in E minor (Hazel's
    head crowded with plans, the paper bag); a hush of high tremolo strings for "Nobody can see..."; a rising
    pizzicato lift under "Why can't we have... EVERYTHING?"; a held breath under "And why would anyone BURY
    their money?!" (high tremolo, no resolution, two celesta wobbles as the pinecone wobbles); and a warm G major chord with a harp sweep and
    glockenspiel when the title appears."""
    bpm = 100; b2s = 60 / bpm
    s = Song(bpm); n = secs(sec, bpm) + 2
    W, Q, T = (round(m / b2s * 2) / 2 for m in (marks['n02'], marks['n03'], marks['n04']))
    Q2 = round(marks['n03a'] / b2s * 2) / 2 if 'n03a' in marks else T
    pz = s.track(P['pizz'], vol=84, rev=45, pan=50); bn = s.track(P['bassoon'], vol=76, rev=60, pan=70)
    gl = s.track(P['glock'], vol=60, rev=70, pan=84); tr_ = s.track(P['tremolo'], vol=60, rev=92)
    st = s.track(P['slowstr'], vol=68, rev=90); hp = s.track(P['harp'], vol=80, rev=85, pan=40)
    ce = s.track(P['celesta'], vol=56, rev=92, pan=86); dr = s.track(0, drum=True, vol=54, rev=40)
    for i, nm in enumerate(('E5', 'G5', 'B5', 'E6')): gl.n(i * .4, 1.4, nm, 68)              # the banner
    b = 2
    while b < W - 1:
        for k, nm in enumerate(('E3', 'B3', 'G3', 'B3')):
            if b + k < W - .5: pz.n(b + k, .35, nm, 66 + (8 if k == 0 else 0))
        b += 4
    bn.mel(2, 'E3:1 F#3:1 G3:1 A3:1 | B3:1.5 A3:.5 G3:1 F#3:1', 60)                           # worried
    for x in (2.5, 4.5): gl.n(x, .2, 'B6', 30)
    for p in (midi('B4'), midi('E5'), midi('G5')): tr_.n(W, max(1, Q - W), p, 36)              # "Nobody can see..."
    ce.n(W + .5, 1.5, 'E7', 36); ce.n(W + 2, 1.5, 'B6', 32)
    for k, nm in enumerate(('E3', 'G3', 'A3', 'B3', 'C4', 'D4', 'D#4')):                      # the lift
        if Q + k * .5 < Q2 - .2: pz.n(Q + k * .5, .3, nm, 58 + k * 4)
    for p in (midi('A3'), midi('C4'), midi('F#4')): st.n(Q, max(1, Q2 - Q), p, 44)
    if Q2 < T:                                                                                  # the cliffhanger
        for p in (midi('D#5'), midi('F#5'), midi('A5')): tr_.n(Q2, max(1, T - Q2), p, 34)
        for x, nm in ((T - 2.5, 'B6'), (T - 2.0, 'C7'), (T - 1.5, 'B6')): ce.n(x, .6, nm, 40)  # the pinecone wobbles
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5']): hp.n(T + j * .08, 4, p, 72 - j * 2)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(T + .25 + i * .25, 2, nm, 62)
    for p in chord('G', 3) + chord('G', 4): st.n(T, 4.5, p, 60)
    dr.n(T, 2, DR['tri'], 54)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    T0 = S('e05')
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck); cues butt against each other, none overlap
    return [
        ('frostflight', cue_frostflight, 0.0, S('c00b') + .5, -14, 0, .12, True),      # frame one; dead as the frost lands
        ('frostflight2', cue_frostflight, S('c00d') + 1.0, S('c02') + .15, -15, .2, .15, True),  # silence for the peephole
        ('unravel', cue_unravel, S('c02') + .15, S('c04'), -14, 0, .5, True),
        ('brrr', cue_brrr, S('c04'), S('c06'), -18, .3, .4, True),
        ('felix', cue_fenton, S('c07') - .1, S('c07a') + .1, -16, .2, .1, True),       # the icicle lands in silence
        ('choice', cue_choice, S('c08'), S('c10'), -18, .2, .4, True),
        ('hook', cue_hook, S('c10'), S('t00'), -14, 0, .3, False),
        ('title', cue_title, S('t00'), S('t01') + 3.4, -9, 0, 1.4, False),
        ('thaw', cue_thaw, S('t01') + 3.4, S('a00'), -14, 0, .4, False),
        ('leafshawl', cue_leafshawl, S('a00'), S('a02a'), -19, .2, .3, True),
        ('spider1', cue_spider, S('a02a'), S('a02b') - .1, -21, .2, .3, True),          # the twist's first clue
        ('leafshawl2', cue_leafshawl, S('a02b') - .1, S('a05b'), -19, .2, .3, True),
        ('flashback', cue_flashback, S('a05b'), S('a06'), -15, 0, .3, False),
        ('banter', cue_tiptoe, S('a06'), S('a11a') + .1, -22, .3, .3, True),           # silence for knock-knock
        ('moss', cue_morning, S('a12'), S('a18a') + 1.0, -21, 1.2, .3, True),
        ('dewdrop', cue_dewdrop, S('a18a') + 1.1, S('a18g'), -20, .1, .08, True),       # dead for the shiver tune
        ('joy1', cue_joy, S('a18h') - .1, E('a18j') + .3, -17, .1, .4, True),          # then silence for the melt
        ('moss2', cue_morning, S('a18m'), S('a21'), -21, .8, .6, True),                 # Hazel's tail-blanket
        ('sortit', cue_sortit, S('a21'), S('s00'), -14, 0, .4, False),
        ('basketsort', cue_basketsort, S('s00'), S('s01'), -12, 0, .4, False),
        ('lab', cue_lab, S('s01'), S('s15'), -22, .3, .5, True),
        ('beetle', cue_beetle, S('s15'), S('s16'), -14, 0, .3, False),
        ('lab2', cue_lab, S('s16'), S('s17'), -23, .2, .6, True),
        ('tricky', cue_tiptoe, S('s17'), S('s19'), -20, .3, .6, True),
        ('heart', cue_heart, S('s19'), S('s24'), -22, .8, .5, True),
        ('house', cue_house, S('s24'), S('s25'), -14, 0, .3, False),
        ('needsfirst', cue_needsfirst, S('s25'), S('r00'), -21, .6, 1.2, True),
        ('wonder', cue_wonder, S('r00'), S('r02'), -18, 1.2, 1.0, True),
        ('desert', cue_desert, S('r02'), S('r07'), -19, 1.0, 1.2, True),
        ('enough', cue_enough, S('r07'), S('r09'), -18, .6, 1.0, True),
        ('robe', cue_robe, S('r09'), S('r16'), -18, 1.0, .5, True),
        ('verses', cue_verses, S('r16'), S('r18'), -19, .2, .6, True),
        ('virtue', cue_virtue, S('r18'), S('r19'), -14, 0, .5, False),
        ('prudence', cue_prudence, S('r19'), E('r20'), -20, .6, 1.0, True),
        ('shop', cue_shop, S('b00'), S('b03'), -22, .4, .5, True),
        ('felix2', lambda sec: cue_fenton(sec, soft=True), S('b03'), S('b06'), -19, .3, .6, True),
        ('mend', cue_mend, S('b06'), S('b08b') + .1, -20, .8, .4, True),               # silence for tap-tap-tap
        ('spider2', cue_spider, S('b08b') + 2.2, S('b09') - .1, -18, 0, .5, True),      # THE TWIST: the ball rolls in
        ('mend2', cue_mend, S('b09') - .1, S('b10'), -21, .8, .4, True),
        ('payoff', cue_payoff, S('b10'), S('b12'), -15, 0, .2, True),
        ('montage', cue_montage, S('b12'), E('b13'), -14, 0, .4, False),
        ('tender', cue_tender, E('b13'), S('b17'), -19, .2, .6, True),
        ('stripe', cue_stripe, S('b17'), S('b19a'), -17, 0, .3, True),                 # the kazoo plays alone
        ('pitch', cue_pitch, S('b19b') - .1, S('b20') - .1, -20, .1, .4, True),         # "Sammy's Scarf 2.0!"
        ('magpies', cue_magpies, S('b20'), S('b23a') - .1, -19, .1, .3, True),          # silence: "You still owe me a coin."
        ('exit', cue_exit, S('b23b') + .1, S('b23c') + 1.6, -17, .05, .05, True),      # dead on the FLUMP...
        ('exit2', cue_exit, S('b23c') + 1.9, S('b24') - .1, -17, 0, .6, True),          # ...and off on his tail
        ('friends', cue_friends, S('b24'), S('b30') - .3, -20, .2, .8, True),
        ('prayer', cue_prayer, S('b30') - .3, E('b34') + .4, -24, 1.2, 1.0, True),     # silence for tap-tap at the window
        ('magpies2', cue_magpies, S('b34b') - .1, E('b34d') + .3, -21, .1, .3, True),   # "Like it... want it... NEED it!"
        ('joy2', cue_joy, S('b34g') - .1, E('b35'), -17, .1, 1.0, True),               # after the gulp
        ('owl', cue_owl, S('o00'), S('o11'), -24, .5, 1.2, True),
        ('sprouts', cue_musicbox, S('o11'), S('k00'), -23, .8, .8, True),
        ('challenge', cue_challenge, S('k00'), S('q00'), -17, 0, 1.0, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.0, True),
        ('lullaby', cue_lullaby, S('m00'), E('m00'), -11, 0, 1.4, False),
        ('hazelnight', cue_hazelnight, S('e00'), E('e04') - .2, -23, .8, .6, True),
        ('question', cue_question, E('e04') - .2, T0, -14, 0, .3, False),
        ('teaser', lambda sec: cue_teaser(sec, dict(n02=S('n02') - T0, n03=S('n03') - T0, n03a=S('n03a') - T0,
                                                    n04=S('n04') - T0)),
         T0, E('n04'), -14, 0, .6, True),
        ('grownups', cue_grownups, S('e06'), S('x00'), -22, .6, .6, True),
        ('tag', lambda sec: cue_spider(sec, night=True), S('x00') + .4, S('x04') + .1, -22, .8, .4, True),
        # the four thumbs up and "Ha! Both!" land in silence (crickets), then the outro
        ('outro', cue_outro, S('z00'), tl['total'], -15, .2, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(frostflight=-28, unravel=-28, brrr=-31, felix=-28, choice=-30, hook=-25, title=-25.5, thaw=-27,
                leafshawl=-30, flashback=-27, banter=-31, moss=-31, sortit=-26, basketsort=-24, lab=-32, beetle=-27,
                lab2=-33, tricky=-31, heart=-32, house=-26, needsfirst=-31, wonder=-30, desert=-30, enough=-30,
                robe=-30, verses=-31, virtue=-26, prudence=-31, shop=-31, felix2=-30, mend=-31, payoff=-28,
                montage=-27, tender=-31, stripe=-29, magpies=-29, friends=-31, prayer=-34, owl=-33, sprouts=-32,
                challenge=-29, recap=-31, lullaby=-25, hazelnight=-32, question=-26, teaser=-26, grownups=-33,
                outro=-24,
                # fun pass
                frostflight2=-28, spider1=-31, leafshawl2=-30, dewdrop=-29, joy1=-28, moss2=-31, spider2=-29,
                mend2=-31, pitch=-28, exit=-27, exit2=-27, magpies2=-29, joy2=-28, tag=-32)
SONG_AT = dict(title='t00', hum='b13', song='m00')
SONG_LUFS = dict(title=-19.5, hum=-21.0, song=-19.5)
SONG_WET = dict(title=.16, hum=.20, song=.22)
# sfx files are peak-normalized; these levels bring each to roughly -32 (ambiences) .. -24 LUFS (accents)
SFX_DB = dict(e4_basket=-11, e4_basket_lift=-9, e4_bling=-15, e4_boots=-10, e4_breath=-13, e4_chatter=-12,
              e4_desert=-15, e4_erase=-14, e4_eyebrow=-24, e4_fizz=-10, e4_flop=-6, e4_frost=-15, e4_gasp=-11,
              e4_gather=-10, e4_gust=-15, e4_inhale=-16, e4_kazoo=-11, e4_land=-10, e4_leaf=-11, e4_manna=-19,
              e4_needles=-8, e4_paperbag=-11, e4_peek=-12, e4_scribble=-17, e4_shuffle=-13, e4_skitter=-5,
              e4_slide_down=-20, e4_snag=-8, e4_snap=-4, e4_stone=-8, e4_stove=-10, e4_switch=-12, e4_thaw=-8,
              e4_tinny=-24, e4_unravel=-12, e4_vane=-16, e4_water=-16, e4_wind=-16, e4_windup=-9, e4_yarn=-13,
              # fun pass
              e4_toboggan=-12, e4_frost_lens=-15, e4_squeak=-12, e4_icicle=-14, e4_flick=-12, e4_tiptoe=-16,
              e4_knock=-10, e4_bead=-15, e4_chime=-14, e4_chime_tune=-12, e4_melt=-14, e4_drip=-15, e4_fluff=-15,
              e4_tap=-12, e4_roll=-12, e4_bump=-10, e4_pat=-14, e4_claps=-13, e4_gulp=-12, e4_tinychatter=-16,
              sign_flip=-13, clank=-11,
              clack=-13, badge=-14, correct=-16, acorn_pop=-15, crickets=-21, flip=-12, pop=-14, shutter=-14, stamp=-8, stopwatch=-10, ting=-15, zip=-13)
