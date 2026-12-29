"""Shared visual effects: rain, lightning, sparkles, light rays, vortex, lighting pass."""
import math

import skia

from .kit import ADD, MULT, P, SCREEN, catmull, clamp, col, glow, hexs, lerp, linear, mixc, radial, rand, smooth

W, H = 1280, 720


def rain(c, t, rect, n=120, a=0.35, color="#cfd8ff", speed=1600, slant=0.18, length=38, seed=1):
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    p = P(color, a, stroke=1.6)
    for i in range(n):
        u = rand(i, seed)
        v = rand(i, seed + 1)
        y = y0 + ((v * h + t * speed * (0.8 + 0.4 * u)) % h)
        x = x0 + ((u * w + y * slant) % w)
        c.drawLine(x, y, x - slant * length, y - length, p)


def lightning_bolt(c, x, y0, y1, t_seed, width=6, a=1.0):
    pts = [(x, y0)]
    yy, xx = y0, x
    k = 0
    while yy < y1:
        yy += 40 + rand(k, t_seed) * 50
        xx += (rand(k, t_seed + 3) - 0.5) * 90
        pts.append((xx, min(yy, y1)))
        k += 1
    pth = skia.Path()
    pth.moveTo(*pts[0])
    for q in pts[1:]:
        pth.lineTo(*q)
    c.drawPath(pth, P("#bcd4ff", a * 0.5, stroke=width * 4, blur=width * 2))
    c.drawPath(pth, P("#ffffff", a, stroke=width))


def sparkles(c, t, cx, cy, r, n=24, a=1.0, color="#fff2b0", seed=5, size=6.0):
    for i in range(n):
        ang = rand(i, seed) * math.tau + t * (0.3 + rand(i, seed + 1) * 0.6)
        rr = r * (0.2 + 0.8 * rand(i, seed + 2))
        x, y = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr * 0.8
        tw = 0.5 + 0.5 * math.sin(t * (3 + rand(i, seed + 3) * 5) + i)
        s = size * (0.5 + tw)
        star4(c, x, y, s, color, a * tw)


def star4(c, x, y, s, color="#ffffff", a=1.0):
    if a <= 0.01:
        return
    pth = skia.Path()
    pth.moveTo(x, y - s * 2)
    pth.quadTo(x, y, x + s * 2, y)
    pth.quadTo(x, y, x, y + s * 2)
    pth.quadTo(x, y, x - s * 2, y)
    pth.quadTo(x, y, x, y - s * 2)
    c.drawPath(pth, P(color, a))
    glow(c, x, y, s * 3, color, a * 0.5)


def rays(c, x, y, n, length, width, color="#fff6d8", a=0.15, rot=0.0, spread=math.tau):
    for i in range(n):
        ang = rot + spread * i / n
        dx, dy = math.cos(ang), math.sin(ang)
        pth = skia.Path()
        nx, ny = -dy, dx
        pth.moveTo(x, y)
        pth.lineTo(x + dx * length + nx * width, y + dy * length + ny * width)
        pth.lineTo(x + dx * length - nx * width, y + dy * length - ny * width)
        pth.close()
        c.drawPath(pth, P(shader=radial(x, y, length, [(0, color, a), (1, color, 0)])))


def dust(c, t, rect, n=40, a=0.35, color="#fff3d0", seed=9):
    x0, y0, x1, y1 = rect
    for i in range(n):
        u, v = rand(i, seed), rand(i, seed + 1)
        x = x0 + (u * (x1 - x0) + math.sin(t * 0.3 + i) * 20) % (x1 - x0)
        y = y0 + (v * (y1 - y0) - t * 8 * (0.5 + u)) % (y1 - y0)
        tw = 0.5 + 0.5 * math.sin(t * 1.5 + i * 1.7)
        c.drawCircle(x, y, 1.5 + 2 * rand(i, seed + 2), P(color, a * tw))


def vortex(c, t, cx, cy, strength=1.0, palette=("#1b1446", "#3b2a8a", "#f2c94c", "#ff7a59")):
    """Swirling tunnel of light and pages (screen space)."""
    c.drawPaint(P(shader=radial(cx, cy, 900, [(0, "#fff2c0", 1), (0.12, "#f6b54a", 1), (0.4, palette[1], 1),
                                              (1, palette[0], 1)])))
    for ring in range(14):
        rr = ((ring / 14.0) + t * 0.35) % 1.0
        r = 40 + rr * rr * 1100
        a = 0.35 * (1 - rr) * strength
        pth = skia.Path()
        for k in range(48):
            ang = k / 48 * math.tau + t * 1.2 + ring * 0.7
            wob = 1 + 0.08 * math.sin(ang * 3 + t * 2)
            px, py = cx + math.cos(ang) * r * wob, cy + math.sin(ang) * r * wob * 0.62
            (pth.moveTo if k == 0 else pth.lineTo)(px, py)
        pth.close()
        c.drawPath(pth, P(palette[2] if ring % 2 else palette[3], a, stroke=6 + 14 * rr))
    for i in range(60):  # streaking motes
        ang = rand(i, 3) * math.tau + t * (0.6 + rand(i, 4))
        rr = ((rand(i, 5) + t * (0.4 + rand(i, 6) * 0.6)) % 1.0)
        r = 30 + rr * rr * 900
        x, y = cx + math.cos(ang) * r, cy + math.sin(ang) * r * 0.62
        c.drawCircle(x, y, 1 + rr * 5, P("#fffbe8", 0.8 * (1 - rr * 0.6)))
    for i in range(10):  # flying pages
        rr = ((rand(i, 7) + t * 0.3) % 1.0)
        ang = rand(i, 8) * math.tau + t * 0.9
        r = 80 + rr * rr * 800
        x, y = cx + math.cos(ang) * r, cy + math.sin(ang) * r * 0.62
        s = 8 + rr * 60
        c.save(); c.translate(x, y); c.rotate(math.degrees(ang + t * 2))
        c.drawRect(skia.Rect.MakeXYWH(-s * 0.7, -s * 0.5, s * 1.4, s), P("#f7ecd0", 0.85 * (1 - rr * 0.5)))
        for k in range(3):
            c.drawLine(-s * 0.5, -s * 0.25 + k * s * 0.22, s * 0.5, -s * 0.25 + k * s * 0.22, P("#9b8a6a", 0.6,
                                                                                              stroke=1 + s * 0.02))
        c.restore()


def light_pass(c, ambient, lights, strength=1.0):
    """Multiply the frame by a light map: ambient colour + additive light pools.
    lights: [(sx, sy, radius, hex, intensity)] in screen space."""
    if strength <= 0.001:
        return
    amb = mixc("#ffffff", ambient, strength)
    lp = skia.Paint()
    lp.setBlendMode(MULT)
    c.saveLayer(None, lp)
    c.drawPaint(P(amb))
    for (x, y, r, h, k) in lights:
        if r <= 0 or k <= 0:
            continue
        c.drawCircle(x, y, r, P(shader=radial(x, y, r, [(0, h, min(1.0, k)), (0.45, h, min(1.0, k) * 0.55),
                                                       (1, h, 0)]), blend=ADD))
    c.restore()


def bloom(c, lights, k=0.35):
    for (x, y, r, h, inten) in lights:
        if r > 0 and inten > 0:
            c.drawCircle(x, y, r * 0.6, P(shader=radial(x, y, r * 0.6, [(0, h, k * inten), (1, h, 0)]), blend=SCREEN))


def vignette(c, a=0.35):
    c.drawRect(skia.Rect.MakeWH(W, H), P(shader=radial(W / 2, H / 2, W * 0.75, [(0, "#000000", 0), (0.6, "#000000", 0),
                                                                                 (1, "#000000", a)])))


def flash(c, a, color="#ffffff"):
    if a > 0.001:
        c.drawRect(skia.Rect.MakeWH(W, H), P(color, clamp(a)))
