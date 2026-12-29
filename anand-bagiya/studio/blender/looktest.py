import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import kit, cast

out = sys.argv[sys.argv.index("--") + 1]
eng = sys.argv[sys.argv.index("--") + 2] if len(sys.argv) > sys.argv.index("--") + 2 else "CYCLES"
sc = kit.reset(eng)
sc.render.film_transparent = False
kit.world((0.45, 0.68, 1.0), 1.0)
# soft garden backdrop: ground + curved sweep
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 8, 0))
g = bpy.context.active_object
kit.assign(g, kit.mat_noise("Ground", (0.42, 0.66, 0.28), (0.36, 0.58, 0.22), scale=2, rough=0.8, bump=0.1))
p = cast.matar(pupils=True); p.location = (-3.4, 0, 0)
k = cast.kaddu(pupils=True); k.location = (0.4, 0.6, 0)
n = cast.gobhi(pupils=True); n.location = (4.2, 0, 0)
kit.studio_lights(2.0)
kit.camera((0, -16, 3.2), (0.3, 0, 1.6), lens=50)
t = time.time()
kit.render(out, 1280, 720, samples=96)
print("RENDER_SECONDS", round(time.time() - t, 1))
