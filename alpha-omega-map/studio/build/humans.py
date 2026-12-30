"""The family: Dad, Mom, Eternity, Blessing and Grace, built from rounded shapes.

Every human shares one skeleton and one body plan. Each character's sizes, colors,
clothes and hair are set in FAMILY below."""
import numpy as np

from sdf import Capsule, Character, Ellipsoid, Group, RBox, Sphere, Torus, rot

SKIN = "#B47B55"      # warm medium brown (creator decision; change here for every family member)
SKIN_KID = "#BF8660"
HAIR = "#2A1B14"


def mat(color, rough=0.6, **kw):
    return {"color": color, "roughness": rough, **kw}


def lerp(a, b, t):
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def surface_z(group_shapes, x, y, z0=-0.3, z1=0.4):
    """Front surface depth of a set of shapes at (x, y), by bisection along +Z."""
    from sdf import Group as G
    g = G("t", {}, group_shapes)
    lo, hi = z0, z1
    # hi must be outside, lo inside
    for _ in range(40):
        m = (lo + hi) / 2
        if g.sdf(np.array([[x, y, m]]))[0] < 0:
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


class Body:
    """Joint positions for a standing figure in an A-pose."""

    def __init__(self, P):
        self.P = P
        H, hh = P["H"], P["hh"]
        self.chin = H - hh
        self.neck_len = P.get("neck", 0.035)
        self.shoulder_y = self.chin - self.neck_len
        L = P["L"]
        self.hipj = L
        T = self.shoulder_y - L
        self.T = T
        sw, hx = P["sw"], P["hx"]
        self.j = {}
        j = self.j
        j["hips"] = (0, L + 0.08 * T, 0)
        j["spine"] = (0, L + 0.30 * T, 0)
        j["chest"] = (0, L + 0.62 * T, 0)
        j["neck"] = (0, self.shoulder_y - 0.01, -0.005)
        j["head"] = (0, self.chin + 0.12 * hh, -0.01)
        a = np.radians(P.get("arm_angle", 42))
        for s, side in ((1, "L"), (-1, "R")):
            sh = np.array([s * sw, self.shoulder_y - 0.10 * T, 0.0])
            d = np.array([s * np.sin(a), -np.cos(a), 0.0])
            el = sh + d * P["ua"]
            wr = el + d * P["fa"]
            j["upperarm." + side] = tuple(sh)
            j["forearm." + side] = tuple(el)
            j["hand." + side] = tuple(wr)
            self.armdir = d * [s, 1, 1]
            hp = np.array([s * hx, L, 0.0])
            kn = np.array([s * hx * 1.02, L * 0.52, 0.01])
            an = np.array([s * hx * 1.02, P.get("ankle", 0.075), 0.0])
            j["thigh." + side] = tuple(hp)
            j["shin." + side] = tuple(kn)
            j["foot." + side] = tuple(an)

    def J(self, n):
        return np.array(self.j[n], dtype=float)

    def bones(self, ch):
        par = {"hips": None, "spine": "hips", "chest": "spine", "neck": "chest", "head": "neck"}
        for s in "LR":
            par.update({"upperarm." + s: "chest", "forearm." + s: "upperarm." + s, "hand." + s: "forearm." + s,
                        "thigh." + s: "hips", "shin." + s: "thigh." + s, "foot." + s: "shin." + s})
        order = ["hips", "spine", "chest", "neck", "head"]
        for s in "LR":
            order += ["upperarm." + s, "forearm." + s, "hand." + s]
        for s in "LR":
            order += ["thigh." + s, "shin." + s, "foot." + s]
        for n in order:
            ch.bone(n, par[n], self.j[n])

    # ---- body pieces, each optionally inflated (for clothes) and cut to a fraction of the segment
    def seg(self, a, b, ra, rb, bone, t0=0.0, t1=1.0, inf=0.0, k=0.02):
        A, B = self.J(a) if isinstance(a, str) else np.asarray(a), self.J(b) if isinstance(b, str) else np.asarray(b)
        return Capsule(lerp(A, B, t0), lerp(A, B, t1), ra + (rb - ra) * t0 + inf, ra + (rb - ra) * t1 + inf).at(bone, k)

    def arm(self, s, part, t0=0, t1=1, inf=0.0, k=0.02):
        P = self.P
        if part == "upper":
            return self.seg("upperarm." + s, "forearm." + s, P["ar"][0], P["ar"][1], "upperarm." + s, t0, t1, inf, k)
        return self.seg("forearm." + s, "hand." + s, P["ar"][1], P["ar"][2], "forearm." + s, t0, t1, inf, k)

    def leg(self, s, part, t0=0, t1=1, inf=0.0, k=0.02):
        P = self.P
        if part == "thigh":
            return self.seg("thigh." + s, "shin." + s, P["lr"][0], P["lr"][1], "thigh." + s, t0, t1, inf, k)
        return self.seg("shin." + s, "foot." + s, P["lr"][1], P["lr"][2], "shin." + s, t0, t1, inf, k)

    def torso(self, inf=0.0, k=0.06, cut=None):
        """Pelvis, belly and chest. `cut` keeps only some of them."""
        P = self.P
        L, T = self.hipj, self.T
        sw, hpw = P["sw"], P["hpw"]
        dep = P["depth"]
        parts = {
            "pelvis": Ellipsoid((0, L + 0.10 * T, 0), (hpw + inf, 0.20 * T + inf, dep * 0.95 + inf)).at("hips", k),
            "belly": Ellipsoid((0, L + 0.40 * T, P.get("belly", 0.0)), ((hpw + sw) * 0.47 + inf, 0.30 * T + inf,
                                                                       dep + P.get("belly", 0) + inf)).at("spine", k),
            "chest": Ellipsoid((0, L + 0.72 * T, 0), (sw * 0.98 + inf, 0.30 * T + inf, dep * 1.02 + inf)).at("chest", k),
            "shoulders": Capsule((-sw * 0.85, self.shoulder_y - 0.10 * T, -0.005), (sw * 0.85, self.shoulder_y - 0.10 * T, -0.005),
                                 P["ar"][0] * 1.05 + inf).at("chest", k),
        }
        return [v for n, v in parts.items() if cut is None or n in cut]

    def neck(self, inf=0.0):
        P = self.P
        return Capsule((0, self.shoulder_y - 0.03, -0.01), (0, self.chin + 0.10 * P["hh"], -0.01),
                       P.get("neck_r", 0.04) + inf).at("neck", 0.03)

    def hand(self, s, glove=0.0):
        """A small hand: palm, four short fingers and a thumb, hanging along the arm."""
        P = self.P
        sgn = 1 if s == "L" else -1
        w = self.J("hand." + s)
        d = self.J("hand." + s) - self.J("forearm." + s)
        d /= np.linalg.norm(d)
        fwd = np.array([0, 0, 1.0])
        side = np.cross(d, fwd)
        side /= np.linalg.norm(side)
        hl = P["hand"]
        out = []
        palm_c = w + d * hl * 0.36
        # palm: flat across the forward axis, thin across `side`
        R = np.stack([side, d, fwd], axis=1)  # local x=side (thin), y=along, z=forward (wide)
        out.append(Ellipsoid(palm_c, (hl * 0.20 + glove, hl * 0.34 + glove, hl * 0.30 + glove), R).at("hand." + s, 0.02))
        for i, f in enumerate(np.linspace(-0.62, 0.62, 4)):
            base = palm_c + d * hl * 0.22 + fwd * hl * 0.28 * f
            ln = hl * (0.40 if i in (1, 2) else 0.33)
            tip = base + d * ln - side * sgn * hl * 0.07
            out.append(Capsule(base, tip, hl * 0.085 + glove, hl * 0.075 + glove).at("hand." + s, 0.012))
        tb = palm_c + fwd * hl * 0.26 - d * hl * 0.12
        tt = tb + fwd * hl * 0.26 + d * hl * 0.16 - side * sgn * hl * 0.06
        out.append(Capsule(tb, tt, hl * 0.095 + glove, hl * 0.08 + glove).at("hand." + s, 0.02))
        return out

    def foot(self, s, inf=0.0, length=None, height=None, sole=None):
        P = self.P
        a = self.J("foot." + s)
        fl = length or P["foot"]
        fh = height or a[1] * 0.85
        c = np.array([a[0], fh * 0.55, a[2] + fl * 0.28])
        return [Ellipsoid(c, (P["lr"][2] * 1.25 + inf, fh * 0.6 + inf, fl * 0.55 + inf)).at("foot." + s, 0.03),
                Capsule(a + [0, 0.01, 0], c + [0, 0.01, -fl * 0.15], P["lr"][2] * 1.05 + inf).at("foot." + s, 0.03)]


def head_shapes(B, P):
    """Skull, cheeks, jaw, nose and ears, all on the head bone."""
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    cz = P.get("head_z", 0.0)
    kid = P.get("kid", 0.0)
    sh = [
        Ellipsoid((0, cy, cz), (hw * 0.5, hh * 0.47, hd * 0.5)).at("head", 0),
        # full cheeks (rounder for children)
        Sphere((hw * (0.17 + 0.03 * kid), B.chin + hh * (0.30 + 0.02 * kid), cz + hd * 0.17), hw * (0.19 + 0.09 * kid)).at("head", 0.06),
        Sphere((-hw * (0.17 + 0.03 * kid), B.chin + hh * (0.30 + 0.02 * kid), cz + hd * 0.17), hw * (0.19 + 0.09 * kid)).at("head", 0.06),
        # jaw and chin
        Ellipsoid((0, B.chin + hh * 0.17, cz + hd * 0.13), (hw * P.get("jaw", 0.30), hh * P.get("jaw_h", 0.17), hd * 0.30)).at("head", 0.05),
        Sphere((0, B.chin + hh * 0.07, cz + hd * 0.25), hh * P.get("chin", 0.07)).at("head", 0.05),
    ]
    nose_y = B.chin + hh * P.get("nose_y", 0.38)
    nz = surface_z(sh, 0, nose_y)
    nr = hh * P.get("nose", 0.045)
    sh.append(Ellipsoid((0, nose_y, nz + nr * 0.25), (nr * 1.15, nr, nr * 0.95)).at("head", 0.018))
    ear_y = B.chin + hh * 0.43
    for s in (1, -1):
        sh.append(Ellipsoid((s * hw * 0.49, ear_y, cz - hd * 0.04), (hh * 0.035, hh * 0.085, hh * 0.06),
                            rot(0, s * 20, s * -8)).at("head", 0.015))
        sh.append(Sphere((s * hw * 0.53, ear_y, cz - hd * 0.02), hh * 0.03).at("head", 0.01, "sub"))
    return sh, cy, cz


def build_human(name, P):
    B = Body(P)
    ch = Character(name)
    B.bones(ch)
    for n, par, pos in P.get("extra_bones", lambda B, P: [])(B, P):
        ch.bone(n, par, pos)
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    skin = P.get("skin", SKIN)
    hs, cy, cz = head_shapes(B, P)

    # eyes: sit them in the face, 45% showing
    eye_y = B.chin + hh * P.get("eye_y", 0.46)
    ex = hw * P.get("eye_x", 0.19)
    er = hh * P.get("eye_r", 0.095)
    eyes = []
    for s in (1, -1):
        fz = surface_z(hs, s * ex, eye_y)
        ez = fz - er * 0.50
        eyes.append([s * ex, eye_y, ez])
        hs.append(Ellipsoid((s * ex, eye_y, ez), (er * 1.04, er * 1.16, er * 1.04)).at("head", 0.012, "sub"))
    skin_shapes = hs + [B.neck()]
    for s in "LR":
        skin_shapes += B.hand(s)
    skin_shapes += P.get("skin_extra", lambda B: [])(B)
    mouth_y = B.chin + hh * P.get("mouth_y", 0.235)
    decal = {"rect": (-hw * 0.5, B.chin - 0.01, hw * 0.5, B.chin + hh * 0.86), "minz": cz, "bone": "head"}
    ch.add(Group("skin", mat(skin, 0.5, sheen=0.35, sheenColor="#ffb08a", skin=True), skin_shapes,
                 res=P.get("res_head", 0.0042), decal=decal, weights_sigma=0.02))
    for g in P["outfit"](B, P):
        ch.add(g)
    ch.extra = {
        "height": P["H"], "armAngle": P.get("arm_angle", 42),
        "face": {
            "eyes": eyes, "eyeR": er, "iris": P.get("iris", "#4a2c1a"), "lid": skin,
            "rect": decal["rect"], "mouth": [0, mouth_y], "mouthW": hw * P.get("mouth_w", 0.22),
            "browY": eye_y + er * 1.55, "browColor": P.get("brow", HAIR), "browW": er * 1.3,
            "lashes": P.get("lashes", False), "blush": P.get("blush", 0.35),
            "skin": skin, "lip": P.get("lip", "#8c3b3b"),
        },
        "headTop": B.chin + hh, "eyeLine": eye_y, "chin": B.chin,
        "hands": {s: list(B.J("hand." + s)) for s in "LR"},
    }
    return ch, B


# ---------------------------------------------------------------- outfits and hair
def hair_cap(B, P, front=0.80, side=0.42, back=0.30, puff=1.07, lift=0.0, face=1.0, k=0.03, extra=(), cuts=()):
    """Hair as a shell over the skull. `front` is the hairline height on the forehead, `side` the height
    the hair comes down to over the ears and `back` the nape height (fractions of head height from the chin)."""
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    cz = P.get("head_z", 0.0)
    sh = [Ellipsoid((0, cy + hh * (0.02 + lift), cz - hd * 0.02), (hw * 0.5 * puff, hh * 0.47 * puff + hh * lift, hd * 0.5 * puff)).at("head", 0)]
    sh += list(extra)
    # the face: everything in front of the ears and below the hairline
    fy = B.chin + hh * front
    sh.append(Ellipsoid((0, fy - hh * 0.46, cz + hd * 0.47), (hw * 0.40 * face, hh * 0.50, hd * 0.30)).at(None, k, "sub"))
    # below the hair: a plane from the side height (at the ears) sloping down to the nape
    ys, yb = B.chin + hh * side, B.chin + hh * back
    ang = np.degrees(np.arctan2(ys - yb, hd * 0.6))
    sh.append(RBox((0, (ys + yb) / 2 - 0.5, cz - hd * 0.05), (1, 0.5, 1), 0.0, rot(-ang, 0, 0)).at(None, k, "sub"))
    # keep the ears clear
    for sx in (1, -1):
        sh.append(Ellipsoid((sx * hw * 0.50, B.chin + hh * 0.42, cz - hd * 0.03), (hh * 0.07, hh * 0.11, hh * 0.09)).at(None, 0.02, "sub"))
    sh += list(cuts)
    return sh


def waist_keep(B, y, above=True):
    """Keep only the part of a garment above (or below) height y."""
    return RBox((0, y + 1.0 if above else y - 1.0, 0), (1.5, 1.0, 1.5), 0.0).at(None, 0.01, "int")


def grace_outfit(B, P):
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    hz = P.get("head_z", 0.0)
    L, T = B.hipj, B.T
    hem = L * 0.78
    dress = B.torso(inf=0.012, cut=["chest", "shoulders"]) + [
        # A-line skirt from under the arms to a flat hem, on the hips bone so the legs move beneath it
        Capsule((0, L + 0.78 * T, 0), (0, hem - 0.05, 0.008), P["sw"] * 0.86, P["sw"] * 1.55).at("hips", 0.06),
        B.arm("L", "upper", 0, 0.45, 0.010), B.arm("R", "upper", 0, 0.45, 0.010),
        RBox((0, hem + 0.6, 0), (1, 0.6, 1), 0.0).at(None, 0.012, "int"),
    ]
    trim = [Torus((0, hem + 0.008, 0.008), P["sw"] * 1.52, 0.010, R=np.diag([1, 1, 0.78])).at("hips"),
            Torus((0, B.shoulder_y + 0.006, -0.005), 0.052, 0.011, rot(-8, 0, 0)).at("chest")]
    legs = []
    for s in "LR":
        legs += [B.leg(s, "thigh", 0, 1, 0.004), B.leg(s, "shin", 0, 1, 0.004)]
    legs += B.torso(inf=0.006, cut=["pelvis"])
    boots = []
    for s in "LR":
        boots += B.foot(s, inf=0.012) + [B.leg(s, "shin", 0.40, 1.0, 0.013, k=0.03)]
        boots.append(Torus(lerp(B.J("shin." + s), B.J("foot." + s), 0.40), P["lr"][1] + 0.017, 0.009).at("shin." + s))
    hair = hair_cap(B, P, front=0.70, side=0.36, back=0.30, puff=1.08, extra=[
        # side-swept bangs
        Ellipsoid((hw * 0.12, cy + hh * 0.20, hz + hd * 0.34), (hw * 0.34, hh * 0.11, hd * 0.14), rot(-28, 0, -14)).at("head", 0.035),
        Ellipsoid((-hw * 0.24, cy + hh * 0.17, hz + hd * 0.30), (hw * 0.18, hh * 0.11, hd * 0.14), rot(-28, 0, 22)).at("head", 0.035),
        # fuller sides over the temples
        Ellipsoid((hw * 0.45, cy + hh * 0.02, hz - hd * 0.02), (hw * 0.09, hh * 0.22, hd * 0.30)).at("head", 0.04),
        Ellipsoid((-hw * 0.45, cy + hh * 0.02, hz - hd * 0.02), (hw * 0.09, hh * 0.22, hd * 0.30)).at("head", 0.04),
        Ellipsoid((0, cy + hh * 0.36, hz - hd * 0.05), (hw * 0.36, hh * 0.14, hd * 0.36)).at("head", 0.05),
    ])
    pig = []
    for s, side in ((1, "L"), (-1, "R")):
        root = np.array([s * hw * 0.50, cy + hh * 0.05, hz - hd * 0.10])
        pig += [Sphere(root, hh * 0.075).at("head", 0.02),
                Capsule(root + [s * 0.035, -0.02, -0.01], root + [s * 0.075, -0.16, -0.035], hh * 0.105, hh * 0.035).at("pig." + side, 0.03),
                Sphere(root + [s * 0.05, -0.06, -0.02], hh * 0.10).at("pig." + side, 0.03)]
    ribbons = []
    for s, side in ((1, "L"), (-1, "R")):
        c = np.array([s * hw * 0.57, cy + hh * 0.07, hz - hd * 0.10])
        ribbons += [Ellipsoid(c + [0, 0.026, 0.004], (0.011, 0.028, 0.022), rot(0, s * 20, s * 35)).at("head", 0.004),
                    Ellipsoid(c + [0, -0.022, 0.004], (0.011, 0.028, 0.022), rot(0, s * 20, s * -35)).at("head", 0.004),
                    Sphere(c, 0.013).at("head", 0.004)]
    return [
        Group("dress", mat("#7EC8F2", 0.75, sheen=0.5, sheenColor="#ffffff", pattern="stars"), dress, res=0.006),
        Group("trim", mat("#F6C531", 0.6), trim, res=0.005),
        Group("leggings", mat("#3a4f86", 0.8, sheen=0.4), legs, res=0.006),
        Group("boots", mat("#F6C531", 0.25, clearcoat=0.8), boots, res=0.005),
        Group("hair", mat(HAIR, 0.45, sheen=0.6, sheenColor="#8a5a3a", pattern="hair"), hair + pig, res=0.0045),
        Group("ribbons", mat("#F6C531", 0.45, sheen=0.6), ribbons, res=0.0035),
    ]


def grace_skin_extra(B):
    s = []
    for side in "LR":
        s += [B.arm(side, "upper", 0.3, 1), B.arm(side, "fore")]
    return s


def blessing_outfit(B, P):
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    L, T = B.hipj, B.T
    cardigan = B.torso(inf=0.014, cut=["chest", "shoulders", "belly", "pelvis"])
    for s in "LR":
        cardigan += [B.arm(s, "upper", 0, 1, 0.010), B.arm(s, "fore", 0, 0.92, 0.010)]
    cardigan.append(waist_keep(B, L + 0.06 * T, above=True))
    cuffs = [Torus(lerp(B.J("forearm." + s), B.J("hand." + s), 0.90), P["ar"][2] + 0.013, 0.007,
                   rot(0, 0, 90 - (42 if s == "L" else -42))).at("forearm." + s) for s in "LR"]
    collar = [Torus((0, B.shoulder_y + 0.004, -0.004), 0.062, 0.016, rot(-10, 0, 0)).at("chest")] + cuffs
    pants = B.torso(inf=0.008, cut=["pelvis", "belly"])
    for s in "LR":
        pants += [B.leg(s, "thigh", 0, 1, 0.010), B.leg(s, "shin", 0, 0.92, 0.010)]
    pants.append(waist_keep(B, L + 0.16 * T, above=False))
    shoes = []
    for s in "LR":
        shoes += B.foot(s, inf=0.012)
    hair = hair_cap(B, P, front=0.72, side=0.46, back=0.28, puff=1.07, extra=[
        Ellipsoid((hw * 0.10, cy + hh * 0.30, hd * 0.22), (hw * 0.44, hh * 0.15, hd * 0.26), rot(-24, 0, -10)).at("head", 0.04),
        Ellipsoid((-hw * 0.20, cy + hh * 0.36, hd * 0.05), (hw * 0.30, hh * 0.13, hd * 0.30), rot(0, 0, 12)).at("head", 0.04)],
        cuts=[Capsule((-hw * 0.22, cy + hh * 0.56, hd * 0.4), (-hw * 0.20, cy + hh * 0.50, -hd * 0.3), 0.006).at(None, 0.006, "sub")])
    glasses = []
    for s in (1, -1):
        glasses.append(Torus((s * hw * 0.19, B.chin + hh * 0.46, hd * 0.5 + 0.012), hh * 0.12, 0.0045, rot(90, 0, 0)).at("head"))
        glasses.append(Capsule((s * hw * 0.32, B.chin + hh * 0.47, hd * 0.47), (s * hw * 0.50, B.chin + hh * 0.47, 0.0), 0.004).at("head"))
    glasses.append(Capsule((-hw * 0.06, B.chin + hh * 0.49, hd * 0.5 + 0.016), (hw * 0.06, B.chin + hh * 0.49, hd * 0.5 + 0.016), 0.004).at("head"))
    satchel = [Capsule((-P["sw"] * 0.9, B.shoulder_y - 0.02, 0.06), (P["sw"] * 0.9, L + 0.25 * T, 0.09), 0.012).at("chest", 0.01)]
    pencil = [Capsule((hw * 0.50, B.chin + hh * 0.52, -0.01), (hw * 0.52, B.chin + hh * 0.57, -0.10), 0.006).at("head")]
    return [
        Group("cardigan", mat("#22335E", 0.85, sheen=0.6, sheenColor="#8899cc"), cardigan, res=0.006),
        Group("collar", mat("#D9A42B", 0.7, sheen=0.3), collar, res=0.0045),
        Group("pants", mat("#9b8466", 0.85, sheen=0.3), pants, res=0.006),
        Group("shoes", mat("#5a3a26", 0.4, clearcoat=0.4), shoes, res=0.005),
        Group("hair", mat(HAIR, 0.45, sheen=0.6, sheenColor="#8a5a3a", pattern="hair"), hair, res=0.0045),
        Group("glasses", mat("#3b2a20", 0.3, metalness=0.2), glasses, res=0.0022, only_bone="head"),
        Group("satchel", mat("#8a5a2b", 0.6), satchel, res=0.005),
        Group("pencil", mat("#F6C531", 0.5), pencil, res=0.003, only_bone="head"),
    ]


def eternity_outfit(B, P):
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    L, T = B.hipj, B.T
    hoodie = B.torso(inf=0.016, cut=["chest", "shoulders", "belly", "pelvis"])
    for s in "LR":
        hoodie += [B.arm(s, "upper", 0, 1, 0.012), B.arm(s, "fore", 0, 0.55, 0.012)]
    hoodie.append(waist_keep(B, L + 0.04 * T, above=True))
    hood = [Torus((0, B.shoulder_y + 0.01, -0.03), 0.085, 0.028, rot(-15, 0, 0)).at("chest", 0.02)]
    apron = B.torso(inf=0.030, cut=["chest", "belly", "pelvis"]) + [
        Capsule((0, L - 0.05, 0.02), (0, L - 0.05 - 0.25 * L, 0.03), P["hpw"] * 1.1, P["hpw"] * 1.2).at("hips", 0.05),
        RBox((0, L + 0.30 * T - 0.12, P["depth"] + 0.5), (P["sw"] * 0.80, 0.62 * T, 0.5 + 0.02), 0.03).at(None, 0.0, "int")]
    apron_pocket = [RBox((0, L + 0.22 * T, P["depth"] + 0.04), (P["sw"] * 0.50, 0.10 * T, 0.012), 0.008).at("spine"),
                    Capsule((-0.06, B.shoulder_y + 0.01, 0.02), (-P["sw"] * 0.7, L + 0.75 * T, P["depth"] + 0.01), 0.009).at("chest"),
                    Capsule((0.06, B.shoulder_y + 0.01, 0.02), (P["sw"] * 0.7, L + 0.75 * T, P["depth"] + 0.01), 0.009).at("chest")]
    jeans = B.torso(inf=0.010, cut=["pelvis", "belly"])
    for s in "LR":
        jeans += [B.leg(s, "thigh", 0, 1, 0.012), B.leg(s, "shin", 0, 0.95, 0.012)]
    jeans.append(waist_keep(B, L + 0.14 * T, above=False))
    shoes = []
    for s in "LR":
        shoes += B.foot(s, inf=0.014)
    soles = []
    for s in "LR":
        a = B.J("foot." + s)
        soles.append(RBox((a[0], 0.012, a[2] + P["foot"] * 0.25), (P["lr"][2] * 1.3, 0.012, P["foot"] * 0.62), 0.01).at("foot." + s))
    hair = hair_cap(B, P, front=0.73, side=0.48, back=0.25, puff=1.07, lift=0.04, extra=[
        Ellipsoid((hw * sx * 0.20, cy + hh * (0.36 + 0.04 * i), hd * (0.22 - 0.05 * i)), (hw * 0.20, hh * 0.13, hd * 0.18),
                  rot(-40, 0, sx * 30)).at("head", 0.025) for i, sx in enumerate((1, -1, 0.2))] + [
        Ellipsoid((hw * sx * 0.24, cy + hh * 0.48, -hd * 0.10), (hw * 0.17, hh * 0.12, hd * 0.2), rot(20, 0, sx * 40)).at("head", 0.025)
        for sx in (1, -1)] + [Ellipsoid((0, cy + hh * 0.50, -hd * 0.25), (hw * 0.2, hh * 0.12, hd * 0.2), rot(40, 0, 0)).at("head", 0.025)])
    # the strap shows only across the forehead and disappears into the hair at the temples
    band = [Torus((0, cy + hh * 0.24, P.get("head_z", 0) - 0.005), hw * 0.50, 0.007, rot(14, 0, 0), ).at("head"),
            RBox((0, cy + hh * 0.24, hd * 0.75), (hw, hh * 0.3, hd * 0.6), 0.0).at(None, 0.004, "int")]
    loupe = [Capsule((hw * 0.20, cy + hh * 0.30, hd * 0.47), (hw * 0.20, cy + hh * 0.36, hd * 0.47 + 0.03), 0.021, 0.017).at("head")]
    watch = [Torus(lerp(B.J("forearm.L"), B.J("hand.L"), 0.82), P["ar"][2] + 0.006, 0.008, rot(0, 0, 90 - 42)).at("forearm.L"),
             RBox(lerp(B.J("forearm.L"), B.J("hand.L"), 0.82) + [0, 0, 0.026], (0.016, 0.014, 0.006), 0.004).at("forearm.L")]
    return [
        Group("hoodie", mat("#C8642B", 0.85, sheen=0.5, sheenColor="#ffbb88", pattern="circuit"), hoodie + hood, res=0.006),
        Group("apron", mat("#6B7F3A", 0.8, sheen=0.3), apron + apron_pocket, res=0.005),
        Group("jeans", mat("#3d4f6e", 0.85, sheen=0.3), jeans, res=0.006),
        Group("shoes", mat("#e8e2d6", 0.6), shoes, res=0.005),
        Group("soles", mat("#c0392b", 0.5), soles, res=0.005),
        Group("hair", mat(HAIR, 0.45, sheen=0.6, sheenColor="#8a5a3a", pattern="hair"), hair, res=0.0045),
        Group("gear", mat("#2b2b2b", 0.35, metalness=0.6), band + loupe, res=0.003, only_bone="head"),
        Group("watch", mat("#888c90", 0.3, metalness=0.8), watch, res=0.0035, only_bone="forearm.L"),
    ]


def eternity_skin_extra(B):
    return [B.arm(s, "fore", 0.5, 1) for s in "LR"]


def dad_outfit(B, P):
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    L, T = B.hipj, B.T
    shirt = B.torso(inf=0.014, cut=["chest", "shoulders", "belly", "pelvis"])
    for s in "LR":
        shirt += [B.arm(s, "upper", 0, 1, 0.012), B.arm(s, "fore", 0, 0.30, 0.012)]
    shirt.append(waist_keep(B, L + 0.10 * T, above=True))
    rolls = [Torus(lerp(B.J("forearm." + s), B.J("hand." + s), 0.30), P["ar"][1] + 0.016, 0.012,
                   rot(0, 0, 90 - (42 if s == "L" else -42))).at("forearm." + s) for s in "LR"]
    collar = [Torus((0, B.shoulder_y + 0.006, -0.006), 0.075, 0.014, rot(-12, 0, 0)).at("chest")]
    jeans = B.torso(inf=0.010, cut=["pelvis", "belly"])
    for s in "LR":
        jeans += [B.leg(s, "thigh", 0, 1, 0.012), B.leg(s, "shin", 0, 0.95, 0.012)]
    jeans.append(waist_keep(B, L + 0.20 * T, above=False))
    belt = [Torus((0, L + 0.17 * T, 0), P["hpw"] + 0.012, 0.014, R=np.diag([1, 1, P["depth"] / P["hpw"]])).at("hips")]
    tape = [RBox((P["hpw"] * 0.75, L + 0.12 * T, P["depth"] * 0.65), (0.03, 0.03, 0.015), 0.01, rot(0, 30, 0)).at("hips")]
    shoes = []
    for s in "LR":
        shoes += B.foot(s, inf=0.014)
    hair = hair_cap(B, P, front=0.76, side=0.50, back=0.30, puff=1.05, extra=[
        Ellipsoid((hw * 0.05, cy + hh * 0.34, hd * 0.18), (hw * 0.44, hh * 0.15, hd * 0.28), rot(-18, 0, -6)).at("head", 0.04)])
    hs, _, _ = head_shapes(B, P)
    mouth_y = B.chin + hh * P.get("mouth_y", 0.235)
    beard = [Ellipsoid((0, B.chin + hh * 0.20, hd * 0.10), (hw * 0.43, hh * 0.26, hd * 0.42)).at("head", 0),
             Sphere((0, B.chin + hh * 0.07, hd * 0.25), hh * 0.085).at("head", 0.04),
             # mustache
             Capsule((-hw * 0.13, mouth_y + hh * 0.035, hd * 0.42), (hw * 0.13, mouth_y + hh * 0.035, hd * 0.42), hh * 0.03).at("head", 0.02),
             # keep only what is below the cheekbones
             RBox((0, mouth_y + hh * 0.30, 0), (hw, hh * 0.22, hd), 0.0, rot(-14, 0, 0)).at(None, 0.03, "sub"),
             Ellipsoid((0, mouth_y - hh * 0.005, hd * 0.5), (hw * 0.15, hh * 0.035, hd * 0.2)).at(None, 0.01, "sub"),
             ]
    glasses = []
    gy = cy + hh * 0.36
    for s in (1, -1):
        glasses.append(Torus((s * hw * 0.17, gy, hd * 0.32), hh * 0.075, 0.004, rot(55, 0, 0)).at("head"))
    glasses.append(Capsule((-hw * 0.09, gy, hd * 0.34), (hw * 0.09, gy, hd * 0.34), 0.0035).at("head"))
    return [
        Group("shirt", mat("#3E6A9E", 0.85, sheen=0.5, sheenColor="#9fc0ee", pattern="plaid"), shirt + rolls + collar, res=0.0065),
        Group("jeans", mat("#4a4038", 0.85, sheen=0.3), jeans, res=0.0065),
        Group("belt", mat("#3a2618", 0.4), belt, res=0.004),
        Group("tape", mat("#F26A1B", 0.35, clearcoat=0.6), tape, res=0.004),
        Group("shoes", mat("#4a2e1e", 0.4, clearcoat=0.3), shoes, res=0.006),
        Group("hair", mat(HAIR, 0.45, sheen=0.6, sheenColor="#8a5a3a", pattern="hair"), hair, res=0.0045),
        Group("beard", mat("#2f1f17", 0.7, sheen=0.5, sheenColor="#6a4a3a", pattern="hair"), beard, res=0.004),
        Group("glasses", mat("#2b2b2b", 0.3, metalness=0.3), glasses, res=0.0022, only_bone="head"),
    ]


def dad_skin_extra(B):
    return [B.arm(s, "fore", 0.25, 1) for s in "LR"]


def mom_outfit(B, P):
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    L, T = B.hipj, B.T
    top = B.torso(inf=0.010, cut=["chest", "belly", "pelvis", "shoulders"]) + [waist_keep(B, L + 0.08 * T, above=True)]
    cardigan = B.torso(inf=0.022, cut=["chest", "shoulders", "belly"]) + [
        RBox((0, L + 0.72 * T, P["depth"] + 0.03), (P["sw"] * 0.25, 0.5 * T, 0.05), 0.02).at("chest", 0.03, "sub"),
        RBox((0, L + 0.32 * T, P["depth"] + 0.03), (P["sw"] * 0.32, 0.4 * T, 0.05), 0.02).at("spine", 0.03, "sub")]
    for s in "LR":
        cardigan += [B.arm(s, "upper", 0, 1, 0.014), B.arm(s, "fore", 0, 0.88, 0.014)]
    pants = B.torso(inf=0.008, cut=["pelvis", "belly"])
    for s in "LR":
        pants += [B.leg(s, "thigh", 0, 1, 0.012), B.leg(s, "shin", 0, 0.95, 0.010)]
    pants.append(waist_keep(B, L + 0.16 * T, above=False))
    shoes = []
    for s in "LR":
        shoes += B.foot(s, inf=0.010)
    hair = hair_cap(B, P, front=0.72, side=0.38, back=0.26, puff=1.07, extra=[
        Ellipsoid((hw * 0.14, cy + hh * 0.28, hd * 0.26), (hw * 0.42, hh * 0.15, hd * 0.22), rot(-22, 0, -16)).at("head", 0.04),
        Ellipsoid((-hw * 0.40, cy + hh * 0.08, hd * 0.12), (hw * 0.12, hh * 0.26, hd * 0.2), rot(-10, 0, 8)).at("head", 0.04),
        Sphere((0, cy + hh * 0.38, -hd * 0.40), hh * 0.19).at("head", 0.04)])
    pencil = [Capsule((-0.06, cy + hh * 0.50, -hd * 0.40), (0.07, cy + hh * 0.30, -hd * 0.42), 0.006).at("head")]
    steth = [Torus((0, B.shoulder_y - 0.04, 0.02), 0.085, 0.006, rot(-70, 0, 0)).at("chest"),
             Sphere((0.05, B.shoulder_y - 0.20, P["depth"] + 0.02), 0.018).at("chest")]
    return [
        Group("top", mat("#2A9D8F", 0.8, sheen=0.4), top, res=0.0065),
        Group("cardigan", mat("#E58E9B", 0.9, sheen=0.7, sheenColor="#ffd6dd"), cardigan, res=0.0065),
        Group("pants", mat("#34405a", 0.85, sheen=0.3), pants, res=0.0065),
        Group("shoes", mat("#e8e2d6", 0.6), shoes, res=0.006),
        Group("hair", mat(HAIR, 0.45, sheen=0.6, sheenColor="#8a5a3a", pattern="hair"), hair, res=0.0045),
        Group("pencil", mat("#F6C531", 0.5), pencil, res=0.003, only_bone="head"),
        Group("steth", mat("#56606b", 0.3, metalness=0.6), steth, res=0.003, only_bone="chest"),
    ]


# ---------------------------------------------------------------- S01E02: the science fair
def baxter_outfit(B, P):
    """Mr. Baxter, the school custodian: navy work shirt with a name patch, charcoal work trousers, boots,
    a navy cap he takes off to pray (its own group, so a scene can hide it), grey hair and mustache, and
    a ring of keys the size of a dinner plate on his belt."""
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    L, T = B.hipj, B.T
    shirt = B.torso(inf=0.016, cut=["chest", "shoulders", "belly", "pelvis"])
    for s in "LR":
        shirt += [B.arm(s, "upper", 0, 1, 0.013), B.arm(s, "fore", 0, 0.92, 0.013)]
    shirt.append(waist_keep(B, L + 0.10 * T, above=True))
    collar = [Torus((0, B.shoulder_y + 0.006, -0.006), 0.08, 0.015, rot(-12, 0, 0)).at("chest")]
    patch = [RBox((-P["sw"] * 0.45, B.shoulder_y - 0.10, P["depth"] + 0.012), (0.035, 0.016, 0.004), 0.004).at("chest")]
    pants = B.torso(inf=0.011, cut=["pelvis", "belly"])
    for s in "LR":
        pants += [B.leg(s, "thigh", 0, 1, 0.014), B.leg(s, "shin", 0, 0.95, 0.014)]
    pants.append(waist_keep(B, L + 0.20 * T, above=False))
    belt = [Torus((0, L + 0.17 * T, 0), P["hpw"] + 0.014, 0.014, R=np.diag([1, 1, P["depth"] / P["hpw"]])).at("hips")]
    kx, ky = P["hpw"] + 0.03, L + 0.06 * T
    keys = [Torus((kx, ky, 0.02), 0.075, 0.007, rot(0, 0, 90)).at("hips")]
    for i in range(7):
        a = np.radians(200 + i * 22)
        keys.append(Capsule((kx, ky + 0.075 * np.sin(a), 0.02 + 0.075 * np.cos(a)),
                            (kx + 0.008, ky + 0.075 * np.sin(a) - 0.075, 0.02 + 0.075 * np.cos(a) * 1.15), 0.007).at("hips"))
    shoes = []
    for s in "LR":
        shoes += B.foot(s, inf=0.018)
    hair = hair_cap(B, P, front=0.70, side=0.46, back=0.30, puff=1.03)
    mouth_y = B.chin + hh * P.get("mouth_y", 0.235)
    stache = [Capsule((-hw * 0.15, mouth_y + hh * 0.04, hd * 0.44), (hw * 0.15, mouth_y + hh * 0.04, hd * 0.44), hh * 0.034).at("head", 0.02)]
    cap = [Ellipsoid((0, cy + hh * 0.06, -hd * 0.02), (hw * 0.545, hh * 0.52, hd * 0.545)).at("head", 0),
           RBox((0, cy + hh * 0.06 - 0.5, 0), (1, 0.5, 1), 0.0).at(None, 0.01, "sub"),
           Ellipsoid((0, cy + hh * 0.08, hd * 0.50), (hw * 0.38, hh * 0.024, hd * 0.30), rot(-10, 0, 0)).at("head", 0.01)]
    return [
        Group("shirt", mat("#2F4A6B", 0.85, sheen=0.4, sheenColor="#8aa6c8"), shirt + collar, res=0.0065),
        Group("patch", mat("#F1ECE0", 0.7), patch, res=0.003, only_bone="chest"),
        Group("pants", mat("#4A4D52", 0.85, sheen=0.3), pants, res=0.0065),
        Group("belt", mat("#2a2018", 0.4), belt, res=0.004),
        Group("keys", mat("#B9B4A6", 0.3, metalness=0.8), keys, res=0.0025, only_bone="hips"),
        Group("shoes", mat("#5A3B24", 0.5, clearcoat=0.2), shoes, res=0.006),
        Group("hair", mat("#A9A6A0", 0.5, sheen=0.5, sheenColor="#e8e4dc", pattern="hair"), hair, res=0.0045),
        Group("stache", mat("#B5B1AA", 0.6, sheen=0.5, pattern="hair"), stache, res=0.003, only_bone="head"),
        Group("cap", mat("#22364F", 0.7, sheen=0.3), cap, res=0.0045, only_bone="head"),
    ]


def baxter_skin_extra(B):
    return [B.arm(s, "fore", 0.80, 1) for s in "LR"]


def osei_outfit(B, P):
    """Ms. Osei, the head judge: teal blazer over a cream top, a bright scarf, big round gold-rimmed glasses,
    a natural rounded hairstyle, charcoal trousers."""
    hh, hw, hd = P["hh"], P["hw"], P["hd"]
    cy = B.chin + hh * 0.55
    L, T = B.hipj, B.T
    top = B.torso(inf=0.010, cut=["chest", "belly", "pelvis", "shoulders"]) + [waist_keep(B, L + 0.08 * T, above=True)]
    blazer = B.torso(inf=0.022, cut=["chest", "shoulders", "belly"]) + [
        RBox((0, L + 0.70 * T, P["depth"] + 0.03), (P["sw"] * 0.22, 0.5 * T, 0.05), 0.02).at("chest", 0.03, "sub")]
    for s in "LR":
        blazer += [B.arm(s, "upper", 0, 1, 0.015), B.arm(s, "fore", 0, 0.9, 0.015)]
    blazer.append(waist_keep(B, L - 0.02 * T, above=True))
    scarf = [Torus((0, B.shoulder_y + 0.01, 0.0), 0.085, 0.026, rot(-14, 0, 0)).at("chest"),
             Ellipsoid((0.045, B.shoulder_y - 0.13, P["depth"] + 0.04), (0.045, 0.14, 0.012), rot(-8, 0, -6)).at("chest", 0.02),
             Ellipsoid((0.085, B.shoulder_y - 0.10, P["depth"] + 0.03), (0.035, 0.11, 0.011), rot(-6, 0, 10)).at("chest", 0.02)]
    pants = B.torso(inf=0.008, cut=["pelvis", "belly"])
    for s in "LR":
        pants += [B.leg(s, "thigh", 0, 1, 0.012), B.leg(s, "shin", 0, 0.95, 0.012)]
    pants.append(waist_keep(B, L + 0.16 * T, above=False))
    shoes = []
    for s in "LR":
        shoes += B.foot(s, inf=0.010)
    hair = hair_cap(B, P, front=0.76, side=0.46, back=0.30, puff=1.18, k=0.05, extra=[
        Sphere((0, cy + hh * 0.26, -hd * 0.10), hh * 0.50).at("head", 0.06)])
    glasses = []
    gy = B.chin + hh * 0.46
    for s in (1, -1):
        glasses.append(Torus((s * hw * 0.19, gy, hd * 0.5 + 0.014), hh * 0.135, 0.005, rot(90, 0, 0)).at("head"))
        glasses.append(Capsule((s * hw * 0.34, gy + 0.004, hd * 0.47), (s * hw * 0.50, gy + 0.004, 0.0), 0.004).at("head"))
    glasses.append(Capsule((-hw * 0.06, gy + 0.008, hd * 0.5 + 0.018), (hw * 0.06, gy + 0.008, hd * 0.5 + 0.018), 0.004).at("head"))
    return [
        Group("top", mat("#F1E6D2", 0.8, sheen=0.3), top, res=0.0065),
        Group("blazer", mat("#1F6F78", 0.75, sheen=0.5, sheenColor="#7fd0d6"), blazer, res=0.0065),
        Group("scarf", mat("#C8327A", 0.85, sheen=0.6, sheenColor="#ff9ac8", pattern="stripes"), scarf, res=0.004, only_bone="chest"),
        Group("pants", mat("#34363c", 0.85, sheen=0.3), pants, res=0.0065),
        Group("shoes", mat("#1d1b1a", 0.35, clearcoat=0.5), shoes, res=0.006),
        Group("hair", mat("#1E1512", 0.75, sheen=0.6, sheenColor="#6a4a3a", pattern="fur"), hair, res=0.0045),
        Group("glasses", mat("#C9A04A", 0.25, metalness=0.7), glasses, res=0.0022, only_bone="head"),
    ]


def kid_outfit(colors, hair_kind):
    """A little science-fair kid: a bright tee, shorts or leggings, sneakers, and one of two hairstyles."""
    def outfit(B, P):
        hh, hw, hd = P["hh"], P["hw"], P["hd"]
        cy = B.chin + hh * 0.55
        L, T = B.hipj, B.T
        tee = B.torso(inf=0.012, cut=["chest", "shoulders", "belly", "pelvis"])
        for s in "LR":
            tee += [B.arm(s, "upper", 0, 0.75, 0.010)]
        tee.append(waist_keep(B, L + 0.06 * T, above=True))
        legs = B.torso(inf=0.008, cut=["pelvis", "belly"])
        for s in "LR":
            legs += [B.leg(s, "thigh", 0, 1, 0.010), B.leg(s, "shin", 0, 0.55 if hair_kind == "crop" else 0.95, 0.010)]
        legs.append(waist_keep(B, L + 0.16 * T, above=False))
        shoes = []
        for s in "LR":
            shoes += B.foot(s, inf=0.014)
        if hair_kind == "puffs":
            hair = hair_cap(B, P, front=0.76, side=0.44, back=0.30, puff=1.08, extra=[
                Sphere((s * hw * 0.42, cy + hh * 0.36, -hd * 0.05), hh * 0.17).at("head", 0.03) for s in (1, -1)])
        else:
            hair = hair_cap(B, P, front=0.72, side=0.48, back=0.32, puff=1.05)
        return [
            Group("tee", mat(colors[0], 0.85, sheen=0.4), tee, res=0.0055),
            Group("legs", mat(colors[1], 0.85, sheen=0.3), legs, res=0.0055),
            Group("shoes", mat(colors[2], 0.5, clearcoat=0.3), shoes, res=0.005),
            Group("hair", mat(colors[3], 0.5, sheen=0.6, sheenColor="#8a5a3a", pattern="hair"), hair, res=0.004),
        ]
    return outfit


def kid_skin_extra(B):
    return [B.arm(s, "fore", 0, 1) for s in "LR"] + [B.arm(s, "upper", 0.7, 1) for s in "LR"]


KID = dict(H=1.10, hh=0.285, hw=0.265, hd=0.255, L=0.38, sw=0.118, hpw=0.108, hx=0.056, depth=0.078,
           ua=0.16, fa=0.14, hand=0.077, ar=(0.033, 0.029, 0.026), lr=(0.046, 0.037, 0.033), foot=0.14,
           neck=0.03, neck_r=0.035, kid=1.0, belly=0.01, eye_r=0.104, eye_y=0.45, eye_x=0.20,
           nose=0.040, mouth_y=0.235, mouth_w=0.25, blush=0.5, iris="#4a2c1a", skin_extra=kid_skin_extra)


FAMILY = {
    "grace": dict(H=1.02, hh=0.285, hw=0.265, hd=0.255, L=0.34, sw=0.115, hpw=0.105, hx=0.055, depth=0.075,
                  ua=0.15, fa=0.13, hand=0.075, ar=(0.032, 0.028, 0.025), lr=(0.045, 0.036, 0.032), foot=0.13,
                  neck=0.03, neck_r=0.034, kid=1.0, belly=0.01, skin=SKIN_KID, eye_r=0.108, eye_y=0.45, eye_x=0.20,
                  nose=0.040, mouth_y=0.235, mouth_w=0.25, lashes=True, blush=0.55, iris="#5a3418",
                  outfit=grace_outfit, skin_extra=grace_skin_extra,
                  extra_bones=lambda B, P: [("pig." + n, "head", (s * P["hw"] * 0.5, B.chin + P["hh"] * 0.60, -0.02))
                                            for s, n in ((1, "L"), (-1, "R"))]),
    "blessing": dict(H=1.30, hh=0.285, hw=0.27, hd=0.26, L=0.50, sw=0.14, hpw=0.125, hx=0.065, depth=0.095,
                     ua=0.20, fa=0.17, hand=0.085, ar=(0.040, 0.034, 0.029), lr=(0.058, 0.045, 0.038), foot=0.16,
                     neck=0.035, neck_r=0.040, kid=0.8, belly=0.02, skin=SKIN_KID, eye_r=0.088, eye_y=0.45,
                     nose=0.045, mouth_y=0.225, blush=0.4, iris="#3d2414",
                     outfit=blessing_outfit),
    "eternity": dict(H=1.62, hh=0.27, hw=0.235, hd=0.245, L=0.76, sw=0.165, hpw=0.12, hx=0.07, depth=0.085,
                     ua=0.28, fa=0.25, hand=0.10, ar=(0.040, 0.034, 0.028), lr=(0.060, 0.046, 0.036), foot=0.22,
                     neck=0.065, neck_r=0.042, kid=0.3, skin=SKIN_KID, eye_r=0.076, eye_y=0.47, jaw=0.29, jaw_h=0.20, chin=0.065,
                     nose=0.05, mouth_y=0.225, blush=0.2, iris="#3d2414", arm_angle=40,
                     outfit=eternity_outfit, skin_extra=eternity_skin_extra),
    "dad": dict(H=1.82, hh=0.275, hw=0.245, hd=0.26, L=0.82, sw=0.215, hpw=0.155, hx=0.085, depth=0.125,
                ua=0.30, fa=0.27, hand=0.11, ar=(0.055, 0.046, 0.036), lr=(0.080, 0.060, 0.046), foot=0.25,
                neck=0.07, neck_r=0.058, kid=0.0, belly=0.02, eye_r=0.066, eye_y=0.49, jaw=0.36, jaw_h=0.21, chin=0.08, nose=0.060,
                mouth_y=0.235, blush=0.1, iris="#2e1c10", arm_angle=38,
                outfit=dad_outfit, skin_extra=dad_skin_extra),
    "mom": dict(H=1.68, hh=0.27, hw=0.232, hd=0.25, L=0.79, sw=0.17, hpw=0.145, hx=0.075, depth=0.10,
                ua=0.27, fa=0.24, hand=0.095, ar=(0.042, 0.035, 0.029), lr=(0.068, 0.050, 0.038), foot=0.22,
                neck=0.07, neck_r=0.045, kid=0.1, eye_r=0.074, eye_y=0.47, jaw=0.27, jaw_h=0.19, chin=0.06, nose=0.046, mouth_y=0.23,
                lashes=True, blush=0.3, iris="#3a2212", lip="#9c4450", arm_angle=40,
                outfit=mom_outfit),
    # S01E02 guests
    "baxter": dict(H=1.76, hh=0.27, hw=0.25, hd=0.265, L=0.80, sw=0.21, hpw=0.16, hx=0.085, depth=0.14,
                   ua=0.29, fa=0.26, hand=0.11, ar=(0.056, 0.047, 0.037), lr=(0.080, 0.060, 0.046), foot=0.25,
                   neck=0.06, neck_r=0.058, kid=0.0, belly=0.05, skin="#DDAA86", eye_r=0.062, eye_y=0.48, jaw=0.36, jaw_h=0.21,
                   chin=0.08, nose=0.064, mouth_y=0.235, blush=0.25, iris="#4a6a7a", brow="#9a968e", arm_angle=38,
                   outfit=baxter_outfit, skin_extra=baxter_skin_extra),
    "osei": dict(H=1.70, hh=0.27, hw=0.236, hd=0.25, L=0.79, sw=0.17, hpw=0.15, hx=0.075, depth=0.10,
                 ua=0.27, fa=0.24, hand=0.095, ar=(0.042, 0.035, 0.029), lr=(0.068, 0.050, 0.038), foot=0.22,
                 neck=0.07, neck_r=0.045, kid=0.1, skin="#7C4B31", eye_r=0.076, eye_y=0.47, jaw=0.27, jaw_h=0.19, chin=0.06,
                 nose=0.048, mouth_y=0.23, lashes=True, blush=0.2, iris="#2a170c", lip="#7a3a3a", brow="#1E1512", arm_angle=40,
                 outfit=osei_outfit),
    "kid1": dict(KID, skin="#E8BE98", iris="#3b6a8a", brow="#6a3e22", lashes=True,
                 outfit=kid_outfit(("#E5484D", "#3A5BA0", "#f4f1ea", "#7a4626"), "puffs")),
    "kid2": dict(KID, H=1.14, skin="#9A6444", brow="#1a1210",
                 outfit=kid_outfit(("#3FAE6A", "#2c2f38", "#F2C230", "#1a1210"), "crop")),
}


def build(names, out_dir):
    for n in names:
        print("building", n)
        ch, _ = build_human(n, FAMILY[n])
        ch.save(out_dir)


if __name__ == "__main__":
    import sys
    build(sys.argv[1:] or list(FAMILY), "../web/assets/chars")
