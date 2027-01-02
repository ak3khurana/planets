"""Original score for EP003 "Good Servant, Terrible Master", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Warm, acoustic and never busy: woodwinds, strings, harp, guitars, glockenspiel, soft hand
percussion. Every bed under talk is ducked. Shared series cues (title, lab, wonder, verses, heart, prayer, owl, music
box, challenge, recap, Felix's clarinet, sting, question, grown-ups, outro) come from lib/music.py; these are new:

  dreammarch  the Coin Crows' dream: the series theme turned pompous, in G minor (trombone and horn, tuba oom-pah,
              bass drum), with woozy vibraphone whole-tone ripples. Comic, never scary.
  marchstop   the march runs down like a wind-up toy when Benny stops scrubbing
  realize     "Aren't YOU supposed to work for ME?": a hushed tremolo and a single questioning glock note
  hohoho      the crows' laugh: a timpani roll and a low brass swell (a grumble, not a roar)
  gulp        Benny to camera: tiptoe pizzicato and a clarinet question
  meadow      Act One's sunny meadow: nylon guitar, pizzicato, the series theme on flute
  counting    Benny counting: a celesta lullaby over clock-tick pizzicato that turns a little too precious
  hurt        Sammy flutters away: a solo oboe over soft strings (played straight)
  moat        the moat and the beetle "intruder": a deadpan bassoon march
  grandpa     Grandpa Moss shuffles up: a slow cello tune over harp (tortoise tempo)
  dreamflash  the dream flickers back: the pompous march for one bar, cut off by the jolt
  panic       "Are coins BAD?": scurrying xylophone and pizzicato
  easy        Grandpa chuckles: clarinet and strings, unhurried
  host        "I'm the HOST?!": a brass hit
  labsting    the Seed Lab fanfare (F major)
  build       the birdhouse build at 120 BPM, so the four hammer taps fall on the beats; ta-da on the roof
  imagine     "imagine somebody swinging it at that window": a dreamy tremolo swell and a harp ripple
  ponder      the viewer's thinking pause: a soft marimba tick-tock
  puppet      Barnaby's bossy hammer: the dream march again, small and silly on bassoon and tuba
  servant     the servant/master chalkboard: light marimba and pizzicato
  tuesday     Benny's Tuesday pie chart: clock ticks and a tired bassoon
  road        a dusty road in Judea: nylon "oud", frame drum, a Mixolydian flute
  beheld      "Then Jesus, beholding him, loved him": harp alone, then strings and horn bloom on the held picture
  command     under the Scripture of r07: barely-there strings
  grieved     footprints walking away: a cello lament in B minor
  treasure    "who sits on the throne of your heart?": piano and strings, hopeful
  church      open doors and shared bread: a warm folk tune (fiddle, guitar, tambourine)
  virtue      the Virtue Spotlight sting (F major glock, harp, strings)
  fist        Benny's fist: low clarinet over tremolo
  freeze      his hand freezes over the pouch: suspended tremolo, celesta ticks
  wilt        "When you say it like that, it sounds bad": a drooping clarinet
  resolve     "Coins, you work for ME": pizzicato climbing, strings building
  openhand    THE KEY IMAGE: a suspended chord that resolves to warm F major on Benny's exhale
  run         Benny tucks the coins away and runs: a quick pizzicato scurry
  hooray      "Hip-hip-HOORAY!": brass and glock
  sunset      the kids flop on the grass at sunset: guitar, strings, flute
  idea        IDEA #9: celesta and pizzicato asking a question
  twostep     the memory-verse song accompaniment (gospel-folk two-step, F major, 108 BPM; see songdefs.py)
  frost       frost on Little Oak: celesta and glock sparkles over hushed strings
  felixcart   Felix's cart rolls in: his clarinet theme with tinsel sparkles
  choice      cozy or shiny: warm strings and a glinting glock take turns
  teaser      the NEXT TIME bed for Episode 4 (Needs vs. Wants: Cozy or Shiny?): a chilly pizzicato tiptoe and
              sparkles, then a cozy chord and harp sweep on the title

Fun pass (January 2027): new cues for the new gags (comic timing first; the deadpan lines and the twist sit in silence)
  smudge      the smudge's motif (a17a, and again for the mirror mimicry at b08c): a sly celesta "peek" over tiptoe
              pizzicato, asking "what IS that?"
  fortbean    Fort Bean's chain reaction (a20a) at 120 BPM, so each link lands on a beat: a clockwork tick-tock, a glock
              CLANG, a xylophone acorn rolling down the chute, a piccolo "ta-da" on the flag, a wood-block CLACK, a
              bassoon "uh-oh" climb, and a tuba-and-timpani BWOMP on the net; then nothing at all (a20b, a21 are dry)
  giggle      the laughter beds (s18c, b19e): a giggly xylophone and pizzicato, hee-hee thirds tumbling down
  shanty      Felix's Fast Exit by sea (b13b): a pompous little accordion-and-tuba sea shanty that goes round and round
              the same four bars (and stops dead for "Mr. Fox? It's a circle.")
  taffy       the sticky wing (b19a-b19c): a tremolo stretching up and up, and a pizzicato PLINK when they pop apart
  golddream   the tag (x00-x03): the Coin Crows' march, now in G MAJOR on bassoon, clarinet and glockenspiel, busy and
              cheerful; it stops for "I saw that."
  (shared cues reused: cue_pitch for Felix's ZING-ZING buffing, cue_realize again for "The smudge... is ME?", and
  cue_fenton, soft, for Felix's sheepish paddle away)
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, ending, bars_for,  # noqa: E402
                   THEME_A, THEME_CH, FELIX_MEL, FELIX_CH,
                   cue_chase, cue_fenton, cue_sting, cue_title, cue_lab, cue_wonder, cue_verses, cue_tiptoe,
                   cue_heart, cue_prayer, cue_owl, cue_musicbox, cue_challenge, cue_recap, cue_question,
                   cue_grownups, cue_outro, cue_pitch)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep003_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def nbeats(sec, bpm): return int(math.ceil(sec / (60 / bpm)))


# the series theme (THEME_A, G major) turned pompous and minor: what money sounds like when it is the boss
BOSS = ('G4:1 Bb4:1 D5:1 D5:1 | Eb5:1 D5:1 Bb4:1 G4:1 | C5:1 A4:1 F#4:1 A4:1 | D5:4 | '
        'G4:1 Bb4:1 D5:1 G5:1 | F#5:1 Eb5:1 D5:1 Bb4:1 | C5:1 Bb4:1 A4:1 F#4:1 | G4:4')
BOSS_CH = [('Gm', 4), ('Cm', 2), ('Gm', 2), ('Cm', 2), ('D7', 2), ('D7', 4), ('Gm', 4), ('D7', 2), ('Eb', 2), ('Cm', 2), ('D7', 2), ('Gm', 4)]


# ───────── cold open: the Coin Crows' dream ─────────
def cue_dreammarch(sec):
    s = Song(92); n = bars_for(sec, 92) * 4
    tb = s.track(P['trombone'], vol=92, rev=70, pan=44); hn = s.track(P['horn'], vol=80, rev=75, pan=70)
    tu = s.track(P['tuba'], vol=92, rev=45); vb = s.track(P['vibes'], vol=58, rev=90, pan=96)
    br = s.track(P['brass'], vol=66, rev=70, pan=56); dr = s.track(0, drum=True, vol=70, rev=60)
    bass(tu, BOSS_CH, 0, n, 'oompah', octave=1, vel=78)
    for b0, c, d in expand(BOSS_CH, n):                        # stuffy brass chords on 1 and 3
        for x in (0, 2):
            if x < d: [br.n(b0 + x, .5, p, 56) for p in voicing(c, midi('Bb3'))]
    grid(dr, 0, n, {'kick': [0], 'snare': [2], 'brush': [1, 3]}, 50)
    for k in range(8): dr.n(k * .125, .12, DR['snare'], 40 + k * 4)  # a pompous little roll to start
    b = 0; k = 0
    while b < n - 1:                                           # the tune, booming, alternating trombone and horn
        b = (tb if k % 2 == 0 else hn).mel(b, BOSS, 74, oct_shift=-1); k += 1
    for b in range(2, n, 8):                                    # woozy whole-tone ripples (the dream)
        for j, nm in enumerate(('C6', 'D6', 'E6', 'F#6', 'G#6', 'A#6')): vb.n(b + j * .17, 1.2, nm, 40 - j * 2)
    return s


def cue_marchstop(sec):
    """The march runs down like a wind-up toy: each note longer and lower, then a last tired puff."""
    s = Song(130); tu = s.track(P['tuba'], vol=96, rev=50); tb = s.track(P['trombone'], vol=84, rev=60, pan=44)
    tm = s.track(P['timp'], vol=70, rev=50)
    x = 0.0
    for k, (nm, d) in enumerate((('D3', .45), ('C#3', .55), ('C3', .7), ('B2', .9), ('Bb2', 1.3), ('A2', 2.2))):
        tu.n(x, d * .95, nm, 84 - k * 6); tb.n(x, d * .95, midi(nm) + 12, 70 - k * 6); x += d
    tm.n(x - 2.2, 2.0, 'A1', 46)
    s.length = math.ceil(x) + 1
    return s


def cue_realize(sec):
    s = Song(70); n = nbeats(sec, 70)
    tr_ = s.track(P['tremolo'], vol=70, rev=90); gl = s.track(P['glock'], vol=56, rev=90, pan=84)
    pz = s.track(P['pizz'], vol=70, rev=60, pan=40)
    for p in (midi('G3'), midi('C4'), midi('D4')): tr_.n(0, n * .55, p, 40)            # Gsus4: a held question...
    for p in (midi('G3'), midi('Bb3'), midi('D4')): tr_.n(n * .55, n * .45, p, 46)     # ...and the minor answer
    gl.n(.5, 3, 'D6', 46)
    pz.n(n * .55 + .4, .3, 'G4', 60); pz.n(n * .55 + 1.0, .3, 'D5', 56)               # the crows glance at each other
    s.length = n
    return s


def cue_hohoho(sec):
    s = Song(90); n = nbeats(sec, 90)
    tm = s.track(P['timp'], vol=96, rev=50); br = s.track(P['brass'], vol=84, rev=70)
    tu = s.track(P['tuba'], vol=90, rev=50); tr_ = s.track(P['tremolo'], vol=70, rev=80)
    for k in range(int(n * 6)): tm.n(k / 6, .17, 'G1', 40 + min(50, k * 3))
    for p in (midi('G2'), midi('D3'), midi('G3'), midi('Bb3')): br.n(0, n - .5, p, 60)
    tu.n(0, n - .5, 'G1', 70)
    for p in (midi('G2'), midi('D3')): tr_.n(0, n - .5, p, 50)
    s.length = n
    return s


def cue_gulp(sec):
    s = Song(96); n = nbeats(sec, 96)
    pz = s.track(P['pizz'], vol=84, rev=50, pan=56); cl = s.track(P['clarinet'], vol=70, rev=60, pan=30)
    bn = s.track(P['bassoon'], vol=74, rev=55, pan=70)
    bn.mel(0, 'D3:.5 C#3:.5 C3:1', 66)                         # "Okay..."
    for b in range(2, max(3, n - 2)):
        pz.n(b, .3, ('G3', 'D4', 'Bb3', 'D4')[b % 4], 62)
    cl.mel(max(2, n - 3.5), 'A4:.5 Bb4:.5 C#5:1.5', 62)        # "...how do I get OUT?"
    s.length = n
    return s


# ───────── act one ─────────
def cue_meadow(sec):
    s = Song(100); n = bars_for(sec, 100) * 4
    gt = s.track(P['nylon'], vol=82, rev=60, pan=40); pz = s.track(P['pizz'], vol=74, rev=40, pan=60)
    fl = s.track(P['flute'], vol=66, rev=75, pan=78); dr = s.track(0, drum=True, vol=44, rev=40)
    arp(gt, THEME_CH, 0, n, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=56, span=2)
    bass(pz, THEME_CH, 0, n, 'root5', octave=2, vel=66)
    grid(dr, 0, n, {'shaker': [.5, 1.5, 2.5, 3.5]}, 40)
    b = 4
    while b < n - 1: b = fl.mel(b, THEME_A, 58) + 8
    return s


def cue_counting(sec):
    """Benny counting: the Episode 2 celesta motif, by day, over clock-tick pizzicato (too precious by half)."""
    s = Song(84); n = bars_for(sec, 84) * 4
    ce = s.track(P['celesta'], vol=72, rev=85, pan=62); pz = s.track(P['pizz'], vol=62, rev=50, pan=36)
    st = s.track(P['slowstr'], vol=52, rev=90); bn = s.track(P['bassoon'], vol=56, rev=60, pan=78)
    prog = [('Dm', 4), ('Gm', 4), ('Dm', 4), ('A7', 4)]
    pad(st, prog, 0, n, octave=3, vel=36)
    for b in range(n): pz.n(b, .2, 'A4' if b % 2 == 0 else 'E4', 40)          # tick... tock...
    b = 0; k = 0
    while b < n - 1:
        b = ce.mel(b, 'A5:1 F5:1 D5:2 | Bb5:1 G5:1 D5:2 | A5:1 F5:1 D5:1 E5:1 | C#5:4', 52)
        if k % 2: bn.mel(b - 16, 'D3:4 | G2:4 | D3:4 | A2:4', 46)
        k += 1
    return s


def cue_hurt(sec):
    s = Song(60); n = bars_for(sec, 60) * 4
    ob = s.track(P['oboe'], vol=84, rev=85, pan=56); st = s.track(P['slowstr'], vol=60, rev=95)
    hp = s.track(P['harp'], vol=50, rev=90, pan=30)
    prog = [('Cm', 4), ('Ab', 4), ('Eb', 4), ('Bb', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=36, span=3)
    ob.mel(.5, 'G4:1.5 F4:.5 Eb4:1.5 | C4:4 | Eb4:1 F4:1 G4:1 Ab4:1 | G4:4 | F4:1.5 Eb4:.5 D4:2', 64)
    return s


def cue_moat(sec):
    s = Song(104); n = bars_for(sec, 104) * 4
    bn = s.track(P['bassoon'], vol=86, rev=45, pan=60); pz = s.track(P['pizz'], vol=74, rev=40, pan=40)
    dr = s.track(0, drum=True, vol=50)
    prog = [('C', 4), ('G7', 4), ('C', 4), ('G7', 2), ('C', 2)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=66)
    grid(dr, 0, n, {'wblo': [1, 3]}, 44)
    b = 2
    while b < n - 1:
        b = bn.mel(b, 'C3:.5 E3:.5 G3:.5 R:.5 E3:.5 R:.5 C3:1 | B2:.5 D3:.5 F3:.5 R:.5 D3:.5 R:.5 G2:1 | '
                      'C3:.5 E3:.5 G3:.5 C4:.5 B3:.5 G3:.5 E3:1 | F3:.5 D3:.5 B2:.5 G2:.5 C3:2', 64) + 4
    return s


def cue_grandpa(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    ce = s.track(P['cello'], vol=84, rev=80, pan=62); hp = s.track(P['harp'], vol=60, rev=85, pan=34)
    st = s.track(P['slowstr'], vol=56, rev=92); dr = s.track(0, drum=True, vol=36, rev=60)
    prog = [('F', 4), ('C', 4), ('Dm', 4), ('Bb', 2), ('C', 2), ('F', 4), ('Bb', 4), ('F', 2), ('C', 2), ('F', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=44, span=3)
    grid(dr, 0, n, {'brush': [0, 2]}, 34)                     # slow, steady tortoise steps
    b = 2
    while b < n - 1:
        b = ce.mel(b, 'A3:2 C4:1 F4:1 | E4:2 C4:2 | D4:1 E4:1 F4:1 A4:1 | G4:2 E4:2 | F4:3 C4:1 | D4:2 Bb3:2 | A3:2 G3:2 | F3:4', 64) + 4
    return s


def cue_dreamflash(sec):
    s = Song(92); n = nbeats(sec, 92)
    tb = s.track(P['trombone'], vol=88, rev=75, pan=44); tu = s.track(P['tuba'], vol=88, rev=50)
    vb = s.track(P['vibes'], vol=60, rev=90, pan=96)
    for j, nm in enumerate(('C6', 'D6', 'E6', 'F#6', 'G#6', 'A#6')): vb.n(j * .15, 1.2, nm, 44 - j * 2)
    tb.mel(.5, 'G3:1 Bb3:1 D4:1 D4:1', 74)
    bass(tu, [('Gm', 4)], .5, 4, 'oompah', octave=1, vel=74)
    s.length = n
    return s


def cue_panic(sec):
    s = Song(152); n = bars_for(sec, 152) * 4
    xy = s.track(P['xylo'], vol=74, rev=40, pan=80); pz = s.track(P['pizz'], vol=80, rev=40, pan=40)
    for b in range(0, n, 4):
        xy.mel(b, 'A5:.25 C6:.25 E6:.25 C6:.25 B5:.25 D6:.25 F6:.25 D6:.25', 58)
        for k, nm in enumerate(('A2', 'E3', 'G#2', 'E3')): pz.n(b + k, .4, nm, 66)
    return s


def cue_easy(sec):
    s = Song(80); n = bars_for(sec, 80) * 4
    cl = s.track(P['clarinet'], vol=70, rev=70, pan=60); st = s.track(P['strings'], vol=62, rev=85)
    pz = s.track(P['pizz'], vol=60, rev=50, pan=36)
    prog = [('F', 4), ('Bb', 2), ('C7', 2), ('F', 4), ('C7', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    bass(pz, prog, 0, n, 'root5', octave=2, vel=56)
    cl.mel(0, 'C5:.5 A4:.5 F4:1 R:2 | D5:.5 C5:.5 A4:1 G4:2 | F4:1 A4:1 C5:2', 56)   # a warm chuckle
    return s


def cue_host(sec):
    s = Song(120); br = s.track(P['brass'], vol=100, rev=60); dr = s.track(0, drum=True, vol=84)
    gl = s.track(P['glock'], vol=70, rev=70, pan=84)
    for p in chord('F', 4): br.n(0, .3, p, 90); br.n(.5, 1.6, p + 2, 100)
    dr.n(.5, 1, DR['crash'], 90)
    for j, nm in enumerate(('A5', 'C6', 'F6')): gl.n(.5 + j * .12, 1.5, nm, 66)
    s.length = 3
    return s


# ───────── the seed lab ─────────
def cue_labsting(sec):
    s = Song(132); tp = s.track(P['trumpet'], vol=100, rev=60, pan=60); br = s.track(P['brass'], vol=88, rev=60)
    gl = s.track(P['glock'], vol=72, rev=70, pan=86); dr = s.track(0, drum=True, vol=88)
    tp.mel(0, 'C5:.5 F5:.5 A5:.5 C6:1.5 A5:.5 Bb5:.5 C6:2', 98)
    for x, c in ((0, 'F'), (1.5, 'Bb'), (3.5, 'C'), (4.5, 'F')): [br.n(x, 1, p, 88) for p in chord(c, 4)]
    for k in range(8): dr.n(k * .25, .2, DR['snare'], 56 + k * 5)
    dr.n(4.5, 2, DR['crash'], 100); dr.n(4.5, 1, DR['kick'], 96)
    for j, p in enumerate(['C6', 'F6', 'A6', 'C7']): gl.n(4.5 + j * .12, 2, p, 66)
    s.length = 7
    return s


def cue_build(sec):
    """Starts exactly at s05; at 120 BPM the hammer sfx (s05 + 1.0, 1.5, 2.0, 2.5 s) fall on beats 2-5.
    Ta-da on beat 6 (the roof goes on), then a cozy little vamp for 'I live here now.'"""
    s = Song(120); n = max(14, nbeats(sec, 120))
    xy = s.track(P['xylo'], vol=72, rev=50, pan=76); pz = s.track(P['pizz'], vol=80, rev=40, pan=40)
    gl = s.track(P['glock'], vol=70, rev=75, pan=86); hp = s.track(P['harp'], vol=72, rev=85, pan=30)
    mb = s.track(P['musicbox'], vol=64, rev=85, pan=60); dr = s.track(0, drum=True, vol=56)
    xy.mel(0, 'C5:.25 D5:.25 E5:.25 F5:.25 G5:.25 A5:.25 Bb5:.25 B5:.25', 56)        # tools out!
    for b in (2, 3, 4, 5):                                                             # with the hammer
        for p in voicing(('F', 'Bb', 'C', 'F')[b - 2], midi('F3')): pz.n(b, .3, p, 64)
        dr.n(b, .2, DR['wbhi'], 50)
    for p in chord('F', 4) + [midi('A5'), midi('C6')]: gl.n(6, 2.5, p, 64)            # ta-da!
    for j, p in enumerate(['F3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5']): hp.n(6 + j * .06, 3, p, 62 - j * 2)
    b = 9
    while b < n - 1:                                                                   # a cozy little home
        mb.mel(b, 'A5:1 C6:1 F5:2', 46)
        for p in voicing('F', midi('A3')): pz.n(b, .4, p, 40)
        for p in voicing('Bb', midi('A3')): pz.n(b + 2, .4, p, 38)
        b += 4
    s.length = n
    return s


def cue_imagine(sec, at):
    """A hushed tremolo under 'Now imagine...', swelling into the glass's shimmer and the tiny imagined crack (`at`
    seconds in), then a soft held chord with vibraphone while Sammy peeks through his feathers."""
    bpm = 66; s = Song(bpm); n = nbeats(sec, bpm); A = max(2, round(at * bpm / 60 * 2) / 2)
    tr_ = s.track(P['tremolo'], vol=74, rev=90); vb = s.track(P['vibes'], vol=58, rev=90, pan=80)
    hp = s.track(P['harp'], vol=76, rev=90, pan=34)
    ch = (midi('D3'), midi('A3'), midi('E4'), midi('F4'))
    for p in ch: tr_.n(.5, A - 1.5, p, 34)
    for p in ch: tr_.n(A - 1, 1.2, p, 56)                                   # the swell
    for b in range(1, int(A) - 1, 2): vb.n(b, 1.6, ('A5', 'F5', 'E5', 'D5')[(b // 2) % 4], 36)
    for j, nm in enumerate(('D5', 'E5', 'F5', 'A5', 'D6', 'E6', 'F6', 'A6')): hp.n(A - .4 + j * .05, 1.5, nm, 54)
    for p in (midi('D3'), midi('A3'), midi('D4'), midi('F4')): tr_.n(A + .2, max(1, n - A), p, 32)   # held, hushed
    vb.n(A + .8, 2.5, 'D6', 30)
    s.length = n
    return s


def cue_ponder(sec):
    s = Song(90); n = nbeats(sec, 90)
    mb = s.track(P['marimba'], vol=66, rev=60, pan=50); bn = s.track(P['bassoon'], vol=60, rev=60, pan=70)
    for b in range(n): mb.n(b, .3, 'C5' if b % 2 == 0 else 'G4', 44)                     # tick-tock, think-think
    bn.mel(0, 'F3:1 G3:1 A3:1 B3:1', 44)
    s.length = n
    return s


def cue_puppet(sec):
    """Barnaby's bossy hammer: the dream march again, but small and silly (bassoon, tuba, wood block)."""
    s = Song(120); n = bars_for(sec, 120) * 4
    bn = s.track(P['bassoon'], vol=84, rev=45, pan=62); tu = s.track(P['tuba'], vol=80, rev=40)
    dr = s.track(0, drum=True, vol=50)
    bass(tu, BOSS_CH, 0, n, 'oompah', octave=1, vel=64)
    grid(dr, 0, n, {'wblo': [0, 2], 'wbhi': [1, 3]}, 42)
    b = 0
    while b < n - 1: b = bn.mel(b, BOSS, 60, oct_shift=-1, legato=.6)
    return s


def cue_servant(sec):
    s = Song(96); n = bars_for(sec, 96) * 4
    mb = s.track(P['marimba'], vol=70, rev=50, pan=40); pz = s.track(P['pizz'], vol=70, rev=40, pan=60)
    gl = s.track(P['glock'], vol=50, rev=75, pan=86)
    prog = [('F', 4), ('C', 4), ('Dm', 4), ('Bb', 2), ('C', 2)]
    arp(mb, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=48, span=1)
    bass(pz, prog, 0, n, 'root5', octave=2, vel=60)
    for b in range(0, n, 8): gl.n(b, 2, 'C6', 40)
    return s


def cue_tuesday(sec):
    s = Song(100); n = bars_for(sec, 100) * 4
    pz = s.track(P['pizz'], vol=70, rev=50, pan=40); bn = s.track(P['bassoon'], vol=66, rev=60, pan=66)
    dr = s.track(0, drum=True, vol=48); st = s.track(P['slowstr'], vol=48, rev=90)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A7', 4)]
    grid(dr, 0, n, {'wbhi': [0, 2], 'wblo': [1, 3]}, 40)                          # the clock
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=58)
    pad(st, prog, 0, n, octave=3, vel=32)
    b = 4
    while b < n - 1: b = bn.mel(b, 'A3:2 F3:2 | D3:4 | G3:2 Bb3:1 G3:1 | E3:4', 50) + 4
    return s


# ───────── the ring window ─────────
def cue_road(sec):
    s = Song(84); n = bars_for(sec, 84) * 4
    gt = s.track(P['nylon'], vol=80, rev=60, pan=56); fl = s.track(P['flute'], vol=64, rev=85, pan=80)
    st = s.track(P['slowstr'], vol=56, rev=90); dr = s.track(0, drum=True, vol=50, rev=50)
    prog = [('D', 4), ('C', 4), ('D', 4), ('G', 2), ('D', 2)]                       # Mixolydian: the flat seventh
    pad(st, prog, 0, n, octave=3, vel=38)
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for k, x in enumerate((0, .5, 1.5, 2, 3)):
            if x < d: gt.n(b + x, .4, tones[k % 3] + (12 if k > 2 else 0), 56)
    grid(dr, 0, n, {'tomlo': [0, 1.5], 'tomhi': [2.5]}, 44)
    b = 4
    while b < n - 1: b = fl.mel(b, 'A5:1.5 G5:.5 F#5:1 E5:1 | D5:2 C5:2 | D5:1 E5:.5 F#5:.5 G5:1 A5:1 | F#5:1 E5:1 D5:2', 56) + 4
    return s


def cue_beheld(sec, bloom):
    """Harp alone under Grandpa's reading, then strings and horn bloom at `bloom` seconds (the held picture of the
    golden light, just after 'loved him'), and settle."""
    bpm = 60; s = Song(bpm); n = nbeats(sec, bpm); B = round(bloom * bpm / 60 * 2) / 2
    hp = s.track(P['harp'], vol=72, rev=90, pan=34); st = s.track(P['strings'], vol=80, rev=92)
    hn = s.track(P['horn'], vol=70, rev=88, pan=70); oo = s.track(P['oohs'], vol=50, rev=95)
    pre = [('D', 4), ('G', 4), ('Bm', 4), ('A', 4)]
    arp(hp, pre, 0, B, pat=(0, 1, 2, 1), sub=1, octave=3, vel=44, span=3)
    bloomp = [('G', 2), ('D', 2), ('Em', 2), ('A', 2), ('D', 4)]
    for b0, c, d in expand(bloomp, max(4, n - B)):
        for p in voicing(c, midi('D4')) + [root(c, 'D3')]: st.n(B + b0, d * .99, p, 56)
        for p in voicing(c, midi('A3')): oo.n(B + b0, d * .98, p, 40)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4']): hp.n(B + j * .08, 4, p, 58 - j * 2)
    hn.mel(B, 'D4:1 G4:1 B4:2 | A4:1 F#4:1 D4:2 | E4:1 G4:1 B4:1 C#5:1 | D5:4', 62)
    s.length = n
    return s


def cue_command(sec):
    s = Song(60); n = nbeats(sec, 60)
    st = s.track(P['slowstr'], vol=60, rev=95); hp = s.track(P['harp'], vol=46, rev=92, pan=34)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=34)
    for b in range(0, n, 4): hp.n(b, 3, root(prog[(b // 4) % 4][0], 'G2'), 36)
    s.length = n
    return s


def cue_grieved(sec):
    s = Song(56); n = bars_for(sec, 56) * 4
    ce = s.track(P['cello'], vol=94, rev=88, pan=60); st = s.track(P['slowstr'], vol=62, rev=95)
    hp = s.track(P['harp'], vol=48, rev=90, pan=30)
    prog = [('Bm', 4), ('G', 4), ('Em', 4), ('F#', 4), ('Bm', 4), ('Em', 4), ('F#7', 4), ('Bm', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=36, span=3)
    ce.mel(0, 'B3:2 A3:1 F#3:1 | G3:3 F#3:1 | E3:2 D3:1 C#3:1 | C#3:4 | D3:2 E3:1 F#3:1 | G3:3 F#3:1 | E3:1 D3:1 C#3:1 E3:1 | B2:4', 76)
    return s


def cue_treasure(sec):
    s = Song(66); n = bars_for(sec, 66) * 4
    pn = s.track(P['piano'], vol=78, rev=80, pan=54); st = s.track(P['slowstr'], vol=58, rev=92)
    prog = [('G', 4), ('D', 4), ('Em', 4), ('C', 2), ('D', 2)]
    arp(pn, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=48, span=2)
    pad(st, prog, 0, n, octave=3, vel=38)
    return s


def cue_church(sec):
    s = Song(96); n = bars_for(sec, 96) * 4
    gt = s.track(P['nylon'], vol=80, rev=60, pan=40); fd = s.track(P['fiddle'], vol=70, rev=80, pan=82)
    pz = s.track(P['pizz'], vol=70, rev=40, pan=56); st = s.track(P['slowstr'], vol=54, rev=90)
    dr = s.track(0, drum=True, vol=46, rev=50)
    prog = [('D', 4), ('G', 4), ('D', 4), ('A', 4), ('D', 4), ('G', 4), ('A', 2), ('G', 2), ('D', 4)]
    strum(gt, prog, 0, n, rhythm=((0, 1), (1, .5), (2, 1), (3, .5)), octave=3, vel=54)
    bass(pz, prog, 0, n, 'root5', octave=2, vel=62)
    pad(st, prog, 0, n, octave=3, vel=36)
    grid(dr, 0, n, {'tamb': [1, 3]}, 38)
    b = 4
    while b < n - 1:
        b = fd.mel(b, 'F#5:1 A5:1 D6:1.5 C#6:.5 | B5:1 G5:1 D5:2 | F#5:1 A5:1 B5:1 A5:1 | E5:4 | '
                      'F#5:1 A5:1 D6:1.5 C#6:.5 | B5:1 G5:1 E5:2 | C#5:1 E5:1 A5:1 G5:1 | F#5:4', 56) + 4
    return s


def cue_virtue(sec):
    s = Song(110); gl = s.track(P['glock'], vol=84, rev=70); st = s.track(P['strings'], vol=74, rev=80)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    for i, nm in enumerate(('F5', 'A5', 'C6', 'F6')): gl.n(i * .5, 2.5, nm, 76)
    for p in chord('F', 4): st.n(0, 5, p, 62)
    for j, p in enumerate(['F3', 'C4', 'F4', 'A4', 'C5', 'F5']): hp.n(j * .1, 4, p, 60)
    s.length = 6
    return s


# ───────── act two ─────────
def cue_fist(sec):
    s = Song(60); n = nbeats(sec, 60)
    cl = s.track(P['clarinet'], vol=70, rev=80, pan=60); tr_ = s.track(P['tremolo'], vol=58, rev=90)
    for p in (midi('A2'), midi('E3'), midi('C4')): tr_.n(0, n, p, 34)
    cl.mel(.5, 'E3:2 F3:2 | E3:1.5 D#3:.5 E3:2', 52)
    s.length = n
    return s


def cue_freeze(sec):
    s = Song(70); n = nbeats(sec, 70)
    tr_ = s.track(P['tremolo'], vol=66, rev=90); ce = s.track(P['celesta'], vol=56, rev=90, pan=84)
    k = max(2, n // 2)
    for p in (midi('A2'), midi('D3'), midi('E3'), midi('A3')): tr_.n(0, k, p, 34)       # Asus4 hangs in the air...
    for p in (midi('C3'), midi('F3'), midi('G3'), midi('C4')): tr_.n(k, n - k, p, 42)   # ...and starts to think
    for b in range(0, k, 2): ce.n(b + .5, .5, 'E6', 34)
    s.length = n
    return s


def cue_wilt(sec):
    s = Song(96); cl = s.track(P['clarinet'], vol=74, rev=70, pan=70); pz = s.track(P['pizz'], vol=60, rev=50)
    cl.mel(0, 'E5:.5 D#5:.5 D5:.5 C#5:1.5', 56)
    pz.n(3, .4, 'A2', 46)
    s.length = 4
    return s


def cue_resolve(sec):
    s = Song(100); n = bars_for(sec, 100) * 4
    pz = s.track(P['pizz'], vol=78, rev=40, pan=40); st = s.track(P['strings'], vol=66, rev=85)
    prog = [('F', 4), ('Gm', 4), ('Am', 4), ('Bb', 2), ('C', 2)]
    for b, c, d in expand(prog, n):
        tones = chord(c, 3)
        for x in range(int(d)): pz.n(b + x, .35, tones[x % 3] + (12 if x == 3 else 0), min(70, 50 + b))   # climbing
        for p in voicing(c, midi('F3')): st.n(b, d * .98, p, min(60, 36 + b * 2))
    return s


def cue_openhand(sec, exhale):
    """The key image: a suspended chord holds while the fist opens finger by finger; on the exhale it resolves to
    a warm F major (harp roll, strings, horn), and a glock glint answers the coins in the open palm."""
    bpm = 66; s = Song(bpm); n = nbeats(sec, bpm); X = round(exhale * bpm / 60 * 2) / 2
    st = s.track(P['strings'], vol=78, rev=92); hn = s.track(P['horn'], vol=72, rev=88, pan=66)
    hp = s.track(P['harp'], vol=76, rev=90, pan=34); gl = s.track(P['glock'], vol=56, rev=90, pan=86)
    oo = s.track(P['oohs'], vol=48, rev=95)
    for p in (midi('F3'), midi('Bb3'), midi('C4'), midi('F4')): st.n(0, X, p, 40)         # Fsus4: holding on
    for k in range(4): hp.n(k * X / 4, 1, ('C5', 'Bb4', 'C5', 'Bb4')[k], 40 + k * 4)      # one finger at a time
    for p in (midi('F3'), midi('A3'), midi('C4'), midi('F4'), midi('A4')): st.n(X, n - X, p, 58)   # ...and let go
    for p in (midi('A3'), midi('C4'), midi('F4')): oo.n(X, n - X, p, 40)
    for j, p in enumerate(['F2', 'C3', 'F3', 'A3', 'C4', 'F4', 'A4', 'C5']): hp.n(X + j * .08, 4, p, 60 - j * 2)
    hn.mel(X, 'C4:1 F4:1 A4:3', 60)
    gl.n(X + 1.7, 3, 'A6', 40)
    s.length = n
    return s


def cue_run(sec):
    s = Song(132); n = nbeats(sec, 132)
    pz = s.track(P['pizz'], vol=78, rev=40, pan=50); xy = s.track(P['xylo'], vol=58, rev=50, pan=80)
    for k, nm in enumerate(('G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4')): pz.n(k * .5, .25, nm, 52 + k * 2)   # off he runs
    xy.mel(4, 'D5:.5 B4:.5 G4:1', 44)
    s.length = n
    return s


def cue_hooray(sec):
    s = Song(120); br = s.track(P['brass'], vol=96, rev=60); gl = s.track(P['glock'], vol=74, rev=70, pan=84)
    dr = s.track(0, drum=True, vol=74)
    for p in chord('G', 4): br.n(0, .3, p, 84); br.n(.5, 1.4, p, 94)
    for j, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(.5 + j * .1, 1.5, nm, 64)
    dr.n(.5, 1, DR['crash'], 80)
    s.length = 3
    return s


def cue_sunset(sec):
    s = Song(70); n = bars_for(sec, 70) * 4
    gt = s.track(P['nylon'], vol=80, rev=70, pan=44); st = s.track(P['slowstr'], vol=58, rev=92)
    fl = s.track(P['flute'], vol=58, rev=88, pan=78)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4), ('G', 4), ('C', 4), ('Am', 2), ('D', 2), ('G', 4)]
    arp(gt, prog, 0, n, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=50, span=2)
    pad(st, prog, 0, n, octave=3, vel=38)
    fl.mel(4, 'B4:2 D5:1 G5:1 | E5:4 | C5:2 E5:1 G5:1 | F#5:4 | G5:2 D5:1 B4:1 | C5:2 E5:2 | A4:2 F#4:2 | G4:4', 50)
    return s


def cue_idea(sec):
    s = Song(100); n = nbeats(sec, 100)
    ce = s.track(P['celesta'], vol=70, rev=85, pan=60); pz = s.track(P['pizz'], vol=70, rev=50, pan=40)
    for k, nm in enumerate(('G3', 'B3', 'D4', 'G4')): pz.n(k * .5 + .5, .3, nm, 56)
    ce.mel(2.5, 'D5:.5 E5:.5 G5:.5 B5:.5 A5:1.5', 54)                     # hmm... an idea!
    s.length = n
    return s


# ───────── memory verse song ─────────
def cue_twostep(sec):
    """The Matthew 6:24 two-step (F major, 4/4, 108 BPM; the voices are built by songs.py from songdefs.py).
    Upright bass on 1 and 3 with a walk-up into each chord change, steel-string guitar "chick" on 2 and 4, hand-claps
    on 2 and 4, soft gospel piano, and the tune doubled very softly an octave up on the vibraphone so the melody is
    always clear and in tune. The harmonica plays the hook in the intro and answers the echo and the solo. Stop-time
    band hits on "MAM-mon!". Sammy's solo strips back to bass and guitar. The tag walks down to a held F chord."""
    s = Song(SD.SONG_BPM); M = SD.SONG_METER; O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS
    CH = SD.SONG_CHORDS
    bs = s.track(P['abass'], vol=96, rev=30)
    gt = s.track(P['steel'], vol=80, rev=45, pan=40)
    pn = s.track(P['piano'], vol=72, rev=65, pan=58)
    vb = s.track(P['vibes'], vol=66, rev=80, pan=72)
    hm = s.track(22, vol=70, rev=70, pan=84)                    # harmonica
    st = s.track(P['slowstr'], vol=62, rev=92, pan=64)
    dr = s.track(0, drum=True, vol=66, rev=40)
    spans = list(expand(CH, n))

    def chord_at(b):
        for b0, c, d in spans:
            if b0 <= b < b0 + d: return c
        return CH[-1][0]

    solo = (O + 52, O + 60)                                     # Sammy: "Only God is a good Boss!"
    mam = (O + 46, O + 48)                                      # stop-time: "MAM-mon!" (beats 54 and 55)
    in_ = lambda b, r: r[0] <= b < r[1]
    # bass: 1 and 3 (root, fifth), with a walk-up on beat 4 into the next chord
    for b in range(0, END):
        if in_(b, mam): continue
        c = chord_at(b); x = b % M; r = root(c, 'D1') + 12                  # D2..C#3
        v = 80 if not in_(b, solo) else 66
        if x == 0: bs.n(b, .9, r, v)
        elif x == 2: bs.n(b, .9, r + 7 if r + 7 <= midi('D3') else r - 5, v - 8)
        elif x == 3:
            nxt = chord_at(b + 1)
            if nxt != c:
                tgt = root(nxt, 'D1') + 12
                bs.n(b, .45, tgt - 2, v - 16); bs.n(b + .5, .45, tgt - 1, v - 14)
    # guitar chick and claps on 2 and 4 (the claps rest in the solo)
    for b in range(4 if O > 4 else 0, END):
        if in_(b, mam): continue
        x = b % M
        if x in (1, 3):
            for p in voicing(chord_at(b), midi('G3')): gt.n(b + (p % 3) * .012, .25, p, 52 if not in_(b, solo) else 44)
            if not in_(b, solo) and b >= O - 4: dr.n(b, .2, DR['clap'], 52 if x == 1 else 58)
    # soft gospel piano on each chord, with a little "and-of-2" lift (not in the solo)
    for b0, c, d in spans:
        if b0 < O or b0 >= END or in_(b0, solo) or in_(b0, mam): continue
        for p in voicing(c, midi('A3')): pn.n(b0, min(d, 2) * .9, p, 40)
        if d >= 2:
            for p in voicing(c, midi('C4')): pn.n(b0 + 1.5, .4, p, 32)
    # strings breathe under the two middle lines and the climax
    for b0, c, d in spans:
        if O + 15.5 <= b0 < O + 46:
            for p in voicing(c, midi('F3')): st.n(b0, d * .98, p, 36)
    # stop-time band hits on "MAM" and "mon!"
    for b, c in ((O + 46, 'C6'), (O + 47, 'F')):
        bs.n(b, .4, root(c, 'D1') + 12, 92)
        for p in voicing(c, midi('A3')) + [midi('F5') if c == 'F' else midi('E5')]: pn.n(b, .3, p, 62); gt.n(b, .3, p, 60)
        dr.n(b, .2, DR['clap'], 70); dr.n(b, .2, DR['kick'], 70)
    dr.n(O + 47.5, .2, DR['snare'], 50); dr.n(O + 47.75, .2, DR['snare'], 56)      # pick-up fill back in
    # the tune doubled very softly an octave up (vibraphone)
    for line in SD.SONG:
        role, at, notes = line[0], line[1], line[2]
        b = at
        for nm, d, _syl in notes:
            vb.n(b, min(d, 1.5) * .9, midi(nm) + 12, 36 if role == 'SAMMY' else 30)
            b += d
    # harmonica: the hook in the intro, an answer after the kids' echo, after the solo, and in the tag
    hm.mel(.5, 'C5:.5 F5:1.5 G5:.5 A5:1 C6:1 A5:1 G5:1.5', 60)
    hm.mel(O + 12, 'A5:.5 G5:.5 F5:.5 D5:.5 C5:1 R:1', 54)
    hm.mel(solo[1] - 2, 'C5:.5 D5:.5 F5:1', 48)
    hm.mel(END, 'C6:.5 A5:.5 G5:.5 F5:.5 D5:1 C5:1', 56)
    # tag: walk down, then everyone lands on a held F chord
    bs.mel(END, 'F2:1 E2:1 D2:1 C2:1', 76)
    for b in (END + 1, END + 3): [gt.n(b, .25, p, 48) for p in voicing(chord_at(b), midi('G3'))]
    for j, p in enumerate(voicing('F', midi('F3')) + [midi('F4'), midi('A4'), midi('C5')]): gt.n(END + 4 + j * .03, 3.5, p, 60)
    for p in voicing('F', midi('A3')) + [midi('F3')]: pn.n(END + 4, 3.5, p, 50); st.n(END + 4, 3.8, p, 44)
    bs.n(END + 4, 3.5, 'F2', 80); dr.n(END + 4, 1, DR['tri'], 50); vb.n(END + 4.5, 3, 'F6', 36)
    s.length = n
    return s


# ───────── open loop & NEXT TIME ─────────
def cue_frost(sec):
    s = Song(72); n = bars_for(sec, 72) * 4
    ce = s.track(P['celesta'], vol=68, rev=92, pan=60); gl = s.track(P['glock'], vol=50, rev=92, pan=86)
    st = s.track(P['slowstr'], vol=56, rev=95)
    prog = [('Em', 4), ('C', 4), ('Am', 4), ('B7', 4)]
    pad(st, prog, 0, n, octave=3, vel=34)
    for b in range(0, n, 2): gl.n(b + .5, 1.5, ('B6', 'G6', 'E6', 'F#6')[(b // 2) % 4], 32)   # frost glints
    ce.mel(0, 'E5:1 G5:1 B5:2 | C6:1 B5:1 G5:2 | A5:1 C6:1 E6:1 C6:1 | B5:4', 46)
    return s


def cue_felixcart(sec):
    """Felix's clarinet theme, sly and soft, with tinsel sparkles on the glockenspiel."""
    s = cue_fenton(sec, soft=True)
    gl = s.track(P['glock'], vol=50, rev=85, pan=90)
    n = bars_for(sec, 104) * 4
    for b in range(0, n, 2): gl.n(b + .75, .6, ('E6', 'A6', 'C7', 'B6')[(b // 2) % 4], 34)
    return s


def cue_choice(sec):
    s = Song(70); n = nbeats(sec, 70)
    st = s.track(P['strings'], vol=66, rev=92); gl = s.track(P['glock'], vol=56, rev=88, pan=86)
    h = max(2, n // 2)
    for p in voicing('Fmaj7', midi('E3')): st.n(0, h, p, 38)                      # cozy...
    for j, nm in enumerate(('E6', 'G6', 'B6', 'E7')): gl.n(h + j * .2, 1.5, nm, 40)  # ...or shiny?
    for p in voicing('Em', midi('E3')): st.n(h, n - h, p, 34)
    s.length = n
    return s


def cue_teaser(sec, title_at):
    """NEXT TIME bed for Episode 4 (Needs vs. Wants: Cozy or Shiny?): the banner on glockenspiel; a chilly E minor
    pizzicato tiptoe with tinsel sparkles and a bassoon that shivers; a little lift over the last line; then a cozy
    G major chord (warm strings, harp sweep, glock) when the next episode's title appears (title_at seconds in)."""
    bpm = 108; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2; T = round(title_at / b2s * 2) / 2
    pz = s.track(P['pizz'], vol=84, rev=50, pan=50); bn = s.track(P['bassoon'], vol=74, rev=60, pan=70)
    gl = s.track(P['glock'], vol=58, rev=80, pan=86); cl = s.track(P['clarinet'], vol=62, rev=70, pan=34)
    st = s.track(P['slowstr'], vol=70, rev=92); hp = s.track(P['harp'], vol=78, rev=88, pan=40)
    dr = s.track(0, drum=True, vol=50, rev=50)
    for i, nm in enumerate(('E5', 'G5', 'B5', 'E6')): gl.n(i * .4, 1.5, nm, 66)        # NEXT TIME on LITTLE OAK
    b = 2
    while b < T - 2:
        for k, nm in enumerate(('E3', 'B3', 'G3', 'B3')): pz.n(b + k, .35, nm, 66 + (8 if k == 0 else 0))
        gl.n(b + 1.5, .3, ('B6', 'E7')[(b // 4) % 2], 30); gl.n(b + 3.5, .3, 'G6', 26)   # tinsel glints
        b += 4
    bn.mel(2, 'E3:1 F#3:1 G3:1 A3:1 | B3:1.5 A3:.25 B3:.25 G3:2 | C4:1 B3:1 A3:1 F#3:1 | D#3:3', 60)   # the shiver
    for x in range(2, max(3, int(T) - 1), 4): st.n(x, 4, 'E3', 34); st.n(x, 4, 'B3', 30)
    cl.mel(max(2, T - 4), 'G4:1 A4:1 B4:2', 54)                                         # "need... or want?"
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5']): hp.n(T + j * .08, 4, p, 70 - j * 2)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(T + .25 + i * .25, 2, nm, 58)
    for p in chord('G', 3) + chord('G', 4): st.n(T, 4.5, p, 60)
    dr.n(T, 2, DR['tri'], 50)
    s.length = n
    return s


# ───────── fun pass (January 2027) ─────────
def cue_smudge(sec):
    """The smudge: tiptoe pizzicato in E minor and a celesta that peeks (B-C-B... ?), like squinting at something."""
    s = Song(88); n = max(4, nbeats(sec, 88))
    pz = s.track(P['pizz'], vol=84, rev=50, pan=44); cel = s.track(P['celesta'], vol=70, rev=80, pan=80)
    bn = s.track(P['bassoon'], vol=64, rev=55, pan=64)
    for b in range(n): pz.n(b, .3, ('E3', 'B3', 'G3', 'B3')[b % 4], 60 + (8 if b % 4 == 0 else 0))
    for b in range(0, n, 4):
        cel.mel(b + .5, 'B5:.5 C6:.5 B5:.5 R:.5 | ' if (b // 4) % 2 == 0 else 'B5:.5 C6:.5 D#6:1', 52)   # peek... peek... ?
    bn.mel(max(0, n - 2), 'D#3:.5 E3:1.5', 48)
    s.length = n
    return s


def cue_fortbean(sec):
    """Fort Bean's security system, placed exactly at a20a. 120 BPM (a beat is 0.5 s), so the links of the chain land
    on the sfx: vine 0, CLANG 0.45 s (beat 1), chute 0.9 s (beats 2-3.5, the acorn rolling down), flag 1.9 s (beat 4),
    CLACK 2.5 s (beat 5), the net 3.4 s (beat 7: BWOMP). Then it stops dead."""
    s = Song(120); n = 8
    pz = s.track(P['pizz'], vol=86, rev=40, pan=44); gl = s.track(P['glock'], vol=80, rev=70, pan=84)
    xy = s.track(P['xylo'], vol=80, rev=45, pan=70); pc = s.track(P['piccolo'], vol=80, rev=60, pan=60)
    bn = s.track(P['bassoon'], vol=84, rev=50, pan=56); tu = s.track(P['tuba'], vol=96, rev=40)
    tm = s.track(P['timp'], vol=96, rev=50); dr = s.track(0, drum=True, vol=70, rev=40)
    for k in range(12): dr.n(k * .5, .1, DR['wbhi'] if k % 2 == 0 else DR['wblo'], 44)    # tick-tock, the clockwork
    for p in ('C6', 'E6', 'G6'): gl.n(.9, 1.0, p, 74)                                     # CLANG
    xy.mel(1.75, 'G6:.25 F6:.25 E6:.25 D6:.25 C6:.25 B5:.25 A5:.25 G5:.25', 60)          # tok-tok-tok down the chute
    pc.mel(3.75, 'G5:.25 C6:.75', 72)                                                    # ta-da! FORT BEAN
    for p in ('C4', 'E4', 'G4'): pz.n(3.8, .4, p, 70)
    dr.n(5.0, .2, DR['wblo'], 80)                                                        # CLACK
    bn.mel(5.25, 'C3:.25 C#3:.25 D3:.25 D#3:.25 E3:.25 F3:.25', 62)                     # uh... oh...
    tu.n(6.8, 1.2, 'C2', 96); tm.n(6.8, 1.0, 'C2', 100); dr.n(6.8, .4, DR['kick'], 90)    # BWOMP
    s.length = n
    return s


def cue_giggle(sec, lead=0.0):
    """A giggle bed: hee-hee thirds tumbling down the xylophone over a bouncing pizzicato. With `lead` seconds, it starts
    with a warm held chord first (a tender line before the laugh)."""
    bpm = 132; s = Song(bpm); n = max(4, nbeats(sec, bpm)); L0 = round(lead * bpm / 60 * 2) / 2
    xy = s.track(P['xylo'], vol=76, rev=45, pan=76); pz = s.track(P['pizz'], vol=80, rev=40, pan=40)
    st = s.track(P['strings'], vol=60, rev=90); gl = s.track(P['glock'], vol=56, rev=80, pan=90)
    if L0 > 0:
        for p in voicing('Fmaj7', midi('E3')): st.n(0, L0 + .5, p, 40)
        gl.n(.5, 2, 'A6', 40)
    b = L0
    while b < n - 1:
        xy.mel(b, 'C6:.25 A5:.25 R:.25 Bb5:.25 G5:.25 R:.25 A5:.25 F5:.25 | R:.5 G5:.25 E5:.25 F5:1', 58)
        for k, nm in enumerate(('F3', 'C4', 'A3', 'C4')): pz.n(b + k, .25, nm, 62)
        b += 4
    s.length = n
    return s


def cue_shanty(sec):
    """Felix's Fast Exit by sea: a pompous little sea shanty (accordion, tuba, tambourine) that goes round and round
    the same four bars."""
    s = Song(120); n = bars_for(sec, 120) * 4
    ac = s.track(P['accordion'], vol=86, rev=55, pan=60); tu = s.track(P['tuba'], vol=88, rev=40)
    dr = s.track(0, drum=True, vol=56, rev=40)
    prog = [('D', 4), ('A7', 4), ('D', 4), ('A7', 2), ('D', 2)]
    bass(tu, prog, 0, n, 'oompah', octave=1, vel=74)
    grid(dr, 0, n, {'tamb': [1, 3], 'kick': [0]}, 50)
    b = 0
    while b < n - 1:
        b = ac.mel(b, 'A4:.5 D5:.5 D5:.5 E5:.5 F#5:1 D5:1 | E5:.5 C#5:.5 A4:1 A4:1 R:1 | '
                      'A4:.5 D5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 A5:1 | G5:.5 E5:.5 C#5:.5 E5:.5 D5:2', 70)
    return s


def cue_taffy(sec, at):
    """The sticky wing: a string tremolo stretching up and up, then a pizzicato PLINK (with a harp flop) `at` seconds
    in, on the SHLOOP as they pop apart."""
    s = Song(90); n = max(4, nbeats(sec, 90))
    tr_ = s.track(P['tremolo'], vol=76, rev=80); pz = s.track(P['pizz'], vol=90, rev=50)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36)
    steps = max(4, int(round(at * 90 / 60 * 2)))
    for k in range(steps): tr_.n(k * .5, .55, midi('G3') + k, 40 + k * 3)                 # stretching... stretching...
    e = steps * .5
    pz.n(e, .3, 'C6', 84)                                                                 # PLINK
    for j, nm in enumerate(('C6', 'G5', 'E5', 'C5', 'G4', 'C4')): hp.n(e + .2 + j * .06, 1.2, nm, 56)   # they flop onto their backs
    s.length = n
    return s


# the Coin Crows' march, turned cheerful: the same tune in G major
BOSS_MAJ = ('G4:1 B4:1 D5:1 D5:1 | E5:1 D5:1 B4:1 G4:1 | C5:1 A4:1 F#4:1 A4:1 | D5:4 | '
            'G4:1 B4:1 D5:1 G5:1 | F#5:1 E5:1 D5:1 B4:1 | C5:1 B4:1 A4:1 F#4:1 | G4:4')
BOSS_MAJ_CH = [('G', 4), ('C', 2), ('G', 2), ('C', 2), ('D7', 2), ('D7', 4), ('G', 4), ('D7', 2), ('Em', 2), ('C', 2), ('D7', 2), ('G', 4)]


def cue_golddream(sec):
    """The tag: the Coin Crows now work for Benny. Their march in G major, bustling (bassoon, clarinet, glockenspiel,
    pizzicato oom-pah, wood blocks for the hammers); the dream shimmer on vibraphone at the start."""
    s = Song(104); n = bars_for(sec, 104) * 4
    bn = s.track(P['bassoon'], vol=84, rev=50, pan=60); cl = s.track(P['clarinet'], vol=80, rev=55, pan=36)
    gl = s.track(P['glock'], vol=60, rev=80, pan=88); pz = s.track(P['pizz'], vol=82, rev=40)
    vb = s.track(P['vibes'], vol=58, rev=90, pan=96); dr = s.track(0, drum=True, vol=56, rev=40)
    for j, nm in enumerate(('G5', 'A5', 'B5', 'D6', 'E6', 'G6')): vb.n(j * .17, 1.4, nm, 44 - j * 2)   # the dream ripples in, warm
    bass(pz, BOSS_MAJ_CH, 0, n, 'oompah', octave=2, vel=66)
    grid(dr, 0, n, {'wbhi': [0, 2], 'wblo': [1, 3]}, 44)
    b = 1; k = 0
    while b < n - 1:
        b = (bn if k % 2 == 0 else cl).mel(b, BOSS_MAJ, 66, oct_shift=-1 if k % 2 == 0 else 0, legato=.7); k += 1
    for x in range(1, n, 8): gl.n(x + 3, 1.5, 'D6', 40)
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)   (levels are set by CUE_LUFS below)
    return [
        # cold open
        ('dreammarch', cue_dreammarch, S('c00'), S('c09') + .7, -20, 0, .5, True),       # frame one: already playing (shock open)
        ('marchstop', cue_marchstop, S('c09') + .5, S('c10') - .1, -16, 0, .4, False),
        ('realize', cue_realize, S('c10') - .1, S('c12'), -24, .4, .2, True),
        ('hohoho', cue_hohoho, S('c12'), E('c12') + .5, -18, 0, .5, True),
        ('gulp', cue_gulp, S('c13') - .1, S('c14'), -24, .2, .3, True),
        ('sting', cue_sting, S('c14'), S('c14') + 3.3, -10, 0, .6, False),
        ('title', cue_title, S('t00'), E('t01') + .3, -9, 0, .8, False),
        # act one
        ('meadow', cue_meadow, S('a00'), S('a07'), -22, .6, .8, True),
        ('counting', cue_counting, S('a07') - .2, S('a11'), -24, .8, .6, True),
        ('tiptoe', cue_tiptoe, S('a11'), S('a13') + .04, -24, .3, .04, True),     # the record scratch stops it dead
        ('hurt', cue_hurt, S('a15'), S('a17'), -22, .8, 1.2, True),
        ('smudge', cue_smudge, S('a17a') - .1, S('a18') + .3, -24, .2, .4, True),
        ('moat', cue_moat, S('a18'), S('a20a') + .15, -24, .4, .15, True),
        ('fortbean', cue_fortbean, S('a20a'), S('a20a') + 3.9, -16, 0, .3, False),   # the chain; then dry for a20b and a21
        ('grandpa', cue_grandpa, S('a21a'), S('a27') + 1.2, -25, 1.0, 1.0, True),   # he rises out of the moat to his slow cello
        ('dreamflash', cue_dreamflash, S('a27') + 1.5, S('a29') + .1, -22, .3, .1, True),
        ('panic', cue_panic, S('a30') + .2, E('a33') + .3, -26, .2, .4, True),
        ('easy', cue_easy, S('a34') - .1, E('a35') - .3, -25, .5, .5, True),
        ('host', cue_host, E('a35') - .3, S('s00'), -14, 0, .5, False),
        # seed lab
        ('labsting', cue_labsting, S('s00'), S('s01') + .4, -12, 0, .5, False),
        ('lab', cue_lab, S('s01') - .1, S('s05'), -23, .4, .3, True),
        ('build', cue_build, S('s05'), S('s07'), -20, 0, .6, True),
        ('imagine', lambda sec: cue_imagine(sec, S('s08') + .9 - S('s07') - .2), S('s07') + .2, S('s09') + .2, -25, .8, .6, True),
        ('ponder', cue_ponder, S('s10'), E('s10') + .2, -26, .3, .4, False),
        ('lab2', cue_lab, S('s11'), S('s16'), -25, .6, .8, True),
        ('puppet', cue_puppet, S('s16') + .4, S('s18b') + .1, -23, .4, .2, True),   # runs on under the knocking toolbox, stops on the pat
        ('giggle', cue_giggle, S('s18c') - .05, S('s19') - .1, -20, .05, .4, True),
        ('servant', cue_servant, S('s19'), S('s23'), -25, .4, .6, True),
        ('tuesday', cue_tuesday, S('s23'), S('r00') - .2, -25, .4, 1.4, True),
        # ring window
        ('wonder', cue_wonder, S('r00') - .2, S('r02'), -18, 1.5, 1.0, True),
        ('road', cue_road, S('r02') - .2, S('r05'), -20, 1.0, 1.4, True),
        ('beheld', lambda sec: cue_beheld(sec, S('r06') - S('r05') + .2), S('r05'), S('r07'), -19, 1.0, 1.4, True),
        ('command', cue_command, S('r07') - .3, S('r08'), -27, 1.2, 1.0, True),
        ('grieved', cue_grieved, S('r08') - .2, S('r11'), -19, 1.4, 1.4, True),
        ('treasure', cue_treasure, S('r11'), S('r14'), -25, 1.2, 1.2, True),
        ('church', cue_church, S('r14'), S('r17'), -21, 1.0, 1.0, True),
        ('verses', cue_verses, S('r17') - .2, S('r20'), -19, 1.4, .8, True),
        ('virtue', cue_virtue, S('r20'), S('r21') + 1.4, -14, 0, 1.2, True),
        # act two
        ('fist', cue_fist, S('b00') - .6, S('b02') - .1, -24, 1.0, .4, True),
        ('fenton', cue_fenton, S('b02') - .1, S('b06'), -20, .1, .6, True),
        ('freeze', cue_freeze, S('b06'), S('b08') - .8, -24, .4, .4, True),
        ('wilt', cue_wilt, S('b08') - .8, S('b08') + 1.3, -22, 0, .5, True),
        ('buff', cue_pitch, S('b08a'), S('b08c') + .2, -20, 0, .3, True),
        ('mirror', cue_smudge, S('b08c') + .2, S('b08e'), -24, .2, .05, True),       # the smudge motif again; cut dead for the twist
        ('realize2', cue_realize, S('b08f') - .1, S('b09'), -24, .6, .4, True),     # b08e itself is silent
        ('resolve', cue_resolve, S('b09'), S('b12'), -24, .4, .4, True),
        ('openhand', lambda sec: cue_openhand(sec, 2.0), S('b12'), S('b13') + 1.0, -17, .3, 1.0, True),
        ('felixexit', lambda sec: cue_fenton(sec, soft=True), S('b13') + .6, S('b13a') + .3, -24, .4, .3, True),
        ('shanty', cue_shanty, S('b13a') + .5, S('b13c') - .05, -18, .1, .05, True),   # stops dead: "It's a circle." is dry
        ('sheepish', lambda sec: cue_fenton(sec, soft=True), S('b13d'), S('b14') + .4, -24, .3, .4, True),
        ('run', cue_run, S('b14') + 1.6, S('b15'), -22, 0, .3, True),
        ('sorry', cue_heart, S('b15') + .2, S('b19') + .6, -24, 1.0, .6, True),
        ('hooray', cue_hooray, S('b19') + .9, S('b19a') + .4, -16, 0, .4, True),
        ('taffy', lambda sec: cue_taffy(sec, S('b19c') + .1 - S('b19a') - .2), S('b19a') + .2, E('b19c') + .3, -20, .2, .4, True),
        ('giggle2', lambda sec: cue_giggle(sec, S('b19e') - S('b19d') + .1), S('b19d') - .1, S('b20') - .3, -20, .3, .4, True),
        ('romp', cue_chase, S('b20') - .5, E('b22'), -18, .1, .8, True),
        ('sunset', cue_sunset, S('b23'), S('b28') + .4, -24, 1.0, 1.0, True),
        ('prayer', cue_prayer, S('b28') - .2, E('b30') + .7, -24, 1.2, 1.2, True),
        ('idea', cue_idea, S('b31'), S('o00') - .1, -20, .2, .4, False),
        # owl, challenge, recap
        ('owl', cue_owl, S('o00'), S('o11') - .1, -24, .5, 1.2, True),
        ('sprouts', cue_musicbox, S('o11') - .1, S('k00') - .1, -23, 1.0, 1.0, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .2, -17, 0, 1.2, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.2, True),
        # memory verse song
        ('twostep', cue_twostep, S('m00'), E('m00') + 1.2, -11, 0, 1.4, False),
        # open loop, NEXT TIME, grown-ups, end
        ('frost', cue_frost, S('e00') + .2, S('e02'), -23, .8, .4, True),
        ('felixcart', cue_felixcart, S('e02'), S('e05'), -22, .3, .6, True),
        ('choice', cue_choice, S('e05'), E('e06') - .2, -24, .4, .3, True),
        ('question', cue_question, E('e06') - .2, S('e08'), -16, 0, .3, False),
        ('teaser', lambda sec: cue_teaser(sec, S('n04') - S('e08')), S('e08'), E('n04') + .2, -14, 0, .6, True),
        ('grownups', cue_grownups, S('e09') - .2, S('x00') + .3, -22, 1.8, 1.0, True),
        # the tag: Sweet Dreams
        ('golddream', cue_golddream, S('x00') + .6, S('x04') - .05, -18, .8, .1, True),   # stops for "I saw that." (dry)
        ('outro', cue_outro, S('z00') - .1, tl['total'], -15, .5, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(dreammarch=-32, marchstop=-27, realize=-34, hohoho=-30, gulp=-33, sting=-23, title=-25.5,
                meadow=-31, counting=-32, tiptoe=-32, hurt=-31, moat=-32, grandpa=-33, dreamflash=-29, panic=-33,
                easy=-33, host=-25, labsting=-24, lab=-32, build=-29, imagine=-32, ponder=-31, lab2=-33, puppet=-32,
                servant=-33, tuesday=-33, wonder=-30, road=-31, beheld=-29, command=-36, grieved=-29, treasure=-33,
                church=-31, verses=-31, virtue=-26, fist=-33, fenton=-29, freeze=-33, wilt=-29, resolve=-33,
                openhand=-27, felixexit=-32, run=-30, sorry=-32, hooray=-25, romp=-28, sunset=-32, prayer=-34,
                idea=-28, owl=-32, sprouts=-31.5, challenge=-29, recap=-32, twostep=-25, frost=-32, felixcart=-31,
                choice=-32, question=-27, teaser=-25, grownups=-33, outro=-24,
                # fun pass
                smudge=-32, fortbean=-27, giggle=-31, buff=-29, mirror=-33, realize2=-34, shanty=-28, sheepish=-32,
                taffy=-31, giggle2=-31, golddream=-29)
SONG_AT = dict(title='t00', song='m00')
SONG_LUFS = dict(title=-19.5, song=-19.5)
SONG_WET = dict(title=.16, song=.20)
SFX_DB = dict(e3_dream_in=-14, e3_scrub=-19, e3_loom=-18, e3_cloth_drop=-14, e3_rattle_shelves=-16, e3_coin_roll=-15,
              e3_tap_stop=-14, e3_birds=-21, e3_acorn_bounce=-15, e3_polish=-17, e3_paddle=-17, e3_alarm=-16,
              e3_shuffle=-17, e3_yawn=-15, e3_jolt=-13, e3_leaves=-17, e3_zoom=-14, e3_goggles=-15, e3_boards=-13,
              e3_hop=-14, e3_imagine_crack=-14, e3_knock=-12, e3_lid=-12, e3_empty=-15, e3_run_sandals=-17,
              e3_kneel=-17, e3_walk_away=-18, e3_coinbag=-14, e3_grip=-17, e3_popup=-13, e3_stand=-16, e3_exhale=-17,
              e3_button=-15, e3_box=-14, e3_acorn_nudge=-16, e3_hug=-15, e3_leafpile=-13, e3_flop=-14, e3_unfold=-16,
              e3_ladder=-16, e3_nope=-16, e3_water=-19, e3_shell_tap=-14, e3_pat=-15, e3_pencil=-18, e3_wrench=-15,
              e3_frost=-18, e3_gust=-17, e3_chatter=-16, e3_mouse_snore=-17, e3_hush=-24,
              hammer=-12, wind=-18, scratch=-11, thud=-10, whistle=-15, cart_squeal=-14, stamp=-12, clinks2=-15,
              # fun pass
              e3_squeegee=-17, e3_rope_spin=-16, e3_bucket_clonk=-14, e3_vine=-17, e3_clang=-15, e3_chute=-15,
              e3_net=-13, e3_creak=-19, e3_bubbles=-17, e3_surface=-15, e3_sip=-18, e3_drip=-19, e3_root_pop=-14,
              e3_knock_small=-15, e3_zing=-16, e3_twist=-19, e3_splash=-13, e3_sail=-16, e3_toot=-15, e3_stretch=-16,
              e3_shloop=-14, e3_innocent=-16, zip=-15, plop=-14, snore=-17, freeze=-15, swish=-15)
