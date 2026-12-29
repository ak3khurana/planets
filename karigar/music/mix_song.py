"""Mix + master one song for the music video, with picture-synced sound effects.

python3 mix_song.py ghoda  ->  build/music/ghoda/mix.wav (48 kHz stereo, -14 LUFS)

Vocals use the neural (Seed-VC) lead stems when they exist, the WORLD stems
otherwise. Sound effects are placed at the same moments the animation shows
the action (both sides use the same section clock and the same hash()).
"""
import os, sys, json, math
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from pedalboard import (Pedalboard, HighpassFilter, LowpassFilter, PeakFilter, HighShelfFilter, Compressor,
                        Reverb, Delay, Limiter, Gain)

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from engine import SR, bp, lp, hp, env_exp, place, whoosh, cricket, firework, neigh, jingle  # noqa
from arrange import clap  # noqa

BUILD = os.path.join(os.path.dirname(HERE), 'build')
rng = np.random.default_rng(11)

# stem -> (level dB relative to the lead vocal, pan)
INSTR = dict(bass=(-4.5, 0), perc=(-4, 0), harmonium=(-9.5, -0.25), pizz=(-8.5, 0.3), strings=(-8.5, 0), santoor=(-7.5, -0.35),
             flute=(-6, 0.25), shehnai=(-7.5, -0.2), glock=(-10.5, 0.4), brass=(-7.5, 0.1), choir=(-13.5, 0), timpani=(-7.5, 0),
             harp=(-5.5, -0.3))
VOX = dict(lead=(0, 0), lead2=(-2.5, 0.12), double=(-9, -0.35), harm=(-10.5, 0.35), harmhi=(-12, -0.3), low=(-13, 0.15))


def jhash(n):   # identical to hash() in engine.js
    s = math.sin(n * 127.1 + 311.7) * 43758.5453
    return s - math.floor(s)


def load(path, n):
    x, sr = sf.read(path, dtype='float32', always_2d=True)
    assert sr == SR, (path, sr)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, 1)
    out = np.zeros((n, 2), np.float32)
    m = min(n, len(x)); out[:m] = x[:m]
    return out


def loud(x):
    meter = pyln.Meter(SR)
    try:
        v = meter.integrated_loudness(x)
        return v if np.isfinite(v) else -70.0
    except Exception:
        return -70.0


def pan(x, p):
    m = x.mean(1)
    gl, gr = math.cos((p + 1) * math.pi / 4) * 1.414, math.sin((p + 1) * math.pi / 4) * 1.414
    return np.stack([m * gl, m * gr], 1) * 0.5 + x * 0.5 * np.array([[gl, gr]])


# ------------------------------------------------------------------ sound effects
def chime(n=7, base=1568.0, dur=0.7, v=1.0):
    L = int((dur + 1.4) * SR); out = np.zeros(L); t = np.arange(L) / SR
    scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    for i in range(n):
        f = base * 2 ** (scale[i % len(scale)] / 12); s = int(i * dur / n * SR)
        tt = t[:L - s]
        out[s:] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt / 0.35) * 0.3
    return out * v


def trumpet(v=1.0):   # cartoon elephant
    L = int(1.0 * SR); t = np.arange(L) / SR; u = t / 1.0
    f = 320 + 520 * np.clip(u / 0.15, 0, 1) - 180 * np.clip((u - 0.5) / 0.5, 0, 1)
    f = f * (1 + 0.025 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(h * ph) / h for h in range(1, 16))
    y = bp(src, 500, 1600) + 0.6 * bp(src, 1800, 3400) + 0.15 * rng.standard_normal(L)
    return y * np.clip(u / 0.04, 0, 1) * (1 - u) ** 0.5 * v / 3


def rooster(v=1.0):
    parts = [(0.16, 480, 900), (0.1, 900, 950), (0.26, 980, 1150), (0.7, 1150, 650)]
    ys = []
    for d, f0, f1 in parts:
        L = int(d * SR); t = np.arange(L) / SR; u = t / d
        f = f0 + (f1 - f0) * u; f *= 1 + 0.02 * np.sin(2 * np.pi * 34 * t)
        ph = 2 * np.pi * np.cumsum(f) / SR
        src = sum(np.sin(h * ph) / h ** 0.9 for h in range(1, 10)) * (1 + 0.4 * np.sin(2 * np.pi * 70 * t))
        y = bp(src, 900, 2600) + 0.4 * bp(src, 2800, 4200)
        y *= np.sin(np.pi * u) ** 0.4
        ys += [y, np.zeros(int(0.035 * SR))]
    y = np.concatenate(ys)
    return y / (np.abs(y).max() + 1e-9) * v


def birds(dur, v=1.0, seed=1):
    r = np.random.default_rng(seed); L = int(dur * SR); out = np.zeros(L)
    t = 0.2
    while t < dur - 0.5:
        for k in range(r.integers(2, 5)):
            d = 0.05 + r.random() * 0.05; n = int(d * SR); tt = np.arange(n) / SR
            f0 = 2800 + r.random() * 1600; f = f0 * (1 - 0.35 * tt / d)
            ch = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2
            s = int((t + k * 0.09) * SR)
            if s + n < L:
                out[s:s + n] += ch * (0.5 + 0.5 * r.random())
        t += 0.6 + r.random() * 1.6
    return out * 0.18 * v


def flutter(dur, v=1.0):
    L = int(dur * SR); t = np.arange(L) / SR
    y = bp(rng.standard_normal(L), 250, 1600) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t)) ** 2
    return y * np.sin(np.pi * t / dur) * 0.6 * v


def brush(v=1.0):
    L = int(0.32 * SR); u = np.linspace(0, 1, L)
    return bp(rng.standard_normal(L), 2500, 7000) * np.sin(np.pi * u) ** 2 * 0.25 * v


def crowd(dur, v=1.0):
    L = int(dur * SR); t = np.arange(L) / SR
    n = bp(rng.standard_normal(L), 300, 2400)
    am = np.ones(L)
    for k in range(6):
        am += 0.25 * np.sin(2 * np.pi * (0.3 + k * 0.17) * t + k)
    fade = np.clip(t / 1.5, 0, 1) * np.clip((dur - t) / 1.5, 0, 1)
    return n * am * fade * 0.05 * v


def cheer(v=1.0):
    L = int(1.1 * SR); t = np.arange(L) / SR; u = t / 1.1; out = np.zeros(L)
    for k in range(7):
        f = (280 + 60 * k) * (1 + 0.35 * np.clip(u / 0.3, 0, 1)) * (1 + 0.01 * np.sin(2 * np.pi * (5 + k) * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        src = sum(np.sin(h * ph) / h for h in range(1, 12))
        out += bp(src, 600, 900) + 0.7 * bp(src, 1500, 2100) + 0.3 * bp(src, 2600, 3200)
    out *= np.clip(u / 0.06, 0, 1) * (1 - u) ** 1.2
    return out / (np.abs(out).max() + 1e-9) * v


def boing(v=1.0):
    L = int(0.5 * SR); t = np.arange(L) / SR
    f = 180 + 420 * (t / 0.5) * (1 + 0.2 * np.sin(2 * np.pi * 18 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.25) * 0.5 * v


def puff(v=1.0):
    L = int(0.5 * SR); u = np.linspace(0, 1, L)
    return lp(rng.standard_normal(L), 700) * np.sin(np.pi * u) ** 3 * 0.6 * v


def music_box(t0, buf, unit=0.32):
    mel = "F#5/1 F#5/1 A5/1 D6/2 A5/1 B5/2 G5/1 B5/2 G5/1 E6/2 C#6/1 B5/2 A5/1 B5/1 C#6/1 D6/4"
    pcs = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    t = t0
    for tok in mel.split():
        p, d = tok.split('/'); d = float(d)
        midi = 12 * (int(p[-1]) + 1) + pcs[p[0]] + (1 if '#' in p else 0)
        f = 440 * 2 ** ((midi - 69) / 12); L = int(2.0 * SR); tt = np.arange(L) / SR
        y = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 3.01 * tt) * np.exp(-tt / 0.15)) * np.exp(-tt / 0.6)
        place(buf, t, y * 0.22, 1.0, 0.2 * math.sin(t))
        t += d * unit


def sfx_track(meta, n):
    B = np.zeros((n, 2))
    sec = {s['name']: s for s in meta['sections']}
    bar, U = meta['bar'], meta['unit']
    L = lambda name, i: sec[name]['t0'] + i * 2 * bar
    # night workshop
    place(B, 0.0, cricket(10.5) * np.clip(np.linspace(0, 6, int(10.5 * SR)), 0, 1), 0.7, 0.3)
    for k in range(6):
        place(B, 0.3 + k * (2 * math.pi / 5.2), brush(0.9), 0.5, 0.25)
    place(B, 8.75, puff(), 0.8, -0.2)
    place(B, sec['verse1']['t0'] - 0.15, chime(9, 1318.5, 0.9), 0.55, 0)
    place(B, L('verse1', 1) - 0.2, chime(7, 1760, 0.6), 0.45, 0)
    place(B, L('verse1', 3) + 0.5, chime(7, 2093, 0.5), 0.35, 0.2)
    place(B, L('verse1', 4) + 0.1, trumpet(), 0.55, -0.4)
    place(B, L('verse1', 5) - 0.2, flutter(1.6), 0.5, 0.45)
    place(B, sec['verse1']['t0'], cricket(20) * 0.5, 0.5, -0.3)
    # chorus 1 flight
    place(B, L('chorus1', 5), whoosh(1.3, 1.0, True), 0.35, 0)
    place(B, L('chorus1', 3) + 0.6, chime(6, 1568, 0.5), 0.3, 0)
    # inter: off into the morning
    ti = sec['inter']['t0']
    place(B, ti + 1.6, whoosh(0.9, 1.0, True), 0.55, 0.3)
    place(B, ti + 2.4, rooster(), 0.42, -0.35)
    place(B, ti + 2.2, birds(22, 1.0, 3), 1.0, 0.4)
    place(B, ti + 2.2, birds(22, 0.8, 4), 1.0, -0.4)
    # chorus 2 leap over the rock
    lp_ = L('chorus2', 5) + 0.1
    place(B, lp_, boing(), 0.5, 0); place(B, lp_ + 1.5, puff(0.8), 0.6, 0); place(B, lp_ + 1.5, chime(5, 1760, 0.4), 0.3, 0)
    place(B, sec['chorus2']['t0'], birds(18, 0.7, 5), 1.0, 0.2)
    # the fair
    td = sec['dance']['t0']
    place(B, td - 0.5, crowd(sec['sunset']['t0'] - td + 1), 1.0, -0.2)
    place(B, td - 0.5, crowd(sec['sunset']['t0'] - td + 1), 1.0, 0.25)
    place(B, td + 2.6, cheer(), 0.32, -0.2); place(B, td + 2.75, cheer(), 0.26, 0.3)
    for k in range(8):
        place(B, td + 2.8 + k * 0.23, clap(0.8), 0.3, -0.5 + k * 0.13)
    # sunset / dusk
    place(B, sec['verse4']['t0'] + 4, cricket(20) * np.clip(np.linspace(0, 4, int(20 * SR)), 0, 1), 0.6, 0.3)
    place(B, L('verse4', 2) - 0.1, chime(9, 1046.5, 1.2), 0.4, 0.2)          # the memory bubble
    place(B, L('verse4', 6), chime(8, 1318.5, 1.0), 0.28, -0.2)              # hearts
    # finale
    place(B, sec['build']['t0'] + 1.0, whoosh(1.4, 1.0, True), 0.45, 0)
    s4 = sec['chorus4']; tg = sec['tag']['t0']
    rate, life = 2.0, 2.2
    i = 0
    while True:
        born = s4['t0'] - 0.3 + i / rate
        if born > meta['dur']:
            break
        tb = born + 0.45
        part = -1 if tb < s4['t0'] else (9 if tb >= tg else int((tb - s4['t0']) // (4 * bar)))
        if part in (-1, 0, 2, 9) and i % 2 == 0:
            x = 150 + jhash(171 * 1000 + i * 7.13 + 1 * 3.1) * 1600
            place(B, tb, firework(0.8), 0.16, (x / 1920) * 1.6 - 0.8)
        i += 1
    place(B, tg + 1.85, chime(10, 1568, 0.7), 0.5, -0.1)
    place(B, tg + 2.55, chime(8, 2093, 0.6), 0.4, 0.1)
    te = sec['end']['t0']
    place(B, te + 0.4, neigh(1.1, 1.0), 0.32, 0.15)
    place(B, te + 1.1, cheer(), 0.3, -0.2)
    music_box(meta['dur'] + 0.2, B)
    return B.astype(np.float32)


def limit(x, thr, look=0.004, rel=0.12):
    """look-ahead peak limiter: gain never lets |x| exceed thr."""
    from scipy.ndimage import maximum_filter1d
    a = np.abs(x).max(1)
    w = int(look * SR) * 2 + 1
    pk = maximum_filter1d(a, w)
    g = np.minimum(1.0, thr / (pk + 1e-12))
    # release smoothing (attack is instant thanks to the look-ahead window)
    from scipy.signal import lfilter
    k = math.exp(-1 / (rel * SR))
    gs = 1 - lfilter([1 - k], [1, -k], 1 - g)
    gs = np.minimum(gs, g)
    gs = np.convolve(gs, np.ones(w) / w, mode='same')
    y = x * gs[:, None]
    return np.clip(y, -thr, thr)


def main(key):
    d = os.path.join(BUILD, 'music', key)
    meta = json.load(open(os.path.join(d, 'song.json')))
    tail = 9.5
    n = int((meta['dur'] + tail) * SR)
    # ---- vocals
    vox = np.zeros((n, 2), np.float32)
    lead_ref = None
    for stem, (db, p) in VOX.items():
        f = os.path.join(d, f'vox_{stem}_svc.wav')
        src = 'svc'
        if not os.path.exists(f):
            f = os.path.join(d, f'vox_{stem}.wav'); src = 'world'
        if not os.path.exists(f):
            continue
        x = load(f, n)
        chain = Pedalboard([HighpassFilter(110 if stem != 'low' else 70), PeakFilter(300, -2.5, 1.0),
                            PeakFilter(3300, 3.0 if stem in ('lead', 'lead2') else 1.0, 0.8), HighShelfFilter(9500, 2.0),
                            Compressor(-22, 3.0, 4, 90)])
        x = chain(x.T.copy(), SR).T
        l = loud(x)
        if stem == 'lead':
            lead_ref = l
        g = 10 ** (((lead_ref if lead_ref is not None else -20) + db - l) / 20) if l > -60 else 0
        vox += pan(x * g, p)
        print(f'{stem:7s} {src:5s} {l:6.1f} LUFS  gain {20 * np.log10(g + 1e-9):+.1f} dB')
    # vocal reverb + echo sends
    rv = Pedalboard([Reverb(room_size=0.58, damping=0.45, wet_level=1.0, dry_level=0.0, width=1.0), LowpassFilter(7500)])(vox.T.copy(), SR).T
    dl = Pedalboard([Delay(delay_seconds=3 * meta['unit'], feedback=0.22, mix=1.0), HighpassFilter(500), LowpassFilter(5000)])(vox.T.copy(), SR).T
    vox_bus = vox + 0.22 * rv + 0.09 * dl
    # ---- instruments
    mus = np.zeros((n, 2), np.float32)
    for stem, (db, p) in INSTR.items():
        f = os.path.join(d, stem + '.wav')
        if not os.path.exists(f):
            continue
        x = load(f, n); l = loud(x)
        if l < -60:
            continue
        g = 10 ** ((lead_ref + db - l) / 20)
        mus += pan(x * g, p) if p else x * g
    mrv = Pedalboard([Reverb(room_size=0.4, damping=0.5, wet_level=1.0, dry_level=0.0, width=1.0)])(mus.T.copy(), SR).T
    mus = mus + 0.12 * mrv
    # duck the band a little under the singing
    env = np.abs(vox.mean(1))
    k = int(0.03 * SR); env = np.convolve(env, np.ones(k) / k, mode='same')
    env = env / (np.percentile(env[env > 1e-4], 95) + 1e-9) if (env > 1e-4).any() else env
    duck = 10 ** (-2.5 * np.clip(env, 0, 1) / 20)
    mus *= duck[:, None]
    # ---- sfx
    sfx = sfx_track(meta, n)
    sfx = Pedalboard([Reverb(room_size=0.3, wet_level=0.15, dry_level=0.9)])(sfx.T.copy(), SR).T
    sfx = sfx * 10 ** ((lead_ref + 9) / 20)
    print(f'balance: vocals {loud(vox_bus):.1f}  band {loud(mus):.1f}  sfx {loud(sfx):.1f} LUFS')
    mix = vox_bus + mus + sfx
    # ---- master
    mix = Pedalboard([HighpassFilter(28), Compressor(-16, 2.0, 25, 250), PeakFilter(120, 1.0, 0.8), HighShelfFilter(11000, 1.0)])(mix.T.copy(), SR).T
    fade = np.ones(n); fe = int(1.2 * SR); fade[-fe:] = np.linspace(1, 0, fe) ** 2
    mix *= fade[:, None]
    for it in range(3):            # normalise, then limit, then re-check (limiting lowers loudness a little)
        l = loud(mix)
        mix *= 10 ** ((-14 - l) / 20)
        mix = limit(mix, 10 ** (-1.2 / 20))
        print('  loudness pass', it, round(l, 2), '->', round(loud(mix), 2))
    l2 = loud(mix)
    out = os.path.join(d, 'mix.wav')
    sf.write(out, mix.astype(np.float32), SR, subtype='PCM_24')
    print('mix', out, f'{l2:.1f} LUFS  peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS  dur {n / SR:.1f}s')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'ghoda')
