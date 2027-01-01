"""Episode 9 sound effects ("The Secret of Contentment"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep009 e9_drain e9_scroll ...     (or every e9_ name: see SFX at the bottom)

All names start with e9_ so they never clash with the shared library or other episodes.
  cold open   e9_drain (colour draining out of the nest: a glassy shimmer sliding down), e9_scroll (a leaf-phone
              flick), e9_lantern (Hazel's lantern creaks and clinks), e9_flinch (Sammy startles)
  title       e9_like (a MagPics "like" blip), e9_shrug (the W's little shrug)
  act one     e9_banner (fair banners unfurl), e9_unveil (Felix whisks off the velvet), e9_promax (the swing's tinny
              jingle and whirr), e9_polish (Episode 3 flashback: the polishing cloth squeaks), e9_wagon (cheerful
              bell and creaking wheels), e9_gasp, e9_shuffle (Grandpa's slow tortoise steps)
  seed lab    e9_gauge (the brass gauge), e9_whistle (TWEEET!), e9_needle_up, e9_needle_down, e9_calendar,
              e9_tweet_tired (day seven's sad little tweet), e9_wilt (the Whistle Wilt: a drooping slide whistle),
              e9_gulp
  ring window e9_bark (a paw along the stump), e9_rome (a distant city at dusk), e9_chain, e9_quill, e9_foottap
              (the bored guard's sandal), e9_knock, e9_door, e9_bundle, e9_lamp (the lamp flares warmer),
              e9_key ("let in on a secret": a little key turns), e9_sparrow
  act two     e9_creek, e9_leaf, e9_pencil, e9_colorback (colour seeping back: a warm rising shimmer), e9_tag
  owl         e9_medal, e9_treadmill (a field mouse on a little treadmill), e9_sniff (the cartoon nose)
  open loop   e9_trowel (Hazel's tiny trowel), e9_owlhoot (an owl far away, not Professor Hoot)
"""
import numpy as np
from scipy import signal
from sfx import (rng, T, noise, bp, lp, hp, dec, att, place, buf, M, bell, chirp, pluck, sweep_noise, whoosh,
                 thump, click, wood, flap_fx, harp_gliss, MAJ)

SR = 48000


def env(d, a=.02, r=.1):
    """attack/release envelope of length d."""
    t = T(d)
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


def tone(f, d, kind='sine'):
    """a tone whose frequency f may be a number or an array (Hz per sample)."""
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(np.asarray(f, float), (int(d * SR),))) / SR
    if kind == 'square': return np.sign(np.sin(ph)) * .6
    if kind == 'saw': return signal.sawtooth(ph)
    if kind == 'tri': return signal.sawtooth(ph, .5)
    return np.sin(ph)


def creak(d=.5, f=95, wob=35):
    t = T(d)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f + wob * np.sin(2 * np.pi * 2.3 * t) + 10 * np.sin(2 * np.pi * 7.1 * t)) / SR)
    return bp(x, 400, 2200) * np.sin(np.pi * t / d) * (.6 + .4 * (np.sin(2 * np.pi * 23 * t) > 0))


def rustle(d, lo=1500, hi=6000, rate=18):
    """crisp, irregular rustling (dry leaves, paper, cloth)."""
    t = T(d); am = np.abs(np.sin(2 * np.pi * rate * t + 3 * np.sin(2 * np.pi * 2.7 * t))) ** 3
    return bp(noise(d), lo, hi) * (.25 + .75 * lp(am, 60)) * env(d, .03, .12)


# ───────── cold open ─────────
def drain():
    """colour draining: a little glassy cascade sliding downward over a soft, hollow downward breath."""
    d = 1.3; b = buf(d)
    for k in range(7):
        place(b, bell(2600 * 2 ** (-k * .2), .55, 6, ((1, 1), (2.01, .3), (3.4, .1))), k * .085, .55 - k * .05)
    b += sweep_noise(d, 2600, 500, .3) * env(d, .15, .6) * .25
    b += tone(np.geomspace(700, 260, int(d * SR)), d) * env(d, .1, .5) * .12
    return b


def scroll():
    d = .22
    return M(bp(noise(d), 1800, 6000) * np.exp(-((T(d) - .06) ** 2) / .0012) * .7, click(.008, 4200) * .5)


def lantern():
    b = buf(1.0)
    place(b, creak(.55, 160, 40) * .7, 0)
    place(b, bell(3150, .4, 12, ((1, 1), (2.7, .3))) * .35, .32)
    place(b, bell(3900, .3, 14) * .2, .48)
    return b


def flinch():
    b = buf(.6)
    place(b, flap_fx(.3, 22) * .7, 0)
    place(b, tone(np.geomspace(500, 1300, int(.16 * SR)), .16) * dec(.16, 14) * .3, .02)
    return b


# ───────── title ─────────
def like():
    b = buf(.5)
    for a, f in ((0, 988), (.07, 1480)):
        place(b, M(tone(f, .2) * dec(.2, 16), tone(f * 2, .2) * dec(.2, 30) * .2), a, .7)
    return b


def shrug():
    b = buf(.7)
    for a, (f0, f1) in ((0, (520, 600)), (.2, (600, 430))):
        place(b, tone(np.linspace(f0, f1, int(.16 * SR)), .16, 'tri') * env(.16, .01, .08) * .6, a)
    return b


# ───────── act one ─────────
def banner():
    d = .9; b = buf(d)
    place(b, flap_fx(.7, 11) * .9, 0)
    place(b, whoosh(.5, 300, 1400, .5) * .5, .1)
    place(b, rustle(.5, 600, 3000, 9) * .4, .3)
    return b


def unveil():
    b = buf(.9)
    place(b, whoosh(.5, 2200, 500, .5), 0)
    place(b, rustle(.45, 500, 2500, 14) * .7, .05)
    return b


def promax():
    """the PRO MAX: a cheap, tinny toy jingle (square waves through a tiny speaker) over a spinning whirr."""
    d = 1.8; b = buf(d)
    notes = [1047, 1319, 1568, 2093, 1568, 1319, 1568, 2093, 2637]
    for i, f in enumerate(notes):
        place(b, tone(f, .11, 'square') * env(.11, .004, .03), .05 + i * .12, .5)
    b = bp(b, 900, 4200, 3)                                   # tinny and hollow
    t = T(d)
    whirr = tone(380 + 140 * np.sin(2 * np.pi * 1.4 * t), d, 'saw') * (.5 + .5 * np.sin(2 * np.pi * 9 * t))
    b += bp(whirr, 500, 2500) * env(d, .2, .5) * .18
    for a in (.1, .6, 1.1): place(b, bell(rng.uniform(4000, 6000), .3, 12) * .25, a)
    return b


def polish():
    d = 1.0; b = buf(d)
    for a in (0, .35, .7):
        s = tone(1900 + 500 * np.sin(2 * np.pi * 6 * T(.26)), .26) * np.sin(np.pi * T(.26) / .26)
        place(b, s * .35 + rustle(.26, 2000, 7000, 30) * .5, a)
    return b


def wagon():
    d = 3.4; b = buf(d); t = T(d)
    for a in (0, .32, 1.6, 1.9):                               # ding-ding ... ding-ding
        place(b, bell(1760, 1.2, 3.2, ((1, 1), (2.42, .45), (4.05, .2))) * .55, a)
    for k in range(7):                                         # wheels creak round
        place(b, creak(.32, 120 + 15 * (k % 2), 25) * .35, .3 + k * .42)
    b += lp(noise(d), 180) * env(d, .5, .8) * .5               # the rumble on the cobbles
    for k in range(10): place(b, wood(rng.uniform(220, 320), .05) * .25, .25 + k * .3 + rng.uniform(0, .04))
    return b


def gasp():
    d = .42
    return (bp(noise(d), 1200, 5000) * .7 + bp(noise(d), 500, 1200) * .3) * (T(d) / d) ** 1.5 * np.minimum(1, (d - T(d)) * 25)


def shuffle():
    d = .9; b = buf(d)
    for a, g in ((0, 1), (.42, .8)):
        place(b, M(lp(noise(.3), 900) * env(.3, .04, .2) * .8, thump(90, .15, .3) * .5), a, g)
    return b


# ───────── seed lab ─────────
def gauge():
    return M(thump(220, .2, .3) * .6, bell(640, .9, 5, ((1, 1), (2.2, .5), (3.9, .2))) * .5,
             tone(1800 * (1 + .02 * np.sin(2 * np.pi * 18 * T(.6))), .6) * dec(.6, 8) * .12)


def whistle():
    """a bright pea whistle: TWEEEET!"""
    d = 1.0; t = T(d)
    f = 2950 * (1 + .035 * np.sin(2 * np.pi * 34 * t)) * (1 + .02 * np.minimum(1, t * 8))
    x = tone(f, d) + .25 * tone(2 * f, d) + bp(noise(d), 2500, 4500) * .12
    return x * np.minimum(1, t * 60) * np.minimum(1, (d - t) * 12)


def tweet_tired():
    d = .32; t = T(d)
    f = 2500 * (1 - .06 * t / d) * (1 + .015 * np.sin(2 * np.pi * 24 * t))
    return (tone(f, d) + bp(noise(d), 2000, 3500) * .2) * np.minimum(1, t * 40) * np.minimum(1, (d - t) * 10) * .7


def needle_up():
    d = .9; b = buf(d)
    place(b, tone(np.geomspace(260, 820, int(.38 * SR)), .38, 'tri') * env(.38, .02, .05) * .45, 0)
    tt = T(.5)
    place(b, tone(820 * (1 + .06 * np.sin(2 * np.pi * 11 * tt) * np.exp(-tt * 7)), .5) * dec(.5, 7) * .35, .38)
    place(b, M(click(.01, 3000), wood(1900, .04) * .6), .42)
    return b


def needle_down():
    d = 1.0; b = buf(d)
    place(b, tone(np.geomspace(720, 220, int(.6 * SR)), .6, 'tri') * env(.6, .02, .1) * .45, 0)
    tt = T(.35)
    place(b, tone(220 * (1 + .1 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 6)), .35) * dec(.35, 8) * .3, .6)
    place(b, wood(420, .08) * .5, .62)
    return b


def calendar():
    b = buf(.5)
    place(b, whoosh(.14, 1500, 4200, .4) * .8, 0)
    place(b, rustle(.12, 2500, 7000, 40) * .5, .02)
    place(b, wood(900, .05) * .5, .16)
    return b


def wilt():
    """the Whistle Wilt: a slide whistle that droops down and sags at the end."""
    d = 1.2; t = T(d)
    f = 1250 * (330 / 1250) ** ((t / d) ** .8) * (1 + .03 * np.sin(2 * np.pi * 6 * t))
    return (tone(f, d) + .15 * tone(2 * f, d) + bp(noise(d), 800, 3000) * .05) * np.minimum(1, t * 30) * np.minimum(1, (d - t) * 6) * .6


def gulp():
    b = buf(.5)
    place(b, tone(np.geomspace(380, 140, int(.16 * SR)), .16) * env(.16, .005, .06) * .7, 0)
    place(b, M(lp(noise(.08), 700) * dec(.08, 40) * .5, tone(np.geomspace(300, 700, int(.06 * SR)), .06) * dec(.06, 40) * .3), .18)
    return b


# ───────── ring window ─────────
def bark():
    d = 1.2; t = T(d)
    grit = (rng.random(int(d * SR)) < .012).astype(float)
    return (bp(noise(d), 250, 1400) * .5 + bp(lp(grit, 3000), 600, 3000) * 2.0) * env(d, .15, .4) * (.7 + .3 * np.sin(2 * np.pi * 1.1 * t))


def rome():
    """a distant city at dusk: a soft murmur, a cart's wheels far off, a dove cooing on a roof."""
    d = 4.5; b = buf(d); t = T(d)
    b += bp(noise(d), 250, 900) * (.6 + .4 * np.sin(2 * np.pi * .4 * t) ** 2) * env(d, 1.0, 1.2) * .4
    for k in range(9): place(b, wood(rng.uniform(260, 340), .05) * .18, 1.2 + k * .33 + rng.uniform(0, .05))
    for a in (.6, 3.0):                                        # coo-OO-oo
        for j, (f, dd) in enumerate(((440, .18), (520, .32), (420, .26))):
            place(b, lp(tone(f * (1 + .02 * np.sin(2 * np.pi * 5 * T(dd))), dd), 1200) * env(dd, .04, .1) * .25, a + j * .2)
    return lp(b, 3500)


def chain():
    d = 1.3; b = buf(d)
    for k in range(9):
        f = rng.uniform(1100, 2600)
        place(b, bell(f, .35, 14, ((1, 1), (2.31, .6), (3.73, .3))) * rng.uniform(.3, .8), k * .1 + rng.uniform(0, .04))
    place(b, bp(noise(.9), 900, 4000) * env(.9, .05, .3) * .25 * (.5 + .5 * np.abs(np.sin(2 * np.pi * 7 * T(.9)))), .1)
    place(b, thump(140, .2, .4) * .4, .85)
    return b


def quill():
    d = 1.6; t = T(d)
    strokes = (np.sin(2 * np.pi * 3.2 * t + 2 * np.sin(2 * np.pi * .9 * t)) > -.2).astype(float)
    return bp(noise(d), 3000, 8500) * lp(strokes, 40) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 21 * t))) * env(d, .05, .2) * .6


def foottap():
    b = buf(.8)
    for a in (0, .36):
        place(b, M(thump(170, .12, .3) * .7, lp(noise(.05), 2500) * dec(.05, 60) * .4), a)
    return b


def knock():
    b = buf(1.0)
    for a in (0, .2, .4):
        place(b, M(wood(230, .2), thump(110, .18, .4) * .6, lp(noise(.03), 2500) * dec(.03, 90) * .3), a, .9)
    return b


def door():
    b = buf(1.4)
    place(b, creak(1.0, 85, 30) * .7, 0)
    place(b, whoosh(.8, 200, 900, .5) * .3, .3)
    return b


def bundle():
    b = buf(.8)
    place(b, M(thump(120, .25, .5) * .7, wood(300, .1) * .4), .1)
    place(b, rustle(.5, 700, 3500, 12) * .5, 0)
    return b


def lamp():
    d = 1.4; b = buf(d)
    b += lp(noise(d), 600) * np.exp(-((T(d) - .25) ** 2) / .02) * .5          # fwoomp
    place(b, M(*[bell(f, 1.0, 3) * .2 for f in (784, 988, 1175, 1568)]), .2)  # a warm glow
    return b


def key():
    b = buf(.8)
    place(b, M(click(.01, 3800), bell(4200, .12, 30) * .4), 0)
    for k in range(4): place(b, M(click(.006, 3000), wood(2600, .02) * .3) * .5, .12 + k * .045)
    place(b, M(wood(900, .08), bell(2200, .3, 14) * .3, thump(260, .08, .3) * .4), .36)
    return b


def sparrow():
    d = 1.4; b = buf(d)
    for a in (0, .18, .5, .66, .82):
        dd = rng.uniform(.06, .1)
        f = np.linspace(rng.uniform(3800, 4800), rng.uniform(5200, 6400), int(dd * SR))
        place(b, tone(f * (1 + .05 * np.sin(2 * np.pi * 90 * T(dd))), dd) * np.sin(np.pi * T(dd) / dd), a, rng.uniform(.4, .7))
    return b


# ───────── act two ─────────
def creek():
    """a babbling creek: a bed of water noise with lots of tiny bubbles and trickles."""
    d = 5.0; b = buf(d); t = T(d)
    b += (bp(noise(d), 400, 2500) * .35 + bp(noise(d), 2500, 6000) * .08) * (.75 + .25 * np.sin(2 * np.pi * .7 * t)) * env(d, .8, 1.0)
    for _ in range(110):
        dd = rng.uniform(.02, .06); f0 = rng.uniform(350, 1300)
        place(b, tone(np.linspace(f0, f0 * rng.uniform(1.3, 2.0), int(dd * SR)), dd) * np.sin(np.pi * T(dd) / dd), rng.uniform(.2, d - .2), rng.uniform(.05, .22))
    return b


def leaf():
    return rustle(.55, 1200, 6500, 15)


def pencil():
    d = .55; t = T(d)
    strokes = np.abs(np.sin(2 * np.pi * 7.5 * t)) ** 2
    return bp(noise(d), 1800, 6000) * (.2 + .8 * strokes) * env(d, .02, .08) * .7


def colorback():
    """colour seeping back: a warm pentatonic harp rising, a soft swell and a glimmer on top."""
    d = 1.8; b = buf(d)
    place(b, harp_gliss(MAJ(392, 9), .07, 1.2) * .7, 0)
    b += M(*[tone(f, d) for f in (392, 494, 587)]) * env(d, .6, .7) * .06
    for a in (.7, 1.0, 1.3): place(b, bell(rng.uniform(2600, 3600), .4, 9) * .2, a)
    return lp(b, 4200, 4)                                     # warm, not glassy


def tagdangle():
    b = buf(.8)
    for a in (0, .25, .5): place(b, M(flap_fx(.18, 26) * .5, click(.012, 2600) * .5), a)
    return b


# ───────── owl's deep dive ─────────
def medal():
    b = buf(1.2)
    place(b, bell(2350, .8, 6, ((1, 1), (2.6, .4), (4.3, .2))) * .5, 0)
    place(b, bell(2780, .6, 8) * .3, .35)
    place(b, rustle(.5, 1500, 5000, 20) * .3, .1)
    return b


def treadmill():
    d = 2.2; t = T(d); b = buf(d)
    b += lp(tone(95 + 3 * np.sin(2 * np.pi * .5 * t), d, 'saw'), 500) * env(d, .3, .4) * .3
    b += bp(noise(d), 800, 2500) * .06 * env(d, .3, .4)
    for k in range(int(d * 8)): place(b, M(wood(rng.uniform(1700, 2100), .025) * .3, click(.006, 3500) * .2), .1 + k / 8)
    return b


def sniff():
    b = buf(1.0)
    for a, dd in ((0, .12), (.18, .12), (.36, .3)):
        place(b, bp(noise(dd), 1200, 5500) * (T(dd) / dd) * np.minimum(1, (dd - T(dd)) * 40) * .7, a)
    return b


# ───────── open loop ─────────
def trowel():
    d = .7; b = buf(d)
    grit = (rng.random(int(.45 * SR)) < .02).astype(float)
    place(b, (bp(noise(.45), 500, 3000) * .4 + bp(lp(grit, 4000), 1000, 4000) * 2.2) * env(.45, .02, .2), 0)
    place(b, M(lp(noise(.2), 500) * dec(.2, 18) * .6, thump(110, .15, .3) * .4), .45)
    return b


def owlhoot():
    """an owl far away: hoo... hoo-hoo, soft and dark (distance-filtered)."""
    d = 1.6; b = buf(d)
    for a, dd, f in ((0, .45, 370), (.62, .22, 350), (.9, .5, 345)):
        tt = T(dd)
        x = tone(f * (1 + .03 * np.sin(np.pi * tt / dd)) * (1 + .006 * np.sin(2 * np.pi * 6 * tt)), dd) + .2 * tone(2 * f, dd)
        place(b, x * np.sin(np.pi * tt / dd) ** 1.5 + bp(noise(dd), 300, 900) * .05, a)
    return lp(b, 1500)


SFX = dict(
    e9_drain=drain, e9_scroll=scroll, e9_lantern=lantern, e9_flinch=flinch, e9_like=like, e9_shrug=shrug,
    e9_banner=banner, e9_unveil=unveil, e9_promax=promax, e9_polish=polish, e9_wagon=wagon, e9_gasp=gasp,
    e9_shuffle=shuffle, e9_gauge=gauge, e9_whistle=whistle, e9_tweet_tired=tweet_tired, e9_needle_up=needle_up,
    e9_needle_down=needle_down, e9_calendar=calendar, e9_wilt=wilt, e9_gulp=gulp, e9_bark=bark, e9_rome=rome,
    e9_chain=chain, e9_quill=quill, e9_foottap=foottap, e9_knock=knock, e9_door=door, e9_bundle=bundle,
    e9_lamp=lamp, e9_key=key, e9_sparrow=sparrow, e9_creek=creek, e9_leaf=leaf, e9_pencil=pencil,
    e9_colorback=colorback, e9_tag=tagdangle, e9_medal=medal, e9_treadmill=treadmill, e9_sniff=sniff,
    e9_trowel=trowel, e9_owlhoot=owlhoot,
)
