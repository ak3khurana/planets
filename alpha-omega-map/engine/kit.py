"""Drawing kit for the v2 renderer: colours, paints, shapes, fonts, easing, noise.

Everything is drawn with Skia in plain Python. Coordinates are pixels unless a
caller has scaled the canvas."""
import functools
import math
import os

import skia

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.path.join(ROOT, "assets", "fonts")

# ------------------------------------------------------------------ colour


@functools.lru_cache(maxsize=8192)
def _rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def rgb(h):
    return _rgb(h) if isinstance(h, str) else tuple(h)


def col(h, a=1.0):
    r, g, b = rgb(h)
    return skia.Color(int(r), int(g), int(b), max(0, min(255, int(a * 255))))


def mixc(h1, h2, t):
    a, b = rgb(h1), rgb(h2)
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def hexs(c):
    return "#%02x%02x%02x" % tuple(int(v) for v in rgb(c))


def shade(h, k):
    """k<0 darker, k>0 lighter (0..1)."""
    return mixc(h, "#000000" if k < 0 else "#ffffff", abs(k))


def tint(h, toward, k):
    return mixc(h, toward, k)


def hsv(h, s, v):
    import colorsys
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, max(0, min(1, s)), max(0, min(1, v)))
    return (int(r * 255), int(g * 255), int(b * 255))


# ------------------------------------------------------------------ paint


def P(c="#000000", a=1.0, stroke=None, cap="round", shader=None, blur=None, blend=None, join="round"):
    p = skia.Paint(AntiAlias=True)
    if c is None:
        c = "#000000"
    p.setColor(col(c, a) if not isinstance(c, int) else c)
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(stroke)
        p.setStrokeCap({"round": skia.Paint.kRound_Cap, "butt": skia.Paint.kButt_Cap,
                        "square": skia.Paint.kSquare_Cap}[cap])
        p.setStrokeJoin(skia.Paint.kRound_Join if join == "round" else skia.Paint.kMiter_Join)
    if shader is not None:
        p.setShader(shader)
        p.setAlphaf(max(0.0, min(1.0, a)))
    if blur:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    if blend is not None:
        p.setBlendMode(blend)
    return p


ADD = skia.BlendMode.kPlus
SCREEN = skia.BlendMode.kScreen
MULT = skia.BlendMode.kMultiply
SRCATOP = skia.BlendMode.kSrcATop
DSTOUT = skia.BlendMode.kDstOut
OVERLAY = skia.BlendMode.kOverlay
SOFT = skia.BlendMode.kSoftLight


def radial(x, y, r, stops):
    """stops: list of (pos, hex, alpha)"""
    return skia.GradientShader.MakeRadial(skia.Point(x, y), max(r, 0.01), [col(h, a) for _, h, a in stops],
                                          [p for p, _, _ in stops])


def linear(x0, y0, x1, y1, stops):
    if abs(x1 - x0) + abs(y1 - y0) < 1e-6:
        y1 = y0 + 1
    return skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x1, y1)],
                                          [col(h, a) for _, h, a in stops], [p for p, _, _ in stops])


def glow(c, x, y, r, h="#ffe9a8", a=1.0, core=0.0, blend=None):
    if r <= 0 or a <= 0:
        return
    c.drawCircle(x, y, r, P(shader=radial(x, y, r, [(0, h, a), (max(core, 0.001), h, a * 0.8), (1, h, 0)]),
                            blend=blend))


# ------------------------------------------------------------------ shapes


def ellipse(c, x, y, rx, ry, color, a=1.0, rot=0.0, stroke=None, shader=None):
    p = P(color, a, stroke, shader=shader)
    if rot:
        c.save(); c.translate(x, y); c.rotate(math.degrees(rot))
        c.drawOval(skia.Rect.MakeLTRB(-rx, -ry, rx, ry), p)
        c.restore()
    else:
        c.drawOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry), p)


def oval_path(x, y, rx, ry):
    p = skia.Path()
    p.addOval(skia.Rect.MakeLTRB(x - rx, y - ry, x + rx, y + ry))
    return p


def circle(c, x, y, r, color, a=1.0, stroke=None, shader=None):
    c.drawCircle(x, y, r, P(color, a, stroke, shader=shader))


def line(c, x0, y0, x1, y1, color, w, a=1.0, cap="round"):
    c.drawLine(x0, y0, x1, y1, P(color, a, stroke=w, cap=cap))


def rrect(c, x, y, w, h, r, color, a=1.0, stroke=None, shader=None):
    c.drawRoundRect(skia.Rect.MakeXYWH(x, y, w, h), r, r, P(color, a, stroke, shader=shader))


def catmull(pts, closed=True, tension=1.0):
    p = skia.Path()
    n = len(pts)
    if n < 2:
        return p
    p.moveTo(*pts[0])
    segs = n if closed else n - 1
    k = 6.0 / tension
    for i in range(segs):
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / k, p1[1] + (p2[1] - p0[1]) / k)
        c2 = (p2[0] - (p3[0] - p1[0]) / k, p2[1] - (p3[1] - p1[1]) / k)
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


def fill(c, path, color, a=1.0, shader=None, stroke=None, blur=None):
    c.drawPath(path, P(color, a, stroke=stroke, shader=shader, blur=blur))


def outlined(c, path, color, outline, width, a=1.0, shader=None):
    """Fill + soft coloured outline (outline drawn first, outside the fill)."""
    if width > 0:
        c.drawPath(path, P(outline, a, stroke=width * 2))
    c.drawPath(path, P(color, a, shader=shader))


def limb(c, pts, width, color, outline=None, ow=0.0, a=1.0):
    """Round-capped poly-line limb (arm/leg/tail) with optional outline."""
    p = skia.Path()
    p.moveTo(*pts[0])
    if len(pts) == 3:
        p.quadTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]) if False else None
    for q in pts[1:]:
        p.lineTo(*q)
    if outline and ow > 0:
        c.drawPath(p, P(outline, a, stroke=width + 2 * ow))
    c.drawPath(p, P(color, a, stroke=width))


def tapered(c, pts, w0, w1, color, outline=None, ow=0.0, a=1.0):
    """Smooth tapered stroke through pts (width w0 -> w1)."""
    n = len(pts)
    if n < 2:
        return
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        if i == 0:
            dx, dy = pts[1][0] - x, pts[1][1] - y
        elif i == n - 1:
            dx, dy = x - pts[i - 1][0], y - pts[i - 1][1]
        else:
            dx, dy = pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L, dx / L
        w = (w0 + (w1 - w0) * i / (n - 1)) / 2
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    path = catmull(left + right[::-1], closed=True)
    if outline and ow > 0:
        c.drawPath(path, P(outline, a, stroke=2 * ow))
    c.drawPath(path, P(color, a))
    # round caps
    c.drawCircle(pts[0][0], pts[0][1], w0 / 2, P(color, a))
    c.drawCircle(pts[-1][0], pts[-1][1], w1 / 2, P(color, a))


def clip_draw(c, path, fn):
    c.save()
    c.clipPath(path, skia.ClipOp.kIntersect, True)
    fn()
    c.restore()


def rot(x, y, a):
    ca, sa = math.cos(a), math.sin(a)
    return x * ca - y * sa, x * sa + y * ca


# ------------------------------------------------------------------ text

_FONT_FILES = {
    "Fredoka": "Fredoka[wdth,wght].ttf",
    "Baloo": "Baloo2[wght].ttf",
    "Lora": "Lora[wght].ttf",
    "LoraI": "Lora-Italic[wght].ttf",
    "Lucky": "LuckiestGuy-Regular.ttf",
}


def _tag(s):
    return (ord(s[0]) << 24) | (ord(s[1]) << 16) | (ord(s[2]) << 8) | ord(s[3])


@functools.lru_cache(maxsize=64)
def typeface(family="Fredoka", weight=600):
    fn = _FONT_FILES.get(family)
    if fn:
        tf = skia.Typeface.MakeFromFile(os.path.join(FONT_DIR, fn))
        try:
            axes = {a.tag for a in tf.getVariationDesignParameters()}
        except Exception:
            axes = set()
        if _tag("wght") in axes:
            VP = skia.FontArguments.VariationPosition
            pos = VP(VP.Coordinates([VP.Coordinate(_tag("wght"), float(weight))]))
            fa = skia.FontArguments()
            fa.setVariationDesignPosition(pos)
            tf = tf.makeClone(fa)
        return tf
    return skia.Typeface(family, skia.FontStyle(weight, 5, skia.FontStyle.kUpright_Slant))


@functools.lru_cache(maxsize=512)
def font(size, weight=600, family="Fredoka"):
    f = skia.Font(typeface(family, weight), size)
    f.setSubpixel(True)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    return f


def text_w(s, size, weight=600, family="Fredoka"):
    return font(size, weight, family).measureText(s)


def text(c, s, x, y, size, color="#ffffff", a=1.0, align="left", weight=600, family="Fredoka",
         shadow=None, outline=None, shader=None):
    f = font(size, weight, family)
    w = f.measureText(s)
    if align == "center":
        x -= w / 2
    elif align == "right":
        x -= w
    if shadow:
        c.drawString(s, x + shadow * 0.3, y + shadow, f, P("#000000", a * 0.35, blur=max(1.0, shadow * 0.6)))
    if outline:
        c.drawString(s, x, y, f, P(outline[0], a, stroke=outline[1]))
    c.drawString(s, x, y, f, P(color, a, shader=shader))
    return w


def wrap(s, size, maxw, weight=600, family="Fredoka"):
    f = font(size, weight, family)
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


# ------------------------------------------------------------------ easing & motion


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def smoother(x):
    x = clamp(x)
    return x * x * x * (x * (x * 6 - 15) + 10)


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_in(x):
    x = clamp(x)
    return x ** 3


def back_out(x, s=1.70158):
    x = clamp(x) - 1
    return x * x * ((s + 1) * x + s) + 1


def elastic_out(x):
    x = clamp(x)
    if x in (0.0, 1.0):
        return x
    return 2 ** (-10 * x) * math.sin((x * 10 - 0.75) * (2 * math.pi / 3)) + 1


def lerp(a, b, t):
    return a + (b - a) * t


def remap(x, a, b, c_, d):
    return c_ + (d - c_) * clamp((x - a) / (b - a) if b != a else 1.0)


def window(t, t0, t1, fin=0.3, fout=0.3):
    """0 -> 1 -> 0 envelope over [t0, t1] with smooth edges."""
    if t <= t0 or t >= t1:
        return 0.0
    return smooth((t - t0) / max(fin, 1e-3)) * smooth((t1 - t) / max(fout, 1e-3))


def _hash(i, seed=0):
    x = (i * 374761393 + seed * 668265263) & 0xFFFFFFFF
    x = ((x ^ (x >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((x ^ (x >> 16)) & 0xFFFFFF) / float(0xFFFFFF)


def rand(i, seed=0):
    return _hash(int(i), seed)


def noise(t, seed=0):
    """Smooth 1-D value noise in [-1, 1]."""
    i = math.floor(t)
    f = t - i
    a, b = _hash(i, seed), _hash(i + 1, seed)
    return (a + (b - a) * smoother(f)) * 2 - 1


def fbm(t, seed=0):
    return 0.6 * noise(t, seed) + 0.3 * noise(t * 2.1, seed + 7) + 0.1 * noise(t * 4.3, seed + 13)


def spring_step(x, v, target, dt, freq=4.0, damp=0.7):
    """Damped spring integration, sub-stepped so stiff springs stay stable."""
    w = 2 * math.pi * freq
    n = max(1, int(math.ceil(w * dt / 0.25)))
    h = dt / n
    for _ in range(n):
        a = w * w * (target - x) - 2 * damp * w * v
        v += a * h
        x += v * h
    return x, v
