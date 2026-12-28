#!/usr/bin/env python3
"""Pre-synthesize every voice line of the given scripts into build/tts (cache)."""
import os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine"))
from script import parse
from timeline import compile_episode
for p in sys.argv[1:]:
    t = time.time()
    ep, errs = parse(p)
    if errs:
        print("ERRORS", p, errs[:5]); continue
    plan = compile_episode(ep)
    print(f"{os.path.basename(p)}: {plan.duration/60:.2f} min, {len(plan.subtitles)} subs, {time.time()-t:.0f}s", flush=True)
