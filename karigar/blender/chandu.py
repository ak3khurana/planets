"""Chandu: a Channapatna lathe-turned wooden horse on wheels."""
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from toylib import *

RED, YEL, GRN, BLU, BLK, WHT, ORG, PNK = '#d7261e', '#f6b818', '#1f9e52', '#1f5fbf', '#1a1410', '#f7f1e3', '#f07a12', '#e8417c'


def build():
    parts = {}
    # ---- body: horizontal turned ovoid (axis X) with lathe bands
    L, R = 1.55, 0.38
    prof = smooth_profile([(-L/2, 0.0), (-L/2 + 0.04, 0.2), (-L/2 + 0.2, 0.34), (-0.2, R), (0.2, R),
                           (L/2 - 0.2, 0.35), (L/2 - 0.04, 0.22), (L/2, 0.0)], n=10)
    body_mat = banded('horse_body', [(0, 0.07, BLK), (0.07, 0.13, YEL), (0.13, 0.3, RED),
                                     (0.3, 0.335, YEL), (0.335, 0.665, BLU), (0.665, 0.7, YEL),
                                     (0.7, 0.87, RED), (0.87, 0.93, YEL), (0.93, 1, GRN)], L)
    body = lathe('body', prof, segs=72, mat=body_mat, rot=(0, math.pi/2, 0), loc=(0, 0, 1.22))
    # saddle: a turned disc on top of the blue band
    sad_mat = banded('saddle', [(0, 0.5, YEL), (0.5, 0.75, PNK), (0.75, 1, YEL)], 0.12)
    sad = lathe('saddle', smooth_profile([(0, 0.0), (0.0, 0.2), (0.04, 0.27), (0.09, 0.25), (0.12, 0.12), (0.125, 0)], 6),
                segs=64, mat=sad_mat, loc=(-0.02, 0, 1.22 + R - 0.06))
    sad.scale = (1.25, 1.0, 1.0)
    # ---- legs: turned pegs with beads
    leg_mat = banded('leg', [(0, 0.12, BLK), (0.12, 0.3, YEL), (0.3, 0.38, RED), (0.38, 0.62, YEL),
                             (0.62, 0.7, GRN), (0.7, 1, YEL)], 0.7)
    legs = []
    for i, (x, y) in enumerate([(0.48, 0.2), (0.48, -0.2), (-0.5, 0.2), (-0.5, -0.2)]):
        pr = smooth_profile([(0, 0.075), (0.06, 0.085), (0.16, 0.07), (0.22, 0.09), (0.28, 0.07),
                             (0.45, 0.075), (0.55, 0.09), (0.66, 0.1), (0.72, 0.0)], 6)
        lg = lathe('leg%d' % i, pr, segs=40, mat=leg_mat, loc=(x, y, 0.47))
        legs.append(lg)
    # ---- platform + wheels
    plat_mat = banded('plat', [(0, 0.3, GRN), (0.3, 0.7, YEL), (0.7, 1, GRN)], 0.14)
    plat = board('platform', (1.85, 0.62, 0.14), plat_mat, loc=(0, 0, 0.42), bevel=0.06)
    wheel_mat = radial_bands('wheel', [(0, BLK), (0.16, YEL), (0.34, RED), (0.62, YEL), (0.72, GRN), (0.9, BLK)], 0.3,
                             dots=(6, 0.47, 0.07, YEL))
    axle_mat = lacquer('axle', '#2b211a', rough=0.3)
    wheels = []
    for i, (x, y) in enumerate([(0.66, 0.36), (-0.66, 0.36), (0.66, -0.36), (-0.66, -0.36)]):
        pr = smooth_profile([(-0.055, 0), (-0.055, 0.26), (-0.04, 0.295), (0, 0.3), (0.04, 0.295), (0.055, 0.26), (0.055, 0)], 5)
        w = lathe('wheel%d' % i, pr, segs=64, mat=wheel_mat, loc=(x, y, 0.31), rot=(math.pi/2, 0, 0))
        wheels.append(w)
    # ---- neck + head
    neck_mat = banded('neck', [(0, 0.2, RED), (0.2, 0.28, YEL), (0.28, 0.72, RED), (0.72, 0.8, YEL), (0.8, 1, RED)], 0.9)
    neck = lathe('neck', smooth_profile([(0, 0.23), (0.2, 0.2), (0.5, 0.165), (0.75, 0.15), (0.9, 0.0)], 8),
                 segs=56, mat=neck_mat)
    orient(neck, (0.5, 0, 1.3), (0.86, 0, 2.08))
    hL = 0.82
    head_mat = banded('head', [(0, 0.06, BLK), (0.06, 0.22, RED), (0.22, 0.27, YEL), (0.27, 0.8, RED),
                               (0.8, 0.86, YEL), (0.86, 1, RED)], hL)
    head = lathe('head', smooth_profile([(0, 0.0), (0.03, 0.12), (0.12, 0.15), (0.3, 0.17), (0.55, 0.2),
                                         (0.72, 0.21), (0.8, 0.15), (0.82, 0.0)], 8), segs=56, mat=head_mat)
    # head runs from snout (front-low) to poll (back-high)
    orient(head, (1.42, 0, 1.78), (0.78, 0, 2.15))
    ear_mat = banded('ear', [(0, 0.5, RED), (0.5, 1, YEL)], 0.25)
    ears = []
    for i, y in enumerate([0.09, -0.09]):
        e = lathe('ear%d' % i, smooth_profile([(0, 0.06), (0.1, 0.055), (0.2, 0.03), (0.26, 0.0)], 5), segs=32, mat=ear_mat)
        orient(e, (0.86, y, 2.28), (0.8, y * 1.6, 2.52))
        ears.append(e)
    # mane: a crest of turned beads along the neck
    bead_cols = [YEL, GRN, PNK, ORG, BLU, YEL, GRN]
    mane = []
    for i in range(7):
        t = i / 6
        x = 0.42 + 0.42 * t
        z = 1.52 + 0.78 * t
        m = sphere('mane%d' % i, 0.085 - 0.012 * t, lacquer('bead%d' % i, bead_cols[i]), loc=(x - 0.06, 0, z + 0.04))
        mane.append(m)
    # kalgi plume on the head
    plume = lathe('plume', smooth_profile([(0, 0.03), (0.08, 0.06), (0.2, 0.07), (0.3, 0.0)], 5), segs=32,
                  mat=lacquer('plume', PNK))
    orient(plume, (0.84, 0, 2.3), (0.8, 0, 2.62))
    # ---- tail: turned teardrop
    tail = lathe('tail', smooth_profile([(0, 0.07), (0.15, 0.1), (0.35, 0.12), (0.55, 0.08), (0.65, 0.0)], 6),
                 segs=40, mat=banded('tail', [(0, 0.3, YEL), (0.3, 0.45, RED), (0.45, 1, BLK)], 0.65))
    orient(tail, (-0.75, 0, 1.3), (-1.08, 0, 0.82))
    parts['farwheels'] = [wheels[0], wheels[1]]
    parts['nearwheels'] = [wheels[2], wheels[3]]
    parts['body'] = [body, sad, plat] + legs
    parts['head'] = [neck, head] + ears + mane + [plume]
    parts['tail'] = [tail]
    return parts


if __name__ == '__main__':
    out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/chandu.png'
    reset()
    parts = build()
    studio()
    camera((2.6, -7.2, 2.4), (0.15, 0, 1.25), lens=50)
    import time
    t = time.time()
    render(out, 1000, 800, samples=64)
    print('render time', time.time() - t)
