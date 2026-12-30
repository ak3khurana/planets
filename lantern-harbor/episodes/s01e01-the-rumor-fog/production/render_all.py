"""Render every 3D shot of Episode 1, one Blender process per shot, then pack each shot into a clip.

python3 render_all.py <frames_dir> [--only a,b,c] [--from name] [--worker k/n]

--worker k/n renders every n-th shot starting at k (0-based), so n copies can share the machine.

Frames: <frames_dir>/<shot>/fNNNN.png (on twos only odd frames are rendered; the even ones are filled in here).
Clips:  build/shots/<shot>.mp4 (opaque) or <shot>.mov (transparent, PNG codec with alpha).
A shot is skipped when its clip exists and its timing is unchanged (build/shots/manifest.json).
"""
import fcntl
import glob
import json
import os
import subprocess
import sys
import time

PROD = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(PROD, "build")
CLIPS = os.path.join(BUILD, "shots")
BLENDER_DIR = os.path.join(PROD, "blender")

# composited from paintings, cards and the title film: nothing to render in 3D
COMP_ONLY = {"title", "l03_sl_boat_night", "l04_sl_shore", "l05_sl_net", "l06_sl_peter_jumps", "l07_sl_breakfast",
             "l08_sl_denial", "l10_sl_walk", "l11_sl_bowed", "l12_sl_sunrise", "l15_sl_follow", "l16_sl_whispers",
             "l17_sl_scroll", "l18_scroll_verse", "x01_credits", "x02_end_card"}
TRANSPARENT = {"z01_zip_arrives", "z02_fog_drops", "z03_scatter", "z04_rime", "z05_salt"}


def timeline():
    return json.load(open(os.path.join(BUILD, "timeline.json")))


def signature(s, tl):
    """What a shot's picture depends on in the timeline: its length, its lines (and their takes) and its sound cues."""
    lines = {l["id"]: l for l in tl["lines"]}
    return json.dumps([round(s["end"] - s["start"], 3), s["frames"],
                       [(i, lines[i]["wav"], round(lines[i]["start"] - s["start"], 3)) for i in s["lines"]],
                       [(x["name"], round(x["t"] - s["start"], 3)) for x in tl["sfx"] if x["shot"] == s["name"]]])


def manifest():
    p = os.path.join(CLIPS, "manifest.json")
    return json.load(open(p)) if os.path.exists(p) else {}


def record(name, sig):
    """Add one shot to the manifest, under a lock, so parallel workers never lose each other's entries."""
    os.makedirs(CLIPS, exist_ok=True)
    with open(os.path.join(CLIPS, "manifest.lock"), "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        m = manifest()
        m[name] = sig
        tmp = os.path.join(CLIPS, "manifest.json.tmp")
        json.dump(m, open(tmp, "w"), indent=0)
        os.replace(tmp, os.path.join(CLIPS, "manifest.json"))


def up_to_date(name, clip, sig, man):
    """Clips are re-rendered when their timing changes; after a code change, name the shots with --only."""
    return os.path.exists(clip) and man.get(name) == sig


def fill_twos(d, frames):
    for f in range(1, frames + 1):
        p = os.path.join(d, f"f{f:04d}.png")
        if not os.path.exists(p):
            prev = os.path.join(d, f"f{f - 1:04d}.png")
            if os.path.exists(prev):
                os.symlink(os.path.basename(prev), p)


def pack(name, d, frames):
    os.makedirs(CLIPS, exist_ok=True)
    fill_twos(d, frames)
    if name in TRANSPARENT:
        out = os.path.join(CLIPS, name + ".mov")
        codec = ["-c:v", "png", "-pix_fmt", "rgba"]
    else:
        out = os.path.join(CLIPS, name + ".mp4")
        codec = ["-c:v", "libx264", "-preset", "slow", "-crf", "11", "-pix_fmt", "yuv420p"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i", os.path.join(d, "f%04d.png"),
                    "-frames:v", str(frames)] + codec + [out], check=True)
    return out


def main():
    frames_dir = sys.argv[1]
    opts = dict(zip(sys.argv[2::2], sys.argv[3::2]))
    only = set(opts["--only"].split(",")) if "--only" in opts else None
    start = opts.get("--from")
    tl = timeline()
    shots = [s for s in tl["shots"] if s["name"] not in COMP_ONLY]
    man = manifest()
    if start:
        shots = shots[[s["name"] for s in shots].index(start):]
    if "--worker" in opts:
        k, n = (int(x) for x in opts["--worker"].split("/"))
        shots = shots[k::n]
    t_all = time.time()
    for s in shots:
        name = s["name"]
        if only and name not in only:
            continue
        clip = os.path.join(CLIPS, name + (".mov" if name in TRANSPARENT else ".mp4"))
        sig = signature(s, tl)
        if up_to_date(name, clip, sig, man) and not only:
            print(f"skip {name}", flush=True)
            continue
        d = os.path.join(frames_dir, name)
        tag = os.path.join(d, "SIG")
        if os.path.isdir(d):
            if os.path.exists(tag) and open(tag).read() == sig and not only:
                # an interrupted render of the same timing: keep its frames, but drop the newest, which may be half-written
                done = sorted(glob.glob(os.path.join(d, "f*.png")))
                if done:
                    os.remove(done[-1])
            else:  # stale frames from older code or timing
                for f in glob.glob(os.path.join(d, "*")):
                    os.remove(f)
        os.makedirs(d, exist_ok=True)
        open(tag, "w").write(sig)
        t0 = time.time()
        r = subprocess.run(["blender", "-b", "--factory-startup", "-P", os.path.join(BLENDER_DIR, "render_shot.py"), "--",
                            name, frames_dir], capture_output=True, text=True)
        if "SHOT" not in r.stdout:
            print(f"FAIL {name}\n{(r.stdout + r.stderr)[-3000:]}", flush=True)
            continue
        pack(name, d, s["frames"])
        record(name, sig)
        for f in glob.glob(os.path.join(d, "*.png")):  # keep the disk small: the clip is the record
            os.remove(f)
        print(f"done {name} frames={s['frames']} {time.time() - t0:.0f}s total={((time.time() - t_all) / 60):.0f}m", flush=True)


if __name__ == "__main__":
    main()
