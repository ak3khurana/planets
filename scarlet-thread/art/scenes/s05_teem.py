"""Scene 05 — Day 5: "Let the waters teem with living creatures, and let birds fly above the earth"
(Genesis 1:20-23; "So God created the great sea creatures").
Split at a wavy waterline (~y 500).  Above: a bright morning sky — an eagle soaring, two
parrots, swallows skimming the water, a V of geese, the new sun.  Below: an underwater
cutaway — a great whale, patterned fish schools, jellyfish, bubbles, swaying kelp.
The thread slips under the surface, dips beneath the whale's belly and rises again.

Suggested motion for the film:
  L0-sky        static; slow push-in on the whole frame (1.00 -> 1.04).
  L1-sun        rays rotate slowly about origin (1660 150).
  L2-clouds     drift left 40 px over the shot.
  L3-birds-far  geese V and swallows travel right ~160 px; tiny bob.
  L4-birds-near eagle + parrots glide right ~90 px with a slow 8 px up-down bob.
  L5-water      static plane (depth 0.3); light shafts breathe opacity 0.8 <-> 1.
  L6-seabed     parallax only.
  L7-whale      swims right ~120 px across the shot, 1-2 deg roll about origin (980 740).
  LT-thread     draw on left -> right (under the whale, then up).
  L8-fish       schools drift right ~70 px, faster than the whale.
  L9-jelly      jellyfish rise 25 px and pulse (scaleY 1 <-> 0.96); bubbles rise 60 px.
  L10-kelp      strongest parallax (depth 1.0); kelp sways via 1.5 deg skew about its base.
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

WL = 500  # waterline
layers = []

# ---------------- local helpers ----------------
def almond_eye(x, y, r, ink="#12162E", hi="#FFFBEF"):
    return (f'<path d="M{f(x - r)},{f(y)} Q{f(x)},{f(y - r * .9)} {f(x + r)},{f(y)} Q{f(x)},{f(y + r * .9)} {f(x - r)},{f(y)} Z" fill="{ink}"/>'
            f'<circle cx="{f(x + r * .25)}" cy="{f(y - r * .2)}" r="{f(r * .28)}" fill="{hi}"/>')

def flyer(x, y, s, body, wing, wing2, band, head=None, beak=P["sun"], tail="fork", up=1, rot=0, eye_r=6):
    """A bird in side-view flight. Head to the right."""
    head = head or body
    g = f'<g transform="translate({f(x)} {f(y)}) rotate({rot}) scale({s})">'
    wa = -112 if up > 0 else 112
    # far wing (behind body), darker
    g += f'<path d="{blade(150, 64, bend=.06)}" fill="{wing2}" transform="translate(-6 -8) rotate({wa - 18})"/>'
    # tail
    if tail == "fork":
        g += f'<path d="{blade(90, 16)}" fill="{body}" transform="translate(-40 2) rotate(168)"/><path d="{blade(84, 16)}" fill="{wing2}" transform="translate(-40 4) rotate(194)"/>'
    elif tail == "long":
        g += f'<path d="{blade(170, 22)}" fill="{wing}" transform="translate(-42 4) rotate(176)"/><path d="{blade(150, 18)}" fill="{band}" transform="translate(-42 6) rotate(188)"/>'
    else:  # fan
        for a in (160, 172, 184, 196):
            g += f'<path d="{blade(70, 26)}" fill="{body}" transform="translate(-40 2) rotate({a})"/>'
    # body + head + beak
    g += f'<path d="M-55,6 Q-10,-34 42,-12 Q62,-2 56,14 Q10,40 -55,6 Z" fill="{body}"/>'
    g += f'<circle cx="52" cy="-8" r="22" fill="{head}"/>'
    g += f'<path d="M70,-14 Q96,-6 98,6 Q84,2 70,4 Z" fill="{beak}"/>'
    g += almond_eye(58, -12, eye_r)
    # near wing (over body), with colour bands
    g += f'<path d="{blade(165, 70, bend=.06)}" fill="{wing}" transform="translate(4 -4) rotate({wa})"/>'
    g += f'<path d="{blade(120, 34, bend=.06)}" fill="{band}" transform="translate(4 -4) rotate({wa})" opacity=".95"/>'
    g += f'<path d="{blade(70, 18)}" fill="{P["cream"]}" transform="translate(4 -4) rotate({wa})" opacity=".55"/>'
    return g + "</g>"

def eagle(x, y, s):
    """Soaring eagle, wings spread wide, fingered primaries, light head."""
    br, dk, lt = P["clay"], "#7A3B22", P["sand"]
    g = f'<g transform="translate({f(x)} {f(y)}) scale({s})">'
    # far wing up-left, near wing right — drawn as broad blades with fingers
    for (rotw, col, L, fingers) in ((-160, dk, 240, 5), (-24, br, 260, 5)):
        g += f'<path d="{blade(L, 90, bend=-.04)}" fill="{col}" transform="rotate({rotw})"/>'
        for k in range(fingers):
            a = math.radians(rotw)
            tx, ty = math.cos(a) * (L - 20), math.sin(a) * (L - 20)
            g += f'<path d="{blade(70, 16)}" fill="{col}" transform="translate({f(tx)} {f(ty)}) rotate({f(rotw - 24 + k * 12)})"/>'
        # pale covert band
        g += f'<path d="{blade(L * .55, 40)}" fill="{lt}" transform="rotate({rotw})" opacity=".8"/>'
        for k in range(6):  # leaf-dash feathering
            a = math.radians(rotw)
            d = 50 + k * 28
            g += f'<path d="{blade(22, 8)}" fill="{dk}" transform="translate({f(math.cos(a) * d)} {f(math.sin(a) * d + 10)}) rotate({rotw})" opacity=".7"/>'
    # tail fan
    for a in (165, 175, 185, 195):
        g += f'<path d="{blade(80, 30)}" fill="{P["cream"]}" transform="translate(-60 10) rotate({a})"/>'
    g += f'<path d="M-80,10 Q-20,-30 50,-6 Q70,4 54,22 Q0,44 -80,10 Z" fill="{br}"/>'
    g += f'<circle cx="62" cy="-6" r="26" fill="{P["cream"]}"/>'
    g += f'<path d="M80,-14 Q112,-10 110,10 Q100,2 82,8 Z" fill="{P["sun"]}"/>'
    g += almond_eye(68, -10, 6.5)
    return g + "</g>"

def goose(x, y, s, flap):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({s})"><path d="M-30,0 Q0,-12 30,-4 Q40,0 30,4 Q0,10 -30,0 Z" fill="{P["cream"]}"/>'
            f'<path d="M24,-4 Q40,-20 52,-22 L54,-18 Q44,-14 32,0 Z" fill="{P["cream"]}"/><path d="M52,-22 L62,-19 L53,-17 Z" fill="{P["saffron"]}"/>'
            f'<path d="{blade(46, 18)}" fill="{P["sand"]}" transform="translate(0 -2) rotate({-120 if flap else -60})"/></g>')

def fish(x, y, L, body, mark, kind="stripe", flip=False):
    sx = -1 if flip else 1
    g = f'<g transform="translate({f(x)} {f(y)}) scale({sx} 1)">'
    g += f'<path d="M{f(-L * .42)},0 L{f(-L * .78)},{f(-L * .26)} Q{f(-L * .66)},0 {f(-L * .78)},{f(L * .26)} Z" fill="{mark}"/>'
    g += f'<path d="M{f(-L / 2)},0 Q{f(-L * .05)},{f(-L * .42)} {f(L / 2)},0 Q{f(-L * .05)},{f(L * .42)} {f(-L / 2)},0 Z" fill="{body}"/>'
    if kind == "stripe":
        for k, xx in enumerate((-.22, -.02, .18)):
            h = L * .36 * (1 - abs(xx) * 1.4)
            g += f'<path d="M{f(xx * L)},{f(-h * .85)} Q{f(xx * L + L * .04)},0 {f(xx * L)},{f(h * .85)}" fill="none" stroke="{mark}" stroke-width="{f(L * .06)}" stroke-linecap="round"/>'
    elif kind == "dots":
        for (xx, yy) in ((-.2, -.08), (-.05, .06), (.08, -.06), (-.3, .05), (.0, -.15), (-.15, .14)):
            g += f'<circle cx="{f(xx * L)}" cy="{f(yy * L)}" r="{f(L * .035)}" fill="{mark}"/>'
    else:  # scales
        for row in (-.06, .06):
            for xx in (-.28, -.16, -.04, .08):
                g += f'<path d="M{f(xx * L)},{f(row * L)} a{f(L * .05)},{f(L * .05)} 0 0 1 {f(L * .1)},0" fill="none" stroke="{mark}" stroke-width="{f(L * .025)}"/>'
    g += f'<path d="M{f(L * .24)},{f(-L * .17)} Q{f(L * .3)},0 {f(L * .24)},{f(L * .17)}" fill="none" stroke="{mark}" stroke-width="{f(L * .03)}" opacity=".8"/>'
    g += f'<circle cx="{f(L * .34)}" cy="{f(-L * .05)}" r="{f(L * .06)}" fill="{P["cream"]}"/><circle cx="{f(L * .35)}" cy="{f(-L * .05)}" r="{f(L * .03)}" fill="{P["ink"]}"/>'
    return g + "</g>"

def school(path_pts, n, L, body, mark, kind, seed):
    rnd = random.Random(seed)
    out = ""
    for i in range(n):
        t = i / max(1, n - 1)
        k = t * (len(path_pts) - 1)
        j = min(int(k), len(path_pts) - 2)
        u = k - j
        x = path_pts[j][0] + (path_pts[j + 1][0] - path_pts[j][0]) * u + rnd.uniform(-40, 40)
        y = path_pts[j][1] + (path_pts[j + 1][1] - path_pts[j][1]) * u + rnd.uniform(-34, 34)
        out += fish(x, y, L * rnd.uniform(.8, 1.15), body, mark, kind)
    return out

def jelly(x, y, r, col, seed):
    rnd = random.Random(seed)
    g = radial_spray(x, y, r * 2.4, col, inner=.1, opacity=.35, gid=f"jg{seed}")
    for k in range(5):
        tx = x - r * .7 + k * r * .35
        pts = [(tx, y + r * .2)] + [(tx + math.sin(j * 1.3 + k) * r * .18, y + r * .2 + j * r * .45) for j in range(1, 6)]
        g += f'<path d="{smooth(pts)}" fill="none" stroke="{col}" stroke-width="{f(r * .07)}" stroke-linecap="round" opacity=".75"/>'
    scal = "".join(f" A{f(r * .2)},{f(r * .16)} 0 0 0 {f(x + r - (k + 1) * r * .4)},{f(y + r * .25)}" for k in range(5))
    g += f'<path d="M{f(x - r)},{f(y + r * .25)} Q{f(x - r)},{f(y - r)} {f(x)},{f(y - r)} Q{f(x + r)},{f(y - r)} {f(x + r)},{f(y + r * .25)}{scal} Z" fill="{col}" opacity=".9"/>'
    g += f'<path d="M{f(x - r * .55)},{f(y - r * .2)} Q{f(x - r * .4)},{f(y - r * .75)} {f(x + r * .1)},{f(y - r * .78)}" fill="none" stroke="{P["white"]}" stroke-width="{f(r * .09)}" stroke-linecap="round" opacity=".7"/>'
    for k in range(4):
        g += f'<circle cx="{f(x - r * .45 + k * r * .3)}" cy="{f(y)}" r="{f(r * .07)}" fill="{P["white"]}" opacity=".6"/>'
    return g

def bubbles(x, y0, n, seed):
    rnd = random.Random(seed)
    out, y = "", y0
    for _ in range(n):
        if y < WL + 40:
            break
        r = rnd.uniform(4, 13)
        out += f'<circle cx="{f(x + rnd.uniform(-18, 18))}" cy="{f(y)}" r="{f(r)}" fill="{P["cream"]}" fill-opacity=".12" stroke="{P["cream"]}" stroke-width="2.5" opacity=".75"/>'
        y -= rnd.uniform(26, 60)
    return out

def kelp(x, base, h, col, leaf, seed, lean=0):
    rnd = random.Random(seed)
    pts = [(x + math.sin(j * .9 + seed) * 22 + lean * j * 6, base - j * h / 6) for j in range(7)]
    g = f'<path d="{smooth(pts)}" fill="none" stroke="{col}" stroke-width="12" stroke-linecap="round"/>'
    for j in range(1, 7):
        px, py = pts[j]
        side = 1 if j % 2 else -1
        g += f'<path d="{blade(rnd.uniform(60, 95), 26, bend=.12)}" fill="{leaf}" transform="translate({f(px)} {f(py)}) rotate({f(-90 + side * rnd.uniform(35, 55))})"/>'
    return g

# ---------------- L0 — bright morning sky ----------------
sky_def = ('<filter id="stip-lo" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">'
           '<feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="11" result="n"/>'
           '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1" result="na"/>'
           '<feComposite in="SourceAlpha" in2="na" operator="arithmetic" k1="0" k2="1" k3="1" k4="-0.72" result="m"/>'
           '<feComponentTransfer in="m" result="mt"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>'
           '<feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 0" result="solid"/>'
           '<feComposite in="solid" in2="mt" operator="in"/></filter>'
           f'<linearGradient id="s05sky" x1="0" y1="-100" x2="0" y2="{WL + 40}" gradientUnits="userSpaceOnUse">'
           f'<stop offset="0" stop-color="#5FC2C6"/><stop offset=".55" stop-color="#A9E0C9"/><stop offset="1" stop-color="{P["cream"]}"/></linearGradient>'
           f'<linearGradient id="s05sea" x1="0" y1="{WL - 40}" x2="0" y2="1180" gradientUnits="userSpaceOnUse">'
           f'<stop offset="0" stop-color="#1F9A98"/><stop offset=".35" stop-color="{P["tealdeep"]}"/><stop offset=".75" stop-color="#0B2E40"/><stop offset="1" stop-color="{P["ink"]}"/></linearGradient>')
sky = f'<rect x="-160" y="-100" width="2240" height="{WL + 160}" fill="url(#s05sky)"/>'
def soft_spray(cx, cy, r, col, op, gid):
    return (f'<radialGradient id="{gid}"><stop offset=".05" stop-color="{col}"/><stop offset=".72" stop-color="{col}" stop-opacity="0"/>'
            f'<stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient>'
            f'<g filter="url(#stip-lo)" opacity="{op}"><circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{gid})"/></g>')
sky += soft_spray(1660, 150, 1050, P["sun"], .6, "s05a")
sky += soft_spray(1660, 150, 560, P["rose"], .4, "s05b")
layers.append(layer("L0-sky", 0.02, sky))

# ---------------- L1 — the sun (now that Day 4 has made it) ----------------
rnd = random.Random(3)
sun = ""
for i in range(40):
    a = i * 9 + rnd.uniform(-2, 2)
    sun += f'<path d="{blade(rnd.uniform(130, 230), rnd.uniform(14, 30))}" fill="{rnd.choice([P["sun"], P["saffron"], P["cream"]])}" opacity="{f(rnd.uniform(.5, .9))}" transform="translate(1660 150) rotate({f(a)})"/>'
sun += f'<circle cx="1660" cy="150" r="96" fill="{P["saffron"]}"/><circle cx="1660" cy="150" r="78" fill="{P["sun"]}"/><circle cx="1660" cy="150" r="48" fill="{P["cream"]}"/>'
layers.append(layer("L1-sun", 0.04, sun, origin=(1660, 150)))

# ---------------- L2 — clouds: scalloped cut-paper ----------------
def cloud(x, y, w, col, edge):
    n = max(3, int(w / 70))
    d = f"M{f(x)},{f(y)}"
    for k in range(n):
        x0 = x + k * w / n
        r = w / n * .62
        d += f" A{f(r)},{f(r * 1.1)} 0 0 1 {f(x0 + w / n)},{f(y)}"
    d += " Z"
    return f'<path d="{d}" fill="{col}" filter="url(#paper)"/><path d="M{f(x)},{f(y)} L{f(x + w)},{f(y)}" stroke="{edge}" stroke-width="4" stroke-linecap="round"/>'
cl = cloud(60, 140, 360, P["white"], P["rose"]) + cloud(980, 90, 280, P["white"], P["rose"]) + cloud(1330, 330, 300, P["cream"], P["coral"])
cl += cloud(-120, 300, 220, P["cream"], P["coral"])
layers.append(layer("L2-clouds", 0.12, cl))

# ---------------- L3 — far birds: geese V, swallows skimming ----------------
fb = ""
lead = (1410, 160)
for j in range(4):
    for side in ((1,) if j == 0 else (-1, 1)):
        fb += goose(lead[0] - j * 60, lead[1] + side * j * 30, .9, (j + (side > 0)) % 2)
for (x, y, s, r) in ((250, 430, .42, 6), (380, 398, .36, -4), (520, 446, .4, 10), (660, 412, .32, 2)):
    fb += flyer(x, y, s, P["night"], P["indigo"], P["ink"], P["violet"], head=P["night"], beak=P["ink"], tail="fork", rot=r, eye_r=7)
    fb += f'<circle cx="{f(x + 58 * s)}" cy="{f(y + 4 * s)}" r="{f(10 * s)}" fill="{P["flame"]}"/>'
layers.append(layer("L3-birds-far", 0.2, fb))

# ---------------- L4 — near birds: eagle and parrots ----------------
nb = eagle(560, 215, .95)
nb += flyer(1010, 360, .8, P["flame"], P["aqua"], P["tealdeep"], P["sun"], head=P["flame"], beak=P["cream"], tail="long", rot=-6)
nb += flyer(1215, 330, .62, P["pink"], P["sun"], P["saffron"], P["aqua"], head=P["pink"], beak=P["cream"], tail="long", rot=-10, up=-1)
layers.append(layer("L4-birds-near", 0.35, nb))

# ---------------- L5 — the water: surface, light shafts, contour lines ----------------
sp = swell_pts(WL, 14, 170, 5)
top = smooth(sp)
water = f'<path d="{top} L{f(sp[-1][0])},1200 L{f(sp[0][0])},1200 Z" fill="url(#s05sea)"/>'
rnd = random.Random(14)
for k in range(7):
    x = 200 + k * 240 + rnd.uniform(-60, 60)
    w0, w1, sk = rnd.uniform(50, 110), rnd.uniform(160, 260), rnd.uniform(60, 160)
    water += f'<path d="M{f(x)},{WL} L{f(x + w0)},{WL} L{f(x + w0 + sk + w1 / 2)},1120 L{f(x + sk - w1 / 2)},1120 Z" fill="{P["cream"]}" opacity="{f(rnd.uniform(.06, .12))}" style="mix-blend-mode:screen"/>'
for k in range(1, 6):
    water += f'<path d="{top}" fill="none" stroke="{P["mint"]}" stroke-width="3" opacity="{f(.5 - k * .08)}" transform="translate({(k % 2) * 9} {k * 16})"/>'
water += f'<path d="{top}" fill="none" stroke="{P["white"]}" stroke-width="7" stroke-linecap="round"/>'
water += f'<path d="{top}" fill="none" stroke="{P["aqua"]}" stroke-width="3" transform="translate(0 7)"/>'
layers.append(layer("L5-water", 0.3, water))

# ---------------- L6 — far seabed ----------------
sb = swell(1010, 30, 260, 21, "#14504F", "#1D6B66", lines=3, gap=16, sw=3, op=.6, shadow=False)
rnd = random.Random(6)
for x in range(-60, 2080, 280):
    x += rnd.uniform(-60, 60)
    sb += f'<g opacity=".55">{kelp(x, 1060, rnd.uniform(120, 200), "#145551", "#18605B", int(x) % 97)}</g>'
layers.append(layer("L6-seabed", 0.4, sb))

# ---------------- L7 — the great whale ----------------
def whale(x, y, s):
    body = smooth([(-350, -4), (-210, -62), (-20, -104), (180, -108), (330, -76), (424, -6), (380, 50),
                   (200, 104), (-40, 100), (-240, 52)], closed=True)
    g = f'<g transform="translate({x} {y}) scale({s})">'
    # flukes
    g += f'<path d="M-330,-8 Q-420,-34 -520,-138 Q-500,-50 -455,-4 Q-500,40 -525,126 Q-420,28 -330,12 Z" fill="#4A2A80" filter="url(#paper)"/>'
    # far pectoral fin
    g += f'<path d="M210,40 Q245,130 205,190 Q190,120 160,60 Z" fill="#4A2A80"/>'
    g += f'<path d="{body}" fill="{P["violet"]}" filter="url(#paper)"/>'
    g += f'<clipPath id="whaleclip"><path d="{body}"/></clipPath><g clip-path="url(#whaleclip)">'
    # back shading
    g += radial_spray(60, -160, 300, "#3A2068", inner=.25, opacity=.8, gid="wsh")
    # pale belly with throat grooves
    g += f'<path d="M-260,40 Q0,34 200,22 Q340,12 430,-2 L440,140 L-260,140 Z" fill="{P["rose"]}"/>'
    for k in range(7):
        yy = 34 + k * 11
        g += f'<path d="M{-200 + k * 18},{yy + 10} Q80,{yy} 410,{yy - 26 + k * 2}" fill="none" stroke="{P["coral"]}" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
    # barnacle dot rows on the back
    for row in range(3):
        for k in range(10):
            g += f'<circle cx="{-180 + k * 46 + row * 20}" cy="{-74 + row * 24 - abs(k - 5) * 3}" r="{5 - row}" fill="{P["mint"]}" opacity=".5"/>'
    g += "</g>"
    # mouth line, eye, near fin
    g += f'<path d="M418,8 Q340,30 250,26" fill="none" stroke="#3A2068" stroke-width="5" stroke-linecap="round"/>'
    g += almond_eye(270, 2, 13)
    g += f'<path d="M150,46 Q115,160 0,200 Q70,130 100,52 Z" fill="#5A34A0"/>'
    for k in range(5):
        g += f'<circle cx="{f(130 - k * 28)}" cy="{f(70 + k * 26)}" r="6" fill="{P["rose"]}" opacity=".7"/>'
    g += f'<path d="M-210,-60 Q0,-112 300,-80" fill="none" stroke="{P["aqua"]}" stroke-width="5" stroke-linecap="round" opacity=".7"/>'
    return g + "</g>"
layers.append(layer("L7-whale", 0.45, whale(980, 720, 1.0), origin=(980, 720)))

# ---------------- LT — the thread: under the surface, beneath the whale, up again ----------------
td = smooth([(-160, 560), (80, 572), (250, 690), (360, 880), (520, 975), (800, 1000), (1100, 1000),
             (1360, 960), (1530, 830), (1700, 670), (1880, 598), (2080, 600)])
layers.append(layer("LT-thread", 0.5, thread(td)))

# ---------------- L8 — fish schools ----------------
fs = school([(150, 620), (330, 680), (520, 640), (700, 600)], 11, 64, P["saffron"], P["flame"], "stripe", 1)
fs += school([(1440, 720), (1600, 780), (1760, 740), (1900, 800)], 9, 74, P["pink"], P["sun"], "dots", 2)
fs += school([(1180, 560), (1300, 590), (1420, 560)], 6, 48, P["mint"], P["teal"], "scales", 3)
fs += school([(300, 900), (480, 940), (640, 900)], 6, 56, P["sun"], P["tealdeep"], "scales", 4)
layers.append(layer("L8-fish", 0.6, fs))

# ---------------- L9 — jellyfish and bubbles ----------------
jb = jelly(1700, 560, 44, P["rose"], 7) + jelly(1810, 880, 34, P["coral"], 8) + jelly(150, 780, 38, P["rose"], 9)
jb += bubbles(1440, 660, 7, 1) + bubbles(420, 820, 6, 2) + bubbles(1120, 980, 8, 3) + bubbles(1580, 1000, 5, 4)
layers.append(layer("L9-jelly", 0.65, jb))

# ---------------- L10 — foreground kelp, coral and seabed ----------------
fg = swell(1090, 26, 300, 33, "#07222A", "#0E3A44", lines=2, gap=16, sw=4, op=.8, crest=P["teal"], crest_w=4)
for i, (x, h) in enumerate(((-90, 520), (-10, 430), (80, 360), (1760, 400), (1850, 500), (1960, 560), (2040, 440))):
    fg += kelp(x, 1140, h, P["moss"], P["leaf"] if i % 2 else P["spring"], i + 20, lean=(1 if x < 900 else -1))
for (x, y, r, c) in ((240, 1080, 46, P["pink"]), (300, 1095, 30, P["flame"]), (1620, 1085, 40, P["coral"]), (1690, 1095, 28, P["pink"])):
    for k in range(6):  # fan coral: radiating rounded branches
        a = math.radians(-160 + k * 28)
        fg += f'<path d="M{x},{y} Q{f(x + math.cos(a) * r * .7)},{f(y + math.sin(a) * r * 1.2)} {f(x + math.cos(a) * r * 1.6)},{f(y + math.sin(a) * r * 1.8)}" fill="none" stroke="{c}" stroke-width="12" stroke-linecap="round"/>'
        fg += f'<circle cx="{f(x + math.cos(a) * r * 1.6)}" cy="{f(y + math.sin(a) * r * 1.8)}" r="10" fill="{c}"/>'
layers.append(layer("L10-kelp", 1.0, fg))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s05-teem.svg")
write(out, svg(layers, extra_defs=spray_defs() + sky_def, title="Let the waters teem with living creatures"))
