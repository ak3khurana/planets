"""Render a look-development still.

blender -b --factory-startup -P lookdev/render_still.py -- <shot> <out.png> [width height samples]
Shots: hero (Pinch and Lumi on the dock), beacon (Captain Beacon close-up), duo (character close-up).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402

import harbor as H  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
shot = argv[0] if argv else "hero"
out = argv[1] if len(argv) > 1 else f"/tmp/{shot}.png"
w = int(argv[2]) if len(argv) > 2 else 1920
h = int(argv[3]) if len(argv) > 3 else 1080
samples = int(argv[4]) if len(argv) > 4 else 64

H.build()
H.render_settings(w, h, samples)

if shot == "hero":
    p = H.build_pinch((-0.5, 0.0, 0.06), look=(0.6, 0.15), mood="sing", cap_tilt=-8)
    p.rotation_euler = (0, 0, math.radians(18))
    l = H.build_lumi((0.55, -0.15, 0.06), look=(-0.7, 0.2), mood="smile", flame_size=0.13)
    l.rotation_euler = (0, 0, math.radians(-20))
    H.camera((0.25, -3.9, 0.48), (0.05, 0, 0.92), lens=42, fstop=2.0, focus=3.9)
elif shot == "duo":
    p = H.build_pinch((-0.38, 0.0, 0.06), look=(0.7, 0.0), mood="grin", cap_tilt=-8)
    p.rotation_euler = (0, 0, math.radians(22))
    l = H.build_lumi((0.45, -0.12, 0.06), look=(-0.8, 0.25), mood="sing", flame_size=0.13)
    l.rotation_euler = (0, 0, math.radians(-24))
    H.camera((0.05, -2.5, 0.62), (0.05, 0, 0.62), lens=50, fstop=1.6, focus=2.45)
elif shot == "beacon":
    l = H.build_lumi((-12.2, 54.5, 2.2), look=(0.0, 0.9), mood="smile")
    l.scale = (1.4, 1.4, 1.4)
    H.camera((-7.5, 34, 5.5), (-14, 62, 11.5), lens=35, fstop=None)

elif shot == "thumb_secret":
    # Pinch blurts Lumi's secret: shocked close-up, Lumi small and hurt behind him
    p = H.build_pinch((-0.12, 0.0, 0.06), look=(0.0, -0.1), mood="gasp", cap_tilt=-6, brows="worried")
    p.rotation_euler = (0, 0, math.radians(10))
    l = H.build_lumi((0.75, 0.9, 0.06), look=(-0.6, 0.0), mood="sad", flame_size=0.05)
    l.rotation_euler = (0, 0, math.radians(-30))
    H.camera((0.05, -1.95, 0.74), (0.14, 0, 0.7), lens=40, fstop=2.0, focus=1.95)
elif shot == "thumb_fog":
    # the rumor fog rolls in: Pinch alone on the dock, the harbor swallowed in grey
    p = H.build_pinch((0.4, 0.0, 0.06), look=(-0.6, 0.35), mood="worried", cap_tilt=-6, brows="worried")
    p.rotation_euler = (0, 0, math.radians(-25))
    vol = bpy.context.scene.world.node_tree.nodes.get("Volume Scatter") or None
    for n in bpy.context.scene.world.node_tree.nodes:
        if n.type in ("VOLUME_SCATTER", "PRINCIPLED_VOLUME"):
            n.inputs["Density"].default_value = 0.035
            if "Color" in n.inputs:
                n.inputs["Color"].default_value = (0.75, 0.78, 0.85, 1)
    H.camera((-0.6, -2.6, 0.75), (0.25, 0.5, 0.85), lens=32, fstop=2.8, focus=2.6)
elif shot == "thumb_brave":
    # Lumi lifts it high: big golden flame, eyes to camera
    l = H.build_lumi((0.0, 0.0, 0.06), look=(0.0, -0.05), mood="smile", flame_size=0.21)
    l.rotation_euler = (0, 0, math.radians(-28))
    H.camera((-0.45, -2.5, 0.5), (-0.12, 0, 0.72), lens=34, fstop=2.2, focus=2.5)

bpy.context.scene.render.filepath = out
bpy.ops.render.render(write_still=True)
print("WROTE", out)
