"""Original underscore for an episode, generated from its timeline, then mixed under the narration.

    python3 music.py build/001

Writes build/001/{music.wav, mix.wav}.  Everything here is synthesized from
scratch (no samples, no borrowed melodies): a warm pad, a celesta that
arpeggiates the harmony, a soft bass, and a shimmer at key moments.  The
release version should commission a composer; this is a temp score that
sets the emotional map (dark → light → wonder → rest) for the animatic.
"""
import json, os, sys, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
BPM = 72
BEAT = 60 / BPM
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# harmonic plan (MIDI) in D: each chord lasts one bar of 4 beats
D, Bm, G, A, Fsm, Em, Asus, Dsus = ([50, 57, 62, 66, 69], [47, 54, 62, 66, 71], [43, 55, 62, 67, 71], [45, 57, 61, 64, 69],
                                     [42, 54, 61, 66, 69], [40, 55, 59, 64, 67], [45, 57, 62, 64, 69], [50, 57, 62, 64, 69])
DARK = [Dsus, Bm, G, Asus]                  # before light: suspended, unresolved
LIGHT = [D, Fsm, G, A, Bm, G, D, A]         # creation days
REST = [G, D, Em, A, G, D, Asus, D]         # seventh day, prayer


def env(n, a, r):
    e = np.ones(n, np.float32)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def pad_note(f, n, detune=0.004):
    t = np.arange(n) / SR
    out = np.zeros((2, n), np.float32)
    for k, amp in enumerate([1, .42, .22, .11, .06, .03], 1):
        for ch, d in ((0, -detune), (1, detune)):
            vib = 1 + 0.0015 * np.sin(2 * np.pi * (0.21 + 0.07 * ch) * t)
            out[ch] += amp * np.sin(2 * np.pi * f * k * (1 + d) * vib * t + rng.random() * 6.28)
    return out


def pluck(f, n):
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * f * t) + .28 * np.sin(4 * np.pi * f * t) + .08 * np.sin(2 * np.pi * 4.2 * f * t)
    e = np.minimum(t / 0.004, 1) * np.exp(-t / 0.95)
    return (tone * e).astype(np.float32)


def main(build):
    TL = json.load(open(os.path.join(build, "timeline.json")))
    total = TL["duration"]
    N = int(total * SR) + SR
    pad = np.zeros((2, N), np.float32)
    cel = np.zeros((2, N), np.float32)
    bass = np.zeros(N, np.float32)
    fx = np.zeros((2, N), np.float32)

    # which harmonic world are we in at time t?
    shots = TL["shots"]
    light_at = next(s["start"] for s in shots if s.get("scene") == "s01-light")
    rest_at = next(s["start"] for s in shots if s.get("scene") == "s08-rest")
    thread_at = next(s["start"] for s in shots if s.get("card") == "thread")
    pray_at = next(s["start"] for s in shots if s.get("label") == "Let's pray")
    end_at = next(s["start"] for s in shots if s.get("card") == "end")

    bar = 4 * BEAT
    t, i = 0.0, 0
    while t < total:
        if t < light_at - 0.01:
            prog, world = DARK, "dark"
        elif rest_at <= t < thread_at or t >= pray_at:
            prog, world = REST, "rest"
        else:
            prog, world = LIGHT, "light"
        chord = prog[i % len(prog)]
        s0, n = int(t * SR), int((bar + 2.2) * SR)
        e = env(n, 1.4 if world != "light" else 0.9, 2.0)
        for m in chord:
            pad[:, s0:s0 + n] += pad_note(hz(m), n)[:, : N - s0] * e[: N - s0] * (0.05 if world == "dark" else 0.06)
        bt = np.arange(n) / SR
        bass[s0:s0 + n] += (np.sin(2 * np.pi * hz(chord[0] - 12) * bt) * e * 0.16)[: N - s0]
        # celesta: none in the dark, eighth-note arpeggios in the light, sparse at rest
        if world != "dark" and not (t >= end_at - 0.5):
            tones = sorted(set([m + 24 for m in chord[1:]] + [chord[2] + 36]))
            pattern = [0, 2, 1, 3, 2, 4, 3, 1] if world == "light" else [0, 2, 4, 2]
            step = BEAT / 2 if world == "light" else BEAT
            for j, idx in enumerate(pattern):
                at = t + j * step + rng.normal(0, 0.006)
                m = tones[idx % len(tones)]
                pn = int(2.6 * SR)
                p = pluck(hz(m), pn) * (0.075 if j % 2 == 0 else 0.055) * rng.uniform(.85, 1.1)
                s = int(at * SR)
                pan = 0.5 + 0.35 * np.sin(j * 1.7 + i)
                seg = p[: max(0, N - s)]
                cel[0, s:s + len(seg)] += seg * (1 - pan)
                cel[1, s:s + len(seg)] += seg * pan
        t += bar
        i += 1

    # shimmer swells: the moment of light, each card, the "very good"
    moments = [light_at] + [s["start"] for s in shots if s.get("card")] + \
              [s["voice"] + s["vdur"] - 1.2 for s in shots if "very good" in s.get("text", "")]
    sos = butter(4, 5000, "hp", fs=SR, output="sos")
    for m in moments:
        n = int(5 * SR)
        noise = sosfilt(sos, rng.normal(0, 1, (2, n)).astype(np.float32))
        tt = np.arange(n) / SR
        e = np.where(tt < 1.6, (tt / 1.6) ** 3, np.exp(-(tt - 1.6) / 0.9))
        s = int(max(0, m - 1.6) * SR)
        seg = (noise * e * 0.05)[:, : max(0, N - s)]
        fx[:, s:s + seg.shape[1]] += seg

    mus = pad + cel + fx + bass[None, :]
    # simple room: decaying-noise impulse response
    irn = int(2.8 * SR)
    ir = rng.normal(0, 1, (2, irn)).astype(np.float32) * np.exp(-np.arange(irn) / SR / 0.75)[None, :]
    ir[:, : int(0.012 * SR)] = 0
    wet = np.stack([fftconvolve(mus[c], ir[c])[:N] for c in range(2)])
    wet *= np.abs(mus).max() / (np.abs(wet).max() or 1)
    mus = 0.75 * mus + 0.35 * wet
    # fade in/out
    mus[:, : int(2 * SR)] *= np.linspace(0, 1, int(2 * SR)) ** 2
    fade = int(4 * SR)
    end = int(total * SR)
    mus[:, end - fade:end] *= np.linspace(1, 0, fade) ** 2
    mus[:, end:] = 0
    mus /= np.abs(mus).max()

    # duck under the voice
    voice = np.zeros(N, np.float32)
    for s in shots:
        if "voice" in s:
            voice[int((s["voice"] - 0.25) * SR): int((s["voice"] + s["vdur"] + 0.2) * SR)] = 1
    k = int(0.5 * SR)
    voice = np.convolve(voice, np.ones(k) / k, mode="same")
    gain = 0.42 - 0.27 * voice  # 0.42 alone, 0.15 under speech

    with wave.open(os.path.join(build, "narration.wav")) as w:
        nar = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32767
    nar = np.pad(nar, (0, max(0, N - len(nar))))[:N]
    mix = mus * gain[None, :] + nar[None, :]
    mix *= 0.95 / np.abs(mix).max()

    def save(name, x):
        with wave.open(os.path.join(build, name), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(x[:, :end].T, -1, 1) * 32767).astype("<i2").tobytes())
    save("music.wav", mus * 0.42)
    save("mix.wav", mix)
    print("music + mix written", round(total, 1), "s")


if __name__ == "__main__":
    main(sys.argv[1])
