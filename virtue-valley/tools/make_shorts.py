#!/usr/bin/env python3
"""Vertical 9:16 YouTube Shorts (1080x1920) cut from a finished episode.

    python3 tools/make_shorts.py scripts/ep01_honesty.vvs [--only S1,S3] [--out DIR]

Each Short is re-rendered, not cropped: the same stage, actors and props are drawn again through a
vertical camera that follows whoever is talking (and frames action beats whole), with the painted
sets at 2x resolution so nothing goes soft. On top of that, the Shorts grammar:

  * a hook title at the top (inside the safe area, clear of the Shorts buttons on the right and the
    title/channel strip at the bottom);
  * big karaoke captions, word by word from the voice timings, with the speaker's name chip;
  * comic sound words re-placed for the tall frame;
  * trailer title cards with narrator voice-over, a vertical "What would YOU do?" card, a breathing
    guide, and an end card that sends viewers to the full episode.

Audio is rebuilt from the episode's stems (dialogue, effects, ambience, music), so cuts are clean and a
Short can take its own music bed; the result is loudness-normalised for phones (-14 LUFS).
"""
import argparse
import json
import math
import os
import subprocess
import sys

os.environ.setdefault("VV_LAYER_RES", "2")      # paint the sets at 2x before settings is imported

import numpy as np  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))
sys.path.insert(0, HERE)

import skia  # noqa: E402

import cards  # noqa: E402
import fxlib  # noqa: E402
import icons  # noqa: E402
import mix  # noqa: E402
import music  # noqa: E402
import render as R  # noqa: E402
import sfx  # noqa: E402
import tts  # noqa: E402
from art import draw_text, fill, font, glow, hexc, lin, mix as cmix, rad, rrect_path, shade, stroke  # noqa: E402
from characters import CAST  # noqa: E402
from make_thumbnails import big_text, sparkles, sunburst  # noqa: E402
from script import parse  # noqa: E402
from timeline import FPS, SPEAKER_LABEL, VIRTUE_COLORS, compile_episode  # noqa: E402

VW, VH = 1080, 1920
S = VH / 1080.0                  # world-frame -> vertical-frame scale at z = 1
SR = mix.SR
INK = "#1d1030"
TEXT_CX = 492                    # text column centre: keeps clear of the Shorts buttons on the right
FEET_Y = {"wide": 1302.0, "close": 1455.0}
ZOOM = {"wide": 1.02, "close": 1.30}
SAMPLING = skia.SamplingOptions(skia.FilterMode.kLinear)


def clamp(x, a, b):
    return a if x < a else b if x > b else x


def ease_out_back(u, s=1.7):
    u -= 1
    return 1 + (s + 1) * u ** 3 + s * u ** 2


def smooth(u):
    u = clamp(u, 0, 1)
    return u * u * (3 - 2 * u)


# ================================================================== the five Episode 1 Shorts
# A part is a clip of the episode (from one line to another), a trailer title card with voice-over,
# a vertical question card, or the end card. Lines are found by a piece of their text, so the specs
# survive retiming.
def clip(a, b=None, pre=0.35, post=0.35, title=True):
    return dict(kind="clip", a=a, b=b or a, pre=pre, post=post, title=title)


def card(words, vo, setting="bakery", tm="day"):
    return dict(kind="card", words=words, vo=vo, setting=setting, time=tm)


SHORTS = {
    1: [
        dict(key="S1", slug="uh_oh_gigi", title=["UH-OH,", "GIGI!"], music="episode",
             name="Uh-oh, Gigi! The Cracked Honey Pot",
             parts=[clip("Mama Clover? Hello?", "Or will she hide it?", pre=0.9, post=0.5),
                    dict(kind="end", vo="Will Gigi tell the truth? Find out in the full episode!",
                         head=["WILL SHE", "TELL?"])]),
        dict(key="S2", slug="official_trailer", title=["THE CRACKED", "HONEY POT"], music="mystery",
             name="The Cracked Honey Pot: Official Trailer",
             parts=[card(["IN VIRTUE", "VALLEY..."], "In Virtue Valley, one little goat had a big idea."),
                    clip("I'll get it down myself", pre=0.25, post=0.25),
                    clip("Almost... got it!", "Oh no... Mama Clover's special pot!", pre=0.2, post=0.45),
                    card(["ONE CRACK.", "ONE SECRET."], "One crack. One big secret."),
                    clip("From the front, it looks perfect", pre=0.3, post=0.35),
                    clip("My grandmother's pot... it's cracked!", pre=0.2, post=0.25),
                    clip("Benny rolled in his sleep", "not that much.", pre=0.15, post=0.35),
                    card(["AND A STONE", "THAT GROWS..."], "And a stone that keeps on growing!", "meadow"),
                    clip("A good friend? Then why", pre=0.2, post=0.35),
                    clip("A squirrel with buffalo teeth!", pre=0.15, post=0.3),
                    clip("Benny? I need to tell you something.", pre=0.3, post=0.7),
                    dict(kind="end", vo="Virtue Valley. The Cracked Honey Pot. Watch the full episode now!",
                         head=["WATCH THE", "FULL EPISODE!"])]),
        dict(key="S3", slug="grandpa_bos_silly_secret", title=["GRANDPA BO'S", "SILLY SECRET"], music="episode",
             name="Grandpa Bo's Silly Secret",
             parts=[clip("where are my spectacles?", "And my stone? Gone.", pre=0.9, post=0.7),
                    dict(kind="end", vo="See what Gigi does next, in the full episode!",
                         head=["WHAT WILL", "GIGI DO?"])]),
        dict(key="S4", slug="try_the_brave_breath", title=["TRY THE", "BRAVE BREATH!"], music="episode",
             name="Try the Brave Breath with Gigi",
             parts=[clip("Here, hold my Story Stone.", "tell the truth, set your heart free.", pre=0.5, post=0.8),
                    dict(kind="end", vo="Take a Brave Breath whenever you need one. See Gigi's whole story on Virtue Valley!",
                         head=["BREATHE", "WITH US!"])]),
        dict(key="S5", slug="what_would_you_do", title=["WHAT WOULD", "YOU DO?"], music="episode",
             name="What Would YOU Do? Gigi's Big Choice",
             parts=[clip("I'll put it back with the crack", "Keep your eye on it.", pre=0.35, post=0.45),
                    clip("Should I tell Mama Clover?", pre=0.3, post=0.3),
                    dict(kind="question", seg="QUESTION", which=0),
                    dict(kind="end", vo="See what Gigi does, in the full episode!",
                         head=["SEE WHAT", "GIGI DOES!"])]),
    ],
}


# Five-season episodes, keyed (season, episode). Shorts carry no spoken like/subscribe, no Bible content.
SEASON_SHORTS = {
    (1, 1): [
        dict(key="S1", slug="uh_oh_gigi", title=["UH-OH,", "GIGI!"], music="episode",
             name="Uh-oh, Gigi! The Cracked Honey Pot",
             parts=[clip("There it is. Mama Clover's special blue honey pot!", "Or will she hide it?", pre=0.6, post=0.5),
                    dict(kind="end", vo="Will Gigi tell the truth? Find out in the full episode!",
                         head=["WILL SHE", "TELL?"])]),
        dict(key="S2", slug="official_trailer", title=["THE CRACKED", "HONEY POT"], music="mystery",
             name="The Cracked Honey Pot: Official Trailer",
             parts=[card(["IN VIRTUE", "VALLEY..."], "In Virtue Valley, one little goat wanted to show she was big enough."),
                    clip("Almost... got it!", "Oh no... Mama Clover's special pot!", pre=0.2, post=0.45),
                    card(["ONE CRACK.", "ONE SECRET."], "One crack. One big secret."),
                    clip("From the front, it looks perfect", pre=0.3, post=0.35),
                    clip("My grandmother's pot... it's cracked!", pre=0.2, post=0.25),
                    clip("Maybe... a breeze knocked it?", "A breeze did it! Bad breeze!", pre=0.15, post=0.35),
                    card(["AND A STONE", "THAT GROWS..."], "And a stone that keeps on growing!", "meadow"),
                    clip("A squirrel with buffalo teeth!", pre=0.15, post=0.3),
                    clip("Mama Clover? Benny? I need to tell you something.", pre=0.3, post=0.7),
                    dict(kind="end", vo="Virtue Valley. The Cracked Honey Pot. Watch the full episode now!",
                         head=["WATCH THE", "FULL EPISODE!"])]),
        dict(key="S3", slug="squirrel_with_buffalo_teeth", title=["A SQUIRREL WITH", "BUFFALO TEETH?"], music="episode",
             name="Grandpa Bo's Silly Secret: A Squirrel with Buffalo Teeth!",
             parts=[clip("When I was a calf, I ate my brother's honey cake.", "Squirrels don't have buffalo teeth!", pre=0.5, post=0.6),
                    clip("My brother sat up all night with a broom", "Not real at all.", pre=0.3, post=0.7),
                    dict(kind="end", vo="What will Gigi do next? See the full episode!",
                         head=["WHAT WILL", "GIGI DO?"])]),
        dict(key="S4", slug="shake_out_the_wiggles", title=["SHAKE OUT", "THE WIGGLES!"], music="episode",
             name="Shake Out the Wiggles with Miss Olive!",
             parts=[clip("Good listeners need calm bodies.", "Now sit down, nice and calm.", pre=0.4, post=0.8),
                    dict(kind="end", vo="Great wiggling, friends! Play more games with us in Virtue Valley!",
                         head=["GREAT", "WIGGLING!"])]),
        dict(key="S5", slug="what_would_you_do", title=["WHAT WOULD", "YOU DO?"], music="episode",
             name="What Would YOU Do? Gigi's Big Choice",
             parts=[clip("I'll put it back with the crack turned to the wall.", "From the front, it looks perfect.", pre=0.35, post=0.45),
                    clip("Should I tell? But then Mama Clover", pre=0.3, post=0.3),
                    dict(kind="question", seg="QUESTION", which=0),
                    dict(kind="end", vo="See what Gigi does, in the full episode!",
                         head=["SEE WHAT", "GIGI DOES!"])]),
    ],
}


# ================================================================== helpers
def find_line(plan, frag):
    for sp in plan.segments:
        for le in sp.lines:
            if frag in le.text:
                return sp, le
    raise KeyError(f"no line contains {frag!r}")


def seg_at(plan, t):
    for sp in plan.segments:
        if sp.start <= t < sp.end:
            return sp
    return plan.segments[-1]


def scene_type(sp):
    return sp.type in ("COLD_OPEN", "STORY", "SEED", "TEASER")


def caption_pages(words, max_chars=17, max_words=4):
    """Split timed words into short caption pages (1 line, 1-4 words)."""
    pages, cur = [], []
    for w in words:
        txt = " ".join(x[2] for x in cur + [w])
        if cur and (len(txt) > max_chars or len(cur) >= max_words):
            pages.append(cur)
            cur = []
        cur.append(w)
        if w[2][-1:] in ".!?" and len(cur) >= 2:
            pages.append(cur)
            cur = []
    if cur:
        pages.append(cur)
    return pages


class Timed:
    """A line placed on the Short's own clock: words in absolute (Short) seconds."""

    def __init__(self, speaker, words, start, end):
        self.speaker = speaker
        self.words = words
        self.start = start
        self.end = end
        self.pages = caption_pages(words) if words else []


# ================================================================== drawing: overlays
def vignette_image():
    s = skia.Surface(VW, VH)
    c = s.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    p = skia.Paint()
    p.setShader(skia.GradientShader.MakeRadial(skia.Point(540, 900), 1250,
                                               [hexc("#000000", 0), hexc("#000000", 0), hexc("#120818", 0.42)], [0, 0.5, 1]))
    c.drawPaint(p)
    # soft top and bottom shades so white text always reads
    c.drawRect(skia.Rect.MakeLTRB(0, 0, VW, 520), fill(shader=lin(0, 0, 0, 520, [hexc("#0d0620", 0.55), hexc("#0d0620", 0)])))
    c.drawRect(skia.Rect.MakeLTRB(0, 1240, VW, VH), fill(shader=lin(0, 1240, 0, VH, [hexc("#0d0620", 0), hexc("#0d0620", 0.5)])))
    return s.makeImageSnapshot()


def hook_title(c, lines, accent, u):
    if not lines:
        return
    k = ease_out_back(clamp(u / 0.45, 0, 1), 2.2) if u < 0.45 else 1 + 0.015 * math.sin(u * 2.4)
    c.save()
    c.translate(TEXT_CX, 352)
    c.scale(k, k)
    big_text(c, lines, 0, 0, accent, maxw=800, max_size=140, rot=-3.0)
    c.restore()


def brand(c, t):
    cards.logo(c, TEXT_CX, 112, 0.28, 9.0 + t, 0.0, tagline=False)


def name_chip(c, spk, x, y, alpha):
    label = SPEAKER_LABEL.get(spk)
    if not label:
        return
    f = font("fredoka", 36, 700)
    w = f.measureText(label) + 44
    col = CAST[spk].color if spk in CAST else "#ffd23f"
    c.drawPath(rrect_path(x - w / 2, y - 30, w, 56, 26), fill(INK, alpha=alpha))
    c.drawPath(rrect_path(x - w / 2 + 4, y - 26, w - 8, 48, 22), fill(col, alpha=alpha))
    draw_text(c, label, x, y + 11, f, INK, "center", alpha=alpha)


def captions(c, lines, t):
    """Karaoke captions: the current page of the current line, the spoken word lit and popped."""
    cur = None
    for ln in lines:
        if ln.start - 0.05 <= t < ln.end + 0.3:
            cur = ln
    if cur is None or not cur.pages:
        return
    page = None
    for i, pg in enumerate(cur.pages):
        s0 = pg[0][0]
        s1 = cur.pages[i + 1][0][0] if i + 1 < len(cur.pages) else cur.end + 0.3
        if s0 - 0.08 <= t < s1:
            page = pg
            break
    if page is None:
        return
    f = font("fredoka", 88, 700)
    gap = f.measureText(" ")
    ws = [w[2] for w in page]
    widths = [f.measureText(w) for w in ws]
    total = sum(widths) + gap * (len(ws) - 1)
    scale = min(1.0, 860 / total)
    y = 1418
    a_in = clamp((t - (page[0][0] - 0.08)) / 0.1, 0, 1)
    c.save()
    c.translate(TEXT_CX, y)
    c.scale(scale, scale)
    x = -total / 2
    for (s0, e0, w), wd in zip(page, widths):
        active = s0 - 0.03 <= t < max(e0, s0 + 0.18)
        done = t >= e0
        col = "#ffd23f" if active else ("#ffffff" if done or not active else "#ffffff")
        pop = 1.0 + (0.12 * math.sin(clamp((t - s0) / 0.22, 0, 1) * math.pi) if active else 0.0)
        c.save()
        c.translate(x + wd / 2, 0)
        c.scale(pop, pop)
        draw_text(c, w, 4, 8, f, "#000000", "center", outline_color="#000000", outline_w=22, alpha=0.35 * a_in)
        draw_text(c, w, 0, 0, f, col, "center", outline_color=INK, outline_w=16, alpha=a_in)
        c.restore()
        x += wd + gap
    c.restore()
    if cur.speaker not in ("NARRATOR", "HOST"):
        name_chip(c, cur.speaker, TEXT_CX, 1300, a_in)


def breath_guide(c, phase, u, el=1.0):
    """A big soft circle: grows while breathing in, shrinks while breathing out. el = seconds into the breath."""
    if phase is None:
        return
    k = smooth(u)
    r = 105 + 120 * (k if phase == "in" else 1 - k)
    a = clamp(el / 0.3, 0, 1)
    cx, cy = TEXT_CX, 380
    c.drawCircle(cx, cy, r + 8, fill("#0d0620", alpha=0.55 * a))
    glow(c, cx, cy, r * 1.6, "#bfe6ff" if phase == "in" else "#ffe2b8", 0.45 * a)
    c.drawCircle(cx, cy, r, fill("#ffffff", alpha=0.18 * a))
    c.drawCircle(cx, cy, r, stroke("#ffffff", 10, 0.85 * a))
    word = "BREATHE IN..." if phase == "in" else "BREATHE OUT..."
    draw_text(c, word, cx, cy + 28, font("title", 92), "#ffffff", "center", outline_color=INK, outline_w=20, alpha=a)


def cover_scene(setting, tm, blur=7.0):
    img = cards.scene_still(setting, tm, "clear", "whole", blur=blur)
    s = skia.Surface(VW, VH)
    c = s.getCanvas()
    sc = VH / img.height()
    c.translate(VW / 2, VH / 2)
    c.scale(sc, sc)
    c.translate(-img.width() / 2, -img.height() / 2)
    c.drawImage(img, 0, 0, SAMPLING)
    return s.makeImageSnapshot()


def title_card(c, bg, words, accent, u):
    c.drawImage(bg, 0, 0)
    c.drawPaint(fill(shader=rad(540, 900, 1300, [hexc(shade(accent, -0.7), 0.25), hexc("#0d0620", 0.8)], [0, 1])))
    sunburst(c, TEXT_CX, 860, cmix(accent, "#ffffff", 0.4), accent, n=18, alpha=0.18, rot=u * 6)
    k = ease_out_back(clamp(u / 0.4, 0, 1), 2.4)
    c.save()
    c.translate(TEXT_CX, 860)
    c.scale(k, k)
    big_text(c, words, 0, 0, accent, maxw=860, max_size=170, rot=-4.0)
    c.restore()
    sparkles(c, [(200, 620, 30 * k), (820, 700, 24 * k), (760, 1110, 30 * k), (230, 1060, 22 * k)])


def end_card(c, bg, thumb, head, accent, u, ep_title, virtue, num):
    c.drawImage(bg, 0, 0)
    c.drawPaint(fill(shader=rad(540, 820, 1400, [hexc(cmix(accent, "#ffffff", 0.2), 0.55), hexc(shade(accent, -0.6), 0.92)], [0, 1])))
    sunburst(c, TEXT_CX, 820, cmix(accent, "#ffffff", 0.5), accent, n=20, alpha=0.22, rot=u * 8)
    k = ease_out_back(clamp(u / 0.4, 0, 1), 2.2)
    c.save()
    c.translate(TEXT_CX, 340)
    c.scale(k, k)
    big_text(c, head, 0, 0, accent, maxw=820, max_size=140, rot=-3.0)
    c.restore()
    # the episode's thumbnail as a big tappable-looking card
    k2 = ease_out_back(clamp((u - 0.15) / 0.45, 0, 1), 1.8)
    tw = 900
    th = tw * thumb.height() / thumb.width()
    c.save()
    c.translate(TEXT_CX, 745)
    c.rotate(-2.0 + 1.0 * math.sin(u * 2))
    c.scale(k2, k2)
    c.drawPath(rrect_path(-tw / 2 - 14 + 10, -th / 2 - 14 + 18, tw + 28, th + 28, 34), fill("#000000", alpha=0.35, blur=14))
    c.drawPath(rrect_path(-tw / 2 - 16, -th / 2 - 16, tw + 32, th + 32, 36), fill(INK))
    c.drawPath(rrect_path(-tw / 2 - 10, -th / 2 - 10, tw + 20, th + 20, 30), fill("#ffffff"))
    c.save()
    c.clipPath(rrect_path(-tw / 2, -th / 2, tw, th, 22), doAntiAlias=True)
    c.drawImageRect(thumb, skia.Rect.MakeXYWH(-tw / 2, -th / 2, tw, th), SAMPLING)
    c.restore()
    pr = 72 * (1 + 0.06 * math.sin(u * 6))
    c.drawCircle(0, 0, pr + 8, fill(INK, alpha=0.9))
    c.drawCircle(0, 0, pr, fill("#ff2626"))
    tri = skia.Path()
    tri.moveTo(-pr * 0.28, -pr * 0.42)
    tri.lineTo(pr * 0.5, 0)
    tri.lineTo(-pr * 0.28, pr * 0.42)
    tri.close()
    c.drawPath(tri, fill("#ffffff"))
    c.restore()
    a = clamp((u - 0.5) / 0.3, 0, 1)
    draw_text(c, ep_title, TEXT_CX, 1090, font("fredoka", 70, 700), "#ffffff", "center", outline_color=INK, outline_w=14, alpha=a)
    draw_text(c, f"Virtue Valley  \u2022  Episode {num}  \u2022  {virtue}", TEXT_CX, 1155, font("fredoka", 40, 600),
              "#fff4c9", "center", outline_color=INK, outline_w=9, alpha=a)
    # gentle grown-up subscribe reminder
    a2 = clamp((u - 0.9) / 0.3, 0, 1)
    if a2 > 0:
        f = font("fredoka", 44, 700)
        txt = "Ask a grown-up to SUBSCRIBE!"
        tw = f.measureText(txt)
        w = tw + 70 + 58
        bob = 1 + 0.03 * math.sin(u * 5)
        c.save()
        c.translate(TEXT_CX, 1255)
        c.scale(bob * (0.6 + 0.4 * a2), bob * (0.6 + 0.4 * a2))
        c.drawPath(rrect_path(-w / 2, -44, w, 88, 44), fill(INK, alpha=a2))
        c.drawPath(rrect_path(-w / 2 + 6, -38, w - 12, 76, 38), fill("#ff2626", alpha=a2))
        ring = 14 * math.sin(u * 9) * (0.5 + 0.5 * math.sin(u * 1.7))
        icons.draw(c, "bell", -w / 2 + 35 + 29, -2, 46, "#ffffff", rot=ring, alpha=a2)
        draw_text(c, txt, -w / 2 + 35 + 58 + 12 + tw / 2, 16, f, "#ffffff", "center", alpha=a2)
        c.restore()


def question_card(c, bg, accent, sp, t, opts):
    """Vertical 'What would YOU do?': stacked A/B/C answers, read aloud, then a countdown ring."""
    c.drawImage(bg, 0, 0)
    c.drawPaint(fill("#0d0620", alpha=0.45))
    rel = t - sp.start
    k = ease_out_back(clamp(rel / 0.45, 0, 1), 2.2)
    c.save()
    c.translate(TEXT_CX, 330)
    c.scale(k, k)
    big_text(c, ["WHAT WOULD", "YOU DO?"], 0, 0, accent, maxw=820, max_size=150, rot=-3.0)
    c.restore()
    cols = {"A": "#ff5b5b", "B": "#3d8bff", "C": "#22c55e"}
    oa = sp.card.get("options_at")
    f = font("fredoka", 52, 700)
    for i, (letter, text, t_show) in enumerate(opts):
        t_in = sp.start + 1.1 + 0.3 * i
        u = t - t_in
        if u < 0:
            continue
        kk = ease_out_back(clamp(u / 0.35, 0, 1), 2.0)
        ur = t - t_show
        if 0 <= ur < 0.9:                      # read aloud: a little bounce
            kk *= 1 + 0.07 * math.sin(ur / 0.9 * math.pi)
        y = 640 + i * 205
        w, h = 860, 168
        c.save()
        c.translate(TEXT_CX, y)
        c.scale(kk, kk)
        c.drawPath(rrect_path(-w / 2 + 8, -h / 2 + 14, w, h, 40), fill("#000000", alpha=0.3, blur=10))
        c.drawPath(rrect_path(-w / 2, -h / 2, w, h, 40), fill(INK))
        c.drawPath(rrect_path(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 34), fill("#fffaf0"))
        if 0 <= ur < 1.6:
            c.drawPath(rrect_path(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 34),
                       stroke(cols[letter], 10, clamp(1.6 - ur, 0, 1)))
        c.drawCircle(-w / 2 + 92, 0, 58, fill(INK))
        c.drawCircle(-w / 2 + 92, 0, 51, fill(cols[letter]))
        draw_text(c, letter, -w / 2 + 92, 24, font("title", 74), "#ffffff", "center", outline_color=INK, outline_w=8)
        lines = cards.wrap(text, f, 620) if hasattr(cards, "wrap") else [text]
        lh = 58
        y0 = -(len(lines) - 1) * lh / 2 + 18
        for j, ln in enumerate(lines):
            draw_text(c, ln, -w / 2 + 178, y0 + j * lh, f, INK, "left")
        c.restore()
    cd = sp.card.get("countdown")
    if cd:
        t0, secs = cd
        u = t - t0
        if 0 <= u < secs + 0.6:
            n = max(1, secs - int(u))
            frac = 1 - (u % 1.0) if u < secs else 0
            cx, cy, r = TEXT_CX, 1330, 96
            c.drawCircle(cx, cy, r + 14, fill(INK, alpha=0.9))
            c.drawCircle(cx, cy, r + 6, fill("#ffffff"))
            arc = skia.Path()
            arc.addArc(skia.Rect.MakeLTRB(cx - r, cy - r, cx + r, cy + r), -90, 360 * frac)
            c.drawPath(arc, stroke(accent, 18, 1.0))
            label = str(n) if u < secs else "!"
            pk = 1 + 0.18 * max(0.0, 1 - (u % 1.0) / 0.25)
            c.save()
            c.translate(cx, cy)
            c.scale(pk, pk)
            draw_text(c, label, 0, 34, font("title", 104), INK, "center")
            c.restore()
            draw_text(c, "Say it out loud!", TEXT_CX, 1500, font("fredoka", 54, 700), "#ffffff", "center",
                      outline_color=INK, outline_w=12)
    _ = oa


# ================================================================== the vertical camera
class VCam:
    def __init__(self):
        self.cx, self.cy, self.z = 960.0, 689.0, ZOOM["wide"]
        self.tx, self.tcy, self.tz = self.cx, self.cy, self.z
        self.fresh = True

    def target(self, x, yo, shot):
        z = ZOOM[shot]
        cy = 880.0 + yo - (FEET_Y[shot] - 960.0) / (S * z)
        hh, hw = 540.0 / z, 304.0 / z
        cy = clamp(cy, -R.PAD_Y + 6 + hh, 1080 + R.PAD_Y - 6 - hh)
        x = clamp(x, -R.PAD_X + 10 + hw, 1920 + R.PAD_X - 10 - hw)
        self.tx, self.tcy, self.tz = x, cy, z

    def update(self, dt, snap=False):
        if snap or self.fresh:
            self.cx, self.cy, self.z = self.tx, self.tcy, self.tz
            self.fresh = False
            return
        kx = 1 - math.exp(-dt / 0.32)
        kz = 1 - math.exp(-dt / 0.45)
        self.cx += (self.tx - self.cx) * kx
        self.cy += (self.tcy - self.cy) * kz
        self.z += (self.tz - self.z) * kz


# ================================================================== the Short builder
class ShortMaker:
    def __init__(self, script):
        ep, errs = parse(script)
        assert not errs, errs
        self.ep = ep
        self.plan = compile_episode(ep)
        self.num = self.plan.number
        self.header = ep.header
        col = VIRTUE_COLORS[self.num - 1]
        self.accent = col if col != "#dde8ff" else "#8aa6e8"
        self.r = R.Renderer(self.plan, self.num)
        self.vsurf = skia.Surface(VW, VH)
        self.vig = vignette_image()
        self.ono_font = font("title", 104)
        self.season = int(self.header["SEASON"]) if "SEASON" in self.header else None
        self.build = os.path.join(ROOT, "build", f"season{self.season}_e{self.num:02d}" if self.season
                                  else f"ep{self.num:02d}")
        self.code = f"S{self.season}E{self.num:02d}" if self.season else f"Ep{self.num:02d}"
        self.all_lines = [le for sp in self.plan.segments for le in sp.lines]
        self.stems = self._stems()
        self.bg_cache = {}

    # ---------------------------------------------------------------- audio stems
    def _stems(self):
        d = os.path.join(self.build, "stems")
        need = ("dlg", "fx", "amb", "mus2")
        if not all(os.path.exists(os.path.join(d, n + ".npy")) for n in need):
            os.environ["VV_STEMS"] = d
            tmp = os.path.join(self.build, "stems_mix.wav")
            mix.build_audio(self.plan, tmp)
            os.environ.pop("VV_STEMS", None)
            os.remove(tmp)
        out = {n: np.load(os.path.join(d, n + ".npy"), mmap_mode="r") for n in need}
        return out

    # ---------------------------------------------------------------- resolve the spec to a timeline
    def resolve(self, spec):
        parts = []
        T = 0.0
        vo_req = []
        for p in spec["parts"]:
            if p["kind"] in ("card", "end"):
                vo_req.append((p["vo"], "NARRATOR", "excited" if p["kind"] == "card" else "happy", None))
        vo_clips = tts.synth_many(vo_req) if vo_req else []
        vi = 0
        for p in spec["parts"]:
            q = dict(p)
            if p["kind"] == "clip":
                _, la = find_line(self.plan, p["a"])
                _, lb = find_line(self.plan, p["b"])
                # never let a neighbouring line bleed in: stop just before the next line, start just after the last
                prev_end = max((le.end for le in self.all_lines if le.end <= la.start + 1e-3 and le is not la), default=0.0)
                next_start = min((le.start for le in self.all_lines if le.start >= lb.end - 1e-3 and le is not lb),
                                 default=1e9)
                q["src0"] = max(0.0, la.start - p["pre"], prev_end + 0.06)
                q["src1"] = min(lb.end + p["post"], next_start - 0.08)
            elif p["kind"] == "question":
                sps = [sp for sp in self.plan.segments if sp.type == p["seg"]]
                sp = sps[p.get("which", 0)]
                cd = sp.card.get("countdown")
                q["src0"] = sp.start
                q["src1"] = (cd[0] + cd[1] + 0.9) if cd else sp.end
                after = [le.start for le in self.all_lines if cd and le.start >= cd[0] + cd[1]]
                if after:
                    q["src1"] = min(q["src1"], min(after) - 0.08)
                q["sp"] = sp
            else:
                clipv = vo_clips[vi]
                vi += 1
                q["vo_clip"] = clipv
                lead = 0.35 if p["kind"] == "card" else 0.6
                q["vo_at"] = lead
                q["dur"] = lead + clipv.duration + (0.55 if p["kind"] == "card" else 1.6)
            q["t0"] = T
            q["dur"] = q.get("dur", q.get("src1", 0) - q.get("src0", 0))
            T += q["dur"]
            parts.append(q)
        return parts, T

    def timed_lines(self, parts):
        """Every spoken line placed on the Short's clock (for captions and music ducking)."""
        out = []
        for q in parts:
            if q["kind"] in ("clip", "question"):
                for sp in self.plan.segments:
                    for le in sp.lines:
                        if le.end <= q["src0"] or le.start >= q["src1"] or not le.text:
                            continue
                        off = q["t0"] - q["src0"]
                        ws = [[le.start + s0 + off, le.start + e0 + off, w] for s0, e0, w in le.clip.words]
                        ws = [w for w in ws if q["t0"] - 0.2 <= w[0] < q["t0"] + q["dur"]]
                        out.append(Timed(le.speaker, ws, le.start + off, min(le.end + off, q["t0"] + q["dur"])))
            else:
                cl = q["vo_clip"]
                a = q["t0"] + q["vo_at"]
                ws = [[a + s0, a + e0, w] for s0, e0, w in cl.words]
                out.append(Timed("NARRATOR", ws, a, a + cl.duration))
        return out

    # ---------------------------------------------------------------- audio
    def build_audio(self, spec, parts, total, out_wav, ceil=0.76):
        n = int((total + 0.2) * SR)
        voice = np.zeros(n, np.float32)
        rest = np.zeros(n, np.float32)
        mus = np.zeros((n, 2), np.float32)
        speech = np.zeros(n, np.float32)
        xf = int(0.03 * SR)
        st = self.stems
        own_music = spec["music"] != "episode"
        for q in parts:
            d0 = int(q["t0"] * SR)
            if q["kind"] in ("clip", "question"):
                a, b = int(q["src0"] * SR), int(q["src1"] * SR)
                L = min(b - a, n - d0)
                env = np.ones(L, np.float32)
                env[:xf] = np.linspace(0, 1, xf)
                env[-xf:] = np.linspace(1, 0, xf)
                voice[d0:d0 + L] += np.asarray(st["dlg"][a:a + L]) * env
                rest[d0:d0 + L] += (np.asarray(st["fx"][a:a + L]) + np.asarray(st["amb"][a:a + L])) * env
                if not own_music:
                    mus[d0:d0 + L] += np.asarray(st["mus2"][a:a + L]) * env[:, None]
                for sp in self.plan.segments:
                    for le in sp.lines:
                        if le.end > q["src0"] and le.start < q["src1"]:
                            i0 = max(0, int((le.start - q["src0"] + q["t0"] - mix.DUCK_LEAD) * SR))
                            i1 = min(n, int((le.end - q["src0"] + q["t0"]) * SR))
                            speech[i0:i1] = 1.0
            else:
                cl = q["vo_clip"]
                x = cl.audio * min(mix.DIALOGUE_RMS / (np.sqrt(np.mean(cl.audio ** 2)) + 1e-9), 4.0)
                i = d0 + int(q["vo_at"] * SR)
                m = min(len(x), n - i)
                voice[i:i + m] += x[:m]
                speech[max(0, i - int(mix.DUCK_LEAD * SR)):i + m] = 1.0
                wh = sfx.get("whoosh")
                rest[d0:d0 + len(wh)] += wh[: n - d0] * 0.45
                if q["kind"] == "card":
                    ch = sfx.get("chime")
                    j = d0 + int(0.12 * SR)
                    rest[j:j + len(ch)] += ch[: n - j] * 0.3
                else:
                    # the theme's opening bars under the end card
                    jg = music.render_cue("intro")
                    L = min(len(jg), n - d0, int(q["dur"] * SR))
                    e = np.ones(L, np.float32)
                    fo = int(0.8 * SR)
                    e[-fo:] = np.linspace(1, 0, fo)
                    seg = jg[:L] * e[:, None]
                    g = np.full(L, 0.55, np.float32)
                    sp_ = mix._smooth(speech[d0:d0 + L].copy(), 0.06, 0.45)
                    g = g - (g - 0.2) * sp_
                    mus[d0:d0 + L] += seg * g[:, None]
        if own_music:
            src = music.render_cue(spec["music"])
            end_t = next((q["t0"] for q in parts if q["kind"] == "end"), total)
            L = int(end_t * SR)
            reps = int(np.ceil(L / len(src))) + 1
            bed = np.concatenate([src] * reps, axis=0)[:L].copy()
            e = np.ones(L, np.float32)
            fi, fo = int(0.05 * SR), int(0.5 * SR)
            e[:fi] = np.linspace(0, 1, fi)
            e[-fo:] = np.linspace(1, 0, fo)
            duck = mix._smooth(speech[:L].copy(), 0.06, 0.45)
            g = mix.MUSIC_BED - (mix.MUSIC_BED - mix.MUSIC_DUCK) * duck
            mus[:L] += bed * (e * g)[:, None]
        mono = voice + rest
        out = mus + mono[:, None]
        fo = int(0.25 * SR)
        out[-fo:] *= np.linspace(1, 0, fo)[:, None]
        raw = out_wav + ".f32"
        out.astype(np.float32).tofile(raw)
        inp = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw]

        def measure(extra):
            r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y"] + inp +
                               ["-af", (extra + "," if extra else "") + "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                                "-f", "null", "-"], capture_output=True, text=True, check=True)
            return json.loads(r.stderr[r.stderr.rindex("{"): r.stderr.rindex("}") + 1])

        # phones: -14 LUFS with a true-peak ceiling of -1.5 dBTP. Speech alone has too much crest for a clean
        # linear gain, so: gain, then a look-ahead limiter on the rare peaks, re-measured until on target.
        lim = f"alimiter=limit={ceil:.3f}:attack=4:release=60:level=false:latency=true"
        gain = -14.0 - float(measure("")["input_i"])
        for _ in range(3):
            chain = f"volume={gain:.2f}dB,{lim}"
            m = measure(chain)
            err = -14.0 - float(m["input_i"])
            if abs(err) < 0.25:
                break
            gain += err
        subprocess.run(["ffmpeg", "-v", "error", "-y"] + inp + ["-af", f"volume={gain:.2f}dB,{lim},aresample=48000",
                                                                 "-ar", str(SR), "-c:a", "pcm_s24le", out_wav], check=True)
        os.remove(raw)

    # ---------------------------------------------------------------- video
    def scene_frame(self, ctx, t, dt, first):
        """Advance the episode's stage to source time t and draw it through the vertical camera."""
        plan = seg_at(self.plan, t)
        r = self.r
        if ctx.get("sp") is not plan or t < ctx.get("t", -1) - 1e-6:
            ctx["sp"] = plan
            ctx["st"] = R.Stage(r, plan, self.num)
            ctx["cam16"] = R.Camera()
            tt = plan.start
            f0 = True
            while tt < t - 1e-6:          # fast-forward the story state to the clip start (no drawing)
                self._direct(ctx, tt, 1 / FPS, f0)
                f0 = False
                tt += 1 / FPS
            first = True
        self._direct(ctx, t, dt, first)
        ctx["t"] = t
        st, cam16 = ctx["st"], ctx["cam16"]
        vc = ctx.setdefault("vcam", VCam())
        le = r.line_at(plan, t)
        ll = r.last_line(plan, t)
        focus = None
        beat = getattr(st, "beat", None)
        in_beat = beat is not None and beat[0] <= t < beat[0] + beat[3]
        cur = le if le is not None else (ll if ll is not None and t - ll.end < 0.9 else None)
        if not in_beat and cur is not None and cur.actors:
            a = st.actors.get(cur.actors[0])
            if a is not None and a.visible:
                focus = a
        shot = "close" if cam16.z >= 1.22 and not in_beat else "wide"
        anchor = focus.x if focus is not None else cam16.cx
        vis = [a for a in st.actors.values() if a.visible]
        near = [a for a in vis if abs(a.x - anchor) < 380]
        if focus is not None and focus not in near:
            near.append(focus)
        fx = anchor + (30 * focus.facing if focus is not None else 0.0)
        yo = focus.yo if focus is not None else (min((a.yo for a in near), default=0.0))
        if len(near) > 1 and not in_beat:
            # a two-shot when the listener is close enough: both faces in frame, speaker favoured
            lo = min(a.x - R.Renderer.half_w(a) for a in near)
            hi = max(a.x + R.Renderer.half_w(a) for a in near)
            for sh in ((shot, "wide") if shot == "close" else ("wide",)):
                view = 608.0 / ZOOM[sh] * 0.94
                if hi - lo <= view:
                    mid = (lo + hi) / 2
                    fx = mid if focus is None else clamp(0.6 * mid + 0.4 * fx, hi - view / 2, lo + view / 2)
                    shot = sh
                    break
        vc.target(fx, yo, shot)
        jump = abs(vc.tx - vc.cx) > 520
        vc.update(dt, snap=first or jump)
        shake = (10 * math.sin(t * 61), 7 * math.cos(t * 47)) if t < st.shake_until else (0, 0)
        cam = R.Camera()
        cam.cx, cam.cy, cam.z = vc.cx + shake[0] + 2 * math.sin(t * 0.7), vc.cy + shake[1], vc.z
        c = self.vsurf.getCanvas()
        c.save()
        c.translate(VW / 2, VH / 2)
        c.scale(S, S)
        c.translate(-960, -540)
        if st.memory > 0.01:
            m = st.memory
            sep = [0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0, 0, 0, 0, 0, 1, 0]
            ident = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]
            mat = [ident[k] + (sep[k] - ident[k]) * m for k in range(20)]
            for k in (0, 1, 2, 5, 6, 7, 10, 11, 12):
                mat[k] *= 1 + 0.18 * m
            p = skia.Paint()
            p.setColorFilter(skia.ColorFilters.Matrix(mat))
            c.saveLayer(None, p)
            r.draw_stage(c, st, t, cam, le)
            c.restore()
        else:
            r.draw_stage(c, st, t, cam, le)
        c.restore()
        c.drawImage(self.vig, 0, 0)
        if st.flash > 0.02:
            c.drawPaint(fill("#ffffff", alpha=st.flash))
        self.ono(c, plan, st, cam, t)
        return c

    def _direct(self, ctx, t, dt, first):
        st, cam16, plan, r = ctx["st"], ctx["cam16"], ctx["sp"], self.r
        st.advance(t, dt)
        le = r.line_at(plan, t)
        ll = r.last_line(plan, t)
        if ll is not None and ll.actors:
            st.last_speaker = ll.actors[0] if ll is not le else st.last_speaker
        tau, cut = r.direct(st, cam16, t, le if le else ll, plan)
        if first or cut:
            cam16.snap()
        else:
            cam16.update(dt, tau)

    def ono(self, c, plan, st, cam, t):
        seen = {}
        sfx_sorted = sorted(plan.sfx)
        quiet = getattr(plan, "ono_quiet", [])
        for (ts, name) in sfx_sorted:
            if name in fxlib.ONO and name in seen and ts - seen[name] < 0.7:
                continue
            seen[name] = ts
            if any(abs(ts - q) < 1e-6 for q in quiet):
                continue
            if name == "slide" and any(n2 in fxlib.ONO and n2 != name and 0 < t2 - ts < 0.9 for t2, n2 in sfx_sorted):
                continue
            if name == "snore":
                continue      # the sleeper is usually off the tall frame, so "Zzz..." would land on whoever is awake
            if name in fxlib.ONO and 0 <= t - ts < 1.25 and ts < plan.end - 1.2:
                word, col = fxlib.ONO[name]
                hx = (hash((round(ts, 2), name)) % 1000) / 1000.0
                px, py = TEXT_CX + (hx - 0.5) * 240, 760 + 80 * hx
                fell = [pr["fall"] for pr in st.props if pr.get("fall") and abs(pr["fall"][0] - ts) < 0.7]
                if fell:
                    _, _, _, lx, ly, fdir = fell[-1]
                    px = clamp(VW / 2 + (lx - cam.cx) * S * cam.z + 170 * fdir, 260, 740)
                    py = clamp(VH / 2 + (ly - cam.cy) * S * cam.z - 300, 620, 1120)
                fxlib.ono_pop(c, word, col, px, py, t - ts, int(hx * 1e6), self.ono_font)

    def bg_for(self, setting, tm):
        key = (setting, tm)
        if key not in self.bg_cache:
            self.bg_cache[key] = cover_scene(setting, tm)
        return self.bg_cache[key]

    def final_audio(self, spec, parts, total, base):
        """AAC that stays under -1 dBTP after encoding: AAC rings past a sample-peak limiter on sharp consonants,
        so measure the encoded file and pull the ceiling down until it fits."""
        wav, m4a = base + ".wav", base + ".m4a"
        ceil = 0.76
        for _ in range(4):
            self.build_audio(spec, parts, total, wav, ceil)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "aac", "-b:a", "192k", m4a], check=True)
            r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", m4a, "-af", "ebur128=peak=true", "-f", "null", "-"],
                               capture_output=True, text=True).stderr
            tp = float(r[r.rindex("Peak:"):].split()[1])
            if tp <= -1.0:
                break
            ceil *= 10 ** ((-1.3 - tp) / 20)
        os.remove(wav)
        return m4a

    def remux(self, spec, out_dir):
        """Rebuild only the audio of an already-rendered Short and swap it in (video stream copied)."""
        parts, total = self.resolve(spec)
        base = os.path.join(out_dir, f"Virtue_Valley_{self.code}_Short_{spec['key']}_{spec['slug']}")
        mp4 = base + ".mp4"
        m4a = self.final_audio(spec, parts, total, base)
        tmp = base + ".remux.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-i", m4a, "-map", "0:v", "-map", "1:a", "-c", "copy",
                        "-shortest", "-movflags", "+faststart", tmp], check=True)
        os.replace(tmp, mp4)
        os.remove(m4a)
        return mp4, total

    def make(self, spec, out_dir, thumb_path, preview=None):
        parts, total = self.resolve(spec)
        lines = self.timed_lines(parts)
        base = os.path.join(out_dir, f"Virtue_Valley_{self.code}_Short_{spec['key']}_{spec['slug']}")
        vid = base + ".video.mp4"
        if preview is None:
            m4a = self.final_audio(spec, parts, total, base)
        proc = None if preview is not None else subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{VW}x{VH}",
                                 "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-tune", "animation",
                                 "-crf", "18", "-vf", ("null" if R.V4 else "eq=saturation=1.13:contrast=1.035"),  # ENGINE 4: no saturation push
                                 "-pix_fmt", "yuv420p",
                                 "-threads", "2", vid], stdin=subprocess.PIPE)
        thumb = skia.Image.open(thumb_path)
        nfr = int(round(total * FPS))
        frames = range(nfr) if preview is None else sorted(int(round(x * FPS)) for x in preview)
        shots = []
        ctx = {}
        last_bg = None
        breath = self.breath_spans(parts)
        for fi in frames:
            T = fi / FPS
            q = next(p for p in reversed(parts) if p["t0"] <= T + 1e-9)
            u = T - q["t0"]
            if q["kind"] == "clip":
                first = fi == 0 or ctx.get("part") is not q or preview is not None
                ctx["part"] = q
                if first:
                    ctx.pop("vcam", None)
                c = self.scene_frame(ctx, q["src0"] + u, 1 / FPS, first)
                if u > q["dur"] - 1 / FPS - 1e-6 or preview is not None:
                    last_bg = self._blurred(self.vsurf.makeImageSnapshot())   # clean plate: before any text
                bspan = next(((b0, b1, ph) for (b0, b1, ph) in breath if b0 <= T < b1), None)
                if bspan is not None:
                    b0, b1, ph = bspan
                    breath_guide(c, ph, (T - b0) / max(0.5, b1 - b0), T - b0)
                elif spec.get("title") and q.get("title", True):
                    back = next((b1 for (_, b1, _) in breath if 0 <= T - b1 < 0.5), None)
                    hook_title(c, spec["title"], self.accent, (T - back) if back is not None else T)
                brand(c, T)
                captions(c, lines, T)
            elif q["kind"] == "question":
                c = self.vsurf.getCanvas()
                sp = q["sp"]
                t_src = q["src0"] + u
                opts = self.question_opts(sp)
                question_card(c, last_bg or self.bg_for("bakery", "day"), self.accent, sp, t_src, opts)
                brand(c, T)
                captions(c, [ln for ln in lines if ln.speaker != "NARRATOR" or ln.words and
                             not ln.words[0][2].startswith(("A:", "A,"))], T)
            elif q["kind"] == "card":
                c = self.vsurf.getCanvas()
                title_card(c, self.bg_for(q["setting"], q["time"]), q["words"], self.accent, u)
                brand(c, T)
            else:
                c = self.vsurf.getCanvas()
                end_card(c, last_bg or self.bg_for("bakery", "day"), thumb, q["head"], self.accent, u,
                         self.header["TITLE"], self.header["VIRTUE"], self.num)
                brand(c, T)
                captions(c, lines, T)
            if preview is not None:
                shots.append((T, self.vsurf.makeImageSnapshot()))
                continue
            proc.stdin.write(self.vsurf.makeImageSnapshot().tobytes())
        if preview is not None:
            return shots, total
        proc.stdin.close()
        proc.wait()
        mp4 = base + ".mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", m4a, "-map", "0:v", "-map", "1:a", "-c", "copy",
                        "-shortest", "-movflags", "+faststart", mp4], check=True)
        os.remove(vid)
        os.remove(m4a)
        return mp4, total

    def _blurred(self, img):
        s = skia.Surface(VW, VH)
        c = s.getCanvas()
        p = skia.Paint()
        p.setImageFilter(skia.ImageFilters.Blur(14, 14))
        c.drawImage(img, 0, 0, SAMPLING, p)
        return s.makeImageSnapshot()

    def question_opts(self, sp):
        f = sp.seg.fields
        oa = sp.card.get("options_at") or sp.start + 1
        oc = None
        for le in sp.lines:
            if not le.text and abs(le.start - oa) < 0.05:
                oc = le
        out = []
        for i, letter in enumerate(("A", "B", "C")):
            if letter not in f:
                continue
            t_show = oa + 0.9 * i
            if oc is not None:
                for s0, _, w in oc.clip.words:
                    if w.strip(".,!?:").upper() == letter:
                        t_show = oc.start + s0
                        break
            out.append((letter, f[letter], t_show))
        return out

    def breath_spans(self, parts):
        """Where the narrator says 'Breathe in' / 'breathe out', show the breathing circle (until the next line)."""
        spans = []
        for q in parts:
            if q["kind"] != "clip":
                continue
            off = q["t0"] - q["src0"]
            for sp in self.plan.segments:
                for i, le in enumerate(sp.lines):
                    if not (q["src0"] <= le.start < q["src1"]):
                        continue
                    low = le.text.lower()
                    ph = "in" if "breathe in" in low else "out" if "breathe out" in low else None
                    if ph:
                        nxt = sp.lines[i + 1].start if i + 1 < len(sp.lines) else le.end + 1.5
                        spans.append((le.start + off, min(nxt + off - 0.15, q["t0"] + q["dur"]), ph))
        return spans


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--only", default="")
    ap.add_argument("--out", default=os.path.join(ROOT, "output", "shorts"))
    ap.add_argument("--thumb", default=None)
    ap.add_argument("--list", action="store_true", help="print each Short's resolved timeline and exit")
    ap.add_argument("--remux", action="store_true", help="rebuild only the audio of already-rendered Shorts")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    mk = ShortMaker(a.script)
    specs = SEASON_SHORTS[(mk.season, mk.num)] if mk.season else SHORTS[mk.num]
    if a.only:
        keep = set(a.only.split(","))
        specs = [s for s in specs if s["key"] in keep]
    thumb = a.thumb or os.path.join(ROOT, "output", f"Virtue_Valley_Ep{mk.num:02d}_thumbnail.png")
    for spec in specs:
        if a.list:
            parts, total = mk.resolve(spec)
            print(spec["key"], f"{total:.1f}s", [(p["kind"], round(p["t0"], 1), round(p["dur"], 1)) for p in parts])
            continue
        mp4, total = mk.remux(spec, a.out) if a.remux else mk.make(spec, a.out, thumb)
        print(mp4, f"{total:.1f}s", flush=True)


if __name__ == "__main__":
    main()
