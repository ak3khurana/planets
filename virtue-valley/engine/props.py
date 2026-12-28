"""Props: drawn with origin at bottom-centre (resting point), facing the viewer."""
import math
import random

import skia

from art import (blob, ellipse, fill, glow, lin, oval_path, poly, rad, rrect_path, shade, smooth_closed,
                 smooth_open, soft_shadow, stroke, draw_text, font)

INK = "#2b2233"
SIZE = {  # approx height, used for hand-holding scale and placement
    "balloon": 620, "sign": 170, "chart": 200, "wagon": 120, "wagon_broken": 110, "sunflowers": 190,
    "sack": 110, "basket": 80, "honeypot": 90, "honeypot_cracked": 90, "honeypot_golden": 90,
}


def _pot(c, body_col, rim_col, crack=False, gold=False, t=0.0):
    p = smooth_closed([(-34, 0), (-44, -30), (-40, -62), (-26, -76), (26, -76), (40, -62), (44, -30), (34, 0)])
    c.drawPath(p, fill(shader=rad(-14, -50, 70, [shade(body_col, 0.3), body_col, shade(body_col, -0.3)])))
    c.drawPath(rrect_path(-30, -88, 60, 16, 6), fill(rim_col))
    c.drawPath(rrect_path(-30, -88, 60, 16, 6), stroke(INK, 2.4, 0.8))
    c.drawPath(smooth_open([(-38, -40), (-20, -46), (0, -40), (20, -46), (38, -40)]), stroke("#ffffff", 3, 0.6))
    for k in range(3):
        c.drawCircle(-18 + k * 18, -26, 4, fill("#ffffff", alpha=0.7))
    c.drawPath(p, stroke(INK, 3, 0.85))
    if crack or gold:
        cr = smooth_open([(-6, -86), (4, -66), (-8, -48), (8, -30), (-2, -10), (6, 0)], 0.2)
        if gold:
            c.drawPath(cr, stroke("#ffd54f", 6))
            c.drawPath(cr, stroke("#fff3b0", 2.4))
            glow(c, 0, -44, 70 + 6 * math.sin(t * 3), "#ffd54f", 0.35)
        else:
            c.drawPath(cr, stroke("#1a1020", 4))
            c.drawPath(smooth_open([(4, -66), (20, -58), (30, -62)]), stroke("#1a1020", 3))
            c.save(); c.translate(56, -6); c.rotate(24)
            c.drawPath(poly([(-12, 0), (12, 0), (4, -16)]), fill(body_col))
            c.drawPath(poly([(-12, 0), (12, 0), (4, -16)]), stroke(INK, 2.4, 0.85)); c.restore()


def draw_prop(c, pid, t=0.0, state=None):
    if pid == "honeypot":
        _pot(c, "#3f7fd8", "#2f5fae")
    elif pid == "honeypot_cracked":
        _pot(c, "#3f7fd8", "#2f5fae", crack=True)
    elif pid == "honeypot_golden":
        _pot(c, "#3f7fd8", "#2f5fae", gold=True, t=t)
    elif pid == "honey_cakes":
        c.drawOval(ellipse(0, -6, 92, 14), fill("#f3f0ea"))
        c.drawOval(ellipse(0, -6, 92, 14), stroke(INK, 2, 0.6))
        for i, x in enumerate((-50, 0, 50)):
            y = -18 - (16 if i == 1 else 0)
            c.drawPath(rrect_path(x - 30, y - 26, 60, 30, 12), fill(shader=lin(0, y - 26, 0, y + 4, ["#f6c36a", "#c9853a"])))
            c.drawPath(smooth_open([(x - 28, y - 22), (x - 10, y - 14), (x + 6, y - 22), (x + 26, y - 16)]), stroke("#ffcf3a", 6))
            c.drawPath(rrect_path(x - 30, y - 26, 60, 30, 12), stroke(INK, 2.2, 0.7))
        for k in range(3):
            yy = -70 - ((t * 30 + k * 20) % 50)
            c.drawPath(smooth_open([(-20 + k * 20, yy + 20), (-14 + k * 20, yy + 10), (-20 + k * 20, yy)]), stroke("#ffffff", 3, 0.5 * (1 - ((t * 30 + k * 20) % 50) / 50)))
    elif pid == "basket":
        c.drawPath(smooth_open([(-44, -46), (-30, -96), (30, -96), (44, -46)]), stroke("#8a5a2c", 7))
        b = poly([(-52, -50), (52, -50), (40, 0), (-40, 0)])
        c.drawPath(b, fill(shader=lin(0, -50, 0, 0, ["#d9a45a", "#a8743a"])))
        for k in range(5):
            c.drawLine(-48 + k * 2, -40 + k * 9, 48 - k * 2, -40 + k * 9, stroke("#8a5a2c", 2, 0.6))
        c.drawPath(smooth_open([(-50, -52), (0, -62), (50, -52)]), stroke("#ffffff", 8))
        c.drawPath(b, stroke(INK, 2.4, 0.8))
    elif pid == "lantern":
        fl = 0.85 + 0.15 * math.sin(t * 11) * math.sin(t * 7.3)
        glow(c, 0, -46, 130 * fl, "#ffc861", 0.55)
        c.drawPath(smooth_open([(-16, -84), (0, -102), (16, -84)]), stroke("#3a3a3a", 4))
        c.drawPath(rrect_path(-22, -86, 44, 12, 4), fill("#4a4a4a"))
        body = rrect_path(-20, -76, 40, 66, 10)
        c.drawPath(body, fill(shader=rad(0, -44, 40, ["#fff6c8", "#ffc861", "#e08a20"])))
        c.drawPath(body, stroke("#3a3a3a", 3))
        c.drawPath(rrect_path(-24, -12, 48, 12, 4), fill("#4a4a4a"))
    elif pid in ("scroll", "map"):
        c.drawPath(rrect_path(-44, -64, 88, 58, 4), fill("#f6e7c1"))
        c.drawPath(rrect_path(-44, -64, 88, 58, 4), stroke("#a8743a", 2.4))
        for y in (-64, -6):
            c.drawPath(rrect_path(-52, y - 7, 104, 14, 7), fill("#d9a45a"))
            c.drawPath(rrect_path(-52, y - 7, 104, 14, 7), stroke(INK, 2, 0.7))
        if pid == "map":
            c.drawPath(smooth_open([(-34, -20), (-14, -40), (6, -24), (24, -48)]), stroke("#c0392b", 3))
            c.drawLine(18, -54, 30, -42, stroke("#c0392b", 3)); c.drawLine(30, -54, 18, -42, stroke("#c0392b", 3))
            c.drawCircle(-24, -46, 6, fill("#4caf50"))
        else:
            for k in range(4):
                c.drawLine(-32, -52 + k * 11, 30 - (k % 2) * 16, -52 + k * 11, stroke("#7a5a3a", 2.4, 0.7))
    elif pid == "trophy":
        c.drawPath(rrect_path(-28, -18, 56, 18, 4), fill("#6d4c34"))
        cup = smooth_closed([(-36, -96), (36, -96), (26, -54), (8, -40), (-8, -40), (-26, -54)])
        c.drawPath(cup, fill(shader=lin(-36, 0, 36, 0, ["#fff1a6", "#f2c230", "#c9971a"])))
        c.drawLine(-6, -40, -6, -18, stroke("#d9a81e", 8)); c.drawLine(6, -40, 6, -18, stroke("#d9a81e", 8))
        for s in (-1, 1):
            c.drawPath(smooth_open([(s * 34, -90), (s * 52, -84), (s * 46, -62), (s * 28, -60)]), stroke("#e0b020", 5))
        c.drawPath(cup, stroke(INK, 2.4, 0.8))
        c.drawOval(ellipse(0, -72, 10, 13), fill("#8a5a2c"))
        c.drawOval(ellipse(0, -84, 12, 6), fill("#6d4c34"))
    elif pid in ("notebook", "checklist", "book"):
        col = {"notebook": "#4f7fbf", "checklist": "#f7f3e8", "book": "#b5533c"}[pid]
        c.drawPath(rrect_path(-34, -84, 68, 84, 6), fill(col))
        c.drawPath(rrect_path(-34, -84, 68, 84, 6), stroke(INK, 2.4, 0.8))
        if pid == "checklist":
            for k in range(4):
                y = -68 + k * 18
                c.drawRect(skia.Rect.MakeXYWH(-24, y - 6, 10, 10), stroke("#4a4a4a", 2))
                c.drawLine(-8, y, 22, y, stroke("#7a7a7a", 2.4))
                if k < 2:
                    c.drawPath(smooth_open([(-24, y - 2), (-20, y + 3), (-12, y - 8)]), stroke("#43a047", 3))
        elif pid == "book":
            c.drawRect(skia.Rect.MakeLTRB(-28, -78, 28, -70), fill("#ffd27a"))
            c.drawCircle(0, -44, 14, stroke("#ffd27a", 3))
        else:
            for k in range(5):
                c.drawLine(-24, -70 + k * 13, 24, -70 + k * 13, stroke("#ffffff", 2, 0.6))
    elif pid == "story_stone":
        s = blob(0, -22, 34, 22, 9, 0.1, 4)
        c.drawPath(s, fill(shader=rad(-10, -32, 50, ["#d7dbe6", "#9aa3b8", "#6b7389"])))
        c.drawPath(smooth_open([(-14, -26), (0, -34), (14, -24)]), stroke("#ffffff", 2, 0.5))
        c.drawPath(s, stroke(INK, 2.4, 0.7))
    elif pid in ("wax_apple", "sweet_apple"):
        col = ("#ff3b47", "#c8101f") if pid == "wax_apple" else ("#d9534f", "#a83a30")
        a = smooth_closed([(0, -62), (26, -70), (40, -44), (30, -8), (0, 0), (-30, -8), (-40, -44), (-26, -70)])
        c.drawPath(a, fill(shader=rad(-12, -46, 54, [shade(col[0], 0.4), col[0], col[1]])))
        if pid == "wax_apple":
            c.drawOval(ellipse(-14, -46, 9, 15), fill("#ffffff", alpha=0.85))
            for k in range(4):
                ang = t * 2 + k * 1.57
                from characters import star
                star(c, math.cos(ang) * 46, -36 + math.sin(ang) * 30, 7, "#fff6c8")
        else:
            c.drawOval(ellipse(-14, -46, 7, 11), fill("#ffffff", alpha=0.35))
            for k in range(6):
                c.drawCircle(-20 + k * 8, -30 + (k % 2) * 10, 1.6, fill("#f3d58a"))
        c.drawLine(0, -62, 4, -78, stroke("#6b4423", 4))
        c.drawPath(smooth_closed([(4, -72), (22, -84), (28, -76)]), fill("#5cbf4a"))
        c.drawPath(a, stroke(INK, 2.4, 0.8))
    elif pid in ("wax_apple_split", "sweet_apple_split"):
        wax = pid == "wax_apple_split"
        pts = [(0, -62), (26, -70), (40, -44), (30, -8), (0, 0), (-30, -8), (-40, -44), (-26, -70)]
        for side in (-1, 1):
            c.save(); c.translate(side * 36, 0); c.rotate(side * 9); c.scale(0.9, 0.9)
            a = smooth_closed(pts)
            c.drawPath(a, fill("#c8101f" if wax else "#b23a32"))
            inner = smooth_closed([(x * 0.84, -35 + (y + 35) * 0.84) for x, y in pts])
            if wax:
                c.drawPath(inner, fill(shader=rad(0, -36, 40, ["#4a2c14", "#7a5230", "#a87c4c"])))
                c.drawPath(blob(0, -36, 13, 17, 7, 0.18, 3 + side), fill("#24150a"))
                for k, (sx, sy) in enumerate(((-18, -50), (16, -22), (-14, -18), (20, -48))):
                    c.drawOval(ellipse(sx, sy, 4 + k % 2 * 2, 3), fill("#3a2210", alpha=0.8))
            else:
                c.drawPath(inner, fill(shader=rad(0, -36, 44, ["#fffdf0", "#fff3cc", "#f3dfa2"])))
                star_p = skia.Path()
                for k in range(10):
                    r_ = 15 if k % 2 == 0 else 6
                    ang = -math.pi / 2 + k * math.pi / 5
                    (star_p.moveTo if k == 0 else star_p.lineTo)(math.cos(ang) * r_, -36 + math.sin(ang) * r_)
                star_p.close()
                c.drawPath(star_p, fill("#e9d28e")); c.drawPath(star_p, stroke("#b89a52", 1.4))
                for k in range(0, 10, 2):
                    ang = -math.pi / 2 + k * math.pi / 5
                    c.drawOval(ellipse(math.cos(ang) * 10, -36 + math.sin(ang) * 10, 2.6, 4), fill("#5a3418"))
            c.drawPath(a, stroke(INK, 2.4, 0.8))
            if side == 1:
                c.drawLine(0, -62, 4, -78, stroke("#6b4423", 4))
            c.restore()
        if wax:
            for k in range(3):     # wobbly "yuck" lines
                x0 = -30 + k * 30
                ph = t * 3 + k
                c.drawPath(smooth_open([(x0, -84), (x0 + 6 * math.sin(ph), -98), (x0 - 6 * math.sin(ph), -112)]),
                           stroke("#7c9a3a", 3, 0.7))
        else:
            from characters import star
            for k in range(3):
                ang = t * 1.6 + k * 2.1
                star(c, math.cos(ang) * 70, -50 + math.sin(ang) * 26, 6, "#fff6c8")
    elif pid in ("wagon", "wagon_broken"):
        tilt = -10 if pid == "wagon_broken" else 0
        c.save(); c.rotate(tilt)
        c.drawPath(rrect_path(-90, -86, 180, 50, 8), fill(shader=lin(0, -86, 0, -36, ["#e85a4f", "#b83a30"])))
        c.drawPath(rrect_path(-90, -86, 180, 50, 8), stroke(INK, 2.6, 0.85))
        c.drawLine(90, -60, 150, -94, stroke("#6d4c34", 6))
        c.restore()
        for (x, broken) in ((-56, False), (56, pid == "wagon_broken")):
            if broken:
                c.drawOval(ellipse(x + 30, -6, 24, 10), fill("#3a3a3a"))
                continue
            c.drawCircle(x, -24, 24, fill("#3a3a3a"))
            c.drawCircle(x, -24, 11, fill("#bdbdbd"))
            for k in range(4):
                a = k * math.pi / 4 + t * 0
                c.drawLine(x, -24, x + math.cos(a) * 20, -24 + math.sin(a) * 20, stroke("#8a8a8a", 2))
    elif pid == "watering_can":
        c.drawPath(rrect_path(-34, -64, 64, 64, 10), fill(shader=lin(-34, 0, 30, 0, ["#7fb3d5", "#4f87b0"])))
        c.drawPath(poly([(26, -40), (70, -76), (76, -68), (30, -26)]), fill("#5f97c0"))
        c.drawPath(smooth_open([(-26, -64), (-4, -96), (20, -64)]), stroke("#4f87b0", 7))
        c.drawPath(rrect_path(-34, -64, 64, 64, 10), stroke(INK, 2.4, 0.8))
    elif pid == "seed_bag":
        b = smooth_closed([(-30, 0), (-34, -60), (-20, -76), (20, -76), (34, -60), (30, 0)])
        c.drawPath(b, fill("#e8d5a8")); c.drawPath(b, stroke(INK, 2.4, 0.8))
        c.drawLine(-22, -66, 22, -66, stroke("#8a5a2c", 4))
        for k in range(5):
            c.drawOval(ellipse(-14 + k * 7, -34 + (k % 2) * 8, 4, 6), fill("#6b4423"))
    elif pid == "sunflowers":
        for k, (x, h) in enumerate(((-60, 150), (-20, 180), (24, 160), (62, 140))):
            sway = 4 * math.sin(t * 1.5 + k)
            c.drawLine(x, 0, x + sway, -h, stroke("#4f8a3a", 7))
            c.drawOval(ellipse(x + 14, -h * 0.5, 16, 7), fill("#5cbf4a"))
            for i in range(12):
                a = i * math.pi / 6
                c.drawOval(ellipse(x + sway + math.cos(a) * 24, -h + math.sin(a) * 24, 12, 12), fill("#ffcf2a"))
            c.drawCircle(x + sway, -h, 17, fill("#6b4423"))
            c.drawCircle(x + sway, -h, 17, stroke(INK, 2, 0.6))
    elif pid == "flower":
        c.drawLine(0, 0, 0, -54, stroke("#4f8a3a", 5))
        c.drawOval(ellipse(10, -24, 12, 5), fill("#5cbf4a"))
        for i in range(8):
            a = i * math.pi / 4
            c.drawOval(ellipse(math.cos(a) * 12, -60 + math.sin(a) * 12, 9, 9), fill("#ffffff"))
        c.drawCircle(0, -60, 8, fill("#ffcf2a"))
    elif pid == "sack":
        s = smooth_closed([(-46, 0), (-54, -60), (-34, -98), (-10, -104), (14, -100), (36, -96), (52, -58), (46, 0)])
        c.drawPath(s, fill(shader=rad(-14, -60, 90, ["#e8d5a8", "#c9ad7a", "#a08458"])))
        c.drawPath(smooth_open([(-16, -96), (0, -112), (12, -96)]), stroke("#8a6a3a", 5))
        for k in range(3):
            c.drawOval(ellipse(-18 + k * 18, -30 - k * 4, 10, 8), fill("#b08a5a", alpha=0.6))
        c.drawPath(s, stroke(INK, 2.4, 0.8))
    elif pid == "plank":
        c.drawPath(rrect_path(-90, -18, 180, 18, 4), fill(shader=lin(0, -18, 0, 0, ["#e0b070", "#a8743a"])))
        c.drawPath(rrect_path(-90, -18, 180, 18, 4), stroke(INK, 2, 0.7))
    elif pid == "hammer":
        c.drawLine(0, 0, 30, -60, stroke("#a8743a", 9))
        c.save(); c.translate(32, -64); c.rotate(-30)
        c.drawPath(rrect_path(-26, -10, 52, 20, 4), fill("#7a7a86")); c.restore()
    elif pid == "rope":
        for k in range(4):
            c.drawOval(ellipse(0, -18 - k * 3, 40 - k * 4, 16 - k), stroke("#c9a46a", 6))
    elif pid == "spectacles":
        for x in (-22, 22):
            c.drawCircle(x, -18, 17, stroke("#c9a227", 4))
            c.drawCircle(x, -18, 17, fill("#ffffff", alpha=0.15))
        c.drawLine(-6, -20, 6, -20, stroke("#c9a227", 4))
    elif pid == "scarf":
        s = smooth_closed([(-60, -8), (0, -20), (60, -8), (66, 0), (0, -6), (-66, 0)])
        c.drawPath(s, fill("#ff6b5e")); c.drawPath(s, stroke(INK, 2, 0.7))
        for k in range(5):
            c.drawLine(-40 + k * 20, -14, -40 + k * 20, -2, stroke("#ffffff", 3, 0.7))
    elif pid == "cake":
        c.drawPath(rrect_path(-50, -60, 100, 60, 10), fill(shader=lin(0, -60, 0, 0, ["#ffd6e6", "#f3a6c3"])))
        c.drawPath(smooth_open([(-50, -50), (-30, -40), (-10, -50), (10, -40), (30, -50), (50, -40)]), stroke("#ffffff", 7))
        c.drawLine(0, -60, 0, -84, stroke("#7fb3d5", 6))
        glow(c, 0, -92, 22 + 3 * math.sin(t * 9), "#ffcf4a", 0.6)
        c.drawOval(ellipse(0, -90, 5, 8), fill("#ffcf4a"))
        c.drawPath(rrect_path(-50, -60, 100, 60, 10), stroke(INK, 2.4, 0.8))
    elif pid == "pebble":
        c.drawPath(blob(0, -10, 14, 10, 8, 0.1, 6), fill(shader=rad(-4, -14, 20, ["#e0e0e8", "#9aa3b8"])))
    elif pid == "chart":
        c.drawLine(-50, 0, -30, -200, stroke("#8a5a2c", 6)); c.drawLine(50, 0, 30, -200, stroke("#8a5a2c", 6))
        c.drawPath(rrect_path(-70, -200, 140, 130, 8), fill("#fffaf0"))
        c.drawPath(rrect_path(-70, -200, 140, 130, 8), stroke("#8a5a2c", 4))
        n = state if isinstance(state, int) else 10
        for i in range(15):
            x, y = -52 + (i % 5) * 26, -180 + (i // 5) * 36
            c.drawRect(skia.Rect.MakeXYWH(x - 9, y, 20, 20), stroke("#c9b48d", 2))
            if i < n:
                c.drawCircle(x + 1, y + 10, 8, fill("#ffb300"))
                for k in range(6):
                    a = k * math.pi / 3
                    c.drawLine(x + 1 + math.cos(a) * 9, y + 10 + math.sin(a) * 9, x + 1 + math.cos(a) * 13, y + 10 + math.sin(a) * 13, stroke("#ffb300", 2))
    elif pid == "invitation":
        c.drawPath(rrect_path(-46, -66, 92, 62, 8), fill(shader=lin(-46, -66, 46, 0, ["#fff1a6", "#f2c230", "#e0a81e"])))
        c.drawPath(poly([(-46, -66), (0, -30), (46, -66)], close=False), stroke("#b5841a", 3))
        c.drawCircle(0, -32, 9, fill("#c0392b"))
        glow(c, 0, -36, 80 + 8 * math.sin(t * 4), "#ffe27a", 0.35)
        c.drawPath(rrect_path(-46, -66, 92, 62, 8), stroke(INK, 2.4, 0.8))
    elif pid == "paintbrush":
        c.drawLine(0, 0, 0, -70, stroke("#c9853a", 7))
        c.drawPath(smooth_closed([(-7, -70), (7, -70), (4, -94), (0, -100), (-4, -94)]), fill("#7a5a3a"))
    elif pid == "paint_pot":
        c.drawPath(rrect_path(-30, -50, 60, 50, 8), fill("#cfd8dc"))
        c.drawOval(ellipse(0, -50, 30, 8), fill("#8a5a2c"))
        c.drawPath(rrect_path(-30, -50, 60, 50, 8), stroke(INK, 2.4, 0.8))
    elif pid == "bell":
        b = smooth_closed([(-30, 0), (-22, -50), (0, -64), (22, -50), (30, 0)])
        c.drawPath(b, fill(shader=lin(-30, 0, 30, 0, ["#ffe27a", "#e0a81e", "#b5841a"])))
        c.drawLine(0, -64, 0, -86, stroke("#6d4c34", 8))
        c.drawCircle(0, 4, 7, fill("#8a6a10"))
        c.drawPath(b, stroke(INK, 2.4, 0.8))
    elif pid == "wool_thread":
        pulse = 0.5 + 0.5 * math.sin(t * 5)
        glow(c, 0, -10, 46 + pulse * 10, "#ffffff", 0.35 + 0.2 * pulse)
        c.drawPath(smooth_open([(-30, -4), (-14, -18), (0, -6), (16, -20), (30, -8)]), stroke("#ffffff", 5))
        c.drawPath(smooth_open([(-30, -4), (-14, -18), (0, -6), (16, -20), (30, -8)]), stroke("#c9c4d8", 1.5))
    elif pid == "sign":
        c.drawLine(0, 0, 0, -170, stroke("#7a5230", 10))
        c.drawPath(rrect_path(-80, -170, 160, 70, 10), fill(shader=lin(0, -170, 0, -100, ["#d9a45a", "#a8743a"])))
        c.drawPath(rrect_path(-80, -170, 160, 70, 10), stroke(INK, 2.6, 0.85))
        txt = state if isinstance(state, str) else "Virtue Valley"
        draw_text(c, txt, 0, -126, font("hand", 26), "#3a2412", align="center")
    elif pid == "balloon":
        bob = 10 * math.sin(t * 1.3) if state != "flying" else 0
        c.save(); c.translate(0, bob)
        bk = poly([(-60, -110), (60, -110), (48, -10), (-48, -10)])
        for x in (-54, -20, 20, 54):
            c.drawLine(x * 0.95, -110, x * 1.6, -300, stroke("#6d4c34", 3))
        env_ = smooth_closed([(0, -620), (150, -560), (200, -430), (150, -300), (60, -240), (-60, -240), (-150, -300), (-200, -430), (-150, -560)])
        c.drawPath(env_, fill(shader=rad(-60, -500, 280, ["#ffe0e8", "#ff6f91", "#d6336c"])))
        c.save(); c.clipPath(env_, doAntiAlias=True)
        for k, col in enumerate(["#ffd23f", "#4fc3f7", "#ffd23f"]):
            x = -100 + k * 100
            c.drawOval(ellipse(x, -430, 26, 220), fill(col, alpha=0.9))
        c.restore()
        c.drawPath(env_, stroke(INK, 3, 0.85))
        c.drawPath(bk, fill(shader=lin(0, -110, 0, -10, ["#d9a45a", "#8a5a2c"])))
        c.drawPath(bk, stroke(INK, 2.6, 0.85))
        c.restore()
        if state != "flying":
            c.drawLine(-90, 0, -40, -30 + bob, stroke("#8a6a3a", 3))
            c.drawRect(skia.Rect.MakeXYWH(-100, -10, 18, 12), fill("#6d4c34"))
    elif pid == "mud":
        c.drawOval(ellipse(0, -8, 130, 26), fill(shader=rad(-20, -14, 140, ["#8a6a4a", "#6b4a2e", "#4a3018"])))
        for k in range(5):
            x = -90 + k * 45
            r = 6 + 3 * math.sin(t * 2 + k)
            c.drawCircle(x, -12 + (k % 2) * 6, r, stroke("#a08060", 2, 0.6))
    elif pid == "water_jug":
        j = smooth_closed([(-26, 0), (-34, -40), (-20, -70), (20, -70), (34, -40), (26, 0)])
        c.drawPath(j, fill(shader=rad(-10, -40, 50, ["#e8b98a", "#c9853a", "#9a5a2a"])))
        c.drawPath(rrect_path(-14, -84, 28, 16, 5), fill("#9a5a2a"))
        c.drawPath(smooth_open([(30, -56), (46, -44), (30, -22)]), stroke("#9a5a2a", 6))
        c.drawPath(j, stroke(INK, 2.4, 0.8))
    elif pid == "banana_peel":
        for a in (-50, 0, 50):
            c.save(); c.rotate(a)
            c.drawPath(smooth_closed([(-8, 0), (-10, -30), (0, -40), (10, -30), (8, 0)]), fill("#ffe04a"))
            c.drawPath(smooth_closed([(-8, 0), (-10, -30), (0, -40), (10, -30), (8, 0)]), stroke("#b08a10", 2))
            c.restore()
        c.drawOval(ellipse(0, -2, 14, 6), fill("#e8c030"))
    else:
        c.drawCircle(0, -20, 20, fill("#ff00ff"))
