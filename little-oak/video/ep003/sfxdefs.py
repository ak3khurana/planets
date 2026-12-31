"""Episode 3 sound effects (synthesized like the series library: noise, sines, bells, plucks; no samples).

  python3 lib/sfx.py ep003 <names>      (or `python3 lib/sfx.py ep003 $(python3 -c ...)` for all of them)

Every name starts with e3_. Levels are set in ep003/score.py (SFX_DB). The dream sounds are woozy and comic, never
frightening; the Ring Window sounds (sandals, dust, footsteps) are soft and natural; the open-hand exhale is a real,
gentle breath.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../lib')
from sfx import *  # noqa: F401,F403  (helpers: T, noise, bp, lp, hp, dec, att, fade, place, buf, M, bell, chirp, pluck, whoosh, thump, click, wood, coin_clink, ...)
import numpy as np  # noqa: E402
from scipy import signal  # noqa: E402

R = np.random.default_rng(303)


def env(d, a, r):
    """attack/release envelope over d seconds."""
    t = T(d)
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


def step(g=1.0, soft=1.0):
    """one soft footstep on earth: a low thump and a little scuff."""
    return M(thump(R.uniform(70, 95), .22, .5) * .7 * g, lp(bp(noise(.18), 300, 2500), 3000) * dec(.18, 22) * .5 * g * soft)


def rustle(d, dens=60, lo=1500, hi=7000):
    b = buf(d)
    for _ in range(int(dens * d)):
        a = R.uniform(0, d - .05); L = R.uniform(.01, .05)
        place(b, bp(noise(L), lo, hi) * dec(L, R.uniform(40, 120)), a, R.uniform(.2, 1))
    return b * env(d, .05, .2)


def squeak(f=2400, d=.18, vib=40):
    t = T(d)
    return np.sin(2 * np.pi * np.cumsum(f + vib * np.sin(2 * np.pi * 22 * t) + 300 * t / d) / SR) * np.sin(np.pi * t / d) ** 2


def droplet(f0=700, f1=1900, d=.08):
    return chirp(f0, f1, d) * dec(d, 45)


SFX = {}

# ── the dream ──
def dream_in():
    d = 2.4; b = buf(d)
    for i, f in enumerate([1175, 988, 880, 740, 587, 494, 440, 370]):         # a woozy harp fall
        x = pluck(f * (1 + .012 * np.sin(i)), 1.2, .9975)
        place(b, x, i * .11, .45)
    t = T(d); wob = 1 + .015 * np.sin(2 * np.pi * 3.2 * t)
    padl = sum(np.sin(2 * np.pi * np.cumsum(f * wob) / SR) for f in (147, 220, 233))   # a soft, slightly sour pad
    return b + lp(padl, 1200) * env(d, .8, 1.0) * .12
SFX['e3_dream_in'] = dream_in
SFX['e3_scrub'] = lambda: (lambda d: bp(noise(d), 1500, 5500) * (0.25 + .75 * np.abs(np.sin(2 * np.pi * 7.5 * T(d)))) * env(d, .03, .1) * .8
                           + place(buf(d), squeak(3100, .12), .35, .25) + place(buf(d), squeak(2900, .12), .82, .2))(1.2)
SFX['e3_loom'] = lambda: (lambda d: (np.sin(2 * np.pi * 55 * T(d)) + .6 * np.sin(2 * np.pi * 82.5 * T(d)) + .25 * np.sin(2 * np.pi * 110.3 * T(d)))
                          * np.clip(T(d) / 1.0, 0, 1) ** 1.5 * env(d, .01, .3) * .8 + lp(noise(d), 300) * env(d, .9, .3) * .25)(1.4)
SFX['e3_cloth_drop'] = lambda: M(lp(noise(.35), 1800) * dec(.35, 14) * .6, thump(110, .2, .3) * .3)
def rattle_shelves():
    d = 2.2; b = buf(d)
    for k, a in enumerate((0, .5, 1.0)):                                       # pulses on each "HO"
        place(b, thump(60, .35, .8) * .6, a)
        for _ in range(14): place(b, wood(R.uniform(350, 900), .06), a + R.uniform(0, .35), R.uniform(.15, .5))
        for _ in range(4): place(b, coin_clink() * .5, a + R.uniform(.02, .4), R.uniform(.2, .45))   # jars and screws jump
    return b
SFX['e3_rattle_shelves'] = rattle_shelves
def coin_roll():
    d = 2.4; b = buf(d); a = 0.0; k = 0
    while a < 1.95:                                                            # rolling ticks, then the wobble speeds up as it settles
        per = .09 if a < 1.1 else max(.018, .09 - (a - 1.1) * .085)
        place(b, bell(R.uniform(3400, 4200), .12, 30, ((1, 1), (2.3, .4))), a, .35 + .15 * (k % 2)); a += per; k += 1
    return b + lp(noise(d), 900) * env(d, .1, .5) * .06
SFX['e3_coin_roll'] = coin_roll
SFX['e3_tap_stop'] = lambda: M(bell(3700, .4, 12, ((1, 1), (2.3, .4))) * .5, wood(1300, .05) * .5)

# ── act one ──
SFX['e3_hush'] = lambda: (lambda d: (lp(noise(d), 500) * .3 + bp(noise(d), 1500, 4000) * .03) * env(d, .8, 1.6)
                          + place(buf(d), chirp(3400, 4300, .08) * np.sin(np.pi * T(.08) / .08) * .12, 3.4))(6.0)   # still meadow air after the scratch
def birds():
    d = 3.6; b = buf(d)
    for _ in range(9):
        a = R.uniform(0, d - .5); f = R.uniform(2800, 4600)
        for j in range(R.integers(2, 5)):
            x = chirp(f, f * R.uniform(1.15, 1.5), .07) * np.sin(np.pi * T(.07) / .07)
            place(b, x, a + j * .09, R.uniform(.25, .5))
    return b + bp(noise(d), 200, 900) * .012
SFX['e3_birds'] = birds
SFX['e3_acorn_bounce'] = lambda: (lambda b: [place(b, M(wood(560, .1), thump(200, .1, .3) * .4), a, g) for a, g in ((0, 1), (.32, .6), (.55, .35), (.7, .2))] and b)(buf(1.0))
SFX['e3_polish'] = lambda: M(place(buf(.5), squeak(2500, .16), 0, .8), place(buf(.5), squeak(2750, .14), .2, .6), bp(noise(.5), 2000, 6000) * env(.5, .02, .1) * .15)
SFX['e3_paddle'] = lambda: (lambda b: [place(b, droplet(R.uniform(600, 900), R.uniform(1600, 2300)), a, R.uniform(.4, .8)) for a in (0, .3, .55, .85, 1.1, 1.4)] and b)(buf(1.6))
SFX['e3_alarm'] = lambda: (lambda d: sum(place(buf(d), bell(2640, .08, 40, ((1, 1), (2.4, .5))), i / 22, .6) for i in range(int(d * 22) - 4)) * env(d, .01, .15))(.7)
SFX['e3_shuffle'] = lambda: (lambda b: [place(b, step(.9), a) for a in (0, .75, 1.5)] and b)(buf(2.0))
def yawn():
    d = 1.5; t = T(d)
    f0 = 210 - 90 * t / d
    src = signal.sawtooth(2 * np.pi * np.cumsum(f0) / SR) * .4 + noise(d) * .3
    out = np.zeros_like(t); blk = 1024
    for i in range(0, len(t), blk):                                            # the formant slides from "aa" to "oh"
        u = i / len(t); F1 = 750 - 350 * u; F2 = 1200 - 400 * u
        seg = src[max(0, i - 2048):i + blk]
        y = bp(seg, F1 * .8, F1 * 1.2) + .5 * bp(seg, F2 * .85, F2 * 1.15)
        out[i:i + blk] = y[-min(blk, len(t) - i):]
    return out * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
SFX['e3_yawn'] = yawn
SFX['e3_jolt'] = lambda: M(chirp(260, 950, .3) * (1 + .3 * np.sin(2 * np.pi * 30 * T(.3))) * dec(.3, 6) * .5, whoosh(.35, 600, 4000, .3) * .8)
SFX['e3_leaves'] = lambda: rustle(.9, 70)
SFX['e3_zoom'] = lambda: M(whoosh(.8, 400, 3500, .45), flap_fx(.8, 19) * .5)

# ── seed lab ──
SFX['e3_goggles'] = lambda: (lambda b: place(place(b, chirp(220, 900, .12) * dec(.12, 18) * .5, 0), M(click(.012, 2600), wood(1900, .03) * .5), .16))(buf(.4))
SFX['e3_boards'] = lambda: (lambda b: [place(b, M(wood(R.uniform(280, 420), .16), thump(120, .2, .4) * .5), a, g) for a, g in ((0, 1), (.18, .8), (.32, .7))] and b)(buf(.8))
SFX['e3_hop'] = lambda: (lambda b: place(place(b, whoosh(.2, 900, 3000, .5) * .4, 0), M(wood(420, .2), thump(180, .15, .3) * .5, wood(1200, .05) * .3), .2))(buf(.7))
def imagine_crack():
    d = 1.8; b = buf(d)
    for f in (4186, 5274, 6272, 4699):                                         # a glassy shimmer...
        place(b, bell(f, 1.4, 4, ((1, 1), (2.1, .3))), R.uniform(0, .1), .25)
    for _ in range(9): place(b, click(.01, R.uniform(2500, 6000)), .45 + R.uniform(0, .18), R.uniform(.2, .5))   # ...a tiny imagined crack
    return lp(b, 7000) * env(d, .01, .8)
SFX['e3_imagine_crack'] = imagine_crack
SFX['e3_knock'] = lambda: M(wood(240, .14), thump(130, .15, .4) * .6)
SFX['e3_lid'] = lambda: (lambda b: place(place(b, M(bell(310, .5, 9, ((1, 1), (2.31, .6), (3.7, .3))) * .6, thump(90, .2, .5) * .7), 0), M(click(.01, 3000), wood(2200, .03) * .4), .12))(buf(.7))
SFX['e3_empty'] = lambda: M(np.sin(2 * np.pi * np.cumsum(260 * np.exp(-T(.6) * 1.6)) / SR) * dec(.6, 5) * .6, wood(180, .2) * .5)

# ── ring window ──
SFX['e3_run_sandals'] = lambda: (lambda b: [place(b, step(.4 + .08 * i, 1.4), i * .26) for i in range(8)] and b)(buf(2.4))
SFX['e3_kneel'] = lambda: M(thump(75, .3, .4) * .7, lp(noise(.5), 1500) * dec(.5, 9) * .4, hp(noise(.5), 4000) * dec(.5, 12) * .1)
SFX['e3_walk_away'] = lambda: (lambda b: [place(b, step(.9 - .13 * i), i * .6) for i in range(6)] and b)(buf(3.6))
SFX['e3_coinbag'] = lambda: (lambda b: place(place(b, thump(110, .3, .5) * .7, 0), lp(sum(place(buf(.6), coin_clink(), R.uniform(0, .2), R.uniform(.3, .7)) for _ in range(7)), 2500), .02))(buf(.8))

# ── act two ──
def grip():
    d = 1.0; t = T(d)
    creak = lp(signal.sawtooth(2 * np.pi * np.cumsum(70 + 25 * np.sin(2 * np.pi * 1.3 * t)) / SR), 900) * (np.sin(2 * np.pi * 9 * t) > .3) * env(d, .2, .3) * .35
    return creak + lp(sum(place(buf(d), coin_clink(), R.uniform(.2, .7), .3) for _ in range(3)), 2000)
SFX['e3_grip'] = grip
SFX['e3_popup'] = lambda: M(S['pop']() * .7, (lambda d: np.sin(2 * np.pi * np.cumsum(300 * (1 + .5 * np.exp(-T(d) * 8)) * (1 + .1 * np.sin(2 * np.pi * 18 * T(d)))) / SR) * dec(d, 7) * .4)(.5))
SFX['e3_stand'] = lambda: (lambda b: place(place(b, whoosh(.3, 300, 1800, .5) * .5, 0), step(.8), .25))(buf(.7))
SFX['e3_exhale'] = lambda: (lambda d: (bp(noise(d), 350, 1600) * .7 + bp(noise(d), 1800, 3200) * .2) * (np.clip(T(d) / .25, 0, 1) * np.exp(-np.clip(T(d) - .25, 0, None) * 2.2)))(1.8)
SFX['e3_button'] = lambda: M(buf(.2), click(.008, 3400), wood(1700, .05) * .6)
SFX['e3_box'] = lambda: (lambda b: place(place(b, M(wood(250, .2), thump(100, .25, .4) * .6), 0), M(click(.01, 2800), wood(2000, .02) * .4), .18))(buf(.6))
SFX['e3_acorn_nudge'] = lambda: (lambda b: [place(b, wood(720, .06), a, g) for a, g in ((0, .7), (.22, .4), (.38, .25))] and b)(buf(.6))
SFX['e3_hug'] = lambda: M(lp(noise(.4), 900) * dec(.4, 10) * .7, flap_fx(.35, 22) * .4, thump(140, .2, .3) * .4)
SFX['e3_leafpile'] = lambda: M(rustle(1.3, 110, 1200, 8000), thump(85, .35, .6) * .8)
SFX['e3_flop'] = lambda: (lambda b: [place(b, M(thump(R.uniform(70, 100), .3, .4) * .7, rustle(.3, 40) * .5), a) for a in (0, .28, .5)] and b)(buf(1.0))
def unfold():
    d = .9; b = rustle(d, 90, 2500, 9000) * .6
    for _ in range(12): place(b, click(.006, R.uniform(3000, 7000)), R.uniform(0, d - .05), R.uniform(.2, .6))
    return b
SFX['e3_unfold'] = unfold

# ── owl ──
def ladder():
    d = 1.6; t = T(d)
    rumble = lp(noise(d), 400) * env(d, .1, .3) * .5
    sq = sum(place(buf(d), squeak(1900, .07, 20) * .25, a) for a in np.arange(.05, d - .3, .21))
    return rumble + sq + place(buf(d), M(wood(600, .08), click(.01, 2000) * .5), d - .25)
SFX['e3_ladder'] = ladder
SFX['e3_nope'] = lambda: (lambda b: [place(b, np.sin(2 * np.pi * f * T(.3)) * env(.3, .01, .2) * .5 + np.sin(2 * np.pi * 2 * f * T(.3)) * env(.3, .01, .15) * .1, a) for a, f in ((0, 330), (.2, 262))] and b)(buf(.6))
SFX['e3_water'] = lambda: (lambda d: lp(noise(d), 700) * (0.5 + .5 * np.sin(2 * np.pi * .6 * T(d)) ** 2) * env(d, .5, .8) * .5
                           + sum(place(buf(d), droplet(R.uniform(500, 800), R.uniform(1200, 1800), .06), R.uniform(0, d - .1), R.uniform(.15, .3)) for _ in range(6)))(3.4)
SFX['e3_shell_tap'] = lambda: M(wood(1800, .05), click(.01, 3200) * .6, wood(900, .06) * .4)
SFX['e3_pat'] = lambda: (lambda b: [place(b, M(lp(noise(.12), 700) * dec(.12, 30), thump(160, .1, .2) * .4), a, g) for a, g in ((0, .8), (.25, .6))] and b)(buf(.5))

# ── challenge, recap ──
SFX['e3_pencil'] = lambda: (lambda d: hp(bp(noise(d), 2500, 8000), 2000) * (0.3 + .7 * np.abs(np.sin(2 * np.pi * 2.5 * T(d)))) * env(d, .05, .2) * .6)(1.4)
SFX['e3_wrench'] = lambda: M(bell(2350, .35, 14, ((1, 1), (2.7, .5), (4.1, .2))) * .6, wood(650, .06) * .6)

# ── open loop, end ──
SFX['e3_frost'] = lambda: (lambda b: [place(b, bell(R.uniform(5000, 8500), .9, 5, ((1, 1), (2.05, .2))), R.uniform(0, 1.4), R.uniform(.12, .35)) for _ in range(22)] and lp(b, 10000))(buf(2.4))
SFX['e3_gust'] = lambda: (lambda d: bp(noise(d), 250, 1800) * np.sin(np.pi * T(d) / d) ** 2 * .8
                          + np.sin(2 * np.pi * np.cumsum(900 + 250 * np.sin(np.pi * T(d) / d)) / SR) * np.sin(np.pi * T(d) / d) ** 3 * .04)(1.6)
SFX['e3_chatter'] = lambda: (lambda b: [place(b, M(click(.008, R.uniform(2200, 3200)), wood(R.uniform(1500, 1900), .02) * .4), i / 15 + R.uniform(0, .01), R.uniform(.4, .8)) for i in range(13)] and b)(buf(1.0))
def mouse_snore():
    d = 3.0; b = buf(d)
    for a in (0, 1.5):
        t = T(.7); inb = lp(signal.sawtooth(2 * np.pi * 95 * t) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)), 1800) * np.sin(np.pi * t / .7) ** 2 * .3
        whis = np.sin(2 * np.pi * np.cumsum(1500 - 300 * T(.5)) / SR) * np.sin(np.pi * T(.5) / .5) ** 2 * .08
        place(b, inb, a); place(b, whis, a + .75)
    return b
SFX['e3_mouse_snore'] = mouse_snore
