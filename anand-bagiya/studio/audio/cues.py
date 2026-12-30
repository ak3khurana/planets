"""Underscore: calm, gentle beds under the dialogue, rendered through FluidSynth.

Each style is a slow chord loop with soft instruments and an occasional short melody.  The music
sits quietly under the voices; it never competes with them."""
import hashlib
import os

import numpy as np

import arrange as A

SR = 44100
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "cache", "cues")

M = A.midi_of
STYLES = {
    # A calm palette only: soft piano, harp, flute, strings, music box.  No brass, drums, tuba or bassoon.
    # name: bpm, meter, chords, {ch: (program, vol, pan)}, motif (notes in beats from bar 0), pattern
    "calm":     dict(bpm=66, meter=4, chords=["F", "C", "Dm", "Bb"], inst={0: (A.FLUTE, 50, 70), 1: (A.PIANO, 72, 58), 2: (A.CELLO, 48, 64), 3: (A.SLOWSTR, 46, 64)},
                     motif=[("A4", 1), ("G4", 1), ("F4", 2)], pat="piano"),
    "pastoral": dict(bpm=72, meter=3, chords=["G", "C", "G", "D"], inst={0: (A.FLUTE, 54, 70), 1: (A.HARP, 78, 50), 2: (A.CELLO, 46, 64), 3: (A.SLOWSTR, 42, 64)},
                     motif=[("D5", 1), ("B4", 1), ("G4", 1), ("A4", 3)], pat="waltz"),
    "playful":  dict(bpm=88, meter=4, chords=["C", "F", "G", "C"], inst={0: (A.GLOCK, 46, 70), 1: (A.PIZZ, 66, 50), 2: (A.PIZZ, 58, 64)},
                     motif=[("G5", 0.5), ("E5", 0.5), ("C5", 1)], pat="pizz"),
    "night":    dict(bpm=60, meter=3, chords=["F", "Bb", "F", "C"], inst={0: (A.MUSICBOX, 50, 70), 1: (A.HARP, 62, 50), 2: (A.SLOWSTR, 46, 64), 3: (A.CHOIR, 28, 64)},
                     motif=[("C5", 1), ("F5", 1), ("G5", 1), ("A5", 3)], pat="waltz"),
    "sacred":   dict(bpm=56, meter=4, chords=["F", "Bb", "F", "C"], inst={1: (A.HARP, 58, 50), 2: (A.SLOWSTR, 62, 64), 3: (A.CHOIR, 44, 64)},
                     motif=None, pat="pad"),
    "suspense": dict(bpm=56, meter=4, chords=["Dm", "Dm", "Bb", "A"], inst={2: (A.CELLO, 58, 64), 3: (A.SLOWSTR, 50, 64)},
                     motif=None, pat="pad"),
    "hope":     dict(bpm=72, meter=4, chords=["C", "G", "Am", "F"], inst={0: (A.FLUTE, 52, 70), 1: (A.PIANO, 66, 58), 2: (A.CELLO, 50, 64), 3: (A.SLOWSTR, 50, 64)},
                     motif=[("E5", 1), ("D5", 1), ("C5", 2)], pat="piano"),
}


def cue(style, seconds, seed=0):
    """Render an underscore bed of the given length (stereo float32)."""
    key = hashlib.md5(f"{style}|{seconds:.2f}|{seed}|3".encode()).hexdigest()
    path = os.path.join(CACHE, key + ".npy")
    if os.path.exists(path):
        return np.load(path)
    st = STYLES[style]
    bpm, meter = st["bpm"], st["meter"]
    spb = 60 / bpm
    nbars = int(np.ceil(seconds / (meter * spb))) + 1
    S = A.Score(bpm)
    for ch, (p, v, pan) in st["inst"].items():
        S.program(ch, p, v, pan, rev=56)
    prev = None
    for b in range(nbars):
        b0 = b * meter
        root, iv = A.chord_notes(st["chords"][b % len(st["chords"])])
        v = A.voicing(root, iv, prev)
        prev = v
        bass = 36 + ((root - 36) % 12)
        if bass > 45:
            bass -= 12
        pat = st["pat"]
        if pat == "arp":
            for q in range(meter * 2):
                S.note(1, b0 + q * 0.5, 0.9, [bass + 12, v[0], v[1], v[2], v[1] + 12, v[2], v[1], v[0]][q % 8], 60 if q % 2 else 70)
            S.note(2, b0, meter, bass, 62)
            for n in v:
                S.note(3, b0, meter, n, 40)
        elif pat == "waltz":
            S.note(2, b0, meter, bass, 58)
            for q in range(meter * 2):
                S.note(1, b0 + q * 0.5, 1.2, [bass + 12, v[0], v[1], v[2], v[1], v[0]][q % 6], 58 if q else 66)
            for n in v:
                S.note(3, b0, meter, n, 38)
        elif pat == "pad":
            for n in v:
                S.note(2, b0, meter, n, 56)
                S.note(3, b0, meter, n + 12, 40)
            S.note(2, b0, meter, bass, 52)
            if 1 in st["inst"]:
                for q in range(meter):
                    S.note(1, b0 + q, 1.5, v[q % 3] + 12, 46)
        elif pat == "tension":
            for n in v:
                S.note(1, b0, meter, n - 12, 54 + 6 * (b % 2))
            S.note(2, b0, meter, bass, 70)
            S.note(3, b0, 0.4, bass + 12, 70)
            S.note(3, b0 + 0.75, 0.3, bass + 12, 52)
            if b % 4 == 3:
                S.note(4, b0, meter, v[0], 56)
        elif pat == "pizz":
            for q in range(meter):
                S.note(1, b0 + q, 0.25, v[q % 3] + (12 if q % 2 else 0), 70)
            S.note(2, b0, 0.5, bass, 76)
            S.note(2, b0 + 2, 0.5, bass + 7, 70)
        elif pat == "march":
            for q in range(meter):
                S.note(2, b0 + q, 0.45, bass if q % 2 == 0 else bass + 7, 84)
            S.note(3, b0, 0.3, bass + 12, 80)
            for n in v:
                S.note(1, b0 + 1, 0.3, n, 62)
                S.note(1, b0 + 3, 0.3, n, 62)
        elif pat == "piano":
            for q in range(meter * 2):
                S.note(1, b0 + q * 0.5, 1.0, [v[0], v[1], v[2], v[1]][q % 4], 50)
            S.note(2, b0, meter, bass, 54)
            for n in v:
                S.note(3, b0, meter, n, 36)
        elif pat == "anthem":
            for q in range(meter * 2):
                for n in (v[0], v[2]):
                    S.note(3, b0 + q * 0.5, 0.45, n, 66)
            S.note(2, b0, 1, bass, 86)
            S.note(2, b0 + 2, 1, bass + 7, 80)
            S.note(4, b0, 0.4, bass + 12, 76)
            for n in v:
                S.note(1, b0, meter, n, 62)
        # motif every 2nd bar pair, on the lead channel
        if st["motif"] and b % 4 == 1 and 0 in st["inst"]:
            tt = b0
            for nm, d in st["motif"]:
                S.note(0, tt, d * 0.95, M(nm), 64)
                tt += d
    os.makedirs(CACHE, exist_ok=True)
    mid = os.path.join(CACHE, key + ".mid")
    S.save(mid)
    a = A.render_midi(mid, seconds + 1.5)[: int(seconds * SR)]
    fi, fo = int(min(1.5, seconds / 4) * SR), int(min(2.0, seconds / 3) * SR)
    a[:fi] *= np.linspace(0, 1, fi)[:, None]
    a[-fo:] *= np.linspace(1, 0, fo)[:, None]
    a = a.astype(np.float32)
    np.save(path, a)
    os.remove(mid)
    wv = mid[:-4] + ".wav"
    if os.path.exists(wv):
        os.remove(wv)
    return a
