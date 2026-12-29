"""Soundtrack: dialogue + original score + ambience + effects -> audio.wav; and SRT subtitles."""
import os
import subprocess

import numpy as np

from . import audio as AU
from . import tts

SR = AU.SR
SFX_GAIN = {"thunder": .8, "thunder_far": .55, "lightburst": .75, "roar": .7, "growl": .55, "bark": .6, "whoosh": .5,
            "magic": .35, "glow": .35, "chime": .4, "correct": .45, "thinkloop": .3, "powerdown": .5, "powerup": .45,
            "zap": .4, "snatch": .6, "hit": .6, "page": .45, "hiss": .3, "pop": .4, "rumble": .6, "whimper": .45, "tick": .4}
AMB_GAIN = {"rain": .10, "wind": .12, "deep": .16, "birds": .14, "night": .08}
MUSIC_GAIN = {"storm": .2, "villain": .22, "light": .24, "theme": .42, "credits": .38, "quiz": .17, "lab": .15,
              "memory": .16, "world": .16, "thread": .2, "wonder": .2, "mystery": .2, "home": .16, "garden": .17}


def cues(tl, key):
    out = []
    for s in tl["scenes"]:
        k = s.get(key)
        if out and out[-1][0] == k and abs(out[-1][2] - s["t0"]) < 0.01:
            out[-1][2] = s["t1"]
        else:
            out.append([k, s["t0"], s["t1"]])
    return [c for c in out if c[0]]


def build_audio(tl, build):
    n = int((tl["duration"] + 2) * SR)
    dia = np.zeros(n, np.float32)
    for ln in tl["says"]:
        pcm, _ = tts.load_clip(ln["who"], ln["key"])
        rms = np.sqrt(np.mean(pcm ** 2)) + 1e-9
        g = min(4.0, 0.11 / rms)
        AU.place(dia, pcm * g, ln["t0"])
    # speech envelope for ducking
    env = np.abs(dia)
    k = int(0.25 * SR)
    env = np.convolve(env[::100], np.ones(k // 100) / (k // 100), mode="same")
    env = np.repeat(env, 100)[:n]
    duck = 1 - 0.5 * np.clip(env / 0.05, 0, 1)
    mus = np.zeros(n, np.float32)
    for i, (name, t0, t1) in enumerate(cues(tl, "music")):
        d = t1 - t0 + 1.2
        y = AU.music(name, d, seed=i) * MUSIC_GAIN.get(name, .2)
        fi, fo = int(0.6 * SR), int(1.2 * SR)
        y[:fi] *= np.linspace(0, 1, fi)
        y[-fo:] *= np.linspace(1, 0, fo)
        AU.place(mus, y, t0)
        print(f"  music {name:8s} {d:6.1f}s", flush=True)
    amb = np.zeros(n, np.float32)
    for name, t0, t1 in cues(tl, "amb"):
        d = t1 - t0 + 1.0
        y = AU.ambience(name, d) * AMB_GAIN.get(name, .1)
        f = int(0.8 * SR)
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
        AU.place(amb, y, t0)
    fx = np.zeros(n, np.float32)
    cache = {}
    for s in tl["sfx"]:
        if s["name"] not in cache:
            cache[s["name"]] = AU.sfx(s["name"])
        AU.place(fx, cache[s["name"]] * SFX_GAIN.get(s["name"], .4) * s["gain"], s["t"])
    mix = dia + mus * duck + amb * (0.6 + 0.4 * duck) + fx
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix *= 0.89 / (np.max(np.abs(mix)) + 1e-9)
    stereo = np.stack([mix, mix], axis=1).astype(np.float32)
    raw = os.path.join(build, "audio.f32")
    stereo.tofile(raw)
    out = os.path.join(build, "audio.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw, out], check=True)
    os.remove(raw)
    print("wrote", out)
    return out


NAMES = {"narrator": "NARRATOR", "eb": "EB", "pear": "PEACE"}


def write_subtitles(tl, path):
    def ts(x):
        h, r = divmod(x, 3600)
        m, s = divmod(r, 60)
        return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int((s % 1) * 1000):03d}"
    with open(path, "w") as f:
        for i, ln in enumerate(tl["says"], 1):
            who = NAMES.get(ln["who"], ln["who"].upper())
            f.write(f"{i}\n{ts(ln['t0'])} --> {ts(ln['t1'] + 0.2)}\n{who}: {ln['text']}\n\n")
    print("wrote", path)
