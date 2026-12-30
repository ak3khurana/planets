"""Scene 00 — "Darkness over the deep; the Spirit of God hovering" (Genesis 1:2).
No sun, no stars, no land yet.  Only dark water and great wings of light
spread over it — the Spirit 'hovering' like an eagle over its nest
(Deut 32:11 uses the same word).  A first spark of the gold thread."""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

def scallop_lines(y0, rows, gap, wl, amp, color, op, sw=3, x0=-200, x1=2120, seed=1):
    rnd = random.Random(seed)
    out = []
    for r in range(rows):
        y = y0 + r * gap
        off = (wl / 2) * (r % 2) + rnd.random() * 20
        d, x = "", x0 - off
        while x < x1:
            d += f"M{f(x)},{f(y)} A{f(wl / 2)},{f(amp)} 0 0 1 {f(x + wl)},{f(y)} "
            x += wl
        out.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{sw}" opacity="{f(op * (0.55 + 0.45 * r / max(1, rows - 1)))}" stroke-linecap="round"/>')
    return "".join(out)

def wing(cx, cy, side, seed):
    rnd = random.Random(seed)
    cols = [P["aqua"], P["mint"], P["rose"], P["cream"], P["aqua"], P["pink"], P["mint"], P["cream"]]
    out = []
    # long primaries
    for i in range(11):
        a = -4 - i * 3.6 + rnd.uniform(-1, 1)
        L = 820 - abs(i - 4) * 42 + rnd.uniform(-30, 30)
        w = 46 + rnd.uniform(-8, 10)
        c = cols[i % len(cols)]
        out.append(f'<path d="{blade(L, w, bend=0.035)}" fill="{c}" opacity="{f(rnd.uniform(.32, .5))}" '
                   f'transform="translate({cx} {cy}) scale({side} 1) rotate({f(a)})" style="mix-blend-mode:screen"/>')
    # shorter coverts
    for i in range(8):
        a = -2 - i * 4.4 + rnd.uniform(-1, 1)
        L = 400 + rnd.uniform(-40, 50)
        out.append(f'<path d="{blade(L, 40, bend=0.02)}" fill="{cols[(i + 3) % len(cols)]}" opacity="{f(rnd.uniform(.35, .55))}" '
                   f'transform="translate({cx} {cy + 6}) scale({side} 1) rotate({f(a)})" style="mix-blend-mode:screen"/>')
    return "".join(out)

CX, CY = 960, 560
layers = []

# L0 — the dark before light: deep ink with slow indigo mist
sky = bg(P["ink"])
sky += radial_spray(960, 470, 980, P["night"], inner=0.15, gid="s00a")
sky += radial_spray(520, 260, 520, P["indigo"], inner=0.0, opacity=.55, gid="s00b")
sky += radial_spray(1500, 330, 600, P["plum"], inner=0.0, opacity=.5, gid="s00c")
layers.append(layer("L0-sky", 0.02, sky))

# L1 — the hovering: wings of light (never a bird or a face — a presence)
wings = f'<circle cx="{CX}" cy="{CY}" r="330" fill="url(#g-glow)" opacity=".28"/>'
wings += wing(CX + 14, CY, 1, 3) + wing(CX - 14, CY, -1, 4)
wings += f'<circle cx="{CX}" cy="{CY}" r="120" fill="url(#g-glow)" opacity=".9"/>'
layers.append(layer("L1-wings", 0.12, wings, origin=(CX, CY)))

# L2 — far sea at the horizon
far = f'<path d="{wave_band(668, 8, 90, phase=10)}" fill="{P["night"]}"/>'
far += f'<path d="{wave_band(690, 10, 120, phase=40)}" fill="#163148"/>'
far += scallop_lines(712, 4, 18, 70, 7, P["aqua"], .22, sw=2, seed=2)
layers.append(layer("L2-farsea", 0.25, far))

# L3 — light lying on the water under the wings
rnd = random.Random(9)
ref = ""
for i in range(90):
    y = 690 + (i / 90) ** 1.2 * 150
    spread = 30 + (y - 690) * 2.2
    x = CX + rnd.uniform(-spread, spread)
    w = 24 + rnd.uniform(0, 110)
    c = rnd.choice([P["cream"], P["mint"], P["rose"], P["aqua"]])
    ref += f'<rect x="{f(x - w / 2)}" y="{f(y)}" width="{f(w)}" height="{f(3 + (y - 690) / 40)}" rx="3" fill="{c}" opacity="{f(.25 + .5 * rnd.random())}"/>'
layers.append(layer("L3-shimmer", 0.35, ref))

# L4 — mid sea swell
mid = swell(800, 26, 190, 31, "#0C3442", P["teal"], lines=6, gap=17, sw=3, op=.6, crest=P["aqua"], crest_w=4)
layers.append(layer("L4-midsea", 0.5, mid))

# LT — the thread: a single spark, God's plan already in place (Eph 1:4)
td = smooth([(CX, CY + 40), (1080, 640), (1260, 700), (1480, 650), (1700, 690), (1900, 640), (2060, 620)])
th = thread(td)
th += f'<path d="{star4(CX, CY + 40, 34)}" fill="{P["gold_hi"]}"/>'
th += f'<circle cx="{CX}" cy="{CY + 40}" r="7" fill="{P["white"]}"/>'
layers.append(layer("LT-thread", 0.55, th))

# L5 — near swell, light catching its crest
near = swell(915, 40, 300, 52, "#0A2836", P["tealdeep"], lines=7, gap=20, sw=4, op=.95, crest=P["mint"], crest_w=5)
near += spray(smooth(swell_pts(915, 40, 300, 52)) + " L2100,1060 L-300,1060 Z", P["aqua"], fade="down", opacity=.3)
layers.append(layer("L5-nearsea", 0.8, near))

# L6 — the nearest wave, almost black
front = swell(1025, 52, 420, 77, "#071722", "#123D4C", lines=4, gap=22, sw=5, op=1, crest=P["teal"], crest_w=6)
layers.append(layer("L6-front", 1.0, front))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s00-deep.svg")
write(out, svg(layers, extra_defs=spray_defs(), title="The Spirit of God hovering over the waters"))
