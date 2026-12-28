#!/usr/bin/env python3
"""Generate a YouTube thumbnail (1280x720 JPG + PNG) for each episode from its script header.

Design rules (thumbnail psychology): one big expressive face, one intriguing object,
<= 4 bold words posing a question (curiosity gap), strong colour contrast, series branding
in a consistent corner, episode number badge for binge order.
"""
import glob
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))

import skia  # noqa: E402

import cards  # noqa: E402
import fxlib  # noqa: E402
from art import H, W, draw_text, fill, font, glow, hexc, lin, mix, rad, shade, wrap  # noqa: E402
from characters import CAST, Pose  # noqa: E402
from props import draw_prop  # noqa: E402
from script import parse  # noqa: E402
from timeline import VIRTUE_COLORS  # noqa: E402

SCENE = {  # (setting, time, weather, bridge)
    1: ("bakery", "day", "clear", "whole"), 2: ("fair", "day", "clear", "whole"), 3: ("river", "day", "clear", "whole"),
    4: ("meadow", "night", "clear", "whole"), 5: ("garden", "day", "cloudy", "whole"), 6: ("hilltop", "day", "clear", "whole"),
    7: ("river", "day", "clear", "wobbly"), 8: ("forest", "night", "storm", "whole"), 9: ("orchard", "sunset", "clear", "whole"),
    10: ("virtue_tree", "sunset", "clear", "whole"),
}
EMOTE = {1: "exclaim", 2: "sparkle", 3: "sweat", 4: "question", 5: "exclaim", 6: "sweat", 7: "sweat", 8: "exclaim", 9: "tear", 10: "dots"}


def thumbnail(path, out_dir):
    ep, errs = parse(path)
    h = ep.header
    num = int(h["EPISODE"])
    col = VIRTUE_COLORS[num - 1]
    accent = col if col != "#dde8ff" else "#8aa6e8"
    setting, tm, wt, br = SCENE[num]
    surf = skia.Surface(W, H)
    c = surf.getCanvas()
    bg = cards.scene_still(setting, tm, wt, br, blur=4, dark=0.0)
    c.save()
    c.translate(960, 540); c.scale(1.12, 1.12); c.translate(-960, -540)
    c.drawImage(bg, 0, 0)
    c.restore()
    if wt == "storm":
        c.drawPaint(fill("#dfe8ff", alpha=0.10))
        fxlib.draw_rain(c, 0.37, heavy=True)
    # colour burst behind the hero
    cx = 640
    c.drawPaint(fill("#120a20", alpha=0.28))
    c.drawPaint(fill(shader=rad(cx, 560, 900, [hexc(accent, 0.6), hexc(accent, 0.2), hexc("#000000", 0)], [0, 0.5, 1])))
    cards.rays(c, cx, 560, 2.0, mix(accent, "#ffffff", 0.5), 0.07, 18)
    c.drawPaint(fill(shader=rad(960, 540, 1250, [hexc("#000000", 0), hexc("#000000", 0.05), hexc("#0c0618", 0.7)], [0, 0.55, 1])))
    # secondary story element
    if num == 1:
        st = {"size": 1.7, "x": 300, "t": -5}
        c.save(); c.translate(0, 120); fxlib.draw_stone(c, st, 0.0); c.restore()
    if num == 9:
        ap = CAST["applewood"]
        p = Pose(t=0, emotion="sad")
        c.save(); c.translate(1560, 1150); c.scale(0.9, 0.9); ap.draw(c, p); c.restore()
    if num == 10:
        glow(c, 960, 140, 420, "#ffd23f", 0.35)
    # hero character, big
    cid = h["THUMB_CHAR"].strip().lower()
    ch = CAST[cid]
    emo = h["THUMB_EMOTION"].strip()
    pose = Pose(t=0.4, emotion=emo, look=(0.0, 0.05))
    pose.arm_l, pose.arm_r = (40, 40) if emo in ("scared", "surprised") else (18, 18)
    if cid == "benny" and num == 3:
        pose.spots = True
    if emo == "sad":
        pose.tears = 0.4
    s = 880 / ch.height
    rim = skia.Paint()
    rim.setImageFilter(skia.ImageFilters.DropShadow(0, 0, 9, 9, skia.Color4f.FromColor(hexc("#ffffff", 0.95)).toColor()))
    c.saveLayer(None, rim)
    c.translate(cx, 1130)
    c.scale(s, s)
    ch.draw(c, pose)
    c.restore()
    fxlib.draw_emote(c, EMOTE[num], cx + 130, 1130 - ch.height * s + 40, 0.5)
    # prop
    prop = h.get("THUMB_PROP", "none").strip()
    if prop and prop != "none":
        px, py, ps = 1080, 1000, 2.3
        if prop == "balloon":
            px, py, ps = 1180, 1120, 0.95
        glow(c, px, py - 110 * ps / 2.3, 260, "#fff1a6", 0.5)
        c.save(); c.translate(px, py); c.scale(ps, ps)
        draw_prop(c, prop, 0.6, None)
        c.restore()
    # big question text (right side)
    text = h["THUMB_TEXT"].strip()
    tf = font("title", 168)
    lines = wrap(text, tf, 860)
    if len(lines) > 2:
        tf = font("title", 120)
        lines = wrap(text, tf, 860)
    lh = tf.getSize() * 1.02
    y0 = 380 - (len(lines) - 1) * lh / 2
    c.save()
    c.translate(1440, y0)
    c.rotate(-4)
    for i, ln in enumerate(lines):
        yy = i * lh
        draw_text(c, ln, 0, yy, tf, "#ffffff", "center", outline_color="#1a0f2e", outline_w=34,
                  shadow=(0, 16, "#000000", 0.45, 6))
        draw_text(c, ln, 0, yy, tf, "#ffffff", "center", outline_color=shade(accent, -0.15), outline_w=16)
        sh = lin(0, yy - tf.getSize() * 0.8, 0, yy, ["#ffffff", "#fff1a6" if i % 2 == 0 else mix(accent, "#ffffff", 0.55)])
        draw_text(c, ln, 0, yy, tf, "#ffffff", "center", shader=sh)
    c.restore()
    # episode badge (top-left)
    c.save(); c.translate(250, 105); c.rotate(-3)
    cards.ribbon(c, 0, 0, f"EPISODE {num}", shade(accent, -0.1), 64)
    c.restore()
    vt = h["VIRTUE"].upper()
    vf = font("fredoka", 54 if len(vt) < 13 else 44, 700)
    draw_text(c, vt, 40, 210, vf, "#ffffff", "left", outline_color=shade(accent, -0.6), outline_w=10)
    # series logo (bottom-right)
    cards.logo(c, 1640, 880, 0.62, 9.0, 0.0, tagline=False)
    img = surf.makeImageSnapshot()
    small = skia.Surface(1280, 720)
    sc = small.getCanvas()
    sc.scale(1280 / W, 720 / H)
    sc.drawImage(img, 0, 0, skia.SamplingOptions(skia.CubicResampler.Mitchell()))
    base = os.path.join(out_dir, f"Virtue_Valley_Ep{num:02d}_thumbnail")
    simg = small.makeImageSnapshot()
    simg.save(base + ".png")
    simg.save(base + ".jpg", skia.kJPEG, 92)
    return base + ".jpg"


if __name__ == "__main__":
    out = os.path.join(ROOT, "output")
    os.makedirs(out, exist_ok=True)
    paths = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, "scripts", "ep*.vvs")))
    for p in paths:
        print(thumbnail(p, out))
