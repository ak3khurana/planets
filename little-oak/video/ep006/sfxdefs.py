"""Episode 6 sound effects (synthesized like the series library: noise, sines, bells, plucks; no samples).

  python3 lib/sfx.py ep006 <names>      (all of them: python3 lib/sfx.py ep006 $(python3 -c "import sys; sys.path.insert(0,'ep006'); import sfxdefs; print(*sfxdefs.SFX)"))

Every name starts with e6_. Levels are set in ep006/score.py (SFX_DB).
  the pouch and the moth  e6_pouch (cloth pouch shaken), e6_moth (a tiny soft wing patter, drifting away)
  the rewind gag          e6_rewind (a wobbly tape-spool warble, backwards)
  Felix's kit             e6_cart, e6_velvet, e6_fireworks (soft puffs and crackle), e6_bling, e6_page, e6_snatch,
                          e6_crumple (the blueprint), e6_shudder (a comic brrr), e6_gulp, e6_pack
  the ghost tag           e6_dim (lab lights), e6_ghost / e6_ghost2 (a silly theremin "Ooooooo", friendly, never
                          scary), e6_ghost_turn (a soft spooky shimmer)
  the Ring Window         e6_nile (water and reeds), e6_platter (gold), e6_brickyard (dusty wind, far-off bricks),
                          e6_cup_down (the golden cup set down on marble), e6_sand_steps (footprints leading away)
  Benny's Berry-ade       e6_cups, e6_saw, e6_ratchet, e6_paint, e6_squirt, e6_leaf, e6_cricket, e6_bell,
                          e6_squeeze (the Squeeze-o-Matic), e6_pour, e6_sip, e6_coinflip, e6_willow, e6_till
  the library             e6_quill, e6_glass (a gentle crack and tinkle), e6_waggle (the bee's dance), e6_bookfall,
                          e6_mmhm (Bea's muffled happy buzz)
  everything else         e6_birds, e6_rustle, e6_rummage, e6_wipe, e6_sign_creak
  fun pass (Jan 2027)     e6_split, e6_sproing, e6_wobble (two Bennys), e6_pogo, e6_launch (Felix's coil-spring exit),
                          e6_goggles, e6_squeak (the twist), e6_swap (the magpies' trading blur)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../lib')
from sfx import *  # noqa: F401,F403  (helpers: T, noise, bp, lp, hp, dec, att, fade, place, buf, M, bell, chirp, pluck, whoosh, thump, click, wood, coin_clink, sweep_noise)
import numpy as np  # noqa: E402
from scipy import signal  # noqa: E402

R = np.random.default_rng(606)


def env(d, a, r):
    """attack/release envelope over d seconds."""
    t = T(d)
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


def rustle(d, dens=60, lo=1500, hi=7000, a=.05, r=.2):
    b = buf(d)
    for _ in range(int(dens * d)):
        at = R.uniform(0, max(.01, d - .06)); L = R.uniform(.01, .05)
        place(b, bp(noise(L), lo, hi) * dec(L, R.uniform(40, 120)), at, R.uniform(.2, 1))
    return b * env(d, a, r)


def tone(freq_t, d):
    """a sine whose frequency follows the array freq_t (Hz per sample)."""
    return np.sin(2 * np.pi * np.cumsum(freq_t) / SR)


def scuff(g=1.0):
    d = .22
    return M(lp(bp(noise(d), 250, 2600), 2800) * dec(d, 18) * .6, thump(R.uniform(60, 80), .2, .4) * .35) * g


SFX = {}

# ── the pouch and the moth ──
SFX['e6_pouch'] = lambda: M(rustle(.38, 140, 700, 5000, .01, .15), thump(110, .18, .6) * .25)


def moth():
    d = 1.4; t = T(d)
    am = (np.sin(2 * np.pi * 34 * t) > .1).astype(float)
    y = bp(noise(d), 2200, 7000) * lp(am, 120) * np.exp(-t * 1.6)
    return y * env(d, .03, .5)
SFX['e6_moth'] = moth


# ── the rewind gag ──
def rewind():
    d = 1.9; t = T(d)
    rate = 3 + 14 * (t / d)                                 # the spool speeds up
    f = 700 + 1500 * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR))
    warble = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * .25
    warble = lp(bp(warble, 300, 4500), 5000)
    rev_whoosh = sweep_noise(d, 3000, 400, .5) * (t / d) ** 2    # a reversed swell
    y = warble * (0.4 + 0.6 * t / d) + rev_whoosh * .8
    y = y * env(d, .05, .04)
    return M(y, click(.02, 1800) * .8)
SFX['e6_rewind'] = rewind


# ── Felix's kit ──
def birds():
    d = 3.4; b = buf(d)
    for _ in range(9):
        at = R.uniform(0, d - .4); f0 = R.uniform(2600, 4200); n = R.integers(2, 5)
        for k in range(n):
            L = R.uniform(.05, .11); f1 = f0 * R.uniform(1.1, 1.5)
            place(b, chirp(f0, f1, L) * np.sin(np.pi * T(L) / L) ** 2, at + k * (L + .03), R.uniform(.25, .6))
    return b + bp(noise(d), 300, 1200) * .015
SFX['e6_birds'] = birds


def cart():
    d = 1.9; b = buf(d)
    b += lp(noise(d), 180) * 1.5 * env(d, .3, .5)                   # wooden wheels on cobbles
    for k in range(9): place(b, wood(R.uniform(260, 360), .08), .1 + k * .19, .5)
    place(b, np.sin(2 * np.pi * np.cumsum(1500 + 250 * np.sin(2 * np.pi * 6 * T(.35))) / SR) * np.sin(np.pi * T(.35) / .35) * .12, .9, 1)
    return b
SFX['e6_cart'] = cart

SFX['e6_velvet'] = lambda: M(whoosh(.5, 500, 3000, .35) * 1.2, rustle(.45, 90, 400, 2500, .01, .3) * .6)


def fireworks():
    d = 2.4; b = buf(d)
    for at in (0.0, .42, .78):
        place(b, M(thump(R.uniform(140, 200), .3, 1.2) * .6, bp(noise(.15), 600, 4000) * dec(.15, 30) * .7), at, .8)
        for _ in range(14):                                     # soft crackle
            place(b, click(.012, R.uniform(3000, 7000)), at + R.uniform(.08, .9), R.uniform(.1, .35))
    for _ in range(8): place(b, bell(R.uniform(4000, 7000), .4, 9, ((1, 1), (2.2, .3))), R.uniform(.2, 1.6), .2)
    return b
SFX['e6_fireworks'] = fireworks

SFX['e6_bling'] = lambda: (lambda b: [place(b, bell(2637, 1.0, 3.5, ((1, 1), (2, .4), (3, .25))), 0, .8), place(b, bell(3951, .9, 4.5), .06, .5)]
                                      + [place(b, bell(R.uniform(4500, 7000), .3, 12, ((1, 1), (2.1, .3))), .1 + i * .05, .25) for i in range(6)] and b)(buf(1.2))
SFX['e6_page'] = lambda: M(whoosh(.28, 1200, 5000, .45) * .9, rustle(.3, 120, 2000, 7000, .01, .2) * .4)
SFX['e6_snatch'] = lambda: M(whoosh(.22, 900, 4500, .3) * 1.1, rustle(.2, 160, 1500, 6000, .005, .1) * .5)
SFX['e6_crumple'] = lambda: M(rustle(.75, 220, 1200, 8000, .01, .25), (lambda b: [place(b, click(.01, R.uniform(2500, 6000)), R.uniform(0, .7), R.uniform(.3, .8)) for _ in range(30)] and b)(buf(.8)) * .5)


def shudder():
    d = .85; t = T(d)
    f = 150 * (1 + .06 * np.sin(2 * np.pi * 9 * t))
    brr = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 32 * t)))
    return lp(bp(brr, 100, 1400), 1500) * env(d, .03, .25) * .8 + rustle(d, 60, 1500, 5000) * .25
SFX['e6_shudder'] = shudder


def gulp():
    d = .4; t = T(d)
    g = tone(520 * (180 / 520) ** (t / d), d) * np.sin(np.pi * t / d) ** 2
    return M(lp(g, 1200) * .8, click(.02, 900) * .6, (lambda b: place(b, wood(300, .06) * .5, .28))(buf(.4)))
SFX['e6_gulp'] = gulp


def pack():
    d = 1.6; b = buf(d)
    for at in (0, .18, .33, .55, .7, .95):
        place(b, wood(R.uniform(250, 700), .1), at, R.uniform(.4, .8))
    place(b, rustle(.6, 90, 800, 4000), .3, .6)
    place(b, thump(90, .3, .8), 1.15, .8)                     # the box lid slams
    return b
SFX['e6_pack'] = pack


# ── the ghost tag: a silly theremin "Ooooooo" ──
def dim():
    d = 1.4; t = T(d)
    hum = (tone(120 * (70 / 120) ** (t / d), d) * .5 + tone(240 * (140 / 240) ** (t / d), d) * .25) * np.exp(-t * 2.2)
    return M(click(.015, 2200) * .9, wood(700, .05) * .4, lp(hum, 800) * .8, bell(1319, 1.2, 3.0, ((1, 1), (2.0, .2))) * .12)
SFX['e6_dim'] = dim


def ghost(f0=480, peak=760, d=2.6, vib=6.0):
    t = T(d); u = t / d
    f = f0 + (peak - f0) * np.sin(np.pi * np.clip(u * 1.4, 0, 1)) - 120 * np.clip((u - .7) / .3, 0, 1)
    f = f * (1 + .035 * np.sin(2 * np.pi * vib * t))           # a wide, wobbly vibrato
    sine = tone(f, d)
    oo = signal.sawtooth(2 * np.pi * np.cumsum(f * .5) / SR)     # a soft "oo" an octave below, through vowel formants
    oo = bp(oo, 250, 420) * 1.2 + bp(oo, 600, 900) * .35
    y = (sine * .8 + oo * .35) * env(d, .35, .7)
    return lp(y, 3500)
SFX['e6_ghost'] = ghost
SFX['e6_ghost2'] = lambda: ghost(620, 900, 1.9, 7.0)
SFX['e6_ghost_turn'] = lambda: (lambda b: [place(b, whoosh(1.0, 400, 2500, .4) * .5, 0)]
                                          + [place(b, bell(f * (1 + R.uniform(-.004, .004)), 1.0, 3.5, ((1, 1), (2.0, .3))), .1 + i * .11, .35)
                                             for i, f in enumerate((1568, 1397, 1245, 1047, 933))] and b)(buf(1.8))


# ── the Ring Window ──
def nile():
    d = 4.5; t = T(d)
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * .35 * t) ** 2
    water = lp(noise(d), 700) * swell * .9 + bp(noise(d), 900, 2500) * swell ** 3 * .25
    laps = buf(d)
    for at in np.arange(.3, d - .5, 1.3): place(laps, lp(noise(.5), 500) * np.sin(np.pi * T(.5) / .5) * 1.4, at + R.uniform(-.1, .1), 1)
    return (water + laps + rustle(d, 25, 2500, 7000, .5, .8) * .3) * env(d, .8, 1.2)
SFX['e6_nile'] = nile
SFX['e6_platter'] = lambda: M(bell(1760, 1.2, 4.0, ((1, 1), (2.41, .6), (3.86, .35), (5.9, .15))), bell(2310, .8, 6.0) * .3)


def brickyard():
    d = 5.5; t = T(d)
    wind = sweep_noise(d, 400, 900, .6) * (0.5 + 0.5 * np.sin(2 * np.pi * .18 * t + 1)) * .6
    b = buf(d)
    for at in (.8, 2.3, 3.9): place(b, M(thump(55, .5, .6), lp(noise(.3), 900) * dec(.3, 20) * .4), at, .45)   # far-off bricks set down
    return (wind + lp(b, 900) + rustle(d, 15, 1500, 5000, .5, 1) * .15) * env(d, 1.0, 1.2)
SFX['e6_brickyard'] = brickyard
SFX['e6_cup_down'] = lambda: M(bell(2217, 1.4, 3.2, ((1, 1), (2.32, .5), (4.1, .3), (6.2, .12))) * .8, wood(1100, .08) * .6, thump(160, .12, .3) * .3)
SFX['e6_sand_steps'] = lambda: (lambda b: [place(b, scuff(.9 - i * .09), .04 + i * .42 + R.uniform(-.03, .03)) for i in range(8)] and b)(buf(3.6))


# ── Benny's Berry-ade ──
SFX['e6_cups'] = lambda: (lambda b: [place(b, M(wood(f, .12), bp(noise(.12), f, f * 2.5) * dec(.12, 60) * .3), i * .11, .8) for i, f in enumerate((520, 580, 650, 730))] and b)(buf(.9))


def saw():
    d = 2.6; t = T(d)
    stroke = np.abs(np.sin(2 * np.pi * 1.55 * t))                     # four back-and-forth strokes
    rasp = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (60 + 60 * stroke) * t))
    return bp(noise(d), 1200, 5500) * stroke * rasp * env(d, .05, .2) * .9 + lp(noise(d), 400) * stroke * .2
SFX['e6_saw'] = saw
SFX['e6_ratchet'] = lambda: (lambda b: [place(b, M(click(.015, 2600), wood(1500, .04) * .5), i * .07, .8) for i in range(7)] and b)(buf(.7))
SFX['e6_paint'] = lambda: rustle(.45, 160, 500, 3000, .05, .2) * .9 + lp(noise(.45), 1500) * env(.45, .05, .2) * .15


def squirt():
    d = .6; t = T(d)
    spray = hp(noise(d), 2500) * np.exp(-t * 7) * (0.6 + 0.4 * np.sin(2 * np.pi * 45 * t))
    squish = lp(noise(.3), 1100) * dec(.3, 12)
    return M(spray * .8, tone(900 * (400 / 900) ** (t / d), d) * np.exp(-t * 14) * .3, np.pad(squish, (int(.18 * SR), 0)) * .6)
SFX['e6_squirt'] = squirt


def leaf():
    d = 1.8; b = buf(d); t = T(d)
    for k in range(10): place(b, bp(noise(.04), 2500, 7000) * dec(.04, 80), .1 + k * .16 + R.uniform(-.03, .03), .5 + .5 * np.sin(np.pi * k / 10))
    return b + rustle(d, 30, 2000, 6000, .3, .5) * .4 + sweep_noise(d, 600, 1200, .5) * .15 * np.sin(np.pi * t / d)
SFX['e6_leaf'] = leaf


def cricket():
    d = 1.5; b = buf(d)
    for k, at in enumerate((.05, .55, 1.05)):
        for j in range(3):
            L = .035
            place(b, np.sin(2 * np.pi * 4500 * T(L)) * np.sin(np.pi * T(L) / L), at + j * .05, .5 - k * .05)
    return b
SFX['e6_cricket'] = cricket
SFX['e6_bell'] = lambda: M(bell(2793, 1.8, 2.2, ((1, 1), (2.76, .45), (5.4, .2), (8.93, .08))), click(.01, 3500) * .5)


def squeeze():
    d = 2.0; t = T(d)
    spin = 0.5 + 0.5 * np.sin(np.pi * np.clip(t / 1.6, 0, 1))
    whir = (tone(180 + 260 * spin, d) * .4 + bp(noise(d), 400, 1800) * .5) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(8 + 18 * spin) / SR)))
    creak = np.sin(2 * np.pi * np.cumsum(650 + 120 * np.sin(2 * np.pi * 3 * T(.5))) / SR) * np.sin(np.pi * T(.5) / .5) * .15
    y = whir * spin * env(d, .1, .3)
    place(y, creak, .1); place(y, lp(noise(.4), 900) * dec(.4, 8) * .7, 1.5)   # the squish at the end
    return y
SFX['e6_squeeze'] = squeeze


def pour():
    d = 1.4; x = noise(d); out = np.zeros_like(x); blk = 480
    for i in range(0, len(x), blk):                               # a resonance that rises as the cup fills
        fc = 500 + 900 * (i / len(x)); y = bp(x[max(0, i - 1024):i + blk], fc * .85, fc * 1.15)[-min(blk, len(x) - i):]
        out[i:i + len(y)] = y
    return (out * 1.6 + lp(noise(d), 600) * .3) * env(d, .06, .2) * (0.8 + 0.2 * np.sin(2 * np.pi * 11 * T(d)))
SFX['e6_pour'] = pour
SFX['e6_sip'] = lambda: M(bp(noise(.45), 800, 3500) * np.sin(np.pi * T(.45) / .45) ** 2 * .7, tone(np.linspace(400, 900, int(.45 * SR)), .45) * np.sin(np.pi * T(.45) / .45) * .08)


def coinflip():
    d = 3.0; t = T(d)
    ping = bell(3800, .5, 8, ((1, 1), (2.3, .5)))
    rate = 18 * np.exp(-t * .5)                                    # the spinning ring slows as it wobbles
    ring = np.sin(2 * np.pi * 3600 * t + 3 * np.sin(2 * np.pi * 7 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)) * .18
    ring = ring * env(d, .1, .6) * np.exp(-t * .4)
    return M(ping, ring, whoosh(1.2, 500, 2500, .3) * .5)
SFX['e6_coinflip'] = coinflip
SFX['e6_willow'] = lambda: (lambda d: (sweep_noise(d, 350, 700, .6) * .5 + rustle(d, 40, 1500, 6000, .6, .8) * .5) * env(d, .8, .9))(2.6)
SFX['e6_till'] = lambda: M(bell(3322, 1.3, 3.5, ((1, 1), (2.3, .4), (3.9, .2))), bell(1245, 1.2, 5.0, ((1, 1), (2.1, .3))) * .35, click(.01, 3000) * .4)

# ── the library ──
SFX['e6_quill'] = lambda: (lambda d: bp(noise(d), 3000, 8000) * (0.3 + 0.7 * (np.sin(2 * np.pi * 7 * T(d)) > 0)) * env(d, .05, .2) * .5)(1.1)


def glass():
    d = 1.6; b = buf(d)
    place(b, M(bp(noise(.06), 1500, 7000) * dec(.06, 60), thump(200, .1, .3) * .3), 0, .8)    # a soft crack
    for _ in range(9): place(b, bell(R.uniform(3500, 7500), .5, 9, ((1, 1), (2.6, .35))), R.uniform(.05, .9), R.uniform(.15, .45))
    return b
SFX['e6_glass'] = glass


def waggle():
    d = 3.2; t = T(d)
    f = 230 * (1 + .12 * np.sin(2 * np.pi * 2.2 * t))                 # the figure-eight: the buzz swings up and down
    bz = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.55 + 0.45 * np.sin(2 * np.pi * 13 * t))   # the waggle
    return lp(bp(bz, 150, 3000), 3500) * env(d, .1, .3) * .7
SFX['e6_waggle'] = waggle
SFX['e6_bookfall'] = lambda: (lambda b: [place(b, whoosh(.35, 800, 2500, .6) * .6, 0), place(b, thump(70, .45, 1.0), .33), place(b, rustle(.4, 120, 1500, 6000), .36, .4)] and b)(buf(1.0))


def mmhm():
    b = buf(.8)
    for at, f0, f1 in ((0, 240, 260), (.32, 260, 330)):
        d = .24; bz = signal.sawtooth(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR)
        place(b, lp(bz, 700) * np.sin(np.pi * T(d) / d), at, .8)
    return b
SFX['e6_mmhm'] = mmhm

# ── everything else ──
SFX['e6_rustle'] = lambda: rustle(1.0, 45, 1500, 6000, .2, .4)
SFX['e6_rummage'] = lambda: M(rustle(1.0, 70, 800, 5000), (lambda b: [place(b, wood(R.uniform(300, 900), .08), R.uniform(0, .9), .5) for _ in range(5)] and b)(buf(1.0)))
SFX['e6_wipe'] = lambda: (lambda d: bp(noise(d), 700, 3500) * np.abs(np.sin(2 * np.pi * 1.6 * T(d))) * env(d, .1, .3) * .6)(1.4)


def sign_creak():
    d = 2.6; b = buf(d)
    for at in (.0, 1.2):
        L = .7; t = T(L)
        f = 520 + 160 * np.sin(np.pi * t / L)
        cr = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * t)))
        place(b, bp(cr, 400, 2500) * np.sin(np.pi * t / L) ** 2, at, .5)
    return b
SFX['e6_sign_creak'] = sign_creak


# ── fun pass (January 2027) ──
#   two Bennys     e6_split (POP: a doubled bloop and a puff of leaves), e6_sproing (the drawstring snaps back: a
#                  springy metal twang), e6_wobble (dizzy slide-whistle wobble down, after the spin)
#   Felix's exit   e6_pogo (one weary, heavy boing of the coil spring), e6_launch (the spring, suddenly light: BOOOING,
#                  up and away)
#   the twist      e6_goggles (Benny's goggles snap down), e6_squeak (Sammy squeezed in the hug, like a squeeze toy)
#   the tag        e6_swap (coins and kit swapped back and forth, clinks speeding up into a blur, then a stop)
def slide_whistle(f0, f1, d=.7, wob=0.0, wob_hz=5.0):
    """a slide whistle from f0 to f1 (exponential glide), with an optional wobble (depth as a fraction)."""
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d) * (1 + wob * np.sin(2 * np.pi * wob_hz * t) + .012 * np.sin(2 * np.pi * 6 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR)
    breath = bp(noise(d), 1500, 5000) * .05
    return (y * .6 + breath) * np.minimum(1, t * 25) * np.minimum(1, (d - t) * 12)


def split():
    d = .75; b = buf(d)
    place(b, chirp(260, 1300, .14) * dec(.14, 10) * .8, 0)
    place(b, chirp(330, 1550, .14) * dec(.14, 10) * .7, .07)
    place(b, click(.01, 2500) * .6, 0)
    place(b, rustle(.55, 130, 1200, 6000, .01, .3) * .6, .08)
    return b
SFX['e6_split'] = split


def sproing():
    d = 1.1; t = T(d)
    f = 250 * (1 + .9 * np.exp(-t * 8)) * (1 + .16 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 2))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(d, 3.2)
    y2 = np.sin(2 * np.pi * np.cumsum(f * 2.76) / SR) * dec(d, 6.5) * .3       # the metal of the spring
    return M(att(y * .7 + y2, .002), whoosh(.5, 600, 3000, .35) * .3)
SFX['e6_sproing'] = sproing
SFX['e6_wobble'] = lambda: slide_whistle(1100, 380, .95, wob=.07, wob_hz=5.5)


def pogo():
    d = .6; t = T(d)
    f = 105 * (1 + .35 * np.exp(-t * 7)) * (1 + .1 * np.sin(2 * np.pi * 11 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(d, 6) * .8
    sq = bp(signal.sawtooth(2 * np.pi * np.cumsum(1500 + 300 * np.sin(np.pi * t / d)) / SR), 1000, 3000) * dec(d, 22) * .08
    return M(att(y, .003), sq, thump(70, .2, .8) * .3)
SFX['e6_pogo'] = pogo


def launch():
    d = 1.8; t = T(d)
    f = 110 * (600 / 110) ** np.clip(t / .9, 0, 1) * (1 + .12 * np.sin(2 * np.pi * 9 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t * 30) * np.exp(-np.maximum(0, t - .6) * 3)
    return M(y * .75, whoosh(d, 300, 5000, .45) * .6, thump(60, .3, 1.5) * .5)
SFX['e6_launch'] = launch


def squeak():
    d = .24; t = T(d)
    f = 1350 + 550 * np.sin(np.pi * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = bp(signal.sawtooth(ph, .5) * .6 + np.sin(ph) * .4, 900, 4200)
    return y * np.sin(np.pi * t / d) ** .6 * .7
SFX['e6_squeak'] = squeak


def swap():
    """clinks that speed up from about 3 a second to a blur over 3.4 s, a soft swish under each, then a stop."""
    d = 3.8; b = buf(d); at, gap, k = 0.0, .36, 0
    while at < 3.35:
        place(b, coin_clink() * .8, at)
        place(b, bp(noise(.08), 1500, 5000) * dec(.08, 30) * .25, at + .02)
        if k % 2: place(b, wood(1300 + 200 * (k % 4), .05) * .3, at + .01)
        at += gap; gap = max(.055, gap * .9); k += 1
    place(b, coin_clink() * 1.0, 3.45)
    return b
SFX['e6_swap'] = swap
SFX['e6_goggles'] = lambda: M(click(.02, 2600), wood(1500, .05) * .4, bp(noise(.09), 300, 1400) * dec(.09, 40) * .5)
