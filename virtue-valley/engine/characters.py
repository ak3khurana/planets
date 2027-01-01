"""The cast of Virtue Valley, drawn procedurally with skia.

Every character is drawn in local coordinates: origin at the feet (ground contact),
negative y is up, facing RIGHT. The renderer flips for left-facing.
"""
import math
import random
from dataclasses import dataclass, field

import skia

from art import (blob, ellipse, fill, glow, hexc, oval_path, poly, rad, lin, shade, shaded_fill,
                 smooth_closed, smooth_open, soft_shadow, stroke, mix)

INK = "#2b2233"
FROWN_TALK = False   # v3 (set per episode by the renderer): unhappy faces talk with a downturned mouth

EMO = {
    "neutral": dict(lid=0.12, brow=0, tilt=0, smile=0.35, eye=1.0, pupil=1.0, mouth="smile", blush=0.3),
    "happy": dict(lid=0.06, brow=-4, tilt=0, smile=0.85, eye=1.0, pupil=1.0, mouth="smile", blush=0.5),
    "joyful": dict(arc=True, brow=-8, tilt=0, smile=1.0, mouth="open_smile", blush=0.7),
    "excited": dict(lid=0.0, brow=-9, tilt=0, smile=1.0, eye=1.12, pupil=1.08, mouth="open_smile", blush=0.65, star=True),
    "sad": dict(lid=0.32, brow=2, tilt=20, smile=-0.7, eye=0.96, pupil=1.0, mouth="frown", blush=0.2, lid_tilt=-14),
    "hurt": dict(lid=0.28, brow=0, tilt=22, smile=-0.6, eye=1.0, pupil=0.95, mouth="wavy", blush=0.25, lid_tilt=-12),
    "worried": dict(lid=0.06, brow=-5, tilt=18, smile=-0.3, eye=1.05, pupil=0.85, mouth="wavy", blush=0.2),
    "scared": dict(lid=0.0, brow=-11, tilt=22, smile=-0.45, eye=1.18, pupil=0.6, mouth="wavy", blush=0.1),
    "angry": dict(lid=0.3, brow=5, tilt=-24, smile=-0.55, eye=1.0, pupil=0.9, mouth="frown", blush=0.3, lid_tilt=16),
    "surprised": dict(lid=0.0, brow=-15, tilt=0, smile=0.0, eye=1.2, pupil=0.7, mouth="o", blush=0.25),
    "guilty": dict(lid=0.38, brow=0, tilt=15, smile=-0.25, eye=1.0, pupil=0.95, mouth="wavy", blush=0.35, look=(0.55, 0.6)),
    "proud": dict(arc=True, brow=-5, tilt=0, smile=0.85, mouth="smile", blush=0.45, chin=-4),
    "thinking": dict(lid=0.18, brow=-5, tilt=0, smile=0.05, eye=1.0, pupil=0.95, mouth="smirk", blush=0.25, look=(0.55, -0.75), asym=10),
    "sleepy": dict(lid=0.72, brow=2, tilt=4, smile=0.15, eye=1.0, pupil=1.0, mouth="flat", blush=0.3),
    "determined": dict(lid=0.22, brow=3, tilt=-12, smile=0.45, eye=1.0, pupil=1.0, mouth="smile", blush=0.35, lid_tilt=6),
    "embarrassed": dict(lid=0.22, brow=-3, tilt=12, smile=0.25, eye=1.0, pupil=0.95, mouth="wavy", blush=1.0, look=(0.45, 0.7)),
    "loving": dict(arc=True, brow=-5, tilt=6, smile=0.95, mouth="smile", blush=0.95),
    "shy": dict(lid=0.22, brow=-3, tilt=10, smile=0.4, eye=1.0, pupil=1.0, mouth="smile", blush=0.95, look=(0.45, 0.6)),
    "sneaky": dict(lid=0.45, brow=2, tilt=-9, smile=0.55, eye=1.0, pupil=0.95, mouth="smirk", blush=0.3, look=(0.85, 0.05)),
    "tired": dict(lid=0.55, brow=0, tilt=9, smile=-0.1, eye=1.0, pupil=1.0, mouth="flat", blush=0.2),
}


@dataclass
class Pose:
    t: float = 0.0
    emotion: str = "neutral"
    mouth: float = 0.0          # 0..1 speaking openness
    mround: float = 0.0         # -1 wide .. +1 round (viseme proxy)
    shock: float = 0.0          # >0: big round "gasp" mouth (thumbnails / stills)
    speaking: bool = False
    blink: float = 0.0          # 0..1
    look: tuple = (0.25, 0.0)   # pupil direction (-1..1)
    arm_l: float = 12.0         # outward raise angles (deg)
    arm_r: float = 12.0
    bend_l: float = 0.0         # elbow bend (deg): + lifts the forearm further, - folds it back in
    bend_r: float = 0.0
    stretch_l: float = 1.0      # rubber-hose reach (1 = rest length)
    stretch_r: float = 1.0
    leg_l: float = 0.0
    leg_r: float = 0.0
    head_rot: float = 0.0
    head_dy: float = 0.0
    sx: float = 1.0
    sy: float = 1.0
    spots: bool = False
    scarf: bool = True          # Gigi's red scarf (hidden while it is "lost")
    specs_up: float = 0.0       # Grandpa Bo's spectacles pushed up onto his forehead (0 = on his nose)
    holding: str = None
    seed: int = 0
    tears: float = 0.0
    walk: float = 0.0           # 0..1 walking intensity
    glow: float = 0.0
    asleep: float = 0.0         # 0..1: eyes close into soft sleeping curves
    seated: float = 0.0         # 0..1 sitting down (posture)
    lying: float = 0.0          # 0..1 lying back (posture)
    ground: float = 0.0         # local y of the ground (moves up when seated)


def emo(pose):
    return EMO.get(pose.emotion, EMO["neutral"])


# ------------------------------------------------------------------ shared face parts
def draw_eye(c, x, y, r, pose, skin, iris="#3a2a2a", lashes=False, side=1, lid_color=None):
    e = emo(pose)
    if pose.asleep >= 0.5:        # sound asleep: a gentle closed curve with a little lash flick
        p = skia.Path()
        p.moveTo(x - r * 0.78, y + r * 0.05)
        p.quadTo(x, y + r * 0.62, x + r * 0.78, y + r * 0.05)
        c.drawPath(p, stroke(INK, max(3.0, r * 0.26)))
        if lashes:
            for k in (0.45, 0.8):
                bx = x + side * r * k
                c.drawLine(bx, y + r * (0.36 if k < 0.6 else 0.22), bx + side * r * 0.18, y + r * 0.62,
                           stroke(INK, r * 0.13))
        return
    if e.get("arc"):
        p = skia.Path()
        p.moveTo(x - r * 0.75, y + r * 0.15)
        p.quadTo(x, y - r * 0.85, x + r * 0.75, y + r * 0.15)
        c.drawPath(p, stroke(INK, max(3.0, r * 0.28)))
        if lashes:
            c.drawLine(x + side * r * 0.7, y + r * 0.05, x + side * r * 1.0, y - r * 0.2, stroke(INK, r * 0.16))
        return
    s = e.get("eye", 1.0)
    rx, ry = r * 0.8 * s, r * 1.0 * s
    lid = max(e.get("lid", 0.1), pose.blink)
    lid = min(lid, 1.0)
    # sclera
    eye_path = oval_path(x, y, rx, ry)
    c.drawPath(eye_path, fill("#ffffff"))
    c.save()
    c.clipPath(eye_path, doAntiAlias=True)
    lx, ly = pose.look
    lk = e.get("look")
    if lk:
        lx, ly = lk[0] if pose.look[0] >= 0 else -lk[0], lk[1]
    pr = e.get("pupil", 1.0)
    px, py = x + lx * rx * 0.38, y + ly * ry * 0.32
    c.drawOval(ellipse(px, py, rx * 0.66 * pr, ry * 0.7 * pr), fill(shader=rad(px - rx * 0.2, py - ry * 0.3, ry * 0.9, [shade(iris, 0.25), iris, "#140d14"], [0, 0.6, 1])))
    c.drawOval(ellipse(px, py + ry * 0.05, rx * 0.36 * pr, ry * 0.4 * pr), fill("#120a12"))
    if e.get("star"):
        star(c, px + rx * 0.22, py - ry * 0.26, r * 0.28, "#ffffff")
    else:
        c.drawCircle(px + rx * 0.24, py - ry * 0.3, r * 0.2 * pr + 1, fill("#ffffff"))
    c.drawCircle(px - rx * 0.22, py + ry * 0.28, r * 0.09 + 0.5, fill("#ffffff", alpha=0.85))
    # upper lid
    if lid > 0.01:
        lid_y = y - ry + lid * 2 * ry
        tilt = e.get("lid_tilt", 0) * side
        c.save()
        c.translate(x, lid_y)
        c.rotate(tilt)
        c.drawRect(skia.Rect.MakeLTRB(-rx * 2, -ry * 3, rx * 2, 0), fill(lid_color or skin))
        c.drawLine(-rx * 1.5, 0, rx * 1.5, 0, stroke(INK, max(2.0, r * 0.16)))
        c.restore()
    c.restore()
    c.drawPath(eye_path, stroke(INK, max(2.0, r * 0.13)))
    if lashes and lid < 0.8:
        ty = y - ry + lid * 2 * ry
        for i, a in enumerate((0.55, 0.85)):
            bx = x + side * rx * a
            c.drawLine(bx, ty + ry * 0.12 * i, bx + side * r * 0.32, ty - r * 0.28 + ry * 0.12 * i, stroke(INK, r * 0.14))
    # tears
    if pose.tears > 0:
        tx = x + side * rx * 0.3
        ty = y + ry * 0.9 + pose.tears * r * 2.4
        tear = skia.Path()
        tear.moveTo(tx, ty - r * 0.55)
        tear.cubicTo(tx + r * 0.38, ty, tx + r * 0.3, ty + r * 0.45, tx, ty + r * 0.45)
        tear.cubicTo(tx - r * 0.3, ty + r * 0.45, tx - r * 0.38, ty, tx, ty - r * 0.55)
        c.drawPath(tear, fill("#8fd3ff", alpha=0.9 * (1 - max(0, pose.tears - 0.8) * 5)))


def star(c, x, y, r, color, points=4, inner=0.38, alpha=1.0):
    pts = []
    for i in range(points * 2):
        a = math.pi * i / points - math.pi / 2
        rr = r if i % 2 == 0 else r * inner
        pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    c.drawPath(poly(pts), fill(color, alpha=alpha))


def draw_brow(c, x, y, length, pose, side, color=INK, width=6.0, bushy=False):
    e = emo(pose)
    tilt = e.get("tilt", 0)
    asym = e.get("asym", 0)
    dy = e.get("brow", 0) + (-asym if side > 0 else 0)
    c.save()
    c.translate(x, y + dy)
    # inner end is toward the centre (opposite side); raising inner = +tilt
    c.rotate(tilt * side)
    if bushy:
        for i in range(5):
            fx = -length / 2 + i * length / 4
            c.drawCircle(fx, -abs(i - 2) * 1.5, width * 0.85, fill(color))
        c.drawOval(ellipse(0, 0, length * 0.62, width * 0.95), fill(color))
    else:
        c.drawLine(-length / 2, 0, length / 2, 0, stroke(color, width))
    c.restore()


def draw_mouth(c, x, y, w, pose, lip=INK, inner="#5b2333", tongue="#f07a8a"):
    w = w * 1.22
    e = emo(pose)
    sm = e.get("smile", 0.3)
    m = pose.mouth if pose.speaking else 0.0
    shape = e.get("mouth", "smile")
    if pose.shock > 0:
        k = pose.shock
        p = oval_path(x, y + w * 0.32 * k, w * 0.42 * (0.8 + 0.2 * k), w * 0.55 * k)
        c.drawPath(p, fill(inner))
        c.save()
        c.clipPath(p, doAntiAlias=True)
        b = p.getBounds()
        c.drawOval(ellipse(x, b.bottom(), w * 0.3, w * 0.24 * k), fill(tongue))
        c.restore()
        c.drawPath(p, stroke(lip, max(2.5, w * 0.1)))
        return
    if m > 0.04 or shape in ("open_smile", "o"):
        if m > 0.04:
            r = pose.mround
            mw = w * (0.84 + 0.4 * m) * (1 - 0.34 * r)
            mh = w * (0.14 + 0.78 * m) * (1 + 0.22 * max(r, 0) - 0.18 * max(-r, 0))
        elif shape == "o":
            mw, mh = w * 0.45, w * 0.55
        else:
            mw, mh = w * 1.05, w * 0.55
        if shape == "o" and m <= 0.04:
            p = oval_path(x, y + mh * 0.2, mw / 2, mh / 2)
        elif FROWN_TALK and m > 0.04 and sm < -0.2:
            # v3: an unhappy face talks with a downturned mouth (arched top, corners pulled down),
            # so a sad line never reads as a grin
            k = min(1.0, -sm)
            cy = y + mh * 0.62
            p = skia.Path()
            p.moveTo(x - mw / 2, cy)
            p.cubicTo(x - mw * 0.42, cy - mh * 1.05, x + mw * 0.42, cy - mh * 1.05, x + mw / 2, cy)
            p.quadTo(x, cy - mh * 0.2 * k, x - mw / 2, cy)
            p.close()
        else:
            curve = max(-0.4, sm) * w * 0.18
            p = skia.Path()
            p.moveTo(x - mw / 2, y - curve * 0.3)
            p.quadTo(x, y + curve * 0.5, x + mw / 2, y - curve * 0.3)
            p.cubicTo(x + mw * 0.45, y + mh * 0.9, x - mw * 0.45, y + mh * 0.9, x - mw / 2, y - curve * 0.3)
            p.close()
        c.drawPath(p, fill(inner))
        c.save()
        c.clipPath(p, doAntiAlias=True)
        b = p.getBounds()
        c.drawOval(ellipse(x, b.bottom() + mh * 0.05, mw * 0.36, mh * 0.42), fill(tongue))
        if mh > w * 0.3:
            c.drawRect(skia.Rect.MakeLTRB(b.left(), b.top() - 2, b.right(), b.top() + mh * 0.16), fill("#ffffff", alpha=0.95))
        c.restore()
        c.drawPath(p, stroke(lip, max(2.5, w * 0.1)))
        return
    p = skia.Path()
    if shape == "wavy":
        p.moveTo(x - w * 0.45, y)
        p.cubicTo(x - w * 0.2, y - w * 0.18, x - w * 0.05, y + w * 0.18, x + w * 0.1, y)
        p.cubicTo(x + w * 0.22, y - w * 0.14, x + w * 0.35, y + w * 0.1, x + w * 0.45, y)
    elif shape == "flat":
        p.moveTo(x - w * 0.28, y)
        p.lineTo(x + w * 0.28, y)
    elif shape == "smirk":
        p.moveTo(x - w * 0.35, y + w * 0.06)
        p.quadTo(x + w * 0.05, y + w * 0.2 * max(sm, 0.2), x + w * 0.42, y - w * 0.16)
    else:
        d = sm * w * 0.38
        p.moveTo(x - w * 0.5, y - d * 0.25)
        p.quadTo(x, y + d, x + w * 0.5, y - d * 0.25)
    c.drawPath(p, stroke(lip, max(3.0, w * 0.13)))


def draw_cheeks(c, x, y, dx, r, pose, color="#ff8fa3"):
    a = emo(pose).get("blush", 0.3)
    if a <= 0.02:
        return
    for s in (-1, 1):
        p = skia.Paint(AntiAlias=True)
        p.setShader(rad(x + s * dx, y, r, [hexc(color, 0.55 * a), hexc(color, 0)]))
        c.drawCircle(x + s * dx, y, r, p)


def arm_geom(x, y, length, angle, outward=1, bend=0.0, stretch=1.0):
    """Shoulder (x,y) -> elbow -> hand for a two-part rubber-hose arm.
    angle: outward raise of the upper arm (0 = hanging down); bend: extra rotation of the forearm."""
    half = length * stretch * 0.5
    sx = -outward                      # device x direction of "outward"

    def d(deg):
        r = math.radians(deg)
        return sx * math.sin(r), math.cos(r)
    ux, uy = d(angle)
    fx, fy = d(angle + bend)
    ex, ey = x + half * ux, y + half * uy
    return (ex, ey), (ex + half * fx, ey + half * fy), (ux, uy), (fx, fy), half


def limb(c, x, y, length, angle, width, color, line=INK, hand=None, hand_r=None, outward=1, end_color=None,
         bend=0.0, stretch=1.0):
    """Rubber-hose limb from the shoulder (x,y): a smooth curve through a soft elbow.
    With bend=0 and stretch=1 it is the old straight capsule."""
    (ex, ey), (hx, hy), (ux, uy), (fx, fy), half = arm_geom(x, y, length, angle, outward, bend, stretch)
    p = skia.Path()
    p.moveTo(x, y)
    if abs(bend) < 0.5:
        p.lineTo(hx, hy)
    else:
        k = 0.62 * half
        p.cubicTo(x + k * ux, y + k * uy, hx - k * fx, hy - k * fy, hx, hy)
    outline = stroke(line, width + 5.2, 0.85)
    body = stroke(color, width)
    c.drawPath(p, outline)
    c.drawPath(p, body)
    if hand:
        hr = hand_r or width * 0.75
        c.drawCircle(hx, hy, hr, fill(hand))
        c.drawCircle(hx, hy, hr, stroke(line, 2.6, 0.85))
    elif end_color:
        tip = skia.Path()
        tip.moveTo(hx - fx * width * 0.55, hy - fy * width * 0.55)
        tip.lineTo(hx, hy)
        tp = stroke(end_color, width)
        c.drawPath(tip, tp)
    return hx, hy


def hand_pos(x, y, length, angle, outward=-1, bend=0.0, stretch=1.0):
    """Where the hand is (front arm by default, which is drawn with outward=-1)."""
    return arm_geom(x, y, length, angle, outward, bend, stretch)[1]


def shoe(c, x, y, w, h, color, sole="#ffffff"):
    p = skia.Path()
    p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x - w * 0.42, y - h, x + w * 0.58, y), h * 0.6, h * 0.6))
    c.drawPath(p, fill(color))
    c.drawRect(skia.Rect.MakeLTRB(x - w * 0.42, y - h * 0.28, x + w * 0.58, y), fill(sole, alpha=0.9))
    c.drawPath(p, stroke(INK, 2.6, 0.85))


def spots_on(c, clip_path, cx, cy, rx, ry, seed, color="#8a5a2b"):
    rnd = random.Random(seed)
    c.save()
    c.clipPath(clip_path, doAntiAlias=True)
    for _ in range(11):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0.1, 0.85)
        x = cx + math.cos(a) * rx * d
        y = cy + math.sin(a) * ry * d
        r = rnd.uniform(5, 11)
        c.drawOval(ellipse(x, y, r * 1.15, r), fill(color, alpha=0.85))
    c.restore()


# ------------------------------------------------------------------ base character
class Character:
    id = "base"
    name = "Base"
    height = 300
    color = "#ffffff"     # name/subtitle colour
    skin = "#ffffff"
    lashes = False
    width = 150

    def head_top(self):
        return -self.height - 10

    def hand(self, pose):
        return (60, -120)

    def draw(self, c, pose):
        raise NotImplementedError


# ------------------------------------------------------------------ GIGI the goat
class Gigi(Character):
    id, name, height, color, width = "gigi", "Gigi", 300, "#ff6b5e", 150
    skin = "#f8f1e4"
    lashes = True

    def hand(self, pose):
        return hand_pos(44, -122, 46, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        fur, fur_d, patch = "#f8f1e4", "#e3d5bf", "#d9b88a"
        # tail
        c.drawPath(blob(-50, -100, 12, 9, 7, 0.2, 2), fill(fur_d))
        # legs
        for lx, ang in ((-20, pose.leg_l), (20, pose.leg_r)):
            c.save(); c.translate(lx, -52); c.rotate(ang)
            p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-13, 0, 13, 48), 12, 12))
            c.drawPath(p, fill(fur)); c.drawPath(p, stroke(INK, 2.6, 0.8))
            hv = skia.Path(); hv.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-15, 38, 16, 54), 7, 7))
            c.drawPath(hv, fill("#6d5a4f")); c.drawPath(hv, stroke(INK, 2.4, 0.8))
            c.restore()
        # body
        c.save(); c.translate(0, -95); c.scale(pose.sx, pose.sy); c.translate(0, 95)
        body = blob(0, -98, 50, 54, 12, 0.05, 1)
        shaded_fill(c, body, fur)
        c.drawOval(ellipse(6, -86, 30, 34), fill("#fffaf2", alpha=0.85))
        if pose.spots:
            spots_on(c, body, 0, -98, 50, 54, 11)
        c.drawPath(body, stroke(INK, 3.2, 0.85))
        # back arm
        limb(c, -42, -128, 44, pose.arm_l, 18, fur, end_color="#6d5a4f", outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.restore()
        # head group
        c.save(); c.translate(0, -150 + pose.head_dy); c.rotate(pose.head_rot); c.translate(0, 150)
        # scarf
        if pose.scarf:
            sc = skia.Path(); sc.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-44, -158, 46, -136), 11, 11))
            c.drawPath(sc, fill(shader=lin(0, -158, 0, -136, ["#ff6b5e", "#d63b31"])))
            tail = smooth_closed([(-30, -142), (-48, -112 + 4 * math.sin(pose.t * 4)), (-36, -108), (-20, -140)])
            c.drawPath(tail, fill("#e2473c")); c.drawPath(tail, stroke(INK, 2.2, 0.7))
            c.drawPath(sc, stroke(INK, 2.6, 0.8))
        # horns
        for s in (-1, 1):
            h = skia.Path()
            h.moveTo(s * 18, -252); h.cubicTo(s * 22, -286, s * 44, -296, s * 52, -284)
            h.cubicTo(s * 40, -282, s * 34, -268, s * 34, -250); h.close()
            c.drawPath(h, fill(shader=lin(0, -290, 0, -250, ["#efe2c4", "#c9b48d"]))); c.drawPath(h, stroke(INK, 2.6, 0.8))
        # ears (floppy)
        for s in (-1, 1):
            c.save(); c.translate(s * 62, -214); c.rotate(s * (22 + 4 * math.sin(pose.t * 2.1 + s)))
            ep = oval_path(s * 22, 0, 30, 13)
            c.drawPath(ep, fill(fur)); c.drawOval(ellipse(s * 24, 1, 20, 7), fill("#f7b7b3"))
            c.drawPath(ep, stroke(INK, 2.6, 0.8)); c.restore()
        head = smooth_closed([(0, -268), (48, -258), (66, -222), (58, -182), (30, -158), (0, -154), (-30, -158), (-58, -182), (-66, -222), (-48, -258)])
        shaded_fill(c, head, fur)
        c.save(); c.clipPath(head, doAntiAlias=True)
        c.drawOval(ellipse(-38, -228, 30, 28), fill(patch, alpha=0.9))
        c.restore()
        if pose.spots:
            spots_on(c, head, 0, -212, 55, 45, 7)
        c.drawPath(head, stroke(INK, 3.2, 0.85))
        # muzzle + goatee
        c.drawOval(ellipse(8, -178, 30, 20), fill("#fff8ee"))
        gt = smooth_closed([(-4, -160), (10, -160), (6, -136), (2, -132)])
        c.drawPath(gt, fill("#efe4d2")); c.drawPath(gt, stroke(INK, 2, 0.6))
        c.drawOval(ellipse(10, -186, 8, 5.5), fill("#e88f95"))
        draw_cheeks(c, 8, -190, 40, 15, pose)
        for s, ex in ((-1, -18), (1, 30)):
            draw_eye(c, ex, -214, 15, pose, fur, lashes=True, side=s, lid_color=patch if s < 0 else fur)
            draw_brow(c, ex, -240, 18, pose, s, color="#8a6d55", width=5)
        draw_mouth(c, 10, -170, 22, pose)
        c.restore()
        # front arm
        limb(c, 42, -126, 44, pose.arm_r, 18, fur, end_color="#6d5a4f", outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ SHELLY the sheep
class Shelly(Character):
    id, name, height, color, width = "shelly", "Shelly", 300, "#ff8cc6", 160
    skin = "#5a5566"
    lashes = True

    def hand(self, pose):
        return hand_pos(46, -118, 42, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def wool(self, c, cx, cy, rx, ry, n, r, seed=0, phase=0.0):
        pts = []
        for i in range(n):
            a = 2 * math.pi * i / n
            pts.append((cx + math.cos(a) * rx, cy + math.sin(a) * ry))
        path = skia.Path()
        path.addOval(ellipse(cx, cy, rx, ry))
        for (x, y) in pts:
            path.addCircle(x, y, r)
        path.setFillType(skia.PathFillType.kWinding)
        res = skia.Op(path, skia.Path(), skia.PathOp.kUnion_PathOp)
        return res if res is not None else path

    def draw(self, c, pose):
        face, face_d = "#5a5566", "#423e4c"
        for lx, ang in ((-20, pose.leg_l), (20, pose.leg_r)):
            c.save(); c.translate(lx, -50); c.rotate(ang)
            p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-10, 0, 10, 50), 9, 9))
            c.drawPath(p, fill(face_d)); c.drawPath(p, stroke(INK, 2.4, 0.8)); c.restore()
        c.save(); c.translate(0, -95); c.scale(pose.sx, pose.sy); c.translate(0, 95)
        body = self.wool(c, 0, -100, 52, 50, 13, 19)
        c.drawPath(body, fill(shader=rad(-20, -130, 110, ["#ffffff", "#f6f4fb", "#d9d6e6"], [0, 0.6, 1])))
        for i in range(6):
            a = i * 1.1
            c.drawCircle(math.cos(a) * 26, -100 + math.sin(a) * 24, 10, stroke("#d6d2e4", 2.2, 0.8))
        if pose.spots:
            spots_on(c, body, 0, -100, 52, 50, 21)
        c.drawPath(body, stroke("#8c86a3", 3, 0.9))
        limb(c, -44, -122, 40, pose.arm_l, 15, face, end_color=face_d, outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.restore()
        c.save(); c.translate(0, -150 + pose.head_dy); c.rotate(pose.head_rot); c.translate(0, 150)
        for s in (-1, 1):
            c.save(); c.translate(s * 46, -200); c.rotate(s * (14 + 4 * math.sin(pose.t * 1.7 + s)))
            ep = oval_path(s * 22, 0, 26, 11)
            c.drawPath(ep, fill(face)); c.drawOval(ellipse(s * 23, 1, 17, 6), fill("#f2a3b5"))
            c.drawPath(ep, stroke(INK, 2.4, 0.8)); c.restore()
        head = smooth_closed([(0, -248), (40, -240), (54, -206), (46, -170), (22, -150), (0, -146), (-22, -150), (-46, -170), (-54, -206), (-40, -240)])
        shaded_fill(c, head, face, hi=0.22)
        c.drawOval(ellipse(6, -170, 26, 18), fill("#6e6878"))
        c.drawPath(head, stroke(INK, 3, 0.85))
        # wool tuft + bow
        tuft = self.wool(c, 0, -246, 30, 16, 7, 14)
        c.drawPath(tuft, fill(shader=rad(-8, -258, 50, ["#ffffff", "#e3e0ee"])))
        c.drawPath(tuft, stroke("#8c86a3", 2.6, 0.9))
        bx, by = 26, -262
        for s in (-1, 1):
            bw = smooth_closed([(bx, by), (bx + s * 20, by - 12), (bx + s * 22, by + 10)])
            c.drawPath(bw, fill("#ff7fb5")); c.drawPath(bw, stroke(INK, 2.2, 0.8))
        c.drawCircle(bx, by, 6, fill("#ff5fa0")); c.drawCircle(bx, by, 6, stroke(INK, 2, 0.8))
        draw_cheeks(c, 6, -184, 36, 13, pose, color="#ff9fc0")
        c.drawOval(ellipse(8, -176, 7, 5), fill("#e8a0ac"))
        for s, ex in ((-1, -14), (1, 28)):
            draw_eye(c, ex, -205, 14, pose, face, lashes=True, side=s)
            draw_brow(c, ex, -229, 15, pose, s, color="#d9d4e6", width=4.5)
        draw_mouth(c, 9, -163, 20, pose, lip="#2a2430")
        c.restore()
        limb(c, 44, -122, 40, pose.arm_r, 15, face, end_color=face_d, outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ RUBY the apple
class Ruby(Character):
    id, name, height, color, width = "ruby", "Ruby", 285, "#ff4d5e", 160
    skin = "#e8333f"
    lashes = True

    def hand(self, pose):
        return hand_pos(70, -132, 50, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        limbc = "#6b2a2a"
        for lx, ang in ((-24, pose.leg_l), (24, pose.leg_r)):
            c.save(); c.translate(lx, -66); c.rotate(ang)
            c.drawLine(0, 0, 0, 52, stroke(limbc, 8))
            shoe(c, 4, 64, 34, 18, "#e53935")
            c.restore()
        limb(c, -70, -134, 50, pose.arm_l, 8, limbc, hand="#fff3f0", hand_r=10, outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.save(); c.translate(0, -66); c.scale(pose.sx, pose.sy); c.translate(0, 66)
        c.save(); c.translate(0, -150 + pose.head_dy * 0.5); c.rotate(pose.head_rot * 0.6); c.translate(0, 150)
        body = skia.Path()
        body.moveTo(0, -222)
        body.cubicTo(30, -244, 86, -236, 88, -170)
        body.cubicTo(90, -108, 52, -64, 22, -66)
        body.cubicTo(10, -66, 4, -72, 0, -72)
        body.cubicTo(-4, -72, -10, -66, -22, -66)
        body.cubicTo(-52, -64, -90, -108, -88, -170)
        body.cubicTo(-86, -236, -30, -244, 0, -222)
        body.close()
        c.drawPath(body, fill(shader=rad(-34, -196, 170, ["#ff8a8a", "#e8333f", "#a8182c"], [0, 0.5, 1])))
        c.drawOval(ellipse(-44, -196, 18, 28), fill("#ffffff", alpha=0.38))
        c.drawOval(ellipse(-50, -206, 6, 9), fill("#ffffff", alpha=0.7))
        if pose.spots:
            spots_on(c, body, 0, -150, 80, 70, 31)
        c.drawPath(body, stroke("#5a0f19", 3.2, 0.9))
        # stem + leaf ponytail
        st = skia.Path(); st.moveTo(0, -222); st.cubicTo(2, -238, 8, -252, 14, -260)
        c.drawPath(st, stroke("#6b4423", 7))
        sway = 6 * math.sin(pose.t * 2.4)
        lf = skia.Path()
        lf.moveTo(10, -250)
        lf.cubicTo(30, -278 + sway, 62, -272 + sway, 74, -258 + sway)
        lf.cubicTo(56, -240 + sway, 30, -238, 10, -250)
        c.drawPath(lf, fill(shader=lin(10, -270, 74, -250, ["#7ed36f", "#3f9a3f"])))
        c.drawLine(12, -250, 66, -258 + sway, stroke("#2f7a32", 2, 0.8))
        c.drawPath(lf, stroke(INK, 2.4, 0.8))
        draw_cheeks(c, 10, -150, 46, 17, pose, color="#ffb3b3")
        for s, ex in ((-1, -18), (1, 36)):
            draw_eye(c, ex, -172, 16, pose, "#e8333f", lashes=True, side=s, lid_color="#d92a39")
            draw_brow(c, ex, -200, 17, pose, s, color="#5a0f19", width=5)
        draw_mouth(c, 10, -128, 26, pose, lip="#4a0a14")
        c.restore()
        c.restore()
        limb(c, 70, -134, 50, pose.arm_r, 8, limbc, hand="#fff3f0", hand_r=10, outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ BENNY the banana
class Benny(Character):
    id, name, height, color, width = "benny", "Benny", 330, "#ffd23f", 130
    skin = "#ffe066"

    def hand(self, pose):
        return hand_pos(52, -150, 52, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        limbc = "#6b4f2a"
        for lx, ang in ((-18, pose.leg_l), (18, pose.leg_r)):
            c.save(); c.translate(lx, -62); c.rotate(ang)
            c.drawLine(0, 0, 0, 48, stroke(limbc, 8))
            shoe(c, 4, 60, 34, 18, "#3b7dd8")
            c.restore()
        limb(c, -46, -152, 52, pose.arm_l, 8, limbc, hand="#fff6dd", hand_r=10, outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.save(); c.translate(0, -62); c.scale(pose.sx, pose.sy); c.translate(0, 62)
        c.save(); c.translate(0, -170 + pose.head_dy * 0.5); c.rotate(pose.head_rot * 0.5); c.translate(0, 170)
        body = skia.Path()
        body.moveTo(-6, -330)
        body.cubicTo(34, -318, 64, -250, 58, -170)
        body.cubicTo(52, -100, 26, -62, 2, -60)
        body.cubicTo(-28, -60, -50, -100, -54, -160)
        body.cubicTo(-58, -240, -40, -300, -14, -322)
        body.close()
        c.drawPath(body, fill(shader=rad(-20, -230, 200, ["#fff3a6", "#ffe04a", "#e8b417"], [0, 0.5, 1])))
        ridge = skia.Path(); ridge.moveTo(-2, -318); ridge.cubicTo(30, -260, 34, -140, 8, -70)
        c.drawPath(ridge, stroke("#d6a514", 3, 0.6))
        c.drawPath(body, fill(shader=lin(-60, 0, 60, 0, [hexc("#ffffff", 0.0), hexc("#ffffff", 0.0), hexc("#b07d0c", 0.25)], [0, 0.6, 1])))
        if pose.spots:
            spots_on(c, body, 0, -190, 48, 120, 41, color="#7a4f1e")
        c.save(); c.clipPath(body, doAntiAlias=True)
        c.drawOval(ellipse(2, -60, 16, 12), fill("#5a3d1c"))
        c.restore()
        c.drawPath(body, stroke("#7a5a10", 3.2, 0.9))
        stem = smooth_closed([(-14, -326), (-4, -332), (-2, -352), (-10, -356), (-16, -340)])
        c.drawPath(stem, fill("#8a7a3a")); c.drawPath(stem, stroke(INK, 2.4, 0.8))
        # backwards cap
        cap = skia.Path()
        cap.moveTo(-42, -276); cap.cubicTo(-40, -322, 34, -330, 44, -282); cap.close()
        c.drawPath(cap, fill(shader=lin(0, -320, 0, -276, ["#5b9bf0", "#2f6cc4"])))
        brim = smooth_closed([(-40, -280), (-74, -284), (-80, -274), (-42, -270)])
        c.drawPath(brim, fill("#2a5fae")); c.drawPath(brim, stroke(INK, 2.4, 0.8))
        c.drawPath(cap, stroke(INK, 2.8, 0.85))
        c.drawCircle(0, -318, 5, fill("#ffd23f"))
        draw_cheeks(c, 10, -196, 38, 14, pose, color="#ffab70")
        for s, ex in ((-1, -12), (1, 30)):
            draw_eye(c, ex, -228, 15, pose, "#ffe04a", side=s, lid_color="#f6d03c")
            draw_brow(c, ex, -254, 17, pose, s, color="#7a5a10", width=5)
        draw_mouth(c, 10, -184, 26, pose, lip="#5a3d0c")
        c.restore()
        c.restore()
        limb(c, 50, -150, 52, pose.arm_r, 8, limbc, hand="#fff6dd", hand_r=10, outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ CODY the carrot
class Cody(Character):
    id, name, height, color, width = "cody", "Cody", 320, "#ff9a2e", 140
    skin = "#ff9a2e"

    def hand(self, pose):
        return hand_pos(58, -176, 50, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        limbc = "#8a4a12"
        for lx, ang in ((-16, pose.leg_l), (16, pose.leg_r)):
            c.save(); c.translate(lx, -70); c.rotate(ang)
            c.drawLine(0, 0, 0, 56, stroke(limbc, 8))
            shoe(c, 4, 68, 34, 18, "#43a047")
            c.restore()
        limb(c, -54, -178, 50, pose.arm_l, 8, limbc, hand="#fff3e6", hand_r=10, outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.save(); c.translate(0, -70); c.scale(pose.sx, pose.sy); c.translate(0, 70)
        c.save(); c.translate(0, -180 + pose.head_dy * 0.5); c.rotate(pose.head_rot * 0.5); c.translate(0, 180)
        # leaves
        sway = 5 * math.sin(pose.t * 3.1)
        for i, (ang, ln, col) in enumerate(((-28, 62, "#4caf50"), (-8, 78, "#3e9142"), (14, 70, "#5cc060"), (34, 54, "#3e9142"))):
            c.save(); c.translate(0, -284); c.rotate(ang + sway * (1 if i % 2 else -1))
            lf = smooth_closed([(0, 0), (-12, -ln * 0.5), (0, -ln), (12, -ln * 0.5)])
            c.drawPath(lf, fill(col)); c.drawLine(0, 0, 0, -ln * 0.9, stroke("#2e7d32", 2, 0.7)); c.drawPath(lf, stroke(INK, 2.2, 0.8))
            c.restore()
        body = skia.Path()
        body.moveTo(0, -292)
        body.cubicTo(44, -294, 66, -270, 64, -228)
        body.cubicTo(60, -160, 30, -100, 4, -66)
        body.cubicTo(0, -62, -2, -62, -6, -66)
        body.cubicTo(-30, -100, -62, -160, -64, -228)
        body.cubicTo(-66, -270, -44, -294, 0, -292)
        body.close()
        c.drawPath(body, fill(shader=rad(-22, -240, 190, ["#ffc078", "#ff9a2e", "#e06a0c"], [0, 0.5, 1])))
        c.save(); c.clipPath(body, doAntiAlias=True)
        for yy, w in ((-150, 26), (-118, 18), (-96, 12), (-182, 30)):
            c.drawLine(-w, yy, -w + 18, yy + 2, stroke("#d0600a", 3, 0.7))
            c.drawLine(w - 14, yy - 14, w + 4, yy - 12, stroke("#d0600a", 3, 0.7))
        c.restore()
        if pose.spots:
            spots_on(c, body, 0, -200, 50, 90, 51)
        c.drawPath(body, stroke("#7a3a06", 3.2, 0.9))
        # sweatband
        band = skia.Path(); band.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-62, -276, 64, -258), 8, 8))
        c.save(); c.clipPath(body, doAntiAlias=True)
        c.drawPath(band, fill("#e53935")); c.drawLine(-62, -267, 64, -267, stroke("#ffffff", 3, 0.8))
        c.restore()
        draw_cheeks(c, 10, -196, 38, 14, pose, color="#ff7a59")
        for s, ex in ((-1, -12), (1, 30)):
            draw_eye(c, ex, -226, 15, pose, "#ff9a2e", side=s, lid_color="#f08a20", iris="#2b4a2a")
            draw_brow(c, ex, -250, 17, pose, s, color="#7a3a06", width=5.5)
        draw_mouth(c, 10, -184, 26, pose, lip="#5a2a06")
        c.restore()
        c.restore()
        limb(c, 54, -178, 50, pose.arm_r, 8, limbc, hand="#fff3e6", hand_r=10, outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ BRIJ the brinjal
class Brij(Character):
    id, name, height, color, width = "brij", "Brij", 300, "#b07cff", 160
    skin = "#5b2a80"

    def hand(self, pose):
        return hand_pos(66, -140, 46, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        limbc = "#3d5a2a"
        for lx, ang in ((-22, pose.leg_l), (22, pose.leg_r)):
            c.save(); c.translate(lx, -60); c.rotate(ang)
            c.drawLine(0, 0, 0, 46, stroke(limbc, 8))
            shoe(c, 4, 58, 34, 18, "#7b4a2a")
            c.restore()
        limb(c, -66, -142, 46, pose.arm_l, 8, limbc, hand="#f3ffe8", hand_r=10, outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.save(); c.translate(0, -60); c.scale(pose.sx, pose.sy); c.translate(0, 60)
        c.save(); c.translate(0, -160 + pose.head_dy * 0.5); c.rotate(pose.head_rot * 0.5); c.translate(0, 160)
        body = skia.Path()
        body.moveTo(0, -262)
        body.cubicTo(34, -264, 46, -232, 52, -200)
        body.cubicTo(60, -160, 82, -140, 80, -104)
        body.cubicTo(78, -66, 44, -56, 0, -56)
        body.cubicTo(-44, -56, -78, -66, -80, -104)
        body.cubicTo(-82, -140, -60, -160, -52, -200)
        body.cubicTo(-46, -232, -34, -264, 0, -262)
        body.close()
        c.drawPath(body, fill(shader=rad(-26, -180, 190, ["#a46ad0", "#6a2f96", "#2e1145"], [0, 0.55, 1])))
        gl = skia.Path(); gl.moveTo(-40, -200); gl.cubicTo(-56, -160, -62, -120, -50, -92)
        c.drawPath(gl, stroke("#ffffff", 9, 0.35))
        c.drawCircle(-36, -214, 5, fill("#ffffff", alpha=0.6))
        if pose.spots:
            spots_on(c, body, 0, -140, 60, 70, 61, color="#c79a5a")
        c.drawPath(body, stroke("#1e0a2e", 3.2, 0.9))
        # calyx cap
        for i in range(5):
            a = -70 + i * 35
            c.save(); c.translate(0, -258); c.rotate(a)
            sp = smooth_closed([(-10, 0), (0, 38 + (i % 2) * 8), (10, 0), (0, -6)])
            c.drawPath(sp, fill("#5ba35a")); c.drawPath(sp, stroke(INK, 2.2, 0.8)); c.restore()
        cap = blob(0, -262, 34, 14, 10, 0.1, 3)
        c.drawPath(cap, fill(shader=lin(0, -276, 0, -248, ["#7cc56f", "#4b8f45"]))); c.drawPath(cap, stroke(INK, 2.4, 0.8))
        st = smooth_closed([(-6, -270), (6, -270), (10, -300), (2, -304)])
        c.drawPath(st, fill("#4b8f45")); c.drawPath(st, stroke(INK, 2.2, 0.8))
        draw_cheeks(c, 10, -168, 40, 14, pose, color="#ff8fc8")
        for s, ex in ((-1, -14), (1, 32)):
            draw_eye(c, ex, -198, 15, pose, "#6a2f96", side=s, lid_color="#5b2a80", iris="#3a2a10")
            draw_brow(c, ex, -224, 16, pose, s, color="#1e0a2e", width=5)
        # glasses
        for ex in (-14, 32):
            c.drawCircle(ex, -198, 21, stroke("#1a1a1a", 3.4))
            c.drawCircle(ex, -198, 21, fill("#ffffff", alpha=0.08))
        c.drawLine(7, -200, 11, -200, stroke("#1a1a1a", 3.4))
        draw_mouth(c, 10, -156, 24, pose, lip="#1e0a2e")
        c.restore()
        c.restore()
        limb(c, 66, -142, 46, pose.arm_r, 8, limbc, hand="#f3ffe8", hand_r=10, outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ MAMA CLOVER the cow
class Clover(Character):
    id, name, height, color, width = "clover", "Mama Clover", 395, "#7ec8e3", 190
    skin = "#fbf8f4"
    lashes = True

    def hand(self, pose):
        return hand_pos(66, -186, 64, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        white, wd, patch = "#fbf8f4", "#e6dfd6", "#8b5e3c"
        for lx, ang in ((-30, pose.leg_l), (30, pose.leg_r)):
            c.save(); c.translate(lx, -70); c.rotate(ang)
            p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-17, 0, 17, 64), 15, 15))
            c.drawPath(p, fill(white)); c.drawPath(p, stroke(INK, 2.6, 0.8))
            hv = skia.Path(); hv.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-19, 52, 21, 72), 8, 8))
            c.drawPath(hv, fill("#5d4a40")); c.drawPath(hv, stroke(INK, 2.4, 0.8))
            c.restore()
        c.drawPath(smooth_open([(-66, -140), (-92, -110), (-96, -80)]), stroke(INK, 5))
        c.drawPath(blob(-96, -74, 9, 12, 7, 0.2, 5), fill(patch))
        c.save(); c.translate(0, -130); c.scale(pose.sx, pose.sy); c.translate(0, 130)
        body = blob(0, -140, 72, 80, 14, 0.04, 4)
        shaded_fill(c, body, white, hi=0.15, rim=0.12)
        c.save(); c.clipPath(body, doAntiAlias=True)
        c.drawPath(blob(-52, -170, 30, 24, 8, 0.25, 1), fill(patch))
        c.drawPath(blob(48, -104, 26, 20, 8, 0.25, 2), fill(patch))
        c.restore()
        # apron
        ap = smooth_closed([(-46, -170), (46, -170), (56, -90), (40, -66), (-40, -66), (-56, -90)])
        c.drawPath(ap, fill(shader=lin(0, -170, 0, -66, ["#9bd8ee", "#6bb8d6"])))
        c.drawLine(-46, -170, -30, -210, stroke("#6bb8d6", 7)); c.drawLine(46, -170, 30, -210, stroke("#6bb8d6", 7))
        for i in range(6):
            a = i * math.pi / 3
            c.drawOval(ellipse(18 + math.cos(a) * 9, -112 + math.sin(a) * 9, 7, 7), fill("#ffffff"))
        c.drawCircle(18, -112, 6, fill("#ffd54f"))
        c.drawPath(ap, stroke(INK, 2.6, 0.8))
        if pose.spots:
            spots_on(c, body, 0, -140, 70, 76, 71)
        c.drawPath(body, stroke(INK, 3.2, 0.85))
        limb(c, -62, -186, 62, pose.arm_l, 24, white, end_color="#5d4a40", outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.restore()
        c.save(); c.translate(0, -215 + pose.head_dy); c.rotate(pose.head_rot); c.translate(0, 215)
        # collar + bell
        c.drawPath(skia.Path().addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-48, -222, 48, -206), 8, 8)), fill("#b5452f"))
        bell = smooth_closed([(-14, -210), (14, -210), (20, -184), (-20, -184)])
        c.drawPath(bell, fill(shader=lin(-20, 0, 20, 0, ["#ffe27a", "#e0a81e"]))); c.drawPath(bell, stroke(INK, 2.4, 0.8))
        c.drawCircle(0, -182, 5, fill("#8a6a10"))
        for s in (-1, 1):
            h = skia.Path(); h.moveTo(s * 30, -320); h.cubicTo(s * 34, -350, s * 52, -358, s * 58, -346)
            h.cubicTo(s * 48, -342, s * 44, -330, s * 44, -316); h.close()
            c.drawPath(h, fill("#f3e6c6")); c.drawPath(h, stroke(INK, 2.4, 0.8))
            c.save(); c.translate(s * 70, -292); c.rotate(s * (12 + 3 * math.sin(pose.t * 1.6 + s)))
            ep = oval_path(s * 22, 0, 30, 14)
            c.drawPath(ep, fill(white)); c.drawOval(ellipse(s * 24, 1, 20, 8), fill("#f6b8b5"))
            c.drawPath(ep, stroke(INK, 2.6, 0.8)); c.restore()
        head = smooth_closed([(0, -338), (52, -330), (76, -294), (70, -254), (40, -226), (0, -220), (-40, -226), (-70, -254), (-76, -294), (-52, -330)])
        shaded_fill(c, head, white, hi=0.12, rim=0.12)
        c.save(); c.clipPath(head, doAntiAlias=True)
        c.drawPath(blob(48, -318, 30, 22, 8, 0.2, 6), fill(patch))
        c.restore()
        tuft = blob(-6, -336, 16, 9, 7, 0.3, 2)
        c.drawPath(tuft, fill(patch))
        c.drawPath(head, stroke(INK, 3.2, 0.85))
        muz = oval_path(8, -250, 46, 28)
        c.drawPath(muz, fill(shader=lin(0, -278, 0, -222, ["#f9c9c5", "#eea7a2"]))); c.drawPath(muz, stroke(INK, 2.6, 0.7))
        c.drawOval(ellipse(-8, -258, 6, 4), fill("#c97771")); c.drawOval(ellipse(24, -258, 6, 4), fill("#c97771"))
        draw_cheeks(c, 8, -270, 50, 16, pose, color="#ff8fa3")
        for s, ex in ((-1, -20), (1, 36)):
            draw_eye(c, ex, -292, 16, pose, white, lashes=True, side=s, lid_color=patch if s > 0 else white)
            draw_brow(c, ex, -318, 18, pose, s, color="#7a5034", width=5)
        draw_mouth(c, 8, -238, 26, pose, lip="#7a3f3a")
        c.restore()
        limb(c, 62, -186, 62, pose.arm_r, 24, white, end_color="#5d4a40", outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ GRANDPA BO the water buffalo
class Bo(Character):
    id, name, height, color, width = "bo", "Grandpa Bo", 420, "#9fd18b", 230
    skin = "#6e6370"

    def hand(self, pose):
        return hand_pos(78, -206, 66, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        hide, hd, light = "#6e6370", "#4f4652", "#8d8290"
        for lx, ang in ((-36, pose.leg_l), (36, pose.leg_r)):
            c.save(); c.translate(lx, -74); c.rotate(ang)
            p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-21, 0, 21, 66), 18, 18))
            c.drawPath(p, fill(hd)); c.drawPath(p, stroke(INK, 2.8, 0.85))
            hv = skia.Path(); hv.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-23, 56, 25, 76), 9, 9))
            c.drawPath(hv, fill("#3a3238")); c.drawPath(hv, stroke(INK, 2.4, 0.8))
            c.restore()
        # walking stick (behind front arm)
        hx, hy = self.hand(pose)
        c.save(); c.translate(0, -140); c.scale(pose.sx, pose.sy); c.translate(0, 140)
        body = blob(0, -150, 92, 92, 14, 0.03, 9)
        shaded_fill(c, body, hide, hi=0.18, rim=0.25)
        c.drawOval(ellipse(10, -126, 52, 54), fill(light, alpha=0.5))
        # shawl
        sh = smooth_closed([(-84, -200), (84, -200), (64, -140), (20, -120), (-20, -120), (-64, -140)])
        c.drawPath(sh, fill(shader=lin(0, -200, 0, -120, ["#79a86f", "#4f7d4a"])))
        for i in range(-3, 4):
            c.drawLine(i * 20, -198, i * 16, -128, stroke("#3f6a3a", 2.2, 0.6))
        c.drawPath(sh, stroke(INK, 2.6, 0.8))
        if pose.spots:
            spots_on(c, body, 0, -150, 88, 88, 81)
        c.drawPath(body, stroke(INK, 3.4, 0.85))
        limb(c, -78, -204, 64, pose.arm_l, 28, hide, end_color="#3a3238", outward=1, bend=pose.bend_l, stretch=pose.stretch_l)
        c.restore()
        c.save(); c.translate(0, -240 + pose.head_dy); c.rotate(pose.head_rot); c.translate(0, 240)
        # horns
        for s in (-1, 1):
            h = skia.Path()
            h.moveTo(s * 40, -332)
            h.cubicTo(s * 90, -372, s * 150, -360, s * 170, -320)
            h.cubicTo(s * 176, -304, s * 168, -294, s * 158, -296)
            h.cubicTo(s * 146, -330, s * 96, -336, s * 56, -306)
            h.close()
            c.drawPath(h, fill(shader=lin(s * 40, -340, s * 170, -300, ["#e8dfd1", "#bfb3a3"])))
            for k in range(4):
                tx = s * (70 + k * 22)
                c.drawLine(tx, -350 + k * 4, tx + s * 4, -322 + k * 2, stroke("#a8998a", 2, 0.7))
            c.drawPath(h, stroke(INK, 2.8, 0.85))
            c.save(); c.translate(s * 84, -296); c.rotate(s * (10 + 2 * math.sin(pose.t * 1.2)))
            ep = oval_path(s * 18, 0, 24, 11)
            c.drawPath(ep, fill(hide)); c.drawOval(ellipse(s * 20, 1, 15, 6), fill("#c79aa0"))
            c.drawPath(ep, stroke(INK, 2.4, 0.8)); c.restore()
        head = smooth_closed([(0, -352), (58, -342), (82, -304), (76, -262), (44, -232), (0, -226), (-44, -232), (-76, -262), (-82, -304), (-58, -342)])
        shaded_fill(c, head, hide, hi=0.18, rim=0.22)
        c.drawPath(head, stroke(INK, 3.4, 0.85))
        hair = blob(0, -350, 26, 12, 9, 0.35, 4)
        c.drawPath(hair, fill("#f4f1ea")); c.drawPath(hair, stroke("#b9b2a8", 2, 0.8))
        muz = oval_path(10, -258, 50, 30)
        c.drawPath(muz, fill(shader=lin(0, -288, 0, -228, ["#9b8f99", "#7f727f"]))); c.drawPath(muz, stroke(INK, 2.6, 0.7))
        c.drawOval(ellipse(-8, -264, 7, 5), fill("#3a3238")); c.drawOval(ellipse(28, -264, 7, 5), fill("#3a3238"))
        beard = smooth_closed([(-16, -232), (30, -232), (20, -200), (6, -188), (-6, -200)])
        c.drawPath(beard, fill("#f4f1ea")); c.drawPath(beard, stroke("#b9b2a8", 2, 0.8))
        draw_cheeks(c, 8, -278, 52, 15, pose, color="#d98a9a")
        for s, ex in ((-1, -22), (1, 38)):
            draw_eye(c, ex, -300, 14, pose, hide, side=s, iris="#3a2a20")
            draw_brow(c, ex, -324, 30, pose, s, color="#f4f1ea", width=8, bushy=True)
        # spectacles (on his nose, or pushed up on his forehead where he can't find them)
        su = pose.specs_up
        sy_ = -300 - 52 * su
        sr = 22 - 3 * su
        for ex in (-22, 38):
            c.drawCircle(ex, sy_, sr, stroke("#c9a227", 3.4))
            c.drawCircle(ex, sy_, sr, fill("#ffffff", alpha=0.1 + 0.25 * su))
        c.drawLine(0, sy_ - 2, 16, sy_ - 2, stroke("#c9a227", 3.4))
        draw_mouth(c, 10, -240, 26, pose, lip="#2a2024")
        c.restore()
        # stick in front hand (seated: planted out in front of him; lying down: laid aside)
        if pose.lying < 0.5:
            c.drawLine(hx + 4, hy - 30, hx + 14 + 58 * pose.seated, pose.ground, stroke("#7a5230", 9))
            c.drawPath(smooth_open([(hx + 4, hy - 30), (hx - 6, hy - 48), (hx - 22, hy - 44)]), stroke("#7a5230", 9))
        limb(c, 78, -206, 66, pose.arm_r, 28, hide, end_color="#3a3238", outward=-1, bend=pose.bend_r, stretch=pose.stretch_r)


# ------------------------------------------------------------------ MOTHER APPLEWOOD (tree)
class Applewood(Character):
    id, name, height, color, width = "applewood", "Mother Applewood", 760, "#c5e86c", 560
    skin = "#7a5434"
    lashes = True

    def head_top(self):
        return -380

    def hand(self, pose):
        return (-200, -360)

    def draw(self, c, pose):
        bark, bark_d = "#7a5434", "#5a3a20"
        blossom = getattr(pose, "bloom", 0.0)
        sway = 4 * math.sin(pose.t * 0.8)
        # roots + trunk
        trunk = skia.Path()
        trunk.moveTo(-170, 0)
        trunk.cubicTo(-110, -20, -96, -60, -92, -140)
        trunk.cubicTo(-90, -260, -110, -360, -150, -430)
        trunk.lineTo(-60, -410)
        trunk.cubicTo(-30, -470, 30, -470, 60, -410)
        trunk.lineTo(150, -440)
        trunk.cubicTo(110, -360, 92, -260, 94, -140)
        trunk.cubicTo(98, -60, 110, -20, 180, 0)
        trunk.close()
        c.drawPath(trunk, fill(shader=lin(-120, 0, 120, 0, ["#5a3a20", "#8a6040", "#6a4628"], [0, 0.45, 1])))
        for k in range(7):
            x0 = -70 + k * 22
            c.drawPath(smooth_open([(x0, -20), (x0 + 8, -120), (x0 - 4, -220), (x0 + 6, -320)]), stroke(bark_d, 3, 0.5))
        c.drawPath(blob(-60, -90, 28, 18, 8, 0.3, 2), fill("#7fa35b", alpha=0.8))
        c.drawPath(blob(70, -170, 22, 14, 8, 0.3, 3), fill("#7fa35b", alpha=0.8))
        c.drawPath(trunk, stroke("#3a2412", 3.4, 0.9))
        # canopy
        rnd = random.Random(5)
        c.save(); c.translate(sway, 0)
        greens = ["#4f8a40", "#5e9e4c", "#6fb258", "#4a8238"]
        for i in range(40):
            a = rnd.uniform(0, 2 * math.pi)
            d = rnd.uniform(0.15, 1.0) ** 0.7
            x = math.cos(a) * 300 * d
            y = -600 + math.sin(a) * 170 * d
            r = rnd.uniform(80, 120)
            c.drawCircle(x, y, r, fill(shader=rad(x - r * 0.3, y - r * 0.4, r * 1.3, [shade(greens[i % 4], 0.18), greens[i % 4], shade(greens[i % 4], -0.2)])))
        for i in range(26):
            x = rnd.uniform(-300, 300)
            y = rnd.uniform(-720, -470)
            c.drawCircle(x, y, 13, fill(shader=rad(x - 4, y - 5, 16, ["#ff8a8a", "#e8333f", "#a8182c"])))
            c.drawCircle(x - 4, y - 4, 3.5, fill("#ffffff", alpha=0.6))
        nb = int(10 + blossom * 40)
        for i in range(nb):
            x = rnd.uniform(-320, 320)
            y = rnd.uniform(-740, -460)
            for k in range(5):
                a = k * 2 * math.pi / 5
                c.drawCircle(x + math.cos(a) * 6, y + math.sin(a) * 6, 5.5, fill("#ffe3ee"))
            c.drawCircle(x, y, 3.5, fill("#ffcf4a"))
        c.restore()
        # face
        fy = -260
        draw_cheeks(c, 0, fy + 30, 58, 20, pose, color="#ff8fa3")
        for s, ex in ((-1, -38), (1, 38)):
            draw_eye(c, ex, fy, 20, pose, "#7a5434", lashes=True, side=s, lid_color="#6a4628", iris="#2f5a1e")
            draw_brow(c, ex, fy - 34, 26, pose, s, color="#4a2e18", width=7)
        draw_mouth(c, 0, fy + 52, 34, pose, lip="#3a2412")
        # branch arms
        for s, ang in ((-1, pose.arm_l), (1, pose.arm_r)):
            c.save(); c.translate(s * 90, -330); c.rotate(-s * (ang * 0.3 + 40))
            br = smooth_open([(0, 0), (s * 40, -40), (s * 100, -50), (s * 140, -80)])
            c.drawPath(br, stroke("#6a4628", 18)); c.drawPath(br, stroke("#3a2412", 3, 0.6))
            c.drawCircle(s * 140, -80, 26, fill("#5e9e4c"))
            c.restore()


# ------------------------------------------------------------------ shared bird parts (Pip, Miss Olive)
def _bez(p0, p1, p2, p3, t):
    u = 1 - t
    x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0]
    y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
    dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0])
    dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
    n = math.hypot(dx, dy) or 1.0
    return x, y, dx / n, dy / n


def taper_path(pts_w, cap_end=True):
    """Closed outline around a centre line [(x, y, tx, ty, width)...] with round caps."""
    left = [(x - ty * w / 2, y + tx * w / 2) for x, y, tx, ty, w in pts_w]
    right = [(x + ty * w / 2, y - tx * w / 2) for x, y, tx, ty, w in pts_w]
    p = skia.Path()
    p.moveTo(*left[0])
    for q in left[1:]:
        p.lineTo(*q)
    x, y, tx, ty, w = pts_w[-1]
    a0 = math.atan2(tx, -ty)                     # left normal direction
    for i in range(1, 12):
        a = a0 - math.pi * i / 12
        p.lineTo(x + math.cos(a) * w / 2, y + math.sin(a) * w / 2)
    for q in reversed(right):
        p.lineTo(*q)
    x, y, tx, ty, w = pts_w[0]
    a0 = math.atan2(-tx, ty)
    for i in range(1, 12):
        a = a0 - math.pi * i / 12
        p.lineTo(x + math.cos(a) * w / 2, y + math.sin(a) * w / 2)
    p.close()
    return p


def feather(x, y, ang, length, width):
    """A single rounded feather from its base (x, y) along angle `ang` (radians)."""
    ca, sa = math.cos(ang), math.sin(ang)

    def P(u, v):
        return (x + ca * u - sa * v, y + sa * u + ca * v)
    return smooth_closed([P(0, -width * 0.42), P(length * 0.55, -width * 0.5), P(length, 0),
                          P(length * 0.55, width * 0.5), P(0, width * 0.42), P(-length * 0.12, 0)], 0.55)


def wing(c, x, y, length, angle, w0, w1, color, tip, line=INK, outward=1, bend=0.0, stretch=1.0, n=3,
         flen=None, spread=26.0, bars=None, lw=2.6):
    """A feathered wing that works as an arm: the same two-part rubber-hose geometry as limb()
    (so every acting pose works), drawn as a tapered wing with a little fan of feather 'fingers'
    at the hand. A straight, stretched wing (point / reach) pushes its middle feather out like a finger."""
    (ex, ey), (hx, hy), (ux, uy), (fx, fy), half = arm_geom(x, y, length, angle, outward, bend, stretch)
    k = 0.62 * half
    P0, P1, P2, P3 = (x, y), (x + k * ux, y + k * uy), (hx - k * fx, hy - k * fy), (hx, hy)
    if abs(bend) < 0.5:
        P1, P2 = (x + (hx - x) / 3, y + (hy - y) / 3), (x + 2 * (hx - x) / 3, y + 2 * (hy - y) / 3)
    pts = []
    for i in range(17):
        t = i / 16
        bx, by, tx, ty = _bez(P0, P1, P2, P3, t)
        pts.append((bx, by, tx, ty, w0 + (w1 - w0) * t))
    body = taper_path(pts)
    flen = flen or w1 * 1.25
    poke = clamp01((stretch - 1.04) / 0.12) * clamp01(1 - (abs(bend) - 15) / 25)
    base = math.atan2(fy, fx)
    feathers = []
    for i in range(n):
        off = (i - (n - 1) / 2) / max(1, (n - 1) / 2)          # -1 .. 1
        a = base + math.radians(spread * off) * (1 - 0.55 * poke) * outward * -1
        ln = flen * (1 - 0.1 * abs(off)) * (1 + 0.55 * poke * (1 - abs(off)) - 0.15 * poke * abs(off))
        bx_, by_ = hx - fx * w1 * 0.3, hy - fy * w1 * 0.3
        feathers.append(feather(bx_, by_, a, ln, w1 * 0.62))
    c.drawPath(body, stroke(line, lw * 2, 0.85))
    for fp in feathers:
        c.drawPath(fp, stroke(line, lw * 2, 0.85))
    for fp in feathers:
        c.drawPath(fp, fill(tip))
        if bars:
            c.save(); c.clipPath(fp, doAntiAlias=True)
            c.drawPath(fp, stroke(bars, max(1.5, w1 * 0.1), 0.55))
            c.restore()
    c.drawPath(body, fill(color))
    # a couple of soft feather lines down the forearm
    for j, t in enumerate((0.55, 0.75)):
        bx, by, tx, ty = _bez(P0, P1, P2, P3, t)
        wv = (w0 + (w1 - w0) * t) * 0.32
        c.drawLine(bx - ty * wv * outward, by + tx * wv * outward, bx + tx * wv * 1.6 - ty * wv * outward * 0.2,
                   by + ty * wv * 1.6 + tx * wv * outward * 0.2, stroke(shade(color, -0.22), max(1.5, w1 * 0.1), 0.6))
    return hx, hy


def clamp01(v):
    return 0.0 if v < 0 else 1.0 if v > 1 else v


def draw_beak(c, x, y, w, pose, col, col_d, hu=None, hl=None, hook=0.0, skew=0.0, inner="#6e2430", tongue="#ee8a8f",
              lw=2.4):
    """A beak that is also the mouth. It reads the same expression and speech inputs as draw_mouth:
    the gape line smiles or frowns, the lower beak drops to speak (rounder on round visemes), and
    'o' / 'open_smile' / shock open it. `hook` lets the upper beak curve down over the lower one (owls)."""
    e = emo(pose)
    sm = e.get("smile", 0.3)
    shape = e.get("mouth", "smile")
    m = pose.mouth if pose.speaking else 0.0
    hu = hu if hu is not None else w * 0.55
    hl = hl if hl is not None else w * 0.34
    r = pose.mround if m > 0.04 else 0.0
    if pose.shock > 0:
        o = 0.6 + 0.55 * pose.shock
    elif m > 0.04:
        o = 0.14 + 0.95 * m * (1 + 0.25 * max(r, 0) - 0.15 * max(-r, 0))
    elif shape == "open_smile":
        o = 0.55
    elif shape == "o":
        o = 0.62
    else:
        o = 0.0
    drop = o * w * 0.62
    k = max(-0.7, min(1.0, sm))
    if shape == "flat" or (shape == "o" and m <= 0.04) or pose.shock > 0:
        k = 0.0
    if FROWN_TALK and m > 0.04 and sm < -0.2:
        k = max(-0.7, sm)
    wide = (1 - 0.16 * r) if m > 0.04 else 1.0
    hw = w / 2 * wide
    curve = k * w * 0.3
    L, R = (x - hw, y - curve * 0.5), (x + hw, y - curve * 0.5)
    ax = x + skew
    # mouth inside
    if drop > 0.6:
        lw_ = hw * 0.86
        mp = skia.Path()
        mp.moveTo(*L)
        mp.quadTo(x, y + curve, *R)
        mp.lineTo(x + lw_, y - curve * 0.5 + drop)
        mp.quadTo(ax, y + drop + hl * 0.25 + max(0.0, curve), x - lw_, y - curve * 0.5 + drop)
        mp.close()
        c.drawPath(mp, fill(inner))
        c.save(); c.clipPath(mp, doAntiAlias=True)
        c.drawOval(ellipse(x + skew * 0.5, y + drop + hl * 0.1, hw * 0.62, drop * 0.42 + 1), fill(tongue))
        c.restore()
        c.drawPath(mp, stroke(INK, lw, 0.9))
    # lower beak
    lw_ = hw * 0.86
    lo = skia.Path()
    lo.moveTo(x - lw_, y - curve * 0.5 + drop)
    lo.quadTo(x, y + curve * 0.85 + drop, x + lw_, y - curve * 0.5 + drop)
    lo.cubicTo(x + lw_ * 0.7, y + drop + hl * 0.8, ax + lw_ * 0.25, y + drop + hl, ax, y + drop + hl)
    lo.cubicTo(ax - lw_ * 0.3, y + drop + hl, x - lw_ * 0.75, y + drop + hl * 0.75, x - lw_, y - curve * 0.5 + drop)
    lo.close()
    c.drawPath(lo, fill(shader=lin(0, y + drop, 0, y + drop + hl, [col, col_d])))
    c.drawPath(lo, stroke(INK, lw, 0.85))
    # upper beak
    up = skia.Path()
    up.moveTo(*L)
    up.cubicTo(x - hw * 0.8, y - hu * 0.55, ax - hw * 0.45, y - hu, ax, y - hu)
    up.cubicTo(ax + hw * 0.45, y - hu, x + hw * 0.8, y - hu * 0.55, *R)
    if hook > 0:
        hy = y + hl * hook + drop * 0.15
        up.cubicTo(x + hw * 0.55, y + hl * hook * 0.3, ax + hw * 0.22, hy, ax, hy)
        up.cubicTo(ax - hw * 0.22, hy, x - hw * 0.55, y + hl * hook * 0.3, *L)
    else:
        up.quadTo(x, y + curve, *L)
    up.close()
    c.drawPath(up, fill(shader=lin(0, y - hu, 0, y + hl * hook, [shade(col, 0.22), col, col_d], [0, 0.5, 1])))
    c.drawOval(ellipse(ax - hw * 0.28, y - hu * 0.55, hw * 0.22, hu * 0.12), fill("#ffffff", alpha=0.55))
    for s in (-1, 1):
        c.drawCircle(ax + s * hw * 0.24, y - hu * 0.32, max(1.0, w * 0.035), fill(col_d, alpha=0.9))
    c.drawPath(up, stroke(INK, lw, 0.85))
    # the closed gape line carries the expression
    if drop <= 0.6:
        g = skia.Path()
        if shape == "wavy":
            g.moveTo(x - hw, y)
            g.cubicTo(x - hw * 0.4, y - w * 0.12, x - hw * 0.1, y + w * 0.12, x + hw * 0.2, y)
            g.quadTo(x + hw * 0.6, y - w * 0.08, x + hw, y)
        elif shape == "smirk":
            g.moveTo(x - hw, y + w * 0.04)
            g.quadTo(x + hw * 0.1, y + w * 0.1, x + hw * 1.05, y - w * 0.14)
        else:
            g.moveTo(*L)
            g.quadTo(x, y + curve, *R)
        c.drawPath(g, stroke(INK, lw * 1.1, 0.95))
        if k > 0.3 and shape != "smirk":            # smile creases at the corners
            for s in (-1, 1):
                cx_, cy_ = x + s * hw, y - curve * 0.5
                c.drawPath(smooth_open([(cx_ - s * w * 0.04, cy_ + w * 0.03), (cx_ + s * w * 0.08, cy_ - w * 0.04 * k),
                                        (cx_ + s * w * 0.12, cy_ - w * 0.14 * k)]), stroke(INK, lw * 0.9, 0.8))


def scallop(cx, cy, rx, ry, n=16, amp=0.05, a0=0.0, a1=2 * math.pi, closed=True, phase=0.0):
    """A fluffy outline: soft round bumps between little inward cusps."""
    p = skia.Path()
    steps = n

    def pt(a, k):
        return cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k
    p.moveTo(*pt(a0 + phase, 1 - amp * 0.35))
    for i in range(steps):
        aa = a0 + phase + (a1 - a0) * i / steps
        ab = a0 + phase + (a1 - a0) * (i + 1) / steps
        am = (aa + ab) / 2
        p.quadTo(*pt(am, 1 + amp * 1.5), *pt(ab, 1 - amp * 0.35))
    if closed:
        p.close()
    return p


# ------------------------------------------------------------------ PIP the chick
class Pip(Character):
    """The littlest friend: a round, fluffy, butter-yellow chick in a blue neckerchief."""
    id, name, height, color, width = "pip", "Pip", 168, "#f2c14e", 104
    skin = "#f8d978"

    YEL, YEL_L, YEL_D = "#f8d978", "#fff0b8", "#e0b24c"
    ORANGE, ORANGE_D = "#f0a24a", "#cf7a2c"
    SCARF, SCARF_D = "#5d8fcf", "#3f6aa8"

    def hand(self, pose):
        return hand_pos(36, -74, 30, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def draw(self, c, pose):
        Y, YL, YD = self.YEL, self.YEL_L, self.YEL_D
        OR, ORD = self.ORANGE, self.ORANGE_D
        # little orange legs and three-toed feet
        for lx, ang in ((-14, pose.leg_l), (14, pose.leg_r)):
            c.save(); c.translate(lx, -24); c.rotate(ang)
            for wdt, col, a in ((9.5, INK, 0.85), (5, OR, 1.0)):
                c.drawLine(0, 0, 0, 20, stroke(col, wdt, a))
                for tx, ty in ((-9, 25), (1, 26), (10, 24)):
                    c.drawLine(0, 20, tx + 3, ty, stroke(col, wdt, a))
            c.restore()
        # body
        c.save(); c.translate(0, -56); c.scale(pose.sx, pose.sy); c.translate(0, 56)
        body = scallop(0, -58, 46, 40, n=18, amp=0.035, phase=0.1)
        c.drawPath(body, fill(shader=rad(-14, -78, 72, [YL, Y, YD], [0, 0.55, 1])))
        c.save(); c.clipPath(body, doAntiAlias=True)
        c.drawOval(ellipse(8, -46, 28, 24), fill(YL, alpha=0.75))          # fluffy chest
        for fx, fy in ((-2, -44), (12, -36), (22, -48), (4, -30)):
            c.drawPath(smooth_open([(fx - 5, fy - 3), (fx, fy + 2), (fx + 5, fy - 3)]), stroke(YD, 2.2, 0.55))
        c.restore()
        if pose.spots:
            spots_on(c, body, 0, -58, 44, 38, 91)
        c.drawPath(body, stroke(INK, 3.0, 0.85))
        wing(c, -36, -74, 30, pose.arm_l, 21, 12.5, Y, shade(Y, -0.06), outward=1, bend=pose.bend_l, stretch=pose.stretch_l,
             n=3, flen=16, spread=34, lw=2.4)
        c.restore()
        # head group (pivot at the neck)
        hd = pose.head_dy * 0.7
        c.save(); c.translate(0, -84 + hd); c.rotate(pose.head_rot); c.translate(0, 84)
        # neckerchief knot + tails at the back of the neck
        sw = math.sin(pose.t * 3.2) * 3
        for i, (tx, ty) in enumerate(((-36, -66 + sw), (-30, -62 - sw * 0.6))):
            tail = smooth_closed([(-22, -88), (tx - 4, ty - 6), (tx, ty), (-16, -84)])
            c.drawPath(tail, fill(self.SCARF_D if i else self.SCARF)); c.drawPath(tail, stroke(INK, 2, 0.75))
        # tuft
        for i, (ang, ln) in enumerate(((-30, 16), (-6, 24), (20, 18))):
            c.save(); c.translate(4, -156); c.rotate(ang + 6 * math.sin(pose.t * 2.6 + i))
            tf = smooth_closed([(0, 4), (-5, -ln * 0.45), (2, -ln), (6, -ln * 0.4)])
            c.drawPath(tf, fill(Y)); c.drawPath(tf, stroke(INK, 2.2, 0.85))
            c.restore()
        head = scallop(4, -118, 46, 42, n=22, amp=0.018, phase=0.3)
        c.drawPath(head, fill(shader=rad(-12, -140, 74, [YL, Y, YD], [0, 0.55, 1])))
        if pose.spots:
            spots_on(c, head, 4, -118, 40, 36, 92)
        c.drawPath(head, stroke(INK, 3.0, 0.85))
        # neckerchief band + front triangle
        band = smooth_closed([(-30, -86), (-6, -80), (26, -80), (40, -86), (34, -76), (4, -71), (-26, -76)], 0.4)
        tri = smooth_closed([(-6, -82), (30, -82), (14, -58)], 0.25)
        c.drawPath(tri, fill(shader=lin(0, -82, 0, -58, [self.SCARF, self.SCARF_D])))
        for dx_, dy_ in ((8, -76), (18, -74), (13, -66)):
            c.drawCircle(dx_, dy_, 2.2, fill("#f4f1e6", alpha=0.9))
        c.drawPath(tri, stroke(INK, 2.4, 0.85))
        c.drawPath(band, fill(shader=lin(0, -88, 0, -72, [self.SCARF, self.SCARF_D])))
        c.drawPath(band, stroke(INK, 2.4, 0.85))
        # face
        draw_cheeks(c, 9, -104, 31, 11, pose, color="#ff9a78")
        for s, ex in ((-1, -11), (1, 27)):
            draw_eye(c, ex, -122, 14.5, pose, Y, side=s, lid_color=Y, iris="#3b2a22")
            draw_brow(c, ex, -144, 11, pose, s, color="#b9822c", width=4.8)
        draw_beak(c, 9, -104, 19, pose, OR, ORD, hu=10, hl=7, skew=2.0, lw=2.2)
        c.restore()
        wing(c, 36, -74, 30, pose.arm_r, 21, 12.5, Y, shade(Y, -0.06), outward=-1, bend=pose.bend_r, stretch=pose.stretch_r,
             n=3, flen=16, spread=34, lw=2.4)


# ------------------------------------------------------------------ MISS OLIVE the tawny owl
class Olive(Character):
    """The schoolteacher: a warm tawny owl in an olive-green shawl, half-moon reading glasses on a chain."""
    id, name, height, color, width = "olive", "Miss Olive", 360, "#a7b85a", 200
    skin = "#a87a4e"
    lashes = True

    BROWN, BROWN_D, CARAMEL, CREAM = "#a87a4e", "#7a5232", "#cf9e64", "#f4e4c6"
    DISC, DISC_RIM = "#efd5aa", "#9a6a3e"
    SHAWL, SHAWL_D, SHAWL_L = "#8d9a4c", "#66743a", "#a9b665"
    GOLD = "#c9a23a"
    PIVOT = 214
    SHOULDER = (70, -198)

    def hand(self, pose):
        return hand_pos(self.SHOULDER[0], self.SHOULDER[1], 62, pose.arm_r, bend=pose.bend_r, stretch=pose.stretch_r)

    def head_path(self):
        return smooth_closed([(6, -340), (58, -332), (88, -300), (90, -262), (72, -224), (40, -202), (6, -196),
                              (-30, -202), (-62, -224), (-80, -262), (-78, -300), (-48, -332)])

    def head_matrix(self, pose):
        m = skia.Matrix()
        m.setTranslate(0, self.PIVOT)
        m.postRotate(pose.head_rot)
        m.postTranslate(0, -self.PIVOT + pose.head_dy)
        return m

    # the shawl: over both shoulders, the two ends crossing at the acorn brooch, a V of chest showing above it
    EDGE_L = [(-90, -192), (-50, -166), (-12, -140), (4, -112)]
    EDGE_R = [(30, -114), (40, -142), (78, -168), (106, -194)]

    def shawl_path(self):
        return smooth_closed([(-84, -230), (-44, -236), (-6, -212), (13, -170), (32, -212), (60, -236), (98, -230),
                              (112, -212)] + self.EDGE_R[::-1][1:] + [(18, -124)] + self.EDGE_L[::-1][:-1] +
                             [(-96, -208)], 0.42)

    def draw_shawl(self, c, t):
        sh = self.shawl_path()
        c.drawPath(sh, fill(shader=lin(0, -234, 0, -110, [self.SHAWL_L, self.SHAWL, self.SHAWL_D], [0, 0.45, 1])))
        c.save(); c.clipPath(sh, doAntiAlias=True)
        for i in range(-9, 10):          # knitted ribs, draping in toward the brooch
            x0 = 13 + i * 13
            c.drawPath(smooth_open([(x0, -240), (13 + (x0 - 13) * 0.75, -190), (13 + (x0 - 13) * 0.35, -120)]),
                       stroke(self.SHAWL_D, 2.2, 0.42))
        for yy in (-212, -196):
            c.drawPath(smooth_open([(-96, yy), (-40, yy - 8), (13, yy + 18), (66, yy - 8), (114, yy)]),
                       stroke(self.SHAWL_L, 2.4, 0.45))
        c.restore()
        # fringe along the hanging edges
        for edge in (self.EDGE_L[1:], self.EDGE_R[:-1]):
            for i in range(len(edge) - 1):
                (x0, y0), (x1, y1) = edge[i], edge[i + 1]
                for k in range(3):
                    u = (k + 0.5) / 3
                    bx, by = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
                    sway = 1.4 * math.sin(t * 2.2 + bx * 0.1)
                    c.drawLine(bx, by, bx + sway, by + 9, stroke(self.SHAWL_D, 3.2))
        c.drawPath(sh, stroke(INK, 2.8, 0.85))
        # acorn brooch (the Little Acorn School)
        bx, by = 13, -150
        nut = smooth_closed([(bx - 9, by - 2), (bx + 9, by - 2), (bx + 7, by + 10), (bx, by + 16), (bx - 7, by + 10)])
        c.drawPath(nut, fill(shader=lin(bx - 9, 0, bx + 9, 0, ["#e6b062", "#b8782e"]))); c.drawPath(nut, stroke(INK, 2, 0.8))
        cap = smooth_closed([(bx - 11, by + 1), (bx - 8, by - 8), (bx + 8, by - 8), (bx + 11, by + 1)], 0.4)
        c.drawPath(cap, fill("#7a5232"))
        for k in range(3):
            c.drawLine(bx - 7 + k * 7, by - 6, bx - 9 + k * 7, by, stroke("#5a3a20", 1.6, 0.8))
        c.drawPath(cap, stroke(INK, 2, 0.8))
        c.drawLine(bx, by - 8, bx + 3, by - 14, stroke("#5a3a20", 2.6))
        c.drawCircle(bx - 3, by + 4, 2, fill("#ffffff", alpha=0.7))

    def draw(self, c, pose):
        B, BD, CA, CR = self.BROWN, self.BROWN_D, self.CARAMEL, self.CREAM
        P = self.PIVOT
        sx_, sy_ = self.SHOULDER
        # feathered legs + feet
        for lx, ang in ((-26, pose.leg_l), (26, pose.leg_r)):
            c.save(); c.translate(lx, -36); c.rotate(ang)
            leg = smooth_closed([(-12, 0), (12, 0), (11, 22), (0, 28), (-11, 22)], 0.5)
            c.drawPath(leg, fill(CR)); c.drawPath(leg, stroke(INK, 2.4, 0.8))
            for tx, ty in ((-13, 36), (0, 37), (13, 35)):
                c.drawLine(0, 26, tx, ty, stroke(INK, 10, 0.85))
            for tx, ty in ((-13, 36), (0, 37), (13, 35)):
                c.drawLine(0, 26, tx, ty, stroke("#e0b04e", 5.5))
                c.drawCircle(tx + (2 if tx >= 0 else -2), ty + 1, 2.2, fill("#4a3a30"))
            c.restore()
        # body
        c.save(); c.translate(0, -150); c.scale(pose.sx, pose.sy); c.translate(0, 150)
        body = smooth_closed([(0, -258), (58, -246), (88, -196), (92, -130), (76, -74), (40, -40), (0, -32),
                              (-40, -40), (-76, -74), (-92, -130), (-88, -196), (-58, -246)])
        shaded_fill(c, body, B, hi=0.18, rim=0.22)
        c.save(); c.clipPath(body, doAntiAlias=True)
        belly = smooth_closed([(12, -214), (58, -180), (66, -104), (44, -50), (10, -36), (-24, -50), (-42, -104),
                               (-34, -180)])
        c.drawPath(belly, fill(shader=rad(8, -130, 110, [shade(CR, 0.3), CR, shade(CR, -0.08)])))
        rows = ((-122, 5), (-98, 4), (-74, 3))
        for j, (yy, n) in enumerate(rows):          # tawny chevrons on the chest
            for i in range(n):
                xx = 10 + (i - (n - 1) / 2) * 22 + (5 if j % 2 else 0)
                c.drawPath(smooth_open([(xx - 6, yy - 4), (xx, yy + 2), (xx + 6, yy - 4)]), stroke(CA, 3, 0.85))
        for yy in (-170, -125, -82):             # feather layers on the flanks
            for s in (-1, 1):
                c.drawPath(smooth_open([(s * 94, yy - 10), (s * 76, yy + 4), (s * 62, yy - 4)]), stroke(BD, 2.4, 0.4))
        c.restore()
        if pose.spots:
            spots_on(c, body, 0, -140, 80, 96, 101)
        c.drawPath(body, stroke(INK, 3.2, 0.85))
        # back wing (it comes out from under the shawl)
        wing(c, -sx_, sy_, 62, pose.arm_l, 36, 24, B, BD, outward=1, bend=pose.bend_l, stretch=pose.stretch_l, n=4,
             flen=30, spread=20, bars=CA, lw=2.6)
        self.draw_shawl(c, pose.t)
        c.restore()
        # head group (pivot at the neck)
        c.save(); c.translate(0, -P + pose.head_dy); c.rotate(pose.head_rot); c.translate(0, P)
        # ear tufts: splayed feathers
        for s in (-1, 1):
            bx_, by_ = 6 + s * 48, -320
            sw = 3 * math.sin(pose.t * 1.5 + s)
            for k, (deg, ln, col) in enumerate(((50, 34, B), (32, 48, BD), (14, 38, B))):
                a = math.radians(-90 + s * (deg + sw))
                fp = feather(bx_ - s * k * 7, by_ + k * 2, a, ln, 14)
                c.drawPath(fp, stroke(INK, 4.6, 0.85)); c.drawPath(fp, fill(col))
                c.drawLine(bx_ - s * k * 6, by_ + k * 2, bx_ - s * k * 6 + math.cos(a) * ln * 0.75,
                           by_ + k * 2 + math.sin(a) * ln * 0.75, stroke(CA, 1.6, 0.6))
        head = self.head_path()
        shaded_fill(c, head, B, hi=0.2, rim=0.2)
        c.save(); c.clipPath(head, doAntiAlias=True)
        c.drawPath(smooth_open([(-40, -330), (6, -318), (52, -330)]), stroke(BD, 3, 0.35))
        c.drawPath(smooth_open([(-56, -316), (6, -302), (68, -316)]), stroke(BD, 3, 0.25))
        c.restore()
        if pose.spots:
            spots_on(c, head, 6, -270, 74, 60, 102)
        c.drawPath(head, stroke(INK, 3.2, 0.85))
        # facial disc: two soft rings around the eyes, meeting at the beak
        eyes = ((-1, -22), (1, 38))
        disc = skia.Path()
        for _, ex in eyes:
            disc.addOval(ellipse(ex, -270, 41, 44))
        disc.addPath(smooth_closed([(-26, -250), (8, -220), (42, -250), (8, -268)], 0.4))
        disc = skia.Op(disc, skia.Path(), skia.PathOp.kUnion_PathOp) or disc
        c.drawPath(disc, fill(shader=rad(8, -272, 84, [shade(self.DISC, 0.35), self.DISC, shade(self.DISC, -0.08)],
                                         [0, 0.6, 1])))
        c.save(); c.clipPath(disc, doAntiAlias=True)
        for _, ex in eyes:
            for i in range(14):
                a = 2 * math.pi * i / 14
                c.drawLine(ex + math.cos(a) * 27, -270 + math.sin(a) * 29, ex + math.cos(a) * 39, -270 + math.sin(a) * 42,
                           stroke(CA, 2, 0.4))
        c.restore()
        c.drawPath(disc, stroke(self.DISC_RIM, 3.4, 0.8))
        # the V of feathers between the eyes, down to the beak
        c.drawPath(smooth_closed([(1, -308), (15, -308), (12, -270), (8, -262), (4, -270)], 0.4), fill(CA, alpha=0.8))
        draw_cheeks(c, 8, -244, 54, 15, pose, color="#ec8f7c")
        for s, ex in eyes:
            draw_eye(c, ex, -272, 19.5, pose, self.DISC, lashes=True, side=s, lid_color=shade(self.DISC, -0.05),
                     iris="#4a2a16")
            draw_brow(c, ex, -301, 22, pose, s, color="#6a4426", width=6)
        draw_beak(c, 8, -246, 24, pose, "#e3b25e", "#b7863a", hu=22, hl=12, hook=0.95, skew=0.0, lw=2.4)
        # half-moon reading glasses perched on the beak, on a beaded chain
        for _, ex in eyes:
            lens = skia.Path()
            lens.moveTo(ex - 22, -262)
            lens.lineTo(ex + 22, -262)
            lens.cubicTo(ex + 22, -245, ex - 22, -245, ex - 22, -262)
            lens.close()
            c.drawPath(lens, fill("#ffffff", alpha=0.16))
            c.drawLine(ex - 12, -257, ex - 4, -257, stroke("#ffffff", 2.2, 0.6))
            c.drawPath(lens, stroke(self.GOLD, 2.6))
        c.drawPath(smooth_open([(0, -262), (8, -268), (16, -262)]), stroke(self.GOLD, 2.6))
        bead = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=3.6)
        bead.setColor(hexc(self.GOLD))
        bead.setStrokeCap(skia.Paint.kRound_Cap)
        bead.setPathEffect(skia.DashPathEffect.Make([0.1, 7.0], 0))
        for pts in ([(-44, -262), (-60, -238), (-58, -212)], [(60, -262), (78, -238), (78, -212)]):
            ch_ = smooth_open(pts)
            c.drawPath(ch_, stroke(self.GOLD, 1.4, 0.9))
            c.drawPath(ch_, bead)
        c.restore()
        # front wing: its shoulder tucks under the chin and the shawl
        hp = skia.Path(self.head_path())
        hp.transform(self.head_matrix(pose))
        near = skia.Op(hp, oval_path(sx_, sy_, 46, 46), skia.PathOp.kIntersect_PathOp)
        c.save()
        if near is not None:
            c.clipPath(near, skia.ClipOp.kDifference, True)
        wing(c, sx_, sy_, 62, pose.arm_r, 36, 24, B, BD, outward=-1, bend=pose.bend_r, stretch=pose.stretch_r, n=4,
             flen=30, spread=20, bars=CA, lw=2.6)
        c.restore()
        c.save()
        c.clipPath(hp, skia.ClipOp.kDifference, True)
        c.translate(0, -150); c.scale(pose.sx, pose.sy); c.translate(0, 150)
        c.clipPath(oval_path(sx_ + 8, sy_ - 6, 40, 30), skia.ClipOp.kIntersect, True)
        self.draw_shawl(c, pose.t)
        c.restore()


CAST = {cls.id: cls() for cls in (Gigi, Shelly, Ruby, Benny, Cody, Brij, Clover, Bo, Applewood, Pip, Olive)}
