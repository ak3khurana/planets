"""
The Scarlet Thread — shared illustration kit.

Every scene is a 1920x1080 SVG (16:9, the video frame) whose artwork bleeds
out to BLEED on every side so the camera can drift, push in and parallax
without showing an edge.  The book crops the centre 1670x1080 (≈ a 17x11in
spread), so keep faces, hands and key action inside BOOK_SAFE.

Scene structure (the video renderer relies on it):
  <svg> <defs/> then a flat list of top-level layer groups, back to front:
    <g id="L0-sky"   data-depth="0.05" style="isolation:isolate"> ... </g>
    <g id="L1-..."   data-depth="0.2"> ... </g>
    <g id="LT-thread" data-depth="0.5">  (the thread, see thread())
    <g id="L9-..."   data-depth="1.0">   (nearest foreground)
    <g id="LG-grain">                    (static grain, always last)
  data-depth 0 = infinitely far (never moves), 1 = nearest plane.
  Blend modes stay *inside* a layer; layers composite normally, so the
  still image and the animated video always match.
"""
import math, random

W, H = 1920, 1080
BLEED_X, BLEED_Y = 120, 80
BOX = (-BLEED_X, -BLEED_Y, W + 2 * BLEED_X, H + 2 * BLEED_Y)  # x, y, w, h
BOOK_SAFE = (125, 40, 1670, 1000)

# Movement I ink set ("The Good Beginning").  Hex values only: no CSS vars,
# so files render identically everywhere.
P = dict(
    ink="#12162E", night="#1C2752", indigo="#2B2F6B", plum="#3B1F4F", violet="#6B3FA0",
    tealdeep="#0E5C63", teal="#1F8A8A", aqua="#57C4B8", mint="#A9E0C9",
    sun="#F7C548", saffron="#F29E38", flame="#EE6A3C", coral="#F0857A",
    pink="#E8479A", rose="#F6A8C8", leaf="#3E9B4F", spring="#8CC84B", moss="#2F6B45",
    cream="#FFF3DA", paper="#FBEBD0", white="#FFFBEF", sand="#E9C98F", clay="#B8643A",
    # the thread: gold before the Fall, scarlet after it
    gold="#F4C04A", gold_hi="#FFE7A3", gold_lo="#B9821E",
    scarlet="#C8102E", scarlet_hi="#F05A6A", scarlet_lo="#7E0A1C",
)

KIT_DEFS = f"""
<filter id="stipple" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
  <!-- turns a soft alpha gradient into riso-style sprayed dots -->
  <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="11" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1" result="na"/>
  <feComposite in="SourceAlpha" in2="na" operator="arithmetic" k1="0" k2="1" k3="1" k4="-0.5" result="m"/>
  <feComponentTransfer in="m" result="mt"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 0" result="solid"/>
  <feComposite in="solid" in2="mt" operator="in"/>
</filter>
<filter id="rough" x="-3%" y="-3%" width="106%" height="106%">
  <!-- hand-cut paper wobble on edges -->
  <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="5" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="paper" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB">
  <!-- cut-paper plane casting a soft shadow on the plane behind -->
  <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#070918" flood-opacity="0.45"/>
</filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur stdDeviation="28" result="b"/>
  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
<filter id="grainf" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="2" stitchTiles="stitch"/>
  <feColorMatrix type="saturate" values="0"/>
  <feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
</filter>
<radialGradient id="g-glow"><stop offset="0" stop-color="{P['white']}" stop-opacity="1"/><stop offset="1" stop-color="{P['white']}" stop-opacity="0"/></radialGradient>
<radialGradient id="g-dark"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="g-fade-down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="g-fade-up" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
"""


def f(x):
    """Compact number formatting."""
    return f"{x:.1f}".rstrip("0").rstrip(".")


def svg(layers, extra_defs="", title=""):
    x, y, w, h = BOX
    t = f"<title>{title}</title>" if title else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'viewBox="0 0 {W} {H}" width="{W}" height="{H}" data-bleed="{x} {y} {w} {h}">{t}'
        f"<defs>{KIT_DEFS}{extra_defs}</defs>" + "".join(layers) + grain() + "</svg>"
    )


def layer(id, depth, body, origin=None, extra=""):
    o = f' data-origin="{origin[0]} {origin[1]}"' if origin else ""
    return f'<g id="{id}" data-depth="{depth}"{o} style="isolation:isolate"{extra}>{body}</g>'


def grain(opacity=0.16):
    x, y, w, h = BOX
    return (f'<g id="LG-grain" data-depth="0" style="mix-blend-mode:overlay" opacity="{opacity}">'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" filter="url(#grainf)"/></g>')


def bg(color):
    x, y, w, h = BOX
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>'


def thread(d, color="gold", width=7, extra=""):
    """The signature thread.  Three strokes on one path: shadow, body, sheen.
    The renderer draws it on with stroke-dashoffset, so keep it ONE path,
    drawn in the direction the story travels (left to right)."""
    c, hi, lo = P[color], P[color + "_hi"], P[color + "_lo"]
    return (
        f'<path class="thread" d="{d}" fill="none" stroke="#070918" stroke-opacity=".35" stroke-width="{width + 5}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 7)"/>'
        f'<path class="thread" d="{d}" fill="none" stroke="{lo}" stroke-width="{width + 2}" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path class="thread" d="{d}" fill="none" stroke="{c}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path class="thread" d="{d}" fill="none" stroke="{hi}" stroke-width="{max(1.5, width * .28)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(-1 -2)" opacity=".9"{extra}/>'
    )


def smooth(points, closed=False):
    """Catmull-Rom spline through points -> cubic bezier path data."""
    pts = list(points)
    if closed:
        pts = [pts[-1]] + pts + [pts[0], pts[1]]
    else:
        pts = [pts[0]] + pts + [pts[-1]]
    d = f"M{f(pts[1][0])},{f(pts[1][1])}"
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p2[0])},{f(p2[1])}"
    return d + (" Z" if closed else "")


def ridge(y, amp, step, seed, x0=None, x1=None, bottom=None, jitter=0.5):
    """A filled landform/wave band: smooth random top edge at ~y, filled down to bottom."""
    rnd = random.Random(seed)
    x0 = -BLEED_X - 40 if x0 is None else x0
    x1 = W + BLEED_X + 40 if x1 is None else x1
    bottom = H + BLEED_Y + 40 if bottom is None else bottom
    pts, x = [], x0
    while x <= x1 + step:
        pts.append((x, y + amp * (rnd.random() * 2 - 1) * (1 if rnd.random() > jitter * .3 else .3)))
        x += step
    d = smooth(pts)
    return d + f" L{f(pts[-1][0])},{f(bottom)} L{f(pts[0][0])},{f(bottom)} Z"


def wave_band(y, amp, wl, phase=0, x0=None, x1=None, bottom=None, sharp=False):
    """Regular sea swell: crests every wl px. sharp=True gives scalloped crests."""
    x0 = -BLEED_X - wl if x0 is None else x0
    x1 = W + BLEED_X + wl if x1 is None else x1
    bottom = H + BLEED_Y + 40 if bottom is None else bottom
    x = x0 - (phase % wl)
    d = f"M{f(x)},{f(y)}"
    while x < x1:
        if sharp:  # scallop: arcs bulging upward
            d += f" A{f(wl / 2)},{f(amp)} 0 0 1 {f(x + wl)},{f(y)}"
        else:
            d += f" q{f(wl / 4)},{f(-amp)} {f(wl / 2)},0 t{f(wl / 2)},0"
        x += wl
    return d + f" L{f(x)},{f(bottom)} L{f(x0 - wl)},{f(bottom)} Z"


def blade(L, w, bend=0.0):
    """A tapering blade/feather/ray from (0,0) to (L,0). bend curves it upward."""
    b = bend * L
    return (f"M0,{f(-w / 2)} Q{f(L * .45)},{f(-w * .75 - b)} {f(L)},{f(-b * 1.2)} "
            f"Q{f(L * .5)},{f(w * .7 - b)} 0,{f(w / 2)} Z")


def vesica(cx, cy, w, h):
    """Pointed oval (mandorla), vertical."""
    k = w * 0.62
    return (f"M{f(cx)},{f(cy - h / 2)} C{f(cx + k)},{f(cy - h * .25)} {f(cx + k)},{f(cy + h * .25)} {f(cx)},{f(cy + h / 2)} "
            f"C{f(cx - k)},{f(cy + h * .25)} {f(cx - k)},{f(cy - h * .25)} {f(cx)},{f(cy - h / 2)} Z")


def star4(cx, cy, r, thin=0.22):
    """Four-point sparkle."""
    t = r * thin
    return (f"M{f(cx)},{f(cy - r)} Q{f(cx + t)},{f(cy - t)} {f(cx + r)},{f(cy)} Q{f(cx + t)},{f(cy + t)} {f(cx)},{f(cy + r)} "
            f"Q{f(cx - t)},{f(cy + t)} {f(cx - r)},{f(cy)} Q{f(cx - t)},{f(cy - t)} {f(cx)},{f(cy - r)} Z")


def starfield(n, seed, box=None, rmin=1.2, rmax=3.2, colors=("#FFF3DA",), sparkle=0.06, avoid=None):
    rnd = random.Random(seed)
    x0, y0, w, h = box or BOX
    out = []
    for _ in range(n):
        x, y = x0 + rnd.random() * w, y0 + rnd.random() * h
        if avoid and avoid(x, y):
            continue
        r = rmin + (rmax - rmin) * rnd.random() ** 2.5
        c = rnd.choice(colors)
        if rnd.random() < sparkle:
            out.append(f'<path d="{star4(x, y, r * 4.5)}" fill="{c}"/>')
        else:
            out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}" opacity="{f(.55 + .45 * rnd.random())}"/>')
    return "".join(out)


def spray(d, color, fade="down", opacity=1, extra=""):
    """Riso spray shading: a shape whose fill fades out, turned into dots."""
    gid = {"down": "g-fade-down", "up": "g-fade-up"}.get(fade, fade)
    return (f'<g filter="url(#stipple)" opacity="{opacity}"{extra}><path d="{d}" fill="{color}" '
            f'mask="url(#m-{gid})"/></g>')


def spray_defs():
    """Masks used by spray(); include once via extra_defs if you use spray()."""
    x, y, w, h = BOX
    out = ""
    for gid, (y1, y2) in {"g-fade-down": (0, 1), "g-fade-up": (1, 0)}.items():
        out += (f'<linearGradient id="lm-{gid}" x1="0" y1="{y1}" x2="0" y2="{y2}"><stop offset="0" stop-color="#fff"/>'
                f'<stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
                f'<mask id="m-{gid}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#lm-{gid})"/></mask>')
    return out


def radial_spray(cx, cy, r, color, inner=0.0, opacity=1, gid=None):
    """Round sprayed halo: solid in the middle, dotted toward the rim."""
    gid = gid or f"rs{abs(hash((cx, cy, r, color))) % 99999}"
    return (f'<radialGradient id="{gid}"><stop offset="{inner}" stop-color="{color}"/>'
            f'<stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>'
            f'<g filter="url(#stipple)" opacity="{opacity}"><circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="url(#{gid})"/></g>')


def write(path, content):
    with open(path, "w") as fh:
        fh.write(content)
    print("wrote", path, f"{len(content) // 1024} KB")


def swell_pts(y, amp, wl, seed, x0=None, x1=None):
    """Irregular rolling-sea top edge: rounded crests, varied spacing and height."""
    rnd = random.Random(seed)
    x = (-BLEED_X - wl) if x0 is None else x0
    x1 = (W + BLEED_X + wl) if x1 is None else x1
    pts = []
    while x < x1:
        a = amp * rnd.uniform(.55, 1.15)
        pts.append((x, y - a))
        step = wl * rnd.uniform(.75, 1.25)
        pts.append((x + step * .5, y + amp * rnd.uniform(.15, .45)))
        x += step
    return pts


def swell(y, amp, wl, seed, fill, line, lines=5, gap=16, sw=3, op=.5, crest=None, crest_w=5, shadow=True, bottom=None):
    """A filled sea swell with woodcut-like contour lines that follow its crest."""
    pts = swell_pts(y, amp, wl, seed)
    top = smooth(pts)
    b = H + BLEED_Y + 40 if bottom is None else bottom
    body = top + f" L{f(pts[-1][0])},{f(b)} L{f(pts[0][0])},{f(b)} Z"
    out = f'<path d="{body}" fill="{fill}"' + (' filter="url(#paper)"' if shadow else "") + "/>"
    for k in range(1, lines + 1):
        o = op * (1 - (k - 1) / (lines + 1))
        out += (f'<path d="{top}" fill="none" stroke="{line}" stroke-width="{sw}" stroke-linecap="round" '
                f'opacity="{f(o)}" transform="translate({(k % 2) * 9} {k * gap})"/>')
    if crest:
        out += f'<path d="{top}" fill="none" stroke="{crest}" stroke-width="{crest_w}" stroke-linecap="round"/>'
    return out
