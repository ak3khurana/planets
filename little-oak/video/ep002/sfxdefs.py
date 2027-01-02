"""Episode 2 sound effects for the fun pass ("What Is Money, Anyway?"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep002 e2_rumble e2_kathunk ...     (or every e2_ name: see SFX at the bottom)

All names start with e2_ so they never clash with the shared library or other episodes.
  cold open   e2_rumble (a giant boulder rolling over floorboards), e2_kathunk (the boulder lands on the Honest Scale:
              a heavy thunk, brass weights rattling, the pan's spring), e2_slide_up / e2_slide_down (slide whistle:
              the seed cake flies up and falls), e2_creak (the Honest Scale slowly tips), e2_splash_far (a faraway
              sploosh: the boulder reaches Willow Creek; later Felix's paper plane reaches the duck pond)
  act one     e2_chomp (Barnaby bites the claw off a Back Scratcher), e2_scribble (the Sheriff's tiny notebook),
              e2_whistle (the Sheriff whistles innocently, two notes), e2_poof_big (the flour cloud fills the shop),
              e2_sift (flour sifting down on everyone)
  act two     e2_record_scratch (Felix: "It's worthless!"), e2_fold (three crisp folds: the paper airplane),
              e2_plane (the paper airplane glides off, fluttering), e2_thump_foot (the Sheriff's happy foot thumps)
  tag         e2_tummy (Felix's tummy rumbles), e2_drip (one drop of ink from an empty pocket), e2_wheelbarrow
              (a squeaky wheelbarrow heaped with Fox Bucks)
"""
import numpy as np
from scipy import signal
from sfx import (SR, rng, T, noise, bp, lp, hp, dec, att, fade, place, buf, M, bell, chirp, sweep_noise, whoosh,
                 thump, click, wood)


def slide_whistle(f0, f1, d=.7):
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d)
    y = np.sin(2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 6 * t))) / SR)
    breath = bp(noise(d), 1500, 5000) * .05
    return (y * .6 + breath) * np.minimum(1, t * 25) * np.minimum(1, (d - t) * 12)


def rumble():
    # a big stone rolling: a low grinding roar that swells, with the knock of each floorboard joint
    d = 2.2; t = T(d)
    env = np.minimum(1, t / .25) * np.minimum(1, (d - t) / .5)
    roar = lp(noise(d), 180) * 2.2 + bp(noise(d), 150, 500) * .5 * (0.6 + .4 * np.sin(2 * np.pi * 3.1 * t))
    b = roar * env * .6
    for a in np.arange(.08, d - .3, .27):
        place(b, M(thump(rng.uniform(55, 75), .18, .8), wood(rng.uniform(180, 260), .08) * .3), a + rng.uniform(-.02, .02), .5)
    return b


def kathunk():
    b = buf(1.6)
    place(b, M(thump(48, .7, 1.4), lp(noise(.5), 900) * dec(.5, 9) * .6), 0, 1.0)            # KA-THUNK
    place(b, M(wood(300, .2), click(.02, 1500) * .5), 0, .7)
    for i in range(7):                                                                        # brass weights rattle
        place(b, bell(rng.uniform(900, 1600), .35, 11, ((1, 1), (2.4, .5), (3.9, .3))), .05 + i * .06 + rng.uniform(0, .02), .35)
    t = T(.7)                                                                                 # the pan's spring: boyoyoing
    place(b, np.sin(2 * np.pi * np.cumsum(140 * (1 + .6 * np.exp(-t * 5)) * (1 + .15 * np.sin(2 * np.pi * 16 * t))) / SR) * dec(.7, 5) * .5, .08)
    return b


def creak():
    d = 1.3; t = T(d)
    f = 240 + 90 * np.sin(np.pi * t / d)
    y = signal.sawtooth(2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(2 * np.pi * 21 * t))) / SR, .3)
    return bp(y, 400, 2400) * (0.3 + .7 * (np.sin(2 * np.pi * 7 * t) > 0)) * np.sin(np.pi * t / d) * .45


def splash_far():
    d = 1.6; b = buf(d)
    core = M(lp(noise(.5), 1400) * dec(.5, 7), thump(110, .3, .6) * .5)
    place(b, core, 0, .5)
    for _ in range(10):                                                                       # droplets, far away
        place(b, chirp(rng.uniform(900, 1700), rng.uniform(1800, 2600), .05) * dec(.05, 50), rng.uniform(.1, .8), rng.uniform(.05, .15))
    return lp(b, 2500) * .6                                                                   # distance: dull and soft


def chomp():
    b = buf(.5)
    place(b, M(wood(420, .09), bp(noise(.12), 1800, 6000) * dec(.12, 35) * .7, click(.01, 3000) * .6), 0, .9)   # crack
    for a in (.12, .2, .28):                                                                  # crunch, crunch
        place(b, bp(noise(.08), 1200, 5000) * dec(.08, 45) * .6, a + rng.uniform(0, .02), .6)
    return b


def scribble():
    d = .9; t = T(d)
    strokes = (np.sin(2 * np.pi * 7 * t) > -.2).astype(float)
    return bp(noise(d), 2500, 7000) * lp(strokes, 80) * np.sin(np.pi * t / d) * .35


def whistle():
    # an innocent, tuneless two-note whistle: "wheet... whoo"
    b = buf(1.1)
    for a, f0, f1, d in ((0, 1400, 1750, .35), (.45, 1500, 1050, .5)):
        t = T(d); f = f0 * (f1 / f0) ** (t / d)
        y = np.sin(2 * np.pi * np.cumsum(f * (1 + .01 * np.sin(2 * np.pi * 5 * t))) / SR) * np.minimum(1, t * 30) * np.minimum(1, (d - t) * 10)
        place(b, y * .45 + bp(noise(d), 1200, 3000) * .03, a)
    return b


def poof_big():
    d = 1.4; t = T(d)
    return M(lp(noise(d), 1600) * np.minimum(1, t * 40) * dec(d, 2.6) * .9, thump(70, .4, .8) * .6,
             hp(noise(d), 3500) * dec(d, 4) * .15)


def sift():
    d = 1.8; b = buf(d)
    for _ in range(40):
        place(b, bp(noise(.03), 4000, 9000) * dec(.03, 90), rng.uniform(0, d - .1), rng.uniform(.05, .2))
    return b + bp(noise(d), 3000, 8000) * .03 * np.sin(np.pi * T(d) / d)


def record_scratch():
    d = .5; t = T(d)
    f = 900 * (1 + .9 * np.sin(2 * np.pi * 3 * t))
    y = bp(noise(d), 500, 5000) * np.abs(np.sin(2 * np.pi * np.cumsum(f / 20) / SR)) * 1.2
    return M(y, signal.sawtooth(2 * np.pi * np.cumsum(f * .3) / SR) * .12) * dec(d, 3)


def fold():
    b = buf(.8)
    for a in (0, .22, .44):
        place(b, M(whoosh(.1, 1500, 4500, .3), bp(noise(.04), 2500, 7000) * dec(.04, 60) * .8, click(.01, 3500) * .4), a, .8)
    return b


def plane():
    d = 1.5; t = T(d)
    return whoosh(d, 350, 1800, .5) * .9 + bp(noise(d), 1500, 4500) * (np.sin(2 * np.pi * 19 * t) > .4) * .08 * np.sin(np.pi * t / d)


def thump_foot():
    b = buf(1.2)
    for i, a in enumerate((0, .2, .4, .6, .8)):
        place(b, M(thump(95, .14, .5), lp(noise(.05), 1000) * dec(.05, 60) * .4), a, .7 - i * .05)
    return b


def tummy():
    d = 1.3; t = T(d)
    f = 70 + 25 * np.sin(2 * np.pi * 1.3 * t) + 10 * np.sin(2 * np.pi * 7 * t)
    y = lp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, .5), 400) * (0.4 + .6 * np.abs(np.sin(2 * np.pi * 2.2 * t)))
    return y * np.sin(np.pi * t / d) * .7


def drip():
    return M(chirp(900, 2200, .06) * dec(.06, 40) * .5, bell(1900, .25, 18) * .3)


def wheelbarrow():
    d = 1.6; b = buf(d)
    for a in np.arange(0, d - .25, .4):                                                      # squeak... squeak...
        t = T(.18)
        place(b, np.sin(2 * np.pi * np.cumsum(1700 + 500 * np.sin(np.pi * t / .18)) / SR) * np.sin(np.pi * t / .18) * .3, a)
    return b + lp(noise(d), 500) * .08


SFX = {
    'e2_rumble': rumble, 'e2_kathunk': kathunk, 'e2_slide_up': lambda: slide_whistle(350, 1900, .6),
    'e2_slide_down': lambda: slide_whistle(1800, 300, .8), 'e2_creak': creak, 'e2_splash_far': splash_far,
    'e2_chomp': chomp, 'e2_scribble': scribble, 'e2_whistle': whistle, 'e2_poof_big': poof_big, 'e2_sift': sift,
    'e2_record_scratch': record_scratch, 'e2_fold': fold, 'e2_plane': plane, 'e2_thump_foot': thump_foot,
    'e2_tummy': tummy, 'e2_drip': drip, 'e2_wheelbarrow': wheelbarrow,
}
