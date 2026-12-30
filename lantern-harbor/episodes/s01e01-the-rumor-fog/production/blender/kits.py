"""Reusable set-ups, camera moves and effects for the shot files."""
import math
import random

import bpy
from mathutils import Vector

import anim as A
import chars as C
import sets as SE

H = SE.H
DECK = SE.DECK
BEACON_AT = (-14, 62, 1.0)


# ---------------------------------------------------------------- cameras
def cam(S, a, b=None, lens=40, fstop=None, focus=None, lens_b=None, t_a=0.0, t_b=None):
    """Static camera at a=(loc, target), or a move from a to b across the shot."""
    o = SE.camera(a[0], a[1], lens=lens, fstop=fstop, focus_obj=focus.root if hasattr(focus, "root") else None,
                  focus=None if hasattr(focus, "root") else focus)
    if fstop and hasattr(focus, "root"):
        f = H.empty("Focus_" + focus.name, (0, 0, focus.height * 0.55), focus.root)
        o.data.dof.focus_object = f
    if b is not None:
        tb = S.dur if t_b is None else t_b
        A.camera_path(o, [(t_a, a[0], a[1], lens), (tb, b[0], b[1], lens_b or lens)])
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "BEZIER"
                k.easing = "EASE_IN_OUT"
        if o.data.animation_data:
            for fc in o.data.animation_data.action.fcurves:
                for k in fc.keyframe_points:
                    k.interpolation = "BEZIER"
    S.cam = o
    return o


def orbit(target, dist, yaw, height, dz=0.0):
    """Camera position `dist` from target, `yaw` degrees around (0 = in front, -Y side)."""
    tx, ty, tz = target
    y = math.radians(yaw)
    return (tx + dist * math.sin(y), ty - dist * math.cos(y), tz + height), (tx, ty, tz + dz)


def push(target, dist, yaw, height, k=0.9, dz=0.0):
    """A slow push-in: returns (a, b) for cam()."""
    return orbit(target, dist, yaw, height, dz), orbit(target, dist * k, yaw, height * k, dz)


# ---------------------------------------------------------------- set kits
def dock_kit(S, tod="morning", lamp=None, far=True, boats=True, fog=0.0, beacon=True, sea_res=6, haze=0.0,
             beam_on=None, key_center=(0, 0.5, 0.6), key_side=-1, key_strength=1.0):
    ctx = SE.scene_setup(tod, haze=haze)
    s = SE.sea(res=sea_res)
    SE.animate_sea(s, 0, S.dur)
    night = tod in ("night", "dusk")
    SE.dock(lamp_on=night if lamp is None else lamp)
    b = None
    if far:
        H.build_village()
        H.build_rocks((-14, 62, 0), n=10, spread=5, size=2.6)
        if boats:
            H.build_boats()
        if beacon:
            b = C.beacon(BEACON_AT)
            beam(b, S, on=night if beam_on is None else beam_on)
    if not night:
        for m in bpy.data.materials:
            if m.name.startswith("window"):
                m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.6
    SE.char_lights(key_center, tod if tod != "dusk" else "sunset", key_side=key_side, strength=key_strength)
    f = None
    if fog:
        col = (0.55, 0.62, 0.76) if tod == "night" else (0.72, 0.72, 0.78)
        f = SE.fog_bank(density=fog, top=6.0, bottom=-1.0, size=(160, 160), center=(0, 40), color=col)
        SE.fog_drift(f, 0, S.dur)
        if tod == "night":
            lp = bpy.data.objects["LampPostLight"]
            lp.data.energy = 45
            lp.data.color = (1.0, 0.8, 0.6)
    ctx.update(sea=s, beacon=b, fog=f)
    return ctx


def beam(b, S, on=True, speed=40.0, start=200.0, length=1.0):
    """Beacon's rotating beam (degrees per second)."""
    bm = b.extra["beam"]
    lamp = b.extra["lamp"]
    if not on:
        bm.hide_render = True
        lamp.data.energy = 300
        m = bpy.data.materials.get("beacon_lamp")
        if m:
            m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.8
        return
    piv = b.extra["pivot"]
    A.key(piv, "rotation_euler", 0, math.radians(start), index=2, interp="LINEAR")
    A.key(piv, "rotation_euler", S.dur, math.radians(start + speed * S.dur), index=2, interp="LINEAR")
    for fc in piv.animation_data.action.fcurves:
        for k in fc.keyframe_points:
            k.interpolation = "LINEAR"
    b.extra["pivot"].scale = (length,) * 3     # a shorter beam, still starting at the lamp


def beam_reach(b, t, k):
    """Key how far the beam reaches, k = 1 full. Scales the beam's pivot at the lantern, so the beam shortens
    toward the lamp (scaling the beam itself would shrink it about its middle, 35 m out, into a floating disc)."""
    piv = b.extra["pivot"]
    for i in range(3):
        A.key(piv, "scale", t, k, index=i)


def night_boats(positions=((22, 95, 0), (28, 102, 0), (16, 108, 0)), heading=None, size=0.35):
    """Three tiny boat lanterns far out at sea (night/fog): just lights."""
    warm = bpy.data.materials.get("boat_far") or H.mat("boat_far", (1, 0.8, 0.5), emit=(1.0, 0.7, 0.3), emit_strength=40)
    out = []
    for i, p in enumerate(positions):
        o = H.sphere(f"FarBoat{i}", size, (p[0], p[1], SE.H.SEA_Z + 2.2), m=warm, seg=12, ring=8)
        out.append(o)
    return out


def mouth_rocks(center=(10, 85, 0)):
    H.build_rocks(center, n=8, spread=6, size=3.0)


def gallery_kit(S, tod="night", fog_top=9.0, stars=True):
    """The top of the lighthouse above a sea of fog. Beacon stands at the origin."""
    ctx = SE.scene_setup(tod, haze=0.0)
    b = C.beacon((0, 0, 0), cracked=True)
    beam(b, S, on=False)
    b.extra["lamp"].data.energy = 150
    lb = bpy.data.materials["beacon_lamp"].node_tree.nodes["Principled BSDF"]
    lb.inputs["Base Color"].default_value = (0.06, 0.045, 0.03, 1)   # dark, glossy amber glass with the lamp
    lb.inputs["Roughness"].default_value = 0.5                        # glowing behind it, not a cream wall
    for nm in ("Specular IOR Level", "Specular"):
        if nm in lb.inputs:
            lb.inputs[nm].default_value = 0.08
            break
    lb.inputs["Emission Color"].default_value = (1.0, 0.6, 0.24, 1)
    lb.inputs["Emission Strength"].default_value = 0.28
    # a low rail, so the camera can see Pinch's face over it (he is only 1.25 tall)
    rail = bpy.data.objects["Beacon_rail"]
    rail.location.z = 14.62
    for o in bpy.data.objects:
        if o.name.startswith("Beacon_post"):
            o.scale.z = 0.35
            o.location.z = 14.47
    f = SE.fog_bank(density=0.6, top=fog_top, bottom=fog_top - 8, size=(400, 400), center=(0, 0), noise=0.6,
                    color=(0.85, 0.87, 0.92))
    SE.fog_drift(f, 0, S.dur, speed=0.05)
    SE.area("GalleryKey", (-3, -6, 17), (0, -1.5, 14.5), 600, (1.0, 0.85, 0.65), 3)
    SE.area("GalleryRim", (3, 4, 17), (0, -1.5, 14.5), 400, (0.6, 0.7, 1.0), 3)
    ctx.update(beacon=b, fog=f)
    return ctx


GALLERY_Z = 14.33
PINCH_GAL = (0.45, -1.72, GALLERY_Z)


def pinch_on_gallery(S, loc=PINCH_GAL, face=-15):
    """Pinch standing on the gallery deck in front of the lantern."""
    return S.add("PINCH", C.pinch(loc, face=face))


BASKET_AT = (-0.47, 1.4, 0.55)  # the old fishing basket, near the start of the jetty
STRIPE_AT = (0.66, 0.6)          # where Pinch's salt path begins; he walks it at x = 0.66, clear of the basket


def jetty_kit(S, tod="night", frost=1.0, fog=0.0, stripe=0.0, lamp=False, basket=True, far=True):
    ctx = SE.scene_setup(tod)
    s = SE.sea(res=6)
    SE.animate_sea(s, 0, S.dur)
    root, m = SE.jetty(length=28, start=(0, 0), frost=True)
    m.node_tree.nodes["Frost"].outputs[0].default_value = frost
    st = SE.salt_stripe(STRIPE_AT, length=26.0)
    ctx.update(sea=s, jetty=root, rime=m, stripe=st)
    if stripe:
        st.scale.y = stripe
    if basket:
        ctx["basket"] = SE.basket(BASKET_AT)
    mouth_rocks((4.5, 31, 0))
    if far:
        b = C.beacon(BEACON_AT)
        beam(b, S, on=tod == "night", length=0.35 if fog else 1.0)
        ctx["beacon"] = b
    if fog:
        f = SE.fog_bank(density=fog, top=5.0, bottom=-1.0, size=(160, 160), center=(0, 30))
        SE.fog_drift(f, 0, S.dur)
        ctx["fog"] = f
    SE.char_lights((0, 2, 1.0), tod, strength=0.8 if tod == "night" else 1.0)
    return ctx


def under_kit(S):
    ctx = SE.scene_setup("morning", haze=0.004)
    s = SE.sea(res=5, wave=0.15)
    SE.animate_sea(s, 0, S.dur)
    s.location.z = -0.35
    SE.under_dock()
    ctx["sun"].data.energy = 5.0
    ctx["sun"].rotation_euler = (Vector((0.25, 0.35, 1.0)) * -1).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.eevee.use_volumetric_lights = True
    SE.area("WaterBounce", (0, 0.2, -0.3), (0, 2.4, 0.5), 60, (0.6, 0.85, 1.0), 4)
    SE.area("UKey", (-1.5, -1.2, 1.0), (0, 2.6, 0.4), 60, (1.0, 0.82, 0.6), 1.5)
    return ctx


def square_kit(S, tod="night", fog=0.0, lamps=True):
    ctx = SE.scene_setup(tod)
    bell = SE.town_square()
    ctx["bell"] = bell
    if fog:
        f = SE.fog_bank(density=fog, top=6.0, bottom=-0.5, size=(60, 60), center=(0, 6))
        SE.fog_drift(f, 0, S.dur)
        ctx["fog"] = f
    SE.char_lights((0, 2, 1.2), tod)
    SE.area("SquareTop", (0, 0, 7), (0, 4, 0), 400, (1.0, 0.78, 0.5), 6)
    return ctx


def steps_kit(S, tod="sunset"):
    ctx = SE.scene_setup(tod)
    L, Z = SE.steps(n=24)
    b = C.beacon((0, L + 3.0, Z - 0.3), scale=0.75, cracked=False)
    beam(b, S, on=False)
    ctx.update(beacon=b, steps_len=L, steps_h=Z)
    SE.char_lights((0, 2, 1.2), tod)
    return ctx


def wall_kit(S, tod="dusk"):
    ctx = SE.scene_setup(tod)
    s = SE.sea(res=6)
    SE.animate_sea(s, 0, S.dur)
    SE.wall()
    H.build_village()
    b = C.beacon(BEACON_AT)
    beam(b, S, on=True, length=1.0)
    SE.char_lights((0, 0, 1.6), "sunset")
    ctx.update(sea=s, beacon=b)
    return ctx


# ---------------------------------------------------------------- townsfolk groups
def townsfolk(S, n=8, center=(0, 3.0), radius=2.4, arc=(200, 340), seed=3, z=DECK, look_at=None, scale=1.0):
    """A semicircle of assorted lantern townsfolk facing `look_at`."""
    rnd = random.Random(seed)
    out = []
    kinds = ["paper", "tin", "diya", "paper", "tin", "diya_big"]
    colors = [(0.85, 0.12, 0.08), (0.95, 0.55, 0.1), (0.2, 0.45, 0.85), (0.9, 0.3, 0.55), (0.3, 0.7, 0.4)]
    for i in range(n):
        ang = math.radians(arc[0] + (arc[1] - arc[0]) * (i + 0.5) / n)
        x = center[0] + radius * math.cos(ang) * 1.2
        y = center[1] - radius * math.sin(ang) * 0.7
        k = kinds[i % len(kinds)]
        nm = f"Folk{i}"
        if k == "paper":
            a = C.paper_lantern((x, y, z + 0.25), name=nm, color=colors[i % len(colors)], size=0.32 * scale)
        elif k == "tin":
            a = C.tin_lantern((x, y, z), name=nm, size=0.9 * scale)
        else:
            a = C.diya((x, y, z), name=nm, size=(1.6 if k == "diya_big" else 1.2) * scale)
        tgt = look_at or (0, 0, 0)
        a.root.rotation_euler.z = math.atan2(-(tgt[0] - x), (tgt[1] - y)) + math.pi
        out.append(a)
    return out


def folk_react(folk, t, kind="gasp", seed=1):
    rnd = random.Random(seed)
    for a in folk:
        dt = rnd.uniform(0, 0.25)
        if kind == "gasp":
            A.hop(a, t + dt, 0.3, 0.08)
            A.eyes_wide(a, t + dt, 1.3, hold=0.8)
        elif kind == "laugh":
            A.shake(a, t + dt, 0.8, 6, 10)
        elif kind == "turn":
            A.look(a, t + dt, rnd.uniform(-0.3, 0.3), 0.1)
        elif kind == "cheer":
            A.hop(a, t + dt, 0.35, 0.18)
            A.hop(a, t + dt + 0.5, 0.35, 0.14)
        elif kind == "turn_away":
            A.place(a, t + dt, face=math.degrees(a.root.rotation_euler.z) + 150)


# ---------------------------------------------------------------- effects
def salt_puff(S, actor, t, n=14, size=0.035, spread=0.45, up=0.5, grey=False):
    """A burst of salt grains from Pinch's cap."""
    m = bpy.data.materials.get("puff_salt_g" if grey else "puff_salt") or H.mat(
        "puff_salt_g" if grey else "puff_salt", (0.7, 0.7, 0.72) if grey else (1, 1, 1), rough=0.3,
        emit=None if grey else (1, 1, 1), emit_strength=0.0 if grey else 0.8)
    rnd = random.Random(int(t * 100) + n)
    base = actor.root.matrix_world @ Vector((0, 0, 1.12))
    for i in range(n):
        o = H.sphere(f"Puff{t:.2f}_{i}", size * rnd.uniform(0.6, 1.3), tuple(base), m=m, seg=8, ring=6)
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(0.6, 1.4))).normalized()
        end = base + Vector((d.x * spread, d.y * spread, d.z * up))
        A.key(o, "scale", t - 0.05, 0.0, index=-1) if False else None
        o.scale = (0.01, 0.01, 0.01)
        o.keyframe_insert("scale", frame=A.fr(max(0, t - 0.04)))
        o.scale = (1, 1, 1)
        o.keyframe_insert("scale", frame=A.fr(t + 0.03))
        o.location = base
        o.keyframe_insert("location", frame=A.fr(t))
        o.location = end
        o.keyframe_insert("location", frame=A.fr(t + 0.45))
        o.location = end + Vector((0, 0, -0.15))
        o.keyframe_insert("location", frame=A.fr(t + 0.9))
        o.scale = (0.01, 0.01, 0.01)
        o.keyframe_insert("scale", frame=A.fr(t + 0.9))


def word_puff(S, name, t, start, end, words, size=0.45, rise=0.8, life=None, word_size=0.16):
    """A small fog puff with words in it: appears at `start` point and drifts to `end`."""
    p = SE.fog_puff(name, start, size=size, words=words, word_size=word_size)  # text sized for full scale
    p.scale = (0.01,) * 3
    p.keyframe_insert("scale", frame=A.fr(max(0, t - 0.04)))
    p.scale = (size,) * 3
    p.keyframe_insert("scale", frame=A.fr(t + 0.6))
    p.location = start
    p.keyframe_insert("location", frame=A.fr(t))
    p.location = end
    p.keyframe_insert("location", frame=A.fr(t + (life or max(0.8, S.dur - t))))
    return p


def glow_grain(S, t0, t1, start, end, size=0.025):
    m = bpy.data.materials.get("grain_glow") or H.mat("grain_glow", (1, 1, 0.9), emit=(1.0, 0.95, 0.8), emit_strength=25)
    o = H.sphere("GlowGrain", size, start, m=m, seg=10, ring=8)
    o.scale = (0.01,) * 3
    o.keyframe_insert("scale", frame=A.fr(max(0, t0 - 0.05)))
    o.scale = (1,) * 3
    o.keyframe_insert("scale", frame=A.fr(t0 + 0.1))
    o.location = start
    o.keyframe_insert("location", frame=A.fr(t0))
    o.location = end
    o.keyframe_insert("location", frame=A.fr(t1))
    return o


def salt_stream(S, actor, t0, t1, n=40, length=0.5):
    """Grains pouring from Pinch's tipped cap to the ground in front of him."""
    m = bpy.data.materials.get("pour_salt") or H.mat("pour_salt", (1, 1, 1), rough=0.3, emit=(1, 1, 1), emit_strength=0.6)
    rnd = random.Random(5)
    mw = actor.root.matrix_world
    for i in range(n):
        o = H.sphere(f"Pour{i}", 0.014, (0, 0, 0), m=m, seg=6, ring=4)
        period = 0.42
        ph = rnd.uniform(0, period)
        t = t0 + ph
        while t < t1:
            a0 = mw @ Vector((rnd.uniform(-0.04, 0.04), -0.35, 1.0))
            a1 = mw @ Vector((rnd.uniform(-0.12, 0.12), -0.55 - rnd.uniform(0, length), 0.02))
            o.location = a0
            o.keyframe_insert("location", frame=A.fr(t))
            o.location = a1
            o.keyframe_insert("location", frame=A.fr(t + period))
            t += period
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"


def spotlight(name, loc, target, energy=1500, size_deg=22, color=(1.0, 0.88, 0.65)):
    ld = bpy.data.lights.new(name, "SPOT")
    ld.energy, ld.color = energy, color
    ld.spot_size = math.radians(size_deg)
    ld.spot_blend = 0.35
    ld.use_shadow = True
    ld.specular_factor = 0.3
    o = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
