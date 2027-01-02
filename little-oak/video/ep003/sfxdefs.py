"""Episode 3 sound effects (synthesized like the series library: noise, sines, bells, plucks; no samples).

  python3 lib/sfx.py ep003 <names>      (or `python3 lib/sfx.py ep003 $(python3 -c ...)` for all of them)

Every name starts with e3_. Levels are set in ep003/score.py (SFX_DB). The dream sounds are woozy and comic, never
frightening; the Ring Window sounds (sandals, dust, footsteps) are soft and natural; the open-hand exhale is a real,
gentle breath.

Fun pass (January 2027): cartoon sounds for the new gags, soft and bouncy (slapstick never hurts)
  shock open  e3_squeegee (rubber on a gleaming coin), e3_rope_spin (the plank spins like a propeller),
              e3_bucket_clonk (a hollow bucket lands on Benny's head, suds slosh)
  Fort Bean   e3_vine (the yank), e3_clang (tin-cap bell), e3_chute (acorn down the gutter, the lever clicks),
              e3_net (the leaf net drops, WHUMP), e3_creak (the branch creaks as the net sways)
  shortcut    e3_bubbles (blub, blub), e3_surface (Grandpa rises out of the moat), e3_sip (tea), e3_drip,
              e3_root_pop (Grandpa pops out of a root knothole at sunset)
  seed lab    e3_knock_small (the hammer's one sulky knock from inside the toolbox)
  the twist   e3_zing (Felix's cloth buffs the coin to a mirror), e3_twist (a hushed glassy ting and air swell)
  fast exit   e3_splash (the cart into the moat), e3_sail (the cloth snaps full), e3_toot (a tiny brass horn)
  sticky hug  e3_stretch (a wing stretching like taffy), e3_shloop (they pop apart)
  tag         e3_innocent (the fussy crow's innocent little whistle)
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


# ── fun pass (January 2027) ──
def squeegee():
    d = .32; t = T(d)
    f = 1500 + 900 * np.sin(np.pi * t / d) + 160 * np.sin(2 * np.pi * 38 * t)        # rubber chatter on a shiny surface
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.55 + .45 * (np.sin(2 * np.pi * 52 * t) > 0))
    return lp(y, 5000) * env(d, .02, .08) * .6 + bp(noise(d), 2500, 7000) * env(d, .02, .1) * .08
SFX['e3_squeegee'] = squeegee
def rope_spin():
    d = 1.4; b = buf(d); t = T(d)
    rate = 6 + 14 * np.clip(t / .6, 0, 1) * np.clip((d - t) / .5, 0, 1)             # whirr up, then wind down
    whirr = bp(noise(d), 500, 2600) * (0.35 + .65 * (np.sin(2 * np.pi * np.cumsum(rate) / SR) > .2)) * env(d, .05, .3) * .5
    place(b, whirr, 0)
    for a in (0, .5, 1.05): place(b, lp(signal.sawtooth(2 * np.pi * np.cumsum(90 + 30 * np.sin(2 * np.pi * 3 * T(.3))) / SR), 900) * env(.3, .03, .1) * .3, a)
    return b
SFX['e3_rope_spin'] = rope_spin
def bucket_clonk():
    b = buf(1.2)
    place(b, bell(330, .7, 7, ((1, 1), (1.52, .6), (2.4, .35), (3.9, .15))) * .6, 0)     # a hollow wooden-bucket clonk
    place(b, thump(140, .2, .6) * .5, 0)
    for _ in range(7): place(b, droplet(R.uniform(500, 800), R.uniform(1300, 2100), .07), .25 + R.uniform(0, .7), R.uniform(.2, .45))   # suds drip
    return b
SFX['e3_bucket_clonk'] = bucket_clonk
SFX['e3_vine'] = lambda: M(whoosh(.35, 500, 2600, .4) * .6, lp(signal.sawtooth(2 * np.pi * np.cumsum(120 + 80 * T(.35) / .35) / SR), 1400) * env(.35, .02, .15) * .25)
SFX['e3_clang'] = lambda: M(bell(1240, 1.0, 6, ((1, 1), (2.31, .7), (3.6, .4), (5.1, .2))) * .6, click(.01, 3000) * .6)
def chute():
    d = 1.2; b = buf(d); a = 0.0; k = 0
    while a < .85:                                                             # tok-tok-tok, faster as it rolls downhill
        place(b, wood(620 + 40 * (k % 2), .06), a, .55); a += max(.07, .16 - k * .012); k += 1
    place(b, M(click(.012, 2400), wood(1500, .04) * .6), .95, .9)               # the lever clicks
    return b
SFX['e3_chute'] = chute
SFX['e3_net'] = lambda: M(thump(80, .4, .8) * .8, rustle(.7, 90, 1200, 7000) * .7, place(buf(1.0), lp(signal.sawtooth(2 * np.pi * np.cumsum(85 + 20 * np.sin(2 * np.pi * 2 * T(.4))) / SR), 800) * env(.4, .05, .2) * .2, .45))
SFX['e3_creak'] = lambda: (lambda d: lp(signal.sawtooth(2 * np.pi * np.cumsum(75 + 25 * np.sin(2 * np.pi * .9 * T(d))) / SR), 900) * (np.sin(2 * np.pi * 11 * T(d)) > .4) * env(d, .2, .4) * .3)(1.2)
def bubbles():
    d = 1.3; b = buf(d)
    for a in (0, .35, .62, .85, 1.0, 1.1):
        f0 = R.uniform(180, 320)
        place(b, chirp(f0, f0 * 2.6, .09) * np.sin(np.pi * T(.09) / .09) * .6, a, R.uniform(.5, 1))
    return b + lp(noise(d), 400) * env(d, .2, .3) * .05
SFX['e3_bubbles'] = bubbles
def surface():
    d = 1.6; b = buf(d)
    place(b, sweep_noise(.7, 300, 1800, .6) * env(.7, .35, .25) * .7, 0)         # the water heaves up...
    place(b, M(lp(noise(.5), 2500) * dec(.5, 9) * .5, thump(90, .3, .5) * .3), .55)   # ...and parts
    for _ in range(10): place(b, droplet(R.uniform(600, 900), R.uniform(1500, 2400), .06), .7 + R.uniform(0, .85), R.uniform(.2, .45))
    return b
SFX['e3_surface'] = surface
SFX['e3_sip'] = lambda: (lambda d: bp(noise(d), 800, 3200) * np.sin(np.pi * T(d) / d) ** 2 * .5 + place(buf(d), chirp(700, 1100, .12) * dec(.12, 20) * .2, .45))(.7)
SFX['e3_drip'] = lambda: (lambda b: [place(b, droplet(R.uniform(650, 950), R.uniform(1700, 2600), .06), a, R.uniform(.35, .7)) for a in (0, .3, .5, .85, 1.15)] and b)(buf(1.4))
SFX['e3_root_pop'] = lambda: M(chirp(500, 180, .08) * dec(.08, 25) * .8, thump(160, .12, 1.5) * .5, place(buf(.8), lp(signal.sawtooth(2 * np.pi * np.cumsum(110 + 40 * T(.3)) / SR), 1000) * env(.3, .03, .1) * .2, .2))
SFX['e3_knock_small'] = lambda: M(wood(260, .12) * .6, thump(140, .12, .3) * .3)
def zing():
    d = .35
    return M(chirp(900, 4200, .18) * env(.18, .005, .08) * .5, place(buf(d), bell(5200, .3, 12, ((1, 1), (2.1, .3))) * .35, .15), bp(noise(d), 4000, 9000) * env(d, .01, .2) * .08)
SFX['e3_zing'] = zing
def twist():
    d = 2.0; t = T(d)
    air = lp(noise(d), 700) * env(d, .6, .9) * .12
    return air + place(buf(d), bell(2093, 1.6, 3, ((1, 1), (2.0, .25), (3.0, .1))) * .3, .1)
SFX['e3_twist'] = twist
def splash():
    d = 1.5; b = buf(d)
    place(b, thump(70, .35, 1.0) * .7, 0)
    place(b, lp(noise(.6), 3500) * dec(.6, 7) * .8, .02)                        # SPLOOSH
    for _ in range(14): place(b, droplet(R.uniform(500, 900), R.uniform(1400, 2600), .07), .2 + R.uniform(0, 1.1), R.uniform(.2, .5))
    return b
SFX['e3_splash'] = splash
SFX['e3_sail'] = lambda: M(whoosh(.4, 250, 1500, .3) * .5, place(buf(.6), bp(noise(.08), 400, 3000) * dec(.08, 40) * .9, .12), place(buf(.6), bp(noise(.06), 500, 3500) * dec(.06, 50) * .6, .22))
def toot():
    b = buf(.8)
    for a, f, d in ((0, 523, .16), (.2, 659, .32)):                             # a tiny brass horn: toot-toooot
        t = T(d); y = signal.sawtooth(2 * np.pi * f * t) * .6 + signal.square(2 * np.pi * f * t) * .2
        place(b, lp(y, 2600) * env(d, .01, .05) * .5, a)
    return b
SFX['e3_toot'] = toot
def stretch():
    d = 1.2; t = T(d)
    f = 160 * (2.4 ** (t / d)) * (1 + .03 * np.sin(2 * np.pi * 9 * t))        # a rubbery, rising taffy squeak
    y = lp(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), 1800) * (0.6 + .4 * np.sin(2 * np.pi * 14 * t))
    return y * env(d, .1, .05) * .35
SFX['e3_stretch'] = stretch
SFX['e3_shloop'] = lambda: M(chirp(700, 180, .16) * dec(.16, 14) * .7, lp(noise(.2), 1500) * dec(.2, 25) * .4, place(buf(.4), chirp(1200, 2400, .06) * dec(.06, 30) * .25, .12))
def innocent():
    b = buf(1.4)
    for a, f0, f1, d in ((0, 1568, 1319, .28), (.32, 1319, 1760, .34), (.72, 1760, 1568, .4)):   # whee-ooo, oo-whee, whee
        t = T(d); f = f0 * (f1 / f0) ** (t / d)
        place(b, (np.sin(2 * np.pi * np.cumsum(f * (1 + .008 * np.sin(2 * np.pi * 6 * t))) / SR) + bp(noise(d), f0 * .9, f0 * 1.3) * .08) * env(d, .03, .08) * .5, a)
    return b
SFX['e3_innocent'] = innocent
