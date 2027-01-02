"""Episode 4 sound effects ("Needs vs. Wants: Cozy or Shiny?"), synthesized with the helpers in lib/sfx.py.

  python3 lib/sfx.py ep004 e4_frost e4_snag ...     (or every e4_ name: see the list at the bottom)

All names start with e4_ so they never clash with the shared library or other episodes.
  cold open   e4_frost (silvered leaves twinkle), e4_snag (the thread catches a twig), e4_unravel (the scarf
              unspools through the trees), e4_land, e4_wind (a cold gust), e4_chatter (teeth), e4_kazoo (Felix's fanfare)
  title       e4_breath (Grandpa breathes on the frozen "H"), e4_thaw (crackle and drip)
  act one     e4_leaf (the dry-leaf shawl), e4_gasp (Hazel: "I LOVE sorting!"), e4_shuffle (Grandpa's slow steps),
              e4_scribble
  seed lab    e4_water, e4_basket, e4_fizz, e4_eyebrow, e4_boots, e4_switch, e4_tinny (light-up boots' song),
              e4_windup, e4_skitter (the beetle), e4_bling (the diamond scarf), e4_stone (foundation stones), e4_vane
  ring window e4_desert (dawn wind), e4_manna (frost-like shimmer), e4_gather (flakes into baskets)
  act two     e4_stove (crackle), e4_yarn, e4_basket_lift, e4_needles, e4_slide_down + e4_flop (Glitz falls
              through the seatless swing), e4_gust (the door opens on the cold)
  owl         e4_peek (the camel's lunchbox lid)
  challenge   e4_paperbag
  open loop   e4_erase, e4_snap (Hazel's pencil), e4_inhale (deep breath)
fun pass (January 2027)
  cold open   e4_toboggan (the leaf sled on the iced branch; also Felix's tail-sled), e4_frost_lens (frost ferns creep
              over the lens), e4_squeak (a wingtip wipes a peephole), e4_icicle (an icicle grows on Felix's nose),
              e4_flick (he flicks it off)
  act one     e4_tiptoe (the little spider sets to work), e4_knock (Grandpa knocking inside the frozen shortcut),
              e4_bead (one frozen dewdrop), e4_chime (the dewdrop collar rings when Sammy shivers), e4_chime_tune (he
              shivers out a tune on it), e4_melt, e4_drip, e4_fluff (Hazel's tail-blanket)
  act two     e4_tap (tiny taps at the door), e4_roll (the giant yarn ball trundles over the floorboards), e4_bump (it
              comes to rest), e4_pat, e4_claps (the spider applauds with eight feet), e4_gulp (the magpies)
  tag         e4_tinychatter (the spider's eight knees knocking)
"""
import numpy as np
from scipy import signal
from sfx import (rng, T, noise, bp, lp, hp, dec, att, place, buf, M, bell, chirp, pluck, sweep_noise, whoosh,
                 thump, click, wood, flap_fx)


def creak(d=.5, f=95, wob=35):
    t = T(d)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f + wob * np.sin(2 * np.pi * 2.3 * t) + 12 * rng.standard_normal(len(t)).cumsum() / np.sqrt(len(t))) / SR)
    return bp(x, 400, 2200) * np.sin(np.pi * t / d) * (0.6 + .4 * (np.sin(2 * np.pi * 23 * t) > 0))


SR = 48000


def glide_noise(d, fc_of_u, q=.3):
    """band-passed noise whose center frequency follows fc_of_u(u), u = 0..1 (block-wise)."""
    x = noise(d); out = np.zeros_like(x); blk = 512
    for i in range(0, len(x), blk):
        fc = fc_of_u(i / len(x))
        seg = x[max(0, i - 2048):i + blk]
        y = bp(seg, max(40, fc * (1 - q)), min(SR / 2 - 200, fc * (1 + q)))[-min(blk, len(x) - i):]
        out[i:i + len(y)] = y
    return out


def env(d, a=.02, r=.1):
    t = T(d)
    return np.clip(np.minimum(t / max(a, 1e-4), (d - t) / max(r, 1e-4)), 0, 1)


# ───────── cold open ─────────
def frost():
    d = 2.2; b = buf(d)
    for _ in range(16):
        place(b, bell(rng.uniform(4200, 8200), .6, 7, ((1, 1), (2.4, .25))), rng.uniform(0, 1.5), rng.uniform(.2, .6))
    return b + hp(noise(d), 6500) * np.sin(np.pi * T(d) / d) ** 2 * .07


def snag():
    return M(pluck(330, .55, .99) * .8, chirp(240, 560, .22) * dec(.22, 9) * .4, click(.012, 2500) * .6)


def unravel():
    d = 3.0; t = T(d)
    z = glide_noise(d, lambda u: 1800 + 900 * np.sin(2 * np.pi * 4.8 * u) + 400 * np.sin(2 * np.pi * 12.9 * u), .3)
    am = .55 + .45 * np.abs(np.sin(2 * np.pi * 11 * t))            # the thread ticking off loop after loop
    b = z * am * np.minimum(1, t / .08) * np.clip((d - t) / 1.2, 0, 1) * .6
    for k in range(11):
        place(b, wood(rng.uniform(1600, 2600), .04) * .4, .1 + k * .25 + rng.uniform(0, .05), 1 - k * .06)
    return b


def land():
    b = buf(.9)
    place(b, flap_fx(.35, 20) * .6, 0)
    place(b, thump(190, .18, .5) * .7, .3)
    place(b, creak(.45) * .25, .34)
    return b


def wind():
    d = 2.6; t = T(d)
    w = bp(noise(d), 350, 2400) * (0.55 + .45 * np.sin(np.pi * t / d) ** 2)
    whistle = np.sin(2 * np.pi * np.cumsum(1250 + 180 * np.sin(2 * np.pi * .7 * t)) / SR) * np.sin(np.pi * t / d) ** 3 * .05
    return (w + whistle) * env(d, .5, .8)


def chatter():
    d = 1.5; b = buf(d); a = 0.0
    while a < 1.35:
        place(b, M(click(.008, 3200), wood(rng.uniform(2300, 2900), .02) * .5), a, rng.uniform(.4, .8))
        a += rng.uniform(.045, .065)
    return b * np.minimum(1, T(d) / .05)


def kazoo_note(f, d, scoop=0.0):
    t = T(d)
    fr = f * (1 + .012 * np.sin(2 * np.pi * 6 * t)) * (1 - scoop * np.exp(-t * 18))
    x = np.tanh(3 * signal.sawtooth(2 * np.pi * np.cumsum(fr) / SR))
    y = bp(x, 700, 1800) + .5 * bp(x, 2400, 3400) + .25 * hp(noise(d) * np.abs(x), 3000)
    return y * env(d, .012, .03)


def kazoo():
    seq = [(392, .13, 0), (392, .13, 0), (392, .13, 0), (523, .45, .06), (0, .07, 0), (440, .12, 0), (523, .7, .08)]
    b = buf(sum(d for _, d, _ in seq) + .2); a = .02
    for f, d, s in seq:
        if f: place(b, kazoo_note(f, d * .94, s), a)
        a += d
    return b


# ───────── title ─────────
def breath():
    d = 2.4; t = T(d)
    x = bp(noise(d), 500, 1600) * .8 + bp(noise(d), 1800, 3000) * .3
    return x * np.sin(np.pi * t / d) ** 1.5 * (0.85 + .15 * np.sin(2 * np.pi * 3 * t))


def thaw():
    b = buf(1.5)
    for _ in range(9): place(b, click(.012, rng.uniform(2500, 6000)), rng.uniform(0, .35), rng.uniform(.3, .8))
    drop = M(chirp(700, 1700, .06) * dec(.06, 30), bell(1900, .5, 9, ((1, 1), (2.2, .2))) * .5)
    place(b, drop, .5, .9); place(b, drop * .6, .98, .6)
    return b


# ───────── act one ─────────
def leaf():
    d = .7; b = buf(d)
    for _ in range(30): place(b, bp(noise(.03), 2000, 7000) * dec(.03, 90), rng.uniform(0, .5), rng.uniform(.2, .9))
    return b + bp(noise(d), 1500, 5000) * np.sin(np.pi * T(d) / d) * .15


def gasp():
    d = .32; t = T(d)
    return bp(noise(d), 1200, 4200) * .7 * (t / d) ** 1.2 * np.minimum(1, (d - t) / .03)


def shuffle():
    b = buf(2.5)
    for a in (0, .58, 1.16, 1.74):
        place(b, M(thump(70, .2, .3) * .5, bp(noise(.38), 300, 2000) * np.sin(np.pi * T(.38) / .38) * .35), a + rng.uniform(0, .05))
    return b


def scribble():
    d = .7; t = T(d)
    am = (np.sin(2 * np.pi * 9 * t + 2 * np.sin(2 * np.pi * 3 * t)) > -.2).astype(float)
    return bp(noise(d), 2500, 7000) * lp(am, 60) * env(d, .02, .08) * .7


# ───────── seed lab ─────────
def water():
    d = 1.1; t = T(d)
    pour = glide_noise(d, lambda u: 480 + 900 * u, .15)            # the cup fills: the resonance rises
    bub = buf(d)
    for _ in range(14):
        f = rng.uniform(600, 1400); place(bub, chirp(f, f * 1.6, .03) * dec(.03, 60), rng.uniform(0, 1.0), rng.uniform(.2, .5))
    return (pour * .8 + hp(noise(d), 3000) * .1) * env(d, .05, .2) + bub * .5


def basket():
    b = buf(.6)
    place(b, thump(150, .2, .4) * .6, 0)
    for _ in range(10): place(b, wood(rng.uniform(1200, 2400), .03) * .3, rng.uniform(.01, .2), rng.uniform(.3, .8))
    place(b, creak(.3, 140, 30) * .15, .05)
    return b


def fizz():
    d = 1.6; b = buf(d)
    place(b, M(chirp(900, 300, .05) * dec(.05, 40), click(.01, 1500)), 0)
    for _ in range(60):
        f = rng.uniform(1500, 4000); place(b, chirp(f, f * 1.5, .015) * dec(.015, 150), rng.uniform(.05, 1.4), rng.uniform(.05, .3))
    return b + hp(noise(d), 4000) * np.exp(-T(d) * 2.2) * .35


def slide(f0, f1, d, vib=0.0):
    t = T(d); f = f0 * (f1 / f0) ** (t / d) * (1 + vib * np.sin(2 * np.pi * 7 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + hp(noise(d), 2000) * .05) * env(d, .02, .05)


def boots():
    b = buf(.9)
    for a in (0, .38):
        place(b, M(thump(110, .22, .5) * .7, wood(420, .12) * .4, bp(noise(.1), 1500, 4000) * dec(.1, 40) * .2), a)
    return b


def switch():
    return M(click(.01, 3500), wood(1900, .03) * .4)


def tinny():
    seq = [1047, 1319, 1568, 1319, 1397, 1175, 988, 1047, 1319, 1568, 2093, 1568, 1760, 1568, 1319, 1568]
    d = .15; b = buf(len(seq) * d + .25)
    for i, f in enumerate(seq):
        t = T(d * .88); place(b, signal.square(2 * np.pi * f * t) * np.minimum(1, (d * .88 - t) / .01), i * d, .5)
    return bp(b, 900, 4500, 2) + bp(b, 2500, 3500) * .3          # a very small speaker


def windup():
    b = buf(1.0)
    for g in range(3):
        for k in range(5): place(b, M(click(.006, 4200), wood(2800, .015) * .4), g * .3 + k * .035, .6 + .08 * k)
    return b


def skitter():
    d = 2.0; b = buf(d); a = 0.0; k = 0
    while a < 1.3:
        place(b, click(.006, rng.uniform(3000, 5000)), a, (1 - a / 1.6) * rng.uniform(.4, .8)); a += .028; k += 1
    t = T(1.3); whirr = signal.sawtooth(2 * np.pi * np.cumsum(140 + 40 * np.sin(2 * np.pi * 5 * t)) / SR) * (1 - t / 1.3)
    place(b, bp(whirr, 800, 3000) * .15, 0)
    place(b, M(wood(1600, .05), wood(2100, .05) * .6), 1.42, .7)  # off the edge: tick, tock
    place(b, wood(1300, .06) * .5, 1.6)
    return b


def bling():
    b = buf(1.6)
    for i, f in enumerate([2093 * 2 ** (k / 12) for k in (0, 4, 7, 12, 16, 19, 24)]):
        place(b, bell(f, .9, 4.5), i * .03, .4)
    for _ in range(14): place(b, bell(rng.uniform(5000, 9000), .35, 12, ((1, 1), (2.1, .3))), rng.uniform(.05, .9), rng.uniform(.2, .5))
    place(b, bell(3520, 1.2, 3, ((1, 1), (2, .4), (3, .2))), .02, .8)   # ding!
    return b


def stone():
    return M(thump(85, .35, .6) * .9, bp(noise(.25), 600, 3000) * dec(.25, 18) * .35, wood(260, .12) * .3)


def vane():
    d = 1.4; t = T(d)
    sq = np.sin(2 * np.pi * np.cumsum(1500 + 300 * np.sin(2 * np.pi * 2.5 * t)) / SR) * (np.sin(2 * np.pi * 2.5 * t) > .55)
    return (sq * .25 + whoosh(d, 400, 1400, .4) * .4 + creak(d, 120, 40) * .15) * env(d, .05, .4)


# ───────── ring window ─────────
def desert():
    d = 3.8; t = T(d)
    return (bp(noise(d), 200, 1100) * .8 + bp(noise(d), 1500, 3500) * .12) * (0.6 + .4 * np.sin(2 * np.pi * .25 * t) ** 2) * env(d, 1.0, 1.2)


def manna():
    d = 2.8; b = buf(d)
    for _ in range(18):
        place(b, bell(rng.uniform(3000, 6000), .9, 4, ((1, 1), (2.76, .15))), rng.uniform(0, 2.1), rng.uniform(.12, .35))
    return b + hp(noise(d), 7000) * np.sin(np.pi * T(d) / d) ** 2 * .04


def gather():
    d = 1.3; b = buf(d)
    for _ in range(40): place(b, bp(noise(.02), 2500, 8000) * dec(.02, 120), rng.uniform(0, 1.0), rng.uniform(.1, .5))
    return b + bp(noise(d), 800, 3000) * np.sin(np.pi * T(d) / d) * .1


# ───────── act two ─────────
def stove():
    d = 4.5; b = buf(d)
    for _ in range(55):
        a = rng.uniform(0, d - .1)
        place(b, M(click(.006, rng.uniform(1500, 5000)), bp(noise(.03), 800, 3000) * dec(.03, 80) * .5), a, rng.uniform(.15, .7))
    roar = lp(noise(d), 300) * .5 * (0.8 + .2 * np.sin(2 * np.pi * .4 * T(d)))
    return (b + roar) * env(d, .6, 1.2)


def yarn():
    d = .7; t = T(d)
    return lp(bp(noise(d), 300, 2500), 2200) * np.sin(np.pi * t / d) ** 1.5 * (0.7 + .3 * np.sin(2 * np.pi * 7 * t)) * .8


def basket_lift():
    b = buf(1.2)
    place(b, creak(.8, 130, 40) * .4, 0)
    for _ in range(18): place(b, wood(rng.uniform(1000, 2200), .03) * .25, rng.uniform(0, .8), rng.uniform(.2, .7))
    place(b, yarn() * .6, .2)
    return b


def needles():
    d = 3.2; b = buf(d); a = 0.0
    while a < d - .2:
        for j in (0, .07): place(b, M(click(.005, 4500), wood(rng.uniform(2600, 3200), .02) * .5), a + j, rng.uniform(.35, .6))
        a += rng.uniform(.36, .44)
    return b


def flop():
    return M(thump(65, .35, .8) * .9, lp(noise(.4), 1500) * dec(.4, 10) * .5, bp(noise(.4), 2000, 6000) * dec(.4, 14) * .15)


def gust():
    d = 1.4; t = T(d)
    return glide_noise(d, lambda u: 500 + 1400 * np.sin(np.pi * u), .5) * np.sin(np.pi * t / d) ** 1.2


# ───────── owl, challenge, open loop ─────────
def peek():
    return M(chirp(350, 900, .12) * dec(.12, 12) * .6, wood(700, .08) * .5)


def paperbag():
    d = .7; b = buf(d)
    for _ in range(26): place(b, bp(noise(.04), 1500, 6000) * dec(.04, 60), rng.uniform(0, .55), rng.uniform(.2, .8))
    return b


def erase():
    d = .9; t = T(d)
    return bp(noise(d), 400, 2500) * (0.5 + .5 * np.sin(2 * np.pi * 7 * t) ** 2) * env(d, .03, .1) * .8


def snap():
    b = buf(.5)
    place(b, hp(noise(.04), 1500) * dec(.04, 70), 0)
    place(b, M(wood(1100, .06), wood(1700, .05) * .6), .005)
    place(b, wood(900, .05) * .4, .18)                            # the broken tip lands
    return b


def inhale():
    d = 1.0; t = T(d)
    return (bp(noise(d), 900, 3500) * .7 + bp(noise(d), 300, 900) * .2) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 * (t / d) ** .5



# ───────── fun pass (January 2027) ─────────
def toboggan():
    """a curled leaf hissing down an iced branch: bright frosty hiss with little bumps, spray at the end"""
    d = 1.4; t = T(d)
    hiss = glide_noise(d, lambda u: 2600 + 1800 * u, .35) * (0.7 + .3 * np.sin(2 * np.pi * 9 * t) ** 2)
    b = hiss * env(d, .02, .35) * .7
    for a in (.18, .46, .71, .93): place(b, M(thump(160, .12, .4) * .35, click(.01, 2200) * .3), a)
    place(b, hp(noise(.4), 4000) * dec(.4, 9) * .35, 1.0)                  # the frost spray
    return b


def frost_lens():
    """frost ferns spreading over glass: a fine, rising crystalline crackle that settles (no bang)"""
    d = 1.1; b = buf(d)
    for k in range(70):
        a = (k / 70) ** 1.4 * .7
        place(b, click(.006, rng.uniform(3500, 9000)), a + rng.uniform(0, .03), rng.uniform(.15, .45) * (1 - k / 110))
    for _ in range(8): place(b, bell(rng.uniform(5000, 8000), .5, 10, ((1, 1), (2.3, .2))) * .2, rng.uniform(.1, .7))
    return b + hp(noise(d), 6000) * np.sin(np.pi * T(d) / d) ** 2 * .05


def squeak():
    d = .28; t = T(d)
    f = 1300 + 500 * np.sin(np.pi * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.5 * .5 + bp(noise(d), 1500, 4000) * .08


def icicle():
    """an icicle grows: a glassy upward glint ending in a tiny tink"""
    b = buf(.7)
    place(b, chirp(2400, 5200, .35) * np.linspace(.1, .5, int(.35 * SR)), 0)
    place(b, bell(6200, .4, 12, ((1, 1), (2.4, .3))) * .8, .34)
    return b


def flick():
    return M(click(.01, 3000) * .6, bell(3300, .35, 11, ((1, 1), (2.6, .35))) * .5, chirp(1800, 900, .12) * dec(.12, 25) * .2)


def tiptoe():
    """the little spider sets off: eight feet, very light pizzicato steps"""
    b = buf(1.8)
    for i in range(12):
        place(b, M(wood(1700 + 180 * (i % 4), .04) * .5, click(.006, 4500) * .3), .06 + i * .13, .35 + .1 * (i % 2))
    return b


def knock():
    """a knock on thick wood heard from outside (the little door is frozen: a dull, muffled knock)"""
    return lp(M(thump(120, .22, .6), wood(420, .15) * .6), 1800)


def bead():
    f = rng.uniform(3400, 4600)
    return bell(f, .6, 9, ((1, 1), (2.32, .35), (4.1, .12)))


def chime():
    """the dewdrop collar shivers: a wind chime of ice beads"""
    d = 1.6; b = buf(d); a = 0.0
    while a < 1.0:
        place(b, bell(rng.choice([3136, 3520, 3951, 4699, 5274]), .8, 7, ((1, 1), (2.4, .25))), a, rng.uniform(.2, .5))
        a += rng.uniform(.04, .09)
    return b


def chime_tune():
    """Sammy shivers a tune out of the collar: ting-ting, ting-ting, ting-ting-ting (a shimmer around each note)"""
    seq = [(3136, .22), (3136, .22), (4699, .22), (4699, .22), (5274, .22), (5274, .22), (4699, .5)]
    b = buf(2.2); a = .05
    for f, d in seq:
        place(b, bell(f, .7, 6, ((1, 1), (2.4, .25))), a, .7)
        for j in range(3): place(b, bell(f * rng.uniform(1.18, 1.5), .3, 14, ((1, 1),)) * .15, a + .03 + j * .04)
        a += d
    return b


def melt():
    """ice letting go: a soft hiss and a trickle"""
    d = 1.2; t = T(d)
    hiss = hp(noise(d), 3500) * np.sin(np.pi * t / d) * .25
    trickle = buf(d)
    for _ in range(26):
        f = rng.uniform(900, 2200); place(trickle, chirp(f, f * 1.7, .03) * dec(.03, 70), rng.uniform(.2, 1.1), rng.uniform(.15, .4))
    return hiss + trickle


def drip():
    return M(chirp(700, 1900, .05) * dec(.05, 30), bell(2000, .35, 12, ((1, 1), (2.2, .2))) * .5)


def fluff():
    d = .9; t = T(d)
    return lp(bp(noise(d), 200, 1800), 1200) * np.sin(np.pi * t / d) ** 2 * .8


def tap():
    return M(wood(1500, .06) * .6, click(.008, 2600) * .4)


def roll():
    """a big soft ball of yarn trundling over floorboards: a woolly rumble with a board creak or two"""
    d = 2.2; t = T(d)
    rum = lp(noise(d), 260) * (0.75 + .25 * np.sin(2 * np.pi * 2.2 * t)) * env(d, .25, .5)
    b = rum * 1.3
    for a in (.35, 1.1, 1.7): place(b, creak(.3, 150, 30) * .12, a)
    for a in np.arange(.1, 2.0, .36): place(b, thump(95, .12, .3) * .2, a)
    return b


def bump():
    return M(thump(90, .3, .4) * .8, lp(noise(.25), 900) * dec(.25, 14) * .4)


def pat():
    return M(lp(noise(.08), 1500) * dec(.08, 45) * .7, thump(180, .08, .3) * .3)


def claps():
    """tiny applause from eight feet: a soft, quick pitter-patter"""
    d = 1.5; b = buf(d); a = 0.02
    while a < 1.2:
        place(b, bp(noise(.02), 2500, 7000) * dec(.02, 160), a, rng.uniform(.3, .7) * (1 - a / 1.6)); a += rng.uniform(.035, .06)
    return b


def gulp():
    return M(chirp(320, 120, .2) * dec(.2, 11) * .6, lp(noise(.2), 600) * dec(.2, 18) * .4)


def tinychatter():
    d = 1.2; b = buf(d); a = 0.0
    while a < 1.05:
        place(b, click(.005, rng.uniform(5000, 6500)), a, rng.uniform(.3, .6)); a += rng.uniform(.03, .045)
    return b * np.minimum(1, T(d) / .05)


SFX = dict(
    e4_frost=frost, e4_snag=snag, e4_unravel=unravel, e4_land=land, e4_wind=wind, e4_chatter=chatter, e4_kazoo=kazoo,
    e4_breath=breath, e4_thaw=thaw,
    e4_leaf=leaf, e4_gasp=gasp, e4_shuffle=shuffle, e4_scribble=scribble,
    e4_water=water, e4_basket=basket, e4_fizz=fizz, e4_eyebrow=lambda: slide(900, 1600, .28),
    e4_boots=boots, e4_switch=switch, e4_tinny=tinny, e4_windup=windup, e4_skitter=skitter, e4_bling=bling,
    e4_stone=stone, e4_vane=vane,
    e4_desert=desert, e4_manna=manna, e4_gather=gather,
    e4_stove=stove, e4_yarn=yarn, e4_basket_lift=basket_lift, e4_needles=needles,
    e4_slide_down=lambda: slide(1700, 330, .75, .02), e4_flop=flop, e4_gust=gust,
    e4_peek=peek, e4_paperbag=paperbag, e4_erase=erase, e4_snap=snap, e4_inhale=inhale,
    # fun pass
    e4_toboggan=toboggan, e4_frost_lens=frost_lens, e4_squeak=squeak, e4_icicle=icicle, e4_flick=flick,
    e4_tiptoe=tiptoe, e4_knock=knock, e4_bead=bead, e4_chime=chime, e4_chime_tune=chime_tune, e4_melt=melt,
    e4_drip=drip, e4_fluff=fluff, e4_tap=tap, e4_roll=roll, e4_bump=bump, e4_pat=pat, e4_claps=claps,
    e4_gulp=gulp, e4_tinychatter=tinychatter,
)
