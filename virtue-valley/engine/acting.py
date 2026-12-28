"""Character acting: the layer that makes the cast feel alive.

Everything here is procedural and deterministic (same frame -> same pose):
  * whole-body squash & stretch with anticipation, follow-through and landing impacts
  * breathing, weight shifts and emotion-driven energy (happy characters bounce,
    sad ones slump, scared ones tremble)
  * speech-driven acting: syllable bobs, head waggle and beat gestures that land on
    stressed words (questions shrug, exclamations throw both arms up, and so on)
  * listeners: they nod, tilt their heads and do small "takes" on big lines
"""
import math
import re
import zlib

# how much bounce an emotion puts in a character's idle (0..1)
ENERGY = {"excited": 1.0, "joyful": 0.85, "happy": 0.4, "proud": 0.3, "loving": 0.25, "surprised": 0.15,
          "determined": 0.2}
DROOP = {"sad": 1.0, "tired": 0.9, "guilty": 0.8, "hurt": 0.8, "sleepy": 0.9, "embarrassed": 0.4, "shy": 0.35}
POP_UP = {"happy", "joyful", "excited", "surprised", "proud", "loving", "determined"}
POP_DOWN = {"sad", "scared", "guilty", "hurt", "worried", "tired", "embarrassed", "shy", "angry"}


def clamp(v, a, b):
    return a if v < a else b if v > b else v


def smooth(u):
    u = clamp(u, 0.0, 1.0)
    return u * u * (3 - 2 * u)


def out_back(u, s=1.7):
    u = clamp(u, 0.0, 1.0) - 1
    return u * u * ((s + 1) * u + s) + 1


def hsh(*parts):
    return zlib.crc32("|".join(str(p) for p in parts).encode()) / 0xFFFFFFFF


def bump(u, a=0.18, r=0.3):
    """0 -> 1 -> 0 envelope over u in [0,1] with attack a and release r (fractions)."""
    if u <= 0 or u >= 1:
        return 0.0
    if u < a:
        return out_back(u / a, 1.2)
    if u > 1 - r:
        return smooth((1 - u) / r)
    return 1.0


# ------------------------------------------------------------------ gestures
_gcache = {}


def gesture_plan(le):
    """Beat gestures for one spoken line: [(t0, t1, kind)] relative to line start."""
    key = id(le)
    if key in _gcache:
        return _gcache[key]
    words = le.clip.words if le.clip is not None else []
    emo = (le.mods.emotion if le.mods is not None else None) or "neutral"
    plan = []
    last_end = -9.0
    n = 0
    for i, (s, e, w) in enumerate(words):
        clean = re.sub(r"[^\w']", "", w)
        stressed = (i == 0 and len(words) > 3) or w.endswith(("!", "?")) or (clean.isupper() and len(clean) > 1) \
            or len(clean) >= 7 or hsh(le.start, i) < 0.12
        if not stressed or s < last_end + 0.35:
            continue
        if w.endswith("?"):
            kind = "shrug"
        elif w.endswith("!") or (clean.isupper() and len(clean) > 1):
            kind = {"excited": "both_up", "joyful": "both_up", "happy": "fist", "angry": "fist", "determined": "fist",
                    "surprised": "both_up", "scared": "hands_up", "proud": "chest"}.get(emo, "point")
        elif emo in DROOP:
            kind = "small"
        elif emo in ("thinking",):
            kind = "chin"
        else:
            kind = ("beat_r", "open", "point", "beat_r", "open", "beat_l")[int(hsh(le.start, i, 7) * 6)]
        dur = clamp(e - s + 0.55, 0.55, 1.1)
        plan.append((max(0.0, s - 0.12), s - 0.12 + dur, kind))
        last_end = s - 0.12 + dur
        n += 1
    _gcache[key] = plan
    return plan


def gesture_pose(kind, k, t):
    """Arm targets (left, right), head rotation, body lean for a gesture at strength k (0..1)."""
    w = math.sin(t * 9)
    if kind == "both_up":
        return 125 + 10 * w, 125 - 10 * w, -4, 0
    if kind == "hands_up":
        return 95, 95, 6, -3
    if kind == "fist":
        return None, 145 + 8 * w, -3, 2
    if kind == "shrug":
        return 68, 68, 9, 0
    if kind == "open":
        return 58, 62, -2, 1
    if kind == "point":
        return None, 92, -2, 3
    if kind == "chest":
        return None, 38, -6, -2
    if kind == "small":
        return 22, 30, 4, 0
    if kind == "chin":
        return None, 70, 7, 0
    if kind == "beat_l":
        return 72, None, -3, 1
    return None, 78, -3, 1          # beat_r


# ------------------------------------------------------------------ main entry
class Acting:
    """Per-actor acting state; Actor.pose() calls into this."""

    def __init__(self, actor):
        self.a = actor
        self.prev_emotion = actor.emotion
        self.emo_t = -9.0
        self.prev_facing = actor.facing
        self.turn_t = -9.0
        self.land_t = -9.0
        self.was_moving = False
        self.seed = hsh(actor.id)

    def note(self, t):
        a = self.a
        if a.emotion != self.prev_emotion:
            self.prev_emotion = a.emotion
            self.emo_t = t
        if a.facing != self.prev_facing:
            self.prev_facing = a.facing
            self.turn_t = t
        moving = a.move is not None
        if self.was_moving and not moving:
            self.land_t = t
        self.was_moving = moving

    def apply(self, p, t, ctx):
        """Adds acting on top of the base pose. Returns (dx, dy, rot, wsx, wsy)."""
        a = self.a
        self.note(t)
        ph = a.phase
        emo = a.emotion
        dx = dy = rot = 0.0
        wsx = wsy = 1.0

        # breathing + weight shift
        br = math.sin(2 * math.pi * t / 2.6 + ph)
        p.sy *= 1 + 0.022 * br
        p.sx *= 1 - 0.012 * br
        rot += 2.3 * math.sin(2 * math.pi * t / 3.9 + ph * 1.7)
        dx += 4.5 * math.sin(2 * math.pi * t / 5.3 + ph)
        p.head_rot += 2.2 * math.sin(2 * math.pi * t / 3.1 + ph * 2.3)

        # emotion energy: happy bounces, sad droops
        en = ENERGY.get(emo, 0.0)
        if en > 0 and not a.move:
            gate = 1.0 if en >= 0.8 else smooth((math.sin(2 * math.pi * t / 4.3 + ph * 3) - 0.2) / 0.5)
            v = (t * 1.9 + ph) % 1.0
            hop = 4 * v * (1 - v)
            dy -= en * gate * 15 * hop
            contact = max(0.0, 1 - hop * 4)
            wsy *= 1 - 0.045 * en * gate * contact
            wsx *= 1 + 0.035 * en * gate * contact
            p.arm_l += en * gate * 10 * hop
            p.arm_r += en * gate * 10 * hop
        dr = DROOP.get(emo, 0.0)
        if dr:
            wsy *= 1 - 0.035 * dr
            wsx *= 1 + 0.02 * dr
            p.head_dy += 6 * dr
            p.head_rot += 4 * dr
            rot += 1.5 * dr * math.sin(t * 0.9 + ph)
        if emo == "scared":
            dx += 2.2 * math.sin(t * 46 + ph)
            wsy *= 0.97
        if emo == "angry":
            wsx *= 1.03
            dx += 1.6 * math.sin(t * 31) * (0.5 + 0.5 * math.sin(t * 2.3))

        # emotion change: squash/stretch "take"
        u = (t - self.emo_t) / 0.42
        if 0 <= u < 1:
            k = math.sin(math.pi * u) * (1 - u * 0.3)
            if emo in POP_UP:
                wsy *= 1 + 0.10 * k
                wsx *= 1 - 0.06 * k
                dy -= 14 * k
            elif emo in POP_DOWN:
                wsy *= 1 - 0.08 * k
                wsx *= 1 + 0.06 * k

        # turning around: squash through the flip
        u = (t - self.turn_t) / 0.22
        if 0 <= u < 1:
            wsx *= 0.72 + 0.28 * smooth(u)
            wsy *= 1 + 0.05 * math.sin(math.pi * u)

        # arriving: settle with a little overshoot
        u = (t - self.land_t) / 0.35
        if 0 <= u < 1:
            k = math.sin(math.pi * u) * (1 - u)
            wsy *= 1 - 0.07 * k
            wsx *= 1 + 0.05 * k

        # walking / running / hop-skipping
        if a.move:
            wt, run = a.walking(t)
            skip = not run and emo in ("happy", "joyful", "excited", "proud") and a.move[3] != a.move[2]
            f = 3.4 if run else (2.0 if skip else 2.4)
            phw = 2 * math.pi * f * wt
            s = abs(math.sin(phw))
            if skip:
                dy -= s * 30
            else:
                dy -= s * (24 if run else 13)
            contact = max(0.0, 1 - s * 3.5)
            wsy *= 1 - (0.07 if (run or skip) else 0.045) * contact + 0.03 * s
            wsx *= 1 + (0.05 if (run or skip) else 0.03) * contact
            p.leg_l = (34 if run else 26) * math.sin(phw)
            p.leg_r = -(34 if run else 26) * math.sin(phw)
            p.arm_l = 30 + (34 if run else 26) * math.sin(phw)
            p.arm_r = 30 - (34 if run else 26) * math.sin(phw)
            rot += (10 if run else 4) * a.facing
            p.head_dy += 3 * s

        # speaking: syllable bobs, head waggle, beat gestures
        le = ctx.get("le")
        if ctx.get("speaking") and le is not None:
            m = ctx.get("mouth", 0.0)
            lt = t - le.start
            dy -= 8.5 * m
            p.head_dy -= 6.5 * m
            p.head_rot += 7.5 * m * math.sin(lt * 7.3 + ph)
            wsy *= 1 + 0.042 * m
            wsx *= 1 - 0.026 * m
            rot += 2.4 * a.facing * smooth(lt / 0.4)
            al, ar = p.arm_l, p.arm_r
            for (g0, g1, kind) in gesture_plan(le):
                if g0 <= lt < g1:
                    k = bump((lt - g0) / (g1 - g0))
                    gl, gr, hr, lean = gesture_pose(kind, k, t)
                    if gl is not None:
                        al = al + (gl - al) * k
                    if gr is not None:
                        ar = ar + (gr - ar) * k
                    p.head_rot += hr * k
                    rot += lean * k * a.facing
                    if kind in ("both_up", "fist"):
                        dy -= 10 * k * abs(math.sin(lt * 6))
                    break
            p.arm_l, p.arm_r = al, ar
            if le.text.rstrip().endswith("?"):
                p.head_rot += 7 * smooth((lt - (le.end - le.start) + 0.8) / 0.4)
        elif ctx.get("listening") and not a.move:
            # listener: attentive tilt, nods, little takes on big lines
            sle = ctx.get("le")
            lt = t - sle.start if sle is not None else 0
            p.head_rot += 3.5 * math.sin(self.seed * 6.28)
            period = 2.6 + self.seed * 1.8
            v = ((t + self.seed * 7) % period) / period
            if v < 0.22:
                p.head_dy += 10 * math.sin(math.pi * v / 0.22)
            big = sle is not None and sle.mods is not None and (
                (sle.mods.emotion in ("surprised", "scared", "angry", "excited", "joyful")) or sle.mods.delivery == "shout")
            if big and 0 <= lt < 0.5:
                k = math.sin(math.pi * lt / 0.5)
                wsy *= 1 + 0.06 * k
                dy -= 10 * k
        return dx, dy, rot, wsx, wsy


def action_motion(action, u, tau, t, p, facing):
    """Big, readable actions with anticipation and squash/stretch.
    Returns (dx, dy, rot, wsx, wsy) and edits arms/head in p."""
    dx = dy = rot = 0.0
    wsx = wsy = 1.0

    def leap(u, height, ant=0.16, land=0.14):
        # anticipation squash -> stretch on take-off -> air -> squash on landing -> settle
        nonlocal dy, wsx, wsy
        if u < ant:
            k = math.sin(math.pi * 0.5 * u / ant)
            wsy *= 1 - 0.2 * k; wsx *= 1 + 0.14 * k
            return
        if u < 1 - land:
            v = (u - ant) / (1 - ant - land)
            dy -= height * 4 * v * (1 - v)
            st = 1 - abs(2 * v - 1)
            wsy *= 1 + 0.16 * (1 - st) * (1 if v < 0.5 else 0.6)
            wsx *= 1 - 0.1 * (1 - st) * (1 if v < 0.5 else 0.6)
            return
        v = (u - (1 - land)) / land
        k = math.sin(math.pi * v)
        wsy *= 1 - 0.17 * k; wsx *= 1 + 0.13 * k

    if action == "jump":
        leap(u, 150)
        if 0.16 < u < 0.86:
            p.arm_l = p.arm_r = 145 + 10 * math.sin(t * 18)
            p.leg_l, p.leg_r = -18, 18
    elif action == "hop":
        leap(u, 70, 0.18, 0.18)
        p.arm_l = p.arm_r = 60 + 50 * math.sin(math.pi * u)
    elif action == "cheer":
        leap(min(u * 1.6, 1.0), 80, 0.15, 0.2)
        p.arm_l = p.arm_r = 150 + 14 * math.sin(t * 16)
        p.head_rot += 6 * math.sin(t * 10)
    elif action == "bounce":
        v = (u * 3) % 1
        leap(v, 46, 0.18, 0.18)
        p.arm_l = p.arm_r = 50 + 40 * math.sin(math.pi * v)
    elif action == "shake":
        dx += 13 * math.sin(2 * math.pi * 11 * tau) * (1 - u)
        rot += 4 * math.sin(2 * math.pi * 11 * tau) * (1 - u)
    elif action == "tremble":
        dx += 4 * math.sin(2 * math.pi * 19 * tau)
        wsy *= 0.96
        p.arm_l = p.arm_r = 70
    elif action == "nod":
        p.head_dy += 13 * math.sin(math.pi * 2 * u) ** 2
        rot += 3 * math.sin(math.pi * 2 * u) ** 2 * facing
    elif action == "headshake":
        p.head_rot += 13 * math.sin(2 * math.pi * 3 * u) * (1 - u)
    elif action == "shrink":
        k = math.sin(math.pi * u)
        wsy *= 1 - 0.14 * k; wsx *= 1 + 0.06 * k; p.head_dy += 8 * k
        p.arm_l = p.arm_r = 10
    elif action == "spin":
        leap(u, 50, 0.1, 0.15)
        wsx *= math.cos(2 * math.pi * smooth(u))
    elif action == "wiggle":
        rot += 10 * math.sin(2 * math.pi * 3 * u) * (1 - u)
        wsy *= 1 + 0.05 * math.sin(2 * math.pi * 6 * u)
        p.arm_l = p.arm_r = 70 + 30 * math.sin(2 * math.pi * 3 * u)
    elif action == "lean":
        rot += 12 * math.sin(math.pi * u) * facing
    elif action == "wave":
        p.arm_r = 150 + 26 * math.sin(2 * math.pi * 3 * u)
        rot += 3 * math.sin(2 * math.pi * 1.5 * u) * facing
        dy -= 6 * abs(math.sin(2 * math.pi * 1.5 * u))
    elif action == "point":
        k = out_back(min(1, u * 5)) if u < 0.85 else 1 - smooth((u - 0.85) / 0.15)
        p.arm_r = 92 * k
        rot += 5 * k * facing
        dx += 8 * k * facing
    elif action == "sigh":
        k = math.sin(math.pi * u)
        wsy *= 1 - 0.08 * k; p.head_dy += 11 * k
        p.arm_l = p.arm_r = 8
    elif action == "bow":
        rot += 20 * math.sin(math.pi * u) * facing
    elif action == "hug":
        k = math.sin(math.pi * u)
        p.arm_l = p.arm_r = 30 + 75 * k
        rot += 8 * k * facing
        wsy *= 1 - 0.04 * k; wsx *= 1 + 0.04 * k
    return dx, dy, rot, wsx, wsy
