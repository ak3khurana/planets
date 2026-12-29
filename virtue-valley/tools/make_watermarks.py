#!/usr/bin/env python3
"""Five candidate "Virtue Valley" corner watermarks (transparent PNGs, drawn at 1:1 for a
1920x1080 video, plus a 4x master), and a preview sheet that shows each one on real frames.

usage: make_watermarks.py [--frames f1.png f2.png ...]
Writes branding/watermarks/wmN_<name>.png (+ _4x.png) and branding/watermarks/preview_wmN.jpg
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))

import skia  # noqa: E402

from art import draw_text, fill, font, glow, lin, mix, rad, shade, smooth_closed, stroke  # noqa: E402
import fxlib  # noqa: E402

OUT = os.path.join(ROOT, "branding", "watermarks")
INK = "#3a1f4d"
# placement on a 1920x1080 frame: anchored to the top-right corner
MARGIN_R, MARGIN_T = 96, 54          # inside the 5% title-safe area (matches apply_watermark.py)


def sprout(c, x, y, s, a=1.0, outline=None):
    c.save(); c.translate(x, y); c.scale(s, s)
    parts = [(smooth_closed([(0, 0), (-2, -14), (0, -22), (2, -14)]), "#3f9a46"),
             (smooth_closed([(0, -16), (14, -34), (36, -30), (18, -14)]), "#58b85c"),
             (smooth_closed([(0, -16), (-12, -30), (-32, -26), (-16, -12)]), "#7fd36b")]
    if outline:
        for p, _ in parts:
            c.drawPath(p, stroke(outline, 4.5, a))
    for p, col in parts:
        c.drawPath(p, fill(col, alpha=a))
    c.restore()


def heart_apple(c, x, y, r, a=1.0):
    """A little red apple with a heart-shaped body: the 'fruit of a good heart'."""
    c.save(); c.translate(x, y)
    p = skia.Path()
    p.moveTo(0, -r * 0.55)
    p.cubicTo(r * 0.35, -r * 1.05, r * 1.15, -r * 0.7, r * 0.95, -r * 0.05)
    p.cubicTo(r * 0.82, r * 0.5, r * 0.3, r * 0.85, 0, r * 0.98)
    p.cubicTo(-r * 0.3, r * 0.85, -r * 0.82, r * 0.5, -r * 0.95, -r * 0.05)
    p.cubicTo(-r * 1.15, -r * 0.7, -r * 0.35, -r * 1.05, 0, -r * 0.55)
    p.close()
    c.drawPath(p, fill(shader=rad(-r * 0.35, -r * 0.4, r * 1.6, ["#ff8a8a", "#ef3b3b", "#b81f2e"]), alpha=a))
    c.drawPath(p, stroke("#7a1020", r * 0.09, a))
    c.drawOval(skia.Rect.MakeXYWH(-r * 0.62, -r * 0.42, r * 0.34, r * 0.22), fill("#ffffff", alpha=0.6 * a))
    c.drawLine(0, -r * 0.55, r * 0.08, -r * 0.95, stroke("#6b3e1f", r * 0.11, a))
    c.drawPath(smooth_closed([(r * 0.06, -r * 0.85), (r * 0.42, -r * 1.12), (r * 0.7, -r * 0.98), (r * 0.36, -r * 0.8)]),
               fill("#58b85c", alpha=a))
    c.restore()


def soft_shadow(c, path_fn, blur=6, alpha=0.45, dy=3):
    p = skia.Paint(AntiAlias=True)
    p.setColor(skia.Color(20, 10, 30, int(255 * alpha)))
    p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    c.save(); c.translate(0, dy); path_fn(c, p); c.restore()


# ------------------------------------------------------------------ the five designs
# each: draw(c) in a local box (0,0)-(w,h); returns nothing.  ALPHA is the overall opacity on video.
def wm_golden_wordmark(c, w, h):
    """1. The show's own two-line logo in miniature (gold VIRTUE, green VALLEY, sprout on the I)."""
    f = font("title", 44)
    for row, word in enumerate(("VIRTUE", "VALLEY")):
        y = 52 + row * 44
        gcol = ["#ffe066", "#ffb703"] if row == 0 else ["#b6f06a", "#45b649"]
        sh = lin(0, y - 34, 0, y, gcol)
        draw_text(c, word, w / 2, y, f, "#ffffff", "center", outline_color=INK, outline_w=7,
                  shadow=(0, 3, "#1a1028", 0.45, 2))
        draw_text(c, word, w / 2, y, f, "#ffffff", "center", shader=sh)
        if row == 0:
            tw = f.measureText(word)
            ix = w / 2 - tw / 2 + f.measureText("VIRT") + f.measureText("U") * 0.05
            sprout(c, ix - 4, y - 36, 0.62)


def wm_fruit_seal(c, w, h):
    """2. A round seal: heart-apple in the middle, VIRTUE VALLEY around the rim."""
    cx, cy, r = w / 2, h / 2, min(w, h) / 2 - 4
    soft_shadow(c, lambda k, p: k.drawCircle(cx, cy, r, p))
    c.drawCircle(cx, cy, r, fill(shader=rad(cx - r * 0.3, cy - r * 0.4, r * 1.6, ["#fffdf2", "#fff1c9", "#ffd98a"])))
    c.drawCircle(cx, cy, r, stroke("#2f8f46", 6))
    c.drawCircle(cx, cy, r - 9, stroke("#c9a24a", 1.6, 0.9))
    heart_apple(c, cx, cy + 4, r * 0.36)
    # curved rim text
    f = font("fredoka", 15.5, 700)
    text = "VIRTUE  VALLEY"
    rr = r - 19
    total = sum(f.measureText(ch) for ch in text) * 1.12
    a0 = -math.pi / 2 - (total / rr) / 2
    a = a0
    for ch in text:
        cw = f.measureText(ch) * 1.12
        mid = a + cw / 2 / rr
        c.save(); c.translate(cx + math.cos(mid) * rr, cy + math.sin(mid) * rr); c.rotate(math.degrees(mid) + 90)
        draw_text(c, ch, 0, 5, f, "#2a6b35", "center")
        c.restore()
        a += cw / rr
    # three tiny fruits along the bottom rim
    for k, col in enumerate(("#ffc83d", "#4cd07d", "#9b6bff")):
        ang = math.pi / 2 + (k - 1) * 0.42
        fxlib.fruit_shape(c, cx + math.cos(ang) * (rr + 1), cy + math.sin(ang) * (rr + 1), 6.5, col, True)


def wm_leaf_pill(c, w, h):
    """3. A friendly green pill: sprout + 'Virtue Valley' in white."""
    rr = skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(3, 3, w - 3, h - 3), (h - 6) / 2, (h - 6) / 2)
    soft_shadow(c, lambda k, p: k.drawRRect(rr, p))
    c.drawRRect(rr, fill(shader=lin(0, 0, 0, h, ["#5cc46a", "#2f8f46"])))
    c.drawRRect(rr, stroke("#ffffff", 2.5, 0.9))
    c.drawCircle(h / 2 + 2, h / 2, h / 2 - 9, fill("#ffffff", alpha=0.95))
    sprout(c, h / 2 + 2, h / 2 + 12, 0.55)
    f = font("fredoka", 25, 700)
    draw_text(c, "Virtue", h + 4, h / 2 - 1, f, "#ffffff", "left", shadow=(0, 2, "#1a4a22", 0.5, 1))
    draw_text(c, "Valley", h + 4, h / 2 + 22, f, "#fff3a8", "left", shadow=(0, 2, "#1a4a22", 0.5, 1))


def wm_whisper_white(c, w, h):
    """4. Minimal, TV-style: a white script wordmark with a sprout dot over the i, soft shadow."""
    f = font("fredoka", 34, 700)
    f2 = font("fredoka", 34, 500)
    y1, y2 = 40, 80
    for txt, y, ff in (("Virtue", y1, f), ("Valley", y2, f2)):
        draw_text(c, txt, w - 6, y, ff, "#ffffff", "right", shadow=(0, 2, "#000000", 0.55, 3))
    tw = f.measureText("Virtue")
    x_i = w - 6 - tw + f.measureText("V") + f.measureText("i") * 0.5
    sprout(c, x_i + 1, y1 - 25, 0.38)
    c.drawLine(w - 6 - f2.measureText("Valley"), y2 + 9, w - 6, y2 + 9, stroke("#ffe066", 3, 0.9))


def wm_sunrise_emblem(c, w, h):
    """5. A little app-icon emblem: sunrise over green hills, a sprout, and a ribbon name."""
    s = min(w, h - 26)
    x0, y0 = (w - s) / 2, 2
    rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, s, s), 24, 24)
    soft_shadow(c, lambda k, p: k.drawRRect(rr, p))
    c.save()
    c.clipRRect(rr, True)
    c.drawPaint(fill(shader=lin(0, y0, 0, y0 + s, ["#7fd3ff", "#bfe9ff", "#ffe2a8"])))
    glow(c, x0 + s * 0.5, y0 + s * 0.62, s * 0.5, "#fff3b0", 0.9)
    c.drawCircle(x0 + s * 0.5, y0 + s * 0.62, s * 0.2, fill("#ffd23f"))
    for k, (yy, col) in enumerate(((0.66, "#b4e88a"), (0.76, "#8fd46e"))):
        p = skia.Path(); p.moveTo(x0, y0 + s)
        for i in range(0, 21):
            xx = x0 + s * i / 20
            p.lineTo(xx, y0 + s * yy - s * 0.06 * math.sin(i / 20 * math.pi * (1.4 + k) + k * 1.3))
        p.lineTo(x0 + s, y0 + s); p.close()
        c.drawPath(p, fill(col))
    c.save(); c.translate(0, 1.5)
    sprout(c, x0 + s * 0.5, y0 + s * 0.8, 0.98, 0.35)       # soft contact shadow
    c.restore()
    sprout(c, x0 + s * 0.5, y0 + s * 0.8, 0.95, outline="#1f5e2a")
    c.restore()
    c.drawRRect(rr, stroke("#ffffff", 4))
    # ribbon
    f = font("title", 17)
    tw = f.measureText("VIRTUE VALLEY")
    rw, rh = tw + 22, 26
    rx, ry = w / 2 - rw / 2, y0 + s - 12
    for side in (-1, 1):
        tail = skia.Path()
        ex = rx if side < 0 else rx + rw
        tail.moveTo(ex, ry + 4); tail.lineTo(ex + side * 12, ry + 8); tail.lineTo(ex + side * 6, ry + rh / 2 + 6)
        tail.lineTo(ex + side * 12, ry + rh + 4); tail.lineTo(ex, ry + rh); tail.close()
        c.drawPath(tail, fill("#b8243a"))
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(rx, ry, rw, rh), 6, 6), fill(shader=lin(0, ry, 0, ry + rh, ["#ff5a6e", "#d62f45"])))
    draw_text(c, "VIRTUE VALLEY", w / 2, ry + 19, f, "#ffffff", "center", outline_color="#7a1020", outline_w=3)


DESIGNS = [
    ("golden_wordmark", wm_golden_wordmark, (168, 112), 0.88, "The show's own logo, in miniature"),
    ("fruit_seal", wm_fruit_seal, (118, 118), 0.85, "A round seal with a heart-shaped apple"),
    ("leaf_pill", wm_leaf_pill, (168, 62), 0.82, "A friendly green pill with a sprout"),
    ("whisper_white", wm_whisper_white, (150, 96), 0.75, "Minimal white wordmark, TV-channel style"),
    ("sunrise_emblem", wm_sunrise_emblem, (124, 136), 0.88, "A little sunrise-valley emblem with a ribbon"),
]


# The corner the engine keeps free for the watermark (engine/cards.py BRAND_ZONE):
# x 1684-1824, y 54-154, i.e. right of the fruit counter and inside the title-safe area.
MAXW, MAXH = 140, 100


def fit(size):
    k = min(1.0, MAXW / size[0], MAXH / size[1])
    return k, (round(size[0] * k), round(size[1] * k))


def render(fn, size, scale=1):
    w, h = size
    surf = skia.Surface(int(round(w * scale)), int(round(h * scale)))
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    c.scale(scale, scale)
    fn(c, w, h)
    return surf.makeImageSnapshot()


def apply_alpha(img, alpha):
    w, h = img.width(), img.height()
    surf = skia.Surface(w, h)
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    p = skia.Paint()
    p.setAlphaf(alpha)
    c.drawImage(img, 0, 0, skia.SamplingOptions(), p)
    return surf.makeImageSnapshot()


def main(frames):
    os.makedirs(OUT, exist_ok=True)
    from PIL import Image, ImageDraw, ImageFont
    made = []
    for i, (name, fn, size, alpha, desc) in enumerate(DESIGNS, 1):
        k, out_size = fit(size)
        img = apply_alpha(render(fn, size, k), alpha)
        path = os.path.join(OUT, f"wm{i}_{name}.png")
        img.save(path)
        render(fn, size, 4).save(os.path.join(OUT, f"wm{i}_{name}_4x.png"))
        size = (img.width(), img.height())
        made.append((i, name, path, size, desc))
        print(path, size)
    if not frames:
        return
    # preview: each design on every frame (top-right crop enlarged + the whole frame)
    lab = ImageFont.truetype(os.path.join(ROOT, "assets", "fonts", "Nunito[wght].ttf"), 30)
    for i, name, path, size, desc in made:
        wm = Image.open(path).convert("RGBA")
        tiles = []
        for fp in frames:
            fr = Image.open(fp).convert("RGBA").resize((1920, 1080))
            fr.alpha_composite(wm, (1920 - size[0] - MARGIN_R, MARGIN_T))
            full = fr.convert("RGB").resize((960, 540))
            crop = fr.crop((1920 - 560, 0, 1920, 315)).convert("RGB").resize((960, 540))
            tiles.append((full, crop))
        sheet = Image.new("RGB", (1920, 540 * len(tiles) + 70), (24, 16, 34))
        ImageDraw.Draw(sheet).text((24, 16), f"Option {i}: {desc}", fill=(255, 230, 120), font=lab)
        for k, (full, crop) in enumerate(tiles):
            sheet.paste(full, (0, 70 + k * 540))
            sheet.paste(crop, (960, 70 + k * 540))
        out = os.path.join(OUT, f"preview_wm{i}_{name}.jpg")
        sheet.save(out, quality=88)
        print(out)
    # one overview: the five options side by side on the same corners (enlarged 2x), day + night + tree scene
    big = ImageFont.truetype(os.path.join(ROOT, "assets", "fonts", "Fredoka[wdth,wght].ttf"), 44)
    cw, ch = 640, 300
    sheet = Image.new("RGB", (cw * len(made), 80 + ch * len(frames[:3])), (24, 16, 34))
    d = ImageDraw.Draw(sheet)
    for col, (i, name, path, size, desc) in enumerate(made):
        d.text((col * cw + 24, 14), f"Option {i}", fill=(255, 224, 102), font=big)
        wm = Image.open(path).convert("RGBA")
        for row, fp in enumerate(frames[:3]):
            fr = Image.open(fp).convert("RGBA").resize((1920, 1080))
            fr.alpha_composite(wm, (1920 - size[0] - MARGIN_R, MARGIN_T))
            crop = fr.crop((1920 - 640, 0, 1920, 300)).convert("RGB")
            sheet.paste(crop, (col * cw, 80 + row * ch))
    out = os.path.join(OUT, "watermark_options.jpg")
    sheet.save(out, quality=90)
    print(out)


if __name__ == "__main__":
    args = sys.argv[1:]
    frames = args[args.index("--frames") + 1:] if "--frames" in args else []
    main(frames)
