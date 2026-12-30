"""Scene 02 — "Waters above, waters below" (Genesis 1:6-8).
A mirrored composition: heavy rolling waters across the top (an upside-down
sea), the brand-new open sky shining in the middle, the sea below.
No sun, no stars, no land — only the expanse God made and named "sky".

Suggested motion (video):
  L0-sky          static; slow 4% push-in on the whole frame
  L1-above-far    drift right 20px, very slow
  L2-above-mid    drift left 40px
  L3-above-near   drift right 70px, rise 15px (the waters lift away)
  L4-streaks      slide right 120px, fade 70%->100%
  L5-sea-far      drift left 20px
  LT-thread       draw on left->right over ~3s
  L6-sea-mid      drift right 40px
  L7-sea-near     drift left 80px, bob 8px
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *


def canopy(y, amp, wl, seed, fill, line, lines=5, gap=16, sw=3, op=.5, rim=None, rim_w=5, top=-170):
    """An upside-down swell: crests hang downward, the body fills up to the top."""
    pts = [(x, 2 * y - py) for x, py in swell_pts(y, amp, wl, seed)]
    edge = smooth(pts)
    body = edge + f" L{f(pts[-1][0])},{top} L{f(pts[0][0])},{top} Z"
    out = f'<path d="{body}" fill="{fill}" filter="url(#paper)"/>'
    for k in range(1, lines + 1):
        o = op * (1 - (k - 1) / (lines + 1))
        out += (f'<path d="{edge}" fill="none" stroke="{line}" stroke-width="{sw}" stroke-linecap="round" '
                f'opacity="{f(o)}" transform="translate({(k % 2) * 9} {-k * gap})"/>')
    if rim:
        out += f'<path d="{edge}" fill="none" stroke="{rim}" stroke-width="{rim_w}" stroke-linecap="round"/>'
    return out, body


def band(y0, y1, color, fringe=46, op=1):
    """Flat cut-paper strip with a narrow sprayed fringe above and below."""
    return (f'<rect x="-200" y="{y0}" width="2320" height="{y1 - y0}" fill="{color}" opacity="{op}"/>' +
            spray(f"M-200,{y0 - fringe} H2120 V{y0} H-200 Z", color, fade="up", opacity=op) +
            spray(f"M-200,{y1} H2120 V{y1 + fringe} H-200 Z", color, fade="down", opacity=op))


def lobes(y, wmin, wmax, depth, seed, top=-170):
    """Heavy hanging lobes (water held up in the sky): returns (edge, body)."""
    rnd = random.Random(seed)
    x = -260 - rnd.uniform(0, wmax)
    pts = []
    while x < 2200:
        pts.append((x, y + rnd.uniform(-depth * .25, depth * .25)))
        x += rnd.uniform(wmin, wmax)
    pts.append((x, y))
    edge = f"M{f(pts[0][0])},{f(pts[0][1])}"
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        r = (x1 - x0) / 2 * rnd.uniform(1.02, 1.25)
        edge += f" A{f(r)},{f(depth * rnd.uniform(.8, 1.2))} 0 0 0 {f(x1)},{f(y1)}"
    body = edge + f" L{f(pts[-1][0])},{top} L{f(pts[0][0])},{top} Z"
    return edge, body


def hanging(y, wmin, wmax, depth, seed, fill, line, lines=4, gap=20, sw=4, op=.8, rim=None, rim_w=5):
    edge, body = lobes(y, wmin, wmax, depth, seed)
    out = f'<path d="{body}" fill="{fill}" filter="url(#paper)"/>'
    for k in range(1, lines + 1):
        o = op * (1 - (k - 1) / (lines + 1))
        out += (f'<path d="{edge}" fill="none" stroke="{line}" stroke-width="{sw}" stroke-linecap="round" '
                f'opacity="{f(o)}" transform="translate({(k % 2) * 12} {-k * gap})"/>')
    if rim:
        out += f'<path d="{edge}" fill="none" stroke="{rim}" stroke-width="{rim_w}" stroke-linecap="round"/>'
    return out


layers = []

# L0 — the new open sky: stepped luminous strips, brightest at the centre of the horizon
sky = bg(P["night"])
sky += band(250, 900, P["tealdeep"])
sky += band(330, 840, P["teal"])
sky += band(395, 790, P["aqua"])
sky += band(450, 720, P["mint"])
sky += band(500, 655, P["cream"])
lens = "M180,578 Q960,452 1740,578 Q960,704 180,578 Z"
sky += (f'<radialGradient id="s02g"><stop offset=".35" stop-color="{P["white"]}"/>'
        f'<stop offset="1" stop-color="{P["white"]}" stop-opacity="0"/></radialGradient>'
        f'<g filter="url(#stipple)"><ellipse cx="960" cy="578" rx="980" ry="150" fill="url(#s02g)"/></g>'
        f'<path d="{lens}" fill="{P["white"]}" opacity=".9"/>')
layers.append(layer("L0-sky", 0.0, sky))

# L1..L3 — the waters above: heavy hanging lobes, nearest = highest and darkest
far, _ = canopy(398, 12, 150, 41, P["teal"], P["aqua"], lines=4, gap=11, sw=2, op=.6, rim=P["mint"], rim_w=3)
layers.append(layer("L1-above-far", 0.15, far))

mid = hanging(318, 150, 260, 52, 42, "#17496A", P["teal"], lines=5, gap=17, sw=3, op=.75, rim=P["aqua"], rim_w=4)
layers.append(layer("L2-above-mid", 0.3, mid))

near = hanging(196, 260, 420, 86, 43, P["indigo"], P["violet"], lines=5, gap=24, sw=5, op=.9, rim=P["aqua"], rim_w=6)
near += hanging(70, 300, 520, 90, 44, P["night"], P["indigo"], lines=3, gap=26, sw=5, op=.9, rim=P["teal"], rim_w=5)
layers.append(layer("L3-above-near", 0.55, near))

# L4 — light ribbons crossing the expanse
rnd = random.Random(7)
st = ""
for i in range(16):
    y = rnd.uniform(400, 720)
    x0 = rnd.uniform(-200, 1700)
    L = rnd.uniform(260, 760)
    h = rnd.uniform(4, 12)
    c = rnd.choice([P["rose"], P["sun"], P["aqua"], P["pink"], P["saffron"]])
    st += (f'<path d="M{f(x0)},{f(y)} Q{f(x0 + L / 2)},{f(y - h)} {f(x0 + L)},{f(y)} Q{f(x0 + L / 2)},{f(y + h)} {f(x0)},{f(y)} Z" '
           f'fill="{c}" opacity="{f(rnd.uniform(.45, .8))}"/>')
layers.append(layer("L4-streaks", 0.1, st))

# L5 — far sea, bright with the sky it reflects
sea = swell(758, 10, 140, 3, "#1B6B73", P["mint"], lines=5, gap=12, sw=2, op=.55, crest=P["cream"], crest_w=3)
rnd = random.Random(12)
for i in range(120):
    y = 752 + rnd.random() ** 1.4 * 110
    x = rnd.uniform(-160, 2080)
    w = rnd.uniform(18, 90)
    c = rnd.choice([P["cream"], P["white"], P["mint"], P["rose"]])
    sea += f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(3 + (y - 752) / 40)}" rx="3" fill="{c}" opacity="{f(.3 + .5 * rnd.random())}"/>'
layers.append(layer("L5-sea-far", 0.3, sea))

# LT — the thread runs like a horizon through the open sky
td = smooth([(-160, 540), (200, 562), (520, 522), (860, 574), (1180, 540), (1500, 590), (1800, 566), (2080, 600)])
layers.append(layer("LT-thread", 0.45, thread(td)))

# L6/L7 — the sea below, mirroring the waters above
mid_sea = swell(865, 26, 230, 6, "#0F4E5A", P["aqua"], lines=6, gap=18, sw=3, op=.55, crest=P["mint"], crest_w=4)
layers.append(layer("L6-sea-mid", 0.6, mid_sea))

near_sea = swell(1005, 48, 380, 12, "#082C3A", "#16566A", lines=4, gap=22, sw=5, op=1, crest=P["aqua"], crest_w=6)
near_sea += spray(smooth(swell_pts(1005, 48, 380, 12)) + " L2100,1120 L-300,1120 Z", P["aqua"], fade="down", opacity=.25)
layers.append(layer("L7-sea-near", 1.0, near_sea))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s02-sky.svg")
write(out, svg(layers, extra_defs=spray_defs(), title="Waters above, waters below, and the sky between"))
