#!/usr/bin/env python3
"""Vertical Shorts (1080x1920) cut from an episode's own timeline.

    python3 shorts.py build/pilot ../pilot/shorts.json [--only 1,3] [--workers 3]

The frames are rendered again from the film's timeline without the burned-in captions, watermark and
letterbox, then laid out for a phone:
  * a title band on top and the brand band below the picture;
  * a 3:4 window of the film that follows whoever is speaking (cards and empty landscapes are shown whole
    over a soft blurred fill);
  * big captions inside the Shorts safe area (clear of the bottom text and the side buttons);
  * the film's verse panels and count-along numbers, set again for portrait;
  * a closing tag over the frozen last frame, with music only: "watch the full story" and the thumbnail.

Segments are named by the words spoken in them (first and last caption), so a re-timed episode needs no
new numbers.  A phrase that starts with "=" must be the whole caption.
"""
import argparse
import json
import math
import os
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import partial

import numpy as np
from PIL import Image, ImageFilter
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
COMP = os.path.join(HERE, "comp")
SW, SH, VY, VH = 1080, 1920, 240, 1440        # phone canvas; the picture fills y = 240 .. 1680
FW, FH, FPS = 1920, 1080, 24                  # the film
CW = 810                                      # a 3:4 window of the film (810 x 1080), scaled to 1080 x 1440
WW, WH = 1440, 810                            # a 4:3 window (1440 x 1080) for wide views, shown 1080 x 810
CAP_Y = 1290                                  # caption centre
VERSE_Y = VY + 36
BIG_Y = VY + 330
HOLD = 2.4                                    # closing tag, seconds
CARD_VIEW = (960, 450, 1040)                  # verse cards: heading, verse and reference, a little larger than in the film


# ------------------------------------------------------------------ captions
def read_srt(path):
    def ts(s):
        h, m, r = s.split(":")
        s, ms = r.split(",")
        return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000
    cues = []
    for block in open(path, encoding="utf-8").read().strip().split("\n\n"):
        L = block.split("\n")
        a, z = L[1].split(" --> ")
        cues.append(dict(t0=ts(a), t1=ts(z), text="\n".join(L[2:])))
    return cues


def norm(s):
    return re.sub(r"[^\u0900-\u0963\u0966-\u097F]", "", s)


def find(cues, phrase, start=0):
    exact = phrase.startswith("=")
    p = norm(phrase.lstrip("="))
    for i in range(start, len(cues)):
        c = norm(cues[i]["text"])
        if (c == p) if exact else (p in c):
            return i
    raise SystemExit(f"phrase not found in captions: {phrase}")


def phone_cues(cues):
    """Phone captions are narrower: a two-line film cue becomes two cues, timed by length."""
    out = []
    for c in cues:
        parts = c["text"].split("\n") if len(c["text"]) > 40 else [c["text"].replace("\n", " ")]
        total = sum(len(p) for p in parts)
        t = c["t0"]
        for p in parts:
            te = t + (c["t1"] - c["t0"]) * len(p) / total
            out.append(dict(t0=t, t1=te, text=p))
            t = te
    return out


# ------------------------------------------------------------------ framing
def view_box(cx, cy=FH / 2, w=WW):
    """A 4:3 window of the film (left, top, width) centred near (cx, cy), kept inside the frame."""
    h = w * 0.75
    return (min(max(cx - w / 2, 0), FW - w), min(max(cy - h / 2, 0), FH - h), w)


def settle_edges(shots, segs):
    """Each segment opens and closes on a whole shot.  A cut in the first second moves to the segment's
    start, a dissolve under the start becomes a plain start, and a cut in the last 0.75 s moves to the end,
    so a Short never opens in the middle of a dissolve or flashes a shot for a few frames."""
    for f0, f1 in segs:
        s, e = f0 / FPS, f1 / FPS
        for i in range(1, len(shots)):
            a, b = shots[i - 1], shots[i]
            tr = b.get("trans") or {}
            dur = tr.get("dur", 0) if tr.get("type") not in (None, "cut") else 0
            if s < b["t0"] < s + 1.0 and a["t0"] < s:
                a["t1"] = b["t0"] = s
                b["trans"] = None
            elif b["t0"] <= s < b["t0"] + dur:
                b["trans"] = None
            if e - 0.75 < b["t0"] < e and b["t1"] > e:
                a["t1"] = b["t0"] = e
                b["trans"] = None
    return shots


def focus(row):
    acts = row["actors"]
    if row["talk"] in acts:
        return acts[row["talk"]][0]
    items = sorted(acts.values(), key=lambda v: -v[1])
    c, w = items[0]
    l, r = c - w / 2, c + w / 2
    for c2, w2 in items[1:]:
        nl, nr = min(l, c2 - w2 / 2), max(r, c2 + w2 / 2)
        if nr - nl <= CW:
            l, r = nl, nr
    return (l + r) / 2


def crop_path(rows, views=()):
    """Per frame: ('fit', None) for cards and empty landscapes, ('wide', left edge) inside a wide view, else
    ('crop', left edge of the 3:4 window).  The window jumps at cuts, eases toward a new speaker (0.3 s time
    constant) and ignores small shifts.  views: [(t0, t1, box)] film moments shown through a 4:3 window
    (see view_box); verse cards always are, so their words are read large."""
    by_shot = {}
    for r in rows:
        by_shot.setdefault(r["shot"], []).append(r)
    fit = {s: rs[0]["card"] or sum(1 for r in rs if r["actors"]) < 0.5 * len(rs) for s, rs in by_shot.items()}
    out, cur, prev = [], None, None
    k = 1 - math.exp(-1 / (FPS * 0.3))
    for r in rows:
        wv = next((v for v in views if v[0] <= r["t"] < v[1]), None)
        if wv:
            out.append(("wide", wv[2]))
            prev = None
            continue
        if r["card"] == "verse":
            out.append(("wide", view_box(*CARD_VIEW)))
            prev = r["shot"]
            continue
        if fit[r["shot"]] or not r["actors"]:
            out.append(("fit", None))
            prev = r["shot"]
            continue
        tgt = focus(r)
        if r["shot"] != prev or cur is None:
            cur = tgt
        elif abs(tgt - cur) > 110:
            cur += (tgt - cur) * k
        prev = r["shot"]
        out.append(("crop", min(max(cur - CW / 2, 0), FW - CW)))
    return out


# ------------------------------------------------------------------ overlays
def load_rgba(p):
    return Image.open(p).convert("RGBA")


def paste(canvas, img, x, y, alpha=1.0):
    if alpha <= 0:
        return
    if alpha < 1:
        a = img.getchannel("A").point(lambda v: int(v * alpha))
        canvas.paste(img, (int(x), int(y)), a)
    else:
        canvas.paste(img, (int(x), int(y)), img)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    return 1 - (1 - clamp(x)) ** 3


# ------------------------------------------------------------------ one short
def make_short(sh, build, spec, work, out_dir):
    sid = sh["id"]
    wd = os.path.join(work, sid)
    os.makedirs(wd, exist_ok=True)
    tl = json.load(open(os.path.join(build, "timeline.json")))
    cues = read_srt(os.path.join(build, "captions_hi.srt"))

    # segments in film time, snapped to frames
    segs = []
    for g in sh["segments"]:
        i = find(cues, g["from"])
        j = find(cues, g.get("to", g["from"]), i)
        t0 = cues[i]["t0"] - g.get("pre", 0.3)
        t1 = cues[j]["t1"] + g.get("post", 0.4)
        segs.append((round(t0 * FPS), round(t1 * FPS)))
    ranges = [[f0 / FPS, (f1 - 1) / FPS] for f0, f1 in segs]
    views = []
    for v in sh.get("views", []):
        i = find(cues, v["from"])
        j = find(cues, v.get("to", v["from"]), i)
        views.append((cues[i]["t0"] - 0.35, cues[j]["t1"] + 0.35, view_box(v["cx"], v.get("cy", FH / 2), v.get("w", WW))))
    json.dump(ranges, open(os.path.join(wd, "ranges.json"), "w"))

    # a clean copy of the timeline: no burned-in captions, watermark or letterbox; whole shots at the edges
    clean = dict(tl, captions=[], noWatermark=True, fx=[f for f in tl.get("fx", []) if f["kind"] != "letterbox"],
                 shots=settle_edges(json.loads(json.dumps(tl["shots"])), segs))
    clean_path = os.path.join(wd, "timeline_clean.json")
    json.dump(clean, open(clean_path, "w"))
    subprocess.run(["node", os.path.join(COMP, "track.js"), clean_path,
                    os.path.join(wd, "ranges.json"), os.path.join(wd, "track.json"), str(FPS)], check=True, stdout=subprocess.DEVNULL)
    rows = json.load(open(os.path.join(wd, "track.json")))

    # where each film moment lands in the short
    offs, acc = [], 0.0
    for f0, f1 in segs:
        offs.append(acc)
        acc += (f1 - f0) / FPS
    body = acc
    total = body + HOLD

    def to_short(t):
        for (f0, f1), o in zip(segs, offs):
            if f0 / FPS <= t < f1 / FPS:
                return o + t - f0 / FPS
        return None

    # stills: frame, captions, verse panels, big numbers, end tag
    verses = [c for c in tl["captions"] if c["kind"] == "verse"]
    bigs = [c for c in tl["captions"] if c["kind"] == "big"]
    items, timed = [], []
    items.append(dict(kind="frame", out=os.path.join(wd, "frame.png"), series=f"{spec['series']} · कहानी {spec['episode_no']}",
                      title=sh["title"], channel=spec["channel"], sub=spec["channel_descriptor"]))
    items.append(dict(kind="end", out=os.path.join(wd, "end.png"), thumb=spec["thumb"], line1="पूरी कहानी देखें",
                      title=spec["episode_title"], line3=f"{spec['channel']} · {spec['bible_ref']}"))

    def clip(a, b):
        """film interval -> list of short intervals"""
        res = []
        for (f0, f1), o in zip(segs, offs):
            s0, s1 = max(a, f0 / FPS), min(b, f1 / FPS)
            if s1 > s0 + 0.05:
                res.append((o + s0 - f0 / FPS, o + s1 - f0 / FPS))
        return res

    for n, v in enumerate(verses):
        for a, b in clip(v["t0"], v["t1"]):
            p = os.path.join(wd, f"verse{n}.png")
            items.append(dict(kind="verse", out=p, text=v["text"], ref=v.get("ref")))
            timed.append(("verse", p, a, b))
    for n, g in enumerate(bigs):
        for a, b in clip(g["t0"], g["t1"]):
            p = os.path.join(wd, f"big{n}.png")
            items.append(dict(kind="big", out=p, text=g["text"], sub=g.get("sub"), color=g.get("color")))
            timed.append(("big", p, a, b, g["t0"], g["t1"]))
    verse_spans = [(v["t0"], v["t1"]) for v in verses]
    verse_spans += [(s["t0"], s["t1"]) for s in clean["shots"] if (s.get("card") or {}).get("type") == "verse"]
    for n, c in enumerate(phone_cues(cues)):
        if any(min(c["t1"], b) - max(c["t0"], a) > 0.5 * (c["t1"] - c["t0"]) for a, b in verse_spans):
            continue                                  # a verse panel or verse card already shows these words
        for a, b in clip(c["t0"], c["t1"]):
            p = os.path.join(wd, f"cap{n}.png")
            items.append(dict(kind="cap", out=p, text=c["text"]))
            timed.append(("cap", p, a, b))
    json.dump(items, open(os.path.join(wd, "items.json"), "w"), ensure_ascii=False)
    subprocess.run(["node", os.path.join(COMP, "short_assets.js"), os.path.join(wd, "items.json")], check=True, stdout=subprocess.DEVNULL)
    frame_bg = Image.open(os.path.join(wd, "frame.png")).convert("RGB")
    end_img = load_rgba(os.path.join(wd, "end.png"))
    stills = {t[1]: load_rgba(t[1]) for t in timed}

    vid = os.path.join(wd, "video.mp4")
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{SW}x{SH}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                            "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    path = crop_path(rows, views)
    fi = 0
    last = None
    nbytes = FW * FH * 4
    for (f0, f1), o in zip(segs, offs):
        rnd = subprocess.Popen(["node", os.path.join(COMP, "render.js"), clean_path, str(f0), str(f1)], stdout=subprocess.PIPE)
        for fr in range(f0, f1):
            buf = rnd.stdout.read(nbytes)
            if len(buf) < nbytes:
                raise SystemExit(f"{sid}: renderer stopped at frame {fr}")
            im = Image.frombuffer("RGBA", (FW, FH), buf, "raw", "RGBA", 0, 1).convert("RGB")
            mode, x = path[fi] if fi < len(path) else ("fit", None)
            canvas = frame_bg.copy()
            if mode == "crop":
                canvas.paste(im.resize((SW, VH), Image.BILINEAR, box=(x, 0, x + CW, FH)), (0, VY))
            else:
                cx = (FW / 2) if mode == "fit" else x[0] + x[2] / 2
                fx0 = min(max(cx - CW / 2, 0), FW - CW)
                fill = im.resize((SW // 6, VH // 6), Image.BILINEAR, box=(fx0, 0, fx0 + CW, FH))
                fill = fill.filter(ImageFilter.GaussianBlur(4)).resize((SW, VH), Image.BILINEAR).point(lambda v: int(v * 0.5))
                if mode == "fit":
                    fh = SW * FH // FW
                    fill.paste(im.resize((SW, fh), Image.BILINEAR), (0, (VH - fh) // 2))
                else:
                    x0, y0, w = x
                    fill.paste(im.resize((SW, WH), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + w * 0.75)), (0, (VH - WH) // 2))
                canvas.paste(fill, (0, VY))
            ts = o + (fr - f0) / FPS
            for t in timed:
                kind, p, a, b = t[:4]
                if not (a <= ts < b):
                    continue
                img = stills[p]
                if kind == "cap":
                    paste(canvas, img, 0, CAP_Y - img.height // 2)
                elif kind == "verse":
                    al = clamp((ts - a) / 0.35) * clamp((b - ts) / 0.35)
                    paste(canvas, img, (SW - img.width) // 2, VERSE_Y, al)
                else:
                    g0, g1 = t[4], t[5]
                    u = (fr / FPS - g0) / max(0.01, g1 - g0)
                    kk = ease_out(u / 0.18) * (1 + 0.25 * max(0, 1 - u / 0.25))
                    al = clamp((1 - u) / 0.2)
                    if kk > 0.02:
                        sm = img.resize((max(1, int(img.width * kk)), max(1, int(img.height * kk))), Image.BILINEAR)
                        by = BIG_Y if mode == "crop" else VY + 165
                        paste(canvas, sm, SW // 2 - sm.width // 2, by - sm.height // 2, al)
            enc.stdin.write(canvas.tobytes())
            last = canvas
            fi += 1
        rnd.stdout.close()
        rnd.wait()
    # closing tag over the frozen last frame
    nh = round(HOLD * FPS)
    for k in range(nh):
        c = last.copy()
        paste(c, end_img, 0, VY, ease_out(k / (0.35 * FPS)))
        enc.stdin.write(c.tobytes())
    enc.stdin.close()
    enc.wait()

    # sound: the film's mix for the story, then music only under the closing tag
    sr, mix = wavfile.read(os.path.join(build, "mix.wav"), mmap=True)
    _, mus = wavfile.read(os.path.join(build, "stems", "songs_music_fx.wav"), mmap=True)
    scale = 1.0 / 32768 if mix.dtype == np.int16 else 1.0
    parts = []
    fade = int(0.025 * sr)
    ramp = np.linspace(0, 1, fade)[:, None]
    for f0, f1 in segs:
        a = mix[int(f0 / FPS * sr):int(f1 / FPS * sr)].astype(np.float32) * scale
        a[:fade] *= ramp
        a[-fade:] *= ramp[::-1]
        parts.append(a)
    t_end = segs[-1][1] / FPS
    tail = mus[int(t_end * sr):int((t_end + HOLD) * sr)].astype(np.float32) * scale * 1.5
    x = int(0.15 * sr)
    tail[:x] *= np.linspace(0, 1, x)[:, None]
    parts[-1][-x:] *= np.linspace(1, 0, x)[:, None]
    tail[-int(1.2 * sr):] *= np.linspace(1, 0, int(1.2 * sr))[:, None]
    audio = np.concatenate(parts + [tail])
    wav = os.path.join(wd, "audio.wav")
    wavfile.write(wav, sr, (np.clip(audio, -1, 1) * 32767).astype(np.int16))
    out = os.path.join(out_dir, f"{sid}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    print(f"{sid}: {total:.1f} s -> {out}", flush=True)
    return dict(id=sid, title=sh["title"], seconds=round(total, 1),
                film_ranges=[[round(f0 / FPS, 2), round(f1 / FPS, 2)] for f0, f1 in segs])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("build")
    ap.add_argument("spec")
    ap.add_argument("--only", default=None)
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    spec = json.load(open(a.spec))
    brand = json.load(open(os.path.join(os.path.dirname(os.path.abspath(a.spec)), "brand.json")))
    spec = {**brand, **spec}
    spec["thumb"] = os.path.join(os.path.abspath(a.build), "thumbs", brand["thumbnail"])
    out_dir = a.out or os.path.join(a.build, "shorts")
    work = os.path.join(a.build, "shorts_work")
    os.makedirs(out_dir, exist_ok=True)
    pick = [s for n, s in enumerate(spec["shorts"], 1) if not a.only or str(n) in a.only.split(",")]
    with ProcessPoolExecutor(a.workers) as ex:
        res = list(ex.map(partial(make_short, build=a.build, spec=spec, work=work, out_dir=out_dir), pick))
    json.dump(res, open(os.path.join(out_dir, "shorts.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
