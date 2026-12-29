"""Pre-synthesize the narration for every episode (dry-run layouts -> one concurrent TTS pass)."""
import glob, json, os, sys, time
import build, tts

paths = sorted(glob.glob(os.path.join(build.ROOT, 'content', '[0-9][0-9]_*.json')))
reqs = []
for p in paths:
    ep = json.load(open(p))
    b, _ = build.layout(ep, dry=True)
    reqs += b.reqs
reqs = list(dict.fromkeys(reqs))
todo = [r for r in reqs if not os.path.exists(os.path.join(tts.CACHE, tts._key(*r) + '.mp3'))]
print(f'{len(reqs)} clips total, {len(todo)} to synthesize', flush=True)
t0 = time.time()
for i in range(0, len(todo), 80):
    tts.synth_many(todo[i:i + 80], concurrency=int(sys.argv[1]) if len(sys.argv) > 1 else 8)
    print(f'  {min(i + 80, len(todo))}/{len(todo)}  {time.time() - t0:.0f}s', flush=True)
print('done', flush=True)
