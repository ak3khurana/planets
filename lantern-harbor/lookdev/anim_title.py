"""Animated main-title test: 'Salt and Light' (TV edit, ~32 s), choreographed to the music.

blender -b --factory-startup -P lookdev/anim_title.py -- <frames_dir> [width height samples]
Frames are written as PNG; several processes can share the work (placeholders on).
"""
import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "songs"))
import bpy  # noqa: E402

import harbor as H  # noqa: E402
from songbook import THEME  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUTDIR = argv[0] if argv else "/tmp/title_frames"
W = int(argv[1]) if len(argv) > 1 else 1280
HGT = int(argv[2]) if len(argv) > 2 else 720
SAMPLES = int(argv[3]) if len(argv) > 3 else 8
FPS = 24
timing = json.load(open(os.path.join(HERE, "..", "songs", "out", "salt-and-light-tv.timing.json")))
SPB = timing["sec_per_beat"]
CH0 = [t for t, s, i in timing["sections"] if s == "chorus" and i == 0][0]
BAR = 4 * SPB
TAG = [t for t, s, i in timing["sections"] if s == "tag"][0]
END = TAG + BAR * 0.9 + 1.0
NF = int(END * FPS)
rnd = random.Random(3)


def fr(t):
    return 1 + int(round(t * FPS))


# ---------------------------------------------------------------- notes and singers
def parse(bar):
    out = []
    for tok in bar.split():
        syl, p, b = tok.rsplit(":", 2)
        out.append((syl, p != "r", float(b)))
    return out


chorus_bars = [b for label, bars in THEME["sections"] for b in bars][9:]
NOTES = []  # (start, dur, singers)
NOTES.append((CH0 - SPB, SPB * 0.5, {"beacon"}))
NOTES.append((CH0 - SPB * 0.5, SPB * 0.5, {"beacon"}))
for i, bar in enumerate(chorus_bars):
    pos = CH0 + i * BAR
    for k, (syl, sung, beats) in enumerate(parse(bar)):
        if sung:
            if i in (0, 2):
                who = {"beacon"}
            elif i in (1, 3):
                who = {"pinch", "lumi"} if k < 4 else {"beacon", "pinch", "lumi"}
            else:
                who = {"beacon", "pinch", "lumi"}
            NOTES.append((pos, beats * SPB, who))
        pos += beats * SPB


def mouth_open(t, who):
    best = 0.12
    for s, d, singers in NOTES:
        if who in singers and s - 0.03 <= t < s + d:
            age = (t - s) / max(d, 0.05)
            best = max(best, 1.0 - 0.45 * min(1.0, age * 1.4) if age < 0.92 else 0.35)
    return best


# ---------------------------------------------------------------- build
H.build()
H.render_settings(W, HGT, SAMPLES)
scene = bpy.context.scene
e = scene.eevee
e.use_volumetric_lights = False
wo = scene.world.node_tree
for n in list(wo.nodes):
    if n.bl_idname == "ShaderNodeVolumePrincipled":
        wo.nodes.remove(n)
e.shadow_cube_size = "512"
e.shadow_cascade_size = "1024"
sea = bpy.data.objects["Sea"]
sea.modifiers["ocean"].resolution = 7
H.place_sea(sea, 4)

pinch = H.build_pinch((-0.5, 0.0, 0.06), look=(0.3, 0.1), mood="sing", cap_tilt=-8)
pinch.rotation_euler = (0, 0, math.radians(16))
lumi = H.build_lumi((0.55, -0.15, 0.06), look=(-0.4, 0.15), mood="sing", flame_size=0.13)
lumi.rotation_euler = (0, 0, math.radians(-18))
for o in bpy.data.objects:
    if o.type == "LIGHT" and o.name not in ("Sun", "Key"):
        o.data.use_shadow = False
# the key and the dock lamp sit close to the glossy water: keep their light, drop their mirror glare
bpy.data.objects["Key"].data.specular_factor = 0.0
bpy.data.objects["LampPostLight"].data.specular_factor = 0.0
bpy.data.objects["Sun"].data.specular_factor = 0.0  # the low sun glint on the water bloomed into a blob
bpy.data.objects["Lumi_flame_light"].data.specular_factor = 0.35
bpy.data.materials["lantern_glow"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 7

scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = NF
scene.render.filepath = os.path.join(OUTDIR, "f")
scene.render.image_settings.file_format = "PNG"
scene.render.use_overwrite = False
scene.render.use_placeholder = True
os.makedirs(OUTDIR, exist_ok=True)


def key(obj, path, frame, value, interp="BEZIER"):
    setattr_path(obj, path, value)
    obj.keyframe_insert(path.split("[")[0] if "[" not in path else path.split("[")[0], frame=frame,
                        index=int(path.split("[")[1][:-1]) if "[" in path else -1)


def setattr_path(obj, path, value):
    if "[" in path:
        attr, idx = path.split("[")
        getattr(obj, attr)[int(idx[:-1])] = value
    else:
        setattr(obj, path, value)


def set_linear(obj):
    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"


def set_constant(obj):
    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


# ---------------------------------------------------------------- per-frame character motion (baked keys)
pinch_base = pinch.location.copy()
lumi_base = lumi.location.copy()
pm = bpy.data.objects["Pinch_mouth"]
lm = bpy.data.objects["Lumi_mouth"]
flame = bpy.data.objects["Lumi_flame"]
flame_light = bpy.data.objects["Lumi_flame_light"]
st_l = bpy.data.objects["Beacon_stacheL"]
st_r = bpy.data.objects["Beacon_stacheR"]
st_l0, st_r0 = st_l.location.copy(), st_r.location.copy()
eyes = [bpy.data.objects[n] for n in ("Pinch_eyeL", "Pinch_eyeR", "Lumi_eyeL", "Lumi_eyeR", "Beacon_eyeL", "Beacon_eyeR")]
blinks = {e_.name: sorted(rnd.uniform(1.5, END) for _ in range(9)) for e_ in eyes}
for e_ in eyes:
    # pair blinks per character
    pass
pair = {"Pinch_eyeR": "Pinch_eyeL", "Lumi_eyeR": "Lumi_eyeL", "Beacon_eyeR": "Beacon_eyeL"}
for r_, l_ in pair.items():
    blinks[r_] = blinks[l_]

GLOW_T0 = CH0 + 6 * BAR  # "Lift it high and let it glow"
for f in range(1, NF + 1):
    t = (f - 1) / FPS
    beat = t / SPB
    ph = beat % 1.0
    in_song = t >= 0.0
    # Pinch: a hopper. Bigger hops on the echo bars and the tag.
    bar_i = int((t - CH0) // BAR) if t >= CH0 else -1
    big = bar_i in (1, 3) or t >= TAG - 0.05
    hop_h = 0.09 if big else 0.045
    hop = math.sin(math.pi * ph)
    z = hop_h * hop
    if ph < 0.12:
        sq = 1 - 0.11 * (1 - ph / 0.12)
    else:
        sq = 1 + 0.05 * math.sin(math.pi * (ph - 0.12) / 0.88)
    pinch.location = (pinch_base.x, pinch_base.y, pinch_base.z + z)
    pinch.scale = (1 / math.sqrt(sq), 1 / math.sqrt(sq), sq)
    pinch.rotation_euler = (0, math.radians(4 * math.sin(math.pi * beat / 2)), math.radians(16))
    pinch.keyframe_insert("location", frame=f)
    pinch.keyframe_insert("scale", frame=f)
    pinch.keyframe_insert("rotation_euler", frame=f)
    # Lumi: a swayer, side to side over two beats, small lift on each beat.
    sway = math.sin(math.pi * beat)
    lz = 0.025 * abs(math.sin(math.pi * beat)) + (0.07 * math.sin(math.pi * ph) if big else 0)
    lumi.location = (lumi_base.x + 0.03 * sway, lumi_base.y, lumi_base.z + lz)
    lumi.rotation_euler = (0, math.radians(7 * sway), math.radians(-18))
    lsq = 1 + 0.04 * math.cos(2 * math.pi * beat)
    lumi.scale = (1 / math.sqrt(lsq), 1 / math.sqrt(lsq), lsq)
    lumi.keyframe_insert("location", frame=f)
    lumi.keyframe_insert("rotation_euler", frame=f)
    lumi.keyframe_insert("scale", frame=f)
    # mouths
    for mo, who in ((pm, "pinch"), (lm, "lumi")):
        o = mouth_open(t, who)
        mo.scale = (0.85 + 0.15 * o, 1, max(0.1, o))
        mo.keyframe_insert("scale", frame=f)
    ob = mouth_open(t, "beacon")
    lift = 0.22 * (ob - 0.12)
    st_l.location = (st_l0.x - lift * 0.3, st_l0.y, st_l0.z + lift)
    st_r.location = (st_r0.x + lift * 0.3, st_r0.y, st_r0.z + lift)
    st_l.keyframe_insert("location", frame=f)
    st_r.keyframe_insert("location", frame=f)
    # flame: flicker always, swell on "lift it high and let it glow" and stay bright
    grow = 1.0
    if t >= GLOW_T0:
        grow = 1.0 + 0.75 * min(1.0, (t - GLOW_T0) / (BAR * 0.9))
    fl = grow * (1 + 0.07 * math.sin(t * 23.0) + 0.05 * math.sin(t * 37.0 + 1.3))
    flame.scale = (fl * 0.95, fl * 0.95, fl * (1 + 0.04 * math.sin(t * 31.0)))
    flame.keyframe_insert("scale", frame=f)
    flame_light.data.energy = 60 * grow ** 2 * (0.9 + 0.1 * math.sin(t * 29.0))
    flame_light.data.keyframe_insert("energy", frame=f)
    # blinks: 3-frame close
    for e_ in eyes:
        s = 1.0
        for bt in blinks[e_.name]:
            d = t - bt
            if 0 <= d < 0.14:
                s = max(0.08, abs(d - 0.07) / 0.07)
        e_.scale = (1, 1, s)
        e_.keyframe_insert("scale", frame=f)

# ---------------------------------------------------------------- environment motion
pivot = bpy.data.objects["Beacon_pivot"]
pivot.rotation_euler = (0, 0, math.radians(150))
pivot.keyframe_insert("rotation_euler", frame=1)
pivot.rotation_euler = (0, 0, math.radians(150 + 360 * END / 9.0))
pivot.keyframe_insert("rotation_euler", frame=NF)
set_linear(pivot)
# the beam fades while it points at the dock (where the cameras are), like a real lighthouse flash passing you
beam_em = bpy.data.materials["beam"].node_tree.nodes["Emission"].inputs["Strength"]
CAM_DIR = math.degrees(math.atan2(-7 - 62, 1 - (-14))) % 360
for f in range(1, NF + 1, 2):
    ang = (150 + 360 * ((f - 1) / FPS) / 9.0) % 360
    diff = abs((ang - CAM_DIR + 180) % 360 - 180)
    beam_em.default_value = 0.9 * min(1.0, max(0.0, (diff - 28) / 32))
    beam_em.keyframe_insert("default_value", frame=f)
md = sea.modifiers["ocean"]
md.time = 0.0
md.keyframe_insert("time", frame=1)
md.time = END * 0.8
md.keyframe_insert("time", frame=NF)
for fc in sea.animation_data.action.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = "LINEAR"
for i in range(3):
    b = bpy.data.objects[f"Boat{i}"]
    b0 = b.location.copy()
    for f in range(1, NF + 1, 6):
        t = (f - 1) / FPS
        b.location = (b0.x, b0.y, b0.z + 0.15 * math.sin(2 * math.pi * t / 3.2 + i))
        b.rotation_euler = (math.radians(3 * math.sin(2 * math.pi * t / 2.7 + i)), math.radians(2 * math.sin(2 * math.pi * t / 3.6 + i)), b.rotation_euler.z)
        b.keyframe_insert("location", frame=f)
        b.keyframe_insert("rotation_euler", frame=f)

# windows: about half start dark; they switch on in a sweep during "till the whole wide world will know"
wins = sorted([o for o in bpy.data.objects if o.name.startswith("Win")], key=lambda o: o.location.x)
SWEEP0, SWEEP1 = CH0 + 7 * BAR, CH0 + 10 * BAR
for k, w in enumerate(wins):
    if k % 2 == 0:
        continue
    ton = SWEEP0 + (SWEEP1 - SWEEP0) * (k / len(wins))
    w.hide_render = True
    w.keyframe_insert("hide_render", frame=1)
    w.hide_render = False
    w.keyframe_insert("hide_render", frame=fr(ton))
    set_constant(w)

# ---------------------------------------------------------------- cameras and cuts
def make_cam(name, keys, lens=40, fstop=None, focus=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = focus
    o = bpy.data.objects.new(name, cd)
    scene.collection.objects.link(o)
    from mathutils import Vector
    for t, loc, tgt in keys:
        o.location = loc
        o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        o.keyframe_insert("location", frame=fr(t))
        o.keyframe_insert("rotation_euler", frame=fr(t))
    return o


cams = []
# A: establishing push-in over the water toward the dock
cams.append((0.0, make_cam("CamA", [(0.0, (6.5, -16, 5.5), (-6, 40, 6)), (CH0, (2.0, -7.5, 1.6), (-2, 20, 2.5))], lens=30)))
# B: Captain Beacon close-up (calls)
camB = make_cam("CamB", [(CH0 - 0.4, (-8.6, 40, 9.5), (-14, 62, 11.6)), (CH0 + 3 * BAR, (-9.6, 44, 10.2), (-14, 62, 11.8))], lens=38)
cams.append((CH0 - 0.4, camB))
# C: duo medium (echoes)
camC = make_cam("CamC", [(CH0 + BAR, (0.15, -3.0, 0.62), (0.05, 0, 0.66)), (CH0 + 4 * BAR, (0.05, -2.7, 0.6), (0.05, 0, 0.66))], lens=40, fstop=2.2, focus=3.0)
cams.append((CH0 + BAR, camC))
cams.append((CH0 + 2 * BAR, camB))
cams.append((CH0 + 3 * BAR, camC))
# D: "Don't you hide it... lift it high and let it glow": slow push toward Lumi's flame
camD = make_cam("CamD", [(CH0 + 4 * BAR, (0.5, -3.1, 0.7), (0.25, 0, 0.68)), (CH0 + 7 * BAR, (0.65, -2.5, 0.85), (0.45, 0, 0.8))], lens=40, fstop=2.2, focus=2.6)
cams.append((CH0 + 4 * BAR, camD))
# E: crane up and back to the whole harbor as the town lights up
camE = make_cam("CamE", [(CH0 + 7 * BAR, (0.3, -3.2, 0.7), (0.0, 0, 0.8)), (CH0 + 11 * BAR, (4.0, -18, 8.0), (-8, 40, 6))], lens=32)
cams.append((CH0 + 7 * BAR, camE))
# F: low over the water for the final "Salt and light!"
camF = make_cam("CamF", [(CH0 + 11 * BAR, (0.6, -4.6, 0.35), (0.0, 0, 0.85)), (END, (0.4, -4.0, 0.4), (0.0, 0, 0.9))], lens=34, fstop=4.0, focus=4.4)
cams.append((CH0 + 11 * BAR, camF))
for t, c in cams:
    m = scene.timeline_markers.new(c.name, frame=fr(t))
    m.camera = c
scene.camera = cams[0][1]

print("FRAMES", NF, "END", END)
test = os.environ.get("TEST_TIMES")
if test:
    scene.render.use_overwrite = True
    scene.render.use_placeholder = False
    for tt in [float(x) for x in test.split(",")]:
        scene.frame_set(fr(tt))
        if os.environ.get("PROJ_ONLY"):
            from bpy_extras.object_utils import world_to_camera_view
            cam = scene.camera
            for ob in scene.objects:
                if ob.type in ("LIGHT", "MESH") and (ob.type == "LIGHT" or any(
                        s.material and "emi" in s.material.name.lower() or (s.material and s.material.name in ("lantern_glow", "boat_lamp", "window", "beacon_lamp", "flame_core", "beam", "catch"))
                        for s in ob.material_slots)):
                    p = world_to_camera_view(scene, cam, ob.matrix_world.translation)
                    if 0 <= p.x <= 1 and 0 <= p.y <= 1 and p.z > 0:
                        print("PROJ", tt, cam.name, ob.name, round(p.x, 2), round(1 - p.y, 2), round(p.z, 1))
            continue
        scene.render.filepath = os.path.join(OUTDIR, f"test_{tt:05.1f}.png")
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
print("DONE")
