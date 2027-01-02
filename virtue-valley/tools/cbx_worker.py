#!/usr/bin/env python3
"""Voice worker for ENGINE 4: Chatterbox Turbo text-to-speech (MIT licence, ResembleAI), cloned from
one reference clip per character, with every take checked by speech recognition.

Runs in its own Python environment (Chatterbox needs torch; the engine's main Python does not):
    $VV_CBX_PY tools/cbx_worker.py JOBS.json [--shard i/n] [--threads N]

JOBS.json is a list of {"ref": wav, "text": what to say (may start with a style tag such as
"[happy]"), "expect": the plain words, "out": output wav path, "meta": output json path}.
For each job it makes up to MAX_TRIES takes (different seeds) and keeps the first whose transcript
matches the expected words (or the best one). The json gets the transcript, its word timings
and the match score; the wav is mono float at the model's sample rate (24 kHz).
"""
import argparse
import difflib
import json
import os
import re
import sys
import time

MAX_TRIES = 4
GOOD = 0.93


NEG = {"not", "no", "never", "nothing", "nobody", "none", "nowhere", "neither", "nor", "cannot"}


def negations(ws):
    """How many negative words a line holds: a dropped "n't" or "not" flips what a character means."""
    return sum(1 for w in ws if w in NEG or w.endswith("n't"))


LAUGHY = re.compile(r"\[(?:laugh|chuckle)\]")
TAGS = re.compile(r"\[(?:laugh|chuckle|gasp|sigh)\]")


def norm(s):
    s = re.sub(r"\[[a-z ]+\]", " ", s.lower())
    s = s.replace("-", " ")
    return re.sub(r"[^a-z0-9' ]", " ", s).split()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("jobs")
    ap.add_argument("--shard", default="0/1")
    ap.add_argument("--threads", type=int, default=4)
    args = ap.parse_args()
    import torch
    torch.set_num_threads(args.threads)
    import numpy as np
    import soundfile as sf
    import librosa
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    from faster_whisper import WhisperModel

    i, n = (int(x) for x in args.shard.split("/"))
    jobs = [j for k, j in enumerate(json.load(open(args.jobs))) if k % n == i]
    jobs = [j for j in jobs if not (os.path.exists(j["out"]) and os.path.exists(j["meta"]))]
    if not jobs:
        return
    t0 = time.time()
    model = ChatterboxTurboTTS.from_pretrained("cpu")
    asr = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=max(1, args.threads // 2))
    print(f"[cbx {i}/{n}] loaded in {time.time() - t0:.0f}s, {len(jobs)} lines", flush=True)
    cur_ref = None
    done = 0
    for j in sorted(jobs, key=lambda j: j["ref"]):
        if j["ref"] != cur_ref:
            model.prepare_conditionals(j["ref"])
            cur_ref = j["ref"]
        exp = norm(j["expect"])
        best = None
        for attempt in range(MAX_TRIES):
            torch.manual_seed(1000 * attempt + j.get("seed", 0))
            wav = model.generate(j["text"], temperature=0.8 if attempt < 2 else 0.65, top_p=0.95,
                                 repetition_penalty=1.2)
            a = wav.squeeze(0).numpy().astype(np.float32)
            a16 = librosa.resample(a, orig_sr=model.sr, target_sr=16000)
            segs, _ = asr.transcribe(a16, language="en", beam_size=5, word_timestamps=True,
                                     condition_on_previous_text=False)
            words = [[w.start, w.end, w.word.strip()] for s in segs for w in (s.words or [])]
            hyp = " ".join(w[2] for w in words)
            got = norm(hyp)
            if LAUGHY.search(j["text"]):        # the recogniser writes a laugh as "ha ha" / "heh": not a word
                got = [w for w in got if not re.fullmatch(r"(?:ha|he|hah|heh|hee|ho)+h?", w) or w in exp]
            score = difflib.SequenceMatcher(None, exp, got).ratio() if exp else 1.0
            dur = len(a) / model.sr
            # a runaway take (far too long for its words) is never accepted
            if exp and dur > 1.2 + 0.75 * len(exp) + 1.6 * len(TAGS.findall(j["text"])):
                score = min(score, 0.5)
            # a take that loses a "not" / "n't" says the opposite, so it never beats one that keeps it
            if exp and negations(got) < negations(exp):
                score = min(score, 0.6)
            if best is None or score > best[0]:
                best = (score, a, words, hyp, attempt)
            if score >= GOOD:
                break
        score, a, words, hyp, attempt = best
        sf.write(j["out"] + ".tmp.wav", a, model.sr, subtype="FLOAT")
        os.replace(j["out"] + ".tmp.wav", j["out"])
        with open(j["meta"], "w") as f:
            json.dump({"asr": hyp, "score": round(score, 3), "tries": attempt + 1, "sr": model.sr,
                       "words": words}, f)
        done += 1
        flag = "" if score >= GOOD else "  <-- CHECK"
        print(f"[cbx {i}/{n}] {done}/{len(jobs)} {score:.2f} x{attempt + 1} {j['expect'][:60]}{flag}", flush=True)


if __name__ == "__main__":
    sys.exit(main())
