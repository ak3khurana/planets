"""The family's character rig (v2).

Each human is a 2-D puppet with a pseudo-3-D head: facial features sit on an
ellipsoid, so turning the head moves eyes, nose, mouth, ears and hair the way a
real head turns. Bodies have shoulders, elbows, wrists, hips and knees driven by
angles, plus breathing, lean and squash-and-stretch. Everything is drawn with
soft shading and coloured outlines.

Model space: feet at (0, 0), y down (negative = up). Dad is about 400 units tall.
A pose is a plain dict; missing keys fall back to NEUTRAL."""
import math

import skia

from .kit import (P, catmull, circle, clamp, ellipse, fill, glow, hexs, lerp, linear, mixc, oval_path, poly,
                  radial, rrect, shade, text)

SPEC = {
    "dad": dict(hr=52, neck=13, torso=134, leg=170, shw=126, hipw=86, ua=76, fa=70, aw=31, lw=35, hand=17,
                skin="#9a6747", hair="#1d1410", iris="#4b2e1c", lips="#6e3b2e", top="#3f6fb5", top2="#eef3f9",
                bottom="#363f52", shoes="#5b3a25", style="dad", sleeve="long", jaw=0.12),
    "mom": dict(hr=50, neck=12, torso=118, leg=162, shw=106, hipw=90, ua=68, fa=63, aw=25, lw=27, hand=14,
                skin="#b47c58", hair="#24160f", iris="#3d2618", lips="#a2475a", top="#f2c94c", top2="#8e72c8",
                bottom="#2a8c88", shoes="#7a3f2e", style="mom", lashes=True, skirt=True, sleeve="long", jaw=0.05),
    "eternity": dict(hr=49, neck=10, torso=100, leg=130, shw=98, hipw=72, ua=58, fa=54, aw=24, lw=27, hand=13,
                     skin="#986345", hair="#17100c", iris="#3a2618", lips="#74402f", top="#2f8a5f", top2="#f4a259",
                     bottom="#34495e", shoes="#f2f2f2", style="eternity", sleeve="long", jaw=0.06),
    "blessing": dict(hr=48, neck=7, torso=80, leg=100, shw=82, hipw=64, ua=47, fa=44, aw=20, lw=23, hand=11.5,
                     skin="#a56f4b", hair="#1a110c", iris="#3a2618", lips="#7c4232", top="#e0a526",
                     top2="#ffffff", bottom="#5b4b8a", shoes="#d43d2f", style="blessing", sleeve="long",
                     glasses=True, jaw=0.0),
    "grace": dict(hr=47, neck=4, torso=58, leg=70, shw=64, hipw=58, ua=34, fa=32, aw=17, lw=17, hand=10,
                  skin="#b27a55", hair="#1a110c", iris="#3a2618", lips="#b14d5e", top="#ff7eb6", top2="#ffd166",
                  bottom="#ffffff", shoes="#ff4f8b", style="grace", lashes=True, dress=True, sleeve="short",
                  jaw=-0.04),
}

NEUTRAL = dict(
    x=0.0, y=0.0, lean=0.0, squash=1.0, breathe=0.0, turn=0.0, scale=1.0,
    head_turn=0.0, head_tilt=0.0, nod=0.0, eye_x=0.0, eye_y=0.0, blink=0.0, lid=0.0, lower_lid=0.0,
    brow_l=0.0, brow_r=0.0, brow_ang=0.0, open=0.0, wide=0.0, round=0.0, smile=0.25, teeth=1.0,
    happy_eyes=0.0, blush=0.25, tears=0.0, pupil=1.0,
    armL=(0.14, 0.06), armR=(0.14, 0.06), handL="mitten", handR="mitten", legL=(0.03, 0.03), legR=(0.03, 0.03),
    holdL=None, holdR=None, light=0.0, glowc="#ffd88a",
)


def height(who):
    s = SPEC[who]
    return s["leg"] + s["torso"] + s["neck"] + 2 * s["hr"] * 1.0


def head_center(who, pose=None):
    """Approximate head centre in model space (for camera framing)."""
    s = SPEC[who]
    return 0.0, -(s["leg"] + s["torso"] + s["neck"] + s["hr"] * 0.95)


# =================================================================== head


def _proj(r, ry, th, be, yaw, pitch):
    """Project a point on the head ellipsoid (longitude th, latitude be) -> (x, y, z)."""
    b = be + pitch
    x = r * math.sin(th + yaw) * math.cos(b)
    y = ry * math.sin(b)
    z = math.cos(th + yaw) * math.cos(b)
    return x, y, z


def _head_path(r, yaw, jaw):
    sy = math.sin(yaw)
    cx = 0.10 * r * sy  # chin drifts toward the turn
    pts = [(0.0 - 0.04 * r * sy, -1.02 * r), (0.72 * r, -0.80 * r), (1.0 * r, -0.12 * r),
           ((0.94 + jaw * 0.5) * r, 0.40 * r), ((0.66 + jaw) * r + cx * 0.4, 0.86 * r), (cx, (1.04 + jaw * 0.2) * r),
           ((-0.66 - jaw) * r + cx * 0.4, 0.86 * r), ((-0.94 - jaw * 0.5) * r, 0.40 * r), (-1.0 * r, -0.12 * r),
           (-0.72 * r, -0.80 * r)]
    return catmull(pts)


def _eye(c, s, p, x, y, w, h, yaw, side, r):
    """One eye at (x, y) with half-width w and half-height h."""
    skin = s["skin"]
    blink = clamp(max(p["blink"], p["lid"] * 0.55))
    happy = p["happy_eyes"]
    if blink > 0.93 or happy > 0.6:
        # closed eye: a curved lash line (happy = upward arc)
        pth = skia.Path()
        pth.moveTo(x - w, y + 0.1 * h)
        k = -0.7 if happy > 0.6 else 0.45
        pth.quadTo(x, y + k * h, x + w, y + 0.1 * h)
        c.drawPath(pth, P("#24160f", stroke=0.075 * r))
        if s.get("lashes"):
            ox = x + side * w
            c.drawLine(ox, y + 0.1 * h, ox + side * 0.09 * r, y - 0.02 * h, P("#24160f", stroke=0.05 * r))
        return
    oval = oval_path(x, y, w, h)
    # sclera with a soft top shadow
    c.drawPath(oval, P("#fdfcf8"))
    c.save()
    c.clipPath(oval, skia.ClipOp.kIntersect, True)
    c.drawPath(oval, P(shader=linear(x, y - h, x, y + h, [(0, "#c9c2c8", 0.9), (0.35, "#fdfcf8", 0.0),
                                                            (1, "#fdfcf8", 0.0)])))
    gx = clamp(p["eye_x"], -1, 1) * w * 0.42 + math.sin(yaw) * w * 0.15
    gy = clamp(p["eye_y"], -1, 1) * h * 0.35
    ir = min(w, h) * 0.78
    ix, iy = x + gx, y + gy + h * 0.05
    c.drawCircle(ix, iy, ir, P(shader=radial(ix, iy - ir * 0.3, ir * 1.3, [(0, hexs(shade(s["iris"], 0.35)), 1),
                                                                           (0.6, s["iris"], 1),
                                                                           (1, hexs(shade(s["iris"], -0.4)), 1)])))
    c.drawCircle(ix, iy, ir * 0.52 * p["pupil"], P("#0b0705"))
    # catch-lights (fixed key light, upper left)
    c.drawCircle(ix - ir * 0.36, iy - ir * 0.38, ir * 0.30, P("#ffffff"))
    c.drawCircle(ix + ir * 0.34, iy + ir * 0.32, ir * 0.13, P("#ffffff", 0.85))
    # upper lid (skin) + lower lid
    lid_y = y - h + 2 * h * blink
    lid = skia.Path()
    lid.moveTo(x - w * 1.3, y - h * 1.4)
    lid.lineTo(x + w * 1.3, y - h * 1.4)
    lid.lineTo(x + w * 1.3, lid_y)
    lid.quadTo(x, lid_y + h * 0.35 * (1 - blink), x - w * 1.3, lid_y)
    lid.close()
    c.drawPath(lid, P(hexs(shade(skin, -0.04))))
    if p["lower_lid"] > 0.01:
        ly = y + h - 2 * h * p["lower_lid"] * 0.6
        ll = skia.Path()
        ll.moveTo(x - w * 1.3, y + h * 1.4)
        ll.lineTo(x + w * 1.3, y + h * 1.4)
        ll.lineTo(x + w * 1.3, ly)
        ll.quadTo(x, ly - h * 0.25, x - w * 1.3, ly)
        ll.close()
        c.drawPath(ll, P(hexs(shade(skin, -0.02))))
    c.restore()
    # lash line
    ln = skia.Path()
    ly0 = y - h + 2 * h * blink
    ln.moveTo(x - w * 1.02, ly0 + h * 0.28)
    ln.quadTo(x, ly0 - h * 0.18 + h * 0.4 * blink, x + w * 1.04, ly0 + h * 0.22)
    c.drawPath(ln, P("#21140e", stroke=(0.075 if s.get("lashes") else 0.055) * r))
    if s.get("lashes"):
        ox, oy = x + side * w * 0.98, ly0 + h * 0.2
        for k in range(2):
            c.drawLine(ox - side * k * w * 0.28, oy - k * h * 0.12,
                       ox + side * (0.10 - 0.02 * k) * r, oy - (0.09 + 0.03 * k) * r, P("#21140e", stroke=0.045 * r))
    # soft outline
    c.drawPath(oval, P("#5a3b2c", 0.25, stroke=0.02 * r))
    if p["tears"] > 0.01:
        ty = y + h * 1.1
        c.drawOval(skia.Rect.MakeXYWH(x - w * 0.15, ty, w * 0.3, h * 0.55 * p["tears"]), P("#9fd6ff", 0.85))


def _brow(c, s, x, y, w, raise_, ang, side, r):
    hair = s["hair"]
    yi = y - raise_ * 0.16 * r - ang * 0.22 * r     # inner end (near nose): up when sad (+), down when angry (-)
    yo = y - raise_ * 0.13 * r + ang * 0.07 * r     # outer end
    xi, xo = x - side * w * 0.95, x + side * w * 1.05
    pth = skia.Path()
    pth.moveTo(xi, yi)
    pth.quadTo(x, min(yi, yo) - 0.07 * r, xo, yo + 0.02 * r)
    c.drawPath(pth, P(hexs(shade(hair, 0.06)), stroke=0.085 * r * (1.15 if s["style"] in ("dad", "eternity") else 1)))


def _mouth(c, s, p, x, y, r, yaw):
    o = clamp(p["open"])
    wide, rnd, sm = p["wide"], p["round"], p["smile"]
    base = 0.40 * r * (1 + 0.32 * wide - 0.42 * rnd + 0.10 * max(0, sm)) * (0.75 + 0.25 * math.cos(yaw))
    lip = s["lips"]
    dark = "#4d1520"
    if o < 0.05:
        pth = skia.Path()
        ky = y - sm * 0.07 * r
        pth.moveTo(x - base / 2, ky)
        pth.quadTo(x, y + sm * 0.16 * r, x + base / 2, ky)
        c.drawPath(pth, P(hexs(shade(lip, -0.2)), stroke=0.058 * r))
        if sm > 0.5:  # dimples
            for sx in (-1, 1):
                c.drawCircle(x + sx * base * 0.55, ky - 0.01 * r, 0.018 * r, P(hexs(shade(s["skin"], -0.25)), 0.8))
        return
    hgt = o * 0.46 * r * (1 + 0.25 * rnd - 0.15 * wide)
    w2 = base / 2
    ky = y - sm * 0.06 * r
    top = y - 0.04 * r - hgt * 0.15
    bot = y + hgt * (0.85 + 0.15 * max(0, sm))
    m = skia.Path()
    m.moveTo(x - w2, ky)
    m.cubicTo(x - w2 * 0.6, top - sm * 0.02 * r, x + w2 * 0.6, top - sm * 0.02 * r, x + w2, ky)
    m.cubicTo(x + w2 * (0.9 - 0.3 * rnd), bot, x - w2 * (0.9 - 0.3 * rnd), bot, x - w2, ky)
    m.close()
    c.drawPath(m, P(dark))
    c.save()
    c.clipPath(m, skia.ClipOp.kIntersect, True)
    if p["teeth"] > 0:
        c.drawRect(skia.Rect.MakeLTRB(x - w2, top - 0.2 * r, x + w2, top + 0.075 * r + o * 0.02 * r), P("#ffffff"))
    c.drawOval(skia.Rect.MakeLTRB(x - w2 * 0.62, bot - hgt * 0.42, x + w2 * 0.62, bot + hgt * 0.35), P("#e46b7c"))
    c.restore()
    c.drawPath(m, P(hexs(shade(lip, -0.15)), stroke=0.04 * r))


def draw_head(c, who, p, t=0.0):
    s = SPEC[who]
    r = s["hr"]
    ry = r * 1.02
    skin = s["skin"]
    st = s["style"]
    hair = s["hair"]
    yaw = clamp(p["head_turn"], -1, 1) * 0.72
    pitch = clamp(p["nod"], -1, 1) * 0.28
    sy = math.sin(yaw)
    outline = hexs(shade(skin, -0.38))
    # ---------- ears (far ear behind the head)
    ears = []
    for side in (-1, 1):
        ex, ey, ez = _proj(r * 0.99, ry, side * math.pi / 2, 0.06, yaw, pitch * 0.5)
        ears.append((ez, ex, ey, side))

    def draw_ear(ex, ey, side, front):
        w = 0.20 * r * (0.65 if front else 1.0)
        ellipse(c, ex, ey, w, 0.25 * r, skin)
        ellipse(c, ex, ey, w, 0.25 * r, outline, 0.5, stroke=0.03 * r)
        ellipse(c, ex + side * 0.02 * r, ey, w * 0.5, 0.14 * r, hexs(shade(skin, -0.22)))
        if st == "mom":
            c.drawCircle(ex, ey + 0.27 * r, 0.06 * r, P("#f2c94c"))

    for ez, ex, ey, side in ears:
        if ez <= 0.18:
            draw_ear(ex, ey, side, False)
    # ---------- neck shadow is drawn by body; head shape
    head = _head_path(r, yaw, s.get("jaw", 0.0))
    c.drawPath(head, P(outline, stroke=0.06 * r))
    c.drawPath(head, P(skin))
    c.save()
    c.clipPath(head, skia.ClipOp.kIntersect, True)
    # form shading: lit from upper-left, core shadow on the far right / jaw
    c.drawPaint(P(shader=radial(-0.35 * r + 0.25 * r * sy, -0.45 * r, 1.7 * r,
                                [(0, hexs(shade(skin, 0.16)), 0.85), (0.45, skin, 0.0),
                                 (0.85, hexs(shade(skin, -0.18)), 0.7), (1, hexs(shade(skin, -0.3)), 0.9)])))
    ellipse(c, 0.0 + 0.1 * r * sy, 1.15 * r, 0.9 * r, 0.32 * r, hexs(shade(skin, -0.2)), 0.35)
    # blush
    for side in (-1, 1):
        bx, by, bz = _proj(r * 0.95, ry, side * 0.78, 0.38, yaw, pitch)
        if bz > 0:
            c.drawOval(skia.Rect.MakeXYWH(bx - 0.2 * r * bz, by - 0.1 * r, 0.4 * r * bz, 0.2 * r),
                       P("#ff6f7d", 0.22 * p["blush"] + 0.08, blur=0.07 * r))
    c.restore()
    # beard
    if st == "dad":
        bd = skia.Path()
        L = _proj(r, ry, -1.35, 0.15, yaw, pitch)
        R = _proj(r, ry, 1.35, 0.15, yaw, pitch)
        ch = _proj(r * 1.04, ry * 1.04, 0.0, 1.0, yaw, pitch)
        mo = _proj(r, ry, 0.0, 0.58, yaw, pitch)
        bd.moveTo(L[0], L[1])
        bd.cubicTo(L[0] + 0.02 * r, 0.85 * r, ch[0] - 0.55 * r, 1.18 * r, ch[0], 1.20 * r)
        bd.cubicTo(ch[0] + 0.55 * r, 1.18 * r, R[0] - 0.02 * r, 0.85 * r, R[0], R[1])
        bd.cubicTo(R[0] - 0.15 * r, 0.55 * r, mo[0] + 0.35 * r, 0.62 * r, mo[0], mo[1] + 0.20 * r)
        bd.cubicTo(mo[0] - 0.35 * r, 0.62 * r, L[0] + 0.15 * r, 0.55 * r, L[0], L[1])
        bd.close()
        fill(c, bd, hair)
        fill(c, bd, hair, shader=linear(0, 0.4 * r, 0, 1.2 * r, [(0, "#3a2a20", 0.0), (1, "#000000", 0.25)]))
    # ---------- eyes
    kid = st in ("grace", "blessing")
    ew, eh = (0.205, 0.255) if kid else (0.19, 0.225)
    if st == "eternity":
        ew, eh = 0.195, 0.235
    for side in (-1, 1):
        ex, ey, ez = _proj(r * 0.96, ry, side * 0.43, 0.05, yaw, pitch)
        if ez > 0.05:
            fx = clamp(ez * 1.15, 0.35, 1.0)
            _eye(c, s, p, ex, ey, ew * r * fx, eh * r, yaw, side, r)
    # brows
    for side in (-1, 1):
        bx, by, bz = _proj(r * 0.98, ry, side * 0.45, -0.30, yaw, pitch)
        if bz > 0.05:
            rz = p["brow_l"] if side < 0 else p["brow_r"]
            _brow(c, s, bx, by, 0.17 * r * clamp(bz * 1.1, 0.4, 1), rz, p["brow_ang"], side, r)
    # nose
    nx, ny, nz = _proj(r * 1.0, ry, 0.0, 0.30, yaw, pitch)
    nx += 0.12 * r * sy
    ns = skia.Path()
    ns.moveTo(nx - 0.11 * r, ny + 0.03 * r)
    ns.quadTo(nx, ny + 0.12 * r, nx + 0.11 * r, ny + 0.03 * r)
    c.drawPath(ns, P(hexs(shade(skin, -0.32)), 0.9, stroke=0.045 * r))
    c.drawCircle(nx - 0.03 * r, ny - 0.04 * r, 0.035 * r, P(hexs(shade(skin, 0.25)), 0.8))
    if abs(sy) > 0.2:  # bridge on the far side
        sd = 1 if sy > 0 else -1
        br = skia.Path()
        br.moveTo(nx - sd * 0.02 * r, ny - 0.25 * r)
        br.quadTo(nx + sd * 0.08 * r, ny - 0.05 * r, nx + sd * 0.1 * r, ny + 0.02 * r)
        c.drawPath(br, P(hexs(shade(skin, -0.25)), abs(sy), stroke=0.03 * r))
    # mouth
    mx, my, mz = _proj(r * 0.98, ry, 0.0, 0.58, yaw, pitch)
    _mouth(c, s, p, mx + 0.04 * r * sy, my, r, yaw)
    if st == "dad":  # mustache
        ms = skia.Path()
        mx2 = mx + 0.04 * r * sy
        ms.moveTo(mx2 - 0.30 * r, my - 0.02 * r)
        ms.cubicTo(mx2 - 0.2 * r, my - 0.2 * r, mx2 + 0.2 * r, my - 0.2 * r, mx2 + 0.30 * r, my - 0.02 * r)
        ms.cubicTo(mx2 + 0.15 * r, my - 0.09 * r, mx2 - 0.15 * r, my - 0.09 * r, mx2 - 0.30 * r, my - 0.02 * r)
        fill(c, ms, hair)
    # near ear on top (3/4 view)
    for ez, ex, ey, side in ears:
        if ez > 0.18:
            draw_ear(ex, ey, side, True)
    # ---------- front hair
    hs = -0.13 * r * sy  # hair mass lags opposite the turn a little
    if st == "dad":
        hp = catmull([(-1.03 * r, -0.05 * r), (-1.06 * r, -0.62 * r), (-0.62 * r, -1.18 * r), (0.05 * r, -1.27 * r),
                      (0.68 * r, -1.14 * r), (1.06 * r, -0.62 * r), (1.03 * r, -0.05 * r), (0.9 * r, -0.42 * r),
                      (0.5 * r + 0.15 * r * sy, -0.62 * r), (0.0 + 0.2 * r * sy, -0.70 * r),
                      (-0.5 * r + 0.15 * r * sy, -0.62 * r), (-0.9 * r, -0.42 * r)])
        c.save(); c.translate(hs * 0.3, 0)
        fill(c, hp, hair)
        fill(c, hp, hair, shader=linear(0, -1.25 * r, 0, -0.4 * r, [(0, "#4a3a30", 0.55), (1, hair, 0)]))
        c.restore()
    elif st == "mom":
        hp = catmull([(-1.12 * r, 0.75 * r), (-1.16 * r, -0.4 * r), (-0.7 * r, -1.25 * r), (0.15 * r, -1.36 * r),
                      (0.95 * r, -1.05 * r), (1.18 * r, -0.3 * r), (1.12 * r, 0.75 * r), (0.95 * r, 0.0 * r),
                      (0.72 * r + 0.1 * r * sy, -0.55 * r), (0.25 * r + 0.2 * r * sy, -0.78 * r),
                      (-0.35 * r + 0.2 * r * sy, -0.62 * r), (-0.85 * r, -0.25 * r), (-0.98 * r, 0.2 * r)])
        c.save(); c.translate(hs * 0.4, 0)
        fill(c, hp, hair)
        fill(c, hp, hair, shader=linear(-r, -1.3 * r, r, 0.2 * r, [(0, "#5a3d2c", 0.7), (0.6, hair, 0)]))
        for k in range(6):
            xx = lerp(-0.8, 0.8, k / 5) * r
            c.drawArc(skia.Rect.MakeXYWH(xx - 0.16 * r, -1.2 * r + abs(xx) * 0.25, 0.32 * r, 0.3 * r), 200, 140,
                      False, P("#6b4a36", 0.5, stroke=0.035 * r))
        c.restore()
    elif st == "eternity":
        c.save(); c.translate(hs * 0.3, 0)
        cap = catmull([(-1.03 * r, -0.05 * r), (-1.05 * r, -0.66 * r), (-0.78 * r, -1.02 * r), (0.78 * r, -1.02 * r),
                       (1.05 * r, -0.66 * r), (1.03 * r, -0.05 * r), (0.88 * r, -0.5 * r), (0.4 * r, -0.72 * r),
                       (-0.4 * r, -0.72 * r), (-0.88 * r, -0.5 * r)])
        fill(c, cap, hexs(shade(hair, 0.05)))
        top = catmull([(-0.86 * r, -0.85 * r), (-0.92 * r, -1.45 * r), (-0.55 * r, -1.72 * r), (0.05 * r, -1.78 * r),
                       (0.62 * r, -1.70 * r), (0.95 * r, -1.42 * r), (0.88 * r, -0.85 * r)])
        fill(c, top, hair)
        for k in range(9):  # twists
            xx = lerp(-0.72, 0.72, k / 8) * r
            c.drawLine(xx, -1.62 * r + abs(xx) * 0.12, xx + 0.04 * r, -1.0 * r, P("#3a2b22", 0.8, stroke=0.05 * r))
        # goggles on the forehead/hairline
        c.drawLine(-1.02 * r, -0.86 * r, 1.02 * r, -0.86 * r, P("#30343c", stroke=0.13 * r, cap="butt"))
        for side in (-1, 1):
            gx = side * 0.36 * r + 0.15 * r * sy
            circle(c, gx, -0.9 * r, 0.25 * r, "#4a505c")
            circle(c, gx, -0.9 * r, 0.185 * r, "#f4a259",
                   shader=radial(gx - 0.06 * r, -0.97 * r, 0.25 * r, [(0, "#ffd7a3", 1), (1, "#e07b28", 1)]))
            circle(c, gx - 0.07 * r, -0.97 * r, 0.05 * r, "#ffffff", 0.9)
        c.restore()
    elif st == "blessing":
        c.save(); c.translate(hs * 0.3, 0)
        pts = []
        for k in range(17):
            a = math.pi * (1.0 + k / 16.0)
            pts.append((math.cos(a) * 1.0 * r, math.sin(a) * 1.08 * r - 0.08 * r))
        for (x, y) in pts:
            circle(c, x, y, 0.27 * r, hair)
        fill(c, catmull([(-1.0 * r, -0.15 * r), (-0.75 * r, -0.98 * r), (0, -1.2 * r), (0.75 * r, -0.98 * r),
                         (1.0 * r, -0.15 * r), (0.62 * r + 0.1 * r * sy, -0.6 * r), (0.1 * r * sy, -0.7 * r),
                         (-0.62 * r + 0.1 * r * sy, -0.6 * r)]), hair)
        for k in range(7):
            xx = lerp(-0.7, 0.7, k / 6) * r
            c.drawCircle(xx, -1.02 * r + abs(xx) * 0.3, 0.07 * r, P("#3b2a20", 0.6))
        c.restore()
    elif st == "grace":
        c.save(); c.translate(hs * 0.3, 0)
        hp = catmull([(-1.02 * r, -0.02 * r), (-1.0 * r, -0.66 * r), (-0.55 * r, -1.10 * r), (0.15 * r, -1.14 * r),
                      (0.75 * r, -0.98 * r), (1.03 * r, -0.5 * r), (1.02 * r, -0.02 * r), (0.84 * r, -0.42 * r),
                      (0.42 * r + 0.15 * r * sy, -0.6 * r), (0.15 * r * sy, -0.66 * r),
                      (-0.42 * r + 0.15 * r * sy, -0.6 * r), (-0.84 * r, -0.42 * r)])
        fill(c, hp, hair)
        fill(c, hp, hair, shader=linear(0, -1.1 * r, 0, -0.4 * r, [(0, "#4a3428", 0.6), (1, hair, 0)]))
        for side in (-1, 1):  # bows
            bx, by = side * 0.80 * r - 0.1 * r * sy, -0.55 * r - 0.85 * r
            for d in (-1, 1):
                fill(c, catmull([(bx, by), (bx + d * 0.32 * r, by - 0.22 * r), (bx + d * 0.36 * r, by + 0.18 * r)]),
                     "#ff4f8b")
            circle(c, bx, by, 0.09 * r, "#ffd166")
        c.restore()
    # glasses
    if s.get("glasses"):
        cen = []
        for side in (-1, 1):
            ex, ey, ez = _proj(r * 0.96, ry, side * 0.43, 0.05, yaw, pitch)
            cen.append((ex, ey, ez))
            if ez > 0.05:
                fx = clamp(ez * 1.15, 0.35, 1.0)
                rect = skia.Rect.MakeXYWH(ex - 0.30 * r * fx, ey - 0.27 * r, 0.60 * r * fx, 0.54 * r)
                c.drawRoundRect(rect, 0.2 * r * fx, 0.2 * r, P("#ffffff", 0.10))
                c.drawRoundRect(rect, 0.2 * r * fx, 0.2 * r, P("#2b2b33", stroke=0.06 * r))
                c.drawLine(ex - 0.15 * r * fx, ey - 0.16 * r, ex - 0.02 * r * fx, ey - 0.2 * r, P("#ffffff", 0.6,
                                                                                                   stroke=0.03 * r))
        (lx, ly, lz), (rx_, ry_, rz) = cen
        if lz > 0.05 and rz > 0.05:
            c.drawLine(lx + 0.30 * r * clamp(lz * 1.15, 0.35, 1), ly - 0.05 * r,
                       rx_ - 0.30 * r * clamp(rz * 1.15, 0.35, 1), ry_ - 0.05 * r, P("#2b2b33", stroke=0.05 * r))
    # tears / sweat
    if p.get("sweat", 0) > 0.01:
        sx, sy2, _ = _proj(r, ry, 0.9, -0.5, yaw, pitch)
        c.drawPath(catmull([(sx, sy2 - 0.12 * r), (sx + 0.07 * r, sy2 + 0.04 * r), (sx, sy2 + 0.1 * r),
                            (sx - 0.07 * r, sy2 + 0.04 * r)]), P("#bfe6ff", p["sweat"]))


def draw_head_back(c, who, p):
    """Hair that sits behind the head and shoulders (drawn before the body)."""
    s = SPEC[who]
    r = s["hr"]
    st = s["style"]
    hair = s["hair"]
    yaw = clamp(p["head_turn"], -1, 1) * 0.72
    sy = math.sin(yaw)
    if st == "mom":
        bh = catmull([(-1.10 * r, -0.55 * r), (-1.42 * r, 0.25 * r), (-1.38 * r, 1.25 * r), (-1.0 * r, 1.85 * r),
                      (-0.3 * r, 2.0 * r), (0.3 * r, 2.0 * r), (1.0 * r, 1.85 * r), (1.38 * r, 1.25 * r),
                      (1.42 * r, 0.25 * r), (1.10 * r, -0.55 * r), (0.6 * r, -1.28 * r), (-0.6 * r, -1.28 * r)])
        c.save(); c.translate(-0.12 * r * sy, 0)
        fill(c, bh, hexs(shade(hair, -0.1)))
        fill(c, bh, hair, shader=linear(-1.4 * r, 0, 1.4 * r, 0, [(0, "#5a3d2c", 0.5), (0.5, hair, 0.0),
                                                                    (1, "#000000", 0.3)]))
        for k in range(7):  # soft strands
            xx = lerp(-1.1, 1.1, k / 6) * r
            pth = skia.Path(); pth.moveTo(xx * 0.8, 0.2 * r)
            pth.quadTo(xx * 1.1, 1.2 * r, xx * 0.9, 1.8 * r)
            c.drawPath(pth, P("#5a3d2c", 0.35, stroke=0.05 * r))
        c.restore()
    if st == "grace":
        for sx in (-1, 1):
            px, py = sx * 0.86 * r - 0.1 * r * sy, -0.92 * r
            circle(c, px, py, 0.48 * r, hair)
            circle(c, px - 0.12 * r, py - 0.14 * r, 0.30 * r, hexs(shade(hair, 0.12)), 0.7)


# =================================================================== body


def _hand(c, s, x, y, ang, kind, r, side):
    skin = s["skin"]
    out = hexs(shade(skin, -0.38))
    c.drawCircle(x, y, r * 1.08, P(out))
    c.drawCircle(x, y, r, P(skin))
    # thumb toward the body midline / up
    tx, ty = x - side * r * 0.75 * math.cos(ang) + r * 0.45 * math.sin(ang), y - r * 0.6
    if kind == "point":
        dx, dy = math.sin(ang) * side, math.cos(ang)
        fx, fy = x + dx * r * 1.7, y + dy * r * 1.7
        c.drawLine(x, y, fx, fy, P(out, stroke=r * 0.75))
        c.drawLine(x, y, fx, fy, P(skin, stroke=r * 0.55))
    elif kind == "open":
        for k in (-1, 0, 1):
            a = ang + k * 0.35
            dx, dy = math.sin(a) * side, math.cos(a)
            c.drawLine(x + dx * r * 0.6, y + dy * r * 0.6, x + dx * r * 1.45, y + dy * r * 1.45,
                       P(out, stroke=r * 0.62))
            c.drawLine(x + dx * r * 0.6, y + dy * r * 0.6, x + dx * r * 1.45, y + dy * r * 1.45,
                       P(skin, stroke=r * 0.44))
    c.drawOval(skia.Rect.MakeXYWH(tx - r * 0.32, ty - r * 0.28, r * 0.64, r * 0.56), P(out))
    c.drawOval(skia.Rect.MakeXYWH(tx - r * 0.25, ty - r * 0.22, r * 0.5, r * 0.44), P(skin))


def _prop(c, kind, x, y, s, side, t):
    """Small held props, drawn at the hand position."""
    k = s["hand"] / 13.0
    if kind == "book":
        c.save(); c.translate(x, y); c.rotate(-8 * side)
        rrect(c, -26 * k, -34 * k, 52 * k, 40 * k, 4 * k, "#7a2e2e")
        rrect(c, -24 * k, -32 * k, 48 * k, 36 * k, 3 * k, "#f8efd8")
        c.drawLine(0, -32 * k, 0, 4 * k, P("#b08b5a", stroke=2 * k))
        for i in range(4):
            c.drawLine(-20 * k, (-26 + 7 * i) * k, -4 * k, (-26 + 7 * i) * k, P("#9a8a70", 0.6, stroke=1.4 * k))
            c.drawLine(4 * k, (-26 + 7 * i) * k, 20 * k, (-26 + 7 * i) * k, P("#9a8a70", 0.6, stroke=1.4 * k))
        c.restore()
    elif kind == "flashlight":
        c.save(); c.translate(x, y); c.rotate(-90 * side + 90)
        rrect(c, -8 * k, -36 * k, 16 * k, 44 * k, 4 * k, "#2f3640")
        rrect(c, -11 * k, -44 * k, 22 * k, 12 * k, 3 * k, "#59626e")
        c.restore()
    elif kind == "lamp":
        rrect(c, x - 22 * k, y - 8 * k, 44 * k, 14 * k, 5 * k, "#3d4450")
        c.drawCircle(x, y - 26 * k, 22 * k, P("#fff3c4", 0.95))
        c.drawCircle(x, y - 26 * k, 22 * k, P("#9aa3b0", stroke=3 * k))
    elif kind == "screwdriver":
        c.save(); c.translate(x, y); c.rotate(-40 * side)
        rrect(c, -5 * k, -6 * k, 10 * k, 24 * k, 4 * k, "#f4a259")
        c.drawLine(0, -6 * k, 0, -34 * k, P("#c9ced6", stroke=3 * k))
        c.restore()
    elif kind == "candle":
        rrect(c, x - 14 * k, y - 4 * k, 28 * k, 8 * k, 3 * k, "#c9a14a")
        rrect(c, x - 6 * k, y - 34 * k, 12 * k, 32 * k, 3 * k, "#fff6e0")
        fl = 1 + 0.12 * math.sin(t * 23) + 0.08 * math.sin(t * 37)
        c.drawPath(catmull([(x, y - 54 * k * fl), (x + 5 * k, y - 40 * k), (x, y - 35 * k), (x - 5 * k, y - 40 * k)]),
                   P("#ffcf5a"))
        glow(c, x, y - 42 * k, 60 * k, "#ffd27a", 0.45)


def star(c, x, y, r, color, a=1.0):
    pts = []
    for k in range(10):
        rr = r if k % 2 == 0 else r * 0.45
        ang = -math.pi / 2 + k * math.pi / 5
        pts.append((x + rr * math.cos(ang), y + rr * math.sin(ang)))
    c.drawPath(poly(pts), P(color, a))


def _seg(x, y, ang, L, side):
    return x + side * math.sin(ang) * L, y + math.cos(ang) * L


def draw_human(c, who, pose, t=0.0):
    """Draw a family member in model space with the given pose dict."""
    s = SPEC[who]
    p = dict(NEUTRAL)
    p.update(pose)
    st = s["style"]
    skin = s["skin"]
    out_k = -0.38
    c.save()
    c.translate(p["x"], p["y"])
    sq = p["squash"]
    c.scale(p["scale"] / math.sqrt(sq), p["scale"] * sq)
    br = p["breathe"]
    leg, torso, neck, hr = s["leg"], s["torso"], s["neck"], s["hr"]
    hip_y = -leg
    hipw, shw = s["hipw"], s["shw"]
    turn = clamp(p["turn"], -1, 1)
    # ---------------- legs (screen-space angles: + = toward +x)
    lw = s["lw"]
    thigh, shin = leg * 0.5, leg * 0.5 - lw * 0.35
    feet = []
    for side, key in ((-1, "legL"), (1, "legR")):
        a1, a2 = p[key]
        hx = side * hipw * 0.24 + turn * hipw * 0.06
        kx, ky = hx + math.sin(a1 * side) * thigh, hip_y + math.cos(a1) * thigh
        fx, fy = kx + math.sin(a2 * side) * shin, ky + math.cos(a2) * shin
        feet.append((side, hx, kx, ky, fx, fy))
    for side, hx, kx, ky, fx, fy in feet:
        pants = s["bottom"] if not (s.get("dress") or s.get("skirt")) else (skin if not s.get("dress") else s["bottom"])
        outc = hexs(shade(pants, out_k))
        pth = skia.Path(); pth.moveTo(hx, hip_y + 4); pth.lineTo(kx, ky); pth.lineTo(fx, fy)
        c.drawPath(pth, P(outc, stroke=lw + 4))
        c.drawPath(pth, P(pants, stroke=lw))
        if s.get("dress"):  # stripes on Grace's tights
            for k in range(3):
                u = 0.45 + 0.17 * k
                c.drawCircle(lerp(kx, fx, u), lerp(ky, fy, u), lw * 0.32, P("#ffb3d1", 0.9))
        # shoe
        toe = 1 if turn >= 0 else -1
        toe_dx = side * 0.35 + toe * 0.55 * abs(turn) + 0.2 * side
        shoe = s["shoes"]
        sw, shh = lw * 0.95, lw * 0.55
        sx0 = fx + toe_dx * lw * 0.5
        c.drawOval(skia.Rect.MakeLTRB(sx0 - sw - 2, fy - shh - 2, sx0 + sw + 2, fy + shh * 0.55 + 2),
                   P(hexs(shade(shoe, -0.45))))
        c.drawOval(skia.Rect.MakeLTRB(sx0 - sw, fy - shh, sx0 + sw, fy + shh * 0.55), P(shoe))
        c.drawOval(skia.Rect.MakeLTRB(sx0 - sw * 0.6, fy - shh * 0.85, sx0 + sw * 0.2, fy - shh * 0.35),
                   P("#ffffff", 0.35))
        if st == "eternity":
            c.drawLine(sx0 - sw * 0.9, fy + shh * 0.25, sx0 + sw * 0.9, fy + shh * 0.25, P("#f4a259", stroke=3))
    # ---------------- torso (rotated by lean around the hip)
    c.save()
    c.translate(0, hip_y)
    c.rotate(math.degrees(p["lean"]))
    c.translate(0, -hip_y)
    sh_y = hip_y - torso - br * 3.0
    hy = sh_y - neck - hr * 0.92
    det0 = turn * shw * 0.16
    c.save(); c.translate(det0 * 0.6, hy); c.rotate(math.degrees(p["head_tilt"]))
    draw_head_back(c, who, p)
    c.restore()
    tw_top, tw_bot = shw, hipw
    det = turn * shw * 0.16  # clothing details shift with body turn
    top = s["top"]
    tout = hexs(shade(top, out_k))

    def torso_path(y0, y1, w0, w1, rr):
        q = skia.Path()
        q.moveTo(-w1 / 2, y1)
        q.lineTo(-w0 / 2, y0 + rr)
        q.quadTo(-w0 / 2, y0, -w0 / 2 + rr, y0)
        q.lineTo(w0 / 2 - rr, y0)
        q.quadTo(w0 / 2, y0, w0 / 2, y0 + rr)
        q.lineTo(w1 / 2, y1)
        q.close()
        return q

    # arm endpoints
    ua, fa, aw = s["ua"], s["fa"], s["aw"]
    arms = []
    for side, key in ((-1, "armL"), (1, "armR")):
        a1, a2 = p[key]
        sx0 = side * (shw / 2 - aw * 0.35) + det * 0.3
        sy0 = sh_y + aw * 0.55
        ex, ey = _seg(sx0, sy0, a1, ua, side)
        hx, hy = _seg(ex, ey, a2, fa, side)
        arms.append((side, key, sx0, sy0, ex, ey, hx, hy, a2))
    far_side = 1 if turn < -0.35 else (-1 if turn > 0.35 else 0)

    def draw_arm(side, key, sx0, sy0, ex, ey, hx, hy, a2, hand_only=False):
        sleeve = top if st != "mom" else s["top2"]
        sout = hexs(shade(sleeve, out_k))
        if not hand_only:
            pth = skia.Path(); pth.moveTo(sx0, sy0); pth.lineTo(ex, ey)
            if s["sleeve"] == "long":
                pth.lineTo(hx, hy)
            c.drawPath(pth, P(sout, stroke=aw + 4))
            c.drawPath(pth, P(sleeve, stroke=aw))
            if s["sleeve"] != "long":
                fp = skia.Path(); fp.moveTo(ex, ey); fp.lineTo(hx, hy)
                c.drawPath(fp, P(hexs(shade(skin, out_k)), stroke=aw * 0.78 + 4))
                c.drawPath(fp, P(skin, stroke=aw * 0.78))
                c.drawCircle(ex, ey, aw * 0.5, P(sleeve))
            else:  # cuff
                cx_, cy_ = lerp(ex, hx, 0.86), lerp(ey, hy, 0.86)
                c.drawCircle(cx_, cy_, aw * 0.52, P(hexs(shade(sleeve, -0.12))))
            if st == "eternity" and side == -1:  # homemade smartwatch
                wx, wy = lerp(ex, hx, 0.82), lerp(ey, hy, 0.82)
                rrect(c, wx - 7, wy - 7, 14, 14, 3, "#222831")
                rrect(c, wx - 5, wy - 5, 10, 10, 2, "#3fe0a8", 0.9)
        kind = p["handL" if side < 0 else "handR"]
        _hand(c, s, hx, hy, a2, kind, s["hand"], side)
        hold = p["holdL" if side < 0 else "holdR"]
        if hold:
            _prop(c, hold, hx, hy, s, side, t)

    for arm in arms:
        if arm[0] == far_side:
            draw_arm(*arm)
    # body
    if s.get("dress"):
        dress = skia.Path()
        dress.moveTo(-tw_top / 2 + 3, sh_y + 6)
        dress.quadTo(-tw_top / 2, sh_y, -tw_top / 2 + 9, sh_y)
        dress.lineTo(tw_top / 2 - 9, sh_y)
        dress.quadTo(tw_top / 2, sh_y, tw_top / 2 - 3, sh_y + 6)
        dress.lineTo(hipw * 0.95, hip_y + leg * 0.38)
        dress.quadTo(0, hip_y + leg * 0.46, -hipw * 0.95, hip_y + leg * 0.38)
        dress.close()
        c.drawPath(dress, P(tout, stroke=4))
        c.drawPath(dress, P(top))
        c.save(); c.clipPath(dress, skia.ClipOp.kIntersect, True)
        c.drawPaint(P(shader=linear(-hipw, 0, hipw, 0, [(0, "#ffffff", 0.18), (0.5, "#ffffff", 0.0),
                                                          (1, "#7a1f4a", 0.22)])))
        for k in range(7):
            sx = lerp(-hipw * 0.8, hipw * 0.8, k / 6) + det
            syy = hip_y + leg * 0.12 + (k % 2) * leg * 0.12
            star(c, sx, syy, 7, s["top2"])
        c.restore()
        c.drawLine(-tw_top * 0.42 + det, sh_y + torso * 0.62, tw_top * 0.42 + det, sh_y + torso * 0.62,
                   P("#ffffff", 0.8, stroke=4))
        col_ = skia.Path(); col_.moveTo(-14 + det, sh_y); col_.quadTo(det, sh_y + 16, 14 + det, sh_y)
        c.drawPath(col_, P("#ffffff", stroke=5))
    else:
        bp = torso_path(sh_y, hip_y + 4, tw_top, tw_bot, 16)
        if st == "mom":
            # top under an open cardigan
            c.drawPath(bp, P(hexs(shade(top, out_k)), stroke=4))
            c.drawPath(bp, P(top))
            for side in (-1, 1):
                cg = skia.Path()
                cg.moveTo(side * (tw_top / 2), sh_y + 10)
                cg.quadTo(side * tw_top / 2, sh_y, side * (tw_top / 2 - 12), sh_y)
                cg.lineTo(side * 14 + det, sh_y + 2)
                cg.lineTo(side * 12 + det, hip_y + 2)
                cg.lineTo(side * tw_bot / 2, hip_y + 2)
                cg.close()
                c.drawPath(cg, P(hexs(shade(s["top2"], out_k)), stroke=3))
                c.drawPath(cg, P(s["top2"]))
            # cross necklace
            nk = skia.Path(); nk.moveTo(-15 + det, sh_y + 2); nk.quadTo(det, sh_y + 30, 15 + det, sh_y + 2)
            c.drawPath(nk, P("#e8c766", stroke=1.6))
            c.drawLine(det, sh_y + 22, det, sh_y + 38, P("#e8c766", stroke=3.4))
            c.drawLine(det - 6, sh_y + 27, det + 6, sh_y + 27, P("#e8c766", stroke=3.4))
        else:
            c.drawPath(bp, P(tout, stroke=4))
            c.drawPath(bp, P(top))
        c.save(); c.clipPath(bp, skia.ClipOp.kIntersect, True)
        c.drawPaint(P(shader=linear(-tw_top / 2, 0, tw_top / 2, 0,
                                    [(0, "#ffffff", 0.14), (0.45, "#ffffff", 0.0), (1, "#000000", 0.20)])))
        if st == "dad":
            c.drawLine(det, sh_y + 10, det, hip_y, P(hexs(shade(top, -0.18)), stroke=2))
            for k in range(5):
                c.drawCircle(det + 4, sh_y + 22 + k * 22, 3, P(s["top2"]))
            rrect(c, -tw_bot / 2, hip_y - 6, tw_bot, 10, 3, "#2a2018")
            rrect(c, det - 8, hip_y - 6, 16, 10, 2, "#c9a14a")
            # chest pocket
            rrect(c, det + 14, sh_y + 30, 24, 22, 4, hexs(shade(top, -0.08)))
        elif st == "eternity":
            # hoodie pocket, zip and strings, logo
            rrect(c, det - tw_bot * 0.36, hip_y - torso * 0.32, tw_bot * 0.72, torso * 0.24, 10,
                  hexs(shade(top, -0.1)))
            c.drawLine(det, sh_y + 8, det, hip_y - torso * 0.32, P(s["top2"], stroke=3))
            for side in (-1, 1):
                c.drawLine(det + side * 10, sh_y + 6, det + side * 12, sh_y + 36, P("#f2f2f2", stroke=3))
                c.drawCircle(det + side * 12, sh_y + 38, 3.5, P("#f2f2f2"))
            text(c, "</>", det - 17, sh_y + torso * 0.48, 19, s["top2"], weight=700, family="Baloo")
            rrect(c, -tw_bot / 2, hip_y - 8, tw_bot, 11, 3, "#6b4f2a")  # tool belt
            rrect(c, tw_bot / 2 - 18 + det * 0.3, hip_y - 6, 14, 18, 3, "#8a6a3a")
            c.drawLine(tw_bot / 2 - 11 + det * 0.3, hip_y - 14, tw_bot / 2 - 11 + det * 0.3, hip_y - 4,
                       P("#c9ced6", stroke=3))
        elif st == "blessing":
            # sweater vest over a white shirt with a red bow tie
            v = poly([(det - 16, sh_y), (det, sh_y + 26), (det + 16, sh_y)])
            fill(c, v, s["top2"])
            for k in range(4):  # argyle diamonds
                dx = det + (k - 1.5) * 18
                dy = sh_y + torso * 0.62
                fill(c, poly([(dx, dy - 8), (dx + 7, dy), (dx, dy + 8), (dx - 7, dy)]), hexs(shade(top, -0.15)))
            rrect(c, -tw_bot / 2, hip_y - 8, tw_bot, 9, 4, hexs(shade(top, -0.2)))
        c.restore()
        # collars on top of the body
        if st == "dad":
            for side in (-1, 1):
                fill(c, poly([(det, sh_y + 4), (det + side * 22, sh_y - 2), (det + side * 18, sh_y + 16)]),
                     s["top2"])
        if st == "blessing":
            for side in (-1, 1):
                fill(c, poly([(det, sh_y + 6), (det + side * 18, sh_y - 1), (det + side * 15, sh_y + 12)]), "#ffffff")
            fill(c, poly([(det, sh_y + 8), (det - 11, sh_y + 2), (det - 11, sh_y + 14)]), "#d43d2f")
            fill(c, poly([(det, sh_y + 8), (det + 11, sh_y + 2), (det + 11, sh_y + 14)]), "#d43d2f")
            c.drawCircle(det, sh_y + 8, 3.6, P("#a8281d"))
        if st == "eternity":  # hood behind the neck
            hood = catmull([(det - 30, sh_y + 2), (det - 24, sh_y - 12), (det + 24, sh_y - 12), (det + 30, sh_y + 2),
                            (det, sh_y + 12)])
            fill(c, hood, hexs(shade(top, -0.18)))
    if s.get("skirt"):
        sk = skia.Path()
        sk.moveTo(-tw_bot / 2 - 2, hip_y - 4)
        sk.lineTo(tw_bot / 2 + 2, hip_y - 4)
        sk.lineTo(tw_bot * 0.78, hip_y + leg * 0.58)
        sk.quadTo(0, hip_y + leg * 0.64, -tw_bot * 0.78, hip_y + leg * 0.58)
        sk.close()
        c.drawPath(sk, P(hexs(shade(s["bottom"], out_k)), stroke=4))
        c.drawPath(sk, P(s["bottom"]))
        c.save(); c.clipPath(sk, skia.ClipOp.kIntersect, True)
        c.drawPaint(P(shader=linear(-tw_bot, 0, tw_bot, 0, [(0, "#ffffff", 0.15), (0.5, "#ffffff", 0),
                                                              (1, "#000000", 0.22)])))
        for k in range(4):
            xx = lerp(-tw_bot * 0.5, tw_bot * 0.5, k / 3)
            c.drawLine(xx * 0.7, hip_y + 6, xx, hip_y + leg * 0.58, P(hexs(shade(s["bottom"], -0.15)), 0.6,
                                                                     stroke=2))
        c.restore()
    # neck
    nk_w = hr * 0.42
    rrect(c, -nk_w / 2 + det * 0.5, sh_y - neck - hr * 0.25, nk_w, neck + hr * 0.4, nk_w * 0.4,
          hexs(shade(skin, -0.16)))
    # head
    hy = sh_y - neck - hr * 0.92
    c.save()
    c.translate(det * 0.6, hy)
    c.rotate(math.degrees(p["head_tilt"]))
    draw_head(c, who, p, t)
    c.restore()
    # near arms on top
    for arm in arms:
        if arm[0] != far_side:
            draw_arm(*arm)
    c.restore()  # lean
    c.restore()


def lineup_pose(i=0):
    return dict(NEUTRAL)


# =================================================================== IK helpers for gestures


def landmarks(who):
    """Key body points in model space at rest (no lean/breath), for reaching gestures."""
    s = SPEC[who]
    leg, torso, neck, hr = s["leg"], s["torso"], s["neck"], s["hr"]
    hip_y = -leg
    sh_y = hip_y - torso
    hy = sh_y - neck - hr * 0.92
    return dict(chin=(0.0, hy + hr * 0.98), mouth=(0.0, hy + hr * 0.62), nose=(0.0, hy + hr * 0.3),
                forehead=(0.0, hy - hr * 0.45), head=(0.0, hy), head_side=(hr * 1.05, hy + hr * 0.1),
                chest=(0.0, sh_y + torso * 0.32), belly=(0.0, sh_y + torso * 0.7), hip=(s["hipw"] * 0.55, hip_y - 10),
                shoulder=(s["shw"] / 2 - s["aw"] * 0.35, sh_y + s["aw"] * 0.55), above=(0.0, hy - hr * 2.2))


def arm_ik(who, side, tx, ty, bend=1):
    """Angles (a1, a2) that put the hand of arm `side` (-1 viewer-left, +1 right) at (tx, ty).
    bend=+1 puts the elbow outward/up, -1 inward/down."""
    s = SPEC[who]
    lm = landmarks(who)
    sx, sy = side * lm["shoulder"][0], lm["shoulder"][1]
    ua, fa = s["ua"], s["fa"]
    dx, dy = tx - sx, ty - sy
    d = math.hypot(dx, dy)
    d = clamp(d, abs(ua - fa) + 1e-3, ua + fa - 1e-3)
    base = math.atan2(dy, dx)
    cos_a = clamp((ua * ua + d * d - fa * fa) / (2 * ua * d), -1, 1)
    off = math.acos(cos_a)
    # choose the elbow side: in screen space, 'outward' for this arm is side*x
    cands = []
    for sgn in (1, -1):
        ang = base + sgn * off
        ex, ey = sx + math.cos(ang) * ua, sy + math.sin(ang) * ua
        cands.append((ex, ey))
    # bend>0: elbow outward (larger side*x); bend<0: elbow hanging low (larger y)
    if bend > 0:
        cands.sort(key=lambda e: side * e[0], reverse=True)
    else:
        cands.sort(key=lambda e: e[1], reverse=True)
    ex, ey = cands[0]
    a1 = math.atan2(side * (ex - sx), (ey - sy))
    hx, hy = sx + dx / max(math.hypot(dx, dy), 1e-6) * d, sy + dy / max(math.hypot(dx, dy), 1e-6) * d
    a2 = math.atan2(side * (hx - ex), (hy - ey))
    return a1, a2


def gesture_arms(who, name):
    """Arm/hand pose overrides for a named gesture (computed per character)."""
    s = SPEC[who]
    lm = landmarks(who)
    hr = s["hr"]
    g = {}
    if name == "explain":
        g = dict(armR=(0.42, 2.05), handR="open")
    elif name == "explain2":
        g = dict(armL=(0.42, 2.05), handL="open")
    elif name == "both":
        g = dict(armL=(0.48, 1.95), armR=(0.48, 1.95), handL="open", handR="open")
    elif name == "shrug":
        g = dict(armL=(0.75, 2.05), armR=(0.75, 2.05), handL="open", handR="open")
    elif name == "point":
        g = dict(armR=(1.42, 1.52), handR="point")
    elif name == "pointL":
        g = dict(armL=(1.42, 1.52), handL="point")
    elif name == "point_up":
        g = dict(armR=(2.75, 3.0), handR="point")
    elif name == "wave":
        g = dict(armR=(2.3, 2.9), handR="open")
    elif name == "cheer":
        g = dict(armL=(2.55, 2.85), armR=(2.55, 2.85))
    elif name == "fist":
        g = dict(armR=(0.45, 2.6))
    elif name == "reach":
        g = dict(armL=(1.25, 1.35), armR=(1.25, 1.35), handL="open", handR="open")
    elif name == "hips":
        hx, hy = lm["hip"]
        g = dict(armL=arm_ik(who, -1, -hx, hy, 1), armR=arm_ik(who, 1, hx, hy, 1))
    elif name == "chest":
        cx, cy = lm["chest"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.15, cy, -1))
    elif name == "pray":
        cx, cy = lm["chest"]
        g = dict(armL=arm_ik(who, -1, cx - hr * 0.06, cy - hr * 0.1, -1),
                 armR=arm_ik(who, 1, cx + hr * 0.06, cy - hr * 0.1, -1), handL="open", handR="open")
    elif name == "think":
        cx, cy = lm["chin"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.25, cy + hr * 0.05, -1),
                 armL=arm_ik(who, -1, -hr * 0.1, lm["belly"][1], -1))
    elif name == "scared":
        g = dict(armL=(0.62, -2.45), armR=(0.62, -2.45), handL="open", handR="open")
    elif name == "cover_mouth":
        cx, cy = lm["mouth"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.1, cy, -1), handR="open")
    elif name == "facepalm":
        cx, cy = lm["forehead"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.15, cy, -1), handR="open")
    elif name == "head_scratch":
        cx, cy = lm["head"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.75, cy - hr * 0.7, 1))
    elif name == "hold":
        cx, cy = lm["belly"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.35, cy - hr * 0.1, -1))
    elif name == "hold2":
        cx, cy = lm["belly"]
        g = dict(armR=arm_ik(who, 1, cx + hr * 0.3, cy - hr * 0.15, -1),
                 armL=arm_ik(who, -1, cx - hr * 0.3, cy - hr * 0.15, -1))
    elif name == "hug_self":
        cx, cy = lm["chest"]
        g = dict(armL=arm_ik(who, -1, cx + hr * 0.45, cy + hr * 0.1, -1),
                 armR=arm_ik(who, 1, cx - hr * 0.45, cy + hr * 0.1, -1))
    elif name == "arms_out":
        g = dict(armL=(1.5, 1.55), armR=(1.5, 1.55), handL="open", handR="open")
    elif name == "count":
        g = dict(armR=(0.5, 2.3), handR="point")
    return g
