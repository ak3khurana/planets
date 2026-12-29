"""Sets (backgrounds) for the v2 renderer.

A set paints its static artwork once in world coordinates (cached as an image,
plus a blurred copy for depth of field), then adds animated pieces per frame,
foreground pieces in front of the cast, and a lighting description."""
import math

import skia

from . import fx
from .kit import (ADD, SCREEN, P, catmull, circle, clamp, ellipse, fill, glow, hexs, lerp, linear, mixc, poly,
                  radial, rand, rrect, shade, smooth, text)
from .shots import Stage

REG = {}


def register(cls):
    REG[cls.name] = cls()
    return cls


class Set:
    name = "base"
    size = (2560, 1440)
    stage = Stage()
    fixed = False       # True: background drawn in screen space each frame (no cache)
    shadows = True

    def screen(self, c, fr):
        pass

    def post(self, c, fr):
        pass

    def variant(self, fr):
        return "main"

    def paint(self, c, variant):
        pass

    def back(self, c, fr):
        pass

    def front(self, c, fr):
        pass

    def lights(self, fr):
        """-> (ambient_hex, strength, [(wx, wy, r, hex, k)])"""
        return ("#ffffff", 0.0, [])


# =================================================================== the Alpha & Omega Map prop


def draw_map(c, x, y, w, t, opened=1.0, glow_k=1.0, reveal=1.0):
    """The scroll, centred at (x, y), width w when fully open."""
    h = w * 0.56
    ow = lerp(w * 0.16, w, smooth(opened))
    if glow_k > 0:
        glow(c, x, y, w * 0.9, "#ffd98a", 0.35 * glow_k)
    rrect(c, x - ow / 2, y - h / 2, ow, h, 10, "#f3e3bd",
          shader=linear(x, y - h / 2, x, y + h / 2, [(0, "#f8ecc9", 1), (1, "#e2c995", 1)]))
    c.save()
    c.clipRect(skia.Rect.MakeXYWH(x - ow / 2, y - h / 2, ow, h))
    # parchment marks
    for i in range(18):
        circle(c, x - w / 2 + rand(i, 3) * w, y - h / 2 + rand(i, 4) * h, 6 + rand(i, 5) * 20, "#d9bf88", 0.25)
    # A and Omega
    text(c, "A", x - w * 0.44, y + h * 0.08, h * 0.22, "#8a1c1c", weight=700, family="Lora")
    text(c, "Ω", x + w * 0.33, y + h * 0.08, h * 0.22, "#8a1c1c", weight=700, family="Lora")
    # the scarlet thread from Genesis to Revelation
    pth = skia.Path()
    n = 60
    for k in range(n + 1):
        u = k / n
        px = x - w * 0.34 + u * w * 0.66
        py = y + math.sin(u * math.pi * 3.0) * h * 0.18
        (pth.moveTo if k == 0 else pth.lineTo)(px, py)
    seg = skia.Path()
    meas = skia.PathMeasure(pth, False)
    L = meas.getLength()
    meas.getSegment(0, L * clamp(reveal), seg, True)
    c.drawPath(seg, P("#ff3b3b", 0.35 * glow_k, stroke=h * 0.05, blur=h * 0.03))
    c.drawPath(seg, P("#c0161d", stroke=h * 0.018))
    # waypoint stars along the thread
    for k in range(9):
        u = (k + 0.5) / 9
        if u > reveal:
            break
        px = x - w * 0.34 + u * w * 0.66
        py = y + math.sin(u * math.pi * 3.0) * h * 0.18
        fx.star4(c, px, py, h * 0.012 * (1.4 if k == 0 else 1.0), "#ffe9a8", 0.9 if k else 1.0)
    text(c, "THE ALPHA & OMEGA MAP", x, y - h * 0.34, h * 0.075, "#7a3b16", weight=700, family="Baloo",
         align="center")
    c.restore()
    for sx in (-1, 1):  # rollers
        rx = x + sx * ow / 2
        rrect(c, rx - h * 0.05, y - h * 0.58, h * 0.1, h * 1.16, h * 0.05, "#8a5a2b",
              shader=linear(rx - h * 0.05, 0, rx + h * 0.05, 0, [(0, "#6b4220", 1), (0.5, "#b88447", 1),
                                                                (1, "#6b4220", 1)]))
        for yy in (-0.62, 0.62):
            circle(c, rx, y + h * yy, h * 0.065, "#d4a64a")


# =================================================================== living room


@register
class Living(Set):
    name = "living"
    size = (2800, 1500)
    stage = Stage(floor_y=1430, depth=200, zscale=0.18, bounds=(0, 0, 2800, 1500), char_scale=1.65)

    def variant(self, fr):
        return "main"

    def paint(self, c, variant):
        Wd, Hd = self.size
        # wall
        c.drawRect(skia.Rect.MakeWH(Wd, 1180), P(shader=linear(0, 0, 0, 1180, [(0, "#f3dcc0", 1), (1, "#e7c79f", 1)])))
        for i in range(0, Wd, 64):
            c.drawRect(skia.Rect.MakeXYWH(i, 40, 26, 1130), P("#ffffff", 0.10))
        for i in range(0, Wd, 64):  # small diamond motif
            for j in range(120, 1100, 128):
                circle(c, i + 45, j + (i // 64 % 2) * 64, 4, "#d9b588", 0.45)
        # corners shading
        c.drawRect(skia.Rect.MakeWH(Wd, 1180), P(shader=linear(0, 0, Wd, 0, [(0, "#7a4a2a", 0.25), (0.15, "#000000", 0),
                                                                              (0.85, "#000000", 0),
                                                                              (1, "#7a4a2a", 0.25)])))
        rrect(c, 0, 0, Wd, 44, 0, "#fbf3e6")
        c.drawLine(0, 46, Wd, 46, P("#d8c0a0", stroke=6))
        # floor
        c.drawRect(skia.Rect.MakeXYWH(0, 1170, Wd, 330), P(shader=linear(0, 1170, 0, 1500,
                                                                          [(0, "#9b6a40", 1), (1, "#c28a55", 1)])))
        for k in range(14):
            yy = 1170 + (k / 14) ** 1.2 * 330
            c.drawLine(0, yy, Wd, yy, P("#7a4f2c", 0.35, stroke=2))
            for i in range(9):
                xx = (i * 330 + k * 137) % Wd
                c.drawLine(xx, yy, xx, yy + 330 / 14 * 1.3, P("#7a4f2c", 0.3, stroke=2))
        rrect(c, 0, 1160, Wd, 24, 0, "#b88a5f")
        c.drawLine(0, 1160, Wd, 1160, P("#fbf3e6", stroke=5))
        # rug
        ellipse(c, 1400, 1360, 900, 125, "#8e3b46")
        ellipse(c, 1400, 1360, 840, 108, "#c75a5f")
        ellipse(c, 1400, 1360, 700, 82, "#f2c94c", stroke=10)
        ellipse(c, 1400, 1360, 460, 50, "#2f6f7a", stroke=10)
        # ---- window with storm outside (sky painted here, rain/lightning animated)
        wx0, wy0, wx1, wy1 = 1060, 210, 1660, 800
        c.drawRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1), P(shader=linear(0, wy0, 0, wy1,
                                                                            [(0, "#3b4f7a", 1), (1, "#7088b0", 1)])))
        for i in range(7):
            cx_, cy_ = wx0 + rand(i, 21) * 600, wy0 + 60 + rand(i, 22) * 260
            ellipse(c, cx_, cy_, 140, 50, "#56688f", 0.8)
            ellipse(c, cx_ + 50, cy_ - 25, 90, 45, "#6a7ca3", 0.7)
        # tree silhouettes outside
        for i in range(4):
            tx_ = wx0 + 80 + i * 150
            fill(c, catmull([(tx_ - 70, wy1), (tx_ - 60, wy1 - 160 - i * 20), (tx_, wy1 - 250 - i * 30),
                             (tx_ + 60, wy1 - 170), (tx_ + 70, wy1)]), "#2b3a55", 0.9)
        rrect(c, wx0 - 22, wy0 - 22, wx1 - wx0 + 44, wy1 - wy0 + 44, 8, "#fbf7ef", stroke=26)
        c.drawLine((wx0 + wx1) / 2, wy0, (wx0 + wx1) / 2, wy1, P("#fbf7ef", stroke=16))
        c.drawLine(wx0, (wy0 + wy1) / 2, wx1, (wy0 + wy1) / 2, P("#fbf7ef", stroke=16))
        rrect(c, wx0 - 50, wy1 + 14, wx1 - wx0 + 100, 26, 6, "#f4ecdf")
        # curtains
        for sx, x0 in ((-1, wx0 - 150), (1, wx1 - 10)):
            cur = catmull([(x0, 150), (x0 + 160, 150), (x0 + 150 - sx * 30, 520), (x0 + 120 + sx * 20, 880),
                           (x0 + 30, 900), (x0 + 10 + sx * 30, 520)])
            fill(c, cur, "#b8453a")
            for k in range(4):
                c.drawLine(x0 + 30 + k * 32, 160, x0 + 25 + k * 32 + sx * 10, 880, P("#8a2f28", 0.5, stroke=6))
            rrect(c, x0 + 40, 560, 90, 22, 10, "#f2c94c")
        rrect(c, wx0 - 190, 138, wx1 - wx0 + 380, 18, 9, "#7a4a2a")
        # ---- bookshelf (Blessing's)
        bx0, bx1 = 130, 590
        rrect(c, bx0, 290, bx1 - bx0, 880, 10, "#6b3f22")
        rrect(c, bx0 + 18, 308, bx1 - bx0 - 36, 844, 6, "#4a2a16")
        cols = ["#c0392b", "#2e86de", "#f2c94c", "#27ae60", "#8e44ad", "#e67e22", "#16a085", "#d35400", "#f78fb3",
                "#3d6db3"]
        for sh in range(5):
            y1 = 470 + sh * 170
            rrect(c, bx0 + 10, y1, bx1 - bx0 - 20, 16, 4, "#7b4a2a")
            xx = bx0 + 26
            k = 0
            while xx < bx1 - 60:
                bw = 22 + rand(sh * 40 + k, 7) * 22
                bh = 100 + rand(sh * 40 + k, 8) * 45
                if sh == 2 and k == 5:
                    circle(c, xx + 40, y1 - 50, 46, "#3d8fd8")  # globe
                    fill(c, catmull([(xx + 20, y1 - 70), (xx + 45, y1 - 85), (xx + 60, y1 - 55), (xx + 35, y1 - 35)]),
                         "#4caf50")
                    c.drawLine(xx + 40, y1 - 4, xx + 40, y1 - 2, P("#7a4a2a", stroke=10))
                    xx += 100
                    k += 1
                    continue
                colr = cols[int(rand(sh * 40 + k, 9) * len(cols))]
                tilt = (rand(sh * 40 + k, 10) - 0.5) * 0.12 if rand(sh * 40 + k, 11) > 0.8 else 0
                c.save(); c.translate(xx + bw / 2, y1); c.rotate(math.degrees(tilt))
                rrect(c, -bw / 2, -bh, bw, bh, 3, colr)
                c.drawLine(-bw / 2 + 4, -bh + 16, bw / 2 - 4, -bh + 16, P("#ffffff", 0.5, stroke=3))
                c.drawLine(-bw / 2 + 4, -24, bw / 2 - 4, -24, P("#ffffff", 0.5, stroke=3))
                c.restore()
                xx += bw + 3
                k += 1
        # small plant on top of the shelf
        rrect(c, 300, 230, 80, 62, 10, "#e07a5f")
        for k in range(6):
            ang = -math.pi / 2 + (k - 2.5) * 0.4
            fill(c, catmull([(340, 232), (340 + math.cos(ang) * 50 - 10, 232 + math.sin(ang) * 70),
                             (340 + math.cos(ang) * 70, 232 + math.sin(ang) * 90),
                             (340 + math.cos(ang) * 50 + 10, 232 + math.sin(ang) * 70)]), "#3f9b5a")
        # wooden cross on the wall
        rrect(c, 812, 330, 30, 190, 6, "#8a5a2b")
        rrect(c, 762, 390, 130, 30, 6, "#8a5a2b")
        # ---- couch under the window
        cx0, cx1 = 960, 1760
        rrect(c, cx0, 880, cx1 - cx0, 210, 50, "#2f7383")
        rrect(c, cx0 + 30, 860, cx1 - cx0 - 60, 120, 40, "#3a8a9b")
        for k in range(3):
            rrect(c, cx0 + 60 + k * 230, 960, 220, 110, 26, "#3f97aa")
        rrect(c, cx0 - 30, 930, 90, 170, 40, "#2a6574")
        rrect(c, cx1 - 60, 930, 90, 170, 40, "#2a6574")
        rrect(c, cx0 + 90, 900, 130, 100, 30, "#f2c94c")
        rrect(c, cx1 - 230, 905, 130, 100, 30, "#ff7eb6")
        for lx in (cx0 + 40, cx1 - 60):
            rrect(c, lx, 1085, 24, 70, 6, "#5a3a20")
        # ---- floor lamp
        c.drawLine(1840, 640, 1840, 1160, P("#3a3a3a", stroke=10))
        ellipse(c, 1840, 1165, 60, 14, "#3a3a3a")
        fill(c, poly([(1770, 640), (1910, 640), (1880, 540), (1800, 540)]), "#f6e3b0")
        # ---- family photos and clock
        for k, (px, py, pw, ph) in enumerate([(1960, 300, 170, 210), (2150, 340, 140, 170), (1990, 560, 220, 150)]):
            rrect(c, px, py, pw, ph, 8, "#7a4a2a")
            rrect(c, px + 12, py + 12, pw - 24, ph - 24, 4, "#cfe8ff")
            for j in range(3 if k != 1 else 2):
                hx = px + pw * (0.3 + 0.2 * j)
                circle(c, hx, py + ph * 0.48, pw * 0.07, "#8a5a3c")
                rrect(c, hx - pw * 0.06, py + ph * 0.56, pw * 0.12, ph * 0.3, 8,
                      ["#3f6fb5", "#8e72c8", "#2f8a5f"][j])
        circle(c, 2390, 300, 70, "#fbf7ef")
        circle(c, 2390, 300, 70, "#7a4a2a", stroke=12)
        for k in range(12):
            a = k / 12 * math.tau
            c.drawLine(2390 + math.cos(a) * 52, 300 + math.sin(a) * 52, 2390 + math.cos(a) * 60,
                       300 + math.sin(a) * 60, P("#7a4a2a", stroke=4))
        # ---- Eternity's workbench
        ex0, ex1 = 2180, 2760
        rrect(c, ex0, 420, ex1 - ex0, 420, 8, "#d9b98c")
        for i in range(14):
            for j in range(8):
                circle(c, ex0 + 30 + i * 40, 450 + j * 48, 4, "#b8946a")
        # tools on the pegboard
        c.drawLine(ex0 + 70, 470, ex0 + 70, 640, P("#7f8c8d", stroke=14))   # screwdriver
        rrect(c, ex0 + 58, 450, 24, 60, 8, "#e67e22")
        c.drawLine(ex0 + 150, 470, ex0 + 150, 650, P("#95a5a6", stroke=16))  # wrench
        circle(c, ex0 + 150, 470, 22, "#95a5a6", stroke=12)
        rrect(c, ex0 + 210, 470, 30, 170, 8, "#8a5a2b")  # hammer
        rrect(c, ex0 + 180, 460, 90, 36, 6, "#7f8c8d")
        for k in range(3):  # spools of wire
            circle(c, ex0 + 330 + k * 70, 520, 26, ["#e74c3c", "#3498db", "#f1c40f"][k])
            circle(c, ex0 + 330 + k * 70, 520, 9, "#7a4a2a")
        rrect(c, ex0 + 300, 600, 240, 150, 10, "#2f4f3f")  # circuit board poster
        for k in range(8):
            c.drawLine(ex0 + 320 + k * 26, 620, ex0 + 320 + k * 26, 730, P("#f2c94c", 0.8, stroke=3))
            circle(c, ex0 + 320 + k * 26, 620 + (k % 3) * 40, 6, "#f2c94c")
        text(c, "E=hf", ex0 + 330, 712, 34, "#ffffff", weight=700, family="Baloo")
        # bench
        rrect(c, ex0 - 20, 870, ex1 - ex0 + 40, 44, 8, "#8a5a36")
        for lx in (ex0 + 10, ex1 - 40):
            rrect(c, lx, 910, 30, 250, 6, "#6b4226")
        rrect(c, ex0 + 20, 1040, ex1 - ex0 - 40, 20, 6, "#6b4226")
        # laptop with code
        rrect(c, ex0 + 380, 730, 230, 145, 10, "#2d3436")
        rrect(c, ex0 + 392, 742, 206, 120, 6, "#0f1b2a")
        for k in range(7):
            ln = 40 + rand(k, 31) * 120
            c.drawLine(ex0 + 404 + (k % 3) * 12, 758 + k * 15, ex0 + 404 + (k % 3) * 12 + ln, 758 + k * 15,
                       P(["#5fd3a1", "#f2c94c", "#7fb3ff"][k % 3], stroke=5))
        rrect(c, ex0 + 360, 868, 270, 12, 5, "#636e72")
        # jars and seedling
        for k in range(3):
            rrect(c, ex0 + 30 + k * 60, 800, 46, 70, 10, "#cfe8ff", 0.7)
            for j in range(5):
                circle(c, ex0 + 44 + k * 60 + (j % 3) * 9, 850 - j * 7, 4, "#95a5a6")
        rrect(c, ex0 + 230, 820, 64, 52, 10, "#e07a5f")
        for k in range(4):
            ang = -math.pi / 2 + (k - 1.5) * 0.5
            fill(c, catmull([(ex0 + 262, 822), (ex0 + 262 + math.cos(ang) * 30, 822 + math.sin(ang) * 40),
                             (ex0 + 262 + math.cos(ang) * 40, 822 + math.sin(ang) * 50)]), "#5cb85c")
        # desk lamp
        c.drawLine(ex1 - 80, 870, ex1 - 130, 760, P("#2d3436", stroke=10))
        c.drawLine(ex1 - 130, 760, ex1 - 70, 690, P("#2d3436", stroke=10))
        fill(c, poly([(ex1 - 100, 680), (ex1 - 30, 700), (ex1 - 55, 745), (ex1 - 115, 720)]), "#e74c3c")
        # ---- the old chest by the bookshelf
        rrect(c, 640, 1010, 300, 170, 18, "#7a4a2a",
              shader=linear(0, 1010, 0, 1180, [(0, "#8f5a32", 1), (1, "#5e3a1e", 1)]))
        rrect(c, 630, 990, 320, 60, 24, "#8f5a32")
        for bx in (680, 890):
            rrect(c, bx, 990, 22, 190, 4, "#d4a64a")
        rrect(c, 770, 1040, 40, 46, 8, "#d4a64a")
        circle(c, 790, 1060, 7, "#5e3a1e")
        # Truth's dog bed
        ellipse(c, 380, 1300, 170, 50, "#d35454")
        ellipse(c, 380, 1290, 130, 32, "#f6d0a8")

    def back(self, c, fr):
        t = fr.t
        wx0, wy0, wx1, wy1 = 1060, 210, 1660, 800
        c.save()
        c.clipRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1))
        storm = fr.get("storm", 1.0)
        if storm:
            fx.rain(c, t, (wx0 - 50, wy0 - 50, wx1 + 50, wy1 + 50), n=110, a=0.45 * storm, length=46)
        fl = fr.flash_level()
        if fl > 0:
            c.drawRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1), P("#e8f0ff", 0.75 * fl))
            fx.lightning_bolt(c, wx0 + 380, wy0 - 10, wy0 + 420, int(fr.last_fx_t("lightning") * 10), 6, fl)
        c.restore()
        # clock hands
        a1 = t * 0.02
        c.drawLine(2390, 300, 2390 + math.sin(a1) * 44, 300 - math.cos(a1) * 44, P("#2d3436", stroke=7))
        c.drawLine(2390, 300, 2390 + math.sin(t * 0.3) * 30, 300 - math.cos(t * 0.3) * 30, P("#2d3436", stroke=9))
        # lamps
        power = fr.get("power", 1.0)
        if power:
            glow(c, 1840, 600, 260, "#ffe3a0", 0.45 * power)
        # Sunrise Lamp prototype on the bench
        self.sunrise_lamp(c, fr, 2470, 870)
        # chest glow
        cg = fr.get("chest_glow", 0.0)
        if cg:
            g = cg * (0.8 + 0.2 * math.sin(t * 3))
            glow(c, 790, 1000, 360 * g, "#ffd98a", 0.75 * g)
            fx.sparkles(c, t, 790, 980, 200, n=16, a=g, size=6)
        if fr.get("map_on_chest", 0.0):
            pass

    def sunrise_lamp(self, c, fr, x, y):
        st = fr.get("lamp", "off")
        t = fr.t
        rrect(c, x - 70, y - 30, 140, 30, 10, "#3d4450")
        rrect(c, x - 60, y - 44, 120, 18, 6, "#2f8a5f")   # circuit board
        for k in range(6):
            circle(c, x - 48 + k * 19, y - 35, 4, ["#e74c3c", "#f1c40f", "#3498db"][k % 3])
        dome = skia.Path(); dome.addCircle(x, y - 100, 64)
        if st in ("on", "fixed", "rainbow"):
            k = 1.0
            if st == "rainbow":
                from .kit import hsv
                h = hexs(hsv((t * 0.5) % 1.0, 0.55, 1.0))
            else:
                h = "#ffe39a"
            c.drawPath(dome, P(h, 0.95))
            glow(c, x, y - 100, 420, h, 0.6 * k)
        elif st == "fail":
            u = fr.since("lamp")
            flick = 1.0 if (u < 0.5 and int(u * 30) % 2) else 0.0
            c.drawPath(dome, P("#ffe39a" if flick else "#d8dde3", 0.9))
            if flick:
                glow(c, x, y - 100, 300, "#ffe39a", 0.4)
            if u < 1.6:
                for i in range(14):  # sparks
                    a = rand(i, 41) * math.pi - math.pi
                    r = u * (200 + rand(i, 42) * 200)
                    px, py = x + math.cos(a) * r, y - 40 + math.sin(a) * r + 300 * u * u
                    c.drawCircle(px, py, 4, P("#ffd23f", max(0, 1 - u / 1.6)))
            for i in range(6):  # smoke
                v = (u * 0.4 + i * 0.17) % 1.0
                circle(c, x + math.sin(v * 7 + i) * 30, y - 120 - v * 260, 20 + v * 50, "#8d8d8d",
                       0.35 * (1 - v) * clamp(2.5 - u * 0.3))
        else:
            c.drawPath(dome, P("#d8dde3", 0.85))
        c.drawPath(dome, P("#9aa3b0", stroke=5))
        c.drawCircle(x - 22, y - 122, 14, P("#ffffff", 0.6))

    def front(self, c, fr):
        # a leafy plant at the left edge for depth
        for k in range(7):
            ang = -math.pi / 2 + (k - 3) * 0.33
            fill(c, catmull([(70, 1500), (70 + math.cos(ang) * 140 - 30, 1500 + math.sin(ang) * 300),
                             (70 + math.cos(ang) * 210, 1500 + math.sin(ang) * 360),
                             (70 + math.cos(ang) * 150 + 30, 1500 + math.sin(ang) * 300)]), "#2f7a45")

    def lights(self, fr):
        power = fr.get("power", 1.0)
        dark = fr.get("dark", 0.0)
        L = []
        if power:
            L.append((1840, 640, 900, "#ffd9a0", 0.6 * power))
        st = fr.get("lamp", "off")
        if st in ("on", "fixed", "rainbow"):
            L.append((2470, 770, 1100, "#fff0c0", 0.9))
        cg = fr.get("chest_glow", 0.0)
        if cg:
            L.append((790, 980, 1300 * cg, "#ffd98a", 0.95 * cg))
        cand = fr.get("candle", 0.0)
        if cand:
            cx, cy = fr.get("candle_xy", (1500, 1080))
            fl = 1 + 0.06 * math.sin(fr.t * 19) + 0.04 * math.sin(fr.t * 31)
            L.append((cx, cy, 1150 * fl * cand, "#ffc070", 0.95 * cand))
        torch = fr.get("torch", None)
        if torch:
            tx, ty = torch
            L.append((tx, ty, 650, "#fff6dd", 0.9))
        fl = fr.flash_level()
        amb = "#33457e"
        strength = dark * (1 - 0.85 * fl)
        if not dark:
            strength = 0.12 * fr.get("storm", 1.0)
            amb = "#c6cde6"
        L.append((1360, 500, 900, "#9fb5ff", 0.35 * fl + 0.12))
        return (amb, strength, L)
