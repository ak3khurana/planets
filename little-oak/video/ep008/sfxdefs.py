"""Episode 8 sound effects ("Worth the Wait: The Power of Patience"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep008 e8_birds e8_shake ...     (or every e8_ name: see SFX at the bottom)

All names start with e8_ so they never clash with the shared library or other episodes.
  cold open   e8_birds (a bright morning square: sparrow chirps, a soft breeze), e8_shake (wingtip-and-paw handshake,
              very solemn), e8_plate (a little plate set on a wooden table), e8_slowstep (Grandpa's four-second step),
              e8_drip (one slow drop of honey), e8_glow (the cake's warm, sugary glow: a soft chord and a sparkle)
  title       e8_letter (a title letter lands, softly), e8_yawn (the last "W" stretches into a yawn)
  act one     e8_sniff (Sammy sniffs the cake), e8_jar_tap (Benny taps his glass till jar), e8_flop (Sammy flops
              face-down on the table)
  seed lab    e8_cloth (the cloth whisked off the cart), e8_rung1..4 (the Waiting Ladder's rungs light, a rising
              four-note marimba motif), e8_cup (a clear cup set upside down on a plate), e8_gulp, e8_leaves (the Old
              Oak's leaves stir as Grandpa touches the bark)
  ring window e8_fire (a small cooking fire), e8_bubble (thick stew bubbling), e8_sheep (a flock and its bells),
              e8_grain (grain poured into heaped sacks), e8_spoon (a wooden spoon scraping an empty clay bowl),
              e8_tentflap (a tent flap in the evening wind)
  act two     e8_breath (Sammy's deep breath), e8_turn (he turns his back on the cake), e8_steps (Ada and Barnaby
              stepping up to the counter), e8_till (the till jar: two coins, a happy little ring), e8_lift (the cup's
              edge lifted a crack: a thin glassy scrape), e8_cupdown (set down again), e8_shadow (Grandpa's long
              shadow falls: a low, warm swell), e8_munch (a big, happy bite)
  owl         e8_cicadas (cicadas pop up like popcorn and buzz a happy chorus)
  challenge   e8_timer (a kitchen timer wound up and ticking)
  open loop   e8_buzz (a leaf-phone buzzing on the nest), e8_dim (the colours dim: a soft downward shimmer)
"""
import numpy as np
from scipy import signal
from sfx import (SR, rng, T, noise, bp, lp, hp, dec, att, place, buf, M, bell, chirp, whoosh, thump, click, wood,
                 coin_clink, pad, flap_fx)


def sparrow(f=3600, n=3, gap=.11, g=.2):
    """a short run of sparrow chirps (quick downward sweeps)"""
    b = buf(n * gap + .15)
    for k in range(n):
        ff = f * rng.uniform(.92, 1.08)
        place(b, chirp(ff * 1.25, ff * .8, .07) * dec(.07, 30) * g, k * gap)
    return b


def birds():
    """a bright morning square: a soft breeze and a few sparrow calls near and far"""
    d = 4.5; t = T(d); b = buf(d)
    b += lp(noise(d), 600) * (0.6 + .4 * np.sin(2 * np.pi * .15 * t)) * .12
    for a, f, n, g in ((.3, 3800, 3, .22), (1.2, 3100, 2, .12), (2.0, 4200, 4, .2), (3.1, 3400, 2, .1), (3.6, 3900, 3, .16)):
        place(b, sparrow(f, n, rng.uniform(.09, .13), g), a)
    return b * np.minimum(1, t / .4) * np.minimum(1, (d - t) / 1.0)


def shake():
    """the handshake: a feathery wingtip meets a papery old paw, three slow pumps, then a satisfied 'ting'"""
    b = buf(1.6)
    for i, a in enumerate((0, .32, .64)):
        place(b, M(bp(noise(.12), 900, 4500) * np.sin(np.pi * T(.12) / .12) * .5, thump(160, .1, .3) * .35), a, 1 - i * .12)
    place(b, bell(2637, .9, 5, ((1, 1), (2.0, .3), (3.0, .1))) * .25, 1.0)
    return b


def plate():
    """a small ceramic plate set on a wooden table"""
    return M(wood(340, .12) * .6, bell(1760, .5, 10, ((1, 1), (2.7, .4), (5.1, .15))) * .35, thump(140, .12, .3) * .3)


def slowstep():
    """Grandpa's single step, four seconds long: a slow, papery lift-and-swing with a creak, then a soft, heavy pat"""
    d = 4.4; t = T(d)
    scrape = bp(noise(d), 300, 1400) * np.clip(np.sin(np.pi * np.clip(t / 3.7, 0, 1)), 0, None) ** 2 * .26
    creak = bp(signal.sawtooth(2 * np.pi * np.cumsum(72 + 14 * np.sin(2 * np.pi * .7 * t)) / SR), 300, 1500) * np.exp(-((t - 1.7) ** 2) / .5) * .07
    return scrape + creak + place(buf(d), M(thump(62, .45, .8) * .9, lp(noise(.2), 700) * dec(.2, 25) * .3), 3.85)


def drip():
    """one slow honey drop: a thick stretch, then a soft, round plip"""
    d = 1.4; t = T(d)
    stretch = lp(noise(d), 500) * np.exp(-((t - .4) ** 2) / .06) * .08
    tt = T(.3)
    plip = np.sin(2 * np.pi * np.cumsum(380 + 700 * (tt / .3) ** 1.5) / SR) * dec(.3, 16) * .5
    return stretch + place(buf(d), plip, .95)


def glow():
    """the seed cake's imagined glow: a warm, soft major chord swelling in, and a tiny sparkle"""
    d = 2.2; t = T(d)
    y = pad([523.25, 659.25, 783.99, 1046.5], d, .5, .8) * .22
    for i, f in enumerate((3136, 3951, 4699)):
        y = place(y, bell(f, .6, 7, ((1, 1), (2.0, .25))) * .12, .5 + i * .12)
    return y * np.minimum(1, t / .3)


def letter():
    """a title letter landing at Grandpa speed: a soft woody tock with a little felt thump"""
    return M(wood(rng.uniform(620, 700), .14) * .5, thump(120, .12, .4) * .3, bell(1318.5, .4, 9) * .12)


def yawn():
    """the last W yawns: a sleepy, slide-whistle sigh that rises, sags and settles"""
    d = 1.6; t = T(d)
    f = 420 + 260 * np.sin(np.pi * np.clip(t / 1.1, 0, 1)) - 140 * np.clip((t - 1.1) / .5, 0, 1)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + .25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8
    return lp(y, 1800) * env * .35 + bp(noise(d), 500, 2500) * env * .05


def sniff():
    """two quick sniffs and one long, dreamy one"""
    b = buf(1.5)
    for a, dd, g in ((0, .12, .6), (.2, .12, .7), (.45, .7, .8)):
        place(b, bp(noise(dd), 1800, 6000) * np.sin(np.pi * T(dd) / dd) * g, a)
    return b


def jar_tap():
    """a claw tapping a nearly-empty glass till jar: three little glassy tinks, the coins inside hardly rattle"""
    b = buf(1.2)
    for i, a in enumerate((0, .28, .56)):
        place(b, M(bell(2350 + rng.uniform(-30, 30), .5, 9, ((1, 1), (2.32, .4), (4.2, .15))) * .4, click(.01, 4000) * .3), a, 1 - i * .15)
    place(b, coin_clink() * .12, .6)
    return b


def flop():
    """a small, feathery, melodramatic flop onto the table"""
    return M(lp(noise(.35), 1200) * dec(.35, 14) * .6, thump(120, .25, .5) * .5, whoosh(.25, 600, 1800, .3) * .3)


def cloth():
    """the cloth whisked off the cart with a flourish"""
    return M(whoosh(.5, 500, 4000, .35) * .9, bp(noise(.5), 1200, 6000) * np.sin(np.pi * T(.5) / .5) * .25)


def rung(k):
    """a rung of the Waiting Ladder lights: a warm marimba note rising with each rung (B-flat, C, D, F), and a glint"""
    f = (466.16, 523.25, 587.33, 698.46)[k]
    def mar(ff, d=.9):
        t = T(d)
        return (np.sin(2 * np.pi * ff * t) + .3 * np.sin(2 * np.pi * ff * 4 * t) * np.exp(-t * 20)) * np.exp(-t * 6)
    return M(att(mar(f), .002) * .6, att(mar(f * 2, .5), .002) * .15, place(buf(.9), bell(f * 6, .4, 12, ((1, 1), (2.0, .3))) * .12, .05))


def cup():
    """a clear plastic-glass cup turned over and set on the plate: a hollow knock"""
    return M(wood(900, .08) * .4, bell(1240, .35, 14, ((1, 1), (2.4, .3))) * .35, lp(noise(.1), 1500) * dec(.1, 50) * .3)


def gulp():
    t = T(.35)
    g = np.sin(2 * np.pi * np.cumsum(260 - 140 * t / .35) / SR) * np.exp(-((t - .12) ** 2) / .004)
    return lp(g, 900) * .7 + place(buf(.35), click(.015, 1500) * .3, .05)


def leaves():
    """the Old Oak's leaves stir as Grandpa lays his hand on the bark: a long, soft rustle and a deep wooden creak"""
    d = 3.0; t = T(d)
    r = bp(noise(d), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * .5 * t)) * np.sin(np.pi * t / d) * .22
    creak = bp(signal.sawtooth(2 * np.pi * np.cumsum(55 + 8 * np.sin(2 * np.pi * .4 * t)) / SR), 200, 900) * np.exp(-((t - 1.0) ** 2) / .3) * .06
    return r + creak


def fire(d=4.0):
    """a small cooking fire: a soft roar and crackles"""
    t = T(d); b = lp(noise(d), 500) * .2
    for _ in range(40):
        place(b, bp(noise(.01), 1500, 7000) * dec(.01, 250) * rng.uniform(.2, .8), rng.uniform(0, d - .05))
    return b * np.minimum(1, t / .5) * np.minimum(1, (d - t) / 1.0)


def bubble():
    """thick red stew bubbling: slow, low, round blorps"""
    d = 3.0; b = buf(d)
    for _ in range(14):
        a = rng.uniform(0, d - .3); f = rng.uniform(140, 260)
        tt = T(.18)
        place(b, lp(np.sin(2 * np.pi * np.cumsum(f + 300 * (tt / .18) ** 2) / SR) * np.sin(np.pi * tt / .18), 900) * rng.uniform(.25, .5), a)
    return b


def sheep():
    """a flock streaming over the hills: soft bells, hooves, one gentle bleat"""
    d = 2.6; b = buf(d)
    for _ in range(9):
        place(b, bell(rng.uniform(650, 1050), .6, 7, ((1, 1), (2.1, .5), (3.3, .2))) * rng.uniform(.12, .28), rng.uniform(0, d - .6))
    for _ in range(14):
        place(b, M(wood(rng.uniform(250, 380), .05) * .25, lp(noise(.04), 900) * dec(.04, 60) * .15), rng.uniform(0, d - .1))
    t = T(.7)
    ble = signal.sawtooth(2 * np.pi * np.cumsum(440 + 30 * np.sin(2 * np.pi * 7 * t)) / SR) * (0.6 + .4 * np.sin(2 * np.pi * 7 * t))
    place(b, (bp(ble, 700, 1300) + bp(ble, 2200, 3000) * .5) * np.sin(np.pi * t / .7) ** .5 * .25, .8)
    return b * np.minimum(1, T(d) / .3)


def grain():
    """grain poured into a sack: a dry, hissing pour that thickens, then a soft settle"""
    d = 2.0; t = T(d)
    hiss = bp(noise(d), 2500, 9000) * np.minimum(1, t / .2) * np.minimum(1, (1.7 - t).clip(0) / .3) * .3
    body = lp(noise(d), 800) * np.minimum(1, t / .4) * np.minimum(1, (1.7 - t).clip(0) / .3) * .25
    return hiss + body + place(buf(d), lp(noise(.25), 600) * dec(.25, 14) * .4, 1.65)


def spoon():
    """a wooden spoon scraping an empty clay bowl, then set down in it"""
    b = buf(1.6)
    for a in (0, .45):
        dd = .35
        place(b, bp(noise(dd), 700, 3000) * np.sin(np.pi * T(dd) / dd) * .35, a)
    place(b, M(wood(520, .1) * .5, bell(620, .4, 10, ((1, 1), (2.5, .3))) * .2), 1.0)
    return b


def tentflap():
    """a tent flap lifting and falling in the evening wind"""
    d = 2.2; t = T(d)
    wind = lp(noise(d), 500) * np.sin(np.pi * t / d) * .2
    return wind + place(buf(d), M(flap_fx(.35, 9) * .5, lp(noise(.2), 900) * dec(.2, 20) * .3), .5) + place(buf(d), flap_fx(.3, 8) * .35, 1.3)


def breath():
    d = 1.4; t = T(d)
    inh = bp(noise(d), 500, 2500) * np.exp(-((t - .4) ** 2) / .04) * .5
    exh = bp(noise(d), 300, 1800) * np.exp(-((t - 1.05) ** 2) / .03) * .35
    return inh + exh


def turn():
    """Sammy turns his back on the cake: a feathery swish and a decisive little hop"""
    return M(whoosh(.4, 700, 2500, .3) * .7, place(buf(.6), thump(220, .08, .3) * .35, .32))


def steps():
    """two customers stepping up to the counter: light ant steps and heavier beaver pads"""
    b = buf(2.0)
    for i in range(8):
        place(b, M(click(.01, 3500) * .3, wood(1100, .03) * .12), i * .14)
    for i in range(4):
        place(b, M(lp(noise(.08), 700) * dec(.08, 30) * .4, thump(110, .1, .3) * .3), .1 + i * .36)
    return b


def till():
    """two coins land in the till jar with a happy glassy ring"""
    b = buf(1.2)
    place(b, M(bell(2350, .8, 6, ((1, 1), (2.32, .4), (4.2, .15))) * .4, coin_clink() * .3), 0)
    place(b, bell(3136, .6, 7, ((1, 1), (2.0, .3))) * .15, .15)
    return b


def lift():
    """the cup's edge lifted just a crack: a thin, tense glassy scrape"""
    d = 1.0; t = T(d)
    return M(bp(noise(d), 2500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / d) * .12, bell(1240, .5, 12) * .06)


def cupdown():
    return M(wood(900, .08) * .4, bell(1240, .3, 16, ((1, 1), (2.4, .3))) * .3)


def shadow():
    """a long shadow falls across the table: a low, warm swell (not scary), and a soft brush of wind"""
    d = 2.4; t = T(d)
    y = pad([116.54, 174.61, 233.08], d, 1.2, .8) * .4
    return y + lp(noise(d), 400) * np.sin(np.pi * t / d) * .08


def munch():
    """a big happy bite: a soft crumbly crunch and two chews"""
    b = buf(1.1)
    for _ in range(18):
        place(b, bp(noise(.015), 1200, 6000) * dec(.015, 140), rng.uniform(0, .18), rng.uniform(.3, .9))
    for a in (.45, .75):
        place(b, lp(noise(.12), 900) * np.sin(np.pi * T(.12) / .12) * .4, a)
    return b


def cicadas():
    """cicadas pop out of the ground like popcorn, then buzz a happy, rhythmic chorus"""
    d = 3.2; t = T(d); b = buf(d)
    for _ in range(10):
        place(b, M(thump(rng.uniform(300, 500), .06, .3) * .3, click(.01, 2500) * .4), rng.uniform(0, .9) ** 1.2)
    bz = bp(noise(d), 3500, 7000) * (0.5 + .5 * np.sign(np.sin(2 * np.pi * 22 * t))) * (0.6 + .4 * np.sin(2 * np.pi * 1.5 * t))
    return b + bz * np.clip((t - .8) / .6, 0, 1) * np.minimum(1, (d - t) / .6) * .18


def timer():
    """a kitchen timer wound up (a ratchet), then ticking"""
    d = 2.2; b = buf(d)
    for i in range(10):
        place(b, click(.008, 3000) * .5, i * .045)
    for i in range(7):
        place(b, M(click(.006, 4200) * .35, wood(2000, .02) * .12), .6 + i * .25)
    return b


def buzz():
    """a leaf-phone buzzing on the twigs of the nest"""
    d = 1.2; t = T(d)
    y = signal.square(2 * np.pi * 160 * t) * .25 + np.sin(2 * np.pi * 320 * t) * .2
    gate = ((t % .4) < .28).astype(float)
    return lp(y, 1200) * gate * .5 + bp(noise(d), 2000, 5000) * gate * .03


def dim():
    """the colours dim a little: a soft downward shimmer"""
    b = buf(1.8)
    for i, f in enumerate(np.geomspace(2800, 1200, 7)):
        place(b, bell(f, .8, 5, ((1, 1), (2.0, .2))) * .18 * (1 - i * .08), i * .14)
    return b


SFX = {
    'e8_birds': birds, 'e8_shake': shake, 'e8_plate': plate, 'e8_slowstep': slowstep, 'e8_drip': drip, 'e8_glow': glow,
    'e8_letter': letter, 'e8_yawn': yawn, 'e8_sniff': sniff, 'e8_jar_tap': jar_tap, 'e8_flop': flop, 'e8_cloth': cloth,
    'e8_rung1': lambda: rung(0), 'e8_rung2': lambda: rung(1), 'e8_rung3': lambda: rung(2), 'e8_rung4': lambda: rung(3),
    'e8_cup': cup, 'e8_gulp': gulp, 'e8_leaves': leaves, 'e8_fire': fire, 'e8_bubble': bubble, 'e8_sheep': sheep,
    'e8_grain': grain, 'e8_spoon': spoon, 'e8_tentflap': tentflap, 'e8_breath': breath, 'e8_turn': turn,
    'e8_steps': steps, 'e8_till': till, 'e8_lift': lift, 'e8_cupdown': cupdown, 'e8_shadow': shadow,
    'e8_munch': munch, 'e8_cicadas': cicadas, 'e8_timer': timer, 'e8_buzz': buzz, 'e8_dim': dim,
}
