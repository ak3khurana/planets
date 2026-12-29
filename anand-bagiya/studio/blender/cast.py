"""Procedural cast for Anand Bagiya (v2).

Every builder returns a root empty. Conventions read by sprites.py:
  * sclera objects are named "<root>.Eye<i>" (3D eyeballs; pupils/lids/brows are drawn in 2D)
  * empties "<root>.Mouth", ".MouthL", ".MouthR", ".CheekL", ".CheekR", ".Top" are face anchors
  * objects with obj["overlay"] = 1 are rendered on a separate layer drawn ABOVE the 2D face
    (spectacles, moustaches, helmet nose guards)
  * root["skin"] is the hex used for 2D eyelids; root["brow"] the brow colour; root["mouth_w"]
Character design rules: one clear silhouette each; big readable eyes set wide; the face sits in
the upper third of the body; colours saturated but natural; materials with subsurface so the
vegetables glow like real produce in sunlight."""
import math
import random

import bpy
from mathutils import Vector

import kit

_EYE = {}


def eye_mat():
    if "m" not in _EYE:
        _EYE["m"] = kit.mat("Sclera", (0.97, 0.97, 0.95), rough=0.16, sss=0.1, sss_radius=(0.5, 0.5, 0.5), coat=1.0)
    return _EYE["m"]


def own(root, *objs):
    for o in objs:
        o.parent = root
    return objs[0] if len(objs) == 1 else objs


def anchor(root, label, loc):
    e = kit.empty(f"{root.name}.{label}", loc)
    e.parent = root
    return e


def face(root, body, eye_x, eye_z, eye_size, mouth_z, mouth_w, cheek=True, depth=0.38, splay=0.0):
    """Places the two sclera on the body surface (ray-cast) and the face anchors."""
    kit.apply_all(body)
    w, d, h = eye_size
    for i, sx in enumerate((-1, 1)):
        loc, n = kit.surf(body, sx * eye_x, eye_z)
        e = kit.uv_sphere(f"{root.name}.Eye{i}", 1.0, loc - n * d * depth, seg=48, rings=24)
        e.scale = (w, d, h)
        n2 = (n + Vector((sx * splay, 0, 0))).normalized()
        e.rotation_euler = n2.to_track_quat("-Y", "Z").to_euler()
        kit.smooth(e, 1)
        kit.assign(e, eye_mat())
        e.parent = root
    for label, x in (("Mouth", 0.0), ("MouthL", -mouth_w / 2), ("MouthR", mouth_w / 2)):
        loc, n = kit.surf(body, x, mouth_z)
        anchor(root, label, loc + n * 0.01)
    if cheek:
        for label, sx in (("CheekL", -1), ("CheekR", 1)):
            loc, n = kit.surf(body, sx * (eye_x + w * 0.55), mouth_z + (eye_z - mouth_z) * 0.35)
            anchor(root, label, loc + n * 0.01)
    root["mouth_w"] = mouth_w


def body_band(name, R, scale, axis, offset, half, m):
    """A cloth band hugging a sphere body: the shell between two parallel tilted planes."""
    b = kit.uv_sphere(name, R * scale, (0, 0, 0), seg=96, rings=48)
    kit.keep_verts(b, lambda co: abs(co.normalized().dot(axis) - offset) < half)
    b.location = (0, 0, R)
    kit.solidify(b, 0.05)
    kit.smooth(b, 1)
    kit.assign(b, m)
    return b


def top_anchor(root, z):
    anchor(root, "Top", Vector((0, 0, z)))


def overlay(o):
    o["overlay"] = 1
    return o


# ---------------------------------------------------------------- materials
def M():
    if "pea" in _EYE:
        return _EYE
    m = _EYE
    m["pea"] = kit.mat_noise("PeaSkin", (0.40, 0.78, 0.16), (0.32, 0.66, 0.12), scale=4, rough=0.3, sss=0.3, bump=0.03, coat=0.4)
    m["pealeaf"] = kit.mat("PeaLeaf", (0.28, 0.58, 0.12), rough=0.45, sss=0.25)
    m["pumpkin"] = kit.mat_noise("PumpkinSkin", (0.96, 0.40, 0.04), (0.84, 0.28, 0.02), scale=3.5, rough=0.4, sss=0.12, bump=0.05, coat=0.25)
    m["stem"] = kit.mat_noise("Stem", (0.40, 0.34, 0.14), (0.30, 0.42, 0.15), scale=12, rough=0.7, bump=0.3)
    m["core"] = kit.mat_noise("GobhiCore", (0.90, 0.86, 0.70), (0.84, 0.84, 0.64), scale=3, rough=0.5, sss=0.35, bump=0.02)
    m["curd"] = kit.mat_noise("Curd", (0.99, 0.96, 0.86), (0.90, 0.85, 0.70), scale=18, rough=0.65, sss=0.35, bump=0.5, detail=8)
    m["cleaf"] = kit.mat_noise("GobhiLeaf", (0.20, 0.46, 0.18), (0.34, 0.58, 0.28), scale=5, rough=0.5, sss=0.25, bump=0.08)
    m["gold"] = kit.mat("Gold", (1.0, 0.74, 0.30), rough=0.22, metal=1.0)
    m["brinjal"] = kit.mat_noise("Brinjal", (0.24, 0.05, 0.32), (0.16, 0.03, 0.24), scale=2.5, rough=0.18, sss=0.08, bump=0.01, coat=1.0)
    m["calyx"] = kit.mat_noise("Calyx", (0.30, 0.50, 0.16), (0.22, 0.40, 0.12), scale=8, rough=0.55, sss=0.15, bump=0.2)
    m["okra"] = kit.mat_noise("Okra", (0.40, 0.68, 0.18), (0.30, 0.56, 0.13), scale=3, rough=0.5, sss=0.25, bump=0.04)
    m["okra"].node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = 0.6
    m["potato"] = kit.mat_noise("Potato", (0.76, 0.56, 0.32), (0.62, 0.44, 0.24), scale=7, rough=0.75, sss=0.08, bump=0.25, detail=6)
    m["tache"] = kit.mat_noise("Tache", (0.92, 0.90, 0.86), (0.80, 0.78, 0.74), scale=30, rough=0.8, bump=0.4)
    m["garlic"] = kit.mat_streak("Garlic", (0.97, 0.95, 0.90), (0.88, 0.80, 0.90), scale=3, rough=0.55, sss=0.3)
    m["root"] = kit.mat("GarlicRoot", (0.95, 0.92, 0.84), rough=0.7, sss=0.3)
    m["chili"] = kit.mat_noise("Chili", (0.86, 0.06, 0.04), (0.70, 0.03, 0.02), scale=3, rough=0.16, sss=0.15, coat=1.0, bump=0.01)
    m["carrot"] = kit.mat_streak("Carrot", (0.98, 0.45, 0.06), (0.88, 0.36, 0.04), scale=9, rough=0.45, sss=0.2)
    m["radish"] = kit.mat_noise("Radish", (0.98, 0.96, 0.94), (0.92, 0.90, 0.88), scale=4, rough=0.35, sss=0.35, coat=0.3)
    m["radtop"] = kit.mat("RadishTop", (0.88, 0.16, 0.42), rough=0.3, sss=0.25, coat=0.3)
    m["fern"] = kit.mat("CarrotLeaf", (0.20, 0.50, 0.12), rough=0.5, sss=0.2)
    m["bronze"] = kit.mat_noise("Bronze", (0.56, 0.34, 0.13), (0.40, 0.24, 0.09), scale=10, rough=0.46, bump=0.1)
    _EYE["bronze"].node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1.0
    m["steel"] = kit.mat("Steel", (0.72, 0.74, 0.78), rough=0.28, metal=1.0)
    m["plume"] = kit.mat_noise("Plume", (0.80, 0.08, 0.06), (0.60, 0.04, 0.04), scale=30, rough=0.85, bump=0.5)
    m["wood"] = kit.mat_streak("Wood", (0.52, 0.32, 0.16), (0.38, 0.22, 0.10), scale=6, rough=0.6, axis="X")
    m["cloth"] = kit.mat_bands("HeadCloth", (0.95, 0.90, 0.76), (0.78, 0.22, 0.14), scale=9)
    m["sash"] = kit.mat("Sash", (0.70, 0.18, 0.12), rough=0.75, sheen=0.5)
    m["ruby"] = kit.mat("Ruby", (0.85, 0.02, 0.08), rough=0.05, coat=1.0, spec=1.0)
    m["sapph"] = kit.mat("Sapphire", (0.05, 0.25, 0.9), rough=0.05, coat=1.0, spec=1.0)
    m["clay"] = kit.mat_noise("Clay", (0.72, 0.36, 0.20), (0.60, 0.28, 0.15), scale=12, rough=0.8, bump=0.2)
    m["cream"] = kit.mat("Cream", (0.98, 0.94, 0.84), rough=0.55, sss=0.3)
    m["tan"] = kit.mat_noise("Tan", (0.74, 0.54, 0.32), (0.66, 0.46, 0.26), scale=20, rough=0.8, bump=0.15)
    m["lambface"] = kit.mat("LambFace", (0.92, 0.82, 0.68), rough=0.55, sss=0.3)
    return m


# ---------------------------------------------------------------- छोटू मटर (pea) — plays दाऊद
def matar(name="Matar", david=False):
    m = M()
    root = kit.empty(name)
    R = 1.0
    body = kit.uv_sphere(name + "Body", R, (0, 0, R), seg=64, rings=32)
    kit.deform(body, lambda co: Vector((co.x, co.y * 0.97, (co.z - R) * 0.96 + R)))
    kit.smooth(body, 2)
    kit.assign(body, m["pea"])
    own(root, body)
    face(root, body, eye_x=0.31, eye_z=1.20, eye_size=(0.30, 0.17, 0.37), mouth_z=0.72, mouth_w=0.42)
    if not david:
        t = kit.curve_tube(name + "Tendril", [(0, 0, 1.9), (0.02, 0, 2.1), (0.12, 0.0, 2.3), (0.28, 0.02, 2.38),
                                             (0.36, 0.0, 2.27), (0.3, -0.02, 2.16), (0.2, 0, 2.2), (0.22, 0, 2.3)], radius=0.045)
        t.data.materials.append(m["pealeaf"])
        lf = kit.leaf(name + "Leaf", 0.55, 0.22, (0.0, 0.0, 1.9), (0, -0.9, 2.6), curl=0.18, m=m["pealeaf"])
        own(root, t, lf)
        top_anchor(root, 2.4)
    else:
        # shepherd's head-cloth: plain cream cap above a striped band (front above the eyes, low at the back)
        hn = Vector((0, 0.194, 0.981))
        cap = kit.sphere_band(name + "Cap", (0, 0, R), R * 1.06, hn, 0.5, 1.0)
        kit.solidify(cap, 0.04)
        kit.smooth(cap, 1)
        kit.assign(cap, m["tan"])
        band = kit.sphere_band(name + "Band", (0, 0, R), R * 1.09, hn, 0.40, 0.56, nh=6)
        kit.solidify(band, 0.05)
        kit.smooth(band, 1)
        kit.assign(band, m["cloth"])
        drape = kit.leaf(name + "Drape", 1.0, 0.75, (0, 0.62, 1.62), (0, math.radians(80), math.radians(90)), curl=0.3, m=m["tan"])
        own(root, cap, band, drape)
        top_anchor(root, 2.1)
    root["skin"] = "#5cae22"
    root["brow"] = "#2f5e12"
    return root


# ---------------------------------------------------------------- भोलू कद्दू (pumpkin) — plays गोलियत
def kaddu(name="Kaddu", goliath=False):
    m = M()
    root = kit.empty(name)
    R = 1.6
    def prof(t):  # t 0..1 bottom..top; oblate superellipse
        return R * 1.04 * max(0.0, 1 - abs(2 * t - 1) ** 2.3) ** (1 / 2.3)
    body = kit.lathe(name + "Body", prof, 0.0, R * 1.58, nz=56, nseg=96, ribs=12, rib_depth=0.11, rib_sharp=0.45)
    kit.deform(body, lambda co: Vector((co.x, co.y, co.z - 0.18 * math.exp(-((co.x ** 2 + co.y ** 2) / 0.12)) * (1 if co.z > 1 else -0.6))))
    kit.smooth(body, 1)
    kit.assign(body, m["pumpkin"])
    own(root, body)
    face(root, body, eye_x=0.44, eye_z=1.6, eye_size=(0.31, 0.17, 0.37), mouth_z=1.1, mouth_w=0.9)
    if not goliath:
        st = kit.cylinder(name + "Stem", 0.16, 0.6, (0, 0, R * 1.58 - 0.12), verts=10)
        kit.deform(st, lambda co: Vector((co.x * (1 - 0.35 * (co.z + 0.3)) + 0.25 * (co.z + 0.3) ** 2, co.y * (1 - 0.35 * (co.z + 0.3)), co.z)))
        kit.smooth(st, 1)
        kit.assign(st, m["stem"])
        own(root, st)
        top_anchor(root, R * 1.62 + 0.3)
    else:
        # bronze bowl helmet on the crown + red crest + nose guard; armour = a cooking pot with handles
        hz = 2.02
        hel = kit.lathe(name + "Helmet", lambda t: 1.47 * max(0.0, 1 - t ** 2.0) ** 0.6, hz, hz + 1.05, nz=40, nseg=96, ribs=8, rib_depth=0.03)
        kit.keep_verts(hel, lambda co: co.z > hz + 0.001)
        kit.solidify(hel, 0.06)
        kit.smooth(hel, 2)
        kit.assign(hel, m["bronze"])
        guards = []
        for sx in (-1, 1):
            g = kit.leaf(f"{name}Guard{sx}", 0.75, 0.42, (sx * 1.36, -0.25, hz + 0.05), (0, math.radians(95), math.radians(90 - sx * 105)), curl=-0.18, m=m["bronze"])
            guards.append(g)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.47, minor_radius=0.075, location=(0, 0, hz + 0.02))
        rim = bpy.context.active_object
        rim.scale = (1.0, 0.97, 1.0)
        kit.smooth(rim, 1)
        kit.assign(rim, m["bronze"])
        crest = kit.uv_sphere(name + "Crest", 1.0, (0, 0.1, hz + 1.06), seg=48, rings=24)
        crest.scale = (0.16, 0.95, 0.4)
        kit.deform(crest, lambda co: Vector((co.x, co.y, co.z - 0.35 * co.y * co.y)))
        kit.smooth(crest, 1)
        kit.assign(crest, m["plume"])
        nose = kit.cylinder(name + "Nose", 0.07, 0.5, (0, 0, 0), verts=16)
        loc, n = kit.surf(body, 0, hz - 0.18)
        nose.location = loc + n * 0.07
        nose.scale = (1.4, 0.6, 1.0)
        kit.smooth(nose, 1)
        kit.assign(nose, m["bronze"])
        overlay(nose)
        pot = kit.lathe(name + "Pot", lambda t: R * 1.1 * (1.0 + 0.03 * math.sin(math.pi * t)), 0.0, 0.74, nz=10, nseg=96)
        kit.keep_verts(pot, lambda co: 0.001 < co.z < 0.739)
        kit.solidify(pot, 0.06)
        kit.smooth(pot, 1)
        kit.assign(pot, m["bronze"])
        bpy.ops.mesh.primitive_torus_add(major_radius=R * 1.12, minor_radius=0.06, location=(0, 0, 0.74))
        lip = bpy.context.active_object
        kit.smooth(lip, 1)
        kit.assign(lip, m["bronze"])
        objs = [hel, rim, crest, nose, pot, lip] + guards
        for sx in (-1, 1):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.26, minor_radius=0.05, location=(sx * (R * 1.12 + 0.18), 0, 0.5))
            h = bpy.context.active_object
            h.rotation_euler = (math.pi / 2, 0, 0)
            kit.smooth(h, 1)
            kit.assign(h, m["bronze"])
            objs.append(h)
        for k in range(16):
            a = 2 * math.pi * k / 16
            rv = kit.uv_sphere(f"{name}Rivet{k}", 0.045, (math.cos(a) * R * 1.15, math.sin(a) * R * 1.15, 0.6), seg=12, rings=8)
            kit.assign(rv, m["steel"])
            objs.append(rv)
        own(root, *objs)
        top_anchor(root, hz + 1.45)
    root["skin"] = "#e9671c"
    root["brow"] = "#5a2a08"
    return root


# ---------------------------------------------------------------- नानी गोभी (cauliflower grandmother) — storyteller
def gobhi(name="Gobhi"):
    m = M()
    root = kit.empty(name)
    rng = random.Random(7)
    body = kit.lathe(name + "Body", lambda t: 0.95 * math.sin(math.pi * min(t, 0.999)) ** 0.55 * (1.0 + 0.08 * (1 - t)), 0.0, 2.05, nz=48, nseg=64)
    kit.smooth(body, 2)
    kit.assign(body, m["core"])
    own(root, body)
    face(root, body, eye_x=0.29, eye_z=1.2, eye_size=(0.21, 0.12, 0.26), mouth_z=0.82, mouth_w=0.36)
    # curd florets: a curly white dome of hair, clear of the face
    cz = 1.62
    n = 0
    for i in range(170):
        u = rng.random()
        phi = rng.random() * 2 * math.pi
        th = math.acos(1 - u * 1.2)
        d = Vector((math.sin(th) * math.cos(phi), math.sin(th) * math.sin(phi), math.cos(th)))
        if d.y < -0.25 and d.z < 0.55:
            continue
        c = Vector((0, 0, cz)) + Vector((d.x * 1.0, d.y * 0.92, d.z * 0.74))
        f = kit.ico(f"{name}F{n}", 0.16 + rng.random() * 0.1, c, sub=2)
        kit.deform(f, lambda co, s=rng.random() * 9: co * (1 + 0.18 * math.sin(co.x * 11 + s) * math.sin(co.y * 13 + s) * math.sin(co.z * 9)))
        kit.smooth(f, 1)
        kit.assign(f, m["curd"])
        f.parent = root
        n += 1
    # leaf shawl: hangs DOWN from the shoulders round the back and sides, open in front
    for k, ang in enumerate([338, 10, 45, 80, 100, 135, 170, 202]):
        a = math.radians(ang)
        if 255 < ang < 285:
            continue
        L = 1.45
        lf = kit.leaf(f"{name}Leaf{k}", L, 0.62, (math.cos(a) * 0.84, math.sin(a) * 0.8, 1.34),
                      (math.radians(rng.uniform(-5, 5)), math.radians(79), a), curl=0.08, m=m["cleaf"])
        lf.parent = root
    # round spectacles (overlay above the 2D pupils)
    objs = []
    for i, sx in enumerate((-1, 1)):
        loc, nn = kit.surf(body, sx * 0.29, 1.2)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.25, minor_radius=0.024, location=loc + nn * 0.06)
        g = bpy.context.active_object
        g.rotation_euler = nn.to_track_quat("Z", "Y").to_euler()
        kit.assign(g, m["gold"])
        objs.append(overlay(g))
    l0, _ = kit.surf(body, -0.06, 1.22)
    l1, _ = kit.surf(body, 0.06, 1.22)
    br = kit.curve_tube(name + "Bridge", [tuple(l0 + Vector((0, -0.07, 0))), (0, l0.y - 0.1, 1.25), tuple(l1 + Vector((0, -0.07, 0)))], radius=0.02, taper_end=False)
    br.data.materials.append(m["gold"])
    objs.append(overlay(br))
    own(root, *objs)
    top_anchor(root, cz + 0.85)
    root["skin"] = "#eeead0"
    root["brow"] = "#b9b4a4"
    return root


# ---------------------------------------------------------------- बैंगन चाचा (brinjal) — plays राजा शाऊल
def baingan(name="Baingan", saul=False):
    m = M()
    root = kit.empty(name)
    H = 3.1
    prof = lambda t: 0.95 * (math.sin(math.pi * min(0.999, t * 0.86 + 0.06)) ** 0.7) * (1.0 - 0.46 * t ** 1.5)
    body = kit.lathe(name + "Body", prof, 0.0, H, nz=64, nseg=64, bend=lambda t: 0.22 * t * t)
    kit.smooth(body, 2)
    kit.assign(body, m["brinjal"])
    own(root, body)
    face(root, body, eye_x=0.27, eye_z=1.95, eye_size=(0.27, 0.15, 0.33), mouth_z=1.42, mouth_w=0.5)
    # calyx cap: green shell + drooping sepals + curved stem
    tx = 0.22
    cap = kit.uv_sphere(name + "Calyx", 0.55, (tx, 0, H - 0.08), seg=48, rings=24)
    kit.keep_verts(cap, lambda co: co.z > -0.12)
    kit.solidify(cap, 0.04)
    kit.smooth(cap, 2)
    kit.assign(cap, m["calyx"])
    objs = [cap]
    for k in range(6):
        a = 2 * math.pi * k / 6 + 0.3
        s = kit.leaf(f"{name}Sepal{k}", 0.75, 0.32, (tx + math.cos(a) * 0.42, math.sin(a) * 0.42, H - 0.12),
                     (0, math.radians(62), a), curl=-0.12, m=m["calyx"])
        objs.append(s)
    st = kit.curve_tube(name + "Stem", [(tx, 0, H + 0.2), (tx + 0.05, 0, H + 0.45), (tx + 0.22, 0, H + 0.62), (tx + 0.4, 0, H + 0.62)], radius=0.09, taper_end=False)
    st.data.materials.append(m["calyx"])
    objs.append(st)
    if saul:
        objs += crown(name, (tx, 0, H + 0.1), 0.42)
        top_anchor(root, H + 0.85)
    else:
        top_anchor(root, H + 0.65)
    own(root, *objs)
    root["skin"] = "#3c0c4c"
    root["brow"] = "#12030f"
    return root


def crown(name, base, r):
    m = M()
    objs = []
    ring = kit.lathe(name + "Crown", lambda t: r, 0, 0.34, nz=4, nseg=64)
    kit.keep_verts(ring, lambda co: 0.001 < co.z < 0.339)
    kit.solidify(ring, 0.04)
    kit.smooth(ring, 1)
    ring.location = base
    kit.assign(ring, m["gold"])
    objs.append(ring)
    for k in range(7):
        a = 2 * math.pi * k / 7 - math.pi / 2
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.09, radius2=0.0, depth=0.22,
                                        location=(base[0] + math.cos(a) * r, base[1] + math.sin(a) * r, base[2] + 0.44))
        c = bpy.context.active_object
        kit.assign(c, m["gold"])
        b = kit.uv_sphere(f"{name}Ball{k}", 0.05, (base[0] + math.cos(a) * r, base[1] + math.sin(a) * r, base[2] + 0.56), seg=12, rings=8)
        kit.assign(b, m["gold"])
        g = kit.uv_sphere(f"{name}Gem{k}", 0.065, (base[0] + math.cos(a) * (r + 0.03), base[1] + math.sin(a) * (r + 0.03), base[2] + 0.17), seg=16, rings=8)
        kit.assign(g, m["ruby"] if k % 2 == 0 else m["sapph"])
        objs += [c, b, g]
    return objs


# ---------------------------------------------------------------- भिंडी तिकड़ी (okra trio) — यिशै's sons / chorus
def bhindi(name="Bhindi", H=2.6, lean=0.0):
    m = M()
    root = kit.empty(name)
    prof = lambda t: 0.44 * (math.sin(math.pi * min(0.999, 0.03 + 0.96 * t)) ** 0.22) * (0.42 + 0.58 * t ** 0.8)
    body = kit.lathe(name + "Body", prof, 0.0, H, nz=64, nseg=60, ribs=5, rib_depth=0.1, rib_sharp=0.8,
                     bend=lambda t: lean * (1 - t) ** 2)
    kit.smooth(body, 2)
    kit.assign(body, m["okra"])
    own(root, body)
    face(root, body, eye_x=0.17, eye_z=H * 0.66, eye_size=(0.19, 0.11, 0.24), mouth_z=H * 0.47, mouth_w=0.26, splay=0.12)
    cap = kit.uv_sphere(name + "Cap", 0.47, (0, 0, H - 0.2), seg=40, rings=20)
    kit.keep_verts(cap, lambda co: co.z > 0.0)
    kit.deform(cap, lambda co: Vector((co.x, co.y, co.z * 0.7 + 0.0 * co.x)))
    kit.solidify(cap, 0.03)
    kit.smooth(cap, 1)
    kit.assign(cap, m["calyx"])
    objs = [cap]
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.6
        sp = kit.leaf(f"{name}Sepal{k}", 0.32, 0.14, (math.cos(a) * 0.38, math.sin(a) * 0.38, H - 0.14),
                      (0, math.radians(55), a), curl=-0.05, m=m["calyx"])
        objs.append(sp)
    st = kit.curve_tube(name + "Stem", [(0, 0, H + 0.05), (0.03, 0, H + 0.3), (0.16, 0, H + 0.44), (0.3, 0, H + 0.4)], radius=0.07, taper_end=False)
    st.data.materials.append(m["calyx"])
    objs.append(st)
    own(root, *objs)
    top_anchor(root, H + 0.45)
    root["skin"] = "#5fa12b"
    root["brow"] = "#2c5112"
    return root


# ---------------------------------------------------------------- आलू दादा (potato grandfather) — plays यिशै
def aloo(name="Aloo"):
    m = M()
    root = kit.empty(name)
    rng = random.Random(3)
    body = kit.uv_sphere(name + "Body", 1.0, (0, 0, 0), seg=64, rings=32)
    bumps = [(Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1))).normalized(), rng.uniform(0.04, 0.09)) for _ in range(9)]
    def f(co):
        d = co.normalized()
        k = 1 + sum(a * math.exp(-((d - b).length / 0.45) ** 2) for b, a in bumps)
        return Vector((co.x * 1.02 * k, co.y * 0.9 * k, co.z * 1.08 * k + 1.08))
    kit.deform(body, f)
    kit.smooth(body, 2)
    kit.assign(body, m["potato"])
    own(root, body)
    face(root, body, eye_x=0.3, eye_z=1.38, eye_size=(0.22, 0.13, 0.25), mouth_z=0.78, mouth_w=0.42)
    # big bushy moustache (overlay): two curled tufts
    objs = []
    for sx in (-1, 1):
        loc, n = kit.surf(body, sx * 0.05, 0.98)
        pts = [tuple(loc + n * 0.06)]
        for k, (dx, dz) in enumerate([(0.18, -0.05), (0.36, -0.1), (0.52, -0.06), (0.6, 0.06), (0.55, 0.15)]):
            p, nn = kit.surf(body, sx * (0.05 + dx * 0.9), 0.98 + dz) if abs(0.05 + dx * 0.9) < 0.85 else (loc, n)
            pts.append(tuple(p + nn * (0.09 - 0.012 * k)))
        t = kit.curve_tube(f"{name}Tache{sx}", pts, radius=0.135, taper_end=True)
        t.data.materials.append(m["tache"])
        objs.append(overlay(t))
    own(root, *objs)
    top_anchor(root, 2.25)
    root["skin"] = "#b8884f"
    root["brow"] = "#e8e4dc"
    return root


# ---------------------------------------------------------------- लहसुन बाबा (garlic) — plays शमूएल
def lahsun(name="Lahsun"):
    m = M()
    root = kit.empty(name)
    rng = random.Random(11)
    def prof(t):
        if t < 0.62:
            return 1.05 * math.sin(math.pi * (0.1 + t / 0.62 * 0.8)) ** 0.6
        u = (t - 0.62) / 0.38
        return max(0.02, 1.05 * math.sin(math.pi * 0.9) ** 0.6 * (1 - u) ** 1.6 + 0.04 * (1 - u))
    body = kit.lathe(name + "Body", prof, 0.08, 2.9, nz=72, nseg=80, ribs=9, rib_depth=0.08, rib_sharp=0.7,
                     bend=lambda t: 0.0 if t < 0.65 else 0.25 * ((t - 0.65) / 0.35) ** 2)
    kit.smooth(body, 2)
    kit.assign(body, m["garlic"])
    own(root, body)
    face(root, body, eye_x=0.3, eye_z=1.3, eye_size=(0.22, 0.13, 0.26), mouth_z=0.86, mouth_w=0.36)
    # root beard: wispy roots falling from under the mouth
    objs = []
    for k in range(26):
        x = rng.uniform(-0.42, 0.42)
        z0 = 0.66 + rng.uniform(-0.05, 0.08) - abs(x) * 0.3
        loc, n = kit.surf(body, x, z0)
        pts = [tuple(loc - n * 0.04)]
        p = loc + n * 0.05
        for s in range(5):
            p = p + Vector((rng.uniform(-0.06, 0.06) + x * 0.06, -0.07, -0.17 - s * 0.03))
            pts.append(tuple(p))
        t = kit.curve_tube(f"{name}Root{k}", pts, radius=0.03 + rng.uniform(0, 0.015), taper_end=True)
        t.data.materials.append(m["root"])
        objs.append(t)
    own(root, *objs)
    top_anchor(root, 2.95)
    root["skin"] = "#efe8de"
    root["brow"] = "#d8d2c8"
    return root


# ---------------------------------------------------------------- मिर्ची सेना (chili soldiers) — the Philistines
def mirchi(name="Mirchi", helmet=True):
    m = M()
    root = kit.empty(name)
    H = 2.3
    prof = lambda t: 0.44 * (math.sin(math.pi * min(0.999, 0.04 + t * 0.9)) ** 0.5) * (1 - 0.35 * (1 - t) ** 3)
    body = kit.lathe(name + "Body", prof, 0.0, H, nz=56, nseg=48, bend=lambda t: 0.3 * (1 - t) ** 2)
    kit.smooth(body, 2)
    kit.assign(body, m["chili"])
    own(root, body)
    face(root, body, eye_x=0.17, eye_z=H * 0.66, eye_size=(0.18, 0.1, 0.22), mouth_z=H * 0.47, mouth_w=0.26, splay=0.1)
    cap = kit.uv_sphere(name + "Calyx", 0.42, (0, 0, H - 0.05), seg=32, rings=16)
    kit.keep_verts(cap, lambda co: co.z > -0.05)
    kit.solidify(cap, 0.03)
    kit.smooth(cap, 1)
    kit.assign(cap, m["calyx"])
    objs = [cap]
    if helmet:
        objs = []
        bpy.data.objects.remove(cap)
        hel = kit.uv_sphere(name + "Helmet", 0.42, (0, 0, H - 0.3), seg=40, rings=20)
        kit.keep_verts(hel, lambda co: co.z > -0.02)
        kit.solidify(hel, 0.04)
        kit.smooth(hel, 1)
        kit.assign(hel, m["bronze"])
        cr = kit.uv_sphere(name + "Crest", 1.0, (0, 0, H + 0.2), seg=24, rings=12)
        cr.scale = (0.07, 0.36, 0.17)
        kit.assign(cr, m["plume"])
        objs += [hel, cr]
    else:
        st = kit.curve_tube(name + "Stem", [(0, 0, H + 0.2), (0.05, 0, H + 0.45), (0.2, 0, H + 0.55)], radius=0.06, taper_end=False)
        st.data.materials.append(m["calyx"])
        objs.append(st)
    own(root, *objs)
    top_anchor(root, H + 0.6)
    root["skin"] = "#c9140c"
    root["brow"] = "#3a0302"
    return root


# ---------------------------------------------------------------- गाजर / मूली (carrot / radish soldiers) — Israel's army
def gajar(name="Gajar", radish=False, helmet=True):
    m = M()
    root = kit.empty(name)
    H = 2.2
    prof = lambda t: 0.5 * (math.sin(math.pi * min(0.999, 0.12 + t * 0.86)) ** 0.3) * (0.55 + 0.45 * t)
    body = kit.lathe(name + "Body", prof, 0.0, H, nz=56, nseg=48)
    if radish:
        mat = kit.mat("RadishGrad", (1, 1, 1), rough=0.35, sss=0.3, coat=0.3)
        nt = mat.node_tree
        p = nt.nodes["Principled BSDF"]
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = 0.8
        mr.inputs["From Max"].default_value = 1.45
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (0.98, 0.96, 0.94, 1)
        ramp.color_ramp.elements[1].color = (0.88, 0.14, 0.42, 1)
        nt.links.new(tc.outputs["Object"], sep.inputs[0])
        nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
        nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
        kit.assign(body, mat)
    else:
        kit.assign(body, m["carrot"])
    kit.smooth(body, 2)
    own(root, body)
    face(root, body, eye_x=0.2, eye_z=H * 0.68, eye_size=(0.2, 0.11, 0.24), mouth_z=H * 0.48, mouth_w=0.3)
    objs = []
    for k in range(5):
        a = 2 * math.pi * k / 5
        lf = kit.leaf(f"{name}Fern{k}", 0.9 if not radish else 1.1, 0.2, (math.cos(a) * 0.08, math.sin(a) * 0.08, H - 0.05),
                      (0, math.radians(-72 + (k % 2) * 10), a), curl=-0.25, m=m["fern"])
        objs.append(lf)
    if helmet:
        hel = kit.uv_sphere(name + "Helmet", 0.40, (0, 0, H - 0.4), seg=40, rings=20)
        kit.keep_verts(hel, lambda co: co.z > 0.0)
        kit.solidify(hel, 0.04)
        kit.smooth(hel, 1)
        kit.assign(hel, m["steel"])
        bpy.ops.mesh.primitive_torus_add(major_radius=0.41, minor_radius=0.04, location=(0, 0, H - 0.4))
        rim = bpy.context.active_object
        kit.assign(rim, m["steel"])
        objs += [hel, rim]
    own(root, *objs)
    top_anchor(root, H + 0.7)
    root["skin"] = "#f2f0ee" if radish else "#ef7214"
    root["brow"] = "#5b1030" if radish else "#7a3004"
    return root


# ---------------------------------------------------------------- फूलगोभी मेमने (floret lambs)
def memna(name="Memna"):
    m = M()
    root = kit.empty(name)
    rng = random.Random(5)
    for i in range(60):
        d = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized()
        c = Vector((d.x * 0.62, d.y * 0.5, d.z * 0.48 + 0.62))
        f = kit.ico(f"{name}W{i}", 0.17 + rng.random() * 0.07, c, sub=2)
        kit.smooth(f, 1)
        kit.assign(f, m["curd"])
        f.parent = root
    fc = kit.uv_sphere(name + "Face", 0.36, (0, -0.52, 0.74), seg=40, rings=20)
    fc.scale = (1.0, 0.8, 1.05)
    kit.smooth(fc, 1)
    kit.assign(fc, m["lambface"])
    own(root, fc)
    kit.apply_all(fc)
    for i, sx in enumerate((-1, 1)):
        loc, n = kit.surf(fc, sx * 0.13, 0.8)
        e = kit.uv_sphere(f"{name}.Eye{i}", 1.0, loc - n * 0.03, seg=32, rings=16)
        e.scale = (0.11, 0.07, 0.13)
        e.rotation_euler = n.to_track_quat("-Y", "Z").to_euler()
        kit.assign(e, eye_mat())
        e.parent = root
        ear = kit.leaf(f"{name}Ear{i}", 0.42, 0.16, (sx * 0.3, -0.42, 0.94), (0, math.radians(20), math.radians(90 - sx * 70)), curl=-0.05, m=m["cleaf"])
        ear.parent = root
    for label, x in (("Mouth", 0.0), ("MouthL", -0.07), ("MouthR", 0.07)):
        loc, n = kit.surf(fc, x, 0.6)
        anchor(root, label, loc + n * 0.01)
    root["mouth_w"] = 0.14
    for k, (x, y) in enumerate([(-0.3, -0.2), (0.3, -0.2), (-0.28, 0.25), (0.28, 0.25)]):
        leg = kit.cylinder(f"{name}Leg{k}", 0.07, 0.3, (x, y, 0.15), verts=12)
        kit.smooth(leg, 1)
        kit.assign(leg, m["core"])
        leg.parent = root
    top_anchor(root, 1.2)
    root["skin"] = "#ead2b0"
    root["brow"] = "#c8bfa8"
    return root


CAST = {
    "nani":    lambda: gobhi("Nani"),
    "chhotu":  lambda: matar("Chhotu"),
    "david":   lambda: matar("David", david=True),
    "bholu":   lambda: kaddu("Bholu"),
    "goliath": lambda: kaddu("Goliath", goliath=True),
    "baingan": lambda: baingan("Baingan"),
    "saul":    lambda: baingan("Saul", saul=True),
    "tinku":   lambda: bhindi("Tinku", 2.75, 0.10),
    "pinku":   lambda: bhindi("Pinku", 2.4, -0.06),
    "chinku":  lambda: bhindi("Chinku", 2.05, 0.14),
    "aloo":    lambda: aloo("Aloo"),
    "lahsun":  lambda: lahsun("Lahsun"),
    "chili":   lambda: mirchi("Chili", helmet=True),
    "carrot":  lambda: gajar("Carrot"),
    "radish":  lambda: gajar("Radish", radish=True),
    "lamb":    lambda: memna("Lamb"),
}
