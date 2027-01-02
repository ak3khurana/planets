"""Episode 1 sound effects for the fun pass ("Who Owns the Garden?"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep001 e1_bong e1_kazoo ...     (or every e1_ name: see SFX at the bottom)

All names start with e1_ so they never clash with the shared library or other episodes.
  cold open   e1_bong (Sammy rings the clock-tower bell with his head), e1_slide_down / e1_slide_up (slide whistle),
              e1_shake (a wet-puppy glitter shake), e1_sneeze (Felix sneezes the glitter away), e1_tumbleweed (the
              standoff: dry wind and a rolling rustle), e1_harmonica (one lonesome western note, then a bend)
  act one     e1_dig (little paws in soft soil), e1_pour (water from a cap), e1_rustle (leaves), e1_sip (Grandpa's tea)
  act two     e1_kazoo (Felix's awful song), e1_squint (a tiny squeak as Hazel squints), e1_gulp (Felix), e1_boomerang
              (his own words fly round and bonk him), e1_bike_bell (the unicycle getaway), e1_knot (string pulled
              tight), e1_snort (Benny's snort-laugh)
  tag         e1_tiptoe (Felix sneaks back: pizzicato tiptoes)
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


def reed(f, d, vib=5.0, depth=.01, bright=.5):
    """a reedy, buzzy tone (harmonica / kazoo)"""
    t = T(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + depth * np.sin(2 * np.pi * vib * t))) / SR
    y = signal.sawtooth(ph, .5) * (1 - bright) + signal.square(ph, .35) * bright
    return lp(y, 3200) * np.minimum(1, t * 18) * np.minimum(1, (d - t) * 8)


def bong():
    b = buf(2.6)
    place(b, bell(196, 2.5, 1.1, ((1, 1), (2.0, .6), (2.76, .45), (5.4, .2))), 0, .9)
    place(b, thump(120, .25, 1.0), 0, .6)
    place(b, bell(880, .4, 8), .01, .25)
    return b


def shake():
    d = .9; t = T(d)
    am = (np.sin(2 * np.pi * 14 * t) > 0).astype(float)
    return bp(noise(d), 1800, 7000) * lp(am, 60) * np.sin(np.pi * t / d) * .7


def sneeze():
    b = buf(1.1)
    place(b, bp(noise(.35), 600, 2000) * np.linspace(0, 1, int(.35 * SR)) ** 2 * .4, 0)          # ah... (in-breath)
    place(b, M(bp(noise(.25), 1500, 6000) * dec(.25, 12), thump(160, .12, .8) * .5), .45)      # -CHOO
    for _ in range(8):
        place(b, bell(rng.uniform(4000, 7000), .3, 12), .5 + rng.uniform(0, .4), .2)          # glitter scatters
    return b


def tumbleweed():
    d = 2.2; t = T(d)
    wind = bp(noise(d), 300, 1200) * (0.5 + .5 * np.sin(np.pi * t / d)) * .4
    roll = bp(noise(d), 1500, 4500) * (np.sin(2 * np.pi * 5 * t) > .3) * .35 * np.sin(np.pi * t / d)
    return wind + roll


def harmonica():
    b = buf(1.8)
    place(b, reed(392, 1.0, 5, .012, .35) * .6, 0)
    t = T(.7); f = 392 * 2 ** (-2 * (t / .7) ** 2 / 12)
    place(b, lp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, .5), 2800) * np.minimum(1, (.7 - t) * 5) * .5, 1.0)
    return b


def dig():
    b = buf(.5)
    for a in (0, .12, .24):
        place(b, M(lp(noise(.1), 1500) * dec(.1, 30), bp(noise(.1), 2500, 6000) * dec(.1, 60) * .3), a, .8)
    return b


def pour():
    d = 1.2; b = buf(d)
    for _ in range(50):
        f = rng.uniform(900, 2400)
        place(b, chirp(f, f * 1.6, .04) * dec(.04, 60), rng.uniform(0, d - .1), rng.uniform(.15, .4))
    return b + bp(noise(d), 2000, 6000) * .05 * np.sin(np.pi * T(d) / d)


def rustle():
    d = .6
    return bp(noise(d), 2000, 8000) * (0.4 + .6 * np.abs(np.sin(2 * np.pi * 7 * T(d)))) * np.sin(np.pi * T(d) / d) * .6


def sip():
    d = .7; t = T(d)
    slurp = bp(noise(d), 800, 3000) * np.sin(np.pi * t / d) ** 2 * .5
    return M(slurp, chirp(700, 1100, .15) * dec(.15, 20) * .2, np.zeros(1))


def kazoo():
    # Felix's awful song: a wobbling kazoo under his voice (twinkle-twinkle, a semitone flat and sliding)
    notes = [(262, .35), (262, .35), (392, .35), (392, .35), (440, .35), (440, .35), (392, .7),
             (349, .35), (349, .35), (330, .35), (330, .35), (294, .35), (294, .35), (262, .7)]
    b = buf(sum(d for _, d in notes) + .3); a = 0
    for f, d in notes:
        place(b, reed(f * .97 * rng.uniform(.985, 1.015), d * .92, 7, .03, .7) * .45, a)
        a += d
    return b


def squint():
    return chirp(1800, 2600, .12) * dec(.12, 18) * .4


def gulp():
    return M(chirp(300, 120, .18) * dec(.18, 12) * .6, lp(noise(.18), 600) * dec(.18, 20) * .4)


def boomerang():
    b = buf(1.4)
    place(b, whoosh(.5, 500, 2500, .5), 0)
    place(b, whoosh(.5, 2500, 500, .5), .45)
    place(b, M(thump(240, .25, 1.2), bell(880, .5, 9, ((1, 1), (2.7, .4))) * .5), .95)
    return b


def bike_bell():
    b = buf(.8)
    for a in (0, .22):
        place(b, bell(2800, .45, 7, ((1, 1), (2.4, .5), (4.1, .2))), a, .6)
    return b


def knot():
    d = .3
    return M(bp(noise(d), 1500, 5000) * dec(d, 10) * .5, chirp(900, 2200, .15) * dec(.15, 14) * .2)


def snort():
    d = .3; t = T(d)
    return lp(signal.sawtooth(2 * np.pi * 95 * t) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)), 900) * np.sin(np.pi * t / d) * .6


def tiptoe():
    b = buf(2.0)
    for i, f in enumerate((392, 330, 392, 330, 440, 392)):
        place(b, M(bell(f, .25, 14, ((1, 1), (2, .3))), wood(f * 2, .05) * .4), i * .3, .5)
    return b


SFX = {
    'e1_bong': bong, 'e1_slide_down': lambda: slide_whistle(1800, 300, .8), 'e1_slide_up': lambda: slide_whistle(350, 1900, .6),
    'e1_shake': shake, 'e1_sneeze': sneeze, 'e1_tumbleweed': tumbleweed, 'e1_harmonica': harmonica,
    'e1_dig': dig, 'e1_pour': pour, 'e1_rustle': rustle, 'e1_sip': sip,
    'e1_kazoo': kazoo, 'e1_squint': squint, 'e1_gulp': gulp, 'e1_boomerang': boomerang, 'e1_bike_bell': bike_bell,
    'e1_knot': knot, 'e1_snort': snort, 'e1_tiptoe': tiptoe,
}
