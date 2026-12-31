# usage: python3 variants.py  -- synthesize spelling variants and transcribe them
import asyncio, sys, os, json
sys.path.insert(0, '/home/user/planets/little-oak/video/lib')
import tts
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
EP = os.environ.get('EP', 'ep002')   # episode id, e.g. EP=ep003 python3 tools/variants.py
m = tts.load_beats(EP)
TESTS = json.loads(sys.argv[1])   # [[who, r, p, text], ...]
async def go():
    sem = asyncio.Semaphore(3)
    cache = os.path.join(tts.ROOT, 'build', 'tts_cache')
    outs = []
    for who, r, p, text in TESTS:
        v, br, bp = m.CAST[who]
        outs.append(await tts.synth(tts.clean(text), v, br + r, bp + p, cache, sem))
    return outs
xs = asyncio.run(go())
model = WhisperModel("base.en", device="cpu", compute_type="int8")
for (who, r, p, text), x in zip(TESTS, xs):
    segs, _ = model.transcribe(resample_poly(x, 1, 3).astype('float32'), beam_size=5, language='en')
    print(f"{who:8s} {text!r:40s} -> {' '.join(s.text for s in segs).strip()!r}  ({len(x)/48000:.2f}s)")
