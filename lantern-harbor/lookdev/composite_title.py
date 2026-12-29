"""Composite the rendered title frames into the 'Salt and Light' song video.

python3 lookdev/composite_title.py <frames_dir> <out.mp4> [--episode]

Adds, per the brand spec (02_CHANNEL_AND_BRAND.md):
- sing-along lyrics synced to the melody (sung syllables fill gold; echo lines are for everyone),
- the burned-in watermark top-right (song-video version only; --episode leaves it off, as the
  main title inside an episode carries no watermark),
- the Pinch & Lumi logo landing on the final "(Salt and light!)".
Then muxes the TV-edit audio.
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
sys.path.insert(0, os.path.join(ROOT, "songs"))
sys.path.insert(0, os.path.join(ROOT, "brand"))
from songbook import THEME  # noqa: E402
import make_brand as B  # noqa: E402

frames_dir, out = sys.argv[1], sys.argv[2]
EPISODE = "--episode" in sys.argv
FPS = 24
timing = json.load(open(os.path.join(ROOT, "songs", "out", "salt-and-light-tv.timing.json")))
SPB = timing["sec_per_beat"]
CH0 = [t for t, s, i in timing["sections"] if s == "chorus" and i == 0][0]
TAG = [t for t, s, i in timing["sections"] if s == "tag"][0]
BAR = 4 * SPB

# ------------------------------------------------------------------ syllables with times
bars = [b for label, bs in THEME["sections"] for b in bs]
chorus = bars[9:]
syl = []  # [text, start, dur, echo, joins_next]
echo = False
syl.append(["You're", CH0 - SPB, SPB * 0.5, False, False])
syl.append(["the", CH0 - SPB * 0.5, SPB * 0.5, False, False])
for i, bar in enumerate(chorus):
    pos = CH0 + i * BAR
    for tok in bar.split():
        text, pitch, beats = tok.rsplit(":", 2)
        d = float(beats) * SPB
        if pitch != "r":
            if text.startswith("("):
                echo = True
            joins = text.endswith("-")
            syl.append([text.rstrip("-"), pos, d, echo, joins])
            if text.endswith(")") or text.endswith(")!"):
                echo = False
        pos += d

# line breaks: a new line starts at an echo, at each "You're", and at these words
starts = [k for k, s in enumerate(syl)
          if k == 0 or s[0].startswith("(") or s[0] in ("You're", "Don't", "Lift", "till", "our")]
lines = []
for a, b in zip(starts, starts[1:] + [len(syl)]):
    lines.append(syl[a:b])
lines = [ln for ln in lines if ln]
# the final echo is the logo moment, not a lyric line
lines = [ln for ln in lines if not (ln[0][1] >= TAG - 0.01)]


def line_text(ln):
    words, cur = [], ""
    for s in ln:
        cur += s[0]
        if not s[4]:
            words.append(cur)
            cur = ""
    if cur:
        words.append(cur)
    return " ".join(w.strip("()") for w in words)


for ln in lines:
    print(f"{ln[0][1]:6.2f}  {'(all) ' if ln[0][3] else ''}{line_text(ln)}")

# ------------------------------------------------------------------ drawing
frames = sorted(f for f in os.listdir(frames_dir) if f.startswith("f") and f.endswith(".png"))
W, H = Image.open(os.path.join(frames_dir, frames[0])).size
F_LYRIC = ImageFont.truetype(B.NUNITO, int(H * 0.072))
F_ECHO = ImageFont.truetype(B.FREDOKA, int(H * 0.082))
wm = B.watermark("/tmp/_wm.png", 256) if not EPISODE else None
title = Image.open(os.path.join(ROOT, "brand", "pinch-and-lumi-title.png")).convert("RGBA")
tw = int(W * 0.62)
title = title.resize((tw, int(title.height * tw / title.width)), Image.LANCZOS)
title_glow = title.filter(ImageFilter.GaussianBlur(18))
F_SMALL = ImageFont.truetype(B.FREDOKA, int(H * 0.045))


def current_line(t):
    for i, ln in enumerate(lines):
        st = ln[0][1] - 0.45
        nxt = lines[i + 1][0][1] - 0.45 if i + 1 < len(lines) else TAG - 0.1
        en = min(nxt, ln[-1][1] + ln[-1][2] + 0.9)
        if st <= t < en:
            return ln
    return None


def draw_line(img, ln, t):
    d = ImageDraw.Draw(img)
    is_echo = ln[0][3]
    fnt = F_ECHO if is_echo else F_LYRIC
    # tokens (syllable groups to words with spaces)
    toks = []
    for k, s in enumerate(ln):
        txt = s[0].strip("()")
        if not s[4] and k < len(ln) - 1:
            txt += " "
        toks.append((txt, s[1], s[2]))
    full = "".join(x[0] for x in toks)
    total = d.textlength(full, font=fnt)
    x = (W - total) / 2
    y = H * 0.885
    base = (255, 255, 255) if not is_echo else (255, 236, 200)
    fill = B.GOLD if not is_echo else (255, 140, 50)
    sw = max(3, int(H * 0.008))
    for txt, st, du in toks:
        w = d.textlength(txt, font=fnt)
        d.text((x, y), txt, font=fnt, fill=base, anchor="ls", stroke_width=sw, stroke_fill=(20, 18, 50))
        prog = min(1.0, max(0.0, (t - st) / max(0.12, min(du, 0.35))))
        if prog > 0:
            # gold fill wipes across the syllable as it is sung
            layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
            ImageDraw.Draw(layer).text((x, y), txt, font=fnt, fill=fill, anchor="ls", stroke_width=sw, stroke_fill=(20, 18, 50))
            mask = Image.new("L", img.size, 0)
            ImageDraw.Draw(mask).rectangle([x - sw, 0, x + (w + sw) * prog, H], fill=255)
            img.paste(layer, (0, 0), Image.composite(layer, Image.new("RGBA", img.size, (0, 0, 0, 0)), mask))
        x += w
    if is_echo:
        chip = "everyone!"
        cw = d.textlength(chip, font=F_SMALL)
        cx, cy = W / 2, H * 0.885 - H * 0.1
        d.rounded_rectangle([cx - cw / 2 - 14, cy - H * 0.035, cx + cw / 2 + 14, cy + H * 0.025], radius=12, fill=(31, 111, 120, 220))
        d.text((cx, cy + H * 0.012), chip, font=F_SMALL, fill=(255, 255, 255), anchor="ms")


def draw_logo(img, t):
    age = t - TAG
    if age < 0:
        return
    k = min(1.0, age / 0.35)
    s = 0.55 + 0.5 * k - 0.05 * max(0.0, min(1.0, (age - 0.35) / 0.2))  # pop: 0.55 -> 1.05 -> 1.0
    a = min(1.0, age / 0.2)
    tw2, th2 = int(title.width * s), int(title.height * s)
    if tw2 < 4:
        return
    g = title_glow.resize((tw2, th2), Image.LANCZOS)
    tt = title.resize((tw2, th2), Image.LANCZOS)
    if a < 1:
        for im_ in (g, tt):
            im_.putalpha(im_.getchannel("A").point(lambda v: int(v * a)))
    x, y = (W - tw2) // 2, int(H * 0.42 - th2 / 2)
    img.alpha_composite(g, (x, y))
    img.alpha_composite(tt, (x, y))
    if age > 0.6:
        a2 = min(1.0, (age - 0.6) / 0.4)
        d = ImageDraw.Draw(img)
        d.text((W / 2, H * 0.8), "Lantern Harbor", font=F_SMALL, fill=B.GOLD + (int(255 * a2),), anchor="ms", stroke_width=3, stroke_fill=(20, 18, 50, int(255 * a2)))


audio = os.path.join(ROOT, "songs", "out", "salt-and-light-tv.mp3")
cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
       "-i", audio, "-af", "apad", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]
STILLS = [float(x) for x in sys.argv[sys.argv.index("--stills") + 1].split(",")] if "--stills" in sys.argv else None
if STILLS:
    for t in STILLS:
        img = Image.open(os.path.join(frames_dir, frames[int(round(t * FPS))])).convert("RGBA")
        ln = current_line(t)
        if ln:
            draw_line(img, ln, t)
        draw_logo(img, t)
        if wm is not None and t < TAG:
            img = B.apply_watermark(img, wm)
        img.convert("RGB").save(out.replace(".mp4", f"_{t:05.2f}.png"))
    sys.exit(0)
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for n, f in enumerate(frames):
    t = n / FPS
    img = Image.open(os.path.join(frames_dir, f)).convert("RGBA")
    ln = current_line(t)
    if ln:
        draw_line(img, ln, t)
    draw_logo(img, t)
    if wm is not None and t < TAG:
        img = B.apply_watermark(img, wm)
    proc.stdin.write(img.convert("RGB").tobytes())
    if n % 100 == 0:
        print("frame", n, "/", len(frames))
proc.stdin.close()
proc.wait()
print("WROTE", out)
