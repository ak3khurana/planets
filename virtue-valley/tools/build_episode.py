#!/usr/bin/env python3
"""Build one Virtue Valley episode: audio mix + parallel segment rendering + mux, SRT and chapters.

usage: build_episode.py scripts/ep01_honesty.vvs [--workers 4] [--force]
       build_episode.py scripts/s02/e01_love.vvs --out output/s02
"""
import argparse
import glob
import json
import multiprocessing as mp
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))

from script import parse  # noqa: E402
from timeline import FPS, SPEAKER_LABEL, compile_episode  # noqa: E402

PLAN = None
NEXT_TITLE = None
SEGDIR = None
FORCE = False


def slug(s):
    return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")


def fmt_srt(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_chapter(t):
    t = int(t)
    return f"{t // 60}:{t % 60:02d}"


def work(idx):
    import render
    out = os.path.join(SEGDIR, f"seg{idx:02d}.mp4")
    if os.path.exists(out) and not FORCE:
        return idx, 0.0, "cached"
    t0 = time.time()
    r = render.Renderer(PLAN, PLAN.number)
    r.next_title = NEXT_TITLE
    sp = PLAN.segments[idx]
    tmp = out + ".part.mp4"
    r.render_segment(sp, tmp)
    os.replace(tmp, out)
    return idx, time.time() - t0, f"{sp.type} {sp.end - sp.start:.1f}s"


def wrap_caption(line, maxc=42):
    """At most two balanced lines of ~42 characters (broadcast caption practice), breaking
    after punctuation when that costs little."""
    if len(line) <= maxc:
        return line
    words = line.split(" ")
    best, best_score = line, 1e9
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = max(len(a), len(b)) + (0 if a[-1] in ",.!?:;" else 4) + (12 if max(len(a), len(b)) > maxc else 0)
        if score < best_score:
            best, best_score = a + "\n" + b, score
    return best


def write_srt(plan, path):
    with open(path, "w", encoding="utf-8") as f:
        for i, (s, e, spk, text, typ) in enumerate(plan.subtitles, 1):
            lab = SPEAKER_LABEL.get(spk)
            line = f"{lab}: {text}" if lab else text
            f.write(f"{i}\n{fmt_srt(s)} --> {fmt_srt(e)}\n{wrap_caption(line)}\n\n")


def next_title(script_path, num):
    """Title of episode num+1 from the same folder (scripts/ for Series 1, scripts/s02/ ...)."""
    for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(script_path)), "*.vvs"))):
        with open(f, encoding="utf-8") as fh:
            head = fh.read(800)
        m = re.search(r"^EPISODE:\s*(\d+)", head, re.M)
        t = re.search(r"^TITLE:\s*(.+)$", head, re.M)
        if m and t and int(m.group(1)) == num + 1:
            return t.group(1).strip()
    return None


def chapters(plan, first="A Big Problem!"):
    """YouTube chapters: every chapter must last at least 10 s. When one is too short,
    merge it into the next (keep the later, more specific title)."""
    ch = [(0.0, first)]
    for t, name in plan.chapters:
        if t - ch[-1][0] >= 10.2:
            ch.append((t, name))
        elif len(ch) > 1 and t - ch[-2][0] >= 10.2:
            ch[-1] = (t, name)        # the previous chapter was too short: fold it into the one before
    if plan.duration - ch[-1][0] < 10.2 and len(ch) > 1:
        ch.pop()
    return ch


def logo_off(plan):
    """Ranges (s) when the corner watermark steps aside: the opening fade from black, and the
    title card and end slate, which already show the big logo."""
    out = [[-1.0, 1.5]]
    for s in plan.segments:
        if s.type in ("TITLE", "OUTRO"):
            out.append([round(s.start, 3), round(s.end + 1.0, 3)])
    return out


def watermark_choice():
    """The channel watermark design (1-5) from branding/watermark.txt; None if absent or 'none'.
    VV_WATERMARK overrides it (0 = no watermark)."""
    v = os.environ.get("VV_WATERMARK")
    if v is None:
        p = os.path.join(ROOT, "branding", "watermark.txt")
        v = open(p).read().split()[0] if os.path.exists(p) else ""
    return int(v) if v.isdigit() and 1 <= int(v) <= 5 else None


def main():
    global PLAN, NEXT_TITLE, SEGDIR, FORCE
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--out", default=os.path.join(ROOT, "output"))
    a = ap.parse_args()
    FORCE = a.force
    ep, errs = parse(a.script)
    if errs:
        print("script errors:", errs[:5])
        sys.exit(1)
    t_all = time.time()
    PLAN = compile_episode(ep)
    num = PLAN.number
    title = ep.header["TITLE"]
    # next episode title for the end slate
    import series
    sid = series.ACTIVE
    NEXT_TITLE = next_title(a.script, num)
    tag = f"ep{num:02d}" if sid == 1 else f"season{sid - 10}_e{num:02d}" if sid >= 11 else f"s{sid:02d}e{num:02d}"
    build = os.path.join(ROOT, "build", tag)
    SEGDIR = os.path.join(build, "segments")
    os.makedirs(SEGDIR, exist_ok=True)
    os.makedirs(a.out, exist_ok=True)
    print(f"Episode {num}: {title} — {PLAN.duration / 60:.2f} min, {len(PLAN.segments)} segments", flush=True)

    # audio
    import mix
    t0 = time.time()
    wav = os.path.join(build, "audio.wav")
    mix.build_audio(PLAN, wav)
    print(f"  audio mixed in {time.time() - t0:.0f}s", flush=True)

    # video segments (longest first for load balance)
    order = sorted(range(len(PLAN.segments)), key=lambda i: -(PLAN.segments[i].end - PLAN.segments[i].start))
    ctx = mp.get_context("fork")
    with ctx.Pool(a.workers) as pool:
        for idx, dt, info in pool.imap_unordered(work, order):
            print(f"  seg {idx:02d} {info} rendered in {dt:.0f}s", flush=True)

    lst = os.path.join(build, "concat.txt")
    with open(lst, "w") as f:
        for i in range(len(PLAN.segments)):
            f.write(f"file '{os.path.join(SEGDIR, f'seg{i:02d}.mp4')}'\n")
    video = os.path.join(build, "video.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video], check=True)
    if sid == 1:
        base = f"Virtue_Valley_Ep{num:02d}_{slug(title)}"
        long_title = f"Virtue Valley — Episode {num}: {title}"
    elif sid >= 11:                      # the five-season plan
        base = f"Virtue_Valley_S{sid - 10}E{num:02d}_{slug(title)}"
        long_title = f"Virtue Valley — Season {sid - 10}, Episode {num}: {title}"
    else:
        base = f"Virtue_Valley_S{sid:02d}E{num:02d}_{slug(title)}"
        long_title = f"Virtue Valley — {series.cfg()['title']} {num}: {title}"
    final = os.path.join(a.out, base + ".mp4")
    dur = round(PLAN.duration * FPS) / FPS
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-t", f"{dur:.3f}",
                    "-metadata", f"title={long_title}",
                    "-metadata", "artist=Virtue Valley", "-metadata", "language=eng",
                    "-movflags", "+faststart", final], check=True)
    write_srt(PLAN, os.path.join(a.out, base + ".en.srt"))
    with open(os.path.join(build, "chapters.txt"), "w") as f:
        for t, name in chapters(PLAN):
            f.write(f"{fmt_chapter(t)} {name}\n")
    os.makedirs(os.path.join(ROOT, "build", "masters"), exist_ok=True)
    with open(os.path.join(ROOT, "build", "masters", base + ".json"), "w") as f:
        json.dump({"logo_off": logo_off(PLAN)}, f)
    wm = watermark_choice()
    if wm:
        t0 = time.time()
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "apply_watermark.py"),
                        "--design", str(wm), final], check=True)
        print(f"  watermark {wm} stamped in {time.time() - t0:.0f}s", flush=True)
    size = os.path.getsize(final) / 1e6
    print(f"DONE {final} ({size:.0f} MB, {dur / 60:.2f} min) in {(time.time() - t_all) / 60:.1f} min", flush=True)


if __name__ == "__main__":
    main()
