"""Toy-diorama sets. Every set is built from lathe-turned, lacquered pieces and
rendered as parallax layers (sky/bg, far, mid, floor, fg) with real depth of
field. Hidden layers stay in the scene for shadows and bounce light
(visible_camera=False), so each layer is lit exactly as in the whole set.

python3 sets.py OUTDIR set[:variant[:cam]] ...
"""
import sys, os, json, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from toylib import *

RED, YEL, GRN, BLU, BLK, WHT, ORG, PNK = '#d42a1f', '#f6b51a', '#1d9a4f', '#1f5fc4', '#1b1511', '#f6efe0', '#f07a12', '#e8417c'
TEAL, PURP, MAROON, GOLD = '#13a3a3', '#7b3fb5', '#8e1b2c', '#e9b23a'
TOYCOLS = [RED, YEL, GRN, BLU, ORG, PNK, TEAL, PURP]
R = random.Random(11)
LAYERS = {}


def put(layer, ob):
    LAYERS.setdefault(layer, []).append(ob)
    return ob


def mat_world(name, color, rough=0.6, coat=0.0):
    m = lacquer(name, color, rough=rough, coat=coat)
    return m


def planks(name='planks', color='#c8935a', dark='#8a5a32', scale=0.35):
    key = ('planks', name)
    import toylib
    if key in toylib._mats:
        return toylib._mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.42
    b.inputs['Coat Weight'].default_value = 0.35
    b.inputs['Coat Roughness'].default_value = 0.2
    tc = nt.nodes.new('ShaderNodeTexCoord')
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Scale'].default_value = scale
    br.inputs['Mortar Size'].default_value = 0.006
    br.inputs['Brick Width'].default_value = 6.0
    br.inputs['Row Height'].default_value = 0.9
    br.inputs['Color1'].default_value = hexcol(color)
    br.inputs['Color2'].default_value = hexcol('#b98450')
    br.inputs['Mortar'].default_value = hexcol('#4a2e18')
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.inputs['Scale'].default_value = 1.2
    wv.inputs['Distortion'].default_value = 9.0
    wv.inputs['Detail'].default_value = 4.0
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.2, 2.0, 1.0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], br.inputs['Vector'])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 0.35
    nt.links.new(br.outputs['Color'], mix.inputs[6])
    nt.links.new(wv.outputs['Color'], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    toylib._mats[key] = m
    return m


def toy_tree(x, y, s=1.0, kind=0, layer='mid'):
    trunk = put(layer, lathe('trunk', smooth_profile([(0, 0.18), (0.1, 0.14), (1.2, 0.12), (1.4, 0.0)], 4), segs=24,
                             mat=lacquer('trunkc', '#8a4b22', rough=0.35), loc=(x, y, 0)))
    trunk.scale = (s, s, s)
    if kind == 0:   # cone tree (turned)
        f = put(layer, lathe('cone', smooth_profile([(0, 0.0), (0.02, 0.9), (0.4, 1.0), (1.4, 0.55), (2.4, 0.12), (2.6, 0)], 6),
                             segs=40, mat=banded('conet', [(0, 0.3, '#1f8f45'), (0.3, 0.34, YEL), (0.34, 0.66, '#28a952'),
                                                           (0.66, 0.7, YEL), (0.7, 1, '#34c060')], 2.6), loc=(x, y, 1.0 * s)))
    else:          # round tree (stacked balls)
        f = put(layer, sphere('ball', 1.1, lacquer('ballt%d' % (kind % 3), ['#2ea84f', '#4cbf3a', '#1f8f45'][kind % 3]), loc=(x, y, 2.0 * s)))
    f.scale = (s, s, s)
    return f


def hut(x, y, s=1.0, col=None, layer='mid'):
    col = col or R.choice(['#f2d7a6', '#f6e3c2', '#e9c995', '#f3c6a5'])
    b = put(layer, board('hut', (2.2 * s, 1.8 * s, 1.6 * s), lacquer('hutw' + col, col, rough=0.5, coat=0.2), loc=(x, y, 0.8 * s), bevel=0.12 * s))
    roof = put(layer, lathe('roof', smooth_profile([(0, 1.75), (0.1, 1.8), (0.9, 0.6), (1.2, 0.0)], 4), segs=4,
                            mat=lacquer('roofc', '#b5452a', rough=0.35), loc=(x, y, 1.6 * s), rot=(0, 0, math.pi / 4)))
    roof.scale = (s * 1.05, s * 0.9, s)
    door = put(layer, board('door', (0.55 * s, 0.05, 0.9 * s), lacquer('doorc', '#6b3a1e'), loc=(x + 0.3 * s, y - 0.9 * s, 0.45 * s), bevel=0.03))
    win = put(layer, board('win', (0.4 * s, 0.05, 0.4 * s), lacquer('winc', '#2b6cb0'), loc=(x - 0.55 * s, y - 0.9 * s, 0.95 * s), bevel=0.03))
    return b


def cloud(x, y, z, s=1.0, layer='sky'):
    for k, (dx, dz, r) in enumerate([(0, 0, 1.0), (1.0, -0.15, 0.8), (-1.0, -0.2, 0.75), (0.4, 0.45, 0.7)]):
        c = put(layer, sphere('cloud', r * s, lacquer('cloudc', '#ffffff', rough=0.5, coat=0.3), loc=(x + dx * s, y, z + dz * s)))
        c.scale = (s * 1.0, s * 0.6, s * 0.8)


def random_toy(x, y, z, s=1.0, layer='bg'):
    n0 = len(LAYERS.get(layer, []))
    _random_toy(x, y, z, s, layer)
    for ob in LAYERS[layer][n0:]:
        if ob.name.startswith(('top', 'dollb', 'ring')):
            ob.scale = (s, s, s)


def _random_toy(x, y, z, s, layer):
    k = R.randrange(5)
    c1, c2, c3 = R.sample(TOYCOLS, 3)
    if k == 0:   # spinning top
        put(layer, lathe('top', smooth_profile([(0, 0), (0.05, 0.1), (0.3, 0.5), (0.45, 0.55), (0.55, 0.3), (0.65, 0.08), (0.9, 0.05), (0.95, 0)], 6),
                         segs=40, mat=banded('topm%d' % R.randrange(99), [(0, 0.3, c1), (0.3, 0.45, c2), (0.45, 1, c3)], 0.95), loc=(x, y, z)))
    elif k == 1:  # doll
        put(layer, lathe('dollb', smooth_profile([(0, 0.4), (0.4, 0.38), (0.8, 0.25), (1.0, 0)], 5), segs=40,
                         mat=banded('dollm%d' % R.randrange(99), [(0, 0.15, c1), (0.15, 1, c2)], 1.0), loc=(x, y, z)))
        put(layer, sphere('dollh', 0.28 * s, lacquer('skin', '#e2a06a', rough=0.4), loc=(x, y, z + 1.15 * s)))
    elif k == 2:  # rattle
        put(layer, sphere('rat', 0.4 * s, banded('ratm%d' % R.randrange(99), [(0, 0.4, c1), (0.4, 0.6, c2), (0.6, 1, c1)], 1.0), loc=(x, y, z + 1.0 * s)))
        put(layer, cyl('ratst', 0.08 * s, 0.9 * s, lacquer('stick' + c3, c3), loc=(x, y, z + 0.45 * s)))
    elif k == 3:  # stacking rings
        for i in range(4):
            put(layer, lathe('ring', smooth_profile([(0, 0.38 - 0.07 * i), (0.1, 0.42 - 0.07 * i), (0.2, 0.36 - 0.07 * i)], 3), segs=40,
                             mat=lacquer('ringc%d' % i, TOYCOLS[(i * 3 + 1) % 8]), loc=(x, y, z + i * 0.2 * s)))
    else:         # little elephant/horse silhouette: box + ball
        put(layer, sphere('ball', 0.45 * s, lacquer('bb' + c1, c1), loc=(x, y, z + 0.45 * s)))
        put(layer, sphere('ball2', 0.28 * s, lacquer('bb' + c2, c2), loc=(x + 0.5 * s, y, z + 0.75 * s)))


# ======================================================================= SETS
def set_bench(variant):
    """Dada's workbench (toy scale). Stage: bench top at z=0, y=0."""
    put('floor', board('bench', (90, 34, 1.2), planks('bench', '#c8935a', scale=0.18), loc=(0, -3, -0.6), bevel=0.06))
    # back wall + shelves of toys
    put('bg', board('wall', (140, 1, 60), lacquer('wall', '#f1e4c9', rough=0.85), loc=(0, 30, 18)))
    put('bg', board('dado', (140, 0.4, 2.2), lacquer('dado', '#b5452a', rough=0.6), loc=(0, 29.4, 1.6)))
    put('bg', board('dado2', (140, 0.4, 0.3), lacquer('dado2', GOLD, rough=0.4), loc=(0, 29.3, 2.9)))
    for sx in (-34, -14, 14, 34):
        for sz in (5, 11.5, 18):
            put('bg', board('shelf', (16, 3.2, 0.5), planks('shelf', '#9c6a3a', scale=0.3), loc=(sx, 27.5, sz)))
            for k in range(6):
                random_toy(sx - 6.5 + k * 2.6 + R.uniform(-0.3, 0.3), 27.5, sz + 0.25, s=R.uniform(1.6, 2.2), layer='bg')
    # window (centre-right)
    wx, wz = 4, 13
    put('bg', board('wframe', (13, 1.4, 11), planks('wframe', '#7a4a26', scale=0.5), loc=(wx, 29.4, wz)))
    night = variant.startswith('night')
    sky_col = '#14204a' if night else '#a7d8ff'
    put('bg', board('wsky', (11.2, 0.3, 9.2), emission('wsky' + variant, sky_col, 1.4 if night else 2.5), loc=(wx, 29.0, wz)))
    put('bg', board('wbar', (0.5, 0.6, 9.2), lacquer('wbar', '#6b3e20'), loc=(wx, 28.6, wz)))
    put('bg', board('wbar2', (11.2, 0.6, 0.5), lacquer('wbar', '#6b3e20'), loc=(wx, 28.6, wz)))
    if night:
        moon = put('bg', sphere('moon', 1.6, emission('moon', '#fff3c4', 6.0), loc=(wx + 2.5, 28.8, wz + 2.0)))
        moon.scale = (1, 0.1, 1)
        for k in range(14):
            st = put('bg', sphere('star', 0.08, emission('star', '#ffffff', 10), loc=(wx - 5 + R.random() * 10, 28.85, wz - 4 + R.random() * 8)))
    # lantern hanging (left)
    lx, lz = -13, 12
    put('bg', cyl('lchain', 0.05, 8, lacquer('chain', '#3a2a1a'), loc=(lx, 20, lz + 6)))
    lamp_on = variant == 'night_lamp'
    put('bg', lathe('lantern', smooth_profile([(0, 0.6), (0.3, 0.9), (1.4, 1.0), (2.0, 0.6), (2.3, 0.0)], 6), segs=32,
                    mat=emission('lanternglass' + variant, '#ffb347', 6.0 if lamp_on else 0.05), loc=(lx, 20, lz)))
    put('bg', lathe('lcap', smooth_profile([(0, 0.7), (0.3, 0.4), (0.6, 0.0)], 4), segs=32, mat=lacquer('lcapc', '#2f2f2f', rough=0.3), loc=(lx, 20, lz + 2.2)))
    # tools & clutter on the bench (mid, behind the stage)
    for k, (x, y, c) in enumerate([(-13, 6, RED), (-11.4, 7, YEL), (-9.9, 6.2, GRN), (-8.6, 7.4, BLU), (11, 7, '#c9ced6'), (12.6, 6.4, PNK)]):
        pot = put('mid', lathe('pot', smooth_profile([(0, 0.55), (0.9, 0.6), (1.0, 0.65), (1.1, 0.0)], 4), segs=32,
                                mat=lacquer('pot', '#7d5a3c', rough=0.4), loc=(x, y, 0)))
        put('mid', lathe('paint', smooth_profile([(0, 0.56), (0.02, 0.0)], 2), segs=32, mat=lacquer('paint' + c, c, rough=0.15), loc=(x, y, 1.05)))
    for k in range(3):
        b = put('mid', cyl('brush', 0.07, 2.6, lacquer('brushc', '#d8b98a'), loc=(-11.4 + k * 0.25, 7, 1.6)))
        b.rotation_euler = (0.2 * (k - 1), 0.25 * (k - 1), 0)
    put('mid', board('block', (2.2, 1.4, 1.4), wood('blockw', '#e2b77c', '#b98547', 1.5), loc=(16, 8, 0.7)))
    # lathe machine far left
    put('mid', board('lathebed', (8, 1.6, 0.8), lacquer('iron', '#3c4650', rough=0.35), loc=(-22, 9, 0.4)))
    put('mid', board('headstock', (2, 1.8, 2.6), lacquer('iron2', '#2f6f73', rough=0.3), loc=(-25, 9, 1.7)))
    put('mid', lathe('workpiece', smooth_profile([(0, 0.5), (1.5, 0.45), (3, 0.6), (4, 0.5)], 4), segs=32,
                     mat=wood('wp', '#ecc58e', '#c49056', 2.0), loc=(-24, 9, 1.8), rot=(0, math.pi / 2, 0)))
    put('mid', board('tailstock', (1.4, 1.4, 1.8), lacquer('iron2', '#2f6f73'), loc=(-19, 9, 1.3)))
    # foreground (out of focus)
    put('fg', lathe('fgpot', smooth_profile([(0, 1.2), (2.0, 1.3), (2.2, 1.4), (2.4, 0)], 4), segs=32,
                    mat=lacquer('fgpotc', '#7d5a3c'), loc=(-12.5, -12.5, 0)))
    put('fg', lathe('fgpaint', smooth_profile([(0, 1.22), (0.02, 0)], 2), segs=32, mat=lacquer('paint' + YEL, YEL), loc=(-12.5, -12.5, 2.25)))
    put('fg', board('fgblock', (3.0, 2.0, 2.0), wood('blockw', '#e2b77c', '#b98547', 1.5), loc=(11.5, -12.5, 1.0)))
    for k in range(3):
        b = put('fg', cyl('fgbrush', 0.12, 4.5, lacquer('brushc', '#d8b98a'), loc=(13.6 + k * 0.4, -12.6, 0.12)))
        b.rotation_euler = (0, math.pi / 2, 0.3 * k)
    # lights
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    if variant == 'night_lamp':
        bg.inputs['Color'].default_value = hexcol('#2a3566')
        bg.inputs['Strength'].default_value = 0.5
        point((lx, 18.5, lz + 0.8), 14000, '#ffb357', 1.2)
        area((-6, -14, 12), 2600, '#ffcf8a', 8, target=(0, 0, 1))      # warm key on the stage
        area((10, 22, 9), 2200, '#7f9cff', 8, target=(0, 0, 1.5))      # cool rim from the window side
        area((wx, 26, wz), 1600, '#9fb8ff', 10, target=(0, 0, 0))
    elif variant == 'night_moon':
        bg.inputs['Color'].default_value = hexcol('#25306a')
        bg.inputs['Strength'].default_value = 0.6
        area((wx, 26, wz), 5200, '#a9c1ff', 11, target=(0, 0, 0))
        area((-8, -14, 12), 1500, '#c7b6ff', 8, target=(0, 0, 1))
        area((12, 20, 8), 1800, '#8fb0ff', 8, target=(0, 0, 1.5))
    else:  # morning
        bg.inputs['Color'].default_value = hexcol('#dfe9ff')
        bg.inputs['Strength'].default_value = 0.6
        area((wx, 30, wz), 4000, '#fff1d6', 11, target=(0, 0, 0))
        sun((-0.3, 0.5, -0.6), 2.5, '#fff0d8')
    bpy.context.scene.world = w
    return dict(stage_y=0.0, ground_z=0.0,
                cams=dict(wide=dict(loc=(0, -24, 3.6), tgt=(0, 0, 3.6), lens=50, fstop=2.2, W=2880, H=1215, sensor=72),
                          close=dict(loc=(0, -11.5, 1.9), tgt=(0, 0, 1.9), lens=50, fstop=1.4, W=2560, H=1215, sensor=54),
                          dada=dict(loc=(0, -34, 8.5), tgt=(0, 4, 8.5), lens=50, fstop=2.8, W=2560, H=1215, sensor=54)))


def set_window(variant):
    """Window sill at night: toys sit on the sill, moonlit sky and village beyond."""
    put('floor', board('sill', (40, 8, 1.0), planks('sill', '#a8733f', scale=0.3), loc=(0, 0, -0.5)))
    put('floor', board('wallb', (40, 0.6, 14), lacquer('wall', '#e6d6b8', rough=0.85), loc=(0, -4.3, -7.5)))
    # window frame around
    for x in (-14, 14):
        put('mid', board('jamb', (1.4, 2, 24), planks('wframe', '#7a4a26', scale=0.5), loc=(x, 3.5, 11)))
    put('mid', board('lintel', (30, 2, 1.4), planks('wframe', '#7a4a26', scale=0.5), loc=(0, 3.5, 22)))
    # outside: sky, moon, hills, village lights
    put('bg', board('sky', (200, 1, 120), emission('nightsky', '#16245a', 1.0), loc=(0, 90, 30)))
    moon = put('bg', sphere('moon', 5, emission('moon', '#fff3c4', 5.0), loc=(22, 85, 34)))
    for k in range(60):
        put('bg', sphere('star', 0.25, emission('star', '#ffffff', 8), loc=(R.uniform(-80, 80), 88, R.uniform(10, 70))))
    for k in range(5):
        h = put('far', sphere('hill', 22, lacquer('hill%d' % k, ['#1f3a5a', '#24476a', '#1b3150'][k % 3], rough=0.6), loc=(-60 + k * 30, 60, -12)))
        h.scale = (1.6, 1, 0.7)
    for k in range(9):
        hut(-30 + k * 7.5 + R.uniform(-1, 1), 40, s=1.6, col='#3b4a6b', layer='far')
        put('far', board('lit', (0.8, 0.2, 0.8), emission('winlit', '#ffc861', 8), loc=(-30 + k * 7.5 - 0.9, 38.5, 1.6)))
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = hexcol('#141c38')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.4
    bpy.context.scene.world = w
    area((10, 40, 30), 8000, '#a9c1ff', 20, target=(0, 0, 0))
    point((0, -10, 6), 900, '#ffcf8a', 3)
    return dict(stage_y=0.0, ground_z=0.0,
                cams=dict(wide=dict(loc=(0, -22, 3.4), tgt=(0, 0, 3.4), lens=45, fstop=2.2, W=2160, H=1215, sensor=48)))


def countryside(variant, length=120, mela=False, slope=False, fields=False):
    gold = variant == 'golden'
    rain = variant == 'rain_night'
    # ground strip (stage) and far fields
    path_col = '#d9b27a' if not rain else '#6b5a48'
    put('floor', board('path', (length + 60, 10, 1), lacquer('path' + variant, path_col, rough=0.8, coat=0.05), loc=(0, 1, -0.5)))
    grass = '#5cbf3b' if not rain else '#2b4a2a'
    put('floor', board('verge', (length + 60, 10, 1), lacquer('verge' + variant, grass, rough=0.7, coat=0.1), loc=(0, -9, -0.45)))
    if not mela:
        for k in range(int(length / 4)):
            x = -length / 2 + k * 4 + R.uniform(-1, 1)
            put('mid', board('field', (3.6, 14, 0.6), lacquer('mustard' if k % 3 else 'greenf',
                                                                ('#f5c518' if k % 3 else '#62c24a') if not rain else '#3a4a2a', rough=0.5, coat=0.3),
                             loc=(x, 14, -0.2), bevel=0.25))
            if k % 3 and R.random() < 0.6:
                for j in range(3):
                    put('mid', sphere('flower', 0.35, lacquer('flowerc', '#ffe066'), loc=(x + R.uniform(-1.4, 1.4), 9 + R.uniform(0, 8), 0.3)))
    # trees & huts
    for k in range(int(length / 9)):
        x = -length / 2 + k * 9 + R.uniform(-2, 2)
        if R.random() < 0.55:
            toy_tree(x, 24 + R.uniform(-2, 3), s=R.uniform(1.2, 1.8), kind=R.randrange(3), layer='mid')
        elif not mela:
            hut(x, 26, s=R.uniform(1.2, 1.5), layer='mid')
    # river (behind fields) for road/fields
    if not mela and not slope:
        put('far', board('river', (length + 80, 6, 0.3), lacquer('river', '#3aa0ff' if not rain else '#20304a', rough=0.08, coat=1.0), loc=(0, 34, -0.1)))
    # hills
    for k in range(int(length / 24) + 3):
        x = -length / 2 - 20 + k * 24 + R.uniform(-4, 4)
        h = put('far', sphere('hill', 14, lacquer('hill%d' % (k % 3), (['#7cc96b', '#5fb85a', '#8fd47a'] if not rain else ['#22334a', '#1c2b40', '#26394f'])[k % 3],
                                                    rough=0.55, coat=0.2), loc=(x, 70, -6)))
        h.scale = (1.5, 1, 0.75)
    for k in range(int(length / 16) + 2):
        cloud(-length / 2 + k * 16 + R.uniform(-4, 4), 95, 22 + R.uniform(-3, 5), s=R.uniform(2.2, 3.2), layer='sky')
    put('sky', board('skywall', (length * 3, 1, 200), emission('sky' + variant,
                                                              {'morning': '#9fd8ff', 'day': '#8fd0ff', 'golden': '#ffd59a', 'afternoon': '#bcd7ee',
                                                               'rain_night': '#1a2236'}[variant], 1.0), loc=(0, 130, 40)))
    if mela:
        # stalls with striped canopies
        for k, x in enumerate(range(-int(length / 2) + 6, int(length / 2) - 4, 13)):
            c1, c2 = [(RED, WHT), (YEL, GRN), (BLU, WHT), (PNK, YEL), (ORG, WHT)][k % 5]
            for px in (-4.5, 4.5):
                put('mid', cyl('pole', 0.18, 7, lacquer('pole', '#8a4b22'), loc=(x + px, 12, 3.5)))
            can = put('mid', lathe('canopy', smooth_profile([(0, 6.0), (0.4, 5.6), (1.6, 2.0), (2.0, 0)], 4), segs=24,
                                   mat=radial_bands('stripes%d' % k, [(0, c1), (0.2, c2), (0.4, c1), (0.6, c2), (0.8, c1)], 6.0), loc=(x, 12, 7)))
            can.scale = (1, 0.55, 1)
            put('mid', board('counter', (8, 2.4, 2.6), lacquer('counter' + c1, c1, rough=0.3), loc=(x, 11, 1.3), bevel=0.15))
            for j in range(5):
                random_toy(x - 3 + j * 1.5, 11, 2.6, s=0.8, layer='mid')
        # ferris wheel
        fx = 18
        whl = put('far', lathe('ferris', smooth_profile([(-0.4, 11.5), (0, 12), (0.4, 11.5)], 3), segs=64,
                               mat=lacquer('ferrisr', RED), loc=(fx, 45, 17), rot=(math.pi / 2, 0, 0), cap=False))
        for k in range(12):
            a = k / 12 * 2 * math.pi
            sp = put('far', cyl('spoke', 0.15, 12, lacquer('spoke', WHT), loc=(fx + 6 * math.cos(a), 45, 17 + 6 * math.sin(a)), rot=(0, -a + math.pi / 2, 0)))
            put('far', sphere('car', 1.0, lacquer('car%d' % (k % 4), TOYCOLS[k % 8]), loc=(fx + 12 * math.cos(a), 44.5, 17 + 12 * math.sin(a) - 1.2)))
        for x in (fx - 6, fx + 6):
            leg = put('far', cyl('fleg', 0.4, 19, lacquer('fleg', '#f6efe0'), loc=(x, 46, 8)))
            leg.rotation_euler = (0, 0.32 if x < fx else -0.32, 0)
        # bunting strings
        for k in range(int(length / 6)):
            x = -length / 2 + k * 6
            for j in range(6):
                fl = put('mid', lathe('flag', [(0, 0.6), (0.9, 0.0)], segs=3, mat=lacquer('flag%d' % (j % 5), [RED, YEL, GRN, BLU, PNK][j % 5]),
                                      loc=(x + j, 16, 10.8 - 0.25 * math.sin(j / 5 * math.pi)), rot=(math.pi, 0, 0)))
        # balloons
        for k in range(10):
            x = -length / 2 + 8 + k * length / 10 + R.uniform(-2, 2)
            put('mid', sphere('balloon', 0.8, lacquer('bal%d' % (k % 6), TOYCOLS[k % 8], rough=0.1), loc=(x, 15, 8 + R.uniform(0, 3))))
        # background crowd (peg dolls)
        for k in range(46):
            x = R.uniform(-length / 2, length / 2)
            y = R.uniform(17, 24)
            c = R.choice(TOYCOLS)
            put('mid', lathe('crowd', smooth_profile([(0, 0.7), (0.9, 0.6), (1.7, 0.35), (1.9, 0)], 4), segs=24, mat=lacquer('crowdc' + c, c, rough=0.35),
                             loc=(x, y, 0)))
            put('mid', sphere('crowdh', 0.55, lacquer('skin%d' % (k % 3), ['#e2a06a', '#c98552', '#b97446'][k % 3], rough=0.4), loc=(x, y, 2.35)))
            put('mid', sphere('crowdhair', 0.57, lacquer('hairc', BLK), loc=(x, y + 0.08, 2.5)))
    if slope:
        # a rock at the bottom of the slope + a wooden fence
        rock = put('floor', sphere('rock', 1.6, lacquer('rock' + variant, '#8b8f97' if not rain else '#4a4e58', rough=0.7, coat=0.1), loc=(14, 1.5, 0.4)))
        rock.scale = (1.3, 1, 0.75)
        for k in range(12):
            put('mid', cyl('fence', 0.18, 2.6, lacquer('fencec', '#a0622d'), loc=(-30 + k * 3, 7, 1.3)))
        put('mid', board('rail', (36, 0.3, 0.3), lacquer('fencec', '#a0622d'), loc=(-13.5, 7, 2.0)))
        put('mid', board('rail2', (36, 0.3, 0.3), lacquer('fencec', '#a0622d'), loc=(-13.5, 7, 1.0)))
    # foreground grass tufts & flowers
    for k in range(int(length / 3)):
        x = -length / 2 + k * 3 + R.uniform(-1, 1)
        t = put('fg', lathe('tuft', smooth_profile([(0, 0.5), (0.6, 0.35), (1.6, 0.05), (1.7, 0)], 4), segs=12,
                            mat=lacquer('tuftc' + variant, grass, rough=0.5), loc=(x, -12 + R.uniform(-1, 1), 0)))
        t.scale = (1, 1, R.uniform(0.6, 1.3))
        if R.random() < 0.3 and not rain:
            put('fg', sphere('fgflower', 0.35, lacquer('fgfl%d' % (k % 4), [RED, YEL, PNK, ORG][k % 4]), loc=(x + 0.6, -12, 1.2)))
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    if rain:
        bg.inputs['Color'].default_value = hexcol('#1d2638')
        bg.inputs['Strength'].default_value = 0.35
        sun((-0.2, 0.5, -0.8), 0.25, '#8da2c8')
    else:
        bg.inputs['Color'].default_value = hexcol({'morning': '#cfe8ff', 'day': '#cfe8ff', 'golden': '#ffe2b8', 'afternoon': '#d9e4ee'}[variant])
        bg.inputs['Strength'].default_value = 0.9
        sun((-0.45, 0.4, -0.7) if variant != 'golden' else (-0.7, 0.3, -0.35), 3.2 if variant != 'afternoon' else 2.0,
            {'morning': '#fff1d6', 'day': '#fffaf0', 'golden': '#ffc78a', 'afternoon': '#f3ead8'}[variant])
    bpy.context.scene.world = w
    W = 4320 if length >= 120 else 2880
    return dict(stage_y=0.0, ground_z=0.0,
                cams=dict(wide=dict(loc=(0, -30, 4.6), tgt=(0, 0, 4.6), lens=50, fstop=4.0, W=W, H=1215, sensor=36 * W / 1920 * 1.2),
                          close=dict(loc=(0, -14, 2.3), tgt=(0, 0, 2.3), lens=50, fstop=2.0, W=2560, H=1215, sensor=54)))


def point(loc, power, col, size):
    L = bpy.data.lights.new('pt', 'POINT')
    L.energy = power
    L.color = hexcol(col)[:3]
    L.shadow_soft_size = size
    o = bpy.data.objects.new('pt', L)
    bpy.context.collection.objects.link(o)
    o.location = loc


def sun(direction, strength, col):
    L = bpy.data.lights.new('sun', 'SUN')
    L.energy = strength
    L.color = hexcol(col)[:3]
    L.angle = 0.08
    o = bpy.data.objects.new('sun', L)
    bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()


def area(loc, power, col, size, target=(0, 0, 0)):
    L = bpy.data.lights.new('ar', 'AREA')
    L.energy = power
    L.color = hexcol(col)[:3]
    L.size = size
    o = bpy.data.objects.new('ar', L)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()


SETS = dict(
    bench=set_bench,
    window=set_window,
    road=lambda v: countryside(v, length=150),
    mela=lambda v: countryside(v, length=110, mela=True),
    slope=lambda v: countryside(v, length=90, slope=True),
    fields=lambda v: countryside(v, length=180, fields=True),
)


def render_set(out, name, variant, camname, samples=56):
    LAYERS.clear()
    reset()
    import toylib
    toylib._mats.clear()
    info = SETS[name](variant)
    sc = bpy.context.scene
    cam = info['cams'][camname]
    c = camera(cam['loc'], cam['tgt'], lens=cam['lens'])
    c.data.sensor_fit = 'HORIZONTAL'
    c.data.sensor_width = cam['sensor']
    c.data.dof.use_dof = True
    c.data.dof.focus_distance = (Vector(cam['loc']) - Vector((cam['loc'][0], 0, cam['tgt'][2]))).length
    c.data.dof.aperture_fstop = cam['fstop']
    sc.render.resolution_x, sc.render.resolution_y = cam['W'], cam['H']
    sc.cycles.samples = samples
    bpy.context.view_layer.update()
    sc.render.resolution_percentage = 100
    meta = dict(set=name, variant=variant, cam=camname, W=cam['W'], H=cam['H'], layers=[])
    # stage mapping: ground line at stage depth, pixels per unit
    p0 = project((0, 0, 0))
    p1 = project((1, 0, 0))
    p2 = project((0, 0, 1))
    meta['stage'] = dict(x0=p0[0], y0=p0[1], ppu=p1[0] - p0[0], ppu_z=p0[1] - p2[1])
    # background depth plane (y = 30) mapping for far-away characters (Dada behind bench)
    for dy in (4.0, 8.0):
        q0, q1 = project((0, dy, 0)), project((1, dy, 0))
        meta['stage_y%d' % int(dy)] = dict(x0=q0[0], y0=q0[1], ppu=q1[0] - q0[0])
    if name in ('bench', 'window'):
        LAYERS.setdefault('floor', []).extend(LAYERS.pop('mid', []))
        LAYERS.setdefault('bg', []).extend(LAYERS.pop('sky', []) + LAYERS.pop('far', []))
    else:
        LAYERS.setdefault('bg', []).extend(LAYERS.pop('sky', []) + LAYERS.pop('far', []))
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    order = [l for l in ('bg', 'mid', 'floor', 'fg') if l in LAYERS]
    t0 = time.time()
    for li, layer in enumerate(order):
        for o in sc.objects:
            if o.type in ('MESH', 'CURVE'):
                o.visible_camera = False
        for o in LAYERS[layer]:
            o.visible_camera = True
        sc.render.film_transparent = li > 0
        scale = 60 if layer == 'bg' else 100
        sc.render.resolution_percentage = scale
        path = os.path.join(out, f'{name}_{variant}_{camname}_{layer}.png')
        sc.render.filepath = path
        sc.render.image_settings.color_mode = 'RGBA' if li > 0 else 'RGB'
        bpy.ops.render.render(write_still=True)
        meta['layers'].append(dict(name=layer, file=os.path.basename(path), scale=scale / 100))
        print(name, variant, camname, layer, round(time.time() - t0, 1), flush=True)
    json.dump(meta, open(os.path.join(out, f'{name}_{variant}_{camname}.json'), 'w'), indent=1)


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for spec in sys.argv[2:]:
        name, variant, camname = (spec.split(':') + ['', ''])[:3]
        render_set(out, name, variant or 'day', camname or 'wide', samples=int(os.environ.get('SAMPLES', 28)))
