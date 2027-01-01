"""Generate every spoken line of an episode with neural TTS voices.

Usage: python3 tts.py ep001
Writes build/<ep>/vo/<beat>[_<who>].wav (48 kHz mono, trimmed) and vo/index.json.
Cached by content hash, so re-runs only synthesize changed lines.
"""
import asyncio, hashlib, importlib.util, json, os, random, re, subprocess, sys, io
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

# The series voices, one source of truth for every episode (an episode's beats.py CAST still lists its guests).
# Chosen by ear-proxy: each voice's UTMOS naturalness on real lines (see tools/voicemos.py). Sammy moved from
# en-US-AnaNeural (robotic on many lines, MOS ~3.0) to en-CA-ClaraNeural lifted 16 Hz (MOS ~4.2, still a young voice).
SERIES_CAST = {
    "SAMMY": ("en-CA-ClaraNeural", 4, 16),           # was en-US-AnaNeural 0/0 (MOS 3.4 -> 4.3 on Episode 1's lines)
    "BENNY": ("en-US-GuyNeural", -4, 12),            # was en-US-BrianNeural -12/+14 (3.8 -> 4.3), still a young, excitable voice
    "OWL": ("en-US-AvaMultilingualNeural", -4, -4),  # was en-GB-HollieNeural -4/-4 (3.7 -> 4.2), a warm teacher
    "TURNIP": ("en-IE-EmilyNeural", -2, 0),          # was -6/-6: the same Irish voice without the pitch drop (3.75 -> 3.9)
}
# how far one line (or an in-line change) may push a voice away from its base before it starts to sound synthetic
LINE_RATE = 10      # +-% per line
LINE_PITCH = 4      # +-Hz per line
INLINE_RATE = 8     # in-line {r:..} changes up to this are folded into the surrounding sentence...
INLINE_PITCH = 6    # ...and so are {p:..} changes up to this; bigger ones (a put-on voice) keep their own piece
TOTAL_PITCH = 8     # no piece ends up more than this from the voice's base pitch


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


async def synth_words(text, voice, rate, pitch, cache_dir, sem):
    """One whole utterance plus its word timings [(start s, dur s, word)], cached like synth() (untrimmed)."""
    key = hashlib.sha1(f"{voice}|{rate}|{pitch}|{text}|wb".encode()).hexdigest()[:16]
    path, jpath = os.path.join(cache_dir, key + ".mp3"), os.path.join(cache_dir, key + ".words.json")
    if not (os.path.exists(path) and os.path.exists(jpath)):
        async with sem:
            for attempt in range(14):
                try:
                    c = edge_tts.Communicate(text, voice, rate=fmt_rate(rate), pitch=fmt_pitch(pitch), boundary="WordBoundary")
                    buf, words = io.BytesIO(), []
                    async for chunk in c.stream():
                        if chunk["type"] == "audio":
                            buf.write(chunk["data"])
                        elif chunk["type"] == "WordBoundary":
                            words.append((chunk["offset"] / 1e7, chunk["duration"] / 1e7, chunk["text"]))
                    if buf.tell() == 0:
                        raise RuntimeError("empty audio")
                    with open(path, "wb") as f:
                        f.write(buf.getvalue())
                    with open(jpath, "w") as f:
                        json.dump(words, f)
                    break
                except Exception:   # network hiccup or the service's rate limit (several episodes at once): back off
                    if attempt == 13:
                        raise
                    await asyncio.sleep(min(90, 2 ** attempt) * (1 + .5 * random.random()))
    with open(path, "rb") as f:
        x = decode_mp3(f.read())
    with open(jpath) as f:
        return x, json.load(f)


MARK = "\ue000"   # stands in for a {beat} while the text is cleaned


def plan_line(say, rate, pitch, base_rate, base_pitch):
    """Split a line's markup into as FEW utterances as possible, so each sentence keeps its natural melody.
    -> [('utt', text, rate, pitch, gain_db, [(char_pos, pause_s)]) | ('sil', s)]
    {beat} pauses become cut-in pauses inside an utterance; small in-line {r p} changes are folded in; only a big
    one (a put-on voice) or a level change {v} starts a new utterance."""
    pieces, cur, buf = [], (0, 0, 0), ""

    def flush():
        nonlocal buf
        raw = re.sub(r"\s+", " ", buf).strip()
        buf = ""
        if not raw:
            return
        # pauses at the very start or end of a piece are plain silence between pieces
        lead = re.match(r"^((?:%s\s*)+)" % MARK, raw)
        if lead:
            pieces.append(("sil", sum(beats_at[:lead.group(1).count(MARK)])))
            del beats_at[:lead.group(1).count(MARK)]
            raw = raw[lead.end():]
        tail_n = len(re.search(r"((?:\s*%s)*)$" % MARK, raw).group(1).replace(" ", "")) if raw else 0
        tail = beats_at[len(beats_at) - tail_n:] if tail_n else []
        if tail_n:
            del beats_at[len(beats_at) - tail_n:]
            raw = re.sub(r"(\s*%s)+$" % MARK, "", raw)
        if raw.replace(MARK, "").strip():
            txt = re.sub(r"\s+([,.!?;:])", r"\1", clean(raw))
            pauses = []
            while MARK in txt:
                i = txt.index(MARK)
                pauses.append((len(txt[:i].rstrip()), beats_at.pop(0)))
                txt = (txt[:i].rstrip() + " " + txt[i + 1:].lstrip()).strip()
            dr, dp, dv = cur
            r = max(base_rate - 14, min(base_rate + 14, rate + dr))
            p = max(base_pitch - TOTAL_PITCH, min(base_pitch + TOTAL_PITCH, pitch + dp))
            pieces.append(("utt", re.sub(r"\s+", " ", txt), int(r), int(p), dv, pauses))
        if tail:
            pieces.append(("sil", sum(tail)))

    beats_at = []
    pos = 0
    for m in TOKEN_RE.finditer(say):
        buf += say[pos:m.start()]
        pos = m.end()
        if m.group(0).startswith("{beat"):
            buf += " " + MARK + " "
            beats_at.append(float(m.group(1) or 0.6))
            continue
        if m.group(2):
            d = dict(r=0, p=0, v=0)
            for k, val in re.findall(r"([rpv]):([+-]?[\d.]+)", m.group(2)):
                d[k] = float(val)
            new = (d["r"], d["p"], d["v"]) if (abs(d["r"]) > INLINE_RATE or abs(d["p"]) > INLINE_PITCH or d["v"]) else (0, 0, 0)
        else:
            new = (0, 0, 0)
        if new != cur:
            flush()
            cur = new
    buf += say[pos:]
    flush()
    return pieces


def cut_in_pauses(x, words, text, pauses):
    """Insert silence at word boundaries of one synthesized utterance: at the quietest point between the word before
    the pause and the word after it, topping the natural gap up to the pause the script asks for (+ 60 ms, matching
    the old trimmed-piece timing), with 6 ms fades either side of the cut."""
    if not pauses or not words:
        return x
    spans, cur = [], 0
    low = text.lower()
    for (o, d, w) in words:
        i = low.find(w.lower(), cur)
        if i < 0:
            i = cur
        spans.append((i, i + len(w), o, d))
        cur = i + len(w)
    cuts = []
    win, fade = int(.01 * SR), int(.006 * SR)
    for cp, sec in pauses:
        ks = [j for j, sp in enumerate(spans) if sp[1] <= cp]
        if not ks or ks[-1] + 1 >= len(spans):
            continue
        k = ks[-1]
        a = int((spans[k][2] + spans[k][3]) * SR)
        b = max(a + 1, int(spans[k + 1][2] * SR))
        lo, hi = max(0, a - int(.03 * SR)), min(len(x), b + int(.03 * SR))
        seg = x[lo:hi]
        if sec <= .15 and (b - a) / SR < .04:
            continue        # a micro-pause between words that run together: cutting into the voicing sounds worse than none
        c = lo + int(np.argmin(np.convolve(seg ** 2, np.ones(win) / win, "same"))) if len(seg) > 2 * win else (a + b) // 2
        add = max(0.0, sec + .06 - (b - a) / SR)
        cuts.append((c, add))
    parts, last = [], 0
    for c, add in sorted(cuts):
        left = x[last:c].copy()
        if len(left) > fade:
            left[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        parts += [left, np.zeros(int(add * SR), np.float32)]
        last = c
    right = x[last:].copy()
    if len(right) > fade and cuts:
        right[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
    parts.append(right)
    # a fade is only needed where the cut fell inside sound; in silence it is inaudible either way
    return np.concatenate(parts)


async def render_line(beat, who, cast, cache_dir, sem):
    voice, br, bp = cast[who]
    rate = br + max(-LINE_RATE, min(LINE_RATE, beat.get("r", 0)))
    pitch = bp + max(-LINE_PITCH, min(LINE_PITCH, beat.get("p", 0)))
    parts = []
    for pc in plan_line(beat.get("say", beat["text"]), rate, pitch, br, bp):
        if pc[0] == "sil":
            parts.append(np.zeros(int(pc[1] * SR), dtype=np.float32))
            continue
        _, txt, r, p, dv, pauses = pc
        x, words = await synth_words(txt, voice, r, p, cache_dir, sem)
        x = trim(cut_in_pauses(x, words, txt, pauses))
        parts.append(x * np.float32(10 ** (dv / 20)) if dv else x)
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


# ───────────── the series voice engine: Qwen3-TTS voice cloning, run locally ─────────────
# Every character speaks from one designed reference take (voices/<WHO>.wav + voices/cast.json), so a voice stays the
# same person in every episode while each line gets its own natural reading. The neural edge voices above remain as a
# fallback (LO_TTS=edge) and for any character without a designed voice yet.
ENGINE = os.environ.get("LO_TTS", "qwen")
QWEN_PY = os.environ.get("LO_QWEN_PY", "/home/user/venv-qwen/bin/python")
QWEN_MODEL = os.environ.get("LO_QWEN_MODEL", "/home/user/tts-models/Qwen3-TTS-12Hz-1.7B-Base")
VOICE_DIR = os.path.join(ROOT, "voices")
QSR = 24000
SPLIT_BEAT = 0.3        # a {beat} this long or longer is a real pause (separate utterances); shorter ones are left to
                        # the voice, which phrases from punctuation far more naturally than a cut-in silence
TAKES = 3               # takes per utterance at most; the first that Whisper hears as the script is kept
GOOD = 0.85             # word-match ratio that passes at once


def voice_cast():
    with open(os.path.join(VOICE_DIR, "cast.json")) as f:
        return json.load(f)


def voice_of(who, cast):
    v = cast.get(who)
    while v and "same_as" in v:
        v = cast.get(v["same_as"])
    return v


# words the cloned voices say better respelled (whole words, case-sensitive); captions keep the script's spelling
PRON = {"Bea": "Bee", "Bea's": "Bee's"}


def qplan(say):
    """A line's markup -> [('utt', text, gain_db) | ('sil', s)]: one utterance per stretch between real pauses."""
    out, buf, gain = [], [], 0.0
    for w, r in PRON.items():
        say = re.sub(r"\b%s\b" % re.escape(w), r, say)

    def flush():
        if buf:
            t = re.sub(r"\s+([,.!?;:])", r"\1", re.sub(r"\s+", " ", " ".join(buf))).strip()
            if re.search(r"[A-Za-z0-9]", t):
                out.append(("utt", t, gain))
            buf.clear()

    for seg in segments(say):
        if seg[0] == "sil":
            if seg[1] >= SPLIT_BEAT:
                flush()
                out.append(("sil", seg[1]))
            continue
        _, txt, _r, _p, v = seg
        if v != gain and buf:
            flush()
        gain = v
        buf.append(txt)
    flush()
    return out


_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def _say_num(n):
    """Whole numbers as words, the way the scripts write them (years as two pairs: 1880 -> eighteen eighty)."""
    if n < 20:
        return _ONES[n]
    if n < 100:
        return _TENS[n // 10] + ("" if n % 10 == 0 else " " + _ONES[n % 10])
    if 1100 <= n < 2000 and n % 100:
        return _say_num(n // 100) + " " + _say_num(n % 100)
    if n < 1000:
        return _ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + _say_num(n % 100))
    if n < 1000000:
        return _say_num(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + _say_num(n % 1000))
    return str(n)


_ALIKE = {"mr": "mister", "mrs": "missus", "dr": "doctor", "st": "saint", "whos": "whose", "ok": "okay", "gonna": "going to"}


def _norm(s):
    """Words for the take check: numbers spelled out, common abbreviations and sound-alikes merged, punctuation gone."""
    s = re.sub(r"(\d),(\d)", r"\1\2", s.lower().replace("-", " "))
    s = re.sub(r"\d+", lambda m: " " + _say_num(int(m.group(0))) + " ", s)
    words = re.sub(r"[^a-z0-9 ]", "", s).split()
    out = []
    for w in words:
        w = re.sub(r"(.)\1+", r"\1", w)                  # sooo / whooooo's -> so / whos (applied to both sides)
        out += _ALIKE.get(w, w).split()
    return out


def qkey(v, text):
    with open(os.path.join(VOICE_DIR, v["ref"]), "rb") as f:
        h = hashlib.sha1(f.read()).hexdigest()[:10]
    return hashlib.sha1(f"{os.path.basename(QWEN_MODEL)}|{h}|{v['text']}|{text}".encode()).hexdigest()[:16]


def run_worker(items, cache_dir):
    if not items:
        return
    job = os.path.join(cache_dir, f"job_{os.getpid()}.json")
    with open(job, "w") as f:
        json.dump(dict(model=QWEN_MODEL, batch=int(os.environ.get("QTTS_BATCH", "16")), items=items), f)
    subprocess.run([QWEN_PY, os.path.join(HERE, "qtts_worker.py"), job], check=True)
    os.remove(job)


def qc_take(asr, path, text):
    """Whisper's word match for a raw take, and where its speech starts and ends (s)."""
    import difflib
    from scipy.signal import resample_poly
    x, sr = sf.read(path, dtype="float32")
    segs, _ = asr.transcribe(resample_poly(x, 2, 3).astype(np.float32), beam_size=3, language="en", word_timestamps=True)
    words = [w for sg in segs for w in (sg.words or [])]
    heard = " ".join(w.word.strip() for w in words)
    sim = difflib.SequenceMatcher(None, _norm(text), _norm(heard)).ratio()
    a, b = (max(0.0, words[0].start - .15), words[-1].end + .35) if words else (0.0, len(x) / sr)
    return dict(sim=round(sim, 3), a=round(a, 3), b=round(b, 3), heard=heard, dur=round(len(x) / sr, 3))


def take_audio(path, meta):
    from scipy.signal import resample_poly
    x, sr = sf.read(path, dtype="float32")
    x = x[int(meta["a"] * sr): int(min(meta["b"], meta["dur"]) * sr)]
    x = trim(resample_poly(x, SR // 1000, sr // 1000).astype(np.float32))
    f = min(len(x) // 4, int(.008 * SR))
    if f > 1:
        x[:f] *= np.linspace(0, 1, f, dtype=np.float32)
        x[-f:] *= np.linspace(1, 0, f, dtype=np.float32)
    return x


def q_synthesize(utts, cache_dir):
    """utts: {key: (who, text, voice)} -> {key: (48 kHz clip, meta)}; makes up to TAKES takes, keeps the best."""
    from faster_whisper import WhisperModel
    meta = {}
    for k in utts:
        mp = os.path.join(cache_dir, k + ".json")
        if os.path.exists(mp):
            with open(mp) as f:
                meta[k] = json.load(f)
    asr = None
    for take in range(1, TAKES + 1):
        todo = [k for k in utts if k not in meta or (meta[k]["sim"] < GOOD and meta[k]["takes"] < take and take <= TAKES)]
        todo = [k for k in todo if meta.get(k, {}).get("takes", 0) == take - 1]
        if not todo:
            continue
        gen = [k for k in todo if not os.path.exists(os.path.join(cache_dir, f"{k}_t{take}.wav"))]   # an interrupted run's takes are kept
        print(f"[tts] take {take}: {len(todo)} utterances ({len(todo) - len(gen)} already made)", flush=True)
        run_worker([dict(text=utts[k][1], ref_wav=os.path.join(VOICE_DIR, utts[k][2]["ref"]), ref_text=utts[k][2]["text"],
                         seed=take, out=os.path.join(cache_dir, f"{k}_t{take}.wav")) for k in gen], cache_dir)
        asr = asr or WhisperModel("base.en", device="cpu", compute_type="int8")
        for k in todo:
            q = qc_take(asr, os.path.join(cache_dir, f"{k}_t{take}.wav"), utts[k][1])
            q.update(take=take)
            best = meta.get(k)
            if best is None or q["sim"] > best["sim"] + .02:
                best = q
            best["takes"] = take
            meta[k] = best
            with open(os.path.join(cache_dir, k + ".json"), "w") as f:
                json.dump(best, f)
    return {k: (take_audio(os.path.join(cache_dir, f"{k}_t{meta[k]['take']}.wav"), meta[k]), meta[k]) for k in utts}


async def q_main(ep, m):
    cast = voice_cast()
    out_dir = os.path.join(ROOT, "build", ep, "vo")
    cache_dir = os.path.join(ROOT, "build", "qtts_cache")
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(cache_dir, exist_ok=True)
    plans, utts, edge_jobs = [], {}, []
    for b in m.BEATS:
        if b["kind"] != "line":
            continue
        whos = m.ALL if b["who"] == "ALL" else b["who"].split("+")
        for who in whos:
            v = voice_of(who, cast)
            if v is None:
                print(f"[tts] WARNING: no designed voice for {who}; using its edge voice {m.CAST[who][0]}", flush=True)
                edge_jobs.append((b, who))
                plans.append((b, who, None))
                continue
            pieces = []
            for pc in qplan(b.get("say", b["text"])):
                if pc[0] == "utt":
                    k = qkey(v, pc[1])
                    utts[k] = (who, pc[1], v)
                    pieces.append(("utt", k, pc[2]))
                else:
                    pieces.append(pc)
            plans.append((b, who, pieces))
    clips = q_synthesize(utts, cache_dir)
    edge = {}
    if edge_jobs:
        sem = asyncio.Semaphore(3)
        res = await asyncio.gather(*(render_line(b, w, m.CAST, os.path.join(ROOT, "build", "tts_cache"), sem) for b, w in edge_jobs))
        edge = {(b["id"], w): x for (b, w), x in zip(edge_jobs, res)}
    count = {}
    for b, who, _ in plans:
        count[b["id"]] = count.get(b["id"], 0) + 1
    index, low = {}, []
    for b, who, pieces in plans:
        if pieces is None:
            x = edge[(b["id"], who)]
        else:
            parts = []
            for pc in pieces:
                if pc[0] == "sil":
                    parts.append(np.zeros(int(pc[1] * SR), np.float32))
                else:
                    y, q = clips[pc[1]]
                    parts.append(y * np.float32(10 ** (pc[2] / 20)) if pc[2] else y)
                    if q["sim"] < GOOD:
                        low.append((q["sim"], b["id"], who, utts[pc[1]][1], q["heard"]))
            x = np.concatenate(parts) if parts else np.zeros(1, np.float32)
        name = b["id"] if count[b["id"]] == 1 else f"{b['id']}_{who}"
        sf.write(os.path.join(out_dir, name + ".wav"), x, SR, subtype="FLOAT")
        index.setdefault(b["id"], []).append(dict(who=who, file=name + ".wav", dur=round(len(x) / SR, 3), env=envelope(x)))
    with open(os.path.join(out_dir, "index.json"), "w") as f:
        json.dump(index, f)
    total = sum(max(v["dur"] for v in vs) for vs in index.values())
    print(f"{sum(len(v) for v in index.values())} clips for {len(index)} lines; {total:.1f}s of speech")
    for sim, bid, who, text, heard in sorted(low)[:20]:
        print(f"  check {bid} {who} ({sim:.2f}): {text!r} heard {heard!r}")


async def main(ep):
    m = load_beats(ep)
    m.CAST.update({k: v for k, v in SERIES_CAST.items() if k in m.CAST})
    if ENGINE == "qwen":
        return await q_main(ep, m)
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
