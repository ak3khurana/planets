"""Scene 09 — "Follow the Thread": the Word became flesh (John 1:1-14).
Night over Bethlehem.  A small flat-roofed stone house on a terraced hillside,
olive trees, sheep resting.  No people are shown — only light.  Warm light
pours from the doorway in the SAME nested mandorla colours as scene 01
("Let there be light"): the Light who spoke the first light has come into
his world.  One bright star stands over the house.  The gold thread crosses
the hills and goes in at the door.

Suggested motion (video):
  L0-sky       static
  L1-stars     static; whole frame slowly tilts down from the star to the door (camera)
  L2-twinkle   opacity pulse 0.4<->1.0, ~2s, offset from L1
  L3-star      scale 1.0->1.06 breathing (origin = star), slight rotation 3deg
  L4-far       drift right 15px
  L5-glory     fade up 0->1 as the thread arrives; rays rotate 4deg (origin = door)
  L6-hill      drift left 30px (house layer, the anchor of the shot)
  LT-thread    draw on left->right, ending at the threshold; sparkle pops at the end
  L7-sheep     drift left 50px; one sheep head bobs
  L8-front     drift left 110px (foreground olive passes the lens)
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

R = random.Random
DX, DY = 1010, 770            # door threshold (centre bottom of the doorway)
SX, SY = 1090, 120            # the star


def blob(cx, cy, rx, ry, seed, n=11, jit=.13):
    rnd = R(seed)
    return smooth([(cx + rx * (1 + rnd.uniform(-jit, jit)) * math.cos(2 * math.pi * i / n),
                    cy + ry * (1 + rnd.uniform(-jit, jit)) * math.sin(2 * math.pi * i / n)) for i in range(n)], closed=True)


def band_between(top_pts, h):
    """Closed path between a curve and the same curve shifted down by h."""
    top = smooth(top_pts)
    bot = smooth([(x, y + h) for x, y in reversed(top_pts)])
    return top + " L" + bot[1:] + " Z"


def stones(top_pts, h, seed, color, rows=2):
    """Stone courses along a retaining wall that follows top_pts."""
    rnd = R(seed)
    xs = [p[0] for p in top_pts]
    def yat(x):
        for (x0, y0), (x1, y1) in zip(top_pts, top_pts[1:]):
            if x0 <= x <= x1:
                t = (x - x0) / (x1 - x0)
                t = t * t * (3 - 2 * t)
                return y0 + (y1 - y0) * t
        return top_pts[-1][1]
    out = ""
    rh = h / rows
    for r in range(rows):
        x = xs[0] - rnd.uniform(0, 60) - r * 30
        while x < xs[-1]:
            w = rnd.uniform(46, 96)
            y = yat(x + w / 2) + r * rh
            out += f'<rect x="{f(x + 3)}" y="{f(y + 4)}" width="{f(w - 6)}" height="{f(rh - 7)}" rx="7" fill="none" stroke="{color}" stroke-width="3" opacity=".8"/>'
            x += w
    return out


def olive_tree(x, y, s, seed, dark="#1C3346", mid="#26445A", leaf="#7FA2C4"):
    rnd = R(seed)
    o = (f'<path d="M{f(x - 22 * s)},{f(y)} C{f(x - 36 * s)},{f(y - 70 * s)} {f(x + 20 * s)},{f(y - 100 * s)} {f(x - 12 * s)},{f(y - 170 * s)} '
         f'L{f(x + 10 * s)},{f(y - 172 * s)} C{f(x + 40 * s)},{f(y - 100 * s)} {f(x - 4 * s)},{f(y - 60 * s)} {f(x + 26 * s)},{f(y)} Z" fill="#2B2238"/>')
    blobs = [(x - 80 * s, y - 220 * s, 105 * s, 70 * s), (x + 78 * s, y - 232 * s, 110 * s, 72 * s), (x, y - 290 * s, 125 * s, 76 * s)]
    for i, (bx, by, rx, ry) in enumerate(blobs):
        o += f'<path d="{blob(bx, by, rx, ry, seed + i)}" fill="{dark}"/>'
        o += f'<path d="{blob(bx + 4 * s, by - 14 * s, rx * .8, ry * .66, seed + 7 + i)}" fill="{mid}"/>'
    for _ in range(110):
        bx, by, rx, ry = rnd.choice(blobs)
        t, r = rnd.uniform(0, 2 * math.pi), rnd.random() ** .5
        lx, ly = bx + rx * .95 * r * math.cos(t), by + ry * .95 * r * math.sin(t)
        o += f'<ellipse cx="{f(lx)}" cy="{f(ly)}" rx="{f(13 * s)}" ry="{f(3.5 * s)}" fill="{leaf}" opacity="{f(rnd.uniform(.35, .8))}" transform="rotate({f(rnd.uniform(-50, 50))} {f(lx)} {f(ly)})"/>'
    return o


def sheep(x, y, s, seed, flip=1, glow=0.0):
    """A resting sheep, lying down, facing flip (+1 right, -1 left)."""
    rnd = R(seed)
    o = f'<ellipse cx="{f(x)}" cy="{f(y + 4 * s)}" rx="{f(70 * s)}" ry="{f(10 * s)}" fill="#0B0D22" opacity=".5"/>'
    # folded legs
    for dx in (-34, 22):
        o += f'<ellipse cx="{f(x + dx * s * flip)}" cy="{f(y - 4 * s)}" rx="{f(14 * s)}" ry="{f(7 * s)}" fill="#2A2440"/>'
    wool = ""
    for _ in range(16):
        t = rnd.uniform(math.pi, 2 * math.pi)
        cx = x + 46 * s * math.cos(t) * rnd.uniform(.4, 1.0)
        cy = y - 30 * s + 26 * s * math.sin(t) * rnd.uniform(.3, 1.0)
        wool += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(rnd.uniform(16, 22) * s)}" fill="#D9D3E6"/>'
    o += f'<ellipse cx="{f(x)}" cy="{f(y - 24 * s)}" rx="{f(62 * s)}" ry="{f(30 * s)}" fill="#C9C1DA"/>' + wool
    # light from the doorway warms the side that faces it
    if glow:
        o += f'<ellipse cx="{f(x + flip * 26 * s)}" cy="{f(y - 34 * s)}" rx="{f(36 * s)}" ry="{f(22 * s)}" fill="{P["sun"]}" opacity="{f(glow)}"/>'
    hx, hy = x + flip * 62 * s, y - 34 * s
    o += f'<ellipse cx="{f(hx - flip * 14 * s)}" cy="{f(hy - 12 * s)}" rx="{f(13 * s)}" ry="{f(7 * s)}" fill="#2A2440" transform="rotate({-30 * flip} {f(hx - flip * 14 * s)} {f(hy - 12 * s)})"/>'
    o += f'<ellipse cx="{f(hx)}" cy="{f(hy)}" rx="{f(19 * s)}" ry="{f(24 * s)}" fill="#2A2440" transform="rotate({25 * flip} {f(hx)} {f(hy)})"/>'
    o += f'<circle cx="{f(hx + flip * 5 * s)}" cy="{f(hy - 5 * s)}" r="{f(3 * s)}" fill="{P["cream"]}"/>'
    o += f'<path d="M{f(hx - 14 * s)},{f(hy - 22 * s)} Q{f(hx)},{f(hy - 34 * s)} {f(hx + 14 * s)},{f(hy - 22 * s)}" fill="#E6E0F0"/>'
    return o


layers = []

# L0 — night sky
sky = bg(P["ink"])
sky += radial_spray(SX, SY, 900, P["night"], inner=.1, gid="s09a")
sky += radial_spray(400, 200, 600, P["indigo"], inner=0, opacity=.6, gid="s09b")
sky += radial_spray(1700, 320, 560, P["plum"], inner=0, opacity=.6, gid="s09c")
sky += radial_spray(DX, 640, 700, P["violet"], inner=0, opacity=.35, gid="s09d")
layers.append(layer("L0-sky", 0.0, sky))

# L1 — the stars God counts and names (Ps 147:4)
near_glory = lambda x, y: abs(x - DX) < 260 and y > 260
layers.append(layer("L1-stars", 0.02, starfield(320, 9, box=(-160, -100, 2240, 760), colors=(P["cream"], P["white"], P["mint"], P["rose"]),
                                                   sparkle=0.0, avoid=near_glory)))
layers.append(layer("L2-twinkle", 0.02, starfield(46, 10, box=(-160, -100, 2240, 640), rmin=2, rmax=4, colors=(P["white"], P["cream"], P["sun"]),
                                                     sparkle=0.5, avoid=near_glory)))

# L3 — one bright star over the house (Matt 2:9-11)
st = f'<circle cx="{SX}" cy="{SY}" r="150" fill="url(#g-glow)" opacity=".35"/>'
for a in range(0, 360, 45):
    st += f'<path d="{blade(70 if a % 90 else 104, 7)}" fill="{P["cream"]}" opacity=".7" transform="translate({SX} {SY}) rotate({a})"/>'
st += f'<path d="{star4(SX, SY, 42)}" fill="{P["white"]}"/>'
st += f'<path d="{star4(SX, SY, 24)}" fill="{P["sun"]}" transform="rotate(45 {SX} {SY})"/>'
st += f'<circle cx="{SX}" cy="{SY}" r="7" fill="{P["white"]}"/>'
layers.append(layer("L3-star", 0.04, st, origin=(SX, SY)))

# L4 — far hills and the little town of Bethlehem
far = ""
top = smooth([(-200, 600), (150, 560), (420, 585), (700, 620), (1000, 640), (1300, 610), (1600, 570), (1900, 600), (2140, 590)])
far += f'<path d="{top} L2140,1230 L-200,1230 Z" fill="#232551" filter="url(#paper)"/>'
far += f'<path d="{top}" fill="none" stroke="{P["indigo"]}" stroke-width="4" opacity=".9"/>'
rnd = R(44)
for x, w, h in [(130, 54, 40), (182, 40, 58), (226, 62, 36), (292, 44, 48), (340, 70, 30), (420, 46, 44), (470, 38, 30),
                (1620, 52, 38), (1676, 40, 50), (1720, 64, 34), (1790, 44, 42)]:
    yb = 585 + (x % 50) * .2
    far += f'<rect x="{x}" y="{f(yb - h)}" width="{w}" height="{f(h + 20)}" fill="#2D2E63"/><rect x="{x - 3}" y="{f(yb - h - 5)}" width="{w + 6}" height="6" fill="#383A75"/>'
    if rnd.random() < .7:
        far += f'<rect x="{f(x + w * .35)}" y="{f(yb - h * .6)}" width="8" height="10" rx="2" fill="{P["sun"]}" opacity=".85"/>'
far += f'<path d="{smooth([(-200, 690), (300, 670), (600, 700), (900, 720), (1400, 700), (1800, 670), (2140, 690)])} L2140,1230 L-200,1230 Z" fill="#1D2149"/>'
layers.append(layer("L4-far", 0.12, far))

# L5 — the glory from the doorway: s01's mandorla, now coming out of a humble house
cy = 560
g = radial_spray(DX, 600, 520, P["rose"], inner=.05, opacity=.5, gid="s09e")
rnd = R(21)
cols = [P["cream"], P["sun"], P["rose"], P["cream"], P["saffron"]]
for i in range(56):
    a = -180 + i * 180 / 55 + rnd.uniform(-1.2, 1.2)
    g += (f'<path d="{blade(rnd.uniform(420, 760), rnd.uniform(14, 34))}" fill="{cols[i % len(cols)]}" opacity="{f(rnd.uniform(.12, .32))}" '
          f'transform="translate({DX} {DY - 90}) rotate({f(a)})" style="mix-blend-mode:screen"/>')
for (w, h, c, o) in [(520, 760, P["pink"], .16), (400, 620, P["saffron"], .18), (290, 490, P["sun"], .2), (190, 370, P["cream"], .24), (100, 260, P["white"], .28)]:
    g += f'<path d="{vesica(DX, cy, w, h)}" fill="{c}" opacity="{o}"/>'
layers.append(layer("L5-glory", 0.2, g, origin=(DX, DY - 90)))

# L6 — terraced hillside with the house
hill = ""
htop = [(-200, 780), (200, 760), (560, 715), (820, 700), (1200, 700), (1500, 712), (1800, 750), (2140, 790)]
hill += f'<path d="{smooth(htop)} L2140,1230 L-200,1230 Z" fill="#1E3446" filter="url(#paper)"/>'
hill += f'<path d="{smooth(htop)}" fill="none" stroke="#3E5F79" stroke-width="5"/>'
hill += olive_tree(560, 770, .8, 31) + olive_tree(1500, 772, .85, 32)

# the house: flat roof, parapet, beam ends, outside stair to the roof, small window, arched doorway
hx0, hx1, hy0, hy1 = 830, 1240, 560, 780
door_w, door_top = 96, 610
door = (f"M{DX - door_w / 2},{hy1} L{DX - door_w / 2},{door_top + door_w / 2} "
        f"A{door_w / 2},{door_w / 2} 0 0 1 {DX + door_w / 2},{door_top + door_w / 2} L{DX + door_w / 2},{hy1} Z")
house = f'<rect x="{hx0}" y="{hy0}" width="{hx1 - hx0}" height="{hy1 - hy0}" fill="#4B4577" filter="url(#paper)"/>'
house += f'<rect x="{hx0}" y="{hy0}" width="{hx1 - hx0}" height="{hy1 - hy0}" fill="url(#pat-stone)"/>'
for k, c in [(118, "#5A4F86"), (84, "#6E5A8C"), (54, "#8C6388"), (28, "#B26F7C")]:
    w2 = door_w / 2 + k
    house += (f'<path d="M{DX - w2},{hy1} L{DX - w2},{door_top + door_w / 2} A{w2},{w2} 0 0 1 {DX + w2},{door_top + door_w / 2} '
              f'L{DX + w2},{hy1} Z" fill="{c}"/>')
house += f'<rect x="{hx0 - 16}" y="{hy0 - 26}" width="{hx1 - hx0 + 32}" height="30" rx="4" fill="#5E5794"/>'
house += f'<rect x="{hx0 - 6}" y="{hy0 - 52}" width="{hx1 - hx0 + 12}" height="28" fill="#423C6E"/>'
house += "".join(f'<circle cx="{x}" cy="{hy0 + 14}" r="7" fill="#2E2950"/>' for x in range(hx0 + 30, hx1 - 10, 58))
stair = f"M{hx0},{hy1} L{hx0 - 150},{hy1}"
sx, sy = hx0 - 150, hy1
for k in range(7):
    stair += f" L{sx},{sy - 30} L{sx + 22},{sy - 30}"
    sx, sy = sx + 22, sy - 30
stair += f" L{hx0},{hy0 - 26} Z"
house += f'<path d="{stair}" fill="#3B3566" filter="url(#paper)"/>'
house += f'<path d="M{hx0 - 150},{hy1} L{hx0},{hy0 - 26}" stroke="#5E5794" stroke-width="5" opacity=".6"/>'
house += f'<rect x="1132" y="620" width="44" height="50" rx="6" fill="{P["sun"]}"/><rect x="1150" y="620" width="6" height="50" fill="#4B4577"/>'
house += f'<path d="{door}" fill="{P["pink"]}"/>'
house += f'<g clip-path="url(#doorclip)">'
for (w, h, c) in [(210, 380, P["pink"]), (160, 300, P["saffron"]), (118, 236, P["sun"]), (78, 170, P["cream"]), (40, 110, P["white"])]:
    house += f'<path d="{vesica(DX, 712, w, h)}" fill="{c}"/>'
house += '</g>'
house += f'<path d="{door}" fill="none" stroke="#2E2950" stroke-width="12"/>'
house += f'<rect x="{DX - door_w / 2 - 14}" y="{door_top - 8}" width="{door_w + 28}" height="14" rx="4" fill="#2E2950"/>'
hill += house
# light spilling out onto the terrace
spill = f"M{DX - 46},{hy1} L{DX + 46},{hy1} L{DX + 190},{hy1 + 42} L{DX - 190},{hy1 + 42} Z"
hill += f'<path d="{spill}" fill="{P["sun"]}" opacity=".85"/>' + spray(f"M{DX - 260},{hy1 + 42} L{DX + 260},{hy1 + 42} L{DX + 300},{hy1 + 110} L{DX - 300},{hy1 + 110} Z", P["sun"], fade="down", opacity=.8)
# terrace walls below
for (pts, h, land, wall, stone, seed) in [
        ([(-200, 840), (400, 826), (900, 822), (1400, 828), (2140, 846)], 58, "#1A2C40", "#33305A", "#4B4577", 1),
        ([(-200, 948), (600, 930), (1200, 938), (2140, 958)], 54, "#172638", "#2C2A50", "#433F6E", 2)]:
    hill += f'<path d="{band_between(pts, h)}" fill="{wall}" filter="url(#paper)"/>' + stones(pts, h, seed, stone)
    lower = [(x, y + h) for x, y in pts]
    hill += f'<path d="{smooth(lower)} L2140,{lower[-1][1] + 60} L-200,{lower[0][1] + 60} Z" fill="{land}"/>'
layers.append(layer("L6-hill", 0.35, hill))

# LT — the thread crosses the hills and goes in at the door
td = smooth([(-160, 600), (160, 630), (420, 700), (640, 770), (800, 805), (920, 800), (985, 782), (DX, DY - 4)])
th = thread(td)
th += f'<path d="{star4(DX, DY - 4, 30)}" fill="{P["gold_hi"]}"/><circle cx="{DX}" cy="{DY - 4}" r="6" fill="{P["white"]}"/>'
layers.append(layer("LT-thread", 0.4, th))

# L7 — sheep resting near the house, warmed by the light
sh = sheep(720, 806, .95, 1, flip=1, glow=.35) + sheep(1330, 812, .9, 2, flip=-1, glow=.4)
sh += sheep(1240, 930, 1.05, 3, flip=-1, glow=.25) + sheep(1420, 940, .7, 4, flip=-1, glow=.2)
sh += sheep(560, 925, 1.0, 5, flip=1, glow=.2)
layers.append(layer("L7-sheep", 0.55, sh))

# L8 — foreground: an old olive leaning into frame, dark grass
fg = f'<path d="{ridge(1050, 24, 240, 61)}" fill="#0C1426" filter="url(#paper)"/>'
fg += olive_tree(1880, 1130, 1.6, 62, dark="#0F1A2B", mid="#16263A", leaf="#4E6E91")
rnd = R(63)
for _ in range(40):
    x = rnd.uniform(-150, 2080)
    h = rnd.uniform(26, 60)
    fg += f'<path d="M{f(x - 4)},{f(1080)} Q{f(x + 2)},{f(1080 - h * .6)} {f(x + rnd.uniform(-14, 14))},{f(1080 - h)} Q{f(x + 6)},{f(1080 - h * .5)} {f(x + 5)},1080 Z" fill="#17243A"/>'
layers.append(layer("L8-front", 1.0, fg))

extra = spray_defs() + (
    f'<clipPath id="doorclip"><path d="{door}"/></clipPath>'
    f'<pattern id="pat-stone" width="84" height="40" patternUnits="userSpaceOnUse">'
    f'<rect x="3" y="3" width="50" height="16" rx="6" fill="none" stroke="#5E5794" stroke-width="2.5" opacity=".7"/>'
    f'<rect x="57" y="3" width="24" height="16" rx="6" fill="none" stroke="#5E5794" stroke-width="2.5" opacity=".7"/>'
    f'<rect x="-22" y="23" width="46" height="15" rx="6" fill="none" stroke="#5E5794" stroke-width="2.5" opacity=".7"/>'
    f'<rect x="28" y="23" width="52" height="15" rx="6" fill="none" stroke="#5E5794" stroke-width="2.5" opacity=".7"/></pattern>')
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s09-word.svg")
write(out, svg(layers, extra_defs=extra, title="The Word became flesh: light from a doorway in Bethlehem"))
