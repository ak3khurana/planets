"""Camera: an automatic shot planner plus per-frame framing.

Each scene gets a list of shots (wide / medium / close-up / two-shot / group /
fixed set position). Shots change on line boundaries the way an editor cuts a
cartoon: establishing wide, then mostly medium shots of whoever speaks, close-ups
for emotional or punchy lines, two-shots for exchanges, quick reaction cutaways,
and a re-establishing wide every so often. Inside a shot the camera breathes: a
slow push-in, a little drift, and smooth tracking when people walk."""
import math

import numpy as np

from . import rig
from .acting import CRITS, HUMANS, OFFSCREEN, char_height
from .kit import clamp, lerp, noise

W, H, FPS = 1280, 720, 24
EMO = {"sad", "cry", "scared", "awe", "angry", "sorry", "tender", "surprised", "worried", "whisper", "frustrated"}


def head_y_frac(who):
    """Fraction of height from the feet to the centre of the head."""
    if who in HUMANS:
        hx, hy = rig.head_center(who)
        return -hy / rig.height(who)
    return {"truth": 0.78, "selah": 0.82, "drakon": 0.92, "echo": 0.82, "eb": 0.78, "kami": 0.6}.get(who, 0.85)


def head_r(who):
    if who in HUMANS:
        return rig.SPEC[who]["hr"]
    return {"truth": 40, "selah": 48, "drakon": 120, "echo": 32, "eb": 80, "kami": 22, "doubt": 40, "fear": 40,
            "pride": 40}.get(who, 40)


class Stage:
    """Geometry of a set: floor and depth -> world positions and scale."""

    def __init__(self, floor_y=1000.0, depth=160.0, zscale=0.25, bounds=None, fixed=None, char_scale=1.0):
        self.char_scale = char_scale
        self.floor_y = floor_y
        self.depth = depth
        self.zscale = zscale
        self.bounds = bounds          # (x0, y0, x1, y1) world rect the background covers
        self.fixed = fixed            # (cx, cy, zoom): non-stage sets keep a fixed camera

    def place(self, x, z):
        return x, self.floor_y - z * self.depth, self.char_scale * (1.0 - self.zscale * z)


def _box(stage, who, x, z, part="full"):
    fx, fy, s = stage.place(x, z)
    Hh = char_height(who) * s
    hy = fy - Hh * head_y_frac(who)
    hr = head_r(who) * s
    if part == "full":
        return (fx - Hh * 0.32 - 30, fy - Hh - 20, fx + Hh * 0.32 + 30, fy + 10)
    if part == "med":
        top = hy - hr * 2.05
        bot = fy - Hh * (0.42 if who in HUMANS else 0.0)
        return (fx - Hh * 0.28, top, fx + Hh * 0.28, bot)
    if part == "close":
        return (fx - hr * 1.7, hy - hr * 2.05, fx + hr * 1.7, hy + hr * 1.9)
    raise ValueError(part)


def _fit(box, fill=0.86, aspect=W / H):
    x0, y0, x1, y1 = box
    bw, bh = max(x1 - x0, 1), max(y1 - y0, 1)
    zoom = min(W * fill / bw, H * fill / bh)
    return (x0 + x1) / 2, (y0 + y1) / 2, zoom


def _union(boxes):
    return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))


def parse(kind):
    if kind is None:
        return None
    if ":" in kind:
        k, rest = kind.split(":", 1)
        return (k, tuple(rest.split(",")))
    return (kind, ())


def plan_scene(sc, says, shot_events, cast_names):
    """Return [(t, spec)] shot changes for one scene. spec = (kind, subjects)."""
    t0, t1 = sc["t0"], sc["t1"]
    out = []
    default = parse(sc.get("cam")) or ("wide", ())
    out.append((t0, default))
    if default[0] in ("set", "fixed"):
        # fixed-camera set: only explicit shots change it
        for se in shot_events:
            out.append((se["t"], parse(se["kind"])))
        out.sort(key=lambda a: a[0])
        return out
    explicit = sorted([(se["t"], parse(se["kind"])) for se in shot_events], key=lambda a: a[0])
    last_spec = default
    last_cut = t0
    last_wide = t0
    n_lines = 0
    manual_until = -1
    for i, s in enumerate(says):
        # explicit shot events that happen before this line
        while explicit and explicit[0][0] <= s["t0"] + 0.01:
            te, sp = explicit.pop(0)
            if sp[0] == "auto":
                manual_until = -1
            else:
                out.append((te, sp))
                last_spec, last_cut = sp, te
                manual_until = 1e9
        if manual_until > s["t0"] and not s["shot"]:
            continue
        who = s["who"]
        visible = who in cast_names and who not in OFFSCREEN
        spec = None
        if s["shot"] == "keep":
            continue
        if s["shot"]:
            p = parse(s["shot"])
            if p[0] in ("close", "med", "push") and not p[1]:
                p = (p[0], (who,))
            if p[0] == "two" and len(p[1]) == 1:
                p = ("two", (who, p[1][0]))
            spec = p
        elif not visible:
            if last_spec[0] in ("close", "med") and s["t0"] - last_cut < 6:
                spec = last_spec
            else:
                spec = ("wide", ())
        else:
            dur = s["t1"] - s["t0"]
            nwords = len(s["text"].split())
            mood = s["mood"] or ""
            to = s["to"] if s["to"] in cast_names else None
            prev = says[i - 1] if i > 0 else None
            if prev is not None and prev["who"] != who and prev["who"] in cast_names and not to:
                to = prev["who"]
            h = (s["i"] * 2654435761) % 997
            if (s["t0"] - last_wide > 16 and n_lines > 2) or (n_lines > 0 and n_lines % 6 == 0 and h % 2):
                spec = ("wide", ())
                last_wide = s["t0"]
            elif mood in EMO or (nwords <= 5 and "!" in s["text"]) or s["act"] in ("gasp", "startle"):
                spec = ("close", (who,))
            elif to and h % 3 == 0:
                spec = ("two", (who, to))
            elif last_spec == ("med", (who,)) and dur > 3:
                spec = ("close", (who,))
            else:
                spec = ("med", (who,))
            # same speaker continuing: don't cut unless the shot is getting long
            if prev is not None and prev["who"] == who and last_spec[0] in ("med", "close", "two") \
                    and who in last_spec[1] and s["t0"] - last_cut < 7 and not s["shot"]:
                spec = last_spec
        n_lines += 1
        tc = s["t0"] - 0.1
        if spec != last_spec:
            if tc - last_cut < 1.3:
                tc = last_cut + 1.3
            if tc < s["t1"] - 0.5:
                out.append((tc, spec))
                last_spec, last_cut = spec, tc
        # reaction cutaway near the end of a long line
        if s["react"] and s["t1"] - s["t0"] > 2.6 and not s["shot"]:
            rw = [w for w in s["react"] if w in cast_names]
            if rw:
                tr = s["t0"] + (s["t1"] - s["t0"]) * 0.62
                if tr - last_cut > 1.3:
                    out.append((tr, ("close", (rw[0],))))
                    last_spec, last_cut = ("close", (rw[0],)), tr
    for te, sp in explicit:
        if sp[0] != "auto":
            out.append((te, sp))
    out = [o for o in out if t0 - 1e-6 <= o[0] < t1]
    out.sort(key=lambda a: a[0])
    return out


def plan(tl, tracks, stages):
    """Per-frame camera arrays: cx, cy, zoom, dof, cut (bool)."""
    n = int(math.ceil(tl["duration"] * FPS)) + 1
    cx = np.zeros(n, np.float32)
    cy = np.zeros(n, np.float32)
    zm = np.ones(n, np.float32)
    cut = np.zeros(n, bool)
    labels = [None] * n
    focus = [()] * n
    for si, sc in enumerate(tl["scenes"]):
        stage = stages[si]
        f0, f1 = int(round(sc["t0"] * FPS)), min(n, int(round(sc["t1"] * FPS)) + 1)
        says = [s for s in tl["says"] if s["scene"] == si]
        sev = [e for e in tl["shots"] if e["scene"] == si]
        names = set(sc["cast"]) | {m["who"] for m in tl["moves"] if m["scene"] == si}
        shots = plan_scene(sc, says, sev, names)
        if stage.fixed and not sev:
            shots = [(sc["t0"], ("set", tuple(str(v) for v in stage.fixed)))]
        k = 0
        cur = None
        shot_t0 = sc["t0"]
        cam = None
        for f in range(f0, f1):
            t = f / FPS
            while k < len(shots) and shots[k][0] <= t + 1e-6:
                if cur != shots[k][1] or f == f0:
                    cut[f] = True
                    shot_t0 = shots[k][0]
                cur = shots[k][1]
                k += 1
            kind, subj = cur
            present = {w: tracks[w] for w in tracks if tracks[w].present[f] and w in names}

            def posof(w):
                tr = tracks[w]
                return float(tr.vals["x"][f]), float(tr.vals["z"][f])

            if kind == "set":
                tx, ty, tz = float(subj[0]), float(subj[1]), float(subj[2])
            elif kind in ("med", "close", "push") and subj and subj[0] in present:
                w = subj[0]
                x, z = posof(w)
                part = "close" if kind == "close" else "med"
                bx = _box(stage, w, x, z, part)
                tx, ty, tz = _fit(bx, 0.9 if part == "close" else 0.92)
                # rule of thirds: leave room on the side they look toward
                tr = tracks[w]
                look = float(tr.vals["head_turn"][f]) if "head_turn" in tr.vals else 0.0
                if "face" in tr.vals and w in CRITS:
                    look = 0.5 * float(tr.vals["face"][f])
                tx += clamp(look * 2.2, -1, 1) * (W * 0.16) / tz
            elif kind in ("two", "group") and subj:
                bxs = [_box(stage, w, *posof(w), "med" if kind == "two" else "full") for w in subj if w in present]
                if not bxs:
                    bxs = [_box(stage, w, *posof(w), "full") for w in present] or [(0, 0, 1280, 720)]
                tx, ty, tz = _fit(_union(bxs), 0.86)
            else:  # wide
                bxs = [_box(stage, w, *posof(w), "full") for w in present]
                if not bxs:
                    b = stage.bounds or (0, 0, 2000, 1125)
                    tx, ty, tz = _fit(b, 1.0)
                else:
                    u = _union(bxs)
                    pad = (u[2] - u[0]) * 0.12 + 60
                    u = (u[0] - pad, u[1] - 120, u[2] + pad, u[3] + 60)
                    tx, ty, tz = _fit(u, 0.95)
                    tz = min(tz, 1.0)
            # gentle push-in and drift inside a shot
            age = t - shot_t0
            if kind != "set" or len(subj) < 4:
                tz *= 1.0 + 0.045 * clamp(age / 7.0) * (1.0 if kind != "wide" else 0.6)
            tz = clamp(tz, 0.3, 5.0)
            if cut[f] or cam is None:
                cam = [tx, ty, tz]
            else:
                a = 0.10
                cam = [lerp(cam[0], tx, a), lerp(cam[1], ty, a), lerp(cam[2], tz, a)]
            x_, y_, z_ = cam
            x_ += noise(t * 0.25, 11) * 6 / z_
            y_ += noise(t * 0.21, 12) * 4 / z_
            # keep inside the painted world
            if stage.bounds:
                bx0, by0, bx1, by1 = stage.bounds
                hw, hh = W / 2 / z_, H / 2 / z_
                if bx1 - bx0 < 2 * hw:
                    z_ = max(z_, W / (bx1 - bx0))
                    hw, hh = W / 2 / z_, H / 2 / z_
                if by1 - by0 < 2 * hh:
                    z_ = max(z_, H / (by1 - by0))
                    hw, hh = W / 2 / z_, H / 2 / z_
                x_ = clamp(x_, bx0 + hw, bx1 - hw)
                y_ = clamp(y_, by0 + hh, by1 - hh)
            cx[f], cy[f], zm[f] = x_, y_, z_
            labels[f] = kind
            focus[f] = tuple(subj) if kind in ("med", "close", "two", "push", "group") else ()
    dof = np.clip((zm - 1.05) / 1.1, 0, 1).astype(np.float32)
    return dict(cx=cx, cy=cy, zoom=zm, dof=dof, cut=cut, label=labels, focus=focus)
