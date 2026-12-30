"""Animals: Truth the puppy and Selah the lamb (more join for the Margins).

Four-legged animals share one skeleton: hips, spine, chest, neck, head, two ears,
a two-part tail and three bones per leg. Faces use the same eyes and painted
decal as the humans."""
import numpy as np

from sdf import Capsule, Character, Ellipsoid, Group, RBox, Sphere, Torus, rot
from humans import mat, surface_z


def quad_bones(ch, J):
    par = {"hips": None, "spine": "hips", "chest": "spine", "neck": "chest", "head": "neck",
           "ear.L": "head", "ear.R": "head", "tail1": "hips", "tail2": "tail1"}
    for s in "LR":
        par.update({"fleg." + s: "chest", "fleg2." + s: "fleg." + s, "fpaw." + s: "fleg2." + s,
                    "bleg." + s: "hips", "bleg2." + s: "bleg." + s, "bpaw." + s: "bleg2." + s})
    order = ["hips", "spine", "chest", "neck", "head", "ear.L", "ear.R", "tail1", "tail2"]
    for s in "LR":
        order += ["fleg." + s, "fleg2." + s, "fpaw." + s, "bleg." + s, "bleg2." + s, "bpaw." + s]
    for n in order:
        ch.bone(n, par[n], J[n])


def face_meta(hs, head_c, er, ex, ey, mouth_y, iris, lid, rect, brow=None, blush=0.2, mouth_w=0.05, lashes=False):
    eyes = []
    for sx in (1, -1):
        fz = surface_z(hs, sx * ex, ey, z0=head_c[2] - 0.2, z1=head_c[2] + 0.35)
        ez = fz - er * 0.5
        eyes.append([sx * ex, ey, ez])
        hs.append(Ellipsoid((sx * ex, ey, ez), (er * 1.04, er * 1.16, er * 1.04)).at("head", 0.01, "sub"))
    return eyes, {"eyes": eyes, "eyeR": er, "iris": iris, "lid": lid, "rect": rect, "mouth": [0, mouth_y],
                  "mouthW": mouth_w, "browY": ey + er * 1.5, "browColor": brow, "browW": er * 1.2,
                  "lashes": lashes, "blush": blush, "skin": lid, "lip": "#5a2a2a", "animal": True}


def truth():
    """Truth: a small golden puppy, one ear up and one flopped, red collar with a brass scroll tag."""
    ch = Character("truth")
    J = {"hips": (0, 0.20, -0.10), "spine": (0, 0.205, -0.02), "chest": (0, 0.21, 0.07), "neck": (0, 0.25, 0.12),
         "head": (0, 0.31, 0.15), "ear.L": (0.065, 0.42, 0.14), "ear.R": (-0.07, 0.40, 0.14),
         "tail1": (0, 0.23, -0.17), "tail2": (0, 0.29, -0.22)}
    for sx, s in ((1, "L"), (-1, "R")):
        J.update({"fleg." + s: (sx * 0.055, 0.17, 0.09), "fleg2." + s: (sx * 0.058, 0.095, 0.10),
                  "fpaw." + s: (sx * 0.058, 0.03, 0.105), "bleg." + s: (sx * 0.06, 0.18, -0.12),
                  "bleg2." + s: (sx * 0.062, 0.10, -0.10), "bpaw." + s: (sx * 0.06, 0.03, -0.125)})
    quad_bones(ch, J)
    gold, cream = "#E3A94B", "#F4D9A6"
    hc = np.array([0, 0.375, 0.16])
    head = [Ellipsoid(hc, (0.112, 0.10, 0.10)).at("head"),
            Sphere((0.055, 0.345, 0.205), 0.05).at("head", 0.04), Sphere((-0.055, 0.345, 0.205), 0.05).at("head", 0.04)]
    muzzle = [Ellipsoid((0, 0.333, 0.243), (0.066, 0.047, 0.056)).at("head", 0.035)]
    hs = head + muzzle
    eyes, face = face_meta(hs, hc, 0.033, 0.046, 0.39, 0.312, "#3a2210", gold,
                           (-0.09, 0.28, 0.09, 0.46), brow=None, blush=0.25, mouth_w=0.05)
    body = [Ellipsoid((0, 0.205, -0.07), (0.075, 0.075, 0.09)).at("hips", 0.04),
            Ellipsoid((0, 0.215, 0.05), (0.08, 0.085, 0.085)).at("chest", 0.05),
            Capsule(J["neck"], (0, 0.31, 0.15), 0.055).at("neck", 0.04)]
    for s in "LR":
        body += [Capsule(J["fleg." + s], J["fleg2." + s], 0.03, 0.024).at("fleg." + s, 0.03),
                 Capsule(J["fleg2." + s], J["fpaw." + s], 0.024, 0.022).at("fleg2." + s, 0.015),
                 Capsule(J["bleg." + s], J["bleg2." + s], 0.04, 0.026).at("bleg." + s, 0.035),
                 Capsule(J["bleg2." + s], J["bpaw." + s], 0.026, 0.022).at("bleg2." + s, 0.015)]
    body += [Capsule(J["tail1"], J["tail2"], 0.018, 0.016).at("tail1", 0.02),
             Capsule(J["tail2"], (0, 0.33, -0.235), 0.016, 0.012).at("tail2", 0.01)]
    paws = []
    for s in "LR":
        for k in ("fpaw.", "bpaw."):
            p = np.array(J[k + s])
            paws.append(Ellipsoid(p + [0, -0.008, 0.018], (0.03, 0.022, 0.038)).at(k + s, 0.01))
    # chest blaze and muzzle in cream
    blaze = [Ellipsoid((0, 0.20, 0.115), (0.045, 0.06, 0.03)).at("chest", 0.02),
             Ellipsoid((0, 0.325, 0.25), (0.05, 0.036, 0.05)).at("head", 0.02)]
    ears = [Ellipsoid((0.07, 0.455, 0.135), (0.028, 0.055, 0.012), rot(0, -15, -18)).at("ear.L", 0.01),
            Sphere((0.07, 0.425, 0.14), 0.02).at("ear.L", 0.02),
            # the flopped ear hangs beside the face
            Ellipsoid((-0.112, 0.36, 0.14), (0.016, 0.058, 0.034), rot(0, 0, -12)).at("ear.R", 0.01),
            Sphere((-0.085, 0.405, 0.14), 0.024).at("ear.R", 0.02)]
    nose = [Ellipsoid((0, 0.355, 0.297), (0.019, 0.013, 0.012)).at("head", 0.004)]
    collar = [Torus((0, 0.265, 0.125), 0.052, 0.009, rot(-55, 0, 0)).at("neck")]
    tag = [Capsule((-0.012, 0.215, 0.168), (0.012, 0.215, 0.168), 0.008).at("neck")]
    fur_head = [x for x in hs if x not in muzzle]
    ch.add(Group("fur", mat(gold, 0.75, sheen=0.9, sheenColor="#ffe2a8", pattern="fur"), fur_head + body,
                 res=0.0035, weights_sigma=0.015))
    snout = [Ellipsoid((0, 0.333, 0.245), (0.068, 0.049, 0.057)).at("head", 0.0)]
    ch.add(Group("snout", mat(cream, 0.8, sheen=0.9, sheenColor="#ffffff"), snout, res=0.003,
                 decal={"rect": face["rect"], "minz": 0.2, "bone": "head", "lift": 0.0006}, only_bone="head"))
    ch.add(Group("cream", mat(cream, 0.8, sheen=0.9, sheenColor="#ffffff"), blaze[:1] + paws, res=0.0035))
    ch.add(Group("ears", mat("#c98a35", 0.75, sheen=0.9, sheenColor="#ffd890"), ears, res=0.003))
    ch.add(Group("nose", mat("#1c1412", 0.25, clearcoat=1.0), nose, res=0.002, only_bone="head"))
    ch.add(Group("collar", mat("#C8302F", 0.45), collar, res=0.003, only_bone="neck"))
    ch.add(Group("tag", mat("#C9A24B", 0.25, metalness=0.9), tag, res=0.0025, only_bone="neck"))
    ch.extra = {"height": 0.48, "quad": True, "face": face, "headTop": 0.47, "eyeLine": 0.39, "chin": 0.29}
    return ch


def selah():
    """Selah: a small lamb whose wool glows softly, pearl at the core with a honey-gold rim."""
    ch = Character("selah")
    J = {"hips": (0, 0.30, -0.13), "spine": (0, 0.31, -0.03), "chest": (0, 0.32, 0.08), "neck": (0, 0.36, 0.14),
         "head": (0, 0.42, 0.18), "ear.L": (0.07, 0.50, 0.17), "ear.R": (-0.07, 0.50, 0.17),
         "tail1": (0, 0.34, -0.22), "tail2": (0, 0.33, -0.26)}
    for sx, s in ((1, "L"), (-1, "R")):
        J.update({"fleg." + s: (sx * 0.06, 0.25, 0.09), "fleg2." + s: (sx * 0.06, 0.14, 0.10),
                  "fpaw." + s: (sx * 0.06, 0.03, 0.10), "bleg." + s: (sx * 0.065, 0.26, -0.15),
                  "bleg2." + s: (sx * 0.065, 0.14, -0.15), "bpaw." + s: (sx * 0.065, 0.03, -0.16)})
    quad_bones(ch, J)
    hc = np.array([0, 0.475, 0.21])
    face_sh = [Ellipsoid(hc, (0.075, 0.085, 0.085)).at("head"),
               Ellipsoid((0, 0.44, 0.27), (0.05, 0.05, 0.055)).at("head", 0.04)]
    hs = list(face_sh)
    eyes, face = face_meta(hs, hc, 0.028, 0.04, 0.488, 0.418, "#2a1a10", "#F7E8D0",
                           (-0.075, 0.38, 0.075, 0.56), brow=None, blush=0.3, mouth_w=0.035, lashes=True)
    legs = []
    for s in "LR":
        legs += [Capsule(J["fleg2." + s], J["fpaw." + s], 0.023, 0.021).at("fleg2." + s, 0.012),
                 Capsule(J["bleg2." + s], J["bpaw." + s], 0.023, 0.021).at("bleg2." + s, 0.012),
                 Capsule(J["fleg." + s], J["fleg2." + s], 0.027, 0.023).at("fleg." + s, 0.012),
                 Capsule(J["bleg." + s], J["bleg2." + s], 0.03, 0.023).at("bleg." + s, 0.012)]
    hooves = []
    for s in "LR":
        for k in ("fpaw.", "bpaw."):
            p = np.array(J[k + s])
            hooves.append(Ellipsoid(p + [0, -0.012, 0.008], (0.025, 0.018, 0.028)).at(k + s, 0.005))
    ears = [Ellipsoid((sx * 0.095, 0.50, 0.18), (0.045, 0.014, 0.022), rot(0, 0, sx * -20)).at("ear." + s, 0.01)
            for sx, s in ((1, "L"), (-1, "R"))]
    # wool: a cloud of soft lumps over body, neck and the crown of the head
    rng = np.random.default_rng(3)
    wool = [Ellipsoid((0, 0.32, -0.03), (0.105, 0.095, 0.15)).at("spine", 0.0),
            Ellipsoid((0, 0.335, 0.07), (0.10, 0.10, 0.09)).at("chest", 0.05),
            Ellipsoid((0, 0.31, -0.12), (0.10, 0.09, 0.08)).at("hips", 0.05)]
    for _ in range(46):
        u = rng.uniform(0, 2 * np.pi)
        v = rng.uniform(-0.25, 1.0) * np.pi / 2
        zc = rng.uniform(-0.16, 0.12)
        p = np.array([np.cos(u) * np.cos(v) * 0.10, 0.32 + np.sin(v) * 0.095, zc])
        bone = "chest" if zc > 0.04 else ("hips" if zc < -0.08 else "spine")
        wool.append(Sphere(p, rng.uniform(0.035, 0.05)).at(bone, 0.02))
    for i in range(9):
        a = i / 9 * 2 * np.pi
        wool.append(Sphere((np.cos(a) * 0.05, 0.545 + np.sin(a) * 0.02, 0.17 + np.sin(a) * 0.04), 0.03).at("head", 0.015))
    wool.append(Sphere((0, 0.36, -0.24), 0.035).at("tail1", 0.02))
    for s in "LR":
        wool.append(Sphere(np.array(J["fleg." + s]) + [0, -0.03, 0], 0.042).at("fleg." + s, 0.02))
        wool.append(Sphere(np.array(J["bleg." + s]) + [0, -0.035, 0], 0.047).at("bleg." + s, 0.02))
    ch.add(Group("face", mat("#F7E8D0", 0.7, sheen=0.8, sheenColor="#fff4d8"), hs + legs, res=0.003,
                 decal={"rect": face["rect"], "minz": 0.2, "bone": "head"}, weights_sigma=0.012))
    ch.add(Group("wool", mat("#FFF8EC", 0.9, sheen=1.0, sheenColor="#F2C14E", glow="#F2C14E"), wool, res=0.0045))
    ch.add(Group("ears", mat("#F2D9B8", 0.7, sheen=0.8), ears, res=0.003))
    ch.add(Group("hooves", mat("#8a6a50", 0.4), hooves, res=0.003))
    ch.add(Group("nose", mat("#c9897a", 0.5), [Ellipsoid((0, 0.452, 0.322), (0.012, 0.008, 0.006)).at("head")], res=0.002, only_bone="head"))
    ch.extra = {"height": 0.58, "quad": True, "face": face, "headTop": 0.57, "eyeLine": 0.488, "chin": 0.40, "glow": True}
    return ch


if __name__ == "__main__":
    import sys
    want = sys.argv[1:] or ["truth", "selah"]
    for n in want:
        print("building", n)
        globals()[n]().save("../web/assets/chars")
