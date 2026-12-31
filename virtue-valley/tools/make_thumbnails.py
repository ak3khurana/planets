#!/usr/bin/env python3
"""YouTube thumbnails (1280x720 JPG + PNG), one per episode.

Built for kids' attention on a phone-sized tile:
  * a huge, exaggerated face (open mouth, wide eyes) taking up most of the frame height,
    with a thick white "sticker" outline so it pops off any background;
  * a saturated scene with a comic sunburst in the episode's virtue colour;
  * one oversized story object (the cracked pot, the runaway balloon...) with its own
    sticker outline and a burst behind it;
  * one to three chunky 3-D words that complement (not repeat) the video title;
  * the same branding spot every episode (fruit badge + virtue, top-left; logo,
    bottom-left), and nothing important bottom-right, where YouTube shows the duration;
  * a LIKE / SUBSCRIBE / SHARE button column on the right edge, the way kids see the
    buttons beside a phone video.

Five-season episodes (header SEASON: n) are drawn from their THUMB_* header in the ENGINE 4
storybook look: the printed folk-art sets, a big mottled sun disc behind the hero instead of a
sunburst, a folk starburst flower behind the story object, printed characters and a light paper
grain, at the earlier episodes' brightness. Older episodes keep their saturated look unchanged.
"""
import glob
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))

import skia  # noqa: E402

import cards  # noqa: E402
import fxlib  # noqa: E402
import series  # noqa: E402
from art import (H, W, draw_text, fill, font, glow, hexc, lin, mix, poly, rad, shade,  # noqa: E402
                 smooth_closed, stroke)
from characters import CAST, Pose  # noqa: E402
from props import draw_prop  # noqa: E402
from script import parse  # noqa: E402
from timeline import VIRTUE_COLORS  # noqa: E402

INK = "#1d1030"
SAMPLING = skia.SamplingOptions(skia.FilterMode.kLinear)


# ------------------------------------------------------------------ helpers
def new_layer():
    s = skia.Surface(W, H)
    s.getCanvas().clear(skia.ColorTRANSPARENT)
    return s


def sticker(c, draw_fn, outer=17, inner=10, shadow=0.45):
    """Draw something with a dark outer line, a white sticker border and a soft drop shadow."""
    s = new_layer()
    draw_fn(s.getCanvas())
    img = s.makeImageSnapshot()
    blend = skia.BlendMode.kSrcIn
    if shadow:
        p = skia.Paint()
        p.setImageFilter(skia.ImageFilters.DropShadowOnly(
            10, 22, 16, 16, hexc("#000000", shadow), skia.ImageFilters.Dilate(outer, outer)))
        c.drawImage(img, 0, 0, SAMPLING, p)
    for r, col in ((outer, INK), (inner, "#ffffff")):
        p = skia.Paint()
        p.setImageFilter(skia.ImageFilters.ColorFilter(
            skia.ColorFilters.Blend(hexc(col), blend), skia.ImageFilters.Dilate(r, r)))
        c.drawImage(img, 0, 0, SAMPLING, p)
    c.drawImage(img, 0, 0, SAMPLING)


def saturate(sat=1.35, bright=1.06):
    lr, lg, lb = 0.2126, 0.7152, 0.0722
    s = sat
    m = [
        (lr * (1 - s) + s) * bright, lg * (1 - s) * bright, lb * (1 - s) * bright, 0, 0,
        lr * (1 - s) * bright, (lg * (1 - s) + s) * bright, lb * (1 - s) * bright, 0, 0,
        lr * (1 - s) * bright, lg * (1 - s) * bright, (lb * (1 - s) + s) * bright, 0, 0,
        0, 0, 0, 1, 0,
    ]
    return skia.ColorFilters.Matrix(m)


def char(c, cid, x, y, s, emotion, mouth=0.0, mround=0.0, arms=(20, 20), legs=(0, 0), head_rot=0.0,
         look=(0.0, 0.05), facing=1, rot=0.0, spots=False, tears=0.0, holding=None, hold_s=0.62, shock=0.0):
    ch = CAST[cid]
    p = Pose(t=0.4, emotion=emotion, mouth=mouth, speaking=mouth > 0, look=look)
    p.mround = mround
    p.shock = shock
    p.arm_l, p.arm_r = arms
    p.leg_l, p.leg_r = legs
    p.head_rot = head_rot
    p.spots = spots
    p.tears = tears
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s * facing, s)
    if cards.ART4:      # storybook: the printed texture inside the fills (eyes stay clean)
        import texture
        texture.print_char(c, ch, p, seed=sum(map(ord, cid)) % 97)
    else:
        ch.draw(c, p)
    if holding:
        hx, hy = ch.hand(p)
        c.save()
        c.translate(hx, hy + 34)
        c.scale(hold_s * facing, hold_s)
        draw_prop(c, holding, 0.6)
        c.restore()
    c.restore()


def prop(c, pid, x, y, s, rot=0.0):
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s, s)
    draw_prop(c, pid, 0.6)
    c.restore()


def burst(c, x, y, r, col, n=14, inner=0.62, rot=0.0, edge=INK):
    """Comic 'kapow' starburst."""
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    rng = random.Random(n * 7 + int(r))
    pts = []
    for i in range(n * 2):
        a = math.pi * i / n
        rr = r * (1 if i % 2 == 0 else inner) * (1 + 0.08 * rng.uniform(-1, 1))
        pts.append((math.cos(a) * rr, math.sin(a) * rr))
    path = poly(pts)
    c.drawPath(path, fill(edge))
    c.save()
    c.scale(0.93, 0.93)
    c.drawPath(path, fill(shader=rad(0, 0, r, ["#ffffff", col], [0.15, 1])))
    c.restore()
    c.restore()


def sunburst(c, x, y, col_a, col_b, n=18, alpha=0.5, rot=0.0):
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    L = 2600
    for i in range(n):
        a0 = 2 * math.pi * i / n
        a1 = a0 + math.pi / n
        p = poly([(0, 0), (math.cos(a0) * L, math.sin(a0) * L), (math.cos(a1) * L, math.sin(a1) * L)])
        c.drawPath(p, fill(col_a if i % 2 == 0 else col_b, alpha=alpha))
    c.restore()


def sparkles(c, pts, col="#fff6c8"):
    for (x, y, s) in pts:
        c.drawPath(fxlib.star_path(x, y, s, s * 0.32, 4), fill(col))
        c.drawPath(fxlib.star_path(x, y, s, s * 0.32, 4), stroke(INK, 3, 0.5))


def motion_lines(c, x0, y0, n, length, gap, col="#ffffff"):
    for i in range(n):
        y = y0 + i * gap
        L = length * (0.6 + 0.4 * ((i * 37) % 10) / 10)
        c.drawLine(x0 - L, y, x0, y, stroke(col, 14, 0.9))


def big_text(c, lines, cx, cy, accent, maxw=860, max_size=250, rot=-5.0, cols=("#fffbe6", "#ffd23f")):
    f = font("title", max_size)
    widest = max(f.measureText(ln) for ln in lines)
    size = min(max_size, max_size * maxw / widest)
    if len(lines) > 1:
        size = min(size, 215)
    f = font("title", size)
    lh = size * 0.98
    c.save()
    c.translate(cx, cy)
    c.rotate(rot)
    y0 = -(len(lines) - 1) * lh / 2 + size * 0.36
    deep = shade(accent, -0.55)
    for i, ln in enumerate(lines):
        yy = y0 + i * lh
        draw_text(c, ln, 6, yy + 26, f, "#000000", "center", outline_color="#000000", outline_w=40,
                  shadow=(0, 0, "#000000", 0.35, 14), alpha=0.35)
        for d in range(16, 0, -2):  # chunky 3-D extrude
            draw_text(c, ln, d * 0.45, yy + d, f, deep, "center", outline_color=INK, outline_w=36)
        draw_text(c, ln, 0, yy, f, INK, "center", outline_color=INK, outline_w=36)
        draw_text(c, ln, 0, yy, f, "#ffffff", "center", outline_color="#ffffff", outline_w=14)
        sh = lin(0, yy - size * 0.72, 0, yy, [cols[0], cols[1]])
        draw_text(c, ln, 0, yy, f, "#ffffff", "center", shader=sh)
        # glossy top highlight
        c.save()
        c.clipRect(skia.Rect.MakeLTRB(-2000, yy - size * 0.78, 2000, yy - size * 0.5))
        draw_text(c, ln, 0, yy, f, "#ffffff", "center", alpha=0.45)
        c.restore()
    c.restore()


def badge(c, num, virtue, accent):
    """Fruit badge with the episode number + virtue pill (top-left, same place every episode)."""
    x, y, r = 118, 116, 84
    c.drawCircle(x + 6, y + 10, r + 10, fill("#000000", alpha=0.3, blur=8))
    c.drawCircle(x, y, r + 10, fill(INK))
    c.drawCircle(x, y, r + 4, fill("#ffffff"))
    fxlib.fruit_shape(c, x, y + 6, r * 0.86, accent, True)
    f = font("title", 92)
    draw_text(c, str(num), x, y + 40, f, "#ffffff", "center", outline_color=INK, outline_w=16)
    vf = font("title", 54 if len(virtue) < 12 else 44)
    tw = vf.measureText(virtue)
    px, py, ph = x + r + 4, y - 36, 78
    path = skia.Path()
    path.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(px - 30, py, tw + 70, ph), ph / 2, ph / 2))
    c.drawPath(path, fill(INK))
    c.save()
    c.translate(0, -5)
    path2 = skia.Path()
    path2.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(px - 24, py + 6, tw + 58, ph - 12), ph / 2 - 6, ph / 2 - 6))
    c.drawPath(path2, fill(shader=lin(0, py, 0, py + ph, [mix(accent, "#ffffff", 0.25), shade(accent, -0.2)])))
    c.restore()
    draw_text(c, virtue, px + tw / 2 + 6, py + ph * 0.7, vf, "#ffffff", "center", outline_color=INK, outline_w=10)


def emote(c, kind, x, y, s=1.9):
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    fxlib.draw_emote(c, kind, 0, 0, 0.5)
    c.restore()


def rope_bridge(c, y0, sag, gap_x, part="deck"):
    """Rope bridge across the bottom of the frame (3/4 view). part='rails' goes behind the hero,
    part='deck' under the hero's feet; one board has snapped and is falling."""
    def deck_y(x):
        u = x / W
        return y0 + sag * 4 * u * (1 - u)
    if part == "rails":
        rail = skia.Path()
        rail.moveTo(-40, deck_y(-40) - 270)
        for x in range(-40, W + 60, 40):
            rail.lineTo(x, deck_y(x) - 270 + 22 * math.sin(math.pi * x / W))
        for x in range(30, W + 1, 170):
            yt = deck_y(x) - 270 + 22 * math.sin(math.pi * x / W)
            c.drawLine(x, yt, x, deck_y(x) - 10, stroke(INK, 11))
            c.drawLine(x, yt, x, deck_y(x) - 10, stroke("#d9b27a", 5))
        c.drawPath(rail, stroke(INK, 18))
        c.drawPath(rail, stroke("#d9b27a", 9))
        return
    step = 96
    for i, x in enumerate(range(-40, W + 80, step)):
        y = deck_y(x) + 4 * math.sin(i * 2.3)
        if abs(x - gap_x) < step / 2:
            c.drawRect(skia.Rect.MakeLTRB(x - 44, y - 16, x + 44, y + 40), fill("#1c3b5e", alpha=0.85))
            # the snapped board, tumbling down
            c.save()
            c.translate(x + 30, y + 118)
            c.rotate(38)
            c.drawPath(poly([(-46, -18), (46, -18), (50, 18), (-50, 18)]), fill(shader=lin(0, -18, 0, 18, ["#e7b97c", "#b07a42"])))
            c.drawPath(poly([(-46, -18), (46, -18), (50, 18), (-50, 18)]), stroke(INK, 6))
            c.drawPath(poly([(-6, -18), (6, 0), (-4, 18)], close=False), stroke(INK, 5))
            c.restore()
            for k in range(3):
                xx = x + 4 + k * 26
                c.drawLine(xx - 30, y + 30, xx - 40, y + 70, stroke("#ffffff", 8, 0.9))
            continue
        tilt = 4 * math.sin(i * 1.9)
        c.save()
        c.translate(x, y)
        c.rotate(tilt)
        top = poly([(-44, -18), (44, -18), (48, 18), (-48, 18)])
        c.drawPath(top, fill(shader=lin(0, -18, 0, 18, ["#f0c68a", "#c98f52"])))
        c.drawRect(skia.Rect.MakeLTRB(-48, 18, 48, 42), fill("#8a5427"))
        c.drawPath(top, stroke(INK, 5))
        c.drawRect(skia.Rect.MakeLTRB(-48, 18, 48, 42), stroke(INK, 5))
        c.drawLine(-28, -2, 24, -6, stroke("#8a5427", 3, 0.7))
        if abs(x - gap_x) < step * 1.5:   # cracks next to the gap
            c.drawPath(poly([(10 if x < gap_x else -10, -18), (0, 0), (12, 18)], close=False), stroke(INK, 4))
        c.restore()
    rope = skia.Path()
    rope.moveTo(-40, deck_y(-40) + 30)
    for x in range(-40, W + 60, 40):
        rope.lineTo(x, deck_y(x) + 30)
    c.drawPath(rope, stroke(INK, 12))
    c.drawPath(rope, stroke("#d9b27a", 5))


def lightning(c, x, y, s):
    pts = [(0, 0), (60, 0), (20, 120), (80, 120), (-30, 330), (10, 170), (-50, 170)]
    p = poly([(x + px * s, y + py * s) for px, py in pts])
    glow(c, x + 10 * s, y + 160 * s, 300 * s, "#fff3b0", 0.6)
    c.drawPath(p, stroke(INK, 14))
    c.drawPath(p, fill(shader=lin(0, y, 0, y + 330 * s, ["#ffffff", "#ffe066"])))


def mystery(c, x, y, s):
    """A hooded mystery helper with a lantern: curiosity without spoiling who it is."""
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    body = smooth_closed([(-120, 0), (-112, -170), (-90, -260), (-40, -310), (40, -310), (90, -260), (112, -170), (120, 0)])
    c.drawPath(body, fill(shader=lin(0, -310, 0, 0, ["#3a2a5c", "#1b1230"])))
    c.drawPath(body, stroke("#ffffff", 6, 0.35))
    for dx in (-30, 30):
        glow(c, dx, -215, 28, "#fff3b0", 0.8)
        c.drawOval(skia.Rect.MakeXYWH(dx - 12, -228, 24, 26), fill("#fff8d6"))
    c.restore()


def splash(c, x, y, s):
    rng = random.Random(5)
    for i in range(14):
        a = -math.pi / 2 + rng.uniform(-1.2, 1.2)
        d = rng.uniform(80, 220) * s
        dx, dy = x + math.cos(a) * d, y + math.sin(a) * d * 0.8
        r = rng.uniform(14, 30) * s
        drop = smooth_closed([(dx, dy - r * 1.6), (dx + r, dy), (dx, dy + r), (dx - r, dy)])
        c.drawPath(drop, fill(shader=rad(dx - r * 0.3, dy - r * 0.3, r * 1.4, ["#ffffff", "#7cc8ff", "#2e86de"])))
        c.drawPath(drop, stroke(INK, 3.5, 0.8))


# ------------------------------------------------------------------ per-episode art direction
EP = {
    1: dict(scene=("bakery", "day", "clear", "whole"), text=["OH NO!"]),
    2: dict(scene=("fair", "day", "clear", "whole"), text=["WOULD", "YOU PEEK?"]),
    3: dict(scene=("river", "day", "clear", "whole"), text=["SPOTS?!"]),
    4: dict(scene=("meadow", "night", "clear", "whole"), text=["WHO", "DID THIS?"]),
    5: dict(scene=("garden", "day", "clear", "whole"), text=["OOPS!", "FLOOD!"]),
    6: dict(scene=("hilltop", "day", "clear", "whole"), text=["WAIT", "FOR ME!"]),
    7: dict(scene=("river", "day", "clear", "wobbly"), text=["WILL IT", "HOLD?"]),
    8: dict(scene=("forest", "night", "storm", "whole"), text=["TOO", "SCARED?"]),
    9: dict(scene=("orchard", "sunset", "clear", "whole"), text=["SORRY,", "MAMA!"]),
    10: dict(scene=("virtue_tree", "sunset", "clear", "whole"), text=["WILL IT", "BLOOM?"]),
}


# ------------------------------------------------------------------ like / subscribe / share rail
RAIL_X = 1790          # centre of the right-hand button column (1920-wide canvas)


def _play(c, r):
    tri = skia.Path()
    tri.moveTo(-r * 0.32, -r * 0.42)
    tri.lineTo(r * 0.5, 0)
    tri.lineTo(-r * 0.32, r * 0.42)
    tri.close()
    c.drawPath(tri, fill("#ffffff"))
    c.drawPath(tri, stroke("#ffffff", r * 0.14))   # rounds the corners


def _share_arrow(c, r):
    """Curved 'share' arrow (shaft sweeping up-right into a big head)."""
    k = r / 60.0
    c.save()
    c.scale(k, k)
    shaft = skia.Path()
    shaft.moveTo(-36, 34)
    shaft.cubicTo(-34, -6, -8, -16, 16, -16)
    c.drawPath(shaft, stroke("#ffffff", 17))
    head = poly([(8, -44), (44, -14), (8, 16)])
    c.drawPath(head, fill("#ffffff"))
    c.drawPath(head, stroke("#ffffff", 8))
    c.restore()


def _bell(c, x, y, s):
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    body = skia.Path()
    body.moveTo(-22, 14)
    body.cubicTo(-20, -4, -20, -26, 0, -28)
    body.cubicTo(20, -26, 20, -4, 22, 14)
    body.close()
    c.drawCircle(0, 0, 34, fill(INK))
    c.drawCircle(0, 0, 29, fill("#ffd23f"))
    c.drawPath(body, fill(INK))
    c.drawCircle(0, 19, 6, fill(INK))
    c.drawLine(-26, 15, 26, 15, stroke(INK, 6))
    c.restore()


def _round_button(c, x, y, r, col, icon):
    c.drawCircle(x + 5, y + 12, r + 9, fill("#000000", alpha=0.35, blur=10))
    c.drawCircle(x, y, r + 12, fill(INK))
    c.drawCircle(x, y, r + 6, fill("#ffffff"))
    c.drawCircle(x, y, r, fill(shader=lin(x, y - r, x, y + r, [mix(col, "#ffffff", 0.3), col, shade(col, -0.25)])))
    gl = skia.Path()
    gl.addOval(skia.Rect.MakeLTRB(x - r * 0.62, y - r * 0.86, x + r * 0.62, y - r * 0.3))
    c.drawPath(gl, fill("#ffffff", alpha=0.28))
    c.save()
    c.translate(x, y)
    icon(c, r)
    c.restore()


def _label(c, text, x, y, size, col):
    f = font("title", size)
    tw = f.measureText(text)
    ph = size * 1.25
    rr = skia.Path()
    rr.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - tw / 2 - 20, y - ph / 2, tw + 40, ph), ph / 2, ph / 2))
    c.save()
    c.translate(4, 7)
    c.drawPath(rr, fill("#000000", alpha=0.3, blur=6))
    c.restore()
    c.drawPath(rr, fill(INK))
    inner = skia.Path()
    inner.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x - tw / 2 - 14, y - ph / 2 + 6, tw + 28, ph - 12),
                                         ph / 2 - 6, ph / 2 - 6))
    c.drawPath(inner, fill(col))
    draw_text(c, text, x, y + size * 0.36, f, "#ffffff", "center", outline_color=INK, outline_w=8)


def action_rail(c):
    """LIKE / SUBSCRIBE / SHARE stacked on the right edge, like the buttons beside a phone video.

    Kept above y~960 so YouTube's duration stamp (bottom-right) never covers them."""
    x = RAIL_X
    _round_button(c, x, 160, 78, "#2f7cff",
                  lambda k, r: cards.thumbs_up(k, -2, 6, r / 52, "#ffffff", ink="#1b3f8f"))
    _label(c, "LIKE", x, 278, 46, "#2f7cff")
    # subscribe: the biggest, with a bell and sparkles
    _round_button(c, x, 462, 98, "#ff2626", _play)
    _bell(c, x + 78, 386, 1.05)
    sparkles(c, [(x - 108, 375, 26), (x - 96, 540, 18)])
    _label(c, "SUBSCRIBE", x - 14, 602, 44, "#ff2626")
    _round_button(c, x, 776, 78, "#1fbf5b", _share_arrow)
    _label(c, "SHARE", x, 894, 46, "#1fbf5b")


def hero_and_props(c, num, accent):
    """Draw the episode's characters and story objects. Returns the hero head position."""
    if num == 1:
        sticker(c, lambda k: (burst(k, 1360, 800, 270, "#ffe066", n=13, rot=8),
                              prop(k, "honeypot_cracked", 1360, 975, 3.9, rot=-6)), outer=12, inner=7)
        sparkles(c, [(1180, 640, 34), (1560, 700, 26), (1540, 930, 22)])
        sticker(c, lambda k: char(k, "gigi", 600, 1170, 3.35, "surprised", arms=(62, 62), head_rot=-4,
                                  look=(0.55, 0.15), shock=1.0))
        emote(c, "exclaim", 830, 250)
        return 600, 420
    if num == 2:
        sticker(c, lambda k: (glow(k, 1430, 840, 260, "#fff1a6", 0.8), prop(k, "bell", 1430, 1010, 3.4)), outer=12, inner=7)
        sparkles(c, [(1290, 660, 30), (1600, 720, 34), (1520, 600, 20)])
        sticker(c, lambda k: char(k, "ruby", 600, 1150, 3.5, "sneaky", arms=(18, 64), head_rot=6, look=(0.95, 0.05),
                                  holding="scroll", hold_s=1.0))
        return 600, 430
    if num == 3:
        sticker(c, lambda k: char(k, "shelly", 1460, 1190, 2.05, "worried", arms=(44, 44), look=(-0.9, 0.0), facing=-1))
        emote(c, "heart", 1400, 640, 1.6)
        sticker(c, lambda k: char(k, "benny", 600, 1160, 3.05, "scared", arms=(70, 70), spots=True,
                                  look=(0.1, -0.1), shock=1.0))
        emote(c, "exclaim", 790, 200)
        return 600, 380
    if num == 4:
        mystery(c, 1390, 1060, 1.55)
        sticker(c, lambda k: (glow(k, 1570, 830, 120, "#ffd36b", 0.9), prop(k, "lantern", 1570, 900, 2.0)), outer=10, inner=6)
        sticker(c, lambda k: char(k, "gigi", 600, 1170, 3.35, "surprised", arms=(58, 58),
                                  look=(0.8, -0.1), shock=0.9))
        emote(c, "question", 830, 250)
        return 600, 420
    if num == 5:
        sticker(c, lambda k: (prop(k, "mud", 1400, 1030, 3.0), prop(k, "watering_can", 1400, 860, 3.2, rot=-28)), outer=12, inner=7)
        splash(c, 1330, 760, 1.6)
        sticker(c, lambda k: char(k, "benny", 600, 1160, 3.05, "surprised", arms=(72, 72),
                                  look=(0.7, 0.2), shock=1.0))
        emote(c, "sweat", 780, 200)
        return 600, 380
    if num == 6:
        sticker(c, lambda k: prop(k, "balloon", 1420, 1010, 0.82, rot=6), outer=12, inner=7)
        motion_lines(c, 440, 640, 4, 200, 90)
        sticker(c, lambda k: char(k, "cody", 640, 1150, 2.95, "worried", arms=(150, 40), legs=(28, -24),
                                  rot=-7, look=(0.9, -0.2), shock=0.9))
        emote(c, "sweat", 830, 200)
        return 640, 390
    if num == 7:
        water = skia.Path()
        water.moveTo(0, 900)
        for x in range(0, W + 41, 40):
            water.lineTo(x, 905 + 10 * math.sin(x / 70))
        water.lineTo(W, H)
        water.lineTo(0, H)
        water.close()
        c.drawPath(water, fill(shader=lin(0, 900, 0, H, ["#5ec8ff", "#1f6fd1"])))
        for i in range(9):
            wx, wy = 120 + i * 210, 990 + 40 * (i % 2)
            c.drawLine(wx, wy, wx + 90, wy, stroke("#ffffff", 7, 0.6))
        rope_bridge(c, 880, 50, 1180, part="rails")
        sticker(c, lambda k: rope_bridge(k, 880, 50, 1180), outer=8, inner=0.1, shadow=0.3)
        sticker(c, lambda k: char(k, "gigi", 640, 905, 2.4, "scared", arms=(98, 98), rot=7,
                                  look=(0.6, 0.45), shock=0.9))
        emote(c, "sweat", 830, 230)
        return 640, 420
    if num == 8:
        lightning(c, 1490, 480, 1.2)
        sticker(c, lambda k: char(k, "shelly", 620, 1180, 3.35, "scared", arms=(40, 52),
                                  look=(0.6, -0.3), holding="lantern", hold_s=1.25, shock=0.85))
        glow(c, 860, 760, 260, "#ffd36b", 0.55)
        emote(c, "exclaim", 840, 250)
        return 620, 430
    if num == 9:
        sticker(c, lambda k: char(k, "applewood", 1470, 1140, 1.1, "sad", look=(-0.6, 0.2), facing=-1), outer=12, inner=7)
        sticker(c, lambda k: char(k, "ruby", 600, 1150, 3.5, "sad", arms=(30, 46), tears=0.7,
                                  look=(0.6, 0.0), holding="invitation", hold_s=1.0))
        emote(c, "heart", 830, 260)
        return 600, 430
    if num == 10:
        bx, by = 1330, 820
        sc = type("S", (), {"blossom": (bx, by - 60)})()
        glow(c, bx, by, 400, "#fff1a6", 0.55)
        c.save()
        c.translate(bx, by)
        c.scale(2.1, 2.1)
        c.translate(-bx, -by)
        fxlib.draw_golden_blossom(c, sc, 1.25)
        c.restore()
        for i, col in enumerate(VIRTUE_COLORS):
            a = math.pi * (1.06 + 0.88 * i / 9)
            fxlib.fruit_shape(c, bx + math.cos(a) * 330, by + math.sin(a) * 280 + 200, 40, col, True)
        sticker(c, lambda k: char(k, "bo", 600, 1150, 2.45, "surprised", arms=(60, 60),
                                  look=(0.8, -0.4), shock=0.8))
        return 600, 360
    raise ValueError(num)


# ------------------------------------------------------------------ Series 2: The Fruit of the Spirit
# One strong face + one story object + two-line question, same grammar as Series 1, plus a
# gold "FRUIT OF THE SPIRIT" ribbon so the series is recognisable at a glance in a feed.
EP2 = {
    1: dict(scene=("forest", "day", "clear", "whole"), text=["WHO WILL", "STOP?"]),
    2: dict(scene=("meadow", "day", "cloudy", "whole"), text=["WORST", "DAY EVER?"]),
    3: dict(scene=("cottage", "night", "storm", "whole"), text=["CODY'S", "SECRET FEAR"]),
    4: dict(scene=("garden", "day", "clear", "whole"), text=["JUST ONE", "PEEK?!"]),
    5: dict(scene=("fair", "day", "clear", "whole"), text=["KIND", "TO HER?!"]),
    6: dict(scene=("orchard", "day", "clear", "whole"), text=["WIN OR", "HELP?"]),
    7: dict(scene=("meadow", "day", "rain", "whole"), text=["JUST SKIP", "ONCE?"]),
    8: dict(scene=("pond", "day", "clear", "whole"), text=["CODY,", "STOP!"]),
    9: dict(scene=("fair", "day", "clear", "whole"), text=["SPLASH FOR", "SPLASH?"]),
    10: dict(scene=("vine_arbor", "sunset", "clear", "whole"), text=["CAN IT BE", "SAVED?"]),
}


def series_ribbon(c, text="FRUIT OF THE SPIRIT"):
    """Gold ribbon under the badge: the series brand."""
    f = font("title", 40)
    tw = f.measureText(text)
    x0, y0, h = 46, 228, 62
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0 + 5, y0 + 8, tw + 64, h), 18, 18), fill("#000000", alpha=0.3, blur=6))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0 - 6, y0 - 6, tw + 76, h + 12), 22, 22), fill(INK))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, tw + 64, h), 18, 18),
                fill(shader=lin(0, y0, 0, y0 + h, ["#fff3b0", "#ffc531", "#e8961a"])))
    draw_text(c, text, x0 + 32 + tw / 2, y0 + h * 0.72, f, "#ffffff", "center", outline_color="#7a3d00", outline_w=8)


def broken_branch(c, x, y, s):
    """A snapped-off vine branch with drooping leaves (Series 2 finale)."""
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.rotate(-14)
    br = skia.Path()
    br.moveTo(-190, 10)
    br.cubicTo(-90, -30, 40, 30, 170, -10)
    c.drawPath(br, stroke("#3b2414", 40))
    c.drawPath(br, stroke("#7a4a26", 30))
    c.drawPath(br, stroke("#a86c3a", 8, 0.7))
    # jagged snapped end
    c.drawPath(poly([(160, -28), (196, -20), (182, -8), (204, 2), (176, 8), (160, 8)]), fill("#e9c58f"))
    for i, (lx, ang) in enumerate([(-130, 120), (-60, 70), (10, 115), (80, 65), (130, 110)]):
        c.save()
        c.translate(lx, -6 + 10 * math.sin(lx / 50))
        c.rotate(ang)
        leaf = skia.Path()
        leaf.moveTo(0, 0)
        leaf.cubicTo(20, -24, 70, -22, 96, 0)
        leaf.cubicTo(70, 22, 20, 24, 0, 0)
        c.drawPath(leaf, fill("#93a63c" if i % 2 else "#b4b24a"))
        c.drawPath(leaf, stroke("#3b2414", 5))
        c.drawLine(4, 0, 84, 0, stroke("#5c6b22", 3))
        c.restore()
    c.drawCircle(-150, 40, 22, fill("#8f5bd6"))
    c.drawCircle(-122, 54, 20, fill("#7d49c4"))
    c.drawCircle(-150, 40, 22, stroke("#3b2414", 4))
    c.drawCircle(-122, 54, 20, stroke("#3b2414", 4))
    c.restore()


def hero_and_props_s2(c, num, accent):
    if num == 1:      # Benny stuck in the mud; Brij's helping hand reaches in
        sticker(c, lambda k: prop(k, "mud", 640, 1080, 4.6), outer=10, inner=6)
        sticker(c, lambda k: char(k, "benny", 620, 1200, 2.9, "hurt", arms=(150, 150), rot=-8,
                                  look=(0.8, -0.5), tears=0.6), outer=17, inner=10)
        sticker(c, lambda k: char(k, "brij", 1430, 1180, 2.05, "worried", arms=(30, 150), look=(-0.9, 0.2),
                                  facing=-1), outer=13, inner=8)
        emote(c, "heart", 1250, 640, 1.5)
        emote(c, "question", 840, 260)
        return 620, 440
    if num == 2:      # Ruby, furious, and her snapped kite
        sticker(c, lambda k: (burst(k, 1400, 830, 250, "#ffe066", n=13, rot=10),
                              prop(k, "kite_broken", 1400, 900, 3.6, rot=-10)), outer=12, inner=7)
        sticker(c, lambda k: char(k, "ruby", 600, 1150, 3.45, "angry", arms=(90, 20), head_rot=-6,
                                  look=(0.9, 0.1)))
        emote(c, "anger", 820, 250)
        return 600, 430
    if num == 3:      # Cody, scared in the storm, clutching a lantern
        lightning(c, 1500, 470, 1.25)
        sticker(c, lambda k: char(k, "cody", 620, 1180, 3.2, "scared", arms=(40, 52), look=(0.6, -0.3),
                                  holding="lantern", hold_s=1.25, shock=0.9))
        glow(c, 860, 760, 260, "#ffd36b", 0.55)
        emote(c, "sweat", 840, 250)
        return 620, 430
    if num == 4:      # Gigi tempted to dig up her seed
        sticker(c, lambda k: (glow(k, 1420, 880, 220, "#c9ff9a", 0.7), prop(k, "seedling", 1420, 1000, 3.4)),
                outer=12, inner=7)
        sparkles(c, [(1290, 700, 30), (1580, 760, 24), (1520, 620, 20)])
        sticker(c, lambda k: char(k, "gigi", 600, 1170, 3.3, "sneaky", arms=(90, 60), head_rot=8,
                                  look=(0.95, 0.4)))
        emote(c, "question", 830, 250)
        return 600, 420
    if num == 5:      # Shelly, left out, with her painting
        sticker(c, lambda k: prop(k, "painting", 1420, 980, 2.6, rot=6), outer=12, inner=7)
        sticker(c, lambda k: char(k, "shelly", 600, 1170, 3.3, "hurt", arms=(30, 30), look=(0.7, 0.3),
                                  tears=0.7))
        emote(c, "tear", 820, 270)
        return 600, 420
    if num == 6:      # Gigi: the medal or the friend?
        sticker(c, lambda k: (glow(k, 1420, 820, 240, "#fff1a6", 0.8), prop(k, "medal", 1420, 900, 3.4)),
                outer=12, inner=7)
        sparkles(c, [(1290, 650, 30), (1590, 720, 32), (1540, 600, 20)])
        sticker(c, lambda k: char(k, "gigi", 600, 1170, 3.3, "worried", arms=(60, 30), head_rot=-6,
                                  look=(0.9, -0.1)))
        emote(c, "question", 830, 250)
        return 600, 420
    if num == 7:      # Benny in the rain, umbrella, a promise to keep
        sticker(c, lambda k: char(k, "benny", 620, 1160, 3.0, "worried", arms=(120, 40), look=(0.6, -0.3),
                                  holding="umbrella", hold_s=1.4))
        sticker(c, lambda k: (burst(k, 1420, 830, 220, "#9fd8ff", n=12, rot=6),
                              prop(k, "flowerpot", 1420, 980, 3.0, rot=4)), outer=12, inner=7)
        emote(c, "sweat", 820, 230)
        return 620, 400
    if num == 8:      # Cody about to grab the baby bird's nest
        sticker(c, lambda k: (glow(k, 1420, 860, 220, "#fff1a6", 0.7), prop(k, "nest", 1420, 940, 3.6)),
                outer=12, inner=7)
        sticker(c, lambda k: char(k, "cody", 640, 1170, 3.1, "angry", arms=(150, 120), rot=6,
                                  look=(0.95, 0.3)))
        emote(c, "exclaim", 1530, 620, 1.7)
        return 640, 410
    if num == 9:      # Ruby and her ruined painting
        sticker(c, lambda k: prop(k, "painting_ruined", 1420, 1000, 2.6, rot=-6), outer=12, inner=7)
        splash(c, 1330, 720, 1.4)
        sticker(c, lambda k: char(k, "ruby", 600, 1150, 3.45, "angry", arms=(150, 20), head_rot=-4,
                                  look=(0.9, 0.2)))
        emote(c, "anger", 820, 250)
        return 600, 430
    if num == 10:     # the broken branch on the Spirit Vine; all nine fruits glowing
        cols = [series.color(i, 2) for i in range(1, 10)]
        for i, col in enumerate(cols):
            a = math.pi * (1.08 + 0.84 * i / 8)
            fx, fy = 1330 + math.cos(a) * 300, 900 + math.sin(a) * 280
            glow(c, fx, fy, 80, col, 0.5)
            fxlib.fruit_shape(c, fx, fy, 46, col, True)
        sticker(c, lambda k: broken_branch(k, 1330, 860, 1.5), outer=12, inner=7)
        sticker(c, lambda k: char(k, "gigi", 600, 1170, 3.3, "worried", arms=(60, 60), look=(0.9, -0.2),
                                  head_rot=-5))
        emote(c, "question", 830, 250)
        return 600, 420
    raise ValueError(num)


def thumbnail_s2(path, out_dir, h, num):
    sid = int(h.get("SERIES", 2))
    cfg = EP2[num]
    col = series.color(num, sid)
    accent = series.accent(num, sid)
    setting, tm, wt, br = cfg["scene"]
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    bg = cards.scene_still(setting, tm, wt, br, blur=2.5)
    p = skia.Paint()
    night = tm == "night"
    p.setColorFilter(saturate(1.45 if not night else 1.25, 1.06 if not night else 1.45))
    c.save()
    c.translate(960, 540)
    c.scale(1.12, 1.12)
    c.translate(-960, -540)
    c.drawImage(bg, 0, 0, SAMPLING, p)
    c.restore()
    if wt in ("storm", "rain"):
        fxlib.draw_rain(c, 0.37, heavy=wt == "storm")
    hx, hy = 620, 420
    light = mix(col, "#ffffff", 0.55)
    sunburst(c, hx, hy, light, col, n=20, alpha=0.30 if not night else 0.22, rot=4)
    glow(c, hx, hy, 620, "#ffffff", 0.45 if not night else 0.3)
    c.drawPaint(fill(shader=rad(960, 520, 1250, [hexc("#000000", 0), hexc(shade(accent, -0.6), 0.15),
                                                 hexc(shade(accent, -0.75), 0.75)], [0, 0.6, 1])))
    hero_and_props_s2(c, num, accent)
    big_text(c, cfg["text"], 1235, 290, accent, maxw=690, max_size=235)
    badge(c, num, h["VIRTUE"].upper(), accent)
    series_ribbon(c)
    cards.logo(c, 205, 955, 0.48, 9.0, 0.0, tagline=False)
    action_rail(c)
    img = surf.makeImageSnapshot()
    small = skia.Surface(1280, 720)
    sc = small.getCanvas()
    sc.scale(1280 / W, 720 / H)
    sc.drawImage(img, 0, 0, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    base = os.path.join(out_dir, f"Virtue_Valley_S{sid:02d}E{num:02d}_thumbnail")
    simg = small.makeImageSnapshot()
    simg.save(base + ".png")
    simg.save(base + ".jpg", skia.kJPEG, 92)
    return base + ".jpg"


# ------------------------------------------------------------------ five seasons (SEASON: n)
# The storybook look (docs/SEASONS_PLAN.md §3): the printed folk-art set, a big mottled sun disc and
# soft halo behind the hero (no comic sunburst), a folk starburst flower behind the story object,
# printed characters and a light paper grain; no darkened page edge (kept as bright as Ep01-05).
SEASON_SAT, SEASON_BRIGHT = 1.03, 1.05
SEASON_NIGHT = (1.0, 1.2)
SEASON_LIGHT = "#fff1d6"
SEASON_TEXT = ("#fffaf0", "#f3c867")
SEASON_EMOTE = {"scared": "exclaim", "surprised": "exclaim", "worried": "question", "sneaky": "question",
                "thinking": "question", "guilty": "dots", "sad": "dots", "hurt": "dots", "angry": "dots",
                "loving": "heart", "happy": "star", "joyful": "star", "excited": "star", "proud": "star"}
SEASON_HERO_S = {"benny": 2.75, "bo": 2.9, "clover": 3.0, "brij": 2.9, "cody": 3.0, "applewood": 2.9}  # tall ones
SEASON_OPEN = {"scared": (0.75, 0.9), "surprised": (0.8, 1.0), "worried": (0.25, 0.4), "excited": (0.7, 0.3),
               "joyful": (0.7, 0.3), "happy": (0.5, 0.2), "angry": (0.4, 0.0)}


def season_look(h):
    """ENGINE 4 sets and grade for five-season episodes; the older look for everything else."""
    import render
    render.set_look("SEASON" in h)


def two_lines(text):
    """'WHO CRACKED IT?' -> ['WHO', 'CRACKED IT?'] (most even split)."""
    w = text.split()
    if len(w) < 2:
        return [text]
    best = min(range(1, len(w)), key=lambda i: abs(len(" ".join(w[:i])) - len(" ".join(w[i:]))))
    return [" ".join(w[:best]), " ".join(w[best:])]


def season_scene(c, h, num, tm="day", zoom=1.12, hero_k=1.0, with_prop=True, hero_x=600):
    """Backdrop, light, hero, story object and words for a five-season thumbnail (no chrome)."""
    sid = int(h["SERIES"])
    series.set_active(sid)
    accent = series.accent(num, sid)
    setting = h.get("THUMB_SETTING", series.cfg(sid)["hub"]).strip() or series.cfg(sid)["hub"]
    night = tm == "night"
    classic = not cards.ART4
    bg = cards.scene_still(setting, tm, "clear", "whole", blur=2.5 if classic else 1.2)
    p = skia.Paint()
    if classic:         # the first episodes' thumbnails: a bright, saturated scene
        p.setColorFilter(saturate(1.45 if not night else 1.25, 1.06 if not night else 1.45))
    else:
        p.setColorFilter(saturate(*(SEASON_NIGHT if night else (SEASON_SAT, SEASON_BRIGHT))))
    c.save()
    c.translate(960, 540)
    c.scale(zoom, zoom)
    c.translate(-960, -540)
    c.drawImage(bg, 0, 0, SAMPLING, p)
    c.restore()
    if classic:
        return season_front(c, h, num, accent, night, hero_k, with_prop, hero_x)
    import texture
    hx, hy = hero_x, 420
    warm = mix(accent, SEASON_LIGHT, 0.6)
    # a big printed sun (or moon) disc with a soft halo behind the hero, in the storybook way
    # (a clean, bright disc like the sets' sun; no darkened page edge: the client wants the Ep02 brightness)
    glow(c, hx, hy - 40, 700, SEASON_LIGHT, 0.4 if not night else 0.28)
    texture.sun_disc(c, hx, hy - 40, 330, "#ffd34a" if not night else "#f3ead0",
                     "#f7a531" if not night else "#cfc3a0", "#fff6d2", seed=num, tex=0.24)
    pid = h.get("THUMB_PROP", "none").strip()
    if with_prop and pid != "none":
        def _flower(k):         # a folk starburst flower behind the story object
            texture.star_flower(k, 1330, 840, 225, mix("#ffcf45", accent, 0.3), center=mix(accent, "#5a3a2a", 0.2),
                                n=14, inner=0.62, ring="#fff4c8")
            prop(k, pid, 1330, 900, 3.2, rot=-8)
        sticker(c, _flower, outer=12, inner=7, shadow=0.3)
    cid = h.get("THUMB_CHAR", "gigi").strip()
    cid = cid if cid in CAST else "gigi"
    emo = h.get("THUMB_EMOTION", "happy").strip()
    hero_s = SEASON_HERO_S.get(cid, 3.3) * hero_k
    mo, mr = SEASON_OPEN.get(emo, (0.3, 0.2))
    sticker(c, lambda k: char(k, cid, hx, 1160, hero_s, emo, mouth=mo, mround=mr, arms=(40, 40),
                              look=(0.8, -0.15), shock=0.6 if emo in ("scared", "surprised") else 0.0), shadow=0.3)
    emote(c, SEASON_EMOTE.get(emo, "sparkle"), hx + 230, 240)
    big_text(c, two_lines(h.get("THUMB_TEXT", h.get("TITLE", "")).upper()), 1235, 290, accent, maxw=690,
             max_size=235, cols=SEASON_TEXT)
    return accent


def prop_fit(pid, s=3.2, box=430):
    """Scale and centre offset that fit a story object inside its starburst (some props, like the
    balloon or the wagon, are far bigger than a honey pot at the same scale)."""
    import numpy as np
    surf = skia.Surface(1600, 1600)
    k = surf.getCanvas()
    k.clear(skia.ColorTRANSPARENT)
    prop(k, pid, 800, 800, 1.0)
    a = surf.makeImageSnapshot().toarray()[:, :, 3]
    ys, xs = np.nonzero(a > 8)
    if len(xs) == 0:
        return s, 0.0, 0.0
    w, hh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
    s = min(s, box / max(w, hh))
    cx, cy = (xs.min() + xs.max()) / 2 - 800, (ys.min() + ys.max()) / 2 - 800
    return s, cx * s, cy * s


def season_front(c, h, num, accent, night, hero_k=1.0, with_prop=True, hero_x=600):
    """The classic thumbnail front (as Ep01-10): a comic sunburst and glow behind the hero, a vignette
    in the virtue colour, the story object on a yellow starburst sticker, big words."""
    hx, hy = hero_x, 420
    light = mix(accent, "#ffffff", 0.55)
    sunburst(c, hx, hy, light, accent, n=20, alpha=0.30 if not night else 0.22, rot=4)
    glow(c, hx, hy, 620, "#ffffff", 0.45 if not night else 0.3)
    c.drawPaint(fill(shader=rad(960, 520, 1250, [hexc("#000000", 0), hexc(shade(accent, -0.6), 0.15),
                                                 hexc(shade(accent, -0.75), 0.75)], [0, 0.6, 1])))
    pid = h.get("THUMB_PROP", "none").strip()
    if with_prop and pid != "none":
        ps, ox, oy = prop_fit(pid)
        sticker(c, lambda k: (burst(k, 1360, 820, 240, "#ffe066", n=13, rot=8),
                              prop(k, pid, 1360 - ox, 830 - oy, ps, rot=-8)), outer=14, inner=8)
    cid = h.get("THUMB_CHAR", "gigi").strip()
    cid = cid if cid in CAST else "gigi"
    emo = h.get("THUMB_EMOTION", "happy").strip()
    hero_s = SEASON_HERO_S.get(cid, 3.3) * hero_k
    mo, mr = SEASON_OPEN.get(emo, (0.3, 0.2))
    sticker(c, lambda k: char(k, cid, hx, 1160, hero_s, emo, mouth=mo, mround=mr, arms=(40, 40),
                              look=(0.8, -0.15), shock=0.6 if emo in ("scared", "surprised") else 0.0))
    emote(c, SEASON_EMOTE.get(emo, "sparkle"), hx + 230, 240)
    big_text(c, two_lines(h.get("THUMB_TEXT", h.get("TITLE", "")).upper()), 1235, 290, accent, maxw=690,
             max_size=235)
    return accent


def thumbnail_season(h, out_dir, num):
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    accent = season_scene(c, h, num)
    badge(c, num, h["VIRTUE"].upper(), accent)
    cards.logo(c, 205, 955, 0.48, 9.0, 0.0, tagline=False)
    action_rail(c)
    if cards.ART4:
        import texture
        texture.draw_paper_grain(c, texture.PAPER_STRENGTH)
    img = surf.makeImageSnapshot()
    small = skia.Surface(1280, 720)
    sc = small.getCanvas()
    sc.scale(1280 / W, 720 / H)
    sc.drawImage(img, 0, 0, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    base = os.path.join(out_dir, f"Virtue_Valley_S{int(h['SEASON'])}E{num:02d}_thumbnail")
    simg = small.makeImageSnapshot()
    simg.save(base + ".png")
    simg.save(base + ".jpg", skia.kJPEG, 92)
    return base + ".jpg"


def thumbnail(path, out_dir):
    ep, _errs = parse(path)
    h = ep.header
    num = int(h["EPISODE"])
    season_look(h)
    if "SEASON" in h:
        return thumbnail_season(h, out_dir, num)
    if int(h.get("SERIES", 1) or 1) > 1:
        series.set_active(int(h["SERIES"]))
        return thumbnail_s2(path, out_dir, h, num)
    cfg = EP[num]
    col = VIRTUE_COLORS[num - 1]
    accent = col if col != "#dde8ff" else "#8aa6e8"
    setting, tm, wt, br = cfg["scene"]
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    # 1. bright, saturated scene, slightly soft so the hero pops
    bg = cards.scene_still(setting, tm, wt, br, blur=2.5)
    p = skia.Paint()
    night = tm == "night"
    p.setColorFilter(saturate(1.45 if not night else 1.25, 1.06 if not night else 1.45))
    c.save()
    c.translate(960, 540)
    c.scale(1.12, 1.12)
    c.translate(-960, -540)
    c.drawImage(bg, 0, 0, SAMPLING, p)
    c.restore()
    if wt == "storm":
        fxlib.draw_rain(c, 0.37, heavy=True)
    # 2. comic sunburst from behind the hero + vignette in the virtue colour
    hx, hy = {6: (640, 390)}.get(num, (600, 420))
    light = mix(accent, "#ffffff", 0.55)
    sunburst(c, hx, hy, light, accent, n=20, alpha=0.30 if not night else 0.22, rot=4)
    glow(c, hx, hy, 620, "#ffffff", 0.45 if not night else 0.3)
    c.drawPaint(fill(shader=rad(960, 520, 1250, [hexc("#000000", 0), hexc(shade(accent, -0.6), 0.15),
                                                 hexc(shade(accent, -0.75), 0.75)], [0, 0.6, 1])))
    # 3. characters + story objects
    hero_and_props(c, num, accent)
    # 4. words
    tx = {7: 1275}.get(num, 1235)
    big_text(c, cfg["text"], tx, 290 if num != 6 else 270, accent, maxw=690 if num != 7 else 640, max_size=235)
    # 5. branding (top-left badge, bottom-left logo; bottom-right left clear for the duration stamp)
    badge(c, num, h["VIRTUE"].upper(), accent)
    c.save()
    c.translate(0, 0)
    cards.logo(c, 205, 955, 0.48, 9.0, 0.0, tagline=False)
    c.restore()
    # 6. like / subscribe / share column on the right edge
    action_rail(c)
    img = surf.makeImageSnapshot()
    small = skia.Surface(1280, 720)
    sc = small.getCanvas()
    sc.scale(1280 / W, 720 / H)
    sc.drawImage(img, 0, 0, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    base = os.path.join(out_dir, f"Virtue_Valley_Ep{num:02d}_thumbnail")
    simg = small.makeImageSnapshot()
    simg.save(base + ".png")
    simg.save(base + ".jpg", skia.kJPEG, 92)
    return base + ".jpg"


if __name__ == "__main__":
    out = os.path.join(ROOT, "output")
    if len(sys.argv) > 1 and sys.argv[1] == "--out":
        out = sys.argv[2]
        sys.argv = sys.argv[:1] + sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    paths = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, "scripts", "ep*.vvs")))
    for p in paths:
        print(thumbnail(p, out))
