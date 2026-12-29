"""On-screen graphics: verse cards (KJV, karaoke), segment banners, name tags,
science fact counters, the quiz show panel, the LIE DETECTOR stamp and
scoreboard, BUSTED cards, comic captions and the memory-verse board.

Everything here is drawn in screen space (1280x720) after lighting, so it is
always bright and readable."""
import math

import skia

from . import fx
from .kit import (P, back_out, circle, clamp, ease_out, glow, lerp, linear, poly, rrect, smooth, text, text_w,
                  wrap)

W, H = 1280, 720
INK = "#1d1b3a"
GOLD = "#ffcf3f"
RED = "#e8343b"


# =================================================================== helpers


def panel(c, x, y, w, h, r=22, color="#ffffff", a=1.0, border=None, bw=6, shadow=True, shader=None):
    if shadow:
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x + 4, y + 9, w, h), r, r),
                    P("#000000", 0.30 * a, blur=10))
    rrect(c, x, y, w, h, r, color, a, shader=shader)
    if border:
        rrect(c, x + bw / 2, y + bw / 2, w - bw, h - bw, max(1, r - bw / 2), border, a, stroke=bw)


def pop(u, d=0.35):
    return back_out(clamp(u / d)) if u < d else 1.0


def out(u_left, d=0.25):
    """1 -> 0 as the card leaves (u_left = time remaining)."""
    return smooth(clamp(u_left / d))


def scaled(c, x, y, s, fn):
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.translate(-x, -y)
    fn()
    c.restore()


def icon(c, name, x, y, s, color="#ffffff"):
    """Simple vector icons, centred at (x, y), size s."""
    if name == "bolt":
        c.drawPath(poly([(x + s * 0.1, y - s * 0.5), (x - s * 0.3, y + s * 0.08), (x - s * 0.02, y + s * 0.08),
                         (x - s * 0.12, y + s * 0.5), (x + s * 0.32, y - s * 0.1), (x + s * 0.03, y - s * 0.1)]),
                   P(color))
    elif name == "earth":
        circle(c, x, y, s * 0.46, "#2f86d6")
        for (dx, dy, r) in ((-0.15, -0.12, 0.17), (0.12, 0.1, 0.14), (0.2, -0.2, 0.08), (-0.2, 0.2, 0.09)):
            circle(c, x + dx * s, y + dy * s, r * s, "#4cbb5e")
        circle(c, x, y, s * 0.46, "#ffffff", stroke=s * 0.05)
    elif name == "sun":
        for k in range(10):
            a = k * math.tau / 10
            c.drawLine(x + math.cos(a) * s * 0.34, y + math.sin(a) * s * 0.34, x + math.cos(a) * s * 0.5,
                       y + math.sin(a) * s * 0.5, P("#ffb627", stroke=s * 0.07))
        circle(c, x, y, s * 0.28, "#ffd23f")
    elif name == "eye":
        pth = skia.Path()
        pth.moveTo(x - s * 0.48, y)
        pth.quadTo(x, y - s * 0.42, x + s * 0.48, y)
        pth.quadTo(x, y + s * 0.42, x - s * 0.48, y)
        c.drawPath(pth, P("#ffffff"))
        circle(c, x, y, s * 0.18, "#3b7dd8")
        circle(c, x, y, s * 0.08, "#111111")
        c.drawPath(pth, P(INK, stroke=s * 0.05))
    elif name == "prism":
        c.drawLine(x - s * 0.5, y + s * 0.05, x - s * 0.1, y, P("#ffffff", stroke=s * 0.06))
        cols = ["#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#0a84ff", "#5e5ce6", "#af52de"]
        for k, cc in enumerate(cols):
            c.drawLine(x + s * 0.08, y + s * 0.02, x + s * 0.5, y - s * 0.12 + k * s * 0.06, P(cc, stroke=s * 0.045))
        c.drawPath(poly([(x, y - s * 0.38), (x - s * 0.3, y + s * 0.3), (x + s * 0.3, y + s * 0.3)]),
                   P("#d9f3ff", 0.85))
        c.drawPath(poly([(x, y - s * 0.38), (x - s * 0.3, y + s * 0.3), (x + s * 0.3, y + s * 0.3)]),
                   P("#ffffff", stroke=s * 0.04))
    elif name == "leaf":
        pth = skia.Path()
        pth.moveTo(x - s * 0.4, y + s * 0.4)
        pth.cubicTo(x - s * 0.4, y - s * 0.3, x + s * 0.2, y - s * 0.45, x + s * 0.45, y - s * 0.45)
        pth.cubicTo(x + s * 0.45, y - s * 0.1, x + s * 0.3, y + s * 0.45, x - s * 0.4, y + s * 0.4)
        c.drawPath(pth, P("#47b35a"))
        c.drawLine(x - s * 0.4, y + s * 0.4, x + s * 0.3, y - s * 0.3, P("#2a7a3a", stroke=s * 0.05))
    elif name == "clock":
        circle(c, x, y, s * 0.44, "#ffffff")
        circle(c, x, y, s * 0.44, INK, stroke=s * 0.06)
        c.drawLine(x, y, x, y - s * 0.28, P(INK, stroke=s * 0.06))
        c.drawLine(x, y, x + s * 0.2, y + s * 0.05, P(INK, stroke=s * 0.06))
    elif name == "book":
        rrect(c, x - s * 0.45, y - s * 0.32, s * 0.9, s * 0.64, s * 0.06, "#8a1c1c")
        rrect(c, x - s * 0.4, y - s * 0.28, s * 0.38, s * 0.54, s * 0.03, "#fff6e0")
        rrect(c, x + s * 0.02, y - s * 0.28, s * 0.38, s * 0.54, s * 0.03, "#fff6e0")
        for k in range(4):
            yy = y - s * 0.16 + k * s * 0.11
            c.drawLine(x - s * 0.33, yy, x - s * 0.08, yy, P("#c9b48a", stroke=s * 0.03))
            c.drawLine(x + s * 0.08, yy, x + s * 0.33, yy, P("#c9b48a", stroke=s * 0.03))
    elif name == "cross":
        rrect(c, x - s * 0.08, y - s * 0.45, s * 0.16, s * 0.9, s * 0.03, color)
        rrect(c, x - s * 0.32, y - s * 0.25, s * 0.64, s * 0.15, s * 0.03, color)
    elif name == "heart":
        pth = skia.Path()
        pth.moveTo(x, y + s * 0.38)
        pth.cubicTo(x - s * 0.6, y - s * 0.05, x - s * 0.25, y - s * 0.55, x, y - s * 0.18)
        pth.cubicTo(x + s * 0.25, y - s * 0.55, x + s * 0.6, y - s * 0.05, x, y + s * 0.38)
        c.drawPath(pth, P(color))
    elif name == "paw":
        circle(c, x, y + s * 0.12, s * 0.22, color)
        for (dx, dy) in ((-0.26, -0.1), (-0.09, -0.27), (0.09, -0.27), (0.26, -0.1)):
            circle(c, x + dx * s, y + dy * s, s * 0.1, color)
    elif name == "diode":
        c.drawLine(x - s * 0.5, y, x + s * 0.5, y, P("#ffffff", stroke=s * 0.06))
        c.drawPath(poly([(x - s * 0.18, y - s * 0.25), (x - s * 0.18, y + s * 0.25), (x + s * 0.16, y)]),
                   P("#ffffff"))
        c.drawLine(x + s * 0.18, y - s * 0.25, x + s * 0.18, y + s * 0.25, P("#ffffff", stroke=s * 0.07))
    elif name == "star":
        pts = []
        for k in range(10):
            rr = s * 0.5 if k % 2 == 0 else s * 0.22
            a = -math.pi / 2 + k * math.pi / 5
            pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
        c.drawPath(poly(pts), P(color))
    elif name == "speaker":
        c.drawPath(poly([(x - s * 0.4, y - s * 0.14), (x - s * 0.18, y - s * 0.14), (x + s * 0.08, y - s * 0.38),
                         (x + s * 0.08, y + s * 0.38), (x - s * 0.18, y + s * 0.14), (x - s * 0.4, y + s * 0.14)]),
                   P(color))
        for k in (1, 2):
            r = s * (0.18 + 0.14 * k)
            c.drawArc(skia.Rect.MakeLTRB(x - r + s * 0.1, y - r, x + r + s * 0.1, y + r), -45, 90, False,
                      P(color, stroke=s * 0.06))
    elif name == "flame":
        pth = skia.Path()
        pth.moveTo(x, y - s * 0.5)
        pth.cubicTo(x + s * 0.45, y - s * 0.05, x + s * 0.35, y + s * 0.45, x, y + s * 0.45)
        pth.cubicTo(x - s * 0.35, y + s * 0.45, x - s * 0.45, y - s * 0.05, x, y - s * 0.5)
        c.drawPath(pth, P("#ff9f1c"))
        circle(c, x, y + s * 0.18, s * 0.17, "#ffe66d")


# =================================================================== card events


def _active(fr, kind, default_dur):
    e = fr.card(kind)
    if e is None:
        return None, None, None
    dur = e["kw"].get("dur", default_dur)
    u = fr.t - e["t"]
    if dur is not None and u > dur:
        return None, None, None
    left = (dur - u) if dur is not None else 9e9
    return e, u, left


def draw_title(c, fr):
    e, u, left = _active(fr, "title", 6.0)
    if e is None:
        return
    kw = e["kw"]
    k = out(left, 0.4)
    sub = kw.get("sub", "")
    title = kw.get("title", "")
    y = kw.get("y", 470)
    # season ribbon
    s = pop(u - 0.1, 0.4)
    if s > 0:
        def rib():
            w = text_w(sub, 30, 700, "Baloo") + 70
            panel(c, W / 2 - w / 2, y - 120, w, 54, 27, "#ffffff", k, border=GOLD, bw=5)
            text(c, sub, W / 2, y - 82, 30, INK, k, "center", 700, "Baloo")
        scaled(c, W / 2, y - 93, s, rib)
    # title letters drop in one by one
    size = kw.get("size", 92)
    total = text_w(title, size, 400, "Lucky")
    x = W / 2 - total / 2
    for i, ch in enumerate(title):
        cw = text_w(ch, size, 400, "Lucky")
        uu = u - 0.35 - i * 0.05
        if uu > 0:
            yy = y + (1 - ease_out(clamp(uu / 0.35))) * -260 + math.sin(fr.t * 3 + i * 0.6) * 4
            sq = 1 + 0.25 * math.exp(-uu * 8) * math.sin(uu * 30)
            c.save()
            c.translate(x + cw / 2, yy)
            c.scale(1 / sq, sq)
            text(c, ch, 0, 0, size, GOLD, k, "center", 400, "Lucky", shadow=8, outline=(INK, 14))
            c.restore()
        x += cw


def draw_banner(c, fr):
    """Segment header: big ribbon in the centre, then a small corner tab."""
    e, u, left = _active(fr, "banner", None)
    if e is None:
        return
    kw = e["kw"]
    label = kw.get("text", "")
    color = kw.get("color", "#7b5cff")
    ic = kw.get("icon")
    big = kw.get("big", 2.2)
    if u < big:
        k = pop(u, 0.4) * out(big - u, 0.3)
        def rib():
            w = text_w(label, 74, 400, "Lucky") + 160
            c.save()
            c.rotate(-3)
            panel(c, W / 2 - w / 2, H / 2 - 70, w, 130, 30, color, border="#ffffff", bw=8)
            for j in range(3):
                fx.star4(c, W / 2 - w / 2 + 30 + j * 14, H / 2 - 50 + j * 30, 9, "#ffffff", 0.9)
            text(c, label, W / 2, H / 2 + 22, 74, "#ffffff", 1, "center", 400, "Lucky", shadow=6, outline=(INK, 10))
            c.restore()
        if k > 0.01:
            fx.rays(c, W / 2, H / 2, 16, 900, 70, "#ffffff", 0.10 * k, rot=fr.t * 0.4)
            scaled(c, W / 2, H / 2, k, rib)
    if kw.get("keep", True) and u > big - 0.2:
        s = pop(u - big + 0.2, 0.35)
        w = text_w(label, 24, 400, "Lucky") + (64 if ic else 36)
        def tab():
            panel(c, 26, 22, w, 46, 23, color, border="#ffffff", bw=4)
            if ic:
                icon(c, ic, 52, 45, 26)
            text(c, label, 26 + (64 if ic else 18), 55, 24, "#ffffff", 1, "left", 400, "Lucky")
        scaled(c, 26, 45, s, tab)


def draw_tag(c, fr):
    e, u, left = _active(fr, "tag", 3.6)
    if e is None:
        return
    kw = e["kw"]
    name, sub = kw.get("name", ""), kw.get("sub", "")
    color = kw.get("color", "#ff7a59")
    x0 = kw.get("x", 46)
    sl = ease_out(clamp(u / 0.35)) * out(left, 0.3)
    w = max(text_w(name, 40, 400, "Lucky"), text_w(sub, 24, 600)) + 60
    x = x0 - (1 - sl) * (w + 80)
    y = kw.get("y", 560)
    panel(c, x, y, w, 64, 16, color, border="#ffffff", bw=5)
    text(c, name, x + 28, y + 48, 40, "#ffffff", 1, "left", 400, "Lucky", outline=(INK, 6))
    panel(c, x + 18, y + 58, w - 10, 40, 12, "#ffffff", shadow=False)
    text(c, sub, x + 34, y + 86, 24, INK, 1, "left", 600)


def draw_place(c, fr):
    e, u, left = _active(fr, "place", 4.0)
    if e is None:
        return
    kw = e["kw"]
    k = clamp(u / 0.3) * out(left, 0.5)
    t1, t2 = kw.get("text", ""), kw.get("sub", "")
    n = int(len(t1) * clamp(u / 1.0))
    y = kw.get("y", 108)
    text(c, t1[:n], W / 2, y, 46, "#fff4d6", k, "center", 700, "Lora", shadow=8)
    if u > 0.9:
        text(c, t2, W / 2, y + 40, 26, "#ffffff", k * clamp((u - 0.9) / 0.4), "center", 600, "Baloo", shadow=6)


def _fmt_num(v, fmt):
    if fmt == "int":
        return f"{int(round(v)):,}"
    if fmt == "1f":
        return f"{v:,.1f}"
    return fmt.format(v)


def draw_fact(c, fr):
    e, u, left = _active(fr, "fact", 6.0)
    if e is None:
        return
    kw = e["kw"]
    k = out(left, 0.3)
    s = pop(u, 0.4)
    pos = kw.get("pos", "tr")
    w, h = kw.get("w", 430), 168
    x = {"tr": W - w - 30, "tl": 30, "c": W / 2 - w / 2}[pos]
    y = kw.get("y", 92)
    color = kw.get("color", "#1d7cf2")

    def body():
        panel(c, x, y, w, h, 26, color, k, border="#ffffff", bw=6)
        circle(c, x + 70, y + 84, 50, "#ffffff", 0.25 * k)
        icon(c, kw.get("icon", "star"), x + 70, y + 84, 70, kw.get("icon_color", GOLD))
        title = kw.get("title", "")
        text(c, title.upper(), x + 136, y + 44, 23, "#fff3b0", k, "left", 700, "Baloo")
        big = kw.get("big", "")
        if "count" in kw:
            a, b = kw["count"]
            v = lerp(a, b, ease_out(clamp((u - 0.2) / kw.get("count_t", 1.6))))
            big = _fmt_num(v, kw.get("fmt", "int")) + kw.get("unit", "")
        bs = kw.get("big_size", 52)
        while text_w(big, bs, 400, "Lucky") > w - 156 and bs > 24:
            bs -= 2
        text(c, big, x + 136, y + 104, bs, "#ffffff", k, "left", 400, "Lucky", shadow=4, outline=(INK, 6))
        sub = kw.get("sub", "")
        for j, ln in enumerate(wrap(sub, 21, w - 156, 600)[:2]):
            text(c, ln, x + 136, y + 134 + j * 23, 21, "#ffffff", k, "left", 600)
    scaled(c, x + w / 2, y + h / 2, s, body)


def draw_score(c, fr):
    e, u, left = _active(fr, "score", None)
    if e is None:
        return
    kw = e["kw"]
    n, total = kw.get("busted", 0), kw.get("total", 5)
    bump = 1 + 0.35 * math.exp(-u * 6) * (1 if kw.get("bump", True) else 0)
    x, y = W - 300, 26

    def body():
        panel(c, x, y, 272, 58, 29, "#2b1650", border=RED, bw=5)
        icon(c, "paw", x + 34, y + 30, 34, GOLD)
        text(c, "LIES BUSTED", x + 60, y + 40, 25, "#ffffff", 1, "left", 400, "Lucky")
        text(c, f"{n}/{total}", x + 252, y + 41, 30, GOLD, 1, "right", 400, "Lucky")
    scaled(c, x + 230, y + 29, bump if u < 1 else 1.0, body)


def draw_lie(c, fr):
    """LIE DETECTED stamp while a lie is being told (Truth growls)."""
    s = fr.say_now()
    if s is None or not s.get("lie"):
        return
    d = s["t1"] - s["t0"]
    u = fr.t - (s["t0"] + min(1.0, d * 0.35))
    if u < 0:
        return
    left = s["t1"] + 0.5 - fr.t
    k = out(left, 0.3)
    # red alarm border pulse
    a = (0.35 + 0.25 * math.sin(fr.t * 14)) * k
    c.drawRect(skia.Rect.MakeXYWH(0, 0, W, H), P(RED, a, stroke=22))
    sc = 2.4 - 1.4 * ease_out(clamp(u / 0.18)) if u < 0.18 else 1.0 + 0.04 * math.exp(-(u - 0.18) * 9)
    x, y = W / 2 + 250, 150

    def stamp():
        c.save()
        c.rotate(-9)
        rrect(c, x - 230, y - 56, 460, 112, 18, "#ffffff", 0.85 * k)
        rrect(c, x - 222, y - 48, 444, 96, 14, RED, k, stroke=9)
        text(c, "LIE DETECTED!", x, y + 22, 58, RED, k, "center", 400, "Lucky")
        c.restore()
    if u < 0.3:
        fx.rays(c, x, y, 14, 400, 50, RED, 0.25 * (1 - u / 0.3))
    scaled(c, x, y, sc, stamp)


def draw_busted(c, fr):
    e, u, left = _active(fr, "busted", 5.5)
    if e is None:
        return
    kw = e["kw"]
    k = out(left, 0.35)
    s = pop(u, 0.4)
    x, y, w, h = W / 2 - 330, 420, 660, 230

    def body():
        panel(c, x, y, w, h, 26, "#ffffff", k, border="#2b1650", bw=7)
        rrect(c, x, y, w, 50, 26, "#2b1650", k)
        rrect(c, x, y + 26, w, 24, 0, "#2b1650", k)
        text(c, f"LIE #{kw.get('n', 1)}", x + 26, y + 38, 30, GOLD, k, "left", 400, "Lucky")
        lie = '"' + kw.get("lie", "") + '"'
        ls = wrap(lie, 26, w - 60, 600)[:2]
        for j, ln in enumerate(ls):
            text(c, ln, x + 30, y + 88 + j * 30, 26, "#6b6b7a", k, "left", 600)
        # strike-through when busted
        sk = clamp((u - 0.7) / 0.3)
        if sk > 0:
            for j, ln in enumerate(ls):
                lw = text_w(ln, 26, 600)
                yy = y + 80 + j * 30
                c.drawLine(x + 26, yy, x + 26 + lw * sk + 8, yy, P(RED, k, stroke=5))
        tr = kw.get("truth", "")
        tk = clamp((u - 1.1) / 0.35) * k
        if tk > 0:
            text(c, "TRUTH:", x + 30, y + 176, 28, "#1f9d55", tk, "left", 400, "Lucky")
            for j, ln in enumerate(wrap(tr, 25, w - 170, 700)[:2]):
                text(c, ln, x + 140, y + 176 + j * 29, 25, INK, tk, "left", 700)
    scaled(c, W / 2, y + h / 2, s, body)
    # BUSTED stamp
    ub = u - 0.55
    if ub > 0:
        sc = 2.2 - 1.2 * ease_out(clamp(ub / 0.16)) if ub < 0.16 else 1.0
        bx, by = x + w - 120, y + 10

        def st():
            c.save()
            c.rotate(12)
            rrect(c, bx - 120, by - 44, 240, 88, 16, "#1f9d55", k)
            rrect(c, bx - 112, by - 36, 224, 72, 12, "#ffffff", k, stroke=6)
            text(c, "BUSTED!", bx, by + 20, 52, "#ffffff", k, "center", 400, "Lucky")
            c.restore()
        scaled(c, bx, by, sc, st)


def draw_quiz(c, fr):
    e, u, left = _active(fr, "quiz", None)
    if e is None:
        return
    kw = e["kw"]
    phase = kw.get("phase", "ask")
    x, y, w = kw.get("x", 500), 70, kw.get("w", 740)
    first = u if phase == "ask" else 9.0
    s = pop(first, 0.4)

    def body():
        q = kw.get("q", "")
        ql = wrap(q, 34, w - 60, 700)
        hq = 70 + len(ql) * 40
        panel(c, x, y, w, hq + 30, 28, "#2b1650", border=GOLD, bw=6)
        rrect(c, x + w / 2 - 170, y - 26, 340, 52, 26, GOLD)
        text(c, f"QUESTION {kw.get('n', 1)}", x + w / 2, y + 12, 34, INK, 1, "center", 400, "Lucky")
        for j, ln in enumerate(ql):
            text(c, ln, x + 30, y + 76 + j * 40, 34, "#ffffff", 1, "left", 700)
        yy = y + hq + 54
        for i, ch in enumerate(kw.get("choices", [])):
            ui = first - 0.5 - i * 0.6
            if ui < 0:
                continue
            ps = pop(ui, 0.3)
            right = i == kw.get("answer", 0)
            col, tc = "#ffffff", INK
            a = 1.0
            if phase == "reveal":
                if right:
                    col, tc = "#22c55e", "#ffffff"
                else:
                    a = 0.45
            hh = 78
            cy0 = yy + i * (hh + 16)

            def pill(i=i, ch=ch, col=col, tc=tc, a=a, cy0=cy0, right=right):
                panel(c, x + 20, cy0, w - 40, hh, 39, col, a, border="#2b1650", bw=5)
                circle(c, x + 66, cy0 + hh / 2, 28, ["#ff5e5b", "#2ec4b6", "#ff9f1c"][i], a)
                text(c, "ABC"[i], x + 66, cy0 + hh / 2 + 12, 34, "#ffffff", a, "center", 400, "Lucky")
                for j, ln in enumerate(wrap(ch, 30, w - 170, 700)[:2]):
                    nl = len(wrap(ch, 30, w - 170, 700)[:2])
                    text(c, ln, x + 112, cy0 + hh / 2 + 11 - (nl - 1) * 16 + j * 32, 30, tc, a, "left", 700)
                if phase == "reveal" and right:
                    cx_, cy_ = x + w - 70, cy0 + hh / 2
                    c.drawPath(poly([(cx_ - 20, cy_), (cx_ - 6, cy_ + 16), (cx_ + 22, cy_ - 16)], False),
                               P("#ffffff", stroke=9))
            bz = 1.0
            if phase == "reveal" and right:
                bz = 1 + 0.12 * math.exp(-u * 5) * abs(math.sin(u * 14))
            scaled(c, x + w / 2, cy0 + hh / 2, ps * bz, pill)
    scaled(c, x + w / 2, y + 120, s, body)
    if phase == "think":
        think = kw.get("think", 5)
        rem = max(0.0, think - u)
        cx_, cy_, r = x - 120, 560, 70
        circle(c, cx_, cy_ + 6, r + 8, "#000000", 0.3)
        circle(c, cx_, cy_, r + 8, "#ffffff")
        c.drawArc(skia.Rect.MakeLTRB(cx_ - r, cy_ - r, cx_ + r, cy_ + r), -90, 360 * rem / think, True,
                  P("#ff5e5b" if rem < 2 else "#2ec4b6"))
        circle(c, cx_, cy_, r * 0.66, "#ffffff")
        n = int(math.ceil(rem)) if rem > 0 else 0
        frac = rem - math.floor(rem)
        sz = 64 * (1 + 0.25 * max(0.0, frac - 0.75) * 4)
        text(c, str(n), cx_, cy_ + 22, sz, INK, 1, "center", 400, "Lucky")
    if phase == "reveal" and u < 1.6:
        for i in range(30):
            a = i * 2.39
            r = u * (280 + 80 * math.sin(i))
            px = x + w / 2 + math.cos(a) * r
            py = 360 + math.sin(a) * r + 200 * u * u
            c.drawRect(skia.Rect.MakeXYWH(px, py, 12, 7), P(["#ff5e5b", GOLD, "#2ec4b6", "#7b5cff"][i % 4],
                                                            1 - u / 1.6))


def draw_verse(c, fr):
    """KJV verse card with karaoke highlight while a verse line is spoken."""
    s = fr.say_now()
    if s is None or not s.get("verse"):
        return
    ref = s["verse"]
    body = s["verse_text"] or s["text"]
    u = fr.t - s["t0"]
    left = s["t1"] + 0.25 - fr.t
    k = clamp(u / 0.25) * out(left, 0.25)
    size = 31
    maxw = 1040
    lines = wrap(body, size, maxw, 600, "Lora")
    while len(lines) > 3 and size > 22:
        size -= 2
        lines = wrap(body, size, maxw, 600, "Lora")
    lh = size * 1.32
    h = 66 + lh * len(lines)
    y0 = H - h - 24 + (1 - ease_out(clamp(u / 0.3))) * 40
    x0 = W / 2 - 560
    panel(c, x0, y0, 1120, h, 22, "#fff6e0", 0.96 * k, border="#c99a3d", bw=5,
          shader=linear(0, y0, 0, y0 + h, [(0, "#fffaf0", 0.96 * k), (1, "#f6e2b8", 0.96 * k)]))
    rrect(c, x0 + 26, y0 - 20, text_w(ref.upper() + " (KJV)", 22, 700, "Baloo") + 36, 40, 20, "#8a1c1c", k)
    text(c, ref.upper() + " (KJV)", x0 + 44, y0 + 8, 22, "#fff3d0", k, "left", 700, "Baloo")
    # karaoke progress from word timings
    words = s.get("words") or []
    if words:
        done = sum(1 for (o, d_, w_) in words if u >= o)
        prog = done / max(1, len(words))
    else:
        prog = clamp(u / max(0.1, s["t1"] - s["t0"]))
    toks = body.split()
    nhl = int(round(prog * len(toks)))
    idx = 0
    for j, ln in enumerate(lines):
        x = W / 2 - text_w(ln, size, 600, "Lora") / 2
        y = y0 + 52 + j * lh
        for wtok in ln.split():
            col = "#8a1c1c" if idx < nhl else "#3a2a1a"
            ww = text(c, wtok + " ", x, y, size, col, k * (1.0 if idx < nhl else 0.72), "left", 600 if idx >= nhl else 700,
                      "Lora")
            x += ww
            idx += 1


def draw_caption(c, fr):
    s = fr.say_now()
    if s is None or not s.get("cap"):
        return
    u = fr.t - s["t0"]
    if u > 2.2:
        return
    k = out(2.2 - u, 0.3)
    sc = pop(u, 0.3)
    cap = s["cap"]
    p = fr.pos(s["who"])
    if p:
        sx, sy = fr.w2s(p[0], p[1])
        sx = clamp(sx, 260, W - 260)
    else:
        sx = W / 2
    y = 120

    def body():
        c.save()
        c.rotate(-4 + 2 * math.sin(u * 6))
        text(c, cap, sx, y, 86, GOLD, k, "center", 400, "Lucky", shadow=10, outline=(INK, 16))
        c.restore()
    scaled(c, sx, y - 30, sc, body)


def draw_memory(c, fr):
    """The memory verse board: chunks light up as they are chanted."""
    e, u, left = _active(fr, "memory", None)
    if e is None:
        return
    kw = e["kw"]
    chunks = kw.get("chunks", [])
    hl = kw.get("hl", -1)
    ref = kw.get("ref", "")
    y = kw.get("y", 70)
    x0, w = W / 2 - 500, 1000
    rrect(c, x0, y, w, 64 + 54 * len(chunks), 28, "#1d1b3a", 0.82)
    rrect(c, x0, y, w, 64 + 54 * len(chunks), 28, GOLD, 1, stroke=6)
    for i, ch in enumerate(chunks):
        on = i <= hl
        cur = i == hl
        bz = 1 + 0.1 * math.exp(-u * 6) if cur else 1.0
        yy = y + 62 + i * 54

        def ln(ch=ch, on=on, yy=yy):
            text(c, ch, W / 2, yy, 44, GOLD if on else "#8f8aa8", 1, "center", 400, "Lucky",
                 outline=(INK, 8) if on else None)
        scaled(c, W / 2, yy - 16, bz, ln)
    text(c, ref, W / 2, y + 64 + 54 * len(chunks) - 14, 30, "#ffffff", 1, "center", 700, "Baloo")


def draw_lowerthird(c, fr):
    """A simple bold lower caption for key teaching points."""
    e, u, left = _active(fr, "point", 4.0)
    if e is None:
        return
    kw = e["kw"]
    k = out(left, 0.3)
    s = pop(u, 0.35)
    t1 = kw.get("text", "")
    size = kw.get("size", 40)
    w = text_w(t1, size, 400, "Lucky") + 80
    y = kw.get("y", 620)
    color = kw.get("color", "#ff5e5b")

    def body():
        panel(c, W / 2 - w / 2, y - size - 10, w, size + 36, (size + 36) / 2, color, k, border="#ffffff", bw=5)
        text(c, t1, W / 2, y + 6, size, "#ffffff", k, "center", 400, "Lucky", outline=(INK, 6))
    scaled(c, W / 2, y - 10, s, body)


def draw(c, fr):
    draw_memory(c, fr)
    draw_quiz(c, fr)
    draw_fact(c, fr)
    draw_tag(c, fr)
    draw_place(c, fr)
    draw_lowerthird(c, fr)
    draw_verse(c, fr)
    draw_busted(c, fr)
    draw_score(c, fr)
    draw_lie(c, fr)
    draw_caption(c, fr)
    draw_banner(c, fr)
    draw_title(c, fr)
