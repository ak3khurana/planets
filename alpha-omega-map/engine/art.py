"""Vector drawing kit + every character in the series (drawn in code with Skia).

Characters are drawn in 'units' with feet at (0,0) and y negative = up.
An adult (Dad) is about 100 units tall."""
import functools
import math

import skia

# ------------------------------------------------------------------ basics


@functools.lru_cache(maxsize=4096)
def _rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def col(h, a=1.0):
    r, g, b = _rgb(h) if isinstance(h, str) else h
    return skia.Color(int(r), int(g), int(b), max(0, min(255, int(a * 255))))


def mixc(h1, h2, t):
    a, b = _rgb(h1) if isinstance(h1, str) else h1, _rgb(h2) if isinstance(h2, str) else h2
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def hexs(rgb):
    return "#%02x%02x%02x" % tuple(int(v) for v in rgb)


def shade(h, k):
    """k<0 darker, k>0 lighter"""
    return mixc(h, "#000000" if k < 0 else "#ffffff", abs(k))


def P(c="#000000", a=1.0, stroke=None, cap="round", shader=None, blur=None, blend=None):
    p = skia.Paint(AntiAlias=True)
    if c is None:
        c = "#000000"
    p.setColor(col(c, a) if not isinstance(c, int) else c)
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(stroke)
        p.setStrokeCap(skia.Paint.kRound_Cap if cap == "round" else skia.Paint.kButt_Cap)
        p.setStrokeJoin(skia.Paint.kRound_Join)
    if shader is not None:
        p.setShader(shader)
        p.setAlphaf(a)
    if blur:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    if blend:
        p.setBlendMode(blend)
    return p


def radial(x, y, r, stops):
    """stops: list of (pos, hex, alpha)"""
    return skia.GradientShader.MakeRadial(skia.Point(x, y), max(r, 0.01), [col(h, a) for _, h, a in stops],
                                          [p for p, _, _ in stops])


def linear(x0, y0, x1, y1, stops):
    return skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x1, y1)],
                                          [col(h, a) for _, h, a in stops], [p for p, _, _ in stops])


def glow(c, x, y, r, h="#ffe9a8", a=1.0, core=0.0):
    if r <= 0 or a <= 0:
        return
    c.drawCircle(x, y, r, P(shader=radial(x, y, r, [(0, h, a), (max(core, 0.001), h, a * 0.8), (1, h, 0)])))


def ellipse(c, x, y, rx, ry, color, a=1.0, rot=0.0, stroke=None):
    if rot:
        c.save(); c.translate(x, y); c.rotate(rot)
        c.drawOval(skia.Rect.MakeLTRB(-rx, -ry, rx, ry), P(color, a, stroke))
        c.restore()
    else:
        c.drawOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry), P(color, a, stroke))


def circle(c, x, y, r, color, a=1.0, stroke=None):
    c.drawCircle(x, y, r, P(color, a, stroke))


def line(c, x0, y0, x1, y1, color, w, a=1.0, cap="round"):
    c.drawLine(x0, y0, x1, y1, P(color, a, stroke=w, cap=cap))


def rrect(c, x, y, w, h, r, color, a=1.0, stroke=None, shader=None):
    p = P(color, a, stroke, shader=shader)
    c.drawRoundRect(skia.Rect.MakeXYWH(x, y, w, h), r, r, p)


def catmull(pts, closed=True):
    p = skia.Path()
    n = len(pts)
    if n < 2:
        return p
    p.moveTo(*pts[0])
    segs = n if closed else n - 1
    for i in range(segs):
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        p.cubicTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
    if closed:
        p.close()
    return p


def poly(pts, closed=True):
    p = skia.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    if closed:
        p.close()
    return p


def fill(c, path, color, a=1.0, shader=None, stroke=None):
    c.drawPath(path, P(color, a, stroke=stroke, shader=shader))


@functools.lru_cache(maxsize=256)
def font(size, weight=700, family="Inter", italic=False):
    tf = skia.Typeface(family, skia.FontStyle(weight, 5, skia.FontStyle.kItalic_Slant if italic else skia.FontStyle.kUpright_Slant))
    f = skia.Font(tf, size)
    f.setSubpixel(True)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    return f


def text(c, s, x, y, size, color="#ffffff", a=1.0, align="left", weight=700, family="Inter", italic=False,
         shadow=None, outline=None):
    f = font(size, weight, family, italic)
    w = f.measureText(s)
    if align == "center":
        x -= w / 2
    elif align == "right":
        x -= w
    if shadow:
        c.drawString(s, x + shadow, y + shadow, f, P("#000000", a * 0.45, blur=shadow * 0.8))
    if outline:
        c.drawString(s, x, y, f, P(outline[0], a, stroke=outline[1]))
    c.drawString(s, x, y, f, P(color, a))
    return w


def wrap(s, size, maxw, weight=700, family="Inter", italic=False):
    f = font(size, weight, family, italic)
    words, lines, cur = s.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if f.measureText(trial) <= maxw or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


# ------------------------------------------------------------------ humans
HUMANS = {
    "dad": dict(leg=40, torso=30, r=12.4, sh=30, hip=23, skin="#a0704c", hair="#231811", style="dad",
                shirt="#3d6db3", shirt2="#eef2f7", pants="#3a3f4b", shoes="#2a221c", iris="#4a2f1d",
                lips="#874a3a", sleeve="long"),
    "mom": dict(leg=38, torso=28, r=12.0, sh=25, hip=24, skin="#b88160", hair="#1b120d", style="mom",
                shirt="#8f74c9", shirt2="#f3d36b", pants="#2f3552", shoes="#5b3b2e", iris="#3d2618",
                lips="#a94b57", lashes=True, sleeve="long"),
    "eternity": dict(leg=35, torso=25, r=11.6, sh=25, hip=19, skin="#996646", hair="#18100b", style="eternity",
                     shirt="#2e7d5b", shirt2="#f4a259", pants="#34495e", shoes="#e8e8e8", iris="#3a2618",
                     lips="#7f4536", sleeve="long"),
    "blessing": dict(leg=27, torso=20, r=11.6, sh=20, hip=16, skin="#a3704d", hair="#1a110c", style="blessing",
                     shirt="#e0a526", shirt2="#ffffff", pants="#5b4b8a", shoes="#c0392b", iris="#3a2618",
                     lips="#874a3a", sleeve="long", glasses=True),
    "grace": dict(leg=19, torso=16, r=11.0, sh=16, hip=15, skin="#b27b57", hair="#1a110c", style="grace",
                  shirt="#ff7eb6", shirt2="#ffd166", pants=None, shoes="#ff4f8b", iris="#3a2618",
                  lips="#b2505c", lashes=True, sleeve="short", dress=True),
}

MOODS = {  # brow inner dy, brow outer dy, smile, lid (+closed)
    "neutral": (0.0, 0.0, 0.25, 0.0), "happy": (-0.05, -0.06, 0.85, 0.12), "sad": (-0.16, 0.06, -0.5, 0.28),
    "scared": (-0.2, -0.04, -0.35, -0.12), "angry": (0.13, -0.07, -0.5, 0.22), "surprised": (-0.22, -0.2, 0.1, -0.15),
    "awe": (-0.16, -0.13, 0.45, -0.08), "worried": (-0.14, 0.03, -0.15, 0.06),
}


def human_height(who):
    h = HUMANS[who]
    return h["leg"] + h["torso"] + 2 + 2.28 * h["r"]


def pose_angles(pose, t, side):
    """returns (upper, forearm) absolute angles from straight down; positive = outward."""
    s = math.sin
    if pose == "talk":
        return (0.42 + 0.1 * s(2.1 * t + side), 1.9 + 0.3 * s(3.3 * t + side)) if side > 0 else (0.15, -0.1)
    if pose == "wave":
        return (2.3, 2.9 + 0.4 * s(10 * t)) if side > 0 else (0.15, -0.1)
    if pose == "point":
        return (1.5, 1.62) if side > 0 else (0.15, -0.1)
    if pose == "up":
        return (2.45 + 0.06 * s(7 * t + side), 2.85)
    if pose == "scared":
        return (-0.3, -1.9 + 0.05 * s(25 * t))
    if pose == "hold":
        return (0.12, -1.25)
    if pose == "think":
        return (0.25, -2.75) if side > 0 else (0.1, -1.35)
    if pose == "angry":
        return (0.55, 2.3) if side > 0 else (0.3, 0.25)
    if pose == "pray":
        return (-0.12, -2.45)
    return (0.14 + 0.02 * s(1.7 * t + side), -0.08)  # rest


def blend_pose(p1, p2, w):
    return (lerp(p1[0], p2[0], w), lerp(p1[1], p2[1], w))


def draw_head(c, who, h, t, mouth, mood, look, blink, talking):
    r = h["r"]
    skin = h["skin"]
    bi, bo, smile, lid = MOODS.get(mood or "neutral", MOODS["neutral"])
    turn = look * 0.09 * r
    style = h["style"]
    hair = h["hair"]
    # ---- back hair
    if style == "mom":
        fill(c, catmull([(-r * 1.05, -r * 0.6), (-r * 1.25, r * 0.4), (-r * 1.2, r * 1.6), (-r * 0.6, r * 2.0),
                         (r * 0.6, r * 2.0), (r * 1.2, r * 1.6), (r * 1.25, r * 0.4), (r * 1.05, -r * 0.6),
                         (0, -r * 1.25)]), hair)
    if style == "grace":
        for sx in (-1, 1):
            circle(c, sx * r * 1.05, -r * 0.55, r * 0.42, hair)
            circle(c, sx * r * 1.18, -r * 0.2, r * 0.3, hair)
    # ---- ears
    for sx in (-1, 1):
        ellipse(c, sx * r * 0.98, r * 0.12, r * 0.17, r * 0.24, shade(skin, -0.08))
        ellipse(c, sx * r * 0.98, r * 0.12, r * 0.08, r * 0.13, shade(skin, -0.2))
    # ---- head
    head = skia.Path()
    head.moveTo(0, -1.1 * r)
    head.cubicTo(0.64 * r, -1.1 * r, r, -0.72 * r, r, -0.05 * r)
    head.cubicTo(r, 0.56 * r, 0.62 * r, 1.16 * r, 0, 1.18 * r)
    head.cubicTo(-0.62 * r, 1.16 * r, -r, 0.56 * r, -r, -0.05 * r)
    head.cubicTo(-r, -0.72 * r, -0.64 * r, -1.1 * r, 0, -1.1 * r)
    head.close()
    fill(c, head, skin)
    fill(c, head, skin, shader=radial(-0.25 * r + turn, -0.2 * r, 1.5 * r,
                                      [(0, hexs(shade(skin, 0.12)), 0.9), (0.55, skin, 0.0), (1, hexs(shade(skin, -0.25)), 0.9)]))
    # cheeks
    for sx in (-1, 1):
        glow(c, sx * 0.55 * r + turn, 0.45 * r, 0.24 * r, "#ff7a7a", 0.22 + 0.1 * max(0, smile))
    # ---- eyes
    ey = 0.04 * r
    ex = 0.37 * r
    erx, ery = 0.19 * r, (0.24 if who in ("grace", "blessing") else 0.21) * r
    if who in ("grace", "blessing", "eternity"):
        erx *= 1.12
    open_k = 1.0 - max(0.0, min(1.0, blink))
    lid_k = max(-0.15, min(0.9, lid))
    for sx in (-1, 1):
        cx = sx * ex + turn
        oval = skia.Path()
        oval.addOval(skia.Rect.MakeLTRB(cx - erx, ey - ery, cx + erx, ey + ery))
        c.save()
        c.clipPath(oval, skia.ClipOp.kIntersect, True)
        c.drawPaint(P("#fbfbf8"))
        ix = cx + look * 0.07 * r
        circle(c, ix, ey + 0.01 * r, 0.135 * r * (1.08 if mood in ("scared", "surprised") else 1), h["iris"])
        circle(c, ix, ey + 0.01 * r, 0.07 * r, "#0d0806")
        circle(c, ix - 0.045 * r, ey - 0.05 * r, 0.035 * r, "#ffffff")
        # upper lid
        cover = (2 * ery) * max(1 - open_k, (lid_k + 0.15) * 0.45)
        c.drawRect(skia.Rect.MakeLTRB(cx - erx - 1, ey - ery - 1, cx + erx + 1, ey - ery + cover), P(hexs(shade(skin, -0.05))))
        c.restore()
        # lid line
        yl = ey - ery + (2 * ery) * max(1 - open_k, (lid_k + 0.15) * 0.45)
        c.drawLine(cx - erx * 0.95, yl + 0.02 * r, cx + erx * 0.95, yl + 0.02 * r, P("#2a1a12", 0.8, stroke=0.05 * r))
        if h.get("lashes"):
            for k in range(3):
                ax = cx + sx * erx * (0.55 + 0.2 * k)
                c.drawLine(ax, yl, ax + sx * 0.08 * r, yl - 0.07 * r - 0.02 * k * r, P("#1a110c", stroke=0.035 * r))
    # ---- brows
    by = -0.33 * r
    for sx in (-1, 1):
        x0, x1 = sx * 0.16 * r + turn, sx * 0.6 * r + turn
        y0, y1 = by + bi * r, by + bo * r
        pth = skia.Path()
        pth.moveTo(x0, y0)
        pth.quadTo((x0 + x1) / 2, min(y0, y1) - 0.07 * r, x1, y1)
        c.drawPath(pth, P(hexs(shade(hair, 0.05)), stroke=0.085 * r))
    # ---- nose
    nz = skia.Path()
    nz.moveTo(-0.07 * r + turn * 1.3, 0.22 * r)
    nz.quadTo(-0.13 * r + turn * 1.3, 0.42 * r, 0.0 + turn * 1.3, 0.44 * r)
    nz.quadTo(0.1 * r + turn * 1.3, 0.44 * r, 0.11 * r + turn * 1.3, 0.38 * r)
    c.drawPath(nz, P(hexs(shade(skin, -0.28)), 0.9, stroke=0.05 * r))
    # ---- beard (dad)
    if style == "dad":
        bd = skia.Path()
        bd.moveTo(-0.95 * r, 0.2 * r)
        bd.cubicTo(-0.9 * r, 0.9 * r, -0.45 * r, 1.25 * r, 0, 1.27 * r)
        bd.cubicTo(0.45 * r, 1.25 * r, 0.9 * r, 0.9 * r, 0.95 * r, 0.2 * r)
        bd.cubicTo(0.75 * r, 0.6 * r, 0.4 * r, 0.62 * r, 0, 0.62 * r)
        bd.cubicTo(-0.4 * r, 0.62 * r, -0.75 * r, 0.6 * r, -0.95 * r, 0.2 * r)
        fill(c, bd, hair, 0.92)
    # ---- mouth
    my = 0.72 * r
    mw = 0.44 * r * (1.08 if smile > 0.5 else 1.0)
    o = max(0.0, min(1.0, mouth))
    if mood == "surprised" and not talking:
        o = max(o, 0.35)
    mx = turn * 1.1
    cy = my + smile * 0.07 * r
    ky = my - smile * 0.08 * r
    if o < 0.06:
        pth = skia.Path()
        pth.moveTo(mx - mw / 2, ky)
        pth.quadTo(mx, cy + smile * 0.1 * r, mx + mw / 2, ky)
        c.drawPath(pth, P(h["lips"], stroke=0.07 * r))
    else:
        w2 = mw * (0.85 + 0.25 * o) / 2
        top = cy - 0.06 * r - o * 0.04 * r
        bot = cy + o * 0.42 * r
        m = skia.Path()
        m.moveTo(mx - w2, ky)
        m.quadTo(mx, top - smile * 0.02 * r, mx + w2, ky)
        m.quadTo(mx + w2 * 0.6, bot, mx, bot)
        m.quadTo(mx - w2 * 0.6, bot, mx - w2, ky)
        m.close()
        fill(c, m, "#4a1416")
        c.save()
        c.clipPath(m, skia.ClipOp.kIntersect, True)
        c.drawRect(skia.Rect.MakeLTRB(mx - w2, top - 0.1 * r, mx + w2, top + 0.09 * r + o * 0.04 * r), P("#ffffff"))
        ellipse(c, mx, bot + 0.02 * r, w2 * 0.55, 0.14 * r, "#d9606a")
        c.restore()
        c.drawPath(m, P(h["lips"], stroke=0.05 * r))
    if style == "dad":  # mustache
        ms = skia.Path()
        ms.moveTo(mx - 0.32 * r, my - 0.03 * r)
        ms.quadTo(mx, my - 0.2 * r, mx + 0.32 * r, my - 0.03 * r)
        ms.quadTo(mx, my - 0.1 * r, mx - 0.32 * r, my - 0.03 * r)
        fill(c, ms, hair)
    # ---- front hair
    if style == "dad":
        hp = catmull([(-1.03 * r, 0.05 * r), (-1.05 * r, -0.6 * r), (-0.6 * r, -1.2 * r), (0.1 * r, -1.28 * r),
                      (0.75 * r, -1.1 * r), (1.05 * r, -0.55 * r), (1.03 * r, 0.05 * r), (0.88 * r, -0.5 * r),
                      (0.35 * r, -0.72 * r), (-0.3 * r, -0.68 * r), (-0.85 * r, -0.45 * r)])
        fill(c, hp, hair)
    elif style == "mom":
        hp = catmull([(-1.06 * r, 0.6 * r), (-1.1 * r, -0.5 * r), (-0.55 * r, -1.22 * r), (0.2 * r, -1.25 * r),
                      (0.85 * r, -1.0 * r), (1.1 * r, -0.3 * r), (1.08 * r, 0.6 * r), (0.9 * r, -0.2 * r),
                      (0.55 * r, -0.62 * r), (0.0 * r, -0.72 * r), (-0.55 * r, -0.45 * r), (-0.9 * r, -0.1 * r)])
        fill(c, hp, hair)
        fill(c, hp, hair, shader=linear(0, -1.2 * r, 0, 0.6 * r, [(0, "#4a3326", 0.5), (1, hair, 0)]))
    elif style == "eternity":
        hp = catmull([(-1.04 * r, -0.1 * r), (-1.05 * r, -0.7 * r), (-0.7 * r, -1.25 * r), (-0.2 * r, -1.5 * r),
                      (0.25 * r, -1.62 * r), (0.6 * r, -1.45 * r), (0.95 * r, -1.2 * r), (1.08 * r, -0.65 * r),
                      (1.04 * r, -0.1 * r), (0.85 * r, -0.55 * r), (0.4 * r, -0.78 * r), (-0.2 * r, -0.74 * r),
                      (-0.75 * r, -0.55 * r)])
        fill(c, hp, hair)
        # goggles on forehead
        c.drawLine(-1.02 * r, -0.86 * r, 1.02 * r, -0.86 * r, P("#3a3a3a", stroke=0.16 * r, cap="butt"))
        for sx in (-1, 1):
            circle(c, sx * 0.34 * r, -0.88 * r, 0.24 * r, "#555b66")
            circle(c, sx * 0.34 * r, -0.88 * r, 0.17 * r, "#f4a259")
            circle(c, sx * 0.34 * r - 0.05 * r, -0.93 * r, 0.05 * r, "#ffffff", 0.8)
    elif style == "blessing":
        pts = []
        for k in range(15):
            a = math.pi * (1.02 + k / 14 * 0.96)
            pts.append((math.cos(a) * 0.98 * r, math.sin(a) * 1.02 * r - 0.08 * r))
        for (x, y) in pts:
            circle(c, x, y, 0.3 * r, hair)
        fill(c, catmull([(-0.98 * r, -0.2 * r), (-0.7 * r, -0.95 * r), (0, -1.12 * r), (0.7 * r, -0.95 * r),
                         (0.98 * r, -0.2 * r), (0.6 * r, -0.62 * r), (0, -0.7 * r), (-0.6 * r, -0.62 * r)]), hair)
    elif style == "grace":
        hp = catmull([(-1.02 * r, 0.0), (-1.0 * r, -0.65 * r), (-0.55 * r, -1.15 * r), (0.15 * r, -1.2 * r),
                      (0.75 * r, -1.0 * r), (1.03 * r, -0.5 * r), (1.02 * r, 0.0), (0.82 * r, -0.42 * r),
                      (0.45 * r, -0.55 * r), (0.15 * r, -0.62 * r), (-0.15 * r, -0.5 * r), (-0.5 * r, -0.62 * r),
                      (-0.85 * r, -0.4 * r)])
        fill(c, hp, hair)
        for sx in (-1, 1):  # bows
            bx, by2 = sx * 1.02 * r, -0.98 * r
            fill(c, poly([(bx, by2), (bx - 0.3 * r, by2 - 0.2 * r), (bx - 0.3 * r, by2 + 0.2 * r)]), "#ff4f8b")
            fill(c, poly([(bx, by2), (bx + 0.3 * r, by2 - 0.2 * r), (bx + 0.3 * r, by2 + 0.2 * r)]), "#ff4f8b")
            circle(c, bx, by2, 0.09 * r, "#ffd166")
    # ---- glasses
    if h.get("glasses"):
        for sx in (-1, 1):
            circle(c, sx * ex + turn, ey, 0.29 * r, "#ffffff", 0.12)
            circle(c, sx * ex + turn, ey, 0.29 * r, "#2b2b2b", stroke=0.06 * r)
        c.drawLine(-0.1 * r + turn, ey - 0.02 * r, 0.1 * r + turn, ey - 0.02 * r, P("#2b2b2b", stroke=0.05 * r))
        for sx in (-1, 1):
            c.drawLine(sx * (ex + 0.29 * r) + turn, ey - 0.04 * r, sx * 0.97 * r, -0.02 * r, P("#2b2b2b", stroke=0.05 * r))


def draw_human(c, who, t, mouth=0.0, mood="neutral", pose="rest", pose_w=0.0, look=0.0, talking=False,
               blink=0.0, extra=None):
    h = HUMANS[who]
    L, T, r, sh, hip = h["leg"], h["torso"], h["r"], h["sh"], h["hip"]
    breathe = math.sin(t * 1.9 + len(who)) * 0.4
    ysh = -(L + T) + breathe * 0.3
    # legs
    lw = hip * 0.36
    for sx in (-1, 1):
        lx = sx * hip * 0.24
        if h.get("dress"):
            line(c, lx, -L * 0.6, lx, -2, h["skin"], lw * 0.7)
        else:
            line(c, lx, -L + 2, lx, -2.5, h["pants"], lw, cap="butt")
        ellipse(c, lx + sx * 1.0, -1.6, lw * 0.75, 2.6, h["shoes"])
    # torso
    tp = skia.Path()
    tp.moveTo(-hip / 2, -L + 1)
    tp.lineTo(-sh / 2, ysh + 5)
    tp.quadTo(-sh / 2, ysh, -sh / 2 + 5, ysh)
    tp.lineTo(sh / 2 - 5, ysh)
    tp.quadTo(sh / 2, ysh, sh / 2, ysh + 5)
    tp.lineTo(hip / 2, -L + 1)
    tp.close()
    if h.get("dress"):
        dp = skia.Path()
        dp.moveTo(-sh / 2 + 1, ysh + 3)
        dp.quadTo(-sh / 2, ysh, -sh / 2 + 4, ysh)
        dp.lineTo(sh / 2 - 4, ysh)
        dp.quadTo(sh / 2, ysh, sh / 2 - 1, ysh + 3)
        dp.lineTo(hip * 0.85, -L * 0.5)
        dp.quadTo(0, -L * 0.42, -hip * 0.85, -L * 0.5)
        dp.close()
        fill(c, dp, h["shirt"])
        for k in range(5):
            sx = -hip * 0.6 + k * hip * 0.3
            text(c, "★", sx - 1.5, -L * 0.75 + (k % 2) * 4, 4, h["shirt2"], 0.9)
        c.drawLine(-sh / 2 + 2, ysh + T * 0.45, sh / 2 - 2, ysh + T * 0.45, P("#ffffff", 0.7, stroke=1.6))
    else:
        fill(c, tp, h["shirt"])
        fill(c, tp, h["shirt"], shader=linear(-sh / 2, 0, sh / 2, 0, [(0, "#000000", 0.0), (0.7, "#000000", 0.0), (1, "#000000", 0.22)]))
    st = h["style"]
    if st == "dad":
        fill(c, poly([(-4, ysh), (0, ysh + 6), (4, ysh), (6.5, ysh + 4.5), (0, ysh + 8), (-6.5, ysh + 4.5)]), h["shirt2"])
        for k in range(4):
            circle(c, 0, ysh + 10 + k * 5.5, 0.7, h["shirt2"])
    elif st == "mom":
        pth = skia.Path(); pth.moveTo(-4, ysh); pth.quadTo(0, ysh + 9, 4, ysh)
        c.drawPath(pth, P("#f3d36b", stroke=0.5))
        line(c, 0, ysh + 7.5, 0, ysh + 11.5, "#f3d36b", 0.9)
        line(c, -1.5, ysh + 8.8, 1.5, ysh + 8.8, "#f3d36b", 0.9)
    elif st == "eternity":
        rrect(c, -7, -L - 9, 14, 6.5, 2.5, hexs(shade(h["shirt"], -0.15)))
        for sx in (-1, 1):
            line(c, sx * 2.5, ysh + 2, sx * 2.8, ysh + 9, "#e8e8e8", 0.8)
        text(c, "</>", -4.2, ysh + 13, 4.2, h["shirt2"], weight=800, family="JetBrains Mono")
        rrect(c, -hip / 2 - 0.5, -L - 1.5, hip + 1, 3, 1, "#6b4f2a")  # tool belt
        rrect(c, hip / 2 - 5, -L - 1, 4, 5, 1, "#8a6a3a")
    elif st == "blessing":
        fill(c, poly([(-4, ysh), (0, ysh + 7), (4, ysh), (6, ysh + 3), (0, ysh + 9), (-6, ysh + 3)]), h["shirt2"])
        fill(c, poly([(-3, ysh + 4), (0, ysh + 10), (3, ysh + 4), (3.4, -L + 1), (-3.4, -L + 1)]), h["shirt2"], 0.85)
        line(c, 0, ysh + 9, 0, -L + 2, "#c0392b", 2.0)
    # neck
    rrect(c, -r * 0.26, ysh - 4.5, r * 0.52, 6, 2, hexs(shade(h["skin"], -0.12)))
    # arms
    ua, fa = T * 0.56, T * 0.5
    aw = r * 0.44
    hand = aw * 0.62
    arms_front = []
    for side in (1, -1):
        rest = pose_angles("rest", t, side)
        tgt = pose_angles(pose, t, side) if pose != "rest" else rest
        a1, a2 = blend_pose(rest, tgt, pose_w)
        sx0, sy0 = side * (sh / 2 - 2.2), ysh + 3.5
        ex_, ey_ = sx0 + side * math.sin(a1) * ua, sy0 + math.cos(a1) * ua
        hx, hy = ex_ + side * math.sin(a2) * fa, ey_ + math.cos(a2) * fa
        arms_front.append((sx0, sy0, ex_, ey_, hx, hy))
    sl = h["shirt"]
    for (sx0, sy0, ex_, ey_, hx, hy) in arms_front:
        line(c, sx0, sy0, ex_, ey_, sl, aw)
        line(c, ex_, ey_, hx, hy, sl if h["sleeve"] == "long" else h["skin"], aw * (0.92 if h["sleeve"] == "long" else 0.8))
        if h["sleeve"] == "long":
            circle(c, hx, hy, hand, h["skin"])
        else:
            circle(c, hx, hy, hand * 0.95, h["skin"])
        if extra and extra.get("torch") and sx0 > 0:
            rrect(c, hx - 2, hy - 6, 4, 9, 1.2, "#333a44")
    # head
    hy0 = ysh - 2 - 1.18 * r
    c.save()
    bob = -mouth * 0.6 if talking else 0
    c.translate(0, hy0 + bob)
    tilt = (math.sin(t * 2.7 + len(who)) * 2.5 if talking else math.sin(t * 0.9 + len(who)) * 1.2)
    if mood == "sad":
        tilt += 6
    c.rotate(tilt)
    draw_head(c, who, h, t, mouth, mood, look, blink, talking)
    c.restore()


# ------------------------------------------------------------------ animals
def draw_truth(c, t, state="happy", mouth=0.0):
    """Grace's golden puppy, facing right. ~26 units tall."""
    gold, dark, cream = "#e3a64a", "#b9782c", "#f6d9a0"
    growl = state == "growl"
    shake = math.sin(t * 60) * 0.6 if growl else 0
    c.save()
    c.translate(shake, 2 if growl else 0)
    wag = math.sin(t * (18 if not growl else 3)) * (0.6 if not growl else 0.1)
    # tail
    c.save(); c.translate(-13, -15); c.rotate(math.degrees(-0.6 + wag))
    line(c, 0, 0, -2, -10, gold, 3.4)
    c.restore()
    for lx in (-9, -4, 5, 10):
        line(c, lx, -10, lx, -1.5, gold if lx < 0 else hexs(shade(gold, 0.05)), 3.6)
        ellipse(c, lx + 0.6, -1.4, 2.4, 1.4, cream)
    ellipse(c, 0, -14, 15, 8.5, gold)
    ellipse(c, 2, -11, 9, 4.5, cream, 0.6)
    # head
    hx, hy = 13, -24
    c.save(); c.translate(hx, hy)
    if growl:
        c.rotate(8)
    ellipse(c, -6.5, 1.5, 3.6, 7.0, dark, rot=25 if not growl else 55)   # back ear
    circle(c, 0, 0, 9.5, gold)
    ellipse(c, 6.5, 3.5, 6.0, 4.5, cream)
    ellipse(c, 11, 1.6, 2.2, 1.7, "#2b1b12")
    if growl:
        m = skia.Path(); m.moveTo(4, 6); m.lineTo(11, 5); m.lineTo(10, 8); m.lineTo(5, 8.5); m.close()
        fill(c, m, "#5a1a1a")
        for k in range(3):
            fill(c, poly([(5.5 + k * 1.8, 6.0), (6.4 + k * 1.8, 7.8), (7.3 + k * 1.8, 6.0)]), "#ffffff")
        line(c, 0, -4.5, 5, -2.8, "#6b3e15", 1.0)
    else:
        pth = skia.Path(); pth.moveTo(5, 6.2); pth.quadTo(8, 8.5 + mouth * 2, 11, 5.8)
        c.drawPath(pth, P("#5a2d1a", stroke=0.9))
        if state == "happy":
            ellipse(c, 8.2, 8.4 + mouth * 1.5, 1.8, 2.4, "#ff7d8a")
    circle(c, 2.8, -2.2, 2.0, "#1b120c")
    circle(c, 7.2, -2.0, 1.7, "#1b120c")
    circle(c, 2.3, -2.9, 0.65, "#ffffff")
    circle(c, 6.8, -2.7, 0.55, "#ffffff")
    ellipse(c, -2.5, 2.5, 3.5, 7.0, dark, rot=-12 if not growl else -50)  # front ear
    c.restore()
    c.restore()


def draw_selah(c, t, mouth=0.0, alpha=1.0):
    """The glowing guide lamb, facing right. ~34 units tall."""
    bob = math.sin(t * 2.0) * 1.2
    glow(c, 0, -20 + bob, 58 + 4 * math.sin(t * 1.3), "#fff1b8", 0.42 * alpha)
    glow(c, 0, -20 + bob, 30, "#ffffff", 0.35 * alpha)
    for k in range(6):  # sparkles
        a = t * 0.8 + k * 1.047
        rr = 34 + 6 * math.sin(t * 1.7 + k)
        sx, sy = math.cos(a) * rr, -22 + math.sin(a) * rr * 0.55 + bob
        s = 1.2 + 0.8 * math.sin(t * 5 + k)
        fill(c, poly([(sx, sy - s * 2.2), (sx + s * 0.5, sy - s * 0.5), (sx + s * 2.2, sy), (sx + s * 0.5, sy + s * 0.5),
                      (sx, sy + s * 2.2), (sx - s * 0.5, sy + s * 0.5), (sx - s * 2.2, sy), (sx - s * 0.5, sy - s * 0.5)]),
             "#fff7d6", 0.85 * alpha)
    c.save(); c.translate(0, bob)
    for lx in (-9, -4, 4, 9):
        line(c, lx, -12, lx, -1.5 - bob, "#d8c9b4", 2.6)
        ellipse(c, lx, -1.3 - bob, 1.8, 1.2, "#8f7f6c")
    for (x, y, r) in ((-12, -20, 6.5), (-6, -24, 7), (1, -25, 7), (8, -22, 6.5), (-9, -15, 6.5), (-2, -14, 7),
                      (5, -15, 6.5), (11, -17, 5.5), (-14, -15, 5)):
        circle(c, x, y, r, "#ffffff")
        circle(c, x - 1.2, y - 1.5, r * 0.55, "#ffffff")
        circle(c, x, y, r, "#e9dcc6", stroke=0.5)
    # head
    c.save(); c.translate(15, -27)
    c.rotate(math.sin(t * 1.1) * 3)
    ellipse(c, -6.5, -1, 5.2, 2.2, "#f3e2c8", rot=-20)
    ellipse(c, -6.5, -1, 3.2, 1.2, "#f2b8b8", rot=-20)
    ellipse(c, 6.5, -1.2, 5.2, 2.2, "#f3e2c8", rot=20)
    ellipse(c, 0, 1.5, 6.8, 8.2, "#f7ecd9")
    for (x, y, r) in ((-3, -6, 3.2), (0.5, -7, 3.5), (4, -6, 3)):
        circle(c, x, y, r, "#ffffff")
    for sx in (-1, 1):
        circle(c, sx * 2.5, 0.5, 1.5, "#2b1d16")
        circle(c, sx * 2.5 - 0.45, 0.0, 0.5, "#ffffff")
    ellipse(c, 0, 5.2, 1.4, 0.9, "#e79a9a")
    if mouth > 0.1:
        ellipse(c, 0, 7.4, 1.3, 0.5 + mouth * 1.0, "#8d4a4a")
    else:
        pth = skia.Path(); pth.moveTo(-1.4, 6.8); pth.quadTo(0, 7.9, 1.4, 6.8)
        c.drawPath(pth, P("#8d4a4a", stroke=0.5))
    c.restore()
    c.restore()


def draw_drakon(c, t, mouth=0.0, alpha=1.0, eye_glow=1.0):
    """The Great Dragon's head and shoulders, facing left, ~300 units long. Origin = head center."""
    skin, rim = "#1a1430", "#6b3fa0"
    c.saveLayerAlpha(None, int(255 * alpha))
    sway = math.sin(t * 0.7) * 4
    c.translate(0, sway)
    glow(c, 0, 0, 380, "#2a0d3d", 0.55)
    # neck & shoulders
    neck = catmull([(60, 40), (140, 60), (240, 140), (320, 300), (120, 330), (40, 200), (0, 90)])
    fill(c, neck, skin)
    c.drawPath(neck, P(rim, 0.6, stroke=4))
    # spikes along neck
    for k in range(6):
        x, y = 70 + k * 40, 30 + k * 30
        fill(c, poly([(x, y), (x + 18, y - 46 + k * 3), (x + 34, y + 6)]), "#120d22")
        c.drawPath(poly([(x, y), (x + 18, y - 46 + k * 3), (x + 34, y + 6)]), P(rim, 0.5, stroke=2))
    # lower jaw (rotates with speech)
    jaw_open = min(1.0, mouth) * 16 + 2
    c.save()
    c.translate(70, 30)
    c.rotate(-jaw_open)
    jaw = catmull([(0, 0), (-80, 10), (-170, 8), (-215, 20), (-170, 38), (-60, 44), (10, 28)])
    fill(c, jaw, "#140f26")
    c.drawPath(jaw, P(rim, 0.55, stroke=3))
    for k in range(7):
        x = -195 + k * 25
        fill(c, poly([(x, 12), (x + 7, -6), (x + 14, 12)]), "#f1ead8")
    c.restore()
    glow(c, -70, 34, 60 * mouth, "#ff5a1f", 0.6 * mouth)
    # upper head
    head = catmull([(90, -20), (40, -70), (-40, -85), (-130, -62), (-210, -30), (-228, 0), (-200, 18),
                    (-100, 22), (0, 30), (80, 30)])
    fill(c, head, skin)
    fill(c, head, None, shader=linear(0, -90, 0, 30, [(0, "#3b2a5e", 0.9), (1, skin, 0.0)]))
    c.drawPath(head, P(rim, 0.75, stroke=4))
    for k in range(8):
        x = -200 + k * 25
        fill(c, poly([(x, 16), (x + 7, 36), (x + 14, 16)]), "#f1ead8")
    # horns
    for (x, y, dx, dy) in ((30, -70, 70, -120), (-10, -82, 40, -150)):
        hp = poly([(x, y), (x + dx, y + dy), (x + 22, y + 8)])
        fill(c, hp, "#2c2340")
        c.drawPath(hp, P(rim, 0.6, stroke=2.5))
    # brow ridge + nostril smoke
    fill(c, catmull([(-30, -60), (-110, -52), (-90, -40), (-20, -44)]), "#0e0a1a")
    circle(c, -205, -12, 6, "#05030a")
    for k in range(5):
        ph = (t * 0.6 + k * 0.2) % 1.0
        glow(c, -215 - ph * 60, -20 - ph * 70, 14 + ph * 30, "#7c6f8c", 0.35 * (1 - ph))
    # eye
    ex, ey = -70, -45
    glow(c, ex, ey, 70, "#ff3b1f", 0.55 * eye_glow)
    blink = 1.0 if (t % 5.3) < 0.12 else 0.0
    ellipse(c, ex, ey, 24, 13 * (1 - blink) + 0.5, "#ffb41f")
    ellipse(c, ex, ey, 24, 13 * (1 - blink) + 0.5, "#ff6a00", stroke=2)
    if not blink:
        ellipse(c, ex + 2, ey, 3.5, 11, "#120000")
        circle(c, ex - 8, ey - 5, 3, "#ffffff", 0.7)
    c.restore()


def draw_drakon_eyes(c, x, y, size, t, alpha=1.0):
    blink = 1.0 if (t % 4.1) < 0.13 else 0.0
    for sx in (-1, 1):
        ex = x + sx * size * 1.6
        glow(c, ex, y, size * 3.2, "#ff3b1f", 0.45 * alpha)
        ellipse(c, ex, y, size, size * 0.55 * (1 - blink) + 0.3, "#ffb41f", alpha)
        if not blink:
            ellipse(c, ex, y, size * 0.14, size * 0.48, "#140000", alpha)


RAPTOR = {"doubt": "#b8e04a", "fear": "#9b5cff", "pride": "#ff9a2e"}


def draw_raptor(c, who, t, alpha=1.0, mouth=0.0, face=1):
    """Shadow raptor, ~70 units long, origin at feet."""
    eye = RAPTOR[who]
    c.save()
    c.scale(face, 1)
    c.saveLayerAlpha(None, int(255 * alpha))
    bob = math.sin(t * 3 + len(who)) * 1.5
    glow(c, 0, -30, 70, eye, 0.12)
    body = catmull([(-60, -28 + bob), (-30, -40 + bob), (0, -42 + bob), (18, -52 + bob), (30, -66 + bob),
                    (52, -68 + bob), (60, -62 + bob), (40, -56 + bob), (24, -40 + bob), (10, -26 + bob),
                    (-20, -24 + bob), (-50, -22 + bob)])
    fill(c, body, "#100c1c")
    c.drawPath(body, P(eye, 0.45, stroke=1.6))
    for k, lx in enumerate((-4, 8)):
        step = math.sin(t * 6 + k * 3) * 4
        line(c, lx, -28 + bob, lx + step, -2, "#100c1c", 4)
        line(c, lx + step, -2, lx + step + 6, 0, "#100c1c", 3)
    jaw = mouth * 8
    fill(c, poly([(40, -58 + bob), (62, -60 + bob + jaw), (44, -52 + bob)]), "#100c1c")
    glow(c, 47, -64 + bob, 12, eye, 0.8)
    ellipse(c, 47, -64 + bob, 3.5, 2, eye)
    ellipse(c, 47.5, -64 + bob, 0.8, 1.8, "#000000")
    c.restore()
    c.restore()


def draw_echo(c, t, mouth=0.0, flap=0.0):
    """Scarlet macaw on a perch, origin at perch center, ~70 units tall."""
    red, blue, yellow, green = "#e0262f", "#1f6fd1", "#ffcf2e", "#3aa35b"
    rrect(c, -40, -3, 80, 7, 3.5, "#7a5230")
    for k in range(3):  # tail
        ang = 8 + k * 6
        c.save(); c.translate(-2, -14); c.rotate(ang)
        fill(c, catmull([(-3, 0), (3, 0), (4, 40), (0, 56), (-4, 40)]), [red, blue, red][k])
        c.restore()
    body = catmull([(-12, -10), (-14, -32), (-6, -48), (6, -50), (14, -36), (12, -12), (0, -4)])
    fill(c, body, red)
    # wing
    w = flap
    c.save(); c.translate(-6, -38); c.rotate(-10 - 50 * w)
    fill(c, catmull([(0, 0), (-10, 12), (-12, 30), (-4, 44), (4, 30), (6, 10)]), red)
    fill(c, catmull([(-2, 14), (-11, 26), (-6, 42), (2, 30)]), yellow)
    fill(c, catmull([(-4, 26), (-9, 36), (-4, 48), (2, 38)]), blue)
    fill(c, catmull([(-1, 18), (-6, 30), (-2, 36), (3, 26)]), green, 0.8)
    c.restore()
    # head
    c.save(); c.translate(4, -56); c.rotate(math.sin(t * 2.2) * 5)
    circle(c, 0, 0, 13, red)
    ellipse(c, 5, 1, 7, 8, "#f8f1ea")
    for k in range(3):
        line(c, 2, -3 + k * 3, 9, -2 + k * 3, "#c9b9ad", 0.5)
    circle(c, 4, -1, 2.8, "#fff2a8")
    circle(c, 4.3, -1, 1.5, "#111111")
    circle(c, 3.6, -1.7, 0.5, "#ffffff")
    # beak (upper and lower)
    ub = catmull([(9, -6), (20, -6), (24, 4), (18, 10), (16, 3), (10, 2)])
    fill(c, ub, "#efe4d1")
    fill(c, catmull([(20, 4), (24, 4), (19, 11)]), "#2a2a2a")
    c.save(); c.translate(11, 4); c.rotate(mouth * 22)
    fill(c, catmull([(0, 0), (8, 0), (9, 5), (3, 7)]), "#2a2a2a")
    c.restore()
    c.restore()
    for fx in (-4, 4):
        line(c, fx, -6, fx, -1, "#8c8c8c", 2.2)


def draw_eb(c, t, mouth=0.0):
    """Ebenezer the African elephant, facing right, ~140 units tall."""
    g, gd, gl = "#8f97a3", "#6f7783", "#a8b0bb"
    for lx in (-40, -18, 22, 42):
        rrect(c, lx - 10, -55, 20, 55, 8, gd if lx < 0 else g)
        for k in range(3):
            circle(c, lx - 5 + k * 5, -2, 2.2, "#e8e0d0")
    body = catmull([(-70, -60), (-60, -105), (-10, -120), (40, -110), (62, -70), (40, -45), (-40, -45)])
    fill(c, body, g)
    fill(c, body, None, shader=linear(0, -120, 0, -45, [(0, gl, 0.6), (1, gd, 0.5)]))
    line(c, -68, -90, -82, -70, gd, 3)  # tail
    # head
    c.save(); c.translate(62, -108); c.rotate(math.sin(t * 1.1) * 2)
    flap = math.sin(t * 2.3) * 6
    ear = catmull([(-10, -30), (-48 - flap, -40), (-62 - flap, -5), (-50 - flap, 35), (-20, 40), (-5, 10)])
    fill(c, ear, gd)
    fill(c, catmull([(-14, -20), (-44 - flap, -28), (-52 - flap, 0), (-42 - flap, 26), (-18, 28)]), "#c99aa0", 0.5)
    fill(c, catmull([(-20, -32), (12, -42), (36, -20), (40, 10), (24, 30), (-10, 28), (-24, 0)]), g)
    # trunk
    sway = math.sin(t * 1.6) * 10
    tp = [(30, 10), (44, 34), (48, 62 + sway * 0.2), (56 + sway, 86), (70 + sway * 1.4, 92)]
    c.drawPath(catmull(tp, closed=False), P(g, stroke=16))
    c.drawPath(catmull(tp, closed=False), P(gd, 0.4, stroke=16))
    for k in range(6):
        x = lerp(36, 56 + sway, k / 6)
        y = lerp(24, 82, k / 6)
        line(c, x - 6, y, x + 6, y + 1, gd, 1.0)
    fill(c, catmull([(22, 24), (40, 44), (52, 40), (30, 20)]), "#f3ecdc")  # tusk
    if mouth > 0.05:
        ellipse(c, 18, 30, 6, 2 + mouth * 6, "#7a3d45")
    else:
        pth = skia.Path(); pth.moveTo(10, 28); pth.quadTo(18, 34, 24, 28)
        c.drawPath(pth, P("#5a4a4a", stroke=1.5))
    circle(c, 14, -8, 5, "#2a1d16")
    circle(c, 12.5, -9.5, 1.6, "#ffffff")
    for k in range(3):
        line(c, 9 + k * 3, -13, 8 + k * 3, -16.5, "#2a1d16", 0.9)
    c.restore()


def draw_kami(c, t, hue_shift=0.0, rainbow=False):
    """Kami the panther chameleon on a branch; origin at branch center, ~110 units long."""
    rrect(c, -90, -4, 180, 10, 5, "#6b4a2b")
    if rainbow:
        hues = ["#ff4d4d", "#ff9f1c", "#ffe14d", "#3ddc84", "#2fa4ff", "#6c5ce7", "#d16bff"]
        base = hues[int(t * 1.6) % 7]
        nxt = hues[(int(t * 1.6) + 1) % 7]
        body = hexs(mixc(base, nxt, (t * 1.6) % 1.0))
    else:
        body = "#3ddc84"
    dark = hexs(shade(body, -0.3))
    # tail spiral
    c.drawPath(catmull([(-30, -14), (-55, -10), (-70, 4), (-64, 18), (-52, 16), (-52, 8)], closed=False), P(body, stroke=7))
    # legs
    for lx in (-22, 18):
        line(c, lx, -16, lx - 4, 0, dark, 5)
    bd = catmull([(-34, -16), (-20, -34), (10, -40), (36, -30), (44, -18), (20, -10), (-20, -8)])
    fill(c, bd, body)
    for k in range(5):
        circle(c, -22 + k * 12, -22 - (k % 2) * 6, 3.2, dark, 0.6)
    # head with casque
    fill(c, catmull([(32, -34), (40, -52), (60, -44), (70, -26), (58, -16), (40, -18)]), body)
    line(c, 46, -22, 66, -24, dark, 1.5)
    # turret eye
    ex, ey = 52, -34
    circle(c, ex, ey, 8, dark)
    circle(c, ex, ey, 6, body)
    for rr in (4.5, 3):
        circle(c, ex, ey, rr, dark, stroke=0.8)
    px = ex + math.sin(t * 1.3) * 2.5
    circle(c, px, ey + math.cos(t * 0.9) * 1.5, 1.8, "#111111")


def draw_pear(c, t, ripe=1.0, mouth=0.0):
    """Peace the pear, hanging; origin = top of stem. ~40 units."""
    col_ = hexs(mixc("#7fbf3f", "#f2c335", ripe))
    line(c, 0, 0, 1, 8, "#6b4a2b", 2)
    fill(c, catmull([(2, 4), (14, -2), (20, 4), (10, 8)]), "#4caf50")
    sw = math.sin(t * 1.5) * 4
    c.save(); c.rotate(sw)
    pear = catmull([(0, 8), (8, 14), (11, 24), (18, 34), (16, 46), (0, 52), (-16, 46), (-18, 34), (-11, 24), (-8, 14)])
    fill(c, pear, col_)
    fill(c, pear, None, shader=radial(-6, 30, 26, [(0, "#ffffff", 0.35), (1, "#ffffff", 0)]))
    glow(c, 0, 34, 36 * ripe, "#fff3b0", 0.35 * ripe)
    for sx in (-1, 1):
        circle(c, sx * 5, 32, 1.9, "#2b1d16")
        circle(c, sx * 5 - 0.5, 31.4, 0.6, "#ffffff")
        glow(c, sx * 9, 37, 3.5, "#ff7a7a", 0.4)
    if mouth > 0.08:
        ellipse(c, 0, 39, 3, 1 + 2.4 * mouth, "#7a2d2d")
    else:
        pth = skia.Path(); pth.moveTo(-3, 38); pth.quadTo(0, 41, 3, 38)
        c.drawPath(pth, P("#7a2d2d", stroke=0.9))
    c.restore()


# ------------------------------------------------------------------ Ark Crew portraits (head & shoulders, ~100 units)
def portrait(c, who, t, mouth=0.0):
    m = max(0.0, min(1.0, mouth))

    def eyes(x0, x1, y, r=4.0, iris="#1b120c"):
        for x in (x0, x1):
            circle(c, x, y, r, "#ffffff")
            circle(c, x + 0.6, y + 0.4, r * 0.62, iris)
            circle(c, x - r * 0.25, y - r * 0.3, r * 0.22, "#ffffff")

    def blinky(x0, x1, y, r):
        if (t % 4.4) < 0.12:
            for x in (x0, x1):
                line(c, x - r, y, x + r, y, "#1b120c", 1.4)
        else:
            eyes(x0, x1, y, r)

    if who == "pemba":
        fill(c, catmull([(-34, 60), (-36, 10), (-26, -30), (0, -44), (26, -30), (36, 10), (34, 60)]), "#1c2230")
        fill(c, catmull([(-20, 60), (-22, 10), (-12, -14), (0, -18), (12, -14), (22, 10), (20, 60)]), "#f7f7f2")
        glow(c, -14, -6, 10, "#ffb733", 0.6)
        glow(c, 14, -6, 10, "#ffb733", 0.6)
        blinky(-9, 9, -20, 4.2)
        fill(c, catmull([(-5, -10), (5, -10), (0, 4 + m * 3)]), "#ff8c1a")
        if m > 0.1:
            line(c, -3, -6, 3, -6, "#7a3d00", 1.2)
    elif who == "olive":
        fill(c, catmull([(-36, 60), (-38, 0), (-30, -36), (-18, -50), (0, -40), (18, -50), (30, -36), (38, 0), (36, 60)]), "#8a6440")
        for k in range(6):
            line(c, -18 + k * 7, 20 + (k % 2) * 6, -14 + k * 7, 26 + (k % 2) * 6, "#5e4129", 1.5)
        for sx in (-1, 1):
            circle(c, sx * 13, -16, 13, "#e9d6b2")
            circle(c, sx * 13, -16, 8, "#ffb21f")
            circle(c, sx * 13, -16, 4.6, "#111111")
            circle(c, sx * 13 - 2, -18, 1.4, "#ffffff")
        fill(c, catmull([(-4, -6), (4, -6), (0, 4 + m * 2)]), "#4a3a2a")
    elif who == "zeke":
        fill(c, catmull([(-30, 60), (-24, -10), (-20, -40), (-6, -60), (8, -58), (20, -36), (26, 10), (30, 60)]), "#ffffff")
        for k in range(8):
            y = -50 + k * 13
            c.drawPath(catmull([(-28, y), (-4, y + 4), (26, y - 2)], closed=False), P("#121212", stroke=5))
        fill(c, catmull([(-10, -30), (14, -30), (20, 0), (0, 10), (-16, 0)]), "#f5f5f5")
        ellipse(c, 2, 2, 14, 10, "#2b2b2b")
        for sx in (-1, 1):
            ellipse(c, sx * 22, -58, 5, 12, "#ffffff", rot=sx * 20)
            ellipse(c, sx * 22, -58, 2.5, 7, "#2b2b2b", rot=sx * 20)
        blinky(-10, 12, -26, 4.2)
        if m > 0.08:
            ellipse(c, 2, 6, 6, 1.5 + 4 * m, "#7a2d2d")
        for k in range(5):
            line(c, -6 + k * 3, -64, -8 + k * 3, -74, "#121212", 2.4)
    elif who == "mei":
        circle(c, 0, 30, 42, "#f7f7f2")
        for sx in (-1, 1):
            circle(c, sx * 40, 50, 16, "#1c1c1c")
            circle(c, sx * 24, -36, 11, "#1c1c1c")
        circle(c, 0, -8, 34, "#ffffff")
        for sx in (-1, 1):
            ellipse(c, sx * 13, -12, 8, 10, "#1c1c1c", rot=sx * -25)
        blinky(-12, 12, -12, 3.4)
        ellipse(c, 0, 4, 5, 3.5, "#1c1c1c")
        if m > 0.08:
            ellipse(c, 0, 12, 5, 1.5 + 4 * m, "#b04a5a")
        else:
            pth = skia.Path(); pth.moveTo(-5, 10); pth.quadTo(0, 14, 5, 10)
            c.drawPath(pth, P("#1c1c1c", stroke=1.4))
        line(c, 30, 30, 40, -40, "#6fae3a", 5)
        for k in range(3):
            ellipse(c, 44, -30 + k * 14, 10, 3.5, "#86c64e", rot=-30)
    elif who == "joey":
        fill(c, catmull([(-30, 60), (-24, 0), (-14, -30), (14, -30), (24, 0), (30, 60)]), "#c98a4b")
        fill(c, catmull([(-16, 60), (-14, 20), (14, 20), (16, 60)]), "#e8c294")
        for sx in (-1, 1):
            fill(c, catmull([(sx * 10, -40), (sx * 22, -80), (sx * 28, -76), (sx * 18, -34)]), "#c98a4b")
            fill(c, catmull([(sx * 13, -44), (sx * 22, -74), (sx * 24, -72), (sx * 17, -42)]), "#f2b8a8")
        circle(c, 0, -26, 22, "#c98a4b")
        ellipse(c, 0, -14, 12, 10, "#e8c294")
        blinky(-9, 9, -30, 4.0)
        ellipse(c, 0, -18, 4, 3, "#2b1d16")
        if m > 0.08:
            ellipse(c, 0, -8, 4, 1 + 3.5 * m, "#7a2d2d")
    elif who == "soar":
        fill(c, catmull([(-38, 60), (-30, 0), (-10, -16), (10, -16), (30, 0), (38, 60)]), "#4a2f1d")
        circle(c, 0, -30, 26, "#ffffff")
        fill(c, catmull([(10, -36), (34, -34), (40, -20), (30, -10), (24, -22), (12, -22)]), "#ffcc2e")
        c.save(); c.translate(16, -20); c.rotate(m * 15)
        fill(c, catmull([(0, 0), (16, 0), (10, 6)]), "#e0a800")
        c.restore()
        circle(c, 4, -36, 4.2, "#ffe066")
        circle(c, 5, -36, 2.2, "#111111")
        line(c, -4, -42, 10, -42, "#9a9a9a", 2.4)
    elif who == "dusty":
        fill(c, catmull([(-34, 60), (-28, 0), (-14, -20), (14, -20), (28, 0), (34, 60)]), "#8d8279")
        for sx in (-1, 1):
            fill(c, catmull([(sx * 8, -50), (sx * 20, -96), (sx * 28, -92), (sx * 18, -46)]), "#8d8279")
            fill(c, catmull([(sx * 11, -54), (sx * 20, -88), (sx * 23, -86), (sx * 17, -52)]), "#d9b8b0")
        fill(c, catmull([(-20, -50), (20, -50), (24, -10), (14, 14), (-14, 14), (-24, -10)]), "#9c9188")
        ellipse(c, 0, 6, 16, 12, "#d8d2c8")
        for sx in (-1, 1):
            ellipse(c, sx * 6, 4, 2.2, 3, "#3b302a")
        blinky(-11, 11, -28, 4.4)
        if m > 0.08:
            ellipse(c, 0, 13, 7, 1 + 3 * m, "#5a2d2d")
        for k in range(5):
            line(c, -6 + k * 3, -52, -5 + k * 3, -64, "#3b302a", 2.2)
    elif who == "echo":
        c.save(); c.translate(-6, 50); c.scale(1.5, 1.5)
        draw_echo(c, t, mouth=m)
        c.restore()


def draw_raptor_window(c, x, y, t, alpha):
    """three pairs of glowing raptor eyes"""
    for k, (who, dx, dy) in enumerate((("doubt", -60, 20), ("fear", 0, 46), ("pride", 62, 14))):
        bl = 1.0 if ((t + k * 1.3) % 3.7) < 0.12 else 0.0
        for sx in (-1, 1):
            ex = x + dx + sx * 9
            glow(c, ex, y + dy, 18, RAPTOR[who], 0.5 * alpha)
            ellipse(c, ex, y + dy, 5, 3 * (1 - bl) + 0.3, RAPTOR[who], alpha)
