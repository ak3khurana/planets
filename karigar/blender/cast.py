"""The cast of कारीगर के खिलौने, built from lathe-turned parts.

Each builder returns (parts, anchors, frames):
  parts   : {part_name: [objects]}  rendered as separate sprites
  anchors : {name: world point}      pivots, face spots, contact points
  frames  : {name: (origin, u, v)}   local frames for painting faces in 2D
Characters face +X (screen right).
"""
import math
from mathutils import Vector
from toylib import *

RED, YEL, GRN, BLU, BLK, WHT, ORG, PNK = '#d42a1f', '#f6b51a', '#1d9a4f', '#1f5fc4', '#1b1511', '#f6efe0', '#f07a12', '#e8417c'
TEAL, PURP, MAROON, GOLD, SKIN, SKIN2 = '#13a3a3', '#7b3fb5', '#8e1b2c', '#e9b23a', '#e2a06a', '#c98552'


# ============================================================== CHANDU =====
def chandu(silver=False):
    S = (lambda c: '#c9ced6') if silver else (lambda c: c)
    sfx = '_s' if silver else ''
    P, A, F = {}, {}, {}
    L, R = 1.45, 0.4
    body_mat = banded('horse_body' + sfx, [(0, 0.07, S(BLK)), (0.07, 0.13, S(YEL)), (0.13, 0.3, S(RED)),
                                           (0.3, 0.335, S(YEL)), (0.335, 0.665, S(BLU)), (0.665, 0.7, S(YEL)),
                                           (0.7, 0.87, S(RED)), (0.87, 0.93, S(YEL)), (0.93, 1, S(GRN))], L,
                      rough=0.12 if silver else 0.2)
    if silver:
        body_mat.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.85
    prof = smooth_profile([(-L/2, 0.0), (-L/2 + 0.04, 0.22), (-L/2 + 0.22, 0.37), (-0.15, R), (0.2, R),
                           (L/2 - 0.2, 0.37), (L/2 - 0.04, 0.24), (L/2, 0.0)], n=10)
    body = lathe('body', prof, segs=72, mat=body_mat, rot=(0, math.pi/2, 0), loc=(0, 0, 1.2))
    sad = lathe('saddle', smooth_profile([(0, 0.0), (0.0, 0.2), (0.04, 0.28), (0.09, 0.26), (0.12, 0.12), (0.125, 0)], 6),
                segs=64, mat=banded('saddle' + sfx, [(0, 0.5, S(YEL)), (0.5, 0.75, S(PNK)), (0.75, 1, S(YEL))], 0.12),
                loc=(-0.02, 0, 1.2 + R - 0.07))
    sad.scale = (1.25, 1.0, 1.0)
    leg_mat = banded('leg' + sfx, [(0, 0.12, S(BLK)), (0.12, 0.3, S(YEL)), (0.3, 0.38, S(RED)), (0.38, 0.62, S(YEL)),
                                   (0.62, 0.7, S(GRN)), (0.7, 1, S(YEL))], 0.7)
    legs = []
    for i, (x, y) in enumerate([(0.45, 0.2), (0.45, -0.2), (-0.45, 0.2), (-0.45, -0.2)]):
        pr = smooth_profile([(0, 0.08), (0.06, 0.09), (0.16, 0.075), (0.22, 0.095), (0.28, 0.075),
                             (0.45, 0.08), (0.55, 0.095), (0.66, 0.1), (0.72, 0.0)], 6)
        legs.append(lathe('leg%d' % i, pr, segs=40, mat=leg_mat, loc=(x, y, 0.47)))
    plat = board('platform', (1.8, 0.62, 0.14), banded('plat' + sfx, [(0, 0.3, GRN), (0.3, 0.7, YEL), (0.7, 1, GRN)], 0.14),
                 loc=(0, 0, 0.42), bevel=0.06)
    wheel_mat = radial_bands('wheel', [(0, BLK), (0.16, YEL), (0.34, RED), (0.62, YEL), (0.72, GRN), (0.9, BLK)], 0.3)
    wheels = []
    for i, (x, y) in enumerate([(0.64, 0.36), (-0.64, 0.36), (0.64, -0.36), (-0.64, -0.36)]):
        pr = smooth_profile([(-0.055, 0), (-0.055, 0.26), (-0.04, 0.295), (0, 0.3), (0.04, 0.295), (0.055, 0.26), (0.055, 0)], 5)
        wheels.append(lathe('wheel%d' % i, pr, segs=72, mat=wheel_mat, loc=(x, y, 0.31), rot=(math.pi/2, 0, 0)))
    # neck + big cute head
    neck = lathe('neck', smooth_profile([(0, 0.25), (0.2, 0.21), (0.5, 0.18), (0.75, 0.17), (0.9, 0.0)], 8), segs=56,
                 mat=banded('neck' + sfx, [(0, 0.2, S(RED)), (0.2, 0.28, S(YEL)), (0.28, 0.72, S(RED)), (0.72, 0.8, S(YEL)), (0.8, 1, S(RED))], 0.9))
    orient(neck, (0.48, 0, 1.3), (0.8, 0, 2.0))
    head = lathe('head', smooth_profile([(0, 0.0), (0.03, 0.15), (0.12, 0.19), (0.3, 0.21), (0.55, 0.25),
                                         (0.72, 0.265), (0.82, 0.2), (0.86, 0.0)], 8), segs=64,
                 mat=banded('head' + sfx, [(0, 0.07, S(BLK)), (0.07, 0.2, S(RED)), (0.2, 0.25, S(YEL)), (0.25, 0.82, S(RED)),
                                           (0.82, 0.88, S(YEL)), (0.88, 1, S(RED))], 0.86))
    snout, poll = Vector((1.5, 0, 1.78)), Vector((0.74, 0, 2.17))
    orient(head, snout, poll)
    ears = []
    for i, y in enumerate([0.1, -0.1]):
        e = lathe('ear%d' % i, smooth_profile([(0, 0.07), (0.1, 0.065), (0.2, 0.035), (0.27, 0.0)], 5), segs=32,
                  mat=banded('ear' + sfx, [(0, 0.5, S(RED)), (0.5, 1, S(YEL))], 0.27))
        orient(e, (0.86, y, 2.32), (0.78, y * 1.7, 2.6))
        ears.append(e)
    bead_cols = [YEL, GRN, PNK, ORG, BLU, YEL, GRN]
    mane = []
    for i in range(7):
        t = i / 6
        mane.append(sphere('mane%d' % i, 0.09 - 0.012 * t, lacquer('bead%d' % i, S(bead_cols[i])),
                           loc=(0.36 + 0.42 * t, 0, 1.55 + 0.75 * t)))
    plume = lathe('plume', smooth_profile([(0, 0.035), (0.08, 0.07), (0.2, 0.08), (0.32, 0.0)], 5), segs=32,
                  mat=lacquer('plume' + sfx, S(PNK)))
    orient(plume, (0.84, 0, 2.36), (0.78, 0, 2.7))
    tail = lathe('tail', smooth_profile([(0, 0.07), (0.15, 0.11), (0.35, 0.13), (0.55, 0.09), (0.65, 0.0)], 6), segs=40,
                 mat=banded('tail' + sfx, [(0, 0.3, S(YEL)), (0.3, 0.45, S(RED)), (0.45, 1, S(BLK))], 0.65))
    orient(tail, (-0.7, 0, 1.3), (-1.06, 0, 0.84))
    P['farwheels'] = [wheels[0], wheels[1]]
    P['body'] = [body, sad, plat] + legs
    P['nearwheels'] = [wheels[2], wheels[3]]
    P['head'] = [neck, head] + ears + mane + [plume]
    P['tail'] = [tail]
    A['neck'] = (0.5, 0, 1.32)
    A['tail'] = (-0.7, 0, 1.3)
    A['ground'] = (0, 0, 0.0)
    A['string'] = (0.92, -0.0, 0.42)
    A['saddle'] = (-0.02, 0, 1.62)
    for i, w in enumerate(wheels):
        A['wheel%d' % i] = tuple(w.location)
    # face frame on the near (-Y) side of the head: origin = eye, u = towards snout, v = up
    hd = (snout - poll).normalized()
    up = Vector((0, 0, 1)) - hd * hd.z
    up.normalize()
    eye = poll + (snout - poll) * 0.38 + up * 0.06 + Vector((0, -0.24, 0))
    mouth = poll + (snout - poll) * 0.84 - up * 0.1 + Vector((0, -0.17, 0))
    A['eye'] = tuple(eye)
    A['eye2'] = tuple(poll + (snout - poll) * 0.38 + up * 0.06 + Vector((0, 0.2, 0)))
    A['mouth'] = tuple(mouth)
    A['nose'] = tuple(snout + Vector((0.02, -0.05, 0)))
    F['head'] = (tuple(eye), tuple(hd), tuple(up))
    return P, A, F


# ================================================================ GOLU =====
def golu():
    P, A, F = {}, {}, {}
    L, R = 1.5, 0.55
    body = lathe('gbody', smooth_profile([(-L/2, 0), (-L/2 + 0.05, 0.3), (-L/2 + 0.25, 0.5), (0, R), (L/2 - 0.25, 0.5),
                                          (L/2 - 0.05, 0.3), (L/2, 0)], 10), segs=72,
                 mat=banded('gbody', [(0, 0.08, YEL), (0.08, 0.3, BLU), (0.3, 0.36, YEL), (0.36, 0.64, PNK),
                                      (0.64, 0.7, YEL), (0.7, 0.92, BLU), (0.92, 1, YEL)], L),
                 rot=(0, math.pi/2, 0), loc=(0, 0, 1.0))
    blanket = lathe('blanket', smooth_profile([(0, 0), (0, 0.32), (0.05, 0.4), (0.1, 0.38), (0.14, 0.2), (0.15, 0)], 6),
                    segs=64, mat=banded('blanket', [(0, 0.4, MAROON), (0.4, 0.7, GOLD), (0.7, 1, MAROON)], 0.15),
                    loc=(-0.05, 0, 1.0 + R - 0.08))
    blanket.scale = (1.2, 1.0, 1.0)
    leg_mat = banded('gleg', [(0, 0.14, WHT), (0.14, 0.24, YEL), (0.24, 1, BLU)], 0.5)
    legs = []
    for i, (x, y) in enumerate([(0.42, 0.26), (0.42, -0.26), (-0.42, 0.26), (-0.42, -0.26)]):
        legs.append(lathe('gleg%d' % i, smooth_profile([(0, 0.17), (0.06, 0.19), (0.2, 0.16), (0.4, 0.17), (0.55, 0.0)], 6),
                          segs=48, mat=leg_mat, loc=(x, y, 0.0)))
    hc = Vector((0.82, 0, 1.55))
    head = sphere('ghead', 0.52, banded('ghead', [(0, 0.55, BLU), (0.55, 0.6, YEL), (0.6, 1, BLU)], 1.0), loc=hc)
    cap = lathe('gcap', smooth_profile([(0, 0), (0, 0.22), (0.05, 0.25), (0.1, 0.18), (0.16, 0)], 5), segs=48,
                mat=banded('gcap', [(0, 0.4, PNK), (0.4, 0.6, GOLD), (0.6, 1, PNK)], 0.16))
    orient(cap, hc + Vector((0.18, 0, 0.42)), hc + Vector((0.27, 0, 0.62)))
    tusk_mat = lacquer('tusk', WHT, rough=0.25)
    tusks = []
    for i, y in enumerate([-0.2, 0.2]):
        t = lathe('tusk%d' % i, smooth_profile([(0, 0.05), (0.1, 0.045), (0.2, 0.025), (0.26, 0)], 5), segs=24, mat=tusk_mat)
        orient(t, hc + Vector((0.38, y, -0.22)), hc + Vector((0.6, y * 1.1, -0.2)))
        tusks.append(t)
    ear_mat = radial_bands('gear', [(0, PNK), (0.7, YEL), (0.8, BLU)], 0.42)
    near_ear = lathe('gear_n', smooth_profile([(-0.03, 0), (-0.03, 0.38), (0, 0.42), (0.03, 0.38), (0.03, 0)], 4),
                     segs=56, mat=ear_mat, loc=hc + Vector((-0.34, -0.4, 0.08)), rot=(math.pi/2 - 0.35, 0, -0.35))
    near_ear.scale = (0.85, 1.05, 1)
    far_ear = lathe('gear_f', smooth_profile([(-0.03, 0), (-0.03, 0.38), (0, 0.42), (0.03, 0.38), (0.03, 0)], 4),
                    segs=56, mat=ear_mat, loc=hc + Vector((-0.34, 0.4, 0.08)), rot=(math.pi/2 + 0.35, 0, 0.35))
    far_ear.scale = (0.85, 1.05, 1)
    # trunk: one smooth tapered tube that hangs down and curls up at the tip
    tmat = lacquer('gtrunkc', BLU)
    pts = [hc + Vector(p) for p in [(0.38, 0, -0.05), (0.62, 0, -0.32), (0.72, 0, -0.62), (0.7, 0, -0.88), (0.82, 0, -1.02), (0.98, 0, -0.92)]]
    cu = bpy.data.curves.new('gtrunk', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 0.19
    cu.bevel_resolution = 6
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    radii = [1.25, 1.0, 0.82, 0.68, 0.58, 0.55]
    for p, q, r in zip(sp.points, pts, radii):
        p.co = (q.x, q.y, q.z, 1)
        p.radius = r
    sp.use_endpoint_u = True
    sp.order_u = 4
    tro = bpy.data.objects.new('gtrunk', cu)
    bpy.context.collection.objects.link(tro)
    cu.materials.append(tmat)
    cu.use_fill_caps = True
    rings = []
    for k, (i, rr) in enumerate([(2, 0.82), (3, 0.68)]):
        ring = lathe('gring%d' % k, smooth_profile([(-0.03, 0.19 * rr * 1.02), (0, 0.19 * rr * 1.12), (0.03, 0.19 * rr * 1.02)], 3),
                     segs=48, mat=lacquer('gringc', YEL), cap=False)
        orient(ring, pts[i] - (pts[i + 1] - pts[i]).normalized() * 0.03, pts[i] + (pts[i + 1] - pts[i]).normalized() * 0.03, fit=False)
        rings.append(ring)
    trunk = [tro] + rings
    tr_root = pts[0]
    tail = lathe('gtail', smooth_profile([(0, 0.05), (0.3, 0.04), (0.4, 0.07), (0.5, 0)], 4), segs=24, mat=lacquer('gtailc', BLK))
    orient(tail, (-0.74, 0, 1.15), (-0.92, 0, 0.7))
    P['farear'] = [far_ear]
    P['body'] = [body, blanket] + legs + [tail]
    P['head'] = [head, cap] + tusks
    P['trunk'] = trunk
    P['nearear'] = [near_ear]
    A['neck'] = tuple(hc + Vector((-0.25, 0, -0.25)))
    A['trunk'] = tuple(tr_root)
    A['ear'] = tuple(hc + Vector((-0.34, -0.38, 0.3)))
    A['farear'] = tuple(hc + Vector((-0.34, 0.38, 0.3)))
    A['ground'] = (0, 0, 0)
    A['headc'] = tuple(hc)
    eye = hc + Vector((0.3, -0.36, 0.1))
    A['eye'] = tuple(eye)
    A['eye2'] = tuple(hc + Vector((0.42, 0.18, 0.12)))
    A['mouth'] = tuple(hc + Vector((0.3, -0.3, -0.3)))
    F['head'] = (tuple(eye), (1, 0, 0), (0, 0, 1))
    return P, A, F


# ============================================================== MITTHU =====
def mitthu():
    P, A, F = {}, {}, {}
    stand = lathe('pstand', smooth_profile([(0, 0.42), (0.06, 0.44), (0.12, 0.36), (0.18, 0.12), (0.5, 0.07), (0.9, 0.075),
                                            (1.0, 0.1), (1.05, 0.0)], 6), segs=56,
                  mat=banded('pstand', [(0, 0.12, MAROON), (0.12, 0.18, GOLD), (0.18, 0.85, '#d9a066'), (0.85, 1, MAROON)], 1.05))
    perch = cyl('perch', 0.06, 0.9, lacquer('perch', MAROON), loc=(0, 0, 1.08), rot=(math.pi/2, 0, 0))
    bmat = banded('pbody', [(0, 0.15, YEL), (0.15, 1, GRN)], 1)
    body = lathe('pbody', smooth_profile([(0, 0), (0.05, 0.2), (0.25, 0.3), (0.5, 0.28), (0.75, 0.2), (0.9, 0.1), (0.95, 0)], 8),
                 segs=56, mat=bmat)
    orient(body, (-0.05, 0, 1.12), (0.18, 0, 1.95))
    hc = Vector((0.22, 0, 2.02))
    head = sphere('phead', 0.3, banded('phead', [(0, 0.3, GRN), (0.3, 0.38, BLK), (0.38, 0.44, PNK), (0.44, 1, GRN)], 1),
                  loc=hc)
    beak = lathe('pbeak', smooth_profile([(0, 0.12), (0.08, 0.11), (0.18, 0.06), (0.24, 0)], 5), segs=32, mat=lacquer('pbeak', RED))
    orient(beak, hc + Vector((0.22, 0, -0.04)), hc + Vector((0.45, 0, -0.17)))
    wmat = banded('pwing', [(0, 0.2, BLU), (0.2, 0.3, YEL), (0.3, 1, GRN)], 1)
    near_w = lathe('pwing_n', smooth_profile([(0, 0), (0.05, 0.12), (0.25, 0.17), (0.6, 0.12), (0.8, 0)], 6), segs=40, mat=wmat)
    orient(near_w, (0.14, -0.3, 1.78), (-0.32, -0.28, 1.22))
    near_w.scale = (1.0, 0.45, near_w.scale.z)
    far_w = lathe('pwing_f', smooth_profile([(0, 0), (0.05, 0.12), (0.25, 0.17), (0.6, 0.12), (0.8, 0)], 6), segs=40, mat=wmat)
    orient(far_w, (0.14, 0.3, 1.78), (-0.32, 0.28, 1.22))
    far_w.scale = (1.0, 0.45, far_w.scale.z)
    tails = []
    for i, (c, ang) in enumerate([(BLU, 0.05), (YEL, -0.12), (GRN, 0.18)]):
        t = lathe('ptail%d' % i, smooth_profile([(0, 0.07), (0.3, 0.06), (0.75, 0.03), (0.9, 0)], 5), segs=24, mat=lacquer('pt%d' % i, c))
        orient(t, (-0.1, 0, 1.2), (-0.42 - 0.08 * i, ang, 0.62 - 0.1 * i))
        tails.append(t)
    P['stand'] = [stand, perch]
    P['farwing'] = [far_w]
    P['body'] = [body] + tails
    P['head'] = [head, beak]
    P['nearwing'] = [near_w]
    A['neck'] = tuple(hc + Vector((-0.05, 0, -0.18)))
    A['wing'] = (0.14, -0.3, 1.78)
    A['farwing'] = (0.14, 0.3, 1.78)
    A['feet'] = (0.0, 0, 1.12)
    A['ground'] = (0, 0, 0)
    eye = hc + Vector((0.1, -0.25, 0.07))
    A['eye'] = tuple(eye)
    A['mouth'] = tuple(hc + Vector((0.3, -0.06, -0.12)))
    F['head'] = (tuple(eye), (1, 0, 0), (0, 0, 1))
    return P, A, F


# ============================================================ DOLL FOLK ====
def doll(name, height=3.2, head_r=0.62, base_r=0.78, top_r=0.36, belly=0.0, body_bands=None, skin=SKIN,
         hair=BLK, hat=None, shawl=None, arm_color=None, bun=False, pigtails=None, patches=None, ppu=None):
    """A chubby Channapatna peg doll: turned bell body, big round head, peg arms.
    Everything is rotationally symmetric, so the painted face (drawn in 2D)
    can turn freely around the head."""
    P, A, F = {}, {}, {}
    hr = head_r
    bh = height - 2 * hr * 0.92
    mid = (base_r + top_r) / 2 + belly
    prof = [(0, base_r * 0.9), (0.03, base_r), (bh * 0.12, base_r * 0.98), (bh * 0.45, mid),
            (bh * 0.78, top_r * 1.08), (bh * 0.93, top_r * 0.8), (bh, 0.0)]
    body = lathe(name + '_body', smooth_profile(prof, 8), segs=80, mat=banded(name + '_body', body_bands, bh))
    hc = Vector((0, 0, bh + hr * 0.86))
    head = sphere(name + '_head', hr, lacquer(name + '_skin', skin, rough=0.34, coat=0.4), loc=hc, segs=64)
    parts_head = [head]
    if hair:
        prof_h = [(z, r) for (z, r) in ellipsoid_profile(2 * hr * 1.05, hr * 1.05, n=32) if z > 0.12 * hr]
        prof_h = [(prof_h[0][0], 0.0)] + prof_h if False else prof_h
        cap = lathe(name + '_hair', prof_h, segs=72, mat=lacquer(name + '_hairc', hair, rough=0.28), loc=hc, cap=False)
        parts_head.append(cap)
        if bun:
            parts_head.append(sphere(name + '_bun', hr * 0.4, lacquer(name + '_hairc', hair), loc=hc + Vector((0, 0, hr * 1.08))))
    if hat:
        kind, cols = hat
        if kind == 'turban':
            for i, c in enumerate(cols):
                t = lathe(name + '_tur%d' % i, smooth_profile([(0, hr * 0.98), (hr * 0.13, hr * 1.07), (hr * 0.27, hr * 0.98)], 4),
                          segs=72, mat=lacquer(name + '_turc%d' % i, c))
                t.location = hc + Vector((0, 0, hr * (0.28 + 0.21 * i)))
                t.scale = (1 - 0.09 * i, 1 - 0.09 * i, 1)
                parts_head.append(t)
            top = sphere(name + '_turtop', hr * 0.78, lacquer(name + '_turc0', cols[0]), loc=hc + Vector((0, 0, hr * 0.86)))
            top.scale = (1, 1, 0.55)
            parts_head.append(top)
            jewel = sphere(name + '_jewel', hr * 0.1, lacquer(name + '_jewelc', '#e63946'), loc=hc + Vector((hr * 0.95, 0, hr * 0.48)))
            parts_head.append(jewel)
        elif kind == 'cap':
            c = lathe(name + '_cap', smooth_profile([(0, hr * 1.02), (hr * 0.2, hr * 0.98), (hr * 0.42, hr * 0.72), (hr * 0.52, 0)], 5),
                      segs=72, mat=banded(name + '_capc', [(0, 0.3, cols[0]), (0.3, 0.45, cols[1]), (0.45, 1, cols[0])], hr * 0.52))
            c.location = hc + Vector((0, 0, hr * 0.42))
            parts_head.append(c)
    if shawl:
        sh = lathe(name + '_shawl', smooth_profile([(0, top_r * 0.9), (bh * 0.07, top_r * 1.5), (bh * 0.16, top_r * 1.45),
                                                    (bh * 0.24, top_r * 0.6)], 6),
                   segs=72, mat=banded(name + '_shawlc', [(0, 0.22, shawl[1]), (0.22, 0.78, shawl[0]), (0.78, 1, shawl[1])], bh * 0.24))
        sh.location = (0, 0, bh * 0.68)
        P['shawl'] = [sh]
    P['body'] = [body]
    P['head'] = parts_head
    if pigtails:
        for side, y in (('far', 1), ('near', -1)):
            pt = sphere(name + '_pig_' + side, hr * 0.34, lacquer(name + '_hairc', hair), loc=(0, 0, 0))
            rb = sphere(name + '_rib_' + side, hr * 0.17, lacquer(name + '_rib', pigtails), loc=(0, 0, hr * 0.3))
            # pigtails are placed at the head's side in 2D, rendered at the origin
            pt.location = hc + Vector((0, y * hr * 1.1, -hr * 0.2))
            rb.location = hc + Vector((0, y * hr * 0.98, hr * 0.08))
            P['pig_' + side] = [pt, rb]
    if patches:
        for i, (c, z, s) in enumerate(patches):
            pz = bh * z
            rr = base_r - (base_r - mid) * (z / 0.45) if z < 0.45 else mid
            pb = board(name + '_patch%d' % i, (s, 0.03, s * 0.8), lacquer(name + '_patchc%d' % i, c, rough=0.55, coat=0.2),
                       loc=(0.15 * (i * 2 - 1), -rr * 0.99, pz), bevel=0.012)
            pb.rotation_euler = (0, 0.25 * (i - 0.5), 0.12 * (i * 2 - 1))
            P['body'].append(pb)
    ac = arm_color or body_bands[-1][2]
    sh_z = bh * 0.8
    arm_len = height * 0.3
    ar = hr * 0.17
    arm = lathe(name + '_arm', smooth_profile([(0, ar), (arm_len * 0.15, ar * 1.15), (arm_len * 0.7, ar * 0.95), (arm_len * 0.82, 0.0)], 6),
                segs=40, mat=lacquer(name + '_armc', ac))
    orient(arm, (0, 0, sh_z), (0, 0, sh_z - arm_len * 0.82))
    hand = sphere(name + '_hand', ar * 1.35, lacquer(name + '_skin', skin), loc=(0, 0, sh_z - arm_len * 0.9))
    P['arm'] = [arm, hand]
    A['shoulder'] = (0, 0, sh_z)
    A['hand'] = (0, 0, sh_z - arm_len * 0.9)
    A['shoulder_dx'] = top_r * 1.25
    A['headc'] = tuple(hc)
    A['head_r'] = hr
    A['neck'] = (0, 0, bh * 0.97)
    A['ground'] = (0, 0, 0)
    A['height'] = height
    F['head'] = (tuple(hc), (1, 0, 0), (0, 0, 1))
    return P, A, F


CREAM = '#f3ead6'


def dada():
    return doll('dada', height=6.6, head_r=1.0, base_r=1.25, top_r=0.62, belly=0.22,
                body_bands=[(0, 0.05, MAROON), (0.05, 0.08, GOLD), (0.08, 0.12, MAROON), (0.12, 1, CREAM)],
                skin=SKIN2, hair=None, hat=('turban', [ORG, '#f4c430', ORG]), shawl=(MAROON, GOLD), arm_color=CREAM)


def munni():
    return doll('munni', height=4.6, head_r=0.92, base_r=1.0, top_r=0.42,
                body_bands=[(0, 0.05, PURP), (0.05, 0.09, YEL), (0.09, 0.58, PNK), (0.58, 0.62, YEL), (0.62, 1, '#ff9eb8')],
                skin=SKIN, hair=BLK, arm_color='#ff9eb8', pigtails=RED,
                patches=[('#4b8bd6', 0.22, 0.3), ('#f6c445', 0.34, 0.24)])


def kid(i):
    sets = [
        dict(body_bands=[(0, 0.06, BLU), (0.06, 0.1, WHT), (0.1, 1, '#3aa0ff')], hat=('cap', [RED, WHT]), hair=BLK, base_r=0.85, top_r=0.45),
        dict(body_bands=[(0, 0.06, GRN), (0.06, 0.1, YEL), (0.1, 1, '#ffb703')], hair=BLK, bun=True, base_r=1.0, top_r=0.42),
        dict(body_bands=[(0, 0.06, MAROON), (0.06, 0.1, YEL), (0.1, 1, '#2ec4b6')], hat=('cap', [ORG, YEL]), hair=BLK, base_r=0.85, top_r=0.45),
        dict(body_bands=[(0, 0.06, PURP), (0.06, 0.1, WHT), (0.1, 1, '#ff6b6b')], hair='#3b2314', base_r=1.0, top_r=0.42),
    ][i]
    return doll('kid%d' % i, height=4.4, head_r=0.88, skin=[SKIN, SKIN2, '#d8956a', '#b97446'][i], **sets)


def vendor():
    return doll('vendor', height=6.2, head_r=0.95, base_r=1.15, top_r=0.6, belly=0.3,
                body_bands=[(0, 0.06, BLK), (0.06, 0.1, GOLD), (0.1, 0.55, '#2a9d8f'), (0.55, 1, '#e9c46a')],
                skin=SKIN2, hair=None, hat=('cap', ['#264653', GOLD]), arm_color='#e9c46a')


# =============================================================== TURBO =====
def turbo():
    """Flashy battery race-horse: same anatomy as Chandu, but plastic + chrome + LEDs."""
    P, A, F = {}, {}, {}
    shell = plastic('turbo_shell', '#1f6feb', rough=0.1)
    shell.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1.0
    red = plastic('turbo_red', '#ff2e63', rough=0.12)
    chrome = plastic('chrome', '#e4e9f0', rough=0.06, metallic=1.0)
    led = emission('led', '#38f9ff', 9.0)
    led2 = emission('led2', '#ff4df0', 8.0)
    rub = plastic('rubber', '#121212', rough=0.55)
    dark = plastic('tdark', '#22252f', rough=0.25)
    L, R = 1.6, 0.36
    body = lathe('tbody', smooth_profile([(-L/2, 0), (-L/2 + 0.05, 0.2), (-L/2 + 0.25, 0.33), (0, R), (L/2 - 0.25, 0.33),
                                          (L/2 - 0.05, 0.2), (L/2, 0)], 10), segs=72, mat=shell, rot=(0, math.pi/2, 0), loc=(0, 0, 1.2))
    bands = []
    for i, (x, m) in enumerate([(-0.42, red), (0.0, led), (0.42, red)]):
        rr = lathe('tband%d' % i, smooth_profile([(-0.035, R * 0.96), (0, R * 1.03), (0.035, R * 0.96)], 3), segs=72, mat=m,
                   rot=(0, math.pi/2, 0), loc=(x, 0, 1.2), cap=False)
        bands.append(rr)
    posts = [cyl('tpost%d' % i, 0.035, 0.26, chrome, loc=(-0.52, y, 1.62), bevel=0.2) for i, y in enumerate([0.16, -0.16])]
    spoiler = board('tspoil', (0.38, 0.62, 0.06), red, loc=(-0.55, 0, 1.76), bevel=0.03)
    legs = [cyl('tleg%d' % i, 0.075, 0.72, chrome, loc=(x, y, 0.82), bevel=0.25)
            for i, (x, y) in enumerate([(0.45, 0.18), (0.45, -0.18), (-0.45, 0.18), (-0.45, -0.18)])]
    base = board('tbase', (1.85, 0.6, 0.13), dark, loc=(0, 0, 0.42), bevel=0.05)
    trim = board('ttrim', (1.87, 0.62, 0.03), led, loc=(0, 0, 0.42), bevel=0.012)
    wf, wn = [], []
    for i, (x, y) in enumerate([(0.64, 0.36), (-0.64, 0.36), (0.64, -0.36), (-0.64, -0.36)]):
        w = cyl('twheel%d' % i, 0.3, 0.15, rub, loc=(x, y, 0.31), rot=(math.pi/2, 0, 0), bevel=0.35)
        hub = cyl('thub%d' % i, 0.17, 0.17, chrome, loc=(x, y, 0.31), rot=(math.pi/2, 0, 0), bevel=0.3)
        (wf if y > 0 else wn).extend([w, hub])
    neck = lathe('tneck', smooth_profile([(0, 0.24), (0.3, 0.2), (0.65, 0.17), (0.85, 0.0)], 6), segs=56, mat=shell)
    orient(neck, (0.48, 0, 1.3), (0.8, 0, 2.0))
    snout, poll = Vector((1.5, 0, 1.82)), Vector((0.74, 0, 2.17))
    head = lathe('thead', smooth_profile([(0, 0.0), (0.03, 0.16), (0.15, 0.2), (0.4, 0.23), (0.62, 0.26), (0.8, 0.22), (0.86, 0)], 8),
                 segs=64, mat=shell)
    orient(head, snout, poll)
    hd = (snout - poll).normalized()
    up = Vector((0, 0, 1)) - hd * hd.z
    up.normalize()
    vc = poll + (snout - poll) * 0.45 + up * 0.05 + Vector((0, -0.17, 0))
    visor = sphere('tvisor', 0.2, plastic('visor', '#05070d', rough=0.04), loc=vc)
    visor.scale = (1.5, 0.55, 0.9)
    visor.rotation_euler = (0, -math.atan2(hd.z, hd.x), 0)
    ears = []
    for i, y in enumerate([0.1, -0.1]):
        e = lathe('tear%d' % i, smooth_profile([(0, 0.07), (0.12, 0.05), (0.26, 0)], 4), segs=24, mat=red)
        orient(e, (0.86, y, 2.32), (0.8, y * 1.6, 2.6))
        ears.append(e)
    ant = cyl('tant', 0.02, 0.42, chrome, loc=(0.78, 0, 2.52), bevel=0.2)
    antb = sphere('tantb', 0.075, led2, loc=(0.78, 0, 2.75))
    mane = [board('tmane%d' % i, (0.07, 0.1, 0.2), led2 if i % 2 else red, loc=(0.4 + 0.12 * i, 0, 1.62 + 0.17 * i), bevel=0.03)
            for i in range(4)]
    tail = lathe('ttail', smooth_profile([(0, 0.06), (0.3, 0.05), (0.55, 0)], 4), segs=24, mat=led2)
    orient(tail, (-0.75, 0, 1.3), (-1.1, 0, 1.0))
    P['farwheels'] = wf
    P['body'] = [body] + bands + posts + [spoiler] + legs + [base, trim, tail]
    P['nearwheels'] = wn
    P['head'] = [neck, head, visor, ant, antb] + ears + mane
    A['neck'] = (0.5, 0, 1.32)
    A['ground'] = (0, 0, 0)
    for i, (x, y) in enumerate([(0.64, 0.36), (-0.64, 0.36), (0.64, -0.36), (-0.64, -0.36)]):
        A['wheel%d' % i] = (x, y, 0.31)
    A['eye'] = tuple(vc + Vector((0, -0.1, 0)))
    A['mouth'] = tuple(poll + (snout - poll) * 0.85 - up * 0.1 + Vector((0, -0.17, 0)))
    A['string'] = (0.92, 0, 0.42)
    F['head'] = (tuple(vc + Vector((0, -0.1, 0))), tuple(hd), tuple(up))
    return P, A, F


BUILDERS = dict(chandu=chandu, chandu_silver=lambda: chandu(True), golu=golu, mitthu=mitthu, dada=dada,
                munni=munni, turbo=turbo, vendor=vendor,
                kid0=lambda: kid(0), kid1=lambda: kid(1), kid2=lambda: kid(2), kid3=lambda: kid(3))
