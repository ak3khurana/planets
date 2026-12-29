#!/usr/bin/env python3
"""Stamp a Virtue Valley watermark into the top-right corner of finished episodes.

    python3 tools/apply_watermark.py --design 1 output/*.mp4
    python3 tools/apply_watermark.py --design 3 output/s02/*.mp4

The clean render of each video is kept as a master in build/masters/, so the
design can be changed later without stacking watermarks or losing quality more
than once. A file that has not been stamped yet (a fresh render) replaces its
old master. Stamped files carry the tag  comment=vv_watermark=<N>.
"""
import argparse
import glob
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WM_DIR = os.path.join(ROOT, "branding", "watermarks")
MASTERS = os.path.join(ROOT, "build", "masters")
MARGIN_R, MARGIN_T = 26, 22          # same placement as make_watermarks.py previews


def design_png(n):
    hits = sorted(glob.glob(os.path.join(WM_DIR, f"wm{n}_*.png")))
    hits = [h for h in hits if not h.endswith("_4x.png")]
    if not hits:
        sys.exit(f"no watermark design {n} in {WM_DIR} (run tools/make_watermarks.py)")
    return hits[0]


def tags(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags",
                          "-of", "json", path], capture_output=True, text=True, check=True)
    return json.loads(out.stdout).get("format", {}).get("tags", {})


def stamp(video, png, n, crf):
    t = tags(video)
    os.makedirs(MASTERS, exist_ok=True)
    master = os.path.join(MASTERS, os.path.basename(video))
    if not t.get("comment", "").startswith("vv_watermark="):
        shutil.copy2(video, master)           # fresh render: it becomes the master
    elif not os.path.exists(master):
        sys.exit(f"{video} is already stamped and has no clean master in {MASTERS}")
    tmp = video + ".wm.part.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", master, "-i", png,
           "-filter_complex", f"[0:v][1:v]overlay=W-w-{MARGIN_R}:{MARGIN_T}:format=auto,format=yuv420p[v]",
           "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "medium", "-tune", "animation",
           "-crf", str(crf), "-x264-params", "keyint=48:min-keyint=24", "-c:a", "copy",
           "-map_metadata", "0", "-metadata", f"comment=vv_watermark={n}",
           "-movflags", "+faststart", tmp]
    subprocess.run(cmd, check=True)
    os.replace(tmp, video)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--design", type=int, required=True, choices=range(1, 6))
    ap.add_argument("--crf", type=int, default=18)
    ap.add_argument("videos", nargs="+")
    a = ap.parse_args()
    png = design_png(a.design)
    for v in a.videos:
        print(f"[watermark {a.design}] {os.path.basename(v)}", flush=True)
        stamp(v, png, a.design, a.crf)
    print("done")


if __name__ == "__main__":
    main()
