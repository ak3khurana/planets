"""Shots for SC08-SC14: clumped, the gallery (the Story Light paintings themselves are composited),
Zip's Spark (Zip alone, on a transparent background), the turn, the square, every little light, the basket."""
import math
import random

import bpy
from mathutils import Vector

import anim as A
import chars as C
import kits as K
import sets as SE
from shots_a import clumped, cold_set

D = SE.DECK
H = SE.H
GZ = K.GALLERY_Z
PG = K.PINCH_GAL
SHOTS = {}


def shot(fn):
    SHOTS[fn.__name__] = fn
    return fn


def fake_talk(a, t0, t1, rate=9, seed=2):
    """Silent, fast mouth flaps (for when the narrator describes someone talking)."""
    rnd = random.Random(seed)
    n = max(2, int((t1 - t0) * 24))
    env = [max(0.0, 0.55 + 0.45 * math.sin(i / 24 * rate * math.tau * 0.5) * rnd.uniform(0.6, 1.0)) for i in range(n)]
    A.lipsync(a, t0, env, gain=0.8)
    A.bounce_talk(a, t0, t1, amount=0.02)


# ================================================================ SC08 clumped (night fog on the dock)
def dock_night(S):
    cold_set(S, fog=0.10)
    P = S.add("PINCH", C.pinch((0, -1.25, D), face=10))
    clumped(P)
    return P


@shot
def k01_pinch_alone(S):
    P = dock_night(S)
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.35, -0.3)
    l = S.L[0]
    A.look(P, l.t0 + 0.1, 0.0, 0.05)
    tm = S.word_t(0, "my")
    if tm:
        A.brows(P, tm - 0.15, "worried")
        A.lean(P, tm - 0.15, deg_side=-5, dur=0.25)
        A.lean(P, tm + 0.6, 0, 0, dur=0.4)
    A.look(P, l.t1 - 0.2, -0.35, -0.4, dur=0.4)
    A.mood(P, l.t1, "sad")
    K.cam(S, ((2.4, -4.9, 1.15), (0, -1.25, 0.55)), ((1.9, -4.1, 1.0), (0, -1.25, 0.58)), lens=40, fstop=2.8, focus=P)


@shot
def k02_wisp(S):
    P = dock_night(S)
    A.mood(P, 0, "flat")
    words = "...is scared... of the DARK!"
    tw = S.sfx_t("whisper_fog")
    hit = (-0.05, -1.8, D + 0.9)
    p = K.word_puff(S, "Wisp", tw, (-1.7, -2.0, D + 1.0), hit, words, size=0.5, life=1.1, word_size=0.11)
    ts = tw + 1.25
    p.scale = (0.5,) * 3
    p.keyframe_insert("scale", frame=A.fr(ts))
    p.scale = (0.01,) * 3
    p.keyframe_insert("scale", frame=A.fr(ts + 0.08))
    A.look(P, tw + 0.3, -0.8, 0.15)
    A.eyes_wide(P, tw + 0.8, 1.2, hold=0.4)
    A.lean(P, ts - 0.22, deg_side=16, dur=0.14)       # wind up
    A.lean(P, ts - 0.05, deg_side=-14, dur=0.09)      # swat with the cap
    A.lean(P, ts + 0.3, 0, 0, dur=0.3)
    ends = ((-0.85, -2.35, D + 1.55), (0.75, -2.15, D + 1.4), (0.05, -2.7, D + 1.95))
    for k, e in enumerate(ends):
        K.word_puff(S, f"Wisp{k}", ts + 0.04, hit, e, words, size=0.3, life=max(0.8, S.dur - ts), word_size=0.07)
    for k in range(3):
        A.look(P, ts + 0.35 + 0.3 * k, (-0.6, 0.6, 0.0)[k], (0.35, 0.3, 0.7)[k], dur=0.12)
    A.mood(P, ts + 0.4, "worried")
    A.brows(P, ts + 0.4, "worried")
    K.cam(S, K.orbit((0, -1.25, D + 0.8), 2.6, -14, 0.1), K.orbit((0, -1.25, D + 0.8), 2.3, -10, 0.1), lens=38)


@shot
def k03_pinch_admits(S):
    P = dock_night(S)
    A.mood(P, 0, "worried")
    A.look(P, 0, 0.15, 0.55)
    l = S.L[0]
    A.look(P, l.t0 - 0.35, 0.0, -0.5, dur=0.5)
    A.lean(P, l.t0 - 0.35, deg_fwd=6, dur=0.6)
    A.mood(P, l.t1, "sad")
    K.cam(S, K.orbit((0, -1.25, D + 0.66), 1.55, 6, -0.05), K.orbit((0, -1.25, D + 0.66), 1.38, 6, -0.05), lens=50,
          fstop=2.0, focus=P)


@shot
def k04_pinch_shake(S):
    S.step = 1
    P = dock_night(S)
    A.mood(P, 0, "flat")
    ts = S.sfx_t("clump_shake")
    A.brows(P, ts - 0.3, "angry")
    A.shake(P, ts, 1.0, 16, 14)
    A.hop(P, ts + 0.05, 0.25, 0.06)
    A.hop(P, ts + 0.45, 0.25, 0.06)
    K.salt_puff(S, P, ts + 0.6, n=3, size=0.05, spread=0.15, up=0.12, grey=True)
    A.look(P, ts + 1.2, 0, 0.9, dur=0.3)
    A.brows(P, ts + 1.2, "sad")
    A.mood(P, ts + 1.2, "sad")
    A.lean(P, ts + 2.4, deg_fwd=8, dur=0.9)
    A.look(P, ts + 2.6, 0.0, -0.6, dur=0.6)
    A.breathe(P, ts + 3.2, S.dur, amount=0.015)
    K.cam(S, K.orbit((0, -1.25, D + 0.6), 2.3, 24, 0.15), K.orbit((0, -1.25, D + 0.6), 3.0, 30, 0.4), lens=45, fstop=2.8,
          focus=P)


@shot
def k05_beam_down(S):
    P = dock_night(S)
    A.mood(P, 0, "sad")
    A.look(P, 0, 0.0, -0.5)
    tl = S.sfx_t("light_thunk")
    sp = K.spotlight("BeamDown", (0, -1.25, 9.0), (0, -1.25, 0.0), energy=0, size_deg=13, color=(1.0, 0.8, 0.5))
    sp.data.spot_blend = 0.55
    A.key(sp.data, "energy", 0, 0)
    A.key(sp.data, "energy", tl, 0)
    A.key(sp.data, "energy", tl + 0.18, 3500)
    A.look(P, tl + 0.2, 0, 0.9, dur=0.4)
    A.eyes_wide(P, tl + 0.2, 1.15, hold=0.6)
    l = S.L[0]
    A.brows(P, l.t0 + 0.4, "up")
    A.mood(P, l.t1, "flat")
    K.cam(S, ((3.4, -5.6, 2.4), (0, -1.25, 1.5)), ((2.9, -5.1, 2.3), (0, -1.25, 1.75)), lens=30)


# ================================================================ SC09 the gallery, above the fog
def gallery(S, face=-15, clump=True):
    ctx = K.gallery_kit(S)
    b = S.add("BEACON", ctx["beacon"])
    P = K.pinch_on_gallery(S, face=face)
    if clump:
        clumped(P)
    A.look(b, 0, 0.08, 0.55)
    return ctx, b, P


BEACON_FACE = (0.0, -1.7, 11.4)


def beacon_close(S, yaw=0, dist=7.2, k=0.94, lens=40):
    K.cam(S, K.orbit(BEACON_FACE, dist, yaw, 0.7, dz=0.1), K.orbit(BEACON_FACE, dist * k, yaw, 0.7 * k, dz=0.1), lens=lens)


def pinch_close(S, P, yaw=-50, dist=2.0, k=0.93, lens=45, h=0.12):
    """Pinch on the gallery. Yaws between -40 and -60 keep the lantern glass out from behind him: the sky is behind."""
    tgt = (PG[0], PG[1], GZ + 0.62)
    K.cam(S, K.orbit(tgt, dist, yaw, h), K.orbit(tgt, dist * k, yaw, h * k), lens=lens, fstop=2.4, focus=P)


def two_up(S, k=0.95, yaw_shift=0.0):
    a = ((3.3 + yaw_shift, -9.2, 12.5), (0.25, -1.7, 13.0))
    b = ((3.3 * k + yaw_shift, -9.2 * k, 12.5), (0.25, -1.7, 13.05))
    K.cam(S, a, b, lens=32)


def story_glow(S, P, t0=0.0, t1=None, energy=90, seed=1):
    """Warm, shifting light from the pictures below, on Pinch's face."""
    tgt = P.root.location + Vector((0, 0, 0.6))
    o = SE.area("StoryGlow", (tgt.x + 0.3, tgt.y - 2.6, GZ - 1.6), tuple(tgt), energy, (1.0, 0.74, 0.45), 1.6)
    rnd = random.Random(seed)
    t1 = S.dur if t1 is None else t1
    t = t0
    while t <= t1 + 0.01:
        A.key(o.data, "energy", t, energy * rnd.uniform(0.75, 1.1))
        t += 0.45
    return o


def story_patch(S, t_on=None, energy=9000):
    """Beacon's lamp tipped down: a pool of light on the fog, and a soft beam from the lantern to it."""
    lamp = Vector((0, -1.3, 15.4))
    spot = Vector((0.0, -26.0, 9.0))
    sp = K.spotlight("StoryLight", tuple(lamp), tuple(spot), energy=energy, size_deg=16, color=(1.0, 0.86, 0.62))
    sp.data.spot_blend = 0.6
    sp.data.use_shadow = False
    sp.data.volume_factor = 0.0  # its cone in the fog reads as a hard disc: the pool below does the job
    m = bpy.data.materials.get("story_beam")
    if m is None:
        m = H.mat("story_beam", (1, 0.85, 0.6), emit=(1.0, 0.82, 0.55), emit_strength=1.2)
        m.blend_method = "BLEND"
        m.shadow_method = "NONE"
        bsdf = m.node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Alpha"].default_value = 0.12
        m.use_backface_culling = False
    cone = H.empty("StoryBeam", tuple(lamp))  # (a visible cone read as a solid disc against the fog: the pool does it)
    # the pool of light where the beam meets the fog
    pm = bpy.data.materials.get("story_pool")
    if pm is None:
        pm = bpy.data.materials.new("story_pool")
        pm.use_nodes = True
        pm.blend_method = "BLEND"
        pm.shadow_method = "NONE"
        nt = pm.node_tree
        nt.nodes.clear()
        o_ = nt.nodes.new("ShaderNodeOutputMaterial")
        mix = nt.nodes.new("ShaderNodeMixShader")
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = (1.0, 0.82, 0.55, 1)
        em.inputs["Strength"].default_value = 2.2
        tc = nt.nodes.new("ShaderNodeTexCoord")
        gr = nt.nodes.new("ShaderNodeTexGradient")
        gr.gradient_type = "QUADRATIC_SPHERE"
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1.0, 1.0, 1.0)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], gr.inputs["Vector"])
        nt.links.new(gr.outputs["Fac"], mix.inputs["Fac"])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(em.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], o_.inputs["Surface"])
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.0, fill_type="NGON", location=(spot.x, spot.y, spot.z + 0.15))
    pool = bpy.context.active_object
    pool.name = "StoryPool"
    pool.scale = (7.0, 4.5, 1.0)
    pool.data.materials.append(pm)
    if t_on is not None:
        pool.scale = (0.01, 0.01, 1.0)
        pool.keyframe_insert("scale", frame=A.fr(t_on))
        pool.scale = (7.0, 4.5, 1.0)
        pool.keyframe_insert("scale", frame=A.fr(t_on + 0.3))
        A.key(sp.data, "energy", 0, 0)
        A.key(sp.data, "energy", t_on, 0)
        A.key(sp.data, "energy", t_on + 0.25, energy)
        cone.scale = (1, 1, 0.01)
        cone.keyframe_insert("scale", frame=A.fr(t_on))
        cone.scale = (1, 1, 1)
        cone.keyframe_insert("scale", frame=A.fr(t_on + 0.25))
    return sp, cone, pool


@shot
def l01_gallery(S):
    ctx, b, P = gallery(S)
    l1, l2 = S.L
    A.place(P, 0, (-0.9, -1.45, GZ), face=-60)
    A.move(P, 0.2, 1.3, PG, face=-15, hops=3, hop_h=0.1)
    A.breathe(P, 1.3, S.dur, amount=0.035, period=0.7)
    A.mood(P, 0, "flat")
    A.look(P, 1.4, -0.1, -0.85)
    A.look(b, l1.t0 - 0.3, 0.1, 0.8)
    A.brows(b, l1.t0, "up")
    A.look(P, l2.t0 - 0.15, -0.05, -0.9)
    A.brows(P, l2.t0 - 0.1, "up")
    K.cam(S, ((7.5, -13.0, 13.6), (0.2, -1.0, 12.8)), ((6.6, -11.8, 13.4), (0.2, -1.2, 12.9)), lens=30)


@shot
def l02_beacon_beam_down(S):
    ctx, b, P = gallery(S)
    ts = S.sfx_t("story_light_on")
    story_patch(S, t_on=ts)
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.1, -0.85)
    A.look(P, ts + 0.1, -0.2, -0.6, dur=0.25)
    A.eyes_wide(P, ts + 0.1, 1.2)
    A.brows(b, 0, "up", dur=0.2)
    K.cam(S, ((2.6, 1.8, 17.0), (-0.4, -14.0, 9.5)), ((2.4, 1.3, 16.8), (-0.4, -14.0, 9.3)), lens=26)


@shot
def l09_pinch_listens(S):
    ctx, b, P = gallery(S)
    story_patch(S)
    story_glow(S, P)
    A.mood(P, 0, "sad")
    A.look(P, 0, -0.15, -0.55)
    A.brows(P, 0, "sad", dur=0.01)
    A.place(P, 0, face=-22)
    pinch_close(S, P, yaw=-60, dist=2.4, k=0.95, lens=50, h=0.0)


@shot
def l13_pinch_beacon(S):
    ctx, b, P = gallery(S)
    story_patch(S)
    story_glow(S, P, energy=60)
    l1, l2 = S.L
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.15, -0.55)
    A.look(P, l1.t0 - 0.2, -0.05, -0.9)
    A.brows(P, l1.t0, "up")
    A.mood(P, l1.t1, "smile")
    A.look(b, 0, 0.1, 0.8)
    A.brows(b, l2.t0, "up")
    two_up(S)


@shot
def l14_beacon_twinkle(S):
    ctx, b, P = gallery(S)
    story_patch(S)
    A.look(b, 0, 0.1, 0.8)
    l = S.L[0]
    A.brows(b, l.t0 + 0.1, "up", dur=0.25)
    A.look(b, l.t0 + 0.2, 0.35, 0.65, dur=0.25)    # a sideways, twinkly glance
    A.look(b, l.t1 - 0.6, 0.1, 0.8, dur=0.3)
    for e, _ in b.eyes:                            # a little squint of pleasure
        A.key(e, "scale", l.t0 + 0.2, 1.0, index=2)
        A.key(e, "scale", l.t0 + 0.45, 0.72, index=2)
        A.key(e, "scale", l.t1 - 0.4, 0.72, index=2)
        A.key(e, "scale", l.t1 - 0.1, 1.0, index=2)
    beacon_close(S, yaw=10)


@shot
def l19_fog_plain(S):
    ctx, b, P = gallery(S)
    sp, cone, pool = story_patch(S)
    pool.scale = (7.0, 4.5, 1.0)
    pool.keyframe_insert("scale", frame=A.fr(0.0))
    pool.scale = (0.01, 0.01, 1.0)
    pool.keyframe_insert("scale", frame=A.fr(1.5))
    A.key(sp.data, "energy", 0.0, 9000)
    A.key(sp.data, "energy", 1.5, 0)
    cone.scale = (1, 1, 1)
    cone.keyframe_insert("scale", frame=A.fr(0.0))
    cone.scale = (1, 1, 0.01)
    cone.keyframe_insert("scale", frame=A.fr(1.5))
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.1, -0.6)
    K.cam(S, ((16.0, -34.0, 11.5), (0.0, -2.0, 12.5)), ((14.0, -31.0, 11.2), (0.0, -2.0, 12.6)), lens=32)


@shot
def l20_pinch_turns(S):
    ctx, b, P = gallery(S)
    l = S.L[0]
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.1, -0.55)
    tc = S.word_t(0, "captain")
    tc = tc if tc is not None else l.t0 + 2.2
    A.place(P, tc - 0.6, face=-15)
    A.place(P, tc - 0.1, face=-5)
    A.look(P, tc - 0.4, 0.0, -0.9, dur=0.3)
    A.brows(P, tc, "up")
    A.mood(P, tc + 0.3, "worried")
    A.brows(P, l.t1 - 1.2, "worried")
    pinch_close(S, P, yaw=-56, dist=2.3, k=0.9, lens=50)


@shot
def l21_beacon_laughs(S):
    ctx, b, P = gallery(S)
    l = S.L[0]
    tl = S.sfx_t("tower_laugh")
    tl = tl if tl else l.t0
    A.mood(P, 0, "worried")
    A.look(P, 0, 0.0, -0.9)
    # the laugh: the whole tower rocks, the eyes squeeze, the mustache bounces (lip-sync does the bounce)
    end = l.t0 + 2.0
    for i in range(int((end - tl) * 6) + 1):
        A.key(b.root, "rotation_euler", tl + i / 6, math.radians(0.8 if i % 2 else -0.8), index=1)
    A.key(b.root, "rotation_euler", end + 0.3, 0.0, index=1)
    for e, _ in b.eyes:
        A.key(e, "scale", tl, 1.0, index=2)
        A.key(e, "scale", tl + 0.15, 0.25, index=2)
        A.key(e, "scale", end, 0.25, index=2)
        A.key(e, "scale", end + 0.25, 1.0, index=2)
    A.brows(b, tl, "up")
    A.eyes_wide(P, tl + 0.05, 1.3, hold=0.6)
    A.hop(P, tl + 0.05, 0.3, 0.1)
    tt = S.word_t(0, "tomorrow")
    if tt:
        A.look(b, tt - 0.2, 0.1, 0.8)
        A.brows(P, tt + 0.6, "worried")
        A.mood(P, tt + 0.6, "flat")
    K.cam(S, ((4.4, -11.5, 10.2), (0.2, -1.6, 12.8)), ((3.9, -10.6, 10.4), (0.2, -1.6, 12.9)), lens=30)


@shot
def l22_pinch_oh_no(S):
    S.step = 1
    ctx, b, P = gallery(S)
    l1, l2 = S.L
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.0, -0.8)
    A.look(P, l1.t0, 0.0, 0.0, dur=0.3)
    A.eyes_wide(P, l1.t1, 1.25)
    A.mood(P, l2.t0, "worried")
    A.brows(P, l2.t0, "worried")
    n = 5
    for k in range(n):
        tk = l2.t0 + k * l2.dur / n
        A.hop(P, tk, l2.dur / n * 0.9, 0.08)
        A.place(P, tk, face=-15 + (25 if k % 2 else -25))
    A.place(P, l2.t1 + 0.1, face=-15)
    pinch_close(S, P, yaw=-50, dist=2.3, k=0.9)


TUMBLE = [("doorway", "the doorway"), ("half-heard", "half a sentence"), ("gulls", "the Gulls"),
          ("barrel", "the barrel"), ("spotlight", "the spotlight"), ("lumi", "Lumi")]


@shot
def l23_tumble(S):
    ctx, b, P = gallery(S)
    l = S.L[0]
    times = []
    for k, (w, _) in enumerate(TUMBLE):
        t = S.word_t(0, w)
        if t is None:
            t = l.t0 + 1.7 + k * 0.85
        times.append(t)
    fake_talk(P, times[0] - 0.4, times[-2] + 0.7, rate=10)
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, 0.0, -0.8)
    cap = P.extra["cap"]
    top = Vector(PG) + Vector((0, 0, 1.25))
    rnd = random.Random(7)
    for k, ((_, words), t) in enumerate(zip(TUMBLE, times)):
        last = k == len(TUMBLE) - 1
        end = top + Vector(((-1.5, 1.4, -0.9, 1.6, -1.7)[k] if not last else 0.0, -0.8 - rnd.uniform(0, 0.4), 0.35 + 0.12 * k))
        if last:
            end = top + Vector((0.0, -0.9, 0.55))
        K.word_puff(S, f"Tumble{k}", t, tuple(top), tuple(end), words, size=0.62 if not last else 0.7,
                    life=1.6 if not last else S.dur - t, word_size=0.2)
        A.key(cap, "rotation_euler", t - 0.05, math.radians(-14), index=1)
        A.key(cap, "rotation_euler", t + 0.05, math.radians(-26), index=1)
        A.key(cap, "rotation_euler", t + 0.3, math.radians(-14), index=1)
        A.hop(P, t - 0.08, 0.25, 0.05)
    tL = times[-1]
    A.look(P, tL + 0.1, 0.0, 0.5, dur=0.4)
    A.mood(P, tL, "sad")
    A.brows(P, tL, "sad")
    K.cam(S, K.orbit((PG[0], PG[1], GZ + 1.5), 6.2, -10, 0.1), K.orbit((PG[0], PG[1], GZ + 1.5), 5.4, -10, 0.0), lens=32)


@shot
def l24_pinch_small(S):
    ctx, b, P = gallery(S)
    l1, l2 = S.L
    A.mood(P, 0, "sad")
    A.brows(P, 0, "sad", dur=0.01)
    A.look(P, 0, 0.0, -0.4)
    ts = S.word_t(0, "started")
    if ts:
        A.lean(P, ts - 0.1, deg_fwd=5, dur=0.3)
    A.look(P, l2.t0, -0.1, -0.85, dur=0.4)     # to Beacon, below
    tm = S.word_t(1, "me")
    if tm:
        A.look(P, tm - 0.1, 0.0, -0.3, dur=0.4)
        A.lean(P, tm, deg_fwd=8, dur=0.6)
    pinch_close(S, P, yaw=-56, dist=1.9, k=0.86, lens=50)


@shot
def l25_beacon_gentle(S):
    ctx, b, P = gallery(S)
    A.look(b, 0, 0.1, 0.8)
    A.brows(b, 0, "worried", dur=0.01)
    A.brows(b, S.L[0].t0 + 1.0, "normal", dur=0.4)
    beacon_close(S, yaw=-8, dist=6.6, k=0.92)


@shot
def l26_pinch_thinks(S):
    ctx, b, P = gallery(S)
    l = S.L[0]
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.1, -0.85)
    A.look(P, 0.3, 0.45, 0.4, dur=0.4)          # thinking: eyes up and away
    A.brows(P, 0.3, "worried")
    A.look(P, l.t0 - 0.1, -0.05, -0.85, dur=0.25)
    A.brows(P, l.t0, "up")
    pinch_close(S, P, yaw=-44, dist=1.8, k=0.95, lens=50)


@shot
def l27_beacon_proverb(S):
    ctx, b, P = gallery(S)
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.05, -0.9)
    A.look(b, 0, 0.1, 0.8)
    l = S.L[0]
    tf = S.word_t(0, "fog", k=0)
    if tf:
        A.look(b, tf - 0.3, -0.4, 0.0, dur=0.4)   # a glance out at the fog
        A.brows(b, tf - 0.3, "up")
    two_up(S, k=0.9)


@shot
def l28_pinch_fear(S):
    ctx, b, P = gallery(S)
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, -0.05, -0.85)
    tm = S.word_t(0, "me")
    if tm:
        A.look(P, tm - 0.4, 0.35, -0.2, dur=0.3)
    pinch_close(S, P, yaw=-58, dist=1.9, k=0.93)


@shot
def l29_beacon_truth(S):
    ctx, b, P = gallery(S)
    A.look(b, 0, 0.1, 0.8)
    l = S.L[0]
    A.brows(b, l.t0 + 1.0, "up", dur=0.4)
    A.mood(P, 0, "worried")
    A.look(P, 0, -0.05, -0.9)
    A.mood(P, l.t1 - 0.2, "flat")
    A.brows(P, l.t1 - 0.2, "up")
    beacon_close(S, yaw=6, dist=7.6, k=0.86)


# ================================================================ SC10 Zip's Spark: Zip alone, for the chalkboard composite
def zip_sprite(S):
    S.transparent = True
    S.step = 1
    SE.scene_setup("morning")
    Z = S.add("ZIP", C.zip_fly((0, 0, 0), face=0))
    SE.area("ZKey", (-1.1, -1.4, 1.0), (0, 0, 0), 30, (1.0, 0.92, 0.8), 1.0)
    SE.area("ZRim", (0.9, 1.2, 0.8), (0, 0, 0), 26, (0.7, 0.85, 1.0), 1.0)
    SE.area("ZFill", (0.6, -1.4, -0.4), (0, 0, 0), 8, (0.8, 0.9, 1.0), 1.5)
    A.zip_hover(Z, 0, S.dur, amp=0.012, rate=1.6)
    return Z


def zip_cam(S, push=0.94):
    # Zip sits in the left third; the right two-thirds are left clear for the chalk diagram
    a = ((0.3, -1.5, 0.1), (0.3, 0.0, 0.05))
    b = ((0.3 * push, -1.5 * push, 0.1), (0.3 * push, 0.0, 0.05))
    K.cam(S, a, b, lens=50)


def zip_gestures(S, Z, l, seed=1):
    rnd = random.Random(seed)
    t = l.t0 + 0.4
    while t < l.t1 - 0.6:
        A.look(Z, t, rnd.choice((0.0, 0.7, 0.8, -0.2)), rnd.uniform(-0.1, 0.3), dur=0.15)
        A.key(Z.root, "rotation_euler", t, math.radians(rnd.uniform(-12, 18)), index=2)
        t += rnd.uniform(1.0, 1.8)
    A.look(Z, l.t1 - 0.4, 0.0, 0.0)
    A.key(Z.root, "rotation_euler", l.t1 - 0.4, 0.0, index=2)


@shot
def z01_zip_arrives(S):
    Z = zip_sprite(S)
    l = S.L[0]
    path = [(0.0, (-1.2, 0.6, 0.5)), (0.35, (-0.3, 0.2, 0.25)), (0.6, (0.12, -0.05, -0.05)), (0.8, (0.0, 0.0, 0.0))]
    for t, p in path:
        A.key(Z.root, "location", t, p)
    A.key(Z.root, "rotation_euler", 0.0, math.radians(-70), index=2)
    A.key(Z.root, "rotation_euler", 0.8, 0.0, index=2)
    A.spin(Z, 0.85, 0.35)
    A.eyes_wide(Z, 0.9, 1.2, hold=0.5)
    zip_gestures(S, Z, l, seed=1)
    zip_cam(S)


@shot
def z02_fog_drops(S):
    Z = zip_sprite(S)
    zip_gestures(S, Z, S.L[0], seed=2)
    zip_cam(S, push=0.97)


@shot
def z03_scatter(S):
    Z = zip_sprite(S)
    l = S.L[0]
    zip_gestures(S, Z, l, seed=3)
    # "bounces off... and again, and again": three little zigzags
    ta = S.word_t(0, "again") or l.t0 + 3.0
    for k in range(3):
        A.key(Z.root, "location", ta - 0.2 + 0.35 * k, (0.05 * (1 if k % 2 else -1), 0, 0.03 * (k % 2)))
    A.key(Z.root, "location", ta + 1.1, (0, 0, 0))
    zip_cam(S, push=0.97)


@shot
def z04_rime(S):
    Z = zip_sprite(S)
    l = S.L[0]
    zip_gestures(S, Z, l, seed=4)
    tj = S.word_t(0, "jetties") or l.t1 - 0.8
    A.eyes_wide(Z, tj - 0.1, 1.3, hold=0.6)
    A.key(Z.root, "location", tj - 0.1, (0, 0, 0))
    A.key(Z.root, "location", tj + 0.15, (0, -0.06, 0.03))
    A.key(Z.root, "location", tj + 0.8, (0, 0, 0))
    zip_cam(S, push=0.96)


@shot
def z05_salt(S):
    Z = zip_sprite(S)
    l = S.L[0]
    zip_gestures(S, Z, l, seed=5)
    tb = S.sfx_t("zip_by")
    tb = tb if tb else l.t1 + 0.1
    A.key(Z.root, "location", tb - 0.15, (0, 0, 0))
    A.key(Z.root, "location", tb + 0.35, (1.6, 0.4, 0.5))
    A.key(Z.root, "rotation_euler", tb - 0.15, 0.0, index=2)
    A.key(Z.root, "rotation_euler", tb, math.radians(80), index=2)
    zip_cam(S)


# ================================================================ SC11 the turn
def shore_town():
    """A row of harbor houses behind the shore, seen when the camera looks back from the jetty."""
    rnd = random.Random(31)
    walls = [H.mat(f"stwall{i}", c, rough=0.8) for i, c in enumerate(((0.85, 0.45, 0.38), (0.3, 0.55, 0.6), (0.9, 0.72, 0.38),
                                                                    (0.88, 0.86, 0.8), (0.45, 0.5, 0.75)))]
    roof = H.mat("stroof", (0.3, 0.08, 0.06), rough=0.7)
    win = H.mat("stwin", (1, 0.8, 0.5), emit=(1.0, 0.72, 0.38), emit_strength=5)
    x = -26.0
    i = 0
    while x < 26:
        w, h = rnd.uniform(3.0, 4.2), rnd.uniform(3.2, 5.0)
        y = -10.5 - rnd.uniform(0, 2.5)
        z0 = rnd.uniform(0.5, 2.5)
        H.box(f"StHouse{i}", (w, 3.0, h), (x + w / 2, y, z0 + h / 2), m=rnd.choice(walls))
        H.cyl(f"StRoof{i}", w * 0.74, 1.5, (x + w / 2, y, z0 + h + 0.72), (0, 0, math.pi / 4), roof, verts=4, r2=0.0)
        for k in (-1, 1):
            H.box(f"StWin{i}{k}", (0.6, 0.05, 0.7), (x + w / 2 + k * w * 0.25, y + 1.53, z0 + h * 0.6), m=win)
        x += w + rnd.uniform(0.2, 1.2)
        i += 1
    H.box("StHill", (70, 14, 3.0), (0, -17.0, 0.5), m=SE.stone_mat("sthill", (0.2, 0.24, 0.16), scale=3))


def jetty_shore(S, row=True):
    """Ground at the shore end of the jetty, with the townsfolk's lights in a row along its edge."""
    H.box("Shore", (60, 12, 1.0), (0, -6.0, 0.05), m=SE.stone_mat("shore", (0.3, 0.29, 0.28), scale=5))
    shore_town()
    if not row:
        return
    cols = [(1.0, 0.45, 0.25), (1.0, 0.7, 0.3), (0.95, 0.35, 0.45), (1.0, 0.6, 0.2), (0.6, 0.75, 1.0)]
    rnd = random.Random(11)
    k = 0
    for side in (-1, 1):
        for i in range(8):
            x = side * (1.9 + i * 1.05) + rnd.uniform(-0.15, 0.15)
            c = cols[k % len(cols)]
            m = bpy.data.materials.get(f"row{k % 5}") or H.mat(f"row{k % 5}", c, emit=c, emit_strength=10)
            H.sphere(f"RowLight{k}", 0.16, (x, -0.7 + rnd.uniform(-0.2, 0.2), 0.55 + 0.35 + rnd.uniform(0, 0.25)),
                     (1, 1, 1.25), m, seg=16, ring=10)
            k += 1
        H.point_light(f"RowGlow{side}", (side * 5.5, -0.8, 1.6), (1.0, 0.7, 0.4), 120, radius=2.0, shadow=False)


def frost_grow(m, t0, t1, a=0.2, b=1.0):
    n = m.node_tree.nodes["Frost"].outputs[0]
    n.default_value = a
    n.keyframe_insert("default_value", frame=A.fr(t0))
    n.default_value = b
    n.keyframe_insert("default_value", frame=A.fr(t1))


@shot
def t01_rime_jetty(S):
    ctx = K.jetty_kit(S, "night", frost=0.2, fog=0.03, basket=True)
    jetty_shore(S, row=False)
    frost_grow(ctx["rime"], 0.0, S.dur, 0.15, 1.0)
    boats = K.night_boats(((-4, 40, 0), (0.5, 43, 0), (6, 46, 0)))
    for i, o in enumerate(boats):
        A.key(o, "location", 0, o.location.copy())
        A.key(o, "location", S.dur, o.location + Vector((1.2 - 0.6 * i, -2.5, 0)))
    K.cam(S, ((0.6, 1.0, 0.85), (0.3, 30.0, 0.6)), ((0.6, 2.2, 0.8), (0.4, 30.0, 0.6)), lens=28)


@shot
def t02_beacon_worried(S):
    ctx, b, P = gallery(S)
    l1, l2 = S.L
    A.brows(b, 0, "worried", dur=0.01)
    A.look(b, 0, -0.5, -0.2)                  # out to sea, at the boats
    A.look(b, l1.t1 - 0.3, 0.1, 0.8, dur=0.4)   # then up, to Pinch
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, -0.6, -0.4)
    A.look(P, l2.t0 + 0.8, 0.5, -0.7, dur=0.5)  # toward the jetty
    A.look(P, l2.t1 - 0.6, -0.05, -0.9, dur=0.4)
    K.cam(S, K.orbit(BEACON_FACE, 6.8, -6, 0.7, dz=0.2), ((3.3, -9.2, 12.5), (0.25, -1.7, 13.0)), lens=34)


@shot
def t03_pinch_looks(S):
    ctx, b, P = gallery(S)
    l = S.L[0]
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, 0.6, -0.7)                      # down at the icy jetty
    th = S.word_t(0, "himself") or l.t0 + 2.2
    A.look(P, th - 0.3, 0.0, -1.0, dur=0.4)       # at himself
    A.lean(P, th - 0.3, deg_fwd=10, dur=0.5)
    tj = S.word_t(0, "salt") or l.t1 - 0.6
    A.brows(P, tj - 0.2, "up")
    A.mood(P, tj, "flat")
    A.lean(P, l.t1, 0, 0, dur=0.5)
    pinch_close(S, P, yaw=-46, dist=2.2, k=0.85, h=0.3)


@shot
def t04_pinch_cracks(S):
    S.step = 1
    ctx, b, P = gallery(S)
    l = S.L[0]
    tc = S.sfx_t("clump_crack")
    A.mood(P, 0, "flat")
    A.brows(P, tc - 0.4, "angry")
    A.look(P, 0, 0, -0.2)
    A.hop(P, tc - 0.2, 0.25, 0.12, squash=0.2)
    A.shake(P, tc - 0.05, 0.45, 18, 16)
    A.salt_color(P, tc, 0.0, dur=0.15)
    cap = P.extra["cap"]
    A.key(cap, "rotation_euler", tc, math.radians(-14), index=1)
    A.key(cap, "rotation_euler", tc + 0.15, math.radians(8), index=1)
    K.salt_puff(S, P, tc + 0.05, n=24, spread=0.7, up=0.8)
    A.brows(P, l.t0, "normal")
    A.look(P, l.t0, 0.0, -0.8)
    A.place(P, l.t0 + 0.6, face=-5)
    K.cam(S, K.orbit((PG[0], PG[1], GZ + 0.6), 2.4, -52, -0.55, dz=0.15),
          K.orbit((PG[0], PG[1], GZ + 0.6), 1.9, -48, -0.45, dz=0.15), lens=35, fstop=2.8, focus=P)


# ================================================================ SC12 the square, in the fog
FOUNTAIN_TOP = (0.0, 3.55, 1.85)
GULL_RIM = {"gilly": ((-1.15, 2.85, 0.6), -25), "gully": ((-0.45, 2.48, 0.6), -10), "gus": ((0.85, 2.62, 0.6), 15)}


def square_folk(S, huddle=False, n=10, seed=21):
    """Townsfolk on the cobbles in front of the fountain: in whispering huddles, or all facing it."""
    rnd = random.Random(seed)
    out = []
    kinds = ["paper", "tin", "diya", "paper", "diya", "tin", "paper", "diya_big", "tin", "paper"]
    cols = [(0.85, 0.12, 0.08), (0.95, 0.55, 0.1), (0.2, 0.45, 0.85), (0.9, 0.3, 0.55), (0.3, 0.7, 0.4)]
    for i in range(n):
        if huddle:
            g = i // 3
            cx, cy = ((-2.6, 0.6), (0.4, -0.6), (2.8, 0.9), (-0.8, -1.9))[g % 4]
            ang = (i % 3) / 3 * math.tau + g
            x, y = cx + 0.55 * math.cos(ang), cy + 0.55 * math.sin(ang)
            face_to = (cx, cy)
        else:
            ang = math.radians(200 + 140 * (i + 0.5) / n)
            r = 2.9 + (i % 2) * 0.9
            x, y = r * math.cos(ang) * 1.15, 3.2 + r * math.sin(ang)
            face_to = (0, 4)
        k = kinds[i % len(kinds)]
        nm = f"SqFolk{i}"
        if k == "paper":
            a = C.paper_lantern((x, y, 0.25), name=nm, color=cols[i % 5], size=0.32)
        elif k == "tin":
            a = C.tin_lantern((x, y, 0.0), name=nm, size=0.9)
        else:
            a = C.diya((x, y, 0.0), name=nm, size=1.6 if k == "diya_big" else 1.2, paint=cols[(i + 2) % 5])
        a.root.rotation_euler.z = math.atan2(-(face_to[0] - x), (face_to[1] - y)) + math.pi
        out.append(a)
    return out


def face_to(a, t, pt):
    x, y = a.root.location.x, a.root.location.y
    A.place(a, t, face=math.degrees(math.atan2(-(pt[0] - x), (pt[1] - y)) + math.pi))


def square(S, fog=0.02, huddle=False, pinch=True, gulls=True, bell_dz=0.0):
    ctx = K.square_kit(S, "night", fog=fog)
    folk = square_folk(S, huddle=huddle)
    out = dict(ctx=ctx, folk=folk)
    if pinch:
        out["P"] = S.add("PINCH", C.pinch(FOUNTAIN_TOP, face=0))
    if gulls:
        for k, (loc, f) in GULL_RIM.items():
            out[k] = S.add(k.upper(), C.gull(k, loc, face=f))
    return out


SQ_P = (FOUNTAIN_TOP[0], FOUNTAIN_TOP[1], FOUNTAIN_TOP[2] + 0.62)


@shot
def q01_square(S):
    o = square(S, huddle=True, pinch=False)
    G = o["gilly"]
    for a in o["folk"]:
        A.lean(a, 0.0, deg_fwd=7, dur=0.01)
        A.tremble(a, 0, S.dur, deg=1.2, rate=6)
    A.lean(G, S.L[0].t0, deg_fwd=-8)
    A.wing_flare(G, S.L[0].t0 + 0.2, 0.2, 40)
    tp = S.sfx_t("puff_fog")
    K.word_puff(S, "PuffT", tp, (-1.15, 2.6, 1.3), (-1.5, 2.3, 2.6), "tentacles?", size=0.5)
    for k in range(3):
        K.word_puff(S, f"PuffH{k}", 0.1 + 0.5 * k, ((-2.6, 0.6), (0.4, -0.6), (2.8, 0.9))[k] + (1.0,),
                    ((-2.8, 0.8), (0.3, -0.4), (3.0, 1.1))[k] + (2.4,), "", size=0.35)
    K.cam(S, ((3.5, -6.5, 2.6), (0.0, 1.8, 0.9)), ((2.8, -6.0, 2.4), (0.0, 1.8, 0.9)), lens=28)


@shot
def q02_bell(S):
    S.step = 1
    o = square(S, huddle=True)
    P, bell = o["P"], o["ctx"]["bell"]
    tb = S.sfx_t("bell")
    A.place(P, 0, (0.0, 3.05, 1.85), face=0)
    A.move(P, 0.0, max(0.05, tb - 0.25), FOUNTAIN_TOP, hops=1, hop_h=0.25)
    A.hop(P, tb - 0.26, 0.36, 0.6)
    A.lean(P, tb - 0.1, deg_fwd=-14, dur=0.1)
    A.lean(P, tb + 0.25, 0, 0, dur=0.25)
    for k, ang in enumerate((22, -16, 11, -7, 4, 0)):
        A.key(bell, "rotation_euler", tb + 0.18 * k, math.radians(ang), index=0)
    for a in o["folk"]:
        A.lean(a, 0.0, deg_fwd=7, dur=0.01)
    for a in o["folk"]:
        face_to(a, tb + random.uniform(0.15, 0.4), (0, 4))
        A.lean(a, tb + 0.2, 0, 0, dur=0.2)
        A.eyes_wide(a, tb + 0.2, 1.25, hold=0.6)
    for k in ("gilly", "gully", "gus"):
        A.wing_flare(o[k], tb + 0.05, 0.2, 60)
        A.eyes_wide(o[k], tb + 0.05, 1.3, hold=0.5)
    K.cam(S, ((1.2, -1.6, 0.7), (0.0, 3.8, 2.6)), None, lens=28)


@shot
def q03_pinch_sings(S):
    o = square(S)
    P = o["P"]
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, 0.0, -0.3)
    l = S.L[0]
    A.breathe(P, 0, S.dur, amount=0.02, period=1.6)
    tr = S.word_t(0, "rest")
    if tr:
        A.look(P, tr - 0.5, 0.0, -0.6, dur=0.5)
        A.mood(P, tr + 0.4, "sad")
    for a in o["folk"]:
        A.look(a, 0, 0.0, 0.5)
    K.cam(S, K.orbit(SQ_P, 3.4, 4, -0.9, dz=0.1), K.orbit(SQ_P, 2.6, 4, -0.65, dz=0.1), lens=38, fstop=2.8, focus=P)


@shot
def q04_pinch_truth(S):
    o = square(S)
    P = o["P"]
    A.mood(P, 0, "flat")
    A.look(P, 0, -0.4, -0.35)
    l = S.L[0]
    A.look(P, l.t0 + 1.8, 0.4, -0.35, dur=0.4)
    A.look(P, l.t0 + 4.0, 0.0, -0.4, dur=0.4)
    K.folk_react(o["folk"], S.word_t(0, "lens") or l.t0 + 3.0, "turn", seed=4)
    for a in o["folk"]:
        A.look(a, 0, 0.0, 0.5)
    K.cam(S, ((-1.6, -3.6, 0.9), (0.2, 3.5, 1.9)), ((-1.3, -3.1, 0.9), (0.2, 3.5, 1.95)), lens=30)


@shot
def q05_pinch_owns(S):
    o = square(S)
    P = o["P"]
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.0, -0.35)
    ts = S.word_t(0, "started")
    if ts:
        A.brows(P, ts - 0.2, "worried")
        A.lean(P, ts - 0.1, deg_fwd=6, dur=0.3)
    K.cam(S, K.orbit(SQ_P, 2.4, -10, -0.5, dz=0.08), K.orbit(SQ_P, 2.1, -10, -0.45, dz=0.08), lens=45, fstop=2.4, focus=P)


@shot
def q06_crowd_cost(S):
    o = square(S)
    folk = o["folk"]
    for a in folk:
        A.look(a, 0, 0.0, 0.5)
    for k, a in enumerate(folk):
        A.brows(a, 0.3 + 0.1 * k, "angry")
    who = folk[3]  # a paper lantern (kinds[3])
    A.place(who, 0.9, face=math.degrees(who.root.rotation_euler.z))
    A.place(who, 1.5, face=math.degrees(who.root.rotation_euler.z) + 160)
    for a in folk:
        A.tremble(a, 0, S.dur, deg=1.0, rate=5)
    K.cam(S, ((-0.4, 3.2, 2.2), (0.0, -1.0, 0.6)), ((-0.2, 3.0, 2.1), (0.0, -1.0, 0.6)), lens=30)


@shot
def q07_pinch_stop(S):
    o = square(S)
    P = o["P"]
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, 0.0, -0.35)
    A.lean(P, S.L[0].t0 + 0.3, deg_fwd=8, dur=0.5)
    K.cam(S, K.orbit(SQ_P, 2.0, 6, -0.4, dz=0.08), K.orbit(SQ_P, 1.75, 6, -0.35, dz=0.08), lens=48, fstop=2.2, focus=P)


@shot
def q08_gus(S):
    o = square(S, pinch=False)
    gi, gu, gs = o["gilly"], o["gully"], o["gus"]
    l1, l2, l3 = S.L
    A.look(gs, 0, -0.4, 0.2)
    A.look(gi, 0, 0.8, 0.0)
    A.look(gu, 0, 0.8, 0.0)
    A.place(gi, l2.t0 - 0.2, face=35)
    A.head_bob(gi, l2.t0, l2.t1, beat=0.6, deg=8)
    A.key(gs.extra["head"], "rotation_euler", l3.t0 + 0.2, 0.0, index=0)
    A.key(gs.extra["head"], "rotation_euler", l3.t0 + 0.8, math.radians(18), index=0)
    A.brows(gs, l3.t0, "sad")
    K.cam(S, ((0.6, -2.0, 1.25), (0.0, 2.7, 1.05)), ((0.5, -1.7, 1.22), (0.0, 2.7, 1.05)), lens=32)


@shot
def q09_fog_still(S):
    o = square(S)
    P = o["P"]
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.0, 0.6)
    for a in o["folk"]:
        A.look(a, 0, 0.0, 0.6)
    K.cam(S, ((9.0, -11.0, 7.5), (0.0, 3.0, 1.5)), ((8.0, -10.0, 8.2), (0.0, 3.0, 2.0)), lens=30)


@shot
def q10_pinch_up(S):
    o = square(S)
    P = o["P"]
    A.mood(P, 0, "worried")
    A.brows(P, 0, "worried", dur=0.01)
    A.look(P, 0, 0.0, 0.9)
    K.cam(S, K.orbit(SQ_P, 2.2, -14, -0.9, dz=0.4), None, lens=38, fstop=2.4, focus=P)


@shot
def q11_beacon_far(S):
    o = square(S, gulls=False)
    P = o["P"]
    b = S.add("BEACON", C.beacon((-8.0, 34.0, 1.5), cracked=True))
    K.beam(b, S, on=True, length=0.25)
    A.look(b, 0, 0.3, -0.4)
    A.place(P, 0, face=160)
    A.mood(P, 0, "worried")
    A.look(P, 0, 0.0, 0.7)
    A.mood(P, S.L[0].t1 - 1.0, "flat")
    K.cam(S, ((1.6, 0.6, 1.4), (-6.5, 34.0, 12.5)), ((1.4, 0.9, 1.45), (-6.5, 34.0, 12.7)), lens=32)


@shot
def q12_heads_turn(S):
    o = square(S)
    P = o["P"]
    tf = S.sfx_t("foghorn_near")
    harbor = (-12.0, -6.0)
    for a in o["folk"]:
        face_to(a, tf + random.uniform(0.1, 0.5), harbor)
        A.eyes_wide(a, tf + 0.3, 1.2, hold=0.8)
    A.place(P, tf + 0.2, face=50)
    A.eyes_wide(P, tf + 0.2, 1.2, hold=0.6)
    l = S.L[0]
    K.folk_react(o["folk"], l.t0 + 0.5, "gasp", seed=6)
    A.brows(P, l.t0 + 0.3, "up")
    K.cam(S, ((4.6, -5.2, 1.5), (-0.5, 2.2, 1.0)), ((4.1, -4.7, 1.5), (-0.5, 2.2, 1.0)), lens=30)


# ================================================================ SC13 every little light
def door_points(n=10):
    out = []
    for i in range(n):
        ang = math.radians(-70 + 140 * i / max(1, n - 1)) + math.pi / 2
        out.append((8.1 * math.cos(ang), 4 + 8.1 * math.sin(ang)))
    return out


@shot
def e01_lights_pour(S):
    S.step = 1
    ctx = K.square_kit(S, "night", fog=0.015)
    rnd = random.Random(5)
    doors = door_points(22)
    kinds = ["paper", "tin", "diya", "paper", "diya", "tin", "paper", "diya_big", "tin", "paper", "diya", "paper"]
    cols = [(0.85, 0.12, 0.08), (0.95, 0.55, 0.1), (0.2, 0.45, 0.85), (0.9, 0.3, 0.55), (0.3, 0.7, 0.4)]
    exit_pt = (-7.0, -10.0)
    B = S.add("BRASS", C.old_brass((-0.8, 0.2, 0.0), face=-150))
    tb0 = 0.4
    A.move(B, tb0, tb0 + 6.0, (exit_pt[0] + 1.5, exit_pt[1] + 1.0, 0.0), face=-150, hops=12, hop_h=0.05)
    A.shake(B, tb0, 6.0, 4, 8)
    for i in range(22):
        k = kinds[i % len(kinds)]
        dx, dy = doors[i % len(doors)]
        nm = f"Pour{i}"
        if k == "paper":
            a = C.paper_lantern((dx, dy, 0.25), name=nm, color=cols[i % 5], size=0.36)
        elif k == "tin":
            a = C.tin_lantern((dx, dy, 0.0), name=nm, size=1.0)
        else:
            a = C.diya((dx, dy, 0.0), name=nm, size=1.7 if k == "diya_big" else 1.3, paint=cols[(i + 1) % 5])
        z = a.root.location.z
        t0 = 0.1 + i * 0.3 + rnd.uniform(0, 0.25)
        mid = (rnd.uniform(-3, 3), rnd.uniform(0.0, 2.0), z)
        end = (exit_pt[0] + rnd.uniform(-1.5, 1.5), exit_pt[1] + rnd.uniform(-1.5, 1.5), z)
        A.place(a, 0, face=math.degrees(math.atan2(-dx, dy - 4)))
        A.move(a, t0, t0 + 2.2, mid, face=math.degrees(math.atan2(-(mid[0] - dx), mid[1] - dy)) + 180, hops=5, hop_h=0.1)
        A.move(a, t0 + 2.2, t0 + 5.0, end, face=math.degrees(math.atan2(-(end[0] - mid[0]), end[1] - mid[1])) + 180,
               hops=6, hop_h=0.1)
    K.cam(S, ((-2.6, -8.6, 1.15), (-0.5, 1.0, 0.9)), ((-2.9, -8.9, 1.1), (-6.5, -9.5, 0.5)), lens=24)


def cliff_kit(S):
    ctx = SE.scene_setup("night")
    s = SE.sea(res=5)
    SE.animate_sea(s, 0, S.dur)
    rock = SE.stone_mat("cliff", (0.22, 0.22, 0.24), scale=1.5)
    H.box("Cliff", (90, 22, 9), (0, 31, 1.5), m=rock, bevel=0.6)
    rnd = random.Random(3)
    for i in range(18):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rnd.uniform(2.0, 4.0),
                                              location=(-40 + i * 4.7, 20.6 + rnd.uniform(-0.6, 0.6), rnd.uniform(-0.5, 2.0)))
        o = bpy.context.active_object
        o.scale = (1.3, 0.8, 1.0)
        o.data.materials.append(rock)
    cols = [(1.0, 0.45, 0.25), (1.0, 0.7, 0.3), (0.95, 0.35, 0.45), (1.0, 0.6, 0.2), (0.6, 0.75, 1.0)]
    for i in range(30):
        x = -30 + i * 2.0 + rnd.uniform(-0.3, 0.3)
        c = cols[i % 5]
        m = bpy.data.materials.get(f"cl{i % 5}") or H.mat(f"cl{i % 5}", c, emit=c, emit_strength=9)
        H.sphere(f"CliffLight{i}", 0.28, (x, 20.8, 6.4 + rnd.uniform(0, 0.4)), (1, 1, 1.2), m, seg=12, ring=8)
    for k in range(5):
        H.point_light(f"CliffGlow{k}", (-24 + k * 12, 19.5, 7.2), (1.0, 0.7, 0.4), 900, radius=3.0, shadow=False)
    f = SE.fog_bank(density=0.02, top=5.0, bottom=-1.0, size=(160, 80), center=(0, 10), color=(0.55, 0.62, 0.76))
    SE.fog_drift(f, 0, S.dur)
    return ctx


@shot
def e02_cliff_row(S):
    cliff_kit(S)
    K.night_boats(((-6, -4, 0), (3, -8, 0), (9, -2, 0)), size=0.14)
    K.cam(S, ((-4.0, -22.0, 3.2), (2.0, 20.0, 5.0)), ((-2.0, -21.0, 3.4), (3.0, 20.0, 5.2)), lens=30)


@shot
def e03_row_stops(S):
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.03, basket=True)
    jetty_shore(S)
    K.night_boats(((-3, 36, 0), (1, 39, 0), (5, 41, 0)))
    K.cam(S, ((2.0, -8.6, 6.2), (0.0, 10.0, 0.0)), ((1.7, -8.0, 6.0), (0.0, 10.0, 0.0)), lens=30)


@shot
def e04_brass_slides(S):
    S.step = 1
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.025, basket=True)
    jetty_shore(S)
    B = S.add("BRASS", C.old_brass((0.3, -0.9, 0.55), face=180))
    l = S.L[0]
    A.move(B, 0.0, 0.5, (0.3, 0.4, 0.55))
    A.move(B, 0.5, 1.4, (0.55, 2.0, 0.55), hops=0)
    A.spin(B, 0.5, 0.9, turns=1.5)
    A.lean(B, 0.6, deg_fwd=-15, deg_side=12, dur=0.2)
    A.shake(B, 0.7, 1.0, 14, 10)
    A.eyes_wide(B, 0.55, 1.35, hold=1.5)
    A.brows(B, 0.55, "up")
    A.move(B, 1.6, 2.6, (0.3, -0.8, 0.55), face=0, hops=4, hop_h=0.06)
    A.lean(B, 2.7, 0, 0, dur=0.3)
    A.brows(B, 2.6, "worried")
    A.look(B, 2.8, 0.3, 0.0)
    K.cam(S, ((3.6, 0.2, 1.4), (0.3, 0.8, 0.9)), ((3.3, -0.3, 1.35), (0.3, 0.6, 0.9)), lens=30)


def basket_glow(energy=2.5):
    """Lumi's last little light, under the upturned basket, coming through the wicker."""
    bx, by, bz = K.BASKET_AT
    return H.point_light("BasketGlow", (bx, by, bz + 0.2), (1.0, 0.62, 0.28), energy, radius=0.04, shadow=True)


@shot
def e05_pinch_basket(S):
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.025, basket=True)
    jetty_shore(S)
    gl = basket_glow(2.0)
    P = S.add("PINCH", C.pinch((0.85, 0.2, 0.55), face=170))
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.0, 0.0)
    A.place(P, 0.7, face=170)
    A.place(P, 1.1, face=230)
    A.look(P, 0.8, -0.4, -0.4, dur=0.3)
    A.brows(P, 1.0, "worried")
    A.key(gl.data, "energy", 0, 2.0)
    A.key(gl.data, "energy", 0.9, 2.6)
    A.key(gl.data, "energy", 1.4, 1.8)
    K.cam(S, ((1.9, 3.6, 1.05), (0.1, 0.8, 0.8)), ((1.75, 3.4, 1.02), (0.1, 0.8, 0.8)), lens=32, fstop=2.8, focus=P)


# ================================================================ SC14 the basket, and the pour
BASKET = K.BASKET_AT
JZ = 0.55
PX = K.STRIPE_AT[0]


@shot
def p01_pinch_basket(S):
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.025, basket=True)
    jetty_shore(S)
    gl = basket_glow(2.0)
    P = S.add("PINCH", C.pinch((0.62, 1.3, JZ), face=-95))
    l1, l2, l3 = S.L
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.0, -0.25)
    rnd = random.Random(4)
    t = 0.0
    while t < S.dur:
        A.key(gl.data, "energy", t, 2.0 * rnd.uniform(0.85, 1.1))
        t += 0.6
    ta = S.word_t(0, "anything")
    if ta:
        A.key(gl.data, "energy", ta, 2.0)
        A.key(gl.data, "energy", ta + 0.5, 3.0)
        A.key(gl.data, "energy", ta + 1.4, 2.2)
    tw = S.word_t(1, "wrong")
    A.look(P, l2.t0, 0.0, -0.5, dur=0.4)
    A.mood(P, l2.t0, "sad")
    A.brows(P, l2.t0, "sad")
    if tw:
        A.lean(P, tw - 0.2, deg_fwd=7, dur=0.4)
    tsr = S.word_t(1, "sorry")
    if tsr:
        A.look(P, tsr - 0.2, 0.0, -0.2, dur=0.3)
        A.lean(P, tsr, 0, 0, dur=0.5)
        A.brows(P, tsr, "worried")
    A.mood(P, l3.t0, "flat")
    te = S.word_t(2, "jetty")
    if te:
        A.look(P, te - 0.5, 0.8, 0.05, dur=0.4)    # out along the jetty
        A.key(gl.data, "energy", te - 0.2, 2.0)
        A.key(gl.data, "energy", te + 0.4, 3.4)
    tl = S.word_t(2, "else")
    if tl:
        A.look(P, tl - 0.8, 0.0, -0.25, dur=0.4)
    K.cam(S, ((-1.7, -2.4, 1.25), (0.1, 1.35, 0.8)), ((-1.3, -1.6, 1.15), (0.2, 1.3, 0.85)), lens=35, fstop=2.8,
          focus=P)


def pour_stream(P, t0, t1, n=34):
    """Grains from Pinch's tipped cap to the stones in front of him: parented, so they follow him as he walks."""
    m = bpy.data.materials.get("pour_salt") or H.mat("pour_salt", (1, 1, 1), rough=0.3, emit=(1, 1, 1), emit_strength=0.6)
    rnd = random.Random(9)
    period = 0.36
    for i in range(n):
        o = H.sphere(f"PourG{i}", 0.013, (0, 0, -5), m=m, seg=6, ring=4, parent=P.root)
        t = t0 + rnd.uniform(0, period)
        while t < t1:
            a0 = (rnd.uniform(-0.05, 0.05), -0.55, 0.72)  # local to Pinch's root: just past his tipped cap
            a1 = (rnd.uniform(-0.14, 0.14), -0.62 - rnd.uniform(0.0, 0.25), 0.02)
            o.location = a0
            o.keyframe_insert("location", frame=A.fr(t))
            o.location = a1
            o.keyframe_insert("location", frame=A.fr(t + period))
            t += period
        o.location = (0, 0, -5)
        o.keyframe_insert("location", frame=A.fr(t1 + period + 0.05))
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"


def steam(S, y0, y1, t0, t1, every=0.7):
    """Little wisps where the salt meets the rime (the hiss), just ahead of Pinch as he walks from y0 to y1."""
    t = t0
    k = 0
    while t < t1:
        y = y0 + (y1 - y0) * (t - t0) / max(0.01, t1 - t0) + 0.6
        K.word_puff(S, f"Hiss{k}", t, (PX + random.uniform(-0.15, 0.15), y, JZ + 0.05),
                    (PX, y + 0.1, JZ + 0.5), "", size=0.12, life=0.8)
        t += every
        k += 1


def pour_walk(S, P, stripe, y0, y1, t0, t1, lvl0, lvl1):
    """Pinch walks the jetty, tipped forward, pouring; the wet stripe follows him and his salt goes down."""
    A.place(P, t0, (PX, y0, JZ), face=180)
    A.place(P, t1, (PX, y1, JZ))
    for fc in P.root.animation_data.action.fcurves:
        if fc.data_path == "location":
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"
    behind = 0.25
    sy0 = max(0.001, y0 - K.STRIPE_AT[1] - behind)
    sy1 = max(0.001, y1 - K.STRIPE_AT[1] - behind)
    A.key(stripe, "scale", t0, sy0, index=1, interp="LINEAR")
    A.key(stripe, "scale", t1, sy1, index=1, interp="LINEAR")
    A.salt_level(P, t0, lvl0, dur=0.01)
    A.salt_level(P, t0 + 0.02, lvl1, dur=max(0.1, t1 - t0 - 0.02))
    for k in range(int((t1 - t0) / 0.5)):
        A.key(P.body, "rotation_euler", t0 + k * 0.5, math.radians(32 + (2 if k % 2 else -2)), index=0)


@shot
def p02_pour_start(S):
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.025, basket=True)
    jetty_shore(S)
    basket_glow(2.2)
    st = ctx["stripe"]
    P = S.add("PINCH", C.pinch((0.62, 1.3, JZ), face=-95))
    A.mood(P, 0, "flat")
    A.brows(P, 0, "normal")
    tp = S.sfx_t("salt_pour")
    A.place(P, 0, (0.62, 1.3, JZ), face=-95)
    A.move(P, 0.1, max(0.4, tp - 0.4), (PX, 0.95, JZ), face=180)
    A.lean(P, tp - 0.35, deg_fwd=32, dur=0.35)
    A.look(P, tp - 0.3, 0.0, -0.6)
    pour_stream(P, tp, S.dur + 0.5)
    pour_walk(S, P, st, 0.95, 2.6, tp, S.dur, 1.0, 0.93)
    steam(S, 0.95, 2.6, tp + 0.2, S.dur)
    K.cam(S, ((2.4, 4.6, 1.3), (0.3, 1.2, 0.7)), ((2.1, 5.2, 1.25), (0.3, 1.8, 0.7)), lens=32)


@shot
def p03_pour_low(S):
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.025, basket=True)
    jetty_shore(S)
    basket_glow(2.2)
    st = ctx["stripe"]
    P = S.add("PINCH", C.pinch((PX, 2.6, JZ), face=180))
    A.mood(P, 0, "flat")
    A.look(P, 0, 0.0, -0.5)
    A.lean(P, 0, deg_fwd=32, dur=0.01)
    pour_stream(P, 0.0, S.dur + 0.5)
    pour_walk(S, P, st, 2.6, 4.6, 0.0, S.dur, 0.93, 0.8)
    steam(S, 2.6, 4.6, 0.1, S.dur, every=0.6)
    K.cam(S, ((0.95, 5.6, 0.68), (PX, 2.4, 0.9)), ((0.95, 6.8, 0.68), (PX, 4.2, 0.9)), lens=30, fstop=2.8,
          focus=3.0)


@shot
def p04_pour_far(S):
    S.step = 1
    ctx = K.jetty_kit(S, "night", frost=1.0, fog=0.025, basket=True)
    jetty_shore(S)
    basket_glow(2.0)
    st = ctx["stripe"]
    P = S.add("PINCH", C.pinch((PX, 4.6, JZ), face=180))
    A.mood(P, 0, "flat")
    A.lean(P, 0, deg_fwd=32, dur=0.01)
    pour_stream(P, 0.0, S.dur + 0.5)
    pour_walk(S, P, st, 4.6, 13.0, 0.0, S.dur, 0.75, 0.3)
    K.cam(S, ((4.5, 1.0, 5.5), (0.3, 9.0, 0.6)), ((4.2, 3.5, 5.2), (0.3, 13.0, 0.6)), lens=32)
