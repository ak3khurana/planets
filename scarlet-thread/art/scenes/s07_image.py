"""Scene 07 — "Let Us make man in Our image… male and female He created them"
(Genesis 1:26-28).  The first man and woman, shoulders-up, facing each other in
profile with wonder and quiet joy, inside a pointed garden arch of fig and
olive.  Golden light falls on them from above: God's blessing, never a figure
of God.  The gold thread loops around both heads like an embrace.

Layers and suggested film motion:
  L0-garden  (0.02)  shadowed garden outside the arch — static.
  L1-glory   (0.05)  nested arches of light + falling rays — rays turn ~2° and
                      the whole layer breathes (scale 1.00→1.03 about 960,0).
  L2-far     (0.25)  distant hills and round trees of Eden — slow drift right.
  LT-thread  (0.48)  the loop around both heads — draw on left→right (≈4 s).
  L3-man     (0.5)   the man — tiny breathing rise (translateY 0→-4 px, 3 s loop).
  L4-woman   (0.5)   the woman — same breathing, half a beat later.
  L5-motes   (0.6)   seeds/sparkles in the light — float upward 40 px, twinkle.
  L6-arch    (0.8)   fig-and-olive arch — gentle parallax; leaves sway ±1°.
  L7-front   (1.0)   leaves before the shoulders — strongest parallax; start the
                      shot pushed in 6% and slowly pull back to reveal the arch.
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

CX = 960
SKIN_M, SKIN_W, LIT, SHADOW = "#8A5A3C", "#A86B45", "#C48A5E", "#5A3826"
HAIR_M, HAIR_W, EYE = "#1C1210", "#24130F", "#1A0F0C"


# ---------- helpers local to this scene ----------
def arch(cx, hw, ys, ya, bottom=1200):
    """Pointed (gothic) arch opening, springing at ys, apex at ya."""
    h = ys - ya
    return (f"M{f(cx - hw)},{bottom} L{f(cx - hw)},{f(ys)} "
            f"C{f(cx - hw)},{f(ys - h * .52)} {f(cx - hw * .4)},{f(ya + h * .2)} {f(cx)},{f(ya)} "
            f"C{f(cx + hw * .4)},{f(ya + h * .2)} {f(cx + hw)},{f(ys - h * .52)} {f(cx + hw)},{f(ys)} "
            f"L{f(cx + hw)},{bottom} Z")


def arch_points(cx, hw, ys, ya, n=40, bottom=1150):
    """Points (x, y, tangent-angle) along the arch edge, left foot -> apex -> right foot."""
    h = ys - ya
    out = []
    for i in range(10):  # left vertical
        y = bottom - (bottom - ys) * i / 10
        out.append((cx - hw, y, -90))
    p0, p1, p2, p3 = (cx - hw, ys), (cx - hw, ys - h * .52), (cx - hw * .4, ya + h * .2), (cx, ya)
    def bez(t, a, b, c, d):
        return tuple((1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k] for k in (0, 1))
    for i in range(n):
        t = i / n
        x, y = bez(t, p0, p1, p2, p3)
        x2, y2 = bez(min(1, t + .01), p0, p1, p2, p3)
        out.append((x, y, math.degrees(math.atan2(y2 - y, x2 - x))))
    left = list(out)
    for (x, y, a) in reversed(left):
        out.append((2 * cx - x, y, 180 - a))
    return out


def fig_leaf(L, seed):
    rnd = random.Random(seed)
    pts = []
    for i in range(61):
        th = -105 + 210 * i / 60
        r = L * (0.5 + 0.5 * max(0, math.cos(math.radians(9 * th))) ** 0.7) * (1 - 0.38 * (abs(th) / 105) ** 2)
        r *= rnd.uniform(.97, 1.03)
        pts.append((r * math.sin(math.radians(th)), -r * math.cos(math.radians(th))))
    d = "M0,0 " + " ".join(f"L{f(x)},{f(y)}" for x, y in pts) + " Z"
    veins = ""
    for th in (-80, -40, 0, 40, 80):
        r = L * .78 * (1 - 0.38 * (abs(th) / 105) ** 2)
        veins += f"M0,0 Q{f(r * .45 * math.sin(math.radians(th * .8)))},{f(-r * .5)} {f(r * math.sin(math.radians(th)))},{f(-r * math.cos(math.radians(th)))} "
    return d, veins


def leaf_el(x, y, ang, L, fill, vein, seed, shadow=True):
    d, v = fig_leaf(L, seed)
    fl = ' filter="url(#paper)"' if shadow else ""
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})"{fl}><path d="{d}" fill="{fill}"/>'
            f'<path d="{v}" fill="none" stroke="{vein}" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>')


def olive_sprig(x, y, ang, L, seed, leaf="#8FB07A", dark="#55764F", fruit="#3B1F4F"):
    rnd = random.Random(seed)
    out = f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})" filter="url(#paper)">'
    out += f'<path d="M0,0 Q{f(L * .5)},{f(-L * .08)} {f(L)},{f(-L * .02)}" fill="none" stroke="#4A3A2A" stroke-width="5" stroke-linecap="round"/>'
    n = int(L / 34)
    for i in range(n):
        t = (i + .6) / n
        px, py = L * t, -L * .06 * math.sin(math.pi * t)
        side = 1 if i % 2 else -1
        a = side * rnd.uniform(28, 48)
        c = leaf if rnd.random() > .4 else dark
        out += f'<path d="{blade(rnd.uniform(58, 80), 15)}" fill="{c}" transform="translate({f(px)} {f(py)}) rotate({f(a)})"/>'
        if rnd.random() < .45:
            out += (f'<ellipse cx="{f(px + 6)}" cy="{f(py + side * 16)}" rx="9" ry="12" fill="{fruit}"/>'
                    f'<circle cx="{f(px + 3)}" cy="{f(py + side * 16 - 4)}" r="3" fill="{P["rose"]}" opacity=".7"/>')
    return out + "</g>"


def fig_fruit(x, y, s, ang=0):
    d = f"M0,{-26 * s} C{14 * s},{-12 * s} {26 * s},{8 * s} {20 * s},{22 * s} C{14 * s},{34 * s} {-14 * s},{34 * s} {-20 * s},{22 * s} C{-26 * s},{8 * s} {-14 * s},{-12 * s} 0,{-26 * s} Z"
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})" filter="url(#paper)"><path d="{d}" fill="{P["violet"]}"/>'
            f'<path d="{d}" fill="{P["plum"]}" transform="translate({4 * s} {5 * s}) scale(.8)" opacity=".7"/>'
            f'<ellipse cx="{-8 * s}" cy="{2 * s}" rx="{5 * s}" ry="{9 * s}" fill="{P["rose"]}" opacity=".75"/>'
            f'<path d="M0,{-26 * s} l{3 * s},{-10 * s}" stroke="#4A3A2A" stroke-width="{4 * s}" stroke-linecap="round"/></g>')


def blossom(x, y, r, c=P["white"], mid=P["sun"]):
    out = f'<g transform="translate({f(x)} {f(y)})">'
    for k in range(5):
        out += f'<ellipse cx="0" cy="{f(-r * .55)}" rx="{f(r * .38)}" ry="{f(r * .55)}" fill="{c}" transform="rotate({k * 72})"/>'
    return out + f'<circle r="{f(r * .26)}" fill="{mid}"/></g>'


def bumpy(pts, amp, seed):
    rnd = random.Random(seed)
    area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    sgn = 1 if area > 0 else -1
    out = []
    for i in range(len(pts)):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % len(pts)]
        out.append((x0, y0))
        dx, dy = x1 - x0, y1 - y0
        ln = math.hypot(dx, dy) or 1
        nx, ny = dy / ln * sgn * -1, -dx / ln * sgn * -1
        a = amp * rnd.uniform(.6, 1.2)
        out.append(((x0 + x1) / 2 + nx * a, (y0 + y1) / 2 + ny * a))
    return out


def almond(x, y, w, h):
    return f"M{f(x - w / 2)},{f(y)} Q{f(x - w * .05)},{f(y - h)} {f(x + w / 2)},{f(y + h * .1)} Q{f(x)},{f(y + h * .8)} {f(x - w / 2)},{f(y)} Z"


# ---------- the two profiles (drawn facing right, origin = centre of skull) ----------
MAN = [(-40, 470), (-190, 425), (-205, 330), (-122, 268), (-80, 200), (-76, 120), (-114, 40), (-120, -60),
       (-82, -138), (0, -168), (70, -146), (100, -95), (106, -45), (100, -22), (114, 2), (142, 40), (134, 52),
       (112, 56), (117, 70), (108, 81), (114, 92), (102, 104), (110, 126), (92, 148), (52, 160), (40, 190),
       (52, 262), (172, 322), (232, 400), (200, 470)]
WOMAN = [(-30, 470), (-172, 432), (-184, 340), (-112, 285), (-72, 215), (-66, 130), (-104, 50), (-112, -50),
         (-78, -132), (0, -160), (66, -140), (94, -92), (100, -45), (95, -22), (106, 0), (127, 33), (121, 43),
         (104, 49), (111, 63), (102, 74), (109, 86), (97, 99), (101, 118), (82, 140), (46, 151), (36, 182),
         (46, 262), (152, 322), (212, 400), (190, 470)]


def person(sil_pts, skin, tag, hair_back, hair_front, extras, eye_xy, brow, lash=False, smile=None, lips=None, ear=True):
    sil = smooth(sil_pts, closed=True)
    out = hair_back
    out += f'<clipPath id="clip-{tag}"><path d="{sil}"/></clipPath>'
    out += f'<path d="{sil}" fill="{skin}" filter="url(#paper)"/>'
    out += f'<g clip-path="url(#clip-{tag})">'
    # cast shadow under the jaw and on the far side of the neck
    jaw = smooth([(118, 128), (60, 146), (0, 120), (-50, 100), (-110, 120), (-120, 330), (90, 330)], closed=True)
    out += spray(jaw, SHADOW, fade="down", opacity=.5)
    out += spray(smooth([(-200, 250), (-60, 230), (-40, 480), (-220, 480)], closed=True), SHADOW, fade="down", opacity=.35)
    # lit rim from the light above and in front
    out += f'<path d="{sil}" fill="none" stroke="{LIT}" stroke-width="18" mask="url(#m-g-fade-down)" opacity=".95"/>'
    out += f'<circle cx="{eye_xy[0] - 6}" cy="{eye_xy[1] + 40}" r="34" fill="{P["coral"]}" opacity="{.12 if skin == SKIN_M else .2}"/>'
    if lips:
        out += f'<ellipse cx="{lips[0]}" cy="{lips[1]}" rx="12" ry="15" fill="#A8483E" opacity=".55"/>'
    out += "</g>"
    if ear:
        out += f'<path d="M-2,-16 C-40,-22 -42,38 -4,30 C-18,22 -20,-4 -2,-16 Z" fill="{SHADOW}" opacity=".55"/>'
    ex, ey = eye_xy
    out += f'<path d="{almond(ex, ey, 36, 12)}" fill="{EYE}"/>'
    out += f'<circle cx="{ex + 5}" cy="{ey - 2}" r="2.8" fill="{P["cream"]}"/>'
    out += f'<path d="M{ex - 20},{ey - 6} Q{ex - 2},{ey - 15} {ex + 20},{ey - 3}" fill="none" stroke="{EYE}" stroke-width="3.5" stroke-linecap="round"/>'
    if lash:
        out += f'<path d="M{ex + 16},{ey - 5} q7,-3 12,-9 M{ex + 10},{ey - 8} q5,-4 8,-11" fill="none" stroke="{EYE}" stroke-width="3" stroke-linecap="round"/>'
    out += f'<path d="{brow}" fill="none" stroke="{HAIR_M}" stroke-width="7" stroke-linecap="round"/>'
    if smile:
        out += f'<path d="{smile}" fill="none" stroke="{SHADOW}" stroke-width="3.5" stroke-linecap="round"/>'
    out += hair_front + extras
    return out


# man's short curly hair and beard
man_hair = bumpy([(88, -116), (78, -158), (20, -192), (-60, -182), (-122, -130), (-146, -40), (-136, 40),
                  (-104, 96), (-74, 70), (-58, 20), (-34, -14), (4, -40), (34, -84), (66, -100)], 13, 3)
man_hair_d = smooth(man_hair, closed=True)
beard = bumpy([(2, 6), (22, 52), (56, 84), (88, 100), (104, 102), (122, 122), (118, 142), (98, 156), (60, 162),
               (14, 146), (-22, 118), (-36, 70), (-22, 22)], 5, 5)
beard_d = smooth(beard, closed=True)
rnd = random.Random(12)
curls = ""
for i in range(46):
    x, y = rnd.uniform(-130, 70), rnd.uniform(-180, 80)
    curls += f'<path d="M{f(x)},{f(y)} a8,8 0 1 1 10,6" fill="none" stroke="{rnd.choice(["#3A2A24", P["plum"], "#4E3A30"])}" stroke-width="4" stroke-linecap="round"/>'
bcurls = ""
for i in range(16):
    x, y = rnd.uniform(-20, 110), rnd.uniform(70, 155)
    bcurls += f'<path d="M{f(x)},{f(y)} a6,6 0 1 1 8,4" fill="none" stroke="#3A2A24" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>'
man_front = (f'<g filter="url(#paper)"><path d="{man_hair_d}" fill="{HAIR_M}"/></g>'
             f'<clipPath id="clip-mhair"><path d="{man_hair_d}"/></clipPath><g clip-path="url(#clip-mhair)">{curls}</g>'
             f'<path d="{man_hair_d}" fill="none" stroke="{P["saffron"]}" stroke-width="5" opacity=".55" mask="url(#m-g-fade-down)"/>'
             f'<path d="{beard_d}" fill="{HAIR_M}"/><clipPath id="clip-beard"><path d="{beard_d}"/></clipPath><g clip-path="url(#clip-beard)">{bcurls}</g>'
             f'<path d="M112,58 C102,64 88,64 78,60 C88,55 102,53 112,58 Z" fill="{HAIR_M}"/>')

# woman's long hair flowing down her back, with a blossom from the garden
w_hair_pts = [(86, -122), (60, -162), (0, -184), (-84, -168), (-142, -100), (-158, -10), (-170, 110), (-196, 250),
              (-232, 380), (-250, 500), (-110, 520), (-92, 380), (-70, 250), (-56, 150), (-40, 60), (-18, -20),
              (16, -78), (52, -108)]
w_hair_d = smooth(w_hair_pts, closed=True)
waves = ""
for k in range(9):
    x0 = -130 + k * 10
    c = [P["plum"], "#4A2A20", P["violet"]][k % 3]
    waves += (f'<path d="M{x0 + 60},{-150 + k * 6} C{x0 - 10},{-120} {x0 - 40},{-20} {x0 - 50},{60} '
              f'S{x0 - 60},{230} {x0 - 100},{360} S{x0 - 90},{440} {x0 - 120},{500}" fill="none" stroke="{c}" '
              f'stroke-width="{5 if k % 2 else 3}" stroke-linecap="round" opacity=".85"/>')
woman_back = (f'<g filter="url(#paper)"><path d="{w_hair_d}" fill="{HAIR_W}"/></g>'
              f'<clipPath id="clip-whair"><path d="{w_hair_d}"/></clipPath><g clip-path="url(#clip-whair)">{waves}</g>')
w_cap = smooth([(86, -122), (60, -162), (0, -184), (-84, -168), (-142, -100), (-150, -10), (-120, 60), (-60, 70),
                (-30, 10), (-4, -40), (30, -90), (60, -112)], closed=True)
woman_front = (f'<path d="{w_cap}" fill="{HAIR_W}"/>'
               f'<g clip-path="url(#clip-whair)">{waves}</g>'
               f'<path d="{w_cap}" fill="none" stroke="{P["saffron"]}" stroke-width="5" opacity=".6" mask="url(#m-g-fade-down)"/>'
               + blossom(-40, -128, 30) + blossom(-74, -104, 20, c=P["rose"]) +
               f'<path d="{blade(46, 14)}" fill="{P["spring"]}" transform="translate(-60 -120) rotate(200)"/>')

layers = []

# L0 — the garden in shadow outside the arch
g0 = bg("#0B1C22")
rnd = random.Random(1)
for i in range(70):
    x, y = rnd.uniform(-160, 2080), rnd.uniform(-100, 1180)
    g0 += leaf_el(x, y, rnd.uniform(0, 360), rnd.uniform(70, 130), rnd.choice(["#12302E", "#163A33", "#1B2F3F"]), "#0B1C22", i, shadow=False)
g0 += radial_spray(CX, 300, 900, P["plum"], inner=.2, opacity=.5, gid="s07a")
layers.append(layer("L0-garden", 0.02, g0))

# L1 — the light: nested arches (a rhyme with Day 1's mandorla) and falling rays
OPEN = (CX, 640, 560, 20)
gl = ""
for (hw, ya, c, o) in [(640, 20, P["violet"], 1), (540, 80, P["pink"], .9), (440, 140, P["saffron"], 1),
                       (330, 200, P["sun"], 1), (215, 250, P["cream"], 1), (100, 290, P["white"], 1)]:
    gl += f'<path d="{arch(CX, hw, 560 + (640 - hw) * .2, ya)}" fill="{c}" opacity="{o}"/>'
rnd = random.Random(7)
for i in range(30):
    a = 90 + rnd.uniform(-38, 38)
    gl += (f'<path d="{blade(rnd.uniform(900, 1300), rnd.uniform(26, 70))}" fill="{rnd.choice([P["cream"], P["white"], P["sun"]])}" '
           f'opacity="{f(rnd.uniform(.1, .26))}" transform="translate({CX} -80) rotate({f(a)})" style="mix-blend-mode:screen"/>')
gl += radial_spray(CX, 420, 330, P["white"], inner=.1, opacity=.55, gid="s07b")
# light is strongest above and settles warmer toward the ground
gl += spray(f"M{CX - 340},420 L{CX + 340},420 L{CX + 340},900 L{CX - 340},900 Z", P["sun"], fade="up", opacity=.75)
gl += spray(f"M{CX - 340},620 L{CX + 340},620 L{CX + 340},900 L{CX - 340},900 Z", P["saffron"], fade="up", opacity=.5)
gl += radial_spray(CX, 230, 260, P["white"], inner=.3, opacity=.9, gid="s07c")
for k in range(5):
    gl += f'<path d="{star4(CX + (k - 2) * 70, 300 + (k % 2) * 60, 10 + (k % 3) * 4)}" fill="{P["white"]}"/>'
layers.append(layer("L1-glory", 0.05, f'<clipPath id="clip-open"><path d="{arch(*OPEN)}"/></clipPath><g clip-path="url(#clip-open)">{gl}</g>', origin=(CX, 0)))

# L2 — distant Eden inside the arch
far = ""
far += f'<path d="{ridge(760, 40, 160, 4)}" fill="{P["aqua"]}" opacity=".9"/>'
for i, x in enumerate([380, 470, 560, 1360, 1450, 1540, 1250, 660]):
    y = 760 + random.Random(i).uniform(-20, 20)
    r = random.Random(i + 9).uniform(44, 70)
    far += f'<rect x="{x - 5}" y="{y - 10}" width="10" height="80" fill="{P["tealdeep"]}"/>'
    far += f'<circle cx="{x}" cy="{f(y - r)}" r="{f(r)}" fill="{[P["teal"], P["leaf"], P["moss"]][i % 3]}" filter="url(#paper)"/>'
    far += f'<path d="M{x - r * .5},{f(y - r)} q{r * .5},{-r * .5} {r},0" fill="none" stroke="{P["mint"]}" stroke-width="4" opacity=".7"/>'
far += f'<path d="{ridge(820, 30, 200, 6)}" fill="{P["teal"]}" filter="url(#paper)"/>'
far += f'<path d="{ridge(860, 26, 220, 8)}" fill="{P["tealdeep"]}" filter="url(#paper)"/>'
layers.append(layer("L2-far", 0.25, f'<g clip-path="url(#clip-open2)"><clipPath id="clip-open2"><path d="{arch(*OPEN)}"/></clipPath>{far}</g>'))

# LT — the thread: one loop around both heads, like an embrace (behind them)
td = smooth([(-160, 500), (150, 520), (380, 585), (530, 800), (960, 885), (1350, 820), (1478, 620), (1488, 400),
             (1360, 232), (960, 168), (560, 232), (434, 400), (424, 595), (480, 800), (800, 1000), (1300, 1010),
             (1650, 880), (1850, 700), (2080, 560)])
layers.append(layer("LT-thread", 0.48, thread(td, width=8)))

# L3 — the man (facing right)
man = person(MAN, SKIN_M, "man", "", man_front, "", (60, -22),
             "M34,-46 Q58,-58 86,-50", smile="M106,80 Q98,82 92,76")
layers.append(layer("L3-man", 0.5, f'<g transform="translate(690 485) scale(1.18)">{man}</g>', origin=(690, 485)))

# L4 — the woman (facing left: mirrored)
woman = person(WOMAN, SKIN_W, "woman", woman_back, woman_front, "", (56, -22),
               "M34,-44 Q56,-54 82,-46", lash=True, smile="M100,75 Q92,77 86,71", lips=(104, 74), ear=False)
layers.append(layer("L4-woman", 0.5, f'<g transform="translate(1232 492) scale(-1.12 1.12)">{woman}</g>', origin=(1232, 492)))

# L5 — seeds and sparkles drifting in the light
rnd = random.Random(33)
motes = ""
for i in range(44):
    x, y = CX + rnd.gauss(0, 230), rnd.uniform(120, 760)
    if rnd.random() < .3:
        motes += f'<path d="{star4(x, y, rnd.uniform(8, 16))}" fill="{rnd.choice([P["white"], P["gold_hi"]])}" opacity=".9"/>'
    else:
        motes += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(2, 5))}" fill="{rnd.choice([P["white"], P["cream"], P["gold_hi"]])}" opacity="{f(rnd.uniform(.5, .95))}"/>'
layers.append(layer("L5-motes", 0.6, motes))

# L6 — the arch of fig and olive: a woven branch, leaves, fruit, blossoms
ar = ""
OUT = (CX, 700, 520, -60)
ar += (f'<path d="{arch(*OPEN)} {arch(*OUT)}" fill="none"/>')
ap = arch_points(CX, 640, 560 + (640 - 640) * .2, 20)
vine = smooth([(x, y) for (x, y, a) in ap[::2]])
ar += f'<path d="{vine}" fill="none" stroke="#2A1A1E" stroke-width="40" stroke-linecap="round" filter="url(#paper)"/>'
ar += f'<path d="{vine}" fill="none" stroke="#4A3226" stroke-width="22" stroke-linecap="round"/>'
ar += f'<path d="{vine}" fill="none" stroke="#6B4A34" stroke-width="6" stroke-linecap="round" stroke-dasharray="40 26"/>'
rnd = random.Random(44)
leafcols = [(P["leaf"], P["moss"]), (P["spring"], P["leaf"]), (P["moss"], P["spring"]), (P["teal"], P["mint"]), ("#2E7F57", P["spring"])]
for i, (x, y, a) in enumerate(ap):
    if i % 2:
        continue
    for k in range(2):
        out_ang = a - 90 if x < CX else a + 90  # point outward, away from the opening
        ang = out_ang + rnd.uniform(-38, 38)
        fc, vc = rnd.choice(leafcols)
        ar += leaf_el(x + rnd.uniform(-20, 20), y + rnd.uniform(-20, 20), ang, rnd.uniform(80, 130), fc, vc, i * 7 + k)
    if i % 6 == 0:
        out_ang = a - 90 if x < CX else a + 90
        ar += olive_sprig(x, y, out_ang - 90 + rnd.uniform(-30, 30), rnd.uniform(170, 240), i)
    if i % 7 == 3:
        ar += fig_fruit(x + rnd.uniform(-10, 10), y + rnd.uniform(10, 30), rnd.uniform(1, 1.3), rnd.uniform(-20, 20))
    if i % 9 == 5:
        ar += blossom(x + rnd.uniform(-20, 20), y + rnd.uniform(-20, 20), rnd.uniform(18, 26))
layers.append(layer("L6-arch", 0.8, ar))

# L7 — leaves in front of the shoulders
fr = ""
rnd = random.Random(70)
spots = []
for i in range(60):
    x = rnd.uniform(240, 1680)
    y = rnd.uniform(860, 1160) - 60 * math.exp(-((x - CX) / 420) ** 2) * 0
    spots.append((x, y))
for i, (x, y) in enumerate(sorted(spots, key=lambda p: p[1])):
    fc, vc = rnd.choice(leafcols)
    fr += leaf_el(x, y, rnd.uniform(-60, 60), rnd.uniform(110, 170), fc, vc, 100 + i)
for i, x in enumerate([300, 560, 820, 1100, 1380, 1620]):
    fr += olive_sprig(x, 880 + rnd.uniform(-20, 30), rnd.uniform(-160, -20), rnd.uniform(200, 280), 200 + i)
for i, x in enumerate([450, 900, 1300, 1560]):
    fr += fig_fruit(x, 900 + rnd.uniform(0, 60), 1.3, rnd.uniform(-20, 20))
for i, x in enumerate([380, 700, 1010, 1240, 1500]):
    fr += blossom(x, 930 + rnd.uniform(-20, 40), rnd.uniform(20, 28), c=[P["white"], P["rose"]][i % 2])
layers.append(layer("L7-front", 1.0, fr))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s07-image.svg")
write(out, svg(layers, extra_defs=spray_defs(), title="Male and female He created them — in the image of God"))
