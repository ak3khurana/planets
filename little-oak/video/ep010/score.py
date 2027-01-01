"""Original score for EP010 "The Parable of the Talents: Plant It, Don't Bury It" (Season 1 finale), composed in code
and rendered by lib/music.py (FluidSynth, FluidR3 GM). Shared cues come from lib/music.py (the series sound: title,
lab, wonder, Felix's clarinet, prayer, owl, music box, challenge, recap, question, grown-ups); the new ones are
written for this story. The episode's home key is F major, the key of the memory-verse gospel anthem, and the score
climbs to G (the anthem's key change, and the series theme's key) for the season close.

  uncertain    cold open: a single, uncertain clarinet note over a hush; a nervous pizzicato fib ("I lost nothing!")
  confess      Hazel's confession: hushed strings and a falling celesta
  rally        "Then we dig!": the friends rally; pizzicato, horn and strings build to "only until sunset!"
  sunsethook   a clock ticks and a horn calls: until sunset (into the title)
  title        the series title (shared cue_title)
  flourish     the title's grand finale brass flourish (the script's "Theme sting, with a grand finale brass flourish")
  fair         Act One: the Harvest Fair, an accordion polka with tuba and tambourine
  felix        Felix's clarinet (shared cue_fenton)
  pastor       Pastor Heron's "pray while you dig": a cheerful little pump-organ hymn tune
  digging      the Great Little Oak Dig montage: marimba, xylophone, pizzicato and brass stabs, a "sold out" ding
  sundown      the sun goes down: slow strings and an oboe; Sammy offers to breathe with her
  breathe      a slow breath in and out (the strings swell and settle), then a harp rises on "THE FLAT STONE!"
  hops         the race and the seven hops (one xylophone step per hop), the dig, the plink, a timpani roll
  hooray       HOORAY!: a brass-and-glock burst that settles under "Look!"
  sprout       the sprouted acorn beside two muddy coins: celesta, harp and a soft clarinet
  bell         the town bell and the Mayor's call: a pompous trombone fanfare
  lab          the Seed Lab, gentler than usual (shared cue_lab, played softly)
  timelapse    Pot B's time-lapse: a rising harp-and-glock climb with ticking pizzicato
  lab2         the Seed Lab again (shared cue_lab)
  gather       "Come, all of you": warm strings and harp lead to the Ring Window
  wonder       the Ring Window opens, with the full string section (shared cue_wonder)
  olives       the Mount of Olives: nylon "oud", frame drum, modal flute over a drone
  parable      parchment and quill, the KJV reading: harp and strings, quiet and clear
  doubling     the sacks of silver double: glockenspiel and harp climb
  hidden       the one talent buried: low bassoon and cello, earthy and closed
  welldone     the lord returns and says "Well done": a horn call, then the anthem's tune on the horn over strings
  afraid       "I was afraid": dark tremolo strings and a low clarinet
  darkness     the talent taken, outer darkness: low strings sink to almost nothing
  goodmaster   "Not hard. Good. Trustworthy. Joyful.": warm strings and the anthem's tune on the oboe
  virtue       Virtue Spotlight sting (F major glock, harp, strings)
  ringclose    the Ring Window closes on a harp
  accounts     Act Two: dusk at the Old Oak, the accounts begin: nylon guitar and soft strings
  ten          five became ten: a glock-and-pizzicato burst, then the horn's "Well done"
  sammyacct    Sammy's one coin: a playful marimba and flute
  felix2       Felix's clarinet, soft; it drops away as Hazel steps forward (the script plays her moment without music)
  grace        the strings come in when Grandpa speaks (b20 on): cello and strings, F to B-flat, tender
  plant        planting: a quick, joyful pizzicato, flute and glock
  prayer       the prayer and Amen (shared cue_prayer)
  owl          the Owl's Deep Dive (shared cue_owl)
  sprouts      the squirrels' forgotten acorns (shared cue_musicbox)
  challenge    Steward Challenge (shared cue_challenge)
  recap        Season Finale Recap (shared cue_recap)
  gospel       the memory-verse song accompaniment: a gospel choir anthem in 4/4, 96 BPM, F then G (see songdefs.py)
  seasons      the seasons turn (snow, spring, summer): joyful celesta, flute and harp
  flood        the flood: rising low strings and timpani, cut to silence on the CRACK
  question     "How are we going to pay for a whole new BRIDGE?" (shared cue_question)
  nextseason   NEXT SEASON: WORK IS WORSHIP: a bright horn-and-glock call
  teaser       NEXT TIME bed for Episode 11 (Season 2 premiere): hammering woodblocks and a busy pizzicato (a bridge to
               build), a lazy swung clarinet for Felix, a lift on "a curse... or a gift?", the title on a warm G chord
  grownups     the grown-ups' moment and the Season One thank-you (shared cue_grownups)
  finale       the end card: the series theme, fully orchestral, in G (the script's "Full theme, orchestral finale")
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, bars_for, ending,  # noqa: E402
                   THEME_CH, cue_fenton, cue_title, cue_lab, cue_wonder, cue_prayer, cue_owl, cue_musicbox,
                   cue_challenge, cue_recap, cue_question, cue_grownups)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep010_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)

HAMMOND = 16   # GM drawbar organ, for the gospel anthem (P['organ'] is the church organ)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def secs(sec, bpm):
    """Number of beats (rounded up) that fill `sec` at `bpm`."""
    return int(math.ceil(sec / (60 / bpm)))


def tune(tr, notes, start, vel, oct_shift=0, legato=.92, k=0):
    """Play a songdefs melody [(note, beats, syllable)...] on a track (k = semitones up)."""
    b = start
    for nm, d, _ in notes:
        tr.n(b, d * legato, midi(nm) + 12 * oct_shift + k, vel); b += d
    return b


# ───────── cold open ─────────
def cue_uncertain(sec):
    """A single, uncertain clarinet note: it starts, wavers a half step and fades over a hush of low strings (the
    muddy willow at dawn); then a nervous pizzicato scurry for "No reason! I lost... nothing!", and a held, worried
    D minor chord for Benny's "Hazel."."""
    s = Song(72); n = secs(sec, 72) + 1
    cl = s.track(P['clarinet'], vol=84, rev=80, pan=60); st = s.track(P['slowstr'], vol=58, rev=95)
    pz = s.track(P['pizz'], vol=72, rev=55, pan=40); ce = s.track(P['celesta'], vol=50, rev=92, pan=88)
    cl.n(.3, 2.2, 'A4', 58); cl.n(2.5, .5, 'G#4', 48); cl.n(3.0, 1.6, 'A4', 44)                  # the lone note, wavering
    for p in ('D3', 'A3'): st.n(0, 7.5, p, 30)
    b = 7.5                                                                                      # "No reason!" (c02)
    for k, nm in enumerate(('D4', 'E4', 'F4', 'G4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C#4')):
        pz.n(b + k * .25, .2, nm, 52 - k)
    ce.n(b + 3, 1, 'A6', 30)
    for p in ('D3', 'F3', 'A3'): st.n(12, max(2, n - 12), p, 34)                                 # "Hazel."
    s.length = n
    return s


def cue_confess(sec):
    """Hazel's confession: hushed strings, D minor to B-flat to A, and a celesta falling like a small tear."""
    s = Song(60); n = secs(sec, 60) + 1
    st = s.track(P['slowstr'], vol=62, rev=95); ce = s.track(P['celesta'], vol=52, rev=92, pan=86)
    prog = [('Dm', 3), ('Bb', 3), ('Gm', 2), ('A', 3)]
    pad(st, prog, 0, n, octave=3, vel=36)
    ce.mel(1, 'A5:1 F5:1 D5:2 | C#5:2', 36)
    s.length = n
    return s


def cue_rally(sec):
    """ "Then we dig!": the friends rally. A pizzicato walk and a horn answer in F, strings joining bar by bar,
    building to a held chord under "Two tiny coins. One whole town. And only until sunset!"."""
    bpm = 100; s = Song(bpm); n = bars_for(sec, bpm) * 4
    pz = s.track(P['pizz'], vol=84, rev=45, pan=44); hn = s.track(P['horn'], vol=74, rev=75, pan=70)
    st = s.track(P['strings'], vol=60, rev=88); gl = s.track(P['glock'], vol=54, rev=80, pan=90)
    tm = s.track(P['timp'], vol=70, rev=50)
    prog = [('F', 4), ('Bb', 4), ('Gm', 2), ('C7', 2), ('F', 4), ('Dm', 4), ('Bb', 2), ('C', 2)]
    for b0, c, d in expand(prog, n - 4):
        tones = chord(c, 3)
        for x in range(int(d)): pz.n(b0 + x, .3, tones[x % 3] + (12 if x % 2 else 0), 62 + (8 if x == 0 else 0))
    hn.mel(4, 'C4:1 F4:1 A4:2 | G4:1 F4:1 D4:2', 52)
    hn.mel(20, 'A4:1 C5:1 D5:2 | C5:1 Bb4:1 G4:2', 56)
    for b0, c, d in expand(prog, n - 4):
        if b0 >= 8:
            for p in voicing(c, midi('F3')): st.n(b0, d * .98, p, 34 + int(b0 / 4) * 2)
    for p in voicing('C', midi('E3')) + [midi('C3')]: st.n(n - 4, 4, p, 50)                       # "until sunset!"
    tm.n(n - 5, .25, 'C2', 50); tm.n(n - 4.5, .25, 'C2', 58); tm.n(n - 4, 2, 'F2', 62)
    gl.n(n - 4, 2, 'C6', 44)
    s.length = n
    return s


def cue_sunsethook(sec):
    """Until sunset: a woodblock clock ticks faster, a horn calls up a fifth, and it stops dead for the title."""
    s = Song(120); n = secs(sec, 120)
    dr = s.track(0, drum=True, vol=70, rev=40); hn = s.track(P['horn'], vol=84, rev=70)
    st = s.track(P['tremolo'], vol=62, rev=80)
    for k, x in enumerate((0, 1, 2, 2.5, 3, 3.5, 4, 4.25, 4.5, 4.75)): dr.n(x, .2, DR['wbhi'] if k % 2 else DR['wblo'], 56 + k * 3)
    hn.mel(.5, 'C4:1 G4:2.5', 66)
    for p in ('C4', 'G4'): st.n(0, min(5, n), p, 40)
    s.length = n
    return s


def cue_flourish(sec):
    """The grand finale brass flourish after the title chant: a trumpet-and-horn fanfare up the G chord, a timpani
    roll and a crash, held with a glockenspiel sparkle (the party horn pops in on top)."""
    s = Song(112); n = secs(sec, 112) + 2
    tp = s.track(P['trumpet'], vol=96, rev=70, pan=58); br = s.track(P['brass'], vol=92, rev=70)
    tm = s.track(P['timp'], vol=90, rev=50); dr = s.track(0, drum=True, vol=80, rev=50)
    gl = s.track(P['glock'], vol=66, rev=85, pan=88); st = s.track(P['strings'], vol=76, rev=85)
    tp.mel(0, 'D5:.5 D5:.25 D5:.25 G5:.5 B5:.5 | D6:2.5', 92)
    for i, c in enumerate(('G', 'G', 'C', 'D')): [br.n(i * .5, .4, p, 80) for p in chord(c, 3)]
    for k in range(8): tm.n(1.0 + k * .125, .12, 'D2', 60 + k * 5)
    tm.n(2.0, 2, 'G2', 100); dr.n(2.0, 2, DR['crash'], 100)
    for p in chord('G', 3) + chord('G', 4): br.n(2.0, 3.5, p, 86); st.n(2.0, 4, p, 66)
    for i, nm in enumerate(('G6', 'B6', 'D7', 'G7')): gl.n(2.2 + i * .25, 2, nm, 60)
    s.length = n
    return s


# ───────── Act One ─────────
def cue_fair(sec):
    """The Harvest Fair: an accordion polka in F with tuba oompah, tambourine and a fiddle answer; bunting and
    berry-ade."""
    bpm = 116; s = Song(bpm, swing=.06); n = bars_for(sec, bpm) * 4
    ac = s.track(P['accordion'], vol=76, rev=50, pan=40); tu = s.track(P['tuba'], vol=80, rev=30)
    fd = s.track(P['fiddle'], vol=66, rev=60, pan=84); dr = s.track(0, drum=True, vol=52, rev=30)
    pz = s.track(P['pizz'], vol=60, rev=40, pan=70)
    prog = [('F', 4), ('C7', 4), ('F', 4), ('Bb', 2), ('C7', 2), ('F', 4), ('Bb', 4), ('F', 2), ('C7', 2), ('F', 4)]
    bass(tu, prog, 0, n, 'oompah', octave=2, vel=76)
    for b0, c, d in expand(prog, n):
        for x in (1, 3):
            if x < d: [pz.n(b0 + x, .3, p, 54) for p in chord(c, 4)]
    grid(dr, 0, n, {'tamb': [1, 3]}, 50)
    A = 'C5:.5 A4:.5 C5:.5 F5:.5 E5:.5 D5:.5 C5:1 | Bb4:.5 C5:.5 D5:.5 E5:.5 G5:1 E5:1 | F5:.5 E5:.5 D5:.5 C5:.5 A4:.5 C5:.5 F5:1 | D5:.5 C5:.5 Bb4:.5 G4:.5 C5:2'
    B = 'A4:.5 C5:.5 F5:.5 A5:.5 G5:1 F5:1 | D5:.5 F5:.5 Bb5:.5 A5:.5 G5:2 | A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 E5:.5 | F5:3 R:1'
    b = 0; k = 0
    while b < n - 1:
        b = ac.mel(b, A if k % 2 == 0 else B, 64)
        if k % 2: fd.mel(b - 4, 'C6:1 A5:1 F5:2', 48)
        k += 1
    return s


def cue_pastor(sec):
    """Pastor Heron, "I'll pray while you dig. And dig while I pray.": a cheerful little hymn tune on a pump organ,
    a trowel-tapping woodblock, then Glam's flutter on a harp."""
    bpm = 96; s = Song(bpm); n = bars_for(sec, bpm) * 4
    og = s.track(P['organ'], vol=66, rev=85, pan=50); dr = s.track(0, drum=True, vol=50, rev=40)
    hp = s.track(P['harp'], vol=70, rev=85, pan=30); pz = s.track(P['pizz'], vol=62, rev=40, pan=70)
    prog = [('F', 2), ('Bb', 2), ('F', 2), ('C', 2), ('F', 2), ('Dm', 2), ('Gm', 1), ('C7', 1), ('F', 2)]
    pad(og, prog, 0, min(n, 16), octave=3, vel=44)
    og.mel(0, 'A4:1 A4:1 Bb4:1 C5:1 | C5:1 Bb4:1 A4:2 | A4:1 F4:1 G4:1 A4:1 | G4:2 F4:2', 50)
    grid(dr, 0, min(n, 16), {'wbhi': [1, 3]}, 44)
    if n > 16:
        arp(hp, [('F', 4), ('Bb', 4), ('C', 4), ('F', 4)], 16, n - 16, pat=(0, 1, 2, 4, 5, 4, 2, 1), sub=.5, octave=4, vel=50, span=2)
        bass(pz, [('F', 4), ('Bb', 4), ('C', 4), ('F', 4)], 16, n - 16, 'oompah', octave=2, vel=60)
    s.length = n
    return s


def cue_digging(sec):
    """The Great Little Oak Dig: a busy, happy montage in F at 126: marimba and xylophone, pizzicato bass,
    woodblocks on the shovel strokes, brass stabs, and a bright ding for SOLD OUT."""
    bpm = 126; s = Song(bpm); n = bars_for(sec, bpm) * 4
    mb = s.track(P['marimba'], vol=80, rev=40, pan=30); xy = s.track(P['xylo'], vol=70, rev=45, pan=84)
    pz = s.track(P['pizz'], vol=86, rev=35, pan=56); br = s.track(P['brass'], vol=66, rev=55)
    dr = s.track(0, drum=True, vol=58, rev=30); gl = s.track(P['glock'], vol=60, rev=80, pan=90)
    prog = [('F', 4), ('Bb', 4), ('C', 4), ('F', 4), ('Dm', 4), ('Bb', 4), ('C', 4), ('C7', 4)]
    arp(mb, prog, 0, n, pat=(0, 1, 2, 3), sub=.5, octave=4, vel=56, span=1)
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=76)
    grid(dr, 0, n, {'wbhi': [0, 2], 'wblo': [1.5, 3.5], 'shaker': [.5, 1.5, 2.5, 3.5]}, 50)
    X = 'F5:.5 G5:.5 A5:.5 C6:.5 A5:1 F5:1 | D5:.5 F5:.5 Bb5:1 A5:.5 G5:.5 F5:1 | E5:.5 F5:.5 G5:.5 A5:.5 Bb5:1 G5:1 | A5:2 R:2'
    b = 4; k = 0
    while b < n - 4:
        b = xy.mel(b, X, 56) if k % 2 == 0 else b + 16
        k += 1
    for x in range(0, n - 4, 8): [br.n(x + 3.5, .4, p, 56) for p in chord(prog[(x // 4) % len(prog)][0], 4)]
    gl.n(n - 4, 2, 'F6', 60); gl.n(n - 3.5, 2, 'A6', 56); gl.n(n - 3, 3, 'C7', 52)                  # SOLD OUT!
    s.length = n
    return s


def cue_sundown(sec):
    """The sun goes down on the search: slow strings in D minor warming to F, a lonely oboe; Sammy offers to breathe
    with her, and the chord opens."""
    bpm = 64; s = Song(bpm); n = bars_for(sec, bpm) * 4
    st = s.track(P['slowstr'], vol=64, rev=95); ob = s.track(P['oboe'], vol=64, rev=88, pan=70)
    hp = s.track(P['harp'], vol=56, rev=90, pan=30)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A', 4), ('F', 4), ('Bb', 4), ('F', 4)]
    pad(st, prog, 0, n, octave=3, vel=40)
    ob.mel(1, 'A4:2 G4:1 F4:1 | D4:3 R:1 | Bb4:2 A4:1 G4:1 | E4:3', 44)
    arp(hp, prog[4:], 16, max(0, n - 16), pat=(0, 1, 2, 4), sub=1, octave=3, vel=44, span=3)
    s.length = n
    return s


def cue_breathe(sec, flat_at):
    """A slow breath: the strings swell in (1.4 s) and settle out, a celesta note on each exhale; Sammy's "Close
    your eyes"; then a harp climbs and the chord brightens on "THE FLAT STONE!" (flat_at = seconds into the cue)."""
    s = Song(60); n = secs(sec, 60) + 1; F = round(flat_at * 2) / 2
    st = s.track(P['slowstr'], vol=62, rev=95); ce = s.track(P['celesta'], vol=50, rev=92, pan=80)
    hp = s.track(P['harp'], vol=72, rev=88, pan=36); gl = s.track(P['glock'], vol=54, rev=88, pan=90)
    for p in ('F3', 'C4', 'A4'): st.n(0, 1.5, p, 30); st.n(1.5, 1.5, p, 44)                       # in... out
    ce.n(1.8, 1.5, 'C6', 32)
    prog = [('F', 4), ('Dm', 4), ('Bb', 4), ('C', 4)]
    for b0, c, d in expand(prog, max(0, F - 3)):
        for p in voicing(c, midi('F3')): st.n(3 + b0, d * .98, p, 32)
    for j, p in enumerate(['C4', 'E4', 'G4', 'Bb4', 'C5', 'E5', 'G5', 'C6']): hp.n(F - 1 + j * .12, 2, p, 48 + j * 3)
    for p in voicing('F', midi('A3')) + [midi('F3')]: st.n(F, max(1, n - F), p, 46)
    gl.n(F, 2, 'A6', 48); gl.n(F + .3, 2, 'C7', 44)
    s.length = n
    return s


def cue_hops(sec, hop_at, plink_at):
    """The race to the flat stone (a pizzicato scurry), seven hops (one xylophone step up the F scale per hop, in
    time with the hop sounds: hop_at = seconds of the first hop, then every 0.4 s), the dig (woodblocks), the plink
    of two muddy coins (a glock), and a timpani roll that leaves a gap for HOORAY."""
    bpm = 150; b2s = 60 / bpm; s = Song(bpm); n = secs(sec, bpm)
    pz = s.track(P['pizz'], vol=80, rev=40, pan=44); xy = s.track(P['xylo'], vol=82, rev=50, pan=80)
    dr = s.track(0, drum=True, vol=58, rev=30); gl = s.track(P['glock'], vol=70, rev=85, pan=90)
    tm = s.track(P['timp'], vol=72, rev=45); st = s.track(P['tremolo'], vol=56, rev=80)
    H = hop_at / b2s; PL = plink_at / b2s
    for k in range(int(H * 2)): pz.n(k * .5, .3, ['F3', 'A3', 'C4', 'A3'][k % 4], 60)           # the race
    for k, nm in enumerate(('F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5')): xy.n(H + k, .4, nm, 64 + k * 3)
    x = H + 7.5
    while x < PL - .5: dr.n(x, .2, DR['wblo'], 50); x += 1.25                                     # digging
    for p in ('C4', 'G4'): st.n(H + 7, max(1, PL - H - 7), p, 34)
    gl.n(PL, 2, 'F6', 66); gl.n(PL + .5, 2, 'A6', 60)                                            # plink
    for k in range(int((n - PL - 1.5) * 4)): tm.n(PL + .5 + k * .25, .25, 'C2', 44 + k * 2)
    s.length = n
    return s


def cue_hooray(sec):
    """HOORAY!: a brass-and-glock burst on F, then a warm hush of strings and harp for "Look!"."""
    s = Song(100); n = secs(sec, 100) + 1
    br = s.track(P['brass'], vol=88, rev=65); gl = s.track(P['glock'], vol=66, rev=85, pan=88)
    dr = s.track(0, drum=True, vol=74, rev=50); st = s.track(P['slowstr'], vol=60, rev=92)
    hp = s.track(P['harp'], vol=64, rev=88, pan=36)
    for p in chord('F', 3) + chord('F', 4): br.n(0, 1.2, p, 84)
    dr.n(0, 2, DR['crash'], 86)
    for i, nm in enumerate(('C6', 'F6', 'A6', 'C7')): gl.n(.1 + i * .2, 1.5, nm, 58)
    for p in voicing('Bb', midi('D3')): st.n(1.5, max(1, n - 1.5), p, 30)
    arp(hp, [('Bb', 4), ('F', 4)], 2, max(1, n - 2), pat=(0, 1, 2, 4), sub=1, octave=4, vel=40, span=3)
    s.length = n
    return s


def cue_sprout(sec):
    """A sprouted acorn right beside two muddy coins: a celesta and harp, then a soft clarinet on "And my coins...
    didn't grow at all." (F to D minor, left open)."""
    s = Song(66); n = secs(sec, 66) + 1
    ce = s.track(P['celesta'], vol=56, rev=92, pan=80); hp = s.track(P['harp'], vol=62, rev=90, pan=36)
    cl = s.track(P['clarinet'], vol=62, rev=88, pan=60); st = s.track(P['slowstr'], vol=54, rev=95)
    ce.mel(0, 'C6:1 F6:1 G6:1 A6:2', 40)
    arp(hp, [('F', 3), ('Bb', 3)], 0, 6, pat=(0, 1, 2, 4), sub=1, octave=4, vel=40, span=3)
    cl.mel(4, 'A4:1 G4:1 F4:1 D4:3', 40)
    for p in ('D3', 'A3', 'F4'): st.n(4, max(1, n - 4), p, 28)
    s.length = n
    return s


def cue_bell(sec):
    """The town bell rings; Mayor Rutabaga's call: a pompous trombone-and-tuba fanfare in F with timpani, held
    under "The accounts! At the Old Oak! At sunset!"."""
    s = Song(92); n = secs(sec, 92) + 1
    tb = s.track(P['trombone'], vol=86, rev=70, pan=50); tu = s.track(P['tuba'], vol=80, rev=40)
    tm = s.track(P['timp'], vol=80, rev=50); st = s.track(P['strings'], vol=60, rev=85)
    tb.mel(1, 'C4:.75 C4:.25 F4:1 A4:1 | C5:3', 74)
    for p in ('F3', 'A3'): tb.n(1, 1.9, p, 56)
    tu.mel(1, 'F2:1 C2:1 F2:1 | F2:3', 70)
    tm.n(1, .5, 'F2', 70); tm.n(4, 2, 'F2', 82)
    for p in chord('F', 3): st.n(4, max(1, n - 4), p, 40)
    s.length = n
    return s


# ───────── Seed Lab ─────────
def cue_timelapse(sec):
    """Pot B's time-lapse: a harp and glockenspiel climb up the F major scale over ticking pizzicato, the seedling
    shooting up into a sunflower, and a bright chord on the seed counter."""
    s = Song(120); n = secs(sec, 120) + 1
    hp = s.track(P['harp'], vol=78, rev=80, pan=36); gl = s.track(P['glock'], vol=64, rev=80, pan=88)
    pz = s.track(P['pizz'], vol=64, rev=40, pan=60); st = s.track(P['strings'], vol=60, rev=85)
    up = [0, 2, 4, 5, 7, 9, 11]                                                                   # the F major scale
    for k in range(14): hp.n(k * .5, .6, midi('F3') + 12 * (k // 7) + up[k % 7], 50 + k * 2)
    for k in range(7): gl.n(1 + k * .5, .4, midi('F5') + up[k], 40 + k * 3)
    for k in range(int(n)): pz.n(k, .2, 'C4' if k % 2 else 'F4', 44)
    for p in chord('F', 4): st.n(6, max(1, n - 6), p, 48)
    gl.n(6, 2, 'F7', 56)
    s.length = n
    return s


def cue_gather(sec):
    """ "That's mine." / "Come, all of you": warm strings and a harp, F to D major, leading into the Ring Window."""
    s = Song(66); n = secs(sec, 66) + 1
    st = s.track(P['slowstr'], vol=64, rev=95); hp = s.track(P['harp'], vol=66, rev=90, pan=36)
    prog = [('Dm', 2), ('Bb', 2), ('G', 2), ('A', 2), ('D', 4)]
    pad(st, prog, 0, n, octave=3, vel=38)
    arp(hp, prog, 2, max(1, n - 2), pat=(0, 1, 2, 4), sub=1, octave=3, vel=44, span=3)
    s.length = n
    return s


# ───────── Ring Window ─────────
def cue_olives(sec):
    """The Mount of Olives: a nylon-guitar "oud" in D dorian over a drone, a frame drum (low tom), a modal flute;
    olive leaves and the city below."""
    bpm = 72; s = Song(bpm); n = bars_for(sec, bpm) * 4
    gt = s.track(P['nylon'], vol=80, rev=80, pan=40); fl = s.track(P['flute'], vol=62, rev=90, pan=80)
    st = s.track(P['slowstr'], vol=56, rev=95); dr = s.track(0, drum=True, vol=50, rev=70)
    for p in ('D3', 'A3'): st.n(0, n, p, 34)
    x = 0
    while x < n:
        for k, nm in enumerate(('D3', 'A3', 'D4', 'E4', 'F4', 'E4', 'D4', 'A3')): gt.n(x + k * .5, .8, nm, 44 + (6 if k == 0 else 0))
        dr.n(x, .3, DR['tomlo'], 46); dr.n(x + 1.5, .3, DR['tomlo'], 36); dr.n(x + 2, .3, DR['tomlo'], 40)
        x += 4
    fl.mel(4, 'A4:2 B4:1 C5:1 | D5:2 C5:1 A4:1 | G4:1 A4:1 B4:1 G4:1 | A4:4', 46)
    if n > 24: fl.mel(24, 'D5:2 E5:1 D5:1 | C5:1 A4:1 G4:2 | A4:4', 42)
    s.length = n
    return s


def cue_parable(sec):
    """Ink and parchment, the KJV reading: a quiet harp in F over soft strings, a far-road flute phrase; clear and
    simple so every word of Scripture reads."""
    bpm = 66; s = Song(bpm); n = bars_for(sec, bpm) * 4
    hp = s.track(P['harp'], vol=70, rev=88, pan=36); st = s.track(P['slowstr'], vol=58, rev=95)
    fl = s.track(P['flute'], vol=52, rev=92, pan=80)
    prog = [('F', 4), ('C', 4), ('Dm', 4), ('Bb', 4), ('F', 4), ('Gm', 4), ('C', 4), ('F', 4)]
    arp(hp, prog, 0, n, pat=(0, 1, 2, 4, 2, 1), sub=.667, octave=3, vel=44, span=3)
    pad(st, prog, 0, n, octave=3, vel=32)
    fl.mel(2, 'C5:2 D5:1 C5:1 | A4:4', 38)
    s.length = n
    return s


def cue_doubling(sec):
    """Five became ten, two became four: a glockenspiel and harp climb, each pair of notes doubling."""
    s = Song(96); n = secs(sec, 96) + 1
    gl = s.track(P['glock'], vol=70, rev=85, pan=88); hp = s.track(P['harp'], vol=74, rev=85, pan=36)
    st = s.track(P['strings'], vol=58, rev=88)
    for k, nm in enumerate(('F5', 'A5', 'C6', 'F6')): gl.n(k * .5, .5, nm, 50); gl.n(k * .5 + .25, .5, nm, 42)
    for j, p in enumerate(['F3', 'C4', 'F4', 'A4', 'C5', 'F5']): hp.n(2.5 + j * .1, 2, p, 56)
    for p in chord('F', 4): st.n(2.5, max(1, n - 2.5), p, 42)
    s.length = n
    return s


def cue_hidden(sec):
    """The one talent buried: a low bassoon and cello in D minor, earthy and closed in; a muffled low tom like a
    spade; it ends on an unresolved chord as Hazel's paws tighten on her coins."""
    bpm = 60; s = Song(bpm); n = secs(sec, bpm) + 1
    bn = s.track(P['bassoon'], vol=72, rev=75, pan=60); ce = s.track(P['cello'], vol=70, rev=85, pan=40)
    st = s.track(P['slowstr'], vol=52, rev=95); dr = s.track(0, drum=True, vol=44, rev=60)
    bn.mel(0, 'D3:1 C3:1 A2:2 | Bb2:1 A2:1 G2:2', 50)
    ce.mel(4, 'F3:2 E3:2 | D3:4', 44)
    for x in (4.3, 4.9): dr.n(x, .3, DR['tomlo'], 40)
    for p in ('D3', 'F3', 'A3'): st.n(0, 8, p, 28)
    for p in ('Bb2', 'D3', 'G3'): st.n(8, max(1, n - 8), p, 30)
    s.length = n
    return s


def cue_welldone(sec, words_at):
    """ "After a long time the lord... cometh": a far horn call; then, for "Well done, thou good and faithful
    servant", the anthem's own tune (songdefs _W1) on a warm horn over strings and harp, in F (words_at = seconds
    into the cue where r13 starts)."""
    bpm = 72; b2s = 60 / bpm; s = Song(bpm); n = bars_for(sec, bpm) * 4; Wd = round(words_at / b2s)
    hn = s.track(P['horn'], vol=76, rev=85, pan=60); st = s.track(P['slowstr'], vol=60, rev=95)
    hp = s.track(P['harp'], vol=62, rev=88, pan=36)
    hn.mel(1, 'C4:1 F4:1 C5:2', 48)                                                               # the far horn
    for p in ('F3', 'C4'): st.n(0, Wd, p, 30)
    prog = [('F', 4), ('Bb', 2), ('F', 2), ('C', 4), ('Bb', 2), ('Gm', 2), ('F', 4), ('Bb', 2), ('C7', 2), ('F', 4)]
    for b0, c, d in expand(prog, max(0, n - Wd)):
        for p in voicing(c, midi('F3')): st.n(Wd + b0, d * .98, p, 36)
    arp(hp, prog, Wd, max(0, n - Wd), pat=(0, 1, 2, 4), sub=1, octave=3, vel=40, span=3)
    tune(hn, SD._W1, Wd, 46, oct_shift=-1)
    tune(hn, SD._F1[:7], Wd + 12, 42, oct_shift=-1)
    s.length = n
    return s


def cue_afraid(sec):
    """ "I knew thee that thou art an hard man... and I was afraid": dark tremolo strings, a low clarinet, a cold
    harmonic shift (D minor, B-flat minor colour), and the master's answer in low strings."""
    bpm = 60; s = Song(bpm); n = bars_for(sec, bpm) * 4
    tr_ = s.track(P['tremolo'], vol=62, rev=88); cl = s.track(P['clarinet'], vol=62, rev=85, pan=60)
    ce = s.track(P['cello'], vol=64, rev=88, pan=40); tm = s.track(P['timp'], vol=56, rev=60)
    prog = [('Dm', 4), ('Bbm', 4), ('Dm', 4), ('A', 4), ('Gm', 4), ('Dm', 4), ('Bb', 4), ('A', 4)]
    for b0, c, d in expand(prog, n):
        for p in voicing(c, midi('D3')): tr_.n(b0, d * .98, p, 30)
    cl.mel(2, 'A3:2 Bb3:1 A3:1 | F3:4', 40)
    ce.mel(16, 'D3:2 C3:2 | Bb2:2 A2:2', 40)
    tm.n(12, 1, 'A1', 40)
    s.length = n
    return s


def cue_darkness(sec):
    """The talent lifts away to join the ten (a glock note), then outer darkness: low strings sink, one step at a
    time, to almost nothing as the ink fades."""
    bpm = 56; s = Song(bpm); n = secs(sec, bpm) + 1
    gl = s.track(P['glock'], vol=56, rev=90, pan=88); st = s.track(P['slowstr'], vol=60, rev=95)
    cb = s.track(P['cello'], vol=60, rev=90)
    gl.n(.5, 2, 'A6', 40)
    for p in ('D3', 'F3', 'A3'): st.n(0, 6, p, 32)
    cb.mel(6, 'A2:2 G2:2 | F2:2 E2:2 | D2:4', 36)
    for p in ('D3', 'A3'): st.n(6, max(1, n - 6), p, 22)
    s.length = n
    return s


def cue_goodmaster(sec):
    """ "Not hard. Good. Trustworthy. Joyful.": warm strings in F and the anthem's tune on an oboe ("Enter thou
    into the joy of thy lord"), harp rolling; bright on "Come and celebrate with me!"."""
    bpm = 70; s = Song(bpm); n = bars_for(sec, bpm) * 4
    st = s.track(P['slowstr'], vol=64, rev=95); ob = s.track(P['oboe'], vol=62, rev=88, pan=70)
    hp = s.track(P['harp'], vol=64, rev=88, pan=36); gl = s.track(P['glock'], vol=50, rev=90, pan=90)
    prog = [('F', 4), ('Bb', 4), ('Dm', 4), ('C', 4), ('F', 2), ('Am', 2), ('Bb', 4), ('C', 2), ('C7', 2), ('F', 4)]
    pad(st, prog, 0, n, octave=3, vel=38)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 4, 2, 1), sub=.667, octave=3, vel=42, span=3)
    tune(ob, SD._J1, 8, 42)
    if n > 24: tune(ob, SD._W1, 24, 40)
    gl.n(n - 6, 2, 'C7', 40)
    s.length = n
    return s


def cue_virtue(sec):
    """Virtue Spotlight: FAITHFULNESS. A glockenspiel arpeggio up the F chord, a rolled harp, a warm string chord."""
    s = Song(100); n = secs(sec, 100) + 2
    gl = s.track(P['glock'], vol=74, rev=85, pan=88); hp = s.track(P['harp'], vol=78, rev=85, pan=36)
    st = s.track(P['strings'], vol=66, rev=88); dr = s.track(0, drum=True, vol=52, rev=60)
    for i, nm in enumerate(('F5', 'A5', 'C6', 'F6')): gl.n(i * .25, 1.5, nm, 62)
    for j, p in enumerate(['F2', 'C3', 'F3', 'A3', 'C4', 'F4', 'A4', 'C5']): hp.n(j * .08, 3, p, 64 - j)
    for p in chord('F', 3) + chord('F', 4): st.n(0, 3.5, p, 54)
    dr.n(0, 2, DR['tri'], 50)
    s.length = n
    return s


def cue_ringclose(sec):
    """The Ring Window closes: a soft harp falls, the strings settle on F."""
    s = Song(72); n = secs(sec, 72) + 1
    hp = s.track(P['harp'], vol=70, rev=90, pan=36); st = s.track(P['slowstr'], vol=56, rev=95)
    for j, p in enumerate(['C6', 'A5', 'F5', 'C5', 'A4', 'F4', 'C4', 'F3']): hp.n(j * .15, 2.5, p, 50 - j)
    for p in chord('F', 3): st.n(0, max(1, n), p, 34)
    s.length = n
    return s


# ───────── Act Two ─────────
def cue_accounts(sec):
    """Dusk at the Old Oak, the accounts begin: a nylon guitar picking in F, soft strings, a far flute."""
    bpm = 80; s = Song(bpm); n = bars_for(sec, bpm) * 4
    gt = s.track(P['nylon'], vol=82, rev=72, pan=44); st = s.track(P['slowstr'], vol=54, rev=92)
    fl = s.track(P['flute'], vol=50, rev=90, pan=80)
    prog = [('F', 4), ('Dm', 4), ('Bb', 4), ('C', 4)]
    arp(gt, prog, 0, n, pat=(0, 2, 1, 2, 3, 2, 1, 2), sub=.5, octave=3, vel=52, span=2)
    pad(st, prog, 0, n, octave=3, vel=32)
    fl.mel(2, 'C5:2 A4:1 F4:1 | G4:4', 38)
    s.length = n
    return s


def cue_ten(sec):
    """Ten coins on the root: a glockenspiel-and-pizzicato burst, then "Well done, good and faithful steward" with
    the horn's "Well done" (the anthem's opening), and a cheeky bassoon for "I didn't even cry. Much."."""
    bpm = 96; s = Song(bpm); n = secs(sec, bpm) + 1
    gl = s.track(P['glock'], vol=66, rev=85, pan=88); pz = s.track(P['pizz'], vol=74, rev=40, pan=50)
    hn = s.track(P['horn'], vol=70, rev=85, pan=60); st = s.track(P['slowstr'], vol=56, rev=92)
    bn = s.track(P['bassoon'], vol=64, rev=70, pan=70)
    for k, nm in enumerate(('F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6', 'A6', 'C7', 'F7')): gl.n(k * .25, .4, nm, 46 + k)
    for k, nm in enumerate(('F3', 'C4', 'F4', 'A4')): pz.n(k * .5, .3, nm, 60)
    tune(hn, SD._W1[:2], 6, 48, oct_shift=-1)
    for p in chord('F', 3): st.n(6, 6, p, 34)
    bn.mel(max(8, n - 5), 'C3:.5 D3:.5 E3:.5 F3:1.5', 48)
    s.length = n
    return s


def cue_sammyacct(sec):
    """Sammy's one coin: a playful marimba and flute in F, pizzicato on the "Twice.", warming for "I learned to
    sing"; it stays gentle for "The same words? With only one coin?"."""
    bpm = 92; s = Song(bpm); n = bars_for(sec, bpm) * 4
    mb = s.track(P['marimba'], vol=70, rev=50, pan=36); fl = s.track(P['flute'], vol=56, rev=85, pan=80)
    pz = s.track(P['pizz'], vol=66, rev=40, pan=60); st = s.track(P['slowstr'], vol=50, rev=92)
    prog = [('F', 4), ('Bb', 4), ('F', 4), ('C', 4), ('Dm', 4), ('Bb', 4), ('C', 4), ('F', 4)]
    arp(mb, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=46, span=1)
    bass(pz, prog, 0, n, 'root5', octave=2, vel=56)
    pad(st, prog, 16, max(0, n - 16), octave=3, vel=30)
    b = 4
    while b < n - 8: b = fl.mel(b, 'A4:1 C5:1 F5:1.5 E5:.5 | D5:1 C5:1 A4:2 | Bb4:1 A4:1 G4:1 E4:1 | F4:4', 44) + 8
    s.length = n
    return s


def cue_grace(sec):
    """The strings come in when Grandpa speaks (b20): a cello and warm strings in F, slowly opening; "Am I a hard
    man?"; "perfect love casteth out fear" on a B-flat chord; a harp as he folds her paws around the coins."""
    bpm = 60; s = Song(bpm); n = bars_for(sec, bpm) * 4
    st = s.track(P['slowstr'], vol=62, rev=95); ce = s.track(P['cello'], vol=66, rev=90, pan=40)
    hp = s.track(P['harp'], vol=58, rev=90, pan=30); hn = s.track(P['horn'], vol=56, rev=90, pan=64)
    prog = [('F', 4), ('Am', 4), ('Bb', 4), ('F', 4), ('Dm', 4), ('Bb', 4), ('Gm', 4), ('C', 4)]
    for b0, c, d in expand(prog, n):
        v = 24 + min(14, int(b0 / 2))
        for p in voicing(c, midi('F3')): st.n(b0, d * .98, p, v)
    ce.mel(4, 'A3:2 G3:1 F3:1 | D3:4 | F3:2 E3:1 D3:1 | C3:4', 42)
    if n > 20: arp(hp, prog, 20, n - 20, pat=(0, 1, 2, 4), sub=1, octave=3, vel=36, span=3)
    if n > 24: hn.mel(24, 'C4:2 D4:1 F4:1 | F4:4', 36)
    s.length = n
    return s


def cue_plant(sec):
    """Planting: Hazel tosses seeds in a wide ring; a quick, joyful pizzicato, flute and glock in F."""
    bpm = 120; s = Song(bpm); n = bars_for(sec, bpm) * 4
    pz = s.track(P['pizz'], vol=76, rev=40, pan=50); fl = s.track(P['flute'], vol=62, rev=80, pan=80)
    gl = s.track(P['glock'], vol=58, rev=85, pan=90); st = s.track(P['strings'], vol=54, rev=88)
    prog = [('F', 4), ('Bb', 4), ('C', 4), ('F', 4)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=62)
    arp(pz, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=44, span=1)
    fl.mel(0, 'C5:.5 D5:.5 F5:1 A5:1 G5:1 | F5:.5 G5:.5 A5:.5 Bb5:.5 C6:2 | A5:.5 G5:.5 F5:.5 E5:.5 D5:1 E5:1 | F5:4', 52)
    for x in (1.5, 5.5, 9.5): gl.n(x, .5, 'A6', 34)
    pad(st, prog, 0, n, octave=3, vel=32)
    s.length = n
    return s


# ───────── memory-verse song ─────────
def cue_gospel(sec):
    """The Matthew 25:21 anthem (4/4, 96 BPM; the voices are built by songs.py from songdefs.py), as a gospel choir
    with the whole town: two bars of drawbar organ, piano and handclaps; the first verse in F with the organ
    holding the chords, the piano comping on the off-beats, a bass walking root to fifth, kick on 1 and 3 and
    claps on 2 and 4; the tune doubled softly on the vibraphone an octave up so the melody is always clear and in
    tune; a bar of D7 lift (an organ climb, a drum fill, a cymbal) up a whole step to G, where soft choir 'oohs',
    a tambourine and strings join; a plagal tag (C to G) with everyone holding."""
    s = Song(SD.SONG_BPM); n = SD.SONG_LEN_BEATS; O = SD.OFF; L = SD.LIFT; V2 = SD.V2; END = SD.SONG_END
    og = s.track(HAMMOND, vol=74, rev=60, pan=50); pn = s.track(P['piano'], vol=84, rev=45, pan=40)
    bs = s.track(P['fbass'], vol=90, rev=20); dr = s.track(0, drum=True, vol=70, rev=35)
    oo = s.track(P['choir'], vol=56, rev=92, cho=40, pan=64); st = s.track(P['strings'], vol=58, rev=90, pan=78)
    vb = s.track(P['vibes'], vol=66, rev=70, pan=84); br = s.track(P['brass'], vol=60, rev=65, pan=70)
    spans = list(expand(SD.SONG_CHORDS, n))
    for b0, c, d in spans:
        top = b0 >= V2 or (L <= b0 < V2)
        lo = midi('G3') if top else midi('F3')
        for p in voicing(c, lo): og.n(b0, d * .97, p, 50 if b0 >= O else 44)                    # organ holds the chord
        for x in [q + .5 for q in range(int(d))] if b0 >= O else [1, 3]:                          # piano off-beat comping
            if x < d: [pn.n(b0 + x, .35, p, 48) for p in voicing(c, midi('C4'))]
        r = root(c, 'E2')
        if b0 >= O:                                                                                # bass: root, fifth
            bs.n(b0, .9, r, 74)
            if d >= 2: bs.n(b0 + (2 if d >= 4 else 1), .9, r + 7 if r + 7 <= midi('D3') else r - 5, 64)
            if d >= 4: bs.n(b0 + 3.5, .4, r + 2, 52)                                          # a walk-up
    # handclaps on 2 and 4 from the start; kick on 1 and 3 from the first sung bar; tambourine after the lift
    grid(dr, 0, END, {'clap': [1, 3]}, 70)
    grid(dr, O, END - O, {'kick': [0, 2]}, 62)
    grid(dr, V2, END - V2, {'tamb': [.5, 1.5, 2.5, 3.5]}, 46)
    # the tune, softly, on the vibes an octave up (and Hazel's harmony is left to her)
    for line in SD.SONG:
        tune(vb, line[2], line[1], 36, oct_shift=1, legato=.85)
    # the lift: D7 organ climb, a tom fill, a crash on the new key
    for k, nm in enumerate(('A3', 'C4', 'D4', 'F#4', 'A4', 'C5', 'D5', 'F#5')): og.n(L + k * .5, .5, nm, 54 + k * 2)
    for k in range(8): dr.n(L + 2 + k * .25, .2, DR['tomhi'] if k < 4 else DR['tomlo'], 56 + k * 3)
    dr.n(V2, 2, DR['crash'], 84)
    for p in chord('D7', 3): br.n(L, 3.5, p, 50)
    # after the lift: choir oohs and strings bloom under the G verse
    for b0, c, d in spans:
        if V2 <= b0 < END:
            for p in voicing(c, midi('B3')): oo.n(b0, d * .98, p, 36)
            for p in voicing(c, midi('D4')): st.n(b0, d * .98, p, 32)
    # brass punches on the big line ends in G
    for x in (V2 + 10, V2 + 22): [br.n(x, 1.5, p, 52) for p in chord('G' if x == V2 + 10 else 'D', 3)]
    # tag: C then G, everyone holds; organ swell, crash, a piano roll up
    for p in voicing('C', midi('G3')): og.n(END, 2, p, 56); oo.n(END, 2, p, 40)
    for p in voicing('G', midi('G3')) + [midi('G4'), midi('B4')]: og.n(END + 2, 4, p, 60); oo.n(END + 2, 4, p, 42)
    for p in chord('G', 3) + chord('G', 4): st.n(END + 2, 4, p, 46); br.n(END + 2, 3, p, 50)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5']): pn.n(END + 2 + j * .08, 3.5, p, 54 - j)
    bs.n(END, 1.8, 'C2', 70); bs.n(END + 2, 4, 'G1', 74)
    dr.n(END + 2, 3, DR['crash'], 80)
    s.length = n
    return s


# ───────── ending ─────────
def cue_seasons(sec):
    """The seasons turn: snow (celesta twinkles), spring (flute and harp), summer (a sparkle), joyful in F."""
    bpm = 104; s = Song(bpm); n = secs(sec, bpm) + 1
    ce = s.track(P['celesta'], vol=62, rev=90, pan=80); fl = s.track(P['flute'], vol=64, rev=85, pan=70)
    hp = s.track(P['harp'], vol=70, rev=85, pan=36); st = s.track(P['strings'], vol=58, rev=88)
    gl = s.track(P['glock'], vol=58, rev=88, pan=90)
    prog = [('F', 4), ('Bb', 4), ('C', 4), ('F', 4)]
    ce.mel(0, 'C6:.5 A5:.5 F5:.5 A5:.5 C6:1 F6:1', 46)
    arp(hp, prog, 4, max(0, n - 4), pat=(0, 1, 2, 4), sub=.5, octave=4, vel=48, span=2)
    fl.mel(5, 'A5:1 G5:.5 F5:.5 C6:2 | Bb5:1 A5:.5 G5:.5 A5:2', 50)
    pad(st, prog, 0, n, octave=3, vel=34)
    gl.n(n - 3, 2, 'C7', 46)
    s.length = n
    return s


def cue_flood(sec):
    """The flood: low strings rise by half steps over a growing timpani roll, darker and louder, and stop dead on
    the CRACK (the cue ends there)."""
    bpm = 90; s = Song(bpm); n = secs(sec, bpm)
    tr_ = s.track(P['tremolo'], vol=80, rev=70); tm = s.track(P['timp'], vol=88, rev=45)
    cb = s.track(P['cello'], vol=80, rev=70); br = s.track(P['trombone'], vol=70, rev=60)
    steps = ['D2', 'D#2', 'E2', 'F2', 'F#2', 'G2', 'G#2', 'A2']
    for k in range(n):
        p = midi(steps[min(len(steps) - 1, k * len(steps) // max(1, n))])
        tr_.n(k, 1, p + 12, 40 + int(40 * k / max(1, n))); tr_.n(k, 1, p + 19, 34 + int(36 * k / max(1, n)))
        cb.n(k, 1, p, 44 + int(36 * k / max(1, n)))
    for k in range(int(n * 4)): tm.n(k * .25, .25, 'D2' if k < n * 2 else 'A1', 30 + int(70 * k / (n * 4)))
    for p in ('D3', 'G#3'): br.n(max(0, n - 3), 3, p, 60)
    s.length = n
    return s


def cue_nextseason(sec):
    """NEXT SEASON: WORK IS WORSHIP: a bright horn call up the G chord, glockenspiel and a warm string chord."""
    s = Song(100); n = secs(sec, 100) + 1
    hn = s.track(P['horn'], vol=84, rev=80, pan=56); gl = s.track(P['glock'], vol=64, rev=85, pan=88)
    st = s.track(P['strings'], vol=64, rev=88); tm = s.track(P['timp'], vol=70, rev=50)
    hn.mel(0, 'D4:.5 G4:.5 B4:1 D5:2', 66)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(1 + i * .25, 1.5, nm, 56)
    for p in chord('G', 3) + chord('G', 4): st.n(1, max(1, n - 1), p, 48)
    tm.n(1, 1, 'G2', 66)
    s.length = n
    return s


def cue_teaser(sec, marks):
    """NEXT TIME bed for Episode 11, "Work Was God's Idea" (Season 2 premiere); marks = seconds into the cue where
    Sammy's voice-over (n01), Felix's line (n02), Sammy's question (n03) and the title (n04) start. A banner
    glissando; hammering woodblocks and a busy pizzicato in G (a bridge to build, a muddy mop); a lazy, swung
    clarinet slide for Felix's "Why WORK... when you can WIN?"; a rising pizzicato lift under "Is work a curse...
    or a gift?"; a warm G major chord with a harp sweep and glockenspiel when the title appears."""
    bpm = 112; b2s = 60 / bpm
    s = Song(bpm); n = secs(sec, bpm) + 2
    V, F, Q, T = (round(marks[k] / b2s * 2) / 2 for k in ('n01', 'n02', 'n03', 'n04'))
    pz = s.track(P['pizz'], vol=84, rev=45, pan=50); cl = s.track(P['clarinet'], vol=70, rev=70, pan=34)
    gl = s.track(P['glock'], vol=60, rev=70, pan=84); st = s.track(P['slowstr'], vol=66, rev=90)
    hp = s.track(P['harp'], vol=80, rev=85, pan=40); dr = s.track(0, drum=True, vol=56, rev=40)
    for i, nm in enumerate(('G5', 'B5', 'D6', 'G6')): gl.n(i * .35, 1.4, nm, 68)              # the banner
    b = max(1, V)
    while b < F - .5:                                                                          # a bridge to build
        for k, nm in enumerate(('G3', 'D4', 'B3', 'D4')):
            if b + k * .5 < F - .5: pz.n(b + k * .5, .3, nm, 62 + (8 if k == 0 else 0))
        dr.n(b, .2, DR['wbhi'], 50); dr.n(b + 1, .2, DR['wblo'], 46)
        b += 2
    for p in ('G3', 'D4'): st.n(V, max(1, F - V), p, 34)
    cl.mel(F, 'D4:.75 E4:.25 G4:1.5 Bb4:.5 A4:1', 56)                                         # Felix lounging
    dr.n(F + .5, .3, DR['ride'], 34); dr.n(F + 1.5, .3, DR['ride'], 30)
    for k, nm in enumerate(('G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4')):                     # the lift
        if Q + k * .5 < T - .2: pz.n(Q + k * .5, .3, nm, 56 + k * 4)
    for p in (midi('C4'), midi('E4'), midi('A4')): st.n(Q, max(1, T - Q), p, 40)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5']): hp.n(T + j * .08, 4, p, 72 - j * 2)
    for i, nm in enumerate(('D6', 'G6', 'B6', 'D7')): gl.n(T + .25 + i * .25, 2, nm, 62)
    for p in chord('G', 3) + chord('G', 4): st.n(T, 4.5, p, 60)
    dr.n(T, 2, DR['tri'], 54)
    s.length = n
    return s


def cue_finale(sec):
    """The end card, a warm season close: the series theme fully orchestral in G. A horn pickup, then strings,
    flute and horns sing the theme's cadence (G B D G | F# E D B | C B A F# | G) over harp and timpani, and a big G
    chord held with a cymbal, a harp sweep and glockenspiel as SEASON 1 · THE END fades to the logo."""
    bpm = 88; s = Song(bpm); n = secs(sec, bpm)
    st = s.track(P['strings'], vol=80, rev=88); hn = s.track(P['horn'], vol=78, rev=85, pan=60)
    fl = s.track(P['flute'], vol=74, rev=85, pan=80); hp = s.track(P['harp'], vol=76, rev=85, pan=36)
    tm = s.track(P['timp'], vol=80, rev=50); gl = s.track(P['glock'], vol=60, rev=88, pan=90)
    bs = s.track(P['cello'], vol=80, rev=80, pan=44); dr = s.track(0, drum=True, vol=66, rev=60)
    hn.mel(0, 'D4:1 G4:1 B4:2', 60)                                                              # pickup bar
    for p in ('G3', 'D4'): st.n(0, 4, p, 44)
    prog = [('G', 4), ('D', 2), ('Em', 2), ('C', 2), ('D', 2), ('G', 4)]
    for b0, c, d in expand(prog, 16):
        for p in voicing(c, midi('G3')): st.n(4 + b0, d * .98, p, 54)
        bs.n(4 + b0, d * .95, root(c, 'C2') + 12 if root(c, 'C2') < midi('G2') else root(c, 'C2'), 60)
    arp(hp, prog, 4, 12, pat=(0, 1, 2, 4, 5, 4, 2, 1), sub=.5, octave=3, vel=52, span=2)
    THEME = 'G4:1 B4:1 D5:1 G5:1 | F#5:1 E5:1 D5:1 B4:1 | C5:1 B4:1 A4:1 F#4:1 | G4:4'
    fl.mel(4, THEME, 66, oct_shift=1); st.mel(4, THEME, 60); hn.mel(4, THEME, 52, oct_shift=-1)
    for k in range(12): tm.n(14.5 + k * .125, .12, 'D2', 50 + k * 4)
    tm.n(16, 3, 'G2', 92); dr.n(16, 4, DR['crash'], 90)
    for p in chord('G', 3) + chord('G', 4) + [midi('D5'), midi('G5')]: st.n(16, max(2, n - 16), p, 62)
    for p in chord('G', 3): hn.n(16, max(2, n - 16), p, 56)
    bs.n(16, max(2, n - 16), 'G2', 66)
    for j, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5']): hp.n(16 + j * .1, 4, p, 66 - j * 2)
    for i, nm in enumerate(('G6', 'B6', 'D7', 'G7')): gl.n(16.3 + i * .3, 3, nm, 54 - i * 3)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    T0 = S('e07')

    def W(k, word):
        """when `word` is spoken in beat k (falls back to the beat's start)"""
        for ws in tl['words'].get(k, {}).values():
            for w, a, _ in ws:
                if word in w.lower(): return S(k) + a
        return S(k)
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck); cues butt against each other, none overlap
    return [
        ('uncertain', cue_uncertain, 0.0, S('c05'), -16, 0, .6, True),
        ('confess', cue_confess, S('c05'), S('c06'), -20, .6, .3, True),
        ('rally', cue_rally, S('c06'), S('c12'), -17, .1, .4, True),
        ('sunsethook', cue_sunsethook, S('c12'), S('t00'), -14, 0, .1, False),
        ('title', cue_title, S('t00'), S('t01') + .2, -9, 0, .3, False),
        ('flourish', cue_flourish, S('t01') + .2, S('a00'), -11, 0, .8, False),
        ('fair', cue_fair, S('a00'), S('a07'), -19, .3, .4, True),
        ('felix', cue_fenton, S('a07'), S('a10'), -17, .2, .4, True),
        ('pastor', cue_pastor, S('a10'), S('a13'), -19, .3, .3, True),
        ('digging', cue_digging, S('a13'), S('a18'), -15, .1, .6, True),
        ('sundown', cue_sundown, S('a18'), S('a22'), -19, .8, .4, True),
        ('breathe', lambda sec: cue_breathe(sec, W('a24', 'stone') - S('a22')), S('a22'), S('a25'), -19, .3, .3, True),
        ('hops', lambda sec: cue_hops(sec, S('a26') + .2 - S('a25'), S('a27') + 1.4 - S('a25')), S('a25'), S('a28'),
         -15, 0, .1, False),
        ('hooray', cue_hooray, S('a28'), S('a30'), -15, 0, .5, True),
        ('sprout', cue_sprout, S('a30'), S('a32'), -18, .3, .4, True),
        ('bell', cue_bell, S('a32'), S('s00'), -16, .1, .4, True),
        ('lab', cue_lab, S('s00'), S('s09'), -23, .3, .4, True),
        ('timelapse', cue_timelapse, S('s09'), S('s10'), -15, 0, .4, False),
        ('lab2', cue_lab, S('s10'), S('s17'), -24, .3, .8, True),
        ('gather', cue_gather, S('s17'), S('r00'), -20, .5, .4, True),
        ('wonder', cue_wonder, S('r00'), S('r02'), -17, .6, .8, True),
        ('olives', cue_olives, S('r02'), S('r04'), -19, .8, .8, True),
        ('parable', cue_parable, S('r04'), S('r08'), -20, .6, .4, True),
        ('doubling', cue_doubling, S('r08'), S('r09'), -16, 0, .4, True),
        ('hidden', cue_hidden, S('r09'), S('r12'), -19, .3, .6, True),
        ('welldone', lambda sec: cue_welldone(sec, W('r13', 'well') - S('r12')), S('r12'), S('r17'), -19, .5, .6, True),
        ('afraid', cue_afraid, S('r17'), S('r20'), -19, .6, .5, True),
        ('darkness', cue_darkness, S('r20'), S('r23'), -19, .2, 1.0, True),
        ('goodmaster', cue_goodmaster, S('r23'), S('r26'), -19, 1.0, .4, True),
        ('virtue', cue_virtue, S('r26'), S('r27'), -14, 0, .4, False),
        ('ringclose', cue_ringclose, S('r27'), S('b00'), -19, .2, .8, True),
        ('accounts', cue_accounts, S('b00'), S('b03'), -21, .8, .4, True),
        ('ten', cue_ten, S('b03'), S('b07'), -17, 0, .4, True),
        ('sammyacct', cue_sammyacct, S('b07'), S('b13'), -21, .3, .4, True),
        ('felix2', lambda sec: cue_fenton(sec, soft=True), S('b13'), S('b15') + 1.6, -20, .2, 1.6, True),
        ('grace', cue_grace, S('b20') + .3, S('b26'), -20, 2.0, .4, True),
        ('plant', cue_plant, S('b26'), S('b28'), -16, .1, .8, True),
        ('prayer', cue_prayer, S('b28'), S('o00'), -24, 1.2, 1.0, True),
        ('owl', cue_owl, S('o00'), S('o11'), -24, .5, 1.2, True),
        ('sprouts', cue_musicbox, S('o11'), S('k00'), -23, .8, .8, True),
        ('challenge', cue_challenge, S('k00'), S('q00'), -17, 0, 1.0, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.0, True),
        ('gospel', cue_gospel, S('m00'), E('m00'), -11, 0, 1.0, False),
        ('seasons', cue_seasons, S('e00'), S('e01'), -17, .4, .4, True),
        ('flood', cue_flood, S('e01'), S('e02') + 4.6, -15, .3, .04, True),
        ('question', cue_question, E('e04') - .1, S('e06'), -15, 0, .4, True),
        ('nextseason', cue_nextseason, S('e06'), T0, -14, 0, .2, False),
        ('teaser', lambda sec: cue_teaser(sec, {k: S(k) - T0 for k in ('n01', 'n02', 'n03', 'n04')}), T0, E('n04'),
         -14, 0, .6, True),
        ('grownups', cue_grownups, S('e08'), S('z00'), -22, .6, .6, True),
        ('finale', cue_finale, S('z00'), tl['total'], -14, .2, 1.5, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(uncertain=-30, confess=-32, rally=-29, sunsethook=-26, title=-25.5, flourish=-24, fair=-31,
                felix=-29, pastor=-31, digging=-28.5, sundown=-31, breathe=-31, hops=-28, hooray=-28, sprout=-31,
                bell=-28, lab=-32, timelapse=-27, lab2=-33, gather=-31, wonder=-30, olives=-31, parable=-32,
                doubling=-28, hidden=-31, welldone=-31, afraid=-31, darkness=-32, goodmaster=-31, virtue=-26,
                ringclose=-31, accounts=-32, ten=-29, sammyacct=-32, felix2=-30, grace=-31, plant=-28, prayer=-34,
                owl=-33, sprouts=-32, challenge=-29, recap=-31, gospel=-25, seasons=-28, flood=-26, question=-26,
                nextseason=-25, teaser=-26, grownups=-33, finale=-23)
SONG_AT = dict(title='t00', song='m00')
SONG_LUFS = dict(title=-19.5, song=-19.5)
SONG_WET = dict(title=.16, song=.22)
# sfx files are peak-normalized; these levels bring each to roughly -32 (ambiences) .. -24 LUFS (accents)
SFX_DB = dict(e10_bees=-16, e10_beetle=-6, e10_bookclose=-6, e10_breath_in=-14, e10_breath_out=-13, e10_bridge_creak=-5,
              e10_bridge_groan=-3, e10_cheer=-15, e10_chuckle=-12, e10_coin_soil=-7, e10_counter=-9, e10_creak=-7,
              e10_creek=-14, e10_dig=-11, e10_drizzle=-17, e10_evening=-15, e10_fair=-19, e10_grow=-12, e10_hat=-9,
              e10_hop=-12, e10_inkfade=-13, e10_lightdoor=-11, e10_longbreath=-11, e10_mist=-16, e10_munch=-5,
              e10_olives=-17, e10_parchment=-10, e10_partyhorn=-13, e10_plink=-11, e10_pot_tap=-8, e10_pot_tip=-8,
              e10_pots=-7, e10_pour=-11, e10_quickbreath=-10, e10_quill=-11, e10_rain=-14, e10_road=-14,
              e10_sandwich=-8, e10_scale=-10, e10_seedpacket=-6, e10_seeds=-4, e10_shovel=-8, e10_snap=-9,
              e10_sniff=-12, e10_snow=-16, e10_soil=-8, e10_sparkle_coins=-13, e10_splash=-5, e10_spring=-17,
              e10_thunder=-2, e10_townbell=-9, e10_trowel=-14,
              clack=-13, badge=-14, correct=-16, acorn_pop=-15, crickets=-21, flip=-12, pop=-14, ting=-15, clink=-13,
              clinks2=-13, clinks5=-13, march=-17, plop=-12, sign_flip=-13, tap_pencil=-16, whistle=-14,
              basket_drop=-12, crack=-6)
