"""Original score for EP007 "The Three Jars: Give, Save, Spend", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Shared cues come from Episode 1 (the series sound: title, lab, wonder, verses, heart, owl,
music box, challenge, recap, grown-ups, outro, Felix's clarinet, the question); the new ones are written for this story:

  shop       market-day accordion under the opening bustle (fades as Sammy starts to sing; his song is unaccompanied)
  coins      Sammy opens his eyes: a harp sweep, a soft string chord and three glockenspiel "coins"
  payday     his astonishment: bouncing pizzicato and glockenspiel, a comic bassoon on "Now what do I DO with it?!"
  whatnow    the question to the viewer: a rising bassoon and a pizzicato chord left hanging
  daydream   the seed-cake tower: a wobbly celesta waltz with a slide-whistle rise
  rummage    Grandpa's satchel: a tiptoeing bassoon and pizzicato that stops dead for each thing he pulls out
             (a teacup, a sock, a harmonica, a very old sandwich), then a muted tremolo for the pinecone
  jars       the three jars: a harp sweep and three rising glass-bell notes, one per jar
  beelab     the Seed Lab (Bea): plucky pizzicato and marimba, a buzzing clarinet trill (the bee), light woodblocks
  think      the viewer's thinking time: a soft tick-tock on pizzicato and glockenspiel
  count      Bea's ten coins: the glockenspiel doubles each coin, climbing a G major scale (1, then 3, then 6 notes)
  road       the Ring Window's homeward road at sunset: oboe over harp, slow strings and a soft frame drum (D mixolydian)
  salem      bread and wine at the gate of Salem: a warm chorale for strings, horn and oohs
  tenth      ten sheaves and the first one given: ten harp notes, the first one ringing on in the glockenspiel
  bethel     the starry night at Bethel: celesta and high strings over a low cello, a harp stairway rising
  virtue     Virtue Spotlight sting (G major glock + strings)
  strain     the coin that won't let go: a trembling tremolo and a bassoon straining upward
  brave      Sammy's breath and the first gift: strings swell and land with the clink
  didit      "I did it!": a small, bright brass ta-da
  heron      Pastor Heron: a gentle hymn on organ and strings with a flute, a slow walking bass for his careful steps
  glow       Sammy's feathers fluff: harp, strings and glockenspiel bloom
  partners   Benny's Berry-ade partnership: a bouncy nylon-guitar-and-banjo tune, a handshake ta-da
  jarsong    the memory-verse song accompaniment (4/4, G major, 112 BPM, banjo and glockenspiel; see songdefs.py)
  evening    the open loop: a hushed celesta over soft strings (crickets in the sound effects)
  slowstep   Grandpa's four-second step: one long, low tuba note that finally lands
  teaser     the NEXT TIME bed for Episode 8, "Worth the Wait": a tick-tock clock, a honey-sweet clarinet, a warm chord
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, ending, bars_for,  # noqa: E402
                   THEME_A, THEME_CH, cue_fenton, cue_title, cue_morning, cue_lab, cue_wonder, cue_verses, cue_heart,
                   cue_owl, cue_musicbox, cue_challenge, cue_recap, cue_shop, cue_question, cue_grownups, cue_outro)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep007_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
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
def cue_coins(sec):
    """Sammy opens his eyes to applause, then sees the coins: a warm harp sweep and string chord, three glock 'coins'."""
    s = Song(80); n = bars_for(sec, 80) * 4
    hp = s.track(P['harp'], vol=84, rev=88, pan=36); st = s.track(P['slowstr'], vol=70, rev=92, cho=30)
    gl = s.track(P['glock'], vol=60, rev=85, pan=84)
    roll(hp, 0, [midi(x) for x in ('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5')], 5, 64, .09)
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(0, 3.5, p, 46)
    for p in voicing('C', midi('E4')) + [midi('C3')]: st.n(3.5, 2.5, p, 44)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(6, n - 6, p, 48)
    for j, nm in enumerate(('D6', 'G6', 'B6')): gl.n(6.6 + j * .45, 2.5, nm, 56 - j * 2)      # three coins glint
    s.length = n
    return s


def cue_payday(sec):
    """Astonishment: bouncing pizzicato in G, glock sparkles, a comic bassoon answer."""
    s = Song(120); n = bars_for(sec, 120) * 4
    pz = s.track(P['pizz'], vol=88, rev=45, pan=50); gl = s.track(P['glock'], vol=58, rev=70, pan=84)
    bn = s.track(P['bassoon'], vol=70, rev=55, pan=30); dr = s.track(0, drum=True, vol=50)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, 1, 2, 3)):
            if x < d: pz.n(b + x, .3, tones[k % 3] + (12 if k % 2 else 0), 70 + (8 if k == 0 else 0))
    grid(dr, 0, n, {'wbhi': [1, 3]}, 44)
    b = 0
    while b < n - 1:
        b = gl.mel(b, 'G5:.5 B5:.5 D6:1 R:2 | E6:.5 D6:.5 C6:1 R:2 | A5:.5 B5:.5 C6:.5 D6:.5 E6:1 R:1 | D6:2 R:2', 56)
        if b < n - 1: b = bn.mel(b, 'G3:.5 B3:.5 D4:1 R:2 | C4:1 E4:1 R:2 | D4:.5 C4:.5 B3:.5 A3:.5 F#3:1 R:1 | G3:2 R:2', 62)
    return s


def cue_whatnow(sec):
    s = Song(92); bn = s.track(P['bassoon'], vol=96, rev=55); pz = s.track(P['pizz'], vol=88, rev=55)
    gl = s.track(P['glock'], vol=60, rev=80, pan=84)
    bn.mel(0, 'D3:.5 E3:.5 F#3:.5 A3:1.5', 86)
    for p in chord('D7', 3): pz.n(3.0, .4, p, 88)
    gl.n(3.0, 2, 'A6', 48)
    s.length = 5
    return s


# ───────── act one ─────────
def cue_daydream(sec):
    """Sammy's seed-cake tower: a wobbly celesta waltz with a slide-whistle rise and a harp shimmer."""
    s = Song(100); n = int(math.ceil(sec / .6)) + 2
    ce = s.track(P['celesta'], vol=80, rev=90, pan=60); hp = s.track(P['harp'], vol=70, rev=90, pan=30)
    wh = s.track(P['whistle'], vol=54, rev=80, pan=80); st = s.track(P['slowstr'], vol=50, rev=95)
    roll(hp, 0, [midi(x) for x in ('G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5')], 3, 60, .06)
    for k, nm in enumerate(('G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5')): wh.n(.2 + k * .12, .14, nm, 48 + k * 2)
    ce.mel(1.5, 'B5:1 D6:.5 B5:.5 G5:1 | C6:1 E6:.5 C6:.5 A5:1 | D6:1 F#6:.5 D6:.5 A5:1 | G6:3', 60)
    for b0, c in ((1.5, 'G'), (4.5, 'C'), (7.5, 'D'), (10.5, 'G')):
        for p in voicing(c, midi('D4')): st.n(b0, 3, p, 38)
    s.length = n
    return s


def cue_rummage(sec, hits):
    """Grandpa's satchel: a tiptoeing bassoon over pizzicato that stops dead for each thing he pulls out
    (hits = seconds into the cue), each time with a little glockenspiel 'ta-dum'."""
    bpm = 96; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2
    bn = s.track(P['bassoon'], vol=84, rev=55, pan=60); pz = s.track(P['pizz'], vol=82, rev=45, pan=40)
    gl = s.track(P['glock'], vol=58, rev=75, pan=84)
    hb = [round(h / b2s * 2) / 2 for h in hits]
    walk = ['G2', 'D3', 'A2', 'D3', 'B2', 'D3', 'C3', 'D3']
    pieces = [0] + hb
    for i, a in enumerate(pieces):
        stop = pieces[i + 1] - .5 if i + 1 < len(pieces) else n - 1
        b = a + (.75 if i else 0); k = 0
        while b < stop:
            pz.n(b, .3, walk[k % len(walk)], 60); k += 1
            if k % 2 == 0 and b + .5 < stop: bn.n(b + .5, .4, midi(walk[(k + 3) % len(walk)]) + 12, 56)
            b += .5
    tad = [('D6', 'G6'), ('E6', 'A6'), ('C6', 'F#6'), ('B5', 'Eb6')]          # the sandwich gets a sour one
    for i, h in enumerate(hb):
        a, z = tad[i % len(tad)]
        gl.n(h, .3, a, 56); gl.n(h + .35, 1.2, z, 60)
    s.length = n
    return s


def cue_pinecone(sec):
    """The pinecone rolls to Hazel: a muted tremolo, a tiny wobbling flute, held a beat too long."""
    s = Song(70); n = bars_for(sec, 70) * 4
    tr_ = s.track(P['tremolo'], vol=70, rev=80); fl = s.track(P['flute'], vol=56, rev=80, pan=76)
    pz = s.track(P['pizz'], vol=70, rev=60, pan=40)
    for p in (midi('A3'), midi('C4'), midi('Eb4')): tr_.n(0, n - .5, p, 46)
    fl.mel(.5, 'E5:.5 Eb5:.5 E5:.5 Eb5:.5 D5:2', 48)
    pz.n(n - 1.5, .3, 'A2', 64); pz.n(n - 1, .3, 'A2', 50)
    s.length = n
    return s


def cue_jars(sec):
    """Three clear glass jars set down: a harp sweep and three rising glass-bell notes (GIVE, SAVE, SPEND)."""
    s = Song(84); n = bars_for(sec, 84) * 4
    hp = s.track(P['harp'], vol=82, rev=88, pan=36); gl = s.track(P['bells'], vol=70, rev=88, pan=80)
    st = s.track(P['slowstr'], vol=62, rev=92)
    for j, nm in enumerate(('G5', 'B5', 'D6')): gl.n(.4 + j * 1.0, 2.4, nm, 64)   # one per jar (at .3, 1.0, 1.7 s)
    roll(hp, 3.0, [midi(x) for x in ('G3', 'D4', 'G4', 'B4', 'D5', 'G5')], 3, 60, .08)
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(0, n - .5, p, 42)
    s.length = n
    return s


# ───────── seed lab ─────────
BEE = 'C5:.25 Db5:.25 C5:.25 Db5:.25 C5:.5'


def cue_beelab(sec):
    """The Seed Lab with Bea: plucky pizzicato and marimba in F, woodblocks, and a buzzing clarinet trill for the bee."""
    s = Song(112); n = bars_for(sec, 112) * 4
    pz = s.track(P['pizz'], vol=90, rev=40, pan=50); mb = s.track(P['marimba'], vol=74, rev=40, pan=30)
    cl = s.track(P['clarinet'], vol=70, rev=50, pan=76); gl = s.track(P['glock'], vol=56, rev=60, pan=86)
    dr = s.track(0, drum=True, vol=50)
    prog = [('F', 4), ('C7', 4), ('F', 4), ('Bb', 2), ('C7', 2)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=84)
    arp(mb, prog, 0, n, pat=(0, 1, 2, 3), sub=.5, octave=4, vel=56, span=1)
    grid(dr, 0, n, {'wbhi': [1, 3], 'wblo': [2.5]}, 50)
    b = 0; k = 0
    while b < n - 1:
        if k % 2 == 0:
            cl.mel(b + 2, BEE + ' R:1 ' + BEE.replace('C5', 'F5').replace('Db5', 'Gb5'), 60)
            b = gl.mel(b, 'A5:.5 C6:.5 F6:1 R:2 | G5:.5 Bb5:.5 E6:1 R:2 | A5:.5 C6:.5 F6:.5 A6:.5 G6:1 R:1 | F6:2 R:2', 56)
        else: b += 16
        k += 1
    return s


def cue_think(sec):
    s = Song(100); n = int(math.ceil(sec / .6)) + 1
    pz = s.track(P['pizz'], vol=70, rev=55); gl = s.track(P['glock'], vol=48, rev=75, pan=84)
    for b in range(n):
        pz.n(b, .2, 'C4' if b % 2 == 0 else 'G3', 52)
        if b % 2: gl.n(b, .2, 'C7', 30)
    s.length = n
    return s


def cue_count(sec, times):
    """Bea's ten coins: the glockenspiel doubles each coin (times = seconds into the cue), climbing a G major scale."""
    s = Song(60); gl = s.track(P['glock'], vol=78, rev=70, pan=80); pz = s.track(P['pizz'], vol=72, rev=55, pan=40)
    st = s.track(P['strings'], vol=60, rev=85)
    scale = ['G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F#6', 'G6', 'A6', 'B6']
    for k, t in enumerate(times): gl.n(t, .6, scale[k], 64 + k)              # 60 BPM: beats = seconds
    for t, c in ((times[0], 'G'), (times[1], 'C'), (times[4], 'D')): [pz.n(t, .4, p, 60) for p in chord(c, 3)]
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(times[-1] + .3, 2.2, p, 56)
    s.length = int(math.ceil(sec)) + 1
    return s


# ───────── ring window ─────────
def cue_road(sec):
    """The homeward road at sunset: oboe over harp and slow strings, a soft frame drum, D mixolydian (C natural)."""
    s = Song(76); n = bars_for(sec, 76) * 4
    hp = s.track(P['harp'], vol=80, rev=85, pan=36); ob = s.track(P['oboe'], vol=70, rev=85, pan=74)
    st = s.track(P['slowstr'], vol=62, rev=92); dr = s.track(0, drum=True, vol=50)
    prog = [('D', 4), ('C', 4), ('G', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=46)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 4, 2, 1), sub=.667, octave=3, vel=50, span=2.5)
    grid(dr, 0, n, {'tomlo': [0], 'tomhi': [2.5]}, 40)
    b = 4
    while b < n - 1: b = ob.mel(b, 'A4:1.5 B4:.5 C5:1 A4:1 | G4:2 E4:2 | D4:1 E4:.5 G4:.5 A4:1 B4:1 | A4:4', 60) + 4
    return s


def cue_salem(sec):
    """Bread and wine at the gate of Salem, and the blessing: a warm, noble chorale for strings, horn and oohs."""
    s = Song(64); n = bars_for(sec, 64) * 4
    st = s.track(P['strings'], vol=78, rev=90); hn = s.track(P['horn'], vol=70, rev=85, pan=70)
    oo = s.track(P['oohs'], vol=54, rev=95, pan=40); hp = s.track(P['harp'], vol=60, rev=88, pan=30)
    prog = [('D', 4), ('G', 4), ('D', 4), ('A', 4), ('Bm', 4), ('G', 4), ('Em', 2), ('A', 2), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=52); pad(oo, prog, 0, n, octave=4, vel=38)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=44, span=3)
    b = 4
    while b < n - 1: b = hn.mel(b, 'F#4:2 A4:2 | B4:3 A4:1 | F#4:2 D4:2 | E4:4 | F#4:2 B4:2 | D5:3 B4:1 | A4:2 G4:1 E4:1 | D4:4', 60) + 4
    return s


def cue_tenth(sec):
    """Ten sheaves in a row, and the first one given: ten soft harp notes; the first rings on in the glockenspiel."""
    s = Song(72); n = bars_for(sec, 72) * 4
    hp = s.track(P['harp'], vol=80, rev=88, pan=36); gl = s.track(P['glock'], vol=64, rev=88, pan=80)
    st = s.track(P['slowstr'], vol=60, rev=92); ce = s.track(P['celesta'], vol=52, rev=90, pan=70)
    notes = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5']
    for k, nm in enumerate(notes): hp.n(.5 + k * .5, 2, nm, 54)
    gl.n(.5, 4, 'D6', 60); gl.n(3.6, 4, 'D6', 56)                             # the first one, given (the glow at 3 s)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(0, 6, p, 44)
    for p in voicing('G', midi('D4')) + [midi('G2')]: st.n(6, 4, p, 44)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(10, max(2, n - 10), p, 44)
    ce.mel(6, 'A5:2 B5:1 A5:1 | F#5:4', 44)
    s.length = n
    return s


def cue_bethel(sec):
    """The starry night at Bethel: celesta and high strings over a low cello; a harp stairway rising into the stars."""
    s = Song(60); n = bars_for(sec, 60) * 4
    ce = s.track(P['celesta'], vol=70, rev=95, pan=64); st = s.track(P['slowstr'], vol=62, rev=95, cho=40)
    vc = s.track(P['cello'], vol=74, rev=88, pan=50); hp = s.track(P['harp'], vol=70, rev=92, pan=30)
    prog = [('Bm', 4), ('G', 4), ('D', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=4, vel=40)
    vc.mel(0, 'B2:4 | G2:4 | D3:4 | A2:4 | B2:4 | G2:4 | D3:4 | A2:4', 60)
    for k, nm in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6', 'A6']): hp.n(3.5 + k * .33, 2.5, nm, 44 + k)  # the stairway
    b = 2
    while b < n - 1: b = ce.mel(b, 'F#6:1 D6:1 B5:2 | G6:1 D6:1 B5:2 | A6:1 F#6:1 D6:2 | E6:4', 46) + 4
    return s


def cue_dawn(sec):
    """Dawn at Bethel, the stone set up as a pillar: a horn call over a string swell."""
    s = Song(64); n = bars_for(sec, 64) * 4
    st = s.track(P['strings'], vol=76, rev=90); hn = s.track(P['horn'], vol=72, rev=88, pan=70)
    gl = s.track(P['glock'], vol=46, rev=90, pan=84)
    for p in voicing('G', midi('D4')) + [midi('G2')]: st.n(0, 2, p, 44)
    for p in voicing('D', midi('D4')) + [midi('D3')]: st.n(2, n - 2, p, 56)
    hn.mel(.5, 'A3:1 D4:1 F#4:2 | A4:4', 64)
    gl.n(3.4, 3, 'F#6', 44)
    s.length = n
    return s


def cue_virtue(sec):
    s = Song(110); gl = s.track(P['glock'], vol=86, rev=70); st = s.track(P['strings'], vol=76, rev=80)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .5, 2.5, nm, 78)
    for p in chord('G', 4): st.n(0, 5, p, 64)
    roll(hp, 0, [midi(x) for x in ('G2', 'D3', 'G3', 'B3', 'D4', 'G4')], 4, 60, .1)
    s.length = 6
    return s


# ───────── act two ─────────
def cue_strain(sec):
    """The coin that won't let go: a trembling tremolo that tightens and a bassoon straining upward by half steps."""
    s = Song(80); n = bars_for(sec, 80) * 4
    tr_ = s.track(P['tremolo'], vol=72, rev=75); bn = s.track(P['bassoon'], vol=82, rev=55, pan=60)
    for b in range(0, n, 2):
        for p in (midi('G3'), midi('C4'), midi('D4')): tr_.n(b, 1.9, p + (b // 2) % 3, 40 + min(20, b * 2))
    for k, nm in enumerate(['G2', 'G#2', 'A2', 'A#2', 'B2', 'C3', 'C#3', 'D3']): bn.n(k * .75, .7, nm, 60 + k * 3)
    s.length = n
    return s


def cue_brave(sec, land):
    """Sammy takes a breath and gives: strings swell from nothing and land, with a glock bell, on the clink (land = s)."""
    s = Song(60); st = s.track(P['strings'], vol=80, rev=88); gl = s.track(P['glock'], vol=66, rev=85, pan=84)
    hp = s.track(P['harp'], vol=70, rev=88, pan=36)
    for p in voicing('C', midi('E4')) + [midi('C3')]: [st.n(x * .5, .5, p, 30 + x * 6) for x in range(int(land * 2))]
    for p in voicing('G', midi('D4')) + [midi('G2')]: st.n(land, 2.5, p, 62)
    gl.n(land, 2.5, 'G6', 62); roll(hp, land, [midi(x) for x in ('G3', 'B3', 'D4', 'G4', 'B4')], 2.5, 56, .06)
    s.length = int(math.ceil(sec)) + 2
    return s


def cue_didit(sec):
    s = Song(120); br = s.track(P['brass'], vol=92, rev=60); gl = s.track(P['glock'], vol=66, rev=70, pan=84)
    for p in chord('G', 4): br.n(0, .3, p, 84); br.n(.5, 1.4, p + 0, 92)
    for j, nm in enumerate(('G6', 'B6', 'D7')): gl.n(.5 + j * .12, 1.2, nm, 60)
    s.length = 3
    return s


def cue_heron(sec):
    """Pastor Heron: a gentle hymn (organ and strings, a flute) with a slow walking bass for his careful steps."""
    s = Song(66); n = bars_for(sec, 66) * 4
    og = s.track(P['organ'], vol=56, rev=92); st = s.track(P['slowstr'], vol=64, rev=92)
    fl = s.track(P['flute'], vol=60, rev=88, pan=74); bs = s.track(P['pizz'], vol=70, rev=60, pan=44)
    prog = [('F', 4), ('Bb', 4), ('F', 4), ('C', 4), ('Dm', 4), ('Bb', 4), ('F', 2), ('C', 2), ('F', 4)]
    pad(og, prog, 0, n, octave=3, vel=40); pad(st, prog, 0, n, octave=4, vel=36)
    for b, c, d in expand(prog, n):
        tones = chord(c, 2)
        for x in range(int(d)): bs.n(b + x, .5, tones[[0, 2, 1, 2][x % 4]], 52)
    b = 4
    while b < n - 1: b = fl.mel(b, 'A4:2 C5:1 A4:1 | D5:3 C5:1 | A4:2 G4:1 F4:1 | G4:4 | A4:2 F4:1 A4:1 | Bb4:3 D5:1 | C5:2 G4:2 | F4:4', 52) + 4
    return s


def cue_glow(sec):
    s = Song(72); n = bars_for(sec, 72) * 4
    hp = s.track(P['harp'], vol=80, rev=88, pan=36); st = s.track(P['strings'], vol=72, rev=90)
    gl = s.track(P['glock'], vol=56, rev=88, pan=84)
    roll(hp, 0, [midi(x) for x in ('F3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5')], 4, 62, .08)
    for p in voicing('F', midi('C4')) + [midi('F2')]: st.n(0, n - .3, p, 54)
    for j, nm in enumerate(('C6', 'F6', 'A6')): gl.n(.6 + j * .35, 2, nm, 52)
    s.length = n
    return s


def cue_partners(sec, shake_at):
    """Benny's Berry-ade partnership: a bouncy nylon-guitar-and-banjo tune in G; a little ta-da on the handshake."""
    bpm = 108; b2s = 60 / bpm
    s = Song(bpm, swing=.08); n = int(math.ceil(sec / b2s)) + 2; H = round(shake_at / b2s * 2) / 2
    gt = s.track(P['nylon'], vol=80, rev=55, pan=40); bj = s.track(P['banjo'], vol=60, rev=40, pan=70)
    bs = s.track(P['abass'], vol=80, rev=30); fl = s.track(P['flute'], vol=58, rev=70, pan=80)
    gl = s.track(P['glock'], vol=60, rev=75, pan=86); dr = s.track(0, drum=True, vol=46)
    prog = [('G', 4), ('C', 4), ('G', 4), ('D', 4), ('G', 4), ('C', 4), ('D', 4), ('G', 4)]
    strum(gt, prog, 0, n, rhythm=((0, 1), (1, .5), (1.5, .5), (2, 1), (3, .5), (3.5, .5)), octave=3, vel=52)
    arp(bj, prog, 8, max(0, n - 8), pat=(0, 2, 4, 1, 3, 5, 2, 4), sub=.5, octave=4, vel=42, span=1.2)
    bass(bs, prog, 0, n, 'root5', vel=70)
    grid(dr, 0, n, {'shaker': [.5, 1.5, 2.5, 3.5]}, 40)
    b = 16
    while b < H - 4: b = fl.mel(b, 'B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:1 | E5:.5 G5:.5 C6:1 B5:2 | A5:.5 G5:.5 F#5:.5 E5:.5 D5:1 B4:1 | A4:1 F#4:1 G4:2', 52) + 16
    for j, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(H + j * .25, 2, nm, 62)
    s.length = n
    return s


# ───────── memory verse song ─────────
def cue_jarsong(sec):
    """The Proverbs 3:9 song (G major, 4/4, 112 BPM; the voices are built by songs.py from songdefs.py).
    Intro: banjo rolls and the glockenspiel plays three coin 'clinks'. Verse 1: banjo picking, upright bass on 1 and 3,
    a soft kick, tambourine and claps, the tune doubled very softly by a tin whistle an octave up, and a glockenspiel
    clink on every held note where a coin drops in. Verse 2 adds a fiddle counter-line and strings. Sammy's solo
    strips back to banjo, bass and glockenspiel so his voice shines; the echo brings everyone back; the tags bounce
    home, and the ending rings with ten glockenspiel coins over a rolled harp chord."""
    s = Song(SD.SONG_BPM); M = SD.SONG_METER; O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS
    CH = SD.SONG_CHORDS
    bj = s.track(P['banjo'], vol=80, rev=40, pan=36)
    gt = s.track(P['nylon'], vol=62, rev=50, pan=60)
    bs = s.track(P['abass'], vol=90, rev=30)
    gl = s.track(P['glock'], vol=74, rev=80, pan=84)
    wh = s.track(P['whistle'], vol=54, rev=70, pan=72)
    fd = s.track(P['fiddle'], vol=66, rev=80, pan=88)
    st = s.track(P['slowstr'], vol=64, rev=90, cho=30, pan=50)
    hp = s.track(P['harp'], vol=70, rev=85, pan=28)
    dr = s.track(0, drum=True, vol=60, rev=40)
    spans = list(expand(CH, n))
    lines = SD.SONG
    solo = next(((l[1], l[1] + sum(x[1] for x in l[2])) for l in lines if l[0] == 'SAMMY' and l[1] > O + 24), (0, 0))
    v2 = O + 16
    for b0, c, d in spans:
        in_solo = solo[0] - .5 <= b0 < solo[1]
        # banjo rolls (softer in the solo), bass on 1 and 3
        tones = chord(c, 4); tones = tones + [x + 12 for x in tones]
        x = 0.0; k = 0
        while x < d - 1e-6 and b0 + x < END + 4:
            bj.n(b0 + x, .6, tones[[0, 2, 4, 1, 3, 5, 2, 4][k % 8] % len(tones)], (40 if in_solo else 50) + (6 if x % 1 < 1e-6 else 0))
            x += .5; k += 1
        if b0 < END:
            for xb in range(0, int(d), 2): bs.n(b0 + xb, 1.6, root(c, 'E2'), 78 if not in_solo else 64)
        if O <= b0 < END and not in_solo:
            for xb in range(int(d)):
                bb = b0 + xb
                if (bb - O) % 2 == 0: dr.n(bb, .3, DR['kick'], 52)
                else: dr.n(bb, .3, DR['clap'], 36); dr.n(bb + .5, .2, DR['tamb'], 30)
            for xb in (1, 3):
                if xb < d: [gt.n(b0 + xb, .3, p, 40) for p in voicing(c, midi('G3'))]
        if v2 <= b0 < END and not in_solo:
            for p in voicing(c, midi('D4')): st.n(b0, d * .98, p, 40)
    # the tune, doubled very softly an octave up (tin whistle), so the melody is always clear and in tune
    for l in lines:
        b = l[1]
        for nm, d, _ in l[2]:
            if not (solo[0] <= b < solo[1]): wh.n(b, min(d, 1.5) * .92, midi(nm) + 12, 36)
            b += d
    # fiddle counter-line in verse 2 and the tags
    fd.mel(v2, 'D5:4 | C5:2 D5:2 | E5:2 F#5:2 | G5:3 R:1', 50)
    fd.mel(v2 + 8, 'B4:4 | C5:2 D5:2 | C5:2 A4:2 | B4:4', 48)
    fd.mel(O + 48, 'D5:4 | F#5:4 | B4:4 | D5:2 C5:1 B4:1', 52)
    # intro: three coins, and the clinks where the coins drop
    for j, nm in enumerate(('G6', 'B6', 'D7')): gl.n(2 + j * 1.0, 1.2, nm, 62)
    for j, b in enumerate(SD.SONG_CLINKS): gl.n(b, 1.0, ['D7', 'B6', 'G6'][j % 3], 66)
    # ending: ten coins cascade over a rolled harp chord; everyone holds G
    for j, nm in enumerate(['G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F#6', 'G6', 'B6', 'D7']): gl.n(END + .5 + j * .25, 1.5, nm, 56 + j)
    roll(hp, END, [midi(x) for x in ('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5')], 6, 66, .1)
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(END, 7, p, 50)
    bs.n(END, 6, 'G2', 78); dr.n(END, 2, DR['crash'], 50)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_evening(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    ce = s.track(P['celesta'], vol=70, rev=92, pan=60); st = s.track(P['slowstr'], vol=54, rev=95)
    hp = s.track(P['harp'], vol=56, rev=90, pan=30)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=38)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=40, span=3)
    b = 2
    while b < n - 1: b = ce.mel(b, 'B5:2 A5:1 G5:1 | E5:4 | G5:2 E5:1 C5:1 | D5:4', 48) + 4
    return s


def cue_slowstep(sec):
    """Grandpa's four-second step: one long, low tuba note that swells and finally lands with a timpani thump."""
    s = Song(60); tu = s.track(P['tuba'], vol=90, rev=50); tm = s.track(P['timp'], vol=84, rev=50)
    bn = s.track(P['bassoon'], vol=70, rev=55, pan=64)
    for k in range(8): tu.n(k * .5, .5, 'G1', 44 + k * 4)
    bn.n(.2, 3.4, 'D3', 40)
    tm.n(3.65, 1.2, 'G2', 90); tu.n(3.65, 1, 'G1', 86)
    s.length = 6
    return s


# ───────── NEXT TIME teaser bed (about 13 s): Episode 8, "Worth the Wait: The Power of Patience" ─────────
def cue_teaser(sec, title_at):
    """A tick-tock pizzicato clock in G and a honey-sweet clarinet (the seed cake, the stopwatch, Sammy trying so hard
    to wait), a bassoon 'slooow step', then everything lands on a warm G major chord with a harp sweep and glockenspiel
    when the next episode's title appears (title_at = seconds into the cue)."""
    bpm = 100; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2; T = round(title_at / b2s * 2) / 2
    pz = s.track(P['pizz'], vol=84, rev=45, pan=50); cl = s.track(P['clarinet'], vol=66, rev=70, pan=34)
    gl = s.track(P['glock'], vol=60, rev=70, pan=84); bn = s.track(P['bassoon'], vol=70, rev=60, pan=70)
    st = s.track(P['slowstr'], vol=68, rev=90); hp = s.track(P['harp'], vol=80, rev=85, pan=40)
    dr = s.track(0, drum=True, vol=54, rev=40)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .5, 1.5, nm, 70)        # the NEXT TIME banner
    b = 2
    while b < T - 1:
        pz.n(b, .25, 'D4', 66); pz.n(b + 1, .25, 'A3', 58)                            # tick... tock...
        dr.n(b, .1, DR['wbhi'], 36); dr.n(b + 1, .1, DR['wblo'], 32)
        b += 2
    cl.mel(2, 'B4:1.5 D5:.5 G5:2 | F#5:1 E5:1 D5:2 | C5:1.5 E5:.5 A5:2 | G5:1 F#5:1 E5:1 D5:1', 56)
    bn.mel(max(2, T - 5), 'G2:2 A2:2', 52)
    for x in range(2, max(3, int(T) - 1), 4): st.n(x, 4, 'G3', 36); st.n(x, 4, 'D4', 32)
    roll(hp, T, [midi(x) for x in ('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5')], 4, 72, .08)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(T + .25 + i * .25, 2, nm, 62)
    for p in chord('G', 3) + chord('G', 4): st.n(T, 4.5, p, 60)
    dr.n(T, 2, DR['tri'], 54)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    rum = [S(k) - S('a13') + 0.4 for k in ('a14', 'a15', 'a16', 'a17')]
    coins = [0.4, 1.1, 1.35, 1.6, 2.3, 2.52, 2.74, 2.96, 3.18, 3.4]          # the clinks in hold s09 (seconds)
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)
    return [
        ('shop', cue_shop, 0.0, S('c01') + .8, -24, .8, 1.4, True),
        ('coins', cue_coins, S('c02'), S('c03') - .1, -16, .2, .6, False),
        ('payday', cue_payday, S('c03') - .1, E('c06') - .3, -22, .3, .5, True),
        ('whatnow', cue_whatnow, E('c06') - .2, E('c07'), -15, 0, .6, False),
        ('title', cue_title, S('t00'), S('a00') + .3, -9, 0, .8, False),
        ('morning', cue_morning, S('a00') + .3, S('a10b') - .1, -22, .8, .8, True),
        ('daydream', cue_daydream, S('a10b') - .1, E('a10b') + .2, -17, .1, .6, False),
        ('heart', cue_heart, E('a10b') + .2, S('a13') - .1, -25, .8, .6, True),
        ('rummage', lambda sec: cue_rummage(sec, rum), S('a13'), S('a19') + 1.0, -19, .3, .5, True),
        ('pinecone', cue_pinecone, S('a19') + 1.0, S('a24') - .1, -22, .6, .6, True),
        ('jars', cue_jars, S('a24') - .1, E('a25') + .4, -17, .3, .8, True),
        ('morning2', cue_morning, E('a25') + .4, S('s00') - .1, -24, 1.0, 1.0, True),
        ('beelab', cue_beelab, S('s00') - .1, S('s05'), -22, .2, .6, True),
        ('think', cue_think, S('s05'), E('s05') + .1, -22, .2, .3, False),
        ('lab', cue_lab, E('s05') + .1, S('s09'), -25, .6, .4, True),
        ('count', lambda sec: cue_count(sec, coins), S('s09'), E('s09') + 2.2, -17, 0, .8, False),
        ('lab2', cue_lab, E('s09') + 2.2, S('r00') - .2, -26, 1.0, 1.4, True),
        ('wonder', cue_wonder, S('r00') - .2, S('r02') - .2, -18, 1.2, 1.0, True),
        ('road', cue_road, S('r02') - .2, S('r04') - .2, -19, 1.0, 1.2, True),
        ('salem', cue_salem, S('r04') - .2, S('r08') - .2, -20, 1.2, 1.2, True),
        ('tenth', cue_tenth, S('r08') - .2, S('r12') - .2, -19, .6, 1.2, True),
        ('bethel', cue_bethel, S('r12') - .2, S('r14') - .1, -19, 1.2, 1.0, True),
        ('dawn', cue_dawn, S('r14') - .1, S('r15') - .1, -18, .6, .8, True),
        ('verses', cue_verses, S('r15') - .1, S('r21'), -21, 1.2, .8, True),
        ('virtue', cue_virtue, S('r21'), S('b00'), -14, 0, .8, False),
        ('strain', cue_strain, S('b00'), S('b02') - .1, -21, .2, .6, True),
        ('heart2', cue_heart, S('b02') - .1, S('b03') - .1, -26, .6, .4, True),
        ('felix', cue_fenton, S('b03') - .1, S('b06') + .8, -20, .1, .6, True),
        ('brave', lambda sec: cue_brave(sec, S('b06') + 2.4 - (S('b06') + .8)), S('b06') + .8, S('b07') - .05, -17, .8, .3, False),
        ('didit', cue_didit, S('b07') - .05, S('b07') + 1.6, -17, 0, .6, True),
        ('question', cue_question, E('b08') - 1.2, E('b08') + 1.0, -17, 0, .4, False),
        ('heron', cue_heron, E('b08') + 1.0, S('b15') - .1, -22, 1.0, .8, True),
        ('glow', cue_glow, S('b15') - .1, S('b16') + .5, -18, .2, .8, True),
        ('heart3', cue_heart, S('b16') + .5, S('b20') - .1, -25, .8, .8, True),
        ('partners', lambda sec: cue_partners(sec, S('b28') + .3 - (S('b20') - .1)), S('b20') - .1, S('o00') - .2, -22, .6, 1.2, True),
        ('owl', cue_owl, S('o00'), S('o15') - .2, -25, .5, 1.6, True),
        ('sprouts', cue_musicbox, S('o15') - .2, S('k00') - .1, -23, 1.0, 1.0, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .2, -18, 0, 1.2, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -22, .3, 1.2, True),
        ('jarsong', cue_jarsong, S('m00'), E('m00') + .2, -11, 0, 1.2, False),
        ('evening', cue_evening, E('m00') + .2, S('e03'), -24, 1.0, .5, True),
        ('slowstep', cue_slowstep, S('e03'), E('e04') + .4, -17, .2, .9, False),
        ('teaser', lambda sec: cue_teaser(sec, S('n04') - (S('e05') + .05) - .1), S('e05') + .05, E('n04') + .2, -15, .2, .8, True),
        ('grownups', cue_grownups, E('n04') + .2, S('z00') + .2, -23, 1.8, 1.0, True),
        ('outro', cue_outro, S('z00') + .2, tl['total'], -15, .5, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(shop=-32, coins=-28, payday=-31, whatnow=-26, title=-25.5, morning=-31, daydream=-27, heart=-33,
                rummage=-30, pinecone=-31, jars=-28, morning2=-33, beelab=-31, think=-31, lab=-32, count=-26, lab2=-33,
                wonder=-30, road=-30, salem=-30, tenth=-29, bethel=-30, dawn=-29, verses=-31, virtue=-26, strain=-30,
                heart2=-34, felix=-29, brave=-27, didit=-26, question=-26, heron=-31, glow=-28, heart3=-33, partners=-31,
                owl=-31.5, sprouts=-31, challenge=-29, recap=-31, jarsong=-25, evening=-33, slowstep=-27, teaser=-25,
                grownups=-33, outro=-24)
SONG_AT = dict(market='c01', title='t00', song='m00')
SONG_LUFS = dict(market=-20.0, title=-19.5, song=-19.5)
SONG_WET = dict(market=.18, title=.16, song=.20)
SFX_DB = dict(e7_market=-21, e7_hush=-20, e7_capclink=-14, e7_applause=-16, e7_sniffle=-18, e7_jar_clink=-14, e7_rummage=-17,
              e7_teacup=-15, e7_sock=-15, e7_harmonica=-15, e7_sandwich=-15, e7_pinecone=-14, e7_flinch=-17,
              e7_jar_set=-14, e7_bee_zip=-16, e7_flip=-15, e7_pouch=-16, e7_flock=-19, e7_bread=-16, e7_pour=-18,
              e7_dove=-17, e7_sheaf=-17, e7_stars=-19, e7_oil=-19, e7_tiptoe=-16, e7_breath=-17, e7_heron_step=-15,
              e7_roll=-16, e7_basket=-15, e7_fluff=-16, e7_shake=-15, e7_gulp=-14, e7_bell_bike=-16, e7_drop=-15,
              e7_highfive=-15, e7_tape=-16, e7_frost=-17, e7_slowstep=-14,
              buzz=-16, clink=-13, strain=-13, wind=-18, crickets=-21, clinks5=-14, snore=-16, thought_in=-15)
