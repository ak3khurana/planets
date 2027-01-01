"""Batch speech worker for the series voices (Qwen3-TTS voice cloning). Runs in its own Python (the one with torch and
qwen-tts installed), so the rest of the pipeline keeps the system Python.

    <qwen python> lib/qtts_worker.py job.json

job.json: {"model": "<dir of a Qwen3-TTS Base model>", "batch": 8,
           "items": [{"text": ..., "ref_wav": ..., "ref_text": ..., "seed": 1, "out": "<file>.wav"}, ...]}
Writes each item's raw 24 kHz take to its "out" path (float WAV); the caller trims, checks and caches it.
Items are sorted by length and batched, so one batch's lines finish at about the same step (a batch runs until its
longest line ends). Each batch's token cap comes from its longest text, which also stops a take that never ends.
"""
import json, math, os, sys, time

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

CHARS_PER_S = 9.0      # slower than any line is spoken: the cap is a safety net, not a length
FPS = 12.5             # codec frames per second of audio


def one_at_a_time(model):
    """Decode a batch's codes to audio one take at a time: the codec's upsampling activations for a whole batch of long
    takes at once can exceed the machine's memory."""
    st = model.model.speech_tokenizer
    orig = st.decode

    def decode(items):
        wavs, sr = [], None
        for it in items:
            w, sr = orig([it])
            wavs.append(w[0])
        return wavs, sr
    st.decode = decode


def fast_subtalker(model):
    """Replace the per-frame HuggingFace generate() call for the 15 sub-codes with a lean sampling loop (same
    temperature -> top-k -> top-p sampling, same KV cache), which removes generate()'s setup cost from every frame."""
    from types import SimpleNamespace
    from transformers.cache_utils import DynamicCache
    cp = model.model.talker.code_predictor

    def sample(logits, do_sample, top_k, top_p, temperature):
        if not do_sample:
            return logits.argmax(-1)
        logits = logits / max(temperature or 1.0, 1e-5)
        if top_k and top_k > 0:
            kth = torch.topk(logits, min(top_k, logits.shape[-1]), dim=-1).values[..., -1:]
            logits = logits.masked_fill(logits < kth, -float("inf"))
        if top_p is not None and top_p < 1.0:
            srt, idx = torch.sort(logits, descending=True, dim=-1)
            cum = torch.softmax(srt, -1).cumsum(-1)
            drop = cum - torch.softmax(srt, -1) > top_p
            srt = srt.masked_fill(drop, -float("inf"))
            logits = torch.full_like(logits, -float("inf")).scatter(-1, idx, srt)
        return torch.multinomial(torch.softmax(logits, -1), 1).squeeze(-1)

    @torch.no_grad()
    def generate(inputs_embeds=None, max_new_tokens=15, do_sample=True, top_p=1.0, top_k=50, temperature=1.0, **_):
        cache = DynamicCache()
        out = cp(inputs_embeds=inputs_embeds, past_key_values=cache, use_cache=True)
        toks, step = [], out.generation_steps
        for i in range(max_new_tokens):
            tok = sample(out.logits[:, -1, :], do_sample, top_k, top_p, temperature)
            toks.append(tok)
            if i + 1 < max_new_tokens:
                out = cp(input_ids=tok[:, None], past_key_values=cache, use_cache=True, generation_steps=step)
                step = out.generation_steps
        return SimpleNamespace(sequences=torch.stack(toks, 1))
    cp.generate = generate


def main(job_path):
    job = json.load(open(job_path))
    torch.set_num_threads(int(os.environ.get("QTTS_THREADS", "4")))
    t0 = time.time()
    model = Qwen3TTSModel.from_pretrained(job["model"], device_map="cpu", dtype=getattr(torch, os.environ.get("QTTS_DTYPE", "bfloat16")))  # bf16 uses the AMX units: 1.55x fp32 at batch 16, same quality
    print(f"[qtts] model loaded in {time.time() - t0:.0f}s; {len(job['items'])} takes", flush=True)
    one_at_a_time(model)
    if os.environ.get("QTTS_FAST", "1") == "1":
        fast_subtalker(model)
    prompts = {}
    for it in job["items"]:
        k = (it["ref_wav"], it["ref_text"])
        if k not in prompts:
            prompts[k] = model.create_voice_clone_prompt(ref_audio=it["ref_wav"], ref_text=it["ref_text"])[0]
    items = sorted(job["items"], key=lambda it: len(it["text"]))
    B = int(job.get("batch", 8))
    done = 0
    for a in range(0, len(items), B):
        chunk = items[a:a + B]
        cap = int(math.ceil(max(len(it["text"]) for it in chunk) / CHARS_PER_S * FPS)) + 30
        torch.manual_seed(int(chunk[0].get("seed", 1)) * 1000 + a)
        t = time.time()
        wavs, sr = model.generate_voice_clone(
            text=[it["text"] for it in chunk], language=["English"] * len(chunk),
            voice_clone_prompt=[prompts[(it["ref_wav"], it["ref_text"])] for it in chunk],
            max_new_tokens=cap, non_streaming_mode=True)
        for it, w in zip(chunk, wavs):
            os.makedirs(os.path.dirname(it["out"]) or ".", exist_ok=True)
            sf.write(it["out"] + ".part.wav", np.asarray(w, dtype=np.float32), sr, subtype="FLOAT")
            os.replace(it["out"] + ".part.wav", it["out"])
        done += len(chunk)
        secs = sum(len(w) for w in wavs) / sr
        print(f"[qtts] {done}/{len(items)} takes  ({secs:.1f}s of audio in {time.time() - t:.0f}s)", flush=True)


if __name__ == "__main__":
    main(sys.argv[1])
