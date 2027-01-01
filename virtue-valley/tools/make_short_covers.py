#!/usr/bin/env python3
"""Five vertical covers (1080x1920) for each of the five Episode 1 Shorts, plus one comparison
sheet per Short that shows the covers at the size people actually see them in the Shorts shelf.

    python3 tools/make_short_covers.py [--out DIR] [--only S1,S3]

Built for the Shorts shelf, where the cover is small and YouTube lays the title over the bottom:
  * one huge face and one story object in the middle of the frame;
  * one to four chunky words at the top (they complement the Short's title, never repeat it);
  * the fruit badge (top-left) and the logo (top-right) in the same place on every cover;
  * nothing important in the bottom fifth, where the shelf prints the title and view count.
The covers re-use the episode's own characters, props and painted sets, so every cover shows
something that really happens in the Short.
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_thumbnails as mt  # noqa: E402
from make_thumbnails import INK, SAMPLING, big_text, burst, emote, prop, saturate, sparkles, sticker, sunburst  # noqa: E402

import skia  # noqa: E402

import cards  # noqa: E402
from art import draw_text, fill, font, glow, hexc, lin, mix, poly, rad, shade, stroke  # noqa: E402
from characters import CAST, Pose  # noqa: E402
from props import draw_prop  # noqa: E402
import make_thumb_options as tmo  # noqa: E402

ROOT = mt.ROOT
VW, VH = 1080, 1920
ACCENT = "#8aa6e8"   # Honesty blue (Episode 1)


def _vlayer():
    s = skia.Surface(VW, VH)
    s.getCanvas().clear(skia.ColorTRANSPARENT)
    return s


mt.new_layer = _vlayer      # stickers are drawn on a vertical layer


# ------------------------------------------------------------------ building blocks
def char(c, cid, x, y, s, emotion, mouth=0.0, mround=0.0, arms=(20, 20), legs=(0, 0), head_rot=0.0,
         look=(0.0, 0.05), facing=1, rot=0.0, tears=0.0, holding=None, hold_s=0.62, shock=0.0, **extra):
    """Like make_thumbnails.char, plus any extra Pose field (e.g. specs_up for Grandpa Bo)."""
    if 2.9 <= s <= 3.4:       # hero characters: a little bigger, feet fixed, so the face fills the frame
        s *= 1.12
    ch = CAST[cid]
    p = Pose(t=0.4, emotion=emotion, mouth=mouth, speaking=mouth > 0, look=look)
    p.mround, p.shock, p.tears = mround, shock, tears
    p.arm_l, p.arm_r = arms
    p.leg_l, p.leg_r = legs
    p.head_rot = head_rot
    for k, v in extra.items():
        setattr(p, k, v)
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s * facing, s)
    ch.draw(c, p)
    if holding:
        hx, hy = ch.hand(p)
        c.save()
        c.translate(hx, hy + 34)
        c.scale(hold_s * facing, hold_s)
        draw_prop(c, holding, 0.6)
        c.restore()
    c.restore()


def background(c, setting, tm, focus_x, hero, sat=1.45, bright=1.06, zoom=1.0, burst_alpha=0.30, accent=ACCENT):
    """The painted set, scaled up to fill the tall frame around `focus_x`, with a sunburst behind the hero."""
    bg = cards.scene_still(setting, tm, "clear", "whole", blur=2.5)
    k = VH / 1080 * zoom
    half = VW / 2 / k
    fx = min(max(focus_x, half), 1920 - half)
    p = skia.Paint()
    p.setColorFilter(saturate(sat, bright))
    c.save()
    c.translate(VW / 2, VH / 2)
    c.scale(k, k)
    c.translate(-fx, -540)
    c.drawImage(bg, 0, 0, SAMPLING, p)
    c.restore()
    hx, hy = hero
    sunburst(c, hx, hy, mix(accent, "#ffffff", 0.55), accent, n=18, alpha=burst_alpha, rot=4)
    glow(c, hx, hy, 560, "#ffffff", 0.42)
    c.drawPaint(fill(shader=rad(VW / 2, 900, 1250, [hexc("#000000", 0), hexc(shade(accent, -0.6), 0.12),
                                                     hexc(shade(accent, -0.75), 0.7)], [0, 0.6, 1])))


def bottom_fade(c):
    """Darken the bottom fifth, where the Shorts shelf prints the title over the cover."""
    c.drawRect(skia.Rect.MakeLTRB(0, 1440, VW, VH),
               fill(shader=lin(0, 1440, 0, VH, [hexc("#000000", 0.0), hexc("#000000", 0.55)])))


def chrome(c, accent=ACCENT):
    mt.badge(c, 1, "HONESTY", accent)
    cards.logo(c, 902, 112, 0.32, 9.0, 0.0, tagline=False)


def tag(c, text, y=262, col="#ff4d6d", txt="#ffffff", size=50, rot=-2.0):
    """A small pill label such as OFFICIAL TRAILER or TRY IT!"""
    f = font("title", size)
    tw = f.measureText(text)
    w, h = tw + 70, size * 1.45
    c.save()
    c.translate(VW / 2, y)
    c.rotate(rot)
    r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), h / 2, h / 2)
    c.drawRRect(r, fill("#000000", alpha=0.3, blur=8))
    r2 = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14), h / 2 + 7, h / 2 + 7)
    c.drawRRect(r2, fill(INK))
    c.drawRRect(r, fill(shader=lin(0, -h / 2, 0, h / 2, [mix(col, "#ffffff", 0.25), shade(col, -0.15)])))
    draw_text(c, text, 0, size * 0.36, f, txt, "center", outline_color=INK, outline_w=9)
    c.restore()


def headline(c, lines, y=520, maxw=960, max_size=210, rot=-4.0, accent=ACCENT):
    big_text(c, lines, VW / 2, y, accent, maxw=maxw, max_size=max_size, rot=rot)


def label_bubble(c, x, y, letter, col, text=None, r=74):
    """A/B/C answer bubble, matching the colours of the question card inside Short S5."""
    c.drawCircle(x + 5, y + 9, r + 9, fill("#000000", alpha=0.3, blur=7))
    c.drawCircle(x, y, r + 9, fill(INK))
    c.drawCircle(x, y, r, fill(shader=lin(0, y - r, 0, y + r, [mix(col, "#ffffff", 0.3), shade(col, -0.2)])))
    draw_text(c, letter, x, y + r * 0.42, font("title", r * 1.25), "#ffffff", "center", outline_color=INK, outline_w=10)
    if text:
        draw_text(c, text, x, y + r + 66, font("title", 46), "#ffffff", "center", outline_color=INK, outline_w=12)


def candle(c, x, y, s=1.0, lit=True):
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    body = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-34, -150, 68, 150), 14, 14)
    c.drawRRect(body, fill(shader=lin(-34, 0, 34, 0, ["#fff4e0", "#ffe2b8", "#f3c48c"])))
    c.drawRRect(body, stroke(INK, 7, 1.0))
    for yy in (-118, -78, -38):
        c.drawLine(-34, yy, 34, yy - 14, stroke("#ff8fa3", 10, 0.8))
    c.drawLine(0, -150, 0, -172, stroke(INK, 6, 1.0))
    if lit:
        glow(c, 0, -205, 120, "#ffd166", 0.7)
        flame = skia.Path()
        flame.moveTo(0, -250)
        flame.cubicTo(30, -215, 26, -178, 0, -172)
        flame.cubicTo(-26, -178, -30, -215, 0, -250)
        c.drawPath(flame, fill(shader=lin(0, -250, 0, -172, ["#ffe066", "#ff8c1a"])))
        c.drawPath(flame, stroke(INK, 5, 0.9))
    c.restore()


def breath_swirl(c, x0, y0, x1, y1, lift, col):
    tmo.curved_arrow(c, x0, y0, x1, y1, lift, col=col)


def lightning(c, x, y, s):
    mt.lightning(c, x, y, s)


def big_q(c, x, y, size, rot=10.0):
    """A giant glossy question mark, in the same 3-D style as the headline."""
    big_text(c, ["?"], x, y, ACCENT, maxw=size, max_size=size, rot=rot)


def crack_lines(c, x, y, s):
    """Comic crack zig-zags flying off an object."""
    for ang, ln in ((-35, 150), (20, 120), (160, 130), (210, 110)):
        a = math.radians(ang)
        pts = [(0, 0)]
        for i in range(1, 5):
            d = ln * i / 4
            off = (18 if i % 2 else -18)
            pts.append((math.cos(a) * d - math.sin(a) * off, math.sin(a) * d + math.cos(a) * off))
        path = skia.Path()
        path.moveTo(x + pts[0][0] * s, y + pts[0][1] * s)
        for px, py in pts[1:]:
            path.lineTo(x + px * s, y + py * s)
        c.drawPath(path, stroke(INK, 16 * s, 1.0))
        c.drawPath(path, stroke("#ffffff", 7 * s, 1.0))


# ------------------------------------------------------------------ S1  "Uh-oh, Gigi!" (the accident, will she tell?)
def s1_a(c):
    """UH-OH! Gigi's shock face over the crashed pot."""
    background(c, "bakery", "day", 620, (540, 1000))
    sticker(c, lambda k: (burst(k, 800, 1330, 190, "#ffe066", n=13, rot=-8),
                          prop(k, "honeypot_cracked", 800, 1460, 2.6, rot=12)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "gigi", 430, 1880, 3.3, "scared", arms=(95, 95), head_rot=-6,
                              look=(0.55, 0.35), shock=1.0, mouth=0.8, mround=0.7))
    emote(c, "exclaim", 860, 820, 2.2)
    lightning(c, 960, 1180, 1.3)
    headline(c, ["UH-OH!"], y=470, max_size=250)
    chrome(c)


def s1_b(c):
    """WILL SHE TELL? Gigi looks right at the viewer, hiding the cracked pot."""
    background(c, "bakery", "day", 560, (540, 1050))
    sticker(c, lambda k: prop(k, "honeypot_cracked", 820, 1520, 2.3, rot=-6), outer=12, inner=7)
    sticker(c, lambda k: char(k, "gigi", 470, 1900, 3.4, "guilty", arms=(30, 40), head_rot=6,
                              look=(0.05, 0.1)))
    emote(c, "question", 870, 830, 2.3)
    emote(c, "sweat", 760, 930, 1.7)
    headline(c, ["WILL SHE", "TELL?"], y=500)
    chrome(c)


def s1_c(c):
    """TELL OR HIDE? Gigi between a green and a red choice."""
    background(c, "bakery", "day", 700, (540, 1100), bright=1.0)
    sticker(c, lambda k: char(k, "gigi", 540, 1900, 3.1, "worried", arms=(60, 60), head_rot=0,
                              look=(0.0, 0.05)))
    sticker(c, lambda k: prop(k, "honeypot_cracked", 540, 1560, 1.7, rot=0), outer=11, inner=6)
    for x, txt, col, rot in ((210, "TELL", "#2fb35a", -8), (870, "HIDE", "#ef4b4b", 8)):
        c.save()
        c.translate(x, 900)
        c.rotate(rot)
        f = font("title", 92)
        w, h = f.measureText(txt) + 60, 130
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18), 30, 30), fill(INK))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), 24, 24),
                    fill(shader=lin(0, -h / 2, 0, h / 2, [mix(col, "#ffffff", 0.25), shade(col, -0.2)])))
        draw_text(c, txt, 0, 33, f, "#ffffff", "center", outline_color=INK, outline_w=10)
        c.restore()
    headline(c, ["TELL", "OR HIDE?"], y=500)
    chrome(c)


def s1_d(c):
    """CRACK! The pot itself, mid-crash, with Gigi peeking in fear."""
    background(c, "bakery", "day", 520, (560, 1050), burst_alpha=0.4)
    sticker(c, lambda k: (burst(k, 560, 1050, 330, "#ffe066", n=15, rot=8),
                          prop(k, "honeypot_cracked", 560, 1270, 4.2, rot=-10)), outer=13, inner=8)
    crack_lines(c, 560, 1030, 1.6)
    sticker(c, lambda k: char(k, "gigi", 170, 1960, 2.5, "scared", arms=(80, 80), head_rot=10,
                              look=(0.8, -0.4), shock=0.9), outer=13, inner=8)
    emote(c, "sweat", 300, 1260, 1.6)
    headline(c, ["CRACK!"], y=470, max_size=260, rot=-6)
    chrome(c)


def s1_e(c):
    """SHHH! From the front the pot looks perfect... Gigi's sneaky secret."""
    background(c, "bakery", "sunset", 600, (540, 1050), sat=1.35)
    sticker(c, lambda k: prop(k, "honeypot", 780, 1470, 2.5, rot=4), outer=12, inner=7)
    sticker(c, lambda k: char(k, "gigi", 400, 1900, 3.3, "sneaky", arms=(40, 120), head_rot=-6,
                              look=(-0.2, 0.0)))
    big_q(c, 880, 980, 300, rot=12)
    headline(c, ["SHHH...", "A SECRET!"], y=500)
    chrome(c)


# ------------------------------------------------------------------ S2  Official trailer
def s2_a(c):
    """Movie-poster cast: Gigi in front, Mama Clover and Benny behind, the cracked pot below."""
    background(c, "bakery", "sunset", 760, (540, 900), sat=1.35, burst_alpha=0.38)
    sticker(c, lambda k: char(k, "clover", 230, 1500, 2.2, "surprised", arms=(40, 40), look=(0.4, 0.1)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "benny", 860, 1500, 2.1, "sad", arms=(14, 14), look=(-0.4, 0.1), facing=-1),
            outer=12, inner=7)
    sticker(c, lambda k: char(k, "gigi", 540, 1930, 3.0, "worried", arms=(40, 40), look=(0.0, 0.1)))
    sticker(c, lambda k: (burst(k, 880, 1700, 120, "#ffe066", n=12, rot=8),
                          prop(k, "honeypot_cracked", 880, 1800, 1.9, rot=-8)), outer=11, inner=6)
    tag(c, "OFFICIAL TRAILER", y=262)
    headline(c, ["THE CRACKED", "HONEY POT"], y=520, max_size=180)
    chrome(c)


def s2_b(c):
    """ONE CRACK. ONE SECRET. The pot, huge and moody."""
    background(c, "bakery", "night", 540, (540, 1080), sat=1.2, bright=1.1, burst_alpha=0.28)
    glow(c, 540, 1100, 520, "#ffe9a8", 0.6)
    sticker(c, lambda k: prop(k, "honeypot_cracked", 540, 1430, 4.4, rot=-4), outer=13, inner=8)
    sparkles(c, [(250, 900, 34), (820, 860, 30), (860, 1330, 22), (230, 1320, 24)])
    sticker(c, lambda k: char(k, "gigi", 900, 1990, 2.0, "guilty", arms=(20, 30), look=(-0.7, -0.2), facing=-1),
            outer=12, inner=7)
    tag(c, "OFFICIAL TRAILER", y=262)
    headline(c, ["ONE CRACK.", "ONE SECRET."], y=520, max_size=170)
    chrome(c)


def s2_c(c):
    """A STONE THAT GROWS?! The guilt stone towers over Gigi."""
    background(c, "meadow", "day", 1100, (560, 1050), sat=1.35)
    glow(c, 560, 1080, 430, "#fff6c8", 0.55)
    sticker(c, lambda k: tmo.guilt_stone(k, 600, 1420, 5.4), outer=13, inner=8)
    tmo.grow_arrows(c, 600, 1160, 300, scale=1.3, col="#ffd23f", angles=(-160, -90, -20))
    sticker(c, lambda k: char(k, "gigi", 250, 1960, 2.5, "scared", arms=(70, 44), head_rot=6,
                              look=(0.9, -0.4), shock=0.9), outer=13, inner=8)
    emote(c, "sweat", 390, 1300, 1.6)
    tag(c, "OFFICIAL TRAILER", y=262)
    headline(c, ["A STONE", "THAT GROWS?!"], y=520, max_size=180)
    chrome(c)


def s2_d(c):
    """WHO DID IT? Mama Clover finds the crack; Gigi peeks in from the corner."""
    background(c, "bakery", "day", 560, (540, 1000))
    sticker(c, lambda k: (burst(k, 760, 1180, 170, "#ffe066", n=13, rot=-6),
                          prop(k, "honeypot_cracked", 760, 1300, 2.4, rot=8)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "clover", 330, 1640, 2.6, "surprised", arms=(70, 70), head_rot=-3,
                              look=(0.65, 0.2), shock=1.0))
    sticker(c, lambda k: char(k, "gigi", 900, 2050, 2.3, "guilty", arms=(18, 30), head_rot=-8,
                              look=(-0.85, 0.1), facing=-1), outer=13, inner=8)
    emote(c, "sweat", 990, 1430, 1.6)
    tag(c, "OFFICIAL TRAILER", y=262)
    headline(c, ["WHO", "DID IT?"], y=520)
    chrome(c)


def s2_e(c):
    """NEW EPISODE! The whole cast line-up, happy."""
    background(c, "meadow", "day", 900, (540, 1100), sat=1.4, burst_alpha=0.4)
    sticker(c, lambda k: char(k, "bo", 170, 1560, 1.85, "happy", arms=(40, 60), look=(0.3, 0.1)), outer=11, inner=6)
    sticker(c, lambda k: char(k, "clover", 910, 1560, 1.85, "happy", arms=(60, 40), look=(-0.3, 0.1), facing=-1),
            outer=11, inner=6)
    sticker(c, lambda k: char(k, "benny", 300, 1860, 2.0, "joyful", arms=(110, 110), look=(0.2, 0.1)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "gigi", 720, 1900, 2.5, "joyful", arms=(120, 120), look=(-0.1, 0.0),
                              mouth=0.9, mround=0.4))
    sparkles(c, [(160, 980, 34), (920, 960, 30), (540, 900, 26)])
    tag(c, "OFFICIAL TRAILER", y=262)
    headline(c, ["NEW", "EPISODE!"], y=520)
    chrome(c)


# ------------------------------------------------------------------ S3  Grandpa Bo's silly secret
def s3_a(c):
    """WHERE ARE MY GLASSES? (they are on his head)."""
    background(c, "cottage", "day", 1100, (540, 1050))
    sticker(c, lambda k: char(k, "bo", 540, 1960, 3.0, "thinking", arms=(30, 70), head_rot=-6,
                              look=(0.5, -0.3), specs_up=1.0))
    emote(c, "question", 220, 980, 2.2)
    emote(c, "question", 880, 900, 1.7)
    headline(c, ["WHERE ARE", "MY GLASSES?"], y=500, max_size=170)
    chrome(c)


def s3_b(c):
    """CAN YOU SPOT THEM? A seek-and-find for kids."""
    background(c, "cottage", "day", 900, (540, 1050), burst_alpha=0.36)
    sticker(c, lambda k: char(k, "bo", 600, 1960, 3.1, "thinking", arms=(60, 30), head_rot=8,
                              look=(-0.6, 0.2), specs_up=1.0))
    big_q(c, 175, 1060, 260, rot=-10)
    big_q(c, 930, 980, 180, rot=12)
    headline(c, ["CAN YOU", "SPOT THEM?"], y=500, max_size=180)
    chrome(c)


def s3_c(c):
    """SILLY GRANDPA! Bo laughing, Gigi surprised."""
    background(c, "cottage", "day", 1000, (520, 1050), sat=1.5)
    sticker(c, lambda k: char(k, "bo", 420, 1960, 3.0, "joyful", arms=(110, 110), head_rot=-6,
                              look=(0.3, 0.0), mouth=0.9, mround=0.3))
    sticker(c, lambda k: char(k, "gigi", 900, 2020, 2.1, "surprised", arms=(40, 40), look=(-0.8, -0.2),
                              facing=-1), outer=12, inner=7)
    emote(c, "exclaim", 960, 1250, 1.7)
    headline(c, ["SILLY", "GRANDPA!"], y=500)
    chrome(c)


def s3_d(c):
    """A SQUIRREL DID IT?! Bo's honey-cake confession."""
    background(c, "cottage", "sunset", 900, (540, 1050), sat=1.4)
    sticker(c, lambda k: (burst(k, 820, 1240, 150, "#ffe066", n=12, rot=10),
                          prop(k, "honey_cakes", 820, 1330, 2.1)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "bo", 400, 1960, 3.0, "happy", arms=(100, 100), head_rot=-8,
                              look=(0.2, 0.0), mouth=0.6, mround=0.2))
    emote(c, "question", 870, 940, 2.0)
    headline(c, ["A SQUIRREL", "DID IT?!"], y=500, max_size=180)
    chrome(c)


def s3_e(c):
    """GRANDPA'S SECRET. Bo, warm and wise, with the Story Stone."""
    background(c, "cottage", "sunset", 1000, (540, 1060), sat=1.35, bright=1.08)
    glow(c, 540, 1150, 420, "#ffe9a8", 0.5)
    sticker(c, lambda k: char(k, "bo", 480, 1960, 3.0, "loving", arms=(30, 80), head_rot=-4,
                              look=(0.1, 0.05), holding="story_stone", hold_s=0.9))
    sparkles(c, [(860, 1050, 32), (200, 980, 26), (900, 1320, 20)])
    emote(c, "heart", 870, 880, 1.8)
    headline(c, ["GRANDPA'S", "SECRET"], y=500, max_size=190)
    chrome(c)


# ------------------------------------------------------------------ S4  Try the Brave Breath
def s4_a(c):
    """TRY THIS! Flower in, candle out."""
    background(c, "cottage", "day", 1000, (540, 1080), sat=1.4)
    sticker(c, lambda k: char(k, "gigi", 540, 1960, 2.85, "happy", arms=(40, 40), look=(0.0, 0.0),
                              mouth=0.35, mround=1.0))
    sticker(c, lambda k: prop(k, "flower", 165, 1060, 2.6), outer=11, inner=6)
    sticker(c, lambda k: candle(k, 920, 1150, 1.25), outer=11, inner=6)
    draw_text(c, "IN", 165, 1200, font("title", 70), "#ffffff", "center", outline_color=INK, outline_w=14)
    draw_text(c, "OUT", 920, 1250, font("title", 70), "#ffffff", "center", outline_color=INK, outline_w=14)
    tag(c, "TRY IT!", y=262, col="#2fb35a")
    headline(c, ["TRY", "THIS!"], y=520)
    chrome(c)


def s4_b(c):
    """BREATHE WITH ME! Big swirl arrows around calm Gigi."""
    background(c, "cottage", "day", 1100, (540, 1080), sat=1.4, burst_alpha=0.36)
    sticker(c, lambda k: char(k, "gigi", 540, 1960, 3.2, "happy", arms=(70, 70), look=(0.0, 0.05),
                              mouth=0.25, mround=1.0))
    breath_swirl(c, 140, 1330, 330, 960, 160, "#9be7ff")
    breath_swirl(c, 750, 960, 950, 1330, 160, "#ffd23f")
    tag(c, "TRY IT!", y=262, col="#2fb35a")
    headline(c, ["BREATHE", "WITH ME!"], y=520, max_size=190)
    chrome(c)


def s4_c(c):
    """SCARED? TRY THIS! The worry before the brave words."""
    background(c, "cottage", "day", 900, (540, 1080), bright=1.0)
    sticker(c, lambda k: char(k, "gigi", 540, 1960, 3.2, "scared", arms=(60, 44), head_rot=6,
                              look=(0.2, -0.1), shock=0.6))
    emote(c, "sweat", 820, 1040, 1.9)
    sticker(c, lambda k: prop(k, "flower", 170, 1250, 2.2), outer=11, inner=6)
    tag(c, "TRY IT!", y=262, col="#2fb35a")
    headline(c, ["SCARED?", "TRY THIS!"], y=520, max_size=190)
    chrome(c)


def s4_d(c):
    """THE BRAVE BREATH. Grandpa Bo teaches it, Story Stone in hand."""
    background(c, "cottage", "sunset", 1000, (540, 1080), sat=1.35, bright=1.08)
    glow(c, 540, 1150, 430, "#ffe9a8", 0.5)
    sticker(c, lambda k: char(k, "bo", 520, 1960, 3.0, "happy", arms=(30, 90), look=(0.0, 0.05),
                              holding="story_stone", hold_s=0.9))
    emote(c, "heart", 200, 960, 1.9)
    sparkles(c, [(880, 960, 32), (180, 1300, 22), (900, 1300, 24)])
    tag(c, "TRY IT!", y=262, col="#2fb35a")
    headline(c, ["THE BRAVE", "BREATH"], y=520, max_size=200)
    chrome(c)


def s4_e(c):
    """SMELL... BLOW! The two steps, side by side, as giant stickers."""
    background(c, "meadow", "day", 1000, (540, 1100), sat=1.45, burst_alpha=0.34)
    sticker(c, lambda k: prop(k, "flower", 280, 1260, 3.6), outer=12, inner=7)
    sticker(c, lambda k: candle(k, 800, 1300, 1.7), outer=12, inner=7)
    draw_text(c, "1  SMELL", 280, 1420, font("title", 76), "#ffffff", "center", outline_color=INK, outline_w=15)
    draw_text(c, "2  BLOW", 800, 1420, font("title", 76), "#ffffff", "center", outline_color=INK, outline_w=15)
    sticker(c, lambda k: char(k, "gigi", 540, 1990, 1.6, "joyful", arms=(120, 120), mouth=0.8, mround=0.4),
            outer=11, inner=6)
    tag(c, "TRY IT!", y=262, col="#2fb35a")
    headline(c, ["2 STEPS", "TO BRAVE!"], y=520, max_size=190)
    chrome(c)


# ------------------------------------------------------------------ S5  What would you do?
COLS = {"A": "#ef4b4b", "B": "#3d8bfd", "C": "#2fb35a"}


def s5_a(c):
    """WHAT WOULD YOU DO? Gigi and the pot, three answers."""
    background(c, "bakery", "day", 600, (540, 1100))
    sticker(c, lambda k: char(k, "gigi", 540, 1960, 3.0, "worried", arms=(60, 60), look=(0.0, 0.05)))
    sticker(c, lambda k: prop(k, "honeypot_cracked", 540, 1580, 1.6), outer=11, inner=6)
    for i, l in enumerate("ABC"):
        label_bubble(c, 190 + i * 350, 820 + (40 if i == 1 else 0), l, COLS[l], r=64)
    headline(c, ["WHAT WOULD", "YOU DO?"], y=500, max_size=180)
    chrome(c)


def s5_b(c):
    """A, B OR C? Three giant answer bubbles."""
    background(c, "bakery", "day", 700, (540, 1100), burst_alpha=0.36)
    sticker(c, lambda k: char(k, "gigi", 820, 2000, 2.4, "thinking", arms=(30, 90), look=(-0.6, -0.3),
                              facing=-1), outer=12, inner=7)
    label_bubble(c, 230, 930, "A", COLS["A"], r=120)
    label_bubble(c, 330, 1230, "B", COLS["B"], r=120)
    label_bubble(c, 230, 1530, "C", COLS["C"], r=120)
    emote(c, "question", 820, 1100, 2.2)
    headline(c, ["A, B", "OR C?"], y=500)
    chrome(c)


def s5_c(c):
    """YOU DECIDE! Gigi points at the viewer."""
    background(c, "bakery", "sunset", 600, (540, 1080), sat=1.4)
    sticker(c, lambda k: char(k, "gigi", 540, 1960, 3.3, "determined", arms=(20, 140), look=(0.0, 0.1)))
    emote(c, "exclaim", 870, 900, 2.0)
    headline(c, ["YOU", "DECIDE!"], y=500)
    chrome(c)


def s5_d(c):
    """WOULD YOU TELL? Close-up guilt and a giant question mark."""
    background(c, "bakery", "day", 560, (540, 1080), bright=1.0)
    big_q(c, 870, 1010, 440, rot=10)
    sticker(c, lambda k: char(k, "gigi", 460, 2080, 3.9, "guilty", arms=(20, 30), head_rot=6, look=(0.1, 0.15)))
    emote(c, "sweat", 780, 1080, 1.9)
    headline(c, ["WOULD", "YOU TELL?"], y=500)
    chrome(c)


def s5_e(c):
    """FAMILY QUIZ! For parents and kids to play together."""
    background(c, "cottage", "day", 1000, (540, 1100), sat=1.4, burst_alpha=0.34)
    sticker(c, lambda k: char(k, "clover", 300, 1900, 2.3, "loving", arms=(30, 60), look=(0.6, 0.1)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "gigi", 790, 1960, 2.5, "happy", arms=(80, 80), look=(-0.5, 0.0), facing=-1),
            outer=12, inner=7)
    for i, l in enumerate("ABC"):
        label_bubble(c, 210 + i * 330, 870 + (40 if i == 1 else 0), l, COLS[l], r=60)
    tag(c, "PLAY TOGETHER", y=262, col="#ff9f1c")
    headline(c, ["FAMILY", "QUIZ!"], y=520)
    chrome(c)


COVERS = {
    "S1": ("uh_oh_gigi", "Uh-oh, Gigi! Will she tell the truth?", [
        ("A", "UH-OH!", "Gigi's shock face over the cracked pot", s1_a),
        ("B", "WILL SHE TELL?", "Gigi looks at the viewer, cracked pot beside her", s1_b),
        ("C", "TELL OR HIDE?", "Gigi between a green and a red choice", s1_c),
        ("D", "CRACK!", "The pot itself, mid-crash, Gigi peeking", s1_d),
        ("E", "SHHH... A SECRET!", "Sneaky Gigi and the pot that looks perfect from the front", s1_e)]),
    "S2": ("official_trailer", "The Cracked Honey Pot: Official Trailer", [
        ("A", "THE CRACKED HONEY POT", "Movie-poster cast line-up", s2_a),
        ("B", "ONE CRACK. ONE SECRET.", "The pot, huge and moody, at night", s2_b),
        ("C", "A STONE THAT GROWS?!", "The guilt stone towers over Gigi", s2_c),
        ("D", "WHO DID IT?", "Mama Clover finds the crack; Gigi hides", s2_d),
        ("E", "NEW EPISODE!", "The whole cast, happy", s2_e)]),
    "S3": ("grandpa_bos_silly_secret", "Grandpa Bo's Silly Secret", [
        ("A", "WHERE ARE MY GLASSES?", "Bo searching, spectacles on his head", s3_a),
        ("B", "CAN YOU SPOT THEM?", "Seek-and-find: the spectacles are on his head", s3_b),
        ("C", "SILLY GRANDPA!", "Bo laughing, Gigi surprised", s3_c),
        ("D", "A SQUIRREL DID IT?!", "Bo's honey-cake confession", s3_d),
        ("E", "GRANDPA'S SECRET", "Bo, warm and wise, with the Story Stone", s3_e)]),
    "S4": ("try_the_brave_breath", "Try the Brave Breath!", [
        ("A", "TRY THIS!", "Flower = breathe in, candle = breathe out", s4_a),
        ("B", "BREATHE WITH ME!", "Calm Gigi with in/out swirl arrows", s4_b),
        ("C", "SCARED? TRY THIS!", "The worry before the brave words", s4_c),
        ("D", "THE BRAVE BREATH", "Grandpa Bo teaches it", s4_d),
        ("E", "2 STEPS TO BRAVE!", "Smell the flower, blow the candle", s4_e)]),
    "S5": ("what_would_you_do", "What would YOU do?", [
        ("A", "WHAT WOULD YOU DO?", "Gigi, the pot and three answer bubbles", s5_a),
        ("B", "A, B OR C?", "Three giant answer bubbles", s5_b),
        ("C", "YOU DECIDE!", "Gigi turns the question to the viewer", s5_c),
        ("D", "WOULD YOU TELL?", "Close-up guilt and a giant question mark", s5_d),
        ("E", "FAMILY QUIZ!", "For parents and kids to play together", s5_e)]),
}


def render(fn):
    surf = skia.Surface(VW, VH)
    c = surf.getCanvas()
    c.clear(skia.ColorBLACK)
    fn(c)
    bottom_fade(c)
    return surf.makeImageSnapshot()


def compare_sheet(paths, labels, title, out):
    """The covers big, then at Shorts-shelf size with a mock title strip, on dark and light themes."""
    from PIL import Image, ImageDraw, ImageFont
    fp = os.path.join(ROOT, "assets", "fonts", "LuckiestGuy-Regular.ttf")
    fnt = ImageFont.truetype(fp, 34)
    small = ImageFont.truetype(fp, 15)
    ims = [Image.open(p).convert("RGB") for p in paths]
    big, shelf = (300, 533), (150, 267)
    pad = 26
    width = pad + (big[0] + pad) * len(ims)
    height = 70 + 50 + big[1] + 30 + 2 * (shelf[1] + 40)
    sheet = Image.new("RGB", (width, height), "#ffffff")
    d = ImageDraw.Draw(sheet)
    d.text((pad, 18), title, fill="#111111", font=fnt)
    for i, (im, lab) in enumerate(zip(ims, labels)):
        x = pad + i * (big[0] + pad)
        d.text((x, 76), lab, fill="#111111", font=ImageFont.truetype(fp, 22))
        sheet.paste(im.resize(big, Image.LANCZOS), (x, 112))
        y = 112 + big[1] + 30
        for theme, ink in (("#0f0f0f", "#ffffff"), ("#ffffff", "#0f0f0f")):
            d.rectangle([x - 10, y - 10, x + big[0] + 6, y + shelf[1] + 26], fill=theme)
            tile = im.resize(shelf, Image.LANCZOS)
            td = ImageDraw.Draw(tile)
            td.text((8, shelf[1] - 44), title[:22], fill="#ffffff", font=small)
            td.text((8, shelf[1] - 22), "1.2K views", fill="#ffffff", font=small)
            sheet.paste(tile, (x, y))
            d.text((x + shelf[0] + 12, y + 8), "shelf size", fill=ink, font=small)
            y += shelf[1] + 40
    sheet.save(out, quality=88)
    return out


# ------------------------------------------------------------------ Season 1 Episode 1 Shorts (new names, new S3/S4)
def s3n_a(c):
    """BUFFALO TEETH?! Grandpa Barnaby grinning, Pip laughing, the honey cake between them."""
    background(c, "cottage", "sunset", 900, (540, 1050), sat=1.5)
    sticker(c, lambda k: char(k, "bo", 360, 1960, 2.75, "joyful", arms=(110, 110), head_rot=-6,
                              look=(0.3, 0.0), mouth=0.9, mround=0.3))
    sticker(c, lambda k: (burst(k, 860, 1060, 140, "#ffe066", n=12, rot=10),
                          prop(k, "honey_cakes", 860, 1140, 1.9)), outer=12, inner=7)
    sticker(c, lambda k: char(k, "pip", 880, 1860, 2.6, "joyful", arms=(120, 120), look=(-0.6, -0.2),
                              facing=-1, mouth=0.8, mround=0.5), outer=12, inner=7)
    emote(c, "exclaim", 960, 1420, 1.6)
    headline(c, ["BUFFALO", "TEETH?!"], y=500, max_size=210)
    chrome(c)


def s3n_b(c):
    """WHO ATE THE CAKE? Sneaky young-at-heart Barnaby, the cake and two question marks."""
    background(c, "cottage", "day", 1000, (540, 1050), sat=1.45)
    sticker(c, lambda k: char(k, "bo", 340, 1960, 2.75, "sneaky", arms=(40, 90), head_rot=8,
                              look=(0.6, 0.2)))
    sticker(c, lambda k: (burst(k, 830, 1250, 170, "#ffe066", n=13, rot=-6),
                          prop(k, "honey_cakes", 830, 1340, 2.3)), outer=12, inner=7)
    big_q(c, 900, 900, 200, rot=12)
    headline(c, ["WHO ATE", "THE CAKE?"], y=500, max_size=190)
    chrome(c)


def s4n_a(c):
    """WIGGLE TIME! Pip mid-wiggle, wings up, in Miss Olive's forest class."""
    background(c, "forest", "day", 900, (540, 1080), sat=1.5)
    sticker(c, lambda k: char(k, "pip", 540, 1900, 4.6, "joyful", arms=(130, 130), head_rot=-10,
                              look=(0.0, -0.1), mouth=0.8, mround=0.5))
    mt.motion_lines(c, 130, 1050, 4, 120, 70)
    mt.motion_lines(c, 830, 1050, 4, 120, 70)
    sparkles(c, [(880, 900, 30), (190, 880, 26), (930, 1300, 22)])
    tag(c, "MOVE WITH US!", y=262, col="#2fb35a")
    headline(c, ["WIGGLE", "TIME!"], y=520, max_size=230)
    chrome(c)


def s4n_b(c):
    """STAND UP & WIGGLE! Miss Olive leads; Pip and Dash join in."""
    background(c, "forest", "day", 1100, (540, 1060), sat=1.45)
    sticker(c, lambda k: char(k, "olive", 540, 1700, 2.7, "happy", arms=(120, 120), look=(0.0, 0.0),
                              mouth=0.6, mround=0.4))
    sticker(c, lambda k: char(k, "pip", 190, 1960, 2.3, "joyful", arms=(120, 120), look=(0.5, -0.2)),
            outer=12, inner=7)
    sticker(c, lambda k: char(k, "cody", 890, 2000, 2.0, "excited", arms=(130, 130), look=(-0.5, -0.2),
                              facing=-1), outer=12, inner=7)
    tag(c, "MOVE WITH US!", y=262, col="#2fb35a")
    headline(c, ["STAND UP", "& WIGGLE!"], y=520, max_size=190)
    chrome(c)


def s4n_c(c):
    """CAN YOU WIGGLE? Dash, the fastest wiggler in the valley, with speed lines."""
    background(c, "forest", "day", 700, (540, 1080), sat=1.5, burst_alpha=0.36)
    sticker(c, lambda k: char(k, "cody", 560, 1960, 3.1, "excited", arms=(125, 125), head_rot=8,
                              look=(-0.1, -0.1), mouth=0.8, mround=0.4))
    mt.motion_lines(c, 120, 1150, 5, 140, 64)
    emote(c, "star", 880, 900, 2.0)
    tag(c, "MOVE WITH US!", y=262, col="#2fb35a")
    headline(c, ["CAN YOU", "WIGGLE?"], y=520, max_size=210)
    chrome(c)


def s4n_d(c):
    """STRETCH UP TALL! Lily reaches for the sun."""
    background(c, "forest", "dawn", 900, (540, 980), sat=1.45, bright=1.08)
    glow(c, 540, 900, 380, "#fff3c4", 0.6)
    sticker(c, lambda k: char(k, "shelly", 540, 1960, 3.4, "happy", arms=(165, 165), head_rot=0,
                              look=(0.0, -0.5), mouth=0.5, mround=0.4))
    sparkles(c, [(860, 980, 30), (210, 1000, 26)])
    tag(c, "MOVE WITH US!", y=262, col="#2fb35a")
    headline(c, ["STRETCH", "UP TALL!"], y=520, max_size=210)
    chrome(c)


COVERS_S1E01 = {
    "S1": ("uh_oh_gracie", "Uh-oh, Gracie! Will she tell the truth?", [
        ("A", "UH-OH!", "Gracie's shock face over the cracked pot", s1_a),
        ("B", "WILL SHE TELL?", "Gracie looks at the viewer, cracked pot beside her", s1_b),
        ("C", "TELL OR HIDE?", "Gracie between a green and a red choice", s1_c),
        ("D", "CRACK!", "The pot itself, mid-crash, Gracie peeking", s1_d),
        ("E", "SHHH... A SECRET!", "Sneaky Gracie and the pot that looks perfect from the front", s1_e)]),
    "S2": ("official_trailer", "The Cracked Honey Pot: Official Trailer", [
        ("A", "THE CRACKED HONEY POT", "Movie-poster cast line-up", s2_a),
        ("B", "ONE CRACK. ONE SECRET.", "The pot, huge and moody", s2_b),
        ("C", "A STONE THAT GROWS?!", "The heavy stone towers over Gracie", s2_c),
        ("D", "WHO DID IT?", "Mama Maple finds the crack; Gracie hides", s2_d),
        ("E", "NEW EPISODE!", "The whole cast, happy", s2_e)]),
    "S3": ("squirrel_with_buffalo_teeth", "A Squirrel with Buffalo Teeth?!", [
        ("A", "BUFFALO TEETH?!", "Grandpa Barnaby grinning, Pip laughing, the honey cake", s3n_a),
        ("B", "A SQUIRREL DID IT?!", "Grandpa Barnaby's honey-cake confession", s3_d),
        ("C", "WHO ATE THE CAKE?", "Sneaky Barnaby, the cake and a big question mark", s3n_b),
        ("D", "SILLY GRANDPA!", "Barnaby laughing, Gracie surprised", s3_c),
        ("E", "GRANDPA'S SECRET", "Barnaby, warm and wise, with the Story Stone", s3_e)]),
    "S4": ("shake_out_the_wiggles", "Shake Out the Wiggles!", [
        ("A", "WIGGLE TIME!", "Pip mid-wiggle, wings up", s4n_a),
        ("B", "STAND UP & WIGGLE!", "Miss Olive leads, Pip and Dash join in", s4n_b),
        ("C", "CAN YOU WIGGLE?", "Dash, the fastest wiggler, with speed lines", s4n_c),
        ("D", "STRETCH UP TALL!", "Lily reaches for the sun", s4n_d)]),
    "S5": ("what_would_you_do", "What would YOU do?", [
        ("A", "WHAT WOULD YOU DO?", "Gracie, the pot and three answer bubbles", s5_a),
        ("B", "A, B OR C?", "Three giant answer bubbles", s5_b),
        ("C", "YOU DECIDE!", "Gracie turns the question to the viewer", s5_c),
        ("D", "WOULD YOU TELL?", "Close-up guilt and a giant question mark", s5_d),
        ("E", "FAMILY QUIZ!", "For parents and kids to play together", s5_e)]),
}


def main():
    season = "--season1" in sys.argv
    table = COVERS_S1E01 if season else COVERS
    prefix = "S1E01" if season else "Ep01"
    out = os.path.join(ROOT, "output", "season1", "short_covers_e01") if season else \
        os.path.join(ROOT, "output", "short_covers", "ep01")
    if "--out" in sys.argv:
        out = sys.argv[sys.argv.index("--out") + 1]
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else list(table)
    os.makedirs(out, exist_ok=True)
    for sid in only:
        slug, title, opts = table[sid]
        paths, labels = [], []
        for key, text, _desc, fn in opts:
            img = render(fn)
            base = os.path.join(out, f"{prefix}_Short_{sid}_cover_{key}")
            img.save(base + ".jpg", skia.kJPEG, 90)
            paths.append(base + ".jpg")
            labels.append(f"{key}  {text}")
            print(base + ".jpg", os.path.getsize(base + ".jpg") // 1024, "KB", flush=True)
        print(compare_sheet(paths, labels, f"{sid}  {title}", os.path.join(out, f"{prefix}_Short_{sid}_covers_compare.jpg")))


if __name__ == "__main__":
    main()
