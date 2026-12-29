"""Shared Blender toolkit for Anand Bagiya: scene setup, materials, procedural shapes.
Run inside Blender (blender -b --python <script>), imported by the character/set scripts."""
import math
import bmesh
import bpy
from mathutils import Vector, noise


# ---------------------------------------------------------------- scene
def reset(engine="CYCLES"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = engine
    sc.cycles.device = "CPU"
    sc.cycles.use_denoising = False  # this Blender build has no OpenImageDenoise
    if engine == "BLENDER_EEVEE":
        e = sc.eevee
        e.taa_render_samples = 64
        e.use_gtao = True
        e.gtao_distance = 0.6
        e.use_soft_shadows = True
        e.shadow_cube_size = "2048"
        e.shadow_cascade_size = "2048"
        e.use_ssr = True
        e.use_bloom = False
    sc.cycles.samples = 96
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.max_bounces = 6
    # vivid cartoon colour: Standard transform (AgX/Filmic desaturate brights)
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "8"
    return sc


def world(color=(0.75, 0.85, 1.0), strength=0.8):
    w = bpy.data.worlds.new("W")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength
    return w


def area_light(name, loc, target=(0, 0, 0.8), size=3.0, energy=600, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA")
    d.size = size
    d.energy = energy
    d.color = color
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    return o


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=50, ortho=None):
    c = bpy.data.cameras.new("Cam")
    c.lens = lens
    if ortho:
        c.type = "ORTHO"
        c.ortho_scale = ortho
    o = bpy.data.objects.new("Cam", c)
    bpy.context.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    bpy.context.scene.camera = o
    return o


def studio_lights(scale=1.0, warm=True):
    """Character key/fill/rim rig. Key from upper-left (matches the 2D face layer's highlights)."""
    k = (1.0, 0.95, 0.88) if warm else (1, 1, 1)
    area_light("Key", (-4 * scale, -5 * scale, 6 * scale), (0, 0, scale), size=4 * scale, energy=650 * scale * scale, color=k)
    area_light("Fill", (5 * scale, -4 * scale, 2.5 * scale), (0, 0, scale), size=6 * scale, energy=160 * scale * scale, color=(0.8, 0.88, 1.0))
    area_light("Rim", (2 * scale, 6 * scale, 5 * scale), (0, 0, scale), size=2.5 * scale, energy=900 * scale * scale, color=(1.0, 0.95, 0.85))


# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.4, sss=0.0, sss_radius=(1, 0.3, 0.2), coat=0.0, metal=0.0, sheen=0.0, spec=0.5, emission=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    def set_in(names, v):
        for n in names:
            if n in p.inputs:
                p.inputs[n].default_value = v
                return
    set_in(["Base Color"], (*color, 1))
    set_in(["Roughness"], rough)
    set_in(["Metallic"], metal)
    set_in(["Subsurface Weight", "Subsurface"], sss)
    set_in(["Subsurface Radius"], sss_radius)
    set_in(["Coat Weight", "Clearcoat"], coat)
    set_in(["Coat Roughness", "Clearcoat Roughness"], 0.08)
    set_in(["Sheen Weight", "Sheen"], sheen)
    set_in(["Specular IOR Level", "Specular"], spec)
    if emission:
        set_in(["Emission Color", "Emission"], (*emission[0], 1))
        set_in(["Emission Strength"], emission[1])
    return m


def mat_noise(name, c1, c2, scale=6.0, rough=0.45, sss=0.0, bump=0.15, coat=0.0, detail=4.0):
    """Two-tone procedural skin (speckles/blotches) with matching bump."""
    m = mat(name, c1, rough=rough, sss=sss, coat=coat)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = detail
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    if bump > 0:
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        nt.links.new(tex.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return m


def assign(obj, m):
    obj.data.materials.clear()
    obj.data.materials.append(m)
    return obj


# ---------------------------------------------------------------- geometry helpers
def smooth(obj, levels=2):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if levels:
        mod = obj.modifiers.new("Sub", "SUBSURF")
        mod.levels = levels
        mod.render_levels = levels
    return obj


def uv_sphere(name, r=1.0, loc=(0, 0, 0), seg=64, rings=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    return o


def ico(name, r=1.0, loc=(0, 0, 0), sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    return o


def cylinder(name, r=0.1, depth=1.0, loc=(0, 0, 0), verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.active_object
    o.name = name
    return o


def deform(obj, fn):
    """fn(Vector co) -> Vector co, applied to every vertex in object space."""
    me = obj.data
    for v in me.vertices:
        v.co = fn(v.co.copy())
    me.update()
    return obj


def apply_all(obj):
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def curve_tube(name, pts, radius=0.03, taper_end=True, res=12):
    cd = bpy.data.curves.new(name, "CURVE")
    cd.dimensions = "3D"
    cd.bevel_depth = radius
    cd.bevel_resolution = 6
    cd.resolution_u = res
    sp = cd.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
        sp.points[i].radius = 1.0 - (0.85 * i / (len(pts) - 1) if taper_end else 0)
    sp.use_endpoint_u = True
    sp.order_u = 4
    o = bpy.data.objects.new(name, cd)
    bpy.context.collection.objects.link(o)
    return o


def leaf(name, length=1.0, width=0.45, loc=(0, 0, 0), rot=(0, 0, 0), curl=0.25, m=None):
    """Simple cupped leaf: a subdivided plane bent along its length."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=16, y_subdivisions=8, size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    def f(co):
        u = co.x + 0.5          # 0..1 along length
        w = math.sin(math.pi * min(max(u, 0), 1)) ** 0.8 * width
        y = co.y * 2 * w
        z = curl * (u ** 2) + 0.35 * width * (co.y * 2) ** 2  # bend + cup
        return Vector((u * length, y, z))
    deform(o, f)
    mod = o.modifiers.new("Solid", "SOLIDIFY")
    mod.thickness = 0.02
    smooth(o, 1)
    o.location = loc
    o.rotation_euler = rot
    if m:
        assign(o, m)
    return o


def parent(children, par):
    for c in children:
        c.parent = par


def empty(name, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = loc
    return o


def render(path, w, h, samples=None):
    sc = bpy.context.scene
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    if samples:
        sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- v2 helpers
def lathe(name, prof, z0, z1, nz=64, nseg=64, ribs=0, rib_depth=0.0, rib_sharp=0.45, bend=None, squash=(1.0, 1.0)):
    """Body of revolution. prof(t) -> radius for t in [0,1] along z0..z1; ribs carve vertical
    grooves; bend(t) -> x offset (curved vegetables); squash scales x/y of the cross-section."""
    verts, faces = [], []
    for i in range(nz + 1):
        t = i / nz
        z = z0 + (z1 - z0) * t
        r = max(prof(t), 1e-4)
        bx = bend(t) if bend else 0.0
        for j in range(nseg):
            th = 2 * math.pi * j / nseg
            k = 1.0
            if ribs:
                k = 1 - rib_depth * (0.5 - 0.5 * math.cos(ribs * th)) ** rib_sharp
            verts.append((bx + r * k * math.cos(th) * squash[0], r * k * math.sin(th) * squash[1], z))
    for i in range(nz):
        for j in range(nseg):
            a, b = i * nseg + j, i * nseg + (j + 1) % nseg
            faces.append((a, b, b + nseg, a + nseg))
    bot = len(verts); verts.append(((bend(0) if bend else 0), 0, z0))
    top = len(verts); verts.append(((bend(1) if bend else 0), 0, z1))
    for j in range(nseg):
        faces.append((bot, (j + 1) % nseg, j))
        faces.append((top, nz * nseg + j, nz * nseg + (j + 1) % nseg))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def surf(obj, x, z, from_dir=(0, -1, 0)):
    """Ray-cast onto obj's evaluated surface from the front (-Y). Returns (world loc, world normal)."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    mw = obj.matrix_world
    inv = mw.inverted()
    d = Vector(from_dir)
    origin = Vector((x, 0, z)) + d * 20
    o_l = inv @ origin
    d_l = (inv.to_3x3() @ (-d)).normalized()
    ok, loc, nor, _ = ev.ray_cast(o_l, d_l)
    if not ok:
        raise RuntimeError(f"surf miss on {obj.name} at x={x} z={z}")
    return mw @ loc, (mw.to_3x3() @ nor).normalized()


def keep_verts(obj, pred):
    """Delete vertices where pred(co) is False (object space)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not pred(v.co)], context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return obj


def solidify(obj, t=0.03, offset=1.0):
    m = obj.modifiers.new("Solid", "SOLIDIFY")
    m.thickness = t
    m.offset = offset
    return obj


def mat_streak(name, c1, c2, scale=6.0, rough=0.5, sss=0.0, coat=0.0, axis="Z", sheen=0.0):
    """Streaked skin (garlic paper, okra ridges, carrot rings) from a distorted wave texture."""
    m = mat(name, c1, rough=rough, sss=sss, coat=coat, sheen=sheen)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    w = nt.nodes.new("ShaderNodeTexWave")
    w.wave_type = "BANDS"
    w.bands_direction = axis
    w.inputs["Scale"].default_value = scale
    w.inputs["Distortion"].default_value = 6.0
    w.inputs["Detail"].default_value = 3.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.3
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].position = 0.9
    ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(w.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = 0.06
    nt.links.new(w.outputs["Fac"], b.inputs["Height"])
    nt.links.new(b.outputs["Normal"], p.inputs["Normal"])
    return m


def mat_bands(name, c1, c2, scale=8.0, rough=0.6, axis="Z"):
    """Hard woven stripes (head-cloths, sashes, tent fabric)."""
    m = mat(name, c1, rough=rough, sheen=0.4)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    w = nt.nodes.new("ShaderNodeTexWave")
    w.wave_type = "BANDS"
    w.bands_direction = axis
    w.inputs["Scale"].default_value = scale
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(w.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    return m


def sphere_band(name, center, r, n, o1, o2, nseg=128, nh=16):
    """Smooth band (or cap, with o2=1) of a sphere between planes n·p = o1 and n·p = o2."""
    n = Vector(n).normalized()
    u = n.orthogonal().normalized()
    v = n.cross(u)
    verts, faces = [], []
    for i in range(nh + 1):
        h = o1 + (min(o2, 0.999) - o1) * i / nh
        s = math.sqrt(max(0.0, 1 - h * h))
        for j in range(nseg):
            ph = 2 * math.pi * j / nseg
            p = Vector(center) + r * (h * n + s * (math.cos(ph) * u + math.sin(ph) * v))
            verts.append(tuple(p))
    for i in range(nh):
        for j in range(nseg):
            a, b = i * nseg + j, i * nseg + (j + 1) % nseg
            faces.append((a, b, b + nseg, a + nseg))
    if o2 >= 0.999:
        top = len(verts)
        verts.append(tuple(Vector(center) + r * n))
        for j in range(nseg):
            faces.append((nh * nseg + j, nh * nseg + (j + 1) % nseg, top))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o
