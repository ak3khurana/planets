"""Mix a scene's audio plan (exported by the timeline) into a 48 kHz stereo WAV.

python3 mix.py <plan.json> <out.wav>

Buses: dialogue (with a little room reverb), music (ducked under dialogue), effects and ambience.
The master is loudness-matched to about -16 LUFS-ish (RMS of the dialogue) and peak-limited at -1 dBFS.
"""
import json
import os
import subprocess
import sys
import tempfile
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(HERE)
SR = 48000
VOICE = os.path.join(STUDIO, "cache", "voice")
SFX = os.path.join(HERE, "sfx")
MUSIC = os.path.join(HERE, "music")


def load(path, rate=1.0, tempo=1.0):
    """Load as float stereo at 48 kHz. rate changes speed and pitch; tempo changes speed only."""
    if rate != 1.0 or tempo != 1.0 or not path.endswith(".wav"):
        fd, tmp = tempfile.mkstemp(suffix=".wav")
        os.close(fd)
        af = []
        if rate != 1.0:
            af.append(f"asetrate={int(SR * rate)},aresample={SR}")
        if tempo != 1.0:
            t = tempo
            while t > 2.0:
                af.append("atempo=2.0"); t /= 2.0
            af.append(f"atempo={t:.4f}")
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ar", str(SR)] + (["-af", ",".join(af)] if af else []) + [tmp]
        subprocess.run(cmd, check=True)
        x, sr = sf.read(tmp, always_2d=True)
        os.remove(tmp)
    else:
        x, sr = sf.read(path, always_2d=True)
        if sr != SR:
            return load(path + "", rate, tempo) if False else _resample(x, sr)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    return x[:, :2].astype(np.float64)


def _resample(x, sr):
    from scipy.signal import resample_poly
    from math import gcd
    g = gcd(SR, sr)
    return resample_poly(x, SR // g, sr // g, axis=0)


# ---------------------------------------------------------------- synthesized stand-ins (used only if a file is missing)
def synth(name, dur=None):
    rng = np.random.default_rng(abs(hash(name)) % 2 ** 32)
    def env(n, a, d):
        t = np.arange(n) / SR
        return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    def noise(n):
        return rng.standard_normal(n)
    def bp(x, lo, hi):
        return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
    def lp(x, f):
        return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
    if name.startswith("rain"):
        n = int((dur or 20) * SR)
        x = bp(noise(n), 800, 9000) * 0.15
        drops = rng.integers(0, n - 2000, int(n / SR * 60))
        for d in drops:
            x[d:d + 600] += bp(noise(600), 2000, 6000) * env(600, 0.0005, 0.004) * rng.uniform(0.1, 0.4)
        return x
    if name.startswith("thunder"):
        n = int(5 * SR)
        x = lp(noise(n), 220 if "far" in name else 600) * env(n, 0.005 if "crack" in name else 0.3, 1.4)
        if "crack" in name:
            x[:int(0.25 * SR)] += bp(noise(int(0.25 * SR)), 1500, 8000) * env(int(0.25 * SR), 0.001, 0.05) * 2
        return x
    if name == "spark_pop":
        n = int(0.6 * SR)
        x = bp(noise(n), 1500, 12000) * env(n, 0.0005, 0.03) * 2
        x[:int(0.08 * SR)] += lp(noise(int(0.08 * SR)), 300) * 3
        return x
    if name == "electric_hum":
        n = int(2.5 * SR); t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * 60 * k * t) / k for k in range(1, 12)) * 0.3
        x *= (1 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * t))) * np.minimum(1, t / 0.2) * np.minimum(1, (2.5 - t) / 0.3)
        return x
    if name == "click_switch":
        n = int(0.08 * SR)
        return bp(noise(n), 2000, 8000) * env(n, 0.0002, 0.006) * 2
    if name == "whoosh":
        n = int(0.6 * SR); t = np.arange(n) / SR
        return bp(noise(n), 500, 4000) * np.sin(np.pi * t / 0.6) ** 2
    if name == "sizzle":
        n = int(1.2 * SR); t = np.arange(n) / SR
        return bp(noise(n), 3000, 12000) * np.minimum(1, t / 0.05) * np.exp(-t / 0.6) * 0.8
    if name == "drumroll":
        n = int(2.2 * SR); x = np.zeros(n)
        for i, s in enumerate(range(0, n - 3000, int(SR / 16))):
            x[s:s + 3000] += bp(noise(3000), 150, 5000) * env(3000, 0.0005, 0.02) * (0.5 + 0.5 * i / 35)
        return x
    if name == "chime":
        n = int(2.5 * SR); t = np.arange(n) / SR
        return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in [(1568, 1.2), (2349, 0.8), (3136, 0.5)]) * 0.3
    if name.startswith("dog_bark"):
        n = int(0.35 * SR); t = np.arange(n) / SR
        f0 = 520 if name == "dog_bark" else 600
        f = f0 * (1 + 0.3 * np.exp(-t / 0.05))
        ph = 2 * np.cumsum(np.pi * f / SR)
        x = np.sign(np.sin(ph)) * 0.3 + bp(noise(n), 800, 3000) * 0.4
        return bp(x, 400, 3500) * env(n, 0.005, 0.08)
    if name == "dog_whine":
        n = int(0.9 * SR); t = np.arange(n) / SR
        f = 900 - 300 * t
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.9) * 0.3
    if name == "dog_growl":
        n = int(1.4 * SR); t = np.arange(n) / SR
        f = 95 + 15 * np.sin(2 * np.pi * 3 * t)
        buzz = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
        x = bp(buzz * 0.5 + noise(n) * 0.3, 120, 1400)
        return x * np.minimum(1, t / 0.15) * np.minimum(1, (1.4 - t) / 0.3)
    if name == "lie_buzz":
        n = int(0.55 * SR); t = np.arange(n) / SR
        x = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (110, 116.5)) * 0.4
        return lp(x, 2500) * np.minimum(1, t / 0.01) * np.minimum(1, (0.55 - t) / 0.05)
    if name == "drakon_breath":
        n = int(2.6 * SR); t = np.arange(n) / SR
        x = lp(noise(n), 500) * np.sin(np.pi * np.clip(t / 2.6, 0, 1)) ** 1.5
        return x + lp(noise(n), 120) * np.sin(np.pi * t / 2.6) * 1.5
    if name in ("door_open", "door_close", "creak"):
        n = int((0.9 if name != "door_close" else 0.5) * SR); t = np.arange(n) / SR
        x = np.zeros(n)
        if name != "door_close":
            f = 420 + 180 * np.sin(2 * np.pi * 1.3 * t)
            x += bp(np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + noise(n) * 0.5), 300, 2500) * 0.4 * np.sin(np.pi * t / t[-1])
        if name != "creak":
            s = 0 if name == "door_close" else int(0.7 * SR)
            m = min(n - s, int(0.25 * SR))
            x[s:s + m] += lp(noise(m), 300) * env(m, 0.001, 0.06) * 2.5
        return x
    if name == "book_close":
        n = int(0.3 * SR)
        return lp(noise(n), 900) * env(n, 0.0008, 0.03) * 2
    if name == "heartbeat":
        n = int(2.0 * SR); x = np.zeros(n); t = np.arange(int(0.18 * SR)) / SR
        thump = np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.05)
        for k in range(2):
            for s in (0.0, 0.28):
                i = int((k * 1.0 + s) * SR)
                x[i:i + len(thump)] += thump * (1 if s == 0 else 0.7)
        return lp(x, 200)
    if name == "match_strike":
        n = int(0.8 * SR); t = np.arange(n) / SR
        return bp(noise(n), 1500, 9000) * np.exp(-t / 0.12) + bp(noise(n), 300, 2000) * np.minimum(1, t / 0.1) * np.exp(-t / 0.4) * 0.3
    if name == "page_flip":
        n = int(0.35 * SR); t = np.arange(n) / SR
        return bp(noise(n), 1500, 8000) * np.sin(np.pi * t / 0.35) ** 2 * 0.8
    if name.startswith("wind"):
        n = int((dur or 10) * SR); t = np.arange(n) / SR
        return bp(noise(n), 200, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t))
    if name == "screech":
        n = int(0.9 * SR); t = np.arange(n) / SR
        f = 2200 + 900 * np.sin(np.pi * t / 0.9) - 600 * t
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sign(np.sin(3 * ph))) * (1 + 0.4 * np.sin(2 * np.pi * 38 * t))
        return bp(x + noise(n) * 0.3, 900, 7000) * np.minimum(1, t / 0.03) * np.minimum(1, (0.9 - t) / 0.2) * 0.5
    if name == "boing":
        n = int(0.5 * SR); t = np.arange(n) / SR
        f = 180 + 260 * np.exp(-t / 0.08) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.2)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) * 0.8
    if name == "bonk":
        n = int(0.5 * SR); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * 320 * t) * np.exp(-t / 0.06) + np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.03) * 0.5
        return x + lp(noise(n), 900) * np.exp(-t / 0.02)
    if name == "splash":   # a burst of water out of the Map, then droplets pattering down
        n = int(1.6 * SR); t = np.arange(n) / SR
        x = bp(noise(n), 250, 7000) * env(n, 0.004, 0.22) * 1.2 + lp(noise(n), 300) * env(n, 0.01, 0.15) * 0.8
        for _ in range(60):
            i = int(rng.uniform(0.08, 1.4) * SR); m = int(0.03 * SR)
            if i + m < n:
                f = rng.uniform(900, 2600); tt = np.arange(m) / SR
                x[i:i + m] += np.sin(2 * np.pi * f * tt * (1 + 2.5 * tt / 0.03)) * np.exp(-tt / 0.008) * rng.uniform(0.05, 0.25) * np.exp(-t[i] / 0.7)
        return x
    if name == "birds_morning":   # chirps and the odd trill, scattered
        n = int((dur or 10) * SR); x = np.zeros(n)
        k = 0.0
        while k < n / SR - 1:
            k += rng.uniform(0.25, 1.1)
            f0 = rng.uniform(2600, 4200); reps = int(rng.integers(1, 5)); gap = rng.uniform(0.07, 0.13); L = rng.uniform(0.05, 0.11)
            for r in range(reps):
                i = int((k + r * gap) * SR); m = int(L * SR)
                if i + m >= n:
                    break
                tt = np.arange(m) / SR
                f = f0 * (1 + 0.35 * np.sin(np.pi * tt / L)) * (1.1 if r % 2 else 1.0)
                x[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / L) ** 2 * rng.uniform(0.15, 0.45)
        return x
    if name == "truck_away":   # a diesel idling, a gear change, then pulling away down the street
        n = int((dur or 7) * SR); t = np.arange(n) / SR; T = n / SR
        f = 48 + 14 * np.clip((t - 0.8) / 2.0, 0, 1) - 8 * np.clip((t - 2.9) / 0.4, 0, 1) + 10 * np.clip((t - 3.3) / 2.5, 0, 1)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(h * ph) / h ** 0.7 for h in range(1, 9)) * (1 + 0.35 * np.sin(ph * 0.5))
        x = lp(x, 900) + lp(noise(n), 500) * 0.5
        amp = np.clip(t / 0.3, 0, 1) * np.clip(1 - (t - 1.2) / (T - 1.2), 0.02, 1) ** 1.6
        return x * amp * 0.5
    if name == "rustle":   # leaves parting in the hedge
        n = int(1.2 * SR); t = np.arange(n) / SR
        am = np.abs(lp(noise(n), 18)); am /= am.max() or 1
        return bp(noise(n), 1400, 7500) * am * np.sin(np.pi * t / 1.2) * 0.6
    if name == "chains":   # iron chain links rattling as the sign swings: clinks with ringing, inharmonic partials
        n = int(1.4 * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for k in range(14):
            i = int((0.04 + k * 0.08 + rng.uniform(-0.02, 0.02)) * SR); m = int(0.25 * SR)
            if i + m >= n:
                break
            tt = np.arange(m) / SR; f = rng.uniform(2100, 3600)
            c = sum(np.sin(2 * np.pi * f * r * tt) / (1 + j) for j, r in enumerate((1.0, 2.76, 5.4, 8.93)))
            x[i:i + m] += (c * np.exp(-tt / 0.04) + bp(noise(m), 3000, 9000) * np.exp(-tt / 0.006) * 0.6) * np.exp(-k * 0.12) * rng.uniform(0.5, 1)
        return x
    if name == "pins":   # a bowling strike: one deep thud, then a clatter of wooden pins
        n = int(1.3 * SR); t = np.arange(n) / SR; x = np.zeros(n)
        x += (np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.09) + lp(noise(n), 400) * np.exp(-t / 0.05)) * 0.9
        for _ in range(26):
            i = int(rng.uniform(0.04, 0.9) ** 1.6 * SR); m = int(0.09 * SR); tt = np.arange(m) / SR
            f = rng.uniform(700, 1500)
            x[i:i + m] += (np.sin(2 * np.pi * f * tt) * 0.6 + bp(noise(m), 1500, 5000) * 0.5) * np.exp(-tt / 0.025) * rng.uniform(0.25, 0.7)
        return x * 0.8
    if name == "chatter":   # teeth chattering with cold: quick light clicks in little bursts
        n = int(1.6 * SR); x = np.zeros(n)
        tk = 0.0
        while tk < 1.5:
            i = int(tk * SR); m = int(0.012 * SR)
            x[i:i + m] += bp(noise(m), 2500, 7000) * env(m, 0.0005, 0.003) * rng.uniform(0.4, 0.8)
            tk += rng.uniform(0.045, 0.07) + (0.18 if rng.uniform() < 0.12 else 0)
        return x
    if name == "ice_crack":   # a sharp crack that runs, then a low groan under the ice
        n = int(2.2 * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for _ in range(40):
            i = int(rng.uniform(0, 0.5) ** 1.3 * SR); m = int(0.03 * SR)
            x[i:i + m] += bp(noise(m), 1500, 9000) * env(m, 0.0003, 0.006) * rng.uniform(0.4, 1.0)
        x += np.sin(2 * np.pi * (55 + 12 * np.sin(2 * np.pi * 0.7 * t)) * t) * env(n, 0.2, 0.9) * 0.45
        return x
    if name == "slide":
        n = int(1.4 * SR); t = np.arange(n) / SR
        return bp(noise(n), 1200, 6000) * np.sin(np.pi * t / 1.4) * 0.5
    if name == "flap":
        n = int(0.8 * SR); x = np.zeros(n)
        for k in range(4):
            i = int(k * 0.18 * SR); m = int(0.12 * SR)
            x[i:i + m] += lp(noise(m), 700) * env(m, 0.01, 0.04)
        return x
    if name in ("plink", "plink_glass", "pat_paper"):
        # a water drop: the click of impact, then the tiny air bubble it traps ringing and rising in pitch
        n = int(0.35 * SR); t = np.arange(n) / SR
        f = {"plink": 1100, "plink_glass": 1500, "pat_paper": 700}[name]
        bub = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * (1 - np.exp(-t / 0.018)))) / SR) * np.exp(-t / 0.035)
        click = bp(noise(n), 2500, 9000) * env(n, 0.0002, 0.0025)
        x = bub * (0.25 if name == "pat_paper" else 0.8) + click * 0.6
        if name == "plink_glass":   # and the glass rings, faint and high
            x += sum(np.sin(2 * np.pi * 3150 * r * t) / (1 + j) for j, r in enumerate((1.0, 2.32, 4.25))) * np.exp(-t / 0.09) * 0.25
        if name == "pat_paper":     # a dull pat into wet card
            x += lp(noise(n), 1200) * env(n, 0.0005, 0.012) * 1.2
        return x
    if name == "keys_jingle":   # a big ring of keys bouncing on a belt, one jangle a step
        n = int((dur or 2.0) * SR); x = np.zeros(n); k = 0.0
        while k < (dur or 2.0) - 0.1:
            i = int(k * SR)
            for _ in range(int(rng.integers(2, 5))):
                f = rng.uniform(2800, 7200); j = i + int(rng.uniform(0, 0.03) * SR); m = min(n - j, int(0.25 * SR))
                if m <= 0: continue
                tt = np.arange(m) / SR
                x[j:j + m] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / rng.uniform(0.03, 0.09)) * rng.uniform(0.3, 1)
            k += rng.uniform(0.17, 0.26)
        return bp(x, 1800, 9000) * 0.4
    if name == "wheel_squeak":   # mop-bucket casters: a low rumble and a rhythmic squeak
        n = int((dur or 3.0) * SR); t = np.arange(n) / SR
        rum = lp(noise(n), 180) * 0.5
        sq = np.sin(2 * np.pi * (1900 + 250 * np.sin(2 * np.pi * 0.7 * t)) * t) * np.clip(np.sin(2 * np.pi * 2.6 * t), 0, 1) ** 6 * 0.25
        return (rum + sq) * np.minimum(1, t / 0.1) * np.minimum(1, (t[-1] - t) / 0.2 + 1e-3)
    if name == "walkie_chirp":   # press-to-talk: a short double beep, then the squelch
        n = int(0.45 * SR); t = np.arange(n) / SR
        beep = np.sin(2 * np.pi * 1450 * t) * ((t < 0.06) | ((t > 0.09) & (t < 0.14)))
        sq = bp(noise(n), 900, 3800) * np.exp(-np.maximum(0, t - 0.16) / 0.06) * (t > 0.16) * 0.6
        return beep * 0.5 + sq
    if name == "walkie_reply":   # a garbled radio voice answering: chopped, band-limited, no words
        n = int((dur or 1.6) * SR); t = np.arange(n) / SR
        syl = np.clip(np.sin(2 * np.pi * 4.3 * t + 2 * np.sin(2 * np.pi * 1.1 * t)), 0, 1) ** 2
        v = bp(noise(n), 500, 2600) * 0.5 + np.sin(2 * np.pi * (180 + 40 * np.sin(2 * np.pi * 3 * t)) * t) * 0.4
        x = np.tanh(v * syl * 2.5) * 0.5
        x[: int(0.05 * SR)] += bp(noise(int(0.05 * SR)), 900, 3800) * 0.5
        return bp(x, 400, 3200)
    if name == "map_hum":   # the Map waking: a low golden drone with a slow shimmer on top
        n = int((dur or 5.0) * SR); t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f * t + ph) * a for f, ph, a in ((73.4, 0, 0.5), (110.0, 1, 0.35), (146.8, 2, 0.25), (220.0, 0.5, 0.12)))
        x = x * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * t))
        sh = bp(noise(n), 3000, 8000) * 0.05 * (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * t))
        return (x + sh) * np.minimum(1, t / 1.2) * np.minimum(1, (t[-1] - t) / 0.8 + 1e-3)
    if name == "pa_chime":   # the school PA's two-tone "ding-dong", a little boxy
        n = int(2.6 * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for k, f in enumerate((784.0, 622.3)):
            i = int(k * 0.5 * SR); tt = t[:n - i]
            x[i:] += sum(np.sin(2 * np.pi * f * r * tt) * a for r, a in ((1, 1), (2, 0.25), (3.01, 0.12))) * np.exp(-tt / 0.7)
        return bp(x, 300, 4000)
    if name == "gym_walla":   # a gym full of families: real voices turned backwards and blurred, so no word is ever heard
        n = int((dur or 30) * SR); x = np.zeros(n)
        files = sorted(f for f in os.listdir(VOICE) if f.endswith(".wav"))
        if files:
            pick = rng.choice(len(files), size=min(36, len(files)), replace=False)
            for j, k in enumerate(pick):
                v = load(os.path.join(VOICE, files[k]), rate=rng.uniform(0.92, 1.08)).mean(axis=1)[::-1]
                v = lp(v, 2600)
                v = v[:n]
                pos = int(rng.uniform(-0.5, 1.0) * n) % n
                m = min(len(v), n - pos); x[pos:pos + m] += v[:m] * rng.uniform(0.3, 0.8)
                if m < len(v):
                    x[:len(v) - m] += v[m:] * 0.5
        x = x + lp(noise(n), 300) * 0.02
        ir = room_ir(1.6, 2200)
        return fftconvolve(x, ir)[:n] * 0.6 + x * 0.4
    n = int(0.3 * SR)
    return bp(noise(n), 300, 3000) * env(n, 0.001, 0.05)


LIBRARY = os.path.join(os.path.dirname(STUDIO), "assets", "sfx")


def sfx(name, dur=None, rate=1.0):
    path = os.path.join(SFX, name + ".wav")
    if not os.path.exists(path):
        path = os.path.join(LIBRARY, name + ".wav")
    if os.path.exists(path):
        x = load(path, rate=rate or 1.0)
    else:
        x = synth(name, dur)
        x = np.repeat(x[:, None], 2, axis=1)
        if rate and rate != 1.0:
            idx = np.arange(0, len(x) - 1, rate)
            x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
        x = x / (np.abs(x).max() or 1) * 0.7
    if dur and len(x) < dur * SR:  # loop with crossfades
        n, xf = int(dur * SR), min(int(0.5 * SR), len(x) // 4)   # short clips: a shorter crossfade, so the loop advances
        out = np.zeros((n, 2)); pos = 0
        ramp = np.linspace(0, 1, xf)[:, None]
        while pos < n:
            seg = x.copy()
            if pos > 0:
                seg[:xf] *= ramp
            if len(seg) > xf:
                seg[-xf:] *= ramp[::-1]
            m = min(len(seg), n - pos)
            out[pos:pos + m] += seg[:m]
            pos += len(seg) - xf
        x = out
    elif dur:
        x = x[:int(dur * SR)].copy()
        f = min(int(0.3 * SR), len(x) // 2)   # a fade no longer than half the clip
        if f > 0: x[-f:] *= np.linspace(1, 0, f)[:, None]
    return x


def room_ir(seconds=0.45, bright=4000):
    rng = np.random.default_rng(7)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / (seconds / 5))
    ir = sosfilt(butter(2, bright, "low", fs=SR, output="sos"), ir)
    ir[:int(0.012 * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum())


def pitch(x, semis):
    """Resample to shift pitch (and length) by semis; formant shift is wanted for big villains."""
    r = 2 ** (semis / 12)
    idx = np.arange(0, len(x) - 1, r)
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], 1)


_IR = {}


def voice_fx(x, who, fx=None):
    if fx == "under":
        # rising up through the ice: the voice's own colour, muffled, in a vast cold cavern
        x = voice_fx(x, who, None)
        x = sosfilt(butter(2, 1900, "low", fs=SR, output="sos"), x, axis=0)
        ir = _IR.setdefault("cavern", room_ir(3.6, 1400))
        wet = np.stack([fftconvolve(x[:, c], ir) for c in range(2)], 1)
        out = np.zeros((len(wet), 2)); out[:len(x)] += x * 0.85
        return out + wet * 0.45
    if fx == "pa":
        # a school PA: thin, a touch of grit, and the gym answering back a beat later
        x = sosfilt(butter(3, [380, 3400], "band", fs=SR, output="sos"), x, axis=0)
        x = np.tanh(x * 2.0) / 2.0 * 1.6
        ir = _IR.setdefault("gym", room_ir(1.9, 2600))
        wet = np.stack([fftconvolve(x[:, c], ir) for c in range(2)], 1)
        out = np.zeros((len(wet) + int(0.16 * SR), 2)); out[:len(x)] += x
        out[int(0.16 * SR):int(0.16 * SR) + len(x)] += x * 0.28   # the slap off the far wall
        out[:len(wet)] += wet * 0.45
        return out
    if who == "drakon":
        # big, low, close and a little gritty, in a dark hall
        x = pitch(x, -3.5)
        sub = sosfilt(butter(2, 160, "low", fs=SR, output="sos"), x, axis=0)
        x = x + sub * 0.6
        x = np.tanh(x * 2.2) / 2.2
        ir = _IR.setdefault("hall", room_ir(1.8, 2500))
        wet = np.stack([fftconvolve(x[:, c], ir) for c in range(2)], 1)
        out = np.zeros((len(wet), 2)); out[:len(x)] += x
        return out + wet * 0.28
    if who == "narrator":
        ir = _IR.setdefault("warm", room_ir(1.1, 5000))
        wet = np.stack([fftconvolve(x[:, c], ir) for c in range(2)], 1)
        out = np.zeros((len(wet), 2)); out[:len(x)] += x
        return out + wet * 0.10
    if who in ("doubt", "fear", "pride"):
        x = np.tanh(x * 1.6) / 1.6
        return x
    if who == "selah":
        low = sosfilt(butter(2, 300, "low", fs=SR, output="sos"), x, axis=0)
        return x + low * 0.25
    return x


def movavg(x, k):
    """Centered moving average (same length) in O(n), for long signals where np.convolve is too slow."""
    c = np.concatenate([[0.0], np.cumsum(x)])
    n = len(x); h = k // 2
    lo = np.clip(np.arange(n) - h, 0, n); hi = np.clip(np.arange(n) - h + k, 0, n)
    return (c[hi] - c[lo]) / k


def put(bus, x, t, gain=1.0):
    s = int(round(t * SR))
    if s < 0:
        x = x[-s:]; s = 0
    e = min(len(bus), s + len(x))
    if e > s:
        bus[s:e] += x[:e - s] * gain


def main(plan_path, out_path):
    plan = json.load(open(plan_path))
    dur = plan["dur"]
    n = int((dur + 0.5) * SR)
    dia, mus, fx = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2))
    voice_env = np.zeros(n)
    events = sorted(plan["events"], key=lambda e: e["t"])
    music_ev = [e for e in events if e["type"] == "music"]
    for e in events:
        if e["type"] == "voice":
            x = load(os.path.join(VOICE, e["file"] + ".wav"), rate=e.get("pitch") or 1.0, tempo=e.get("rate") or 1.0)
            x = voice_fx(x, (e.get("who") or "").lower(), e.get("fx"))
            put(dia, x, e["t"], e.get("gain", 1.0))
            s = int(e["t"] * SR)
            voice_env[max(0, s):min(n, s + len(x))] = 1
        elif e["type"] == "sfx":
            x = sfx(e["name"], e.get("dur"), e.get("rate") or 1.0)
            put(fx, x, e["t"], e.get("gain", 1.0))
    # music: each cue plays until it ends, the next cue starts (0.4 s crossfade) or a stop event fades it
    for i, e in enumerate(music_ev):
        if e["file"] == "stop":
            continue
        name = e["file"]
        path = os.path.join(MUSIC, name[4:] + ".wav") if name.startswith("cue:") else os.path.join(STUDIO, name)
        x = load(path)[int(e.get("offset", 0) * SR):]
        nxt = music_ev[i + 1] if i + 1 < len(music_ev) else None
        if e.get("loop") and (nxt or e.get("dur")):
            # a cue written to loop cleanly: repeat it until the next cue (or its duration)
            need = int(((nxt["t"] - e["t"] + 1.0) if nxt else e["dur"]) * SR)
            if need > len(x):
                # overlap each repeat onto the 2 s reverb tail of the one before, so the seam is seamless
                body = max(len(x) - int(2.0 * SR), SR)
                y = np.zeros((need + len(x), x.shape[1]))
                pos = 0
                while pos < need:
                    y[pos:pos + len(x)] += x
                    pos += body
                x = y[:need]
        end = len(x)
        if e.get("dur"):
            end = min(end, int(e["dur"] * SR))
        if nxt:
            fo = nxt.get("fadeOut", 0.4) if nxt["file"] == "stop" else 0.4
            end = min(end, int((nxt["t"] - e["t"] + fo) * SR))
            x = x[:end].copy()
            f = min(int(fo * SR), len(x))
            if f > 0:
                x[-f:] *= np.linspace(1, 0, f)[:, None]
        fi = int(e.get("fadeIn", 0.05) * SR)
        if fi > 0:
            x[:fi] *= np.linspace(0, 1, min(fi, len(x)))[:, None][:len(x[:fi])]
        put(mus, x, e["t"], e.get("gain", 0.5))
    # dialogue: high-pass, light compression, room
    sos = butter(2, 90, "high", fs=SR, output="sos")
    dia = sosfilt(sos, dia, axis=0)
    rms = np.sqrt(np.maximum(movavg(dia[:, 0] ** 2, 2400), 0)) + 1e-6
    thr = 0.12
    comp = np.where(rms > thr, (thr / rms) ** 0.35, 1.0)
    dia *= comp[:, None]
    ir = room_ir()
    wet = np.stack([fftconvolve(dia[:, c], ir)[:n] for c in range(2)], 1)
    dia = dia + wet * 0.12
    # duck music under dialogue (smooth 150 ms attack / 500 ms release)
    duck = np.clip(movavg(voice_env, int(0.3 * SR)) * 1.5, 0, 1)
    mus *= (1 - 0.55 * duck)[:, None]
    mix = dia * 1.0 + mus * 0.9 + fx * 0.8
    # loudness: put dialogue RMS near -20 dBFS, then limit peaks at -1 dBFS
    voiced = voice_env > 0
    ref = np.sqrt((dia[voiced] ** 2).mean()) if voiced.any() else np.sqrt((mix ** 2).mean())
    mix *= 0.1 / max(ref, 1e-6)
    peak = np.abs(mix).max(axis=1)
    lim = 0.89
    g = np.minimum(1, lim / np.maximum(peak, 1e-9))
    w = int(0.005 * SR)
    g = movavg(g, w)  # smooth the gain
    g = np.minimum.reduce([np.roll(g, s) for s in range(-w, w + 1, w // 4)])
    mix *= g[:, None]
    mix = np.clip(mix, -0.98, 0.98)
    sf.write(out_path, mix[:int(dur * SR)].astype(np.float32), SR, subtype="PCM_16")
    print(f"mixed {out_path}: {dur:.1f} s, peak {np.abs(mix).max():.2f}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
