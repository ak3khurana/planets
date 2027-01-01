"""Episode 7 sound effects ("The Three Jars: Give, Save, Spend"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep007 e7_capclink e7_jar_clink ...     (or every e7_ name: see SFX at the bottom)

All names start with e7_ so they never clash with the shared library or other episodes.
  cold open   e7_market (market-day bustle: soft animal chatter, baskets, a far bird), e7_hush (the hushed
              market under Sammy's song: breeze, far birds), e7_capclink (a coin into the
              upturned acorn cap: woody knock + small bright ring), e7_applause (a small crowd of animals clapping,
              a happy chirp), e7_sniffle (the field mouse)
  title       e7_jar_clink (a coin into a glass jar: a clear glassy ring, the episode's signature sound)
  act one     e7_rummage (canvas satchel), e7_teacup, e7_sock (soft flop), e7_harmonica (one little wheeze),
              e7_sandwich (a stale, crackly sandwich), e7_pinecone (tumbles and rolls), e7_flinch (Hazel's tiny gasp),
              e7_jar_set (a glass jar set down on wood)
  seed lab    e7_bee_zip (Bea zips in and lands), e7_flip (the jars swap round), e7_pouch (drawstring pouch)
  ring window e7_flock (sheep and goats with clonking bells), e7_bread (a crusty loaf broken), e7_pour (wine into a
              clay cup), e7_dove (wings settle, a soft coo), e7_sheaf (a sheaf of grain lifted), e7_stars (a starry
              twinkle), e7_oil (oil poured over the stone pillar)
  act two     e7_tiptoe (Felix slinks away), e7_breath (Sammy's brave breath), e7_heron_step (careful steps on roots),
              e7_roll (the coin rolls down), e7_basket (it lands softly among the scarves), e7_fluff (feathers fluff up),
              e7_shake (wing-and-hand shake)
  owl         e7_gulp (Hazel, off-screen), e7_bell_bike (a tiny bicycle bell), e7_drop (a honey drop into a cell),
              e7_highfive (two bees)
  challenge   e7_tape (a strip of tape pulled off the roll)
  recap       e7_frost (a frosty twinkle)
  open loop   e7_slowstep (Grandpa's four-second step: a long shuffle, then a soft thump)
"""
import numpy as np
from scipy import signal
from sfx import (SR, rng, T, noise, bp, lp, hp, dec, att, fade, place, buf, M, bell, chirp, sweep_noise, whoosh,
                 thump, click, wood, flap_fx)


def glass(f=2600, d=.9, k=5.0):
    """a small glass jar ringing: inharmonic partials with a shimmering beat"""
    t = T(d)
    y = np.zeros_like(t)
    for r, a in ((1, 1), (1.003, .6), (2.32, .45), (4.25, .22), (6.8, .1)):
        y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k * (1 + (r - 1) * .4))
    return att(y, .001)


def jar_clink():
    f = rng.uniform(2300, 3000)
    return M(glass(f, .9, 6) * .8, bell(rng.uniform(3600, 4600), .3, 16, ((1, 1), (2.3, .4))) * .45, click(.01, 5000) * .5)


def cap_clink():
    """a coin landing in a hollow acorn cap: a woody knock and a small, bright coin ring"""
    return M(wood(rng.uniform(520, 640), .14) * .9, bell(rng.uniform(3400, 4400), .4, 11, ((1, 1), (2.3, .5), (3.9, .25))) * .55)


def clap(d=.08):
    return bp(noise(d), 900, 4200) * dec(d, 70) + lp(noise(d), 700) * dec(d, 90) * .5


def applause():
    b = buf(2.6)
    for _ in range(70):                               # many small paws and wings, thinning out
        a = rng.uniform(0, 2.2) ** 1.3 / 2.2 ** .3
        place(b, clap(rng.uniform(.05, .09)), a, rng.uniform(.25, .7) * (1.2 - a / 2.6))
    place(b, M(chirp(2600, 3800, .08), chirp(3800, 3000, .1)) * dec(.1, 18) * .25, .5)   # a happy chirp
    place(b, chirp(3000, 4200, .12) * dec(.12, 14) * .2, 1.3)
    return b


def market():
    """market-day bustle, gentle: a murmur of small animal voices (formant-filtered noise bursts),
    basket creaks, a far bird, a cart wheel"""
    d = 5.5; b = buf(d)
    bed = bp(noise(d), 250, 1400) * (0.5 + .5 * np.abs(np.sin(2 * np.pi * .7 * T(d)))) * .25
    b += bed * np.minimum(1, T(d) / .6)
    for _ in range(26):                               # little syllables of chatter
        f = rng.uniform(300, 900); dd = rng.uniform(.08, .22)
        syl = bp(noise(dd), f, f * 2.2) * np.sin(np.pi * T(dd) / dd) * rng.uniform(.2, .5)
        place(b, syl, rng.uniform(0, d - .3))
    for a in (1.1, 3.4):                              # basket creak
        place(b, bp(signal.sawtooth(2 * np.pi * np.cumsum(140 + 40 * np.sin(2 * np.pi * 3 * T(.35))) / SR), 500, 2500) * np.sin(np.pi * T(.35) / .35) * .18, a)
    for a in (2.2, 2.45):                             # a far bird
        place(b, chirp(3200, 4200, .09) * dec(.09, 20) * .12, a)
    return b * np.minimum(1, (d - T(d)) / .8)


def hush():
    """the market hushed to listen (under Sammy's song): a soft breeze in the bunting, far birds, a leaf rustle now and then"""
    d = 24.5; b = buf(d); t = T(d)
    b += lp(noise(d), 700) * (0.6 + .4 * np.sin(2 * np.pi * .09 * t + 1.0)) * .22    # breeze
    for a in np.arange(1.2, d - 1.5, 2.9):                                              # far birds, a pair of chirps
        a = a + rng.uniform(-.5, .5); f = rng.uniform(2800, 3800)
        for k in range(2):
            place(b, chirp(f, f * 1.25, .08) * dec(.08, 22) * .07, a + k * .14)
    for a in (4.0, 11.0, 18.5):                                                          # a leaf rustle
        place(b, bp(noise(.5), 1500, 5000) * np.sin(np.pi * T(.5) / .5) * .06, a + rng.uniform(-.3, .3))
    return b * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5)


def sniffle():
    b = buf(.8)
    for a, g in ((0, .8), (.28, 1.0)):
        place(b, bp(noise(.16), 1500, 5000) * np.sin(np.pi * T(.16) / .16) * g, a)
    return b


def rummage():
    b = buf(2.0)
    for _ in range(14):                               # canvas rustles and soft knocks inside the satchel
        dd = rng.uniform(.08, .25)
        place(b, bp(noise(dd), 600, 3500) * np.sin(np.pi * T(dd) / dd) * rng.uniform(.3, .7), rng.uniform(0, 1.75))
    for a in (.5, 1.2):
        place(b, wood(rng.uniform(300, 500), .1) * .4, a)
    return b


def teacup():
    return M(bell(1870, .9, 7, ((1, 1), (2.6, .4), (4.9, .15))) * .6, wood(1200, .05) * .4, bell(2470, .6, 9) * .25)


def sock():
    return M(lp(noise(.25), 800) * dec(.25, 20), thump(110, .2, .3) * .4)


def harmonica():
    """one small, wheezy harmonica chord (two reeds beating), with a breathy attack"""
    d = .75; t = T(d)
    y = np.zeros_like(t)
    for f in (523.25, 659.25, 784.0):
        for det in (0, 3.5):
            y += signal.square(2 * np.pi * (f + det) * t, .35) * .12
    y = bp(y, 400, 4000) * np.minimum(1, t / .06) * np.minimum(1, (d - t) / .2)
    return y + bp(noise(d), 1500, 5000) * np.exp(-t * 6) * .12


def sandwich():
    """a very old sandwich: a dry, crusty crackle, then a comic creak as it is held up"""
    b = buf(1.1)
    for _ in range(22):
        place(b, bp(noise(.012), 2000, 7000) * dec(.012, 200), rng.uniform(0, .5), rng.uniform(.3, .9))
    place(b, bp(signal.sawtooth(2 * np.pi * np.cumsum(180 - 60 * T(.4)) / SR), 600, 2000) * np.sin(np.pi * T(.4) / .4) * .25, .55)
    return b


def pinecone():
    b = buf(1.6)
    for i, a in enumerate((0, .21, .39, .56, .72, .86, .98, 1.08, 1.16)):   # tumble out, then roll and slow
        place(b, M(wood(rng.uniform(350, 700), .07), click(.01, 2500) * .4), a, .9 - i * .08)
    return b


def flinch():
    return M(bp(noise(.22), 1200, 4500) * np.exp(-((T(.22) - .05) ** 2) / .003) * .6, chirp(900, 1500, .12) * dec(.12, 20) * .12)


def jar_set():
    return M(thump(150, .18, .3) * .5, wood(420, .12) * .5, glass(rng.uniform(1300, 1700), .6, 9) * .35)


def bee_zip():
    d = 1.3; t = T(d)
    f = 240 + 140 * np.exp(-t * 2.5) + 20 * np.sin(2 * np.pi * 5 * t)
    y = lp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), 1800) * (0.6 + .4 * np.sin(2 * np.pi * 41 * t))
    env = np.minimum(1, t / .15) * np.exp(-np.maximum(0, t - .8) * 7)
    return y * env * .5 + place(buf(d), M(thump(300, .08, .2) * .3, click(.01, 3000) * .3), .85)


def flip():
    return place(place(buf(.8), whoosh(.35, 700, 3500, .5), 0), M(jar_set() * .6, bell(2093, .5, 6) * .3), .32)


def pouch():
    b = buf(.9)
    place(b, bp(noise(.35), 800, 4000) * np.sin(np.pi * T(.35) / .35) * .5, 0)        # drawstring
    place(b, bell(4100, .3, 14, ((1, 1), (2.3, .4))) * .3, .4); place(b, bell(3700, .3, 14) * .25, .5)
    return b


def flock():
    """sheep and goats streaming home: clonking bells, soft hooves, one distant bleat"""
    d = 3.2; b = buf(d)
    for _ in range(12):
        f = rng.uniform(600, 1100)
        place(b, bell(f, .6, 7, ((1, 1), (2.1, .5), (3.3, .2))) * rng.uniform(.15, .35), rng.uniform(0, d - .6))
    for _ in range(18):
        place(b, M(wood(rng.uniform(250, 380), .05) * .3, lp(noise(.04), 900) * dec(.04, 60) * .2), rng.uniform(0, d - .1))
    t = T(.7)                                          # a bleat: buzzy tone with a fast wobble, formant-ish
    ble = signal.sawtooth(2 * np.pi * np.cumsum(420 + 30 * np.sin(2 * np.pi * 7 * t)) / SR) * (0.6 + .4 * np.sin(2 * np.pi * 7 * t))
    ble = (bp(ble, 700, 1300) + bp(ble, 2200, 3000) * .5) * np.sin(np.pi * t / .7) ** .5 * .3
    place(b, ble, 1.4)
    return b * np.minimum(1, T(d) / .3)


def bread():
    b = buf(.8)
    for _ in range(30):
        place(b, bp(noise(.015), 1500, 6000) * dec(.015, 150), rng.uniform(0, .35) ** 1.5 * 1.4, rng.uniform(.3, 1))
    place(b, lp(noise(.3), 900) * dec(.3, 12) * .4, .05)
    return b


def pour(d=1.8, lo=500, hi=1400):
    t = T(d); x = np.zeros_like(t)
    for _ in range(60):                               # bubbles rising in pitch as the cup fills
        a = rng.uniform(0, d - .1); f = lo + (hi - lo) * a / d + rng.uniform(-80, 80)
        place(x, chirp(f, f * 1.4, .05) * dec(.05, 50) * rng.uniform(.2, .5), a)
    x += bp(noise(d), 700, 3000) * .12
    return x * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .3)


def dove():
    b = buf(1.6)
    place(b, flap_fx(.45, 14) * .6, 0)
    t = T(.5)
    coo = np.sin(2 * np.pi * np.cumsum(430 - 60 * t / .5) / SR) * np.sin(np.pi * t / .5) ** 2 * .35
    place(b, lp(coo, 1200), .8)
    return b


def sheaf():
    return M(bp(noise(.5), 1500, 7000) * np.sin(np.pi * T(.5) / .5) * .5, lp(noise(.5), 600) * dec(.5, 8) * .2)


def stars():
    b = buf(2.2)
    for _ in range(16):
        place(b, bell(rng.uniform(3000, 6000), .5, 8, ((1, 1), (2.01, .3))) * rng.uniform(.15, .45), rng.uniform(0, 1.7))
    return b


def oil():
    return pour(2.2, 250, 600) * .8 + place(buf(2.2), bell(1568, 1.2, 3, ((1, 1), (2.0, .3))) * .12, 1.6)


def tiptoe():
    b = buf(1.6)
    for i in range(6):
        place(b, M(lp(noise(.06), 1200) * dec(.06, 45) * .5, wood(rng.uniform(700, 900), .03) * .2), i * .24, 1 - i * .12)
    return b


def breath():
    d = 1.2; t = T(d)
    inh = bp(noise(d), 500, 2500) * np.exp(-((t - .35) ** 2) / .03) * .5
    exh = bp(noise(d), 300, 1800) * np.exp(-((t - .9) ** 2) / .02) * .35
    return inh + exh


def heron_step():
    return M(wood(rng.uniform(200, 260), .12) * .6, lp(noise(.1), 900) * dec(.1, 40) * .35, bp(noise(.08), 2000, 5000) * dec(.08, 60) * .08)


def roll():
    d = 1.2; t = T(d)
    r = bp(noise(d), 2500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * (14 - 6 * t) * t)) * .25
    return r * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .3) + place(buf(d), cap_clink() * .6, 0)


def basket():
    return M(lp(noise(.3), 700) * dec(.3, 18) * .6, bell(3800, .35, 14, ((1, 1), (2.3, .4))) * .2)


def fluff():
    return M(whoosh(.5, 800, 3000, .3) * .8, lp(noise(.5), 2000) * np.sin(np.pi * T(.5) / .5) * .25, chirp(1400, 2400, .15) * dec(.15, 18) * .15)


def shake():
    b = buf(1.0)
    for a in (0, .2, .4):
        place(b, M(lp(noise(.07), 1500) * dec(.07, 50) * .6, thump(180, .08, .3) * .3), a)
    place(b, M(chirp(900, 1800, .12) * dec(.12, 18) * .25, bell(2637, .6, 6) * .25), .6)
    return b


def gulp():
    t = T(.35)
    g = np.sin(2 * np.pi * np.cumsum(260 - 140 * t / .35) / SR) * np.exp(-((t - .12) ** 2) / .004)
    return lp(g, 900) * .7 + place(buf(.35), click(.015, 1500) * .3, .05)


def bell_bike():
    b = buf(1.2)
    for a in (0, .16):
        place(b, bell(3100, .9, 4.5, ((1, 1), (2.7, .35), (5.2, .12))) * .6, a)
    return b


def drop():
    t = T(.4)
    return np.sin(2 * np.pi * np.cumsum(500 + 900 * (t / .4) ** 2) / SR) * dec(.4, 12) * .5 + place(buf(.4), bell(2800, .3, 10) * .3, .02)


def highfive():
    return M(bp(noise(.06), 1500, 6000) * dec(.06, 70), thump(400, .06, .2) * .3, place(buf(1.0), S_sparkle_small(), .05))


def S_sparkle_small():
    b = buf(.8)
    for _ in range(6):
        place(b, bell(rng.uniform(4000, 6500), .35, 11, ((1, 1), (2.1, .3))) * rng.uniform(.2, .5), rng.uniform(0, .4))
    return b


def tape():
    d = .9; t = T(d)
    return bp(noise(d), 1500, 7000) * (0.55 + .45 * np.sign(np.sin(2 * np.pi * (60 + 30 * t) * t))) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05) * .5


def frost():
    b = buf(1.6)
    for i, f in enumerate(np.geomspace(5200, 2600, 10)):
        place(b, bell(f, .6, 7, ((1, 1), (2.4, .3))) * .3, i * .09 + rng.uniform(0, .02))
    return b


def slowstep():
    """Grandpa's one step, four seconds long: a slow, scraping lift-and-swing, then a soft, heavy thump"""
    d = 4.4; t = T(d)
    scrape = bp(noise(d), 300, 1400) * np.clip(np.sin(np.pi * np.clip(t / 3.7, 0, 1)), 0, None) ** 2 * .3
    creak = bp(signal.sawtooth(2 * np.pi * np.cumsum(70 + 15 * np.sin(2 * np.pi * .8 * t)) / SR), 300, 1500) * np.exp(-((t - 1.6) ** 2) / .6) * .08
    return scrape + creak + place(buf(d), thump(60, .45, .8) * .9, 3.85)


SFX = {
    'e7_market': market, 'e7_hush': hush, 'e7_capclink': cap_clink, 'e7_applause': applause, 'e7_sniffle': sniffle,
    'e7_jar_clink': jar_clink, 'e7_rummage': rummage, 'e7_teacup': teacup, 'e7_sock': sock,
    'e7_harmonica': harmonica, 'e7_sandwich': sandwich, 'e7_pinecone': pinecone, 'e7_flinch': flinch,
    'e7_jar_set': jar_set, 'e7_bee_zip': bee_zip, 'e7_flip': flip, 'e7_pouch': pouch, 'e7_flock': flock,
    'e7_bread': bread, 'e7_pour': pour, 'e7_dove': dove, 'e7_sheaf': sheaf, 'e7_stars': stars, 'e7_oil': oil,
    'e7_tiptoe': tiptoe, 'e7_breath': breath, 'e7_heron_step': heron_step, 'e7_roll': roll, 'e7_basket': basket,
    'e7_fluff': fluff, 'e7_shake': shake, 'e7_gulp': gulp, 'e7_bell_bike': bell_bike, 'e7_drop': drop,
    'e7_highfive': highfive, 'e7_tape': tape, 'e7_frost': frost, 'e7_slowstep': slowstep,
}
