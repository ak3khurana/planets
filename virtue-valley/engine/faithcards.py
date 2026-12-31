"""Series 2+ cards: memory verse game, idea diagrams, and the evening prayer."""
import math
import random

import skia

import fxlib
import series
from art import (clamp, draw_text, ease, ease_out, ease_out_back, fill, font, glow, lin, mix, poly, rad, rrect_path, shade,
                 smooth_closed, smooth_open, stroke, wrap)
from cards import KIDS, bokeh, draw_char, five_season, mouth_for, panel, rays, ribbon, scene_still, side_scale, soft
from characters import CAST
from fxlib import heart, star_path


# ====================================================================== icons
def icon(c, name, x, y, r, col="#ffffff", a=1.0):
    """A round badge with a simple pictogram (for diagrams)."""
    c.save()
    c.translate(x, y)
    c.drawCircle(0, 4, r, fill("#000000", alpha=0.18 * a))
    c.drawCircle(0, 0, r, fill(shader=rad(-r * 0.3, -r * 0.4, r * 1.3, [mix(col, "#ffffff", 0.5), col, shade(col, -0.25)]), alpha=a))
    c.drawCircle(0, 0, r, stroke("#ffffff", r * 0.08, a))
    s = r / 40
    c.scale(s, s)
    ink = "#3a2350"
    w = "#ffffff"
    if name == "exclaim":
        draw_text(c, "!", 0, 22, font("title", 66), w, "center", alpha=a, outline_color=ink, outline_w=6)
    elif name == "question":
        draw_text(c, "?", 0, 22, font("title", 62), w, "center", alpha=a, outline_color=ink, outline_w=6)
    elif name == "heart":
        heart(c, 0, 2, 26, soft("#ff4f7d"), a)
    elif name in ("sparkle", "star"):
        c.drawPath(star_path(0, 0, 26, 11, 5 if name == "star" else 4), fill("#fff1a6", alpha=a))
        c.drawPath(star_path(0, 0, 26, 11, 5 if name == "star" else 4), stroke("#b07800", 2.5, a))
    elif name in ("sweat", "tear"):
        d = smooth_closed([(0, -24), (14, 6), (0, 20), (-14, 6)])
        c.drawPath(d, fill("#bfe6ff", alpha=a)); c.drawPath(d, stroke("#3a8ccf", 3, a))
    elif name == "zzz":
        draw_text(c, "Zz", 0, 16, font("title", 40), w, "center", alpha=a, outline_color=ink, outline_w=5)
    elif name == "music":
        c.drawOval(skia.Rect.MakeLTRB(-20, 6, 0, 22), fill(w, alpha=a))
        c.drawLine(-2, 14, -2, -22, stroke(w, 5, a)); c.drawLine(-2, -22, 18, -14, stroke(w, 5, a))
    elif name == "idea":
        c.drawCircle(0, -6, 18, fill("#fff1a6", alpha=a))
        c.drawRect(skia.Rect.MakeLTRB(-9, 12, 9, 24), fill("#d8dbe6", alpha=a))
    elif name == "storm":
        c.drawPath(smooth_closed([(-28, 4), (-30, -10), (-14, -22), (6, -24), (24, -14), (30, 2)]), fill("#e8ecf4", alpha=a))
        c.drawPath(poly([(-4, 2), (8, 2), (0, 16), (10, 16), (-8, 34), (-2, 20), (-12, 20)]), fill("#ffe066", alpha=a))
    elif name == "anger":
        # jagged burst + frown (mirror-symmetric)
        pts = [(math.cos(math.pi * 2 * j / 14) * (30 if j % 2 == 0 else 20) * 1.15,
                math.sin(math.pi * 2 * j / 14) * (30 if j % 2 == 0 else 20)) for j in range(14)]
        c.drawPath(poly(pts), stroke(w, 5, a))
        c.drawLine(-12, -6, -4, -2, stroke(w, 4, a)); c.drawLine(12, -6, 4, -2, stroke(w, 4, a))
        c.drawPath(smooth_open([(-9, 10), (0, 5), (9, 10)]), stroke(w, 4, a))
    elif name == "dots":
        for i in range(3):
            c.drawCircle(-16 + i * 16, 0, 6, fill(w, alpha=a))
    elif name in ("smile", "frown"):
        c.drawCircle(-10, -8, 4.5, fill(w, alpha=a)); c.drawCircle(10, -8, 4.5, fill(w, alpha=a))
        if name == "smile":
            c.drawPath(smooth_open([(-16, 6), (0, 18), (16, 6)]), stroke(w, 5, a))
        else:
            c.drawPath(smooth_open([(-16, 18), (0, 8), (16, 18)]), stroke(w, 5, a))
    elif name == "hands":
        for sgn in (-1, 1):
            c.save(); c.translate(sgn * 9, 4); c.rotate(sgn * 14)
            c.drawPath(rrect_path(-9, -6, 18, 26, 8), fill(w, alpha=a))
            for k in range(3):
                c.drawPath(rrect_path(-9 + k * 6.5, -26, 5.5, 22, 3), fill(w, alpha=a))
            c.restore()
    elif name == "gift":
        c.drawPath(rrect_path(-20, -8, 40, 30, 4), fill(w, alpha=a))
        c.drawRect(skia.Rect.MakeLTRB(-23, -16, 23, -6), fill(w, alpha=a))
        c.drawRect(skia.Rect.MakeLTRB(-3, -16, 3, 22), fill("#ff4f7d", alpha=a))
        c.drawPath(smooth_closed([(0, -16), (-16, -30), (-4, -18)]), fill("#ff4f7d", alpha=a))
        c.drawPath(smooth_closed([(0, -16), (16, -30), (4, -18)]), fill("#ff4f7d", alpha=a))
    elif name == "clock":
        c.drawCircle(0, 0, 24, fill(w, alpha=a))
        c.drawLine(0, 0, 0, -16, stroke(ink, 4, a)); c.drawLine(0, 0, 12, 4, stroke(ink, 4, a))
    elif name == "sun":
        c.drawCircle(0, 0, 14, fill("#fff1a6", alpha=a))
        for k in range(8):
            c.save(); c.rotate(k * 45); c.drawLine(0, -19, 0, -27, stroke("#fff1a6", 4.5, a)); c.restore()
    elif name == "cloud":
        c.drawPath(smooth_closed([(-28, 12), (-30, -4), (-14, -16), (6, -18), (24, -8), (30, 10)]), fill(w, alpha=a))
    elif name == "book":
        for sgn in (-1, 1):
            c.drawPath(smooth_closed([(0, -12), (sgn * 26, -18), (sgn * 28, 16), (0, 20)], 0.2), fill(w, alpha=a))
        c.drawLine(0, -12, 0, 20, stroke(ink, 2.5, a))
    elif name == "pray":
        for sgn in (-1, 1):
            c.drawPath(smooth_closed([(0, -26), (sgn * 14, -6), (sgn * 12, 22), (0, 22)], 0.4), fill(w, alpha=a))
        c.drawLine(0, -24, 0, 22, stroke(ink, 2, a))
    elif name == "seed":
        c.drawPath(smooth_closed([(0, -6), (14, 10), (0, 24), (-14, 10)]), fill("#c9935a", alpha=a))
        c.drawPath(smooth_open([(0, -6), (0, -20)]), stroke("#7fdc6a", 4, a))
        c.drawPath(smooth_closed([(0, -18), (14, -28), (8, -14)]), fill("#7fdc6a", alpha=a))
    c.restore()


ICON_COL = {"heart": "#ff6f9a", "anger": "#e8504a", "storm": "#6b7690", "tear": "#5aa8e8", "sweat": "#5aa8e8",
            "frown": "#8a8fa8", "smile": "#47c46a", "sun": "#ffb21a", "star": "#ffb21a", "sparkle": "#ffb21a",
            "idea": "#ffb21a", "pray": "#9b6bff", "book": "#b0703a", "gift": "#ff8a2b", "hands": "#2fb7a8",
            "seed": "#7a5230", "clock": "#3d7bff", "music": "#9b6bff", "cloud": "#7ab8e8", "exclaim": "#ff5a4a",
            "question": "#3d7bff", "dots": "#8a8fa8", "zzz": "#6b7bff"}


def _presenter(c, plan, t, x=180, y=1060, h=460, default="bo"):
    """Whoever is talking right now (or Grandpa Bo), at the side of a card."""
    cid = default
    for le in plan.lines:
        if le.start - 0.3 <= t < le.end + 0.6 and le.speaker in CAST:
            cid = le.speaker
    m, le = mouth_for(plan, cid, t)
    s = side_scale(cid, h) if five_season() else h / CAST[cid].height
    emo = getattr(le.mods, "emotion", None) if le is not None and le.mods is not None else None
    draw_char(c, cid, x, y, s, t, emo or "happy", m, le is not None, 1 if x < 960 else -1, (0.4 if x < 960 else -0.4, -0.05),
              phase=0.7)


# ====================================================================== memory verse
def open_bible(c, x, y, w, t, a=1.0):
    h = w * 0.42
    c.save(); c.translate(x, y)
    glow(c, 0, -h * 0.2, w * 0.9, "#fff1b8", 0.55 * a)
    # cover
    c.drawPath(smooth_closed([(-w * 0.53, -h * 0.42), (0, -h * 0.30), (w * 0.53, -h * 0.42), (w * 0.55, h * 0.52),
                              (0, h * 0.62), (-w * 0.55, h * 0.52)], 0.15), fill("#7a1626", alpha=a))
    # page blocks with gold edges
    for sgn in (-1, 1):
        pg = smooth_closed([(0, -h * 0.30), (sgn * w * 0.25, -h * 0.40), (sgn * w * 0.5, -h * 0.36), (sgn * w * 0.5, h * 0.44),
                            (sgn * w * 0.25, h * 0.40), (0, h * 0.52)], 0.2)
        c.drawPath(pg, fill("#ffd76a", alpha=a))
        pg2 = smooth_closed([(0, -h * 0.34), (sgn * w * 0.25, -h * 0.45), (sgn * w * 0.48, -h * 0.41), (sgn * w * 0.48, h * 0.38),
                             (sgn * w * 0.25, h * 0.34), (0, h * 0.46)], 0.2)
        c.drawPath(pg2, fill(shader=lin(0, -h * 0.4, sgn * w * 0.5, h * 0.4, ["#fffdf3", "#f6ecd0"]), alpha=a))
        for k in range(6):
            yy = -h * 0.26 + k * h * 0.12
            c.drawLine(sgn * w * 0.06, yy, sgn * w * 0.42, yy - h * 0.03, stroke("#c9b48a", 3, 0.6 * a))
    c.drawLine(0, -h * 0.34, 0, h * 0.46, stroke("#b49a6a", 3, a))
    # ribbon bookmark
    sw = 6 * math.sin(t * 1.5)
    c.drawPath(smooth_closed([(-6, h * 0.40), (6, h * 0.40), (10 + sw, h * 0.80), (0 + sw, h * 0.72), (-8 + sw, h * 0.80)], 0.3),
               fill("#e0303a", alpha=a))
    c.restore()


def _word_times(clip, n, t0):
    """(start, end) of each verse word in absolute time, from the clip's word timings."""
    ws = clip.words or []
    if not ws:
        d = clip.duration / max(1, n)
        return [(t0 + i * d, t0 + (i + 1) * d) for i in range(n)]
    out = []
    for i in range(n):
        j = min(len(ws) - 1, int(i * len(ws) / n)) if len(ws) != n else i
        out.append((t0 + ws[j][0], t0 + ws[j][1]))
    return out


def verse_card(r, c, plan, t, rel, state):
    col = series.accent(r.ep) if hasattr(series, "accent") else r.color
    hub = series.cfg()["hub"]
    try:
        bg = scene_still(hub, "sunset", blur=10, dark=0.18)
    except Exception:
        bg = scene_still("meadow", "sunset", blur=10, dark=0.18)
    c.drawImage(bg, 0, 0)
    c.drawPaint(fill(shader=rad(960, 420, 1100, ["#00000000", "#1a0d2a"]), alpha=0.55))
    rays(c, 960, 860, rel, "#fff3c4", 0.10, 18)
    bokeh(c, rel, "#fff3c4", 26, 41, 0.16)
    k = ease_out_back(clamp(rel / 0.5, 0, 1))
    c.save(); c.translate(960, 84); c.scale(k, k)
    ribbon(c, 0, 0, "MEMORY VERSE", col, 60)
    c.restore()
    verse = plan.card.get("verse", "")
    words = verse.split()
    n = len(words)
    # phases
    read = plan.card.get("read")
    passes = plan.card.get("passes", [])
    phase, hidden, times = None, set(), None
    if read and read[0] - 0.2 <= t < read[0] + read[1].duration + 0.4:
        phase, times = "read", _word_times(read[1], n, read[0])
    for i, (pt, clip, hid) in enumerate(passes):
        if pt - 1.6 <= t < pt + clip.duration + 0.5:
            phase, times, hidden = f"p{i + 1}", _word_times(clip, n, pt), set(hid)
    shown_from = read[0] - 0.4 if read else plan.start + 1.0
    # layout
    f = font("baloo", 70 if n <= 18 else 60, 800)
    sp = f.measureText(" ") * 1.2
    lines = wrap(verse, f, 1180)
    lh = f.getSize() * 1.32
    top = 360 - len(lines) * lh / 2
    pw = max(f.measureText(l) for l in lines) + 120
    a0 = clamp((t - shown_from) / 0.5, 0, 1)
    panel(c, 960 - pw / 2, top - 40, pw, len(lines) * lh + 70, 44, "#fffaf0", 0.93 * a0, border=col, bw=6)
    idx = 0
    y = top + lh * 0.78
    for ln in lines:
        ws = ln.split()
        tw = sum(f.measureText(w) for w in ws) + sp * (len(ws) - 1)
        x = 960 - tw / 2
        for w in ws:
            ww = f.measureText(w)
            cx = x + ww / 2
            colw, alpha, pop = "#3a2350", a0, 1.0
            if phase == "read":
                s0, e0 = times[idx]
                if t < s0:
                    alpha = a0 * 0.28
                elif t < e0 + 0.1:
                    colw = mix("#3a2350", "#d4890a", 1.0)
                    pop = 1 + 0.08 * math.sin(math.pi * clamp((t - s0) / max(0.1, e0 - s0), 0, 1))
            elif phase and phase.startswith("p"):
                s0, e0 = times[idx]
                if idx in hidden:
                    if t < s0:
                        # a blank to fill in
                        bw_ = ww + 8
                        c.drawPath(rrect_path(cx - bw_ / 2, y - f.getSize() * 0.78, bw_, f.getSize() * 0.92, 16),
                                   fill(mix(col, "#ffffff", 0.75), alpha=a0))
                        c.drawPath(rrect_path(cx - bw_ / 2, y - f.getSize() * 0.78, bw_, f.getSize() * 0.92, 16),
                                   stroke(col, 4, a0))
                        draw_text(c, "?", cx, y - 6, font("title", 48), col, "center", alpha=0.55 * a0 * (0.6 + 0.4 * math.sin(t * 5 + idx)))
                        x += ww + sp
                        idx += 1
                        continue
                    colw = "#1f9e5a"
                    pop = 1 + 0.16 * (1 - clamp((t - s0) / 0.35, 0, 1))
                elif s0 <= t < e0 + 0.1:
                    colw = "#d4890a"
            c.save(); c.translate(cx, y); c.scale(pop, pop)
            draw_text(c, w, 0, 0, f, colw, "center", alpha=alpha)
            c.restore()
            x += ww + sp
            idx += 1
        y += lh
    # reference
    ref = plan.card.get("ref", "")
    ref_at = plan.card.get("ref_at")
    rf = font("fredoka", 52, 700)
    ry = top + len(lines) * lh + 78
    rk = 1.0
    if ref_at is not None and t >= ref_at:
        rk = 1 + 0.22 * math.sin(math.pi * clamp((t - ref_at) / 0.6, 0, 1))
    c.save(); c.translate(960, ry); c.scale(rk, rk)
    rw = rf.measureText(ref) + 70
    c.drawPath(rrect_path(-rw / 2, -46, rw, 66, 33), fill(col, alpha=a0))
    draw_text(c, ref, 0, 4, rf, "#ffffff", "center", alpha=a0, outline_color=shade(col, -0.5), outline_w=4)
    c.restore()
    # pass label
    if phase and phase.startswith("p"):
        lab = {"p1": "SAY IT TOGETHER!", "p2": "SOME WORDS ARE HIDING!", "p3": "CAN YOU REMEMBER IT?"}[phase]
        lc = soft({"p1": "#ff8a2b", "p2": "#3d7bff", "p3": "#9b6bff"}[phase])
        u = t - passes[int(phase[1]) - 1][0] + 1.6
        kk = ease_out_back(clamp(u / 0.45, 0, 1))
        c.save(); c.translate(960, top - 92); c.scale(kk, kk)
        ribbon(c, 0, 0, lab, lc, 44)
        c.restore()
    elif phase == "read":
        u = t - read[0] + 0.2
        kk = ease_out_back(clamp(u / 0.45, 0, 1))
        c.save(); c.translate(960, top - 92); c.scale(kk, kk)
        ribbon(c, 0, 0, "LISTEN TO GRANDPA BARNABY" if five_season() else "LISTEN TO GRANDPA BO", soft("#2fb7a8"), 44)
        c.restore()
    # bible, storyteller, friends
    open_bible(c, 960, 905, 520, t, clamp(rel / 0.6, 0, 1))
    _presenter(c, plan, t, 180, 1065, 470, "bo")
    group = [("gigi", 1360), ("shelly", 1500), ("ruby", 1640), ("benny", 1780)]
    in_pass = phase is not None and phase.startswith("p")
    for i, (cid, x) in enumerate(group):
        m, le = mouth_for(plan, cid, t)
        draw_char(c, cid, x, 1070, 0.66, t, "joyful" if in_pass else "happy", m, le is not None, -1, (-0.3, -0.2),
                  bounce=0.9 if in_pass else 0.0, phase=i * 0.4)
    left = (("cody", 470), ("brij", 610)) if not five_season() else (("pip", 362), ("cody", 488), ("brij", 612))
    for i, (cid, x) in enumerate(left):
        m, le = mouth_for(plan, cid, t)
        draw_char(c, cid, x, 1070, 0.66, t, "joyful" if in_pass else "happy", m, le is not None, 1, (0.3, -0.2),
                  bounce=0.9 if in_pass else 0.0, phase=1.3 + i * 0.4)
    # celebration
    done = plan.card.get("done_at")
    if done is not None and t >= done:
        u = t - done
        kk = ease_out_back(clamp(u / 0.5, 0, 1))
        c.save(); c.translate(1500, 230); c.rotate(-8); c.scale(kk, kk)
        heart(c, -150, 0, 46 * (1 + 0.08 * math.sin(t * 6)), soft("#ff4f7d"), 1.0)
        panel(c, -110, -48, 330, 96, 48, "#ffffff", 0.96, border=soft("#ff4f7d"), bw=5)
        draw_text(c, "IN MY HEART!", 55, 16, font("title", 44), soft("#ff4f7d"), "center")
        c.restore()
        rnd = random.Random(7)
        for k in range(26):
            v = (u - rnd.uniform(0, 0.4)) / 1.8
            if 0 <= v <= 1:
                ang = rnd.uniform(0, math.tau)
                rr = 120 + 420 * ease_out(v)
                c.drawPath(star_path(960 + math.cos(ang) * rr, 380 + math.sin(ang) * rr * 0.6, 14, 6, 5),
                           fill(rnd.choice(["#ffd23f", "#ff8fb8", "#7fdc6a", "#7ab8ff"]), alpha=1 - v))


# ====================================================================== diagrams
def _reveal_k(plan, slot, t):
    rt = plan.card.get("reveal", {}).get(slot)
    if rt is None:
        return 0.0
    return clamp((t - rt) / 0.45, 0, 1)


def _step_card(c, x, y, text, ic, k, col, w=420, align="center", t=0.0):
    if k <= 0:
        return
    s = ease_out_back(k)
    c.save(); c.translate(x, y); c.scale(s, s)
    f = font("baloo", 40, 800)
    lines = wrap(text, f, w - 110)
    h = 34 + 46 * len(lines)
    panel(c, -w / 2, -h / 2, w, h, 28, "#ffffff", 0.97, border=col, bw=5)
    icon(c, ic, -w / 2 + 2, 0, 38, soft(ICON_COL.get(ic, col)))
    for i, ln in enumerate(lines):
        draw_text(c, ln, 30, -h / 2 + 52 + 46 * i, f, "#3a2350", "center")
    c.restore()


def diagram_card(r, c, plan, t, rel, state):
    col = series.accent(r.ep) if hasattr(series, "accent") else r.color
    kind = plan.params.get("kind", "path")
    # paper background
    c.drawPaint(fill(shader=rad(960, 480, 1300, ["#fffaf0", "#f6ead2", "#e6d2a8"])))
    rnd = random.Random(3)
    for k in range(60):
        c.drawCircle(rnd.uniform(0, 1920), rnd.uniform(0, 1080), rnd.uniform(1, 3), fill("#c9b48a", alpha=0.25))
    k0 = ease_out_back(clamp(rel / 0.5, 0, 1))
    c.save(); c.translate(960, 84); c.scale(k0, k0)
    ribbon(c, 0, 0, plan.params.get("title", "PICTURE IT!").upper(), col, 54)
    c.restore()
    steps = plan.seg.steps if plan.seg is not None else {}
    if kind == "path":
        _diagram_path(c, plan, t, steps, col)
    elif kind == "seeds":
        _diagram_seeds(c, plan, t, steps, col, r)
    else:
        _diagram_chart(c, plan, t, steps, col)
    _presenter(c, plan, t, 1790, 1075, 380, "olive" if five_season() else "bo")


def _draw_road(c, pts, k, col, w=46):
    if k <= 0:
        return
    path = smooth_open(pts)
    meas = skia.PathMeasure(path, False)
    L = meas.getLength()
    seg = skia.Path()
    meas.getSegment(0, L * k, seg, True)
    c.drawPath(seg, stroke(shade(col, -0.25), w + 10))
    c.drawPath(seg, stroke(col, w))
    c.drawPath(seg, skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=4, Color=skia.ColorWHITE,
                               PathEffect=skia.DashPathEffect.Make([22, 18], 0)))


def _diagram_path(c, plan, t, steps, col):
    start = (900, 960)
    fork = (900, 800)
    left = [(640, 640), (470, 470), (330, 300), (250, 150)]
    right = [(1160, 640), (1330, 470), (1470, 300), (1550, 150)]
    rel = t - plan.start
    _draw_road(c, [start, fork], clamp(rel / 0.8, 0, 1), "#c9a46a")
    c.drawCircle(start[0], start[1], 40, fill("#ffffff")); c.drawCircle(start[0], start[1], 40, stroke("#c9a46a", 6))
    draw_text(c, "?", start[0], start[1] + 20, font("title", 56), "#c9a46a", "center")
    for side, pts, slots, pcol in (("left", left, ["left", "l1", "l2", "l3"], "#8d93a8"),
                                   ("right", right, ["right", "r1", "r2", "r3"], soft("#ffb21a"))):
        used = [s for s in slots if s in steps]
        last_k = 0.0
        for i, s in enumerate(used):
            k = _reveal_k(plan, s, t)
            if k > 0:
                last_k = i + k
        if last_k > 0:
            n = max(1, len(used))
            route = [fork] + pts[:n]
            _draw_road(c, route, clamp(last_k / n, 0, 1), pcol, 34)
        if side == "left" and _reveal_k(plan, used[0], t) > 0 if used else False:
            for k2 in range(3):     # storm cloud over the unwise path
                pass
        for i, s in enumerate(used):
            k = _reveal_k(plan, s, t)
            text, ic = steps[s][0], steps[s][1] or ("frown" if side == "left" else "smile")
            x, y = pts[i]
            off = -250 if side == "left" else 250
            _step_card(c, x + off * 0.55, y, text, ic, k, pcol, 400)
    # path labels
    if any(_reveal_k(plan, s, t) > 0 for s in ("left", "l1")):
        draw_text(c, "THE GRUMPY PATH" if False else "", 300, 1000, font("fredoka", 40, 700), "#8d93a8", "center")


def _diagram_seeds(c, plan, t, steps, col, r):
    rel = t - plan.start
    k = ease_out_back(clamp((rel - 0.3) / 0.7, 0, 1))
    cx, cy = 900, 560
    R = 300 * k
    if R > 1:
        glow(c, cx, cy, R * 1.5, col, 0.35)
        c.drawCircle(cx, cy, R, fill(shader=rad(cx - R * 0.3, cy - R * 0.3, R * 1.3, [mix(col, "#ffffff", 0.45), col, shade(col, -0.3)])))
        c.drawCircle(cx, cy, R * 0.84, fill(shader=rad(cx, cy, R * 0.84, ["#fffdf3", mix(col, "#fff6dc", 0.62)])))
        # juicy cross-section: segment lines, a star-shaped core and little juice cells
        for j in range(10):
            a_ = math.pi * 2 * j / 10 + 0.3
            c.drawLine(cx + math.cos(a_) * R * 0.3, cy + math.sin(a_) * R * 0.3,
                       cx + math.cos(a_) * R * 0.8, cy + math.sin(a_) * R * 0.8, stroke(mix(col, "#ffffff", 0.35), 5, 0.45))
        rnd = random.Random(3)
        for j in range(46):
            a_, d_ = rnd.uniform(0, math.pi * 2), rnd.uniform(0.34, 0.78)
            c.drawOval(skia.Rect.MakeXYWH(cx + math.cos(a_) * R * d_ - 7, cy + math.sin(a_) * R * d_ - 4, 14, 8),
                       fill(mix(col, "#ffffff", 0.5), alpha=0.35))
        core = [(cx + math.cos(math.pi * 2 * j / 10 - math.pi / 2) * R * (0.5 if j % 2 == 0 else 0.28),
                 cy + math.sin(math.pi * 2 * j / 10 - math.pi / 2) * R * (0.5 if j % 2 == 0 else 0.28)) for j in range(10)]
        c.drawPath(smooth_closed(core, 0.25), fill(mix(col, "#fff6dc", 0.4), alpha=0.75))
        c.drawPath(smooth_closed(core, 0.25), stroke(mix(col, "#ffffff", 0.2), 4, 0.6))
        c.drawCircle(cx - R * 0.42, cy - R * 0.5, R * 0.1, fill("#ffffff", alpha=0.55))
        c.drawCircle(cx, cy, R, stroke(shade(col, -0.45), 8))
        c.drawPath(smooth_open([(cx, cy - R), (cx - 10, cy - R - 50), (cx + 50, cy - R - 70)]), stroke("#4f9a3a", 10))
        c.drawPath(smooth_closed([(cx + 10, cy - R - 40), (cx + 80, cy - R - 90), (cx + 60, cy - R - 20)]), fill("#5cbf4a"))
        draw_text(c, series.name(r.ep).upper(), cx, cy + R + 70, font("title", 56), shade(col, -0.35), "center",
                  outline_color="#ffffff", outline_w=8)
    pos = {"s1": (cx, cy - 120), "s2": (cx - 120, cy + 90), "s3": (cx + 120, cy + 90)}
    lab = {"s1": (cx - 560, cy - 230), "s2": (cx - 560, cy + 200), "s3": (cx + 620, cy + 40)}
    for s in ("s1", "s2", "s3"):
        if s not in steps:
            continue
        kk = _reveal_k(plan, s, t)
        if kk <= 0:
            continue
        x, y = pos[s]
        sk = ease_out_back(kk)
        c.save(); c.translate(x, y); c.scale(sk, sk)
        seed = smooth_closed([(0, -46), (34, 0), (0, 52), (-34, 0)])
        c.drawPath(seed, fill(shader=rad(-10, -14, 60, ["#d9a066", "#8a5a2b"])))
        c.drawPath(seed, stroke("#5a3418", 4))
        draw_text(c, s[1], 0, 18, font("title", 48), "#ffffff", "center", outline_color="#5a3418", outline_w=6)
        c.restore()
        lx, ly = lab[s]
        c.drawLine(x, y, lx + (200 if lx < cx else -200), ly, stroke(shade(col, -0.3), 4, 0.6 * kk))
        _step_card(c, lx, ly, steps[s][0], steps[s][1] or "seed", kk, col, 440)


def _diagram_chart(c, plan, t, steps, col):
    yes = plan.params.get("yes", f"{series.name(1)} is…")
    no = plan.params.get("no", "is not…")
    rel = t - plan.start
    a = clamp(rel / 0.5, 0, 1)
    for i, (title, slots, cc, mark) in enumerate(((yes, ["is1", "is2", "is3"], soft("#2fb56a"), "✓"),
                                                  (no, ["not1", "not2", "not3"], soft("#e8504a"), "✗"))):
        x = 560 + i * 640
        panel(c, x - 290, 190, 580, 760, 40, "#ffffff", 0.9 * a, border=cc, bw=6)
        c.drawPath(rrect_path(x - 290, 190, 580, 96, 40), fill(cc, alpha=a))
        draw_text(c, title.upper(), x, 256, font("title", 50), "#ffffff", "center", alpha=a)
        for j, s in enumerate(slots):
            if s not in steps:
                continue
            kk = _reveal_k(plan, s, t)
            _step_card(c, x + 10, 380 + j * 190, steps[s][0], steps[s][1] or ("smile" if i == 0 else "frown"), kk, cc, 520)
            if kk > 0:
                c.drawCircle(x + 250, 380 + j * 190 - 50, 26 * ease_out_back(kk), fill(cc))
                draw_text(c, "✓" if i == 0 else "✕", x + 250, 380 + j * 190 - 36, font("nunito", 38, 900), "#ffffff", "center")


# ====================================================================== prayer
def prayer_card(r, c, plan, t, rel, state):
    hub = series.cfg()["hub"]
    try:
        bg = scene_still(hub, "night", blur=6, dark=0.1)
    except Exception:
        bg = scene_still("meadow", "night", blur=6, dark=0.1)
    c.drawImage(bg, 0, 0)
    c.drawPaint(fill(shader=rad(960, 300, 1200, ["#ffe9b0", "#00000000"]), alpha=0.25))
    fxlib.draw_fireflies(c, t)
    k = ease_out_back(clamp(rel / 0.5, 0, 1))
    c.save(); c.translate(960, 84); c.scale(k, k)
    ribbon(c, 0, 0, "LET'S PRAY", soft("#9b6bff"), 58)
    c.restore()
    icon(c, "pray", 960, 200, 52 * k, soft("#9b6bff"))
    # who is praying now
    cur = None
    for le in plan.lines:
        if le.start - 0.2 <= t < le.end + 0.5:
            cur = le
    # friends in a half circle, heads bowed
    ring = [("gigi", 360, 1010), ("shelly", 600, 960), ("ruby", 840, 935), ("benny", 1080, 935), ("cody", 1320, 960),
            ("brij", 1560, 1010)]
    if five_season():
        ring.append(("pip", 960, 1040))          # the littlest, in front, in the middle
    amen = plan.card.get("amen")
    for i, (cid, x, y) in enumerate(ring):
        m, le = mouth_for(plan, cid, t)
        is_amen = amen is not None and t >= amen
        closed = not is_amen and le is None
        draw_char(c, cid, x, y + 60, 0.8, t, "loving" if not is_amen else "joyful", m, le is not None, 1 if x < 960 else -1,
                  (0.0, 0.5), closed_eyes=closed, cheer=is_amen and t < amen + 2.5, phase=i * 0.5)
    for cid, x in (("bo", 130), ("clover", 1790)):
        m, le = mouth_for(plan, cid, t)
        is_amen = amen is not None and t >= amen
        draw_char(c, cid, x, 1100, 0.95, t, "loving", m, le is not None, 1 if x < 960 else -1, (0.0, 0.5),
                  closed_eyes=le is None and not is_amen, phase=2.0)
    # the words of the prayer, gently written in the sky
    if cur is not None and cur.text:
        a = clamp((t - cur.start + 0.2) / 0.4, 0, 1) * clamp((cur.end + 0.5 - t) / 0.4, 0, 1)
        f = font("hand", 74 if len(cur.text) < 60 else 62)
        lines = wrap(cur.text, f, 1400)
        y0 = 420 - (len(lines) - 1) * 44
        glow(c, 960, y0 + 20, 640, "#fff1c0", 0.22 * a)
        for i, ln in enumerate(lines):
            draw_text(c, ln, 960, y0 + i * 88, f, "#fffbea", "center", alpha=a, outline_color="#3a2a60", outline_w=8)
        if cur.speaker in CAST:
            nm = CAST[cur.speaker].name
            if five_season():
                from timeline import SPEAKER_LABEL
                nm = SPEAKER_LABEL.get(cur.speaker) or nm
            draw_text(c, nm, 960, y0 - 80, font("fredoka", 38, 600), mix(CAST[cur.speaker].color, "#ffffff", 0.3), "center",
                      alpha=a * 0.9)
    if amen is not None and t >= amen:
        u = t - amen
        kk = ease_out_back(clamp(u / 0.4, 0, 1))
        c.save(); c.translate(960, 600); c.scale(kk, kk)
        glow(c, 0, -30, 300, "#ffd23f", 0.5)
        draw_text(c, "AMEN!", 0, 0, font("title", 140), soft("#ffd34d"), "center", outline_color="#5a2a00", outline_w=14)
        c.restore()
