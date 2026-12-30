"""Director: a small DSL in which an episode is written as staged action.

    F = Film("pilot")
    F.shot("garden_dusk", sky="dusk", actors={...}, cam=dict(fit="wide"))
    F.say("chhotu", "पर… मैंने बहुत अभ्यास किया है…", "small")
    F.act("bholu", "hops", 1.2)
    F.song("theme", who={...}, shots=[...])
    F.build("out_dir")    # -> mix.wav + timeline.json (for comp/render.js)

Timing comes from the performances themselves: every spoken line is voice-acted first and its real
duration advances the clock; songs come from studio/audio/produce.py with their exact line timing."""
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "audio"))
import act as ACT  # noqa: E402
import drums as D  # noqa: E402

SR = 44100
FPS = 24

# which voice speaks for which sprite
VOICE_OF = {"nani": "nani", "chhotu": "chhotu", "david": "chhotu", "bholu": "bholu", "goliath": "goliath",
            "baingan": "baingan", "saul": "baingan", "tinku": "tinku", "pinku": "pinku", "chinku": "chinku",
            "aloo": "aloo", "lahsun": "lahsun", "carrot": "soldier", "radish": "soldier", "chili": "chili"}


def sprite_of(actor_id):
    return re.sub(r"\d+$", "", actor_id)


# ---------------------------------------------------------------- visemes
def visemes_from_audio(y, fps=FPS):
    """Per video frame (open, round) from speech audio: energy for openness, F1/F2 balance for roundness."""
    hop = SR // fps
    n = len(y) // hop + 1
    y = np.pad(y, (0, n * hop + 2048 - len(y)))
    out = []
    win = np.hanning(2048)
    freqs = np.fft.rfftfreq(2048, 1 / SR)
    lo = (freqs > 250) & (freqs < 900)
    hi = (freqs > 1200) & (freqs < 3500)
    rms = np.array([np.sqrt(np.mean(y[i * hop:i * hop + hop] ** 2)) for i in range(n)])
    ref = np.percentile(rms[rms > 1e-4], 92) if (rms > 1e-4).any() else 1.0
    o_prev = 0.0
    for i in range(n):
        seg = y[i * hop: i * hop + 2048] * win
        sp = np.abs(np.fft.rfft(seg))
        o = float(np.clip((rms[i] / ref) ** 0.75, 0, 1))
        el, eh = sp[lo].sum(), sp[hi].sum()
        r = float(np.clip((el / (el + eh + 1e-9) - 0.62) * 3.2, 0, 1)) if o > 0.15 else 0.0
        o = max(o, o_prev * 0.55)  # release
        o_prev = o
        out.append([round(o, 2), round(r, 2)])
    return out


VOWEL_SHAPES = {"aa": (0.95, 0.05), "oo": (0.55, 0.95), "ee": (0.45, 0.0), "a": (0.7, 0.15)}


def vowel_class(syl):
    if re.search("[ाआ]", syl):
        return "aa"
    if re.search("[ोौुूओऔउऊ]", syl):
        return "oo"
    if re.search("[िीेैइईएऐ]", syl):
        return "ee"
    return "a"


def lyric_syllables(lyric):
    """'मे-रा पर-मेश्-वर' -> [(word_index, syllable)]"""
    out = []
    for wi, w in enumerate(lyric.split()):
        for s in w.split("-"):
            s2 = re.sub(r"[,.!?।;:—…'\"]", "", s)
            if s2:
                out.append((wi, s2))
    return out


def melody_tokens(mel):
    """-> list of (beat_offset, beats, is_rest) per token (melisma merged)."""
    out, b = [], 0.0
    for tok in mel.split():
        if tok.startswith("r:"):
            d = float(tok[2:])
            out.append((b, d, True))
        else:
            d = sum(float(p.split(":")[1]) for p in tok.split("+"))
            out.append((b, d, False))
        b += d
    return out


def sing_visemes(lyric, mel, spb, n_frames, t_offset=0.0, fps=FPS):
    """Mouth shapes for a sung line from its syllables and notes."""
    sy = lyric_syllables(lyric)
    toks = [t for t in melody_tokens(mel) if not t[2]]
    v = np.zeros((n_frames, 2))
    for (wi, s), (b, d, _) in zip(sy, toks):
        o, r = VOWEL_SHAPES[vowel_class(s)]
        if s.endswith(("ँ", "ं")):
            o *= 0.8
        t0 = t_offset + b * spb
        t1 = t0 + d * spb
        f0, f1 = int(t0 * fps), int(max(t0 + 0.08, t1 - 0.06) * fps)
        for f in range(max(0, f0), min(n_frames, f1 + 1)):
            k = min(1.0, (f - f0 + 1) / 2.0)
            wob = 0.06 * np.sin(f * 0.9)
            v[f] = [o * k * (0.88 + wob), r]
    return [[round(a, 2), round(b, 2)] for a, b in v]


def word_times(lyric, mel, t_line, spb):
    sy = lyric_syllables(lyric)
    toks = [t for t in melody_tokens(mel) if not t[2]]
    words = lyric.split()
    first = {}
    for (wi, s), (b, d, _) in zip(sy, toks):
        first.setdefault(wi, t_line + b * spb)
    return [[round(first.get(i, t_line), 3), re.sub(r"-", "", w)] for i, w in enumerate(words)]


# ---------------------------------------------------------------- film
class Film:
    def __init__(self, name, prefetch=False):
        self.name = name
        self.prefetch = prefetch
        self.lines = []         # collected (speaker, text, emotion) for TTS prefetch
        self.t = 0.0
        self.shots = []
        self.cur = None
        self.perfs, self.emotions, self.looks, self.actions = [], [], [], []
        self.captions, self.fx = [], []
        self.audio = []         # dict(kind, t, data|path, gain, pan, ...)
        self.music_spans = []   # (t0, t1, cue)
        self.amb_spans = []
        self.songs = []         # (t0, t1)
        self.room = "outdoor"
        self.markers = []

    # ---- shots
    def shot(self, set=None, sky="day", preset="day", actors=None, cam=None, trans=None, keep=False, particles=None,
             card=None, props=None, free=None, vignette=None, dof=None, silhouette=False, pdensity=None):
        prev = self.cur
        if prev is not None:
            prev["t1"] = self.t
        acts = []
        if keep and prev is not None:
            for a in prev["actors"]:
                b = dict(a)
                b["x"] = self._val(a, "x", self.t)
                b["d"] = self._val(a, "d", self.t)
                b["view"] = self._val(a, "view", self.t)
                if "z" in a.get("keys", {}):
                    b["z"] = self._val(a, "z", self.t)
                b["keys"] = {}
                acts.append(b)
            set = set or prev["set"]
            sky, preset = (sky if sky != "day" else prev["sky"]), (preset if preset != "day" else prev["preset"])
            particles = particles if particles is not None else prev.get("particles")
            props = props if props is not None else [dict(p) for p in prev.get("props", [])]
        for aid, spec in (actors or {}).items():
            acts = [a for a in acts if a["id"] != aid]
            if spec is None:
                continue
            x, d = spec[0], spec[1]
            view = spec[2] if len(spec) > 2 else "f"
            extra = spec[3] if len(spec) > 3 else {}
            acts.append(dict(id=aid, sprite=extra.get("sprite", sprite_of(aid)), x=x, d=d, view=view, keys={},
                             scale=extra.get("scale", 1.0), emotion=extra.get("emotion", "neutral"),
                             look=extra.get("look", "cam"), tweak=extra.get("tweak", TWEAKS.get(sprite_of(aid)))))
            for k in ("z", "t0", "t1"):
                if k in extra:
                    acts[-1][k] = extra[k]
            # a shot's stated emotion / gaze takes over from whatever the actor felt earlier
            if "emotion" in extra:
                self.emotions.append(dict(actor=aid, t=round(self.t, 3), e=extra["emotion"]))
            if "look" in extra:
                self.looks.append(dict(actor=aid, t=round(self.t, 3), target=extra["look"]))
        s = dict(t0=self.t, t1=self.t + 1, set=set, sky=sky, preset=preset, actors=acts, particles=particles,
                 cam=[], trans=dict(type=trans[0], dur=trans[1]) if isinstance(trans, tuple) else (dict(type=trans, dur=0.6) if trans else None),
                 props=props or [], free=free or [], card=card)
        if vignette is not None:
            s["vignette"] = vignette
        if dof is not None:
            s["dof"] = dof
        if silhouette:
            s["silhouette"] = True
        if pdensity:
            s["pdensity"] = pdensity
        self.shots.append(s)
        self.cur = s
        self.cam(**(cam or dict(fit="wide")))
        return s

    def card(self, card, dur=None, trans=None, **kw):
        s = self.shot(card=card, trans=trans, **kw)
        if dur:
            self.wait(dur)
        return s

    def _actor(self, aid):
        for a in self.cur["actors"]:
            if a["id"] == aid:
                return a
        raise KeyError(f"actor {aid} not in shot at t={self.t:.2f}")

    def _val(self, a, prop, t):
        ks = a["keys"].get(prop)
        v = a[prop]
        if ks:
            for k in ks:
                if k[0] <= t:
                    v = k[1]
        return v

    def cam(self, fit="wide", on=None, t=None, ease="inout", **kw):
        key = dict(t=round(self.t if t is None else t, 3), fit=fit, on=on or [], ease=ease, **kw)
        if fit == "wide" and not on:
            key["on"] = []
        self.cur["cam"].append(key)

    def push(self, fit, on=None, dur=2.0, **kw):
        """camera move: hold the current framing now, arrive at the new framing after dur."""
        last = dict(self.cur["cam"][-1])
        last["t"] = round(self.t, 3)
        self.cur["cam"].append(last)
        self.cam(fit, on, t=self.t + dur, **kw)

    # ---- performance
    def say(self, who, text, emotion="neutral", act=None, look=None, pause=0.32, voice=None, caption=None, listen=True, gain=1.0):
        whos = who if isinstance(who, list) else [who]
        spk = voice or VOICE_OF[sprite_of(whos[0])]
        if self.prefetch:
            self.lines.append((spk, text, emotion))
            self.t += 0.1 * len(text) + pause
            return
        y = ACT.act(spk, text, emotion)
        d = len(y) / SR
        self.audio.append(dict(kind="dialogue", t=self.t, data=y, gain=gain, room=self.room, text=text, who=spk, actor=whos[0], actors=list(whos), dur=d))
        vis = visemes_from_audio(y)
        on_screen = [a["id"] for a in self.cur["actors"]] if self.cur and not self.cur.get("card") else []
        for w in whos:
            if w in on_screen:
                self.perfs.append(dict(actor=w, t0=round(self.t, 3), t1=round(self.t + d, 3), kind="talk", v=vis))
                self.emotions.append(dict(actor=w, t=round(self.t, 3), e=emotion))
                if look is not None:
                    self.looks.append(dict(actor=w, t=round(self.t, 3), target=look))
                if act:
                    kind, dur, kw = (act, 0.7, {}) if isinstance(act, str) else (act[0], act[1], act[2] if len(act) > 2 else {})
                    self.actions.append(dict(actor=w, t=round(self.t, 3), kind=kind, dur=dur, **kw))
        if listen and whos[0] in on_screen:
            for o in on_screen:
                if o not in whos:
                    self.looks.append(dict(actor=o, t=round(self.t + 0.15, 3), target=whos[0]))
        if caption:
            self.captions.append(dict(kind="verse", t0=round(self.t, 3), t1=round(self.t + d + 1.0, 3), text=caption[0], ref=caption[1] if len(caption) > 1 else None))
        self.t += d + pause

    def vo(self, text, emotion="warm", pause=0.45, caption=None):
        if self.prefetch:
            self.lines.append(("nani", text, emotion))
            self.t += 0.09 * len(text) + pause
            return
        y = ACT.act("nani", text, emotion)
        d = len(y) / SR
        self.audio.append(dict(kind="dialogue", t=self.t, data=y, gain=1.0, room="vo", text=text, who="narrator", actor="narrator", dur=d))
        if caption:
            self.captions.append(dict(kind="verse", t0=round(self.t, 3), t1=round(self.t + d + 1.2, 3), text=caption[0], ref=caption[1] if len(caption) > 1 else None, top=False))
        self.t += d + pause

    def emote(self, who, e, dt=0.0):
        for w in (who if isinstance(who, list) else [who]):
            self.emotions.append(dict(actor=w, t=round(self.t + dt, 3), e=e))

    def look(self, who, target, dt=0.0):
        for w in (who if isinstance(who, list) else [who]):
            self.looks.append(dict(actor=w, t=round(self.t + dt, 3), target=target))

    def act(self, who, kind, dur=0.7, dt=0.0, wait=False, **kw):
        for w in (who if isinstance(who, list) else [who]):
            self.actions.append(dict(actor=w, t=round(self.t + dt, 3), kind=kind, dur=dur, **kw))
        if wait:
            self.t += dur + dt

    def move(self, who, x=None, d=None, dur=1.0, hop=True, face=True, dt=0.0, ease="inout", wait=False):
        a = self._actor(who)
        t0 = self.t + dt
        x0, d0 = self._val(a, "x", t0), self._val(a, "d", t0)
        x1 = x0 if x is None else x
        d1 = d0 if d is None else d
        a["keys"].setdefault("x", [[round(t0, 3), x0]]).extend([[round(t0, 3), x0], [round(t0 + dur, 3), x1, ease]])
        a["keys"].setdefault("d", [[round(t0, 3), d0]]).extend([[round(t0, 3), d0], [round(t0 + dur, 3), d1, ease]])
        a["keys"]["x"].sort(key=lambda k: k[0])
        a["keys"]["d"].sort(key=lambda k: k[0])
        if face and abs(x1 - x0) > 0.2:
            self.view(who, "r" if x1 > x0 else "l", dt=dt)
        if hop:
            self.actions.append(dict(actor=who, t=round(t0, 3), kind="hops", dur=dur, amp=0.8, n=max(1, round(dur * 2.6))))
        if wait:
            self.t += dur + dt

    def lift(self, who, z, dur=0.6, dt=0.0, ease="out"):
        a = self._actor(who)
        t0 = round(self.t + dt, 3)
        z0 = self._val(a, "z", t0) if "z" in a["keys"] else a.get("z", 0.0)
        a["keys"].setdefault("z", [[0, a.get("z", 0.0)]]).extend([[t0, z0], [round(t0 + dur, 3), z, ease]])

    def big(self, text, dur=1.2, dt=0.0, pos=(0.82, 0.25), color="#FFC107", sub=None):
        c = dict(kind="big", t0=round(self.t + dt, 3), t1=round(self.t + dt + dur, 3), text=text, pos=list(pos), color=color)
        if sub:
            c["sub"] = sub      # a smaller line beneath, e.g. the digits under a Hindi numeral
        self.captions.append(c)

    def view(self, who, v, dt=0.0):
        a = self._actor(who)
        a["keys"].setdefault("view", [[0, a["view"]]]).append([round(self.t + dt, 3), v])
        self.actions.append(dict(actor=who, t=round(self.t + dt - 0.02, 3), kind="boing", dur=0.3, amp=0.35))

    def place(self, who, x=None, d=None, dt=0.0):
        a = self._actor(who)
        t0 = round(self.t + dt, 3)
        if x is not None:
            a["keys"].setdefault("x", [[0, a["x"]]]).extend([[t0 - 0.001, self._val(a, "x", t0)], [t0, x, "linear"]])
        if d is not None:
            a["keys"].setdefault("d", [[0, a["d"]]]).extend([[t0 - 0.001, self._val(a, "d", t0)], [t0, d, "linear"]])

    def prop(self, kind, on, off=(0.5, -0.5), rot=0.0, scale=1.0, layer="front", t0=None, t1=None, keys=None, **kw):
        p = dict(kind=kind, on=on, off=list(off), rot=rot, scale=scale, layer=layer, keys=keys or {}, **kw)
        if t0 is not None:
            p["t0"], p["t1"] = t0, t1
        self.cur["props"].append(p)
        return p

    def fly(self, kind, path, scale=1.0, spin=0.0, trail=False, ease="linear"):
        self.cur["free"].append(dict(kind=kind, path=[[round(self.t + p[0], 3), *p[1:]] for p in path], scale=scale, spin=spin, trail=trail, ease=ease))

    def effect(self, kind, dur, k=1.0, dt=0.0, fade=0.4):
        self.fx.append(dict(kind=kind, t0=round(self.t + dt, 3), t1=round(self.t + dt + dur, 3), k=k, fade=fade))

    def sfx(self, name, dt=0.0, gain=0.8, pan=0.0):
        if not self.prefetch:
            self.audio.append(dict(kind="sfx", t=self.t + dt, name=name, gain=gain, pan=pan))

    def music(self, cue, dur=None, gain=0.55):
        """Start an underscore cue now (ends at the next music() call, a song, or after dur)."""
        self.music_stop()
        self.music_spans.append([self.t, None if dur is None else self.t + dur, cue, gain])

    def music_stop(self):
        if self.music_spans and self.music_spans[-1][1] is None:
            self.music_spans[-1][1] = self.t

    def ambience(self, name, gain=0.18):
        if self.amb_spans and self.amb_spans[-1][1] is None:
            self.amb_spans[-1][1] = self.t
        if name:
            self.amb_spans.append([self.t, None, name, gain])

    def wait(self, s):
        self.t += s

    def mark(self, label):
        self.markers.append((round(self.t, 2), label))

    # ---- songs
    def song(self, key, who, shots=(), song_dir=None, gain=1.0, captions=True, sway=1.0, extra=None):
        """Play a produced song now. who: singer -> [actor ids]. shots: [(section, line_index_or_None, shot kwargs | callable)]"""
        self.music_stop()
        if self.prefetch:
            jp = os.path.join(song_dir, key + ".json")
            self.t += json.load(open(jp))["duration"] if os.path.exists(jp) else 60.0
            return
        js = json.load(open(os.path.join(song_dir, key + ".json")))
        from songs import SONGS
        spec = SONGS[key]
        spb = 60.0 / spec["bpm"]
        t0 = self.t
        self.audio.append(dict(kind="song", t=t0, path=os.path.join(song_dir, key + ".wav"), gain=gain))
        self.songs.append(dict(key=key, title=spec.get("title", key), t0=round(t0, 3), t1=round(t0 + js["duration"], 3)))
        # shots at section/line times
        sec_t = {s["name"]: s["start"] for s in js["sections"]}
        line_t = {}
        for ln in js["lines"]:
            line_t.setdefault(ln["section"], []).append(ln["start"])
        events = []
        for sh in shots:
            sec, li, fn = sh
            tt = sec_t[sec] if li is None else line_t[sec][li]
            events.append((tt, fn))
        events.sort(key=lambda e: e[0])
        # performances + captions per line
        line_specs = []
        for s in spec["sections"]:
            if s.get("inst"):
                continue
            for singer, lyric, mel in s["lines"]:
                line_specs.append((s["name"], singer, lyric, mel))
        assert len(line_specs) == len(js["lines"]), (len(line_specs), len(js["lines"]))
        pending = []
        for (sec, singer, lyric, mel), ln in zip(line_specs, js["lines"]):
            lt = t0 + ln["start"]
            dur = ln["end"] - ln["start"]
            nfr = int(dur * FPS) + 2
            vis = sing_visemes(lyric, mel, spb, nfr)
            pending.append((lt, singer, vis, dur))
            if captions:
                self.captions.append(dict(kind="lyric", t0=round(lt - 0.15, 3), t1=round(lt + dur, 3), words=word_times(lyric, mel, lt, spb)))
        # run the shot events and attach performances to whoever is on screen as that singer
        ei = 0
        for (lt, singer, vis, dur) in pending + [(t0 + js["duration"], None, None, 0)]:
            while ei < len(events) and t0 + events[ei][0] <= lt + 1e-6:
                self.t = t0 + events[ei][0]
                fn = events[ei][1]
                if callable(fn):
                    fn(self)
                else:
                    self.shot(**fn)
                ei += 1
            if singer is None:
                break
            on_screen = [a["id"] for a in self.cur["actors"]] if self.cur and not self.cur.get("card") else []
            for a in who.get(singer, [singer]):
                if a in on_screen or a == "*":
                    for aa in (on_screen if a == "*" else [a]):
                        self.perfs.append(dict(actor=aa, t0=round(lt, 3), t1=round(lt + dur, 3), kind="sing", bpm=spec["bpm"], v=vis, sway=sway))
        self.t = t0 + js["duration"]

    # ---- output
    def build(self, out_dir, song_dir, mix=True, captions_en=None):
        os.makedirs(out_dir, exist_ok=True)
        if self.cur is not None:
            self.cur["t1"] = self.t
        self.music_stop()
        if self.amb_spans and self.amb_spans[-1][1] is None:
            self.amb_spans[-1][1] = self.t
        dur = self.t
        tl = dict(fps=FPS, duration=round(dur, 3), shots=self.shots, perfs=self.perfs, emotions=self.emotions,
                  looks=self.looks, actions=self.actions, captions=self.captions, fx=self.fx, markers=self.markers, songs=self.songs)
        with open(os.path.join(out_dir, "timeline.json"), "w") as f:
            json.dump(tl, f, ensure_ascii=False)
        write_srt(self.audio, os.path.join(out_dir, "captions_hi.srt"))
        if captions_en:
            missing = sorted({a["text"] for a in self.audio if a.get("kind") == "dialogue" and a.get("text") and a["text"] not in captions_en})
            if missing:
                print("no English caption for:", *missing, sep="\n  ")
            write_srt(self.audio, os.path.join(out_dir, "captions_en.srt"), translate=captions_en)
        if mix:
            import mixer
            mixer.mix(self, os.path.join(out_dir, "mix.wav"), dur)
        return dur


def _cue_chunks(text, width=46, max_lines=2):
    """Split a caption into cues of at most max_lines lines of about width characters.  Lines break between
    phrases (after punctuation) where possible, long phrases break near their middle, and no line is left
    with a single short word."""
    import re
    phrases = [p for p in re.split(r"(?<=[।,;!?—…:])\s+", text.strip()) if p]

    # a line should not start with a word that leans on the one before it (postpositions, auxiliaries)
    lean = {"के", "की", "का", "को", "से", "में", "पर", "ने", "तक", "हुई", "हुआ", "हुए", "है", "हैं", "था", "थी", "थे",
            "हूँ", "हो", "भी", "नहीं", "लिए", "वाले", "वाली", "वाला", "सकते", "सकता", "रहा", "रही", "रहे", "दे", "दो", "दूँगा"}

    def split_long(p):
        if len(p) <= width:
            return [p]
        ws = p.split()
        if len(ws) < 2:
            return [p]
        # nor end on a genitive (के/की/का), which binds to the noun after it
        best = min(range(1, len(ws)), key=lambda k: abs(len(" ".join(ws[:k])) - len(p) / 2) + (14 if ws[k] in lean else 0)
                   + (10 if ws[k - 1] in ("के", "की", "का") else 0))
        return split_long(" ".join(ws[:best])) + split_long(" ".join(ws[best:]))

    parts = [q for p in phrases for q in split_long(p)]
    lines = []
    for q in parts:
        if lines and (len(lines[-1]) + 1 + len(q) <= width or len(q) < 10 and len(lines[-1]) + 1 + len(q) <= width * 1.3):
            lines[-1] = f"{lines[-1]} {q}"
        else:
            lines.append(q)
    # a short last line joins the one before it if that stays readable
    if len(lines) > 1 and len(lines[-1]) < 10 and len(lines[-2]) + 1 + len(lines[-1]) <= width * 1.3:
        lines[-2:] = [f"{lines[-2]} {lines[-1]}"]
    return ["\n".join(lines[i:i + max_lines]) for i in range(0, len(lines), max_lines)]


def write_srt(audio, path, translate=None):
    """Captions for YouTube, straight from the dialogue timeline.  Each spoken line becomes one or more cues
    of at most two short lines, timed in proportion to their length.  translate: optional {hindi: other}
    for a second language with the same timing (lines without a translation keep the Hindi)."""
    def ts(t):
        ms = int(round(t * 1000))
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
    lines = sorted((a for a in audio if a.get("kind") == "dialogue" and a.get("text")), key=lambda a: a["t"])
    # two voices saying the same words together (a chorus "आमीन!") make one caption, not two
    merged = []
    for a in lines:
        if merged and a["text"] == merged[-1]["text"] and a["t"] - merged[-1]["t"] < 0.5:
            m = merged[-1]
            m["dur"] = max(m["t"] + m["dur"], a["t"] + a["dur"]) - m["t"]
            continue
        merged.append(dict(t=a["t"], dur=a["dur"], text=a["text"]))
    lines = merged
    n = 0
    with open(path, "w", encoding="utf-8") as f:
        for i, a in enumerate(lines):
            t0, t1 = a["t"], a["t"] + a["dur"] + 0.25
            if i + 1 < len(lines):
                t1 = min(t1, lines[i + 1]["t"] - 0.02)
            t1 = max(t1, t0 + 0.6)          # overlapping voices: every caption stays up long enough to read
            text = (translate or {}).get(a["text"], a["text"])
            chunks = _cue_chunks(text)
            total = sum(len(c) for c in chunks)
            t = t0
            for c in chunks:
                te = t + (t1 - t0) * len(c) / total
                n += 1
                f.write(f"{n}\n{ts(t)} --> {ts(te - 0.01 if c is not chunks[-1] else te)}\n{c}\n\n")
                t = te


TWEAKS = {
    "david": dict(browGap=1.16), "goliath": dict(browGap=1.02, iris="#2a1408"), "nani": dict(browGap=1.45),
    "chhotu": dict(blush=0.25), "lamb": dict(noBrows=True), "saul": dict(browGap=1.25),
}
