"""Final audio mix for an episode.

Buses
  dialogue  every spoken clip, loudness-matched per line, with its fx (distant, whisper, thought,
            offscreen, muffled, phone_bright) and a touch of shared room reverb
  songs     the three sung pieces (title chant, memory-verse song, Sammy's reprise) on a plate reverb
  sfx       the synthesized effects at per-effect levels
  music     the score cues, loudness-matched per cue, faded, and ducked under the dialogue

Master: summed, normalized to -16 LUFS integrated, true-peak limited to -1.5 dBTP.
Writes build/<ep>/mix.wav (stereo, 48 kHz, 24-bit) and build/<ep>/mix_report.txt.

usage: python3 lib/mix.py ep001
"""
import json, os, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln, pyworld as pw
from scipy.signal import butter, sosfilt, oaconvolve, resample_poly
from scipy.ndimage import minimum_filter1d

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
SR = 48000
METER = pyln.Meter(SR)
RNG = np.random.default_rng(7)

def db(x): return 10 ** (x / 20)

def lufs(x):
    if len(x) < SR * .45:
        x = np.concatenate([x, np.zeros(int(SR * .45) - len(x) + 10) if x.ndim == 1 else np.zeros((int(SR * .45) - len(x) + 10, x.shape[1]))])
    v = METER.integrated_loudness(x)
    return v if np.isfinite(v) else -70.0

def filt(x, kind, f, order=2):
    sos = butter(order, f, btype=kind, fs=SR, output='sos')
    return sosfilt(sos, x, axis=0)

def ir(seconds, decay, pre=0.0, bright=6000, seed=1):
    """Stereo synthetic reverb impulse: decorrelated, exponentially decaying, darkening noise."""
    r = np.random.default_rng(seed)
    n = int(seconds * SR); t = np.arange(n) / SR
    env = np.exp(-6.9 * t / decay)
    out = []
    for ch in range(2):
        x = r.standard_normal(n) * env
        x = filt(x, 'low', bright) * .6 + filt(x, 'low', bright / 3) * .4
        x[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))
        out.append(np.concatenate([np.zeros(int(pre * SR)), x]))
    y = np.stack(out, 1)
    return y / np.sqrt(np.sum(y ** 2) / 2)

ROOM = ir(.9, .55, .008, 5500, 11)       # small warm room, glue for dialogue
PLATE = ir(2.4, 1.7, .02, 7000, 12)      # bright plate for the songs
HALL = ir(2.0, 1.4, .03, 4500, 13)       # dreamy space for inner thoughts
OUTDOOR = ir(1.6, 1.0, .06, 3000, 14)    # far-off outdoor wash

def wet(x_mono, irr, amount):
    """mono in -> stereo out with `amount` of reverb (equal-power-ish)."""
    dry = np.stack([x_mono, x_mono], 1)
    w = np.stack([oaconvolve(x_mono, irr[:, 0])[:len(x_mono) + len(irr)], oaconvolve(x_mono, irr[:, 1])[:len(x_mono) + len(irr)]], 1)
    out = np.zeros((len(w), 2)); out[:len(dry)] += dry * (1 - amount * .5)
    return out + w * amount * .5

def whisperize(x):
    """WORLD resynthesis with every frame unvoiced = a true whisper of the same words; blended with
    a quiet copy of the original so the line stays intelligible."""
    x64 = x.astype(np.float64)
    f0, t = pw.harvest(x64, SR, frame_period=5.0)
    sp = pw.cheaptrick(x64, f0, t, SR); ap = pw.d4c(x64, f0, t, SR)
    wh = pw.synthesize(np.zeros_like(f0), sp, np.ones_like(ap), SR, frame_period=5.0)[:len(x)]
    wh = np.pad(wh, (0, len(x) - len(wh)))
    wh = filt(wh, 'high', 500) * (np.std(x) / (np.std(wh) + 1e-9))
    return .62 * x + .55 * wh

def true_peaks(x, block=SR * 10, pad=256):
    """per-sample 4x-oversampled absolute peak, computed in blocks to keep memory small."""
    pk = np.empty(len(x), dtype=np.float32)
    for a in range(0, len(x), block):
        b = min(len(x), a + block); a0, b0 = max(0, a - pad), min(len(x), b + pad)
        up = resample_poly(x[a0:b0], 4, 1, axis=0)
        up = np.abs(up) if up.ndim == 1 else np.abs(up).max(1)
        up = up[:(b0 - a0) * 4].reshape(-1, 4).max(1)
        pk[a:b] = up[a - a0:a - a0 + (b - a)]
    return pk


def limit_gain(x, ceiling, look=5, release_ms=60, blk=48):
    """gain curve (per sample) that keeps the 4x-oversampled peak of x under `ceiling`."""
    pk = true_peaks(x)
    nb = len(pk) // blk + 1
    pkb = np.pad(pk, (0, nb * blk - len(pk))).reshape(nb, blk).max(1)
    req = np.minimum(1, ceiling / np.maximum(pkb, 1e-9))
    req = minimum_filter1d(req, look, origin=-(look // 2))
    g = np.empty_like(req); cur = 1.0; rel = 1 - np.exp(-1 / release_ms)
    for n_ in range(nb):
        cur = req[n_] if req[n_] < cur else cur + (req[n_] - cur) * rel
        g[n_] = cur
    return np.interp(np.arange(len(x)), np.arange(nb) * blk + blk / 2, g), g


def voice_fx(x, fx):
    """returns (stereo, extra_gain_db)"""
    x = filt(x, 'high', 85)
    if fx == 'distant':
        y = filt(filt(x, 'high', 300), 'low', 2400)
        echo = np.zeros(len(y) + int(.29 * SR)); echo[:len(y)] += y; echo[int(.29 * SR):] += y * .28
        return wet(echo, OUTDOOR, .75), -9
    if fx == 'whisper':
        return wet(whisperize(x), ROOM, .10), -2
    if fx == 'thought':
        y = filt(x, 'low', 7500)
        return wet(y, HALL, .42), -1
    if fx == 'offscreen':
        return wet(filt(x, 'low', 6000), ROOM, .18), -3
    if fx == 'muffled':          # talking face-down into a sack of flour
        y = filt(filt(x, 'low', 1100, 4), 'high', 140)
        return wet(y, ROOM, .05), 1.5
    if fx == 'phone_bright':
        y = filt(filt(x, 'high', 420, 4), 'low', 5200, 4)
        y = np.tanh(y * 2.2) / 2.2 * 1.25 + filt(y, 'band', [2500, 4200]) * .5
        return wet(y, ROOM, .06), -3
    return wet(x, ROOM, .07), 0

# per-cue target loudness (LUFS over the cue's span, before ducking): beds under talk sit low,
# featured moments (title, song backing, stings, end) sit higher
CUE_LUFS = dict(chase=-27, fenton1=-28, tiptoe=-31, sting=-23, title=-25.5, morning=-31, fenton2=-30, lab=-32,
                wonder=-30, jerusalem=-29, verses=-31, fenton3=-29, magpies=-29, torn=-32, resolve=-30, exit=-28,
                heart=-32, prayer=-34, pipsong=-29, owl=-33, sprouts=-32, challenge=-29, recap=-31, song=-25,
                shop=-31, question=-26, nexttime=-25, teaser=-25, grownups=-33, outro=-24)
DUCK_DB = 7.0
# sfx are peak-normalized (.8); relative level in dB
SFX_DB = dict(default=-13, crack=-6, thud=-9, splat=-8, tumble=-9, skid=-10, hay=-10, cart_squeal=-12, catch=-11,
              sparkle=-16, glow=-17, shimmer=-16, ripple=-17, glint=-15, chime=-14, tag=-15, flutter=-15, pages=-15,
              chalk=-16, tap_pencil=-16, drum_fingers=-16, snore=-15, sigh=-15, glitter_fall=-17, timesweep=-15,
              lab_bubble=-16, bulbs=-16, close_bloom=-17, window_open=-14, correct=-13, acorn_pop=-13, badge=-12,
              chaching=-11, shop_bell=-12, whoosh=-13, swoop=-14, swish=-14, phone_ping=-13, freeze=-12, ding=-12)
VO_LUFS = -19.0
SONG_LUFS = dict(title=-19.5, song=-19.5, pipsong=-21.0)
SONG_AT = dict(title='t00', song='m00', pipsong='b29')
SONG_WET = dict(title=.16, song=.22, pipsong=.20)        # the verse song gets a little more air


def main(ep):
    global SONG_AT, SONG_WET, SONG_LUFS
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from tts import episode_module
    score = episode_module(ep, 'score')            # EP002 on: per-episode cue levels and sung pieces
    if score:
        CUE_LUFS.update(getattr(score, 'CUE_LUFS', {})); SFX_DB.update(getattr(score, 'SFX_DB', {}))
        SONG_AT = getattr(score, 'SONG_AT', SONG_AT); SONG_WET = getattr(score, 'SONG_WET', SONG_WET)
        SONG_LUFS = getattr(score, 'SONG_LUFS', SONG_LUFS)
    bd = os.path.join(ROOT, 'build', ep)
    tl = json.load(open(os.path.join(bd, 'timeline.json')))
    cues = json.load(open(os.path.join(bd, 'cues.json')))
    N = int((tl['total'] + 2) * SR)
    S = lambda b: tl['beats'][b]['start']
    dia, songs, sfx, mus = (np.zeros((N, 2), dtype=np.float32) for _ in range(4))
    rep = []

    def add(bus, y, t):
        i = int(round(t * SR))
        if i < 0: y = y[-i:]; i = 0
        j = min(N, i + len(y)); bus[i:j] += y[:j - i]

    # ── dialogue
    speech = np.zeros(N)
    from collections import Counter
    together = Counter(c['beat'] for c in tl['clips'] if c.get('file'))   # group lines ("ALL") sum up
    for c in tl['clips']:
        if not c.get('file'): continue
        x, sr = sf.read(os.path.join(bd, 'vo', c['file']), dtype='float64')
        if x.ndim > 1: x = x.mean(1)
        assert sr == SR
        x = x * db(VO_LUFS - lufs(x))
        x = filt(x, 'high', 85)
        x = x * limit_gain(x, db(-7.5), look=3, release_ms=40)[0]      # tame plosive peaks (crest <= ~12 dB)
        y, g = voice_fx(x, c.get('fx'))
        # group lines: one lead voice carries the words, the others sit behind it (unison TTS voices
        # never line up exactly, so equal levels turn to mush)
        grp = 0.0
        if together[c['beat']] > 1:
            grp_who = [k['who'] for k in tl['clips'] if k['beat'] == c['beat'] and k.get('file')]
            lead = 'SAMMY' if 'SAMMY' in grp_who else grp_who[0]
            grp = -2.0 if c['who'] == lead else -10.0
        add(dia, y * db(g + grp + c.get('v', 0)), c['start'])
        a, b = int((c['start'] - .12) * SR), int((c['end'] + .25) * SR)
        speech[max(0, a):min(N, b)] = 1
    # ── songs
    for name, beat in SONG_AT.items():
        y, sr = sf.read(os.path.join(bd, 'songs', name + '.wav'), dtype='float64')
        if y.ndim == 1: y = np.stack([y, y], 1)
        y = y * db(SONG_LUFS[name] - lufs(y))
        w = np.stack([oaconvolve(y[:, 0], PLATE[:, 0]), oaconvolve(y[:, 1], PLATE[:, 1])], 1)
        out = w * SONG_WET[name]; out[:len(y)] += y
        add(songs, out, S(beat))
    # ── sfx
    for e in tl['sfx']:
        x, sr = sf.read(os.path.join(ROOT, 'build', 'sfx', e['name'] + '.wav'), dtype='float64')
        if x.ndim > 1: x = x.mean(1)
        pan = float(RNG.uniform(-.25, .25))
        y = np.stack([x * np.sqrt(.5 - pan / 2) * 1.41, x * np.sqrt(.5 + pan / 2) * 1.41], 1)
        tail = np.stack([oaconvolve(x, ROOM[:, 0]), oaconvolve(x, ROOM[:, 1])], 1) * .12
        tail[:len(y)] += y
        add(sfx, tail * db(SFX_DB.get(e['name'], SFX_DB['default'])), e['t'])
    # ── music (each cue its own fades; ducking applied per cue)
    k = int(.15 * SR)                                     # 150 ms duck ramps
    cs = np.concatenate([[0], np.cumsum(speech)])          # centered moving average (fast)
    idx = np.arange(N); lo = np.clip(idx - k // 2, 0, N); hi = np.clip(idx + k - k // 2, 0, N)
    sm = (cs[hi] - cs[lo]) / k; del cs, idx, lo, hi
    duck_curve = 1 - sm * (1 - db(-DUCK_DB))
    for c in cues:
        x, sr = sf.read(c['file'], dtype='float64')
        if x.ndim == 1: x = np.stack([x, x], 1)
        span = int((c['end'] - c['start']) * SR)
        x = x[:span].copy()
        target = CUE_LUFS.get(c['name'], -30)
        x *= db(target - lufs(x))
        n = len(x); env = np.ones(n)
        fi, fo = int(c['fade_in'] * SR), int(c['fade_out'] * SR)
        if fi > 0: env[:fi] = np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
        if fo > 0: env[n - fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
        x *= env[:, None]
        i = int(round(c['start'] * SR)); j = min(N, i + n)
        if c['duck']: x[:j - i] *= duck_curve[i:j, None]
        mus[i:j] += x[:j - i]
        rep.append(f"cue {c['name']:10s} {c['start']:7.2f}-{c['end']:7.2f} target {target} LUFS duck {c['duck']}")

    mixed = dia + songs + sfx + mus
    # master: loudness then true-peak limit
    L0 = METER.integrated_loudness(mixed)
    mixed *= db(-16.0 - L0)
    blk = 48
    gs, g = limit_gain(mixed, db(-1.6), look=5, release_ms=60, blk=blk)
    mixed *= gs[:, None]
    L1 = METER.integrated_loudness(mixed)
    tp = 20 * np.log10(true_peaks(mixed).max())
    mixed = mixed[:int(tl['total'] * SR) + int(.5 * SR)]
    sf.write(os.path.join(bd, 'mix.wav'), mixed, SR, subtype='PCM_24')
    # where the limiter worked hardest
    hot = g < db(-1.5); ev = []
    for n_ in np.flatnonzero(hot):
        t = n_ * blk / SR
        if ev and t - ev[-1][1] < .3: ev[-1][1] = t; ev[-1][2] = min(ev[-1][2], g[n_])
        else: ev.append([t, t, g[n_]])
    for a, b, m in ev: rep.append(f"limiter {a:7.2f}-{b:7.2f}s  {20 * np.log10(m):5.1f} dB")
    # dialogue vs everything else while someone is speaking, per segment (pre-master levels)
    segs = tl['segs'] + [dict(title='END', start=tl['total'])]
    for s0, s1 in zip(segs, segs[1:]):
        a, b = int(s0['start'] * SR), int(s1['start'] * SR)
        m = speech[a:b] > .5
        if m.sum() < SR: continue
        d = np.sqrt(np.mean(dia[a:b][m] ** 2)); o = np.sqrt(np.mean((mus + sfx)[a:b][m] ** 2)) + 1e-9
        rep.append(f"speech/bed {s0['title'][:34]:34s} {20 * np.log10(d / o):5.1f} dB")
    for nm, bus in [('dialogue', dia), ('songs', songs), ('sfx', sfx), ('music', mus)]:
        rep.append(f"bus {nm:9s} {METER.integrated_loudness(bus):6.1f} LUFS (pre-master)")
    rep.append(f"limiter max reduction {20 * np.log10(g.min()):.1f} dB; frames reduced >1 dB: {(g < db(-1)).mean() * 100:.2f}%")
    rep.append(f"master: {L1:.1f} LUFS integrated, true peak {tp:.2f} dBTP, length {len(mixed) / SR:.2f}s")
    open(os.path.join(bd, 'mix_report.txt'), 'w').write('\n'.join(rep) + '\n')
    print('\n'.join(r for r in rep if not r.startswith('cue')))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'ep001')
