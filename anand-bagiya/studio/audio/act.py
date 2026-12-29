"""Voice acting: dialogue line + character + emotion -> performed audio.

The neural TTS gives natural Hindi phrasing; WORLD then gives each character a body (formant
scaling = vocal-tract size, register shift) and each emotion a performance (pitch range,
tempo, breath, tremble, whisper, shout energy).  Cartoon acting needs wider intonation than a
newsreader, so every character's pitch range is expanded around their own median."""
import hashlib
import json
import os
import sys

import numpy as np
import pyworld as pw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tts  # noqa: E402
from sing import FP, SR, formant_shift  # noqa: E402
from voices import SPEAKERS  # noqa: E402

CACHE = os.path.join(HERE, "..", "cache", "act")

# emotion -> adjustments: semis (register), range (x), rate (% delta), gain (dB), breath (+),
# tremble (cents of 6 Hz wobble), whisper (bool), formant (x), tilt (+dB/oct brightness, shout)
EMOTIONS = {
    "neutral":  dict(),
    "warm":     dict(range=1.08, rate=-4, breath=0.03),
    "gentle":   dict(range=1.0, rate=-6, gain=-2, breath=0.05),
    "teasing":  dict(semis=1.0, range=1.3, rate=-2),
    "loud":     dict(semis=2.0, range=1.35, rate=4, gain=3, formant=1.02, tilt=2),
    "proud":    dict(semis=0.5, range=1.25, rate=-6, gain=1),
    "excited":  dict(semis=2.0, range=1.45, rate=6, gain=1.5),
    "happy":    dict(semis=1.2, range=1.3, rate=3),
    "small":    dict(semis=0.5, range=0.85, rate=-10, gain=-5, breath=0.12),
    "sad":      dict(semis=-1.0, range=0.8, rate=-14, gain=-3, breath=0.12, tremble=18),
    "sniff":    dict(semis=-0.5, range=0.85, rate=-12, gain=-3, breath=0.16, tremble=30),
    "scared":   dict(semis=2.5, range=1.2, rate=8, breath=0.1, tremble=35),
    "whisper":  dict(rate=-4, gain=-4, whisper=True),
    "shout":    dict(semis=3.0, range=1.25, rate=4, gain=4, formant=1.03, tilt=3),
    "angry":    dict(semis=1.5, range=1.2, rate=2, gain=3, tilt=2.5),
    "booming":  dict(semis=-1.0, range=1.3, rate=-8, gain=4, tilt=1.5),
    "dazed":    dict(semis=-1.0, range=0.55, rate=-22, gain=-2),
    "giggle":   dict(semis=4.0, range=1.5, rate=12),
    "laugh":    dict(semis=2.0, range=1.6, rate=0, gain=2),
    "awe":      dict(semis=0.8, range=1.2, rate=-12, breath=0.1, gain=-1),
    "solemn":   dict(semis=-0.5, range=0.95, rate=-14, breath=0.04),
    "brave":    dict(semis=1.0, range=1.3, rate=-4, gain=2.5, tilt=1),
    "sorry":    dict(semis=-0.5, range=0.9, rate=-10, gain=-2, breath=0.08),
    "mock":     dict(semis=2.5, range=1.6, rate=-6, gain=2),
}


ALIAS = {"joy": "happy", "surprised": "excited", "wonder": "awe", "love": "warm", "sleepy": "gentle"}


def _emo(e):
    e = e or "neutral"
    return e if e in EMOTIONS else ALIAS.get(e, "neutral")


def _pct(s):
    return int(s.replace("%", "").replace("+", ""))


def _hz(s):
    return int(s.replace("Hz", "").replace("+", ""))


def _req(speaker, text, emotion):
    sp = SPEAKERS[speaker]
    e = EMOTIONS[_emo(emotion)]
    rate = _pct(sp["rate"]) + e.get("rate", 0)
    return (text, sp["voice"], sp["pitch"], f"{rate:+d}%")


def _key(speaker, text, emotion):
    return hashlib.md5(json.dumps([speaker, text, emotion, SPEAKERS[speaker], EMOTIONS[_emo(emotion)], 3],
                                  ensure_ascii=False).encode()).hexdigest()


def prefetch(lines):
    """lines: iterable of (speaker, text, emotion). Synthesizes all missing TTS in parallel."""
    reqs = [_req(s, t, e) for s, t, e in lines if not os.path.exists(os.path.join(CACHE, _key(s, t, e) + ".npy"))]
    if reqs:
        tts.synth_many(list(dict.fromkeys(reqs)), concurrency=2)


def act(speaker, text, emotion=None, seed=0):
    """Returns mono float32 audio of the performed line (trimmed, ~30 ms padding)."""
    path = os.path.join(CACHE, _key(speaker, text, emotion) + ".npy")
    if os.path.exists(path):
        return np.load(path)
    sp = SPEAKERS[speaker]
    e = EMOTIONS[_emo(emotion)]
    k = tts.synth_many([_req(speaker, text, emotion)])[0]
    y, _ = tts.load(k)
    # trim silence
    a = np.abs(y)
    thr = max(1e-4, a.max() * 0.01)
    idx = np.where(a > thr)[0]
    y = y[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)] if len(idx) else y
    y64 = y.astype(np.float64)
    f0, t = pw.harvest(y64, SR, frame_period=FP, f0_floor=60, f0_ceil=700)
    spec = pw.cheaptrick(y64, f0, t, SR)
    ap = pw.d4c(y64, f0, t, SR)
    v = f0 > 0
    # pitch: register shift + range expansion around the speaker's median (in log domain)
    if v.any():
        med = np.exp(np.median(np.log(f0[v])))
        rng = sp.get("range", 1.0) * e.get("range", 1.0)
        semis = sp.get("semis", 0.0) + e.get("semis", 0.0)
        # repair harvest octave slips, then smooth, before expanding the range
        lf = np.log(np.where(v, f0, med) / med)
        lf = np.where(lf > 0.55, lf - np.log(2), np.where(lf < -0.55, lf + np.log(2), lf))
        from scipy.signal import medfilt
        lf = np.where(v, medfilt(lf, 7), 0.0)
        lf = np.clip(lf, -0.6, 0.6)
        f0n = med * np.exp(lf * rng) * 2 ** (semis / 12)
        trem = e.get("tremble", 0)
        if trem:
            rs = np.random.default_rng(seed)
            n = len(f0)
            tt = np.arange(n) * FP / 1000
            wob = np.sin(2 * np.pi * 6.2 * tt + rs.uniform(0, 6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt))
            f0n = f0n * 2 ** (wob * trem / 1200)
        f0n = np.where(v, np.clip(f0n, 65, 620), 0.0)
    else:
        f0n = f0
    spec = formant_shift(spec, sp.get("formant", 1.0) * e.get("formant", 1.0))
    br = sp.get("breath", 0.0) + e.get("breath", 0.0)
    if br > 0:
        ap = np.clip(ap + br * (1 - ap) * np.linspace(0.3, 1.0, ap.shape[1])[None, :], 0, 1)
    if e.get("whisper"):
        f0n = np.zeros_like(f0n)
        ap = np.ones_like(ap) * 0.999
        spec = spec * 0.7
    tilt = e.get("tilt", 0)
    if tilt:  # brighter spectrum = more vocal effort
        fr = np.linspace(0, SR / 2, spec.shape[1])
        octs = np.log2(np.maximum(fr, 250) / 250)
        spec = spec * (10 ** (tilt * octs / 10))[None, :]
    out = pw.synthesize(f0n, np.ascontiguousarray(spec), np.ascontiguousarray(ap), SR, frame_period=FP).astype(np.float32)
    # loudness: normalise speech RMS, then apply emotion gain
    act_rms = np.sqrt(np.mean(out[np.abs(out) > 0.01] ** 2)) if (np.abs(out) > 0.01).any() else 0.1
    out = out * (0.12 / (act_rms + 1e-9)) * 10 ** (e.get("gain", 0) / 20)
    if e.get("gain", 0) > 2:
        out = np.tanh(out * 1.6) / 1.6  # shout: gentle saturation
    os.makedirs(CACHE, exist_ok=True)
    np.save(path, out)
    return out


def mouth_envelope(audio, fps=24):
    """Per-video-frame mouth openness 0..1 from the audio (for lip sync)."""
    hop = SR // fps
    n = len(audio) // hop + 1
    a = np.pad(audio, (0, n * hop - len(audio)))
    r = np.sqrt(np.mean(a.reshape(n, hop) ** 2, axis=1))
    r = r / (np.percentile(r, 95) + 1e-9)
    return np.clip(r, 0, 1)


if __name__ == "__main__":
    import wave
    lines = [("nani", "अरे! ये कौन छुपा बैठा है? हमारा छोटू?", "teasing"),
             ("chhotu", "नानी… मैं बहुत छोटा हूँ। मुझसे कुछ नहीं होगा।", "sniff"),
             ("bholu", "हटो, हटो, हटो! कल मेले में गाना तो मैं गाऊँगा — सबसे बड़ा, सबसे ज़ोरदार!", "loud"),
             ("goliath", "मैं तुझे चटनी बना दूँगा!", "booming"),
             ("chhotu", "सच, नानी?", "excited"),
             ("tinku", "थोड़ा ऊपर…", "neutral"), ("pinku", "थोड़ा नीचे…", "neutral"), ("chinku", "बस! एकदम परफ़ेक्ट!", "happy")]
    prefetch(lines)
    gap = np.zeros(int(0.5 * SR), np.float32)
    seq = []
    for s, t, e in lines:
        seq += [act(s, t, e), gap]
    y = np.concatenate(seq)
    y = y / np.abs(y).max() * 0.9
    with wave.open(sys.argv[1], "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype("<i2").tobytes())
    print("ok", len(y) / SR)
