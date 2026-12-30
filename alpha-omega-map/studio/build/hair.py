"""Sculpted hair: a natural hairline, a shell that is thin at the edges and full on top, clumped locks
that follow the head, and grooves between them. Every piece carries a strand direction for the shader.

Angles: az is degrees around the head (0 = the front of the face, +90 = the character's left, +x),
el is degrees up from the level of the head's center (90 = the crown). Offsets are meters out from
the skull."""
import numpy as np

from sdf import Capsule, Ellipsoid, Field, Group, Sphere, smax


def _smooth_table(keys, sigma=7.0):
    """keys: [(az_deg, value)] for 0..180 (mirrored), or for -180..180 when any az is negative (asymmetric).
    Returns a function az(rad) -> value, smoothed."""
    keys = sorted(keys)
    grid = np.arange(-360, 361, 1.0)
    if keys[0][0] < 0:
        a = ((grid + 180) % 360) - 180
        raw = np.interp(a, [k[0] for k in keys], [k[1] for k in keys], period=360)
    else:
        a = np.abs(((grid + 180) % 360) - 180)
        raw = np.interp(a, [k[0] for k in keys], [k[1] for k in keys])
    w = np.exp(-0.5 * (np.arange(-30, 31) / sigma) ** 2)
    sm = np.convolve(raw, w / w.sum(), mode="same")
    return lambda az: np.interp(np.degrees(az), grid, sm)


def _sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


class Head:
    def __init__(self, B, P, skin_shapes):
        hh, hw, hd = P["hh"], P["hw"], P["hd"]
        self.P, self.B = P, B
        self.hh, self.hw, self.hd = hh, hw, hd
        self.chin = B.chin
        self.C = np.array([0.0, B.chin + hh * 0.55, P.get("head_z", 0.0)])
        self.E = np.array([hw * 0.5, hh * 0.47, hd * 0.5])
        self.skin = Group("t", {}, skin_shapes)

    def y(self, frac):
        return self.chin + self.hh * frac

    def dir(self, az, el):
        a, e = np.radians(az), np.radians(el)
        return np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])

    def on(self, d, off=0.0):
        """Point on the skull along unit direction d (from the center), pushed out `off` along the normal."""
        d = np.asarray(d, float)
        s = 1.0 / np.sqrt(np.sum((d / self.E) ** 2))
        p = s * d
        n = p / self.E ** 2
        n /= np.linalg.norm(n)
        return self.C + p + n * off

    def surf(self, az, el, off=0.0):
        return self.on(self.dir(az, el), off)

    # ------------------------------------------------------------ the base: shell + hairline
    def shell(self, hairline, vol, pole, edge=0.0035, ramp=0.035, k=0.004, bone="head", sigma=7.0):
        """hairline: [(az, frac of head height from the chin)] for 0..180, mirrored (a smooth curve).
        vol: thickness on top/front/side/back (meters). pole: (az, el) the strands run away from (crown or part).
        part: optional (az0, az1, el0, el1, depth) a parting groove is not cut here; use groove()."""
        Hy = _smooth_table(hairline, sigma)
        C, E = self.C, self.E
        hh = self.hh
        skin = self.skin

        def thick(p):
            u = (p - C) / E
            u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9)
            wt = np.maximum(u[:, 1], 0) ** 2
            wf = np.maximum(u[:, 2], 0) ** 2 * (1 - wt)
            wb = np.maximum(-u[:, 2], 0) ** 2 * (1 - wt)
            ws = u[:, 0] ** 2 + 1e-6
            full = (wt * vol["top"] + wf * vol["front"] + wb * vol["back"] + ws * vol["side"]) / (wt + wf + wb + ws)
            az = np.arctan2(p[:, 0] - C[0], p[:, 2] - C[2])
            above = p[:, 1] - (self.chin + hh * Hy(az))
            return edge + (full - edge) * _sstep(0.0, ramp, above), above

        def fn(p):
            t, above = thick(p)
            d = skin.sdf(p) - t
            cut = -above            # positive below the hairline
            return smax(d, cut, k)

        m = max(vol.values()) + 0.03
        f = Field(fn, C - E - m, C + E + m).at(bone, 0.0)
        f.fl("pole", self.surf(*pole, 0.0))
        self.Hy = Hy
        return f

    def ears(self, grow=1.0):
        """Keep the ears clear of hair."""
        P, hh, hw, hd = self.P, self.hh, self.hw, self.hd
        cz = P.get("head_z", 0.0)
        return [Ellipsoid((sx * hw * 0.50, self.chin + hh * 0.42, cz - hd * 0.03),
                          (hh * 0.07 * grow, hh * 0.11 * grow, hh * 0.09 * grow)).at(None, 0.012, "sub") for sx in (1, -1)]

    # ------------------------------------------------------------ locks and grooves
    def path(self, pts, n=10, raw=False):
        """pts: [(az, el, off)]. A smooth curve through them (directions interpolated, then put on the skull).
        raw: return the unit directions and offsets instead of the points."""
        D = np.array([self.dir(a, e) for a, e, _ in pts])
        O = np.array([o for _, _, o in pts], float)
        # Catmull-Rom through the control directions and offsets
        Dp = np.vstack([2 * D[0] - D[1], D, 2 * D[-1] - D[-2]])
        Op = np.concatenate([[2 * O[0] - O[1]], O, [2 * O[-1] - O[-2]]])
        segs = len(pts) - 1
        out = []
        for i in range(segs):
            p0, p1, p2, p3 = Dp[i:i + 4]
            o0, o1, o2, o3 = Op[i:i + 4]
            m = max(2, int(np.ceil(n / segs)))
            for j in range(m + (1 if i == segs - 1 else 0)):
                t = j / m
                t2, t3 = t * t, t * t * t
                cr = lambda a, b, c, d: 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
                d = cr(p0, p1, p2, p3)
                out.append((d / np.linalg.norm(d), cr(o0, o1, o2, o3)))
        if raw:
            return np.array([d for d, _ in out]), np.array([o for _, o in out])
        return np.array([self.on(d, o) for d, o in out])

    def lock(self, pts, r0, r1=0.0015, k=0.006, bone="head", n=10, belly=0.35, tip=None, on=None):
        """A clump of hair along pts, thick near the root (largest at `belly` of the way) and tapering to r1.
        tip: optional extra 3D offset for the last point (a flick off the head).
        on: shapes (or a Group) to sit on; then each point's third value is how far the lock's top rises above
        their outer surface there (small for a soft ridge, larger for a tuft that stands up)."""
        Dd, Oo = self.path(pts, n, raw=True)
        m = len(Dd)
        t = np.linspace(0, 1, m)
        r = np.where(t < belly, r0 * (0.75 + 0.25 * np.sin(np.pi / 2 * t / belly)),
                     r1 + (r0 - r1) * (1 - np.clip((t - belly) / (1 - belly), 0, 1) ** 1.3))
        if on is not None:
            g = on if hasattr(on, "sdf") else Group("t", {}, list(on))
            Oo = self.outer(g, Dd) + Oo - r
        Q = np.array([self.on(d, o) for d, o in zip(Dd, Oo)])
        if tip is not None:
            Q[-1] = Q[-1] + np.asarray(tip)
        out = []
        for i in range(m - 1):
            if np.linalg.norm(Q[i + 1] - Q[i]) < 1e-5:
                continue
            out.append(Capsule(Q[i], Q[i + 1], r[i], r[i + 1]).at(bone, k).fl("axis"))
        return out

    def lock3(self, P3, r0, r1=0.0015, k=0.006, bone="head", n=12, belly=0.3):
        """A free-hanging clump through 3D points (pigtails, loose strands)."""
        P3 = np.asarray(P3, float)
        Pp = np.vstack([2 * P3[0] - P3[1], P3, 2 * P3[-1] - P3[-2]])
        segs = len(P3) - 1
        m = max(2, int(np.ceil(n / segs)))
        Q = []
        for i in range(segs):
            p0, p1, p2, p3 = Pp[i:i + 4]
            for j in range(m + (1 if i == segs - 1 else 0)):
                t = j / m
                Q.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
        Q = np.array(Q)
        t = np.linspace(0, 1, len(Q))
        r = np.where(t < belly, r0 * (0.8 + 0.2 * np.sin(np.pi / 2 * t / belly)),
                     r1 + (r0 - r1) * (1 - np.clip((t - belly) / (1 - belly), 0, 1) ** 1.4))
        return [Capsule(Q[i], Q[i + 1], r[i], r[i + 1]).at(bone, k).fl("axis") for i in range(len(Q) - 1)
                if np.linalg.norm(Q[i + 1] - Q[i]) > 1e-5]

    def outer(self, group, d, lo=0.0, hi=0.09):
        """Offset along the skull normal at direction d (one, or an array of them) where `group` ends."""
        f = group.sdf if hasattr(group, "sdf") else group
        D = np.atleast_2d(np.asarray(d, float))
        a, b = np.full(len(D), lo), np.full(len(D), hi)
        for _ in range(22):
            m = (a + b) / 2
            inside = f(np.array([self.on(x, y) for x, y in zip(D, m)])) < 0
            a, b = np.where(inside, m, a), np.where(inside, b, m)
        r = (a + b) / 2
        return r if np.ndim(d) == 2 else r[0]

    def groove_on(self, shapes, pts, r=0.0028, depth=0.0018, k=0.003, n=12):
        """A groove that follows the outer surface of `shapes`, cut `depth` deep (pts are (az, el))."""
        g = Group("t", {}, [s for s in shapes])
        D = np.array([self.dir(a, e) for a, e in pts])
        Dp = np.vstack([2 * D[0] - D[1], D, 2 * D[-1] - D[-2]])
        segs = len(pts) - 1
        m = max(2, int(np.ceil(n / segs)))
        Q, W = [], []
        tot = segs * m
        for i in range(segs):
            p0, p1, p2, p3 = Dp[i:i + 4]
            for j in range(m + (1 if i == segs - 1 else 0)):
                t = j / m
                d = 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
                d = d / np.linalg.norm(d)
                Q.append((d, depth * np.sin(np.pi * (i * m + j) / tot) ** 0.5))
        Dd = np.array([q[0] for q in Q])
        Oo = self.outer(g, Dd)
        Q = [self.on(d, o + r - dep) for (d, dep), o in zip(Q, Oo)]
        out = []
        for i in range(len(Q) - 1):
            out.append(Capsule(Q[i], Q[i + 1], r).at(None, k, "sub"))
        return out

    def groove(self, pts, r=0.0028, k=0.003, n=10, taper=True):
        """A channel between locks (subtracted), running along pts; it fades in and out at the ends."""
        Q = self.path(pts, n)
        m = len(Q)
        out = []
        for i in range(m - 1):
            t0, t1 = i / (m - 1), (i + 1) / (m - 1)
            f = (lambda t: np.sin(np.pi * t) ** 0.6) if taper else (lambda t: 1.0)
            out.append(Capsule(Q[i], Q[i + 1], max(r * f(t0), 0.0006), max(r * f(t1), 0.0006)).at(None, k, "sub"))
        return out

    def fan(self, roots, tips, r0, r1=0.0015, k=0.006, bone="head", mids=None, n=10, belly=0.35, jitter=0.0, seed=1):
        """Several locks side by side: roots[i] -> (mids[i]) -> tips[i]."""
        rng = np.random.default_rng(seed)
        out = []
        for i, (a, b) in enumerate(zip(roots, tips)):
            pts = [a] + ([mids[i]] if mids is not None else []) + [b]
            rr = r0 * (1 + jitter * (rng.random() - 0.5))
            out += self.lock(pts, rr, r1, k, bone, n, belly)
        return out


def hair_mat(color, rough=0.66, sheen=0.12, sheen_color="#8a5a3a", spec=0.9, coily=False, lift=None, fade=(0.0, 0.0035),
             fade_to="#8a5a3e"):
    """The hair material: strands and a two-band highlight run along the flow (see character.js). Where the base
    shell is thinner than fade[1] meters the color blends toward fade_to (the skin, a little darker): a fade."""
    m = {"color": color, "roughness": rough, "sheen": sheen, "sheenColor": sheen_color,
         "hair": {"spec": spec, "coily": bool(coily), "fade": list(fade), "fadeTo": fade_to}}
    if lift:
        m["hair"]["lift"] = lift
    return m
