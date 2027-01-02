"""Original score for EP005 "Scarcity: Why We Can't Have Everything", composed in code and rendered by lib/music.py
(FluidSynth, FluidR3 GM). Shared cues come from lib/music.py (the series sound: title, morning, lab, wonder,
verses, heart, prayer, owl, music box, challenge, recap, shop, magpies, question, grown-ups, Felix's clarinet);
the new ones are written for this story. Hazel's worry lives in A minor; the comfort (the barrel that never runs
dry, the verse) answers in F and D major; the memory-verse march is in C, and the episode ends unresolved,
because the coins are still somewhere under the willow.

Fun pass (January 2027): the cold open is now the shock open (Sammy planted in a flowerpot) with a shared tiptoe, a
comic "dun-dun-DUNNN" for the VANISHER and the shared detective pizzicato (cue_mystery); the Act One set-piece gets
a balloon waltz with the pops played on the frame; both joyful-laughter moments get the shared folk trot (cue_joy);
the hat chase gets the shared banjo chase, Felix's "WIND-PROOF!" his bouncy pitch (cue_pitch), and his getaway the
shared oompah exit. Music drops out for the comic silences: Grandpa's "Or a funny wind", the flump before "Okay.
New plan.", the heap before "The Vanisher... is the WIND?!", Benny's "...by the WEATHER", the leaf on Benny's nose,
and the long smile before Grandpa's late "Ho. Ho. Ho.".

  vanisher    "It's a... VANISHER!": a comic dun-dun-DUNNN (tuba, bassoon, timpani, tremolo), soft again at the
              next morning's breeze ("Hold on to something!")
  float       the worry bubbles lift them: a rising celesta-and-flute balloon waltz; then each pop on a pizzicato
              (synced to the sfx) and a tuba flump for the landing
  twinkle     the tag's button: Grandpa catches the leaf in his saucer (a harp flick and two celesta notes in G)
  burial      the willow at dusk: hushed pizzicato tiptoe, a low clarinet, a harp, a celesta glint (A minor);
              also under Hazel's private "...Underground." (hush)
  foxbucks    "Fox Bucks?": Felix's clarinet motif and a shiver of tremolo strings (Sammy shudders)
  spiral      the panic spiral: a pizzicato ostinato that speeds up and climbs a semitone at a time, then drops
              to one low note for "...never enough?"
  freeze      she freezes, eyes wide: a glockenspiel ping and a thin high tremolo that hangs
  bag         breathing into the paper bag: bassoon slides up (in) and down (out), twice
  slowrise    Grandpa rises... very... slowly: a patient clock, a bassoon climbing one note per creak, then off
              they go with a walking pizzicato
  countout    ten acorns, one marimba note each (synced to the pops), then a hollow "uh-oh" when they run out
  think       "How do I choose when I'm this scared?": piano and strings, A minor turning to C
  drought     the dry brook and the ravens: E Phrygian, sparse nylon plucks, a low flute, a frame-drum pulse
  lament      a handful of flour: a cello song in D minor
  tremble     the barrel and the oil jar in trembling lamplight: tremolo strings, falling celesta "flour",
              a harp line that blossoms into F major as the little cake takes shape
  trust       she put God first: warm strings, harp and horn in F, swelling at sunrise-after-sunrise
  courage     Virtue Spotlight sting (D major glock, harp, brass)
  ladder      Act Two ranking: marimba and pizzicato in G with a three-note glockenspiel "ladder"
  jumpy       every rustle makes her jump: a tiptoe with a string stab on each startle
  wind        the wind rises (tremolo crescendo), the Vanisher's three low notes, very softly, and the pinecone
              tumbles down the bank (falling pizzicato)
  cello       one low cello note as it bobs away
  toobright   "I slept great!": a too-bright, too-fast xylophone tune with one sour note
  look        Grandpa's thoughtful look: a held string chord and one questioning celesta note
  march       the memory-verse song accompaniment (C major, 4/4, 104 BPM; see songdefs.py)
  kit         the GET RICH QUICK KIT reveal: a gaudy brass ta-da into Felix's swing
  teaser      NEXT TIME bed for Episode 6 (Opportunity Cost): ghostly-silly tiptoe, then a warm chord on the title
  drift       the end: a celesta lullaby on the Little Oak theme that stops on the dominant (to be continued)
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from music import (Song, P, DR, chord, midi, expand, arp, strum, bass, pad, grid, ending, bars_for,  # noqa: E402
                   THEME_A, THEME_CH, FELIX_MEL, FELIX_CH,
                   cue_fenton, cue_title, cue_morning, cue_lab, cue_wonder, cue_verses, cue_heart, cue_prayer,
                   cue_owl, cue_musicbox, cue_challenge, cue_recap, cue_shop, cue_magpies, cue_question,
                   cue_grownups, cue_tiptoe, cue_chase, cue_exit, cue_pitch, cue_mystery, cue_joy)
import importlib.util  # noqa: E402

_sp = importlib.util.spec_from_file_location('ep005_songdefs', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'songdefs.py'))
SD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SD)


def voicing(c, lo):
    """Chord tones packed into the octave from `lo` up (smooth voice leading)."""
    return sorted(lo + (p - lo) % 12 for p in chord(c, 4))


def root(c, lo='E2'):
    m = midi(lo)
    return m + (chord(c, 4)[0] - m) % 12


def roll(tr, at, notes, d, vel, gap=.08):
    for j, p in enumerate(notes): tr.n(at + j * gap, d, p, vel - j * 2)


# ───────── cold open (and the willow again in Act Two) ─────────
def cue_burial(sec, q_at=None):
    """Hushed A minor tiptoe at 72 BPM. q_at (seconds into the cue): from there, hold E7 and ask the question."""
    bpm = 72; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 1
    Q = int(round(q_at / b2s)) if q_at else n + 8
    pz = s.track(P['pizz'], vol=80, rev=60, pan=54); hp = s.track(P['harp'], vol=66, rev=85, pan=34)
    st = s.track(P['slowstr'], vol=56, rev=92); cl = s.track(P['clarinet'], vol=60, rev=70, pan=74)
    ce = s.track(P['celesta'], vol=50, rev=92, pan=88); tr_ = s.track(P['tremolo'], vol=58, rev=88)
    prog = [('Am', 4), ('F', 4), ('Dm', 4), ('E', 4)]
    for b, c, d in expand(prog, min(n, Q)):
        r = root(c, 'E2'); up = voicing(c, midi('A3'))
        for x, p, v in ((0, r, 58), (1, up[0], 44), (2, up[1], 46), (3, up[2], 42)):
            if x < d: pz.n(b + x, .35, p, v)
        roll(hp, b, [r + 12] + voicing(c, midi('E3')), d * .95, 40, .1)
        for p in voicing(c, midi('C4')): st.n(b, d * .98, p, 34)
    b = 16
    while b < min(n, Q) - 1:                                    # the low, hushed clarinet (second time round)
        b = cl.mel(b, 'A3:1.5 C4:.5 E4:2 | F4:1.5 E4:.5 D4:2 | D4:1 C4:1 B3:1 A3:1 | G#3:4', 50) + 16
    for x in range(8, min(n, Q) - 1, 16):                       # a celesta glint every four bars
        ce.mel(x, 'E6:1 C6:1 A5:2', 40)
    if q_at:                                                    # the question hangs on E7
        for p in (midi('E3'), midi('G#3'), midi('D4'), midi('B4')): tr_.n(Q, n - Q, p, 46)
        pz.n(Q, .5, 'E2', 60); hp.n(Q, 3, 'E3', 44)
        cl.mel(Q + 1, 'E4:.5 F4:.5 G#4:2.5', 54)
    s.length = n
    return s


def cue_vanisher(sec):
    """A comic dun-dun-DUNNN in A minor: two short low hits and a long one that sags (tuba, bassoon, timpani)."""
    s = Song(60); tu = s.track(P['tuba'], vol=100, rev=45); bs = s.track(P['bassoon'], vol=90, rev=55, pan=60)
    tm = s.track(P['timp'], vol=100, rev=45); tr_ = s.track(P['tremolo'], vol=74, rev=80)
    pz = s.track(P['pizz'], vol=80, rev=40, pan=44)
    for x, nm, d, v in ((0, 'A1', .18, 96), (.26, 'A1', .18, 100), (.52, 'F1', 1.2, 110)):
        tu.n(x, d, nm, v); bs.n(x, d, midi(nm) + 24, v - 14); tm.n(x, d, midi(nm) + 12 if nm == 'A1' else 'F2', v - 10)
    for p in ('A3', 'C4', 'E4'): tr_.n(.52, 1.1, p, 56)
    bs.n(.95, .8, 'D#3', 60)                                  # the long note sags a little (a comic wilt)
    pz.n(1.75, .25, 'A2', 62)
    s.length = math.ceil(max(sec, 2.2))
    return s


# ───────── act one ─────────
def cue_foxbucks(sec):
    s = Song(60); cl = s.track(P['clarinet'], vol=92, rev=55, pan=72); tr_ = s.track(P['tremolo'], vol=70, rev=70)
    pz = s.track(P['pizz'], vol=80, rev=40)
    cl.mel(0, 'A4:.3 C5:.1 E5:.45', 84)
    for p in ('A3', 'Bb3', 'E4'): tr_.n(.15, .8, p, 50)           # the shiver
    cl.n(.95, .25, 'D#5', 70); cl.n(1.2, .3, 'E5', 60)
    pz.n(1.45, .3, 'A2', 62)
    s.length = 2
    return s


def cue_spiral(sec, cut_at):
    """Seconds as beats (60 BPM). The ostinato starts slow under the pencil, accelerates and climbs a semitone at a time
    under Hazel's what-ifs, then everything drops away at cut_at to one low note for "...never enough?"."""
    s = Song(60)
    pz = s.track(P['pizz'], vol=86, rev=40, pan=50); mb = s.track(P['marimba'], vol=70, rev=40, pan=30)
    tr_ = s.track(P['tremolo'], vol=74, rev=70); cl = s.track(P['clarinet'], vol=64, rev=50, pan=78)
    gl = s.track(P['glock'], vol=60, rev=70, pan=86); ce = s.track(P['cello'], vol=84, rev=80)
    dr = s.track(0, drum=True, vol=60, rev=30)
    for x in (1.3, 1.9, 2.3): gl.n(x, .4, 'E6', 46)              # the first thought bubbles pop
    t, gap, k = .3, .46, 0
    fig = [0, 3, 7, 3]                                           # minor arpeggio, transposed up as the panic climbs
    while t < cut_at - .1:
        shift = min(7, int(max(0, t - 2.8) / 1.6))               # up a semitone every 1.6 s once she starts talking
        p = midi('A3') + shift + fig[k % 4]
        pz.n(t, min(.3, gap * .8), p, 56 + min(30, int(t * 2.2)))
        if t > 2.8 and k % 2 == 0: mb.n(t, .2, p + 12, 44 + min(26, int(t * 2)))
        if k % 4 == 0: dr.n(t, .1, DR['wbhi'], 40 + min(30, int(t * 2)))
        t += gap; k += 1
        gap = max(.12, gap * (.985 if t < 2.8 else .955))
    for j, x in enumerate(range(3, int(cut_at) - 1, 2)):         # a tremolo cluster that thickens
        base = midi('A3') + min(7, int(max(0, x - 2.8) / 1.6))
        for p in (base, base + 1, base + 6)[:1 + min(2, j // 2)]: tr_.n(x, 2.05, p, 36 + j * 5)
    cl.mel(cut_at - 2.2, 'E5:.25 F5:.25 E5:.25 F5:.25 G#5:.25 A5:.25 B5:.25 C6:.5', 70)
    ce.n(cut_at + .05, sec - cut_at, 'E2', 70)                  # ...never enough?
    s.length = math.ceil(sec)
    return s


def cue_freeze(sec):
    """She freezes, eyes wide: a glockenspiel ping and a thin high tremolo that just... hangs there."""
    s = Song(60); tr_ = s.track(P['tremolo'], vol=80, rev=85); gl = s.track(P['glock'], vol=70, rev=80, pan=80)
    pz = s.track(P['pizz'], vol=76, rev=50)
    gl.n(0, 1.5, 'B6', 60); pz.n(0, .4, 'E2', 60)
    for p in ('B5', 'E6'): tr_.n(.05, sec, p, 58)
    s.length = math.ceil(sec)
    return s


def cue_bag(sec):
    """In-out-in-out through the paper bag (inflate .2-.95, deflate 1.05-1.75, again from 2.05)."""
    s = Song(60); bn = s.track(P['bassoon'], vol=104, rev=45); pz = s.track(P['pizz'], vol=82, rev=40)
    for c in (.2, 2.05):
        for k, nm in enumerate(['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4']): bn.n(c + k * .09, .11, nm, 70 + k * 3)
        for k, nm in enumerate(['C4', 'A3', 'G3', 'E3', 'D3', 'C3']): bn.n(c + .85 + k * .11, .13, nm, 90 - k * 5)
    pz.n(3.75, .3, 'C3', 70); pz.n(3.95, .3, 'G2', 62)
    s.length = 5
    return s


def cue_float(sec, pop_at):
    """Up, up and away: a rising 3/4 balloon waltz (celesta, flute, harp) climbing a step every bar; at pop_at (s)
    the pops land on pizzicato notes falling down the scale (synced to the pop sfx: +.2, .9, 1.2, 1.45, 1.65 s),
    a tuba flump at +2.3, then silence."""
    s = Song(60); ce = s.track(P['celesta'], vol=74, rev=85, pan=70); fl = s.track(P['flute'], vol=64, rev=85, pan=40)
    hp = s.track(P['harp'], vol=60, rev=85, pan=30); pz = s.track(P['pizz'], vol=90, rev=40, pan=56)
    tu = s.track(P['tuba'], vol=96, rev=35)
    bar = 1.2; k = 0; t = 0.0
    while t < pop_at - .2:                                    # oom-pah-pah on harp, a bubbly celesta on top
        base = midi('C4') + [0, 2, 4, 5, 7, 9, 11, 12][min(k, 7)]
        hp.n(t, .5, base - 12, 46); hp.n(t + bar / 3, .3, base + 4, 36); hp.n(t + 2 * bar / 3, .3, base + 7, 36)
        ce.n(t, .35, base + 12, 54); ce.n(t + .4, .35, base + 16, 50); ce.n(t + .8, .35, base + 19, 50)
        fl.n(t, bar * .95, base + 12, 40 + k * 3)
        t += bar; k += 1
    for j, (dt, nm) in enumerate(((.2, 'G5'), (.9, 'E5'), (1.2, 'C5'), (1.45, 'G4'), (1.65, 'E4'))):
        pz.n(pop_at + dt, .2, nm, 80 - j * 3)
    tu.n(pop_at + 2.3, .6, 'C2', 96)
    s.length = math.ceil(max(sec, pop_at + 3.2))
    return s


def cue_slowrise(sec):
    """The kids wait while Grandpa stands (creaks at .3 and 1.9), then off they go (steps at 4.0)."""
    s = Song(60); bn = s.track(P['bassoon'], vol=96, rev=55); pz = s.track(P['pizz'], vol=86, rev=40, pan=60)
    cl = s.track(P['clarinet'], vol=76, rev=55, pan=74); dr = s.track(0, drum=True, vol=56)
    for k in range(5): dr.n(k * .8, .1, DR['wbhi'] if k % 2 == 0 else DR['wblo'], 44)      # tick... tock...
    bn.n(.3, 1.2, 'G2', 70); bn.n(1.9, 1.1, 'A2', 74); bn.n(3.1, .7, 'B2', 80)
    for k, nm in enumerate(['C3', 'E3', 'G3', 'C4', 'G3', 'E3', 'C3', 'G2']): pz.n(4.0 + k * .25, .2, nm, 68)
    cl.mel(5.2, 'G4:.25 C5:.25 E5:.6', 66)
    s.length = 7
    return s


# ───────── seed lab ─────────
def cue_countout(sec):
    """One marimba note per acorn (pops at .2 + .34k), climbing C major; at 3.85 the acorns run out."""
    s = Song(60); mb = s.track(P['marimba'], vol=96, rev=45, pan=36); pz = s.track(P['pizz'], vol=80, rev=40)
    bn = s.track(P['bassoon'], vol=94, rev=55, pan=70)
    for k, nm in enumerate(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6']):
        mb.n(.2 + .34 * k, .3, nm, 66 + k * 2)
        if k % 2 == 0: pz.n(.2 + .34 * k, .3, ['C3', 'E3', 'G3', 'B2', 'C3'][k // 2], 56)
    bn.n(3.85, .3, 'G3', 80); bn.n(4.15, .7, 'E3', 74)            # uh... oh
    pz.n(4.15, .4, 'C2', 60)
    s.length = 5
    return s


def cue_think(sec):
    s = Song(76); n = bars_for(sec, 76) * 4
    pn = s.track(P['piano'], vol=82, rev=75, pan=54); st = s.track(P['slowstr'], vol=62, rev=90)
    fl = s.track(P['flute'], vol=56, rev=85, pan=76)
    prog = [('Am', 4), ('F', 4), ('C', 4), ('G', 4)]
    arp(pn, prog, 0, n, pat=(0, 1, 2, 3, 2, 1, 2, 1), sub=.5, octave=3, vel=52, span=2)
    pad(st, prog, 0, n, octave=3, vel=42)
    b = 8
    while b < n - 1: b = fl.mel(b, 'E5:2 C5:1 A4:1 | A4:2 R:2 | G4:1 C5:1 E5:2 | D5:4', 52) + 8
    return s


# ───────── ring window ─────────
def cue_drought(sec):
    """Cracked earth, a dry brook, two ravens: E Phrygian, sparse and dry."""
    s = Song(64); n = bars_for(sec, 64) * 4
    gt = s.track(P['nylon'], vol=80, rev=60, pan=40); fl = s.track(P['flute'], vol=66, rev=85, pan=78)
    dn = s.track(P['slowstr'], vol=58, rev=92); dr = s.track(0, drum=True, vol=50, rev=50)
    prog = [('Em', 4), ('F', 4), ('Em', 4), ('Dm', 2), ('Em', 2)]
    for b, c, d in expand(prog, n):
        r = root(c, 'E2')
        dn.n(b, d * .98, r, 34); dn.n(b, d * .98, r + 7, 30)
        tones = voicing(c, midi('E3'))
        for x, p in ((0, r + 12), (1.5, tones[1]), (2.5, tones[2])):
            if x < d: gt.n(b + x, .9, p, 54)
    grid(dr, 0, n, {'tomlo': [0, 2.5]}, 40)
    b = 4
    while b < n - 1: b = fl.mel(b, 'B4:2 C5:1 B4:1 | A4:3 R:1 | G4:1 A4:1 B4:1 C5:1 | B4:4', 54, oct_shift=-1) + 8
    return s


def cue_lament(sec):
    s = Song(60); n = bars_for(sec, 60) * 4
    ce = s.track(P['cello'], vol=92, rev=85, pan=60); st = s.track(P['slowstr'], vol=64, rev=95)
    hp = s.track(P['harp'], vol=52, rev=90, pan=32)
    prog = [('Dm', 4), ('Bb', 4), ('Gm', 4), ('A', 4)]
    pad(st, prog, 0, n, octave=3, vel=42)
    arp(hp, prog, 0, n, pat=(0, 1, 2, 1), sub=1, octave=3, vel=38, span=3)
    b = 0
    while b < n - 1: b = ce.mel(b, 'A3:3 G3:.5 F3:.5 | F3:2 D3:2 | Bb3:2 A3:1 G3:1 | A3:4 | D4:2 C4:1 Bb3:1 | A3:2 F3:2 | G3:1 F3:1 E3:1 D3:1 | C#3:4', 76)
    return s


def cue_tremble(sec):
    """Six seconds: trembling lamplight (tremolo on D minor), flour sifting (falling celesta), and from 4 s a harp
    line rising into F major as the little cake takes shape."""
    s = Song(60); tr_ = s.track(P['tremolo'], vol=66, rev=90); ce = s.track(P['celesta'], vol=60, rev=92, pan=80)
    hp = s.track(P['harp'], vol=78, rev=88, pan=36); st = s.track(P['slowstr'], vol=66, rev=92)
    for p in ('D4', 'F4', 'A4'): tr_.n(0, 4.2, p, 40)
    for k, nm in enumerate(['A6', 'F6', 'D6', 'A5', 'F5', 'D5']): ce.n(.6 + k * .55, .8, nm, 44 - k * 2)
    for k, nm in enumerate(['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5']): hp.n(4.0 + k * .16, 2.5, nm, 50 + k * 2)
    for p in (midi('F3'), midi('C4'), midi('F4'), midi('A4')): st.n(4.4, 2.6, p, 50)
    s.length = math.ceil(sec)
    return s


def cue_trust(sec, swell_at):
    """Warm F major; the horn enters and the strings bloom at swell_at (seconds), sunrise after sunrise."""
    bpm = 66; b2s = 60 / bpm
    s = Song(bpm); n = bars_for(sec, bpm) * 4; W = int(round(swell_at / b2s / 2)) * 2
    hp = s.track(P['harp'], vol=78, rev=85, pan=34); st = s.track(P['slowstr'], vol=72, rev=92, cho=30)
    hn = s.track(P['horn'], vol=74, rev=82, pan=70); gl = s.track(P['glock'], vol=48, rev=88, pan=86)
    prog = [('F', 4), ('C', 4), ('Dm', 4), ('Bb', 4), ('F', 4), ('C', 4), ('Bb', 2), ('C', 2), ('F', 4)]
    arp(hp, prog, 0, n, pat=(0, 1, 2, 3, 2, 1), sub=.667, octave=3, vel=46, span=2)
    for b, c, d in expand(prog, n):
        v = 40 if b < W else 54
        for p in voicing(c, midi('C4')) + [root(c, 'F2')]: st.n(b, d * .98, p, v)
    hn.mel(W, 'C4:2 F4:1 G4:1 | A4:3 G4:1 | F4:2 D4:1 F4:1 | C5:4', 64)
    gl.n(W, 2, 'A6', 40); gl.n(W + 8, 2, 'C7', 36)
    return s


def cue_courage(sec):
    s = Song(110); gl = s.track(P['glock'], vol=86, rev=70); br = s.track(P['brass'], vol=76, rev=70)
    hp = s.track(P['harp'], vol=72, rev=85, pan=36); dr = s.track(0, drum=True, vol=70)
    for i, nm in enumerate(('D5', 'F#5', 'A5', 'D6')): gl.n(i * .5, 2.5, nm, 76)
    for p in chord('D', 4): br.n(1.5, 3.5, p, 70)
    br.n(1.5, 3.5, 'D3', 64)
    roll(hp, 0, [midi(x) for x in ('D3', 'A3', 'D4', 'F#4', 'A4', 'D5')], 4, 60, .1)
    dr.n(1.5, 2, DR['tri'], 60)
    s.length = 6
    return s


# ───────── act two ─────────
def cue_ladder(sec):
    """Hazel ranks her wants: marimba and pizzicato in G; the glockenspiel climbs a three-rung ladder."""
    s = Song(100); n = bars_for(sec, 100) * 4
    mb = s.track(P['marimba'], vol=78, rev=45, pan=34); pz = s.track(P['pizz'], vol=82, rev=40, pan=56)
    gl = s.track(P['glock'], vol=60, rev=70, pan=86); fl = s.track(P['flute'], vol=58, rev=75, pan=74)
    dr = s.track(0, drum=True, vol=50)
    prog = [('G', 4), ('C', 4), ('D', 4), ('G', 4), ('Em', 4), ('C', 4), ('Am', 2), ('D', 2), ('G', 4)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=72)
    arp(mb, prog, 0, n, pat=(0, 1, 2, 1), sub=.5, octave=4, vel=52, span=1)
    grid(dr, 0, n, {'wbhi': [1, 3]}, 44)
    for b in range(4, n - 1, 16): gl.mel(b, 'G5:1 B5:1 D6:2', 54)            # one, two, three rungs
    b = 8
    while b < n - 1: b = fl.mel(b, 'D5:1 E5:.5 D5:.5 B4:2 | C5:1 D5:.5 C5:.5 A4:2 | B4:.5 C5:.5 D5:1 G5:1 F#5:1 | G5:4', 52) + 16
    return s


def cue_jumpy(sec):
    """A tiptoe home; a string stab and a xylophone squeak on every startle (.6, 2.0, 3.3 s)."""
    s = Song(60); pz = s.track(P['pizz'], vol=82, rev=40, pan=50); st = s.track(P['strings'], vol=86, rev=60)
    xy = s.track(P['xylo'], vol=74, rev=40, pan=82)
    hits = (.6, 2.0, 3.3); t = 0.0; k = 0
    while t < sec - .3:
        if not any(h - .05 <= t < h + .35 for h in hits): pz.n(t, .2, ['C3', 'G3', 'Eb3', 'G3'][k % 4], 52)
        t += .25; k += 1
    for j, h in enumerate(hits):
        for p in (midi('C4') + j, midi('F#4') + j, midi('C5') + j): st.n(h, .22, p, 76)
        xy.n(h + .02, .15, midi('C6') + j * 2, 66)
    s.length = math.ceil(sec)
    return s


def cue_wind(sec):
    """The wind rises (tremolo re-struck louder and higher), the pinecone tumbles (2.4 s), silence for the plop (4.2)."""
    s = Song(60); tr_ = s.track(P['tremolo'], vol=78, rev=80); pz = s.track(P['pizz'], vol=86, rev=50, pan=60)
    fl = s.track(P['flute'], vol=50, rev=90, pan=80)
    for j in range(5):
        for p in (midi('E3') + j, midi('B3') + j): tr_.n(j * .5, .55 if j < 4 else 1.7, p, 30 + j * 11)
    fl.n(.4, 1.6, 'B5', 34); fl.n(2.0, 1.0, 'C6', 40)
    bs = s.track(P['bassoon'], vol=70, rev=80, pan=40)           # the Vanisher, very softly (only we hear it)
    for x, nm, d in ((.3, 'A2', .25), (.75, 'A2', .25), (1.2, 'F2', 1.0)): bs.n(x, d, nm, 46)
    t, gap = 2.4, .26
    for nm in ['E4', 'C4', 'A3', 'F3', 'E3', 'C3', 'A2', 'F2']:
        pz.n(t, .2, nm, 70); t += gap; gap = max(.12, gap * .85)
    s.length = math.ceil(sec)
    return s


def cue_cello(sec):
    s = Song(60); ce = s.track(P['cello'], vol=90, rev=90, pan=58); st = s.track(P['slowstr'], vol=50, rev=95)
    ce.n(.05, max(1, sec - .6), 'D2', 72)
    st.n(1.0, max(1, sec - 1.4), 'A4', 24)
    s.length = math.ceil(sec)
    return s


def cue_toobright(sec):
    """Hazel insists she slept great: a bright xylophone tune a little too fast, with one sour note (the F#)."""
    s = Song(138); n = bars_for(sec, 138) * 4
    xy = s.track(P['xylo'], vol=78, rev=40, pan=78); pz = s.track(P['pizz'], vol=80, rev=40, pan=50)
    gl = s.track(P['glock'], vol=50, rev=60, pan=30); dr = s.track(0, drum=True, vol=50)
    prog = [('C', 4), ('G', 4), ('C', 4), ('F', 2), ('G', 2)]
    bass(pz, prog, 0, n, 'oompah', octave=2, vel=72)
    grid(dr, 0, n, {'wbhi': [0, 2], 'wblo': [1, 3]}, 42)
    b = 0
    while b < n - 1:
        b = xy.mel(b, 'E5:.5 G5:.5 C6:1 G5:.5 E5:.5 | D5:.5 G5:.5 B5:1 G5:1 | E5:.5 G5:.5 C6:.5 E6:.5 F#6:.5 E6:.5 C6:1 | A5:1 B5:1 C6:2', 64)
    for x in range(0, n - 1, 8): gl.n(x + 3.5, .3, 'C7', 36)
    return s


def cue_look(sec):
    s = Song(60); st = s.track(P['slowstr'], vol=70, rev=95); ce = s.track(P['celesta'], vol=58, rev=92, pan=80)
    pz = s.track(P['pizz'], vol=70, rev=60)
    for p in ('F3', 'C4', 'E4', 'A4'): st.n(0, sec - .2, p, 44)
    ce.n(.8, 1.6, 'E6', 46); ce.n(2.0, 1.4, 'D6', 38)
    pz.n(2.6, .4, 'A2', 52)
    s.length = math.ceil(sec)
    return s


# ───────── memory verse song ─────────
def cue_march(sec):
    """The Philippians 4:19 march (C major, 4/4, 104 BPM; the voices are built by songs.py from songdefs.py).
    Intro: the fiddle plays the call over a snare cadence and tuba. Sammy's lines (the call, "all your need", the
    first tag) stay light: tuba on 1 and 3, pizzicato on 2 and 4, a glockenspiel doubling the tune an octave up.
    The chorus lines (echo, the long line, the last tag) march in full: snare, a horn line, strings, and a piccolo
    doubling the tune an octave up so every word has a clear note under it. The ending lands on C with a cymbal."""
    s = Song(SD.SONG_BPM); O = SD.OFF; END = SD.SONG_END; n = SD.SONG_LEN_BEATS; CH = SD.SONG_CHORDS
    tu = s.track(P['tuba'], vol=92, rev=30)
    pz = s.track(P['pizz'], vol=80, rev=45, pan=70)
    gl = s.track(P['glock'], vol=60, rev=80, pan=88)
    pc = s.track(P['piccolo'], vol=52, rev=75, pan=80)
    fd = s.track(P['fiddle'], vol=78, rev=70, pan=34)
    hn = s.track(P['horn'], vol=70, rev=75, pan=56)
    st = s.track(P['strings'], vol=70, rev=88, cho=30, pan=60)
    dr = s.track(0, drum=True, vol=70, rev=40)
    spans = list(expand(CH, n))
    chorus = [(l[1], l[1] + sum(x[1] for x in l[2])) for l in SD.SONG if l[0] == 'ALL']
    full = lambda b: any(a - .5 <= b < z + .5 for a, z in chorus)
    # intro: fiddle plays the call (an octave up), snare cadence, tuba
    fd.mel(0, 'G5:.5 A5:.5 C6:2 B5:1 | A5:1 G5:2 R:1', 70)
    for x in (0, 1, 2, 3, 4, 5, 6): dr.n(x, .2, DR['snare'], 50 + x * 3)
    dr.n(6.5, .2, DR['snare'], 60); dr.n(6.75, .2, DR['snare'], 64)
    # oom-pah from the top to the end of the singing
    for b0, c, d in spans:
        if b0 >= END: break
        r = root(c, 'E2'); fifth = r + 7 if r + 7 <= midi('D3') else r - 5
        for x in range(int(d)):
            b = b0 + x
            if (b - O) % 2 == 0: tu.n(b, .6, r if (b % 4 == 0 or d < 4) else fifth, 80 if full(b) else 70)
            else:
                for p in voicing(c, midi('E3')): pz.n(b, .3, p, 52 if full(b) else 46)
    # drums: a light march (kick 1 and 3, snare 2 and 4, a ruff before the bar) on the chorus lines; rim on the solos
    for b in range(O, END):
        if full(b):
            dr.n(b, .2, DR['kick'] if b % 2 == 0 else DR['snare'], 58 if b % 2 == 0 else 52)
            if b % 4 == 3: dr.n(b + .5, .1, DR['snare'], 40); dr.n(b + .75, .1, DR['snare'], 44)
        elif b % 2 == 1: dr.n(b, .1, DR['rim'], 40)
    for x in (O, O + 16, O + 32, O + 48): dr.n(x, 1.5, DR['tri'], 46)
    # horn and strings under the chorus lines only
    for b0, c, d in spans:
        if b0 >= END or not full(b0): continue
        for p in voicing(c, midi('G3')): hn.n(b0, d * .95, p, 46)
        for p in voicing(c, midi('C4')) + [root(c, 'C3')]: st.n(b0, d * .98, p, 44 if b0 < O + 23 else 52)
    # the tune an octave up: glockenspiel for Sammy, piccolo for the chorus
    for line in SD.SONG:
        who, at, notes = line[0], line[1], line[2]
        b = at
        for nm, d, _syl in notes:
            if who == 'SAMMY': gl.n(b, min(d, 1.5), midi(nm) + 12, 40)
            else: pc.n(b, d * .9, midi(nm) + 12, 36)
            b += d
    # fiddle answers in the gaps after Sammy's lines
    fd.mel(O + 12.5, 'E5:.5 D5:.5 C5:.5 R:.5', 50)
    fd.mel(O + 46, 'E5:.5 F5:.5 G5:.5 R:.5', 50)
    # ending: the fiddle sings the call home, a cymbal on the last C
    fd.mel(END, 'A5:1 C6:1 B5:1 D6:1 | C6:3', 70)
    for x in (END + 2, END + 3): dr.n(x, .2, DR['snare'], 60); dr.n(x + .5, .2, DR['snare'], 56)
    dr.n(END + 4, 2, DR['crash'], 84); dr.n(END + 4, .5, DR['kick'], 76)
    tu.n(END, 1.8, 'F2', 80); tu.n(END + 2, 1.8, 'G2', 80); tu.n(END + 4, 3, 'C2', 86)
    for p in voicing('C', midi('C4')) + [midi('C3')]: st.n(END + 4, 3.5, p, 58)
    for p in voicing('C', midi('G3')): hn.n(END + 4, 3.5, p, 56)
    for j, nm in enumerate(['C6', 'E6', 'G6', 'C7']): gl.n(END + 4 + j * .25, 2.5, nm, 54)
    s.length = n
    return s


# ───────── open loop ─────────
def cue_kit(sec):
    """A velvet cloth whipped off (.5 s in) and small fireworks (.9 s, on the ta-da): a gaudy A major ta-da, then Felix's swing."""
    s = Song(104, swing=.16); n = bars_for(sec, 104) * 4
    br = s.track(P['brass'], vol=100, rev=60); gl = s.track(P['glock'], vol=70, rev=75, pan=86)
    cl = s.track(P['clarinet'], vol=90, rev=50, pan=74); bs = s.track(P['pizz'], vol=94, rev=30, pan=60)
    vb = s.track(P['vibes'], vol=58, rev=60, pan=40); dr = s.track(0, drum=True, vol=74)
    for x, c, d in ((.5, 'E', .4), (1.0, 'E', .4), (1.5, 'A', 2.2)):
        for p in chord(c, 4): br.n(x, d, p, 92 if d > 1 else 82)
    dr.n(1.5, 2, DR['crash'], 96)
    for i, nm in enumerate(('A5', 'C#6', 'E6', 'A6', 'C#7')): gl.n(1.6 + i * .15, 1.5, nm, 64)
    bass(bs, FELIX_CH, 4, n - 4, 'walk', octave=2, vel=86)
    grid(dr, 4, n - 4, {'brush': [1, 3], 'ride': [0, 1, 1.5, 2, 3, 3.5]}, 56)
    for b, c, d in expand(FELIX_CH, n - 4):
        for x in (1.5, 3.5):
            if x < d: [vb.n(4 + b + x, .4, p, 48) for p in chord(c, 4)]
    cl.mel(4, FELIX_MEL, 88)
    return s


def cue_teaser(sec, title_at):
    """NEXT TIME (Episode 6, the ghost price tag): a ghostly-silly banner (vibes and oohs), a tiptoeing pizzicato
    and bassoon in E minor with a wobbly 'ghost' sliding down, a clarinet question over "Did he choose... right?",
    then a warm C major chord, harp sweep and glockenspiel on the title (title_at = seconds into the cue)."""
    bpm = 100; b2s = 60 / bpm
    s = Song(bpm); n = int(math.ceil(sec / b2s)) + 2; T = round(title_at / b2s * 2) / 2
    vb = s.track(P['vibes'], vol=74, rev=85, pan=70); oo = s.track(P['oohs'], vol=62, rev=95, pan=40)
    pz = s.track(P['pizz'], vol=84, rev=45, pan=50); bn = s.track(P['bassoon'], vol=78, rev=60, pan=66)
    cl = s.track(P['clarinet'], vol=66, rev=70, pan=34); st = s.track(P['slowstr'], vol=70, rev=90)
    hp = s.track(P['harp'], vol=80, rev=85, pan=40); gl = s.track(P['glock'], vol=62, rev=75, pan=84)
    dr = s.track(0, drum=True, vol=54, rev=40)
    for i, nm in enumerate(('E5', 'G5', 'B5', 'E6')): vb.n(i * .4, 1.6, nm, 66)            # the NEXT TIME banner
    b = 2
    while b < T - 2:
        for k, nm in enumerate(('E3', 'B3', 'G3', 'B3')): pz.n(b + k, .35, nm, 66 + (8 if k == 0 else 0))
        b += 4
    for k, nm in enumerate(('B4', 'A#4', 'A4', 'G#4', 'G4')): oo.n(3 + k * .5, .6, nm, 46 - k * 2)   # the ghost
    bn.mel(2.5, 'E3:1 F#3:1 G3:1 B2:1 | C3:2 B2:2', 62)
    cl.mel(max(2, T - 3), 'B4:1 C5:1 D#5:1', 58)                                              # "...right?"
    for j, p in enumerate(['C3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5']): hp.n(T + j * .08, 4, p, 72 - j * 2)
    for i, nm in enumerate(('G5', 'C6', 'E6', 'G6')): gl.n(T + .25 + i * .25, 2, nm, 62)
    for p in chord('C', 3) + chord('C', 4): st.n(T, 4.5, p, 60)
    dr.n(T, 2, DR['tri'], 54)
    s.length = n
    return s


def cue_twinkle(sec):
    """The tag's button: a quick harp flick up and two celesta notes in G (the drift lullaby then takes over)."""
    s = Song(60); hp = s.track(P['harp'], vol=74, rev=88, pan=36); ce = s.track(P['celesta'], vol=80, rev=90, pan=70)
    for k, nm in enumerate(['G4', 'B4', 'D5', 'G5', 'B5']): hp.n(k * .05, .8, nm, 50 + k * 3)
    ce.n(.35, .9, 'D6', 60); ce.n(.7, 1.2, 'G6', 56)
    s.length = 2
    return s


def cue_drift(sec):
    """Night on Willow Creek: the Little Oak theme on celesta over harp, stopping on the dominant (to be continued)."""
    s = Song(84); n = 13
    ce = s.track(P['celesta'], vol=76, rev=92, pan=60); hp = s.track(P['harp'], vol=70, rev=90, pan=36)
    st = s.track(P['slowstr'], vol=60, rev=95); pz = s.track(P['pizz'], vol=66, rev=70)
    prog = [('G', 4), ('C', 2), ('G', 2)]
    arp(hp, prog, 0, 8, pat=(0, 1, 2, 1), sub=1, octave=3, vel=48, span=3)
    pad(st, prog, 0, 8, octave=3, vel=40)
    ce.mel(0, 'G5:1 B5:1 D6:1 D6:1 | E6:1 D6:1 B5:1 G5:1 | A5:4', 54)
    for p in (midi('D3'), midi('G3'), midi('A3'), midi('D4')): st.n(8, 4.5, p, 40)            # Dsus4 ...
    for p in (midi('F#3'),): st.n(10, 2.5, p, 34)                                              # ... leaning to D
    roll(hp, 8, [midi(x) for x in ('D2', 'A2', 'D3', 'A3')], 4, 46, .12)
    pz.n(11, .5, 'D2', 50)
    s.length = n
    return s


# ───────── placement on the episode timeline ─────────
def plan(tl):
    b = tl['beats']; S = lambda k: b[k]['start']; E = lambda k: b[k]['end']
    # (cue, fn, start, end, gain_dB, fade_in, fade_out, duck)
    return [
        # cold open (the shock open): SPLOOSH and "Who PLANTED me?!" play dry; music tiptoes in with Mrs. Turnip
        ('tiptoe', cue_tiptoe, S('c12') + .2, S('c19') + .2, -22, .6, .4, True),
        ('vanisher', cue_vanisher, S('c20'), S('c21') - .05, -13, 0, .25, False),     # silence for "Or a funny wind."
        ('mystery', cue_mystery, S('c23') - .1, S('c27'), -21, .2, .4, True),
        ('question0', cue_question, S('c27') + .1, S('t00') + .1, -14, 0, .3, False),
        ('title', cue_title, S('t00'), E('t01') + .4, -9, 0, .8, False),
        ('morning', cue_morning, S('a00') - .2, S('a21'), -21, 1.2, 1.2, True),
        ('foxbucks', cue_foxbucks, S('a21') - .05, S('a22') + .3, -14, 0, .3, False),
        ('spiral', lambda sec: cue_spiral(sec, S('a24') + 11.66 - S('a23')), S('a23'), S('a25') + .05, -18, .3, .1, True),
        ('freeze', cue_freeze, S('a25'), S('a25a'), -16, 0, .15, False),
        ('float', lambda sec: cue_float(sec, S('a25d') - S('a25a')), S('a25a'), S('a25d') + 3.0, -16, .1, .2, True),
        ('bag', cue_bag, S('a26'), S('a27'), -14, 0, .3, False),
        ('heart', cue_heart, S('a27') + .4, S('a28a') - .1, -23, 2.0, .6, True),
        ('joy1', cue_joy, S('a28a'), S('a29') + .2, -21, .3, 1.0, True),             # JOYFUL LAUGHTER 1
        ('heart2', cue_heart, S('a29') - .1, S('a30'), -23, 1.2, 1.0, True),
        ('slowrise', cue_slowrise, S('a30'), S('s00'), -16, .2, .3, False),
        ('lab', cue_lab, S('s00'), S('s06'), -22, .2, .6, True),
        ('countout', cue_countout, S('s06'), S('s07') + .2, -12, 0, .3, False),
        ('lab2', cue_lab, S('s07') + .2, S('s14') + .2, -24, .8, .8, True),
        ('lab3', cue_lab, S('s16') - .2, S('s21'), -24, 1.0, .8, True),
        ('think', cue_think, S('s21'), S('r00') - .1, -22, .8, 1.2, True),
        ('wonder', cue_wonder, S('r00') - .2, S('r02') + .4, -18, 1.2, 1.4, True),
        ('drought', cue_drought, S('r02') - .2, S('r06') + .3, -20, 1.4, 1.2, True),
        ('lament', cue_lament, S('r07') - .2, S('r10') + .2, -19, 1.2, .8, True),
        ('tremble', cue_tremble, S('r10'), S('r11') + .6, -18, .4, .8, True),
        ('trust', lambda sec: cue_trust(sec, S('r12') - S('r11') + .2), S('r11') - .1, S('r13') + .3, -19, 1.2, .9, True),
        ('verses', cue_verses, S('r14') - .3, S('r18'), -19, 1.4, .8, True),
        ('courage', cue_courage, S('r18'), E('r18') + .4, -14, 0, .8, False),
        ('ladder', cue_ladder, S('b00') + .3, S('b08'), -20, 1.0, .8, True),
        ('shop', cue_shop, S('b08'), S('b11'), -22, .4, 1.0, True),
        ('fenton1', cue_fenton, S('b12') - .2, S('b13') + .1, -19, .2, .2, True),
        ('magpies', cue_magpies, S('b13'), E('b15') + .3, -19, .1, .4, True),
        ('fenton2', cue_fenton, S('b16') - .2, S('b19b') + .15, -20, .3, .1, True),  # stops dead on the door bang
        # the twist: the hat chase, the heap, "The Vanisher... is the WIND?!"
        ('chase', cue_chase, S('b19c'), S('b19e') + .8, -16, 0, .4, True),
        ('mystery2', cue_mystery, S('b19f') - .1, S('b19g') + .4, -22, .2, .5, True),  # silence for the penny drop
        ('nestdream', cue_musicbox, S('b19i'), S('b19j') - .1, -20, .3, .4, False),   # silence for "...by the WEATHER."
        ('joy2', cue_joy, S('b19k') - .1, S('b19p') - .2, -19, .3, .8, True),        # JOYFUL LAUGHTER 2
        ('pitch', cue_pitch, S('b19p') - .1, S('b19q') + .1, -19, .2, .1, True),     # stops dead on the WHOOSH
        ('exit', cue_exit, S('b19q') + .4, S('b19s') + .3, -16, 0, .6, True),
        ('hush', cue_burial, S('b19s') + .2, S('b21'), -22, 1.0, .6, True),          # "...Underground."
        ('jumpy', cue_jumpy, S('b21'), S('b22') - .1, -15, 0, .3, False),
        ('prayer', cue_prayer, S('b22') - .3, S('b23'), -24, 1.2, 1.0, True),
        ('burial2', cue_burial, S('b23') - .4, S('b26') + .1, -18, 1.2, .4, True),
        ('wind', cue_wind, S('b26'), S('b26') + 4.2, -16, .3, .15, False),
        ('cello', cue_cello, S('b26') + 4.2, S('b28'), -16, .05, 1.2, False),
        ('toobright', cue_toobright, S('b28') + .2, S('b33a'), -20, .3, .2, True),
        ('vanisher2', cue_vanisher, S('b33a') + .1, S('b33c'), -19, 0, .3, False),   # silence for the leaf
        ('look', cue_look, S('b34'), S('o00'), -16, .4, .8, False),
        ('owl', cue_owl, S('o00'), S('o11') - .2, -24, .5, 1.6, True),
        ('sprouts', cue_musicbox, S('o11') - .2, S('k00') - .1, -23, 1.0, 1.0, True),
        ('challenge', cue_challenge, S('k00'), S('q00') - .2, -17, 0, 1.2, True),
        ('recap', cue_recap, S('q00'), S('m00') - .2, -21, .3, 1.2, True),
        ('march', cue_march, S('m00'), E('m00') + .4, -11, 0, .8, False),
        ('kit', cue_kit, S('e00') + .1, S('e04'), -19, 0, .8, True),
        ('question', cue_question, S('e04') + .2, S('e05') + .1, -14, 0, .3, False),
        ('teaser', lambda sec: cue_teaser(sec, S('n04') - S('e05') - .1), S('e05') + .1, E('n04') + .2, -14, .1, .8, True),
        ('grownups', cue_grownups, S('e06') - .4, S('x00') + .3, -22, 1.8, 1.0, True),
        # tag "Better Late Than Never": a night music box that fades away for the long smile and the late laugh
        ('night', cue_musicbox, S('x00'), S('x02') + .8, -24, 1.0, 1.0, True),
        ('twinkle', cue_twinkle, S('x07') + 1.6, S('z00') + .4, -17, 0, .3, False),
        ('drift', cue_drift, S('z00') - .1, tl['total'] + .4, -15, .6, 1.2, False),
    ]


# ───────── mix settings for this episode (lib/mix.py) ─────────
CUE_LUFS = dict(tiptoe=-31, vanisher=-24, mystery=-31, question0=-26, title=-25.5, morning=-31, foxbucks=-27,
                spiral=-31, freeze=-30, float=-28, bag=-27, heart=-32, joy1=-30, heart2=-32, slowrise=-28, lab=-32,
                countout=-26, lab2=-33, lab3=-33, think=-32, wonder=-30, drought=-31, lament=-30, tremble=-28,
                trust=-29, verses=-31, courage=-26, ladder=-31, shop=-32, fenton1=-29, magpies=-29, fenton2=-30,
                chase=-28, mystery2=-32, nestdream=-31, joy2=-29, pitch=-29, exit=-28, hush=-33, jumpy=-27,
                prayer=-34, burial2=-31, wind=-28, cello=-29, toobright=-31, vanisher2=-28, look=-29, owl=-32,
                sprouts=-32, challenge=-29, recap=-31, march=-25, kit=-29, question=-26, teaser=-25, grownups=-33,
                night=-34, twinkle=-27, drift=-25)
SONG_AT = dict(title='t00', song='m00')
SONG_LUFS = dict(title=-19.5, song=-19.5)
SONG_WET = dict(title=.16, song=.20)
SFX_DB = dict(e5_creek=-22, e5_rustle=-19, e5_dig=-15, e5_plink=-14, e5_pat=-15, e5_pinecone=-13, e5_scurry=-15,
              e5_wobble=-14, e5_rewind=-14, e5_birds=-20, e5_scribble=-17, e5_bubbles=-18, e5_bag=-15,
              e5_breath=-16, e5_shudder=-14, e5_cards=-15, e5_runout=-14, e5_cricket=-18, e5_sticks=-15,
              e5_flour=-17, e5_crossout=-15, e5_steps=-16, e5_gulp=-19, e5_startle=-15, e5_leaf=-17,
              e5_beetle=-14, e5_hop=-14, e5_gust=-15, e5_roll=-14, e5_splash=-12, e5_land=-14, e5_velvet=-14,
              e5_fireworks=-15, e5_frog=-16, e5_letterfall=-14, e5_lock=-13, e5_creak=-15,
              e5_water=-13, e5_shake=-15, e5_slide=-18, e5_airsip=-16, e5_float=-20, e5_flump=-14, e5_swirl=-16,
              e5_knock=-13, e5_boxride=-15, e5_sip=-18,
              correct=-16, pop=-14, ting=-15, clinks1=-15, clinks2=-15, sign_flip=-14, flip=-12, squish=-11, wind=-18,
              crickets=-21)
