"""Original score for EP009 "The Secret of Contentment: Why More Is Never Enough", composed in code and rendered by
lib/music.py (FluidSynth, FluidR3 GM). Shared cues come from lib/music.py (the series sound: title, lab, wonder,
verses, heart, prayer, owl, music box, challenge, recap, magpies, tiptoe, morning, question, grown-ups, outro,
Felix's clarinet); the new ones are written for this story. Home is G major, the key of the calypso, so the
memory-verse song feels like the sun coming out.

  magpics      cold open: the MagPics pop jingle, thin and phone-sized (square lead, vibes, synth bass up high);
               three stabs on "Like it! Want it! GOT it!"
  drain        the colour drains out of the nest: a celesta runs down and slows, C major sinks to C minor; a lonely
               music box under Sammy's murmur; a warm harp chord when Hazel's lantern comes up the branch
  gray         "Why is your nest GRAY?": a curious pizzicato, a startled xylophone, a drooping clarinet on the scarf
  hook         "Where did the happy go?": harp and strings, and the music box starts the song's "a little or a lot"
               tune, then stops one note short, hanging on D7 (the title answers in G)
  title        shared cue_title
  feedgag      the title letters scroll like a feed: the jingle zips up, three tiny like-pings, a bassoon shrug
  fair         Act One: Harvest Fair bustle in G (accordion, fiddle, banjo, tuba)
  unveil       Felix whips off the velvet: a snare roll, a tinny ta-da, then a sly pizzicato into Felix's clarinet
  felix        Felix's clarinet (shared cue_fenton)
  flashback    Episode 3 in sepia: a harp shimmer, a slow music box, tuba "boss" chords for the looming coins
  wish         "I just want to feel the way Glitz and Glam look": the jingle slowed down, in A minor, on vibes
  feed         Hazel's feed: music-box jingle fragments on each scroll, then her worried clarinet; a pizzicato
               burst for "Two coins! Yes! Waiting! Safely!"
  wagon        the seed wagon rolls in: a bright oompah and xylophone in F that deflates on "Probably."
  moss         shared cue_morning: Grandpa ambles up
  tolab        Benny tugs everyone to the Seed Lab: a pizzicato tug and a xylophone whoosh up
  meter        Seed Lab fanfare for the Happiness-O-Meter 3000 (marimba roll, brass, glock)
  lab          shared cue_lab
  wilt         "What will the meter do?": a ticking wait; then a bassoon steps down on every calendar flip and a
               muted trumpet wilts with the tired whistle
  lab2         shared cue_lab, softer, under hedonic adaptation
  gratitude    experiment two: harp and strings over a bass that climbs one step per bar, a glock note per step
  vocab        the vocabulary cards: warm vibes and flute in F
  tiptoe       shared cue_tiptoe: "So every time I scroll MagPics..." "...the needle drops."
  tooak        out of the workshop: a harp glissando settles on D for the Ring Window
  wonder       shared cue_wonder: the Old Oak's rings
  rome         Rome at dusk: harp, a nylon "oud", frame drum and a dorian flute over a low drone
  chains       the chain: low cello and tremolo in D minor; a still, warm D major moment for the glimpse of Paul at
               his desk; the guard's tapping sandal becomes a pizzicato clock, day and night
  visitor      the knock; the door opens on a warm string chord; the bundle, the lamp flaring; an oboe thank-you tune
               for the letter to Philippi; the verse begins to glow
  verses       shared cue_verses (Philippians 4:11-13)
  sparrow      "That's on my bean-ball poster!" bounces; warm strings for the promise; flute birdsong for the sparrow
  heart        shared cue_heart: Sammy's "I have a whole branch"
  virtue       Virtue Spotlight sting: CONTENTMENT (G major glock, harp, strings, triangle)
  close        the Ring Window closes on a soft harp
  walk         Act Two: the gratitude walk along the creek (nylon guitar, walking pizzicato, flute, shaker)
  colorback    the colour seeps back: harp glissando, a string swell, celesta, a horn
  magpies      shared cue_magpies (Glitz and Glam swoop past)
  clouds       "Wanna count clouds with us?": dreamy vibes and harp in F; a glock acorn
  magpies2     shared cue_magpies again: "GLAM! The light is PERFECT!"
  willow       Hazel at the willow: a low cello in E minor, a celesta clock, one pizzicato "pinecone"
  brave        shared cue_tiptoe under Hazel's too-bright list
  felix2       Felix's clarinet, softer (shared cue_fenton)
  branch       "It's called a branch.": a warm guitar; Felix's clarinet splutters; a glock button
  prayer       shared cue_prayer
  owl          shared cue_owl
  treadmill    the hedonic treadmill: a harpsichord and pizzicato loop that runs hard and goes nowhere
  owlbright    the good news: the Owl's instruments in D major
  sprouts      shared cue_musicbox (the bakery-nose fact)
  challenge    shared cue_challenge
  recap        shared cue_recap
  calypso      the memory-verse song accompaniment (G major, 4/4, 104 BPM; built from songdefs.py)
  hazelnight   Hazel digging under the willow by lantern: celesta clock, bassoon and low strings in D minor
  question     shared cue_question: "Seven hops from WHAT?"
  trusted      "Grandpa trusted me with them.": a lonely clarinet over strings that never resolve
  teaser       NEXT TIME bed for Episode 10, the Season Finale: a banner glissando, a horn call, a digging march,
               Barnaby's woodblocks, a hush before sunset, a warm G major title chord
  grownups     shared cue_grownups
  outro        shared cue_outro
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, bars_for,  # noqa: E402
                   cue_fenton, cue_title, cue_morning, cue_lab, cue_wonder, cue_verses, cue_heart, cue_prayer,
                   cue_owl, cue_musicbox, cue_challenge, cue_recap, cue_question, cue_grownups,
                   cue_outro, cue_magpies, cue_tiptoe)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep009_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)

SQUARE, MUTED, STEELDRUM = 80, 59, 114          # GM programs not in music.P (0-based)
CONGA_MUTE, CONGA_OPEN, CONGA_LOW, CLAVES = 62, 63, 64, 75


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def secs(sec, bpm):
    """Number of beats (rounded up) that fill `sec` at `bpm`."""
    return int(math.ceil(sec / (60 / bpm)))


def at(sec, bpm):
    """Seconds -> beats, to the nearest eighth note."""
    return round(sec / (60 / bpm) * 2) / 2


MAG_HOOK = 'C6:.5 C6:.5 R:.5 D6:.5 D6:.5 R:.5 E6:.5 G6:1 R:3'     # the MagPics jingle: Like it! Want it! GOT it!


# ───────── cold open ─────────
def cue_magpics(sec, chant):
    """c00-c03. Glitz and Glam's video, heard through a leaf-phone: a bouncy pop groove kept thin and high (no real
    low end), the jingle on a square lead. At `chant` (seconds) the groove stops for three stabs, C, F, then a
    bright high C with a crash on "GOT it!"."""
    bpm = 120; s = Song(bpm); n = secs(sec, bpm) + 1; C = at(chant, bpm)
    ld = s.track(SQUARE, vol=60, pan=70, rev=30); vb = s.track(P['vibes'], vol=58, pan=40, rev=40)
    sb = s.track(P['synbass'], vol=60, rev=10); gl = s.track(P['glock'], vol=62, pan=90, rev=60)
    dr = s.track(0, drum=True, vol=58, rev=20)
    prog = [('C', 4), ('Am', 4), ('F', 4), ('G', 4)]
    st = 2                                                                                   # Glitz's "Hey"
    L = max(1, C - st)
    bass(sb, prog, st, L, 'eighths', octave=3, vel=66)
    arp(vb, prog, st, L, pat=(0, 1, 2, 1), sub=.5, octave=5, vel=42, span=1)
    grid(dr, st, L, {'kick': [0, 2], 'clap': [1, 3], 'hat': [.5, 1.5, 2.5, 3.5]}, 58)
    b = st
    while b < C - 1: b = ld.mel(b, MAG_HOOK, 50)
    for x, c, top in ((C, 'C', 'C6'), (C + 2, 'F', 'F6'), (C + 5.5, 'C', 'C7')):                # the chant
        for p in voicing(c, midi('G4')) + [midi(top)]: vb.n(x, .6, p, 70); ld.n(x, .3, p, 48)
        dr.n(x, .2, DR['clap'], 70)
    for i, nm in enumerate(('C6', 'E6', 'G6', 'C7')): gl.n(C + 5.5 + i * .12, 1.2, nm, 66)
    dr.n(C + 5.5, 1, DR['crash'], 80)
    s.length = n
    return s


def cue_drain(sec, m):
    """c04-c06 (m: seconds to c05 and c06). The last colour seeps out: a celesta runs down the C chord and slows
    like a wind-up toy; the string chord sinks from C major to C minor to A minor. Under Sammy's murmur, a lonely
    music box and a cello in A minor, sparse. When Hazel's lantern comes up the branch (c06), a warm harp roll."""
    bpm = 66; s = Song(bpm); n = secs(sec, bpm) + 1; A, B = at(m['c05'], bpm), at(m['c06'], bpm)
    ce = s.track(P['celesta'], vol=70, rev=92, pan=70); st = s.track(P['slowstr'], vol=62, rev=95)
    mb = s.track(P['musicbox'], vol=64, rev=92, pan=40); hp = s.track(P['harp'], vol=72, rev=90, pan=30)
    vc = s.track(P['cello'], vol=60, rev=88, pan=56)
    t, gap = 0.0, .22
    for k, nm in enumerate(('G6', 'E6', 'C6', 'G5', 'E5', 'C5', 'G4', 'E4')):
        if t < A: ce.n(t, .9, nm, 58 - k * 3)
        t += gap; gap *= 1.2
    for p in ('C4', 'E4', 'G4'): st.n(0, 1.5, p, 40)
    for p in ('C4', 'Eb4', 'G4'): st.n(1.5, 1.5, p, 38)
    for p in ('C4', 'E4', 'A3'): st.n(3, max(1, A - 3), p, 34)
    prog = [('Am', 4), ('F', 4), ('Dm', 4), ('E', 4)]
    for b0, c, d in expand(prog, max(1, int(B - A))):
        for p in voicing(c, midi('C4')): st.n(A + b0, d * .98, p, 30)
        vc.n(A + b0, d * .95, root(c, 'C2') + 12, 38)
    mb.mel(A + 1, 'E5:2 C5:1 B4:1 | A4:3 R:1 | D5:2 C5:1 A4:1 | G#4:4', 38)                  # lonely, slow
    for j, p in enumerate(('F3', 'A3', 'C4', 'E4', 'A4', 'C5')): hp.n(B + j * .12, 3, p, 58 - j * 2)   # the lantern
    for p in voicing('F', midi('C4')): st.n(B, max(1, n - B), p, 34)
    ce.n(B + .6, 1.5, 'E6', 40); ce.n(B + 1.3, 1.5, 'A6', 36)
    s.length = n
    return s


def cue_gray(sec, m):
    """c07-c08b (m: seconds to c08 and c08b). "Sammy? Why is your nest GRAY?": a curious pizzicato and a bassoon
    eyebrow; "It was fine this morning!": a startled xylophone flick; the gray scarf: the clarinet droops."""
    bpm = 90; s = Song(bpm); n = secs(sec, bpm) + 1; A, B = at(m['c08'], bpm), at(m['c08b'], bpm)
    pz = s.track(P['pizz'], vol=80, rev=50, pan=40); bn = s.track(P['bassoon'], vol=70, rev=60, pan=70)
    xy = s.track(P['xylo'], vol=70, rev=50, pan=84); cl = s.track(P['clarinet'], vol=70, rev=70, pan=56)
    st = s.track(P['slowstr'], vol=50, rev=92)
    for k, nm in enumerate(('A3', 'C4', 'E4', 'A4')): pz.n(k * .5, .3, nm, 60)
    bn.mel(2.5, 'E3:.5 F3:.5 G#3:1.5', 56)
    for p in voicing('Am', midi('C4')): st.n(0, max(1, A), p, 28)
    xy.mel(A, 'E6:.12 C6:.12 A5:.12 E5:.5', 68)
    cl.mel(B, 'E4:.5 Eb4:.5 D4:.5 C#4:1.5', 58)
    for p in voicing('Dm', midi('D4')): st.n(B, max(1, n - B), p, 32)
    s.length = n
    return s


def cue_hook(sec, m):
    """c09-c10 (m: seconds to the pause c10). Sammy to camera over a soft harp and strings in E minor; in the
    pause the music box starts the song's kid-words tune ("a little or a lot") and stops one note short, hanging
    on D7 for the title to answer in G."""
    bpm = 72; s = Song(bpm); n = secs(sec, bpm) + 1; Q = at(m['c10'], bpm)
    hp = s.track(P['harp'], vol=70, rev=90, pan=36); mb = s.track(P['musicbox'], vol=66, rev=92, pan=66)
    st = s.track(P['slowstr'], vol=56, rev=95)
    prog = [('Em', 2), ('C', 2), ('Am', 2), ('D', 2)]
    arp(hp, prog, 0, max(1, Q - 1), pat=(0, 1, 2, 1), sub=.5, octave=3, vel=46, span=2)
    pad(st, prog, 0, max(1, Q - 1), octave=3, vel=32)
    b = Q - 1.5
    for nm, d, _ in SD._S1[:-1]: mb.n(b, d * .7, midi(nm) + 12, 52); b += d * .7
    for p in ('D3', 'A3', 'C4', 'F#4'): st.n(Q - 1, max(1, n - Q + 1), p, 34)
    hp.n(b + .2, 2, 'D4', 40); hp.n(b + .2, 2, 'A4', 36)
    s.length = n
    return s


def cue_feedgag(sec, t01):
    """t01 (t01: seconds from the cue start to the gag). The title letters scroll up like a feed: the jingle
    zips upward in three flicks; the W peeks at its like-counter (three tiny glock pings); a bassoon shrug; a
    pizzicato plink as it settles into place."""
    bpm = 120; s = Song(bpm); n = secs(sec, bpm) + 1; o = at(t01, bpm)
    ld = s.track(SQUARE, vol=54, pan=70, rev=40); bn = s.track(P['bassoon'], vol=80, rev=50, pan=40)
    gl = s.track(P['glock'], vol=62, rev=70, pan=86); pz = s.track(P['pizz'], vol=80, rev=40, pan=56)
    for k, x in enumerate((.6, 1.8, 3.0)):                                                  # scroll, scroll, scroll
        for j, nm in enumerate(('C5', 'E5', 'G5', 'C6')): ld.n(max(0, o + x + j * .12), .12, midi(nm) + 2 * k, 44)
    for k in range(3): gl.n(o + 5.2 + k * .3, .3, 'E6', 44)                                 # three likes
    bn.mel(o + 7.2, 'D3:.5 G2:1', 64)                                                       # ...meh
    pz.n(o + 9.0, .3, 'G3', 70); gl.n(o + 9.0, 1.2, 'G6', 48)                              # settles
    s.length = n
    return s


# ───────── act one ─────────
def cue_fair(sec):
    s = Song(116, swing=.1); n = bars_for(sec, 116) * 4
    ac = s.track(P['accordion'], vol=78, pan=40, rev=45); fd = s.track(P['fiddle'], vol=74, pan=84, rev=50)
    bj = s.track(P['banjo'], vol=70, pan=60, rev=35); tb = s.track(P['tuba'], vol=82, rev=30)
    dr = s.track(0, drum=True, vol=58)
    prog = [('G', 4), ('C', 4), ('D7', 4), ('G', 4)]
    bass(tb, prog, 0, n, 'oompah', vel=78)
    strum(bj, prog, 0, n, octave=3, vel=52)
    grid(dr, 0, n, {'tamb': [1, 3], 'kick': [0, 2]}, 56)
    fd.mel(0, 'G5:.25 A5:.25 B5:.5 D6:1', 58)                                               # the banner goes up
    b = 2
    while b < n - 1: b = ac.mel(b, 'D5:.5 B4:.5 G4:.5 B4:.5 D5:1 G5:1 | E5:.5 G5:.5 E5:.5 C5:.5 G4:2 | A4:.5 B4:.5 C5:.5 D5:.5 F#5:1 A5:1 | G5:1.5 D5:.5 B4:1 G4:1', 64)
    return s


def cue_unveil(sec):
    """a02: a snare roll, the velvet whips off (0.3 s): a tinny ta-da and a glock sparkle; room for the PRO MAX's
    own toy tune; then a sly pizzicato creeps in under Felix."""
    bpm = 100; s = Song(bpm); n = secs(sec, bpm) + 1
    dr = s.track(0, drum=True, vol=70); ld = s.track(SQUARE, vol=56, pan=64, rev=50)
    br = s.track(P['brass'], vol=74, rev=60); gl = s.track(P['glock'], vol=64, rev=80, pan=86)
    pz = s.track(P['pizz'], vol=80, rev=45, pan=40)
    for k in range(8): dr.n(k * .0625, .06, DR['snare'], 40 + k * 5)
    for p in voicing('C', midi('G4')): br.n(.5, 1.2, p, 74); ld.n(.5, .5, p + 12, 40)
    for i, nm in enumerate(('G6', 'C7', 'E7')): gl.n(.5 + i * .15, 1.5, nm, 58)
    x = 5.0
    for nm in ('A2', 'C3', 'E3', 'G#3'):
        if x < n - .5: pz.n(x, .3, nm, 60); x += .75
    s.length = n
    return s


def cue_flashback(sec, m):
    """a09-a09b (m: seconds to the sepia insert). Benny's "Remember the polishing cloth?" draws a harp shimmer;
    Episode 3 in sepia: a slow music box in E minor, and a tuba "boss" chord under each looming coin."""
    bpm = 76; s = Song(bpm); n = secs(sec, bpm) + 1; F = at(m['a09b'], bpm)
    hp = s.track(P['harp'], vol=72, rev=90, pan=36); mb = s.track(P['musicbox'], vol=66, rev=92, pan=70)
    tb = s.track(P['tuba'], vol=70, rev=60); st = s.track(P['slowstr'], vol=52, rev=95)
    for j, p in enumerate(('E4', 'G4', 'B4', 'E5', 'G5', 'B5')): hp.n(1.5 + j * .1, 2, p, 50)
    for p in voicing('Em', midi('B3')): st.n(1.5, max(1, n - 1.5), p, 28)
    mb.mel(F, 'B5:1 G5:.5 E5:.5 F#5:1 D#5:1 | E5:2', 44)
    for x in (F + 1, F + 2.3):
        for p in ('E2', 'B2'): tb.n(x, .9, p, 58)
    s.length = n
    return s


def cue_wish(sec):
    """a10-a11: the jingle slowed right down, in A minor, on vibes, over a soft string pad: wanting a feeling."""
    bpm = 70; s = Song(bpm); n = bars_for(sec, bpm) * 4
    vb = s.track(P['vibes'], vol=62, rev=85, pan=66); st = s.track(P['slowstr'], vol=56, rev=95)
    hp = s.track(P['harp'], vol=56, rev=88, pan=32)
    prog = [('Am', 4), ('F', 4), ('Dm', 4), ('E', 4)]
    pad(st, prog, 0, n, octave=3, vel=34)
    arp(hp, prog, 0, n, pat=(0, 2, 1, 2), sub=1, octave=3, vel=40, span=2)
    vb.mel(0, 'A5:1 A5:1 R:1 B5:.5 B5:.5 | C6:1 E6:3 | R:4 | D6:1 C6:1 B5:2', 42)
    return s


def cue_feed(sec, m):
    """a12-a15 (m: seconds to a13 and a14). Hazel's feed: a music-box flick of the jingle on each scroll (0.4,
    2.0, 3.8 s); then her worry, a clarinet over D minor strings that thins out at "And I have..."; then a
    pizzicato-and-xylophone burst for "Two coins! Yes! Waiting! Safely!"."""
    bpm = 84; s = Song(bpm); n = secs(sec, bpm) + 1; H, T = at(m['a13'], bpm), at(m['a14'], bpm)
    mb = s.track(P['musicbox'], vol=64, rev=85, pan=70); cl = s.track(P['clarinet'], vol=64, rev=75, pan=40)
    st = s.track(P['slowstr'], vol=52, rev=95); pz = s.track(P['pizz'], vol=80, rev=40, pan=56)
    xy = s.track(P['xylo'], vol=70, rev=40, pan=84)
    for x in (.5, 2.8, 5.3):
        mb.mel(x, 'C6:.25 C6:.25 D6:.25 D6:.25 E6:.25 G6:.5', 40)
    for p in voicing('F', midi('C4')): st.n(0, max(1, H), p, 26)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A', 4)]
    L = max(1, T - H)
    for b0, c, d in expand(prog, L):
        for p in voicing(c, midi('D4')): st.n(H + b0, d * .98, p, 32)
    cl.mel(H + 1, 'A4:1.5 F4:.5 D4:2 | D5:1.5 Bb4:.5 F4:2 | G4:1 Bb4:1 D5:1 E5:1 | C#5:4', 44)
    for k, nm in enumerate(('D4', 'F4', 'A4', 'D5', 'F5', 'A5')):                          # Two coins! Yes!
        if T + k * .25 < n - .5: pz.n(T + k * .25, .2, nm, 64 + k * 2)
    xy.mel(T + 2, 'A5:.25 D6:.25 F6:.5', 60)
    s.length = n
    return s


def cue_wagon(sec, m):
    """a16-a17 (m: seconds to a17 and to "Probably." near its end). A painted wagon rolls in: tuba oompah and a
    bright xylophone tune in F; Hazel's gasp; then the tune deflates (bassoon slide down) on "Probably."."""
    bpm = 112; s = Song(bpm); n = secs(sec, bpm) + 1; D = at(m['probably'], bpm)
    tb = s.track(P['tuba'], vol=80, rev=30); xy = s.track(P['xylo'], vol=74, rev=45, pan=80)
    gl = s.track(P['glock'], vol=56, rev=70, pan=40); bn = s.track(P['bassoon'], vol=74, rev=60, pan=60)
    dr = s.track(0, drum=True, vol=56)
    prog = [('F', 4), ('C7', 4), ('F', 4), ('C7', 2), ('F', 2)]
    L = max(1, D - 1)
    bass(tb, prog, 0, L, 'oompah', octave=2, vel=76)
    grid(dr, 0, L, {'wbhi': [1, 3], 'shaker': [.5, 1.5, 2.5, 3.5]}, 50)
    b = 0
    while b < L - 1: b = xy.mel(b, 'C6:.5 A5:.5 F5:.5 A5:.5 C6:1 F6:1 | E6:.5 D6:.5 C6:.5 Bb5:.5 G5:2 | A5:.5 C6:.5 F6:.5 C6:.5 A5:1 F5:1 | G5:1 E5:1 F5:2', 60)
    gl.n(0, 1.5, 'F6', 48); gl.n(.25, 1.5, 'A6', 44)                                        # the wagon bell
    bn.mel(D, 'F3:.5 E3:.5 Eb3:.5 D3:2', 56)                                                # ...probably
    s.length = n
    return s


def cue_tolab(sec):
    bpm = 112; s = Song(bpm); n = secs(sec, bpm) + 1
    pz = s.track(P['pizz'], vol=80, rev=40, pan=40); xy = s.track(P['xylo'], vol=72, rev=50, pan=80)
    for k, nm in enumerate(('C3', 'C3', 'E3', 'G3')): pz.n(k * .5, .25, nm, 62 + k * 3)      # tug, tug
    for j, nm in enumerate(('C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'C6', 'E6', 'F6')): xy.n(2.4 + j * .08, .2, nm, 56 + j * 2)
    s.length = n
    return s


# ───────── seed lab ─────────
def cue_meter(sec):
    """s00: the Happiness-O-Meter 3000 unveiled: a marimba roll, brass fanfare in F, a glock flourish."""
    s = Song(112); n = secs(sec, 112) + 1
    br = s.track(P['brass'], vol=90, rev=60); tp = s.track(P['trumpet'], vol=88, rev=60, pan=60)
    mr = s.track(P['marimba'], vol=74, rev=40, pan=30); gl = s.track(P['glock'], vol=66, rev=70, pan=86)
    dr = s.track(0, drum=True, vol=64)
    for k in range(12): mr.n(k * .125, .12, 'F4' if k % 2 else 'C5', 48 + k * 2)
    tp.mel(1.5, 'C5:.333 C5:.333 C5:.333 F5:1 A5:.5 C6:2', 90)
    for p in voicing('F', midi('A3')): br.n(2.5, .8, p, 80); br.n(3.5, 2.2, p, 86)
    for i, nm in enumerate(('F6', 'A6', 'C7', 'F7')): gl.n(3.5 + i * .15, 1.5, nm, 56)
    dr.n(3.5, 1.5, DR['crash'], 80)
    s.length = n
    return s


def cue_wilt(sec, m):
    """s06-s07 (m: seconds to s07). The wait: a woodblock tick-tock over a held C7, eyebrows up. Then a week of
    the same whistle: at every calendar flip (0.3, 2.0, 3.7 s into s07) a bassoon steps down a little further; the
    tired "tweet" (5.3 s) gets a muted trumpet that wilts."""
    bpm = 80; s = Song(bpm); n = secs(sec, bpm) + 1; W = at(m['s07'], bpm)
    dr = s.track(0, drum=True, vol=56); st = s.track(P['slowstr'], vol=54, rev=90)
    bn = s.track(P['bassoon'], vol=80, rev=55, pan=60); mt = s.track(MUTED, vol=76, rev=60, pan=70)
    gl = s.track(P['glock'], vol=56, rev=80, pan=84)
    for x in range(int(W)): dr.n(x, .2, DR['wbhi'] if x % 2 == 0 else DR['wblo'], 44)
    for p in ('C3', 'G3', 'Bb3', 'E4'): st.n(0, max(1, W), p, 32)
    gl.mel(.5, 'C6:.5 D6:.5 E6:1', 40)
    steps = ('C4:.5 A3:.5 F3:1', 'Bb3:.5 G3:.5 E3:1', 'A3:.5 F3:.5 D3:1.5')
    for k, x in enumerate((.3, 2.0, 3.7)): bn.mel(W + at(x, bpm), steps[k], 66 - k * 4)
    for p in ('F3', 'C4'): st.n(W, max(1, n - W), p, 28)
    mt.mel(W + at(5.3, bpm) + .5, 'A4:.5 Ab4:.5 G4:1.5', 54)
    s.length = n
    return s


def cue_gratitude(sec):
    """s12-s13: experiment two. Harp and strings in F; the bass climbs one step a bar and a glock note rises with it
    (the needle going back up, a quarter, a half, three-quarters full), arriving home on F."""
    bpm = 76; s = Song(bpm); n = bars_for(sec, bpm) * 4
    hp = s.track(P['harp'], vol=74, rev=88, pan=34); st = s.track(P['slowstr'], vol=58, rev=92)
    bs = s.track(P['pizz'], vol=78, rev=50); gl = s.track(P['glock'], vol=56, rev=85, pan=84)
    fl = s.track(P['flute'], vol=52, rev=88, pan=70)
    prog = [('F', 4), ('Gm', 4), ('F', 4), ('Bb', 4), ('C', 4), ('F', 4)]
    climb = ['F2', 'G2', 'A2', 'Bb2', 'C3', 'F2']
    arp(hp, prog, 0, n, pat=(0, 1, 2, 4, 2, 1), sub=.5, octave=3, vel=48, span=2)
    pad(st, prog, 0, n, octave=3, vel=34)
    for k, (b0, c, d) in enumerate(expand(prog, n)):
        bs.n(b0, 1.6, climb[k % len(climb)], 60)
        gl.n(b0, 2, midi('C6') + [0, 2, 4, 5, 7, 12][k % 6], 38)
    fl.mel(8, 'A5:2 G5:1 F5:1 | D6:3 C6:1 | C6:1 Bb5:1 A5:1 G5:1 | F5:4', 44)
    return s


def cue_vocab(sec):
    """s14-s17: the vocabulary cards: warm vibes and a flute in F, unhurried."""
    bpm = 80; s = Song(bpm); n = bars_for(sec, bpm) * 4
    vb = s.track(P['vibes'], vol=62, rev=80, pan=40); fl = s.track(P['flute'], vol=54, rev=85, pan=76)
    bs = s.track(P['abass'], vol=70, rev=40); st = s.track(P['slowstr'], vol=50, rev=92)
    prog = [('F', 4), ('Dm', 4), ('Bb', 4), ('C', 4)]
    arp(vb, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=42, span=1.5)
    bass(bs, prog, 0, n, 'root5', vel=60)
    pad(st, prog, 0, n, octave=3, vel=28)
    b = 0; k = 0
    while b < n - 1:
        if k % 2 == 0: b = fl.mel(b, 'C5:1 F5:1 A5:2 | A5:1 G5:1 F5:2 | D5:1 F5:1 Bb5:2 | A5:1 G5:1 E5:2', 44)
        else: b += 16
        k += 1
    return s


def cue_tooak(sec):
    bpm = 70; s = Song(bpm); n = secs(sec, bpm) + 1
    hp = s.track(P['harp'], vol=74, rev=90, pan=40); st = s.track(P['slowstr'], vol=54, rev=95)
    for j, p in enumerate(('D6', 'A5', 'F#5', 'D5', 'A4', 'F#4', 'D4', 'A3')): hp.n(.8 + j * .1, 1.5, p, 54)
    for p in ('D3', 'A3'): st.n(1.2, max(1, n - 1.2), p, 34)
    s.length = n
    return s


# ───────── ring window ─────────
def cue_rome(sec):
    """r03-r04: Rome at dusk: a low D drone, a harp and a nylon "oud" plucking, a soft frame drum, and a dorian
    flute winding over the rooftops."""
    bpm = 76; s = Song(bpm); n = bars_for(sec, bpm) * 4
    hp = s.track(P['harp'], vol=70, rev=88, pan=34); ou = s.track(P['nylon'], vol=72, rev=70, pan=70)
    st = s.track(P['slowstr'], vol=56, rev=92); fl = s.track(P['flute'], vol=58, rev=90, pan=60)
    dr = s.track(0, drum=True, vol=48, rev=60)
    for b in range(0, n, 8):
        for p in ('D3', 'A3'): st.n(b, 7.9, p, 34)
    for b in range(0, n):
        ou.n(b, .5, ('D4', 'A3', 'F4', 'A3', 'E4', 'A3', 'C4', 'A3')[b % 8], 44 + (6 if b % 4 == 0 else 0))
    grid(dr, 0, n, {'tomlo': [0, 2.5], 'rim': [1.5, 3]}, 40)
    arp(hp, [('Dm', 4), ('C', 4)], 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=36, span=2)
    fl.mel(4, 'A4:1.5 B4:.5 C5:1 D5:1 | E5:2 D5:1 C5:1 | B4:1.5 A4:.5 G4:1 A4:1 | D4:4', 50)
    if n > 24: fl.mel(20, 'D5:1.5 E5:.5 F5:1 E5:1 | D5:2 C5:1 B4:1 | A4:4', 44)
    return s


def cue_chains(sec, m):
    """r05-r07 (m: seconds to r06 and r07). The chain clanks (0.4 s): low cello and tremolo in D minor. The quill
    moves (2.4 s) and for one still moment we glimpse Paul writing peacefully: the strings warm to D major and a
    celesta twinkles. The guard's sandal taps (4.2 s): a pizzicato clock that ticks on, day and night, under
    Sammy's whisper and Grandpa's line, thinning out just before the knock."""
    bpm = 60; s = Song(bpm); n = secs(sec, bpm) + 1; W, G = at(m['r06'], bpm), at(m['r07'], bpm)
    vc = s.track(P['cello'], vol=74, rev=85, pan=50); tr_ = s.track(P['tremolo'], vol=54, rev=92)
    st = s.track(P['slowstr'], vol=56, rev=95); ce = s.track(P['celesta'], vol=56, rev=92, pan=84)
    pz = s.track(P['pizz'], vol=72, rev=50, pan=30)
    vc.n(.4, 2, 'D2', 60)
    for p in ('D3', 'F3', 'A3'): tr_.n(.4, 2, p, 34)
    for p in ('D3', 'F#3', 'A3', 'D4'): st.n(2.4, 1.8, p, 34)
    ce.n(2.6, 1.5, 'F#6', 38); ce.n(3.1, 1.5, 'A6', 34)
    for x in range(int(4.2 * 2), int((n - 1.5) * 2)):                                        # tick, tick
        pz.n(x / 2, .2, 'A3' if x % 2 == 0 else 'D3', 40 - (6 if x / 2 > G else 0))
    for p in ('D3', 'A3', 'F4'): st.n(4.2, max(1, n - 5.2), p, 26)
    vc.mel(G, 'D3:2 C3:1 A2:1', 46)
    s.length = n
    return s


def cue_visitor(sec, m):
    """r08-r10 (m: seconds to r09 and r10). Knock, knock (silence, then the door opens at 1.0 s on a warm string
    chord); the bundle (3.0 s): a harp roll; the lamp flares (4.2 s): celesta and glock, the strings open into D
    major. An oboe sings a thank-you tune under the story of Epaphroditus and the letter to Philippi; at r10 the
    verse begins to glow: a high string shimmer."""
    bpm = 72; s = Song(bpm); n = secs(sec, bpm) + 1; E, V = at(m['r09'], bpm), at(m['r10'], bpm)
    st = s.track(P['slowstr'], vol=62, rev=95); hp = s.track(P['harp'], vol=72, rev=90, pan=34)
    ob = s.track(P['oboe'], vol=70, rev=85, pan=66); ce = s.track(P['celesta'], vol=58, rev=92, pan=86)
    gl = s.track(P['glock'], vol=52, rev=90, pan=80); bs = s.track(P['abass'], vol=60, rev=50)
    door, bundle, lamp = at(1.0, bpm), at(3.0, bpm), at(4.2, bpm)
    for p in voicing('G', midi('B3')): st.n(door, lamp - door, p, 34)
    for j, p in enumerate(('G3', 'B3', 'D4', 'G4', 'B4')): hp.n(bundle + j * .1, 2, p, 50)
    for j, nm in enumerate(('A5', 'D6', 'F#6')): ce.n(lamp + j * .2, 1.5, nm, 46)
    gl.n(lamp + .6, 2, 'A6', 36)
    prog = [('D', 4), ('G', 4), ('Bm', 4), ('A', 4), ('G', 4), ('D', 4), ('Em', 2), ('A', 2), ('D', 4)]
    L = max(1, V - lamp)
    for b0, c, d in expand(prog, L):
        for p in voicing(c, midi('A3')): st.n(lamp + b0, d * .98, p, 34)
        bs.n(lamp + b0, d * .9, root(c, 'D2'), 44)
    arp(hp, prog, E, max(1, V - E), pat=(0, 1, 2, 1), sub=1, octave=3, vel=38, span=2)
    b = E + 1
    while b < V - 6: b = ob.mel(b, 'F#5:1.5 E5:.5 D5:1 A4:1 | B4:1 D5:1 G5:2 | F#5:1 E5:1 D5:1 B4:1 | C#5:4', 50) + 2
    for p in ('A5', 'D6', 'F#6'): st.n(V, max(1, n - V), p, 30)                             # the verse glows
    for j, nm in enumerate(('D6', 'F#6', 'A6', 'D7')): ce.n(V + .3 + j * .3, 2, nm, 40)
    s.length = n
    return s


def cue_sparrow(sec, m):
    """r16-r18 (m: seconds to r17 and r18). "That's on my bean-ball poster!": a pizzicato bounce and a woodblock;
    "It's a wonderful promise...": soft strings and harp in D; the sparrow on the windowsill: a glint, then flute
    birdsong trilling over the rooftops."""
    bpm = 84; s = Song(bpm); n = secs(sec, bpm) + 1; R, B = at(m['r17'], bpm), at(m['r18'], bpm)
    pz = s.track(P['pizz'], vol=78, rev=45, pan=40); dr = s.track(0, drum=True, vol=54)
    st = s.track(P['slowstr'], vol=56, rev=94); hp = s.track(P['harp'], vol=66, rev=88, pan=32)
    fl = s.track(P['flute'], vol=60, rev=88, pan=76); gl = s.track(P['glock'], vol=54, rev=90, pan=86)
    for k, (x, nm) in enumerate(((.5, 'D4'), (1.0, 'A4'), (1.4, 'F#4'), (1.75, 'D5'))): pz.n(x, .2, nm, 60)
    dr.n(1.0, .2, DR['wbhi'], 50); dr.n(1.75, .2, DR['wblo'], 46)
    prog = [('D', 4), ('G', 4), ('A', 4), ('D', 4)]
    for b0, c, d in expand(prog, max(1, int(n - R))):
        for p in voicing(c, midi('A3')): st.n(R + b0, d * .98, p, 30)
    arp(hp, prog, R, max(1, n - R), pat=(0, 1, 2, 1), sub=1, octave=3, vel=36, span=2)
    gl.n(B + .5, 2, 'A6', 40)
    fl.mel(B + 2.0, 'A6:.125 B6:.125 A6:.125 B6:.125 A6:.5 R:.25 F#6:.25 A6:.25 D7:.5 R:.5 B6:.125 A6:.125 F#6:.5', 44)
    s.length = n
    return s


def cue_virtue(sec):
    s = Song(84); n = secs(sec, 84) + 1
    gl = s.track(P['glock'], vol=72, rev=85, pan=80); hp = s.track(P['harp'], vol=78, rev=88, pan=34)
    st = s.track(P['slowstr'], vol=66, rev=92); hn = s.track(P['horn'], vol=70, rev=85, pan=60)
    dr = s.track(0, drum=True, vol=56, rev=60)
    for j, p in enumerate(('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5')): hp.n(j * .08, 4, p, 62 - j * 2)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(.3 + i * .2, 2, nm, 62)
    for p in voicing('G', midi('D4')) + [midi('G3')]: st.n(0, n - .5, p, 46)
    hn.mel(.3, 'D4:.5 G4:.5 B4:2.5', 56)
    dr.n(.3, 2, DR['tri'], 50)
    s.length = n
    return s


def cue_close(sec):
    s = Song(70); n = secs(sec, 70) + 1
    hp = s.track(P['harp'], vol=70, rev=92, pan=40); st = s.track(P['slowstr'], vol=50, rev=95)
    for j, p in enumerate(('B5', 'G5', 'D5', 'B4', 'G4', 'D4')): hp.n(.2 + j * .18, 2, p, 48 - j * 2)
    for p in voicing('G', midi('D4')): st.n(0, n - .3, p, 30)
    s.length = n
    return s


# ───────── act two ─────────
def cue_walk(sec):
    """b00-b06: the gratitude walk along the creek: nylon guitar, a walking pizzicato bass, a shaker, and a flute
    tune in G that strolls along (a glock answers every other phrase, like a gift being noticed)."""
    bpm = 100; s = Song(bpm, swing=.08); n = bars_for(sec, bpm) * 4
    gt = s.track(P['nylon'], vol=84, pan=44, rev=60); pz = s.track(P['pizz'], vol=78, rev=40)
    fl = s.track(P['flute'], vol=64, pan=76, rev=75); gl = s.track(P['glock'], vol=52, pan=88, rev=80)
    dr = s.track(0, drum=True, vol=44)
    prog = [('G', 4), ('Em', 4), ('C', 4), ('D', 4), ('G', 4), ('C', 4), ('G', 2), ('D', 2), ('G', 4)]
    arp(gt, prog, 0, n, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=54, span=2)
    bass(pz, prog, 0, n, 'walk', octave=2, vel=66)
    grid(dr, 0, n, {'shaker': [.5, 1.5, 2.5, 3.5]}, 44)
    b = 4; k = 0
    while b < n - 1:
        if k % 2 == 0: b = fl.mel(b, 'D5:1 B4:.5 G4:.5 A4:1 B4:1 | G4:1 E4:.5 G4:.5 B4:2 | C5:1 E5:.5 C5:.5 A4:1 C5:1 | B4:1 A4:1 F#4:2', 52)
        else:
            for j, nm in enumerate(('G6', 'B6', 'D7')): gl.n(b + 2 + j * .25, 1, nm, 38)
            b += 16
        k += 1
    return s


def cue_colorback(sec):
    """b07: the colour seeps back (slow and painterly): a harp glissando up, a string swell G-C-G, a horn, and
    celesta sparkles on the creek and the gold stripe."""
    bpm = 72; s = Song(bpm); n = secs(sec, bpm) + 1
    hp = s.track(P['harp'], vol=78, rev=90, pan=34); st = s.track(P['slowstr'], vol=66, rev=95)
    hn = s.track(P['horn'], vol=68, rev=88, pan=60); ce = s.track(P['celesta'], vol=58, rev=92, pan=86)
    for j, p in enumerate(('G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5', 'D6')): hp.n(.4 + j * .08, 3, p, 46 + j * 2)
    for x, c, d, v in ((0, 'G', 2.4, 30), (2.4, 'C', 1.8, 38), (4.2, 'G', n - 4.5, 44)):
        for p in voicing(c, midi('B3')) + [root(c, 'E2') + 12]: st.n(x, d, p, v)
    hn.mel(2.4, 'E4:1.5 D4:.5 D4:2', 52)
    for x, nm in ((4.1, 'B6'), (4.5, 'D7'), (5.0, 'G6')): ce.n(x, 1.5, nm, 42)
    s.length = n
    return s


def cue_clouds(sec):
    """b11-b12: "Wanna count clouds with us?": dreamy vibes and harp in F; a glock acorn."""
    bpm = 72; s = Song(bpm); n = bars_for(sec, bpm) * 4
    vb = s.track(P['vibes'], vol=62, rev=88, pan=40); hp = s.track(P['harp'], vol=60, rev=90, pan=70)
    st = s.track(P['slowstr'], vol=50, rev=95); gl = s.track(P['glock'], vol=54, rev=90, pan=86)
    prog = [('Fmaj7', 4), ('Bb', 4), ('Fmaj7', 4), ('C', 4)]
    arp(vb, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.5, octave=4, vel=38, span=2)
    arp(hp, prog, 0, n, pat=(0, 2, 4, 2), sub=1, octave=3, vel=34, span=2)
    pad(st, prog, 0, n, octave=3, vel=26)
    gl.mel(n * .6, 'C6:.5 F6:1.5', 40)
    return s


def cue_willow(sec, m):
    """b16-b18 (m: seconds to b17). The big willow: a celesta clock ticks (time is short), a low cello in E minor
    turns the same three notes over and over (third root? fourth?), tremolo strings hush for the whisper; one
    pizzicato "plop" for the lost pinecone."""
    bpm = 60; s = Song(bpm); n = secs(sec, bpm) + 1; W = at(m['b17'], bpm)
    ce = s.track(P['celesta'], vol=60, rev=90, pan=80); vc = s.track(P['cello'], vol=70, rev=88, pan=44)
    tr_ = s.track(P['tremolo'], vol=50, rev=95); pz = s.track(P['pizz'], vol=70, rev=60, pan=60)
    for x in range(0, int(n * 2) - 2): ce.n(x / 2, .2, 'B5' if x % 2 == 0 else 'E5', 30)
    b = 1
    while b < n - 2: b = vc.mel(b, 'E3:1 G3:1 F#3:2 | E3:1 G3:1 A3:1 F#3:1', 50)
    for p in ('E4', 'G4', 'B4'): tr_.n(W, max(1, n - W - .5), p, 28)
    pz.n(W + 3.5, .3, 'B2', 50)
    s.length = n
    return s


def cue_branch(sec, m):
    """b22-b24 (m: seconds to b23 and b24). "No thanks, Felix... It's called a branch.": a warm guitar in G and a
    flute; "A BRANCH?!": Felix's clarinet splutters up and squeaks; "I don't need to.": a glock button."""
    bpm = 96; s = Song(bpm); n = secs(sec, bpm) + 1; F, D = at(m['b23'], bpm), at(m['b24'], bpm)
    gt = s.track(P['nylon'], vol=80, rev=65, pan=44); fl = s.track(P['flute'], vol=56, rev=80, pan=76)
    cl = s.track(P['clarinet'], vol=78, rev=60, pan=70); gl = s.track(P['glock'], vol=62, rev=85, pan=86)
    prog = [('G', 4), ('C', 2), ('D', 2)]
    arp(gt, prog, 0, max(1, F), pat=(0, 2, 1, 2), sub=.5, octave=3, vel=48, span=2)
    fl.mel(2, 'D5:1 G5:2 B4:1 | C5:1 D5:1', 40)
    cl.mel(F, 'E4:.12 F4:.12 G4:.12 A4:.12 B4:.12 C5:.12 D5:.12 E5:.12 F#5:.6', 60)
    gl.mel(D + 2.5, 'D6:.5 G6:1.5', 54)
    for p in voicing('G', midi('D3')): gt.n(D + 2.5, 2, p, 50)
    s.length = n
    return s


# ───────── the owl's deep dive ─────────
def cue_treadmill(sec):
    """o08: the hedonic treadmill: a harpsichord and pizzicato loop in D minor that runs hard and goes nowhere,
    a woodblock wheel, one squeak at the end."""
    bpm = 132; s = Song(bpm); n = secs(sec, bpm) + 1
    hc = s.track(P['harpsi'], vol=70, rev=40, pan=40); pz = s.track(P['pizz'], vol=80, rev=40, pan=70)
    dr = s.track(0, drum=True, vol=56); cl = s.track(P['clarinet'], vol=66, rev=50, pan=60)
    x = 0.0
    while x < n - 2:
        for j, nm in enumerate(('D5', 'F5', 'A5', 'F5')): hc.n(x + j * .25, .22, nm, 52)
        pz.n(x, .2, 'D3', 60); pz.n(x + .5, .2, 'A2', 54)
        dr.n(x, .15, DR['wbhi'], 40); dr.n(x + .5, .15, DR['wblo'], 36)
        x += 1
    cl.mel(n - 2, 'C#6:.25 D6:.5', 50)
    s.length = n
    return s


def cue_owlbright(sec):
    """o09-o14: the good news: the Owl's harpsichord, walking pizzicato and clarinet, now in D major."""
    s = Song(96); n = bars_for(sec, 96) * 4
    hc = s.track(P['harpsi'], vol=64, rev=50, pan=40); pz = s.track(P['pizz'], vol=78, rev=40)
    cl = s.track(P['clarinet'], vol=58, rev=60, pan=80); bn = s.track(P['bassoon'], vol=66, rev=60, pan=66)
    prog = [('D', 4), ('G', 4), ('A7', 4), ('D', 4), ('Bm', 4), ('G', 4), ('A7', 4), ('D', 4)]
    bass(pz, prog, 0, n, 'walk', octave=2, vel=70)
    arp(hc, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=4, vel=46, span=.8)
    mel = 'D4:1 F#4:1 A4:1 D5:1 | B4:2 G4:2 | A4:1 C#5:1 E5:1 G5:1 | F#5:2 D5:2 | D5:1 C#5:1 B4:1 D5:1 | G4:2 B4:2 | E4:1 G4:1 C#5:1 E5:1 | D5:4'
    b = 0; k = 0
    while b < n - 1:
        if k % 3 == 0: b = cl.mel(b, mel, 50)
        elif k % 3 == 1: b = bn.mel(b, mel, 54, oct_shift=-1)
        else: b += 32
        k += 1
    return s


# ───────── memory verse song ─────────
def cue_calypso(sec):
    """The Philippians 4:11 calypso (G major, 4/4, 104 BPM; the voices are built by songs.py from songdefs.py).
    Intro: two bars of steel drum riff. Verse: a tresillo bass (3+3+2), an off-beat steel-string guitar, congas, a
    shaker and a soft kick on 1 and 3; the steel drum answers in the held notes at the ends of lines, above the
    voices; the tune is doubled very softly an octave up on the music box so the melody is always clear and in
    tune. Sammy's solo ("A little or a lot...") strips back to bass, guitar, shaker and music box. A soft string
    pad joins under Hazel's harmony and the "Philippians four, eleven!" tag; the outro ends on a steel-drum roll
    and a G chord."""
    bpm = SD.SONG_BPM; s = Song(bpm); O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS
    spans = list(expand(SD.SONG_CHORDS, n))
    sd = s.track(STEELDRUM, vol=86, pan=72, rev=55); gt = s.track(P['steel'], vol=66, pan=38, rev=40)
    bs = s.track(P['abass'], vol=96, rev=20); mb = s.track(P['musicbox'], vol=74, rev=80, pan=58)
    st = s.track(P['slowstr'], vol=60, rev=90, pan=50); mr = s.track(P['marimba'], vol=60, pan=84, rev=40)
    dr = s.track(0, drum=True, vol=70, rev=30)
    SOLO = (O + 31.5, O + 47.5)

    def ch_at(b):
        for b0, c, d in spans:
            if b0 <= b < b0 + d: return c
        return 'G'

    solo = lambda b: SOLO[0] <= b < SOLO[1]
    # intro: steel-drum riff over G - C - D7, marimba and shaker
    sd.mel(0, 'D5:.5 G5:.5 B5:.5 G5:.5 | E5:.5 G5:.5 C6:.5 G5:.5 | F#5:.5 A5:.5 D6:.5 C6:.5 A5:.5 F#5:.5 D5:1', 76)
    arp(mr, SD.SONG_CHORDS[:3], 0, O, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=44, span=1)
    # tresillo bass, one bar at a time (root - fifth - root), lighter in the solo
    for bar in range(0, END + 4, 4):
        for x, use5 in ((0, False), (1.5, True), (3, False)):
            b = bar + x
            if b >= n - 2: continue
            c = ch_at(b); r = root(c, 'E2')
            p = (r + 7 if r + 7 <= midi('D3') else r - 5) if (use5 and ch_at(bar) == c) else r
            if solo(b) and x == 1.5: continue
            bs.n(b, 1.3 if x < 3 else .9, p, (74 if solo(b) else 86) + (6 if x == 0 else 0))
    # off-beat guitar "skank" from the first sung bar (softer in the solo)
    for b0, c, d in spans:
        if b0 < O or b0 >= END: continue
        vc = voicing(c, midi('D4'))
        x = .5
        while x < d:
            for j, p in enumerate(vc): gt.n(b0 + x + j * .012, .22, p, (38 if solo(b0) else 50) - j * 2)
            x += 1
    # drums: kick 1 & 3, congas, shaker eighths (shaker only in the solo)
    for bar in range(O, END, 4):
        for x in (0, .5, 1, 1.5, 2, 2.5, 3, 3.5): dr.n(bar + x, .1, DR['shaker'], 36 if x % 1 else 44)
        if solo(bar): continue
        dr.n(bar, .2, DR['kick'], 56); dr.n(bar + 2, .2, DR['kick'], 50)
        for x, nt, v in ((1, CONGA_MUTE, 44), (1.5, CONGA_OPEN, 50), (2.5, CONGA_LOW, 46), (3, CONGA_MUTE, 40), (3.5, CONGA_OPEN, 50)):
            dr.n(bar + x, .15, nt, v)
    # the tune, very softly, an octave up on the music box
    for line in SD.SONG:
        b = line[1]
        for nm, d, _syl in line[2]:
            mb.n(b, min(d, 1.5) * .95, midi(nm) + 12, 38 if line[0] == 'SAMMY' else 32); b += d
    # steel-drum answers in the held notes at line ends (above the voices), none in the solo
    answers = [(O + 6.5, 'D7', 'A5:.5 C6:.5 D6:.5'), (O + 13, 'G', 'G5:.5 B5:.5 D6:.5 B5:.5 G5:.5'),
               (O + 22.5, 'G', 'D6:.5 B5:.5'), (O + 29, 'G', 'G5:.5 B5:.5 D6:.5 G6:.5'),
               (O + 60.5, 'G', 'B5:.5 D6:.5 G6:.5 D6:.5'), (O + 69.5, 'D7', 'F#5:.5 A5:.5 C6:.5'),
               (O + 78, 'G', 'G5:.5 B5:.5 D6:.5 G6:.5')]
    for x, _c, riff in answers: sd.mel(x, riff, 56)
    # a soft string pad under the harmony and the tag
    for b0, c, d in spans:
        if O + 47.5 <= b0 < END:
            for p in voicing(c, midi('D4')): st.n(b0, d * .98, p, 30)
    # outro: C - D7 - G, a steel-drum roll up to G and a final hit
    sd.mel(END, 'E6:.5 C6:.5 G5:.5 E5:.5 | F#5:.5 A5:.5 C6:.5 D6:.5', 60)
    for k in range(8): sd.n(END + 4 + k * .125, .12, ('G5', 'B5', 'D6', 'G6')[k % 4], 50 + k * 3)
    for p in voicing('G', midi('D4')) + [midi('G5')]: sd.n(END + 5, 1.5, p, 74)
    bs.n(END, 1.5, 'C3', 80); bs.n(END + 2, 1.5, 'D3', 80); bs.n(END + 5, 1.5, 'G2', 90)
    for p in voicing('G', midi('D4')): gt.n(END + 5, 1, p, 56)
    dr.n(END + 5, 1.5, DR['crash'], 64); dr.n(END + 5, .2, DR['kick'], 70)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_hazelnight(sec):
    """e00-e03: Hazel digs under the willow by lantern light: a celesta clock and a ticking pizzicato in D minor,
    low strings, a bassoon that keeps counting roots and coming up empty."""
    s = Song(66); n = bars_for(sec, 66) * 4
    ce = s.track(P['celesta'], vol=68, rev=90, pan=60); st = s.track(P['slowstr'], vol=52, rev=95)
    pz = s.track(P['pizz'], vol=56, rev=60, pan=30); bn = s.track(P['bassoon'], vol=58, rev=70, pan=76)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A7', 4)]
    pad(st, prog, 0, n, octave=3, vel=34)
    for b in range(n): pz.n(b, .2, 'A4' if b % 2 == 0 else 'E4', 32)
    b = 0; k = 0
    while b < n - 1:
        b = ce.mel(b, 'F5:1 A5:1 D6:2 | D6:1 Bb5:1 F5:2 | G5:1 Bb5:1 D6:1 G5:1 | E5:2 C#5:2', 44)
        if k % 2 == 0: bn.mel(b - 16, 'D3:2 F3:2 | Bb2:4 | G2:2 Bb2:2 | A2:4', 44)
        k += 1
    return s


def cue_trusted(sec):
    """e05: "Grandpa trusted me with them...": a lonely clarinet over low strings in D minor that never come home."""
    bpm = 60; s = Song(bpm); n = secs(sec, bpm) + 1
    cl = s.track(P['clarinet'], vol=66, rev=85, pan=60); st = s.track(P['slowstr'], vol=54, rev=95)
    for x, c, d in ((0, 'Dm', 2), (2, 'Bb', 2), (4, 'Gm', 2), (6, 'A', max(1, n - 6.5))):
        for p in voicing(c, midi('D3')): st.n(x, d, p, 32)
    cl.mel(.5, 'A4:1.5 G4:.5 F4:1 D4:1 | D5:1.5 C5:.5 Bb4:2 | A4:3', 42)
    s.length = n
    return s


def cue_teaser(sec, marks):
    """NEXT TIME bed for Episode 10, the Season Finale ("The Parable of the Talents: Plant It, Don't Bury It").
    marks: seconds from the cue start to n01 (Sammy), n02 (Barnaby), n03 (the question) and n04 (the title).
    A banner glissando; a little horn call for "the Season Finale!"; a digging march (tuba, pizzicato, woodblock
    shovel taps) for "the whole town digs!"; two woodblock knocks and a timpani thunk around "Measure twice, dig
    once!"; the march stops for a hush of high tremolo strings and a slow rising bass under "Will they find
    them... before sunset?"; a warm G major chord, harp sweep, horn and glockenspiel for the title."""
    bpm = 112; s = Song(bpm); n = secs(sec, bpm) + 2
    A, B, Q, T = (at(marks[k], bpm) for k in ('n01', 'n02', 'n03', 'n04'))
    hn = s.track(P['horn'], vol=86, rev=75, pan=60); tb = s.track(P['tuba'], vol=80, rev=30)
    pz = s.track(P['pizz'], vol=78, rev=45, pan=40); gl = s.track(P['glock'], vol=60, rev=75, pan=84)
    tr_ = s.track(P['tremolo'], vol=56, rev=92); st = s.track(P['slowstr'], vol=64, rev=90)
    hp = s.track(P['harp'], vol=80, rev=85, pan=36); tm = s.track(P['timp'], vol=80, rev=50)
    dr = s.track(0, drum=True, vol=58, rev=40)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .3, 1.2, nm, 64)             # the banner
    for p in ('G3', 'D4'): st.n(A, 3.5, p, 34)
    hn.mel(A + 2.5, 'D4:.5 G4:.5 B4:1 D5:1.5', 62)                                          # "the Season Finale!"
    M = A + 6
    b = M
    while b < Q - .5:                                                                        # the whole town digs
        for k, nm in enumerate(('G2', 'D3', 'G2', 'D3')):
            if b + k < Q - .5: tb.n(b + k, .45, nm, 66); pz.n(b + k + .5, .25, ('B3', 'D4', 'B3', 'D4')[k], 50)
        for x in (1, 3):
            if b + x < Q - .5: dr.n(b + x, .15, DR['wbhi'], 46)
        b += 4
    dr.n(B + .25, .15, DR['wblo'], 56); dr.n(B + .9, .15, DR['wblo'], 56)                    # measure, measure
    tm.n(B + 3.0, .8, 'G2', 76)                                                              # ...dig
    for p in ('D5', 'G5', 'B5'): tr_.n(Q, max(1, T - Q), p, 32)                              # before sunset?
    for k, nm in enumerate(('G2', 'A2', 'B2', 'C3', 'D3')):
        if Q + k < T - .3: pz.n(Q + k, .5, nm, 50 + k * 3)
    for j, p in enumerate(('G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5')): hp.n(T + j * .08, 4, p, 70 - j * 2)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(T + .25 + i * .25, 2, nm, 60)
    for p in chord('G', 3) + chord('G', 4): st.n(T, 4, p, 56)
    hn.mel(T, 'G3:1 B3:1 D4:2', 56)
    dr.n(T, 2, DR['tri'], 52)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    T0 = S('e06')
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck); cues butt against each other, none overlap
    return [
        ('magpics', lambda sec: cue_magpics(sec, S('c03')), 0.0, S('c04'), -14, 0, .2, True),
        ('drain', lambda sec: cue_drain(sec, dict(c05=S('c05') - S('c04'), c06=S('c06') - S('c04'))), S('c04'), S('c07'), -18, 0, .4, True),
        ('gray', lambda sec: cue_gray(sec, dict(c08=S('c08') - S('c07'), c08b=S('c08b') - S('c07'))), S('c07'), S('c09'), -18, .1, .4, True),
        ('hook', lambda sec: cue_hook(sec, dict(c10=S('c10') - S('c09'))), S('c09'), S('t00'), -16, .3, .3, True),
        ('title', cue_title, S('t00'), S('t01') + .4, -9, 0, .8, False),
        ('feedgag', lambda sec: cue_feedgag(sec, -.4), S('t01') + .4, S('a00'), -14, 0, .3, False),
        ('fair', cue_fair, S('a00'), S('a02'), -19, .2, .3, True),
        ('unveil', cue_unveil, S('a02'), S('a03'), -15, 0, .3, False),
        ('felix', cue_fenton, S('a03'), S('a09'), -16, .2, .6, True),
        ('flashback', lambda sec: cue_flashback(sec, dict(a09b=S('a09b') - S('a09'))), S('a09'), S('a10'), -17, .3, .4, True),
        ('wish', cue_wish, S('a10'), S('a12'), -20, .5, .6, True),
        ('feed', lambda sec: cue_feed(sec, dict(a13=S('a13') - S('a12'), a14=S('a14') - S('a12'))), S('a12'), S('a16'), -19, .2, .4, True),
        ('wagon', lambda sec: cue_wagon(sec, dict(probably=E('a17') - 1.1 - S('a16'))), S('a16'), S('a18'), -18, 0, .4, True),
        ('moss', cue_morning, S('a18'), S('a23'), -21, 1.2, .6, True),
        ('tolab', cue_tolab, S('a23'), S('s00'), -14, 0, .2, False),
        ('meter', cue_meter, S('s00'), S('s01'), -12, 0, .4, False),
        ('lab', cue_lab, S('s01'), S('s06'), -22, .3, .5, True),
        ('wilt', lambda sec: cue_wilt(sec, dict(s07=S('s07') - S('s06'))), S('s06'), S('s08'), -15, 0, .4, True),
        ('lab2', cue_lab, S('s08'), S('s12'), -23, .4, .6, True),
        ('gratitude', cue_gratitude, S('s12'), S('s14'), -21, .6, .5, True),
        ('vocab', cue_vocab, S('s14'), S('s18'), -21, .3, .5, True),
        ('tiptoe', cue_tiptoe, S('s18'), S('s20'), -20, .2, .4, True),
        ('tooak', cue_tooak, S('s20'), S('r00'), -16, 0, .3, False),
        ('wonder', cue_wonder, S('r00'), S('r03'), -18, 1.0, 1.0, True),
        ('rome', cue_rome, S('r03'), S('r05'), -19, 1.0, .8, True),
        ('chains', lambda sec: cue_chains(sec, dict(r06=S('r06') - S('r05'), r07=S('r07') - S('r05'))), S('r05'), S('r08'), -19, .2, .6, True),
        ('visitor', lambda sec: cue_visitor(sec, dict(r09=S('r09') - S('r08'), r10=S('r10') - S('r08'))), S('r08'), S('r11'), -19, 0, .8, True),
        ('verses', cue_verses, S('r11'), S('r16'), -19, .6, .6, True),
        ('sparrow', lambda sec: cue_sparrow(sec, dict(r17=S('r17') - S('r16'), r18=S('r18') - S('r16'))), S('r16'), S('r19'), -19, 0, .6, True),
        ('heart', cue_heart, S('r19'), S('r21'), -21, .8, .5, True),
        ('virtue', cue_virtue, S('r21'), S('r22'), -14, 0, .4, False),
        ('close', cue_close, S('r22'), E('r22'), -18, 0, .6, False),
        ('walk', cue_walk, S('b00'), S('b07'), -21, .6, .5, True),
        ('colorback', cue_colorback, S('b07'), S('b08'), -15, 0, .3, False),
        ('magpies', cue_magpies, S('b08'), S('b11'), -19, .1, .5, True),
        ('clouds', cue_clouds, S('b11'), S('b13'), -20, .4, .3, True),
        ('magpies2', cue_magpies, S('b13'), S('b16'), -20, 0, 1.0, True),
        ('willow', lambda sec: cue_willow(sec, dict(b17=S('b17') - S('b16'))), S('b16'), S('b19'), -19, .6, .5, True),
        ('brave', cue_tiptoe, S('b19'), S('b20'), -21, .2, .4, True),
        ('felix2', lambda sec: cue_fenton(sec, soft=True), S('b20'), S('b22'), -19, .2, .4, True),
        ('branch', lambda sec: cue_branch(sec, dict(b23=S('b23') - S('b22'), b24=S('b24') - S('b22'))), S('b22'), S('b25'), -19, .2, .4, True),
        ('prayer', cue_prayer, S('b25'), E('b27'), -24, 1.0, 1.0, True),
        ('owl', cue_owl, S('o00'), S('o08'), -24, .5, .6, True),
        ('treadmill', cue_treadmill, S('o08'), S('o09'), -16, 0, .3, False),
        ('owlbright', cue_owlbright, S('o09'), S('o15'), -24, .4, .8, True),
        ('sprouts', cue_musicbox, S('o15'), S('k00'), -23, .8, .8, True),
        ('challenge', cue_challenge, S('k00'), S('q00'), -17, 0, 1.0, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.0, True),
        ('calypso', cue_calypso, S('m00'), E('m00'), -11, 0, 1.2, False),
        ('hazelnight', cue_hazelnight, S('e00'), S('e04'), -23, .8, .5, True),
        ('question', cue_question, S('e04'), S('e05'), -14, 0, .3, False),
        ('trusted', cue_trusted, S('e05'), T0, -21, .3, .5, True),
        ('teaser', lambda sec: cue_teaser(sec, {k: S(k) - T0 for k in ('n01', 'n02', 'n03', 'n04')}), T0, S('e07'), -14, 0, .6, True),
        ('grownups', cue_grownups, S('e07'), S('z00'), -22, .6, .6, True),
        ('outro', cue_outro, S('z00'), tl['total'], -15, .2, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(magpics=-33, drain=-35, gray=-33, hook=-31, title=-25.5, feedgag=-27, fair=-30, unveil=-27, felix=-28,
                flashback=-29, wish=-31, feed=-31, wagon=-29, moss=-31, tolab=-27, meter=-24, lab=-33, wilt=-30,
                lab2=-34, gratitude=-33, vocab=-33, tiptoe=-31, tooak=-29, wonder=-30, rome=-30, chains=-31,
                visitor=-30, verses=-31, sparrow=-30, heart=-32, virtue=-26, close=-30, walk=-31, colorback=-27,
                magpies=-29, clouds=-31, magpies2=-30, willow=-31, brave=-32, felix2=-30, branch=-30, prayer=-34,
                owl=-33, treadmill=-28, owlbright=-33, sprouts=-32, challenge=-29, recap=-33.5, calypso=-25,
                hazelnight=-32, question=-26, trusted=-32, teaser=-26, grownups=-33, outro=-24)
SONG_AT = dict(title='t00', song='m00')
SONG_LUFS = dict(title=-19.5, song=-19.5)
SONG_WET = dict(title=.16, song=.22)
# sfx files are peak-normalized; these levels bring each to roughly -33 (ambiences) .. -26 LUFS (accents)
SFX_DB = dict(e9_drain=-20, e9_scroll=-15, e9_lantern=-13, e9_flinch=-9, e9_like=-11, e9_shrug=-15, e9_banner=-9,
              e9_unveil=-10, e9_promax=-16, e9_polish=-13, e9_wagon=-15, e9_gasp=-12, e9_shuffle=-12, e9_gauge=-5,
              e9_whistle=-22, e9_tweet_tired=-20, e9_needle_up=-11, e9_needle_down=-16, e9_calendar=-11, e9_wilt=-20,
              e9_gulp=-16, e9_bark=-8, e9_rome=-16, e9_chain=-12, e9_quill=-14, e9_foottap=-12, e9_knock=-7,
              e9_door=-7, e9_bundle=-10, e9_lamp=-12, e9_key=-7, e9_sparrow=-20, e9_creek=-17, e9_leaf=-14,
              e9_pencil=-14, e9_colorback=-12, e9_tag=-9, e9_medal=-12, e9_treadmill=-13, e9_sniff=-13,
              e9_trowel=-12, e9_owlhoot=-17,
              shutter=-16, pop=-14, ting=-15, flip=-12, clink=-13, crickets=-21, wind=-18, bulbs=-19, sparkle=-18,
              acorn_pop=-13, correct=-15, ding=-14, tap_pencil=-18, phone_ping=-15)
