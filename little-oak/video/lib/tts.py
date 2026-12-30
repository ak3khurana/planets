"""Generate every spoken line of an episode with neural TTS voices.

Usage: python3 tts.py ep001
Writes build/<ep>/vo/<beat>[_<who>].wav (48 kHz mono, trimmed) and vo/index.json.
Cached by content hash, so re-runs only synthesize changed lines.
"""
import asyncio, hashlib, importlib.util, json, os, re, subprocess, sys, io
import numpy as np
import soundfile as sf

import edge_tts
import edge_tts.network as _net

# The sandbox routes HTTPS through a proxy with its own CA; edge-tts pins certifi.
if os.path.exists("/root/.ccr/ca-bundle.crt"):
    _net.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def load_beats(ep):
    spec = importlib.util.spec_from_file_location("beats", os.path.join(ROOT, ep, "beats.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def episode_module(ep, name):
    """An episode's optional module <ep>/<name>.py (score.py, songdefs.py), or None."""
    path = os.path.join(ROOT, ep, name + ".py")
    if not os.path.exists(path):
        return None
    spec = importlib.util.spec_from_file_location(f"{ep}_{name}", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


BEAT_RE = re.compile(r"\{beat(?::([\d.]+))?\}")
# In-line voice changes: {r:+12 p:-6 v:-4} shifts rate (%), pitch (Hz) and level (dB) for the text that
# follows, relative to the line's own settings; {=} goes back. Each change starts a new synthesis chunk,
# so put them at phrase boundaries (after a comma, a dash or a {beat}).
TOKEN_RE = re.compile(r"\{beat(?::([\d.]+))?\}|\{((?:[rpv]:[+-]?[\d.]+\s*)+)\}|\{=\}")


def clean(seg):
    seg = seg.replace("*", "").replace("—", ",").strip()
    # all-caps emphasis words read better in normal case
    def fix(m):
        w = m.group(0)
        return w if w in ("I", "OK") else w.lower()
    seg = re.sub(r"\b[A-Z]{2,}(?:'[A-Z]+)?\b", fix, seg)
    # re-capitalize sentence starts
    seg = re.sub(r"(^|[.!?]\s+)([a-z])", lambda m: m.group(1) + m.group(2).upper(), seg)
    return seg


def segments(text):
    """Split 'a {beat:0.4} b {p:+8} c' into [('say','a',0,0,0),('sil',0.4),('say','b',0,0,0),('say','c',0,8,0)]."""
    out, pos, cur = [], 0, (0, 0, 0)

    def say(chunk):
        chunk = chunk.strip()
        if chunk:
            out.append(("say", clean(chunk)) + cur)

    for m in TOKEN_RE.finditer(text):
        say(text[pos:m.start()])
        if m.group(0).startswith("{beat"):
            out.append(("sil", float(m.group(1) or 0.6)))
        elif m.group(2):
            d = dict(r=0, p=0, v=0)
            for k, val in re.findall(r"([rpv]):([+-]?[\d.]+)", m.group(2)):
                d[k] = int(val) if k != "v" else float(val)  # rate/pitch are whole numbers (they key the cache)
            cur = (d["r"], d["p"], d["v"])
        else:
            cur = (0, 0, 0)
        pos = m.end()
    say(text[pos:])
    return out


def fmt_rate(r):
    return f"{'+' if r >= 0 else ''}{int(r)}%"


def fmt_pitch(p):
    return f"{'+' if p >= 0 else ''}{int(p)}Hz"


def decode_mp3(data):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(SR), "-f", "f32le", "pipe:1"],
                       input=data, capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).copy()


def trim(x, thresh_db=-42, pad=0.03):
    if len(x) == 0:
        return x
    win = int(0.01 * SR)
    n = len(x) // win
    if n == 0:
        return x
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    idx = np.where(db > thresh_db)[0]
    if len(idx) == 0:
        return x[:0]
    a = max(0, idx[0] * win - int(pad * SR))
    b = min(len(x), (idx[-1] + 1) * win + int(pad * SR))
    return x[a:b]


async def synth(text, voice, rate, pitch, cache_dir, sem):
    key = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(cache_dir, key + ".mp3")
    if not os.path.exists(path):
        async with sem:
            for attempt in range(9):
                try:
                    c = edge_tts.Communicate(text, voice, rate=fmt_rate(rate), pitch=fmt_pitch(pitch))
                    buf = io.BytesIO()
                    async for chunk in c.stream():
                        if chunk["type"] == "audio":
                            buf.write(chunk["data"])
                    if buf.tell() == 0:
                        raise RuntimeError("empty audio")
                    with open(path, "wb") as f:
                        f.write(buf.getvalue())
                    break
                except Exception as e:  # network hiccup: back off and retry
                    if attempt == 8:
                        raise
                    await asyncio.sleep(min(30, 2 ** attempt))
    with open(path, "rb") as f:
        return trim(decode_mp3(f.read()))


async def render_line(beat, who, cast, cache_dir, sem):
    voice, br, bp = cast[who]
    rate = br + beat.get("r", 0)
    pitch = bp + beat.get("p", 0)
    parts = []
    for seg in segments(beat.get("say", beat["text"])):
        if seg[0] == "say":
            _, val, dr, dp, dv = seg
            x = await synth(val, voice, rate + dr, pitch + dp, cache_dir, sem)
            parts.append(x * np.float32(10 ** (dv / 20)) if dv else x)
        else:
            parts.append(np.zeros(int(seg[1] * SR), dtype=np.float32))
    return np.concatenate(parts) if parts else np.zeros(1, dtype=np.float32)


def envelope(x, fps=24):
    """Per-frame mouth openness 0..1 from short-time RMS (with a little look-ahead)."""
    hop = SR // fps
    n = int(np.ceil(len(x) / hop))
    pad = np.pad(x, (0, n * hop - len(x)))
    rms = np.sqrt(np.mean(pad.reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    v = np.clip((db + 42) / 26, 0, 1)  # -42 dB closed .. -16 dB wide open
    return [round(float(a), 3) for a in v]


async def main(ep):
    m = load_beats(ep)
    out_dir = os.path.join(ROOT, "build", ep, "vo")
    cache_dir = os.path.join(ROOT, "build", "tts_cache")
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(cache_dir, exist_ok=True)
    sem = asyncio.Semaphore(int(os.environ.get("TTS_CONC", "3")))
    jobs = []
    for b in m.BEATS:
        if b["kind"] != "line":
            continue
        whos = m.ALL if b["who"] == "ALL" else b["who"].split("+")
        for who in whos:
            jobs.append((b, who))

    async def one(b, who):
        x = await render_line(b, who, m.CAST, cache_dir, sem)
        name = b["id"] if len(jobs_by_id[b["id"]]) == 1 else f"{b['id']}_{who}"
        sf.write(os.path.join(out_dir, name + ".wav"), x, SR, subtype="FLOAT")
        return b["id"], who, name, len(x) / SR, envelope(x)

    jobs_by_id = {}
    for b, who in jobs:
        jobs_by_id.setdefault(b["id"], []).append(who)
    results = await asyncio.gather(*(one(b, w) for b, w in jobs))
    index = {}
    for bid, who, name, dur, env in results:
        index.setdefault(bid, []).append(dict(who=who, file=name + ".wav", dur=round(dur, 3), env=env))
    with open(os.path.join(out_dir, "index.json"), "w") as f:
        json.dump(index, f)
    total = sum(max(v["dur"] for v in vs) for vs in index.values())
    print(f"{len(results)} clips for {len(index)} lines; {total:.1f}s of speech")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else "ep001"))
