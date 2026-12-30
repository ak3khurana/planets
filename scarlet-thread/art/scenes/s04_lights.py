"""Scene 04 — Day 4: "God made two great lights ... And He made the stars as well" (Genesis 1:14-19;
Psalm 147:4, "He calls them each by name").
The great sun on the left, the moon on the right, kept apart and side by side; a sky crowded
with coloured stars and a few faint constellations between and above them.  Below, the land
of Day 3 in dark teal silhouette and a bay that reflects both lights.  The thread orbits the
sun once, then the moon, and runs on.

Suggested motion for the film:
  L0-sky        static; very slow push-in on the whole frame (1.00 -> 1.05).
  L1-stars-a    static; opacity breathes 0.75 <-> 1 on a 3 s cycle.
  L2-stars-b    opacity 1 <-> 0.35, offset half a cycle from L1 (twinkle).
  L3-sunrays    rotate slowly about the sun (origin 540 380), ~6 deg over the shot.
  L4-sun        gentle scale pulse 1.00 <-> 1.03 about its centre; fades/scales in when God speaks.
  L5-moon       rises 30 px into place at the start; tiny drift right.
  LT-thread     draw on left -> right (orbit the sun, then the moon).
  L6-hills      parallax, depth 0.5.
  L7-sea        parallax; reflections shimmer (opacity 0.8 <-> 1).
  L8-front      strongest parallax (depth 1.0); framing shores.
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

SX, SY, SR = 540, 380, 215     # sun
MX, MY, MR = 1400, 330, 135    # moon
layers = []

# ---------- helpers local to this scene ----------
def lerp_y(pts, x):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]

def ridge_pts(y, amp, step, seed, x0=-220, x1=2140):
    rnd = random.Random(seed)
    pts, x = [], x0
    while x <= x1 + step:
        pts.append((x, y + amp * (rnd.random() * 2 - 1)))
        x += step
    return pts

def round_tree(x, base, h, fill, dash, seed):
    rnd = random.Random(seed)
    r = h * .32
    out = f'<rect x="{f(x - h * .035)}" y="{f(base - h * .55)}" width="{f(h * .07)}" height="{f(h * .58)}" rx="4" fill="{fill}"/>'
    cy = base - h * .66
    for dx, dy, k in [(-.55, .15, .75), (.55, .12, .78), (0, -.25, 1), (-.25, .3, .7), (.3, .32, .7)]:
        out += f'<circle cx="{f(x + dx * r)}" cy="{f(cy + dy * r)}" r="{f(r * k)}" fill="{fill}"/>'
    for i in range(14):  # leaf dashes
        a = rnd.uniform(0, math.tau); d = rnd.uniform(0, r * .8)
        lx, ly = x + math.cos(a) * d, cy + math.sin(a) * d * .8
        out += f'<path d="{blade(r * .32, r * .12)}" fill="{dash}" transform="translate({f(lx)} {f(ly)}) rotate({f(rnd.uniform(-60, 60) - 90)})" opacity=".8"/>'
    return out

def cypress(x, base, h, fill, dash):
    out = f'<path d="{vesica(x, base - h * .5, h * .26, h)}" fill="{fill}"/>'
    for k in range(5):
        y = base - h * (.2 + k * .14)
        out += f'<path d="M{f(x - h * .05)},{f(y)} Q{f(x)},{f(y - h * .06)} {f(x + h * .05)},{f(y)}" fill="none" stroke="{dash}" stroke-width="3" stroke-linecap="round" opacity=".8"/>'
    return out

def palm(x, base, h, fill, lean=1):
    tx, ty = x + lean * h * .18, base - h
    out = f'<path d="M{f(x - 9)},{f(base)} Q{f(x + lean * h * .02)},{f(base - h * .55)} {f(tx - 6)},{f(ty)} L{f(tx + 6)},{f(ty)} Q{f(x + lean * h * .06 + 10)},{f(base - h * .55)} {f(x + 9)},{f(base)} Z" fill="{fill}"/>'
    for a in [-170, -140, -110, -70, -40, -10, 20, 200]:
        out += f'<path d="{blade(h * .5, h * .11, bend=.18)}" fill="{fill}" transform="translate({f(tx)} {f(ty)}) rotate({a})"/>'
    return out

def contour(top, color, n, gap, sw, op):
    return "".join(f'<path d="{top}" fill="none" stroke="{color}" stroke-width="{sw}" opacity="{f(op * (1 - k / (n + 1)))}" transform="translate({(k % 2) * 7} {k * gap})"/>' for k in range(1, n + 1))

# ---------- L0 — sky: warm on the sun side, cool on the moon side ----------
sky = bg(P["ink"])
sky += radial_spray(SX, SY, 1050, P["plum"], inner=.05, opacity=.95, gid="s04a")
sky += radial_spray(SX, SY, 720, "#7A2A55", inner=.05, opacity=.75, gid="s04b")
sky += radial_spray(MX, MY, 900, P["indigo"], inner=.05, opacity=.9, gid="s04c")
sky += radial_spray(MX, MY, 520, "#2E4E86", inner=.05, opacity=.6, gid="s04d")
layers.append(layer("L0-sky", 0.0, sky))

def away(x, y):
    return math.hypot(x - SX, y - SY) < 360 or math.hypot(x - MX, y - MY) < 230 or y > 820

# ---------- L1 — stars A + faint constellations ----------
starcols = (P["cream"], P["cream"], P["sun"], P["rose"], P["mint"], P["aqua"], P["white"])
st = starfield(330, 41, box=(-160, -100, 2240, 950), rmin=1.4, rmax=3.6, colors=starcols, sparkle=.05, avoid=away)
consts = [
    [(905, 150), (960, 205), (1030, 190), (1090, 245), (1150, 228), (1180, 300)],
    [(1700, 150), (1760, 230), (1850, 210), (1820, 330), (1740, 360), (1700, 150)],
    [(150, 120), (230, 90), (290, 140), (260, 220)],
    [(1020, 470), (1080, 430), (1140, 500), (1205, 455)],
]
for c in consts:
    st += f'<polyline points="{" ".join(f"{x},{y}" for x, y in c)}" fill="none" stroke="{P["cream"]}" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round" opacity=".45"/>'
    for x, y in c:
        st += f'<path d="{star4(x, y, 13)}" fill="{P["cream"]}"/><circle cx="{x}" cy="{y}" r="2.6" fill="{P["white"]}"/>'
layers.append(layer("L1-stars-a", 0.03, st))

# ---------- L2 — stars B (twinkle layer): bigger coloured sparkles ----------
rnd = random.Random(77)
sb = starfield(120, 52, box=(-160, -100, 2240, 950), rmin=1.6, rmax=3.0, colors=starcols, sparkle=.0, avoid=away)
n = 0
while n < 34:
    x, y = rnd.uniform(-100, 2020), rnd.uniform(-60, 800)
    if away(x, y):
        continue
    r = rnd.uniform(9, 24)
    c = rnd.choice([P["sun"], P["rose"], P["mint"], P["cream"], P["aqua"], P["pink"]])
    sb += f'<path d="{star4(x, y, r)}" fill="{c}"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .14)}" fill="{P["white"]}"/>'
    n += 1
layers.append(layer("L2-stars-b", 0.03, sb))

# ---------- L3 — sun rays ----------
rnd = random.Random(8)
rays = radial_spray(SX, SY, 470, P["saffron"], inner=.25, opacity=.55, gid="s04e")
cols = [P["sun"], P["saffron"], P["flame"], P["cream"], P["sun"], P["coral"]]
for i in range(60):
    a = i * 6 + rnd.uniform(-1.5, 1.5)
    L = rnd.uniform(300, 470) if i % 2 else rnd.uniform(250, 360)
    rays += (f'<path d="{blade(L, rnd.uniform(18, 44))}" fill="{cols[i % len(cols)]}" opacity="{f(rnd.uniform(.45, .85))}" '
             f'transform="translate({SX} {SY}) rotate({f(a)})" style="mix-blend-mode:screen"/>')
layers.append(layer("L3-sunrays", 0.05, rays, origin=(SX, SY)))

# ---------- L4 — the sun: layered discs, a toothed rosette, sprayed volume ----------
sun = f'<circle cx="{SX}" cy="{SY}" r="{SR}" fill="{P["flame"]}"/>'
sun += f'<circle cx="{SX}" cy="{SY}" r="{SR - 24}" fill="{P["saffron"]}"/>'
teeth = ""
for i in range(40):
    a = math.radians(i * 9)
    p1 = (SX + math.cos(a - .07) * (SR - 26), SY + math.sin(a - .07) * (SR - 26))
    p2 = (SX + math.cos(a) * (SR - 4), SY + math.sin(a) * (SR - 4))
    p3 = (SX + math.cos(a + .07) * (SR - 26), SY + math.sin(a + .07) * (SR - 26))
    teeth += f"M{f(p1[0])},{f(p1[1])} L{f(p2[0])},{f(p2[1])} L{f(p3[0])},{f(p3[1])} Z "
sun += f'<path d="{teeth}" fill="{P["sun"]}"/>'
sun += f'<circle cx="{SX}" cy="{SY}" r="{SR - 46}" fill="{P["sun"]}"/>'
sun += f'<clipPath id="sunclip"><circle cx="{SX}" cy="{SY}" r="{SR - 46}"/></clipPath>'
sun += f'<g clip-path="url(#sunclip)">{radial_spray(SX + 140, SY + 140, 230, P["flame"], inner=.15, opacity=.6, gid="s04f")}</g>'
sun += f'<circle cx="{SX}" cy="{SY}" r="{SR - 82}" fill="none" stroke="{P["saffron"]}" stroke-width="6" stroke-dasharray="3 14" stroke-linecap="round"/>'
sun += f'<circle cx="{SX}" cy="{SY}" r="{SR - 104}" fill="{P["cream"]}"/>'
sun += f'<circle cx="{SX}" cy="{SY}" r="{SR - 140}" fill="{P["white"]}"/>'
layers.append(layer("L4-sun", 0.06, sun, origin=(SX, SY)))

# ---------- L5 — the moon: cool halo, soft craters, sprayed shade ----------
moon = radial_spray(MX, MY, 340, P["aqua"], inner=.1, opacity=.45, gid="s04g")
moon += radial_spray(MX, MY, 220, P["mint"], inner=.3, opacity=.6, gid="s04h")
moon += f'<circle cx="{MX}" cy="{MY}" r="{MR}" fill="{P["cream"]}"/>'
moon += f'<clipPath id="moonclip"><circle cx="{MX}" cy="{MY}" r="{MR}"/></clipPath><g clip-path="url(#moonclip)">'
for (dx, dy, r) in [(-50, -40, 30), (30, 40, 22), (-20, 70, 16), (55, -55, 14), (-75, 30, 12), (10, -10, 10), (70, 15, 18)]:
    moon += f'<circle cx="{MX + dx}" cy="{MY + dy}" r="{r}" fill="#E3D8BE"/><path d="M{MX + dx - r * .8},{MY + dy - r * .2} A{r},{r} 0 0 1 {MX + dx + r * .6},{MY + dy - r * .7}" fill="none" stroke="{P["white"]}" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
moon += radial_spray(MX + 175, MY - 25, 200, "#5A6FA8", inner=.3, opacity=.45, gid="s04i")
moon += "</g>"
layers.append(layer("L5-moon", 0.07, moon, origin=(MX, MY)))

# ---------- LT — the thread orbits the sun, then the moon ----------
td = smooth([(-160, 520), (90, 560), (320, 650), (560, 690), (790, 610), (850, 420), (770, 200), (560, 95),
             (340, 150), (240, 340), (300, 540), (480, 670), (760, 710), (1000, 640), (1170, 545),
             (1380, 560), (1585, 470), (1630, 290), (1530, 140), (1350, 110), (1200, 220), (1185, 400),
             (1300, 545), (1520, 605), (1790, 570), (2080, 560)])
layers.append(layer("LT-thread", 0.12, thread(td)))

# ---------- L6 — far hills of Day 3 with trees ----------
hp = ridge_pts(790, 55, 210, 13)
top = smooth(hp)
dp = ridge_pts(735, 60, 260, 29)
hills = f'<path d="{smooth(dp)} L2140,1200 L-220,1200 Z" fill="#23466E" opacity=".9"/>'
hills += contour(smooth(dp), "#3A6A9A", 3, 16, 2, .6)
hills += f'<path d="{top} L2140,1200 L-220,1200 Z" fill="#0D4049" filter="url(#paper)"/>'
hills += contour(top, P["teal"], 4, 18, 3, .5)
rnd = random.Random(5)
for x in range(-100, 2060, 95):
    x += rnd.uniform(-30, 30)
    base = lerp_y(hp, x) + 18
    k = rnd.random()
    if k < .45:
        hills += round_tree(x, base, rnd.uniform(90, 140), "#0B3740", P["tealdeep"], int(x))
    elif k < .8:
        hills += cypress(x, base, rnd.uniform(110, 170), "#0B3740", P["tealdeep"])
    else:
        hills += palm(x, base, rnd.uniform(120, 160), "#0B3740", lean=rnd.choice([-1, 1]))
layers.append(layer("L6-hills", 0.5, hills))

# ---------- L7 — the bay, reflecting both lights ----------
sea = swell(890, 10, 210, 4, "#0B2E40", "#1D5D70", lines=7, gap=22, sw=3, op=.7, crest=P["aqua"], crest_w=3)
rnd = random.Random(12)
for cx, cols_ in [(SX, [P["sun"], P["saffron"], P["cream"], P["flame"]]), (MX, [P["cream"], P["mint"], P["aqua"], P["white"]])]:
    wide = 1.25 if cx == SX else .85
    for i in range(70):
        y = 900 + (i / 70) ** 1.1 * 260
        x = cx + rnd.gauss(0, (60 + (y - 900) * .9) * wide / 2)
        w = (24 + rnd.uniform(0, 110) * (1 - (y - 900) / 420)) * wide
        sea += f'<rect x="{f(x - w / 2)}" y="{f(y)}" width="{f(w)}" height="{f(4 + (y - 900) / 55)}" rx="4" fill="{rnd.choice(cols_)}" opacity="{f(.45 + .45 * rnd.random())}"/>'
layers.append(layer("L7-sea", 0.7, sea))

# ---------- L8 — near shores framing the corners ----------
fl = smooth([(-220, 860), (-60, 880), (120, 940), (300, 1010), (420, 1080), (480, 1200)]) + " L-220,1200 Z"
fr = smooth([(1450, 1200), (1520, 1070), (1660, 980), (1820, 920), (1980, 880), (2140, 860)]) + " L2140,1200 Z"
front = f'<path d="{fl}" fill="#071722" filter="url(#paper)"/><path d="{fr}" fill="#071722" filter="url(#paper)"/>'
front += f'<path d="{smooth([(-220, 860), (-60, 880), (120, 940), (300, 1010), (420, 1080), (480, 1200)])}" fill="none" stroke="{P["teal"]}" stroke-width="5"/>'
front += f'<path d="{smooth([(1450, 1200), (1520, 1070), (1660, 980), (1820, 920), (1980, 880), (2140, 860)])}" fill="none" stroke="{P["teal"]}" stroke-width="5"/>'
front += palm(40, 905, 380, "#071722", lean=1)
front += round_tree(1880, 925, 300, "#071722", "#123D4C", 3)
rnd = random.Random(30)
for x0, x1, yb in [(-160, 360, 1000), (1560, 2080, 990)]:
    for _ in range(28):  # grass blades
        x = rnd.uniform(x0, x1)
        front += f'<path d="{blade(rnd.uniform(40, 90), 9, bend=.1)}" fill="#0C2B36" transform="translate({f(x)} {f(yb + rnd.uniform(-30, 60))}) rotate({f(rnd.uniform(-120, -60))})"/>'
layers.append(layer("L8-front", 1.0, front))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s04-lights.svg")
write(out, svg(layers, extra_defs=spray_defs(), title="He made the stars as well"))
