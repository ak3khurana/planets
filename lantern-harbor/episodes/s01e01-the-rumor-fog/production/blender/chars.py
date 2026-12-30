"""Animatable characters for Episode 1.

Every builder returns an Actor: a root empty plus named controls that anim.py keys.
Characters face -Y when the root's Z rotation is 0. Heights are in metres of the
harbour set (Pinch is 1.25 tall).
"""
import math
import os
import sys

import bmesh
import bpy

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "lookdev"))
import harbor as H  # noqa: E402

M = H.M


class Actor:
    def __init__(self, name, root, height):
        self.name = name
        self.root = root
        self.height = height
        self.body = None          # pivot at the base for squash, lean and hop
        self.eyes = []            # (eye_root, gaze_pivot)
        self.mouth_open = None    # empty scaled by the lip-sync envelope
        self.mouth_closed = {}    # mood -> object shown when not talking
        self.mood = "smile"
        self.brows = []           # (brow_obj, base_loc, base_rot)
        self.extra = {}           # character-specific controls
        self.speaker = name.upper()
        self.talk_style = "mouth"  # mouth | beak | stache


def _eye(name, parent, loc, r, iris):
    """Eye with a gaze pivot (rotate it to look) and a root you squash to blink."""
    root = H.empty(name, loc, parent)
    H.sphere(name + "_white", r, (0, 0, 0), (1, 0.8, 1), M["eye_white"], parent=root)
    gaze = H.empty(name + "_gaze", (0, 0, 0), root)
    H.sphere(name + "_iris", r * 0.56, (0, -r * 0.62, 0), (1, 0.35, 1), M[iris], parent=gaze)
    H.sphere(name + "_pupil", r * 0.32, (0, -r * 0.78, 0), (1, 0.3, 1), M["pupil"], parent=gaze)
    H.sphere(name + "_catch", r * 0.12, (r * 0.16, -r * 0.86, r * 0.18), (1, 0.5, 1), M["catch"], parent=gaze)
    return root, gaze


def _brow(name, parent, x, y, z, w=0.075, m=None, sign=1):
    pts = [(-w, 0.012, -0.018), (0, 0, 0.012), (w, 0.012, -0.018)]
    o = H.mouth_curve(name, parent, pts, bevel=0.013, m=m)
    o.location = (x, y, z)
    return o


def _mouth_set(actor, parent, loc, w, h, depth, curves, bevel=0.012, open_scale=1.0):
    """An open mouth (scaled by lip-sync) plus closed mood curves, all at `loc`."""
    om = H.open_mouth(actor.name + "_mouthO", parent, loc, w=w * open_scale, h=h * open_scale, depth=depth)
    om.scale = (1, 1, 0.02)
    om.hide_render = True
    actor.mouth_open = om
    for mood, pts in curves.items():
        c = H.mouth_curve(f"{actor.name}_mouth_{mood}", parent, [(loc[0] + p[0], loc[1] + p[1], loc[2] + p[2]) for p in pts],
                          bevel=bevel)
        c.hide_render = mood != "smile"
        actor.mouth_closed[mood] = c


def _halfsphere(name, r, keep="lower"):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r)
    o = bpy.context.active_object
    o.name = name
    bm = bmesh.new()
    bm.from_mesh(o.data)
    if keep == "lower":
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.0001], context="VERTS")
    else:
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.0001], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()
    H.smooth(o)
    return o


# ---------------------------------------------------------------- Pinch
def pinch(loc=(0, 0, 0), face=0.0, name="Pinch"):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 1.25)
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    glass = H.cyl(name + "_glass", 0.31, 0.9, (0, 0, 0.45), m=M["glass"], verts=64, parent=body, r2=0.28)
    md = glass.modifiers.new("bev", "BEVEL")
    md.width, md.segments = 0.06, 6
    # salt: a column scaled from its base (z=0.02) so the level can drop
    salt_mat = H.mat(name + "_salt", (0.96, 0.96, 0.95), rough=0.55)
    H.add_noise_bump(salt_mat, scale=260, strength=0.6)
    level = H.empty(name + "_saltlevel", (0, 0, 0.02), body)
    s = H.cyl(name + "_salt", 0.285, 0.56, (0, 0, 0.28), m=salt_mat, verts=64, parent=level, r2=0.268)
    md = s.modifiers.new("bev", "BEVEL")
    md.width, md.segments = 0.03, 3
    H.sphere(name + "_salt_top", 0.268, (0, 0, 0.56), (1, 1, 0.16), salt_mat, parent=level)
    a.extra["salt_level"] = level
    a.extra["salt_mat"] = salt_mat
    cap = H.empty(name + "_cap", (0, 0, 0.9), body)
    cap.rotation_euler = (0, math.radians(8), 0)
    H.cyl(name + "_band", 0.29, 0.12, (0, 0, 0.03), m=M["chrome"], parent=cap)
    for i in range(5):
        H.torus(f"{name}_thread{i}", 0.291, 0.005, (0, 0, -0.02 + i * 0.022), m=M["chrome"], parent=cap)
    H.sphere(name + "_dome", 0.29, (0, 0, 0.085), (1, 1, 0.5), M["chrome"], parent=cap)
    for i, (hx, hy) in enumerate([(0, 0), (0.09, 0), (-0.09, 0), (0.045, 0.08), (-0.045, 0.08), (0.045, -0.08), (-0.045, -0.08)]):
        H.cyl(f"{name}_hole{i}", 0.017, 0.01, (hx, hy, 0.23), m=M["hole"], verts=16, parent=cap)
    a.extra["cap"] = cap
    for side, x in (("L", -0.12), ("R", 0.12)):
        a.eyes.append(_eye(f"{name}_eye{side}", body, (x, -0.305, 0.665), 0.1, "iris_blue"))
    brow_m = M.get("brow") or H.mat("brow", (0.25, 0.27, 0.3), rough=0.4)
    M["brow"] = brow_m
    for side, x in (("L", -0.12), ("R", 0.12)):
        b = _brow(f"{name}_brow{side}", body, x, -0.322, 0.80, m=brow_m)
        a.brows.append((b, tuple(b.location), tuple(b.rotation_euler)))
    _mouth_set(a, body, (0, -0.3, 0.53), 0.11, 0.09, 0.04, {
        "smile": [(-0.11, 0, -0.01), (0, -0.015, -0.07), (0.11, 0, 0.0)],
        "flat": [(-0.07, -0.005, -0.03), (0, -0.012, -0.035), (0.07, -0.005, -0.03)],
        "worried": [(-0.075, -0.005, -0.04), (0, -0.012, -0.015), (0.075, -0.005, -0.035)],
        "sad": [(-0.08, -0.005, -0.06), (0, -0.012, -0.02), (0.08, -0.005, -0.06)],
    })
    return a


# ---------------------------------------------------------------- Lumi
def lumi(loc=(0, 0, 0), face=0.0, name="Lumi", flame_size=0.15):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 0.75)
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    H.sphere(name + "_body_m", 0.5, (0, 0, 0.3), (1.0, 0.92, 0.62), M["terracotta"], parent=body)
    H.sphere(name + "_fill", 0.07, (0, 0.02, 0.6), (1, 1, 0.25), M["terracotta_dark"], parent=body)
    H.cyl(name + "_spout", 0.13, 0.42, (0.55, 0, 0.36), (0, math.radians(72), 0), M["terracotta"], parent=body, r2=0.1)
    H.torus(name + "_nozzle", 0.095, 0.035, (0.75, 0, 0.42), (0, math.radians(72), 0), M["terracotta"], parent=body)
    H.torus(name + "_handle", 0.13, 0.045, (-0.53, 0, 0.42), (math.radians(90), 0, 0), M["terracotta"], parent=body)
    fl = H.flame(name + "_flame", body, (0.8, 0, 0.5), size=0.15)
    fl.scale = (flame_size / 0.15,) * 3
    a.extra["flame"] = fl
    a.extra["flame_light"] = bpy.data.objects[name + "_flame_light"]
    a.extra["flame_light"].data.use_shadow = False
    for side, x in (("L", -0.15), ("R", 0.13)):
        a.eyes.append(_eye(f"{name}_eye{side}", body, (x, -0.42, 0.42), 0.11, "iris_brown"))
    H.sphere(name + "_cheekL", 0.05, (-0.29, -0.4, 0.29), (1, 0.4, 0.6), M["cheek"], parent=body)
    H.sphere(name + "_cheekR", 0.05, (0.27, -0.4, 0.29), (1, 0.4, 0.6), M["cheek"], parent=body)
    # soft lids for sad / sleepy looks: terracotta caps that slide down over the eyes
    for side, x in (("L", -0.15), ("R", 0.13)):
        lid = _halfsphere(f"{name}_lid{side}", 0.118, keep="upper")
        lid.data.materials.append(M["terracotta"])
        lid.location = (x, -0.42, 0.42)
        lid.scale = (1, 0.85, 1)
        lid.rotation_euler = (math.radians(-90), 0, 0)  # fully open (folded back)
        H.link(lid, body)
        a.extra.setdefault("lids", []).append(lid)
    _mouth_set(a, body, (-0.01, -0.455, 0.28), 0.065, 0.06, 0.03, {
        "smile": [(-0.06, -0.01, -0.01), (0, -0.02, -0.04), (0.06, -0.01, -0.01)],
        "flat": [(-0.05, -0.012, -0.02), (0, -0.018, -0.022), (0.05, -0.012, -0.02)],
        "sad": [(-0.055, -0.01, -0.035), (0, -0.02, -0.005), (0.055, -0.01, -0.035)],
        "worried": [(-0.05, -0.012, -0.03), (0, -0.018, -0.012), (0.05, -0.012, -0.025)],
    }, bevel=0.009)
    return a


# ---------------------------------------------------------------- Captain Beacon (the lighthouse)
def beacon(loc=(-14, 62, 1.0), scale=1.0, beam_angle=200, name="Beacon", cracked=True):
    root = H.build_beacon(loc, scale=scale, beam_angle=beam_angle)
    a = Actor(name, root, 18.4 * scale)
    a.body = root
    a.talk_style = "stache"
    # replace the baked eyes with rigged ones
    for side in ("L", "R"):
        for o in [o for o in bpy.data.objects if o.name.startswith(f"Beacon_eye{side}")]:
            bpy.data.objects.remove(o, do_unlink=True)
    for side, x in (("L", -0.75), ("R", 0.75)):
        a.eyes.append(_eye(f"Beacon_eye{side}", root, (x * 1.12, -1.68, 11.7), 0.74, "iris_brown"))
        a.brows.append((bpy.data.objects[f"Beacon_brow{side}"], tuple(bpy.data.objects[f"Beacon_brow{side}"].location),
                        tuple(bpy.data.objects[f"Beacon_brow{side}"].rotation_euler)))
    a.extra["staches"] = [bpy.data.objects["Beacon_stacheL"], bpy.data.objects["Beacon_stacheR"]]
    a.extra["pivot"] = bpy.data.objects["Beacon_pivot"]
    a.extra["beam"] = bpy.data.objects["Beacon_beam"]
    a.extra["lamp"] = bpy.data.objects["Beacon_lamplight"]
    if cracked:  # a thin dark crack across the lantern glass
        crack_m = H.mat("crack", (0.02, 0.02, 0.02), rough=0.5)
        pts = [(-0.55, -1.26, 15.9), (-0.2, -1.3, 15.55), (0.05, -1.3, 15.7), (0.35, -1.29, 15.2), (0.6, -1.25, 14.95)]
        c = H.mouth_curve("Beacon_crack", root, pts, bevel=0.009, m=crack_m)
        a.extra["crack"] = c
    return a


# ---------------------------------------------------------------- Old Brass
def old_brass(loc=(0, 0, 0), face=0.0, name="Brass"):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 1.45)
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    brass = H.mat("brass", (0.78, 0.55, 0.22), rough=0.32, metal=1.0)
    H.add_noise_bump(brass, scale=9, strength=0.25)  # dents
    dark = H.mat("brass_dark", (0.35, 0.22, 0.08), rough=0.4, metal=1.0)
    glow = H.mat("brass_glow", (1, 0.85, 0.55), emit=(1.0, 0.7, 0.32), emit_strength=1.6)
    pane = H.mat("brass_pane", (0.3, 0.25, 0.18), rough=0.15, alpha=1.0)
    H.cyl(name + "_base", 0.42, 0.18, (0, 0, 0.09), m=brass, verts=48, parent=body)
    H.cyl(name + "_cage", 0.36, 0.78, (0, 0, 0.57), m=pane, verts=48, parent=body)
    H.sphere(name + "_core", 0.16, (0, 0.05, 0.6), (1, 1, 1.4), glow, parent=body)
    for i in range(6):
        ang = i / 6 * math.tau + math.pi / 6
        H.cyl(f"{name}_bar{i}", 0.025, 0.8, (0.37 * math.cos(ang), 0.37 * math.sin(ang), 0.57), m=brass, verts=12, parent=body)
    H.torus(name + "_ringlo", 0.375, 0.03, (0, 0, 0.2), m=brass, parent=body)
    H.torus(name + "_ringhi", 0.375, 0.03, (0, 0, 0.96), m=brass, parent=body)
    H.cyl(name + "_roof", 0.42, 0.3, (0, 0, 1.1), m=brass, verts=48, parent=body, r2=0.12)
    H.cyl(name + "_chimney", 0.1, 0.14, (0, 0, 1.31), m=dark, verts=24, parent=body)
    H.torus(name + "_handle", 0.2, 0.03, (0, 0, 1.5), (math.radians(90), 0, 0), m=brass, parent=body)
    H.point_light(name + "_light", (0, 0.05, 0.62), (1.0, 0.7, 0.35), 10, radius=0.1, shadow=False, parent=body)
    # face on a brass plate on the front
    H.cyl(name + "_plate", 0.3, 0.04, (0, -0.37, 0.6), (math.radians(90), 0, 0), m=brass, verts=48, parent=body)
    for side, x in (("L", -0.12), ("R", 0.12)):
        a.eyes.append(_eye(f"{name}_eye{side}", body, (x, -0.41, 0.68), 0.075, "iris_brown"))
        H.torus(f"{name}_spec{side}", 0.095, 0.009, (x, -0.47, 0.68), (math.radians(90), 0, 0), m=dark, parent=body)
    H.cyl(name + "_bridge", 0.008, 0.06, (0, -0.475, 0.7), (0, math.radians(90), 0), m=dark, verts=8, parent=body)
    stache = M.get("stache_grey") or H.mat("stache_grey", (0.85, 0.85, 0.82), rough=0.7)
    for side, sx in (("L", -1), ("R", 1)):
        o = H.sphere(f"{name}_stache{side}", 1, (sx * 0.075, -0.42, 0.53), (0.085, 0.04, 0.035), stache, parent=body)
        o.rotation_euler = (0, sx * math.radians(18), 0)
    for side, x in (("L", -0.12), ("R", 0.12)):
        b = _brow(f"{name}_brow{side}", body, x, -0.425, 0.79, w=0.06, m=stache)
        a.brows.append((b, tuple(b.location), tuple(b.rotation_euler)))
    _mouth_set(a, body, (0, -0.4, 0.47), 0.07, 0.06, 0.03, {
        "smile": [(-0.06, -0.01, 0.0), (0, -0.018, -0.03), (0.06, -0.01, 0.0)],
        "flat": [(-0.05, -0.01, -0.01), (0, -0.016, -0.012), (0.05, -0.01, -0.01)],
    }, bevel=0.01)
    return a


# ---------------------------------------------------------------- the Gossip Gulls
def gull(kind="gilly", loc=(0, 0, 0), face=0.0):
    name = kind.capitalize()
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    size = 1.6 if kind == "gus" else 1.0
    root.scale = (size,) * 3
    a = Actor(name, root, 0.9 * size)
    a.talk_style = "beak"
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    white = M.get("gull_white") or H.mat("gull_white", (0.93, 0.93, 0.9), rough=0.7)
    grey = M.get("gull_grey") or H.mat("gull_grey", (0.36, 0.4, 0.46), rough=0.6)
    beak_m = M.get("beak") or H.mat("beak", (0.98, 0.78, 0.12), rough=0.45)
    M.update(gull_white=white, gull_grey=grey, beak=beak_m)
    black = M.get("wingtip") or H.mat("wingtip", (0.04, 0.04, 0.05), rough=0.5)
    leg_m = M.get("gull_leg") or H.mat("gull_leg", (0.95, 0.6, 0.45), rough=0.6)
    M.update(wingtip=black, gull_leg=leg_m)
    torso = H.sphere(name + "_torso", 0.3, (0, 0.08, 0.4), (0.78, 1.45, 0.85), white, parent=body)
    torso.rotation_euler = (math.radians(-12), 0, 0)
    H.sphere(name + "_mantle", 0.3, (0, 0.14, 0.48), (0.7, 1.3, 0.55), grey, parent=body).rotation_euler = (math.radians(-12), 0, 0)
    H.sphere(name + "_tail", 0.12, (0, 0.52, 0.42), (0.7, 1.2, 0.25), white, parent=body).rotation_euler = (math.radians(-18), 0, 0)
    for side, sx in (("L", -1), ("R", 1)):
        piv = H.empty(f"{name}_wing{side}", (sx * 0.17, -0.02, 0.5), body)
        w = H.sphere(f"{name}_wingm{side}", 1, (sx * 0.035, 0.24, -0.04), (0.06, 0.36, 0.14), grey, parent=piv)
        w.rotation_euler = (math.radians(-14), sx * math.radians(-14), 0)
        H.sphere(f"{name}_tip{side}", 1, (sx * 0.02, 0.6, 0.02), (0.045, 0.16, 0.06), black, parent=piv).rotation_euler = (math.radians(-16), 0, 0)
        a.extra.setdefault("wings", []).append(piv)
        H.cyl(f"{name}_leg{side}", 0.018, 0.22, (sx * 0.09, 0.08, 0.11), m=leg_m, verts=8, parent=body)
        H.sphere(f"{name}_foot{side}", 0.07, (sx * 0.09, 0.0, 0.01), (0.8, 1.2, 0.2), leg_m, parent=body)
    head = H.empty(name + "_head", (0, -0.22, 0.7), body)
    a.extra["head"] = head
    H.sphere(name + "_skull", 0.17, (0, 0, 0.05), (0.92, 1.1, 0.9), white, parent=head)
    upper = H.cyl(name + "_beakU", 0.04, 0.28, (0, -0.3, 0.03), (math.radians(90), 0, 0), beak_m, verts=24, parent=head, r2=0.014)
    H.sphere(name + "_hook", 0.022, (0, -0.44, 0.02), (1, 1.3, 1), beak_m, parent=head)
    jaw = H.empty(name + "_jaw", (0, -0.16, -0.005), head)
    H.cyl(name + "_beakL", 0.032, 0.24, (0, -0.12, -0.02), (math.radians(90), 0, 0), beak_m, verts=24, parent=jaw, r2=0.012)
    H.sphere(name + "_beakspot", 0.018, (0, -0.2, -0.032), m=H.mat("beakspot", (0.8, 0.1, 0.05)), parent=jaw)
    a.extra["jaw"] = jaw
    a.mouth_open = jaw
    for side, x in (("L", -0.085), ("R", 0.085)):
        a.eyes.append(_eye(f"{name}_eye{side}", head, (x, -0.14, 0.12), 0.055, "iris_brown"))
        b = _brow(f"{name}_brow{side}", head, x, -0.175, 0.19, w=0.045, m=grey)
        a.brows.append((b, tuple(b.location), tuple(b.rotation_euler)))
    if kind == "gilly":  # a pink ribbon
        rib = H.mat("ribbon", (0.95, 0.35, 0.55), rough=0.5)
        for sx in (-1, 1):
            H.sphere(f"{name}_bow{sx}", 1, (sx * 0.06, 0.02, 0.24), (0.07, 0.03, 0.045), rib, parent=head).rotation_euler = (0, sx * 0.4, 0)
        H.sphere(f"{name}_knot", 0.025, (0, 0.02, 0.24), m=rib, parent=head)
    elif kind == "gully":  # a crooked crest feather
        for i in range(3):
            o = H.sphere(f"{name}_crest{i}", 1, (0.02 * i, 0.02, 0.26 + 0.02 * i), (0.02, 0.06, 0.09), grey, parent=head)
            o.rotation_euler = (math.radians(-30), math.radians(25 + 12 * i), 0)
    return a


# ---------------------------------------------------------------- Zip the firefly
def zip_fly(loc=(0, 0, 0), face=0.0, name="Zip"):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 0.32)
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    shell = H.mat("zip_shell", (0.12, 0.1, 0.16), rough=0.35, coat=0.6)
    red = H.mat("zip_red", (0.85, 0.22, 0.12), rough=0.45)
    glow = H.mat("zip_glow", (1, 1, 0.6), emit=(0.85, 1.0, 0.3), emit_strength=12)
    wing = H.mat("zip_wing", (0.85, 0.92, 1.0), rough=0.1, transmission=1.0, alpha=0.25)
    brass = M.get("brass") or H.mat("brass", (0.78, 0.55, 0.22), rough=0.32, metal=1.0)
    M["brass"] = brass
    H.sphere(name + "_thorax", 0.07, (0, 0, 0), (1, 1.1, 0.9), shell, parent=body)
    H.sphere(name + "_abdomen", 0.08, (0, 0.13, -0.02), (0.9, 1.4, 0.85), shell, parent=body)
    tail = H.sphere(name + "_tail", 0.075, (0, 0.22, -0.035), (0.85, 0.9, 0.8), glow, parent=body)
    a.extra["tail"] = tail
    H.point_light(name + "_light", (0, 0.24, -0.04), (0.8, 1.0, 0.35), 12, radius=0.05, shadow=False, parent=body)
    head = H.empty(name + "_head", (0, -0.1, 0.03), body)
    H.sphere(name + "_skull", 0.075, (0, 0, 0), (1, 0.95, 0.95), red, parent=head)
    for side, x in (("L", -0.035), ("R", 0.035)):
        a.eyes.append(_eye(f"{name}_eye{side}", head, (x, -0.06, 0.025), 0.03, "iris_brown"))
        H.torus(f"{name}_goggle{side}", 0.036, 0.008, (x, -0.075, 0.025), (math.radians(90), 0, 0), m=brass, parent=head)
        ant = H.cyl(f"{name}_ant{side}", 0.004, 0.12, (x * 1.4, -0.02, 0.11), (math.radians(-25), x * 8, 0), shell, verts=6, parent=head)
        H.sphere(f"{name}_antb{side}", 0.012, (x * 2.0, -0.05, 0.165), m=shell, parent=head)
    H.cyl(name + "_strap", 0.074, 0.016, (0, 0.0, 0.025), (math.radians(90), 0, 0), brass, verts=24, parent=head)
    for side, sx in (("L", -1), ("R", 1)):
        for k, (yy, ln) in enumerate(((0.0, 0.16), (0.07, 0.13))):
            piv = H.empty(f"{name}_wing{side}{k}", (sx * 0.04, yy, 0.05), body)
            w = H.sphere(f"{name}_wingm{side}{k}", 1, (sx * ln * 0.5, 0.02, 0), (ln * 0.5, 0.045, 0.006), wing, parent=piv)
            a.extra.setdefault("wings", []).append(piv)
    _mouth_set(a, head, (0, -0.072, -0.02), 0.022, 0.018, 0.01, {
        "smile": [(-0.02, 0, 0.0), (0, -0.004, -0.01), (0.02, 0, 0.0)]}, bevel=0.004)
    return a


# ---------------------------------------------------------------- the Grumpy Crab
def crab(loc=(0, 0, 0), face=0.0, name="Crab"):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 0.3)
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    shell = H.mat("crab_shell", (0.82, 0.22, 0.08), rough=0.45, coat=0.4)
    H.sphere(name + "_shell", 0.2, (0, 0, 0.12), (1.3, 0.9, 0.45), shell, parent=body)
    for side, sx in (("L", -1), ("R", 1)):
        for k in range(3):
            leg = H.cyl(f"{name}_leg{side}{k}", 0.015, 0.22, (sx * 0.27, 0.06 - k * 0.07, 0.06), (0, sx * math.radians(65), 0), shell, verts=8, parent=body)
        claw = H.empty(f"{name}_claw{side}", (sx * 0.26, -0.15, 0.12), body)
        H.sphere(f"{name}_clawm{side}", 0.08, (0, -0.05, 0), (0.8, 1.2, 0.6), shell, parent=claw)
        pin = H.empty(f"{name}_pincer{side}", (0, -0.1, 0.02), claw)
        H.sphere(f"{name}_pincerm{side}", 0.05, (0, -0.04, 0.02), (0.5, 1.0, 0.35), shell, parent=pin)
        a.extra.setdefault("pincers", []).append(pin)
        H.cyl(f"{name}_stalk{side}", 0.012, 0.12, (sx * 0.06, -0.12, 0.24), m=shell, verts=8, parent=body)
        a.eyes.append(_eye(f"{name}_eye{side}", body, (sx * 0.06, -0.13, 0.32), 0.035, "iris_brown"))
        b = _brow(f"{name}_brow{side}", body, sx * 0.06, -0.15, 0.365, w=0.035, m=H.mat("crab_brow", (0.15, 0.03, 0.02)))
        b.rotation_euler = (0, -sx * math.radians(25), 0)
        a.brows.append((b, tuple(b.location), tuple(b.rotation_euler)))
    _mouth_set(a, body, (0, -0.17, 0.12), 0.04, 0.03, 0.02, {
        "smile": [(-0.04, 0, 0.0), (0, -0.005, 0.015), (0.04, 0, 0.0)]}, bevel=0.006)
    return a


# ---------------------------------------------------------------- townsfolk
def paper_lantern(loc=(0, 0, 0), face=0.0, name="Mei", color=(0.85, 0.12, 0.08), size=0.42):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, size * 2.4)
    body = H.empty(name + "_body", (0, 0, 0), root)
    a.body = body
    paper = H.mat(name + "_paper", color, rough=0.8, emit=tuple(min(1, c * 1.2 + 0.15) for c in color), emit_strength=1.4)
    gold = M.get("gold") or H.mat("gold", (0.85, 0.62, 0.2), rough=0.3, metal=1.0)
    M["gold"] = gold
    H.sphere(name + "_paper_m", size, (0, 0, size * 1.2), (1, 1, 0.82), paper, parent=body)
    for k in range(5):
        z = size * (1.2 + (k - 2) * 0.3)
        r = size * math.sqrt(max(0.0, 1 - ((k - 2) * 0.3 / 0.82) ** 2)) * 1.005
        H.torus(f"{name}_rib{k}", r, size * 0.02, (0, 0, z), m=H.mat(name + "_ribm", tuple(c * 0.6 for c in color), rough=0.7), parent=body)
    H.cyl(name + "_top", size * 0.42, size * 0.14, (0, 0, size * 1.92), m=gold, parent=body)
    H.cyl(name + "_bot", size * 0.42, size * 0.14, (0, 0, size * 0.48), m=gold, parent=body)
    H.cyl(name + "_tassel", size * 0.05, size * 0.5, (0, 0, size * 0.2), m=gold, verts=12, parent=body)
    H.point_light(name + "_light", (0, 0, size * 1.2), (1.0, 0.45, 0.25), 25 * size, radius=0.1, shadow=False, parent=body)
    for side, x in (("L", -0.13), ("R", 0.13)):
        a.eyes.append(_eye(f"{name}_eye{side}", body, (x * size / 0.42, -size * 0.9, size * 1.32), size * 0.2, "iris_brown"))
    _mouth_set(a, body, (0, -size * 0.93, size * 1.05), size * 0.14, size * 0.12, size * 0.06, {
        "smile": [(-size * 0.12, 0, 0.0), (0, -size * 0.02, -size * 0.07), (size * 0.12, 0, 0.0)]}, bevel=size * 0.025)
    return a


def diya(loc=(0, 0, 0), face=0.0, name="Diya", size=1.0, paint=(0.95, 0.65, 0.12)):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 0.42 * size)
    body = H.empty(name + "_body", (0, 0, 0), root)
    body.scale = (size,) * 3
    a.body = body
    clay = H.mat(name + "_clay", (0.66, 0.28, 0.12), rough=0.8)
    H.add_noise_bump(clay, scale=9, strength=0.06)
    pm = H.mat(name + "_paint", paint, rough=0.6)
    bowl = _halfsphere(name + "_bowl", 0.22, keep="lower")
    bowl.data.materials.append(clay)
    bowl.location = (0, 0, 0.2)
    bowl.scale = (1.15, 1.0, 0.8)
    H.link(bowl, body)
    H.torus(name + "_rim", 0.22, 0.025, (0, 0, 0.2), m=clay, parent=body).scale = (1.15, 1.0, 1.0)
    H.torus(name + "_band", 0.205, 0.012, (0, 0, 0.12), m=pm, parent=body).scale = (1.1, 0.95, 1.0)
    H.sphere(name + "_spout", 0.08, (0.27, 0, 0.21), (1.4, 0.6, 0.35), clay, parent=body)
    H.sphere(name + "_oil", 0.2, (0, 0, 0.19), (1.1, 0.95, 0.05), H.mat("oil", (0.35, 0.22, 0.05), rough=0.1), parent=body)
    fl = H.flame(name + "_flame", body, (0.33, 0, 0.24), size=0.07)
    a.extra["flame"] = fl
    lt = bpy.data.objects[name + "_flame_light"]
    lt.data.use_shadow = False
    lt.data.energy = 12
    for side, x in (("L", -0.07), ("R", 0.07)):
        a.eyes.append(_eye(f"{name}_eye{side}", body, (x, -0.2, 0.14), 0.045, "iris_brown"))
    _mouth_set(a, body, (0, -0.215, 0.07), 0.03, 0.025, 0.015, {
        "smile": [(-0.03, 0, 0.0), (0, -0.006, -0.015), (0.03, 0, 0.0)]}, bevel=0.006)
    return a


def tin_lantern(loc=(0, 0, 0), face=0.0, name="Tin", size=1.0, tint=(0.55, 0.58, 0.6)):
    root = H.empty(name, loc)
    root.rotation_euler.z = math.radians(face)
    a = Actor(name, root, 1.0 * size)
    body = H.empty(name + "_body", (0, 0, 0), root)
    body.scale = (size,) * 3
    a.body = body
    tin = H.mat(name + "_tin", tint, rough=0.35, metal=0.9)
    H.add_noise_bump(tin, scale=40, strength=0.2)
    warm = H.mat(name + "_warm", (1, 0.8, 0.5), emit=(1.0, 0.7, 0.3), emit_strength=6)
    H.cyl(name + "_can", 0.24, 0.6, (0, 0, 0.32), m=tin, verts=32, parent=body)
    for k in range(4):  # punched holes glowing
        for j in range(7):
            ang = j / 7 * math.tau + k * 0.4
            if -0.9 < math.sin(ang) < 0.1 and abs(math.cos(ang)) < 0.95 and k in (0, 3):
                pass
            H.sphere(f"{name}_hole{k}_{j}", 0.018, (0.243 * math.cos(ang), 0.243 * math.sin(ang), 0.14 + k * 0.13), m=warm, seg=8, ring=6, parent=body)
    H.cyl(name + "_cone", 0.27, 0.22, (0, 0, 0.73), m=tin, verts=32, parent=body, r2=0.05)
    H.torus(name + "_ring", 0.08, 0.015, (0, 0, 0.9), (math.radians(90), 0, 0), m=tin, parent=body)
    H.point_light(name + "_light", (0, -0.1, 0.35), (1.0, 0.65, 0.3), 15, radius=0.1, shadow=False, parent=body)
    for side, x in (("L", -0.08), ("R", 0.08)):
        a.eyes.append(_eye(f"{name}_eye{side}", body, (x, -0.235, 0.47), 0.055, "iris_brown"))
    _mouth_set(a, body, (0, -0.24, 0.33), 0.04, 0.035, 0.02, {
        "smile": [(-0.045, 0, 0.0), (0, -0.008, -0.02), (0.045, 0, 0.0)]}, bevel=0.008)
    return a
