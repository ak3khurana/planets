"""Shot engine: one Shot object per cut, with its timed lines, actors and camera.

blender -b --factory-startup -P blender/render_shot.py -- <shot_name> [--test t1,t2] [--scale 50]
"""
import json
import math
import os
import random
import wave

import array

import bpy

import anim as A

HERE = os.path.dirname(os.path.abspath(__file__))
PROD = os.path.dirname(HERE)
BUILD = os.path.join(PROD, "build")
FPS = 24


def envelope(wav_path):
    """Mouth-open values (0..1), one per frame, from a 16-bit mono wav (pure Python: no numpy in Blender)."""
    with wave.open(wav_path) as w:
        sr = w.getframerate()
        a = array.array("h", w.readframes(w.getnframes()))
    hop = sr // FPS
    rms = []
    for i in range(0, len(a), hop):
        seg = a[i:i + hop:4]
        rms.append(math.sqrt(sum(x * x for x in seg) / max(1, len(seg))) / 32768.0)
    loud = sorted(r for r in rms if r > 0.005)
    ref = loud[int(len(loud) * 0.9)] if loud else 1.0
    v = [min(1.2, r / max(ref, 1e-4)) for r in rms]
    v = [0.0 if x < 0.12 else x for x in v]
    sm = [(v[max(0, i - 1)] * 0.25 + v[i] * 0.5 + v[min(len(v) - 1, i + 1)] * 0.25) for i in range(len(v))]
    return [x ** 0.8 for x in sm]


class Line:
    def __init__(self, d, shot_start):
        self.id = d["id"]
        self.speaker = d["speaker"]
        self.caption = d["caption"]
        self.t0 = d["start"] - shot_start
        self.t1 = d["end"] - shot_start
        self.dur = d["dur"]
        self.wav = os.path.join(PROD, d["wav"])
        self.tags = d["tags"]


class Shot:
    def __init__(self, name):
        tl = json.load(open(os.path.join(BUILD, "timeline.json")))
        sh = next(s for s in tl["shots"] if s["name"] == name)
        self.name = name
        self.start = sh["start"]
        self.dur = sh["end"] - sh["start"]
        self.frames = max(1, sh["frames"])
        byid = {l["id"]: l for l in tl["lines"]}
        self.L = [Line(byid[i], self.start) for i in sh["lines"]]
        self.sfx = [dict(s, t=s["t"] - self.start) for s in tl["sfx"] if s["shot"] == name]
        self.cards = [dict(c, t=c["t"] - self.start) for c in tl["cards"] if c["shot"] == name]
        self.cast = {}            # speaker -> Actor
        self.cam = None
        self.step = 2             # animate on twos by default; action shots set 1
        self.transparent = False
        self.no_auto = set()      # actor names that skip auto acting
        random.seed(hash(name) % 10000)

    # -------- timing helpers
    def line(self, i):
        return self.L[i]

    def lines_of(self, speaker):
        return [l for l in self.L if l.speaker == speaker or (l.speaker == "PINCH_LUMI" and speaker in ("PINCH", "LUMI"))
                or (l.speaker == "ALL" and speaker in ("PINCH", "LUMI", "BEACON", "ZIP", "BRASS", "GILLY", "GULLY", "GUS"))]

    def word_t(self, i, word, k=0, end=False):
        """Shot time of the k-th occurrence of `word` in line i (from the speech-recognition word timings)."""
        if not hasattr(Shot, "_words"):
            p = os.path.join(BUILD, "words.json")
            Shot._words = json.load(open(p)) if os.path.exists(p) else {}
        l = self.L[i]
        hits = [w for w in Shot._words.get(l.id, []) if w[0].strip(".,!?;:'\"").lower() == word.lower()]
        if len(hits) > k:
            return l.t0 + hits[k][2 if end else 1]
        return None

    def sfx_t(self, name, k=0):
        hits = [s["t"] for s in self.sfx if s["name"] == name]
        return hits[k] if len(hits) > k else 0.0

    # -------- actors
    def add(self, speaker, actor):
        self.cast[speaker] = actor
        # resting face at frame 1, so later keys never leak backwards
        if actor.mouth_open is not None and actor.talk_style == "mouth":
            A.key_vis(actor.mouth_open, 0, False)
            for m, obj in actor.mouth_closed.items():
                A.key_vis(obj, 0, m == "smile")
        return actor

    def finish(self):
        """Lip-sync every visible speaker, then add blinks, breathing and talking bounce."""
        for sp, a in self.cast.items():
            for l in self.lines_of(sp):
                if "off" in l.tags:
                    continue
                env = envelope(l.wav)
                A.lipsync(a, l.t0, env, gain=1.1 if a.talk_style != "beak" else 1.0)
                if a.name not in self.no_auto and a.talk_style == "mouth":
                    A.bounce_talk(a, l.t0, l.t1, amount=0.015 if a.height < 2 else 0.0)
            if a.name not in self.no_auto and a.talk_style != "stache":
                A.auto_blink(a, 0, self.dur, seed=len(self.name))
        s = bpy.context.scene
        s.frame_start = 1
        s.frame_end = self.frames
        s.frame_step = self.step
        s.render.film_transparent = self.transparent
