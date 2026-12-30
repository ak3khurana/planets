"""Shots for the cold open and Act One (SC01, SC03-SC07)."""
import math

import bpy

import anim as A
import chars as C
import kits as K
import sets as SE

D = SE.DECK
SHOTS = {}


def shot(fn):
    SHOTS[fn.__name__] = fn
    return fn


def clumped(P):
    A.salt_color(P, 0, 1.0, dur=0.01)
    A.mood(P, 0, "sad")
    A.brows(P, 0, "sad", dur=0.01)
    P.extra["cap"].rotation_euler.y = math.radians(-14)


# ================================================================ SC01 cold open (night, fog)
def cold_set(S, fog=0.10):
    ctx = K.dock_kit(S, "night", lamp=True, far=False, fog=fog, haze=0.0, key_center=(0, -1.0, 0.6), key_strength=0.7)
    K.night_boats(((-9, -36, 0), (-4, -40, 0), (5, -44, 0)))
    K.mouth_rocks((10, -42, 0))
    return ctx


@shot
def c01_fog_letters(S):
    cold_set(S, fog=0.16)
    K.cam(S, ((0, 6, 2.4), (0, -30, 1.2)), ((0, 3.5, 1.8), (0, -30, 1.0)), lens=30)


@shot
def c01_jetty_wide(S):
    cold_set(S)
    P = S.add("PINCH", C.pinch((0.2, -1.25, D), face=0))
    clumped(P)
    A.look(P, 0, 0, -0.2)
    K.cam(S, ((3.5, 3.8, 4.2), (0.2, -2.5, 0.4)), ((2.6, 2.4, 1.6), (0.2, -2.5, 0.5)), lens=28)


@shot
def c01_pinch_close(S):
    cold_set(S)
    P = S.add("PINCH", C.pinch((0, -1.25, D), face=0))
    clumped(P)
    l1, l2 = S.L
    A.look(P, 0, 0, 0)
    t = l1.t1 + 0.2
    cap = P.extra["cap"]
    A.key(cap, "rotation_euler", t, math.radians(-14), index=1)
    A.key(cap, "rotation_euler", t + 0.3, math.radians(-30), index=1)
    K.glow_grain(S, t + 0.3, t + 2.6, (0.1, -1.25, D + 1.15), (-0.6, -1.9, D + 1.6))
    A.look(P, t + 0.3, -0.4, 0.6)
    ttk = S.sfx_t("tink")
    A.lean(P, ttk - 0.15, deg_fwd=-12, deg_side=-6, dur=0.15)
    A.hop(P, ttk - 0.15, 0.3, 0.06)
    A.lean(P, ttk + 0.35, 0, 0, dur=0.3)
    A.key(cap, "rotation_euler", ttk + 0.4, math.radians(-14), index=1)
    A.look(P, l2.t0 - 0.2, 0, 0)
    A.mood(P, l2.t0 - 0.1, "flat")
    K.cam(S, K.orbit((0, -1.25, D + 0.62), 2.1, 8, 0.05), K.orbit((0, -1.25, D + 0.62), 1.8, 6, 0.05), lens=50, fstop=2.2,
          focus=P)


@shot
def c01_pinch_fog(S):
    cold_set(S)
    P = S.add("PINCH", C.pinch((0, -1.25, D), face=0))
    clumped(P)
    A.mood(P, 0, "flat")
    K.cam(S, ((0.9, 0.6, 1.25), (-0.6, -20, 1.4)), ((0.7, 0.2, 1.15), (-0.4, -20, 1.6)), lens=32, fstop=2.8, focus=10)


@shot
def c01_pinch_shake(S):
    S.step = 1
    cold_set(S)
    P = S.add("PINCH", C.pinch((0, -1.25, D), face=0))
    clumped(P)
    l = S.L[0]
    A.mood(P, l.t0 - 0.2, "smile")
    A.brows(P, l.t0 - 0.2, "up")
    A.salt_color(P, l.t0, 0.6, dur=0.3)
    ts = S.sfx_t("swirl")
    A.shake(P, ts - 0.1, 1.2, 14, 16)
    A.salt_color(P, ts, 0.0, dur=0.5)
    K.salt_puff(S, P, ts + 0.2, n=26, spread=0.8, up=0.9)
    K.cam(S, K.orbit((0, -1.25, D + 0.6), 2.0, -6, 0.0), K.orbit((0, -1.25, D + 0.6), 1.55, -4, 0.0), lens=50, fstop=2.2, focus=P)


# ================================================================ SC03 morning at the dock
@shot
def d01_harbor_wide(S):
    S.step = 1
    K.dock_kit(S, "morning", far=True)
    for i in range(3):
        b = bpy.data.objects[f"Boat{i}"]
        A.key(b, "location", 0, b.location.copy())
        loc = b.location.copy()
        loc.y += 7
        loc.x += 2 * math.sin(b.rotation_euler.z)
        A.key(b, "location", S.dur, loc)
    K.cam(S, ((6, -9, 3.2), (-6, 40, 6)), ((3, -9, 3.0), (-10, 40, 7)), lens=26)


@shot
def d02_beacon_yawn(S):
    ctx = K.dock_kit(S, "morning", far=True, boats=True)
    b = ctx["beacon"]
    b.root.name = "BeaconRoot"
    S.add("BEACON", b)
    ty = S.sfx_t("yawn_horn")
    A.key(b.root, "scale", ty, 1.0, index=2)
    A.key(b.root, "scale", ty + 1.0, 1.06, index=2)
    A.key(b.root, "scale", ty + 2.2, 1.06, index=2)
    A.key(b.root, "scale", ty + 2.6, 1.0, index=2)
    for e, _ in b.eyes:
        A.key(e, "scale", ty + 0.3, 1.0, index=2)
        A.key(e, "scale", ty + 0.7, 0.08, index=2)
        A.key(e, "scale", ty + 2.2, 0.08, index=2)
        A.key(e, "scale", ty + 2.5, 1.0, index=2)
    A.brows(b, ty + 0.3, "up", dur=0.6)
    A.brows(b, ty + 2.4, "normal", dur=0.4)
    for sgn, st in zip((-1, 1), b.extra["staches"]):
        A.key(st, "location", ty + 0.3, 10.4, index=2)
        A.key(st, "location", ty + 1.0, 9.9, index=2)
        A.key(st, "location", ty + 2.2, 9.9, index=2)
        A.key(st, "location", ty + 2.5, 10.4, index=2)
    A.look(b, 0, 0.0, 0.05)
    A.look(b, S.L[1].t0, 0.15, -0.25)
    K.cam(S, ((-6.5, 37.5, 9.5), (-14, 62, 12.5)), ((-7.5, 40.5, 10.0), (-14, 62, 12.6)), lens=48)


def morning_dock(S, crab=False, lumi=None, pinch=None, far=True):
    ctx = K.dock_kit(S, "morning", far=far)
    out = dict(ctx=ctx)
    if pinch is not None:
        out["P"] = S.add("PINCH", C.pinch(pinch[0], face=pinch[1]))
    if lumi is not None:
        out["L"] = S.add("LUMI", C.lumi(lumi[0], face=lumi[1]))
    if crab:
        out["CR"] = C.crab((-1.4, -0.7, D), face=25)
    return out


@shot
def d03_dock_pinch_enters(S):
    S.step = 1
    o = morning_dock(S, crab=True, pinch=((3.1, 1.6, D), 0))
    P, CR = o["P"], o["CR"]
    n, p = S.L
    tb = n.t1 - 0.9
    A.place(P, 0, (3.1, 2.0, D), face=-30)
    A.move(P, tb, tb + 0.9, (0.6, 0.1, D), hops=3, hop_h=0.2)
    A.place(P, tb + 0.9, face=-10)
    A.spin(P, tb + 0.95, 0.35)
    S.sfx  # skid is timed in the script
    K.salt_puff(S, P, tb + 1.0, n=10)
    A.look(P, p.t0, -0.6, 0.7)
    A.look(P, p.t0 + 1.0, 0.8, 0.1)
    A.look(P, p.t0 + 1.9, -0.8, -0.6)
    A.place(P, p.t0 + 1.8, face=-10)
    A.place(P, p.t0 + 2.1, face=25)
    A.look(CR, 0, 0.5, 0.3)
    A.brows(CR, p.t0 + 2.0, "angry")
    K.cam(S, ((0.4, -5.6, 1.5), (0.6, 1.0, 0.55)), ((0.2, -4.9, 1.3), (0.4, 0.8, 0.55)), lens=32, fstop=4, focus=P)


@shot
def d04_crab(S):
    o = morning_dock(S, crab=True)
    CR = o["CR"]
    A.brows(CR, 0, "angry", dur=0.01)
    A.look(CR, 0, -0.4, 0.4)
    for i, pin in enumerate(CR.extra["pincers"]):
        A.key(pin, "rotation_euler", 0.2 + 0.08 * i, 0.0, index=0)
        A.key(pin, "rotation_euler", 0.35 + 0.08 * i, math.radians(-35), index=0)
        A.key(pin, "rotation_euler", 0.5 + 0.08 * i, 0.0, index=0)
    K.cam(S, K.orbit((-1.4, -0.7, D + 0.18), 0.95, 20, 0.02), None, lens=50, fstop=1.8, focus=CR)


@shot
def d05_pinch_grin(S):
    o = morning_dock(S, crab=True, pinch=((0.6, 0.1, D), 25))
    P = o["P"]
    A.look(P, 0, -0.7, -0.5)
    A.brows(P, 0, "up", dur=0.01)
    for k in range(2):
        tp = S.sfx_t("puff", k)
        K.salt_puff(S, P, tp, n=14)
        A.hop(P, tp - 0.1, 0.3, 0.1)
    A.look(P, S.L[1].t0, 0.1, 0.1)
    K.cam(S, K.orbit((0.6, 0.1, D + 0.65), 2.4, 20, 0.15), K.orbit((0.6, 0.1, D + 0.65), 2.0, 16, 0.12), lens=45,
          fstop=2.4, focus=P)


@shot
def d06_lumi_emerges(S):
    o = morning_dock(S, pinch=((0.6, 0.1, D), -20), lumi=((-3.6, 1.0, D), -70))
    P, L = o["P"], o["L"]
    n1, n2 = S.L
    A.place(L, 0, (-3.9, 1.1, D), face=-80)
    A.move(L, 1.2, 6.0, (-1.2, 0.6, D), face=-60)
    A.flame(L, 0, 0.11, dur=0.01)
    A.look(L, 0, 0.6, 0.0)
    A.flicker(L, n2.t0, n2.t0 + n2.dur * 0.45, 0.1, amount=0.35, rate=10)
    A.flame(L, n2.t0 + n2.dur * 0.5, 0.2, dur=0.5)
    A.flame(L, n2.t1 + 0.3, 0.16, dur=0.6)
    A.look(P, 1.0, -0.9, -0.2)
    K.cam(S, ((-1.8, -3.6, 0.55), (-2.2, 0.9, 0.35)), ((-1.2, -3.2, 0.5), (-1.4, 0.7, 0.35)), lens=35, fstop=2.8, focus=L)


def two_shot(S, P, L, k=0.93):
    a = ((0.05, -2.9, 0.62), (0.05, 0, 0.6))
    b = ((0.05, -2.9 * k, 0.62), (0.05, 0, 0.6))
    K.cam(S, a, b, lens=42, fstop=2.2, focus=2.85)


@shot
def d07_two_shot(S):
    o = morning_dock(S, pinch=((-0.45, 0.0, D), 20), lumi=((0.5, -0.1, D), -25))
    P, L = o["P"], o["L"]
    l1, l2, l3, l4 = S.L
    A.look(P, 0, 0.7, 0)
    A.look(L, 0, -0.8, 0.2)
    for k in range(3):
        A.hop(P, l2.t0 + k * l2.dur / 3, 0.32, 0.12)
    K.salt_puff(S, P, l2.t0 + 0.2, n=8)
    A.flame(L, l3.t0, 0.17)
    A.brows(P, l4.t0, "up")
    A.lean(P, l4.t0 + 0.6, deg_fwd=0, deg_side=-8, dur=0.3)
    tg = S.sfx_t("chime_giggle")
    A.flame(L, tg, 0.24, dur=0.12)
    A.flame(L, tg + 0.35, 0.17, dur=0.4)
    A.hop(L, tg, 0.3, 0.06)
    two_shot(S, P, L)


@shot
def d08_lens_crack(S):
    ctx = K.dock_kit(S, "morning", far=True, boats=False)
    b = ctx["beacon"]
    bx, by, bz = K.BEACON_AT
    B = S.add("BRASS", C.old_brass((bx + 0.95, by - 1.85, bz + 14.33), face=-160))
    A.lean(B, 0.5, deg_fwd=8, dur=0.6)
    A.look(B, 0, -0.5, 0.5)
    A.brows(B, 1.0, "worried")
    S.L[0].tags.append("off")  # narrator: no lip-sync
    K.cam(S, ((bx + 3.2, by - 6.0, bz + 15.8), (bx + 0.3, by - 1.3, bz + 15.4)),
          ((bx + 1.6, by - 3.6, bz + 15.6), (bx + 0.05, by - 1.28, bz + 15.45)), lens=42, fstop=2.8, focus=3.5)


@shot
def d09_zip_flyby(S):
    S.step = 1
    o = morning_dock(S, pinch=((-0.45, 0.0, D), 20), lumi=((0.5, -0.1, D), -25))
    P, L = o["P"], o["L"]
    Z = S.add("ZIP", C.zip_fly((3.5, -2.0, 1.2), face=90))
    path = [(0.0, (3.5, -2.0, 1.2)), (0.6, (0.8, -0.8, 1.3)), (1.0, (-0.2, -0.45, 1.25)), (1.35, (-0.85, 0.1, 1.3)),
            (1.7, (-0.35, 0.45, 1.35)), (2.1, (0.3, -0.4, 1.2)), (2.9, (-3.5, -2.2, 1.6))]
    for t, p in path:
        A.key(Z.root, "location", t, p)
    A.key(Z.root, "rotation_euler", 0, math.radians(90), index=2)
    A.key(Z.root, "rotation_euler", 2.9, math.radians(-80), index=2)
    A.zip_hover(Z, 0, S.dur)
    for a, dx in ((P, 1), (L, 1)):
        A.look(a, 0.2, 0.9 * dx, 0.5)
        A.look(a, 1.1, -0.2, 0.9)
        A.look(a, 2.2, -0.9, 0.3)
    A.eyes_wide(P, 0.8, 1.2, hold=1.2)
    A.spin(P, 1.0, 0.8)
    two_shot(S, P, L)


# ================================================================ SC04 under the dock
def under(S, P_at=(-0.55, 2.3, 0.0), L_at=(0.45, 2.45, 0.0), pf=25, lf=-25):
    K.under_kit(S)
    P = S.add("PINCH", C.pinch(P_at, face=pf))
    L = S.add("LUMI", C.lumi(L_at, face=lf))
    A.look(P, 0, 0.7, 0)
    A.look(L, 0, -0.7, 0.1)
    return P, L


UCAM = ((0.0, -0.35, 0.62), (-0.05, 2.4, 0.5))


@shot
def s01_under_dock_wide(S):
    P, L = under(S)
    A.key(L.root, "rotation_euler", 0, math.radians(-25), index=2)
    A.key(L.root, "rotation_euler", S.dur, math.radians(-60), index=2)
    K.cam(S, ((0.4, -1.6, 0.9), (0, 2.6, 0.45)), ((0.3, -1.2, 0.85), (0, 2.6, 0.45)), lens=26)


@shot
def s02_lumi_asks(S):
    P, L = under(S)
    A.flicker(L, 0, S.dur, 0.13, amount=0.2)
    A.look(L, 0, -0.3, -0.4)
    A.look(L, S.L[0].t0 + 1.2, -0.8, 0.15)
    K.cam(S, K.orbit((0.45, 2.45, 0.42), 1.5, -18, 0.0), K.orbit((0.45, 2.45, 0.42), 1.35, -16, 0.0), lens=50, fstop=2.0, focus=L)


@shot
def s03_pinch_oath(S):
    P, L = under(S)
    p, n = S.L
    A.hop(P, p.t0, 0.3, 0.14)
    A.brows(P, p.t0, "up")
    K.salt_puff(S, P, p.t0 + 0.1, n=10)
    tc = S.sfx_t("cap_click")
    A.cap_click(P, tc - 0.15)
    A.cap_click(P, n.t0 + n.dur * 0.55)
    S.L[1].tags.append("off")
    K.cam(S, K.orbit((-0.55, 2.3, 0.6), 1.7, 18, 0.05), K.orbit((-0.55, 2.3, 0.6), 1.5, 16, 0.05), lens=50, fstop=2.0, focus=P)


@shot
def s04_lumi_secret(S):
    P, L = under(S)
    A.flame(L, 0, 0.12, dur=0.01)
    A.look(L, 0, -0.2, -0.6)
    A.mood(L, 0, "worried")
    A.flame(L, S.L[0].t0, 0.1)
    K.cam(S, K.orbit((0.45, 2.45, 0.4), 1.25, -14, 0.0), K.orbit((0.45, 2.45, 0.4), 1.15, -12, 0.0), lens=55, fstop=1.8, focus=L)


@shot
def s05_pinch_blinks(S):
    P, L = under(S)
    for k in range(2):
        A.blink(P, S.sfx_t("tink", k) - 0.05)
    S.no_auto.add(P.name)
    A.brows(P, S.L[0].t0 - 0.3, "up")
    A.lean(P, S.L[0].t0, 0, -6)
    K.cam(S, K.orbit((-0.55, 2.3, 0.6), 1.45, 16, 0.05), None, lens=55, fstop=1.8, focus=P)


@shot
def s06_lumi_flame_low(S):
    P, L = under(S)
    l = S.L[0]
    A.flame(L, 0, 0.1, dur=0.01)
    A.mood(L, 0, "sad")
    A.flame(L, l.t0 + 0.6, 0.07, dur=1.2)
    A.lids(L, l.t0 + 0.6, 0.35, dur=0.8)
    A.look(L, l.t0 + 0.6, -0.1, -0.7, dur=0.6)
    K.cam(S, K.orbit((0.45, 2.45, 0.42), 1.4, -12, 0.06), K.orbit((0.45, 2.45, 0.42), 1.15, -10, 0.04), lens=55, fstop=1.8, focus=L)


@shot
def s07_lean(S):
    P, L = under(S)
    A.flame(L, 0, 0.07, dur=0.01)
    A.lids(L, 0, 0.35, dur=0.01)
    A.mood(L, 0, "sad")
    A.mood(P, 0, "flat")
    A.look(L, 0, -0.1, -0.7)
    A.move(P, 1.6, 3.4, (-0.05, 2.35, 0.0), face=10)
    A.lean(P, 3.4, deg_fwd=0, deg_side=9, dur=0.6)
    A.look(L, 4.2, -0.8, -0.1, dur=0.5)
    K.cam(S, ((0.0, -0.5, 0.6), (0.0, 2.4, 0.42)), ((0.0, -0.1, 0.58), (0.05, 2.4, 0.42)), lens=40, fstop=2.4, focus=3.0)


@shot
def s08_pinch_promise(S):
    P, L = under(S, P_at=(-0.05, 2.35, 0.0), pf=10)
    A.flame(L, 0, 0.07, dur=0.01)
    A.lids(L, 0, 0.35, dur=0.01)
    A.mood(L, 0, "sad")
    A.lean(P, 0, 0, 9, dur=0.01)
    A.mood(P, 0, "smile")
    A.look(L, 0, -0.8, -0.1)
    l = S.L[0]
    tc = S.sfx_t("cap_click")
    A.cap_click(P, tc - 0.15)
    A.lean(P, tc + 0.4, 0, 0, dur=0.5)
    A.flame(L, tc + 0.3, 0.18, dur=1.2)
    A.lids(L, tc + 0.3, 0.0, dur=0.6)
    A.mood(L, tc + 0.5, "smile")
    A.look(L, tc + 0.4, -0.7, 0.2)
    K.cam(S, ((0.15, -0.2, 0.6), (0.1, 2.4, 0.45)), ((0.15, 0.25, 0.58), (0.1, 2.4, 0.45)), lens=45, fstop=2.0, focus=2.4)


# ================================================================ SC05 the steps at sunset
def step_pos(i):
    return (0.0, i * 0.45, (i + 1) * 0.25)


@shot
def h01_steps_climb(S):
    S.step = 1
    K.steps_kit(S)
    P = S.add("PINCH", C.pinch(step_pos(0), face=180))
    t, i = 0.3, 0
    while i < 15 and t < S.dur:
        a, b = step_pos(i), step_pos(i + 3)
        A.key(P.root, "location", t, a)
        A.key(P.root, "location", t + 0.42, b)
        A.hop(P, t, 0.42, 0.28, squash=0.1)
        i += 3
        t += 0.62
    K.cam(S, ((3.2, -0.5, 1.6), (0, 2.0, 1.2)), ((3.4, 6.5, 4.8), (0, 8.0, 3.8)), lens=30)


@shot
def h02_steps_slow(S):
    K.steps_kit(S)
    P = S.add("PINCH", C.pinch(step_pos(18), face=180))
    A.key(P.root, "location", 0, step_pos(18))
    A.key(P.root, "location", 0.8, step_pos(19))
    A.hop(P, 0, 0.8, 0.15)
    A.place(P, 1.0, face=200)
    A.look(P, 1.0, 0.0, 0.9)
    A.brows(P, 1.0, "up")
    K.cam(S, K.orbit(step_pos(19), 2.6, 160, 0.9, dz=0.7), None, lens=38, fstop=2.8, focus=P)


@shot
def h03_doorway(S):
    ctx = K.steps_kit(S)
    P = S.add("PINCH", C.pinch(step_pos(21), face=180))
    A.look(P, 0, 0, 1)
    A.eyes_wide(P, S.L[1].t0 + 0.5, 1.15)
    door = SE.area("DoorSpill", (0, 13.0, 7.2), step_pos(21), 300, (1.0, 0.75, 0.45), 1.5, shadow=True)
    for l in S.L:
        l.tags.append("off")
    K.cam(S, ((0.6, step_pos(21)[1] - 1.6, step_pos(21)[2] + 0.4), (0, 13.5, 9.0)), None, lens=28)


@shot
def h04_pinch_gasp(S):
    S.step = 1
    K.steps_kit(S)
    P = S.add("PINCH", C.pinch(step_pos(21), face=200))
    om = P.mouth_open
    A.key_vis(om, 0, True)
    for c in P.mouth_closed.values():
        A.key_vis(c, 0, False)
    A.key(om, "scale", 0, 0.1, index=2)
    A.key(om, "scale", 0.12, 1.25, index=2)
    A.key(om, "scale", 0.12, 0.7, index=0)
    A.eyes_wide(P, 0, 1.35)
    A.brows(P, 0, "up", dur=0.1)
    K.salt_puff(S, P, 0.08, n=22, spread=0.6, up=0.8)
    A.hop(P, 0.0, 0.35, 0.12)
    K.cam(S, K.orbit(step_pos(21), 1.6, 170, 0.75, dz=0.65), None, lens=50, fstop=2.0, focus=P)


@shot
def h05_pinch_runs(S):
    S.step = 1
    K.steps_kit(S)
    P = S.add("PINCH", C.pinch(step_pos(21), face=200))
    A.spin(P, 0.0, 0.3)
    A.place(P, 0.3, face=0)
    t, i = 0.35, 21
    while i > 0 and t < S.dur:
        A.key(P.root, "location", t, step_pos(i))
        j = max(0, i - 4)
        A.key(P.root, "location", t + 0.3, step_pos(j))
        A.hop(P, t, 0.3, 0.2, squash=0.08)
        i = j
        t += 0.38
    S.L[0].tags.append("off")
    K.cam(S, ((0.8, 12.0, 7.6), (0, 3.0, 1.2)), ((0.6, 11.5, 7.4), (0, 1.0, 0.6)), lens=32)


@shot
def h06_steps_empty(S):
    K.steps_kit(S)
    m = SE.H.mat("grain_glint", (1, 1, 1), emit=(1, 1, 1), emit_strength=4)
    for k, (dx, dy) in enumerate(((0.1, 0.0), (-0.15, 0.05), (0.2, -0.08), (0.0, 0.12), (-0.05, -0.1))):
        x, y, z = step_pos(12)
        SE.H.sphere(f"LeftGrain{k}", 0.012, (x + dx, y + dy, z + 0.01), m=m, seg=6, ring=4)
    K.cam(S, ((0.25, 2.6, 3.5), (0, 8, 3.2)), ((0.2, 3.2, 3.7), (0, 9, 3.6)), lens=30, fstop=3.5, focus=3.0)


# ================================================================ SC06 the harbor wall and the rumor
WALL_Z = 1.0


def wall_set(S, gulls=True, pinch=True, gull_z=WALL_Z):
    ctx = K.wall_kit(S)
    out = dict(ctx=ctx)
    if pinch:
        out["P"] = S.add("PINCH", C.pinch((-1.6, 0.0, WALL_Z), face=30))
    if gulls:
        out["G1"] = S.add("GILLY", C.gull("gilly", (0.0, 0.05, gull_z), face=-35))
        out["G2"] = S.add("GULLY", C.gull("gully", (0.75, 0.15, gull_z), face=-25))
        out["G3"] = S.add("GUS", C.gull("gus", (1.75, 0.3, gull_z), face=-15))
    return out


@shot
def g01_wall_pinch(S):
    o = wall_set(S, gulls=False)
    P = o["P"]
    A.mood(P, 0, "flat")
    A.brows(P, 0, "worried", dur=0.01)
    A.tremble(P, 0, S.dur, deg=2.2)
    A.look(P, 0, -0.4, 0.2)
    A.look(P, 2.0, 0.5, 0.1)
    S.no_auto.add(P.name)
    K.cam(S, K.orbit((-1.6, 0, WALL_Z + 0.6), 2.0, -20, 0.1), K.orbit((-1.6, 0, WALL_Z + 0.6), 1.7, -18, 0.1), lens=48, fstop=2.4, focus=P)


@shot
def g02_gulls_pop(S):
    S.step = 1
    o = wall_set(S, gull_z=WALL_Z - 1.0)
    P = o["P"]
    for k, g in enumerate((o["G1"], o["G2"], o["G3"])):
        tp = S.sfx_t("pop3") + k * 0.28
        z0 = g.root.location.z
        A.key(g.root, "location", tp - 0.02, z0, index=2)
        A.key(g.root, "location", tp + 0.18, WALL_Z + 0.25, index=2)
        A.key(g.root, "location", tp + 0.36, WALL_Z, index=2)
        A.wing_flare(g, tp, 0.18, 60)
        A.look(g, tp + 0.4, -0.8, 0.0)
    A.mood(P, 0, "flat")
    A.brows(P, 0, "worried", dur=0.01)
    A.place(P, 1.2, face=60)
    A.eyes_wide(P, S.sfx_t("pop3") + 0.6, 1.2)
    K.cam(S, ((0.0, -4.6, 1.9), (0.1, 0.2, 1.4)), ((0.0, -4.3, 1.9), (0.1, 0.2, 1.45)), lens=32)


@shot
def g03_gulls_trio(S):
    o = wall_set(S)
    for g in (o["G1"], o["G2"], o["G3"]):
        A.look(g, 0, -0.9, 0.0)
        A.head_bob(g, 0, S.dur, beat=0.87, deg=6)
    A.look(o["G3"], S.L[2].t0 - 0.4, -0.6, 0.2)
    K.cam(S, ((1.2, -3.4, 1.85), (0.75, 0.2, 1.55)), ((1.1, -3.1, 1.85), (0.75, 0.2, 1.55)), lens=38, fstop=2.8, focus=3.3)


@shot
def g04_pinch_jar(S):
    o = wall_set(S)
    P = o["P"]
    A.mood(P, 0, "flat")
    A.brows(P, 0, "worried", dur=0.01)
    A.tremble(P, 0, S.dur, deg=1.8)
    S.no_auto.add(P.name)
    tt = S.sfx_t("tink")
    K.glow_grain(S, tt - 0.1, S.dur, (-1.6, 0.0, WALL_Z + 1.12), (-1.2, -0.2, WALL_Z + 1.5), size=0.02)
    A.look(P, tt, 0.2, 0.9)
    K.cam(S, K.orbit((-1.6, 0, WALL_Z + 0.65), 1.7, 22, 0.05), None, lens=50, fstop=2.0, focus=P)


@shot
def g05_gilly_close(S):
    o = wall_set(S)
    G = o["G1"]
    A.lean(G, 0, deg_fwd=-10, dur=0.4)
    A.look(G, 0, -0.9, -0.1)
    K.cam(S, K.orbit((0.0, 0.05, WALL_Z + 0.75), 1.35, -40, 0.05), None, lens=50, fstop=2.0, focus=G)


@shot
def g06_poof(S):
    S.step = 1
    o = wall_set(S)
    P = o["P"]
    t = S.sfx_t("pop_big")
    A.cap_pop(P, t)
    K.salt_puff(S, P, t, n=28, spread=0.8, up=0.9)
    A.eyes_wide(P, t, 1.3)
    A.brows(P, t, "up")
    A.hop(P, t, 0.3, 0.15)
    K.cam(S, K.orbit((-1.6, 0, WALL_Z + 0.65), 1.8, 26, 0.05), None, lens=48, fstop=2.0, focus=P)


@shot
def g07_first_puff(S):
    o = wall_set(S)
    P = o["P"]
    A.mood(P, 0, "smile")
    K.word_puff(S, "Puff1", 0.0, (-1.6, -0.35, WALL_Z + 0.65), (-1.0, -0.6, WALL_Z + 2.2), "last night", size=0.42)
    for g in (o["G1"], o["G2"], o["G3"]):
        A.look(g, 0, -0.9, 0.1)
    A.look(P, 1.0, 0.3, 0.8)
    K.cam(S, ((-0.4, -3.6, 1.7), (-1.3, 0, 1.9)), ((-0.5, -3.4, 2.4), (-1.1, -0.3, 2.6)), lens=35, fstop=3.2, focus=3.4)


@shot
def g08_gulls_hook(S):
    o = wall_set(S)
    for g in (o["G1"], o["G2"], o["G3"]):
        A.head_bob(g, 0, S.dur, beat=0.435, deg=14)
        A.look(g, 0, -0.5, 0.1)
    for k, l in enumerate(S.L):
        for g in (o["G1"], o["G2"], o["G3"]):
            A.wing_flare(g, l.t0 + 0.05, 0.2, 55)
    A.eyes_wide(o["P"], 0.3, 1.15)
    K.cam(S, ((0.4, -3.9, 1.7), (0.5, 0.2, 1.5)), ((0.7, -3.4, 1.65), (0.6, 0.2, 1.5)), lens=32)


# ================================================================ the rumor spreads (dock at dusk)
def dusk_dock(S, fog=0.0):
    return K.dock_kit(S, "dusk", lamp=True, far=True, boats=False, fog=fog, key_center=(0, 0.8, 0.8))


@shot
def g09_lanterns(S):
    dusk_dock(S)
    G = S.add("GILLY", C.gull("gilly", (0.3, -0.2, D), face=50))
    m1 = C.paper_lantern((-0.9, 0.6, D + 0.35), name="Mei", color=(0.85, 0.12, 0.08), size=0.34)
    m2 = C.paper_lantern((-1.6, 0.9, D + 0.55), name="Lin", color=(0.95, 0.5, 0.1), size=0.3)
    for m in (m1, m2):
        m.root.rotation_euler.z = math.radians(-35)
        A.look(m, 0, 0.6, -0.2)
    tg = S.sfx_t("gasp_duo")
    K.folk_react([m1, m2], tg, "gasp")
    A.lean(G, 0.2, deg_fwd=-8)
    K.word_puff(S, "Puff2", S.sfx_t("puff_fog"), (0.0, -0.3, D + 0.9), (-0.3, -0.5, D + 2.0), "final night", size=0.4)
    K.cam(S, ((0.9, -3.4, 1.2), (-0.6, 0.5, 0.7)), ((0.7, -3.1, 1.2), (-0.6, 0.5, 0.75)), lens=35, fstop=2.8, focus=3.2)


@shot
def g10_narrator_note(S):
    dusk_dock(S)
    K.word_puff(S, "Puff3", 0.0, (0.0, 0.0, 1.2), (0.15, 0.0, 1.45), "final night", size=0.55, life=S.dur)
    S.L[0].tags.append("off")
    K.cam(S, ((0.0, -2.2, 1.25), (0.05, 0, 1.3)), ((0.0, -1.9, 1.3), (0.1, 0, 1.38)), lens=45)


@shot
def g11_diyas(S):
    dusk_dock(S)
    G = S.add("GULLY", C.gull("gully", (0.6, -0.4, D), face=45))
    mom = C.diya((-0.8, 0.4, D), name="Auntie", size=1.6, paint=(0.95, 0.65, 0.12))
    dad = C.diya((-1.5, 0.7, D), name="Uncle", size=1.75, paint=(0.2, 0.5, 0.8))
    kid = C.diya((-0.55, 0.0, D), name="Jyoti", size=1.05, paint=(0.9, 0.3, 0.5))
    for d in (mom, dad, kid):
        d.root.rotation_euler.z = math.radians(-40)
        A.look(d, 0, 0.6, 0.1)
    l = S.L[0]
    A.move(kid, l.t0 + 0.8, l.t0 + 1.6, (-1.05, 0.75, D))
    A.look(kid, l.t0 + 1.6, 0.8, 0.0)
    K.folk_react([mom, dad], l.t0 + 0.9, "gasp")
    K.word_puff(S, "Puff4", S.sfx_t("puff_fog"), (0.3, -0.5, D + 1.0), (0.0, -0.4, D + 2.2), "going out", size=0.4)
    K.cam(S, ((0.8, -3.0, 1.0), (-0.5, 0.4, 0.45)), ((0.6, -2.7, 1.0), (-0.5, 0.4, 0.45)), lens=35, fstop=2.8, focus=2.9)


@shot
def g12_fishers(S):
    dusk_dock(S)
    G = S.add("GUS", C.gull("gus", (0.9, -0.3, D), face=40))
    f1 = C.tin_lantern((-0.7, 0.5, D), name="Fisher1", size=0.95)
    f2 = C.tin_lantern((-1.4, 0.8, D), name="Fisher2", size=1.05, tint=(0.4, 0.45, 0.5))
    for f in (f1, f2):
        f.root.rotation_euler.z = math.radians(-40)
        A.look(f, 0, 0.7, 0.2)
    tf = S.sfx_t("faint_thud")
    A.eyes_wide(f1, tf - 0.5, 1.3)
    A.key(f1.body, "rotation_euler", tf - 0.35, 0.0, index=1)
    A.key(f1.body, "rotation_euler", tf, math.radians(-88), index=1)
    A.key(f1.body, "location", tf, (0.0, 0.0, 0.2), index=-1)
    K.folk_react([f2], tf - 0.4, "gasp")
    K.word_puff(S, "Puff5", S.sfx_t("puff_fog"), (0.6, -0.4, D + 1.6), (0.3, -0.3, D + 2.8), "falling!", size=0.45)
    K.cam(S, ((0.9, -3.4, 1.4), (-0.3, 0.4, 0.8)), ((0.7, -3.0, 1.35), (-0.3, 0.4, 0.8)), lens=34, fstop=2.8, focus=3.2)


@shot
def g13_chaos(S):
    S.step = 1
    ctx = dusk_dock(S, fog=0.012)
    SE.fog_density(ctx["fog"], 0, 0.012)
    SE.fog_density(ctx["fog"], S.dur, 0.035)
    folk = K.townsfolk(S, n=8, center=(0, 1.5), radius=2.2, seed=4, look_at=(0, -4, 0.6))
    import random as _r
    rnd = _r.Random(3)
    for k, a in enumerate(folk):
        p0 = a.root.location.copy()
        t = rnd.uniform(0, 0.6)
        while t < S.dur - 0.8:
            q = (p0.x + rnd.uniform(-1.6, 1.6), p0.y + rnd.uniform(-1.0, 1.0), p0.z)
            A.move(a, t, t + 0.7, q, face=rnd.uniform(-180, 180), hops=2, hop_h=0.12)
            t += rnd.uniform(0.9, 1.6)
        A.eyes_wide(a, 0.2, 1.3)
    G1 = S.add("GILLY", C.gull("gilly", (1.6, -0.6, D), face=20))
    G2 = S.add("GULLY", C.gull("gully", (2.3, -0.3, D), face=10))
    for g in (G1, G2):
        A.wings_flap(g, 0, S.dur, rate=2.5, amp=60)
    for k in range(3):
        K.word_puff(S, f"PuffM{k}", 0.8 + k * 2.2, (rnd.uniform(-2, 2), rnd.uniform(-0.5, 1.5), 1.2),
                    (rnd.uniform(-2, 2), rnd.uniform(0, 2), 3.0), ("MONSTER!", "tentacles?", "run!")[k], size=0.5)
    K.cam(S, ((3.8, -5.2, 2.6), (0, 1.0, 0.6)), ((-1.0, -5.4, 2.4), (0, 1.0, 0.6)), lens=26)


def crowd_scene(S, fog=0.02, pinch_on_barrel=False, spot=False, lumi_back=False):
    ctx = dusk_dock(S, fog=fog)
    folk = K.townsfolk(S, n=9, center=(0, -0.2), radius=2.3, arc=(205, 335), seed=5, look_at=(0, 1.6, 0.8))
    if pinch_on_barrel:
        P = S.add("PINCH", C.pinch((0.0, 1.6, D + 0.9), face=0))
        SE.barrel("Stage", (0.0, 1.6, D))
    else:
        P = S.add("PINCH", C.pinch((0.0, 1.3, D), face=0))
    out = dict(ctx=ctx, folk=folk, P=P)
    if lumi_back:
        out["L"] = S.add("LUMI", C.lumi((-1.9, -2.2, D), face=170))
    if spot:
        out["spot"] = K.spotlight("Spot", (3.2, -1.5, 4.5), P.root.location, energy=1800, size_deg=16)
    return out


@shot
def g14_pinch_protest(S):
    o = crowd_scene(S)
    P, folk = o["P"], o["folk"]
    for a in folk:
        A.place(a, 0, face=math.degrees(a.root.rotation_euler.z) + 160)
    p, c = S.L
    A.brows(P, p.t0, "worried")
    A.hop(P, p.t0, 0.3, 0.12)
    A.mood(P, p.t1, "worried")
    for k, a in enumerate(folk):
        A.place(a, c.t0 - 0.2 + 0.05 * k, face=math.degrees(a.root.rotation_euler.z) - 160)
    K.folk_react(folk, c.t0 + 0.3, "cheer")
    A.eyes_wide(P, c.t0 + 0.2, 1.25)
    K.cam(S, ((0.6, -2.6, 1.1), (0.0, 1.3, 0.7)), ((0.5, -2.2, 1.0), (0.0, 1.3, 0.7)), lens=35, fstop=2.4, focus=P)


@shot
def g15_spotlight(S):
    o = crowd_scene(S, spot=True)
    P, sp = o["P"], o["spot"]
    sp.data.energy = 0
    A.key(sp.data, "energy", 0.0, 0)
    A.key(sp.data, "energy", 0.25, 1800)
    A.eyes_wide(P, 0.2, 1.2, hold=1.0)
    A.mood(P, 2.5, "smile")
    A.brows(P, 2.5, "up")
    A.hop(P, S.L[0].t1 - 1.0, 0.35, 0.14)
    K.salt_puff(S, P, S.L[0].t1 - 0.9, n=14)
    S.L[0].tags.append("off")
    K.cam(S, K.orbit((0, 1.3, D + 0.65), 2.6, 0, 0.0), K.orbit((0, 1.3, D + 0.65), 1.9, 0, 0.0), lens=42, fstop=2.0, focus=P)


@shot
def g16_barrel(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    P, folk = o["P"], o["folk"]
    for k in range(int(S.dur / 0.435)):
        A.key(P.body, "rotation_euler", k * 0.435, math.radians(10 if k % 2 else -10), index=1)
    K.folk_react(folk, S.L[1].t0, "cheer")
    K.cam(S, ((1.6, -3.4, 0.6), (0, 1.4, 1.4)), ((1.2, -3.0, 0.55), (0, 1.4, 1.45)), lens=30)


# ================================================================ SC07 the second betrayal
@shot
def b01_gulls_drift(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    G1 = S.add("GILLY", C.gull("gilly", (-1.4, -0.9, D), face=-20))
    G2 = S.add("GULLY", C.gull("gully", (-0.7, -1.1, D), face=-10))
    sp = o["spot"]
    l1, l2 = S.L
    for g in (G1, G2):
        A.place(g, l1.t0 + 0.2, face=170)
        A.key(g.root, "location", l2.t1, g.root.location.copy())
        A.key(g.root, "location", S.dur, (g.root.location.x - 2.5, g.root.location.y - 1.0, 2.5))
        A.wings_flap(g, l2.t1, S.dur, rate=3, amp=60)
    ts = S.sfx_t("spotlight_swing")
    A.key(sp, "rotation_euler", ts, sp.rotation_euler.z, index=2)
    A.key(sp, "rotation_euler", ts + 1.0, sp.rotation_euler.z + math.radians(14), index=2)
    A.mood(o["P"], ts, "worried")
    K.cam(S, ((1.2, -3.8, 1.2), (-0.4, 0.4, 1.0)), None, lens=32)


@shot
def b02_pinch_panic(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    P = o["P"]
    A.brows(P, 0, "worried", dur=0.01)
    for k in range(3):
        A.hop(P, k * 0.3, 0.25, 0.1)
    A.eyes_wide(P, 0.1, 1.25)
    K.salt_puff(S, P, 0.2, n=12)
    K.cam(S, K.orbit((0, 1.6, D + 1.55), 1.9, 10, -0.2), None, lens=45, fstop=2.0, focus=P)


@shot
def b03_lumi_back(S):
    o = crowd_scene(S, lumi_back=True, pinch_on_barrel=True, spot=True)
    L = o["L"]
    A.look(L, 0, 0.0, 0.5)
    A.flame(L, 0, 0.12, dur=0.01)
    A.mood(L, 0, "worried")
    for k in range(4):
        A.key(L.root, "rotation_euler", 0.2 + k * 0.22, math.radians(170 + (8 if k % 2 else -8)), index=2)
    A.key(L.root, "rotation_euler", 1.1, math.radians(170), index=2)
    K.cam(S, ((-1.9, -4.4, 0.5), (-1.9, -2.2, 0.35)), None, lens=55, fstop=1.6, focus=L)


@shot
def b04_pinch_tells(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    P, folk = o["P"], o["folk"]
    K.folk_react(folk, S.L[0].t0 + 0.6, "turn")
    for a in folk:
        A.lean(a, S.L[0].t0 + 0.8, deg_fwd=-6, dur=0.6)
    A.mood(P, 0, "smile")
    A.look(P, 0, -0.2, -0.3)
    K.cam(S, K.orbit((0, 1.6, D + 1.55), 2.3, -15, -0.1), K.orbit((0, 1.6, D + 1.55), 1.8, -12, -0.1), lens=45, fstop=2.0, focus=P)


@shot
def b05_lumi_face(S):
    o = crowd_scene(S, lumi_back=True, pinch_on_barrel=True, spot=True)
    L = o["L"]
    A.flame(L, 0, 0.1, dur=0.01)
    A.mood(L, 0, "worried")
    A.look(L, 0, 0.0, 0.6)
    A.flicker(L, 0, S.dur, 0.1, amount=0.3, rate=14)
    K.cam(S, K.orbit((-1.9, -2.2, D + 0.42), 1.2, 180, 0.0), None, lens=60, fstop=1.6, focus=L)


@shot
def b06_pinch_dark(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    P = o["P"]
    A.brows(P, 0, "up", dur=0.01)
    A.hop(P, 0.0, 0.3, 0.15)
    K.word_puff(S, "PuffDark", S.sfx_t("puff_fog"), (0, 1.25, D + 1.5), (0.4, 0.6, D + 2.6), "scared of the DARK!", size=0.7, life=1.2)
    K.cam(S, K.orbit((0, 1.6, D + 1.55), 2.0, 8, -0.25), None, lens=40, fstop=2.4, focus=P)


@shot
def b07_gulls_laugh(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    G1 = S.add("GILLY", C.gull("gilly", (-0.6, -0.9, D), face=150))
    G2 = S.add("GULLY", C.gull("gully", (0.1, -1.0, D), face=170))
    G3 = S.add("GUS", C.gull("gus", (0.9, -1.2, D), face=190))
    tl = S.sfx_t("laugh_gulls")
    for g in (G1, G2, G3):
        A.shake(g, tl, 1.4, 8, 10)
        A.wings_flap(g, tl, tl + 1.2, rate=4, amp=40)
        A.key(g.extra["jaw"], "rotation_euler", tl, math.radians(30), index=0)
        A.key(g.extra["jaw"], "rotation_euler", tl + 1.4, 0.0, index=0)
    K.folk_react(o["folk"], tl + 0.2, "laugh")
    K.cam(S, ((0.2, 1.0, 1.5), (0.1, -1.0, 0.8)), None, lens=30)


@shot
def b08_lumi_backs(S):
    S.step = 1
    ctx = dusk_dock(S, fog=0.02)
    L = S.add("LUMI", C.lumi((-1.0, -0.4, D), face=170))
    bk = SE.basket((-2.7, -0.9, D))
    bk.rotation_euler = (math.radians(-35), 0, 0)
    bk.location.z = D + 0.15
    SE.H.box("BasketProp", (0.3, 0.3, 0.3), (-2.7, -0.35, D + 0.15), m=bpy.data.materials["rope"])
    L.extra["flame_light"].data.use_shadow = True
    l = S.L[0]
    A.flame(L, 0, 0.09, dur=0.01)
    A.mood(L, 0, "sad")
    A.lids(L, 0, 0.3, dur=0.01)
    A.look(L, 0, 0, -0.5)
    A.move(L, l.t0 + 1.0, l.t0 + 2.4, (-1.4, -0.3, D))
    A.place(L, l.t0 + 2.6, face=110)
    A.move(L, l.t0 + 2.8, l.t0 + 4.6, (-2.7, -0.9, D))
    tb = l.t0 + 5.2
    A.key(bk, "rotation_euler", tb, math.radians(-35), index=0)
    A.key(bk, "rotation_euler", tb + 0.35, 0.0, index=0)
    A.key(bk, "location", tb, D + 0.15, index=2)
    A.key(bk, "location", tb + 0.35, D, index=2)
    # she makes herself small as the basket comes down (and stays x0.82 under it in later shots)
    for i, (a, b) in enumerate(((0.86, 0.82), (0.86, 0.82), (0.74, 0.82))):
        A.key(L.root, "scale", tb - 0.5, 1.0, index=i)
        A.key(L.root, "scale", tb - 0.1, a, index=i)
        A.key(L.root, "scale", tb + 0.3, b, index=i)
    K.cam(S, ((0.8, -4.2, 1.0), (-1.4, -0.4, 0.4)), ((0.2, -4.0, 0.9), (-2.2, -0.6, 0.35)), lens=35, fstop=2.8, focus=L)


@shot
def b09_basket_hold(S):
    dusk_dock(S, fog=0.02)
    L = S.add("LUMI", C.lumi((-2.7, -0.9, D), face=110))
    L.root.scale = (0.82,) * 3
    SE.basket((-2.7, -0.9, D))
    lt = L.extra["flame_light"]
    lt.data.use_shadow = True
    A.flame(L, 0, 0.09, dur=0.01)
    A.flame(L, 0.8, 0.035, dur=1.8, light=4)
    K.cam(S, ((-2.2, -3.0, 0.5), (-2.7, -0.9, 0.35)), None, lens=50)


@shot
def b10_spot_off(S):
    o = crowd_scene(S, pinch_on_barrel=True, spot=True)
    P, sp = o["P"], o["spot"]
    A.mood(P, 0, "smile")
    t = S.sfx_t("spotlight_off")
    A.mood(P, t - 0.6, "sad")
    A.brows(P, t - 0.6, "worried")
    A.look(P, t - 0.8, -0.6, -0.3)
    A.key(sp.data, "energy", t - 0.01, 1800)
    A.key(sp.data, "energy", t + 0.02, 0)
    K.cam(S, K.orbit((0, 1.6, D + 1.55), 2.0, -6, -0.1), None, lens=45, fstop=2.0, focus=P)


@shot
def b11_fog_tide(S):
    ctx = K.dock_kit(S, "dusk", lamp=True, far=True, boats=False, fog=0.01, beam_on=True)
    f = ctx["fog"]
    SE.fog_density(f, 0, 0.01)
    SE.fog_density(f, S.dur * 0.7, 0.06)
    b = ctx["beacon"]
    K.beam_reach(b, 0, 1.0)
    K.beam_reach(b, S.dur * 0.6, 0.12)
    K.cam(S, ((14, -16, 9), (-8, 40, 4)), ((12, -14, 8.5), (-10, 40, 5)), lens=28)
