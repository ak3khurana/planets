"""Signed-distance modeling kit: build smooth, rounded characters from simple shapes,
turn them into skinned triangle meshes, and save them for the three.js renderer.

A character is a list of groups (one per material: skin, hair, shirt...). Each group is
a list of shapes joined with smooth blends. Every shape names the bone that moves it;
skin weights come from how close each vertex is to each bone's shapes.

Units are meters. Y is up and characters face +Z."""
import json
import os
import struct

import numpy as np
from skimage.measure import marching_cubes


def _v(x):
    return np.asarray(x, dtype=np.float64)


def rot(x=0.0, y=0.0, z=0.0):
    """Rotation matrix from Euler angles in degrees (applied X, then Y, then Z)."""
    x, y, z = np.radians([x, y, z])
    rx = np.array([[1, 0, 0], [0, np.cos(x), -np.sin(x)], [0, np.sin(x), np.cos(x)]])
    ry = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]])
    rz = np.array([[np.cos(z), -np.sin(z), 0], [np.sin(z), np.cos(z), 0], [0, 0, 1]])
    return rz @ ry @ rx


def mirror(p):
    p = list(p)
    return [-p[0], p[1], p[2]]


# ---------------------------------------------------------------- shapes
class Shape:
    bone = None
    k = 0.0
    mode = "add"
    flow = None     # hair: which way the strands run here (see Group.flows)

    def at(self, bone, k=0.0, mode="add"):
        self.bone, self.k, self.mode = bone, k, mode
        return self

    def fl(self, kind, *args):
        """Strand direction for hair shading: ("axis",) along a capsule, ("pole", P) away from a point,
        ("swirl", c, axis) around an axis (buns), ("vec", v) one direction, ("fn", f) any function of the points."""
        self.flow = (kind,) + args
        return self

    def flow_at(self, p):
        kind, *a = self.flow
        if kind == "axis":
            return np.broadcast_to(self.b - self.a, p.shape)
        if kind == "pole":
            return p - _v(a[0])
        if kind == "swirl":
            return np.cross(_v(a[1]), p - _v(a[0]))
        if kind == "vec":
            return np.broadcast_to(_v(a[0]), p.shape)
        return a[0](p)

    def local(self, p):
        q = p - self.c
        return q @ self.R if self.R is not None else q


class Field(Shape):
    """Any distance-like function of the points, inside a bounding box (hair shells, hairline cuts)."""

    def __init__(self, fn, lo, hi):
        self.fn, self.lo, self.hi, self.R = fn, _v(lo), _v(hi), None

    def d(self, p):
        return self.fn(p)

    def box(self):
        return self.lo, self.hi


class Sphere(Shape):
    def __init__(self, c, r):
        self.c, self.r, self.R = _v(c), r, None

    def d(self, p):
        return np.linalg.norm(p - self.c, axis=1) - self.r

    def box(self):
        return self.c - self.r, self.c + self.r


class Ellipsoid(Shape):
    def __init__(self, c, radii, R=None):
        self.c, self.rad, self.R = _v(c), _v(radii), R

    def d(self, p):
        q = self.local(p)
        k0 = np.linalg.norm(q / self.rad, axis=1)
        k1 = np.linalg.norm(q / (self.rad * self.rad), axis=1)
        return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)

    def box(self):
        m = self.rad.max()
        return self.c - m, self.c + m


class Capsule(Shape):
    """A tapered capsule (round cone) from a (radius ra) to b (radius rb)."""

    def __init__(self, a, b, ra, rb=None):
        self.a, self.b, self.ra = _v(a), _v(b), ra
        self.rb = ra if rb is None else rb
        self.R = None

    def d(self, p):
        a, b, r1, r2 = self.a, self.b, self.ra, self.rb
        ba = b - a
        l2 = ba @ ba
        rr = r1 - r2
        a2 = l2 - rr * rr
        il2 = 1.0 / l2
        pa = p - a
        y = pa @ ba
        z = y - l2
        xv = pa * l2 - np.outer(y, ba)
        x2 = np.einsum("ij,ij->i", xv, xv)
        y2 = y * y * l2
        z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        d1 = np.sqrt(x2 + z2) * il2 - r2
        d2 = np.sqrt(x2 + y2) * il2 - r1
        d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
        return np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))

    def box(self):
        r = max(self.ra, self.rb)
        return np.minimum(self.a, self.b) - r, np.maximum(self.a, self.b) + r


class RBox(Shape):
    def __init__(self, c, half, r, R=None):
        self.c, self.h, self.r, self.R = _v(c), _v(half), r, R

    def d(self, p):
        q = np.abs(self.local(p)) - (self.h - self.r)
        return (np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - self.r)

    def box(self):
        m = np.linalg.norm(self.h)
        return self.c - m, self.c + m


class Torus(Shape):
    """Ring lying in the local XZ plane."""

    def __init__(self, c, R_major, r_minor, R=None):
        self.c, self.Rm, self.rm, self.R = _v(c), R_major, r_minor, R

    def d(self, p):
        q = self.local(p)
        a = np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2) - self.Rm
        return np.sqrt(a * a + q[:, 1] ** 2) - self.rm

    def box(self):
        m = self.Rm + self.rm
        return self.c - m, self.c + m


def smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


# ---------------------------------------------------------------- groups
class Group:
    """One material region of a character, made of shapes blended together."""

    def __init__(self, name, mat, shapes, res=0.006, weights_sigma=0.025, decal=None, only_bone=None, budget=None, hair=False,
                 skin=None):
        self.name, self.mat, self.shapes, self.res = name, mat, shapes, res
        self.skin = skin            # hair: the skin group, to measure how thin the hair is at its edges (fades)
        self.hair = hair            # save strand directions and crevice shading for the hair shader
        # most triangles to keep after simplifying (the face keeps more for smooth close-ups)
        self.budget = budget or (22000 if decal else 7000)
        self.sigma = weights_sigma
        self.decal = decal          # dict: rect=(x0,y0,x1,y1) in model space, minz, bone
        self.only_bone = only_bone  # force every vertex onto one bone

    def sdf(self, p):
        d = None
        for s in self.shapes:
            v = s.d(p)
            if d is None:
                d = v
            elif s.mode == "add":
                d = smin(d, v, s.k)
            elif s.mode == "sub":
                d = smax(d, -v, s.k)
            elif s.mode == "int":
                d = smax(d, v, s.k)
        return d

    def bounds(self):
        lo = np.full(3, np.inf)
        hi = np.full(3, -np.inf)
        for s in self.shapes:
            if s.mode != "add":
                continue
            a, b = s.box()
            lo = np.minimum(lo, a)
            hi = np.maximum(hi, b)
        pad = 3 * self.res + max(s.k for s in self.shapes)
        return lo - pad, hi + pad

    def mesh(self):
        lo, hi = self.bounds()
        h = self.res
        n = np.ceil((hi - lo) / h).astype(int) + 1
        xs, ys, zs = (lo[i] + np.arange(n[i]) * h for i in range(3))
        out = np.empty(tuple(n), dtype=np.float32)
        # evaluate in slabs to bound memory
        X, Y = np.meshgrid(xs, ys, indexing="ij")
        for k, z in enumerate(zs):
            pts = np.stack([X.ravel(), Y.ravel(), np.full(X.size, z)], axis=1)
            out[:, :, k] = self.sdf(pts).reshape(X.shape)
        verts, faces, _, _ = marching_cubes(out, level=0.0, spacing=(h, h, h), allow_degenerate=False)
        verts = verts + lo
        if len(faces) > self.budget:
            import fast_simplification
            verts, faces = fast_simplification.simplify(verts.astype(np.float32), faces.astype(np.int64),
                                                        target_reduction=1 - self.budget / len(faces), agg=5)
            verts = verts.astype(np.float64)
            # pull the simplified vertices back onto the true surface
            for _ in range(2):
                e = h * 0.5
                g = np.zeros_like(verts)
                for i in range(3):
                    d = np.zeros(3)
                    d[i] = e
                    g[:, i] = (self.sdf(verts + d) - self.sdf(verts - d)) / (2 * e)
                gn = np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
                verts = verts - (self.sdf(verts)[:, None]) * g / gn ** 2
        e = h * 0.5
        nrm = np.zeros_like(verts)
        for i in range(3):
            d = np.zeros(3)
            d[i] = e
            nrm[:, i] = self.sdf(verts + d) - self.sdf(verts - d)
        nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
        # make the winding agree with the outward normals
        f = faces
        fn = np.cross(verts[f[:, 1]] - verts[f[:, 0]], verts[f[:, 2]] - verts[f[:, 0]])
        if np.einsum("ij,ij->i", fn, nrm[f[:, 0]]).mean() < 0:
            faces = faces[:, ::-1].copy()
        return verts.astype(np.float32), nrm.astype(np.float32), faces.astype(np.uint32)

    def flows(self, verts, nrm, sigma=0.006):
        """Per-vertex strand direction (blended from the nearby shapes' flows, laid flat on the surface)
        and crevice shading (1 in the open, toward 0 deep between locks)."""
        p = verts.astype(np.float64)
        n = nrm.astype(np.float64)
        src = [s for s in self.shapes if s.mode == "add" and s.flow is not None]
        if not src:
            src = []
        D = np.stack([np.abs(s.d(p)) for s in src], axis=1) if src else None
        acc = np.zeros_like(p)
        if src:
            W = np.exp(-(D - D.min(axis=1, keepdims=True)) / sigma)
            for i, s in enumerate(src):
                f = np.array(s.flow_at(p), dtype=np.float64)
                f = f / np.maximum(np.linalg.norm(f, axis=1, keepdims=True), 1e-9)
                acc += f * W[:, i:i + 1]
        # flat on the surface; where the flows cancel or run along the normal, fall back to "down"
        acc -= n * np.einsum("ij,ij->i", acc, n)[:, None]
        bad = np.linalg.norm(acc, axis=1) < 1e-3
        if bad.any():
            dn = np.array([0.0, -1.0, 0.0])
            alt = dn - n[bad] * (n[bad] @ dn)[:, None]
            alt[np.linalg.norm(alt, axis=1) < 1e-6] = [0, 0, 1]
            acc[bad] = alt
        acc /= np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-9)
        ao = np.ones(len(p))
        for e in (0.003, 0.007, 0.012):
            ao *= np.clip(self.sdf(p + n * e) / e, 0.0, 1.0) ** 0.5
        # how far the hair stands off the skin, on the base shell only (locks and bangs never fade)
        depth = np.ones(len(p))
        if self.skin is not None and src:
            near = np.argmin(D, axis=1)
            shell = np.array([type(s).__name__ == "Field" for s in src])[near]
            depth[shell] = self.skin.sdf(p[shell])
        return acc.astype(np.float32), ao.astype(np.float32), depth.astype(np.float32)

    def weights(self, verts, bone_index):
        if self.only_bone:
            idx = np.zeros((len(verts), 4), np.uint16)
            idx[:, 0] = bone_index[self.only_bone]
            w = np.zeros((len(verts), 4), np.float32)
            w[:, 0] = 1
            return idx, w
        bones = []
        dists = []
        p = verts.astype(np.float64)
        per_bone = {}
        for s in self.shapes:
            if s.mode != "add" or s.bone is None:
                continue
            dv = np.abs(s.d(p))
            per_bone[s.bone] = np.minimum(per_bone[s.bone], dv) if s.bone in per_bone else dv
        for b, dv in per_bone.items():
            bones.append(bone_index[b])
            dists.append(dv)
        D = np.stack(dists, axis=1)
        W = np.exp(-(D - D.min(axis=1, keepdims=True)) / self.sigma)
        order = np.argsort(-W, axis=1)[:, :4]
        Wt = np.take_along_axis(W, order, axis=1)
        Wt[Wt < 0.02] = 0
        Wt /= Wt.sum(axis=1, keepdims=True)
        bi = np.array(bones, dtype=np.uint16)[order]
        if bi.shape[1] < 4:
            pad = 4 - bi.shape[1]
            bi = np.pad(bi, ((0, 0), (0, pad)))
            Wt = np.pad(Wt, ((0, 0), (0, pad)))
        return bi.astype(np.uint16), Wt.astype(np.float32)


# ---------------------------------------------------------------- character
class Character:
    def __init__(self, name):
        self.name = name
        self.bones = []      # (name, parent, pos)
        self.groups = []
        self.extra = {}

    def bone(self, name, parent, pos):
        self.bones.append((name, parent, [float(x) for x in pos]))

    def add(self, group):
        self.groups.append(group)
        return group

    def save(self, out_dir):
        os.makedirs(out_dir, exist_ok=True)
        bone_index = {b[0]: i for i, b in enumerate(self.bones)}
        blob = bytearray()
        meta_groups = []

        def put(arr):
            off = len(blob)
            blob.extend(arr.tobytes())
            while len(blob) % 4:
                blob.append(0)
            return off

        for g in self.groups:
            v, n, f = g.mesh()
            bi, bw = g.weights(v, bone_index)
            entry = {"name": g.name, "mat": g.mat, "count": int(len(v)), "tris": int(len(f)),
                     "position": put(v), "normal": put(n), "skinIndex": put(bi), "skinWeight": put(bw),
                     "index": put(f.ravel())}
            if g.hair:
                ht, hao, hd = g.flows(v, n)
                entry["hairT"] = put(ht)
                entry["hairAO"] = put(np.stack([hao, hd], axis=1).astype(np.float32))
            meta_groups.append(entry)
            if g.decal:
                dv, dn, duv, df = _decal(v, n, f, g.decal)
                di = np.zeros((len(dv), 4), np.uint16)
                di[:, 0] = bone_index[g.decal["bone"]]
                dw = np.zeros((len(dv), 4), np.float32)
                dw[:, 0] = 1
                meta_groups.append({"name": g.name + "_decal", "decal": True, "mat": {"decal": True},
                                    "count": int(len(dv)), "tris": int(len(df)),
                                    "position": put(dv), "normal": put(dn), "uv": put(duv),
                                    "skinIndex": put(di), "skinWeight": put(dw), "index": put(df.ravel())})
            print(f"  {self.name}/{g.name}: {len(v)} verts, {len(f)} tris")
        meta = {"name": self.name, "bones": [{"name": b[0], "parent": b[1], "pos": b[2]} for b in self.bones],
                "groups": meta_groups, **self.extra}
        with open(os.path.join(out_dir, self.name + ".bin"), "wb") as fh:
            fh.write(blob)
        with open(os.path.join(out_dir, self.name + ".json"), "w") as fh:
            json.dump(meta, fh, indent=1)


def _decal(v, n, f, spec):
    """Copy the front of the face as a thin shell with planar UVs, for painted features."""
    x0, y0, x1, y1 = spec["rect"]
    zc = spec.get("minz", -1e9)
    ok = (v[:, 0] >= x0) & (v[:, 0] <= x1) & (v[:, 1] >= y0) & (v[:, 1] <= y1) & (n[:, 2] > 0.12) & (v[:, 2] > zc)
    fm = ok[f].all(axis=1)
    ff = f[fm]
    used = np.unique(ff)
    remap = -np.ones(len(v), np.int64)
    remap[used] = np.arange(len(used))
    dv = v[used] + n[used] * spec.get("lift", 0.0007)
    dn = n[used]
    uv = np.stack([(dv[:, 0] - x0) / (x1 - x0), (dv[:, 1] - y0) / (y1 - y0)], axis=1).astype(np.float32)
    return dv.astype(np.float32), dn.astype(np.float32), uv, remap[ff].astype(np.uint32)
