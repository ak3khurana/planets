"""Character voices (Microsoft Edge neural TTS via edge-tts) with caching,
word timings for karaoke text, and per-character audio effects."""
import asyncio
import hashlib
import json
import os
import ssl
import subprocess

import numpy as np

SR = 44100

# voice, rate, pitch, post-effect (ffmpeg -af chain) and speed factor the effect applies
VOICES = {
    "narrator": dict(voice="en-US-ChristopherNeural", rate="-8%", pitch="-2Hz"),
    "selah":    dict(voice="en-US-AndrewNeural", rate="-12%", pitch="+2Hz",
                     fx="aecho=0.8:0.6:60|120:0.25|0.12"),
    "dad":      dict(voice="en-US-GuyNeural", rate="-3%", pitch="-2Hz"),
    "mom":      dict(voice="en-US-JennyNeural", rate="-2%", pitch="+0Hz"),
    "eternity": dict(voice="en-US-BrianNeural", rate="+4%", pitch="+16Hz"),
    "blessing": dict(voice="en-US-EmmaNeural", rate="+4%", pitch="+12Hz"),
    "grace":    dict(voice="en-US-AnaNeural", rate="-4%", pitch="+4Hz"),
    "drakon":   dict(voice="en-US-EricNeural", rate="-6%", pitch="-12Hz",
                     fx="asetrate=44100*0.80,aresample=44100,aecho=0.8:0.7:90|180:0.35|0.2,"
                        "lowshelf=g=6:f=150", speed=0.80),
    "doubt":    dict(voice="en-US-SteffanNeural", rate="+10%", pitch="+20Hz",
                     fx="vibrato=f=6:d=0.35,highpass=f=250"),
    "fear":     dict(voice="en-US-RogerNeural", rate="+12%", pitch="-6Hz",
                     fx="vibrato=f=9:d=0.5,aecho=0.8:0.5:40:0.3"),
    "pride":    dict(voice="en-US-GuyNeural", rate="-6%", pitch="+8Hz",
                     fx="vibrato=f=4:d=0.25"),
    "echo":     dict(voice="en-US-RogerNeural", rate="+8%", pitch="+30Hz"),
    "eb":       dict(voice="en-KE-ChilembaNeural", rate="-8%", pitch="-8Hz"),
    "kami":     dict(voice="en-ZA-LeahNeural", rate="+4%", pitch="+6Hz"),
    "pear":     dict(voice="en-NZ-MollyNeural", rate="-6%", pitch="+10Hz"),
    "pemba":    dict(voice="en-IE-EmilyNeural", rate="+4%", pitch="+18Hz"),
    "olive":    dict(voice="en-GB-HollieNeural", rate="-4%", pitch="-4Hz"),
    "zeke":     dict(voice="en-ZA-LukeNeural", rate="+6%", pitch="+6Hz"),
    "mei":      dict(voice="en-HK-YanNeural", rate="+0%", pitch="+12Hz"),
    "joey":     dict(voice="en-AU-WilliamMultilingualNeural", rate="+8%", pitch="+16Hz"),
    "soar":     dict(voice="en-CA-LiamNeural", rate="-4%", pitch="-6Hz"),
    "dusty":    dict(voice="en-IE-ConnorNeural", rate="-2%", pitch="-8Hz"),
}

CACHE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "build", "tts")


def _key(who, text):
    v = VOICES[who]
    raw = json.dumps([v, text], sort_keys=True)
    return hashlib.sha1(raw.encode()).hexdigest()[:16]


async def _synth_one(who, text, sem):
    import edge_tts
    import edge_tts.communicate as c
    c.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
    v = VOICES[who]
    key = _key(who, text)
    mp3 = os.path.join(CACHE, key + ".mp3")
    meta = os.path.join(CACHE, key + ".json")
    if os.path.exists(mp3) and os.path.exists(meta):
        return key
    async with sem:
        for attempt in range(5):
            try:
                com = edge_tts.Communicate(text, v["voice"], rate=v.get("rate", "+0%"),
                                           pitch=v.get("pitch", "+0Hz"), boundary="WordBoundary")
                audio = bytearray()
                words = []
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        audio += ch["data"]
                    elif ch["type"] == "WordBoundary":
                        words.append((ch["offset"] / 1e7, ch["duration"] / 1e7, ch["text"]))
                if not audio:
                    raise RuntimeError("no audio")
                with open(mp3, "wb") as f:
                    f.write(audio)
                with open(meta, "w") as f:
                    json.dump(dict(who=who, text=text, words=words), f)
                return key
            except Exception as e:  # network hiccup: back off and retry
                if attempt == 4:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))


def synth_all(items, concurrency=6):
    """items: list of (who, text). Returns list of cache keys."""
    os.makedirs(CACHE, exist_ok=True)

    async def run():
        sem = asyncio.Semaphore(concurrency)
        return await asyncio.gather(*[_synth_one(w, t, sem) for w, t in items])

    return asyncio.run(run())


def load_clip(who, key):
    """Decode (with the character's effect) to mono float32 at SR. Returns (pcm, words)."""
    v = VOICES[who]
    wav = os.path.join(CACHE, key + ".f32")
    meta = json.load(open(os.path.join(CACHE, key + ".json")))
    speed = v.get("speed", 1.0)
    words = [(o / speed, d / speed, w) for o, d, w in meta["words"]]
    if not os.path.exists(wav):
        af = v.get("fx")
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", os.path.join(CACHE, key + ".mp3")]
        if af:
            cmd += ["-af", af]
        cmd += ["-ac", "1", "-ar", str(SR), "-f", "f32le", wav]
        subprocess.run(cmd, check=True)
    pcm = np.fromfile(wav, dtype=np.float32)
    # trim leading/trailing near-silence but keep word offsets consistent
    thr = 0.01
    idx = np.where(np.abs(pcm) > thr)[0]
    if len(idx):
        start = max(0, idx[0] - int(0.03 * SR))
        end = min(len(pcm), idx[-1] + int(0.08 * SR))
        pcm = pcm[start:end]
        shift = start / SR
        words = [(max(0.0, o - shift), d, w) for o, d, w in words]
    return pcm, words
