"""YouTube thumbnail for S01E01, concept B ("DRAGON?!"): the strongest hook in the episode.

Two true plates from Act One rendered at 2560x1440 by web/js/episode/s01e01_thumb1.js:
  * the window in the blackout, Drakon's eye glowing through the rain (121.3 s);
  * Grace crying "THERE'S A DRAGON IN THE WINDOW!" (123.75 s), rendered on flat green and keyed out here, mirrored so
    she looks across the frame at the eye.
One word in Luckiest Guy, the brand corner bottom-left, the bottom-right kept clear for YouTube's time badge.

Usage: python3 audio/thumbnail_dragon.py <window.jpg> <grace_green.jpg> <out.jpg>
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

from thumbnail import NIGHT, LIGHT_GOLD, W, H, outlined, brand_corner


def window_plate(path):
    im = Image.open(path).convert('RGB')
    s = im.width / 2560
    # the eye sits about a third of the way in from the left, high enough to clear the brand corner
    box = (339 * s, 134 * s, 2259 * s, 1214 * s)
    a = np.asarray(im.crop(tuple(int(v) for v in box)).resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    # night: deeper and bluer, with the eye's gold spilling into the rain around it
    a = a * np.array([0.78, 0.8, 1.0]) * 0.92
    glow = np.exp(-(((xx - 0.33) / 0.2) ** 2 + ((yy - 0.45) / 0.26) ** 2))[..., None]
    a = a + glow * np.array([0.34, 0.27, 0.02])
    lum = a.mean(axis=2, keepdims=True)
    a = lum + (a - lum) * 1.25
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')


def keyed(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)                      # how green a pixel is beyond its other channels
    alpha = np.clip(1 - (spill - 0.08) / 0.18, 0, 1)
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 0.02)  # despill the edges
    out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    m = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out.putalpha(m)
    return out.transpose(Image.FLIP_LEFT_RIGHT)


def grace_layer(path):
    g = keyed(path)
    bb = g.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    g = g.crop(bb)
    # her head and shoulders fill most of the height, anchored to the bottom-right
    scale = (H * 0.95) / g.height
    g = g.resize((int(g.width * scale), int(g.height * scale)), Image.LANCZOS)
    arr = np.asarray(g).astype(np.float32) / 255
    al = arr[..., 3]
    # the eye's gold on the side of her face that turns toward it, and a cool edge on the far side
    h, w = al.shape
    xx = np.linspace(0, 1, w)[None, :]
    edge = al - np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
    edge = np.clip(edge * 3.0, 0, 1)
    warm = edge * np.clip(1.2 - xx * 1.6, 0, 1)
    rgb = arr[..., :3] * 1.06 + warm[..., None] * np.array([0.55, 0.42, 0.05])
    rgb = rgb + (1 - xx[..., None]) * 0.05 * np.array([1.0, 0.8, 0.2])
    arr[..., :3] = np.clip(rgb, 0, 1)
    g = Image.fromarray((arr * 255).astype(np.uint8))
    # a soft white stroke so she separates from the night
    st = g.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
    stroke = Image.new('RGBA', g.size, (255, 248, 225, 0)); stroke.putalpha(st.point(lambda v: int(v * 0.9)))
    pad = Image.new('RGBA', g.size, (0, 0, 0, 0)); pad.alpha_composite(stroke); pad.alpha_composite(g)
    return pad


def main(win, grace, out):
    base = window_plate(win)
    g = grace_layer(grace)
    base.alpha_composite(g, (W - g.width + int(g.width * 0.06), H - g.height + 40))
    outlined(base, (30, 18), 'DRAGON?!', 178, LIGHT_GOLD, NIGHT, 16, rot=5)
    brand_corner(base)
    base.convert('RGB').save(out, quality=92)
    base.convert('RGB').resize((160, 90), Image.LANCZOS).save(out.replace('.jpg', '_160.png'))
    print('wrote', out)


if __name__ == '__main__':
    main(*sys.argv[1:4])
