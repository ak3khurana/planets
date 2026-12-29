"""Render every vocal stem of the song (48 kHz float WAVs in BUILD/stems)."""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from concurrent.futures import ProcessPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import singer  # noqa: E402

BUILD = os.environ.get("BUILD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build"))
SR = 48000
song = json.load(open(os.path.join(BUILD, "song.json")))
DUR = song["duration"] + 4.0
MAJOR = [0, 2, 4, 5, 7, 9, 11]

# voice takes: (tts voice, tts rate, formant alpha, pitch shift, jitter, vibrato)
TAKES = {
    "child":   ("swara", "-8%", 1.13, 0.0, 0.0, 0.26),
    "double":  ("swara", "-2%", 1.10, 0.07, 0.012, 0.22),
    "harm":    ("swara", "-5%", 1.08, -0.05, 0.010, 0.20),
    "harmhi":  ("swara", "+0%", 1.15, 0.04, 0.010, 0.18),
    "papa":    ("madhur", "-8%", 1.00, -12.0, 0.0, 0.24),
    "low":     ("madhur", "-4%", 1.00, -12.0, 0.010, 0.20),
}

# which takes sing which section, and the stem they go to
ROLE_PARTS = {
    "child": [("child", "lead", None)],
    "choir": [("child", "lead", None), ("harm", "harm", "below"), ("low", "low", None)],
    "papa":  [("papa", "lead", None)],
    "grand": [("child", "lead", None), ("double", "double", None), ("harm", "harm", "below"),
              ("harmhi", "harmhi", "above"), ("low", "low", None)],
}


def harmony_notes(notes, offset, direction):
    tonic = (2 + offset) % 12
    scale_pcs = [(tonic + s) % 12 for s in MAJOR]
    out = []
    for n in notes:
        m = n["midi"]
        # scale degree of melody note (nearest)
        pc = m % 12
        if pc in scale_pcs:
            deg = scale_pcs.index(pc)
        else:
            deg = min(range(7), key=lambda d: (scale_pcs[d] - pc) % 12)
        step = -2 if direction == "below" else 2
        tgt_pc = scale_pcs[(deg + step) % 7]
        if direction == "below":
            h = m - ((pc - tgt_pc) % 12 or 12)
        else:
            h = m + ((tgt_pc - pc) % 12 or 12)
        out.append(h)
    return out


def render_job(job):
    kind, payload = job
    if kind == "line":
        ln, take, harm_dir, sec_offset, idx = payload
        voice, rate, alpha, pshift, jit, vib = TAKES[take]
        x, words = singer.tts(ln["tts"], voice, rate)
        an = singer.Analysis(x)
        notes = ln["notes"]
        harm = harmony_notes(notes, sec_offset, harm_dir) if harm_dir else None
        # papa/low: octave below written melody
        t0, y = singer.sing_line(an, words, ln["words"], notes, 0, alpha=alpha, pitch_shift=pshift,
                                 vibrato=vib, seed=idx * 7 + len(take), timing_jitter=jit, harmony=harm)
        return t0, resample_poly(y, 2, 1)
    else:  # spoken
        sp, idx = payload
        style = sp["kind"]
        rate = {"shout": "+6%", "soft": "-18%", "whisper": "-22%"}[style]
        x, words = singer.tts(sp["tts"], "swara", rate)
        an = singer.Analysis(x)
        if style == "whisper":
            f0 = np.zeros_like(an.f0)
            spec = singer.warp_sp(an.sp, 1.12)
            ap = np.ones_like(an.ap)
            import pyworld as pw
            y = pw.synthesize(f0, np.ascontiguousarray(spec), ap, singer.FS, singer.FP) * 0.9
        else:
            y = singer.speak(an, pitch_mult=1.42 if style == "shout" else 1.32, alpha=1.13)
        # start at first voiced word
        first = words[0]["t"] if words else 0.0
        return sp["t"] - first - an.pad, resample_poly(y, 2, 1)


def main():
    jobs, dest = [], []
    sec = {s["name"]: s for s in song["sections"]}
    for i, ln in enumerate(song["lines"]):
        role = ln["voice"]
        parts = list(ROLE_PARTS[role])
        if ln["section"] == "bridge" and ln["index"] >= 2:
            parts.append(("child", "harmhi", None))   # child joins papa (octave above) on last 2 lines
        for take, stem, hd in parts:
            jobs.append(("line", (ln, take, hd, sec[ln["section"]]["offset"], i)))
            dest.append(stem)
    for i, sp in enumerate(song["spoken"]):
        jobs.append(("spoken", (sp, i)))
        dest.append("spoken")
    # fetch TTS sequentially first (network politeness / cache), then synthesize in parallel
    for kind, payload in jobs:
        if kind == "line":
            ln, take = payload[0], payload[1]
            singer.tts(ln["tts"], TAKES[take][0], TAKES[take][1])
        else:
            sp = payload[0]
            singer.tts(sp["tts"], "swara", {"shout": "+6%", "soft": "-18%", "whisper": "-22%"}[sp["kind"]])
    print("tts ready:", len(jobs), "renders")
    stems = {}
    with ProcessPoolExecutor(4) as ex:
        for (t0, y), stem in zip(ex.map(render_job, jobs), dest):
            buf = stems.setdefault(stem, np.zeros(int(DUR * SR)))
            s = int(round(t0 * SR))
            if s < 0:
                y = y[-s:]; s = 0
            e = min(len(buf), s + len(y))
            buf[s:e] += y[:e - s]
    os.makedirs(os.path.join(BUILD, "stems"), exist_ok=True)
    for k, v in stems.items():
        sf.write(os.path.join(BUILD, "stems", f"vox_{k}.wav"), v.astype(np.float32), SR, subtype="FLOAT")
        print("vox", k, "peak %.3f" % np.abs(v).max())


if __name__ == "__main__":
    main()
