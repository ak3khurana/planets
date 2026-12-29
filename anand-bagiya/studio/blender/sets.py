"""Set plates for the pilot. blender -b --python sets.py -- <out_dir> <set>[,<set>] [scale]

Each set renders:
  <set>.png     background layer (transparent where the 2D sky shows through)
  <set>_fg.png  foreground layer (objects tagged fg, background as holdout) drawn over the characters
  <set>.json    camera (for placing character sprites on the ground plane z=0) + lighting notes
Sets are built at "story scale": 1 unit = one pea-character radius (छोटू is ~2 units tall)."""
import json
import math
import os
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402

R = random.Random(42)
MATS = {}


def mats():
    if MATS:
        return MATS
    m = MATS
    m["grass"] = kit.mat_noise("Grass", (0.22, 0.47, 0.12), (0.46, 0.68, 0.22), scale=0.16, rough=0.9, bump=0.2, detail=8)
    m["grass_far"] = kit.mat_noise("GrassFar", (0.46, 0.64, 0.38), (0.54, 0.70, 0.44), scale=0.12, rough=0.95, bump=0.0)
    m["grass_far2"] = kit.mat_noise("GrassFar2", (0.58, 0.70, 0.56), (0.64, 0.74, 0.62), scale=0.08, rough=0.95, bump=0.0)
    m["dry"] = kit.mat_noise("DryGrass", (0.62, 0.62, 0.30), (0.50, 0.56, 0.24), scale=0.3, rough=0.9, bump=0.15, detail=6)
    m["soil"] = kit.mat_noise("Soil", (0.36, 0.22, 0.12), (0.26, 0.15, 0.08), scale=2.5, rough=0.95, bump=0.5, detail=8)
    m["path"] = kit.mat_noise("Path", (0.74, 0.60, 0.42), (0.62, 0.50, 0.34), scale=1.5, rough=0.95, bump=0.3, detail=6)
    m["rock"] = kit.mat_noise("Rock", (0.62, 0.58, 0.52), (0.46, 0.43, 0.40), scale=2.0, rough=0.85, bump=0.6, detail=8)
    m["bark"] = kit.mat_streak("Bark", (0.36, 0.25, 0.16), (0.24, 0.16, 0.10), scale=3, rough=0.9, axis="Z")
    m["leaf"] = kit.mat_noise("Canopy", (0.18, 0.44, 0.12), (0.30, 0.56, 0.16), scale=3.0, rough=0.7, sss=0.15, bump=0.6, detail=8)
    m["olive"] = kit.mat_noise("OliveLeaf", (0.40, 0.50, 0.30), (0.52, 0.60, 0.40), scale=3.5, rough=0.75, sss=0.1, bump=0.6, detail=8)
    m["wood"] = kit.mat_streak("Plank", (0.62, 0.44, 0.26), (0.48, 0.32, 0.18), scale=5, rough=0.75, axis="X")
    m["clay"] = kit.mat_noise("Clay", (0.74, 0.40, 0.22), (0.62, 0.32, 0.17), scale=6, rough=0.85, bump=0.2)
    m["plaster"] = kit.mat_noise("Plaster", (0.88, 0.74, 0.54), (0.78, 0.64, 0.44), scale=1.5, rough=0.95, bump=0.25, detail=6)
    m["brick"] = kit.mat_noise("Brick", (0.70, 0.38, 0.24), (0.58, 0.30, 0.18), scale=4, rough=0.9, bump=0.3)
    m["water"] = kit.mat("Water", (0.16, 0.42, 0.50), rough=0.04, coat=1.0, spec=0.8)
    m["tent_is"] = kit.mat_bands("TentIsrael", (0.94, 0.90, 0.80), (0.30, 0.42, 0.66), scale=6, rough=0.85, axis="X")
    m["tent_ph"] = kit.mat_bands("TentPhil", (0.62, 0.20, 0.14), (0.24, 0.12, 0.10), scale=6, rough=0.85, axis="X")
    m["fabric"] = kit.mat_bands("TentWall", (0.80, 0.30, 0.16), (0.92, 0.74, 0.42), scale=10, rough=0.9, axis="X")
    m["rug"] = kit.mat_bands("Rug", (0.62, 0.12, 0.12), (0.90, 0.66, 0.22), scale=14, rough=0.95, axis="Y")
    m["gold"] = kit.mat("GoldTrim", (1.0, 0.74, 0.3), rough=0.25, metal=1.0)
    m["marigold"] = kit.mat("Marigold", (1.0, 0.50, 0.02), rough=0.7, sss=0.3)
    m["marigold2"] = kit.mat("Marigold2", (1.0, 0.78, 0.05), rough=0.7, sss=0.3)
    m["string"] = kit.mat("String", (0.15, 0.12, 0.1), rough=0.8)
    m["flame"] = kit.mat("Flame", (1.0, 0.6, 0.15), emission=((1.0, 0.62, 0.18), 30.0))
    m["bulbs"] = [kit.mat(f"Bulb{i}", c, emission=(c, 14.0)) for i, c in enumerate([(1, .8, .3), (1, .35, .25), (.4, .8, 1), (.5, 1, .45)])]
    m["flower"] = [kit.mat(f"Flower{i}", c, rough=0.6, sss=0.2) for i, c in enumerate([(1, .85, .2), (1, 1, 1), (.85, .4, .9), (1, .45, .3)])]
    m["cloth"] = kit.mat("Mat", (0.86, 0.72, 0.40), rough=0.95)
    m["lettuce"] = kit.mat_noise("Lettuce", (0.40, 0.70, 0.20), (0.56, 0.80, 0.30), scale=4, rough=0.6, sss=0.3, bump=0.3)
    return m


def tag_fg(o):
    o["fg"] = 1
    return o


# ---------------------------------------------------------------- reusable elements
def ground(size=80, z_noise=0.25, m=None, res=120, flat_r=6.0, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=res, y_subdivisions=res, size=size, location=loc)
    g = bpy.context.active_object
    seed = R.random() * 100
    def f(co):
        d = math.hypot(co.x, co.y)
        k = min(1.0, max(0.0, (d - flat_r) / 10))
        h = z_noise * (math.sin(co.x * 0.31 + seed) * math.cos(co.y * 0.27 + seed) + 0.5 * math.sin(co.x * 0.73 + co.y * 0.61))
        return Vector((co.x, co.y, co.z + h * (0.25 + 0.75 * k)))
    kit.deform(g, f)
    kit.smooth(g, 0)
    kit.assign(g, m or mats()["grass"])
    return g


def patch(loc, rx, ry, m=None):
    """Worn earth where the cast stands: breaks up the lawn and grounds the characters."""
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.0, fill_type="NGON", location=loc)
    o = bpy.context.active_object
    o.scale = (rx, ry, 1)
    for v in o.data.vertices:
        if v.co.length > 0.5:
            v.co.x *= 1 + 0.12 * math.sin(v.co.y * 7 + rx)
            v.co.y *= 1 + 0.12 * math.cos(v.co.x * 5 + ry)
    kit.assign(o, m or mats()["path"])
    return o


def hill(loc, scale, m):
    h = kit.uv_sphere("Hill", 1.0, loc, seg=64, rings=32)
    h.scale = scale
    kit.smooth(h, 1)
    kit.assign(h, m)
    return h


def rock(loc, s, squash=0.6, m=None):
    r = kit.ico("Rock", 1.0, loc, sub=3)
    sd = R.random() * 10
    kit.deform(r, lambda co: co * (1 + 0.22 * math.sin(co.x * 3 + sd) * math.cos(co.y * 2.5 + sd) + 0.1 * math.sin(co.z * 5 + sd)))
    r.scale = (s * R.uniform(0.8, 1.3), s * R.uniform(0.8, 1.2), s * squash)
    r.rotation_euler = (0, 0, R.random() * 6.28)
    kit.smooth(r, 1)
    kit.assign(r, m or mats()["rock"])
    return r


def tree(loc, h=5.0, spread=2.6, m_leaf=None, n_blobs=16, twist=0.0):
    m = mats()
    x, y, z = loc
    trunk = kit.curve_tube("Trunk", [(x, y, z - 0.2), (x + twist * 0.3, y, z + h * 0.3), (x - twist * 0.2, y, z + h * 0.6), (x + twist * 0.4, y, z + h * 0.78)],
                           radius=0.32 * h / 5, taper_end=True)
    trunk.data.materials.append(m["bark"])
    objs = [trunk]
    for k in range(3):  # main branches
        a = k * 2.1 + R.random()
        b = kit.curve_tube("Branch", [(x, y, z + h * 0.55), (x + math.cos(a) * spread * 0.5, y + math.sin(a) * spread * 0.4, z + h * 0.78),
                                      (x + math.cos(a) * spread * 0.8, y + math.sin(a) * spread * 0.6, z + h * 0.86)], radius=0.12 * h / 5)
        b.data.materials.append(m["bark"])
        objs.append(b)
    for k in range(n_blobs):
        a = R.random() * 6.28
        rr = spread * math.sqrt(R.random())
        c = (x + math.cos(a) * rr, y + math.sin(a) * rr * 0.8, z + h * (0.8 + 0.25 * R.random()) - 0.12 * rr)
        bl = kit.ico("Canopy", 1.0, c, sub=3)
        s = R.uniform(0.9, 1.5) * h / 5
        sd = R.random() * 10
        kit.deform(bl, lambda co: co * (1 + 0.15 * math.sin(co.x * 5 + sd) * math.sin(co.y * 4 + sd) * math.sin(co.z * 6)))
        bl.scale = (s, s, s * 0.8)
        kit.smooth(bl, 1)
        kit.assign(bl, m_leaf or m["leaf"])
        objs.append(bl)
    return objs


_TUFT = {}


def tufts(n, x0, x1, y0, y1, m=None, s=1.0, zfn=None, fg=False):
    """Scatter grass tufts (shared mesh, many objects)."""
    key = m.name if m else "grass"
    if key not in _TUFT:
        verts, faces = [], []
        for b in range(12):
            a = b * 0.53 + R.random()
            lean = R.uniform(0.15, 0.45)
            hgt = R.uniform(0.14, 0.3)
            bx, by = math.cos(a) * 0.06, math.sin(a) * 0.06
            tx, ty = bx + math.cos(a) * lean * hgt, by + math.sin(a) * lean * hgt
            px, py = -math.sin(a) * 0.022, math.cos(a) * 0.022
            i = len(verts)
            verts += [(bx - px, by - py, 0), (bx + px, by + py, 0), (tx, ty, hgt)]
            faces.append((i, i + 1, i + 2))
        me = bpy.data.meshes.new("Tuft")
        me.from_pydata(verts, [], faces)
        me.materials.append(m or kit.mat("Blade", (0.32, 0.6, 0.16), rough=0.7, sss=0.3))
        _TUFT[key] = me
    out = []
    for i in range(n):
        x, y = R.uniform(x0, x1), R.uniform(y0, y1)
        z = zfn(x, y) if zfn else 0.0
        o = bpy.data.objects.new("Tuft", _TUFT[key])
        bpy.context.collection.objects.link(o)
        o.location = (x, y, z)
        o.rotation_euler = (0, 0, R.random() * 6.28)
        sc = s * R.uniform(0.7, 1.4)
        o.scale = (sc, sc, sc)
        if fg:
            tag_fg(o)
        out.append(o)
    return out


def flowers(n, x0, x1, y0, y1, s=1.0):
    m = mats()
    for i in range(n):
        f = kit.ico("Flower", 0.06 * s, (R.uniform(x0, x1), R.uniform(y0, y1), 0.12 * s), sub=1)
        kit.assign(f, m["flower"][i % 4])


def tent(loc, r=1.6, h=2.6, m=None, rot=0.0):
    t = kit.lathe("Tent", lambda u: r * (1 - u) ** 1.15 + 0.04, 0.0, h, nz=24, nseg=48)
    kit.keep_verts(t, lambda co: co.z > 0.001)
    kit.solidify(t, 0.03)
    kit.smooth(t, 1)
    t.location = loc
    t.rotation_euler = (0, 0, rot)
    kit.assign(t, m)
    door = kit.leaf("Door", h * 0.55, r * 0.35, (0, 0, 0), (0, math.radians(-90), 0), curl=0.0, m=kit.mat("DoorDark", (0.08, 0.05, 0.04), rough=1))
    door.location = (loc[0] + math.sin(rot) * 0.0, loc[1] - r * 0.98, loc[2] + 0.02)
    door.rotation_euler = (math.radians(90 - 22), math.radians(-90), 0)
    pole = kit.cylinder("Pole", 0.05, 0.7, (loc[0], loc[1], loc[2] + h + 0.3), verts=8)
    kit.assign(pole, mats()["wood"])
    flag = kit.leaf("Pennant", 0.6, 0.18, (loc[0], loc[1], loc[2] + h + 0.55), (math.radians(90), 0, 0), curl=0.05, m=m)
    return [t, door, pole, flag]


def garland(p0, p1, sag, n, mats_cycle, r=0.09, emissive=False):
    pts = []
    for i in range(n):
        u = i / (n - 1)
        p = Vector(p0).lerp(Vector(p1), u)
        p.z -= sag * 4 * u * (1 - u)
        pts.append(p)
    s = kit.curve_tube("Cord", [tuple(p) for p in pts[:: max(1, n // 8)]] + [tuple(pts[-1])], radius=0.012, taper_end=False)
    s.data.materials.append(mats()["string"])
    out = [s]
    for i, p in enumerate(pts):
        b = kit.ico("Bead", r, tuple(p), sub=2 if not emissive else 1)
        kit.assign(b, mats_cycle[i % len(mats_cycle)])
        out.append(b)
    return out


def diya(loc, s=1.0, light=True):
    m = mats()
    d = kit.uv_sphere("Diya", 0.18 * s, loc, seg=24, rings=12)
    kit.keep_verts(d, lambda co: co.z < 0.02 * s)
    d.scale = (1.0, 1.0, 0.55)
    kit.solidify(d, 0.03 * s)
    kit.assign(d, m["clay"])
    f = kit.uv_sphere("Flame", 0.05 * s, (loc[0], loc[1], loc[2] + 0.08 * s), seg=12, rings=8)
    f.scale = (0.7, 0.7, 1.6)
    kit.assign(f, m["flame"])
    out = [d, f]
    if light:
        L = bpy.data.lights.new("DiyaL", "POINT")
        L.energy = 25 * s
        L.color = (1.0, 0.62, 0.25)
        L.shadow_soft_size = 0.1
        o = bpy.data.objects.new("DiyaL", L)
        bpy.context.collection.objects.link(o)
        o.location = (loc[0], loc[1], loc[2] + 0.25 * s)
    return out


def sun(direction, energy=3.0, color=(1, 0.96, 0.9), angle=3.0):
    L = bpy.data.lights.new("Sun", "SUN")
    L.energy = energy
    L.color = color
    L.angle = math.radians(angle)
    o = bpy.data.objects.new("Sun", L)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler()
    return o


def point(loc, energy, color, size=0.3):
    L = bpy.data.lights.new("Pt", "POINT")
    L.energy = energy
    L.color = color
    L.shadow_soft_size = size
    o = bpy.data.objects.new("Pt", L)
    bpy.context.collection.objects.link(o)
    o.location = loc
    return o


# ---------------------------------------------------------------- LIGHTING presets
def light(preset):
    if preset == "day":
        kit.world((0.55, 0.72, 1.0), 0.9)
        sun((0.5, 0.9, -0.7), 4.2, (1.0, 0.95, 0.86), 4)
    elif preset == "dawn":
        kit.world((0.85, 0.72, 0.62), 0.8)
        sun((-0.8, 0.9, -0.35), 3.4, (1.0, 0.82, 0.62), 5)
    elif preset == "dusk":
        kit.world((0.62, 0.48, 0.62), 0.7)
        sun((0.85, 0.9, -0.22), 3.6, (1.0, 0.62, 0.32), 6)
    elif preset == "night":
        kit.world((0.10, 0.14, 0.30), 0.55)
        sun((-0.4, 0.7, -0.8), 0.5, (0.6, 0.7, 1.0), 4)
    elif preset == "interior":
        kit.world((0.30, 0.20, 0.14), 0.5)


# ---------------------------------------------------------------- SETS
def set_garden(variant):
    m = mats()
    ground(90, 0.15)
    patch((0.5, 1.2, 0.012), 7.5, 2.6)
    # soil beds with little plants, receding
    for row, y in enumerate([4.5, 7.5]):
        for k in range(-3, 4):
            if row == 0 and k in (-1, 0, 1):
                continue
            bed = kit.cylinder("Bed", 1.0, 0.25, (k * 3.6, y, 0.05), verts=4)
            bed.rotation_euler = (0, 0, math.pi / 4)
            bed.scale = (1.4, 0.5, 1)
            kit.assign(bed, m["soil"])
            for j in range(4):
                lt = kit.ico("Lettuce", 0.32, (k * 3.6 - 0.9 + j * 0.6, y, 0.3), sub=2)
                lt.scale = (1, 1, 0.6)
                kit.smooth(lt, 1)
                kit.assign(lt, m["lettuce"])
    # neem tree, left, with a mat beneath
    tree((-7.5, 3.5, 0), h=7.5, spread=4.0, n_blobs=26)
    mat_ = kit.cylinder("Mat", 1.8, 0.03, (-5.8, 2.0, 0.02), verts=4)
    mat_.rotation_euler = (0, 0, math.pi / 4)
    mat_.scale = (1.4, 0.8, 1)
    kit.assign(mat_, m["cloth"])
    # crate stage, right
    crate = kit.cylinder("Crate", 1.0, 0.7, (5.6, 2.6, 0.35), verts=4)
    crate.rotation_euler = (0, 0, math.pi / 4)
    crate.scale = (1.7, 1.1, 1)
    kit.assign(crate, m["wood"])
    # back wall + far trees
    for k in range(-17, 18):
        b = kit.cylinder("Wall", 0.75, 1.1, (k * 1.04, 12.5, 0.55), verts=4)
        b.rotation_euler = (0, 0, math.pi / 4)
        b.scale = (1.0, 0.25, 1)
        kit.assign(b, m["brick"])
    for x in (-14, -6, 3, 11, 17):
        tree((x, 17 + R.uniform(-1, 2), 0), h=R.uniform(5, 8), spread=3.0, n_blobs=14)
    # poles with marigold garlands (and lights)
    poles = [(-4.0, 1.0), (0.0, 1.6), (4.0, 1.0), (8.0, 2.2)]
    for (x, y) in poles:
        p = kit.cylinder("GPole", 0.07, 3.6, (x, y, 1.8), verts=8)
        kit.assign(p, m["wood"])
    for (a, b) in zip(poles, poles[1:]):
        garland((a[0], a[1], 3.5), (b[0], b[1], 3.5), 0.7, 24, [m["marigold"], m["marigold2"]], r=0.1)
        if variant in ("dusk", "night"):
            garland((a[0], a[1], 3.3), (b[0], b[1], 3.3), 1.0, 12, m["bulbs"], r=0.06, emissive=True)
    # pots and diyas
    for x in (-3.0, 3.4):
        pot = kit.uv_sphere("Pot", 0.4, (x, 2.4, 0.35), seg=24, rings=12)
        pot.scale = (1, 1, 0.9)
        kit.assign(pot, m["clay"])
    if variant == "night":
        for x in (-6.8, -5.0, -4.0, 4.4, 6.8):
            diya((x, 1.2, 0.02), 1.4)
        point((-5.8, 1.5, 3.0), 120, (1.0, 0.7, 0.4), 1.0)
        point((5.6, 1.5, 3.0), 120, (1.0, 0.7, 0.4), 1.0)
    elif variant == "dusk":
        for x in (-6.8, -5.0):
            diya((x, 1.2, 0.02), 1.4)
    tufts(2250, -16, 16, -6, 12)
    tufts(120, -11, 11, -6.4, -5.0, s=2.0, fg=True)
    flowers(120, -14, 14, 0, 11)
    light({"dawn": "dawn", "dusk": "dusk", "night": "night"}[variant])
    return dict(cam=((0, -12.5, 2.2), (0, 3.0, 1.5), 32))


def set_hills():
    m = mats()
    ground(120, 0.5, flat_r=8)
    patch((1.0, 1.4, 0.03), 8.0, 2.4)
    hill((-30, 60, -8), (40, 20, 16), m["grass_far2"])
    hill((35, 70, -10), (45, 25, 18), m["grass_far2"])
    hill((-12, 30, -5), (20, 10, 8), m["grass_far"])
    hill((18, 34, -6), (22, 12, 9), m["grass_far"])
    hill((0, 22, -14), (30, 8, 15), m["grass"])
    for x, y, s in [(-6, 4, 0.9), (-7.5, 5, 0.5), (5, 2.5, 0.6), (7, 7, 1.2), (-3, 9, 0.5), (10, 3, 0.7)]:
        rock((x, y, 0.1), s)
    big = rock((-3.2, 1.8, 0.2), 1.1, squash=0.55)  # David's sitting rock
    tree((-11, 7, 0), h=4.2, spread=2.6, m_leaf=m["olive"], n_blobs=12, twist=0.8)
    tree((12, 10, 0), h=3.8, spread=2.2, m_leaf=m["olive"], n_blobs=10, twist=-0.6)
    tree((22, 26, 0), h=3.5, spread=2.0, m_leaf=m["olive"], n_blobs=8, twist=0.5)
    # sheepfold: low ring of stones
    for k in range(26):
        a = 2 * math.pi * k / 26
        if 4.4 < a < 5.3:
            continue
        rock((8.5 + math.cos(a) * 2.2, 13 + math.sin(a) * 1.4, 0.2), 0.32, squash=0.8)
    tufts(3000, -18, 18, -6, 16)
    tufts(140, -11, 11, -6.4, -5.0, s=2.0, fg=True)
    flowers(260, -16, 16, -2, 16)
    light("day")
    return dict(cam=((0, -12.5, 2.4), (0, 3.0, 1.4), 32))


def set_jesse():
    m = mats()
    ground(80, 0.1, m=m["path"], flat_r=12)
    # house: plaster walls, dark doorway, window, roof beams, outside stair
    wall = kit.cylinder("House", 1.0, 4.2, (0.5, 7.5, 2.1), verts=4)
    wall.rotation_euler = (0, 0, math.pi / 4)
    wall.scale = (6.5, 2.4, 1)
    kit.assign(wall, m["plaster"])
    door = kit.cylinder("Doorway", 1.0, 2.6, (-1.2, 5.75, 1.3), verts=4)
    door.rotation_euler = (0, 0, math.pi / 4)
    door.scale = (0.9, 0.2, 1)
    kit.assign(door, kit.mat("Dark", (0.06, 0.04, 0.03), rough=1))
    win = kit.cylinder("Window", 1.0, 0.9, (2.8, 5.75, 2.6), verts=4)
    win.rotation_euler = (0, 0, math.pi / 4)
    win.scale = (0.55, 0.2, 1)
    kit.assign(win, kit.mat("Dark2", (0.08, 0.05, 0.03), rough=1))
    for k in range(12):
        bm = kit.cylinder("Beam", 0.09, 0.8, (-4.8 + k * 0.95, 5.6, 4.0), verts=8)
        bm.rotation_euler = (math.pi / 2, 0, 0)
        kit.assign(bm, m["wood"])
    for k in range(6):
        st = kit.cylinder("Step", 1.0, 0.7 * (k + 1), (6.4 + k * 0.0, 6.6 - 0.0, 0.35 * (k + 1)), verts=4)
        st.rotation_euler = (0, 0, math.pi / 4)
        st.scale = (0.6, 0.6, 1)
        st.location = (6.6 + k * 0.6, 6.4, 0.35 * (k + 1))
        kit.assign(st, m["plaster"])
    # oven, water jars, olive tree, mat
    oven = kit.uv_sphere("Oven", 0.9, (-5.5, 4.5, 0.5), seg=32, rings=16)
    oven.scale = (1, 1, 0.9)
    kit.assign(oven, m["clay"])
    for k, x in enumerate((3.8, 4.5, 5.1)):
        j = kit.uv_sphere("Jar", 0.45, (x, 4.6 - 0.2 * k, 0.55), seg=24, rings=12)
        j.scale = (0.85, 0.85, 1.2)
        kit.assign(j, m["clay"])
    tree((-9, 6, 0), h=5.0, spread=3.0, m_leaf=m["olive"], n_blobs=16, twist=1.0)
    tree((11, 9, 0), h=5.5, spread=3.0, m_leaf=m["olive"], n_blobs=14, twist=-0.8)
    hill((0, 40, -10), (50, 14, 14), m["grass_far2"])
    tufts(320, -16, 16, -2, 2, m=m["dry"])
    tufts(80, -11, 11, -6.4, -5.0, s=2.0, fg=True)
    light("day")
    return dict(cam=((0, -12.5, 2.3), (0, 3.0, 1.6), 32))


def set_elah(close=False):
    m = mats()
    ground(160, 0.6, m=m["dry"], flat_r=10)
    # two facing hills with the valley + brook between
    hill((-34, 30, -12), (32, 22, 18), m["grass_far"])
    hill((34, 30, -12), (32, 22, 18), m["grass_far"])
    hill((0, 80, -20), (70, 20, 26), m["grass_far2"])
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=60, y_subdivisions=4, size=1, location=(0, 0, 0))
    w = bpy.context.active_object
    kit.deform(w, lambda co: Vector((co.x * 3.2 + 1.6 * math.sin(co.y * 6), co.y * 60 + 30, 0.05)))
    kit.assign(w, m["water"])
    # tents: Israel on the left hill, Philistines on the right
    for k in range(7):
        tent((-24 + k * 2.6 - (k % 2), 22 + (k % 3) * 2.2, 3.0 + (k % 3) * 0.8), 1.3, 2.2, m["tent_is"])
        tent((14 + k * 2.6 + (k % 2), 22 + (k % 3) * 2.2, 3.0 + (k % 3) * 0.8), 1.3, 2.2, m["tent_ph"])
    for x, y, s in [(-4, 4, 0.8), (5, 6, 1.1), (-9, 9, 0.7), (9, 3, 0.6), (2, 12, 0.5), (-2, 7, 0.4)]:
        rock((x, y, 0.1), s, m=m["rock"])
    tufts(1250, -20, 20, -6, 18, m=m["dry"])
    tufts(100, -11, 11, -6.4, -5.0, s=2.0, m=m["dry"], fg=True)
    light("day")
    return dict(cam=((0, -12.5, 2.0 if close else 3.2), (0, 3.0, 1.6 if close else 2.4), 32 if close else 26))


def set_camp():
    m = mats()
    ground(100, 0.2, m=m["dry"], flat_r=10)
    patch((0.0, 1.4, 0.03), 7.0, 2.6)
    for k, (x, y) in enumerate([(-6.5, 6), (-2.5, 9), (2.6, 8.5), (7.0, 6.5), (-10, 11), (11, 12), (0, 14)]):
        tent((x, y, 0), 1.9, 3.2, m["tent_is"])
    fire = kit.cylinder("FirePit", 0.6, 0.15, (0.0, 3.5, 0.07), verts=16)
    kit.assign(fire, m["rock"])
    fl = kit.uv_sphere("Fire", 0.35, (0.0, 3.5, 0.45), seg=16, rings=8)
    fl.scale = (1, 1, 1.6)
    kit.assign(fl, m["flame"])
    point((0, 3.5, 1.2), 160, (1.0, 0.6, 0.3), 0.4)
    for k in range(5):
        sp = kit.cylinder("Spear", 0.04, 3.6, (-8 + k * 0.35, 4.0, 1.7), verts=8)
        sp.rotation_euler = (0, math.radians(-12), 0)
        kit.assign(sp, m["wood"])
    for x in (4.5, 5.3):
        bk = kit.cylinder("Basket", 0.45, 0.6, (x, 3.4, 0.3), verts=24)
        kit.assign(bk, kit.mat_streak("Wicker", (0.78, 0.62, 0.36), (0.60, 0.44, 0.22), scale=20, rough=0.9, axis="Z"))
    hill((0, 60, -14), (70, 18, 20), m["grass_far2"])
    tufts(1000, -18, 18, -6, 16, m=m["dry"])
    tufts(80, -11, 11, -6.4, -5.0, s=2.0, m=m["dry"], fg=True)
    light("day")
    return dict(cam=((0, -12.5, 2.3), (0, 3.0, 1.6), 32))


def set_tent():
    m = mats()
    floor = kit.cylinder("Floor", 1.0, 0.05, (0, 4, 0), verts=4)
    floor.rotation_euler = (0, 0, math.pi / 4)
    floor.scale = (20, 14, 1)
    kit.assign(floor, kit.mat_noise("Floor", (0.52, 0.36, 0.22), (0.44, 0.30, 0.18), scale=2, rough=0.95, bump=0.2))
    rug = kit.cylinder("Rug", 1.0, 0.03, (0, 2.8, 0.04), verts=4)
    rug.rotation_euler = (0, 0, math.pi / 4)
    rug.scale = (6.0, 3.2, 1)
    kit.assign(rug, m["rug"])
    wall = kit.lathe("TentWall", lambda u: 11.0, 0, 9, nz=4, nseg=96)
    kit.keep_verts(wall, lambda co: co.y > -2.0 and 0.001 < co.z < 8.99)
    wall.location = (0, 0, 0)
    kit.assign(wall, m["fabric"])
    roof = kit.uv_sphere("Roof", 11.0, (0, 0, 8.5), seg=64, rings=32)
    kit.keep_verts(roof, lambda co: co.z > 0)
    roof.scale = (1, 1, 0.35)
    kit.assign(roof, m["fabric"])
    # throne
    seat = kit.cylinder("Seat", 1.0, 1.1, (0, 6.5, 0.55), verts=4)
    seat.rotation_euler = (0, 0, math.pi / 4)
    seat.scale = (1.6, 1.2, 1)
    kit.assign(seat, m["wood"])
    back = kit.cylinder("Back", 1.0, 3.6, (0, 7.4, 1.8), verts=4)
    back.rotation_euler = (0, 0, math.pi / 4)
    back.scale = (1.7, 0.25, 1)
    kit.assign(back, m["wood"])
    for sx in (-1, 1):
        kn = kit.uv_sphere("Knob", 0.25, (sx * 1.15, 7.4, 3.7), seg=16, rings=8)
        kit.assign(kn, m["gold"])
    cush = kit.uv_sphere("Cushion", 1.0, (0, 6.3, 1.2), seg=24, rings=12)
    cush.scale = (1.1, 0.8, 0.2)
    kit.assign(cush, kit.mat("Velvet", (0.45, 0.06, 0.10), rough=0.6, sheen=0.8))
    # armour stand (for the armour gag) and lamps
    stand = kit.cylinder("Stand", 0.06, 2.4, (5.0, 5.0, 1.2), verts=8)
    kit.assign(stand, m["wood"])
    for x in (-4.5, 4.5):
        lp = kit.cylinder("LampStand", 0.05, 2.2, (x, 7.5, 1.1), verts=8)
        kit.assign(lp, m["gold"])
        diya((x, 7.5, 2.22), 1.6)
        point((x, 7.2, 2.6), 220, (1.0, 0.66, 0.35), 0.5)
    point((0, -4, 6), 400, (1.0, 0.85, 0.7), 3.0)
    light("interior")
    return dict(cam=((0, -12.5, 2.4), (0, 3.0, 1.8), 30))


def set_brook():
    m = mats()
    ground(100, 0.3, flat_r=7)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=80, y_subdivisions=8, size=1, location=(0, 0, 0))
    w = bpy.context.active_object
    kit.deform(w, lambda co: Vector((co.x * 60, co.y * 3.4 + 6.5 + 1.2 * math.sin(co.x * 4), 0.06)))
    kit.assign(w, m["water"])
    for k in range(60):
        x = R.uniform(-16, 16)
        side = R.choice((-1, 1))
        rock((x, 6.5 + 1.2 * math.sin(x / 60 * 4 * 60 / 60) + side * R.uniform(1.6, 2.3), 0.05), R.uniform(0.15, 0.45), squash=0.5)
    for k in range(5):  # the five smooth stones, in the shallows near camera-centre
        st = kit.uv_sphere("Stone", 0.16, (-1.2 + k * 0.55, 4.6 + R.uniform(-0.15, 0.15), 0.08), seg=24, rings=12)
        st.scale = (1.2, 1.0, 0.6)
        kit.smooth(st, 1)
        kit.assign(st, kit.mat_noise(f"Smooth{k}", (0.72, 0.70, 0.66), (0.60, 0.58, 0.55), scale=6, rough=0.35, bump=0.05))
    for k in range(40):  # reeds
        x = R.uniform(-15, 15)
        y = 9.5 + R.uniform(0, 1.5)
        rd = kit.curve_tube("Reed", [(x, y, 0), (x + 0.1, y, 1.2), (x + 0.25, y, 2.0)], radius=0.035)
        rd.data.materials.append(kit.mat("ReedM", (0.40, 0.55, 0.22), rough=0.7))
    tree((-11, 12, 0), h=6, spread=3.2, n_blobs=18)
    tree((12, 13, 0), h=5.2, spread=3.0, m_leaf=m["olive"], n_blobs=14, twist=0.6)
    hill((0, 50, -12), (60, 16, 18), m["grass_far2"])
    tufts(1750, -18, 18, -6, 4.2)
    tufts(800, -18, 18, 9, 18)
    tufts(120, -11, 11, -6.4, -5.0, s=2.0, fg=True)
    flowers(140, -16, 16, -2, 4)
    light("day")
    return dict(cam=((0, -12.5, 2.4), (0, 3.0, 1.3), 32))


SETS = {
    "garden_dawn": lambda: set_garden("dawn"),
    "garden_dusk": lambda: set_garden("dusk"),
    "garden_night": lambda: set_garden("night"),
    "hills": set_hills,
    "jesse": set_jesse,
    "elah": lambda: set_elah(False),
    "elah_close": lambda: set_elah(True),
    "camp": set_camp,
    "tent": set_tent,
    "brook": set_brook,
}


def render_set(name, out_dir, scale=1.0):
    global R
    R = random.Random(42)
    MATS.clear()
    _TUFT.clear()
    sc = kit.reset("BLENDER_EEVEE")
    sc.render.film_transparent = name not in ("tent",)
    e = sc.eevee
    e.use_bloom = name in ("garden_night", "garden_dusk", "tent", "camp")
    e.bloom_intensity = 0.06
    e.taa_render_samples = 64
    e.shadow_cascade_size = "4096"
    info = SETS[name]()
    loc, tgt, lens = info["cam"]
    cam = kit.camera(loc, tgt, lens=lens)
    cam.data.sensor_width = 36
    W, H = int(3200 * scale), int(1800 * scale)
    fg = [o for o in bpy.data.objects if o.get("fg")]
    for o in fg:
        o.hide_render = True
    kit.render(os.path.join(out_dir, f"{name}.png"), W, H)
    if fg:
        sc.render.film_transparent = True
        for o in bpy.data.objects:
            if o.type in ("MESH", "CURVE"):
                o.is_holdout = not o.get("fg")
        for o in fg:
            o.hide_render = False
        kit.render(os.path.join(out_dir, f"{name}_fg.png"), W, H)
    cam_info = dict(location=list(cam.location), rotation_euler=list(cam.rotation_euler), lens=lens, sensor_width=36,
                    matrix_world=[list(r) for r in cam.matrix_world], width=W, height=H)
    with open(os.path.join(out_dir, f"{name}.json"), "w") as f:
        json.dump(dict(name=name, camera=cam_info, transparent=name != "tent"), f, indent=1)


if __name__ == "__main__":
    a = sys.argv[sys.argv.index("--") + 1:]
    out_dir = a[0]
    os.makedirs(out_dir, exist_ok=True)
    scale = float(a[2]) if len(a) > 2 else 1.0
    for nm in a[1].split(","):
        render_set(nm, out_dir, scale)
        print("SET", nm, flush=True)
