"""Real sitting, lying and sleeping for the Virtue Valley cast.

A character's posture is two numbers:
  s  0..1  how far down it sits (hips on the ground, legs out in front)
  l  0..1  how far back it lies (flat on its back, head on a pillow)
plus whether it is asleep (closed eyes, slow breathing, a blanket, drifting Z's).

Everything happens in the character's own (already flipped) drawing space, so a
left-facing character lies with its head to the right, and the idle acting on top
keeps working.  The legs are posed so that their world angle stays "straight out in
front" while the body tips back, which reads as sit -> lie down rather than a fall.
"""
import math

import skia

from art import fill, lin, smooth_closed, stroke

INK = "#2b2233"

# hip   = leg pivot height (from the draw code)
# drop  = how far the body sinks when seated on the ground (body bottom -> ground)
# lie   = height of the hip pivot above the ground when lying on the back
# head  = head centre (local, standing) for the pillow and the floating Z's
# hr    = head half-depth (back of the head -> pillow)
# spread= horizontal extent used to centre the lying body
GEOM = {
    "gigi":   dict(hip=52, drop=42, lie=50, head=(4, -212), hr=60, spread=120, body=(0, -98, 50, 54), cover=-146, legx=33),
    "shelly": dict(hip=50, drop=44, lie=54, head=(4, -205), hr=58, spread=118, body=(0, -100, 52, 50), cover=-140, legx=30),
    "ruby":   dict(hip=66, drop=60, lie=84, head=(4, -160), hr=74, spread=100, body=(0, -144, 88, 78), cover=-110, legx=45),
    "benny":  dict(hip=62, drop=56, lie=58, head=(4, -230), hr=52, spread=130, body=(0, -195, 60, 135), cover=-160, legx=39),
    "cody":   dict(hip=70, drop=64, lie=62, head=(4, -226), hr=56, spread=128, body=(0, -180, 64, 110), cover=-160, legx=37),
    "brij":   dict(hip=60, drop=54, lie=80, head=(4, -196), hr=66, spread=110, body=(0, -159, 82, 103), cover=-134, legx=43),
    "clover": dict(hip=70, drop=58, lie=72, head=(4, -290), hr=70, spread=160, body=(0, -140, 72, 80), cover=-205, legx=47),
    "bo":     dict(hip=74, drop=58, lie=92, head=(4, -296), hr=78, spread=170, body=(0, -150, 92, 92), cover=-186, legx=57),
    "pip":    dict(hip=24, drop=17, lie=46, head=(4, -118), hr=44, spread=64, body=(0, -58, 46, 40), cover=-84, legx=24),
    "olive":  dict(hip=36, drop=30, lie=90, head=(4, -268), hr=66, spread=120, body=(0, -145, 92, 113), cover=-200, legx=39),
}
LIE_ROT = -84.0          # degrees: flat on the back, head a touch raised on the pillow
LEG_OUT = -82.0          # world angle of the legs when seated on the ground (straight out in front)
LEG_HANG = -38.0         # seated on something raised: legs dangle forward
BLANKET = ("#7fb6e6", "#5d93c9", "#f7d36b")      # quilt, quilt shade, patch
PILLOW = ("#fbf7ee", "#e6dcc8")

TARGET = {"stand": (0.0, 0.0), "sit": (1.0, 0.0), "lie": (1.0, 1.0), "sleep": (1.0, 1.0), "nap": (1.0, 1.0),
          "doze": (1.0, 0.0)}
ASLEEP = ("sleep", "nap", "doze")


def smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def amounts(posture, t0, frm, t):
    """(s, l) at time t for a posture set at t0, starting from (s, l) = frm."""
    s0, l0 = frm
    s1, l1 = TARGET.get(posture, (0.0, 0.0))
    tau = t - t0
    if l1 >= l0 and s1 >= s0:            # going down: sit first, then lie back
        us = smooth(tau / 0.55)
        ul = smooth((tau - (0.3 if s0 < 0.5 else 0.0)) / 0.75)
    else:                                # getting up: sit up first, then stand
        ul = smooth(tau / 0.55)
        us = smooth((tau - (0.35 if l0 > 0.5 else 0.0)) / 0.5)
    return s0 + (s1 - s0) * us, l0 + (l1 - l0) * ul


def leg_angles(s, l, raised=False):
    """Relative leg angle that keeps the legs out in front while the body tips back."""
    world = (LEG_HANG if raised else LEG_OUT) * s
    return world - LIE_ROT * l


def matrix(cid, s, l, raised=False):
    """The posture as a skia.Matrix in the character's (flipped) local space, or None."""
    g = GEOM.get(cid)
    if g is None or (s <= 0.001 and l <= 0.001):
        return None
    hip = g["hip"]
    drop = g["drop"] * (0.35 if raised else 1.0)
    py = -hip + drop * s                          # pivot height while seated
    py = py + ((-g["lie"]) - py) * l              # ... and while lying
    px = g["spread"] * 0.5 * l                    # keep the lying body centred on its mark
    m = skia.Matrix.Translate(px, py)
    m.preRotate(LIE_ROT * l)
    m.preTranslate(0, hip)
    return m


def ground_local(cid, s, l, raised=False):
    """Local y of the ground while seated (for props that reach the floor, e.g. a walking stick)."""
    g = GEOM.get(cid)
    if g is None:
        return 0.0
    return -g["drop"] * (0.35 if raised else 1.0) * s * (1 - l)


def transform(c, cid, s, l, raised=False):
    """Apply the posture to a canvas already at the character's feet (flipped for facing).
    Returns the matrix applied, or None."""
    m = matrix(cid, s, l, raised)
    if m is not None:
        c.concat(m)
    return m


def head_local(cid, ch):
    g = GEOM.get(cid)
    if g:
        return g["head"]
    return (0, ch.head_top() * 0.8)


def draw_pillow(c, cid, l, alpha=1.0):
    """Pillow under the head, drawn in the rotated body frame (before the character)."""
    g = GEOM.get(cid)
    if g is None or l < 0.05:
        return
    hx, hy = g["head"]
    a = smooth((l - 0.35) / 0.5) * alpha
    if a <= 0:
        return
    w, h = 44, g["hr"] * 2.5
    x = hx - g["hr"] - w * 0.42
    c.save()
    c.translate(x, hy + 6)
    c.scale(1.0, 0.6 + 0.4 * a)
    p = smooth_closed([(-w * 0.5, -h * 0.5), (0, -h * 0.47), (w * 0.5, -h * 0.5), (w * 0.44, 0),
                       (w * 0.5, h * 0.5), (0, h * 0.47), (-w * 0.5, h * 0.5), (-w * 0.44, 0)], 0.6)
    pa = skia.Paint(AntiAlias=True, Alpha=int(255 * a))
    c.saveLayer(None, pa)
    c.drawPath(p, fill(shader=lin(-w * 0.5, 0, w * 0.5, 0, [PILLOW[1], PILLOW[0]])))
    c.drawPath(p, stroke(INK, 2.6, 0.8))
    c.drawLine(-w * 0.1, -h * 0.3, -w * 0.1, h * 0.3, stroke(PILLOW[1], 3, 0.9))
    c.restore()
    c.restore()


def draw_blanket(c, cid, l, t, breath, alpha=1.0):
    """A soft patchwork quilt over the sleeper, tucked under the chin and over the toes
    (drawn in the rotated body frame: the body axis runs along y, the belly faces +x = up)."""
    g = GEOM.get(cid)
    if g is None or l < 0.05:
        return
    a = smooth((l - 0.45) / 0.45) * alpha
    if a <= 0:
        return
    bx, by, brx, bry = g["body"]
    top = g["cover"]                          # under the chin
    bottom = 22.0                             # just past the toes
    back = -brx - 6                           # ground side (tucked under)
    belly = brx + 22 + 5 * breath             # the tummy makes the big hump (and rises with each breath)
    legs = g["legx"] + 4
    chest = brx * 0.8 + 10
    prof = [(0.0, chest), (0.2, belly), (0.34, belly - 2), (0.6, legs + 6), (0.8, legs + 4), (0.93, legs + 18),
            (1.0, legs + 8)]

    def hump(u):
        for (u0, x0), (u1, x1) in zip(prof, prof[1:]):
            if u <= u1:
                return x0 + (x1 - x0) * smooth((u - u0) / (u1 - u0))
        return prof[-1][1]
    n = 16
    pts = []
    for i in range(n + 1):
        u = i / n
        y = top + (bottom - top) * u
        pts.append((hump(u), y))
    p = skia.Path()
    p.moveTo(back, top + 6)
    p.quadTo(back * 0.5 + pts[0][0] * 0.5, top - 10, pts[0][0], pts[0][1] + 4)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        p.quadTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
    xe, ye = pts[-1]
    p.quadTo(xe + 4, ye + 18, xe - 18, ye + 20)          # rounded end over the toes
    p.lineTo(back, bottom + 22)
    p.close()
    pa = skia.Paint(AntiAlias=True, Alpha=int(255 * a))
    c.saveLayer(None, pa)
    c.drawPath(p, fill(shader=lin(back, 0, belly, 0, [BLANKET[1], BLANKET[0], "#a9d2f2"], [0, 0.6, 1])))
    c.save()
    c.clipPath(p, doAntiAlias=True)
    step = 44
    yy, k = top - step, 0
    while yy < bottom + step * 2:
        xx, j = back - step, 0
        while xx < belly + step:
            if (k + j) % 2 == 0:
                c.drawRoundRect(skia.Rect.MakeXYWH(xx + 5, yy + 5, step - 10, step - 10), 9, 9,
                                fill(BLANKET[2], alpha=0.42))
                c.drawCircle(xx + step / 2, yy + step / 2, 5, fill("#ffffff", alpha=0.55))
            xx += step
            j += 1
        yy += step
        k += 1
    dash = skia.Paint(AntiAlias=True, Color=skia.Color(255, 255, 255, 140), Style=skia.Paint.kStroke_Style,
                      StrokeWidth=2.2, PathEffect=skia.DashPathEffect.Make([9, 7], 0))
    yy = top + step
    while yy < bottom + step:
        c.drawLine(back, yy, belly + 20, yy, dash)
        yy += step
    # shade on the ground side so it reads as draped over a body
    c.drawRect(skia.Rect.MakeLTRB(back, top - 40, back + 26, bottom + 40), fill("#3c6e9e", alpha=0.25))
    c.restore()
    # turned-down sheet hem under the chin
    hem = skia.Path()
    hem.moveTo(back, top + 6)
    hem.quadTo(back * 0.5 + pts[0][0] * 0.5, top - 10, pts[0][0], pts[0][1] + 4)
    hx1, hy1 = pts[3]
    hem.lineTo(hx1 + 2, hy1 + 6)
    hem.quadTo(back * 0.5 + hx1 * 0.5, hy1 - 4, back, hy1 + 2)
    hem.close()
    c.drawPath(hem, fill(shader=lin(back, 0, belly, 0, ["#eadfca", "#fffaf0"])))
    c.drawPath(hem, stroke(INK, 2.2, 0.7))
    c.drawPath(p, stroke(INK, 2.8, 0.85))
    c.restore()


def draw_zzz(c, x, y, t, scale=1.0):
    """Three soft Z's drifting up and away from a sleeper's head (world coords)."""
    f = skia.Font(skia.Typeface("DejaVu Sans", skia.FontStyle.Bold()), 40 * scale)
    for i in range(3):
        u = ((t * 0.42) + i / 3.0) % 1.0
        a = math.sin(math.pi * u)
        zx = x + 34 * scale + 70 * scale * u + 8 * math.sin(t * 2 + i)
        zy = y - 44 * scale - 120 * scale * u
        sz = 0.55 + 0.7 * u
        c.save()
        c.translate(zx, zy)
        c.scale(sz, sz)
        c.rotate(-12)
        p = skia.Paint(AntiAlias=True, Color=skia.Color(255, 255, 255, int(235 * a)))
        o = skia.Paint(AntiAlias=True, Color=skia.Color(70, 80, 140, int(200 * a)), Style=skia.Paint.kStroke_Style,
                       StrokeWidth=5, StrokeJoin=skia.Paint.kRound_Join)
        c.drawString("Z", -12, 14, f, o)
        c.drawString("Z", -12, 14, f, p)
        c.restore()
