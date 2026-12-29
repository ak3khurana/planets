"""Render all sung vocals of the episode's songs.

python3 sing.py [song ...] -> build/music/<song>/vox_<stem>.wav + vox.json
"""
import json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from tts import tts, BUILD  # noqa
import singer2 as S  # noqa

SR = 48000
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]

# take: voice, rate, pitch hint, alpha, pitch shift, jitter, vibrato, extra kwargs
TAKES = {
    "lead":    ("swara", -30, 35, 1.04, 0.0, 0.0, 0.32, {}),
    "double":  ("swara", -26, 30, 1.02, 0.07, 0.013, 0.24, dict(intake=False)),
    "harm":    ("swara", -28, 30, 1.06, 0.0, 0.010, 0.22, dict(intake=False)),
    "harmhi":  ("swara", -24, 45, 1.08, 0.0, 0.010, 0.2, dict(intake=False)),
    "low":     ("madhur", -28, 30, 1.0, -12.0, 0.010, 0.24, dict(intake=False)),
    "chandu":  ("swara", -28, 45, 1.07, 0.0, 0.0, 0.28, {}),
    "golu":    ("madhur", -26, 40, 1.04, -12.0, 0.0, 0.3, dict(scoop=0.4)),
    "mitthu":  ("swara", -20, 60, 1.15, 0.0, 0.0, 0.18, dict(scoop=0.2)),
    "munni":   ("swara", -28, 50, 1.08, 0.0, 0.0, 0.26, {}),
    "dada":    ("madhur", -32, 25, 0.98, -12.0, 0.0, 0.42, dict(vib_rate=5.2, scoop=0.4, swell=0.3)),
    "turbo":   ("madhur", -18, 30, 1.04, -12.0, 0.0, 0.0, dict(robot=True, intake=False)),
    "turbo2":  ("madhur", -14, 30, 1.06, -12.0, 0.008, 0.0, dict(robot=True, intake=False)),
}
ROLES = {
    "CHANDU": [("chandu", "lead", None)],
    "GOLU":   [("golu", "lead", None)],
    "MITTHU": [("mitthu", "lead", None)],
    "MUNNI":  [("munni", "lead", None)],
    "DADA":   [("dada", "lead", None)],
    "DUET":   [("dada", "lead", None), ("chandu", "lead2", None)],
    "TURBO":  [("turbo", "lead", None), ("turbo2", "double", None)],
    "CHOIR":  [("lead", "lead", None), ("double", "double", None), ("harm", "harm", "below"), ("low", "low", None)],
    "GRAND":  [("lead", "lead", None), ("double", "double", None), ("chandu", "lead2", None),
               ("harm", "harm", "below"), ("harmhi", "harmhi", "above"), ("low", "low", None)],
}


def words_of(hi, syl):
    toks = hi.split()
    n = [int(x) for x in syl.split()]
    lw, k = [], 0
    for tok, c in zip(toks, n):
        lw.append(dict(text=tok, nsyl=c, syl0=k))
        k += c
    text = " ".join(re.sub(r"[-“”\"]", "", t) for t in toks)
    return lw, text


def harmony_notes(notes, tonic, direction, minor=False):
    sc = [(tonic + s) % 12 for s in (MINOR if minor else MAJOR)]
    out = []
    for n in notes:
        m = n["p"]
        pc = m % 12
        deg = sc.index(pc) if pc in sc else min(range(7), key=lambda d: (sc[d] - pc) % 12)
        tgt = sc[(deg + (-2 if direction == "below" else 2)) % 7]
        out.append(m - ((pc - tgt) % 12 or 12) if direction == "below" else m + ((tgt - pc) % 12 or 12))
    return out


def tts_args(take, text):
    v, rate, ph = TAKES[take][:3]
    return (text, v, f"{rate:+d}%", f"{ph:+d}Hz")


def render(job):
    ln, take, harm_dir, tonic, minor, seed = job
    v, rate, ph, alpha, ps, jit, vib, kw = TAKES[take]
    lw, text = words_of(ln["hi"], ln["syl"])
    wav, words = tts(*tts_args(take, text))
    x, fs = sf.read(wav, dtype="float64")
    an = S.Analysis(x)
    harm = harmony_notes(ln["notes"], tonic, harm_dir, minor) if harm_dir else None
    t0, y = S.sing_line(an, words, lw, ln["notes"], alpha=alpha, pitch_shift=ps, vibrato=vib, seed=seed,
                        timing_jitter=jit, harmony=harm, **kw)
    return t0, y.astype(np.float32), len(words) == len(lw)


TONIC = dict(gallop=2, electro=4, lament=9, lullaby=7)   # reference keys of the songs


def main(keys):
    for key in keys:
        meta = json.load(open(os.path.join(BUILD, "music", key, "song.json")))
        if not meta["lines"]:
            continue
        secs = {s["name"]: s for s in meta["sections"]}
        jobs, dest = [], []
        for i, ln in enumerate(meta["lines"]):
            off = secs[ln["section"]]["offset"]
            tonic = (TONIC[meta["style"]] + off) % 12
            minor = meta["style"] in ("electro", "lament")
            for take, stem, hd in ROLES[ln["voice"]]:
                jobs.append((ln, take, hd, tonic, minor, i * 13 + len(take)))
                dest.append(stem)
        for j in jobs:
            tts(*tts_args(j[1], words_of(j[0]["hi"], j[0]["syl"])[1]))
        n = int((meta["dur"] + 4) * SR)
        stems = {}
        bad = 0
        with ProcessPoolExecutor(4) as ex:
            for (t0, y, ok), stem in zip(ex.map(render, jobs), dest):
                bad += (not ok)
                buf = stems.setdefault(stem, np.zeros(n, np.float32))
                s = int(round(t0 * SR))
                if s < 0:
                    y = y[-s:]
                    s = 0
                e = min(n, s + len(y))
                buf[s:e] += y[:e - s]
        out = os.path.join(BUILD, "music", key)
        for k, v in stems.items():
            sf.write(os.path.join(out, f"vox_{k}.wav"), v, SR, subtype="FLOAT")
        json.dump(dict(stems=sorted(stems)), open(os.path.join(out, "vox.json"), "w"))
        print(key, "renders", len(jobs), "word-count mismatches", bad, "stems", sorted(stems))


if __name__ == "__main__":
    from songs_path import SONG_KEYS  # noqa
    main(sys.argv[1:] or SONG_KEYS)
