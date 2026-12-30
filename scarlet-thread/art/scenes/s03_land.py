"""Scene 03 — Dry land appears and the earth sprouts (Genesis 1:9-13).
Hills rise in cut-paper planes while the sea rushes back off both edges.
Trees of every kind — olive, fig, date palm, a blossoming almond — and in front,
ferns uncurling, grasses, seed heads, wheat, and a cut-open pomegranate:
"fruit with seed in it".  Still no sun: the light is diffuse, from above.

Suggested motion (video):
  L0-sky          static; whole frame pushes in 5% over the shot
  L1-far          rise 30px from below (land "appearing"), slow
  L2-mid          rise 60px, slight drift left
  L3-waters       left half slides left 90px / right half slides right 90px (rushing away)
  LT-thread       draw on left->right; it threads behind the left hill and the trunks
  L4-near         rise 90px, settles with a tiny overshoot
  L5-blossom      scale 0.96->1.0 from its base (origin), petals drift
  L6-front        rise 140px last ("sprouting"), then gentle sway 1deg
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

R = random.Random


def hill(points, bottom=1230):
    top = smooth(points)
    return top, top + f" L{f(points[-1][0])},{bottom} L{f(points[0][0])},{bottom} Z"


def rand_pts(y, amp, step, seed, x0=-260, x1=2200):
    rnd, pts, x = R(seed), [], x0
    while x <= x1 + step:
        pts.append((x, y + amp * (rnd.random() * 2 - 1)))
        x += step * rnd.uniform(.8, 1.2)
    return pts


def contours(top, color, n, gap, sw, op, dx=10):
    return "".join(f'<path d="{top}" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" '
                   f'opacity="{f(op * (1 - (k - 1) / (n + 1)))}" transform="translate({(k % 2) * dx} {k * gap})"/>' for k in range(1, n + 1))


def blob(cx, cy, rx, ry, seed, n=11, jit=.13):
    rnd = R(seed)
    return smooth([(cx + rx * (1 + rnd.uniform(-jit, jit)) * math.cos(2 * math.pi * i / n),
                    cy + ry * (1 + rnd.uniform(-jit, jit)) * math.sin(2 * math.pi * i / n)) for i in range(n)], closed=True)


def qpt(p0, c, p1, t):
    return ((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
            (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1])


def frond(cx, cy, a, L, s, c1, c2, droop=.35, pinna=55, sw=6, step=.042):
    """Feathery arching frond (palm or fern): spine + comb of leaflets."""
    ar = math.radians(a)
    tip = (cx + L * math.cos(ar), cy + L * math.sin(ar) + droop * L * .6)
    ctrl = (cx + .55 * L * math.cos(ar), cy + .55 * L * math.sin(ar) - droop * L * .55)
    out = f'<path d="M{f(cx)},{f(cy)} Q{f(ctrl[0])},{f(ctrl[1])} {f(tip[0])},{f(tip[1])}" fill="none" stroke="{c1}" stroke-width="{f(sw * s)}" stroke-linecap="round"/>'
    t = .06
    while t < .97:
        p = qpt((cx, cy), ctrl, tip, t)
        q = qpt((cx, cy), ctrl, tip, t + .01)
        tx, ty = q[0] - p[0], q[1] - p[1]
        n = math.hypot(tx, ty) or 1
        tx, ty = tx / n, ty / n
        nx, ny = -ty, tx
        l = pinna * s * math.sin(math.pi * min(1, t * 1.15)) + 8 * s
        for side, col in ((1, c2), (-1, c1)):
            ex = p[0] + side * nx * l * .85 + tx * l * .55
            ey = p[1] + side * ny * l * .85 + ty * l * .55
            out += f'<path d="M{f(p[0])},{f(p[1])} Q{f((p[0] + ex) / 2 + tx * 6)},{f((p[1] + ey) / 2 + ty * 6 - 4 * s)} {f(ex)},{f(ey)}" fill="none" stroke="{col}" stroke-width="{f(5.2 * s)}" stroke-linecap="round"/>'
        t += step
    return out


def fig_leaf(cx, cy, s, ang, fill, vein):
    a0 = math.radians(ang)
    pts = []
    for deg in range(-160, 161, 8):
        t = math.radians(deg)
        r = s * (0.42 + 0.58 * abs(math.cos(2.5 * t)) ** .7)
        pts.append((cx + r * math.cos(a0 + t), cy + r * math.sin(a0 + t)))
    pts.append((cx + .14 * s * math.cos(a0 + math.pi), cy + .14 * s * math.sin(a0 + math.pi)))
    out = f'<path d="{smooth(pts, closed=True)}" fill="{fill}"/>'
    for d in (0, 72, -72, 140, -140):
        t = a0 + math.radians(d)
        out += f'<path d="M{f(cx)},{f(cy)} L{f(cx + .78 * s * math.cos(t))},{f(cy + .78 * s * math.sin(t))}" stroke="{vein}" stroke-width="{f(max(1.5, s * .05))}" stroke-linecap="round" opacity=".8"/>'
    return out


def olive(x, y, s, seed):
    rnd = R(seed)
    o = (f'<path d="M{f(x - 34 * s)},{f(y)} C{f(x - 52 * s)},{f(y - 90 * s)} {f(x + 26 * s)},{f(y - 120 * s)} {f(x - 18 * s)},{f(y - 210 * s)} '
         f'L{f(x + 10 * s)},{f(y - 214 * s)} C{f(x + 52 * s)},{f(y - 130 * s)} {f(x - 6 * s)},{f(y - 80 * s)} {f(x + 36 * s)},{f(y)} Z" fill="#5B4636"/>'
         f'<path d="M{f(x - 6 * s)},{f(y - 150 * s)} C{f(x + 40 * s)},{f(y - 190 * s)} {f(x + 70 * s)},{f(y - 210 * s)} {f(x + 96 * s)},{f(y - 250 * s)}" stroke="#5B4636" stroke-width="{f(14 * s)}" fill="none" stroke-linecap="round"/>'
         f'<path d="M{f(x - 10 * s)},{f(y - 170 * s)} C{f(x - 50 * s)},{f(y - 200 * s)} {f(x - 80 * s)},{f(y - 220 * s)} {f(x - 100 * s)},{f(y - 250 * s)}" stroke="#5B4636" stroke-width="{f(12 * s)}" fill="none" stroke-linecap="round"/>')
    blobs = [(x - 95 * s, y - 270 * s, 120 * s, 80 * s), (x + 90 * s, y - 285 * s, 125 * s, 82 * s), (x, y - 345 * s, 140 * s, 85 * s)]
    for i, (bx, by, rx, ry) in enumerate(blobs):
        d = blob(bx, by, rx, ry, seed + i)
        o += f'<path d="{d}" fill="#4F7F66"/>'
        o += f'<path d="{blob(bx + 6 * s, by - 18 * s, rx * .82, ry * .7, seed + 9 + i)}" fill="#7DAE8E"/>'
        o += spray(d, P["ink"], fade="up", opacity=.35)
    for _ in range(150):
        bx, by, rx, ry = rnd.choice(blobs)
        t, r = rnd.uniform(0, 2 * math.pi), rnd.random() ** .5
        lx, ly = bx + rx * .95 * r * math.cos(t), by + ry * .95 * r * math.sin(t)
        c = rnd.choice(["#CFE6D6", "#A9CDB6", "#E4F2E8", "#8DBA9E"])
        o += f'<ellipse cx="{f(lx)}" cy="{f(ly)}" rx="{f(15 * s)}" ry="{f(4 * s)}" fill="{c}" transform="rotate({f(rnd.uniform(-50, 50))} {f(lx)} {f(ly)})"/>'
    for _ in range(16):
        bx, by, rx, ry = rnd.choice(blobs)
        lx, ly = bx + rnd.uniform(-.7, .7) * rx, by + rnd.uniform(-.2, .8) * ry
        o += f'<ellipse cx="{f(lx)}" cy="{f(ly)}" rx="{f(7 * s)}" ry="{f(9 * s)}" fill="{P["plum"]}"/><circle cx="{f(lx - 2 * s)}" cy="{f(ly - 3 * s)}" r="{f(2 * s)}" fill="{P["rose"]}" opacity=".7"/>'
    return o


def fig_tree(x, y, s, seed):
    rnd = R(seed)
    o = (f'<path d="M{f(x - 20 * s)},{f(y)} C{f(x - 14 * s)},{f(y - 80 * s)} {f(x - 40 * s)},{f(y - 140 * s)} {f(x - 70 * s)},{f(y - 200 * s)} '
         f'L{f(x - 54 * s)},{f(y - 206 * s)} C{f(x - 14 * s)},{f(y - 150 * s)} {f(x + 4 * s)},{f(y - 130 * s)} {f(x + 50 * s)},{f(y - 210 * s)} '
         f'L{f(x + 64 * s)},{f(y - 202 * s)} C{f(x + 30 * s)},{f(y - 120 * s)} {f(x + 18 * s)},{f(y - 70 * s)} {f(x + 22 * s)},{f(y)} Z" fill="#8C7A86"/>'
         f'<path d="M{f(x + 10 * s)},{f(y)} C{f(x + 12 * s)},{f(y - 60 * s)} {f(x + 22 * s)},{f(y - 110 * s)} {f(x + 50 * s)},{f(y - 190 * s)}" stroke="#B5A5AE" stroke-width="{f(5 * s)}" fill="none" opacity=".7"/>')
    cx, cy = x, y - 270 * s
    o += f'<path d="{blob(cx, cy, 190 * s, 130 * s, seed)}" fill="{P["moss"]}"/>'
    leaves = []
    for _ in range(26):
        t, r = rnd.uniform(0, 2 * math.pi), rnd.random() ** .6
        lx, ly = cx + 175 * s * r * math.cos(t), cy + 118 * s * r * math.sin(t)
        leaves.append((ly, lx))
    cols = [P["leaf"], "#58B368", P["spring"], "#4CA65C"]
    for i, (ly, lx) in enumerate(sorted(leaves)[::-1]):
        ang = math.degrees(math.atan2(ly - cy + 40 * s, lx - cx)) if abs(lx - cx) + abs(ly - cy) > 8 else -90
        lit = (ly < cy)  # light from above: upper leaves are brighter
        c = P["spring"] if lit and rnd.random() < .6 else rnd.choice(cols)
        o += fig_leaf(lx, ly, rnd.uniform(52, 74) * s, ang, c, P["moss"] if lit else P["tealdeep"])
    for _ in range(7):
        t = rnd.uniform(0, 2 * math.pi)
        fx, fy = cx + 120 * s * math.cos(t) * rnd.random(), cy + 70 * s * math.sin(t) * rnd.random() + 20 * s
        o += (f'<path d="M{f(fx)},{f(fy - 22 * s)} C{f(fx + 18 * s)},{f(fy - 8 * s)} {f(fx + 16 * s)},{f(fy + 16 * s)} {f(fx)},{f(fy + 16 * s)} '
              f'C{f(fx - 16 * s)},{f(fy + 16 * s)} {f(fx - 18 * s)},{f(fy - 8 * s)} {f(fx)},{f(fy - 22 * s)} Z" fill="{P["violet"]}"/>'
              f'<circle cx="{f(fx - 5 * s)}" cy="{f(fy - 4 * s)}" r="{f(3 * s)}" fill="{P["rose"]}" opacity=".8"/>')
    return o


def palm(x, y, s, seed):
    rnd = R(seed)
    top = (x + 50 * s, y - 440 * s)
    ctrl = (x - 40 * s, y - 220 * s)
    o = f'<path d="M{f(x)},{f(y)} Q{f(ctrl[0])},{f(ctrl[1])} {f(top[0])},{f(top[1])}" stroke="#7A4E32" stroke-width="{f(40 * s)}" fill="none" stroke-linecap="round"/>'
    o += f'<path d="M{f(x + 8 * s)},{f(y)} Q{f(ctrl[0] + 8 * s)},{f(ctrl[1])} {f(top[0] + 6 * s)},{f(top[1])}" stroke="#A06A42" stroke-width="{f(12 * s)}" fill="none" opacity=".6"/>'
    t = .03
    while t < .95:
        px, py = qpt((x, y), ctrl, top, t)
        o += f'<path d="M{f(px - 17 * s)},{f(py - 6 * s)} L{f(px)},{f(py + 5 * s)} L{f(px + 17 * s)},{f(py - 6 * s)}" stroke="#4E311F" stroke-width="{f(4 * s)}" fill="none" stroke-linejoin="round"/>'
        t += .045
    for i in range(16):
        o += f'<circle cx="{f(top[0] + rnd.uniform(-38, 38) * s)}" cy="{f(top[1] + rnd.uniform(24, 80) * s)}" r="{f(10 * s)}" fill="{rnd.choice([P["saffron"], P["clay"], P["flame"]])}"/>'
    for a, L in [(-172, 270), (-150, 300), (-124, 290), (-98, 250), (-72, 280), (-46, 300), (-22, 290), (2, 260), (170, 220), (14, 220)]:
        lit = -140 < a < -40
        o += frond(top[0], top[1], a, L * s, s, P["leaf"] if lit else P["moss"], P["spring"] if lit else P["leaf"], droop=.45, pinna=52, step=.055)
    return o


def branchy(x, y, ang, L, w, depth, rnd, tips, out):
    ex, ey = x + L * math.cos(math.radians(ang)), y + L * math.sin(math.radians(ang))
    out.append(f'<path d="M{f(x)},{f(y)} Q{f((x + ex) / 2 + rnd.uniform(-12, 12))},{f((y + ey) / 2)} {f(ex)},{f(ey)}" stroke="#4A3340" stroke-width="{f(w)}" fill="none" stroke-linecap="round"/>')
    if depth == 0:
        tips.append((ex, ey))
        return
    for d in (-1, 1):
        branchy(ex, ey, ang + d * rnd.uniform(18, 34), L * rnd.uniform(.66, .8), w * .68, depth - 1, rnd, tips, out)


def almond(x, y, s, seed):
    rnd = R(seed)
    tips, parts = [], []
    branchy(x, y, -90, 120 * s, 26 * s, 4, rnd, tips, parts)
    o = "".join(parts)
    mass = "".join(f'<path d="{blob(x + dx * s, y - dy * s, rx * s, ry * s, seed + k)}" fill="{P["rose"]}"/>'
                   for k, (dx, dy, rx, ry) in enumerate([(-110, 300, 110, 80), (100, 310, 120, 85), (0, 370, 140, 90), (0, 270, 120, 70)]))
    o = mass + spray(blob(x, y - 300 * s, 230 * s, 120 * s, seed), P["pink"], fade="up", opacity=.5) + o
    for (tx, ty) in tips:
        for _ in range(9):
            fx, fy = tx + rnd.gauss(0, 30 * s), ty + rnd.gauss(0, 22 * s)
            k = rnd.choice(["fl-pink", "fl-rose", "fl-cream", "fl-rose"])
            o += f'<use href="#{k}" transform="translate({f(fx)} {f(fy)}) scale({f(s * rnd.uniform(.8, 1.25))}) rotate({rnd.randint(0, 72)})"/>'
    for _ in range(14):
        px, py = x + rnd.uniform(-260, 260) * s, y + rnd.uniform(-160, 40) * s
        o += f'<ellipse cx="{f(px)}" cy="{f(py)}" rx="{f(7 * s)}" ry="{f(4 * s)}" fill="{P["rose"]}" transform="rotate({rnd.randint(0, 180)} {f(px)} {f(py)})"/>'
    return o


def flower_defs():
    out = ""
    for name, col in [("fl-pink", P["pink"]), ("fl-rose", P["rose"]), ("fl-cream", P["cream"])]:
        petals = "".join(f'<circle cx="{f(9 * math.cos(math.radians(k * 72)))}" cy="{f(9 * math.sin(math.radians(k * 72)))}" r="8" fill="{col}"/>' for k in range(5))
        out += f'<g id="{name}">{petals}<circle r="4.5" fill="{P["sun"]}"/></g>'
    out += (f'<pattern id="pat-leaf" width="64" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">'
            f'<ellipse cx="16" cy="14" rx="12" ry="4" fill="{P["spring"]}" transform="rotate(-30 16 14)"/>'
            f'<ellipse cx="48" cy="40" rx="12" ry="4" fill="{P["spring"]}" transform="rotate(-30 48 40)"/></pattern>'
            f'<pattern id="pat-seed" width="36" height="30" patternUnits="userSpaceOnUse">'
            f'<circle cx="8" cy="8" r="3.2" fill="{P["cream"]}"/><circle cx="26" cy="23" r="3.2" fill="{P["cream"]}"/></pattern>'
            f'<pattern id="pat-tri" width="40" height="34" patternUnits="userSpaceOnUse">'
            f'<path d="M4,30 L20,6 L36,30 Z" fill="none" stroke="{P["mint"]}" stroke-width="3"/></pattern>')
    return out


def fiddlehead(x, y, h, side, col, R0=34):
    pts = [(x + side * h * .25 * (t / 10) ** 2, y - h * t / 10) for t in range(11)]
    ex, ey = pts[-1]
    cx = ex + side * R0
    phi = 0.2
    while phi < 3.4 * math.pi:
        r = R0 * math.exp(-.2 * phi)
        pts.append((cx + side * r * math.cos(math.pi + phi), ey + r * math.sin(math.pi + phi)))
        phi += .25
    d = smooth(pts)
    o = f'<path d="{d}" fill="none" stroke="{col}" stroke-width="9" stroke-linecap="round"/>'
    for i, (px, py) in enumerate(pts[2:12]):
        sd = 1 if i % 2 else -1
        o += f'<path d="{blade(34 - i * 1.5, 10)}" fill="{col}" transform="translate({f(px)} {f(py)}) rotate({-90 + sd * 55 - side * 10})"/>'
    return o


def tuft(x, y, h, rnd, cols):
    o = ""
    for _ in range(9):
        lean = rnd.uniform(-.5, .5) * h
        hh = h * rnd.uniform(.6, 1.1)
        bx = x + rnd.uniform(-22, 22)
        c = rnd.choice(cols)
        o += (f'<path d="M{f(bx - 5)},{f(y)} Q{f(bx + lean * .3)},{f(y - hh * .6)} {f(bx + lean)},{f(y - hh)} '
              f'Q{f(bx + lean * .3 + 4)},{f(y - hh * .5)} {f(bx + 5)},{f(y)} Z" fill="{c}"/>')
    return o


def sunflower(x, y, h, s, seed):
    rnd = R(seed)
    cx, cy = x + 20 * s, y - h
    o = f'<path d="M{f(x)},{f(y + 40)} Q{f(x - 10 * s)},{f(y - h * .5)} {f(cx)},{f(cy)}" stroke="{P["leaf"]}" stroke-width="{f(9 * s)}" fill="none" stroke-linecap="round"/>'
    o += f'<path d="{blade(90 * s, 34 * s, bend=.12)}" fill="{P["leaf"]}" transform="translate({f(x - 4 * s)} {f(y - h * .35)}) rotate(-28)"/>'
    o += f'<path d="{blade(80 * s, 30 * s, bend=.12)}" fill="{P["spring"]}" transform="translate({f(x - 6 * s)} {f(y - h * .55)}) scale(-1 1) rotate(-30)"/>'
    for k in range(20):
        a = k * 18 + rnd.uniform(-3, 3)
        o += f'<path d="{blade(78 * s, 28 * s)}" fill="{P["sun"] if k % 2 else P["saffron"]}" transform="translate({f(cx)} {f(cy)}) rotate({f(a)})"/>'
    o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(46 * s)}" fill="#6B3A22"/>'
    for n in range(150):
        r = 3.6 * s * math.sqrt(n)
        if r > 42 * s:
            break
        a = n * 137.508 * math.pi / 180
        o += f'<circle cx="{f(cx + r * math.cos(a))}" cy="{f(cy + r * math.sin(a))}" r="{f(2.4 * s)}" fill="{P["sand"] if n % 3 else P["cream"]}"/>'
    return o


def clock(x, y, h, s):
    cx, cy = x + 12, y - h
    o = f'<path d="M{f(x)},{f(y + 40)} Q{f(x + 4)},{f(y - h * .5)} {f(cx)},{f(cy)}" stroke="{P["spring"]}" stroke-width="5" fill="none"/>'
    for k in range(34):
        a = math.radians(k * 360 / 34)
        ex, ey = cx + 52 * s * math.cos(a), cy + 52 * s * math.sin(a)
        o += f'<path d="M{f(cx)},{f(cy)} L{f(ex)},{f(ey)}" stroke="{P["cream"]}" stroke-width="2" opacity=".85"/>'
        for d in (-22, 0, 22):
            b = a + math.radians(d)
            o += f'<path d="M{f(ex)},{f(ey)} L{f(ex + 11 * s * math.cos(b))},{f(ey + 11 * s * math.sin(b))}" stroke="{P["white"]}" stroke-width="1.6"/>'
    return o + f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(9 * s)}" fill="{P["sand"]}"/>'


def wheat(x, y, h, lean, s):
    tx, ty = x + lean, y - h
    o = f'<path d="M{f(x)},{f(y + 40)} Q{f(x + lean * .2)},{f(y - h * .5)} {f(tx)},{f(ty)}" stroke="{P["sand"]}" stroke-width="{f(4 * s)}" fill="none"/>'
    for k in range(9):
        t = k / 9
        px, py = tx - lean * .12 * t * 2, ty + 120 * s * t
        for sd in (-1, 1):
            o += f'<ellipse cx="{f(px + sd * 9 * s)}" cy="{f(py)}" rx="{f(6.5 * s)}" ry="{f(12 * s)}" fill="{P["sun"] if sd > 0 else P["saffron"]}" transform="rotate({sd * 24} {f(px + sd * 9 * s)} {f(py)})"/>'
            o += f'<path d="M{f(px + sd * 11 * s)},{f(py - 8 * s)} L{f(px + sd * 26 * s)},{f(py - 40 * s)}" stroke="{P["sand"]}" stroke-width="1.6"/>'
    return o


def pomegranate_half(cx, cy, r, seed):
    rnd = R(seed)
    o = f'<ellipse cx="{f(cx)}" cy="{f(cy + r * .82)}" rx="{f(r * 1.05)}" ry="{f(r * .2)}" fill="#071C17" opacity=".55"/>'
    o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="{P["flame"]}"/>'
    o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * .9)}" fill="{P["cream"]}"/>'
    o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * .82)}" fill="{P["rose"]}"/>'
    seeds = []
    while len(seeds) < 110:
        t, rr = rnd.uniform(0, 2 * math.pi), r * .8 * rnd.random() ** .5
        if rr < r * .12:
            continue
        if min(abs(((math.degrees(t) - k * 60 + 180) % 360) - 180) for k in range(6)) < 5:
            continue
        seeds.append((cx + rr * math.cos(t), cy + rr * math.sin(t)))
    for (sx, sy) in seeds:
        c = rnd.choice([P["pink"], "#B8174F", "#D42F6E", P["pink"]])
        o += f'<ellipse cx="{f(sx)}" cy="{f(sy)}" rx="{f(r * .075)}" ry="{f(r * .095)}" fill="{c}" transform="rotate({rnd.randint(0, 180)} {f(sx)} {f(sy)})"/>'
        o += f'<circle cx="{f(sx - r * .025)}" cy="{f(sy - r * .03)}" r="{f(r * .022)}" fill="{P["white"]}" opacity=".8"/>'
    for k in range(6):
        a = math.radians(k * 60)
        o += f'<path d="M{f(cx + r * .12 * math.cos(a))},{f(cy + r * .12 * math.sin(a))} L{f(cx + r * .82 * math.cos(a))},{f(cy + r * .82 * math.sin(a))}" stroke="{P["cream"]}" stroke-width="{f(r * .045)}" stroke-linecap="round"/>'
    o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * .12)}" fill="{P["cream"]}"/>'
    return o


def pomegranate_whole(cx, cy, r):
    o = f'<ellipse cx="{f(cx)}" cy="{f(cy + r * .85)}" rx="{f(r * 1.05)}" ry="{f(r * .2)}" fill="#071C17" opacity=".55"/>'
    o += f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="#C9333F"/>'
    o += f'<path d="{blob(cx - r * .12, cy - r * .2, r * .78, r * .66, 3, n=9, jit=.05)}" fill="{P["flame"]}"/>'
    o += f'<path d="{blob(cx - r * .28, cy - r * .42, r * .3, r * .2, 4, n=8, jit=.05)}" fill="{P["coral"]}"/>'
    crown = f"M{f(cx - r * .26)},{f(cy - r * .9)}"
    for k, dx in enumerate([-.26, -.18, -.09, 0, .09, .18, .26]):
        y = cy - r * (1.22 if k % 2 else .92)
        crown += f" L{f(cx + dx * r)},{f(y)}"
    o += f'<path d="{crown} Z" fill="{P["clay"]}" stroke="{P["clay"]}" stroke-width="6" stroke-linejoin="round"/>'
    return o


layers = []

# L0 — sky lit from above (no sun yet)
sky = bg(P["aqua"])
sky += f'<rect x="-200" y="-200" width="2320" height="470" fill="{P["mint"]}"/>' + spray("M-200,270 H2120 V320 H-200 Z", P["mint"], fade="down")
sky += f'<rect x="-200" y="-200" width="2320" height="380" fill="{P["cream"]}"/>' + spray("M-200,180 H2120 V230 H-200 Z", P["cream"], fade="down")
sky += radial_spray(960, -60, 520, P["white"], inner=.35, gid="s03a")
sky += radial_spray(380, 240, 300, P["rose"], inner=0, opacity=.35, gid="s03b")
sky += radial_spray(1560, 210, 340, P["rose"], inner=0, opacity=.3, gid="s03c")
layers.append(layer("L0-sky", 0.0, sky))

# L1 — distant mountains, pale with air
far = ""
def peaks(y, hmin, hmax, wmin, wmax, seed):
    rnd, x, pts = R(seed), -300, []
    while x < 2260:
        pts.append((x, y + rnd.uniform(-10, 30)))
        w = rnd.uniform(wmin, wmax)
        pts.append((x + w * rnd.uniform(.4, .6), y - rnd.uniform(hmin, hmax)))
        x += w
    pts.append((x, y))
    d = f"M{f(pts[0][0])},{f(pts[0][1])}" + "".join(f" L{f(px)},{f(py)}" for px, py in pts[1:])
    return d, d + f" L{f(pts[-1][0])},1230 L{f(pts[0][0])},1230 Z"
for (yy, hmin, hmax, seed, fill, rim) in [(470, 90, 200, 5, "#A6C9D6", P["white"]), (540, 60, 150, 6, "#6FAFA6", P["mint"])]:
    top, body = peaks(yy, hmin, hmax, 240, 420, seed)
    far += f'<path d="{body}" fill="{fill}" filter="url(#paper)" stroke="{fill}" stroke-width="18" stroke-linejoin="round"/>'
    far += f'<path d="{body}" fill="url(#pat-tri)" opacity=".3"/>'
    far += f'<path d="{top}" fill="none" stroke="{rim}" stroke-width="5" stroke-linejoin="round" opacity=".8" transform="translate(0 -9)"/>'
layers.append(layer("L1-far", 0.12, far))

# L2 — rolling green hills with leaf-dash texture and little round trees
top, body = hill(rand_pts(600, 55, 380, 11))
mid = f'<path d="{body}" fill="{P["leaf"]}" filter="url(#paper)"/>'
mid += f'<path d="{body}" fill="url(#pat-leaf)" opacity=".55"/>' + contours(top, P["spring"], 3, 16, 3, .7)
mid += f'<path d="{top}" fill="none" stroke="{P["spring"]}" stroke-width="6"/>'
rnd = R(31)
for x in [470, 610, 760, 1060, 1230, 1380]:
    yy = 590 + rnd.uniform(-10, 30)
    mid += f'<path d="M{x},{f(yy + 30)} L{x},{f(yy - 20)}" stroke="#2C4A38" stroke-width="7"/>'
    mid += f'<ellipse cx="{x}" cy="{f(yy - 45)}" rx="26" ry="34" fill="{P["moss"]}"/><ellipse cx="{x - 4}" cy="{f(yy - 54)}" rx="17" ry="22" fill="{P["spring"]}"/>'
layers.append(layer("L2-mid", 0.25, mid))

# L3 — the sea rushing back off both edges, foam flying outward
def runoff(side):
    s = side
    edge_pts = [(960 + s * 640, 1000), (960 + s * 740, 800), (960 + s * 860, 660), (960 + s * 1000, 610), (960 + s * 1180, 650)]
    top = smooth(edge_pts)
    body = top + f" L{960 + s * 1180},1230 L{960 + s * 640},1230 Z"
    o = f'<path d="{body}" fill="{P["teal"]}" filter="url(#paper)"/>' + contours(top, P["aqua"], 6, 18, 3, .8, dx=s * 14)
    o += f'<path d="{top}" fill="none" stroke="{P["mint"]}" stroke-width="6" stroke-linecap="round"/>'
    rnd = R(40 + side)
    for k in range(9):  # foam scallops on the crest
        x0, y0 = 960 + s * (800 + k * 24), 742 - k * 11 + rnd.uniform(-4, 4)
        rr = 15 - k * .7
        o += (f'<path d="M{f(x0 - s * rr)},{f(y0)} A{f(rr)},{f(rr)} 0 1 {1 if s > 0 else 0} {f(x0 + s * rr)},{f(y0)} '
              f'A{f(rr * .55)},{f(rr * .55)} 0 0 {0 if s > 0 else 1} {f(x0 + s * rr * .1)},{f(y0 - 2)}" fill="none" stroke="{P["white"]}" stroke-width="4" stroke-linecap="round"/>')
    for k in range(14):  # speed lines: running away
        y0 = rnd.uniform(560, 900)
        x0 = 960 + s * rnd.uniform(800, 1050)
        o += f'<path d="M{f(x0)},{f(y0)} l{f(s * rnd.uniform(40, 110))},{f(rnd.uniform(4, 14))}" stroke="{P["white"]}" stroke-width="4" stroke-linecap="round" opacity=".75"/>'
    return o

layers.append(layer("L3-waters", 0.35, runoff(-1) + runoff(1)))

# LT — the thread: hidden behind the left hill, down through the valley, up over the right hill
td = smooth([(-160, 600), (120, 640), (330, 625), (560, 690), (820, 770), (1000, 755), (1170, 770), (1360, 690),
             (1610, 560), (1850, 520), (2080, 520)])
layers.append(layer("LT-thread", 0.45, thread(td)))

# L4 — near hills with seed-dot rows, and the trees
npts = [(215, 1230), (225, 880), (250, 700), (340, 592), (520, 650), (700, 760), (900, 805), (1100, 808), (1300, 735),
        (1590, 574), (1690, 640), (1705, 860), (1712, 1230)]
top = smooth(npts)
near = f'<path d="{top} Z" fill="{P["moss"]}" filter="url(#paper)"/>'
near += f'<path d="{top} Z" fill="url(#pat-seed)" opacity=".28"/>'
near += f'<path d="{smooth(npts[1:-1])}" fill="none" stroke="{P["spring"]}" stroke-width="6" stroke-linecap="round"/>'
near += contours(smooth(npts[2:-2]), P["leaf"], 3, 22, 4, .8)
near += olive(330, 615, 1.0, 50)
near += fig_tree(800, 815, .95, 60)
near += palm(1590, 600, .9, 70)
layers.append(layer("L4-near", 0.6, near))

layers.append(layer("L5-blossom", 0.62, almond(1180, 820, .95, 80), origin=(1180, 820)))

# L6 — foreground: ferns uncurling, grasses, seed heads, wheat, the pomegranates
fg = f'<path d="{ridge(990, 26, 260, 90)}" fill="#0F3B30" filter="url(#paper)"/>'
fg += contours(smooth(rand_pts(1030, 14, 300, 91)), "#1D5A47", 3, 22, 4, .9)
rnd = R(92)
fg += frond(40, 1040, -70, 260, 1.0, P["leaf"], P["spring"], droop=.3, pinna=40)
fg += frond(120, 1060, -100, 230, 1.0, P["moss"], P["leaf"], droop=.3, pinna=38)
fg += fiddlehead(220, 1060, 150, 1, P["spring"])
fg += fiddlehead(290, 1070, 110, -1, P["leaf"], R0=26)
fg += sunflower(450, 1010, 250, .95, 93) + sunflower(590, 1030, 170, .7, 94)
fg += wheat(700, 1010, 230, 30, 1.0) + wheat(745, 1020, 200, -20, .9) + wheat(785, 1030, 240, 40, 1.0)
fg += pomegranate_whole(1555, 925, 80)
fg += pomegranate_half(1385, 950, 100, 95)
for x in [360, 640, 880, 1010, 1180, 1260, 1680, 1760]:
    fg += tuft(x, 1005 + rnd.uniform(0, 20), rnd.uniform(60, 110), rnd, [P["spring"], P["leaf"], "#58B368"])
fg += clock(1690, 1010, 210, 1.0) + clock(1790, 1020, 150, .8)
fg += frond(1880, 1060, -110, 250, 1.0, P["leaf"], P["spring"], droop=.3, pinna=40)
fg += fiddlehead(1940, 1060, 160, -1, P["spring"])
for x in [960, 1110, 1480, 1630]:
    fg += tuft(x, 1040, rnd.uniform(50, 80), rnd, [P["spring"], "#58B368"])
layers.append(layer("L6-front", 1.0, fg))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s03-land.svg")
write(out, svg(layers, extra_defs=spray_defs() + flower_defs(), title="Dry land appears and the earth sprouts"))
