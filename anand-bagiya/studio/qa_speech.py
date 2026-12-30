"""Proof-listening: transcribe every spoken line of a film with Whisper and compare it with the script.

    python3 qa_speech.py <episode.py> [--model medium] [--models-dir DIR] [--report out.md] [--who a,b] [--cache FILE]

--cache keeps every transcription (by voice and line), so a re-run only listens to lines that changed.

A line is flagged when the transcription differs from the script by more than the threshold (character
error rate on Devanagari letters, ignoring punctuation, nukta, aspiration, vowel length and nasal marks).  Speech recognition spells some words
its own way (दाउद for दाऊद), so a small difference is normal; a large one means the voice mispronounced,
swallowed or garbled the line and it should be rewritten or re-voiced.
"""
import argparse
import importlib.util
import os
import re
import sys
import unicodedata

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


# Whisper writes Hindi by ear: it drops aspiration (छोटा -> चोटा), vowel length (हूँ -> हु) and nasal marks,
# and mixes ै/े.  Those are spelling habits of the recogniser, not faults of the voice, so the comparison
# folds such sound-alike letters together before counting differences.
FOLD = str.maketrans({"ख": "क", "घ": "ग", "छ": "च", "झ": "ज", "ठ": "ट", "ढ": "ड", "थ": "त", "ध": "द",
                      "फ": "प", "भ": "ब", "ण": "न", "ष": "श", "ा": "", "ी": "ि", "ू": "ु", "ै": "े", "ौ": "ो",
                      "आ": "अ", "ई": "इ", "ऊ": "उ", "ऐ": "ए", "औ": "ओ", "ं": "", "ँ": "", "्": "", "ः": ""})


def norm(s):
    s = unicodedata.normalize("NFC", s).replace("\u093c", "")
    s = re.sub(r"[^\u0900-\u097f]", "", s)
    return s.replace("।", "").replace("॥", "").translate(FOLD)


def cer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--model", default="medium")
    ap.add_argument("--models-dir", default=os.path.join(HERE, "cache", "whisper"))
    ap.add_argument("--report", default=None)
    ap.add_argument("--threshold", type=float, default=0.2)
    ap.add_argument("--who", default=None, help="only these voices, comma separated")
    ap.add_argument("--cache", default=None, help="JSON file of earlier transcriptions, keyed by voice and line")
    a = ap.parse_args()
    import json
    cache = json.load(open(a.cache, encoding="utf-8")) if a.cache and os.path.exists(a.cache) else {}
    sys.path.insert(0, os.path.join(HERE, "audio"))
    from voices import SPEAKERS
    spec = importlib.util.spec_from_file_location("episode", a.episode)
    ep = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ep)
    F = ep.build()
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    m = None
    seen, rows = set(), []
    for ev in sorted((e for e in F.audio if e.get("kind") == "dialogue" and e.get("text")), key=lambda e: e["t"]):
        key = (ev["who"], ev["text"])
        if key in seen or (a.who and ev["who"] not in a.who.split(",")):
            continue
        seen.add(key)
        ck = f"{ev['who']}|{json.dumps(SPEAKERS.get(ev['who']), sort_keys=True)}|{ev['text']}"   # a recast voice is heard again
        if ck in cache:
            hyp = cache[ck]
        else:
            if m is None:
                m = WhisperModel(a.model, device="cpu", compute_type="int8", download_root=a.models_dir)
            y = resample_poly(ev["data"].astype(np.float32), 160, 441)    # 44.1 kHz -> 16 kHz
            y = np.concatenate([np.zeros(4000, np.float32), y / (np.abs(y).max() + 1e-9) * 0.8, np.zeros(4000, np.float32)])
            segs, _ = m.transcribe(y, language="hi", beam_size=5, vad_filter=False)
            hyp = " ".join(s.text.strip() for s in segs)
            if a.cache:
                cache[ck] = hyp
                json.dump(cache, open(a.cache, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        c = cer(ev["text"], hyp)
        rows.append((ev["t"], ev["who"], ev["text"], hyp, c))
        flag = "  <-- CHECK" if c > a.threshold and len(norm(ev["text"])) > 3 else ""
        print(f"{int(ev['t'] // 60)}:{ev['t'] % 60:04.1f} {c:.2f} {ev['who']:9s} {ev['text']}  ||  {hyp}{flag}", flush=True)
    bad = [r for r in rows if r[4] > a.threshold and len(norm(r[2])) > 3]
    print(f"\n{len(rows)} lines, mean difference {np.mean([r[4] for r in rows]):.3f}, flagged {len(bad)}")
    if a.report:
        with open(a.report, "w", encoding="utf-8") as f:
            f.write("| time | voice | script | heard | diff |\n|---|---|---|---|---|\n")
            for t, who, ref, hyp, c in rows:
                f.write(f"| {int(t // 60)}:{t % 60:04.1f} | {who} | {ref} | {hyp} | {c:.2f}{' ⚠' if (t, who, ref, hyp, c) in bad else ''} |\n")


if __name__ == "__main__":
    main()
