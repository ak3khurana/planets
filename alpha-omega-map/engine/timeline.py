"""Compile the DSL event list into a timed timeline (needs synthesized voices)."""
import numpy as np

from . import tts
from .bible import KJV

FPS = 24
SR = tts.SR


def compile_events(events, verbose=True):
    def spoken(e):
        return (e["tts"] or e["text"]).replace("LORD", "Lord")

    lines = [(e["who"], spoken(e)) for e in events if e["type"] == "say"]
    uniq = sorted(set(lines))
    if verbose:
        print(f"synthesizing {len(uniq)} unique lines ...", flush=True)
    keys = dict(zip(uniq, tts.synth_all(uniq, concurrency=3)))

    T = 0.0
    scenes, says, sfxs, states, moves = [], [], [], [], []
    cur = None
    for e in events:
        k = e["type"]
        if k == "scene":
            if cur:
                cur["t1"] = T
            cur = dict(bg=e["bg"], cast={}, music=e["music"], amb=e["amb"], fade=e["fade"], t0=T)
            for who, spec in e["cast"].items():
                cur["cast"][who] = spec if isinstance(spec, dict) else dict(x=spec)
            scenes.append(cur)
            if e["state"]:
                states.append((T, e["state"]))
        elif k == "say":
            key = keys[(e["who"], spoken(e))]
            pcm, words = tts.load_clip(e["who"], key)
            d = len(pcm) / SR
            # lip-sync envelope at FPS
            hop = SR // FPS
            nfr = int(np.ceil(len(pcm) / hop))
            rms = np.array([np.sqrt(np.mean(pcm[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(nfr)])
            ref = np.percentile(rms, 90) + 1e-6
            env = np.clip(rms / ref, 0, 1.2)
            says.append(dict(who=e["who"], text=e["text"], t0=T, t1=T + d, key=key, env=env.tolist(),
                             words=words, mood=e["mood"], act=e["act"], verse=e["verse"],
                             verse_text=KJV(e["verse"]) if e["verse"] else None, lie=e["lie"]))
            T += d + e["gap"]
        elif k == "sfx":
            sfxs.append(dict(name=e["name"], t=T + e["at"], gain=e["gain"]))
        elif k == "wait":
            T += e["sec"]
        elif k == "set":
            states.append((T, e["state"]))
        elif k in ("move", "enter", "leave"):
            moves.append(dict(kind=k, who=e["who"], t=T, dur=e["dur"], x=e.get("x"),
                              frm=e.get("frm"), to=e.get("to"), scene=len(scenes) - 1))
    if cur:
        cur["t1"] = T
    return dict(duration=T, scenes=scenes, says=says, sfx=sfxs, states=states, moves=moves)
