#!/usr/bin/env python3
"""Five thumbnail options for one episode (for YouTube 'Test & Compare' or simply to choose by eye),
plus a comparison sheet that shows every option at the sizes people actually see them:
the big desktop tile, the phone home feed, and the small 'up next' tile, on light and dark themes.

    python3 tools/make_thumb_options.py [--ep N] [--out DIR]   # options for Episode N (1 or 2)
    python3 tools/make_thumb_options.py --script scripts/s01/e01_honesty.vvs [--out DIR]
        # a five-season episode (SEASON: n): three options from its THUMB_* header in the natural,
        # warm ENGINE 4 look (saturation <= 1.08): A as written, B golden hour, C close-up

Every option keeps the channel's fixed grammar (fruit badge + virtue top-left, logo bottom-left,
LIKE / SUBSCRIBE / SHARE column on the right, bottom-right left clear for the duration stamp)
and changes only the story beat, the faces and the words, so each one tests a different hook:
  A  OH NO!         the accident (shock face + cracked pot)
  B  WHO DID IT?    the mystery (Mama Clover finds the crack, Gigi hides)
  C  IT'S GROWING!  the guilt stone (curiosity: what is that stone?)
  D  HOW?!          the transformation (cracked pot -> golden pot)
  E  NOT FAIR!      the injustice (Benny blamed, Gigi knows)
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_thumbnails as mt  # noqa: E402
from make_thumbnails import (INK, SAMPLING, badge, big_text, burst, char, emote, prop, saturate,  # noqa: E402
                             sparkles, sticker, sunburst)

import skia  # noqa: E402

import cards  # noqa: E402
import fxlib  # noqa: E402
from art import H, W, fill, font, glow, hexc, mix, poly, rad, shade, stroke, draw_text  # noqa: E402
from timeline import VIRTUE_COLORS  # noqa: E402

ROOT = mt.ROOT


def background(c, setting, tm, accent, hero, sat=1.45, bright=1.06, zoom=1.12):
    bg = cards.scene_still(setting, tm, "clear", "whole", blur=2.5)
    p = skia.Paint()
    p.setColorFilter(saturate(sat, bright))
    c.save()
    c.translate(960, 540)
    c.scale(zoom, zoom)
    c.translate(-960, -540)
    c.drawImage(bg, 0, 0, SAMPLING, p)
    c.restore()
    hx, hy = hero
    light = mix(accent, "#ffffff", 0.55)
    sunburst(c, hx, hy, light, accent, n=20, alpha=0.30, rot=4)
    glow(c, hx, hy, 620, "#ffffff", 0.45)
    c.drawPaint(fill(shader=rad(960, 520, 1250, [hexc("#000000", 0), hexc(shade(accent, -0.6), 0.15),
                                                 hexc(shade(accent, -0.75), 0.75)], [0, 0.6, 1])))


def chrome(c, num, virtue, accent):
    badge(c, num, virtue.upper(), accent)
    cards.logo(c, 205, 955, 0.48, 9.0, 0.0, tagline=False)
    mt.action_rail(c)


def guilt_stone(c, x, ground, size):
    """The grey guilt stone from the episode, drawn big and standing on `ground`."""
    c.save()
    c.translate(x, ground - (fxlib.GROUND_Y + 4))
    fxlib.draw_stone(c, {"size": size, "x": 0.0, "t": 0.0}, 9.0)
    c.restore()


def grow_arrows(c, cx, cy, r, scale=1.0, col="#ffffff", angles=(-145, -90, -35)):
    """Chunky 'getting bigger' arrows fanned around a point, pointing outwards."""
    for ang in angles:
        a = math.radians(ang)
        x0, y0 = cx + math.cos(a) * r, cy + math.sin(a) * r
        c.save()
        c.translate(x0, y0)
        c.rotate(ang + 90)
        c.scale(scale, scale)
        shaft = poly([(-15, 0), (15, 0), (15, -46), (36, -46), (0, -96), (-36, -46), (-15, -46)])
        c.drawPath(shaft, stroke(INK, 16, 1.0))
        c.drawPath(shaft, fill(col))
        c.restore()


def curved_arrow(c, x0, y0, x1, y1, lift, col="#ffffff"):
    path = skia.Path()
    mx, my = (x0 + x1) / 2, min(y0, y1) - lift
    path.moveTo(x0, y0)
    path.quadTo(mx, my, x1, y1)
    c.drawPath(path, stroke(INK, 44, 1.0))
    c.drawPath(path, stroke(col, 26, 1.0))
    # head, pointing along the end tangent
    ang = math.degrees(math.atan2(y1 - my, x1 - mx))
    c.save()
    c.translate(x1, y1)
    c.rotate(ang)
    head = poly([(34, 0), (-36, -44), (-22, 0), (-36, 44)])
    c.drawPath(head, stroke(INK, 14, 1.0))
    c.drawPath(head, fill(col))
    c.restore()


def drop_shadow_text(c, txt, x, y, size, col, outline=INK):
    draw_text(c, txt, x, y, font("title", size), col, "center", outline_color=outline, outline_w=max(8, size * 0.16))


# ------------------------------------------------------------------ the five options (Episode 1)
def opt_a(c, accent):
    """OH NO! - the accident."""
    background(c, "bakery", "day", accent, (600, 420))
    mt.hero_and_props(c, 1, accent)
    big_text(c, ["OH NO!"], 1235, 290, accent, maxw=690, max_size=235)


def opt_b(c, accent):
    """WHO DID IT? - Mama Clover finds the crack; Gigi hides behind the counter edge, sweating."""
    background(c, "bakery", "day", accent, (560, 430))
    sticker(c, lambda k: (burst(k, 1040, 790, 205, "#ffe066", n=13, rot=-6),
                          prop(k, "honeypot_cracked", 1040, 930, 3.05, rot=8)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "clover", 520, 1190, 2.75, "surprised", arms=(70, 70), head_rot=-3,
                              look=(0.65, 0.2), shock=1.0))
    # Gigi peeking in from the right, cropped by the frame bottom: only the guilty face and horns read
    sticker(c, lambda k: char(k, "gigi", 1475, 1350, 2.3, "guilty", arms=(18, 30), head_rot=-8,
                              look=(-0.85, 0.1), facing=-1), outer=13, inner=8)
    emote(c, "sweat", 1610, 640, 1.7)
    emote(c, "exclaim", 760, 225, 1.8)
    big_text(c, ["WHO", "DID IT?"], 1250, 265, accent, maxw=640, max_size=215, rot=-4)


def opt_c(c, accent):
    """IT'S GROWING! - the guilt stone towering over worried Gigi."""
    background(c, "meadow", "day", accent, (1300, 760), sat=1.35)
    glow(c, 1300, 800, 460, "#fff6c8", 0.55)
    sticker(c, lambda k: guilt_stone(k, 1290, 1040, 6.6), outer=13, inner=8)
    grow_arrows(c, 1290, 830, 335, scale=1.45, col="#ffd23f", angles=(-162, -118, -68))
    sticker(c, lambda k: char(k, "gigi", 540, 1180, 3.25, "scared", arms=(70, 44), head_rot=6,
                              look=(0.9, -0.3), shock=0.9))
    emote(c, "sweat", 770, 230, 1.9)
    big_text(c, ["IT'S", "GROWING!"], 1250, 215, accent, maxw=600, max_size=195, rot=-4)


def opt_d(c, accent):
    """HOW?! - before/after: the cracked pot becomes a golden pot."""
    background(c, "bakery", "sunset", accent, (1330, 700), sat=1.4, bright=1.08)
    glow(c, 1390, 820, 420, "#fff1a6", 0.9)
    # BEFORE: small, dull cracked pot
    p = skia.Paint()
    p.setColorFilter(saturate(0.35, 0.85))
    lay = mt.new_layer()
    prop(lay.getCanvas(), "honeypot_cracked", 850, 1000, 2.2, rot=-6)
    sticker(c, lambda k: k.drawImage(lay.makeImageSnapshot(), 0, 0, SAMPLING, p), outer=11, inner=6, shadow=0.35)
    # AFTER: big shining golden pot
    sticker(c, lambda k: (burst(k, 1390, 835, 250, "#ffd23f", n=16, rot=6),
                          prop(k, "honeypot_golden", 1390, 990, 3.6, rot=4)), outer=12, inner=7)
    sparkles(c, [(1180, 600, 40), (1600, 640, 32), (1610, 960, 26), (1210, 1000, 22), (1430, 560, 22)])
    curved_arrow(c, 880, 760, 1200, 700, 170, col="#ffd23f")
    sticker(c, lambda k: char(k, "gigi", 430, 1190, 2.9, "joyful", arms=(120, 120), head_rot=-6,
                              look=(0.8, -0.1), mouth=0.9, mround=0.4))
    big_text(c, ["HOW?!"], 1240, 250, accent, maxw=520, max_size=235, rot=-5)


def opt_e(c, accent):
    """NOT FAIR! - Benny blamed and crying; Gigi knows the truth."""
    background(c, "bakery", "day", accent, (600, 560))
    sticker(c, lambda k: char(k, "benny", 610, 1420, 3.75, "sad", arms=(14, 14), head_rot=5,
                              look=(-0.15, 0.12), tears=0.45))
    sticker(c, lambda k: char(k, "gigi", 1395, 1300, 2.2, "guilty", arms=(52, 52), head_rot=-6,
                              look=(-0.9, 0.15), facing=-1), outer=13, inner=8)
    emote(c, "sweat", 1530, 610, 1.6)
    big_text(c, ["NOT", "FAIR!"], 1245, 255, accent, maxw=560, max_size=215, rot=-4)


# ------------------------------------------------------------------ the five options (Episode 2)
def e2_a(c, accent):
    """WOULD YOU PEEK? - Ruby with the answer scroll; Grandpa Bo asleep behind her."""
    background(c, "fair", "day", accent, (600, 430))
    sticker(c, lambda k: char(k, "bo", 1330, 1200, 1.55, "sleepy", arms=(8, 8), head_rot=8, look=(0, 0.3),
                              facing=-1), outer=12, inner=7, shadow=0.3)
    emote(c, "zzz", 1500, 560, 1.7)
    sticker(c, lambda k: char(k, "ruby", 600, 1150, 3.5, "sneaky", arms=(18, 64), head_rot=6, look=(0.95, 0.05),
                              holding="scroll", hold_s=1.0))
    big_text(c, ["WOULD", "YOU PEEK?"], 1235, 270, accent, maxw=690, max_size=215)


def e2_b(c, accent):
    """NOBODY'S WATCHING... - Ruby leans in on the scroll at her feet, eyes sliding to the camera."""
    background(c, "fair", "day", accent, (760, 520))
    sticker(c, lambda k: (burst(k, 1180, 900, 190, "#ffe066", n=12, rot=-8),
                          prop(k, "scroll", 1180, 980, 3.3, rot=-12)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "ruby", 640, 1170, 3.4, "sneaky", arms=(70, 30), head_rot=10, look=(0.25, 0.1),
                              rot=6))
    emote(c, "sweat", 860, 250, 1.7)
    big_text(c, ["NOBODY'S", "WATCHING..."], 1250, 250, accent, maxw=640, max_size=185, rot=-4)


def e2_c(c, accent):
    """WHAT'S INSIDE?! - the shiny wax apple is hollow, the plain one is crisp."""
    background(c, "orchard", "day", accent, (1330, 760), sat=1.4)
    glow(c, 1330, 860, 420, "#fff6c8", 0.6)
    sticker(c, lambda k: (burst(k, 1180, 860, 200, "#ffe066", n=13, rot=6),
                          prop(k, "wax_apple_split", 1180, 990, 3.2)), outer=12, inner=7)
    sticker(c, lambda k: prop(k, "sweet_apple_split", 1560, 1000, 2.3), outer=11, inner=6)
    sticker(c, lambda k: char(k, "ruby", 520, 1170, 3.3, "surprised", arms=(62, 62), head_rot=-4,
                              look=(0.8, 0.25), shock=1.0))
    emote(c, "exclaim", 760, 230, 1.8)
    big_text(c, ["WHAT'S", "INSIDE?!"], 1240, 250, accent, maxw=620, max_size=205, rot=-4)


def e2_d(c, accent):
    """I SAW ME! - Ruby glowing with pride after owning up; Cody can't believe it."""
    background(c, "fair", "sunset", accent, (600, 430), sat=1.4, bright=1.08)
    glow(c, 600, 640, 520, "#d6e6ff", 0.85)
    sticker(c, lambda k: char(k, "cody", 1430, 1230, 2.15, "surprised", arms=(60, 60), head_rot=-6,
                              look=(-0.9, 0.0), facing=-1, shock=0.8), outer=12, inner=7)
    sticker(c, lambda k: char(k, "ruby", 600, 1150, 3.45, "proud", arms=(40, 40), head_rot=-4, look=(0.2, -0.1)))
    sparkles(c, [(300, 330, 34), (900, 360, 28), (260, 760, 24), (930, 720, 22), (610, 170, 26)], col="#e6f0ff")
    big_text(c, ["I SAW", "ME!"], 1240, 260, accent, maxw=600, max_size=225, rot=-5)


def e2_e(c, accent):
    """WIN... OR TELL? - Ruby torn between the shining Big Bell and the truth."""
    background(c, "fair", "day", accent, (1330, 780))
    sticker(c, lambda k: (glow(k, 1330, 830, 280, "#fff1a6", 0.9), burst(k, 1330, 840, 215, "#ffd23f", n=15, rot=4),
                          prop(k, "bell", 1330, 1000, 3.6)), outer=12, inner=7)
    sparkles(c, [(1130, 640, 30), (1530, 700, 32), (1500, 980, 22)])
    sticker(c, lambda k: char(k, "ruby", 560, 1160, 3.4, "worried", arms=(40, 80), head_rot=8, look=(0.9, -0.1)))
    emote(c, "question", 790, 220, 1.8)
    big_text(c, ["WIN...", "OR TELL?"], 1250, 250, accent, maxw=640, max_size=210, rot=-4)


OPTIONS2 = [
    ("A", "WOULD YOU PEEK?", "Ruby with the answer scroll while Grandpa Bo sleeps (asks the viewer)", e2_a),
    ("B", "NOBODY'S WATCHING...", "The scroll at Ruby's feet and her sideways look (the temptation)", e2_b),
    ("C", "WHAT'S INSIDE?!", "The shiny wax apple split open: hollow (the mystery)", e2_c),
    ("D", "I SAW ME!", "Ruby glowing after owning up; Cody amazed (the payoff)", e2_d),
    ("E", "WIN... OR TELL?", "Ruby torn between the Big Bell and the truth (the dilemma)", e2_e),
]


OPTIONS = [
    ("A", "OH NO!", "The accident: Gigi's shock face and the cracked pot", opt_a),
    ("B", "WHO DID IT?", "The mystery: Mama Clover finds the crack while Gigi hides", opt_b),
    ("C", "IT'S GROWING!", "The guilt stone towers over worried Gigi", opt_c),
    ("D", "HOW?!", "Before and after: the cracked pot turns golden", opt_d),
    ("E", "NOT FAIR!", "Benny is blamed and cries; Gigi knows the truth", opt_e),
]


def render(fn, accent, num, virtue):
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    fn(c, accent)
    chrome(c, num, virtue, accent)
    img = surf.makeImageSnapshot()
    small = skia.Surface(1280, 720)
    sc = small.getCanvas()
    sc.scale(1280 / W, 720 / H)
    sc.drawImage(img, 0, 0, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    return small.makeImageSnapshot()


def compare_sheet(paths, labels, out):
    """All options at real feed sizes, on YouTube's light and dark themes."""
    from PIL import Image, ImageDraw, ImageFont
    fnt = ImageFont.truetype(os.path.join(ROOT, "assets", "fonts", "LuckiestGuy-Regular.ttf"), 34) \
        if os.path.exists(os.path.join(ROOT, "assets", "fonts", "LuckiestGuy-Regular.ttf")) else ImageFont.load_default()
    ims = [Image.open(p).convert("RGB") for p in paths]
    big, phone, side, mini = (640, 360), (400, 225), (168, 94), (120, 68)
    pad = 30
    colw = big[0] + pad
    width = pad + colw * len(ims)
    block = phone[1] + 24
    height = 70 + big[1] + 30 + 2 * (block + 16) + 20
    sheet = Image.new("RGB", (width, height), "#ffffff")
    d = ImageDraw.Draw(sheet)
    for i, (im, lab) in enumerate(zip(ims, labels)):
        x = pad + i * colw
        d.text((x, 22), lab, fill="#111111", font=fnt)
        sheet.paste(im.resize(big, Image.LANCZOS), (x, 70))
        y = 70 + big[1] + 30
        for theme in ("#ffffff", "#0f0f0f"):
            d.rectangle([x - 12, y - 12, x + big[0] + 4, y + block - 12], fill=theme, outline="#dddddd")
            sheet.paste(im.resize(phone, Image.LANCZOS), (x, y))          # phone home feed
            sheet.paste(im.resize(side, Image.LANCZOS), (x + phone[0] + 24, y))   # 'up next' tile
            sheet.paste(im.resize(mini, Image.LANCZOS), (x + phone[0] + 24, y + side[1] + 14))  # smallest
            y += block + 16
    sheet.save(out, quality=90)
    return out


SEASON_OPTIONS = [
    ("A", "as written", dict()),
    ("B", "golden hour", dict(tm="sunset")),
    ("C", "close-up", dict(zoom=1.2, hero_k=1.15, with_prop=False, hero_x=640)),
]


def main_season(path):
    from script import parse
    h = parse(path)[0].header
    h["_SPOTTED"] = mt.spotted(path)
    if "SEASON" not in h:
        raise SystemExit(f"{path}: no SEASON header (use --ep N for the older episodes)")
    num = int(h["EPISODE"])
    season = int(h["SEASON"])
    mt.season_look(h)
    out = os.path.join(ROOT, "output", "thumbnail_options", f"season{season}_e{num:02d}")
    if "--out" in sys.argv:
        out = sys.argv[sys.argv.index("--out") + 1]
    os.makedirs(out, exist_ok=True)
    paths, labels = [], []
    for key, desc, kw in SEASON_OPTIONS:
        surf = skia.Surface(W, H)
        c = surf.getCanvas()
        accent = mt.season_scene(c, h, num, **kw)
        chrome(c, num, h["VIRTUE"], accent)
        if cards.ART4:
            import texture
            texture.draw_paper_grain(c, texture.PAPER_STRENGTH)      # the storybook paper
        small = skia.Surface(1280, 720)
        sc = small.getCanvas()
        sc.scale(1280 / W, 720 / H)
        sc.drawImage(surf.makeImageSnapshot(), 0, 0, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
        img = small.makeImageSnapshot()
        base = os.path.join(out, f"S{season}E{num:02d}_thumb_{key}_{desc.replace(' ', '_').replace('-', '')}")
        img.save(base + ".png")
        img.save(base + ".jpg", skia.kJPEG, 92)
        paths.append(base + ".jpg")
        labels.append(f"{key}  {desc.upper()}")
        print(base + ".jpg", os.path.getsize(base + ".jpg") // 1024, "KB")
    print(compare_sheet(paths, labels, os.path.join(out, f"S{season}E{num:02d}_thumbnail_options_compare.jpg")))


def main():
    if "--script" in sys.argv:
        return main_season(sys.argv[sys.argv.index("--script") + 1])
    num = int(sys.argv[sys.argv.index("--ep") + 1]) if "--ep" in sys.argv else 1
    out = os.path.join(ROOT, "output", "thumbnail_options", f"ep{num:02d}")
    if "--out" in sys.argv:
        out = sys.argv[sys.argv.index("--out") + 1]
    os.makedirs(out, exist_ok=True)
    virtue, options = {1: ("Honesty", OPTIONS), 2: ("Integrity", OPTIONS2)}[num]
    col = VIRTUE_COLORS[num - 1]
    accent = col if col != "#dde8ff" else "#8aa6e8"
    paths, labels = [], []
    for key, text, _desc, fn in options:
        img = render(fn, accent, num, virtue)
        slug = text.lower().replace("'", "").replace("?", "").replace("!", "").replace(".", "").replace(" ", "_").strip("_")
        base = os.path.join(out, f"Ep{num:02d}_thumb_{key}_{slug}")
        img.save(base + ".png")
        img.save(base + ".jpg", skia.kJPEG, 92)
        paths.append(base + ".jpg")
        labels.append(f"{key}  {text}")
        print(base + ".jpg", os.path.getsize(base + ".jpg") // 1024, "KB")
    print(compare_sheet(paths, labels, os.path.join(out, f"Ep{num:02d}_thumbnail_options_compare.jpg")))


if __name__ == "__main__":
    main()
