"""Lantern Harbor brand assets: logo mark, lockups, watermark, placement guide, thumbnails.

python3 brand/make_brand.py [frame_for_placement.png] [still_dir]
Writes into brand/. Fonts come from ../salt-and-light/engine/assets/fonts (SIL OFL).
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "..", "..", "salt-and-light", "engine", "assets", "fonts")
FREDOKA = os.path.join(FONTS, "Fredoka-Bold.ttf")
NUNITO = os.path.join(FONTS, "Nunito-ExtraBold.ttf")
LORA = os.path.join(FONTS, "Lora-Medium.ttf")

NIGHT = (28, 35, 80)
DUSK = (107, 74, 140)
GOLD = (255, 179, 64)
FLAME = (255, 122, 26)
SALT = (247, 244, 238)
RED = (215, 52, 43)


def font(path, size):
    return ImageFont.truetype(path, size)


def teardrop(cx, cy, h, w_ratio=0.62, m=1.6, n=200):
    """Flame/teardrop polygon, tip up. h = full height."""
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = math.sin(t) * math.sin(t / 2) ** m
        y = math.cos(t)
        pts.append((cx + x * h * w_ratio * 0.5, cy - y * h * 0.5))
    return pts


def glow(img, radius, strength=1.0):
    g = img.filter(ImageFilter.GaussianBlur(radius))
    if strength != 1.0:
        a = g.getchannel("A").point(lambda v: min(255, int(v * strength)))
        g.putalpha(a)
    return g


def logo_mark(size=1024, mono=None):
    """The lens-and-flame mark. mono=(r,g,b) draws a one-colour silhouette (for the watermark)."""
    S = size * 4
    c = S // 2
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if mono is None:
        # night disc with a dusk-to-night gradient
        disc = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        dd = ImageDraw.Draw(disc)
        for r in range(int(S * 0.48), 0, -8):
            k = r / (S * 0.48)
            col = tuple(int(NIGHT[i] * (1 - (1 - k) * 0.35) + DUSK[i] * (1 - k) * 0.35) for i in range(3))
            dd.ellipse([c - r, c - r, c + r, c + r], fill=col + (255,))
        im.alpha_composite(disc)
    ring_col = mono or GOLD
    # Fresnel lens: concentric rings, thicker toward the centre, plus the lighthouse "belt"
    for k, (rf, wf, a) in enumerate(((0.44, 0.018, 255), (0.375, 0.022, 235), (0.31, 0.026, 215), (0.245, 0.03, 200))):
        r = S * rf
        w = int(S * wf)
        alpha = 255 if mono else a
        d.ellipse([c - r, c - r, c + r, c + r], outline=ring_col + (alpha,), width=w)
    # belt: a horizontal band of prisms across the lens
    bh = S * 0.05
    for side in (-1, 1):
        x0, x1 = (c - S * 0.44, c - S * 0.2) if side < 0 else (c + S * 0.2, c + S * 0.44)
        d.rounded_rectangle([x0, c - bh / 2, x1, c + bh / 2], radius=bh / 2, fill=ring_col + (255 if mono else 230,))
    # flame
    fh = S * 0.36
    fy = c - S * 0.02
    if mono:
        d.polygon(teardrop(c, fy, fh), fill=mono + (255,))
    else:
        fl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        fd = ImageDraw.Draw(fl)
        fd.polygon(teardrop(c, fy, fh), fill=FLAME + (255,))
        im.alpha_composite(glow(fl, S * 0.035, 1.6))
        im.alpha_composite(fl)
        fd2 = ImageDraw.Draw(fl)
        core = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        cd = ImageDraw.Draw(core)
        cd.polygon(teardrop(c, fy + fh * 0.12, fh * 0.66), fill=GOLD + (255,))
        cd.polygon(teardrop(c, fy + fh * 0.24, fh * 0.36), fill=(255, 240, 200, 255))
        im.alpha_composite(glow(core, S * 0.01))
        im.alpha_composite(core)
        # small clay lamp base under the flame
        lamp_w, lamp_h = S * 0.2, S * 0.075
        ly = fy + fh * 0.5 + S * 0.015
        d2 = ImageDraw.Draw(im)
        d2.ellipse([c - lamp_w / 2, ly, c + lamp_w / 2, ly + lamp_h], fill=(201, 119, 62, 255))
        d2.ellipse([c - lamp_w * 0.32, ly + lamp_h * 0.18, c + lamp_w * 0.32, ly + lamp_h * 0.5], fill=(160, 85, 40, 255))
    if mono:
        lamp_w, lamp_h = S * 0.2, S * 0.075
        ly = fy + fh * 0.5 + S * 0.015
        d.ellipse([c - lamp_w / 2, ly, c + lamp_w / 2, ly + lamp_h], fill=mono + (255,))
    return im.resize((size, size), Image.LANCZOS)


def text_with_outline(draw, xy, text, fnt, fill, outline, width, anchor="la"):
    draw.text(xy, text, font=fnt, fill=fill, anchor=anchor, stroke_width=width, stroke_fill=outline)


def lockup(out):
    W, H = 2400, 800
    im = Image.new("RGBA", (W, H), NIGHT + (255,))
    # soft dusk gradient at the bottom
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for y in range(H):
        k = max(0, (y - H * 0.4) / (H * 0.6))
        gd.line([(0, y), (W, y)], fill=DUSK + (int(160 * k),))
    im.alpha_composite(grad)
    mark = logo_mark(620)
    im.alpha_composite(mark, (90, 90))
    d = ImageDraw.Draw(im)
    f1 = font(FREDOKA, 230)
    text_with_outline(d, (780, 330), "Lantern", f1, GOLD, (20, 22, 50), 6, "ls")
    text_with_outline(d, (780, 580), "Harbor", f1, GOLD, (20, 22, 50), 6, "ls")
    f2 = font(NUNITO, 58)
    d.text((790, 690), "Every little light has a place to glow.", font=f2, fill=SALT + (230,), anchor="ls")
    im.convert("RGB").save(out, quality=95)


def series_lockup(out):
    W, H = 2400, 900
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = font(FREDOKA, 300)
    # measure
    parts = [("Pinch", SALT), (" & ", GOLD), ("Lumi", GOLD)]
    widths = [d.textlength(t, font=f) for t, _ in parts]
    x = (W - sum(widths)) / 2
    y = 520
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    xx = x
    for (t, col), w in zip(parts, widths):
        sd.text((xx + 12, y + 16), t, font=f, fill=(10, 10, 30, 200), anchor="ls", stroke_width=18, stroke_fill=(10, 10, 30, 200))
        xx += w
    im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(10)))
    xx = x
    for (t, col), w in zip(parts, widths):
        d.text((xx, y), t, font=f, fill=col, anchor="ls", stroke_width=14, stroke_fill=(30, 26, 70))
        xx += w
    f2 = font(NUNITO, 70)
    d.text((W / 2, 700), "SALT AND LIGHT", font=f2, fill=SALT, anchor="ms", stroke_width=6, stroke_fill=(30, 26, 70))
    im.save(out)


def watermark(out, size=256):
    S = size
    sil = logo_mark(S * 2, mono=(255, 255, 255)).resize((S, S), Image.LANCZOS)
    a = sil.getchannel("A")
    # dark soft outline under a 70% white mark
    outline = Image.new("RGBA", (S, S), (10, 12, 30, 0))
    outline.putalpha(a.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * 0.35)))
    white = Image.new("RGBA", (S, S), (255, 255, 255, 0))
    white.putalpha(a.point(lambda v: int(v * 0.72)))
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    im.alpha_composite(outline)
    im.alpha_composite(white)
    im.save(out)
    return im


def apply_watermark(frame, wm):
    """Top-right, inside the 5% title-safe area: centre at 93% x, 9% y, height 7% of frame."""
    W, H = frame.size
    h = int(H * 0.07)
    w = wm.resize((h, h), Image.LANCZOS)
    cx, cy = int(W * 0.93), int(H * 0.09)
    out = frame.convert("RGBA")
    out.alpha_composite(w, (cx - h // 2, cy - h // 2))
    return out


def placement_guide(frame_path, wm, out):
    fr = Image.open(frame_path).convert("RGBA").resize((1920, 1080), Image.LANCZOS)
    im = apply_watermark(fr, wm)
    d = ImageDraw.Draw(im)
    W, H = im.size
    # title-safe (5%) and action-safe guides
    for m, col in ((0.05, (255, 179, 64, 200)), (0.035, (255, 255, 255, 90))):
        d.rectangle([W * m, H * m, W * (1 - m), H * (1 - m)], outline=col, width=3)
    f = font(NUNITO, 30)
    h = int(H * 0.07)
    cx, cy = int(W * 0.93), int(H * 0.09)
    d.rectangle([cx - h // 2 - 6, cy - h // 2 - 6, cx + h // 2 + 6, cy + h // 2 + 6], outline=(255, 90, 60, 255), width=3)
    d.text((cx - h // 2 - 20, cy), "watermark: 7% of height, 70% white", font=f, fill=(255, 255, 255, 255), anchor="rm", stroke_width=3, stroke_fill=(0, 0, 0))
    d.text((W * 0.05 + 12, H * 0.05 + 10), "title-safe 5%", font=f, fill=(255, 179, 64, 255), anchor="la", stroke_width=3, stroke_fill=(0, 0, 0))
    d.text((W / 2, H * 0.93), "lyrics and captions live here: keep the bottom clear", font=f, fill=(255, 255, 255, 230), anchor="ms", stroke_width=3, stroke_fill=(0, 0, 0))
    im.convert("RGB").save(out, quality=92)


def thumbnail(still_path, words, out, char_side="left", badge=True, word_color=SALT, accent=GOLD, crop=None, text_y=0.47, size=None):
    """1280x720 thumbnail: character on one third, 2-4 words on the other, badge top-left,
    bottom-right kept clear for the duration stamp."""
    src = Image.open(still_path).convert("RGB")
    if crop:
        src = src.crop(crop)
    # fill 1280x720
    W, H = 1280, 720
    k = max(W / src.width, H / src.height)
    src = src.resize((int(src.width * k + 0.5), int(src.height * k + 0.5)), Image.LANCZOS)
    x0 = (src.width - W) // 2
    y0 = (src.height - H) // 2
    im = src.crop((x0, y0, x0 + W, y0 + H)).convert("RGBA")
    # darken the text side so words read
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for x in range(W):
        t = x / W if char_side == "left" else 1 - x / W
        a = int(170 * max(0, (t - 0.35) / 0.65) ** 1.3)
        sd.line([(x, 0), (x, H)], fill=(12, 14, 40, a))
    im.alpha_composite(shade)
    d = ImageDraw.Draw(im)
    # words: up to 3 lines, big
    lines = words.split("\n")
    size = size or (150 if max(len(l) for l in lines) <= 7 else 118)
    f = font(FREDOKA, size)
    tx = W * 0.73 if char_side == "left" else W * 0.27
    total = len(lines) * size * 0.98
    y = H * text_y - total / 2 + size * 0.8
    for i, line in enumerate(lines):
        col = accent if i == len(lines) - 1 else word_color
        d.text((tx + 8, y + 10), line, font=f, fill=(5, 5, 20, 160), anchor="ms", stroke_width=12, stroke_fill=(5, 5, 20, 160))
        d.text((tx, y), line, font=f, fill=col, anchor="ms", stroke_width=10, stroke_fill=(20, 18, 50))
        y += size * 0.98
    if badge:
        bf = font(FREDOKA, 40)
        mark = logo_mark(84)
        im.alpha_composite(mark, (26, 22))
        d.text((120, 66), "Pinch & Lumi", font=bf, fill=SALT, anchor="lm", stroke_width=5, stroke_fill=(20, 18, 50))
    im.convert("RGB").save(out, quality=92)
    # phone-size check copy
    small = im.convert("RGB").resize((168, 94), Image.LANCZOS)
    small.save(out.replace(".jpg", "_168x94.png"))


if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "thumbnails"), exist_ok=True)
    mark = logo_mark(1024)
    mark.save(os.path.join(HERE, "logo-mark.png"))
    logo_mark(64).save(os.path.join(HERE, "logo-mark-64.png"))
    lockup(os.path.join(HERE, "logo-lockup.jpg"))
    series_lockup(os.path.join(HERE, "pinch-and-lumi-title.png"))
    wm = watermark(os.path.join(HERE, "watermark.png"))
    if len(sys.argv) > 1 and os.path.exists(sys.argv[1]):
        placement_guide(sys.argv[1], wm, os.path.join(HERE, "watermark-placement.jpg"))
    if len(sys.argv) > 2:
        sd = sys.argv[2]
        specs = [
            ("thumb_secret.png", "I TOLD\nHER SECRET", "thumb-1-i-told-her-secret.jpg", "left", dict(text_y=0.27, size=106)),
            ("thumb_fog.png", "THE FOG\nIS ALIVE?!", "thumb-2-the-fog-is-alive.jpg", "right", dict(text_y=0.5)),
            ("thumb_brave.png", "LIFT IT\nHIGH!", "thumb-3-lift-it-high.jpg", "right", dict(text_y=0.42)),
        ]
        for src, words, out, side, kw in specs:
            p = os.path.join(sd, src)
            if os.path.exists(p):
                thumbnail(p, words, os.path.join(HERE, "thumbnails", out), char_side=side, **kw)
    print("brand assets written")
