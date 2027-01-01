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
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WM_DIR = os.path.join(ROOT, "branding", "watermarks")
MASTERS = os.path.join(ROOT, "build", "masters")
# Inside the broadcast title-safe area (5% margins), so TVs that overscan and players that crop
# never cut it. The engine keeps this corner free (cards.BRAND_ZONE). Same as make_watermarks.py.
MARGIN_R, MARGIN_T = 96, 54
FADE = 0.5                           # seconds for the watermark to fade out / back in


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


def episode_script(video):
    """scripts/ep01_*.vvs for ..._Ep01_..., scripts/s02/e03_*.vvs for ..._S02E03_..."""
    b = os.path.basename(video)
    m = re.search(r"_S(\d\d)E(\d\d)_", b)
    if m:
        hits = glob.glob(os.path.join(ROOT, "scripts", f"s{m.group(1)}", f"e{m.group(2)}_*.vvs"))
    else:
        m = re.search(r"_Ep(\d\d)_", b)
        hits = glob.glob(os.path.join(ROOT, "scripts", f"ep{m.group(1)}_*.vvs")) if m else []
    return hits[0] if hits else None


def logo_ranges(video):
    """Times when the big Virtue Valley logo is on screen (title card, end slate) plus the
    opening fade from black: the corner watermark steps aside then. Read from the sidecar that
    build_episode writes, else worked out from the episode's script."""
    side = os.path.join(MASTERS, os.path.splitext(os.path.basename(video))[0] + ".json")
    if os.path.exists(side):
        return json.load(open(side))["logo_off"]
    script = episode_script(video)
    if not script:
        return []
    sys.path.insert(0, os.path.join(ROOT, "engine"))
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    from script import parse
    from timeline import compile_episode
    from build_episode import logo_off
    ep, errs = parse(script)
    return logo_off(compile_episode(ep)) if not errs else []


def alpha_expr(ranges):
    ws = [f"clip(min((T-({a:.3f}))/{FADE},({b:.3f}-T)/{FADE}),0,1)" for a, b in ranges]
    m = ws[0]
    for w in ws[1:]:
        m = f"max({m},{w})"
    return f"alpha(X,Y)*(1-{m})"


def size_cap(master):
    """x264 rate cap so the final stays under VV_WM_MAX_MIB (default 385 MiB, below the 400 MiB
    delivery limit; 0 = no cap). Quality is still set by the CRF: the cap only bites where a
    long episode would otherwise run over."""
    max_mib = float(os.environ.get("VV_WM_MAX_MIB", "385"))
    if max_mib <= 0:
        return []
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,bit_rate",
                          "-of", "json", master], capture_output=True, text=True, check=True).stdout
    import json
    info = json.loads(out)
    dur = float(info["format"]["duration"])
    abps = sum(int(st.get("bit_rate") or 0) for st in info["streams"] if st.get("codec_type") == "audio")
    vbps = int((max_mib * 1048576 * 8 / dur - abps) * 0.97)
    return ["-maxrate", str(vbps), "-bufsize", str(2 * vbps)]


def stamp(video, png, n, crf):
    t = tags(video)
    os.makedirs(MASTERS, exist_ok=True)
    master = os.path.join(MASTERS, os.path.basename(video))
    if not t.get("comment", "").startswith("vv_watermark="):
        shutil.copy2(video, master)           # fresh render: it becomes the master
    elif not os.path.exists(master):
        sys.exit(f"{video} is already stamped and has no clean master in {MASTERS}")
    tmp = video + ".wm.part.mp4"
    ranges = logo_ranges(video)
    if ranges:
        wm = f"[1:v]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='{alpha_expr(ranges)}'[w];"
        src = ["-loop", "1", "-framerate", "24", "-i", png]
    else:
        wm = "[1:v]format=rgba[w];"
        src = ["-i", png]
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", master] + src + [
           "-filter_complex", wm + f"[0:v][w]overlay=W-w-{MARGIN_R}:{MARGIN_T}:format=auto:shortest=1,format=yuv420p[v]",
           "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", os.environ.get("VV_WM_PRESET", "fast"), "-tune", "animation",
           "-crf", str(crf)] + size_cap(master) + ["-x264-params", "keyint=48:min-keyint=24", "-c:a", "copy",
           "-map_metadata", "0", "-metadata", f"comment=vv_watermark={n}",
           "-movflags", "+faststart", tmp]
    subprocess.run(cmd, check=True)
    os.replace(tmp, video)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--design", type=int, required=True, choices=range(1, 6))
    ap.add_argument("--crf", type=int, default=int(os.environ.get("VV_WM_CRF", "17")))
    ap.add_argument("videos", nargs="+")
    a = ap.parse_args()
    png = design_png(a.design)
    for v in a.videos:
        print(f"[watermark {a.design}] {os.path.basename(v)}", flush=True)
        stamp(v, png, a.design, a.crf)
    print("done")


if __name__ == "__main__":
    main()
