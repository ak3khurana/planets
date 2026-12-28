"""Neural TTS for every character (edge-tts), cached on disk, with word timings
and a mouth-openness envelope for lip-sync."""
import asyncio
import hashlib
import json
import os
import subprocess

import certifi
import numpy as np

certifi.where = lambda: os.environ.get("VV_CA_BUNDLE", "/root/.ccr/ca-bundle.crt")
import edge_tts  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, "build", "tts")
SR = 48000

# voice, base rate, base pitch, volume
VOICES = {
    "NARRATOR": ("en-US-AvaNeural", 6, 0),
    "HOST": ("en-US-AndrewNeural", 5, 0),
    "bo": ("en-US-GuyNeural", -4, -14),
    "clover": ("en-US-JennyNeural", 4, -2),
    "gigi": ("en-US-AnaNeural", 8, 0),
    "shelly": ("en-GB-HollieNeural", 2, 18),
    "ruby": ("en-AU-NatashaNeural", 8, 22),
    "benny": ("en-IE-ConnorNeural", 7, 10),
    "cody": ("en-CA-LiamNeural", 13, 28),
    "brij": ("en-IN-PrabhatNeural", 6, 8),
    "applewood": ("en-US-MichelleNeural", -5, -10),
}

EMO_PROSODY = {  # rate delta %, pitch delta Hz
    "excited": (6, 6), "joyful": (4, 6), "happy": (0, 2), "sad": (-6, -6), "hurt": (-5, -5),
    "worried": (2, 2), "scared": (4, 6), "angry": (2, -2), "surprised": (2, 8),
    "guilty": (-5, -4), "proud": (-1, 0), "thinking": (-3, -1), "sleepy": (-10, -6),
    "determined": (0, -1), "embarrassed": (-3, 0), "loving": (-3, -2), "shy": (-3, 2),
    "sneaky": (-3, -2), "tired": (-8, -5),
}
DELIVERY = {"whisper": (-5, -4), "shout": (6, 6), "slow": (-8, 0), "fast": (12, 2)}


def prosody(speaker, emotion=None, delivery=None):
    voice, rate, pitch = VOICES[speaker]
    if emotion in EMO_PROSODY:
        r, p = EMO_PROSODY[emotion]
        rate += r
        pitch += p
    if delivery in DELIVERY:
        r, p = DELIVERY[delivery]
        rate += r
        pitch += p
    return voice, f"{rate:+d}%", f"{pitch:+d}Hz"


def _key(text, voice, rate, pitch):
    return hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode()).hexdigest()[:16]


def clean_for_speech(text):
    t = text.replace("—", ", ").replace("–", ", ").replace("...", "… ")
    return t


async def _synth(text, voice, rate, pitch, mp3_path, js_path):
    last = None
    for attempt in range(12):
        try:
            c = edge_tts.Communicate(clean_for_speech(text), voice, rate=rate, pitch=pitch,
                                     boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
            words = []
            tmp = mp3_path + ".part"
            with open(tmp, "wb") as f:
                async for ch in c.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append([ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]])
            os.replace(tmp, mp3_path)
            with open(js_path, "w") as f:
                json.dump({"words": words}, f)
            return
        except Exception as e:  # transient service errors
            last = e
            await asyncio.sleep(min(30, 2 + attempt * 3))
    raise RuntimeError(f"TTS failed for {voice}: {text[:40]} ({last})")


def decode(mp3_path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3_path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def trim(audio, words, thresh=0.01):
    """Trim leading/trailing silence; shift word timings."""
    a = np.abs(audio)
    idx = np.where(a > thresh)[0]
    if len(idx) == 0:
        return audio, words, 0.0
    s = max(0, idx[0] - int(0.03 * SR))
    e = min(len(audio), idx[-1] + int(0.08 * SR))
    off = s / SR
    w = [[max(0.0, a0 - off), max(0.0, b0 - off), t] for a0, b0, t in words]
    return audio[s:e], w, off


def envelope(audio, fps=24):
    """Mouth openness 0..1 per video frame."""
    hop = SR // fps
    n = int(np.ceil(len(audio) / hop))
    pad = np.zeros(n * hop, dtype=np.float32)
    pad[:len(audio)] = audio
    rms = np.sqrt(np.mean(pad.reshape(n, hop) ** 2, axis=1))
    if rms.max() > 0:
        rms = rms / (np.percentile(rms, 95) + 1e-6)
    env = np.clip(rms * 1.1 - 0.08, 0, 1)
    # light smoothing + flutter so the mouth doesn't look like a light switch
    sm = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
    return sm.astype(np.float32)


class Clip:
    def __init__(self, audio, words):
        self.audio = audio
        self.words = words
        self.duration = len(audio) / SR


def synth_many(requests, concurrency=4):
    """requests: list of (text, speaker, emotion, delivery). Returns list of Clip."""
    os.makedirs(CACHE, exist_ok=True)
    jobs = []
    paths = []
    for text, speaker, emotion, delivery in requests:
        voice, rate, pitch = prosody(speaker, emotion, delivery)
        k = _key(text, voice, rate, pitch)
        mp3 = os.path.join(CACHE, k + ".mp3")
        js = os.path.join(CACHE, k + ".json")
        paths.append((mp3, js))
        if not (os.path.exists(mp3) and os.path.exists(js)):
            jobs.append((text, voice, rate, pitch, mp3, js))

    async def runall():
        sem = asyncio.Semaphore(concurrency)

        async def one(j):
            async with sem:
                await _synth(*j)
        await asyncio.gather(*[one(j) for j in jobs])

    if jobs:
        asyncio.run(runall())
    clips = []
    for mp3, js in paths:
        audio = decode(mp3)
        with open(js) as f:
            words = json.load(f)["words"]
        audio, words, _ = trim(audio, words)
        clips.append(Clip(audio, words))
    return clips


def synth(text, speaker, emotion=None, delivery=None):
    return synth_many([(text, speaker, emotion, delivery)])[0]
