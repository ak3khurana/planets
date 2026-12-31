"""Painted backgrounds for Virtue Valley, built as parallax layers.

World space is the 1920x1080 frame at camera rest; characters stand on GROUND_Y.
Each layer is rendered on a padded canvas (LW x LH) with world origin at (PAD_X, PAD_Y).
"""
import math
import os
import random
import zlib
from dataclasses import dataclass, field

import skia

import art
from art import (blob, ellipse, fill, glow, hexc, lin, mix, oval_path, poly, rad, rrect_path, shade,
                 smooth_closed, smooth_open, soft_shadow, stroke, draw_text, font)

# ENGINE 4 (the five-season look, docs/SEASONS_PLAN.md §3): set per episode by render.Renderer.
# False = the older look, unchanged. With STORYBOOK (default) the V4 sets come from folk_sets.py:
# the folk-art picture-book print look (textured flat shapes, torn-paper land bands, folk motifs).
# VV_STORYBOOK=0 falls back to the earlier V4 'natural hills' sets below.
V4 = False
# V4 here is the picture look only (render.set_look): False unless VV_ART=storybook, so every episode
# paints the classic sets of the first episodes.
STORYBOOK = os.environ.get("VV_STORYBOOK", "1") != "0"

W, H = 1920, 1080
PAD_X, PAD_Y = 240, 140
LW, LH = W + 2 * PAD_X, H + 2 * PAD_Y
GROUND_Y = 880
# Background layers are painted at RES x the frame scale. 1 for the 16:9 episodes; the 9:16 Shorts
# (which enlarge the frame ~1.8x) set VV_LAYER_RES=2 so the painted sets stay sharp.
RES = float(os.environ.get("VV_LAYER_RES", "1"))

PARALLAX = {"sky": 0.06, "far": 0.35, "near": 1.0, "fg": 1.18}

SKY = {
    ("dawn", "clear"): ["#5f6fc7", "#c99ac6", "#ffc0a8", "#ffe2b8"],
    ("day", "clear"): ["#3fa4ec", "#7cc4f4", "#b9e2fb", "#e6f6ff"],
    ("sunset", "clear"): ["#3d2f7c", "#9a4f92", "#f07a72", "#ffc070"],
    ("night", "clear"): ["#070c26", "#101a44", "#1d2b5e", "#33467a"],
}
GRADE = {
    "dawn": (1.0, 0.93, 0.95), "day": (1.0, 1.0, 1.0), "sunset": (1.0, 0.85, 0.74), "night": (0.40, 0.47, 0.80),
}
WEATHER_GRADE = {"clear": (1, 1, 1), "cloudy": (0.9, 0.92, 0.96), "rain": (0.72, 0.77, 0.88), "storm": (0.56, 0.6, 0.76)}
INTERIOR_NIGHT = (0.86, 0.74, 0.64)

# ---- ENGINE 4 palettes: soft warm skies (a cream / peach haze at the horizon), gentler night and
# weather grades (moonlit blue-violet, not cold navy; rain is a warm grey, not steel blue)
SKY_V4 = {
    "dawn": (["#8f97cc", "#b9a9d2", "#eac2bf", "#f8d2b4", "#fbe1bc"], [0, 0.3, 0.55, 0.74, 0.9]),
    "day": (["#5c9fdc", "#78b2e4", "#a2caea", "#d6e5e1", "#f8e6c4"], [0, 0.28, 0.5, 0.66, 0.8]),
    "sunset": (["#6a62a2", "#9b74a8", "#dc9a90", "#f2bb8a", "#f8d6a0"], [0, 0.3, 0.55, 0.74, 0.9]),
    "night": (["#22305f", "#2c3a6e", "#3c4880", "#544f88", "#6c5a8a"], [0, 0.3, 0.58, 0.82, 1.0]),
}
SKY_WEATHER_V4 = {"cloudy": ("#b9b4b0", 0.42), "rain": ("#9e9b9e", 0.6), "storm": ("#4d4a56", 0.72)}
GRADE_V4 = {"dawn": (1.0, 0.94, 0.94), "day": (1.0, 1.0, 1.0), "sunset": (1.0, 0.88, 0.79), "night": (0.56, 0.6, 0.84)}
WEATHER_GRADE_V4 = {"clear": (1, 1, 1), "cloudy": (0.93, 0.93, 0.94), "rain": (0.8, 0.8, 0.84), "storm": (0.64, 0.64, 0.72)}
INTERIOR_NIGHT_V4 = (0.88, 0.77, 0.67)
# far sets: the haze distant hills fade into (atmospheric perspective: farther = lighter, warmer,
# softer), and the light the whole far layer is tinted by (it sits outside the near layer's grade)
HAZE_V4 = {"dawn": "#f3dccb", "day": "#f6e8c4", "sunset": "#f0c4a0", "night": "#8d90c6"}     # warm cream, not grey
HAZE_DEPTH_V4 = {"dawn": 0.7, "day": 0.5, "sunset": 0.72, "night": 0.55}     # light: sunlit hills keep their colour
HAZE_WEATHER_V4 = {"cloudy": ("#e2dccf", 0.45, 0.8), "rain": ("#cbc6c0", 0.6, 1.0), "storm": ("#8f8b94", 0.75, 1.2)}
FAR_LIGHT_V4 = {"dawn": (0.99, 0.94, 0.93), "day": (1.0, 1.0, 1.0), "sunset": (1.0, 0.89, 0.8), "night": (0.52, 0.56, 0.8)}
CLOUD_V4 = {"dawn": ("#fff0e6", "#efc9c6"), "day": ("#fffdf7", "#f1e4d2"), "sunset": ("#fde0c4", "#e6ac9c"),
            "night": ("#5a6196", "#444a7a"), "cloudy": ("#e8e3dc", "#bfb8b1"), "rain": ("#cdc8c3", "#9c979a"),
            "storm": ("#7e7a85", "#54515e")}
_TIME, _WEATHER = "day", "clear"          # the set being painted (for the far-layer haze)


def time_grade(time):
    return (GRADE_V4 if V4 else GRADE)[time]


def sky_cols(time):
    """The clear-sky gradient colours for a time of day (also seen through interior windows)."""
    return SKY_V4[time][0] if V4 else SKY[(time, "clear")]


# a hue -> saturation ceiling for the set palette (degrees, max HSV saturation)
_SAT_CAP = [(0, 0.64), (20, 0.68), (45, 0.68), (62, 0.66), (78, 0.6), (150, 0.52), (180, 0.52), (200, 0.56), (250, 0.56),
            (275, 0.34), (330, 0.36), (350, 0.58), (360, 0.64)]


def _cap_at(h):
    for (h0, c0), (h1, c1) in zip(_SAT_CAP, _SAT_CAP[1:]):
        if h0 <= h <= h1:
            return c0 + (c1 - c0) * (h - h0) / (h1 - h0)
    return 0.6


def natural(r, g, b):
    """ENGINE 4 set palette (applied to every colour while a background is painted): greens lean
    yellow-sage rather than neon lime, blues and water soften toward cornflower and slate, primaries
    become earthy (brick, honey, plum). Colours that are already gentle pass through unchanged."""
    h, s, v = art.to_hsv(r / 255.0, g / 255.0, b / 255.0)
    if s < 0.05:
        return r, g, b
    if 80.0 < h < 178.0:                       # greens: toward a sunlit yellow-green / sage-gold, a touch lighter
        w = 1.0 - art._smooth(150.0, 178.0, h)
        h -= (h - 80.0) * 0.4 * w
        v = min(1.0, v * (1.0 + 0.05 * w * art._smooth(0.25, 0.5, s)))
    if h < 22.0 or h > 340.0:                  # reds lean brick / terracotta rather than pink
        d = h if h < 22.0 else h - 360.0
        h = (h + 6.0 * (1.0 - abs(d) / 22.0 if d > -20.0 else 0.0)) % 360.0
    m = _cap_at(h)
    knee = 0.68 * m
    if s > knee:
        s = knee + (m - knee) * (1.0 - math.exp(-(s - knee) / (m - knee)))
    rr, gg, bb = art.from_hsv(h, s, v)
    return int(round(rr * 255)), int(round(gg * 255)), int(round(bb * 255))


def haze():
    """The horizon haze of the set being painted, and how much thicker the air is (weather)."""
    hz, k = HAZE_V4[_TIME], HAZE_DEPTH_V4[_TIME]
    if _WEATHER in HAZE_WEATHER_V4:
        wc, wm, kw = HAZE_WEATHER_V4[_WEATHER]
        hz, k = mix(hz, wc, wm), max(k, kw)
    return hz, k


def far_col(col, depth):
    """A far-set colour seen through the air: mixed toward the horizon haze by its depth (0..1)."""
    if not V4:
        return col
    hz, k = haze()
    return mix(col, hz, min(0.92, depth * k))


@dataclass
class Scene:
    key: tuple
    layers: dict
    grade: tuple
    interior: bool = False
    clouds: list = field(default_factory=list)        # (image, x, y, speed, layer)
    lights: list = field(default_factory=list)        # (x, y, r, color, flicker)
    water: tuple = None                                # (x0, y0, x1, y1) world rect for shimmer/ripples
    fruits: list = field(default_factory=list)         # virtue tree fruit positions (world)
    blossom: tuple = None                              # virtue tree golden blossom pos
    vine: list = field(default_factory=list)           # spirit vine path along the arbor beam (Series 2)
    beam_y: float = None
    fire: tuple = None                                 # (x, y, scale)
    table_y: float = None
    shelf_y: float = None
    surfaces: list = field(default_factory=list)       # (kind, x0, x1, y): tables, counters, shelves props stand on
    stars: bool = False
    weather: str = "clear"
    time: str = "day"
    setting: str = "meadow"
    clock: tuple = None


def new_layer():
    surf = skia.Surface(int(LW * RES), int(LH * RES))
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.scale(RES, RES)
    c.translate(PAD_X, PAD_Y)
    return surf, c


def blit_layer(c, img, sampling=None):
    """Draw a layer image so its world origin lands on the canvas origin, whatever RES it was painted at."""
    if RES == 1:
        if sampling is None:
            c.drawImage(img, -PAD_X, -PAD_Y)
        else:
            c.drawImage(img, -PAD_X, -PAD_Y, sampling)
        return
    c.save()
    c.translate(-PAD_X, -PAD_Y)
    c.scale(1 / RES, 1 / RES)
    if sampling is None:
        c.drawImage(img, 0, 0)
    else:
        c.drawImage(img, 0, 0, sampling)
    c.restore()


# ------------------------------------------------------------------ elements
def sky_layer_v4(c, time, weather):
    """A soft, warm natural sky: cornflower overhead easing to a cream / peach haze at the horizon,
    a gentle sun (no hard white disc), soft high wisps for depth; at night a deep blue-violet with
    a warm glow low down, quiet stars and an ivory moon."""
    cols, pos = SKY_V4[time]
    if weather in SKY_WEATHER_V4:
        target, k = SKY_WEATHER_V4[weather]
        cols = [mix(cc, target, k * (0.85 + 0.15 * i / 4)) for i, cc in enumerate(cols)]
    c.drawRect(skia.Rect.MakeLTRB(-PAD_X, -PAD_Y, W + PAD_X, H + PAD_Y),
               fill(shader=lin(0, -PAD_Y, 0, 720, cols, pos)))
    rnd = random.Random(3)
    hz = cols[-1]
    # soft horizontal haze wisps (very low contrast), a painterly depth to the sky
    for i in range(7):
        x, y = rnd.uniform(-100, 2000), rnd.uniform(120, 470)
        c.drawOval(ellipse(x, y, rnd.uniform(260, 520), rnd.uniform(10, 22)),
                   fill(mix(cols[1], "#fff8ec", 0.5) if time != "night" else mix(cols[2], hz, 0.5),
                        alpha=rnd.uniform(0.06, 0.12), blur=14))
    if time == "night":
        for _ in range(170):
            x, y = rnd.uniform(-PAD_X, W + PAD_X), rnd.uniform(-PAD_Y, 600)
            r = rnd.choice([0.8, 1.0, 1.0, 1.3, 1.6, 2.0])
            a = rnd.uniform(0.3, 0.8) * (1 - 0.6 * max(0.0, (y - 300) / 300))
            c.drawCircle(x, y, r, fill(rnd.choice(["#fffaf0", "#fff1d6", "#e8e6ff"]), alpha=a))
            if r >= 1.6:
                c.drawCircle(x, y, r * 3.2, fill("#fff1d6", alpha=a * 0.12, blur=2))
        if weather == "clear":
            mx, my = 1500, 170
            glow(c, mx, my, 300, "#c9c3e8", 0.3, blend=None)
            glow(c, mx, my, 120, "#fff4dc", 0.25, blend=None)
            c.drawCircle(mx, my, 58, fill(shader=rad(mx - 18, my - 18, 78, ["#fbf6e6", "#efe6cc", "#d9cfb2"])))
            for (dx, dy, r) in ((-18, 10, 10), (14, -16, 7), (20, 18, 5)):
                c.drawCircle(mx + dx, my + dy, r, fill("#ddd2b4", alpha=0.55))
    elif weather == "clear":
        sx, sy = {"dawn": (520, 640), "day": (360, 150), "sunset": (1380, 610)}[time]
        col = {"dawn": "#ffd9b0", "day": "#fff3d6", "sunset": "#ffc48a"}[time]
        glow(c, sx, sy, 560, col, 0.24, blend=None)
        glow(c, sx, sy, 220, mix(col, "#fffaf0", 0.6), 0.38, blend=None)
        c.drawCircle(sx, sy, 60, fill(mix(col, "#fffaf0", 0.7), alpha=0.6, blur=10))
        c.drawCircle(sx, sy, 52, fill(shader=rad(sx - 10, sy - 10, 64, ["#fffaf0", mix(col, "#fffaf0", 0.45)])))


def sky_layer(c, time, weather):
    if V4:
        return sky_layer_v4(c, time, weather)
    cols = SKY.get((time, "clear"))
    if weather in ("cloudy", "rain", "storm"):
        grey = {"cloudy": 0.35, "rain": 0.55, "storm": 0.72}[weather]
        target = "#2b3245" if weather == "storm" else "#8a96a8"
        cols = [mix(cc, target, grey) for cc in cols]
    c.drawRect(skia.Rect.MakeLTRB(-PAD_X, -PAD_Y, W + PAD_X, H + PAD_Y),
               fill(shader=lin(0, -PAD_Y, 0, 820, cols, [0, 0.35, 0.7, 1.0])))
    rnd = random.Random(3)
    if time == "night":
        for _ in range(260):
            x, y = rnd.uniform(-PAD_X, W + PAD_X), rnd.uniform(-PAD_Y, 640)
            r = rnd.choice([0.8, 1.0, 1.3, 1.8, 2.4])
            c.drawCircle(x, y, r, fill("#ffffff", alpha=rnd.uniform(0.4, 0.95)))
        if weather == "clear":
            mx, my = 1500, 170
            glow(c, mx, my, 220, "#bcd0ff", 0.35, blend=None)
            c.drawCircle(mx, my, 62, fill(shader=rad(mx - 20, my - 20, 80, ["#ffffff", "#f3f0dc", "#d8d3b8"])))
            for (dx, dy, r) in ((-18, 10, 10), (14, -16, 7), (20, 18, 5)):
                c.drawCircle(mx + dx, my + dy, r, fill("#cfc9ad", alpha=0.6))
    elif weather == "clear":
        sx, sy = {"dawn": (520, 640), "day": (360, 150), "sunset": (1380, 610)}[time]
        col = {"dawn": "#ffd9a0", "day": "#fff6c8", "sunset": "#ffb060"}[time]
        glow(c, sx, sy, 520, col, 0.55, blend=None)
        glow(c, sx, sy, 200, "#ffffff", 0.5, blend=None)
        c.drawCircle(sx, sy, 70, fill(shader=rad(sx, sy, 72, ["#ffffff", col])))


def cloud_image(seed, scale=1.0, color="#ffffff", shadow="#d7e3f3", alpha=0.95):
    rnd = random.Random(seed)
    w, h = int(420 * scale), int(200 * scale)
    pad = int(h * 0.4) if V4 else 0          # V4: room above the puffs, so no lobe is cut flat
    surf = skia.Surface(w, h + pad)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.translate(0, pad)
    base = h * 0.72
    path = skia.Path()
    n = rnd.randint(4, 6)
    for i in range(n):
        x = w * (0.18 + 0.64 * i / (n - 1))
        r = h * rnd.uniform(0.22, 0.38) * (1.25 if 0 < i < n - 1 else 0.85)
        path.addCircle(x, base - r * 0.6, r)
    path.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(w * 0.1, base - h * 0.22, w * 0.9, base + h * 0.06), h * 0.14, h * 0.14))
    u = skia.Op(path, skia.Path(), skia.PathOp.kUnion_PathOp) or path
    if V4:
        # softer, painterly cloud: a feathered edge, a sunlit top and a warm shaded belly
        p = fill(shader=lin(0, base - h * 0.6, 0, base, [color, color, shadow], [0, 0.5, 1]), alpha=alpha, blur=0.9 * scale + 0.4)
        c.drawPath(u, p)
        c.save()
        c.clipPath(u, doAntiAlias=True)
        for i in range(3):
            x = w * rnd.uniform(0.25, 0.7)
            c.drawOval(ellipse(x, base - h * 0.42, w * 0.16, h * 0.12), fill(mix(color, "#fffdf6", 0.6), alpha=0.35 * alpha, blur=8 * scale))
        c.restore()
        return surf.makeImageSnapshot()
    c.drawPath(u, fill(shader=lin(0, base - h * 0.6, 0, base, [color, color, shadow], [0, 0.55, 1]), alpha=alpha))
    return surf.makeImageSnapshot()


def ridge_y(x, y, amp, seed):
    """A soft rolling skyline: a few long, gentle sine swells (deterministic per seed)."""
    rnd = random.Random(seed)
    k = [(rnd.uniform(430, 620), rnd.uniform(0, 6.3), 0.5), (rnd.uniform(210, 300), rnd.uniform(0, 6.3), 0.3),
         (rnd.uniform(95, 140), rnd.uniform(0, 6.3), 0.12)]
    return y - amp * (0.5 + sum(a * math.sin(x / f + p) for f, p, a in k))


def ridge(c, y, amp, col, depth, seed, trees=0.0, tree_r=(5.0, 9.0), bottom=None, light=0.1):
    """One layer of rolling hills / a distant forested ridge, seen through the haze. trees > 0 puts a
    soft tree line along its crest (crowns slightly darker than the hill). Returns the crest function."""
    rnd = random.Random(seed * 7 + 1)
    top_c = far_col(shade(col, light), depth)
    bot_c = far_col(shade(col, -0.06), depth)
    xs = list(range(-PAD_X - 40, W + PAD_X + 60, 8))
    pts = [(x, ridge_y(x, y, amp, seed)) for x in xs]
    p = skia.Path()
    p.moveTo(*pts[0])
    for pt in pts[1:]:
        p.lineTo(*pt)
    yb = bottom or (H + PAD_Y)
    p.lineTo(xs[-1], yb)
    p.lineTo(xs[0], yb)
    p.close()
    ymin = min(py for _, py in pts)
    c.drawPath(p, fill(shader=lin(0, ymin, 0, ymin + amp * 2 + 140, [top_c, bot_c])))
    if trees > 0:
        # woods along the crest: runs of overlapping crowns, with open stretches between them
        tc = far_col(shade(col, -0.1), depth)
        tl = far_col(mix(col, "#f4ecc8", 0.18), depth)
        x = xs[0] + rnd.uniform(0, 200)
        while x < xs[-1]:
            # a wood: a soft domed mass of crowns, tallest in its middle, sunk into the hill
            run = rnd.uniform(140, 420) * trees
            x_start = x
            crowns = []
            while x < x_start + run:
                u = (x - x_start) / run
                e = math.sin(math.pi * u) ** 0.6
                r = rnd.uniform(*tree_r) * (0.55 + 0.75 * e)
                crowns.append((x, ridge_y(x, y, amp, seed) + r * (0.75 - 0.5 * e), r))
                x += r * rnd.uniform(0.55, 0.85)
            for (cx_, cy_, r) in crowns:
                c.drawCircle(cx_, cy_, r, fill(tc))
                # the wood's foot follows the hill's contour (no scalloped underside)
                c.drawRect(skia.Rect.MakeLTRB(cx_ - r * 0.9, cy_, cx_ + r * 0.9, ridge_y(cx_, y, amp, seed) + r * 0.55), fill(tc))
            for (cx_, cy_, r) in crowns:
                c.drawCircle(cx_ - r * 0.28, cy_ - r * 0.3, r * 0.55, fill(tl, alpha=0.35))
            x += rnd.uniform(160, 560) * (1.25 - trees)
    return lambda xx: ridge_y(xx, y, amp, seed)


def haze_band(c, y0, y1, alpha=0.5):
    """Air between far layers: a haze that fades in toward the horizon line (transparent at the top)."""
    hz = haze()[0]
    c.drawRect(skia.Rect.MakeLTRB(-PAD_X, y0, W + PAD_X, y1 + 400),
               fill(shader=lin(0, y0, 0, y1, [hexc(hz, 0.0), hexc(hz, alpha)])))


def far_light(c, time):
    """The far layer sits outside the near layer's time-of-day grade: tint it here."""
    lt = FAR_LIGHT_V4[time]
    if lt != (1.0, 1.0, 1.0):
        p = skia.Paint()
        p.setColor4f(skia.Color4f(lt[0], lt[1], lt[2], 1.0))
        p.setBlendMode(skia.BlendMode.kModulate)
        c.drawPaint(p)


def ridges_v4(c, y, height, seed, n=2):
    """V4 stand-in for the snowy peaks: a distant blue-green forested ridge or two, no snow."""
    ridge(c, y - height * 0.45, height * 0.42, "#8cb06e", 0.42, seed, trees=0.7, tree_r=(9, 15))
    if n > 1:
        haze_band(c, y - height * 0.6, y + 10, 0.08)
        ridge(c, y - height * 0.2, height * 0.3, "#a0bb62", 0.27, seed + 1, trees=0.85, tree_r=(12, 20))


def mountains(c, y, palette, seed=1, height=300, snow=True):
    if V4:
        return ridges_v4(c, y, height, seed, n=len(palette))
    rnd = random.Random(seed)
    for layer, (col, hmul) in enumerate(palette):
        pts = [(-PAD_X, y + 200)]
        x = -PAD_X
        while x < W + PAD_X:
            pk = y - height * hmul * rnd.uniform(0.55, 1.0)
            pts.append((x + rnd.uniform(60, 140), pk))
            x += rnd.uniform(220, 380)
            pts.append((x, y - height * hmul * rnd.uniform(0.1, 0.35)))
        pts.append((W + PAD_X, y + 200))
        p = poly(pts)
        c.drawPath(p, fill(shader=lin(0, y - height, 0, y + 100, [shade(col, 0.12), col])))
        if snow and layer == 0:
            for i in range(1, len(pts) - 1, 2):
                px, py = pts[i]
                if py < y - height * 0.55:
                    cap = poly([(px, py), (px + 40, py + 46), (px + 18, py + 40), (px, py + 52), (px - 20, py + 40), (px - 42, py + 48)])
                    c.drawPath(cap, fill("#f4f6ff", alpha=0.9))


def hills(c, y, col, amp=60, seed=2, bottom=None, highlight=True):
    rnd = random.Random(seed)
    pts = []
    x = -PAD_X - 100
    while x < W + PAD_X + 200:
        pts.append((x, y - amp * rnd.uniform(0.2, 1.0)))
        x += rnd.uniform(260, 420)
    p = smooth_open(pts)
    p.lineTo(W + PAD_X + 200, bottom or (H + PAD_Y))
    p.lineTo(-PAD_X - 100, bottom or (H + PAD_Y))
    p.close()
    c.drawPath(p, fill(shader=lin(0, y - amp, 0, y + 260, [shade(col, 0.1), col, shade(col, -0.12)])))
    if V4:
        mottle(c, p, col, seed, y - amp, y + 200, n=18, size=(120, 260))
    if highlight:
        c.drawPath(smooth_open(pts), stroke(shade(col, 0.25), 5, 0.5))
    return pts


def mottle(c, path, col, seed, y0, y1, n=30, size=(140, 320)):
    """V4: painterly texture inside a grassy shape - soft sunlit and shaded patches, low contrast."""
    rnd = random.Random(seed * 13 + 5)
    c.save()
    c.clipPath(path, doAntiAlias=True)
    for i in range(n):
        x, yy = rnd.uniform(-PAD_X, W + PAD_X), rnd.uniform(y0, y1)
        rx = rnd.uniform(*size)
        light = i % 3 != 0
        tint = mix(col, "#f2e7b4", 0.35) if light else mix(col, "#4f5a3a", 0.3)
        c.drawOval(ellipse(x, yy, rx, rx * rnd.uniform(0.18, 0.32)), fill(tint, alpha=rnd.uniform(0.12, 0.22), blur=rx * 0.22))
    c.restore()


def tree_round(c, x, y, s=1.0, greens=("#5e9e4c", "#4f8a40", "#76b85c"), seed=0, fruit=None):
    rnd = random.Random(seed)
    tr = skia.Path()
    tr.moveTo(x - 16 * s, y); tr.cubicTo(x - 10 * s, y - 60 * s, x - 14 * s, y - 120 * s, x - 6 * s, y - 170 * s)
    tr.lineTo(x + 8 * s, y - 170 * s); tr.cubicTo(x + 14 * s, y - 120 * s, x + 12 * s, y - 60 * s, x + 18 * s, y); tr.close()
    c.drawPath(tr, fill(shader=lin(x - 16 * s, 0, x + 18 * s, 0, ["#6b4a2e", "#8a6040", "#5a3c22"])))
    soft_shadow(c, x, y, 70 * s, 10 * s, 0.22)
    for i in range(9):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0, 1) ** 0.6
        cx, cy = x + math.cos(a) * 70 * s * d, y - 210 * s + math.sin(a) * 55 * s * d
        r = rnd.uniform(48, 66) * s
        g = greens[i % len(greens)]
        c.drawCircle(cx, cy, r, fill(shader=rad(cx - r * 0.35, cy - r * 0.45, r * 1.4, [shade(g, 0.22), g, shade(g, -0.22)])))
    if fruit:
        for i in range(7):
            fx, fy = x + rnd.uniform(-75, 75) * s, y - 210 * s + rnd.uniform(-50, 50) * s
            c.drawCircle(fx, fy, 8 * s, fill(fruit))
            c.drawCircle(fx - 2.5 * s, fy - 2.5 * s, 2.5 * s, fill("#ffffff", alpha=0.6))


def tree_pine(c, x, y, s=1.0, col="#2f6b4a"):
    c.drawRect(skia.Rect.MakeLTRB(x - 9 * s, y - 40 * s, x + 9 * s, y), fill("#5a3c22"))
    for i in range(4):
        w = (95 - i * 18) * s
        top = y - (60 + i * 62) * s
        p = poly([(x - w, top + 80 * s), (x, top - 30 * s), (x + w, top + 80 * s)])
        c.drawPath(p, fill(shader=lin(x - w, 0, x + w, 0, [shade(col, 0.15), col, shade(col, -0.2)])))


def bush(c, x, y, s=1.0, col="#5aa04a", seed=0, flowers=None):
    rnd = random.Random(seed)
    for i in range(5):
        cx = x + (i - 2) * 26 * s + rnd.uniform(-6, 6) * s
        cy = y - rnd.uniform(18, 36) * s
        r = rnd.uniform(26, 36) * s
        c.drawCircle(cx, cy, r, fill(shader=rad(cx - r * 0.3, cy - r * 0.5, r * 1.4, [shade(col, 0.2), col, shade(col, -0.2)])))
    if flowers:
        for i in range(6):
            c.drawCircle(x + rnd.uniform(-60, 60) * s, y - rnd.uniform(10, 55) * s, 5 * s, fill(flowers))


def flower(c, x, y, s, petal, center="#ffcf3a", stem=True):
    if stem:
        c.drawLine(x, y, x, y - 26 * s, stroke("#4f8a3a", 3 * s))
    for k in range(5):
        a = k * 2 * math.pi / 5
        c.drawCircle(x + math.cos(a) * 6 * s, y - 26 * s + math.sin(a) * 6 * s, 5.5 * s, fill(petal))
    c.drawCircle(x, y - 26 * s, 4 * s, fill(center))


def meadow_flowers(c, x0, x1, y0, y1, n, seed=0, s=1.0):
    rnd = random.Random(seed)
    cols = ["#ffffff", "#ffd54f", "#ff8fb1", "#b39ddb", "#ff7043"]
    for _ in range(n):
        y = rnd.uniform(y0, y1)
        k = 0.6 + 0.6 * (y - y0) / max(1, (y1 - y0))
        flower(c, rnd.uniform(x0, x1), y, s * k, rnd.choice(cols))


def grass_tufts(c, x0, x1, y0, y1, n, col="#4f9a3c", seed=0, s=1.0):
    rnd = random.Random(seed)
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        k = s * (0.6 + 0.8 * (y - y0) / max(1, y1 - y0))
        for j in range(4):
            a = -0.5 + j * 0.33
            p = skia.Path()
            p.moveTo(x - 4 * k + j * 3 * k, y)
            p.quadTo(x + a * 10 * k, y - 18 * k, x + a * 22 * k, y - 30 * k)
            p.quadTo(x + a * 8 * k + 3 * k, y - 14 * k, x + j * 3 * k, y)
            c.drawPath(p, fill(shade(col, -0.05 + 0.08 * j)))


def ground(c, y, top="#8fd16b", bottom="#5ea84a"):
    p = skia.Path()
    p.moveTo(-PAD_X, y)
    p.cubicTo(400, y - 18, 1200, y + 14, W + PAD_X, y - 8)
    p.lineTo(W + PAD_X, H + PAD_Y)
    p.lineTo(-PAD_X, H + PAD_Y)
    p.close()
    c.drawPath(p, fill(shader=lin(0, y - 20, 0, H + PAD_Y, [top, bottom])))
    if V4:
        mottle(c, p, top, int(y), y - 20, H + PAD_Y, n=34)
        c.drawPath(p, fill(shader=lin(0, y - 24, 0, y + 90, [hexc("#fff1c8", 0.22), hexc("#fff1c8", 0.0)])))


def fence(c, x0, x1, y, s=1.0, col="#c8a27a"):
    step = 110 * s
    x = x0
    while x <= x1:
        p = rrect_path(x - 9 * s, y - 80 * s, 18 * s, 84 * s, 6 * s)
        c.drawPath(p, fill(shader=lin(x - 9 * s, 0, x + 9 * s, 0, [shade(col, 0.15), col, shade(col, -0.15)])))
        c.drawPath(poly([(x - 9 * s, y - 80 * s), (x, y - 92 * s), (x + 9 * s, y - 80 * s)]), fill(shade(col, 0.1)))
        x += step
    for yy in (y - 62 * s, y - 32 * s):
        c.drawPath(rrect_path(x0 - 12, yy - 7 * s, x1 - x0 + 24, 14 * s, 6 * s), fill(shader=lin(0, yy - 7 * s, 0, yy + 7 * s, [shade(col, 0.15), shade(col, -0.1)])))


def barn(c, x, y, s=1.0):
    w, h = 300 * s, 210 * s
    body = poly([(x - w / 2, y), (x - w / 2, y - h), (x, y - h - 110 * s), (x + w / 2, y - h), (x + w / 2, y)])
    c.drawPath(body, fill(shader=lin(x - w / 2, 0, x + w / 2, 0, ["#d6493c", "#c0392b", "#a83226"])))
    roof = poly([(x - w / 2 - 22 * s, y - h + 6 * s), (x, y - h - 124 * s), (x + w / 2 + 22 * s, y - h + 6 * s), (x + w / 2 + 6 * s, y - h + 16 * s), (x, y - h - 100 * s), (x - w / 2 - 6 * s, y - h + 16 * s)])
    c.drawPath(roof, fill("#5b3a2a"))
    dw, dh = 120 * s, 140 * s
    c.drawRect(skia.Rect.MakeLTRB(x - dw / 2, y - dh, x + dw / 2, y), fill("#8e2a20"))
    c.drawRect(skia.Rect.MakeLTRB(x - dw / 2, y - dh, x + dw / 2, y), stroke("#ffffff", 6 * s))
    c.drawLine(x - dw / 2, y - dh, x + dw / 2, y, stroke("#ffffff", 5 * s))
    c.drawLine(x + dw / 2, y - dh, x - dw / 2, y, stroke("#ffffff", 5 * s))
    c.drawCircle(x, y - h - 40 * s, 20 * s, fill("#fff3d6"))
    c.drawCircle(x, y - h - 40 * s, 20 * s, stroke("#ffffff", 4 * s))


def cottage_ext(c, x, y, s=1.0, wall="#f3e2c0", roof="#b5533c", window_light=False):
    w, h = 220 * s, 140 * s
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2, y - h, x + w / 2, y), fill(shader=lin(0, y - h, 0, y, [wall, shade(wall, -0.1)])))
    c.drawPath(poly([(x - w / 2 - 24 * s, y - h), (x, y - h - 100 * s), (x + w / 2 + 24 * s, y - h)]), fill(roof))
    c.drawRect(skia.Rect.MakeLTRB(x + 50 * s, y - h - 90 * s, x + 76 * s, y - h - 30 * s), fill("#8a5a44"))
    c.drawPath(rrect_path(x - 24 * s, y - 80 * s, 48 * s, 80 * s, 20 * s), fill("#7a4a2a"))
    wc = "#ffd27a" if window_light else "#bfe3f5"
    for wx in (x - 72 * s, x + 50 * s):
        c.drawRect(skia.Rect.MakeLTRB(wx, y - 110 * s, wx + 36 * s, y - 74 * s), fill(wc))
        c.drawRect(skia.Rect.MakeLTRB(wx, y - 110 * s, wx + 36 * s, y - 74 * s), stroke("#7a4a2a", 4 * s))
        c.drawLine(wx + 18 * s, y - 110 * s, wx + 18 * s, y - 74 * s, stroke("#7a4a2a", 3 * s))


def fields(c, crest, depth, seed, x0=-PAD_X, x1=W + PAD_X, n=14, rows=(14, 70)):
    """Patchwork fields on a far hillside, each edged by a little hedgerow."""
    rnd = random.Random(seed * 3 + 2)
    tints = ["#d2cc94", "#a9c07e", "#9cb172", "#c1cf96", "#b9b67c"]
    hedge = far_col("#6f8a55", depth)
    for i in range(n):
        x = rnd.uniform(x0, x1)
        w = rnd.uniform(140, 300)
        top = crest(x) + rnd.uniform(*rows)
        h = rnd.uniform(16, 34)
        sk = rnd.uniform(-0.12, 0.12)
        quad = poly([(x - w / 2, top + sk * w / 2), (x + w / 2, top - sk * w / 2), (x + w / 2 + 14, top - sk * w / 2 + h),
                     (x - w / 2 - 14, top + sk * w / 2 + h)])
        c.drawPath(quad, fill(far_col(rnd.choice(tints), depth), alpha=0.7))
        xx = x - w / 2
        while xx < x + w / 2:
            yy = top + sk * (x - xx) + 1
            r = rnd.uniform(2.6, 4.4) * (1.2 - depth)
            c.drawCircle(xx, yy, r, fill(hedge, alpha=0.85))
            xx += r * rnd.uniform(1.0, 1.7)


def far_valley_v4(c, time, seed=4):
    """Soft layered country: a distant blue-green forested ridge, a nearer sage ridge, rolling
    patchwork fields with hedgerows, a front hill with tree clumps and a few cottages; every layer
    a little lighter and warmer (hazier) the farther away it is."""
    ridge(c, 505, 60, "#8cb06e", 0.42, seed, trees=0.7, tree_r=(9, 15))
    haze_band(c, 440, 590, 0.08)
    ridge(c, 580, 46, "#a0bb62", 0.27, seed + 1, trees=0.85, tree_r=(12, 20))
    haze_band(c, 530, 650, 0.05)
    f1 = ridge(c, 640, 40, "#b0c672", 0.14, seed + 2, light=0.08)
    fields(c, f1, 0.14, seed)
    f2 = ridge(c, 702, 30, "#a6c068", 0.05, seed + 3, light=0.06)
    rnd = random.Random(seed)
    greens = ("#7e9a5a", "#6f8c50", "#93ad6a")
    for i in range(12):
        x = rnd.uniform(-150, 2070)
        tree_round(c, x, f2(x) + rnd.uniform(14, 40), rnd.uniform(0.26, 0.38), greens=greens, seed=i)
    for i in range(5):
        x = 120 + i * 380 + rnd.uniform(-90, 90)
        cottage_ext(c, x, f2(x) + 22, 0.22, roof=rnd.choice(["#b8654c", "#c48a52", "#8e6b80", "#a0584a"]))
    for i in range(6):
        x = rnd.uniform(-150, 2070)
        tree_round(c, x, f1(x) + rnd.uniform(8, 30), rnd.uniform(0.18, 0.24), greens=tuple(far_col(g, 0.28) for g in greens), seed=40 + i)


def far_valley(c, time, seed=4):
    if V4:
        return far_valley_v4(c, time, seed)
    mountains(c, 560, [("#8fa6d8", 1.0), ("#9fb9e0", 0.7)], seed=seed, height=260)
    hills(c, 640, "#a8d58f", amp=50, seed=seed + 1, highlight=False)
    hills(c, 700, "#93cb78", amp=40, seed=seed + 2, highlight=False)
    rnd = random.Random(seed)
    for i in range(6):
        cottage_ext(c, rnd.uniform(100, 1800), rnd.uniform(690, 720), 0.25, roof=rnd.choice(["#b5533c", "#8a5aa0", "#3f7db8"]))
    for i in range(10):
        tree_round(c, rnd.uniform(-100, 2000), rnd.uniform(700, 740), 0.35, seed=i)


# ------------------------------------------------------------------ virtue tree
FRUIT_SLOTS = [(-250, -470), (-150, -560), (-30, -610), (100, -580), (220, -500),
               (-300, -360), (-170, -420), (10, -470), (160, -400), (290, -350)]


def virtue_tree(c, x, y, s=1.0):
    # roots/trunk
    tr = skia.Path()
    tr.moveTo(x - 150 * s, y + 10)
    tr.cubicTo(x - 80 * s, y - 20 * s, x - 70 * s, y - 120 * s, x - 60 * s, y - 230 * s)
    tr.cubicTo(x - 70 * s, y - 300 * s, x - 150 * s, y - 330 * s, x - 210 * s, y - 360 * s)
    tr.lineTo(x - 180 * s, y - 380 * s)
    tr.cubicTo(x - 110 * s, y - 360 * s, x - 40 * s, y - 330 * s, x - 10 * s, y - 380 * s)
    tr.lineTo(x + 20 * s, y - 380 * s)
    tr.cubicTo(x + 50 * s, y - 330 * s, x + 120 * s, y - 360 * s, x + 200 * s, y - 380 * s)
    tr.lineTo(x + 220 * s, y - 360 * s)
    tr.cubicTo(x + 150 * s, y - 330 * s, x + 74 * s, y - 300 * s, x + 64 * s, y - 230 * s)
    tr.cubicTo(x + 72 * s, y - 120 * s, x + 84 * s, y - 20 * s, x + 160 * s, y + 10)
    tr.close()
    soft_shadow(c, x, y + 4, 360 * s, 30 * s, 0.25)
    c.drawPath(tr, fill(shader=lin(x - 150 * s, 0, x + 160 * s, 0, ["#5a3a22", "#8b6142", "#6b4a2e", "#4a2e18"], [0, 0.4, 0.7, 1])))
    for k in range(6):
        x0 = x - 40 * s + k * 16 * s
        c.drawPath(smooth_open([(x0, y), (x0 + 6 * s, y - 80 * s), (x0 - 4 * s, y - 170 * s), (x0 + 4 * s, y - 240 * s)]), stroke("#3e2614", 3, 0.45))
    c.drawPath(tr, stroke("#2e1a0c", 3.5, 0.8))
    rnd = random.Random(11)
    greens = ["#3f8f5a", "#4ea36a", "#62b878", "#3a8050", "#57ad70"]
    for i in range(46):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0, 1) ** 0.6
        cx = x + math.cos(a) * 340 * s * d
        cy = y - 470 * s + math.sin(a) * 190 * s * d
        r = rnd.uniform(70, 110) * s
        g = greens[i % len(greens)]
        c.drawCircle(cx, cy, r, fill(shader=rad(cx - r * 0.35, cy - r * 0.5, r * 1.4, [shade(g, 0.25), g, shade(g, -0.25)])))
    # leaf sparkle texture
    for i in range(120):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0, 1) ** 0.5
        cx = x + math.cos(a) * 360 * s * d
        cy = y - 470 * s + math.sin(a) * 200 * s * d
        c.drawOval(ellipse(cx, cy, 9 * s, 5 * s), fill("#9fe0a8", alpha=0.35))
    return [(x + fx * s, y + fy * s) for fx, fy in FRUIT_SLOTS], (x, y - 690 * s)


def vine_arbor(c, x, y, s=1.0):
    """The Spirit Vine on its wooden arbor (Series 2). Returns (fruit slots, vine path points, beam y)."""
    beam = y - 500 * s
    lx, rx = x - 520 * s, x + 520 * s
    soft_shadow(c, x, y + 6, 640 * s, 26 * s, 0.22)
    wood = ["#7a5230", "#a87a4c", "#8a6038", "#5e3c20"]
    for px in (lx, rx):
        c.drawPath(rrect_path(px - 22 * s, beam - 10 * s, 44 * s, y - beam + 14 * s, 8 * s),
                   fill(shader=lin(px - 22 * s, 0, px + 22 * s, 0, wood, [0, 0.35, 0.7, 1])))
        c.drawPath(rrect_path(px - 22 * s, beam - 10 * s, 44 * s, y - beam + 14 * s, 8 * s), stroke("#3a2410", 3, 0.7))
        c.drawPath(rrect_path(px - 34 * s, y - 16 * s, 68 * s, 22 * s, 6 * s), fill("#6a4a2a"))
    for k in range(7):          # rafters
        rxk = lx - 60 * s + k * (rx - lx + 120 * s) / 6
        c.drawPath(rrect_path(rxk - 10 * s, beam - 52 * s, 20 * s, 60 * s, 5 * s), fill("#8a6038"))
    c.drawPath(rrect_path(lx - 90 * s, beam - 24 * s, rx - lx + 180 * s, 36 * s, 10 * s),
               fill(shader=lin(0, beam - 24 * s, 0, beam + 12 * s, ["#b0824e", "#7a5230"])))
    c.drawPath(rrect_path(lx - 90 * s, beam - 24 * s, rx - lx + 180 * s, 36 * s, 10 * s), stroke("#3a2410", 3, 0.7))
    # the vine: a gnarled trunk up the left post, then along the beam
    trunk = [(lx + 40 * s, y + 4), (lx + 10 * s, y - 120 * s), (lx + 46 * s, y - 250 * s), (lx + 6 * s, y - 380 * s),
             (lx + 40 * s, beam + 6 * s)]
    along = [(lx + 40 * s, beam + 6 * s), (x - 260 * s, beam + 30 * s), (x, beam + 10 * s), (x + 260 * s, beam + 34 * s),
             (rx - 10 * s, beam + 8 * s), (rx + 60 * s, beam + 40 * s)]
    c.drawPath(smooth_open(trunk), stroke("#4a2e18", 30 * s))
    c.drawPath(smooth_open(trunk), stroke("#6e4a2c", 18 * s))
    c.drawPath(smooth_open(along), stroke("#4a2e18", 16 * s))
    c.drawPath(smooth_open(along), stroke("#6e4a2c", 9 * s))
    rnd = random.Random(21)
    greens = ["#3f8f5a", "#4ea36a", "#62b878", "#3a8050", "#57ad70"]
    for i in range(70):           # leaves along the beam and down the post
        if i < 54:
            u = rnd.uniform(0, 1)
            cx_ = lx - 60 * s + u * (rx - lx + 140 * s)
            cy_ = beam + rnd.uniform(-46, 46) * s
        else:
            cx_ = lx + rnd.uniform(-30, 70) * s
            cy_ = rnd.uniform(beam, y - 140 * s)
        r = rnd.uniform(26, 44) * s
        g = greens[i % len(greens)]
        c.drawPath(smooth_closed([(cx_, cy_ - r), (cx_ + r, cy_ - r * 0.2), (cx_ + r * 0.5, cy_ + r * 0.8),
                                  (cx_ - r * 0.5, cy_ + r * 0.8), (cx_ - r, cy_ - r * 0.2)], 0.4),
                   fill(shader=rad(cx_ - r * 0.3, cy_ - r * 0.4, r * 1.5, [shade(g, 0.25), g, shade(g, -0.25)])))
        c.drawLine(cx_, cy_ - r * 0.6, cx_, cy_ + r * 0.6, stroke(shade(g, -0.35), 2, 0.5))
    for k in range(12):           # curly tendrils
        tx = lx + k * (rx - lx) / 11
        c.drawPath(smooth_open([(tx, beam + 30 * s), (tx + 14 * s, beam + 60 * s), (tx - 6 * s, beam + 80 * s),
                                (tx + 8 * s, beam + 92 * s)]), stroke("#4f9a3c", 3 * s, 0.8))
    slots = []
    for i in range(9):
        fx = x - 440 * s + i * 110 * s
        fy = beam + (78 if i % 2 == 0 else 120) * s + 14 * math.sin(i * 1.3) * s
        c.drawLine(fx, beam + 20 * s, fx, fy - 28 * s, stroke("#4a2e18", 4 * s))
        slots.append((fx, fy))
    return slots, along, beam


# ------------------------------------------------------------------ settings
def build(setting, time="day", weather="clear", bridge="whole"):
    if not V4:
        return _build(setting, time, weather, bridge)
    if STORYBOOK:
        # V4: the storybook print look (engine/folk_sets.py, docs/SEASONS_PLAN.md §3)
        import folk_sets
        return folk_sets.build(setting, time, weather, bridge)
    # the earlier V4 'natural hills' look: every colour goes through the natural palette
    global _TIME, _WEATHER
    _TIME, _WEATHER = time, weather
    prev = art.set_pre(natural)
    try:
        return _build(setting, time, weather, bridge)
    finally:
        art.set_pre(prev)


def _build(setting, time="day", weather="clear", bridge="whole"):
    layers = {}
    surfs = {}
    for name in ("sky", "far", "near", "fg"):
        surfs[name] = new_layer()
    sky_s, sky = surfs["sky"]
    far_s, far = surfs["far"]
    near_s, near = surfs["near"]
    fg_s, fg = surfs["fg"]
    sc = Scene(key=(setting, time, weather, bridge), layers={}, grade=time_grade(time), weather=weather, time=time, setting=setting)
    wg = (WEATHER_GRADE_V4 if V4 else WEATHER_GRADE)[weather]
    sc.grade = tuple(a * b for a, b in zip(time_grade(time), wg))
    sc.stars = time == "night" and weather == "clear"
    interior = setting in ("bakery", "cottage")
    sc.interior = interior

    if not interior:
        sky_layer(sky, time, weather)
        ccol = {"dawn": ("#ffe9f0", "#e9b9c8"), "day": ("#ffffff", "#d7e3f3"), "sunset": ("#ffd1b0", "#d98a8a"), "night": ("#55628f", "#3a4670")}[time]
        if weather in ("cloudy", "rain", "storm"):
            ccol = ("#b9c2d0", "#7d8798") if weather != "storm" else ("#6f7890", "#454c60")
        if V4:
            ccol = CLOUD_V4[weather if weather in CLOUD_V4 else time]
        n = 5 if weather == "clear" else 9
        # V4: a stable seed (hash() of a str changes between runs), so renders are reproducible
        rnd = random.Random((zlib.crc32(f"{setting}/{time}".encode()) if V4 else hash((setting, time))) % 1000)
        for i in range(n):
            sc.clouds.append((cloud_image(i + 3, rnd.uniform(0.6, 1.3), *ccol, alpha=0.9 if time != "night" else 0.6),
                              rnd.uniform(-200, 1900), rnd.uniform(40, 360), rnd.uniform(4, 12)))

    gy = GROUND_Y
    if setting == "meadow":
        far_valley(far, time, seed=4)
        hills(near, 760, "#7cc35f", amp=70, seed=7)
        barn(near, 1560, 760, 0.75)
        fence(near, -120, 1100, 800, 0.8)
        tree_round(near, 180, 790, 1.15, seed=2)
        tree_round(near, 1830, 800, 1.3, seed=5, fruit="#e53935")
        bush(near, 760, 805, 0.9, seed=3, flowers="#ff8fb1")
        ground(near, gy - 40, "#93d46e", "#5fae4a")
        path = skia.Path(); path.moveTo(820, gy - 46); path.cubicTo(900, gy, 700, H, 560, H + PAD_Y); path.lineTo(1100, H + PAD_Y); path.cubicTo(1000, H, 1010, gy, 900, gy - 48); path.close()
        near.drawPath(path, fill(shader=lin(0, gy - 50, 0, H, ["#e8d3a3", "#d7b97f"])))
        meadow_flowers(near, -200, 2100, gy - 30, H + 60, 90, seed=8)
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 40, seed=9, s=1.6)
        meadow_flowers(fg, -200, 2100, H, H + 120, 14, seed=10, s=1.8)
    elif setting == "vine_arbor":
        far_valley(far, time, seed=16)
        hl = skia.Path(); hl.moveTo(-PAD_X, 880); hl.cubicTo(400, 740, 1500, 740, W + PAD_X, 880); hl.lineTo(W + PAD_X, H + PAD_Y); hl.lineTo(-PAD_X, H + PAD_Y); hl.close()
        near.drawPath(hl, fill(shader=lin(0, 750, 0, H, ["#a2da78", "#62b04a"])))
        sc.fruits, sc.vine, sc.beam_y = vine_arbor(near, 960, 812, 1.0)
        sc.blossom = None
        for i in range(12):
            a = i / 11
            near.drawCircle(260 + a * 1400, 850 + 30 * (2 * a - 1) ** 2, 7, fill("#d9c49a"))
        meadow_flowers(near, -100, 2000, 820, H + 40, 70, seed=17)
        grass_tufts(fg, -200, 2100, H - 20, H + 100, 36, seed=18, s=1.6)
    elif setting == "virtue_tree":
        far_valley(far, time, seed=12)
        hl = skia.Path(); hl.moveTo(-PAD_X, 900); hl.cubicTo(300, 720, 1600, 720, W + PAD_X, 900); hl.lineTo(W + PAD_X, H + PAD_Y); hl.lineTo(-PAD_X, H + PAD_Y); hl.close()
        near.drawPath(hl, fill(shader=lin(0, 740, 0, H, ["#9ad672", "#62b04a"])))
        sc.fruits, sc.blossom = virtue_tree(near, 960, 812, 1.0)
        for i in range(14):
            a = i / 13
            x = 200 + a * 1520
            near.drawCircle(x, 846 + 40 * (2 * a - 1) ** 2, 7, fill("#d9c49a"))
        meadow_flowers(near, -100, 2000, 820, H + 40, 70, seed=13)
        grass_tufts(fg, -200, 2100, H - 20, H + 100, 36, seed=14, s=1.6)
    elif setting == "garden":
        far_valley(far, time, seed=20)
        hills(near, 740, "#86c768", amp=50, seed=21)
        barn(near, 260, 740, 0.6)
        # shed + scarecrow
        near.drawRect(skia.Rect.MakeLTRB(1540, 640, 1760, 790), fill("#9a6b45"))
        near.drawPath(poly([(1520, 645), (1650, 570), (1780, 645)]), fill("#6d4c34"))
        near.drawRect(skia.Rect.MakeLTRB(1620, 700, 1680, 790), fill("#5a3c22"))
        sx = 1300
        near.save(); near.translate(1852, 790); near.scale(0.74, 0.74); near.translate(-sx, -800)   # tucked beside the shed
        near.drawLine(sx, 800, sx, 600, stroke("#7a5230", 10)); near.drawLine(sx - 70, 660, sx + 70, 660, stroke("#7a5230", 9))
        near.drawPath(rrect_path(sx - 46, 640, 92, 90, 18), fill("#4f7fbf"))
        near.drawCircle(sx, 610, 34, fill("#f3d9a4")); near.drawPath(poly([(sx - 60, 590), (sx + 60, 590), (sx, 540)]), fill("#c9a44a"))
        near.drawCircle(sx - 11, 606, 4, fill("#3a2a20")); near.drawCircle(sx + 11, 606, 4, fill("#3a2a20"))
        near.drawPath(smooth_open([(sx - 12, 620), (sx, 628), (sx + 12, 620)]), stroke("#3a2a20", 3))
        near.restore()
        ground(near, gy - 60, "#a07a52", "#7d5a3a")
        for r in range(5):
            yy = gy - 40 + r * 48
            near.drawPath(rrect_path(-200, yy, W + 400, 26, 13), fill("#6e4c30", alpha=0.85))
            rnd = random.Random(r)
            for k in range(22):
                x = -100 + k * 100 + rnd.uniform(-20, 20)
                for j in range(3):
                    near.drawOval(ellipse(x + (j - 1) * 9, yy - 6 - j % 2 * 4, 9, 5), fill("#5cbf4a"))
        for x in (40, 1880):
            for j in range(3):
                flower(near, x + j * 40 - 40, gy - 20, 1.7, ("#ff8fb8", "#ffffff", "#b98cff")[j], center="#ffe066")
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 30, seed=22, s=1.6)
    elif setting == "river":
        far_valley(far, time, seed=30)
        hills(near, 690, "#86c768", amp=40, seed=31)
        for i in range(7):
            tree_round(near, 100 + i * 290, 680, 0.6 + 0.1 * (i % 3), seed=30 + i)
        near.drawRect(skia.Rect.MakeLTRB(-PAD_X, 680, W + PAD_X, 790), fill(shader=lin(0, 680, 0, 790, ["#5fb8e6", "#3d8fc4", "#2f7ab0"])))
        near.drawRect(skia.Rect.MakeLTRB(-PAD_X, 672, W + PAD_X, 690), fill("#7cc35f"))
        sc.water = (-100, 690, W + 100, 785)
        for i in range(30):
            rnd = random.Random(i)
            x = rnd.uniform(-100, 2000)
            near.drawOval(ellipse(x, rnd.uniform(700, 780), rnd.uniform(20, 60), 3), fill("#ffffff", alpha=0.25))
        for i, (stx, sty) in enumerate(((1130, 768), (1190, 742), (1252, 770), (1312, 744), (1372, 768))):   # stepping stones
            near.drawOval(ellipse(stx, sty + 6, 30, 9), fill("#2a6f9e", alpha=0.6))
            near.drawOval(ellipse(stx, sty, 28, 11), fill(shader=lin(0, sty - 11, 0, sty + 11, ["#c9ced8", "#8d95a6"])))
            near.drawOval(ellipse(stx - 6, sty - 4, 12, 3), fill("#ffffff", alpha=0.35))
        draw_bridge(near, bridge)
        bank = skia.Path(); bank.moveTo(-PAD_X, 790); bank.cubicTo(500, 776, 1400, 800, W + PAD_X, 782); bank.lineTo(W + PAD_X, H + PAD_Y); bank.lineTo(-PAD_X, H + PAD_Y); bank.close()
        near.drawPath(bank, fill(shader=lin(0, 780, 0, H, ["#93d46e", "#5fae4a"])))
        for x in (-40, 120, 1700, 1850):
            for j in range(6):
                near.drawLine(x + j * 9, 800, x + j * 12 - 20, 690 + j * 6, stroke("#5c8f3a", 5))
                near.drawOval(ellipse(x + j * 12 - 20, 700 + j * 6, 6, 16), fill("#7a5230"))
        meadow_flowers(near, -100, 2000, 820, H + 40, 40, seed=33)
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 40, seed=34, s=1.7)
    elif setting == "pond":
        far_valley(far, time, seed=40)
        hills(near, 700, "#86c768", amp=50, seed=41)
        for i in range(5):
            tree_round(near, -60 + i * 520, 700, 0.8, seed=40 + i)
        ground(near, 720, "#93d46e", "#6db955")
        pond = oval_path(1000, 770, 640, 92)
        near.drawPath(pond, fill(shader=lin(0, 680, 0, 860, ["#7fcff2", "#3d8fc4", "#2a6f9e"])))
        near.drawPath(pond, stroke("#5c8f3a", 6, 0.6))
        sc.water = (420, 690, 1580, 850)
        rnd = random.Random(42)
        for i in range(9):
            x, y = rnd.uniform(480, 1520), rnd.uniform(735, 830)
            lp = skia.Path(); lp.addArc(ellipse(x, y, 34, 12), 20, 320); lp.lineTo(x, y); lp.close()
            near.drawPath(lp, fill("#4caf50"))
            if i % 3 == 0:
                flower(near, x + 6, y + 8, 1.3, "#ffb3d1", stem=False)
        near.drawRect(skia.Rect.MakeLTRB(240, 770, 540, 794), fill("#9a6b45"))
        for px in (260, 360, 460):
            near.drawRect(skia.Rect.MakeLTRB(px, 794, px + 14, 840), fill("#6d4c34"))
        for x in (300, 1650, 1720):
            for j in range(5):
                near.drawLine(x + j * 10, 830, x + j * 13 - 20, 700 + j * 8, stroke("#5c8f3a", 5))
                near.drawOval(ellipse(x + j * 13 - 20, 708 + j * 8, 6, 16), fill("#7a5230"))
        front = skia.Path(); front.moveTo(-PAD_X, 860); front.cubicTo(600, 846, 1400, 866, W + PAD_X, 852); front.lineTo(W + PAD_X, H + PAD_Y); front.lineTo(-PAD_X, H + PAD_Y); front.close()
        near.drawPath(front, fill(shader=lin(0, 850, 0, H, ["#93d46e", "#5fae4a"])))
        meadow_flowers(near, -100, 2000, 880, H + 40, 40, seed=43)
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 40, seed=44, s=1.6)
    elif setting == "forest":
        mountains(far, 600, [("#6c8fa8", 1.0)], seed=50, height=200, snow=False)
        rnd = random.Random(51)
        for i in range(16):
            tree_pine(far, rnd.uniform(-200, 2100), rnd.uniform(640, 700), rnd.uniform(0.9, 1.3), col="#3f7a5f")
        for i in range(9):
            x = -100 + i * 260 + rnd.uniform(-40, 40)
            w = rnd.uniform(36, 60)
            near.drawRect(skia.Rect.MakeLTRB(x - w / 2, -PAD_Y, x + w / 2, 860), fill(shader=lin(x - w / 2, 0, x + w / 2, 0, ["#5a3c22", "#7a5434", "#4a2e18"])))
        for i in range(24):
            x, y = rnd.uniform(-200, 2100), rnd.uniform(-120, 260)
            r = rnd.uniform(110, 170)
            g = rnd.choice(["#2f6b4a", "#3a7f57", "#285c40"])
            near.drawCircle(x, y, r, fill(shader=rad(x - r * 0.3, y - r * 0.4, r * 1.3, [shade(g, 0.2), g, shade(g, -0.2)])))
        ground(near, gy - 40, "#6fae55", "#4b8a3c")
        path = skia.Path(); path.moveTo(-PAD_X, gy - 10); path.cubicTo(600, gy - 40, 1300, gy + 10, W + PAD_X, gy - 20); path.lineTo(W + PAD_X, gy + 60); path.cubicTo(1300, gy + 90, 600, gy + 40, -PAD_X, gy + 70); path.close()
        near.drawPath(path, fill("#c8ad7f", alpha=0.85))
        for i in range(10):
            x, y = rnd.uniform(-100, 2000), rnd.uniform(gy - 20, gy + 100)
            near.drawRect(skia.Rect.MakeLTRB(x - 5, y - 18, x + 5, y), fill("#f3e6c8"))
            near.drawPath(oval_path(x, y - 20, 18, 11), fill(rnd.choice(["#e53935", "#ff8a65"])))
            near.drawCircle(x - 6, y - 23, 3, fill("#ffffff"))
        for i in range(10):
            bush(near, rnd.uniform(-100, 2000), gy - 30, 1.0, col="#3f8a4a", seed=60 + i)
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 50, col="#3f7a35", seed=61, s=1.8)
    elif setting == "orchard":
        far_valley(far, time, seed=70)
        hills(near, 730, "#86c768", amp=40, seed=71)
        for i in range(8):
            tree_round(near, -100 + i * 280, 760 - (i % 2) * 20, 0.75, seed=70 + i, fruit="#e53935")
        ground(near, gy - 50, "#9ad672", "#62b04a")
        meadow_flowers(near, -100, 2000, gy - 30, H + 40, 70, seed=73)
        for i in range(12):
            rnd = random.Random(i + 80)
            x, y = rnd.uniform(-100, 2000), rnd.uniform(gy, H + 60)
            near.drawCircle(x, y, 11, fill("#d7263d"))
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 40, seed=74, s=1.6)
    elif setting == "hilltop":
        mountains(far, 640, [("#8fa6d8", 1.0), ("#a6bde3", 0.6)], seed=90, height=300)
        hills(far, 760, "#a8d58f", amp=40, seed=91, highlight=False)
        hl = skia.Path(); hl.moveTo(-PAD_X, 880); hl.cubicTo(200, 760, 1700, 760, W + PAD_X, 860); hl.lineTo(W + PAD_X, H + PAD_Y); hl.lineTo(-PAD_X, H + PAD_Y); hl.close()
        near.drawPath(hl, fill(shader=lin(0, 760, 0, H, ["#9ad672", "#62b04a"])))
        bell_tower(near, 250, 810)
        sc.clock = (250, 470)
        meadow_flowers(near, -100, 2000, 820, H + 40, 60, seed=92)
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 40, seed=93, s=1.6)
    elif setting == "fair":
        far_valley(far, time, seed=100)
        hills(near, 720, "#86c768", amp=40, seed=101)
        ground(near, 740, "#93d46e", "#6db955")
        cols = [("#e53935", "#ffffff"), ("#1e88e5", "#ffffff"), ("#fdd835", "#ffffff"), ("#8e24aa", "#ffffff"), ("#43a047", "#ffffff")]
        for i in range(5):
            x = 120 + i * 420
            stall(near, x, 800, cols[i % 5])
        # stage at right
        near.drawRect(skia.Rect.MakeLTRB(1640, 760, 2100, 800), fill("#8a5a3c"))
        bunting(near, -200, 140, 2100, 220, seed=102)
        bunting(near, -200, 260, 2100, 330, seed=103)
        sc.lights = [(x, 236 + 20 * math.sin(x / 200), 46, "#ffd27a", True) for x in range(-100, 2100, 180)]
        for (x, y, r, col_, f) in sc.lights:
            near.drawCircle(x, y, 13, fill("#ffe9a8"))
            near.drawCircle(x, y, 13, stroke("#c98a1e", 2))
        ground(near, gy - 20, "#9ad672", "#62b04a")
        near.drawPath(rrect_path(760, 700, 420, 30, 8), fill("#f7f1e3"))
        near.drawRect(skia.Rect.MakeLTRB(760, 714, 1180, 800), fill("#e57373"))
        for k in range(8):
            near.drawRect(skia.Rect.MakeLTRB(760 + k * 52.5, 714, 786 + k * 52.5, 800), fill("#ffffff", alpha=0.85))
        sc.table_y = 702
        sc.shelf_y = 560
        sc.surfaces = [("table", 760, 1180, 702)] + [("table", 120 + i * 420 - 160, 120 + i * 420 + 160, 730) for i in range(5)]
        meadow_flowers(near, -100, 2000, gy, H + 40, 40, seed=104)
        grass_tufts(fg, -200, 2100, H - 30, H + 100, 36, seed=105, s=1.6)
    elif setting == "bakery":
        interior_bakery(sky, far, near, fg, time, weather, sc)
    elif setting == "cottage":
        interior_cottage(sky, far, near, fg, time, weather, sc)

    if time == "night" and not interior:
        for (x, y) in []:
            pass
    if V4 and not interior:
        far_light(far, time)
    for name in ("sky", "far", "near", "fg"):
        layers[name] = surfs[name][0].makeImageSnapshot()
    sc.layers = layers
    if interior and time == "night":
        sc.grade = INTERIOR_NIGHT_V4 if V4 else INTERIOR_NIGHT
    elif interior:
        sc.grade = (1.0, 0.98, 0.95) if time != "sunset" else (1.0, 0.9, 0.82)
    return sc


def stall(c, x, y, cols):
    a, b = cols
    c.drawRect(skia.Rect.MakeLTRB(x - 150, y - 150, x + 150, y), fill("#f3e2c0"))
    c.drawRect(skia.Rect.MakeLTRB(x - 160, y - 70, x + 160, y - 40), fill("#8a5a3c"))
    for k in range(6):
        col = a if k % 2 == 0 else b
        p = poly([(x - 170 + k * 56.7, y - 230), (x - 170 + (k + 1) * 56.7, y - 230), (x - 170 + (k + 1) * 56.7, y - 170), (x - 170 + k * 56.7, y - 170)])
        c.drawPath(p, fill(col))
        c.drawCircle(x - 170 + (k + 0.5) * 56.7, y - 170, 28.3, fill(col))
    c.drawLine(x - 150, y - 170, x - 150, y, stroke("#6d4c34", 8))
    c.drawLine(x + 150, y - 170, x + 150, y, stroke("#6d4c34", 8))
    rnd = random.Random(x)
    for k in range(6):
        c.drawCircle(x - 110 + k * 44, y - 84, 14, fill(rnd.choice(["#e53935", "#ffd23f", "#ff9a2e", "#7b3fa0", "#5cbf4a"])))


def bunting(c, x0, y0, x1, y1, seed=0):
    rnd = random.Random(seed)
    p = skia.Path(); p.moveTo(x0, y0); p.quadTo((x0 + x1) / 2, y1 + 60, x1, y0)
    c.drawPath(p, stroke("#6d4c34", 3))
    n = 28
    for i in range(n):
        t = (i + 0.5) / n
        x = x0 + (x1 - x0) * t
        yy = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y1 + 60) + t ** 2 * y0
        col = ["#e53935", "#fdd835", "#1e88e5", "#43a047", "#ff7043", "#ab47bc"][i % 6]
        c.drawPath(poly([(x - 22, yy), (x + 22, yy), (x, yy + 44)]), fill(col))


def bell_tower(c, x, y, s=1.0):
    w = 170 * s
    c.drawPath(poly([(x - w / 2, y), (x - w / 2 + 14, y - 420 * s), (x + w / 2 - 14, y - 420 * s), (x + w / 2, y)]),
               fill(shader=lin(x - w / 2, 0, x + w / 2, 0, ["#cfc3b0", "#e6dccb", "#b6a994"])))
    rnd = random.Random(1)
    for i in range(40):
        bx, by = x + rnd.uniform(-70, 70) * s, y - rnd.uniform(0, 400) * s
        c.drawRect(skia.Rect.MakeXYWH(bx, by, 26 * s, 12 * s), stroke("#a89a84", 2, 0.5))
    c.drawPath(poly([(x - w / 2 - 20, y - 420 * s), (x, y - 560 * s), (x + w / 2 + 20, y - 420 * s)]), fill("#5b6fa8"))
    c.drawPath(rrect_path(x - 40 * s, y - 520 * s + 60 * s, 80 * s, 70 * s, 30 * s), fill("#3a2a20"))
    c.drawPath(poly([(x - 22 * s, y - 420 * s), (x - 14 * s, y - 452 * s), (x + 14 * s, y - 452 * s), (x + 22 * s, y - 420 * s)]), fill("#e0a81e"))
    c.drawCircle(x, y - 340 * s, 62 * s, fill("#fffaf0"))
    c.drawCircle(x, y - 340 * s, 62 * s, stroke("#6d4c34", 7 * s))
    for k in range(12):
        a = k * math.pi / 6
        c.drawLine(x + math.cos(a) * 50 * s, y - 340 * s + math.sin(a) * 50 * s, x + math.cos(a) * 57 * s, y - 340 * s + math.sin(a) * 57 * s, stroke("#3a2a20", 4 * s))
    c.drawPath(rrect_path(x - 30 * s, y - 110 * s, 60 * s, 110 * s, 28 * s), fill("#6d4c34"))


def draw_bridge(c, state):
    # bridge recedes from the front bank (bottom) to the far bank (top) across the brook
    nx0, nx1, ny = 840, 1080, 800
    fx0, fx1, fy = 905, 1015, 670
    wood = {"whole": "#a08060", "broken": "#8a6a4a", "wobbly": "#b88a5a", "new": "#e0b070", "none": "#8a6a4a"}[state]
    n = 12
    for i in range(n):
        t0, t1 = i / n, (i + 0.85) / n
        if state in ("broken", "none") and 3 <= i <= 9:
            continue
        if state == "wobbly" and i >= 6:
            off = (i % 3 - 1) * 10
        else:
            off = 0
        y0 = ny + (fy - ny) * t0
        y1 = ny + (fy - ny) * t1
        xa0 = nx0 + (fx0 - nx0) * t0 + off
        xb0 = nx1 + (fx1 - nx1) * t0 + off
        xa1 = nx0 + (fx0 - nx0) * t1 - off
        xb1 = nx1 + (fx1 - nx1) * t1 - off
        p = poly([(xa0, y0), (xb0, y0 + (off * 0.6)), (xb1, y1), (xa1, y1)])
        c.drawPath(p, fill(shade(wood, 0.08 * ((i % 2) * 2 - 1))))
        c.drawPath(p, stroke("#5a3c22", 2, 0.7))
    # posts and rails
    for side in (0, 1):
        for i in range(0, n + 1, 3):
            t = i / n
            if state in ("broken", "none") and 3 < i < 10:
                continue
            x = (nx0 if side == 0 else nx1) + ((fx0 if side == 0 else fx1) - (nx0 if side == 0 else nx1)) * t
            y = ny + (fy - ny) * t
            h = 70 * (1 - 0.5 * t)
            tilt = (12 if state == "wobbly" and i >= 6 else 0) * (1 if side else -1)
            c.drawLine(x, y, x + tilt, y - h, stroke(shade(wood, -0.15), 10 * (1 - 0.4 * t)))
        if state not in ("broken", "none"):
            xa, xb = (nx0, fx0) if side == 0 else (nx1, fx1)
            if state == "wobbly":
                p = skia.Path(); p.moveTo(xa, ny - 70); p.quadTo((xa + xb) / 2 + (20 if side else -20), (ny + fy) / 2 - 20, xb, fy - 35)
                c.drawPath(p, stroke("#c9a46a", 4))
            else:
                c.drawLine(xa, ny - 70, xb, fy - 35, stroke(shade(wood, -0.1), 8))
    if state == "broken":
        for (x, y, a) in ((760, 760, 20), (1180, 740, -30)):
            c.save(); c.translate(x, y); c.rotate(a)
            c.drawPath(rrect_path(-50, -8, 100, 16, 4), fill(wood))
            c.restore()


def interior_bakery(sky, far, near, fg, time, weather, sc):
    # back wall
    sky.drawRect(skia.Rect.MakeLTRB(-PAD_X, -PAD_Y, W + PAD_X, H + PAD_Y), fill(shader=lin(0, 0, 0, 900, ["#f6e2bd", "#efd3a4"])))
    for i in range(-3, 30):
        x = i * 90
        sky.drawLine(x, -PAD_Y, x, 640, stroke("#e2c08a", 3, 0.5))
    sky.drawRect(skia.Rect.MakeLTRB(-PAD_X, 640, W + PAD_X, 900), fill(shader=lin(0, 640, 0, 900, ["#b98a5a", "#9a6b45"])))
    sky.drawLine(-PAD_X, 640, W + PAD_X, 640, stroke("#7a5230", 10))
    # round window with sky
    wx, wy, wr = 1240, 330, 130
    win = oval_path(wx, wy, wr, wr)
    sky.save(); sky.clipPath(win, doAntiAlias=True)
    cols = sky_cols(time)
    sky.drawRect(skia.Rect.MakeLTRB(wx - wr, wy - wr, wx + wr, wy + wr), fill(shader=lin(0, wy - wr, 0, wy + wr, cols[:2] + cols[2:])))
    sky.drawPath(smooth_closed([(wx - wr, wy + 60), (wx - 40, wy + 20), (wx + 60, wy + 40), (wx + wr, wy + 30), (wx + wr, wy + wr), (wx - wr, wy + wr)]), fill("#86c768"))
    if time == "night":
        for i in range(20):
            rnd = random.Random(i)
            sky.drawCircle(wx + rnd.uniform(-wr, wr), wy + rnd.uniform(-wr, 0), 1.6, fill("#ffffff"))
    sky.restore()
    sky.drawPath(win, stroke("#7a5230", 16))
    sky.drawLine(wx - wr, wy, wx + wr, wy, stroke("#7a5230", 8)); sky.drawLine(wx, wy - wr, wx, wy + wr, stroke("#7a5230", 8))
    # sign: a header board on top of the shelf unit, on the shelves' own layer so nothing
    # slides across it. y 252-326 keeps it whole in every wide shot (z <= 1.3) and clear of
    # every head; the left lamp (shade bottom y=240) hangs just above it like a sign light.
    near.drawPath(rrect_path(404, 258, 520, 74, 16), fill("#3a2412", alpha=0.18))
    near.drawPath(rrect_path(400, 252, 520, 74, 16), fill("#7a5230"))
    near.drawPath(rrect_path(408, 260, 504, 58, 11), stroke("#a8774c", 3, 0.7))
    draw_text(near, "Milk & Honey Bakery", 660, 304, font("hand", 46), "#ffe9b0", align="center")
    # shelves left (boards at 480/640/760)
    near.drawRect(skia.Rect.MakeLTRB(400, 330, 920, 880), fill("#a8774c", alpha=0.35))
    for by in (480, 640, 770):
        near.drawPath(rrect_path(390, by, 540, 18, 4), fill(shader=lin(0, by, 0, by + 18, ["#b98a5a", "#7a5230"])))
    near.drawRect(skia.Rect.MakeLTRB(392, 330, 410, 880), fill("#7a5230"))
    near.drawRect(skia.Rect.MakeLTRB(910, 330, 928, 880), fill("#7a5230"))
    rnd = random.Random(7)
    for by in (480, 640, 770):
        x = 430
        while x < 880:
            if by == 480 and 640 < x < 740:
                x += 110
                continue
            h = rnd.uniform(40, 70)
            w = rnd.uniform(30, 46)
            col = rnd.choice(["#ffcf4a", "#ff8a65", "#ba68c8", "#81c784", "#4fc3f7", "#f06292"])
            near.drawPath(rrect_path(x, by - h, w, h, 8), fill(col, alpha=0.85))
            near.drawRect(skia.Rect.MakeLTRB(x - 2, by - h - 8, x + w + 2, by - h + 2), fill("#e6d3b0"))
            near.drawPath(rrect_path(x + 4, by - h * 0.6, w - 8, h * 0.3, 4), fill("#ffffff", alpha=0.6))
            x += w + rnd.uniform(10, 22)
    sc.shelf_y = 480
    sc.surfaces += [("shelf", 410, 910, 480)]
    # oven at right
    ox = 1640
    oven = rrect_path(ox - 170, 430, 340, 450, 40)
    near.drawPath(oven, fill(shader=lin(ox - 170, 0, ox + 170, 0, ["#c0644a", "#d9795a", "#a8523c"])))
    near.save(); near.clipPath(oven, doAntiAlias=True)
    for i in range(13):
        for j in range(8):
            near.drawRect(skia.Rect.MakeXYWH(ox - 190 + j * 46 + (i % 2) * 23, 440 + i * 36, 44, 34), stroke("#8a3f2c", 2, 0.5))
    near.restore()
    near.drawPath(rrect_path(ox - 100, 640, 200, 140, 70), fill("#2a1a14"))
    sc.fire = (ox, 760, 1.0)
    sc.lights.append((ox, 720, 220, "#ffab40", True))
    # counter/table centre
    near.drawPath(rrect_path(780, 690, 520, 30, 10), fill(shader=lin(0, 690, 0, 720, ["#d9a86a", "#a8774c"])))
    near.drawRect(skia.Rect.MakeLTRB(800, 720, 1280, 880), fill(shader=lin(0, 720, 0, 880, ["#b98a5a", "#8a5a3c"])))
    for k in range(5):
        near.drawLine(820 + k * 110, 730, 820 + k * 110, 870, stroke("#7a5230", 3, 0.6))
    sc.table_y = 692
    sc.surfaces += [("table", 780, 1300, 692)]
    # flour sacks
    for (x, s) in ((180, 1.0), (280, 0.85)):
        near.drawPath(smooth_closed([(x - 60 * s, 880), (x - 70 * s, 800), (x - 40 * s, 740), (x + 40 * s, 740), (x + 70 * s, 800), (x + 60 * s, 880)]), fill("#efe6d2"))
        draw_text(near, "FLOUR", x, 830, font("baloo", 22 * s, 700), "#a8774c", align="center")
    # lamps
    for lx in (620, 1040):
        near.drawLine(lx, -PAD_Y, lx, 200, stroke("#5a3c22", 3))
        near.drawPath(poly([(lx - 40, 240), (lx - 20, 200), (lx + 20, 200), (lx + 40, 240)]), fill("#d9a441"))
        sc.lights.append((lx, 250, 160, "#ffd27a", False))
    # floor
    near.drawRect(skia.Rect.MakeLTRB(-PAD_X, 870, W + PAD_X, H + PAD_Y), fill(shader=lin(0, 870, 0, H, ["#c49461", "#9a6b45"])))
    for i in range(-4, 30):
        near.drawLine(i * 140, 870, i * 140 - 90, H + PAD_Y, stroke("#8a5a3c", 3, 0.5))
    fg.drawPath(smooth_closed([(-PAD_X, H + 40), (300, H - 10), (700, H + 30), (700, H + PAD_Y), (-PAD_X, H + PAD_Y)]), fill("#7a5230", alpha=0.0))


def interior_cottage(sky, far, near, fg, time, weather, sc):
    sky.drawRect(skia.Rect.MakeLTRB(-PAD_X, -PAD_Y, W + PAD_X, H + PAD_Y), fill(shader=lin(0, 0, 0, 900, ["#d9b48a", "#c49a6c"])))
    for i in range(-4, 30):
        sky.drawRect(skia.Rect.MakeXYWH(i * 120, -PAD_Y, 118, 900), fill(shade("#d9b48a", 0.04 * (i % 2)), alpha=0.6))
    for y in (60, 400):
        sky.drawRect(skia.Rect.MakeLTRB(-PAD_X, y, W + PAD_X, y + 36), fill("#7a5230"))
    # window
    wx, wy, ww, wh = 1180, 180, 320, 260
    win = rrect_path(wx, wy, ww, wh, 16)
    sky.save(); sky.clipPath(win, doAntiAlias=True)
    cols = sky_cols(time)
    if weather in ("rain", "storm"):
        cols = [mix(cc, "#2b3245", 0.65) for cc in cols]
    sky.drawRect(skia.Rect.MakeXYWH(wx, wy, ww, wh), fill(shader=lin(0, wy, 0, wy + wh, cols)))
    sky.drawPath(smooth_closed([(wx, wy + 190), (wx + 120, wy + 160), (wx + 240, wy + 180), (wx + ww, wy + 170), (wx + ww, wy + wh), (wx, wy + wh)]), fill("#3f6a4a" if time == "night" else "#86c768"))
    if time == "night" and weather == "clear":
        sky.drawCircle(wx + 240, wy + 70, 26, fill("#f3f0dc"))
        for i in range(20):
            rnd = random.Random(i)
            sky.drawCircle(wx + rnd.uniform(0, ww), wy + rnd.uniform(0, 150), 1.5, fill("#ffffff"))
    sky.restore()
    sky.drawPath(win, stroke("#6d4c34", 18))
    sky.drawLine(wx + ww / 2, wy, wx + ww / 2, wy + wh, stroke("#6d4c34", 10)); sky.drawLine(wx, wy + wh / 2, wx + ww, wy + wh / 2, stroke("#6d4c34", 10))
    for s_ in (-1, 1):
        cx = wx - 30 if s_ < 0 else wx + ww + 30
        sky.drawPath(smooth_closed([(cx - 40, wy - 30), (cx + 40, wy - 30), (cx + 30 * s_, wy + wh + 40), (cx - 30 * s_, wy + wh + 40)]), fill("#b5533c", alpha=0.9))
    # fireplace left
    fx = 330
    near.drawPath(rrect_path(fx - 200, 380, 400, 500, 18), fill(shader=lin(fx - 200, 0, fx + 200, 0, ["#a89a8a", "#c9bcaa", "#958878"])))
    rnd = random.Random(2)
    for i in range(14):
        for j in range(5):
            near.drawRect(skia.Rect.MakeXYWH(fx - 190 + j * 76 + (i % 2) * 38, 390 + i * 34, 72, 32), stroke("#7d7062", 2, 0.5))
    near.drawPath(rrect_path(fx - 230, 360, 460, 36, 8), fill("#6d4c34"))
    near.drawPath(rrect_path(fx - 120, 620, 240, 260, 110), fill("#2a1a14"))
    sc.fire = (fx, 860, 1.25)
    sc.lights.append((fx, 790, 360, "#ff9a40", True))
    # mantel items
    near.drawPath(rrect_path(fx - 160, 300, 60, 60, 10), fill("#e8d5a8"))
    near.drawCircle(fx + 120, 326, 30, fill("#c9a227"))
    # bookshelf right
    bx = 1640
    near.drawRect(skia.Rect.MakeLTRB(bx - 170, 460, bx + 170, 880), fill("#7a5230"))
    for by in (560, 660, 760):
        near.drawRect(skia.Rect.MakeLTRB(bx - 160, by, bx + 160, by + 12), fill("#5a3c22"))
        x = bx - 150
        while x < bx + 140:
            w = rnd.uniform(16, 30)
            h = rnd.uniform(60, 90)
            near.drawRect(skia.Rect.MakeLTRB(x, by - h, x + w, by), fill(rnd.choice(["#b5533c", "#3f7db8", "#5ea84a", "#d9a441", "#8a5aa0"])))
            x += w + 3
    sc.shelf_y = 560
    # armchair
    ax = 1220
    near.drawPath(rrect_path(ax - 130, 640, 260, 240, 60), fill(shader=lin(0, 640, 0, 880, ["#4f7d4a", "#3a5e37"])))
    near.drawPath(rrect_path(ax - 160, 720, 60, 160, 28), fill("#3f6a3a"))
    near.drawPath(rrect_path(ax + 100, 720, 60, 160, 28), fill("#3f6a3a"))
    # table
    near.drawPath(rrect_path(760, 700, 300, 26, 10), fill(shader=lin(0, 700, 0, 726, ["#b98a5a", "#7a5230"])))
    near.drawRect(skia.Rect.MakeLTRB(790, 726, 806, 880), fill("#6d4c34"))
    near.drawRect(skia.Rect.MakeLTRB(1014, 726, 1030, 880), fill("#6d4c34"))
    sc.table_y = 702
    sc.surfaces += [("table", 760, 1060, 702), ("shelf", 1490, 1790, 560)]
    # floor + rug
    near.drawRect(skia.Rect.MakeLTRB(-PAD_X, 870, W + PAD_X, H + PAD_Y), fill(shader=lin(0, 870, 0, H, ["#a8774c", "#7a5230"])))
    near.drawOval(ellipse(960, 960, 620, 80), fill("#b5533c", alpha=0.85))
    near.drawOval(ellipse(960, 960, 560, 62), stroke("#ffd27a", 6, 0.8))
    lamp_x = 1500
    near.drawLine(lamp_x, -PAD_Y, lamp_x, 150, stroke("#3a2a20", 3))
    sc.lights.append((lamp_x, 180, 150, "#ffd27a", False))
    near.drawCircle(lamp_x, 170, 24, fill("#ffe9a8"))
