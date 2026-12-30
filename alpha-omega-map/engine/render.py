"""Frame renderer (v2): sets, cast, camera, lighting, effects, on-screen graphics,
and parallel MP4 encoding."""
import bisect
import math
import os
import pickle
import subprocess
import sys
import time

import numpy as np
import skia

if __package__ in (None, ""):
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import acting, cards, critters, fx, rig, sets, shots
    from engine.kit import P, back_out, clamp, noise, smooth
else:
    from . import acting, cards, critters, fx, rig, sets, shots
    from .kit import P, back_out, clamp, noise, smooth

W, H, FPS = 1280, 720, 24
SAMPLING = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone)


# =================================================================== episode context


class Ctx:
    def __init__(self, tl, tracks, cam):
        self.tl = tl
        self.tracks = tracks
        self.cam = cam
        self.scene_t0 = [s["t0"] for s in tl["scenes"]]
        snaps, times, cur = [], [], {}
        for t, st in sorted(tl["states"], key=lambda x: x[0]):
            cur = dict(cur)
            for k, v in st.items():
                cur[k] = (v, t)
            times.append(t)
            snaps.append(cur)
        self.st_times, self.st_snaps = times, snaps
        self.fx = sorted(tl["fx"], key=lambda e: e["t"])
        self.fx_t = [e["t"] for e in self.fx]
        self.cards = sorted(tl["cards"], key=lambda e: e["t"])
        self.card_t = [e["t"] for e in self.cards]
        self.says = tl["says"]
        self.say_t0 = [s["t0"] for s in self.says]
        self.stages = [sets.REG[s["set"]].stage for s in tl["scenes"]]
        self.cache = {}

    def scene_at(self, t):
        return max(0, bisect.bisect_right(self.scene_t0, t) - 1)


class Frame:
    def __init__(self, ctx, f):
        self.ctx = ctx
        self.f = f
        self.t = f / FPS
        self.si = ctx.scene_at(self.t)
        self.scene = ctx.tl["scenes"][self.si]
        self.scene_u = self.t - self.scene["t0"]
        self.set = sets.REG[self.scene["set"]]
        cam = ctx.cam
        fi = min(f, len(cam["cx"]) - 1)
        self.cx, self.cy, self.zoom = float(cam["cx"][fi]), float(cam["cy"][fi]), float(cam["zoom"][fi])
        self.dof = float(cam["dof"][fi])
        self.shot = cam["label"][fi]
        self.focus = cam["focus"][fi]
        i = bisect.bisect_right(ctx.st_times, self.t) - 1
        self._st = ctx.st_snaps[i] if i >= 0 else {}
        sh = self.shake()
        self.cx += sh[0] / self.zoom
        self.cy += sh[1] / self.zoom

    # ---- state
    def get(self, k, d=None):
        v = self._st.get(k)
        return d if v is None else v[0]

    def since(self, k):
        v = self._st.get(k)
        return self.t - v[1] if v else 1e9

    # ---- fx
    def fx_events(self, name, window_s):
        out = []
        j = bisect.bisect_right(self.ctx.fx_t, self.t) - 1
        while j >= 0 and self.t - self.ctx.fx[j]["t"] <= window_s:
            e = self.ctx.fx[j]
            if e["name"] == name:
                out.append(e)
            j -= 1
        return out

    def fx_u(self, name, dur):
        ev = self.fx_events(name, dur)
        if not ev:
            return None, None
        e = ev[0]
        return (self.t - e["t"]) / dur, e["kw"]

    def last_fx_t(self, name):
        ev = self.fx_events(name, 5.0)
        return ev[0]["t"] if ev else 0.0

    def flash_level(self):
        lv = 0.0
        for e in self.fx_events("lightning", 1.2):
            u = self.t - e["t"]
            lv = max(lv, math.exp(-u * 7) + 0.6 * math.exp(-((u - 0.22) / 0.06) ** 2))
        return clamp(lv)

    def shake(self):
        dx = dy = 0.0
        for e in self.fx_events("shake", 1.2):
            u = self.t - e["t"]
            k = e["kw"].get("k", 1.0) * math.exp(-u * 4)
            dx += noise(self.t * 30, 3) * 14 * k
            dy += noise(self.t * 30, 4) * 10 * k
        return dx, dy

    def card(self, kind):
        """Latest card event of this kind (None if cleared/never)."""
        j = bisect.bisect_right(self.ctx.card_t, self.t) - 1
        while j >= 0:
            e = self.ctx.cards[j]
            if e["kind"] == kind:
                return e
            if e["kind"] == "none" and (not e["kw"].get("only") or e["kw"].get("only") == kind):
                return None
            j -= 1
        return None

    def say_now(self):
        j = bisect.bisect_right(self.ctx.say_t0, self.t) - 1
        if j >= 0:
            s = self.ctx.says[j]
            if s["t0"] <= self.t < s["t1"] + 0.25:
                return s
        return None

    # ---- camera
    def w2s(self, x, y):
        return (x - self.cx) * self.zoom + W / 2, (y - self.cy) * self.zoom + H / 2

    def apply_world(self, c):
        c.translate(W / 2, H / 2)
        c.scale(self.zoom, self.zoom)
        c.translate(-self.cx, -self.cy)

    def pos(self, who):
        tr = self.ctx.tracks.get(who)
        if tr is None or not tr.present[self.f]:
            return None
        stage = self.ctx.stages[self.si]
        x, z = float(tr.vals["x"][self.f]), float(tr.vals["z"][self.f])
        return stage.place(x, z)


# =================================================================== background cache


def _bg_images(ctx, st, variant):
    key = (st.name, variant)
    if key in ctx.cache:
        return ctx.cache[key]
    w, h = st.size
    surf = skia.Surface(int(w), int(h))
    c = surf.getCanvas()
    c.clear(skia.ColorTRANSPARENT)
    st.paint(c, variant)
    img = surf.makeImageSnapshot()
    bw, bh = int(w // 2), int(h // 2)
    s2 = skia.Surface(bw, bh)
    c2 = s2.getCanvas()
    p = skia.Paint()
    p.setImageFilter(skia.ImageFilters.Blur(5.0, 5.0, skia.TileMode.kClamp))
    c2.scale(0.5, 0.5)
    c2.drawImage(img, 0, 0, SAMPLING, p)
    blur = s2.makeImageSnapshot()
    ctx.cache[key] = (img, blur)
    return img, blur


# =================================================================== cast


def draw_cast(c, fr, only=None, skip=()):
    ctx = fr.ctx
    stage = ctx.stages[fr.si]
    items = []
    for who, tr in ctx.tracks.items():
        if not tr.present[fr.f] or who in skip or (only and who not in only):
            continue
        z = float(tr.vals["z"][fr.f])
        items.append((z, who, tr))
    items.sort(key=lambda a: (-a[0], a[1]))
    for z, who, tr in items:
        pose = acting.pose_for(who, tr, fr.f)
        x = float(tr.vals["x"][fr.f])
        y = float(tr.vals["y"][fr.f])
        X, Y, s = stage.place(x, z)
        pop = float(tr.vals["pop"][fr.f]) if "pop" in tr.vals else 1.0
        alpha = float(tr.vals["alpha"][fr.f]) if "alpha" in tr.vals else 1.0
        sc = s * (back_out(pop) if pop < 1 else 1.0)
        if sc <= 0.01 or alpha <= 0.01:
            continue
        hgt = acting.char_height(who)
        if fr.set.shadows:
            sw = hgt * (0.2 if who in acting.HUMANS else 0.36) * s
            if who == "drakon":
                sw = 260 * s
            c.drawOval(skia.Rect.MakeLTRB(X - sw, Y - sw * 0.13, X + sw, Y + sw * 0.13),
                       P("#000000", 0.2 * alpha * clamp(1 + y / 250), blur=max(1.0, sw * 0.12)))
        soft = fr.dof > 0.25 and fr.focus and who not in fr.focus
        if soft:
            bp = skia.Paint()
            sig = 2.0 + 5.0 * fr.dof
            bp.setImageFilter(skia.ImageFilters.Blur(sig, sig, skia.TileMode.kDecal))
            if alpha < 0.99:
                bp.setAlphaf(alpha)
            c.saveLayer(None, bp)
        elif alpha < 0.99:
            c.saveLayerAlpha(None, int(alpha * 255))
        c.save()
        c.translate(X, Y + y * s)
        spin = float(tr.vals["spin"][fr.f]) if "spin" in tr.vals else 1.0
        c.scale(sc * (spin if abs(spin) > 0.06 else 0.06), sc)
        if who in acting.HUMANS:
            rig.draw_human(c, who, pose, fr.t)
        else:
            critters.draw(c, who, pose, fr.t)
        c.restore()
        if soft or alpha < 0.99:
            c.restore()
        if pop < 1:
            fx.sparkles(c, fr.t, X, Y - hgt * s * 0.5, hgt * s * 0.7, n=18, a=(1 - pop), size=7)


# =================================================================== frame


def draw_frame(c, ctx, f):
    fr = Frame(ctx, f)
    st = fr.set
    c.clear(skia.Color(0, 0, 0, 255))
    if st.fixed:
        st.screen(c, fr)
    else:
        img, blur = _bg_images(ctx, st, st.variant(fr))
        c.save()
        fr.apply_world(c)
        c.drawImage(img, 0, 0, SAMPLING, None)
        if fr.dof > 0.02:
            c.save()
            c.scale(2, 2)
            p = skia.Paint()
            p.setAlphaf(min(1.0, fr.dof))
            c.drawImage(blur, 0, 0, SAMPLING, p)
            c.restore()
        c.restore()
    c.save()
    fr.apply_world(c)
    st.back(c, fr)
    draw_cast(c, fr)
    st.front(c, fr)
    c.restore()
    # lighting
    amb, strength, lights = st.lights(fr)
    sl = []
    for (wx, wy, r, h, k) in lights:
        sx, sy = fr.w2s(wx, wy)
        sl.append((sx, sy, r * fr.zoom, h, k))
    fx.light_pass(c, amb, sl, strength)
    if strength > 0.3:
        fx.bloom(c, sl, 0.22 * strength)
    st.post(c, fr)
    cards.draw(c, fr)
    fx.vignette(c, 0.26)
    # transitions at scene cuts
    sc = fr.scene
    u = fr.t - sc["t0"]
    tr = sc.get("trans", "cut")
    if tr == "fade" and u < 0.45:
        fx.flash(c, 1 - smooth(u / 0.45), "#0b1030")
    elif tr == "flash" and u < 0.45:
        fx.flash(c, 1 - smooth(u / 0.45), "#fff8e8")
    elif tr == "whip" and u < 0.25:
        fx.flash(c, 0.55 * (1 - u / 0.25), "#ffffff")
    nxt = ctx.tl["scenes"][fr.si + 1] if fr.si + 1 < len(ctx.tl["scenes"]) else None
    if nxt is not None:
        left = nxt["t0"] - fr.t
        if nxt.get("trans") == "fade" and left < 0.45:
            fx.flash(c, 1 - smooth(left / 0.45), "#0b1030")
        if nxt.get("trans") == "flash" and left < 0.2:
            fx.flash(c, 1 - smooth(left / 0.2), "#fff8e8")
    if fr.t < 0.25:
        fx.flash(c, 1 - fr.t / 0.25, "#000000")
    if ctx.tl["duration"] - fr.t < 1.0:
        fx.flash(c, 1 - (ctx.tl["duration"] - fr.t), "#000000")


# =================================================================== output


def load(build):
    tl = pickle.load(open(os.path.join(build, "timeline.pkl"), "rb"))
    anim = pickle.load(open(os.path.join(build, "anim.pkl"), "rb"))
    return Ctx(tl, anim["tracks"], anim["cam"])


def prepare(tl, build):
    """Bake acting + camera once; render workers load the result."""
    t0 = time.time()
    tracks = acting.bake(tl)
    stages = [sets.REG[s["set"]].stage for s in tl["scenes"]]
    cam = shots.plan(tl, tracks, stages)
    pickle.dump(dict(tracks=tracks, cam=cam), open(os.path.join(build, "anim.pkl"), "wb"))
    print(f"acting + camera baked in {time.time() - t0:.1f}s", flush=True)


def stills(build, times, out_dir, scale=1.0):
    from PIL import Image
    os.makedirs(out_dir, exist_ok=True)
    ctx = load(build)
    arr = np.zeros((H, W, 4), np.uint8)
    surf = skia.Surface(arr)
    c = surf.getCanvas()
    paths = []
    for t in times:
        draw_frame(c, ctx, int(round(t * FPS)))
        p = os.path.join(out_dir, f"still_{t:07.2f}.png")
        im = Image.fromarray(arr[:, :, :3].copy())
        if scale != 1.0:
            im = im.resize((int(W * scale), int(H * scale)))
        im.save(p)
        paths.append(p)
    return paths


def render_chunk(build, f0, f1, out):
    ctx = load(build)
    arr = np.zeros((H, W, 4), np.uint8)
    surf = skia.Surface(arr)
    c = surf.getCanvas()
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-tune", "animation",
           "-pix_fmt", "yuv420p", "-threads", "2", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(f0, f1):
        draw_frame(c, ctx, f)
        p.stdin.write(arr.tobytes())
        if (f - f0) % 480 == 0:
            print(f"  chunk {os.path.basename(out)}: frame {f - f0}/{f1 - f0}", flush=True)
    p.stdin.close()
    p.wait()


def _chunk_ok(path, frames):
    if not os.path.exists(path):
        return False
    r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                        "stream=nb_read_packets", "-of", "csv=p=0", path], capture_output=True, text=True)
    try:
        return int(r.stdout.strip()) == frames
    except ValueError:
        return False


def render_video(tl, build, workers=4, preview=None, resume=False):
    total = int(tl["duration"] * FPS)
    f_start, f_end = 0, total
    if preview:
        f_start = int(preview[0] * FPS)
        f_end = min(total, f_start + int(preview[1] * FPS))
    n = f_end - f_start
    k = max(1, workers * 3) if n > 2400 else workers
    bounds = [f_start + n * i // k for i in range(k + 1)]
    tag = "p" if preview else "c"
    chunks = [os.path.join(build, f"{tag}chunk_{i:02d}.mp4") for i in range(k)]
    if not resume:
        for ch in chunks:
            if os.path.exists(ch):
                os.remove(ch)
    procs, queue = [], [i for i in range(k) if not _chunk_ok(chunks[i], bounds[i + 1] - bounds[i])]
    t0 = time.time()
    while queue or procs:
        while queue and len(procs) < workers:
            i = queue.pop(0)
            procs.append(subprocess.Popen([sys.executable, os.path.abspath(__file__), "--chunk", build,
                                           str(bounds[i]), str(bounds[i + 1]), chunks[i]]))
        for p in list(procs):
            if p.poll() is not None:
                if p.returncode:
                    raise RuntimeError("render worker failed")
                procs.remove(p)
        time.sleep(0.5)
    print(f"rendered {n} frames in {time.time() - t0:.0f}s", flush=True)
    lst = os.path.join(build, "chunks.txt")
    with open(lst, "w") as f:
        for ch in chunks:
            f.write(f"file '{ch}'\n")
    video = os.path.join(build, "video_preview.mp4" if preview else "video.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", video],
                   check=True)
    audio = os.path.join(build, "audio.wav")
    subs = os.path.join(build, "subtitles.srt")
    m = tl["meta"]
    name = f"{m['code']}_{m['title'].replace(' ', '_')}" + ("_preview" if preview else "")
    out = os.path.join(build, name + ".mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", video]
    if os.path.exists(audio):
        if preview:
            cmd += ["-ss", str(f_start / FPS), "-t", str(n / FPS)]
        cmd += ["-i", audio]
        if not preview and os.path.exists(subs):
            cmd += ["-i", subs, "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:s", "mov_text",
                    "-metadata:s:s:0", "language=eng"]
        else:
            cmd += ["-map", "0:v", "-map", "1:a"]
        cmd += ["-c:a", "aac", "-b:a", "160k"]
    cmd += ["-c:v", "copy", "-t", f"{n / FPS:.3f}", "-movflags", "+faststart",
            "-metadata", f"title=The Alpha & Omega Map — {m['code']}: {m['title']}", out]
    subprocess.run(cmd, check=True)
    return out


if __name__ == "__main__":
    if sys.argv[1] == "--chunk":
        render_chunk(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5])
