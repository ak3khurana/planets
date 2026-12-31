"""Picture-book Bible stories (ENGINE 4 PARABLE segments).

In the five-season episodes the PARABLE is no longer a shadow-puppet theatre: Grandpa Barnaby reads
from a big picture book standing open on an easel, and the story plays on its double-page spread as a
living mid-century folk-art illustration (flat cut-paper shapes, translucent overlaps, sponge / riso
grain, a limited warm palette, folk motifs, torn-paper edges). The friends sit on the rug in front.

Everything the PARABLE directives do still works: the state machine, poses, camera and audience are
shadow.py's (shared), only the drawing is new:
  * backdrops  - every BACKDROP x MOOD is a printed page (sky layer, land layer, foreground layer),
                 painted once and cached at the zoomed-in resolution;
  * puppets    - flat, coloured, textured storybook figures on the shadow pose skeleton (each in its
                 own small layer: mottle print, a soft cut-paper shadow, the mood's light);
  * framing    - an open picture book on an easel; scene changes turn the page; the story opens on a
                 title spread and closes on a little closing spread.
Older episodes (ENGINE < 4) keep the shadow theatre; shadow.parable_card hands over to this module
only when cards.V4 is set.
"""
import math
import random
import zlib

import skia

import shadow as S
import texture as T
from art import (W, clamp, draw_text, ease, ease_out, fill, font, glow, hexc, lerp, lin, mix, poly,
                 rrect_path, shade, smooth_closed, smooth_open, stroke)

SX0, SX1, SY0, SY1, GY = S.SX0, S.SX1, S.SY0, S.SY1, S.GY
PW, PH = SX1 - SX0, SY1 - SY0
GUTTER = (SX0 + SX1) / 2
SUPER = 1.27                       # caches are painted at the zoomed-in resolution (camera push-in 1.27)
LIN = skia.SamplingOptions(skia.FilterMode.kLinear)
MIP = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear)
INK = "#2e1a26"                    # the darkest printed colour (eyes, fine lines): a warm plum-brown
PAPER = "#f6ead0"

# ====================================================================== palettes
# One base palette (the 'day' page), and per mood: a light multiplied into every colour, a tint, and
# overrides (sky, sun, lit windows). Colours are pre-grade: art.hexc applies the ENGINE 4 warm grade.
BASE = dict(
    sky="#f2b24e", sky2="#f6c877", haze="#fadb9c",
    sun="#fbe5b2", sun_rim="#f09c45", halo="#f8d488",
    far="#e2925a", far2="#cc7650", far3="#b9667a",
    hill="#b4c66c", hill2="#88b058", hill3="#3d9484", hill4="#5fa05e",
    ground="#eabd74", ground2="#dc9c52", path="#f6deaa",
    grass="#78a040", grass2="#559a58", grass3="#bcd070",
    wall="#f3deb0", wall2="#e8bc7a", wall3="#d8875c", wall4="#c9a1a6", wall5="#9fb7a6",
    roof="#c65b3d", dome="#3f8a86", dome2="#e2a64c",
    berry="#b8466c", teal="#2f7d78", plum="#5e3358", rose="#e18c95", cream="#f8ecd2", saffron="#eea23e",
    terra="#cf6a3e", olive="#7c8a3a", sage="#a3b77e", honey="#f0bd5c",
    leaf="#62a04c", leaf2="#a6c66a", leaf3="#3f8a68", trunk="#7a4a30", dark="#3a2230",
    window="#4f2e4a", door="#2f6f6c", lamp="#f6c45e",
    rock="#d2aa7e", rock2="#a87b57", rock3="#ecd3a6",
    water="#3f8f8a", water2="#2b6b70", water3="#86c0ae", foam="#f4ecd6",
    star="#fbe9b8", cloud="#fbf0d8", cloud2="#f4d6b8",
)
MOOD_LIGHT = {   # (multiply rgb, tint colour, tint amount)
    "day": ((1.0, 1.0, 1.0), "#ffffff", 0.0),
    "dawn": ((1.0, 0.96, 0.95), "#f4b0a6", 0.08),
    "sunset": ((1.0, 0.91, 0.85), "#c85a6a", 0.10),
    "night": ((0.60, 0.68, 0.86), "#2c5070", 0.12),
    "storm": ((0.93, 0.95, 0.97), "#8a84a8", 0.04),
}
MOOD_SET = {
    "day": {},
    "dawn": dict(sky="#efa48e", sky2="#f6c3a6", haze="#fbe0c4", sun="#fbe7bc", sun_rim="#f2a27c", halo="#f8cdb0",
                 cloud="#fbe3d4", cloud2="#f3bfb4"),
    "sunset": dict(sky="#e27144", sky2="#ee9a4e", haze="#f6c466", sun="#fbd884", sun_rim="#f08a3e", halo="#f7b65e",
                   cloud="#f6b98a", cloud2="#d77a78"),
    "night": dict(sky="#2b6078", sky2="#3b6488", haze="#56789a", sun="#f8eac0", sun_rim="#d8c48e", halo="#6a90a6",
                  window="#f6c86a", lamp="#f8cc64", star="#fbecb8", cloud="#5a7c96", cloud2="#6a6c94",
                  path="#9c8cb0", ground="#7c7aa0"),
    "storm": dict(sky="#78acbe", sky2="#90bcc8", haze="#a8cad0", sun="#f0e8d0", sun_rim="#c4bca8", halo="#a2b4b4",
                  cloud="#c6bedb", cloud2="#a89ccc"),
}
# the light that falls on the figures (multiplied into each puppet layer)
FIGURE_LIGHT = {"day": None, "dawn": "#fff6f0", "sunset": "#fff0e2", "night": "#c4cce6", "storm": "#dde0e4"}


def ca(h8):
    """'#rrggbbaa' -> a graded skia colour with that alpha (art.hexc reads only #rrggbb)."""
    return hexc(h8[:7], int(h8[7:9], 16) / 255.0) if len(h8) == 9 else hexc(h8)


def _rgb(hx):
    hx = hx.lstrip("#")
    return int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16)


def _tint(col, mood):
    mul, tc, k = MOOD_LIGHT[mood]
    r, g, b = _rgb(col)
    r, g, b = r * mul[0], g * mul[1], b * mul[2]
    tr, tg, tb = _rgb(tc)
    r, g, b = r + (tr - r) * k, g + (tg - g) * k, b + (tb - b) * k
    return "#%02x%02x%02x" % tuple(int(clamp(round(v), 0, 255)) for v in (r, g, b))


# day skies differ per page, like the reference book (saffron city, teal garden, rose hills ...)
DAY_SKY = {"city": "#f2b04c", "village": "#f3bf62", "road": "#eea35e", "pasture": "#f4cd7e", "field": "#7ccabb",
           "mountain": "#f39478", "sea": "#f3c06e", "garden": "#6cbab0", "desert": "#7ccabb", "cave": "#f3bf62",
           "palace_hall": "#8fbfb8"}
_PAL = {}


def palette(mood, name=None):
    key = (mood, name)
    if key not in _PAL:
        P = {k: _tint(v, mood) for k, v in BASE.items()}
        P.update(MOOD_SET.get(mood, {}))
        if mood == "day" and name in DAY_SKY:
            sk = DAY_SKY[name]
            P["sky"], P["sky2"], P["haze"] = sk, mix(sk, "#fff4d8", 0.2), mix(sk, "#fff4d8", 0.42)
            P["halo"] = mix(sk, "#fff4d8", 0.38)
        P["mood"] = mood
        P["name"] = name
        _PAL[key] = P
    return _PAL[key]


# ====================================================================== little drawing helpers
TEXK = 0.45                        # overall print-texture strength (the reference prints are clean, not muddy)


def tex(c, path, col, t=0.3, seed=0, edge=0.0, edge_col=None, edge_w=None, alpha=1.0, blend=None, kind="sponge"):
    """A printed flat shape (texture.tex_fill)."""
    T.tex_fill(c, path, col, tex=t * TEXK, kind=kind, seed=seed, edge=edge * 0.55, edge_col=edge_col, edge_w=edge_w,
               alpha=alpha, blend=blend)


def rect_path(x0, y0, x1, y1):
    p = skia.Path()
    p.addRect(skia.Rect.MakeLTRB(x0, y0, x1, y1))
    return p


def circle_path(x, y, r):
    p = skia.Path()
    p.addCircle(x, y, r)
    return p


def multiply(c, path, col, alpha=0.5):
    """A translucent overlapping cut-paper layer (the overlap makes a third tone)."""
    c.drawPath(path, fill(col, alpha=alpha, blend=skia.BlendMode.kMultiply))


def facet_rock(c, x, y, w, h, P, seed=0, light=None, dark=None, top=None):
    """A geometric faceted rock (planes: lit top, mid face, shadow side; sprayed shading)."""
    rnd = random.Random(seed)
    light = light or P["rock3"]
    mid = P["rock"]
    dark = dark or P["rock2"]
    j = lambda v: v * rnd.uniform(0.85, 1.15)
    pk = (x + j(w * 0.08), y - h)
    out = [(x - w / 2, y), (x - w * 0.44, y - j(h * 0.55)), (x - w * 0.18, y - j(h * 0.92)), pk,
           (x + w * 0.3, y - j(h * 0.8)), (x + w / 2, y - j(h * 0.35)), (x + w * 0.48, y)]
    tex(c, poly(out), mid, 0.34, seed, edge=0.25, edge_col=shade(mid, -0.3), edge_w=w * 0.25)
    ridge = (x + w * 0.06, y - h * 0.48)
    tex(c, poly([out[1], out[2], pk, out[4], ridge]), top or light, 0.3, seed + 1)
    multiply(c, poly([ridge, out[4], out[5], out[6], (x + w * 0.12, y)]), dark, 0.55)
    c.drawPath(smooth_open([out[2], pk, out[4]], 0.1), stroke(shade(light, 0.4), 1.6, 0.6))


def folk_bird(c, x, y, s, col, alpha=0.8):
    p = skia.Path()
    p.moveTo(x - 14 * s, y - 2 * s)
    p.quadTo(x - 6 * s, y - 9 * s, x, y)
    p.quadTo(x + 6 * s, y - 9 * s, x + 14 * s, y - 2 * s)
    p.quadTo(x + 6 * s, y - 4 * s, x, y + 3 * s)
    p.quadTo(x - 6 * s, y - 4 * s, x - 14 * s, y - 2 * s)
    c.drawPath(p, fill(col, alpha=alpha))


def heart_path(x, y, s):
    p = skia.Path()
    p.moveTo(x, y + s * 0.9)
    p.cubicTo(x - s * 1.3, y + s * 0.1, x - s * 0.9, y - s * 0.9, x, y - s * 0.35)
    p.cubicTo(x + s * 0.9, y - s * 0.9, x + s * 1.3, y + s * 0.1, x, y + s * 0.9)
    p.close()
    return p


def olive_tree(c, x, y, s, P, seed=0, dots=True, col=None, col2=None):
    """A folk olive tree: twisting trunk, three overlapping printed canopy lobes with dots."""
    rnd = random.Random(seed)
    trunk = P["trunk"]
    c.drawPath(smooth_closed([(x - 9 * s, y), (x - 6 * s, y - 40 * s), (x - 14 * s, y - 70 * s), (x - 4 * s, y - 92 * s),
                              (x + 6 * s, y - 90 * s), (x + 4 * s, y - 62 * s), (x + 10 * s, y - 34 * s), (x + 10 * s, y)], 0.35),
               fill(trunk))
    col = col or P["leaf"]
    col2 = col2 or P["leaf2"]
    lobes = [(-34, -112, 40), (30, -116, 42), (0, -146, 48)]
    for i, (bx, by, r) in enumerate(lobes):
        cc = (col, col2, col)[i]
        p = circle_path(x + bx * s, y + by * s, r * s)
        tex(c, p, cc, 0.32, seed + i, edge=0.2, edge_w=r * s * 0.5, alpha=0.9 if i == 1 else 1.0)
    if dots:
        for _ in range(9):
            a = rnd.uniform(0, math.tau)
            bx, by, r = lobes[rnd.randrange(3)]
            d = rnd.uniform(0.2, 0.75) * r
            c.drawCircle(x + (bx + math.cos(a) * d) * s, y + (by + math.sin(a) * d) * s, 2.6 * s, fill(P["cream"], alpha=0.8))


def palm_tree(c, x, y, s, P, seed=0, lean=0.0, sway=0.0):
    """A folk palm: chevron-banded trunk and long leaf fronds with a centre vein."""
    top = (x + 24 * s + lean * 40 * s + sway, y - 200 * s)
    pts = [(x, y), (x + 8 * s + lean * 10 * s, y - 100 * s), top]
    # trunk: stacked chevrons
    n = 12
    for i in range(n):
        u0, u1 = i / n, (i + 1) / n
        p0 = (lerp(x, top[0], u0 ** 1.1), lerp(y, top[1], u0))
        p1 = (lerp(x, top[0], u1 ** 1.1), lerp(y, top[1], u1))
        w0, w1 = (9 - 4 * u0) * s, (9 - 4 * u1) * s
        seg = poly([(p0[0] - w0, p0[1]), (p0[0] + w0, p0[1]), (p1[0] + w1, p1[1] + 4 * s), (p1[0], p1[1] + 8 * s),
                    (p1[0] - w1, p1[1] + 4 * s)])
        c.drawPath(seg, fill(P["trunk"] if i % 2 else shade(P["trunk"], 0.18)))
    for k in range(8):
        ang = -168 + k * 46 + 4 * math.sin(k * 1.7)
        a = math.radians(ang)
        L = (96 + 14 * (k % 2)) * s
        col = (P["leaf"], P["leaf2"], P["leaf3"])[k % 3]
        tip = (top[0] + math.cos(a) * L, top[1] + math.sin(a) * L * 0.55 + 34 * s)
        mid = (top[0] + math.cos(a) * L * 0.5, top[1] + math.sin(a) * L * 0.3 - 12 * s)
        p = skia.Path()
        p.moveTo(*top)
        p.quadTo(mid[0], mid[1] - 12 * s, tip[0], tip[1])
        p.quadTo(mid[0], mid[1] + 12 * s, top[0], top[1])
        p.close()
        c.drawPath(p, fill(col))
        c.drawPath(smooth_open([top, mid, tip], 0.3), stroke(shade(col, -0.25), 1.6 * s, 0.7))
    c.drawCircle(top[0], top[1] + 6 * s, 7 * s, fill(P["trunk"]))


# ====================================================================== sky & land pieces
def _sky(c, P, seed=0, sun=True, sun_xy=None):
    mood = P["mood"]
    x0, y0, x1, y1 = SX0 - 20, SY0 - 20, SX1 + 20, SY1 + 20
    sky = rect_path(x0, y0, x1, y1)
    tex(c, sky, P["sky"], 0.28, seed, kind="sponge")
    T.spray_band(c, sky, x0, x1, 640, 300, P["sky2"], 0.55, seed)       # a little lighter toward the horizon
    if not sun:
        return
    if mood in ("day", "dawn", "sunset"):                                # a few flat cut-paper clouds
        rnd = random.Random(seed + 5)
        sxy = sun_xy or {"day": (1380, 170), "dawn": (560, 400), "sunset": (1340, 390)}[mood]
        xs = [SX0 + 120 + rnd.uniform(0, 80), GUTTER - 260 + rnd.uniform(-60, 60), GUTTER + 160 + rnd.uniform(-40, 60)]
        for k, x in enumerate(xs):
            img = T.folk_cloud(0.42 + 0.1 * ((k + seed) % 3), P["cloud"], P["cloud2"], seed=seed + 40 + k)
            y = SY0 + 46 + rnd.uniform(0, 70)
            if abs(x + img.width() / 2 - sxy[0]) < 260 and abs(y + img.height() / 2 - sxy[1]) < 180:
                x += 420 if x + 420 < SX1 - img.width() else -420
            c.drawImage(img, x, y)
    if mood == "night":
        mx, my = sun_xy or (1370, 180)
        for k, (rr, a) in enumerate(((2.6, 0.18), (1.7, 0.26))):
            tex(c, circle_path(mx, my, 50 * rr), P["halo"], 0.3, seed + k, alpha=a)
        T.sun_disc(c, mx, my, 50, P["sun"], P["sun_rim"], seed=seed)
        rnd = random.Random(seed + 9)
        for i in range(5):                                   # gentle craters
            a, d = rnd.uniform(0, math.tau), rnd.uniform(8, 32)
            c.drawCircle(mx + math.cos(a) * d, my + math.sin(a) * d, rnd.uniform(4, 8), fill(P["sun_rim"], alpha=0.32))
        for i in range(40):
            sx_, sy_ = rnd.uniform(SX0 + 10, SX1 - 10), rnd.uniform(SY0 + 10, 420)
            if abs(sx_ - mx) < 110 and abs(sy_ - my) < 110:
                continue
            if i % 4 == 0:
                T.folk_star(c, sx_, sy_, rnd.uniform(7, 12), P["star"], 0.9)
            elif i % 4 == 1:
                T.folk_star(c, sx_, sy_, rnd.uniform(4, 6), P["star"], 0.8, points=4)
            else:
                c.drawCircle(sx_, sy_, rnd.uniform(1.6, 3.0), fill(P["star"], alpha=0.85))
    elif mood == "storm":
        pass
    else:
        sx_, sy_, r = sun_xy or {"day": (1380, 170, 62), "dawn": (560, 400, 74), "sunset": (1340, 390, 88)}[mood]
        for k, (rr, a) in enumerate(((2.3, 0.2), (1.6, 0.28))):          # printed halo rings
            tex(c, circle_path(sx_, sy_, r * rr), P["halo"], 0.3, seed + k, alpha=a)
        T.sun_disc(c, sx_, sy_, r, P["sun"], P["sun_rim"], inner=P["cream"], seed=seed)


def _band(c, y, amp, col, seed, bottom=SY1 + 30, spray=0.25, tex_=0.3, edge=True, rough=2.2, alpha=1.0, blend=None):
    fn = T.wave_fn(y, amp, seed)
    T.band(c, SX0 - 30, SX1 + 30, fn, col, bottom, seed=seed, tex=tex_ * TEXK, top_spray=spray, spray_h=70, edge=edge,
           edge_col=shade(col, 0.45), rough=rough, alpha=alpha, blend=blend)
    return fn


def _rows(c, fn, col, seed, kind="dots", depth=40, step=22, alpha=0.55):
    """Printed pattern rows inside a land band, following its top edge (folk texture)."""
    rnd = random.Random(seed)
    if kind == "dots":
        for row in range(2):
            x = SX0 - 20 + (row * step / 2)
            while x < SX1 + 20:
                c.drawCircle(x, fn(x) + 14 + row * depth * 0.5, 2.4, fill(col, alpha=alpha))
                x += step
    elif kind == "dash":
        p = skia.Path()
        for row in range(3):
            x = SX0 - 20 + rnd.uniform(0, step)
            while x < SX1 + 20:
                y = fn(x) + 12 + row * depth * 0.38
                p.moveTo(x, y); p.lineTo(x + step * 0.45, y - 1.5)
                x += step * rnd.uniform(0.9, 1.4)
        c.drawPath(p, stroke(col, 2.2, alpha))
    elif kind == "chevron":
        p = skia.Path()
        x = SX0 - 20
        while x < SX1 + 20:
            y = fn(x) + 14
            for j in range(2):
                p.moveTo(x - 6, y + 7 + j * 9); p.lineTo(x, y + j * 9); p.lineTo(x + 6, y + 7 + j * 9)
            x += step
        c.drawPath(p, stroke(col, 2.0, alpha))


def _cones(c, fn, xs, P, seed, h=80, col=None, stripe=None, dy=10):
    for i, x in enumerate(xs):
        cc = col or P["leaf3"]
        T.striped_cone(c, x, fn(x) + dy, h * (0.8 + 0.25 * ((i * 7 + seed) % 3) / 2), h * 0.34, cc,
                       stripe or shade(cc, 0.35), seed=seed + i)


def _flowers_row(c, P, y_fn, x0, x1, seed, h=(26, 46), n=10, kinds=("circle", "star", "dot", "tulip"), dy=(4, 14)):
    rnd = random.Random(seed)
    cols = [P["berry"], P["saffron"], P["cream"], P["rose"], P["terra"]]
    for i in range(n):
        x = x0 + (x1 - x0) * (i + rnd.uniform(0.1, 0.9)) / n
        y = y_fn(x) + rnd.uniform(*dy)
        T.stem_flower(c, x, y, rnd.uniform(*h), rnd.choice(cols), kind=rnd.choice(kinds), stem=P["grass2"],
                      lean=rnd.uniform(-0.15, 0.15), accent=rnd.choice(cols))


def _ground_plants(c, P, seed, y=SY1 + 8, h=96, dense=1.0, x_in=150):
    """Folk foreground plants in the two bottom corners (drawn on the front layer, over the figures)."""
    rnd = random.Random(seed)
    for side in (-1, 1):
        edge = SX0 if side < 0 else SX1
        T.spike_grass(c, edge - 40 if side < 0 else edge - x_in - 30, edge + 40 if side > 0 else edge + x_in + 30,
                      y, h * 0.36, P["leaf3"], seed=seed + side, density=1.2)
        for k in range(int(8 * dense)):
            x = edge - side * rnd.uniform(-10, x_in) * (0.4 + 0.6 * k / max(1, int(8 * dense)))
            hh = h * rnd.uniform(0.55, 1.15) * (1.15 - 0.5 * abs(x - edge) / x_in)
            r = rnd.random()
            col = rnd.choice([P["leaf"], P["leaf3"], P["grass"], P["leaf2"]])
            lean = -side * rnd.uniform(0.05, 0.3)
            if r < 0.3:
                T.fern(c, x, y, hh, col, lean=lean)
            elif r < 0.5:
                T.dot_stem(c, x, y, hh, col, dot_col=rnd.choice([P["saffron"], P["cream"], P["honey"]]), lean=lean)
            elif r < 0.66:
                T.curl_stem(c, x, y, hh * 0.9, col, w=3.2, flip=-side)
            else:
                T.stem_flower(c, x, y, hh * 0.85, rnd.choice([P["berry"], P["saffron"], P["rose"], P["cream"]]),
                              kind=rnd.choice(["circle", "star", "tulip"]), stem=col, lean=lean * 0.5)


# ====================================================================== the backdrops
# Each painter draws the sky layer (opaque), the land layer (transparent sky) and the front layer
# (over the puppets: corner plants; the sea's front waves are drawn per frame) in page coordinates.
def bd_road(sky, land, front, P, seed):
    _sky(sky, P, seed)
    f0 = _band(land, 380, 36, P["far3"], seed + 1, spray=0.2)
    _cones(land, f0, (560, 590, 1120), P, seed, h=46, col=shade(P["far3"], -0.25))
    f1 = _band(land, 432, 30, P["far2"], seed + 2, spray=0.25)
    # the road winding away into the hills
    road = skia.Path()
    road.moveTo(990, 615); road.cubicTo(1150, 575, 870, 530, 1000, 488); road.cubicTo(1060, 462, 1130, 455, 1170, 440)
    road.lineTo(1176, 446); road.cubicTo(1120, 466, 1070, 478, 1040, 496); road.cubicTo(950, 545, 1220, 580, 1080, 615)
    road.close()
    f2 = _band(land, 492, 24, P["hill"], seed + 4, spray=0.25)
    _rows(land, f2, shade(P["hill"], -0.25), seed + 4, "dash", depth=50, step=30)
    tex(land, road, P["path"], 0.3, seed + 3, alpha=0.95)
    _cones(land, f2, (430, 470, 515, 1440, 1490, 1535), P, seed + 5, h=96)
    T.lollipop_tree(land, 1370, f2(1370) + 8, 38, P["leaf"], trunk=P["trunk"], dots=P["cream"], seed=seed + 7)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: f2(x) + 12, 20, P["hill2"], seed=seed + 5, density=0.8)
    f3 = _band(land, 552, 14, P["hill2"], seed + 8, spray=0.2)
    _rows(land, f3, shade(P["hill2"], 0.3), seed + 8, "dots", step=26)
    g = _band(land, 606, 5, P["ground2"], seed + 6, spray=0.18, rough=1.6)
    tex(land, rect_path(SX0 - 30, 628, SX1 + 30, 668), P["path"], 0.3, seed + 9, alpha=0.8)
    facet_rock(land, 560, 628, 130, 78, P, seed + 9)
    facet_rock(land, 1330, 632, 96, 56, P, seed + 10)
    for x in (470, 700, 1210, 1470):
        T.dot_stem(land, x, 626, 44, P["grass"], dot_col=P["saffron"], lean=0.1)
    _ground_plants(front, P, seed + 11)


def bd_pasture(sky, land, front, P, seed):
    _sky(sky, P, seed)
    for i, x in enumerate((520, 1100)):
        folk_bird(sky, x, 150 + 30 * i, 1.0, P["plum"], 0.55)
        folk_bird(sky, x + 40, 170 + 30 * i, 0.8, P["plum"], 0.55)
    f0 = _band(land, 380, 34, P["hill3"], seed + 1, spray=0.25)
    _cones(land, f0, (420, 455, 820, 1480, 1515), P, seed, h=64, col=P["leaf3"])
    f1 = _band(land, 432, 30, P["hill4"], seed + 2, spray=0.25)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: f1(x) + 12, 18, shade(P["hill4"], -0.25), seed=seed + 3, density=0.7)
    T.lollipop_tree(land, 1120, f1(1120) + 10, 40, P["leaf"], trunk=P["trunk"], dots=P["cream"], seed=seed + 4)
    T.lollipop_tree(land, 1192, f1(1192) + 12, 28, P["leaf3"], trunk=P["trunk"], dots=P["saffron"], seed=seed + 5)
    f2 = _band(land, 490, 24, P["hill2"], seed + 6, spray=0.22)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: f2(x) + 12, 26, shade(P["hill2"], -0.25), seed=seed + 7, density=0.85)
    _flowers_row(land, P, f2, SX0, SX1, seed + 8, h=(20, 32), n=8)
    f3 = _band(land, 548, 16, P["hill"], seed + 9, spray=0.2)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: f3(x) + 12, 24, P["hill2"], seed=seed + 10, density=0.8)
    _rows(land, f3, shade(P["hill"], 0.35), seed + 9, "dots", step=24)
    g = _band(land, 606, 6, P["grass3"], seed + 11, spray=0.15, rough=1.6)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: g(x) + 16, 18, P["hill"], seed=seed + 12, density=0.6)
    _ground_plants(front, P, seed + 13)


def bd_field(sky, land, front, P, seed):
    _sky(sky, P, seed)
    f0 = _band(land, 410, 30, P["hill3"], seed + 1, spray=0.25)
    _cones(land, f0, (430, 470, 1500), P, seed, h=60, col=P["leaf3"])
    for i, x in enumerate((1210, 1260)):
        T.lollipop_tree(land, x, f0(x) + 12, 26 + 8 * i, P["leaf"], trunk=P["trunk"], dots=P["cream"], seed=seed + i)
    f1 = _band(land, 452, 20, P["hill2"], seed + 2, spray=0.25)
    # wheat bands: alternating gold stripes with chevron 'ears' (a woven folk pattern)
    ys = [(492, P["honey"]), (522, P["saffron"]), (552, P["honey"]), (582, P["saffron"])]
    for k, (y, col) in enumerate(ys):
        fn = _band(land, y, 8, col, seed + 3 + k, spray=0.2, rough=1.8)
        _rows(land, fn, shade(col, -0.25), seed + k, "chevron", step=22 - k, alpha=0.6)
    g = _band(land, 616, 4, P["ground2"], seed + 8, spray=0.18, rough=1.5)
    _rows(land, g, shade(P["ground2"], 0.25), seed + 8, "dash", depth=60, step=34, alpha=0.5)
    for x in (400, 452, 1488, 1540):
        _wheat_clump(land, x, 640, 0.85, P, seed=int(x))
    _ground_plants(front, P, seed + 9, dense=0.7)


def _wheat_clump(c, x, y, s, P, seed=0, t=0.0, sway=1.0):
    for k in range(7):
        sw = sway * 3 * math.sin(t * 1.8 + k * 0.7 + seed)
        bx = x + (k - 3) * 9 * s
        tip = (bx + sw + (k - 3) * 4 * s, y - (118 - (k % 3) * 12) * s)
        c.drawPath(smooth_open([(bx, y), (bx + sw * 0.4, y - 60 * s), tip]), stroke(shade(P["saffron"], -0.1), 2.6 * s))
        ear = skia.Path()
        ear.addOval(skia.Rect.MakeLTRB(tip[0] - 5 * s, tip[1] - 28 * s, tip[0] + 5 * s, tip[1]))
        c.drawPath(ear, fill(P["honey"]))
        for j in range(3):
            yy = tip[1] - 6 * s - j * 7 * s
            c.drawLine(tip[0] - 4 * s, yy + 3 * s, tip[0], yy, stroke(P["terra"], 1.3 * s, 0.7))
            c.drawLine(tip[0] + 4 * s, yy + 3 * s, tip[0], yy, stroke(P["terra"], 1.3 * s, 0.7))
        c.drawLine(tip[0], tip[1] - 28 * s, tip[0] + 2 * s, tip[1] - 40 * s, stroke(P["honey"], 1.2 * s, 0.8))


def bd_sea(sky, land, front, P, seed):
    _sky(sky, P, seed)
    for i, x in enumerate((640, 900)):
        folk_bird(sky, x, 170 + 24 * i, 0.9, P["plum"], 0.5)
    f1 = _band(land, 432, 24, P["hill3"], seed + 1, spray=0.2)
    _cones(land, f1, (420, 455, 492), P, seed, h=56, col=P["leaf3"])
    f2 = _band(land, 452, 10, P["far2"], seed + 2, spray=0.2)
    # the far water (static); the moving waves are drawn per frame (draw_sea)
    tex(land, rect_path(SX0 - 30, 470, SX1 + 30, SY1 + 30), P["water3"], 0.3, seed + 2)
    p = skia.Path()
    for k in range(26):
        x = SX0 + 20 + k * 50 + (k % 3) * 9
        y = 484 + (k % 5) * 9
        p.moveTo(x, y); p.quadTo(x + 10, y - 5, x + 20, y)
    land.drawPath(p, stroke(P["foam"], 2.2, 0.6))


def bd_city(sky, land, front, P, seed):
    _sky(sky, P, seed)
    hz = lambda col, k=0.2: mix(col, P["sky"], k)           # further rows a touch hazier
    # far row: a skyline of domes and towers
    for i, x in enumerate(range(380, 1560, 92)):
        h = 240 + 70 * math.sin(i * 1.9) ** 2
        top = 560 - h
        col = hz((P["wall4"], P["wall5"], P["wall"], P["wall3"])[i % 4], 0.42)
        tex(land, rect_path(x - 40, top, x + 40, 560), col, 0.25, seed + 100 + i)
        if i % 3 == 0:
            T.dome(land, x, top, 34, hz(P["dome"], 0.42), rib=hz(P["cream"], 0.4), seed=seed + i)
        elif i % 3 == 1:
            tex(land, poly([(x - 44, top), (x, top - 60), (x + 44, top)]), hz(P["berry"], 0.42), 0.25, seed + 110 + i)
        for k in range(2):
            land.drawPath(T.arch_path(x - 14 + k * 28, top + 52, 12, 30), fill(hz(P["window"], 0.42)))
    base = 560
    # main row: towers, domes and blocks (stacked geometric architecture)
    blocks = [(400, 96, 150, "wall3"), (500, 110, 205, "wall"), (612, 92, 170, "wall4"), (712, 120, 128, "wall2"),
              (830, 100, 222, "wall5"), (942, 110, 150, "wall3"), (1060, 120, 186, "wall"), (1178, 96, 140, "wall4"),
              (1290, 120, 200, "wall2"), (1410, 100, 160, "wall5"), (1520, 110, 196, "wall3")]
    for i, (x, w, h, ck) in enumerate(blocks):
        col = hz(P[ck], 0.1)
        top = base - h
        tex(land, rect_path(x - w / 2, top, x + w / 2, base + 10), col, 0.3, seed + i, edge=0.18, edge_w=30)
        multiply(land, rect_path(x + w * 0.18, top, x + w / 2, base + 10), shade(col, -0.12), 0.35)
        kind = i % 4
        if kind == 0:                                  # pointed tower roof with diamonds
            roof = poly([(x - w / 2 - 6, top), (x, top - w * 0.95), (x + w / 2 + 6, top)])
            tex(land, roof, hz(P["berry"], 0.1), 0.3, seed + 20 + i)
            multiply(land, poly([(x, top - w * 0.95), (x + w / 2 + 6, top), (x, top)]), P["plum"], 0.3)
            T.diamonds(land, x - 10, x + 10, top - w * 0.55, 20, hz(P["saffron"], 0.1))
        elif kind == 1:                                # ribbed dome on a drum
            tex(land, rect_path(x - w * 0.36, top - 16, x + w * 0.36, top + 2), hz(P["cream"], 0.1), 0.25, seed + 30 + i)
            T.dome(land, x, top - 16, w * 0.36, hz(P["dome"] if i % 3 else P["dome2"], 0.1), rib=P["cream"], seed=seed + i)
            land.drawLine(x, top - 16 - w * 0.36, x, top - 30 - w * 0.36, stroke(P["trunk"], 3))
        elif kind == 2:                                # flat roof with a parapet of little triangles
            T.tri_border(land, x - w / 2, x + w / 2, top, 10, hz(P["terra"], 0.1), down=False)
        else:
            tex(land, poly([(x - w / 2 - 4, top), (x - w * 0.2, top - 34), (x + w * 0.2, top - 34), (x + w / 2 + 4, top)]),
                hz(P["roof"], 0.1), 0.3, seed + 40 + i)
        band_y = top + 18
        bc = hz((P["teal"], P["berry"], P["plum"], P["terra"])[i % 4], 0.1)
        tex(land, rect_path(x - w / 2, band_y, x + w / 2, band_y + 12), bc, 0.2, seed + 50 + i)
        if i % 2:
            T.key_border(land, x - w / 2 + 2, x + w / 2 - 6, band_y + 1, 10, P["cream"], 0.85)
        else:
            T.scallops(land, x - w / 2, x + w / 2, band_y + 12, 5, P["cream"], alpha=0.8)
        nw = max(2, int(w // 34))
        for k in range(nw):
            wx = x - w / 2 + (k + 0.5) * w / nw
            for row in range(2 if h > 170 else 1):
                wy = band_y + 70 + row * 64
                if wy < base - 10:
                    land.drawPath(T.arch_path(wx, wy, 16, 38, pointed=(i + k) % 3 == 0), fill(P["window"]))
    T.lollipop_tree(land, 760, base - 20, 40, P["leaf3"], trunk=P["trunk"], dots=P["cream"], seed=seed + 60)
    palm_tree(land, 1470, base + 4, 0.75, P, seed + 61)
    # the city wall: a calm band behind the figures (sage, so warm robes stand out), crenellated, with a gate
    wallc = P["wall5"]
    wall_top = 566
    tex(land, rect_path(SX0 - 30, wall_top, SX1 + 30, 640), wallc, 0.32, seed + 70, edge=0.15, edge_w=40)
    for k in range(27):
        x = SX0 - 30 + k * 50
        tex(land, rect_path(x + 6, wall_top - 16, x + 30, wall_top + 2), wallc, 0.3, seed + 71 + k)
    tex(land, rect_path(SX0 - 30, wall_top + 8, SX1 + 30, wall_top + 22), P["cream"], 0.2, seed + 72)
    T.tri_border(land, SX0 - 30, SX1 + 30, wall_top + 9, 11, P["terra"], alpha=0.9)
    for k in range(14):
        y = wall_top + 36 + (k % 3) * 16
        x = SX0 + (k * 157) % PW
        land.drawLine(x, y, x + 60, y, stroke(shade(wallc, -0.18), 2, 0.5))
    gx = GUTTER + 250
    land.drawPath(T.arch_path(gx, 640, 76, 66), fill(P["window"]))
    land.drawPath(T.arch_path(gx, 640, 76, 66), stroke(P["saffron"], 5, 0.9))
    tex(land, rect_path(SX0 - 30, 636, SX1 + 30, SY1 + 30), P["ground"], 0.3, seed + 80)
    for k in range(30):
        x = SX0 + k * 44 + (k % 2) * 20
        land.drawPath(rrect_path(x, 660 + (k % 3) * 12, 26, 8, 4), fill(P["ground2"], alpha=0.45))
    _ground_plants(front, P, seed + 90, h=80, dense=0.6)


def _house(c, x, y, w, h, P, seed=0, col=None, stairs=False, lit=False):
    """A flat-roofed folk house: printed cube, parapet, arched door, a window and a patterned band."""
    col = col or P["wall"]
    tex(c, rect_path(x - w / 2, y - h, x + w / 2, y), col, 0.32, seed, edge=0.2, edge_w=30)
    multiply(c, rect_path(x + w * 0.22, y - h, x + w / 2, y), shade(col, -0.1), 0.4)
    tex(c, rect_path(x - w / 2 - 6, y - h - 9, x + w / 2 + 6, y - h + 3), shade(col, -0.12), 0.3, seed + 1)
    T.tri_border(c, x - w / 2, x + w / 2, y - h + 3, 8, P["terra"], alpha=0.8)
    c.drawPath(T.arch_path(x - w * 0.12, y, w * 0.26, h * 0.55), fill(P["door"]))
    c.drawPath(T.arch_path(x + w * 0.24, y - h * 0.42, w * 0.16, h * 0.26), fill(P["window"]))
    if lit:
        glow(c, x + w * 0.24, y - h * 0.52, w * 0.3, P["lamp"], 0.35)
    if stairs:
        for k in range(5):
            sx_ = x - w / 2 - 8 - k * 9
            c.drawRect(skia.Rect.MakeLTRB(sx_ - 10, y - (k + 1) * h / 6, sx_ + 2, y), fill(shade(col, -0.15)))


def bd_village(sky, land, front, P, seed):
    _sky(sky, P, seed)
    f0 = _band(land, 396, 32, P["hill3"], seed + 1, spray=0.25)
    _cones(land, f0, (880, 920, 965, 1010), P, seed, h=66, col=P["leaf3"])
    f1 = _band(land, 452, 26, P["hill4"], seed + 3, spray=0.25)
    _rows(land, f1, shade(P["hill4"], 0.3), seed + 3, "dots", step=26)
    olive_tree(land, 1090, f1(1090) + 30, 0.75, P, seed + 3)
    olive_tree(land, 840, f1(840) + 30, 0.6, P, seed + 4, col=P["hill2"])
    f2 = _band(land, 515, 20, P["hill"], seed + 2, spray=0.22)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: f2(x) + 12, 18, P["hill2"], seed=seed + 5, density=0.7)
    lit = P["mood"] == "night"
    _house(land, 470, 612, 120, 104, P, seed + 10, P["wall"], lit=lit)
    _house(land, 612, 612, 104, 136, P, seed + 11, P["wall2"], stairs=True, lit=lit)
    _house(land, 1300, 612, 130, 112, P, seed + 12, P["wall3"], lit=lit)
    _house(land, 1452, 612, 104, 90, P, seed + 13, P["wall4"], lit=lit)
    palm_tree(land, 760, 618, 0.8, P, seed + 14)
    g = _band(land, 604, 6, P["ground"], seed + 15, spray=0.2, rough=1.6)
    tex(land, rect_path(SX0 - 30, 630, SX1 + 30, 666), P["path"], 0.3, seed + 16, alpha=0.75)
    for x in (540, 700, 1380):
        T.dot_stem(land, x, 624, 38, P["grass"], dot_col=P["saffron"], lean=0.1)
    _ground_plants(front, P, seed + 17, dense=0.8)


def bd_garden(sky, land, front, P, seed):
    _sky(sky, P, seed)
    rnd = random.Random(seed)
    # deep printed earth bands, each crowded with folk plants (the dense garden pages)
    rows = [(360, mix(P["hill3"], P["leaf2"], 0.45)), (440, mix(P["plum"], P["rose"], 0.62)), (520, mix(P["leaf"], P["leaf2"], 0.4))]
    for k, (y, col) in enumerate(rows):
        fn = _band(land, y, 18, mix(col, P["sky"], 0.12 - 0.04 * k), seed + 1 + k, spray=0.3)
        x = SX0 + rnd.uniform(0, 20)
        while x < SX1:
            r = rnd.random()
            yy = fn(x) + 34 + rnd.uniform(0, 30)
            hh = rnd.uniform(40, 76) * (1 + 0.15 * k)
            cc = rnd.choice([P["leaf2"], P["sage"], P["honey"], P["grass3"]])
            if r < 0.2:
                T.tri_tree(land, x, yy, hh * 1.3, P["leaf"], stripe=P["leaf2"], trunk=P["trunk"], seed=int(x))
            elif r < 0.38:
                T.fern(land, x, yy, hh, cc, lean=rnd.uniform(-0.2, 0.2))
            elif r < 0.55:
                T.dot_stem(land, x, yy, hh, cc, dot_col=P["honey"], lean=rnd.uniform(-0.2, 0.2))
            elif r < 0.7:
                T.stem_flower(land, x, yy, hh * 0.8, rnd.choice([P["honey"], P["cream"], P["rose"], P["saffron"]]),
                              kind=rnd.choice(["circle", "star", "dot"]), stem=P["leaf2"])
            elif r < 0.82:
                T.curl_stem(land, x, yy, hh * 0.8, cc, w=3, flip=rnd.choice((-1, 1)))
            else:
                T.circle_flower(land, x, yy - hh * 0.5, hh * 0.18, P["honey"], ring=P["leaf2"], spokes=8)
                land.drawLine(x, yy, x, yy - hh * 0.4, stroke(P["leaf2"], 2.4))
            x += rnd.uniform(26, 46)
    olive_tree(land, 470, 616, 1.0, P, seed + 20)
    olive_tree(land, 1450, 616, 1.1, P, seed + 21, col=P["hill4"], col2=P["leaf2"])
    g = _band(land, 600, 6, P["hill2"], seed + 22, spray=0.2, rough=1.6)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: g(x) + 16, 18, P["leaf3"], seed=seed + 23, density=0.7)
    _ground_plants(front, P, seed + 24, h=104, dense=1.1)


def _ridge(c, P, x0, x1, base, peaks, col, seed, snow=0.0, shadow=0.42):
    """A mountain range: one irregular cut-paper ridge with several peaks, a darker overlapping shadow
    facet on the right flank of each peak and (snow > 0) jagged snow caps."""
    rnd = random.Random(seed)
    pts = [(x0, base)]
    valleys = []
    for i, (px, py) in enumerate(peaks):
        pts.append((px, py))
        if i < len(peaks) - 1:
            nx, ny = peaks[i + 1]
            vx = (px + nx) / 2 + rnd.uniform(-25, 25)
            vy = max(py, ny) + rnd.uniform(55, 105)
            pts.append((lerp(px, vx, 0.45) + rnd.uniform(-10, 10), lerp(py, vy, 0.42) + rnd.uniform(-6, 6)))
            pts.append((vx, vy))
            pts.append((lerp(vx, nx, 0.55) + rnd.uniform(-10, 10), lerp(vy, ny, 0.5) + rnd.uniform(-6, 6)))
            valleys.append((vx, vy))
    pts.append((x1, base))
    body = poly(pts)
    tex(c, body, col, 0.3, seed, edge=0.12, edge_w=60)
    c.save(); c.clipPath(body, doAntiAlias=True)
    for i, (px, py) in enumerate(peaks):
        vx, vy = valleys[i] if i < len(valleys) else (px + 260, base - 40)
        foot = px + (vx - px) * rnd.uniform(0.15, 0.35)
        multiply(c, poly([(px, py), (lerp(px, vx, 0.5) + 6, lerp(py, vy, 0.45)), (vx, vy), (vx + 40, base + 10),
                          (foot, base + 10)]), shade(col, -0.12), shadow)
    c.restore()
    if snow > 0:
        for i, (px, py) in enumerate(peaks):
            h = rnd.uniform(34, 52)
            w = h * 0.95
            cap = [(px, py - 1), (px + w * 0.95, py + h * 1.05), (px + w * 0.55, py + h * 0.78), (px + w * 0.3, py + h * 1.08),
                   (px + w * 0.02, py + h * 0.8), (px - w * 0.3, py + h * 1.12), (px - w * 0.6, py + h * 0.84),
                   (px - w * 0.95, py + h * 1.0)]
            tex(c, poly(cap), P["cream"], 0.2, seed + 30 + i, alpha=snow)


def bd_mountain(sky, land, front, P, seed):
    _sky(sky, P, seed)
    # the far range (hazy) and the near range (a deeper tone), irregular peaks with sprayed shadow facets
    far = mix(P["far3"], P["sky"], 0.45)
    _ridge(land, P, SX0 - 40, SX1 + 40, 520, [(400, 300), (560, 250), (820, 300), (1080, 236), (1290, 286), (1520, 246)],
           far, seed + 1, snow=0.85, shadow=0.3)
    near = mix(P["hill3"], P["sky"], 0.18)
    _ridge(land, P, SX0 - 40, SX1 + 40, 560, [(330, 380), (640, 318), (900, 372), (1180, 300), (1480, 360), (1640, 340)],
           near, seed + 2, snow=0.95, shadow=0.42)
    rnd = random.Random(seed + 3)
    for k in range(4):                                        # a few birds over the peaks
        folk_bird(land, 600 + k * 150 + rnd.uniform(-30, 30), 200 + rnd.uniform(-30, 30), 0.9, P["plum"], 0.55)
    # the near hillside, where the crowd sits and listens
    f2 = _band(land, 470, 44, P["hill2"], seed + 6, spray=0.3)
    _cones(land, f2, (420, 458, 500, 1420, 1462, 1510), P, seed + 6, h=92)
    _rows(land, f2, shade(P["hill2"], 0.3), seed + 6, "dots", step=28)
    f3 = _band(land, 540, 24, P["hill"], seed + 7, spray=0.22)
    T.spike_grass(land, SX0 - 20, SX1 + 20, lambda x: f3(x) + 12, 22, P["hill2"], seed=seed + 8, density=0.8)
    _flowers_row(land, P, f3, SX0 + 80, SX1 - 80, seed + 9, h=(20, 32), n=7)
    facet_rock(land, 1270, f3(1270) + 36, 120, 66, P, seed + 10)
    g = _band(land, 610, 4, P["grass3"], seed + 11, spray=0.15, rough=1.6)
    _rows(land, g, shade(P["grass3"], -0.2), seed + 11, "dash", depth=60, step=34, alpha=0.45)
    _ground_plants(front, P, seed + 12)


def bd_desert(sky, land, front, P, seed):
    _sky(sky, P, seed)
    dunes = [(420, 34, P["far"]), (480, 30, P["saffron"]), (540, 24, P["honey"]), (600, 10, P["ground"])]
    fns = []
    for k, (y, amp, col) in enumerate(dunes):
        fns.append(_band(land, y, amp, col, seed + k, spray=0.3, rough=1.4))
        if k == 1:
            palm_tree(land, 1420, fns[-1](1420) + 26, 0.7, P, seed + 10)
            palm_tree(land, 1484, fns[-1](1484) + 30, 0.55, P, seed + 11, lean=-0.4)
            T.lollipop_tree(land, 1360, fns[-1](1360) + 30, 22, P["leaf3"], trunk=P["trunk"], seed=seed + 12)
        _rows(land, fns[-1], shade(col, 0.3), seed + k, "dash", depth=50, step=40, alpha=0.5)
    facet_rock(land, 520, 640, 110, 60, P, seed + 13)
    for x in (680, 1250):
        T.spike_grass(land, x - 20, x + 20, 642, 30, P["olive"], seed=int(x))
    _ground_plants(front, P, seed + 14, h=60, dense=0.5)


def bd_cave(sky, land, front, P, seed):
    """Inside a warm sandstone cave, looking out through its arched mouth (the outside follows the mood,
    the cave itself stays warm and lamp-lit, never a dark hole)."""
    _sky(sky, P, seed, sun=False)
    mood = P["mood"]
    f1 = _band(land, 440, 30, P["hill3"], seed + 1, spray=0.2)
    _cones(land, f1, (900, 940, 1020), P, seed, h=56, col=P["leaf3"])
    f2 = _band(land, 500, 20, P["hill2"], seed + 2, spray=0.2)
    k = {"day": 0.0, "dawn": 0.25, "sunset": 0.3, "night": 0.42, "storm": 0.35}.get(mood, 0.0)
    W_ = lambda col: mix(col, _tint(col, mood), k)
    stones = [W_(c_) for c_ in ("#dc9a62", "#c97f56", "#e6b47a", "#be7a5e")]
    dark, inner, top_col = W_("#7e4238"), W_("#9a5a44"), W_("#f2d29c")
    outer = skia.Path()
    outer.addRect(skia.Rect.MakeLTRB(SX0 - 40, SY0 - 40, SX1 + 40, SY1 + 40))
    mouth = smooth_closed([(560, GY + 20), (600, 360), (760, 220), (980, 180), (1200, 220), (1330, 340), (1380, GY + 20)], 0.35)
    rockmass = skia.Op(outer, mouth, skia.PathOp.kDifference_PathOp)
    tex(land, rockmass, inner, 0.36, seed + 3)
    rnd = random.Random(seed)
    blocks = [(SX0 - 30, SY0 - 30, 520, 300), (SX0 - 30, 300, 560, 520), (420, SY0 - 30, 900, 170), (860, SY0 - 30, 1400, 140),
              (1300, SY0 - 30, SX1 + 30, 320), (1360, 300, SX1 + 30, 560), (SX0 - 30, 500, 600, SY1 + 30),
              (1340, 520, SX1 + 30, SY1 + 30)]
    for i, (x0, y0, x1, y1) in enumerate(blocks):
        j = lambda v: v + rnd.uniform(-18, 18)
        pts = [(j(x0), j(y0)), (j(x1), j(y0)), (j(x1), j(y1)), (j(x0), j(y1))]
        p = poly(pts)
        p = skia.Op(p, mouth, skia.PathOp.kDifference_PathOp) or p
        col = stones[i % 4]
        tex(land, p, col, 0.38, seed + 10 + i, edge=0.3, edge_col=dark, edge_w=60)
        top = poly([pts[0], pts[1], (pts[1][0] - 20, pts[1][1] + 26), (pts[0][0] + 20, pts[0][1] + 26)])
        top = skia.Op(top, mouth, skia.PathOp.kDifference_PathOp) or top
        tex(land, top, top_col, 0.25, seed + 30 + i, alpha=0.85)
        if i % 2 == 0:                                     # a printed folk row on every other stone
            land.save(); land.clipPath(p, doAntiAlias=True)
            yy = (pts[0][1] + pts[3][1]) / 2 + 10
            T.diamonds(land, min(pts[0][0], pts[3][0]) + 30, max(pts[1][0], pts[2][0]) - 30, yy, 10, top_col, alpha=0.5)
            land.restore()
    land.drawPath(mouth, stroke(dark, 10, 0.45, blur=6))
    tex(land, rect_path(SX0 - 30, 612, SX1 + 30, SY1 + 30), W_("#c88a5e"), 0.35, seed + 40, edge=0.2, edge_w=40)
    tex(land, poly([(560, 612), (1380, 612), (1450, 650), (500, 650)]), W_("#e2ae76"), 0.3, seed + 41, alpha=0.8)
    glow(land, 960, 640, 520, "#ffd890", 0.16 + 0.1 * k)                  # the warm lamp-light inside
    _ground_plants(front, P, seed + 50, h=60, dense=0.4)


def bd_palace_hall(sky, land, front, P, seed):
    _sky(sky, P, seed, sun_xy=(960, 250, 52) if P["mood"] not in ("night",) else (960, 230))
    wallc = P["berry"]
    wall = skia.Path()
    wall.addRect(skia.Rect.MakeLTRB(SX0 - 30, SY0 - 30, SX1 + 30, 620))
    wins = [T.arch_path(x, 540, 170, 360, pointed=True) for x in (620, 960, 1300)]
    holes = wall
    for w_ in wins:
        holes = skia.Op(holes, w_, skia.PathOp.kDifference_PathOp)
    tex(land, holes, wallc, 0.34, seed + 1, edge=0.25, edge_w=80)
    for x, w_ in zip((620, 960, 1300), wins):
        land.drawPath(w_, stroke(P["saffron"], 10))
        land.drawPath(w_, stroke(P["cream"], 3, 0.9))
        land.drawLine(x, 190, x, 540, stroke(P["saffron"], 6))
        land.drawLine(x - 85, 380, x + 85, 380, stroke(P["saffron"], 6))
        T.diamonds(land, x - 70, x + 70, 548, 18, P["saffron"])
    tex(land, rect_path(SX0 - 30, SY0 - 30, SX1 + 30, SY0 + 52), P["plum"], 0.3, seed + 2)
    T.key_border(land, SX0, SX1, SY0 + 14, 26, P["saffron"], 0.9)
    T.scallops(land, SX0 - 30, SX1 + 30, SY0 + 52, 12, P["plum"])
    for x in (SX0 + 46, 790, 1130, SX1 - 46):
        cw = 34 if x in (SX0 + 46, SX1 - 46) else 26
        tex(land, rect_path(x - cw, SY0 + 60, x + cw, 620), P["cream"], 0.3, seed + int(x), edge=0.25, edge_w=26)
        for k in range(5):
            yy = SY0 + 130 + k * 100
            land.drawRect(skia.Rect.MakeLTRB(x - cw, yy, x + cw, yy + 8), fill(P["teal"], alpha=0.8))
        tex(land, rect_path(x - cw - 14, SY0 + 56, x + cw + 14, SY0 + 82), P["saffron"], 0.3, seed + 3)
        tex(land, rect_path(x - cw - 14, 596, x + cw + 14, 622), P["saffron"], 0.3, seed + 4)
    for x in (620, 1300):
        land.drawLine(x, SY0 + 64, x, 150, stroke(P["dark"], 2))
        tex(land, poly([(x - 22, 150), (x + 22, 150), (x + 12, 186), (x - 12, 186)]), P["saffron"], 0.3, seed + 5)
        glow(land, x, 176, 70, P["lamp"], 0.45)
    tex(land, rect_path(SX0 - 30, 618, SX1 + 30, SY1 + 30), P["wall2"], 0.32, seed + 6)
    T.diamonds(land, SX0 - 20, SX1 + 20, 636, 26, P["terra"], alpha=0.55)
    T.tri_border(land, SX0 - 30, SX1 + 30, 618, 10, P["plum"], alpha=0.8)


BACKDROPS = {"road": bd_road, "pasture": bd_pasture, "field": bd_field, "sea": bd_sea, "city": bd_city,
             "village": bd_village, "garden": bd_garden, "mountain": bd_mountain, "desert": bd_desert, "cave": bd_cave,
             "palace_hall": bd_palace_hall}
_BD = {}
_CHROME = {}
NEAREST = skia.SamplingOptions()
_MODE = ["lin"]          # how cached images are drawn this frame: 'super' / 'one' (pixel-aligned, nearest) or 'lin'


def _page_surface(k=SUPER):
    surf = skia.Surface(int(round(PW * k)), int(round(PH * k)))
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.scale(k, k)
    c.translate(-SX0, -SY0)
    return surf, c


def _one(img, w=PW, h=PH):
    """A 1x copy of a SUPER image (for the wide shot, drawn pixel-aligned)."""
    surf = skia.Surface(int(w), int(h))
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.drawImageRect(img.withDefaultMipmaps(), skia.Rect.MakeWH(w, h), MIP)
    return surf.makeImageSnapshot()


def pair(img, w=PW, h=PH):
    return {"s": img, "o": _one(img, w, h)}


def _strips(over_img):
    """Non-overlapping page rectangles that hold everything visible in an overlay image: the paper
    margins, the gutter band and the foreground plants (blitting only these is ~4x cheaper)."""
    import numpy as np
    a = np.array(over_img)[..., 3]
    k = over_img.width() / PW
    m = 30                                       # margin strip (page units): torn edge + its shadow
    gw = 135                                     # half-width of the gutter band
    out = [(SX0, SY0, SX1, SY0 + m), (SX0, SY1 - m, SX1, SY1), (SX0, SY0 + m, SX0 + 56, SY1 - m),
           (SX1 - 56, SY0 + m, SX1, SY1 - m), (GUTTER - gw, SY0 + m, GUTTER + gw, SY1 - m)]
    for (x0, x1) in ((SX0 + 56, GUTTER - gw), (GUTTER + gw, SX1 - 56)):
        sub = a[int((m) * k):int((PH - m) * k), int((x0 - SX0) * k):int((x1 - SX0) * k)]
        ys, xs = np.nonzero(sub > 3)
        if len(ys):
            bx0 = x0 + xs.min() / k - 2
            bx1 = x0 + xs.max() / k + 2
            by0 = SY0 + m + ys.min() / k - 2
            out.append((max(x0, bx0), max(SY0 + m, by0), min(x1, bx1), SY1 - m))
    return out


def backdrop(name, mood):
    """A page's cached images: 'back' (sky + land, opaque) and 'over' (foreground plants, the paper
    margin with its torn edge and the gutter shading), each at SUPER and 1x, plus the overlay strips."""
    key = (name, mood)
    if key in _BD:
        return _BD[key]
    if len(_BD) > 8:
        _BD.pop(next(iter(_BD)))
    P = palette(mood, name)
    seed = zlib.crc32(name.encode()) % 997
    back_s, back = _page_surface()
    front_s, front = _page_surface()
    BACKDROPS.get(name, bd_road)(back, back, front, P, seed)
    back_img = T.print_image(back_s.makeImageSnapshot(), strength=0.03, grain=0.022, seed=seed)
    front.save(); front.resetMatrix()
    front.drawImage(_gutter_overlay(), 0, 0)
    front.restore()
    over_img = front_s.makeImageSnapshot()
    d = {"back": pair(back_img), "over": pair(over_img)}
    d["strips"] = _strips(over_img)
    _BD[key] = d
    return d


def blit(c, im, alpha=1.0, strips=None, rect=None, sampling=None):
    """Draw a cached page-sized image pair at the page (pixel-aligned + nearest when the camera rests)."""
    mode = _MODE[0]
    img = im["o"] if mode == "one" else im["s"]
    k = img.width() / PW if rect is None else img.width() / rect.width()
    samp = sampling or (NEAREST if mode in ("one", "super") else LIN)
    p = None
    if alpha < 0.999:
        p = skia.Paint()
        p.setAlphaf(alpha)
    if strips is None:
        c.drawImageRect(img, rect or skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1), samp, p)
        return
    for (x0, y0, x1, y1) in strips:
        px0, py0 = round((x0 - SX0) * k), round((y0 - SY0) * k)
        px1, py1 = round((x1 - SX0) * k), round((y1 - SY0) * k)
        if px1 <= px0 or py1 <= py0:
            continue
        src = skia.Rect.MakeLTRB(px0, py0, px1, py1)
        dst = skia.Rect.MakeLTRB(SX0 + px0 / k, SY0 + py0 / k, SX0 + px1 / k, SY0 + py1 / k)
        c.drawImageRect(img, src, dst, samp, p, skia.Canvas.kStrict_SrcRectConstraint)


# ====================================================================== figures
# Flat, coloured, printed storybook people on the shadow-puppet skeleton (same _pose numbers, same
# proportions), so every @pact pose works unchanged. Colours are stable per puppet id.
SKIN = ["#c98d5f", "#ad7148", "#94603f", "#d6a06e", "#b97c50", "#8a5538", "#c2865a"]
HAIR = ["#3b2418", "#4a2c1c", "#2e1c16", "#5a3620"]
ROBES = [  # (robe, mantle / head-cloth, hem band, hem pattern)
    ("#2f7d78", "#e9d9b4", "#c95f3a", "#f3e3bf"),      # teal, cream cloth, terracotta hem
    ("#c25b3a", "#f0c46a", "#5e3358", "#f0c46a"),      # terracotta, honey, plum hem
    ("#5e3358", "#d9788a", "#eea23e", "#5e3358"),      # plum, rose, saffron hem
    ("#7c8a3a", "#f3e3bf", "#b8466c", "#f3e3bf"),      # olive, cream, berry hem
    ("#b8466c", "#f3e3bf", "#2f7d78", "#f0c46a"),      # berry, cream, teal hem
    ("#3c6a8a", "#eea23e", "#e9d9b4", "#c25b3a"),      # indigo-teal, saffron, cream hem
    ("#8a5a3a", "#9fbf9a", "#eea23e", "#8a5a3a"),      # brown, sage, saffron hem
    ("#d58a3a", "#5e3358", "#2f7d78", "#f3e3bf"),      # saffron-orange, plum, teal hem
]
KIND_ROBE = {"jesus": ("#f1e6cc", "#b8466c", "#e2a64c", "#f8efd8"), "priest": ("#2d5470", "#f1e6cc", "#e2a64c", "#b8466c"),
             "king": ("#9c2f55", "#e2a64c", "#5e3358", "#f0c46a"), "soldier": ("#b4523a", "#e2a64c", "#5e3358", "#f0c46a"),
             "shepherd": ("#8a7a3e", "#e9d9b4", "#c25b3a", "#e9d9b4"), "elder": ("#5e3358", "#ece0c4", "#2f7d78", "#ece0c4")}
EYE = "#2a1620"
SHADOW_DROP = None
VEILS = ["#e8949c", "#f3e8cf", "#62aea4", "#c44a74", "#a9bd82", "#f0b45a"]     # women's head-cloths


def figure_colours(pid, kind):
    h = zlib.crc32(f"{pid}".encode())
    robe = KIND_ROBE.get(kind) or ROBES[h % len(ROBES)]
    if kind in ("woman", "girl") and robe[0] in ("#7c8a3a", "#8a5a3a"):
        robe = ROBES[(h + 2) % len(ROBES)]
    skin = SKIN[(h // 7) % len(SKIN)]
    hair = HAIR[(h // 11) % len(HAIR)]
    veil = [v for v in VEILS if v != robe[0]][(h // 13) % (len(VEILS) - 1)]
    return dict(robe=robe[0], cloth=robe[1], hem=robe[2], pat=robe[3], skin=skin, hair=hair, veil=veil,
                beard="#d8d0c4" if kind == "elder" else hair, seed=h % 997)


def _seg(c, x, y, ang, l1, l2, bend, w1, w2, col1, col2, cap_col=None):
    """A two-segment limb (upper in col1, lower in col2); returns (elbow, hand)."""
    a1 = math.radians(ang)
    ex, ey = x + math.sin(a1) * l1, y + math.cos(a1) * l1
    a2 = math.radians(ang + bend)
    hx, hy = ex + math.sin(a2) * l2, ey + math.cos(a2) * l2
    c.drawLine(ex, ey, hx, hy, stroke(col2, w2))
    c.drawLine(x, y, ex, ey, stroke(col1, w1))
    return (ex, ey), (hx, hy)


def _robe_path(sh_y, hem, long_robe):
    return smooth_closed([(-14, sh_y - 2), (14, sh_y - 2), (22, sh_y + 40), (28 if long_robe else 22, hem),
                          (-34 if long_robe else -24, hem), (-22, sh_y + 40)], 0.3)


def _hem_band(c, body, hem, col, pat, kind=0, h=11):
    """A patterned hem band clipped to the robe (triangles, dots or a zigzag)."""
    c.save()
    c.clipPath(body, doAntiAlias=True)
    c.drawRect(skia.Rect.MakeLTRB(-50, hem - h, 50, hem + 2), fill(col))
    if kind == 0:
        T.tri_border(c, -50, 50, hem - h + 1, h * 0.62, pat)
    elif kind == 1:
        for k in range(14):
            c.drawCircle(-46 + k * 7, hem - h / 2, 1.6, fill(pat))
    else:
        p = skia.Path()
        p.moveTo(-50, hem - h * 0.3)
        for k in range(26):
            p.lineTo(-50 + k * 4, hem - h * (0.75 if k % 2 else 0.3))
        c.drawPath(p, stroke(pat, 1.6))
    c.restore()


def draw_person(c, kind, t, q, F):
    """A storybook person. F = figure_colours(); geometry and poses follow shadow.draw_person."""
    small = kind in ("boy", "girl")
    elder = kind == "elder"
    long_robe = kind in ("king", "priest", "jesus", "woman", "elder")
    tunic = kind == "soldier"
    robe, cloth, hemc, pat, skin, hair = F["robe"], F["cloth"], F["hem"], F["pat"], F["skin"], F["hair"]
    robe_back = shade(robe, -0.22)
    sandal = "#4a2a1e"
    c.save()
    if small:
        c.scale(0.72, 0.72)
    if q["lying"]:
        c.translate(0, -34)
        c.rotate(-90)
        c.translate(0, 85)
    elif q["rot"]:
        c.rotate(q["rot"])
    c.translate(q["jit"] * math.sin(t * 57), -q["hop"])
    drop = q["drop"]
    hip_y = -52 + drop
    bare_legs = not long_robe
    leg_col = skin if bare_legs else robe_back
    # legs
    if q["legs"] == "kneel":
        _seg(c, -4, hip_y, 10, 26, 26, -80, 9, 9, leg_col, leg_col)            # back shin on the ground
        _seg(c, 4, hip_y, 70, 26, 26, -95, 9, 9, leg_col, leg_col)             # front knee up
    elif q["legs"] == "sit":
        _seg(c, -6, hip_y, 78, 28, 26, -78, 9, 9, shade(leg_col, -0.1), shade(leg_col, -0.1))
        _seg(c, 0, hip_y, 82, 28, 26, -82, 9, 9, leg_col, leg_col)
    elif not long_robe or q["stride"]:
        s = q["stride"]
        for k, sgn in ((1, -1), (0, 1)):
            lc = leg_col if k == 0 else shade(leg_col, -0.12)
            _, (ax, ay) = _seg(c, 2 - k * 4, hip_y, 18 * s * sgn, 27, 26, -10 * max(0, -s * sgn), 9, 8.5, lc, lc)
            c.drawOval(skia.Rect.MakeLTRB(ax - 3, ay - 5, ax + 13, ay + 3), fill(sandal))
    else:
        c.drawOval(skia.Rect.MakeLTRB(-10, -6, 6, 2), fill(shade(sandal, 0.1)))
        c.drawOval(skia.Rect.MakeLTRB(2, -6, 18, 2), fill(sandal))
    # upper body (bends at the hips)
    c.save()
    c.translate(0, hip_y)
    c.rotate(q["bend"] + ((14 if q["af"] < 110 else 5) if elder else 0))       # an old man's stoop (straighter, arms up)
    sh_y = -80
    hem = 54 if long_robe else (16 if tunic else 30)
    if q["legs"] in ("kneel", "sit"):
        hem = min(hem, 10)
    # back arm (behind the body), darker
    sleeve_full = long_robe
    (_, _), (hx, hy) = _seg(c, -4, sh_y + 6, q["ab"], 26, 25, q["bb"], 9.5, 8, robe_back,
                            robe_back if sleeve_full else shade(skin, -0.12))
    c.drawCircle(hx, hy, 5, fill(shade(skin, -0.12)))
    if kind == "king":     # cape behind
        c.drawPath(smooth_closed([(-10, sh_y), (-42, hem + 4), (-12, hem)], 0.4), fill(cloth))
        for k in range(5):
            c.drawCircle(-36 + k * 5, hem - 2 - k * 6, 1.8, fill(robe))
    if kind == "soldier":  # shield on the back arm
        c.drawCircle(-14, sh_y + 30, 19, fill("#2f7d78"))
        c.drawCircle(-14, sh_y + 30, 19, stroke("#e2a64c", 3))
        T.spiral(c, -14, sh_y + 30, 11, "#f0c46a", 2.2, 2.0)
    body = _robe_path(sh_y, hem, long_robe)
    c.drawPath(body, fill(robe))
    # the mantle / shawl: a translucent overlapping layer (a third tone where it overlaps the robe)
    if kind in ("jesus", "man", "elder", "shepherd", "lame", "priest") or kind == "woman":
        mantle = smooth_closed([(-12, sh_y - 1), (8, sh_y - 1), (-2, sh_y + 46), (-26 if long_robe else -18, hem - (6 if long_robe else 4)),
                                (-30 if long_robe else -22, sh_y + 52)], 0.35)
        if kind == "jesus":
            mantle = smooth_closed([(-13, sh_y - 1), (10, sh_y), (16, sh_y + 30), (4, sh_y + 70), (-30, hem - 8), (-26, sh_y + 40)], 0.35)
        mcol = cloth if kind != "woman" else F["veil"]
        c.save()
        c.clipPath(body, doAntiAlias=True)
        c.drawPath(mantle, fill(mcol, alpha=0.86))
        c.drawPath(mantle, fill(mcol, alpha=0.35, blend=skia.BlendMode.kMultiply))
        c.restore()
    if kind == "priest":   # breastplate of twelve coloured stones
        cols = ["#b8466c", "#e2a64c", "#2f7d78", "#c25b3a"]
        c.drawPath(rrect_path(-6, sh_y + 14, 22, 26, 3), fill("#e2a64c"))
        for i in range(12):
            c.drawRect(skia.Rect.MakeXYWH(-4 + (i % 3) * 6.5, sh_y + 16 + (i // 3) * 6, 5, 4.6), fill(cols[i % 4]))
    _hem_band(c, body, hem, hemc, pat, kind=F["seed"] % 3, h=11 if long_robe else 9)
    # belt
    c.save()
    c.clipPath(body, doAntiAlias=True)
    bc = hemc if kind != "jesus" else "#e2a64c"
    c.drawRect(skia.Rect.MakeLTRB(-40, sh_y + 52, 40, sh_y + 58), fill(bc))
    c.restore()
    if kind == "jesus":    # a soft gold sash
        c.drawLine(-10, sh_y + 6, 16, sh_y + 52, stroke("#e2a64c", 3.2, 0.8))
    # head
    hy0 = sh_y - 22
    c.save()
    c.translate(4, hy0)
    c.rotate(q["head"])
    if kind in ("woman",):     # the head-cloth: over the crown, framing the face, draped down the back
        veil = F["veil"]
        c.drawPath(smooth_closed([(15, -17), (2, -26), (-15, -23), (-25, -8), (-28, 14), (-35, 44), (-20, 50), (-9, 32),
                                  (-5, 14)], 0.4), fill(veil))
        c.drawPath(smooth_closed([(-27, 16), (-35, 44), (-20, 50), (-14, 40)], 0.4), fill(shade(veil, -0.12), alpha=0.6))
    if kind == "jesus":
        c.drawPath(smooth_closed([(-12, -18), (10, -17), (6, -6), (-6, 6), (-10, 28), (-24, 24), (-21, -4)], 0.4), fill(hair))
    if kind == "girl":
        c.drawPath(smooth_closed([(-14, -8), (-30, 2), (-27, 14), (-12, 5)], 0.4), fill(hair))
        c.drawCircle(-29, 12, 4, fill(hemc))
    c.drawCircle(0, 0, 17, fill(skin))
    face = kind != "jesus"
    if face:
        c.drawPath(poly([(14, -4), (23, 3), (14, 6)]), fill(skin))                          # nose
        c.drawCircle(8, -3, 2.4, fill(EYE))                                                  # dot eye
        c.drawCircle(10, 6, 3.2, fill("#e07a6a", alpha=0.35))                               # a warm cheek
    if kind in ("man", "shepherd", "lame"):
        hc = cloth
        c.drawPath(smooth_closed([(-18, -6), (-10, -20), (8, -21), (17, -10), (2, -12), (-14, 6), (-26, 26)], 0.4), fill(hc))
        c.drawLine(-15, -13, 15, -13, stroke(hemc, 2.6))
        if kind == "shepherd":
            for k in range(3):
                c.drawLine(-20 + k * 4, -2 + k * 8, -12 + k * 4, -8 + k * 8, stroke(hemc, 1.6, 0.8))
    if kind in ("man", "elder", "king", "shepherd", "priest", "lame", "jesus"):
        bcol = F["beard"] if kind != "jesus" else hair
        c.drawPath(smooth_closed([(2, 8), (20, 8), (14, 26 if elder else 18), (2, 22 if elder else 16)], 0.4), fill(bcol))
        if kind != "jesus":
            c.drawPath(smooth_closed([(-6, -2), (2, 6), (2, 14), (-8, 8)], 0.4), fill(bcol))          # sideburn
    if kind == "woman":
        veil = F["veil"]
        c.drawPath(smooth_closed([(-12, -12), (-6, -15), (-4, 2), (-11, 6)], 0.4), fill(hair))          # hair at the temple
        c.drawPath(smooth_closed([(-21, -4), (-15, -19), (1, -25), (16, -17), (18, -11), (7, -13), (-5, -13), (-14, -3)], 0.4),
                   fill(veil))
        c.drawPath(smooth_open([(-16, -11), (-2, -19), (16, -13)], 0.4), stroke(hemc, 2.4))
        for k in range(3):
            c.drawCircle(-27 + k * 1.5, 18 + k * 9, 1.8, fill(hemc, alpha=0.9))
    if kind == "boy":
        c.drawPath(smooth_closed([(-17, -4), (-7, -20), (12, -19), (4, -12), (-8, -6)], 0.4), fill(hair))
    if kind == "girl":
        c.drawPath(smooth_closed([(-17, -2), (-8, -19), (12, -18), (4, -12), (-6, -6)], 0.4), fill(hair))
    if elder:
        c.drawPath(smooth_closed([(-18, -4), (-10, -19), (8, -20), (16, -11), (2, -12), (-12, 4), (-22, 22)], 0.4), fill(cloth))
        c.drawLine(-15, -13, 15, -13, stroke(hemc, 2.2))
    if kind == "king":
        c.drawPath(smooth_closed([(-16, -6), (-8, -17), (8, -17), (12, -8)], 0.4), fill(hair))
        crown = poly([(-14, -13), (-12, -33), (-6, -21), (0, -37), (6, -21), (12, -33), (14, -13)])
        c.drawPath(crown, fill("#e2a64c"))
        c.drawCircle(0, -24, 2.6, fill("#b8466c"))
        c.drawLine(-13, -15, 13, -15, stroke("#c27a2a", 2.4))
    if kind == "soldier":
        c.drawPath(smooth_closed([(-18, -2), (-14, -18), (10, -21), (18, -7)], 0.3), fill("#e2a64c"))
        c.drawPath(smooth_closed([(-20, -16), (-4, -35), (14, -31), (-10, -22)], 0.4), fill("#b8466c"))   # crest
    if kind == "priest":
        c.drawPath(smooth_closed([(-14, -10), (-10, -36), (0, -42), (10, -36), (14, -10)], 0.4), fill(cloth))
        c.drawLine(-13, -16, 13, -16, stroke("#2f7d78", 3))
    c.restore()
    if q["carry"]:
        _carried_lamb(c, -12, sh_y - 4)
    # front arm (+ props)
    (ex, ey), (hx, hy) = _seg(c, 6, sh_y + 6, q["af"], 26, 25, q["fb"], 10, 8.5, robe,
                              robe if sleeve_full else skin)
    c.drawCircle(hx, hy, 5.5, fill(skin))
    if q["item"]:                       # a little cloth bundle / purse
        c.drawCircle(hx + 9, hy - 4, 9, fill("#e2a64c"))
        c.drawCircle(hx + 9, hy - 4, 9, fill("#c27a2a", alpha=0.35, blend=skia.BlendMode.kMultiply))
        c.drawLine(hx + 4, hy - 11, hx + 14, hy - 11, stroke("#7a4a30", 2.2))
    staff = "#7a4a30"
    if (kind == "shepherd" or elder) and q["af"] >= 110 and elder:
        # arms raised: no staff, a little horn of oil held up instead (Samuel anointing)
        horn = smooth_closed([(hx - 4, hy - 4), (hx + 2, hy - 26), (hx + 12, hy - 36), (hx + 10, hy - 26), (hx + 5, hy - 2)], 0.4)
        c.drawPath(horn, fill("#eab45a"))
        c.drawLine(hx - 3, hy - 10, hx + 6, hy - 12, stroke("#b8742e", 2.0, 0.8))
    elif (kind == "shepherd" or elder) and q["af"] < 110:
        c.drawLine(hx + 2, hy - 70, hx + 2, -hip_y + 2, stroke(staff, 4.5))
        if kind == "shepherd":
            c.drawPath(smooth_open([(hx + 2, hy - 70), (hx + 4, hy - 92), (hx + 20, hy - 96), (hx + 24, hy - 80)]), stroke(staff, 4.5))
    if kind == "soldier":
        c.drawLine(hx + 2, hy - 120, hx + 2, -hip_y + 4, stroke(staff, 3.5))
        c.drawPath(poly([(hx - 4, hy - 118), (hx + 2, hy - 136), (hx + 8, hy - 118)]), fill("#c8c2b0"))
    if kind == "lame":
        c.drawLine(hx, hy, hx + 10, -hip_y + 2, stroke(staff, 4))
        c.drawLine(hx - 8, hy - 2, hx + 8, hy - 2, stroke(staff, 4))
    c.restore()
    c.restore()


def _carried_lamb(c, bx, by):
    fleece, face = "#f3ead6", "#4a2e3a"
    for i in range(9):
        a = i / 9 * math.tau
        c.drawCircle(bx + math.cos(a) * 26, by + math.sin(a) * 10, 10, fill(fleece))
    c.drawOval(skia.Rect.MakeLTRB(bx - 30, by - 12, bx + 30, by + 12), fill(fleece))
    for dx in (0, 7):
        c.drawLine(bx + 24 + dx, by + 6, bx + 36 + dx, by + 20, stroke(face, 5))
    c.drawOval(skia.Rect.MakeLTRB(bx - 54, by - 20, bx - 28, by - 2), fill(face))
    c.drawOval(skia.Rect.MakeLTRB(bx - 34, by - 24, bx - 26, by - 8), fill(shade(face, 0.2)))
    c.drawCircle(bx - 46, by - 12, 2.0, fill("#f3ead6"))


def draw_animal(c, kind, t, p):
    """Storybook animals (geometric bodies, translucent facets, patterned horns / blankets / manes)."""
    lying = p.act in ("lie", "sleep")
    walking = p.moving(t)
    ph = p.walk_dist * 30
    c.save()
    if kind == "lamb":
        c.scale(0.66, 0.66)
        kind = "sheep"

    def legs(xs, top, length, w, col, hoof=None):
        for far in (True, False):
            for i, lx in enumerate(xs):
                if lying or (i % 2 == 0) != far:
                    continue
                a = 16 * math.sin(ph + (i % 2) * math.pi) if walking else 0
                lc = shade(col, -0.18) if far else col
                _, (hx, hy) = _seg(c, lx, top, a, length * 0.55, length * 0.45, -abs(a) * 0.4, w, w * 0.9, lc, lc)
                if hoof:
                    c.drawCircle(hx, hy - 1, w * 0.55, fill(hoof))

    def eye(x, y, r=2.4, light=False):
        if light:
            c.drawCircle(x, y, r + 1.4, fill("#f3ead6"))
            c.drawCircle(x + 0.4, y, r * 0.6, fill(EYE))
        else:
            c.drawCircle(x, y, r, fill(EYE))

    if kind == "sheep":
        fleece, face = "#f2e8d2", "#4a2e3a"
        dy = 18 if lying else 0
        legs((-22, -12, 14, 24), -30, 30, 6, face)
        for i in range(9):
            ang = i / 9 * math.tau
            c.drawCircle(math.cos(ang) * 30, -50 + dy + math.sin(ang) * 18, 15, fill(fleece))
        c.drawOval(skia.Rect.MakeLTRB(-34, -70 + dy, 34, -30 + dy), fill(fleece))
        c.drawOval(skia.Rect.MakeLTRB(-30, -52 + dy, 26, -30 + dy), fill("#d9c9b0", alpha=0.5, blend=skia.BlendMode.kMultiply))
        for (sx_, sy_) in ((-18, -58), (2, -62), (-6, -44), (16, -48)):
            T.spiral(c, sx_, sy_ + dy, 5.5, "#d6c4a6", 1.4, 1.6)
        c.drawOval(skia.Rect.MakeLTRB(28, -74 + dy, 56, -54 + dy), fill(face))
        c.drawOval(skia.Rect.MakeLTRB(22, -78 + dy, 34, -62 + dy), fill(shade(face, 0.18)))
        c.drawCircle(30, -76 + dy, 6, fill(fleece))                       # a little top-knot
        eye(46, -68 + dy, 2.0, light=True)
    elif kind == "donkey":
        body, belly, dark = "#9b8a9c", "#efe2c8", "#4a3442"
        dy = 26 if lying else 0
        legs((-30, -18, 18, 30), -50, 48, 7, body, hoof=dark)
        c.drawLine(-42, -72 + dy, -56, -40 + dy, stroke(body, 4))
        c.drawCircle(-56, -38 + dy, 5, fill(dark))
        c.drawOval(skia.Rect.MakeLTRB(-44, -82 + dy, 40, -44 + dy), fill(body))
        c.drawPath(smooth_closed([(-36, -54 + dy), (30, -56 + dy), (22, -44 + dy), (-30, -45 + dy)], 0.4), fill(belly, alpha=0.75))
        c.drawPath(poly([(26, -76 + dy), (44, -112 + dy), (58, -104 + dy), (40, -60 + dy)]), fill(body))
        c.drawPath(smooth_closed([(42, -116 + dy), (74, -100 + dy), (70, -90 + dy), (44, -98 + dy)], 0.4), fill(body))
        c.drawPath(smooth_closed([(62, -104 + dy), (74, -100 + dy), (70, -90 + dy), (60, -94 + dy)], 0.4), fill(belly))
        for k in (1, 0):
            ear = smooth_closed([(44 - 6 * k, -112 + dy), (40 - 8 * k, -142 + dy), (50 - 6 * k, -114 + dy)], 0.3)
            c.drawPath(ear, fill(body if k == 0 else shade(body, -0.15)))
        c.drawPath(smooth_closed([(44, -116 + dy), (42, -134 + dy), (47, -116 + dy)], 0.3), fill(dark, alpha=0.6))
        mane = skia.Path()                                                # spiky mane along the neck
        for k in range(7):
            u = k / 6
            bx_, by_ = lerp(28, 44, u), lerp(-74, -112, u) + dy
            mane.moveTo(bx_ - 3, by_ + 2); mane.lineTo(bx_ - 9, by_ - 4); mane.lineTo(bx_ + 3, by_ - 2); mane.close()
        c.drawPath(mane, fill(dark))
        # a folk saddle blanket
        blanket = poly([(-20, -84 + dy), (14, -84 + dy), (18, -58 + dy), (-24, -58 + dy)])
        c.drawPath(blanket, fill("#b8466c"))
        for k in range(3):
            c.drawLine(-22, -78 + k * 8 + dy, 16, -78 + k * 8 + dy, stroke("#f0c46a", 2))
        for k in range(5):
            c.drawLine(-22 + k * 10, -58 + dy, -22 + k * 10, -52 + dy, stroke("#f0c46a", 2))
        eye(56, -106 + dy, 2.2)
    elif kind == "lion":
        body, mane1, mane2 = "#e6a84a", "#c25b3a", "#eea23e"
        dy = 24 if lying else 0
        legs((-34, -20, 20, 34), -44, 44, 10, body)
        c.drawPath(smooth_open([(-48, -66 + dy), (-74, -50 + dy), (-80, -76 + dy)]), stroke(body, 4))
        c.drawCircle(-80, -78 + dy, 6, fill(mane1))
        c.drawOval(skia.Rect.MakeLTRB(-50, -80 + dy, 40, -40 + dy), fill(body))
        for ring, (r0, r1, col) in enumerate(((38, 24, mane1), (30, 18, mane2))):
            mane = skia.Path()
            for i in range(24):
                ang = i / 24 * math.tau + ring * 0.13
                r = r0 if i % 2 == 0 else r1
                (mane.moveTo if i == 0 else mane.lineTo)(42 + math.cos(ang) * r, -84 + dy + math.sin(ang) * r)
            mane.close()
            c.drawPath(mane, fill(col))
        c.drawOval(skia.Rect.MakeLTRB(46, -94 + dy, 80, -66 + dy), fill(body))
        c.drawOval(skia.Rect.MakeLTRB(66, -82 + dy, 82, -68 + dy), fill("#f3e3bf"))
        c.drawCircle(80, -79 + dy, 2.6, fill(EYE))
        if p.act == "sleep":
            c.drawLine(60, -84 + dy, 68, -84 + dy, stroke(EYE, 2))
        else:
            eye(64, -84 + dy, 2.4)
    elif kind == "dove":
        flap = math.sin(t * 14) if (walking or p.ymode == "high") else 0.2
        white, line = "#f6efe0", "#c9bfae"
        c.drawOval(skia.Rect.MakeLTRB(-22, -26, 18, -8), fill(white))
        c.drawCircle(20, -24, 8, fill(white))
        c.drawPath(poly([(26, -26), (36, -22), (26, -20)]), fill("#e2a64c"))
        c.drawPath(poly([(-20, -18), (-38, -26), (-36, -12)]), fill(white))
        wing = smooth_closed([(-8, -20), (4, -20), (-4, -20 - 34 * flap), (-14, -20 - 30 * flap)], 0.4)
        c.drawPath(wing, fill(shade(white, -0.04)))
        for k in range(3):                                               # scalloped feathers
            c.drawPath(smooth_open([(-16 + k * 8, -14), (-12 + k * 8, -10), (-8 + k * 8, -14)]), stroke(line, 1.3))
        c.drawCircle(22, -26, 1.8, fill("#3c6a8a"))
    elif kind == "camel":
        body, dark = "#d9a466", "#7a4a30"
        dy = 40 if lying else 0
        legs((-34, -22, 22, 34), -72, 70, 7, body, hoof=dark)
        c.drawPath(smooth_closed([(-46, -76 + dy), (-26, -124 + dy), (-4, -100 + dy), (14, -122 + dy), (40, -82 + dy),
                                  (30, -66 + dy), (-40, -64 + dy)], 0.4), fill(body))
        c.drawPath(smooth_open([(34, -84 + dy), (56, -120 + dy), (60, -150 + dy)]), stroke(body, 12))
        c.drawOval(skia.Rect.MakeLTRB(52, -164 + dy, 84, -146 + dy), fill(body))
        blanket = poly([(-24, -100 + dy), (8, -98 + dy), (14, -70 + dy), (-30, -70 + dy)])
        c.drawPath(blanket, fill("#2f7d78"))
        T.tri_border(c, -30, 14, -78 + dy, 7, "#f0c46a")
        for k in range(6):
            c.drawCircle(-28 + k * 8, -66 + dy, 2.6, fill("#b8466c"))
        eye(70, -158 + dy, 2)
    elif kind == "elephant":
        body, cloth = "#8e97a6", "#b8466c"
        dy = 30 if lying else 0
        legs((-40, -22, 22, 40), -60, 58, 16, body)
        c.drawOval(skia.Rect.MakeLTRB(-64, -132 + dy, 52, -50 + dy), fill(body))
        c.drawOval(skia.Rect.MakeLTRB(30, -140 + dy, 86, -86 + dy), fill(body))
        c.drawPath(smooth_closed([(30, -128 + dy), (16, -110 + dy), (24, -90 + dy), (46, -92 + dy), (44, -120 + dy)], 0.4),
                   fill(shade(body, -0.15)))
        sw = 6 * math.sin(t * 1.6)
        c.drawPath(smooth_open([(80, -104 + dy), (96, -80 + dy), (92 + sw, -50 + dy), (100 + sw, -40 + dy)]), stroke(body, 11))
        c.drawPath(poly([(-30, -132 + dy), (20, -132 + dy), (16, -92 + dy), (-26, -92 + dy)]), fill(cloth))
        T.diamonds(c, -24, 14, -120 + dy, 14, "#f0c46a")
        T.scallops(c, -26, 16, -92 + dy, 4, "#f0c46a")
        c.drawLine(-62, -110 + dy, -72, -80 + dy, stroke(body, 3))
        eye(68, -118 + dy, 2.4)
    elif kind == "giraffe":
        body, spot = "#eeb04a", "#c25b3a"
        legs((-26, -14, 14, 26), -92, 90, 6, body)
        c.drawOval(skia.Rect.MakeLTRB(-38, -128, 36, -90), fill(body))
        c.drawPath(poly([(18, -122), (50, -236), (62, -232), (34, -104)]), fill(body))
        c.drawOval(skia.Rect.MakeLTRB(46, -256, 84, -232), fill(body))
        c.drawLine(52, -252, 50, -268, stroke(spot, 3)); c.drawLine(58, -252, 58, -268, stroke(spot, 3))
        rnd = random.Random(3)
        for k in range(9):
            x_, y_ = rnd.uniform(-28, 26), rnd.uniform(-122, -96)
            c.drawPath(poly([(x_, y_ - 5), (x_ + 6, y_), (x_ + 2, y_ + 6), (x_ - 5, y_ + 3)]), fill(spot))
        for k in range(5):
            x_, y_ = lerp(30, 54, k / 4), lerp(-120, -222, k / 4)
            c.drawPath(poly([(x_ - 3, y_ - 4), (x_ + 4, y_ - 2), (x_ + 2, y_ + 5), (x_ - 4, y_ + 3)]), fill(spot))
        c.drawLine(-36, -118, -50, -90, stroke(body, 3))
        eye(64, -248, 2)
    if p.act == "sleep":
        f = font("title", 22)
        for k in range(3):
            u = (t * 0.6 + k / 3) % 1
            draw_text(c, "z", 40 + 14 * k + 8 * u, -100 - 40 * u, f, "#5e3358", "center", alpha=0.8 * (1 - u))
    c.restore()


OBJ = dict(wall="#f3deb0", wall2="#e8bc7a", wall3="#d8875c", roof="#c65b3d", door="#2f6f6c", window="#4f2e4a",
           terra="#cf6a3e", plum="#5e3358", berry="#b8466c", teal="#2f7d78", saffron="#eea23e", honey="#f0bd5c",
           cream="#f8ecd2", leaf="#62a04c", leaf2="#a6c66a", leaf3="#3f8a68", trunk="#7a4a30", wood="#9a6a42",
           wood2="#7a4e30", rock="#d2aa7e", rock2="#a87b57", rock3="#ecd3a6", stone="#c9b8a0", stone2="#a89880",
           grey="#aeabb6", grey2="#8c8898", grey3="#d6d3da", grey4="#6f6a7c")


def draw_object(c, kind, t, p, state):
    O = OBJ
    storm = state["storm"]
    seed = zlib.crc32(p.id.encode()) % 97
    if kind in ("boat", "ark"):
        big = kind == "ark"
        w = 230 if big else 150
        c.save()
        hull = skia.Path()
        hull.moveTo(-w, -46); hull.cubicTo(-w + 40, 18, w - 40, 18, w, -46)
        hull.lineTo(w - 20, -54); hull.lineTo(-w + 20, -54); hull.close()
        if big:
            c.drawRect(skia.Rect.MakeLTRB(-120, -150, 120, -52), fill(O["wall2"]))
            for k in range(7):
                c.drawLine(-120, -140 + k * 14, 120, -140 + k * 14, stroke(O["wood2"], 1.4, 0.35))
            c.drawPath(poly([(-140, -146), (0, -200), (140, -146)]), fill(O["roof"]))
            T.tri_border(c, -120, 120, -146, 9, O["saffron"])
            for wx in (-70, 0, 70):
                c.drawPath(T.arch_path(wx, -98, 26, 30), fill(O["window"]))
        tex(c, hull, O["wood"], 0.3, seed)
        c.save(); c.clipPath(hull, doAntiAlias=True)
        c.drawRect(skia.Rect.MakeLTRB(-w, -40, w, -26), fill(O["teal"]))
        T.tri_border(c, -w, w, -40, 9, O["saffron"])
        c.drawRect(skia.Rect.MakeLTRB(-w, -12, w, 30), fill(O["wood2"], alpha=0.5))
        c.restore()
        if not big:
            c.drawLine(0, -54, 0, -210, stroke(O["wood2"], 5))
            sail = smooth_closed([(4, -204), (76, -120), (4, -70)], 0.3)
            c.drawPath(sail, fill(O["cream"]))
            c.save(); c.clipPath(sail, doAntiAlias=True)
            for k in range(3):
                c.drawRect(skia.Rect.MakeLTRB(0, -180 + k * 40, 90, -168 + k * 40), fill(O["terra"], alpha=0.85))
            c.restore()
            c.drawPath(poly([(0, -210), (22, -204), (0, -198)]), fill(O["berry"]))
        c.restore()
    elif kind == "house":
        body = rect_path(-80, -130, 80, 0)
        tex(c, body, O["wall"], 0.3, seed, edge=0.25, edge_w=40)
        multiply(c, rect_path(30, -130, 80, 0), shade(O["wall"], -0.1), 0.45)
        tex(c, rect_path(-90, -142, 90, -126), O["wall2"], 0.3, seed + 1)
        T.tri_border(c, -80, 80, -126, 10, O["terra"])
        c.drawRect(skia.Rect.MakeLTRB(-82, -24, 82, -18), fill(O["teal"], alpha=0.7))
        c.drawPath(T.arch_path(-14, 0, 44, 70), fill(O["door"]))
        c.drawPath(T.arch_path(-14, 0, 44, 70), stroke(O["saffron"], 3))
        win = T.arch_path(46, -80, 28, 36)
        lit = state.get("mood") == "night"
        c.drawPath(win, fill("#f2c066" if lit else O["window"]))
        c.drawLine(46, -116, 46, -80, stroke(O["wall2"], 2.4))
        for k in range(3):
            c.drawCircle(-60 + k * 10, -100, 3, fill(O["berry"]))
        c.drawPath(smooth_closed([(-74, -24), (-66, -40), (-58, -24)], 0.3), fill(O["leaf"]))      # a potted plant
        c.drawRect(skia.Rect.MakeLTRB(-72, -26, -60, -10), fill(O["terra"]))
    elif kind == "palace":
        tex(c, rect_path(-170, -150, 170, 0), O["wall"], 0.3, seed, edge=0.2, edge_w=50)
        for tx in (-150, 150):
            tex(c, rect_path(tx - 26, -230, tx + 26, 0), O["wall2"], 0.3, seed + 1)
            T.dome(c, tx, -230, 30, O["teal"], rib=O["cream"], seed=seed)
            c.drawLine(tx, -260, tx, -282, stroke(O["saffron"], 3))
            T.tri_border(c, tx - 26, tx + 26, -214, 8, O["berry"])
        T.dome(c, 0, -150, 64, O["saffron"], rib=O["cream"], seed=seed + 2)
        c.drawRect(skia.Rect.MakeLTRB(-170, -150, 170, -138), fill(O["berry"]))
        T.key_border(c, -168, 160, -150, 12, O["cream"], 0.9)
        for k in range(5):
            c.drawPath(T.arch_path(-88 + k * 44, -52, 24, 60), fill(O["window"]))
        c.drawPath(T.arch_path(0, 0, 52, 70), fill(O["door"]))
    elif kind == "throne":
        gold = O["saffron"]
        c.drawRect(skia.Rect.MakeLTRB(-34, -150, -22, 0), fill(gold))
        c.drawRect(skia.Rect.MakeLTRB(22, -60, 34, 0), fill(gold))
        c.drawPath(poly([(-40, -150), (-28, -176), (-16, -150)]), fill(gold))
        c.drawRect(skia.Rect.MakeLTRB(-30, -140, -22, -62), fill(O["berry"]))
        c.drawPath(rrect_path(-36, -64, 72, 16, 6), fill(O["berry"]))
        c.drawRect(skia.Rect.MakeLTRB(-50, -16, 50, 0), fill(O["plum"]))
        T.diamonds(c, -46, 46, -14, 12, gold)
    elif kind == "table":
        c.drawRect(skia.Rect.MakeLTRB(-120, -58, 120, -46), fill(O["wood"]))
        c.drawPath(poly([(-110, -58), (110, -58), (100, -34), (-100, -34)]), fill(O["cream"]))
        for k in range(6):
            c.drawLine(-96 + k * 38, -56, -94 + k * 38, -36, stroke(O["terra"], 3, 0.8))
        for lx in (-104, 96):
            c.drawRect(skia.Rect.MakeLTRB(lx, -48, lx + 8, 0), fill(O["wood2"]))
        c.drawOval(skia.Rect.MakeLTRB(-70, -78, -20, -56), fill(O["honey"]))           # bread
        c.drawLine(-58, -72, -50, -62, stroke(O["wood2"], 2)); c.drawLine(-44, -72, -36, -62, stroke(O["wood2"], 2))
        c.drawPath(poly([(10, -58), (14, -84), (28, -84), (32, -58)]), fill(O["terra"]))   # a jug
        c.drawCircle(70, -66, 10, fill(O["berry"]))
    elif kind == "palm":
        palm_tree(c, 0, 0, 1.25, dict(trunk=O["trunk"], leaf=O["leaf"], leaf2=O["leaf2"], leaf3=O["leaf3"]), seed)
    elif kind == "olive":
        sw = 0.0
        c.drawPath(smooth_closed([(-12, 0), (-10, -50), (-20, -96), (-6, -134), (8, -132), (4, -92), (14, -48), (14, 0)], 0.35),
                   fill(O["trunk"]))
        c.drawPath(smooth_open([(4, -90), (40, -128)]), stroke(O["trunk"], 10))
        c.drawPath(smooth_open([(-10, -100), (-44, -130)]), stroke(O["trunk"], 8))
        lobes = ((-50, -150, 46, O["leaf"]), (50, -150, 46, O["leaf3"]), (0, -180, 56, O["leaf2"]), (-22, -122, 38, O["leaf3"]),
                 (34, -120, 36, O["leaf"]))
        for i, (bx, by, r, col) in enumerate(lobes):
            tex(c, circle_path(bx + sw, by, r), col, 0.3, seed + i, edge=0.2, edge_w=r * 0.5, alpha=0.96)
        rnd = random.Random(seed)
        for k in range(14):
            bx, by, r, _ = lobes[k % 5]
            a, d = rnd.uniform(0, math.tau), rnd.uniform(0.2, 0.8) * r
            c.drawCircle(bx + sw + math.cos(a) * d, by + math.sin(a) * d, 3.0, fill(O["cream"], alpha=0.85))
    elif kind == "bush":
        for i, (bx, by, r, col) in enumerate(((-34, -30, 30, O["leaf3"]), (34, -30, 30, O["leaf"]), (0, -48, 40, O["leaf2"]),
                                             (0, -24, 34, O["leaf"]))):
            tex(c, circle_path(bx, by, r), col, 0.3, seed + i, alpha=0.96)
        for k in range(5):
            T.circle_flower(c, -40 + k * 20, -40 - 18 * math.sin(k * 1.7) ** 2, 6, O["berry"], spokes=6)
    elif kind == "rock":
        out = [(-80, 2), (-77, -26), (-64, -50), (-50, -ROCK_TOP), (47, -ROCK_TOP - 2), (63, -48), (77, -22), (80, 2)]
        tex(c, poly(out), O["grey"], 0.34, seed, edge=0.25, edge_col=O["grey4"], edge_w=40)
        tex(c, poly([(-64, -50), (-50, -ROCK_TOP), (47, -ROCK_TOP - 2), (63, -48), (40, -44), (-40, -44)]), O["grey3"], 0.28,
            seed + 1)                                                                             # the lit flat top
        multiply(c, poly([(40, -44), (63, -48), (77, -22), (80, 2), (30, 2)]), O["grey2"], 0.55)   # the shade side
        multiply(c, poly([(-64, -50), (-40, -44), (-46, 2), (-80, 2), (-77, -26)]), O["grey2"], 0.25)
        for (a, b_) in (((-20, -40), (-8, -18)), ((-8, -18), (-14, 0)), ((22, -38), (30, -12))):        # cracks
            c.drawLine(a[0], a[1], b_[0], b_[1], stroke(O["grey4"], 2.0, 0.55))
        for k in range(7):
            c.drawCircle(-56 + k * 18, -30 + (k % 2) * 8, 2.2, fill(O["grey3"], alpha=0.8))
    elif kind == "well":
        stone = rrect_path(-54, -64, 108, 64, 10)
        tex(c, stone, O["stone"], 0.35, seed, edge=0.25, edge_w=30)
        for k in range(3):
            y = -48 + k * 16
            c.drawLine(-50, y, 50, y, stroke(O["stone2"], 2, 0.6))
            for j in range(4):
                xx = -40 + j * 28 + (k % 2) * 14
                c.drawLine(xx, y, xx, y + 16, stroke(O["stone2"], 2, 0.5))
        c.drawLine(-46, -64, -46, -150, stroke(O["wood"], 7)); c.drawLine(46, -64, 46, -150, stroke(O["wood"], 7))
        c.drawPath(poly([(-62, -146), (0, -176), (62, -146)]), fill(O["roof"]))
        T.tri_border(c, -56, 56, -146, 7, O["saffron"])
        c.drawLine(0, -146, 0, -100, stroke(O["wood2"], 2))
        c.drawPath(rrect_path(-10, -104, 20, 18, 4), fill(O["teal"]))
    elif kind == "wheat":
        _wheat_clump(c, 0, 0, 1.08, dict(saffron=O["saffron"], honey=O["honey"], terra=O["terra"]), seed=seed, sway=0)
        _wheat_clump(c, -24, 0, 0.9, dict(saffron=O["saffron"], honey=O["honey"], terra=O["terra"]), seed=seed + 3, sway=0)
    elif kind == "vine":
        for vx in (-110, 110):
            c.drawRect(skia.Rect.MakeLTRB(vx - 6, -200, vx + 6, 0), fill(O["wood"]))
        c.drawRect(skia.Rect.MakeLTRB(-122, -206, 122, -194), fill(O["wood2"]))
        c.drawPath(smooth_open([(-110, -10), (-80, -120), (-30, -190), (40, -170), (100, -196)]), stroke(O["trunk"], 7))
        rnd = random.Random(7)
        for k in range(16):
            lx, ly = rnd.uniform(-110, 110), rnd.uniform(-200, -120)
            c.drawPath(T.leaf_path(lx, ly, 22, 9, rnd.uniform(-60, 60)), fill(rnd.choice([O["leaf"], O["leaf2"], O["leaf3"]])))
        for gx, gy in ((-60, -150), (10, -160), (70, -150)):
            for i in range(6):
                c.drawCircle(gx + (i % 3 - 1) * 7, gy + (i // 3) * 9 + (4 if i % 3 == 1 else 0), 5.5, fill(O["plum"]))
            c.drawCircle(gx - 2, gy - 2, 2, fill(O["cream"], alpha=0.5))
    elif kind == "campfire":
        for k in (-1, 1):
            c.save(); c.rotate(18 * k); c.drawPath(rrect_path(-34, -12, 68, 12, 5), fill(O["wood2"])); c.restore()
        for k in range(5):
            c.drawCircle(-30 + k * 15, -4, 6, fill(O["stone2"]))
    elif kind == "tent":
        tent = poly([(-90, 0), (0, -120), (90, 0)])
        c.drawPath(tent, fill(O["cream"]))
        c.save(); c.clipPath(tent, doAntiAlias=True)
        for k in range(7):
            c.drawPath(poly([(-90 + k * 26, 0), (0, -120), (-78 + k * 26, 0)]), fill(O["terra"], alpha=0.9))
        c.restore()
        c.drawPath(poly([(-20, 0), (0, -60), (20, 0)]), fill(O["plum"]))
        c.drawLine(0, -120, 0, -138, stroke(O["wood2"], 4))
        c.drawPath(poly([(0, -138), (18, -132), (0, -126)]), fill(O["berry"]))
        c.drawLine(-90, 0, -130, 10, stroke(O["wood2"], 2)); c.drawLine(90, 0, 130, 10, stroke(O["wood2"], 2))




# ====================================================================== figure sprites
# A figure is printed once into a small image (figure + mottle) and re-used while it holds still; it is
# re-printed every frame only while it walks, hops, waves ... The cut-paper shadow and the mood's light
# are applied when the sprite is blitted (so a mood change or a turn costs nothing).
ROCK_TOP = 58
BOUNDS = {"boat": (-240, -225, 240, 30), "ark": (-255, -215, 255, 30), "palace": (-205, -295, 205, 12),
          "palm": (-150, -300, 190, 12), "olive": (-110, -250, 110, 12), "vine": (-135, -215, 135, 12),
          "house": (-100, -150, 100, 8), "well": (-70, -185, 70, 8), "tent": (-135, -145, 135, 14),
          "campfire": (-50, -24, 50, 8), "rock": (-88, -70, 88, 8), "bush": (-70, -95, 70, 8),
          "table": (-125, -90, 125, 4), "throne": (-55, -180, 55, 4), "wheat": (-80, -175, 70, 6),
          "sheep": (-58, -96, 62, 10), "lamb": (-40, -64, 42, 8), "donkey": (-64, -150, 80, 10),
          "lion": (-90, -128, 88, 10), "dove": (-42, -62, 40, 4), "camel": (-56, -170, 90, 10),
          "elephant": (-80, -148, 108, 10), "giraffe": (-56, -275, 88, 10)}
SWAY = {"palm": (250, 2.5, 8.0, 0.9, 2.6), "olive": (200, 1.5, 5.0, 1.3, 1.3), "wheat": (130, 3.0, 6.0, 1.8, 2.4),
        "vine": (200, 0.6, 2.0, 1.0, 1.6), "bush": (90, 0.8, 2.5, 1.2, 2.0)}
_SPR = {}
_DARK = skia.Paint()
_DARK.setColorFilter(skia.ColorFilters.Blend(skia.Color(42, 20, 32), skia.BlendMode.kSrcIn))


def _person_bounds(kind, q):
    if q["lying"] or abs(q["rot"]) > 1:
        return (-215, -150, 135, 30)
    top = {"soldier": -345, "shepherd": -300, "elder": -300}.get(kind, -238)
    return (-118, top - q["hop"], 122, 16)


def _volatile(p, t):
    k = p.kind
    if k in S.PEOPLE:
        return bool(p.moving(t) or (p.shot and t - p.shot[1] < S.ONE_SHOT.get(p.shot[0], 1.0) + 0.05) or p.act == "raise")
    if k in S.ANIMALS:
        return bool(p.moving(t) or k in ("dove", "elephant") or p.act == "sleep")
    return False


SH_OFF = (3.2, 4.0)        # the cut-paper shadow falls a little right and down (page units, x scale)
SH_PAD = 6


def _mod(col, light):
    """A colour under the mood's figure light (multiply)."""
    if not light:
        return col
    a, b = _rgb(col), _rgb(light)
    return "#%02x%02x%02x" % tuple(int(round(x * y / 255)) for x, y in zip(a, b))


def _sprite(p, s, t, state, light=None):
    """(image, local rect) of a puppet, already facing its way, with its soft cut-paper shadow and the
    mood's light baked in, at scale s * SUPER (so at the push-in it is drawn 1:1, with no filtering)."""
    kind = p.kind
    q = S._pose(p, t) if kind in S.PEOPLE else None
    vol = _volatile(p, t)
    if kind in S.PEOPLE:
        b = _person_bounds(kind, q)
    else:
        b = BOUNDS.get(kind, (-175, -300, 175, 40))
    face = 1 if p.face >= 0 else -1
    key = (p.id, kind, round(s, 3), face, light,
           p.act if kind not in S.PEOPLE else tuple(sorted((k_, round(v, 1) if isinstance(v, float) else v)
                                                           for k_, v in q.items())),
           kind == "house" and state.get("mood") == "night")
    if not vol and key in _SPR:
        return _SPR[key]
    R = s * SUPER
    lb = ((b[0] if face > 0 else -b[2]) - SH_PAD, b[1] - SH_PAD, (b[2] if face > 0 else -b[0]) + SH_PAD, b[3] + SH_PAD)
    w, h = int(math.ceil((lb[2] - lb[0]) * R)) + 2, int(math.ceil((lb[3] - lb[1]) * R)) + 2
    surf = skia.Surface(w, h)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.scale(R, R)
    c.translate(-lb[0], -lb[1])
    c.scale(face, 1)
    seed = zlib.crc32(p.id.encode()) % 997
    if kind in S.PEOPLE:
        draw_person(c, kind, t, q, figure_colours(p.id, kind))
    elif kind in S.ANIMALS:
        draw_animal(c, kind, t, p)
    else:
        draw_object(c, kind, t, p, state)
    T.cast_texture(c, skia.Rect.MakeLTRB(*b), seed, lo=0.93)
    fig = surf.makeImageSnapshot()
    out_s = skia.Surface(w, h)
    oc = out_s.getCanvas()
    oc.clear(skia.ColorTRANSPARENT)
    sh = skia.Paint(_DARK)
    sh.setAlphaf(0.26)
    oc.drawImage(fig, round(SH_OFF[0] * R), round(SH_OFF[1] * R), NEAREST, sh)
    oc.drawImage(fig, 0, 0, NEAREST, _light_paint(1.0, light))
    out = (out_s.makeImageSnapshot(), lb)
    if not vol:
        if len(_SPR) > 90:
            _SPR.pop(next(iter(_SPR)))
        _SPR[key] = out
    return out


def _light_paint(alpha, light):
    p = skia.Paint()
    p.setAlphaf(alpha)
    if light:
        p.setColorFilter(skia.ColorFilters.Blend(hexc(light), skia.BlendMode.kModulate))
    return p


def draw_puppet(c, p, x, y, s, t, state, alpha=1.0, light=None, pivot=None):
    """Blit one puppet at page position (x, y), scale s. At a resting camera the sprite lands on whole
    device pixels (1:1 at the push-in): about half a millisecond a figure."""
    kind = p.kind
    img, lb = _sprite(p, s, t, state, light)
    if kind in S.PEOPLE | S.ANIMALS and alpha > 0.99:
        ph = (zlib.crc32(p.id.encode()) % 100) / 16.0        # never perfectly still: a gentle breathing bob
        y -= 1.4 * abs(math.sin(t * 1.7 + ph))
    pa = None
    if alpha < 0.999:
        pa = skia.Paint()
        pa.setAlphaf(alpha)
    dst = skia.Rect.MakeLTRB(x + lb[0] * s, y + lb[1] * s, x + lb[2] * s, y + lb[3] * s)
    sway = 0.0
    if kind in SWAY and state.get("storm"):
        hgt, a0, a1, f0, f1 = SWAY[kind]
        sway = a1 * math.sin(t * f1 + p.x * 7)
    turn = kind in ("boat", "ark") or pivot is not None or abs(sway) > 0.05
    mode = _MODE[0]
    if not turn and mode in ("super", "one"):
        m = c.getTotalMatrix()
        pt = m.mapXY(dst.left(), dst.top())
        k = m.getScaleX() * s / (s * SUPER)
        c.save()
        c.resetMatrix()
        dx, dy = round(pt.x()), round(pt.y())
        if mode == "super" and abs(k - 1) < 0.01:
            c.drawImage(img, dx, dy, NEAREST, pa)
        else:
            c.drawImageRect(img, skia.Rect.MakeXYWH(dx, dy, img.width() * k, img.height() * k), LIN, pa)
        c.restore()
    else:
        c.save()
        if pivot:
            c.translate(pivot[0], pivot[1]); c.rotate(pivot[2]); c.translate(-pivot[0], -pivot[1])
        if kind in ("boat", "ark"):
            c.translate(x, y); c.rotate(S.boat_rock(state, t, p) * p.face); c.translate(-x, -y)
        elif sway:
            c.translate(x, y); c.skew(-sway / SWAY[kind][0], 0); c.translate(-x, -y)
        c.drawImageRect(img, dst, LIN, pa)
        c.restore()
    if kind == "campfire":
        c.save(); c.translate(x, y); c.scale(s, s)
        _flames(c, t)
        c.restore()


def _flames(c, t):
    for k, (col, hgt) in enumerate((("#cf6a3e", 62), ("#eea23e", 48), ("#f8ecd2", 28))):
        fl = 1 + 0.12 * math.sin(t * 9 + k * 2.1)
        fp = smooth_closed([(-18 + k * 5, -8), (2 * math.sin(t * 5 + k), -8 - hgt * fl), (18 - k * 5, -8)], 0.5)
        c.drawPath(fp, fill(col, alpha=0.95))
    glow(c, 0, -40, 120, "#f6b450", 0.4)


def holy_glow(c, x, y, r, g, t):
    """A soft warm holy light behind a figure: a printed halo and gentle folk rays (never a flash)."""
    if g <= 0.01:
        return
    glow(c, x, y, r * (1 + 0.03 * math.sin(t * 2.2)), "#fff0c8", 0.75 * g)
    glow(c, x, y, r * 0.5, "#fffaf0", 0.5 * g)
    p = skia.Path()
    n = 18
    rot = t * 0.06
    for i in range(n):
        a0 = rot + i / n * math.tau
        a1 = a0 + 0.06
        p.moveTo(x + math.cos(a0) * r * 0.45, y + math.sin(a0) * r * 0.45)
        p.lineTo(x + math.cos(a0) * r * 0.82, y + math.sin(a0) * r * 0.82)
        p.lineTo(x + math.cos(a1) * r * 0.82, y + math.sin(a1) * r * 0.82)
        p.close()
    c.drawPath(p, fill("#fbe3a0", alpha=0.22 * g, blend=skia.BlendMode.kScreen))


# ====================================================================== the living page
def _mood_blend(state, t):
    """(previous mood, current mood, mix 0..1) of the page's light."""
    cur = state["mood"]
    prev = state.get("mood_prev", cur)
    u = ease(clamp((t - state.get("mood_t", -9)) / 1.4, 0, 1))
    return prev, cur, u


def _light_for(state, t):
    prev, cur, u = _mood_blend(state, t)
    u = round(u * 5) / 5                     # in steps (each step re-bakes the figure sprites once)
    a, b = FIGURE_LIGHT.get(prev) or "#ffffff", FIGURE_LIGHT.get(cur) or "#ffffff"
    col = mix(a, b, u)
    return None if col == "#ffffff" else col


_CLOUDS = {}


def _cloud_img(mood, k):
    key = (mood, k)
    if key not in _CLOUDS:
        P = palette(mood)
        _CLOUDS[key] = T.folk_cloud(0.6 + 0.12 * (k % 3), P["cloud"], P["cloud2"], seed=31 + k * 7)
    return _CLOUDS[key]


def draw_storm_clouds(c, state, t, alpha=1.0):
    """Thick cut-paper storm clouds drifting slowly across the sky."""
    if state["backdrop"] in ("palace_hall", "cave") or alpha <= 0.01:
        return
    span = PW + 700
    p = skia.Paint()
    p.setAlphaf(alpha * 0.96)
    for k in range(6):
        img = _cloud_img("storm", k)
        x = (k * span / 6 + t * (10 + 4 * k)) % span + SX0 - 350
        y = 120 + (k % 3) * 60
        c.drawImageRect(img, skia.Rect.MakeXYWH(x, y, img.width(), img.height()), LIN, p)


def draw_sea(c, t, storm, P, front=False):
    """Layered printed waves with scalloped crests (the back bands behind the boats, one band in front)."""
    amp = 14 if storm else 5
    speed = 1.6 if storm else 0.8
    bands = [(538, P["water"], 0.95), (585, P["water2"], 1.0)] if not front else [(640, P["water"], 0.97)]
    for k, (y0, col, a) in enumerate(bands):
        kk = k + (2 if front else 0)
        path = skia.Path()
        path.moveTo(SX0 - 40, SY1 + 40)
        x = SX0 - 40
        crest = []
        while x <= SX1 + 40:
            y = y0 + amp * math.sin(x / (60 + kk * 14) + t * speed * (1 + kk * 0.25) + kk)
            path.lineTo(x, y)
            crest.append((x, y))
            x += 12
        path.lineTo(SX1 + 40, SY1 + 40)
        path.close()
        c.drawPath(path, fill(col, alpha=a))
        # scallop curls along the crest, printed in foam
        cp = skia.Path()
        for i in range(2, len(crest) - 2, 5):
            x, y = crest[i]
            cp.moveTo(x - 10, y + 6); cp.quadTo(x - 4, y - 4, x + 4, y + 2)
        c.drawPath(cp, stroke(P["foam"], 2.4, 0.7))
        dots = skia.Path()
        for i in range(0, len(crest), 3):
            x, y = crest[i]
            dots.addCircle(x + 3, y + 16 + (i % 2) * 8, 1.8)
        c.drawPath(dots, fill(P["foam"], alpha=0.35))


def folk_dove(c, x, y, s, flap, col="#f6efe0"):
    """A white folk dove with spread wings and a scalloped feather pattern (the reference dove)."""
    c.save(); c.translate(x, y); c.scale(s, s)
    wing_up = -34 * flap
    body = smooth_closed([(-30, 4), (-6, -6), (16, -8), (30, -14), (36, -8), (28, -2), (12, 8), (-14, 10)], 0.4)
    tail = poly([(-26, 2), (-48, -8), (-46, 12), (-22, 10)])
    w1 = smooth_closed([(-4, -4), (12, -6), (2, -24 + wing_up), (-26, -40 + wing_up * 1.2), (-18, -18)], 0.35)
    c.drawPath(w1, fill(shade(col, -0.06)))
    c.drawPath(tail, fill(col))
    c.drawPath(body, fill(col))
    w2 = smooth_closed([(-2, -2), (14, -4), (10, -30 + wing_up), (-14, -50 + wing_up * 1.2), (-12, -20)], 0.35)
    c.drawPath(w2, fill(col))
    for k in range(3):
        c.drawPath(smooth_open([(-4 + k * 6, -16 + wing_up * 0.3), (-1 + k * 6, -12 + wing_up * 0.3), (2 + k * 6, -16 + wing_up * 0.3)]),
                   stroke("#cfc4b0", 1.4))
    c.drawPath(poly([(34, -12), (42, -10), (34, -8)]), fill("#e2a64c"))
    c.drawCircle(30, -11, 1.8, fill("#3c6a8a"))
    c.restore()


RAINBOW = ["#b8466c", "#cf6a3e", "#eea23e", "#a3b77e", "#2f7d78", "#5e3358"]


def draw_fx(c, state, t):
    P = state["puppets"]
    for (et, fx, tgt) in state["fx"]:
        u = t - et
        if fx == "rainbow" and u >= 0:
            a = clamp(u / 1.6, 0, 1)
            sweep = 180 * ease(clamp(u / 1.8, 0, 1))
            for k, col in enumerate(RAINBOW):
                rr = 540 - k * 24
                p = skia.Path()
                p.addArc(skia.Rect.MakeLTRB(960 - rr, 690 - rr, 960 + rr, 690 + rr), 180, sweep)
                c.drawPath(p, stroke(col, 24, 0.78 * a, cap=skia.Paint.kButt_Cap))
        elif fx == "dove" and 0 <= u < 3.6:
            v = u / 3.6
            folk_dove(c, lerp(SX0 - 80, SX1 + 80, v), 300 - 120 * math.sin(math.pi * v), 1.5, math.sin(u * 9))
        elif fx == "hearts" and 0 <= u < 3.2:
            if tgt and tgt in P:
                hx, hy = S.sx(P[tgt].x_at(t)), P[tgt].base_y() - 160
            else:
                hx, hy = 960, 420
            for k in range(7):
                v = (u - k * 0.2) / 2.4
                if 0 <= v <= 1:
                    s_ = 15 + 5 * (k % 3)
                    x_ = hx + 80 * math.sin(k * 2.3 + v * 3)
                    y_ = hy - 230 * v
                    a = 0.9 * min(1, (1 - v) * 3) * min(1, v * 8)
                    col = ("#b8466c", "#e18c95", "#cf6a3e")[k % 3]
                    c.drawPath(heart_path(x_, y_, s_), fill(col, alpha=a))
                    c.drawCircle(x_ - s_ * 0.42, y_ - s_ * 0.25, s_ * 0.18, fill("#fbf0d8", alpha=0.7 * a))


def draw_weather(c, state, t, P):
    # gentle rain: slanted printed dashes falling smoothly (never a flicker)
    if state["rain"] or t - state["rain_t"] < 1.2:
        dens = 1.0 if state["rain"] else 1 - (t - state["rain_t"]) / 1.2
        dens *= clamp((t - state["rain_t"]) / 0.8, 0, 1) if state["rain"] else 1
        n = int((150 if state["storm"] else 95) * dens)
        rnd = random.Random(7)
        path = skia.Path()
        for k in range(n):
            x0, y0, sp = rnd.uniform(SX0 - 60, SX1 + 300), rnd.uniform(0, PH), rnd.uniform(400, 520)
            y = SY0 + (y0 + t * sp) % PH
            x = x0 - (y - SY0) * 0.38                      # falling along the dash: diagonal, smooth
            path.moveTo(x, y); path.lineTo(x - 11, y + 28)
        c.drawPath(path, stroke("#f2f8fb", 3.0, 0.62))
    for (et, fx, tgt) in state["fx"]:
        u = t - et
        if fx == "lightning" and 0 <= u < 0.9:
            # a soft warm brightening and a little cut-paper bolt in the clouds: gentle, no strobe
            k = math.sin(math.pi * u / 0.9)
            c.drawRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1), fill("#fff3dc", alpha=0.16 * k))
            bolt = poly([(1080, 150), (1046, 236), (1070, 236), (1030, 330), (1100, 220), (1074, 220), (1110, 150)])
            c.drawPath(bolt, fill("#f6cf6a", alpha=0.85 * k))


def _gutter_overlay():
    """Cached: the paper margin with a torn inner edge, the gutter shading, page curl shading."""
    if "overlay" in _CHROME:
        return _CHROME["overlay"]
    surf, c = _page_surface()
    inset = 15
    x0, y0, x1, y1 = SX0 + inset, SY0 + inset, SX1 - inset, SY1 - inset
    top = T.torn_points(x0, x1, lambda x: y0, seed=3, step=6, rough=1.6)
    right = [(x1 + dx, y) for (y, dx) in T.torn_points(y0, y1, lambda v: 0, seed=4, step=6, rough=1.6)]
    bottom = T.torn_points(x0, x1, lambda x: y1, seed=5, step=6, rough=1.6)[::-1]
    left = [(x0 + dx, y) for (y, dx) in T.torn_points(y0, y1, lambda v: 0, seed=6, step=6, rough=1.6)][::-1]
    inner = poly(top + right + bottom + left)
    outer = rect_path(SX0 - 2, SY0 - 2, SX1 + 2, SY1 + 2)
    margin = skia.Op(outer, inner, skia.PathOp.kDifference_PathOp)
    # the picture's torn edge casts a faint shadow on the paper margin
    c.save(); c.clipPath(margin, doAntiAlias=True)
    c.drawPath(inner, stroke("#3a2418", 5, 0.22, blur=3))
    c.restore()
    c.drawPath(margin, fill(PAPER))
    T.print_texture(c, margin, 0.12, "paper", seed=2)
    c.save(); c.clipPath(margin, doAntiAlias=True)
    c.translate(1.5, 2.5)
    c.drawPath(inner, stroke("#3a2418", 3.5, 0.2, blur=2))
    c.restore()
    T.paper_edge(c, top + right + bottom + left + [top[0]], "#fbf3e0", 0.7, 1.6, 0.0)
    # the gutter: the pages curve down into the spine
    g = GUTTER
    c.drawRect(skia.Rect.MakeLTRB(g - 60, SY0, g + 60, SY1),
               fill(shader=lin(g - 60, 0, g + 60, 0, [ca("#5a283000"), ca("#5a283014"), ca("#5a283038"), ca("#5a283014"), ca("#5a283000")],
                               [0, 0.4, 0.5, 0.6, 1])))
    c.drawRect(skia.Rect.MakeLTRB(g - 130, SY0, g - 60, SY1),
               fill(shader=lin(g - 130, 0, g - 60, 0, [ca("#fff6e000"), ca("#fff6e00e"), ca("#fff6e000")])))
    c.drawRect(skia.Rect.MakeLTRB(g + 60, SY0, g + 130, SY1),
               fill(shader=lin(g + 60, 0, g + 130, 0, [ca("#fff6e000"), ca("#fff6e00e"), ca("#fff6e000")])))
    img = surf.makeImageSnapshot()
    _CHROME["overlay"] = img
    return img


def _carriers(P, t):
    return [S.sx(b.x_at(t)) for b in P.values() if b.kind in S.PEOPLE and b.act == "carry"]


def draw_page(c, state, t, with_puppets=True):
    """The living picture on the spread: printed page, storm clouds, puppets, weather, foreground, paper."""
    prev, cur, u = _mood_blend(state, t)
    bd = state["backdrop"]
    shake = (0.0, 0.0)
    for (et, fx, tgt) in state["fx"]:
        if fx == "shake" and 0 <= t - et < 0.9:
            k = 1 - (t - et) / 0.9
            shake = (4 * k * math.sin(t * 30), 2 * k * math.cos(t * 26))      # a gentle bump, not a shake
    trans = u < 1 and prev != cur
    imgs = backdrop(bd, cur)
    imgs_prev = backdrop(bd, prev) if trans else None
    c.save()
    c.clipRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1))
    if trans:
        blit(c, imgs_prev["back"])
        blit(c, imgs["back"], u)
    else:
        blit(c, imgs["back"])
    sc = (1.0 if cur == "storm" else 0.0) if not trans else lerp(1.0 if prev == "storm" else 0.0, 1.0 if cur == "storm" else 0.0, u)
    if state["storm"]:
        sc = max(sc, 1.0)
    draw_storm_clouds(c, state, t, sc)
    c.translate(*shake)
    P = palette(cur, bd)
    if bd == "sea":
        draw_sea(c, t, state["storm"], P)
    back_fx = [f for f in state["fx"] if f[1] == "rainbow"]
    if back_fx:
        draw_fx(c, {"fx": back_fx, "puppets": state["puppets"]}, t)
    if with_puppets:
        draw_puppets(c, state, t)
    draw_flood(c, t, _flood_level(state, t) if with_puppets else state.get("flood", 0.0), P)
    if bd == "sea":
        draw_sea(c, t, state["storm"], P, front=True)
    draw_fx(c, {"fx": [f for f in state["fx"] if f[1] != "rainbow"], "puppets": state["puppets"]}, t)
    draw_weather(c, state, t, P)
    c.restore()
    if trans:
        blit(c, imgs_prev["over"], strips=imgs_prev["strips"])
        blit(c, imgs["over"], u, strips=imgs["strips"])
    else:
        blit(c, imgs["over"], strips=imgs["strips"])


def draw_puppets(c, state, t):
    P = state["puppets"]
    light = _light_for(state, t)
    order = sorted(state["order"], key=lambda k: (0 if P[k].kind not in S.PEOPLE | S.ANIMALS and P[k].kind not in ("boat", "ark") else
                                                  2 if P[k].kind in ("boat", "ark") else 1, P[k].ymode == "back" and -1 or 0))
    boats = [b for b in P.values() if b.kind in ("boat", "ark")]
    carriers = _carriers(P, t)
    trees = []
    zzz = []
    # a building standing at a rock is built ON the rock; when a page has one, the other buildings stand
    # on pale sand dunes (the wise and the foolish builders: the two foundations must be seen)
    rock_scene = any(_rock_under(P, _rest_x(b, t), t) for b in P.values() if b.kind in BUILDINGS)
    for k in order:
        p = P[k]
        x = S.sx(p.x_at(t))
        if p.kind in ("lamb", "sheep") and any(abs(x - cx) < 190 for cx in carriers):
            continue          # it is up on the carrier's shoulders
        y = p.base_y()
        rise = ease_out(clamp((t - p.born) / 0.45, 0, 1))
        alpha = clamp((t - p.born) / 0.35, 0, 1)
        y += (1 - rise) * 36                    # placed onto the page: a little settle and a fade
        s = p.scale * S.PSCALE * (1.15 if p.kind in S.PEOPLE else 1.0)
        pivot = None
        if p.kind in ("boat", "ark"):
            y += S.boat_heave(state, t, p)
        elif p.kind in S.PEOPLE | S.ANIMALS and p.ymode == "water" and boats:
            b = min(boats, key=lambda b: abs(b.x_at(t) - p.x_at(t)))
            bx, bs = S.sx(b.x_at(t)), b.scale * S.PSCALE
            by = b.base_y() + S.boat_heave(state, t, b) + (1 - ease_out(clamp((t - b.born) / 0.45, 0, 1))) * 36
            half = (230 if b.kind == "ark" else 150) * bs
            lim = max(0.0, half - 92 * s) if p.act in ("lie", "sleep") else half * 0.6
            x = bx + clamp(x - bx, -lim, lim)
            y = by - 16 * bs + (1 - rise) * 36
            pivot = (bx, by, S.boat_rock(state, t, b) * b.face)
        if p.kind == "dove" and p.ymode == "high":
            y += 8 * math.sin(t * 3)
        wash = 0.0
        if p.kind in TOPPLE and p.move and p.exit_at is not None:
            wash = clamp((t - p.move[0]) / 1.6, 0, 1)
        if p.kind in BUILDINGS:
            rs = _rock_under(P, _rest_x(p, t), t)
            if rs:
                y -= ROCK_TOP * rs * 0.97
            elif rock_scene:
                _dune(c, _rest_x(p, t), y, s, wash, light, alpha)
                y -= DUNE_H * s * (1 - wash)
        sink = None
        if p.kind in TOPPLE and p.move and p.exit_at is not None:
            # a building does not walk off the page: it leans, sinks into the ground and is gone (dust puffs)
            et, x0, x1 = p.move[0], p.move[1], p.move[2]
            x = S.sx(x0)
            side = 1 if x1 > x0 else -1
            u = clamp((t - et) / 1.6, 0, 1)
            b = BOUNDS.get(p.kind, (-100, -150, 100, 8))
            sink = y + 4
            pivot = (x, y, side * 13 * ease(u))
            y += (-b[1]) * s * 0.8 * u * u
            alpha *= 1 - clamp((t - et - 1.3) / 0.8, 0, 1)
            if alpha <= 0.01:
                continue
        prev = state.setdefault("px_prev", {}).get(k)
        cur = p.x_at(t)
        if prev is not None:
            p.walk_dist += abs(cur - prev)
        state["px_prev"][k] = cur
        gl = clamp((t - p.glow_t) / 0.7, 0, 1) if p.glow else (1 - clamp((t - p.glow_t) / 0.7, 0, 1)) * (p.glow_t > 0)
        holy = 0.55 if p.kind == "jesus" else 0.0
        g = max(gl, holy) * alpha
        if g > 0.01:
            r0 = 150 * p.scale * S.PSCALE * (1.6 if p.kind in ("vine", "ark", "palace") else 1.0)
            holy_glow(c, x, y - 90 * s, r0, g, t)
        if sink is not None:
            c.save()
            c.clipRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, sink))
            draw_puppet(c, p, x, y, s, t, state, alpha, light, (pivot[0], y, pivot[2]))
            c.restore()
            _dust(c, x, sink, s, (t - p.move[0] - 0.3) / 1.6, light)
        else:
            draw_puppet(c, p, x, y, s, t, state, alpha, light, pivot)
        if p.kind == "olive":
            trees.append((x, s, p))
        if p.kind in S.PEOPLE and p.ymode == "high":
            for (tx, ts, tp) in trees:
                if abs(x - tx) < 120 * ts:
                    _front_leaves(c, x, y, ts, tp, light)
        if p.kind in S.PEOPLE and p.act == "sleep" and rise > 0.5:
            zzz.append((x - 85 * s * p.face, y - 40 * s, s, p.face))
    for (hx, hy, s, face) in zzz:
        f = font("title", int(30 * s / 1.4))
        for zk in range(3):
            u = (t * 0.55 + zk / 3) % 1
            draw_text(c, "z", hx - face * (16 + 18 * zk + 10 * u) * s / 1.4, hy - (30 + 70 * u) * s / 1.4, f, "#5e3358",
                      "center", alpha=0.85 * (1 - u))


TOPPLE = {"house", "palace", "tent", "well", "throne", "table", "rock", "campfire"}
BUILDINGS = {"house", "palace", "tent", "well"}
DUNE_H = 26


def _rest_x(p, t):
    """Where a puppet stands (an exiting building stays where it stood: it falls, it does not walk)."""
    if p.kind in TOPPLE and p.move and p.exit_at is not None:
        return S.sx(p.move[1])
    return S.sx(p.x_at(t))


def _rock_under(P, x, t):
    """The scale of a rock puppet under page position x (or None)."""
    for r in P.values():
        if r.kind == "rock":
            rs = r.scale * S.PSCALE
            if abs(S.sx(r.x_at(t)) - x) < 52 * rs:
                return rs
    return None


def _dune_img(light):
    key = ("dune", light)
    if key not in _CHROME:
        R = SUPER * 1.25
        w, h = 300, DUNE_H + 16
        surf = skia.Surface(int(w * R), int(h * R))
        c = surf.getCanvas()
        c.clear(skia.ColorTRANSPARENT)
        c.scale(R, R)
        c.translate(150, DUNE_H + 4)
        sand, sand2 = _mod("#fbebc4", light), _mod("#d8b276", light)
        mound = smooth_closed([(-150, 12), (-120, 2), (-70, -DUNE_H + 4), (0, -DUNE_H - 2), (80, -DUNE_H + 2), (126, 0),
                               (150, 12)], 0.35)
        c.drawPath(mound, stroke(sand2, 3.0, 0.9))
        tex(c, mound, sand, 0.3, 7, edge=0.2, edge_col=sand2, edge_w=16)
        for k in range(3):                                   # wind ripples in the sand
            c.drawPath(smooth_open([(-96 + k * 30, -2 - k * 4), (-40 + k * 26, -8 - k * 4), (20 + k * 22, -4 - k * 4)], 0.4),
                       stroke(sand2, 2.0, 0.8))
        for k in range(9):
            c.drawCircle(-110 + k * 26, 6 + (k % 2) * 3, 1.6, fill(sand2, alpha=0.9))
        _CHROME[key] = surf.makeImageSnapshot()
    return _CHROME[key]


def _dune(c, x, y, s, wash, light, alpha):
    """A pale sand dune under a building (it washes away as the building falls)."""
    k = 1 - wash
    if k <= 0.02:
        return
    img = _dune_img(light)
    h = (DUNE_H + 16) * s
    top = y - (DUNE_H + 4) * s * k
    pa = skia.Paint()
    pa.setAlphaf(alpha * (0.4 + 0.6 * k))
    c.drawImageRect(img, skia.Rect.MakeLTRB(x - 150 * s * (1 + 0.15 * wash), top, x + 150 * s * (1 + 0.15 * wash), top + h * k),
                    LIN, pa)


def _flood_level(state, t):
    """Flood waters on a stormy land page with buildings: they rise a little after the rain starts and
    go down when the storm ends (frame to frame state)."""
    bd = state["backdrop"]
    want = 1.0 if (state["storm"] and bd != "sea" and t - state.get("rain_t", -9) > 2.5 and
                   any(p.kind in BUILDINGS for p in state["puppets"].values())) else 0.0
    lv, lt = state.get("flood", 0.0), state.get("flood_tt", t)
    dt = clamp(t - lt, 0, 0.5)
    lv = min(want, lv + dt / 5.0) if want > lv else max(want, lv - dt / 1.5)
    state["flood"], state["flood_tt"] = lv, t
    return lv


FLOOD = ("#3f93b8", "#62b3cf", "#2f7fa6")


def draw_flood(c, t, level, P):
    """Blue torn-paper flood waves rising along the bottom of the page, lapping at what stands there."""
    if level <= 0.005:
        return
    mood = P["mood"]
    top = lerp(SY1 + 40, GY - 18, ease(level))
    for k, (dy, col, a, amp, sp) in enumerate(((-12, FLOOD[2], 0.92, 7, 1.3), (8, FLOOD[0], 0.95, 6, -1.0),
                                                (30, FLOOD[1], 0.97, 5, 1.6))):
        col = _tint(col, mood)
        path = skia.Path()
        crest = []
        x = SX0 - 40
        while x <= SX1 + 40:
            jit = ((int(x * 7 + k * 13) * 2654435761) % 1000) / 1000.0 - 0.5          # torn paper notches
            y = top + dy + amp * math.sin(x / (52 + k * 11) + t * sp + k * 2) + 1.4 * jit
            crest.append((x, y))
            x += 9
        path.moveTo(*crest[0])
        for pt in crest[1:]:
            path.lineTo(*pt)
        path.lineTo(SX1 + 40, SY1 + 40)
        path.lineTo(SX0 - 40, SY1 + 40)
        path.close()
        c.drawPath(path, fill(col, alpha=a))
        T.paper_edge(c, crest, "#eef8fb", 0.55, 1.6, 1.0)
        cp = skia.Path()
        for i in range(3 + k, len(crest) - 3, 7):
            x, y = crest[i]
            cp.moveTo(x - 11, y + 7); cp.quadTo(x - 4, y - 4, x + 5, y + 2)
        c.drawPath(cp, stroke(P["foam"], 2.4, 0.75))
        dots = skia.Path()
        for i in range(k, len(crest), 4):
            x, y = crest[i]
            dots.addCircle(x + 3, y + 15 + (i % 2) * 7, 1.8)
        c.drawPath(dots, fill(P["foam"], alpha=0.45))


def _dust(c, x, y, s, u, light):
    """Soft cut-paper dust puffs where a building fell (gentle, never scary)."""
    if not 0 < u < 1:
        return
    a = 1 - u
    for k, (dx, r) in enumerate(((-90, 34), (-30, 46), (40, 40), (100, 30), (0, 30))):
        rr = r * s * (0.6 + 0.6 * u)
        c.drawCircle(x + dx * s * (0.7 + 0.5 * u), y - rr * 0.5 - 20 * s * u, rr,
                     fill(_mod("#efdcb8" if k % 2 else "#e2c79c", light), alpha=0.8 * a))


def _front_leaves(c, x, y, ts, tp, light):
    """Leafy lobes in front of a person up in a tree (so he is IN the tree, peeking out, not on top)."""
    k = ts / 1.875
    cols = (OBJ["leaf3"], OBJ["leaf"], OBJ["leaf2"], OBJ["leaf"])
    for i, (dx, dy, r) in enumerate(((-46, 10, 40), (42, 14, 38), (-8, -26, 36), (16, 20, 34))):
        c.drawCircle(x + dx * k, y + dy * k, r * k, fill(_mod(cols[i], light), alpha=1.0 if i != 2 else 0.94))
    rnd = random.Random(5)
    for i in range(7):
        c.drawCircle(x + rnd.uniform(-60, 60) * k, y + rnd.uniform(-30, 40) * k, 3.0 * k + 0.6,
                     fill(_mod(OBJ["cream"], light), alpha=0.85))


# ====================================================================== the room, the easel and the book
WALL, WALL2 = "#f4c896", "#f8d8ae"          # a warm apricot wallpaper (bright, never a dark vignette)
COVER = "#a8325a"
# the room image starts at (RX0, RY0) so that, at both resting zooms, it lands on whole pixels together
# with the page images ((SX0 - RX0) * SUPER and (SY0 - RY0) * SUPER are whole numbers)
RX0, RY0, RX1, RY1 = -70, -36, 1990, 1100


def room_image():
    """Cached: Barnaby's sunny reading corner (folk wallpaper, wooden floor, a woven rug), the easel and
    the open book's covers and page block (the spread itself is drawn on top)."""
    if "room" in _CHROME:
        return _CHROME["room"]
    rw, rh = RX1 - RX0, RY1 - RY0
    surf = skia.Surface(int(round(rw * SUPER)), int(round(rh * SUPER)))
    c = surf.getCanvas()
    c.scale(SUPER, SUPER)
    c.translate(-RX0, -RY0)
    tex(c, rect_path(RX0, RY0, RX1, 900), WALL, 0.25, 11)
    rnd = random.Random(4)
    for j, y in enumerate(range(10, 900, 120)):
        for i, x in enumerate(range(-100 + (j % 2) * 75, RX1 + 80, 150)):
            if (i + j) % 2:
                T.circle_flower(c, x, y, 18, "#e98a5e", ring=WALL2, spokes=8, center="#c9553c", alpha=0.55)
            else:
                T.star_flower(c, x, y, 15, "#5fae9a", center="#f8e2b8", n=8, alpha=0.5)
            c.drawPath(T.leaf_path(x + 38, y + 30, 22, 7, 40 + rnd.uniform(-20, 20)), fill("#7fb37a", alpha=0.5))
            c.drawPath(T.leaf_path(x - 36, y + 34, 20, 6, -40 + rnd.uniform(-20, 20)), fill("#7fb37a", alpha=0.5))
    # skirting, floor boards and the rug the friends sit on
    tex(c, rect_path(RX0, 880, RX1, 904), "#b0683c", 0.25, 12)
    tex(c, rect_path(RX0, 900, RX1, RY1), "#d99c5e", 0.3, 13)
    for k in range(9):
        y = 912 + k * k * 3.2
        c.drawLine(RX0, y, RX1, y, stroke("#b97a44", 2, 0.6))
    rug = poly([(250, 960), (1670, 960), (1820, RY1 + 20), (100, RY1 + 20)])
    tex(c, rug, "#d4553e", 0.3, 14)
    c.save(); c.clipPath(rug, doAntiAlias=True)
    for k, (y, col, hh) in enumerate(((968, "#f6c64e", 10), (990, "#27a08f", 14), (1060, "#f6c64e", 8))):
        c.drawRect(skia.Rect.MakeLTRB(RX0, y, RX1, y + hh), fill(col))
    T.tri_border(c, RX0, RX1, 1004, 12, "#fbe8c4", alpha=0.95)
    T.diamonds(c, RX0, RX1, 1030, 20, "#8a3a6e", alpha=0.85)
    c.restore()
    # the easel
    for (x0, x1) in ((640, 560), (1280, 1360)):
        c.drawPath(poly([(x0 - 14, 700), (x0 + 14, 700), (x1 + 16, 1000), (x1 - 16, 1000)]), fill("#a8683a"))
        c.drawPath(poly([(x0 - 14, 700), (x0 - 2, 700), (x1 - 4, 1000), (x1 - 16, 1000)]), fill("#8a5230"))
    c.drawPath(poly([(950, 700), (970, 700), (990, 960), (970, 960)]), fill("#8a5230"))
    # a soft shadow of the book on the wall, the cloth covers, the gold rule and the page block
    c.drawPath(rrect_path(SX0 - 26, SY0 - 10, PW + 64, PH + 54, 18), fill("#8a4a30", alpha=0.3, blur=14))
    cover = rrect_path(SX0 - 30, SY0 - 22, PW + 60, PH + 50, 14)
    tex(c, cover, COVER, 0.35, 15)
    c.drawPath(rrect_path(SX0 - 20, SY0 - 13, PW + 40, PH + 32, 10), stroke("#f2c25e", 2.4, 0.9))
    block = rrect_path(SX0 - 12, SY0 - 7, PW + 24, PH + 20, 6)
    c.drawPath(block, fill("#f6ead0"))
    for k in range(5):
        c.drawLine(SX0 - 8, SY1 + 3 + k * 2.4, SX1 + 8, SY1 + 3 + k * 2.4, stroke("#d9c49a", 1.0, 0.8))
        c.drawLine(SX0 - 3 - k * 2, SY0, SX0 - 3 - k * 2, SY1 + 6, stroke("#d9c49a", 1.0, 0.7))
        c.drawLine(SX1 + 3 + k * 2, SY0, SX1 + 3 + k * 2, SY1 + 6, stroke("#d9c49a", 1.0, 0.7))
    tex(c, rrect_path(SX0 - 80, SY1 + 26, PW + 160, 30, 6), "#c27e46", 0.3, 16)
    c.drawRect(skia.Rect.MakeLTRB(SX0 - 80, SY1 + 50, SX1 + 80, SY1 + 56), fill("#8a5230"))
    rib = poly([(GUTTER + 6, SY1 - 4), (GUTTER + 26, SY1 - 4), (GUTTER + 30, SY1 + 92), (GUTTER + 18, SY1 + 80),
                (GUTTER + 6, SY1 + 94)])
    tex(c, rib, "#f0b43e", 0.25, 17)
    img = surf.makeImageSnapshot()
    _CHROME["room"] = {"s": img, "o": _one(img, rw, rh)}
    return _CHROME["room"]


def _spread_base(c, seed=0):
    tex(c, rect_path(SX0, SY0, SX1, SY1), PAPER, 0.3, seed, kind="paper")


def _medallion(c, cx, cy, r, inner, motif, seed=0):
    """A folk medallion: printed disc, scalloped ring, leaves and starburst flowers around it."""
    P = palette("day", "garden")
    rnd = random.Random(seed)
    for i in range(14):
        a = i / 14 * math.tau
        c.drawPath(T.leaf_path(cx + math.cos(a) * r * 1.02, cy + math.sin(a) * r * 1.02, r * 0.32, r * 0.09,
                               math.degrees(a) + 90), fill((P["leaf"], P["leaf3"])[i % 2]))
    for i in range(6):
        a = i / 6 * math.tau + 0.26
        T.star_flower(c, cx + math.cos(a) * r * 1.22, cy + math.sin(a) * r * 1.22, r * 0.1, (P["saffron"], P["berry"])[i % 2],
                      center=P["cream"], n=10)
    tex(c, circle_path(cx, cy, r), inner, 0.4, seed, edge=0.3, edge_w=r * 0.4)
    c.drawCircle(cx, cy, r * 0.9, stroke(P["cream"], 3, 0.7))
    for i in range(36):
        a = i / 36 * math.tau
        c.drawCircle(cx + math.cos(a) * r * 0.82, cy + math.sin(a) * r * 0.82, 2.4, fill(P["cream"], alpha=0.7))
    motif(c, cx, cy, r)


def _dove_motif(c, cx, cy, r):
    k = r / 190
    sprig = smooth_open([(cx + 40 * k, cy - 22 * k), (cx + 80 * k, cy - 30 * k), (cx + 110 * k, cy - 18 * k)])
    c.drawPath(sprig, stroke("#9db86a", 3 * k))
    for j in range(4):
        c.drawPath(T.leaf_path(cx + (58 + j * 14) * k, cy - (26 + 2 * j) * k, 16 * k, 5 * k, 40 if j % 2 else -30), fill("#9db86a"))
    folk_dove(c, cx - 10 * k, cy + 30 * k, 2.6 * k, 0.9)


def _heart_motif(c, cx, cy, r):
    k = r / 190
    c.drawPath(heart_path(cx, cy + 6 * k, 74 * k), fill("#b8466c"))
    c.drawPath(heart_path(cx, cy + 6 * k, 74 * k), fill("#5e3358", alpha=0.25, blend=skia.BlendMode.kMultiply))
    c.drawPath(heart_path(cx - 10 * k, cy - 4 * k, 46 * k), fill("#e18c95", alpha=0.85))
    c.drawCircle(cx - 34 * k, cy - 18 * k, 9 * k, fill("#fbf0d8", alpha=0.75))


def _wrap_title(title, fnt, max_w):
    words, lines, cur = title.split(), [], ""
    for w_ in words:
        test = (cur + " " + w_).strip()
        if fnt.measureText(test) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


def spread_image(kind, title, ref):
    """The opening (kind='title') or closing ('end') spread of the story (an image pair, cached)."""
    key = ("spread", kind, title, ref)
    if key in _CHROME:
        return _CHROME[key]
    surf, c = _page_surface()
    _spread_base(c, 21 if kind == "title" else 22)
    lx, rx, cy = (SX0 + GUTTER) / 2, (GUTTER + SX1) / 2, (SY0 + SY1) / 2
    plum, berry, teal, honey = "#6a2f62", "#c8406e", "#1f8f86", "#eaa43a"
    for (x0, x1) in ((SX0 + 30, GUTTER - 30), (GUTTER + 30, SX1 - 30)):
        T.tri_border(c, x0, x1, SY0 + 30, 10, teal, alpha=0.9)
        T.tri_border(c, x0, x1, SY1 - 30, 10, teal, alpha=0.9, down=False)
        T.diamonds(c, x0 + 8, x1, SY0 + 44, 10, honey)
        T.diamonds(c, x0 + 8, x1, SY1 - 54, 10, honey)
    if kind == "title":
        _medallion(c, lx, cy, 178, "#1f8f86", _dove_motif, 3)
        draw_text(c, "A STORY FROM THE BIBLE", rx, SY0 + 150, font("fredoka", 34, 600), berry, "center")
        f = font("title", 74)
        lines = _wrap_title(title.upper(), f, 520)
        if len(lines) > 2:
            f = font("title", 58)
            lines = _wrap_title(title.upper(), f, 540)
        y = cy - 20 - (len(lines) - 1) * 40
        for ln in lines:
            draw_text(c, ln, rx + 3, y + 4, f, "#f0cfa0", "center")
            draw_text(c, ln, rx, y, f, plum, "center")
            y += 84 if f.getSize() > 60 else 68
        T.diamonds(c, rx - 90, rx + 90, y - 26, 14, honey)
        draw_text(c, ref, rx, y + 46, font("fredoka", 42, 600), teal, "center")
    else:
        _medallion(c, lx, cy, 160, "#f4c24e", _heart_motif, 5)
        f = font("title", 50)
        lines = _wrap_title(title.upper(), f, 500)
        y = cy - 30 - (len(lines) - 1) * 30
        for ln in lines:
            draw_text(c, ln, rx, y, f, plum, "center")
            y += 60
        T.diamonds(c, rx - 70, rx + 70, y - 16, 12, honey)
        draw_text(c, ref, rx, y + 46, font("fredoka", 40, 600), teal, "center")
    c.save(); c.resetMatrix(); c.drawImage(_gutter_overlay(), 0, 0); c.restore()
    out = pair(surf.makeImageSnapshot())
    for k in [k for k in _CHROME if isinstance(k, tuple)][:-6]:
        _CHROME.pop(k, None)
    _CHROME[key] = out
    return out


def page_snapshot(state, t, with_puppets=True):
    """The current page as an image (for the page turn)."""
    prev = _MODE[0]
    _MODE[0] = "lin"
    surf, c = _page_surface()
    draw_page(c, state, t, with_puppets)
    _MODE[0] = prev
    return surf.makeImageSnapshot()


def scene_only(backdrop_name, mood, t):
    st = dict(backdrop=backdrop_name, mood=mood, mood_prev=mood, mood_t=-9, fx=[], puppets={}, order=[], storm=False,
              rain=False, rain_t=-9)
    return page_snapshot(st, t, with_puppets=False)


# ====================================================================== turning the page
def _quad_matrix(src_rect, quad):
    m = skia.Matrix()
    r = src_rect
    m.setPolyToPoly([skia.Point(r.left(), r.top()), skia.Point(r.right(), r.top()), skia.Point(r.right(), r.bottom()),
                     skia.Point(r.left(), r.bottom())], [skia.Point(*q) for q in quad])
    return m


def draw_turn(c, old, new, u):
    """The right-hand page lifts, turns over the spine and lands on the left (old spread -> new spread)."""
    old = old["s"] if isinstance(old, dict) else old
    new = new["s"] if isinstance(new, dict) else new
    th = math.pi * (0.5 - 0.5 * math.cos(math.pi * clamp(u, 0, 1)))
    G, half = GUTTER, PW / 2
    iw, ih = old.width(), old.height()
    left_src = skia.Rect.MakeXYWH(0, 0, iw / 2, ih)
    right_src = skia.Rect.MakeXYWH(iw / 2, 0, iw / 2, ih)
    L = skia.Rect.MakeLTRB(SX0, SY0, G, SY1)
    Rr = skia.Rect.MakeLTRB(G, SY0, SX1, SY1)
    c.drawImageRect(old, left_src, L, LIN)
    c.drawImageRect(new, right_src, Rr, LIN)
    cs, sn = math.cos(th), math.sin(th)
    lift = 26 * sn
    if cs > 0:
        w = half * cs
        sw = 120 * sn
        c.drawRect(skia.Rect.MakeLTRB(G + w, SY0, min(SX1, G + w + sw), SY1),
                   fill(shader=lin(G + w, 0, G + w + sw + 1, 0, [ca("#5a283048"), ca("#5a283000")])))
        quad = [(G, SY0), (G + w, SY0 - lift), (G + w, SY1 + lift), (G, SY1)]
        c.save()
        c.concat(_quad_matrix(Rr, quad))
        c.drawImageRect(old, right_src, Rr, LIN)
        c.drawRect(Rr, fill(shader=lin(G, 0, SX1, 0, [ca("#5a283000"), "#5a2830"]), alpha=0.3 * (1 - cs)))
        c.restore()
    else:
        w = half * -cs
        sw = 120 * sn
        c.drawRect(skia.Rect.MakeLTRB(max(SX0, G - w - sw), SY0, G - w, SY1),
                   fill(shader=lin(G - w - sw - 1, 0, G - w, 0, [ca("#5a283000"), ca("#5a283048")])))
        quad = [(G - w, SY0 - lift), (G, SY0), (G, SY1), (G - w, SY1 + lift)]
        c.save()
        c.concat(_quad_matrix(L, quad))
        c.drawImageRect(new, left_src, L, LIN)
        c.drawRect(L, fill(shader=lin(SX0, 0, G, 0, ["#fff6e0", ca("#fff6e000")]), alpha=0.35 * (1 + cs)))
        c.restore()


OPEN_AT, TURN = 2.0, 1.1


def _page_or_turn(r, plan, c, state, t, rel):
    title, ref = plan.card.get("title", ""), plan.card.get("ref", "")
    close_at = plan.end - 1.65
    if rel < OPEN_AT:
        blit(c, spread_image("title", title, ref))
        return
    if rel < OPEN_AT + TURN:
        if "first_page" not in state:
            state["first_page"] = scene_only(state["backdrop"], state["mood"], t)
        draw_turn(c, spread_image("title", title, ref), state["first_page"], (rel - OPEN_AT) / TURN)
        return
    if t >= close_at:
        if "last_page" not in state:
            state["last_page"] = page_snapshot(state, t)
        u = (t - close_at) / TURN
        if u >= 1:
            blit(c, spread_image("end", title, ref))
        else:
            draw_turn(c, state["last_page"], spread_image("end", title, ref), u)
        return
    sw = state.get("swish")
    if sw is not None and 0 <= t - sw < TURN:
        if state.get("turn_for") != sw:
            state["turn_for"] = sw
            pend = state.get("pending")
            nb, nm = (pend[1], pend[2] or state["mood"]) if pend else (state["backdrop"], state["mood"])
            state["turn_old"] = page_snapshot(dict(state), t)
            state["turn_new"] = scene_only(nb, nm, t)
        draw_turn(c, state["turn_old"], state["turn_new"], (t - sw) / TURN)
        return
    draw_page(c, state, t)


# ====================================================================== the friends and Barnaby
def draw_audience(r, c, plan, state, t, lift=0.0):
    """Barnaby beside the book and the friends on the rug: shadow.py's line-up and reactions, in their
    own bright colours (no theatre dimming). `lift` raises them in the wide shot (they slide down out of
    the frame as the camera pushes in to the page, like a foreground layer)."""
    from cards import draw_char, mouth_for
    kids = state["audience"]
    n = len(kids)
    xs = []
    if n:
        span = min(1080, 216 * (n - 1))
        xs = [960 - span / 2 + (span / (n - 1) if n > 1 else 0) * i for i in range(n)]
    adults = [("bo", 150, 1)] + [(a, W - 150, -1) for a in state["adults"][:1]]
    for cid, x, facing in adults:
        m, le = mouth_for(plan, cid, t)
        emo = getattr(le.mods, "emotion", None) if le and le.mods is not None else None
        draw_char(c, cid, x, 1175 - lift, 0.9, t, emo or ("loving" if cid == "bo" else "happy"), mouth=m,
                  speaking=le is not None, facing=facing, look=(0.5 * facing, -0.1), phase=0.6 if cid == "bo" else 1.4)
    for i, cid in enumerate(kids):
        m, le = mouth_for(plan, cid, t)
        x = xs[i]
        emo = "happy"
        for (rt, re_) in state["reacts"]:
            if 0 <= t - rt - 0.12 * i < 1.8:
                emo = re_
        if cid in state["asleep"]:
            emo = "sleepy"
        if le is not None and le.mods is not None:
            emo = getattr(le.mods, "emotion", None) or emo
        look = (0.0, 0.25) if le is not None else ((960 - x) / 1500, -0.7)
        draw_char(c, cid, x, 1098 - lift, 0.74, t, emo, mouth=m, speaking=le is not None, facing=1 if x < 960 else -1,
                  look=look, phase=i * 0.9)
        if cid in state["asleep"]:
            from fxlib import draw_emote
            draw_emote(c, "zzz", x, 840 - lift, (t % 2.0) + 0.2)


AUD_LIFT = 110          # how much higher the friends and Barnaby sit in the wide shot (and at the push-in,
                        # 80 lower, so no tops of heads peek in at the bottom edge of the page shot)


def _camera(state, plan, t, rel):
    """shadow.camera, then snapped: at the two resting zooms (1 and SUPER) the cached images land
    on whole pixels and are drawn with nearest sampling (a fraction of the cost of filtering)."""
    z, fx, fy = S.camera(state, plan, t, rel)
    ox, oy = 960 - fx * z, 540 - fy * z
    if abs(z - SUPER) < 0.004:
        z = SUPER
        ox = round(ox + SX0 * z) - SX0 * z
        oy = round(oy + SY0 * z) - SY0 * z
        mode = "super"
    elif abs(z - 1.0) < 0.004:
        z, ox, oy, mode = 1.0, round(ox), round(oy), "one"
    else:
        mode = "lin"
    return z, ox, oy, mode


def parable_card(r, c, plan, t, rel, state):
    """PARABLE (ENGINE 4): the story told on the pages of a big picture book."""
    if not state.get("_book"):
        state["_book"] = True
        S._init(r, plan, state)
    S.apply_events(state, plan, t)
    z, ox, oy, mode = _camera(state, plan, t, rel)
    _MODE[0] = mode
    c.save()
    c.translate(ox, oy)
    c.scale(z, z)
    blit(c, room_image(), rect=skia.Rect.MakeLTRB(RX0, RY0, RX1, RY1))
    _page_or_turn(r, plan, c, state, t, rel)
    draw_audience(r, c, plan, state, t, lerp(AUD_LIFT, -80, clamp((z - 1) / (SUPER - 1), 0, 1)))
    c.restore()
    _MODE[0] = "lin"
