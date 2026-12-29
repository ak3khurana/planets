"""Lantern Harbor look-development scene for Blender 4.x (EEVEE).

Builds the harbor at blue hour with Pinch (salt shaker), Lumi (clay oil lamp) and
Captain Beacon (lighthouse). Import and call build(); poses are set with pose_*().

  blender -b --factory-startup -P lookdev/render_still.py -- <shot> <out.png> [w h]
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

R = random.Random(7)


# ---------------------------------------------------------------- helpers
def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for b in list(coll):
            coll.remove(b)


def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emit=None, emit_strength=0.0,
        transmission=0.0, ior=1.45, coat=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["IOR"].default_value = ior
    b.inputs["Transmission Weight"].default_value = transmission
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_strength
    if transmission > 0:
        m.use_screen_refraction = True
        m.refraction_depth = 0.05
        m.blend_method = "HASHED"
        m.shadow_method = "HASHED"
        b.inputs["Alpha"].default_value = alpha
    return m


def add_noise_bump(m, scale=30.0, strength=0.15, color_var=None):
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 6
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    nt.links.new(nz.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    if color_var:
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (*color_var[0], 1)
        ramp.color_ramp.elements[1].color = (*color_var[1], 1)
        nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])


def link(o, parent=None):
    if parent:
        o.parent = parent
    return o


def smooth(o, sub=0):
    for p in o.data.polygons:
        p.use_smooth = True
    if sub:
        md = o.modifiers.new("sub", "SUBSURF")
        md.levels = sub
        md.render_levels = sub
    return o


def sphere(name, r=1.0, loc=(0, 0, 0), scale=(1, 1, 1), m=None, seg=48, ring=24, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    if m:
        o.data.materials.append(m)
    smooth(o)
    return link(o, parent)


def cyl(name, r=1.0, depth=1.0, loc=(0, 0, 0), rot=(0, 0, 0), m=None, verts=48, parent=None, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    if m:
        o.data.materials.append(m)
    smooth(o)
    return link(o, parent)


def torus(name, R_=1.0, r=0.1, loc=(0, 0, 0), rot=(0, 0, 0), m=None, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_, minor_radius=r, location=loc, rotation=rot,
                                     major_segments=64, minor_segments=16)
    o = bpy.context.active_object
    o.name = name
    if m:
        o.data.materials.append(m)
    smooth(o)
    return link(o, parent)


def box(name, size=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0), m=None, bevel=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    if m:
        o.data.materials.append(m)
    if bevel:
        md = o.modifiers.new("bev", "BEVEL")
        md.width = bevel
        md.segments = 3
    return link(o, parent)


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    return link(o, parent)


def point_light(name, loc, color, energy, radius=0.05, shadow=True, parent=None):
    ld = bpy.data.lights.new(name, "POINT")
    ld.color = color
    ld.energy = energy
    ld.shadow_soft_size = radius
    ld.use_shadow = shadow
    o = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    return link(o, parent)


def flame_mat(name, color, strength, edge):
    """Emission that fades to transparent at grazing angles: a soft, glowing flame."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = edge
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lw.outputs["Facing"], mix.inputs["Fac"])
    nt.links.new(em.outputs[0], mix.inputs[1])
    nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    m.blend_method = "BLEND"
    m.shadow_method = "NONE"
    m.show_transparent_back = False
    return m


# ---------------------------------------------------------------- shared character parts
M = {}


def materials():
    M["eye_white"] = mat("eye_white", (0.95, 0.95, 0.93), rough=0.15, coat=1.0)
    M["iris_brown"] = mat("iris_brown", (0.22, 0.11, 0.04), rough=0.2, coat=1.0)
    M["iris_blue"] = mat("iris_blue", (0.05, 0.22, 0.45), rough=0.2, coat=1.0)
    M["pupil"] = mat("pupil", (0.01, 0.01, 0.012), rough=0.1, coat=1.0)
    M["catch"] = mat("catch", (1, 1, 1), emit=(1, 1, 1), emit_strength=6.0)
    M["mouth"] = mat("mouth", (0.07, 0.01, 0.015), rough=0.4)
    M["tongue"] = mat("tongue", (0.9, 0.3, 0.32), rough=0.5)
    M["terracotta"] = mat("terracotta", (0.72, 0.33, 0.16), rough=0.8)
    add_noise_bump(M["terracotta"], scale=7, strength=0.07,
                   color_var=((0.66, 0.26, 0.11), (0.84, 0.4, 0.2)))
    M["terracotta_dark"] = mat("terracotta_dark", (0.42, 0.17, 0.08), rough=0.85)
    M["glass"] = mat("glass", (0.92, 0.97, 1.0), rough=0.03, transmission=1.0, ior=1.45, alpha=0.35)
    M["salt"] = mat("salt", (0.96, 0.96, 0.95), rough=0.55)
    add_noise_bump(M["salt"], scale=260, strength=0.6)
    M["chrome"] = mat("chrome", (0.9, 0.9, 0.92), rough=0.12, metal=1.0)
    M["hole"] = mat("hole", (0.02, 0.02, 0.02), rough=0.6)
    M["flame_core"] = mat("flame_core", (1, 0.9, 0.5), emit=(1.0, 0.82, 0.38), emit_strength=7.0)
    M["flame_outer"] = flame_mat("flame_outer", (1.0, 0.2, 0.0), 2.6, 0.3)
    M["cheek"] = mat("cheek", (0.95, 0.35, 0.3), rough=0.6)


def eye(name, parent, loc, r=0.1, iris="iris_brown", look=(0.0, 0.0), lid=0.0, lid_mat=None, lid_tilt=0.0):
    """Cartoon eye facing -Y. look=(x,z) shifts the iris; lid closes the upper lid (0..1)."""
    root = empty(name, loc, parent)
    sphere(name + "_white", r, (0, 0, 0), (1, 0.8, 1), M["eye_white"], parent=root)
    ix, iz = look[0] * r * 0.35, look[1] * r * 0.35
    sphere(name + "_iris", r * 0.56, (ix, -r * 0.62, iz), (1, 0.35, 1), M[iris], parent=root)
    sphere(name + "_pupil", r * 0.32, (ix, -r * 0.78, iz), (1, 0.3, 1), M["pupil"], parent=root)
    sphere(name + "_catch", r * 0.12, (ix + r * 0.16, -r * 0.86, iz + r * 0.18), (1, 0.5, 1), M["catch"], parent=root)
    if lid > 0 and lid_mat is not None:
        # upper lid: a hemisphere shell rotated down over the eye
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r * 1.06)
        o = bpy.context.active_object
        o.name = name + "_lid"
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.0001], context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
        o.data.materials.append(lid_mat)
        smooth(o)
        o.scale = (1, 0.84, 1)
        o.rotation_euler = (math.radians(-90 + 180 * (1 - lid) * 0.5), lid_tilt, 0)
        link(o, root)
    return root


def mouth_curve(name, parent, pts, bevel=0.012, m=None):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = bevel
    cu.bevel_resolution = 4
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m or M["mouth"])
    return link(o, parent)


def open_mouth(name, parent, loc, w=0.12, h=0.08, depth=0.04):
    """A 'D'-shaped open smile: flat top, round bottom, tongue inside."""
    root = empty(name, loc, parent)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1)
    o = bpy.context.active_object
    o.name = name + "_cav"
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.0001], context="VERTS")
    bm.to_mesh(o.data)
    bm.free()
    o.data.materials.append(M["mouth"])
    smooth(o)
    o.scale = (w, depth, h)
    link(o, root)
    sphere(name + "_tongue", 1, (0, -depth * 0.55, -h * 0.62), (w * 0.55, depth * 0.5, h * 0.3), M["tongue"], parent=root)
    teeth = M.get("teeth") or mat("teeth", (0.97, 0.97, 0.95), rough=0.3)
    M["teeth"] = teeth
    box(name + "_teeth", (w * 1.3, depth * 0.4, h * 0.16), (0, -depth * 0.62, -h * 0.08), m=teeth, parent=root)
    return root


def flame(name, parent, loc, size=0.16):
    root = empty(name, loc, parent)
    for nm, sc, mm in ((name + "_outer", 1.0, M["flame_outer"]), (name + "_core", 0.55, M["flame_core"])):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=size * sc)
        o = bpy.context.active_object
        o.name = nm
        for v in o.data.vertices:
            z = v.co.z / (size * sc)
            if z > 0:
                v.co.z *= 1 + 1.9 * z
                taper = 1 - 0.85 * z ** 1.3
                v.co.x *= taper
                v.co.y *= taper
        o.data.materials.append(mm)
        smooth(o)
        o.location = (0, 0, size * (0.05 if sc < 1 else 0))
        link(o, root)
    point_light(name + "_light", (0, 0, size * 1.2), (1.0, 0.62, 0.3), 60, radius=0.04, parent=root)
    return root


# ---------------------------------------------------------------- characters
def build_lumi(loc=(0, 0, 0), look=(0.0, 0.0), mood="smile", flame_size=0.15):
    """Lumi: a small Galilean clay oil lamp. Faces -Y. Height about 0.75 incl. flame."""
    root = empty("Lumi", loc)
    body = sphere("Lumi_body", 0.5, (0, 0, 0.3), (1.0, 0.92, 0.62), M["terracotta"], parent=root)
    sphere("Lumi_fill", 0.07, (0, 0.02, 0.6), (1, 1, 0.25), M["terracotta_dark"], parent=root)
    sp = cyl("Lumi_spout", 0.13, 0.42, (0.55, 0, 0.36), (0, math.radians(72), 0), M["terracotta"], parent=root, r2=0.1)
    torus("Lumi_nozzle", 0.095, 0.035, (0.75, 0, 0.42), (0, math.radians(72), 0), M["terracotta"], parent=root)
    torus("Lumi_handle", 0.13, 0.045, (-0.53, 0, 0.42), (math.radians(90), 0, 0), M["terracotta"], parent=root)
    flame("Lumi_flame", root, (0.8, 0, 0.5), size=flame_size)
    lidm = M["terracotta"] if mood in ("sleepy", "sad") else None
    lid = 0.45 if mood == "sleepy" else (0.3 if mood == "sad" else 0)
    for side, x in (("L", -0.15), ("R", 0.13)):
        eye("Lumi_eye" + side, root, (x, -0.42, 0.42), r=0.11, iris="iris_brown", look=look, lid=lid, lid_mat=lidm)
    sphere("Lumi_cheekL", 0.05, (-0.29, -0.4, 0.29), (1, 0.4, 0.6), M["cheek"], parent=root)
    sphere("Lumi_cheekR", 0.05, (0.27, -0.4, 0.29), (1, 0.4, 0.6), M["cheek"], parent=root)
    if mood == "sing":
        open_mouth("Lumi_mouth", root, (-0.01, -0.455, 0.28), w=0.065, h=0.06, depth=0.03)
    else:
        curve = 0.03 if mood != "sad" else -0.02
        mouth_curve("Lumi_mouth", root, [(-0.07, -0.465, 0.27), (-0.01, -0.475, 0.27 - curve), (0.05, -0.465, 0.27)], bevel=0.009)
    return root


def build_pinch(loc=(0, 0, 0), look=(0.0, 0.0), mood="grin", cap_tilt=12, brows="normal"):
    """Pinch: a glass salt shaker with a dented chrome cap. Faces -Y. Height about 1.25."""
    root = empty("Pinch", loc)
    glass = cyl("Pinch_glass", 0.31, 0.9, (0, 0, 0.45), m=M["glass"], verts=64, parent=root, r2=0.28)
    md = glass.modifiers.new("bev", "BEVEL")
    md.width = 0.06
    md.segments = 6
    salt = cyl("Pinch_salt", 0.285, 0.56, (0, 0, 0.3), m=M["salt"], verts=64, parent=root, r2=0.268)
    md = salt.modifiers.new("bev", "BEVEL")
    md.width = 0.03
    md.segments = 3
    sphere("Pinch_salt_top", 0.268, (0, 0, 0.58), (1, 1, 0.16), M["salt"], parent=root)
    cap = empty("Pinch_cap", (0, 0, 0.9), root)
    cap.rotation_euler = (0, math.radians(cap_tilt), 0)
    cyl("Pinch_band", 0.29, 0.12, (0, 0, 0.03), m=M["chrome"], parent=cap)
    for i in range(5):
        torus(f"Pinch_thread{i}", 0.291, 0.005, (0, 0, -0.02 + i * 0.022), m=M["chrome"], parent=cap)
    dome = sphere("Pinch_dome", 0.29, (0, 0, 0.085), (1, 1, 0.5), M["chrome"], parent=cap)
    for i, (hx, hy) in enumerate([(0, 0), (0.09, 0), (-0.09, 0), (0.045, 0.08), (-0.045, 0.08), (0.045, -0.08), (-0.045, -0.08)]):
        o = cyl(f"Pinch_hole{i}", 0.017, 0.01, (hx, hy, 0.23), m=M["hole"], verts=16, parent=cap)
    for side, x in (("L", -0.12), ("R", 0.12)):
        eye("Pinch_eye" + side, root, (x, -0.305, 0.665), r=0.1, iris="iris_blue", look=look)
    # eyebrows: little chrome-grey arches
    brow = mat("brow", (0.25, 0.27, 0.3), rough=0.4)
    for side, x, tilt in (("L", -0.12, 0.25), ("R", 0.12, -0.25)):
        if brows == "worried":  # inner ends lifted
            inner = 0.835
            pts = [(x - 0.07, -0.318, 0.78), (x, -0.33, 0.808), (x + 0.07, -0.318, inner)] if side == "L" else \
                  [(x - 0.07, -0.318, inner), (x, -0.33, 0.808), (x + 0.07, -0.318, 0.78)]
        elif brows == "determined":  # inner ends lowered
            pts = [(x - 0.07, -0.318, 0.81), (x, -0.33, 0.805), (x + 0.07, -0.318, 0.765)] if side == "L" else \
                  [(x - 0.07, -0.318, 0.765), (x, -0.33, 0.805), (x + 0.07, -0.318, 0.81)]
        else:
            pts = [(x - 0.07, -0.318, 0.785 + tilt * 0.04), (x, -0.33, 0.815), (x + 0.07, -0.318, 0.785 - tilt * 0.04)]
        mouth_curve("Pinch_brow" + side, root, pts, bevel=0.013, m=brow)
    if mood in ("sing", "shout"):
        open_mouth("Pinch_mouth", root, (0, -0.3, 0.53), w=0.11 if mood == "sing" else 0.13, h=0.09 if mood == "sing" else 0.11)
    elif mood == "gasp":  # a round "O" of shock
        m_root = empty("Pinch_mouth", (0, -0.29, 0.5), root)
        sphere("Pinch_mouth_cav", 1, (0, 0, 0), (0.05, 0.03, 0.068), M["mouth"], parent=m_root)
        sphere("Pinch_mouth_tongue", 1, (0, -0.012, -0.04), (0.03, 0.018, 0.018), M["tongue"], parent=m_root)
    elif mood == "worried":
        mouth_curve("Pinch_mouth", root, [(-0.075, -0.305, 0.49), (0, -0.312, 0.515), (0.075, -0.305, 0.495)], bevel=0.012)
    else:
        mouth_curve("Pinch_mouth", root, [(-0.11, -0.3, 0.52), (0, -0.315, 0.46), (0.11, -0.3, 0.53)], bevel=0.012)
    return root


def build_beacon(loc=(0, 0, 0), scale=1.0, look=(0.0, 0.05), beam_angle=200):
    """Captain Beacon: the lighthouse. Faces -Y. Height about 20 * scale."""
    root = empty("Beacon", loc)
    root.scale = (scale,) * 3
    stripes = bpy.data.materials.new("beacon_stripes")
    stripes.use_nodes = True
    nt = stripes.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.65
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mth = nt.nodes.new("ShaderNodeMath")
    mth.operation = "PINGPONG"
    mth.inputs[1].default_value = 1.0
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = 0.42
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].color = (0.93, 0.91, 0.86, 1)
    ramp.color_ramp.elements[1].position = 0.5
    ramp.color_ramp.elements[1].color = (0.72, 0.08, 0.07, 1)
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], mul.inputs[0])
    nt.links.new(mul.outputs[0], mth.inputs[0])
    nt.links.new(mth.outputs[0], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    tower = cyl("Beacon_tower", 2.4, 14, (0, 0, 7), m=stripes, verts=64, parent=root, r2=1.6)
    dark = mat("beacon_dark", (0.06, 0.07, 0.09), rough=0.5, metal=0.6)
    red = mat("beacon_red", (0.62, 0.06, 0.05), rough=0.45)
    cyl("Beacon_gallery", 2.3, 0.35, (0, 0, 14.15), m=dark, parent=root)
    torus("Beacon_rail", 2.2, 0.06, (0, 0, 15.0), m=dark, parent=root)
    for i in range(24):
        a = i / 24 * math.tau
        cyl(f"Beacon_post{i}", 0.04, 0.85, (2.2 * math.cos(a), 2.2 * math.sin(a), 14.6), m=dark, verts=8, parent=root)
    lamp_glass = mat("beacon_lamp", (1, 0.85, 0.55), emit=(1.0, 0.8, 0.45), emit_strength=5)
    cyl("Beacon_lantern", 1.25, 2.2, (0, 0, 15.45), m=lamp_glass, verts=32, parent=root)
    for i in range(8):
        a = i / 8 * math.tau
        cyl(f"Beacon_mullion{i}", 0.05, 2.2, (1.27 * math.cos(a), 1.27 * math.sin(a), 15.45), m=dark, verts=8, parent=root)
    cyl("Beacon_roof", 1.55, 1.4, (0, 0, 17.25), m=red, parent=root, r2=0.15)
    sphere("Beacon_ball", 0.3, (0, 0, 18.1), m=red, parent=root)
    point_light("Beacon_lamplight", (0, 0, 16.2), (1.0, 0.8, 0.5), 3500, radius=0.8, shadow=False, parent=root)
    beam_m = flame_mat("beam", (1.0, 0.85, 0.55), 0.9, 0.85)
    pivot = empty("Beacon_pivot", (0, 0, 15.6), root)
    pivot.rotation_euler = (0, 0, math.radians(beam_angle))
    beam = cyl("Beacon_beam", 0.6, 70, (35, 0, 0), (0, math.radians(90), 0), m=beam_m, verts=32, parent=pivot, r2=9.0)
    # face: big round window-eyes and a bushy white "mustache" ledge
    for side, x in (("L", -0.75), ("R", 0.75)):
        eye("Beacon_eye" + side, root, (x * 1.12, -1.68, 11.7), r=0.74, iris="iris_brown", look=look)
    stache = mat("stache", (0.95, 0.95, 0.92), rough=0.7)
    for side, sx in (("L", -1), ("R", 1)):
        sphere("Beacon_stache" + side, 1, (sx * 0.62, -1.86, 10.4), (0.9, 0.4, 0.34), stache, parent=root).rotation_euler = (0, sx * math.radians(20), 0)
        sphere("Beacon_brow" + side, 1, (sx * 0.86, -1.86, 12.98), (0.55, 0.22, 0.14), stache, parent=root).rotation_euler = (0, sx * math.radians(14), 0)
    sphere("Beacon_nose", 0.32, (0, -1.98, 10.95), (1, 0.8, 1), red, parent=root)
    door = mat("door", (0.25, 0.12, 0.06), rough=0.7)
    box("Beacon_door", (1.0, 0.3, 1.8), (0, -2.35, 0.9), m=door, parent=root)
    return root


# ---------------------------------------------------------------- environment
def build_world(horizon=(1.0, 0.62, 0.35), mid=(0.3, 0.13, 0.36), top=(0.01, 0.025, 0.1), stars=True, haze=0.0007):
    w = bpy.data.worlds.new("Sky") if not bpy.context.scene.world else bpy.context.scene.world
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position = 0.0
    els[0].color = (*horizon, 1)
    els[1].position = 0.42
    els[1].color = (*top, 1)
    e = els.new(0.1)
    e.color = (*mid, 1)
    e2 = els.new(0.03)
    e2.color = (1.0, 0.36, 0.2, 1)
    clampz = nt.nodes.new("ShaderNodeMath")
    clampz.operation = "MAXIMUM"
    clampz.inputs[1].default_value = 0.0
    nt.links.new(sep.outputs["Z"], clampz.inputs[0])
    nt.links.new(clampz.outputs[0], ramp.inputs["Fac"])
    col = ramp.outputs["Color"]
    if stars:
        vor = nt.nodes.new("ShaderNodeTexVoronoi")
        vor.inputs["Scale"].default_value = 300
        nt.links.new(tc.outputs["Generated"], vor.inputs["Vector"])
        lt = nt.nodes.new("ShaderNodeMath")
        lt.operation = "LESS_THAN"
        lt.inputs[1].default_value = 0.05
        nt.links.new(vor.outputs["Distance"], lt.inputs[0])
        gt = nt.nodes.new("ShaderNodeMath")
        gt.operation = "GREATER_THAN"
        gt.inputs[1].default_value = 0.12
        nt.links.new(sep.outputs["Z"], gt.inputs[0])
        both = nt.nodes.new("ShaderNodeMath")
        both.operation = "MULTIPLY"
        nt.links.new(lt.outputs[0], both.inputs[0])
        nt.links.new(gt.outputs[0], both.inputs[1])
        mixs = nt.nodes.new("ShaderNodeMix")
        mixs.data_type = "RGBA"
        nt.links.new(both.outputs[0], mixs.inputs["Factor"])
        nt.links.new(col, mixs.inputs["A"])
        mixs.inputs["B"].default_value = (2.5, 2.4, 2.0, 1)
        col = mixs.outputs["Result"]
    nt.links.new(col, bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    if haze > 0:
        vol = nt.nodes.new("ShaderNodeVolumePrincipled")
        vol.inputs["Density"].default_value = haze
        vol.inputs["Color"].default_value = (0.8, 0.75, 0.9, 1)
        nt.links.new(vol.outputs[0], out.inputs["Volume"])
    return w


SEA_Z = -0.45  # wave crests reach ~0.35: keep them below the dock deck (top at 0.06)


def place_sea(sea, repeat):
    """The ocean modifier tiles from its origin; centre the tiles on the bay."""
    md = sea.modifiers["ocean"]
    md.repeat_x = md.repeat_y = repeat
    span = md.spatial_size * repeat
    sea.location = (-span / 2 + md.spatial_size / 2, -60 + md.spatial_size / 2, SEA_Z)


def build_sea(size=400):
    bpy.ops.mesh.primitive_plane_add(size=10, location=(0, 0, 0))
    sea = bpy.context.active_object
    sea.name = "Sea"
    md = sea.modifiers.new("ocean", "OCEAN")
    md.resolution = 9
    md.spatial_size = 60
    md.wave_scale = 0.35
    md.choppiness = 0.8
    md.size = 1.0
    md.repeat_x = 5
    md.repeat_y = 5
    m = mat("sea", (0.02, 0.06, 0.12), rough=0.06, coat=0.3)
    sea.data.materials.append(m)
    smooth(sea)
    place_sea(sea, 5)
    return sea


def build_dock():
    wood = mat("wood", (0.36, 0.2, 0.1), rough=0.8)
    add_noise_bump(wood, scale=6, strength=0.3, color_var=((0.28, 0.15, 0.07), (0.45, 0.27, 0.14)))
    for i in range(12):
        x = -3.2 + i * 0.56
        box(f"Plank{i}", (0.52, 5.5, 0.12), (x, 1.2, 0.0 + R.uniform(-0.01, 0.01)), (0, 0, R.uniform(-0.01, 0.01)), wood, bevel=0.02)
    for x in (-3.4, 3.4):
        for y in (-1.3, 3.5):
            cyl(f"Post{x}{y}", 0.16, 2.4, (x, y, -0.6), m=wood, verts=16)
    rope = mat("rope", (0.75, 0.62, 0.42), rough=0.9)
    for k in range(4):
        torus(f"Rope{k}", 0.28 - k * 0.04, 0.035, (-2.4, 0.4, 0.09 + k * 0.05), m=rope)
    crate = mat("crate", (0.48, 0.3, 0.15), rough=0.85)
    box("Crate", (0.7, 0.7, 0.6), (3.1, 2.4, 0.36), (0, 0, 0.3), crate, bevel=0.03)
    box("Crate2", (0.5, 0.5, 0.42), (2.9, 2.2, 0.87), (0, 0, -0.2), crate, bevel=0.03)
    # lantern post
    iron = mat("iron", (0.05, 0.05, 0.06), rough=0.4, metal=0.8)
    cyl("LampPost", 0.05, 2.4, (3.2, 2.8, 1.2), m=iron, verts=12)
    warm = mat("lantern_glow", (1, 0.8, 0.5), emit=(1.0, 0.7, 0.35), emit_strength=20)
    sphere("LampGlobe", 0.16, (3.2, 2.8, 2.5), m=warm)
    point_light("LampPostLight", (3.2, 2.7, 2.5), (1.0, 0.7, 0.4), 120, radius=0.1)


def build_village(center=(-26, 70, 0)):
    hill = mat("hill", (0.05, 0.09, 0.08), rough=0.9)
    sphere("Hill", 1, (center[0], center[1], -6), (30, 22, 16), hill)
    sphere("Hill2", 1, (center[0] + 40, center[1] + 30, -8), (40, 25, 15), hill)
    walls = [mat(f"wall{i}", c, rough=0.8) for i, c in enumerate(((0.85, 0.45, 0.38), (0.3, 0.55, 0.6), (0.9, 0.72, 0.38), (0.88, 0.86, 0.8), (0.45, 0.5, 0.75)))]
    roof = mat("roof", (0.3, 0.08, 0.06), rough=0.7)
    win = mat("window", (1, 0.8, 0.5), emit=(1.0, 0.72, 0.38), emit_strength=12)
    for i in range(34):
        a = R.uniform(-1.2, 1.2)
        rr = R.uniform(4, 26)
        x = center[0] + rr * math.sin(a)
        y = center[1] - 14 + R.uniform(-6, 10)
        dx, dy = (x - center[0]) / 30.0, (y - center[1]) / 22.0
        z = max(0.4, -6 + 16 * math.sqrt(max(0.0, 1 - dx * dx - dy * dy)) - 0.25)
        s = R.uniform(1.2, 2.0)
        h = box(f"House{i}", (s, s * 0.9, s * 0.8), (x, y, z), (0, 0, R.uniform(-0.3, 0.3)), R.choice(walls))
        r = cyl(f"Roof{i}", s * 0.78, s * 0.6, (x, y, z + s * 0.68), (0, 0, h.rotation_euler.z + math.pi / 4), roof, verts=4, r2=0.0)
        for k in range(R.randint(1, 3)):
            box(f"Win{i}_{k}", (0.22 * s, 0.02, 0.3 * s), (x + (k - 1) * 0.35 * s, y - s * 0.46, z + 0.05), (0, 0, h.rotation_euler.z), win)


def build_boats():
    hull = mat("hull", (0.12, 0.25, 0.35), rough=0.6)
    hull2 = mat("hull2", (0.55, 0.15, 0.1), rough=0.6)
    warm = mat("boat_lamp", (1, 0.8, 0.5), emit=(1.0, 0.72, 0.35), emit_strength=25)
    mast = mat("mast", (0.3, 0.2, 0.12), rough=0.7)
    cabin_m = mat("cabin", (0.85, 0.82, 0.72), rough=0.7)
    for i, (x, y, rot, hm) in enumerate(((9, 34, 0.4, hull), (-6, 48, -0.3, hull2), (16, 58, 0.1, hull))):
        boat = empty(f"Boat{i}", (x, y, SEA_Z + 0.35))
        boat.rotation_euler = (0, 0, rot)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1)
        o = bpy.context.active_object
        o.name = f"Hull{i}"
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.0001], context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
        o.data.materials.append(hm)
        smooth(o)
        o.scale = (2.4, 0.9, 0.8)
        md = o.modifiers.new("solid", "SOLIDIFY")
        md.thickness = 0.08
        link(o, boat)
        box(f"Cabin{i}", (0.9, 0.7, 0.6), (-0.5, 0, 0.3), m=cabin_m, bevel=0.05, parent=boat)
        cyl(f"Mast{i}", 0.06, 3.6, (0.5, 0, 1.8), m=mast, verts=8, parent=boat)
        sphere(f"BoatLamp{i}", 0.16, (0.5, 0, 3.0), m=warm, parent=boat)
        point_light(f"BoatLight{i}", (0.5, -0.2, 3.0), (1.0, 0.7, 0.4), 900, radius=0.2, shadow=False, parent=boat)


def build_rocks(center, n=9, spread=6.0, size=3.0):
    rock = mat("rock", (0.12, 0.12, 0.14), rough=0.9)
    add_noise_bump(rock, scale=3, strength=0.6)
    for i in range(n):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=R.uniform(0.6, 1.0) * size,
                                              location=(center[0] + R.uniform(-spread, spread), center[1] + R.uniform(-spread, spread), center[2] + R.uniform(-1.5, 0.5)))
        o = bpy.context.active_object
        o.name = f"Rock{i}"
        o.scale = (R.uniform(0.8, 1.4), R.uniform(0.8, 1.3), R.uniform(0.5, 0.9))
        o.data.materials.append(rock)
        md = o.modifiers.new("disp", "DISPLACE")
        tex = bpy.data.textures.new(f"rocktex{i}", "CLOUDS")
        tex.noise_scale = 1.2
        md.texture = tex
        md.strength = 0.8


def render_settings(w=1920, h=1080, samples=64, bloom=True):
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE"
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    e = s.eevee
    e.taa_render_samples = samples
    e.use_bloom = bloom
    e.bloom_threshold = 0.9
    e.bloom_intensity = 0.14
    e.bloom_radius = 5.5
    e.use_ssr = True
    e.use_ssr_refraction = True
    e.use_ssr_halfres = False
    e.use_gtao = True
    e.gtao_distance = 0.6
    e.use_soft_shadows = True
    e.shadow_cube_size = "1024"
    e.shadow_cascade_size = "2048"
    e.use_volumetric_lights = True
    e.volumetric_start = 0.5
    e.volumetric_end = 140
    e.volumetric_tile_size = "8"
    e.volumetric_samples = 48
    s.view_settings.view_transform = "Standard"
    s.view_settings.look = "None"
    s.view_settings.exposure = -0.3
    s.render.film_transparent = False


def camera(loc, target, lens=40, fstop=None, focus=None):
    cd = bpy.data.cameras.new("Cam")
    cd.lens = lens
    o = bpy.data.objects.new("Cam", cd)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.focus_distance = focus or d.length
    bpy.context.scene.camera = o
    return o


def moon_and_sun(sun_dir=(-0.6, 0.8, 0.12)):
    sd = bpy.data.lights.new("Sun", "SUN")
    sd.color = (1.0, 0.62, 0.42)
    sd.energy = 2.2
    sd.angle = math.radians(3)
    o = bpy.data.objects.new("Sun", sd)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (Vector(sun_dir) * -1).to_track_quat("-Z", "Y").to_euler()
    fd = bpy.data.lights.new("Fill", "SUN")
    fd.color = (0.45, 0.55, 1.0)
    fd.energy = 0.7
    fd.use_shadow = False
    f = bpy.data.objects.new("Fill", fd)
    bpy.context.scene.collection.objects.link(f)
    f.rotation_euler = (math.radians(50), 0, math.radians(200))
    # rim light behind the characters
    rd = bpy.data.lights.new("Rim", "AREA")
    rd.color = (1.0, 0.7, 0.5)
    rd.energy = 260
    rd.size = 3
    r = bpy.data.objects.new("Rim", rd)
    bpy.context.scene.collection.objects.link(r)
    r.location = (1.5, 3.5, 2.5)
    r.rotation_euler = (Vector((0, 0, 0.6)) - r.location).to_track_quat("-Z", "Y").to_euler()
    # warm key from front-left, like a dock lantern just out of frame
    kd = bpy.data.lights.new("Key", "AREA")
    kd.color = (1.0, 0.78, 0.55)
    kd.energy = 140
    kd.size = 2.5
    k = bpy.data.objects.new("Key", kd)
    bpy.context.scene.collection.objects.link(k)
    k.location = (-2.5, -3.0, 2.6)
    k.rotation_euler = (Vector((0, 0, 0.6)) - k.location).to_track_quat("-Z", "Y").to_euler()


def build(shot="hero"):
    clear()
    materials()
    build_world()
    build_sea()
    build_village()
    build_boats()
    build_rocks((-14, 62, 0), n=10, spread=5, size=2.6)
    build_beacon((-14, 62, 1.0), scale=1.0)
    build_dock()
    moon_and_sun()
