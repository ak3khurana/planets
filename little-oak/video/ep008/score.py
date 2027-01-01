"""Original score for EP008 "Worth the Wait: The Power of Patience", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Shared cues come from Episode 1 (the series sound: title, lab, wonder, verses, heart,
prayer, owl, music box, challenge, recap, grown-ups, outro, Felix's clarinet, the question, the dilemma, Felix's
exit, the magpies); the new ones are written for this story, which is about TIME, so a soft clock runs through it:

  titleread  under Sammy's slow "Worth... the... wait.": a held string chord and three unhurried harp notes
  tick       the cold open: Grandpa's challenge over a curious tick-tock pizzicato clock and a sly clarinet (F major)
  slowstep   Grandpa's four-second step: one long, low tuba note that swells and finally lands (timed to the thump)
  cake       the seed cake's imagined whisper: a honey-slow celesta waltz, a harp shimmer, a slide-whistle sigh
  clock      Act One's comic clock: woodblock ticks, a plodding bassoon "Grandpa" theme, pizzicato; time crawling
  coineyes   Benny's eyes turn to coins: a glockenspiel sparkle and a harp 'ka-ching'
  ladder     rungs of the Waiting Ladder light over the lab cue (the rung sounds are marimba notes in F major)
  think      the viewer's thinking time: a soft tick-tock on pizzicato and glockenspiel
  vocab      a small glockenspiel-and-harp sting for each VOCAB card (PATIENCE, DELAYED GRATIFICATION)
  canaan     the Ring Window's tent camp at sunset: a modal flute over nylon-guitar arpeggios, a cello drone and a
             soft frame drum (D dorian); the stew bubbling
  birthright what a birthright meant: a noble horn over strings, two flocks and heaped grain (D major)
  lament     "thus Esau despised his birthright": a low cello lament over slow strings (D minor), the empty bowl
  stars      Abraham's night sky: celesta and high strings, a harp rising into the stars (too many to count)
  bakery     "THE BAKERY!": a bouncing pizzicato dash
  virtue     Virtue Spotlight sting: PATIENCE (B-flat glockenspiel, strings, harp)
  market     Sammy's market-day song (Episode 7's tune, E major, 3/4): a gentle nylon guitar follows its chords, a
             harp answers between his phrases; the voice stays in front (see songdefs.py MARKET)
  customers  Ada and Barnaby at the stand: a bouncy guitar-and-banjo tune; the till's happy ring
  seven      "Seven!": a harp and glockenspiel glow, held in wonder
  steadfast  Benny says no to Felix: a warm, resolved horn over strings (C major), steady as an oak
  nearslip   the cup lifted a crack: a trembling tremolo, one high held string note, a heartbeat on the timpani
  arrival    Grandpa's long shadow: a low, warm swell that opens into F major (never scary)
  triumph    "I WAITED!": a bright brass ta-da and bouncing strings
  popcorn    the cicadas pop out of the ground like popcorn: pizzicato and xylophone staccato (D major)
  harvest    the memory-verse song accompaniment (B-flat, 4/4, 88 BPM; derived from songdefs.py SONG and SONG_CHORDS):
             the band gathers like the voices, line by line, like a harvest coming in
  evening    the open loop: a hushed celesta over soft strings (crickets in the sound effects), turning a little gray
  teaser     the NEXT TIME bed for Episode 9, "The Secret of Contentment": a music-box tune that slips into minor (the
             nest turning gray), a comic whirring 'Happiness-O-Meter' on xylophone and bassoon, then a warm landing
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, bars_for,  # noqa: E402
                   cue_fenton, cue_title, cue_lab, cue_wonder, cue_verses, cue_heart, cue_prayer, cue_owl,
                   cue_musicbox, cue_challenge, cue_recap, cue_question, cue_torn, cue_exit, cue_magpies,
                   cue_grownups, cue_outro)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep008_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def roll(tr, at, notes, dur, vel, step=.07):
    for j, p in enumerate(notes): tr.n(at + j * step, dur, p, vel - j * 2)


# ───────── cold open ─────────
def cue_tick(sec):
    """A curious tick-tock clock (pizzicato and woodblocks) in F, a sly clarinet asking 'one now... or two later?'"""
    s = Song(96); n = bars_for(sec, 96) * 4
    pz = s.track(P['pizz'], vol=84, rev=50, pan=50); cl = s.track(P['clarinet'], vol=66, rev=70, pan=36)
    gl = s.track(P['glock'], vol=54, rev=75, pan=86); st = s.track(P['slowstr'], vol=54, rev=90)
    dr = s.track(0, drum=True, vol=48, rev=40)
    prog = [('F', 4), ('Dm', 4), ('Bb', 4), ('C7', 4)]
    for b in range(0, n, 2):
        pz.n(b, .25, 'C4', 62); pz.n(b + 1, .25, 'F3', 54)
        dr.n(b, .1, DR['wbhi'], 34); dr.n(b + 1, .1, DR['wblo'], 30)
    pad(st, prog, 0, n, octave=3, vel=34)
    b = 4
    while b < n - 1:
        b = cl.mel(b, 'A4:1 C5:1 F5:2 | E5:.5 D5:.5 C5:1 A4:2 | Bb4:1 D5:1 G5:1.5 F5:.5 | E5:2 R:2', 54) + 4
    for x in range(8, n - 1, 16): gl.n(x + 3, 1.5, 'C7', 36)
    return s


def cue_slowstep(sec):
    """Grandpa's four-second step: one long, low tuba note that swells and lands with a timpani thump at 3.65 s."""
    s = Song(60); tu = s.track(P['tuba'], vol=90, rev=50); tm = s.track(P['timp'], vol=84, rev=50)
    bn = s.track(P['bassoon'], vol=70, rev=55, pan=64)
    for k in range(7): tu.n(k * .5, .5, 'F1', 44 + k * 4)
    bn.n(.2, 3.3, 'C3', 40)
    tm.n(3.65, 1.2, 'F2', 90); tu.n(3.65, 1, 'F1', 86)
    s.length = 6
    return s


def cue_cake(sec):
    """The seed cake glistens and 'whispers' (Sammy's imagination): a honey-slow celesta waltz over soft strings,
    a harp shimmer and a slide-whistle sigh. Sweet, a little too sweet."""
    s = Song(84); n = int(math.ceil(sec / (60 / 84))) + 3
    ce = s.track(P['celesta'], vol=80, rev=92, pan=62); hp = s.track(P['harp'], vol=70, rev=90, pan=30)
    wh = s.track(P['whistle'], vol=46, rev=85, pan=80); st = s.track(P['slowstr'], vol=52, rev=95)
    roll(hp, 0, [midi(x) for x in ('F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5')], 3, 58, .07)
    b = .5
    while b < n - 3:
        b = ce.mel(b, 'A5:1.5 G5:.5 F5:1 | C6:1.5 Bb5:.5 A5:1 | G5:1 A5:1 Bb5:1 | A5:3', 56)
    for b0, c in [(x, ('F', 'Bbmaj7', 'Gm7', 'C7')[(x // 3) % 4]) for x in range(0, n - 2, 3)]:
        for p in voicing(c, midi('C4')): st.n(b0, 3, p, 36)
    for k, nm in enumerate(('C5', 'D5', 'E5', 'F5', 'G5', 'A5')): wh.n(2.2 + k * .1, .12, nm, 36 + k * 2)
    s.length = n
    return s


def cue_titleread(sec):
    """Under Sammy's slow title read, 'Worth... the... wait.': a warm, held string chord and three unhurried harp notes."""
    s = Song(60); n = int(math.ceil(sec)) + 2
    st = s.track(P['slowstr'], vol=66, rev=92); hp = s.track(P['harp'], vol=70, rev=90, pan=34)
    for p in voicing('F', midi('C4')) + [midi('F2')]: st.n(0, n - .5, p, 44)
    for j, nm in enumerate(('A4', 'C5', 'F5')): hp.n(.3 + j * .8, 2.5, nm, 50)
    s.length = n
    return s


# ───────── act one ─────────
def cue_clock(sec):
    """The Seed Cake Challenge clock: woodblock ticks, a plodding bassoon for Grandpa's slow walk, pizzicato
    'waiting' figures that keep trying to hurry and get pulled back; now and then a celesta 'cake' glint."""
    s = Song(88); n = bars_for(sec, 88) * 4
    pz = s.track(P['pizz'], vol=80, rev=50, pan=44); bn = s.track(P['bassoon'], vol=72, rev=55, pan=64)
    ce = s.track(P['celesta'], vol=56, rev=85, pan=84); st = s.track(P['slowstr'], vol=48, rev=92)
    dr = s.track(0, drum=True, vol=46, rev=40)
    prog = [('C', 4), ('Am', 4), ('F', 4), ('G7', 4)]
    for b in range(n):
        dr.n(b, .1, DR['wbhi'] if b % 2 == 0 else DR['wblo'], 30)
    pad(st, prog, 0, n, octave=3, vel=30)
    for b0, c, d in expand(prog, n):
        t = chord(c, 3)
        pz.n(b0, .3, t[0], 58); pz.n(b0 + 1.5, .3, t[2], 48); pz.n(b0 + 2, .3, t[1] + 12, 52)
    b = 8; k = 0
    while b < n - 1:
        if k % 2 == 0: b = bn.mel(b, 'C3:2 D3:2 | E3:2 C3:2 | F3:1.5 E3:.5 D3:2 | G2:4', 52)   # Grandpa's... slow... walk
        else:
            ce.mel(b + 1, 'E6:.5 G6:.5 C7:1', 40); b += 16
        k += 1
    return s


def cue_coineyes(sec):
    """Benny's eyes turn into coins: a harp 'ka-ching' and a glockenspiel sparkle."""
    s = Song(120); gl = s.track(P['glock'], vol=80, rev=75, pan=84); hp = s.track(P['harp'], vol=74, rev=80, pan=36)
    roll(hp, 0, [midi(x) for x in ('G4', 'B4', 'D5', 'G5', 'B5')], 1.5, 62, .05)
    for j, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(.5 + j * .18, 1.2, nm, 62)
    s.length = 4
    return s


# ───────── seed lab ─────────
def cue_think(sec):
    s = Song(100); n = int(math.ceil(sec / .6)) + 1
    pz = s.track(P['pizz'], vol=70, rev=55); gl = s.track(P['glock'], vol=48, rev=75, pan=84)
    for b in range(n):
        pz.n(b, .2, 'C4' if b % 2 == 0 else 'F3', 52)
        if b % 2: gl.n(b, .2, 'C7', 30)
    s.length = n
    return s


def cue_vocab(sec):
    s = Song(100); gl = s.track(P['glock'], vol=80, rev=80, pan=80); hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    for i, nm in enumerate(('F5', 'A5', 'C6')): gl.n(i * .4, 1.8, nm, 64)
    roll(hp, .8, [midi(x) for x in ('F3', 'C4', 'F4', 'A4', 'C5', 'F5')], 2.5, 54, .06)
    s.length = 5
    return s


# ───────── ring window ─────────
def cue_canaan(sec):
    """A tent camp in the hills of Canaan at sunset: a modal flute over nylon-guitar arpeggios, a low cello drone,
    a soft frame drum (D dorian: B natural, C natural)."""
    s = Song(72); n = bars_for(sec, 72) * 4
    gt = s.track(P['nylon'], vol=72, rev=80, pan=36); fl = s.track(P['flute'], vol=64, rev=88, pan=76)
    vc = s.track(P['cello'], vol=70, rev=85, pan=50); dr = s.track(0, drum=True, vol=46, rev=60)
    prog = [('Dm', 4), ('C', 4), ('G', 4), ('Dm', 4)]
    arp(gt, prog, 0, n, pat=(0, 1, 2, 4, 2, 1), sub=.667, octave=3, vel=46, span=2.2)
    for x in range(0, n, 8): vc.n(x, 7.8, 'D2', 50); vc.n(x, 7.8, 'A2', 40)
    grid(dr, 0, n, {'tomlo': [0], 'tomhi': [2.5]}, 38)
    b = 4
    while b < n - 1: b = fl.mel(b, 'A4:1.5 B4:.5 C5:1 A4:1 | G4:1 A4:.5 G4:.5 E4:2 | D4:1 E4:.5 F4:.5 G4:1 A4:1 | D4:4', 54) + 4
    return s


def cue_birthright(sec):
    """What a birthright meant: a noble horn over strings (D major), the doubled flock, heaped grain."""
    s = Song(66); n = bars_for(sec, 66) * 4
    st = s.track(P['strings'], vol=76, rev=90); hn = s.track(P['horn'], vol=70, rev=85, pan=70)
    hp = s.track(P['harp'], vol=62, rev=88, pan=30)
    prog = [('D', 4), ('G', 4), ('D', 4), ('A', 4), ('Bm', 4), ('G', 4), ('A', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=48)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=42, span=3)
    b = 2
    while b < n - 1: b = hn.mel(b, 'A3:1 D4:1 F#4:2 | B4:3 A4:1 | F#4:2 D4:2 | E4:4 | F#4:2 B4:2 | D5:3 B4:1 | A4:2 E4:2 | D4:4', 56) + 4
    return s


def cue_lament(sec):
    """'Thus Esau despised his birthright': a low cello lament over slow strings (D minor); the empty bowl."""
    s = Song(60); n = bars_for(sec, 60) * 4
    st = s.track(P['slowstr'], vol=66, rev=95); vc = s.track(P['cello'], vol=78, rev=88, pan=56)
    hp = s.track(P['harp'], vol=54, rev=92, pan=30)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=2, octave=3, vel=36, span=2.5)
    b = 1
    while b < n - 1: b = vc.mel(b, 'A3:2 G3:1 F3:1 | D3:3 F3:1 | E3:1.5 D3:.5 Bb2:2 | A2:4', 52) + 4
    return s


def cue_stars(sec):
    """Abraham's night sky: celesta and high strings over a low cello; a harp stairway rising into the stars."""
    s = Song(60); n = bars_for(sec, 60) * 4
    ce = s.track(P['celesta'], vol=70, rev=95, pan=64); st = s.track(P['slowstr'], vol=60, rev=95, cho=40)
    vc = s.track(P['cello'], vol=70, rev=88, pan=50); hp = s.track(P['harp'], vol=70, rev=92, pan=30)
    prog = [('D', 4), ('Bm', 4), ('G', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=4, vel=38)
    vc.mel(0, 'D2:4 | B1:4 | G1:4 | A1:4 | D2:4 | B1:4 | G1:4 | A1:4', 56)
    for k, nm in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6', 'A6']): hp.n(1.2 + k * .3, 2.5, nm, 44 + k)
    b = 4
    while b < n - 1: b = ce.mel(b, 'F#6:1 A6:1 D6:2 | B5:1 D6:1 F#6:2 | G6:1 F#6:1 D6:2 | E6:4', 44) + 4
    return s


def cue_bakery(sec):
    s = Song(150); pz = s.track(P['pizz'], vol=88, rev=40); gl = s.track(P['xylo'], vol=70, rev=50, pan=80)
    pz.mel(0, 'Bb3:.5 D4:.5 F4:.5 Bb4:.5 D5:1', 80)
    gl.mel(.5, 'F5:.5 Bb5:.5 D6:1', 60)
    s.length = 5
    return s


def cue_virtue(sec):
    s = Song(110); gl = s.track(P['glock'], vol=86, rev=70); st = s.track(P['strings'], vol=76, rev=80)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    for i, nm in enumerate(('F5', 'Bb5', 'D6', 'F6')): gl.n(i * .5, 2.5, nm, 78)
    for p in chord('Bb', 4): st.n(0, 5, p, 64)
    roll(hp, 0, [midi(x) for x in ('Bb2', 'F3', 'Bb3', 'D4', 'F4', 'Bb4')], 4, 60, .1)
    s.length = 6
    return s


# ───────── act two ─────────
def cue_market(sec):
    """Under Sammy's market-day song (E major, 3/4, 92 BPM; songdefs.py MARKET): a gentle nylon guitar on his chords
    (bass note, then two soft strums), a harp answering in the gaps between his phrases, a breath of strings."""
    bpm = SD.MARKET_BPM; M = SD.MARKET_METER
    s = Song(bpm); n = SD.MARKET_LEN_BEATS
    gt = s.track(P['nylon'], vol=74, rev=70, pan=40); hp = s.track(P['harp'], vol=60, rev=88, pan=78)
    st = s.track(P['slowstr'], vol=46, rev=95)
    for b0, c, d in expand(SD.MARKET_CHORDS, n):
        t = voicing(c, midi('G#3'))
        gt.n(b0, d * .95, root(c, 'E2'), 50)
        for x in range(1, int(d)):
            for j, p in enumerate(t): gt.n(b0 + x + j * .02, .8, p, 36 - j * 2)
        for p in voicing(c, midi('B3')): st.n(b0, d * .98, p, 26)
    ends = [l[1] + sum(x[1] for x in l[2]) for l in SD.MARKET]
    starts = [l[1] for l in SD.MARKET[1:]] + [n]
    for e, s0 in zip(ends, starts):
        if s0 - e >= 1.5: hp.mel(e + .25, 'B5:.5 G#5:.5 E5:1', 40)
    s.length = n
    return s


def cue_customers(sec, till_at):
    """Ada and Barnaby step up to Benny's stand: a bouncy guitar and banjo in G; a glockenspiel ring on the till."""
    bpm = 108; b2s = 60 / bpm
    s = Song(bpm, swing=.08); n = int(math.ceil(sec / b2s)) + 2; Tl = round(till_at / b2s * 2) / 2
    gt = s.track(P['nylon'], vol=78, rev=55, pan=40); bj = s.track(P['banjo'], vol=56, rev=40, pan=70)
    bs = s.track(P['abass'], vol=78, rev=30); gl = s.track(P['glock'], vol=60, rev=75, pan=86)
    dr = s.track(0, drum=True, vol=44)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    strum(gt, prog, 0, n, rhythm=((0, 1), (1, .5), (1.5, .5), (2, 1), (3, .5), (3.5, .5)), octave=3, vel=48)
    arp(bj, prog, 4, max(0, n - 4), pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=38, span=1.2)
    bass(bs, prog, 0, n, 'root5', vel=66)
    grid(dr, 0, n, {'shaker': [.5, 1.5, 2.5, 3.5]}, 38)
    for j, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(Tl + j * .25, 1.6, nm, 60)
    s.length = n
    return s


def cue_seven(sec):
    s = Song(72); n = bars_for(sec, 72) * 4
    hp = s.track(P['harp'], vol=80, rev=88, pan=36); st = s.track(P['strings'], vol=70, rev=90)
    gl = s.track(P['glock'], vol=56, rev=88, pan=84)
    roll(hp, 0, [midi(x) for x in ('G3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5')], 4, 62, .08)
    for p in voicing('G', midi('D4')) + [midi('G2')]: st.n(0, n - .3, p, 50)
    for j, nm in enumerate(('D6', 'G6', 'B6')): gl.n(.6 + j * .35, 2, nm, 50)
    s.length = n
    return s


def cue_steadfast(sec):
    """Benny says no to Felix's three coins: a warm, resolved horn over strings and a walking pizzicato (C major)."""
    s = Song(76); n = bars_for(sec, 76) * 4
    st = s.track(P['strings'], vol=72, rev=88); hn = s.track(P['horn'], vol=70, rev=85, pan=66)
    pz = s.track(P['pizz'], vol=70, rev=55, pan=40)
    prog = [('C', 4), ('F', 4), ('Am', 4), ('G', 4), ('F', 4), ('C', 4), ('G', 4), ('C', 4)]
    pad(st, prog, 0, n, octave=3, vel=44)
    bass(pz, prog, 0, n, 'walk', octave=2, vel=54)
    b = 2
    while b < n - 1: b = hn.mel(b, 'E4:2 G4:2 | A4:3 G4:1 | E4:2 C4:2 | D4:4 | F4:2 A4:2 | G4:3 E4:1 | D4:2 G4:2 | C4:4', 54) + 4
    return s


def cue_nearslip(sec):
    """The cup lifted a crack: a trembling tremolo, one high held string note, a soft timpani heartbeat."""
    s = Song(66); n = bars_for(sec, 66) * 4
    tr_ = s.track(P['tremolo'], vol=70, rev=80); vn = s.track(P['violin'], vol=60, rev=85, pan=70)
    tm = s.track(P['timp'], vol=70, rev=50)
    for b in range(0, n, 2):
        for p in (midi('A3'), midi('C4'), midi('E4')): tr_.n(b, 1.9, p, 36 + min(18, b * 2))
    vn.n(1, n - 1.5, 'E6', 40)
    for b in range(0, n, 2): tm.n(b, .4, 'A2', 50); tm.n(b + .45, .4, 'A2', 38)
    s.length = n
    return s


def cue_arrival(sec):
    """Grandpa's long shadow: a low, warm swell that opens into F major, a glockenspiel glint on the second cake."""
    s = Song(60); n = bars_for(sec, 60) * 4
    st = s.track(P['strings'], vol=80, rev=90); hn = s.track(P['horn'], vol=66, rev=88, pan=70)
    gl = s.track(P['glock'], vol=56, rev=88, pan=84)
    for k in range(4):
        for p in (midi('C3'), midi('G3'), midi('C4')): st.n(k * .5, .5, p, 30 + k * 8)
    for p in voicing('F', midi('C4')) + [midi('F2')]: st.n(2, n - 2, p, 58)
    hn.mel(2, 'C4:1 F4:1 A4:2', 60)
    gl.n(2.2, 3, 'A6', 48)
    s.length = n
    return s


def cue_triumph(sec):
    """'I WAITED!': a bright brass ta-da, then bouncing strings and glockenspiel under the joy (F major)."""
    s = Song(120); n = bars_for(sec, 120) * 4
    br = s.track(P['brass'], vol=88, rev=60); st = s.track(P['strings'], vol=70, rev=80)
    gl = s.track(P['glock'], vol=60, rev=75, pan=84); pz = s.track(P['pizz'], vol=72, rev=45, pan=40)
    for p in chord('F', 4): br.n(0, .3, p, 80); br.n(.5, 1.4, p, 88)
    for j, nm in enumerate(('F6', 'A6', 'C7')): gl.n(.5 + j * .12, 1.2, nm, 58)
    prog = [('F', 4), ('Bb', 4), ('C', 4), ('F', 4)]
    pad(st, prog, 2, max(0, n - 2), octave=4, vel=40)
    bass(pz, prog, 2, max(0, n - 2), 'oompah', octave=2, vel=56)
    return s


# ───────── owl ─────────
def cue_popcorn(sec):
    """The cicadas pop out of the ground like popcorn: pizzicato and xylophone staccato (D major), then buzz away."""
    s = Song(132); n = bars_for(sec, 132) * 4
    pz = s.track(P['pizz'], vol=84, rev=40, pan=40); xy = s.track(P['xylo'], vol=68, rev=45, pan=80)
    prog = [('D', 4), ('A7', 4)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=66)
    b = 0
    while b < n - 1: b = xy.mel(b, 'D6:.25 R:.25 F#6:.25 R:.25 A6:.5 R:.5 A6:.25 G6:.25 F#6:.25 E6:.25 | C#6:.25 R:.25 E6:.25 R:.25 G6:.5 R:.5 E6:.25 F#6:.25 G6:.25 A6:.25', 56)
    return s


# ───────── memory verse song ─────────
def cue_harvest(sec):
    """The Galatians 6:9 song (B-flat, 4/4, 88 BPM; voices built by songs.py from songdefs.py). The band gathers like
    the voices: an intro of guitar and fiddle (the fiddle hums 'if we faint not'); Sammy's first lines over fingerpicked
    guitar alone; the three friends bring in the upright bass, a soft kick and shaker; everyone brings strings and claps;
    the second time round the fiddle answers each line in the gap after it, and a flute doubles the tune very softly an
    octave up on the group lines; Sammy's 'Galatians six' strips back to guitar; the last line is everyone, full, and
    the plagal 'amen' tag rings out on a rolled harp chord."""
    s = Song(SD.SONG_BPM); O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS; CH = SD.SONG_CHORDS
    gt = s.track(P['nylon'], vol=80, rev=60, pan=40); bs = s.track(P['abass'], vol=84, rev=30)
    fd = s.track(P['fiddle'], vol=62, rev=80, pan=84); fl = s.track(P['flute'], vol=50, rev=80, pan=70)
    st = s.track(P['slowstr'], vol=60, rev=90, cho=30, pan=54); hp = s.track(P['harp'], vol=66, rev=88, pan=26)
    gl = s.track(P['glock'], vol=54, rev=85, pan=86); dr = s.track(0, drum=True, vol=54, rev=40)
    lines = [(l[0], l[1], l[1] + sum(x[1] for x in l[2]), l[2]) for l in SD.SONG]
    solo = [(a, e) for who, a, e, _ in lines if who == 'SAMMY']
    in_solo = lambda b: any(a - .5 <= b < e + .5 for a, e in solo)
    kids = next(a for who, a, e, _ in lines if who == 'KIDS')           # the friends join (bass, kick, shaker)
    alls = next(a for who, a, e, _ in lines if who == 'ALL')            # everyone (strings, claps)
    for b0, c, d in expand(CH, n):
        tones = chord(c, 3); tones = tones + [x + 12 for x in tones]
        solo_here = in_solo(b0)
        # fingerpicked guitar throughout (thumb on the beat, fingers between)
        x = 0.0; k = 0
        while x < d - 1e-6 and b0 + x < END:
            gt.n(b0 + x, .9, tones[[0, 2, 4, 3, 1, 4, 2, 5][k % 8] % len(tones)], (46 if solo_here else 52) + (6 if x % 1 < 1e-6 else 0))
            x += .5; k += 1
        if b0 >= kids - 1 and b0 < END and not solo_here:
            for xb in range(0, int(d), 2): bs.n(b0 + xb, 1.7, root(c, 'E1') + 12, 72)
            for xb in range(int(d)):
                if (b0 + xb) % 2 == 0: dr.n(b0 + xb, .3, DR['kick'], 44)
                dr.n(b0 + xb + .5, .2, DR['shaker'], 26)
        if b0 >= alls - 1 and b0 < END and not solo_here:
            for p in voicing(c, midi('D4')): st.n(b0, d * .98, p, 36)
            for xb in range(int(d)):
                if (b0 + xb) % 2 == 1: dr.n(b0 + xb, .3, DR['clap'], 30)
    # intro: the fiddle hums the 'if we faint not' tag
    fd.mel(0.5, 'C5:.5 D5:.5 F5:1 D5:2 | Eb5:.5 F5:.5 G5:1 F5:1.5', 50)
    # second half: the fiddle answers each group line in the gap after it (its last notes, an octave up)
    for who, a, e, notes in lines:
        if who == 'ALL' and a > 40:
            nxt = min([b for _, b, _, _ in lines if b > a] + [END])
            gap = nxt - e
            if gap >= 1.5:
                tail = notes[-2:]
                b = e + .25
                for nm, d, _ in tail:
                    dd = min(d, (nxt - .25 - b) / 2)
                    if dd > .2: fd.n(b, dd * .95, midi(nm) + 12, 46); b += dd
        if who != 'SAMMY':                                              # the tune, doubled very softly
            b = a
            for nm, d, _ in notes:
                fl.n(b, min(d, 1.5) * .9, midi(nm) + 12, 30); b += d
    # ending: everyone holds B-flat; a rolled harp chord and a glockenspiel 'harvest' cascade over the amen tag
    roll(hp, END, [midi(x) for x in ('Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3', 'D4', 'F4', 'Bb4')], 5, 64, .1)
    for j, nm in enumerate(['F5', 'G5', 'Bb5', 'C6', 'D6', 'F6', 'Bb6']): gl.n(END + .5 + j * .25, 1.5, nm, 50 + j)
    for p in voicing('Bb', midi('D4')) + [midi('Bb2')]: st.n(END, 4, p, 44)
    bs.n(END, 4, 'Bb1', 70); dr.n(END, 2, DR['tri'], 44)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_evening(sec):
    """Night at Sammy's nest: a hushed celesta over soft strings; as the colours dim, the tune leans toward minor."""
    s = Song(66); n = bars_for(sec, 66) * 4
    ce = s.track(P['celesta'], vol=68, rev=92, pan=60); st = s.track(P['slowstr'], vol=52, rev=95)
    hp = s.track(P['harp'], vol=54, rev=90, pan=30)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('Cm', 4)]
    pad(st, prog, 0, n, octave=3, vel=36)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=38, span=3)
    b = 2
    while b < n - 1: b = ce.mel(b, 'B5:2 A5:1 G5:1 | E5:4 | G5:2 E5:1 C5:1 | Eb5:4', 46) + 4
    return s


# ───────── NEXT TIME teaser bed (about 13 s): Episode 9, "The Secret of Contentment" ─────────
def cue_teaser(sec, title_at):
    """A music-box tune in G that slips into minor (the nest turning gray), a comic whirring 'Happiness-O-Meter' on
    xylophone and bassoon, Felix's sly clarinet, then a warm G major landing with harp and glockenspiel when the
    next episode's title appears (title_at = seconds into the cue)."""
    bpm = 96; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2; Tt = round(title_at / b2s * 2) / 2
    mb = s.track(P['musicbox'], vol=80, rev=85, pan=60); xy = s.track(P['xylo'], vol=64, rev=50, pan=80)
    bn = s.track(P['bassoon'], vol=70, rev=55, pan=40); cl = s.track(P['clarinet'], vol=60, rev=65, pan=30)
    st = s.track(P['slowstr'], vol=66, rev=90); hp = s.track(P['harp'], vol=78, rev=85, pan=40)
    gl = s.track(P['glock'], vol=60, rev=70, pan=84); dr = s.track(0, drum=True, vol=50, rev=40)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .5, 1.5, nm, 68)          # the NEXT TIME banner
    mb.mel(2, 'B5:1 D6:1 G6:2 | F#6:1 E6:1 D6:2 | Bb5:1 D6:1 G6:2 | F#6:1 Eb6:1 D6:2', 54)  # ...and it turns gray
    for x, c in ((2, 'G'), (6, 'D'), (10, 'Gm'), (14, 'Cm')):
        if x < Tt - .5:
            for p in voicing(c, midi('D4')): st.n(x, min(4, Tt - x), p, 34)
    whirr = max(6, Tt - 8)
    for k in range(12):
        if whirr + k * .25 < Tt - 1: xy.n(whirr + k * .25, .2, midi('C5') + (k * 2) % 12, 44 + k)   # the meter whirs
    bn.mel(max(2, Tt - 4), 'G2:.5 D3:.5 G2:.5 D3:.5 G2:1', 48)
    if Tt - 6 > 2: cl.mel(Tt - 6, 'D5:.5 C5:.5 Bb4:.5 A4:.5', 44)
    roll(hp, Tt, [midi(x) for x in ('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5')], 4, 70, .08)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(Tt + .25 + i * .25, 2, nm, 60)
    for p in chord('G', 3) + chord('G', 4): st.n(Tt, 4.5, p, 58)
    dr.n(Tt, 2, DR['tri'], 52)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    step_at = S('c05') + 0.9 + 3.85 - 3.65                                  # the tuba lands with the step's thump
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)
    return [
        ('tick', cue_tick, 0.0, step_at - .1, -22, .6, .8, True),
        ('slowstep', cue_slowstep, step_at, E('c05') + .3, -17, .1, .8, False),
        ('tick2', cue_tick, E('c05') + .3, S('c08') - .3, -24, .6, .8, True),
        ('cake', cue_cake, S('c08') - .3, E('c10') + .1, -19, .6, .6, True),
        ('question', cue_question, E('c11') - .2, E('c12'), -17, 0, .5, False),
        ('title', cue_title, S('t00'), S('t02') - .2, -9, 0, .8, False),
        ('titleread', cue_titleread, S('t02') - .2, S('a00') + .2, -20, .4, .8, True),
        ('clock', cue_clock, S('a00') + .2, S('a09b') - .1, -22, .8, .8, True),
        ('felix', cue_fenton, S('a09b') - .1, S('a10b'), -20, .2, .4, True),
        ('coineyes', cue_coineyes, S('a10b'), E('a10b') + .3, -17, 0, .6, False),
        ('torn', cue_torn, E('a10b') + .3, E('a16') + .3, -24, .8, .8, True),
        ('clock2', cue_clock, E('a16') + .3, S('a21'), -23, .8, .8, True),
        ('cake2', cue_cake, S('a21'), E('a22') + .2, -19, .4, .6, True),
        ('heart', cue_heart, E('a22') + .2, S('s00') - .1, -25, .8, .6, True),
        ('lab', cue_lab, S('s00') - .1, S('s03'), -22, .2, .5, True),
        ('think', cue_think, S('s03'), E('s03') + .1, -22, .2, .3, False),
        ('ladder', cue_lab, E('s03') + .1, S('s15'), -25, .6, .4, True),
        ('vocab', cue_vocab, S('s15'), E('s15') + .3, -18, 0, .6, False),
        ('lab2', cue_lab, E('s15') + .3, S('s17'), -26, .6, .4, True),
        ('vocab2', cue_vocab, S('s17'), E('s17') + .3, -18, 0, .6, False),
        ('lab3', cue_lab, E('s17') + .3, S('s23') - .1, -26, .6, 1.0, True),
        ('wonder', cue_wonder, S('s23') - .1, S('r02') - .2, -20, 1.2, 1.0, True),
        ('canaan', cue_canaan, S('r02') - .2, S('r06') - .1, -20, 1.0, 1.0, True),
        ('birthright', cue_birthright, S('r06') - .1, S('r09') - .1, -20, .8, 1.0, True),
        ('lament', cue_lament, S('r09') - .1, S('r12') - .2, -20, .8, 1.0, True),
        ('reflect', cue_heart, S('r12') - .2, S('r19') - .3, -26, 1.0, 1.0, True),
        ('stars', cue_stars, S('r19') - .3, S('r21') - .2, -20, 1.0, 1.0, True),
        ('verses', cue_verses, S('r21') - .2, E('r23') + .2, -21, 1.0, 1.0, True),
        ('bakery', cue_bakery, S('r25') + .2, S('r26'), -17, 0, .4, False),
        ('virtue', cue_virtue, S('r26'), S('b00') + .6, -14, 0, .8, False),
        ('heart2', cue_heart, S('b00') + .6, S('b03') - .1, -26, .8, .4, True),
        ('market', cue_market, S('b03'), E('b03') + .3, -20, 0, 1.0, False),
        ('customers', lambda sec: cue_customers(sec, S('b06') + 1.1 - (E('b03') + .3)), E('b03') + .3, E('b06') + .2, -22, .8, .8, True),
        ('seven', cue_seven, E('b06') + .2, S('b08') - .2, -19, .2, .6, True),
        ('felix2', cue_fenton, S('b08') - .2, E('b08') + .2, -20, .2, .5, True),
        ('steadfast', cue_steadfast, E('b08') + .2, E('b11') + .2, -23, .8, .8, True),
        ('exit', cue_exit, S('b12') - .1, E('b12') + .5, -21, .2, .8, True),
        ('nearslip', cue_nearslip, S('b13'), S('b16'), -21, .6, .3, True),
        ('arrival', cue_arrival, S('b16'), S('b17') - .1, -18, .2, .6, False),
        ('triumph', cue_triumph, S('b17') - .1, E('b19') + .3, -21, 0, .8, True),
        ('share', cue_heart, E('b19') + .3, S('b28') - .3, -25, .8, .8, True),
        ('prayer', cue_prayer, S('b28') - .3, E('b29') + .4, -24, .8, 1.2, True),
        ('owl', cue_owl, S('o00'), S('o10') - .2, -25, .5, 1.2, True),
        ('sprouts', cue_musicbox, S('o10') - .2, S('o11'), -23, .8, .4, True),
        ('popcorn', cue_popcorn, S('o11'), E('o12') + .3, -22, 0, .8, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .2, -18, 0, 1.2, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -22, .3, 1.2, True),
        ('harvest', cue_harvest, S('m00'), E('m00'), -11, 0, 1.2, False),
        ('magpies', cue_magpies, S('e00'), S('e03'), -22, .4, .8, True),
        ('evening', cue_evening, S('e03'), S('e07'), -24, .8, .6, True),
        ('teaser', lambda sec: cue_teaser(sec, S('n04') - (S('e07') + .05) - .1), S('e07') + .05, E('n04') + .2, -15, .1, .8, True),
        ('grownups', cue_grownups, E('n04') + .2, S('z00') + .2, -23, 1.8, 1.0, True),
        ('outro', cue_outro, S('z00') + .2, tl['total'], -15, .5, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(tick=-32, slowstep=-27, tick2=-33, cake=-29, question=-26, title=-25.5, titleread=-31, clock=-32, felix=-29,
                coineyes=-27, torn=-33, clock2=-33, cake2=-29, heart=-33, lab=-31, think=-31, ladder=-33, vocab=-27,
                lab2=-33, vocab2=-27, lab3=-33, wonder=-30, canaan=-30, birthright=-30, lament=-30, reflect=-34,
                stars=-30, verses=-31, bakery=-27, virtue=-26, heart2=-34, market=-30, customers=-31, seven=-28,
                felix2=-29, steadfast=-32, exit=-29, nearslip=-30, arrival=-28, triumph=-30, share=-33, prayer=-33,
                owl=-31.5, sprouts=-31, popcorn=-30, challenge=-29, recap=-31, harvest=-25, magpies=-31, evening=-33,
                teaser=-25, grownups=-33, outro=-24)
SONG_AT = dict(title='t00', market='b03', song='m00')
SONG_LUFS = dict(title=-19.5, market=-20.0, song=-19.5)
SONG_WET = dict(title=.16, market=.18, song=.20)
SFX_DB = dict(e8_birds=-21, e8_shake=-16, e8_plate=-15, e8_slowstep=-14, e8_drip=-16, e8_glow=-18, e8_letter=-16,
              e8_yawn=-16, e8_sniff=-16, e8_jar_tap=-16, e8_flop=-15, e8_cloth=-15, e8_rung1=-14, e8_rung2=-14,
              e8_rung3=-14, e8_rung4=-14, e8_cup=-15, e8_gulp=-14, e8_leaves=-19, e8_fire=-21, e8_bubble=-19,
              e8_sheep=-19, e8_grain=-18, e8_spoon=-16, e8_tentflap=-19, e8_breath=-17, e8_turn=-16, e8_steps=-17,
              e8_till=-14, e8_lift=-17, e8_cupdown=-15, e8_shadow=-18, e8_munch=-15, e8_cicadas=-18, e8_timer=-16,
              e8_buzz=-17, e8_dim=-18,
              clink=-13, crickets=-21, stopwatch=-15, drum_fingers=-16, sigh=-16, thought_in=-15, phone_ping=-16)
