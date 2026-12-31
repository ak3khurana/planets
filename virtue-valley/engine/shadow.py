"""Lantern shadow-puppet theatre for PARABLE segments (Series 2+).

Black silhouettes on a glowing cloth screen inside a little wooden theatre with
red velvet curtains; Grandpa Bo tells the story at the side of the stage and
the friends watch (and react) from the front row.
"""
import math
import random
import zlib

import skia

from art import (H, W, clamp, draw_text, ease, ease_out, ease_out_back, fill, font, glow, lerp, lin, mix,
                 poly, rad, rrect_path, shade, smooth_closed, smooth_open, stroke)

# screen geometry
SX0, SX1, SY0, SY1 = 330, 1590, 64, 700
GY = 646                     # puppet ground line on the screen
INK = "#120a07"
SPEED = {"walk": 0.2, "run": 0.42, "slow": 0.1}
PSCALE = 1.25                # every puppet is drawn this much bigger than its design size
LIN = skia.SamplingOptions(skia.FilterMode.kLinear)

MOODS = {   # centre, middle, edge of the lit cloth; puppet ink
    "day": ("#fff6dc", "#ffd98e", "#c4813a", INK),
    "dawn": ("#fff0e8", "#ffbfa3", "#b0677c", INK),
    "sunset": ("#ffe6a8", "#ff9848", "#9c3a26", "#160805"),
    "night": ("#c4d0ff", "#5f6fc0", "#1b2152", "#05060f"),
    "storm": ("#b8c2d2", "#5d6779", "#1d222d", "#05070a"),
}
PEOPLE = {"man", "woman", "boy", "girl", "elder", "king", "soldier", "shepherd", "priest", "jesus", "lame"}
ANIMALS = {"sheep", "lamb", "donkey", "lion", "dove", "camel", "elephant", "giraffe"}
ONE_SHOT = {"jump": 0.8, "bow": 1.4, "wave": 1.8, "shake": 1.0, "fall": 0.55}


def _rgb(hx):
    hx = hx.lstrip("#")
    return int(hx[0:2], 16), int(hx[2:4], 16), int(hx[4:6], 16)


def sx(x):
    return SX0 + 50 + float(x) * (SX1 - SX0 - 100)


def mood_cols(state, t):
    cur = MOODS[state["mood"]]
    prev = MOODS[state.get("mood_prev", state["mood"])]
    u = ease(clamp((t - state.get("mood_t", -9)) / 1.4, 0, 1))
    return tuple(mix(p, c, u) for p, c in zip(prev, cur))


# ====================================================================== puppets
class Puppet:
    def __init__(self, pid, kind, x, t, facing="right", y="ground", scale=1.0):
        self.id, self.kind = pid, kind
        self.x = float(x)
        self.face = 1 if facing == "right" else -1
        self.ymode = y
        self.scale = float(scale) * (0.62 if y == "back" else 1.0)
        self.born = t
        self.move = None          # (t0, x0, x1, dur)
        self.act, self.act_t = "stand", t
        self.shot = None          # (name, t0)
        self.glow, self.glow_t = 0.0, -9
        self.exit_at = None
        self.walk_dist = 0.0

    def x_at(self, t):
        if not self.move:
            return self.x
        t0, x0, x1, d = self.move
        u = clamp((t - t0) / d, 0, 1)
        return x0 + (x1 - x0) * u

    def moving(self, t):
        if not self.move:
            return False
        t0, x0, x1, d = self.move
        return t0 <= t < t0 + d

    def base_y(self):
        return {"ground": GY, "high": 380, "water": 560, "back": 540}.get(self.ymode, GY)


def _limb(c, x, y, ang, l1, l2, bend, w, col):
    """Two-segment limb from (x, y); ang in degrees from straight down (+ = forward)."""
    a1 = math.radians(ang)
    ex, ey = x + math.sin(a1) * l1, y + math.cos(a1) * l1
    a2 = math.radians(ang + bend)
    hx, hy = ex + math.sin(a2) * l2, ey + math.cos(a2) * l2
    p = skia.Path(); p.moveTo(x, y); p.lineTo(ex, ey); p.lineTo(hx, hy)
    c.drawPath(p, stroke(col, w))
    return hx, hy


def _pose(p, t):
    """Pose numbers for people puppets."""
    act = p.act
    shot = None
    if p.shot and t - p.shot[1] < ONE_SHOT.get(p.shot[0], 1.0):
        shot = p.shot[0]
        su = (t - p.shot[1]) / ONE_SHOT[shot]
    q = dict(bend=0.0, drop=0.0, af=8.0, ab=-8.0, head=0.0, legs="stand", hop=0.0, rot=0.0, jit=0.0, lying=False,
             sleep=False, item=False, stride=0.0, fb=16, bb=14, carry=False)
    if act == "kneel":
        q.update(drop=30, legs="kneel", af=14, ab=10)
    elif act == "pray":
        q.update(drop=30, legs="kneel", af=118, ab=112, head=8, bend=6)
    elif act in ("lie", "sleep"):
        q.update(lying=True, sleep=act == "sleep", af=0, ab=0)
    elif act == "sit":
        q.update(drop=40, legs="sit", af=30, ab=20)
    elif act == "raise":
        q.update(af=165 + 6 * math.sin(t * 3), ab=160 + 6 * math.cos(t * 3), head=-10)
    elif act == "point":
        q.update(af=92, ab=-12)
    elif act == "carry":        # a lamb across the shoulders, legs held at the chest
        q.update(af=40, fb=110, ab=30, bb=110, bend=4, carry=True)
    elif act == "hug":
        q.update(af=74, ab=70, bend=10)
    elif act == "cower":
        q.update(drop=24, bend=26, af=158, ab=150, legs="kneel", jit=1.5)
    elif act == "give":
        q.update(af=84, ab=-6, item=True)
    elif act == "help":
        q.update(bend=32, af=36, ab=10)
    elif act == "lookup":
        q.update(head=-22, af=120, ab=-6)
    elif act == "fall":
        q.update(lying=True)
    if shot == "jump":
        q["hop"] = 46 * 4 * su * (1 - su)
        q.update(af=150, ab=145)
    elif shot == "bow":
        q["bend"] = max(q["bend"], 38 * math.sin(math.pi * su))
    elif shot == "wave":
        q["af"] = 150 + 22 * math.sin(su * 22)
    elif shot == "shake":
        q["jit"] = 4.0 * (1 - su)
    elif shot == "fall":
        q["lying"] = False
        q["rot"] = -90 * ease(su)
    if p.moving(t):
        ph = p.walk_dist * 34
        q["stride"] = math.sin(ph)
        q["hop"] += 3 * abs(math.sin(ph))
        if q["legs"] == "stand" and not q["lying"]:
            q["af"] += 22 * math.sin(ph + math.pi)
            q["ab"] += 22 * math.sin(ph)
    return q


def _carried_lamb(c, bx, by, col, eye_col):
    """A lamb lying across a person's shoulders: fleece over the back, head looking back,
    front legs hanging over the chest where the hands hold them."""
    for i in range(9):
        a = i / 9 * math.tau
        c.drawCircle(bx + math.cos(a) * 26, by + math.sin(a) * 10, 10, fill(col))
    c.drawOval(skia.Rect.MakeLTRB(bx - 30, by - 12, bx + 30, by + 12), fill(col))
    for dx in (0, 7):
        c.drawLine(bx + 24 + dx, by + 6, bx + 36 + dx, by + 20, stroke(col, 5))
    c.drawOval(skia.Rect.MakeLTRB(bx - 54, by - 20, bx - 28, by - 2), fill(col))     # head
    c.drawOval(skia.Rect.MakeLTRB(bx - 34, by - 24, bx - 26, by - 8), fill(col))     # ear
    c.drawCircle(bx - 46, by - 12, 2.0, fill(eye_col))


def draw_person(c, kind, t, q, col, eye_col, seed=0):
    small = kind in ("boy", "girl")
    elder = kind == "elder"
    long_robe = kind in ("king", "priest", "jesus", "woman", "elder")
    tunic = kind == "soldier"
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
    # legs
    if q["legs"] == "kneel":
        _limb(c, 4, hip_y, 70, 26, 26, -95, 9, col)            # front knee up
        _limb(c, -4, hip_y, 10, 26, 26, -80, 9, col)           # back shin on the ground
    elif q["legs"] == "sit":
        _limb(c, 0, hip_y, 82, 28, 26, -82, 9, col)
        _limb(c, -6, hip_y, 78, 28, 26, -78, 9, col)
    elif not long_robe or q["stride"]:
        s = q["stride"]
        for k, sgn in ((0, 1), (1, -1)):
            ax, ay = _limb(c, 2 - k * 4, hip_y, 18 * s * sgn, 27, 26, -10 * max(0, -s * sgn), 9, col)
            c.drawOval(skia.Rect.MakeLTRB(ax - 3, ay - 5, ax + 13, ay + 3), fill(col))
    else:
        c.drawOval(skia.Rect.MakeLTRB(2, -6, 18, 2), fill(col))
        c.drawOval(skia.Rect.MakeLTRB(-10, -6, 6, 2), fill(col))
    # upper body (bends at the hips)
    c.save()
    c.translate(0, hip_y)
    c.rotate(q["bend"] + (14 if elder else 0))
    sh_y = -80
    hem = 54 if long_robe else (16 if tunic else 30)
    if q["legs"] in ("kneel", "sit"):
        hem = min(hem, 10)
    body = poly([(-15, sh_y), (16, sh_y), (24 + (6 if long_robe else 0), hem), (-30 - (8 if long_robe else 0), hem)])
    c.drawPath(smooth_closed([(-14, sh_y - 2), (14, sh_y - 2), (22, sh_y + 40), (28 if long_robe else 22, hem),
                              (-34 if long_robe else -24, hem), (-22, sh_y + 40)], 0.3), fill(col))
    del body
    if kind == "king":     # cape
        c.drawPath(smooth_closed([(-12, sh_y), (-40, hem + 4), (-14, hem)], 0.4), fill(col))
    if kind == "jesus":    # sash
        c.drawLine(-12, sh_y + 6, 18, sh_y + 52, stroke(eye_col, 2.2, 0.35))
    # back arm
    hx, hy = _limb(c, -4, sh_y + 6, q["ab"], 26, 25, q["bb"], 8, col)
    c.drawCircle(hx, hy, 5, fill(col))
    # head
    hy0 = sh_y - 22
    c.save()
    c.translate(4, hy0)
    c.rotate(q["head"])
    c.drawCircle(0, 0, 17, fill(col))
    if kind != "jesus":
        c.drawPath(poly([(14, -4), (24, 3), (14, 6)]), fill(col))                     # nose
        c.drawCircle(8, -4, 2.3, fill(eye_col))                                          # eye cut-out
    if kind in ("man", "shepherd", "lame"):
        c.drawPath(smooth_closed([(-18, -6), (-10, -19), (8, -20), (16, -10), (2, -13), (-14, 6), (-26, 26)], 0.4), fill(col))
        c.drawLine(-14, -14, 14, -14, stroke(eye_col, 1.6, 0.4))
    if kind in ("man", "elder", "king", "shepherd", "priest", "lame", "jesus"):
        c.drawPath(smooth_closed([(2, 8), (20, 8), (14, 26 if elder else 18), (2, 22 if elder else 16)], 0.4), fill(col))  # beard
    if kind == "woman":
        c.drawPath(smooth_closed([(-2, -20), (14, -14), (4, -10), (-14, 10), (-24, 46), (-30, 20), (-20, -8)], 0.4), fill(col))
    if kind == "jesus":
        c.drawPath(smooth_closed([(-10, -18), (10, -16), (6, -6), (-6, 4), (-10, 26), (-22, 22), (-20, -4)], 0.4), fill(col))
    if kind == "girl":
        c.drawPath(smooth_closed([(-14, -8), (-30, 2), (-26, 12), (-12, 4)], 0.4), fill(col))
    if kind == "boy":
        c.drawPath(smooth_closed([(-16, -6), (-6, -20), (12, -18), (2, -12)], 0.4), fill(col))
    if kind == "king":
        c.drawPath(poly([(-14, -14), (-12, -32), (-6, -20), (0, -36), (6, -20), (12, -32), (14, -14)]), fill(col))
        c.drawCircle(0, -30, 2.4, fill(eye_col, alpha=0.6))
    if kind == "soldier":
        c.drawPath(smooth_closed([(-18, -2), (-14, -18), (10, -20), (18, -6)], 0.3), fill(col))
        c.drawPath(smooth_closed([(-20, -16), (-4, -34), (14, -30), (-10, -22)], 0.4), fill(col))   # crest
    if kind == "priest":
        c.drawPath(smooth_closed([(-14, -10), (-10, -36), (0, -42), (10, -36), (14, -10)], 0.4), fill(col))
    c.restore()
    if q["carry"]:
        _carried_lamb(c, -12, sh_y - 4, col, eye_col)
    # front arm (+ props)
    hx, hy = _limb(c, 6, sh_y + 6, q["af"], 26, 25, q["fb"], 8.5, col)
    c.drawCircle(hx, hy, 5.5, fill(col))
    if q["item"]:
        c.drawCircle(hx + 9, hy - 4, 9, fill(col))
    if kind == "shepherd" or elder:
        c.drawLine(hx + 2, hy - 70, hx + 2, -hip_y + 2, stroke(col, 4.5))
        if kind == "shepherd":
            c.drawPath(smooth_open([(hx + 2, hy - 70), (hx + 4, hy - 92), (hx + 20, hy - 96), (hx + 24, hy - 80)]), stroke(col, 4.5))
    if kind == "soldier":
        c.drawLine(hx + 2, hy - 120, hx + 2, -hip_y + 4, stroke(col, 3.5))
        c.drawPath(poly([(hx - 4, hy - 118), (hx + 2, hy - 136), (hx + 8, hy - 118)]), fill(col))
        c.drawCircle(-14, sh_y + 30, 18, fill(col))       # shield on the back arm
    if kind == "lame":
        c.drawLine(hx, hy, hx + 10, -hip_y + 2, stroke(col, 4))
        c.drawLine(hx - 8, hy - 2, hx + 8, hy - 2, stroke(col, 4))
    c.restore()
    c.restore()


def draw_animal(c, kind, t, p, col, eye_col):
    lying = p.act in ("lie", "sleep")
    walking = p.moving(t)
    ph = p.walk_dist * 30
    c.save()
    if kind == "lamb":
        c.scale(0.66, 0.66)
        kind = "sheep"

    def legs(xs, top, length, w):
        for i, lx in enumerate(xs):
            if lying:
                continue
            a = 16 * math.sin(ph + (i % 2) * math.pi) if walking else 0
            _limb(c, lx, top, a, length * 0.55, length * 0.45, -abs(a) * 0.4, w, col)
    if kind == "sheep":
        dy = 18 if lying else 0
        legs((-22, -12, 14, 24), -30, 30, 6)
        for i in range(9):
            ang = i / 9 * math.tau
            c.drawCircle(math.cos(ang) * 30, -50 + dy + math.sin(ang) * 18, 15, fill(col))
        c.drawOval(skia.Rect.MakeLTRB(-34, -70 + dy, 34, -30 + dy), fill(col))
        c.drawOval(skia.Rect.MakeLTRB(28, -74 + dy, 56, -54 + dy), fill(col))
        c.drawOval(skia.Rect.MakeLTRB(24, -78 + dy, 34, -62 + dy), fill(col))
        c.drawCircle(46, -68 + dy, 2, fill(eye_col))
    elif kind == "donkey":
        dy = 26 if lying else 0
        legs((-30, -18, 18, 30), -50, 48, 7)
        c.drawOval(skia.Rect.MakeLTRB(-44, -82 + dy, 40, -44 + dy), fill(col))
        c.drawPath(poly([(26, -76 + dy), (44, -112 + dy), (58, -104 + dy), (40, -60 + dy)]), fill(col))
        c.drawPath(smooth_closed([(42, -116 + dy), (74, -100 + dy), (70, -90 + dy), (44, -98 + dy)], 0.4), fill(col))
        for k in (0, 1):
            c.drawPath(smooth_closed([(44 - 6 * k, -112 + dy), (40 - 8 * k, -142 + dy), (50 - 6 * k, -114 + dy)], 0.3), fill(col))
        c.drawLine(-42, -72 + dy, -56, -40 + dy, stroke(col, 4))
        c.drawCircle(-56, -38 + dy, 5, fill(col))
        c.drawCircle(56, -106 + dy, 2.2, fill(eye_col))
    elif kind == "lion":
        dy = 24 if lying else 0
        legs((-34, -20, 20, 34), -44, 44, 10)
        c.drawOval(skia.Rect.MakeLTRB(-50, -80 + dy, 40, -40 + dy), fill(col))
        mane = skia.Path()
        for i in range(24):
            ang = i / 24 * math.tau
            r = 36 if i % 2 == 0 else 26
            (mane.moveTo if i == 0 else mane.lineTo)(42 + math.cos(ang) * r, -84 + dy + math.sin(ang) * r)
        mane.close()
        c.drawPath(mane, fill(col))
        c.drawOval(skia.Rect.MakeLTRB(48, -92 + dy, 80, -66 + dy), fill(col))
        c.drawPath(smooth_open([(-48, -66 + dy), (-74, -50 + dy), (-80, -76 + dy)]), stroke(col, 4))
        c.drawCircle(-80, -78 + dy, 6, fill(col))
        if p.act == "sleep":
            c.drawLine(60, -84 + dy, 68, -84 + dy, stroke(eye_col, 2))
        else:
            c.drawCircle(64, -84 + dy, 2.4, fill(eye_col))
    elif kind == "dove":
        flap = math.sin(t * 14) if (walking or p.ymode == "high") else 0.2
        c.drawOval(skia.Rect.MakeLTRB(-22, -26, 18, -8), fill(col))
        c.drawCircle(20, -24, 8, fill(col))
        c.drawPath(poly([(26, -26), (36, -22), (26, -20)]), fill(col))
        c.drawPath(poly([(-20, -18), (-38, -26), (-36, -12)]), fill(col))
        c.drawPath(smooth_closed([(-8, -20), (4, -20), (-4, -20 - 34 * flap), (-14, -20 - 30 * flap)], 0.4), fill(col))
        c.drawCircle(22, -26, 1.6, fill(eye_col))
    elif kind == "camel":
        dy = 40 if lying else 0
        legs((-34, -22, 22, 34), -72, 70, 7)
        c.drawPath(smooth_closed([(-46, -76 + dy), (-26, -124 + dy), (-4, -100 + dy), (14, -122 + dy), (40, -82 + dy),
                                  (30, -66 + dy), (-40, -64 + dy)], 0.4), fill(col))
        c.drawPath(smooth_open([(34, -84 + dy), (56, -120 + dy), (60, -150 + dy)]), stroke(col, 12))
        c.drawOval(skia.Rect.MakeLTRB(52, -164 + dy, 84, -146 + dy), fill(col))
        c.drawCircle(70, -158 + dy, 2, fill(eye_col))
    elif kind == "elephant":
        dy = 30 if lying else 0
        legs((-40, -22, 22, 40), -60, 58, 16)
        c.drawOval(skia.Rect.MakeLTRB(-64, -132 + dy, 52, -50 + dy), fill(col))
        c.drawOval(skia.Rect.MakeLTRB(30, -140 + dy, 86, -86 + dy), fill(col))
        c.drawPath(smooth_open([(30, -128 + dy), (20, -110 + dy), (26, -92 + dy), (44, -90 + dy)]), stroke(eye_col, 2.2, 0.4))
        sw = 6 * math.sin(t * 1.6)
        c.drawPath(smooth_open([(80, -104 + dy), (96, -80 + dy), (92 + sw, -50 + dy), (100 + sw, -40 + dy)]), stroke(col, 11))
        c.drawLine(-62, -110 + dy, -72, -80 + dy, stroke(col, 3))
        c.drawCircle(68, -118 + dy, 2.4, fill(eye_col))
    elif kind == "giraffe":
        legs((-26, -14, 14, 26), -92, 90, 6)
        c.drawOval(skia.Rect.MakeLTRB(-38, -128, 36, -90), fill(col))
        c.drawPath(poly([(18, -122), (50, -236), (62, -232), (34, -104)]), fill(col))
        c.drawOval(skia.Rect.MakeLTRB(46, -256, 84, -232), fill(col))
        c.drawLine(52, -252, 50, -268, stroke(col, 3)); c.drawLine(58, -252, 58, -268, stroke(col, 3))
        c.drawLine(-36, -118, -50, -90, stroke(col, 3))
        c.drawCircle(64, -248, 2, fill(eye_col))
        for k in range(4):
            c.drawCircle(-14 + k * 12, -110 + (k % 2) * 8, 4, fill(eye_col, alpha=0.18))
    if p.act == "sleep":
        f = font("title", 22)
        for k in range(3):
            u = (t * 0.6 + k / 3) % 1
            draw_text(c, "z", 40 + 14 * k + 8 * u, -100 - 40 * u, f, eye_col, "center", alpha=0.8 * (1 - u))
    c.restore()


def draw_object(c, kind, t, p, col, eye_col, state):
    storm = state["storm"]
    if kind in ("boat", "ark"):
        big = kind == "ark"
        w = 230 if big else 150
        c.save()
        c.rotate(boat_rock(state, t, p))
        hull = skia.Path()
        hull.moveTo(-w, -46); hull.cubicTo(-w + 40, 18, w - 40, 18, w, -46)
        hull.lineTo(w - 20, -54); hull.lineTo(-w + 20, -54); hull.close()
        c.drawPath(hull, fill(col))
        if big:
            c.drawRect(skia.Rect.MakeLTRB(-120, -150, 120, -52), fill(col))
            c.drawPath(poly([(-140, -146), (0, -200), (140, -146)]), fill(col))
            for wx in (-70, 0, 70):
                c.drawRect(skia.Rect.MakeLTRB(wx - 12, -120, wx + 12, -98), fill(eye_col, alpha=0.75))
        else:
            c.drawLine(0, -54, 0, -210, stroke(col, 5))
            sail = smooth_closed([(4, -204), (70 + (16 if storm else 6) * math.sin(t * 2), -120), (4, -70)], 0.3)
            c.drawPath(sail, fill(col, alpha=0.92))
        c.restore()
    elif kind == "house":
        c.drawRect(skia.Rect.MakeLTRB(-80, -130, 80, 0), fill(col))
        c.drawRect(skia.Rect.MakeLTRB(-90, -140, 90, -128), fill(col))
        c.drawPath(rrect_path(-20, -64, 40, 64, 18), fill(eye_col, alpha=0.8))
        c.drawRect(skia.Rect.MakeLTRB(32, -104, 58, -80), fill(eye_col, alpha=0.8))
        c.drawLine(45, -104, 45, -80, stroke(col, 3))
    elif kind == "palace":
        c.drawRect(skia.Rect.MakeLTRB(-170, -150, 170, 0), fill(col))
        for tx in (-150, 150):
            c.drawRect(skia.Rect.MakeLTRB(tx - 26, -230, tx + 26, 0), fill(col))
            c.drawOval(skia.Rect.MakeLTRB(tx - 30, -262, tx + 30, -206), fill(col))
            c.drawLine(tx, -262, tx, -284, stroke(col, 3))
        c.drawOval(skia.Rect.MakeLTRB(-60, -214, 60, -120), fill(col))
        for k in range(5):
            c.drawPath(rrect_path(-100 + k * 44, -110, 24, 60, 12), fill(eye_col, alpha=0.75))
        c.drawPath(rrect_path(-26, -70, 52, 70, 26), fill(eye_col, alpha=0.8))
    elif kind == "throne":
        c.drawRect(skia.Rect.MakeLTRB(-34, -60, 34, -46), fill(col))
        c.drawRect(skia.Rect.MakeLTRB(-34, -150, -22, 0), fill(col))
        c.drawRect(skia.Rect.MakeLTRB(22, -60, 34, 0), fill(col))
        c.drawPath(poly([(-40, -150), (-28, -176), (-16, -150)]), fill(col))
        c.drawRect(skia.Rect.MakeLTRB(-50, -16, 50, 0), fill(col))
    elif kind == "table":
        c.drawRect(skia.Rect.MakeLTRB(-120, -58, 120, -46), fill(col))
        for lx in (-104, 96):
            c.drawRect(skia.Rect.MakeLTRB(lx, -48, lx + 8, 0), fill(col))
        c.drawOval(skia.Rect.MakeLTRB(-70, -78, -20, -56), fill(col))
        c.drawPath(poly([(10, -58), (14, -84), (28, -84), (32, -58)]), fill(col))
        c.drawCircle(70, -66, 10, fill(col))
    elif kind == "palm":
        sw = (8 if storm else 2.5) * math.sin(t * (2.6 if storm else 0.9) + p.x * 7)
        top = (30 + sw, -250)
        c.drawPath(smooth_open([(0, 0), (12, -120), top]), stroke(col, 14))
        for k in range(7):
            ang = -2.6 + k * 0.72 + 0.04 * sw
            c.drawPath(smooth_open([top, (top[0] + math.cos(ang) * 60, top[1] + math.sin(ang) * 30 - 10),
                                    (top[0] + math.cos(ang) * 110, top[1] + math.sin(ang) * 50 + 30)]), stroke(col, 9))
    elif kind == "olive":
        c.drawPath(smooth_open([(-6, 0), (-14, -50), (6, -96), (-4, -130)]), stroke(col, 20))
        c.drawPath(smooth_open([(4, -90), (40, -128)]), stroke(col, 10))
        sw = (5 if storm else 1.5) * math.sin(t * 1.3 + p.x * 9)
        for (bx, by, r) in ((-50, -150, 46), (0, -178, 56), (50, -150, 46), (-20, -120, 40), (36, -118, 38), (0, -140, 50)):
            c.drawCircle(bx + sw, by, r, fill(col))
    elif kind == "bush":
        for (bx, by, r) in ((-34, -30, 30), (0, -48, 40), (34, -30, 30), (0, -24, 34)):
            c.drawCircle(bx, by, r, fill(col))
    elif kind == "rock":
        c.drawPath(smooth_closed([(-70, 0), (-60, -48), (-10, -70), (40, -56), (72, -16), (66, 0)], 0.4), fill(col))
    elif kind == "well":
        c.drawPath(rrect_path(-54, -64, 108, 64, 10), fill(col))
        c.drawLine(-46, -64, -46, -150, stroke(col, 7)); c.drawLine(46, -64, 46, -150, stroke(col, 7))
        c.drawPath(poly([(-62, -146), (0, -176), (62, -146)]), fill(col))
        c.drawLine(0, -146, 0, -100, stroke(col, 2))
        c.drawPath(rrect_path(-10, -104, 20, 18, 4), fill(col))
        for k in range(3):
            c.drawLine(-50, -48 + k * 16, 50, -48 + k * 16, stroke(eye_col, 1.5, 0.25))
    elif kind == "wheat":
        for k in range(9):
            sw = 4 * math.sin(t * 1.8 + k * 0.7 + p.x * 5)
            bx = -40 + k * 10
            tip = (bx + sw + (k - 4) * 3, -128 + (k % 3) * 10)
            c.drawPath(smooth_open([(bx, 0), (bx + sw * 0.4, -60), tip]), stroke(col, 3))
            c.drawOval(skia.Rect.MakeLTRB(tip[0] - 5, tip[1] - 26, tip[0] + 5, tip[1]), fill(col))
    elif kind == "vine":
        for vx in (-110, 110):
            c.drawRect(skia.Rect.MakeLTRB(vx - 6, -200, vx + 6, 0), fill(col))
        c.drawRect(skia.Rect.MakeLTRB(-122, -206, 122, -194), fill(col))
        c.drawPath(smooth_open([(-110, -10), (-80, -120), (-30, -190), (40, -170), (100, -196)]), stroke(col, 7))
        rnd = random.Random(7)
        for k in range(16):
            lx, ly = rnd.uniform(-110, 110), rnd.uniform(-200, -120)
            c.drawPath(smooth_closed([(lx, ly), (lx + 12, ly - 8), (lx + 18, ly + 4), (lx + 6, ly + 12)], 0.5), fill(col))
        for gx, gy in ((-60, -150), (10, -160), (70, -150)):
            for i in range(6):
                c.drawCircle(gx + (i % 3 - 1) * 7, gy + (i // 3) * 9 + (4 if i % 3 == 1 else 0), 5.5, fill(col))
    elif kind == "campfire":
        for k in (-1, 1):
            c.save(); c.rotate(18 * k); c.drawPath(rrect_path(-34, -12, 68, 12, 5), fill(col)); c.restore()
        for k in range(3):
            fl = 1 + 0.18 * math.sin(t * 11 + k * 2.1)
            fx = (k - 1) * 12
            fp = smooth_closed([(fx - 14, -10), (fx, -10 - 54 * fl), (fx + 14, -10)], 0.5)
            c.drawPath(fp, fill(("#ff9a2a", "#ffd23f", "#ff7a1a")[k], alpha=0.9))
        glow(c, 0, -40, 120, "#ffb040", 0.5)
    elif kind == "tent":
        c.drawPath(poly([(-90, 0), (0, -120), (90, 0)]), fill(col))
        c.drawPath(poly([(-20, 0), (0, -60), (20, 0)]), fill(eye_col, alpha=0.75))
        c.drawLine(0, -120, 0, -138, stroke(col, 4))
        c.drawLine(-90, 0, -130, 10, stroke(col, 2)); c.drawLine(90, 0, 130, 10, stroke(col, 2))


def boat_rock(state, t, p):
    amp = 13 if state["storm"] else 2.2
    return amp * math.sin(t * (2.1 if state["storm"] else 0.9) + p.x * 5)


def boat_heave(state, t, p):
    amp = 16 if state["storm"] else 4
    return amp * math.sin(t * (1.6 if state["storm"] else 0.8) + p.x * 3 + 1.1)


_CLOUDS = {}


def cloud_path(k):
    """A cut-paper storm cloud silhouette (flat-bottomed), cached."""
    if k in _CLOUDS:
        return _CLOUDS[k]
    rnd = random.Random(40 + k)
    path = skia.Path()
    w = rnd.uniform(220, 320)
    n = 5
    for i in range(n):
        cx = -w / 2 + w * i / (n - 1)
        r = rnd.uniform(44, 70) * (1.25 if 0 < i < n - 1 else 0.85)
        path.addCircle(cx, -r * 0.55 - (18 if i in (1, 2) else 0), r)
    path.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-w / 2 - 30, -40, w / 2 + 30, 6), 20, 20))
    path = skia.Op(path, skia.Path(), skia.PathOp.kUnion_PathOp) or path
    base = skia.Path(); base.addRect(skia.Rect.MakeLTRB(-w, -300, w, 6))
    path = skia.Op(path, base, skia.PathOp.kIntersect_PathOp) or path
    _CLOUDS[k] = path
    return path


# ====================================================================== backdrops
_BD_CACHE = {}


class _Layer:
    """Draw opaque black shapes that land on the screen at one alpha (no darker overlaps)."""

    def __init__(self, c, alpha):
        self.c, self.alpha = c, alpha

    def __enter__(self):
        p = skia.Paint()
        p.setAlphaf(self.alpha)
        self.c.saveLayer(None, p)
        return self.c

    def __exit__(self, *a):
        self.c.restore()


def _hills(c, y, amp, seed):
    rnd = random.Random(seed)
    pts = [(SX0 - 40, SY1 + 40)]
    x = SX0 - 40
    while x < SX1 + 80:
        pts.append((x, y - amp * (0.5 + 0.5 * math.sin(x / 140 + seed) * math.cos(x / 230 + seed * 2)) - rnd.uniform(0, amp * 0.2)))
        x += 60
    pts.append((SX1 + 40, SY1 + 40))
    c.drawPath(smooth_closed(pts, 0.25), fill("#000000"))


def _ground(c):
    path = skia.Path()
    path.moveTo(SX0 - 40, GY + 4)
    for k in range(0, 31):
        x = SX0 - 40 + k * 46
        path.lineTo(x, GY + 2 + 3 * math.sin(k * 1.7))
    path.lineTo(SX1 + 40, SY1 + 40); path.lineTo(SX0 - 40, SY1 + 40); path.close()
    c.drawPath(path, fill("#000000"))


def _tree(c, x, y, s):
    c.drawPath(poly([(x - 9 * s, y), (x - 5 * s, y - 84 * s), (x + 5 * s, y - 84 * s), (x + 9 * s, y)]), fill("#000000"))
    c.drawLine(x, y - 60 * s, x - 22 * s, y - 92 * s, stroke("#000000", 5 * s))
    for (bx, by, r) in ((-34, -104, 34), (0, -130, 44), (34, -104, 36), (0, -92, 34), (-16, -124, 30), (20, -122, 30)):
        c.drawCircle(x + bx * s, y + by * s, r * s, fill("#000000"))


def _palm_bd(c, x, y, s):
    c.drawPath(smooth_open([(x, y), (x + 10 * s, y - 100 * s), (x + 24 * s, y - 200 * s)]), stroke("#000000", 10 * s))
    for k in range(7):
        ang = -2.6 + k * 0.72
        tx, ty = x + 24 * s, y - 200 * s
        c.drawPath(smooth_open([(tx, ty), (tx + math.cos(ang) * 50 * s, ty + math.sin(ang) * 26 * s - 8 * s),
                                (tx + math.cos(ang) * 92 * s, ty + math.sin(ang) * 42 * s + 24 * s)]), stroke("#000000", 7 * s))


def _flat_house(c, x, y, w, h, door=True):
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2, y - h, x + w / 2, y), fill("#000000"))
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2 - 6, y - h - 8, x + w / 2 + 6, y - h + 2), fill("#000000"))
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2 + 4, y - h - 22, x - w / 2 + 16, y - h - 6), fill("#000000"))   # roof parapet post


def _windows(c, x, y, w, h, col="#000000"):
    """Cut little lit windows out of a house (draw with kClear)."""
    p = skia.Paint(); p.setBlendMode(skia.BlendMode.kClear)
    c.drawRect(skia.Rect.MakeLTRB(x - 12, y - h * 0.62, x + 12, y - h * 0.62 + 18), p)


def backdrop_image(name):
    if name in _BD_CACHE:
        return _BD_CACHE[name]
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    seed = zlib.crc32(name.encode()) % 97
    clear = skia.Paint(); clear.setBlendMode(skia.BlendMode.kClear)
    if name in ("road", "pasture", "field", "garden", "village", "desert", "city", "mountain", "sea"):
        # far haze
        with _Layer(c, 0.16):
            if name == "mountain":
                c.drawPath(poly([(SX0 - 40, SY1), (520, 260), (700, 380), (900, 170), (1180, 420), (1380, 300), (SX1 + 40, SY1)]),
                           fill("#000000"))
            elif name == "desert":
                path = skia.Path(); path.moveTo(SX0 - 40, SY1)
                for i in range(0, 15):
                    path.lineTo(SX0 - 40 + i * 100, 520 - 40 * math.sin(i * 0.9) ** 2)
                path.lineTo(SX1 + 40, SY1); path.close()
                c.drawPath(path, fill("#000000"))
            else:
                _hills(c, 520 if name != "sea" else 528, 70 if name != "sea" else 40, seed)
        # middle distance
        with _Layer(c, 0.3):
            if name == "mountain":
                c.drawPath(poly([(SX0 - 40, SY1), (600, 420), (820, 330), (1060, 470), (1300, 400), (SX1 + 40, SY1)]),
                           fill("#000000"))
            elif name == "desert":
                path = skia.Path(); path.moveTo(SX0 - 40, SY1)
                for i in range(0, 15):
                    path.lineTo(SX0 - 40 + i * 100, 580 - 40 * math.sin(i * 0.9 + 2) ** 2)
                path.lineTo(SX1 + 40, SY1); path.close()
                c.drawPath(path, fill("#000000"))
            elif name != "sea":
                _hills(c, 580, 50, seed + 5)
        # scenery cut-outs
        with _Layer(c, 0.5):
            if name == "city":
                c.drawRect(skia.Rect.MakeLTRB(SX0 - 40, 560, SX1 + 40, 612), fill("#000000"))
                for k in range(26):
                    c.drawRect(skia.Rect.MakeLTRB(SX0 - 30 + k * 50, 546, SX0 - 10 + k * 50, 562), fill("#000000"))
                for k in range(9):
                    x = 430 + k * 125
                    h = 70 + (k * 37) % 60
                    c.drawRect(skia.Rect.MakeLTRB(x - 46, 560 - h, x + 46, 600), fill("#000000"))
                    if k % 3 == 1:
                        c.drawOval(skia.Rect.MakeLTRB(x - 34, 560 - h - 40, x + 34, 560 - h + 20), fill("#000000"))
                        c.drawLine(x, 560 - h - 40, x, 560 - h - 62, stroke("#000000", 3))
                    c.drawRect(skia.Rect.MakeLTRB(x - 10, 560 - h + 18, x + 10, 560 - h + 36), clear)
            if name == "village":
                for k, (x, w, h) in enumerate(((470, 120, 90), (620, 100, 120), (1300, 130, 100), (1460, 110, 80))):
                    _flat_house(c, x, 612, w, h)
                    _windows(c, x, 612, w, h)
                _palm_bd(c, 760, 612, 0.7)
            if name in ("road", "pasture"):
                _tree(c, 470, 604, 0.9)
                _tree(c, 1450, 612, 1.1)
            if name == "garden":
                for k, x in enumerate((420, 620, 1300, 1500)):
                    _tree(c, x, 644, 1.2 + 0.2 * (k % 2))
            if name == "desert":
                _palm_bd(c, 1440, GY, 0.9)
        # the stage floor and anything on it
        with _Layer(c, 0.96):
            if name == "field":
                for k in range(70):
                    x = SX0 + k * 19
                    h = 60 + 18 * math.sin(k * 1.3)
                    c.drawLine(x, GY + 4, x + 4, GY - h, stroke("#000000", 3))
                    c.drawOval(skia.Rect.MakeLTRB(x, GY - h - 16, x + 8, GY - h + 4), fill("#000000"))
            if name != "sea":
                _ground(c)
            if name == "road":
                for x in (520, 1380):
                    c.drawPath(smooth_closed([(x - 40, GY + 4), (x - 30, GY - 22), (x + 6, GY - 30), (x + 36, GY - 14), (x + 40, GY + 4)], 0.4),
                               fill("#000000"))
            if name == "pasture":
                for k in range(40):
                    x = SX0 + k * 32 + 8 * math.sin(k)
                    c.drawPath(poly([(x - 8, GY + 4), (x, GY - 16 - 6 * (k % 3)), (x + 8, GY + 4)]), fill("#000000"))
    elif name == "palace_hall":
        # back wall with three tall arched windows letting the lantern light through
        with _Layer(c, 0.4):
            c.drawRect(skia.Rect.MakeLTRB(SX0 - 40, SY0 - 40, SX1 + 40, GY + 4), fill("#000000"))
            for x in (620, 960, 1300):
                win = skia.Path()
                win.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x - 70, 200, x + 70, 540), 70, 70))
                c.drawPath(win, clear)
                c.drawLine(x, 200, x, 540, stroke("#000000", 6))
                c.drawLine(x - 70, 380, x + 70, 380, stroke("#000000", 6))
        with _Layer(c, 0.9):
            # pillars, swagged drapes, hanging lamps, floor
            for x in (SX0 + 30, SX1 - 30, 790, 1130):
                w_ = 36 if x in (SX0 + 30, SX1 - 30) else 22
                c.drawRect(skia.Rect.MakeLTRB(x - w_, SY0, x + w_, GY), fill("#000000"))
                c.drawRect(skia.Rect.MakeLTRB(x - w_ - 14, SY0 + 70, x + w_ + 14, SY0 + 92), fill("#000000"))
                c.drawRect(skia.Rect.MakeLTRB(x - w_ - 14, GY - 26, x + w_ + 14, GY), fill("#000000"))
            c.drawRect(skia.Rect.MakeLTRB(SX0 - 40, SY0 - 40, SX1 + 40, SY0 + 40), fill("#000000"))
            xs = [SX0, 790, 1130, SX1]
            for x0, x1 in zip(xs, xs[1:]):
                sw = skia.Path()
                sw.moveTo(x0, SY0 + 30); sw.quadTo((x0 + x1) / 2, SY0 + 190, x1, SY0 + 30); sw.close()
                c.drawPath(sw, fill("#000000"))
            for x in (620, 1300):
                c.drawLine(x, SY0 + 40, x, 200, stroke("#000000", 2))
                c.drawPath(poly([(x - 24, 200), (x + 24, 200), (x + 12, 240), (x - 12, 240)]), fill("#000000"))
            c.drawRect(skia.Rect.MakeLTRB(SX0 - 40, GY + 2, SX1 + 40, SY1 + 40), fill("#000000"))
    elif name == "cave":
        with _Layer(c, 0.92):
            _ground(c)
            arch = skia.Path()
            arch.addRect(skia.Rect.MakeLTRB(SX0 - 40, SY0 - 40, SX1 + 40, SY1 + 40))
            inner = smooth_closed([(SX0 + 60, GY + 10), (SX0 + 120, 330), (520, 190), (820, 130), (1120, 150), (1400, 230),
                                   (SX1 - 80, 380), (SX1 - 50, GY + 10)], 0.4)
            arch.addPath(inner)
            arch.setFillType(skia.PathFillType.kEvenOdd)
            c.drawPath(arch, fill("#000000"))
            rnd = random.Random(seed)
            for k in range(12):
                x = rnd.uniform(SX0 + 140, SX1 - 140)
                c.drawPath(poly([(x - 14, 150 + rnd.uniform(0, 40)), (x, 210 + rnd.uniform(0, 60)), (x + 14, 150 + rnd.uniform(0, 40))]),
                           fill("#000000"))
    img = surf.makeImageSnapshot()
    _BD_CACHE[name] = img
    return img


def draw_waves(c, t, storm, col):
    amp = 30 if storm else 6
    for k in range(3):
        y0 = 572 + k * 34
        path = skia.Path(); path.moveTo(SX0 - 40, SY1 + 40)
        x = SX0 - 40
        while x <= SX1 + 40:
            path.lineTo(x, y0 + amp * math.sin(x / (70 + k * 20) + t * (2.4 if storm else 1.1) * (1 + k * 0.3) + k))
            x += 16
        path.lineTo(SX1 + 40, SY1 + 40); path.close()
        c.drawPath(path, fill(col, alpha=(0.55, 0.8, 0.97)[k]))


# ====================================================================== theatre chrome
_CHROME = {}


def _curtain(c, x0, x1, side, open_u):
    """One velvet curtain between x0 and x1 (side=-1 left, +1 right)."""
    w = abs(x1 - x0)
    lo, hi = min(x0, x1), max(x0, x1)
    c.save()
    c.clipRect(skia.Rect.MakeLTRB(lo, 0, hi, 760))
    c.drawRect(skia.Rect.MakeLTRB(lo, 0, hi, 760), fill("#7a0c1c"))
    folds = 9
    for k in range(folds):
        fx = lo + (k + 0.5) * w / folds
        fw = w / folds
        c.drawRect(skia.Rect.MakeLTRB(fx - fw / 2, 0, fx + fw / 2, 760),
                   fill(shader=lin(fx - fw / 2, 0, fx + fw / 2, 0, ["#4a0510", "#c0283a", "#e0485a", "#a01a2c", "#4a0510"],
                                   [0, 0.3, 0.45, 0.7, 1])))
    c.drawRect(skia.Rect.MakeLTRB(lo, 680, hi, 760), fill(shader=lin(0, 680, 0, 760, ["#00000000", "#000000"]), alpha=0.45))
    c.restore()


def chrome_back(cols_key=None):
    if "back" in _CHROME:
        return _CHROME["back"]
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    c.drawPaint(fill(shader=rad(960, 360, 1300, ["#3a1c24", "#24101a", "#120810"])))
    # wallpaper hint
    for k in range(0, W, 64):
        c.drawLine(k, 0, k, 760, stroke("#ffffff", 1, 0.025))
    _CHROME["back"] = surf.makeImageSnapshot()
    return _CHROME["back"]


def draw_frame_and_curtains(c, open_u, t, cache=True):
    """Wooden proscenium, valance and curtains. open_u: 0 closed .. 1 open."""
    key = "front" if open_u >= 0.999 and cache else None
    if key and key in _CHROME:
        c.drawImage(_CHROME[key], 0, 0, LIN)
        return
    surf = skia.Surface(W, H) if key else None
    cc = surf.getCanvas() if key else c
    if key:
        cc.clear(skia.ColorTRANSPARENT)
    # wooden frame
    frame = skia.Path()
    frame.addRect(skia.Rect.MakeLTRB(SX0 - 46, SY0 - 40, SX1 + 46, SY1 + 6))
    frame.addRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1))
    frame.setFillType(skia.PathFillType.kEvenOdd)
    cc.drawPath(frame, fill(shader=lin(0, SY0 - 40, 0, SY1, ["#8a5a32", "#5e3a1e", "#7a4c28"])))
    cc.drawRect(skia.Rect.MakeLTRB(SX0 - 6, SY0 - 6, SX1 + 6, SY1 + 2), stroke("#2a1608", 6, 0.8))
    for (x, y) in ((SX0 - 23, SY0 - 18), (SX1 + 23, SY0 - 18)):
        cc.drawCircle(x, y, 12, fill("#e8b84a")); cc.drawCircle(x, y, 12, stroke("#6a4410", 3))
    # curtains
    cw = lerp(960 - 120, SX0 + 34 - 120, open_u)       # width of each curtain (meet in the middle when closed)
    _curtain(cc, 120, 120 + cw, -1, open_u)
    _curtain(cc, W - 120 - cw, W - 120, 1, open_u)
    # tie-back ropes when open
    if open_u > 0.6:
        a = (open_u - 0.6) / 0.4
        for x in (250, W - 250):
            cc.drawPath(smooth_open([(x - 70, 430), (x, 470), (x + 70, 430)]), stroke("#e8b84a", 9, a))
            cc.drawCircle(x, 470, 12, fill("#e8b84a", alpha=a))
    # valance
    val = skia.Path()
    val.moveTo(90, 0); val.lineTo(W - 90, 0); val.lineTo(W - 90, 96)
    n = 12
    for k in range(n, 0, -1):
        x1 = 90 + (W - 180) * (k - 1) / n
        xm = 90 + (W - 180) * (k - 0.5) / n
        val.quadTo(xm, 150, x1, 96)
    val.close()
    cc.drawPath(val, fill(shader=lin(0, 0, 0, 150, ["#5a0814", "#b01e30", "#8a1222"])))
    cc.drawPath(val, stroke("#e8b84a", 4))
    for k in range(n):
        xm = 90 + (W - 180) * (k + 0.5) / n
        cc.drawCircle(xm, 136, 7, fill("#e8b84a"))
    # stage lip
    cc.drawRect(skia.Rect.MakeLTRB(60, SY1 + 6, W - 60, SY1 + 44), fill(shader=lin(0, SY1, 0, SY1 + 44, ["#9a6a3a", "#5a3a1c"])))
    cc.drawRect(skia.Rect.MakeLTRB(60, SY1 + 44, W - 60, SY1 + 70), fill("#3a220e"))
    for k in range(9):
        x = 280 + k * 170
        cc.drawPath(rrect_path(x - 16, SY1 + 30, 32, 16, 6), fill("#2a1808"))
    if key:
        _CHROME[key] = surf.makeImageSnapshot()
        c.drawImage(_CHROME[key], 0, 0, LIN)


def footlights(c, t):
    for k in range(9):
        x = 280 + k * 170
        f = 0.9 + 0.1 * math.sin(t * 7 + k * 1.7)
        glow(c, x, SY1 + 32, 90 * f, "#ffcf7a", 0.35)


# ====================================================================== state & events
def _init(r, plan, state):
    state.update(dict(ei=0, puppets={}, order=[], backdrop="road", mood=plan.card.get("mood", "day"), mood_t=-9,
                      rain=False, rain_t=-9, storm=False, storm_mood=None, fx=[], swish=None, pending=None,
                      reacts=[], init=True))
    for (et, d) in sorted(plan.events, key=lambda e: e[0]):
        if d.name == "scene":
            state["backdrop"] = d.args[0]
            if d.kw.get("mood"):
                state["mood"] = d.kw["mood"]
            break
    if state["mood"] not in MOODS:
        state["mood"] = "day"
    state["mood_prev"] = state["mood"]
    state["audience"], state["asleep"] = audience_for(r, plan)
    from cards import five_season
    grown = ("clover", "applewood", "olive") if five_season() else ("clover", "applewood")
    state["adults"] = sorted({le.speaker for le in plan.lines if le.speaker in grown})


def audience_for(r, plan):
    """The friends present in the story scene just before the parable (all six if unknown; Pip too in the
    five-season episodes)."""
    from cards import kids
    KIDS = kids()
    segs = r.plan.segments
    idx = next((i for i, s in enumerate(segs) if s is plan), None)
    present, emo = None, {}
    if idx is not None:
        for j in range(idx - 1, -1, -1):
            s = segs[j]
            if s.type in ("STORY", "COLD_OPEN"):
                present = set()
                for (_, d) in sorted(s.events, key=lambda e: e[0]):
                    if d.name in ("cast", "enter") and d.args and d.args[0] in KIDS:
                        present.add(d.args[0])
                        if len(d.args) > 2:
                            emo[d.args[0]] = d.args[2]
                    elif d.name == "exit" and d.args and d.args[0] in present:
                        present.discard(d.args[0])
                    elif d.name == "emotion" and len(d.args) > 1:
                        emo[d.args[0]] = d.args[1]
                for le in s.lines:
                    for a in le.actors:
                        if a in KIDS:
                            present.add(a)
                break
    speakers = {le.speaker for le in plan.lines if le.speaker in KIDS}
    if not present:
        present = set(KIDS)
    present |= speakers
    kids = [k for k in KIDS if k in present]
    asleep = {k for k in kids if emo.get(k) == "sleepy" and k not in speakers}
    return kids, asleep


def apply_events(state, plan, t):
    evs = sorted(plan.events, key=lambda e: e[0])
    # a pending scene change lands at the middle of the curtain swish
    if state["pending"] and t >= state["pending"][0]:
        _, bd, mood = state["pending"]
        state["backdrop"] = bd
        state["puppets"].clear()
        state["order"].clear()
        if mood and mood != state["mood"]:
            state["mood_prev"], state["mood"], state["mood_t"] = mood, mood, t - 5
        state["pending"] = None
        state["storm"] = False
        state["rain"] = False
    while state["ei"] < len(evs) and evs[state["ei"]][0] <= t:
        et, d = evs[state["ei"]]
        state["ei"] += 1
        n, a, kw = d.name, d.args, d.kw
        P = state["puppets"]
        if n == "scene":
            if state.get("init"):
                state["init"] = False
                state["backdrop"] = a[0]
                continue
            state["swish"] = et
            state["pending"] = (et + 0.55, a[0], kw.get("mood"))
        elif n == "mood":
            if a and a[0] in MOODS:
                state["mood_prev"] = state["mood"]
                state["mood"], state["mood_t"] = a[0], et
        elif n == "puppet":
            pid, kind, x = a[0], a[1], a[2]
            old = P.get(pid)
            p = Puppet(pid, kind, x, et, kw.get("facing", "right" if float(x) < 0.5 else "left"), kw.get("y", "ground"),
                       kw.get("scale", 1.0))
            if old is not None and old.kind == kind:
                p.born = et - 5                 # already on screen: just re-position
            P[pid] = p
            if pid not in state["order"]:
                state["order"].append(pid)
        elif n == "pmove" and a and a[0] in P:
            p = P[a[0]]
            x0 = p.x_at(et)
            x1 = float(a[1])
            sp = SPEED.get(kw.get("speed", "walk"), 0.2)
            p.move = (et, x0, x1, max(0.4, abs(x1 - x0) / sp))
            p.x = x1
            if abs(x1 - x0) > 0.01:
                p.face = 1 if x1 > x0 else -1
        elif n == "pact" and a and a[0] in P:
            p = P[a[0]]
            act = a[1]
            if act in ONE_SHOT and act != "fall":
                p.shot = (act, et)
            elif act == "fall":
                p.shot = ("fall", et)
                p.act, p.act_t = "fall", et
            else:
                p.act, p.act_t = act, et
        elif n == "pface" and a and a[0] in P:
            P[a[0]].face = 1 if a[1] == "right" else -1
        elif n == "pexit" and a and a[0] in P:
            p = P[a[0]]
            x0 = p.x_at(et)
            side = a[1] if len(a) > 1 else ("left" if (p.face < 0 if p.kind not in ("boat", "ark") else x0 < 0.5) else "right")
            x1 = -0.25 if side == "left" else 1.25
            p.move = (et, x0, x1, max(0.6, abs(x1 - x0) / SPEED["walk"]))
            p.face = -1 if side == "left" else 1
            p.x = x1
            p.exit_at = et + p.move[3]
        elif n == "pfx":
            fx = a[0]
            tgt = a[1] if len(a) > 1 else None
            if fx == "rain_on":
                state["rain"], state["rain_t"] = True, et
            elif fx == "rain_off":
                state["rain"], state["rain_t"] = False, et
            elif fx == "storm_on":
                state["storm"], state["rain"], state["rain_t"] = True, True, et
                state["storm_mood"] = state["mood"]
                state["mood_prev"], state["mood"], state["mood_t"] = state["mood"], "storm", et
                state["reacts"].append((et, "scared"))
            elif fx == "storm_off":
                state["storm"], state["rain"], state["rain_t"] = False, False, et
                back = state.get("storm_mood") or "day"
                if state["mood"] == "storm":
                    state["mood_prev"], state["mood"], state["mood_t"] = "storm", back if back != "storm" else "day", et
                state["reacts"].append((et, "surprised"))
            elif fx in ("glow", "unglow") and tgt in P:
                P[tgt].glow, P[tgt].glow_t = (1.0 if fx == "glow" else 0.0), et
                if fx == "glow":
                    state["reacts"].append((et, "surprised"))
            else:
                state["fx"].append((et, fx, tgt))
                if fx == "lightning":
                    state["reacts"].append((et, "scared"))
                elif fx in ("rainbow", "hearts", "dove"):
                    state["reacts"].append((et, "joyful"))
    for pid in [k for k, p in state["puppets"].items() if p.exit_at is not None and t > p.exit_at]:
        del state["puppets"][pid]
        state["order"].remove(pid)


# ====================================================================== drawing
def draw_screen(c, state, t):
    cols = mood_cols(state, t)
    centre, middle, edge, ink = cols
    flick = 1 + 0.015 * math.sin(t * 9.1) * math.sin(t * 5.3)
    shake = (0, 0)
    for (et, fx, tgt) in state["fx"]:
        if fx == "shake" and 0 <= t - et < 0.9:
            k = 1 - (t - et) / 0.9
            shake = (9 * k * math.sin(t * 63), 5 * k * math.cos(t * 51))
    if state["storm"]:
        shake = (shake[0] + 2 * math.sin(t * 7), shake[1])
    c.save()
    clip = skia.Path(); clip.addRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1))
    c.clipPath(clip, doAntiAlias=True)
    c.drawPaint(fill(shader=rad(960, 300, 980 * flick, [centre, middle, edge], [0, 0.5, 1])))
    # sky light: sun / moon / stars / clouds
    mood = state["mood"]
    if mood in ("day", "dawn", "sunset"):
        sy = {"day": 200, "dawn": 470, "sunset": 430}[mood]
        glow(c, 1340, sy, 260, "#fff8e0", 0.75)
        c.drawCircle(1340, sy, 56, fill(shader=rad(1340, sy, 56, ["#ffffff", "#fffbe8", mix(centre, "#ffffff", 0.5)])))
    elif mood == "night":
        glow(c, 1360, 190, 160, "#ffffff", 0.35)
        moon = skia.Path(); moon.addCircle(1360, 190, 46)
        cut = skia.Path(); cut.addCircle(1382, 176, 42)
        moon = skia.Op(moon, cut, skia.PathOp.kDifference_PathOp)
        c.drawPath(moon, fill("#fffbe8", alpha=0.95))
        rnd = random.Random(5)
        for k in range(40):
            x, y = rnd.uniform(SX0, SX1), rnd.uniform(SY0, 460)
            tw = 0.5 + 0.5 * math.sin(t * 2 + k)
            c.drawCircle(x, y, 1.6 + rnd.random() * 1.4, fill("#ffffff", alpha=0.35 + 0.5 * tw))
    if mood == "storm" or state["storm"]:
        sa = 0.92 if state["storm"] else 0.6
        span = SX1 - SX0 + 700
        for k in range(6):
            x = (k * 300 + t * (34 + 12 * k)) % span + SX0 - 350
            y = 262 + (k % 3) * 40 + 6 * math.sin(t * 0.7 + k)
            c.save(); c.translate(x, y); c.scale(1.0 + 0.12 * (k % 2), 1.0)
            c.drawPath(cloud_path(k), fill(ink, alpha=sa * (0.75 if k % 3 == 2 else 1.0)))
            c.restore()
    c.translate(*shake)
    # backdrop + water
    bp = skia.Paint()
    bp.setColorFilter(skia.ColorFilters.Blend(skia.Color(*_rgb(mix(ink, edge, 0.32))), skia.BlendMode.kSrcIn))
    c.drawImage(backdrop_image(state["backdrop"]), 0, 0, LIN, bp)
    if state["backdrop"] == "sea":
        draw_waves(c, t, state["storm"], "#000000")
    # rainbow (light through coloured gels)
    for (et, fx, tgt) in state["fx"]:
        if fx == "rainbow" and t >= et:
            a = clamp((t - et) / 1.6, 0, 1)
            for k, col in enumerate(("#ff4d4d", "#ff9a2a", "#ffe14d", "#5cd65c", "#4da6ff", "#9b6bff")):
                p = skia.Path()
                rr = 560 - k * 22
                p.addArc(skia.Rect.MakeLTRB(960 - rr, 700 - rr, 960 + rr, 700 + rr), 180, 180)
                c.drawPath(p, stroke(col, 22, 0.6 * a))
    # puppets (scenery first, then animals, then people; boats over their crews)
    P = state["puppets"]
    order = sorted(state["order"], key=lambda k: (0 if P[k].kind not in PEOPLE | ANIMALS and P[k].kind not in ("boat", "ark") else
                                                  2 if P[k].kind in ("boat", "ark") else 1, P[k].ymode == "back" and -1 or 0))
    boats = [b for b in P.values() if b.kind in ("boat", "ark")]
    carriers = [sx(b.x_at(t)) for b in P.values() if b.kind in PEOPLE and b.act == "carry"]
    for k in order:
        p = P[k]
        x = sx(p.x_at(t))
        if p.kind in ("lamb", "sheep") and any(abs(x - cx) < 190 for cx in carriers):
            continue          # it is up on the carrier's shoulders
        y = p.base_y()
        rise = ease_out(clamp((t - p.born) / 0.5, 0, 1))
        y += (1 - rise) * 260
        s = p.scale * PSCALE * (1.15 if p.kind in PEOPLE else 1.0)
        pivot = None
        if p.kind in ("boat", "ark"):
            y += boat_heave(state, t, p)
        elif p.kind in PEOPLE | ANIMALS and p.ymode == "water" and boats:
            # crew ride in the nearest boat: kept inside the hull, rocking and heaving with it
            b = min(boats, key=lambda b: abs(b.x_at(t) - p.x_at(t)))
            bx, bs = sx(b.x_at(t)), b.scale * PSCALE
            by = b.base_y() + boat_heave(state, t, b) + (1 - ease_out(clamp((t - b.born) / 0.5, 0, 1))) * 260
            half = (230 if b.kind == "ark" else 150) * bs
            lim = max(0.0, half - 92 * s) if p.act in ("lie", "sleep") else half * 0.6
            x = bx + clamp(x - bx, -lim, lim)
            y = by - 16 * bs + (1 - rise) * 260
            pivot = (bx, by, boat_rock(state, t, b))
        if p.kind == "dove" and p.ymode == "high":
            y += 8 * math.sin(t * 3)
        # walking odometer
        prev = state.setdefault("px_prev", {}).get(k)
        cur = p.x_at(t)
        if prev is not None:
            p.walk_dist += abs(cur - prev)
        state["px_prev"][k] = cur
        gl = clamp((t - p.glow_t) / 0.7, 0, 1) if p.glow else (1 - clamp((t - p.glow_t) / 0.7, 0, 1)) * (p.glow_t > 0)
        holy = 0.55 if p.kind == "jesus" else 0.0
        g = max(gl, holy)
        c.save()
        if pivot:
            c.translate(pivot[0], pivot[1]); c.rotate(pivot[2]); c.translate(-pivot[0], -pivot[1])
        if g > 0.01:
            r0 = 150 * p.scale * PSCALE * (1.6 if p.kind in ("vine", "ark", "palace") else 1.0)
            glow(c, x, y - 90 * s, r0 * (1 + 0.04 * math.sin(t * 3)), "#fffbea", 0.9 * g)
            glow(c, x, y - 90 * s, r0 * 0.55, "#ffffff", 0.7 * g)
        c.save()
        c.translate(x, y)
        if p.kind in PEOPLE | ANIMALS and rise > 0.99:
            # a puppet on a rod is never perfectly still: tiny sway and bob from the puppeteer's hand
            ph = (zlib.crc32(k.encode()) % 100) / 16.0
            c.translate(0, -2.0 * abs(math.sin(t * 1.9 + ph)))
            c.rotate(1.1 * math.sin(t * 1.3 + ph))
        c.scale(s * p.face, s)
        if p.kind in PEOPLE:
            q = _pose(p, t)
            draw_person(c, p.kind, t, q, ink, centre)
        elif p.kind in ANIMALS:
            draw_animal(c, p.kind, t, p, ink, centre)
        else:
            draw_object(c, p.kind, t, p, ink, centre, state)
        c.restore()
        if p.kind in PEOPLE and p.act == "sleep" and rise > 0.5:
            hx, hy = x - 85 * s * p.face, y - 40 * s
            f = font("title", int(30 * s / 1.4))
            for zk in range(3):
                u = (t * 0.55 + zk / 3) % 1
                draw_text(c, "z", hx - p.face * (16 + 18 * zk + 10 * u) * s / 1.4, hy - (30 + 70 * u) * s / 1.4, f, ink,
                          "center", alpha=0.85 * (1 - u))
        c.restore()
        # puppet rod
        if p.kind in PEOPLE | ANIMALS and p.ymode != "water" and rise > 0.2:
            hx = x + 16 * p.face * s
            c.drawLine(hx, y - 60 * s, hx + 40 * p.face, SY1 + 20, stroke("#000000", 2.4, 0.45))
    # doves in flight, hearts
    for (et, fx, tgt) in state["fx"]:
        u = t - et
        if fx == "dove" and 0 <= u < 3.6:
            v = u / 3.6
            x = lerp(SX0 - 60, SX1 + 60, v)
            y = 300 - 120 * math.sin(math.pi * v)
            c.save(); c.translate(x, y); c.scale(1.4, 1.4)
            flap = math.sin(u * 14)
            c.drawOval(skia.Rect.MakeLTRB(-22, -8, 18, 8), fill(ink))
            c.drawCircle(20, -6, 8, fill(ink))
            c.drawPath(poly([(26, -8), (36, -4), (26, -2)]), fill(ink))
            c.drawPath(poly([(-20, 0), (-38, -8), (-36, 6)]), fill(ink))
            c.drawPath(smooth_closed([(-8, -2), (6, -2), (-2, -2 - 34 * flap), (-14, -2 - 30 * flap)], 0.4), fill(ink))
            c.restore()
        elif fx == "hearts" and 0 <= u < 3.0:
            from fxlib import heart
            if tgt and tgt in P:
                hx, hy = sx(P[tgt].x_at(t)), P[tgt].base_y() - 150
            else:
                hx, hy = 960, 420
            for k in range(6):
                v = (u - k * 0.18) / 2.2
                if 0 <= v <= 1:
                    heart(c, hx + 70 * math.sin(k * 2.3 + v * 3), hy - 220 * v, 0.6 + 0.2 * (k % 3), "#ff8fb0", 0.85 * (1 - v))
    # rain
    if state["rain"] or t - state["rain_t"] < 1.2:
        dens = 1.0 if state["rain"] else 1 - (t - state["rain_t"]) / 1.2
        dens *= clamp((t - state["rain_t"]) / 0.8, 0, 1) if state["rain"] else 1
        n = int((140 if state["storm"] else 80) * dens)
        rnd = random.Random(int(t * 24))
        for k in range(n):
            x = rnd.uniform(SX0 - 60, SX1)
            y = rnd.uniform(SY0, SY1)
            c.drawLine(x, y, x - 10, y + 34, stroke("#000000", 2, 0.32))
    c.restore()
    # lightning flash
    for (et, fx, tgt) in state["fx"]:
        if fx == "lightning" and 0 <= t - et < 0.5:
            u = (t - et) / 0.5
            a = (1 - u) * (0.85 if (u > 0.12 or int(t * 30) % 2) else 0.3)
            c.save(); c.clipRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1))
            c.drawPaint(fill("#f4f8ff", alpha=a))
            bolt = poly([(1080, SY0), (1030, 230), (1070, 230), (1000, 420), (1110, 210), (1070, 210), (1130, SY0)])
            c.drawPath(bolt, fill("#ffffff", alpha=min(1, a * 1.4)))
            c.restore()
    # cloth texture & edge vignette
    c.save()
    c.clipRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1))
    c.drawRect(skia.Rect.MakeLTRB(SX0, SY0, SX1, SY1),
               fill(shader=rad(960, 380, 900, ["#00000000", "#00000000", "#000000"], [0, 0.66, 1]), alpha=0.38))
    c.restore()


def draw_audience(r, c, plan, state, t):
    from cards import draw_char, mouth_for
    kids = state["audience"]
    n = len(kids)
    if n:
        span = min(1080, 216 * (n - 1))
        xs = [960 - span / 2 + (span / (n - 1) if n > 1 else 0) * i for i in range(n)]
    c.saveLayer(None, None)
    # storyteller beside the stage
    adults = [("bo", 150, 1)] + [(a, W - 150, -1) for a in state["adults"][:1]]
    for cid, x, facing in adults:
        m, le = mouth_for(plan, cid, t)
        emo = getattr(le.mods, "emotion", None) if le and le.mods is not None else None
        draw_char(c, cid, x, 1175, 0.9, t, emo or ("loving" if cid == "bo" else "happy"), mouth=m, speaking=le is not None,
                  facing=facing, look=(0.5 * facing, -0.1), phase=0.6 if cid == "bo" else 1.4)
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
        draw_char(c, cid, x, 1098, 0.74, t, emo, mouth=m, speaking=le is not None, facing=1 if x < 960 else -1,
                  look=look, phase=i * 0.9)
        if cid in state["asleep"]:
            from fxlib import draw_emote
            draw_emote(c, "zzz", x, 840, (t % 2.0) + 0.2)
    # warm, dim theatre light on the audience
    p = skia.Paint()
    p.setColor4f(skia.Color4f(0.82, 0.74, 0.7, 1.0))
    p.setBlendMode(skia.BlendMode.kModulate)
    c.drawPaint(p)
    c.restore()
    centre = mood_cols(state, t)[1]
    glow(c, 960, 760, 900, centre, 0.22)


def _line_now(plan, t):
    for le in plan.lines:
        if le.start <= t < le.end:
            return le
    return None


def camera(state, plan, t, rel):
    """Push in on the screen while the story is told; pull back to the audience when a friend
    speaks, at scene changes (curtain swish) and at the start and end."""
    from cards import kids
    KIDS = kids()
    le = _line_now(plan, t)
    if le is not None and le.speaker in KIDS:
        state["kid_t"] = t
    remain = plan.end - t
    wide = (rel < 3.6 or remain < 2.6 or t - state.get("kid_t", -9) < 0.9
            or (state["swish"] is not None and -0.3 <= t - state["swish"] < 1.4))
    target = 1.0 if wide else 1.27
    z = state.get("zoom", 1.0)
    dt = t - state.get("zoom_t", t)
    z += (target - z) * (1 - math.exp(-dt * 2.4))
    state["zoom"], state["zoom_t"] = z, t
    u = clamp((z - 1) / 0.27, 0, 1)
    people = [sx(p.x_at(t)) for p in state["puppets"].values() if p.kind in PEOPLE | ANIMALS]
    fx = 960 + (0.22 * (sum(people) / len(people) - 960) if people else 0)
    half = 960 / max(z, 1e-3)
    fx = clamp(fx, half, W - half)
    fy = 384 + 6 * math.sin(t * 0.21)
    fx, fy = lerp(960, fx, u), lerp(540, fy, u)
    vh = 540 / max(z, 1e-3)
    return z, fx, clamp(fy, vh, H - vh)


def parable_card(r, c, plan, t, rel, state):
    import cards
    if cards.ART4:   # five-season episodes in the storybook look (ENGINE 4): the story is told in a living picture book
        import picturebook
        return picturebook.parable_card(r, c, plan, t, rel, state)
    if not state.get("_shadow"):
        state["_shadow"] = True
        _init(r, plan, state)
    apply_events(state, plan, t)
    z, fx, fy = camera(state, plan, t, rel)
    c.save()
    c.translate(960, 540); c.scale(z, z); c.translate(-fx, -fy)
    c.drawImage(chrome_back(), 0, 0, LIN)
    draw_screen(c, state, t)
    # curtains: closed title card, opening, swish at scene changes, closing at the end
    open_u = ease(clamp((rel - 1.9) / 1.3, 0, 1))
    if state["swish"] is not None and 0 <= t - state["swish"] < 1.1:
        u = (t - state["swish"]) / 1.1
        open_u = min(open_u, 1 - 0.92 * math.sin(math.pi * u))
    remain = plan.end - t
    open_u = min(open_u, ease(clamp((remain - 0.1) / 1.2, 0, 1)))
    draw_frame_and_curtains(c, open_u, t, cache=z < 1.005)
    footlights(c, t)
    if open_u < 0.98 and rel < 4:
        a = clamp(1 - open_u * 1.6, 0, 1) * clamp(rel / 0.4, 0, 1)
        draw_text(c, "A STORY FROM THE BIBLE", 960, 300, font("fredoka", 46, 700), "#ffe9a8", "center", alpha=a,
                  outline_color="#3a0610", outline_w=6)
        title = plan.card.get("title", "").upper()
        f = font("title", 96 if len(title) < 22 else 76)
        draw_text(c, title, 960, 420, f, "#ffd34d", "center", outline_color="#3a0610", outline_w=12, alpha=a,
                  shadow=(0, 8, "#000000", 0.4, 4))
        draw_text(c, plan.card.get("ref", ""), 960, 500, font("fredoka", 50, 600), "#ffffff", "center", alpha=a,
                  outline_color="#3a0610", outline_w=6)
        _book_icon(c, 960, 200, a)
    draw_audience(r, c, plan, state, t)
    c.restore()


def _book_icon(c, x, y, a):
    c.save(); c.translate(x, y)
    for s in (-1, 1):
        pg = smooth_closed([(0, -6), (s * 60, -20), (s * 66, 30), (0, 40)], 0.2)
        c.drawPath(pg, fill("#fff6dc", alpha=a)); c.drawPath(pg, stroke("#8a5a20", 3, a))
        for k in range(3):
            c.drawLine(s * 12, 2 + k * 10, s * 50, -6 + k * 10, stroke("#c9a46a", 2, a))
    c.drawLine(0, -6, 0, 40, stroke("#8a5a20", 3, a))
    glow(c, 0, 10, 110, "#ffe9a8", 0.35 * a)
    c.restore()
