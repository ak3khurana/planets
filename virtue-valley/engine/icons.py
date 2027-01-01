"""Clean, familiar button icons (thumbs-up, bell, share arrow) drawn from SVG path data.

The shapes are the Material Design icons "thumb_up", "notifications" and "reply" (mirrored into the
forward-pointing share arrow), Apache License 2.0, on their 24x24 grid. skia-python has no SVG path
parser, so a small one for the commands these paths use (M L H V C S Q Z, absolute and relative) lives here.
"""
import math
import re

import skia

_TOK = re.compile(r"[MmLlHhVvCcSsQqZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")


def svg_path(d):
    toks = _TOK.findall(d)
    p = skia.Path()
    i, cmd, prev = 0, None, None
    cx = cy = sx = sy = 0.0
    c2 = None                                   # last cubic control point, for S

    def num():
        nonlocal i
        v = float(toks[i])
        i += 1
        return v

    while i < len(toks):
        if toks[i].isalpha():
            cmd = toks[i]
            i += 1
        elif cmd is None or cmd in "Zz":
            raise ValueError(f"bad path data near token {i}: {d[:40]}")
        rel, C = cmd.islower(), cmd.upper()
        ox, oy = (cx, cy) if rel else (0.0, 0.0)
        if C == "Z":
            p.close()
            cx, cy = sx, sy
            c2 = None
        elif C == "M":
            cx, cy = num() + ox, num() + oy
            sx, sy = cx, cy
            p.moveTo(cx, cy)
            cmd = "l" if rel else "L"           # further pairs are implicit line-tos
            c2 = None
        elif C == "L":
            cx, cy = num() + ox, num() + oy
            p.lineTo(cx, cy)
            c2 = None
        elif C == "H":
            cx = num() + ox
            p.lineTo(cx, cy)
            c2 = None
        elif C == "V":
            cy = num() + oy
            p.lineTo(cx, cy)
            c2 = None
        elif C == "C":
            x1, y1, x2, y2, x, y = (num() + (ox if k % 2 == 0 else oy) for k in range(6))
            p.cubicTo(x1, y1, x2, y2, x, y)
            c2, cx, cy = (x2, y2), x, y
        elif C == "S":
            x1, y1 = (2 * cx - c2[0], 2 * cy - c2[1]) if (c2 and prev in "CcSs") else (cx, cy)
            x2, y2, x, y = (num() + (ox if k % 2 == 0 else oy) for k in range(4))
            p.cubicTo(x1, y1, x2, y2, x, y)
            c2, cx, cy = (x2, y2), x, y
        elif C == "Q":
            x1, y1, x, y = (num() + (ox if k % 2 == 0 else oy) for k in range(4))
            p.quadTo(x1, y1, x, y)
            c2, cx, cy = None, x, y
        else:
            raise ValueError(f"unsupported path command {cmd}")
        prev = cmd
    return p


_D = {
    "thumb": "M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 "
             "7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05"
             "c.09-.23.14-.47.14-.73v-2z",
    "bell": "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5"
            "s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
    "reply": "M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z",
}
_CACHE = {}


def path(name):
    """The icon path, centred on (0, 0), largest side 1.0."""
    if name not in _CACHE:
        src = svg_path(_D["reply" if name == "share" else name])
        if name == "share":                     # YouTube-style share: the reply arrow pointing forward
            m = skia.Matrix()
            m.setScale(-1, 1, 12, 12)
            src.transform(m)
        b = src.getBounds()
        k = 1.0 / max(b.width(), b.height())
        m = skia.Matrix()
        m.setTranslate(-b.centerX(), -b.centerY())
        m.postScale(k, k)
        src.transform(m)
        _CACHE[name] = src
    return _CACHE[name]


def draw(c, name, x, y, size, color, rot=0.0, alpha=1.0, depth=True):
    """Draw icon `name` centred at (x, y), `size` px on its longest side, in `color` (hex string)."""
    p = path(name)
    c.save()
    c.translate(x, y)
    if rot:
        c.rotate(rot)
    c.scale(size, size)
    if depth:                                   # a soft drop under the glyph so it sits on the button
        sh = skia.Paint(AntiAlias=True, Color=skia.Color4f(0, 0, 0, 0.22 * alpha))
        sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 0.018))
        c.save()
        c.translate(0, 0.035)
        c.drawPath(p, sh)
        c.restore()
    col = skia.Color(int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16), int(255 * alpha))
    c.drawPath(p, skia.Paint(AntiAlias=True, Color=col))
    c.restore()


def bell_rays(c, x, y, size, color, alpha=1.0):
    """The little 'ringing' arcs either side of a bell."""
    paint = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=size * 0.075,
                       StrokeCap=skia.Paint.kRound_Cap,
                       Color=skia.Color(int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16), int(255 * alpha)))
    for side in (-1, 1):
        for k, r in enumerate((0.6, 0.76)):
            rect = skia.Rect.MakeLTRB(x - r * size, y - r * size - size * 0.08, x + r * size, y + r * size - size * 0.08)
            sweep = 40 if k == 0 else 34
            c.drawArc(rect, (-20 - sweep / 2) if side > 0 else (200 - sweep / 2), sweep, False, paint)
