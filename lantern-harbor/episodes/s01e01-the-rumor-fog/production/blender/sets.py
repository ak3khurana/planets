"""Sets, lighting and atmosphere for Episode 1. Each shot builds only what it sees."""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "lookdev"))
import harbor as H  # noqa: E402

R = random.Random(7)
DECK = 0.06  # top of the dock planks

# ---------------------------------------------------------------- time of day
TOD = {
    #            horizon               mid                 top                  stars  sun colour         sun E  sun dir              fill colour       fill E exposure
    "morning": ((1.0, 0.82, 0.55), (0.55, 0.72, 0.95), (0.14, 0.34, 0.78), False, (1.0, 0.86, 0.66), 3.2, (-0.5, 0.6, 0.55), (0.55, 0.7, 1.0), 0.9, -0.2),
    "sunset": ((1.0, 0.55, 0.28), (0.62, 0.3, 0.45), (0.1, 0.1, 0.3), False, (1.0, 0.55, 0.3), 2.6, (-0.6, 0.8, 0.12), (0.5, 0.45, 0.9), 0.6, -0.25),
    "dusk": ((1.0, 0.62, 0.35), (0.3, 0.13, 0.36), (0.01, 0.025, 0.1), True, (1.0, 0.62, 0.42), 2.2, (-0.6, 0.8, 0.12), (0.45, 0.55, 1.0), 0.7, -0.3),
    "night": ((0.08, 0.1, 0.22), (0.03, 0.04, 0.12), (0.005, 0.008, 0.03), True, (0.6, 0.7, 1.0), 0.5, (0.3, 0.7, 0.6), (0.3, 0.4, 0.8), 0.35, -0.1),
    "dawn": ((1.0, 0.62, 0.55), (0.75, 0.5, 0.65), (0.25, 0.3, 0.6), False, (1.0, 0.68, 0.55), 2.4, (0.7, 0.9, 0.12), (0.6, 0.6, 0.95), 0.7, -0.2),
}


def scene_setup(tod="morning", w=1280, h=720, samples=6, haze=0.0):
    H.clear()
    H.materials()
    c = TOD[tod]
    H.build_world(horizon=c[0], mid=c[1], top=c[2], stars=c[3], haze=haze)
    # the lookdev sky has a fixed orange band just above the horizon: tint it for the time of day
    band = {"morning": (1.0, 0.76, 0.5), "dawn": (1.0, 0.55, 0.42), "night": (0.07, 0.09, 0.2)}.get(tod)
    if band:
        for n in bpy.context.scene.world.node_tree.nodes:
            if n.type == "VALTORGB":
                for el in n.color_ramp.elements:
                    if abs(el.position - 0.03) < 0.005:
                        el.color = (*band, 1)
    H.render_settings(w, h, samples)
    s = bpy.context.scene
    e = s.eevee
    e.use_soft_shadows = False
    e.use_ssr = False
    e.use_volumetric_lights = True
    e.volumetric_tile_size = "16"
    e.volumetric_samples = 32
    e.volumetric_end = 120
    e.shadow_cube_size = "512"
    e.shadow_cascade_size = "1024"
    e.use_gtao = True
    s.view_settings.exposure = c[9]
    s.render.fps = 24
    sun = bpy.data.lights.new("Sun", "SUN")
    sun.color, sun.energy, sun.angle = c[4], c[5], math.radians(3)
    sun.specular_factor = 0.0
    so = bpy.data.objects.new("Sun", sun)
    s.collection.objects.link(so)
    so.rotation_euler = (Vector(c[6]) * -1).to_track_quat("-Z", "Y").to_euler()
    fill = bpy.data.lights.new("Fill", "SUN")
    fill.color, fill.energy, fill.use_shadow = c[7], c[8], False
    fo = bpy.data.objects.new("Fill", fill)
    s.collection.objects.link(fo)
    fo.rotation_euler = (math.radians(50), 0, math.radians(200))
    return dict(tod=tod, sun=so, fill=fo)


def area(name, loc, target, energy, color=(1.0, 0.8, 0.6), size=2.0, shadow=False):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy, ld.color, ld.size, ld.use_shadow = energy, color, size, shadow
    ld.specular_factor = 0.0
    o = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def char_lights(center=(0, 0, 0.6), tod="morning", key_side=-1, strength=1.0):
    """Key and rim for the characters, placed around `center`."""
    cx, cy, cz = center
    warm = (1.0, 0.8, 0.58) if tod != "night" else (1.0, 0.72, 0.45)
    area("Key", (cx + key_side * 2.5, cy - 3.0, cz + 2.0), center, 140 * strength, warm, 2.5)
    area("Rim", (cx - key_side * 1.5, cy + 3.5, cz + 1.9), center, 220 * strength, (1.0, 0.7, 0.5) if tod != "night" else (0.6, 0.7, 1.0), 3.0)


def camera(loc, target, lens=40, fstop=None, focus_obj=None, focus=None):
    cd = bpy.data.cameras.new("Cam")
    cd.lens = lens
    cd.clip_start = 0.05
    cd.clip_end = 600
    o = bpy.data.objects.new("Cam", cd)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        if focus_obj is not None:
            cd.dof.focus_object = focus_obj
        else:
            cd.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    bpy.context.scene.camera = o
    return o


# ---------------------------------------------------------------- materials
def stone_mat(name="stone", c=(0.36, 0.35, 0.34), scale=4):
    m = H.mat(name, c, rough=0.85)
    H.add_noise_bump(m, scale=scale, strength=0.35, color_var=(tuple(x * 0.75 for x in c), tuple(min(1, x * 1.2) for x in c)))
    return m


def rime_mat():
    """Frost: white, sparkly, rough. A value node 'Frost' (0..1) mixes it in over the stone."""
    m = bpy.data.materials.new("rime_stone")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 5
    nz.inputs["Detail"].default_value = 8
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    frost = nt.nodes.new("ShaderNodeValue")
    frost.name = "Frost"
    frost.outputs[0].default_value = 1.0
    mixc = nt.nodes.new("ShaderNodeMix")
    mixc.data_type = "RGBA"
    mixc.inputs["A"].default_value = (0.3, 0.3, 0.31, 1)
    mixc.inputs["B"].default_value = (0.86, 0.9, 0.95, 1)
    nt.links.new(frost.outputs[0], mixc.inputs["Factor"])
    nt.links.new(mixc.outputs["Result"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.55
    sp = nt.nodes.new("ShaderNodeTexVoronoi")
    sp.inputs["Scale"].default_value = 160
    nt.links.new(tc.outputs["Object"], sp.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.5
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    nt.links.new(nz.outputs["Fac"], mul.inputs[0])
    nt.links.new(frost.outputs[0], mul.inputs[1])
    nt.links.new(mul.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Coat Weight"].default_value = 0.3
    return m


def wicker_mat():
    """Woven wicker with gaps that let light through (alpha-hashed)."""
    m = bpy.data.materials.new("wicker")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.62, 0.45, 0.22, 1)
    b.inputs["Roughness"].default_value = 0.85
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    w1 = nt.nodes.new("ShaderNodeTexWave")
    w1.wave_type = "BANDS"
    w1.bands_direction = "Z"
    w1.inputs["Scale"].default_value = 14
    w2 = nt.nodes.new("ShaderNodeTexWave")
    w2.wave_type = "RINGS"
    w2.inputs["Scale"].default_value = 3
    nt.links.new(tc.outputs["Generated"], w1.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], w2.inputs["Vector"])
    mx = nt.nodes.new("ShaderNodeMath")
    mx.operation = "MINIMUM"
    nt.links.new(w1.outputs["Fac"], mx.inputs[0])
    nt.links.new(w2.outputs["Fac"], mx.inputs[1])
    gt = nt.nodes.new("ShaderNodeMath")
    gt.operation = "GREATER_THAN"
    gt.inputs[1].default_value = 0.12
    nt.links.new(mx.outputs[0], gt.inputs[0])
    nt.links.new(gt.outputs[0], b.inputs["Alpha"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.32, 0.2, 0.08, 1)
    ramp.color_ramp.elements[1].color = (0.75, 0.56, 0.3, 1)
    nt.links.new(mx.outputs[0], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.6
    nt.links.new(mx.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    m.blend_method = "HASHED"
    m.shadow_method = "HASHED"
    return m


# ---------------------------------------------------------------- props
def basket(loc, r=0.8):
    o = bpy.data.objects.new("Basket", None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r)
    b = bpy.context.active_object
    b.name = "Basket_shell"
    bm = bmesh.new()
    bm.from_mesh(b.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.0001], context="VERTS")
    bm.to_mesh(b.data)
    bm.free()
    b.scale = (1, 1, 1.0)  # big enough to hide Lumi when she scrunches herself small (x0.82)
    b.data.materials.append(wicker_mat())
    H.smooth(b)
    md = b.modifiers.new("solid", "SOLIDIFY")
    md.thickness = 0.03
    b.parent = o
    H.torus("Basket_rim", r, 0.035, (0, 0, 0.01), m=H.mat("rim", (0.5, 0.34, 0.15), rough=0.8), parent=o)
    return o


def barrel(name, loc, h=0.9, r=0.38, label=None):
    wood = H.mat(name + "_wood", (0.42, 0.25, 0.12), rough=0.8)
    H.add_noise_bump(wood, scale=8, strength=0.25)
    iron = bpy.data.materials.get("iron") or H.mat("iron", (0.05, 0.05, 0.06), rough=0.4, metal=0.8)
    root = H.empty(name, loc)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=h, location=(0, 0, h / 2))
    o = bpy.context.active_object
    o.name = name + "_staves"
    for v in o.data.vertices:
        k = 1 + 0.12 * math.cos((v.co.z / h) * math.pi)
        v.co.x *= k
        v.co.y *= k
    o.data.materials.append(wood)
    H.smooth(o)
    o.parent = root
    for z in (0.12, 0.88):
        H.torus(f"{name}_hoop{z}", r * (1 + 0.12 * math.cos((z - 0.5) * math.pi)) + 0.01, 0.02, (0, 0, z * h), m=iron, parent=root)
    if label:
        bpy.ops.object.text_add(location=(0, -r * 1.1, h * 0.45), rotation=(math.radians(90), 0, 0))
        t = bpy.context.active_object
        t.name = name + "_label"
        t.data.body = label
        t.data.align_x = "CENTER"
        t.data.size = 0.16
        t.data.extrude = 0.005
        t.data.materials.append(H.mat("label_paint", (0.95, 0.93, 0.88), rough=0.6))
        t.parent = root
    return root


def bottle(loc, rot=(0, 0, 0)):
    g = H.mat("bottle_glass", (0.25, 0.6, 0.3), rough=0.05, transmission=1.0, alpha=0.4)
    root = H.empty("Bottle", loc)
    root.rotation_euler = rot
    H.cyl("Bottle_body", 0.12, 0.42, (0, 0, 0), m=g, verts=32, parent=root)
    H.cyl("Bottle_neck", 0.045, 0.16, (0, 0, 0.28), m=g, verts=24, parent=root, r2=0.04)
    H.cyl("Bottle_cork", 0.042, 0.06, (0, 0, 0.38), m=H.mat("cork", (0.6, 0.42, 0.25), rough=0.9), verts=16, parent=root)
    H.cyl("Bottle_note", 0.06, 0.3, (0, 0, -0.02), m=H.mat("note_paper", (0.9, 0.82, 0.62), rough=0.9), verts=16, parent=root)
    return root


def fog_puff(name, loc, size=0.5, density=1.0, words=None, word_size=0.16):
    """A small, soft grey cloud (a volume), with faint words floating inside it."""
    m = bpy.data.materials.get("puff_vol")
    if m is None:
        m = bpy.data.materials.new("puff_vol")
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        vol = nt.nodes.new("ShaderNodeVolumePrincipled")
        vol.inputs["Color"].default_value = (0.75, 0.78, 0.82, 1)
        tc = nt.nodes.new("ShaderNodeTexCoord")
        grad = nt.nodes.new("ShaderNodeTexGradient")
        grad.gradient_type = "SPHERICAL"
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 3.0
        nt.links.new(tc.outputs["Object"], grad.inputs["Vector"])
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        nt.links.new(grad.outputs["Fac"], mul.inputs[0])
        nt.links.new(nz.outputs["Fac"], mul.inputs[1])
        dens = nt.nodes.new("ShaderNodeMath")
        dens.operation = "MULTIPLY"
        dens.inputs[1].default_value = 9.0
        nt.links.new(mul.outputs[0], dens.inputs[0])
        nt.links.new(dens.outputs[0], vol.inputs["Density"])
        nt.links.new(vol.outputs[0], out.inputs["Volume"])
    root = H.empty(name, loc)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
    o = bpy.context.active_object
    o.name = name + "_vol"
    o.data.materials.append(m)
    o.parent = root
    root.scale = (size,) * 3
    if words:
        tm = bpy.data.materials.get("puff_text") or H.mat("puff_text", (0.9, 0.92, 0.95), emit=(0.85, 0.88, 0.95), emit_strength=0.9)
        bpy.ops.object.text_add(location=(0, -0.2, 0), rotation=(math.radians(90), 0, 0))
        t = bpy.context.active_object
        t.name = name + "_words"
        t.data.body = words
        t.data.align_x = "CENTER"
        t.data.align_y = "CENTER"
        t.data.size = word_size / size
        font = "/home/user/planets/salt-and-light/engine/assets/fonts/Caveat-Bold.ttf"
        if os.path.exists(font):
            t.data.font = bpy.data.fonts.load(font, check_existing=True)
        t.data.materials.append(tm)
        t.parent = root
    return root


def fog_bank(density=0.08, top=3.0, bottom=-1.0, size=(120, 120), center=(0, 20), color=(0.72, 0.75, 0.8), noise=2.0):
    """A big volume box: thick near the water, fading out toward `top`. Key its 'Density' value."""
    m = bpy.data.materials.new("fogbank")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (*color, 1)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])  # object space: z from -1 (bottom) to 1 (top)
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.4
    mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = 1.0
    mr.inputs["To Max"].default_value = 0.0
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.noise_dimensions = "4D"
    nz.name = "FogNoise"
    nz.inputs["Scale"].default_value = noise
    nz.inputs["Detail"].default_value = 3
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nzm = nt.nodes.new("ShaderNodeMapRange")
    nzm.inputs["From Min"].default_value = 0.35
    nzm.inputs["From Max"].default_value = 0.7
    nzm.inputs["To Min"].default_value = 0.35
    nzm.inputs["To Max"].default_value = 1.0
    nt.links.new(nz.outputs["Fac"], nzm.inputs["Value"])
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    nt.links.new(mr.outputs["Result"], mul.inputs[0])
    nt.links.new(nzm.outputs["Result"], mul.inputs[1])
    dv = nt.nodes.new("ShaderNodeValue")
    dv.name = "Density"
    dv.outputs[0].default_value = density
    mul2 = nt.nodes.new("ShaderNodeMath")
    mul2.operation = "MULTIPLY"
    nt.links.new(mul.outputs[0], mul2.inputs[0])
    nt.links.new(dv.outputs[0], mul2.inputs[1])
    nt.links.new(mul2.outputs[0], vol.inputs["Density"])
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    bpy.ops.mesh.primitive_cube_add(size=2)
    o = bpy.context.active_object
    o.name = "FogBank"
    o.data.materials.append(m)
    o.scale = (size[0] / 2, size[1] / 2, (top - bottom) / 2 / 0.7)
    o.location = (center[0], center[1], bottom + (top - bottom) / 2 / 0.7 * 1.0 - 0.0)
    # keep the box bottom just under the sea: object z=-1 at `bottom`
    o.location.z = bottom + o.scale.z
    return o


def fog_drift(fog, t0, t1, speed=0.08):
    """Animate the fog's noise so it rolls."""
    nz = fog.data.materials[0].node_tree.nodes["FogNoise"]
    w = nz.inputs["W"]
    w.default_value = 0.0
    w.keyframe_insert("default_value", frame=int(t0 * 24) + 1)
    w.default_value = (t1 - t0) * speed
    w.keyframe_insert("default_value", frame=int(t1 * 24) + 1)
    fc = fog.data.materials[0].node_tree.animation_data.action.fcurves
    for c in fc:
        for k in c.keyframe_points:
            k.interpolation = "LINEAR"


def fog_density(fog, t, d):
    dv = fog.data.materials[0].node_tree.nodes["Density"].outputs[0]
    dv.default_value = d
    dv.keyframe_insert("default_value", frame=int(round(t * 24)) + 1)


# ---------------------------------------------------------------- set pieces
def sea(repeat=5, res=6, wave=0.35):
    s = H.build_sea()
    md = s.modifiers["ocean"]
    md.resolution = res
    md.wave_scale = wave
    H.place_sea(s, repeat)
    return s


def animate_sea(s, t0, t1):
    md = s.modifiers["ocean"]
    md.time = 1.0
    md.keyframe_insert("time", frame=int(t0 * 24) + 1)
    md.time = 1.0 + (t1 - t0) * 0.9
    md.keyframe_insert("time", frame=int(t1 * 24) + 1)
    for c in s.animation_data.action.fcurves:
        for k in c.keyframe_points:
            k.interpolation = "LINEAR"


def harbor_far(tod="morning", boats=True, village=True, beacon=True, rocks=True):
    """The distant harbor: village on its hill, the lighthouse on its rocks, boats at sea."""
    if village:
        H.build_village()
    if boats:
        H.build_boats()
    if rocks:
        H.build_rocks((-14, 62, 0), n=10, spread=5, size=2.6)
    if tod not in ("night",):
        pass


def dock(extra=True, lamp_on=False):
    H.build_dock()
    lp = bpy.data.objects["LampPostLight"]
    lp.data.use_shadow = False
    if not lamp_on:
        lp.data.energy = 0
        bpy.data.materials["lantern_glow"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.0
    if extra:
        barrel("Barrel", (2.6, 3.2, DECK), label=None)
        H.box("FishCrate", (0.8, 0.5, 0.3), (-2.9, 3.4, DECK + 0.15), (0, 0, 0.2), H.mat("crate2", (0.5, 0.33, 0.18), rough=0.85), bevel=0.02)


def jetty(length=28.0, width=2.2, start=(0, 0), top=0.55, frost=True):
    """A long stone jetty running +Y from `start`, with stones along its edges."""
    m = rime_mat() if frost else stone_mat("jetty_stone")
    x0, y0 = start
    root = H.empty("Jetty", (x0, y0, 0))
    n = int(length / 1.1)
    for i in range(n):
        y = i * 1.1 + 0.55
        H.box(f"JettySlab{i}", (width, 1.05, 0.5), (R.uniform(-0.03, 0.03), y, top - 0.25 + R.uniform(-0.02, 0.02)),
              (R.uniform(-0.01, 0.01), R.uniform(-0.01, 0.01), R.uniform(-0.02, 0.02)), m, bevel=0.05, parent=root)
        for sx in (-1, 1):
            if R.random() < 0.8:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=R.uniform(0.35, 0.6),
                                                      location=(x0 + sx * (width / 2 + 0.25), y0 + y + R.uniform(-0.3, 0.3), top - 0.55))
                o = bpy.context.active_object
                o.scale = (1.2, 1.0, 0.7)
                o.data.materials.append(m)
                o.parent = root
                o.location = (sx * (width / 2 + 0.25), y + R.uniform(-0.3, 0.3), top - 0.55)
    H.cyl("JettyFoot", width * 0.6, 2.0, (0, length / 2, top - 1.5), m=stone_mat("jetty_foot", (0.2, 0.2, 0.21)), parent=root).scale = (1, length / width / 1.2, 1)
    # a post with an unlit lamp at the very end
    iron = bpy.data.materials.get("iron") or H.mat("iron", (0.05, 0.05, 0.06), rough=0.4, metal=0.8)
    H.cyl("JettyEndPost", 0.07, 1.4, (width / 2 - 0.25, length - 0.6, top + 0.7), m=iron, verts=12, parent=root)
    return root, m


def salt_stripe(start, length=20.0, width=0.6, top=0.56):
    """The wet, salted path Pinch pours: a dark glossy strip whose length (scale Y) can be keyed."""
    wet = H.mat("wet_stone", (0.08, 0.08, 0.09), rough=0.12, coat=0.5)
    root = H.empty("SaltStripe", (start[0], start[1], top + 0.005))
    bpy.ops.mesh.primitive_plane_add(size=1)
    o = bpy.context.active_object
    o.name = "SaltStripe_m"
    o.data.materials.append(wet)
    o.scale = (width, 1.0, 1)
    o.location = (0, 0.5, 0)
    o.parent = root
    root.scale = (1, 0.001, 1)
    root["length"] = length
    # salt crystals sprinkled on it
    salt = bpy.data.materials.get("salt_grains") or H.mat("salt_grains", (0.97, 0.97, 0.97), rough=0.3, emit=(1, 1, 1), emit_strength=0.3)
    for i in range(70):
        H.sphere(f"Grain{i}", 0.012, (R.uniform(-width * 0.4, width * 0.4), R.uniform(0, 1), 0.006), (1, 1 / 20, 1), salt, seg=6, ring=4, parent=root)
    return root


def under_dock():
    """Under the planks: striped light, posts, a stone shelf by the water where Lumi lives."""
    wood = H.mat("ud_wood", (0.32, 0.18, 0.09), rough=0.85)
    H.add_noise_bump(wood, scale=6, strength=0.3, color_var=((0.22, 0.12, 0.06), (0.4, 0.24, 0.12)))
    for i in range(16):
        x = -3.6 + i * 0.48
        H.box(f"UPlank{i}", (0.4, 7.0, 0.1), (x, 1.5, 1.45), m=wood, bevel=0.015)
    for x in (-3.0, 0.0, 3.0):
        H.box(f"Joist{x}", (0.18, 7.0, 0.22), (x, 1.5, 1.28), m=wood)
        for y in (-0.6, 2.2, 5.0):
            H.cyl(f"UPost{x}{y}", 0.15, 3.2, (x, y, -0.2), m=wood, verts=16)
    shelf = stone_mat("shelf", (0.38, 0.36, 0.33), scale=3)
    H.box("Shelf", (8, 3.2, 0.6), (0, 2.4, -0.3), m=shelf, bevel=0.08)
    for i in range(40):
        H.sphere(f"Pebble{i}", R.uniform(0.04, 0.1), (R.uniform(-3.5, 3.5), R.uniform(1.0, 3.8), 0.02), (1, 0.8, 0.45),
                 stone_mat(f"peb{i % 3}", (0.3 + 0.1 * (i % 3), 0.3, 0.3)), seg=12, ring=8)
    # Lumi's little home: a folded cloth and a shell
    H.box("Cloth", (0.7, 0.5, 0.05), (1.6, 2.9, 0.03), (0, 0, 0.25), H.mat("cloth", (0.55, 0.25, 0.3), rough=0.9), bevel=0.02)
    H.sphere("Shell", 0.09, (-1.3, 3.0, 0.04), (1, 0.8, 0.4), H.mat("shellm", (0.95, 0.85, 0.78), rough=0.4))


def wall(length=14.0, top=1.0):
    """The harbor wall: a stone seawall along X; its top is a walkway at z=top."""
    st = stone_mat("wallstone", (0.42, 0.38, 0.34), scale=2.5)
    for i in range(int(length / 0.9)):
        x = -length / 2 + i * 0.9
        H.box(f"WallBlock{i}", (0.88, 1.4, 0.4), (x, 0, top - 0.2), m=st, bevel=0.04)
        H.box(f"WallBase{i}", (0.88, 1.6, 1.3), (x + 0.45, 0.05, top - 1.05), m=st, bevel=0.04)
    H.box("Quay", (length + 4, 8, 0.4), (0, -4.7, top - 0.55), m=stone_mat("cobble", (0.33, 0.3, 0.28), scale=7))


def town_square(n_houses=10):
    """A small cobbled square with a fountain and the harbor bell."""
    cob = stone_mat("cobbles", (0.34, 0.31, 0.29), scale=9)
    H.box("Plaza", (30, 30, 0.2), (0, 4, -0.1), m=cob)
    st = stone_mat("fountain_stone", (0.62, 0.58, 0.52), scale=3)
    H.cyl("FountainBasin", 1.6, 0.6, (0, 4, 0.3), m=st, verts=48)
    H.cyl("FountainWater", 1.45, 0.05, (0, 4, 0.52), m=H.mat("fwater", (0.1, 0.2, 0.3), rough=0.05, coat=0.5), verts=48)
    H.cyl("FountainCol", 0.25, 1.4, (0, 4, 1.0), m=st, verts=24)
    H.cyl("FountainTop", 0.7, 0.2, (0, 4, 1.75), m=st, verts=32)
    # bell on a little iron frame
    iron = bpy.data.materials.get("iron") or H.mat("iron", (0.05, 0.05, 0.06), rough=0.4, metal=0.8)
    for sx in (-1, 1):
        H.cyl(f"BellPost{sx}", 0.04, 2.0, (sx * 0.45, 4, 2.85), m=iron, verts=10)
    H.cyl("BellBar", 0.035, 0.95, (0, 4, 3.85), (0, math.radians(90), 0), m=iron, verts=10)
    bell_m = H.mat("bell", (0.75, 0.52, 0.2), rough=0.25, metal=1.0)
    bell = H.empty("Bell", (0, 4, 3.8))  # high enough to be seen above Pinch on the fountain
    H.cyl("Bell_m", 0.3, 0.45, (0, 0, -0.25), m=bell_m, verts=32, parent=bell, r2=0.14)
    H.sphere("Bell_clapper", 0.06, (0, 0, -0.5), m=iron, parent=bell)
    walls = [H.mat(f"sqwall{i}", c, rough=0.8) for i, c in enumerate(((0.85, 0.45, 0.38), (0.3, 0.55, 0.6), (0.9, 0.72, 0.38), (0.88, 0.86, 0.8), (0.45, 0.5, 0.75)))]
    roof = H.mat("sqroof", (0.3, 0.08, 0.06), rough=0.7)
    win = H.mat("sqwindow", (1, 0.8, 0.5), emit=(1.0, 0.72, 0.38), emit_strength=6)
    door = H.mat("sqdoor", (0.25, 0.12, 0.06), rough=0.7)
    for i in range(n_houses):
        ang = math.radians(-70 + 140 * i / max(1, n_houses - 1)) + math.pi / 2
        rr = 9.5
        x, y = rr * math.cos(ang), 4 + rr * math.sin(ang)
        rot = ang - math.pi / 2
        wdt, hgt = R.uniform(2.6, 3.4), R.uniform(3.0, 4.2)
        hh = H.box(f"SqHouse{i}", (wdt, 2.5, hgt), (x, y, hgt / 2), (0, 0, rot), R.choice(walls))
        H.cyl(f"SqRoof{i}", wdt * 0.75, 1.4, (x, y, hgt + 0.7), (0, 0, rot + math.pi / 4), roof, verts=4, r2=0.0)
        fx, fy = -math.sin(rot), math.cos(rot)  # house front faces the fountain
        nx, ny = -fx, -fy
        H.box(f"SqDoor{i}", (0.8, 0.05, 1.5), (x + nx * 1.26, y + ny * 1.26, 0.75), (0, 0, rot), door)
        for k in (-1, 1):
            H.box(f"SqWin{i}{k}", (0.5, 0.05, 0.6), (x + nx * 1.27 + math.cos(rot) * k * 0.9, y + ny * 1.27 + math.sin(rot) * k * 0.9, hgt * 0.62), (0, 0, rot), win)
    return bell


def steps(n=24, rise=0.25, run=0.45, width=1.6):
    """Stone steps climbing +Y up a grassy slope toward the lighthouse door."""
    st = stone_mat("stepstone", (0.5, 0.47, 0.42), scale=3)
    grass = H.mat("grass", (0.12, 0.25, 0.1), rough=0.9)
    H.add_noise_bump(grass, scale=20, strength=0.4, color_var=((0.08, 0.18, 0.06), (0.2, 0.35, 0.12)))
    for i in range(n):
        H.box(f"Step{i}", (width, run + 0.05, rise), (R.uniform(-0.03, 0.03), i * run, i * rise + rise / 2), (0, 0, R.uniform(-0.02, 0.02)), st, bevel=0.03)
    slope_len = n * run
    for sx in (-1, 1):
        o = H.box(f"Slope{sx}", (6, slope_len + 4, 0.3), (sx * (width / 2 + 3), slope_len / 2 - 1, n * rise / 2 - 0.2), m=grass)
        o.rotation_euler = (math.atan2(n * rise, slope_len), 0, 0)
    return n * run, n * rise
