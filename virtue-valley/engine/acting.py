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
ENERGY = {"excited": 0.8, "joyful": 0.6, "happy": 0.12, "proud": 0.0, "loving": 0.0, "surprised": 0.0,
          "determined": 0.0}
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


# ------------------------------------------------------------------ arm poses (v2: elbows)
# (arm_l, bend_l, stretch_l, arm_r, bend_r, stretch_r); l = back arm, r = front arm.
# arm = outward raise of the upper arm (0 hangs down, 180 straight up, >180 crosses in front);
# bend = extra rotation of the forearm (+ lifts further, - folds back in); stretch = hose reach.
ARM_POSES = {
    "rest":   (14, -10, 1.0, 14, -10, 1.0),
    "gasp":   (150, 60, 1.25, 150, 60, 1.25),
    "cover":  (165, 75, 1.3, 165, 75, 1.3),
    "hide":   (175, 60, 1.45, 175, 60, 1.45),
    "think":  (-25, 95, 1.0, 150, 85, 1.35),
    "hips":   (55, -100, 1.0, 55, -100, 1.0),
    "reach":  (120, 10, 1.1, 175, 0, 1.55),
    "shrug":  (60, 75, 1.0, 60, 75, 1.0),
    "wave":   (14, -10, 1.0, 95, 70, 1.05),
    "open":   (60, 30, 1.05, 60, 30, 1.05),
    "point":  (14, -10, 1.0, 88, -5, 1.15),
    "chest":  (14, -10, 1.0, -30, 110, 1.0),
    "both_up": (140, 15, 1.1, 140, 15, 1.1),
    "fist":   (14, -10, 1.0, 150, -40, 1.0),
    "hug":    (75, 55, 1.15, 75, 55, 1.15),
    "peek":   (14, -10, 1.0, 170, 100, 1.45),
    "shy":    (-18, 45, 1.0, -18, 45, 1.0),
    "fear":   (115, 70, 1.05, 115, 70, 1.05),
    "carry":  (14, -10, 1.0, 58, 40, 1.05),
    "carry2": (62, 44, 1.0, 62, 44, 1.05),            # a big thing hugged in front with both arms
    "pickup": (30, 0, 1.0, 40, 10, 1.4),
    "belly":  (4, 96, 1.0, 4, 96, 1.0),              # hands on the tummy: a big belly laugh
}

# resting arm pose per emotion (preset, strength)
EMO_ARMS = {"scared": ("fear", 0.85), "worried": ("shy", 0.7), "thinking": ("think", 0.9), "proud": ("hips", 0.9),
            "angry": ("hips", 0.75), "shy": ("shy", 0.9), "guilty": ("shy", 0.8), "embarrassed": ("shy", 0.7),
            "excited": ("open", 0.55), "joyful": ("open", 0.45), "surprised": ("gasp", 0.45),
            "determined": ("hips", 0.5), "loving": ("open", 0.3)}

# gesture kind -> (preset, side)
GESTURE_ARMS = {"both_up": ("both_up", "both"), "hands_up": ("gasp", "both"), "fist": ("fist", "r"),
                "shrug": ("shrug", "both"), "open": ("open", "both"), "point": ("point", "r"),
                "chest": ("chest", "r"), "small": ("shy", "both"), "chin": ("think", "both"),
                "beat_l": ("open", "l"), "beat_r": ("open", "r")}


def set_arms(p, name, k=1.0, side="both"):
    """Blend the pose's arms toward a preset by k (0..1)."""
    al, bl, sl, ar, br, sr = ARM_POSES[name]
    if side in ("both", "l"):
        p.arm_l += (al - p.arm_l) * k; p.bend_l += (bl - p.bend_l) * k; p.stretch_l += (sl - p.stretch_l) * k
    if side in ("both", "r"):
        p.arm_r += (ar - p.arm_r) * k; p.bend_r += (br - p.bend_r) * k; p.stretch_r += (sr - p.stretch_r) * k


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
        stressed = (i == 0 and len(words) > 4) or w.endswith(("!", "?")) or (clean.isupper() and len(clean) > 1)
        if not stressed or s < last_end + 0.9:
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
        dur = clamp(e - s + 1.0, 1.0, 1.7)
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
        p.sy *= 1 + 0.013 * br
        p.sx *= 1 - 0.007 * br
        rot += 0.8 * math.sin(2 * math.pi * t / 4.7 + ph * 1.7)
        dx += 1.6 * math.sin(2 * math.pi * t / 6.1 + ph)
        p.head_rot += 1.1 * math.sin(2 * math.pi * t / 3.7 + ph * 2.3)
        # resting arm pose for the emotion
        ea = EMO_ARMS.get(emo)
        if ea and not a.move:
            set_arms(p, ea[0], ea[1])

        # emotion energy: happy bounces, sad droops
        en = ENERGY.get(emo, 0.0)
        if en > 0 and not a.move:
            gate = 1.0 if en >= 0.8 else smooth((math.sin(2 * math.pi * t / 4.3 + ph * 3) - 0.2) / 0.5)
            v = (t * 1.9 + ph) % 1.0
            hop = 4 * v * (1 - v)
            dy -= en * gate * 9 * hop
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
            wsy *= 0.965
            p.head_dy += 4
            v = (t + ph) % 2.3
            if v < 0.35:
                dx += 2.0 * math.sin(v * 2 * math.pi * 18) * math.sin(math.pi * v / 0.35)
        if emo == "angry":
            wsx *= 1.03
            dx += 0.8 * math.sin(t * 2.3)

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

        # walking / running / hop-skipping; a level-changing hop has its own crouch, flight and landing
        hop = a.hop_phase(t) if a.move and hasattr(a, "hop_phase") else None
        if hop is not None:
            hph, v = hop
            if hph == "crouch":
                k = smooth(v)
                wsy *= 1 - 0.16 * k
                wsx *= 1 + 0.1 * k
                set_arms(p, "fear", 0.6 * k)
                p.leg_l, p.leg_r = 8 * k, -8 * k
                rot += 4 * a.facing * k
            elif hph == "flight":
                k = math.sin(math.pi * v)
                wsy *= 1 + 0.1 * (1 - v) * (1 - k * 0.4)
                wsx *= 1 - 0.06 * (1 - v)
                set_arms(p, "both_up", 0.75 - 0.35 * v)
                p.leg_l, p.leg_r = 22 * k, -16 * k
                rot += 6 * a.facing * (1 - v)
                p.head_dy -= 4 * k
            else:
                k = math.sin(math.pi * v) * (1 - 0.4 * v)
                wsy *= 1 - 0.14 * k
                wsx *= 1 + 0.09 * k
                set_arms(p, "open", 0.4 * k)
                p.head_dy += 6 * k
        elif a.move and not (a.hop is not None and a.hop[0] <= t < a.hop[1]):
            wt, run = a.walking(t)
            skip = not run and emo in ("happy", "joyful", "excited", "proud") and a.move[3] != a.move[2]
            f = 3.4 if run else (2.0 if skip else 2.4)
            phw = 2 * math.pi * f * wt
            s = abs(math.sin(phw))
            if skip:
                dy -= s * 30
            else:
                dy -= s * (20 if run else 9)
            contact = max(0.0, 1 - s * 3.5)
            wsy *= 1 - (0.07 if (run or skip) else 0.045) * contact + 0.03 * s
            wsx *= 1 + (0.05 if (run or skip) else 0.03) * contact
            p.leg_l = (34 if run else 26) * math.sin(phw)
            p.leg_r = -(34 if run else 26) * math.sin(phw)
            p.arm_l = 26 + (30 if run else 16) * math.sin(phw)
            p.arm_r = 26 - (30 if run else 16) * math.sin(phw)
            p.bend_l = p.bend_r = 45 if run else 22
            p.stretch_l = p.stretch_r = 1.0
            rot += (10 if run else 4) * a.facing
            p.head_dy += 3 * s

        # speaking: syllable bobs, head waggle, beat gestures
        le = ctx.get("le")
        if ctx.get("speaking") and le is not None:
            m = ctx.get("mouth", 0.0)
            lt = t - le.start
            dy -= 1.8 * m
            p.head_dy -= 2.6 * m
            p.head_rot += 2.6 * m * math.sin(lt * 5.1 + ph)
            wsy *= 1 + 0.01 * m
            wsx *= 1 - 0.006 * m
            rot += 1.6 * a.facing * smooth(lt / 0.5)
            for (g0, g1, kind) in gesture_plan(le):
                if g0 <= lt < g1:
                    u = (lt - g0) / (g1 - g0)
                    k = bump(u, 0.2, 0.32)
                    preset, side = GESTURE_ARMS.get(kind, ("open", "r"))
                    set_arms(p, preset, k, side)
                    _, _, hr, lean = gesture_pose(kind, k, t)
                    p.head_rot += hr * k
                    rot += 0.6 * lean * k * a.facing
                    p.head_dy += 5 * math.sin(math.pi * clamp(u / 0.25, 0, 1))      # accent nod
                    break
            if le.text.rstrip().endswith("?"):
                p.head_rot += 7 * smooth((lt - (le.end - le.start) + 0.8) / 0.4)
        elif ctx.get("listening") and not a.move:
            # listener: attentive tilt, nods, little takes on big lines
            sle = ctx.get("le")
            lt = t - sle.start if sle is not None else 0
            p.head_rot += 2.5 * math.sin(self.seed * 6.28)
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

    # ease in, hold, ease out: for poses that should read clearly
    k = smooth(u / 0.2) if u < 0.2 else (1.0 if u < 0.78 else smooth((1 - u) / 0.22))

    if action == "reach":
        set_arms(p, "reach", k)
        wsy *= 1 + 0.07 * k; wsx *= 1 - 0.035 * k
        dy -= 10 * k
        p.head_rot -= 7 * k
        p.look = (0.35 * facing, -0.8)
    elif action == "pickup":
        set_arms(p, "pickup", k)
        rot += 12 * k * facing
        dy += 8 * k
        wsy *= 1 - 0.05 * k
    elif action == "gasp":
        set_arms(p, "gasp", k)
        take = math.sin(math.pi * clamp(u / 0.3, 0, 1))
        wsy *= 1 + 0.08 * take; wsx *= 1 - 0.05 * take
        dy -= 10 * take
        rot -= 4 * k * facing
    elif action == "hide":
        set_arms(p, "hide", k)
        wsy *= 1 - 0.13 * k; wsx *= 1 + 0.05 * k
        p.head_dy += 10 * k
        v = (tau % 0.9)
        if v < 0.25:
            dx += 1.6 * math.sin(v * 2 * math.pi * 16) * k
    elif action == "peek":
        set_arms(p, "peek", k)
        rot += 13 * k * facing
        dx += 22 * k * facing
        p.head_rot += 6 * k
        p.look = (0.9 * facing, -0.1)
    elif action == "think":
        set_arms(p, "think", k)
        p.head_rot += 7 * k
        p.look = (0.4 * facing, -0.7)
        rot += 2 * k * math.sin(tau * 1.5)
    elif action == "hips":
        set_arms(p, "hips", k)
        wsx *= 1 + 0.03 * k
        rot -= 3 * k * facing
        p.head_rot -= 4 * k
    elif action == "cover":
        set_arms(p, "cover", k)
        wsy *= 1 - 0.04 * k
        p.head_dy += 5 * k
        p.look = (0.6 * facing, 0.2)
    elif action == "laugh":
        # a real belly laugh: rock back, shake with giggles, double over, come up beaming
        set_arms(p, "belly", k)
        p.emotion = "joyful"
        if not p.speaking:
            p.mouth = max(p.mouth, (0.45 + 0.4 * abs(math.sin(tau * 2 * math.pi * 3.2))) * k)
        shake = abs(math.sin(tau * 2 * math.pi * 3.2))
        dy -= 7 * shake * k
        wsy *= 1 - 0.035 * shake * k
        wsx *= 1 + 0.025 * shake * k
        back = smooth(u / 0.25) * (1 - smooth((u - 0.35) / 0.2))
        fwd = smooth((u - 0.45) / 0.2) * (1 - smooth((u - 0.82) / 0.18))
        rot += (-7 * back + 9 * fwd) * facing
        p.head_rot += -12 * back + 6 * fwd
    elif action == "giggle":
        set_arms(p, "shy", k)
        p.emotion = "joyful"
        if not p.speaking:
            p.mouth = max(p.mouth, 0.3 * k * abs(math.sin(tau * 2 * math.pi * 4)))
        sh = math.sin(tau * 2 * math.pi * 4.2)
        dy -= 3 * abs(sh) * k
        rot += 2.5 * sh * k
        p.head_rot += 5 * k + 3 * sh * k
    elif action == "tumble":
        # a harmless pratfall: arms fly up, bump down onto the bottom (the renderer sits them down), dizzy wobble
        if u < 0.3:
            v = u / 0.3
            set_arms(p, "both_up", smooth(v * 2))
            rot += 14 * math.sin(math.pi * v) * facing
            dy -= 26 * math.sin(math.pi * v)
        else:
            v = (u - 0.3) / 0.7
            set_arms(p, "open", 1 - 0.5 * v)
            bump = math.sin(math.pi * clamp(v / 0.25, 0, 1))
            wsy *= 1 - 0.12 * bump
            wsx *= 1 + 0.1 * bump
            rot += 6 * math.sin(tau * 9) * (1 - v)
            p.head_rot += 8 * math.sin(tau * 7) * (1 - v)
        p.emotion = "surprised"
    elif action == "doubletake":
        # looks, looks away... looks BACK with a little jump
        if u < 0.35:
            p.look = (0.3 * facing, 0.0)
        elif u < 0.55:
            p.look = (-0.6 * facing, 0.0)
            p.head_rot -= 8
        else:
            v = (u - 0.55) / 0.45
            p.look = (0.7 * facing, -0.1)
            dy -= 22 * math.sin(math.pi * clamp(v / 0.5, 0, 1))
            wsy *= 1 + 0.08 * math.sin(math.pi * clamp(v / 0.5, 0, 1))
            set_arms(p, "gasp", math.sin(math.pi * v))
            p.emotion = "surprised"
    elif action == "flail":
        # windmilling arms: slipping, wobbling on one foot
        a = math.sin(tau * 2 * math.pi * 2.2)
        p.arm_l = 110 + 60 * a
        p.arm_r = 110 - 60 * a
        p.bend_l = p.bend_r = 10
        rot += 9 * math.sin(tau * 2 * math.pi * 1.1) * k
        dx += 6 * math.sin(tau * 2 * math.pi * 1.1) * k
        p.emotion = "scared" if u < 0.8 else p.emotion
    elif action == "tap":
        # v3: knocks twice on the chest (pair with @pause 0.45 + @sfx knock), looking down at it
        set_arms(p, "chest", k)
        for tk in (0.45, 0.9):
            d = tau - tk
            if 0 <= d < 0.2:
                hit = math.sin(math.pi * d / 0.2) * k
                p.bend_r -= 26 * hit
                dx -= 1.8 * hit * facing
                wsy *= 1 - 0.015 * hit
        p.head_dy += 6 * k
        p.head_rot += 4 * k
        p.look = (0.15 * facing, 0.75)
    elif action == "shrug":
        set_arms(p, "shrug", k)
        p.head_dy += 7 * k
        p.head_rot += 9 * k
        wsy *= 1 - 0.03 * k
    elif action == "jump":
        leap(u, 150)
        if 0.16 < u < 0.86:
            set_arms(p, "both_up", 1.0)
            p.bend_l += 10 * math.sin(t * 18); p.bend_r -= 10 * math.sin(t * 18)
            p.leg_l, p.leg_r = -18, 18
    elif action == "hop":
        leap(u, 70, 0.18, 0.18)
        p.arm_l = p.arm_r = 60 + 50 * math.sin(math.pi * u)
    elif action == "cheer":
        leap(min(u * 1.6, 1.0), 80, 0.15, 0.2)
        set_arms(p, "both_up", k)
        p.bend_l += 12 * math.sin(t * 16); p.bend_r -= 12 * math.sin(t * 16)
        p.head_rot += 4 * math.sin(t * 10)
    elif action == "bounce":
        v = (u * 3) % 1
        leap(v, 46, 0.18, 0.18)
        p.arm_l = p.arm_r = 50 + 40 * math.sin(math.pi * v)
    elif action == "shake":
        dx += 13 * math.sin(2 * math.pi * 11 * tau) * (1 - u)
        rot += 4 * math.sin(2 * math.pi * 11 * tau) * (1 - u)
    elif action == "tremble":
        dx += 2.2 * math.sin(2 * math.pi * 17 * tau) * k
        wsy *= 1 - 0.04 * k
        set_arms(p, "fear", k)
    elif action == "nod":
        p.head_dy += 13 * math.sin(math.pi * 2 * u) ** 2
        rot += 3 * math.sin(math.pi * 2 * u) ** 2 * facing
    elif action == "headshake":
        p.head_rot += 13 * math.sin(2 * math.pi * 3 * u) * (1 - u)
    elif action == "shrink":
        k = math.sin(math.pi * u)
        wsy *= 1 - 0.14 * k; wsx *= 1 + 0.06 * k; p.head_dy += 8 * k
        set_arms(p, "shy", k)
    elif action == "spin":
        leap(u, 50, 0.1, 0.15)
        wsx *= math.cos(2 * math.pi * smooth(u))
    elif action == "wiggle":
        rot += 10 * math.sin(2 * math.pi * 3 * u) * (1 - u)
        wsy *= 1 + 0.05 * math.sin(2 * math.pi * 6 * u)
        set_arms(p, "open", k)
        p.bend_l += 25 * math.sin(2 * math.pi * 3 * u); p.bend_r -= 25 * math.sin(2 * math.pi * 3 * u)
    elif action == "lean":
        rot += 12 * math.sin(math.pi * u) * facing
    elif action == "wave":
        set_arms(p, "wave", k)
        p.bend_r += 28 * math.sin(2 * math.pi * 2.5 * u) * k
        rot += 2 * k * facing
    elif action == "point":
        k = out_back(min(1, u * 5)) if u < 0.85 else 1 - smooth((u - 0.85) / 0.15)
        set_arms(p, "point", clamp(k, 0, 1.1), "r")
        rot += 4 * k * facing
        dx += 6 * k * facing
    elif action == "breathe":
        # a slow, deep breath in: chest fills, shoulders and head rise, eyes soften; held, then released
        b = smooth(min(1.0, u / 0.45)) * (1.0 if u < 0.8 else smooth((1 - u) / 0.2))
        wsy *= 1 + 0.07 * b
        wsx *= 1 + 0.035 * b
        p.head_dy -= 9 * b
        p.head_rot -= 3 * b * facing
        set_arms(p, "open", 0.35 * b)
        p.blink = max(p.blink, 0.55 * b)
    elif action == "sigh":
        k = math.sin(math.pi * u)
        wsy *= 1 - 0.08 * k; p.head_dy += 11 * k
        p.arm_l = p.arm_r = 8; p.bend_l = p.bend_r = 0
    elif action == "bow":
        rot += 20 * math.sin(math.pi * u) * facing
    elif action == "hug":
        set_arms(p, "hug", k)
        rot += 6 * k * facing
        wsy *= 1 - 0.04 * k; wsx *= 1 + 0.04 * k
    return dx, dy, rot, wsx, wsy
