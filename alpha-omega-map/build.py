#!/usr/bin/env python3
"""Build an episode: voices -> timeline -> acting + camera bake -> soundtrack -> frames -> MP4.

    python3 build.py episodes/s01e01 [--stage timeline|anim|audio|video|all]
                                     [--preview START DUR] [--stills T T ...] [--workers 4]
"""
import argparse
import importlib.util
import os
import pickle
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from engine import dsl  # noqa: E402
from engine.timeline import compile_events  # noqa: E402


def load_script(ep_dir):
    dsl.reset()
    spec = importlib.util.spec_from_file_location("episode_script", os.path.join(ep_dir, "script.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.EPISODE, list(dsl.EVENTS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--stage", default="all")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--preview", nargs=2, type=float, default=None)
    ap.add_argument("--stills", nargs="*", type=float, default=None)
    ap.add_argument("--resume", action="store_true")
    args = ap.parse_args()

    ep_dir = os.path.abspath(args.episode)
    meta, events = load_script(ep_dir)
    build = os.path.join(HERE, "build", meta["code"])
    os.makedirs(build, exist_ok=True)
    tl_path = os.path.join(build, "timeline.pkl")

    t0 = time.time()
    tl = compile_events(events)
    tl["meta"] = meta
    pickle.dump(tl, open(tl_path, "wb"))
    m, s = divmod(tl["duration"], 60)
    print(f"timeline: {len(tl['says'])} lines, {len(tl['scenes'])} scenes, {int(m)}m{s:04.1f}s  "
          f"({time.time() - t0:.1f}s)", flush=True)
    if args.stage == "timeline":
        return

    from engine import render
    render.prepare(tl, build)
    if args.stage == "anim":
        return
    if args.stills is not None:
        for p in render.stills(build, args.stills, os.path.join(build, "stills")):
            print(p)
        return
    if args.stage in ("audio", "all"):
        from engine import mix
        mix.build_audio(tl, build)
        mix.write_subtitles(tl, os.path.join(build, "subtitles.srt"))
    if args.stage in ("video", "all"):
        out = render.render_video(tl, build, workers=args.workers, preview=args.preview, resume=args.resume)
        print("wrote", out)


if __name__ == "__main__":
    main()
