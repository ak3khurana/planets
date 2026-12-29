"""Script -> voices -> timeline -> mixed soundtrack.

usage: python3 engine/build_audio.py episodes/s01e01-the-whisper
writes build/<episode>/{timeline.json, audio.wav, subtitles.srt, chapters.txt}
"""
import asyncio, hashlib, json, os, re, shlex, subprocess, sys
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import sound

SR = sound.SR
FPS = 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

VOICES = {
    # speaker: (voice, base rate %, base pitch Hz, fx)
    "NARRATOR": ("en-US-AndrewMultilingualNeural", -2, 0, None),
    "ELI": ("en-US-BrianNeural", 2, 34, None),
    "MAYA": ("en-US-EmmaNeural", 2, 6, None),
    "LILY": ("en-US-AriaNeural", 6, 12, None),
    "ARJUN": ("en-IN-PrabhatNeural", 14, 28, None),
    "SPARK": ("en-US-AnaNeural", 16, 18, "robot"),
    "RUTH": ("en-US-JennyNeural", -5, -12, None),
    "KAYDEN": ("en-US-RogerNeural", 6, 36, None),
    "RAJ": ("en-IN-PrabhatNeural", 4, -4, None),
    "TOBY": ("en-GB-OliverNeural", 2, 34, None),
    "RADIO": ("en-US-GuyNeural", 6, 0, "radio"),
    "WHISPER": ("en-US-AvaNeural", -12, -8, "whisper"),
}
EMO = {  # emotion: (rate %, pitch Hz)
    "excited": (7, 4), "happy": (3, 2), "laugh": (5, 3), "sad": (-9, -4), "ashamed": (-9, -5),
    "hurt": (-5, -2), "worried": (1, 2), "nervous": (6, 3), "angry": (4, -1), "upset": (6, 4),
    "surprised": (5, 6), "kind": (-4, 0), "serious": (-5, -2), "whisper": (0, 0), "thinking": (-3, 0),
    "determined": (-2, 0), "radio": (0, 0), "shy": (-4, 1), "annoyed": (2, 0), "defensive": (6, 2), "neutral": (0, 0),
}
GAP = 0.32          # silence between consecutive lines
SCENE_GAP = 0.18    # extra breath when the picture changes


# ------------------------------------------------------------------ parsing
def parse_kv(s):
    out = {}
    for tok in shlex.split(s):
        if "=" in tok:
            k, v = tok.split("=", 1)
            out[k] = v
        else:
            out.setdefault("_args", []).append(tok)
    return out


def parse(path):
    meta, events = {}, []
    line_re = re.compile(r"^([A-Z][A-Z0-9_ ]*?)\s*(?:\[(\w+)\])?\s*:\s*(.+)$")
    for raw in open(path, encoding="utf-8"):
        s = raw.strip()
        if not s:
            continue
        if s.startswith("#meta"):
            k, v = s[5:].strip().split("=", 1)
            meta[k] = v
            continue
        if s.startswith("#"):
            continue
        if s.startswith("@"):
            cmd, _, rest = s[1:].partition(" ")
            if cmd == "scene":
                typ, _, kv = rest.partition(" ")
                events.append({"kind": "scene", "type": typ, "params": parse_kv(kv)})
            elif cmd == "segment":
                events.append({"kind": "segment", "name": rest.strip()})
            elif cmd in ("music", "sfx", "cue"):
                events.append({"kind": cmd, "name": rest.strip()})
            elif cmd == "pause":
                events.append({"kind": "pause", "sec": float(rest)})
            elif cmd == "chat":
                events.append({"kind": "chat", "params": parse_kv(rest)})
            else:
                raise ValueError(f"unknown directive: {s}")
            continue
        m = line_re.match(s)
        if not m:
            raise ValueError(f"cannot parse: {s}")
        spk, emo, text = m.group(1).strip(), (m.group(2) or "neutral"), m.group(3).strip()
        if spk not in VOICES:
            raise ValueError(f"unknown speaker {spk}")
        if emo not in EMO:
            raise ValueError(f"unknown emotion {emo} in: {s}")
        events.append({"kind": "line", "speaker": spk, "emotion": emo, "text": text})
    return meta, events


# ---------------------------------------------------------------------- TTS
def tts_params(spk, emo):
    voice, r0, p0, fx = VOICES[spk]
    r1, p1 = EMO[emo]
    return voice, f"{r0 + r1:+d}%", f"{p0 + p1:+d}Hz", fx


def clean_for_tts(text):
    t = text.replace("…", "...")
    return t


async def synth_all(jobs, cache):
    import certifi
    ca = "/root/.ccr/ca-bundle.crt"
    if os.path.exists(ca):
        certifi.where = lambda: ca
    import edge_tts
    proxy = os.environ.get("HTTPS_PROXY") or None
    sem = asyncio.Semaphore(3)

    async def one(key, voice, rate, pitch, text):
        out = os.path.join(cache, key + ".mp3")
        if os.path.exists(out) and os.path.getsize(out) > 0:
            return
        async with sem:
            for attempt in range(8):
                try:
                    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=proxy)
                    tmp = out + ".part"
                    await c.save(tmp)
                    if os.path.getsize(tmp) == 0:
                        raise RuntimeError("empty audio")
                    os.replace(tmp, out)
                    return
                except Exception as e:  # rate limits are common; back off
                    print(f"  retry {attempt + 1} ({type(e).__name__}) {text[:40]!r}", flush=True)
                    await asyncio.sleep(2 + attempt * 3)
            raise RuntimeError(f"TTS failed: {text}")

    await asyncio.gather(*[one(*j) for j in jobs])


def decode(path, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if af:
        cmd += ["-af", af]
    cmd += ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
    # trim leading/trailing silence
    a = np.abs(x)
    idx = np.where(a > 0.01)[0]
    if len(idx):
        x = x[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.08 * SR)]
    return x


def apply_fx(x, fx):
    if fx == "radio":
        y = sound.fft_lp(x, 3200, hp=450)
        y = np.tanh(y * 3.0) / 2.2
        noise = sound.fft_lp(sound.RNG.standard_normal(len(y)).astype(np.float32), 5000, hp=800) * 0.025
        return (y + noise).astype(np.float32)
    if fx == "whisper":
        y = sound.fft_lp(x, 5000, hp=250)
        out = y.copy()
        for d, g in ((0.09, 0.45), (0.19, 0.28), (0.33, 0.16)):
            k = int(d * SR)
            pad = np.zeros(len(y) + k, np.float32); pad[k:] = y * g
            out = np.concatenate([out, np.zeros(k, np.float32)])[: len(pad)] + pad[: len(pad)]
        return out.astype(np.float32) * 0.9
    if fx == "robot":
        t = np.arange(len(x)) / SR
        ring = 0.85 + 0.15 * np.sin(2 * np.pi * 38 * t)
        y = x * ring
        k = int(0.012 * SR)
        y2 = np.concatenate([np.zeros(k, np.float32), y[:-k]]) * 0.35
        return (y + y2).astype(np.float32)
    return x


def envelope(x):
    hop = SR // FPS
    nfr = int(np.ceil(len(x) / hop))
    pad = np.zeros(nfr * hop, np.float32); pad[: len(x)] = x
    rms = np.sqrt((pad.reshape(nfr, hop) ** 2).mean(1))
    ref = np.percentile(rms, 92) + 1e-6
    e = np.clip(rms / ref, 0, 1)
    return [round(float(v), 2) for v in e]


# ----------------------------------------------------------------- timeline
def fmt_srt(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace(".", ",")


def build(epdir):
    epdir = os.path.abspath(epdir)
    name = os.path.basename(epdir)
    out = os.path.join(ROOT, "build", name)
    cache = os.path.join(ROOT, "build", "tts-cache")
    os.makedirs(out, exist_ok=True); os.makedirs(cache, exist_ok=True)
    meta, events = parse(os.path.join(epdir, "script.txt"))

    jobs, seen = [], set()
    laugh_lines = [("ANA", "en-US-AnaNeural", "+10%", "+10Hz", "Ha ha ha!"),
                   ("ROG", "en-US-RogerNeural", "+8%", "+34Hz", "Ha ha! Ha ha ha."),
                   ("ARI", "en-US-AriaNeural", "+6%", "+14Hz", "Ha ha ha ha!")]
    for ev in events:
        if ev["kind"] != "line":
            continue
        voice, rate, pitch, fx = tts_params(ev["speaker"], ev["emotion"])
        text = clean_for_tts(ev["text"])
        key = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}".encode()).hexdigest()[:16]
        ev.update(key=key, fx=fx)
        if key not in seen:
            seen.add(key); jobs.append((key, voice, rate, pitch, text))
    for tag, v, r, p, txt in laugh_lines:
        key = "laugh_" + tag
        jobs.append((key, v, r, p, txt))
    print(f"TTS: {len(jobs)} clips ({sum(1 for j in jobs if not os.path.exists(os.path.join(cache, j[0] + '.mp3')))} new)")
    asyncio.run(synth_all(jobs, cache))

    sound.ensure_sounds(os.path.join(ROOT, "build", "sound"))
    sfx = {f[4:-4]: np.load(os.path.join(ROOT, "build", "sound", f)) for f in os.listdir(os.path.join(ROOT, "build", "sound")) if f.startswith("sfx_")}
    laugh = np.zeros(int(1.6 * SR), np.float32)
    for i, (tag, *_rest) in enumerate(laugh_lines):
        y = decode(os.path.join(cache, f"laugh_{tag}.mp3"))
        k = int(i * 0.12 * SR)
        y = y[: len(laugh) - k]
        laugh[k:k + len(y)] += y * 0.35
    sfx["crowd_laugh"] = laugh

    # ---- lay out time
    t = 0.0
    timeline = {"meta": meta, "fps": FPS, "scenes": [], "lines": [], "segments": [], "music": [], "sfx": []}
    cur_scene = None
    voice_clips = []
    last_was_line = False
    for ev in events:
        k = ev["kind"]
        if k == "segment":
            timeline["segments"].append({"name": ev["name"], "t": round(t, 3)})
        elif k == "scene":
            if cur_scene is not None:
                cur_scene["end"] = round(t, 3)
            if last_was_line:
                t += SCENE_GAP
                cur_scene and cur_scene.update(end=round(t, 3))
            cur_scene = {"type": ev["type"], "params": ev["params"], "start": round(t, 3), "cues": [], "chats": []}
            timeline["scenes"].append(cur_scene)
            last_was_line = False
        elif k == "music":
            timeline["music"].append({"name": ev["name"], "t": round(t, 3)})
        elif k == "sfx":
            timeline["sfx"].append({"name": ev["name"], "t": round(t, 3)})
        elif k == "cue":
            cur_scene["cues"].append({"name": ev["name"], "t": round(t, 3)})
        elif k == "chat":
            cur_scene["chats"].append({**ev["params"], "t": round(t, 3)})
        elif k == "pause":
            t += ev["sec"]; last_was_line = False
        elif k == "line":
            x = apply_fx(decode(os.path.join(cache, ev["key"] + ".mp3")), ev["fx"])
            dur = len(x) / SR
            timeline["lines"].append({"speaker": ev["speaker"], "emotion": ev["emotion"], "text": ev["text"],
                                      "start": round(t, 3), "end": round(t + dur, 3), "env": envelope(x)})
            voice_clips.append((t, x))
            t += dur + GAP
            last_was_line = True
    t += 0.5
    cur_scene["end"] = round(t, 3)
    total = t
    timeline["duration"] = round(total, 3)
    print(f"Episode length: {total / 60:.2f} min  ({len(timeline['lines'])} lines, {len(timeline['scenes'])} scenes)")

    # ---- mix
    N = int(total * SR) + SR
    voice = np.zeros(N, np.float32)
    for st, x in voice_clips:
        i = int(st * SR); voice[i:i + len(x)] += x[: N - i]
    pk = np.percentile(np.abs(voice[voice != 0]), 99.5) if np.any(voice) else 1
    voice *= 0.62 / pk
    mix = np.stack([voice, voice], 1)

    # speech presence -> ducking envelope for music
    pres = np.zeros(N, np.float32)
    for ln in timeline["lines"]:
        pres[int(ln["start"] * SR): int(ln["end"] * SR)] = 1
    hop = 480
    p = pres[: N // hop * hop].reshape(-1, hop).max(1)
    sm = np.zeros_like(p); acc = 0.0
    for i, v in enumerate(p):  # fast attack, slow release
        acc = acc + (v - acc) * (0.25 if v > acc else 0.02)
        sm[i] = acc
    duck = np.repeat(1.0 - 0.62 * sm, hop)
    duck = np.concatenate([duck, np.full(N - len(duck), duck[-1] if len(duck) else 1)])

    music = np.zeros((N, 2), np.float32)
    beds = {}
    xf = int(1.5 * SR)
    for i, mu in enumerate(timeline["music"]):
        name = mu["name"]
        if name not in beds:
            beds[name] = np.load(os.path.join(ROOT, "build", "sound", f"bed_{name}.npy"))
        b = beds[name]
        st = int(mu["t"] * SR)
        en = int(timeline["music"][i + 1]["t"] * SR) if i + 1 < len(timeline["music"]) else N
        L = en - st + xf
        if name == "title":
            seg = np.zeros((L, 2), np.float32); seg[: min(L, len(b))] = b[: min(L, len(b))]
        else:
            reps = int(np.ceil(L / len(b))) + 1
            seg = np.tile(b, (reps, 1))[:L]
        fade_in = np.minimum(1, np.arange(L) / xf)[:, None]
        fade_out = np.clip((L - np.arange(L)) / xf, 0, 1)[:, None]
        seg = seg * fade_in * fade_out
        e = min(N, st + L)
        music[st:e] += seg[: e - st]
    level = {"title": 0.55, "triumph": 0.30, "lab": 0.26, "vault": 0.30, "hero": 0.30, "tension": 0.30}
    gains = np.full(N, 0.28, np.float32)
    for i, mu in enumerate(timeline["music"]):
        st = int(mu["t"] * SR)
        gains[st:] = level.get(mu["name"], 0.28)
    mix += music * (duck * gains)[:, None]

    sfx_gain = {"buzz": 0.55, "ding": 0.45, "whoosh": 0.35, "pop": 0.25, "swell": 0.4, "sting": 0.55, "scribble": 0.5,
                "send": 0.4, "crowd_laugh": 0.6, "power_up": 0.35, "power_down": 0.35, "paper": 0.5, "door": 0.7,
                "typewriter": 0.6, "static": 0.5, "wind": 0.5, "chime": 0.5, "stamp": 0.7, "radar": 0.5}
    for s in timeline["sfx"]:
        x = sfx[s["name"]]
        i = int(s["t"] * SR)
        x = x[: N - i]
        g = sfx_gain.get(s["name"], 0.5)
        mix[i:i + len(x), 0] += x * g
        mix[i:i + len(x), 1] += x * g

    mix = np.tanh(mix * 1.1) / np.tanh(1.1)  # gentle limiter
    mix = mix[: int(total * SR)]
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
    import wave
    with wave.open(os.path.join(out, "audio.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

    json.dump(timeline, open(os.path.join(out, "timeline.json"), "w"))
    with open(os.path.join(out, "subtitles.srt"), "w") as f:
        for i, ln in enumerate(timeline["lines"], 1):
            who = "" if ln["speaker"] in ("NARRATOR",) else f"{ln['speaker'].title()}: "
            f.write(f"{i}\n{fmt_srt(ln['start'])} --> {fmt_srt(ln['end'])}\n{who}{ln['text']}\n\n")
    with open(os.path.join(out, "chapters.txt"), "w") as f:
        f.write(";FFMETADATA1\n")
        segs = timeline["segments"]
        for i, sg in enumerate(segs):
            en = segs[i + 1]["t"] if i + 1 < len(segs) else total
            f.write(f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={int(sg['t'] * 1000)}\nEND={int(en * 1000)}\ntitle={sg['name'].title()}\n")
    for sg in timeline["segments"]:
        print(f"  {int(sg['t'] // 60):02d}:{sg['t'] % 60:05.2f}  {sg['name']}")
    return timeline


if __name__ == "__main__":
    build(sys.argv[1])
