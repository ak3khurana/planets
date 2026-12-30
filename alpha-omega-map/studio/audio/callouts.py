"""Short call-outs that aren't in the script (the Waymarker sign bumpers), recorded with the same voices.

    python3 callouts.py

Writes cache/voice/<key>.wav and web/assets/episode/s01e01/callouts.json: {id: {"voice": key, "dur": s, "who": WHO}}."""
import asyncio
import hashlib
import json
import os
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
from voices import CACHE, GROUPS, SR, STUDIO, delivery, speakable, synth  # noqa: E402

CALLOUTS = {
    "sign_title": ("NARRATOR", "(warm, a storyteller)", "Episode one... Let there be light!"),
    "sign_margins": ("KIDS", "(excited, shouting)", "The Margins!"),
    "sign_lab": ("KIDS", "(excited, shouting)", "The Light Lab!"),
    "sign_meadow": ("KIDS", "(excited, shouting)", "Memory Meadow!"),
    "sign_title2": ("NARRATOR", "(warm, a storyteller)", "Episode two... The waters above!"),
    "sign_ice": ("KIDS", "(excited, shouting)", "Pemba's Ice Shelf!"),
    "sign_lab2": ("KIDS", "(excited, shouting)", "The Lab! Weather day!"),
}


def main():
    os.makedirs(CACHE, exist_ok=True)
    jobs = [(cid, v, speakable(text), delivery(v, d)) for cid, (who, d, text) in CALLOUTS.items() for v in GROUPS.get(who, [who])]

    async def run():
        sem = asyncio.Semaphore(4)
        return await asyncio.gather(*(synth(v, t, dd, sem) for _, v, t, dd in jobs))

    keys = asyncio.run(run())
    by = {}
    for (cid, v, t, d), k in zip(jobs, keys):
        by.setdefault(cid, []).append(k)
    out = {}
    for cid, ks in by.items():
        if len(ks) == 1:
            k = ks[0]
            x, _ = sf.read(os.path.join(CACHE, k + ".wav"))
        else:   # everyone together, slightly ragged like real kids
            tracks = [sf.read(os.path.join(CACHE, k + ".wav"))[0] for k in ks]
            offs = [int(SR * o) for o in (0, 0.035, 0.07, 0.02, 0.05)[:len(tracks)]]
            n = max(len(t) + o for t, o in zip(tracks, offs))
            x = np.zeros(n)
            for t, o in zip(tracks, offs):
                x[o:o + len(t)] += t
            x *= 0.9 / max(np.abs(x).max(), 1e-6)
            k = hashlib.sha1("".join(ks).encode()).hexdigest()[:16]
            sf.write(os.path.join(CACHE, k + ".wav"), x.astype(np.float32), SR)
        out[cid] = {"voice": k, "dur": round(len(x) / SR, 3), "who": CALLOUTS[cid][0]}
    path = os.path.join(STUDIO, "web", "assets", "episode", "s01e01", "callouts.json")
    with open(path, "w") as f:
        json.dump(out, f, indent=1)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
