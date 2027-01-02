"""Frame renderer: stage simulation, camera, effects, overlays; pipes frames to ffmpeg."""
import bisect
import os
import zlib
import math
import re
import random
import subprocess

import numpy as np
import skia

import cards
from art import (H, W, clamp, draw_text, ease, ease_out, ease_out_back, fill, font, glow, hexc, lerp, lin,
                 oval_path, poly, rad, rrect_path, shade, stroke, wrap, with_alpha)
from characters import CAST, EMO, INK, Pose, star
from props import draw_prop, SIZE as PROP_SIZE
from settings import GROUND_Y, PAD_X, PAD_Y, PARALLAX, blit_layer, build
from timeline import FPS, VIRTUE_COLORS
import series
import fxlib
import acting
import characters
import texture
import posture

V3 = False          # set per episode by Renderer (header ENGINE >= 3)
# The picture look of the whole project: "classic" (default) = the sets, character colours, cards and
# grade of the first Virtue Valley episodes, for every episode and season. VV_ART=storybook brings back
# the folk-art look (engine/folk_sets.py, texture.py), kept only as an unused option.
CLASSIC = os.environ.get("VV_ART", "classic") != "storybook"
ART4 = False        # True only for ENGINE 4 episodes with VV_ART=storybook (the folk-art picture look)
V4 = False          # set per episode by Renderer (header ENGINE >= 4): the warm, natural, calm look
                    # (docs/SEASONS_PLAN.md §3): warm grade, rolling-hill sets, no white flashes, a
                    # gentle bump instead of a shake, longer-held shots without snap punch-ins

SAMPLING = skia.SamplingOptions(skia.FilterMode.kLinear)
YOFF = {"ground": 0, "mid": -150, "high": -240}
ACTION_DUR = {"jump": 0.9, "hop": 0.55, "bounce": 1.4, "shake": 0.7, "tremble": 1.6, "nod": 0.8, "headshake": 0.9,
              "shrink": 1.6, "spin": 0.6, "wiggle": 1.0, "lean": 1.3, "wave": 1.5, "cheer": 1.3, "point": 1.6,
              "sigh": 1.5, "bow": 1.4, "hug": 2.0, "breathe": 2.6,
              "reach": 1.8, "pickup": 0.7, "gasp": 1.5, "hide": 2.4, "peek": 2.0, "think": 2.6, "hips": 2.2,
              "cover": 1.8, "shrug": 1.3, "tap": 1.7,
              "laugh": 2.4, "giggle": 1.5, "tumble": 1.3, "doubletake": 1.1, "flail": 1.6}
NAME_RX = {cid: re.compile(rx) for cid, rx in {
    "gigi": r"\b(?:Gigi|Gracie)\b", "shelly": r"\b(?:Shelly|Lily)\b", "ruby": r"\bRuby\b",
    "benny": r"\b(?:Benny|Sunny)\b", "cody": r"\b(?:Cody|Dash)\b", "brij": r"\b(?:Brij|Ezra)\b",
    "clover": r"\b(?:Mama )?(?:Clover|Maple)\b", "bo": r"\b(?:Grandpa )?(?:Bo|Barnaby)\b",
    "applewood": r"\b(?:Mother )?Applewood\b", "pip": r"\bPip\b", "olive": r"\b(?:Miss )?Olive\b"}.items()}
# half-width of each character as drawn, arms raised (measured from the art)
HALF_EXTENT = {"gigi": 113, "shelly": 95, "ruby": 129, "benny": 110, "cody": 113, "brij": 121,
               "clover": 133, "bo": 174, "pip": 78, "olive": 150}
STRONG = {"scared", "sad", "surprised", "guilty", "joyful", "angry", "hurt", "excited", "loving"}

_scene_cache = {}
_LOOK = [None]


def set_look(v4):
    """Switch every module to the ENGINE 4 look (or back to the older one). Called by Renderer;
    tools that paint sets or cards outside a Renderer (thumbnails, covers) can call it too."""
    global V4, ART4
    v4 = bool(v4)
    V4 = v4
    ART4 = v4 and not CLASSIC
    import settings as _settings
    import art as _art
    # ENGINE 4 keeps its calm pacing (held shots, no white flashes, a bump instead of a shake), but the
    # pictures are the classic ones unless VV_ART=storybook: the first episodes' sets and full colours
    _settings.V4 = ART4
    cards.V4 = v4
    cards.ART4 = ART4
    _art.set_grade(_art.warm_grade if (ART4 and not _settings.STORYBOOK) else None)
    if _LOOK[0] is not None and _LOOK[0] != v4:
        # cached sets / stills / puppet backdrops were painted in the other look
        _scene_cache.clear()
        cards._still_cache.clear()
        try:
            import shadow as _sh
            _sh._BD_CACHE.clear()
        except Exception:
            pass
    _LOOK[0] = v4


def get_scene(setting, time, weather, bridge="whole"):
    key = (setting, time, weather, bridge, V4)
    if key not in _scene_cache:
        if len(_scene_cache) > 5:
            _scene_cache.pop(next(iter(_scene_cache)))
        _scene_cache[key] = build(setting, time, weather, bridge)
    return _scene_cache[key]


ROLL_DUR = 1.5


def ah(a):
    """Effective height of an actor for framing: lower when seated, much lower lying down."""
    h = a.ch.height
    sl = getattr(a, "sl_now", None)
    if not sl or (sl[0] <= 0.001 and sl[1] <= 0.001):
        return h
    g = posture.GEOM.get(a.id)
    if g is None:
        return h
    s_, l_ = sl
    seated = h - g["drop"] * s_
    lying = 2 * g["lie"] + 60
    return seated + (lying - seated) * l_


def wx(x):
    return 160 + float(x) * 1600


# ------------------------------------------------------------------ actors
class Actor:
    def __init__(self, cid, x, emotion="neutral", facing=None, y="ground"):
        self.id = cid
        self.ch = CAST[cid]
        self.x = wx(x)
        self.yo = YOFF.get(y, 0)
        self.emotion = emotion or "neutral"
        self.facing = -1 if facing == "left" else 1
        self.facing_locked = facing is not None
        self.visible = True
        self.move = None
        self.action = None
        self.action_t = -9
        self.emote = None
        self.emote_t = -9
        self.holding = None
        self.glow = False
        self.glow_t = -9
        self.spots = False
        self.exit_after = None
        self.hop = None
        self.specs = None             # Bo's spectacles: (t0, from, to)
        rnd = random.Random((zlib.crc32(cid.encode()) if V4 else hash(cid)) % 9999)   # V4: reproducible
        self.phase = rnd.uniform(0, 6.28)
        self.next_blink = rnd.uniform(0.5, 3.0)
        self.blink_t = -9
        self.rnd = rnd
        self.bloom = 0.0
        self.bloom_t = None
        self.acting = acting.Acting(self)
        self.hold_t = -9.0
        self.carry_from = None
        self.posture = "stand"          # held posture (@pose): stand sit lie sleep nap doze
        self.post_t = -99.0
        self.post_from = (0.0, 0.0)
        self.pending_move = None
        self.queued_pose = None

    def post_sl(self, t):
        sp = getattr(self, "post_speed", 1.0)
        return posture.amounts(self.posture, self.post_t, self.post_from, self.post_t + (t - self.post_t) * sp)

    def set_posture(self, t, name, instant=False):
        cur = self.post_sl(t)
        self.post_speed = 1.0
        self.posture = name
        if instant:
            self.post_t, self.post_from = -99.0, posture.TARGET.get(name, (0.0, 0.0))
        else:
            self.post_t, self.post_from = t, cur
        if name != "stand" and self.holding is None:
            self.carry_from = None

    def start_move(self, t, x, y=None, run=False, exit_dir=None):
        if self.posture != "stand" or max(self.post_sl(t)) > 0.02:
            # sitting or lying: get up first, then walk
            lying = self.post_sl(t)[1] > 0.5
            self.set_posture(t, "stand")
            self.pending_move = (t + (0.95 if lying else 0.55), x, y, run, exit_dir)
            return
        self.pending_move = None
        x0, y0 = self.x, self.yo
        x1 = x
        y1 = YOFF.get(y, self.yo) if y else self.yo
        speed = 620 if run else 300
        dur = max(0.45, abs(x1 - x0) / speed)
        self.hop = None
        if y1 != y0:
            # changing level (onto a stool, a rock, a stage): walk along the floor, then crouch and jump up;
            # or hop down first and walk on. Never a diagonal float.
            d = 1 if x1 >= x0 else -1
            up = y1 < y0
            HOP = 0.66
            far = abs(x1 - x0) > 70
            if up:
                xa = x1 - 55 * d if far else x0
                tw = max(0.35, abs(xa - x0) / speed) if far else 0.0
                self.hop = (t + tw, t + tw + HOP, xa, x1, t, t + tw, x0, xa)
            else:
                xb = x0 + 55 * d if far else x1
                tw = max(0.35, abs(x1 - xb) / speed) if far else 0.0
                self.hop = (t, t + HOP, x0, xb, t + HOP, t + HOP + tw, xb, x1)
            dur = tw + HOP
        self.move = (t, t + dur, x0, x1, y0, y1, run)
        if abs(x1 - x0) > 4:
            self.facing = 1 if x1 > x0 else -1
            self.facing_locked = False        # a walk ends any held @face turn
        self.exit_after = t + dur if exit_dir else None

    def update(self, t):
        self.sl_now = self.post_sl(t)
        if self.pending_move and t >= self.pending_move[0]:
            t0_, x_, y_, run_, ex_ = self.pending_move
            self.pending_move = None
            self.start_move(t0_, x_, y_, run_, ex_)
        if self.move:
            t0, t1, x0, x1, y0, y1, run = self.move
            if t >= t1:
                self.x, self.yo = x1, y1
                self.move = None
                if self.queued_pose:
                    self.set_posture(t1, self.queued_pose)
                    self.queued_pose = None
                if self.exit_after is not None:
                    self.visible = False
            elif self.hop is not None:
                th0, th1, hx0, hx1, tw0, tw1, wx0, wx1 = self.hop
                if tw0 <= t < tw1:
                    self.x = wx0 + (wx1 - wx0) * ease((t - tw0) / (tw1 - tw0))
                    self.yo = y0 if th0 >= tw1 else y1
                elif th0 <= t < th1:
                    ph, v = self.hop_phase(t)
                    if ph == "crouch":
                        self.x, self.yo = hx0, y0
                    elif ph == "flight":
                        arc = 110 if y1 < y0 else 55
                        self.x = hx0 + (hx1 - hx0) * acting.smooth(v)
                        self.yo = y0 + (y1 - y0) * v - arc * math.sin(math.pi * v)
                    else:
                        self.x, self.yo = hx1, y1
                else:
                    self.x, self.yo = (wx0, y0) if t < tw0 else (hx0, y0)
            else:
                u = (t - t0) / (t1 - t0)
                e = ease(u)
                self.x = x0 + (x1 - x0) * e
                self.yo = y0 + (y1 - y0) * e
        if self.bloom_t is not None:
            self.bloom = clamp((t - self.bloom_t) / 1.2, 0, 1)

    def hop_phase(self, t):
        """During a level-changing hop: ("crouch" | "flight" | "land", 0..1); else None."""
        if not self.move or self.hop is None:
            return None
        th0, th1 = self.hop[0], self.hop[1]
        if not th0 <= t < th1:
            return None
        tau = t - th0
        if tau < 0.16:
            return "crouch", tau / 0.16
        if tau < 0.52:
            return "flight", (tau - 0.16) / 0.36
        return "land", (tau - 0.52) / 0.14

    def walking(self, t):
        if not self.move:
            return 0.0, False
        t0, t1, *_ , run = self.move
        return (t - t0), run

    def pose(self, t, mouth, speaking, look, ctx=None):
        """Full acting pose. Returns (pose, dx, dy, rot, wsx, wsy) where wsx/wsy is
        whole-body squash & stretch about the feet."""
        p = Pose(t=t, emotion=self.emotion, mouth=mouth, speaking=speaking, seed=0)
        p.spots = self.spots
        p.scarf = not getattr(self, "scarf_lost", False)
        p.look = look
        base_arm = {"happy": 18, "joyful": 34, "excited": 40, "sad": 6, "scared": 40, "proud": 28, "sleepy": 6,
                    "worried": 22, "surprised": 46, "angry": 24, "tired": 4, "guilty": 8, "loving": 26}.get(self.emotion, 14)
        p.arm_l = p.arm_r = base_arm + 2 * math.sin(t * 1.1 + self.phase)
        p.bend_l = p.bend_r = -10
        if EMO.get(self.emotion, {}).get("chin"):
            p.head_rot -= 4
        # blink (double-blink now and then)
        if t >= self.next_blink:
            self.blink_t = t
            self.next_blink = t + (0.28 if self.rnd.random() < 0.18 else self.rnd.uniform(2.0, 4.6))
        bt = t - self.blink_t
        if 0 <= bt < 0.15:
            p.blink = 1 - abs(2 * bt / 0.15 - 1)
        ctx = dict(ctx or {})
        ctx["speaking"] = speaking
        ctx["mouth"] = mouth
        dx, dy, rot, wsx, wsy = self.acting.apply(p, t, ctx)
        # actions
        if self.action:
            T = ACTION_DUR.get(self.action, 1.0)
            tau = t - self.action_t
            u = tau / T
            if 0 <= u <= 1:
                adx, ady, arot, asx, asy = acting.action_motion(self.action, u, tau, t, p, self.facing)
                dx += adx; dy += ady; rot += arot; wsx *= asx; wsy *= asy
            else:
                self.action = None
        if self.emote == "tear" and t - self.emote_t < 6.0:
            p.tears = ((t - self.emote_t) % 1.4) / 1.4
        if self.holding and t >= self.hold_t:
            if self.action:
                self.carry_from = None
            else:
                if self.carry_from is None:
                    self.carry_from = t
                big = PROP_SIZE.get(self.holding, 80) >= 120
                acting.set_arms(p, "carry2" if big else "carry", acting.smooth((t - self.carry_from) / 0.3),
                                "both" if big else "r")
        elif not self.holding:
            self.carry_from = None
        p.bloom = self.bloom
        # held posture (@pose): really sit, lie back, sleep
        ps, pl = self.post_sl(t)
        if ps > 0.001 or pl > 0.001:
            raised = self.yo < -20
            p.seated, p.lying = ps, pl
            p.ground = posture.ground_local(self.id, ps, pl, raised)
            if not self.move:
                p.leg_l = p.leg_r = posture.leg_angles(ps, pl, raised)
                p.leg_l += 3 * ps * (1 - pl)        # a little splay so both legs read
                p.leg_r -= 3 * ps * (1 - pl)
            calm = max(pl, 0.55 * ps)
            dx *= 1 - 0.8 * calm
            dy *= 1 - 0.85 * calm
            rot *= 1 - 0.9 * calm
            wsx = 1 + (wsx - 1) * (1 - calm)
            wsy = 1 + (wsy - 1) * (1 - calm)
        if self.posture in posture.ASLEEP:
            tau = t - self.post_t
            k = 1.0 if self.post_t < -50 else acting.smooth((tau - (0.9 if self.posture != "doze" else 0.5)) / 0.35)
            p.asleep = k
            if k > 0.5:
                breath = math.sin(2 * math.pi * t / 3.6 + self.phase)
                p.sx *= 1 + 0.025 * breath
                p.sy *= 1 + 0.012 * breath
                p.arm_l = p.arm_r = 6 + 2 * breath
                p.bend_l = p.bend_r = -14
                p.mouth = p.mouth if speaking else 0.0
                if self.posture == "doze":         # chin on the chest, nodding
                    nod = math.sin(2 * math.pi * t / 4.4 + self.phase)
                    p.head_rot += 11 + 4 * nod
                    p.head_dy += 7 + 2 * nod
        if self.specs is not None:
            t0, s0, s1 = self.specs
            u = clamp((t - t0) / 0.35, 0, 1)
            p.specs_up = s0 + (s1 - s0) * acting.out_back(u, 1.6) if u < 1 else s1
        return p, dx, dy, rot, wsx, wsy


# ------------------------------------------------------------------ stage (scene segment state)
class Stage:
    def __init__(self, renderer, plan, ep_num):
        self.r = renderer
        self.plan = plan
        p = plan.params
        self.setting = p.get("setting", "meadow")
        self.time = p.get("time", "day")
        self.weather = p.get("weather", "clear")
        self.bridge = p.get("bridge", "whole")
        self.scene = get_scene(self.setting, self.time, self.weather, self.bridge)
        self.actors = {}
        self.order = []
        self.props = []
        self.ev_i = 0
        self.events = sorted(plan.events, key=lambda e: e[0])
        self.particles = fxlib.Particles()
        self.stone = None
        self.rain = self.weather in ("rain", "storm")
        self.clear_t = None
        self.fireflies = False
        self.dim = 0.0
        self.dim_target = 0.0
        self.memory = 0.0
        self.memory_target = 0.0
        self.flash = 0.0
        self.flash_t = None
        self.shake_until = -1
        self.shake_t = None
        self.captions = []
        self.ripples = []
        self.lanterns_t = None
        self.timelapse_t = None
        self.lightning = []
        self.ep = ep_num
        seed_idx = next((p.index for p in renderer.plan.segments if p.type == "SEED"), 99)
        after_seed = plan.index > seed_idx
        self.fruits_lit = series.lit_count(ep_num) if after_seed else series.lit_count(ep_num - 1)
        self.seed_t = None
        s1_finale = (series.ACTIVE == 1 or series.ACTIVE >= 11) and series.finale(ep_num)   # the Virtue Tree's Golden Blossom
        self.blossom_t = -100 if (s1_finale and after_seed) else None
        # later series' finale: the whole hub (Spirit Vine) glows after the reward scene
        self.vine_t = -100 if (1 < series.ACTIVE < 11 and series.finale(ep_num) and after_seed) else None
        self.lines = plan.lines
        self.line_i = 0
        self.cam_line = None
        self.shot_line = None         # line whose shot was last decided, and that shot (for variety)
        self.shot_prev = None
        self.shot_cur = None
        self.last_cut = -9
        self.beat = None              # an action beat the camera must show whole: (t0, actor, [world x, y...], dur)
        self.beat_seen = None
        self.last_speaker = None
        self.music = None
        start_clock = {"dawn": 6 * 60, "day": 8 * 60 + 30, "sunset": 6 * 60, "night": 9 * 60}.get(self.time, 9 * 60)
        self.clock_from = self.clock_to = start_clock
        self.clock_t = -99

    def clock_minutes(self, t):
        u = clamp((t - self.clock_t) / 1.2, 0, 1)
        d = (self.clock_to - self.clock_from) % 720
        return self.clock_from + d * ease(u)

    # ---- props
    def prop_y(self, y, x=None):
        sc = self.scene
        if x is not None:
            for kind, x0, x1, sy in sc.surfaces:          # stand on whatever table/counter/shelf is under the prop
                if kind == y and x0 <= x <= x1:
                    return sy
        if y == "table":
            return sc.table_y or GROUND_Y
        if y == "shelf":
            return sc.shelf_y or (GROUND_Y - 300)
        if y == "high":
            return GROUND_Y - 260
        return GROUND_Y + 6

    def add_prop(self, pid, x, y="ground", scale=1.0, t=0):
        self.props.append({"id": pid, "x": wx(x), "y": self.prop_y(y, wx(x)), "scale": float(scale), "holder": None, "t": t})

    def find_prop(self, pid):
        for pr in self.props:
            if pr["id"] == pid:
                return pr
        return None

    def clear_x(self, cid, x, y=None):
        """Nudge a destination so a character doesn't hide a raised (table/shelf) prop."""
        if y in ("mid", "high"):
            return x
        for pr in self.props:
            if pr["holder"] is None and pr["y"] < GROUND_Y - 60 and abs(pr["x"] - x) < 95:
                others = [o.x for o in self.actors.values() if o.id != cid and o.visible]
                cand = [pr["x"] - 110, pr["x"] + 110]
                cand.sort(key=lambda v: (min([abs(v - o) for o in others] or [999]) < 120, abs(v - x)))
                return cand[0]
        return x

    # ---- events
    def apply(self, t, d):
        n, a, kw = d.name, d.args, d.kw
        if n == "cast":
            emo_ = next((x for x in a[2:]), "neutral")
            self.actors[a[0]] = Actor(a[0], a[1], emo_, kw.get("facing"), kw.get("y", "ground"))
            if a[0] not in self.order:
                self.order.append(a[0])
        elif n == "enter":
            emo_ = next((x for x in a[2:]), "neutral")
            side = kw.get("from", "left" if float(a[1]) < 0.5 else "right")
            start = -0.12 if side == "left" else 1.12
            act = Actor(a[0], start, emo_)
            self.actors[a[0]] = act
            if a[0] not in self.order:
                self.order.append(a[0])
            act.start_move(t, wx(a[1]))
        elif n == "exit":
            act = self.actors.get(a[0])
            if act:
                side = kw.get("to", "right" if act.x > 960 else "left")
                act.start_move(t, wx(-0.15 if side == "left" else 1.15), exit_dir=side)
        elif n in ("move", "run"):
            act = self.actors.get(a[0])
            if act:
                tx_ = self.clear_x(a[0], wx(a[1]), kw.get("y"))
                if kw.get("y") == "mid":
                    # climbing onto a stool: land in the middle of the seat
                    st_ = [pr for pr in self.props if pr["id"] == "stool" and pr["holder"] is None
                           and abs(pr["x"] - tx_) < 140]
                    if st_:
                        tx_ = min(st_, key=lambda pr: abs(pr["x"] - tx_))["x"]
                act.start_move(t, tx_, kw.get("y"), run=(n == "run"))
        elif n == "face":
            act = self.actors.get(a[0])
            if act:
                act.facing = -1 if a[1] == "left" else 1
                act.facing_locked = True
        elif n == "emotion":
            act = self.actors.get(a[0])
            if act:
                act.emotion = a[1]
        elif n == "action":
            act = self.actors.get(a[0])
            if act:
                act.action, act.action_t = a[1], t
                if a[1] == "tumble":                  # a pratfall ends sitting on the ground
                    act.set_posture(t + 0.32, "sit")
                    act.post_speed = 3.0
                if V3 and a[1] == "tap":       # v3: the chest knock is a beat - the camera moves in on it
                    self.beat = (t, act.id, [(act.x, GROUND_Y + act.yo - ah(act) * 0.5)], 2.8)
        elif n == "pose":
            act = self.actors.get(a[0])
            if act:
                if act.move or act.pending_move:
                    act.queued_pose = a[1]          # sit / lie down once they arrive
                else:
                    act.set_posture(t, a[1], instant=bool(kw.get("quiet")))
        elif n == "emote":
            act = self.actors.get(a[0])
            if act:
                act.emote, act.emote_t = a[1], t
        elif n == "prop":
            self.add_prop(a[0], a[1], kw.get("y", "ground"), kw.get("scale", 1.0), t)
            if t > self.plan.start + 0.3 and not kw.get("quiet"):
                self.particles.puff(wx(a[1]), self.prop_y(kw.get("y", "ground"), wx(a[1])) - 30, t)
        elif n == "roll":
            # v3: the prop tips off its table (if it is on one), lands and rolls along the ground,
            # slowing down, to its new spot
            pr = self.find_prop(a[0])
            if pr:
                if pr.get("holder") and self.actors.get(pr["holder"]):
                    self.actors[pr["holder"]].holding = None
                pr["holder"] = None
                x1 = wx(float(a[1]))
                y1 = self.prop_y(kw.get("y", "ground"), x1)
                pr.pop("fall", None); pr.pop("setdown", None)
                pr["roll"] = (t, pr["x"], pr["y"], x1, y1)
                pr["x"], pr["y"] = x1, y1
        elif n == "unprop":
            pr = self.find_prop(a[0])
            if pr:
                if pr.get("holder") and self.actors.get(pr["holder"]):
                    self.actors[pr["holder"]].holding = None
                self.props.remove(pr)
        elif n == "swap":
            pr = self.find_prop(a[0])
            if pr:
                pr["id"] = a[1]
                holder = self.actors.get(pr["holder"]) if pr["holder"] else None
                if holder is not None and hasattr(holder, "hand_world"):
                    sx_, sy_ = holder.hand_world[0], holder.hand_world[1] - 30
                else:
                    sx_, sy_ = pr["x"], pr["y"] - 45 * pr["scale"]
                if any(k in a[1] for k in ("cracked", "broken", "torn")):
                    # a break: a puff of dust and a few chips, never celebratory sparkles
                    self.particles.puff(sx_, sy_ + 20, t, "#efe4d2")
                    rr = random.Random(int(t * 1000))
                    for _ in range(7):
                        ang = rr.uniform(-math.pi * 0.95, -math.pi * 0.05)
                        sp = rr.uniform(160, 340)
                        self.particles._add(t, "rock", sx_ + rr.uniform(-25, 25), sy_ + 10, math.cos(ang) * sp,
                                            math.sin(ang) * sp, rr.uniform(0.5, 0.8), "#3f6fd0", rr.uniform(6, 11),
                                            g=900, rot=rr.uniform(0, 360), vr=rr.uniform(-400, 400))
                elif "golden" in a[1]:
                    self.particles.sparkle(sx_, sy_, t, "#ffe27a", 22)
                else:
                    self.particles.puff(sx_, sy_, t)
        elif n == "give":
            pr = self.find_prop(a[0])
            if not pr:
                self.add_prop(a[0], 0.5)
                pr = self.props[-1]
                pr["fresh_t"] = t                  # not on stage: it simply appears in the hand
            fresh = pr.get("fresh_t") == t
            giver = None
            for other in self.actors.values():      # a prop lives in one hand only
                if other.holding == a[0] and other.id != a[1]:
                    other.holding = None
                    giver = other
            if a[0] == "scarf" and a[1] == "gigi":   # Gigi puts her scarf back on
                self.props.remove(pr)
                if self.actors.get("gigi"):
                    g = self.actors["gigi"]
                    self.particles.sparkle(g.x, GROUND_Y - 260, t, "#ff6b5e", 16)
                return
            was_free = pr["holder"] is None
            pr["holder"] = a[1]
            act = self.actors.get(a[1])
            if act:
                act.holding = a[0]
                if giver is not None and hasattr(giver, "hand_world") and not kw.get("instant"):
                    # handed over: it flies in a little arc from one hand to the other
                    giver.action, giver.action_t = "point", t - 0.25
                    pr["handoff"] = (t, giver.hand_world[0], giver.hand_world[1], act.id, 0.62, 60.0)
                    act.hold_t = t + 0.42
                    pr["held_from"] = act.hold_t
                elif was_free and not (kw.get("instant") or kw.get("quiet") or fresh):
                    high = pr["y"] < GROUND_Y + act.yo - 200
                    act.action, act.action_t = ("reach" if high else "pickup"), t
                    # the prop glides from where it sits into the reaching hand
                    pr["handoff"] = (t + 0.12, pr["x"], pr["y"], act.id, pr["scale"], 18.0)
                    act.hold_t = t + 0.54
                    pr["held_from"] = act.hold_t
                    self.beat = (t, act.id, [(pr["x"], pr["y"] - 90 * pr["scale"])], 1.5)
                else:
                    act.hold_t = t
        elif n == "drop":
            pr = self.find_prop(a[0])
            if pr and pr["holder"]:
                act = self.actors.get(pr["holder"])
                if act:
                    act.holding = None
                    x0, y0 = getattr(act, "hand_world", (act.x + 60 * act.facing, GROUND_Y + act.yo - ah(act) * 0.45))
                    big = PROP_SIZE.get(pr["id"], 80) >= 120
                    pr["x"] = act.x + (95 if big else 70) * act.facing
                    pr["y"] = GROUND_Y + 6
                    if kw.get("x"):                # v3: set it down at a given spot (e.g. back on the table)
                        pr["x"] = wx(float(kw["x"]))
                        pr["y"] = self.prop_y(kw.get("y", "ground"), pr["x"])
                    # does it break? (a crash sound or a swap to its broken self follows) - otherwise it is set down
                    breaks = any(0 <= e[0] - t < 1.3 and ((e[1].name == "sfx" and e[1].args and e[1].args[0] in
                                 ("crash", "smash", "shatter", "thud", "splat", "clatter", "break"))
                                 or (e[1].name == "swap" and e[1].args and e[1].args[0] == pr["id"]))
                                 for e in self.events[self.ev_i:self.ev_i + 12])
                    pr.pop("fall", None); pr.pop("setdown", None)
                    if breaks or act.yo < -40:
                        pr["fall"] = (t, x0, y0, pr["x"], pr["y"], act.facing)
                    else:
                        if big:
                            y0 += 0.62 * PROP_SIZE.get(pr["id"], 80) * 0.5
                        pr["setdown"] = (t, x0, y0, pr["x"], pr["y"])
                        high = pr["y"] < GROUND_Y + act.yo - 200
                        act.action, act.action_t = ("reach" if high else "pickup"), t
                    self.beat = (t, act.id, [(x0, y0), (pr["x"], pr["y"])], 2.0)
                    pr["t"] = -9
                pr["holder"] = None
        elif n == "caption":
            self.captions.append((t, a[0]))
            m = re.search(r"(\d{1,2}):(\d{2})", a[0])
            if m:
                mins = (int(m.group(1)) % 12) * 60 + int(m.group(2))
                self.clock_from = self.clock_minutes(t)
                self.clock_to = mins
                self.clock_t = t
        elif n == "memory":
            self.memory_target = 1.0 if a[0] == "on" else 0.0
        elif n == "fx":
            self.apply_fx(t, a[0], a[1] if len(a) > 1 else None, quiet=bool(kw.get("quiet")))

    def apply_fx(self, t, name, target, quiet=False):
        act = self.actors.get(target) if target else None
        cx, cy = (act.x, GROUND_Y - ah(act) * 0.6 + act.yo) if act else (960, 500)
        P = self.particles
        if name == "flash":
            self.flash = 1.0
            self.flash_t = t
        elif name == "lightning":
            self.lightning.append(t)
        elif name == "screen_shake":
            self.shake_until = t + 0.6
            self.shake_t = t
        elif name == "sparkles":
            P.sparkle(cx, cy, t, "#fff1a6", 26)
        elif name == "hearts":
            P.hearts(cx, cy - 40, t)
        elif name == "confetti":
            P.confetti(t)
        elif name == "ripple":
            w = self.scene.water or (600, 700, 1300, 800)
            self.ripples.append((t, (w[0] + w[2]) / 2, (w[1] + w[3]) / 2))
        elif name == "seed_glow":
            self.seed_t = t
        elif name == "rain_on":
            self.rain = True
        elif name == "rain_off":
            self.rain = False
            self.clear_t = t
        elif name == "fireflies_on":
            self.fireflies = True
        elif name == "fireflies_off":
            self.fireflies = False
        elif name == "stone":
            if act and (self.stone is None or self.stone["owner"] != target or self.stone.get("gone")):
                s0 = self.r.stone_start.get(self.plan.index, {}).get(target, 1.0)
                self.stone = {"owner": target, "size": s0, "target": s0, "t": t, "x": act.x - 90 * act.facing, "gone": False}
        elif name == "specs_up":
            if act:
                act.specs = (t, 1.0, 1.0)
        elif name == "specs_down":
            if act:
                act.specs = (t + 0.55, 1.0, 0.0)          # after the reach brings the hoof up to the forehead
        elif name == "stone_grow":
            if self.stone:
                self.stone["target"] = min(2.6, self.stone["target"] * 1.3)
                self.stone["grow_t"] = t
        elif name == "stone_crumble":
            if self.stone:
                s = self.stone
                P.crumble(s["x"], GROUND_Y - 40 * s["size"], s["size"], t)
                s["gone"] = True
        elif name == "glow":
            if act:
                act.glow, act.glow_t = True, t
        elif name == "unglow":
            if act:
                act.glow = False
        elif name == "spots":
            if act:
                act.spots = True
                if not quiet:
                    P.puff(cx, cy, t, col="#c79a5a")
        elif name == "bloom":
            for a_ in self.actors.values():
                if a_.id == "applewood":
                    a_.bloom_t = t
            P.petals(t)
        elif name == "golden_blossom":
            if self.blossom_t is None:
                self.blossom_t = t
        elif name == "vine_glory":
            if self.vine_t is None:
                self.vine_t = t
        elif name == "lanterns":
            self.lanterns_t = t
        elif name == "leaves_fall":
            P.leaves(t)
        elif name == "timelapse":
            self.timelapse_t = t
        elif name == "splash":
            if self.scene.water:
                w = self.scene.water
                x, y = (960, 735) if self.setting == "river" else ((w[0] + w[2]) / 2, (w[1] + w[3]) / 2)
            else:
                x, y = 960, GROUND_Y - 20
            P.splash(x, y, t)
        elif name == "dim":
            self.dim_target = 1.0
        elif name == "undim":
            self.dim_target = 0.0

    def advance(self, t, dt):
        while self.ev_i < len(self.events) and self.events[self.ev_i][0] <= t + 1e-6:
            self.apply(self.events[self.ev_i][0], self.events[self.ev_i][1])
            self.ev_i += 1
        while self.line_i < len(self.lines) and self.lines[self.line_i].start <= t + 1e-6:
            le = self.lines[self.line_i]
            m = le.mods
            if m is not None:
                for cid in le.actors:
                    act = self.actors.get(cid)
                    if not act:
                        continue
                    if m.emotion:
                        act.emotion = m.emotion
                    if m.action:
                        act.action, act.action_t = m.action, le.start
                    if m.emote:
                        act.emote, act.emote_t = m.emote, le.start
            self.line_i += 1
        for a in self.actors.values():
            a.update(t)
        k = 1 - math.exp(-dt / 0.5)
        self.dim += (self.dim_target - self.dim) * k
        self.memory += (self.memory_target - self.memory) * (1 - math.exp(-dt / 0.35))
        self.flash *= math.exp(-dt / (0.45 if V4 else 0.12))
        if self.stone and not self.stone.get("gone"):
            s = self.stone
            s["size"] += (s["target"] - s["size"]) * (1 - math.exp(-dt / 0.35))
            own = self.actors.get(s["owner"])
            if own:
                tx = own.x - 92 * own.facing * (0.9 + 0.25 * s["size"])
                s["x"] += (tx - s["x"]) * (1 - math.exp(-dt / 0.4))


# ------------------------------------------------------------------ camera
class Camera:
    def __init__(self):
        self.cx, self.cy, self.z = 960.0, 540.0, 1.0
        self.tx, self.ty, self.tz = 960.0, 540.0, 1.0

    def snap(self):
        self.cx, self.cy, self.z = self.tx, self.ty, self.tz

    def update(self, dt, tau=0.5):
        k = 1 - math.exp(-dt / tau)
        self.cx += (self.tx - self.cx) * k
        self.cy += (self.ty - self.cy) * k
        self.z += (self.tz - self.z) * k

    def set(self, cx, cy, z):
        z = clamp(z, 1.0, 2.0)
        hw, hh = 960 / z, 540 / z
        cx = clamp(cx, hw - PAD_X * 0.8, 1920 - hw + PAD_X * 0.8)
        cy = clamp(cy, hh - PAD_Y * 0.7, 1080 - hh + PAD_Y * 0.7)
        self.tx, self.ty, self.tz = cx, cy, z


def ground_cy(z):
    return 540 + (GROUND_Y - 540) * (1 - 1 / z) * 0.78


# ------------------------------------------------------------------ renderer
class Renderer:
    def __init__(self, plan, ep_num):
        self.plan = plan
        self.ep = ep_num
        self.surf = skia.Surface(W, H)
        self.seed_done = False
        self.blossom_done = False
        self.subs = plan.subtitles
        self.sub_starts = [s[0] for s in self.subs]
        self.color = series.color(ep_num)
        self.header = plan.ep.header
        global V3
        try:
            V3 = int(str(self.header.get("ENGINE", "0")).strip() or 0) >= 3
        except ValueError:
            V3 = False
        characters.FROWN_TALK = V3
        try:
            v4 = int(str(self.header.get("ENGINE", "0")).strip() or 0) >= 4
        except ValueError:
            v4 = False
        set_look(v4)
        self.vignette = self._vignette()
        self.ono_font = font("title", 74)
        self.ono_spots = {}
        self.card_bg_cache = {}
        # guilt-stone size carried across segments
        self.stone_start = {}
        size = {}
        for sp in plan.segments:
            self.stone_start[sp.index] = dict(size)
            for (_, d) in sorted(sp.events, key=lambda e: e[0]):
                if d.name != "fx":
                    continue
                if d.args[0] == "stone" and len(d.args) > 1:
                    owner = d.args[1]
                    size.setdefault(owner, 1.0)
                    cur = owner
                elif d.args[0] == "stone_grow":
                    for k in size:
                        size[k] = min(2.6, size[k] * 1.3)
                elif d.args[0] == "stone_crumble":
                    size = {}

    def _vignette(self):
        s = skia.Surface(W, H)
        c = s.getCanvas()
        c.clear(skia.ColorTRANSPARENT)
        p = skia.Paint()
        if not ART4:    # the classic soft dark edge (the storybook look: a clean page with no edge)
            p.setShader(skia.GradientShader.MakeRadial(skia.Point(960, 560), 1250, [hexc("#000000", 0), hexc("#000000", 0), hexc("#120818", 0.42)], [0, 0.55, 1]))
            c.drawPaint(p)
        return s.makeImageSnapshot()

    # ------------------------------------------------ helpers
    def line_at(self, plan, t):
        cur = None
        for le in plan.lines:
            if le.start <= t < le.end:
                return le
            if le.start <= t:
                cur = le
        return None

    def last_line(self, plan, t):
        cur = None
        for le in plan.lines:
            if le.start <= t:
                cur = le
        return cur

    # ------------------------------------------------ world drawing
    def draw_layer(self, c, img, p, cam):
        lz = 1 + (cam.z - 1) * p
        lcx = 960 + (cam.cx - 960) * p
        lcy = 540 + (cam.cy - 540) * p
        c.save()
        c.translate(960, 540)
        c.scale(lz, lz)
        c.translate(-lcx, -lcy)
        blit_layer(c, img, SAMPLING)
        c.restore()

    def world(self, c, cam):
        c.translate(960, 540)
        c.scale(cam.z, cam.z)
        c.translate(-cam.cx, -cam.cy)

    def draw_stage(self, c, st, t, cam, le):
        sc = st.scene
        c.clear(skia.ColorBLACK)
        # sky + clouds
        self.draw_layer(c, sc.layers["sky"], PARALLAX["sky"], cam)
        if sc.clouds:
            c.save()
            p = PARALLAX["sky"] * 2
            lz = 1 + (cam.z - 1) * p
            c.translate(960, 540); c.scale(lz, lz); c.translate(-(960 + (cam.cx - 960) * p), -(540 + (cam.cy - 540) * p))
            for (img, x, y, sp) in sc.clouds:
                xx = (x + sp * t + 600) % 2700 - 600
                c.drawImage(img, xx, y, SAMPLING)
            c.restore()
        self.draw_layer(c, sc.layers["far"], PARALLAX["far"], cam)
        # graded block
        c.saveLayer(None, None)
        self.draw_layer(c, sc.layers["near"], PARALLAX["near"], cam)
        c.save()
        self.world(c, cam)
        fxlib.draw_fire(c, sc, t)
        fxlib.draw_water(c, sc, t)
        for (rt, rx_, ry_) in st.ripples:
            fxlib.draw_ripple(c, rx_, ry_, t - rt)
        if sc.clock:
            fxlib.draw_clock_hands(c, sc.clock[0], sc.clock[1], st.clock_minutes(t))
        if st.setting == "virtue_tree" or sc.fruits:
            fxlib.draw_fruit_buds(c, sc, st.fruits_lit, st.seed_t, t)
        # props (not held)
        for pr in st.props:
            if pr["holder"] is None or t < pr.get("held_from", -9):
                ho = pr.get("handoff")
                if ho is not None and 0 <= t - ho[0] < 0.42 and ho[3] in st.actors:
                    rcv = st.actors[ho[3]]
                    x1, y1 = getattr(rcv, "hand_world", (rcv.x, GROUND_Y + rcv.yo - ah(rcv) * 0.45))
                    if PROP_SIZE.get(pr["id"], 80) >= 120:
                        y1 += 0.62 * PROP_SIZE[pr["id"]] * 0.5
                    v = acting.smooth((t - ho[0]) / 0.42)
                    c.save()
                    c.translate(ho[1] + (x1 - ho[1]) * v, ho[2] + (y1 - ho[2]) * v - ho[5] * math.sin(math.pi * v))
                    sk = ho[4] + (0.62 - ho[4]) * v
                    c.scale(sk, sk)
                    draw_prop(c, pr["id"], t)
                    c.restore()
                    continue
                sd = pr.get("setdown")
                if sd is not None and 0 <= t - sd[0] < 0.42:
                    # carried things are set down: they ride the bending hand to the floor, no tumble
                    v = acting.smooth((t - sd[0]) / 0.42)
                    c.save()
                    c.translate(sd[1] + (sd[3] - sd[1]) * v, sd[2] + (sd[4] - sd[2]) * v)
                    sk = pr["scale"] * (0.62 + 0.38 * v)
                    c.scale(sk, sk)
                    draw_prop(c, pr["id"], t)
                    c.restore()
                    continue
                rl = pr.get("roll")
                if rl is not None and 0 <= t - rl[0] < ROLL_DUR + 0.5:
                    t0, x0, y0, x1, y1 = rl
                    u = (t - t0) / ROLL_DUR
                    if u < 1:
                        drop = y1 - y0
                        uf = 0.26 if drop > 20 else 0.0
                        lead = 0.1 if uf else 0.0
                        if u < uf:                       # tips off the table edge
                            v = u / uf
                            x = x0 + (x1 - x0) * lead * v
                            y = y0 + drop * v * v
                        else:                            # lands, bounces once, rolls and slows down
                            v = (u - uf) / (1 - uf)
                            e = 1 - (1 - v) ** 2.4
                            x = x0 + (x1 - x0) * (lead + (1 - lead) * e)
                            y = y1 - (abs(math.sin(math.pi * min(1.0, v * 2.2))) * 34 * (1 - v) if uf else 0.0)
                        r = 17 * pr["scale"]
                        c.save()
                        c.translate(x, y - r)
                        c.rotate(math.degrees((x - x0) / r) * (1 if x1 >= x0 else -1))
                        fxlib.rolled_scroll(c, r)
                        c.restore()
                        continue
                    if 1 <= u and t - t0 < ROLL_DUR + 0.5:  # settles: it unrolls with a little squash
                        v = (t - t0 - ROLL_DUR) / 0.5
                        sq = math.sin(math.pi * v) * (1 - v)
                        c.save(); c.translate(pr["x"], pr["y"])
                        c.scale(pr["scale"] * (0.55 + 0.45 * min(1.0, v * 2.5)) * (1 + 0.1 * sq), pr["scale"] * (1 - 0.1 * sq))
                        fxlib.prop_shadow(c, pr["id"]); draw_prop(c, pr["id"], t); c.restore()
                        continue
                fall = pr.get("fall")
                if fall is not None:
                    t0, x0, y0, x1, y1, fdir = fall
                    dur = max(0.22, math.sqrt(max(0.0, 2 * (y1 - y0) / 2600.0)))
                    u = (t - t0) / dur
                    if 0 <= u < 1:
                        c.save()
                        c.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u * u)
                        c.rotate(fdir * 80 * u)
                        sk = pr["scale"] * (0.62 + 0.38 * u)
                        c.scale(sk, sk)
                        draw_prop(c, pr["id"], t)
                        c.restore()
                        continue
                    if 1 <= u < 1.6:                 # little squash on landing
                        v = (u - 1) / 0.6
                        land = math.sin(math.pi * v) * (1 - v)
                        c.save(); c.translate(pr["x"], pr["y"]); c.scale(pr["scale"] * (1 + 0.12 * land), pr["scale"] * (1 - 0.12 * land))
                        fxlib.prop_shadow(c, pr["id"]); draw_prop(c, pr["id"], t); c.restore()
                        continue
                if sc.beam_y is not None and pr["y"] < GROUND_Y - 100:      # hangs from the arbor beam
                    c.drawLine(pr["x"], sc.beam_y + 14, pr["x"], pr["y"] - 70 * pr["scale"], stroke("#5a3c22", 3))
                c.save()
                c.translate(pr["x"], pr["y"])
                s = pr["scale"] * min(1.0, 0.6 + (t - pr["t"]) * 4) if t - pr["t"] < 0.1 else pr["scale"]
                c.scale(s, s)
                if pr["id"] not in ("balloon",):
                    fxlib.prop_shadow(c, pr["id"])
                draw_prop(c, pr["id"], t)
                c.restore()
        # actors
        speaking = set(le.actors) if le else set()
        mouth = 0.0
        if le:
            fi = int((t - le.start) * FPS)
            mouth = float(le.env[fi]) if 0 <= fi < len(le.env) else 0.0
        spk_x = None
        if le and le.actors:
            a0 = st.actors.get(le.actors[0])
            spk_x = a0.x if a0 else None
        actors = [st.actors[k] for k in st.order if k in st.actors and st.actors[k].visible]
        actors.sort(key=lambda a: (0 if a.id == "applewood" else 1, a.yo))
        gr = self.grade_now(st, t)
        split = min(gr) < 0.8           # dark grade: keep faces readable with a lighter grade on the cast
        # living world (behind the cast)
        outdoor = not sc.interior
        night = st.time == "night" or st.weather in ("rain", "storm") or st.rain
        wseed = zlib.crc32(st.setting.encode()) % 997
        if outdoor:
            fxlib.draw_birds(c, t, wseed, night)
            fxlib.draw_butterflies(c, t, 3 if st.setting in ("meadow", "orchard", "farm", "virtue_tree", "hilltop", "garden") else 2,
                                   wseed, night or st.time == "dawn")
        # stone behind?
        if st.stone and not st.stone.get("gone"):
            fxlib.draw_stone(c, st.stone, t)
        if split:
            c.restore()
            self.apply_grade(c, gr)
            c.restore()
            lift = 0.5 if st.memory < 0.5 else 0.6
            c.saveLayer(None, None)
            c.save()
            self.world(c, cam)
        for a in actors:
            self.draw_actor(c, st, a, t, a.id in speaking, mouth if a.id in speaking else 0.0, spk_x, le)
        if split:
            c.restore()
            self.apply_grade(c, [g + (1 - g) * lift for g in gr])
            c.restore()
            c.saveLayer(None, None)
            c.save()
            self.world(c, cam)
        if outdoor and st.setting not in ("fair",):
            fxlib.draw_flora(c, t, wseed)
        c.restore()
        # grade (time of day / weather / dim / timelapse)
        self.apply_grade(c, gr)
        c.restore()
        # light motes / pollen
        if not (st.time == "night" or st.weather in ("rain", "storm")):
            c.save()
            self.world(c, cam)
            fxlib.draw_motes(c, t, cam.cx, cam.cy, "#fff3c2" if st.time != "sunset" else "#ffd0a0", 22 if sc.interior else 18)
            c.restore()
        # foreground
        self.draw_layer(c, sc.layers["fg"], PARALLAX["fg"], cam)
        # lights & glows (screen blend)
        c.save()
        self.world(c, cam)
        night = st.time in ("night", "sunset", "dawn") or st.weather in ("storm", "rain") or sc.interior
        for (lx, ly, lr, lc, flick) in sc.lights:
            f = 0.85 + 0.15 * math.sin(t * 9 + lx) * math.sin(t * 5.3) if flick else 1.0
            glow(c, lx, ly, lr * f, lc, (0.4 if sc.interior else 0.55 if night else 0.25) * f)
        if sc.fruits:
            fxlib.draw_fruit_glow(c, sc, st.fruits_lit, st.seed_t, t, self.ep)
            if st.blossom_t is not None:
                fxlib.draw_golden_blossom(c, sc, t - st.blossom_t)
            if st.vine_t is not None:
                fxlib.draw_vine_glory(c, sc, t - st.vine_t, t)
        n_glow = sum(1 for a in actors if a.glow)
        g_alpha = (0.5 if night else 0.68) / max(1.0, n_glow) ** 0.5     # many auras must not wash the cast out
        for a in actors:
            if a.glow:
                k = clamp((t - a.glow_t) / 0.6, 0, 1)
                glow(c, a.x, GROUND_Y + a.yo - ah(a) * 0.5, ah(a) * 0.9 * (1 + 0.05 * math.sin(t * 4)),
                     "#ffd84a" if not night else "#ffe27a", g_alpha * k)
        for pr in st.props:
            if pr["id"] == "lantern" and night:
                x, y = self.prop_pos(st, pr, t)
                fl = 1 + 0.04 * math.sin(t * 7.3) * math.sin(t * 3.1)
                glow(c, x, y - 46, 380 * fl, "#ffc861", 0.3 if sc.interior else 0.55)
                glow(c, x, y - 46, 120 * fl, "#fff1c0", 0.5)
        if st.fireflies:
            fxlib.draw_fireflies(c, t)
        if st.lanterns_t is not None:
            fxlib.draw_sky_lanterns(c, t - st.lanterns_t)
        st.particles.draw(c, t)
        c.restore()
        if st.rain and not st.scene.interior:      # indoors we only hear the storm
            fxlib.draw_rain(c, t, heavy=st.weather == "storm")
        for lt in st.lightning:
            if V4 and 0 <= t - lt < 0.9:
                # one soft brightening of the sky that fades - no flicker, no strobe
                u = (t - lt) / 0.9
                a = 0.3 * math.sin(math.pi * min(1.0, u * 3.5)) if u < 0.143 else 0.3 * (1 - (u - 0.143) / 0.857) ** 2
                c.drawPaint(fill("#f1ecf6", alpha=a * (0.45 if st.scene.interior else 1.0)))
                continue
            if 0 <= t - lt < 0.5:
                u = (t - lt) / 0.5
                a = (1 - u) * (0.75 if u > 0.15 or int(t * 30) % 2 else 0.3)
                if st.scene.interior:
                    a *= 0.45
                c.drawPaint(fill("#e8f0ff", alpha=a))

    def grade_now(self, st, t):
        sc = st.scene
        gr = list(sc.grade)
        if st.clear_t is not None and st.weather in ("rain", "storm") and not sc.interior:
            # after the storm: ease back to the clear grade for this time of day
            from settings import time_grade
            u = clamp((t - st.clear_t) / 3.0, 0, 1)
            gr = [g + (c0 - g) * u for g, c0 in zip(gr, time_grade(st.time))]
        if st.dim > 0.01:
            gr = [g * (1 - 0.35 * st.dim) for g in gr]
        if st.timelapse_t is not None and 0 <= t - st.timelapse_t <= 3.0:
            u = (t - st.timelapse_t) / 3.0
            k = 0.62 + 0.38 * math.cos(2 * math.pi * 2 * u)
            if V4:          # days passing: a gentler dimming, no deep pulses
                k = 0.8 + 0.2 * math.cos(2 * math.pi * 2 * u)
            gr = [g * k for g in gr]
        return gr

    def apply_grade(self, c, gr):
        if list(gr) != [1.0, 1.0, 1.0]:
            p = skia.Paint()
            p.setColor4f(skia.Color4f(gr[0], gr[1], gr[2], 1.0))
            p.setBlendMode(skia.BlendMode.kModulate)
            c.drawPaint(p)

    def prop_pos(self, st, pr, t):
        if pr["holder"] and pr["holder"] in st.actors:
            a = st.actors[pr["holder"]]
            hx, hy = a.ch.hand(Pose())
            return a.x + hx * a.facing, GROUND_Y + a.yo + hy + 30
        return pr["x"], pr["y"]

    def draw_actor(self, c, st, a, t, speaking, mouth, spk_x, le):
        ch = a.ch
        # gaze / facing
        look = (0.3, 0.0)
        target_x = None
        if le and le.mods is not None and speaking and le.mods.look:
            if le.mods.look == "camera":
                target_x = "camera"
            elif le.mods.look in st.actors:
                target_x = st.actors[le.mods.look].x
        elif speaking:
            others = [o.x for o in st.actors.values() if o.visible and o.id != a.id]
            if st.last_speaker and st.last_speaker in st.actors and st.last_speaker != a.id:
                target_x = st.actors[st.last_speaker].x
            elif others:
                target_x = min(others, key=lambda ox: abs(ox - a.x))
        elif spk_x is not None and abs(spk_x - a.x) > 5:
            target_x = spk_x
        if not a.move and not a.facing_locked and target_x not in (None, "camera") and a.id != "applewood":
            if abs(target_x - a.x) > 30:
                a.facing = 1 if target_x > a.x else -1
        if target_x == "camera":
            look = (0.0, 0.05)
        elif target_x is not None:
            look = (0.45 if (target_x - a.x) * a.facing > 0 else -0.45, 0.0)
        if a.id == "applewood":
            a.facing = 1
        ctx = {"le": le, "listening": le is not None and not speaking and bool(le.actors) and a.id not in le.actors}
        if a.id == "gigi":
            a.scarf_lost = any(pr["id"] == "scarf" and pr.get("holder") != "gigi" for pr in st.props)
        pose, dx, dy, rot, wsx, wsy = a.pose(t, mouth, speaking, look, ctx)
        if speaking and le is not None and le.rnd is not None:
            fi = int((t - le.start) * FPS)
            if 0 <= fi < len(le.rnd):
                pose.mround = float(le.rnd[fi])
        x = a.x + dx
        y = GROUND_Y + a.yo + dy
        from art import soft_shadow
        ps, pl = a.post_sl(t)
        pm = posture.matrix(a.id, ps, pl, a.yo < -20)

        def to_world(px, py):          # a point in the character's own space -> stage space
            if pm is not None:
                q = pm.mapXY(px, py)
                px, py = q.x(), q.y()
            return x + (px if a.facing > 0 else -px) * wsx, y + py * wsy
        if a.yo > -20:
            lift = clamp(-dy / 160, 0, 0.6)
            sx_ = a.x
            srx = ch.width * 0.42 * wsx * (1 - 0.45 * lift)
            if pl > 0.01:
                sx_ = lerp(a.x, to_world(0, -ch.height * 0.45)[0], pl)
                srx = lerp(srx, ch.height * 0.52, pl)
            elif ps > 0.01:
                srx *= 1 + 0.25 * ps
            soft_shadow(c, sx_, GROUND_Y + a.yo + 4, srx, 12, 0.28 * (1 - 0.5 * lift))
        c.save()
        c.translate(x, y)
        c.rotate(rot)
        c.scale(wsx, wsy)
        if a.facing < 0:
            c.scale(-1, 1)
        bed = 0.0
        if pm is not None:
            c.concat(pm)
            if a.posture == "sleep":
                bed = 1.0
            elif getattr(a, "bed_was", False) and t - a.post_t < 0.45:
                bed = 1 - (t - a.post_t) / 0.45     # waking: the quilt and pillow are put away
            if bed > 0:
                posture.draw_pillow(c, a.id, pl, bed)
        a.bed_was = a.posture == "sleep" or (bed > 0 and getattr(a, "bed_was", False))
        if ART4:    # storybook print texture inside the character's fills (eyes and ink stay clean)
            texture.print_char(c, ch, pose, seed=zlib.crc32(a.id.encode()) % 97)
        else:
            ch.draw(c, pose)
        if bed > 0:
            posture.draw_blanket(c, a.id, pl, t, math.sin(2 * math.pi * t / 3.6 + a.phase), bed)
        hx, hy = ch.hand(pose)
        a.hand_world = to_world(hx, hy + 34)
        if a.holding and t >= a.hold_t:
            pop = acting.out_back(min(1.0, (t - a.hold_t) / 0.28), 2.2)
            c.save()
            big = PROP_SIZE.get(a.holding, 80) >= 120
            c.translate(hx, hy + 34 + (0.62 * PROP_SIZE.get(a.holding, 80) * 0.5 if big else 0))
            c.scale(0.62 * (0.55 + 0.45 * pop), 0.62 * (0.55 + 0.45 * pop))
            if a.facing < 0:
                c.scale(-1, 1)
            draw_prop(c, a.holding, t)
            c.restore()
        c.restore()
        if pm is not None:
            hx_, hy_ = posture.head_local(a.id, ch)
            head_w = to_world(hx_, hy_)
        else:
            head_w = None
        if pose.asleep > 0.5 and a.posture in posture.ASLEEP:
            zx, zy = head_w if head_w else (a.x, y + ch.head_top() * 0.8)
            posture.draw_zzz(c, zx, zy - 40, t - a.post_t, 0.9 if ch.height > 200 else 0.7)
        lw = getattr(self, "_lw", (None, 0))
        if lw[0] != t:
            lw = (t, 0)
        if a.action in ("laugh", "giggle") and 0.12 <= t - a.action_t <= 1.75 and lw[1] < 2:
            self._lw = (t, lw[1] + 1)       # a group laugh shows at most two "HA HA!"s
            hx_w, hy_w = head_w if head_w else (a.x, y + ch.head_top() * 0.85)
            side = 1 if hx_w < 960 else -1
            word = "HA HA!" if a.action == "laugh" else "hee hee!"
            fxlib.laugh_word(c, word, ch.color, hx_w + side * (ch.width * 0.55 + 60), hy_w - 30,
                             t - a.action_t - 0.12, self.ono_font, 0.5 if a.action == "laugh" else 0.4)
        if a.emote and a.emote != "tear" and t - a.emote_t < 2.2:
            if a.emote == "zzz" and a.posture in posture.ASLEEP:
                pass                        # the sleeper already drifts its own Z's
            elif head_w is not None:
                fxlib.draw_emote(c, a.emote, head_w[0] + 30 * a.facing, head_w[1] - 90, t - a.emote_t)
            else:
                fxlib.draw_emote(c, a.emote, a.x + 30 * a.facing, y + ch.head_top() + 10, t - a.emote_t)

    # ------------------------------------------------ camera direction
    def mentioned(self, st, le):
        """Visible characters a narrator line names, in order of mention."""
        hits = []
        for cid, rx in NAME_RX.items():
            a = st.actors.get(cid)
            if a is None or not a.visible or not (-60 < a.x < 1980):
                continue
            mt = rx.search(le.text)
            if mt:
                hits.append((mt.start(), cid))
        return [cid for _, cid in sorted(hits)]

    def shot_for(self, st, le):
        """Decide the shot for a line: (wide / medium / close / two, focus actor ids)."""
        if le is None:
            return "wide", []
        idx = next((i for i, l in enumerate(st.lines) if l is le), 0)
        h = (le.start * 7.31 + idx * 3.7) % 1.0
        m = le.mods
        if le.speaker in ("NARRATOR", "HOST") or not le.actors:
            # the narrator frames who it is talking about; the scene's opening line stays wide
            if idx == 0 or le.speaker == "HOST" or not le.text:
                return "wide", []
            who = self.mentioned(st, le)
            if len(who) == 1 and h < 0.8:
                return "medium", who
            if len(who) == 2 and abs(st.actors[who[0]].x - st.actors[who[1]].x) < 640 and h < 0.7:
                return "two", who
            return "wide", []
        if le.speaker == "ALL":
            return "wide", []
        if m is not None and m.shot:
            return m.shot, [le.actors[0]]
        first_char = next((i for i, l in enumerate(st.lines) if l.actors and l.speaker not in ("ALL",)), 0)
        if idx == first_char:
            return "wide", []
        if le.actors[0] == "applewood":
            return "medium", ["applewood"]
        strong = m is not None and (m.emotion in STRONG or m.action is not None or m.delivery == "shout")
        if m is not None and m.look == "camera":
            # talking straight to the viewer: a close-up
            return "close", [le.actors[0]]
        if strong:
            return ("close" if h < 0.45 else ("medium" if h < 0.95 else "wide")), [le.actors[0]]
        return ("medium" if h < 0.62 else ("close" if h < 0.83 else "wide")), [le.actors[0]]

    def ono_spot(self, st, cam, px0, py0, counter_up):
        """Where a comic sound word goes: close to its preferred spot, but never over a face."""
        faces = []
        for a in st.actors.values():
            if not a.visible or a.id == "applewood":
                continue
            sx = 960 + (a.x - cam.cx) * cam.z
            hw = self.half_w(a) * cam.z
            top = 540 + (GROUND_Y + a.yo - ah(a) - 10 - cam.cy) * cam.z
            faces.append((sx - hw, sx + hw, top, top + 0.62 * ah(a) * cam.z))

        def cover(px, py):
            x0, x1, y0, y1 = px - 160, px + 160, py - 125, py + 125
            return sum(max(0.0, min(x1, b1) - max(x0, b0)) * max(0.0, min(y1, d1) - max(y0, d0))
                       for b0, b1, d0, d1 in faces)

        best = None
        for px in [px0] + list(range(330, 1600, 30)):
            if counter_up and 420 < px < 1500:
                continue
            for py in (py0, 215.0, 260.0):
                if counter_up:
                    py = max(py, 330.0)
                score = cover(px, py) / 4000.0 + abs(px - px0) / 300.0 + abs(py - py0) / 300.0
                if best is None or score < best[0]:
                    best = (score, px, py)
        return float(best[1]), float(best[2])

    @staticmethod
    def half_w(a):
        # measured drawn half-extent (ears, horns, raised arms), plus a little air
        hw = HALF_EXTENT.get(a.id, a.ch.width * 0.62 + 18) + 8
        sl = getattr(a, "sl_now", None)
        if sl and sl[1] > 0.001:               # lying down: as long as it is tall
            hw = hw + (max(hw, a.ch.height * 0.62) - hw) * sl[1]
        return hw

    def fit_edges(self, acts, keep, cx, z, widen=True):
        """No half-cut characters: everyone on screen is either whole (at most 3% clipped) or out (at most an 8% sliver).
        Keeps the actors in `keep` fully in frame; moves the camera as little as possible,
        widening the shot only when no position works."""
        cand_acts = [a for a in acts if a.id != "applewood" and not a.move and -400 < a.x < 2320]
        for _ in range(5):
            hw = 960 / z
            lo_c, hi_c = hw - PAD_X * 0.8, 1920 - hw + PAD_X * 0.8
            if lo_c > hi_c:
                lo_c = hi_c = 960
            k_lo, k_hi = lo_c, hi_c
            for a in cand_acts:
                if a.id in keep:
                    hwa = self.half_w(a) + 30
                    k_lo, k_hi = max(k_lo, a.x + hwa - hw), min(k_hi, a.x - hwa + hw)
            if k_lo <= k_hi:
                rules = []
                pts = {clamp(cx, k_lo, k_hi), k_lo, k_hi}
                for a in cand_acts:
                    if a.id in keep:
                        continue
                    hwa = self.half_w(a)
                    w = 2 * hwa
                    lo, hi = a.x - hwa, a.x + hwa
                    ok = [(-1e9, lo + 0.08 * w - hw), (hi - 0.03 * w - hw, lo + 0.03 * w + hw), (hi - 0.08 * w + hw, 1e9)]
                    rules.append(ok)
                    for a0, b0 in ok:
                        pts.update((a0 - 1, b0 + 1, a0 + 1, b0 - 1))
                good = [p for p in pts if k_lo <= p <= k_hi and all(any(a0 <= p <= b0 for a0, b0 in r) for r in rules)]
                if good:
                    self.fit_ok = True
                    return min(good, key=lambda p: abs(p - cx)), z
            if z <= 1.0 or not widen:
                break
            z = max(1.0, z * 0.9)
        self.fit_ok = False
        return cx, z

    def fit_vertical(self, acts, keep, cx, cy, z):
        """No head peeking up from the bottom edge: a character low in frame either shows their
        whole face or drops out of frame (only matters when the camera follows someone up high)."""
        hw = 960 / z
        sy = lambda wy: 540 + (wy - cy) * z
        kept = [a for a in acts if a.id in keep]
        for a in acts:
            if a.id in keep or a.id == "applewood" or a.move:
                continue
            if a.x + self.half_w(a) < cx - hw or a.x - self.half_w(a) > cx + hw:
                continue                    # not in frame horizontally
            h = ah(a)
            top_w = GROUND_Y + a.yo - h - 10
            chin_w = GROUND_Y + a.yo - 0.55 * h
            if sy(top_w) < 1080 and sy(chin_w) > 1020:
                # option 1: push it fully out (the view moves up); keep the focus faces clear of the subtitles
                c1 = top_w - 548 / z
                if all(540 + (GROUND_Y + k.yo - 0.7 * ah(k) - c1) * z <= 880 for k in kept):
                    cy = min(cy, c1)
                    continue
                # option 2: bring the whole face in (the view moves down); keep the focus heads in frame
                c2 = chin_w - 470 / z
                if all(540 + (GROUND_Y + k.yo - ah(k) - 10 - c2) * z >= 30 for k in kept):
                    cy = max(cy, c2)
        return cy

    def direct(self, st, cam, t, le, plan):
        """Set camera target; returns (smoothing tau, cut?)."""
        acts = [a for a in st.actors.values() if a.visible]
        if st.seed_t is not None and 0 <= t - st.seed_t < 3.8:
            slots = fxlib.fruit_slots(st.scene)
            fx_, fy_ = slots[min(self.ep, len(slots)) - 1]
            cam.set(fx_, fy_ + 30, 1.45)
            return 0.8, False
        if st.vine_t is not None and 0 <= t - st.vine_t < 5.5:
            cam.set(960, 520, 1.05)
            return 0.9, False
        if st.blossom_t is not None and 0 <= t - st.blossom_t < 5.5 and st.scene.blossom:
            bx, by = st.scene.blossom
            cam.set(bx, by + 300, 1.25)
            return 0.9, False
        if st.beat is not None and 0 <= t - st.beat[0] < st.beat[3] and st.beat[1] in st.actors \
                and st.actors[st.beat[1]].visible:
            # an action beat (pick-up, drop): frame the actor whole together with where the prop is or lands
            b0, aid, pts, _ = st.beat
            a = st.actors[aid]
            top = min([GROUND_Y + a.yo - ah(a) - 50] + [py - 80 for _, py in pts])
            bot = max([GROUND_Y + 70] + [py + 60 for _, py in pts])
            l_ = min([a.x - self.half_w(a)] + [px for px, _ in pts]) - 170
            h_ = max([a.x + self.half_w(a)] + [px for px, _ in pts]) + 170
            z = clamp(min(1920 / (h_ - l_), 1080 * 0.9 / (bot - top)), 1.0, 1.32)
            tx, ty = (l_ + h_) / 2, (top + bot) / 2
            cam.set(tx, ty, z)
            if st.beat_seen != b0:
                st.beat_seen = b0
                if abs(cam.tz - cam.z) > 0.28 or abs(cam.tx - cam.cx) > 320 or abs(cam.ty - cam.cy) * cam.z > 260:
                    if not V4 or t - st.last_cut >= 2.5:
                        st.last_cut = t
                        st.held = None
                        return (0.6 if V4 else 0.3), True
            return (0.6 if V4 else 0.3), False
        on = [a for a in acts if -60 < a.x < 1980]
        xs = [a.x for a in on]
        if not xs:
            cam.set(960, 540, 1.0)
            return 0.8, False
        lo = min(a.x - self.half_w(a) for a in on)
        hi = max(a.x + self.half_w(a) for a in on)
        props_x = [pr["x"] for pr in st.props if pr["holder"] is None and abs(pr["x"] - (lo + hi) / 2) < 500]
        if props_x:
            lo, hi = min(lo, min(props_x) - 60), max(hi, max(props_x) + 60)
        span = hi - lo + 420
        idx = next((i for i, l in enumerate(st.lines) if l is le), 0) if le is not None else 0
        opening = le is None or idx == 0
        zw = clamp(1920 / span, 1.0, (1.12 if opening else 1.24) if len(xs) > 1 else 1.15)   # a lone wide shows the world
        moving = any(a.move for a in acts)
        shot, focus = ("wide", []) if moving else self.shot_for(st, le)
        # variety: the same speaker on consecutive lines alternates medium <-> close, never the same framing twice.
        # Direct address (look=camera) takes part too; a shot the script names twice in a row is re-framed tighter.
        variant = 0
        m_ = le.mods if le is not None else None
        named_shot = m_ is not None and bool(m_.shot)
        if le is not None and not moving:
            if le is not st.shot_line:
                st.shot_line, st.shot_prev = le, st.shot_cur
                same = (st.shot_prev is not None and shot in ("medium", "close") and focus != ["applewood"]
                        and st.shot_prev[0] == shot and st.shot_prev[1] == tuple(focus))
                if same and not named_shot:
                    shot = "close" if shot == "medium" else "medium"
                elif same:
                    variant = 1 - st.shot_prev[2]
                st.shot_cur = (shot, tuple(focus), variant)
            elif st.shot_cur and st.shot_cur[1] == tuple(focus):
                shot, variant = st.shot_cur[0], st.shot_cur[2]
        focus = [f for f in focus if f in st.actors and st.actors[f].visible]
        target = None
        keep = set(a.id for a in on) if shot == "wide" else set(focus)
        if shot == "two" and len(focus) == 2:
            a, b = st.actors[focus[0]], st.actors[focus[1]]
            l2 = min(a.x - self.half_w(a), b.x - self.half_w(b))
            h2 = max(a.x + self.half_w(a), b.x + self.half_w(b))
            z = clamp(1920 / (h2 - l2 + 380), 1.15, 1.45)
            target = ((l2 + h2) / 2, ground_cy(z), z)
        elif shot != "wide" and focus:
            a = st.actors[focus[0]]
            h = ah(a)
            if a.id == "applewood":
                target = (a.x, GROUND_Y - 400, 1.22)
                keep = set()
            elif shot == "close":
                z = clamp(540 * 0.95 / (h * 0.78), 1.35, 1.8) * (1.14 if variant else 1.0)
                target = (a.x + 50 * a.facing, GROUND_Y + a.yo - h * 0.56, z)
            else:
                # medium: the character fills a good share of the frame, with look room toward the partner
                z = clamp(0.47 * 1080 / h, 1.3, 1.55) * (1.1 if variant else 1.0)
                others = [o for o in on if o.id != a.id and o.id != "applewood"]
                partner = None
                if le is not None and le.actors and le.actors[0] == a.id:
                    if st.last_speaker and st.last_speaker != a.id and st.last_speaker in st.actors \
                            and st.actors[st.last_speaker].visible:
                        partner = st.actors[st.last_speaker]
                if partner is None and others:
                    partner = min(others, key=lambda o: abs(o.x - a.x))
                if partner is not None and abs(partner.x - a.x) < 620:
                    cxm = a.x * 0.66 + partner.x * 0.34
                    keep.add(partner.id)
                elif partner is not None:
                    cxm = a.x + 150 * (1 if partner.x > a.x else -1)
                else:
                    cxm = a.x + 90 * a.facing
                target = (cxm, ground_cy(z) + a.yo * 0.8, z)
        if target is None:
            shot = "wide"
            keep = set(a.id for a in on)
            target = ((lo + hi) / 2 + 34 * math.sin(t * 0.21), ground_cy(zw), zw + 0.015 * math.sin(t * 0.13))
        # slow creeping push-in during every shot, and a punch-in on big lines
        tx_, ty_, tz_ = target
        since = t - st.last_cut
        push = 1 + 0.05 * clamp(since / 8.0, 0, 1)
        punch = 1.0
        snappy = False
        if le is not None and le.mods is not None and le.actors and shot != "wide" and not moving:
            m = le.mods
            lt = t - le.start
            if (m.emotion in ("surprised", "scared", "angry", "excited") or m.delivery == "shout") and lt >= 0 and not V4:
                punch = 1 + 0.1 * clamp(lt / 0.16, 0, 1)
                snappy = lt < 0.35
        z2 = tz_ * push * punch
        if not moving and shot == "close" and not named_shot:
            # a close-up that can't keep every neighbour whole-or-out (a tight line-up) becomes the group shot;
            # direct address still lands, as the speaker looks into the lens
            self.fit_edges(on, keep, tx_, min(z2, 2.0), widen=False)
            if not self.fit_ok:
                self.n_crowd_wide = getattr(self, "n_crowd_wide", 0) + 1
                shot, keep = "wide", set(a.id for a in on)
                tx_, ty_, tz_ = (lo + hi) / 2 + 34 * math.sin(t * 0.21), ground_cy(zw), zw + 0.015 * math.sin(t * 0.13)
                target = (tx_, ty_, tz_)
                z2 = tz_ * push
                snappy = False
        if not moving:
            # an asked-for close-up in a tight crowd stays close (neighbours may crop at the edges: a "dirty single")
            tx_, z_fit = self.fit_edges(on, keep, tx_, min(z2, 2.0), widen=shot != "close")
            if z_fit < z2 - 1e-6:
                tz_ = tz_ * z_fit / z2
                z2 = z_fit
                if shot not in ("close",):
                    ty_ = ground_cy(tz_)
        if shot in ("wide", "two") or target[1] == ground_cy(target[2]):
            ty_ = ground_cy(z2) + (ty_ - ground_cy(tz_))
        else:
            ty_ = ty_ - (z2 - tz_) * 40
        if not moving:
            ty_ = self.fit_vertical(on, keep, tx_, ty_, z2)
        cam.set(tx_, ty_, z2)
        if snappy:
            return 0.12, False
        cut = False
        if V4:
            return self.direct_v4(st, cam, t, le, moving)
        if le is not None and le is not st.cam_line and not moving:
            st.cam_line = le
            if abs(cam.tz - cam.z) > 0.08 or abs(cam.tx - cam.cx) > 220:
                if t - st.last_cut > 1.4:
                    cut = True
                    st.last_cut = t
        return (0.9 if moving else 0.6), cut

    MIN_SHOT_V4 = 4.0         # seconds a framing is held at least (the plan: hold shots 4-8 s)

    def direct_v4(self, st, cam, t, le, moving):
        """V4 pacing: a new framing only when a line starts and the last one has been held for
        MIN_SHOT_V4 seconds - unless the speaker would be out of frame, then the camera eases there.
        Moves are slow and eased; nothing snaps."""
        if le is not None and le is not st.cam_line and not moving:
            st.cam_line = le
            if abs(cam.tz - cam.z) > 0.08 or abs(cam.tx - cam.cx) > 220:
                if t - st.last_cut >= self.MIN_SHOT_V4:
                    st.last_cut = t
                    st.held = None
                    return 1.0, True
                st.held = (cam.cx, cam.cy, cam.z)
        held = getattr(st, "held", None)
        if held is not None and not moving:
            if t - st.last_cut >= self.MIN_SHOT_V4:
                st.held = None          # held long enough: ease (no cut) to the line's framing
            else:
                spk = st.actors.get(le.actors[0]) if le is not None and le.actors else None
                hw = 960 / held[2]
                if spk is None or abs(spk.x - held[0]) + self.half_w(spk) * 0.5 < hw:
                    cam.tx, cam.ty, cam.tz = held          # the speaker is in this shot: hold it
                    return 1.2, False
        return (1.4 if moving else 1.1), False

    # ------------------------------------------------ overlays
    def draw_subtitle(self, c, t, skip_text=None):
        i = bisect.bisect_right(self.sub_starts, t) - 1
        if i < 0:
            return
        s, e, spk, text, typ = self.subs[i]
        if not (s <= t < e):
            return
        if skip_text and text.strip(" .!?,") in skip_text:
            return
        cards.subtitle(c, text, spk, clamp((t - s) / 0.12, 0, 1) * clamp((e - t) / 0.12, 0, 1))

    def render_scene_frame(self, st, cam, t, dt, plan, first):
        c = self.surf.getCanvas()
        st.advance(t, dt)
        le = self.line_at(plan, t)
        ll = self.last_line(plan, t)
        if ll is not None and ll.actors:
            st.last_speaker = ll.actors[0] if ll is not le else st.last_speaker
        tau, cut = self.direct(st, cam, t, le if le else ll, plan)
        if first or cut:
            cam.snap()
        else:
            cam.update(dt, tau)
        shake = (8 * math.sin(t * 61), 6 * math.cos(t * 47)) if t < st.shake_until else (0, 0)
        if V4:
            # a gentle bump, not a shake: one soft dip that settles (about 2.5 cycles a second, ~5 px)
            u = (t - st.shake_t) / 0.8 if st.shake_t is not None else 9
            shake = (0.0, 5.0 * math.sin(math.pi * 2.5 * u) * (1 - u) ** 2) if 0 <= u < 1 else (0, 0)
        drift = (3 * math.sin(t * 0.7), 2 * math.cos(t * 0.53))
        cam2 = Camera()
        cam2.cx, cam2.cy, cam2.z = cam.cx + shake[0] + drift[0], cam.cy + shake[1] + drift[1], cam.z
        c.save()
        if st.memory > 0.01:
            m = st.memory
            sep = [0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0, 0, 0, 0, 0, 1, 0]
            ident = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]
            mat = [ident[k] + (sep[k] - ident[k]) * m for k in range(20)]
            for k in (0, 1, 2, 5, 6, 7, 10, 11, 12):
                mat[k] *= 1 + 0.18 * m          # sepia memories read brighter, not murkier
            p = skia.Paint()
            p.setColorFilter(skia.ColorFilters.Matrix(mat))
            c.saveLayer(None, p)
        self.draw_stage(c, st, t, cam2, le)
        if st.memory > 0.01:
            c.restore()
            c.drawImage(self.vignette, 0, 0)
            c.drawImage(self.vignette, 0, 0)
        c.restore()
        c.drawImage(self.vignette, 0, 0)
        if st.flash > 0.02:
            if V4:
                # no white flash frames: a soft warm bloom that swells in and fades (peak ~30%)
                u = clamp((t - st.flash_t) / 0.18, 0, 1) if st.flash_t is not None else 1.0
                glow(c, 960, 500, 1250, "#ffe9c2", 0.32 * st.flash * ease(u))
            else:
                c.drawPaint(fill("#ffffff", alpha=st.flash))
        # overlays
        rel = t - plan.start
        if plan.type == "TEASER":
            cards.teaser_banner(c, rel)
        if plan.chapter:
            cards.chapter_card(c, rel, plan.chapter[0], plan.chapter[1], self.color)
        for (ct, txt) in st.captions:
            if 0 <= t - ct < 3.2:
                cards.caption(c, txt, t - ct)
        for rt in plan.reminders:
            if 0 <= t - rt < cards.REMIND_T:
                cards.reminder_pop(c, t - rt)
        counter_up = (st.seed_t is not None and t >= st.seed_t + 0.5) or (plan.params.get("recap") and plan.type == "STORY")
        seen = {}
        sfx_sorted = sorted(plan.sfx)
        quiet = getattr(plan, "ono_quiet", [])
        for (ts, name) in sfx_sorted:
            if name in fxlib.ONO and name in seen and ts - seen[name] < 0.7:
                continue                      # one burst for a quick double sound ("KNOCK KNOCK")
            seen[name] = ts
            if any(abs(ts - q) < 1e-6 for q in quiet):
                continue                      # the script asked for this sound without a word
            if name == "slide" and any(n2 in fxlib.ONO and n2 != name and 0 < t2 - ts < 0.9 for t2, n2 in sfx_sorted):
                continue                      # slip then crash: the crash word tells the story
            if V4 and name == "thunder":
                continue                      # ENGINE 4: thunder is the soft rumble only, no "KA-BOOM!" word
            if name in fxlib.ONO and 0 <= t - ts < 1.25 and ts < plan.end - 1.2:
                word, col = fxlib.ONO[name]
                hx = zlib.crc32(f"{ts:.2f}{name}".encode()) / 0xFFFFFFFF
                spk = st.actors.get(st.last_speaker) if st.last_speaker else None
                if spk is not None and spk.visible:
                    sx_ = 960 + (spk.x - cam.cx) * cam.z
                    ox = (1 if sx_ < 960 else -1) * max(330, 270 * cam.z) * (0.85 + 0.3 * hx)
                    px, py = clamp(sx_ + ox, 330, 1590), 250 + 90 * hx
                else:
                    px, py = 520 + 880 * hx, 230 + 80 * hx
                fell = [pr["fall"] for pr in st.props if pr.get("fall") and abs(pr["fall"][0] - ts) < 0.7]
                if fell:                      # a crash belongs where the thing landed, not up in the sky
                    _, _, _, lx, ly, fdir = fell[-1]
                    px = clamp(960 + (lx - cam.cx) * cam.z + 230 * fdir, 330, 1590)
                    py = clamp(540 + (ly - cam.cy) * cam.z - 210, 230, 760)
                if counter_up:                # keep clear of the fruit counter at the top centre
                    if 420 < px < 1500:
                        px = 360 if px < 960 else 1560
                    py = max(py, 330)
                key = (round(ts, 3), name)    # spot chosen once per burst, so it never jumps
                if key not in self.ono_spots:
                    self.ono_spots[key] = self.ono_spot(st, cam, px, py, counter_up)
                px, py = self.ono_spots[key]
                fxlib.ono_pop(c, word, col, px, py, t - ts, int(hx * 1e6), self.ono_font)
        if st.seed_t is not None and t >= st.seed_t + 1.0:
            cards.fruit_counter(c, series.lit_count(self.ep), t - st.seed_t - 1.0, self.header["VIRTUE"], big=True)
        elif plan.params.get("recap") and plan.type == "STORY":
            cards.fruit_counter(c, series.lit_count(self.ep - 1), rel, None, big=False)
        self.draw_subtitle(c, t)
        if plan.index == 0:
            # the episode opens ON the surprise: only a blink of fade-in
            cards.fade(c, rel * (3.0 if plan.type == "COLD_OPEN" else 0.5), plan.end - t + 1.0)
            cards.iris(c, 9, plan.end - t)
        else:
            cards.iris(c, rel, plan.end - t)

    # ------------------------------------------------ segment loop
    def render_segment(self, plan, out_path, preview_times=None):
        n0 = round(plan.start * FPS)
        n1 = round(plan.end * FPS)
        frames = range(n0, n1)
        if preview_times is not None:
            frames = [round(x * FPS) for x in preview_times]
        proc = None
        if out_path and preview_times is None:
            proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
                                     "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-tune", "animation",
                                     "-crf", os.environ.get("VV_CRF", "17"), "-vf", ("null" if ART4 else "eq=saturation=1.13:contrast=1.035"), "-pix_fmt", "yuv420p", "-threads", "2", "-x264-params", "keyint=48:min-keyint=24",
                                     out_path], stdin=subprocess.PIPE)
        scene_types = ("COLD_OPEN", "STORY", "SEED", "TEASER")
        st = Stage(self, plan, self.ep) if plan.type in scene_types else None
        cam = Camera()
        state = {}
        images = []
        prev_t = None
        all_frames = list(range(n0, n1))
        targets = set(frames)
        for fi in all_frames:
            t = fi / FPS
            dt = 1 / FPS if prev_t is None else t - prev_t
            if st is not None:
                self.render_scene_frame(st, cam, t, dt, plan, prev_t is None)
            else:
                cards.render_card(self, plan, t, dt, state)
                for rt in plan.reminders:          # a quiz may carry a reminder pop too
                    if 0 <= t - rt <= cards.REMIND_T:
                        cards.reminder_pop(self.surf.getCanvas(), t - rt)
            prev_t = t
            if fi in targets:
                if ART4:    # the storybook paper: a very light, warm grain over the whole frame
                    texture.draw_paper_grain(self.surf.getCanvas(), texture.PAPER_STRENGTH)
                if proc:
                    proc.stdin.write(self.surf.makeImageSnapshot().tobytes())
                else:
                    images.append((t, self.surf.makeImageSnapshot()))
            if preview_times is not None and fi > max(targets):
                break
        if proc:
            proc.stdin.close()
            proc.wait()
        return images
