"""Animals and villains in the v2 style.

Model space like rig.py: feet on y=0, y negative is up. Each draw function takes
a pose dict; any key not given uses the defaults in CRIT_NEUTRAL. 'face' is +1 when
the critter faces screen-right, -1 for screen-left."""
import math

import skia

from .kit import (P, catmull, circle, clamp, ellipse, fill, glow, hexs, lerp, linear, oval_path, poly, radial,
                  rrect, shade)

CRIT_NEUTRAL = dict(x=0.0, y=0.0, face=1, scale=1.0, squash=1.0, lean=0.0, blink=0.0, eye_x=0.0, eye_y=0.0,
                    open=0.0, smile=0.4, brow=0.0, brow_ang=0.0, tail=0.0, ear=0.0, glow=0.0, walk=0.0,
                    moving=0.0, head_tilt=0.0, head_turn=0.0, sit=0.0, growl=0.0, wing=0.0, alpha=1.0, hue=0.0,
                    tongue=0.0, pant=0.0, breathe=0.0, flee=0.0, roar=0.0, lid=0.0, happy_eyes=0.0, tremble=0.0,
                    trunk=0.0, smoke=0.0, rainbow=0.0, pupil=1.0)

HEIGHTS = {"truth": 120, "selah": 170, "drakon": 560, "doubt": 190, "fear": 175, "pride": 205, "echo": 165,
           "eb": 380, "kami": 80}


def _eye(c, x, y, w, h, iris, gx=0.0, gy=0.0, blink=0.0, lidc="#ffffff", slit=False, happy=0.0, lid=0.0,
         sclera="#fdfcf8", pupil=1.0, outline="#3a2a20"):
    blink = clamp(max(blink, lid * 0.5))
    if blink > 0.93 or happy > 0.6:
        pth = skia.Path()
        pth.moveTo(x - w, y + 0.1 * h)
        pth.quadTo(x, y + (-0.7 if happy > 0.6 else 0.45) * h, x + w, y + 0.1 * h)
        c.drawPath(pth, P(outline, stroke=max(1.5, 0.28 * h)))
        return
    oval = oval_path(x, y, w, h)
    c.drawPath(oval, P(sclera))
    c.save()
    c.clipPath(oval, skia.ClipOp.kIntersect, True)
    c.drawPath(oval, P(shader=linear(x, y - h, x, y + h, [(0, "#000000", 0.18), (0.4, "#000000", 0.0),
                                                          (1, "#000000", 0.0)])))
    ir = min(w, h) * 0.8
    ix, iy = x + gx * w * 0.4, y + gy * h * 0.35 + h * 0.04
    c.drawCircle(ix, iy, ir, P(shader=radial(ix, iy - ir * 0.3, ir * 1.3,
                                             [(0, hexs(shade(iris, 0.35)), 1), (0.6, iris, 1),
                                              (1, hexs(shade(iris, -0.45)), 1)])))
    if slit:
        c.drawOval(skia.Rect.MakeXYWH(ix - ir * 0.16 * pupil, iy - ir * 0.8, ir * 0.32 * pupil, ir * 1.6),
                   P("#140808"))
    else:
        c.drawCircle(ix, iy, ir * 0.55 * pupil, P("#0b0705"))
    c.drawCircle(ix - ir * 0.36, iy - ir * 0.38, ir * 0.3, P("#ffffff"))
    c.drawCircle(ix + ir * 0.34, iy + ir * 0.3, ir * 0.13, P("#ffffff", 0.85))
    ly = y - h + 2 * h * blink
    lidp = skia.Path()
    lidp.moveTo(x - w * 1.3, y - h * 1.4); lidp.lineTo(x + w * 1.3, y - h * 1.4); lidp.lineTo(x + w * 1.3, ly)
    lidp.quadTo(x, ly + h * 0.3 * (1 - blink), x - w * 1.3, ly); lidp.close()
    c.drawPath(lidp, P(lidc))
    c.restore()
    c.drawPath(oval, P(outline, 0.55, stroke=max(1.0, 0.09 * h)))
    lash = skia.Path()
    lash.moveTo(x - w, ly + h * 0.25)
    lash.quadTo(x, ly - h * 0.15, x + w, ly + h * 0.25)
    c.drawPath(lash, P(outline, stroke=max(1.2, 0.16 * h)))


def _mouth(c, x, y, w, o, smile, dark="#4d1520", tongue="#e46b7c", teeth=True, line="#3a2420", fangs=False):
    if o < 0.05:
        pth = skia.Path()
        pth.moveTo(x - w / 2, y - smile * 0.15 * w)
        pth.quadTo(x, y + smile * 0.35 * w, x + w / 2, y - smile * 0.15 * w)
        c.drawPath(pth, P(line, stroke=max(1.5, 0.09 * w)))
        return
    h = o * 0.7 * w
    m = skia.Path()
    m.moveTo(x - w / 2, y - smile * 0.1 * w)
    m.quadTo(x, y - 0.12 * w, x + w / 2, y - smile * 0.1 * w)
    m.cubicTo(x + w * 0.4, y + h, x - w * 0.4, y + h, x - w / 2, y - smile * 0.1 * w)
    m.close()
    c.drawPath(m, P(dark))
    c.save(); c.clipPath(m, skia.ClipOp.kIntersect, True)
    if teeth:
        c.drawRect(skia.Rect.MakeLTRB(x - w / 2, y - 0.2 * w, x + w / 2, y + 0.02 * w), P("#ffffff"))
    c.drawOval(skia.Rect.MakeLTRB(x - w * 0.3, y + h * 0.45, x + w * 0.3, y + h * 1.1), P(tongue))
    c.restore()
    if fangs:
        for sx in (-1, 1):
            fill(c, poly([(x + sx * w * 0.32, y - 0.06 * w), (x + sx * w * 0.24, y + 0.16 * w),
                          (x + sx * w * 0.18, y - 0.05 * w)]), "#ffffff")
    c.drawPath(m, P(line, stroke=max(1.2, 0.06 * w)))


def _begin(c, p):
    c.save()
    c.translate(p["x"], p["y"])
    sq = p["squash"]
    c.scale(p["scale"] * p["face"] / math.sqrt(sq), p["scale"] * sq)
    if p["lean"]:
        c.rotate(math.degrees(p["lean"]) * p["face"])


# =================================================================== Truth the puppy


def draw_truth(c, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    _begin(c, p)
    gold, cream, out = "#e3a94b", "#f7e3b5", "#9a6420"
    sit = clamp(p["sit"])
    ph = p["walk"]
    mv = p["moving"]
    trem = p["growl"] * 1.2 * math.sin(t * 60)
    # tail
    wag = math.sin(t * (14 if p["tail"] > 0.5 else 6)) * (0.6 if p["tail"] > 0.2 else 0.15) * (1 - p["growl"])
    tx0, ty0 = -38, -62 + sit * 22
    tail_up = -1.0 + 0.3 * p["growl"]
    pts = [(tx0, ty0), (tx0 - 20 + wag * 8, ty0 - 18 * -tail_up), (tx0 - 26 + wag * 22, ty0 - 40 * -tail_up)]
    tp = skia.Path(); tp.moveTo(*pts[0]); tp.quadTo(*pts[1], *pts[2])
    c.drawPath(tp, P(out, stroke=17)); c.drawPath(tp, P(gold, stroke=13))
    c.drawCircle(pts[2][0], pts[2][1], 7, P(cream))
    # legs (back pair first)
    legs = [(-28, -1), (26, -1), (-18, 1), (34, 1)]
    for i, (lx, depth) in enumerate(legs):
        sw = math.sin(ph + (0 if i in (0, 3) else math.pi)) * 14 * mv
        lift = max(0.0, math.cos(ph + (0 if i in (0, 3) else math.pi))) * 8 * mv
        col_ = hexs(shade(gold, -0.12)) if depth < 0 else gold
        if sit > 0.5 and lx < 0:
            ellipse(c, lx + 6, -12, 24, 14, col_)
            ellipse(c, lx + 18, -5, 12, 7, cream)
            continue
        top = (lx, -40 + sit * 8)
        bot = (lx + sw, -6 - lift)
        c.drawLine(*top, *bot, P(out, stroke=19))
        c.drawLine(*top, *bot, P(col_, stroke=15))
        ellipse(c, bot[0] + 3, bot[1] + 1, 11, 7, cream)
    # body
    body = catmull([(-46, -58 + sit * 30), (-20, -78 + sit * 14), (30, -80), (52, -60), (46, -34), (0, -28 + sit * 8),
                    (-42, -34 + sit * 18)])
    c.save(); c.rotate(-sit * 28)
    c.drawPath(body, P(out, stroke=4)); c.drawPath(body, P(gold))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    ellipse(c, 10, -32, 40, 14, cream, 0.9)
    c.drawPaint(P(shader=linear(0, -80, 0, -28, [(0, "#ffffff", 0.18), (1, "#000000", 0.12)])))
    c.restore()
    # collar with a little cross tag
    c.drawLine(38, -82, 50, -50, P("#d43d2f", stroke=8))
    circle(c, 49, -48, 6, "#f2c94c")
    c.restore()
    # head
    hx, hy = 58 + trem, -96 + sit * 4 - math.sin(ph * 2) * 3 * mv
    c.save(); c.translate(hx, hy); c.rotate(math.degrees(p["head_tilt"]) + p["growl"] * 6); c.scale(1.18, 1.18)
    # ears (back)
    ear_flop = math.sin(t * 5) * 0.08 + p["ear"] * 0.4 - p["growl"] * 0.6
    c.save(); c.translate(-30, -22); c.rotate(math.degrees(0.45 + ear_flop))
    fill(c, catmull([(0, 0), (-14, 14), (-12, 44), (2, 48), (8, 18)]), hexs(shade(gold, -0.25)))
    c.restore()
    head = catmull([(-34, -6), (-26, -34), (6, -42), (34, -30), (44, -6), (36, 22), (8, 32), (-24, 24)])
    c.drawPath(head, P(out, stroke=4)); c.drawPath(head, P(gold))
    c.save(); c.clipPath(head, skia.ClipOp.kIntersect, True)
    c.drawPaint(P(shader=radial(-10, -24, 70, [(0, "#ffffff", 0.2), (0.6, "#ffffff", 0), (1, "#000000", 0.2)])))
    c.restore()
    # muzzle
    ellipse(c, 34, 12, 24, 17, cream)
    # eyes
    _eye(c, 0, -10, 9, 11, "#5a3a1a", p["eye_x"], p["eye_y"], p["blink"], lidc=gold, happy=p["happy_eyes"],
         outline="#3a2410")
    _eye(c, 26, -12, 8, 11, "#5a3a1a", p["eye_x"], p["eye_y"], p["blink"], lidc=gold, happy=p["happy_eyes"],
         outline="#3a2410")
    # brows (growl)
    if p["growl"] > 0.05:
        for bx in (0, 26):
            c.drawLine(bx - 9, -26 + 4, bx + 8, -22 + 6 * p["growl"], P("#7a4a14", p["growl"], stroke=4))
    # nose
    ellipse(c, 50, 4, 9, 7, "#2a1a14")
    circle(c, 47, 1, 2.5, "#ffffff", 0.7)
    # mouth
    o = max(p["open"], p["pant"] * (0.35 + 0.1 * math.sin(t * 16)))
    if p["growl"] > 0.3:
        m = skia.Path(); m.moveTo(24, 22); m.quadTo(36, 16, 50, 20)
        c.drawPath(m, P("#3a2420", stroke=3))
        for k in range(3):
            fill(c, poly([(30 + k * 7, 19), (33 + k * 7, 27), (36 + k * 7, 18)]), "#ffffff")
    else:
        _mouth(c, 36, 22, 26, o, 0.6, teeth=False)
        if p["tongue"] > 0.1 or p["pant"] > 0.1:
            ellipse(c, 38, 30 + 8 * p["pant"], 8, 11 * max(p["tongue"], p["pant"]), "#ff7a8a")
    c.restore()
    # front ear
    c.save(); c.translate(hx - 30, hy - 28); c.scale(1.18, 1.18); c.rotate(math.degrees(0.25 + ear_flop))
    ear = catmull([(0, 0), (-12, 16), (-8, 50), (8, 52), (12, 18)])
    c.drawPath(ear, P(out, stroke=3)); c.drawPath(ear, P(hexs(shade(gold, -0.18))))
    c.restore()
    c.restore()


# =================================================================== Selah the lamb


def draw_selah(c, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    if p["glow"] > 0:
        c.save(); c.translate(p["x"], p["y"])
        glow(c, 0, -95 * p["scale"], 190 * p["scale"], "#ffe7a3", 0.55 * p["glow"])
        c.restore()
    _begin(c, p)
    wool, woolS, face = "#fbfaf6", "#d9dbe6", "#f4dcc4"
    out = "#a9a3b8"
    ph, mv = p["walk"], p["moving"]
    # legs
    for i, lx in enumerate((-40, 36, -26, 48)):
        sw = math.sin(ph + (0 if i in (0, 3) else math.pi)) * 12 * mv
        top, bot = (lx, -58), (lx + sw, -8)
        c.drawLine(*top, *bot, P("#8f8578", stroke=16))
        c.drawLine(*top, *bot, P(face if i >= 2 else hexs(shade(face, -0.1)), stroke=12))
        rrect(c, bot[0] - 9, bot[1] - 4, 18, 12, 5, "#4a3b33")
    # tail
    c.drawCircle(-62, -92 + math.sin(t * 7) * 3, 13, P(wool))
    # body: cloud of wool puffs
    br = p["breathe"]
    puffs = [(-48, -86), (-24, -104), (4, -108), (30, -100), (50, -84), (36, -64), (4, -58), (-30, -62), (-55, -70)]
    for (x, y) in puffs:
        c.drawCircle(x, y - br * 2, 27, P(out))
    for (x, y) in puffs:
        c.drawCircle(x, y - br * 2, 25, P(wool))
    ellipse(c, -4, -84 - br * 2, 52, 26, wool)
    for (x, y) in puffs:
        c.drawCircle(x + 6, y + 8 - br * 2, 14, P(woolS, 0.45))
    # head
    hx, hy = 64, -138
    c.save(); c.translate(hx, hy); c.rotate(math.degrees(p["head_tilt"])); c.scale(1.22, 1.22)
    ear_a = math.sin(t * 2.3) * 0.08 + p["ear"] * 0.3
    for side, ang in ((-1, -0.35), (1, 0.35)):
        c.save(); c.translate(side * 30, -6); c.rotate(math.degrees(ang + ear_a * side))
        ellipse(c, side * 22, 0, 24, 11, face)
        ellipse(c, side * 22, 0, 16, 6, "#f4a8b8")
        ellipse(c, side * 22, 0, 24, 11, "#b9998a", stroke=2.5)
        c.restore()
    head = catmull([(-34, -6), (-26, -30), (0, -38), (26, -30), (34, -6), (28, 20), (0, 32), (-28, 20)])
    c.drawPath(head, P("#b9998a", stroke=4)); c.drawPath(head, P(face))
    c.save(); c.clipPath(head, skia.ClipOp.kIntersect, True)
    c.drawPaint(P(shader=radial(-8, -18, 60, [(0, "#ffffff", 0.4), (0.6, "#ffffff", 0), (1, "#a07060", 0.25)])))
    c.restore()
    # forelock of wool
    for (x, y) in [(-18, -32), (-4, -40), (12, -38), (24, -30), (4, -30), (-10, -26)]:
        c.drawCircle(x, y, 11, P("#c9c6d6"))
    for (x, y) in [(-18, -33), (-4, -41), (12, -39), (24, -31), (4, -31), (-10, -27)]:
        c.drawCircle(x, y, 10, P(wool))
    # eyes (big, kind)
    _eye(c, -13, -2, 10.5, 12.5, "#5a4636", p["eye_x"], p["eye_y"], p["blink"], lidc=face, happy=p["happy_eyes"],
         outline="#4a3628")
    _eye(c, 13, -2, 10.5, 12.5, "#5a4636", p["eye_x"], p["eye_y"], p["blink"], lidc=face, happy=p["happy_eyes"],
         outline="#4a3628")
    # muzzle, nose & mouth
    ellipse(c, 0, 18, 15, 10, "#f9e8d8")
    fill(c, catmull([(-5, 12), (5, 12), (0, 17)]), "#c98b8b")
    _mouth(c, 0, 22, 14, p["open"], p["smile"], teeth=False, line="#8a5a50")
    for sx in (-1, 1):
        c.drawOval(skia.Rect.MakeXYWH(sx * 22 - 6, 10, 12, 7), P("#ff9aa8", 0.4, blur=2))
    c.restore()
    c.restore()


# =================================================================== Drakon the dragon (theatrical, not gory)


def draw_drakon(c, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    a = p["alpha"]
    if a <= 0.01:
        return
    if a < 0.99:
        c.saveLayerAlpha(None, int(255 * a))
    _begin(c, p)
    skin, skinD, belly, out = "#4d2c72", "#2f1a4a", "#b8455c", "#1c0f2e"
    br = p["breathe"]
    # tail
    sw = math.sin(t * 1.3) * 30
    tail = [(-60, -110), (-170, -70), (-260 + sw, -40), (-330 + sw * 1.5, -90)]
    tp = skia.Path(); tp.moveTo(*tail[0]); tp.cubicTo(*tail[1], *tail[2], *tail[3])
    c.drawPath(tp, P(out, stroke=52)); c.drawPath(tp, P(skin, stroke=46))
    fill(c, poly([(tail[3][0] - 10, tail[3][1] + 10), (tail[3][0] - 50, tail[3][1] - 25),
                  (tail[3][0] + 5, tail[3][1] - 30)]), belly)
    # wings
    flap = math.sin(t * 1.6) * 0.12 + p["wing"] * 0.5
    for side, sc in ((-1, 0.85), (1, 1.0)):
        c.save(); c.translate(side * 40, -390); c.rotate(math.degrees(side * (0.25 - flap)))
        wing = [(0, 0), (side * 120 * sc, -150 * sc), (side * 260 * sc, -120 * sc), (side * 230 * sc, -40 * sc),
                (side * 200 * sc, 40 * sc), (side * 150 * sc, 10 * sc), (side * 120 * sc, 70 * sc),
                (side * 70 * sc, 30 * sc), (side * 30, 80)]
        fill(c, poly(wing), "#3a2058" if side < 0 else "#432565")
        for k in (1, 2, 3):
            c.drawLine(0, 0, wing[2 * k][0], wing[2 * k][1], P(out, stroke=8))
        c.restore()
    # legs
    for lx in (-50, 55):
        c.drawPath(catmull([(lx - 34, -150), (lx + 36, -150), (lx + 30, -40), (lx + 50, -6), (lx - 40, -6),
                            (lx - 30, -40)]), P(skinD))
        for k in range(3):
            fill(c, poly([(lx - 30 + k * 30, -8), (lx - 22 + k * 30, 8), (lx - 14 + k * 30, -8)]), "#e8dccb")
    # body
    body = catmull([(-90, -160), (-100, -300), (-60, -400), (60, -405), (100, -300), (95, -160), (40, -120),
                    (-40, -120)])
    c.save(); c.scale(1 + br * 0.015, 1 + br * 0.02)
    c.drawPath(body, P(out, stroke=6)); c.drawPath(body, P(skin))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    c.drawPaint(P(shader=linear(-100, 0, 100, 0, [(0, "#9a6ad0", 0.35), (0.5, "#000000", 0), (1, "#000000", 0.3)])))
    bel = catmull([(-50, -140), (-60, -300), (0, -360), (60, -300), (50, -140)])
    fill(c, bel, belly)
    for k in range(6):
        y = -160 - k * 34
        c.drawLine(-45 + k * 2, y, 45 - k * 2, y, P("#8a2e44", 0.6, stroke=4))
    c.restore()
    c.restore()
    # arms with claws
    for side in (-1, 1):
        sx = side * 85
        ex = sx + side * 40 + math.sin(t * 1.1 + side) * 6
        hx = ex - side * 20 + (p["roar"] * side * 60)
        hy = -250 - p["roar"] * 80
        c.drawLine(sx, -340, ex, -280, P(out, stroke=40)); c.drawLine(sx, -340, ex, -280, P(skin, stroke=34))
        c.drawLine(ex, -280, hx, hy, P(out, stroke=34)); c.drawLine(ex, -280, hx, hy, P(skin, stroke=28))
        for k in range(3):
            fill(c, poly([(hx - 12 + k * 12, hy + 8), (hx - 8 + k * 12, hy + 28), (hx - 2 + k * 12, hy + 6)]),
                 "#e8dccb")
    # neck + head
    nx, ny = 10, -420
    hx, hy = 40 + math.sin(t * 0.9) * 8, -530 + math.sin(t * 1.2) * 6 - p["roar"] * 20
    c.drawLine(nx, ny + 20, hx - 30, hy + 30, P(out, stroke=70)); c.drawLine(nx, ny + 20, hx - 30, hy + 30,
                                                                            P(skin, stroke=62))
    c.save(); c.translate(hx, hy); c.rotate(math.degrees(p["head_tilt"]) - p["roar"] * 12); c.scale(1.35, 1.35)
    # horns
    for k, side in enumerate((-1, 1)):
        hb = -40 + k * 40
        horn = skia.Path(); horn.moveTo(hb - 22, -56); horn.quadTo(hb - 50, -110, hb - 20, -150)
        horn.quadTo(hb - 20, -100, hb + 14, -62); horn.close()
        fill(c, horn, "#e3d2a8" if k else "#c9b78e")
        c.drawPath(horn, P("#6b5a3a", stroke=3))
    # spikes along the back of the head
    for k in range(3):
        fill(c, poly([(-60 + k * 6, -40 + k * 22), (-92 + k * 4, -30 + k * 24), (-58 + k * 6, -22 + k * 22)]), belly)
    # head shape with long snout
    jaw = p["open"] * 34 + p["roar"] * 40
    head = catmull([(-70, -30), (-50, -70), (10, -78), (80, -50), (140, -30), (150, 0), (120, 14), (40, 20),
                    (-50, 30)])
    c.drawPath(head, P(out, stroke=6)); c.drawPath(head, P(skin))
    # lower jaw (hinged)
    c.save(); c.translate(-30, 14); c.rotate(math.degrees(jaw / 220))
    lowj = catmull([(-20, 0), (60, 4), (160, 10), (150, 34), (60, 40), (-10, 30)])
    if jaw > 2:
        fill(c, catmull([(-10, -6), (150, -4), (150, 20), (0, 24)]), "#3a0f1e")
    c.drawPath(lowj, P(out, stroke=6)); c.drawPath(lowj, P(skin))
    if jaw > 2:
        for k in range(5):
            fill(c, poly([(30 + k * 24, 2), (38 + k * 24, -12), (46 + k * 24, 2)]), "#fff8ec")
    c.restore()
    if jaw > 2:
        for k in range(5):
            fill(c, poly([(10 + k * 24, 14), (18 + k * 24, 28), (26 + k * 24, 14)]), "#fff8ec")
    # nostrils + smoke
    ellipse(c, 132, -16, 7, 4, "#140816")
    for k in range(4):
        u = ((t * 0.5 + k * 0.25) % 1.0)
        circle(c, 140 + u * 60, -30 - u * 90 + math.sin(u * 9 + k) * 10, 8 + u * 22, "#9a93a8",
               (1 - u) * 0.35 * (0.4 + p["smoke"]))
    # brow ridge + eye
    ey = -36
    _eye(c, 30, ey, 22, 18, "#ffcc33", p["eye_x"], p["eye_y"], p["blink"], lidc=skin, slit=True,
         sclera="#fff2b8", lid=0.35 + p["lid"], outline="#1c0f2e", pupil=p["pupil"])
    glow(c, 30, ey, 46, "#ffcc33", 0.18)
    brow = skia.Path()
    brow.moveTo(-5, ey - 22 + p["brow_ang"] * 10); brow.quadTo(30, ey - 44 - p["brow"] * 10, 70, ey - 24)
    c.drawPath(brow, P(out, stroke=13))
    # smirk line
    if jaw <= 2:
        sm = skia.Path(); sm.moveTo(40, 14); sm.quadTo(90, 20 - p["smile"] * 10, 130, 6)
        c.drawPath(sm, P(out, stroke=4))
    c.restore()
    c.restore()
    if a < 0.99:
        c.restore()


# =================================================================== raptors (comedic henchmen)
RAPTORS = {"doubt": ("#8ccf3f", "#4f7d1d", "#f2f0a0"), "fear": ("#9b6cff", "#5a35a8", "#e7dcff"),
           "pride": ("#ff9a2e", "#b85d0e", "#ffe1b0")}


def draw_raptor(c, who, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    a = p["alpha"]
    if a <= 0.01:
        return
    if a < 0.99:
        c.saveLayerAlpha(None, int(255 * a))
    _begin(c, p)
    base, dark, bel = RAPTORS[who]
    out = hexs(shade(dark, -0.4))
    trem = math.sin(t * 50) * 2.5 * (p["tremble"] + (0.5 if who == "fear" else 0))
    c.translate(trem, 0)
    ph, mv = p["walk"], p["moving"]
    # tail
    tw = math.sin(t * 3 + len(who)) * 10
    tp = skia.Path(); tp.moveTo(-20, -90); tp.quadTo(-80, -80 + tw, -130, -110 + tw)
    c.drawPath(tp, P(out, stroke=30)); c.drawPath(tp, P(base, stroke=24))
    # legs
    for i, lx in enumerate((-10, 22)):
        swing = math.sin(ph + i * math.pi) * 16 * mv
        knee = (lx - 18 + swing * 0.5, -48)
        foot = (lx + swing, -6)
        pth = skia.Path(); pth.moveTo(lx, -84); pth.lineTo(*knee); pth.lineTo(*foot)
        c.drawPath(pth, P(out, stroke=22)); c.drawPath(pth, P(dark if i == 0 else base, stroke=16))
        ellipse(c, foot[0] + 10, foot[1], 18, 7, dark)
    # body
    puff = 1.15 if who == "pride" else 1.0
    body = catmull([(-30, -82), (-16, -120), (24 * puff, -132), (44 * puff, -100), (30, -72), (-10, -66)])
    c.drawPath(body, P(out, stroke=4)); c.drawPath(body, P(base))
    ellipse(c, 18, -96, 18 * puff, 26, bel)
    # little arms
    for side in (0, 1):
        ax = 32 + side * 8
        c.drawLine(ax, -112, ax + 16, -96 + side * 4 + math.sin(t * 6 + side) * 3, P(out, stroke=10))
        c.drawLine(ax, -112, ax + 16, -96 + side * 4 + math.sin(t * 6 + side) * 3, P(base, stroke=7))
    # head
    hx, hy = 40, -150
    c.save(); c.translate(hx, hy); c.rotate(math.degrees(p["head_tilt"]))
    head = catmull([(-30, -6), (-20, -34), (20, -40), (60, -26), (78, -6), (70, 12), (20, 20), (-22, 16)])
    c.drawPath(head, P(out, stroke=4)); c.drawPath(head, P(base))
    if who == "pride":  # crest
        for k in range(4):
            fill(c, poly([(-14 + k * 12, -34), (-8 + k * 12, -58 - (k % 2) * 8), (-2 + k * 12, -36)]), "#ffd23f")
    if who == "fear":
        for k in range(3):
            c.drawLine(-10 + k * 10, -36, -14 + k * 12, -48, P(dark, stroke=3))
    # eyes
    wide = 1.35 if who == "fear" else 1.0
    lid = 0.45 if who == "doubt" else (0.3 if who == "pride" else 0.0)
    _eye(c, 6, -14, 11 * wide, 12 * wide, "#e8b40a", p["eye_x"], p["eye_y"], p["blink"], lidc=base, lid=lid,
         outline=out, slit=True)
    _eye(c, 28, -16, 10 * wide, 12 * wide, "#e8b40a", p["eye_x"], p["eye_y"], p["blink"], lidc=base,
         lid=(0.0 if who == "doubt" else lid), outline=out, slit=True)
    # brows
    for bx, k in ((6, -1), (28, 1)):
        ang = (0.5 * k if who == "doubt" else (-0.3 if who == "fear" else 0.25))
        c.drawLine(bx - 10, -30 - ang * 6, bx + 10, -30 + ang * 6, P(out, stroke=4))
    _mouth(c, 50, 4, 34, p["open"], 0.5 if who != "fear" else -0.4, teeth=True, line=out, fangs=True)
    ellipse(c, 70, -10, 3, 2, out)
    c.restore()
    c.restore()
    if a < 0.99:
        c.restore()


# =================================================================== Echo the macaw (quiz host)


def draw_echo(c, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    _begin(c, p)
    red, out = "#e0262f", "#7a0f16"
    flap = p["wing"]
    bob = math.sin(t * 3) * 3
    # tail feathers
    for k, colr in enumerate(("#2a6fdb", "#e0262f", "#2a6fdb")):
        fill(c, catmull([(-6 + k * 6, -40), (-30 + k * 8, 30), (-18 + k * 8, 34), (6 + k * 6, -36)]), colr)
    # feet on a perch
    for fx in (-8, 12):
        c.drawLine(fx, -24, fx, -6, P("#4a4a4a", stroke=6))
    body = catmull([(-24, -40), (-26, -90), (0, -116), (26, -96), (26, -40), (0, -24)])
    c.drawPath(body, P(out, stroke=4)); c.drawPath(body, P(red))
    # wings (flap)
    for side in (-1, 1):
        c.save(); c.translate(side * 20, -92 + bob); c.rotate(math.degrees(side * (0.15 + flap * 1.2)))
        wing = catmull([(0, 0), (side * 18, 10), (side * 22, 50), (side * 8, 64), (-side * 2, 20)])
        fill(c, wing, "#f2c230")
        fill(c, catmull([(side * 4, 30), (side * 20, 40), (side * 14, 64), (0, 50)]), "#2a6fdb")
        c.restore()
    # bow tie
    fill(c, poly([(0, -92), (-16, -102), (-16, -82)]), "#1d1d2b")
    fill(c, poly([(0, -92), (16, -102), (16, -82)]), "#1d1d2b")
    circle(c, 0, -92, 4, "#f2c230")
    # head
    c.save(); c.translate(4, -132 + bob); c.rotate(math.degrees(p["head_tilt"]))
    head = catmull([(-26, 0), (-22, -26), (4, -34), (26, -20), (28, 6), (8, 22), (-18, 18)])
    c.drawPath(head, P(out, stroke=4)); c.drawPath(head, P(red))
    ellipse(c, 10, -4, 16, 14, "#fbf4ee")
    _eye(c, 10, -6, 7, 8, "#f2c230", p["eye_x"], p["eye_y"], p["blink"], lidc="#fbf4ee", outline="#3a2a20")
    # beak (upper hooked, lower opens)
    o = p["open"]
    fill(c, catmull([(20, -12), (44, -8), (44, 14), (34, 6), (22, 4)]), "#e8e1d6")
    c.save(); c.translate(24, 6); c.rotate(math.degrees(o * 0.5))
    fill(c, catmull([(-2, 0), (18, 2), (12, 12), (0, 10)]), "#2b2b2b")
    c.restore()
    c.restore()
    c.restore()


# =================================================================== Eb the elephant


def draw_eb(c, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    _begin(c, p)
    g, gD, out = "#8d9bb0", "#6e7c92", "#3c4658"
    br = p["breathe"]
    # legs
    for lx, colr in ((-110, gD), (60, gD), (-70, g), (100, g)):
        rrect(c, lx - 30, -150, 60, 150, 26, out)
        rrect(c, lx - 27, -150, 54, 147, 24, colr)
        for k in range(3):
            ellipse(c, lx - 14 + k * 14, -6, 7, 5, "#efe9df")
    # tail
    c.drawLine(-150, -230, -185, -170 + math.sin(t * 2) * 10, P(out, stroke=8))
    # body
    body = catmull([(-160, -190), (-140, -300), (0, -330), (120, -300), (150, -200), (100, -130), (-120, -130)])
    c.save(); c.scale(1 + br * 0.01, 1 + br * 0.015)
    c.drawPath(body, P(out, stroke=5)); c.drawPath(body, P(g))
    c.save(); c.clipPath(body, skia.ClipOp.kIntersect, True)
    c.drawPaint(P(shader=linear(0, -330, 0, -130, [(0, "#ffffff", 0.2), (1, "#000000", 0.15)])))
    c.restore(); c.restore()
    # head
    hx, hy = 150, -290
    c.save(); c.translate(hx, hy); c.rotate(math.degrees(p["head_tilt"]))
    # ears (flap)
    fl = math.sin(t * 1.4) * 0.12 + p["ear"] * 0.4
    for side, colr in ((-1, gD), (1, g)):
        c.save(); c.translate(side * 50, -10); c.rotate(math.degrees(side * fl))
        ear = catmull([(0, -60), (side * 90, -80), (side * 120, 0), (side * 80, 80), (0, 50)])
        c.drawPath(ear, P(out, stroke=5)); c.drawPath(ear, P(colr))
        fill(c, catmull([(side * 10, -40), (side * 75, -55), (side * 95, 0), (side * 65, 55), (side * 10, 30)]),
             "#e9b7c0", 0.55)
        c.restore()
    head = catmull([(-60, -10), (-50, -70), (0, -90), (55, -70), (65, -10), (40, 40), (-40, 40)])
    c.drawPath(head, P(out, stroke=5)); c.drawPath(head, P(g))
    # reading glasses pushed up on his head (running gag)
    for sx in (-22, 22):
        c.drawCircle(sx, -72, 15, P("#d4b24c", stroke=4))
    c.drawLine(-7, -72, 7, -72, P("#d4b24c", stroke=3))
    # eyes
    _eye(c, -24, -22, 11, 13, "#4a3020", p["eye_x"], p["eye_y"], p["blink"], lidc=g, happy=p["happy_eyes"],
         outline=out)
    _eye(c, 24, -22, 11, 13, "#4a3020", p["eye_x"], p["eye_y"], p["blink"], lidc=g, happy=p["happy_eyes"],
         outline=out)
    # trunk
    curl = p["trunk"] + math.sin(t * 1.2) * 0.15
    pts = [(0, 10), (2, 60), (10 + curl * 30, 110), (30 + curl * 60, 130 - curl * 40), (50 + curl * 40,
                                                                                         110 - curl * 80)]
    tp = skia.Path(); tp.moveTo(*pts[0]); tp.cubicTo(*pts[1], *pts[2], *pts[3])
    c.drawPath(tp, P(out, stroke=40)); c.drawPath(tp, P(g, stroke=34))
    for k in range(5):
        u = 0.15 + k * 0.15
        x = lerp(pts[1][0], pts[2][0], u); y = lerp(pts[1][1], pts[2][1], u)
        c.drawLine(x - 12, y, x + 12, y, P(gD, 0.6, stroke=2.5))
    _mouth(c, -26, 32, 28, p["open"], p["smile"], teeth=False, line=out)
    c.restore()
    c.restore()


# =================================================================== Kami the chameleon


def draw_kami(c, pose, t=0.0):
    p = dict(CRIT_NEUTRAL); p.update(pose)
    _begin(c, p)
    from .kit import hsv
    if p["rainbow"] > 0:
        base = hexs(hsv((t * 0.3) % 1.0, 0.65, 0.92))
        base2 = hexs(hsv((t * 0.3 + 0.33) % 1.0, 0.65, 0.92))
    else:
        base = hexs(hsv(0.36 + p["hue"], 0.62, 0.82))
        base2 = hexs(hsv(0.12 + p["hue"], 0.7, 0.95))
    out = hexs(shade(base, -0.5))
    # curled tail
    tp = skia.Path(); tp.moveTo(-30, -26)
    tp.cubicTo(-70, -20, -78, 10, -54, 12)
    tp.cubicTo(-40, 12, -40, -4, -52, -2)
    c.drawPath(tp, P(out, stroke=12)); c.drawPath(tp, P(base, stroke=8))
    for lx in (-18, 14):
        c.drawLine(lx, -24, lx - 4, -2, P(out, stroke=8)); c.drawLine(lx, -24, lx - 4, -2, P(base, stroke=5))
    body = catmull([(-34, -26), (-14, -50), (20, -52), (40, -34), (30, -18), (-20, -16)])
    c.drawPath(body, P(out, stroke=3)); c.drawPath(body, P(base))
    for k in range(5):
        circle(c, -20 + k * 11, -34, 4, base2, 0.8)
    # head with crest
    fill(c, catmull([(30, -52), (44, -72), (60, -50)]), base)
    head = catmull([(28, -46), (46, -60), (70, -46), (72, -30), (50, -22), (32, -30)])
    c.drawPath(head, P(out, stroke=3)); c.drawPath(head, P(base))
    # turret eye
    circle(c, 52, -44, 9, base)
    _eye(c, 54, -44, 6, 6, "#2a2a10", p["eye_x"], p["eye_y"], p["blink"], lidc=base, outline=out)
    _mouth(c, 62, -30, 14, p["open"], p["smile"], teeth=False, line=out)
    if p["tongue"] > 0.05:
        c.drawLine(70, -30, 70 + 120 * p["tongue"], -34, P("#ff6f8a", stroke=4))
        circle(c, 70 + 120 * p["tongue"], -34, 6, "#ff6f8a")
    c.restore()


DRAW = {"truth": draw_truth, "selah": draw_selah, "drakon": draw_drakon, "echo": draw_echo, "eb": draw_eb,
        "kami": draw_kami}


def draw(c, who, pose, t=0.0):
    if who in RAPTORS:
        draw_raptor(c, who, pose, t)
    else:
        DRAW[who](c, pose, t)
