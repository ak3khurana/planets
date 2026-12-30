"""Scene 08 — "On the seventh day God rested" (Genesis 2:1-3).
Finished, peaceful, holy.  Dusk over a perfectly still lake that mirrors the
sky; an arch of soft light above the horizon like the glow of a throne room
(no figure); the completed garden; a lion curled asleep, a deer lying down,
birds settled on a branch.  The whole picture is framed by a woven "loom
border" with one small motif for each day — the work is complete.  The thread
runs along the far edge of the lake and ties a small knot on the right.

Layers and suggested film motion:
  L0-sky     (0.02)  banded dusk + first stars — stars fade in one by one.
  L1-glow    (0.05)  arch of light — breathes (scale 1.00→1.04 about 960,612), rays turn ~1°.
  L2-hills   (0.15)  far hills — near static.
  L3-lake    (0.25)  mirror lake — almost still; shimmer lines slide 10 px sideways, slowly.
  L4-trees   (0.4)   garden trees on both banks — slow parallax drift.
  L5-banks   (0.6)   near shore and grass — parallax.
  L6-animals (0.7)   sleeping lion + resting deer — lion's side rises/falls 3 px (breathing, 4 s).
  L7-branch  (0.85)  overhanging branch with three sleeping birds — sways ±0.6° about its root (-160,180).
  L8-front   (1.0)   foreground grasses and flowers — strongest parallax, slight sway.
  L9-border  (0)     woven loom border + dark mat — lock to the camera (no parallax);
                     the shot ends by pulling back so the border "closes" the tapestry.
  LT-thread  (0.5)   on top of everything: draws on left→right along the horizon,
                     then the knot tightens (last 1 s).
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

CX, HZ = 960, 612          # centre, horizon
IN = (196, 86, 1724, 994)  # inner window of the loom border (x0, y0, x1, y1)
BW = 56                    # border band width
layers = []


def rect(x0, y0, x1, y1, fill, extra=""):
    return f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(x1 - x0)}" height="{f(y1 - y0)}" fill="{fill}"{extra}/>'


# ---------- L0 sky: dusk bands with sprayed (riso) transitions ----------
X0, X1, Y0 = -160, 2080, -100
sky = rect(X0, Y0, X1, HZ + 40, P["night"])
for (yb, c) in [(170, P["indigo"]), (290, P["violet"]), (390, P["pink"]), (470, P["coral"]), (530, P["saffron"]), (580, P["sun"])]:
    sky += rect(X0, yb, X1, HZ + 40, c)
    sky += spray(f"M{X0},{yb - 90} L{X1},{yb - 90} L{X1},{yb + 2} L{X0},{yb + 2} Z", c, fade="up", opacity=1)
sky += starfield(140, 8, box=(X0, Y0, X1 - X0, 360), rmin=1.2, rmax=3.4, colors=(P["cream"], P["white"], P["rose"]),
                 sparkle=.07, avoid=lambda x, y: (x - CX) ** 2 + (y - HZ) ** 2 < 470 ** 2 or y > 300 + abs(x - CX) * .05)
# a thin evening crescent: the lesser light, made on Day 4
sky += (f'<circle cx="1490" cy="190" r="38" fill="{P["cream"]}"/><circle cx="1506" cy="178" r="34" fill="{P["indigo"]}"/>')
layers.append(layer("L0-sky", 0.02, sky))

def parch(cx, hw, ya, base=HZ + 2):
    """Pointed arch standing on the horizon (rhymes with the mandorla of Day 1 and the arch of Day 6)."""
    ys = base - (base - ya) * .32
    h = ys - ya
    return (f"M{f(cx - hw)},{f(base)} L{f(cx - hw)},{f(ys)} C{f(cx - hw)},{f(ys - h * .55)} {f(cx - hw * .38)},{f(ya + h * .18)} {f(cx)},{f(ya)} "
            f"C{f(cx + hw * .38)},{f(ya + h * .18)} {f(cx + hw)},{f(ys - h * .55)} {f(cx + hw)},{f(ys)} L{f(cx + hw)},{f(base)} Z")


GLORY = [(330, 70, P["rose"], .5), (265, 150, P["saffron"], .65), (200, 230, P["sun"], .8), (138, 310, P["cream"], .92), (76, 380, P["white"], 1)]

# ---------- L1 glow: an arch of light over the horizon (throne-room glow, no figure) ----------
gl = radial_spray(CX, HZ, 640, P["rose"], inner=.1, opacity=.55, gid="s08a")
rnd = random.Random(3)
for i in range(40):
    a = -180 + 4.5 * i + rnd.uniform(-1.5, 1.5)
    if not -176 < a < -4:
        continue
    gl += (f'<path d="{blade(rnd.uniform(520, 820), rnd.uniform(18, 40))}" fill="{rnd.choice([P["cream"], P["sun"], P["rose"]])}" '
           f'opacity="{f(rnd.uniform(.12, .3))}" transform="translate({CX} {HZ}) rotate({f(a)})" style="mix-blend-mode:screen"/>')
for (hw, ya, c, o) in GLORY:
    gl += f'<path d="{parch(CX, hw, ya)}" fill="{c}" opacity="{o}"/>'
gl += radial_spray(CX, HZ - 120, 220, P["white"], inner=.3, opacity=.8, gid="s08b")
layers.append(layer("L1-glow", 0.05, gl, origin=(CX, HZ)))

# ---------- L2 far hills on both sides, leaving the light open ----------
hills = ""
for side in (-1, 1):
    pts = []
    for k in range(9):
        x = CX + side * (430 + k * 170)
        pts.append((x, HZ - [30, 70, 110, 90, 140, 120, 160, 150, 170][k] * random.Random(k + side).uniform(.8, 1.1)))
    pts = [(CX + side * 360, HZ + 4)] + pts
    d = smooth(pts) + f" L{CX + side * 1900},{HZ + 60} L{CX + side * 360},{HZ + 60} Z"
    hills += f'<path d="{d}" fill="{P["plum"]}" filter="url(#paper)"/>'
    hills += f'<path d="{smooth(pts)}" fill="none" stroke="{P["coral"]}" stroke-width="4" opacity=".7"/>'
layers.append(layer("L2-hills", 0.15, hills))

# ---------- L3 the still lake mirroring the sky ----------
lake = rect(X0, HZ, X1, 1180, P["night"])
for (yb, c) in [(HZ, P["sun"]), (HZ + 26, P["saffron"]), (HZ + 60, P["coral"]), (HZ + 100, P["pink"]), (HZ + 150, P["violet"]), (HZ + 220, P["indigo"])]:
    pass
bands = [(HZ, P["sun"]), (HZ + 24, P["saffron"]), (HZ + 56, P["coral"]), (HZ + 96, P["pink"]), (HZ + 146, P["violet"]), (HZ + 214, P["indigo"])]
for i, (yb, c) in enumerate(bands):
    lake += rect(X0, yb, X1, 1180 if i == len(bands) - 1 else bands[i + 1][0] + 30, c)
for i, (yb, c) in enumerate(bands[1:], 1):
    lake += spray(f"M{X0},{yb} L{X1},{yb} L{X1},{yb + 60} L{X0},{yb + 60} Z", bands[i - 1][1], fade="down", opacity=.9)
# reflected arch of light, a little dimmer
for (hw, ya, c, o) in GLORY:
    lake += f'<path d="{parch(CX, hw, ya)}" fill="{c}" opacity="{f(o * .6)}" transform="translate(0 {2 * HZ + 4}) scale(1 -1)"/>'
# still-water lines (very calm: long, thin, few)
rnd = random.Random(14)
for i in range(46):
    y = HZ + 8 + (i / 46) ** 1.4 * 300
    x = CX + rnd.uniform(-700, 700)
    w = rnd.uniform(60, 260)
    lake += f'<rect x="{f(x - w / 2)}" y="{f(y)}" width="{f(w)}" height="{f(2 + (y - HZ) / 120)}" rx="2" fill="{rnd.choice([P["cream"], P["white"], P["rose"]])}" opacity="{f(rnd.uniform(.25, .6))}"/>'
lake += f'<rect x="{X0}" y="{HZ - 1}" width="{X1 - X0}" height="3" fill="{P["white"]}" opacity=".8"/>'
layers.append(layer("L3-lake", 0.25, lake))


# ---------- L4 garden trees on both banks ----------
def round_tree(x, base, r, fill, rim, seed, fruit=None):
    rnd = random.Random(seed)
    out = f'<path d="M{x - 9},{base} C{x - 6},{base - r * .8} {x - 4},{base - r * 1.2} {x},{base - r * 1.4} C{x + 4},{base - r * 1.2} {x + 6},{base - r * .8} {x + 9},{base} Z" fill="#20141E"/>'
    pts = [(x + r * math.cos(t) * rnd.uniform(.9, 1.08), base - r * 1.55 + r * math.sin(t) * rnd.uniform(.85, 1.05) * .9)
           for t in [i * math.tau / 11 for i in range(11)]]
    d = smooth(pts, closed=True)
    out += f'<path d="{d}" fill="{fill}" filter="url(#paper)"/>'
    out += f'<clipPath id="ct{seed}"><path d="{d}"/></clipPath><g clip-path="url(#ct{seed})">'
    for k in range(int(r / 7)):
        lx, ly = x + rnd.uniform(-r, r), base - r * 1.55 + rnd.uniform(-r, r)
        out += f'<path d="{blade(rnd.uniform(16, 26), 8)}" fill="{rim}" opacity=".35" transform="translate({f(lx)} {f(ly)}) rotate({f(rnd.uniform(-60, -20))})"/>'
    out += "</g>"
    rim_side = 1 if x < CX else -1  # light comes from the glow in the middle
    out += f'<path d="{d}" fill="none" stroke="{rim}" stroke-width="7" opacity=".8" clip-path="url(#ct{seed})" transform="translate({-rim_side * 5} 4)"/>'
    if fruit:
        for k in range(6):
            fx, fy = x + rnd.uniform(-r * .7, r * .7), base - r * 1.55 + rnd.uniform(-r * .6, r * .6)
            out += f'<circle cx="{f(fx)}" cy="{f(fy)}" r="9" fill="{fruit}"/>'
    return out


def cypress(x, base, h, fill, rim):
    d = f"M{x},{base - h} C{x + h * .16},{base - h * .7} {x + h * .14},{base - h * .15} {x + 4},{base} L{x - 4},{base} C{x - h * .14},{base - h * .15} {x - h * .16},{base - h * .7} {x},{base - h} Z"
    side = 1 if x < CX else -1
    return (f'<path d="{d}" fill="{fill}" filter="url(#paper)"/>'
            f'<path d="{d}" fill="none" stroke="{rim}" stroke-width="5" opacity=".7" transform="translate({-side * 4} 3)"/>')


def palm(x, base, h, lean, fill, rim):
    tx, ty = x + lean, base - h
    out = f'<path d="M{x - 10},{base} Q{x + lean * .2},{base - h * .5} {tx - 5},{ty} L{tx + 5},{ty} Q{x + lean * .3 + 8},{base - h * .5} {x + 10},{base} Z" fill="#2A1A24"/>'
    for k in range(7):
        a = -170 + k * 27
        out += f'<path d="{blade(h * .42, 30, bend=-.08)}" fill="{fill}" transform="translate({tx} {ty}) rotate({a})" filter="url(#paper)"/>'
        out += f'<path d="M0,0 L{h * .4},0" stroke="{rim}" stroke-width="3" opacity=".6" transform="translate({tx} {ty}) rotate({a})"/>'
    return out


trees = ""
trees += cypress(250, HZ + 40, 330, P["tealdeep"], P["coral"]) + cypress(1680, HZ + 40, 360, P["tealdeep"], P["coral"])
trees += round_tree(390, HZ + 50, 150, P["moss"], P["rose"], 1, fruit=P["saffron"])
trees += palm(560, HZ + 40, 300, 40, "#1F5A4C", P["sun"])
trees += round_tree(1540, HZ + 50, 160, P["moss"], P["rose"], 2, fruit=P["flame"])
trees += palm(1370, HZ + 40, 280, -36, "#1F5A4C", P["sun"])
trees += round_tree(140, HZ + 70, 120, "#16403A", P["coral"], 3)
trees += round_tree(1800, HZ + 70, 130, "#16403A", P["coral"], 4)
layers.append(layer("L4-trees", 0.4, trees))

# ---------- L5 near shore ----------
shore_pts = [(-160, 660), (200, 700), (420, 790), (690, 880), (960, 905), (1230, 880), (1500, 790), (1720, 700), (2080, 660)]
shore = smooth(shore_pts) + " L2080,1180 L-160,1180 Z"
banks = f'<path d="{shore}" fill="#1E3B34" filter="url(#paper)"/>'
banks += f'<path d="{smooth(shore_pts)}" fill="none" stroke="{P["rose"]}" stroke-width="6" opacity=".75"/>'
for k in range(1, 6):
    banks += f'<path d="{smooth([(x, y + k * 26) for x, y in shore_pts])}" fill="none" stroke="#2C5446" stroke-width="4" opacity="{f(.9 - k * .12)}"/>'
banks += spray(shore, P["night"], fade="up", opacity=.6)
layers.append(layer("L5-banks", 0.6, banks))


# ---------- L6 the resting animals ----------
def lion(x, y, s):
    o = f'<g transform="translate({x} {y}) scale({s})" filter="url(#paper)">'
    # tail curled around the front
    o += f'<path d="M-150,40 C-210,90 -120,120 20,108 C70,104 100,96 118,86" fill="none" stroke="#C9772A" stroke-width="16" stroke-linecap="round"/>'
    o += f'<path d="{blade(46, 30)}" fill="{P["flame"]}" transform="translate(112 88) rotate(-20)"/>'
    # body and haunch
    o += f'<ellipse cx="-10" cy="24" rx="170" ry="72" fill="{P["saffron"]}"/>'
    o += f'<ellipse cx="-110" cy="18" rx="80" ry="66" fill="#E08A2E"/>'
    o += f'<path d="M-170,0 C-120,-58 40,-62 120,-22" fill="none" stroke="{P["sun"]}" stroke-width="9" stroke-linecap="round" opacity=".9"/>'
    o += f'<path d="M-160,70 C-60,100 60,100 130,70" fill="none" stroke="#B5621F" stroke-width="7" stroke-linecap="round" opacity=".6"/>'
    # mane: three rings of petals, like a sunflower
    rnd = random.Random(5)
    for (R, c, n) in [(98, P["clay"], 18), (84, P["flame"], 16), (70, "#D2722A", 14)]:
        for k in range(n):
            a = k * 360 / n + rnd.uniform(-4, 4)
            o += f'<path d="{blade(R, 40)}" fill="{c}" transform="translate(140 -8) rotate({f(a)})"/>'
    # ears, head, paws
    o += f'<circle cx="112" cy="-54" r="16" fill="{P["saffron"]}"/><circle cx="172" cy="-52" r="16" fill="{P["saffron"]}"/>'
    o += f'<circle cx="142" cy="-6" r="56" fill="#F5B451"/>'
    o += f'<ellipse cx="142" cy="18" rx="32" ry="24" fill="{P["sand"]}"/>'
    o += f'<ellipse cx="110" cy="66" rx="44" ry="20" fill="#F5B451"/><ellipse cx="172" cy="70" rx="44" ry="20" fill="{P["sand"]}"/>'
    o += "".join(f'<path d="M{px},{py} l0,12" stroke="#B5621F" stroke-width="3" stroke-linecap="round"/>' for px, py in [(196, 64), (206, 64), (134, 60), (144, 60)])
    # sleeping face: closed eyes, nose, gentle mouth
    o += f'<path d="M112,-14 q12,10 24,0 M150,-14 q12,10 24,0" fill="none" stroke="#5A2A14" stroke-width="5" stroke-linecap="round"/>'
    o += f'<path d="M132,6 L152,6 L142,18 Z" fill="{P["plum"]}"/>'
    o += f'<path d="M142,18 q-8,10 -16,4 M142,18 q8,10 16,4" fill="none" stroke="#5A2A14" stroke-width="3.5" stroke-linecap="round"/>'
    return o + "</g>"


def deer(x, y, s):
    """Lying down, facing left (toward the lake and the light)."""
    o = f'<g transform="translate({x} {y}) scale({s})" filter="url(#paper)">'
    o += f'<ellipse cx="20" cy="30" rx="140" ry="58" fill="{P["clay"]}"/>'
    o += f'<path d="M-110,52 C-60,90 80,92 150,60" fill="none" stroke="{P["sand"]}" stroke-width="16" stroke-linecap="round"/>'
    o += f'<ellipse cx="96" cy="28" rx="62" ry="52" fill="#A5552F"/>'
    o += f'<path d="M150,10 q22,-8 26,8" fill="{P["cream"]}"/>'
    # folded legs
    o += f'<rect x="-120" y="64" width="90" height="20" rx="10" fill="#9C4C2A"/><rect x="40" y="70" width="80" height="18" rx="9" fill="#9C4C2A"/>'
    o += f'<rect x="-136" y="68" width="18" height="12" rx="5" fill="#3A2018"/>'
    # neck and head
    o += f'<path d="M-50,20 C-86,-10 -96,-44 -100,-78 L-50,-86 C-46,-50 -26,-14 0,6 Z" fill="{P["clay"]}"/>'
    o += f'<path d="M-92,-74 C-86,-44 -66,-12 -36,10" fill="none" stroke="{P["sand"]}" stroke-width="12" stroke-linecap="round" opacity=".8"/>'
    o += f'<path d="M-46,-92 C-50,-136 -118,-150 -170,-104 C-184,-88 -170,-70 -152,-70 C-116,-70 -66,-62 -48,-74 Z" fill="#C4703F"/>'
    o += f'<path d="M-150,-90 C-140,-76 -110,-72 -70,-78" fill="none" stroke="{P["sand"]}" stroke-width="8" stroke-linecap="round" opacity=".7"/>'
    o += f'<ellipse cx="-168" cy="-92" rx="12" ry="9" fill="#2A1612"/>'
    o += f'<path d="{blade(78, 30)}" fill="{P["clay"]}" transform="translate(-64 -118) rotate(-62)"/>'
    o += f'<path d="{blade(74, 28)}" fill="#9C4C2A" transform="translate(-54 -110) rotate(-28)"/>'
    o += f'<path d="{blade(50, 13)}" fill="{P["rose"]}" opacity=".7" transform="translate(-62 -122) rotate(-62)"/>'
    o += f'<path d="M-112,-104 q-11,9 -22,0" fill="none" stroke="#2A1612" stroke-width="4.5" stroke-linecap="round"/>'
    # fawn spots along the back
    rnd = random.Random(9)
    for k in range(16):
        sx, sy = rnd.uniform(-80, 130), rnd.uniform(-10, 20)
        o += f'<ellipse cx="{f(sx)}" cy="{f(sy)}" rx="7" ry="5" fill="{P["cream"]}" opacity=".85"/>'
    return o + "</g>"


animals = lion(450, 880, 1.0) + deer(1470, 860, 1.0)
layers.append(layer("L6-animals", 0.7, animals))


# ---------- L7 the overhanging branch with three sleeping birds ----------
def bird(x, y, s, body, wing, flip=1):
    o = f'<g transform="translate({x} {y}) scale({flip * s} {s})">'
    o += f'<path d="M-30,6 L-62,22 L-56,4 Z" fill="{wing}"/>'                        # tail
    o += f'<ellipse cx="0" cy="0" rx="32" ry="26" fill="{body}"/>'
    o += f'<path d="M-24,-6 C-6,-18 18,-10 22,6 C8,16 -12,14 -24,-6 Z" fill="{wing}"/>'  # wing
    o += f'<circle cx="22" cy="-18" r="16" fill="{body}"/>'                            # head, tucked low
    o += f'<path d="M36,-18 l10,4 l-10,4 Z" fill="{P["saffron"]}"/>'
    o += f'<path d="M20,-20 q5,4 10,0" fill="none" stroke="#1A0F0C" stroke-width="3" stroke-linecap="round"/>'
    o += f'<path d="M-6,24 l0,10 M8,24 l0,10" stroke="#3A2418" stroke-width="3"/>'
    return o + "</g>"


br = f'<path d="M-160,158 C60,176 260,238 520,292 C560,300 600,306 640,310 L640,314 C600,312 560,310 520,306 C260,262 60,206 -160,190 Z" fill="#24161E" filter="url(#paper)"/>'
br += f'<path d="M-160,166 C60,186 260,246 520,296" fill="none" stroke="{P["coral"]}" stroke-width="4" opacity=".6"/>'
rnd = random.Random(21)
for k in range(24):
    t = k / 23
    bx, by = -120 + t * 770, 172 + t * 140
    for sgn in (-1, 1):
        br += f'<path d="{blade(rnd.uniform(60, 90), 24)}" fill="{rnd.choice([P["moss"], "#1F5A4C", P["leaf"]])}" transform="translate({f(bx)} {f(by)}) rotate({f(sgn * rnd.uniform(40, 120) + 10)})" filter="url(#paper)"/>'
br += bird(330, 228, 1.0, P["pink"], P["violet"]) + bird(420, 248, .9, P["aqua"], P["tealdeep"]) + bird(500, 268, 1.05, P["sun"], P["flame"], flip=-1)
layers.append(layer("L7-branch", 0.85, br, origin=(-160, 170)))

# ---------- L8 foreground grasses and flowers ----------
fr = ""
rnd = random.Random(31)
for k in range(90):
    x = rnd.uniform(-160, 2080)
    if 700 < x < 1220 and rnd.random() < .6:
        continue
    h = rnd.uniform(90, 200)
    fr += f'<path d="{blade(h, 14, bend=rnd.uniform(-.1, .1))}" fill="{rnd.choice(["#14302A", "#1E4A3C", P["moss"]])}" transform="translate({f(x)} 1060) rotate({f(-90 + rnd.uniform(-25, 25))})"/>'
for k in range(16):
    x = rnd.choice([rnd.uniform(-100, 680), rnd.uniform(1260, 2000)])
    y = rnd.uniform(960, 1030)
    c = rnd.choice([P["rose"], P["cream"], P["sun"], P["pink"]])
    fr += f'<path d="M{f(x)},1080 Q{f(x + 6)},{f(y + 40)} {f(x)},{f(y)}" stroke="#1E4A3C" stroke-width="4" fill="none"/>'
    fr += "".join(f'<ellipse cx="{f(x)}" cy="{f(y - 9)}" rx="7" ry="11" fill="{c}" transform="rotate({p * 72} {f(x)} {f(y)})"/>' for p in range(5))
    fr += f'<circle cx="{f(x)}" cy="{f(y)}" r="5" fill="{P["saffron"]}"/>'
layers.append(layer("L8-front", 1.0, fr))

# ---------- L9 the loom border: one motif for each day of creation ----------
def motif(k, cx, cy, c):
    if k == 0:  # light
        return f'<path d="{star4(cx, cy, 17)}" fill="{c}"/>'
    if k == 1:  # waters above and below
        return (f'<path d="M{cx - 16},{cy - 3} a8,8 0 0 1 16,0 a8,8 0 0 1 16,0 M{cx - 16},{cy + 9} a8,8 0 0 1 16,0 a8,8 0 0 1 16,0" '
                f'fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round"/>')
    if k == 2:  # seed-bearing plants
        return (f'<path d="{blade(30, 14)}" fill="{c}" transform="translate({cx - 10} {cy + 10}) rotate(-50)"/>'
                f'<circle cx="{cx + 9}" cy="{cy + 8}" r="4.5" fill="{c}"/>')
    if k == 3:  # sun, moon and stars
        return f'<circle cx="{cx}" cy="{cy}" r="11" fill="{c}"/><circle cx="{cx}" cy="{cy}" r="16" fill="none" stroke="{c}" stroke-width="2.5" stroke-dasharray="3 4"/>'
    if k == 4:  # fish and birds
        return f'<path d="M{cx - 16},{cy} Q{cx - 2},{cy - 13} {cx + 10},{cy} Q{cx - 2},{cy + 13} {cx - 16},{cy} Z M{cx + 8},{cy} L{cx + 18},{cy - 9} L{cx + 18},{cy + 9} Z" fill="{c}"/>'
    if k == 5:  # creatures, and people in God's image
        return f'<path d="M{cx},{cy - 17} L{cx + 15},{cy} L{cx},{cy + 17} L{cx - 15},{cy} Z" fill="{c}"/><circle cx="{cx}" cy="{cy}" r="5" fill="{P["ink"]}"/>'
    return f'<path d="M{cx - 15},{cy + 13} L{cx - 15},{cy} A15,15 0 0 1 {cx + 15},{cy} L{cx + 15},{cy + 13}" fill="none" stroke="{c}" stroke-width="4"/><circle cx="{cx}" cy="{cy + 2}" r="4" fill="{c}"/>'


MCOL = [P["sun"], P["aqua"], P["spring"], P["saffron"], P["pink"], P["coral"], P["cream"]]
x0, y0, x1, y1 = IN
bd = ""
# dark woven mat outside the tapestry (warp and weft lines)
mat = f"M-160,-100 L2080,-100 L2080,1180 L-160,1180 Z M{x0 - BW},{y0 - BW} L{x0 - BW},{y1 + BW} L{x1 + BW},{y1 + BW} L{x1 + BW},{y0 - BW} Z"
bd += f'<path d="{mat}" fill="{P["ink"]}" fill-rule="evenodd"/>'
bd += f'<clipPath id="cmat"><path d="{mat}" fill-rule="evenodd"/></clipPath><g clip-path="url(#cmat)" opacity=".5">'
bd += "".join(f'<path d="M{x},-100 L{x},1180" stroke="{P["night"]}" stroke-width="3"/>' for x in range(-160, 2080, 9))
bd += "".join(f'<path d="M-160,{y} L2080,{y}" stroke="{P["indigo"]}" stroke-width="2" opacity=".6"/>' for y in range(-100, 1180, 12))
bd += "</g>"
# the band itself
band = f"M{x0 - BW},{y0 - BW} L{x1 + BW},{y0 - BW} L{x1 + BW},{y1 + BW} L{x0 - BW},{y1 + BW} Z M{x0},{y0} L{x0},{y1} L{x1},{y1} L{x1},{y0} Z"
bd += f'<path d="{band}" fill="{P["plum"]}" fill-rule="evenodd" filter="url(#paper)"/>'
bd += f'<clipPath id="cband"><path d="{band}" fill-rule="evenodd"/></clipPath><g clip-path="url(#cband)" opacity=".35">'
bd += "".join(f'<path d="M{x},-100 l1300,1300" stroke="{P["violet"]}" stroke-width="2"/>' for x in range(-1400, 2080, 8))
bd += "</g>"
for (a, b) in [(4, P["gold"]), (BW - 4, P["gold"])]:
    bd += f'<rect x="{x0 - BW + a}" y="{y0 - BW + a}" width="{x1 - x0 + 2 * BW - 2 * a}" height="{y1 - y0 + 2 * BW - 2 * a}" fill="none" stroke="{b}" stroke-width="3"/>'
k = 0
for (ax, ay, bx, by) in [(x0, y0 - BW / 2, x1, y0 - BW / 2), (x1 + BW / 2, y0, x1 + BW / 2, y1),
                         (x1, y1 + BW / 2, x0, y1 + BW / 2), (x0 - BW / 2, y1, x0 - BW / 2, y0)]:
    L = math.hypot(bx - ax, by - ay)
    n = round(L / 58)
    for i in range(n):
        t = (i + .5) / n
        cx, cy = ax + (bx - ax) * t, ay + (by - ay) * t
        bd += motif(k % 7, cx, cy, MCOL[k % 7])
        if i < n - 1:
            t2 = (i + 1) / n
            bd += f'<circle cx="{f(ax + (bx - ax) * t2)}" cy="{f(ay + (by - ay) * t2)}" r="3" fill="{P["gold_hi"]}" opacity=".8"/>'
        k += 1
for (cx, cy) in [(x0 - BW / 2, y0 - BW / 2), (x1 + BW / 2, y0 - BW / 2), (x1 + BW / 2, y1 + BW / 2), (x0 - BW / 2, y1 + BW / 2)]:
    bd += f'<rect x="{cx - BW / 2 + 4}" y="{cy - BW / 2 + 4}" width="{BW - 8}" height="{BW - 8}" fill="{P["ink"]}"/>'
    for p in range(8):
        bd += f'<path d="{blade(20, 9)}" fill="{P["gold"] if p % 2 else P["rose"]}" transform="translate({cx} {cy}) rotate({p * 45})"/>'
    bd += f'<circle cx="{cx}" cy="{cy}" r="5" fill="{P["white"]}"/>'
layers.append(layer("L9-border", 0, bd))

# ---------- LT the thread: along the far edge of the lake, a small knot on the right ----------
td = smooth([(-160, 560), (120, 572), (330, 606), (620, 618), (960, 616), (1240, 620), (1390, 610), (1462, 566),
             (1522, 604), (1478, 648), (1438, 606), (1500, 584), (1640, 612), (1860, 604), (2080, 600)])
layers.append(layer("LT-thread", 0.5, thread(td)))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s08-rest.svg")
write(out, svg(layers, extra_defs=spray_defs(), title="On the seventh day God rested"))
