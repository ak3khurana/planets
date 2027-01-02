"""Episode 5 sound effects ("Scarcity: Why We Can't Have Everything"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep005 e5_dig e5_plink ...      (or every e5_ name: python3 lib/sfx.py ep005 $(...))

All names start with e5_ so they never clash with the shared library or other episodes.
  willow (cold open and Act Two)   e5_creek (gentle babble bed), e5_rustle (willow leaves), e5_dig (paws in soil),
              e5_plink (a coin drops into the hole), e5_pat (soil patted flat), e5_pinecone (set on top, just so),
              e5_scurry (small paws away through leaves), e5_wobble (the pinecone rocks... and stays),
              e5_rewind (EARLIER THAT DAY), e5_hop (each of the seven hops), e5_gust (the wind rises),
              e5_roll (the pinecone tumbles down the bank), e5_splash (plop into Willow Creek), e5_frog (End tag)
  title       e5_scribble, e5_letterfall (the "W" drops off Hazel's clipboard)
  act one     e5_birds (morning at the Old Oak), e5_shudder (Sammy at "Fox Bucks"), e5_bubbles (thought bubbles
              crowding in, faster and faster), e5_bag (the paper bag inflates and deflates), e5_breath, e5_creak
              (Grandpa rising from his bench... slowly), e5_steps
  seed lab    e5_cards (the fan of want cards), e5_runout (no acorns left: a hollow "uh-oh"), e5_cricket (Grandpa's
              very long pause)
  ring window e5_sticks (dry sticks at the town gate), e5_flour (flour sifting into the bowl)
  act two     e5_crossout (Hazel crosses out the costume), e5_gulp, e5_lock (Fort-in-a-Box: "Unpickable!"),
              e5_startle (every rustle makes her jump), e5_leaf, e5_beetle, e5_land (Sammy lands)
  open loop   e5_velvet (the cloth whipped off the kit), e5_fireworks (small ones)
  fun pass (January 2027)
  cold open   e5_water (the watering can: SPLOOSH, then drips), e5_shake (Sammy shakes himself dry), e5_slide (slide
              whistle: Grandpa's stump shortcut), e5_airsip (a slurp from a teacup that isn't there)
  act one     e5_float (the worry bubbles lift them: a slow, wobbly rising whistle), e5_flump (soft landing in a heap)
  act two     e5_swirl (a playful gust full of leaves: the Vanisher), e5_knock (knock-knock on the Fort-in-a-Box),
              e5_boxride (the box sails off, bumping away over the hill)
  tag         e5_sip (a real sip of tea at last)
Everything is soft-edged: no sharp transients louder than the voices, no harsh highs (made-for-kids, calm pacing).
"""
import numpy as np
from scipy import signal
from sfx import (SR, rng, T, noise, bp, lp, hp, dec, att, fade, place, buf, M, bell, chirp, pluck, whoosh, sweep_noise,
                 thump, click, wood, flap_fx)


def env(d, a, r):
    """attack/release envelope over d seconds."""
    t = T(d)
    return np.clip(np.minimum(t / max(a, 1e-3), (d - t) / max(r, 1e-3)), 0, 1)


def soil(d=.09):
    return bp(noise(d), 300, 2600) * dec(d, 35)


def dig():
    b = buf(1.6)
    for i in range(11):
        place(b, soil(.1), i * .12 + rng.uniform(0, .03), rng.uniform(.5, 1.0))
    for _ in range(7):   # little clods landing
        place(b, M(thump(rng.uniform(150, 260), .08, .3) * .5, bp(noise(.05), 1500, 5000) * dec(.05, 60) * .35), rng.uniform(.1, 1.4), .6)
    return b


def plink():
    b = buf(.6)
    place(b, bell(3900, .45, 11, ((1, 1), (2.3, .45), (3.9, .2))), 0, .8)
    place(b, M(thump(120, .12, .4) * .6, lp(noise(.08), 1200) * dec(.08, 45) * .4), .06, .7)
    return b


def pat():
    b = buf(1.0)
    for a in (0, .28, .56):
        place(b, M(thump(110, .14, .4), lp(noise(.09), 1300) * dec(.09, 40) * .5), a, .8)
    return b


def pinecone():
    return place(place(M(wood(1100, .06), bp(noise(.18), 2000, 6000) * dec(.18, 22) * .18), wood(720, .08) * .6, .04), wood(900, .05) * .3, .2)


def scurry():
    b = buf(1.0)
    for i in range(14):
        place(b, bp(noise(.04), 1500, 6000) * dec(.04, 70), i * .055 + rng.uniform(0, .015), (1 - i / 16) * rng.uniform(.5, 1))
    return b


def rustle(d=2.2):
    am = lp(np.abs(rng.standard_normal(int(d * SR))), 18)
    return bp(noise(d), 1500, 7000) * (am / (am.max() + 1e-9)) * (.55 + .45 * np.sin(np.pi * T(d) / d)) * env(d, .3, .5)


def wobble():
    b = buf(1.0)
    for k, (a, f) in enumerate(((0, 900), (.2, 760), (.37, 880), (.52, 780), (.64, 850))):
        place(b, wood(f, .05), a, .9 * (1 - k * .17))
    return b


def rewind():
    d = 1.3; t = T(d)
    warble = np.sin(2 * np.pi * np.cumsum(1600 * (1 - .7 * t / d) * (1 + .06 * np.sin(2 * np.pi * 11 * t))) / SR) * .18
    sw = whoosh(d, 3500, 350, .6)[::-1]                                  # a swoosh played backwards
    return (sw + warble) * (t / d) ** 1.5 * env(d, .05, .08)


def creek(d=6.0):
    b = buf(d)
    for _ in range(int(d * 9)):
        f = rng.uniform(320, 900); g = rng.uniform(.15, .5)
        place(b, chirp(f, f * rng.uniform(1.4, 2.2), .05) * dec(.05, 45), rng.uniform(0, d - .1), g)
    wash = bp(noise(d), 400, 3000) * (.6 + .4 * np.sin(2 * np.pi * .3 * T(d))) * .12
    return (b + wash) * env(d, .6, .8)


def birds():
    b = buf(3.2)
    for a in (0.1, .9, 1.9, 2.5):
        f0 = rng.uniform(2600, 3600)
        for j in range(rng.integers(2, 5)):
            f = f0 * rng.uniform(.9, 1.25)
            place(b, chirp(f, f * rng.uniform(1.2, 1.6), .07) * np.sin(np.pi * T(.07) / .07), a + j * .09, rng.uniform(.25, .5))
    return b


def scribble(d=1.4):
    t = T(d)
    am = np.abs(np.sin(2 * np.pi * 4.5 * t + .6 * np.sin(2 * np.pi * 1.3 * t)))
    return bp(noise(d), 2000, 7000) * (.3 + .7 * am) * env(d, .05, .1) * .7


def pop(f=600):
    return M(chirp(f * .7, f * 2.0, .07) * dec(.07, 30), click(.008, 2500) * .4)


def bubbles():
    b = buf(12.5); t, gap, k = 0.0, .95, 0
    while t < 12.0:
        place(b, pop(450 + 45 * k), t, .5 + min(.4, k * .02)); t += gap; gap = max(.11, gap * .86); k += 1
    return b


def bag():
    b = buf(3.8)
    for c in (0, 1.85):
        place(b, lp(noise(.75), 1500) * np.sin(np.pi * T(.75) / .75) * .5, c)            # breath into the bag
        place(b, lp(noise(.7), 1100) * np.sin(np.pi * T(.7) / .7) * .35, c + .85)         # and out
        for _ in range(16):                                                               # paper crinkles
            place(b, bp(noise(.02), 2000, 6000) * dec(.02, 140), c + rng.uniform(0, 1.6), rng.uniform(.2, .6))
    return b


def breath():
    i = bp(noise(1.1), 500, 2600) * np.sin(np.pi * T(1.1) / 1.1) ** 1.5 * .6
    o = bp(noise(1.3), 300, 1500) * np.sin(np.pi * T(1.3) / 1.3) ** 1.2 * .7
    return place(place(buf(2.6), i, 0), o, 1.2)


def shudder():
    d = .8; t = T(d)
    feathers = bp(noise(d), 800, 4500) * (np.sin(2 * np.pi * 28 * t) > 0) * np.sin(np.pi * t / d)
    brr = lp(signal.sawtooth(2 * np.pi * 160 * t) * (np.sin(2 * np.pi * 30 * t) > 0), 900) * np.sin(np.pi * t / d) * .25
    return feathers * .6 + brr


def cards():
    b = buf(.9)
    for i in range(12):
        place(b, M(whoosh(.05, 1500, 4500, .3) * .7, click(.006, 3500) * .3), i * .05 + rng.uniform(0, .01), rng.uniform(.5, .9))
    return b


def runout():
    b = buf(1.0)
    place(b, M(wood(520, .3), bell(520, .4, 9, ((1, 1), (2.7, .2))) * .3), 0, .9)
    place(b, M(wood(390, .35), bell(390, .5, 7, ((1, 1), (2.7, .2))) * .3), .24, .9)
    return b


def cricket():
    b = buf(1.7)
    for a in (0, .95):
        for j in range(3):
            place(b, np.sin(2 * np.pi * 4500 * T(.04)) * np.sin(np.pi * T(.04) / .04), a + j * .055, .35)
    return b


def sticks():
    b = buf(1.0)
    for _ in range(7):
        place(b, M(wood(rng.uniform(900, 2400), .05), click(.008, 3000) * .3), rng.uniform(0, .7), rng.uniform(.4, .9))
    return b + bp(noise(1.0), 1500, 5000) * dec(1.0, 4) * .08


def flour():
    d = 1.4; t = T(d)
    return bp(noise(d), 1500, 6000) * (.5 + .5 * np.sin(2 * np.pi * 2.6 * t) ** 2) * env(d, .25, .5) * .6


def crossout():
    b = buf(.8)
    for a, d in ((0, .22), (.3, .2)):
        place(b, bp(noise(d), 1500, 6000) * env(d, .02, .05) * (.7 + .3 * np.sin(2 * np.pi * 14 * T(d))), a, .9)
    return place(b, wood(1800, .03), .58, .5)


def steps():
    b = buf(1.6)
    for i in range(8):
        place(b, M(thump(160, .08, .4) * .6, bp(noise(.06), 1500, 5000) * dec(.06, 50) * .3), i * .18 + rng.uniform(0, .02), .7 + .3 * (i % 2))
    return b


def gulp():
    d = .3; t = T(d)
    x = np.sin(2 * np.pi * np.cumsum(320 * np.exp(-t * 7) + 110) / SR) * np.sin(np.pi * t / d)
    return M(bp(x, 150, 900), click(.01, 900) * .3)


def startle():
    return M(chirp(600, 1900, .12) * env(.12, .01, .05) * .6, place(buf(.45), pluck(880, .35), .05, .5))


def leaf():
    d = 1.1; t = T(d)
    return bp(noise(d), 1500, 5000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 1.6 * t))) * env(d, .2, .4) * .5


def beetle():
    b = buf(.6)
    for i in range(7):
        place(b, click(.008, rng.uniform(4000, 6000)), i * .06 + rng.uniform(0, .01), rng.uniform(.4, .8))
    return b


def hop():
    return M(thump(120, .14, .5) * .7, bp(noise(.12), 1500, 5000) * dec(.12, 40) * .3)


def gust(d=4.6):
    t = T(d); sw = np.clip(t / 3.0, 0, 1) ** 2 * np.clip((d - t) / 1.4, 0, 1)
    whistle = np.sin(2 * np.pi * np.cumsum(520 + 140 * t / d + 25 * np.sin(2 * np.pi * .7 * t)) / SR) * .05
    return (bp(noise(d), 200, 1600) * (.7 + .3 * np.sin(2 * np.pi * .45 * t)) + whistle) * (.15 + .85 * sw)


def roll():
    b = buf(1.9); t, gap = 0.0, .22
    while t < 1.6:
        place(b, wood(rng.uniform(650, 1000), .05), t, rng.uniform(.4, .8)); t += gap * rng.uniform(.7, 1.2); gap = max(.08, gap * .9)
    return b + lp(noise(1.9), 400) * env(1.9, .2, .3) * .15


def splash():
    b = buf(1.4)
    place(b, M(lp(noise(.25), 700) * dec(.25, 16), thump(150, .15, .5) * .6), 0, .9)
    place(b, np.sin(2 * np.pi * np.cumsum(np.linspace(700, 280, int(.12 * SR))) / SR) * dec(.12, 25), .01, .5)
    for a in (.25, .45, .7):                                                               # a few bubbles
        place(b, chirp(380, 900, .05) * dec(.05, 40), a + rng.uniform(0, .05), .3)
    return b


def land():
    return place(place(buf(.9), flap_fx(.5, 18) * .7, 0), thump(140, .15, .5) * .6, .45)


def velvet():
    return place(M(whoosh(.4, 500, 3000, .5), bp(noise(.4), 800, 3000) * dec(.4, 6) * .2), click(.01, 2200) * .4, .36)


def fireworks():
    b = buf(2.6)
    for a in (0, .35, .75, 1.05):
        place(b, M(thump(rng.uniform(250, 340), .12, .6) * .6, bp(noise(.08), 800, 4000) * dec(.08, 40) * .5), a, .7)
        place(b, chirp(1500, 3000, .18) * env(.18, .02, .08) * .12, a - .2 if a > .2 else 0)   # a little whistle up
        for _ in range(10):                                                                # crackle
            place(b, click(.006, rng.uniform(2500, 5000)), a + rng.uniform(.08, .9), rng.uniform(.15, .4))
    return b


def frog():
    b = buf(2.0)
    for a in (0, .7):
        d = .35; t = T(d)
        x = lp(signal.sawtooth(2 * np.pi * 105 * t) * (np.sin(2 * np.pi * 26 * t) > -.2), 1100) * np.sin(np.pi * t / d)
        place(b, bp(x, 180, 1200), a, .7 if a == 0 else .5)
    return b


def letterfall():
    b = buf(1.1)
    place(b, chirp(1300, 420, .45) * env(.45, .02, .1) * .3, 0)
    place(b, M(wood(800, .08), click(.01, 2200) * .4), .45, .8)
    place(b, wood(900, .05), .62, .35)
    return b


def lock():
    return place(M(bell(500, .5, 8, ((1, 1), (2.4, .6), (3.9, .3))) * .5, thump(90, .2, .6) * .7, click(.012, 2500) * .5),
                 M(wood(1300, .04), click(.01, 3200)) * .5, .14)


def creak():
    d = .7; t = T(d)
    f = 100 + 30 * np.sin(2 * np.pi * 1.7 * t) + 10 * np.sin(2 * np.pi * 5.3 * t)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (.55 + .45 * (np.sin(2 * np.pi * 23 * t) > 0))
    return bp(x, 350, 2200) * np.sin(np.pi * t / d) * .6


# ───────────── fun pass (January 2027) ─────────────

def slide_whistle(f0, f1, d=.7, wob=.012):
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d)
    y = np.sin(2 * np.pi * np.cumsum(f * (1 + wob * np.sin(2 * np.pi * 6 * t))) / SR)
    breath = bp(noise(d), 1500, 5000) * .05
    return (y * .6 + breath) * np.minimum(1, t * 25) * np.minimum(1, (d - t) * 12)


def drip(f=1400):
    return chirp(f * .7, f * 1.6, .05) * dec(.05, 45) * .5


def water():
    """the watering can: a splashy pour (SPLOOSH) that thins to a trickle, then a few drips off a beak"""
    d = 1.5; t = T(d)
    pour = bp(noise(d), 500, 4500) * (np.clip(t / .03, 0, 1) * np.exp(-t * 2.2)) * (.7 + .3 * np.sin(2 * np.pi * 13 * t))
    b = buf(1.9)
    place(b, pour * .7, 0)
    place(b, M(lp(noise(.2), 900) * dec(.2, 14), thump(170, .12, .5) * .4), 0, .7)
    for a, f in ((1.0, 1500), (1.3, 1250), (1.62, 1400)):
        place(b, drip(f), a)
    return b


def shake():
    """a wet little shake, brrrrrr, droplets flicked everywhere"""
    d = .75; t = T(d)
    am = .5 + .5 * np.sign(np.sin(2 * np.pi * 22 * t))
    b = buf(1.1)
    place(b, bp(noise(d), 900, 5000) * lp(am, 60) * env(d, .05, .2) * .5, 0)
    for i in range(7):
        place(b, drip(rng.uniform(1100, 2000)), .12 + i * .13 + rng.uniform(0, .04), .5)
    return b


def slide():
    """Grandpa's shortcut: down the slide whistle, out of the knothole"""
    return slide_whistle(1500, 420, .7)


def airsip():
    """a long, hopeful slurp... of nothing, and a tiny squeak of surprise"""
    d = .55; t = T(d)
    slurp = bp(noise(d), 1800, 6000) * (.3 + .7 * np.abs(np.sin(2 * np.pi * 7 * t))) * env(d, .05, .15) * .35
    b = buf(.9)
    place(b, slurp, 0)
    place(b, chirp(900, 1500, .12) * env(.12, .02, .05) * .25, .6)
    return b


def float_up():
    """the worry bubbles lift off: a slow, wobbly, rising slide whistle (balloon-ish, gentle)"""
    return slide_whistle(300, 900, 2.6, wob=.03) * .8


def flump():
    """a soft landing in a heap: thump + rustle, nobody hurt"""
    b = buf(.9)
    place(b, thump(95, .3, 1.5) * .8, 0)
    place(b, bp(noise(.6), 1200, 6000) * dec(.6, 7) * .35, .02)
    return b


def swirl(d=1.8):
    """the Vanisher: a playful gust that rises and twirls away, full of leaves (no howl, nothing scary)"""
    t = T(d)
    sw = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    centre = 700 + 900 * np.sin(np.pi * t / d)
    x = sweep_noise(d, 400, 1800) * .6 + bp(noise(d), 300, 1400) * .4
    whistle = np.sin(2 * np.pi * np.cumsum(centre) / SR) * .035
    leaves = bp(noise(d), 2500, 7000) * (np.abs(np.sin(2 * np.pi * 5.5 * t)) ** 3) * .25
    return (x + whistle + leaves) * sw


def knock():
    """knock-knock on a sturdy box"""
    return place(place(buf(.5), M(wood(420, .1), thump(120, .08, .4) * .4), 0), M(wood(440, .1), thump(120, .08, .4) * .4), .18)


def boxride():
    """the Fort-in-a-Box sails off: quick bumpy wooden knocks that bounce away into the distance, a flap of the lid"""
    d = 2.6
    b = buf(d)
    place(b, whoosh(.6, 400, 1800, .4), 0)
    t, gap = .1, .16
    while t < 2.3:
        g = max(.08, 1 - t / 2.4)
        place(b, M(wood(rng.uniform(380, 520), .07), thump(110, .07, .4) * .3), t, .8 * g)
        t += gap * rng.uniform(.8, 1.3)
    place(b, flap_fx(.5, 9) * .4, .5)
    return lp(b, 5000)


def sip():
    """a real, contented sip of tea"""
    d = .45; t = T(d)
    return bp(noise(d), 1500, 5000) * (.3 + .7 * np.abs(np.sin(2 * np.pi * 5 * t))) * env(d, .06, .15) * .3


SFX = dict(e5_dig=dig, e5_plink=plink, e5_pat=pat, e5_pinecone=pinecone, e5_scurry=scurry, e5_rustle=rustle,
           e5_wobble=wobble, e5_rewind=rewind, e5_creek=creek, e5_birds=birds, e5_scribble=scribble,
           e5_bubbles=bubbles, e5_bag=bag, e5_breath=breath, e5_shudder=shudder, e5_cards=cards, e5_runout=runout,
           e5_cricket=cricket, e5_sticks=sticks, e5_flour=flour, e5_crossout=crossout, e5_steps=steps, e5_gulp=gulp,
           e5_startle=startle, e5_leaf=leaf, e5_beetle=beetle, e5_hop=hop, e5_gust=gust, e5_roll=roll,
           e5_splash=splash, e5_land=land, e5_velvet=velvet, e5_fireworks=fireworks, e5_frog=frog,
           e5_letterfall=letterfall, e5_lock=lock, e5_creak=creak,
           # fun pass
           e5_water=water, e5_shake=shake, e5_slide=slide, e5_airsip=airsip, e5_float=float_up, e5_flump=flump,
           e5_swirl=swirl, e5_knock=knock, e5_boxride=boxride, e5_sip=sip)
