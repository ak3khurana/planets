"""Synthesized sound effects for Little Oak (numpy DSP, no samples).

Writes build/sfx/<name>.wav (48 kHz mono). Every effect is built from noise, sines,
inharmonic bell partials and Karplus-Strong plucks so the library is original and license-free.
"""
import re, os, sys
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), '..', 'build', 'sfx')
rng = np.random.default_rng(7)


def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def dec(d, k): return np.exp(-T(d) * k)
def att(x, a=.005):
    n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def fade(x, f=.02):
    n = min(len(x), int(f * SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x
def norm(x, peak=.89): m = np.max(np.abs(x)) or 1; return x / m * peak
def place(dst, src, at, g=1.0):
    i = int(at * SR); n = min(len(src), len(dst) - i)
    if n > 0: dst[i:i + n] += src[:n] * g
    return dst
def buf(d): return np.zeros(int(d * SR))
def M(*xs):
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[:len(x)] += x
    return out


def bell(f, d=1.2, k=3.0, parts=((1, 1), (2.76, .5), (5.4, .25), (8.93, .12)), bright=1.0):
    t = T(d); y = np.zeros_like(t)
    for r, a in parts:
        y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k * (1 + (r - 1) * .35 / bright))
    return att(y, .002)


def chirp(f0, f1, d, kind='exp'):
    t = T(d)
    if kind == 'exp': f = f0 * (f1 / f0) ** (t / d)
    else: f = f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def pluck(f, d=1.0, damp=.996):
    n = int(SR / f); b = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = b[i % n]; b[i % n] = damp * .5 * (b[i % n] + b[(i + 1) % n])
    return out


def sweep_noise(d, f0, f1, q=.35):
    """band-passed noise whose center frequency glides from f0 to f1 (block-wise)."""
    x = noise(d); out = np.zeros_like(x); blk = 512
    for i in range(0, len(x), blk):
        u = i / len(x); fc = f0 * (f1 / f0) ** u
        lo, hi = max(40, fc * (1 - q)), min(SR / 2 - 100, fc * (1 + q))
        seg = x[max(0, i - 2048):i + blk]
        y = bp(seg, lo, hi)[-min(blk, len(x) - i):]
        out[i:i + len(y)] = y
    return out


def whoosh(d=.6, f0=300, f1=2200, peak=.45):
    x = sweep_noise(d, f0, f1, .5); t = T(d)
    e = np.exp(-((t / d - peak) ** 2) / .045)
    return x * e


def thump(f=70, d=.35, drop=2.0):
    t = T(d); f_t = f * (1 + drop * np.exp(-t * 30))
    y = np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t * 11)
    return y + lp(noise(d), 600) * np.exp(-t * 40) * .5


def click(d=.02, f=3000): return bp(noise(d), f * .6, f * 1.4) * dec(d, 300)
def wood(f=900, d=.12): return att(np.sin(2 * np.pi * f * T(d)) * dec(d, 45) + bp(noise(d), f, min(f * 3, 20000)) * dec(d, 120) * .6, .001)
def coin_clink(): f = rng.uniform(3200, 4800); return bell(f, .35, 14, ((1, 1), (2.3, .5), (3.9, .3)))


S = {}

S['tumble'] = lambda: (lambda b: [place(b, thump(rng.uniform(60, 95), .3), a, g) for a, g in ((0, 1), (.22, .7), (.41, .8), (.66, .5), (.83, .9))] and place(b, flap_fx(.9), .1, .25))(buf(1.3))
def flap_fx(d=.6, rate=17):
    t = T(d); am = (np.sin(2 * np.pi * rate * t) > .2).astype(float)
    return bp(noise(d), 500, 2500) * lp(am, 80) * (1 - t / d)
S['flutter'] = lambda: flap_fx(.7, 18)
S['skid'] = lambda: sweep_noise(.7, 4200, 1800, .2) * (1 + .6 * np.sign(np.sin(2 * np.pi * 38 * T(.7)))) * dec(.7, 2.5)
S['chaching'] = lambda: (lambda b: [place(b, wood(1400, .06), 0), place(b, wood(900, .08), .08), place(b, bell(1975, 1.4, 2.4), .17)] + [place(b, coin_clink(), .22 + i * .045, .5) for i in range(6)] and b)(buf(1.6))
S['slide'] = lambda: whoosh(.55, 400, 2600, .7) + chirp(500, 1400, .55) * dec(.55, 3) * .15
S['sparkle'] = lambda: (lambda b: [place(b, bell(rng.uniform(3500, 6500), .4, 10, ((1, 1), (2.1, .3))), rng.uniform(0, .7), rng.uniform(.3, .8)) for _ in range(12)] and b)(buf(1.1))
S['glint'] = lambda: M(bell(3520, .6, 6, ((1, 1), (2, .4), (3, .2))), bell(5274, .4, 9) * .5)
S['thud'] = lambda: thump(55, .5, 1.5)
S['freeze'] = lambda: (lambda d: bp(noise(d), 800, 3500) * np.abs(np.sin(2 * np.pi * np.cumsum(6 + 30 * np.sin(2 * np.pi * 2.8 * T(d))) / SR)) * dec(d, 3))(.45)
S['pop'] = lambda: M(chirp(1100, 280, .09) * dec(.09, 30), click(.01, 2000) * .6)
S['chime'] = lambda: (lambda b: [place(b, bell(f, 1.4, 2.6), i * .09, .7) for i, f in enumerate((1047, 1319, 1568, 2093))] and b)(buf(1.8))
S['drum_fingers'] = lambda: (lambda b: [place(b, M(wood(rng.uniform(180, 240), .1), lp(noise(.1), 900) * dec(.1, 60) * .4), a, .8) for a in (0, .08, .16, .24, .5, .58, .66, .74)] and b)(buf(1.0))
S['tap_pencil'] = lambda: (lambda b: [place(b, wood(2100, .05), a, .7) for a in (0, .28, .56)] and b)(buf(.8))
def snore_fx():
    d = 2.6; t = T(d); e = np.clip(np.sin(np.pi * t / 1.5), 0, 1) ** 2
    buzz = signal.sawtooth(2 * np.pi * 85 * t) * (0.5 + .5 * np.sin(2 * np.pi * 28 * t))
    whistle = np.sin(2 * np.pi * 1300 * t) * np.clip(np.sin(np.pi * (t - 1.6) / 1.0), 0, 1) * .15
    return lp(buzz, 700) * e + lp(noise(d), 900) * e * .3 + whistle
S['snore'] = snore_fx
for n in (5, 2, 1):
    S[f'clinks{n}'] = (lambda n: lambda: (lambda b: [place(b, coin_clink(), i * .13 + rng.uniform(0, .02), .8) for i in range(n)] and b)(buf(.13 * n + .5)))(n)
S['whoosh'] = lambda: whoosh(.6)
S['swish'] = lambda: whoosh(.3, 900, 4000, .4)
S['sigh'] = lambda: (lambda d: (bp(noise(d), 400, 1400) * .7 + bp(noise(d), 1800, 3200) * .25) * np.exp(-((T(d) / d - .3) ** 2) / .06))(1.1)
S['ting'] = lambda: bell(2637, 1.0, 3.5)
S['lab_bubble'] = lambda: (lambda b: [place(b, chirp(f, f * 2.2, .07) * dec(.07, 25), rng.uniform(0, 1.3), rng.uniform(.3, .9)) for f in rng.uniform(300, 900, 16)] and b)(buf(1.5))
S['chalk'] = lambda: (lambda d: bp(noise(d), 2500, 6000) * (0.4 + .6 * (np.sin(2 * np.pi * 6 * T(d)) > 0)) * .6 + np.sin(2 * np.pi * 3200 * T(d)) * .05 * (np.sin(2 * np.pi * 6 * T(d)) > .7))(1.2)
S['toss'] = lambda: whoosh(.35, 600, 3500, .5) + chirp(600, 1800, .35) * dec(.35, 4) * .2
S['catch'] = lambda: M(thump(140, .2, .5) * .6, bp(noise(.2), 2000, 5000) * dec(.2, 30) * .3)
S['spin'] = lambda: (lambda d: np.sin(2 * np.pi * np.cumsum(250 + 500 * np.sin(np.pi * T(d) / d)) / SR) * (0.5 + .5 * np.sin(2 * np.pi * np.cumsum(8 + 30 * np.sin(np.pi * T(d) / d)) / SR)) * np.sin(np.pi * T(d) / d) * .5 + whoosh(d, 400, 1500) * .6)(1.0)
S['splat'] = lambda: lp(noise(.45), 1200) * dec(.45, 9) + sweep_noise(.45, 1500, 300, .4) * dec(.45, 6) * .8
S['gasp_swoosh'] = lambda: whoosh(.45, 500, 3000, .8)
S['flip'] = lambda: (lambda b: [place(b, whoosh(.12, 1500, 3500), 0), place(b, whoosh(.12, 1500, 3500), .14), place(b, wood(600, .1), .3)] and b)(buf(.6))
S['boing'] = lambda: (lambda d: np.sin(2 * np.pi * np.cumsum(180 * (1 + .5 * np.exp(-T(d) * 6)) * (1 + .12 * np.sin(2 * np.pi * 14 * T(d)))) / SR) * dec(d, 4.5))(.8)
S['shimmer'] = lambda: (lambda b: [place(b, bell(f, 1.0, 3.5), i * .045, .45) for i, f in enumerate([1568 * 2 ** (k / 12) for k in (0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24)])] and b)(buf(1.6))
S['tag'] = lambda: M(flap_fx(.25, 24) * .6, click(.015, 2500) * .8)
def ripple_fx():
    b = buf(1.4)
    for i, f in enumerate((523, 659, 784, 1047, 1319)):
        place(b, np.sin(2 * np.pi * np.cumsum(f * (1 + .03 * np.sin(2 * np.pi * 7 * T(.6)))) / SR) * dec(.6, 5) * att(np.ones(int(.6 * SR)), .02), i * .1, .5)
    return b
S['ripple'] = ripple_fx
def pad(freqs, d, a=.4, r=.6):
    t = T(d); y = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + .5 * np.sin(2 * np.pi * f * 2.003 * t) for f in freqs)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return y * np.clip(e, 0, 1)
S['glow'] = lambda: place(pad((392, 587, 784, 988), 1.8, .7, .8) * .5, S['sparkle'](), .3, .25)
def harp_gliss(notes, gap=.05, d=1.6, damp=.9985):
    b = buf(d + gap * len(notes))
    for i, f in enumerate(notes): place(b, pluck(f, d, damp), i * gap, .5)
    return b
MAJ = lambda root, n, up=True: [root * 2 ** (k / 12) for k in ([0, 2, 4, 7, 9][i % 5] + 12 * (i // 5) for i in range(n))][::1 if up else -1]
S['window_open'] = lambda: (lambda b: place(place(b, whoosh(1.6, 200, 3000, .7) * .7, 0), harp_gliss(MAJ(294, 14), .06), .3))(buf(2.6))
S['timesweep'] = lambda: (lambda d: hp(noise(d), 3000) * (T(d) / d) ** 3 * .5 + whoosh(d, 200, 4000, .85) * .8)(2.4)
S['badge'] = lambda: (lambda b: place(place(b, sum(bell(f, 2.0, 1.8) for f in (1047, 1319, 1568, 2093)) * .4, 0), S['sparkle'](), .1, .6))(buf(2.2))
S['close_bloom'] = lambda: (lambda b: place(place(b, harp_gliss(MAJ(294, 12, False), .06), 0), whoosh(1.2, 2500, 400, .5) * .5, .1))(buf(2.0))
S['spin_swing'] = lambda: M(S['spin']() * .8, (lambda d: np.sin(2 * np.pi * np.cumsum(1800 + 400 * np.sin(2 * np.pi * 3 * T(d))) / SR) * (np.sin(2 * np.pi * 3 * T(d)) > .6) * .12)(1.0))
S['swoop'] = lambda: whoosh(.9, 250, 2500, .55) + chirp(900, 400, .9) * np.sin(np.pi * T(.9) / .9) * .08
S['phone_ping'] = lambda: (lambda b: [place(b, np.sin(2 * np.pi * f * T(.25)) * dec(.25, 10) * att(np.ones(int(.25 * SR)), .005), a, .6) for a, f in ((0, 1319), (.11, 1760))] and b)(buf(.5))
S['shutter'] = lambda: (lambda b: [place(b, M(click(.02, 2500), wood(1800, .04) * .5), 0), place(b, M(click(.02, 3500), wood(2400, .04) * .5), .07)] and b)(buf(.25))
S['thought_in'] = lambda: (lambda b: place(place(b, harp_gliss(MAJ(392, 10), .05, 1.2), 0), bell(2349, 1.2, 3), .5, .4))(buf(1.8))
def crack_fx():
    b = buf(.8); place(b, hp(noise(.05), 800) * dec(.05, 60), 0, 1.0)
    place(b, thump(120, .25, .8) * .6, 0)
    for _ in range(14): place(b, click(.01, rng.uniform(1500, 5000)), rng.uniform(.02, .5), rng.uniform(.2, .7))
    return b
S['crack'] = crack_fx
S['glitter_fall'] = lambda: (lambda b: [place(b, bell(f, .35, 12, ((1, 1), (2.1, .3))), i * .07 + rng.uniform(0, .03), .5) for i, f in enumerate(np.geomspace(6500, 2200, 18))] and b)(buf(1.8))
S['hay'] = lambda: M(bp(noise(.6), 1500, 6000) * dec(.6, 6) * (1 + .5 * np.sin(2 * np.pi * 40 * T(.6))) * .6, thump(90, .3, .4) * .7)
S['sign_flip'] = lambda: (lambda b: place(place(b, whoosh(.2, 800, 3000), 0), wood(700, .1), .2))(buf(.5))
def squeal_fx():
    d = 2.2; b = buf(d)
    for i in range(6):
        sq = np.sin(2 * np.pi * np.cumsum(2100 + 300 * np.sin(2 * np.pi * 9 * T(.18))) / SR) * np.sin(np.pi * T(.18) / .18)
        place(b, sq, i * .3 + rng.uniform(0, .05), .25)
    return b + lp(noise(d), 200) * .35 * np.minimum(1, T(d) * 3)
S['cart_squeal'] = squeal_fx
S['bulbs'] = lambda: (lambda b: [place(b, M(bell(f, .5, 7, ((1, 1), (3, .2))), click(.01, 4000) * .3), i * .14, .6) for i, f in enumerate((1568, 1976, 2349, 3136))] and b)(buf(1.1))
S['pages'] = lambda: (lambda b: [place(b, whoosh(.16, 1200, 4500, .4) * .8, a) for a in (0, .18, .36)] and b)(buf(.7))
S['blush_poof'] = lambda: M(lp(noise(.3), 1500) * dec(.3, 14), chirp(1400, 2400, .12) * dec(.12, 20) * .25)
S['ding'] = lambda: bell(1568, 1.4, 2.4)
S['acorn_pop'] = lambda: M(chirp(700, 250, .06) * dec(.06, 40), wood(520, .12) * .7)
S['correct'] = lambda: (lambda b: [place(b, bell(f, 1.0, 3.5) * .7, a) for a, f in ((0, 1319), (.12, 1760))] and b)(buf(1.3))
S['shop_bell'] = lambda: (lambda b: [place(b, bell(2093, 1.0, 4, ((1, 1), (2.4, .4), (4.1, .2))), a, g) for a, g in ((0, 1), (.13, .7), (.25, .5))] and b)(buf(1.4))
S['clack'] = lambda: M(wood(750, .1), click(.01, 2000) * .4)
# extra cues used by the mix (record scratch, stings)
S['scratch'] = lambda: (lambda d: bp(noise(d), 600, 4000) * np.abs(np.sin(2 * np.pi * np.cumsum(4 + 22 * np.sin(2 * np.pi * 3.5 * T(d))) / SR)) * dec(d, 2.5))(.5)


# ───────── Episode 2 ─────────
S['bonk'] = lambda: M(thump(240, .25, 1.2), bell(880, .5, 9, ((1, 1), (2.7, .4))) * .5, chirp(1200, 500, .2) * dec(.2, 12) * .2)
S['door_bang'] = lambda: (lambda b: place(place(place(b, thump(70, .5, 1.0), 0), wood(320, .25) * .8, 0), M(wood(900, .08), click(.015, 3000)) * .5, .05))(buf(.8))
S['zip'] = lambda: whoosh(.28, 700, 5200, .35) + chirp(800, 2600, .28) * dec(.28, 6) * .2
def gnaw_fx():
    d = 1.6; b = buf(d)
    for i in range(18):
        place(b, M(bp(noise(.06), 1800, 5500) * dec(.06, 50), wood(rng.uniform(500, 700), .05) * .5), i * .085 + rng.uniform(0, .012), rng.uniform(.5, .9))
    return b
S['gnaw'] = gnaw_fx
S['march'] = lambda: (lambda b: [place(b, M(wood(rng.uniform(1700, 2300), .03) * .5, click(.01, 3500) * .4), i * .16 + rng.uniform(0, .01), .4 + .3 * (i % 2)) for i in range(14)] and b)(buf(2.4))
S['whistle'] = lambda: (lambda d: np.sin(2 * np.pi * np.cumsum(2600 + 120 * np.sin(2 * np.pi * 30 * T(d))) / SR) * np.minimum(1, T(d) * 40) * np.minimum(1, (d - T(d)) * 20) * .5 + bp(noise(d), 2000, 4000) * .06)(.45)
S['stagger'] = lambda: (lambda b: [place(b, thump(rng.uniform(80, 110), .18, .6) * .8, a) for a in (0, .42, .7, 1.2)] and place(b, S['sigh'](), .3, .5))(buf(1.6))
S['flour_poof'] = lambda: M(lp(noise(.7), 2200) * dec(.7, 5) * np.minimum(1, T(.7) * 60), thump(90, .3, .6) * .7, hp(noise(.7), 4000) * dec(.7, 7) * .2)
S['stopwatch'] = lambda: (lambda b: [place(b, M(click(.008, 3800), wood(2600, .03) * .4), a, .8) for a in (0, .09)] and b)(buf(.3))
S['basket_drop'] = lambda: (lambda b: place(place(b, M(wood(260, .2), thump(130, .25, .6) * .5), 0), sum(place(buf(.9), wood(rng.uniform(1500, 3200), .04), rng.uniform(.05, .7), rng.uniform(.2, .6)) for _ in range(16)), .05))(buf(1.0))
S['deflate'] = lambda: (lambda d: (signal.sawtooth(2 * np.pi * np.cumsum(420 * np.exp(-T(d) * 1.1) * (1 + .04 * np.sin(2 * np.pi * 23 * T(d)))) / SR) * .35 + bp(noise(d), 900, 3000) * .25) * np.minimum(1, T(d) * 30) * np.minimum(1, (d - T(d)) * 3))(1.9)
S['clink'] = lambda: coin_clink()
S['squish'] = lambda: M(lp(noise(.3), 900) * dec(.3, 12), chirp(500, 160, .25) * dec(.25, 10) * .4, bp(noise(.3), 1500, 3000) * dec(.3, 20) * .3)
S['strain'] = lambda: (lambda d: lp(signal.sawtooth(2 * np.pi * np.cumsum(140 + 30 * T(d) + 8 * np.sin(2 * np.pi * 9 * T(d))) / SR), 900) * np.minimum(1, T(d) * 4) * np.minimum(1, (d - T(d)) * 6) * .5)(1.1)
S['wind'] = lambda: (lambda d: bp(noise(d), 300, 1600) * (0.5 + .5 * np.sin(2 * np.pi * .35 * T(d)) ** 2) * np.minimum(1, T(d) / .8) * np.minimum(1, (d - T(d)) / .8))(3.2)
S['grain_pour'] = lambda: (lambda d: (bp(noise(d), 2500, 8000) * .5 + bp(noise(d), 600, 1800) * .3) * (0.7 + .3 * np.abs(np.sin(2 * np.pi * 11 * T(d)))) * np.minimum(1, T(d) / .3) * np.minimum(1, (d - T(d)) / .6))(2.6)
S['hammer'] = lambda: M(bell(1660, .8, 6, ((1, 1), (2.43, .6), (3.95, .35), (5.7, .2))), thump(160, .15, .4) * .6, click(.01, 4000) * .6)
def press_fx():
    b = buf(2.1)
    for a in (0, .5, 1.0, 1.5):
        place(b, M(wood(300, .12), thump(95, .2, .5) * .6, click(.02, 1800) * .5), a, .8)   # ka-
        place(b, M(wood(1400, .05), click(.01, 3000)) * .4, a + .22)                         # -chunk
    return b
S['press'] = press_fx
S['rattle'] = lambda: (lambda b: [place(b, M(wood(rng.uniform(250, 600), .05), click(.01, rng.uniform(1500, 3500)) * .5), i * .045 + rng.uniform(0, .01), rng.uniform(.4, 1)) for i in range(26)] and b)(buf(1.4))
S['clank'] = lambda: M(bell(420, .9, 5, ((1, 1), (2.31, .7), (3.73, .5), (5.2, .3))), thump(80, .3, .6) * .7, hp(noise(.2), 2000) * dec(.2, 25) * .4)
S['burst'] = lambda: (lambda b: place(place(place(b, M(thump(60, .6, 1.2), lp(noise(.6), 2500) * dec(.6, 6)), 0), S['boing']() * .6, .05), whoosh(1.2, 300, 4000, .6) * .7, .1))(buf(1.6))
S['paper_storm'] = lambda: (lambda b: [place(b, M(whoosh(.18, 1200, 4500, .3) * .6, bp(noise(.08), 3000, 7000) * dec(.08, 40) * .5), rng.uniform(0, 2.4), rng.uniform(.2, .7)) for _ in range(34)] and b)(buf(2.8))
def honk_fx():
    d = .55; t = T(d)
    f = 440 * (1 + .25 * np.sin(np.pi * np.minimum(1, t / .18)) ) * (1 - .18 * (t > .22))
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    x = bp(x, 500, 2600, 2) + .6 * bp(x, 1100, 1500, 2)
    e = np.minimum(1, t * 60) * np.minimum(1, (d - t) * 18) * (1 - .35 * ((t > .2) & (t < .25)))
    return np.tanh(x * e * 2.2)
S['honk'] = honk_fx
S['buzz'] = lambda: (lambda d: lp(signal.sawtooth(2 * np.pi * np.cumsum(210 + 25 * np.sin(2 * np.pi * 3 * T(d))) / SR), 1500) * (0.6 + .4 * np.sin(2 * np.pi * 37 * T(d))) * np.minimum(1, T(d) * 5) * np.minimum(1, (d - T(d)) * 4) * .5)(1.6)
S['plop'] = lambda: M(lp(noise(.2), 600) * dec(.2, 18), thump(150, .15, .5) * .6)
S['stamp'] = lambda: M(thump(110, .3, 1.0), wood(380, .18) * .8, lp(noise(.12), 1500) * dec(.12, 30) * .5)
def crickets_fx():
    d = 6.0; b = buf(d)
    for k in range(2):
        f = 4300 + k * 450; per = .9 + k * .23
        a = .1 + k * .37
        while a < d - .4:
            for j in range(3): place(b, np.sin(2 * np.pi * f * T(.04)) * np.sin(np.pi * T(.04) / .04), a + j * .055, .35 - k * .1)
            a += per + rng.uniform(-.05, .05)
    return b + bp(noise(d), 200, 800) * .02
S['crickets'] = crickets_fx


def episode_sfx(ep):
    """An episode may add its own sounds in <ep>/sfxdefs.py: a dict SFX = {name: function() -> mono array at SR},
    written with the helpers here (import them with `from sfx import *`). Names must not clash with S."""
    import importlib.util
    f = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', ep, 'sfxdefs.py'))
    if not os.path.exists(f): return {}
    spec = importlib.util.spec_from_file_location(ep + '_sfxdefs', f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    clash = set(m.SFX) & set(S)
    if clash: raise SystemExit(f'{ep}/sfxdefs.py redefines {sorted(clash)}')
    return m.SFX


def main():
    """usage: python3 lib/sfx.py [epNNN ...] [name ...]   (episode ids add that episode's sfxdefs.py sounds)"""
    os.makedirs(OUT, exist_ok=True)
    args = sys.argv[1:]
    for a in [a for a in args if re.fullmatch(r'ep\d{3}', a)]: S.update(episode_sfx(a))
    names = [a for a in args if not re.fullmatch(r'ep\d{3}', a)] or list(S)
    for n in names:
        y = np.asarray(S[n](), dtype=float)
        y = fade(att(hp(y, 30), .002), .03)
        sf.write(os.path.join(OUT, n + '.wav'), norm(y, .8), SR)
    print(len(names), 'sfx ->', os.path.abspath(OUT))


if __name__ == '__main__':
    main()
