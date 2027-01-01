"""Full-screen cards (title, question, mantra, quiz, mission, grown-ups, outro) and HUD overlays."""
import math
import re
import random

import skia

from art import (H, W, clamp, draw_text, ease, ease_out, ease_out_back, ellipse, fill, font, glow, hexc, lin, mix, poly,
                 rad, rrect_path, shade, smooth_closed, smooth_open, soft_shadow, stroke, wrap)
from characters import CAST, Pose
from settings import PAD_X, PAD_Y, blit_layer, build
from timeline import FPS, VIRTUE_COLORS, SPEAKER_LABEL
import series
import fxlib
import icons
from fxlib import star_path

INK = "#2b2233"
OPT_COLS = {"A": "#ff5c6c", "B": "#3d8bff", "C": "#2fbf71"}
# ENGINE 4 (set per episode by render.set_look): the cards' neon UI colours become warm, moderate ones
# (terracotta, cornflower, sage, honey, plum) and the title card opens on a soft warm glow, not a white
# flash. Everything is also warm-graded (art.warm_grade). False = the older cards, unchanged.
V4 = False
ART4 = False        # the storybook picture look (VV_ART=storybook); False = the classic card colours
_SOFT = {"#ff5c6c": "#e0796c", "#3d8bff": "#6b8fd0", "#2fbf71": "#5aa97a", "#ff2a2a": "#d65a4e", "#3ea6ff": "#6a9fd4",
         "#ffd23f": "#f0c45c", "#7dffb0": "#b5e0bd", "#7fd0ff": "#a9d0ea", "#ff5c8a": "#df7b8f", "#ff8a2b": "#e89350",
         "#9b6bff": "#9884c8", "#b6f06a": "#d3e39a", "#45b649": "#86b062", "#ffe066": "#ffe08c", "#ffb703": "#eeb04a",
         # faithcards (icons, verse game, chart, prayer)
         "#ff4f7d": "#df6f86", "#ff6f9a": "#e2829a", "#e8504a": "#d0675c", "#5aa8e8": "#79a8d2", "#47c46a": "#6aae76",
         "#ffb21a": "#eaae48", "#2fb7a8": "#5aa89e", "#3d7bff": "#6a8ccc", "#ff5a4a": "#e06b5e", "#6b7bff": "#8590cc",
         "#2fb56a": "#5aa777", "#ffd34d": "#f2c862", "#7ab8e8": "#8db6d6"}


def soft(col):
    """A card colour in the current look (ENGINE 4: its warm, moderate stand-in)."""
    return _SOFT.get(col, col) if ART4 else col
KIDS = ["gigi", "shelly", "ruby", "benny", "cody", "brij"]


def five_season():
    """The five-season plan (script header SEASON: n -> series 11+): Pip and Miss Olive join the line-ups.
    Older episodes keep their line-ups exactly."""
    return series.ACTIVE >= 11


def kids():
    """The young friends in a row: Pip, the littlest, stands in the middle in the five-season episodes."""
    return KIDS[:3] + ["pip"] + KIDS[3:] if five_season() else KIDS


def side_scale(cid, h=520):
    """Scale for a character standing at the side of a card, `h` px tall (Pip stays the smallest)."""
    if cid == "applewood":
        return 0.6 * h / 520
    return h / max(CAST[cid].height, 240)
VIRTUE_NAMES = ["Honesty", "Integrity", "Compassion", "Kindness", "Hard Work", "Punctuality", "Meticulousness",
                "Courage", "Honoring Parents", "Respecting Elders"]

_still_cache = {}


def scene_still(setting, time="day", weather="clear", bridge="whole", blur=0.0, dark=0.0):
    key = (setting, time, weather, bridge, blur, dark)
    if key in _still_cache:
        return _still_cache[key]
    sc = build(setting, time, weather, bridge)
    s = skia.Surface(W, H)
    c = s.getCanvas()
    c.clear(skia.ColorBLACK)
    blit_layer(c, sc.layers["sky"])
    for (img, x, y, sp) in sc.clouds:
        c.drawImage(img, x, y)
    blit_layer(c, sc.layers["far"])
    c.saveLayer(None, None)
    blit_layer(c, sc.layers["near"])
    if sc.fruits:
        fxlib.draw_fruit_buds(c, sc, 0, None, 0)
    if tuple(sc.grade) != (1.0, 1.0, 1.0):
        p = skia.Paint()
        p.setColor4f(skia.Color4f(sc.grade[0], sc.grade[1], sc.grade[2], 1.0))
        p.setBlendMode(skia.BlendMode.kModulate)
        c.drawPaint(p)
    c.restore()
    blit_layer(c, sc.layers["fg"])
    for (lx, ly, lr, lc, fl) in sc.lights:
        glow(c, lx, ly, lr, lc, 0.45)
    img = s.makeImageSnapshot()
    if blur > 0:
        s2 = skia.Surface(W, H)
        c2 = s2.getCanvas()
        p = skia.Paint()
        p.setImageFilter(skia.ImageFilters.Blur(blur, blur, skia.TileMode.kClamp))
        c2.drawImage(img, 0, 0, skia.SamplingOptions(), p)
        if dark > 0:
            c2.drawPaint(fill("#120c1e", alpha=dark))
        img = s2.makeImageSnapshot()
    _still_cache[key] = img
    return img


# ------------------------------------------------------------------ small helpers
def panel(c, x, y, w, h, r=36, col="#ffffff", alpha=0.96, border=None, bw=5, shadow=True):
    p = rrect_path(x, y, w, h, r)
    if shadow:
        c.drawPath(rrect_path(x + 6, y + 12, w, h, r), fill("#1a1028", alpha=0.25 * alpha, blur=10))
    c.drawPath(p, fill(col, alpha=alpha))
    if border:
        c.drawPath(p, stroke(border, bw, alpha))
    return p


def ribbon(c, cx, cy, text, col, size=72, alpha=1.0, scale=1.0, fnt="title"):
    f = font(fnt, size)
    tw = f.measureText(text)
    w = tw + size * 1.4
    h = size * 1.35
    c.save()
    c.translate(cx, cy)
    c.scale(scale, scale)
    for sgn in (-1, 1):
        tail = poly([(sgn * (w / 2 - 20), -h / 2 + 18), (sgn * (w / 2 + 60), -h / 2 + 18), (sgn * (w / 2 + 30), 18),
                     (sgn * (w / 2 + 60), h / 2 + 18), (sgn * (w / 2 - 20), h / 2 + 18)])
        c.drawPath(tail, fill(shade(col, -0.35), alpha=alpha))
    c.drawPath(rrect_path(-w / 2 + 6, -h / 2 + 10, w, h, h * 0.3), fill("#1a1028", alpha=0.3 * alpha, blur=8))
    body = rrect_path(-w / 2, -h / 2, w, h, h * 0.3)
    c.drawPath(body, fill(shader=lin(0, -h / 2, 0, h / 2, [mix(col, "#ffffff", 0.25), col, shade(col, -0.18)]), alpha=alpha))
    c.drawPath(body, stroke("#ffffff", 5, 0.85 * alpha))
    draw_text(c, text, 0, size * 0.36, f, "#ffffff", "center", outline_color=shade(col, -0.55), outline_w=8, alpha=alpha,
              shadow=(0, 4, "#000000", 0.25, 2))
    c.restore()


def bokeh(c, t, col, n=26, seed=3, alpha=0.18):
    r = random.Random(seed)
    for i in range(n):
        x = (r.uniform(0, W) + t * r.uniform(-12, 12)) % (W + 200) - 100
        y = (r.uniform(0, H) - t * r.uniform(6, 24)) % (H + 200) - 100
        rr = r.uniform(18, 70)
        c.drawCircle(x, y, rr, fill(r.choice([col, "#ffffff", "#fff1a6"]), alpha=alpha * (0.5 + 0.5 * math.sin(t + i))))


def rays(c, cx, cy, t, col, alpha=0.12, n=14, L=1600):
    c.save()
    c.translate(cx, cy)
    c.rotate(t * 6)
    for j in range(n):
        c.rotate(360 / n)
        c.drawPath(poly([(0, 0), (L, -L * 0.11), (L, L * 0.11)]), fill(col, alpha=alpha))
    c.restore()


def fade_black(c, a):
    if a > 0.002:
        c.drawPaint(fill("#000000", alpha=clamp(a, 0, 1)))


def fade(c, rel, remain, d=0.35):
    a = max(1 - rel / d, 1 - remain / d, 0)
    fade_black(c, ease(a))


def iris(c, rel, remain, d=0.55, cx=960, cy=540):
    k = min(clamp(rel / d, 0, 1), clamp(remain / d, 0, 1))
    if k >= 1:
        return
    r = 1150 * ease(k)
    p = skia.Path()
    p.setFillType(skia.PathFillType.kEvenOdd)
    p.addRect(skia.Rect.MakeLTRB(-10, -10, W + 10, H + 10))
    if r > 1:
        p.addCircle(cx, cy, r)
    c.drawPath(p, fill("#000000"))


def letterbox(c, k):
    k = clamp(k, 0, 1)
    if k <= 0:
        return
    h = 92 * k
    c.drawRect(skia.Rect.MakeLTRB(0, 0, W, h), fill("#000000"))
    c.drawRect(skia.Rect.MakeLTRB(0, H - h, W, H), fill("#000000"))


class MouthVal(float):
    """Mouth openness that also carries roundness (viseme proxy) as .r"""
    r = 0.0


def _mv(le, fi):
    m = MouthVal(float(le.env[fi]) if 0 <= fi < len(le.env) else 0.0)
    rnd = getattr(le, "rnd", None)
    if rnd is not None and 0 <= fi < len(rnd):
        m.r = float(rnd[fi])
    return m


def mouth_for(plan, cid, t):
    for le in plan.lines:
        if le.start <= t < le.end and (cid in le.actors or le.speaker == cid):
            fi = int((t - le.start) * FPS)
            return _mv(le, fi), le
    return 0.0, None


def draw_char(c, cid, x, y, s, t, emotion="happy", mouth=0.0, speaking=False, facing=1, look=(0.0, 0.05),
              wave=False, bounce=0.0, arms=None, action=None, phase=0.0, hop_t=None, cheer=False, closed_eyes=False):
    """Card characters: breathing, sway, speech bobs, bouncy dancing with squash & stretch."""
    ch = CAST[cid]
    p = Pose(t=t, emotion=emotion, mouth=float(mouth), speaking=speaking, look=look)
    p.mround = getattr(mouth, "r", 0.0)
    br = math.sin(2 * math.pi * t / 2.4 + phase)
    p.sy = 1 + 0.024 * br
    p.sx = 1 - 0.012 * br
    p.arm_l = p.arm_r = 20 + 8 * math.sin(t * 1.6 + phase)
    p.head_rot = 3 * math.sin(t * 1.9 + phase * 2)
    bt = (t + phase * 3.1) % 3.7
    if bt < 0.15:
        p.blink = 1 - abs(2 * bt / 0.15 - 1)
    dy = 0.0
    rot = 2.0 * math.sin(2 * math.pi * t / 3.4 + phase)
    wsx = wsy = 1.0
    if wave:
        p.arm_r = 150 + 26 * math.sin(t * 9 + phase)
    if cheer:
        p.arm_l = p.arm_r = 150 + 14 * math.sin(t * 13 + phase)
    if arms is not None:
        p.arm_l, p.arm_r = arms
    if bounce:
        v = (t * bounce + phase) % 1
        hop = 4 * v * (1 - v)
        dy -= 30 * hop
        contact = max(0.0, 1 - hop * 4)
        wsy *= 1 - 0.07 * contact + 0.03 * hop
        wsx *= 1 + 0.06 * contact
        rot += 4 * math.sin(2 * math.pi * (t * bounce / 2 + phase))
        p.arm_l += 25 * hop
        p.arm_r += 25 * hop
    if hop_t is not None:
        u = (t - hop_t) / 0.42
        if 0 <= u < 1:
            if u < 0.18:
                k = math.sin(math.pi * 0.5 * u / 0.18)
                wsy *= 1 - 0.14 * k; wsx *= 1 + 0.1 * k
            else:
                v = (u - 0.18) / 0.82
                dy -= 46 * 4 * v * (1 - v)
                wsy *= 1 + 0.1 * (1 - abs(2 * v - 1)) * 0.5 + 0.06 * (1 - v) * (v < 0.5)
                wsx *= 1 - 0.05 * (1 - abs(2 * v - 1)) * 0.5
                p.arm_l = max(p.arm_l, 60 + 70 * math.sin(math.pi * v))
                p.arm_r = max(p.arm_r, 60 + 70 * math.sin(math.pi * v))
    if closed_eyes:
        p.blink = 1.0
        p.head_rot += 7
        p.look = (0.0, 0.6)
    if speaking:
        dy -= 6 * mouth
        p.head_dy -= 5 * mouth
        p.head_rot += 6 * mouth * math.sin(t * 7.3 + phase)
        p.arm_r = max(p.arm_r, 30 + 55 * mouth)
        wsy *= 1 + 0.03 * mouth
    lift = clamp(-dy / 120, 0, 0.6)
    soft_shadow(c, x, y + 4, ch.width * 0.42 * s * (1 - 0.4 * lift), 12 * s, 0.28 * (1 - 0.4 * lift))
    c.save()
    c.translate(x, y + dy * s)
    c.rotate(rot)
    c.scale(s * wsx * facing, s * wsy)
    if ART4:    # storybook print texture inside the character's fills (eyes and ink stay clean)
        import texture
        texture.print_char(c, ch, p, seed=sum(map(ord, cid)) % 97)
    else:
        ch.draw(c, p)
    c.restore()


def countdown_ring(c, cx, cy, r, t, t0, secs, col):
    u = t - t0
    if u < -0.4 or u > secs + 1.2:
        return
    a = clamp((u + 0.4) / 0.3, 0, 1) * clamp((secs + 1.2 - u) / 0.3, 0, 1)
    pop = ease_out_back(clamp((u + 0.4) / 0.4, 0, 1))
    c.save()
    c.translate(cx, cy)
    c.scale(pop, pop)
    c.drawCircle(4, 10, r, fill("#1a1028", alpha=0.3 * a, blur=8))
    c.drawCircle(0, 0, r, fill("#ffffff", alpha=0.97 * a))
    frac = clamp(1 - u / secs, 0, 1)
    c.drawCircle(0, 0, r - 14, stroke("#eae3f2", 16, a))
    if frac > 0:
        p = skia.Path()
        p.addArc(skia.Rect.MakeLTRB(-r + 14, -r + 14, r - 14, r - 14), -90, -360 * frac)
        c.drawPath(p, stroke(col, 16, a))
    if u < secs:
        n = max(1, math.ceil(secs - max(u, 0)))
        k = (max(u, 0) % 1)
        sc_ = 1 + 0.25 * (1 - ease_out(clamp(k / 0.3, 0, 1)))
        c.save(); c.scale(sc_, sc_)
        draw_text(c, str(n), 0, r * 0.36, font("title", r * 1.0), shade(col, -0.25), "center")
        c.restore()
    else:
        c.drawPath(smooth_open([(-r * 0.4, 0), (-r * 0.1, r * 0.3), (r * 0.45, -r * 0.35)], 0.2), stroke(soft("#2fbf71"), 18, a))
    c.restore()


def option_pill(c, x, y, w, h, letter, text, t, appear_t, hl=0.0, state=None):
    """state: None | 'correct' | 'wrong'."""
    u = t - appear_t
    if u < 0:
        return
    k = ease_out_back(clamp(u / 0.45, 0, 1))
    a = clamp(u / 0.2, 0, 1)
    col = soft(OPT_COLS[letter])
    dim = 0.45 if state == "wrong" else 1.0
    c.save()
    c.translate(x + w / 2, y + h / 2)
    s = k * (1 + 0.05 * hl) * (1.04 if state == "correct" else 1.0)
    c.scale(s, s)
    c.translate(-w / 2, -h / 2)
    bg = "#e9ffef" if state == "correct" else "#ffffff"
    panel(c, 0, 0, w, h, h / 2, bg, 0.96 * a * dim, border=col if (hl > 0.05 or state == "correct") else "#d9d2e6",
          bw=6 if hl > 0.05 or state == "correct" else 3)
    if hl > 0.05:
        c.drawPath(rrect_path(0, 0, w, h, h / 2), stroke(col, 14, 0.25 * hl * a))
    c.drawCircle(h / 2 + 4, h / 2, h * 0.38, fill(shader=rad(h / 2 - 8, h / 2 - 12, h * 0.5, [mix(col, "#ffffff", 0.35), col, shade(col, -0.25)]), alpha=a * dim))
    draw_text(c, letter, h / 2 + 4, h / 2 + h * 0.17, font("title", h * 0.46), "#ffffff", "center", alpha=a * dim)
    f = font("fredoka", 50 if len(text) < 34 else 44, 600)
    lines = wrap(text, f, w - h - 60)
    lh = f.getSize() * 1.1
    y0 = h / 2 - (len(lines) - 1) * lh / 2 + f.getSize() * 0.35
    for i, ln in enumerate(lines[:2]):
        draw_text(c, ln, h + 26, y0 + i * lh, f, INK, "left", alpha=a * dim)
    if state == "correct":
        c.drawCircle(w - h / 2 - 6, h / 2, h * 0.34, fill(soft("#2fbf71")))
        c.drawPath(smooth_open([(w - h / 2 - 28, h / 2), (w - h / 2 - 10, h / 2 + 18), (w - h / 2 + 18, h / 2 - 16)], 0.2), stroke("#ffffff", 9))
    c.restore()


def option_marks(clip, letters):
    """Times (relative to clip start) at which each option letter is spoken."""
    marks = {}
    if clip is not None and clip.words:
        j = 0
        for w in clip.words:
            tok = w[2].strip(":.,!?").upper()
            if j < len(letters) and tok == letters[j]:
                marks[letters[j]] = w[0]
                j += 1
    if len(marks) < len(letters):
        d = clip.duration if clip else 3.0
        for i, L in enumerate(letters):
            marks.setdefault(L, d * i / len(letters))
    return marks


def text_block(c, text, cx, y, maxw, fnt, col=INK, alpha=1.0, lh=1.15, align="center", outline=None, ow=0):
    lines = wrap(text, fnt, maxw)
    for i, ln in enumerate(lines):
        draw_text(c, ln, cx, y + i * fnt.getSize() * lh, fnt, col, align, alpha=alpha, outline_color=outline, outline_w=ow)
    return len(lines)


# ------------------------------------------------------------------ subtitle / HUD overlays
def subtitle(c, text, spk, alpha):
    if alpha <= 0 or not text:
        return
    f = font("nunito", 46, 800)
    lines = wrap(text, f, 1500)
    label = SPEAKER_LABEL.get(spk) if spk not in ("NARRATOR", "HOST") else (None if spk == "NARRATOR" else None)
    lh = 58
    tw = max(f.measureText(l) for l in lines)
    bw = tw + 64
    bh = lh * len(lines) + 26
    bx = 960 - bw / 2
    by = 1040 - bh
    c.drawPath(rrect_path(bx, by, bw, bh, 22), fill("#140c22", alpha=0.72 * alpha))
    col = "#fff4c9" if spk in ("NARRATOR", "HOST") else "#ffffff"
    for i, ln in enumerate(lines):
        draw_text(c, ln, 960, by + 13 + lh * (i + 1) - 14, f, col, "center", alpha=alpha, outline_color="#140c22", outline_w=3)
    if label:
        lf = font("fredoka", 30, 600)
        lw = lf.measureText(label) + 36
        lc = CAST[spk].color if spk in CAST else "#ffd23f"
        c.drawPath(rrect_path(bx + 20, by - 40, lw, 46, 20), fill(lc, alpha=alpha))
        draw_text(c, label, bx + 20 + lw / 2, by - 7, lf, "#1a1028" if spk != "ALL" else "#1a1028", "center", alpha=alpha)


def chapter_card(c, rel, num, name, col):
    T = 2.9
    if rel > T or rel < 0:
        return
    k = ease_out_back(clamp(rel / 0.5, 0, 1)) * (1 - ease(clamp((rel - (T - 0.4)) / 0.4, 0, 1)))
    a = clamp(rel / 0.2, 0, 1) * clamp((T - rel) / 0.3, 0, 1)
    c.save()
    c.translate(960, 150)
    c.scale(max(k, 0.01), max(k, 0.01))
    f1 = font("fredoka", 40, 700)
    draw_text(c, f"CHAPTER {num}", 0, -78, f1, "#ffffff", "center", outline_color="#1a1028", outline_w=7, alpha=a)
    ribbon(c, 0, 0, name, col, 66, a)
    c.restore()


def caption(c, txt, u):
    a = clamp(u / 0.3, 0, 1) * clamp((3.2 - u) / 0.4, 0, 1)
    f = font("hand", 54)
    w = f.measureText(txt) + 76
    c.save()
    # top-left corner: clear of the chapter ribbon and set signs (top centre) and the watermark (top right)
    c.translate(70 + w / 2, 104 + 10 * (1 - ease_out(clamp(u / 0.4, 0, 1))))
    c.rotate(-2.0)
    panel(c, -w / 2, -48, w, 86, 16, "#fff6dc", 0.95 * a, border="#c9a46a", bw=4)
    draw_text(c, txt, 0, 18, f, "#5a3a22", "center", alpha=a)
    c.restore()


def teaser_banner(c, rel):
    k = ease_out_back(clamp((rel - 0.2) / 0.5, 0, 1))
    if k <= 0:
        return
    c.save()
    c.translate(330, 120)
    c.rotate(-4 + 1.5 * math.sin(rel * 2))
    c.scale(k, k)
    ribbon(c, 0, 0, "NEXT TIME...", soft("#9b6bff"), 58, 1.0)
    draw_text(c, "on Virtue Valley", 0, 84, font("hand", 44), "#ffffff", "center", outline_color="#3a2066", outline_w=7)
    c.restore()


def fruit_row(c, cx, cy, n_lit, r, t, new_idx=None, new_u=9.0):
    N = series.cfg()["counter_n"]
    gap = r * 2.7
    per, rows = N, 1
    if N > 12:
        # a long season (20 fruits): two rows of ten, a little smaller, the second row nudged half a
        # step so the fruits nest; the pair of rows sits where the single row was
        per, rows = (N + 1) // 2, 2
        r *= 0.85
        gap = r * 3.0
    x0 = cx - gap * (per - 1) / 2 - (gap * 0.25 if rows > 1 else 0)
    for i in range(N):
        row = i // per
        x = x0 + (i % per) * gap + row * gap * 0.5
        y = cy if rows == 1 else cy - r * 1.2 + row * r * 2.45
        col = series.color(i + 1)
        if i < n_lit and i != new_idx:
            glow(c, x, y, r * 2.4, col, 0.5)
            fxlib.fruit_shape(c, x, y, r, col, True, math.sin(t * 2 + i))
        elif i == new_idx:
            k = ease_out_back(clamp(new_u / 0.6, 0, 1))
            if k > 0:
                glow(c, x, y, r * (2.4 + 3 * (1 - clamp(new_u / 1.5, 0, 1))), col, 0.7)
                fxlib.fruit_shape(c, x, y, r * k, col, True, math.sin(t * 2 + i))
            else:
                fxlib.fruit_shape(c, x, y, r, col, False)
        else:
            c.drawCircle(x, y, r * 0.75, fill("#ffffff", alpha=0.25))
            c.drawCircle(x, y, r * 0.75, stroke("#ffffff", 3, 0.6))


# The top-right corner (x 1684-1824, y 54-154) is kept free for the channel watermark, which sits
# inside the broadcast title-safe area (5% margins: 96 px from the right, 54 px from the top).
BRAND_ZONE = (1684, 54, 1824, 154)
COUNTER_X, COUNTER_Y = 1330, 96       # small counter spans x 1072-1588, y 58-165


def fruit_counter(c, n_lit, u, virtue, big=True):
    if u < 0:
        return
    if big:
        a = clamp(u / 0.3, 0, 1)
        shrink = ease(clamp((u - 6.0) / 0.8, 0, 1))
        cx = 960 + (COUNTER_X - 960) * shrink
        cy = 120 + (COUNTER_Y - 120) * shrink
        s = 1 - 0.45 * shrink
        c.save()
        c.translate(cx, cy)
        c.scale(s, s)
        panel(c, -470, -70, 940, 196, 40, "#1a1028", 0.62 * a, border="#ffffff", bw=3)
        f = font("title", 50)
        cf = series.cfg()
        draw_text(c, f"{cf['counter']}: {n_lit} / {cf['counter_n']}", 0, -14, f, "#ffffff", "center", outline_color="#1a1028", outline_w=6, alpha=a)
        fruit_row(c, 0, 70, n_lit, 26, u, n_lit - 1, u - 0.4)
        c.restore()
        if virtue and u < 6.0:
            col = series.color(n_lit)
            k = ease_out_back(clamp((u - 0.9) / 0.5, 0, 1)) * (1 - ease(clamp((u - 5.4) / 0.5, 0, 1)))
            if k > 0.01:
                c.save(); c.translate(960, 290); c.scale(k, k)
                ribbon(c, 0, 0, f"The Fruit of {virtue}!", col, 54, 1.0)
                c.restore()
    else:
        a = clamp((u - 1.0) / 0.4, 0, 1)
        if a <= 0:
            return
        c.save()
        c.translate(COUNTER_X, COUNTER_Y)
        c.scale(0.55, 0.55)
        panel(c, -470, -70, 940, 196, 40, "#1a1028", 0.62 * a, border="#ffffff", bw=3)
        cf = series.cfg()
        draw_text(c, f"{cf['counter']}: {n_lit} / {cf['counter_n']}", 0, -14, font("title", 50), "#ffffff", "center", outline_color="#1a1028", outline_w=6, alpha=a)
        fruit_row(c, 0, 70, n_lit, 26, u)
        c.restore()


# ------------------------------------------------------------------ logo
def logo(c, cx, cy, s, t, t_in=0.0, tagline=True, alpha=1.0):
    word1, word2 = "VIRTUE", "VALLEY"
    f = font("title", 150)
    c.save()
    c.translate(cx, cy)
    c.scale(s, s)
    for row, word in enumerate((word1, word2)):
        tw = f.measureText(word) + 8 * (len(word) - 1)
        x = -tw / 2
        y = -20 + row * 150
        for i, ch in enumerate(word):
            k = row * 6 + i
            u = t - t_in - k * 0.07
            if u < 0:
                x += f.measureText(ch) + 8
                continue
            drop = 1 - ease_out_back(clamp(u / 0.5, 0, 1), 2.2)
            wob = 4 * math.sin(t * 2.2 + k * 0.7)
            cw = f.measureText(ch)
            c.save()
            c.translate(x + cw / 2, y - 260 * drop + wob)
            c.rotate(3 * math.sin(t * 1.4 + k))
            gcol = [soft(g_) for g_ in (["#ffe066", "#ffb703"] if row == 0 else ["#b6f06a", "#45b649"])]
            sh = lin(0, -110, 0, 0, [gcol[0], gcol[1]])
            draw_text(c, ch, 0, 0, f, "#ffffff", "center", outline_color="#3a1f4d", outline_w=22, alpha=alpha,
                      shadow=(0, 12, "#1a1028", 0.35, 4))
            draw_text(c, ch, 0, 0, f, "#ffffff", "center", shader=sh, alpha=alpha)
            c.drawOval(ellipse(-cw * 0.16, -88, cw * 0.14, 9), fill("#ffffff", alpha=0.55 * alpha))
            c.restore()
            x += cw + 8
    # little sprout above the I
    if t - t_in > 0.9:
        k = ease_out_back(clamp((t - t_in - 0.9) / 0.5, 0, 1))
        c.save(); c.translate(-tw / 2 + 360, -150); c.scale(k, k); c.rotate(8 * math.sin(t * 2))
        c.drawPath(smooth_closed([(0, 0), (30, -36), (64, -30), (36, -6)]), fill("#58b85c", alpha=alpha))
        c.drawPath(smooth_closed([(0, 0), (-28, -30), (-56, -22), (-30, -4)]), fill("#7fd36b", alpha=alpha))
        c.restore()
    if tagline:
        u = t - t_in - 1.4
        if u > 0:
            a = clamp(u / 0.5, 0, 1) * alpha
            draw_text(c, series.cfg()["title"], 0, 250, font("fredoka", 58, 600), "#ffffff", "center",
                      outline_color="#3a1f4d", outline_w=9, alpha=a, shadow=(0, 6, "#1a1028", 0.3, 3))
    c.restore()


# ------------------------------------------------------------------ card renderers
def bg_for(renderer, plan, blur=14, dark=0.25):
    sc = None
    for p in renderer.plan.segments[:plan.index][::-1]:
        if p.type in ("STORY", "COLD_OPEN", "SEED"):
            sc = p.params
            break
    if sc is None:
        return scene_still("meadow", "day", blur=blur, dark=dark)
    return scene_still(sc.get("setting", "meadow"), sc.get("time", "day"), sc.get("weather", "clear"), sc.get("bridge", "whole"), blur, dark)


def render_card(r, plan, t, dt, state):
    c = r.surf.getCanvas()
    rel = t - plan.start
    remain = plan.end - t
    import faithcards
    import shadow
    fn = {"TITLE": title_card, "QUESTION": question_card, "MANTRA": mantra_card, "QUIZ": quiz_card,
          "MISSION": mission_card, "GROWNUPS": grownups_card, "OUTRO": outro_card, "CTA": cta_card,
          "VERSE": faithcards.verse_card, "DIAGRAM": faithcards.diagram_card, "PRAYER": faithcards.prayer_card,
          "PARABLE": shadow.parable_card}[plan.type]
    c.save()
    fn(r, c, plan, t, rel, state)
    c.restore()
    if plan.type == "PRAYER":
        pass                      # the prayer card shows the words itself
    elif plan.type not in ("TITLE", "OUTRO"):
        skip = None
        if plan.type in ("MANTRA",):
            skip = r.header["MANTRA"]
        r.draw_subtitle(c, t, skip_text=skip)
    elif plan.type == "OUTRO":
        r.draw_subtitle(c, t, skip_text=r.header["MANTRA"])
    fade(c, rel, remain, 0.3)


def title_card(r, c, plan, t, rel, state):
    bg = scene_still(series.cfg()["hub"], "dawn", blur=5, dark=0.0)
    z = 1.08 + 0.05 * rel / 14
    c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-960, -540)
    c.drawImage(bg, 0, 0)
    c.restore()
    c.drawPaint(fill(shader=lin(0, 0, 0, H, [hexc("#2a1650", 0.35), hexc("#000000", 0), hexc("#2a1650", 0.45)], [0, 0.5, 1])))
    rays(c, 960, 380, rel, "#fff1a6", 0.10)
    bokeh(c, rel, r.color, 30, 5, 0.2)
    if V4 and rel < 1.2:
        c.drawPaint(fill("#fff1d8", alpha=0.3 * (1 - ease(rel / 1.2))))      # a soft warm glow, never a white flash
    elif rel < 0.6 and not V4:
        c.drawPaint(fill("#ffffff", alpha=0.8 * (1 - rel / 0.6)))
    # logo: big, then rises
    up = ease(clamp((rel - 5.3) / 0.8, 0, 1))
    # final size/place keeps the sprout ~66 px from the top: inside the title-safe area
    # (from Series 2 on, the series name rides in the ribbon over the badge instead of the tagline)
    logo(c, 960, 300 - 132 * up, 1.0 - 0.46 * up, rel, 0.3, tagline=series.ACTIVE == 1, alpha=1.0)
    # characters pop in
    order = ["bo", "gigi", "shelly", "ruby", "clover", "benny", "cody", "brij"]
    xs = [200, 410, 610, 800, 1120, 1310, 1510, 1720]
    if five_season():
        order = ["bo", "gigi", "shelly", "ruby", "pip", "clover", "olive", "benny", "cody", "brij"]
        xs = [175, 360, 535, 710, 880, 1050, 1250, 1450, 1610, 1765]
    for i, (cid, x) in enumerate(zip(order, xs)):
        u = rel - 2.3 - i * 0.16
        if u < 0:
            continue
        k = ease_out_back(clamp(u / 0.5, 0, 1))
        s = 0.78 if cid in ("bo", "clover", "olive") else 0.92
        y = 1000 + (1 - k) * 420
        draw_char(c, cid, x, y, s, rel, "joyful" if (int(rel * 0.6 + i) % 3 == 0) else "happy", wave=(i % 2 == 0 and rel > 3.5),
                  bounce=0.9 if rel < 5.5 else 0.0, phase=i * 0.37, facing=1 if x < 960 else -1)
    # episode badge
    u = rel - 5.7
    if u > 0:
        k = ease_out_back(clamp(u / 0.6, 0, 1))
        c.save(); c.translate(960, 510); c.scale(k, k)
        ep = r.ep
        col = r.color
        glow(c, 0, 0, 340, col, 0.45)
        panel(c, -560, -120, 1120, 250, 60, "#1a1028", 0.7, border=col, bw=6)
        fxlib.fruit_shape(c, -440, 10, 62, col, True, math.sin(rel * 2))
        glow(c, -440, 10, 130, col, 0.4)
        if series.ACTIVE > 1:
            ribbon(c, 0, -150, series.cfg()["title"].upper(), col, 40, 1.0)
        title = r.header["TITLE"].upper()
        tf = font("title", 66)
        lines = wrap(title, tf, 860)
        if len(lines) > 1:
            tf = font("title", 58)
            lines = wrap(title, tf, 860)
        two = len(lines) > 1
        lab = mix(col, "#ffffff", 0.35) if sum(int(col[i:i + 2], 16) for i in (1, 3, 5)) < 360 else col
        draw_text(c, f"EPISODE {ep}  ·  {series.name(ep).upper()}", -340, -62 if two else -32, font("fredoka", 44 if two else 46, 700), lab, "left")
        for i, ln in enumerate(lines[:2]):
            draw_text(c, ln, -340, (12 + i * 68) if two else 50, tf, "#ffffff", "left", outline_color="#1a1028", outline_w=6)
        c.restore()
    # sparkles
    rr = random.Random(int(rel * 3))
    for j in range(8):
        x, y = rr.uniform(100, 1820), rr.uniform(80, 600)
        tw = 0.5 + 0.5 * math.sin(rel * 6 + j * 1.7)
        c.drawPath(star_path(x, y, 14 * tw + 4, 5 * tw + 2, 4), fill("#fff6c8", alpha=0.8 * tw))


def _side_char(r, plan, t):
    for le in plan.lines:
        if le.speaker not in ("NARRATOR", "HOST", "ALL") and le.speaker in CAST:
            return le.speaker
    cid = r.header.get("THUMB_CHAR", "gigi").strip().lower()
    return cid if cid in CAST else "gigi"


def question_card(r, c, plan, t, rel, state):
    c.drawImage(bg_for(r, plan, 16, 0.3), 0, 0)
    col = r.color
    bokeh(c, rel, col, 18, 9, 0.12)
    seg = plan.seg
    f = seg.fields
    kind = plan.params.get("kind", "choice")
    head = {"choice": "WHAT WOULD YOU DO?", "predict": "WHAT WILL HAPPEN NEXT?", "think": "THINK ABOUT IT!",
            "spot": "CAN YOU SPOT IT?"}.get(kind, "WHAT WOULD YOU DO?")
    k = ease_out_back(clamp(rel / 0.5, 0, 1))
    c.save(); c.translate(1200, 92); c.scale(k, k)
    ribbon(c, 0, 0, head, col if col != "#dde8ff" else "#8aa6e8", 62)
    c.restore()
    # question panel
    a = clamp((rel - 0.25) / 0.3, 0, 1)
    if a > 0:
        qy = 175 + 30 * (1 - ease_out(a))
        panel(c, 560, qy, 1280, 200, 40, "#ffffff", 0.96 * a, border=col, bw=6)
        qf = font("fredoka", 58, 600)
        lines = wrap(f["Q"], qf, 1180)
        y0 = qy + 100 - (len(lines) - 1) * 33 + 20
        for i, ln in enumerate(lines[:2]):
            draw_text(c, ln, 1200, y0 + i * 66, qf, INK, "center", alpha=a)
    letters = [L for L in ("A", "B", "C") if L in f]
    opts_at = plan.card.get("options_at")
    oline = None
    if opts_at is not None:
        for le in plan.lines:
            if abs(le.start - opts_at) < 1e-6:
                oline = le
    marks = option_marks(oline.clip if oline else None, letters)
    cd = plan.card.get("countdown")
    for i, L in enumerate(letters):
        hl = 0.0
        if oline is not None:
            s = oline.start + marks[L]
            e = oline.start + (marks[letters[i + 1]] if i + 1 < len(letters) else oline.clip.duration + 0.2)
            if s <= t < e:
                hl = 1.0
        if cd and t >= cd[0]:
            hl = 0.5 + 0.5 * math.sin((t - cd[0]) * 4 + i * 2.1)
            hl *= 0.5 if t < cd[0] + cd[1] else 0
        option_pill(c, 620, 420 + i * 150, 1160, 122, L, f[L], t, plan.start + 0.9 + i * 0.18, hl)
    # side character
    cid = _side_char(r, plan, t)
    m, le = mouth_for(plan, cid, t)
    emo = "thinking" if not le else (le.mods.emotion if le.mods is not None and le.mods.emotion else "happy")
    if cd and cd[0] <= t < cd[0] + cd[1]:
        emo = "thinking"
    ch = CAST[cid]
    s = side_scale(cid) if five_season() else (520 / ch.height if cid != "applewood" else 0.6)
    draw_char(c, cid, 300, 990, s, t, emo, m, le is not None, 1, (0.6, -0.2) if emo == "thinking" else (0.5, 0.0), phase=0.3)
    if cd:
        countdown_ring(c, 300, 250, 100, t, cd[0], cd[1], col if col != "#dde8ff" else "#8aa6e8")
    if emo == "thinking" and not cd or (cd and t < cd[0]):
        u = rel % 3.0
        fxlib.draw_emote(c, "question", 330, 990 - ch.height * s - 10, u if u < 2.2 else -1)


def mantra_card(r, c, plan, t, rel, state):
    col = r.color if r.color != "#dde8ff" else "#8aa6e8"
    c.drawPaint(fill(shader=rad(960, 520, 1300, [mix(col, "#ffffff", 0.35), col, shade(col, -0.55)], [0, 0.45, 1])))
    rays(c, 960, 470, rel, "#ffffff", 0.10, 16)
    bokeh(c, rel, "#ffffff", 30, 11, 0.12)
    k = ease_out_back(clamp(rel / 0.5, 0, 1))
    c.save(); c.translate(960, 105); c.scale(k, k)
    ribbon(c, 0, 0, "SAY IT TOGETHER!", shade(col, -0.25), 62)
    c.restore()
    mantra = r.header["MANTRA"]
    words = [w for w in mantra.split() if any(ch.isalnum() for ch in w)]
    m1 = plan.card.get("m1")
    m2 = plan.card.get("m2")
    m3 = plan.card.get("m3")
    # which phase
    phase, wt, clip = None, None, None
    for nm, val in (("m1", m1), ("m2", m2), ("m3", m3)):
        if val and val[0] <= t < val[0] + val[1].duration * (1.15 if nm == "m2" else 1.0) + 0.6:
            phase, wt, clip = nm, val[0], val[1]
    # word-level progress
    prog = -1.0
    if phase in ("m1", "m3") and clip.words:
        u = t - wt
        for i, w in enumerate(clip.words[:len(words)]):
            if u >= w[0]:
                prog = i + clamp((u - w[0]) / max(0.05, w[1] - w[0]), 0, 1)
    elif phase == "m2":
        u = (t - wt) / (clip.duration * 1.15)
        prog = u * len(words)
    elif m3 and t >= m3[0] + m3[1].duration:
        prog = len(words) + 1
    shown = m1 is not None and t >= m1[0] - 0.4
    if shown:
        a = clamp((t - m1[0] + 0.4) / 0.4, 0, 1)
        f = font("title", 92)
        sp = max(f.measureText(" "), 40)
        lines = wrap(mantra.upper(), f, 1560 - 4 * sp)
        idx = 0
        ph = len(lines) * 112 + 70
        py = 330 - ph / 2
        panel(c, 120, py, 1680, ph, 50, "#1a1028", 0.55 * a, border="#ffffff", bw=4)
        y = py + 35 + 82
        for ln in lines:
            ws = ln.split()
            tw = sum(f.measureText(w) for w in ws) + sp * (len(ws) - 1)
            x = 960 - tw / 2
            for w in ws:
                ww = f.measureText(w)
                spoken = any(ch.isalnum() for ch in w)
                if not spoken:
                    idx -= 1
                h = clamp(prog - idx, 0, 1)
                pop = 1 + 0.09 * math.sin(math.pi * h) if 0 < h < 1 else 1.0
                c.save(); c.translate(x + ww / 2, y); c.scale(pop, pop)
                colw = mix("#cfc6e0", "#ffe066", h) if prog >= 0 else "#ffffff"
                if h > 0:
                    glow(c, x + ww / 2, y - 30, ww * 0.7, "#ffd23f", 0.35 * h * a)
                draw_text(c, w, 0, 0, f, colw, "center", outline_color="#2a1640", outline_w=14, alpha=a,
                          shadow=(0, 8, "#000000", 0.3, 3))
                c.restore()
                x += ww + sp
                idx += 1
            y += 112
    if phase == "m2":
        u = t - wt
        kk = ease_out_back(clamp(u / 0.4, 0, 1))
        c.save(); c.translate(960, 560); c.scale(kk * (1 + 0.05 * math.sin(t * 8)), kk * (1 + 0.05 * math.sin(t * 8)))
        ribbon(c, 0, 0, "YOUR TURN!", soft("#ff5c8a"), 64)
        c.restore()
    # kids row
    chorus = phase == "m3"
    beat = phase in ("m2", "m3")
    row = kids()
    for i, cid in enumerate(row):
        x = 220 + i * 296 if len(row) == 6 else 190 + i * 1540 / (len(row) - 1)
        m = 0.0
        sp = False
        if chorus:
            fi = int((t - wt) * FPS)
            env = r.chorus_env(clip) if hasattr(r, "chorus_env") else None
            m = float(env[fi]) if env is not None and 0 <= fi < len(env) else 0.5 + 0.4 * math.sin(t * 14 + i)
            sp = True
        emo = "joyful" if chorus else ("excited" if phase == "m2" else "happy")
        hop_t = None
        if phase in ("m1", "m3") and clip is not None and clip.words:
            for w in clip.words[:len(words)]:
                if wt + w[0] + i * 0.035 <= t:
                    hop_t = wt + w[0] + i * 0.035
        draw_char(c, cid, x, 1030, 0.92, t, emo, m, sp, 1 if x < 960 else -1, (0.0, 0.05),
                  wave=(phase == "m2" and i % 2 == 0), bounce=1.9 if phase == "m2" else 0.0, phase=i * 0.21,
                  hop_t=hop_t, cheer=prog > len(words) and not chorus)


def quiz_card(r, c, plan, t, rel, state):
    c.drawImage(scene_still("virtue_tree", "day", blur=16, dark=0.25), 0, 0)
    col = r.color if r.color != "#dde8ff" else "#8aa6e8"
    bokeh(c, rel, "#fff1a6", 20, 13, 0.12)
    k = ease_out_back(clamp(rel / 0.5, 0, 1))
    c.save(); c.translate(1120, 92); c.scale(k, k)
    ribbon(c, 0, 0, "QUIZ TIME!", soft("#ff8a2b"), 66)
    c.restore()
    qs = plan.card.get("q", [])
    cur = None
    for i, qd in enumerate(qs):
        if qd["start"] <= t:
            cur = i
    done = sum(1 for qd in qs if t >= qd["reveal"])
    for j in range(3):
        x = 1530 + (j - 1) * 70           # clear of the watermark corner
        lit = j < done
        c.drawPath(star_path(x, 95, 30, 13, 5), fill("#ffd23f" if lit else "#ffffff", alpha=1.0 if lit else 0.35))
        c.drawPath(star_path(x, 95, 30, 13, 5), stroke("#8a5a00" if lit else "#ffffff", 3, 0.8))
    bo_emo, bo_act = "happy", None
    if cur is not None and t < qs[-1]["end"]:
        qd = qs[cur]
        q = plan.seg.quiz[cur]
        u = t - qd["start"]
        slide = 1 - ease_out(clamp(u / 0.5, 0, 1))
        outk = ease(clamp((t - (qd["end"] - 0.35)) / 0.35, 0, 1))
        dx = 900 * slide - 1400 * outk
        c.save(); c.translate(dx, 0)
        panel(c, 560, 170, 1280, 210, 40, "#ffffff", 0.96, border=col, bw=6)
        draw_text(c, f"QUESTION {cur + 1} OF {len(qs)}", 600, 212, font("fredoka", 32, 700), shade(col, -0.3), "left")
        qf = font("fredoka", 54, 600)
        lines = wrap(q["Q"], qf, 1180)
        for i, ln in enumerate(lines[:2]):
            draw_text(c, ln, 1200, 282 + i * 62 - (20 if len(lines) > 1 else -10), qf, INK, "center")
        oline = None
        for le in plan.lines:
            if abs(le.start - qd["opts_at"]) < 1e-6:
                oline = le
        marks = option_marks(oline.clip if oline else None, ["A", "B", "C"])
        revealed = t >= qd["reveal"]
        for i, L in enumerate(("A", "B", "C")):
            hl = 0.0
            if oline is not None:
                s = oline.start + marks[L]
                e = oline.start + (marks[("A", "B", "C")[i + 1]] if i < 2 else oline.clip.duration + 0.2)
                if s <= t < e:
                    hl = 1.0
            st_ = None
            if revealed:
                st_ = "correct" if L == q["ANSWER"] else "wrong"
            option_pill(c, 620, 420 + i * 150, 1160, 122, L, q[L], t, qd["start"] + 0.4 + i * 0.12, hl, st_)
        c.restore()
        cd = qd["countdown"]
        countdown_ring(c, 290, 250, 100, t, cd[0], cd[1], col)
        if cd[0] <= t < qd["reveal"]:
            bo_emo = "thinking"
        elif revealed and t < qd["reveal"] + 2.0:
            bo_emo, bo_act = "joyful", "cheer"
            if not state.get(("burst", cur)):
                state[("burst", cur)] = True
                state.setdefault("parts", fxlib.Particles()).sparkle(1180, 420 + ["A", "B", "C"].index(q["ANSWER"]) * 150 + 60, t, soft("#7dffb0"), 30)
    else:
        # superstar finale
        u = t - (qs[-1]["end"] if qs else plan.start)
        kk = ease_out_back(clamp(u / 0.6, 0, 1))
        c.save(); c.translate(1150, 470); c.scale(kk, kk); c.rotate(6 * math.sin(t * 2))
        glow(c, 0, 0, 380, "#ffd23f", 0.6)
        c.drawPath(star_path(0, 0, 230, 105, 5), fill(shader=rad(-40, -60, 260, ["#fff6c8", "#ffd23f", "#ff9f1a"])))
        c.drawPath(star_path(0, 0, 230, 105, 5), stroke("#8a5a00", 8))
        c.restore()
        if kk > 0.2:
            draw_text(c, "SUPERSTAR!", 1150, 800, font("title", 96), "#ffffff", "center", outline_color="#8a3a00", outline_w=14, alpha=clamp(u / 0.4, 0, 1))
        bo_emo, bo_act = "joyful", "cheer"
        if not state.get("conf"):
            state["conf"] = True
            state.setdefault("parts", fxlib.Particles()).confetti(t)
    arms = (155 + 10 * math.sin(t * 12), 155 + 10 * math.sin(t * 12 + 1)) if bo_act == "cheer" else None
    draw_char(c, "bo", 290, 1000, 1.15, t, bo_emo, 0, False, 1, (0.6, -0.4) if bo_emo == "thinking" else (0.4, 0.0), arms=arms,
              bounce=1.2 if bo_act else 0.0)
    if "parts" in state:
        state["parts"].draw(c, t)


def mission_card(r, c, plan, t, rel, state):
    c.drawImage(scene_still("meadow", "day", blur=14, dark=0.15), 0, 0)
    col = r.color if r.color != "#dde8ff" else "#8aa6e8"
    k = ease_out_back(clamp(rel / 0.6, 0, 1))
    c.save()
    c.translate(1160, 576)                # top-right corner stays below the watermark
    c.rotate(-2.0)
    c.scale(k * 0.96, k * 0.96)
    # notebook page
    c.drawPath(rrect_path(-640 + 10, -400 + 16, 1280, 800, 26), fill("#1a1028", alpha=0.3, blur=12))
    c.drawPath(rrect_path(-640, -400, 1280, 800, 26), fill("#fffdf4"))
    for i in range(12):
        y = -250 + i * 58
        c.drawLine(-600, y, 600, y, stroke("#bcd4f0", 2.5, 0.9))
    c.drawLine(-520, -390, -520, 390, stroke("#ff9aa2", 3))
    for i in range(9):
        c.drawCircle(-600, -330 + i * 82, 14, fill("#d8d0e2"))
        c.drawPath(smooth_open([(-640, -330 + i * 82), (-600, -345 + i * 82), (-588, -330 + i * 82)]), stroke("#8a8296", 5))
    # the title says what the narrator says ("Your Story Keeper Mission!"), else the virtue's name
    said = " ".join((le.text or "") for le in getattr(plan, "lines", []))
    m = re.search(r"\bYour ([A-Z][\w'’-]*(?: [A-Z][\w'’-]*){0,2}) Mission\b", said)
    title = f"YOUR {(m.group(1) if m else series.name(r.ep)).upper()} MISSION"
    size = 70
    while size > 44 and font("title", size).measureText(title) > 1060:
        size -= 2
    draw_text(c, title, 40, -290, font("title", size), col, "center", outline_color=shade(col, -0.55), outline_w=8)
    text = plan.seg.fields.get("TEXT", "")
    hf = font("hand", 60)
    lines = wrap(text, hf, 980)
    total = sum(len(l) for l in lines)
    rev = clamp((rel - 1.0) / max(2.5, len(text) / 30), 0, 1) * total
    used = 0
    for i, ln in enumerate(lines[:6]):
        n = int(clamp(rev - used, 0, len(ln)))
        if n > 0:
            draw_text(c, ln[:n], -470, -195 + i * 116 / 2 * 2 if False else -192 + i * 58 * 2, hf, "#24408e", "left")
        used += len(ln)
    # checkbox
    by = 300
    c.drawPath(rrect_path(-470, by - 40, 52, 52, 8), stroke("#24408e", 5))
    draw_text(c, "I did it!  (ask a grown-up to tick it)", -396, by, font("hand", 46), "#24408e", "left", alpha=0.85)
    # stamp
    u = rel - 4.2
    if u > 0:
        sk = 1 + 1.2 * (1 - ease_out(clamp(u / 0.25, 0, 1)))
        c.save(); c.translate(430, 230); c.rotate(-12); c.scale(sk, sk)
        a = clamp(u / 0.15, 0, 1)
        c.drawPath(rrect_path(-170, -58, 340, 116, 18), stroke("#e0303a", 9, 0.85 * a))
        draw_text(c, "ACCEPTED!", 0, 24, font("title", 58), "#e0303a", "center", alpha=0.85 * a)
        c.restore()
    c.restore()
    cid = _side_char(r, plan, t)
    m, le = mouth_for(plan, cid, t)
    s = side_scale(cid) if five_season() else 520 / CAST[cid].height
    draw_char(c, cid, 250, 1000, s, t, "excited" if not le else "happy", m, le is not None, 1, (0.5, -0.1),
              arms=(20, 70 + 10 * math.sin(t * 2)), phase=0.5)
    sp = rel % 4
    if sp < 2.2:
        fxlib.draw_emote(c, "sparkle", 280, 1000 - (CAST[cid].height * s if five_season() else 520) - 10, sp)


def grownups_card(r, c, plan, t, rel, state):
    c.drawImage(scene_still("cottage", "night", blur=12, dark=0.35), 0, 0)
    c.drawPaint(fill(shader=lin(0, 0, W, 0, [hexc("#0e0a1c", 0.75), hexc("#0e0a1c", 0.35)])))
    a = clamp(rel / 0.5, 0, 1)
    panel(c, 110, 120, 1180, 790, 44, "#fffaf0", 0.95 * a, border="#e8c98a", bw=5)
    draw_text(c, "GROWN-UPS' CORNER", 180, 225, font("title", 64), "#7a4a8a", "left", alpha=a)
    draw_text(c, f"For parents & teachers  ·  {series.name(r.ep)}", 182, 285, font("fredoka", 36, 500), "#8a7a6a", "left", alpha=a)
    fxlib.heart(c, 1200, 200, 34, "#ff6f8f", a)
    pts = plan.seg.points
    dur = plan.end - plan.start
    pf = font("nunito", 40, 700)
    y = 370
    for i, ptxt in enumerate(pts):
        at = 1.2 + i * max(2.0, (dur - 4) / max(1, len(pts)) * 0.55)
        u = rel - at
        if u < 0:
            break
        aa = clamp(u / 0.4, 0, 1)
        dx = 30 * (1 - ease_out(aa))
        c.drawCircle(195 + dx, y - 14, 24, fill("#7a4a8a", alpha=aa))
        draw_text(c, str(i + 1), 195 + dx, y, font("fredoka", 32, 700), "#ffffff", "center", alpha=aa)
        lines = wrap(ptxt, pf, 1000)
        for j, ln in enumerate(lines):
            draw_text(c, ln, 240 + dx, y + j * 52, pf, "#3a2a40", "left", alpha=aa)
        y += len(lines) * 52 + 42
    # Bo and Clover by the fire
    m, le = mouth_for(plan, "clover", t)
    draw_char(c, "clover", 1480, 1010, 1.05, t, "loving", 0, False, -1, (0.3, 0.05), phase=0.2)
    draw_char(c, "bo", 1730, 1010, 1.0, t, "happy", 0, False, -1, (0.3, 0.05), phase=0.9)


def outro_card(r, c, plan, t, rel, state):
    c.drawImage(scene_still("meadow", "sunset", blur=0), 0, 0)
    c.drawPaint(fill(shader=lin(0, 0, 0, H, [hexc("#2a1650", 0.25), hexc("#000000", 0)], [0, 0.6])))
    rays(c, 960, 300, rel, "#fff1a6", 0.07)
    logo(c, 960, 180, 0.52, rel + 5, 0.0, tagline=False)
    order = ["benny", "gigi", "shelly", "bo", "clover", "ruby", "cody", "brij"]
    xs = [170, 390, 600, 830, 1090, 1320, 1530, 1750]
    if five_season():
        order = ["benny", "gigi", "shelly", "olive", "bo", "pip", "clover", "ruby", "cody", "brij"]
        xs = [150, 330, 505, 680, 870, 1030, 1185, 1380, 1565, 1760]
    bye = None
    for le in plan.lines:
        if le.speaker == "ALL":
            bye = le
    for i, (cid, x) in enumerate(zip(order, xs)):
        s = 0.8 if cid in ("bo", "clover", "olive") else 0.95
        m, sp = 0.0, False
        if bye and bye.start <= t < bye.end and cid in kids():
            fi = int((t - bye.start) * FPS)
            m = _mv(bye, fi)
            sp = True
        waving = bye is not None and t >= bye.start - 0.3
        draw_char(c, cid, x, 1010, s, t, "joyful" if waving else "happy", m, sp, 1 if x < 960 else -1, (0.0, 0.05),
                  wave=waving or (i % 3 == 0), phase=i * 0.37)
    ma = plan.card.get("mantra_at")
    mle = None
    for le in plan.lines:
        if ma is not None and abs(le.start - ma) < 1e-6:
            mle = le
    if mle and t >= mle.start - 0.2:
        a = clamp((t - mle.start + 0.2) / 0.4, 0, 1) * (1 - clamp((t - (plan.end - 3.4)) / 0.4, 0, 1))
        f = font("title", 70)
        lines = wrap(r.header["MANTRA"].upper(), f, 1460)
        prog = -1
        for i, w in enumerate(mle.clip.words):
            if t - mle.start >= w[0]:
                prog = i + 1
        idx = 0
        y = 420 - (len(lines) - 1) * 40
        for ln in lines:
            ws = ln.split()
            sp_ = max(f.measureText(" "), 30)
            tw = sum(f.measureText(w) for w in ws) + sp_ * (len(ws) - 1)
            x = 960 - tw / 2
            for w in ws:
                ww = f.measureText(w)
                colw = "#ffe066" if idx < prog else "#ffffff"
                if not any(ch.isalnum() for ch in w):
                    colw = "#ffe066" if idx - 1 < prog else "#ffffff"
                    idx -= 1
                draw_text(c, w, x, y, f, colw, "left", outline_color="#2a1640", outline_w=12, alpha=a)
                x += ww + sp_
                idx += 1
            y += 84
    # end slate
    end_u = t - (plan.end - 3.2)
    if end_u > 0:
        a = clamp(end_u / 0.5, 0, 1)
        c.drawPaint(fill("#120c1e", alpha=0.65 * a))
        nt = getattr(r, "next_title", None)
        if nt:
            draw_text(c, "NEXT EPISODE", 960, 470, font("fredoka", 48, 700), "#ffe066", "center", alpha=a)
            draw_text(c, nt, 960, 570, font("title", 84), "#ffffff", "center", outline_color="#2a1640", outline_w=10, alpha=a)
        else:
            draw_text(c, "Thank you for watching the whole series!", 960, 520, font("title", 64), "#ffffff", "center", outline_color="#2a1640", outline_w=10, alpha=a)
        draw_text(c, series.cfg()["title"], 960, 680, font("fredoka", 44, 600), "#ffffff", "center", alpha=a * 0.9)


# ------------------------------------------------------------------ LIKE & SUBSCRIBE
def thumbs_up(c, x, y, s, col, ink="#2b2233"):
    """The familiar thumbs-up icon, about 100*s px tall, centred at (x, y)."""
    icons.draw(c, "thumb", x, y, 100 * s, col)


def glove(c, x, y, s, press=0.0, ink="#2b2233"):
    """Cartoon pointing hand; (x, y) is the fingertip."""
    c.save(); c.translate(x, y); c.rotate(-24); c.scale(s * (1 - 0.1 * press), s * (1 - 0.1 * press))
    c.drawOval(ellipse(10, 112, 52, 46), fill("#000000", alpha=0.18, blur=10))
    finger = skia.Path(); finger.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-15, 0, 15, 82), 15, 15))
    palm = skia.Path(); palm.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-22, 54, 52, 132), 30, 30))
    cuff = skia.Path(); cuff.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-12, 124, 48, 150), 10, 10))
    for pth in (cuff, palm, finger):
        c.drawPath(pth, fill("#ffffff")); c.drawPath(pth, stroke(ink, 5))
    for xx in (14, 32):
        c.drawLine(xx, 70, xx, 92, stroke(ink, 3.5))
    c.restore()


def yt_button(c, cx, cy, w, h, label, base, on, k, icon=None, tapped=0.0, icon_cols=None):
    """A clean, rounded app-style button: icon + label, centred, with a soft shadow.
    base = (fill off, fill on, text off, text on); icon_cols = (icon off, icon on), default the text colours.
    on = 0..1 (tapped state blend); the icon gives a little pop (thumb), ring (bell) or nudge (share) when tapped."""
    if k <= 0:
        return
    base = tuple(soft(b_) for b_ in base)
    icon_cols = tuple(soft(b_) for b_ in icon_cols) if icon_cols else (base[2], base[3])
    sq = 1 - 0.12 * math.sin(math.pi * clamp(tapped / 0.18, 0, 1)) if 0 < tapped < 0.18 else 1 + 0.12 * math.sin(math.pi * clamp((tapped - 0.18) / 0.3, 0, 1)) if 0.18 <= tapped < 0.48 else 1.0
    c.save(); c.translate(cx, cy); c.scale(k * sq, k * (2 - sq) if sq != 1 else k)
    body = _rr_path(-w / 2, -h / 2, w, h, h / 2)
    c.save(); c.translate(0, h * 0.09); c.drawPath(body, fill("#000000", alpha=0.28, blur=h * 0.09)); c.restore()
    colr = mix(base[0], base[1], on)
    c.drawPath(body, fill(shader=lin(0, -h / 2, 0, h / 2, [mix(colr, "#ffffff", 0.18), colr, shade(colr, -0.1)])))
    c.drawPath(body, stroke("#2b2233", h * 0.045, 0.9))
    hi = _rr_path(-w / 2 + h * 0.3, -h / 2 + h * 0.09, w - h * 0.6, h * 0.16, h * 0.08)
    c.drawPath(hi, fill("#ffffff", alpha=0.3))
    tc = mix(base[2], base[3], on)
    ic = mix(icon_cols[0], icon_cols[1], on)
    pad, isz, gap = h * 0.34, (h * 0.56 if icon else 0), (h * 0.14 if icon else 0)
    size = h * 0.5
    f = font("title", size)
    tw = f.measureText(label)
    avail = w - 2 * pad - isz - gap
    if tw > avail:                                  # long labels shrink to fit the pill
        size *= avail / tw
        f = font("title", size)
        tw = f.measureText(label)
    x0 = -(isz + gap + tw) / 2
    if icon:
        ix = x0 + isz / 2
        u = tapped
        if icon in ("thumb", "like"):
            pop = 1 + 0.28 * math.sin(math.pi * clamp(u / 0.35, 0, 1)) if u > 0 else 1.0
            icons.draw(c, "thumb", ix, -h * 0.02, isz * pop, ic, rot=-12 * math.sin(math.pi * clamp(u / 0.35, 0, 1)) if u > 0 else 0)
        elif icon in ("bell", "play"):
            ring = 18 * math.sin(u * 22) * math.exp(-u * 3.2) if u > 0 else 0.0
            icons.draw(c, "bell", ix, -h * 0.01, isz * 0.95, ic, rot=ring)
            if u > 0 and u < 1.2:
                icons.bell_rays(c, ix, -h * 0.01, isz * 0.8, ic, alpha=clamp(1.2 - u, 0, 1))
        elif icon == "share":
            nud = h * 0.08 * math.sin(math.pi * clamp(u / 0.3, 0, 1)) if u > 0 else 0.0
            icons.draw(c, "share", ix + nud, -h * 0.01, isz, ic)
    dark_text = sum(int(tc[i:i + 2], 16) for i in (1, 3, 5)) < 300
    draw_text(c, label, x0 + isz + gap + tw / 2, size * 0.36, f, tc, "center",
              outline_color=None if dark_text else "#2b2233", outline_w=0 if dark_text else h * 0.06)
    c.restore()


REMIND_T = 5.4


def reminder_pop(c, u):
    """Small top-left Like / Subscribe / Share reminder (v2). u = seconds since it started."""
    if u < 0 or u > REMIND_T:
        return
    k_in = ease_out_back(clamp(u / 0.45, 0, 1))
    k_out = ease(clamp((u - (REMIND_T - 0.5)) / 0.5, 0, 1))
    off = -700 * (1 - k_in) - 700 * k_out
    c.save()
    c.translate(36 + off, 34)
    c.scale(0.4, 0.4)
    panel(c, 0, 0, 1488, 178, r=89, col="#ffffff", alpha=0.9, border="#2b2233", bw=6, shadow=True)
    # a quick glint sweeps across the panel as it lands, so it reads as a little flash
    g = clamp((u - 0.4) / 0.55, 0, 1)
    if 0 < g < 1:
        c.save()
        clip = skia.Path(); clip.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(0, 0, 1488, 178), 89, 89))
        c.clipPath(clip, skia.ClipOp.kIntersect, True)
        gx = -300 + 2100 * ease(g)
        c.drawPath(poly([(gx, -10), (gx + 140, -10), (gx + 40, 190), (gx - 100, 190)]),
                   fill("#ffffff", alpha=(0.3 if V4 else 0.75) * math.sin(math.pi * g)))
        c.restore()
    taps = {"like": 1.2, "sub": 2.1, "share": 3.0}
    on1 = clamp((u - taps["like"]) / 0.15, 0, 1)
    on2 = clamp((u - taps["sub"]) / 0.15, 0, 1)
    on3 = clamp((u - taps["share"]) / 0.15, 0, 1)
    yt_button(c, 244, 89, 440, 120, "LIKED!" if on1 > 0.5 else "LIKE", ("#ffffff", "#2f7cff", "#2b2233", "#ffffff"),
              on1, 1.0, icon="thumb", tapped=u - taps["like"], icon_cols=("#2f7cff", "#ffffff"))
    yt_button(c, 784, 89, 600, 120, "SUBSCRIBED" if on2 > 0.5 else "SUBSCRIBE", ("#ff2626", "#e4e4ea", "#ffffff", "#2b2233"),
              on2, 1.0, icon="bell", tapped=u - taps["sub"])
    yt_button(c, 1284, 89, 360, 120, "SHARED!" if on3 > 0.5 else "SHARE", ("#ffffff", "#1fbf5b", "#2b2233", "#ffffff"), on3, 1.0,
              icon="share", tapped=u - taps["share"], icon_cols=("#1fbf5b", "#ffffff"))
    # the tapping hand travels from button to button
    stops = [(244, taps["like"]), (784, taps["sub"]), (1284, taps["share"])]
    hx = stops[0][0]
    for (x0, t0), (x1, t1) in zip(stops, stops[1:]):
        if u >= t0:
            hx = x0 + (x1 - x0) * ease(clamp((u - t0 - 0.25) / (t1 - t0 - 0.35), 0, 1))
    press = max((math.sin(math.pi * clamp((u - tt + 0.12) / 0.3, 0, 1)) for _, tt in stops), default=0.0)
    if 0.5 < u < REMIND_T - 0.4:
        glove(c, hx + 40, 120 - 18 * press, 0.8, press)
    c.restore()


def _rr_path(x, y, w, h, r):
    p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r))
    return p


def cta_card(r, c, plan, t, rel, state):
    col = r.color if r.color != "#dde8ff" else "#8aa6e8"
    c.drawImage(scene_still("meadow", "day", blur=12, dark=0.0), 0, 0)
    c.drawPaint(fill(shader=rad(960, 480, 1300, [hexc(mix(col, "#ffffff", 0.5), 0.15), hexc(col, 0.35), hexc(shade(col, -0.5), 0.75)], [0, 0.5, 1])))
    rays(c, 960, 520, rel, "#ffffff", 0.12, 18)
    bokeh(c, rel, "#ffffff", 26, 21, 0.14)
    end = plan.params.get("pos") == "end"
    taps = plan.card.get("taps", {})
    tl, ts = taps.get("like", plan.start + 2.0), taps.get("sub", plan.start + 3.2)
    # ribbon
    k = ease_out_back(clamp((rel - 0.15) / 0.45, 0, 1))
    if k > 0:
        c.save(); c.translate(960, 150); c.scale(k, k); c.rotate(-2 + 1.5 * math.sin(t * 2.4))
        ribbon(c, 0, 0, "ASK A GROWN-UP TO TAP!", shade(col, -0.2), 60)
        c.restore()
    # buttons
    k1 = ease_out_back(clamp((rel - 0.35) / 0.45, 0, 1), 2.2)
    k2 = ease_out_back(clamp((rel - 0.6) / 0.45, 0, 1), 2.2)
    on1 = clamp((t - tl) / 0.15, 0, 1)
    on2 = clamp((t - ts) / 0.15, 0, 1)
    wob1 = 1 + 0.03 * math.sin(t * 5.2) * (1 - on1)
    wob2 = 1 + 0.03 * math.sin(t * 5.2 + 1.3) * (1 - on2)
    yt_button(c, 960, 430, 560, 150, "LIKED!" if on1 > 0.5 else "LIKE", ("#ffffff", "#2f7cff", "#2b2233", "#ffffff"), on1,
              k1 * wob1, "thumb", t - tl, icon_cols=("#2f7cff", "#ffffff"))
    yt_button(c, 960, 655, 700, 150, "SUBSCRIBED!" if on2 > 0.5 else "SUBSCRIBE", ("#ff2626", "#e4e4ea", "#ffffff", "#2b2233"),
              on2, k2 * wob2, "bell", t - ts)
    # bursts
    parts = state.setdefault("parts", fxlib.Particles())
    if t >= tl and not state.get("b1"):
        state["b1"] = True
        parts.sparkle(1000, 430, t, soft("#7fd0ff"), 34)
        parts.hearts(960, 380, t)
    if t >= ts and not state.get("b2"):
        state["b2"] = True
        parts.sparkle(960, 655, t, "#ffe27a", 40)
        parts.confetti(t)
    # characters
    spk = plan.card.get("speaker", "gigi")
    buddy = plan.card.get("buddy", "benny")
    le = None
    for l_ in plan.lines:
        if l_.start <= t < l_.end:
            le = l_
    def mouth_of(cid):
        if le is not None and cid in le.actors:
            fi = int((t - le.start) * FPS)
            return _mv(le, fi), True
        return 0.0, False
    m1, s1 = mouth_of(spk)
    m2, s2 = mouth_of(buddy)
    cheer = t >= ts
    draw_char(c, spk, 215, 960, 1.12, t, "excited" if not cheer else "joyful", m1, s1, 1, (0.6, -0.2),
              wave=(not s1 and not cheer), bounce=1.7 if cheer else 0.0, phase=0.1, cheer=cheer and not s1,
              hop_t=tl if t - tl < 0.5 else (ts if t - ts < 0.5 else None))
    draw_char(c, buddy, 1705, 960, 1.1, t, "joyful" if cheer else "happy", m2, s2, -1, (0.6, -0.2),
              wave=not s2, bounce=1.9 if cheer else 0.0, phase=0.6, cheer=cheer and not s2)
    parts.draw(c, t)
    # tapping hand
    pts = [(rel_t, x, y) for rel_t, x, y in (
        (plan.start + 0.0, 1500, 1250), (tl - 0.45, 1500, 1250), (tl - 0.05, 1060, 470), (tl + 0.35, 1080, 500),
        (ts - 0.4, 1080, 520), (ts - 0.05, 1120, 690), (ts + 0.5, 1160, 720), (plan.end - 0.6, 1160, 720),
        (plan.end, 1700, 1250))]
    hx, hy = pts[0][1], pts[0][2]
    for (a0, x0, y0), (a1, x1, y1) in zip(pts, pts[1:]):
        if a0 <= t <= a1:
            u = ease(clamp((t - a0) / max(1e-3, a1 - a0), 0, 1))
            hx, hy = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
            break
        if t > a1:
            hx, hy = x1, y1
    press = max(math.sin(math.pi * clamp((t - tl + 0.05) / 0.2, 0, 1)), math.sin(math.pi * clamp((t - ts + 0.05) / 0.2, 0, 1)))
    glove(c, hx, hy, 1.0, press)
    if plan.params.get("pos") == "end":
        pass
