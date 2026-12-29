"""Cast line-up look test: blender -b --python lineup.py -- out.png [names,comma] [ENGINE]"""
import sys, os, time, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
import kit, cast

a = sys.argv[sys.argv.index("--") + 1:]
out = a[0]
names = a[1].split(",") if len(a) > 1 and a[1] != "all" else list(cast.CAST)
eng = a[2] if len(a) > 2 else "BLENDER_EEVEE"
sc = kit.reset(eng)
sc.render.film_transparent = False
kit.world((0.55, 0.72, 0.95), 0.9)
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))
kit.assign(bpy.context.active_object, kit.mat("Ground", (0.5, 0.62, 0.42), rough=0.9))
x = 0.0
roots = []
widths = {"nani": 2.4, "bholu": 3.6, "goliath": 4.2, "baingan": 2.4, "saul": 2.4, "aloo": 2.4, "lahsun": 2.5, "lamb": 1.6}
pup = kit.mat("Pupil", (0.06, 0.03, 0.02), rough=0.1, coat=1.0)
for nm in names:
    w = widths.get(nm, 2.0)
    r = cast.CAST[nm]()
    x += w / 2
    r.location = (x, 0, 0)
    x += w / 2 + 0.25
    roots.append(r)
    bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.parent == r and ".Eye" in o.name]:
        mw = o.matrix_world
        front = mw @ Vector((0, -1.0, -0.05))
        p = kit.uv_sphere(o.name + "P", 1.0, front, seg=24, rings=12)
        p.scale = (o.scale[0] * 0.5, o.scale[1] * 0.4, o.scale[2] * 0.55)
        p.rotation_euler = o.rotation_euler
        p.parent = None
        kit.assign(p, pup)
kit.studio_lights(3.0)
cx = x / 2
kit.camera((cx, -40, 6), (cx, 0, 1.6), lens=50, ortho=x + 1.0)
t = time.time()
W = int(a[3]) if len(a) > 3 else 2400
kit.render(out, W, int(W * 4.6 / (x + 1.0)), samples=64)
print("RENDER_SECONDS", round(time.time() - t, 1))
