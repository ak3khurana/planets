"""Storybook print look (ENGINE 4): printed textures, torn paper and folk-art motifs.

The look is mid-century / folk-art picture-book illustration. Its parts:
  * flat cut-paper shapes, sometimes overlapping translucently;
  * a printed grain inside every big shape (sponge mottle, riso speckle) and a soft
    sprayed darkening toward its edges;
  * stacked bands of land with gently torn edges;
  * a small motif library (triangle trees with stripes, ferns, dotted stems, spirals,
    starburst and circle flowers, spike grass, scallop / triangle / key borders,
    arches and domes, a big textured sun disc).

Shared by settings / storybook (the sets), render (cast texture and paper grain), cards
and shadow. Every helper draws on a skia canvas with ordinary colours ('#rrggbb'), so the
global ENGINE 4 grade in art.hexc() applies as usual.

Costs: the textures are pre-rendered once (numpy) and reused. Per frame, render only
blits the paper grain (`paper_grain`, about 1 ms) and one gray mottle per character
(`cast_texture`).
"""
import math
import random

import numpy as np
import skia
from PIL import Image as _PIL

from art import ellipse, fill, hexc, mix, poly, shade, smooth_closed, smooth_open, stroke

N = 512                     # texture tile size (tiles repeat seamlessly)
_CACHE = {}
NEAREST = skia.SamplingOptions()
LINEAR = skia.SamplingOptions(skia.FilterMode.kLinear)


# ------------------------------------------------------------------ noise (numpy, cached)
def _value_noise(n, cells, seed):
    """Seamless value noise in 0..1 (n x n): a random cells x cells grid, smoothly upsampled."""
    rng = np.random.default_rng(abs(int(seed)))
    g = (rng.random((cells, cells)) * 255).astype(np.uint8)
    big = _PIL.fromarray(np.tile(g, (3, 3))).resize((3 * n, 3 * n), _PIL.BICUBIC)
    return np.asarray(big, dtype=np.float32)[n:2 * n, n:2 * n] / 255.0


def _smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(kind="sponge", seed=0, n=N):
    """0..1 float tile. kinds:
    sponge  mottled dry-sponge print: blotches with soft holes
    riso    flat screen print: fine ink speckle, gentle unevenness, sparse paper specks (big areas)
    grain   fine riso speckle
    cloud   large, soft blotches (sprayed paint)
    paper   paper fibre: fine grain over a faint low-frequency tooth"""
    key = ("noise", kind, seed, n)
    if key in _CACHE:
        return _CACHE[key]
    seed = abs(int(seed))
    rng = np.random.default_rng(seed + 101)
    if kind == "sponge":
        v = 0.5 * _value_noise(n, 10, seed) + 0.3 * _value_noise(n, 22, seed + 1) + 0.2 * _value_noise(n, 48, seed + 2)
        v = _smoothstep(0.25, 0.75, v)
        g = rng.random((n, n)).astype(np.float32)
        v = 0.82 * v + 0.18 * g
    elif kind == "grain":
        g = rng.normal(0.5, 0.22, (n, n)).astype(np.float32)
        g = np.asarray(_PIL.fromarray((np.clip(g, 0, 1) * 255).astype(np.uint8)).resize((n // 2, n // 2), _PIL.BILINEAR)
                       .resize((n, n), _PIL.BICUBIC), dtype=np.float32) / 255.0
        v = 0.6 * g + 0.4 * rng.random((n, n)).astype(np.float32)
    elif kind == "cloud":
        v = 0.65 * _value_noise(n, 4, seed) + 0.35 * _value_noise(n, 9, seed + 3)
        v = _smoothstep(0.2, 0.8, v)
    elif kind == "riso":
        # flat riso / screen print: mid-gray (no change under kOverlay) with a fine ink speckle, a
        # gentle low-frequency unevenness and sparse light specks where the paper shows through
        fine = rng.normal(0.0, 1.0, (n, n)).astype(np.float32)
        fine = np.asarray(_PIL.fromarray(((np.clip(fine, -3, 3) + 3) / 6 * 255).astype(np.uint8))
                          .resize((n // 2, n // 2), _PIL.BILINEAR).resize((n, n), _PIL.BICUBIC), dtype=np.float32) / 255.0 - 0.5
        low = 0.6 * _value_noise(n, 8, seed) + 0.4 * _value_noise(n, 20, seed + 1) - 0.5
        v = 0.5 + 0.5 * fine + 0.1 * low
        speck = rng.random((n, n)) > 0.988
        v = np.where(speck, 0.5 + 0.5 * rng.random((n, n)), v)
        v = np.clip(v, 0, 1).astype(np.float32)
        _CACHE[key] = v
        return v
    elif kind == "cast":
        v = 0.6 * _value_noise(n, 8, seed) + 0.25 * _value_noise(n, 20, seed + 6) + 0.15 * _value_noise(n, 60, seed + 7)
        v = _smoothstep(0.2, 0.8, v)
    else:  # paper
        v = 0.25 * _value_noise(n, 6, seed) + 0.25 * _value_noise(n, 40, seed + 4) + 0.5 * rng.random((n, n)).astype(np.float32)
    v = (v - v.min()) / max(1e-6, v.max() - v.min())
    _CACHE[key] = v.astype(np.float32)
    return _CACHE[key]


def _tiled(v, h, w, ox=0, oy=0):
    n = v.shape[0]
    reps = (h + oy) // n + 2, (w + ox) // n + 2
    return np.tile(v, reps)[oy:oy + h, ox:ox + w]


def gray_tile(kind="sponge", lo=0.85, seed=0):
    """An opaque gray image tile, values lo..1 (for kModulate darkening that keeps alpha)."""
    key = ("gray", kind, lo, seed)
    if key not in _CACHE:
        v = noise(kind, seed)
        a = ((lo + (1 - lo) * v) * 255).astype(np.uint8)
        _CACHE[key] = skia.Image.fromarray(np.ascontiguousarray(a), colorType=skia.kGray_8_ColorType)
    return _CACHE[key]


def alpha_tile(kind="grain", lo=0.35, seed=0):
    """An alpha-only tile, alpha lo..1 (speckle mask for sprayed paint, used with kDstIn)."""
    key = ("alpha", kind, lo, seed)
    if key not in _CACHE:
        v = noise(kind, seed)
        a = ((lo + (1 - lo) * v) * 255).astype(np.uint8)
        _CACHE[key] = skia.Image.fromarray(np.ascontiguousarray(a), colorType=skia.kAlpha_8_ColorType)
    return _CACHE[key]


def overlay_tile(kind="sponge", seed=0):
    """A gray tile centred on mid-gray (for kOverlay: textures mid-tones, leaves white/black alone)."""
    key = ("ovl", kind, seed)
    if key not in _CACHE:
        v = noise(kind, seed)
        a = (v * 255).astype(np.uint8)
        _CACHE[key] = skia.Image.fromarray(np.ascontiguousarray(a), colorType=skia.kGray_8_ColorType)
    return _CACHE[key]


def tile_shader(img, scale=1.0, dx=0.0, dy=0.0, sampling=LINEAR):
    m = skia.Matrix()
    m.setScale(scale, scale)
    m.postTranslate(dx, dy)
    return img.makeShader(skia.TileMode.kRepeat, skia.TileMode.kRepeat, sampling, m)


# ------------------------------------------------------------------ printing a shape
def print_texture(c, path, strength=0.3, kind="sponge", scale=1.0, seed=0):
    """Overprint a texture inside `path` (kOverlay: mid-tones mottle, pure white/black stay clean)."""
    if strength <= 0:
        return
    seed = abs(int(seed))
    c.save()
    c.clipPath(path, doAntiAlias=True)
    p = skia.Paint()
    p.setShader(tile_shader(overlay_tile(kind, seed % 3), scale, dx=seed * 97 % 512, dy=seed * 53 % 512))
    p.setAlphaf(min(1.0, strength))
    p.setBlendMode(skia.BlendMode.kOverlay)
    c.drawPaint(p)
    c.restore()


def spray(c, path, col, width=60.0, alpha=0.35, seed=0, speckle=True, kind="grain"):
    """Soft sprayed paint darkening a shape toward its edges (inside the shape only), speckled
    like an airbrush or sponge."""
    b = path.getBounds()
    c.save()
    c.clipPath(path, doAntiAlias=True)
    c.saveLayer(b)
    c.drawPath(path, stroke(col, width, alpha, blur=width * 0.32))
    if speckle:
        p = skia.Paint()
        seed = abs(int(seed))
        p.setShader(tile_shader(alpha_tile(kind, 0.25 if kind == "grain" else 0.05, seed % 2), 1.0, dx=seed * 31 % 512,
                                dy=seed * 43 % 512))
        p.setBlendMode(skia.BlendMode.kDstIn)
        c.drawPaint(p)
    c.restore()
    c.restore()


def spray_band(c, path, x0, x1, y0, y1, col, alpha=0.35, seed=0, kind="grain"):
    """Sprayed colour fading from y0 (strong) to y1 (none), inside `path`, speckled (kind="sponge":
    a mottled spray, like a dry sponge)."""
    c.save()
    c.clipPath(path, doAntiAlias=True)
    c.saveLayer(skia.Rect.MakeLTRB(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)))
    c.drawRect(skia.Rect.MakeLTRB(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)),
               fill(shader=skia.GradientShader.MakeLinear([skia.Point(0, y0), skia.Point(0, y1)],
                                                          [hexc(col, alpha), hexc(col, 0.0)])))
    p = skia.Paint()
    seed = abs(int(seed))
    p.setShader(tile_shader(alpha_tile(kind, 0.2 if kind == "grain" else 0.0, seed % 2), 1.0, dx=seed * 37 % 512,
                            dy=seed * 41 % 512))
    p.setBlendMode(skia.BlendMode.kDstIn)
    c.drawPaint(p)
    c.restore()
    c.restore()


def tex_fill(c, path, col, tex=0.3, kind="sponge", scale=1.0, seed=0, edge=0.0, edge_col=None, edge_w=None,
             alpha=1.0, blend=None):
    """A printed flat shape: flat colour, a mottled print texture inside, and (edge > 0) a soft
    sprayed darkening toward its edges. blend=kMultiply gives the translucent overlap look."""
    c.drawPath(path, fill(col, alpha=alpha, blend=blend))
    if tex > 0:
        print_texture(c, path, tex * (0.6 + 0.4 * alpha), kind, scale, seed)
    if edge > 0:
        b = path.getBounds()
        w = edge_w if edge_w is not None else max(14.0, min(b.width(), b.height()) * 0.35)
        spray(c, path, edge_col or shade(col, -0.35), w, edge, seed)


# ------------------------------------------------------------------ torn paper
def torn_points(x0, x1, y_fn, seed=0, step=7.0, rough=2.4):
    """Points along a torn paper edge: the gentle line y_fn(x) plus small irregular notches."""
    rnd = random.Random(seed)
    pts = []
    x = x0
    drift = 0.0
    while x <= x1 + step:
        drift = 0.6 * drift + rnd.uniform(-rough, rough)
        notch = rnd.uniform(-rough * 1.6, rough * 0.6) if rnd.random() < 0.08 else 0.0
        pts.append((x, y_fn(x) + drift + notch))
        x += step * rnd.uniform(0.6, 1.3)
    return pts


def torn_band(x0, x1, y_fn, bottom, seed=0, rough=2.4, step=7.0):
    """A band of torn paper: torn top edge, straight down to `bottom`. Returns (path, edge points)."""
    pts = torn_points(x0, x1, y_fn, seed, step, rough)
    p = skia.Path()
    p.moveTo(*pts[0])
    for pt in pts[1:]:
        p.lineTo(*pt)
    p.lineTo(pts[-1][0], bottom)
    p.lineTo(pts[0][0], bottom)
    p.close()
    return p, pts


def paper_edge(c, pts, col="#fbf1dc", alpha=0.5, w=2.2, dy=1.2):
    """The light fibre line along a torn paper edge."""
    p = skia.Path()
    p.moveTo(pts[0][0], pts[0][1] + dy)
    for (x, y) in pts[1:]:
        p.lineTo(x, y + dy)
    c.drawPath(p, stroke(col, w, alpha))


def wave_fn(y, amp, seed, waves=((520, 0.55), (260, 0.3), (130, 0.15))):
    """A gentle rolling line y(x) (deterministic per seed)."""
    rnd = random.Random(seed)
    k = [(f * rnd.uniform(0.8, 1.2), rnd.uniform(0, 6.283), a) for f, a in waves]
    return lambda x: y - amp * sum(a * math.sin(x / f + p) for f, p, a in k)


def band(c, x0, x1, y_fn, col, bottom, seed=0, tex=0.32, top_spray=0.0, spray_col=None, spray_h=90.0,
         edge=True, edge_col="#fbf1dc", rough=2.4, alpha=1.0, blend=None, kind="sponge", spray_kind="grain"):
    """A stacked land band (torn top edge, printed texture, darker sprayed top). Returns the edge points."""
    path, pts = torn_band(x0, x1, y_fn, bottom, seed, rough)
    tex_fill(c, path, col, tex=tex, kind=kind, seed=seed, alpha=alpha, blend=blend)
    if top_spray > 0:
        ymin = min(y for _, y in pts)
        spray_band(c, path, x0, x1, ymin - 4, ymin + spray_h, spray_col or shade(col, -0.3), top_spray, seed, spray_kind)
    if edge:
        paper_edge(c, pts, edge_col, 0.45)
    return pts


# ------------------------------------------------------------------ motifs
def tri_tree(c, x, y, h, col, stripe=None, trunk="#6b4a34", tiers=3, w=None, alpha=1.0, seed=0, tex=0.25):
    """Folk triangle tree: stacked triangles (cut paper), with light stripes."""
    w = w or h * 0.42
    th = h * 0.14
    c.drawRect(skia.Rect.MakeLTRB(x - w * 0.07, y - th - 2, x + w * 0.07, y), fill(trunk, alpha=alpha))
    top = y - h
    for i in range(tiers):
        f0 = i / tiers
        f1 = (i + 1.4) / tiers
        yt = top + (h - th) * f0 * 0.82
        yb = top + (h - th) * min(1.0, f1 * 0.82 + 0.18)
        ww = w * (0.55 + 0.45 * (i + 1) / tiers)
        tri = poly([(x, yt), (x + ww / 2, yb), (x - ww / 2, yb)])
        tex_fill(c, tri, col, tex=tex, seed=seed + i, alpha=alpha)
        if stripe:
            for k in range(1, 4):
                yy = yt + (yb - yt) * (0.25 + 0.22 * k)
                half = ww / 2 * (yy - yt) / (yb - yt) * 0.78
                c.drawLine(x - half, yy, x + half, yy, stroke(stripe, max(1.2, h * 0.012), 0.75 * alpha))


def striped_cone(c, x, y, h, w, col, stripe, alpha=1.0, seed=0, n=5, vertical=False):
    """A tall triangle tree with horizontal (or a centre-rib) stripe pattern."""
    tri = poly([(x, y - h), (x + w / 2, y), (x - w / 2, y)])
    tex_fill(c, tri, col, tex=0.25, seed=seed, alpha=alpha)
    if vertical:
        c.drawLine(x, y - h * 0.92, x, y, stroke(stripe, max(1.5, w * 0.05), 0.8 * alpha))
        for k in range(1, n + 1):
            yy = y - h + h * k / (n + 1)
            half = w / 2 * (yy - (y - h)) / h * 0.8
            c.drawLine(x, yy + half * 0.25, x - half, yy - half * 0.35, stroke(stripe, max(1.2, w * 0.035), 0.8 * alpha))
            c.drawLine(x, yy + half * 0.25, x + half, yy - half * 0.35, stroke(stripe, max(1.2, w * 0.035), 0.8 * alpha))
    else:
        for k in range(1, n + 1):
            yy = y - h + h * k / (n + 1)
            half = w / 2 * (yy - (y - h)) / h * 0.86
            c.drawLine(x - half, yy, x + half, yy, stroke(stripe, max(1.5, h * 0.018), 0.8 * alpha))


def leaf_path(x, y, length, width, ang):
    """A pointed leaf from (x, y) at angle ang (degrees, 0 = up)."""
    a = math.radians(ang)
    ux, uy = math.sin(a), -math.cos(a)
    nx, ny = -uy, ux
    tip = (x + ux * length, y + uy * length)
    m1 = (x + ux * length * 0.45 + nx * width, y + uy * length * 0.45 + ny * width)
    m2 = (x + ux * length * 0.45 - nx * width, y + uy * length * 0.45 - ny * width)
    p = skia.Path()
    p.moveTo(x, y)
    p.quadTo(m1[0], m1[1], tip[0], tip[1])
    p.quadTo(m2[0], m2[1], x, y)
    p.close()
    return p


def fern(c, x, y, h, col, lean=0.0, alpha=1.0, seed=0, w=None):
    """A fern frond: a curving stem with alternating leaflets shrinking to the tip."""
    w = w or h * 0.12
    pts = []
    for i in range(9):
        u = i / 8
        pts.append((x + lean * h * u * u, y - h * u))
    c.drawPath(smooth_open(pts), stroke(col, max(1.4, h * 0.018), alpha))
    n = 9
    for i in range(1, n):
        u = i / n
        px_, py_ = x + lean * h * u * u, y - h * u
        L = w * (1.15 - u * 0.8) * 1.6
        ang = math.degrees(math.atan2(2 * lean * h * u, h))
        for s in (-1, 1):
            c.drawPath(leaf_path(px_, py_, L, L * 0.3, ang + s * 58), fill(col, alpha=alpha))


def dot_stem(c, x, y, h, col, dot_col=None, lean=0.0, n=6, r=None, alpha=1.0, head=True):
    """A thin stem with dots along it and a round seed-head (folk 'dotted stem')."""
    r = r or max(2.0, h * 0.03)
    pts = [(x + lean * h * (i / 6) ** 2, y - h * i / 6) for i in range(7)]
    c.drawPath(smooth_open(pts), stroke(col, max(1.2, r * 0.6), alpha))
    dc = dot_col or col
    for i in range(1, n + 1):
        u = i / (n + 1)
        px_, py_ = x + lean * h * u * u, y - h * u
        side = -1 if i % 2 else 1
        c.drawCircle(px_ + side * r * 2.2, py_, r * (1.1 - 0.4 * u), fill(dc, alpha=alpha))
    if head:
        c.drawCircle(pts[-1][0], pts[-1][1], r * 2.4, fill(dc, alpha=alpha))


def spiral(c, x, y, r, col, w=2.5, turns=2.2, alpha=1.0, flip=1):
    p = skia.Path()
    n = 60
    for i in range(n + 1):
        u = i / n
        a = u * turns * 2 * math.pi
        rr = r * (1 - u * 0.92)
        px_, py_ = x + flip * math.cos(a) * rr, y + math.sin(a) * rr
        if i == 0:
            p.moveTo(px_, py_)
        else:
            p.lineTo(px_, py_)
    c.drawPath(p, stroke(col, w, alpha))


def curl_stem(c, x, y, h, col, w=3.0, alpha=1.0, flip=1):
    """A stem that ends in a fiddlehead curl."""
    c.drawPath(smooth_open([(x, y), (x + flip * h * 0.08, y - h * 0.5), (x, y - h * 0.85)]), stroke(col, w, alpha))
    spiral(c, x + flip * h * 0.09, y - h * 0.88, h * 0.1, col, w, 1.4, alpha, flip)


def star_flower(c, x, y, r, col, center=None, n=12, inner=0.5, alpha=1.0, ring=None):
    """Starburst flower: pointed rays around a round centre."""
    pts = []
    for i in range(n * 2):
        a = math.pi * i / n
        rr = r if i % 2 == 0 else r * inner
        pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    c.drawPath(poly(pts), fill(col, alpha=alpha))
    if ring:
        c.drawCircle(x, y, r * inner * 0.95, fill(ring, alpha=alpha))
    c.drawCircle(x, y, r * inner * 0.6, fill(center or shade(col, -0.3), alpha=alpha))


def circle_flower(c, x, y, r, col, ring=None, center=None, spokes=8, alpha=1.0, spoke_col=None):
    """Folk circle flower: a disc with radial lines and a ring."""
    c.drawCircle(x, y, r, fill(col, alpha=alpha))
    if ring:
        c.drawCircle(x, y, r * 0.78, stroke(ring, max(1.2, r * 0.12), alpha))
    sc_ = spoke_col or shade(col, -0.35)
    for i in range(spokes):
        a = math.pi * 2 * i / spokes
        c.drawLine(x + math.cos(a) * r * 0.22, y + math.sin(a) * r * 0.22, x + math.cos(a) * r * 0.62,
                   y + math.sin(a) * r * 0.62, stroke(sc_, max(1.0, r * 0.08), alpha))
    c.drawCircle(x, y, r * 0.2, fill(center or sc_, alpha=alpha))


def tulip(c, x, y, r, col, alpha=1.0):
    """Folk tulip head (three pointed petals)."""
    p = skia.Path()
    p.moveTo(x - r, y - r * 0.2)
    p.lineTo(x - r * 0.55, y - r * 1.1)
    p.lineTo(x - r * 0.2, y - r * 0.45)
    p.lineTo(x, y - r * 1.25)
    p.lineTo(x + r * 0.2, y - r * 0.45)
    p.lineTo(x + r * 0.55, y - r * 1.1)
    p.lineTo(x + r, y - r * 0.2)
    p.quadTo(x, y + r * 0.9, x - r, y - r * 0.2)
    p.close()
    c.drawPath(p, fill(col, alpha=alpha))


def stem_flower(c, x, y, h, col, kind="circle", stem="#5f7f3f", alpha=1.0, lean=0.0, r=None, accent=None):
    """A flower on a stem with two leaves; kind: circle | star | tulip | dot."""
    r = r or h * 0.16
    tx, ty = x + lean * h, y - h
    c.drawPath(smooth_open([(x, y), (x + lean * h * 0.3, y - h * 0.5), (tx, ty)]), stroke(stem, max(1.4, h * 0.025), alpha))
    for s, u in ((-1, 0.35), (1, 0.55)):
        px_, py_ = x + lean * h * u * u, y - h * u
        c.drawPath(leaf_path(px_, py_, h * 0.22, h * 0.05, s * 55), fill(stem, alpha=alpha))
    if kind == "star":
        star_flower(c, tx, ty, r, col, accent, alpha=alpha)
    elif kind == "tulip":
        tulip(c, tx, ty, r, col, alpha=alpha)
    elif kind == "dot":
        c.drawCircle(tx, ty, r * 0.7, fill(col, alpha=alpha))
        c.drawCircle(tx, ty, r * 0.35, fill(accent or shade(col, -0.3), alpha=alpha))
    else:
        circle_flower(c, tx, ty, r, col, ring=accent, alpha=alpha)


def spike_grass(c, x0, x1, y_fn, h, col, density=0.9, seed=0, h_var=0.5, w=None, alpha=1.0, lean=0.12):
    """A row of tall, thin spikes (one path, cheap)."""
    rnd = random.Random(seed)
    w = w or max(3.0, h * 0.07)
    p = skia.Path()
    x = x0
    while x < x1:
        hh = h * (1 - h_var + h_var * rnd.random())
        yb = y_fn(x) if callable(y_fn) else y_fn
        ww = w * rnd.uniform(0.7, 1.2)
        lx = rnd.uniform(-lean, lean) * hh
        p.moveTo(x - ww / 2, yb)
        p.lineTo(x + lx, yb - hh)
        p.lineTo(x + ww / 2, yb)
        p.close()
        x += ww * rnd.uniform(0.55, 1.25) / density
    c.drawPath(p, fill(col, alpha=alpha))


def scallops(c, x0, x1, y, r, col, down=True, alpha=1.0, ring=None):
    """A row of half-circles (scallop border)."""
    p = skia.Path()
    x = x0
    while x < x1:
        p.addArc(skia.Rect.MakeLTRB(x, y - r, x + 2 * r, y + r), 0 if down else 180, 180)
        x += 2 * r
    c.drawPath(p, fill(col, alpha=alpha))
    if ring:
        x = x0
        while x < x1:
            c.drawCircle(x + r, y + (r * 0.35 if down else -r * 0.35), r * 0.25, fill(ring, alpha=alpha))
            x += 2 * r


def tri_border(c, x0, x1, y, h, col, alpha=1.0, down=True, gap=0.0):
    """A row of triangles (zigzag border)."""
    p = skia.Path()
    x = x0
    w = h * 1.1
    while x < x1:
        if down:
            p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w / 2, y + h)
        else:
            p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w / 2, y - h)
        p.close()
        x += w + gap
    c.drawPath(p, fill(col, alpha=alpha))


def key_border(c, x0, x1, y, h, col, alpha=1.0):
    """Greek-key (meander) border on a band of height h whose top is y."""
    u = h / 5.0
    x = x0
    p = skia.Path()
    while x < x1:
        # one meander unit, 6u wide
        pts = [(x, y + 5 * u), (x, y), (x + 4 * u, y), (x + 4 * u, y + 3 * u), (x + 2 * u, y + 3 * u),
               (x + 2 * u, y + 2 * u), (x + 3 * u, y + 2 * u), (x + 3 * u, y + u), (x + u, y + u),
               (x + u, y + 5 * u), (x + 6 * u, y + 5 * u)]
        p.moveTo(*pts[0])
        for pt in pts[1:]:
            p.lineTo(*pt)
        x += 6 * u
    c.drawPath(p, stroke(col, max(1.5, u * 0.7), alpha, cap=skia.Paint.kButt_Cap, join=skia.Paint.kMiter_Join))


def diamonds(c, x0, x1, y, h, col, alpha=1.0, gap=None):
    p = skia.Path()
    w = h * 0.7
    gap = gap if gap is not None else w * 0.6
    x = x0
    while x < x1:
        p.moveTo(x + w / 2, y); p.lineTo(x + w, y + h / 2); p.lineTo(x + w / 2, y + h); p.lineTo(x, y + h / 2); p.close()
        x += w + gap
    c.drawPath(p, fill(col, alpha=alpha))


def arch_path(x, y, w, h, pointed=False):
    """A doorway/window arch standing on (x, y): w wide, h tall."""
    p = skia.Path()
    r = w / 2
    p.moveTo(x - r, y)
    p.lineTo(x - r, y - h + r)
    if pointed:
        p.quadTo(x - r, y - h + r * 0.1, x, y - h)
        p.quadTo(x + r, y - h + r * 0.1, x + r, y - h + r)
    else:
        p.arcTo(skia.Rect.MakeLTRB(x - r, y - h, x + r, y - h + 2 * r), 180, 180, False)
    p.lineTo(x + r, y)
    p.close()
    return p


def dome(c, x, y, r, col, rib=None, alpha=1.0, seed=0):
    """Half-dome sitting on y with ribs."""
    p = skia.Path()
    p.addArc(skia.Rect.MakeLTRB(x - r, y - r, x + r, y + r), 180, 180)
    p.close()
    tex_fill(c, p, col, tex=0.25, seed=seed, alpha=alpha)
    if rib:
        for k in range(1, 6):
            a = math.pi * k / 6
            q = skia.Path()
            q.moveTo(x, y - r)
            q.quadTo(x - math.cos(a) * r * 1.05, y - r * 0.55, x - math.cos(a) * r, y)
            c.drawPath(q, stroke(rib, max(1.2, r * 0.04), 0.8 * alpha))


def sun_disc(c, x, y, r, col, rim=None, inner=None, seed=0, alpha=1.0, tex=0.38):
    """A big printed sun or moon disc: flat, mottled, darker sprayed rim, a translucent inner disc."""
    p = skia.Path()
    p.addCircle(x, y, r)
    tex_fill(c, p, col, tex=tex, seed=seed, edge=0.32, edge_col=rim or shade(col, -0.25), edge_w=r * 0.5, alpha=alpha)
    if inner:
        q = skia.Path()
        q.addCircle(x - r * 0.12, y - r * 0.1, r * 0.72)
        c.drawPath(q, fill(inner, alpha=0.28 * alpha))


def folk_star(c, x, y, r, col, alpha=1.0, points=4):
    pts = []
    for i in range(points * 2):
        a = math.pi * i / points - math.pi / 2
        rr = r if i % 2 == 0 else r * 0.28
        pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    c.drawPath(poly(pts), fill(col, alpha=alpha))


def lollipop_tree(c, x, y, r, col, trunk="#6b4a34", dots=None, seed=0, alpha=1.0, tex=0.3, trunk_h=None, edge=0.3,
                  spokes=None, kind="sponge"):
    """Round folk tree: a printed disc canopy (sprayed edge, dots) on a thin trunk; spokes=colour adds a
    radial folk motif (a ring and rays) inside the canopy."""
    th = trunk_h if trunk_h is not None else r * 1.1
    c.drawPath(poly([(x - r * 0.09, y), (x - r * 0.05, y - th - r * 0.3), (x + r * 0.05, y - th - r * 0.3),
                     (x + r * 0.09, y)]), fill(trunk, alpha=alpha))
    p = skia.Path()
    p.addCircle(x, y - th - r * 0.85, r)
    tex_fill(c, p, col, tex=tex, kind=kind, seed=seed, edge=edge, edge_w=r * 0.6, alpha=alpha)
    if spokes:
        cy_ = y - th - r * 0.85
        c.drawCircle(x, cy_, r * 0.72, stroke(spokes, max(1.0, r * 0.07), 0.8 * alpha))
        for i in range(8):
            a = math.pi * i / 4 + 0.2
            c.drawLine(x + math.cos(a) * r * 0.16, cy_ + math.sin(a) * r * 0.16, x + math.cos(a) * r * 0.56,
                       cy_ + math.sin(a) * r * 0.56, stroke(spokes, max(1.0, r * 0.06), 0.8 * alpha))
        c.drawCircle(x, cy_, r * 0.1, fill(spokes, alpha=0.8 * alpha))
    if dots:
        rnd = random.Random(seed)
        for _ in range(int(5 + r / 8)):
            a = rnd.uniform(0, 2 * math.pi)
            d = rnd.uniform(0.15, 0.78) * r
            c.drawCircle(x + math.cos(a) * d, y - th - r * 0.85 + math.sin(a) * d, max(1.5, r * 0.06), fill(dots, alpha=0.9 * alpha))


def folk_cloud(scale=1.0, col="#fbf1dc", col2=None, seed=0, alpha=0.96):
    """A flat cut-paper cloud image: lobes on a flat base, a second translucent cloud overlapping it
    (a third tone where they overlap), printed texture. Returns a skia.Image."""
    rnd = random.Random(seed)
    w, h = int(440 * scale), int(190 * scale)
    pad = int(30 * scale)
    surf = skia.Surface(w + 2 * pad, h + 2 * pad)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.translate(pad, pad)

    def shape(x0, x1, base, top):
        p = skia.Path()
        n = rnd.randint(3, 4)
        for i in range(n):
            u = (i + 0.5) / n
            cx = x0 + (x1 - x0) * u
            r = (base - top) * rnd.uniform(0.5, 0.72) * (1.18 if 0 < i < n - 1 else 0.9)
            p.addCircle(cx, base - r * 0.55, r)
        p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0 - 10 * scale, base - h * 0.2, x1 + 10 * scale, base), h * 0.1, h * 0.1))
        u_ = skia.Op(p, skia.Path(), skia.PathOp.kUnion_PathOp) or p
        q = skia.Path()
        q.addRect(skia.Rect.MakeLTRB(-pad, -pad, w + pad, base))
        return skia.Op(u_, q, skia.PathOp.kIntersect_PathOp) or u_

    a = shape(w * 0.02, w * 0.72, h * 0.95, h * 0.08)
    b = shape(w * 0.32, w * 0.98, h * 0.98, h * 0.3)
    tex_fill(c, a, col, tex=0.16, seed=seed, alpha=alpha)
    c2 = col2 or shade(col, -0.08)
    tex_fill(c, b, c2, tex=0.16, seed=seed + 1, alpha=0.88 * alpha)
    return surf.makeImageSnapshot()


# ------------------------------------------------------------------ whole-layer print pass
def print_image(img, strength=0.035, grain=0.03, seed=0, scale=1, kind="sponge"):
    """One-time print pass over a baked layer image: a gentle mottle (`kind`: sponge, or riso for a
    finer, flatter print) and fine grain in every painted pixel (alpha kept). Returns a new image."""
    a = np.array(img, copy=True)              # premultiplied, the image's own channel order
    h, w = a.shape[:2]
    sp = _tiled(noise(kind, seed % 3), h, w, seed * 37 % N, seed * 61 % N)
    gr = _tiled(noise("grain", seed + 5), h, w, seed * 17 % N, seed * 29 % N)
    m = 1.0 + strength * (sp - 0.5) * 2.0 + grain * (gr - 0.5) * 2.0
    rgb = a[..., :3].astype(np.float32) * m[..., None]
    al = a[..., 3:4].astype(np.float32)
    a[..., :3] = np.minimum(rgb, al).clip(0, 255).astype(np.uint8)
    return skia.Image.fromarray(np.ascontiguousarray(a), colorType=img.colorType(), alphaType=skia.kPremul_AlphaType)


# ------------------------------------------------------------------ per-frame: paper grain + cast texture
def paper_grain(w=1920, h=1080, strength=1.0):
    """A full-frame premultiplied speckle image (warm dark fibres, a few light specks) for SrcOver:
    the blit costs about 1 ms (same pixel format as the render surface)."""
    key = ("paper", w, h, strength)
    if key not in _CACHE:
        v = _tiled(noise("paper", 7), h, w)
        g = _tiled(noise("grain", 8), h, w)
        dark = np.clip((v - 0.55) / 0.45, 0, 1) * 0.07 * strength + np.clip((g - 0.8) / 0.2, 0, 1) * 0.04 * strength
        light = np.clip((0.12 - g) / 0.12, 0, 1) * 0.03 * strength
        a = dark + light
        dk, lt = (58, 40, 30), (255, 248, 232)          # warm ink, paper white (RGB)
        out = np.zeros((h, w, 4), np.float32)
        for i, ch in enumerate((2, 1, 0)):             # BGRA, premultiplied
            out[..., i] = dark * dk[ch] + light * lt[ch]
        out[..., 3] = a * 255
        _CACHE[key] = skia.Image.fromarray(np.ascontiguousarray(out.clip(0, 255).astype(np.uint8)),
                                           colorType=skia.kBGRA_8888_ColorType, alphaType=skia.kPremul_AlphaType)
    return _CACHE[key]


PAPER_STRENGTH = 0.22        # ENGINE 4 frames: kept light; the texture lives inside the shapes


def draw_paper_grain(c, strength=1.0):
    """Blit the paper grain over the whole frame (device space)."""
    c.save()
    c.resetMatrix()
    c.drawImage(paper_grain(1920, 1080, strength), 0, 0)
    c.restore()


_MOD = skia.Paint()
_MOD.setBlendMode(skia.BlendMode.kModulate)


def cast_texture(c, rect, seed=0, lo=0.9):
    """Inside a character's own layer: modulate a soft printed mottle (values lo..1) over its pixels.
    Alpha is kept, so only the character is touched; the mottle is low-frequency, so eye whites and
    faces stay clean (no speckle), and it is anchored to the character (it moves with it)."""
    img = gray_tile("cast", lo, 3)
    sx, sy = (seed * 131) % 200, (seed * 71) % 200
    sw = 300.0
    sh = min(300.0, sw * rect.height() / max(1.0, rect.width()))
    c.drawImageRect(img, skia.Rect.MakeXYWH(sx, sy, sw, sh), rect, LINEAR, _MOD)


def cast_tile():
    """The character print tile (Gray_8, centred on mid-gray for kOverlay): a soft low-frequency
    sponge mottle with a fine riso speckle."""
    key = ("cast_tile",)
    if key not in _CACHE:
        v = 0.5 + 0.55 * (noise("cast", 3) - 0.5) + 0.9 * (noise("riso", 4) - 0.5)
        a = (np.clip(v, 0, 1) * 255).astype(np.uint8)
        _CACHE[key] = skia.Image.fromarray(np.ascontiguousarray(a), colorType=skia.kGray_8_ColorType)
    return _CACHE[key]


_ATOP = skia.Paint()
_ATOP.setBlendMode(skia.BlendMode.kSrcATop)
CAST_STRENGTH = 0.18


def char_bounds(ch):
    """Tight local bounds of a character over a few poses (arms down, waving, cheering), measured once
    from its pixels and cached, padded for motion."""
    key = ("bounds", ch.id)
    if key in _CACHE:
        return _CACHE[key]
    from characters import Pose
    w, h = 1600, 1800
    ox, oy = w // 2, h - 300
    surf = skia.Surface(w, h)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.translate(ox, oy)
    for arms in (None, (20, 150), (150, 150), (160, 20), (60, 60)):
        for emo in ("happy", "sad"):
            p = Pose(t=0.3, emotion=emo)
            if arms:
                p.arm_l, p.arm_r = arms
            ch.draw(c, p)
    a = np.asarray(surf.makeImageSnapshot())[..., 3]
    ys, xs = np.nonzero(a > 8)
    pad = 36
    r = skia.Rect.MakeLTRB(xs.min() - ox - pad, ys.min() - oy - pad, xs.max() - ox + pad, ys.max() - oy + pad)
    hw = max(-r.left(), r.right())            # symmetric: characters are drawn mirrored when facing left
    r = skia.Rect.MakeLTRB(-hw, r.top(), hw, r.bottom())
    _CACHE[key] = r
    return r


def _cast_paint(k):
    key = ("cast_paint", k)
    if key not in _CACHE:
        p = skia.Paint()
        p.setShader(cast_tile().makeShader(skia.TileMode.kRepeat, skia.TileMode.kRepeat, NEAREST))
        p.setBlendMode(skia.BlendMode.kOverlay)
        p.setAlphaf(k)
        _CACHE[key] = p
    return _CACHE[key]


def print_char(c, ch, pose, seed=0, strength=None):
    """Draw a character (ch.draw(c, pose)) with a printed texture inside its own fills.

    The texture is overlaid (kOverlay), which leaves near-white and near-black alone, so eye whites,
    pupils and ink lines stay clean; mid-tone fills take the mottle. It is anchored to the character
    (local coordinates), so it moves with them. Cost: two small layers over the character's own
    bounds (char_bounds), about 1.5-3 ms per character at full size."""
    k = CAST_STRENGTH if strength is None else strength
    if k <= 0:
        ch.draw(c, pose)
        return
    rect = char_bounds(ch)
    c.saveLayer(rect, None)
    ch.draw(c, pose)
    c.saveLayer(skia.Canvas.SaveLayerRec(rect, _ATOP, None, skia.Canvas.kInitWithPrevious_SaveLayerFlag))
    p = _cast_paint(k)
    dx, dy = (seed * 131) % 512, (seed * 71) % 512
    c.translate(-dx, -dy)                 # offset the (cached) tile per character
    c.drawRect(rect.makeOffset(dx, dy), p)
    c.restore()          # back into the character layer, composited kSrcATop: only where the character is
    c.restore()
