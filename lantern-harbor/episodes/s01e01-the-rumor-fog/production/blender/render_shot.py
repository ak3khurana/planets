"""Build one shot from shots.py and render its frames.

blender -b --factory-startup -P blender/render_shot.py -- <shot> <out_dir> [--test t1,t2,...] [--pct 100] [--samples 8]
Frames go to <out_dir>/<shot>/f0001.png ... (on twos, only odd frames are written).
"""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import engine  # noqa: E402
import shots  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
name, out = argv[0], argv[1]
opts = dict(zip(argv[2::2], argv[3::2]))
t0 = time.time()
S = engine.Shot(name)
shots.SHOTS[name](S)
S.finish()
sc = bpy.context.scene
sc.render.resolution_percentage = int(opts.get("--pct", 100))
if "--samples" in opts:
    sc.eevee.taa_render_samples = int(opts["--samples"])
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA" if S.transparent else "RGB"
d = os.path.join(out, name)
os.makedirs(d, exist_ok=True)
print(f"BUILD {name} {time.time() - t0:.1f}s frames={S.frames} step={S.step}", flush=True)
if "--test" in opts:
    frames = [engine.A.fr(float(t)) for t in opts["--test"].split(",")]
else:
    frames = list(range(1, S.frames + 1, S.step))
for f in frames:
    p = os.path.join(d, f"f{f:04d}.png")
    if os.path.exists(p) and "--test" not in opts and "--force" not in opts:
        continue
    sc.frame_set(f)
    sc.render.filepath = p
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"FRAME {name} {f} {time.time() - t:.1f}s", flush=True)
open(os.path.join(d, "DONE"), "w").write(f"{S.frames} {S.step}\n") if "--test" not in opts else None
print(f"SHOT {name} done in {time.time() - t0:.0f}s", flush=True)
