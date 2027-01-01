"""Naturalness check for an episode's voice clips: a stand-in for a careful listener.

Usage: python3 tools/voicemos.py ep001 [out.tsv]
Scores every build/<ep>/vo/*.wav with UTMOS22 (strong), a MOS predictor (1 = robotic .. 5 = natural), over the whole
clip and over 2.5 s windows (the worst window catches one robotic moment inside a long line). Prints each speaker's
mean and worst, and the lowest lines. Targets: every speaker's mean >= 4.0, no line (>= 0.8 s) below 3.3.
Scores under 0.8 s are unreliable and are left out of the summary. Rewrite or re-punctuate a low line rather than
pushing its rate or pitch: big rate/pitch offsets and chopped-up lines are what make a neural voice sound synthetic.

Model: the ONNX export of UTMOS22 strong (MIT licence), path in $LO_UTMOS (default below); onnxruntime, scipy.
"""
import collections, csv, os, re, statistics as st, sys
from math import gcd

import numpy as np
import onnxruntime as ort
import soundfile as sf
from scipy.signal import resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.environ.get("LO_UTMOS", os.path.join(ROOT, "build", "models", "utmos22_strong.onnx"))   # from huggingface.co/OpenVoiceOS-Model-Exports/utmos-onnx


def load16(path):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    x = x.mean(1)
    if sr != 16000:
        g = gcd(sr, 16000)
        x = resample_poly(x, 16000 // g, sr // g).astype(np.float32)
    return x


def main(ep, out=None):
    so = ort.SessionOptions()
    so.intra_op_num_threads = 2
    sess = ort.InferenceSession(MODEL, so, providers=["CPUExecutionProvider"])
    mos = lambda x: float(sess.run(None, {"wave": x[None, :].astype(np.float32)})[0][0])
    src = open(os.path.join(ROOT, ep, "beats.py")).read()
    spk = {m.group(1): m.group(2) for m in re.finditer(r'L\("(\w+)",\s*"([\w+]+)"', src)}
    vo = os.path.join(ROOT, "build", ep, "vo")
    rows = []
    import json
    live = {c["file"] for cs in json.load(open(os.path.join(vo, "index.json"))).values() for c in cs}
    for fn in sorted(os.listdir(vo)):
        if not fn.endswith(".wav") or fn not in live:     # skip clips left over from an older script
            continue
        x = load16(os.path.join(vo, fn))
        d = len(x) / 16000
        m = mos(x)
        w = min([mos(x[i:i + 40000]) for i in range(0, len(x) - 40000 + 1, 20000)] or [m]) if len(x) > 60000 else m
        b = fn[:-4]
        who = b.split("_", 1)[1] if "_" in b else spk.get(b, "?")
        rows.append((b, who, d, m, w))
    if out:
        with open(out, "w") as f:
            f.write("file\twho\tdur\tmos\tminwin\n")
            for r in rows:
                f.write("%s\t%s\t%.2f\t%.3f\t%.3f\n" % r)
    by = collections.defaultdict(list)
    for b, who, d, m, w in rows:
        if d >= .8:
            by[who].append(min(m, w))
    allv = [v for vs in by.values() for v in vs]
    print(f"{ep}: {len(allv)} lines, mean {st.mean(allv):.2f}, below 3.3: {sum(v < 3.3 for v in allv)}")
    for who, vs in sorted(by.items(), key=lambda kv: st.mean(kv[1])):
        print(f"  {who:10s} n={len(vs):3d} mean={st.mean(vs):.2f} worst={min(vs):.2f}")
    low = sorted((min(m, w), b, who) for b, who, d, m, w in rows if d >= .8)[:12]
    print("  lowest: " + ", ".join(f"{b} {who} {v:.2f}" for v, b, who in low))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
