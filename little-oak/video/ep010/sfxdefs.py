"""Episode 10 sound effects ("The Parable of the Talents", the Season 1 finale), synthesized with the helpers in
lib/sfx.py (noise, sines, inharmonic bell partials, Karplus-Strong plucks; no samples).

  python3 lib/sfx.py ep010 e10_mist e10_trowel ...     (or every e10_ name: see the list at the bottom)

All names start with e10_ so they never clash with the shared library or other episodes.
  cold open    e10_mist (dawn over the creek), e10_trowel (Hazel's little trowel), e10_sniff, e10_munch (a muffin)
  title        e10_partyhorn (the title letter's party blower)
  act one      e10_fair (Harvest Fair murmur), e10_snap (Ada's fingers), e10_shovel, e10_beetle (the Sheriff's suspect),
               e10_pots (flowerpots tipped out), e10_dig, e10_hat (the worm tips his hat), e10_sandwich (very old),
               e10_pour (berry-ade), e10_evening (late afternoon), e10_quickbreath, e10_breath_in, e10_breath_out,
               e10_hop (seven hops), e10_plink (two muddy coins), e10_cheer (the diggers), e10_townbell (the great bell)
  seed lab     e10_pot_tap, e10_pot_tip, e10_coin_soil, e10_grow (time-lapse sunflower), e10_counter (spinning numbers)
  ring window  e10_olives (wind in the olive leaves), e10_parchment, e10_quill, e10_sparkle_coins (five becomes ten),
               e10_soil (earth over the sack), e10_road (the light comes back along the far road), e10_lightdoor (the
               joy), e10_inkfade (the servant walks into shadow)
  act two      e10_chuckle (the crowd), e10_longbreath (Hazel), e10_creak (Grandpa lowering himself), e10_seedpacket,
               e10_seeds (scattered in a ring)
  owl          e10_scale (the talent lands on the balance)
  open loop    e10_snow, e10_spring (birdsong), e10_thunder, e10_rain, e10_creek (the flood), e10_bridge_creak,
               e10_bridge_groan, e10_splash, e10_drizzle, e10_bookclose (SEASON ONE)
  end          e10_bees (summer wildflowers)
"""
import numpy as np
from scipy import signal
from sfx import (rng, T, noise, bp, lp, hp, dec, att, place, buf, M, bell, chirp, pluck, sweep_noise, whoosh,
                 thump, click, wood, coin_clink, flap_fx)

SR = 48000


def env(d, a=.02, r=.1):
    t = T(d)
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


def swell(d, peak=.5, width=.08):
    """a smooth bump that peaks at peak*d."""
    t = T(d)
    return np.exp(-((t / d - peak) ** 2) / width)


def birdsong(d, n=6, lo=2600, hi=5200, seed_gain=.5):
    b = buf(d)
    for _ in range(n):
        a = rng.uniform(0, d - .5); f0 = rng.uniform(lo, hi); k = rng.integers(2, 5)
        for j in range(k):
            dd = rng.uniform(.05, .12)
            f1 = f0 * rng.uniform(.75, 1.35)
            place(b, chirp(f0, f1, dd) * np.sin(np.pi * T(dd) / dd) ** 2, a + j * (dd + .03), seed_gain * rng.uniform(.4, 1))
    return b


def voices(d, n=18, lo=180, hi=480, formants=((700, 1100), (1150, 1700)), am=0.0, seed=0):
    """a crowd of voice-like buzzes through vowel formants ('ahh'); am > 0 chops them into laughs (ha-ha-ha)."""
    r = np.random.default_rng(seed)
    t = T(d); out = np.zeros_like(t)
    for _ in range(n):
        f = r.uniform(lo, hi) * (1 + .04 * np.sin(2 * np.pi * r.uniform(4, 6.5) * t + r.uniform(0, 6)))
        f *= (1 + r.uniform(-.08, .12) * np.minimum(1, t / .3))
        x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR + r.uniform(0, 6))
        if am:
            rate = am * r.uniform(.8, 1.25)
            x *= np.clip(np.sin(2 * np.pi * rate * t + r.uniform(0, 6)), 0, 1) ** 1.5
        st = r.uniform(0, .25); g = (t > st).astype(float) * r.uniform(.4, 1)
        out += x * g
    y = sum(bp(out, a, b) for a, b in formants) + bp(noise(d), 1500, 4000) * .3 * n ** .5
    return y


def creak(d=.8, f=110, wob=30, seed=3):
    r = np.random.default_rng(seed)
    t = T(d)
    ff = f + wob * np.sin(2 * np.pi * 1.7 * t) + 8 * np.cumsum(r.standard_normal(len(t))) / np.sqrt(len(t))
    x = signal.sawtooth(2 * np.pi * np.cumsum(ff) / SR)
    stick = 0.55 + .45 * (np.sin(2 * np.pi * (18 + 6 * t) * t) > 0)          # stick-slip grain
    return bp(x, 300, 2400) * stick * np.sin(np.pi * t / d)


def soilpour(d=1.0, lo=300, hi=2500, grains=40):
    b = lp(noise(d), 900) * swell(d, .4, .12) * .5
    for _ in range(grains):
        place(b, bp(noise(.02), lo, hi) * dec(.02, 120), rng.uniform(0, d * .85), rng.uniform(.2, .7))
    return b


def ceramic(f=620, d=.35):
    return M(bell(f, d, 14, ((1, 1), (2.41, .5), (4.7, .25))), wood(f * .8, .08) * .6)


# ───────── cold open ─────────
def mist():
    d = 2.6
    return bp(noise(d), 150, 900) * env(d, .8, .8) * .3 + birdsong(d, 3, 2400, 3800, .25)


def trowel():
    d = .35
    rasp = bp(noise(d), 700, 3500) * (0.5 + .5 * np.abs(np.sin(2 * np.pi * 22 * T(d)))) * env(d, .02, .15)
    return M(rasp * .8, thump(130, .2, .4) * .4)


def sniff():
    b = buf(.45)
    for a, dd in ((0, .12), (.16, .2)):
        place(b, bp(noise(dd), 1200, 4500) * np.sin(np.pi * T(dd) / dd) ** 1.5, a, .8)
    return b


def munch():
    b = buf(.6)
    place(b, lp(noise(.15), 1500) * dec(.15, 20), 0, .7)
    for _ in range(9): place(b, click(.012, rng.uniform(1500, 4000)), rng.uniform(0, .25), rng.uniform(.2, .6))
    return b


# ───────── title ─────────
def partyhorn():
    d = .95; t = T(d)
    f = 360 + 90 * np.minimum(1, t / .25) - 40 * np.clip((t - .6) / .35, 0, 1)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f * (1 + .01 * np.sin(2 * np.pi * 30 * t))) / SR)
    x = bp(x, 400, 3500) * env(d, .03, .2)
    unroll = bp(noise(.35), 2500, 7000) * dec(.35, 8) * .25                  # the paper tongue unrolls
    return M(np.tanh(x * 1.6) * .6, unroll)


# ───────── act one ─────────
def fair():
    d = 4.2; t = T(d)
    murmur = voices(d, 16, 140, 320, ((500, 900), (1000, 1500)), am=3.2, seed=4) * .06
    murmur *= (0.75 + .25 * np.sin(2 * np.pi * .4 * t))
    flutter = bp(noise(d), 1500, 5000) * (0.4 + .6 * (np.sin(2 * np.pi * 9 * t) > .3)) * .04   # bunting in the breeze
    return (murmur + flutter) * env(d, .6, .8)


def snap():
    return M(click(.01, 3500) * 1.2, bp(noise(.06), 1800, 5200) * dec(.06, 70) * .6, thump(300, .05, .2) * .2)


def shovel():
    ring = bell(1180, .9, 5, ((1, 1), (2.63, .5), (4.1, .3), (5.9, .15))) * .45
    return M(ring, soilpour(.5, 300, 2000, 10) * .5)


def beetle():
    b = buf(.7)
    for k in range(10): place(b, click(.006, rng.uniform(3500, 6000)), k * .045 + rng.uniform(0, .01), rng.uniform(.3, .7))
    place(b, chirp(1800, 2600, .12) * dec(.12, 14) * .25, .5)                 # a tiny, offended squeak
    return b


def pots():
    b = buf(1.3)
    for a, f in ((0, 560), (.35, 690), (.7, 520)):
        place(b, ceramic(f, .35), a, .7); place(b, soilpour(.4, 300, 2200, 10) * .6, a + .05)
    return b


def dig():
    d = .42
    crunch = bp(noise(d), 400, 2600) * (0.6 + .4 * np.abs(np.sin(2 * np.pi * 35 * T(d)))) * env(d, .01, .25)
    return M(crunch * .8, thump(95, .3, .6) * .6)


def hat():
    return M(bell(2637, .5, 8, ((1, 1), (2.0, .3))) * .6, S_pop() * .5)


def S_pop():
    return M(chirp(1100, 280, .09) * dec(.09, 30), click(.01, 2000) * .6)


def sandwich():
    d = 1.1; b = buf(d)
    place(b, lp(noise(.4), 800) * dec(.4, 8) + sweep_noise(.4, 900, 250, .4) * dec(.4, 6) * .6, 0, .8)   # squelch
    t = T(.8)
    fly = lp(signal.sawtooth(2 * np.pi * np.cumsum(240 + 30 * np.sin(2 * np.pi * 5 * t)) / SR), 2000) * np.sin(np.pi * t / .8) * .2
    place(b, fly, .3)
    return b


def pour():
    d = 1.1; t = T(d)
    fc = 500 + 1100 * t / d                                              # the cup fills: the resonance rises
    x = noise(d); y = np.zeros_like(x); blk = 512
    for i in range(0, len(x), blk):
        f = fc[i]; seg = x[max(0, i - 2048):i + blk]
        yy = bp(seg, f * .85, f * 1.15)[-min(blk, len(x) - i):]; y[i:i + len(yy)] = yy
    glug = 0.7 + .3 * np.sin(2 * np.pi * 13 * t)
    return (y * glug + bp(noise(d), 3000, 8000) * .08) * env(d, .05, .2)


def evening():
    d = 3.4
    return bp(noise(d), 120, 700) * env(d, .8, .9) * .25 + birdsong(d, 4, 1800, 3200, .2)


def breath(d, rise=True):
    t = T(d)
    shape = np.sin(np.pi * t / d) ** 1.2
    f0, f1 = (900, 1900) if rise else (1700, 700)
    return sweep_noise(d, f0, f1, .6) * shape


def quickbreath():
    b = buf(.9)
    for k in range(4): place(b, breath(.16, k % 2 == 0) * .9, k * .2)
    return b


def hop():
    return M(thump(170, .16, .5) * .55, bp(noise(.12), 2000, 6000) * dec(.12, 30) * .25)


def plink():
    b = buf(.8)
    place(b, lp(noise(.18), 1000) * dec(.18, 18) * .5, 0)                  # wet earth
    place(b, bell(3136, .6, 7, ((1, 1), (2.32, .5), (4.05, .25))) * .7, .08)
    place(b, bell(3729, .5, 8, ((1, 1), (2.3, .4))) * .45, .2)
    return b


def cheer():
    d = 2.4; t = T(d)
    v = voices(d, 22, 200, 520, seed=7) * np.minimum(1, t / .12) * np.clip((d - t) / 1.6, 0, 1)
    claps = buf(d)
    for _ in range(40): place(claps, bp(noise(.02), 900, 3500) * dec(.02, 150), rng.uniform(.15, d - .4), rng.uniform(.3, .8))
    return v / (np.max(np.abs(v)) + 1e-9) + claps * .5


def townbell():
    d = 4.6; b = buf(d)
    parts = ((0.5, .6), (1, 1), (1.19, .55), (1.5, .4), (2, .5), (2.5, .25), (3, .2), (4.2, .1))
    for a, g in ((0, 1), (1.35, .8)):
        place(b, bell(196, 3.2, .9, parts, bright=.6), a, g)
    return b


# ───────── seed lab ─────────
def pot_tap():
    return ceramic(640, .3)


def pot_tip():
    d = 1.3; b = buf(d)
    place(b, bp(noise(.6), 600, 2500) * env(.6, .1, .2) * (0.6 + .4 * np.sin(2 * np.pi * 17 * T(.6))) * .4, 0)   # ceramic scrape
    place(b, soilpour(.8, 300, 2000, 25), .45)
    return b


def coin_soil():
    b = buf(.9)
    place(b, soilpour(.5, 300, 1800, 12) * .6, 0)
    place(b, M(bell(2800, .3, 20, ((1, 1), (2.3, .4))), thump(200, .12, .3) * .4) * .7, .35)   # a muffled clink
    return b


def grow():
    d = 2.2; t = T(d)
    rise = np.sin(2 * np.pi * np.cumsum(220 * (6 ** (t / d))) / SR) * np.sin(np.pi * t / d) * .25
    leaves = bp(noise(d), 2500, 7000) * (0.3 + .7 * (np.sin(2 * np.pi * (5 + 10 * t / d) * t) > .5)) * (t / d) * .35
    return rise + leaves + whoosh(d, 250, 3000, .8) * .5


def counter():
    b = buf(1.8); a = 0.0; gap = .03
    while a < 1.35:
        place(b, M(click(.006, 3200), wood(2400, .02) * .3), a, .6); a += gap; gap *= 1.06
    place(b, bell(2093, .8, 5) * .6, 1.4)
    return b


# ───────── ring window ─────────
def olives():
    d = 4.6; t = T(d)
    gust = 0.5 + .5 * np.sin(2 * np.pi * .3 * t - 1.2) ** 2
    rustle = bp(noise(d), 2200, 7000) * (0.5 + .5 * np.abs(np.sin(2 * np.pi * 7 * t))) * gust * .35
    return (rustle + bp(noise(d), 150, 600) * gust * .3) * env(d, 1.0, 1.0)


def parchment():
    d = 1.3; b = buf(d)
    for _ in range(26):
        dd = rng.uniform(.02, .07)
        place(b, bp(noise(dd), 1500, 6500) * dec(dd, 50), rng.uniform(0, d - .1) ** 1.2 / (d ** .2), rng.uniform(.2, .8))
    return b + bp(noise(d), 800, 3000) * swell(d, .4, .1) * .15


def quill():
    d = 1.7; b = buf(d)
    for a in (0, .42, .9, 1.25):
        dd = rng.uniform(.22, .32)
        stroke = bp(noise(dd), 2500, 8000) * (0.4 + .6 * np.abs(np.sin(2 * np.pi * 40 * T(dd)))) * np.sin(np.pi * T(dd) / dd)
        place(b, stroke, a, .7)
    return b


def sparkle_coins():
    b = buf(1.4)
    for k in range(10): place(b, coin_clink(), k * .07 + rng.uniform(0, .02), .5 + .04 * k)
    for k in range(6): place(b, bell(rng.uniform(4000, 6500), .4, 10, ((1, 1), (2.1, .3))), rng.uniform(.2, .9), .35)
    return b


def soil():
    return soilpour(1.2, 250, 1800, 30)


def road():
    d = 2.4; t = T(d)
    glow = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (196, 294, 392, 494)) * swell(d, .6, .12) * .12
    return glow + whoosh(d, 200, 1800, .6) * .6


def lightdoor():
    d = 2.8; t = T(d); b = buf(d)
    chord = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + .4 * np.sin(2 * np.pi * 2.003 * f * t) for f in (349, 440, 523, 698))
    b += chord * np.minimum(1, t / .9) * np.minimum(1, (d - t) / 1.0) * .12
    for i, f in enumerate([1397 * 2 ** (k / 12) for k in (0, 4, 7, 12, 16, 19, 24)]):
        place(b, bell(f, 1.0, 3.5), .3 + i * .08, .3)
    return b


def inkfade():
    d = 3.2; t = T(d)
    dark = sweep_noise(d, 900, 150, .5) * np.exp(-t * .9) * np.minimum(1, t / .3) * .7
    tone = np.sin(2 * np.pi * np.cumsum(110 * (1 - .12 * t / d)) / SR) * np.exp(-t * 1.1) * np.minimum(1, t / .5) * .25
    return dark + tone


# ───────── act two ─────────
def chuckle():
    d = 1.5; t = T(d)
    return voices(d, 14, 160, 380, ((550, 950), (1050, 1550)), am=5.5, seed=11) * np.minimum(1, t / .08) * np.clip((d - t) / .9, 0, 1)


def longbreath():
    b = buf(2.2)
    place(b, breath(1.0, True), 0)
    place(b, breath(1.1, False) * .85, 1.05)
    return b


def creak_fx():
    return M(creak(.9, 105, 25, 3) * .8, thump(70, .3, .3) * .25)


def seedpacket():
    b = buf(.7)
    for _ in range(30): place(b, click(.006, rng.uniform(2500, 6000)), rng.uniform(0, .45), rng.uniform(.2, .6))
    return b + bp(noise(.7), 1200, 4000) * env(.7, .05, .3) * .1          # crinkly paper


def seeds():
    d = 1.3; b = buf(d)
    for _ in range(45): place(b, click(.008, rng.uniform(1500, 4500)) * .8, rng.uniform(0, d - .1), rng.uniform(.15, .55))
    return place(b, whoosh(.5, 800, 2500, .3) * .3, 0)


# ───────── owl ─────────
def scale():
    b = buf(1.1)
    place(b, M(thump(90, .35, .6), wood(420, .15) * .7), 0)
    for k in range(6): place(b, coin_clink() * .4, .08 + k * .05 + rng.uniform(0, .02))   # the little chains jingle
    place(b, bell(1500, .6, 6, ((1, 1), (2.7, .4))) * .2, .25)
    return b


# ───────── open loop ─────────
def snow():
    d = 2.8; t = T(d)
    hush = bp(noise(d), 300, 1500) * env(d, .8, 1.0) * .25
    b = buf(d)
    for _ in range(7): place(b, bell(rng.uniform(3000, 5500), .8, 5, ((1, 1), (2.4, .2))), rng.uniform(.2, 2.2), .25)
    return hush + b


def spring():
    return birdsong(2.8, 10, 2400, 5600, .6) + bp(noise(2.8), 200, 900) * env(2.8, .6, .8) * .1


def thunder():
    d = 3.4; t = T(d)
    rumble = lp(noise(d), 160) * (0.6 + .4 * np.abs(np.sin(2 * np.pi * 1.3 * t))) * np.minimum(1, t / .15) * np.exp(-t * .9)
    crackle = hp(noise(.5), 1200) * dec(.5, 9) * .5
    b = rumble * 1.4; place(b, crackle, .05)
    return b


def rain(d=4.8, dens=260, g=1.0):
    t = T(d)
    b = bp(noise(d), 800, 7000) * .18 * env(d, .7, .8)
    for _ in range(int(dens * d)):
        place(b, bp(noise(.01), 2000, 8000) * dec(.01, 300), rng.uniform(0, d - .02), rng.uniform(.05, .3))
    return b * g


def creek():
    d = 5.6; t = T(d)
    roar = bp(noise(d), 120, 1400) * (0.7 + .3 * np.sin(2 * np.pi * .5 * t)) * np.minimum(1, t / 1.5) * .6
    b = roar + bp(noise(d), 1500, 5000) * .1 * np.minimum(1, t / 1.5)
    for _ in range(16):
        f = rng.uniform(250, 700)
        place(b, chirp(f, f * 1.8, .08) * dec(.08, 25) * .25, rng.uniform(.5, d - .2))   # gurgles
    return b * env(d, .1, .6)


def bridge_creak():
    return creak(1.2, 85, 35, 5)


def bridge_groan():
    return M(creak(1.7, 60, 18, 8) * .9, lp(noise(1.7), 200) * swell(1.7, .6, .1) * .4)


def splash():
    d = 1.6; b = buf(d)
    place(b, lp(noise(.9), 2500) * np.minimum(1, T(.9) / .01) * np.exp(-T(.9) * 4) + hp(noise(.9), 2500) * dec(.9, 5) * .5, 0)
    for a, f in ((.08, 140), (.3, 170), (.55, 120)): place(b, M(wood(f * 2, .2), thump(f, .25, .5) * .5), a, .6)   # boards
    return b


def drizzle():
    return rain(3.6, 70, .7)


def bookclose():
    return M(thump(85, .4, .6) * .9, wood(300, .15) * .5, lp(noise(.25), 1800) * dec(.25, 14) * .4)


# ───────── end ─────────
def bees():
    d = 5.4; b = buf(d)
    for k in range(4):
        dd = rng.uniform(1.5, 2.8); t = T(dd); f = rng.uniform(190, 250)
        z = lp(signal.sawtooth(2 * np.pi * np.cumsum(f + 25 * np.sin(2 * np.pi * rng.uniform(2, 4) * t)) / SR), 1600)
        place(b, z * np.sin(np.pi * t / dd) ** 2 * .3, rng.uniform(0, d - dd))
    return b + birdsong(d, 4, 2600, 4800, .25) + bp(noise(d), 150, 700) * env(d, .8, .8) * .08


SFX = {
    'e10_mist': mist, 'e10_trowel': trowel, 'e10_sniff': sniff, 'e10_munch': munch, 'e10_partyhorn': partyhorn,
    'e10_fair': fair, 'e10_snap': snap, 'e10_shovel': shovel, 'e10_beetle': beetle, 'e10_pots': pots, 'e10_dig': dig,
    'e10_hat': hat, 'e10_sandwich': sandwich, 'e10_pour': pour, 'e10_evening': evening,
    'e10_quickbreath': quickbreath, 'e10_breath_in': lambda: breath(1.1, True), 'e10_breath_out': lambda: breath(1.3, False),
    'e10_hop': hop, 'e10_plink': plink, 'e10_cheer': cheer, 'e10_townbell': townbell,
    'e10_pot_tap': pot_tap, 'e10_pot_tip': pot_tip, 'e10_coin_soil': coin_soil, 'e10_grow': grow, 'e10_counter': counter,
    'e10_olives': olives, 'e10_parchment': parchment, 'e10_quill': quill, 'e10_sparkle_coins': sparkle_coins,
    'e10_soil': soil, 'e10_road': road, 'e10_lightdoor': lightdoor, 'e10_inkfade': inkfade,
    'e10_chuckle': chuckle, 'e10_longbreath': longbreath, 'e10_creak': creak_fx, 'e10_seedpacket': seedpacket,
    'e10_seeds': seeds, 'e10_scale': scale,
    'e10_snow': snow, 'e10_spring': spring, 'e10_thunder': thunder, 'e10_rain': rain, 'e10_creek': creek,
    'e10_bridge_creak': bridge_creak, 'e10_bridge_groan': bridge_groan, 'e10_splash': splash, 'e10_drizzle': drizzle,
    'e10_bookclose': bookclose, 'e10_bees': bees,
}
