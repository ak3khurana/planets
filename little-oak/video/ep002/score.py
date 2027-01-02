"""Original score for EP002 "What Is Money, Anyway?", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Shared cues come from Episode 1 (the series sound: title, lab, owl, challenge,
recap, grown-ups, outro, Felix's clarinet); the new ones are written for this story:

  boulder    frame one: the shared banjo chase under the rolling boulder, stopping dead on the KA-THUNK
  curious    cold open: one pizzicato pluck, then a tiptoeing question (Sammy and his big rock)
  notes      a harp and string bed under Sammy's four notes; the shop holds its breath
  deflate    a sad-balloon bassoon slide
  trading    Act One shop polka (accordion, tuba), Benny's big entrance
  chase      the banjo montage (shared), then Felix's clarinet at his stall
  trudge     Benny staggers back: a weary tuba walk
  trombone   wah-wah-waaah
  hosting    "I'm HOSTING?!": a brass ta-da inside the flour cloud
  joy        the two joyful-laughter moments (shared folk trot from Episode 1)
  gameshow   the Seed Lab's game-show fanfare
  tangle     the barter triangle: three voices that keep missing each other
  payoff     coins added: clink-clink-clink, ta-da!
  egypt      the granary: harp, nylon "oud", frame drum, a modal flute
  tears      Joseph: a solo cello lament over soft strings
  sack       silver in the sack's mouth: hushed tremolo suspense
  tender     Jacob and "double money": warm strings and horn
  lydia      the engraving-style market: harpsichord, flute, anvil taps
  virtue     Virtue Spotlight sting (D major glock + strings)
  press      Felix's clarinet theme with a printing-press percussion layer (ka-chunk, ka-chunk)
  chaos      the press bursts: xylophone runs, timpani, a cymbal swell
  sheriff    a western shuffle for Sheriff Goose (steel guitar, harmonica, clip-clop), also under each goose sighting
  pitch      Benny's BEAN-iant idea: Felix's bouncy clarinet (shared), cut dead on "It's worthless!"
  exit       Felix's Fast EXIT by paper airplane (shared galop)
  mystery    the twist builds: detective pizzicato on tiptoe (shared)
  shygoose   "Couldn't work up the nerve to ask": the Sheriff's harmonica tune, slow and sweet, no clip-clop
  journey    the coin's journey: flowing pizzicato, glock and flute, building with each hand-off
  seed       Mrs. Turnip's idea: piano, with the waltz's "Wisdom's better" phrase on flute (Sammy's voice)
  waltz      the memory-verse song accompaniment (3/4, D major, 96 BPM; see songdefs.py)
  night      Benny counting coins: a hushed celesta lullaby that turns slightly too precious
  (Sunset Surprise: Felix's clarinet, soft; then 'seed' for Mrs. Turnip's kindness; the bassoon 'question' button)
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, ending, bars_for,  # noqa: E402
                   THEME_A, THEME_CH, FELIX_MEL, FELIX_CH,
                   cue_chase, cue_fenton, cue_sting, cue_title, cue_morning, cue_lab, cue_wonder, cue_verses,
                   cue_heart, cue_prayer, cue_owl, cue_musicbox, cue_challenge, cue_recap, cue_shop, cue_question,
                   cue_nexttime, cue_grownups, cue_outro, cue_joy, cue_pitch, cue_exit, cue_mystery)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep002_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


# ───────── cold open ─────────
def cue_curious(sec):
    s = Song(92); n = bars_for(sec, 92) * 4
    pz = s.track(P['pizz'], vol=92, rev=55, pan=54); gl = s.track(P['glock'], vol=56, rev=75, pan=82)
    cl = s.track(P['clarinet'], vol=62, rev=60, pan=30)
    pz.n(0, .6, 'D4', 96)                                  # the single curious pluck
    prog = [('D', 4), ('Em', 4), ('A7', 4), ('D', 4)]
    for b, c, d in expand(prog, n - 4):
        tones = chord(c, 3)
        for k, x in enumerate((0, 1, 2, 3)):
            if x < d: pz.n(4 + b + x, .3, tones[k % len(tones)] + (12 if k % 2 else 0), 70)
    b = 4
    while b < n - 1:
        b = gl.mel(b, 'F#5:1.5 A5:.5 R:2 | G5:1.5 B5:.5 R:2 | A5:.5 G5:.5 E5:.5 C#5:.5 A4:1 R:1 | D5:1 R:3', 58)
        if b < n - 1: b = cl.mel(b, 'A4:1.5 F#4:.5 R:2 | B4:1.5 G4:.5 R:2 | C#5:.5 B4:.5 A4:.5 G4:.5 E4:1 R:1 | D4:1 R:3', 56)
    return s


def cue_notes(sec):
    """Under Sammy's four notes (90 BPM: A4 at .5, D5 at 1.5, C#5 at 2.5, D5 at 3.5 held), then the frozen shop."""
    s = Song(SD.NOTES_BPM); n = int(math.ceil(sec / (60 / SD.NOTES_BPM)))
    hp = s.track(P['harp'], vol=84, rev=90, pan=36); st = s.track(P['slowstr'], vol=70, rev=95, cho=30)
    gl = s.track(P['glock'], vol=50, rev=90, pan=86); oo = s.track(P['oohs'], vol=46, rev=95)
    for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4']): hp.n(.5 + j * .07, 3, p, 62 - j * 2)
    for j, p in enumerate(['A2', 'E3', 'A3', 'C#4', 'E4']): hp.n(2.5 + j * .07, 1.5, p, 58 - j * 2)
    for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): hp.n(3.5 + j * .07, 5, p, 64 - j * 2)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(.5, 2, p, 40)
    for p in voicing('A', midi('C#4')) + [midi('A2')]: st.n(2.5, 1, p, 46)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(3.5, n - 3.5, p, 54)
    for p in voicing('D', midi('A3')): oo.n(3.5, n - 3.5, p, 38)
    for j, p in enumerate(['A5', 'D6', 'F#6', 'A6']): gl.n(5.5 + j * .5, 3, p, 44 - j * 3)   # the shop holds its breath
    s.length = n
    return s


def cue_deflate(sec):
    s = Song(100); bn = s.track(P['bassoon'], vol=100, rev=40); tb = s.track(P['tuba'], vol=90, rev=30)
    for k, nm in enumerate(['D3', 'C#3', 'C3', 'B2', 'Bb2', 'A2']): bn.n(k * .3, .34, nm, 90 - k * 4)
    bn.n(1.8, 1.6, 'Ab2', 70); tb.n(1.8, 1.6, 'Ab1', 60)
    s.length = 4
    return s


# ───────── act one ─────────
def cue_trading(sec):
    """Shop polka in D for Benny's big entrance (accordion tune, tuba oom-pah, pizzicato off-beats)."""
    s = Song(116, swing=.1); n = bars_for(sec, 116) * 4
    ac = s.track(P['accordion'], vol=80, rev=50, pan=40); bs = s.track(P['tuba'], vol=82, rev=30)
    pz = s.track(P['pizz'], vol=66, rev=40, pan=80); dr = s.track(0, drum=True, vol=56)
    prog = [('D', 4), ('A7', 4), ('D', 4), ('A7', 2), ('D', 2), ('G', 4), ('D', 4), ('E7', 4), ('A7', 4)]
    bass(bs, prog, 0, n, 'oompah', octave=2, vel=80)
    for b, c, d in expand(prog, n):
        for x in (1, 3):
            if x < d: [pz.n(b + x, .3, p, 58) for p in chord(c, 4)]
    grid(dr, 0, n, {'wbhi': [1, 3]}, 48)
    tune = ('F#4:.5 A4:.5 D5:1 C#5:.5 B4:.5 A4:1 | G4:.5 A4:.5 B4:1 A4:2 | F#4:.5 A4:.5 D5:1 F#5:.5 E5:.5 D5:1 | C#5:1 E5:1 D5:2 | '
            'B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:1 | A4:.5 D5:.5 F#5:1 D5:2 | G#4:.5 B4:.5 E5:1 D5:.5 C#5:.5 B4:1 | A4:1 C#5:1 E5:2')
    b = 0
    while b < n - 1: b = ac.mel(b, tune, 70)
    return s


def cue_felixstall(sec):
    return cue_fenton(sec)


def cue_trudge(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    tu = s.track(P['tuba'], vol=96, rev=40); bn = s.track(P['bassoon'], vol=80, rev=50, pan=70)
    dr = s.track(0, drum=True, vol=60)
    prog = [('Dm', 4), ('A7', 4), ('Dm', 4), ('Gm', 2), ('A7', 2)]
    for b, c, d in expand(prog, n):
        r = chord(c, 1)[0] + 12
        for x in range(int(d)): tu.n(b + x, .7, r if x % 2 == 0 else r + 7, 84 - (x % 2) * 10)
    grid(dr, 0, n, {'brush': [1, 3]}, 50)
    b = 0
    while b < n - 1: b = bn.mel(b, 'A3:1 F3:1 D3:2 | E3:1 G3:1 C#3:2 | A3:1 F3:1 D3:2 | Bb3:1 G3:1 A3:2', 70)
    return s


def cue_trombone(sec):
    s = Song(80); tb = s.track(P['trombone'], vol=112, rev=50); tu = s.track(P['tuba'], vol=80, rev=40)
    for k, nm in enumerate(['G3', 'F#3', 'F3']): tb.n(k * 1.0, .9, nm, 100)
    for k in range(10): tb.n(3 + k * .18, .2, 'E3' if k % 2 == 0 else 'Eb3', 96 - k * 3)   # the wobbling last note
    tu.n(3, 1.9, 'E2', 70)
    s.length = 6
    return s


def cue_hosting(sec):
    s = Song(120); br = s.track(P['brass'], vol=104, rev=60); dr = s.track(0, drum=True, vol=90)
    for p in chord('D', 4): br.n(0, .3, p, 96); br.n(.5, 1.6, p + 2, 104)
    dr.n(.5, 1, DR['crash'], 96)
    s.length = 3
    return s


# ───────── seed lab ─────────
def cue_gameshow(sec):
    s = Song(132); tp = s.track(P['trumpet'], vol=104, rev=60, pan=60); br = s.track(P['brass'], vol=92, rev=60)
    gl = s.track(P['glock'], vol=74, rev=70, pan=86); dr = s.track(0, drum=True, vol=92)
    tp.mel(0, 'D5:.5 F#5:.5 A5:.5 D6:1.5 B5:.5 C#6:.5 D6:2', 104)
    for x, c in ((0, 'D'), (1.5, 'G'), (3.5, 'A'), (4.5, 'D')): [br.n(x, 1, p, 92) for p in chord(c, 4)]
    for k in range(8): dr.n(k * .25, .2, DR['snare'], 60 + k * 5)
    dr.n(4.5, 2, DR['crash'], 110); dr.n(4.5, 1, DR['kick'], 100)
    for j, p in enumerate(['D6', 'F#6', 'A6', 'D7']): gl.n(4.5 + j * .12, 2, p, 70)
    s.length = 7
    return s


def cue_tangle(sec):
    """Three instruments chase each other round the barter triangle, never landing together."""
    s = Song(100); n = bars_for(sec, 100) * 4
    pz = s.track(P['pizz'], vol=86, rev=50); cl = s.track(P['clarinet'], vol=70, rev=50, pan=30)
    ob = s.track(P['oboe'], vol=66, rev=50, pan=64); fl = s.track(P['flute'], vol=62, rev=55, pan=94)
    prog = [('Am', 4), ('E7', 4)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=78)
    fig = 'E5:.5 C5:.5 A4:.5 R:1.5'
    for b in range(0, n - 1, 4):
        cl.mel(b, fig, 64, oct_shift=-1); ob.mel(b + 1.33, 'F5:.5 D5:.5 B4:.5 R:1', 60); fl.mel(b + 2.67, 'G#5:.5 E5:.5 B4:.5', 58)
    return s


def cue_payoff(sec):
    s = Song(120); gl = s.track(P['glock'], vol=84, rev=70, pan=80); br = s.track(P['brass'], vol=96, rev=60)
    st = s.track(P['strings'], vol=82, rev=80); dr = s.track(0, drum=True, vol=86)
    for x, nm in ((0, 'D6'), (1.6, 'F#6'), (3.2, 'A6')): gl.n(x, .8, nm, 80)    # one bright note per trade
    for p in chord('D', 4) + [midi('D5'), midi('F#5')]: br.n(4.6, 2.4, p, 100)
    for p in chord('D', 3): st.n(4.6, 3, p, 76)
    dr.n(4.6, 2, DR['crash'], 104)
    s.length = 8
    return s


# ───────── ring window ─────────
def cue_egypt(sec):
    s = Song(84); n = bars_for(sec, 84) * 4
    hp = s.track(P['harp'], vol=82, rev=80, pan=36); gt = s.track(P['nylon'], vol=80, rev=60, pan=60)
    fl = s.track(P['flute'], vol=66, rev=85, pan=82); st = s.track(P['slowstr'], vol=60, rev=90)
    dr = s.track(0, drum=True, vol=58)
    prog = [('Dm', 4), ('Eb', 4), ('Dm', 4), ('C', 2), ('Dm', 2)]   # a touch of the Phrygian
    pad(st, prog, 0, n, octave=3, vel=46)
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, .5, 1.5, 2, 3)):
            if x < d: gt.n(b + x, .4, tones[k % 3] + (12 if k > 2 else 0), 60)
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=50, span=2.5)
    grid(dr, 0, n, {'tomlo': [0, 1.5], 'tomhi': [2.5, 3]}, 52)
    b = 4
    while b < n - 1: b = fl.mel(b, 'D5:1.5 Eb5:.5 F5:1 E5:.5 D5:.5 | C#5:2 D5:2 | F5:1 G5:.5 F5:.5 Eb5:1 D5:1 | C5:1 Bb4:1 A4:2', 60) + 4
    return s


def cue_tears(sec):
    s = Song(56); n = bars_for(sec, 56) * 4
    ce = s.track(P['cello'], vol=96, rev=85, pan=60); st = s.track(P['slowstr'], vol=66, rev=95)
    hp = s.track(P['harp'], vol=54, rev=90, pan=30)
    prog = [('Bm', 4), ('G', 4), ('D', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=3, vel=44)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=40, span=3)
    ce.mel(0, 'F#3:3 E3:.5 D3:.5 | D3:2 B2:2 | A3:3 G3:.5 F#3:.5 | E3:4 | F#3:2 B3:2 | D4:3 C#4:1 | B3:4', 80)
    return s


def cue_sack(sec):
    s = Song(70); n = bars_for(sec, 70) * 4
    tr_ = s.track(P['tremolo'], vol=74, rev=85); ce = s.track(P['cello'], vol=74, rev=70, pan=60)
    gl = s.track(P['celesta'], vol=48, rev=90, pan=86)
    for b in range(0, n, 4):
        for p in (midi('B3'), midi('D4'), midi('F4')): tr_.n(b, 3.9, p + (1 if (b // 4) % 2 else 0), 54 + min(18, b * 2))
        ce.n(b, 3.9, 'B1' if (b // 4) % 2 == 0 else 'C2', 66)
    gl.n(.5, 2, 'F6', 50); gl.n(1, 2, 'B6', 40)     # the silver glints
    return s


def cue_tender(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    st = s.track(P['strings'], vol=80, rev=88); hn = s.track(P['horn'], vol=72, rev=80, pan=70)
    hp = s.track(P['harp'], vol=60, rev=85, pan=36)
    prog = [('D', 4), ('G', 4), ('Bm', 4), ('A', 4), ('G', 4), ('D', 4), ('Em', 2), ('A', 2), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=52)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.667, octave=3, vel=46, span=2)
    b = 4
    while b < n - 1: b = hn.mel(b, 'A4:2 B4:1 A4:1 | D5:3 C#5:1 | B4:2 A4:1 F#4:1 | E4:4 | D4:2 E4:1 F#4:1 | A4:3 G4:1 | F#4:2 E4:2 | D4:4', 66) + 4
    return s


def cue_lydia(sec):
    s = Song(104); n = bars_for(sec, 104) * 4
    hc = s.track(P['harpsi'], vol=70, rev=55, pan=40); fl = s.track(P['flute'], vol=66, rev=70, pan=80)
    pz = s.track(P['pizz'], vol=74, rev=40); dr = s.track(0, drum=True, vol=56)
    prog = [('D', 4), ('E', 4), ('D', 4), ('A', 4)]                 # Lydian colour: the raised fourth (G#)
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=70)
    arp(hc, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=50, span=1)
    grid(dr, 0, n, {'cowbell': [0], 'wbhi': [2]}, 44)              # the craftsman's anvil taps
    b = 0
    while b < n - 1: b = fl.mel(b, 'A5:.5 G#5:.5 F#5:.5 E5:.5 F#5:1 D5:1 | E5:.5 F#5:.5 G#5:.5 A5:.5 B5:2 | A5:.5 F#5:.5 D5:.5 E5:.5 F#5:1 A5:1 | G#5:1 E5:1 A5:2', 60)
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
def cue_press(sec, soft=False):
    """Felix's clarinet theme with the press clattering in time: ka-CHUNK on 2 and 4, a ratchet on the 'and'."""
    s = Song(104, swing=.16); n = bars_for(sec, 104) * 4
    cl = s.track(P['clarinet'], vol=96, pan=74, rev=50)
    bs = s.track(P['pizz'], vol=96, pan=60, rev=30); vb = s.track(P['vibes'], vol=58, pan=40, rev=60)
    dr = s.track(0, drum=True, vol=70)
    bass(bs, FELIX_CH, 0, n, 'walk', octave=2, vel=92)
    grid(dr, 0, n, {'wblo': [1, 3], 'cowbell': [1.5, 3.5], 'rim': [0, 2], 'shaker': [.5, 2.5]}, 64)
    for b, c, d in expand(FELIX_CH, n):
        for x in (1.5, 3.5):
            if x < d: [vb.n(b + x, .4, p, 50) for p in chord(c, 4)]
    b = 0; k = 0
    while b < n - 1:
        if k % 2: b += 16
        else: b = cl.mel(b, FELIX_MEL, 94)
        k += 1
    return s


def cue_chaos(sec):
    s = Song(160); n = bars_for(sec, 160) * 4
    xy = s.track(P['xylo'], vol=86, rev=40, pan=80); st = s.track(P['strings'], vol=84, rev=60)
    tm = s.track(P['timp'], vol=100, rev=50); dr = s.track(0, drum=True, vol=90)
    for b in range(0, n, 2):
        xy.mel(b, 'A5:.25 C6:.25 E6:.25 A6:.25 G#6:.25 E6:.25 C6:.25 B5:.25', 74 + (b % 4) * 3)
    for b in range(0, n, 4):
        for p in (midi('A3'), midi('C4'), midi('Eb4'), midi('F#4')): st.n(b, 3.9, p, 70)
    for k in range(int(n * 4)): tm.n(k * .25, .25, 'A1' if k % 2 else 'E2', 50 + (k * 60) // max(1, n * 4))
    dr.n(n - 4, 3, DR['crash'], 112)
    return s


def cue_sheriff(sec):
    s = Song(112, swing=.18); n = bars_for(sec, 112) * 4
    gt = s.track(P['steel'], vol=84, pan=40, rev=40); hm = s.track(22, vol=74, pan=78, rev=55)   # harmonica
    bs = s.track(P['abass'], vol=88, rev=25); dr = s.track(0, drum=True, vol=66)
    prog = [('G', 4), ('C', 4), ('G', 4), ('D7', 4)]
    strum(gt, prog, 0, n, rhythm=((0, .5), (1, .5), (1.5, .5), (2, .5), (3, .5), (3.5, .5)), octave=3, vel=58)
    bass(bs, prog, 0, n, 'root5', vel=80)
    grid(dr, 0, n, {'wbhi': [0, 1, 2, 3], 'wblo': [.5, 1.5, 2.5, 3.5]}, 54)     # clip-clop
    b = 4
    while b < n - 1: b = hm.mel(b, 'D5:1 B4:.5 G4:.5 A4:1 B4:1 | C5:1.5 E5:.5 D5:2 | B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:1 | A4:1 C5:1 B4:2', 60) + 8
    return s


def cue_shygoose(sec):
    """The Sheriff confesses he wanted a back scratcher all along: his harmonica tune at half the swagger."""
    s = Song(84, swing=.12); n = bars_for(sec, 84) * 4
    gt = s.track(P['steel'], vol=70, pan=40, rev=70); hm = s.track(22, vol=70, pan=70, rev=80)   # harmonica
    cel = s.track(P['celesta'], vol=52, rev=85, pan=84)
    prog = [('G', 4), ('C', 4), ('G', 4), ('D7', 4)]
    strum(gt, prog, 0, n, rhythm=((0, 1), (2, 1)), octave=3, vel=46)
    hm.mel(0, 'D5:1.5 B4:.5 G4:1 A4:1 | C5:2 E5:1 D5:1 | B4:1.5 G4:.5 A4:2', 54)
    for k in range(0, n, 4): cel.n(k + 3, 1, 'B5' if (k // 4) % 2 == 0 else 'D6', 44)
    return s


def cue_journey(sec):
    """One coin, four hands: a flowing tune that adds a voice at every hand-off and lands on a chime."""
    s = Song(108); n = bars_for(sec, 108) * 4
    pz = s.track(P['pizz'], vol=86, rev=50, pan=50); gl = s.track(P['glock'], vol=66, rev=70, pan=84)
    fl = s.track(P['flute'], vol=70, rev=75, pan=70); st = s.track(P['strings'], vol=70, rev=80)
    hp = s.track(P['harp'], vol=64, rev=80, pan=30)
    prog = [('D', 4), ('Bm', 4), ('G', 4), ('A', 4)]
    arp(pz, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=62, span=1)
    arp(hp, prog, 8, max(0, n - 8), pat=(0, 2, 4, 2), sub=1, octave=3, vel=48, span=2.5)
    pad(st, prog, 16, max(0, n - 16), octave=3, vel=50)
    tune = 'F#5:1 A5:1 D6:1 A5:1 | B5:1 F#5:1 D5:2 | G5:1 B5:1 D6:1 B5:1 | A5:1 E5:1 C#5:2'
    b = 0; k = 0
    while b < n - 1:
        b = (gl if k % 2 == 0 else fl).mel(b, tune, 60 if k % 2 == 0 else 62, oct_shift=0 if k % 2 == 0 else -1); k += 1
    return s


def cue_seed(sec):
    """Mrs. Turnip's idea: soft piano; the flute hums the waltz's 'Wisdom's better, better than gold' (Sammy's voice)."""
    s = Song(72); n = bars_for(sec, 72) * 4
    pn = s.track(P['piano'], vol=82, rev=75, pan=54); st = s.track(P['slowstr'], vol=62, rev=90)
    fl = s.track(P['flute'], vol=60, rev=85, pan=76)
    prog = [('G', 4), ('D', 4), ('Em', 4), ('A7', 4), ('D', 4)]
    arp(pn, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=54, span=2)
    pad(st, prog, 0, n, octave=3, vel=44)
    fl.mel(4, 'D5:2 B4:1 A4:2 F#4:1 G4:1.5 B4:.5 C#5:1 D5:4', 56)
    return s


# ───────── memory verse song ─────────
def cue_waltz(sec):
    """The Proverbs 16:16 waltz (D major, 3/4, 96 BPM; the voices are built by songs.py from songdefs.py).
    Intro: a music box plays the solo's tune over harp. Verse: the classic oom-pah-pah (bass on 1, pizzicato
    strings on 2 and 3), harp rolling eighths, a soft triangle on each downbeat, and the tune doubled very
    softly an octave up on the music box. Line 2 blooms with strings and oohs; Sammy's solo strips back to
    harp and music box so his voice shines, with a fiddle answer; the last line brings everyone in, the
    fiddle singing a counter-line, and the tag closes on a rolled harp chord and a twinkling music box."""
    s = Song(SD.SONG_BPM); M = SD.SONG_METER; O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS
    CH = SD.SONG_CHORDS
    mb = s.track(P['musicbox'], vol=84, rev=88, pan=60)
    gl = s.track(P['glock'], vol=56, rev=88, pan=88)
    hp = s.track(P['harp'], vol=80, rev=85, pan=32)
    pz = s.track(P['pizz'], vol=82, rev=60, pan=70)
    bs = s.track(P['abass'], vol=90, rev=35)
    st = s.track(P['slowstr'], vol=76, rev=92, cho=30, pan=74)
    oo = s.track(P['oohs'], vol=58, rev=95, cho=40, pan=44)
    fd = s.track(P['fiddle'], vol=74, rev=85, pan=84)
    dr = s.track(0, drum=True, vol=62, rev=50)
    spans = [(b0, c, d) for b0, c, d in expand(CH, n)]

    def chord_at(b):
        for b0, c, d in spans:
            if b0 <= b < b0 + d: return c
        return CH[-1][0]

    solo = (O + 36, O + 48)
    # intro: music box tune over harp
    mb.mel(0, 'A5:2 F#5:1 B5:2 A5:1 F#5:1', 70)
    for b0, c, d in spans:
        if b0 >= O + 6: break
        for j, p in enumerate([root(c, 'D3')] + voicing(c, midi('F#3'))): hp.n(b0 + j * .1, d, p, 54 - j * 2)
    # oom-pah-pah from the first sung downbeat to the end of the singing
    for b in range(O + 6, END):
        c = chord_at(b); x = (b - O) % M
        in_solo = solo[0] <= b < solo[1]
        if x == 0:
            bs.n(b, .95, root(c, 'D2') if root(c, 'D2') <= midi('A2') else root(c, 'D2') - 12, 84 if not in_solo else 64)
            dr.n(b, .5, DR['tri'], 34 if not in_solo else 26)
        elif not in_solo:
            for p in voicing(c, midi('F#3')): pz.n(b, .45, p, 50 if x == 1 else 44)
    # harp: rolling eighths through the chord (up through bar, down at the turn)
    for b0, c, d in spans:
        if b0 < O + 6 or b0 >= END: continue
        tones = [root(c, 'D3')] + voicing(c, midi('A3')) + [x + 12 for x in voicing(c, midi('A3'))][:2]
        x = 0.0; k = 0
        while x < d - 1e-6:
            hp.n(b0 + x, .9, tones[[0, 1, 2, 3, 4, 3][k % 6]], 50 + (8 if k % 6 == 0 else 0)); x += .5; k += 1
    # strings and oohs bloom from line 2, hush for the solo, swell again for the last line
    for b0, c, d in spans:
        if b0 < O + 17 or b0 >= END: continue
        if solo[0] <= b0 < solo[1]:
            for p in voicing(c, midi('D4')): st.n(b0, d * .99, p, 36)
            continue
        v = 50 if b0 < solo[0] else 58
        for p in voicing(c, midi('D4')) + [root(c, 'D3')]: st.n(b0, d * .99, p, v)
        for p in voicing(c, midi('A3')): oo.n(b0, d * .98, p, 40 if b0 < solo[0] else 48)
    # the tune doubled very softly an octave up (music box), so the melody is always clear and in tune
    for line in SD.SONG:
        role, at, notes = line[0], line[1], line[2]
        b = at
        for nm, d, _syl in notes:
            if role == 'SAMMY': mb.n(b, min(d, 1.5), midi(nm) + 12, 40)
            else: mb.n(b, min(d, 1.5), midi(nm) + 12, 34)
            b += d
    # fiddle: answers the solo, then a counter-line over the last line
    fd.mel(solo[1] - 1.5, 'A5:.5 B5:.5 C#6:.5', 58)
    fd.mel(O + 48, 'F#5:3 | D5:3 | C#5:3 | B5:3 | A5:3 | F#5:3', 56)
    # glock sparkles on the line ends
    for x, nm in ((O + 15, 'A6'), (O + 32, 'D7'), (O + 45, 'F#6'), (O + 54, 'A6')): gl.n(x, 2, nm, 50)
    # tag: rolled harp chord, music box twinkle, everyone holds D
    for j, p in enumerate(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']): hp.n(END + j * .1, 5, p, 70 - j * 2)
    for j, nm in enumerate(['D6', 'F#6', 'A6', 'D7']): mb.n(END + 1 + j * .5, 2.5, nm, 60 - j * 3)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(END, 6, p, 56)
    for p in voicing('D', midi('A3')): oo.n(END, 6, p, 44)
    bs.n(END, 5, 'D2', 82); dr.n(END, 3, DR['tri'], 50)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_night(sec):
    s = Song(64); n = bars_for(sec, 64) * 4
    ce = s.track(P['celesta'], vol=74, rev=90, pan=60); st = s.track(P['slowstr'], vol=54, rev=95)
    pz = s.track(P['pizz'], vol=60, rev=60, pan=30); bn = s.track(P['bassoon'], vol=58, rev=70, pan=76)
    prog = [('Dm', 4), ('Gm', 4), ('Dm', 4), ('A7', 4)]
    pad(st, prog, 0, n, octave=3, vel=38)
    for b in range(n): pz.n(b, .2, 'A4' if b % 2 == 0 else 'E4', 36)          # the clock ticks
    b = 0; k = 0
    while b < n - 1:
        b = ce.mel(b, 'A5:1 F5:1 D5:2 | Bb5:1 G5:1 D5:2 | A5:1 F5:1 D5:1 E5:1 | C#5:4', 52)
        if k % 2: bn.mel(b - 16, 'D3:4 | G2:4 | D3:4 | A2:4', 50)
        k += 1
    return s


# ───────── NEXT TIME teaser bed (about 12 s): comic suspense (the coins take charge), then a warm sting on the title ─────────
def cue_teaser(sec, title_at):
    """Bassoon and pizzicato tiptoe in D minor while a clock-like glock ticks (Benny's coins are bossing him),
    clarinet asks a question over the last line, then everything lands on a bright D major chord with a harp
    sweep and glockenspiel when the next episode's title appears."""
    bpm = 104; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2; T = round(title_at / b2s * 2) / 2
    pz = s.track(P['pizz'], vol=86, rev=45, pan=50); bn = s.track(P['bassoon'], vol=80, rev=60, pan=70)
    gl = s.track(P['glock'], vol=60, rev=70, pan=84); cl = s.track(P['clarinet'], vol=66, rev=70, pan=34)
    st = s.track(P['slowstr'], vol=70, rev=90); hp = s.track(P['harp'], vol=80, rev=85, pan=40)
    tm = s.track(P['timp'], vol=78, rev=50); dr = s.track(0, drum=True, vol=56, rev=40)
    for i, nm in enumerate(('D5', 'F5', 'A5', 'D6')): gl.n(i * .5, 1.5, nm, 70)        # the NEXT TIME banner
    b = 2
    while b < T - 2:
        for k, nm in enumerate(('D3', 'A3', 'F3', 'A3')): pz.n(b + k, .4, nm, 70 + (8 if k == 0 else 0))
        gl.n(b + 1, .2, 'A6', 30); gl.n(b + 3, .2, 'A6', 30)                              # tick... tick...
        b += 4
    bn.mel(2, 'D3:1 E3:1 F3:1 G3:1 | A3:2 G3:1 F3:1 | E3:1 F3:1 G3:1 A3:1 | Bb3:3', 66)
    for x in range(2, max(3, int(T) - 1), 4): st.n(x, 4, 'D3', 40); st.n(x, 4, 'A3', 36)
    cl.mel(max(2, T - 4), 'A4:1 Bb4:1 C#5:2', 58)                                             # "turn into a boss?"
    tm.n(max(2, T - 1), .5, 'A1', 60); tm.n(max(2, T - .5), .5, 'A1', 72)
    for j, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5']): hp.n(T + j * .08, 4, p, 72 - j * 2)
    for i, nm in enumerate(('A5', 'D6', 'F#6', 'A6')): gl.n(T + .25 + i * .25, 2, nm, 64)
    for p in chord('D', 3) + chord('D', 4): st.n(T, 4.5, p, 62)
    dr.n(T, 2, DR['tri'], 56)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)
    return [
        ('boulder', cue_chase, 0.0, S('c00b') + .8, -14, 0, .12, True),          # frame one; stops dead on the KA-THUNK
        ('curious', cue_curious, S('c01') - .2, S('c04a') + .1, -18, .3, .3, True),  # silence for the roll-away and the far splash
        ('notes', cue_notes, S('c07'), E('c08') + .3, -14, 0, 1.0, False),
        ('shop', cue_shop, S('c09') - .2, S('c12') + .2, -24, 1.0, .5, True),
        ('deflate', cue_deflate, S('c12') + .1, S('c12') + 2.6, -12, 0, .3, False),
        ('sting', cue_sting, S('c14'), S('c14') + 3.2, -10, 0, .6, False),
        ('title', cue_title, S('t00'), E('t01') + 1.0, -9, 0, 1.0, False),
        ('trading', cue_trading, S('a00'), S('a08') + .2, -20, .2, .6, True),
        ('chase', cue_chase, S('a08'), S('a11a') + .6, -17, .1, .15, True),        # cut for the CHOMP
        ('goose1', cue_sheriff, S('a11d'), E('a11d') + .3, -20, .2, .5, True),     # goose sighting 1
        ('chase2', cue_chase, S('a12'), S('a14a') + .1, -17, .2, .2, True),
        ('goose2', cue_sheriff, S('a14a') + .1, E('a14c') + .3, -22, .3, .4, True),  # goose sighting 2
        ('felixstall', cue_felixstall, S('a15'), E('a17') + .2, -19, .2, .3, True),
        ('trudge', cue_trudge, S('a18'), E('a22'), -22, .4, .4, True),
        ('trombone', cue_trombone, S('a23') + .7, S('a23') + 3.0, -10, 0, .3, False),
        ('morning', cue_morning, S('a24') - .2, S('a34'), -22, 1.4, .8, True),
        ('hosting', cue_hosting, S('a35') + .2, S('a35a') + .9, -14, 0, .6, False),  # then the cloud settles in silence
        ('joy1', cue_joy, S('a35c') - .1, S('a35f') + .1, -17, .2, .3, True),      # stops for Grandpa's non-reaction
        ('gameshow', cue_gameshow, S('s00'), S('s00') + 3.4, -11, 0, .6, False),
        ('lab', cue_lab, S('s01') - .2, S('s01a') - .15, -22, .4, .3, True),       # drops out for the late "Ho. Ho. Ho."
        ('lab1b', cue_lab, E('s01c') + .1, S('s12'), -22, .8, .8, True),
        ('tangle', cue_tangle, S('s12'), S('s16'), -21, .3, .5, True),
        ('payoff', cue_payoff, S('s16') + .2, E('s16') + 1.2, -14, 0, .6, False),
        ('lab2', cue_lab, S('s17') + .3, S('r00') - .2, -24, .8, 1.4, True),
        ('wonder', cue_wonder, S('r00') - .2, S('r06'), -18, 1.5, 1.2, True),
        ('egypt', cue_egypt, S('r06') - .4, S('r09'), -19, 1.0, 1.4, True),
        ('tears', cue_tears, S('r09') - .4, S('r11'), -17, 1.6, 1.2, True),
        ('sack', cue_sack, S('r11') + .4, S('r13'), -21, .8, 1.0, True),
        ('tender', cue_tender, S('r13') - .2, S('r17'), -20, 1.4, 1.0, True),
        ('lydia', cue_lydia, S('r17') - .2, S('r20'), -21, .6, 1.0, True),
        ('verses', cue_verses, S('r20') - .2, S('r24'), -19, 1.4, .8, True),
        ('virtue', cue_virtue, S('r24'), S('r24') + 3.4, -14, 0, .8, False),
        ('press', cue_press, S('b00'), S('b13'), -20, .2, .4, True),
        ('chaos', cue_chaos, S('b13') + .8, E('b14'), -15, .3, .6, False),
        ('sheriff', cue_sheriff, S('b15') + .6, S('b16a') + .2, -21, .4, .4, True),
        ('pitch', cue_pitch, S('b16a') + .2, S('b16d') + .05, -19, .2, .05, True),  # cut dead on "It's worthless!"
        ('fenton', lambda sec: cue_fenton(sec, soft=True), S('b16f') - .1, S('b17a') - .1, -24, .8, .3, True),
        ('exit', cue_exit, S('b17a') + 1.0, S('b17b') + 2.2, -17, .1, .3, True),   # silence for the far splash
        ('mystery', cue_mystery, S('b18'), S('b19') + 3.0, -19, .3, .2, True),     # stops as the neck goes up
        ('shygoose', cue_shygoose, S('b19a') - .2, S('b21') + .2, -21, .6, .4, True),
        ('joy2', cue_joy, S('b21') + .2, S('b22') - .2, -17, .2, .5, True),
        ('journey', cue_journey, S('b22') - .2, E('b26') + .3, -19, .4, 1.0, True),
        ('heart', cue_heart, S('b27') - .2, S('b29') - .2, -23, 1.0, 1.0, True),
        ('prayer', cue_prayer, S('b29') - .4, E('b30') + .3, -24, 1.2, 1.0, True),
        ('seed', cue_seed, S('b32') - .3, S('o00') - .2, -21, 1.4, 1.2, True),
        ('owl', cue_owl, S('o00'), S('o15'), -24, .5, 1.6, True),
        ('sprouts', cue_musicbox, S('o15') - .2, S('k00') - .1, -23, 1.0, 1.0, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .2, -17, 0, 1.2, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.2, True),
        ('waltz', cue_waltz, S('m00'), E('m00') + 1.5, -11, 0, 1.4, False),
        ('night', cue_night, S('e00'), E('e06'), -23, .8, .6, True),
        ('question', cue_question, E('e06') - .2, E('e06') + 1.6, -14, 0, .4, False),
        ('teaser', lambda sec: cue_teaser(sec, S('n04') - S('e07') - .1), S('e07') + .1, E('n04') + .2, -14, .2, .8, True),
        ('grownups', cue_grownups, S('e08') - .4, S('x00') + .3, -22, 1.8, 1.0, True),
        ('tagfelix', lambda sec: cue_fenton(sec, soft=True), S('x00') + .2, S('x04') + .2, -22, .6, .8, True),
        ('grace', cue_seed, S('x05') - .2, E('x07') + .3, -21, .8, .8, True),     # Mrs. Turnip's kindness
        ('question2', cue_question, E('x09') - .2, E('x09') + 1.6, -14, 0, .4, False),  # "HE got a seed cake?!"
        ('outro', cue_outro, S('z00') - .1, tl['total'], -15, .5, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(curious=-30, notes=-29, shop=-31, deflate=-26, sting=-23, title=-25.5, trading=-29, chase=-28,
                felixstall=-29, trudge=-31, trombone=-23, morning=-31, hosting=-26, gameshow=-24, lab=-32,
                tangle=-31, payoff=-25, lab2=-33, wonder=-30, egypt=-30, tears=-29, sack=-31, tender=-30,
                lydia=-31, verses=-31, virtue=-26, press=-29, chaos=-26, sheriff=-30, journey=-29, heart=-32,
                prayer=-34, seed=-31, owl=-33, sprouts=-32, challenge=-29, recap=-31, waltz=-25, night=-32,
                question=-26, nexttime=-25, teaser=-25, grownups=-33, outro=-24,
                # fun pass
                boulder=-27, goose1=-30, chase2=-28, goose2=-31, joy1=-28, lab1b=-32, pitch=-28, fenton=-31,
                exit=-27, mystery=-30, shygoose=-31, joy2=-28, tagfelix=-31, grace=-31, question2=-26)
SONG_AT = dict(notes='c07', title='t00', la='s27', song='m00')
SONG_LUFS = dict(notes=-20.0, title=-19.5, la=-20.5, song=-19.5)
SONG_WET = dict(notes=.24, title=.16, la=.14, song=.22)
SFX_DB = dict(bonk=-10, door_bang=-10, zip=-14, gnaw=-14, march=-17, whistle=-14, stagger=-14, flour_poof=-12,
              stopwatch=-14, basket_drop=-12, deflate=-13, clink=-13, squish=-11, strain=-13, wind=-18,
              grain_pour=-18, hammer=-13, press=-14, rattle=-13, clank=-11, burst=-9, paper_storm=-14, honk=-8,
              buzz=-16, plop=-12, stamp=-10, crickets=-21, bonk2=-10,
              # fun pass (episode sounds in sfxdefs.py)
              e2_rumble=-12, e2_kathunk=-8, e2_slide_up=-16, e2_slide_down=-16, e2_creak=-16, e2_splash_far=-20,
              e2_chomp=-11, e2_scribble=-17, e2_whistle=-17, e2_poof_big=-11, e2_sift=-18, e2_record_scratch=-10,
              e2_fold=-15, e2_plane=-16, e2_thump_foot=-12, e2_tummy=-14, e2_drip=-15, e2_wheelbarrow=-15,
              scratch=-14, sign_flip=-13)
