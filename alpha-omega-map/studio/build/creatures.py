"""Creatures: Drakon and his three raptors, and the Ark Crew animals.

Everything that stands on two legs (Drakon, the raptors, the birds, Joey and Mei) uses the human
skeleton from humans.py with exactly the same bone names and parenting, so every human pose, IK arm
pose, gesture and walk works on them unchanged; wings and short arms are the arm bones. Extra bones come
after the human ones: `jaw` (head), `tail1..3` (from hips), `trunk1..3` (head). Four-legged animals use
quad_bones from animals.py.

Run: python3 creatures.py drakon doubt ...   (writes ../web/assets/chars/<name>.json/.bin)"""
from types import SimpleNamespace

import numpy as np

from sdf import Capsule, Character, Ellipsoid, Group, RBox, Shape, Sphere, Torus, rot
from humans import Body, mat, surface_z
from animals import quad_bones

OUT = "../web/assets/chars"


# ---------------------------------------------------------------- shared helpers
class G(Group):
    """A Group whose field skips shapes far from each point (same surface, much faster for big creatures
    made of many small parts). Points outside a shape's box plus a margin treat that shape as far away."""

    def sdf(self, p):
        d = None
        for s in self.shapes:
            lo, hi = s.box()
            m = s.k + 4 * self.res + 0.02
            near = np.all((p >= lo - m) & (p <= hi + m), axis=1)
            v = np.full(len(p), 1e3)
            if near.any():
                v[near] = s.d(p[near])
            if d is None:
                d = v
            elif s.mode == "add":
                d = _smin(d, v, s.k)
            elif s.mode == "sub":
                d = -_smin(-d, v, s.k)
            elif s.mode == "int":
                d = -_smin(-d, -v, s.k)
        return d

    def mesh(self):
        v, n, f = super().mesh()
        bad = np.linalg.norm(n, axis=1) < 0.5
        if bad.any():   # flat spots in the field (rare): use the faces' normals there
            fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
            acc = np.zeros_like(v)
            for i in range(3):
                np.add.at(acc, f[:, i], fn)
            acc /= np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-12)
            n[bad] = acc[bad]
            n[np.linalg.norm(n, axis=1) < 0.5] = [0, 1, 0]
        return v, n, f


def _smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def human_rig(ch, J, extra=()):
    """The human skeleton (humans.Body.bones) from a joint dict, then any extra bones."""
    Body.bones(SimpleNamespace(j=J), ch)
    for n, par, pos in extra:
        ch.bone(n, par, pos)


def field(shapes):
    return G("probe", {}, shapes, res=0.01)


def surf(shapes, p0, d, t0, t1, it=40):
    """Point where the ray p0 + t*d leaves the shapes (inside at t0, outside at t1)."""
    g = field(shapes)
    p0, d = np.asarray(p0, float), np.asarray(d, float)
    lo, hi = t0, t1
    for _ in range(it):
        m = (lo + hi) / 2
        if g.sdf((p0 + m * d)[None])[0] < 0:
            lo = m
        else:
            hi = m
    return p0 + (lo + hi) / 2 * d


def place_eyes(hs, ex, ey, er, zr, sink=0.5, bone="head", toe=0.0):
    """Sit two eyes in the head shapes `hs` at x=+-ex, height ey; carve their sockets. `toe` turns each eye
    outward by that many degrees (0 = both look straight ahead)."""
    eyes = []
    for sx in (1, -1):
        fz = surface_z(hs, sx * ex, ey, z0=zr[0], z1=zr[1])
        a = np.radians(toe) * sx
        c = np.array([sx * ex, ey, fz]) - np.array([np.sin(a), 0, np.cos(a)]) * er * sink
        eyes.append([float(v) for v in c])
    for c in eyes:
        hs.append(Ellipsoid(c, (er * 1.04, er * 1.16, er * 1.04)).at(bone, er * 0.12, "sub"))
    return eyes


def face_meta(eyes, er, iris, lid, rect, mouth_y=0.0, mouth_w=0.05, brow=None, blush=0.0, lashes=False, **kw):
    """Face description for character.js (same keys as the humans' and animals.face_meta) plus creature flags:
    slit, irisSize, pupilSize, sclera, eyeGlow, noMouth."""
    ey = eyes[0][1]
    F = {"eyes": eyes, "eyeR": er, "iris": iris, "lid": lid, "rect": list(rect), "mouth": [0, mouth_y],
         "mouthW": mouth_w, "browY": ey + er * 1.5, "browColor": brow, "browW": er * 1.2, "lashes": lashes,
         "blush": blush, "skin": lid, "lip": "#5a2a2a", "animal": True}
    F.update(kw)
    return F


def lerp(a, b, t):
    return np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def along(a, b):
    """Rotation whose local Y axis points from a to b, local X kept as close to world X as possible."""
    y = unit(np.asarray(b, float) - np.asarray(a, float))
    x = np.array([1.0, 0, 0]) - y[0] * y
    if np.linalg.norm(x) < 0.2:
        x = np.array([0, 0, 1.0]) - y[2] * y
    x = unit(x)
    z = np.cross(x, y)
    return np.stack([x, y, z], axis=1)


def inflate(s, a):
    """A copy of a shape grown by `a` (for color patches laid over a body: bellies, masks, socks)."""
    import copy
    t = copy.copy(s)
    if isinstance(s, Sphere):
        t.r = s.r + a
    elif isinstance(s, Ellipsoid):
        t.rad = s.rad + a
    elif isinstance(s, Capsule):
        t.ra, t.rb = s.ra + a, s.rb + a
    elif isinstance(s, RBox):
        t.h, t.r = s.h + a, s.r + a
    elif isinstance(s, Torus):
        t.rm = s.rm + a
    return t


def xform(shapes, pivot, k=1.0, R=None, off=(0, 0, 0)):
    """Copies of shapes scaled by k, rotated by R about a pivot, then moved by off (resize, tilt or move a head)."""
    import copy
    pv = np.asarray(pivot, float)
    M = np.eye(3) if R is None else np.asarray(R, float)
    S = lambda p: pv + M @ ((np.asarray(p, float) - pv) * k) + np.asarray(off, float)
    out = []
    for s in shapes:
        t = copy.copy(s)
        if isinstance(s, Capsule):
            t.a, t.b, t.ra, t.rb = S(s.a), S(s.b), s.ra * k, s.rb * k
        elif isinstance(s, Sphere):
            t.c, t.r = S(s.c), s.r * k
        elif isinstance(s, (Ellipsoid, RBox, Torus, Leaf)):
            t.c = S(s.c)
            if isinstance(s, Ellipsoid):
                t.rad = s.rad * k
            elif isinstance(s, RBox):
                t.h, t.r = s.h * k, s.r * k
            elif isinstance(s, Torus):
                t.Rm, t.rm = s.Rm * k, s.rm * k
            else:
                t.o, t.Rr, t.t, t.hb = s.o * k, s.Rr * k, s.t * k, s.hb * k
            if R is not None:
                t.R = M @ (s.R if s.R is not None else np.eye(3))
        t.k = s.k * k
        out.append(t)
    return out


class Spine:
    """A polyline through a body (head to tail) with a radius at each point. Regions such as a belly band,
    dorsal markings or plate grooves are measured around it."""

    def __init__(self, pts, radii):
        self.P = np.array(pts, float)
        self.r = np.array(radii, float)
        seg = np.linalg.norm(np.diff(self.P, axis=0), axis=1)
        self.s = np.concatenate([[0], np.cumsum(seg)])

    def closest(self, p):
        best = np.full(len(p), np.inf)
        S = np.zeros(len(p))
        Q = np.zeros_like(p)
        T = np.zeros_like(p)
        R = np.zeros(len(p))
        for i in range(len(self.P) - 1):
            a, b = self.P[i], self.P[i + 1]
            ab = b - a
            L2 = ab @ ab
            t = np.clip(((p - a) @ ab) / L2, 0, 1)
            q = a + t[:, None] * ab
            d2 = np.einsum("ij,ij->i", p - q, p - q)
            m = d2 < best
            best[m] = d2[m]
            S[m] = self.s[i] + t[m] * np.sqrt(L2)
            Q[m] = q[m]
            T[m] = ab / np.sqrt(L2)
            R[m] = self.r[i] * (1 - t[m]) + self.r[i + 1] * t[m]
        return S, Q, T, R

    @staticmethod
    def down(T):
        """Unit vectors square to the tangent, in the side plane, pointing to the belly side."""
        n = np.stack([np.zeros(len(T)), -T[:, 2], T[:, 1]], axis=1)
        flip = (n[:, 1] > 1e-6) | ((np.abs(n[:, 1]) <= 1e-6) & (n[:, 2] < 0))
        n[flip] *= -1
        return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)

    def point(self, s):
        """Point, tangent and radius at arc length s."""
        i = int(np.clip(np.searchsorted(self.s, s) - 1, 0, len(self.P) - 2))
        t = np.clip((s - self.s[i]) / (self.s[i + 1] - self.s[i]), 0, 1)
        return lerp(self.P[i], self.P[i + 1], t), unit(self.P[i + 1] - self.P[i]), self.r[i] * (1 - t) + self.r[i + 1] * t


class Belly(Shape):
    """Region on the belly side of a Spine: points whose offset toward the belly exceeds `frac` of the local
    radius (frac<0 reaches up the flanks). Use with mode "int" to keep the belly part of a shell.
    side=-1 measures toward the back instead (dorsal markings). s0..s1 limits it along the spine."""

    def __init__(self, spine, frac=0.3, side=1, s0=-1e9, s1=1e9, widen=None):
        self.sp, self.frac, self.side, self.s0, self.s1, self.R = spine, frac, side, s0, s1, None
        self.widen = widen

    def d(self, p):
        S, Q, T, R = self.sp.closest(p)
        n = Spine.down(T) * self.side
        f = self.frac if self.widen is None else np.interp(S, *self.widen)
        d = f * R - np.einsum("ij,ij->i", p - Q, n)
        d = np.maximum(d, np.maximum(self.s0 - S, S - self.s1))
        return d

    def box(self):
        m = self.sp.r.max() * 2 + 0.1
        return self.sp.P.min(axis=0) - m, self.sp.P.max(axis=0) + m


class Leaf(Shape):
    """A thin pointed leaf (a lens: two thin discs intersected): for spines, frills, crests and feathers.
    `c` is the middle of its base, `up` the direction it points, `fwd` the direction across its width;
    h = height from base to tip, w = half width at the base, t = half thickness."""

    def __init__(self, c, up, fwd, h, w, t):
        up, fwd = unit(up), unit(fwd)
        fwd = unit(fwd - up * (fwd @ up))
        side = np.cross(up, fwd)
        self.R = np.stack([side, up, fwd], axis=1)
        R_ = (h * h + w * w) / (2 * w)               # disc radius so the lens is 2w wide and h tall above c
        self.c = np.asarray(c, float)
        self.o = R_ - w
        self.Rr, self.t, self.hb = R_, t, max(h, w)

    def d(self, p):
        q = (p - self.c) @ self.R
        d1 = np.sqrt((q[:, 1] ** 2 + (q[:, 2] - self.o) ** 2)) - self.Rr
        d2 = np.sqrt((q[:, 1] ** 2 + (q[:, 2] + self.o) ** 2)) - self.Rr
        dt = np.abs(q[:, 0]) - self.t
        return np.maximum(np.maximum(d1, d2), dt)

    def box(self):
        return self.c - self.hb, self.c + self.hb


class Rings(Shape):
    """Thin slabs square to a Spine every `period` meters between s0 and s1 (grooves between plates)."""

    def __init__(self, spine, period, width, s0=0.0, s1=1e9):
        self.sp, self.P, self.w, self.s0, self.s1, self.R = spine, period, width, s0, s1, None

    def d(self, p):
        S, Q, T, R = self.sp.closest(p)
        u = np.mod(S - self.s0, self.P)
        d = np.abs(u - self.P / 2) - self.w
        return np.where((S < self.s0) | (S > self.s1), 1.0, d)

    def box(self):
        m = self.sp.r.max() * 2 + 0.1
        return self.sp.P.min(axis=0) - m, self.sp.P.max(axis=0) + m


def seg_ellipsoid(a, b, rx, rz, t=0.5, grow=1.0):
    """An ellipsoid spanning segment a-b (half-length along it times `grow`), rx across, rz front-back."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    L = np.linalg.norm(b - a)
    return Ellipsoid(lerp(a, b, t), (rx, L * 0.5 * grow, rz), along(a, b))


def mirror_x(p):
    return np.array([-p[0], p[1], p[2]])


def build(name):
    print("building", name)
    ch = globals()[name]()
    ch.save(OUT)
    return ch


# ---------------------------------------------------------------- Drakon
def tube(nodes, k=0.1):
    """Capsules through (point, radius, bone) nodes: the core of a long body from neck to tail tip."""
    out = []
    for (a, ra, bn), (b, rb, _) in zip(nodes[:-1], nodes[1:]):
        out.append(Capsule(a, b, ra, rb).at(bn, k))
    return out


def ridge(shapes, spine, s0, s1, n, height, thick, bones_at, lean=0.45, sink=0.3, width=0.62):
    """Pointed plates standing on the back along a Spine between arc lengths s0 and s1, leaning back.
    height/thick are functions of u in [0, 1]; bones_at(s) names the bone for a plate."""
    out = []
    for i in range(n):
        u = (i + 0.5) / n
        sa = s0 + (s1 - s0) * u
        c, t, r = spine.point(sa)
        up = -Spine.down(t[None])[0]
        fwd = -t
        base = surf(shapes, c, up, 0.0, r * 2 + 0.3)
        h = height(u)
        dirn = unit(up - fwd * lean)
        out.append(Leaf(base - dirn * h * sink, dirn, fwd, h * (1 + sink), (s1 - s0) / n * width, thick(u)).at(bones_at(sa), 0.0))
    return out


def drakon():
    """Drakon: a T-rex-stance dragon, 4 m tall. Indigo and bruise-violet scales, acid-gold slit eyes under a
    heavy brow, a long snout with a real jaw and blunt cartoon teeth, small two-fingered arms, a dorsal ridge."""
    ch = Character("drakon")
    J = {"hips": (0, 2.00, -0.10), "spine": (0, 2.18, 0.40), "chest": (0, 2.40, 0.88), "neck": (0, 2.72, 1.16),
         "head": (0, 3.40, 1.50)}
    for sx, s in ((1, "L"), (-1, "R")):
        J.update({"upperarm." + s: (sx * 0.33, 2.30, 1.16), "forearm." + s: (sx * 0.43, 2.08, 1.28),
                  "hand." + s: (sx * 0.46, 1.90, 1.44),
                  "thigh." + s: (sx * 0.40, 1.92, 0.02), "shin." + s: (sx * 0.46, 1.10, 0.46),
                  "foot." + s: (sx * 0.46, 0.40, 0.08)})
    hinge = (0, 3.50, 1.66)
    tails = {"tail1": (0, 2.03, -0.62), "tail2": (0, 1.94, -1.62), "tail3": (0, 1.72, -2.58)}
    human_rig(ch, J, [("jaw", "head", hinge), ("tail1", "hips", tails["tail1"]), ("tail2", "tail1", tails["tail2"]),
                      ("tail3", "tail2", tails["tail3"])])
    P = {k: np.array(v, float) for k, v in {**J, **tails}.items()}
    nodes = [((0, 3.30, 1.52), 0.24, "neck"), ((0, 3.02, 1.38), 0.28, "neck"), ((0, 2.70, 1.17), 0.36, "chest"),
             ((0, 2.42, 0.88), 0.46, "chest"), ((0, 2.20, 0.40), 0.46, "spine"), ((0, 2.05, -0.10), 0.50, "hips"),
             ((0, 2.03, -0.62), 0.43, "tail1"), ((0, 1.94, -1.62), 0.33, "tail2"), ((0, 1.72, -2.58), 0.21, "tail3"),
             ((0, 1.40, -3.50), 0.04, "tail3")]
    spine = Spine([n[0] for n in nodes], [n[1] for n in nodes])

    # ---- head (upper jaw). The mouth is a plane rising a little toward the back: a sly smirk at rest.
    mm = 0.05
    mouth_y = lambda z: 3.455 + (2.62 - z) * mm
    mR = rot(np.degrees(np.arctan(mm)), 0, 0)
    head = [Ellipsoid((0, 3.66, 1.72), (0.30, 0.28, 0.34)).at("head"),
            Ellipsoid((0.20, 3.55, 1.66), (0.16, 0.18, 0.22)).at("head", 0.1),
            Ellipsoid((-0.20, 3.55, 1.66), (0.16, 0.18, 0.22)).at("head", 0.1),
            Capsule((0, 3.62, 1.92), (0, 3.565, 2.48), 0.165, 0.105).at("head", 0.14),
            Ellipsoid((0, 3.535, 2.14), (0.175, 0.11, 0.42)).at("head", 0.1),
            Sphere((0.05, 3.655, 2.55), 0.03).at("head", 0.035), Sphere((-0.05, 3.655, 2.55), 0.03).at("head", 0.035)]
    hs_core = list(head)
    for sx in (1, -1):
        head.append(Ellipsoid((sx * 0.15, 3.835, 1.975), (0.15, 0.055, 0.125), rot(-12, sx * 10, sx * 22)).at("brow." + ("L" if sx > 0 else "R"), 0.06))
    th = np.arctan(0.08 / 0.6)
    head.append(RBox(np.array([0, 3.693, 2.3]) + rot(np.degrees(th), 0, 0) @ np.array([0, 0.3, 0]), (0.4, 0.3, 0.35), 0.0,
                     rot(np.degrees(th), 0, 0)).at(None, 0.05, "sub"))   # snout bridge sloping to the nose
    eyes = place_eyes(head, 0.15, 3.735, 0.076, (1.5, 2.4), sink=0.5, toe=6)
    head += [Sphere((sx * 0.05, 3.665, 2.585), 0.016).at("head", 0.006, "sub") for sx in (1, -1)]   # nostrils
    head.append(RBox(np.array([0, mouth_y(2.2), 2.2]) + mR @ np.array([0, -0.6, 0]), (0.6, 0.6, 0.55), 0.0, mR).at(None, 0.03, "sub"))

    body = tube(nodes, k=0.15) + [
        Ellipsoid((0, 2.40, 0.92), (0.44, 0.56, 0.52), rot(-25, 0, 0)).at("chest", 0.2),
        Ellipsoid((0, 2.08, -0.06), (0.47, 0.50, 0.62)).at("hips", 0.2)]
    arms, legs, claws = [], [], []
    for s, sx in (("L", 1), ("R", -1)):
        sh, el, wr = P["upperarm." + s], P["forearm." + s], P["hand." + s]
        arms += [Capsule(sh, el, 0.10, 0.07).at("upperarm." + s, 0.05),
                 Capsule(el, wr, 0.07, 0.058).at("forearm." + s, 0.03)]
        d = unit(wr - el)
        palm = wr + d * 0.045
        arms.append(Ellipsoid(palm, (0.05, 0.07, 0.06), along(wr, wr + d)).at("hand." + s, 0.03))
        for f in (-1, 1):
            base = palm + d * 0.03 + np.array([sx * 0.012 * f, 0, 0.025 * f + 0.02])
            tipf = base + d * 0.07 + np.array([0, -0.005, 0.06])
            arms.append(Capsule(base, tipf, 0.03, 0.024).at("hand." + s, 0.02))
            claws.append(Capsule(tipf, tipf + unit(tipf - base) * 0.05 + [0, -0.025, 0], 0.022, 0.006).at("hand." + s, 0.006))
        hip, kn, an = P["thigh." + s], P["shin." + s], P["foot." + s]
        toe0 = np.array([sx * 0.46, 0.12, 0.50])
        legs += [Capsule(hip, kn, 0.32, 0.18).at("thigh." + s, 0.1),
                 seg_ellipsoid(hip + [sx * 0.05, 0.10, -0.06], kn, 0.34, 0.44, t=0.36, grow=0.9).at("thigh." + s, 0.14),
                 Capsule(kn, an, 0.17, 0.10).at("shin." + s, 0.08),
                 seg_ellipsoid(kn, an, 0.14, 0.19, t=0.28, grow=0.62).at("shin." + s, 0.08),
                 Capsule(an, toe0, 0.11, 0.11).at("foot." + s, 0.06)]
        for k, (dx, dz) in enumerate(((-0.14, 0.30), (0.0, 0.38), (0.14, 0.30))):
            t1 = toe0 + [sx * dx, -0.035, dz]
            legs.append(Capsule(toe0 + [sx * dx * 0.3, -0.01, 0.04], t1, 0.09, 0.075).at("foot." + s, 0.05))
            claws.append(Capsule(t1 + [0, 0.0, 0.03], t1 + [sx * dx * 0.2, -0.03, 0.13], 0.05, 0.012).at("foot." + s, 0.01))
        claws.append(Capsule(an + [0, -0.10, -0.06], an + [0, -0.19, -0.16], 0.04, 0.01).at("foot." + s, 0.01))
    scales = head + body + arms + legs

    # ---- belly: bruise-violet plates along the whole underside (throat to tail tip), grooved between plates
    belly = [inflate(x, 0.008) for x in body] + [Belly(spine, frac=0.36).at(None, 0.02, "int"),
                                                 Rings(spine, 0.15, 0.007, 0.1, spine.s[-1] - 0.25).at(None, 0.004, "sub")]

    # ---- dorsal ridge: plates from the crown to the tail tip, biggest over the shoulders; small horns, cheek frills
    dors = Spine([(0, 3.70, 1.62)] + [n[0] for n in nodes[1:]], [0.28] + [n[1] for n in nodes[1:]])
    bones_at = lambda sa: nodes[min(int(np.searchsorted(spine.s, sa)), len(nodes) - 1)][2] if sa > 0.35 else "head"
    frills = ridge(head + body, dors, 0.05, dors.s[-1] - 0.1, 21,
                   height=lambda u: 0.07 + 0.30 * np.exp(-((u - 0.2) / 0.16) ** 2) + 0.05 * (1 - u),
                   thick=lambda u: 0.02 + 0.022 * (1 - u), bones_at=bones_at, lean=0.75, width=0.75)
    for sx in (1, -1):   # cheek frills fanning back from behind the jaw
        for k, (y, z, ln) in enumerate(((3.70, 1.50, 0.20), (3.55, 1.50, 0.17), (3.84, 1.56, 0.14))):
            a = np.array([sx * 0.25, y, z])
            frills.append(Leaf(a, [sx * 0.55, 0.2 * (k - 1), -0.8], [0, 1, 0], ln, 0.045, 0.016).at("head", 0.01))
    horns = []
    for sx in (1, -1):
        pts = [np.array(p) for p in ((sx * 0.16, 3.86, 1.66), (sx * 0.23, 3.99, 1.46), (sx * 0.28, 4.05, 1.24), (sx * 0.29, 4.02, 1.04))]
        rr = (0.07, 0.05, 0.03, 0.006)
        horns += [Capsule(pts[i], pts[i + 1], rr[i], rr[i + 1]).at("head", 0.03) for i in range(3)]

    # ---- lower jaw (own group, so the lip line stays crisp), mouth interior and blunt teeth
    jaw_core = [Ellipsoid((0, 3.43, 2.06), (0.175, 0.105, 0.44)).at("jaw"),
                Ellipsoid((0, 3.44, 1.76), (0.225, 0.15, 0.22)).at("jaw", 0.12),
                Sphere((0, 3.445, 2.38), 0.10).at("jaw", 0.1)]
    jaw = jaw_core + [RBox(np.array([0, mouth_y(2.2), 2.2]) + mR @ np.array([0, 0.6, 0]), (0.6, 0.6, 0.55), 0.0, mR).at(None, 0.02, "sub")]
    palate = [Ellipsoid((0, mouth_y(2.12) - 0.004, 2.12), (0.165, 0.035, 0.44), mR).at("head")]
    floor_ = [Ellipsoid((0, mouth_y(2.1) - 0.012, 2.1), (0.15, 0.04, 0.40), mR).at("jaw"),
              Ellipsoid((0, mouth_y(2.05) + 0.008, 2.05), (0.10, 0.045, 0.30), mR).at("jaw", 0.03)]
    teeth = []
    for z, ln in ((2.47, 0.035), (2.33, 0.065), (2.13, 0.05), (1.93, 0.045)):
        y0 = mouth_y(z)
        x = max(surf(hs_core, (0, y0 + 0.03, z), (1, 0, 0), 0.0, 0.6)[0] - 0.04, 0.05)
        for sx in (1, -1):
            teeth.append(Capsule((sx * x, y0 + 0.02, z), (sx * x * 0.97, y0 - ln, z + 0.008), 0.03, 0.016).at("head"))
    for z in (2.30, 2.12, 1.95):
        y0 = mouth_y(z)
        x = max(surf(jaw_core, (0, y0 - 0.03, z), (1, 0, 0), 0.0, 0.6)[0] - 0.055, 0.04)
        for sx in (1, -1):
            teeth.append(Capsule((sx * x, y0 - 0.02, z), (sx * x * 0.97, y0 + 0.04, z + 0.008), 0.026, 0.014).at("jaw"))

    # the whole head rig a little bigger (cartoon villain proportions), scaled about the head joint
    hk, hp = 1.15, P["head"]
    HS = lambda p: hp + (np.asarray(p, float) - hp) * hk
    head_n = len(head)
    head = xform(head, hp, hk)
    jaw, palate, floor_, teeth, horns = (xform(x, hp, hk) for x in (jaw, palate, floor_, teeth, horns))
    frills = frills[:-6] + xform(frills[-6:], hp, hk)
    scales = head + body + arms + legs
    eyes = [list(HS(e)) for e in eyes]
    ch.bones = [(n, par, list(HS(pos)) if n == "jaw" else pos) for n, par, pos in ch.bones]
    for sx, n in ((1, "brow.L"), (-1, "brow.R")):
        ch.bone(n, "head", HS((sx * 0.15, 3.835, 1.975)))
    er = 0.076 * hk
    rect = (-0.40 * hk, float(HS((0, 3.55, 0))[1]), 0.40 * hk, float(HS((0, 3.98, 0))[1]))
    sc = mat("#2B2160", 0.66, sheen=0.3, sheenColor="#5B3A7A", pattern="scales", patternScale=1.6, glow="#1a0f33")
    ch.add(G("scales", sc, scales, res=0.016, weights_sigma=0.06, budget=40000,
             decal={"rect": rect, "minz": float(HS((0, 0, 1.85))[2]), "bone": "head", "lift": 0.002}))
    ch.add(G("jaw", sc, jaw, res=0.012, only_bone="jaw", budget=6000))
    ch.add(G("belly", mat("#5B3A7A", 0.55, sheen=0.4, sheenColor="#a88ad8", pattern="scales", patternScale=2.6),
             belly, res=0.016, weights_sigma=0.06, budget=16000))
    ch.add(G("frills", mat("#4a2c6a", 0.5, sheen=0.5, sheenColor="#a07ad8"), frills, res=0.012,
             weights_sigma=0.05, budget=12000))
    ch.add(G("horns", mat("#3b3354", 0.5, sheen=0.4, sheenColor="#8a7cb0"), horns, res=0.01, only_bone="head", budget=3000))
    ch.add(G("claws", mat("#15101c", 0.35, clearcoat=0.5), claws, res=0.008, weights_sigma=0.02, budget=5000))
    tmat = mat("#e6dcc4", 0.4, clearcoat=0.3)
    ch.add(G("teeth", tmat, [t for t in teeth if t.bone == "head"], res=0.006, only_bone="head", budget=3000))
    ch.add(G("teethLow", tmat, [t for t in teeth if t.bone == "jaw"], res=0.006, only_bone="jaw", budget=2000))
    ch.add(G("mouth", mat("#4a1430", 0.6), palate, res=0.01, only_bone="head", budget=2000))
    ch.add(G("tongue", mat("#6e2242", 0.5, clearcoat=0.2), floor_, res=0.01, only_bone="jaw", budget=2500))
    face = face_meta(eyes, er, "#D8C62A", "#2B2160", rect, lidMat=sc, lidScale=0.85, mouth_y=float(HS((0, mouth_y(2.4), 0))[1]), mouth_w=0.3,
                     brow=None, blush=0.0, slit=True, irisSize=74, pupilSize=30, sclera="#7a6a10", eyeGlow=0.3,
                     noMouth=True)
    ch.extra = {"height": 4.0, "armAngle": 20, "face": face, "headTop": float(HS((0, 3.98, 0))[1]),
                "eyeLine": float(eyes[0][1]), "chin": float(HS((0, 3.30, 0))[1]),
                "jawOpen": 28, "sway": 1.0, "browLift": 0.035, "browTilt": 14,
                "armDown": {"at": "upperarm.%", "p": [0.1, -0.5, 0.7], "pole": [0.3, -0.4, -1], "h": [0, -30, 0]}}
    return ch


# ---------------------------------------------------------------- the raptors (Drakon's henchmen)
def raptor(name, P):
    """One builder for Doubt, Fear and Pride: a 1.7 m raptor standing half upright, with a jaw, slit eyes,
    sculpted brows, three-fingered arms (for pointing and scheming), sickle claws, a feather crest and a stiff tail.
    P: colors and shape options (thin, chest, eye, tilt, crest, smirk...)."""
    ch = Character(name)
    th = P.get("thin", 1.0)            # body and limb thickness
    HO = np.array([0, 0, 0.14])      # the head is modeled further back below, then moved forward by HO
    J = {"hips": (0, 0.95, -0.10), "spine": (0, 1.03, 0.12), "chest": (0, 1.12, 0.32), "neck": (0, 1.22, 0.44),
         "head": (0, 1.55, 0.58)}
    for sx, sd in ((1, "L"), (-1, "R")):
        J.update({"upperarm." + sd: (sx * 0.115, 1.11, 0.42), "forearm." + sd: (sx * 0.175, 0.91, 0.47),
                  "hand." + sd: (sx * 0.205, 0.72, 0.53),
                  "thigh." + sd: (sx * 0.12, 0.90, -0.04), "shin." + sd: (sx * 0.14, 0.52, 0.12),
                  "foot." + sd: (sx * 0.14, 0.17, -0.04)})
    hinge0 = np.array([0, 1.555, 0.50])
    tails = {"tail1": (0, 0.99, -0.34), "tail2": (0, 1.00, -0.76), "tail3": (0, 0.97, -1.18)}
    tip = np.array([0, 0.92, -1.60])
    human_rig(ch, J, [("tail1", "hips", tails["tail1"]), ("tail2", "tail1", tails["tail2"]), ("tail3", "tail2", tails["tail3"])])
    Pj = {k: np.array(v, float) for k, v in {**J, **tails}.items()}
    ch_k = P.get("chest", 1.0)
    nodes = [((0, 1.53, 0.55), 0.056 * th, "neck"), ((0, 1.42, 0.52), 0.062 * th, "neck"), ((0, 1.29, 0.46), 0.08 * th, "neck"),
             ((0, 1.16, 0.36), 0.125 * th * ch_k, "chest"), ((0, 1.06, 0.16), 0.13 * th, "spine"), ((0, 0.99, -0.08), 0.125 * th, "hips"),
             ((0, 0.99, -0.34), 0.10 * th, "tail1"), ((0, 1.00, -0.76), 0.066 * th, "tail2"), ((0, 0.97, -1.18), 0.04 * th, "tail3"),
             (tuple(tip), 0.011, "tail3")]
    spine = Spine([n[0] for n in nodes], [n[1] for n in nodes])

    # ---- head, built level, then tilted as a whole for Doubt
    mm = P.get("smirk", 0.03)
    mouth_y = lambda z: 1.553 + (0.78 - z) * mm
    mR = rot(np.degrees(np.arctan(mm)), 0, 0)
    hc = np.array([0, 1.625, 0.495])
    head = [Ellipsoid(hc, (0.10, 0.095, 0.115)).at("head"),
            Ellipsoid((0.065, 1.585, 0.50), (0.06, 0.065, 0.08)).at("head", 0.04),
            Ellipsoid((-0.065, 1.585, 0.50), (0.06, 0.065, 0.08)).at("head", 0.04),
            Capsule((0, 1.607, 0.58), (0, 1.578, 0.77), 0.058, 0.038).at("head", 0.05),
            Ellipsoid((0, 1.574, 0.645), (0.057, 0.036, 0.135)).at("head", 0.03),
            Sphere((0.019, 1.60, 0.778), 0.010).at("head", 0.012), Sphere((-0.019, 1.60, 0.778), 0.010).at("head", 0.012)]
    core = list(head)
    bw = P.get("brow", 1.2)
    for sx, bn in ((1, "brow.L"), (-1, "brow.R")):
        head.append(Ellipsoid((sx * 0.052, 1.683, 0.58), (0.048 * bw, 0.017 * bw, 0.038), rot(-10, sx * 10, sx * 16)).at(bn, 0.02))
    head.append(RBox(np.array([0, 1.66, 0.69]) + rot(9, 0, 0) @ np.array([0, 0.1, 0]), (0.15, 0.1, 0.1), 0.0, rot(9, 0, 0)).at(None, 0.02, "sub"))
    er = P.get("eye", 0.033)
    eyes = place_eyes(head, P.get("eye_x", 0.058), 1.658, er, (0.4, 0.8), sink=P.get("sink", 0.5), toe=14)
    head += [Sphere((sx * 0.019, 1.604, 0.789), 0.0055).at("head", 0.003, "sub") for sx in (1, -1)]
    head.append(RBox(np.array([0, mouth_y(0.66), 0.66]) + mR @ np.array([0, -0.2, 0]), (0.2, 0.2, 0.15), 0.0, mR).at(None, 0.01, "sub"))
    jaw_core = [Ellipsoid((0, 1.535, 0.625), (0.062, 0.034, 0.145)).at("jaw"),
                Ellipsoid((0, 1.54, 0.525), (0.078, 0.05, 0.07)).at("jaw", 0.04),
                Sphere((0, 1.54, 0.735), 0.033).at("jaw", 0.03)]
    jaw = jaw_core + [RBox(np.array([0, mouth_y(0.66), 0.66]) + mR @ np.array([0, 0.2, 0]), (0.2, 0.2, 0.15), 0.0, mR).at(None, 0.006, "sub")]
    palate = [Ellipsoid((0, mouth_y(0.64) - 0.002, 0.64), (0.055, 0.012, 0.13), mR).at("head")]
    floor_ = [Ellipsoid((0, mouth_y(0.63) - 0.004, 0.63), (0.05, 0.014, 0.12), mR).at("jaw"),
              Ellipsoid((0, mouth_y(0.61) + 0.002, 0.61), (0.033, 0.015, 0.09), mR).at("jaw", 0.01)]
    teeth = []
    for z, ln in ((0.72, 0.018), (0.66, 0.016), (0.60, 0.014)):
        y0 = mouth_y(z)
        x = max(surf(core, (0, y0 + 0.01, z), (1, 0, 0), 0.0, 0.2)[0] - 0.013, 0.012)
        for sx in (1, -1):
            teeth.append(Capsule((sx * x, y0 + 0.006, z), (sx * x * 0.97, y0 - ln, z + 0.003), 0.0095, 0.005).at("head"))
    for z in (0.70, 0.64, 0.58):
        y0 = mouth_y(z)
        x = max(surf(jaw_core, (0, y0 - 0.01, z), (1, 0, 0), 0.0, 0.2)[0] - 0.017, 0.012)
        for sx in (1, -1):
            teeth.append(Capsule((sx * x, y0 - 0.006, z), (sx * x * 0.97, y0 + 0.013, z + 0.003), 0.008, 0.0045).at("jaw"))
    crest = P["crest"](hc)
    # tilt the whole head (Doubt's built-in quizzical tilt)
    tilt = rot(0, 0, P.get("tilt", 0.0))
    hp = Pj["head"] - HO
    TS = lambda p: hp + tilt @ (np.asarray(p, float) - hp) + HO
    head, jaw, palate, floor_, teeth, crest = (xform(x, hp, 1.0, tilt, HO) for x in (head, jaw, palate, floor_, teeth, crest))
    eyes = [list(TS(e)) for e in eyes]
    ch.bone("jaw", "head", TS(hinge0))
    for sx, bn in ((1, "brow.L"), (-1, "brow.R")):
        ch.bone(bn, "head", TS((sx * 0.052, 1.683, 0.58)))

    # ---- body, arms with three clawed fingers and a few forearm feathers, legs with the sickle claw
    body = tube(nodes, k=0.06) + [Ellipsoid((0, 1.14, 0.30), (0.115 * th * ch_k, 0.14 * th * ch_k, 0.19 * th * ch_k), rot(-28, 0, 0)).at("chest", 0.07),
                                  Ellipsoid((0, 1.0, -0.05), (0.125 * th, 0.13 * th, 0.19 * th)).at("hips", 0.07)]
    arms, legs, claws, feathers = [], [], [], []
    for sd, sx in (("L", 1), ("R", -1)):
        sh, el, wr = Pj["upperarm." + sd], Pj["forearm." + sd], Pj["hand." + sd]
        arms += [Capsule(sh, el, 0.042 * th, 0.03 * th).at("upperarm." + sd, 0.02),
                 Capsule(el, wr, 0.03 * th, 0.024 * th).at("forearm." + sd, 0.012)]
        d = unit(wr - el)
        palm = wr + d * 0.025
        arms.append(Ellipsoid(palm, (0.02, 0.032, 0.028), along(wr, wr + d)).at("hand." + sd, 0.012))
        for f, ln in ((-1, 0.055), (0, 0.07), (1, 0.06)):
            base = palm + d * 0.02 + np.array([0, 0, 0.016 * f])
            tp = base + d * ln + np.array([sx * 0.004, 0, 0.012 + 0.008 * f])
            arms.append(Capsule(base, tp, 0.011, 0.009).at("hand." + sd, 0.008))
            claws.append(Capsule(tp, tp + unit(tp - base) * 0.022 + [0, 0, 0.008], 0.008, 0.002).at("hand." + sd, 0.003))
        for i in range(3):   # feathers trailing off the forearm
            a = lerp(el, wr, 0.25 + 0.28 * i)
            feathers.append(Leaf(a + [sx * 0.01, 0, -0.01], [sx * 0.15, -0.35, -1.0], [0, -1, 0], 0.07 + 0.012 * i, 0.016, 0.005).at("forearm." + sd, 0.004))
        hip, kn, an = Pj["thigh." + sd], Pj["shin." + sd], Pj["foot." + sd]
        toe0 = np.array([sx * 0.14, 0.04, 0.10])
        legs += [Capsule(hip, kn, 0.085 * th, 0.05 * th).at("thigh." + sd, 0.04),
                 seg_ellipsoid(hip + [sx * 0.01, 0.03, -0.02], kn, 0.085 * th, 0.115 * th, t=0.38, grow=0.9).at("thigh." + sd, 0.04),
                 Capsule(kn, an, 0.048 * th, 0.028 * th).at("shin." + sd, 0.02),
                 Capsule(an, toe0, 0.028 * th, 0.026 * th).at("foot." + sd, 0.015)]
        for dx, dz in ((-0.035, 0.095), (0.0, 0.11), (0.035, 0.09)):
            t1 = toe0 + [sx * dx, -0.012, dz]
            legs.append(Capsule(toe0 + [sx * dx * 0.3, 0, 0.01], t1, 0.021, 0.017).at("foot." + sd, 0.012))
            claws.append(Capsule(t1 + [0, 0, 0.008], t1 + [sx * dx * 0.2, -0.012, 0.04], 0.014, 0.003).at("foot." + sd, 0.003))
        # the raised sickle claw on the inner toe
        sk = toe0 + [-sx * 0.03, 0.03, 0.02]
        claws += [Capsule(sk, sk + [0, 0.035, 0.03], 0.013, 0.009).at("foot." + sd, 0.004),
                  Capsule(sk + [0, 0.035, 0.03], sk + [0, 0.012, 0.065], 0.009, 0.002).at("foot." + sd, 0.004)]
    for i, (ln, ang) in enumerate(((0.13, 0), (0.11, 28), (0.11, -28), (0.09, 50), (0.09, -50))):   # tail-tip fan
        r = rot(0, ang, 0)
        feathers.append(Leaf(tip + [0, 0.0, 0.03], r @ np.array([0, 0.12, -1.0]), [1, 0, 0], ln, 0.022, 0.006).at("tail3", 0.004))
    skin = head + body + arms + legs
    belly = [inflate(x, 0.003) for x in body] + [Belly(spine, frac=P.get("belly_frac", 0.4)).at(None, 0.012, "int")]
    stripes = [inflate(x, 0.0025) for x in body] + [Belly(spine, frac=0.05, side=-1, s0=0.3).at(None, 0.02, "int"),
                                                   Rings(spine, 0.10, 0.012, 0.25, spine.s[-1] - 0.15).at(None, 0.006, "int")]

    sk_mat = mat(P["color"], P.get("rough", 0.6), sheen=0.25, sheenColor=P.get("sheen", "#ffffff"), clearcoat=P.get("coat", 0.0),
                 pattern="scales", patternScale=6)
    rect = (-0.12, 1.60, 0.12, 1.76)
    ch.add(G("skin", sk_mat, skin, res=0.0055, weights_sigma=0.02, budget=30000,
             decal={"rect": rect, "minz": 0.69, "bone": "head", "lift": 0.0008}))
    ch.add(G("jaw", sk_mat, jaw, res=0.004, only_bone="jaw", budget=4000))
    ch.add(G("belly", mat(P["belly"], 0.6, sheen=0.4, sheenColor="#ffffff", clearcoat=P.get("coat", 0.0) * 0.5, pattern="scales",
                          patternScale=9), belly, res=0.0055, weights_sigma=0.02, budget=10000))
    ch.add(G("stripes", mat(P["stripe"], 0.6, sheen=0.3, clearcoat=P.get("coat", 0.0) * 0.5), stripes, res=0.0055,
             weights_sigma=0.02, budget=8000))
    ch.add(G("crest", mat(P["crest_color"], *P.get("crest_mat", (0.5,)), **P.get("crest_kw", {"sheen": 0.5})), crest + feathers,
             res=0.004, weights_sigma=0.015, budget=9000))
    ch.add(G("claws", mat(P.get("claw", "#2a2530"), 0.35, **P.get("claw_kw", {"clearcoat": 0.5})), claws, res=0.003,
             weights_sigma=0.01, budget=5000))
    tm = mat("#ece6d6", 0.4, clearcoat=0.3)
    ch.add(G("teeth", tm, [t for t in teeth if t.bone == "head"], res=0.0025, only_bone="head", budget=2000))
    ch.add(G("teethLow", tm, [t for t in teeth if t.bone == "jaw"], res=0.0025, only_bone="jaw", budget=1500))
    ch.add(G("mouth", mat("#5a2032", 0.6), palate, res=0.004, only_bone="head", budget=1000))
    ch.add(G("tongue", mat("#a8485e", 0.5, clearcoat=0.2), floor_, res=0.004, only_bone="jaw", budget=1200))
    face = face_meta(eyes, er, P["iris"], P["color"], rect, lidMat=sk_mat, mouth_y=mouth_y(0.72), mouth_w=0.08,
                     slit=True, irisSize=P.get("irisSize", 62), pupilSize=P.get("pupil", 26), sclera=P.get("sclera", "#efe8d6"),
                     noMouth=True, eyeGlow=0.08, lidScale=P.get("lidScale", 0.85))
    top = max(1.73, P.get("top", 1.72))
    ch.extra = {"height": top, "armAngle": 18, "face": face, "headTop": 1.73, "eyeLine": 1.652, "chin": 1.50,
                "jawOpen": 26, "sway": 1.3, "browLift": 0.012, "browTilt": 16,
                "armDown": {"at": "upperarm.%", "p": [0.14, -0.72, 0.45], "pole": [0.3, -0.3, -1], "h": [0, -40, 0]}}
    return ch


def _crest(n, h0, spread, curl=0.0, side=0.0):
    """A crest of pointed feathers on top of the head, fanning back (side>0 sweeps it to the left)."""
    def make(hc):
        out = []
        for i in range(n):
            u = i / max(n - 1, 1)
            base = hc + np.array([side * 0.02 * u, 0.085 - 0.03 * u, 0.06 - 0.17 * u])
            up = np.array([side * (0.3 + 0.5 * u), 1.0 - curl * u, -0.35 - spread * u])
            out.append(Leaf(base, up, [0, 0, 1], h0 * (1 - 0.35 * abs(u - 0.3)), 0.026, 0.008).at("head", 0.006))
        return out
    return make


def doubt():
    """Doubt: grey-violet, his head always tilted and his crest swept to one side. Circles; asks questions."""
    return raptor("doubt", dict(color="#7D7393", belly="#b9b1c9", stripe="#5f566f", crest_color="#4f4660",
                                iris="#C9B54A", tilt=-17, smirk=0.035, crest=_crest(5, 0.11, 0.6, curl=0.4, side=1.0),
                                sheen="#a99fc0"))


def fear():
    """Fear: thin and ash-colored with big nervous eyes (lots of white) and a droopy crest. Jittery."""
    return raptor("fear", dict(color="#A39E98", belly="#d4cfc8", stripe="#7f7a74", crest_color="#6e6a66",
                               iris="#B9B27A", thin=0.78, eye=0.044, eye_x=0.058, sink=0.42, irisSize=40, pupil=20,
                               sclera="#f4f1ea", smirk=-0.04, brow=0.9, lidScale=1.0, crest=_crest(3, 0.075, 3.0, curl=0.9)))


def pride():
    """Pride: glossy emerald with gold accents (gold crest and claws), puffed-out chest. Struts."""
    return raptor("pride", dict(color="#1E8C6E", belly="#86d1b0", stripe="#146650", crest_color="#E0B030",
                                iris="#E8B33A", chest=1.28, coat=0.9, rough=0.35, smirk=0.08, sheen="#b8ffe0",
                                crest=_crest(7, 0.14, 0.45, curl=0.2), crest_mat=(0.3,), crest_kw={"metalness": 0.85, "clearcoat": 0.6},
                                claw="#E0B030", claw_kw={"metalness": 0.85, "clearcoat": 0.6}, top=1.80))


# ---------------------------------------------------------------- birds (wings are the arm bones)
def bird(name, P):
    """Echo, Pemba, Olive and Soar. Human skeleton: the wings hang from upperarm/forearm/hand, so wing gestures use
    the arm poses (cheer = wings up, point = a wing pointing). Beak: upper on the head, lower on the jaw bone.
    P holds sizes (relative to the height H) and colors; feature switches pick the beak, wing and tail styles."""
    H = P["H"]
    U = lambda x, y, z: np.array([x, y, z], float) * H
    ch = Character(name)
    sw = P.get("sw", 0.15)
    J = {"hips": U(0, 0.36, -0.02), "spine": U(0, 0.46, -0.01), "chest": U(0, 0.58, 0.0), "neck": U(0, 0.67, 0.0),
         "head": U(0, 0.73, 0.01)}
    for sx, sd in ((1, "L"), (-1, "R")):
        J.update({"upperarm." + sd: U(sx * sw, 0.625, -0.01), "forearm." + sd: U(sx * (sw + 0.035), 0.50, -0.06),
                  "hand." + sd: U(sx * (sw + 0.045), 0.39, -0.13),
                  "thigh." + sd: U(sx * 0.075, 0.30, 0.0), "shin." + sd: U(sx * 0.08, 0.17, 0.02),
                  "foot." + sd: U(sx * 0.08, 0.045, 0.0)})
    hr = P.get("hr", 0.14)
    hc = U(0, 0.82, 0.03) + np.array([0, 0, P.get("head_z", 0.0) * H])
    beak0 = hc + np.array([0, -0.16, 0.84]) * hr * H
    tails = {"tail1": U(0, 0.30, -0.13), "tail2": U(0, 0.22, -0.20), "tail3": U(0, 0.14, -0.26)}
    human_rig(ch, J, [("jaw", "head", beak0 + np.array([0, -0.08, -0.12]) * hr * H)] +
              [("tail1", "hips", tails["tail1"]), ("tail2", "tail1", tails["tail2"]), ("tail3", "tail2", tails["tail3"])])
    Pj = {k: np.asarray(v, float) for k, v in {**J, **tails}.items()}
    R = hr * H
    bw, bh, bd = (np.array(P.get("body", (0.17, 0.25, 0.16))) * H)

    # ---- head and face
    head = [Sphere(hc, R).at("head"),
            Ellipsoid(hc + np.array([0, -0.25, 0.25]) * R, (0.8 * R, 0.6 * R, 0.75 * R)).at("head", 0.3 * R)]
    head += P.get("head_extra", lambda hc, R: [])(hc, R)
    er = P.get("eye", 0.33) * R
    eyes = place_eyes(head, P.get("eye_x", 0.42) * R, hc[1] + P.get("eye_y", 0.12) * R, er, (hc[2], hc[2] + 2 * R),
                      sink=P.get("sink", 0.45), toe=P.get("toe", 10))
    sockets = [x for x in head if x.mode == "sub"]
    brow_c = []
    for sx, bn in ((1, "brow.L"), (-1, "brow.R")):
        e = np.array(eyes[0 if sx > 0 else 1])
        c = e + np.array([sx * 0.1 * er, er * 1.05, -0.1 * er])
        brow_c.append(c)
        head.append(Ellipsoid(c, (er * 0.95, er * 0.28 * P.get("brow", 1.0), er * 0.55), rot(-15, sx * 15, sx * P.get("brow_tilt", 12))).at(bn, 0.25 * er))
    for sx, bn in ((1, "brow.L"), (-1, "brow.R")):
        ch.bone(bn, "head", brow_c[0 if sx > 0 else 1])

    # ---- beak (upper on the head, lower on the jaw)
    bl = P.get("beak_len", 0.55) * R
    style = P.get("beak", "hook")
    up, low = [], []
    if style == "hook":
        b0 = beak0
        bwk = P.get("beak_w", 1.0)
        pts = [b0 + np.array([0, 0.12, -0.1]) * bl, b0 + np.array([0, 0.16, 0.35]) * bl, b0 + np.array([0, 0.02, 0.72]) * bl,
               b0 + np.array([0, -0.38, 0.88]) * bl, b0 + np.array([0, -0.72, 0.70]) * bl]
        rr = np.array([0.40, 0.33, 0.24, 0.12, 0.025]) * bl * bwk
        up = [Capsule(pts[i], pts[i + 1], rr[i], rr[i + 1]).at("head", 0.1 * bl) for i in range(4)]
        up.append(Ellipsoid(b0 + np.array([0, 0.0, 0.05]) * bl, (0.40 * bl * bwk, 0.36 * bl * bwk, 0.36 * bl)).at("head", 0.12 * bl))
        up.append(RBox(b0 + np.array([0, -0.62, 0.2]) * bl, (bl, 0.3 * bl, 0.5 * bl), 0.0).at(None, 0.05 * bl, "sub"))
        low = [Ellipsoid(b0 + np.array([0, -0.40, 0.22]) * bl, (0.34 * bl * bwk, 0.24 * bl, 0.34 * bl)).at("jaw"),
               Capsule(b0 + np.array([0, -0.42, 0.25]) * bl, b0 + np.array([0, -0.28, 0.55]) * bl, 0.22 * bl, 0.06 * bl).at("jaw", 0.08 * bl)]
    else:   # straight, long and slim (penguin)
        b0 = beak0
        up = [Capsule(b0, b0 + np.array([0, -0.12, 1.0]) * bl, 0.24 * bl, 0.05 * bl).at("head", 0.05 * bl),
              Ellipsoid(b0 + np.array([0, 0, 0.05]) * bl, (0.24 * bl, 0.2 * bl, 0.25 * bl)).at("head", 0.05 * bl)]
        low = [Capsule(b0 + np.array([0, -0.2, 0.05]) * bl, b0 + np.array([0, -0.2, 0.92]) * bl, 0.17 * bl, 0.04 * bl).at("jaw")]
    mouth = [Ellipsoid(beak0 + np.array([0, -0.25, 0.2]) * bl, (0.22 * bl, 0.08 * bl, 0.35 * bl)).at("jaw")]

    # ---- body
    nr = P.get("neck_r", 0.09) * H
    lean = P.get("lean", 12)
    body = [Ellipsoid(U(0, 0.41, -0.02), (bw * 0.88, bh * 0.75, bd * 0.88), rot(lean, 0, 0)).at("spine", 0.0),
            Ellipsoid(U(0, 0.545, 0.02), (bw, bh * 0.72, bd)).at("chest", 0.08 * H),
            Ellipsoid(U(0, 0.26 + P.get("hip_y", 0.0), -0.05), (bw * 0.7, 0.11 * H, bd * 0.66)).at("hips", 0.06 * H),   # low belly hides the upper legs
            Capsule(U(0, 0.62, 0.0), hc - np.array([0, 0.3 * R, 0.1 * R]), nr).at("neck", 0.08 * H),
            Capsule(U(0, 0.30, -0.08), Pj["tail1"], 0.065 * H, 0.04 * H).at("hips", 0.05 * H)]
    body += P.get("body_extra", lambda U, H: [])(U, H)   # per-species body mass (the penguin's pear, the owl's barrel)
    for sd in "LR":   # feathered thighs
        body.append(seg_ellipsoid(Pj["thigh." + sd], Pj["shin." + sd], P.get("thigh_r", 0.036) * H, 0.042 * H, t=0.3, grow=0.7).at("thigh." + sd, 0.04 * H))
    body_core = list(body)
    body += head

    # ---- legs and feet (bare scaly legs in leg color)
    legs = []
    for sd, sx in (("L", 1), ("R", -1)):
        kn, an = Pj["shin." + sd], Pj["foot." + sd]
        lr = P.get("leg_r", 0.022) * H
        legs.append(Capsule(kn, an, lr, lr * 0.85).at("shin." + sd, 0.01 * H))
        f0 = an + np.array([0, -0.02 * H, 0.01 * H])
        for dx, dz in ((-0.035, 0.07), (0.0, 0.085), (0.035, 0.07), (0.0, -0.05)):
            t1 = f0 + np.array([sx * dx, -0.012, dz]) * H
            legs.append(Capsule(f0, t1, lr * 0.75, lr * 0.55).at("foot." + sd, 0.008 * H))
    claws = []
    for sd, sx in (("L", 1), ("R", -1)):
        f0 = Pj["foot." + sd] + np.array([0, -0.02 * H, 0.01 * H])
        for dx, dz in ((-0.035, 0.07), (0.0, 0.085), (0.035, 0.07), (0.0, -0.05)):
            t1 = f0 + np.array([sx * dx, -0.012, dz]) * H
            dd = unit(t1 - f0)
            claws.append(Capsule(t1, t1 + dd * 0.025 * H + np.array([0, -0.012 * H, 0]), 0.008 * H, 0.002 * H).at("foot." + sd, 0.002 * H))

    # ---- wings: a covert mass along the arm, then rows of feathers fanning down and back
    wing_mass, coverts, flights = [], [], []
    flipper = P.get("flipper", False)
    for sd, sx in (("L", 1), ("R", -1)):
        sh, el, wr = Pj["upperarm." + sd], Pj["forearm." + sd], Pj["hand." + sd]
        dU, dF = unit(el - sh), unit(wr - el)
        if flipper:
            tipw = wr + dF * 0.12 * H
            wing_mass += [Ellipsoid(lerp(sh, el, 0.5) + [0, 0, -0.005 * H], (0.022 * H, np.linalg.norm(el - sh) * 0.62, 0.07 * H), along(sh, el)).at("upperarm." + sd, 0.03 * H),
                          Ellipsoid(lerp(el, tipw, 0.45), (0.018 * H, np.linalg.norm(tipw - el) * 0.55, 0.055 * H), along(el, tipw)).at("forearm." + sd, 0.03 * H)]
            continue
        out = np.array([sx * 0.012 * H, 0, 0])
        wing_mass += [Ellipsoid(lerp(sh, el, 0.45) + out * 0.3 + [0, 0.01 * H, 0.012 * H], (0.024 * H, np.linalg.norm(el - sh) * 0.75, 0.09 * H), along(sh, el)).at("upperarm." + sd, 0.03 * H),
                      Ellipsoid(lerp(el, wr, 0.5) + out * 0.3 + [0, 0, -0.005 * H], (0.022 * H, np.linalg.norm(wr - el) * 0.8, 0.08 * H), along(el, wr)).at("forearm." + sd, 0.03 * H)]
        fl = P.get("flight", 0.22) * H
        nrm = np.array([sx, 0, 0.0])
        for i in range(5):   # secondaries along the forearm (front edge high, trailing down and back)
            t = 0.05 + 0.22 * i
            base = lerp(el, wr, t) + out * 0.6 + np.array([0, 0.012 * H, 0.03 * H])
            d = unit(dF * (1.0 + 0.1 * i) + np.array([0, -0.2, -0.35]))
            flights.append(Leaf(base, d, unit(np.cross(nrm, d)), fl * (0.72 + 0.04 * i), 0.04 * H, 0.006 * H).at("forearm." + sd, 0.004 * H))
            coverts.append(Leaf(base + out * 0.8 + np.array([0, 0.01 * H, 0.0]), d, unit(np.cross(nrm, d)), fl * 0.40, 0.04 * H, 0.007 * H).at("forearm." + sd, 0.004 * H))
        for i in range(4):   # primaries from the hand: the long tip of the folded wing
            base = wr + out * 0.6 + np.array([0, 0.01 * H * i, 0.012 * H * i])
            d = unit(dF + np.array([0, 0.05 + 0.1 * i, -0.45 + 0.06 * i]))
            flights.append(Leaf(base, d, unit(np.cross(nrm, d)), fl * (1.2 - 0.08 * i), 0.034 * H, 0.006 * H).at("hand." + sd, 0.004 * H))
    # ---- tail feathers
    tail, tail_tip = [], []
    tl = P.get("tail_len", 0.25) * H
    tb = Pj["tail1"] + np.array([0, 0.01 * H, 0.02 * H])
    tdir = unit(P.get("tail_dir", (0, -0.9, -1.0)))
    for i, ang in enumerate(P.get("tail_fan", (0, 12, -12, 24, -24))):
        d = unit(tdir + np.array([np.sin(np.radians(ang)) * 0.9, 0, 0]))
        ln = tl * (1 - 0.22 * abs(ang) / 24)
        tw = P.get("tail_w", 0.045) * H
        bn1, bn2 = ("tail1", "tail2")
        # Leaf is a lens centred on c (2h long): centre each feather half its length out, so none pokes forward through the belly
        tail.append(Leaf(tb + d * (ln * 0.4 - 0.03 * H) + [0, 0.003 * H * i, 0], d, [1, 0, 0], ln * 0.4, tw, 0.007 * H).at(bn1, 0.004 * H))
        tail_tip.append(Leaf(tb + d * (ln * 0.8 - 0.03 * H) + [0, 0.003 * H * i, 0], d, [1, 0, 0], ln * 0.3, tw * 0.9, 0.0065 * H).at(bn2, 0.004 * H))
    spine = Spine([U(0, 0.78, 0.04), U(0, 0.62, 0.02), U(0, 0.45, 0.0), U(0, 0.30, -0.02), U(0, 0.22, -0.06)],
                  [0.1 * H, 0.12 * H, bd, bd * 0.85, 0.08 * H])
    extra = P["extras"](dict(H=H, U=U, hc=hc, R=R, eyes=eyes, er=er, sockets=sockets, body=body_core, head=head, spine=spine,
                             beak0=beak0, bl=bl, Pj=Pj))
    fm = mat(P["color"], 0.7, sheen=0.6, sheenColor=P.get("sheen", "#ffffff"), pattern="feathers", patternScale=P.get("fscale", 14))
    rect = (-R * 1.1, hc[1] - 0.6 * R, R * 1.1, hc[1] + 1.05 * R)
    res = P.get("res", 0.004)
    ch.add(G("feathers", fm, body, res=res, weights_sigma=0.025 * H, budget=26000,
             decal={"rect": rect, "minz": hc[2], "bone": "head", "lift": 0.0006}))
    ch.add(G("wings", mat(P.get("wing_color", P["color"]), 0.7, sheen=0.6, sheenColor=P.get("sheen", "#ffffff"), pattern="feathers",
                          patternScale=P.get("fscale", 14)), wing_mass, res=res, weights_sigma=0.02 * H, budget=8000))
    if flights:
        ch.add(G("flight", mat(P["flight_color"], 0.6, sheen=0.5, sheenColor="#ffffff"), flights, res=res * 0.8, weights_sigma=0.01 * H, budget=10000))
        ch.add(G("coverts", mat(P.get("covert_color", P["color"]), 0.65, sheen=0.5), coverts, res=res * 0.8, weights_sigma=0.01 * H, budget=6000))
    if tail:
        ch.add(G("tail", mat(P.get("tail_color", P["color"]), 0.65, sheen=0.5), tail, res=res * 0.8, weights_sigma=0.01 * H, budget=6000))
        ch.add(G("tailTip", mat(P.get("tail_tip", P.get("tail_color", P["color"])), 0.65, sheen=0.5), tail_tip, res=res * 0.8,
                 weights_sigma=0.01 * H, budget=5000))
    ch.add(G("legs", mat(P["leg_color"], 0.55, pattern="scales", patternScale=40), legs, res=res * 0.7, weights_sigma=0.01 * H, budget=5000))
    ch.add(G("claws", mat("#2a2622", 0.4, clearcoat=0.4), claws, res=res * 0.5, weights_sigma=0.005 * H, budget=2500))
    ch.add(G("beak", mat(P["beak_color"], 0.35, clearcoat=0.5), up, res=res * 0.6, only_bone="head", budget=4000))
    ch.add(G("beakLow", mat(P.get("beak_low", P["beak_color"]), 0.35, clearcoat=0.5), low, res=res * 0.6, only_bone="jaw", budget=2500))
    ch.add(G("mouth", mat("#4a1f24", 0.6), mouth, res=res * 0.6, only_bone="jaw", budget=800))
    for g in extra:
        ch.add(g)
    face = face_meta(eyes, er, P["iris"], P["color"], rect, lidMat=P.get("lid_mat", fm), slit=False, irisSize=P.get("irisSize", 52),
                     pupilSize=P.get("pupil", 26), sclera=P.get("sclera", "#f3efe6"), noMouth=True, lidScale=P.get("lidScale", 1.0))
    ch.extra = {"height": H, "armAngle": 14, "face": face, "headTop": float(hc[1] + R), "eyeLine": float(eyes[0][1]),
                "chin": float(hc[1] - R * 0.85), "jawOpen": P.get("jawOpen", 22), "sway": 0.8,
                "browLift": 0.25 * er, "browTilt": 16,
                "armDown": fold_spec(Pj, "L")}
    ch.extra["armAngle"] = 9    # bind pose is the folded wing: no extra rest rotation
    return ch


def fold_spec(Pj, sd):
    """IK spec that reproduces the bind pose of an arm (a folded wing stays folded when no pose moves it)."""
    sh, el, wr = Pj["upperarm." + sd], Pj["forearm." + sd], Pj["hand." + sd]
    La = np.linalg.norm(el - sh) + np.linalg.norm(wr - el)
    p = (wr - sh) / La
    line = unit(wr - sh)
    n = (el - sh) - line * ((el - sh) @ line)
    n = unit(n) if np.linalg.norm(n) > 1e-6 else np.array([0, 0, -1.0])
    sx = 1 if sd == "L" else -1
    return {"at": "upperarm.%", "p": [float(p[0] * sx), float(p[1]), float(p[2])],
            "pole": [float(n[0] * sx), float(n[1]), float(n[2])], "h": [0, 0, 0]}


def _patch(shapes, sockets, region, a, bone=None):
    """A color patch laid over shapes: the shapes grown by `a`, cut to a region, eye sockets kept open."""
    return [inflate(x, a) for x in shapes if x.mode == "add"] + region + [inflate(s_, a * 1.5) for s_ in sockets]


def echo():
    """Echo: a scarlet macaw quiz-show host. Red body, yellow and blue wing bands, a pale face patch, ivory and
    black beak, long red-and-blue tail and a tiny black bow tie."""
    def extras(c):
        H, hc, R, er = c["H"], c["hc"], c["R"], c["er"]
        face_region = [Ellipsoid(hc + np.array([0, -0.22, 0.62]) * R, (1.0 * R, 0.6 * R, 0.62 * R)).at(None, 0.05 * R, "int"),
                       Ellipsoid(hc + np.array([0, 0.5, 1.0]) * R, (0.2 * R, 0.5 * R, 0.5 * R)).at(None, 0.08 * R, "sub")]
        face = _patch(c["head"][:2], c["sockets"], face_region, 0.006 * H)
        b = surf(c["body"], c["Pj"]["neck"] + np.array([0, -0.02 * H, 0]), (0, -0.2, 1), 0.0, 0.3 * H) + np.array([0, 0, 0.008 * H])
        tie = [Ellipsoid(b + np.array([sx * 0.032 * H, 0, 0]), (0.032 * H, 0.022 * H, 0.01 * H), rot(0, 0, sx * -12)).at("chest", 0.006 * H)
               for sx in (1, -1)] + [Sphere(b + np.array([0, 0, 0.006 * H]), 0.013 * H).at("chest", 0.006 * H)]
        return [G("face", mat("#f4efe8", 0.6, sheen=0.5), face, res=0.0035, only_bone="head", budget=6000),
                G("bowtie", mat("#16161a", 0.45, sheen=0.6, sheenColor="#666677"), tie, res=0.0025, only_bone="chest", budget=2500)]
    return bird("echo", dict(H=0.92, color="#D7262B", sheen="#ff9a7a", flight_color="#2456C8", covert_color="#F2C230",
                             tail_color="#D7262B", tail_tip="#2456C8", wing_color="#D7262B", leg_color="#6b6a70", beak_color="#efe6d6",
                             beak_low="#25221f", iris="#E8C84A", irisSize=46, pupil=24, beak="hook", beak_len=0.78, tail_len=0.68,
                             tail_fan=(0, 9, -9), tail_dir=(0, -0.42, -1.0), extras=extras, body=(0.15, 0.24, 0.15),
                             hr=0.155, flight=0.2, sw=0.125, beak_w=1.35, toe=24, eye_x=0.5, eye=0.30))


def pemba():
    """Pemba: an emperor penguin who belly-slides everywhere. Blue-black back and head, white belly, a pale-gold
    upper breast, orange ear patches, a long slim beak with an orange lower mandible, flippers and black feet."""
    def body_extra(U, H):
        return [Ellipsoid(U(0, 0.30, 0.0), (0.205 * H, 0.23 * H, 0.185 * H)).at("hips", 0.08 * H),   # the pear
                Ellipsoid(U(0, 0.15, -0.01), (0.15 * H, 0.10 * H, 0.14 * H)).at("hips", 0.06 * H)]

    def extras(c):
        H, U, hc, R = c["H"], c["U"], c["hc"], c["R"]
        core = c["body"]
        belly = [Ellipsoid(U(0, 0.40, 0.20), (0.155 * H, 0.33 * H, 0.17 * H)).at(None, 0.02 * H, "int")]
        breast = [Ellipsoid(U(0, 0.40, 0.20), (0.155 * H, 0.33 * H, 0.17 * H)).at(None, 0.02 * H, "int"),
                  RBox(U(0, 0.80, 0.2), (0.3 * H, 0.17 * H, 0.3 * H), 0.0).at(None, 0.05 * H, "int")]
        out = [G("belly", mat("#f6f4ef", 0.7, sheen=0.5, pattern="feathers", patternScale=16), _patch(core, [], belly, 0.004 * H),
                 res=0.0045, weights_sigma=0.025 * H, budget=9000),
               G("breast", mat("#F2D27A", 0.7, sheen=0.5), _patch(core, [], breast, 0.0065 * H),
                 res=0.0045, weights_sigma=0.025 * H, budget=4000)]
        for sx, sd in ((1, "L"), (-1, "R")):   # the orange ear patches, curving from behind the eye down the neck
            ear = [Ellipsoid(hc + np.array([sx * 0.80, -0.40, -0.30]) * R, (0.30 * R, 0.55 * R, 0.24 * R), rot(-25, 0, sx * -12)).at(None, 0.05 * R, "int"),
                   Ellipsoid(hc + np.array([sx * 0.6, -1.3, -0.1]) * R, (0.9 * R, 0.6 * R, 0.9 * R)).at(None, 0.25 * R, "sub")]   # taper to a point below
            out.append(G("ear" + sd, mat("#F0962E", 0.6, sheen=0.5), _patch(c["head"][:2] + core[3:4], c["sockets"], ear, 0.004 * H),
                         res=0.004, only_bone="head", budget=2500))
        return out
    return bird("pemba", dict(H=0.90, color="#222837", sheen="#8090b0", wing_color="#222837", leg_color="#1c1c22",
                              beak_color="#26262c", beak_low="#E98A3C", iris="#4a2f1e", irisSize=56, pupil=30, beak="straight",
                              beak_len=0.85, flipper=True, tail_len=0.12, tail_fan=(0, 16, -16), tail_dir=(0, -1.0, -0.6),
                              extras=extras, body_extra=body_extra, body=(0.18, 0.27, 0.17), hr=0.16, sw=0.19, lean=3,
                              neck_r=0.12, hip_y=-0.08, eye=0.31, eye_x=0.44, toe=14, fscale=10, leg_r=0.026))


def olive():
    """Olive: a scholarly tawny owl. Round russet body, a pale heart-shaped facial disc with a dark rim, huge dark
    eyes, a small horn-colored beak and tiny gold half-moon spectacles perched low on the beak."""
    def body_extra(U, H):
        return [Ellipsoid(U(0, 0.37, 0.0), (0.245 * H, 0.27 * H, 0.225 * H)).at("spine", 0.08 * H)]   # the barrel

    def extras(c):
        H, U, hc, R, er = c["H"], c["U"], c["hc"], c["R"], c["er"]
        hd = c["head"][:2]
        out = []
        for name, col, grow, sc in (("discRim", "#5b351a", 0.003, 1.1), ("disc", "#D2A672", 0.0055, 0.97)):
            region = [Ellipsoid(hc + np.array([0, -0.12, 0.55]) * R, (0.98 * sc * R, 0.82 * sc * R, 0.62 * R)).at(None, 0.05 * R, "int"),
                      Ellipsoid(hc + np.array([0, 0.98, 1.0]) * R, (0.16 * R, 0.55 * R, 0.5 * R), rot(0, 0, 0)).at(None, 0.12 * R, "sub")]  # heart notch
            out.append(G(name, mat(col, 0.75, sheen=0.5, pattern="feathers", patternScale=24), _patch(hd, c["sockets"], region, grow * H),
                         res=0.0024, only_bone="head", budget=10000))
        belly = [Ellipsoid(U(0, 0.36, 0.22), (0.17 * H, 0.26 * H, 0.16 * H)).at(None, 0.03 * H, "int")]
        out.append(G("belly", mat("#D9B27E", 0.75, sheen=0.5, pattern="feathers", patternScale=9), _patch(c["body"], [], belly, 0.004 * H),
                     res=0.0035, weights_sigma=0.025 * H, budget=7000))
        # half-moon reading spectacles: two lower half-rims, a bridge over the beak and short temples into the disc
        sp = []
        lens_r = 0.5 * er
        for sx, e in ((1, c["eyes"][0]), (-1, c["eyes"][1])):
            lc = np.array(e) + np.array([sx * 0.1 * er, -0.62 * er, 0.95 * er])
            sp += [Torus(lc, lens_r, 0.055 * er, rot(90, 0, 0)).at("head", 0.01 * er),
                   RBox(lc + np.array([0, 0.62 * lens_r, 0]), (lens_r * 1.4, 0.6 * lens_r, lens_r), 0.0).at(None, 0.01 * er, "sub")]
            sp.append(Capsule(lc + np.array([sx * lens_r, 0.05 * lens_r, 0]), lc + np.array([sx * 1.6 * lens_r, 0.25 * lens_r, -1.1 * er]),
                              0.05 * er).at("head", 0.01 * er))
            if sx > 0:
                l0 = lc
            else:
                l1 = lc
        sp.append(Capsule(l0 + np.array([-lens_r, 0.0, 0]), l1 + np.array([lens_r, 0.0, 0]), 0.05 * er).at("head", 0.01 * er))
        out.append(G("glasses", mat("#C9A13E", 0.3, metalness=0.9), sp, res=0.0012, only_bone="head", budget=3000))
        return out
    return bird("olive", dict(H=0.60, color="#8A5530", sheen="#e0a070", wing_color="#7a4a28", flight_color="#5e3a20",
                              covert_color="#9c6a3c", tail_color="#6a4224", leg_color="#c9b48a", beak_color="#d8c08a",
                              iris="#6a3c18", irisSize=68, pupil=44, sclera="#f2ece2", beak="hook", beak_len=0.42, beak_w=1.1,
                              tail_len=0.22, tail_fan=(0, 14, -14), tail_dir=(0, -1.0, -0.8), extras=extras, body_extra=body_extra,
                              body=(0.21, 0.27, 0.2), hr=0.205, sw=0.2, lean=6, neck_r=0.17, hip_y=-0.06, eye=0.33, eye_x=0.43,
                              eye_y=0.06, toe=6, fscale=12, flight=0.14, thigh_r=0.05, leg_r=0.026))


def soar():
    """Soar: a bald eagle who makes grand entrances that go wrong. Dark brown body and wings, white head and tail,
    a big yellow hooked beak, pale-gold eyes under a heavy stern brow, yellow feet and feathered 'trousers'."""
    def head_extra(hc, R):   # longer, flatter-topped eagle head with a brow shelf
        return [Ellipsoid(hc + np.array([0, -0.05, 0.35]) * R, (0.85 * R, 0.78 * R, 0.9 * R)).at("head", 0.2 * R),
                Ellipsoid(hc + np.array([0, 1.5, 0.1]) * R, (1.4 * R, 0.55 * R, 1.4 * R)).at(None, 0.2 * R, "sub")]   # a slight flat top only

    def body_extra(U, H):    # a proud puffed chest
        return [Ellipsoid(U(0, 0.53, 0.06), (0.16 * H, 0.15 * H, 0.15 * H)).at("chest", 0.06 * H)]

    def extras(c):
        H, U, hc, R = c["H"], c["U"], c["hc"], c["R"]
        yb = hc[1] - 1.15 * R                                         # the hood's lower edge: a level cut, then a ragged fringe
        region = [RBox(np.array([0, yb + 2 * R, hc[2]]), (3 * R, 2 * R, 3 * R), 0.0).at(None, 0.02 * R, "int")]
        adds = [x for x in c["head"] if x.mode == "add"]            # head, snout and the brows (white brows, not brown)
        hood = _patch(adds + c["body"], c["sockets"], region, 0.004 * H)
        nz = c["Pj"]["neck"][2]
        for i in range(14):
            th = 2 * np.pi * (i + 0.5) / 14
            d = np.array([np.sin(th), 0, np.cos(th)])
            p = surf(c["body"], np.array([0, yb, nz]), d, 0.0, 0.3 * H)
            hood.append(Leaf(p + d * 0.003 * H + [0, -0.016 * H, 0], unit([0, -1, 0] + d * 0.35), [np.cos(th), 0, -np.sin(th)],
                             0.03 * H, 0.024 * H, 0.004 * H).at("neck", 0.006 * H))
        return [G("hood", mat("#F4F1EA", 0.7, sheen=0.6, pattern="feathers", patternScale=22), hood, res=0.004, only_bone=None,
                  weights_sigma=0.02 * H, budget=9000)]
    return bird("soar", dict(H=1.0, color="#3E2A1D", sheen="#a08060", wing_color="#3a271b", flight_color="#2a1c14",
                             covert_color="#4c3626", tail_color="#F4F1EA", tail_tip="#F4F1EA", leg_color="#E8B42A",
                             beak_color="#F2B523", beak_low="#E3A21A", iris="#EAD35C", irisSize=56, pupil=22, sclera="#f6f0dc",
                             lidScale=0.82, lid_mat=mat("#F4F1EA", 0.7), beak="hook", beak_len=0.82, beak_w=0.92, tail_len=0.36,
                             tail_fan=(0, 12, -12, 22, -22), tail_dir=(0, -0.6, -1.0), extras=extras, body_extra=body_extra,
                             head_extra=head_extra, body=(0.165, 0.26, 0.16), hr=0.135, sw=0.15, lean=12, neck_r=0.1, eye=0.27,
                             eye_x=0.52, eye_y=0.14, toe=22, brow=1.7, brow_tilt=22, fscale=12, flight=0.2, thigh_r=0.05, leg_r=0.022))


# ---------------------------------------------------------------- quadrupeds (animals.quad_bones + extras)
def kami():
    """Kami: a cartoon panther chameleon (quad rig + jaw, brow.L/R, tail3). Turquoise with an orange belly, orange
    flank bars and lips, a tall casque, turret eyes and a tail curled under in a spiral. Every skin material carries
    the `shift` flag, so Character.setTint / setPlaid sweep light through the skin from head to tail."""
    ch = Character("kami")
    J = {"hips": (0, 0.205, -0.09), "spine": (0, 0.225, 0.0), "chest": (0, 0.23, 0.08), "neck": (0, 0.245, 0.14),
         "head": (0, 0.27, 0.185), "ear.L": (0.04, 0.33, 0.16), "ear.R": (-0.04, 0.33, 0.16),
         "tail1": (0, 0.20, -0.17), "tail2": (0, 0.175, -0.27)}
    for sx, sd in ((1, "L"), (-1, "R")):
        J.update({"fleg." + sd: (sx * 0.042, 0.20, 0.09), "fleg2." + sd: (sx * 0.095, 0.125, 0.115), "fpaw." + sd: (sx * 0.072, 0.028, 0.145),
                  "bleg." + sd: (sx * 0.04, 0.195, -0.10), "bleg2." + sd: (sx * 0.098, 0.125, -0.125), "bpaw." + sd: (sx * 0.074, 0.028, -0.14)})
    J = {k: np.array(v, float) for k, v in J.items()}
    quad_bones(ch, J)
    t3 = np.array([0, 0.125, -0.345])
    hinge = np.array([0, 0.272, 0.195])
    ch.bone("tail3", "tail2", t3)
    ch.bone("jaw", "head", hinge)

    # ---- head: skull, blunt snout, casque; mouth line rising toward the back (a built-in smile)
    hc = np.array([0, 0.292, 0.235])
    mm = 0.13
    mouth_y = lambda z: 0.272 + (0.345 - z) * mm
    mR = rot(np.degrees(np.arctan(mm)), 0, 0)
    head = [Ellipsoid(hc, (0.056, 0.058, 0.085)).at("head"),
            Ellipsoid((0, 0.284, 0.30), (0.042, 0.038, 0.052)).at("head", 0.03),
            Ellipsoid((0, 0.338, 0.185), (0.026, 0.07, 0.062), rot(-38, 0, 0)).at("head", 0.03),          # casque
            Ellipsoid((0, 0.318, 0.275), (0.011, 0.012, 0.05), rot(8, 0, 0)).at("head", 0.012)]          # rostral ridge
    er = 0.027
    eyes = []
    turrets, subs = [], []
    for sx in (1, -1):
        e = np.array([sx * 0.05, 0.303, 0.245])
        eyes.append([float(v) for v in e])
        dirn = unit([sx * np.sin(np.radians(28)), 0.12, np.cos(np.radians(28))])
        turrets.append(Sphere(e - dirn * 0.004, er * 1.3).at("head", 0.018))
        subs += [Ellipsoid(e, (er * 1.04, er * 1.1, er * 1.04)).at("head", er * 0.1, "sub"),
                 Sphere(e + dirn * er * 1.2, er * 0.72).at(None, er * 0.12, "sub")]               # the turret's aperture
    brows = [Ellipsoid(np.array(e) + [sx * 0.004, er * 1.18, -0.006], (er * 0.85, er * 0.28, er * 0.6), rot(-12, 0, sx * 12)).at(bn, 0.008)
             for e, sx, bn in ((eyes[0], 1, "brow.L"), (eyes[1], -1, "brow.R"))]
    for e, bn in ((eyes[0], "brow.L"), (eyes[1], "brow.R")):
        ch.bone(bn, "head", np.array(e) + [0, er * 1.18, 0])
    cut = RBox(np.array([0, mouth_y(0.28), 0.28]) + mR @ np.array([0, -0.2, 0]), (0.2, 0.2, 0.11), 0.0, mR)
    upper = head + turrets + brows + subs + [cut.at(None, 0.004, "sub")]
    jaw_core = [Ellipsoid((0, 0.262, 0.27), (0.047, 0.026, 0.075)).at("jaw"),
                Ellipsoid((0, 0.252, 0.215), (0.045, 0.035, 0.05)).at("jaw", 0.025)]
    cut2 = RBox(np.array([0, mouth_y(0.28), 0.28]) + mR @ np.array([0, 0.2, 0]), (0.2, 0.2, 0.11), 0.0, mR)
    jaw = jaw_core + [cut2.at(None, 0.003, "sub")]
    palate = [Ellipsoid((0, mouth_y(0.28) - 0.001, 0.28), (0.036, 0.006, 0.06), mR).at("head")]
    floor_ = [Ellipsoid((0, mouth_y(0.275) - 0.003, 0.275), (0.034, 0.008, 0.058), mR).at("jaw")]

    # ---- body: laterally squashed and arched, with a curled tail
    body = [Ellipsoid((0, 0.228, -0.01), (0.046, 0.072, 0.125)).at("spine", 0.0),
            Ellipsoid((0, 0.235, 0.075), (0.044, 0.068, 0.07)).at("chest", 0.04),
            Ellipsoid((0, 0.215, -0.10), (0.042, 0.058, 0.06)).at("hips", 0.04),
            Ellipsoid((0, 0.272, -0.01), (0.026, 0.04, 0.12)).at("spine", 0.04),
            Capsule((0, 0.24, 0.10), (0, 0.268, 0.175), 0.042, 0.04).at("neck", 0.03)]
    tail_nodes = [((0, 0.205, -0.14), 0.033, "hips"), ((0, 0.195, -0.20), 0.025, "tail1"), (tuple(J["tail2"]), 0.019, "tail2"),
                  ((0, 0.15, -0.32), 0.016, "tail2"), (tuple(t3), 0.014, "tail3")]
    body += tube(tail_nodes, 0.015)
    c0 = t3 + np.array([0, -0.042, 0.02])
    off = t3 - c0
    r0 = np.linalg.norm(off)
    th0 = np.arctan2(-off[2], off[1])
    pts = []
    for i in range(29):
        u = i / 28
        th = th0 + u * 2.4 * np.pi
        r = r0 * (1 - 0.72 * u)
        pts.append((c0 + r * np.array([0, np.cos(th), -np.sin(th)]), 0.014 * (1 - 0.55 * u)))
    for (a, ra), (b, rb) in zip(pts[:-1], pts[1:]):
        body.append(Capsule(a, b, ra, rb).at("tail3", 0.002))
    for sd in "LR":   # legs bent with the elbows and knees out, two-bundle grasping feet
        sx = 1 if sd == "L" else -1
        body += [Capsule(J["fleg." + sd], J["fleg2." + sd], 0.024, 0.017).at("fleg." + sd, 0.02),
                 Capsule(J["fleg2." + sd], J["fpaw." + sd], 0.017, 0.013).at("fleg2." + sd, 0.008),
                 Capsule(J["bleg." + sd], J["bleg2." + sd], 0.026, 0.018).at("bleg." + sd, 0.02),
                 Capsule(J["bleg2." + sd], J["bpaw." + sd], 0.018, 0.013).at("bleg2." + sd, 0.008)]
        for k in ("fpaw.", "bpaw."):
            p = J[k + sd]
            body += [Capsule(p, p + np.array([-sx * 0.012, -0.014, 0.028]), 0.012, 0.009).at(k + sd, 0.005),
                     Capsule(p, p + np.array([sx * 0.016, -0.014, -0.02]), 0.011, 0.008).at(k + sd, 0.005)]
    spine = Spine([(0, 0.27, 0.17), (0, 0.25, 0.11), (0, 0.24, 0.03), (0, 0.23, -0.06), (0, 0.21, -0.13), (0, 0.196, -0.19),
                   (0, 0.17, -0.27)], [0.045, 0.062, 0.07, 0.068, 0.055, 0.03, 0.022])
    bone_of = lambda z: "neck" if z > 0.11 else "chest" if z > 0.03 else "spine" if z > -0.06 else "hips" if z > -0.15 else "tail1"
    crest = ridge(body, spine, 0.02, 0.36, 16, lambda u: 0.011 * (1 - 0.6 * u), lambda u: 0.0035, lambda sa: bone_of(spine.point(sa)[0][2]),
                  lean=0.3, sink=0.4, width=0.8)
    belly = [inflate(x, 0.003) for x in body[:5]] + [Belly(spine, frac=0.5).at(None, 0.01, "int")]
    bars = [inflate(x, 0.0022) for x in body[:5]] + [Belly(spine, frac=-0.55).at(None, 0.01, "int"),
                                                     Rings(spine, 0.062, 0.011, 0.07, 0.33).at(None, 0.004, "int")]
    lips = [inflate(x, 0.0018) for x in head[:2]] + [RBox(np.array([0, mouth_y(0.28), 0.28]) + mR @ np.array([0, 0.004, 0]),
                                                           (0.2, 0.007, 0.11), 0.0, mR).at(None, 0.003, "int")]
    lips_low = [inflate(x, 0.0018) for x in jaw_core] + [RBox(np.array([0, mouth_y(0.28), 0.28]) + mR @ np.array([0, -0.006, 0]),
                                                               (0.2, 0.006, 0.11), 0.0, mR).at(None, 0.003, "int")]

    sk = mat("#1FB2A6", 0.5, sheen=0.5, sheenColor="#a8fff0", pattern="scales", patternScale=14, clearcoat=0.25, shift=True)
    orange = mat("#F07F2C", 0.5, sheen=0.4, sheenColor="#ffd0a0", pattern="scales", patternScale=14, clearcoat=0.25, shift=True)
    rect = (-0.09, 0.22, 0.09, 0.38)
    ch.add(G("skin", sk, upper + body, res=0.0022, weights_sigma=0.014, budget=30000,
             decal={"rect": rect, "minz": 0.24, "bone": "head", "lift": 0.0004}))
    ch.add(G("jaw", sk, jaw, res=0.002, only_bone="jaw", budget=3000))
    ch.add(G("crest", mat("#2fd0b8", 0.45, sheen=0.4, clearcoat=0.25, shift=True), crest, res=0.0012, weights_sigma=0.01, budget=3000))
    ch.add(G("belly", orange, belly, res=0.0022, weights_sigma=0.014, budget=6000))
    ch.add(G("bars", mat("#E8572A", 0.5, sheen=0.4, pattern="scales", patternScale=14, clearcoat=0.25, shift=True), bars, res=0.0022,
             weights_sigma=0.014, budget=6000))
    ch.add(G("lips", orange, lips, res=0.0015, only_bone="head", budget=2000))
    ch.add(G("lipsLow", orange, lips_low, res=0.0015, only_bone="jaw", budget=1500))
    ch.add(G("mouth", mat("#5a1f30", 0.6), palate, res=0.0015, only_bone="head", budget=800))
    ch.add(G("tongue", mat("#e0708a", 0.45, clearcoat=0.3), floor_, res=0.0015, only_bone="jaw", budget=800))
    face = face_meta(eyes, er, "#E8A33A", "#1FB2A6", rect, lidMat=sk, slit=False, irisSize=62, pupilSize=26, sclera="#e8f0d8",
                     noMouth=True, lidScale=1.0)
    ch.extra = {"height": 0.40, "quad": True, "face": face, "headTop": 0.40, "eyeLine": 0.303, "chin": 0.245, "jawOpen": 24,
                "sway": 0.5, "browLift": 0.006, "browTilt": 14, "shiftZ": [-0.40, 0.36]}
    return ch


def equid(name, P):
    """Zeke (zebra) and Dusty (donkey): quad rig + jaw and brow.L/R. Big cartoon head on a sturdy barrel, a jaw cut
    along the muzzle (lip sync by jaw), an upright mane, hooves, a tufted tail. P["k"] scales the whole animal,
    P["hs"] the head about the head joint; P["marks"](ctx) adds the species' color groups."""
    k, hs = P["k"], P.get("hs", 1.0)
    U = lambda x, y, z: np.array([x, y, z], float) * k
    ch = Character(name)
    J = {"hips": U(0, 0.86, -0.36), "spine": U(0, 0.86, -0.05), "chest": U(0, 0.88, 0.26), "neck": U(0, 1.0, 0.38),
         "head": U(0, 1.30, 0.58), "ear.L": U(0.07, 1.45, 0.58), "ear.R": U(-0.07, 1.45, 0.58),
         "tail1": U(0, 0.95, -0.56), "tail2": U(0, 0.74, -0.63)}
    for sx, sd in ((1, "L"), (-1, "R")):
        J.update({"fleg." + sd: U(sx * 0.12, 0.80, 0.28), "fleg2." + sd: U(sx * 0.12, 0.42, 0.31), "fpaw." + sd: U(sx * 0.12, 0.11, 0.31),
                  "bleg." + sd: U(sx * 0.13, 0.84, -0.38), "bleg2." + sd: U(sx * 0.13, 0.42, -0.47), "bpaw." + sd: U(sx * 0.13, 0.11, -0.43)})
    hj = J["head"]
    Hp = lambda x, y, z: hj + (U(x, y, z) - hj) * hs
    hr = k * hs
    for sd, sx in (("L", 1), ("R", -1)):
        J["ear." + sd] = Hp(sx * 0.07, 1.45, 0.58)
    quad_bones(ch, J)
    ch.bone("jaw", "head", Hp(0, 1.20, 0.70))

    # ---- head: skull, cheeks, long muzzle; eyes to the sides-front under a brow
    skull = [Ellipsoid(Hp(0, 1.36, 0.62), np.array((0.125, 0.13, 0.15)) * hr).at("head"),
             Ellipsoid(Hp(0.06, 1.28, 0.64), np.array((0.08, 0.1, 0.12)) * hr).at("head", 0.06 * hr),
             Ellipsoid(Hp(-0.06, 1.28, 0.64), np.array((0.08, 0.1, 0.12)) * hr).at("head", 0.06 * hr)]
    muzzle = [Capsule(Hp(0, 1.33, 0.70), Hp(0, 1.22, 0.86), 0.085 * hr, 0.09 * hr).at("head", 0.06 * hr),
              Ellipsoid(Hp(0, 1.19, 0.87), np.array((0.097, 0.085, 0.1)) * hr).at("head", 0.05 * hr)]
    head = skull + muzzle
    er = P.get("eye", 0.042) * hr
    eyes = place_eyes(head, 0.093 * hr, Hp(0, 1.385, 0)[1], er, (Hp(0, 0, 0.45)[2], Hp(0, 0, 0.95)[2]), sink=0.5, toe=P.get("toe", 26))
    sockets = [x for x in head if x.mode == "sub"]
    for e, sx, bn in ((eyes[0], 1, "brow.L"), (eyes[1], -1, "brow.R")):
        c = np.array(e) + [sx * 0.004 * hr, er * 1.12, -0.012 * hr]
        head.append(Ellipsoid(c, (er * 1.0, er * 0.3 * P.get("brow", 1.0), er * 0.62), rot(-10, sx * 18, sx * 10)).at(bn, 0.02 * hr))
        ch.bone(bn, "head", c)
    nostrils = []   # nostrils are dark shapes laid on the muzzle (the "nostrils" group), not holes
    mm = 0.12
    ym, zt = Hp(0, 1.15, 0)[1], Hp(0, 0, 0.97)[2]
    mouth_y = lambda z: ym + (zt - z) * mm
    mR = rot(np.degrees(np.arctan(mm)), 0, 0)
    zc = Hp(0, 0, 0.91)[2]
    box = lambda up: RBox(np.array([0, mouth_y(zc), zc]) + mR @ np.array([0, 0.2 * hr * up, 0]), (0.2 * hr, 0.2 * hr, 0.19 * hr), 0.0, mR)
    upper = head + nostrils + [box(-1).at(None, 0.004 * hr, "sub")]
    jaw_core = [Ellipsoid(Hp(0, 1.125, 0.86), np.array((0.078, 0.045, 0.10)) * hr).at("jaw"),
                Ellipsoid(Hp(0, 1.135, 0.93), np.array((0.072, 0.038, 0.045)) * hr).at("jaw", 0.02 * hr),
                Ellipsoid(Hp(0, 1.15, 0.76), np.array((0.08, 0.05, 0.1)) * hr).at("jaw", 0.04 * hr)]
    jaw = jaw_core + [box(1).at(None, 0.003 * hr, "sub")]
    palate = [Ellipsoid(np.array([0, mouth_y(0.88 * k) - 0.002 * hr, Hp(0, 0, 0.88)[2]]), np.array((0.06, 0.008, 0.08)) * hr, mR).at("head")]
    floor_ = [Ellipsoid(np.array([0, mouth_y(0.87 * k) - 0.006 * hr, Hp(0, 0, 0.87)[2]]), np.array((0.055, 0.012, 0.075)) * hr, mR).at("jaw")]

    # ---- neck, mane, body, legs, tail
    la, lb = U(0, 0.98, 0.32), Hp(0, 1.30, 0.56)
    neck = [Capsule(la, lb, 0.13 * k, 0.10 * k).at("neck", 0.06 * k),
            seg_ellipsoid(U(0, 0.95, 0.27), Hp(0, 1.32, 0.56), 0.11 * k, 0.15 * k, t=0.5, grow=0.95).at("neck", 0.06 * k)]
    mtop = [Hp(0, 1.50, 0.555), U(0, 1.30, 0.40), U(0, 1.10, 0.20)]
    mh = P.get("mane_h", 0.07) * k
    mane = [Capsule(a + [0, mh * 0.5, -mh * 0.25], b + [0, mh * 0.5, -mh * 0.25], 0.035 * k * P.get("mane_w", 1.0), 0.03 * k * P.get("mane_w", 1.0)).at(bn, 0.02 * k)
            for a, b, bn in ((mtop[0], mtop[1], "neck"), (mtop[1], mtop[2], "neck"))]
    mane = [Ellipsoid(lerp(a, b, 0.5) + [0, mh * 0.45, -mh * 0.2], (0.024 * k * P.get("mane_w", 1.0), np.linalg.norm(b - a) * 0.58, mh), along(a, b)).at("neck", 0.02 * k)
            for a, b in ((mtop[0], mtop[1]), (mtop[1], mtop[2]))]
    body = [Ellipsoid(U(0, 0.86, -0.04), np.array((0.22, 0.25, 0.45)) * k).at("spine"),
            Ellipsoid(U(0, 0.88, 0.24), np.array((0.2, 0.25, 0.2)) * k).at("chest", 0.1 * k),
            Ellipsoid(U(0, 0.90, -0.36), np.array((0.21, 0.24, 0.22)) * k).at("hips", 0.1 * k)]
    lr = P.get("leg_r", 1.0) * k
    legs, hooves, leg_sets = [], [], []
    for sd in "LR":
        f0, f1, f2 = J["fleg." + sd], J["fleg2." + sd], J["fpaw." + sd]
        b0, b1, b2 = J["bleg." + sd], J["bleg2." + sd], J["bpaw." + sd]
        fl = [Capsule(f0, f1, 0.09 * lr, 0.05 * lr).at("fleg." + sd, 0.06 * k), Sphere(f1, 0.052 * lr).at("fleg2." + sd, 0.02 * k),
              Capsule(f1, f2, 0.047 * lr, 0.04 * lr).at("fleg2." + sd, 0.02 * k), Sphere(f2, 0.047 * lr).at("fpaw." + sd, 0.02 * k)]
        bl = [seg_ellipsoid(b0, b1, 0.085 * lr, 0.135 * lr, t=0.36, grow=0.85).at("bleg." + sd, 0.1 * k), Sphere(b1, 0.056 * lr).at("bleg2." + sd, 0.02 * k),
              Capsule(b1, b2, 0.05 * lr, 0.04 * lr).at("bleg2." + sd, 0.02 * k), Sphere(b2, 0.047 * lr).at("bpaw." + sd, 0.02 * k)]
        legs += fl + bl
        leg_sets += [(fl, [f0, f1, f2], "fleg." + sd), (bl, [b0, b1, b2], "bleg." + sd)]
        for p_, bn in ((f2, "fpaw." + sd), (b2, "bpaw." + sd)):
            hooves.append(Capsule(p_ + [0, -0.03 * k, 0.004 * k], np.array([p_[0], 0.02 * k, p_[2] + 0.012 * k]), 0.046 * lr, 0.058 * lr).at(bn, 0.01 * k))
    hooves.append(RBox(np.array([0, -0.1, 0]), (3.0, 0.1, 3.0), 0.0).at(None, 0.0, "sub"))
    tip = U(0, 0.50, -0.645)
    tail = [Capsule(J["tail1"] + U(0, 0, 0.04), J["tail1"], 0.04 * k, 0.035 * k).at("tail1", 0.03 * k),
            Capsule(J["tail1"], J["tail2"], 0.035 * k, 0.024 * k).at("tail1", 0.01 * k),
            Capsule(J["tail2"], tip, 0.024 * k, 0.018 * k).at("tail2", 0.01 * k)]
    tuft = [Ellipsoid(tip + U(0, -0.04, 0.0), np.array((0.045, 0.11, 0.045)) * k * P.get("tuft", 1.0)).at("tail2", 0.02 * k)]
    # ears: long leaf-shaped ellipsoids, hollowed in front
    el = P.get("ear_len", 0.2) * hr
    ears, ear_in = [], []
    for sx, sd in ((1, "L"), (-1, "R")):
        e0 = J["ear." + sd]
        d = unit([sx * P.get("ear_out", 0.35), 1.0, -0.12])
        c = e0 + d * el * 0.5
        Re = along(e0, e0 + d)
        ears += [Ellipsoid(c, (el * 0.3 * P.get("ear_w", 1.0), el * 0.55, el * 0.16), Re).at("ear." + sd, 0.02 * k),
                 Ellipsoid(c + Re @ np.array([0, -0.05, 0.11]) * el, (el * 0.2 * P.get("ear_w", 1.0), el * 0.42, el * 0.1), Re).at("ear." + sd, 0.01 * k, "sub")]
        ear_in.append(Ellipsoid(c + Re @ np.array([0, -0.05, 0.03]) * el, (el * 0.2 * P.get("ear_w", 1.0), el * 0.42, el * 0.05), Re).at("ear." + sd))
    core = neck + body + mane
    skin = mat(P["color"], 0.8, sheen=0.6, sheenColor=P.get("sheen", "#ffffff"), pattern="fur", patternScale=P.get("fur", 14))
    rect = (-0.2 * hr, Hp(0, 1.0, 0)[1], 0.2 * hr, Hp(0, 1.58, 0)[1])
    res = 0.006 * k
    ch.add(G("skin", skin, upper + core + legs + tail, res=res, weights_sigma=0.03 * k, budget=32000,
             decal={"rect": rect, "minz": Hp(0, 0, 0.66)[2], "bone": "head", "lift": 0.0008}))
    ch.add(G("jaw", mat(P.get("jaw_color", P["color"]), 0.8, sheen=0.6), jaw, res=res * 0.6, only_bone="jaw", budget=3000))
    ch.add(G("ears", skin, ears, res=res * 0.6, weights_sigma=0.02 * k, budget=5000))
    ch.add(G("earIn", mat(P.get("ear_in", "#e9d9cf"), 0.85, sheen=0.5), ear_in, res=res * 0.5, weights_sigma=0.02 * k, budget=2500))
    ch.add(G("hooves", mat(P.get("hoof", "#2d2724"), 0.45, clearcoat=0.3), hooves, res=res * 0.7, weights_sigma=0.01 * k, budget=4000))
    ch.add(G("tuft", mat(P.get("tuft_color", "#24201e"), 0.85, sheen=0.6, pattern="hair", patternScale=20), tuft, res=res * 0.7,
             only_bone="tail2", budget=2000))
    ch.add(G("mouth", mat("#4a2028", 0.6), palate, res=res * 0.4, only_bone="head", budget=800))
    # dark nostrils laid on the muzzle front (colour patches over the muzzle stay whole)
    nos = []
    for sx in (1, -1):
        c0 = Hp(sx * 0.047, 1.215, 0.90)
        tip = surf(muzzle, c0, unit([sx * 0.25, 0.0, 1.0]), 0.0, 0.2 * hr)
        nos.append(Ellipsoid(tip, np.array((0.021, 0.013, 0.008)) * hr, rot(0, sx * 14, sx * 30)).at("head"))
    ch.add(G("nostrils", mat("#151213", 0.5), nos, res=res * 0.3, only_bone="head", budget=1200))
    ch.add(G("tongue", mat("#d86f80", 0.5, clearcoat=0.2), floor_, res=res * 0.4, only_bone="jaw", budget=800))
    ctx = dict(k=k, hr=hr, U=U, Hp=Hp, J=J, eyes=eyes, er=er, head=head, skull=skull, muzzle=muzzle, sockets=sockets,
               nostrils=nostrils, core=core, body=body, neck=neck, mane=mane, legs=legs, leg_sets=leg_sets, ears=ears,
               jaw_core=jaw_core, mouth_y=mouth_y, mR=mR, res=res)
    for g in P["marks"](ctx):
        ch.add(g)
    face = face_meta(eyes, er, P.get("iris", "#3a2414"), P["color"], rect, lidMat=skin, slit=False, irisSize=P.get("irisSize", 58),
                     pupilSize=P.get("pupil", 32), sclera="#f6f2ea", noMouth=True, lidScale=P.get("lidScale", 1.0))
    top = float(Hp(0, 1.49, 0)[1])
    ch.extra = {"height": P.get("height", top), "quad": True, "face": face, "headTop": top, "eyeLine": float(eyes[0][1]),
                "chin": float(Hp(0, 1.09, 0)[1]), "jawOpen": P.get("jawOpen", 18), "sway": 0.8, "browLift": 0.22 * er,
                "browTilt": 14}
    return ch


def zeke():
    """Zeke: a blunt plains zebra. White with black stripes (body, neck, face, legs and mane), a black muzzle and
    chin, black-tipped ears and a black tail tuft."""
    def marks(c):
        k, hr, U, Hp = c["k"], c["hr"], c["U"], c["Hp"]
        sp = Spine([Hp(0, 1.22, 0.92), Hp(0, 1.40, 0.62), U(0, 1.13, 0.42), U(0, 0.90, 0.22), U(0, 0.88, -0.10), U(0, 0.90, -0.45),
                    U(0, 0.86, -0.62)], np.array([0.1, 0.13, 0.13, 0.25, 0.25, 0.23, 0.15]) * k)
        a = 0.0035 * k
        heads = [x for x in c["head"] if x.mode == "add"]
        st = [inflate(x, a) for x in heads + c["core"]] + [inflate(s_, a * 1.5) for s_ in c["sockets"]] + \
             [Rings(sp, 0.105 * k, 0.026 * k, 0.17 * k, sp.s[-1] - 0.06 * k).at(None, 0.006 * k, "int"),
              Belly(sp, frac=0.8, s0=0.6 * k).at(None, 0.03 * k, "sub")]
        out = [G("stripes", mat("#151316", 0.75, sheen=0.25, pattern="fur", patternScale=14), st, res=c["res"] * 0.7,
                 weights_sigma=0.03 * k, budget=26000)]
        for i, (shapes, pts, bn) in enumerate(c["leg_sets"]):
            ls = Spine([pts[0] + U(0, 0.06, 0), pts[1], pts[2] + U(0, -0.02, 0)], np.array([0.09, 0.05, 0.04]) * k)
            out.append(G("legStripes%d" % i, mat("#151316", 0.75, sheen=0.25), [inflate(x, a) for x in shapes] +
                         [Rings(ls, 0.07 * k, 0.017 * k, 0.12 * k, ls.s[-1] - 0.01 * k).at(None, 0.004 * k, "int")],
                         res=c["res"] * 0.6, weights_sigma=0.02 * k, budget=4000))
        snout = [inflate(x, a * 1.3) for x in c["muzzle"]] + \
                [RBox(Hp(0, 1.2, 1.1), np.array((0.3, 0.3, 0.27)) * hr, 0.0).at(None, 0.02 * hr, "int"),
                 RBox(np.array([0, c["mouth_y"](Hp(0, 0, 0.91)[2]), Hp(0, 0, 0.91)[2]]) + c["mR"] @ np.array([0, -0.2 * hr, 0]),
                      (0.2 * hr, 0.2 * hr, 0.19 * hr), 0.0, c["mR"]).at(None, 0.004 * hr, "sub")]
        out.append(G("snout", mat("#2a2527", 0.6, sheen=0.4), snout, res=c["res"] * 0.5, only_bone="head", budget=5000))
        tips = []
        for e in c["ears"]:
            if e.mode != "add":
                continue
            tip = e.c + e.R @ np.array([0, e.rad[1] * 0.75, 0])
            tips += [inflate(e, a), Sphere(tip, e.rad[1] * 0.42).at(None, 0.01 * k, "int")]
            out.append(G("earTip%d" % len(out), mat("#1d1b1e", 0.75), tips, res=c["res"] * 0.5, weights_sigma=0.02 * k, budget=1500))
            tips = []
        return out
    return equid("zeke", dict(k=1.0, hs=1.0, color="#F3F0EA", sheen="#ffffff", jaw_color="#2a2527", ear_len=0.2, ear_w=1.15,
                              mane_h=0.075, iris="#6b3f1f", eye=0.044, toe=26, marks=marks, height=1.5, tuft=1.0))


def dusty():
    """Dusty: a stubborn, gentle donkey who carries Eternity's toolbox. Warm grey with a pale muzzle, eye rings and
    belly, a dark dorsal stripe and shoulder cross, huge ears with dark rims, a short dark mane, a tufted tail and a
    small red toolbox on a canvas pad (the separate `toolbox` and `pad` groups, bound to the chest)."""
    def marks(c):
        k, hr, U, Hp = c["k"], c["hr"], c["U"], c["Hp"]
        a = 0.003 * k
        pale = mat("#ECE5D8", 0.85, sheen=0.5, pattern="fur", patternScale=16)
        dark = mat("#4a4039", 0.85, sheen=0.5, pattern="fur", patternScale=16)
        snout = [inflate(x, a * 1.3) for x in c["muzzle"]] + \
                [RBox(Hp(0, 1.2, 1.08), np.array((0.3, 0.3, 0.27)) * hr, 0.0).at(None, 0.03 * hr, "int"),
                 RBox(np.array([0, c["mouth_y"](Hp(0, 0, 0.91)[2]), Hp(0, 0, 0.91)[2]]) + c["mR"] @ np.array([0, -0.2 * hr, 0]),
                      (0.2 * hr, 0.2 * hr, 0.19 * hr), 0.0, c["mR"]).at(None, 0.004 * hr, "sub")]
        out = [G("snout", pale, snout, res=c["res"] * 0.5, only_bone="head", budget=5000)]
        for i, e in enumerate(c["eyes"]):
            ring = [inflate(x, a) for x in c["skull"]] + [Sphere(e, c["er"] * 1.55).at(None, 0.01 * k, "int")] + \
                   [inflate(s_, a * 1.5) for s_ in c["sockets"]]
            out.append(G("eyeRing%d" % i, pale, ring, res=c["res"] * 0.4, only_bone="head", budget=2500))
        sp = Spine([U(0, 1.13, 0.42), U(0, 0.90, 0.22), U(0, 0.88, -0.10), U(0, 0.90, -0.45), U(0, 0.86, -0.62)],
                   np.array([0.13, 0.25, 0.25, 0.23, 0.15]) * k)
        out.append(G("belly", pale, [inflate(x, a) for x in c["body"]] + [Belly(sp, frac=0.5, s0=0.36 * k).at(None, 0.04 * k, "int")],
                     res=c["res"] * 0.8, weights_sigma=0.03 * k, budget=6000))
        stripe = [inflate(x, a * 1.4) for x in c["body"] + c["neck"][:1]] + [Belly(sp, frac=0.93, side=-1, s0=0.25 * k).at(None, 0.01 * k, "int")]
        cross = [inflate(x, a * 1.4) for x in c["body"]] + [RBox(U(0, 1.0, 0.19), np.array((0.4, 0.14, 0.035)) * k, 0.0).at(None, 0.01 * k, "int")]
        out += [G("dorsal", dark, stripe, res=c["res"] * 0.6, weights_sigma=0.03 * k, budget=3000),
                G("cross", dark, cross, res=c["res"] * 0.6, weights_sigma=0.03 * k, budget=2500),
                G("mane", dark, [inflate(x, a) for x in c["mane"]], res=c["res"] * 0.6, only_bone="neck", budget=3000)]
        rims = []
        for e in c["ears"]:
            if e.mode == "add":
                tip = e.c + e.R @ np.array([0, e.rad[1] * 0.8, 0])
                out.append(G("earTip%d" % len(out), dark, [inflate(e, a), Sphere(tip, e.rad[1] * 0.35).at(None, 0.01 * k, "int")],
                             res=c["res"] * 0.5, weights_sigma=0.02 * k, budget=1500))
        # the canvas pad and Eternity's red toolbox on his back
        top = surf(c["body"], U(0, 0.88, 0.02), (0, 1, 0), 0.0, 0.5 * k)
        pad = [Ellipsoid(top + U(0, -0.02, 0), np.array((0.24, 0.045, 0.2)) * k).at("chest"),
               RBox(top + U(0, -0.26, 0), np.array((0.4, 0.2, 0.4)) * k, 0.0).at(None, 0.0, "sub")]
        pad_shell = [inflate(x, 0.012 * k) for x in c["body"]] + [Ellipsoid(top + U(0, -0.05, 0), np.array((0.3, 0.2, 0.2)) * k).at(None, 0.02 * k, "int")]
        b0 = top + U(0, 0.062, 0)        # lengthwise along the spine, so it sits on the round back
        box = [RBox(b0, np.array((0.085, 0.06, 0.15)) * k, 0.012 * k).at("chest"),
               RBox(b0 + U(0, 0.07, 0), np.array((0.09, 0.012, 0.155)) * k, 0.008 * k).at("chest", 0.004 * k)]
        handle = [Torus(b0 + U(0, 0.09, 0), 0.05 * k, 0.009 * k, rot(0, 0, 90)).at("chest"),
                  RBox(b0 + U(0, 0.04, 0), np.array((0.2, 0.06, 0.2)) * k, 0.0).at(None, 0.0, "sub"),
                  RBox(b0 + U(0, 0.02, 0.152), np.array((0.02, 0.022, 0.006)) * k, 0.003 * k).at("chest")]   # latch
        out += [G("pad", mat("#3E5C76", 0.85, sheen=0.4, pattern="plaid", patternScale=8), pad_shell, res=c["res"] * 0.6,
                  only_bone="chest", budget=3000),
                G("toolbox", mat("#C8302F", 0.45, clearcoat=0.5), box, res=0.003 * k, only_bone="chest", budget=2500),
                G("toolboxMetal", mat("#C9CCD2", 0.3, metalness=0.9), handle, res=0.002 * k, only_bone="chest", budget=1500)]
        return out
    return equid("dusty", dict(k=0.84, hs=1.12, color="#8E857B", sheen="#d8cfc4", jaw_color="#ECE5D8", ear_len=0.36, ear_w=1.1,
                               ear_out=0.42, ear_in="#efe4da", mane_h=0.045, mane_w=1.2, iris="#4a2c18", eye=0.046, toe=24,
                               lidScale=0.9, leg_r=1.12, marks=marks, height=1.3, tuft=0.9, tuft_color="#3a322c"))


def eb():
    """Eb (Ebenezer): a grandfatherly African elephant, keeper of the memory verse. Quad rig + trunk1..3 (children
    of head), jaw, brow.L/R and a `glasses` bone: tortoiseshell reading glasses rest pushed up on his forehead;
    rotating the glasses bone by meta.glassesDown degrees about X brings them down onto his eyes."""
    ch = Character("eb")
    J = {"hips": (0, 1.22, -0.45), "spine": (0, 1.26, -0.02), "chest": (0, 1.26, 0.35), "neck": (0, 1.38, 0.60),
         "head": (0, 1.48, 0.72), "ear.L": (0.30, 1.66, 0.72), "ear.R": (-0.30, 1.66, 0.72),
         "tail1": (0, 1.38, -0.80), "tail2": (0, 1.05, -0.88)}
    for sx, sd in ((1, "L"), (-1, "R")):
        J.update({"fleg." + sd: (sx * 0.28, 1.02, 0.40), "fleg2." + sd: (sx * 0.28, 0.56, 0.42), "fpaw." + sd: (sx * 0.28, 0.14, 0.42),
                  "bleg." + sd: (sx * 0.28, 1.02, -0.45), "bleg2." + sd: (sx * 0.28, 0.56, -0.48), "bpaw." + sd: (sx * 0.28, 0.14, -0.46)})
    J = {k: np.array(v, float) for k, v in J.items()}
    quad_bones(ch, J)
    tr = {"trunk1": np.array([0, 1.46, 1.13]), "trunk2": np.array([0, 1.15, 1.24]), "trunk3": np.array([0, 0.86, 1.27])}
    ch.bone("trunk1", "head", tr["trunk1"])
    ch.bone("trunk2", "trunk1", tr["trunk2"])
    ch.bone("trunk3", "trunk2", tr["trunk3"])
    ch.bone("jaw", "head", np.array([0, 1.36, 0.98]))

    hc = np.array([0, 1.56, 0.86])
    head = [Ellipsoid(hc, (0.36, 0.35, 0.33)).at("head"),
            Ellipsoid((0, 1.68, 0.95), (0.30, 0.22, 0.25)).at("head", 0.12),                     # domed forehead
            Ellipsoid((0, 1.40, 0.97), (0.26, 0.19, 0.24)).at("head", 0.12)]                     # cheeks and mouth
    er = 0.062
    eyes = place_eyes(head, 0.235, 1.60, er, (0.7, 1.4), sink=0.5, toe=30)
    sockets = [x for x in head if x.mode == "sub"]
    for e, sx, bn in ((eyes[0], 1, "brow.L"), (eyes[1], -1, "brow.R")):
        c = np.array(e) + [sx * 0.005, er * 1.12, -0.015]
        head.append(Ellipsoid(c, (er * 1.05, er * 0.32, er * 0.7), rot(-10, sx * 28, sx * 10)).at(bn, 0.03))
        ch.bone(bn, "head", c)
    tip = np.array([0, 0.60, 1.36])
    trunk = tube([(tuple(tr["trunk1"] + [0, 0.06, -0.06]), 0.15, "head"), (tuple(tr["trunk1"]), 0.135, "trunk1"),
                  (tuple(tr["trunk2"]), 0.10, "trunk2"), (tuple(tr["trunk3"]), 0.077, "trunk3"), (tuple(tip), 0.064, "trunk3")], 0.06)
    trunk += [Ellipsoid(tip + [0, -0.02, 0.025], (0.072, 0.045, 0.075), rot(-35, 0, 0)).at("trunk3", 0.03)]
    tsp = Spine([tr["trunk1"], tr["trunk2"], tr["trunk3"], tip], [0.135, 0.1, 0.077, 0.064])
    grooves = []                     # soft raised folds around the trunk (wrinkle rings), bound along the chain
    for sa in np.arange(0.10, tsp.s[-1] - 0.05, 0.06):
        c_, t_, r_ = tsp.point(sa)
        bn = "trunk1" if c_[1] > tr["trunk2"][1] else "trunk2" if c_[1] > tr["trunk3"][1] else "trunk3"
        grooves.append(Torus(c_, r_ * 0.93, 0.011, along(c_, c_ + t_)).at(bn, 0.012))
    nostrils = [Sphere(tip + [sx * 0.026, -0.05, 0.06], 0.017).at(None, 0.005, "sub") for sx in (1, -1)]
    body = [Ellipsoid((0, 1.17, -0.04), (0.52, 0.5, 0.72)).at("spine"),
            Ellipsoid((0, 1.22, 0.35), (0.46, 0.48, 0.40)).at("chest", 0.15),
            Ellipsoid((0, 1.22, -0.45), (0.45, 0.46, 0.38)).at("hips", 0.15),
            Capsule((0, 1.30, 0.45), (0, 1.48, 0.74), 0.3).at("neck", 0.12)]
    legs, nails = [], []
    for sd in "LR":
        sx = 1 if sd == "L" else -1
        for k_ in ("f", "b"):
            a0, a1, a2 = J[k_ + "leg." + sd], J[k_ + "leg2." + sd], J[k_ + ("paw." if True else "") + sd]
            legs += [Capsule(a0, a1, 0.19, 0.155).at(k_ + "leg." + sd, 0.1), Capsule(a1, a2, 0.155, 0.15).at(k_ + "leg2." + sd, 0.04),
                     Capsule(a2, np.array([a2[0], 0.08, a2[2] + 0.01]), 0.15, 0.175).at(k_ + "paw." + sd, 0.04)]
            for dx in (-0.08, 0.0, 0.08):
                ang = dx / 0.17
                nails.append(Ellipsoid(np.array([a2[0] + 0.17 * np.sin(ang), 0.05, a2[2] + 0.01 + 0.17 * np.cos(ang)]),
                                       (0.045, 0.04, 0.02), rot(0, np.degrees(ang), 0)).at(k_ + "paw." + sd))
    legs.append(RBox(np.array([0, -0.1, 0]), (3.0, 0.1, 3.0), 0.0).at(None, 0.0, "sub"))
    tail = [Capsule(J["tail1"] + [0, 0.02, 0.06], J["tail1"], 0.05, 0.04).at("tail1", 0.04),
            Capsule(J["tail1"], J["tail2"], 0.04, 0.025).at("tail1", 0.01),
            Capsule(J["tail2"], np.array([0, 0.80, -0.89]), 0.025, 0.02).at("tail2", 0.01)]
    tuft = [Ellipsoid(np.array([0, 0.74, -0.89]), (0.04, 0.09, 0.04)).at("tail2", 0.02)]
    # ears: big flat flaps framing the face, a little cupped forward; pinkish inside
    ears, ear_in = [], []
    for sx, sd in ((1, "L"), (-1, "R")):
        root = J["ear." + sd]
        n = unit([sx * 0.78, -0.08, 0.62])               # the side the inner ear faces (out and a little forward)
        Re = np.stack([n, np.array([0, 1.0, 0]), np.cross(n, [0, 1.0, 0])], axis=1)
        Re = np.stack([np.cross([0, 1.0, 0], n), np.array([0, 1.0, 0]), n], axis=1)
        c = root + np.array([sx * 0.22, -0.26, -0.14])
        Re = Re @ rot(0, 0, sx * -12)                    # lobes droop back and down
        ears += [Ellipsoid(c, (0.34, 0.50, 0.055), Re).at("ear." + sd, 0.04),
                 Ellipsoid(c + n * 0.05 + Re @ np.array([0, -0.03, 0]), (0.27, 0.41, 0.03), Re).at("ear." + sd, 0.02, "sub")]
        ear_in.append(Ellipsoid(c + n * 0.018 + Re @ np.array([0, -0.03, 0]), (0.27, 0.41, 0.012), Re).at("ear." + sd))
    jaw_core = [Ellipsoid((0, 1.29, 1.07), (0.12, 0.06, 0.10)).at("jaw")]
    palate = [Ellipsoid((0, 1.335, 1.07), (0.095, 0.03, 0.08)).at("head")]
    tongue = [Ellipsoid((0, 1.32, 1.06), (0.08, 0.025, 0.07)).at("jaw")]
    tusks = []
    for sx in (1, -1):
        b0 = np.array([sx * 0.15, 1.36, 1.10])
        b1 = b0 + [sx * 0.03, -0.09, 0.10]
        b2 = b1 + [sx * 0.01, -0.02, 0.07]
        tusks += [Capsule(b0, b1, 0.042, 0.036).at("head", 0.01), Capsule(b1, b2, 0.036, 0.026).at("head", 0.01)]
    skin = mat("#8D8984", 0.85, sheen=0.35, sheenColor="#d8d4cc", pattern="wrinkle", patternScale=3.5)
    rect = (-0.42, 1.05, 0.42, 1.95)
    ch.add(G("skin", skin, head + trunk + nostrils + body + legs + tail + grooves, res=0.011, weights_sigma=0.06, budget=34000,
             decal={"rect": rect, "minz": 0.95, "bone": "head", "lift": 0.0015}))
    ch.add(G("ears", skin, ears, res=0.009, weights_sigma=0.05, budget=7000))
    ch.add(G("earIn", mat("#B89D9A", 0.85, sheen=0.3, pattern="wrinkle", patternScale=3.5), ear_in, res=0.008, weights_sigma=0.05, budget=4000))
    ch.add(G("jaw", skin, jaw_core, res=0.006, only_bone="jaw", budget=2000))
    ch.add(G("mouth", mat("#5a2a30", 0.6), palate, res=0.006, only_bone="head", budget=800))
    ch.add(G("tongue", mat("#c46a78", 0.5, clearcoat=0.2), tongue, res=0.006, only_bone="jaw", budget=800))
    ch.add(G("tusks", mat("#F1E9D6", 0.35, clearcoat=0.5), tusks, res=0.005, only_bone="head", budget=2500))
    ch.add(G("nails", mat("#E6DECC", 0.5, clearcoat=0.2), nails, res=0.006, weights_sigma=0.02, budget=3000))
    ch.add(G("tuft", mat("#3a3634", 0.85, sheen=0.5, pattern="hair", patternScale=20), tuft, res=0.006, only_bone="tail2", budget=1500))
    # reading glasses: built as worn (in front of the eyes), then pushed up onto the forehead about the glasses bone
    gl = []
    lens = []
    for e, sx in ((eyes[0], 1), (eyes[1], -1)):
        lc = np.array([sx * 0.19, e[1] - 0.005, surf(head[:3], np.array([sx * 0.19, e[1], hc[2]]), (0, 0, 1), 0.0, 0.6)[2] + 0.07])
        lens.append(lc)
        gl.append(Torus(lc, 0.078, 0.013, rot(90, 0, 0)).at("glasses", 0.004))
        hinge = lc + [sx * 0.085, 0.01, 0]
        back = np.array([sx * 0.33, e[1] + 0.03, hc[2] - 0.02])
        gl.append(Capsule(hinge, back, 0.011).at("glasses", 0.004))
    gl.append(Capsule(lens[0] + [-0.078, 0.02, 0], lens[1] + [0.078, 0.02, 0], 0.011).at("glasses", 0.004))
    pivot = np.array([0, eyes[0][1] + 0.03, hc[2] - 0.02])
    # find the swing that lays the rims on the forehead dome, just clear of the skin
    fh = field(head[:3])
    best = None
    for up in np.arange(20.0, 85.0, 0.5):
        Lp = pivot + rot(-up, 0, 0) @ (lens[0] - pivot)
        if Lp[1] < eyes[0][1] + 0.12:
            continue
        dsk = fh.sdf(np.array([Lp + [0, -0.02, 0]]))[0]
        if best is None or abs(dsk - 0.035) < best[0]:
            best = (abs(dsk - 0.035), up)
    up = P_UP = float(best[1])
    gl = xform(gl, pivot, 1.0, rot(-up, 0, 0))
    ch.bone("glasses", "head", pivot)
    ch.add(G("glasses", mat("#6B3A1E", 0.35, clearcoat=0.7, sheen=0.3, sheenColor="#c08050"), gl, res=0.004, only_bone="glasses", budget=4000))
    face = face_meta(eyes, er, "#6a4424", "#8D8984", rect, lidMat=skin, slit=False, irisSize=58, pupilSize=30, sclera="#f4efe4",
                     noMouth=True, lidScale=0.84)
    ch.extra = {"height": 1.9, "quad": True, "face": face, "headTop": 1.9, "eyeLine": float(eyes[0][1]), "chin": 1.25,
                "jawOpen": 20, "sway": 0.9, "browLift": 0.25 * er, "browTilt": 14, "glassesDown": P_UP}
    return ch


# ---------------------------------------------------------------- human-rig mammals
def mei():
    """Mei: a sleepy giant panda, always snacking on bamboo. Human rig (stands about 1.2 m; use sitFloor to sit).
    White fur with black ears, eye patches, arms joined by a shoulder band, and legs; painted mouth and brows;
    a bamboo stalk with leaves in the separate `bamboo` group bound to hand.R."""
    ch = Character("mei")
    J = {"hips": (0, 0.46, -0.02), "spine": (0, 0.58, 0.0), "chest": (0, 0.72, 0.0), "neck": (0, 0.84, 0.0), "head": (0, 0.90, 0.01)}
    for sx, sd in ((1, "L"), (-1, "R")):
        # the elbow bends forward (bend plane normal ~X, the IK hinge), so IK keeps the hand and bamboo untwisted
        J.update({"upperarm." + sd: (sx * 0.215, 0.79, 0.0), "forearm." + sd: (sx * 0.30, 0.615, 0.0), "hand." + sd: (sx * 0.33, 0.47, 0.085),
                  "thigh." + sd: (sx * 0.13, 0.42, -0.01), "shin." + sd: (sx * 0.145, 0.24, 0.03), "foot." + sd: (sx * 0.145, 0.075, 0.0)})
    J = {k: np.array(v, float) for k, v in J.items()}
    human_rig(ch, J)
    hc = np.array([0, 1.0, 0.04])
    head = [Sphere(hc, 0.2).at("head"),
            Ellipsoid((0.085, 0.95, 0.10), (0.11, 0.1, 0.1)).at("head", 0.06),
            Ellipsoid((-0.085, 0.95, 0.10), (0.11, 0.1, 0.1)).at("head", 0.06),
            Ellipsoid((0, 0.945, 0.185), (0.085, 0.062, 0.07)).at("head", 0.05)]
    er = 0.043
    eyes = place_eyes(head, 0.078, 1.02, er, (0.05, 0.4), sink=0.45, toe=8)
    sockets = [x for x in head if x.mode == "sub"]
    ears = [Ellipsoid((sx * 0.145, 1.155, -0.01), (0.07, 0.068, 0.042), rot(0, 0, sx * -25)).at("head", 0.03) for sx in (1, -1)]
    nose = [Ellipsoid((0, 0.978, 0.248), (0.037, 0.022, 0.022), rot(-15, 0, 0)).at("head")]
    body = [Ellipsoid((0, 0.55, 0.02), (0.27, 0.27, 0.24)).at("spine"),
            Ellipsoid((0, 0.74, 0.0), (0.22, 0.17, 0.19)).at("chest", 0.08),
            Ellipsoid((0, 0.44, -0.04), (0.25, 0.16, 0.22)).at("hips", 0.08),
            Capsule((0, 0.80, 0.0), (0, 0.92, 0.02), 0.13).at("neck", 0.06),
            Ellipsoid((0, 0.42, -0.25), (0.06, 0.05, 0.04)).at("hips", 0.03)]                                    # tail
    arms, legs = [], []
    for sd in "LR":
        a0, a1, a2 = J["upperarm." + sd], J["forearm." + sd], J["hand." + sd]
        arms += [Capsule(a0, a1, 0.095, 0.078).at("upperarm." + sd, 0.04), Capsule(a1, a2, 0.078, 0.072).at("forearm." + sd, 0.02),
                 Ellipsoid(a2 + [0, -0.035, 0.012], (0.075, 0.08, 0.072)).at("hand." + sd, 0.03)]
        t0, t1, t2 = J["thigh." + sd], J["shin." + sd], J["foot." + sd]
        legs += [Capsule(t0, t1, 0.115, 0.09).at("thigh." + sd, 0.05), Capsule(t1, t2, 0.09, 0.08).at("shin." + sd, 0.02),
                 Ellipsoid(t2 + [0, -0.03, 0.055], (0.088, 0.05, 0.125)).at("foot." + sd, 0.03)]
    legs.append(RBox(np.array([0, -0.1, 0]), (2.0, 0.1, 2.0), 0.0).at(None, 0.0, "sub"))
    white = mat("#F3F0E8", 0.85, sheen=0.8, sheenColor="#ffffff", pattern="fur", patternScale=11)
    black = mat("#221F21", 0.85, sheen=0.6, sheenColor="#8a8090", pattern="fur", patternScale=11)
    rect = (-0.22, 0.82, 0.22, 1.21)
    ch.add(G("fur", white, head + body + arms + legs, res=0.0055, weights_sigma=0.035, budget=30000,
             decal={"rect": rect, "minz": 0.06, "bone": "head", "lift": 0.0006}))
    a = 0.004
    for i, (e, sx) in enumerate(((eyes[0], 1), (eyes[1], -1))):
        region = [Ellipsoid(np.array(e) + [sx * 0.012, -0.022, 0.0], (0.062, 0.085, 0.09), rot(0, 0, sx * 32)).at(None, 0.01, "int")]
        ch.add(G("patch%d" % i, black, _patch(head[:4], sockets, region, a), res=0.003, only_bone="head", budget=3500))
    band = [inflate(x, a) for x in body[1:2] + body[3:4]] + [RBox(np.array([0, 0.80, 0.0]), (0.5, 0.055, 0.5), 0.0, rot(-14, 0, 0)).at(None, 0.02, "int")]
    ch.add(G("limbs", black, band + [inflate(x, a) for x in arms], res=0.005, weights_sigma=0.03, budget=10000))
    ch.add(G("legsBlack", black, [inflate(x, a) for x in legs if x.mode == "add"] +
             [RBox(np.array([0, 0.17, 0]), (0.6, 0.20, 0.6), 0.0).at(None, 0.03, "int")], res=0.005, weights_sigma=0.03, budget=8000))
    # (the leg patch stops below the hip blend, where the white body is weighted to the thigh too: no tear when stepping)
    ch.add(G("ears", black, ears, res=0.004, only_bone="head", budget=3000))
    ch.add(G("nose", mat("#151314", 0.3, clearcoat=0.8), nose, res=0.002, only_bone="head", budget=1200))
    # bamboo: a stalk through the right paw, with node rings and a tuft of leaves
    pw = J["hand.R"] + [0, -0.035, 0.012]
    fdir = unit(J["hand.R"] - J["forearm.R"])
    d = unit(np.cross(fdir, [1.0, 0, 0]))        # across the fist: square to the forearm and the palm
    st0, st1 = pw - d * 0.2, pw + d * 0.42
    stalk = [Capsule(st0, st1, 0.021, 0.019).at("hand.R")]
    R_ = along(st0, st1)
    nodes = [Torus(lerp(st0, st1, t), 0.022, 0.0055, R_).at("hand.R", 0.003) for t in (0.12, 0.45, 0.78)]
    leaves = [Leaf(st1 + d * 0.01 + R_ @ np.array([np.cos(a_) * 0.04, 0.0, np.sin(a_) * 0.04]),
                   unit(d * 0.6 + R_ @ np.array([np.cos(a_), 0.0, np.sin(a_)])), R_ @ np.array([-np.sin(a_), 0, np.cos(a_)]), 0.07, 0.018, 0.0025).at("hand.R")
              for a_ in (0.3, 2.4, 4.4)]
    # The rest-pose arm IK (meta.armDown) turns hand.R by this quaternion (measured in the browser): pre-rotate the
    # bamboo about the paw by its inverse so that, posed, the stalk points forward and up out of the fist.
    qx, qy, qz, qw = 0.02693, 0.40461, -0.14720, 0.90216
    Qm = np.array([[1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qz * qw), 2 * (qx * qz + qy * qw)],
                   [2 * (qx * qy + qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qx * qw)],
                   [2 * (qx * qz - qy * qw), 2 * (qy * qz + qx * qw), 1 - 2 * (qx * qx + qy * qy)]])
    stalk, nodes, leaves = (xform(x, pw, 1.0, Qm.T) for x in (stalk, nodes, leaves))
    ch.add(G("bamboo", mat("#86B84E", 0.45, clearcoat=0.4), stalk, res=0.003, only_bone="hand.R", budget=2500))
    ch.add(G("bambooNodes", mat("#5d8a33", 0.5), nodes, res=0.0025, only_bone="hand.R", budget=2500))
    ch.add(G("bambooLeaves", mat("#5FA83A", 0.55, sheen=0.4), leaves, res=0.0018, only_bone="hand.R", budget=2500))
    face = face_meta(eyes, er, "#5a3820", "#F3F0E8", rect, mouth_y=0.898, mouth_w=0.05, brow="#2a2628", blush=0.18,
                     lidMat=black, irisSize=56, pupilSize=30, sclera="#f6f3ec", lidScale=0.86)
    Pj = J
    ch.extra = {"height": 1.2, "armAngle": 9, "face": face, "headTop": 1.2, "eyeLine": float(eyes[0][1]), "chin": 0.85,
                "armDown": fold_spec(Pj, "L")}
    return ch


def joey():
    """Joey: a red kangaroo who overshoots every landing. Human rig + tail1..3 (about 1.5 m to the ear tips).
    Rust-red with a cream belly, muzzle and inner ears; huge haunches, long feet resting flat, small forearms held
    in front, a heavy tail lying behind; painted mouth and brows."""
    ch = Character("joey")
    J = {"hips": (0, 0.64, -0.10), "spine": (0, 0.80, -0.04), "chest": (0, 0.98, 0.02), "neck": (0, 1.12, 0.06), "head": (0, 1.22, 0.08)}
    for sx, sd in ((1, "L"), (-1, "R")):
        J.update({"upperarm." + sd: (sx * 0.10, 1.03, 0.06), "forearm." + sd: (sx * 0.12, 0.90, 0.10), "hand." + sd: (sx * 0.12, 0.84, 0.22),
                  "thigh." + sd: (sx * 0.12, 0.62, -0.10), "shin." + sd: (sx * 0.14, 0.40, 0.10), "foot." + sd: (sx * 0.13, 0.07, -0.14)})
    J = {k: np.array(v, float) for k, v in J.items()}
    tails = {"tail1": np.array([0, 0.45, -0.30]), "tail2": np.array([0, 0.24, -0.55]), "tail3": np.array([0, 0.10, -0.84])}
    human_rig(ch, J, [("tail1", "hips", tails["tail1"]), ("tail2", "tail1", tails["tail2"]), ("tail3", "tail2", tails["tail3"])])
    hc = np.array([0, 1.30, 0.10])
    head = [Ellipsoid(hc, (0.095, 0.095, 0.105)).at("head"),
            Ellipsoid((0, 1.255, 0.21), (0.06, 0.056, 0.09)).at("head", 0.06),
            Ellipsoid((0, 1.29, 0.17), (0.07, 0.06, 0.06)).at("head", 0.04)]
    er = 0.034
    eyes = place_eyes(head, 0.058, 1.332, er, (0.05, 0.3), sink=0.45, toe=18)
    sockets = [x for x in head if x.mode == "sub"]
    nose = [Ellipsoid((0, 1.276, 0.296), (0.03, 0.02, 0.016), rot(-20, 0, 0)).at("head")]
    body = [Ellipsoid((0, 0.62, -0.10), (0.20, 0.22, 0.21)).at("hips"),
            Ellipsoid((0, 0.80, -0.02), (0.16, 0.22, 0.16)).at("spine", 0.08),
            Ellipsoid((0, 0.99, 0.03), (0.12, 0.13, 0.11)).at("chest", 0.07),
            Capsule((0, 1.04, 0.04), (0, 1.22, 0.09), 0.085, 0.075).at("neck", 0.05)]
    limbs = []
    for sd in "LR":
        sx = 1 if sd == "L" else -1
        t0, t1, t2 = J["thigh." + sd], J["shin." + sd], J["foot." + sd]
        toe = np.array([sx * 0.13, 0.035, 0.22])
        limbs += [seg_ellipsoid(t0, t1, 0.10, 0.14, t=0.45, grow=0.95).at("thigh." + sd, 0.06),
                  Capsule(t1, t2, 0.06, 0.04).at("shin." + sd, 0.02),
                  Capsule(t2 + [0, -0.02, 0], toe, 0.048, 0.038).at("foot." + sd, 0.02),
                  Ellipsoid(lerp(t2, toe, 0.65) + [0, -0.012, 0], (0.05, 0.032, 0.13)).at("foot." + sd, 0.03)]
        a0, a1, a2 = J["upperarm." + sd], J["forearm." + sd], J["hand." + sd]
        limbs += [Capsule(a0, a1, 0.042, 0.033).at("upperarm." + sd, 0.03), Capsule(a1, a2, 0.033, 0.028).at("forearm." + sd, 0.01)]
    tail = tube([((0, 0.56, -0.20), 0.10, "hips"), (tuple(tails["tail1"]), 0.085, "tail1"), (tuple(tails["tail2"]), 0.06, "tail2"),
                 (tuple(tails["tail3"]), 0.04, "tail3"), ((0, 0.055, -1.10), 0.022, "tail3")], 0.03)
    paws = [Ellipsoid(J["hand." + sd] + [0, -0.01, 0.028], (0.034, 0.03, 0.042)).at("hand." + sd, 0.01) for sd in "LR"]
    ears, ear_in = [], []
    for sx in (1, -1):
        e0 = np.array([sx * 0.052, 1.37, 0.05])
        d = unit([sx * 0.38, 1.0, -0.18])
        c = e0 + d * 0.085
        Re = along(e0, e0 + d)
        ears += [Ellipsoid(c, (0.05, 0.095, 0.022), Re).at("head", 0.02),
                 Ellipsoid(c + Re @ np.array([0, -0.005, 0.017]), (0.034, 0.075, 0.012), Re).at("head", 0.004, "sub")]
        ear_in.append(Ellipsoid(c + Re @ np.array([0, -0.005, 0.006]), (0.034, 0.075, 0.008), Re).at("head"))
    # a bigger cartoon head: the whole head rig scaled 1.3x about the head joint; brows are bones, not paint
    HS, pv = 1.5, J["head"]
    S = lambda p_: pv + (np.asarray(p_, float) - pv) * HS
    head, nose, ears, ear_in = (xform(x, pv, HS) for x in (head, nose, ears, ear_in))
    sockets = [x for x in head if x.mode == "sub"]
    eyes = [list(S(e)) for e in eyes]
    er = er * HS
    for e, sx, bn in ((eyes[0], 1, "brow.L"), (eyes[1], -1, "brow.R")):
        c = np.array(e) + [sx * 0.003, er * 1.1, -0.012]
        head.append(Ellipsoid(c, (er * 0.95, er * 0.28, er * 0.6), rot(-10, sx * 16, sx * 10)).at(bn, 0.012))
        ch.bone(bn, "head", c)
    floor_cut = RBox(np.array([0, -0.1, 0]), (2.0, 0.1, 2.0), 0.0).at(None, 0.0, "sub")
    fur = mat("#B95C33", 0.8, sheen=0.7, sheenColor="#ffc9a0", pattern="fur", patternScale=12)
    cream = mat("#EED9BD", 0.85, sheen=0.6, pattern="fur", patternScale=12)
    rect = (-0.14 * HS, float(S((0, 1.14, 0))[1]), 0.14 * HS, float(S((0, 1.46, 0))[1]))
    ch.add(G("fur", fur, head + body + limbs + tail + [floor_cut], res=0.0045, weights_sigma=0.03, budget=30000,
             decal={"rect": rect, "minz": float(S((0, 0, 0.13))[2]), "bone": "head", "lift": 0.0005}))
    a = 0.0035
    bel = [inflate(x, a) for x in body[:3]] + [Ellipsoid((0, 0.74, 0.12), (0.105, 0.29, 0.16)).at(None, 0.03, "int")]   # clear of the armpits
    ch.add(G("belly", cream, bel, res=0.004, weights_sigma=0.03, budget=7000))
    snout = [inflate(x, a) for x in head[:3]] + [Ellipsoid(S((0, 1.225, 0.22)), np.array((0.075, 0.06, 0.12)) * HS).at(None, 0.02, "int")] + \
            [inflate(s_, a * 1.5) for s_ in sockets]
    ch.add(G("snout", cream, snout, res=0.0025, only_bone="head", budget=4000))
    ch.add(G("ears", fur, ears, res=0.003, only_bone="head", budget=4000))
    ch.add(G("earIn", mat("#E9C9B4", 0.85, sheen=0.4), ear_in, res=0.0025, only_bone="head", budget=2500))
    ch.add(G("paws", mat("#5e2f1c", 0.75, sheen=0.4), paws, res=0.0025, weights_sigma=0.01, budget=2500))
    toes = []
    for sd in "LR":
        sx = 1 if sd == "L" else -1
        tip = np.array([sx * 0.13, 0.035, 0.22])
        toes += [inflate(x, 0.004) for x in limbs if x.bone == "foot." + sd] + []
    tips = [inflate(x, 0.003) for x in limbs if x.bone and x.bone.startswith("foot.")] + \
           [RBox(np.array([0, 0.05, 0.27]), (0.4, 0.1, 0.11), 0.0).at(None, 0.02, "int")]
    ch.add(G("toes", mat("#5e2f1c", 0.75, sheen=0.4), tips, res=0.0035, weights_sigma=0.02, budget=2500))
    ch.add(G("nose", mat("#1b1716", 0.3, clearcoat=0.8), nose, res=0.0018, only_bone="head", budget=1200))
    face = face_meta(eyes, er, "#4a2a16", "#B95C33", rect, mouth_y=float(S((0, 1.212, 0))[1]), mouth_w=0.05, brow=None, blush=0.0,
                     lidMat=fur, irisSize=58, pupilSize=32, sclera="#f6f2ea", lidScale=1.0)
    ch.extra = {"height": 1.5, "armAngle": 9, "face": face, "headTop": float(S((0, 1.395, 0))[1]), "eyeLine": float(eyes[0][1]),
                "chin": float(S((0, 1.19, 0))[1]), "sway": 0.35, "browLift": 0.25 * er, "browTilt": 14, "armDown": fold_spec(J, "L")}
    return ch


if __name__ == "__main__":
    import sys
    import time
    for n in sys.argv[1:]:
        t = time.time()
        build(n)
        print(f"  {n} done in {time.time() - t:.0f}s")
