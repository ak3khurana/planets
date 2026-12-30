"""Keyframing helpers: acting primitives for the Episode 1 actors.

All times are in seconds from the start of the shot; frame 1 is t = 0.
"""
import math
import random

import bpy
from mathutils import Vector

FPS = 24


def fr(t):
    return int(round(t * FPS)) + 1


def key(obj, path, t, value, index=-1, interp="BEZIER"):
    """Set obj.<path> = value and key it at time t."""
    target = obj
    attr = path
    if "." in path:
        head, attr = path.rsplit(".", 1)
        target = obj.path_resolve(head)
    if index >= 0:
        getattr(target, attr)[index] = value
    else:
        setattr(target, attr, value)
    target.keyframe_insert(attr, index=index, frame=fr(t))
    ad = obj.animation_data if hasattr(obj, "animation_data") else None
    if ad and ad.action and interp != "BEZIER":
        for fc in ad.action.fcurves:
            if fc.data_path.endswith(attr):
                for kp in fc.keyframe_points:
                    if int(kp.co[0]) == fr(t):
                        kp.interpolation = interp


def key_vis(obj, t, visible):
    obj.hide_render = not visible
    obj.hide_viewport = not visible
    obj.keyframe_insert("hide_render", frame=fr(t))
    obj.keyframe_insert("hide_viewport", frame=fr(t))
    for ch in obj.children_recursive:
        ch.hide_render = not visible
        ch.keyframe_insert("hide_render", frame=fr(t))


def ease(x):
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- whole-body acting
def place(a, t, loc=None, face=None):
    if loc is not None:
        key(a.root, "location", t, Vector(loc))
    if face is not None:
        key(a.root, "rotation_euler", t, math.radians(face), index=2)


def move(a, t0, t1, to, face=None, hops=0, hop_h=0.12):
    """Travel to `to` between t0 and t1; with hops > 0 he bounces along the way."""
    place(a, t0, tuple(a.root.location), face=None)
    if face is not None:
        place(a, t0, face=math.degrees(a.root.rotation_euler.z))
        place(a, t0 + min(0.25, (t1 - t0) * 0.3), face=face)
    place(a, t1, to)
    if hops:
        for i in range(hops):
            s = t0 + (t1 - t0) * i / hops
            hop(a, s, (t1 - t0) / hops, hop_h)


def hop(a, t, dur=0.4, h=0.15, squash=0.12):
    """A springy hop: anticipate, stretch up, land, settle."""
    b = a.body
    z0 = b.location.z
    key(b, "location", t, z0, index=2)
    key(b, "scale", t, 1.0, index=2)
    key(b, "scale", t + dur * 0.15, 1 - squash, index=2)
    key(b, "location", t + dur * 0.5, z0 + h, index=2)
    key(b, "scale", t + dur * 0.4, 1 + squash, index=2)
    key(b, "location", t + dur, z0, index=2)
    key(b, "scale", t + dur, 1 - squash * 0.8, index=2)
    key(b, "scale", t + dur + 0.12, 1.0, index=2)


def bounce_talk(a, t0, t1, amount=0.02, rate=3.2):
    """A little life while talking: gentle up-down and sway."""
    b = a.body
    n = max(2, int((t1 - t0) * rate))
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        key(b, "scale", t, 1 + (amount if i % 2 else 0), index=2)
        key(b, "rotation_euler", t, math.radians(random.uniform(-2.5, 2.5)), index=1)
    key(b, "rotation_euler", t1 + 0.2, 0.0, index=1)


def lean(a, t, deg_fwd=0.0, deg_side=0.0, dur=0.3):
    b = a.body
    key(b, "rotation_euler", t, b.rotation_euler.x, index=0)
    key(b, "rotation_euler", t, b.rotation_euler.y, index=1)
    key(b, "rotation_euler", t + dur, math.radians(deg_fwd), index=0)
    key(b, "rotation_euler", t + dur, math.radians(deg_side), index=1)


def shake(a, t, dur=0.6, deg=9, rate=14):
    b = a.body
    n = int(dur * rate)
    for i in range(n + 1):
        key(b, "rotation_euler", t + dur * i / n, math.radians(deg * (1 if i % 2 else -1) * (1 - i / (n + 1))), index=1)
    key(b, "rotation_euler", t + dur + 0.05, 0.0, index=1)


def breathe(a, t0, t1, amount=0.012, period=2.6):
    b = a.body
    t = t0
    i = 0
    while t <= t1:
        key(b, "scale", t, 1 + (amount if i % 2 else 0), index=2)
        t += period / 2
        i += 1


def spin(a, t, dur=0.5, turns=1):
    z = a.root.rotation_euler.z
    key(a.root, "rotation_euler", t, z, index=2)
    key(a.root, "rotation_euler", t + dur, z + turns * math.tau, index=2)


def tremble(a, t0, t1, deg=1.6, rate=18):
    b = a.body
    n = int((t1 - t0) * rate)
    for i in range(n + 1):
        key(b, "rotation_euler", t0 + (t1 - t0) * i / n, math.radians(deg * random.uniform(-1, 1)), index=1)
    key(b, "rotation_euler", t1 + 0.05, 0.0, index=1)


# ---------------------------------------------------------------- faces
def look(a, t, x=0.0, z=0.0, dur=0.18):
    """Turn the eyes: x right(+)/left(-), z up(+)/down(-), each about -1..1."""
    for _, g in a.eyes:
        key(g, "rotation_euler", t, g.rotation_euler.x, index=0)
        key(g, "rotation_euler", t, g.rotation_euler.z, index=2)
        key(g, "rotation_euler", t + dur, math.radians(-z * 32), index=0)
        key(g, "rotation_euler", t + dur, math.radians(x * 38), index=2)


def look_at(a, t, target, dur=0.18):
    """Aim the eyes at a world point (approximate, from the root)."""
    r = a.root
    d = Vector(target) - (r.matrix_world.translation + Vector((0, 0, a.height * 0.6)))
    yaw = math.atan2(d.x, -d.y) - r.rotation_euler.z
    pitch = math.atan2(d.z, math.hypot(d.x, d.y))
    x = max(-1, min(1, yaw / math.radians(40)))
    z = max(-1, min(1, pitch / math.radians(35)))
    look(a, t, x, z, dur)


def blink(a, t, dur=0.14):
    for e, _ in a.eyes:
        key(e, "scale", t, 1.0, index=2)
        key(e, "scale", t + dur * 0.45, 0.08, index=2)
        key(e, "scale", t + dur, 1.0, index=2)


def auto_blink(a, t0, t1, seed=0):
    rnd = random.Random(seed + hash(a.name) % 1000)
    t = t0 + rnd.uniform(0.6, 2.2)
    while t < t1 - 0.2:
        blink(a, t)
        if rnd.random() < 0.15:
            blink(a, t + 0.25)
        t += rnd.uniform(2.0, 4.6)


def eyes_wide(a, t, s=1.25, dur=0.12, hold=None):
    for e, _ in a.eyes:
        key(e, "scale", t, e.scale.x, index=0)
        for i in range(3):
            key(e, "scale", t + dur, s, index=i)
        if hold:
            for i in range(3):
                key(e, "scale", t + dur + hold, 1.0, index=i)


def lids(a, t, amount, dur=0.3):
    """Lumi's heavy lids: 0 open .. 1 shut."""
    for lid in a.extra.get("lids", []):
        key(lid, "rotation_euler", t, lid.rotation_euler.x, index=0)
        key(lid, "rotation_euler", t + dur, math.radians(-90 + 90 * amount), index=0)


def brows(a, t, kind="normal", dur=0.2):
    """normal | up | worried | angry | sad"""
    for i, (b, loc0, rot0) in enumerate(a.brows):
        side = -1 if i == 0 else 1
        dz, rot = 0.0, 0.0
        if kind == "up":
            dz = 0.03
        elif kind == "worried" or kind == "sad":
            dz, rot = 0.01, side * 18
        elif kind == "angry":
            dz, rot = -0.015, -side * 20
        scale = a.height / 1.25 if a.name != "Beacon" else 6
        key(b, "location", t, b.location.z, index=2)
        key(b, "rotation_euler", t, b.rotation_euler.y, index=1)
        key(b, "location", t + dur, loc0[2] + dz * scale, index=2)
        key(b, "rotation_euler", t + dur, rot0[1] + math.radians(rot), index=1)


def mood(a, t, m):
    """Swap the resting mouth shape."""
    for name, obj in a.mouth_closed.items():
        key_vis(obj, t, name == m)
    a.mood = m


def lipsync(a, start, env, gain=1.0):
    """Drive the mouth from a loudness envelope (one value per frame), starting at `start`."""
    if not env:
        return
    pre = 1.0 / FPS  # open a frame early: we see lips before we hear them
    t0 = start - pre
    if a.talk_style == "mouth" and a.mouth_open is not None:
        om = a.mouth_open
        key_vis(om, t0 - 1.0 / FPS, False)
        key_vis(om, t0, True)
        for obj in a.mouth_closed.values():
            key_vis(obj, t0, False)
        for i, v in enumerate(env):
            key(om, "scale", t0 + i / FPS, 0.06 + 1.0 * min(1.0, v * gain), index=2)
            key(om, "scale", t0 + i / FPS, 0.85 + 0.25 * min(1.0, v * gain), index=0)
        te = t0 + len(env) / FPS
        key(om, "scale", te + 0.06, 0.02, index=2)
        key_vis(om, te + 0.1, False)
        for name, obj in a.mouth_closed.items():
            key_vis(obj, te + 0.1, name == a.mood)
    elif a.talk_style == "beak":
        jaw = a.extra["jaw"]
        for i, v in enumerate(env):
            key(jaw, "rotation_euler", t0 + i / FPS, math.radians(32 * min(1.0, v * gain)), index=0)
        key(jaw, "rotation_euler", t0 + len(env) / FPS + 0.06, 0.0, index=0)
        head = a.extra["head"]
        for i in range(0, len(env), 5):
            key(head, "rotation_euler", t0 + i / FPS, math.radians(6 * env[i] + random.uniform(-3, 3)), index=0)
        key(head, "rotation_euler", t0 + len(env) / FPS + 0.2, 0.0, index=0)
    elif a.talk_style == "stache":
        for sgn, s in zip((-1, 1), a.extra["staches"]):
            z0 = 10.4
            for i, v in enumerate(env):
                key(s, "location", t0 + i / FPS, z0 - 0.35 * min(1.0, v * gain), index=2)
                key(s, "rotation_euler", t0 + i / FPS, sgn * math.radians(20 + 10 * min(1.0, v * gain)), index=1)
            key(s, "location", t0 + len(env) / FPS + 0.08, z0, index=2)
            key(s, "rotation_euler", t0 + len(env) / FPS + 0.08, sgn * math.radians(20), index=1)


# ---------------------------------------------------------------- character specifics
def flame(a, t, size, dur=0.4, light=None):
    fl = a.extra["flame"]
    s = size / 0.15
    key(fl, "scale", t, fl.scale.x, index=0)
    for i in range(3):
        key(fl, "scale", t, fl.scale[i], index=i)
        key(fl, "scale", t + dur, s, index=i)
    lt = a.extra.get("flame_light")
    if lt is not None:
        key(lt.data, "energy", t, lt.data.energy)
        key(lt.data, "energy", t + dur, light if light is not None else 60 * s ** 2)


def flicker(a, t0, t1, base, amount=0.25, rate=9, seed=1):
    rnd = random.Random(seed)
    fl = a.extra["flame"]
    n = max(2, int((t1 - t0) * rate))
    for i in range(n + 1):
        s = base / 0.15 * (1 + rnd.uniform(-amount, amount * 0.5))
        for k in range(3):
            key(fl, "scale", t0 + (t1 - t0) * i / n, s * (1.0 if k == 2 else 0.95), index=k)


def cap_click(a, t, dur=0.35):
    cap = a.extra["cap"]
    z = cap.rotation_euler.z
    key(cap, "rotation_euler", t, z, index=2)
    key(cap, "rotation_euler", t + dur, z + math.tau, index=2)
    key(cap, "location", t + dur * 0.8, 0.9 + 0.02, index=2)
    key(cap, "location", t + dur, 0.9, index=2)


def cap_pop(a, t, h=0.18):
    cap = a.extra["cap"]
    key(cap, "location", t, 0.9, index=2)
    key(cap, "location", t + 0.06, 0.9 + h, index=2)
    key(cap, "rotation_euler", t + 0.06, math.radians(25), index=1)
    key(cap, "location", t + 0.3, 0.9, index=2)
    key(cap, "rotation_euler", t + 0.35, math.radians(8), index=1)


def salt_level(a, t, level, dur=0.5):
    lv = a.extra["salt_level"]
    key(lv, "scale", t, lv.scale.z, index=2)
    key(lv, "scale", t + dur, max(0.03, level), index=2)


def salt_color(a, t, clumped, dur=0.6):
    """clumped 0 = bright white, 1 = grey and damp."""
    m = a.extra["salt_mat"]
    b = m.node_tree.nodes["Principled BSDF"]
    c0 = (0.96, 0.96, 0.95, 1)
    c1 = (0.48, 0.5, 0.53, 1)
    cur = tuple(b.inputs["Base Color"].default_value)
    tgt = tuple(c0[i] + (c1[i] - c0[i]) * clumped for i in range(4))
    b.inputs["Base Color"].default_value = cur
    b.inputs["Base Color"].keyframe_insert("default_value", frame=fr(t))
    b.inputs["Base Color"].default_value = tgt
    b.inputs["Base Color"].keyframe_insert("default_value", frame=fr(t + dur))


def wings_flap(a, t0, t1, rate=4.0, amp=55, base=10):
    """Gull wings (slow flap) or Zip's wings (very fast, rate ~ 12 per second rendered as a blur)."""
    wings = a.extra.get("wings", [])
    n = max(2, int((t1 - t0) * rate * 2))
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        ang = base + (amp if i % 2 else -amp * 0.3)
        for w in wings:
            side = -1 if "L" in w.name.split("_wing")[-1] else 1
            key(w, "rotation_euler", t, math.radians(ang) * side, index=1)


def wing_flare(a, t, dur=0.25, deg=70):
    for w in a.extra.get("wings", []):
        side = -1 if "L" in w.name.split("_wing")[-1] else 1
        key(w, "rotation_euler", t, w.rotation_euler.y, index=1)
        key(w, "rotation_euler", t + dur, math.radians(deg) * side, index=1)
        key(w, "rotation_euler", t + dur + 0.35, 0.0, index=1)


def head_bob(a, t0, t1, beat=0.435, deg=12):
    head = a.extra.get("head")
    if head is None:
        return
    t, i = t0, 0
    while t <= t1:
        key(head, "rotation_euler", t, math.radians(deg if i % 2 else 0), index=0)
        t += beat / 2
        i += 1


def zip_hover(a, t0, t1, amp=0.03, rate=2.0):
    b = a.body
    n = max(2, int((t1 - t0) * rate * 2))
    for i in range(n + 1):
        key(b, "location", t0 + (t1 - t0) * i / n, amp if i % 2 else -amp, index=2)
    wings_flap(a, t0, t1, rate=11, amp=50, base=15)


def camera_path(cam, keys, lens=None):
    """keys: list of (t, loc, target[, lens]). Eased Bezier between keys."""
    for k in keys:
        t, loc, tgt = k[0], Vector(k[1]), Vector(k[2])
        cam.location = loc
        cam.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
        cam.keyframe_insert("location", frame=fr(t))
        cam.keyframe_insert("rotation_euler", frame=fr(t))
        if len(k) > 3:
            cam.data.lens = k[3]
            cam.data.keyframe_insert("lens", frame=fr(t))
