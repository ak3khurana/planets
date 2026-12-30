"""Scene 06 — "Let the earth bring forth living creatures" (Genesis 1:24-25).
Day 6, before the people: a procession of land animals walking right (toward
the next scene, where the image-bearers stand) across layered hills under a
warm pink sky.  The sun exists now, small and high.  Big beasts on the middle
planes, small creatures in front, tiny crawling things in the nearest grass.
The gold thread runs along the ground, over the big animals' feet and behind
the small ones, weaving through the whole procession.

Suggested motion for the video (layer ids):
  L0-sky       static; very slow 1.03 push-in for the whole frame.
  L1-sun       rays turn ~4 deg over the shot; glow breathes in opacity.
  L2-farhills  drift left 10 px.
  L3-giants    elephant, giraffe, tree: drift left 25 px.
  L4-beasts    lion, horse, bear: drift left 45 px (the procession "walks").
  LT-thread    draw on left to right as the camera pans; drift left 55 px.
  L5-small     lamb, rabbit, hedgehog: drift left 75 px.
  L6-grass     snail, ants, beetle, flowers: drift left 110 px, slight 1-2 px bob.
"""
import sys, os, random, math
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from svgkit import *

defs = spray_defs()


# ---------- helpers (scene-local) ----------
def eye(cx, cy, s, color=None, hi=None, lid=None):
    color = color or P["ink"]
    hi = hi or P["cream"]
    out = (f'<path d="M{f(cx - s)},{f(cy)} Q{f(cx)},{f(cy - s * .75)} {f(cx + s)},{f(cy)} '
           f'Q{f(cx)},{f(cy + s * .6)} {f(cx - s)},{f(cy)} Z" fill="{color}"/>')
    out += f'<circle cx="{f(cx + s * .25)}" cy="{f(cy - s * .15)}" r="{f(s * .24)}" fill="{hi}"/>'
    if lid:
        out += (f'<path d="M{f(cx - s * 1.15)},{f(cy - s * .05)} Q{f(cx)},{f(cy - s * 1.05)} {f(cx + s * 1.1)},{f(cy - s * .15)}" '
                f'fill="none" stroke="{lid}" stroke-width="{f(s * .3)}" stroke-linecap="round"/>')
    return out


def place(body, x, y, s=1.0, flip=False):
    sx = -s if flip else s
    return f'<g transform="translate({f(x)} {f(y)}) scale({f(sx)} {f(s)})">{body}</g>'


def clip(cid, d):
    global defs
    defs += f'<clipPath id="{cid}"><path d="{d}"/></clipPath>'
    return f'url(#{cid})'


def patches(box, spacing, size, color, seed, op=1.0, jitter=.35):
    """Rounded giraffe-like patches on a jittered grid."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    out, row, y = [], 0, y0
    while y < y1:
        x = x0 + (spacing / 2 if row % 2 else 0)
        while x < x1:
            cx = x + rnd.uniform(-jitter, jitter) * spacing
            cy = y + rnd.uniform(-jitter, jitter) * spacing
            r = size * rnd.uniform(.8, 1.1)
            pts = []
            n = rnd.choice([5, 6, 6, 7])
            for k in range(n):
                a = k / n * math.tau + rnd.uniform(-.25, .25)
                rr = r * rnd.uniform(.75, 1.0)
                pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
            out.append(f'<path d="{smooth(pts, closed=True)}" fill="{color}" opacity="{op}"/>')
            x += spacing
        y += spacing * .86
        row += 1
    return "".join(out)


def dashes(box, n, L, w, color, seed, angle=(-25, 25), op=.6):
    """Leaf-dash / fur-dash texture."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    out = []
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        a = rnd.uniform(*angle)
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(L / 2)}" ry="{f(w / 2)}" fill="{color}" '
                   f'opacity="{f(op)}" transform="rotate({f(a)} {f(x)} {f(y)})"/>')
    return "".join(out)


def scallop_rows(box, wl, amp, gap, color, sw, op, seed=1):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    out, r, y = [], 0, y0
    while y < y1:
        off = (wl / 2) * (r % 2)
        d, x = "", x0 - off
        while x < x1:
            d += f"M{f(x)},{f(y)} A{f(wl / 2)},{f(amp)} 0 0 1 {f(x + wl)},{f(y)} "
            x += wl
        out.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{sw}" opacity="{op}" stroke-linecap="round"/>')
        y += gap
        r += 1
    return "".join(out)


def hill(points, fill, line, lines=5, gap=16, sw=3, op=.5, crest=None, crest_w=4, shadow=True, bottom=None):
    """A ground plane with an exact top edge (so feet land on it) + woodcut contours."""
    top = smooth(points)
    b = H + BLEED_Y + 60 if bottom is None else bottom
    body = top + f" L{f(points[-1][0])},{f(b)} L{f(points[0][0])},{f(b)} Z"
    out = f'<path d="{body}" fill="{fill}"' + (' filter="url(#paper)"' if shadow else "") + "/>"
    for k in range(1, lines + 1):
        o = op * (1 - (k - 1) / (lines + 1))
        out += (f'<path d="{top}" fill="none" stroke="{line}" stroke-width="{sw}" stroke-linecap="round" '
                f'opacity="{f(o)}" transform="translate({(k % 2) * 11} {k * gap})"/>')
    if crest:
        out += f'<path d="{top}" fill="none" stroke="{crest}" stroke-width="{crest_w}" stroke-linecap="round"/>'
    return out, body


def flower(x, y, r, petal, center, stem=None, h=0):
    out = ""
    if stem:
        out += f'<path d="M{f(x)},{f(y + h)} Q{f(x - 6)},{f(y + h / 2)} {f(x)},{f(y)}" fill="none" stroke="{stem}" stroke-width="4" stroke-linecap="round"/>'
    for k in range(6):
        a = k / 6 * math.tau
        out += f'<circle cx="{f(x + r * .62 * math.cos(a))}" cy="{f(y + r * .62 * math.sin(a))}" r="{f(r * .45)}" fill="{petal}"/>'
    return out + f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .38)}" fill="{center}"/>'


def grass_tuft(x, y, n, hmin, hmax, colors, seed, spread=60):
    rnd = random.Random(seed)
    out = ""
    for _ in range(n):
        L = rnd.uniform(hmin, hmax)
        a = -90 + rnd.uniform(-22, 22)
        bx = x + rnd.uniform(-spread / 2, spread / 2)
        out += (f'<path d="{blade(L, rnd.uniform(10, 18), bend=rnd.uniform(-.06, .06))}" fill="{rnd.choice(colors)}" '
                f'transform="translate({f(bx)} {f(y)}) rotate({f(a)})"/>')
    return out


# ---------- animals: local coords, feet on y=0, facing right ----------
def elephant():
    E, E2, EAR = "#6E6BB0", "#4D4A8C", "#8D87CB"
    body = ("M-170,-150 C-172,-262 -80,-300 20,-296 C100,-292 150,-258 158,-190 L160,-120 "
            "C160,-100 148,-92 128,-92 L-140,-92 C-162,-92 -170,-112 -170,-150 Z")
    o = ""
    o += f'<path d="M-165,-215 C-190,-185 -196,-145 -186,-112" fill="none" stroke="{E2}" stroke-width="9" stroke-linecap="round"/>'
    o += f'<path d="{blade(30, 16)}" fill="{P["plum"]}" transform="translate(-186 -112) rotate(80)"/>'
    for x in (-142, 62):  # far legs
        o += f'<rect x="{x}" y="-128" width="50" height="128" rx="16" fill="{E2}"/>'
    o += f'<path d="{body}" fill="{E}"/>'
    o += f'<g clip-path="{clip("cl-el", body)}">'
    o += scallop_rows((-200, -270, 200, -90), 46, 12, 24, "#8B88C6", 3, .55, seed=4)
    o += spray(body, E2, fade="up", opacity=.55)
    o += '</g>'
    for x in (-114, 92):  # near legs
        o += f'<rect x="{x}" y="-132" width="56" height="132" rx="18" fill="{E}"/>'
        o += f'<path d="M{x + 4},-70 Q{x + 28},-62 {x + 52},-70 M{x + 4},-50 Q{x + 28},-42 {x + 52},-50" fill="none" stroke="{E2}" stroke-width="3" opacity=".7"/>'
        for k in range(3):
            o += f'<path d="M{x + 8 + k * 15},0 a7,7 0 0 1 14,0 Z" fill="{P["cream"]}"/>'
    # head
    head = "M112,-286 C165,-322 240,-304 254,-242 C264,-198 254,-162 236,-142 L200,-128 C166,-148 126,-168 110,-210 Z"
    o += f'<path d="{head}" fill="{E}"/>'
    # trunk, ringed
    t1 = "M234,-178 C258,-128 258,-86 250,-56"
    t2 = "M250,-60 C244,-28 252,-6 274,-12"
    o += f'<path d="{t1}" fill="none" stroke="{E}" stroke-width="42" stroke-linecap="round"/>'
    o += f'<path d="{t2}" fill="none" stroke="{E}" stroke-width="26" stroke-linecap="round"/>'
    o += f'<path d="{t1}" fill="none" stroke="{E2}" stroke-width="30" stroke-dasharray="3 13" opacity=".55"/>'
    o += f'<path d="{t2}" fill="none" stroke="{E2}" stroke-width="18" stroke-dasharray="3 11" opacity=".55"/>'
    # tusk
    o += f'<path d="M222,-150 C246,-128 268,-116 296,-122 C272,-104 240,-108 214,-134 Z" fill="{P["cream"]}"/>'
    # ear, laid over the head's back like a great fan
    ear = "M168,-282 C110,-306 62,-262 64,-196 C66,-140 104,-108 150,-118 C176,-150 186,-226 168,-282 Z"
    o += f'<path d="{ear}" fill="{EAR}"/>'
    o += f'<path d="M156,-262 C114,-276 86,-238 88,-194 C90,-154 116,-134 144,-140 C160,-170 166,-224 156,-262 Z" fill="{P["rose"]}" opacity=".75"/>'
    o += f'<g clip-path="{clip("cl-ear", "M156,-262 C114,-276 86,-238 88,-194 C90,-154 116,-134 144,-140 C160,-170 166,-224 156,-262 Z")}">'
    o += scallop_rows((70, -280, 180, -120), 30, 8, 16, P["pink"], 2.5, .5, seed=2) + '</g>'
    o += eye(212, -232, 10, lid=E2)
    return o


def giraffe():
    Y, Y2, PATCH, DARK = P["sun"], "#D9A23A", "#C0602F", P["plum"]
    o = ""
    o += f'<path d="M-116,-290 C-128,-250 -134,-215 -136,-182" fill="none" stroke="{Y2}" stroke-width="7" stroke-linecap="round"/>'
    o += f'<path d="{blade(34, 16)}" fill="{DARK}" transform="translate(-136 -184) rotate(95)"/>'
    for x in (-84, 52):  # far legs
        o += f'<rect x="{x}" y="-262" width="20" height="262" rx="10" fill="{Y2}"/>'
        o += f'<circle cx="{x + 10}" cy="-118" r="12" fill="{Y2}"/>'
        o += f'<rect x="{x - 2}" y="-14" width="24" height="14" rx="4" fill="{DARK}"/>'
    body = ("M-122,-272 C-128,-322 -70,-348 0,-352 C70,-358 112,-336 116,-296 C119,-262 100,-246 70,-246 "
            "L-96,-246 C-116,-246 -120,-257 -122,-272 Z")
    neck = "M40,-318 C68,-402 108,-482 150,-548 L198,-530 C156,-470 124,-388 114,-298 Z"
    head = ("M146,-566 C174,-592 218,-586 248,-560 C266,-544 266,-522 250,-514 C230,-506 200,-520 170,-528 "
            "C150,-534 138,-548 146,-566 Z")
    # mane along the back of the neck
    for k in range(18):
        t = k / 17
        x, y = 44 + t * (150 - 44), -322 + t * (-552 + 322)
        o += f'<path d="{blade(15, 11)}" fill="{PATCH}" transform="translate({f(x + 2)} {f(y)}) rotate({f(-158 + 6 * t)})"/>'
    whole = body + " " + neck
    o += f'<path d="{body}" fill="{Y}"/><path d="{neck}" fill="{Y}"/>'
    o += f'<g clip-path="{clip("cl-gir", whole)}">' + patches((-130, -560, 200, -240), 40, 15, PATCH, 7) + '</g>'
    o += f'<g clip-path="{clip("cl-gir2", body)}">' + spray(body, "#B86A2A", fade="up", opacity=.35) + '</g>'
    for x in (-58, 82):  # near legs
        o += f'<rect x="{x}" y="-262" width="21" height="262" rx="10" fill="{Y}"/>'
        o += f'<circle cx="{x + 10.5}" cy="-118" r="13" fill="{Y}"/>'
        o += f'<rect x="{x - 2}" y="-14" width="25" height="14" rx="4" fill="{DARK}"/>'
    # ossicones + ear + head
    for (x0, x1) in ((166, 160), (186, 188)):
        o += f'<path d="M{x0},-572 L{x1},-608" stroke="{PATCH}" stroke-width="9" stroke-linecap="round"/>'
        o += f'<circle cx="{x1}" cy="-610" r="8" fill="{DARK}"/>'
    o += f'<path d="M154,-560 C132,-578 108,-578 96,-566 C112,-552 134,-550 154,-550 Z" fill="{Y2}"/>'
    o += f'<path d="{head}" fill="{Y}"/>'
    o += f'<path d="M226,-556 C244,-550 258,-538 258,-526 C246,-516 230,-520 218,-526 Z" fill="{P["sand"]}"/>'
    o += f'<circle cx="250" cy="-540" r="3.5" fill="{DARK}"/>'
    o += f'<circle cx="182" cy="-540" r="9" fill="{PATCH}" opacity=".5"/>'
    o += eye(196, -556, 9, lid=PATCH)
    return o


def lion():
    L, L2, MANE = P["saffron"], "#D47E24", [P["flame"], P["clay"], "#C9522A", P["flame"], "#A84426"]
    o = ""
    o += f'<path d="M-124,-176 C-176,-182 -196,-240 -170,-282" fill="none" stroke="{L}" stroke-width="11" stroke-linecap="round"/>'
    for a in (-120, -90, -60, -150):
        o += f'<path d="{blade(36, 16)}" fill="{P["clay"]}" transform="translate(-170 -282) rotate({a})"/>'
    # far legs (darker), mid-stride
    o += f'<path d="M-62,-150 C-58,-100 -50,-56 -44,-16" fill="none" stroke="{L2}" stroke-width="32" stroke-linecap="round"/>'
    o += f'<path d="M52,-150 C46,-100 38,-56 30,-16" fill="none" stroke="{L2}" stroke-width="32" stroke-linecap="round"/>'
    for x in (-44, 30):
        o += f'<ellipse cx="{x + 10}" cy="-9" rx="23" ry="10" fill="{L2}"/>'
    body = ("M-132,-152 C-136,-208 -92,-226 -30,-224 L60,-220 C110,-218 128,-186 126,-152 "
            "C124,-126 110,-114 92,-114 L-108,-114 C-126,-114 -132,-132 -132,-152 Z")
    o += f'<path d="{body}" fill="{L}"/>'
    o += f'<g clip-path="{clip("cl-lion", body)}">'
    o += dashes((-130, -220, 120, -120), 22, 30, 7, L2, 3, angle=(-10, 10), op=.45)
    o += spray(body, "#B85E1C", fade="up", opacity=.45) + '</g>'
    # near legs
    o += f'<path d="M-96,-150 C-104,-100 -112,-56 -104,-16" fill="none" stroke="{L}" stroke-width="36" stroke-linecap="round"/>'
    o += f'<path d="M86,-150 C90,-100 96,-56 98,-16" fill="none" stroke="{L}" stroke-width="35" stroke-linecap="round"/>'
    for x in (-104, 98):
        o += f'<ellipse cx="{x + 10}" cy="-9" rx="25" ry="11" fill="{L}"/>'
        o += f'<path d="M{x + 16},-14 v9 M{x + 26},-14 v9" stroke="{L2}" stroke-width="3" stroke-linecap="round"/>'
    o += '<g transform="translate(0 -26)">'
    hx, hy = 118, -178
    rnd = random.Random(12)
    for k in range(34):
        a = k / 34 * 360 + rnd.uniform(-3, 3)
        ln = rnd.uniform(72, 108)
        o += (f'<path d="{blade(ln, rnd.uniform(26, 36), bend=.06)}" fill="{MANE[k % len(MANE)]}" '
              f'transform="translate({hx} {hy}) rotate({f(a)})"/>')
    o += f'<circle cx="{hx}" cy="{hy}" r="62" fill="{MANE[2]}"/>'
    o += f'<path d="M108,-232 a16,16 0 0 1 30,-2 Z" fill="{L}"/>'
    o += f'<path d="M84,-182 C84,-216 112,-232 140,-228 C170,-224 186,-202 192,-178 C200,-152 190,-128 168,-124 C140,-118 100,-130 90,-150 C86,-160 84,-170 84,-182 Z" fill="{P["sun"]}"/>'
    o += f'<path d="M150,-168 C170,-176 196,-170 202,-154 C206,-138 190,-126 170,-128 C154,-130 144,-150 150,-168 Z" fill="{P["cream"]}"/>'
    o += f'<path d="M190,-176 C202,-176 208,-170 206,-163 C200,-158 190,-160 184,-166 Z" fill="{P["plum"]}"/>'
    o += f'<path d="M196,-160 L194,-148 M194,-148 L176,-145" fill="none" stroke="{P["plum"]}" stroke-width="3" stroke-linecap="round"/>'
    o += eye(152, -194, 9.5, lid="#B85E1C")
    o += '</g>'
    return o


def horse():
    C, C2, M = "#B5552F", "#8A3B22", P["plum"]
    o = ""
    # tail
    for k, (a, ln) in enumerate([(100, 150), (112, 140), (88, 130), (124, 110)]):
        o += f'<path d="{blade(ln, 34, bend=-.08)}" fill="{M if k % 2 == 0 else "#5A2D5E"}" transform="translate(-138 -232) rotate({a})"/>'
    # far legs
    o += f'<path d="M-104,-160 L-112,-80 L-100,-12" fill="none" stroke="{C2}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
    o += f'<path d="M64,-160 L70,-80 L66,-12" fill="none" stroke="{C2}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>'
    for x in (-108, 58):
        o += f'<rect x="{x}" y="-16" width="26" height="16" rx="4" fill="{P["ink"]}"/>'
    body = ("M-142,-202 C-147,-254 -92,-274 -20,-270 L70,-266 C122,-264 142,-232 142,-197 "
            "C142,-167 122,-152 97,-152 L-117,-152 C-140,-152 -142,-177 -142,-202 Z")
    neck = "M60,-262 C90,-306 128,-354 166,-378 L204,-348 C178,-312 154,-262 140,-202 Z"
    o += f'<path d="{neck}" fill="{C}"/><path d="{body}" fill="{C}"/>'
    o += f'<g clip-path="{clip("cl-horse", body)}">'
    rnd = random.Random(5)
    for _ in range(16):
        o += f'<circle cx="{f(rnd.uniform(-140, -30))}" cy="{f(rnd.uniform(-262, -170))}" r="{f(rnd.uniform(6, 13))}" fill="{P["sand"]}" opacity=".28"/>'
    o += spray(body, "#6E2A18", fade="up", opacity=.45) + '</g>'
    # near legs: back leg straight, front leg lifted mid-stride
    o += f'<path d="M-76,-170 L-72,-90 L-84,-14" fill="none" stroke="{C}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
    o += f'<rect x="-98" y="-16" width="28" height="16" rx="4" fill="{P["ink"]}"/>'
    o += f'<path d="M100,-168 L114,-96 L98,-52" fill="none" stroke="{C}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
    o += f'<path d="M99,-58 L93,-40" stroke="{P["ink"]}" stroke-width="26" stroke-linecap="butt"/>'
    # head
    head = "M156,-388 C184,-402 210,-388 218,-360 L246,-292 C252,-272 240,-256 222,-258 C206,-261 194,-276 186,-296 L154,-350 C146,-366 146,-382 156,-388 Z"
    o += f'<path d="{blade(46, 18)}" fill="{C}" transform="translate(170 -384) rotate(-100)"/>'
    o += f'<path d="{head}" fill="{C}"/>'
    o += f'<path d="M226,-292 C238,-284 246,-276 246,-266 C240,-258 226,-260 216,-270 Z" fill="{C2}" opacity=".7"/>'
    o += f'<circle cx="236" cy="-280" r="3.5" fill="{P["ink"]}"/>'
    o += f'<path d="{blade(80, 13)}" fill="{P["cream"]}" opacity=".9" transform="translate(186 -372) rotate(66)"/>'
    o += eye(194, -352, 9, lid=C2)
    # mane flowing back along the crest
    for k in range(10):
        t = k / 9
        x, y = 168 - t * 104, -382 + t * 118
        o += f'<path d="{blade(70 - 20 * t, 26, bend=-.1)}" fill="{M if k % 2 else "#5A2D5E"}" transform="translate({f(x)} {f(y)}) rotate({f(168 - 8 * t)})"/>'
    for k in range(3):
        o += f'<path d="{blade(40, 14)}" fill="{P["rose"]}" opacity=".55" transform="translate({f(150 - k * 36)} {f(-360 + k * 40)}) rotate(170)"/>'
    return o


def bear():
    B, B2, MZ = "#6A3F31", "#4A2B22", P["sand"]
    o = ""
    for x in (-120, 46):
        o += f'<rect x="{x}" y="-124" width="44" height="124" rx="18" fill="{B2}"/>'
    body = ("M-152,-118 C-162,-180 -104,-214 -32,-214 C6,-214 28,-240 62,-236 C104,-230 124,-190 124,-148 "
            "C124,-110 108,-84 86,-84 L-126,-84 C-146,-84 -152,-100 -152,-118 Z")
    o += f'<path d="{body}" fill="{B}"/>'
    o += f'<g clip-path="{clip("cl-bear", body)}">'
    o += dashes((-150, -236, 124, -90), 60, 26, 8, B2, 9, angle=(-40, -10), op=.75)
    o += dashes((-120, -236, 100, -200), 14, 30, 6, P["clay"], 10, angle=(-15, 5), op=.55)
    o += spray(body, "#2E1A15", fade="up", opacity=.45) + '</g>'
    for x in (-96, 72):
        o += f'<rect x="{x}" y="-128" width="46" height="128" rx="18" fill="{B}"/>'
        for k in range(3):
            o += f'<path d="M{x + 26 + k * 7},-4 l7,3" stroke="{P["cream"]}" stroke-width="3" stroke-linecap="round"/>'
    # head, carried low
    o += f'<circle cx="124" cy="-198" r="17" fill="{B}"/><circle cx="124" cy="-198" r="8" fill="{P["clay"]}"/>'
    o += f'<path d="M100,-172 C100,-200 124,-214 150,-210 C176,-206 192,-190 200,-170 L224,-158 C236,-152 234,-136 222,-132 L182,-122 C150,-118 112,-128 104,-148 C101,-156 100,-164 100,-172 Z" fill="{B}"/>'
    o += f'<path d="M176,-170 C196,-166 222,-160 228,-150 C230,-138 220,-132 206,-130 L180,-128 C168,-138 166,-160 176,-170 Z" fill="{MZ}"/>'
    o += f'<path d="M222,-160 C232,-160 238,-154 236,-146 C228,-142 220,-146 216,-152 Z" fill="{P["ink"]}"/>'
    o += eye(160, -180, 8, lid=B2)
    return o


def lamb():
    W1, W2, F = P["cream"], "#E8D7B8", "#4A3550"
    o = ""
    for x in (-58, 28):
        o += f'<rect x="{x}" y="-56" width="12" height="56" rx="5" fill="{F}" opacity=".8"/>'
    rnd = random.Random(14)
    wool = []
    for k in range(22):
        a = k / 22 * math.tau
        wool.append((-12 + 74 * math.cos(a) + rnd.uniform(-5, 5), -92 + 40 * math.sin(a) + rnd.uniform(-4, 4), rnd.uniform(22, 30)))
    for (x, y, r) in wool:
        o += f'<circle cx="{f(x)}" cy="{f(y + 5)}" r="{f(r)}" fill="{W2}"/>'
    o += f'<ellipse cx="-12" cy="-92" rx="76" ry="44" fill="{W1}"/>'
    for (x, y, r) in wool:
        o += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{W1}"/>'
    for k in range(9):  # curl marks
        x, y = rnd.uniform(-70, 40), rnd.uniform(-120, -66)
        o += f'<path d="M{f(x)},{f(y)} a9,9 0 1 1 9,9" fill="none" stroke="{W2}" stroke-width="3" stroke-linecap="round"/>'
    for x in (-36, 46):
        o += f'<rect x="{x}" y="-60" width="13" height="60" rx="5" fill="{F}"/>'
    # head
    o += f'<path d="{blade(44, 20)}" fill="{F}" transform="translate(70 -126) rotate(170)"/>'
    o += f'<path d="M60,-142 C80,-156 108,-150 118,-128 L128,-100 C132,-86 124,-76 112,-78 C92,-82 70,-96 62,-114 C58,-124 56,-134 60,-142 Z" fill="{F}"/>'
    for (x, y, r) in [(66, -146, 13), (82, -154, 12), (96, -150, 10)]:
        o += f'<circle cx="{x}" cy="{y}" r="{r}" fill="{W1}"/>'
    o += eye(100, -122, 7, color=P["ink"], hi=P["cream"], lid=P["rose"])
    o += f'<path d="M118,-90 q4,4 0,8" fill="none" stroke="{P["rose"]}" stroke-width="3" stroke-linecap="round"/>'
    return o


def rabbit():
    R, R2 = "#D9AE76", "#B98A54"
    o = ""
    o += f'<path d="{blade(78, 24, bend=.05)}" fill="{R2}" transform="translate(34 -112) rotate(-104)"/>'
    o += f'<ellipse cx="-14" cy="-46" rx="58" ry="46" fill="{R}"/>'
    o += f'<circle cx="-66" cy="-54" r="15" fill="{P["cream"]}"/>'
    o += f'<ellipse cx="22" cy="-58" rx="30" ry="40" fill="{R}"/>'
    o += f'<ellipse cx="30" cy="-40" rx="16" ry="26" fill="{P["cream"]}" opacity=".85"/>'
    o += f'<ellipse cx="-20" cy="-6" rx="36" ry="9" fill="{R2}"/>'
    o += f'<ellipse cx="36" cy="-6" rx="14" ry="7" fill="{R}"/>'
    o += f'<circle cx="44" cy="-100" r="28" fill="{R}"/>'
    o += f'<path d="{blade(84, 26, bend=.04)}" fill="{R}" transform="translate(40 -118) rotate(-96)"/>'
    o += f'<path d="{blade(64, 12, bend=.04)}" fill="{P["rose"]}" transform="translate(41 -126) rotate(-96)"/>'
    o += f'<circle cx="72" cy="-94" r="4" fill="{P["pink"]}"/>'
    o += eye(54, -106, 7, lid=R2)
    return o


def hedgehog():
    o = ""
    rnd = random.Random(31)
    cols = [P["clay"], "#7A4A32", P["sand"], "#5A3527"]
    for k in range(44):
        a = 180 + k / 43 * 190 + rnd.uniform(-4, 4)
        o += (f'<path d="{blade(rnd.uniform(46, 66), 12)}" fill="{cols[k % 4]}" '
              f'transform="translate({f(-8 + rnd.uniform(-6, 6))} -26) rotate({f(a)})"/>')
    o += f'<path d="M-62,-8 C-60,-44 -20,-60 18,-50 C46,-44 62,-30 82,-14 C86,-8 82,-2 74,-2 L-56,-2 C-62,-2 -62,-4 -62,-8 Z" fill="{P["sand"]}"/>'
    o += f'<path d="M-58,-14 C-50,-52 -6,-70 30,-50 C10,-40 -14,-30 -58,-14 Z" fill="#7A4A32"/>'
    o += f'<circle cx="84" cy="-12" r="6" fill="{P["ink"]}"/>'
    o += eye(42, -30, 6)
    for x in (-34, 20):
        o += f'<ellipse cx="{x}" cy="-1" rx="9" ry="4" fill="{P["ink"]}" opacity=".8"/>'
    return o


def snail():
    o = f'<path d="M-30,0 C-30,-14 -10,-18 20,-16 C50,-14 68,-14 76,-30 L84,-50 M76,-30 L92,-44" fill="none" stroke="{P["sand"]}" stroke-width="8" stroke-linecap="round"/>'
    o += f'<path d="M-34,0 C-34,-16 -6,-20 24,-18 C52,-16 66,-12 76,-4 C80,0 76,2 70,2 L-30,2 Z" fill="{P["sand"]}"/>'
    o += f'<circle cx="84" cy="-52" r="4" fill="{P["ink"]}"/><circle cx="93" cy="-46" r="4" fill="{P["ink"]}"/>'
    o += f'<circle cx="8" cy="-38" r="34" fill="{P["pink"]}"/>'
    o += f'<path d="M8,-38 m0,0 a4,4 0 0 1 6,4 a9,9 0 0 1 -14,6 a15,15 0 0 1 4,-24 a22,22 0 0 1 26,10 a29,29 0 0 1 -14,34" fill="none" stroke="{P["cream"]}" stroke-width="4" stroke-linecap="round"/>'
    return o


def beetle():
    o = ""
    for k, x in enumerate((-14, 4, 22)):
        o += f'<path d="M{x},-14 l{-10 + k * 6},16" stroke="{P["ink"]}" stroke-width="3.5" stroke-linecap="round"/>'
    o += f'<ellipse cx="0" cy="-20" rx="34" ry="20" fill="{P["tealdeep"]}"/>'
    o += f'<path d="M-30,-22 C-20,-38 18,-40 32,-22" fill="none" stroke="{P["aqua"]}" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
    o += f'<path d="M-32,-20 L30,-20" stroke="{P["ink"]}" stroke-width="2.5" opacity=".7"/>'
    o += f'<circle cx="38" cy="-18" r="11" fill="{P["ink"]}"/>'
    o += f'<path d="M44,-26 q10,-14 22,-12 M46,-22 q14,-6 22,2" fill="none" stroke="{P["ink"]}" stroke-width="2.5" stroke-linecap="round"/>'
    for (x, y) in ((-12, -26), (10, -14), (-2, -12)):
        o += f'<circle cx="{x}" cy="{y}" r="3.5" fill="{P["mint"]}" opacity=".6"/>'
    return o


def ant(carry=None):
    o = ""
    for x0 in (-4, 2, 8):
        o += f'<path d="M{x0},-8 l-6,8 M{x0},-8 l6,8" stroke="{P["ink"]}" stroke-width="1.8" stroke-linecap="round"/>'
    o += f'<ellipse cx="-12" cy="-9" rx="8" ry="6" fill="{P["ink"]}"/><circle cx="2" cy="-9" r="4.5" fill="{P["ink"]}"/><circle cx="13" cy="-11" r="5" fill="{P["ink"]}"/>'
    o += f'<path d="M16,-15 q4,-8 10,-8" fill="none" stroke="{P["ink"]}" stroke-width="1.8"/>'
    if carry:
        o += f'<path d="{blade(26, 14)}" fill="{carry}" transform="translate(14 -16) rotate(-60)"/>'
    return o


# ---------- the scene ----------
layers = []

# L0 — warm pink sky, soft glows, cut-paper cloud bands
defs += (f'<radialGradient id="s06g1"><stop offset="0" stop-color="{P["rose"]}" stop-opacity=".95"/>'
         f'<stop offset=".55" stop-color="{P["rose"]}" stop-opacity=".35"/><stop offset="1" stop-color="{P["rose"]}" stop-opacity="0"/></radialGradient>'
         f'<linearGradient id="s06g2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="{P["coral"]}" stop-opacity=".9"/>'
         f'<stop offset="1" stop-color="{P["coral"]}" stop-opacity="0"/></linearGradient>')
sky = bg(P["pink"])
sky += f'<rect x="-160" y="300" width="2240" height="360" fill="url(#s06g2)"/>'
sky += f'<circle cx="1600" cy="168" r="820" fill="url(#s06g1)"/>'

def cloud(x, y, w, h, o, seed):
    """Mid-century cloud: stacked capsules of rose and cream, softly sprayed underneath."""
    rnd = random.Random(seed)
    out = f'<g opacity="{o}">'
    rows = [(0, w, P["rose"]), (w * rnd.uniform(.12, .25), w * rnd.uniform(.5, .65), P["rose"]),
            (w * rnd.uniform(.3, .4), w * rnd.uniform(.25, .35), P["cream"])]
    for k, (dx, ww, c) in enumerate(rows):
        yy = y - k * h * .8
        out += f'<rect x="{f(x + dx)}" y="{f(yy)}" width="{f(ww)}" height="{f(h)}" rx="{f(h / 2)}" fill="{c}" opacity="{.95 if k < 2 else .55}"/>'
    out += spray(f"M{f(x + h / 2)},{f(y + h * .5)} L{f(x + w - h / 2)},{f(y + h * .5)} L{f(x + w - h / 2)},{f(y + h)} L{f(x + h / 2)},{f(y + h)} Z", P["coral"], fade="up", opacity=.6)
    return out + '</g>'
for (x, y, w, h, o, sd) in [(140, 210, 420, 40, .9, 1), (1080, 360, 440, 42, .85, 2), (610, 140, 250, 30, .75, 3)]:
    sky += cloud(x, y, w, h, o, sd)
layers.append(layer("L0-sky", 0.02, sky))

# L1 — the sun, now made (Day 4), small and high
SX, SY = 1600, 168
sun = f'<circle cx="{SX}" cy="{SY}" r="230" fill="url(#g-glow)" opacity=".55"/>'
rnd = random.Random(40)
for k in range(28):
    a = k * 360 / 28
    sun += (f'<path d="{blade(rnd.uniform(60, 104), 14)}" fill="{[P["sun"], P["cream"]][k % 2]}" opacity=".85" '
            f'transform="translate({SX} {SY}) rotate({f(a)}) translate(70 0)"/>')
sun += f'<circle cx="{SX}" cy="{SY}" r="66" fill="{P["sun"]}"/><circle cx="{SX}" cy="{SY}" r="50" fill="{P["cream"]}"/>'
layers.append(layer("L1-sun", 0.04, sun, origin=(SX, SY)))

# L2 — far hills (paler, nearer the sky) with tiny lollipop trees
far1, _ = hill([(-200, 590), (150, 545), (480, 575), (820, 520), (1180, 560), (1520, 530), (1850, 565), (2120, 540)],
               P["aqua"], P["mint"], lines=4, gap=14, sw=3, op=.5, shadow=False)
far2, _ = hill([(-200, 650), (220, 625), (600, 655), (980, 620), (1380, 650), (1760, 618), (2120, 640)],
               "#2E9F96", P["aqua"], lines=5, gap=15, sw=3, op=.55, crest=P["mint"], crest_w=3)
trees = ""
for (x, y, r) in [(300, 552, 22), (340, 558, 15), (980, 528, 20), (1020, 534, 14), (1450, 540, 18), (1720, 548, 22)]:
    trees += f'<rect x="{x - 3}" y="{y}" width="6" height="{r * 1.4}" fill="{P["tealdeep"]}"/>'
    trees += f'<circle cx="{x}" cy="{y - r * .4}" r="{r}" fill="{P["teal"]}"/>'
layers.append(layer("L2-farhills", 0.12, far1 + trees + far2))

# L3 — the giants' rise: elephant, giraffe, and the tree the giraffe browses
g3, b3 = hill([(-200, 770), (120, 742), (420, 738), (700, 746), (1000, 760), (1350, 770), (1700, 752), (2120, 765)],
              P["teal"], P["aqua"], lines=5, gap=17, sw=3, op=.55, crest=P["mint"], crest_w=4)
tree = f'<path d="M1012,760 C1006,640 1018,470 996,300 L1030,300 C1040,470 1036,640 1046,760 Z" fill="{P["plum"]}"/>'
tree += f'<path d="M1010,420 C980,380 950,360 920,350 M1030,380 C1070,340 1110,320 1140,318" fill="none" stroke="{P["plum"]}" stroke-width="16" stroke-linecap="round"/>'
canopy = [(860, 250, 110, 54, P["moss"]), (1130, 262, 120, 50, P["moss"]), (1000, 230, 160, 70, P["leaf"]),
          (900, 300, 100, 44, P["leaf"]), (1110, 300, 110, 46, P["leaf"]), (1010, 280, 170, 54, P["spring"])]
for (cx, cy, rx, ry, c) in canopy:
    tree += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}"/>'
cpath = " ".join(f"M{cx - rx},{cy} a{rx},{ry} 0 1 0 {2 * rx},0 a{rx},{ry} 0 1 0 {-2 * rx},0" for (cx, cy, rx, ry, c) in canopy)
tree += f'<g clip-path="{clip("cl-canopy", cpath)}">' + dashes((740, 170, 1260, 360), 120, 22, 8, P["moss"], 22, angle=(-50, 50), op=.7)
tree += dashes((740, 170, 1260, 300), 40, 20, 7, P["sun"], 23, angle=(-40, 40), op=.55) + '</g>'
giants = tree + g3
giants += place(elephant(), 262, 748, 1.0)
giants += place(giraffe(), 690, 750, 1.0)
layers.append(layer("L3-giants", 0.3, giants))

# L4 — the beasts' meadow: lion, horse, bear
g4, b4 = hill([(-200, 862), (200, 846), (600, 842), (900, 848), (1250, 843), (1560, 847), (1850, 840), (2120, 856)],
              P["leaf"], P["spring"], lines=6, gap=18, sw=3, op=.55, crest=P["spring"], crest_w=4)
beasts = g4
beasts += place(lion(), 800, 852, 1.05)
beasts += place(horse(), 1290, 852, 1.02)
beasts += place(bear(), 1578, 852, .92)
layers.append(layer("L4-beasts", 0.5, beasts))

# LT — the thread runs along the ground: over the beasts' feet, behind the small ones
td = smooth([(-160, 600), (90, 660), (290, 790), (440, 888), (640, 850), (900, 842), (1090, 902),
             (1290, 858), (1490, 935), (1690, 846), (1840, 792), (1960, 640), (2080, 500)])
layers.append(layer("LT-thread", 0.6, thread(td)))

# L5 — the front meadow: lamb, rabbit, hedgehog
g5, b5 = hill([(-200, 985), (250, 968), (650, 972), (1050, 966), (1450, 974), (1850, 965), (2120, 980)],
              P["moss"], P["leaf"], lines=5, gap=18, sw=4, op=.75, crest=P["spring"], crest_w=4)
small = g5
small += place(lamb(), 430, 976, 1.0)
small += place(rabbit(), 1080, 972, 1.0)
small += place(hedgehog(), 1500, 976, 1.0)
small += grass_tuft(250, 972, 7, 30, 54, [P["spring"], P["leaf"]], 1)
small += grass_tuft(760, 972, 6, 26, 48, [P["spring"], P["leaf"]], 2)
small += grass_tuft(1760, 970, 7, 30, 54, [P["spring"], P["leaf"]], 3)
layers.append(layer("L5-small", 0.75, small))

# L6 — the nearest grass: things that creep
g6 = f'<path d="M-200,1046 C200,1036 500,1042 900,1038 C1300,1034 1600,1044 2120,1036 L2120,1200 L-200,1200 Z" fill="#1E4D33" filter="url(#paper)"/>'
g6 += f'<path d="M-200,1046 C200,1036 500,1042 900,1038 C1300,1034 1600,1044 2120,1036" fill="none" stroke="{P["leaf"]}" stroke-width="4"/>'
for (x, s) in [(-90, 1.3), (60, 1.0), (520, .9), (1000, .8), (1380, .9), (1820, 1.0), (2000, 1.3)]:
    g6 += grass_tuft(x, 1050, 9, 60 * s, 150 * s, [P["spring"], P["leaf"], P["moss"]], int(x) + 5, spread=90)
for (x, y, r, pc, cc, hh) in [(150, 980, 16, P["sun"], P["flame"], 70), (590, 990, 13, P["cream"], P["sun"], 60),
                              (900, 995, 12, P["rose"], P["pink"], 50), (1300, 990, 14, P["sun"], P["flame"], 60),
                              (1880, 972, 18, P["cream"], P["pink"], 80)]:
    g6 += flower(x, y, r, pc, cc, stem=P["leaf"], h=hh)
g6 += place(snail(), 265, 1044, 1.0)
for k, x in enumerate((640, 690, 742, 796, 852)):
    g6 += place(ant(carry=P["pink"] if k == 2 else (P["spring"] if k == 4 else None)), x, 1043 - k * .4, 1.15)
g6 += place(beetle(), 1650, 1044, 1.05)
layers.append(layer("L6-grass", 1.0, g6))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "001", "s06-creatures.svg")
write(out, svg(layers, extra_defs=defs, title="Let the earth bring forth living creatures"))
