"""Voice acting: dialogue line + character + emotion -> performed audio.

Each line is spoken by a natural neural voice and used as it comes: no vocoder, no formant or
register shifting, no added breath or tremble.  A character is a voice with a gentle speaking rate
and a small pitch offset; an emotion only nudges rate, pitch and loudness.  The aim is simple,
calm, peaceful speech that a child can follow."""
import hashlib
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tts  # noqa: E402
from voices import SPEAKERS  # noqa: E402

SR = tts.SR
CACHE = os.path.join(HERE, "..", "cache", "act")

# emotion -> small nudges: rate (% delta), pitch (Hz delta), gain (dB)
EMOTIONS = {
    "neutral":  dict(),
    "warm":     dict(rate=-3),
    "gentle":   dict(rate=-6, gain=-1),
    "teasing":  dict(rate=-2, pitch=3),
    "loud":     dict(rate=2, gain=2),
    "proud":    dict(rate=-3, gain=1),
    "excited":  dict(rate=5, pitch=4, gain=1),
    "happy":    dict(rate=3, pitch=3),
    "small":    dict(rate=-8, gain=-3),
    "sad":      dict(rate=-10, pitch=-3, gain=-2),
    "sniff":    dict(rate=-10, pitch=-3, gain=-2),
    "scared":   dict(rate=6, pitch=4),
    "whisper":  dict(rate=-6, gain=-6),
    "shout":    dict(rate=3, gain=3),
    "angry":    dict(rate=2, gain=2),
    "booming":  dict(rate=-4, gain=2),
    "dazed":    dict(rate=-16, pitch=-4),
    "giggle":   dict(rate=5, pitch=4),
    "laugh":    dict(rate=4, pitch=3),
    "awe":      dict(rate=-10, gain=-1),
    "solemn":   dict(rate=-10),
    "brave":    dict(rate=-2, gain=1.5),
    "sorry":    dict(rate=-8, pitch=-2, gain=-1),
    "mock":     dict(rate=-2, pitch=3),
}
ALIAS = {"joy": "happy", "surprised": "excited", "wonder": "awe", "love": "warm", "sleepy": "gentle"}


def _emo(e):
    e = e or "neutral"
    return e if e in EMOTIONS else ALIAS.get(e, "neutral")


def _req(speaker, text, emotion):
    sp, e = SPEAKERS[speaker], EMOTIONS[_emo(emotion)]
    return (text, sp["voice"], f"{sp['pitch'] + e.get('pitch', 0):+d}Hz", f"{sp['rate'] + e.get('rate', 0):+d}%")


def _key(speaker, text, emotion):
    return hashlib.md5(json.dumps([_req(speaker, text, emotion), SPEAKERS[speaker].get("gain", 0),
                                   EMOTIONS[_emo(emotion)].get("gain", 0), "clean1"], ensure_ascii=False).encode()).hexdigest()


def prefetch(lines):
    """lines: iterable of (speaker, text, emotion). Synthesizes all missing TTS in parallel."""
    reqs = [_req(s, t, e) for s, t, e in lines if not os.path.exists(os.path.join(CACHE, _key(s, t, e) + ".npy"))]
    if reqs:
        tts.synth_many(list(dict.fromkeys(reqs)), concurrency=2)


def act(speaker, text, emotion=None, seed=0):
    """Returns mono float32 audio of the spoken line (trimmed, with short padding and soft edges)."""
    path = os.path.join(CACHE, _key(speaker, text, emotion) + ".npy")
    if os.path.exists(path):
        return np.load(path)
    k = tts.synth_many([_req(speaker, text, emotion)])[0]
    y, _ = tts.load(k)
    y = y.astype(np.float32)
    a = np.abs(y)
    idx = np.where(a > max(1e-4, a.max() * 0.01))[0]
    if len(idx):
        y = y[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.08 * SR)]
    f = int(0.01 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    voiced = np.abs(y) > 0.01
    rms = np.sqrt(np.mean(y[voiced] ** 2)) if voiced.any() else 0.1
    gain_db = SPEAKERS[speaker].get("gain", 0) + EMOTIONS[_emo(emotion)].get("gain", 0)
    y = (y * (0.12 / (rms + 1e-9)) * 10 ** (gain_db / 20)).astype(np.float32)
    os.makedirs(CACHE, exist_ok=True)
    np.save(path, y)
    return y


def mouth_envelope(audio, fps=24):
    """Per-video-frame mouth openness 0..1 from the audio (for lip sync)."""
    hop = SR // fps
    n = len(audio) // hop + 1
    a = np.pad(audio, (0, n * hop - len(audio)))
    r = np.sqrt(np.mean(a.reshape(n, hop) ** 2, axis=1))
    r = r / (np.percentile(r, 95) + 1e-9)
    return np.clip(r, 0, 1)
