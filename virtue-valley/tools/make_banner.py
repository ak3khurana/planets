#!/usr/bin/env python3
"""YouTube channel art: a 2560x1440 banner (logo and words inside the 1235x338 safe area that every
device shows; the cast in the 1546x423 desktop strip; the full valley for TV), and an 800x800
profile picture. Everything is drawn as vectors at full size, so it stays crisp.

usage: make_banner.py   ->  branding/channel_banner_2560x1440.png/.jpg, branding/channel_banner_guides.jpg,
                            branding/profile_picture_800.png
"""
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))
sys.path.insert(0, HERE)

import skia  # noqa: E402

import cards  # noqa: E402
import fxlib  # noqa: E402
import series  # noqa: E402
from art import draw_text, fill, font, glow, hexc, lin, mix, rad, shade, smooth_closed, stroke  # noqa: E402
from make_watermarks import heart_apple, sprout  # noqa: E402

OUT = os.path.join(ROOT, "branding")
BW, BH = 2560, 1440
SAFE = (BW / 2 - 1235 / 2, BH / 2 - 338 / 2, BW / 2 + 1235 / 2, BH / 2 + 338 / 2)     # all devices
DESK = (BW / 2 - 1546 / 2, BH / 2 - 423 / 2, BW / 2 + 1546 / 2, BH / 2 + 423 / 2)     # desktop max
INK = "#3a1f4d"


def cloud(c, x, y, s, a=1.0):
    p = skia.Path()
    for (bx, by, r) in ((-70, 0, 52), (-20, -34, 66), (44, -22, 56), (90, 4, 42), (10, 8, 58)):
        p.addCircle(x + bx * s, y + by * s, r * s)
    p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x - 112 * s, y - 8 * s, x + 128 * s, y + 46 * s), 26 * s, 26 * s))
    p = skia.Op(p, skia.Path(), skia.PathOp.kUnion_PathOp) or p
    c.save(); c.translate(0, 10 * s)
    c.drawPath(p, fill("#9fc6e8", alpha=0.35 * a))
    c.restore()
    c.drawPath(p, fill(shader=lin(0, y - 100 * s, 0, y + 46 * s, ["#ffffff", "#eef6ff"]), alpha=a))


def hills(c, base, amp, freq, phase, cols, bottom=BH):
    p = skia.Path()
    p.moveTo(-20, bottom)
    for i in range(0, 129):
        x = -20 + (BW + 40) * i / 128
        p.lineTo(x, base - amp * (0.55 * math.sin(x / freq + phase) + 0.45 * math.sin(x / (freq * 0.47) + phase * 2.3)))
    p.lineTo(BW + 20, bottom)
    p.close()
    c.drawPath(p, fill(shader=lin(0, base - amp, 0, base + 220, cols)))
    return p


def mountains(c, base):
    rnd = random.Random(11)
    peaks = []
    x = -100
    while x < BW + 200:
        peaks.append((x, base - rnd.uniform(170, 300)))
        x += rnd.uniform(220, 330)
    p = skia.Path(); p.moveTo(-100, base + 40)
    for i, (px, py) in enumerate(peaks):
        p.lineTo(px, py)
        if i + 1 < len(peaks):
            nx = (px + peaks[i + 1][0]) / 2
            p.lineTo(nx, base - rnd.uniform(40, 110))
    p.lineTo(BW + 200, base + 40); p.close()
    c.drawPath(p, fill(shader=lin(0, base - 300, 0, base, ["#a7b7e8", "#c7d3f4"])))
    for (px, py) in peaks:     # snow caps
        cap = skia.Path()
        cap.moveTo(px, py); cap.lineTo(px - 46, py + 62); cap.lineTo(px - 18, py + 52); cap.lineTo(px, py + 70)
        cap.lineTo(px + 20, py + 50); cap.lineTo(px + 46, py + 62); cap.close()
        c.drawPath(cap, fill("#ffffff", alpha=0.92))


def round_tree(c, x, y, s, fruits=None):
    c.drawPath(smooth_closed([(x - 22 * s, y), (x - 14 * s, y - 120 * s), (x + 14 * s, y - 120 * s), (x + 22 * s, y)], 0.2),
               fill("#8a5a32"))
    for (bx, by, r, col) in ((-70, -170, 80, "#3e9a4a"), (60, -175, 84, "#3e9a4a"), (0, -230, 96, "#4fb35a"),
                             (-40, -140, 70, "#45a851"), (46, -138, 70, "#45a851"), (-6, -186, 90, "#58bf62")):
        c.drawCircle(x + bx * s, y + by * s, r * s, fill(col))
    for (bx, by) in ((-40, -250), (30, -210), (-80, -170), (70, -160)):
        c.drawCircle(x + bx * s, y + by * s, 12 * s, fill("#7fd36b", alpha=0.5))
    if fruits:
        for (fx, fy), col in zip(((-70, -190), (-10, -270), (60, -220), (-30, -150), (40, -150), (90, -180), (-100, -150),
                                  (10, -200), (-50, -230), (70, -120)), fruits):
            glow(c, x + fx * s, y + fy * s, 30 * s, col, 0.5)
            fxlib.fruit_shape(c, x + fx * s, y + fy * s, 15 * s, col, True)


def flower(c, x, y, r, col):
    for k in range(5):
        a = k * math.pi * 2 / 5
        c.drawCircle(x + math.cos(a) * r, y + math.sin(a) * r, r * 0.75, fill(col))
    c.drawCircle(x, y, r * 0.6, fill("#ffd23f"))


def scene(c):
    # sky + sun + rays (behind the logo)
    c.drawPaint(fill(shader=lin(0, 0, 0, 980, ["#4fb0ff", "#8fd0ff", "#ffe8bf"], [0, 0.55, 1])))
    sx, sy = BW / 2, 700
    c.save()
    for k in range(24):
        c.save(); c.translate(sx, sy); c.rotate(k * 15 + 4)
        ray = skia.Path(); ray.moveTo(0, 0); ray.lineTo(-90, -1700); ray.lineTo(90, -1700); ray.close()
        c.drawPath(ray, fill("#fff6d0", alpha=0.16 if k % 2 == 0 else 0.0))
        c.restore()
    c.restore()
    glow(c, sx, sy, 760, "#fff3c4", 0.85)
    for (x, y, s, a) in ((260, 210, 1.5, 1), (720, 120, 1.0, 0.95), (1900, 150, 1.25, 1), (2360, 300, 1.1, 0.95),
                         (520, 440, 0.8, 0.9), (2080, 470, 0.85, 0.9), (1300, 110, 0.7, 0.8)):
        cloud(c, x, y, s, a)
    mountains(c, 900)
    hills(c, 930, 40, 260, 0.4, ["#9fdc7c", "#7cc95f"])
    # far village
    rnd = random.Random(5)
    for x in (430, 560, 1980, 2130, 2240):
        y = 925 - 20 * math.sin(x / 260 + 0.4)
        c.drawRect(skia.Rect.MakeLTRB(x - 18, y - 22, x + 18, y), fill("#fff3e0"))
        roof = skia.Path(); roof.moveTo(x - 24, y - 20); roof.lineTo(x, y - 40); roof.lineTo(x + 24, y - 20); roof.close()
        c.drawPath(roof, fill(rnd.choice(["#e8504a", "#3d8bff", "#9b6bff"])))
    hills(c, 1010, 46, 340, 1.7, ["#7cc95f", "#5db34a"])
    # the Virtue Tree (left) and an apple tree (right): visible on TVs and wide screens
    round_tree(c, 300, 1020, 1.55, series.cfg(11)["colors"][:10])
    round_tree(c, 2270, 1030, 1.35, ["#e8504a", "#ff6b5a", "#e8504a", "#d94238", "#ff6b5a", "#e8504a", "#d94238"])
    rnd = random.Random(21)
    for x in list(range(-40, 980, 150)) + list(range(1620, BW + 60, 150)):
        y = 1104 + rnd.uniform(-8, 8)
        for (bx, by, r) in ((-34, 0, 40), (0, -22, 50), (36, 0, 40)):
            c.drawCircle(x + bx, y + by, r, fill("#3f9a3f"))
            c.drawCircle(x + bx - r * 0.3, y + by - r * 0.35, r * 0.35, fill("#5dbb57", alpha=0.6))
    hills(c, 1110, 30, 420, 2.9, ["#5db34a", "#3f9a3f"])
    # winding path
    path = skia.Path()
    path.moveTo(1180, BH); path.cubicTo(1230, 1300, 1380, 1230, 1300, 1120); path.lineTo(1260, 1120)
    path.cubicTo(1320, 1230, 1150, 1300, 1080, BH); path.close()
    c.drawPath(path, fill("#e9cf9a"))
    rnd = random.Random(9)
    for k in range(70):
        x = rnd.uniform(0, BW)
        y = rnd.uniform(1150, BH - 10)
        flower(c, x, y, rnd.uniform(5, 9), rnd.choice(["#ff8fb0", "#ffffff", "#c79bff", "#ffb35c"]))


def arbor(c, x, y, s):
    """A small Spirit Vine arbor with the nine fruits glowing."""
    for px in (-130, 130):
        c.drawRect(skia.Rect.MakeLTRB(x + (px - 12) * s, y - 300 * s, x + (px + 12) * s, y), fill("#8a5a32"))
    c.drawRect(skia.Rect.MakeLTRB(x - 170 * s, y - 318 * s, x + 170 * s, y - 290 * s), fill("#7a4c28"))
    c.drawPath(skia.Path().moveTo(x - 130 * s, y).cubicTo(x - 170 * s, y - 120 * s, x - 90 * s, y - 220 * s, x - 120 * s, y - 300 * s),
               stroke("#5e3a1e", 16 * s))
    rnd = random.Random(4)
    for k in range(26):
        lx = x + rnd.uniform(-170, 170) * s
        ly = y + rnd.uniform(-340, -280) * s
        c.drawCircle(lx, ly, rnd.uniform(18, 30) * s, fill(rnd.choice(["#3e9a4a", "#4fb35a", "#58bf62"])))
    for i, col in enumerate(series.cfg(2)["colors"][:9]):
        fx = x + (-120 + i * 30) * s
        fy = y - (250 if i % 2 else 225) * s
        c.drawLine(fx, y - 290 * s, fx, fy - 14 * s, stroke("#5e3a1e", 2 * s))
        glow(c, fx, fy, 34 * s, col, 0.6)
        fxlib.fruit_shape(c, fx, fy, 14 * s, col, True)


def cast(c):
    """Four friends either side of the title, standing on the hill line at the bottom of the desktop strip."""
    feet = 912
    left = [("clover", 585, 0.66, "happy", 1), ("bo", 708, 0.72, "happy", 1), ("gigi", 824, 0.62, "excited", 1),
            ("shelly", 918, 0.6, "happy", 1)]
    right = [("ruby", 1642, 0.62, "happy", -1), ("benny", 1740, 0.6, "excited", -1), ("cody", 1840, 0.62, "happy", -1),
             ("brij", 1950, 0.62, "happy", -1)]
    # Pip the chick in front (desktop strip); Miss Olive perched in the Virtue Tree (wide screens)
    left.append(("pip", 772, 0.5, "excited", 1))
    for (cid, x, s, emo, facing) in left + right:
        c.drawOval(skia.Rect.MakeLTRB(x - 52 * s / 0.62, feet - 8, x + 52 * s / 0.62, feet + 10), fill("#2f6b2a", alpha=0.25))
        cards.draw_char(c, cid, x, feet, s, 0.35, emo, facing=facing, look=(0.25 * facing, -0.05),
                        wave=cid in ("gigi", "benny", "pip"), phase=x / 300)
    cards.draw_char(c, "olive", 330, 835, 0.5, 0.35, "happy", facing=1, look=(0.3, 0.0), wave=True, phase=1.0)


def words(c):
    cx = BW / 2
    glow(c, cx, 640, 420, "#ffffff", 0.55)
    cards.logo(c, cx, 640, 0.6, 9.0, 0.0, tagline=False)
    draw_text(c, "Stories that grow good hearts", cx, 810, font("fredoka", 42, 700), "#ffffff", "center",
              outline_color=INK, outline_w=10, shadow=(0, 5, "#1a1028", 0.35, 3))
    # little pill: what the channel is
    f = font("fredoka", 30, 700)
    txt = "Honesty  •  Kindness  •  Courage"
    tw = f.measureText(txt)
    rr = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(cx - tw / 2 - 26, 838, cx + tw / 2 + 26, 884), 23, 23)
    c.drawRRect(rr, fill("#2f8f46", alpha=0.92))
    c.drawRRect(rr, stroke("#ffffff", 3))
    draw_text(c, txt, cx, 872, f, "#ffffff", "center")


def banner():
    surf = skia.Surface(BW, BH)
    c = surf.getCanvas()
    scene(c)
    cast(c)
    words(c)
    img = surf.makeImageSnapshot()
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, "channel_banner_2560x1440.png"))
    img.save(os.path.join(OUT, "channel_banner_2560x1440.jpg"), skia.kJPEG, 93)
    # a guide copy with the safe areas marked
    c.drawRect(skia.Rect.MakeLTRB(*DESK), stroke("#ff3d7f", 6))
    c.drawRect(skia.Rect.MakeLTRB(*SAFE), stroke("#ffe14d", 6))
    draw_text(c, "desktop (1546x423)", DESK[0] + 12, DESK[1] - 14, font("fredoka", 34, 700), "#ff3d7f")
    draw_text(c, "every device (1235x338)", SAFE[0] + 12, SAFE[3] + 40, font("fredoka", 34, 700), "#ffe14d")
    surf.makeImageSnapshot().save(os.path.join(OUT, "channel_banner_guides.jpg"), skia.kJPEG, 88)


def profile_picture():
    S = 800
    surf = skia.Surface(S, S)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    clip = skia.Path(); clip.addCircle(S / 2, S / 2, S / 2)
    c.save(); c.clipPath(clip, doAntiAlias=True)
    c.drawPaint(fill(shader=lin(0, 0, 0, S, ["#4fb0ff", "#9fd8ff", "#ffe8bf"])))
    for k in range(16):
        c.save(); c.translate(S / 2, S * 0.56); c.rotate(k * 22.5)
        ray = skia.Path(); ray.moveTo(0, 0); ray.lineTo(-60, -700); ray.lineTo(60, -700); ray.close()
        c.drawPath(ray, fill("#fff6d0", alpha=0.22 if k % 2 == 0 else 0))
        c.restore()
    glow(c, S / 2, S * 0.5, 330, "#fff3c4", 0.9)
    p = skia.Path(); p.moveTo(0, S)
    for i in range(0, 41):
        x = S * i / 40
        p.lineTo(x, S * 0.74 - 34 * math.sin(i / 40 * math.pi * 1.3 + 0.3))
    p.lineTo(S, S); p.close()
    c.drawPath(p, fill(shader=lin(0, S * 0.68, 0, S, ["#8fd46e", "#4fae45"])))
    heart_apple(c, S / 2, S * 0.5, 210)
    c.restore()
    c.drawCircle(S / 2, S / 2, S / 2 - 14, stroke("#ffffff", 22))
    surf.makeImageSnapshot().save(os.path.join(OUT, "profile_picture_800.png"))


def profile_character(cid, name, emo="happy", s=1.25, feet=1130, bg=("#4fb0ff", "#9fd8ff", "#ffe8bf")):
    """A profile-picture option: one friend, big and smiling, in the valley's sunny circle."""
    S = 800
    surf = skia.Surface(S, S)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    clip = skia.Path(); clip.addCircle(S / 2, S / 2, S / 2)
    c.save(); c.clipPath(clip, doAntiAlias=True)
    c.drawPaint(fill(shader=lin(0, 0, 0, S, list(bg))))
    for k in range(16):
        c.save(); c.translate(S / 2, S * 0.5); c.rotate(k * 22.5)
        ray = skia.Path(); ray.moveTo(0, 0); ray.lineTo(-60, -700); ray.lineTo(60, -700); ray.close()
        c.drawPath(ray, fill("#fff6d0", alpha=0.22 if k % 2 == 0 else 0))
        c.restore()
    glow(c, S / 2, S * 0.45, 330, "#fff3c4", 0.9)
    p = skia.Path(); p.moveTo(0, S)
    for i in range(0, 41):
        x = S * i / 40
        p.lineTo(x, S * 0.8 - 30 * math.sin(i / 40 * math.pi * 1.3 + 0.3))
    p.lineTo(S, S); p.close()
    c.drawPath(p, fill(shader=lin(0, S * 0.74, 0, S, ["#8fd46e", "#4fae45"])))
    cards.draw_char(c, cid, S / 2, feet, s, 0.5, emo, facing=1, look=(0.0, 0.05), wave=True, phase=0.6)
    c.restore()
    c.drawCircle(S / 2, S / 2, S / 2 - 14, stroke("#ffffff", 22))
    surf.makeImageSnapshot().save(os.path.join(OUT, f"profile_picture_800_{name}.png"))


def profile_logo():
    """A profile-picture option: the Virtue Valley title itself on the sunny sky."""
    S = 800
    surf = skia.Surface(S, S)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    clip = skia.Path(); clip.addCircle(S / 2, S / 2, S / 2)
    c.save(); c.clipPath(clip, doAntiAlias=True)
    c.drawPaint(fill(shader=lin(0, 0, 0, S, ["#4fb0ff", "#9fd8ff", "#ffe8bf"])))
    glow(c, S / 2, S * 0.5, 360, "#fff3c4", 0.9)
    p = skia.Path(); p.moveTo(0, S)
    for i in range(0, 41):
        x = S * i / 40
        p.lineTo(x, S * 0.8 - 30 * math.sin(i / 40 * math.pi * 1.3 + 0.3))
    p.lineTo(S, S); p.close()
    c.drawPath(p, fill(shader=lin(0, S * 0.74, 0, S, ["#8fd46e", "#4fae45"])))
    cards.logo(c, S / 2, S * 0.5, 1.0, 9.0, 0.0, tagline=False)
    c.restore()
    c.drawCircle(S / 2, S / 2, S / 2 - 14, stroke("#ffffff", 22))
    surf.makeImageSnapshot().save(os.path.join(OUT, "profile_picture_800_logo.png"))


if __name__ == "__main__":
    banner()
    profile_picture()
    profile_character("gigi", "gracie", "happy", s=3.0, feet=1150)
    profile_character("pip", "pip", "excited", s=4.0, feet=900)
    profile_logo()
    print("ok")
