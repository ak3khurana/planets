"""Lay out the beat sheet in time using the measured voice clips.

Usage: python3 timeline.py ep001
Writes build/<ep>/timeline.json (read by the animation engine and the mixer)
and build/<ep>/captions.vtt / captions.srt.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts import load_beats, ROOT

FPS = 24
ALL_OFFSETS = {"SAMMY": 0.0, "HAZEL": 0.035, "BENNY": -0.02, "GRANDPA": 0.06}


def caption_text(s):
    s = s.replace("*", "")
    return re.sub(r"\s+", " ", s).strip()


def chunks(text, maxlen=84):
    """Split long captions at sentence/clause boundaries into ≤2-line cues."""
    words, out, cur = text.split(), [], ""
    for w in words:
        if len(cur) + len(w) + 1 > maxlen and cur:
            out.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
        if cur.endswith((".", "!", "?", ":")) and len(cur) > maxlen * .55:
            out.append(cur)
            cur = ""
    if cur:
        out.append(cur)
    return out


def ts(t, sep="."):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", sep)


def build(ep, extra_caps=None):
    m = load_beats(ep)
    vo_dir = os.path.join(ROOT, "build", ep, "vo")
    index = json.load(open(os.path.join(vo_dir, "index.json")))
    t = 0.0
    beats, clips, segs, caps = {}, [], [], []
    for b in m.BEATS:
        if b.get("seg"):
            segs.append(dict(title=b["seg"], start=round(t, 3)))
        if b["kind"] == "line":
            start = t + b.get("pre", 0.0)
            vs = index[b["id"]]
            dur = max(v["dur"] for v in vs)
            end = start + dur
            for v in vs:
                off = ALL_OFFSETS.get(v["who"], 0.0) if b["who"] == "ALL" else 0.0
                clips.append(dict(who=v["who"], beat=b["id"], file=v["file"], start=round(start + off, 3),
                                  end=round(start + off + v["dur"], 3), env=v["env"], fx=b.get("fx"), v=b.get("v", 0)))
            beats[b["id"]] = dict(kind="line", who=b["who"], text=caption_text(b["text"]), start=round(start, 3), end=round(end, 3))
            # captions
            label = {"GLITZ+GLAM": "GLITZ & GLAM", "OWL": "PROFESSOR HOOT", "TURNIP": "MRS. TURNIP", "GRANDPA": "GRANDPA MOSS",
                     **getattr(m, "LABELS", {})}.get(b["who"], b["who"])
            parts = chunks(caption_text(b["text"]))
            total_chars = sum(len(p) for p in parts)
            ct = start
            for i, p in enumerate(parts):
                d = dur * len(p) / total_chars
                caps.append((ct, ct + d, (f"[{label}] " if i == 0 else "") + p))
                ct += d
            t = end + b.get("gap", 0.32)
        else:
            beats[b["id"]] = dict(kind=b["kind"], start=round(t, 3), end=round(t + b["dur"], 3), prompt=b.get("prompt"))
            t += b["dur"]
    total = round(t, 3)
    tl = dict(fps=FPS, total=total, beats=beats, clips=clips, segs=segs,
              sfx=[dict(name=n, t=round(beats[b["id"]]["start"] + off, 3)) for b in m.BEATS for (n, off) in b.get("sfx", [])])
    spath = os.path.join(ROOT, "build", ep, "sung.json")  # singing mouth envelopes (audio lives in songs/)
    if os.path.exists(spath):
        for c in json.load(open(spath)):
            st = beats[c["beat"]]["start"] + c["offset"]
            tl["clips"].append(dict(who=c["who"], beat=c["beat"], file=None, start=round(st, 3), end=round(st + c["dur"], 3), env=c["env"], fx="sung", v=0))
    swpath = os.path.join(ROOT, "build", ep, "sungwords.json")  # karaoke timing of the sung lines
    if os.path.exists(swpath):
        tl["sungwords"] = [dict(beat=l["beat"], start=round(beats[l["beat"]]["start"] + l["start"], 3), end=round(beats[l["beat"]]["start"] + l["end"], 3),
                                words=[round(beats[l["beat"]]["start"] + w, 3) for w in l["words"]]) for l in json.load(open(swpath))]
    wpath = os.path.join(ROOT, "build", ep, "words.json")
    if os.path.exists(wpath):
        tl["words"] = json.load(open(wpath))
    if extra_caps:
        for (bid, off, dur, text) in extra_caps:
            caps.append((beats[bid]["start"] + off, beats[bid]["start"] + off + dur, text))
    caps.sort()
    out = os.path.join(ROOT, "build", ep)
    json.dump(tl, open(os.path.join(out, "timeline.json"), "w"))
    with open(os.path.join(out, "captions.vtt"), "w") as f:
        f.write("WEBVTT\n\n")
        for i, (a, b2, txt) in enumerate(caps, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b2)}\n{txt}\n\n")
    with open(os.path.join(out, "captions.srt"), "w") as f:
        for i, (a, b2, txt) in enumerate(caps, 1):
            f.write(f"{i}\n{ts(a, ',')} --> {ts(b2, ',')}\n{txt}\n\n")
    return tl


if __name__ == "__main__":
    ep = sys.argv[1] if len(sys.argv) > 1 else "ep001"
    extra = None
    lyr = os.path.join(ROOT, "build", ep, "lyrics.json")
    if os.path.exists(lyr):
        extra = json.load(open(lyr))
    tl = build(ep, extra)
    print(f"total {tl['total']:.1f}s = {int(tl['total'] // 60)}:{tl['total'] % 60:04.1f}; {len(tl['clips'])} clips")
    for s in tl["segs"]:
        print(f"  {int(s['start'] // 60)}:{s['start'] % 60:04.1f}  {s['title']}")
