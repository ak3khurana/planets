"""Edge neural TTS (Hindi) with on-disk cache and word timings."""
import asyncio, hashlib, json, os, subprocess
import certifi

if os.environ.get("SSL_CERT_FILE") or os.path.exists("/root/.ccr/ca-bundle.crt"):
    _ca = os.environ.get("SSL_CERT_FILE") or "/root/.ccr/ca-bundle.crt"
    certifi.where = lambda: _ca
import edge_tts  # noqa: E402

VOICES = {"swara": "hi-IN-SwaraNeural", "madhur": "hi-IN-MadhurNeural"}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = os.environ.get("BUILD", os.path.join(ROOT, "build"))
CACHE = os.path.join(BUILD, "tts_cache")


async def _tts(text, voice, rate, pitch, volume, mp3, js):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append(dict(text=ch["text"], t0=ch["offset"] / 1e7, t1=(ch["offset"] + ch["duration"]) / 1e7))
    json.dump(words, open(js, "w"), ensure_ascii=False)


def tts(text, voice="swara", rate="+0%", pitch="+0Hz", volume="+0%", sr=48000):
    """Returns (wav_path, words). Cached by content hash."""
    os.makedirs(CACHE, exist_ok=True)
    key = hashlib.sha1(f"{text}|{voice}|{rate}|{pitch}|{volume}".encode()).hexdigest()[:16]
    mp3, js, wav = (os.path.join(CACHE, key + e) for e in (".mp3", ".json", f".{sr}.wav"))
    if not os.path.exists(wav):
        import time
        for attempt in range(9):
            try:
                asyncio.run(_tts(text, VOICES[voice], rate, pitch, volume, mp3, js))
                if os.path.getsize(mp3) > 1000:
                    break
            except Exception as e:  # network hiccups / rate limiting: back off
                print("tts retry", attempt, str(e)[:80])
            time.sleep(min(40, 2 * 2 ** attempt))
        if not os.path.exists(mp3) or os.path.getsize(mp3) <= 1000:
            raise RuntimeError("TTS failed: " + text)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", str(sr), wav], check=True)
    return wav, json.load(open(js))
