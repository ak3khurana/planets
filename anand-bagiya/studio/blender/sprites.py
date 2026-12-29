"""Render character sprites + face-anchor JSON.

blender -b --python sprites.py -- <out_dir> <name>[,<name>...]
For each character and view (front, r = turned to screen-right, l = turned to screen-left):
  <name>_<view>.png        body (everything except overlay objects), transparent
  <name>_<view>_over.png   overlay layer (glasses, moustache...) with the body as holdout
  <name>.json              per-view anchors in sprite pixels
"""
import json
import math
import os
import sys
import time

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast  # noqa: E402
import kit  # noqa: E402

PPU = 360          # sprite pixels per Blender unit (all characters share one scale)
VIEWS = {"f": 0.0, "r": 32.0, "l": -32.0}


def descendants(root):
    out = []
    for o in bpy.data.objects:
        p = o.parent
        while p is not None:
            if p == root:
                out.append(o)
                break
            p = p.parent
    return out


def world_bounds(objs):
    dg = bpy.context.evaluated_depsgraph_get()
    lo = Vector((1e9, 1e9, 1e9))
    hi = -lo
    for o in objs:
        if o.type not in ("MESH", "CURVE"):
            continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        mw = o.matrix_world
        for v in me.vertices:
            w = mw @ v.co
            lo = Vector(map(min, lo, w))
            hi = Vector(map(max, hi, w))
        ev.to_mesh_clear()
    return lo, hi


def proj(sc, cam, p, W, H):
    c = world_to_camera_view(sc, cam, Vector(p))
    return [round(c.x * W, 2), round((1 - c.y) * H, 2)]


def eye_ellipse(sc, cam, eye, W, H):
    mw = eye.matrix_world
    pts = []
    for i in range(24):
        th = math.pi * (i + 0.5) / 24
        for j in range(48):
            ph = 2 * math.pi * j / 48
            pts.append(proj(sc, cam, mw @ Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th))), W, H))
    import statistics
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    mx, my = statistics.fmean(xs), statistics.fmean(ys)
    sxx = statistics.fmean([(x - mx) ** 2 for x in xs])
    syy = statistics.fmean([(y - my) ** 2 for y in ys])
    sxy = statistics.fmean([(x - mx) * (y - my) for x, y in zip(xs, ys)])
    ang = 0.5 * math.atan2(2 * sxy, sxx - syy)
    ca, sa = math.cos(ang), math.sin(ang)
    us = [(x - mx) * ca + (y - my) * sa for x, y in zip(xs, ys)]
    vs = [-(x - mx) * sa + (y - my) * ca for x, y in zip(xs, ys)]
    cu, cv = (max(us) + min(us)) / 2, (max(vs) + min(vs)) / 2
    cx, cy = mx + cu * ca - cv * sa, my + cu * sa + cv * ca
    front = proj(sc, cam, mw @ Vector((0, -1, 0)), W, H)
    rx, ry, deg = (max(us) - min(us)) / 2, (max(vs) - min(vs)) / 2, math.degrees(ang)
    if abs(deg) > 45:  # keep rx horizontal-ish
        rx, ry = ry, rx
        deg -= math.copysign(90, deg)
    return dict(c=[round(cx, 2), round(cy, 2)], rx=round(rx, 2), ry=round(ry, 2), ang=round(deg, 2), front=front)


def build_and_render(name, out_dir):
    cast._EYE.clear()  # materials die with each scene reset
    sc = kit.reset("BLENDER_EEVEE")
    sc.render.film_transparent = True
    kit.world((0.62, 0.74, 0.95), 0.75)
    root = cast.CAST[name]()
    objs = descendants(root)
    lo0, hi0 = world_bounds(objs)
    size = max(hi0.x - lo0.x, hi0.z - lo0.z)
    kit.studio_lights(max(1.0, size / 2.2))
    cam = kit.camera((0, -60, 1), (0, 0, 1), ortho=4)
    meta = dict(name=name, ppu=PPU, skin=root.get("skin", "#888888"), brow=root.get("brow", "#222222"),
                mouth_w=root.get("mouth_w", 0.4), views={})
    overlay = [o for o in objs if o.get("overlay")]
    for vk, yaw in VIEWS.items():
        root.rotation_euler = (0, 0, math.radians(yaw))
        bpy.context.view_layer.update()
        lo, hi = world_bounds(objs)
        m = 0.12
        x0, x1, z0, z1 = lo.x - m, hi.x + m, min(lo.z, 0.0) - m, hi.z + m
        W, H = int(round((x1 - x0) * PPU)), int(round((z1 - z0) * PPU))
        W += W % 2
        H += H % 2
        cam.location = ((x0 + x1) / 2, -60, (z0 + z1) / 2)
        cam.rotation_euler = (math.pi / 2, 0, 0)
        cam.data.ortho_scale = max(W, H) / PPU
        sc.render.resolution_x, sc.render.resolution_y = W, H
        bpy.context.view_layer.update()
        eyes = sorted([o for o in objs if ".Eye" in o.name], key=lambda o: o.name)
        anchors = {}
        for o in objs:
            if o.type == "EMPTY" and "." in o.name:
                anchors[o.name.split(".", 1)[1]] = proj(sc, cam, o.matrix_world.translation, W, H)
        v = dict(w=W, h=H, ground=proj(sc, cam, root.matrix_world.translation, W, H),
                 eyes=[eye_ellipse(sc, cam, e, W, H) for e in eyes], anchors=anchors, overlay=bool(overlay))
        # sort eyes screen-left to screen-right
        v["eyes"].sort(key=lambda e: e["c"][0])
        meta["views"][vk] = v
        # body pass
        for o in overlay:
            o.hide_render = True
        t = time.time()
        kit.render(os.path.join(out_dir, f"{name}_{vk}.png"), W, H)
        print("SPRITE", name, vk, W, H, round(time.time() - t, 1), flush=True)
        # overlay pass: overlay objects only, body as holdout
        if overlay:
            for o in objs:
                if o.type in ("MESH", "CURVE"):
                    o.is_holdout = not o.get("overlay")
            for o in overlay:
                o.hide_render = False
            kit.render(os.path.join(out_dir, f"{name}_{vk}_over.png"), W, H)
            for o in objs:
                if o.type in ("MESH", "CURVE"):
                    o.is_holdout = False
    with open(os.path.join(out_dir, f"{name}.json"), "w") as f:
        json.dump(meta, f, indent=1)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]
    out_dir = a[0]
    os.makedirs(out_dir, exist_ok=True)
    for nm in a[1].split(","):
        build_and_render(nm, out_dir)
