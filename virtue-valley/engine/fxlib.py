"""Animated effects: particles, fire, water, virtue fruits, guilt stone, emotes, weather, lanterns."""
import math
import random

import skia

from art import (H, W, clamp, ease, ease_out, ease_out_back, ellipse, fill, glow, hexc, lin, mix, oval_path, poly,
                 rad, rrect_path, shade, smooth_closed, smooth_open, soft_shadow, stroke, draw_text, font)
from settings import GROUND_Y
from timeline import VIRTUE_COLORS
import series

INK = "#2b2233"


def star_path(x, y, r_out, r_in, n=5):
    pts = []
    for i in range(n * 2):
        a = math.pi * i / n - math.pi / 2
        rr = r_out if i % 2 == 0 else r_in
        pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    return poly(pts)


# ------------------------------------------------------------------ particles
class Particles:
    def __init__(self):
        self.items = []

    def _add(self, t, kind, x, y, vx, vy, life, col, size, g=0.0, rot=0.0, vr=0.0, drag=0.0):
        self.items.append([t, kind, x, y, vx, vy, life, col, size, g, rot, vr, drag])

    def puff(self, x, y, t, col="#ffffff"):
        r = random.Random(int(t * 1000) + int(x))
        for i in range(12):
            a = r.uniform(0, 2 * math.pi)
            sp = r.uniform(80, 220)
            self._add(t, "puff", x, y, math.cos(a) * sp, math.sin(a) * sp * 0.6 - 40, r.uniform(0.5, 0.8), col, r.uniform(16, 30), drag=2.5)

    def sparkle(self, x, y, t, col="#fff1a6", n=20):
        r = random.Random(int(t * 1000) + int(y))
        for i in range(n):
            a = r.uniform(0, 2 * math.pi)
            sp = r.uniform(120, 420)
            self._add(t, "spark", x, y, math.cos(a) * sp, math.sin(a) * sp - 120, r.uniform(0.8, 1.5),
                      r.choice([col, "#ffffff", "#ffe27a"]), r.uniform(9, 20), g=260, rot=r.uniform(0, 90), vr=r.uniform(-200, 200), drag=1.6)

    def hearts(self, x, y, t):
        r = random.Random(int(t * 1000))
        for i in range(9):
            self._add(t + i * 0.08, "heart", x + r.uniform(-90, 90), y + r.uniform(-20, 30), r.uniform(-40, 40), r.uniform(-170, -110),
                      r.uniform(1.4, 2.0), r.choice(["#ff5c8a", "#ff8fb1", "#ff3d6e"]), r.uniform(18, 30), rot=r.uniform(-15, 15))

    def confetti(self, t):
        r = random.Random(int(t * 1000) + 7)
        cols = ["#ff5c8a", "#ffd23f", "#4cd07d", "#3d8bff", "#9b6bff", "#ff8a2b", "#3ed6e0"]
        for i in range(170):
            x = r.uniform(-100, 2020)
            self._add(t + r.uniform(0, 0.4), "conf", x, r.uniform(-300, 380), r.uniform(-80, 80), r.uniform(160, 360), r.uniform(2.6, 4.2),
                      r.choice(cols), r.uniform(10, 18), g=40, rot=r.uniform(0, 360), vr=r.uniform(-400, 400))

    def crumble(self, x, y, size, t):
        r = random.Random(int(t * 1000) + 3)
        for i in range(int(16 * size)):
            a = r.uniform(-math.pi, 0)
            sp = r.uniform(120, 360)
            self._add(t, "rock", x + r.uniform(-40, 40) * size, y + r.uniform(-40, 20) * size, math.cos(a) * sp, math.sin(a) * sp,
                      r.uniform(0.6, 1.0), "#8d8a99", r.uniform(10, 22) * size ** 0.5, g=700, rot=r.uniform(0, 360), vr=r.uniform(-300, 300))
        self.sparkle(x, y - 30 * size, t + 0.25, "#fff1a6", 34)

    def petals(self, t):
        r = random.Random(int(t * 1000) + 11)
        for i in range(70):
            self._add(t + r.uniform(0, 1.5), "petal", r.uniform(500, 1500), r.uniform(150, 450), r.uniform(-60, 90), r.uniform(30, 110),
                      r.uniform(3.5, 5.5), r.choice(["#ffd1e3", "#ffffff", "#ffb3cf"]), r.uniform(10, 16), g=6, rot=r.uniform(0, 360), vr=r.uniform(-160, 160))

    def leaves(self, t):
        r = random.Random(int(t * 1000) + 13)
        for i in range(46):
            self._add(t + r.uniform(0, 2.0), "leaf", r.uniform(-100, 2000), r.uniform(-120, 200), r.uniform(20, 120), r.uniform(60, 140),
                      r.uniform(5, 7), r.choice(["#f0a030", "#e0602a", "#ffd23f", "#c8452a"]), r.uniform(14, 22), g=4, rot=r.uniform(0, 360), vr=r.uniform(-200, 200))

    def splash(self, x, y, t):
        r = random.Random(int(t * 1000) + 17)
        for i in range(34):
            a = r.uniform(-math.pi * 0.95, -math.pi * 0.05)
            sp = r.uniform(250, 620)
            self._add(t, "drop", x + r.uniform(-30, 30), y, math.cos(a) * sp * 0.7, math.sin(a) * sp, r.uniform(0.6, 1.1), "#bfe8ff", r.uniform(7, 14), g=1200)

    def draw(self, c, t):
        keep = []
        for it in self.items:
            t0, kind, x, y, vx, vy, life, col, size, g, rot, vr, drag = it
            u = (t - t0)
            if u < 0:
                keep.append(it)
                continue
            if u > life:
                continue
            keep.append(it)
            if drag:
                k = (1 - math.exp(-drag * u)) / drag
                px, py = x + vx * k, y + vy * k + 0.5 * g * u * u
            else:
                px, py = x + vx * u, y + vy * u + 0.5 * g * u * u
            a = 1 - (u / life) ** 2
            ang = rot + vr * u
            if kind == "puff":
                s = size * (1 + 1.4 * u / life)
                c.drawCircle(px, py, s, fill(col, alpha=0.55 * a))
            elif kind == "spark":
                c.save(); c.translate(px, py); c.rotate(ang)
                c.drawPath(star_path(0, 0, size, size * 0.42, 4), fill(col, alpha=a))
                c.restore()
                glow(c, px, py, size * 2.2, col, 0.35 * a)
            elif kind == "heart":
                c.save(); c.translate(px + 14 * math.sin(u * 4), py); c.rotate(ang)
                heart(c, 0, 0, size, col, a)
                c.restore()
            elif kind == "conf":
                c.save(); c.translate(px + 30 * math.sin(u * 3 + x), py); c.rotate(ang)
                c.scale(1, abs(math.cos(u * 6 + x)) + 0.15)
                c.drawRect(skia.Rect.MakeXYWH(-size / 2, -size / 3, size, size * 0.66), fill(col, alpha=min(1, a * 1.5)))
                c.restore()
            elif kind == "rock":
                c.save(); c.translate(px, py); c.rotate(ang)
                c.drawPath(poly([(-size, -size * 0.4), (-size * 0.3, -size), (size * 0.8, -size * 0.6), (size, size * 0.3), (0, size * 0.8), (-size * 0.8, size * 0.5)]), fill(col, alpha=a))
                c.restore()
            elif kind in ("petal", "leaf"):
                c.save(); c.translate(px + 40 * math.sin(u * 1.7 + x), py); c.rotate(ang)
                c.scale(1, 0.55 + 0.45 * math.sin(u * 5 + y))
                c.drawPath(smooth_closed([(0, -size), (size * 0.55, 0), (0, size), (-size * 0.55, 0)]), fill(col, alpha=min(1, a * 1.6)))
                c.restore()
            elif kind == "drop":
                c.drawOval(ellipse(px, py, size * 0.6, size), fill(col, alpha=a))
        self.items = keep


def heart(c, x, y, s, col, a=1.0):
    p = skia.Path()
    p.moveTo(x, y + s * 0.9)
    p.cubicTo(x - s * 1.3, y + s * 0.1, x - s * 0.9, y - s * 0.9, x, y - s * 0.35)
    p.cubicTo(x + s * 0.9, y - s * 0.9, x + s * 1.3, y + s * 0.1, x, y + s * 0.9)
    p.close()
    c.drawPath(p, fill(col, alpha=a))
    c.drawCircle(x - s * 0.42, y - s * 0.25, s * 0.18, fill("#ffffff", alpha=0.6 * a))


# ------------------------------------------------------------------ fire & water
def draw_fire(c, sc, t):
    if not sc.fire:
        return
    x, y, s = sc.fire
    for k in range(3):
        col = ["#ff6a1a", "#ffa227", "#ffe27a"][k]
        hh = (110 - k * 28) * s
        ww = (70 - k * 18) * s
        pts = []
        n = 7
        for i in range(n + 1):
            u = i / n
            px = x - ww + 2 * ww * u
            amp = math.sin(math.pi * u)
            fl = math.sin(t * (9 + k * 2) + i * 1.7 + k) * 0.18 + math.sin(t * 13.1 + i * 2.9) * 0.1
            py = y - hh * amp * (0.75 + fl) - (12 * s if i % 2 else 0)
            pts.append((px, py))
        p = skia.Path()
        p.moveTo(x - ww, y)
        for (px, py) in pts:
            p.lineTo(px, py)
        p.lineTo(x + ww, y)
        p.close()
        pr = skia.Paint(AntiAlias=True)
        pr.setColor4f(skia.Color4f.FromColor(hexc(col)))
        pr.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 4 * s))
        c.drawPath(p, pr)
    for i in range(4):
        u = ((t * 0.7 + i * 0.27) % 1)
        ex = x + math.sin(t * 3 + i * 2) * 30 * s
        c.drawCircle(ex, y - 40 * s - u * 160 * s, 3.5 * s * (1 - u), fill("#ffd27a", alpha=1 - u))


def draw_water(c, sc, t):
    if not sc.water:
        return
    x0, y0, x1, y1 = sc.water
    r = random.Random(5)
    for i in range(46):
        bx = r.uniform(x0, x1)
        by = r.uniform(y0 + 8, y1 - 6)
        ph = r.uniform(0, 6.28)
        sp = r.uniform(10, 30)
        xx = x0 + ((bx - x0 + sp * t) % (x1 - x0))
        a = 0.25 + 0.25 * math.sin(t * 2 + ph)
        w = r.uniform(18, 46) * (0.6 + 0.4 * (by - y0) / (y1 - y0))
        c.drawLine(xx - w, by, xx + w, by, stroke("#e8f8ff", 3, a))


def draw_ripple(c, x, y, u):
    if u < 0 or u > 2.2:
        return
    for k in range(3):
        v = u - k * 0.35
        if v <= 0:
            continue
        r = 30 + v * 170
        a = max(0, 0.7 * (1 - v / 1.8))
        c.drawOval(ellipse(x, y, r, r * 0.28), stroke("#ffffff", 4, a))


# ------------------------------------------------------------------ props
def prop_shadow(c, pid):
    soft_shadow(c, 0, 2, 60, 10, 0.22)


# ------------------------------------------------------------------ virtue fruits
def fruit_shape(c, x, y, r, col, lit, pulse=0.0, alpha=1.0):
    if not lit:
        c.drawLine(x, y - r * 1.1, x, y - r * 0.6, stroke("#4a6b2e", 3, alpha))
        c.drawCircle(x, y, r * 0.62, fill(shader=rad(x - r * 0.2, y - r * 0.25, r * 0.8, ["#cfe7b8", "#94c27a", "#6e9f56"]), alpha=alpha))
        c.drawCircle(x, y, r * 0.62, stroke("#ffffff", 2, 0.35 * alpha))
        return
    rr = r * (1 + 0.05 * pulse)
    c.drawLine(x, y - rr * 1.2, x + 3, y - rr * 0.8, stroke("#5a3a22", 4, alpha))
    leaf = smooth_closed([(x + 4, y - rr * 0.95), (x + rr * 0.55, y - rr * 1.25), (x + rr * 0.9, y - rr * 1.05), (x + rr * 0.45, y - rr * 0.82)])
    c.drawPath(leaf, fill("#58b85c", alpha=alpha))
    c.drawCircle(x, y, rr, fill(shader=rad(x - rr * 0.35, y - rr * 0.4, rr * 1.5, [mix(col, "#ffffff", 0.65), col, shade(col, -0.35)], [0, 0.45, 1]), alpha=alpha))
    c.drawCircle(x, y, rr, stroke(shade(col, -0.5), 3, 0.6 * alpha))
    c.drawOval(ellipse(x - rr * 0.36, y - rr * 0.4, rr * 0.24, rr * 0.14), fill("#ffffff", alpha=0.8 * alpha))


def _tree20():
    """Twenty fruit places on the Great Virtue Tree for a twenty-virtue season, relative to the foot of
    the trunk: four staggered tiers that follow the dome of the canopy, the crown's centre kept clear for
    the Golden Blossom, and a little hand-set jitter so it never reads as a grid. They light in a
    spread-out order (each new fruit as far as possible from the ones already glowing), so the tree
    fills evenly all season instead of one corner at a time."""
    tiers = [(-626, [-142, 142]),
             (-575, [-272, -172, -72, 72, 172, 272]),
             (-498, [-318, -212, -106, 0, 106, 212, 318]),
             (-410, [-242, -122, 0, 122, 242])]
    jit = [(4, -6), (-5, 4), (6, 3), (-3, -5), (5, 6), (-6, -2), (2, 5), (-4, 6), (6, -4), (-2, -6),
           (3, 4), (-6, 3), (5, -5), (-3, 6), (4, 2), (-5, -4), (2, -6), (-4, 5), (6, 2), (-2, 4)]
    pts = [(x, y + (14 if abs(x) > 250 else 0)) for y, xs in tiers for x in xs]
    pts = [(x + jx, y + jy) for (x, y), (jx, jy) in zip(pts, jit)]
    order = [min(range(len(pts)), key=lambda i: (pts[i][0] + 106) ** 2 + (pts[i][1] + 498) ** 2)]
    while len(order) < len(pts):
        rest = [i for i in range(len(pts)) if i not in order]
        order.append(max(rest, key=lambda i: (min((pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2
                                                  for j in order), -i)))
    return [pts[i] for i in order]


TREE20 = _tree20()


def fruit_slots(sc):
    """Where the fruits hang in this scene. A twenty-virtue season (series.cfg()['counter_n'] == 20) spreads
    twenty over the Virtue Tree; every other series keeps the scene's own slots."""
    if series.cfg()["counter_n"] == 20 and sc.blossom and sc.fruits and len(sc.fruits) < 20:
        bx, by = sc.blossom
        fx, fy = bx, by + 690           # the foot of the trunk (settings.virtue_tree puts the blossom 690 above it)
        return [(fx + x, fy + y) for x, y in TREE20]
    return sc.fruits


def _seed_progress(seed_t, t):
    if seed_t is None:
        return None
    return (t - seed_t) / 3.4


def draw_fruit_buds(c, sc, lit, seed_t, t, ep=None):
    u = _seed_progress(seed_t, t)
    for i, (x, y) in enumerate(fruit_slots(sc)):
        col = series.color(i + 1)
        is_new = (seed_t is not None and i == lit)
        if i < lit:
            fruit_shape(c, x, y + 3 * math.sin(t * 1.3 + i), 30, col, True, math.sin(t * 2.4 + i))
        elif is_new and u is not None and u >= 0.35:
            k = ease_out_back(clamp((u - 0.35) / 0.45, 0, 1))
            fruit_shape(c, x, y, 30 * (0.6 + 0.4 * k) + 4 * math.sin(t * 2.4), col, True, math.sin(t * 2.4 + i))
        else:
            wob = 0
            if is_new and u is not None and u >= 0:
                wob = 5 * math.sin(t * 30) * clamp(u / 0.35, 0, 1)
            fruit_shape(c, x + wob, y, 30, col, False)


def draw_fruit_glow(c, sc, lit, seed_t, t, ep):
    u = _seed_progress(seed_t, t)
    slots = fruit_slots(sc)
    full = lit >= len(slots)              # everything already lit (a finale): the reward makes them all pulse
    for i, (x, y) in enumerate(slots):
        col = series.color(i + 1)
        if full and seed_t is not None and u is not None and 0 <= u < 1.6:
            k = math.sin(math.pi * clamp(u / 1.6, 0, 1))
            glow(c, x, y, 85 + 120 * k, col, 0.5 + 0.4 * k)
            continue
        if i < lit:
            glow(c, x, y, 85 + 8 * math.sin(t * 2.4 + i), col, 0.5)
        elif seed_t is not None and i == lit and u is not None and u >= 0:
            if u < 0.35:
                k = u / 0.35
                glow(c, x, y, 60 + 120 * k, col, 0.3 + 0.5 * k)
                for j in range(12):
                    a = j / 12 * 2 * math.pi + t
                    d = 260 * (1 - k)
                    c.drawCircle(x + math.cos(a) * d, y + math.sin(a) * d, 5, fill("#fff6c8", alpha=k))
            else:
                v = u - 0.35
                burst = clamp(v / 0.6, 0, 1)
                glow(c, x, y, 130 + 260 * (1 - burst) * (burst > 0) + 10 * math.sin(t * 3), col, 0.75)
                if burst < 1:
                    c.drawCircle(x, y, 40 + 420 * ease_out(burst), stroke(col, 14 * (1 - burst), 0.8 * (1 - burst)))
                # rotating rays
                c.save(); c.translate(x, y); c.rotate(t * 12)
                ra = 0.32 * clamp(v / 0.4, 0, 1)
                for j in range(12):
                    c.rotate(30)
                    c.drawPath(poly([(0, -6), (260, -22), (260, 22), (0, 6)]), fill(col, alpha=ra * (0.6 + 0.4 * math.sin(t * 3 + j)), blend=skia.BlendMode.kScreen))
                c.restore()


def draw_golden_blossom(c, sc, u):
    """u = seconds since golden_blossom fx; persistent afterwards."""
    if not sc.blossom or u < 0:
        return
    x, y = sc.blossom
    y += 60
    k = ease_out_back(clamp(u / 2.2, 0, 1))
    if u < 6.5:
        b = clamp(u / 1.0, 0, 1)
        glow(c, 960, 520, 1300 * b, "#ffe9a0", 0.45 * b * (1 - clamp((u - 3) / 3.5, 0, 1)))
    glow(c, x, y, 240 + 20 * math.sin(u * 2), "#ffd23f", 0.7 * min(1, u))
    c.save(); c.translate(x, y); c.rotate(u * 8)
    for j in range(16):
        c.rotate(360 / 16)
        c.drawPath(poly([(0, -8), (420 * k, -30 * k), (420 * k, 30 * k), (0, 8)]), fill("#fff1a6", alpha=0.18, blend=skia.BlendMode.kScreen))
    c.restore()
    s = 1.0 * k
    c.save(); c.translate(x, y); c.scale(s, s)
    for layer, (n, L, wdt, col, rot0) in enumerate([(10, 120, 52, "#ffb703", 0), (10, 95, 44, "#ffd23f", 18), (8, 66, 34, "#fff1a6", 8)]):
        for j in range(n):
            c.save(); c.rotate(rot0 + j * 360 / n + 3 * math.sin(u * 1.5 + j))
            p = smooth_closed([(0, 0), (wdt * 0.6, -L * 0.45), (0, -L), (-wdt * 0.6, -L * 0.45)])
            c.drawPath(p, fill(shader=lin(0, 0, 0, -L, [shade(col, -0.15), col, mix(col, "#ffffff", 0.5)])))
            c.drawPath(p, stroke("#b06f00", 2.5, 0.5))
            c.restore()
    c.drawCircle(0, 0, 30, fill(shader=rad(-8, -8, 40, ["#fffbe0", "#ffcf4a", "#e89a00"])))
    for j in range(12):
        a = j / 12 * 2 * math.pi
        c.drawCircle(math.cos(a) * 18, math.sin(a) * 18, 4, fill("#a85d00"))
    c.restore()
    r = random.Random(77)
    for j in range(26):
        a = r.uniform(0, 2 * math.pi)
        d = r.uniform(80, 420)
        ph = r.uniform(0, 6)
        tw = 0.5 + 0.5 * math.sin(u * 3 + ph)
        c.drawPath(star_path(x + math.cos(a + u * 0.1) * d, y + math.sin(a + u * 0.1) * d * 0.7, 9 * tw + 3, 4 * tw + 1, 4), fill("#fff6c8", alpha=0.85 * tw * min(1, u)))


def draw_vine_glory(c, sc, u, t):
    """Series finale: the whole Spirit Vine bursts into golden light (u = seconds since the fx; persistent)."""
    if u < 0 or not sc.vine:
        return
    cx, cy = 960, (sc.beam_y or 320) + 40
    b = clamp(u / 1.2, 0, 1)
    if u < 7:
        glow(c, 960, 540, 1400 * b, "#ffe9a0", 0.5 * b * (1 - clamp((u - 3.5) / 3.5, 0, 1)))
    glow(c, cx, cy, 700 + 30 * math.sin(u * 2), "#ffd23f", 0.45 * min(1, u))
    k = ease_out_back(clamp(u / 2.0, 0, 1))
    c.save(); c.translate(cx, cy); c.rotate(u * 6)
    for j in range(18):
        c.rotate(360 / 18)
        c.drawPath(poly([(0, -10), (900 * k, -40 * k), (900 * k, 40 * k), (0, 10)]),
                   fill("#fff1a6", alpha=0.14, blend=skia.BlendMode.kScreen))
    c.restore()
    # light running along the vine
    path = skia.Path()
    path.moveTo(*sc.vine[0])
    for q in sc.vine[1:]:
        path.lineTo(*q)
    c.drawPath(path, stroke("#fff1a6", 14, 0.65 * min(1, u), blur=6))
    meas = skia.PathMeasure(path, False)
    L = meas.getLength()
    for j in range(10):
        d = ((u * 260 + j * L / 10) % L)
        pos, _tan = meas.getPosTan(d)
        c.drawPath(star_path(pos.x(), pos.y(), 16, 6, 4), fill("#ffffff", alpha=0.9 * min(1, u)))
    r = random.Random(91)
    for j in range(40):
        a = r.uniform(0, 2 * math.pi)
        d = r.uniform(120, 760)
        tw = 0.5 + 0.5 * math.sin(u * 3 + r.uniform(0, 6))
        c.drawPath(star_path(cx + math.cos(a + u * 0.05) * d, cy + 140 + math.sin(a + u * 0.05) * d * 0.5, 9 * tw + 3, 4 * tw + 1, 4),
                   fill("#fff6c8", alpha=0.85 * tw * min(1, u)))


# ------------------------------------------------------------------ guilt stone
def draw_stone(c, s, t):
    size = s["size"]
    x = s["x"]
    born = clamp((t - s["t"]) / 0.5, 0, 1)
    if born <= 0:
        return
    k = ease_out_back(born)
    r = 46 * size * k
    gt = s.get("grow_t")
    if gt is not None and 0 <= t - gt < 0.5:
        r *= 1 + 0.08 * math.sin((t - gt) / 0.5 * math.pi * 3)
    y = GROUND_Y + 4
    soft_shadow(c, x, y, r * 1.2, r * 0.2, 0.35)
    pts = [(x - r * 1.15, y), (x - r * 1.2, y - r * 0.7), (x - r * 0.6, y - r * 1.45), (x + r * 0.3, y - r * 1.55),
           (x + r * 1.1, y - r * 1.0), (x + r * 1.2, y - r * 0.2), (x + r * 0.9, y)]
    p = smooth_closed(pts, 0.4)
    c.drawPath(p, fill(shader=rad(x - r * 0.4, y - r * 1.2, r * 2.2, ["#a9a6b5", "#7c7889", "#545064"])))
    c.drawPath(p, stroke("#3a3647", 4, 0.8))
    c.drawPath(smooth_open([(x - r * 0.3, y - r * 1.2), (x - r * 0.1, y - r * 0.8), (x - r * 0.35, y - r * 0.45)]), stroke("#4a4658", 3, 0.7))
    c.drawPath(smooth_open([(x + r * 0.5, y - r * 0.6), (x + r * 0.75, y - r * 0.35)]), stroke("#4a4658", 3, 0.6))
    for (dx, dy, rr) in [(-0.5, -0.3, 0.12), (0.6, -1.0, 0.08), (0.2, -0.35, 0.07)]:
        c.drawCircle(x + dx * r, y + dy * r, rr * r, fill("#5e5a6c", alpha=0.6))
    c.drawOval(ellipse(x - r * 0.45, y - r * 1.15, r * 0.25, r * 0.12), fill("#ffffff", alpha=0.25))


# ------------------------------------------------------------------ emotes
def bubble(c, x, y, r, a):
    soft_shadow(c, x, y + r + 8, r * 0.8, 6, 0.15 * a)
    c.drawCircle(x, y, r, fill("#ffffff", alpha=0.96 * a))
    c.drawCircle(x, y, r, stroke(INK, 4, 0.85 * a))
    tail = poly([(x - r * 0.35, y + r * 0.8), (x - r * 0.75, y + r * 1.35), (x + r * 0.05, y + r * 0.95)])
    c.drawPath(tail, fill("#ffffff", alpha=0.96 * a))


def draw_emote(c, kind, x, y, u):
    if u < 0:
        return
    a = clamp(u / 0.12, 0, 1) * clamp((2.2 - u) / 0.3, 0, 1)
    pop = ease_out_back(clamp(u / 0.35, 0, 1))
    bob = 6 * math.sin(u * 5)
    c.save()
    c.translate(x + 40, y - 70 + bob)
    c.scale(pop, pop)
    if kind == "exclaim":
        bubble(c, 0, 0, 44, a)
        draw_text(c, "!", 0, 22, font("title", 66), "#ff3d3d", "center", alpha=a)
    elif kind == "question":
        bubble(c, 0, 0, 44, a)
        draw_text(c, "?", 0, 22, font("title", 62), "#3d7bff", "center", alpha=a)
    elif kind == "dots":
        bubble(c, 0, 0, 44, a)
        for i in range(3):
            k = 0.5 + 0.5 * math.sin(u * 8 - i)
            c.drawCircle(-18 + i * 18, 0, 6 + 2 * k, fill(INK, alpha=a))
    elif kind == "heart":
        heart(c, 0, 0, 36 * (1 + 0.1 * math.sin(u * 10)), "#ff4f7d", a)
    elif kind == "star":
        c.rotate(u * 90)
        c.drawPath(star_path(0, 0, 42, 18, 5), fill("#ffd23f", alpha=a))
        c.drawPath(star_path(0, 0, 42, 18, 5), stroke("#b07800", 3, a))
    elif kind == "sparkle":
        for i, (dx, dy, s) in enumerate([(0, 0, 30), (-40, 26, 16), (36, 30, 20)]):
            k = 0.6 + 0.4 * math.sin(u * 9 + i * 2)
            c.drawPath(star_path(dx, dy, s * k, s * k * 0.35, 4), fill("#ffe27a", alpha=a))
    elif kind == "sweat":
        d = smooth_closed([(0, -30), (16, 4), (0, 20), (-16, 4)])
        c.translate(-70, 40 + 30 * (u % 1.1))
        c.drawPath(d, fill("#8fd3ff", alpha=a))
        c.drawPath(d, stroke("#3a8ccf", 3, a))
    elif kind == "zzz":
        for i in range(3):
            v = (u * 0.8 + i / 3) % 1
            draw_text(c, "z", 20 * i + 20 * v, -50 * i - 30 * v + 20, font("title", 30 + 12 * i), "#6b7bff", "center", alpha=a * (1 - v * 0.6))
    elif kind == "music":
        for i in range(2):
            v = (u * 0.7 + i * 0.5) % 1
            nx, ny = -10 + i * 36 + 12 * math.sin(v * 6), 10 - 80 * v
            c.drawOval(ellipse(nx, ny, 11, 8), fill("#9b6bff", alpha=a * (1 - v)))
            c.drawLine(nx + 10, ny, nx + 10, ny - 36, stroke("#9b6bff", 4, a * (1 - v)))
    elif kind == "idea":
        glow(c, 0, 0, 90, "#fff1a6", 0.8 * a)
        c.drawCircle(0, -6, 28, fill(shader=rad(-8, -14, 34, ["#fffbe0", "#ffe066", "#ffc21a"]), alpha=a))
        c.drawRect(skia.Rect.MakeXYWH(-13, 20, 26, 16), fill("#9aa0ad", alpha=a))
        for j in range(8):
            ang = j * 45 + u * 40
            c.save(); c.rotate(ang)
            c.drawLine(0, -44, 0, -58, stroke("#ffd23f", 5, a))
            c.restore()
    elif kind == "storm":
        cl = smooth_closed([(-50, 10), (-56, -14), (-30, -34), (0, -40), (30, -30), (54, -12), (50, 12)])
        c.drawPath(cl, fill("#5b6075", alpha=a))
        if int(u * 6) % 2 == 0:
            c.drawPath(poly([(-6, 12), (8, 12), (-2, 32), (12, 32), (-12, 62), (-4, 38), (-16, 38)]), fill("#ffe066", alpha=a))
    elif kind == "anger":
        # a jagged red "GRR!" burst with two steam puffs (mirror-symmetric, never a pinwheel)
        k = 1 + 0.06 * math.sin(u * 14)
        pts = []
        for j in range(16):
            ang = math.pi * 2 * j / 16
            rr = (50 if j % 2 == 0 else 34) * k
            pts.append((math.cos(ang) * rr * 1.25, math.sin(ang) * rr))
        c.drawPath(poly(pts), fill("#ff3d3d", alpha=a))
        c.drawPath(poly(pts), stroke("#8a0f0f", 4, a))
        draw_text(c, "GRR!", 0, 12, font("title", 30), "#ffffff", "center", alpha=a)
        for side in (-1, 1):
            v = (u * 1.3 + (0.5 if side > 0 else 0)) % 1
            c.drawCircle(side * 58, -40 - 40 * v, 12 + 10 * v, fill("#ffffff", alpha=a * 0.8 * (1 - v)))
    elif kind == "tear":
        d = smooth_closed([(0, -24), (13, 4), (0, 18), (-13, 4)])
        c.drawPath(d, fill("#8fd3ff", alpha=a))
    c.restore()


# ------------------------------------------------------------------ ambience
def draw_fireflies(c, t):
    r = random.Random(9)
    for i in range(42):
        bx, by = r.uniform(-100, 2020), r.uniform(250, 900)
        ph = r.uniform(0, 6.28)
        x = bx + 60 * math.sin(t * 0.4 + ph) + 20 * math.sin(t * 1.3 + ph * 2)
        y = by + 40 * math.cos(t * 0.33 + ph) + 10 * math.sin(t * 1.7 + ph)
        b = 0.5 + 0.5 * math.sin(t * 2.2 + ph * 3)
        glow(c, x, y, 26, "#d8ff7a", 0.8 * b)
        c.drawCircle(x, y, 3.2, fill("#f6ffc8", alpha=b))


def draw_sky_lanterns(c, u):
    """Paper lanterns released from the ground, drifting up into the sky."""
    r = random.Random(21)
    for i in range(34):
        x0 = r.uniform(-80, 2000)
        start = r.uniform(0, 3.0)
        sp = r.uniform(45, 95)
        y0 = r.uniform(780, 1000)
        s = r.uniform(1.1, 1.9)
        v = u - start
        if v < 0:
            continue
        y = y0 - v * sp
        if y < -120:
            continue
        x = x0 + 22 * math.sin(v * 0.6 + i)
        a = clamp(v / 0.8, 0, 1)
        fl = 0.85 + 0.15 * math.sin(v * 7 + i)
        glow(c, x, y, 95 * s * fl, "#ffb347", 0.55 * a)
        body = rrect_path(x - 17 * s, y - 26 * s, 34 * s, 46 * s, 9 * s)
        c.drawPath(body, fill(shader=lin(0, y - 26 * s, 0, y + 20 * s, ["#fff0c0", "#ffb04a", "#ff8a2b"]), alpha=a))
        c.drawPath(rrect_path(x - 12 * s, y + 18 * s, 24 * s, 5 * s, 2 * s), fill("#a8521a", alpha=a))
        c.drawCircle(x, y + 10 * s, 5 * s * fl, fill("#fffbe0", alpha=a))


def draw_rain(c, t, heavy=False):
    r = random.Random(4)
    n = 220 if heavy else 130
    col = "#c9d6ea"
    for i in range(n):
        x0 = r.uniform(-200, 2100)
        sp = r.uniform(1300, 1800)
        ph = r.uniform(0, 1)
        L = r.uniform(26, 46)
        y = ((t * sp / 1100 + ph) % 1) * 1250 - 100
        x = x0 + (y * 0.18)
        x = (x + 200) % 2320 - 200
        c.drawLine(x, y, x - L * 0.18, y - L, stroke(col, 2.2, 0.55))
    c.drawPaint(fill("#5a6a8a", alpha=0.10 if not heavy else 0.16))


def draw_clock_hands(c, x, y, minutes):
    """Bell-tower clock hands; minutes since 12:00."""
    ha = (minutes / 720.0) * 360.0
    ma = (minutes % 60) / 60.0 * 360.0
    for ang, L, w in ((ha, 30, 8), (ma, 48, 5)):
        r_ = math.radians(ang - 90)
        c.drawLine(x, y, x + math.cos(r_) * L, y + math.sin(r_) * L, stroke("#3a2a20", w))
    c.drawCircle(x, y, 6, fill("#c9a44a"))
    for k in range(12):
        r_ = math.radians(k * 30 - 90)
        c.drawCircle(x + math.cos(r_) * 52, y + math.sin(r_) * 52, 3.2 if k % 3 else 5, fill("#6d4c34"))


# ------------------------------------------------------------------ living world
_BF_COLS = [("#ff8fc8", "#ffd1ea"), ("#ffd23f", "#fff2a8"), ("#7fd0ff", "#d4f0ff"), ("#b98cff", "#e6d6ff"),
            ("#ff9f5a", "#ffe0c4")]


def draw_butterflies(c, t, n=3, seed=0, night=False):
    """Fluttering butterflies on wandering paths (world coordinates)."""
    if night:
        return
    r = random.Random(seed)
    for i in range(n):
        x0 = r.uniform(-100, 2000)
        y0 = r.uniform(520, 820)
        sp = r.uniform(28, 55) * (1 if r.random() < 0.5 else -1)
        ph = r.uniform(0, 6.28)
        col, col2 = _BF_COLS[r.randrange(len(_BF_COLS))]
        x = (x0 + sp * t + 90 * math.sin(t * 0.45 + ph) + 2600) % 2600 - 340
        y = y0 + 55 * math.sin(t * 0.9 + ph * 2) - 18 * abs(math.sin(t * 2.6 + ph))
        flap = 0.25 + 0.75 * abs(math.sin(t * 17 + ph))
        s = r.uniform(0.9, 1.3)
        dirx = 1 if (sp + 90 * 0.45 * math.cos(t * 0.45 + ph)) > 0 else -1
        c.save()
        c.translate(x, y)
        c.rotate(-12 * dirx + 6 * math.sin(t * 3 + ph))
        c.scale(s * dirx, s)
        for side in (-1, 1):
            c.save()
            c.scale(flap if side > 0 else flap * 0.85, 1)
            c.drawOval(ellipse(side * 10, -7, 11, 13), fill(col))
            c.drawOval(ellipse(side * 8, 7, 8, 8), fill(col2))
            c.drawOval(ellipse(side * 10, -8, 5, 6), fill("#ffffff", alpha=0.5))
            c.restore()
        c.drawLine(0, -10, 0, 10, stroke("#3a2a3a", 3.2))
        c.drawLine(0, -10, 5, -20, stroke("#3a2a3a", 1.6))
        c.drawLine(0, -10, -3, -20, stroke("#3a2a3a", 1.6))
        c.restore()


def draw_birds(c, t, seed=0, night=False):
    """A little flock crossing the sky every so often."""
    if night:
        return
    period = 19.0
    k = int((t + seed * 3) // period)
    u = ((t + seed * 3) % period) / 9.0
    if u > 1:
        return
    r = random.Random(k * 7 + seed)
    y0 = r.uniform(90, 260)
    d = 1 if r.random() < 0.5 else -1
    for i in range(r.randint(3, 5)):
        x = (-300 + u * 2500) if d > 0 else (2200 - u * 2500)
        x += -d * i * 55 + r.uniform(-15, 15)
        y = y0 + i * 18 * (1 if i % 2 else -0.6) + 8 * math.sin(t * 2 + i)
        f = math.sin(t * 11 + i * 1.3)
        w = 16
        p = skia.Path()
        p.moveTo(x - w, y - 6 * f)
        p.quadTo(x - w * 0.5, y - 9 - 6 * f, x, y)
        p.quadTo(x + w * 0.5, y - 9 - 6 * f, x + w, y - 6 * f)
        c.drawPath(p, stroke("#3b3550", 3.4, 0.8))


def draw_motes(c, t, cx, cy, col="#fff6c8", n=26, seed=3):
    """Floating light motes / pollen around the camera's view."""
    r = random.Random(seed)
    for i in range(n):
        x0 = r.uniform(-1000, 1000)
        y0 = r.uniform(-560, 560)
        sp = r.uniform(6, 16)
        ph = r.uniform(0, 6.28)
        x = cx + ((x0 + 22 * math.sin(t * 0.4 + ph) + 1000) % 2000) - 1000
        y = cy + ((y0 - sp * t + 560) % 1120) - 560
        a = 0.25 + 0.35 * (0.5 + 0.5 * math.sin(t * 2.1 + ph))
        rr = r.uniform(2.0, 4.2)
        glow(c, x, y, rr * 6, col, a * 0.35)
        c.drawCircle(x, y, rr, fill(col, alpha=a))


_FLORA = {}


def _flora_spec(seed):
    if seed not in _FLORA:
        r = random.Random(seed)
        items = []
        x = -260
        while x < 2200:
            kind = "flower" if r.random() < 0.38 else "grass"
            items.append((x + r.uniform(-30, 30), r.uniform(985, 1075), kind, r.uniform(0.8, 1.35), r.uniform(0, 6.28),
                          r.choice(["#ff7aa8", "#ffd23f", "#ffffff", "#b98cff", "#ff9f5a", "#7fd0ff"])))
            x += r.uniform(70, 150)
        _FLORA[seed] = items
    return _FLORA[seed]


def draw_flora(c, t, seed=0, greens=("#4fae4a", "#77c95a", "#3d8f3c")):
    """Swaying grass tufts and flowers in the foreground (world coordinates, in front of actors)."""
    for (x, y, kind, s, ph, col) in _flora_spec(seed):
        sway = 7 * math.sin(t * 1.7 + ph + x * 0.004) + 3 * math.sin(t * 3.1 + ph)
        c.save()
        c.translate(x, y)
        c.scale(s, s)
        c.rotate(sway)
        if kind == "grass":
            for j, (ang, h) in enumerate(((-22, 46), (-8, 62), (6, 54), (20, 42), (-14, 36))):
                p = skia.Path()
                a = math.radians(ang)
                tx, ty = math.sin(a) * h, -math.cos(a) * h
                p.moveTo(-5 + j * 2.5, 0)
                p.quadTo(tx * 0.4, ty * 0.6, tx + 4 * math.sin(t * 2 + j), ty)
                p.quadTo(tx * 0.4 + 6, ty * 0.55, 5 + j * 2.5, 0)
                p.close()
                c.drawPath(p, fill(greens[j % len(greens)]))
        else:
            p = skia.Path()
            p.moveTo(0, 0)
            p.quadTo(-6, -30, 2, -58)
            c.drawPath(p, stroke(greens[2], 4.5))
            c.drawOval(ellipse(-10, -26, 10, 5), fill(greens[1]))
            for k in range(5):
                a = k * 72 + t * 20
                c.drawCircle(2 + 11 * math.cos(math.radians(a)), -60 + 11 * math.sin(math.radians(a)), 8.5, fill(col))
            c.drawCircle(2, -60, 7, fill("#ffcf3a"))
            c.drawCircle(0, -62, 2.4, fill("#ffffff", alpha=0.8))
        c.restore()


# ------------------------------------------------------------------ comic sound words
ONO = {"whoosh": ("WHOOSH!", "#7fd0ff"), "knock": ("KNOCK! KNOCK!", "#ffb15a"), "splash": ("SPLASH!", "#5ac8ff"),
       "thunder": ("KA-BOOM!", "#ffe14d"), "pop": ("POP!", "#ff7aa8"), "boing": ("BOING!", "#9dff6a"),
       "ding": ("DING!", "#ffe14d"), "bell": ("BONG!", "#ffd23f"), "gulp": ("GULP!", "#ffb15a"),
       "crack": ("CRACK!", "#ff6b5e"), "crash": ("CRASH!", "#ff6b5e"), "snore": ("Zzz...", "#b9c8ff"),
       "heartbeat": ("THUMP-THUMP", "#ff7aa8"), "slide": ("WHEEE!", "#9dff6a"), "tada": ("TA-DA!", "#ffe14d"),
       "applause": ("CLAP! CLAP!", "#ffd23f"), "magic": ("SHIMMER!", "#e0b3ff")}


def ono_pop(c, word, col, x, y, u, seed, fnt):
    """Bouncy comic-book sound word. u = seconds since the sound."""
    if u < 0 or u > 1.25:
        return
    r = random.Random(seed)
    rot = r.uniform(-10, 10)
    k = ease_out_back(clamp(u / 0.22, 0, 1), 2.6) if u < 0.22 else 1 + 0.04 * math.sin((u - 0.22) * 14) * (1 - u)
    a = clamp((1.25 - u) / 0.3, 0, 1)
    c.save()
    c.translate(x, y + -10 * u)
    c.rotate(rot)
    c.scale(k, k)
    # burst
    burst = star_path(0, 0, 150 + 14 * math.sin(u * 20), 95, 12)
    c.drawPath(burst, fill("#ffffff", alpha=0.92 * a))
    c.drawPath(burst, stroke("#2b2233", 5, a))
    w = fnt.measureText(word)
    from art import draw_text
    draw_text(c, word, 0, 22, fnt, col, "center", outline_color="#2b2233", outline_w=16, alpha=a,
              shadow=(0, 6, "#000000", 0.25, 2))
    for i in range(4):
        ang = r.uniform(0, 6.28)
        rr = 170 + 30 * u
        star_ = star_path(math.cos(ang) * rr, math.sin(ang) * rr * 0.6, 14, 6, 4)
        c.drawPath(star_, fill(col, alpha=a))
    c.restore()


def laugh_word(c, word, col, x, y, u, fnt, scale=0.5):
    """A bouncy "HA HA!" / "hee hee!" beside a laughing character. u = seconds since the laugh began."""
    if u < 0 or u > 1.6:
        return
    from art import draw_text
    k = ease_out_back(clamp(u / 0.18, 0, 1), 2.4) if u < 0.18 else 1.0
    a = clamp((1.6 - u) / 0.35, 0, 1)
    c.save()
    c.translate(x, y - 26 * u + 5 * math.sin(u * 16))
    c.rotate(-8 + 6 * math.sin(u * 9))
    c.scale(scale * k, scale * k)
    draw_text(c, word, 0, 22, fnt, col, "center", outline_color="#2b2233", outline_w=16, alpha=a,
              shadow=(0, 6, "#000000", 0.25, 2))
    c.restore()


def rolled_scroll(c, r):
    """A rolled-up paper scroll seen end-on (it rolls toward or away from the camera's side view)."""
    c.drawCircle(0, 0, r, fill("#f6e7c1"))
    path = skia.Path()
    n = 26
    for i in range(n + 1):
        a = i / n * 2.6 * math.pi
        rr = r * (0.18 + 0.72 * i / n)
        x, y = math.cos(a) * rr, math.sin(a) * rr
        if i == 0:
            path.moveTo(x, y)
        else:
            path.lineTo(x, y)
    c.drawPath(path, stroke("#a8743a", max(1.6, r * 0.1), 0.9))
    c.drawCircle(0, 0, r, stroke("#7a5a3a", max(2.0, r * 0.13), 1.0))
    c.drawLine(-r * 0.95, -r * 0.3, r * 0.95, -r * 0.3, stroke("#d33f3f", max(2.0, r * 0.16), 0.9))
