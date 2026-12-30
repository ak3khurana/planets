"""The family's hairstyles, sculpted with hair.py. Each function returns the hair group(s) and anything
worn in the hair (ribbons, bands, pencils), placed on the new hair surface."""
import numpy as np

from hair import Head, hair_mat  # noqa: F401 (hair_mat is used by humans.py too)
from sdf import Capsule, Ellipsoid, Group, RBox, Sphere, Torus, rot

BROWN = "#33201a"       # the family's dark brown; the shader adds strands, clumps and highlights
BROWN_KID = "#3a2419"
FADE = "#8f5f40"        # skin seen through thinning hair, a shade darker than the skin
FADE_KID = "#9a6646"


def _unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def _frame(axis):
    """Two unit vectors perpendicular to axis."""
    a = _unit(axis)
    ref = np.array([0, 1.0, 0]) if abs(a[1]) < 0.9 else np.array([1.0, 0, 0])
    u = _unit(np.cross(a, ref))
    return u, np.cross(a, u)


def _align(axis):
    """Rotation matrix whose local Y points along axis (for tori and discs)."""
    y = _unit(axis)
    x, z = _frame(y)
    return np.stack([x, y, z], axis=1)


# ---------------------------------------------------------------- Grace: bangs and two bouncy pigtails
def grace_tie(B, P, s):
    """Where a pigtail is tied (also the pivot of its bone): above and behind the ear."""
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    a, e = np.radians(s * 104), np.radians(24)
    d = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])
    E = np.array([hw * 0.5, hh * 0.47, hd * 0.5])
    k = 1.0 / np.sqrt(np.sum((d / E) ** 2))
    n = _unit(k * d / E ** 2)
    return np.array([0, B.chin + hh * 0.55, P.get("head_z", 0.0)]) + k * d + n * 0.014


def grace_hair(B, P, skin):
    H = Head(B, P, skin)
    ties = {s: grace_tie(B, P, s) for s in (1, -1)}

    def toward_ties(p):
        # strands run from the hairline to the tie on their own side (blended across the part)
        w = np.clip(0.5 + p[:, 0:1] / 0.012, 0, 1)
        a, b = ties[1] - p, ties[-1] - p
        a /= np.linalg.norm(a, axis=1, keepdims=True)
        b /= np.linalg.norm(b, axis=1, keepdims=True)
        return a * w + b * (1 - w)

    base = H.shell([(0, 0.80), (30, 0.77), (55, 0.66), (70, 0.56), (80, 0.52), (92, 0.55), (108, 0.48),
                    (128, 0.34), (150, 0.22), (180, 0.17)],
                   vol=dict(top=0.013, front=0.010, side=0.008, back=0.012), pole=(0, 60), edge=0.003, ramp=0.03)
    base.fl("fn", toward_ties)
    sh = [base]
    # bangs: one soft sheet, its lower edge in rounded scallops, swept a little to her left
    for i, az in enumerate(np.linspace(-40, 40, 6)):
        tip_el = 18 + 2.5 * np.cos(i * 2.1)
        sweep = 5 + 0.10 * az
        sh += H.lock([(az * 0.5, 72, 0.010), (az * 0.8 + sweep * 0.4, 48, 0.017), (az + sweep, 30, 0.013), (az + sweep * 1.2, tip_el, 0.007)],
                     r0=0.0175, r1=0.0045, k=0.010, belly=0.45)
    # the side pieces in front of the ears, tucked back toward the ties
    for s in (1, -1):
        sh += H.lock([(s * 50, 50, 0.011), (s * 68, 40, 0.013), (s * 92, 29, 0.010)], r0=0.013, r1=0.005, k=0.008)
    # pigtails: a full main lock and two smaller ones beside it, out, over and down, the tips flicking outward
    tails = []
    for s, side in ((1, "L"), (-1, "R")):
        t0 = ties[s]
        out = _unit([s * 1.0, 0.35, -0.45])
        base_path = np.array([t0, t0 + out * 0.032 + [0, 0.008, 0], t0 + [s * 0.062, -0.012, -0.030],
                              t0 + [s * 0.076, -0.062, -0.030], t0 + [s * 0.086, -0.106, -0.016], t0 + [s * 0.110, -0.130, 0.002]])
        u, v = _frame(out)
        for j, (a, ln, rr) in enumerate([(0, 1.0, 0.021), (110, 0.90, 0.0145), (250, 0.84, 0.0145)]):
            ang = np.radians(a + 30)
            spread = np.cos(ang) * u + np.sin(ang) * v
            pts = []
            for i, q in enumerate(base_path):
                f = i / (len(base_path) - 1)
                w = (0.006 + 0.010 * f) if j else 0.0
                pts.append(t0 + (q - t0) * (1 - f * (1 - ln)) + spread * w)
            tails += H.lock3(pts, r0=rr, r1=0.0030, k=0.010, bone="pig." + side, belly=0.36)
        tails.append(Sphere(t0 + out * 0.008, 0.017).at("pig." + side, 0.008).fl("vec", out))
    # a few soft ridges on the back of the head, gathered up into each tie
    for s in (1, -1):
        for az, el in ((s * 168, 50), (s * 160, 18), (s * 140, 0)):
            sh += H.lock([(az, el, 0.008), ((az + s * 100) / 2, (el + 26) / 2 + 4, 0.011), (s * 100, 26, 0.010)],
                         r0=0.0075, r1=0.006, k=0.010, n=8)
    hair = sh + H.ears()
    # a soft center part behind the bangs, back over the crown and down the back of the head
    hair += H.groove_on(sh, [(0, 66), (0, 80), (180, 72), (180, 42), (180, 6)], r=0.004, depth=0.0026, k=0.004, n=24)
    hair += tails
    # ribbons: a band round each tie and a bow on top of it
    rib = []
    for s, side in ((1, "L"), (-1, "R")):
        t0 = ties[s]
        out = _unit([s * 1.0, 0.35, -0.45])
        rib.append(Torus(t0 + out * 0.012, 0.0145, 0.0045, _align(out)).at("pig." + side))
        up = _unit(np.cross(out, [0, 0, 1]) * s)
        c = t0 + out * 0.014 + up * 0.016
        fwd = _unit(np.cross(up, out))
        for sg in (1, -1):
            f2 = _unit(fwd * sg + up * 0.28)
            u2 = _unit(np.cross(out, f2))
            rib.append(Ellipsoid(c + f2 * 0.017, (0.018, 0.011, 0.0065), np.stack([f2, u2, out], axis=1)).at("pig." + side, 0.003))
        rib.append(Sphere(c, 0.008).at("pig." + side, 0.003))
        for sg in (1, -1):
            rib.append(Capsule(c, c + fwd * sg * 0.010 - up * 0.022, 0.005, 0.003).at("pig." + side, 0.003))
    return [Group("hair", hair_mat(BROWN_KID, fade=(0.0005, 0.0045), fade_to=FADE_KID), hair, res=0.0032, budget=26000,
                  hair=True, skin=H.skin),
            Group("ribbons", {"color": "#F6C531", "roughness": 0.45, "sheen": 0.6}, rib, res=0.003)]




def cylinder(c, axis, r, h, round_=0.0):
    """A capped cylinder (center c, unit axis, radius r, half-length h), its edges rounded by round_."""
    from sdf import Field
    c, axis = np.asarray(c, float), _unit(axis)
    m = max(r, h) + 0.002

    def fn(p):
        q = p - c
        a = q @ axis
        rad = np.linalg.norm(q - np.outer(a, axis), axis=1)
        dx, dy = rad - (r - round_), np.abs(a) - (h - round_)
        return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - round_
    return Field(fn, c - m, c + m)


def _between(a, b, lift=0.0):
    return [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(a, b)]


# ---------------------------------------------------------------- Blessing: a neat side part with a soft sweep
def blessing_hair(B, P, skin):
    H = Head(B, P, skin)
    part = [(-30, 38), (-36, 52), (-48, 66), (-80, 76), (-130, 72)]
    # the hairline comes lower on his left, where the fringe is swept
    base = H.shell([(-180, 0.20), (-160, 0.23), (-135, 0.32), (-112, 0.45), (-95, 0.53), (-82, 0.52), (-74, 0.47), (-66, 0.58),
                    (-52, 0.70), (-30, 0.80), (-10, 0.77), (10, 0.73), (30, 0.70), (48, 0.67), (60, 0.62), (68, 0.56), (74, 0.47),
                    (82, 0.52), (95, 0.53), (112, 0.45), (135, 0.32), (160, 0.23), (180, 0.20)],
                   vol=dict(top=0.020, front=0.019, side=0.008, back=0.011), pole=(-40, 62), edge=0.003, ramp=0.035)
    sh = [base]
    g0 = Group("t", {}, [base])
    # a soft lift beside the part, then ridges sweeping over to his left
    sh += H.lock([(-24, 42, 0.006), (-30, 56, 0.006), (-44, 70, 0.004)], r0=0.012, r1=0.008, k=0.012, on=g0)
    sweeps = [((-24, 40, 0.004), (0, 37, 0.005), (28, 31, 0.004), (50, 26, 0.001)),
              ((-32, 54, 0.004), (0, 52, 0.005), (38, 42, 0.004), (62, 33, 0.001)),
              ((-44, 66, 0.003), (0, 68, 0.004), (52, 52, 0.003), (80, 38, 0.001)),
              ((-70, 76, 0.003), (20, 80, 0.003), (80, 60, 0.002), (104, 42, 0.000))]
    for pts in sweeps:
        sh += H.lock(list(pts), r0=0.012, r1=0.006, k=0.012, belly=0.35, n=14, on=g0)
    hair = sh + H.ears()
    hair += H.groove_on(sh, part, r=0.0032, depth=0.0026, n=16)
    for i in range(len(sweeps) - 1):
        hair += H.groove_on(sh, _between([p[:2] for p in sweeps[i]], [p[:2] for p in sweeps[i + 1]]), r=0.0024, depth=0.0016, n=12)
    return [Group("hair", hair_mat(BROWN_KID, fade=(0.0015, 0.0075), fade_to=FADE_KID), hair, res=0.0032, budget=24000,
                  hair=True, skin=H.skin)]


# ---------------------------------------------------------------- Eternity: swept-up textured quiff, faded sides, loupe band
def eternity_hair(B, P, skin):
    H = Head(B, P, skin)
    base = H.shell([(0, 0.79), (28, 0.80), (50, 0.72), (64, 0.58), (72, 0.47), (82, 0.53), (95, 0.53),
                    (115, 0.44), (140, 0.30), (165, 0.22), (180, 0.20)],
                   vol=dict(top=0.030, front=0.036, side=0.0045, back=0.010), pole=(0, 30), edge=0.0028, ramp=0.055)
    sh = [base]
    g0 = Group("t", {}, [base])
    rng = np.random.default_rng(7)
    # the quiff: pointed clumps pushed up off the band and back, leaning to his left; their ends make the outline
    spikes = [(-44, 38, -36, 58, -28, 66), (-22, 38, -14, 60, -6, 70), (0, 39, 8, 62, 16, 72), (22, 38, 30, 60, 38, 68),
              (44, 37, 52, 56, 58, 62), (-60, 44, -62, 62, -66, 72), (64, 44, 70, 58, 76, 64),
              (-30, 56, -26, 74, -20, 84), (-4, 58, 2, 78, 10, 88), (22, 56, 30, 74, 40, 82), (46, 54, 56, 70, 70, 78)]
    for a0, e0, a1, e1, a2, e2 in spikes:
        up = 0.013 + rng.uniform(-0.003, 0.004)
        sh += H.lock([(a0, e0, -0.004), (a1, e1, 0.006), (a2, e2, up)], r0=0.0125 + rng.uniform(-0.0015, 0.0015), r1=0.0012,
                     k=0.007, belly=0.3, n=10, on=g0)
    # the back, short and combed down
    for az in (-150, -120, 120, 150, 180):
        sh += H.lock([(az * 0.9, 70, 0.000), (az, 48, 0.002), (az, 24, 0.000)], r0=0.010, r1=0.005, k=0.012, on=g0)
    # one piece fallen forward over the band
    sh += H.lock([(-8, 50, 0.002), (-12, 40, 0.004), (-18, 29, 0.004)], r0=0.010, r1=0.0018, k=0.008, belly=0.3, on=g0)
    hair = sh + H.ears()
    hair_g = Group("hair", hair_mat(BROWN, fade=(0.0012, 0.0065), fade_to=FADE_KID), hair, res=0.0032, budget=26000,
                   hair=True, skin=H.skin)
    # the loupe band: a strap that follows the hair and the forehead, pushed up at the front
    from sdf import Field, smax
    C = H.C
    nrm = _unit([0, 1.0, -0.42])                  # tilted: low on the forehead, higher at the back
    c0 = H.surf(0, 31, 0.0)
    both = Group("t", {}, [Field(lambda p: np.minimum(hair_g.sdf(p), H.skin.sdf(p)), C - 0.2, C + 0.2).at("head")])

    def band_fn(p):
        d = both.sdf(p)
        shell = np.abs(d - 0.0034) - 0.0034
        slab = np.abs((p - c0) @ nrm) - 0.009
        return smax(shell, slab, 0.002)
    band = [Field(band_fn, C - H.E - 0.05, C + H.E + 0.05).at("head")]
    # the loupe: a short brass barrel with a glass lens, flipped up on a hinge at the front of the band, over his right eye
    d0 = H.dir(-24, 31)
    hp = H.on(d0, H.outer(both, d0) + 0.004)
    up = _unit(hp - C)
    fwd = _unit(np.array([np.sin(np.radians(-24)), 0, np.cos(np.radians(-24))]))
    ax = _unit(up * 0.45 + fwd * 0.89)
    l0 = hp + up * 0.010 + fwd * 0.006
    loupe = [Capsule(hp - up * 0.002, l0, 0.0042).at("head"),
             cylinder(l0 + ax * 0.011, ax, 0.0155, 0.011, 0.0015).at("head"),
             Torus(l0 + ax * 0.022, 0.0150, 0.0026, _align(ax)).at("head")]
    lens = [cylinder(l0 + ax * 0.0215, ax, 0.0138, 0.0012, 0.0006).at("head")]
    return [hair_g,
            Group("band", {"color": "#4a5233", "roughness": 0.75, "sheen": 0.3}, band, res=0.003, only_bone="head"),
            Group("gear", {"color": "#B08A3E", "roughness": 0.35, "metalness": 0.75}, loupe, res=0.002, only_bone="head"),
            Group("lens", {"color": "#cfeaff", "roughness": 0.04, "metalness": 0.1, "clearcoat": 1.0}, lens, res=0.0018, only_bone="head")]


# ---------------------------------------------------------------- Dad: short side part, a little lift, beard sideburns
def dad_hair(B, P, skin):
    H = Head(B, P, skin)
    base = H.shell([(0, 0.81), (22, 0.83), (42, 0.79), (56, 0.68), (61, 0.62), (65, 0.40), (81, 0.40), (86, 0.52),
                    (96, 0.54), (115, 0.46), (140, 0.32), (165, 0.24), (180, 0.22)],
                   vol=dict(top=0.019, front=0.021, side=0.006, back=0.010), pole=(10, 30), edge=0.003, ramp=0.035, sigma=4.0)
    sh = [base]
    g0 = Group("t", {}, [base])
    # from the part (his left) the hair lifts a little at the front and is combed back and over to the right
    sh += H.lock([(28, 38, 0.006), (4, 40, 0.008), (-24, 40, 0.007), (-46, 40, 0.004)], r0=0.013, r1=0.008, k=0.014, on=g0)
    combs = [((30, 38, 0.004), (8, 52, 0.005), (-30, 66, 0.004), (-80, 70, 0.003), (-120, 62, 0.002)),
             ((10, 37, 0.004), (-14, 50, 0.005), (-50, 60, 0.004), (-95, 60, 0.003), (-130, 48, 0.001)),
             ((-14, 37, 0.004), (-36, 48, 0.004), (-66, 52, 0.003), (-100, 48, 0.002), (-130, 36, 0.001)),
             ((36, 48, 0.003), (60, 52, 0.003), (95, 50, 0.002), (130, 40, 0.001)),
             ((40, 62, 0.003), (80, 66, 0.003), (130, 58, 0.002), (160, 44, 0.001))]
    for pts in combs:
        sh += H.lock(list(pts), r0=0.012, r1=0.006, k=0.012, belly=0.3, n=14, on=g0)
    hair = sh + H.ears()
    hair += H.groove_on(sh, [(33, 38), (36, 52), (40, 66)], r=0.003, depth=0.0024, n=10)
    for i in range(2):
        hair += H.groove_on(sh, _between([p[:2] for p in combs[i]], [p[:2] for p in combs[i + 1]]), r=0.0024, depth=0.0016, n=12)
    hair_g = Group("hair", hair_mat(BROWN, fade=(0.0012, 0.0065), fade_to=FADE), hair, res=0.0032, budget=24000, hair=True, skin=H.skin)
    # reading glasses pushed up on his head, resting on the hair
    glasses = []
    for s in (1, -1):
        d = H.dir(s * 17, 54)
        c = H.on(d, H.outer(hair_g, d) + 0.003)
        n = _unit(c - H.C)
        glasses.append(Torus(c, P["hh"] * 0.075, 0.0042, _align(n)).at("head"))
        d2, d3 = H.dir(s * 32, 53), H.dir(s * 82, 44)
        glasses.append(Capsule(H.on(d2, H.outer(hair_g, d2) + 0.003), H.on(d3, H.outer(hair_g, d3) + 0.002), 0.0032).at("head"))
    d4, d5 = H.dir(-7, 55), H.dir(7, 55)
    glasses.append(Capsule(H.on(d4, H.outer(hair_g, d4) + 0.004), H.on(d5, H.outer(hair_g, d5) + 0.004), 0.0035).at("head"))
    return [hair_g, Group("glasses", {"color": "#2b2b2b", "roughness": 0.3, "metalness": 0.3}, glasses, res=0.0022, only_bone="head")]


# ---------------------------------------------------------------- Mom: soft side part swept back into a practical bun
def mom_hair(B, P, skin):
    H = Head(B, P, skin)
    bun_dir = H.dir(180, 24)
    bun_c = H.on(bun_dir, 0.030)
    bax = _unit(bun_c - H.C)

    def toward_bun(p):
        return bun_c - p

    front = np.array([0.0, 0.0, 1.0])

    def flow(p):
        # back toward the bun, except the swoop at the front, which runs from her part across to her right
        t = bun_c - p
        t /= np.linalg.norm(t, axis=1, keepdims=True)
        u = (p - H.C) / H.E
        u /= np.linalg.norm(u, axis=1, keepdims=True)
        w = np.clip((u @ front - 0.35) / 0.4, 0, 1)[:, None] * np.clip((0.75 - u[:, 1:2]) / 0.3, 0, 1)
        sw = np.array([-1.0, -0.35, -0.25])
        return t * (1 - w) + sw / np.linalg.norm(sw) * w

    # her part is on her left; on the right the hair sweeps down over the corner of the forehead
    base = H.shell([(-180, 0.20), (-150, 0.28), (-120, 0.42), (-100, 0.54), (-88, 0.55), (-80, 0.50), (-70, 0.56), (-58, 0.64),
                    (-44, 0.68), (-26, 0.71), (-6, 0.75), (10, 0.79), (24, 0.82), (40, 0.78), (55, 0.68), (68, 0.57), (78, 0.50),
                    (86, 0.55), (98, 0.55), (120, 0.43), (150, 0.28), (180, 0.20)],
                   vol=dict(top=0.018, front=0.019, side=0.012, back=0.013), pole=(0, 40), edge=0.003, ramp=0.035)
    base.fl("fn", flow)
    sh = [base]
    g0 = Group("t", {}, [base])
    # soft volume beside the part, and the swoop's ridges running across to her right and back over the ear
    sh += H.lock([(20, 42, 0.006), (16, 56, 0.006), (18, 70, 0.004)], r0=0.013, r1=0.009, k=0.014, on=g0)
    for pts in (((18, 44, 0.004), (-10, 42, 0.005), (-42, 36, 0.004), (-74, 34, 0.003), (-110, 30, 0.002), (-150, 26, 0.002)),
                ((16, 58, 0.004), (-20, 56, 0.004), (-60, 50, 0.003), (-100, 44, 0.002), (-145, 32, 0.002))):
        sh += H.lock(list(pts), r0=0.012, r1=0.008, k=0.013, belly=0.3, n=16, on=g0)
    # on her left, combed back to the bun
    for pts in (((36, 46, 0.003), (70, 44, 0.004), (115, 36, 0.003), (155, 28, 0.002)),
                ((34, 62, 0.003), (80, 60, 0.003), (130, 44, 0.002), (160, 30, 0.002))):
        sh += H.lock(list(pts), r0=0.012, r1=0.008, k=0.013, belly=0.3, n=14, on=g0)
    # the bun: a twisted coil of three locks around a full center
    u, v = _frame(bax)
    bun = [Sphere(bun_c, 0.031).at("head", 0.010).fl("swirl", bun_c, bax)]
    for j in range(3):
        pts = []
        for i in range(9):
            a = np.radians(j * 120 + i * 40)
            rr = 0.029 - 0.0016 * i
            pts.append(bun_c + (np.cos(a) * u + np.sin(a) * v) * rr + bax * (0.006 + 0.0022 * i))
        bun += H.lock3(pts, r0=0.0165, r1=0.007, k=0.007, belly=0.3, n=16)
    # two loose strands framing her face
    loose = []
    for s, (ra, dx) in ((1, (60, 0.006)), (-1, (58, 0.004))):
        r0 = H.surf(s * ra, 36, 0.008)
        loose += H.lock3([r0, r0 + [s * dx, -0.030, 0.006], r0 + [s * (dx - 0.006), -0.062, 0.008], r0 + [s * (dx + 0.002), -0.088, 0.006]],
                         r0=0.0065, r1=0.0018, k=0.004, n=10)
    hair = sh + bun + loose + H.ears()
    hair += H.groove_on(sh, [(26, 40), (27, 52), (30, 64)], r=0.0028, depth=0.0024, n=8)
    hair += H.groove_on(sh, [(14, 51), (-16, 49), (-52, 43), (-88, 38), (-125, 32)], r=0.0024, depth=0.0016, n=14)
    hair += H.groove_on(sh, [(36, 54), (76, 52), (122, 40), (158, 30)], r=0.0024, depth=0.0016, n=12)
    # a pencil pushed through the bun
    a = bun_c + u * 0.060 + v * 0.022 + bax * 0.002
    b = bun_c - u * 0.064 - v * 0.024 + bax * 0.002
    ab = (a - b) / np.linalg.norm(a - b)
    pencil = [Capsule(a, b, 0.0045).at("head")]
    ferr = [Capsule(a, a + ab * 0.008, 0.0048).at("head")]
    eraser = [Capsule(a + ab * 0.008, a + ab * 0.016, 0.0046).at("head")]
    return [Group("hair", hair_mat(BROWN, fade=(0.0005, 0.0045), fade_to=FADE), hair, res=0.0032, budget=26000, hair=True, skin=H.skin),
            Group("pencil", {"color": "#F6C531", "roughness": 0.5}, pencil, res=0.0025, only_bone="head"),
            Group("ferrule", {"color": "#b9b4a6", "roughness": 0.3, "metalness": 0.8}, ferr, res=0.002, only_bone="head"),
            Group("eraser", {"color": "#E58E9B", "roughness": 0.8}, eraser, res=0.002, only_bone="head")]



# ---------------------------------------------------------------- S01E02 guests
def baxter_hair(B, P, skin, color="#A9A6A0"):
    """Mr. Baxter: short grey hair, a little thin at the temples, combed back (mostly under his cap)."""
    H = Head(B, P, skin)
    base = H.shell([(0, 0.80), (25, 0.84), (45, 0.80), (60, 0.68), (68, 0.55), (76, 0.46), (84, 0.52), (96, 0.54),
                    (115, 0.46), (140, 0.32), (180, 0.24)],
                   vol=dict(top=0.012, front=0.013, side=0.006, back=0.009), pole=(0, 34), edge=0.0028, ramp=0.03)
    sh = [base]
    g0 = Group("t", {}, [base])
    for az in (-40, -12, 16, 44):
        sh += H.lock([(az, 40, 0.003), (az * 1.1, 62, 0.003), (az * 1.4 + (20 if az > 0 else -20), 80, 0.002)], r0=0.010, r1=0.006, k=0.012, on=g0)
    hair = sh + H.ears()
    return Group("hair", hair_mat(color, rough=0.7, sheen=0.25, sheen_color="#e8e4dc", spec=0.7, fade=(0.0012, 0.0055), fade_to="#c99a78"),
                 hair, res=0.0032, budget=18000, hair=True, skin=H.skin)


def osei_hair(B, P, skin):
    """Ms. Osei: a full, rounded natural hairstyle."""
    H = Head(B, P, skin)
    base = H.shell([(0, 0.80), (40, 0.76), (62, 0.64), (72, 0.50), (84, 0.52), (100, 0.50), (130, 0.36), (180, 0.26)],
                   vol=dict(top=0.058, front=0.040, side=0.052, back=0.058), pole=(0, 90), edge=0.004, ramp=0.05, k=0.006)
    rng = np.random.default_rng(5)
    bumps = []
    for i in range(46):
        az, el = rng.uniform(-180, 180), rng.uniform(5, 88)
        if abs(az) < 50 and el < 40:
            continue
        d = H.dir(az, el)
        bumps.append(Sphere(H.on(d, H.outer(Group("t", {}, [base]), d) - 0.014), 0.020 + rng.uniform(0, 0.006)).at("head", 0.016))
    hair = [base] + bumps + H.ears()
    return Group("hair", hair_mat("#1E1512", rough=0.85, sheen=0.5, sheen_color="#6a4a3a", spec=0.25, coily=True,
                                  fade=(0.0012, 0.006), fade_to="#5e3a26"), hair, res=0.0035, budget=20000, hair=True, skin=H.skin)


def kid_hair(B, P, skin, kind, color):
    H = Head(B, P, skin)
    if kind == "puffs":
        base = H.shell([(0, 0.78), (40, 0.74), (62, 0.62), (72, 0.50), (84, 0.52), (100, 0.50), (130, 0.36), (180, 0.26)],
                       vol=dict(top=0.010, front=0.008, side=0.008, back=0.010), pole=(0, 90), edge=0.003, ramp=0.03)
        hair = [base]
        ties = []
        for s in (1, -1):
            c = H.surf(s * 60, 58, 0.050)
            n = _unit(c - H.C)
            hair += [Sphere(c, 0.050).at("head", 0.010)]
            rng = np.random.default_rng(3 if s > 0 else 4)
            for i in range(16):
                v = _unit(rng.normal(size=3))
                if v @ n < -0.2:
                    continue
                hair.append(Sphere(c + v * 0.040, 0.016 + rng.uniform(0, 0.006)).at("head", 0.008))
            ties.append(Torus(H.surf(s * 60, 58, 0.010), 0.020, 0.0055, _align(n)).at("head"))
        hair += H.ears()
        g = Group("hair", hair_mat(color, rough=0.8, sheen=0.45, spec=0.3, coily=True, fade=(0.0008, 0.005), fade_to="#c99a78"),
                  hair, res=0.0032, budget=22000, hair=True, skin=H.skin)
        return [g, Group("ties", {"color": "#F2C230", "roughness": 0.5}, ties, res=0.0025, only_bone="head")]
    base = H.shell([(0, 0.79), (30, 0.79), (52, 0.70), (66, 0.58), (74, 0.48), (84, 0.52), (100, 0.52), (125, 0.40), (180, 0.24)],
                   vol=dict(top=0.012, front=0.011, side=0.005, back=0.008), pole=(0, 90), edge=0.0028, ramp=0.035)
    return [Group("hair", hair_mat(color, rough=0.8, sheen=0.4, spec=0.3, coily=True, fade=(0.0012, 0.0055), fade_to="#5e3a26"),
                  [base] + H.ears(), res=0.0032, budget=16000, hair=True, skin=H.skin)]
