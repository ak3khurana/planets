"""Scene 01 — "Let there be light" (Genesis 1:3-5).
Not a sun (that comes on Day 4).  Light simply *is*, at God's word: the
darkness parts like curtains around a tall mandorla of light, and the deep
below catches it.  The thread passes through the light and ties its first loop."""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

CX, CY = 960, 470
layers = []

# L0 — the dark
sky = bg(P["ink"]) + radial_spray(CX, CY, 900, P["plum"], inner=.2, opacity=.6, gid="s01a")
layers.append(layer("L0-sky", 0.0, sky))

# L1 — rays, slowly turning in the film
rnd = random.Random(21)
rays = ""
cols = [P["cream"], P["sun"], P["rose"], P["mint"], P["cream"], P["saffron"]]
for i in range(84):
    a = i * 360 / 84 + rnd.uniform(-1.4, 1.4)
    L = rnd.uniform(620, 1250)
    w = rnd.uniform(16, 46)
    rays += (f'<path d="{blade(L, w)}" fill="{cols[i % len(cols)]}" opacity="{f(rnd.uniform(.14, .42))}" '
             f'transform="translate({CX} {CY}) rotate({f(a)})" style="mix-blend-mode:screen"/>')
layers.append(layer("L1-rays", 0.04, rays, origin=(CX, CY)))

# L2 — the light itself: nested mandorlas, sprayed halo
g = radial_spray(CX, CY, 560, P["rose"], inner=.05, opacity=.75, gid="s01b")
g += radial_spray(CX, CY, 380, P["cream"], inner=.1, opacity=.9, gid="s01c")
for (w, h, c, o) in [(600, 1060, P["pink"], .55), (470, 880, P["saffron"], .8), (350, 720, P["sun"], .95),
                     (240, 570, P["cream"], 1), (130, 420, P["white"], 1)]:
    g += f'<path d="{vesica(CX, CY + 20, w, h)}" fill="{c}" opacity="{o}"/>'
layers.append(layer("L2-light", 0.08, g, origin=(CX, CY)))

# L3/L4 — darkness drawing back like curtains, a lit rim on the edge nearest the light
def billows(edge_x, side, seed, fill, rim=None, amp=60):
    rnd = random.Random(seed)
    far = -400 if side < 0 else W + 400
    y, pts = -160, []
    while y < H + 200:
        pts.append((edge_x + rnd.uniform(-amp, amp), y))
        y += rnd.uniform(90, 150)
    d = f"M{far},-160 L{f(pts[0][0])},{f(pts[0][1])}"
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        r = math.hypot(x1 - x0, y1 - y0) * rnd.uniform(.52, .7)
        d += f" A{f(r)},{f(r)} 0 0 {1 if side < 0 else 0} {f(x1)},{f(y1)}"
    d += f" L{far},{f(pts[-1][1])} Z"
    out = f'<path d="{d}" fill="{fill}" filter="url(#paper)"/>'
    if rim:
        out += f'<path d="{d}" fill="none" stroke="{rim}" stroke-width="5" opacity=".75"/>'
    return out

for side, name, base in [(-1, "L3-darkleft", 300), (1, "L4-darkright", W - 300)]:
    body = billows(base + side * -10, side, 5 + side, P["indigo"], rim=P["rose"], amp=70)
    body += billows(base + side * 120, side, 9 + side, P["night"], rim=P["violet"], amp=60)
    body += billows(base + side * 260, side, 13 + side, P["ink"], amp=50)
    layers.append(layer(name, 0.3, body, origin=(0 if side < 0 else W, CY)))

# L5 — the deep, now catching light
sea = swell(870, 22, 200, 8, "#0E4450", P["aqua"], lines=6, gap=18, sw=3, op=.5, crest=P["mint"], crest_w=4)
rnd = random.Random(4)
for i in range(110):
    y = 860 + (i / 110) ** 1.1 * 260
    spread = 50 + (y - 860) * 1.1
    x = CX + rnd.gauss(0, spread / 2)
    w = 20 + rnd.uniform(0, 120) * (1 - (y - 860) / 420)
    c = rnd.choice([P["cream"], P["sun"], P["white"], P["rose"]])
    sea += f'<rect x="{f(x - w / 2)}" y="{f(y)}" width="{f(w)}" height="{f(4 + (y - 860) / 50)}" rx="4" fill="{c}" opacity="{f(.4 + .5 * rnd.random())}"/>'
layers.append(layer("L5-sea", 0.6, sea))

# LT — the thread enters where scene 00 left it, ties a loop in the light, and runs on
td = smooth([(-160, 620), (180, 650), (480, 610), (760, 560), (930, 600), (1060, 650), (1110, 560),
             (1040, 490), (950, 530), (990, 620), (1180, 640), (1460, 570), (1760, 520), (2080, 540)])
layers.append(layer("LT-thread", 0.45, thread(td)))

# L6 — nearest wave
front = swell(1020, 46, 380, 19, "#082332", "#16566A", lines=4, gap=22, sw=5, op=1, crest=P["aqua"], crest_w=6)
layers.append(layer("L6-front", 1.0, front))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s01-light.svg")
write(out, svg(layers, extra_defs=spray_defs(), title="Let there be light"))
