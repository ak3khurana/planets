"""Render every spoken line of an episode in its character's voice.

TTS (prosody already shifted by emotion) -> Praat 'Change gender' for vocal
tract size / pitch median / pitch range -> emotion extras (tremble, whisper,
breath, robot) -> trimmed, loudness-matched 48 kHz mono line + word timings.
"""
import json, math, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import soundfile as sf
import parselmouth
from parselmouth.praat import call
import pyloudnorm as pyln

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "story"))
from tts import tts, BUILD  # noqa
from characters import CAST_VOICE, EMOTION  # noqa

SR = 48000
BASE_F0 = {"swara": 215.0, "madhur": 122.0}


def _pm_range(voice):
    return (90, 600) if voice == "swara" else (60, 380)


def process(text, char, emo):
    cv = CAST_VOICE[char]
    em = EMOTION.get(emo, EMOTION["neutral"])
    rate = cv["rate"] + em.get("rate", 0)
    st = em.get("st", 0.0)
    base = BASE_F0[cv["voice"]]
    pitch_hz = cv["pitch"] + base * (2 ** (st / 12) - 1)
    vol = em.get("vol", 0)
    wav, words = tts(text, cv["voice"], rate=f"{rate:+d}%", pitch=f"{int(round(pitch_hz)):+d}Hz",
                     volume=f"{int(vol * 6):+d}%")
    snd = parselmouth.Sound(wav)
    lo, hi = _pm_range(cv["voice"])
    median = cv["median"] * 2 ** (st / 12) if cv["median"] else 0
    rng = cv["rng"] * em.get("rng", 1.0)
    snd = call(snd, "Change gender", lo, hi, cv["formant"], median, 1.0, 1.0)
    shake = max(cv.get("shake", 0), em.get("shake", 0))
    if abs(rng - 1) > 0.02 or shake > 0:
        # expressive pitch range (log domain around the line median) + tremble
        man = call(snd, "To Manipulation", 0.01, lo, min(900, hi * 1.6))
        pt = call(man, "Extract pitch tier")
        n = call(pt, "Get number of points")
        if n > 2:
            pts = [(call(pt, "Get time from index", i), call(pt, "Get value at index", i)) for i in range(1, n + 1)]
            med = float(np.median([f for _, f in pts]))
            rs = np.random.RandomState(len(text))
            ph = rs.rand() * 6.28
            call(pt, "Remove points between", 0, 1e6)
            for t, f in pts:
                g = med * (f / med) ** rng
                if shake > 0:
                    g *= 1 + shake * (math.sin(2 * math.pi * 6.2 * t + ph) + 0.4 * math.sin(2 * math.pi * 3.1 * t))
                call(pt, "Add point", t, float(np.clip(g, 50, 1100)))
            call([pt, man], "Replace pitch tier")
            snd = call(man, "Get resynthesis (overlap-add)")
    x = snd.values[0].astype(np.float64)
    fs = int(snd.sampling_frequency)
    if fs != SR:
        from scipy.signal import resample_poly
        g = math.gcd(fs, SR)
        x = resample_poly(x, SR // g, fs // g)
    if em.get("whisper"):
        import pyworld as pw
        f0, tt = pw.harvest(x, SR, frame_period=5.0)
        sp = pw.cheaptrick(x, f0, tt, SR)
        ap = np.ones_like(sp)
        x = pw.synthesize(np.zeros_like(f0), sp, ap, SR, 5.0) * 0.9
    br = cv.get("breath", 0) + em.get("breath", 0)
    if br > 0:
        from scipy.signal import butter, sosfilt
        env = np.convolve(np.abs(x), np.ones(480) / 480, mode="same")
        nz = sosfilt(butter(2, [1800, 9000], btype="band", fs=SR, output="sos"), np.random.randn(len(x)))
        x = x + br * 6 * env * nz
    if cv.get("robot"):
        t = np.arange(len(x)) / SR
        x = 0.72 * x + 0.28 * x * np.sin(2 * np.pi * 70 * t)        # toy-speaker ring
        d = int(0.0045 * SR)
        x = x + 0.35 * np.concatenate([np.zeros(d), x[:-d]])          # metallic comb
    # trim silence (keep 40 ms) and keep word timings in sync
    a = np.abs(x)
    thr = max(a.max() * 0.02, 1e-4)
    idx = np.where(a > thr)[0]
    s0 = max(0, idx[0] - int(0.04 * SR))
    s1 = min(len(x), idx[-1] + int(0.08 * SR))
    x = x[s0:s1]
    off = s0 / SR
    words = [dict(text=w["text"], t0=max(0, w["t0"] - off), t1=max(0, w["t1"] - off)) for w in words]
    # loudness: every line to -20 LUFS, then emotion volume
    m = pyln.Meter(SR)
    L = m.integrated_loudness(x) if len(x) > SR * 0.4 else -20
    x = x * 10 ** ((-20 - L + vol) / 20)
    fade = int(0.01 * SR)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x.astype(np.float32), words


def render_line(args):
    bid, char, text, emo, out = args
    if char == "ALL":
        parts = [process(text, c, emo) for c in ("CHANDU", "GOLU", "MITTHU", "MUNNI")]
        n = max(len(p[0]) for p in parts)
        x = np.zeros(n, np.float32)
        for k, (p, _) in enumerate(parts):
            d = int(k * 0.012 * SR)
            x[d:d + len(p)][:max(0, n - d)] += p[:n - d] * 0.55
        words = parts[0][1]
    else:
        x, words = process(text, char, emo)
    sf.write(out, x, SR, subtype="FLOAT")
    return dict(id=bid, char=char, text=text, emo=emo, file=os.path.basename(out), dur=len(x) / SR, words=words)


def main(ep="ep01", only=None):
    import importlib
    epm = importlib.import_module(ep)
    outdir = os.path.join(BUILD, ep, "dialogue")
    os.makedirs(outdir, exist_ok=True)
    jobs = []
    for sc in epm.SCENES:
        for b in sc["beats"]:
            if b[0] == "say" and (not only or b[1] in only):
                jobs.append((b[1], b[2], b[3], b[4], os.path.join(outdir, b[1] + ".wav")))
    # fetch TTS sequentially first (network), then process in parallel
    for j in jobs:
        chars = ("CHANDU", "GOLU", "MITTHU", "MUNNI") if j[1] == "ALL" else (j[1],)
        for c in chars:
            cv = CAST_VOICE[c]
            em = EMOTION.get(j[3], EMOTION["neutral"])
            rate = cv["rate"] + em.get("rate", 0)
            st = em.get("st", 0.0)
            pitch_hz = cv["pitch"] + BASE_F0[cv["voice"]] * (2 ** (st / 12) - 1)
            tts(j[2], cv["voice"], rate=f"{rate:+d}%", pitch=f"{int(round(pitch_hz)):+d}Hz",
                volume=f"{int(em.get('vol', 0) * 6):+d}%")
    with ProcessPoolExecutor(4) as ex:
        res = list(ex.map(render_line, jobs))
    meta_path = os.path.join(BUILD, ep, "dialogue.json")
    meta = json.load(open(meta_path)) if (only and os.path.exists(meta_path)) else {}
    for r in res:
        meta[r["id"]] = r
    json.dump(meta, open(meta_path, "w"), ensure_ascii=False, indent=1)
    print("rendered", len(res), "lines; total", round(sum(r["dur"] for r in res), 1), "s")


if __name__ == "__main__":
    only = sys.argv[1:] or None
    main(only=only)
