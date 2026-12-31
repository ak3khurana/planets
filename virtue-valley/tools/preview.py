#!/usr/bin/env python3
"""Render a few still frames of an episode without building the whole video.

usage: preview.py SCRIPT WHEN [WHEN ...] [--out sheet.jpg]
  WHEN is seconds ("312.5"), mm:ss ("5:12"), or SEGMENT_TYPE[#n]+offset ("MANTRA+20", "STORY#3+4.5").
Writes one contact sheet (and the individual frames next to it).
"""
import argparse
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault("VV_CBX", "0")     # quick Kokoro voices for picture checks; VV_CBX=1 for the real cast
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))

from script import parse  # noqa: E402
from timeline import compile_episode  # noqa: E402


def resolve(plan, when):
    if when.startswith("LINE:"):          # LINE:some words[+offset]
        body = when[5:]
        off = 0.0
        if re.search(r"\+[\d.]+$", body):
            body, o = body.rsplit("+", 1)
            off = float(o)
        for s in plan.segments:
            for le in s.lines:
                if body.lower() in (le.text or "").lower():
                    return le.start + off
        raise SystemExit(f"no line contains {body!r}")
    m = re.match(r"^([A-Z_]+)(?:#(\d+))?\+([\d.]+)$", when)
    if m:
        typ, n, off = m.group(1), int(m.group(2) or 1), float(m.group(3))
        segs = [s for s in plan.segments if s.type == typ]
        s = segs[n - 1]
        return min(s.start + off, s.end - 0.05)
    if ":" in when:
        mm, ss = when.split(":")
        return int(mm) * 60 + float(ss)
    return float(when)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("when", nargs="+")
    ap.add_argument("--out", default="preview.jpg")
    a = ap.parse_args()
    ep, errs = parse(a.script)
    if errs:
        sys.exit(f"script errors: {errs[:5]}")
    plan = compile_episode(ep)
    import render
    from PIL import Image, ImageDraw
    times = [resolve(plan, w) for w in a.when]
    # one pass per segment for all of its requested times (a segment is always simulated from its start)
    got = {}
    for seg in plan.segments:
        ts = [t for t in times if seg.start <= t < seg.end]
        if not ts:
            continue
        r = render.Renderer(plan, plan.number)
        r.next_title = "Next Title"
        imgs = r.render_segment(seg, None, preview_times=ts)
        fr = {round(t * render.FPS): img for t, img in imgs}
        for t in ts:
            got[t] = (seg.type, fr[round(t * render.FPS)])
    frames = [(t, got[t][0], got[t][1]) for t in times]
    base, _ = os.path.splitext(a.out)
    tiles = []
    for i, (t, typ, img) in enumerate(frames):
        p = f"{base}_{i:02d}.png"
        img.save(p)
        im = Image.open(p).convert("RGB").resize((640, 360))
        ImageDraw.Draw(im).text((8, 6), f"{int(t // 60)}:{t % 60:05.2f} {typ}", fill=(255, 255, 0))
        tiles.append(im)
    cols = 2 if len(tiles) > 1 else 1
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (640 * cols, 360 * rows))
    for i, im in enumerate(tiles):
        sheet.paste(im, ((i % cols) * 640, (i // cols) * 360))
    sheet.save(a.out, quality=88)
    print(a.out, [f"{t:.2f}" for t in times])


if __name__ == "__main__":
    main()
