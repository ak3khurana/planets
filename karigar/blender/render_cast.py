"""Render every cast member as aligned sprite layers + anchors.json.

python3 render_cast.py OUTDIR [names...] [--preview]
Orthographic camera, 12 deg elevation, 24 deg towards the face, constant
pixels-per-unit so all characters share one scale.
"""
import sys, os, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
import numpy as np
from toylib import *
import cast

META_ONLY = False
PPU = 520          # pixels per world unit
EL, AZ = math.radians(11), math.radians(24)


def cam_dir():
    return Vector((math.sin(AZ) * math.cos(EL), -math.cos(AZ) * math.cos(EL), math.sin(EL)))


def bbox(objs):
    mn = Vector((1e9, 1e9, 1e9)); mx = -mn
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mn = Vector((min(mn[i], w[i]) for i in range(3)))
            mx = Vector((max(mx[i], w[i]) for i in range(3)))
    return mn, mx


def run(name, out, preview=False):
    reset()
    _ = cast._BUILT = None
    toylib_reset_mats()
    P, A, F = cast.BUILDERS[name]()
    bpy.context.view_layer.update()
    objs = [o for v in P.values() for o in v]
    mn, mx = bbox(objs)
    ctr = (mn + mx) / 2
    size = max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z) * 1.12 + 0.3
    ppu = PPU if name in ('chandu', 'chandu_silver', 'golu', 'mitthu', 'turbo') else 330
    W = H = int(size * ppu)
    d = cam_dir()
    cam = camera(tuple(ctr + d * 30), tuple(ctr), ortho=size)
    studio(key=tuple(ctr + Vector((-4, -6, 6))), key_power=1600, fill_power=420, rim_power=1100)
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.cycles.samples = 24 if preview else 72
    sc.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    meta = dict(name=name, W=W, H=H, ppu=ppu, parts={}, anchors={}, frames={})
    for k, v in A.items():
        if isinstance(v, (int, float)):
            meta['anchors'][k] = v * ppu
        else:
            meta['anchors'][k] = project(v)
    for k, (o, u, vv) in F.items():
        p0 = Vector(project(o))
        pu = Vector(project(Vector(o) + Vector(u) * 0.1)) - p0
        pv = Vector(project(Vector(o) + Vector(vv) * 0.1)) - p0
        meta['frames'][k] = dict(o=list(p0), u=[pu.x * 10, pu.y * 10], v=[pv.x * 10, pv.y * 10])
    # wheel face basis (for painting rotating spokes in 2D)
    wb = {}
    for k in A:
        if k.startswith('wheel'):
            c = Vector(A[k])
            p0 = Vector(project(c + Vector((0, -0.06 if c.y < 0 else 0.06, 0))))
            pu = Vector(project(c + Vector((0.3, -0.06 if c.y < 0 else 0.06, 0)))) - p0
            pv = Vector(project(c + Vector((0, -0.06 if c.y < 0 else 0.06, 0.3)))) - p0
            wb[k] = dict(o=list(p0), u=list(pu), v=list(pv))
    meta['wheels'] = wb
    os.makedirs(out, exist_ok=True)
    order = list(P.keys())
    t0 = time.time()
    if META_ONLY:
        old = json.load(open(os.path.join(out, name + '.json')))
        meta['parts'], meta['order'] = old['parts'], old['order']
        json.dump(meta, open(os.path.join(out, name + '.json'), 'w'), indent=1)
        print(name, 'meta updated')
        return
    if preview:
        for o in sc.objects:
            if o.type == 'MESH':
                o.hide_render = False
        render(os.path.join(out, name + '_preview.png'), W // 2, H // 2)
        print(name, 'preview', round(time.time() - t0, 1))
        return
    for part in order:
        hide_all_but(P[part])
        path = os.path.join(out, f'{name}_{part}.png')
        render(path, W, H)
        # crop to content
        img = bpy.data.images.load(path)
        px = np.array(img.pixels[:], dtype=np.float32).reshape(H, W, 4)[::-1]
        bpy.data.images.remove(img)
        a = px[..., 3]
        ys, xs = np.where(a > 0.004)
        if len(xs) == 0:
            continue
        x0, x1, y0, y1 = max(0, xs.min() - 2), min(W, xs.max() + 3), max(0, ys.min() - 2), min(H, ys.max() + 3)
        meta['parts'][part] = dict(file=f'{name}_{part}.png', x=int(x0), y=int(y0), w=int(x1 - x0), h=int(y1 - y0))
        crop(path, x0, y0, x1, y1)
    meta['order'] = order
    json.dump(meta, open(os.path.join(out, name + '.json'), 'w'), indent=1)
    print(name, 'rendered', len(order), 'parts in', round(time.time() - t0, 1), 's')


def crop(path, x0, y0, x1, y1):
    from PIL import Image
    im = Image.open(path)
    im.crop((int(x0), int(y0), int(x1), int(y1))).save(path, optimize=True)


def toylib_reset_mats():
    import toylib
    toylib._mats.clear()


if __name__ == '__main__':
    args = sys.argv[1:]
    preview = '--preview' in args
    META_ONLY = '--meta' in args
    args = [a for a in args if a not in ('--preview', '--meta')]
    out = args[0]
    names = args[1:] or list(cast.BUILDERS.keys())
    for n in names:
        run(n, out, preview)
