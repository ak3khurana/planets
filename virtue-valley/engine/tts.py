"""Character voices: Kokoro-82M neural TTS (Apache-2.0, runs offline on the CPU),
cast per character, shaped with a light cartoon pitch/formant lift, emotion-aware
pacing and a studio voice chain. Cached on disk. Returns audio at 48 kHz with
per-word timings and a mouth-openness envelope for lip-sync."""
import hashlib
import json
import os
import re
import urllib.request

import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CACHE = os.path.join(ROOT, "build", "tts_k")
MODELS = os.path.join(ROOT, "build", "models")
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SR = 48000
KSR = 24000
VERSION = "k3"

# voice blend, speed, pitch (semitones, formants move with it), presence boost dB
# v2 cast (client feedback: the cartoon pitch-shift sounded weird). Natural voices first:
# no tape-style formant shift beyond +1 semitone, pitch lift at most ~2.5 semitones with formants
# preserved, so the children sound young and bright but still like real voices.
VOICES = {
    "NARRATOR": dict(voice="af_heart", speed=1.02, semis=0.0, formant=0.0, air=1.5),
    "HOST": dict(voice="af_heart:0.55,bf_emma:0.45", speed=1.0, semis=-0.5, formant=-0.5, air=1.0),
    # British voices are phonemized as British English: with US phonemes their "pot" sounds like "part"
    "bo": dict(voice="bm_george:0.8,bm_fable:0.2", speed=0.92, semis=-1.0, formant=-0.5, air=0.8, lang="en-gb"),
    "clover": dict(voice="bf_emma", speed=1.0, semis=0.5, formant=0.3, air=1.5, lang="en-gb"),
    "applewood": dict(voice="af_kore:0.6,bf_isabella:0.4", speed=0.92, semis=-1.0, formant=-0.5, air=1.0),
    "gigi": dict(voice="af_bella:0.6,af_sky:0.4", speed=1.03, semis=2.0, formant=0.6, air=1.8),
    "shelly": dict(voice="af_nicole:0.55,af_sky:0.45", speed=0.98, semis=2.2, formant=0.8, air=1.8),
    "ruby": dict(voice="af_aoede:0.7,af_kore:0.3", speed=1.03, semis=1.6, formant=0.5, air=1.8),
    "benny": dict(voice="am_puck:0.55,af_sky:0.45", speed=1.0, semis=2.2, formant=0.8, air=1.5),
    "cody": dict(voice="am_liam:0.5,af_sky:0.5", speed=1.08, semis=2.5, formant=1.0, air=1.5),
    "brij": dict(voice="hm_psi:0.45,am_michael:0.2,af_sky:0.35", speed=1.0, semis=2.2, formant=0.8, air=1.5),
    # five-season characters (quick-preview voices; the real cast is VOICES_V4)
    "pip": dict(voice="af_bella:0.6,af_sky:0.4", speed=1.0, semis=3.0, formant=1.2, air=1.8),
    "olive": dict(voice="af_kore", speed=0.95, semis=-0.5, formant=-0.3, air=1.0),
}

VOICES_V1 = {
    "NARRATOR": dict(voice="af_heart", speed=1.02, semis=0.0, formant=0.0, air=1.5),
    "HOST": dict(voice="af_heart:0.55,bf_emma:0.45", speed=1.0, semis=-0.5, formant=-0.5, air=1.0),
    "bo": dict(voice="bm_george:0.75,am_fenrir:0.25", speed=0.9, semis=-2.0, formant=-2.0, air=0.5),
    "clover": dict(voice="bf_emma", speed=1.0, semis=0.5, formant=0.5, air=1.5),
    "applewood": dict(voice="af_kore:0.6,bf_isabella:0.4", speed=0.9, semis=-1.5, formant=-1.5, air=1.0),
    "gigi": dict(voice="af_bella:0.7,af_sky:0.3", speed=1.07, semis=4.0, formant=3.0, air=2.0),
    "shelly": dict(voice="af_nicole:0.6,af_sky:0.4", speed=1.0, semis=5.0, formant=3.5, air=2.0),
    "ruby": dict(voice="af_aoede:0.7,af_bella:0.3", speed=1.05, semis=3.5, formant=2.5, air=2.0),
    "benny": dict(voice="am_puck:0.45,af_bella:0.55", speed=1.03, semis=4.5, formant=3.0, air=1.5),
    "cody": dict(voice="am_fenrir:0.45,af_sky:0.55", speed=1.12, semis=6.0, formant=3.5, air=1.5),
    "brij": dict(voice="am_michael:0.3,hm_psi:0.35,af_sky:0.35", speed=1.02, semis=5.5, formant=3.0, air=1.5),
}

# speed multiplier, pitch delta (semitones), gain dB
EMO = {
    "excited": (1.07, 0.8, 1.0), "joyful": (1.05, 0.7, 1.0), "happy": (1.02, 0.3, 0.0),
    "sad": (0.9, -0.7, -1.0), "hurt": (0.92, -0.6, -1.0), "worried": (1.02, 0.3, 0.0),
    "scared": (1.06, 0.6, 0.0), "angry": (1.04, -0.3, 1.0), "surprised": (1.04, 0.9, 1.0),
    "guilty": (0.92, -0.6, -1.5), "proud": (0.99, 0.2, 0.5), "thinking": (0.95, -0.2, 0.0),
    "sleepy": (0.85, -0.8, -2.0), "determined": (1.0, 0.0, 1.0), "embarrassed": (0.95, 0.2, -1.0),
    "loving": (0.94, -0.2, -0.5), "shy": (0.94, 0.3, -2.0), "sneaky": (0.95, -0.3, -2.0),
    "tired": (0.86, -0.7, -1.5), "joy": (1.05, 0.7, 1.0),
}
DELIVERY = {"whisper": (0.95, 0.0, -5.0), "shout": (1.05, 1.2, 3.0), "slow": (0.86, 0.0, 0.0),
            "fast": (1.14, 0.3, 0.0)}
# ENGINE 3 (from Episode 2): expressive delivery. The pitch melody of each sentence is widened
# around its own median (lively lines) or kept steady (sad, tired, guilty lines); words written
# in CAPITALS get a gentle pitch-and-loudness lift; yes/no questions end on a clear rise.
# Done with Praat's PSOLA resynthesis, so the timing (and every word timestamp) is unchanged.
EXPRESSIVE = False
RANGE = {"excited": 1.35, "joyful": 1.35, "surprised": 1.35, "happy": 1.25, "scared": 1.2, "proud": 1.2,
         "determined": 1.15, "worried": 1.12, "thinking": 1.15, "loving": 1.12, "angry": 1.15,
         "embarrassed": 1.1, "shy": 1.08, "sneaky": 1.1, "sad": 1.0, "hurt": 1.0, "guilty": 1.0,
         "tired": 0.95, "sleepy": 0.92, "neutral": 1.15, None: 1.15}
RANGE_SPEAKER = {"NARRATOR": 1.05, "HOST": 0.92, "bo": 0.95, "clover": 1.0, "applewood": 0.95}
LIVELY = {"excited", "joyful", "surprised", "scared"}
WH_WORDS = {"what", "why", "who", "whom", "where", "when", "how", "which", "whose"}

# kid-friendly pace: every voice a touch slower (never faster than before), no line faster than
# PACE_HI, and a little more air after each sentence so young listeners can keep up
PACE, PACE_LO, PACE_HI, PAUSE_ADD = 0.94, 0.8, 1.02, 0.06

_kokoro = None
_styles = {}


def _ensure_models():
    os.makedirs(MODELS, exist_ok=True)
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = os.path.join(MODELS, f)
        if not os.path.exists(p):
            print("  downloading", f)
            urllib.request.urlretrieve(MODEL_URL + f, p + ".part")
            os.replace(p + ".part", p)


def engine():
    global _kokoro
    if _kokoro is None:
        _ensure_models()
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))
    return _kokoro


def style(spec):
    if spec not in _styles:
        k = engine()
        parts = []
        for p in spec.split(","):
            name, _, w = p.partition(":")
            parts.append((k.get_voice_style(name.strip()), float(w or 1)))
        tot = sum(w for _, w in parts)
        _styles[spec] = sum(s * (w / tot) for s, w in parts).astype(np.float32)
    return _styles[spec]


def params(speaker, emotion=None, delivery=None):
    if CBX:
        return params_v4(speaker, emotion, delivery)
    v = dict(VOICES[speaker])
    sp, se, g = 1.0, 0.0, 0.0
    if emotion in EMO:
        a, b, c = EMO[emotion]
        sp, se, g = sp * a, se + b, g + c
    if delivery in DELIVERY:
        a, b, c = DELIVERY[delivery]
        sp, se, g = sp * a, se + b, g + c
    voice = v["voice"]
    if delivery == "whisper":
        voice = voice + ",af_nicole:" + ("0.8" if speaker not in ("bo", "benny", "cody", "brij") else "0.35")
    speed = v["speed"] * sp
    paced = speed * PACE
    hi = 1.05 if (EXPRESSIVE and emotion in LIVELY) else PACE_HI   # v3: a little more lift when excited
    if paced > hi:
        paced = hi
    elif paced < PACE_LO:
        paced = min(speed, PACE_LO)
    out = dict(voice=voice, speed=round(paced, 3), semis=round(v["semis"] + se, 2),
               formant=v["formant"], gain=g, air=v["air"], whisper=delivery == "whisper",
               shout=delivery == "shout", pause=PAUSE_ADD)
    if v.get("lang"):
        out["lang"] = v["lang"]
    if EXPRESSIVE and delivery != "whisper":
        out["mod"] = round(min(1.4, RANGE.get(emotion, RANGE[None]) * RANGE_SPEAKER.get(speaker, 1.05)), 3)
        out["tail"] = 2                    # phrase-final hiss fade (tame_tail) version: part of the cache key
    return out


def _key(text, p):
    # clips whose pronunciation changed since the first rule set get a new key; the rest stay cached
    sp = speakable(text)
    tag = text if sp == speakable(text, PRONOUNCE_V1) else text + "|" + sp
    return hashlib.sha1(f"{VERSION}|{json.dumps(p, sort_keys=True)}|{tag}".encode()).hexdigest()[:16]


# ------------------------------------------------------------------ text handling
SMALL_CAPS = {"I", "A", "OK", "TV"}


def speakable(text, rules=None):
    text = TAG_RX.sub(" ", text) if "TAG_RX" in globals() else text
    t = text.replace("—", ", ").replace("–", ", ").replace("…", "...")
    t = re.sub(r"\.{3,}", "...", t)
    # shouted ALL-CAPS words are read as words, not spelled out
    t = re.sub(r"\b([A-Z][A-Z'\-]+)\b", lambda m: m.group(1) if m.group(1) in SMALL_CAPS else m.group(1).lower(), t)
    if rules is None:
        import series
        rules = PRONOUNCE + (PRONOUNCE_S2 if series.ACTIVE > 1 or EXPRESSIVE else [])
    for a, b in rules:
        t = re.sub(a, b, t)
    return t


PRONOUNCE_V1 = [
    (r"\bGigi\b", "Jee-jee"), (r"\bgigi\b", "jee-jee"), (r"(?i)\bmeti-cool-ous\b", "meti-cool-us"),
    (r"(?i)\bhmm-hmm\b", "Hmm, hmm"), (r"(?i)\bmmm-hmm\b", "Mm-hmm"), (r"(?i)\bbaa+h?\b", "baah"),
]
# Checked against the Kokoro phonemizer during the Series 1 proofread.
PRONOUNCE = [
    (r"\bGigi\b", "Jee-jee"), (r"\bgigi\b", "jee-jee"), (r"(?i)\bmeti-cool-ous\b", "meh-tih-cool-us"),
    (r"(?i)\bmeti(?=\.\.\.)", "meh-tih"), (r"(?i)\bwhat-a-lous\b", "what-uh-luss"),
    (r"(?i)\bme-tic-u-lous\b", "meh-tick-yuh-luss"),
    (r"(?i)\bhmm-hmm-ha\b", "Hmm, hmm, ha"),
    (r"(?i)\bhmm-hmm\b", "Hmm, hmm"), (r"(?i)\bmmm-hmm\b", "Mm-hmm"),
    (r"(?i)\bb-a-a-ah-bother\b", "baa-aah-bother"), (r"(?i)\bb-a(?:-a)*-ah\b", "baa-aah"), (r"(?i)\bbaa+h?\b", "baah"),
    (r"\b[Mm]m{2,}\b", "Hmmm"), (r"(?i)\bslow-dy\b", "slow-dee"),
    (r"(?i)\bpf+t\b", "Pah"), (r"(?i)\bwo{2,}w\b", "wow"), (r"(?i)\broot-tastic\b", "root-tass-tick"),
    (r"(?i)\bhooray\b", "hoo-ray"), (r"\bTversky\b", "Tuh-versky"), (r"(?i)\bpleee+ase\b", "pleeeeze"),
    (r"\bAtul Gawande\b", "Uh-tool Guh-wahn-day"), (r"(?i)\bth-th-thunder\b", "thuh-thuh-thunder"),
    (r"(?i)\bc-can't\b", "kuh-can't"), (r"(?i)\by-yes\b", "yuh-yes"), (r"(?i)\bla-la-laaa\b", "lah-lah-lah"),
    (r"(?i)\bhellooo+\b", "hello-o-o"), (r"\bBaumrind", "Boumrind"), (r"(?i)\bsh+\b", "shush"),
    (r"(?i)\bsooo+\b", "so-o-o"), (r"(?i)\bslowww+\b", "slo-o-ow"), (r"(?i)\bspec-ta-cles\b", "spek-tuh-kuls"),
    (r"\bthe LORD\b", "the Lord"), (r"\bThe LORD\b", "The Lord"), (r"\bLORD\b", "Lord"),
    (r"\bMephibosheth\b", "Meh-fib-oh-sheth"), (r"\bBoaz\b", "Bo-az"),
]
# Rules added after Series 1 was rendered. They apply from Series 2 on only, so Series 1's voice
# clips (and therefore every segment timing of its finished episodes) stay exactly as they are.
PRONOUNCE_S2 = [
    (r"\bCore-rect\b", "Core rect"), (r"\bcore-rect\b", "core rect"),   # else "core-ect"
]


def sentences(text):
    """Split into speakable pieces at sentence ends and dramatic ellipses.
    Returns [(piece, pause_after_seconds)]."""
    out = []
    for m in re.finditer(r"[^.!?]+(?:\.\.\.|[.!?]+)?[\"')\]]*\s*", text):
        s = m.group(0).strip()
        if not s:
            continue
        if s.endswith("..."):
            pause = 0.42
        elif s.endswith("?"):
            pause = 0.24
        elif s.endswith("!"):
            pause = 0.18
        else:
            pause = 0.2
        out.append([s, pause])
    if out:
        out[-1][1] = 0.0
    return out or [[text, 0.0]]


_ph_cache = {}


def phon_len(word):
    w = re.sub(r"[^\w']", "", word)
    if not w:
        return 0
    if w not in _ph_cache:
        try:
            ph = engine().tokenizer.phonemize(speakable(w), "en-us")
            _ph_cache[w] = max(1, len(re.sub(r"[ˈˌː\s]", "", ph)))
        except Exception:
            _ph_cache[w] = max(1, len(w))
    return _ph_cache[w]


def _silences(a, sr, min_len=0.07):
    hop = int(0.01 * sr)
    n = len(a) // hop
    if n < 3:
        return []
    rms = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, axis=1))
    thr = max(rms.max() * 0.06, 1e-4)
    quiet = rms < thr
    runs, s = [], None
    for i, q in enumerate(quiet):
        if q and s is None:
            s = i
        elif not q and s is not None:
            if (i - s) * 0.01 >= min_len and s > 0:
                runs.append((s * 0.01, i * 0.01))
            s = None
    return runs


def align(words, audio, sr):
    """Word timings for one synthesized piece: phoneme-weighted, snapped to the pauses
    that follow commas and dashes."""
    dur = len(audio) / sr
    if not words:
        return []
    breaks = [i for i, w in enumerate(words[:-1]) if re.search(r"[,;:—–]$", w) or w in ("—", "–")]
    sil = sorted(_silences(audio, sr), key=lambda r: r[0] - r[1])[:len(breaks)]
    sil = sorted(sil)
    groups, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        if i in breaks:
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    spans = []
    if len(sil) == len(groups) - 1:
        t = 0.0
        for gi in range(len(groups)):
            end = sil[gi][0] if gi < len(sil) else dur
            spans.append((t, end))
            if gi < len(sil):
                t = sil[gi][1]
    else:
        tot = sum(sum(phon_len(words[i]) for i in g) for g in groups) or 1
        t = 0.0
        for g in groups:
            d = dur * sum(phon_len(words[i]) for i in g) / tot
            spans.append((t, t + d))
            t += d
    out = []
    for g, (a0, b0) in zip(groups, spans):
        ws = [phon_len(words[i]) or 1 for i in g]
        tot = sum(ws)
        t = a0
        for i, w in zip(g, ws):
            d = (b0 - a0) * w / tot
            out.append([t, t + d, words[i]])
            t += d
    return out


# ------------------------------------------------------------------ audio shaping
def _chain(p):
    import pedalboard as pb
    fx = [pb.HighpassFilter(cutoff_frequency_hz=85 if p["semis"] > 1 else 65)]
    fx.append(pb.PeakFilter(cutoff_frequency_hz=250, gain_db=-1.5, q=0.8))       # less boxiness
    fx.append(pb.PeakFilter(cutoff_frequency_hz=3200, gain_db=2.0, q=0.9))       # presence
    fx.append(pb.HighShelfFilter(cutoff_frequency_hz=8000, gain_db=p["air"], q=0.7))
    fx.append(pb.Compressor(threshold_db=-20, ratio=2.6, attack_ms=6, release_ms=90))
    if p["shout"]:                      # v2: no distortion; a little more presence instead
        fx.append(pb.PeakFilter(cutoff_frequency_hz=2500, gain_db=1.5, q=0.8))
    fx.append(pb.Gain(gain_db=p["gain"]))
    return pb.Pedalboard(fx)


def shape(audio, p):
    import pedalboard as pb
    a = audio.astype(np.float32)
    # cartoon voice: move the formants part of the way (tape-style), then lift the pitch
    # the rest of the way with formants preserved, so kids sound small but not chipmunky
    f = p.get("formant", p["semis"])
    if abs(f) > 0.05:
        a = pb.time_stretch(a[None, :], KSR, stretch_factor=1.0, pitch_shift_in_semitones=f,
                            high_quality=True, preserve_formants=False)[0]
    if abs(p["semis"] - f) > 0.05:
        a = pb.time_stretch(a[None, :], KSR, stretch_factor=1.0, pitch_shift_in_semitones=p["semis"] - f,
                            high_quality=True, preserve_formants=True)[0]
    a = _resample(a)                    # 24 kHz -> 48 kHz
    a = _chain(p)(a[None, :], SR)[0]
    return a.astype(np.float32)


def _resample(a):
    from scipy.signal import resample_poly
    return resample_poly(a, 2, 1).astype(np.float32)


def _trim(a, sr, thresh=0.008):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(0.02 * sr))
    e = min(len(a), idx[-1] + int(0.05 * sr))
    return a[s:e]


def render_line(text, p):
    k = engine()
    st = style(p["voice"])
    pieces = sentences(text)
    audio_parts, words_all, t = [], [], 0.0
    for piece, pause in pieces:
        say = speakable(piece)
        if not re.search(r"\w", say):
            continue
        a, sr = k.create(say, voice=st, speed=min(2.0, max(0.5, p["speed"])), lang=p.get("lang", "en-us"))
        a = _trim(np.asarray(a, dtype=np.float32), sr)
        ws = align(piece.split(), a, sr)
        if p.get("mod"):
            a = tame_tail(a, sr, piece.split()[-1] if piece.split() else "")
            a = modulate(a, sr, p["mod"], ws, piece)
        words_all += [[t + a0, t + b0, w] for a0, b0, w in ws]
        audio_parts.append(a)
        t += len(a) / sr
        if pause:
            pause += p.get("pause", 0.0)
            audio_parts.append(np.zeros(int(pause * sr), np.float32))
            t += pause
    a = np.concatenate(audio_parts) if audio_parts else np.zeros(int(0.3 * KSR), np.float32)
    a = shape(a, p)
    return a, words_all


FRIC_END = re.compile(r"(s|x|z|ce|se|sh|ch|ge|f|ff|fe|th|the|ph|gh)$")
STOP_END = re.compile(r"(t|k|p|ck|te|ke|pe|d|de|b|be|g|ed)$")


def tame_tail(a, sr, last_word):
    """Remove the breathy hiss some voices (Bo's especially) leave as a phrase-final vowel dies away,
    which listeners hear as an extra "s" ("Ruby" -> "Rubies", "bell" -> "bells"). Only the band above
    3 kHz is faded, from just before the voice stops, so the vowel's own decay is untouched. Words that
    really end in a fricative are left alone; a final stop keeps 60 ms for its burst."""
    try:
        import parselmouth
        from scipy.signal import butter, sosfiltfilt
    except ImportError:
        return a
    w = re.sub(r"[^a-z]", "", last_word.lower())
    if FRIC_END.search(w):
        return a
    snd = parselmouth.Sound(a.astype(np.float64), sampling_frequency=sr)
    pit = snd.to_pitch(0.01, 75, 600)
    f0 = pit.selected_array["frequency"]
    v = np.nonzero(f0)[0]
    if not len(v):
        return a
    t0 = pit.xs()[v[-1]] + (0.06 if STOP_END.search(w) else -0.035)
    i0 = max(0, int(t0 * sr))
    if i0 >= len(a):
        return a
    hp = sosfiltfilt(butter(4, 3000, "hp", fs=sr, output="sos"), a.astype(np.float64)).astype(np.float32)
    g = np.zeros(len(a), np.float32)
    m = min(int(0.025 * sr), len(a) - i0)
    g[i0:i0 + m] = np.linspace(0, 1, m)
    g[i0 + m:] = 1
    return a - hp * g


def _caps(word):
    w = re.sub(r"[^A-Za-z]", "", word)
    return len(w) > 1 and w.isupper() and w not in SMALL_CAPS


def modulate(a, sr, k, words, piece, emph_st=2.2, emph_db=2.0, rise_st=2.5):
    """Expressive delivery for one synthesized sentence (see EXPRESSIVE). Duration is unchanged."""
    try:
        import parselmouth
        from parselmouth.praat import call
    except ImportError:
        return a
    snd = parselmouth.Sound(a.astype(np.float64), sampling_frequency=sr)
    manip = call(snd, "To Manipulation", 0.01, 75, 600)
    pt = call(manip, "Extract pitch tier")
    n = int(call(pt, "Get number of points"))
    if n < 4:
        return a
    ts = np.array([call(pt, "Get time from index", i) for i in range(1, n + 1)])
    st = 12 * np.log2(np.array([call(pt, "Get value at index", i) for i in range(1, n + 1)]))
    ref = np.median(st)
    dev = st - ref
    new = np.where(np.abs(dev) < 9, ref + k * dev, st)        # leave pitch-tracker octave slips alone
    emph = [(w0, w1) for w0, w1, w in words if _caps(w)]
    for t0, t1 in emph:
        a0, b0 = t0 - 0.03, t1 + 0.03
        m = (ts >= a0) & (ts <= b0)
        new[m] += emph_st * np.sin(np.pi * (ts[m] - a0) / (b0 - a0))
    toks = piece.split()
    if piece.rstrip('"\')]').endswith("?") and toks and words and \
            re.sub(r"[^a-z]", "", toks[0].lower()) not in WH_WORDS:
        t0, t1 = words[-1][0], words[-1][1]
        m = (ts >= t0) & (ts <= t1 + 0.05)
        if m.sum() >= 4:
            seg = new[m]
            third = max(1, len(seg) // 3)
            if seg[-third:].mean() - seg[:third].mean() < 1.5:    # Kokoro sometimes falls; make it ask
                new[m] += rise_st * np.clip((ts[m] - t0) / max(1e-3, t1 - t0), 0, 1)
    new = np.clip(new, st - 5, st + 5)
    pt2 = call("Create PitchTier", "p", snd.xmin, snd.xmax)
    for t, v in zip(ts, new):
        call(pt2, "Add point", float(t), float(2 ** (v / 12)))
    call([manip, pt2], "Replace pitch tier")
    out = call(manip, "Get resynthesis (overlap-add)").values[0].astype(np.float32)
    if len(out) != len(a):
        out = np.pad(out, (0, max(0, len(a) - len(out))))[:len(a)]
    if emph:
        g = np.ones(len(out), np.float32)
        tt = np.arange(len(out)) / sr
        for t0, t1 in emph:
            a0, b0 = t0 - 0.03, t1 + 0.03
            m = (tt >= a0) & (tt <= b0)
            g[m] *= 10 ** (emph_db * np.sin(np.pi * (tt[m] - a0) / (b0 - a0)) / 20)
        out = out * g
    return out


# ------------------------------------------------------------------ public API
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
    sm = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
    return sm.astype(np.float32)


def mouth_round(audio, fps=24):
    """Per-frame mouth roundness -1 (wide: ee/s) .. +1 (round: oo/o/m), from spectral
    centroid. Cheap viseme proxy so mouths change shape, not just open/close."""
    hop = SR // fps
    n = int(np.ceil(len(audio) / hop))
    if n == 0:
        return np.zeros(0, np.float32)
    pad = np.zeros(n * hop + hop, dtype=np.float32)
    pad[:len(audio)] = audio
    win = np.hanning(2 * hop).astype(np.float32)
    freqs = np.fft.rfftfreq(2 * hop, 1 / SR)
    band = (freqs > 150) & (freqs < 7000)
    out = np.zeros(n, np.float32)
    for i in range(n):
        seg = pad[i * hop:i * hop + 2 * hop]
        if len(seg) < 2 * hop:
            break
        mag = np.abs(np.fft.rfft(seg * win))[band]
        tot = mag.sum()
        if tot < 1e-4:
            continue
        cen = float((mag * freqs[band]).sum() / tot)
        # ~700 Hz -> round, ~2600 Hz+ -> wide
        out[i] = np.clip((1700 - cen) / 1000, -1, 1)
    return np.convolve(out, [0.2, 0.6, 0.2], mode="same").astype(np.float32)


class Clip:
    def __init__(self, audio, words):
        self.audio = audio
        self.words = words
        self.duration = len(audio) / SR


def synth_many(requests, concurrency=None):
    """requests: list of (text, speaker, emotion, delivery). Returns list of Clip."""
    os.makedirs(CACHE, exist_ok=True)
    out = []
    todo = 0
    if CBX:                               # ENGINE 4: speak every missing line in one batch first
        need, seen = [], set()
        for text, speaker, emotion, delivery in requests:
            p = params(speaker, emotion, delivery)
            key = _key(text, p)
            if key not in seen and not os.path.exists(os.path.join(CACHE, key + ".json")):
                seen.add(key)
                need.append((key, text, p))
        if need:
            _cbx_run(need)
    for text, speaker, emotion, delivery in requests:
        p = params(speaker, emotion, delivery)
        key = _key(text, p)
        wav = os.path.join(CACHE, key + ".npy")
        js = os.path.join(CACHE, key + ".json")
        if not (os.path.exists(wav) and os.path.exists(js)):
            a, words = _cbx_post(key, text, p) if p.get("engine") == "cbx1" else render_line(text, p)
            np.save(wav + ".tmp.npy", a)
            os.replace(wav + ".tmp.npy", wav)
            with open(js, "w") as f:
                json.dump({"words": words}, f)
            todo += 1
        audio = np.load(wav)
        with open(js) as f:
            words = json.load(f)["words"]
        out.append(Clip(audio, words))
    return out


def synth(text, speaker, emotion=None, delivery=None):
    return synth_many([(text, speaker, emotion, delivery)])[0]


# ================================================================== ENGINE 4: natural neural voices
# Client feedback on the Kokoro cast: line endings and some characters "sound robotic". The causes
# were the pitch/formant shifting applied to the finished audio, voice blends and hard trims. From
# ENGINE 4 every line is spoken by Chatterbox Turbo (ResembleAI, MIT licence), which clones a short
# reference clip per character and speaks with its own natural melody, breath and timing. The
# children's references are made once from Kokoro with a gentle lift; nothing is pitch-shifted
# afterwards. Every take is checked by speech recognition (tools/cbx_worker.py) and retried if a
# word is missed. Style tags ([happy], [fear], [surprised], [whispering]) colour the delivery.
CBX = False                       # set per episode by timeline.compile_episode (ENGINE >= 4)
CBX_PY = os.environ.get("VV_CBX_PY", "/home/user/venvs/cbx/bin/python")
CBX_WORKER = os.path.join(ROOT, "tools", "cbx_worker.py")
REFS = os.path.join(ROOT, "build", "voices")
REF_TEXT = ("Good morning, everyone! Today is a very special day in the valley. The sun is warm, "
            "the birds are singing, and I have a wonderful story to tell you. Are you ready? Let's begin!")
# reference recipe per character: Kokoro voice, pitch lift (semitones), formant lift, speed
VOICES_V4 = {
    "NARRATOR": ("af_heart", 0.0, 0.0, 1.0),        # warm storyteller
    "HOST": ("af_heart", 0.0, 0.0, 1.0),
    "bo": ("am_michael", -1.5, -0.8, 0.9),          # Grandpa Bo: warm, slow, low
    "clover": ("af_sarah", 0.0, 0.0, 0.98),         # Mama Clover: warm mother
    "olive": ("af_kore", -0.5, -0.3, 0.96),         # Miss Olive: calm, low, wise
    "applewood": ("af_kore", -1.5, -0.8, 0.9),      # Mother Applewood: old and soft
    "gigi": ("af_bella", 2.0, 0.6, 1.03),           # Gigi (~250 Hz)
    "shelly": ("af_nicole", 3.5, 1.5, 0.98),        # Shelly: soft, shy
    "ruby": ("af_aoede", 2.5, 1.0, 1.02),           # Ruby: bright, confident
    "benny": ("af_river", 2.0, 1.0, 1.0),           # Benny (~195 Hz)
    "cody": ("af_nova", 2.0, 1.2, 1.05),            # Cody: quick, high energy (~240 Hz)
    "brij": ("af_alloy", 2.0, 1.0, 0.98),           # Brij: calm, a little older (~175 Hz)
    "pip": ("af_bella", 4.5, 2.5, 1.0),             # Pip: the littlest (~285 Hz)
}
TAGS_V4 = {"happy": "[happy]", "joyful": "[happy]", "excited": "[happy]", "proud": "[happy]",
           "scared": "[fear]", "surprised": "[surprised]", "angry": "[angry]"}
CBX_RULES = [(r"\bthe LORD\b", "the Lord"), (r"\bThe LORD\b", "The Lord"), (r"\bLORD\b", "Lord"),
             (r"(?i)\bhmm-hmm\b", "Mm-hmm")]
LEVEL_V4 = -23.5                  # active RMS (dBFS) of a line, matched to the Kokoro cast's level


TAG_RX = re.compile(r"\s*\[(?:laugh|chuckle|gasp|sigh)\]\s*")


def strip_tags(text):
    """Dialogue with its inline voice tags ([laugh], [chuckle], [gasp], [sigh]) removed: for subtitles and timing."""
    return re.sub(r"\s+", " ", TAG_RX.sub(" ", text or "")).strip()


def cbx_text(text):
    t = text.replace("—", ", ").replace("–", ", ").replace("…", "...")
    t = re.sub(r"\.{3,}", "...", t)
    t = re.sub(r"\b([A-Z][A-Z][A-Z'\-]*)\b", lambda m: m.group(1) if m.group(1) in SMALL_CAPS | {"LORD"}
               else m.group(1).lower(), t)
    for a, b in CBX_RULES:
        t = re.sub(a, b, t)
    t = re.sub(r"\s+", " ", t).strip()
    return re.sub(r"\s+([,.!?;:])", r"\1", t)


def params_v4(speaker, emotion=None, delivery=None):
    g = 0.0
    if emotion in EMO:
        g += EMO[emotion][2] * 0.5
    tag = TAGS_V4.get(emotion, "")
    if speaker == "NARRATOR" and not tag:
        tag = "[narration]"               # a storyteller's melody (measured: wider, slower)
    if delivery == "whisper":
        tag, g = "[whispering]", g - 2.0
    elif delivery == "shout":
        tag, g = tag or "[happy]", g + 1.5
    return dict(engine="cbx1", ref=list(VOICES_V4.get(speaker, VOICES_V4["NARRATOR"])), tag=tag,
                gain=round(g, 2), air=1.2, whisper=delivery == "whisper", shout=delivery == "shout")


def ref_path(recipe):
    voice, semis, formant, speed = recipe
    name = f"{voice}_{semis:+.1f}_{formant:+.1f}_{speed:.2f}.wav"
    path = os.path.join(REFS, name)
    if not os.path.exists(path):
        import pedalboard as pb
        import soundfile as sf
        os.makedirs(REFS, exist_ok=True)
        a, sr = engine().create(REF_TEXT, voice=style(voice), speed=speed, lang="en-us")
        a = np.asarray(a, np.float32)
        if abs(formant) > 0.05:
            a = pb.time_stretch(a[None], sr, stretch_factor=1.0, pitch_shift_in_semitones=formant,
                                high_quality=True, preserve_formants=False)[0]
        if abs(semis - formant) > 0.05:
            a = pb.time_stretch(a[None], sr, stretch_factor=1.0, pitch_shift_in_semitones=semis - formant,
                                high_quality=True, preserve_formants=True)[0]
        sf.write(path + ".tmp.wav", a, sr)
        os.replace(path + ".tmp.wav", path)
    return path


def _cbx_run(todo):
    """todo: [(key, text, params)]. Speaks every missing line in one go (model loaded once per process)."""
    import subprocess
    raw = os.path.join(CACHE, "cbx_raw")
    os.makedirs(raw, exist_ok=True)
    jobs = []
    for key, text, p in todo:
        say = cbx_text(text)
        jobs.append(dict(ref=ref_path(p["ref"]), text=(p["tag"] + " " + say) if p["tag"] else say, expect=say,
                         out=os.path.join(raw, key + ".wav"), meta=os.path.join(raw, key + ".json")))
    jobs = [j for j in jobs if not (os.path.exists(j["out"]) and os.path.exists(j["meta"]))]
    if not jobs:
        return
    jf = os.path.join(raw, f"jobs_{os.getpid()}.json")
    with open(jf, "w") as f:
        json.dump(jobs, f)
    n = max(1, int(os.environ.get("VV_CBX_PROCS", "1")))
    threads = max(1, int(os.environ.get("VV_CBX_THREADS", str(max(1, (os.cpu_count() or 4) // n)))))
    print(f"  voices: {len(jobs)} lines with Chatterbox ({n} x {threads} threads)", flush=True)
    procs = [subprocess.Popen([CBX_PY, CBX_WORKER, jf, "--shard", f"{i}/{n}", "--threads", str(threads)])
             for i in range(n)]
    for pr in procs:
        pr.wait()
    missing = [j for j in jobs if not os.path.exists(j["meta"])]
    if missing:
        raise RuntimeError(f"Chatterbox failed on {len(missing)} lines, e.g. {missing[0]['expect'][:60]}")


def _map_words(words, asr, dur):
    """Script words -> times, from the recogniser's word timings (matched by spelling)."""
    import difflib
    sw = [re.sub(r"[^a-z0-9']", "", w.lower()) for w in words]
    aw = [re.sub(r"[^a-z0-9']", "", w[2].lower()) for w in asr]
    times = [None] * len(words)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, sw, aw, autojunk=False).get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                times[i1 + k] = (asr[j1 + k][0], asr[j1 + k][1])
        elif tag == "replace":
            s, e = asr[j1][0], asr[j2 - 1][1]
            for k in range(i2 - i1):
                times[i1 + k] = (s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1))
    i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None:
                j += 1
            s = times[i - 1][1] if i > 0 else 0.0
            e = times[j][0] if j < len(times) else dur
            e = max(e, s + 0.05 * (j - i))
            for k in range(i, j):
                times[k] = (s + (e - s) * (k - i) / (j - i), s + (e - s) * (k - i + 1) / (j - i))
            i = j
        else:
            i += 1
    out, last = [], 0.0
    for w, (s, e) in zip(words, times):
        s = min(max(s, last), dur)
        e = min(max(e, s + 0.02), dur)
        out.append([round(s, 3), round(e, 3), w])
        last = s
    return out


def _chain_v4(p):
    import pedalboard as pb
    fx = [pb.HighpassFilter(cutoff_frequency_hz=70),
          pb.PeakFilter(cutoff_frequency_hz=250, gain_db=-1.0, q=0.8),
          pb.PeakFilter(cutoff_frequency_hz=3200, gain_db=1.5, q=0.9),
          pb.HighShelfFilter(cutoff_frequency_hz=8000, gain_db=p["air"], q=0.7),
          pb.Compressor(threshold_db=-22, ratio=2.2, attack_ms=8, release_ms=120)]
    return pb.Pedalboard(fx)


def _cbx_post(key, text, p):
    import soundfile as sf
    from scipy.signal import resample_poly
    raw = os.path.join(CACHE, "cbx_raw")
    a, sr = sf.read(os.path.join(raw, key + ".wav"), dtype="float32")
    with open(os.path.join(raw, key + ".json")) as f:
        meta = json.load(f)
    # gentle trim: keep a breath of room at both ends and fade, never cut a word's tail off hard
    peak = float(np.max(np.abs(a))) or 1.0
    idx = np.where(np.abs(a) > 0.02 * peak)[0]
    if len(idx):
        s = max(0, idx[0] - int(0.03 * sr))
        e = min(len(a), idx[-1] + int(0.14 * sr))
        a = a[s:e].copy()
        off = s / sr
    else:
        off = 0.0
    fi, fo = int(0.01 * sr), min(len(a) // 3, int(0.08 * sr))
    a[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    a[len(a) - fo:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fo))).astype(np.float32)
    dur = len(a) / sr
    asr = [[w[0] - off, w[1] - off, w[2]] for w in meta["words"]]
    words = _map_words(strip_tags(text).split(), asr, dur)
    a = resample_poly(a, SR, sr).astype(np.float32) if sr != SR else a
    a = _chain_v4(p)(a[None, :], SR)[0]
    hop = 480
    n = len(a) // hop
    if n > 2:
        e = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, axis=1))
        act = e[e > e.max() * 0.1]
        lvl = 20 * np.log10(np.sqrt(np.mean(act ** 2)) + 1e-9)
        a = a * 10 ** ((LEVEL_V4 + p["gain"] - lvl) / 20)
    a = np.clip(a, -0.98, 0.98).astype(np.float32)
    return a, words
