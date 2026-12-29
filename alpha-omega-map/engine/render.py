"""Frame renderer: backgrounds, cast, lighting, on-screen Scripture, quiz UI, and
parallel MP4 encoding."""
import bisect
import math
import os
import pickle
import re
import subprocess
import sys

import numpy as np
import skia

if __package__ in (None, ""):
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import art as A
else:
    from . import art as A

W, H, FPS = 1280, 720, 24
HUMAN = set(A.HUMANS)
SPEAKER_COLORS = {"dad": "#3d6db3", "mom": "#8f74c9", "eternity": "#2e7d5b", "blessing": "#d4931a", "grace": "#ff4f8b",
                  "selah": "#e8c766", "drakon": "#6b3fa0", "echo": "#e0262f", "eb": "#6f7783", "kami": "#2fbf71",
                  "pear": "#b6a21f", "pride": "#ff9a2e", "doubt": "#9bc23a", "fear": "#9b5cff"}

LAYOUT = {  # ground y, unit scale, camera follow
    "living_room": (692, 3.95, True), "deep": (662, 3.6, True), "garden": (690, 3.8, True),
    "lab": (800, 4.9, False), "booknook": (820, 5.3, False), "quiz": (560, 4.2, False),
    "memory": (690, 3.6, False), "thread": (700, 4.6, False),
}
SCALE_OVERRIDE = {("quiz", "echo"): 4.6, ("memory", "eb"): 2.55, ("memory", "grace"): 3.6, ("memory", "truth"): 3.6,
                  ("lab", "kami"): 2.6, ("garden", "pear"): 2.4}


# =================================================================== timeline queries
class Ctx:
    def __init__(self, tl):
        self.tl = tl
        self.scenes = tl["scenes"]
        self.scene_t0 = [s["t0"] for s in self.scenes]
        self.says = tl["says"]
        self.say_t0 = [s["t0"] for s in self.says]
        for i, s in enumerate(self.says):
            s["i"] = i
        self.by_who = {}
        for s in self.says:
            self.by_who.setdefault(s["who"], []).append(s)
        self.by_who_t0 = {k: [s["t0"] for s in v] for k, v in self.by_who.items()}
        # state snapshots: key -> (value, tset, prev)
        snaps, times, cur = [], [], {}
        for t, st in sorted(self.tl["states"], key=lambda x: x[0]):
            cur = dict(cur)
            for k, v in st.items():
                prev = cur.get(k, (None, -1e9, None))[0]
                cur[k] = (v, t, prev)
            times.append(t)
            snaps.append(cur)
        self.st_times, self.st_snaps = times, snaps
        self.sfx = tl["sfx"]
        self.moves = tl["moves"]
        self.meta = tl.get("meta", {})
        self.lies = [s for s in self.says if s["lie"]]

    def snap(self, t):
        i = bisect.bisect_right(self.st_times, t) - 1
        return self.st_snaps[i] if i >= 0 else {}

    def scene_index(self, t):
        return max(0, bisect.bisect_right(self.scene_t0, t) - 1)

    def line_at(self, t):
        i = bisect.bisect_right(self.say_t0, t) - 1
        if i >= 0 and self.says[i]["t0"] <= t < self.says[i]["t1"]:
            return self.says[i]
        return None

    def last_line(self, t):
        i = bisect.bisect_right(self.say_t0, t) - 1
        return self.says[i] if i >= 0 else None

    def last_line_of(self, who, t):
        arr = self.by_who_t0.get(who)
        if not arr:
            return None
        i = bisect.bisect_right(arr, t) - 1
        return self.by_who[who][i] if i >= 0 else None


class Frame:
    """Everything a drawing function needs for time t."""

    def __init__(self, ctx, t):
        self.ctx, self.t = ctx, t
        self.si = ctx.scene_index(t)
        self.scene = ctx.scenes[self.si]
        self.lt = t - self.scene["t0"]
        self.S = ctx.snap(t)
        self.line = ctx.line_at(t)

    def get(self, key, default=None):
        v = self.S.get(key)
        if v is None or v[0] is None:
            return default
        return v[0]

    def since(self, key):
        v = self.S.get(key)
        return self.t - v[1] if v else 1e9

    def ramp(self, key, dur=1.0, default=0.0):
        v = self.S.get(key)
        if not v:
            return default
        val, ts, prev = v
        val = float(val) if not isinstance(val, (str, tuple, dict)) and val is not None else 0.0
        prev = float(prev) if isinstance(prev, (int, float, bool)) else default
        return A.lerp(prev, val, A.smooth((self.t - ts) / dur))

    def mouth(self, who):
        ln = self.line
        if not ln or ln["who"] != who:
            return 0.0
        i = int((self.t - ln["t0"]) * FPS)
        env = ln["env"]
        if not env:
            return 0.0
        a = env[min(i, len(env) - 1)]
        b = env[min(max(i - 1, 0), len(env) - 1)]
        e = (a * 0.65 + b * 0.35)
        return max(0.0, min(1.0, (e - 0.12) * 1.25))

    def sfx_recent(self, names, window=1.2):
        best = 0.0
        for s in self.ctx.sfx:
            if s["name"] in names and 0 <= self.t - s["t"] < window:
                best = max(best, 1 - (self.t - s["t"]) / window)
        return best


def cast_at(fr):
    sc = fr.scene
    cast = {k: dict(x=v["x"], a=1.0, face=v.get("face", 1)) for k, v in sc["cast"].items()}
    for m in fr.ctx.moves:
        if m["scene"] != fr.si:
            continue
        k = m["who"]
        p = A.smooth((fr.t - m["t"]) / max(m["dur"], 0.01)) if fr.t >= m["t"] else -1
        if m["kind"] == "enter":
            if p < 0:
                cast.pop(k, None)
                continue
            if m["frm"] is not None:
                cast[k] = dict(x=A.lerp(m["frm"], m["x"], p), a=1.0, face=1)
            else:
                cast[k] = dict(x=m["x"], a=p, face=1)
        elif m["kind"] == "leave" and k in cast:
            if p < 0:
                continue
            if p >= 1:
                cast.pop(k)
            elif m["to"] is not None:
                cast[k]["x"] = A.lerp(cast[k]["x"], m["to"], p)
            else:
                cast[k]["a"] = 1 - p
        elif m["kind"] == "move" and k in cast and p >= 0:
            cast[k]["x"] = A.lerp(cast[k]["x"], m["x"], p)
    return cast


# =================================================================== characters
def draw_cast(c, fr, cast, ground, s0, extras=None):
    bg = fr.scene["bg"]
    ln = fr.line
    spk_x = cast[ln["who"]]["x"] if ln and ln["who"] in cast else None
    order = sorted(cast.items(), key=lambda kv: (kv[0] in ("eb", "kami"), kv[1]["x"]))
    for who, st in order:
        x = st["x"] * W
        s = SCALE_OVERRIDE.get((bg, who), s0)
        if st["a"] <= 0.01:
            continue
        c.save()
        if st["a"] < 0.99:
            c.saveLayerAlpha(None, int(255 * st["a"]))
        talking = bool(ln and ln["who"] == who)
        mouth = fr.mouth(who)
        if who in HUMAN:
            c.translate(x, ground)
            c.scale(s, s)
            last = fr.ctx.last_line_of(who, fr.t)
            mood = "neutral"
            pose, pw = "rest", 0.0
            if last and last["t0"] >= fr.scene["t0"] - 0.01:
                if fr.t < last["t1"] + 7:
                    mood = last["mood"] or "neutral"
                act = last["act"] or ("talk" if len(last["text"]) > 18 else "rest")
                pw = A.smooth((fr.t - last["t0"]) / 0.35) * A.smooth((last["t1"] + 0.6 - fr.t) / 0.5)
                pose = act
            ov = fr.get("mood_" + who)
            if ov:
                mood = ov
            if fr.get("praying"):
                pose, pw = "pray", 1.0
                mood = "happy"
            if who == "grace" and bg == "memory":
                mv = fr.get("mv_motion")
                if mv:
                    pose, pw = {"up": "up", "point": "point", "sweep": "wave"}.get(mv, "up"), 1.0
            look = 0.0
            if spk_x is not None and not talking:
                look = max(-1.0, min(1.0, (spk_x - st["x"]) * 5))
            elif talking:
                others = [v["x"] for k, v in cast.items() if k != who]
                if others:
                    nearest = min(others, key=lambda ox: abs(ox - st["x"]))
                    look = max(-1.0, min(1.0, (nearest - st["x"]) * 3)) * 0.6
            per = 3.6 + (hash(who) % 17) / 10
            ph = (fr.t + (hash(who) % 7)) % per
            blink = max(0.0, 1 - abs(ph - 0.07) / 0.07) if ph < 0.14 else 0.0
            if mood == "scared":
                c.translate(math.sin(fr.t * 40) * 0.25, 0)
            A.draw_human(c, who, fr.t, mouth=mouth, mood=mood, pose=pose, pose_w=pw, look=look, talking=talking,
                         blink=blink, extra=dict(torch=(who == "eternity" and fr.get("eternity_torch"))))
        elif who == "truth":
            c.translate(x, ground)
            c.scale(s * st.get("face", 1), s)
            growl = fr.get("truth") == "growl" and fr.since("truth") < 3.0
            for l in fr.ctx.lies:
                if l["t1"] <= fr.t < l["t1"] + 1.8:
                    growl = True
            A.draw_truth(c, fr.t, "growl" if growl else "happy", mouth)
        elif who == "selah":
            c.translate(x, ground)
            c.scale(s * 1.05, s * 1.05)
            A.draw_selah(c, fr.t, mouth)
        elif who == "echo":
            c.translate(x, ground)
            c.scale(s, s)
            ln_ = fr.line
            flap = 0.0
            if ln_ and ln_["who"] == "echo" and ln_["act"] == "flap":
                flap = 0.5 + 0.5 * math.sin(fr.t * 14)
            A.draw_echo(c, fr.t, mouth, flap)
        elif who == "eb":
            c.translate(x, ground)
            c.scale(s, s)
            A.draw_eb(c, fr.t, mouth)
        elif who == "kami":
            c.translate(x * 0 + st["x"] * W, ground - 340)
            c.scale(s, s)
            A.draw_kami(c, fr.t, rainbow=True)
        elif who == "pear":
            c.translate(x, ground - 330)
            c.scale(s, s)
            A.draw_pear(c, fr.t, fr.ramp("pear_ripe", 2.0, 0.0), mouth)
        if st["a"] < 0.99:
            c.restore()
        c.restore()


# =================================================================== helpers
def darkness(c, level, lights, tint="#04050d"):
    """Full-screen darkness with soft holes. lights: (x, y, r, strength)."""
    if level <= 0.01:
        return
    c.saveLayer(None, None)
    c.drawPaint(A.P(tint, level))
    for (x, y, r, k) in lights:
        if r > 0 and k > 0:
            c.drawCircle(x, y, r, A.P(shader=A.radial(x, y, r, [(0, "#000000", min(1, k)), (0.45, "#000000", min(1, k) * 0.7),
                                                                 (1, "#000000", 0)]), blend=skia.BlendMode.kDstOut))
    c.restore()


def rain(c, t, rect, n=90, a=0.35, color="#cfd8ff"):
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    p = A.P(color, a, stroke=1.4)
    for i in range(n):
        sx = (i * 97.13) % 1.0
        sp = 0.9 + (i * 13.7 % 1.0) * 0.6
        yy = (t * 900 * sp + i * 53.7) % (h + 60) - 30
        xx = x0 + sx * w - (yy * 0.15)
        c.drawLine(xx, y0 + yy, xx - 5, y0 + yy + 22, p)


def stars(c, t, n=140, a=1.0, seed=3):
    rng = np.random.default_rng(seed)
    pts = rng.random((n, 3))
    for i, (x, y, k) in enumerate(pts):
        tw = 0.55 + 0.45 * math.sin(t * (1 + k * 2) + i)
        A.circle(c, x * W, y * H * 0.8, 0.6 + k * 1.4, "#ffffff", a * tw * (0.4 + 0.6 * k))


def map_scroll(c, cx, cy, w, h, t, reveal=1.0, small=False, blaze=0.0, labels=True):
    """The Alpha & Omega Map: parchment, waypoints, scarlet thread."""
    w2 = w * reveal
    A.glow(c, cx, cy, max(w, h) * 0.85, "#ffd36b", 0.35 + 0.25 * blaze)
    if blaze > 0:
        A.glow(c, cx, cy, max(w, h) * 2.2 * blaze, "#fff6d0", 0.5 * blaze)
    A.rrect(c, cx - w2 / 2, cy - h / 2, w2, h, 8, "#f3e2b8")
    c.save()
    c.clipRect(skia.Rect.MakeLTRB(cx - w2 / 2, cy - h / 2, cx + w2 / 2, cy + h / 2))
    c.drawRect(skia.Rect.MakeLTRB(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2),
               A.P(shader=A.radial(cx, cy, w * 0.6, [(0, "#fff4d6", 0.0), (1, "#b8894a", 0.55)])))
    # winding path of waypoints
    pts = []
    n = 260
    for i in range(n):
        u = i / (n - 1)
        x = cx - w * 0.42 + u * w * 0.84
        y = cy + math.sin(u * math.pi * 5.0) * h * 0.25 + math.sin(u * 23) * h * 0.03
        pts.append((x, y))
    thread = A.catmull(pts[::6] + [pts[-1]], closed=False)
    c.drawPath(thread, A.P("#c8102e", 0.9, stroke=2.2 if not small else 1.4))
    if blaze > 0:
        c.drawPath(thread, A.P("#ff3b3b", 0.6 * blaze, stroke=7, blur=4))
    for i, (x, y) in enumerate(pts):
        if i % 2:
            continue
        A.circle(c, x, y, 1.6 if not small else 1.0, "#7a4f22", 0.8)
    fx, fy = pts[0]
    pulse = 0.5 + 0.5 * math.sin(t * 4)
    A.glow(c, fx, fy, 22 + 8 * pulse, "#fff2a8", 0.9)
    A.circle(c, fx, fy, 4, "#ffffff")
    lx, ly = pts[-1]
    A.circle(c, lx, ly, 3.5, "#c8102e")
    if not small and labels:
        A.text(c, "Α", cx - w * 0.47, cy + 10, h * 0.2, "#8a5a1e", 0.9, align="center", weight=800)
        A.text(c, "Ω", cx + w * 0.47, cy + 10, h * 0.2, "#8a5a1e", 0.9, align="center", weight=800)
        A.text(c, "THE ALPHA & OMEGA MAP", cx, cy - h * 0.36, h * 0.085, "#7a4a18", 0.95, align="center", weight=800)
        A.text(c, "Gen 1:1", fx + 6, fy - 10, h * 0.055, "#7a4a18", 0.9, weight=700)
        A.text(c, "Rev 22:21", lx - 4, ly + 18, h * 0.055, "#7a4a18", 0.9, align="right", weight=700)
        A.text(c, "I am Alpha and Omega, the beginning and the end, the first and the last. — Revelation 22:13",
               cx, cy + h * 0.43, h * 0.045, "#7a4a18", 0.85, align="center", weight=500, family="DejaVu Serif", italic=True)
    c.restore()
    for sx in (-1, 1):  # rollers
        x = cx + sx * w2 / 2
        A.rrect(c, x - 7, cy - h / 2 - 10, 14, h + 20, 7, "#9b6a35")
        A.rrect(c, x - 3, cy - h / 2 - 16, 6, h + 32, 3, "#d4a35a")


def earth(c, cx, cy, R, lon0, night=True, light_dir=-1):
    c.save()
    clip = skia.Path(); clip.addCircle(cx, cy, R)
    c.clipPath(clip, skia.ClipOp.kIntersect, True)
    c.drawCircle(cx, cy, R, A.P(shader=A.radial(cx - R * 0.3, cy - R * 0.3, R * 1.4, [(0, "#4fa3ff", 1), (1, "#0d3b8a", 1)])))
    for poly_ in CONTINENTS:
        pts = []
        vis = 0
        for lon, lat in poly_:
            la, lo = math.radians(lat), math.radians(lon - lon0)
            x = math.cos(la) * math.sin(lo)
            y = -math.sin(la)
            z = math.cos(la) * math.cos(lo)
            if z < 0:
                n = math.hypot(x, y) or 1
                x, y = x / n, y / n
            else:
                vis += 1
            pts.append((cx + x * R, cy + y * R))
        if vis >= 2:
            A.fill(c, A.catmull(pts), "#3cae5c")
            A.fill(c, A.catmull(pts), "#2a8a45", stroke=1.2)
    if night:
        c.drawRect(skia.Rect.MakeLTRB(cx - R, cy - R, cx + R, cy + R),
                   A.P(shader=A.linear(cx - R * 0.15 * light_dir, cy, cx + R * 0.35 * light_dir, cy,
                                       [(0, "#000814", 0.0), (1, "#000814", 0.72)])))
    c.restore()
    A.circle(c, cx, cy, R, "#bfe0ff", 0.6, stroke=2)


CONTINENTS = [
    [(-168, 65), (-160, 70), (-140, 70), (-120, 72), (-95, 72), (-80, 74), (-65, 62), (-55, 52), (-66, 45), (-75, 38),
     (-81, 30), (-80, 25), (-90, 29), (-97, 26), (-97, 20), (-90, 16), (-84, 10), (-78, 8), (-85, 14), (-95, 16),
     (-105, 20), (-112, 28), (-118, 33), (-124, 40), (-125, 48), (-135, 57), (-150, 60), (-165, 60)],
    [(-55, 60), (-45, 60), (-20, 70), (-20, 80), (-60, 82), (-70, 77), (-55, 70)],
    [(-80, 9), (-72, 12), (-60, 10), (-50, 0), (-35, -6), (-38, -15), (-41, -22), (-48, -27), (-58, -35), (-65, -42),
     (-68, -52), (-74, -53), (-73, -40), (-71, -30), (-70, -18), (-76, -14), (-81, -5), (-80, 1)],
    [(-10, 36), (-9, 43), (-1, 46), (-5, 48), (0, 50), (5, 53), (8, 55), (10, 58), (5, 62), (15, 69), (25, 71), (40, 68),
     (45, 60), (40, 48), (30, 45), (28, 41), (23, 38), (20, 40), (15, 38), (12, 44), (8, 44), (3, 42), (-2, 37)],
    [(-6, 50), (1, 51), (2, 53), (-2, 56), (-4, 58), (-6, 56), (-5, 53)],
    [(-17, 21), (-16, 13), (-12, 7), (-8, 4), (5, 4), (9, 3), (10, -3), (13, -10), (12, -17), (15, -27), (18, -34),
     (22, -34), (28, -33), (33, -26), (35, -20), (40, -15), (41, -3), (51, 11), (43, 12), (37, 20), (33, 31), (22, 33),
     (11, 37), (0, 36), (-6, 35), (-10, 30)],
    [(44, -25), (47, -25), (50, -15), (49, -12), (44, -16)],
    [(28, 41), (35, 36), (36, 34), (35, 30), (43, 13), (52, 16), (57, 22), (60, 25), (67, 25), (73, 20), (77, 8),
     (80, 15), (88, 22), (92, 21), (98, 16), (100, 13), (104, 1), (103, 10), (106, 10), (109, 20), (117, 24), (122, 31),
     (121, 38), (118, 39), (122, 41), (127, 38), (129, 35), (130, 43), (141, 52), (140, 60), (160, 60), (163, 69),
     (180, 69), (178, 72), (140, 73), (110, 77), (95, 76), (80, 73), (68, 70), (60, 68), (55, 70), (45, 68), (40, 68),
     (45, 60), (40, 48), (50, 45), (53, 40), (48, 30), (40, 40), (30, 45)],
    [(130, 31), (135, 34), (140, 36), (142, 40), (141, 45), (140, 42), (136, 36), (131, 34)],
    [(95, 5), (106, -6), (104, -6), (95, 2)],
    [(109, 2), (117, 7), (119, 1), (116, -4), (110, -3)],
    [(131, -1), (141, -3), (150, -10), (141, -9), (134, -4)],
    [(114, -22), (122, -18), (130, -12), (137, -12), (142, -11), (146, -19), (153, -26), (150, -37), (144, -38),
     (138, -35), (131, -31), (124, -34), (115, -34), (113, -26)],
    [(172, -35), (178, -38), (174, -41), (171, -44), (167, -46), (172, -42)],
    [(-180, -70), (-120, -73), (-60, -64), (-30, -75), (0, -70), (60, -67), (120, -66), (180, -70), (180, -84), (-180, -84)],
]


def mapxy(lon, lat, rect):
    x0, y0, x1, y1 = rect
    return x0 + (lon + 180) / 360 * (x1 - x0), y0 + (82 - lat) / 168 * (y1 - y0)


# =================================================================== backgrounds
def bg_dark(c, fr):
    c.drawPaint(A.P("#020205"))
    rain(c, fr.t, (0, 0, W, H), n=70, a=0.18)
    fl = flash_level(fr)
    if fl > 0:
        c.drawPaint(A.P("#c9d4ff", 0.55 * fl))
        # window frame + dragon silhouette revealed by lightning
        A.rrect(c, 430, 60, 420, 420, 6, "#000000", 0.9 * fl, stroke=26)
        c.drawLine(640, 60, 640, 480, A.P("#000000", 0.9 * fl, stroke=18))
        c.drawLine(430, 270, 850, 270, A.P("#000000", 0.9 * fl, stroke=18))
        c.save(); c.translate(760, 260); c.scale(-0.9, 0.9)
        sil = A.catmull([(-200, 0), (-60, -80), (60, -70), (160, -20), (260, 150), (60, 260), (-120, 120)])
        A.fill(c, sil, "#000000", 0.85 * fl)
        c.restore()
    if fr.get("drakon_eyes"):
        a = A.smooth(fr.since("drakon_eyes") / 2.5)
        A.draw_drakon_eyes(c, W / 2, 300, 34, fr.t, a)
    elif fr.S.get("drakon_eyes") and fr.since("drakon_eyes") < 1.0:
        A.draw_drakon_eyes(c, W / 2, 300, 34, fr.t, 1 - fr.since("drakon_eyes"))


def flash_level(fr):
    if "flash" not in fr.S:
        return 0.0
    d = fr.since("flash")
    if d < 0 or d > 1.2:
        return 0.0
    return max(0.0, math.exp(-d * 5) * (1 if d < 0.08 or d > 0.16 else 0.3) + (0.6 * math.exp(-(d - 0.25) * 8) if d > 0.25 else 0))


def bg_title(c, fr):
    t = fr.lt
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, H, [(0, "#070b24", 1), (0.6, "#16124a", 1), (1, "#3a1d4f", 1)])))
    stars(c, fr.t, 160, 1.0)
    rev = A.smooth((t - 0.5) / 2.5)
    map_scroll(c, W / 2, 330, 960, 300, fr.t, reveal=max(0.02, rev), labels=False)
    if rev > 0.6:
        a = A.smooth((t - 2.2) / 1.0)
        c.saveLayerAlpha(None, int(255 * a))
        A.text(c, "THE ALPHA & OMEGA", W / 2, 318, 76, "#7a1f0e", weight=900, align="center", outline=("#ffe9a8", 10))
        A.text(c, "THE ALPHA & OMEGA", W / 2, 318, 76, "#c8102e", weight=900, align="center")
        A.text(c, "M  A  P", W / 2, 392, 52, "#7a4a18", weight=900, align="center")
        c.restore()
    for k, (sym, x) in enumerate((("Α", 150), ("Ω", W - 150))):
        a = A.smooth((t - 1.5 - k * 0.3) / 1.2)
        A.glow(c, x, 330, 110, "#ffd166", 0.35 * a)
        A.text(c, sym, x, 365, 120, "#ffe9a8", a, align="center", weight=900)
    if fr.get("title_ep"):
        a = A.smooth(fr.since("title_ep") / 0.8)
        m = fr.ctx.meta
        c.saveLayerAlpha(None, int(255 * a))
        A.text(c, f"SEASON {m.get('season', 1)}  ·  EPISODE {m.get('number', 1)}", W / 2, 548, 26, "#ffd166", weight=700, align="center")
        A.text(c, m.get("title", "").upper(), W / 2, 612, 58, "#ffffff", weight=900, align="center", shadow=4)
        A.text(c, m.get("passage", ""), W / 2, 656, 26, "#ffb3c1", weight=600, align="center")
        c.restore()


LAMP = (905, 520)
CHEST = (640, 640)


def bg_living(c, fr):
    power = fr.get("power", True)
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, 470, [(0, "#efd9b5", 1), (1, "#dcbc92", 1)])))
    # wainscot + floor
    c.drawRect(skia.Rect.MakeLTRB(0, 470, W, 560), A.P("#c89e70"))
    c.drawLine(0, 470, W, 470, A.P("#9c7650", stroke=5))
    c.drawRect(skia.Rect.MakeLTRB(0, 560, W, H), A.P(shader=A.linear(0, 560, 0, H, [(0, "#8d5d3c", 1), (1, "#6b432a", 1)])))
    for k in range(9):
        y = 560 + k * 20
        c.drawLine(0, y, W, y, A.P("#5a3722", 0.35, stroke=1.2))
    # window (center)
    wx0, wy0, wx1, wy1 = 545, 70, 735, 330
    sky = A.linear(0, wy0, 0, wy1, [(0, "#0b1030", 1), (1, "#1c2350", 1)])
    c.drawRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1), A.P(shader=sky))
    rain(c, fr.t, (wx0, wy0, wx1, wy1), n=40, a=0.45)
    fl = flash_level(fr)
    if fl > 0:
        c.drawRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1), A.P("#e8eeff", fl))
    if fr.S.get("drakon_window"):
        on = fr.get("drakon_window")
        a = A.smooth(fr.since("drakon_window") / 1.5) if on else 1 - A.smooth(fr.since("drakon_window") / 0.6)
        if a > 0:
            c.save(); c.clipRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1))
            A.draw_drakon_eyes(c, 640, 190, 16, fr.t, a)
            c.restore()
    if fr.S.get("raptors_window"):
        on = fr.get("raptors_window")
        a = A.smooth(fr.since("raptors_window") / 1.0) if on else 1 - A.smooth(fr.since("raptors_window") / 0.5)
        if a > 0:
            c.save(); c.clipRect(skia.Rect.MakeLTRB(wx0, wy0, wx1, wy1))
            A.draw_raptor_window(c, 640, 250, fr.t, a)
            c.restore()
    A.rrect(c, wx0 - 10, wy0 - 10, wx1 - wx0 + 20, wy1 - wy0 + 20, 4, "#f7f1e6", stroke=14)
    c.drawLine(640, wy0, 640, wy1, A.P("#f7f1e6", stroke=8))
    c.drawLine(wx0, 200, wx1, 200, A.P("#f7f1e6", stroke=8))
    A.rrect(c, wx0 - 26, wy1 + 4, wx1 - wx0 + 52, 12, 4, "#e8dcc8")
    for sx in (-1, 1):  # curtains
        x = 640 + sx * 125
        A.fill(c, A.catmull([(x - 30, 50), (x + 30, 50), (x + 26 + sx * 6, 360), (x - 26 + sx * 6, 360)]), "#b5523b")
    # bookshelf (left)
    A.rrect(c, 20, 150, 220, 410, 6, "#7a4e2d")
    for row in range(4):
        y = 170 + row * 95
        c.drawRect(skia.Rect.MakeLTRB(32, y + 78, 228, y + 86), A.P("#5c3a20"))
        x = 36
        k = row * 7
        while x < 220:
            bw = 12 + (k * 7) % 11
            bh = 52 + (k * 13) % 24
            colr = ["#c0392b", "#2e86de", "#27ae60", "#f39c12", "#8e44ad", "#16a085", "#d35400"][k % 7]
            A.rrect(c, x, y + 78 - bh, bw, bh, 2, colr)
            x += bw + 2
            k += 1
    # cross + picture + clock
    A.rrect(c, 323, 120, 14, 90, 3, "#8a5a2b")
    A.rrect(c, 300, 145, 60, 14, 3, "#8a5a2b")
    A.rrect(c, 1080, 130, 140, 105, 6, "#6b4423")
    A.rrect(c, 1090, 140, 120, 85, 3, "#f4e3c3")
    for k, (x, hh) in enumerate(((1110, 50), (1132, 46), (1150, 40), (1168, 32), (1186, 22))):
        A.circle(c, x, 205 - hh + 8, 7, "#7a4e35")
        A.rrect(c, x - 7, 205 - hh + 14, 14, hh - 8, 5, ["#3d6db3", "#8f74c9", "#2e7d5b", "#e0a526", "#ff7eb6"][k])
    A.circle(c, 1150, 330, 34, "#f7efe0")
    A.circle(c, 1150, 330, 34, "#6b4423", stroke=5)
    ang = fr.t * 0.4
    c.drawLine(1150, 330, 1150 + 22 * math.sin(ang), 330 - 22 * math.cos(ang), A.P("#222222", stroke=2.5))
    c.drawLine(1150, 330, 1150 + 14 * math.sin(ang / 12), 330 - 14 * math.cos(ang / 12), A.P("#222222", stroke=3.5))
    # sofa (behind Blessing)
    A.rrect(c, 330, 470, 230, 110, 26, "#5e6c8a")
    A.rrect(c, 345, 500, 200, 50, 16, "#6f7ea0")
    # workbench (right) + Sunrise Lamp
    A.rrect(c, 790, 512, 250, 16, 4, "#a0703f")
    for lx in (800, 1020):
        A.rrect(c, lx, 528, 12, 160, 3, "#7a522c")
    for k, (x, w_, colr) in enumerate(((820, 26, "#d9534f"), (980, 34, "#5bc0de"))):
        A.rrect(c, x, 496, w_, 16, 3, colr)
    lx, ly = LAMP
    lamp_state = fr.get("lamp_state", "off")
    A.rrect(c, lx - 34, ly - 14, 68, 14, 4, "#3a3f4b")
    dome = skia.Path(); dome.addArc(skia.Rect.MakeLTRB(lx - 30, ly - 46, lx + 30, ly + 14), 180, 180)
    on = 0.0
    if lamp_state == "on":
        on = A.smooth(fr.since("lamp_state") / 2.5)
    elif lamp_state == "flicker":
        on = 0.6 if (int(fr.t * 18) % 3 == 0) else 0.0
    A.fill(c, dome, A.hexs(A.mixc("#d8dde6", "#ffd27a", on)), 0.9)
    if lamp_state == "smoke":
        for k in range(6):
            ph = (fr.t * 0.35 + k / 6) % 1
            A.glow(c, lx + math.sin(ph * 6 + k) * 10, ly - 40 - ph * 140, 12 + ph * 26, "#8a8a8a", 0.5 * (1 - ph))
    # cedar chest
    cx, cy = CHEST
    cg = fr.ramp("chest_glow", 1.5, 0.0)
    A.rrect(c, cx - 95, cy - 70, 190, 72, 6, "#8b4a2b")
    A.rrect(c, cx - 100, cy - 84, 200, 20, 6, "#a35a33")
    for sx in (-1, 1):
        A.rrect(c, cx + sx * 82 - 7, cy - 84, 14, 86, 2, "#c9a24a")
    A.rrect(c, cx - 10, cy - 62, 20, 18, 3, "#c9a24a")
    if cg > 0:
        c.drawRect(skia.Rect.MakeLTRB(cx - 96, cy - 66, cx + 96, cy - 62), A.P("#fff2a8", cg))
        A.glow(c, cx, cy - 64, 160 * cg, "#ffd36b", 0.55 * cg)
        for k in range(7):
            ang = -math.pi / 2 + (k - 3) * 0.32 + math.sin(fr.t + k) * 0.03
            c.drawLine(cx, cy - 64, cx + math.cos(ang) * 230 * cg, cy - 64 + math.sin(ang) * 230 * cg,
                       A.P("#fff2a8", 0.18 * cg, stroke=10))
    if fr.get("candle"):
        A.rrect(c, cx - 44, cy - 118, 14, 34, 3, "#f4ecd8")
        fl_ = 1 + 0.15 * math.sin(fr.t * 23) + 0.1 * math.sin(fr.t * 37)
        A.fill(c, A.catmull([(cx - 37, cy - 138 * fl_ + 0), (cx - 32, cy - 122), (cx - 37, cy - 117), (cx - 42, cy - 122)]), "#ffcf4a")
    if fr.get("map_open"):
        a = A.smooth(fr.since("map_open") / 2.0)
        map_scroll(c, 640, 215, 470, 210, fr.t, reveal=max(0.03, a))


def fg_living(c, fr, cast):
    power = fr.get("power", True)
    D = 0.74
    lvl = 0.0 if power else D
    if fr.S.get("power") and fr.get("power") and fr.S["power"][2] is False:
        lvl = D * (1 - A.smooth(fr.since("power") / 0.5))
    if not power and fr.since("power") < 0.6:
        lvl = D * A.smooth(fr.since("power") / 0.25)
    if lvl <= 0:
        return
    lights = []
    cx, cy = CHEST
    if fr.get("candle"):
        lights.append((cx - 37, cy - 125, 330 + 8 * math.sin(fr.t * 9), 0.95))
    if fr.get("flashlight") and "dad" in cast:
        x = cast["dad"]["x"] * W + 40
        lights.append((x + 120, 520, 260, 0.9))
    cg = fr.ramp("chest_glow", 1.5, 0.0)
    if cg > 0:
        lights.append((cx, cy - 64, 420 * cg, cg))
    if fr.get("map_open"):
        lights.append((640, 220, 560, 1.0))
    if "selah" in cast:
        lights.append((cast["selah"]["x"] * W, 600, 360 * cast["selah"]["a"], 1.0))
    if fr.get("lamp_state") == "on":
        k = A.smooth(fr.since("lamp_state") / 2.5)
        lights.append((LAMP[0], LAMP[1] - 20, 620 * k, k))
    fl = flash_level(fr)
    darkness(c, lvl * (1 - 0.8 * fl), lights)
    if fr.get("candle"):
        A.glow(c, cx - 37, cy - 125, 120, "#ffb347", 0.25)
    if fr.get("lamp_state") == "on":
        k = A.smooth(fr.since("lamp_state") / 2.5)
        A.glow(c, LAMP[0], LAMP[1] - 20, 300 * k, "#ffb347", 0.35 * k)
    if fr.get("map_open"):
        A.glow(c, 640, 215, 330, "#ffd36b", 0.18)


def bg_travel(c, fr):
    t = fr.lt
    c.drawPaint(A.P(shader=A.radial(W / 2, H / 2, 800, [(0, "#fff6d6", 1), (0.25, "#ffb347", 1), (0.6, "#7b2cbf", 1), (1, "#10002b", 1)])))
    for k in range(18):
        ph = (t * 0.7 + k / 18) % 1.0
        r = ph ** 2 * 900
        c.drawCircle(W / 2, H / 2, r, A.P("#fff2c4", 0.6 * (1 - ph), stroke=3 + 10 * ph))
    syms = ["Α", "Ω", "✝", "★", "Gen 1:1", "Rev 22:21", "1:3", "John 1", "Ps 139", "Selah"]
    for k in range(40):
        ang = k * 2.399
        ph = (t * 0.5 + k * 0.137) % 1.0
        r = 40 + ph ** 1.6 * 820
        x, y = W / 2 + math.cos(ang) * r, H / 2 + math.sin(ang) * r * 0.62
        A.text(c, syms[k % len(syms)], x, y, 14 + 40 * ph, "#ffffff", 0.8 * (1 - ph) * min(1, ph * 6), align="center", weight=800)
    pts = [(W / 2 + math.cos(u * 0.4 + t * 2) * (u * 9), H / 2 + math.sin(u * 0.4 + t * 2) * (u * 6)) for u in range(0, 90, 3)]
    c.drawPath(A.catmull(pts, closed=False), A.P("#e0102e", 0.8, stroke=4))
    A.glow(c, W / 2, H / 2, 220, "#ffffff", 0.8)


def deep_light(fr):
    return fr.ramp("light", 1.6, 0.0)


def bg_deep(c, fr, cast):
    L = deep_light(fr)
    t = fr.t
    hz = 430
    top = A.hexs(A.mixc("#03030a", "#fff3cf", L))
    mid = A.hexs(A.mixc("#060816", "#ffd98a", L))
    bot = A.hexs(A.mixc("#0a0d22", "#f2a65a", L))
    c.drawRect(skia.Rect.MakeLTRB(0, 0, W, hz), A.P(shader=A.linear(0, 0, 0, hz, [(0, top, 1), (0.7, mid, 1), (1, bot, 1)])))
    if L > 0.01:
        # sourceless radiance: no sun or moon disc (the sun is not made until Day 4)
        A.glow(c, W / 2, -220, 1250 * L, "#ffffff", 0.7 * L)
        for k in range(14):
            ang = math.pi * (k / 13) + math.sin(t * 0.2 + k) * 0.02
            x1, y1 = W / 2 + math.cos(ang) * 1500, -220 + math.sin(ang) * 1500
            c.drawLine(W / 2, -220, x1, y1, A.P("#fffbe8", 0.07 * L, stroke=46))
    # evening -> night -> morning cycle (no sun yet on day one!)
    if fr.get("evening"):
        e = fr.since("evening")
        cyc = 0.0
        if e < 9:
            cyc = math.sin(min(1, e / 9) * math.pi)
        if cyc > 0:
            c.drawRect(skia.Rect.MakeLTRB(0, 0, W, H), A.P(shader=A.linear(0, 0, 0, H, [(0, "#0b0b3a", 0.85 * cyc), (1, "#6a2c70", 0.6 * cyc)])))
        label = "EVENING..." if 0.6 < e < 3.4 else ("...MORNING" if 5.4 < e < 8.2 else ("THE FIRST DAY" if 8.6 < e < 12 else None))
        if label:
            A.text(c, label, W / 2, 110, 52, "#ffffff", 0.9, align="center", weight=900, shadow=4)
    # divide: darkness gathered to the right
    if fr.get("divide"):
        d = A.smooth(fr.since("divide") / 2.5) if fr.S["divide"][2] is not True else 1.0
        c.drawRect(skia.Rect.MakeLTRB(W * (1 - 0.32 * d), 0, W, hz),
                   A.P(shader=A.linear(W * (1 - 0.32 * d), 0, W, 0, [(0, "#05030f", 0.0), (0.45, "#05030f", 0.85 * d), (1, "#05030f", 0.97 * d)])))
    # water
    wcol = A.hexs(A.mixc("#020309", "#2a6f8f", L))
    c.drawRect(skia.Rect.MakeLTRB(0, hz, W, H), A.P(shader=A.linear(0, hz, 0, H, [(0, wcol, 1), (1, A.hexs(A.mixc("#000000", "#123a52", L)), 1)])))
    for k in range(22):
        y = hz + 6 + k ** 1.55 * 2.2
        pts = [(x, y + math.sin(x * 0.018 + t * (0.8 + k * 0.05) + k) * (1 + k * 0.35)) for x in range(-40, W + 60, 60)]
        c.drawPath(A.catmull(pts, closed=False), A.P(A.hexs(A.mixc("#1b2340", "#fff1c4", L)), 0.18 + 0.25 * L, stroke=1 + k * 0.08))
    # Spirit hovering: warm luminous breath over the waters
    if fr.get("spirit"):
        a = A.smooth(fr.since("spirit") / 3.0)
        for k in range(5):
            x = ((t * 60 + k * 300) % (W + 400)) - 200
            y = hz + 30 + k * 18
            A.glow(c, x, y, 140, "#fff4c4", 0.16 * a)
            A.glow(c, x + 70, y - 8, 90, "#ffffff", 0.12 * a)
    # portal home (a glowing doorway on the right)
    if fr.get("portal"):
        # Drakon's darkness smothers the doorway while he blocks it
        a = A.smooth(fr.since("portal") / 1.5) * (1 - 0.85 * fr.ramp("drakon_block", 1.4, 0.0))
        px, py = PORTAL
        A.glow(c, px, py - 40, 260 * a, "#fff1b8", 0.7 * a)
        rect = skia.Rect.MakeLTRB(px - 62, py - 40 - 190 * a, px + 62, py + 130)
        door = skia.Path(); door.addRRect(skia.RRect.MakeRectXY(rect, 62, 62))
        A.fill(c, door, None, shader=A.radial(px, py - 20, 200, [(0, "#ffffff", a), (0.6, "#fff3c4", a), (1, "#ffc94d", a)]))
        c.drawPath(door, A.P("#e0a526", a, stroke=7))
        for k in range(4):
            r = 50 + ((t * 40 + k * 30) % 120)
            c.drawCircle(px, py - 40, r * a, A.P("#ffd36b", 0.35 * (1 - r / 170), stroke=3))
    # Drakon looms
    if fr.S.get("drakon") and (fr.get("drakon") or fr.since("drakon") < 1.0):
        on = fr.get("drakon")
        a = A.smooth(fr.since("drakon") / 2.0) if on else 1 - A.smooth(fr.since("drakon") / 0.8)
        blk = fr.ramp("drakon_block", 1.4, 0.0)
        flee = fr.ramp("drakon_flee", 1.6, 0.0)
        x = A.lerp(1045, 985, blk) + 240 * flee
        y = A.lerp(215, 250, blk) - 160 * flee
        sc = (0.95 + 0.12 * blk - 0.35 * flee)
        dm = fr.mouth("drakon")
        c.save(); c.translate(x, y)
        c.scale(sc, sc)
        A.draw_drakon(c, t, dm, alpha=max(0.0, a * (1 - 0.7 * flee)), eye_glow=1 - 0.6 * L)
        if fr.get("map_stolen"):
            c.save(); c.translate(-140, 120); c.rotate(-20)
            map_scroll(c, 0, 0, 120, 60, t, small=True)
            c.restore()
        c.restore()
    # raptors
    if fr.S.get("raptors"):
        on = fr.get("raptors")
        a = A.smooth(fr.since("raptors") / 1.2) if on else 1 - A.smooth(fr.since("raptors") / 0.7)
        if a > 0:
            scat = 0 if on else fr.since("raptors") * 400
            for who, x, y, f in (("doubt", 70, 560, 1), ("fear", 1200, 580, -1), ("pride", 1120, 470, -1)):
                c.save(); c.translate(x - f * scat, y); c.scale(1.5, 1.5)
                A.draw_raptor(c, who, t, a, fr.mouth(who), face=f)
                c.restore()
    # platform of light under the family
    pl = 0.55 if fr.get("map_stolen") else 1.0
    A.glow(c, 630, 650, 520, "#ffe9a8", 0.28 * pl)
    plat = skia.Path(); plat.addOval(skia.Rect.MakeLTRB(170, 620, 1090, 690))
    A.fill(c, plat, "#fff1c4", 0.55 * pl)
    A.fill(c, plat, None, shader=A.radial(630, 655, 460, [(0, "#ffffff", 0.7 * pl), (1, "#ffcf6b", 0.0)]))


MAPPROP = (720, 255)
PORTAL = (1190, 470)


def fg_deep(c, fr, cast):
    L = deep_light(fr)
    t = fr.t
    # the Map (held near Eternity unless stolen)
    if not fr.get("map_stolen"):
        blaze = 0.0
        if fr.get("map_blaze"):
            blaze = max(0.0, 1 - fr.since("map_blaze") / 4.0)
        map_scroll(c, MAPPROP[0], MAPPROP[1] + math.sin(t * 1.4) * 6, 150, 72, t, small=True, blaze=blaze)
    dxk = A.lerp(1045, 985, fr.ramp("drakon_block", 1.4, 0.0)) - 120
    if fr.get("eternity_torch") and "eternity" in cast:
        ex = cast["eternity"]["x"] * W
        k = A.smooth(fr.since("eternity_torch") / 0.3)
        beam = A.poly([(ex + 52, 455), (dxk - 70, 150), (dxk + 10, 320)])
        A.fill(c, beam, "#fffbe0", 0.35 * k)
    elif fr.S.get("eternity_torch") and fr.since("eternity_torch") < 0.8 and "eternity" in cast:
        ex = cast["eternity"]["x"] * W
        if int(fr.t * 20) % 2:
            A.fill(c, A.poly([(ex + 52, 455), (dxk - 70, 150), (dxk + 10, 320)]), "#fffbe0", 0.2)
    # darkness around the family when the light is not yet created
    lv = (1 - L) * 0.9
    if fr.S.get("light") and fr.get("light", 0) < 0.95:
        lv = max(lv, (1 - fr.ramp("light", 1.6, 0)) * 0.55)
    lights = [(cast["selah"]["x"] * W, 560, 380, 1.0)] if "selah" in cast else []
    if not fr.get("map_stolen"):
        lights.append((MAPPROP[0], MAPPROP[1], 300, 0.9))
    lights.append((630, 650, 520, 0.6))
    if fr.get("portal"):
        lights.append((PORTAL[0], PORTAL[1] - 40, 420, 1.0 - 0.85 * fr.ramp("drakon_block", 1.4, 0.0)))
    if fr.get("eternity_torch") and "eternity" in cast:
        lights.append((cast["eternity"]["x"] * W + 400, 300, 300, 0.8))
    if fr.get("drakon"):
        blk = fr.ramp("drakon_block", 1.4, 0.0)
        lights.append((A.lerp(1000, 960, blk), 240, 480, 0.55))
    darkness(c, lv, lights, tint="#020208")
    if fr.get("lastpage"):
        a = A.smooth(fr.since("lastpage") / 1.2)
        c.saveLayerAlpha(None, int(255 * a))
        A.glow(c, W / 2, 175, 380, "#ffffff", 0.75)
        A.rrect(c, W / 2 - 230, 60, 460, 220, 14, "#f6e7c1")
        A.rrect(c, W / 2 - 230, 60, 460, 220, 14, "#c9a24a", stroke=4)
        A.text(c, "Ω", W / 2, 165, 90, "#c9a24a", align="center", weight=900)
        A.text(c, "THE LAST PAGE", W / 2, 205, 26, "#7a4a18", align="center", weight=800)
        A.text(c, "Revelation 22", W / 2, 240, 24, "#c8102e", align="center", weight=700)
        c.restore()
    flash = fr.sfx_recent(("lightburst",), 1.8)
    if flash > 0:
        c.drawPaint(A.P("#ffffff", flash ** 1.5 * 0.95))


def bg_lab(c, fr, cast):
    t = fr.t
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, H, [(0, "#0d2746", 1), (1, "#081a33", 1)])))
    for x in range(0, W, 40):
        c.drawLine(x, 0, x, H, A.P("#1e4677", 0.5, stroke=1))
    for y in range(0, H, 40):
        c.drawLine(0, y, W, y, A.P("#1e4677", 0.5, stroke=1))
    A.text(c, "ETERNITY'S LAB", W - 30, 50, 30, "#f4a259", align="right", weight=900)
    A.text(c, "{ science · engineering · wonder }", W - 30, 80, 16, "#7fb2e5", align="right", weight=500, family="JetBrains Mono")
    mode = fr.get("lab", "prism")
    ms = fr.since("lab")
    if mode in ("prism", "chameleon"):
        px, py = 760, 400
        k = A.smooth(ms / 1.2) if mode == "prism" else 1.0
        c.drawLine(470, 440, A.lerp(470, px - 40, k), A.lerp(440, py + 20, k), A.P("#ffffff", stroke=9))
        A.glow(c, 470, 440, 40, "#ffffff", 0.5)
        tri = A.poly([(px, py - 130), (px - 115, py + 70), (px + 115, py + 70)])
        A.fill(c, tri, "#bfe6ff", 0.35)
        A.fill(c, tri, "#e6f6ff", 0.9, stroke=3)
        if k >= 1:
            k2 = A.smooth((ms - 1.2) / 1.2) if mode == "prism" else 1.0
            names = ["RED", "ORANGE", "YELLOW", "GREEN", "BLUE", "INDIGO", "VIOLET"]
            cols = ["#ff3b3b", "#ff9f1c", "#ffe14d", "#3ddc84", "#2f80ff", "#4b3bd6", "#a04bff"]
            for i, (nm, cl) in enumerate(zip(names, cols)):
                y1 = 230 + i * 46
                c.drawLine(px + 40, py + 15, A.lerp(px + 40, 1150, k2), A.lerp(py + 15, y1, k2), A.P(cl, 0.95, stroke=8))
                if k2 > 0.9:
                    A.text(c, nm, 1160, y1 + 6, 17, cl, weight=800)
            A.text(c, "white light = every color together", 760, 610, 24, "#ffffff", 0.9, align="center", weight=700)
        if mode == "chameleon":
            A.text(c, "tiny crystals in the skin reflect different colors", 760, 660, 22, "#9fe6b8", align="center", weight=600)
    elif mode == "speed":
        ex, ey, R = 820, 380, 140
        earth(c, ex, ey, R, fr.t * 10, night=False)
        c.drawCircle(ex, ey, R + 34, A.P("#ffe14d", 0.35, stroke=2))
        cyc = ms % 3.0
        laps = min(cyc, 1.0) * 7.5
        ang = laps * 2 * math.pi - math.pi / 2
        for k in range(12):
            a2 = ang - k * 0.09
            A.circle(c, ex + math.cos(a2) * (R + 34), ey + math.sin(a2) * (R + 34), 9 - k * 0.6, "#fff6b0", 1 - k / 12)
        A.glow(c, ex + math.cos(ang) * (R + 34), ey + math.sin(ang) * (R + 34), 40, "#fff6b0", 0.8)
        A.text(c, f"{laps:0.1f} laps", ex, ey + R + 90, 34, "#ffe14d", align="center", weight=900)
        A.text(c, "in 1 second!", ex, ey + R + 126, 22, "#ffffff", align="center", weight=600)
        A.text(c, "≈ 299,792 km/s", 470, 200, 30, "#ffffff", weight=800)
        A.text(c, "≈ 186,282 miles/s", 470, 240, 26, "#7fb2e5", weight=700)
        A.text(c, "Sun → Earth: about 8 min 20 s", 470, 300, 22, "#f4a259", weight=700)
    elif mode == "rotation":
        ex, ey, R = 840, 370, 170
        A.glow(c, 470, 370, 200, "#ffd36b", 0.8, core=0.25)
        A.circle(c, 470, 370, 60, "#ffcf4a")
        A.text(c, "SUN", 470, 470, 20, "#ffd36b", align="center", weight=800)
        earth(c, ex, ey, R, fr.t * 40, night=True, light_dir=1)
        A.text(c, "DAY", ex - 90, ey - R - 20, 26, "#ffe14d", align="center", weight=900)
        A.text(c, "NIGHT", ex + 90, ey - R - 20, 26, "#9db4ff", align="center", weight=900)
        A.text(c, "1 spin ≈ 24 hours", ex, ey + R + 60, 28, "#ffffff", align="center", weight=800)
        A.text(c, "equator speed ≈ 1,670 km/h", ex, ey + R + 96, 20, "#7fb2e5", align="center", weight=600)


def bg_booknook(c, fr, cast):
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, H, [(0, "#5a3820", 1), (1, "#3b2414", 1)])))
    for row in range(5):
        y = 20 + row * 140
        c.drawRect(skia.Rect.MakeLTRB(0, y + 120, W, y + 132), A.P("#2a180c"))
        x, k = 0, row * 11
        while x < W:
            bw, bh = 16 + (k * 7) % 14, 70 + (k * 13) % 40
            A.rrect(c, x, y + 120 - bh, bw, bh, 2, ["#8e3b2e", "#2d5a7b", "#3f7a4a", "#a8792a", "#5e3f7a", "#26706a"][k % 6], 0.85)
            x += bw + 3
            k += 1
    A.glow(c, 860, 380, 600, "#ffcf7a", 0.35)
    bx0, by0, bx1, by1 = 470, 110, 1250, 640
    A.rrect(c, bx0 - 12, by0 - 8, bx1 - bx0 + 24, by1 - by0 + 22, 18, "#6b2a1a")
    for side in (0, 1):
        x0 = bx0 + side * (bx1 - bx0) / 2
        A.rrect(c, x0 + (6 if side else 0), by0, (bx1 - bx0) / 2 - 6, by1 - by0, 10, "#fbf1da")
    c.drawLine((bx0 + bx1) / 2, by0, (bx0 + bx1) / 2, by1, A.P("#c9b48a", stroke=3))
    A.text(c, "BLESSING'S BOOK NOOK", W - 24, 44, 26, "#ffd166", align="right", weight=900)
    page = fr.get("page", 0)
    a = A.smooth(fr.since("page") / 0.6)
    c.saveLayerAlpha(None, int(255 * a))
    L, R_ = bx0 + 195, bx0 + (bx1 - bx0) * 0.75
    if page == 1:
        A.text(c, "בראשית"[::-1], L, 330, 92, "#3b2414", align="center", weight=700, family="DejaVu Sans")
        A.text(c, "Bereshit", L, 410, 40, "#c8102e", align="center", weight=800)
        A.text(c, "“In the beginning”", L, 460, 28, "#3b2414", align="center", weight=600, family="DejaVu Serif", italic=True)
        for i, ln in enumerate(["Genesis gets its Hebrew", "name from its very first", "word.", "", "“Genesis” comes from Greek:", "origin."]):
            A.text(c, ln, R_, 260 + i * 40, 26, "#3b2414", align="center", weight=600)
    elif page == 2:
        A.text(c, "ברא"[::-1], L, 330, 110, "#3b2414", align="center", weight=700, family="DejaVu Sans")
        A.text(c, "bara", L, 410, 44, "#c8102e", align="center", weight=800)
        A.text(c, "“created”", L, 460, 30, "#3b2414", align="center", weight=600, family="DejaVu Serif", italic=True)
        for i, ln in enumerate(["When it means “create,”", "God is always the One", "doing it.", "", "Hebrews 11:3 —", "made from nothing seen."]):
            A.text(c, ln, R_, 260 + i * 40, 26, "#3b2414" if i != 4 else "#c8102e", align="center", weight=600 if i != 4 else 800)
    elif page == 3:
        A.text(c, "Who was there", L, 250, 38, "#3b2414", align="center", weight=800)
        A.text(c, "in the beginning?", L, 296, 38, "#3b2414", align="center", weight=800)
        for i, (lab, ref, colr) in enumerate((("GOD the FATHER", "Genesis 1:1", "#c9a24a"), ("the SPIRIT of God", "Genesis 1:2", "#2e86de"),
                                             ("the WORD — Jesus", "John 1:1–3", "#c8102e"))):
            y = 230 + i * 110
            A.circle(c, R_ - 130, y + 20, 30, colr)
            A.text(c, lab, R_ - 85, y + 18, 26, "#3b2414", weight=800)
            A.text(c, ref, R_ - 85, y + 50, 22, colr, weight=700)
        A.text(c, "One God · Three Persons", L, 400, 28, "#c8102e", align="center", weight=800)
    else:
        A.text(c, "Field Journal", L, 340, 50, "#3b2414", align="center", weight=900)
        A.text(c, "Season 1 · Waypoint 1", L, 390, 26, "#8a6a3a", align="center", weight=600)
    c.restore()


def bg_quiz(c, fr, cast):
    t = fr.t
    c.drawPaint(A.P(shader=A.linear(0, 0, W, H, [(0, "#3a0ca3", 1), (0.55, "#7209b7", 1), (1, "#f72585", 1)])))
    for k in range(5):
        ang = -0.9 + k * 0.45 + math.sin(t * 0.8 + k) * 0.12
        x0 = 200 + k * 220
        c.drawPath(A.poly([(x0, -10), (x0 + math.sin(ang) * 900 - 120, 900), (x0 + math.sin(ang) * 900 + 120, 900)]),
                   A.P("#ffffff", 0.07))
    A.rrect(c, 40, 24, 300, 64, 32, "#ffd166")
    A.text(c, "SELAH STOP!", 190, 68, 34, "#3a0ca3", align="center", weight=900)
    q = fr.get("quiz")
    if not q:
        A.text(c, "Pause · Think · Answer", 800, 380, 48, "#ffffff", 0.9, align="center", weight=900, shadow=4)
        return
    phase = q["phase"]
    A.rrect(c, 430, 110, 810, 170, 22, "#ffffff", 0.96)
    A.text(c, f"QUESTION {q['n']} of 6", 460, 150, 20, "#7209b7", weight=800)
    for i, ln in enumerate(A.wrap(q["q"], 36, 760, 800)[:3]):
        A.text(c, ln, 460, 196 + i * 42, 36, "#1b1035", weight=800)
    for i, ch in enumerate(q["choices"]):
        y = 310 + i * 100
        correct = phase == "reveal" and i == q["answer"]
        dim = phase == "reveal" and i != q["answer"]
        base = "#06d6a0" if correct else "#ffffff"
        A.rrect(c, 430, y, 810, 80, 40, base, 0.35 if dim else 0.95)
        A.circle(c, 475, y + 40, 28, "#7209b7" if not correct else "#ffffff")
        A.text(c, "ABC"[i], 475, y + 52, 30, "#ffffff" if not correct else "#06d6a0", align="center", weight=900)
        A.text(c, ch, 520, y + 52, 32, "#1b1035", 0.4 if dim else 1.0, weight=700)
        if correct:
            A.text(c, "✔", 1200, y + 54, 40, "#ffffff", align="center", weight=900)
    if phase == "think":
        el = fr.since("quiz")
        total = q.get("think", 8)
        rem = max(0.0, total - el)
        cx, cy = 1180, 60
        A.circle(c, cx, cy, 42, "#1b1035", 0.6)
        arc = skia.Path(); arc.addArc(skia.Rect.MakeLTRB(cx - 38, cy - 38, cx + 38, cy + 38), -90, 360 * rem / total)
        c.drawPath(arc, A.P("#ffd166", stroke=7))
        A.text(c, str(int(math.ceil(rem))), cx, cy + 14, 38, "#ffffff", align="center", weight=900)
        A.text(c, "⏸ Pause the video if you need more time!", 835, 690, 24, "#ffffff", 0.9, align="center", weight=700)


THREAD_NODES = [("Genesis 1:3", 230, 190), ("John 1:1", 430, 310), ("John 1:4–5", 640, 180), ("John 8:12", 830, 320),
                ("2 Corinthians 4:6", 1010, 170), ("John 1:29", 1150, 330)]


def bg_thread(c, fr, cast):
    t = fr.t
    c.drawPaint(A.P(shader=A.radial(W / 2, H / 2, 900, [(0, "#3b1a12", 1), (1, "#12060a", 1)])))
    A.rrect(c, 90, 70, 1110, 360, 24, "#f1dfb4", 0.12)
    step = fr.get("thread", 0) or 0
    k = A.smooth(fr.since("thread") / 1.6)
    pts = [(x, y) for _, x, y in THREAD_NODES]
    # draw thread up to current step
    for i in range(min(step, len(pts) - 1)):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        p = k if i == step - 1 else 1.0
        xe, ye = A.lerp(x0, x1, p), A.lerp(y0, y1, p)
        mid = ((x0 + xe) / 2, (y0 + ye) / 2 + 40)
        path = skia.Path(); path.moveTo(x0, y0); path.quadTo(mid[0], mid[1], xe, ye)
        c.drawPath(path, A.P("#ff2d4b", 0.45, stroke=14, blur=6))
        c.drawPath(path, A.P("#e0102e", stroke=5))
    for i, (ref, x, y) in enumerate(THREAD_NODES):
        lit = i <= step
        if lit:
            A.glow(c, x, y, 60, "#ffd166", 0.55)
        if i == len(THREAD_NODES) - 1 and lit:
            A.rrect(c, x - 7, y - 40, 14, 80, 3, "#fff1c4")
            A.rrect(c, x - 28, y - 22, 56, 14, 3, "#fff1c4")
        else:
            A.circle(c, x, y, 16, "#ffd166" if lit else "#5a3a2a")
            A.circle(c, x, y, 16, "#ffffff" if lit else "#7a5a4a", stroke=3)
        A.text(c, ref, x, y + (52 if i != len(THREAD_NODES) - 1 else 72), 20, "#ffffff" if lit else "#8a6a5a", align="center", weight=800)
    A.text(c, "THE SCARLET THREAD", W - 30, 44, 26, "#ff6b6b", align="right", weight=900)


def bg_memory(c, fr, cast):
    t = fr.t
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, 520, [(0, "#5b2a86", 1), (0.5, "#f25f5c", 1), (1, "#ffb35c", 1)])))
    A.glow(c, 1050, 470, 260, "#ffd36b", 0.8, core=0.3)
    A.circle(c, 1050, 470, 90, "#ffd36b")
    c.drawRect(skia.Rect.MakeLTRB(0, 500, W, H), A.P(shader=A.linear(0, 500, 0, H, [(0, "#c9a24a", 1), (1, "#8a6a2a", 1)])))
    for k in range(60):
        x = (k * 37) % W
        c.drawLine(x, 520 + (k * 13) % 180, x + 6, 500 + (k * 13) % 180, A.P("#7a5a20", 0.5, stroke=2))
    # acacia
    c.drawLine(880, 500, 900, 360, A.P("#2b1a10", stroke=16))
    A.fill(c, A.catmull([(760, 360), (860, 310), (1000, 300), (1080, 340), (980, 372), (820, 378)]), "#2b1a10")
    # verse panel with karaoke highlight
    A.rrect(c, 430, 80, 820, 300, 26, "#fff8e7", 0.95)
    A.rrect(c, 430, 80, 820, 300, 26, "#8fd694", stroke=6)
    A.text(c, "MEMORY VERSE", 840, 130, 28, "#3b8a3e", align="center", weight=900)
    verse = "In the beginning God created the heaven and the earth."
    words = verse.split()
    hl = len(words) if fr.line is None else 0
    ln = fr.line
    if ln and ln.get("verse") == "Genesis 1:1":
        hl = karaoke_count(ln, fr.t, len(words))
    lines = A.wrap(verse, 44, 740, 800, family="DejaVu Serif")
    wi = 0
    for li, txt in enumerate(lines):
        f = A.font(44, 800, "DejaVu Serif")
        x = 840 - f.measureText(txt) / 2
        for w_ in txt.split():
            colr = "#e85d04" if wi < hl else "#3b2414"
            ww = A.text(c, w_, x, 210 + li * 62, 44, colr, weight=800, family="DejaVu Serif")
            x += ww + f.measureText(" ")
            wi += 1
    A.text(c, "Genesis 1:1  (KJV)", 840, 350, 26, "#c8102e", align="center", weight=800)
    mv = fr.get("mv_motion")
    if mv:
        a = A.smooth(fr.since("mv_motion") / 0.4)
        lab = {"up": "🙌  HANDS UP HIGH", "point": "☝  POINT TO HEAVEN", "sweep": "🌈  SWEEP THE SKY"}.get(mv, "")
        A.rrect(c, 520, 400, 640, 70, 35, "#3b8a3e", 0.9 * a)
        A.text(c, lab.split("  ")[-1], 840, 447, 34, "#ffffff", a, align="center", weight=900)


CREW_PINS = {"pemba": (30, -74, "ANTARCTICA"), "olive": (15, 50, "EUROPE"), "zeke": (25, 2, "AFRICA"),
             "mei": (104, 32, "ASIA"), "joey": (135, -25, "AUSTRALIA"), "soar": (-100, 45, "NORTH AMERICA"),
             "dusty": (37, 31, "THE LANDS OF THE BIBLE"), "echo": (-62, -6, "SOUTH AMERICA")}
CREW_NAMES = {"pemba": "PEMBA the penguin", "olive": "OLIVE the owl", "zeke": "ZEKE the zebra", "mei": "MEI the panda",
              "joey": "JOEY the kangaroo", "soar": "SOAR the bald eagle", "dusty": "DUSTY the donkey", "echo": "ECHO the macaw"}


def bg_arkcrew(c, fr, cast):
    t = fr.t
    rect = (0, 60, W, H)
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, H, [(0, "#0b4f8a", 1), (1, "#06365f", 1)])))
    for lat in range(-60, 90, 30):
        _, y = mapxy(0, lat, rect)
        c.drawLine(0, y, W, y, A.P("#ffffff", 0.06, stroke=1))
    for poly_ in CONTINENTS:
        pts = [mapxy(lo, la, rect) for lo, la in poly_]
        A.fill(c, A.catmull(pts), "#57b26a")
        A.fill(c, A.catmull(pts), "#2f7d45", stroke=2)
    A.rrect(c, 0, 0, W, 60, 0, "#04223d", 0.85)
    A.text(c, "ARK CREW AROUND THE WORLD", 24, 42, 28, "#5ec8ff", weight=900)
    A.text(c, "7 continents · 1 Creator", W - 24, 42, 22, "#ffd166", align="right", weight=800)
    crew = fr.get("crew")
    for who, (lo, la, cont) in CREW_PINS.items():
        x, y = mapxy(lo, la, rect)
        active = crew == who or crew == "all"
        A.circle(c, x, y, 9 if active else 6, "#ff4d6d" if active else "#ffffff", 0.95)
        if crew == "all":
            c.save(); c.translate(x, y - 50); c.scale(0.42, 0.42)
            A.circle(c, 0, 0, 100, "#ffffff")
            c.save(); clip = skia.Path(); clip.addCircle(0, 0, 96); c.clipPath(clip, skia.ClipOp.kIntersect, True)
            A.circle(c, 0, 0, 96, "#bde0fe")
            A.portrait(c, who, t, fr.mouth(who))
            c.restore(); c.restore()
    if crew and crew != "all":
        lo, la, cont = CREW_PINS[crew]
        x, y = mapxy(lo, la, rect)
        a = A.smooth(fr.since("crew") / 0.5)
        bx, by = (980, 380) if x < 700 else (330, 380)
        c.drawLine(x, y, bx, by, A.P("#ffffff", 0.6 * a, stroke=3))
        c.save(); c.translate(bx, by); s_ = 1.65 * (0.6 + 0.4 * a); c.scale(s_, s_)
        A.circle(c, 0, 0, 104, "#ffffff")
        clip = skia.Path(); clip.addCircle(0, 0, 98)
        c.save(); c.clipPath(clip, skia.ClipOp.kIntersect, True)
        c.drawPaint(A.P(shader=A.linear(0, -100, 0, 100, [(0, "#bde0fe", 1), (1, "#ffffff", 1)])))
        A.portrait(c, crew, t, fr.mouth(crew))
        c.restore(); c.restore()
        A.rrect(c, bx - 190, by + 180, 380, 74, 16, "#04223d", 0.85 * a)
        A.text(c, CREW_NAMES[crew], bx, by + 212, 26, "#ffffff", a, align="center", weight=900)
        A.text(c, cont, bx, by + 242, 20, "#ffd166", a, align="center", weight=800)


def bg_garden(c, fr, cast):
    t = fr.t
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, 480, [(0, "#8ecae6", 1), (0.7, "#ffe5b4", 1), (1, "#ffc98b", 1)])))
    A.glow(c, 1130, 300, 260, "#fff3b0", 0.8, core=0.25)
    A.circle(c, 1130, 300, 55, "#ffe066")
    for k in range(4):
        x = ((t * 12 + k * 380) % (W + 300)) - 150
        for dx, r in ((0, 30), (30, 38), (66, 28)):
            A.circle(c, x + dx, 90 + k * 30, r, "#ffffff", 0.85)
    A.fill(c, A.catmull([(-50, 470), (200, 400), (500, 440), (800, 390), (1100, 430), (1350, 400), (1350, 560), (-50, 560)]), "#7cc576")
    c.drawRect(skia.Rect.MakeLTRB(0, 500, W, H), A.P(shader=A.linear(0, 500, 0, H, [(0, "#5fa84f", 1), (1, "#3f7d36", 1)])))
    for x in range(0, W, 46):  # fence
        A.rrect(c, x, 420, 18, 90, 4, "#f2e6d0")
    A.rrect(c, 0, 440, W, 10, 2, "#e6d6b8")
    A.rrect(c, 0, 475, W, 10, 2, "#e6d6b8")
    for bx in (60, 520):  # garden beds
        A.rrect(c, bx, 600, 380, 60, 10, "#6b4423")
        A.rrect(c, bx + 8, 596, 364, 20, 8, "#4a2e18")
        for k in range(6):
            x = bx + 30 + k * 60
            if (k + bx) % 3 == 0:
                for j in range(3):
                    A.ellipse(c, x + (j - 1) * 6, 580, 4, 16, "#3faa3f", rot=(j - 1) * 20)
                A.fill(c, A.poly([(x - 6, 598), (x + 6, 598), (x, 625)]), "#ff8c1a")
            elif (k + bx) % 3 == 1:
                A.circle(c, x, 580, 18, "#2f8f46")
                A.circle(c, x - 8, 574, 10, "#3cae5c")
            else:
                line_ = A.P("#3faa3f", stroke=3)
                c.drawLine(x, 600, x, 560, line_)
                A.circle(c, x - 8, 572, 7, "#e63946")
                A.circle(c, x + 7, 564, 7, "#e63946")
    # little pear tree (right)
    c.drawLine(1080, 690, 1080, 430, A.P("#6b4423", stroke=18))
    A.fill(c, A.catmull([(940, 380), (1000, 300), (1100, 280), (1200, 320), (1220, 400), (1120, 440), (1000, 430)]), "#4caf50")
    A.fill(c, A.catmull([(980, 360), (1040, 310), (1120, 300), (1180, 340), (1120, 380)]), "#66bb6a", 0.8)
    if fr.get("garden_map"):
        a = A.smooth(fr.since("garden_map") / 1.2)
        map_scroll(c, 640, 220, 360 * (0.5 + 0.5 * a), 160, t, reveal=max(0.05, a))
    if fr.get("splash"):
        e = fr.since("splash")
        ex = cast.get("eternity", {"x": 0.32})["x"] * W
        tt = min(e, 1.0)
        for k in range(46):
            u = (k * 0.618) % 1
            v = (k * 0.377) % 1
            x = A.lerp(640, ex + (u - 0.5) * 170, A.smooth(tt))
            y = A.lerp(230, 330 + v * 90, tt) - 170 * math.sin(math.pi * tt) * (0.6 + 0.4 * v)
            if e < 1.1:
                A.circle(c, x, y, 4 + (k % 4), "#4fc3f7", 0.85)
        if e > 0.9:
            for k in range(8):
                yy = 330 + ((fr.t * 140 + k * 37) % 260)
                A.ellipse(c, ex - 45 + k * 13, yy, 3, 6, "#4fc3f7", 0.75)


def bg_credits(c, fr, cast):
    c.drawPaint(A.P(shader=A.linear(0, 0, 0, H, [(0, "#070b24", 1), (1, "#2a1540", 1)])))
    stars(c, fr.t, 120, 0.8)
    m = fr.ctx.meta
    lines = [("THE ALPHA & OMEGA MAP", 46, "#ffd166"), (f"Season {m.get('season')} · Episode {m.get('number')}: {m.get('title')}", 28, "#ffffff"),
             ("", 20, "#fff"), (f"Scripture: {m.get('passage')}   ·   Memory verse: {m.get('memory')}", 24, "#ffb3c1"),
             ("", 20, "#fff"), ("STARRING", 22, "#ffd166"), ("Dad · Mom · Eternity · Blessing · Grace & Truth", 26, "#ffffff"),
             ("Selah the Lamb", 26, "#ffffff"), ("Echo · Eb · Kami · Peace the Pear", 26, "#ffffff"),
             ("The Ark Crew: Pemba · Olive · Zeke · Mei · Joey · Soar · Dusty", 24, "#ffffff"),
             ("and Drakon, with Doubt, Fear & Pride", 24, "#b39ddb"), ("", 20, "#fff"),
             ("Scripture quotations: King James Version (public domain)", 22, "#ffffff"),
             ("Voices: neural text-to-speech · Music & sound: original, generated in code", 22, "#ffffff"),
             ("Animation: drawn in code, frame by frame", 22, "#ffffff"), ("", 20, "#fff"),
             ("“I am Alpha and Omega, the beginning and the end, the first and the last.”", 24, "#ffd166"),
             ("Revelation 22:13", 22, "#ffb3c1"), ("", 20, "#fff"), ("Next: Waypoint 2 — Genesis 1:6–8", 28, "#5ec8ff")]
    y = H + 20 - fr.lt * 38
    for txt, sz, colr in lines:
        if -40 < y < H + 40:
            A.text(c, txt, W / 2, y, sz, colr, align="center", weight=800 if sz > 25 else 600)
        y += sz + 26


# =================================================================== overlays
def karaoke_count(ln, t, nwords):
    def norm(s):
        return [w for w in re.sub(r"[^a-z0-9' ]", " ", s.lower()).split() if w]
    vt = norm(ln.get("verse_text") or "")
    sp = norm(ln["text"])
    if not vt or sp[: len(vt)] != vt:
        return nwords
    el = t - ln["t0"]
    k = sum(1 for (o, d, w) in ln["words"] if o <= el)
    return min(nwords, k)


def verse_card(c, fr):
    ln = fr.line
    bg = fr.scene["bg"]
    if not ln or not ln.get("verse") or bg in ("memory",):
        return
    text_ = ln["verse_text"]
    ref = ln["verse"].replace("-", "–")
    words = text_.split()
    hl = karaoke_count(ln, fr.t, len(words))
    size = 30 if len(text_) < 140 else 26
    x0 = 330 if bg in ("thread", "arkcrew") else 120
    maxw = W - x0 - 120 - 40
    lines = A.wrap(text_, size, maxw, 600, family="DejaVu Serif")
    hgt = 70 + len(lines) * (size + 12)
    y0 = H - hgt - 26
    a = A.smooth((fr.t - ln["t0"]) / 0.35) * A.smooth((ln["t1"] + 0.3 - fr.t) / 0.3)
    c.saveLayerAlpha(None, int(255 * a))
    A.rrect(c, x0, y0, W - x0 - 120 + 40, hgt, 18, "#fbf3df", 0.96)
    A.rrect(c, x0, y0, W - x0 - 120 + 40, hgt, 18, "#c9a24a", stroke=4)
    A.text(c, ref.upper() + "  (KJV)", x0 + 26, y0 + 38, 20, "#c8102e", weight=800)
    f = A.font(size, 600, "DejaVu Serif")
    sp = f.measureText(" ")
    wi = 0
    for li, txt in enumerate(lines):
        x = x0 + 26
        for w_ in txt.split():
            colr = "#3b2414" if wi < hl else "#9c8a72"
            x += A.text(c, w_, x, y0 + 74 + li * (size + 12), size, colr, weight=600, family="DejaVu Serif") + sp
            wi += 1
    c.restore()


def banner(c, fr):
    if "banner" not in fr.S:
        return
    d = fr.since("banner")
    if d > 3.8:
        return
    txt, sub, colr = fr.get("banner")
    a = A.smooth(d / 0.35) * A.smooth((3.8 - d) / 0.5)
    sc = 0.8 + 0.2 * A.smooth(d / 0.4) + 0.04 * math.sin(d * 6) * (1 - A.smooth(d / 1.2))
    c.save()
    c.translate(W / 2, 330)
    c.scale(sc, sc)
    c.saveLayerAlpha(None, int(255 * a))
    w_ = A.font(70, 900).measureText(txt) + 120
    A.rrect(c, -w_ / 2, -95, w_, 190, 40, "#120a2a", 0.85)
    A.rrect(c, -w_ / 2, -95, w_, 190, 40, colr, stroke=6)
    A.text(c, txt, 0, 10, 70, colr, align="center", weight=900, shadow=3)
    if sub:
        A.text(c, sub, 0, 62, 30, "#ffffff", align="center", weight=700)
    c.restore()
    c.restore()


def name_tag(c, fr):
    if "tag" not in fr.S:
        return
    d = fr.since("tag")
    if d > 4.6:
        return
    who, label = fr.get("tag")
    slide = A.smooth(d / 0.35) * A.smooth((4.6 - d) / 0.35)
    colr = SPEAKER_COLORS.get(who, "#ffd166")
    w_ = A.font(26, 800).measureText(label) + 60
    x = -w_ + slide * (w_ + 30)
    A.rrect(c, x, 600, w_, 56, 12, "#0e0b1f", 0.88)
    A.rrect(c, x, 600, 12, 56, 4, colr)
    A.text(c, label, x + 32, 638, 26, "#ffffff", weight=800)


def caption(c, fr):
    if "caption" not in fr.S:
        return
    d = fr.since("caption")
    if d > 3.6:
        return
    a = A.smooth(d / 0.5) * A.smooth((3.6 - d) / 0.6)
    A.rrect(c, W / 2 - 260, 24, 520, 58, 29, "#000000", 0.55 * a)
    A.text(c, fr.get("caption"), W / 2, 63, 30, "#ffffff", a, align="center", weight=600, italic=True)


def hud(c, fr):
    if fr.scene["bg"] != "deep" or not fr.get("hud"):
        return
    m = fr.ctx.meta
    A.rrect(c, 20, 18, 380, 44, 22, "#000000", 0.45)
    A.circle(c, 44, 40, 9, "#ffd166")
    A.text(c, f"WAYPOINT {m.get('waypoint', 1)} / 2,500  ·  {m.get('passage', '').upper()}", 62, 47, 17, "#ffffff", weight=800)


def led_inset(c, fr):
    if not fr.get("led_inset"):
        return
    a = A.smooth(fr.since("led_inset") / 0.4)
    c.saveLayerAlpha(None, int(255 * a))
    x0, y0 = 860, 40
    A.rrect(c, x0, y0, 390, 230, 20, "#0d2746", 0.95)
    A.rrect(c, x0, y0, 390, 230, 20, "#f4a259", stroke=4)
    A.text(c, "THE DIODE: A ONE-WAY DOOR", x0 + 195, y0 + 36, 20, "#f4a259", align="center", weight=900)
    A.rrect(c, x0 + 30, y0 + 90, 60, 90, 8, "#2f3a4a")
    A.text(c, "+", x0 + 60, y0 + 112, 26, "#ff6b6b", align="center", weight=900)
    A.text(c, "−", x0 + 60, y0 + 172, 26, "#7fb2e5", align="center", weight=900)
    c.drawLine(x0 + 90, y0 + 110, x0 + 250, y0 + 110, A.P("#ffcf4a", stroke=4))
    c.drawLine(x0 + 90, y0 + 160, x0 + 250, y0 + 160, A.P("#ffcf4a", stroke=4))
    tri = A.poly([(x0 + 250, y0 + 95), (x0 + 250, y0 + 175), (x0 + 300, y0 + 135)])
    A.fill(c, tri, "#ffffff")
    c.drawLine(x0 + 302, y0 + 92, x0 + 302, y0 + 178, A.P("#ffffff", stroke=5))
    A.text(c, "long leg (+)", x0 + 170, y0 + 100, 16, "#ffffff", align="center", weight=700)
    A.text(c, "short leg (−)", x0 + 170, y0 + 190, 16, "#ffffff", align="center", weight=700)
    ph = (fr.t * 1.5) % 1
    A.circle(c, x0 + 90 + ph * 160, y0 + 110, 6, "#fff6b0")
    A.text(c, "current flows only one way →", x0 + 195, y0 + 218, 16, "#9fe6b8", align="center", weight=700)
    c.restore()


# =================================================================== frame
BGS = {"dark": bg_dark, "title": bg_title, "living_room": bg_living, "travel": bg_travel, "deep": bg_deep,
       "lab": bg_lab, "booknook": bg_booknook, "quiz": bg_quiz, "thread": bg_thread, "memory": bg_memory,
       "arkcrew": bg_arkcrew, "garden": bg_garden, "credits": bg_credits}
FGS = {"living_room": fg_living, "deep": fg_deep}


def camera(fr, cast):
    bg = fr.scene["bg"]
    lay = LAYOUT.get(bg)
    if not lay or not lay[2]:
        return 1.0, 0.0, 0.0
    ln = fr.ctx.last_line(fr.t)

    def target(l):
        if l and l["who"] in cast and l["t0"] >= fr.scene["t0"] - 0.01:
            return cast[l["who"]]["x"]
        return 0.5

    cur = target(ln)
    i = ln["i"] if ln else -1
    prev = target(fr.ctx.says[i - 1]) if i > 0 else 0.5
    k = A.smooth((fr.t - ln["t0"]) / 1.0) if ln else 1.0
    fx = A.lerp(prev, cur, k)
    zoom = 1.06 + 0.015 * math.sin(fr.t * 0.21)
    shake = fr.sfx_recent(("roar", "thunder", "lightburst", "snatch", "hit"), 0.9)
    sx = math.sin(fr.t * 53) * 7 * shake
    sy = math.cos(fr.t * 47) * 5 * shake
    return zoom, (0.5 - fx) * W * 0.07 + sx, sy


def draw_frame(c, ctx, t):
    fr = Frame(ctx, t)
    bg = fr.scene["bg"]
    cast = cast_at(fr)
    c.clear(skia.ColorBLACK)
    zoom, dx, dy = camera(fr, cast)
    c.save()
    c.translate(W / 2 + dx, H / 2 + dy)
    c.scale(zoom, zoom)
    c.translate(-W / 2, -H / 2)
    fn = BGS.get(bg, bg_dark)
    if bg in ("dark", "title", "travel"):
        fn(c, fr)
    else:
        fn(c, fr, cast) if bg not in ("living_room",) else fn(c, fr)
    lay = LAYOUT.get(bg)
    if lay:
        draw_cast(c, fr, cast, lay[0], lay[1])
    if bg in FGS:
        FGS[bg](c, fr, cast)
    c.restore()
    verse_card(c, fr)
    led_inset(c, fr)
    hud(c, fr)
    caption(c, fr)
    name_tag(c, fr)
    banner(c, fr)
    # scene fades (dip to black)
    sc = fr.scene
    fade_in = sc["fade"]
    a = 0.0
    if fade_in > 0 and fr.lt < fade_in:
        a = max(a, 1 - fr.lt / fade_in)
    if fr.si + 1 < len(ctx.scenes):
        nf = ctx.scenes[fr.si + 1]["fade"]
        if nf > 0 and sc["t1"] - t < nf:
            a = max(a, 1 - (sc["t1"] - t) / nf)
    if fr.si == len(ctx.scenes) - 1 and sc["t1"] - t < 2.0:
        a = max(a, 1 - (sc["t1"] - t) / 2.0)
    if a > 0:
        c.drawPaint(A.P("#000000", min(1.0, a)))


# =================================================================== output
def stills(tl, times, out_dir):
    from PIL import Image
    os.makedirs(out_dir, exist_ok=True)
    ctx = Ctx(tl)
    arr = np.zeros((H, W, 4), np.uint8)
    surf = skia.Surface(arr)
    c = surf.getCanvas()
    for t in times:
        draw_frame(c, ctx, t)
        p = os.path.join(out_dir, f"still_{t:07.1f}.png")
        Image.fromarray(arr[:, :, :3].copy()).save(p)
        print(p)


def render_chunk(tl_path, f0, f1, out):
    tl = pickle.load(open(tl_path, "rb"))
    ctx = Ctx(tl)
    arr = np.zeros((H, W, 4), np.uint8)
    surf = skia.Surface(arr)
    c = surf.getCanvas()
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-tune", "animation",
           "-pix_fmt", "yuv420p", "-threads", "2", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(f0, f1):
        draw_frame(c, ctx, f / FPS)
        p.stdin.write(arr.tobytes())
        if (f - f0) % 480 == 0:
            print(f"  chunk {os.path.basename(out)}: frame {f - f0}/{f1 - f0}", flush=True)
    p.stdin.close()
    p.wait()


def _chunk_ok(path, frames):
    """True if a chunk from an earlier run is already complete (lets a build resume)."""
    if not os.path.exists(path):
        return False
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", path], capture_output=True, text=True)
    try:
        return int(r.stdout.strip()) == frames
    except ValueError:
        return False


def render_video(tl, build, workers=4, preview=None):
    tl_path = os.path.join(build, "timeline.pkl")
    total = int(tl["duration"] * FPS)
    f_start, f_end = 0, total
    if preview:
        f_start = int(preview[0] * FPS)
        f_end = min(total, f_start + int(preview[1] * FPS))
    n = f_end - f_start
    k = max(1, workers * 3)
    bounds = [f_start + n * i // k for i in range(k + 1)]
    chunks = [os.path.join(build, f"chunk_{i:02d}.mp4") for i in range(k)]
    procs, queue = [], [i for i in range(k) if not _chunk_ok(chunks[i], bounds[i + 1] - bounds[i])]
    import time
    t0 = time.time()
    while queue or procs:
        while queue and len(procs) < workers:
            i = queue.pop(0)
            procs.append(subprocess.Popen([sys.executable, os.path.abspath(__file__), "--chunk", tl_path,
                                           str(bounds[i]), str(bounds[i + 1]), chunks[i]]))
        for p in list(procs):
            if p.poll() is not None:
                if p.returncode:
                    raise RuntimeError("render worker failed")
                procs.remove(p)
        time.sleep(0.5)
    print(f"rendered {n} frames in {time.time() - t0:.0f}s")
    lst = os.path.join(build, "chunks.txt")
    with open(lst, "w") as f:
        for ch in chunks:
            f.write(f"file '{ch}'\n")
    video = os.path.join(build, "video.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video], check=True)
    audio = os.path.join(build, "audio.wav")
    subs = os.path.join(build, "subtitles.srt")
    m = tl["meta"]
    name = f"{m['code']}_{m['title'].replace(' ', '_')}" + ("_preview" if preview else "")
    out = os.path.join(build, name + ".mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", video]
    if preview:
        cmd += ["-ss", str(f_start / FPS), "-t", str(n / FPS)]
    cmd += ["-i", audio]
    if not preview and os.path.exists(subs):
        cmd += ["-i", subs, "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:s", "mov_text", "-metadata:s:s:0", "language=eng"]
    else:
        cmd += ["-map", "0:v", "-map", "1:a"]
    cmd += ["-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-t", f"{n / FPS:.3f}", "-movflags", "+faststart",
            "-metadata", f"title=The Alpha & Omega Map — {m['code']}: {m['title']}", out]
    subprocess.run(cmd, check=True)
    return out


if __name__ == "__main__":
    if sys.argv[1] == "--chunk":
        render_chunk(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5])
