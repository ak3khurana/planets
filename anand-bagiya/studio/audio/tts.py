"""Hindi neural text-to-speech with word timings, cached on disk.

Uses Microsoft Edge's online neural voices (hi-IN-SwaraNeural / hi-IN-MadhurNeural) via edge-tts.
Each request is cached by (text, voice, pitch, rate) so re-renders are free.
"""
import asyncio
import hashlib
import json
import os
import subprocess

import numpy as np
import edge_tts
import edge_tts.network as _net

SR = 44100

CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):  # sandbox proxy re-terminates TLS
    _net.SSL_CTX.load_verify_locations(CA)

CACHE = os.path.join(os.path.dirname(__file__), "..", "cache", "tts")
os.makedirs(CACHE, exist_ok=True)


def _key(text, voice, pitch, rate):
    return hashlib.sha1(f"{voice}|{pitch}|{rate}|{text}".encode()).hexdigest()[:16]


async def _synth_one(sem, text, voice, pitch, rate):
    k = _key(text, voice, pitch, rate)
    mp3 = os.path.join(CACHE, k + ".mp3")
    js = os.path.join(CACHE, k + ".json")
    if os.path.exists(mp3) and os.path.exists(js):
        return k
    async with sem:
        for attempt in range(9):
            try:
                c = edge_tts.Communicate(text, voice, pitch=pitch, rate=rate, connect_timeout=15, receive_timeout=25)
                words, audio = [], bytearray()
                async for ch in c.stream():
                    if ch["type"] == "audio":
                        audio += ch["data"]
                    elif ch["type"] == "WordBoundary":
                        words.append([ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]])
                if not audio:
                    raise RuntimeError("no audio")
                with open(mp3 + ".tmp", "wb") as f:
                    f.write(audio)
                os.replace(mp3 + ".tmp", mp3)
                with open(js, "w") as f:
                    json.dump(words, f, ensure_ascii=False)
                return k
            except Exception as e:  # network hiccups: back off and retry
                if attempt == 8:
                    raise
                await asyncio.sleep(2.5 * (attempt + 1))


def synth_many(reqs, concurrency=4):
    """reqs: list of (text, voice, pitch, rate). Returns list of cache keys."""

    async def run():
        sem = asyncio.Semaphore(concurrency)
        return await asyncio.gather(*[_synth_one(sem, *r) for r in reqs])

    return asyncio.run(run())


def load(k):
    """Decode cached clip -> (mono float32 at SR, words)."""
    wav = os.path.join(CACHE, k + f".{SR}.f32")
    if not os.path.exists(wav):
        raw = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", os.path.join(CACHE, k + ".mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
            check=True, capture_output=True,
        ).stdout
        with open(wav, "wb") as f:
            f.write(raw)
    y = np.fromfile(wav, np.float32)
    with open(os.path.join(CACHE, k + ".json")) as f:
        words = json.load(f)
    return y, words


def stretch(y, factor):
    """Change speed by `factor` (>1 faster) without changing pitch, using ffmpeg atempo."""
    if abs(factor - 1) < 0.01:
        return y
    chain = []
    f = factor
    while f > 2.0:
        chain.append("atempo=2.0")
        f /= 2
    while f < 0.5:
        chain.append("atempo=0.5")
        f /= 0.5
    chain.append(f"atempo={f:.5f}")
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", ",".join(chain), "-f", "f32le", "-"],
        input=y.astype(np.float32).tobytes(), check=True, capture_output=True,
    ).stdout
    return np.frombuffer(out, np.float32).copy()
