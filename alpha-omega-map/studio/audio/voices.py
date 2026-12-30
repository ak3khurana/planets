"""Record every line of the script with neural voices, then measure each take for lip sync.

    python3 voices.py ../../production/S01E01/S01E01_Let_There_Be_Light.fountain s01e01 [--only 1-16]

Writes cache/voice/<hash>.wav (48 kHz mono) and web/assets/episode/<ep>/lines.json with each
line's length, word timings and a 24 fps mouth track (how open, how round)."""
import asyncio
import hashlib
import json
import os
import re
import ssl
import subprocess
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(STUDIO, "..", "production", "tools"))
import fountain_tools  # noqa: E402

CACHE = os.path.join(STUDIO, "cache", "voice")
FPS = 24
SR = 48000

# Casting. `shift` raises pitch and formants together (a smaller voice: younger, lighter);
# below 1 it makes a voice bigger. `fx` is an ffmpeg filter chain for the character.
CAST = {
    "NARRATOR": dict(voice="en-US-ChristopherNeural", rate=-8, pitch=-2, fx="aecho=0.8:0.6:60|110:0.18|0.10"),
    "SELAH":    dict(voice="en-GB-RyanNeural", rate=-10, pitch=-3),
    "DAD":      dict(voice="en-US-AndrewMultilingualNeural", rate=-2, pitch=0),
    "MOM":      dict(voice="en-US-AvaMultilingualNeural", rate=0, pitch=0),
    "ETERNITY": dict(voice="en-US-BrianMultilingualNeural", rate=4, pitch=0, shift=1.07),
    "BLESSING": dict(voice="en-US-EmmaMultilingualNeural", rate=2, pitch=-4, shift=1.15),
    "GRACE":    dict(voice="en-US-AnaNeural", rate=0, pitch=0),
    "DRAKON":   dict(voice="en-GB-ThomasNeural", rate=-10, pitch=-4, shift=0.90,
                     fx="lowshelf=g=4:f=160,aecho=0.8:0.4:45:0.16"),
    "DOUBT":    dict(voice="en-US-SteffanNeural", rate=4, pitch=6, shift=1.04),
    "FEAR":     dict(voice="en-US-RogerNeural", rate=12, pitch=14, shift=1.06),
    "PRIDE":    dict(voice="en-AU-WilliamMultilingualNeural", rate=-4, pitch=-2),
    "ECHO":     dict(voice="en-US-RogerNeural", rate=8, pitch=6, shift=1.10),
    "EB":       dict(voice="en-KE-ChilembaNeural", rate=-6, pitch=-6, shift=0.95),
    "KAMI":     dict(voice="en-TZ-ElimuNeural", rate=4, pitch=4, shift=1.05),
    "PEMBA":    dict(voice="en-NZ-MitchellNeural", rate=8, pitch=8, shift=1.08),
    "OLIVE":    dict(voice="en-GB-SoniaNeural", rate=-4, pitch=0),
    "ZEKE":     dict(voice="en-ZA-LukeNeural", rate=0, pitch=-2),
    "MEI":      dict(voice="en-HK-YanNeural", rate=-6, pitch=2),
    "JOEY":     dict(voice="en-AU-NatashaNeural", rate=10, pitch=6, shift=1.05),
    "SOAR":     dict(voice="en-US-GuyNeural", rate=-4, pitch=-4),
    "DUSTY":    dict(voice="en-IE-ConnorNeural", rate=-8, pitch=-4),
    # S01E02
    "MR. BAXTER": dict(voice="en-US-EricNeural", rate=-6, pitch=-4, shift=0.97),
    "MS. OSEI":   dict(voice="en-NG-EzinneNeural", rate=-2, pitch=0),
    "LITTLE KID": dict(voice="en-US-AnaNeural", rate=8, pitch=12, shift=1.08),
}
GROUPS = {"ALL": ["ETERNITY", "BLESSING", "GRACE", "DAD", "MOM"], "KIDS": ["ETERNITY", "BLESSING", "GRACE"],
          "ALL THREE": ["ETERNITY", "BLESSING", "GRACE"], "DAD AND MOM": ["DAD", "MOM"]}

# Acting directions in the script, turned into delivery changes.
DIRECTIONS = [
    (r"tiny|very small|whisper|to himself|to herself|under (his|her) breath|barely", dict(rate=-8, pitch=-2, gain=-7)),
    (r"game-show", dict(rate=10, pitch=10, gain=2)),
    (r"high and thin", dict(rate=-12, pitch=22)),
    (r"gasp", dict(rate=-4, pitch=10, gain=1)),
    (r"gently|softly|tender|warm", dict(rate=-6, pitch=-2, gain=-2)),
    (r"shout|yell|loud|cheer|calling|all-out|triumph", dict(rate=4, pitch=8, gain=3)),
    (r"impressed|awe|wonder|amazed|hushed", dict(rate=-9, pitch=-1, gain=-2)),
    (r"sad|hurt|ashamed|quiet|small voice|sorry", dict(rate=-10, pitch=-5, gain=-4)),
    (r"scared|afraid|trembl|shaky|nervous|panick", dict(rate=4, pitch=10, gain=-1)),
    (r"excited|bounc|thrilled|eager", dict(rate=8, pitch=8, gain=2)),
    (r"sly|smooth|purr|charming|sweet", dict(rate=-10, pitch=-4, gain=-1)),
    (r"brave|firm|steady|determined", dict(rate=-4, pitch=0, gain=2)),
]


def delivery(who, direction):
    c = dict(CAST[who])
    c.setdefault("shift", 1.0)
    c["gain"] = 0
    for pat, d in DIRECTIONS:
        if re.search(pat, direction or "", re.I):
            for k, v in d.items():
                c[k] = c.get(k, 0) + v
    return c


# Lines a synthesizer can't read as written: the script text, then what to say and a delivery change.
# "Nooooooo..." comes out as a clipped "No"; spelled as a stutter at half speed it holds the vowel, and the
# mixer's slow-motion pitch (S.line pitch) turns it into the long, low cry the cold open wants.
SAY = {"Nooooooo...": ("No-o-o-o-o-o-o-o!", dict(rate=-54))}


def say(line, who):
    text, d = line["text"], delivery(who, line["dir"])
    if text in SAY:
        alt, change = SAY[text]
        for k, v in change.items():
            d[k] = d.get(k, 0) + v
        return alt, d
    return speakable(text), d


def speakable(text):
    t = text.replace("LORD", "Lord").replace("—", ", ").replace("…", "...")
    t = re.sub(r"(\w)-(?=\w)", r"\1 ", t)                 # is-it-ready -> is it ready
    t = re.sub(r"([A-Za-z])\1{3,}", lambda m: m.group(1) * 3, t)  # Whoooooa -> Whooa
    t = re.sub(r"\b([A-Z]{2,})\b", lambda m: m.group(1).capitalize() if m.group(1) not in ("ESV", "KJV", "LED", "OK") else m.group(1), t)
    return t.strip(" ,")


def key_of(who, text, d):
    return hashlib.sha1(json.dumps([who, text, d], sort_keys=True).encode()).hexdigest()[:16]


async def synth(who, text, d, sem):
    import edge_tts
    import edge_tts.communicate as comm
    comm.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
    k = key_of(who, text, d)
    wav = os.path.join(CACHE, k + ".wav")
    meta = os.path.join(CACHE, k + ".json")
    if os.path.exists(wav) and os.path.exists(meta):
        return k
    async with sem:
        for attempt in range(6):
            try:
                cm = edge_tts.Communicate(text, d["voice"], rate=f"{d['rate']:+d}%", pitch=f"{d['pitch']:+d}Hz",
                                          boundary="WordBoundary")
                audio = bytearray()
                words = []
                async for ch in cm.stream():
                    if ch["type"] == "audio":
                        audio.extend(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append([ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7])
                break
            except Exception as e:  # network hiccup: wait and retry
                print("  retry", who, attempt, e)
                await asyncio.sleep(2 + attempt * 3)
        else:
            raise RuntimeError("TTS failed for " + text)
    mp3 = os.path.join(CACHE, k + ".mp3")
    with open(mp3, "wb") as f:
        f.write(audio)
    s = d["shift"]
    chain = []
    if abs(s - 1) > 1e-3:
        chain.append(f"asetrate={int(24000 * s)},aresample=24000,atempo={1 / s:.5f}")
    if d.get("fx"):
        chain.append(d["fx"])
    chain.append(f"aresample={SR}")
    chain.append(f"volume={d['gain']}dB")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-af", ",".join(chain), "-ac", "1", wav], check=True)
    x, _ = sf.read(wav)
    # trim silence at both ends (keep 40 ms), and shift the word timings to match
    env = np.abs(x)
    thr = max(env.max() * 0.02, 1e-4)
    idx = np.where(env > thr)[0]
    a = max(0, idx[0] - int(0.04 * SR)) if len(idx) else 0
    b = min(len(x), idx[-1] + int(0.08 * SR)) if len(idx) else len(x)
    x = x[a:b]
    sf.write(wav, x.astype(np.float32), SR)
    off = a / SR
    words = [[w, max(0, t0 - off), max(0, t1 - off)] for w, t0, t1 in words]
    with open(meta, "w") as f:
        json.dump({"words": words, "dur": len(x) / SR}, f)
    os.remove(mp3)
    return k


def mouth_track(x):
    """Per-frame mouth opening (0..1) and roundness (0..1) from the audio."""
    hop = SR // FPS
    n = int(np.ceil(len(x) / hop))
    rms = np.zeros(n)
    cen = np.zeros(n)
    win = int(0.05 * SR)
    freqs = np.fft.rfftfreq(win, 1 / SR)
    for i in range(n):
        seg = x[max(0, i * hop + hop // 2 - win // 2): i * hop + hop // 2 + win // 2]
        if len(seg) < 16:
            continue
        rms[i] = np.sqrt(np.mean(seg ** 2))
        if len(seg) == win:
            sp = np.abs(np.fft.rfft(seg * np.hanning(win)))
            band = (freqs > 150) & (freqs < 4000)
            cen[i] = (sp[band] * freqs[band]).sum() / max(sp[band].sum(), 1e-9)
    db = 20 * np.log10(np.maximum(rms, 1e-6))
    ref = np.percentile(db[db > -60], 90) if np.any(db > -60) else -20
    op = np.clip((db - (ref - 26)) / 24, 0, 1) ** 1.2
    # quick to open, a little slower to close
    sm = np.zeros(n)
    for i in range(n):
        prev = sm[i - 1] if i else 0
        sm[i] = prev + (op[i] - prev) * (0.85 if op[i] > prev else 0.5)
    voiced = cen > 0
    cref = np.median(cen[voiced]) if voiced.any() else 1500
    rd = np.clip((cref - cen) / (cref * 0.45), 0, 1) * (sm > 0.15)
    return [int(v * 99) for v in sm], [int(v * 99) for v in rd]


def main(src, ep, only=None):
    os.makedirs(CACHE, exist_ok=True)
    _, els = fountain_tools.parse(src)
    lines = fountain_tools.lines_of(els)
    if only:
        a, b = (int(v) for v in only.split("-"))
        lines = [l for l in lines if a <= l["n"] <= b]
    jobs = []
    for l in lines:
        who = l["who"]
        if who == "TRUTH":
            continue
        voices = GROUPS.get(who, [who])
        for v in voices:
            jobs.append((l, v, *say(l, v)))

    async def run():
        sem = asyncio.Semaphore(4)
        return await asyncio.gather(*(synth(v, t, d, sem) for _, v, t, d in jobs))

    keys = asyncio.run(run())
    by_line = {}
    for (l, v, t, d), k in zip(jobs, keys):
        by_line.setdefault(l["n"], []).append(k)
    out_dir = os.path.join(STUDIO, "web", "assets", "episode", ep)
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, "lines.json")
    old = {}
    if os.path.exists(path):
        old = {o["n"]: o for o in json.load(open(path))}
    for l in lines:
        ks = by_line.get(l["n"])
        if not ks:
            continue
        if len(ks) == 1:
            k = ks[0]
            meta = json.load(open(os.path.join(CACHE, k + ".json")))
            x, _ = sf.read(os.path.join(CACHE, k + ".wav"))
            words = meta["words"]
        else:  # a group line: everyone together, slightly ragged like real people
            tracks = [sf.read(os.path.join(CACHE, k + ".wav"))[0] for k in ks]
            offs = [int(SR * o) for o in (0, 0.035, 0.07, 0.02, 0.05)[:len(tracks)]]
            n = max(len(t) + o for t, o in zip(tracks, offs))
            x = np.zeros(n)
            for t, o in zip(tracks, offs):
                x[o:o + len(t)] += t
            x *= 0.9 / max(np.abs(x).max(), 1e-6)
            k = hashlib.sha1("".join(ks).encode()).hexdigest()[:16]
            sf.write(os.path.join(CACHE, k + ".wav"), x.astype(np.float32), SR)
            words = json.load(open(os.path.join(CACHE, ks[0] + ".json")))["words"]
        op, rd = mouth_track(x)
        old[l["n"]] = {"n": l["n"], "who": l["who"], "dir": l["dir"], "text": l["text"], "section": l["section"],
                       "scene": l["scene"], "voice": k, "dur": round(len(x) / SR, 3), "words": words,
                       "open": op, "round": rd}
    with open(path, "w") as f:
        json.dump([old[n] for n in sorted(old)], f)
    tot = sum(o["dur"] for o in old.values())
    print(f"{len(old)} lines, {tot:.1f} s of speech -> {path}")


if __name__ == "__main__":
    args = sys.argv[1:]
    only = None
    if "--only" in args:
        i = args.index("--only")
        only = args[i + 1]
        del args[i:i + 2]
    main(args[0], args[1], only)
