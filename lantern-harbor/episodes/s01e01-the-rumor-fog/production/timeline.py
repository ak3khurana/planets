"""Turn the script plus the rendered voice lengths into a timed edit decision list.

python3 -I timeline.py      -> build/timeline.json and build/timeline.txt
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import voices as V  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
FPS = 24
GAP = 0.34          # breath between spoken lines
TITLE_LEN = 31.79   # the rendered main-title film


def build():
    events = V.parse()
    lines = {l["src"]: l for l in json.load(open(os.path.join(BUILD, "lines.json")))}
    t = 0.0
    out = dict(fps=FPS, scenes=[], shots=[], lines=[], sfx=[], music=[], cards=[])
    shot = None
    music_open = None

    def close_shot(at):
        if shot is not None:
            shot["end"] = round(at, 3)
            out["shots"].append(shot)

    for ev in events:
        k = ev["kind"]
        if k == "scene":
            out["scenes"].append(dict(id=ev["id"], title=ev["title"], start=round(t, 3)))
        elif k == "shot":
            close_shot(t)
            shot = dict(name=ev["name"], scene=ev["scene"], start=round(t, 3), lines=[], cards=[], sfx=[])
        elif k == "pause":
            dur = ev["dur"]
            if shot and shot["name"] == "title":
                dur = TITLE_LEN
            t += dur
        elif k == "line":
            l = lines.get(ev["src"])
            if l is None:
                raise SystemExit(f"script line {ev['src']} has no rendered voice; run voices.py")
            e = dict(l, start=round(t, 3), end=round(t + l["dur"], 3), shot=shot["name"])
            out["lines"].append(e)
            shot["lines"].append(e["id"])
            t += l["dur"] + GAP
        elif k == "sfx":
            out["sfx"].append(dict(name=ev["name"], gain=ev["arg"] or 1.0, t=round(t, 3), shot=shot["name"]))
            shot["sfx"].append(ev["name"])
        elif k == "music":
            if ev["name"] == "stop":
                if music_open:
                    music_open["end"] = round(t, 3)
                    music_open["fade"] = ev["arg"] or 1.0
                    music_open = None
            else:
                if music_open:  # a new cue cuts the old one with a short fade
                    music_open["end"] = round(t, 3)
                    music_open["fade"] = 0.5
                music_open = dict(name=ev["name"], start=round(t, 3), gain=ev["arg"] or 1.0)
                out["music"].append(music_open)
        elif k == "card":
            out["cards"].append(dict(name=ev["name"], t=round(t, 3), shot=shot["name"]))
            shot["cards"].append(ev["name"])
    close_shot(t)
    if music_open:
        music_open["end"], music_open["fade"] = round(t, 3), 2.0
    out["duration"] = round(t, 3)
    for s in out["shots"]:
        s["frames"] = int(round(s["end"] * FPS)) - int(round(s["start"] * FPS))
    json.dump(out, open(os.path.join(BUILD, "timeline.json"), "w"), indent=1, ensure_ascii=False)
    with open(os.path.join(BUILD, "timeline.txt"), "w") as f:
        for s in out["shots"]:
            f.write(f"{fmt(s['start'])}  {s['end'] - s['start']:5.1f}s  {s['name']:<24} {len(s['lines'])} lines\n")
        f.write(f"TOTAL {fmt(t)}  shots {len(out['shots'])}  lines {len(out['lines'])}\n")
    return out


def fmt(t):
    return f"{int(t // 60):02d}:{t % 60:05.2f}"


if __name__ == "__main__":
    o = build()
    print(f"duration {fmt(o['duration'])}, {len(o['shots'])} shots, {len(o['lines'])} lines")
