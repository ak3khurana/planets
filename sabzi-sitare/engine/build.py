"""Build one episode: script JSON -> narrated, scored audio mix + timeline for the renderer.

usage: python3 build.py ../content/01_tamatar.json
writes ../build/<id>/audio.wav and ../build/<id>/timeline.json
"""
import json
import os
import subprocess
import sys

import numpy as np

import synth as S
import tts

FPS = 30
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

HOST = ("hi-IN-SwaraNeural", "+22Hz", "+6%")

NUM_WORDS = ["एक", "दो", "तीन"]
OPT_LABELS = ["क", "ख", "ग"]


def veg_voice(ep, rate_boost=0):
    p = int(ep["voice"]["pitch"].replace("Hz", ""))
    r = int(ep["voice"]["rate"].replace("%", "")) + rate_boost
    if ep["gender"] == "m":
        return ("hi-IN-MadhurNeural", f"{p:+d}Hz", f"{r:+d}%")
    return ("hi-IN-SwaraNeural", f"{min(p - 6, 6):+d}Hz", f"{r:+d}%")


def pick(options, n):
    return options[n % len(options)]


# --------------------------------------------------------------------------------------- layout
class Builder:
    def __init__(self, ep, dry):
        self.ep, self.dry = ep, dry
        self.T = 0.0
        self.scenes, self.subs, self.clips, self.fx, self.reqs = [], [], [], [], []
        self.music_marks = []  # (t, style)
        self.cur = None

    # voices ---------------------------------------------------------------
    def voice_of(self, spk, song=False):
        if spk == "host":
            return HOST
        return veg_voice(self.ep, 8 if song else 0)

    def clip(self, spk, text, song=False):
        v = self.voice_of(spk, song)
        req = (text, *v)
        if self.dry:
            self.reqs.append(req)
            dur = 0.09 * len(text) + 0.4
            return np.zeros(int(dur * S.SR), np.float32), []
        k = tts._key(text, *v)
        y, words = tts.load(k)
        # trim leading / trailing silence
        env = np.convolve(np.abs(y), np.ones(220) / 220, mode="same")
        on = np.where(env > 0.012)[0]
        if len(on):
            a = max(0, on[0] - int(0.03 * S.SR))
            b = min(len(y), on[-1] + int(0.12 * S.SR))
        else:
            a, b = 0, len(y)
        y = y[a:b].copy()
        sh = a / S.SR
        words = [[max(0, w0 - sh), max(0, w1 - sh), w] for w0, w1, w in words]
        # loudness-normalise voiced part to -19 dBFS
        fr = y[: len(y) // 1024 * 1024].reshape(-1, 1024)
        rms = np.sqrt((fr ** 2).mean(1)) if len(fr) else np.array([0.1])
        act = rms[rms > 0.01]
        level = np.sqrt((act ** 2).mean()) if len(act) else 0.1
        y *= (10 ** (-19 / 20)) / max(level, 1e-4)
        return y, words

    def say(self, spk, text, kind="line", gap=0.32, at=None, stretch_to=None, show=True, song=False, gain=1.0):
        y, words = self.clip(spk, text, song)
        f = 1.0
        if stretch_to is not None and not self.dry:
            d = len(y) / S.SR
            f = d / stretch_to
            y = tts.stretch(y, f)
            words = [[w0 / f, w1 / f, w] for w0, w1, w in words]
        start = self.T if at is None else at
        end = start + len(y) / S.SR
        seg = {"start": round(start, 3), "end": round(end, 3), "spk": spk, "text": text, "kind": kind, "show": show,
               "words": [[round(start + w0, 3), round(start + w1, 3), w] for w0, w1, w in words]}
        self.subs.append(seg)
        self.clips.append((start, y * gain, spk))
        if at is None:
            self.T = end + gap
        return seg

    def dur_of(self, spk, text, song=False):
        y, _ = self.clip(spk, text, song)
        return len(y) / S.SR

    # structure --------------------------------------------------------------
    def scene(self, kind, music=None, **data):
        if self.cur is not None:
            self.cur["end"] = round(self.T, 3)
        self.cur = {"type": kind, "start": round(self.T, 3), **data}
        self.scenes.append(self.cur)
        if music:
            self.music_marks.append((self.T, music))
        return self.cur

    def sfx(self, name, t=None, gain=1.0):
        self.fx.append((self.T if t is None else t, name, gain))

    def pause(self, d):
        self.T += d


def layout(ep, dry):
    b = Builder(ep, dry)
    n = ep["num"]
    name = ep["hi"]
    m = ep["gender"] == "m"
    hon = "भैया" if m else "दीदी"
    key = 60 + [0, 2, -3, 5, -1][n % 5]

    # 1. RIDDLE (cold open hook) ---------------------------------------------------------
    sc = b.scene("riddle", music="riddle")
    b.pause(0.5)
    b.say("host", pick(["बूझो तो जानें! आज की पहेली सुनो —", "पहेली टाइम! ध्यान से सुनो —", "आओ बच्चों, एक पहेली बूझें!"], n), gap=0.4)
    sc["riddle"] = []
    for line in ep["riddle"]:
        seg = b.say("host", line, kind="riddle", gap=0.22)
        sc["riddle"].append(seg["start"])
    b.pause(0.3)
    sc["countdown"] = round(b.T, 3)
    for i in range(3):
        b.sfx("tick", b.T + i * 1.0, 1.0)
    b.pause(3.0)
    sc["reveal"] = round(b.T, 3)
    b.sfx("tada", b.T, 1.0)
    b.pause(0.8)
    b.say("host", ep["reveal"], gap=0.6)

    # 2. TITLE CARD ---------------------------------------------------------------------
    sc = b.scene("title")
    t0 = b.T
    b.sfx("whoosh", t0, 0.8)
    b.sfx("__jingle", t0 + 0.15, 1.0)
    b.say("host", ep["title"], kind="title", at=t0 + 1.6, show=False)
    b.T = t0 + 6.2

    # 3. INTRO --------------------------------------------------------------------------
    sc = b.scene("intro", music="bed")
    b.pause(0.7)
    b.say("host", pick(["नमस्ते दोस्तों! मैं हूँ आपका दोस्त — मिट्ठू तोता!", "हैलो बच्चों! मैं हूँ मिट्ठू — आपका प्यारा तोता!",
                         "नमस्ते, नमस्ते! मिट्ठू फिर से आ गया — आपसे मिलने!"], n))
    b.say("host", f"और आज हमारे साथ हैं — {name} {hon}!", gap=0.4)
    sc["vegIn"] = round(b.T - 0.4, 3)
    b.sfx("boing", b.T - 0.4, 0.8)
    for spk, text in ep["intro"]:
        seg = b.say(spk, text)
        if "अंग्रेज़ी" in text or "English" in text:
            sc["enT"] = seg["start"]
    sc.setdefault("enT", sc["vegIn"] + 3)

    # 4. SPELL --------------------------------------------------------------------------
    sc = b.scene("spell", word=ep["spell"]["word"], parts=ep["spell"]["parts"])
    b.pause(0.6)
    b.say("host", "चलो, नाम पढ़ना सीखें! मेरे साथ बोलो —", gap=0.45)
    sc["partT"] = []
    for p in ep["spell"]["parts"]:
        b.sfx("pop", b.T, 0.7)
        seg = b.say("host", p, kind="spell", gap=0.55, show=False)
        sc["partT"].append(seg["start"])
    b.pause(0.2)
    sc["wordT"] = round(b.T, 3)
    b.sfx("sparkle", b.T, 0.7)
    b.say("host", ep["spell"]["word"] + "!", kind="spell", gap=0.4, show=False)
    b.say("veg", pick(["शाबाश! बिलकुल सही!", "वाह! एकदम सही पढ़ा!", "बहुत बढ़िया!"], n), gap=0.5)

    # 5. SONG ---------------------------------------------------------------------------
    sc = b.scene("song")
    b.pause(0.5)
    b.say("host", pick(["अब गाने की बारी! सब मिलकर ताली बजाओ!", "चलो, एक मज़ेदार गाना गाएँ! ताली बजाओ!", "म्यूज़िक शुरू! झूमो, नाचो, गाओ!"], n), gap=0.15)
    lines = ep["song"]
    durs = [b.dur_of("veg", l, song=True) for l in lines]
    med = float(np.median(durs))
    bpm = float(np.clip(8 * 60 / (med / 0.82), 100, 136))
    beat = 60 / bpm
    bar = 4 * beat
    slot = 2 * bar
    sc["bpm"] = round(bpm, 3)
    groove_t = b.T
    sc["groove"] = round(groove_t, 3)
    beat0 = groove_t + bar
    sc["beat0"] = round(beat0, 3)
    sc["lines"] = []
    for i, (l, d) in enumerate(zip(lines, durs)):
        st = beat0 + i * slot
        fit = 0.92 * slot
        target = fit if d > fit else (d / 0.95 if d * 1.05 < fit else None)  # slightly slower when there is room
        seg = b.say("veg", l, kind="song", at=st - 0.02, stretch_to=target, song=True)
        sc["lines"].append(seg["start"])
    song_end = beat0 + 8 * slot
    b.music_marks.append((groove_t, f"song:{bpm:.3f}:{song_end + bar:.3f}"))
    b.T = song_end + bar
    b.sfx("applause", song_end + 0.1, 0.8)
    b.sfx("tada", song_end, 0.6)
    b.say("host", pick(["वाह! क्या गाना था! ज़ोरदार तालियाँ!", "मज़ा आ गया! एक बार फिर तालियाँ!", "बहुत बढ़िया! आप भी साथ गा रहे थे ना?"], n), gap=0.5)

    # 6. PEHCHAN ------------------------------------------------------------------------
    sc = b.scene("pehchan", music="bed")
    b.pause(0.6)
    b.say("host", f"अब जानते हैं — {name} की पहचान!", gap=0.4)
    sc["cards"] = []
    for k in ("rang", "aakar", "swad"):
        b.sfx("pop", b.T, 0.9)
        seg = b.say("veg", ep["pehchan"][k]["t"], gap=0.45)
        sc["cards"].append(seg["start"])

    # 7. GROW ---------------------------------------------------------------------------
    sc = b.scene("grow", music="wonder", gtype=ep["grow"]["type"], stages=ep["grow"]["stages"])
    b.pause(0.6)
    b.say("host", f"{name} {hon}, आप कैसे उगते हैं?" if m else f"{name} {hon}, आप कैसे उगती हैं?", gap=0.4)
    g0 = b.T
    for spk, text in ep["grow"]["lines"]:
        b.say(spk, text, gap=0.4)
    g1 = b.T
    ns = len(ep["grow"]["stages"])
    sc["stageT"] = [round(g0 + (g1 - g0) * i / ns, 3) for i in range(ns)]
    for t in sc["stageT"]:
        b.sfx("grow", t, 0.8)
    b.pause(0.8)

    # 8. POWER --------------------------------------------------------------------------
    sc = b.scene("power", music="hero")
    b.pause(0.6)
    b.say("host", f"अब देखते हैं — {name} की सुपर पावर!", gap=0.4)
    sc["items"] = []
    for it in ep["power"]:
        b.sfx("whoosh", b.T - 0.25, 0.6)
        b.sfx("sparkle", b.T, 0.5)
        seg = b.say("veg", it["t"], gap=0.5)
        sc["items"].append(seg["start"])

    # 9. FUN FACT -----------------------------------------------------------------------
    sc = b.scene("funfact", music="wonder")
    b.pause(0.5)
    b.sfx("chime", b.T, 0.8)
    b.say("host", "क्या आप जानते हैं?", gap=0.5)
    sc["factT"] = round(b.T, 3)
    for i, (spk, text) in enumerate(ep["funfact"]["lines"]):
        if spk == "host" and i == len(ep["funfact"]["lines"]) - 1:
            b.sfx("wow", b.T, 0.7)
            sc["wowT"] = round(b.T, 3)
        b.say(spk, text, gap=0.4)

    # 10. KITCHEN -----------------------------------------------------------------------
    sc = b.scene("kitchen", music="kitchen", dishes=ep["kitchen"]["dishes"])
    b.pause(0.6)
    b.say("host", pick(["चलो, रसोई में चलें!", "अब चलते हैं — रसोई में!"], n), gap=0.4)
    k0 = b.T
    segs = [b.say(spk, text, gap=0.4) for spk, text in ep["kitchen"]["lines"]]
    k1 = b.T
    dish_t = []
    for i, d in enumerate(ep["kitchen"]["dishes"]):
        tok = [w for w in d["name"].replace("-", " ").split() if len(w) > 1]
        hit = None
        for seg in segs:
            for w0, w1, w in seg["words"]:
                if any(tk in w or w in tk for tk in tok) and (not dish_t or w0 > dish_t[-1] + 0.2):
                    hit = w0
                    break
            if hit:
                break
        dish_t.append(round(hit if hit else k0 + (k1 - k0) * (i + 0.5) / 3, 3))
    for i in range(1, 3):
        dish_t[i] = max(dish_t[i], dish_t[i - 1] + 0.5)
    sc["dishT"] = dish_t
    for t in dish_t:
        b.sfx("pop", t, 0.8)

    # 11. QUIZ --------------------------------------------------------------------------
    for qi, q in enumerate(ep["quiz"]):
        sc = b.scene("quiz", music="quiz" if qi == 0 else None, qi=qi, q=q)
        b.pause(0.6)
        if qi == 0:
            b.sfx("drumroll", b.T, 0.7)
            b.say("host", "क्विज़ टाइम! देखते हैं, आपने कितने ध्यान से सुना!", gap=0.5)
        b.say("host", ["सवाल नंबर एक!", "सवाल नंबर दो!", "और आख़िरी सवाल!"][qi], gap=0.35)
        sc["qT"] = round(b.T, 3)
        b.say("host", q["q"], kind="q", show=False, gap=0.45)
        sc["optT"] = []
        for oi, o in enumerate(q["opts"]):
            b.sfx("pop", b.T, 0.6)
            seg = b.say("host", f"{OPT_LABELS[oi]} — {o}", kind="opt", show=False, gap=0.4)
            sc["optT"].append(seg["start"])
        b.pause(0.2)
        sc["cdT"] = round(b.T, 3)
        for i in range(5):
            b.sfx("tick" if i % 2 == 0 else "tock", b.T + i, 1.0)
        b.pause(5.0)
        sc["revealT"] = round(b.T, 3)
        b.sfx("correct", b.T, 1.0)
        b.pause(0.35)
        b.say("host", q["explain"], gap=0.5)
        if qi == 2:
            b.sfx("applause", b.T, 0.7)
            b.say("host", pick(["शाबाश! आप तो सब्ज़ी एक्सपर्ट निकले!", "वाह! आप सबने कमाल कर दिया!"], n), gap=0.5)

    # 12. HABIT -------------------------------------------------------------------------
    sc = b.scene("habit", music="bed", emoji=ep["habit"]["emoji"])
    b.pause(0.6)
    b.sfx("chime", b.T, 0.6)
    b.say("host", "और अब — आज की अच्छी आदत!", gap=0.4)
    sc["habitT"] = round(b.T, 3)
    b.say("veg", ep["habit"]["t"], gap=0.6)

    # 13. OUTRO -------------------------------------------------------------------------
    sc = b.scene("outro", music="outro", next=ep.get("next"))
    b.pause(0.5)
    for spk, text in ep["outro"]["lines"]:
        b.say(spk, text, gap=0.4)
    b.say("host", "तो बोलो मेरे साथ —", gap=0.3)
    chant = "सब्ज़ी खाओ, ताक़त पाओ!"
    sc["chantT"] = []
    for rep in range(2):
        dh, dv = b.dur_of("host", chant), b.dur_of("veg", chant)
        L = (dh + dv) / 2
        t = b.T
        b.say("host", chant, kind="chant", at=t, stretch_to=L, gain=0.8)
        b.say("veg", chant, kind="chant", at=t, stretch_to=L, gain=0.8, show=False)
        b.sfx("clap", t, 0.9)
        b.sfx("clap", t + L * 0.5, 0.9)
        b.sfx("tada" if rep == 1 else "pop", t + L, 0.6)
        sc["chantT"].append(round(t, 3))
        b.T = t + L + 0.45
    sc["teaserT"] = round(b.T, 3)
    b.sfx("chime", b.T, 0.6)
    b.say("host", "अगली बार मिलेंगे एक नए सब्ज़ी सितारे से — " + ep["outro"]["nextHint"], gap=0.6)
    sc["byeT"] = round(b.T, 3)
    b.say("host", "बाय-बाय दोस्तों!", at=b.T, gap=0.1)
    b.say("veg", "बाय-बाय!", at=b.T + 0.15, show=False, gap=0.1)
    b.T = sc["byeT"] + 1.6
    b.scene("endcard")
    b.sfx("__jingle_end", b.T, 0.8)
    b.pause(4.5)
    b.cur["end"] = round(b.T, 3)
    return b, key


# --------------------------------------------------------------------------------------- audio
def mix(b, key, out_wav):
    dur = b.T + 0.5
    n = int(dur * S.SR)
    voice = np.zeros((n, 2), np.float32)
    mouth = {"host": np.zeros(int(dur * FPS) + 2), "veg": np.zeros(int(dur * FPS) + 2)}
    hop = S.SR // FPS
    for t, y, spk in b.clips:
        i = int(t * S.SR)
        j = min(n, i + len(y))
        voice[i:j] += y[: j - i, None] * (1 if spk == "host" else 1)
        # lip-sync envelope
        L = len(y) // hop
        if L == 0:
            continue
        fr = y[: L * hop].reshape(L, hop)
        rms = np.sqrt((fr ** 2).mean(1))
        ref = np.percentile(rms[rms > 0.005], 90) if (rms > 0.005).any() else 1
        mo = np.clip(rms / ref, 0, 1) ** 0.7
        mo[mo < 0.12] = 0
        f0 = int(round(t * FPS))
        seg = mouth[spk][f0: f0 + L]
        mouth[spk][f0: f0 + len(seg)] = np.maximum(seg, mo[: len(seg)])

    # music: merge consecutive marks into blocks
    marks = sorted(b.music_marks)
    music = np.zeros((n, 2), np.float32)
    duck_amt = np.full(n, 0.33, np.float32)
    blocks = []
    for i, (t, style) in enumerate(marks):
        if style.startswith("song:"):
            _, bpm, end = style.split(":")
            blocks.append((t, float(end), "song", float(bpm)))
            continue
        nxt = marks[i + 1][0] if i + 1 < len(marks) else dur - 4.0
        blocks.append((t, nxt, style, 100.0))
    # the song block interrupts whatever bed was running: cut beds around it
    fixed = []
    song_blocks = [bl for bl in blocks if bl[2] == "song"]
    for bl in blocks:
        if bl[2] == "song":
            fixed.append(bl)
            continue
        s, e = bl[0], bl[1]
        for sb in song_blocks:
            if s < sb[0] < e:
                fixed.append((s, sb[0] + 0.3, bl[2], bl[3]))
                s = sb[1] - 0.2
        if e - s > 0.5:
            fixed.append((s, e, bl[2], bl[3]))
    targets = {"bed": -24, "outro": -23, "riddle": -25, "wonder": -25, "hero": -23, "kitchen": -24, "quiz": -25, "song": -19}
    bpms = {"bed": 100, "outro": 104, "riddle": 92, "wonder": 84, "hero": 112, "kitchen": 108, "quiz": 120}
    for k, (s, e, style, bpm) in enumerate(fixed):
        L = e - s + 0.6
        if style == "song":
            y = S.make_bed("song", L, key, bpm, seed=k + 7 * b.ep["num"])
            intro = S.song_intro_fill(key, bpm)
            y[: len(intro)] += intro * 0.8
        else:
            y = S.make_bed(style, L, key, bpms.get(style, 100), seed=k + 7 * b.ep["num"])
        r = np.sqrt((y ** 2).mean()) + 1e-9
        y *= 10 ** (targets[style] / 20) / r
        i = int(s * S.SR)
        j = min(n, i + len(y))
        music[i:j] += y[: j - i]
        if style == "song":
            duck_amt[i:j] = 0.8

    # ducking from voice activity
    act = np.abs(voice).max(1)
    win = int(0.03 * S.SR)
    # O(n) moving windows via cumulative sums (np.convolve is O(n*win) — minutes on 13M samples)
    c = np.concatenate([[0.0], np.cumsum(act, dtype=np.float64)])
    lo = np.clip(np.arange(n) - win // 2, 0, n)
    hi = np.clip(np.arange(n) - win // 2 + win, 0, n)
    act = (c[hi] - c[lo]) / win
    gate = (act > 0.01).astype(np.float64)
    # attack fast, release slow: g[i] = sum(gate[i-rel+1 .. i])
    rel = int(0.35 * S.SR)
    cg = np.concatenate([[0.0], np.cumsum(gate)])
    idx = np.arange(1, n + 1)
    g = cg[idx] - cg[np.maximum(idx - rel, 0)]
    g = np.clip(g, 0, 1).astype(np.float32)
    duck = 1 - (1 - duck_amt) * g
    music *= duck[:, None]

    fx = np.zeros((n, 2), np.float32)
    cache = {}
    for t, name, gain in b.fx:
        if name == "__jingle":
            snd = S.jingle(60) * 0.55
        elif name == "__jingle_end":
            snd = S.jingle(60) * 0.45
        else:
            if name not in cache:
                cache[name] = S.sfx(name, key)
            snd = cache[name] * 0.6
        i = int(t * S.SR)
        j = min(n, i + len(snd))
        if j > i:
            fx[i:j] += snd[: j - i] * gain

    out = voice + music + fx * 0.8
    out = np.tanh(out * 1.1) / 1.1  # gentle soft clip
    tmp = out_wav + ".raw.wav"
    write_wav(tmp, out)
    loudnorm(tmp, out_wav)
    os.remove(tmp)
    return dur, {k: [int(round(v * 100)) for v in arr] for k, arr in mouth.items()}


def write_wav(path, y):
    import wave
    y = np.clip(y, -1, 1)
    with wave.open(path, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(S.SR)
        f.writeframes((y * 32767).astype("<i2").tobytes())


def loudnorm(src, dst, I=-15, TP=-1.5, LRA=11):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", f"loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    txt = r.stderr
    js = json.loads(txt[txt.rfind("{"): txt.rfind("}") + 1])
    af = (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
          f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ar", str(S.SR), dst], check=True)


# --------------------------------------------------------------------------------------- main
def build(path):
    ep = json.load(open(path))
    allpaths = sorted(p for p in os.listdir(os.path.dirname(path)) if p.endswith(".json"))
    nxt = [p for p in allpaths if p.startswith(f"{ep['num'] + 1:02d}_")]
    ep["next"] = json.load(open(os.path.join(os.path.dirname(path), nxt[0])))["key"] if nxt else None
    bid = os.path.splitext(os.path.basename(path))[0]
    od = os.path.join(ROOT, "build", bid)
    os.makedirs(od, exist_ok=True)

    dry, _ = layout(ep, dry=True)
    reqs = list(dict.fromkeys(dry.reqs))
    print(f"[{bid}] tts: {len(reqs)} clips", flush=True)
    tts.synth_many(reqs)
    b, key = layout(ep, dry=False)
    dur, mouth = mix(b, key, os.path.join(od, "audio.wav"))
    tl = {"ep": ep, "fps": FPS, "duration": round(dur, 3), "scenes": b.scenes, "subs": b.subs, "mouth": mouth}
    with open(os.path.join(od, "timeline.json"), "w") as f:
        json.dump(tl, f, ensure_ascii=False)
    print(f"[{bid}] built: {dur:.1f}s, {len(b.scenes)} scenes, {len(b.subs)} lines", flush=True)


if __name__ == "__main__":
    for p in sys.argv[1:]:
        build(p)
