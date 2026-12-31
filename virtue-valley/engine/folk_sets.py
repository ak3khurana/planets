"""ENGINE 4 sets in the storybook print style (docs/SEASONS_PLAN.md §3); settings.build calls
build() here when V4 is on.

The look is a mid-century / folk-art picture book. Every setting keeps its identity and its staging
anchors from settings._build: ground line, fruit slots, water, clock, tables, shelves, fire and
lights. It is painted with:
  * flat, printed skies with a big textured sun or moon;
  * stacked land bands with torn paper edges;
  * folk trees, flowers and borders;
  * a limited warm palette per time of day.
The middle of the stage, where the cast stands, is kept calm and lower in contrast. The rich
decoration sits at the edges and the top.

Texture and motif helpers live in texture.py, shared with the PARABLE picture book (storybook.py).
"""
import math
import random
import zlib

import skia

import texture as tx
from art import H, W, draw_text, ellipse, fill, font, glow, hexc, lin, mix, oval_path, poly, rad, rrect_path, \
    shade, smooth_closed, smooth_open, soft_shadow, stroke
from texture import (arch_path, circle_flower, curl_stem, diamonds, dome, dot_stem, fern, folk_cloud, folk_star,
                     key_border, leaf_path, lollipop_tree, paper_edge, print_texture, scallops, spike_grass, spiral,
                     spray, spray_band, stem_flower, striped_cone, torn_band, tri_border, tri_tree, wave_fn)

RISO = 2.6      # the riso print is subtler than the sponge mottle: scale its strength up


def tex_fill(c, path, col, tex=0.3, kind="riso", **kw):
    """texture.tex_fill with the flat riso print as the default for the sets."""
    return tx.tex_fill(c, path, col, min(1.0, tex * RISO) if kind == "riso" else tex, kind, **kw)


def band(c, *a, tex=0.3, kind="riso", **kw):
    return tx.band(c, *a, tex=min(1.0, tex * RISO) if kind == "riso" else tex, kind=kind, **kw)

# ------------------------------------------------------------------ palettes
# Per time of day:
#   sky      top, middle and horizon colours (a clean warm colour field);
#   sun      disc, rim, inner;
#   cloud    two cut-paper tones;
#   bands    the stacked far land, back to front: far hills, olive, honey field, terracotta field;
#   dec      darker tones of the bands (motifs and spike rows);
#   tint     colour and amount mixed into the near and foreground layers (painted in daylight colours).
PAL = {
    "day": dict(sky=("#49a5ea", "#91ccf2", "#ecf7fc"), sun=("#ffcb3d", "#f39c2c", "#fff6d2"),
                cloud=("#ffffff", "#eaf3fb"), bands=("#58b78e", "#a6cd4e", "#f6cc55", "#ef8f55"),
                dec=("#2f8d68", "#7ea532", "#d9a43a", "#cf6a3a"), star="#fbe7b0", tint=None),
    "dawn": dict(sky=("#7f86d6", "#e3a6cc", "#ffdcb4"), sun=("#fff0c2", "#f6b07e", "#fff8e6"),
                 cloud=("#fff4ec", "#f8dcd6"), bands=("#8c8ccc", "#b7bf62", "#f6c071", "#ef9370"),
                 dec=("#6a6aac", "#8e9640", "#d39a4e", "#c96c4e"), star="#fff1d6", tint=("#f3a7b8", 0.12)),
    "sunset": dict(sky=("#6a4fa0", "#ef7a6c", "#ffc46a"), sun=("#fff0bc", "#ffb24e", "#fff8e2"),
                   cloud=("#ffe0c0", "#f8b8a0"), bands=("#9a4f86", "#d86a52", "#f7b04a", "#e8664e"),
                   dec=("#723868", "#ae4a38", "#cf862a", "#bb4433"), star="#fff1d6", tint=("#ff9a50", 0.16)),
    "night": dict(sky=("#13204e", "#22356e", "#3a5290"), sun=("#fbf1d2", "#d8caa0", "#fffaf0"),
                  cloud=("#56649a", "#47548a"), bands=("#2c4f6c", "#3c5a62", "#58668a", "#4e4a72"),
                  dec=("#1d3a54", "#2a454c", "#3f4a6c", "#3a3558"), star="#f8e4a8", tint=("#3c4f96", 0.1)),
}
WEATHER_SKY = {"cloudy": ("#c4ccd4", 0.45), "rain": ("#98a6b4", 0.6), "storm": ("#56607a", 0.72)}
WEATHER_CLOUD = {"cloudy": ("#f6f8fa", "#e2e8ee"), "rain": ("#d6d9de", "#c2c6cc"), "storm": ("#8e90a2", "#76788c")}

# the near set is painted in daylight colours, then tinted per time of day (and graded with the cast)
GRASS = "#98cf74"          # the stage ground: fresh, clear grass (the earlier episodes' level)
GRASS_DK = "#6fb84f"
GRASS_DEEP = "#3f8f3a"
HILL = "#78c262"           # a deeper fresh green
HILL2 = "#7cc75c"
SOIL = "#c48e62"
PATH = "#f4e2b4"
WOOD = "#c08c58"
WOOD_DK = "#7c5538"
TERRA = "#e0603f"
SAFFRON = "#ffbe3a"
HONEY = "#f6cf63"
ROSE = "#f06f8c"
PLUM = "#8a4f94"
TEAL = "#2fae9e"
CREAM = "#fff3d8"
SAGE = "#a6cf7c"
LEAF = ("#4fb34f", "#3fa36f", "#7cc24a", "#35997a")
FLOWERS = (SAFFRON, ROSE, CREAM, TERRA, PLUM, "#ff9a5a")
PLANTS = ("#3f8f3a", "#2f9585", "#6fae3e", "#b9c23f")
HEDGE = ("#d8d24a", "#86c94e", "#2fa596", "#4f9f3e")        # yellow-green, leaf, teal, moss
CALM = (430, 1490)          # x range of the stage centre, kept calmer behind the cast


def pal(time, weather):
    P = dict(PAL[time])
    if weather in WEATHER_SKY:
        tgt, k = WEATHER_SKY[weather]
        P["sky"] = tuple(mix(c_, tgt, k) for c_ in P["sky"])
        P["bands"] = tuple(mix(c_, mix(tgt, c_, 0.5), k * 0.5) for c_ in P["bands"])
        P["dec"] = tuple(mix(c_, mix(tgt, c_, 0.5), k * 0.5) for c_ in P["dec"])
        P["cloud"] = WEATHER_CLOUD[weather]
    P["far"] = P["bands"]          # (window views)
    return P


def _rng(*key):
    return random.Random(zlib.crc32(repr(key).encode()))


def calm(x):
    """1 in the calm stage centre, 0 at the decorated edges."""
    a, b = CALM
    if a <= x <= b:
        return 1.0
    d = (a - x) if x < a else (x - b)
    return max(0.0, 1.0 - d / 220.0)


def _pads():
    from settings import PAD_X, PAD_Y
    return PAD_X, PAD_Y


# ------------------------------------------------------------------ sky
def sky_layer(c, time, weather, horizon=660, sun=None):
    """A clean, warm colour field with a fine print speckle, and a big mottled sun (or moon) disc
    with a soft halo."""
    PAD_X, PAD_Y = _pads()
    P = pal(time, weather)
    full = skia.Rect.MakeLTRB(-PAD_X, -PAD_Y, W + PAD_X, H + PAD_Y)
    fullp = skia.Path()
    fullp.addRect(full)
    top, mid, bot = P["sky"]
    c.drawRect(full, fill(shader=lin(0, -PAD_Y, 0, horizon, [top, mid, bot], [0, 0.55, 1])))
    print_texture(c, fullp, 0.3, "riso", 1.0, 11)
    clear = weather == "clear"
    if time == "night":
        rnd = _rng("stars", weather)
        n = 70 if clear else 18
        for i in range(n):
            x, y = rnd.uniform(-PAD_X, W + PAD_X), rnd.uniform(-PAD_Y + 20, 470)
            if i % 4 == 0:
                folk_star(c, x, y, rnd.uniform(7, 12), P["star"], 0.85)
            else:
                c.drawCircle(x, y, rnd.uniform(1.6, 3.0), fill(P["star"], alpha=rnd.uniform(0.45, 0.85)))
        mx, my, mr = sun or (1500, 175, 76)
        glow(c, mx, my, mr * 3.0, "#e9e2c4", 0.2 if clear else 0.08, blend=None)
        tx.sun_disc(c, mx, my, mr, P["sun"][0], P["sun"][1], None, 21, 1.0 if clear else 0.5)
        q = skia.Path()
        q.addCircle(mx + mr * 0.42, my - mr * 0.18, mr * 0.88)          # crescent: a translucent paper shadow
        c.save()
        cp = skia.Path()
        cp.addCircle(mx, my, mr)
        c.clipPath(cp, doAntiAlias=True)
        c.drawPath(q, fill(mix(top, mid, 0.4), alpha=0.6))
        c.restore()
    else:
        sx, sy, sr = sun or {"dawn": (540, 520, 118), "day": (330, 190, 112), "sunset": (1380, 500, 150)}[time]
        if clear:
            glow(c, sx, sy, sr * 2.8, P["sun"][2], 0.42, blend=None)                  # soft halo
            halo = skia.Path()
            halo.addCircle(sx, sy, sr * 1.32)
            c.drawPath(halo, fill(P["sun"][2], alpha=0.22))
            tx.sun_disc(c, sx, sy, sr, P["sun"][0], P["sun"][1], P["sun"][2], 21)
        else:
            tx.sun_disc(c, sx, sy, sr * 0.9, mix(P["sun"][0], top, 0.55), shade(top, -0.1), None, 21, 0.4)


def clouds(time, weather, setting):
    """Flat paper clouds drifting in the sky: [(image, x, y, speed)]."""
    P = pal(time, weather)
    rnd = _rng("clouds", setting, time, weather)
    n = 4 if weather == "clear" else 8
    out = []
    for i in range(n):
        s = rnd.uniform(0.42, 0.72) if weather == "clear" else rnd.uniform(0.6, 1.05)
        img = folk_cloud(s, P["cloud"][0], P["cloud"][1], seed=rnd.randint(0, 999),
                         alpha=0.96 if time != "night" else 0.7)
        out.append((img, rnd.uniform(-200, 1900), rnd.uniform(30, 280 if weather == "clear" else 230), rnd.uniform(4, 10)))
    return out


# ------------------------------------------------------------------ far country (stacked torn bands)
def little_house(c, x, y, s, wall, roof, door="#6b4a34", seed=0):
    w, h = 46 * s, 34 * s
    body = poly([(x - w / 2, y), (x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y)])
    tex_fill(c, body, wall, tex=0.2, seed=seed)
    c.drawPath(poly([(x - w / 2 - 6 * s, y - h + 1), (x, y - h - 26 * s), (x + w / 2 + 6 * s, y - h + 1)]), fill(roof))
    c.drawPath(arch_path(x, y, 12 * s, 20 * s), fill(door))


def folk_village(c, crest, P, seed, x0=-200, x1=2120, density=1.0, alpha=1.0):
    """Domes, towers and arches along a far crest (the fair's town; a hint of the folk city)."""
    rnd = random.Random(seed)
    wall = [mix(P["far"][0], CREAM, 0.6), mix(P["far"][0], "#eab76a", 0.55), mix(P["far"][0], "#de8c70", 0.5)]
    x = x0
    while x < x1:
        w = rnd.uniform(60, 120)
        y = crest(x) + 12
        h = rnd.uniform(50, 120) * (0.55 if calm(x) > 0.5 else 1.0)
        col = rnd.choice(wall)
        body = poly([(x - w / 2, y), (x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y)])
        tex_fill(c, body, col, tex=0.22, seed=int(x), alpha=alpha)
        k = rnd.random()
        dk = shade(col, -0.35)
        if k < 0.35:
            dome(c, x, y - h, w * 0.42, mix(P["dec"][0], TEAL, 0.3), rib=shade(col, 0.2), alpha=alpha, seed=int(x))
        elif k < 0.7:
            c.drawPath(poly([(x - w / 2 - 4, y - h), (x, y - h - w * 0.8), (x + w / 2 + 4, y - h)]),
                       fill(mix(dk, TERRA, 0.4), alpha=alpha))
        nwin = max(1, int(w / 34))
        for j in range(nwin):
            ax = x - w / 2 + (j + 0.5) * w / nwin
            c.drawPath(arch_path(ax, y - h * 0.25, 13, h * 0.42, pointed=rnd.random() < 0.4), fill(dk, alpha=0.8 * alpha))
        x += w * rnd.uniform(0.9, 1.6) / density


def dress(c, fn, x0, x1, n, P, k, seed, size=1.0, kinds=("tri", "fir", "lolli"), calm_k=0.6):
    """Folk set dressing along a band crest: striped triangle trees, stacked-triangle firs and round
    lollipop trees with a radial motif. Fewer, smaller and closer to the band colour in the calm
    centre."""
    rnd = random.Random(seed)
    band_col, dec = P["bands"][k], P["dec"][k]
    light = mix(P["bands"][2], CREAM, 0.35)             # honey-cream stripes and motifs (folk print)
    alt = (dec, mix(dec, P["dec"][1], 0.6), mix(dec, P["bands"][0], 0.35))
    for i in range(n):
        x = rnd.uniform(x0, x1)
        cm = calm(x)
        if rnd.random() < calm_k * cm:
            continue
        col = mix(rnd.choice(alt), band_col, 0.35 * cm)
        h = rnd.uniform(0.75, 1.2) * size * (1 - 0.3 * cm)
        y = fn(x) + rnd.uniform(6, 16)
        kind = rnd.choice(kinds)
        if kind == "tri":
            striped_cone(c, x, y, 76 * h, 38 * h, col, light, seed=i, n=4, vertical=i % 3 == 0)
        elif kind == "fir":
            tri_tree(c, x, y, 80 * h, col, stripe=light, trunk=col, tiers=3, seed=i)
        else:
            lollipop_tree(c, x, y, 20 * h, col, trunk=shade(col, -0.25), spokes=light if i % 2 else None,
                          dots=None if i % 2 else light, seed=i, tex=0.2, edge=0.1, trunk_h=20 * h)


def far_country(c, time, weather, seed, top=520, style="valley"):
    """The far land as stacked flat bands with torn edges, each in its own tone with a sprayed,
    mottled darker top and a spike-grass row; folk trees, little houses and field furrows on them.
    Returns the crest functions."""
    PAD_X, PAD_Y = _pads()
    P = pal(time, weather)
    X0, X1, BOT = -PAD_X - 20, W + PAD_X + 20, H + PAD_Y
    rnd = random.Random(seed)
    crests = []

    def lay(k, y, amp, sd, spikes=14, spray=0.34):
        f = wave_fn(y, amp, sd)
        col = P["bands"][k]
        band(c, X0, X1, f, col, BOT, sd, tex=0.22, top_spray=spray * 0.75, spray_col=shade(col, -0.25), spray_h=56,
             edge_col=mix(col, CREAM, 0.7), spray_kind="sponge")
        if spikes:
            spike_grass(c, X0, X1, lambda x: f(x) + 5, spikes, mix(P["dec"][k], col, 0.2), 0.8, seed=sd + 3, w=4.5)
        return f

    # band 0: the far hills, with striped triangle trees and stacked firs
    f0 = wave_fn(top, 34, seed)
    if style == "village":
        folk_village(c, f0, P, seed + 9)
    f0 = lay(0, top, 34, seed, spikes=0, spray=0.3)
    dress(c, f0, X0, X1, 46, P, 0, seed + 20, 1.0, ("tri", "fir", "tri"), 0.55)
    crests.append(f0)
    # band 1: olive, round lollipop trees with radial motifs and little houses
    f1 = lay(1, top + 66, 24, seed + 1)
    dress(c, f1, X0, X1, 22, P, 1, seed + 21, 0.9, ("lolli", "lolli", "tri"), 0.7)
    if style in ("valley", "village"):
        for i in range(4):
            x = rnd.choice([rnd.uniform(-100, CALM[0] - 40), rnd.uniform(CALM[1] + 40, 2020)])
            little_house(c, x, f1(x) + 26, 0.85, mix(CREAM, P["bands"][1], 0.25), mix(TERRA, P["bands"][1], 0.25), seed=i)
    crests.append(f1)
    # band 2: a honey field with furrow rows, and terracotta fields at the edges
    f2 = lay(2, top + 128, 18, seed + 2, spikes=16)
    for row in range(3):
        yy = lambda x, row=row: f2(x) + 22 + row * 18
        spike_grass(c, X0, X1, yy, 9, mix(P["dec"][2], P["bands"][2], 0.45), 0.7, seed=seed + 40 + row, w=3.5,
                    alpha=0.7)
    for side, (a, b) in ((-1, (X0, CALM[0] - 160)), (1, (CALM[1] + 160, X1))):
        base = top + 186
        fy = lambda x, a=a, b=b, base=base: base - 46 * math.sin(math.pi * min(1, max(0, (x - a) / (b - a))))
        path, pts = torn_band(a, b, fy, BOT, seed + 8 + side, 2.0)       # a low terracotta field mound
        fcol = mix(P["bands"][3], P["bands"][2], 0.2)
        tex_fill(c, path, fcol, tex=0.3, seed=seed + 8)
        spray_band(c, path, a, b, min(y for _, y in pts) - 4, min(y for _, y in pts) + 50, shade(fcol, -0.3),
                   0.3, seed + 9, "sponge")
        paper_edge(c, pts, mix(fcol, CREAM, 0.6), 0.45)
        c.save()
        c.clipPath(path, doAntiAlias=True)
        for k in range(8):
            yy = top + 150 + k * 16
            c.drawLine(a, yy, b, yy + 6, stroke(P["dec"][3], 3, 0.45))
        c.restore()
    crests.append(f2)
    return crests


# ------------------------------------------------------------------ near-set pieces
def ground(c, y, col=GRASS, seed=0, rough=2.0, spikes=True, x0=None, x1=None, bottom=None, flat=False, pattern=True):
    """The near ground band: torn top with a darker sprayed, mottled edge, a spike-grass row, a
    printed fill and a quiet folk meadow pattern that is richer toward the sides."""
    PAD_X, PAD_Y = _pads()
    X0 = -PAD_X - 20 if x0 is None else x0
    X1 = W + PAD_X + 20 if x1 is None else x1
    BOT = H + PAD_Y if bottom is None else bottom
    yf = (lambda x: y) if flat else wave_fn(y, 10, seed, ((700, 0.7), (300, 0.3)))
    path, pts = torn_band(X0, X1, yf, BOT, seed, rough)
    tex_fill(c, path, col, tex=0.22, seed=seed)
    top = min(p_[1] for p_ in pts)
    spray_band(c, path, X0, X1, top - 4, top + 70, shade(col, -0.25), 0.3, seed + 4, "sponge")
    spray_band(c, path, X0, X1, BOT, BOT - 300, shade(col, -0.2), 0.18, seed + 1, "sponge")
    paper_edge(c, pts, mix(col, CREAM, 0.6), 0.5)
    if spikes:
        spike_grass(c, X0, X1, lambda x: yf(x) + 5, 22, shade(col, -0.2), 0.8, seed=seed + 2, w=5)
    if pattern:
        rnd = random.Random(seed + 9)
        for k in range(4):          # short furrows of spikes, sparse in the middle
            yy = y + 70 + k * 72 + rnd.uniform(-10, 10)
            xx = X0 + rnd.uniform(0, 200)
            while xx < X1:
                w_ = rnd.uniform(80, 170)
                if rnd.random() > 0.75 * calm(xx + w_ / 2):
                    spike_grass(c, xx, xx + w_, yy + rnd.uniform(-8, 8), 14 + k * 3, shade(col, -0.14), 0.8,
                                seed=int(xx), w=4 + k * 0.6, alpha=0.75)
                xx += w_ + rnd.uniform(110, 260)
        for i in range(60):         # little dot flowers
            x_, y_ = rnd.uniform(X0, X1), rnd.uniform(y + 40, BOT - 40)
            if rnd.random() < 0.6 * calm(x_):
                continue
            r_ = 3 + 4 * (y_ - y) / max(1, BOT - y)
            c.drawCircle(x_, y_, r_, fill(rnd.choice((CREAM, HONEY, mix(col, CREAM, 0.5))), alpha=0.8))
    return yf


def flower_beds(c, x0, x1, y0, y1, n, seed=0, s=1.0, calm_centre=True):
    """Folk flowers on stems: rich at the edges, sparse in the calm centre."""
    rnd = random.Random(seed)
    kinds = ("circle", "star", "tulip", "dot")
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if calm_centre and rnd.random() < 0.8 * calm(x) and y < 1040:
            continue
        k = s * (0.6 + 0.6 * (y - y0) / max(1, y1 - y0))
        col = rnd.choice(FLOWERS)
        stem_flower(c, x, y, 50 * k, col, rnd.choice(kinds), stem=GRASS_DEEP, lean=rnd.uniform(-0.2, 0.2), r=10 * k,
                    accent=rnd.choice((CREAM, SAFFRON, PLUM)))


def fg_hedge(c, seed, s=1.0, dark=False):
    """The foreground: a low hedge band of folk plants along the bottom of the frame. Taller and richer
    toward the sides, low in the middle. It never cuts across a corner."""
    PAD_X, PAD_Y = _pads()
    X0, X1, BOT = -PAD_X - 20, W + PAD_X + 20, H + PAD_Y
    cols = HEDGE if not dark else ("#a9a84e", "#6f9a48", "#2f7f70", "#4a7038")
    base = cols[3]
    fy = lambda x: 1050 + 12 * math.sin(x / 170 + seed) - 16 * (1 - calm(x))
    path, pts = torn_band(X0, X1, fy, BOT, seed + 1, 2.0)
    tex_fill(c, path, base, tex=0.3, seed=seed + 2)
    spray_band(c, path, X0, X1, BOT, 1040, shade(base, -0.3), 0.4, seed + 3, "sponge")
    paper_edge(c, pts, mix(base, CREAM, 0.5), 0.45)
    spike_grass(c, X0, X1, lambda x: fy(x) + 6, 34, shade(base, 0.12), 0.9, seed=seed + 4, w=6)
    rnd = random.Random(seed)
    x = X0
    while x < X1:
        cm = calm(x)
        y = fy(x) + rnd.uniform(8, 26)
        h = (60 + 130 * (1 - cm)) * rnd.uniform(0.7, 1.15) * s
        col = rnd.choice(cols[:3])
        k = rnd.random()
        if cm > 0.6 and k < 0.55:
            stem_flower(c, x, y, h * 0.7, rnd.choice((SAFFRON, CREAM, ROSE, "#ea8c5a")), rnd.choice(("circle", "star", "dot")),
                        stem=cols[1], r=rnd.uniform(8, 12) * s, accent=rnd.choice((PLUM, SAFFRON, CREAM)))
        elif k < 0.22:
            fern(c, x, y, h, col, lean=rnd.uniform(-0.3, 0.3), seed=int(x))
        elif k < 0.38:
            dot_stem(c, x, y, h * 0.9, col, rnd.choice((SAFFRON, CREAM, "#e9d36c")), lean=rnd.uniform(-0.25, 0.25))
        elif k < 0.5:
            tri_tree(c, x, y, h * 0.75, col, stripe=mix(col, CREAM, 0.5), trunk=col, tiers=3, seed=int(x))
        elif k < 0.6:
            curl_stem(c, x, y, h * 0.85, col, 4.5 * s, flip=rnd.choice((-1, 1)))
        else:
            fc = rnd.choice(("#e9c84e", CREAM, "#f0a45a", "#e98aa0", "#d5c25c", ROSE))
            stem_flower(c, x, y, h * 0.8, fc, rnd.choice(("circle", "star", "circle", "tulip")), stem=cols[1],
                        lean=rnd.uniform(-0.2, 0.2), r=rnd.uniform(14, 22) * s, accent=rnd.choice((cols[2], PLUM, "#e9c84e")))
        x += rnd.uniform(22, 44) * (1 + 1.4 * cm)


def tint_layer(c, time, weather):
    """Tint a daylight-coloured layer toward the time of day (kSrcATop keeps its alpha)."""
    t = pal(time, weather).get("tint")
    if t:
        p = skia.Paint()
        p.setColor(hexc(t[0], t[1]))
        p.setBlendMode(skia.BlendMode.kSrcATop)
        c.drawPaint(p)


def round_tree(c, x, y, s=1.0, seed=0, fruit=None, greens=LEAF):
    """Storybook stand-in for settings.tree_round: a flat printed disc canopy with a lighter translucent
    disc over it (cut paper), a leaf-fan pattern, folk dots or fruit, on a slim trunk."""
    rnd = random.Random(seed)
    g = greens[seed % len(greens)]
    r = 112 * s
    th = 150 * s
    trunk = poly([(x - 14 * s, y), (x - 8 * s, y - th), (x + 8 * s, y - th), (x + 14 * s, y)])
    tex_fill(c, trunk, WOOD_DK, tex=0.25, seed=seed)
    for k in range(2):
        bx = x + (k * 2 - 1) * 4 * s
        c.drawLine(bx, y - th + 10 * s, bx + (k * 2 - 1) * 40 * s, y - th - 40 * s, stroke(WOOD_DK, 7 * s))
    cx, cy = x, y - th - r * 0.7
    a = skia.Path()
    a.addCircle(cx, cy, r)
    tex_fill(c, a, g, tex=0.26, seed=seed, edge=0.2, edge_w=r * 0.45)
    b = skia.Path()
    b.addCircle(cx - r * 0.3, cy - r * 0.28, r * 0.62)
    c.save()
    c.clipPath(a, doAntiAlias=True)
    c.drawPath(b, fill(mix(g, "#c8dc7a", 0.45), alpha=0.55))
    c.restore()
    light = mix(g, "#e9eaa8", 0.55)
    # a folk tree-of-life motif inside the canopy: a stem with paired leaves
    c.drawLine(cx, cy + r * 0.75, cx, cy - r * 0.55, stroke(light, 4 * s, 0.6))
    for k in range(3):
        yy = cy + r * (0.42 - 0.36 * k)
        L = r * (0.42 - 0.08 * k)
        for sd in (-1, 1):
            c.drawPath(leaf_path(cx, yy, L, L * 0.26, sd * 52), fill(light, alpha=0.55))
    if fruit:
        for k in range(9):
            ang = rnd.uniform(0, 2 * math.pi)
            d = rnd.uniform(0.25, 0.82) * r
            fx, fy = cx + math.cos(ang) * d, cy + math.sin(ang) * d
            c.drawCircle(fx, fy, 9.5 * s, fill(fruit))
            c.drawCircle(fx - 3 * s, fy - 3 * s, 2.8 * s, fill(CREAM, alpha=0.7))
    else:
        for k in range(8):
            ang = rnd.uniform(0, 2 * math.pi)
            d = rnd.uniform(0.3, 0.85) * r
            c.drawCircle(cx + math.cos(ang) * d, cy + math.sin(ang) * d, 4.5 * s, fill(CREAM, alpha=0.75))


def hill_band(c, y, col, amp=40, seed=0, trees=0, tree_greens=LEAF, x0=None, x1=None, edge=True):
    """A near hill band (torn, printed, a darker mottled top and a spike row) with folk trees at the
    sides."""
    PAD_X, PAD_Y = _pads()
    X0 = -PAD_X - 20 if x0 is None else x0
    X1 = W + PAD_X + 20 if x1 is None else x1
    f = wave_fn(y, amp, seed)
    band(c, X0, X1, f, col, H + PAD_Y, seed, tex=0.22, top_spray=0.28, spray_col=shade(col, -0.25), spray_h=70,
         edge_col=mix(col, CREAM, 0.6), edge=edge, spray_kind="sponge")
    spike_grass(c, X0, X1, lambda x: f(x) + 5, 18, shade(col, -0.22), 0.8, seed=seed + 3, w=5)
    rnd = random.Random(seed + 5)
    light = mix(col, CREAM, 0.55)
    for i in range(trees):
        x = rnd.uniform(X0 + 60, X1 - 60)
        if rnd.random() < 0.75 * calm(x):
            continue
        g = mix(rnd.choice(tree_greens), col, 0.15)
        k = rnd.random()
        if k < 0.35:
            striped_cone(c, x, f(x) + 14, rnd.uniform(90, 140), rnd.uniform(40, 56), shade(g, -0.12), light, seed=i, n=5)
        elif k < 0.6:
            tri_tree(c, x, f(x) + 14, rnd.uniform(90, 130), shade(g, -0.18), stripe=None, trunk=WOOD_DK, tiers=3, seed=i)
        else:
            r = rnd.uniform(26, 38)
            lollipop_tree(c, x, f(x) + 14, r, g, trunk=WOOD_DK, spokes=light if i % 2 else None,
                          dots=None if i % 2 else light, seed=i, kind="riso", tex=0.6)
    return f


def barn(c, x, y, s=1.0):
    w, h = 300 * s, 210 * s
    body = poly([(x - w / 2, y), (x - w / 2, y - h), (x, y - h - 110 * s), (x + w / 2, y - h), (x + w / 2, y)])
    tex_fill(c, body, TERRA, tex=0.3, seed=3, edge=0.25, edge_w=60 * s)
    for k in range(1, 7):              # board lines
        xx = x - w / 2 + k * w / 7
        c.drawLine(xx, y - h + 8 * s, xx, y - 4, stroke(shade(TERRA, -0.18), 2.5 * s, 0.6))
    roof = poly([(x - w / 2 - 22 * s, y - h + 6 * s), (x, y - h - 124 * s), (x + w / 2 + 22 * s, y - h + 6 * s),
                 (x + w / 2 + 6 * s, y - h + 16 * s), (x, y - h - 100 * s), (x - w / 2 - 6 * s, y - h + 16 * s)])
    tex_fill(c, roof, "#5e3a44", tex=0.25, seed=4)
    c.save()
    c.clipPath(body, doAntiAlias=True)
    tri_border(c, x - w / 2 - 10, x + w / 2 + 10, y - h + 4 * s, 16 * s, SAFFRON, 0.9)
    c.restore()
    dw, dh = 120 * s, 140 * s
    door = poly([(x - dw / 2, y), (x - dw / 2, y - dh), (x + dw / 2, y - dh), (x + dw / 2, y)])
    tex_fill(c, door, "#8f3b2e", tex=0.3, seed=5)
    c.drawRect(skia.Rect.MakeLTRB(x - dw / 2, y - dh, x + dw / 2, y), stroke(CREAM, 6 * s))
    c.drawLine(x - dw / 2, y - dh, x + dw / 2, y, stroke(CREAM, 5 * s))
    c.drawLine(x + dw / 2, y - dh, x - dw / 2, y, stroke(CREAM, 5 * s))
    circle_flower(c, x, y - h - 40 * s, 22 * s, CREAM, ring=SAFFRON, spokes=8, spoke_col="#8f3b2e")
    # folk trim: a scalloped band under the eaves and arched windows beside the door
    c.save()
    c.clipPath(body, doAntiAlias=True)
    c.drawRect(skia.Rect.MakeLTRB(x - w / 2, y - h + 20 * s, x + w / 2, y - h + 34 * s), fill(CREAM, alpha=0.9))
    scallops(c, x - w / 2, x + w / 2, y - h + 34 * s, 7 * s, CREAM, True, 0.9)
    c.restore()
    for sd in (-1, 1):
        wx_ = x + sd * w * 0.34
        c.drawPath(arch_path(wx_, y - 70 * s, 34 * s, 62 * s), fill(CREAM))
        c.drawPath(arch_path(wx_, y - 74 * s, 24 * s, 52 * s), fill("#5e3a44"))
        c.drawLine(wx_, y - 126 * s, wx_, y - 74 * s, stroke(CREAM, 3 * s))


def fence(c, x0, x1, y, s=1.0, col="#e0c08e"):
    step = 110 * s
    for yy in (y - 62 * s, y - 32 * s):
        r = poly([(x0 - 12, yy - 6 * s), (x1 + 12, yy - 6 * s), (x1 + 12, yy + 6 * s), (x0 - 12, yy + 6 * s)])
        tex_fill(c, r, shade(col, -0.08), tex=0.25, seed=int(yy))
    x = x0
    while x <= x1:
        p = poly([(x - 9 * s, y + 4 * s), (x - 9 * s, y - 80 * s), (x, y - 94 * s), (x + 9 * s, y - 80 * s), (x + 9 * s, y + 4 * s)])
        tex_fill(c, p, col, tex=0.25, seed=int(x))
        c.drawCircle(x, y - 70 * s, 2.5 * s, fill(WOOD_DK))
        x += step


def bush(c, x, y, s=1.0, col="#5c9a55", seed=0, berries=None):
    rnd = random.Random(seed)
    p = skia.Path()
    p.addArc(skia.Rect.MakeLTRB(x - 80 * s, y - 70 * s, x + 80 * s, y + 70 * s), 180, 180)
    p.close()
    tex_fill(c, p, col, tex=0.26, seed=seed, edge=0.2, edge_w=36 * s)
    for k in range(5):
        c.drawPath(leaf_path(x + (k - 2) * 26 * s, y, 44 * s, 6 * s, (k - 2) * 22), fill(mix(col, "#e2e6a0", 0.45), alpha=0.5))
    if berries:
        for _ in range(9):
            a = rnd.uniform(math.pi * 1.1, math.pi * 1.9)
            d = rnd.uniform(0.3, 0.85) * 70 * s
            c.drawCircle(x + math.cos(a) * d * 1.1, y + math.sin(a) * d, 5.5 * s, fill(berries))


def reeds(c, x, y, s=1.0, seed=0):
    rnd = random.Random(seed)
    spike_grass(c, x - 40 * s, x + 50 * s, y, 120 * s, "#6f8f3f", 1.2, seed=seed, w=7 * s, lean=0.2)
    for j in range(4):
        rx = x - 20 * s + j * 18 * s + rnd.uniform(-5, 5)
        top = y - rnd.uniform(110, 150) * s
        c.drawLine(rx, y, rx + 4 * s, top, stroke("#6f8f3f", 3 * s))
        c.drawPath(oval_path(rx + 4 * s, top + 16 * s, 6 * s, 18 * s), fill(WOOD_DK))


def water_band(c, x0, x1, y0, y1, seed=0, col="#4cbcd6", deep="#2f97b8"):
    p = poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    c.drawPath(p, fill(shader=lin(0, y0, 0, y1, [col, deep])))
    print_texture(c, p, 0.26, "sponge", 1.0, seed)
    rnd = random.Random(seed)
    for row in range(5):
        yy = y0 + 14 + row * (y1 - y0 - 20) / 5
        x = x0 + rnd.uniform(0, 80)
        while x < x1:
            w = rnd.uniform(26, 44)
            if rnd.random() < 0.7:
                q = skia.Path()
                q.addArc(skia.Rect.MakeLTRB(x, yy - w * 0.25, x + w, yy + w * 0.25), 200, 140)
                c.drawPath(q, stroke(mix(col, CREAM, 0.5), 3, 0.7))
            x += w * rnd.uniform(1.4, 2.6)


def path_band(c, pts_left, pts_right, col=PATH, seed=0):
    p = skia.Path()
    p.moveTo(*pts_left[0])
    for pt in pts_left[1:]:
        p.lineTo(*pt)
    for pt in reversed(pts_right):
        p.lineTo(*pt)
    p.close()
    tex_fill(c, p, col, tex=0.26, seed=seed, edge=0.2, edge_w=40)
    rnd = random.Random(seed)
    b = p.getBounds()
    c.save()
    c.clipPath(p, doAntiAlias=True)
    for _ in range(26):
        x, y = rnd.uniform(b.left(), b.right()), rnd.uniform(b.top(), b.bottom())
        c.drawOval(ellipse(x, y, rnd.uniform(5, 11), rnd.uniform(3, 6)), fill(shade(col, -0.15), alpha=0.6))
    c.restore()
    return p


def mushroom(c, x, y, s=1.0, cap=TERRA):
    c.drawPath(rrect_path(x - 6 * s, y - 22 * s, 12 * s, 22 * s, 4 * s), fill(CREAM))
    p = skia.Path()
    p.addArc(skia.Rect.MakeLTRB(x - 22 * s, y - 38 * s, x + 22 * s, y - 6 * s), 180, 180)
    p.close()
    tex_fill(c, p, cap, tex=0.25, seed=int(x))
    for (dx, dy) in ((-9, -28), (6, -32), (12, -24)):
        c.drawCircle(x + dx * s, y + dy * s, 2.8 * s, fill(CREAM))


# ------------------------------------------------------------------ the Virtue Tree and the Spirit Vine
def virtue_tree(c, x, y, s=1.0):
    """The hub tree in print style. Same anchors as settings.virtue_tree: trunk foot at (x, y),
    FRUIT_SLOTS, the Golden Blossom 690 above the foot. The canopy covers fxlib.TREE20."""
    from settings import FRUIT_SLOTS
    tr = skia.Path()
    tr.moveTo(x - 150 * s, y + 10)
    tr.cubicTo(x - 80 * s, y - 20 * s, x - 70 * s, y - 120 * s, x - 60 * s, y - 230 * s)
    tr.cubicTo(x - 70 * s, y - 300 * s, x - 150 * s, y - 330 * s, x - 210 * s, y - 360 * s)
    tr.lineTo(x - 180 * s, y - 380 * s)
    tr.cubicTo(x - 110 * s, y - 360 * s, x - 40 * s, y - 330 * s, x - 10 * s, y - 380 * s)
    tr.lineTo(x + 20 * s, y - 380 * s)
    tr.cubicTo(x + 50 * s, y - 330 * s, x + 120 * s, y - 360 * s, x + 200 * s, y - 380 * s)
    tr.lineTo(x + 220 * s, y - 360 * s)
    tr.cubicTo(x + 150 * s, y - 330 * s, x + 74 * s, y - 300 * s, x + 64 * s, y - 230 * s)
    tr.cubicTo(x + 72 * s, y - 120 * s, x + 84 * s, y - 20 * s, x + 160 * s, y + 10)
    tr.close()
    soft_shadow(c, x, y + 4, 360 * s, 30 * s, 0.2)
    tex_fill(c, tr, "#94643f", tex=0.32, seed=31, edge=0.3, edge_col="#5a3622", edge_w=70 * s)
    c.save()
    c.clipPath(tr, doAntiAlias=True)
    for k in range(9):                 # folk bark: rhythmic chevrons up the trunk
        yy = y - 30 * s - k * 30 * s
        c.drawPath(smooth_open([(x - 50 * s, yy + 10 * s), (x, yy - 6 * s), (x + 50 * s, yy + 10 * s)]),
                   stroke("#6a4429", 3 * s, 0.5))
    c.restore()
    # canopy: big overlapping printed leaf masses; lighter translucent discs on top give the third tones
    cy = y - 470 * s
    rnd = random.Random(11)
    masses = [(-250, 30, 150), (250, 30, 150), (-120, -60, 175), (130, -60, 175), (0, -150, 165), (0, 40, 190),
              (-330, -40, 110), (330, -40, 110), (-200, -160, 120), (200, -160, 120)]
    greens = ("#4fb35c", "#6cbf4f", "#3fa06c", "#7ac455", "#4caa64")
    whole = skia.Path()
    for (dx, dy, r) in masses:
        whole.addCircle(x + dx * s, cy + dy * s, r * s)
    whole = skia.Op(whole, skia.Path(), skia.PathOp.kUnion_PathOp) or whole
    tex_fill(c, whole, "#4fae5c", tex=0.2, seed=40)
    c.save()
    c.clipPath(whole, doAntiAlias=True)
    for i, (dx, dy, r) in enumerate(masses):
        p = skia.Path()
        p.addCircle(x + dx * s - r * 0.12 * s, cy + dy * s - r * 0.15 * s, r * 0.86 * s)
        c.drawPath(p, fill(mix(greens[i % len(greens)], "#d8ee8a", 0.3), alpha=0.42))
    c.restore()
    spray(c, whole, "#2f7a4c", 80 * s, 0.22, 41)
    # folk motifs on the canopy: leaf fans, spirals (low contrast, behind the fruit)
    c.save()
    c.clipPath(whole, doAntiAlias=True)
    for i in range(16):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0.25, 0.95) ** 0.7
        lx, ly = x + math.cos(a) * 360 * s * d, cy + math.sin(a) * 200 * s * d
        for k in range(3):
            c.drawPath(leaf_path(lx, ly, 34 * s, 8 * s, -40 + 40 * k), fill("#a9d07e", alpha=0.42))
    for i in range(7):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0.3, 0.9)
        spiral(c, x + math.cos(a) * 330 * s * d, cy + math.sin(a) * 180 * s * d, 16 * s, "#b9db8a", 2.6 * s, 1.6, 0.5)
    c.restore()
    return [(x + fx * s, y + fy * s) for fx, fy in FRUIT_SLOTS], (x, y - 690 * s)


def vine_arbor(c, x, y, s=1.0):
    """The Spirit Vine on its arbor, print style; same returns as settings.vine_arbor."""
    beam = y - 500 * s
    lx, rx = x - 520 * s, x + 520 * s
    soft_shadow(c, x, y + 6, 640 * s, 26 * s, 0.2)
    for px in (lx, rx):
        post = rrect_path(px - 22 * s, beam - 10 * s, 44 * s, y - beam + 14 * s, 8 * s)
        tex_fill(c, post, WOOD, tex=0.3, seed=int(px), edge=0.25, edge_w=20 * s)
        for k in range(8):
            yy = beam + 30 * s + k * (y - beam - 40 * s) / 8
            c.drawLine(px - 18 * s, yy, px + 18 * s, yy + 10 * s, stroke(WOOD_DK, 3 * s, 0.6))
        c.drawPath(rrect_path(px - 34 * s, y - 16 * s, 68 * s, 22 * s, 6 * s), fill(WOOD_DK))
    for k in range(7):
        rxk = lx - 60 * s + k * (rx - lx + 120 * s) / 6
        tex_fill(c, rrect_path(rxk - 10 * s, beam - 52 * s, 20 * s, 60 * s, 5 * s), shade(WOOD, -0.08), tex=0.3, seed=k)
    bm = rrect_path(lx - 90 * s, beam - 24 * s, rx - lx + 180 * s, 36 * s, 10 * s)
    tex_fill(c, bm, WOOD, tex=0.3, seed=7, edge=0.25, edge_w=18 * s)
    c.save()
    c.clipPath(bm, doAntiAlias=True)
    diamonds(c, lx - 80 * s, rx + 90 * s, beam - 16 * s, 20 * s, SAFFRON, 0.8)
    c.restore()
    trunk = [(lx + 40 * s, y + 4), (lx + 10 * s, y - 120 * s), (lx + 46 * s, y - 250 * s), (lx + 6 * s, y - 380 * s),
             (lx + 40 * s, beam + 6 * s)]
    along = [(lx + 40 * s, beam + 6 * s), (x - 260 * s, beam + 30 * s), (x, beam + 10 * s), (x + 260 * s, beam + 34 * s),
             (rx - 10 * s, beam + 8 * s), (rx + 60 * s, beam + 40 * s)]
    c.drawPath(smooth_open(trunk), stroke("#5a3a26", 26 * s))
    c.drawPath(smooth_open(along), stroke("#5a3a26", 13 * s))
    rnd = random.Random(21)
    for i in range(64):
        if i < 50:
            u = rnd.uniform(0, 1)
            cx_ = lx - 60 * s + u * (rx - lx + 140 * s)
            cy_ = beam + rnd.uniform(-40, 50) * s
        else:
            cx_ = lx + rnd.uniform(-30, 70) * s
            cy_ = rnd.uniform(beam, y - 140 * s)
        L = rnd.uniform(40, 66) * s
        g = LEAF[i % len(LEAF)]
        tex_fill(c, leaf_path(cx_, cy_ + L * 0.4, L, L * 0.32, rnd.uniform(-70, 70)), g, tex=0.22, seed=i, alpha=0.95)
    for k in range(12):
        tx_ = lx + k * (rx - lx) / 11
        spiral(c, tx_ + 8 * s, beam + 74 * s, 12 * s, "#6f9a45", 2.6 * s, 1.5, 0.85, flip=1 if k % 2 else -1)
        c.drawLine(tx_, beam + 30 * s, tx_ + 8 * s, beam + 62 * s, stroke("#6f9a45", 2.6 * s, 0.85))
    slots = []
    for i in range(9):
        fx = x - 440 * s + i * 110 * s
        fy = beam + (78 if i % 2 == 0 else 120) * s + 14 * math.sin(i * 1.3) * s
        c.drawLine(fx, beam + 20 * s, fx, fy - 28 * s, stroke("#5a3a26", 4 * s))
        slots.append((fx, fy))
    return slots, along, beam


# ------------------------------------------------------------------ fair pieces
STALL_COLS = [(TERRA, CREAM), (TEAL, CREAM), (SAFFRON, CREAM), (PLUM, CREAM), (ROSE, CREAM)]


def stall(c, x, y, cols, seed=0):
    a, b = cols
    body = poly([(x - 150, y - 150), (x + 150, y - 150), (x + 150, y), (x - 150, y)])
    tex_fill(c, body, "#f1dfbd", tex=0.22, seed=seed)
    c.save()
    c.clipPath(body)
    diamonds(c, x - 150, x + 150, y - 140, 22, mix(a, CREAM, 0.45), 0.8)
    c.restore()
    counter = poly([(x - 160, y - 70), (x + 160, y - 70), (x + 160, y - 40), (x - 160, y - 40)])
    tex_fill(c, counter, WOOD, tex=0.26, seed=seed + 1)
    for k in range(6):
        col = a if k % 2 == 0 else b
        x0 = x - 170 + k * 56.7
        p = poly([(x0, y - 230), (x0 + 56.7, y - 230), (x0 + 56.7, y - 170), (x0, y - 170)])
        tex_fill(c, p, col, tex=0.24, seed=seed + k)
    scallops(c, x - 170, x + 170, y - 170, 28.35, a, True, 1.0, ring=b)
    c.drawLine(x - 150, y - 170, x - 150, y, stroke(WOOD_DK, 8))
    c.drawLine(x + 150, y - 170, x + 150, y, stroke(WOOD_DK, 8))
    rnd = random.Random(x)
    for k in range(6):
        cx_ = x - 110 + k * 44
        col = rnd.choice((TERRA, SAFFRON, "#e98b5a", PLUM, "#7fae52"))
        c.drawCircle(cx_, y - 84, 14, fill(col))
        c.drawCircle(cx_ - 4, y - 88, 4, fill(CREAM, alpha=0.6))


def bunting(c, x0, y0, x1, y1, seed=0):
    p = skia.Path()
    p.moveTo(x0, y0)
    p.quadTo((x0 + x1) / 2, y1 + 60, x1, y0)
    c.drawPath(p, stroke(WOOD_DK, 3))
    n = 28
    cols = (TERRA, SAFFRON, TEAL, ROSE, "#7fae52", PLUM)
    for i in range(n):
        t = (i + 0.5) / n
        x = x0 + (x1 - x0) * t
        yy = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y1 + 60) + t ** 2 * y0
        tri = poly([(x - 22, yy), (x + 22, yy), (x, yy + 44)])
        tex_fill(c, tri, cols[(i + seed) % len(cols)], tex=0.22, seed=i)
        c.drawCircle(x, yy + 14, 4, fill(CREAM, alpha=0.8))


def bell_tower(c, x, y, s=1.0):
    """The hilltop bell tower; clock face centre at (x, y - 340 s), r 62 s (settings: sc.clock)."""
    w = 170 * s
    body = poly([(x - w / 2, y), (x - w / 2 + 14, y - 420 * s), (x + w / 2 - 14, y - 420 * s), (x + w / 2, y)])
    tex_fill(c, body, "#ead6aa", tex=0.3, seed=91, edge=0.25, edge_w=50 * s)
    c.save()
    c.clipPath(body, doAntiAlias=True)
    for yy in (y - 200 * s, y - 420 * s + 6 * s):
        c.drawRect(skia.Rect.MakeLTRB(x - w, yy, x + w, yy + 26 * s), fill(TEAL))
        key_border(c, x - w, x + w, yy + 3 * s, 20 * s, CREAM, 0.9)
    tri_border(c, x - w, x + w, y - 172 * s, 18 * s, TERRA, 0.85)
    c.restore()
    c.save()
    c.clipPath(body, doAntiAlias=True)
    scallops(c, x - w, x + w, y - 420 * s + 32 * s, 9 * s, SAFFRON, True, 0.9)
    c.restore()
    roof = poly([(x - w / 2 - 20, y - 420 * s), (x, y - 560 * s), (x + w / 2 + 20, y - 420 * s)])
    tex_fill(c, roof, PLUM, tex=0.26, seed=92)
    c.save()
    c.clipPath(roof, doAntiAlias=True)
    for k in range(5):
        yy = y - 540 * s + k * 26 * s
        c.drawLine(x - w, yy, x + w, yy, stroke(mix(PLUM, CREAM, 0.35), 3 * s, 0.7))
    c.restore()
    c.drawPath(arch_path(x, y - 420 * s + 2 * s, 80 * s, 92 * s), fill("#3a2a30"))
    c.drawPath(poly([(x - 22 * s, y - 420 * s), (x - 14 * s, y - 452 * s), (x + 14 * s, y - 452 * s),
                     (x + 22 * s, y - 420 * s)]), fill(SAFFRON))
    c.drawCircle(x, y - 340 * s, 62 * s, fill(CREAM))
    c.drawCircle(x, y - 340 * s, 62 * s, stroke(WOOD_DK, 7 * s))
    for k in range(12):
        a = k * math.pi / 6
        c.drawLine(x + math.cos(a) * 50 * s, y - 340 * s + math.sin(a) * 50 * s, x + math.cos(a) * 57 * s,
                   y - 340 * s + math.sin(a) * 57 * s, stroke(PLUM, 4 * s))
    c.drawPath(arch_path(x, y, 60 * s, 110 * s), fill(WOOD_DK))
    for k in range(2):
        c.drawPath(arch_path(x + (k * 2 - 1) * 48 * s, y - 230 * s, 22 * s, 56 * s, pointed=True), fill(PLUM, alpha=0.85))


# ------------------------------------------------------------------ outdoor settings
def build_outdoor(setting, time, weather, bridge, sc, sky, far, near, fg):
    from settings import GROUND_Y, draw_bridge
    PAD_X, PAD_Y = _pads()
    gy = GROUND_Y
    X0, X1 = -PAD_X - 20, W + PAD_X + 20
    seed = zlib.crc32(setting.encode()) % 997
    style, top = "valley", 520
    if setting == "forest":
        style, top = "forest", 470
    elif setting == "fair":
        style = "village"
    elif setting == "hilltop":
        top = 600
    sky_layer(sky, time, weather)
    sc.clouds = clouds(time, weather, setting)
    if style != "forest":
        far_country(far, time, weather, seed, top, style)

    if setting == "meadow":
        hill_band(near, 760, HILL, 46, seed + 10, trees=8)
        barn(near, 1560, 760, 0.75)
        fence(near, -120, 1100, 800, 0.8)
        round_tree(near, 180, 790, 1.15, seed=2)
        round_tree(near, 1830, 800, 1.3, seed=5, fruit=TERRA)
        bush(near, 760, 805, 0.9, seed=3, berries=ROSE)
        ground(near, gy - 40, GRASS, seed + 11)
        L = [(820, gy - 46), (870, gy), (760, H - 40), (560, H + PAD_Y)]
        R = [(900, gy - 48), (980, gy), (1020, H - 30), (1100, H + PAD_Y)]
        path_band(near, L, R, seed=seed)
        flower_beds(near, -200, 2100, gy - 20, H + 60, 70, seed=8)
        fg_hedge(fg, seed)
    elif setting == "vine_arbor":
        hill_band(near, 790, HILL, 50, seed + 10, trees=6)
        ground(near, 850, GRASS, seed + 11)
        sc.fruits, sc.vine, sc.beam_y = vine_arbor(near, 960, 812, 1.0)
        sc.blossom = None
        for i in range(12):
            a = i / 11
            near.drawOval(ellipse(260 + a * 1400, 850 + 30 * (2 * a - 1) ** 2, 12, 6), fill(PATH))
        flower_beds(near, -100, 2000, 860, H + 40, 60, seed=17)
        fg_hedge(fg, seed)
    elif setting == "virtue_tree":
        hill_band(near, 800, HILL, 40, seed + 10, trees=6)
        ground(near, 850, GRASS, seed + 11)
        sc.fruits, sc.blossom = virtue_tree(near, 960, 812, 1.0)
        for i in range(14):
            a = i / 13
            near.drawOval(ellipse(200 + a * 1520, 870 + 40 * (2 * a - 1) ** 2, 13, 6), fill(PATH))
        flower_beds(near, -100, 2000, 870, H + 40, 70, seed=13)
        fg_hedge(fg, seed)
    elif setting == "garden":
        hill_band(near, 740, HILL, 40, seed + 10, trees=8)
        barn(near, 260, 740, 0.6)
        shed = poly([(1540, 640), (1760, 640), (1760, 790), (1540, 790)])
        tex_fill(near, shed, WOOD, tex=0.3, seed=1, edge=0.25, edge_w=40)
        for k in range(1, 6):
            near.drawLine(1540 + k * 36.7, 650, 1540 + k * 36.7, 788, stroke(WOOD_DK, 2.5, 0.5))
        tex_fill(near, poly([(1520, 645), (1650, 570), (1780, 645)]), TERRA, tex=0.26, seed=2)
        near.save()
        near.clipPath(shed)
        key_border(near, 1540, 1760, 650, 18, CREAM, 0.8)
        tri_border(near, 1540, 1760, 672, 12, TERRA, 0.85)
        near.restore()
        near.drawPath(arch_path(1650, 790, 60, 92), fill(WOOD_DK))
        scarecrow(near, 1852, 790, 0.74)
        ground(near, gy - 60, SOIL, seed + 11, spikes=False)
        for r in range(5):
            yy = gy - 40 + r * 48
            tex_fill(near, rrect_path(-200, yy, W + 400, 26, 13), "#8d6448", tex=0.26, seed=r, alpha=0.9)
            rnd = random.Random(r)
            for k in range(22):
                x = -100 + k * 100 + rnd.uniform(-20, 20)
                for j in (-1, 1):
                    near.drawPath(leaf_path(x, yy + 4, 22 + 4 * r, 6 + r, j * 40), fill("#7fb450"))
                near.drawLine(x, yy + 4, x, yy - 14 - 3 * r, stroke("#7fb450", 2.5))
        for x in (40, 1880):
            for j in range(3):
                stem_flower(near, x + j * 40 - 40, gy - 20, 90, (ROSE, CREAM, PLUM)[j], ("tulip", "circle", "star")[j],
                            stem=GRASS_DEEP, r=18, accent=SAFFRON)
        fg_hedge(fg, seed)
    elif setting == "river":
        hill_band(near, 690, HILL, 34, seed + 10, trees=0)
        for i in range(7):
            round_tree(near, 100 + i * 290, 690, 0.55 + 0.1 * (i % 3), seed=30 + i)
        water_band(near, X0, X1, 680, 792, seed)
        near.drawRect(skia.Rect.MakeLTRB(X0, 672, X1, 688), fill(HILL2))
        spike_grass(near, X0, X1, 688, 14, shade(HILL2, -0.15), 0.8, seed=seed + 4, w=4)
        sc.water = (-100, 690, W + 100, 785)
        for i, (stx, sty) in enumerate(((1130, 768), (1190, 742), (1252, 770), (1312, 744), (1372, 768))):
            near.drawOval(ellipse(stx, sty + 6, 30, 9), fill("#2f6f7c", alpha=0.6))
            tex_fill(near, oval_path(stx, sty, 28, 11), "#cfc4b0", tex=0.3, seed=i)
        draw_bridge(near, bridge)
        ground(near, 790, GRASS, seed + 11)
        for x in (-40, 120, 1700, 1850):
            reeds(near, x, 800, 1.0, seed=int(x) % 97)
        flower_beds(near, -100, 2000, 820, H + 40, 40, seed=33)
        fg_hedge(fg, seed)
    elif setting == "pond":
        hill_band(near, 700, HILL, 40, seed + 10, trees=0)
        for i in range(5):
            round_tree(near, -60 + i * 520, 705, 0.75, seed=40 + i)
        ground(near, 720, GRASS, seed + 11, spikes=False)
        pond = oval_path(1000, 770, 640, 92)
        near.save()
        near.clipPath(pond, doAntiAlias=True)
        water_band(near, 360, 1640, 678, 862, seed)
        near.restore()
        near.drawPath(pond, stroke("#5f7f3f", 6, 0.6))
        sc.water = (420, 690, 1580, 850)
        rnd = random.Random(42)
        for i in range(9):
            x, y = rnd.uniform(480, 1520), rnd.uniform(735, 830)
            lp = skia.Path()
            lp.addArc(ellipse(x, y, 34, 12), 20, 320)
            lp.lineTo(x, y)
            lp.close()
            tex_fill(near, lp, "#6fa35a", tex=0.22, seed=i)
            if i % 3 == 0:
                tx.tulip(near, x + 6, y - 2, 11, ROSE)
        tex_fill(near, poly([(240, 770), (540, 770), (540, 794), (240, 794)]), WOOD, tex=0.26, seed=5)
        for k in range(1, 6):
            near.drawLine(240 + k * 50, 771, 240 + k * 50, 793, stroke(WOOD_DK, 2, 0.6))
        for px in (260, 360, 460):
            near.drawRect(skia.Rect.MakeLTRB(px, 794, px + 14, 840), fill(WOOD_DK))
        for x in (300, 1650, 1720):
            reeds(near, x, 830, 0.9, seed=int(x) % 89)
        ground(near, 860, GRASS, seed + 12)
        flower_beds(near, -100, 2000, 880, H + 40, 40, seed=43)
        fg_hedge(fg, seed)
    elif setting == "forest":
        P = pal(time, weather)
        BOT = H + PAD_Y
        rnd = random.Random(51)
        deep = mix(P["far"][0], "#2f5d4f", 0.5)
        # far: two bands of striped triangle trees
        for row, (base, col, hs) in enumerate(((600, mix(deep, P["sky"][1], 0.35), (150, 230)), (680, deep, (180, 280)))):
            band(far, X0, X1, wave_fn(base, 20, seed + row), col, BOT, seed + row, tex=0.26)
            x = X0
            while x < X1:
                h = rnd.uniform(*hs)
                striped_cone(far, x, base + 30, h, h * 0.42, mix(col, "#2f6b4a", 0.35 + 0.15 * row),
                             mix(col, CREAM, 0.35), alpha=0.92, seed=int(x), n=4, vertical=row == 1)
                x += rnd.uniform(50, 110)
        # near: tall trunks with folk bark, a printed canopy across the top
        for i in range(9):
            x = -100 + i * 260 + rnd.uniform(-40, 40)
            w = rnd.uniform(36, 60)
            tr = poly([(x - w / 2, -PAD_Y), (x + w / 2, -PAD_Y), (x + w / 2 + 6, 862), (x - w / 2 - 6, 862)])
            tex_fill(near, tr, "#80573a", tex=0.3, seed=i, edge=0.25, edge_w=w * 0.6)
            near.save()
            near.clipPath(tr)
            for k in range(26):
                yy = -PAD_Y + k * 42 + (i % 2) * 20
                near.drawPath(smooth_open([(x - w / 2, yy + 8), (x, yy), (x + w / 2, yy + 8)]), stroke("#5a3a26", 2.5, 0.5))
            near.restore()
        for i in range(22):
            x, y = rnd.uniform(-200, 2100), rnd.uniform(-130, 230)
            r = rnd.uniform(120, 180)
            p = skia.Path()
            p.addCircle(x, y, r)
            g = rnd.choice(("#3f7a52", "#4a8a55", "#356e5c", "#5a8f45"))
            tex_fill(near, p, g, tex=0.26, seed=i, alpha=0.96)
            for k in range(3):
                near.drawPath(leaf_path(x + rnd.uniform(-r, r) * 0.5, y + r * 0.5, r * 0.5, r * 0.07, -40 + 40 * k),
                              fill(mix(g, "#d8e49a", 0.4), alpha=0.4))
        ground(near, gy - 40, "#8ab35c", seed + 11)
        pp = skia.Path()
        pp.moveTo(X0, gy - 10)
        pp.cubicTo(600, gy - 40, 1300, gy + 10, X1, gy - 20)
        pp.lineTo(X1, gy + 60)
        pp.cubicTo(1300, gy + 90, 600, gy + 40, X0, gy + 70)
        pp.close()
        tex_fill(near, pp, "#ddc38f", tex=0.26, seed=3, alpha=0.9)
        for i in range(10):
            x, y = rnd.uniform(-100, 2000), rnd.uniform(gy - 20, gy + 100)
            if calm(x) > 0.6 and y < gy + 60:
                continue
            mushroom(near, x, y, 1.0, rnd.choice((TERRA, "#d97a4e")))
        for i in range(10):
            x = rnd.uniform(-100, 2000)
            bush(near, x, gy - 20, 0.9, col=rnd.choice(("#4f8a55", "#3f7f66")), seed=60 + i,
                 berries=ROSE if i % 3 == 0 else None)
        fg_hedge(fg, seed, 1.1, dark=True)
    elif setting == "orchard":
        hill_band(near, 730, HILL, 36, seed + 10, trees=0)
        for i in range(8):
            round_tree(near, -100 + i * 280, 760 - (i % 2) * 20, 0.72, seed=70 + i, fruit=TERRA)
        ground(near, gy - 50, GRASS, seed + 11)
        flower_beds(near, -100, 2000, gy - 30, H + 40, 60, seed=73)
        for i in range(12):
            rnd = random.Random(i + 80)
            x, y = rnd.uniform(-100, 2000), rnd.uniform(gy, H + 60)
            near.drawCircle(x, y, 11, fill("#c8493a"))
            near.drawCircle(x - 3, y - 3, 3, fill(CREAM, alpha=0.6))
        fg_hedge(fg, seed)
    elif setting == "hilltop":
        crest = lambda x: 880 - (120 * (1 - ((x - 960) / 1100) ** 2) if abs(x - 960) < 1100 else 0)
        hl = skia.Path()
        hl.moveTo(X0, 880)
        hl.cubicTo(200, 760, 1700, 760, X1, 860)
        hl.lineTo(X1, H + PAD_Y)
        hl.lineTo(X0, H + PAD_Y)
        hl.close()
        tex_fill(near, hl, GRASS, tex=0.26, seed=5)
        spray_band(near, hl, X0, X1, H + PAD_Y, H - 260, shade(GRASS, -0.3), 0.34, 6)
        spike_grass(near, X0, X1, lambda x: crest(x) + 6, 22, shade(GRASS, -0.14), 0.6, seed=7, w=5)
        bell_tower(near, 250, 810)
        sc.clock = (250, 470)
        flower_beds(near, -100, 2000, 830, H + 40, 60, seed=92)
        fg_hedge(fg, seed)
    elif setting == "fair":
        hill_band(near, 720, HILL, 34, seed + 10, trees=0)
        ground(near, 740, GRASS, seed + 11, spikes=False)
        for i in range(5):
            stall(near, 120 + i * 420, 800, STALL_COLS[i % 5], seed=i)
        stage = poly([(1640, 760), (2100, 760), (2100, 800), (1640, 800)])
        tex_fill(near, stage, WOOD, tex=0.26, seed=9)
        near.save()
        near.clipPath(stage)
        tri_border(near, 1640, 2100, 760, 14, SAFFRON, 0.9)
        near.restore()
        bunting(near, -200, 140, 2100, 220, seed=0)
        bunting(near, -200, 260, 2100, 330, seed=3)
        sc.lights = [(x, 236 + 20 * math.sin(x / 200), 46, "#ffd27a", True) for x in range(-100, 2100, 180)]
        for (x, y, r, col_, f_) in sc.lights:
            near.drawCircle(x, y, 13, fill("#f7dc8e"))
            near.drawCircle(x, y, 13, stroke(SAFFRON, 2))
        ground(near, gy - 20, GRASS, seed + 12)
        near.drawPath(rrect_path(760, 700, 420, 30, 8), fill("#f4ead6"))
        tex_fill(near, poly([(760, 714), (1180, 714), (1180, 800), (760, 800)]), ROSE, tex=0.26, seed=4)
        for k in range(8):
            near.drawRect(skia.Rect.MakeLTRB(760 + k * 52.5, 714, 786 + k * 52.5, 800), fill(CREAM, alpha=0.85))
        scallops(near, 760, 1180, 714, 13.1, ROSE)
        sc.table_y = 702
        sc.shelf_y = 560
        sc.surfaces = [("table", 760, 1180, 702)] + [("table", 120 + i * 420 - 160, 120 + i * 420 + 160, 730) for i in range(5)]
        flower_beds(near, -100, 2000, gy, H + 40, 40, seed=104)
        fg_hedge(fg, seed)


def scarecrow(c, x, y, s=1.0):
    sx = 1300
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.translate(-sx, -800)
    c.drawLine(sx, 800, sx, 600, stroke(WOOD_DK, 10))
    c.drawLine(sx - 70, 660, sx + 70, 660, stroke(WOOD_DK, 9))
    tex_fill(c, rrect_path(sx - 46, 640, 92, 90, 18), TEAL, tex=0.26, seed=3)
    tri_border(c, sx - 46, sx + 46, 716, 12, SAFFRON, 0.9)
    c.drawCircle(sx, 610, 34, fill("#f0d6a0"))
    c.drawPath(poly([(sx - 60, 590), (sx + 60, 590), (sx, 540)]), fill(HONEY))
    c.drawCircle(sx - 11, 606, 4, fill("#3a2a20"))
    c.drawCircle(sx + 11, 606, 4, fill("#3a2a20"))
    c.drawPath(smooth_open([(sx - 12, 620), (sx, 628), (sx + 12, 620)]), stroke("#3a2a20", 3))
    c.restore()


# ------------------------------------------------------------------ interiors
def wallpaper(c, x0, y0, x1, y1, col, motif, seed=0, step=120):
    """A folk wallpaper: staggered small motifs on a printed wall."""
    for j, y in enumerate(range(int(y0) + step // 2, int(y1), step)):
        for x in range(int(x0) + (step // 2 if j % 2 else 0), int(x1), step):
            if motif == "flower":
                circle_flower(c, x, y, 13, mix(col, CREAM, 0.35), spokes=6, spoke_col=shade(col, -0.1), alpha=0.55)
            elif motif == "star":
                folk_star(c, x, y, 11, mix(col, CREAM, 0.4), 0.6)
            else:
                diamonds(c, x - 8, x + 8, y - 11, 22, mix(col, CREAM, 0.35), 0.55)


def _window_view(c, clip, rect, time, weather, seed):
    """The outside seen through a window: storybook sky and a hill band or two."""
    x0, y0, x1, y1 = rect
    P = pal(time, weather if weather in WEATHER_SKY else "clear")
    c.save()
    c.clipPath(clip, doAntiAlias=True)
    c.drawRect(skia.Rect.MakeLTRB(x0, y0, x1, y1), fill(shader=lin(0, y0, 0, y1, list(P["sky"]))))
    band(c, x0 - 10, x1 + 10, wave_fn(y0 + (y1 - y0) * 0.62, 14, seed), P["far"][0], y1 + 10, seed, tex=0.22, edge=False)
    band(c, x0 - 10, x1 + 10, wave_fn(y0 + (y1 - y0) * 0.75, 10, seed + 1), P["far"][1], y1 + 10, seed + 1, tex=0.22,
         edge=False)
    if time == "night" and weather == "clear":
        rnd = random.Random(seed)
        for i in range(12):
            folk_star(c, rnd.uniform(x0, x1), rnd.uniform(y0, y0 + (y1 - y0) * 0.5), 5, P["star"], 0.8)
    c.restore()


def bakery(sky, far, near, fg, time, weather, sc):
    PAD_X, PAD_Y = _pads()
    X0, X1, BOT = -PAD_X, W + PAD_X, H + PAD_Y
    # The walls live in the slow 'sky' layer and the floor in 'near': when the camera pushes in, the floor
    # slides down faster than the walls. Back the whole wall layer with floor colour so no gap shows.
    tex_fill(sky, poly([(X0, 860), (X1, 860), (X1, BOT), (X0, BOT)]), "#cc9868", tex=0.3, seed=11)
    wall = poly([(X0, -PAD_Y), (X1, -PAD_Y), (X1, 640), (X0, 640)])
    tex_fill(sky, wall, "#f3d6a2", tex=0.26, seed=1)
    wallpaper(sky, X0, -PAD_Y, X1, 600, "#e6bc74", "flower", seed=2)
    spray_band(sky, wall, X0, X1, -PAD_Y, 200, "#b98545", 0.26, 3)
    wains = poly([(X0, 640), (X1, 640), (X1, 900), (X0, 900)])
    tex_fill(sky, wains, "#c28862", tex=0.3, seed=4)
    for i in range(-4, 30):
        sky.drawLine(i * 90, 660, i * 90, 900, stroke("#9a603e", 3, 0.6))
    sky.drawRect(skia.Rect.MakeLTRB(X0, 630, X1, 652), fill(TEAL))
    key_border(sky, X0, X1, 632, 18, CREAM, 0.9)
    tri_border(sky, X0, X1, 652, 16, TEAL, 0.9)
    # a painted frieze under the ceiling: a teal band with scallops and little circle flowers
    sky.drawRect(skia.Rect.MakeLTRB(X0, -PAD_Y, X1, 40), fill("#d9a85a"))
    sky.drawRect(skia.Rect.MakeLTRB(X0, 26, X1, 46), fill(TEAL))
    scallops(sky, X0, X1, 46, 14, TEAL, True)
    for i in range(-2, 24):
        circle_flower(sky, i * 112 + 56, 2, 14, CREAM, spokes=6, spoke_col="#c0874a", alpha=0.85)
    # round window: the storybook outside
    wx, wy, wr = 1240, 330, 130
    win = oval_path(wx, wy, wr, wr)
    _window_view(sky, win, (wx - wr, wy - wr, wx + wr, wy + wr), time, weather, 5)
    for k in range(24):                 # a scalloped surround
        a = 2 * math.pi * k / 24
        sky.drawCircle(wx + math.cos(a) * (wr + 16), wy + math.sin(a) * (wr + 16), 12, fill(HONEY))
    sky.drawPath(win, stroke(WOOD_DK, 16))
    for k in range(8):
        a = k * math.pi / 4
        sky.drawLine(wx, wy, wx + math.cos(a) * wr, wy + math.sin(a) * wr, stroke(WOOD_DK, 6))
    sky.drawCircle(wx, wy, 18, fill(WOOD_DK))
    # sign board on the shelf unit
    near.drawPath(rrect_path(404, 258, 520, 74, 16), fill("#3a2412", alpha=0.18))
    tex_fill(near, rrect_path(400, 252, 520, 74, 16), WOOD_DK, tex=0.26, seed=5)
    near.drawPath(rrect_path(408, 260, 504, 58, 11), stroke(HONEY, 3, 0.7))
    draw_text(near, "Milk & Honey Bakery", 660, 304, font("hand", 46), "#ffe9b0", align="center")
    tex_fill(near, poly([(400, 330), (920, 330), (920, 880), (400, 880)]), "#c79a68", tex=0.26, seed=6, alpha=0.55)
    for by in (480, 640, 770):
        tex_fill(near, rrect_path(390, by, 540, 18, 4), WOOD, tex=0.26, seed=by)
        scallops(near, 392, 928, by + 18, 9, WOOD, True)
    near.drawRect(skia.Rect.MakeLTRB(392, 330, 410, 880), fill(WOOD_DK))
    near.drawRect(skia.Rect.MakeLTRB(910, 330, 928, 880), fill(WOOD_DK))
    rnd = random.Random(7)
    jar_cols = (SAFFRON, "#e98b5a", PLUM, "#7fae52", TEAL, ROSE)
    for by in (480, 640, 770):
        x = 430
        while x < 880:
            if by == 480 and 640 < x < 740:
                x += 110
                continue
            h = rnd.uniform(40, 70)
            w = rnd.uniform(30, 46)
            col = rnd.choice(jar_cols)
            tex_fill(near, rrect_path(x, by - h, w, h, 8), col, tex=0.22, seed=int(x), alpha=0.92)
            near.drawRect(skia.Rect.MakeLTRB(x - 2, by - h - 8, x + w + 2, by - h + 2), fill("#e8d6b2"))
            near.drawPath(rrect_path(x + 4, by - h * 0.6, w - 8, h * 0.3, 4), fill(CREAM, alpha=0.75))
            near.drawCircle(x + w / 2, by - h * 0.45, 3, fill(col))
            x += w + rnd.uniform(10, 22)
    sc.shelf_y = 480
    sc.surfaces += [("shelf", 410, 910, 480)]
    # the oven: a terracotta brick hearth with a scalloped arch
    ox = 1640
    oven = rrect_path(ox - 170, 430, 340, 450, 40)
    tex_fill(near, oven, "#c76247", tex=0.3, seed=8, edge=0.3, edge_w=80)
    near.save()
    near.clipPath(oven, doAntiAlias=True)
    for i in range(13):
        for j in range(8):
            near.drawRect(skia.Rect.MakeXYWH(ox - 190 + j * 46 + (i % 2) * 23, 440 + i * 36, 44, 34), stroke("#8f3d2c", 2, 0.45))
    tri_border(near, ox - 170, ox + 170, 470, 18, SAFFRON, 0.8)
    near.restore()
    near.drawPath(rrect_path(ox - 100, 640, 200, 140, 70), fill("#2a1a14"))
    near.save()
    near.clipPath(rrect_path(ox - 130, 610, 260, 200, 90), doAntiAlias=True)
    scallops(near, ox - 130, ox + 130, 624, 13, HONEY, False)
    near.restore()
    sc.fire = (ox, 760, 1.0)
    sc.lights.append((ox, 720, 220, "#ffab40", True))
    # counter
    tex_fill(near, rrect_path(780, 690, 520, 30, 10), "#d9a866", tex=0.26, seed=9)
    front = poly([(800, 720), (1280, 720), (1280, 880), (800, 880)])
    tex_fill(near, front, "#b47e4e", tex=0.28, seed=10, edge=0.2, edge_w=40)
    near.save()
    near.clipPath(front)
    for k in range(5):
        near.drawPath(arch_path(860 + k * 100, 870, 56, 110), fill("#9a6640", alpha=0.7))
    near.restore()
    sc.table_y = 692
    sc.surfaces += [("table", 780, 1300, 692)]
    for (x, s) in ((180, 1.0), (280, 0.85)):
        sack = smooth_closed([(x - 60 * s, 880), (x - 70 * s, 800), (x - 40 * s, 740), (x + 40 * s, 740), (x + 70 * s, 800),
                              (x + 60 * s, 880)])
        tex_fill(near, sack, "#f1e6cf", tex=0.26, seed=int(x), edge=0.18, edge_w=30)
        draw_text(near, "FLOUR", x, 830, font("baloo", 22 * s, 700), "#a8774c", align="center")
    for lx in (620, 1040):
        near.drawLine(lx, -PAD_Y, lx, 200, stroke("#5a3c22", 3))
        tex_fill(near, poly([(lx - 40, 240), (lx - 20, 200), (lx + 20, 200), (lx + 40, 240)]), SAFFRON, tex=0.22, seed=lx)
        scallops(near, lx - 40, lx + 40, 240, 5, SAFFRON, True)
        sc.lights.append((lx, 250, 160, "#ffd27a", False))
    # floor: printed boards with a diamond inlay
    floor = poly([(X0, 870), (X1, 870), (X1, BOT), (X0, BOT)])
    tex_fill(near, floor, "#cc9868", tex=0.3, seed=11)
    for i in range(-4, 30):
        near.drawLine(i * 140, 870, i * 140 - 90, BOT, stroke("#9a6844", 3, 0.5))
    near.save()
    near.clipPath(floor)
    for yy in (920, 1000, 1090):
        for i in range(-4, 30):
            xx = i * 140 - 30 - (yy - 870) * 0.64 + 70
            diamonds(near, xx - 8, xx + 8, yy - 10, 20, "#e2b27c", 0.55)
    near.restore()
    spray_band(near, floor, X0, X1, BOT, 920, "#7a4a2a", 0.3, 12)


def cottage(sky, far, near, fg, time, weather, sc):
    PAD_X, PAD_Y = _pads()
    X0, X1, BOT = -PAD_X, W + PAD_X, H + PAD_Y
    tex_fill(sky, poly([(X0, 860), (X1, 860), (X1, BOT), (X0, BOT)]), "#ad7b4f", tex=0.3, seed=11)   # see bakery()
    wall = poly([(X0, -PAD_Y), (X1, -PAD_Y), (X1, 900), (X0, 900)])
    tex_fill(sky, wall, "#e6c194", tex=0.28, seed=1)
    for i in range(-4, 30):              # striped folk wallpaper with little stars
        sky.drawRect(skia.Rect.MakeXYWH(i * 120, -PAD_Y, 52, 1040), fill("#dbb083", alpha=0.55))
    for y in range(-80, 400, 90):
        for i in range(-4, 30):
            folk_star(sky, i * 120 + 86, y + (45 if i % 2 else 0), 9, "#f3d6a6", 0.7)
    spray_band(sky, wall, X0, X1, -PAD_Y, 220, "#8f5f3c", 0.28, 2)
    for y in (60, 400):
        tex_fill(sky, poly([(X0, y), (X1, y), (X1, y + 36), (X0, y + 36)]), "#7f5638", tex=0.3, seed=y)
        key_border(sky, X0, X1, y + 8, 20, "#cc9d64", 0.7)
    for y in (96,):                     # a scalloped frieze under the top beam
        scallops(sky, X0, X1, y, 12, "#7f5638", True)
        for i in range(-2, 24):
            folk_star(sky, i * 96 + 48, y + 22, 6, "#f3d6a6", 0.8)
    wx, wy, ww, wh = 1180, 180, 320, 260
    win = arch_path(wx + ww / 2, wy + wh, ww, wh)
    _window_view(sky, win, (wx, wy, wx + ww, wy + wh), time, weather, 7)
    if time == "night" and weather == "clear":
        sky.save()
        sky.clipPath(win, doAntiAlias=True)
        sky.drawCircle(wx + 240, wy + 70, 26, fill(PAL["night"]["sun"][0]))
        sky.restore()
    sky.drawPath(win, stroke(WOOD_DK, 18))
    sky.drawLine(wx + ww / 2, wy, wx + ww / 2, wy + wh, stroke(WOOD_DK, 10))
    sky.drawLine(wx, wy + wh / 2, wx + ww, wy + wh / 2, stroke(WOOD_DK, 10))
    sky.drawRect(skia.Rect.MakeLTRB(wx - 90, wy - 44, wx + ww + 90, wy - 30), fill(WOOD_DK))
    for s_ in (-1, 1):                  # folk curtains: a straight drop with a tie-back and a scalloped hem
        x0 = wx - 70 if s_ < 0 else wx + ww - 10
        cur = skia.Path()
        cur.moveTo(x0, wy - 34)
        cur.lineTo(x0 + 80, wy - 34)
        if s_ < 0:
            cur.quadTo(x0 + 70, wy + 120, x0 + 48, wy + 150)
            cur.quadTo(x0 + 60, wy + 220, x0 + 80, wy + wh + 30)
        else:
            cur.quadTo(x0 + 10, wy + 120, x0 + 32, wy + 150)
            cur.quadTo(x0 + 20, wy + 220, x0, wy + wh + 30)
        cur.lineTo(x0 if s_ < 0 else x0 + 80, wy + wh + 30)
        cur.close()
        tex_fill(sky, cur, TERRA, tex=0.26, seed=int(x0), alpha=0.97)
        sky.save()
        sky.clipPath(cur, doAntiAlias=True)
        for k in range(8):
            diamonds(sky, x0 - 10, x0 + 90, wy - 20 + k * 40, 14, CREAM, 0.6, gap=16)
        sky.restore()
        scallops(sky, x0, x0 + 80, wy + wh + 30, 10, TERRA, True)
        sky.drawPath(rrect_path(x0 + (34 if s_ < 0 else 26) , wy + 140, 22, 18, 6), fill(SAFFRON))
    # fireplace: a stone arch with a scalloped mantel
    fx = 330
    fp = rrect_path(fx - 200, 380, 400, 500, 18)
    tex_fill(near, fp, "#c2b49f", tex=0.3, seed=5, edge=0.25, edge_w=60)
    rnd = random.Random(2)
    near.save()
    near.clipPath(fp)
    for i in range(14):
        for j in range(5):
            near.drawPath(rrect_path(fx - 190 + j * 76 + (i % 2) * 38, 390 + i * 34, 70, 30, 8), stroke("#8c7f6c", 2, 0.5))
    near.restore()
    tex_fill(near, rrect_path(fx - 230, 360, 460, 36, 8), "#7f5638", tex=0.26, seed=6)
    scallops(near, fx - 226, fx + 230, 396, 10, "#7f5638", True)
    near.drawPath(arch_path(fx, 880, 240, 260), fill("#2a1a14"))
    sc.fire = (fx, 860, 1.25)
    sc.lights.append((fx, 790, 360, "#ff9a40", True))
    tex_fill(near, rrect_path(fx - 160, 300, 60, 60, 10), "#ead6ac", tex=0.22, seed=7)
    circle_flower(near, fx + 120, 326, 26, SAFFRON, spokes=8, spoke_col="#a5772a")
    # bookshelf
    bx = 1640
    tex_fill(near, poly([(bx - 170, 460), (bx + 170, 460), (bx + 170, 880), (bx - 170, 880)]), "#7f5638", tex=0.3, seed=8,
             edge=0.25, edge_w=40)
    for by in (560, 660, 760):
        near.drawRect(skia.Rect.MakeLTRB(bx - 160, by, bx + 160, by + 12), fill("#5a3a26"))
        x = bx - 150
        while x < bx + 140:
            w = rnd.uniform(16, 30)
            h = rnd.uniform(60, 90)
            col = rnd.choice((TERRA, TEAL, "#7fae52", SAFFRON, PLUM))
            near.drawRect(skia.Rect.MakeLTRB(x, by - h, x + w, by), fill(col))
            near.drawLine(x + 3, by - h + 12, x + w - 3, by - h + 12, stroke(CREAM, 2, 0.6))
            x += w + 3
    sc.shelf_y = 560
    # armchair with a folk pattern
    ax = 1220
    chair = rrect_path(ax - 130, 640, 260, 240, 60)
    tex_fill(near, chair, "#4f8064", tex=0.3, seed=9, edge=0.25, edge_w=50)
    near.save()
    near.clipPath(chair)
    for k in range(5):
        diamonds(near, ax - 130, ax + 130, 660 + k * 44, 16, "#93b78f", 0.55, gap=18)
    near.restore()
    for ex in (ax - 160, ax + 100):
        tex_fill(near, rrect_path(ex, 720, 60, 160, 28), "#416c54", tex=0.26, seed=int(ex))
    tex_fill(near, rrect_path(760, 700, 300, 26, 10), WOOD, tex=0.26, seed=10)
    near.drawRect(skia.Rect.MakeLTRB(790, 726, 806, 880), fill(WOOD_DK))
    near.drawRect(skia.Rect.MakeLTRB(1014, 726, 1030, 880), fill(WOOD_DK))
    sc.table_y = 702
    sc.surfaces += [("table", 760, 1060, 702), ("shelf", 1490, 1790, 560)]
    floor = poly([(X0, 870), (X1, 870), (X1, BOT), (X0, BOT)])
    tex_fill(near, floor, "#ad7b4f", tex=0.3, seed=11)
    for i in range(-4, 40):
        near.drawLine(X0, 880 + i * 26, X1, 880 + i * 26, stroke("#8c603c", 2, 0.4))
    spray_band(near, floor, X0, X1, BOT, 920, "#5e3a22", 0.3, 12)
    rug = oval_path(960, 960, 620, 80)
    tex_fill(near, rug, TERRA, tex=0.26, seed=13, alpha=0.95)
    near.drawOval(ellipse(960, 960, 560, 62), stroke(SAFFRON, 6, 0.85))
    near.save()
    near.clipPath(oval_path(960, 960, 520, 54))
    tri_border(near, 380, 1560, 930, 18, SAFFRON, 0.7)
    tri_border(near, 380, 1560, 990, 18, SAFFRON, 0.7, down=False)
    near.restore()
    lamp_x = 1500
    near.drawLine(lamp_x, -PAD_Y, lamp_x, 150, stroke("#3a2a20", 3))
    sc.lights.append((lamp_x, 180, 150, "#ffd27a", False))
    near.drawCircle(lamp_x, 170, 24, fill("#ffe9a8"))


# ------------------------------------------------------------------ build
def build(setting, time="day", weather="clear", bridge="whole"):
    from settings import INTERIOR_NIGHT_V4, Scene, WEATHER_GRADE_V4, new_layer, time_grade
    surfs = {name: new_layer() for name in ("sky", "far", "near", "fg")}
    sky, far, near, fg = (surfs[k][1] for k in ("sky", "far", "near", "fg"))
    sc = Scene(key=(setting, time, weather, bridge), layers={}, grade=time_grade(time), weather=weather, time=time,
               setting=setting)
    sc.grade = tuple(a * b for a, b in zip(time_grade(time), WEATHER_GRADE_V4[weather]))
    sc.stars = time == "night" and weather == "clear"
    interior = setting in ("bakery", "cottage")
    sc.interior = interior
    if setting == "bakery":
        bakery(sky, far, near, fg, time, weather, sc)
    elif setting == "cottage":
        cottage(sky, far, near, fg, time, weather, sc)
    else:
        build_outdoor(setting, time, weather, bridge, sc, sky, far, near, fg)
    if interior and time in ("night", "sunset"):
        g_ = (0.96, 0.92, 0.88) if time == "night" else (1.0, 0.97, 0.94)   # mild: lamp-lit walls stay bright
        p = skia.Paint()
        p.setColor4f(skia.Color4f(g_[0], g_[1], g_[2], 1.0))
        p.setBlendMode(skia.BlendMode.kModulate)
        sky.drawPaint(p)               # the walls are in the sky layer, which render does not grade
    if not interior:
        tint_layer(near, time, weather)
        tint_layer(fg, time, weather)
    if tuple(sc.grade) != (1.0, 1.0, 1.0) and not interior:
        p = skia.Paint()
        p.setColor4f(skia.Color4f(sc.grade[0], sc.grade[1], sc.grade[2], 1.0))
        p.setBlendMode(skia.BlendMode.kModulate)
        fg.drawPaint(p)               # render draws fg after the scene grade: grade it here
    sc.layers = {name: tx.print_image(surfs[name][0].makeImageSnapshot(), 0.1, 0.0, seed=i + 1, kind="riso")
                 for i, name in enumerate(("sky", "far", "near", "fg"))}
    if interior and time == "night":
        sc.grade = INTERIOR_NIGHT_V4
    elif interior:
        sc.grade = (1.0, 0.98, 0.95) if time != "sunset" else (1.0, 0.9, 0.82)
    return sc
