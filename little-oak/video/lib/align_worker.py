"""Forced word alignment for known text (wav2vec2 CTC + Viterbi), for the sung phrases: the songs re-perform spoken
words, so they need to know exactly where each written word starts and ends. Runs in the Python that has torch.

    <qwen python> lib/align_worker.py job.json
job.json: {"model": "<wav2vec2 CTC dir>", "items": [{"wav": ..., "words": ["con", "tent", ...], "out": "<file>.json"}]}
Each out file gets [[word, start_s, dur_s], ...] in the order given.
"""
import json, os, sys

import numpy as np
import soundfile as sf
import torch
from scipy.signal import resample_poly
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor


def viterbi(emission, tokens, blank=0):
    """Best monotonic path of tokens through the frame log-probs -> frame index where each token is emitted."""
    T, N = emission.shape[0], len(tokens)
    trellis = torch.full((T + 1, N + 1), -float("inf"))
    trellis[0, 0] = 0
    trellis[1:, 0] = torch.cumsum(emission[:, blank], 0)
    for t in range(T):
        trellis[t + 1, 1:] = torch.maximum(trellis[t, 1:] + emission[t, blank], trellis[t, :-1] + emission[t, tokens])
    # backtrack
    t, j, path = T, N, []
    while j > 0 and t > 0:
        stay = trellis[t - 1, j] + emission[t - 1, blank]
        move = trellis[t - 1, j - 1] + emission[t - 1, tokens[j - 1]]
        if move >= stay:
            path.append((j - 1, t - 1))
            j -= 1
        t -= 1
    return path[::-1]          # [(token index, frame)]


def main(job_path):
    job = json.load(open(job_path))
    torch.set_num_threads(int(os.environ.get("QTTS_THREADS", "4")))
    proc = Wav2Vec2Processor.from_pretrained(job["model"])
    model = Wav2Vec2ForCTC.from_pretrained(job["model"]).eval()
    vocab = proc.tokenizer.get_vocab()
    blank, sep = vocab.get("<pad>", 0), vocab["|"]
    for it in job["items"]:
        x, sr = sf.read(it["wav"], dtype="float32", always_2d=True)
        x = resample_poly(x.mean(1), 16000, sr).astype(np.float32)
        with torch.no_grad():
            em = torch.log_softmax(model(proc(x, sampling_rate=16000, return_tensors="pt").input_values).logits[0], -1)
        sec = len(x) / 16000 / em.shape[0]
        tokens, owner = [], []
        for wi, w in enumerate(it["words"]):
            letters = [c for c in w.upper() if c in vocab and c != "|"]
            if tokens:
                tokens.append(sep); owner.append(-1)
            for c in letters:
                tokens.append(vocab[c]); owner.append(wi)
        path = viterbi(em, tokens, blank)
        spans = {}
        for ti, fr in path:
            wi = owner[ti]
            if wi >= 0:
                a, b = spans.get(wi, (fr, fr))
                spans[wi] = (min(a, fr), max(b, fr))
        out, last = [], 0.0
        for wi, w in enumerate(it["words"]):
            a, b = spans.get(wi, (None, None))
            if a is None:                      # a word with no letters the model knows: give it a sliver after the last
                out.append([w, round(last, 3), 0.05])
                continue
            s0, s1 = a * sec, (b + 1) * sec
            out.append([w, round(s0, 3), round(s1 - s0, 3)])
            last = s1
        # CTC marks each letter at a single spike, so a word's span from its letters alone clips its onset
        # consonant and its ringing vowel (a final "of!" came out 40 ms long). Grow each word out through the
        # sound around it: back to the previous word's end and on to the next word's start while the level stays
        # above the phrase's voice floor; the last word runs on until its sound dies away.
        hop = 160                                              # 10 ms at 16 kHz
        nf = len(x) // hop
        db = np.array([20 * np.log10(np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) + 1e-9) for i in range(nf)])
        thr = max(db.max() - 36, np.percentile(db, 10) + 10)
        loud = db > thr
        for k, wd in enumerate(out):
            a, b = int(wd[1] * 100), int((wd[1] + wd[2]) * 100)
            lo = int((out[k - 1][1] + out[k - 1][2]) * 100) if k else 0
            hi = int(out[k + 1][1] * 100) - 1 if k + 1 < len(out) else nf
            while a - 1 > lo and a - 1 < nf and loud[a - 1] and b - a < 200: a -= 1
            while b < min(hi, nf) and loud[b]: b += 1
            if k + 1 < len(out) and 0 < hi - b < 8: b = hi        # a hair's gap to the next word: close it
            wd[1], wd[2] = round(a / 100, 3), round(max(b - a, 5) / 100, 3)
        with open(it["out"], "w") as f:
            json.dump(out, f)
    print(f"[align] {len(job['items'])} phrases aligned", flush=True)


if __name__ == "__main__":
    main(sys.argv[1])
