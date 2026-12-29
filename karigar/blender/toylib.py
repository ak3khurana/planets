"""Channapatna toy-world modelling kit for Blender (bpy).

Everything is lathe-turned: a profile (radius along an axis) is revolved into a
smooth mesh, then painted in lathe bands like real Channapatna lacquerware.
"""
import bpy, bmesh, math
from mathutils import Vector, Matrix

# ----------------------------------------------------------------- scene ----
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 4
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Punchy'
    except Exception:
        pass
    sc.render.threads_mode = 'AUTO'
    return sc


def hexcol(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    # sRGB -> linear
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)


# -------------------------------------------------------------- materials ----
_mats = {}

def lacquer(name, color, rough=0.18, coat=1.0, coat_rough=0.04):
    """Glossy lac finish (Channapatna toys are coated in shellac-lac)."""
    key = ('lac', name)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexcol(color) if isinstance(color, str) else color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = coat_rough
    b.inputs['Specular IOR Level'].default_value = 0.5
    _mats[key] = m
    return m


def banded(name, bands, axis_len, rough=0.2, coat=1.0, wood_gaps=True):
    """Lathe bands: list of (t0, t1, color) in normalised axis coords (0..1).
    Uses the object's generated texture coordinate along local Z."""
    key = ('band', name)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.05
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    els = ramp.color_ramp.elements
    # first element
    els[0].position = 0.0
    els[0].color = hexcol(bands[0][2])
    els[1].position = bands[1][0] if len(bands) > 1 else 0.999
    els[1].color = hexcol(bands[1][2]) if len(bands) > 1 else hexcol(bands[0][2])
    for (t0, t1, c) in bands[2:]:
        e = els.new(t0)
        e.color = hexcol(c)
    nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    _mats[key] = m
    return m


def wood(name='wood', color='#e2b77c', grain='#b98547', scale=3.0):
    key = ('wood', name)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.45
    b.inputs['Coat Weight'].default_value = 0.3
    b.inputs['Coat Roughness'].default_value = 0.15
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale, scale, scale * 0.15)
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.wave_type = 'RINGS'
    wv.inputs['Scale'].default_value = 2.0
    wv.inputs['Distortion'].default_value = 6.0
    wv.inputs['Detail'].default_value = 3.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = hexcol(grain)
    ramp.color_ramp.elements[1].color = hexcol(color)
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[1].position = 0.75
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    nt.links.new(wv.outputs['Color'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    _mats[key] = m
    return m


def emission(name, color, strength=4.0):
    key = ('emit', name)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = hexcol(color)
    b.inputs['Emission Strength'].default_value = strength
    b.inputs['Base Color'].default_value = hexcol(color)
    _mats[key] = m
    return m


def plastic(name, color, rough=0.25, metallic=0.0):
    key = ('pl', name)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexcol(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metallic
    _mats[key] = m
    return m


# ------------------------------------------------------------ geometry -----
def lathe(name, profile, segs=64, mat=None, axis='Z', loc=(0, 0, 0), rot=(0, 0, 0), smooth=True,
          cap=True):
    """profile: list of (z, r) points from bottom to top. Revolved about Z."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for (z, r) in profile:
        ring = []
        if r <= 1e-5:
            ring = [bm.verts.new((0, 0, z))]
        else:
            for k in range(segs):
                a = 2 * math.pi * k / segs
                ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        A, B = rings[i], rings[i + 1]
        if len(A) == 1 and len(B) == 1:
            continue
        if len(A) == 1:
            for k in range(segs):
                bm.faces.new((A[0], B[k], B[(k + 1) % segs]))
        elif len(B) == 1:
            for k in range(segs):
                bm.faces.new((A[k], B[0], A[(k + 1) % segs]))
        else:
            for k in range(segs):
                bm.faces.new((A[k], A[(k + 1) % segs], B[(k + 1) % segs], B[k]))
    if cap:
        if len(rings[0]) > 1:
            bm.faces.new(list(reversed(rings[0])))
        if len(rings[-1]) > 1:
            bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if mat:
        me.materials.append(mat)
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def smooth_profile(pts, n=8):
    """Catmull-Rom resample of (z, r) control points for a turned-wood curve."""
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for s in range(n):
            t = s / n
            t2, t3 = t * t, t * t * t
            z = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            r = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((z, max(0.0, r)))
    out.append(pts[-1])
    return out


def ellipsoid_profile(length, radius, n=24, power=1.0):
    pts = []
    for i in range(n + 1):
        a = math.pi * i / n
        z = -math.cos(a) * length / 2
        r = (math.sin(a) ** power) * radius
        pts.append((z, r))
    return pts


def sphere(name, r, mat, loc=(0, 0, 0), scale=(1, 1, 1), segs=48):
    ob = lathe(name, ellipsoid_profile(2 * r, r, n=segs // 2), segs=segs, mat=mat, loc=loc, cap=False)
    ob.scale = scale
    return ob


def cyl(name, r, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.15, segs=48):
    b = min(bevel * r, h * 0.3)
    prof = [(-h / 2, 0), (-h / 2, r - b), (-h / 2 + b * 0.3, r - b * 0.3), (-h / 2 + b, r),
            (h / 2 - b, r), (h / 2 - b * 0.3, r - b * 0.3), (h / 2, r - b), (h / 2, 0)]
    return lathe(name, prof, segs=segs, mat=mat, loc=loc, rot=rot, cap=False)


def parent(child, par):
    child.parent = par
    child.matrix_parent_inverse = par.matrix_world.inverted()


def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = loc
    return e


# ---------------------------------------------------------------- lights ----
def studio(key=(4, -4, 6), key_power=1400, fill_power=350, rim_power=900, warm=True, world=0.35):
    """Soft three-point studio light used for every character sprite."""
    def area(name, loc, power, size, color):
        L = bpy.data.lights.new(name, 'AREA')
        L.energy = power
        L.size = size
        L.color = color
        o = bpy.data.objects.new(name, L)
        bpy.context.collection.objects.link(o)
        o.location = loc
        d = Vector((0, 0, 0.8)) - Vector(loc)
        o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        return o
    area('key', key, key_power, 4.0, (1.0, 0.93, 0.82) if warm else (1, 1, 1))
    area('fill', (-5, -3, 2.5), fill_power, 6.0, (0.82, 0.9, 1.0))
    area('rim', (-1.5, 5, 4.5), rim_power, 3.0, (1.0, 0.95, 0.9))
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.75, 0.8, 0.9, 1)
    bg.inputs['Strength'].default_value = world
    bpy.context.scene.world = w


def camera(loc, target, lens=50, ortho=None):
    c = bpy.data.cameras.new('cam')
    c.lens = lens
    if ortho:
        c.type = 'ORTHO'
        c.ortho_scale = ortho
    o = bpy.data.objects.new('cam', c)
    bpy.context.collection.objects.link(o)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o


def project(pt, cam=None):
    """World point -> pixel coords (x right, y down) in the render."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    cam = cam or sc.camera
    co = world_to_camera_view(sc, cam, Vector(pt))
    W = sc.render.resolution_x * sc.render.resolution_percentage / 100
    H = sc.render.resolution_y * sc.render.resolution_percentage / 100
    return (co.x * W, (1 - co.y) * H)


def render(path, w, h, samples=None):
    sc = bpy.context.scene
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    if samples:
        sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def hide_all_but(objs):
    keep = set(o.name for o in objs)
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE'):
            vis = o.name in keep
            o.hide_render = not vis


def radial_bands(name, bands, R, dots=None, rough=0.2):
    """Concentric painted rings on a wheel face (object coords, axis = local Z).
    bands: list of (r0_frac, color) ascending; dots: (n, r_frac, size_frac, color)."""
    key = ('rad', name)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = 1.0
    b.inputs['Coat Roughness'].default_value = 0.05
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    comb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(sep.outputs['X'], comb.inputs['X'])
    nt.links.new(sep.outputs['Y'], comb.inputs['Y'])
    ln = nt.nodes.new('ShaderNodeVectorMath')
    ln.operation = 'LENGTH'
    nt.links.new(comb.outputs[0], ln.inputs[0])
    dv = nt.nodes.new('ShaderNodeMath')
    dv.operation = 'DIVIDE'
    dv.inputs[1].default_value = R
    nt.links.new(ln.outputs['Value'], dv.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    els = ramp.color_ramp.elements
    els[0].position = 0.0
    els[0].color = hexcol(bands[0][1])
    els[1].position = bands[1][0]
    els[1].color = hexcol(bands[1][1])
    for (r0, c) in bands[2:]:
        e = els.new(r0)
        e.color = hexcol(c)
    nt.links.new(dv.outputs['Value'], ramp.inputs['Fac'])
    out = ramp.outputs['Color']
    if dots:
        n, rf, sf, dc = dots
        # angle-dependent dots: use polar coords via a Gradient 'RADIAL' texture
        grad = nt.nodes.new('ShaderNodeTexGradient')
        grad.gradient_type = 'RADIAL'
        nt.links.new(tc.outputs['Object'], grad.inputs['Vector'])
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = n
        nt.links.new(grad.outputs['Fac'], mul.inputs[0])
        fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
        nt.links.new(mul.outputs[0], fr.inputs[0])
        sub = nt.nodes.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = 0.5
        nt.links.new(fr.outputs[0], sub.inputs[0])
        # angular distance (in units of the radius) * circumference
        ang = nt.nodes.new('ShaderNodeMath'); ang.operation = 'MULTIPLY'
        ang.inputs[1].default_value = 2 * math.pi * rf / n
        nt.links.new(sub.outputs[0], ang.inputs[0])
        rd = nt.nodes.new('ShaderNodeMath'); rd.operation = 'SUBTRACT'; rd.inputs[1].default_value = rf
        nt.links.new(dv.outputs['Value'], rd.inputs[0])
        cmb2 = nt.nodes.new('ShaderNodeCombineXYZ')
        nt.links.new(ang.outputs[0], cmb2.inputs['X'])
        nt.links.new(rd.outputs[0], cmb2.inputs['Y'])
        l2 = nt.nodes.new('ShaderNodeVectorMath'); l2.operation = 'LENGTH'
        nt.links.new(cmb2.outputs[0], l2.inputs[0])
        lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = sf
        nt.links.new(l2.outputs['Value'], lt.inputs[0])
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        nt.links.new(lt.outputs[0], mix.inputs['Factor'])
        nt.links.new(out, mix.inputs[6])
        mix.inputs[7].default_value = hexcol(dc)
        out = mix.outputs[2]
    nt.links.new(out, b.inputs['Base Color'])
    _mats[key] = m
    return m


def board(name, size, mat, loc=(0, 0, 0), bevel=0.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    mod = ob.modifiers.new('bev', 'BEVEL')
    mod.width = bevel
    mod.segments = 5
    mod.limit_method = 'NONE'
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.data.materials.append(mat)
    return ob


def orient(ob, a, b, fit=True):
    """Place a Z-axis lathe object (profile z from 0..zmax) so it spans a -> b."""
    a, b = Vector(a), Vector(b)
    d = b - a
    zmax = max(v.co.z for v in ob.data.vertices) or 1.0
    ob.location = a
    ob.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    if fit:
        ob.scale = (1, 1, d.length / zmax)
    return d.length
