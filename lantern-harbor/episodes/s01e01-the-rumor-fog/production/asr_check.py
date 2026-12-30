"""Proofread the rendered voices by ear: run speech recognition on every line and compare with the script.

python3 -I asr_check.py   -> build/asr_report.txt and build/words.json (word timings for captions)
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
MODEL = os.environ.get("WHISPER_DIR", "/tmp/claude-0/s/356630520247/scratchpad/dl_whisper/small.en")


def norm(t):
    t = t.lower().replace("’", "'")
    t = re.sub(r"[^a-z0-9' ]+", " ", t)
    rep = {"4": "four", "6": "six", "26": "twenty six", "20": "twenty", "ok": "okay", "mr": "mister"}
    return [rep.get(w, w) for w in t.split()]


def wer(ref, hyp):
    d = np.zeros((len(ref) + 1, len(hyp) + 1), int)
    d[:, 0] = range(len(ref) + 1)
    d[0, :] = range(len(hyp) + 1)
    for i in range(1, len(ref) + 1):
        for j in range(1, len(hyp) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]))
    return d[-1, -1] / max(1, len(ref))


def main():
    from faster_whisper import WhisperModel
    W = WhisperModel(MODEL, device="cpu", compute_type="int8")
    lines = json.load(open(os.path.join(BUILD, "lines.json")))
    words, rows = {}, []
    for l in lines:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(HERE, l["wav"]), "-ar", "16000", "-ac", "1",
                              "-f", "f32le", "-"], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.float32)
        segs, _ = W.transcribe(a, beam_size=5, language="en", word_timestamps=True,
                               initial_prompt="Pinch, Lumi, Captain Beacon, Old Brass, Zip, Gilly, Gully, Gus, Lantern Harbor.")
        segs = list(segs)
        hyp = " ".join(s.text.strip() for s in segs)
        words[l["id"]] = [(w.word.strip(), round(w.start, 3), round(w.end, 3)) for s in segs for w in s.words]
        e = wer(norm(l["caption"]), norm(hyp))
        rows.append((e, l["id"], l["speaker"], l["caption"], hyp))
        print(f"{l['id']} {e:4.2f} {l['speaker']}", flush=True)
    json.dump(words, open(os.path.join(BUILD, "words.json"), "w"), indent=0)
    with open(os.path.join(BUILD, "asr_report.txt"), "w") as f:
        for e, i, sp, ref, hyp in sorted(rows, reverse=True):
            f.write(f"{e:4.2f} {i} {sp}\n  REF {ref}\n  HYP {hyp}\n")
    bad = [r for r in rows if r[0] > 0.0]
    print(f"{len(rows)} lines checked; {len(bad)} differ; mean WER {np.mean([r[0] for r in rows]):.3f}")


if __name__ == "__main__":
    main()
