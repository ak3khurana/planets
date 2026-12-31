"""Drawing helpers on top of skia: colours, paints, shapes, gradients, glow, text."""
import math
import os
from functools import lru_cache

import skia

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FONT_DIR = os.path.join(ROOT, "assets", "fonts")
W, H = 1920, 1080


def hexc(h, a=1.0):
    h = h.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if _GRADE is not None or _PRE is not None:
        r, g, b = _graded(r, g, b)
    return skia.Color(r, g, b, int(max(0, min(1, a)) * 255))


def rgb(r, g, b, a=1.0):
    r, g, b = int(r), int(g), int(b)
    if _GRADE is not None or _PRE is not None:
        r, g, b = _graded(r, g, b)
    return skia.Color(r, g, b, int(max(0, min(1, a)) * 255))


# ------------------------------------------------------------------ ENGINE 4: the warm grade
# Every colour the engine draws (scenes, characters, props, cards, text, glows, gradients) is made by
# hexc() / rgb(), so the five-season look grades colour at its source: each distinct colour is
# transformed once and cached, which costs nothing per pixel (a full-frame skia filter pass costs
# 12-65 ms a frame). _GRADE is the global grade (set per episode by render.Renderer); _PRE is an extra
# palette step used only while painting the background sets (settings.build). Both None = old look.
_GRADE = None
_PRE = None
_XCACHE = {}


def _graded(r, g, b):
    k = (r, g, b, _PRE, _GRADE)
    v = _XCACHE.get(k)
    if v is None:
        v = (r, g, b)
        if _PRE is not None:
            v = _PRE(*v)
        if _GRADE is not None:
            v = _GRADE(*v)
        if len(_XCACHE) > 200000:
            _XCACHE.clear()
        _XCACHE[k] = v
    return v


def set_grade(fn):
    """Install (or, with None, remove) the global per-colour grade."""
    global _GRADE
    _GRADE = fn


def set_pre(fn):
    """Install the set-painting palette step; returns the previous one (to restore)."""
    global _PRE
    prev, _PRE = _PRE, fn
    return prev


def _smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def to_hsv(r, g, b):
    """0..1 floats -> (hue in degrees, s, v)."""
    mx, mn = max(r, g, b), min(r, g, b)
    d = mx - mn
    if mx <= 0 or d <= 1e-9:
        return 0.0, 0.0, mx
    if mx == r:
        h = ((g - b) / d) % 6
    elif mx == g:
        h = (b - r) / d + 2
    else:
        h = (r - g) / d + 4
    return h * 60.0, d / mx, mx


def from_hsv(h, s, v):
    h = (h % 360) / 60.0
    i = int(h) % 6
    f = h - int(h)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    return [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][i]


WARM_LIFT = (9 / 255, 7 / 255, 8 / 255)          # blacks lifted a touch, toward a warm brown-violet
WARM_WHITE = (251 / 255, 248 / 255, 240 / 255)   # whites roll off to a soft warm cream, never pure white


def warm_grade(r, g, b):
    """The ENGINE 4 grade (docs/SEASONS_PLAN.md §3). Saturation drives arousal and brightness drives
    pleasantness (Valdez & Mehrabian 1994), so: a 'vibrance-down' that takes up to ~24% of the chroma
    out of vivid colours (neon blues, greens and magentas most; skin-like warm oranges and honey
    least; pale and dark colours hardly at all), then a slightly warm white balance, blacks lifted a
    touch, and no pure white. 0..255 ints in and out."""
    r, g, b = r / 255.0, g / 255.0, b / 255.0
    h, s, v = to_hsv(r, g, b)
    if s > 0.0:
        d = min(abs(h - 28.0), 360.0 - abs(h - 28.0))      # hue distance from skin / honey orange
        protect = 1.0 - _smooth(18.0, 62.0, d)
        amt = 0.24 * (1.0 - 0.6 * protect) * _smooth(0.22, 0.92, s) * (0.45 + 0.55 * _smooth(0.2, 0.75, v))
        y = 0.2126 * r + 0.7152 * g + 0.0722 * b
        k = 1.0 - amt
        r, g, b = y + (r - y) * k, y + (g - y) * k, y + (b - y) * k
    out = []
    for c_, lo, hi in zip((r, g, b), WARM_LIFT, WARM_WHITE):
        c_ = min(1.0, max(0.0, c_))
        out.append(int(round(255 * (lo + (hi - lo) * c_))))
    return tuple(out)


def mix(c1, c2, t):
    """Mix two '#rrggbb' strings -> '#rrggbb'."""
    a = [int(c1.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    b = [int(c2.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    m = [round(a[i] + (b[i] - a[i]) * t) for i in range(3)]
    return "#%02x%02x%02x" % tuple(m)


def shade(c, f):
    """f<0 darker, f>0 lighter."""
    return mix(c, "#000000", -f) if f < 0 else mix(c, "#ffffff", f)


def with_alpha(col, a):
    return skia.ColorSetA(col, int(max(0, min(1, a)) * 255))


def fill(color=None, shader=None, alpha=1.0, blend=None, aa=True, blur=0):
    p = skia.Paint(AntiAlias=aa)
    if shader is not None:
        p.setShader(shader)
        if alpha < 1:
            p.setAlphaf(alpha)
    else:
        c = hexc(color, alpha) if isinstance(color, str) else color
        p.setColor(c)
    if blend is not None:
        p.setBlendMode(blend)
    if blur > 0:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def stroke(color, width, alpha=1.0, cap=skia.Paint.kRound_Cap, join=skia.Paint.kRound_Join, blur=0):
    p = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=width)
    p.setColor(hexc(color, alpha) if isinstance(color, str) else color)
    p.setStrokeCap(cap)
    p.setStrokeJoin(join)
    if blur > 0:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def lin(x0, y0, x1, y1, colors, pos=None):
    cols = [hexc(c) if isinstance(c, str) else c for c in colors]
    return skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x1, y1)], cols, pos)


def rad(cx, cy, r, colors, pos=None):
    cols = [hexc(c) if isinstance(c, str) else c for c in colors]
    return skia.GradientShader.MakeRadial(skia.Point(cx, cy), max(1, r), cols, pos)


def ellipse(cx, cy, rx, ry):
    return skia.Rect.MakeLTRB(cx - rx, cy - ry, cx + rx, cy + ry)


def oval_path(cx, cy, rx, ry):
    p = skia.Path()
    p.addOval(ellipse(cx, cy, rx, ry))
    return p


def rrect_path(x, y, w, h, r):
    p = skia.Path()
    p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r))
    return p


def poly(points, close=True):
    p = skia.Path()
    p.moveTo(*points[0])
    for pt in points[1:]:
        p.lineTo(*pt)
    if close:
        p.close()
    return p


def smooth_closed(points, tension=0.5):
    """Closed Catmull-Rom spline through points -> cubic path."""
    n = len(points)
    p = skia.Path()
    p.moveTo(*points[0])
    for i in range(n):
        p0 = points[(i - 1) % n]
        p1 = points[i]
        p2 = points[(i + 1) % n]
        p3 = points[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) * tension / 3, p1[1] + (p2[1] - p0[1]) * tension / 3)
        c2 = (p2[0] - (p3[0] - p1[0]) * tension / 3, p2[1] - (p3[1] - p1[1]) * tension / 3)
        p.cubicTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
    p.close()
    return p


def smooth_open(points, tension=0.5):
    n = len(points)
    p = skia.Path()
    p.moveTo(*points[0])
    for i in range(n - 1):
        p0 = points[max(0, i - 1)]
        p1 = points[i]
        p2 = points[i + 1]
        p3 = points[min(n - 1, i + 2)]
        c1 = (p1[0] + (p2[0] - p0[0]) * tension / 3, p1[1] + (p2[1] - p0[1]) * tension / 3)
        c2 = (p2[0] - (p3[0] - p1[0]) * tension / 3, p2[1] - (p3[1] - p1[1]) * tension / 3)
        p.cubicTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
    return p


def blob(cx, cy, rx, ry, n=10, wobble=0.0, seed=0, phase=0.0):
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        w = 1 + wobble * math.sin(a * 3 + seed * 1.7 + phase) * 0.5 + wobble * math.cos(a * 5 + seed) * 0.3
        pts.append((cx + math.cos(a) * rx * w, cy + math.sin(a) * ry * w))
    return smooth_closed(pts)


def shaded_fill(canvas, path, base, light_dx=-0.35, light_dy=-0.4, rim=0.22, hi=0.28):
    """Fill a path with a soft 3D radial shade based on its bounds."""
    b = path.getBounds()
    cx, cy = b.centerX(), b.centerY()
    r = max(b.width(), b.height()) * 0.75
    lx, ly = cx + light_dx * b.width(), cy + light_dy * b.height()
    sh = rad(lx, ly, r * 1.25, [shade(base, hi), base, shade(base, -rim)], [0.0, 0.55, 1.0])
    canvas.drawPath(path, fill(shader=sh))


def outline(canvas, path, color, width=4.0, alpha=0.9):
    canvas.drawPath(path, stroke(color, width, alpha))


def glow(canvas, cx, cy, r, color, alpha=0.6, blend=skia.BlendMode.kScreen):
    c0 = hexc(color, alpha)
    c1 = hexc(color, 0)
    p = skia.Paint(AntiAlias=True)
    p.setShader(skia.GradientShader.MakeRadial(skia.Point(cx, cy), max(1, r), [c0, with_alpha(c0, alpha * 0.35), c1], [0, 0.4, 1]))
    if blend is not None:
        p.setBlendMode(blend)
    canvas.drawCircle(cx, cy, r, p)


def soft_shadow(canvas, cx, cy, rx, ry, alpha=0.25):
    p = skia.Paint(AntiAlias=True)
    p.setShader(rad(cx, cy, rx, [rgb(30, 20, 40, alpha), rgb(30, 20, 40, 0)]))
    canvas.save()
    canvas.translate(cx, cy)
    canvas.scale(1, ry / max(rx, 1))
    canvas.translate(-cx, -cy)
    canvas.drawCircle(cx, cy, rx, p)
    canvas.restore()


# ------------------------------------------------------------------ fonts
FONT_FILES = {
    "fredoka": "Fredoka[wdth,wght].ttf",
    "baloo": "Baloo2[wght].ttf",
    "nunito": "Nunito[wght].ttf",
    "hand": "PatrickHand-Regular.ttf",
    "title": "LuckiestGuy-Regular.ttf",
}


def _tag(s):
    return (ord(s[0]) << 24) | (ord(s[1]) << 16) | (ord(s[2]) << 8) | ord(s[3])


STATIC_WEIGHTS = {"nunito": [400, 600, 700, 800, 900], "fredoka": [400, 500, 600, 700], "baloo": [500, 600, 700, 800]}


@lru_cache(maxsize=None)
def typeface(name, weight=None):
    """Static weight instances (generated with fontTools from the variable fonts)."""
    if weight is not None and name in STATIC_WEIGHTS:
        w = min(STATIC_WEIGHTS[name], key=lambda v: abs(v - weight))
        p = os.path.join(FONT_DIR, "static", f"{name}-{w}.ttf")
        if os.path.exists(p):
            return skia.Typeface.MakeFromFile(p)
    if name in STATIC_WEIGHTS:
        p = os.path.join(FONT_DIR, "static", f"{name}-{STATIC_WEIGHTS[name][0] if name != 'fredoka' else 500}.ttf")
        if os.path.exists(p):
            return skia.Typeface.MakeFromFile(p)
    return skia.Typeface.MakeFromFile(os.path.join(FONT_DIR, FONT_FILES[name]))


@lru_cache(maxsize=None)
def font(name, size, weight=None):
    f = skia.Font(typeface(name, weight), size)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    f.setSubpixel(True)
    return f


def text_width(txt, fnt):
    return fnt.measureText(txt)


def draw_text(canvas, txt, x, y, fnt, color="#ffffff", align="left", outline_color=None, outline_w=0,
              shadow=None, alpha=1.0, shader=None):
    w = fnt.measureText(txt)
    if align == "center":
        x -= w / 2
    elif align == "right":
        x -= w
    blob_ = skia.TextBlob.MakeFromString(txt, fnt)
    if blob_ is None:
        return w
    if shadow:
        dx, dy, sc, sa, sb = shadow
        canvas.drawTextBlob(blob_, x + dx, y + dy, fill(sc, alpha=sa * alpha, blur=sb))
    if outline_color and outline_w > 0:
        canvas.drawTextBlob(blob_, x, y, stroke(outline_color, outline_w, alpha))
    if shader is not None:
        p = fill(shader=shader)
        p.setAlphaf(alpha)
        canvas.drawTextBlob(blob_, x, y, p)
    else:
        canvas.drawTextBlob(blob_, x, y, fill(color, alpha=alpha))
    return w


_WRAP_CACHE = {}


def wrap(txt, fnt, max_w, balance=True):
    """Greedy line count, then balanced breaks (no lonely last word)."""
    key = (txt, fnt.getSize(), fnt.getTypeface().getFamilyName(), max_w, balance)
    if key in _WRAP_CACHE:
        return _WRAP_CACHE[key]
    words = txt.split()
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if fnt.measureText(t) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    n, m = len(lines), len(words)
    if balance and 1 < n <= 4 and m <= 60:
        wid = {}

        def W(i, j):
            if (i, j) not in wid:
                wid[(i, j)] = fnt.measureText(" ".join(words[i:j]))
            return wid[(i, j)]
        best = {}

        def solve(i, k):          # words[i:] into k lines -> (max width, breaks)
            if (i, k) in best:
                return best[(i, k)]
            if k == 1:
                r = (W(i, m), [])
            else:
                r = (1e18, None)
                for j in range(i + 1, m - k + 2):
                    w0 = W(i, j)
                    if w0 > max_w:
                        break
                    sub = solve(j, k - 1)
                    if sub[1] is not None and max(w0, sub[0]) < r[0]:
                        r = (max(w0, sub[0]), [j] + sub[1])
            best[(i, k)] = r
            return r
        mw, br = solve(0, n)
        if br is not None and mw <= max(max_w, max(fnt.measureText(l) for l in lines)) + 0.5:
            cuts = [0] + br + [m]
            lines = [" ".join(words[cuts[q]:cuts[q + 1]]) for q in range(n)]
    _WRAP_CACHE[key] = lines
    return lines


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ease_out_back(t, s=1.70158):
    t = max(0.0, min(1.0, t)) - 1
    return t * t * ((s + 1) * t + s) + 1


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def clamp(v, a, b):
    return max(a, min(b, v))


def lerp(a, b, t):
    return a + (b - a) * t
