"""Compile the screenplay event list into a timed timeline (v2). Needs voices."""
import numpy as np

from . import tts
from .bible import KJV

FPS = 24
SR = tts.SR


def spoken(e):
    return (e["tts"] or e["text"]).replace("LORD", "Lord").replace("*", "")


def compile_events(events, verbose=True):
    lines = [(e["who"], spoken(e)) for e in events if e["type"] == "say"]
    uniq = sorted(set(lines))
    if verbose:
        print(f"synthesizing {len(uniq)} unique lines ...", flush=True)
    keys = dict(zip(uniq, tts.synth_all(uniq, concurrency=3)))

    T = 0.0
    tl = dict(scenes=[], says=[], dos=[], moves=[], looks=[], moods=[], shots=[], sfx=[], music=[], fx=[],
              states=[], cards=[])
    cur = None
    for e in events:
        k = e["type"]
        at = T + e.get("at", 0.0)
        si = len(tl["scenes"]) - 1
        if k == "scene":
            if cur:
                cur["t1"] = T
            cast = {}
            for who, spec in e["cast"].items():
                d = spec if isinstance(spec, dict) else dict(x=spec)
                d = dict(d)
                d.setdefault("z", 0.0)
                cast[who] = d
            cur = dict(set=e["set"], cast=cast, music=e["music"], amb=e["amb"], light=e["light"], trans=e["trans"],
                       cam=e["cam"], t0=T, state=e["state"])
            tl["scenes"].append(cur)
            if e["music"] is not None:
                tl["music"].append(dict(t=T, cue=e["music"], gain=1.0))
            if e["state"]:
                tl["states"].append((T, e["state"]))
        elif k == "say":
            key = keys[(e["who"], spoken(e))]
            pcm, words = tts.load_clip(e["who"], key)
            d = len(pcm) / SR
            hop = SR // FPS
            nfr = int(np.ceil(len(pcm) / hop))
            rms = np.array([np.sqrt(np.mean(pcm[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(nfr)])
            ref = np.percentile(rms, 90) + 1e-6
            env = np.clip(rms / ref, 0, 1.3)
            tl["says"].append(dict(who=e["who"], text=e["text"], t0=T, t1=T + d, key=key, env=env.tolist(),
                                   words=words, mood=e["mood"], act=e["act"], to=e["to"], shot=e["shot"],
                                   verse=e["verse"], verse_text=KJV(e["verse"]) if e["verse"] else None,
                                   lie=e["lie"], react=e["react"], card=e["card"], cap=e["cap"], look=e["look"],
                                   scene=si))
            T += d + e["gap"]
        elif k == "wait":
            T += e["sec"]
        elif k == "do":
            tl["dos"].append(dict(who=e["who"], action=e["action"], t=at, dur=e["dur"], kw=e["kw"], scene=si))
        elif k in ("walk", "enter", "leave"):
            tl["moves"].append(dict(kind=k, who=e["who"], t=at, dur=e["dur"], x=e.get("x"), frm=e.get("frm"),
                                    to=e.get("to"), z=e.get("z"), run=e.get("run", False),
                                    how=e.get("how", "walk"), face=e.get("face"), scene=si))
        elif k == "look":
            tl["looks"].append(dict(t=at, who=e["who"], target=e["target"], scene=si))
        elif k == "mood":
            tl["moods"].append(dict(t=at, moods=e["moods"], scene=si))
        elif k == "shot":
            tl["shots"].append(dict(t=at, kind=e["kind"], scene=si))
        elif k == "sfx":
            tl["sfx"].append(dict(name=e["name"], t=at, gain=e["gain"]))
        elif k == "music":
            tl["music"].append(dict(t=at, cue=e["cue"], gain=e["gain"]))
        elif k == "fx":
            tl["fx"].append(dict(t=at, name=e["name"], kw=e["kw"], scene=si))
        elif k == "set":
            tl["states"].append((at, e["state"]))
        elif k == "card":
            tl["cards"].append(dict(t=at, kind=e["kind"], kw=e["kw"], scene=si))
    if cur:
        cur["t1"] = T
    tl["duration"] = T
    for i, s in enumerate(tl["says"]):
        s["i"] = i
    return tl
