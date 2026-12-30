"""Voice engine for Episode 1: parse the script, cast every speaker, render every line.

python3 -I voices.py [--only SPEAKER] [--force]

Reads ep01.script, renders each spoken line to build/voice/<hash>.wav (48 kHz mono),
and writes build/lines.json: one entry per line, with speaker, caption text and length.
Lines are cached by content, so a re-run only renders lines that changed.

Voices: Kokoro-82M (Apache-2.0) through kokoro-onnx. Each character is a blend of
Kokoro voice styles, then pitch, EQ and space are set in ffmpeg. Final release
casting with human actors is planned (see ../../../05_PRODUCTION_PLAN.md).
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
VOICE_DIR = os.path.join(BUILD, "voice")
MODEL_DIR = os.environ.get("KOKORO_DIR", "/tmp/claude-0/s/356630520247/scratchpad/dl_kokoro")
SR = 48000

# ---------------------------------------------------------------- casting
# blend: {kokoro_voice: weight}; speed: Kokoro speed; pitch: semitones;
# formant: "shifted" (smaller/bigger body) or "preserved"; fx: extra ffmpeg filters.
CAST = {
    "NARRATOR": dict(blend={"af_heart": 1.0}, speed=0.94, pitch=0.0, formant=0.0,
                     fx="equalizer=f=180:t=q:w=1:g=1.5"),
    "PINCH": dict(blend={"am_puck": 0.7, "af_bella": 0.3}, speed=1.08, pitch=6.0, formant=3.0,
                  fx="equalizer=f=3000:t=q:w=1:g=2"),
    "LUMI": dict(blend={"af_bella": 0.65, "af_nicole": 0.35}, speed=0.9, pitch=1.5, formant=1.5,
                 fx="equalizer=f=250:t=q:w=1:g=1.5"),
    "BEACON": dict(blend={"am_fenrir": 0.6, "am_michael": 0.4}, speed=0.9, pitch=-5.5, formant=-3.0,
                   fx="equalizer=f=110:t=q:w=1.2:g=3,aecho=0.8:0.5:45|90:0.18|0.10"),
    "BRASS": dict(blend={"bm_george": 0.75, "bm_lewis": 0.25}, speed=0.93, pitch=-1.0, formant=-1.0,
                  fx="equalizer=f=1800:t=q:w=1.5:g=2"),
    "ZIP": dict(blend={"am_puck": 0.6, "af_nova": 0.4}, speed=1.06, pitch=7.0, formant=3.5,
                fx="equalizer=f=4000:t=q:w=1:g=1.5"),
    "GILLY": dict(blend={"af_sarah": 0.6, "af_bella": 0.4}, speed=1.08, pitch=3.0, formant=3.0,
                  fx="vibrato=f=6.5:d=0.12"),
    "GULLY": dict(blend={"am_michael": 0.6, "am_echo": 0.4}, speed=1.04, pitch=1.0, formant=1.0, fx=""),
    "GUS": dict(blend={"am_onyx": 0.5, "am_fenrir": 0.5}, speed=0.86, pitch=-7.0, formant=-5.0,
                fx="equalizer=f=120:t=q:w=1:g=2"),
}
CROWD_VOICES = [("am_adam", 0.5), ("af_alloy", 1.5), ("bm_daniel", -2.0), ("am_liam", 1.0), ("af_kore", 2.0)]
ALL_SPEAKERS = ["PINCH", "LUMI", "BEACON", "ZIP", "BRASS", "GILLY", "GULLY", "GUS"]

# words the engine gets wrong, fixed at the phoneme level
PHONEME_FIX = {"lˈɪd ɔnðə": "lˈɪd. ɔnðə", "dˈɪjə": "dˈiːjə", "kəlˈɔsiənz": "kəlˈɑːʃənz", "tˈeɪstɪk": "tˈæstɪk"}
# words fixed at the text level (caption keeps the original)
TEXT_FIX = [(r"^\.\.\.\s*", ""), (r"lack of wood a fire", "lack of wood, a fire"), (r"and hid under", "and hid, under"), (r"\.\.\.$", ","), (r"\.\.\.", ","),
            (r"\bNnnnothing\b", "Nuh-nothing"), (r"\bOoooh\b", "Ooh"),
            (r"\brunnin'", "runnin"), (r"\bSalt-tastic\b", "Salt tastic")]


# ---------------------------------------------------------------- script parsing
LINE_RE = re.compile(r"^([A-Z_]+) \(([^)]*)\): (.+)$")


def parse(path=os.path.join(HERE, "ep01.script")):
    """Return the script as a list of events in order."""
    events, scene = [], None
    for n, raw in enumerate(open(path, encoding="utf-8"), 1):
        line = raw.rstrip("\n")
        if not line.strip() or line.startswith(";") or line.startswith(">"):
            continue
        if line.startswith("# "):
            sid, title = line[2:].split(" ", 1)
            scene = sid
            events.append(dict(kind="scene", id=sid, title=title, src=n))
            continue
        if line.startswith("@"):
            parts = line[1:].split()
            kind, args = parts[0], parts[1:]
            ev = dict(kind=kind, scene=scene, src=n)
            if kind == "pause":
                ev["dur"] = float(args[0])
            elif kind in ("sfx", "music"):
                ev["name"] = args[0]
                ev["arg"] = float(args[1]) if len(args) > 1 else None
            elif kind in ("shot", "card"):
                ev["name"] = args[0]
            else:
                raise SystemExit(f"line {n}: unknown directive @{kind}")
            events.append(ev)
            continue
        m = LINE_RE.match(line)
        if not m:
            raise SystemExit(f"line {n}: cannot parse: {line}")
        speaker, tags, text = m.groups()
        events.append(dict(kind="line", scene=scene, src=n, speaker=speaker,
                           tags=[t.strip() for t in tags.split(",")], text=text))
    return events


def caption_text(text):
    """What appears on screen: pauses and emphasis marks removed."""
    t = re.sub(r"\s*\{[\d.]+\}\s*", " ", text)
    t = t.replace("*", "")
    return re.sub(r"\s+", " ", t).strip()


def segments(text):
    """Split a line at long pauses. Short pauses (< 0.35 s) are left to punctuation."""
    out, pos = [], 0
    for m in re.finditer(r"\{([\d.]+)\}", text):
        dur = float(m.group(1))
        if dur >= 0.35:
            out.append((text[pos:m.start()], dur))
            pos = m.end()
    out.append((text[pos:], 0.0))
    segs = []
    for chunk, dur in out:
        chunk = re.sub(r"\s*\{[\d.]+\}\s*", " ", chunk).replace("*", "").strip()
        if chunk:
            segs.append((chunk, dur))
        elif segs:
            segs[-1] = (segs[-1][0], segs[-1][1] + dur)
    return segs


# ---------------------------------------------------------------- synthesis
_K = None


def kokoro():
    global _K
    if _K is None:
        from kokoro_onnx import Kokoro
        _K = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))
    return _K


def style(blend):
    k = kokoro()
    return sum(k.get_voice_style(v) * w for v, w in blend.items())


def tts(text, blend, speed, lang="en-us"):
    k = kokoro()
    text = text.strip()
    for a, b in TEXT_FIX:
        text = re.sub(a, b, text)
    lang = "en-gb" if all(v.startswith("b") for v in blend) else lang
    ph = k.tokenizer.phonemize(text, lang)
    for a, b in PHONEME_FIX.items():
        ph = ph.replace(a, b)
    audio, sr = k.create(ph, voice=style(blend), speed=speed, lang=lang, is_phonemes=True)
    return np.asarray(audio, dtype=np.float32), sr


def trim(a, sr, thresh=0.01, pad=0.03):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a[:0]
    s = max(0, idx[0] - int(pad * sr))
    e = min(len(a), idx[-1] + int(pad * sr))
    return a[s:e]


def ffmpeg_fx(a, sr_in, filters):
    """Run audio through an ffmpeg filter chain; return float32 at SR."""
    with tempfile.TemporaryDirectory() as td:
        i, o = os.path.join(td, "i.wav"), os.path.join(td, "o.wav")
        sf.write(i, a, sr_in, subtype="FLOAT")
        chain = ",".join(f for f in filters if f) or "anull"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", chain, "-ar", str(SR), "-ac", "1", o],
                       check=True)
        b, _ = sf.read(o, dtype="float32")
    return b


def delivery(tags):
    """Delivery tags -> (speed factor, gain dB, extra filters)."""
    t = " ".join(tags)
    speed, gain, fx = 1.0, 0.0, []
    if any(w in t for w in ("fast", "blurting", "tumbling", "brisk", "frantic", "breathless", "panicking", "instant")):
        speed *= 1.07
    if any(w in t for w in ("slow", "every word costs", "very small", "barely", "grave")):
        speed *= 0.9
    if any(w in t for w in ("quiet", "small", "hushed", "barely", "whisper", "soft")):
        gain -= 3.0
    if "whisper" in t or "barely" in t:
        gain -= 2.0
        fx.append("highpass=f=200,equalizer=f=5000:t=q:w=1:g=3")
    if any(w in t for w in ("shout", "loud", "booming", "big")):
        gain += 2.0
    if "off" in tags or t.startswith("off"):
        fx.append("lowpass=f=3800,aecho=0.7:0.6:30|70:0.25|0.15")
        gain -= 2.0
    if "far" in t:
        fx.append("lowpass=f=3000,aecho=0.6:0.5:120|260:0.3|0.18")
        gain -= 3.0
    return speed, gain, fx


def render_voice(speaker, text, tags):
    c = CAST[speaker]
    spd, gain, extra = delivery(tags)
    parts = []
    for chunk, pause in segments(text):
        a, sr = tts(chunk, c["blend"], c["speed"] * spd)
        a = trim(a, sr)
        parts.append(a)
        if pause:
            parts.append(np.zeros(int(max(0.0, pause - 0.08) * sr), np.float32))
    a = np.concatenate(parts) if parts else np.zeros(1, np.float32)
    filters = pitch_filters(c["pitch"], c["formant"])
    filters += ["highpass=f=70", c.get("fx", ""), *extra,
                "acompressor=threshold=0.125:ratio=3:attack=8:release=120:makeup=1.5"]
    b = ffmpeg_fx(a, sr, filters)
    if "fading" in " ".join(tags):  # walking away: still clear, just further off
        env = np.interp(np.arange(len(b)) / SR, [0, 1.0, len(b) / SR], [1.0, 1.0, 0.4])
        b = (b * env).astype(np.float32)
    return normalise(b, gain)


def pitch_filters(pitch, formant):
    """Move the voice by `pitch` semitones and its formants (body size) by `formant` semitones."""
    f = []
    if abs(formant) > 0.01:
        f.append(f"rubberband=pitch={2 ** (formant / 12):.5f}:formant=shifted:pitchq=quality")
    rest = pitch - formant
    if abs(rest) > 0.01:
        f.append(f"rubberband=pitch={2 ** (rest / 12):.5f}:formant=preserved:pitchq=quality")
    return f


def normalise(b, gain_db=0.0, target_rms_db=-20.0):
    voiced = b[np.abs(b) > 0.02]
    rms = np.sqrt(np.mean(voiced ** 2)) if len(voiced) else 1e-4
    g = 10 ** ((target_rms_db + gain_db) / 20.0) / max(rms, 1e-4)
    b = b * g
    peak = np.max(np.abs(b)) if len(b) else 1
    if peak > 0.95:
        b *= 0.95 / peak
    return b.astype(np.float32)


def crowd_takes(text, tags):
    """Townsfolk voices for one phrase: the first is the clear lead."""
    spd, _, _ = delivery(tags)
    takes = []
    for k, (v, semis) in enumerate(CROWD_VOICES):
        a, sr = tts(text, {v: 1.0}, 1.05 * spd)
        b = ffmpeg_fx(trim(a, sr), sr, [f"rubberband=pitch={2 ** (semis / 12):.5f}", "highpass=f=90"])
        takes.append(normalise(b))
    return takes


def render_crowd(text, tags):
    return render_group([], text, tags, crowd=True)


def stack(mixes, gain, room=False):
    n = max(len(m) for m in mixes)
    out = np.zeros(n, np.float32)
    for m in mixes:
        out[:len(m)] += m / np.sqrt(len(mixes))
    if room:
        out = ffmpeg_fx(out, SR, ["aecho=0.85:0.6:35|70:0.18|0.1"])
    return normalise(out, gain + 1.0)


def fit_length(b, n):
    """Time-stretch b to exactly n samples (keeps pitch)."""
    if abs(len(b) - n) < SR * 0.02:
        return np.pad(b, (0, max(0, n - len(b))))[:n]
    r = len(b) / n
    c = ffmpeg_fx(b, SR, [f"rubberband=tempo={r:.5f}"])
    return np.pad(c, (0, max(0, n - len(c))))[:n]


def render_group(speakers, text, tags, crowd=False):
    """Several voices saying the same words together, phrase by phrase, in sync.
    The first two named speakers (or the crowd lead) carry the words; the rest sit behind."""
    phrases = []
    spd, gain, _ = delivery(tags)
    for chunk, pause in segments(text):
        takes = [(render_voice(s, chunk, tags), (1.0, 0.7)[i] if i < 2 else 0.28) for i, s in enumerate(speakers)]
        if crowd:
            cw = 0.22 if speakers else 1.0
            takes += [(t, cw if k == 0 else cw * 0.35) for k, t in enumerate(crowd_takes(chunk, tags))]
        n = len(takes[0][0])
        rng = np.random.default_rng(len(chunk))
        mix = []
        for i, (t, w) in enumerate(takes):
            t = fit_length(t, n) * w
            off = 0 if i == 0 else int(rng.uniform(0, 0.018) * SR)
            mix.append(np.concatenate([np.zeros(off, np.float32), t]))
        phrases.append(stack(mix, gain, room=crowd))
        if pause:
            phrases.append(np.zeros(int(pause * SR), np.float32))
    return np.concatenate(phrases)


def line_key(ev):
    text = ev["text"]
    fixes = [f for f in TEXT_FIX if re.search(f[0], text)]
    ph = kokoro().tokenizer.phonemize(caption_text(text), "en-us")
    pfix = [f for f in PHONEME_FIX.items() if f[0] in ph]
    cast = CAST.get(ev["speaker"]) if ev["speaker"] in CAST else [CAST[s] for s in ALL_SPEAKERS]
    blob = json.dumps([ev["speaker"], text, ev["tags"], cast,
                       CROWD_VOICES if ev["speaker"] in ("CROWD", "ALL") else None, fixes, pfix, 5],
                      sort_keys=True, default=str)
    return hashlib.sha1(blob.encode()).hexdigest()[:16]


def render_line(ev):
    sp, text, tags = ev["speaker"], ev["text"], ev["tags"]
    if sp == "CROWD":
        return render_crowd(text, tags)
    if sp == "ALL":
        return render_group(ALL_SPEAKERS, text, tags, crowd=True)
    if sp == "PINCH_LUMI":
        return render_group(["PINCH", "LUMI"], text, tags)
    return render_voice(sp, text, tags)


def main():
    os.makedirs(VOICE_DIR, exist_ok=True)
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    force = "--force" in sys.argv
    events = parse()
    lines = []
    for i, ev in enumerate(e for e in events if e["kind"] == "line"):
        key = line_key(ev)
        path = os.path.join(VOICE_DIR, key + ".wav")
        if (not os.path.exists(path) or force) and (only is None or ev["speaker"] == only):
            b = render_line(ev)
            sf.write(path, b, SR, subtype="PCM_16")
            print(f"rendered {ev['speaker']:<10} {len(b) / SR:5.2f}s  {caption_text(ev['text'])[:60]}", flush=True)
        if os.path.exists(path):
            info = sf.info(path)
            lines.append(dict(id=f"L{i + 1:03d}", src=ev["src"], scene=ev["scene"], speaker=ev["speaker"],
                              tags=ev["tags"], text=ev["text"], caption=caption_text(ev["text"]),
                              wav=os.path.relpath(path, HERE), dur=info.frames / info.samplerate))
    json.dump(lines, open(os.path.join(BUILD, "lines.json"), "w"), indent=1, ensure_ascii=False)
    print(f"{len(lines)} lines, {sum(l['dur'] for l in lines):.1f} s of speech")


if __name__ == "__main__":
    main()
