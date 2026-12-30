"""Procedural acting: turns the compiled timeline into per-frame animation for
every character (the 'bake').

Layers, bottom to top:
  stance + breathing + weight shift  ->  locomotion (walk/run cycles)  ->
  attention (head, eyes, body turn toward whoever matters, with springs)  ->
  speech (lip-sync visemes from word timings + loudness, head nods and brow
  lifts on stressed words, a gesture per sentence with beat accents)  ->
  listening (reaction moods, nods)  ->  explicit actions (jump, cheer, startle,
  laugh, point, pray, ...)  ->  blinks.
All randomness is seeded, so every render is identical."""
import math
import re

import numpy as np

from . import rig
from .critters import CRIT_NEUTRAL, HEIGHTS
from .kit import clamp, fbm, lerp, noise, rand, smooth, spring_step, window

FPS = 24
HUMANS = set(rig.SPEC)
CRITS = {"truth", "selah", "drakon", "doubt", "fear", "pride", "echo", "eb", "kami"}
OFFSCREEN = {"narrator"}

CAT_KEYS = ("handL", "handR", "holdL", "holdR")

# ------------------------------------------------------------------ faces
MOODS = {
    #            brow  ang   smile lid   lower happy blush open  round pupil tears sweat nod  ex   ey
    "neutral":  (0.0, 0.0, 0.25, 0.0, 0.0, 0.0, 0.25, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0),
    "happy":    (0.25, 0.0, 0.85, 0.0, 0.18, 0.0, 0.5, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0),
    "excited":  (0.65, 0.0, 1.0, 0.0, 0.1, 0.0, 0.6, 0.22, 0.0, 1.1, 0.0, 0.0, -0.05, 0.0, 0.0),
    "laugh":    (0.4, 0.0, 1.0, 0.0, 0.0, 1.0, 0.7, 0.5, 0.0, 1.0, 0.0, 0.0, -0.1, 0.0, 0.0),
    "sad":      (0.15, 0.85, -0.55, 0.35, 0.0, 0.0, 0.2, 0.0, 0.0, 1.0, 0.0, 0.0, 0.2, 0.0, 0.3),
    "cry":      (0.2, 0.95, -0.7, 0.4, 0.0, 0.0, 0.5, 0.1, 0.0, 1.0, 0.8, 0.0, 0.25, 0.0, 0.4),
    "scared":   (0.9, 0.75, -0.45, -0.15, 0.0, 0.0, 0.1, 0.12, 0.2, 0.72, 0.0, 0.6, 0.05, 0.0, 0.0),
    "surprised": (1.0, 0.2, 0.0, -0.15, 0.0, 0.0, 0.3, 0.38, 0.65, 0.82, 0.0, 0.0, -0.08, 0.0, 0.0),
    "awe":      (0.75, 0.3, 0.4, -0.1, 0.0, 0.0, 0.5, 0.25, 0.45, 1.15, 0.0, 0.0, -0.18, 0.0, -0.5),
    "angry":    (-0.25, -0.95, -0.5, 0.3, 0.15, 0.0, 0.4, 0.0, 0.0, 0.9, 0.0, 0.0, 0.08, 0.0, 0.0),
    "frustrated": (-0.1, -0.7, -0.35, 0.28, 0.1, 0.0, 0.4, 0.0, 0.0, 1.0, 0.0, 0.2, 0.05, 0.0, 0.0),
    "worried":  (0.45, 0.65, -0.2, 0.05, 0.0, 0.0, 0.2, 0.0, 0.0, 0.9, 0.0, 0.0, 0.05, 0.0, 0.0),
    "thinking": (0.35, -0.2, 0.05, 0.12, 0.0, 0.0, 0.25, 0.0, 0.0, 1.0, 0.0, 0.0, -0.08, 0.5, -0.7),
    "proud":    (0.2, -0.1, 0.75, 0.28, 0.1, 0.0, 0.3, 0.0, 0.0, 1.0, 0.0, 0.0, -0.12, 0.0, 0.0),
    "sorry":    (0.25, 0.75, -0.2, 0.3, 0.0, 0.0, 0.5, 0.0, 0.0, 1.0, 0.0, 0.0, 0.3, 0.0, 0.5),
    "determined": (-0.05, -0.45, 0.3, 0.15, 0.1, 0.0, 0.35, 0.0, 0.0, 1.0, 0.0, 0.0, -0.05, 0.0, 0.0),
    "tender":   (0.3, 0.35, 0.6, 0.18, 0.15, 0.0, 0.7, 0.0, 0.0, 1.1, 0.0, 0.0, 0.08, 0.0, 0.0),
    "sly":      (-0.1, -0.5, 0.6, 0.35, 0.1, 0.0, 0.2, 0.0, 0.0, 0.8, 0.0, 0.0, 0.05, 0.0, 0.0),
    "skeptical": (0.0, -0.3, -0.1, 0.25, 0.0, 0.0, 0.2, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.3, 0.0),
    "whisper":  (0.3, 0.3, 0.1, 0.1, 0.0, 0.0, 0.3, 0.0, 0.0, 1.0, 0.0, 0.0, 0.05, 0.0, 0.0),
}
MOOD_KEYS = ("brow", "ang", "smile", "lid", "lower", "happy", "blush", "open", "round", "pupil", "tears", "sweat",
             "nod", "ex", "ey")

# ------------------------------------------------------------------ visemes
VOW = {"a": (0.9, 0.55, 0.0), "e": (0.6, 0.85, 0.0), "i": (0.5, 0.9, 0.0), "o": (0.8, 0.0, 0.9),
       "u": (0.55, 0.0, 1.0), "y": (0.45, 0.7, 0.0)}
CON = {"m": (0.0, 0.1, 0.0), "b": (0.0, 0.1, 0.0), "p": (0.0, 0.1, 0.0), "f": (0.12, 0.45, 0.0),
       "v": (0.12, 0.45, 0.0), "w": (0.25, 0.0, 0.95), "q": (0.25, 0.0, 0.9), "r": (0.32, 0.15, 0.5),
       "l": (0.38, 0.4, 0.0), "t": (0.25, 0.55, 0.0), "d": (0.28, 0.5, 0.0), "n": (0.25, 0.45, 0.0),
       "s": (0.15, 0.75, 0.0), "z": (0.15, 0.75, 0.0), "c": (0.3, 0.5, 0.0), "k": (0.35, 0.35, 0.0),
       "g": (0.35, 0.35, 0.0), "h": (0.5, 0.35, 0.0), "j": (0.3, 0.2, 0.55), "x": (0.25, 0.6, 0.0)}


def viseme_keys(words):
    """[(t, open, wide, round)] keyframes for a line from its word timings."""
    keys = [(0.0, 0.0, 0.0, 0.0)]
    for off, dur, w in words:
        letters = [ch for ch in w.lower() if ch.isalpha()]
        if not letters:
            continue
        # digraphs
        units = []
        i = 0
        while i < len(letters):
            two = "".join(letters[i:i + 2])
            if two in ("sh", "ch"):
                units.append(("j", 1.0)); i += 2; continue
            if two == "th":
                units.append(("t", 0.8)); i += 2; continue
            if two in ("oo", "ou"):
                units.append(("u", 1.6)); i += 2; continue
            if two in ("ee", "ea"):
                units.append(("i", 1.6)); i += 2; continue
            ch = letters[i]
            units.append((ch, 1.6 if ch in VOW else 1.0))
            i += 1
        # silent trailing e
        if len(units) > 2 and units[-1][0] == "e":
            units = units[:-1]
        total = sum(wt for _, wt in units)
        t = off
        for ch, wt in units:
            d = dur * wt / total
            o, wd, rd = VOW.get(ch) or CON.get(ch, (0.3, 0.3, 0.0))
            keys.append((t + d * 0.5, o, wd, rd))
            t += d
        keys.append((off + dur + 0.04, 0.05, 0.1, 0.0))
    return keys


def sample_keys(keys, t):
    if t <= keys[0][0]:
        return keys[0][1:]
    lo, hi = 0, len(keys) - 1
    if t >= keys[hi][0]:
        return keys[hi][1:]
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if keys[mid][0] <= t:
            lo = mid
        else:
            hi = mid
    a, b = keys[lo], keys[hi]
    u = (t - a[0]) / max(1e-6, b[0] - a[0])
    u = u * u * (3 - 2 * u)
    return tuple(a[i] + (b[i] - a[i]) * u for i in range(1, 4))


def stress_times(say):
    """Times (absolute) of emphasised words, at most one per 0.42 s."""
    out = []
    text = say["text"]
    excl = "!" in text
    last = -9
    for i, (off, dur, w) in enumerate(say["words"]):
        clean = re.sub(r"[^A-Za-z']", "", w)
        if not clean:
            continue
        strong = (len(clean) >= 5 or clean.isupper() and len(clean) > 1 or i == 0
                  or (excl and i == len(say["words"]) - 1))
        if strong and off - last > 0.42:
            out.append(say["t0"] + off)
            last = off
    return out


def sentences(say):
    """Split a line's words into sentence groups -> list of (t_start, t_end, sentence_text)."""
    parts = re.split(r"(?<=[.!?])\s+", say["text"].strip())
    words = say["words"]
    out, wi = [], 0
    for ptxt in parts:
        n = len(re.findall(r"[A-Za-z0-9']+", ptxt))
        if n == 0:
            continue
        seg = words[wi:wi + n] if wi < len(words) else []
        wi += n
        if seg:
            out.append((say["t0"] + seg[0][0], say["t0"] + seg[-1][0] + seg[-1][1], ptxt))
    if not out:
        out = [(say["t0"], say["t1"], say["text"])]
    return out


GESTURE_ACTS = {"explain", "explain2", "both", "shrug", "point", "pointL", "point_up", "wave", "cheer", "fist",
                "reach", "hips", "chest", "pray", "think", "scared", "cover_mouth", "facepalm", "head_scratch",
                "hold", "hold2", "hug_self", "arms_out", "count", "rest"}


def choose_gesture(who, text, mood, idx):
    t = text.lower()
    h = int(rand(idx * 7 + len(text), 11) * 1000)
    if mood in ("scared",):
        return "scared" if h % 2 else "hug_self"
    if mood in ("sad", "sorry", "cry"):
        return "chest" if h % 3 == 0 else "rest"
    if mood == "thinking":
        return "think"
    if re.search(r"\b(look|see|there|that one|this|over here|watch)\b", t):
        return "point"
    if re.match(r"\s*(i|i'm|i'll|i've|me|my)\b", t) and h % 3 != 0:
        return "chest"
    if t.strip().endswith("?") and re.search(r"\b(why|what|how|where|who)\b", t):
        return "shrug" if h % 2 else "both"
    if "!" in t and mood in ("excited", "happy") and len(t.split()) <= 5:
        return "cheer" if who == "grace" or h % 2 else "fist"
    pool = ["explain", "both", "explain2", "explain", "count", "rest"]
    if who == "eternity":
        pool = ["explain", "count", "explain2", "both", "hips"]
    if who == "blessing":
        pool = ["explain", "point_up", "both", "explain2"]
    if who == "grace":
        pool = ["both", "explain", "explain2", "reach"]
    return pool[h % len(pool)]


def pulse(u, w=0.09, c=0.07):
    return math.exp(-((u - c) / w) ** 2)


# ------------------------------------------------------------------ the bake


class Track:
    """Per-character channel storage for the whole episode."""

    def __init__(self, n, keys):
        self.n = n
        self.vals = {k: np.zeros(n, np.float32) for k in keys}
        self.cat = {k: [None] * n for k in CAT_KEYS}
        self.present = np.zeros(n, bool)

    def pose(self, f):
        d = {k: float(v[f]) for k, v in self.vals.items()}
        for k, v in self.cat.items():
            if v[f] is not None:
                d[k] = v[f]
        return d


HUMAN_KEYS = ("x", "y", "z", "alpha", "lean", "squash", "breathe", "turn", "head_turn", "head_tilt", "nod", "eye_x",
              "eye_y", "blink", "lid", "lower_lid", "brow_l", "brow_r", "brow_ang", "open", "wide", "round",
              "smile", "happy_eyes", "blush", "tears", "sweat", "pupil", "armL1", "armL2", "armR1", "armR2",
              "legL1", "legL2", "legR1", "legR2", "glow", "pop", "spin", "speaking")
CRIT_KEYS = tuple(sorted(set(CRIT_NEUTRAL) | {"x", "y", "z", "pop", "speaking", "face"}))


def char_height(who):
    if who in HUMANS:
        return rig.height(who)
    return HEIGHTS.get(who, 150)


def walk_speed(who, run=False):
    h = char_height(who)
    base = 150 + h * 0.4
    if who in ("truth",):
        base = 320
    if who == "drakon":
        base = 260
    return base * (2.3 if run else 1.0)


def _target_x(target, chars_x, me):
    if target is None:
        return None
    if isinstance(target, (int, float)):
        return float(target)
    if target in chars_x:
        return chars_x[target]
    return None


def bake(tl, scene_sets=None, verbose=True):
    """Return {who: Track} covering every frame of the episode."""
    n = int(math.ceil(tl["duration"] * FPS)) + 1
    whos = set()
    for s in tl["scenes"]:
        whos |= set(s["cast"])
    for m in tl["moves"]:
        whos.add(m["who"])
    for s in tl["says"]:
        whos.add(s["who"])
    whos -= OFFSCREEN
    tracks = {w: Track(n, HUMAN_KEYS if w in HUMANS else CRIT_KEYS) for w in whos}

    says_by = {}
    for s in tl["says"]:
        says_by.setdefault(s["who"], []).append(s)
        s["_vis"] = viseme_keys(s["words"])
        s["_stress"] = stress_times(s)
        s["_sent"] = sentences(s)
        s["_gest"] = [s["act"] if (s["act"] in GESTURE_ACTS and k == 0) else
                      (s["act"] if s["act"] in GESTURE_ACTS and len(s["_sent"]) == 1 else
                       choose_gesture(s["who"], st[2], s["mood"], s["i"] * 5 + k))
                      for k, st in enumerate(s["_sent"])]

    for si, sc in enumerate(tl["scenes"]):
        f0, f1 = int(round(sc["t0"] * FPS)), min(n, int(round(sc["t1"] * FPS)) + 1)
        if f1 <= f0:
            continue
        moves = sorted([m for m in tl["moves"] if m["scene"] == si], key=lambda m: m["t"])
        dos = [d for d in tl["dos"] if d["scene"] == si]
        looks = sorted([lk for lk in tl["looks"] if lk["scene"] == si], key=lambda lk: lk["t"])
        moods = sorted([m for m in tl["moods"] if m["scene"] == si], key=lambda m: m["t"])
        says = [s for s in tl["says"] if s["scene"] == si]
        lies = [s for s in says if s["lie"]]
        in_scene = (set(sc["cast"]) | {m["who"] for m in moves} | {s["who"] for s in says}) - OFFSCREEN
        # ---- positions: build per-char segments
        pos = {}
        for who in in_scene:
            spec = sc["cast"].get(who)
            segs = []
            if spec is not None:
                state = dict(x=float(spec.get("x", 0)), z=float(spec.get("z", 0)), present=True,
                             face=spec.get("face", 1))
            else:
                state = dict(x=0.0, z=0.0, present=False, face=1)
            init = dict(state)
            for m in moves:
                if m["who"] != who:
                    continue
                x0 = state["x"]
                z0 = state["z"]
                if m["kind"] == "enter":
                    x1 = float(m["x"])
                    frm = m["frm"]
                    if frm is None:
                        frm = x1 - 900 if x1 < 1200 else x1 + 900
                    x0 = float(frm) if m["how"] == "walk" else x1
                    z1 = m["z"] if m["z"] is not None else z0
                    z0 = z1
                elif m["kind"] == "leave":
                    to = m["to"]
                    if to is None:
                        to = x0 - 1000 if x0 < 1200 else x0 + 1000
                    x1 = float(to) if m["how"] == "walk" else x0
                    z1 = z0
                else:
                    x1 = float(m["x"])
                    z1 = m["z"] if m["z"] is not None else z0
                dur = m["dur"]
                if dur is None:
                    dur = abs(x1 - x0) / walk_speed(who, m["run"]) + 0.35 if m["how"] == "walk" else 0.8
                segs.append(dict(t0=m["t"], t1=m["t"] + max(dur, 0.05), x0=x0, x1=x1, z0=z0, z1=z1, kind=m["kind"],
                                 how=m["how"], run=m["run"], face=m.get("face")))
                state["x"], state["z"] = x1, z1
            pos[who] = (init, segs)

        def where(who, t):
            init, segs = pos[who]
            x, z, present = init["x"], init["z"], init["present"]
            moving, seg_now, alpha, popv = 0.0, None, 1.0, 1.0
            for sg in segs:
                if t < sg["t0"]:
                    break
                if sg["kind"] == "enter" and t >= sg["t0"]:
                    present = True
                u = clamp((t - sg["t0"]) / (sg["t1"] - sg["t0"]))
                if sg["how"] == "walk":
                    e = smooth(u) if not sg["run"] else (u * u * (3 - 2 * u) * 0.3 + u * 0.7)
                    x = lerp(sg["x0"], sg["x1"], e)
                else:
                    x = sg["x1"]
                z = lerp(sg["z0"], sg["z1"], smooth(u))
                if t < sg["t1"]:
                    seg_now = sg
                    if sg["how"] == "walk":
                        moving = 1.0
                    if sg["kind"] == "enter" and sg["how"] in ("pop", "fade", "fly"):
                        popv = u
                    if sg["kind"] == "leave" and sg["how"] in ("pop", "fade", "fly"):
                        popv = 1 - u
                if sg["kind"] == "leave" and t >= sg["t1"]:
                    present = False
            return x, z, present, moving, seg_now, popv

        # ---- per-frame simulation
        rng_seed = {w: (sum(ord(ch) for ch in w) * 31 + si * 7) for w in in_scene}
        sim = {w: {} for w in in_scene}
        prev_x = {}
        phase = {w: 0.0 for w in in_scene}
        last_target = {w: None for w in in_scene}
        last_ht = {w: 0.0 for w in in_scene}
        blink_t = {w: f0 / FPS + rand(rng_seed[w], 3) * 2.0 for w in in_scene}
        idle_g = {w: (f0 / FPS + 3 + rand(rng_seed[w], 5) * 4, None, 0.0) for w in in_scene}
        face = {w: pos[w][0]["face"] for w in in_scene}
        base_mood = {w: sc["cast"].get(w, {}).get("mood", "neutral") for w in in_scene}
        hold = {w: (sc["cast"].get(w, {}).get("hold"), None) for w in in_scene}

        for f in range(f0, f1):
            t = f / FPS
            chars_x = {}
            info = {}
            for who in in_scene:
                x, z, present, moving, seg, popv = where(who, t)
                info[who] = (x, z, present, moving, seg, popv)
                if present:
                    chars_x[who] = x
            # who is speaking right now?
            cur_say = None
            for s in says:
                if s["t0"] - 0.05 <= t < s["t1"] + 0.05:
                    cur_say = s
            for who in in_scene:
                x, z, present, moving, seg, popv = info[who]
                tr = tracks[who]
                tr.present[f] = present
                if not present:
                    sim[who] = {}
                    prev_x[who] = x
                    continue
                st = sim[who]
                seed = rng_seed[who]
                is_h = who in HUMANS
                H = char_height(who)
                dx_move = x - prev_x.get(who, x)
                prev_x[who] = x
                dirn = 0
                if abs(dx_move) > 0.05:
                    dirn = 1 if dx_move > 0 else -1
                # ---------------- mood
                md = base_mood[who]
                for m in moods:
                    if m["t"] <= t and who in m["moods"]:
                        md = m["moods"][who]
                        base_mood[who] = md
                my_say = None
                for s in says_by.get(who, []):
                    if s["scene"] == si and s["t0"] - 0.25 <= t < s["t1"] + 0.3:
                        my_say = s
                    if s["scene"] == si and s["mood"] and s["t0"] - 0.25 <= t:
                        md = s["mood"]
                react_m = None
                for s in says:
                    if who in s["react"] and s["t0"] + 0.25 <= t < s["t1"] + 1.6:
                        react_m = s["react"][who]
                if react_m:
                    md = react_m
                # lie detector growl (Truth)
                growl = 0.0
                if who == "truth":
                    for s in lies:
                        growl = max(growl, window(t, s["t0"] + 0.5, s["t1"] + 1.4, 0.25, 0.4))
                # ---------------- attention target
                target = None
                for lk in looks:
                    if lk["who"] == who and lk["t"] <= t:
                        target = lk["target"]
                if my_say is not None:
                    if my_say.get("look") is not None:
                        target = my_say["look"]
                    elif my_say["to"] is not None and target is None:
                        target = my_say["to"]
                    elif target is None:
                        # look at the previous speaker, else whoever is nearest
                        prevs = [s for s in says if s["t1"] <= my_say["t0"] and s["who"] != who
                                 and s["who"] in chars_x and my_say["t0"] - s["t1"] < 8]
                        if prevs:
                            target = prevs[-1]["who"]
                        else:
                            others = [w for w in chars_x if w != who]
                            if others:
                                target = min(others, key=lambda w: abs(chars_x[w] - x))
                elif cur_say is not None and cur_say["who"] != who and target is None:
                    if cur_say["who"] in chars_x:
                        target = cur_say["who"]
                    elif cur_say["who"] == "narrator":
                        target = last_target[who] if last_target[who] is not None else "cam_soft"
                if target is None:
                    target = last_target[who]
                last_target[who] = target
                tx = _target_x(target, chars_x, who)
                ty_up = 0.0
                if target == "up":
                    ty_up = -1.0
                elif target == "down":
                    ty_up = 0.8
                elif isinstance(target, str) and target in chars_x:
                    th = char_height(target)
                    ty_up = clamp((H - th) / 600.0, -0.6, 0.6)
                if tx is not None and abs(tx - x) > 1:
                    d = tx - x
                    ht_t = clamp(d / 420.0, -1, 1) * 0.75
                    ex_t = clamp(d / 260.0, -1, 1) * 0.85
                    turn_t = clamp(d / 700.0, -1, 1) * 0.45
                    if not is_h:
                        face[who] = 1 if d > 0 else -1
                else:
                    ht_t, ex_t, turn_t = 0.0, 0.0, 0.0
                    if target == "cam_soft":
                        ht_t = 0.12 * math.sin(t * 0.3 + seed)
                if moving and dirn:
                    ht_t = dirn * 0.55
                    turn_t = dirn * 0.6
                    ex_t = dirn * 0.6
                    if not is_h:
                        face[who] = dirn
                if seg is not None and seg.get("face") is not None and moving:
                    face[who] = seg["face"]
                # micro head motion
                ht_t += 0.05 * fbm(t * 0.35, seed)
                # blink trigger on big head moves
                if abs(ht_t - last_ht[who]) > 0.35 and t > blink_t[who] - 2.0 and t - blink_t[who] > 0.4:
                    blink_t[who] = t
                last_ht[who] = ht_t
                if t > blink_t[who] + 0.2 and rand(int(t * FPS), seed) < 1.0 / (FPS * 3.4):
                    blink_t[who] = t
                bu = (t - blink_t[who]) / 0.16
                blink = 1 - abs(bu * 2 - 1) if 0 <= bu <= 1 else 0.0
                # ---------------- speech
                open_, wide, rnd = 0.0, 0.0, 0.0
                nod_add, brow_add, tilt_add, speaking = 0.0, 0.0, 0.0, 0.0
                gest, gest_w, beat = None, 0.0, 0.0
                if my_say is not None:
                    s = my_say
                    lt = t - s["t0"]
                    if 0 <= lt <= s["t1"] - s["t0"]:
                        o, wd, rd = sample_keys(s["_vis"], lt)
                        ei = int(lt * FPS)
                        env = s["env"][ei] if 0 <= ei < len(s["env"]) else 0.0
                        k = clamp(0.35 + 0.8 * env, 0.25, 1.2)
                        open_, wide, rnd = o * k, wd, rd
                        speaking = 1.0
                    for ts in s["_stress"]:
                        u = t - ts
                        if -0.2 < u < 0.6:
                            pl = pulse(u)
                            nod_add += 0.2 * pl
                            brow_add += 0.35 * pl
                            beat += pl
                    tilt_add = 0.07 * math.sin((t - s["t0"]) * 1.9 + seed)
                    for k_, (a0, a1, _) in enumerate(s["_sent"]):
                        if a0 - 0.3 <= t <= a1 + 0.35:
                            gest = s["_gest"][k_]
                            gest_w = window(t, a0 - 0.35, a1 + 0.45, 0.3, 0.4)
                    if gest is None and s["t0"] - 0.3 <= t <= s["t1"] + 0.3:
                        gest = s["_gest"][-1]
                        gest_w = window(t, s["t0"] - 0.35, s["t1"] + 0.45, 0.3, 0.4)
                # listener nods at the speaker's sentence ends
                if cur_say is not None and cur_say["who"] != who and is_h:
                    for (a0, a1, _) in cur_say["_sent"]:
                        if rand(int(a1 * 10) + seed, 9) < 0.45:
                            u = t - a1
                            if 0 < u < 0.8:
                                nod_add += 0.16 * math.sin(u / 0.8 * math.pi * 2) * (1 - u / 0.8)
                # ---------------- idle gestures for listeners
                if is_h and my_say is None:
                    nt, g, gend = idle_g[who]
                    if g is None and t >= nt:
                        pool = {"eternity": ["hips", None, "hips"], "mom": [None, "hold2"],
                                "dad": [None, "hips"], "blessing": [None, "hold", None],
                                "grace": [None, "hug_self", None]}.get(who, [None])
                        g = pool[int(rand(int(t), seed) * len(pool)) % len(pool)]
                        idle_g[who] = (nt, g, t + 3 + rand(int(t) + 1, seed) * 4)
                    elif g is not None or t >= nt:
                        if t >= gend:
                            idle_g[who] = (t + 4 + rand(int(t) + 2, seed) * 6, None, 0)
                    nt, g, gend = idle_g[who]
                    if g and md not in ("scared", "excited", "surprised"):
                        gest = g
                        gest_w = window(t, nt, gend, 0.5, 0.5)
                # ---------------- actions
                acts = [d for d in dos if d["who"] == who and d["t"] <= t]
                act_mods = []
                for d in acts:
                    dur = d["dur"] or {"jump": 0.75, "cheer": 1.5, "startle": 0.9, "gasp": 1.4, "laugh": 1.8,
                                       "nod": 0.9, "shake": 1.0, "wave": 1.8, "bark": 0.45, "spin": 0.9,
                                       "hop": 0.6, "roar": 1.6, "flap": 1.2, "dance": 3.0, "shiver": 1.5,
                                       "trumpet": 1.5, "tongue": 0.8, "look_up": 2.0, "fall": 1.2,
                                       "kneel": 3.0, "float": 4.0}.get(d["action"], 2.0)
                    if d["action"] == "hold":
                        hold[who] = (d["kw"].get("item"), d["kw"].get("hand", "R"))
                        continue
                    if d["action"] == "mood":
                        continue
                    if t < d["t"] + dur + 0.6:
                        act_mods.append((d["action"], (t - d["t"]) / dur, d, dur))
                for s in says:  # say(act=...) actions that are not gestures
                    if s["who"] == who and s["act"] and s["act"] not in GESTURE_ACTS and s["t0"] - 0.1 <= t:
                        dur = max(0.8, min(1.8, s["t1"] - s["t0"]))
                        if t < s["t0"] + dur + 0.6:
                            act_mods.append((s["act"], (t - s["t0"] + 0.1) / dur, s, dur))
                if md in ("scared",) and gest is None and is_h and my_say is None:
                    gest, gest_w = "hug_self", 0.8
                # ---------------- assemble targets
                mv = MOODS.get(md, MOODS["neutral"])
                M = dict(zip(MOOD_KEYS, mv))
                tg = {}
                if is_h:
                    s_ = rig.SPEC[who]
                    rest = (0.13 + 0.02 * noise(t * 0.4, seed), 0.06)
                    aL, aR = list(rest), list(rest)
                    hL, hR = "mitten", "mitten"
                    if gest and gest != "rest":
                        g = rig.gesture_arms(who, gest)
                        if "armL" in g:
                            aL = [lerp(aL[0], g["armL"][0], gest_w), lerp(aL[1], g["armL"][1], gest_w)]
                            if gest_w > 0.5:
                                hL = g.get("handL", "mitten")
                        if "armR" in g:
                            aR = [lerp(aR[0], g["armR"][0], gest_w), lerp(aR[1], g["armR"][1], gest_w)]
                            if gest_w > 0.5:
                                hR = g.get("handR", "mitten")
                        # beat accents on the active arm(s)
                        if beat and gest not in ("pray", "chest", "think", "hug_self", "scared", "hips"):
                            if "armR" in g:
                                aR[1] += 0.22 * beat * gest_w
                                aR[0] += 0.05 * beat * gest_w
                            if "armL" in g:
                                aL[1] += 0.22 * beat * gest_w
                    # holding something
                    item, hand = hold[who]
                    if item:
                        g2 = rig.gesture_arms(who, "hold")
                        if hand == "R" and not (gest and gest_w > 0.3 and "armR" in rig.gesture_arms(who, gest)):
                            aR = list(g2["armR"])
                        if hand == "L":
                            gl = rig.arm_ik(who, -1, -rig.SPEC[who]["hr"] * 0.35, rig.landmarks(who)["belly"][1], -1)
                            if not (gest and gest_w > 0.3 and "armL" in rig.gesture_arms(who, gest)):
                                aL = list(gl)
                    # walking arms swing
                    if moving:
                        sw = 0.38 * math.sin(phase[who]) * (1.6 if seg and seg["run"] else 1.0)
                        aL[0] += -dirn * sw * -1 * 0.8
                        aR[0] += dirn * sw * -1 * 0.8
                        if seg and seg["run"]:
                            aL[1] = aL[0] + 1.2
                            aR[1] = aR[0] + 1.2
                    tg.update(armL1=aL[0], armL2=aL[1], armR1=aR[0], armR2=aR[1])
                    tr.cat["handL"][f], tr.cat["handR"][f] = hL, hR
                    if item:
                        tr.cat["holdR" if hand == "R" else "holdL"][f] = item
                    tg.update(head_turn=ht_t, eye_x=ex_t * 0.7 + M["ex"], turn=turn_t,
                              eye_y=ty_up * 0.6 + M["ey"],
                              brow_l=M["brow"] + brow_add, brow_r=M["brow"] + brow_add, brow_ang=M["ang"],
                              smile=M["smile"], lid=max(0.0, M["lid"]), lower_lid=M["lower"], happy_eyes=M["happy"],
                              blush=M["blush"], tears=M["tears"], sweat=M["sweat"], pupil=M["pupil"],
                              nod=M["nod"] + nod_add - ty_up * 0.25, head_tilt=tilt_add)
                    if md == "skeptical":
                        tg["brow_l"] += 0.5
                    if md == "thinking":
                        tg["brow_r"] -= 0.3
                else:
                    tg.update(eye_x=ex_t * 0.8 * face[who] + M["ex"], eye_y=ty_up * 0.6 + M["ey"],
                              smile=M["smile"] + 0.2, brow=M["brow"] + brow_add, brow_ang=M["ang"],
                              happy_eyes=M["happy"], lid=max(0.0, M["lid"]), pupil=M["pupil"],
                              head_tilt=tilt_add * 1.5 + nod_add * 0.6 * face[who])
                # ---------------- springs
                def spr(k, target, freq=3.0, damp=0.75):
                    x0, v0 = st.get(k, (target, 0.0))
                    x1, v1 = spring_step(x0, v0, target, 1.0 / FPS, freq, damp)
                    st[k] = (x1, v1)
                    return x1

                out = {}
                fast = {"eye_x": (7.0, 0.95), "eye_y": (7.0, 0.95), "brow_l": (5, 0.7), "brow_r": (5, 0.7),
                        "nod": (4.0, 0.6), "head_turn": (2.4, 0.72), "turn": (1.3, 0.9), "smile": (4, 0.85),
                        "happy_eyes": (6, 0.9), "head_tilt": (2.5, 0.7)}
                for k, v in tg.items():
                    fr, dp = fast.get(k, (3.2, 0.72) if k.startswith("arm") else (3.5, 0.85))
                    out[k] = spr(k, v, fr, dp)
                # mouth (lightly smoothed)
                ob = M["open"] if not speaking else 0.0
                out["open"] = spr("open", max(open_, ob), 14.0, 0.95)
                out["wide"] = spr("wide", wide if speaking else 0.0, 12.0, 0.95)
                out["round"] = spr("round", rnd if speaking else (M["round"] if ob else 0.0), 12.0, 0.95)
                out["blink"] = blink
                out["speaking"] = speaking
                out["growl"] = growl
                # ---------------- body: breathing, sway, locomotion
                br = math.sin(t * 2 * math.pi / (3.4 + rand(seed, 2)) + seed)
                out["breathe"] = br
                out["lean"] = 0.025 * fbm(t * 0.22, seed + 1) + (0.04 * dirn if moving else 0.0)
                yoff, squash = 0.0, 1.0
                if moving:
                    run = seg and seg["run"]
                    step = (rig.SPEC[who]["leg"] * (1.2 if run else 0.9)) if is_h else max(40.0, H * 0.35)
                    phase[who] += abs(dx_move) / step * math.pi
                    out["walk"] = phase[who]
                    out["moving"] = 1.0
                else:
                    out["walk"] = phase[who]
                    out["moving"] = spr("moving_s", 0.0, 3, 1.0)
                if is_h:
                    s_ = rig.SPEC[who]
                    th_len, sh_len = s_["leg"] * 0.5, s_["leg"] * 0.5 - s_["lw"] * 0.35
                    if moving:
                        run = seg and seg["run"]
                        amp = 0.55 if run else 0.36
                        ph = phase[who]
                        legs = []
                        for side, pph in ((-1, ph), (1, ph + math.pi)):
                            thigh = dirn * amp * math.sin(pph)
                            lift = max(0.0, math.cos(pph))
                            shin = thigh - dirn * (0.9 if run else 0.65) * lift
                            legs.append((side * thigh, side * shin))
                        (l1, l2), (r1, r2) = legs
                        ext = max(math.cos(l1) * th_len + math.cos(l2) * sh_len,
                                  math.cos(r1) * th_len + math.cos(r2) * sh_len)
                        yoff = (th_len + sh_len - ext) - abs(math.sin(ph)) * (8 if run else 3)
                        out.update(legL1=l1, legL2=l2, legR1=r1, legR2=r2)
                    else:
                        wsh = 0.03 * noise(t * 0.25, seed + 3)
                        out.update(legL1=0.035 + wsh, legL2=0.035 + wsh, legR1=0.035 - wsh, legR2=0.035 - wsh)
                # ---------------- explicit actions
                for name, u, d, dur in act_mods:
                    uu = clamp(u)
                    envl = window(u * dur, 0, dur + 0.4, 0.2, 0.4)
                    if name in ("jump", "cheer", "hop"):
                        hgt = H * (0.16 if name != "hop" else 0.1)
                        if uu < 0.18:
                            squash = 1 - 0.14 * math.sin(uu / 0.18 * math.pi)
                        elif uu < 0.82:
                            v = (uu - 0.18) / 0.64
                            yoff -= hgt * 4 * v * (1 - v)
                            squash = 1 + 0.1 * (1 - abs(v * 2 - 1))
                        elif uu < 1.0:
                            squash = 1 - 0.12 * math.sin((uu - 0.82) / 0.18 * math.pi)
                        if name == "cheer" and is_h:
                            g = rig.gesture_arms(who, "cheer")
                            w = window(u * dur, 0, dur + 0.3, 0.15, 0.35)
                            for kk, side in (("armL", -1), ("armR", 1)):
                                out[kk + "1"] = lerp(out[kk + "1"], g[kk][0], w)
                                out[kk + "2"] = lerp(out[kk + "2"], g[kk][1], w)
                            out["smile"] = max(out["smile"], 0.9 * w)
                            out["open"] = max(out["open"], 0.5 * w)
                    elif name == "startle":
                        e = window(u * dur, 0, dur, 0.08, 0.5)
                        yoff -= H * 0.06 * math.sin(clamp(u * 2) * math.pi)
                        out["x_off"] = -face[who] * 25 * e if not is_h else -25 * e * (1 if ht_t >= 0 else -1)
                        out["brow_l"] = out.get("brow_l", 0) + 0.9 * e
                        out["brow_r"] = out.get("brow_r", 0) + 0.9 * e
                        out["open"] = max(out["open"], 0.5 * e)
                        out["round"] = max(out["round"], 0.7 * e)
                        out["pupil"] = 0.7
                        if is_h:
                            g = rig.gesture_arms(who, "scared")
                            for kk in ("armL", "armR"):
                                out[kk + "1"] = lerp(out[kk + "1"], g[kk][0], e)
                                out[kk + "2"] = lerp(out[kk + "2"], g[kk][1], e)
                            squash = 1 + 0.06 * e
                    elif name == "laugh":
                        e = window(u * dur, 0, dur, 0.15, 0.4)
                        yoff -= abs(math.sin(u * dur * 14)) * H * 0.012 * e
                        out["happy_eyes"] = max(out["happy_eyes"], e)
                        out["open"] = max(out["open"], (0.45 + 0.2 * math.sin(u * dur * 28)) * e)
                        out["smile"] = max(out["smile"], e)
                        out["lean"] += -0.05 * e
                    elif name == "nod":
                        out["nod"] += 0.25 * math.sin(u * math.pi * 4) * envl
                    elif name == "shake":
                        out["head_turn"] = out.get("head_turn", 0) + 0.35 * math.sin(u * math.pi * 6) * envl
                    elif name == "wave" and is_h:
                        e = window(u * dur, 0, dur, 0.25, 0.35)
                        g = rig.gesture_arms(who, "wave")
                        out["armR1"] = lerp(out["armR1"], g["armR"][0], e)
                        out["armR2"] = lerp(out["armR2"], g["armR"][1] + 0.35 * math.sin(u * dur * 12), e)
                        tr.cat["handR"][f] = "open"
                    elif name == "gasp":
                        e = window(u * dur, 0, dur, 0.1, 0.5)
                        out["brow_l"] = out.get("brow_l", 0) + 0.9 * e
                        out["brow_r"] = out.get("brow_r", 0) + 0.9 * e
                        out["open"] = max(out["open"], 0.45 * e)
                        out["round"] = max(out["round"], 0.8 * e)
                        if is_h:
                            g = rig.gesture_arms(who, "cover_mouth")
                            out["armR1"] = lerp(out["armR1"], g["armR"][0], e)
                            out["armR2"] = lerp(out["armR2"], g["armR"][1], e)
                    elif name == "spin":
                        out["spin"] = math.cos(uu * math.pi * 2)
                        yoff -= H * 0.05 * math.sin(uu * math.pi)
                    elif name == "dance":
                        e = window(u * dur, 0, dur, 0.3, 0.3)
                        yoff -= abs(math.sin(u * dur * 7)) * H * 0.04 * e
                        out["lean"] += 0.08 * math.sin(u * dur * 3.5) * e
                        if is_h:
                            out["armL1"] = lerp(out["armL1"], 2.2 + 0.5 * math.sin(u * dur * 7), e)
                            out["armL2"] = lerp(out["armL2"], 2.6, e)
                            out["armR1"] = lerp(out["armR1"], 2.2 - 0.5 * math.sin(u * dur * 7), e)
                            out["armR2"] = lerp(out["armR2"], 2.6, e)
                        out["happy_eyes"] = max(out.get("happy_eyes", 0), e * 0.8)
                    elif name == "shiver":
                        out["x_off"] = 3 * math.sin(u * dur * 55) * envl
                    elif name == "look_up":
                        out["nod"] = lerp(out["nod"], -0.6, envl)
                        out["eye_y"] = lerp(out.get("eye_y", 0), -1.0, envl)
                    elif name == "fall":
                        e = clamp(u * 3)
                        out["lean"] += -face[who] * 0.6 * math.sin(e * math.pi)
                    elif name == "kneel" and is_h:
                        e = window(u * dur, 0, dur, 0.4, 0.4)
                        yoff += rig.SPEC[who]["leg"] * 0.32 * e
                        out["legL1"] = lerp(out["legL1"], 0.9, e)
                        out["legL2"] = lerp(out["legL2"], -0.2, e)
                        out["legR1"] = lerp(out["legR1"], -0.3, e)
                        out["legR2"] = lerp(out["legR2"], 1.3, e)
                    elif name == "float":
                        yoff -= (math.sin(u * dur * 2.2) * 0.5 + 0.5) * H * 0.04 * envl
                    elif name == "bark":
                        e = math.sin(clamp(uu) * math.pi)
                        out["open"] = max(out["open"], 0.9 * e)
                        out["head_tilt"] = out.get("head_tilt", 0) - 0.2 * e
                        yoff -= 6 * e
                    elif name == "growl":
                        out["growl"] = max(out.get("growl", 0), envl)
                    elif name == "sit":
                        out["sit_t"] = 1.0
                    elif name == "roar":
                        out["roar"] = window(u * dur, 0, dur, 0.2, 0.5)
                        out["smoke"] = out["roar"]
                    elif name == "flap":
                        out["wing"] = abs(math.sin(u * dur * 14)) * envl
                    elif name == "trumpet":
                        out["trunk"] = -1.2 * envl
                        out["open"] = max(out["open"], 0.6 * envl)
                    elif name == "tongue":
                        out["tongue"] = math.sin(clamp(uu) * math.pi)
                    elif name in GESTURE_ACTS and is_h:
                        e = window(u * dur, 0, dur, 0.3, 0.4)
                        g = rig.gesture_arms(who, name)
                        for kk in ("armL", "armR"):
                            if kk in g:
                                out[kk + "1"] = lerp(out[kk + "1"], g[kk][0], e)
                                out[kk + "2"] = lerp(out[kk + "2"], g[kk][1], e)
                                hk = "handL" if kk == "armL" else "handR"
                                if e > 0.5 and hk in g:
                                    tr.cat[hk][f] = g[hk]
                    elif name == "glow":
                        out["glow"] = envl
                # critter extras
                if not is_h:
                    out["face"] = face[who]
                    out["tail"] = 1.0 if md in ("happy", "excited", "laugh") else 0.4
                    if who == "truth":
                        out["pant"] = 1.0 if (md in ("happy", "excited") and not speaking and growl < 0.1) else 0.0
                        out["sit"] = spr("sit", out.get("sit_t", 0.0), 2.0, 0.9)
                    if who == "selah":
                        out["glow"] = max(out.get("glow", 0.0), 0.35 + 0.35 * speaking)
                        yoff -= 6 + 5 * math.sin(t * 1.7)
                    if who == "drakon":
                        out["smoke"] = max(out.get("smoke", 0.0), 0.3)
                    if who in ("doubt", "fear", "pride"):
                        out["tremble"] = 1.0 if md == "scared" else 0.0
                    if who == "kami":
                        out["hue"] = 0.0
                    if who == "echo" and speaking:
                        out["wing"] = max(out.get("wing", 0.0), 0.15 * abs(math.sin(t * 9)))
                    out["open"] = max(out["open"], 0.0)
                # ---------------- write
                out["x"] = x + out.pop("x_off", 0.0)
                out["y"] = yoff
                out["z"] = z
                out["squash"] = squash
                out["alpha"] = popv if seg is not None and seg["how"] == "fade" else 1.0
                out["pop"] = popv if seg is not None and seg["how"] in ("pop", "fly") else 1.0
                for k, v in out.items():
                    if k in tr.vals:
                        tr.vals[k][f] = v
                if is_h:
                    for k in ("squash", "pupil"):
                        if k not in out:
                            tr.vals[k][f] = 1.0
                    if "spin" not in out:
                        tr.vals["spin"][f] = 1.0
                else:
                    for k in ("scale", "squash", "alpha", "pupil"):
                        if k in tr.vals and k not in out:
                            tr.vals[k][f] = 1.0
                    if "spin" in tr.vals and "spin" not in out:
                        tr.vals["spin"][f] = 1.0
    if verbose:
        print(f"baked {len(tracks)} characters over {n} frames", flush=True)
    return tracks


def pose_for(who, tr, f):
    """Turn baked channels at frame f into a pose dict for rig/critters."""
    d = tr.pose(f)
    if who in HUMANS:
        p = dict(d)
        p["armL"] = (d["armL1"], d["armL2"])
        p["armR"] = (d["armR1"], d["armR2"])
        p["legL"] = (d["legL1"], d["legL2"])
        p["legR"] = (d["legR1"], d["legR2"])
        p["x"] = 0.0
        p["y"] = 0.0
        return p
    p = dict(d)
    p["x"] = 0.0
    p["y"] = 0.0
    p["face"] = 1 if d.get("face", 1) >= 0 else -1
    return p
