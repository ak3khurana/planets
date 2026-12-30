"""Shots for SC15-SC20: Lumi's light, home, dawn, the finale, the mission, next time.
(The title, the Story Light paintings, the cards and the credits are composited, not rendered here.)"""
import math
import random

import bpy
from mathutils import Vector

import anim as A
import chars as C
import kits as K
import sets as SE
from shots_a import morning_dock
from shots_b import basket_glow, jetty_shore, pour_stream, pour_walk

D = SE.DECK
H = SE.H
JZ = 0.55
PX = K.STRIPE_AT[0]
BX, BY, BZ = K.BASKET_AT
END_P = (PX, 26.5, JZ)          # Pinch at the very end of the jetty
END_L = (-0.3, 26.6, JZ)        # where Lumi stops beside him
LX = 0.42                       # Lumi's line along the jetty, on the salted side but clear of the edge
SHOTS = {}


def shot(fn):
    SHOTS[fn.__name__] = fn
    return fn


def stripe_full(ctx, to_y=26.3):
    ctx["stripe"].scale.y = to_y - K.STRIPE_AT[1]


def night_jetty(S, fog=0.025, stripe_to=None, basket=True, row=True):
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=fog, basket=basket)
    jetty_shore(S, row=row)
    if stripe_to:
        stripe_full(ctx, stripe_to)
    return ctx


def pinch_at_end(S, level=0.05, face=180):
    P = S.add("PINCH", C.pinch(END_P, face=face))
    A.salt_level(P, 0, level, dur=0.01)
    A.lean(P, 0, deg_fwd=0, dur=0.01)
    return P


def lumi_small(loc, face):
    """Lumi under the basket: a touch smaller, so she fits inside it in the close shots."""
    L = C.lumi(loc, face=face)
    L.root.scale = (0.82,) * 3
    return L


# ================================================================ SC15 Lumi's light
@shot
def u01_inside_basket(S):
    """Low behind the basket: Lumi hidden in it, her pinprick of light leaking through the wicker, while
    Pinch's small shape goes on alone into the dark."""
    ctx = night_jetty(S, stripe_to=13.0)
    L = S.add("LUMI", lumi_small((BX, BY + 0.05, BZ), 175))
    A.flame(L, 0, 0.03, dur=0.01, light=1.2)
    A.flicker(L, 0, S.dur, 0.03, amount=0.3, rate=6)
    g = basket_glow(energy=2.0)
    A.key(g.data, "energy", 0, 2.0)
    A.key(g.data, "energy", S.dur * 0.5, 1.4)
    A.key(g.data, "energy", S.dur, 2.0)
    P = S.add("PINCH", C.pinch((PX, 13.2, JZ), face=180))
    A.lean(P, 0, deg_fwd=32, dur=0.01)
    pour_stream(P, 0.0, S.dur + 0.5)                       # still pouring, on into the dark
    pour_walk(S, P, ctx["stripe"], 13.2, 14.2, 0.0, S.dur, 0.3, 0.27)
    H.point_light("PinchMoon", (0.9, 0.6, 1.3), (0.62, 0.72, 1.0), 14, radius=0.3, shadow=False, parent=P.root)
    K.cam(S, ((0.9, -1.0, 0.8), (-0.2, 10.0, 0.6)), ((0.88, -0.8, 0.79), (-0.2, 10.0, 0.6)), lens=35, fstop=4.0, focus=3.0)


@shot
def u02_hill_hum(S):
    ctx = K.gallery_kit(S)
    b = ctx["beacon"]
    b.extra["lamp"].data.energy = 300
    for e, _ in b.eyes:
        A.key(e, "scale", 0, 0.1, index=2)
    th = S.sfx_t("beacon_hum")
    for k, st in enumerate(b.extra["staches"]):
        sgn = -1 if k == 0 else 1
        t = th
        i = 0
        while t < S.dur:
            A.key(st, "rotation_euler", t, sgn * math.radians(20 + (6 if i % 2 else 0)), index=1)
            t += 0.6
            i += 1
    A.brows(b, 0, "up", dur=0.01)
    K.cam(S, K.orbit((0, -1.7, 11.6), 10.5, -25, 1.4), K.orbit((0, -1.7, 11.6), 9.4, -22, 1.2), lens=35)


@shot
def u03_lumi_looks_up(S):
    ctx = night_jetty(S, stripe_to=14.0)
    L = S.add("LUMI", lumi_small((BX, BY + 0.28, BZ), 0))
    L.extra["flame_light"].data.use_shadow = True
    l = S.L[0]
    A.flame(L, 0, 0.03, dur=0.01, light=1.2)
    A.mood(L, 0, "worried")
    A.brows(L, 0, "worried", dur=0.01)
    A.look(L, 0, 0.0, -0.3)
    A.look(L, 0.6, 0.1, 0.9, dur=0.6)       # up at the wicker
    A.tremble(L, 0, S.dur, deg=1.0, rate=10)
    A.flame(L, l.t0, 0.045, dur=1.5, light=2.2)
    A.look(L, l.t0 + 0.4, 0.0, 0.3, dur=0.6)
    tt = S.word_t(0, "trust")
    if tt:
        A.flame(L, tt, 0.06, dur=0.8, light=3.0)
        A.lids(L, tt - 0.2, 0.35, dur=0.4)
    K.cam(S, ((BX + 0.05, BY - 0.47, BZ + 0.42), (BX, BY + 0.2, BZ + 0.3)),
          ((BX + 0.04, BY - 0.42, BZ + 0.4), (BX, BY + 0.2, BZ + 0.31)), lens=18, fstop=2.8, focus=L)


@shot
def u04_basket_tips(S):
    S.step = 1
    ctx = night_jetty(S, stripe_to=14.5)
    bk = ctx["basket"]
    L = S.add("LUMI", lumi_small((BX, BY, BZ), -20))
    A.flame(L, 0, 0.05, dur=0.01, light=3)
    tr = S.sfx_t("basket_roll")
    for i in range(3):                       # out from under it, she unscrunches to her full size
        A.key(L.root, "scale", tr + 0.45, 0.82, index=i)
        A.key(L.root, "scale", tr + 0.85, 1.0, index=i)
    A.key(bk, "rotation_euler", tr, 0.0, index=1)
    A.key(bk, "location", tr, Vector(K.BASKET_AT))
    A.key(bk, "rotation_euler", tr + 0.35, math.radians(-75), index=1)
    A.key(bk, "location", tr + 0.35, Vector((BX - 0.55, BY, BZ + 0.45)))
    A.key(bk, "rotation_euler", tr + 1.2, math.radians(-300), index=1)
    A.key(bk, "location", tr + 1.2, Vector((BX - 2.2, BY + 0.3, BZ - 0.9)))
    A.eyes_wide(L, tr + 0.3, 1.2, hold=0.5)
    A.look(L, tr + 0.5, 0.4, 0.3)
    K.cam(S, ((BX + 1.6, BY - 2.4, BZ + 0.7), (BX - 0.2, BY + 0.1, BZ + 0.3)), None, lens=35)


@shot
def u05_lumi_rolls(S):
    ctx = night_jetty(S, stripe_to=15.0, basket=False)
    L = S.add("LUMI", C.lumi((BX, BY, BZ), face=200))
    l = S.L[0]
    A.flame(L, 0, 0.05, dur=0.01, light=3)
    A.mood(L, 0, "worried")
    A.look(L, 0, 0.0, 0.1)
    A.move(L, 0.2, 1.4, (LX, 2.2, JZ), face=175)
    for k in range(6):
        A.key(L.body, "rotation_euler", 0.2 + k * 0.3, math.radians(9 if k % 2 else -9), index=1)
    A.move(L, 1.4, S.dur, (LX, 4.0, JZ))
    for k in range(int((S.dur - 1.4) / 0.35)):
        A.key(L.body, "rotation_euler", 1.4 + k * 0.35, math.radians(7 if k % 2 else -7), index=1)
    A.tremble(L, 0, S.dur, deg=1.2, rate=10)
    A.flicker(L, l.t0, S.dur, 0.06, amount=0.3, rate=8)
    K.cam(S, ((1.6, 6.0, 0.95), (0.0, 1.8, 0.75)), ((1.5, 6.6, 0.95), (0.1, 3.4, 0.75)), lens=32, fstop=2.8, focus=L)


@shot
def u06_flame_grows(S):
    ctx = night_jetty(S, stripe_to=16.0, basket=False)
    L = S.add("LUMI", C.lumi((LX, 4.0, JZ), face=180))
    l = S.L[0]
    A.place(L, 0, (LX, 4.0, JZ))
    A.place(L, S.dur, (LX, 4.8, JZ))
    A.flame(L, 0, 0.06, dur=0.01, light=3.5)
    A.mood(L, 0, "worried")
    A.look(L, 0, 0.0, 0.0)
    tg = S.word_t(0, "glow")
    tg = tg if tg else l.t1 - 0.6
    A.flame(L, l.t0 + 0.4, 0.1, dur=1.0, light=12)
    A.flame(L, tg, 0.18, dur=0.6, light=60)
    A.mood(L, tg, "smile")
    A.brows(L, tg, "up")
    K.cam(S, ((1.1, 6.3, 0.95), (PX - 0.3, 4.2, 0.95)), ((0.95, 6.5, 0.95), (PX - 0.3, 4.8, 0.98)), lens=45, fstop=2.0,
          focus=L)


@shot
def u07_lumi_jetty(S):
    ctx = night_jetty(S, stripe_to=26.3, basket=False)
    L = S.add("LUMI", C.lumi((LX, 5.0, JZ), face=180))
    P = pinch_at_end(S, level=0.06)
    A.flame(L, 0, 0.18, dur=0.01, light=60)
    A.place(L, 0, (LX, 5.0, JZ))
    A.place(L, S.dur, (LX, 17.0, JZ))
    for fc in L.root.animation_data.action.fcurves:
        for k in fc.keyframe_points:
            k.interpolation = "LINEAR"
    A.tremble(L, 0, S.dur, deg=2.2, rate=12)
    A.mood(L, 0, "worried")
    A.flicker(L, 0, S.dur, 0.18, amount=0.15, rate=7)
    K.cam(S, ((4.5, 3.0, 3.2), (0.3, 6.0, 0.6)), ((4.0, 13.0, 2.6), (0.3, 17.0, 0.6)), lens=32)


@shot
def u08_reaches_end(S):
    ctx = night_jetty(S, stripe_to=26.3, basket=False)
    P = pinch_at_end(S, level=0.05, face=180)
    L = S.add("LUMI", C.lumi((END_L[0], END_L[1] - 1.6, JZ), face=180))
    l = S.L[0]
    A.flame(L, 0, 0.18, dur=0.01, light=60)
    A.move(L, 0.0, 0.7, END_L)
    A.mood(P, 0, "sad")
    A.look(P, 0, 0.0, -0.2)
    A.place(P, 0.6, face=180)
    A.place(P, 0.9, face=245)
    A.look(P, 0.9, 0.0, -0.1, dur=0.2)
    A.eyes_wide(P, 0.95, 1.2, hold=0.6)
    A.brows(P, 0.95, "up")
    A.mood(P, l.t0 - 0.1, "flat")
    A.look(L, 0.8, 0.6, 0.0)
    K.cam(S, ((-1.4, 29.0, 1.05), (0.05, 26.4, 0.85)), ((-1.2, 28.7, 1.0), (0.05, 26.4, 0.85)), lens=35, fstop=2.8,
          focus=P)


@shot
def u09_lumi_later(S):
    ctx = night_jetty(S, stripe_to=26.3, basket=False)
    P = pinch_at_end(S, level=0.05, face=245)
    L = S.add("LUMI", C.lumi(END_L, face=180))
    A.flame(L, 0, 0.18, dur=0.01, light=60)
    A.look(L, 0, 0.0, 0.05)
    A.mood(L, 0, "flat")
    A.brows(L, 0, "normal")
    A.look(P, 0, -0.5, -0.1)
    A.eyes_wide(P, 0, 1.15)
    mid = (0.0, 26.55, JZ + 0.35)
    K.cam(S, K.orbit(mid, 2.9, 200, 0.3), K.orbit(mid, 2.7, 200, 0.28), lens=35, fstop=2.8, focus=L)


@shot
def u10_blaze(S):
    S.step = 1
    ctx = night_jetty(S, stripe_to=26.3, basket=False, fog=0.03)
    P = pinch_at_end(S, level=0.05, face=200)
    L = S.add("LUMI", C.lumi(END_L, face=180))
    tw = S.sfx_t("flame_whoosh")
    A.flame(L, 0, 0.18, dur=0.01, light=60)
    A.flame(L, tw, BLAZE, dur=0.35, light=BLAZE_LIGHT)
    A.flicker(L, tw + 0.4, S.dur, BLAZE, amount=0.12, rate=6)
    A.mood(L, tw, "smile")
    A.brows(L, tw, "up")
    A.hop(L, tw - 0.1, 0.35, 0.08)
    A.look(P, tw, -0.4, 0.3)
    A.eyes_wide(P, tw, 1.2, hold=1.0)
    A.mood(P, tw + 0.5, "smile")
    K.night_boats(((-3, 40, 0), (1.5, 43, 0), (6, 45, 0)))
    K.cam(S, K.orbit((END_L[0], END_L[1], JZ + 0.5), 2.4, 160, 0.2),
          ((4.5, 32.0, 5.0), (-0.5, 21.0, 0.5)), lens=32, lens_b=20, t_a=tw + 0.6)


# ================================================================ SC16 home
BLAZE, BLAZE_LIGHT = 0.3, 380


def blaze_on(S, L):
    A.flame(L, 0, BLAZE, dur=0.01, light=BLAZE_LIGHT)
    A.flicker(L, 0, S.dur, BLAZE, amount=0.12, rate=6)
    A.mood(L, 0, "smile")


@shot
def o01_boats_turn(S):
    ctx = night_jetty(S, stripe_to=26.3, basket=False, fog=0.03)
    P = pinch_at_end(S, level=0.05, face=190)
    L = S.add("LUMI", C.lumi(END_L, face=180))
    blaze_on(S, L)
    boats = K.night_boats(((-4, 42, 0), (0.5, 44, 0), (5, 46.5, 0)))
    l = S.L[0]
    ts = S.word_t(0, "stopped") or l.t0 + 1.8
    tt = S.word_t(0, "turned") or l.t0 + 2.8
    for i, o in enumerate(boats):
        p0 = o.location.copy()
        A.key(o, "location", 0, p0)
        A.key(o, "location", ts, p0 + Vector((3.0, -1.0, 0)))
        A.key(o, "location", tt, p0 + Vector((3.2, -1.2, 0)))
        A.key(o, "location", S.dur, Vector((END_L[0] - 6 + i * 2.5, 36.0 - i, o.location.z)))
    A.look(L, 0, 0.0, 0.05)
    A.look(P, 0, 0.0, 0.05)
    A.look(P, tt + 0.3, 0.2, 0.1)
    A.eyes_wide(P, tt + 0.3, 1.2, hold=0.8)
    K.cam(S, ((1.6, 22.6, 1.9), (-1.0, 42.0, 0.9)), ((1.4, 23.2, 1.85), (-1.0, 42.0, 0.9)), lens=32)


def lit_boats(S, starts, ends, t0=0.0, t1=None):
    H.build_boats()
    t1 = S.dur if t1 is None else t1
    out = []
    for i in range(3):
        b = bpy.data.objects[f"Boat{i}"]
        d = Vector(ends[i]) - Vector(starts[i])
        b.rotation_euler.z = math.atan2(d.y, d.x)
        A.key(b, "location", t0, Vector(starts[i]))
        A.key(b, "location", t1, Vector(ends[i]))
        for fc in b.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"
        lt = bpy.data.objects.get(f"BoatLight{i}")
        if lt:
            lt.data.energy = 120
        out.append(b)
    return out


@shot
def o02_boats_channel(S):
    ctx = night_jetty(S, stripe_to=26.3, basket=False, fog=0.02)
    P = pinch_at_end(S, level=0.05, face=210)
    L = S.add("LUMI", C.lumi(END_L, face=200))
    blaze_on(S, L)
    z = SE.H.SEA_Z + 0.35
    lit_boats(S, [(-5.5, 36, z), (-8.5, 39, z), (-11.5, 42, z)], [(-4.5, 28, z), (-6.5, 31, z), (-9.0, 34, z)])
    A.look(P, 0, -0.6, 0.0)
    A.look(L, 0, -0.6, 0.0)
    K.cam(S, ((3.2, 23.5, 1.0), (-5.0, 33.0, 1.2)), ((3.0, 24.0, 1.0), (-6.0, 32.0, 1.2)), lens=28)


@shot
def o03_dock_cheer(S):
    S.step = 1
    ctx = K.dock_kit(S, "night", lamp=True, far=True, boats=False, fog=0.01, key_center=(0, 0.8, 0.8))
    folk = K.townsfolk(S, n=8, center=(0, 0.3), radius=2.3, arc=(200, 340), seed=8, look_at=(0, -6, 0.5))
    K.folk_react(folk, 0.2, "cheer", seed=3)
    K.folk_react(folk, 1.1, "cheer", seed=4)
    dad = C.tin_lantern((1.5, -0.6, D), name="Dad", size=1.15)
    kid = C.tin_lantern((1.15, -0.65, D), name="Kid", size=0.6)
    for a in (dad, kid):
        a.root.rotation_euler.z = math.radians(15)
    A.key(kid.root, "location", 0.3, kid.root.location.copy())
    A.key(kid.root, "location", 0.8, Vector((1.5, -0.6, D + 1.25)))
    A.hop(dad, 0.25, 0.4, 0.05)
    A.eyes_wide(kid, 0.8, 1.3, hold=1.0)
    z = SE.H.SEA_Z + 0.35
    lit_boats(S, [(-6, -14, z), (-1, -17, z), (5, -15, z)], [(-5, -9, z), (-0.5, -11.5, z), (4, -10, z)])
    K.cam(S, ((2.2, 4.2, 1.5), (0.0, -3.0, 0.8)), ((1.8, 3.8, 1.45), (0.0, -3.0, 0.8)), lens=30)


@shot
def o04_fog_lifts(S):
    ctx = K.dock_kit(S, "night", lamp=True, far=True, boats=True, fog=0.05, beam_on=True)
    f = ctx["fog"]
    SE.fog_density(f, 0, 0.05)
    SE.fog_density(f, S.dur, 0.004)
    b = ctx["beacon"]
    K.beam_reach(b, 0, 0.3)
    K.beam_reach(b, S.dur, 1.0)
    K.cam(S, ((16, -18, 8.5), (-6, 40, 5)), ((14, -15, 9.5), (-8, 40, 7)), lens=26)


@shot
def o05_beam_stars(S):
    ctx = K.dock_kit(S, "night", lamp=True, far=True, boats=True, fog=0.0, beam_on=True)
    b = ctx["beacon"]
    K.cam(S, ((-4.0, 40.0, 1.5), (-13.0, 62.0, 16.0)), ((-5.0, 42.0, 1.6), (-13.5, 62.0, 18.0)), lens=24)


# ================================================================ SC17 dawn
def dawn_end(S, cap_off=True, brass=False):
    ctx = K.jetty_kit(S, "dawn", frost=0.0, fog=0.0, basket=False)
    jetty_shore(S, row=False)
    stripe_full(ctx)
    P = S.add("PINCH", C.pinch(END_P, face=225))
    L = S.add("LUMI", C.lumi(END_L, face=160))
    A.salt_level(P, 0, 0.05, dur=0.01)
    A.flame(L, 0, 0.13, dur=0.01, light=20)
    if cap_off:
        cap = P.extra["cap"]
        cap.location = (0.0, -0.62, 0.03)
        cap.rotation_euler = (0, 0, 0)
    out = dict(ctx=ctx, P=P, L=L)
    if brass:
        out["B"] = S.add("BRASS", C.old_brass((PX + 0.85, END_P[1] - 0.9, JZ), face=-120))
    return out


def front_two(S, k=0.94, x=0.0):
    a = ((0.15 + x, 29.4, 1.0), (0.1, 26.5, 0.85))
    b = ((0.15 + x, 29.4 - (1 - k) * 3, 0.98), (0.1, 26.5, 0.85))
    K.cam(S, a, b, lens=34, fstop=2.8, focus=2.9)


@shot
def w01_dawn_wide(S):
    o = dawn_end(S)
    A.place(o["P"], 0, face=180)
    A.place(o["L"], 0, face=180)
    K.cam(S, ((2.6, 19.0, 2.2), (0.0, 30.0, 1.0)), ((2.2, 20.5, 2.0), (0.0, 30.0, 1.0)), lens=30)


@shot
def w02_pinch_apology(S):
    o = dawn_end(S)
    P, L = o["P"], o["L"]
    l = S.L[0]
    A.mood(P, 0, "sad")
    A.brows(P, 0, "sad", dur=0.01)
    A.look(P, 0, -0.5, -0.1)
    A.mood(L, 0, "flat")
    A.look(L, 0, 0.1, 0.05)
    beats = [("secret", 0.0, -0.5), ("anyway", 0.0, -0.4), ("me", -0.5, -0.1), ("town", -0.5, -0.1), ("wrong", 0.0, -0.5),
             ("sorry", -0.55, -0.05)]
    for w, x, z in beats:
        t = S.word_t(0, w)
        if t:
            A.look(P, t - 0.3, x, z, dur=0.4)
    tw = S.word_t(0, "small")
    if tw:
        A.look(L, tw - 0.2, 0.0, -0.3, dur=0.5)
        A.flame(L, tw, 0.1, dur=0.8, light=12)
    ts = S.word_t(0, "sorry")
    if ts:
        A.lean(P, ts - 0.2, deg_fwd=6, dur=0.5)
        A.look(L, ts + 0.3, 0.5, 0.0, dur=0.6)
        A.flame(L, ts + 0.5, 0.13, dur=1.0, light=20)
    front_two(S, k=0.9)


@shot
def w03_pinch_promise(S):
    o = dawn_end(S)
    P, L = o["P"], o["L"]
    l = S.L[0]
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.5, -0.05)
    A.look(L, 0, 0.5, 0.0)
    cap = P.extra["cap"]
    tl = S.word_t(0, "lid")
    tl = tl if tl else l.t0 + 2.8
    # he picks his cap up and screws it back on: the promise sign
    A.lean(P, tl - 0.9, deg_fwd=14, dur=0.3)
    A.key(cap, "location", tl - 0.6, Vector((0.0, -0.62, 0.03)))
    A.key(cap, "location", tl - 0.2, Vector((0.0, -0.2, 0.6)))
    A.lean(P, tl - 0.3, 0, 0, dur=0.3)
    A.key(cap, "location", tl, Vector((0.0, 0.0, 0.92)))
    A.key(cap, "rotation_euler", tl, 0.0, index=2)
    A.key(cap, "location", tl + 0.3, Vector((0.0, 0.0, 0.9)))
    A.key(cap, "rotation_euler", tl + 0.3, math.tau, index=2)
    A.key(cap, "rotation_euler", tl, 0.0, index=1)
    A.key(cap, "rotation_euler", tl + 0.3, math.radians(8), index=1)
    A.mood(P, tl + 0.5, "smile")
    tr = S.word_t(0, "ready")
    if tr:
        A.flame(L, tr, 0.16, dur=0.6, light=28)
    front_two(S, k=0.93, x=0.3)


@shot
def w04_lumi_sunrise(S):
    o = dawn_end(S, cap_off=False)
    P, L = o["P"], o["L"]
    l = S.L[0]
    A.look(L, 0, 0.0, 0.05)
    A.mood(L, 0, "flat")
    A.look(L, l.t0 - 0.3, 0.6, 0.0, dur=0.5)
    A.mood(L, l.t0, "smile")
    tn = S.word_t(0, "now")
    if tn:
        A.flame(L, tn, 0.17, dur=0.5, light=30)
    tt = S.word_t(0, "trusting")
    if tt:
        A.look(L, tt - 0.2, 0.1, 0.0, dur=0.5)
        A.mood(L, tt, "flat")
        A.flame(L, tt, 0.13, dur=0.8, light=20)
    K.cam(S, K.orbit((END_L[0], END_L[1], JZ + 0.42), 1.7, 170, 0.08), K.orbit((END_L[0], END_L[1], JZ + 0.42), 1.5, 172, 0.06),
          lens=45, fstop=2.2, focus=L)


@shot
def w05_pinch_nods(S):
    o = dawn_end(S, cap_off=False)
    P, L = o["P"], o["L"]
    l = S.L[0]
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.5, -0.05)
    for k in range(2):
        A.lean(P, l.t0 + 0.1 + k * 0.4, deg_fwd=9, dur=0.15)
        A.lean(P, l.t0 + 0.3 + k * 0.4, deg_fwd=0, dur=0.15)
    A.mood(P, l.t1, "smile")
    K.cam(S, K.orbit((END_P[0], END_P[1], JZ + 0.62), 2.0, 165, 0.1), None, lens=45, fstop=2.2, focus=P)


@shot
def w06_brass_refill(S):
    o = dawn_end(S, cap_off=False, brass=True)
    P, L, B = o["P"], o["L"], o["B"]
    tr = S.sfx_t("salt_refill")
    cap = P.extra["cap"]
    A.key(cap, "location", tr - 0.4, Vector((0, 0, 0.9)))
    A.key(cap, "location", tr - 0.1, Vector((0, 0.25, 1.25)))
    A.key(cap, "rotation_euler", tr - 0.1, math.radians(40), index=0)
    # Brass holds a salt barrel up over Pinch and tips it
    bar = SE.barrel("SaltBarrel", (0, 0, 0), h=0.7, r=0.3, label=None)
    bar.parent = None
    bar.location = (PX + 0.55, END_P[1] - 0.45, 1.95)
    A.key(bar, "rotation_euler", tr - 0.4, Vector((0, math.radians(-20), 0)))
    A.key(bar, "rotation_euler", tr, Vector((0, math.radians(-115), 0)))
    A.key(bar, "rotation_euler", tr + 1.6, Vector((0, math.radians(-115), 0)))
    A.key(bar, "rotation_euler", tr + 2.0, Vector((0, math.radians(-20), 0)))
    A.lean(B, tr - 0.4, deg_fwd=10, deg_side=-8, dur=0.4)
    A.lean(B, tr + 2.0, 0, 0, dur=0.4)
    m = bpy.data.materials.get("pour_salt") or H.mat("pour_salt", (1, 1, 1), rough=0.3, emit=(1, 1, 1), emit_strength=0.6)
    rnd = random.Random(3)
    top = Vector((PX, END_P[1], JZ + 0.95))
    mouth = Vector((PX + 0.12, END_P[1] - 0.3, 1.75))
    for i in range(30):
        g = H.sphere(f"Refill{i}", 0.016, (0, 0, -5), m=m, seg=6, ring=4)
        t = tr + rnd.uniform(0, 0.3)
        while t < tr + 1.5:
            g.location = mouth + Vector((rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), 0))
            g.keyframe_insert("location", frame=A.fr(t))
            g.location = top + Vector((rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1), 0))
            g.keyframe_insert("location", frame=A.fr(t + 0.3))
            t += 0.3
        g.location = (0, 0, -5)
        g.keyframe_insert("location", frame=A.fr(tr + 1.9))
    A.salt_level(P, tr + 0.2, 1.0, dur=1.3)
    A.key(cap, "location", tr + 1.6, Vector((0, 0.25, 1.25)))
    A.key(cap, "location", tr + 1.9, Vector((0, 0, 0.9)))
    A.key(cap, "rotation_euler", tr + 1.9, 0.0, index=0)
    A.eyes_wide(P, tr, 1.2, hold=1.2)
    A.mood(P, tr + 1.4, "smile")
    A.brows(P, tr + 1.4, "up")
    K.salt_puff(S, P, tr + 1.95, n=18, spread=0.6, up=0.6)
    A.hop(P, tr + 1.9, 0.35, 0.12)
    A.look(P, tr + 2.3, 0.6, 0.2)
    A.look(B, 0, -0.5, -0.3)
    K.cam(S, ((-1.0, 29.2, 1.3), (0.4, 26.1, 1.1)), ((-0.8, 28.8, 1.3), (0.4, 26.1, 1.1)), lens=32)


@shot
def w07_new_beam(S):
    ctx = SE.scene_setup("dawn")
    s = SE.sea(res=5)
    SE.animate_sea(s, 0, S.dur)
    H.build_rocks((-14, 62, 0), n=10, spread=5, size=2.6)
    b = C.beacon(K.BEACON_AT, cracked=False)
    K.beam(b, S, on=True, speed=30.0, start=150.0)
    lamp = bpy.data.materials.get("beacon_lamp")
    if lamp:
        bs = lamp.node_tree.nodes["Principled BSDF"]
        bs.inputs["Emission Strength"].default_value = 2.0
        bs.inputs["Emission Strength"].keyframe_insert("default_value", frame=1)
        bs.inputs["Emission Strength"].default_value = 9.0
        bs.inputs["Emission Strength"].keyframe_insert("default_value", frame=A.fr(S.sfx_t("shimmer") + 0.3))
    for sgn, st in zip((-1, 1), b.extra["staches"]):
        A.key(st, "rotation_euler", 0.6, sgn * math.radians(20), index=1)
        A.key(st, "rotation_euler", 1.0, sgn * math.radians(34), index=1)
    A.brows(b, 0.6, "up")
    for e, _ in b.eyes:
        A.key(e, "scale", 0.6, 1.0, index=2)
        A.key(e, "scale", 0.9, 0.75, index=2)
    bx, by, bz = K.BEACON_AT
    K.cam(S, ((bx + 7, by - 13, bz + 9.5), (bx, by - 1.5, bz + 12.5)), ((bx + 6, by - 11.5, bz + 10.0), (bx, by - 1.5, bz + 13.5)),
          lens=35)


# ================================================================ SC18 the finale (the dock, morning)
CAST_POS = {
    "PINCH": ((-0.45, 0.0, D), 15), "LUMI": ((0.5, -0.1, D), -20), "BRASS": ((1.6, 0.9, D), -30),
    "GILLY": ((-1.7, 1.0, D), 25), "GULLY": ((-2.35, 1.5, D), 30), "GUS": ((2.6, 1.7, D), -35),
}


def finale_set(S, folk=True):
    o = morning_dock(S, pinch=CAST_POS["PINCH"], lumi=CAST_POS["LUMI"], far=True)
    o["B"] = S.add("BRASS", C.old_brass(CAST_POS["BRASS"][0], face=CAST_POS["BRASS"][1]))
    for k in ("GILLY", "GULLY", "GUS"):
        o[k] = S.add(k, C.gull(k.lower(), CAST_POS[k][0], face=CAST_POS[k][1]))
    o["Z"] = S.add("ZIP", C.zip_fly((-1.0, 0.4, 1.35), face=10))
    A.zip_hover(o["Z"], 0, S.dur)
    if o["ctx"].get("beacon"):
        S.add("BEACON", o["ctx"]["beacon"])
    if folk:
        o["folk"] = K.townsfolk(S, n=8, center=(0, 3.2), radius=2.6, arc=(205, 335), seed=12, look_at=(0, -5, 0.6))
    o["all"] = [o["P"], o["L"], o["B"], o["GILLY"], o["GULLY"], o["GUS"]] + o.get("folk", [])
    A.flame(o["L"], 0, 0.17, dur=0.01)
    return o


def move_pose(o, t, kind):
    for i, a in enumerate(o["all"]):
        dt = 0.02 * (i % 4)
        if kind == "ask":        # lean in, as if listening hard
            A.lean(a, t + dt, deg_fwd=0, deg_side=14 * (1 if i % 2 else -1), dur=0.15)
            A.look(a, t + dt, 0.4 * (1 if i % 2 else -1), 0.3)
            A.lean(a, t + dt + 0.9, 0, 0, dur=0.2)
        elif kind == "check":    # look one way, then the other
            A.look(a, t + dt, -0.7, 0.0, dur=0.1)
            A.look(a, t + dt + 0.35, 0.7, 0.0, dur=0.1)
            A.look(a, t + dt + 0.8, 0.0, 0.0, dur=0.1)
        elif kind == "stop":     # a hop and a freeze
            A.hop(a, t + dt - 0.1, 0.3, 0.14, squash=0.18)
            A.eyes_wide(a, t + dt + 0.2, 1.2, hold=0.4)
        elif kind == "own":      # stand tall
            b = a.body
            for ax in range(3):
                A.key(b, "scale", t + dt, 1.0, index=ax)
                A.key(b, "scale", t + dt + 0.15, 1.12, index=ax)
                A.key(b, "scale", t + dt + 0.9, 1.12, index=ax)
                A.key(b, "scale", t + dt + 1.1, 1.0, index=ax)
            if a.mouth_closed.get("smile"):
                A.mood(a, t + dt, "smile")
    for g in (o["GILLY"], o["GULLY"], o["GUS"]):
        A.wing_flare(g, t, 0.2, 55)
    if kind == "stop":
        A.cap_click(o["P"], t + 0.1)


def call_and_response(S, kind, cam):
    o = finale_set(S)
    S.step = 1
    p, a = S.L
    A.look(o["P"], p.t0, 0.0, 0.1)
    A.hop(o["P"], p.t0, 0.3, 0.08)
    move_pose(o, a.t0, kind)
    K.cam(S, *cam, lens=30)


@shot
def f01_dock_sunrise(S):
    o = finale_set(S)
    P = o["P"]
    l = S.L[0]
    A.place(P, 0, (-0.45, -0.6, D), face=0)
    A.hop(P, l.t0, 0.35, 0.15)
    A.mood(P, 0, "smile")
    A.brows(P, l.t0, "up")
    for a in o["all"][1:]:
        A.look(a, 0, 0.0, 0.0)
    K.salt_puff(S, P, l.t0 + 0.2, n=12)
    K.cam(S, ((0.0, -6.2, 1.6), (0.0, 1.0, 0.8)), ((0.0, -4.6, 1.3), (-0.2, 0.5, 0.75)), lens=30)


@shot
def f02_ask(S):
    call_and_response(S, "ask", (((1.8, -4.8, 1.2), (0.0, 1.0, 0.8)), ((1.4, -4.4, 1.2), (0.0, 1.0, 0.8))))


@shot
def f03_check(S):
    call_and_response(S, "check", (((-1.8, -4.6, 1.4), (0.0, 1.0, 0.8)), ((-1.4, -4.3, 1.35), (0.0, 1.0, 0.8))))


@shot
def f04_stop(S):
    call_and_response(S, "stop", (((0.0, -5.2, 0.6), (0.0, 1.0, 0.9)), ((0.0, -4.6, 0.6), (0.0, 1.0, 0.95))))


@shot
def f05_own(S):
    call_and_response(S, "own", (((2.6, -4.2, 2.2), (0.0, 1.0, 0.8)), ((2.0, -4.2, 1.8), (0.0, 1.0, 0.8))))


def sway_all(o, t0, t1, beat=0.5):
    for i, a in enumerate(o["all"]):
        t, k = t0, 0
        while t < t1:
            A.key(a.body, "rotation_euler", t, math.radians(7 if (k + i) % 2 else -7), index=1)
            t += beat
            k += 1
        A.key(a.body, "rotation_euler", t1 + 0.2, 0.0, index=1)
    for g in (o["GILLY"], o["GULLY"], o["GUS"]):
        A.head_bob(g, t0, t1, beat=beat * 2, deg=12)


@shot
def f06_chorus_a(S):
    S.step = 1
    o = finale_set(S)
    sway_all(o, 0, S.dur)
    K.cam(S, ((-3.5, -4.0, 1.6), (0.0, 1.0, 0.7)), ((3.5, -4.0, 1.6), (0.0, 1.0, 0.7)), lens=30)


@shot
def f07_chorus_b(S):
    S.step = 1
    o = finale_set(S)
    sway_all(o, 0, S.dur)
    K.salt_puff(S, o["P"], S.word_t(0, "pinch") or 2.0, n=14)
    K.cam(S, K.orbit((0.0, 0.0, 0.6), 2.6, -8, 0.2), K.orbit((0.0, 0.0, 0.6), 2.2, 8, 0.2), lens=35)


@shot
def f08_chorus_c(S):
    S.step = 1
    o = finale_set(S)
    l = S.L[0]
    words = ["ask", "check", "stop", "own"]
    for i, w in enumerate(words):
        t = S.word_t(0, w) or l.t0 + i * l.dur / 4
        move_pose(o, t, w)
    K.cam(S, ((0.0, -6.5, 2.2), (0.0, 1.2, 0.8)), ((0.0, -5.5, 2.0), (0.0, 1.2, 0.8)), lens=28)


def firework(name, center, t, color, n=24, r=4.0):
    m = H.mat(name, color, emit=color, emit_strength=40)
    rnd = random.Random(sum(map(ord, name)))
    c = Vector(center)
    for i in range(n):
        o = H.sphere(f"{name}_{i}", 0.12, tuple(c), m=m, seg=8, ring=6)
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-0.3, 0.3), rnd.uniform(-1, 1))).normalized()
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=A.fr(max(0, t - 0.05)))
        o.scale = (1,) * 3
        o.keyframe_insert("scale", frame=A.fr(t + 0.05))
        o.location = c
        o.keyframe_insert("location", frame=A.fr(t))
        o.location = c + d * r
        o.keyframe_insert("location", frame=A.fr(t + 0.7))
        o.location = c + d * r * 1.15 + Vector((0, 0, -0.8))
        o.keyframe_insert("location", frame=A.fr(t + 1.4))
        o.scale = (0.01,) * 3
        o.keyframe_insert("scale", frame=A.fr(t + 1.4))


@shot
def f09_pose(S):
    S.step = 1
    o = finale_set(S)
    P = o["P"]
    l = S.L[0]
    tf = S.sfx_t("firework")
    A.hop(P, l.t0, 0.4, 0.25)
    K.salt_puff(S, P, l.t0 + 0.2, n=20, spread=0.8, up=0.9)
    for a in o["all"][1:]:
        A.hop(a, l.t0 + random.uniform(0, 0.15), 0.4, 0.12)
    A.flame(o["L"], l.t0, 0.3, dur=0.2, light=150)
    firework("FwA", (-6, 18, 9), tf, (1.0, 0.45, 0.25))
    firework("FwB", (5, 20, 11), tf + 0.35, (0.4, 0.7, 1.0))
    firework("FwC", (0, 24, 13), tf + 0.7, (1.0, 0.85, 0.3))
    K.cam(S, ((0.0, -5.0, 0.7), (0.0, 1.5, 1.6)), ((0.0, -4.5, 0.6), (0.0, 1.5, 1.8)), lens=26)


# ================================================================ SC19 mission and memory verse
def mission_set(S):
    o = morning_dock(S, pinch=((-0.45, 0.0, D), 12), lumi=((0.5, -0.1, D), -15), far=True)
    A.flame(o["L"], 0, 0.17, dur=0.01)
    A.look(o["P"], 0, 0.0, 0.05)
    A.look(o["L"], 0, 0.0, 0.05)
    return o


def mission_two(S, k=0.95):
    a = ((0.05, -2.9, 0.62), (0.05, 0, 0.6))
    b = ((0.05, -2.9 * k, 0.62), (0.05, 0, 0.6))
    K.cam(S, a, b, lens=40, fstop=2.4, focus=2.85)


@shot
def m01_two_shot(S):
    o = mission_set(S)
    P, L = o["P"], o["L"]
    l1, l2, l3 = S.L
    A.look(P, l1.t0, 0.6, 0.0)
    A.look(P, l2.t0, 0.0, 0.05)
    tt = S.word_t(1, "them")
    if tt:
        A.lean(P, tt - 0.1, deg_fwd=8, dur=0.2)
        A.lean(P, tt + 0.5, 0, 0, dur=0.3)
    A.look(L, l2.t0, -0.6, 0.0)
    A.look(L, l3.t0, 0.0, 0.05)
    A.look(P, l3.t0, 0.6, 0.0)
    mission_two(S)


@shot
def m02_pinch_secret(S):
    o = mission_set(S)
    P = o["P"]
    tl = S.word_t(0, "lid")
    if tl:
        A.cap_click(P, tl)
        A.mood(P, tl + 0.4, "smile")
    K.cam(S, K.orbit((-0.45, 0.0, D + 0.62), 1.9, 6, 0.05), K.orbit((-0.45, 0.0, D + 0.62), 1.75, 6, 0.05), lens=48, fstop=2.2,
          focus=P)


@shot
def m03_lumi_safe(S):
    o = mission_set(S)
    L = o["L"]
    A.mood(L, 0, "flat")
    l = S.L[0]
    tg = S.word_t(0, "grown-up") or S.word_t(0, "grown")
    if tg:
        A.brows(L, tg - 0.2, "up")
    A.mood(L, l.t1 - 0.3, "smile")
    K.cam(S, K.orbit((0.5, -0.1, D + 0.42), 1.5, -6, 0.05), K.orbit((0.5, -0.1, D + 0.42), 1.38, -6, 0.05), lens=48, fstop=2.2,
          focus=L)


@shot
def m04_verse(S):
    o = mission_set(S)
    P, L = o["P"], o["L"]
    for l in S.L[1:]:
        A.hop(P if l.speaker == "PINCH" else L, l.t0, 0.3, 0.06)
    K.cam(S, ((0.05, -3.6, 0.75), (0.05, 0, 0.62)), ((0.05, -3.3, 0.72), (0.05, 0, 0.62)), lens=40, fstop=2.8, focus=3.5)


@shot
def m05_your_turn(S):
    o = mission_set(S)
    P, L = o["P"], o["L"]
    tc = S.sfx_t("clap_beat")
    beat = 0.5
    t, k = tc, 0
    while t < S.dur - 0.3:
        A.hop(P, t, beat * 0.8, 0.05)
        A.hop(L, t + beat / 2, beat * 0.8, 0.04)
        t += beat
        k += 1
    A.mood(P, 0, "smile")
    K.cam(S, ((0.05, -3.8, 0.8), (0.05, 0, 0.65)), ((0.05, -3.5, 0.78), (0.05, 0, 0.65)), lens=38)


@shot
def m06_well_done(S):
    S.step = 1
    o = mission_set(S)
    P = o["P"]
    l = S.L[0]
    A.hop(P, l.t0 - 0.05, 0.35, 0.16)
    K.salt_puff(S, P, l.t0 + 0.15, n=18)
    A.brows(P, l.t0, "up")
    A.flame(o["L"], l.t0, 0.24, dur=0.15)
    mission_two(S, k=0.97)


# ================================================================ SC20 next time (dusk)
def dusk_dock(S, fog=0.0):
    return K.dock_kit(S, "dusk", lamp=True, far=True, boats=False, fog=fog, key_center=(0, -1.2, 0.6))


@shot
def n01_bottle(S):
    ctx = dusk_dock(S)
    wood = bpy.data.materials.get("ud_wood") or H.mat("post_wood", (0.32, 0.18, 0.09), rough=0.85)
    post = H.cyl("NPost", 0.16, 2.2, (0.6, -2.3, -0.5), m=wood, verts=16)
    bt = SE.bottle((0.25, -2.45, -0.38), rot=(math.radians(84), 0, math.radians(-20)))
    t1, t2 = S.sfx_t("bottle_tonk", 0), S.sfx_t("bottle_tonk", 1)
    x0 = 0.25
    keys = [(0, x0 - 0.15), (t1, x0), (t1 + 0.25, x0 - 0.08), (t2, x0), (t2 + 0.3, x0 - 0.1), (S.dur, x0 - 0.04)]
    for t, x in keys:
        A.key(bt, "location", t, x, index=0)
    t = 0
    while t < S.dur:
        A.key(bt, "location", t, -0.36 + 0.035 * math.sin(t * 3.0), index=2)
        t += 0.25
    K.cam(S, ((-0.55, -3.55, 0.15), (0.25, -2.45, -0.38)), ((-0.5, -3.48, 0.13), (0.25, -2.45, -0.38)), lens=50, fstop=2.8,
          focus=1.45)


@shot
def n02_note(S):
    ctx = dusk_dock(S)
    P = S.add("PINCH", C.pinch((-0.35, -0.6, D), face=40))
    L = S.add("LUMI", C.lumi((0.35, -1.0, D), face=-10))
    A.flame(L, 0, 0.15, dur=0.01)
    bt = SE.bottle((0.25, -1.75, D + 0.13), rot=(math.radians(90), 0, math.radians(-75)))
    A.key(bt, "rotation_euler", 0.4, math.radians(90), index=0)
    A.key(bt, "rotation_euler", 1.0, math.radians(110), index=0)
    note = bpy.data.objects.get("Bottle_note")
    if note:
        bpy.context.view_layer.update()
        mw = note.matrix_world.copy()
        note.parent = None
        note.matrix_world = mw
        A.key(note, "location", 1.0, note.location.copy())
        A.key(note, "location", 1.6, note.location + Vector((0.35, -0.1, -0.06)))
    A.look(L, 0, 0.0, -0.7)
    A.look(P, 0, 0.6, -0.6)
    A.lean(P, 1.6, deg_fwd=10, dur=0.5)
    A.eyes_wide(P, 2.4, 1.2, hold=1.0)
    A.mood(P, 2.4, "worried")
    A.flame(L, 2.4, 0.11, dur=0.5)
    K.cam(S, ((1.6, -3.4, 1.0), (0.1, -1.2, 0.35)), ((1.4, -3.1, 0.95), (0.15, -1.35, 0.3)), lens=35, fstop=2.8, focus=2.6)


@shot
def n03_lumi_flicker(S):
    ctx = dusk_dock(S)
    P = S.add("PINCH", C.pinch((-0.35, -0.6, D), face=40))
    L = S.add("LUMI", C.lumi((0.35, -1.0, D), face=-10))
    tf = S.sfx_t("flicker")
    A.flame(L, 0, 0.12, dur=0.01)
    A.flicker(L, tf, tf + 0.8, 0.1, amount=0.7, rate=14)
    A.mood(L, 0, "worried")
    A.look(L, 0, 0.0, -0.6)
    A.mood(P, 0, "worried")
    A.look(P, 0, 0.7, -0.4)
    K.cam(S, ((0.2, -3.0, 0.75), (0.0, -0.8, 0.55)), ((0.2, -2.8, 0.72), (0.0, -0.8, 0.55)), lens=40, fstop=2.4, focus=2.2)


def blink_light(t_list, loc=(40.0, -260.0, 4.0)):
    m = H.mat("far_blink", (1, 0.95, 0.8), emit=(1.0, 0.9, 0.7), emit_strength=0.0)
    H.sphere("FarBlink", 2.2, loc, m=m, seg=12, ring=8)
    es = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    es.default_value = 0
    es.keyframe_insert("default_value", frame=1)
    for t in t_list:
        for dt, v in ((0.0, 0.0), (0.06, 150.0), (0.3, 150.0), (0.36, 0.0)):
            es.default_value = v
            es.keyframe_insert("default_value", frame=A.fr(t + dt))
    for fc in m.node_tree.animation_data.action.fcurves:
        for k in fc.keyframe_points:
            k.interpolation = "CONSTANT"


@shot
def n04_horizon_blinks(S):
    ctx = dusk_dock(S)
    P = S.add("PINCH", C.pinch((-0.4, -1.5, D), face=10))    # backs to us, looking out to sea
    L = S.add("LUMI", C.lumi((0.4, -1.6, D), face=-10))
    A.flame(L, 0, 0.12, dur=0.01)
    t0 = S.sfx_t("low_note") + 0.6
    blink_light([t0, t0 + 0.7, t0 + 1.4])
    K.cam(S, ((0.1, 3.0, 1.25), (6.0, -120.0, 2.0)), ((0.1, 2.6, 1.2), (6.0, -120.0, 2.0)), lens=35)


@shot
def n05_next_card(S):
    ctx = dusk_dock(S)
    P = S.add("PINCH", C.pinch((-0.4, -1.5, D), face=10))    # backs to us, looking out to sea
    L = S.add("LUMI", C.lumi((0.4, -1.6, D), face=-10))
    A.flame(L, 0, 0.12, dur=0.01)
    K.cam(S, ((0.1, 2.6, 1.2), (6.0, -120.0, 2.0)), ((0.6, 4.4, 2.0), (6.0, -120.0, 3.0)), lens=35)
