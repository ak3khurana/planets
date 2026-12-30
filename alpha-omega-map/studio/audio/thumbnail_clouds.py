"""YouTube thumbnail for S01E02 ("100 ELEPHANTS?!"): the Lab's big fact, that the water in one puffy cloud weighs
about as much as a hundred elephants (true: roughly 500 tonnes in a cumulus a kilometre across).

Plates from the Lab rendered at 2560x1440 on flat green by web/js/episode/s01e02_thumb.js: Grace's surprise as
Eternity says it (60.7 s), and Eb the elephant (62.6 s), who is set in a puffy cloud with rain falling out of it.
The sky and the cloud are drawn here in the brand colours.

Usage: python3 audio/thumbnail_clouds.py <grace_green.jpg> <eb_green.jpg> <out.jpg>
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from thumbnail import NIGHT, LIGHT_GOLD, W, H, outlined, brand_corner
from thumbnail_dragon import keyed

rng = np.random.default_rng(3)


def sky():
    yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    top, bot = np.array([0.16, 0.45, 0.86]), np.array([0.62, 0.84, 1.0])
    a = top * (1 - yy[..., None]) + bot * yy[..., None]
    sun = np.exp(-(((xx - 0.78) / 0.32) ** 2 + ((yy - 0.1) / 0.3) ** 2))[..., None]
    a = a + sun * np.array([0.35, 0.3, 0.12])
    # soft rays from the sun behind the cloud
    ang = np.arctan2(yy - 0.1, xx - 0.78)
    rays = (0.5 + 0.5 * np.cos(ang * 14)) ** 6 * np.exp(-np.hypot(xx - 0.78, yy - 0.1) / 0.6)
    a = a + rays[..., None] * 0.08
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')


def cloud(size, puffs, shade=True):
    """a puffy cumulus: white circles, a cool grey belly and a bright top, softened"""
    w, h = size
    m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
    for cx, cy, r in puffs:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(3))
    yy = np.linspace(0, 1, h)[:, None] * np.ones((1, w))
    tone = np.ones((h, w, 3))
    if shade:
        tone = tone * (1 - 0.26 * np.clip((yy - 0.35) / 0.65, 0, 1))[..., None] * np.array([0.93, 0.96, 1.0])
    # each puff a little lighter on top
    hl = Image.new('L', size, 0); dh = ImageDraw.Draw(hl)
    for cx, cy, r in puffs:
        dh.ellipse([cx - r * 0.75, cy - r * 0.95, cx + r * 0.55, cy + r * 0.25], fill=60)
    hl = np.asarray(hl.filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255
    rgb = np.clip(tone + hl[..., None] * 0.6, 0, 1)
    img = Image.fromarray((rgb * 255).astype(np.uint8)).convert('RGBA'); img.putalpha(m)
    return img


def main(grace, eb, out):
    base = sky()
    # the cloud, its back half behind Eb
    CX, CY = 880, 470
    back = [(CX - 250, CY + 40, 120), (CX - 120, CY - 40, 150), (CX + 40, CY - 80, 170), (CX + 200, CY - 20, 140), (CX + 300, CY + 50, 110)]
    front = [(CX - 300, CY + 120, 105), (CX - 170, CY + 140, 125), (CX - 20, CY + 150, 135), (CX + 140, CY + 145, 125), (CX + 290, CY + 125, 105), (CX + 380, CY + 110, 80)]
    base.alpha_composite(cloud((W, H), back))
    # rain falling out of the cloud: this is the water above
    d = ImageDraw.Draw(base)
    for _ in range(45):
        x = rng.uniform(CX - 300, CX + 380); y = rng.uniform(CY + 200, H + 20); L = rng.uniform(16, 30)
        d.line([(x, y), (x - 3, y + L)], fill=(255, 255, 255, int(rng.uniform(120, 200))), width=4)
    # Eb sits in the cloud
    e = keyed(eb).transpose(Image.FLIP_LEFT_RIGHT)       # keyed() mirrors; Eb faces us either way, keep the plate's sense
    bb = e.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); e = e.crop(bb)
    s = 470 / e.height; e = e.resize((int(e.width * s), int(e.height * s)), Image.LANCZOS)
    base.alpha_composite(e, (CX - e.width // 2 + 40, CY - 300))
    base.alpha_composite(cloud((W, H), front))
    # Grace, astonished, lower left, looking up across at it
    g = keyed(grace)
    bb = g.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); g = g.crop(bb)
    s = (H * 0.66) / g.height; g = g.resize((int(g.width * s), int(g.height * s)), Image.LANCZOS)
    st = g.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
    halo = Image.new('RGBA', g.size, (255, 255, 255, 0)); halo.putalpha(st.point(lambda v: int(v * 0.95)))
    gx, gy = 70, H - g.height + 30
    base.alpha_composite(halo, (gx, gy)); base.alpha_composite(g, (gx, gy))
    outlined(base, (22, 4), '100', 150, LIGHT_GOLD, NIGHT, 16, rot=4)
    outlined(base, (318, 12), 'ELEPHANTS?!', 128, LIGHT_GOLD, NIGHT, 15, rot=3)
    brand_corner(base, '2')
    base.convert('RGB').save(out, quality=92)
    base.convert('RGB').resize((160, 90), Image.LANCZOS).save(out.replace('.jpg', '_160.png'))
    print('wrote', out)


if __name__ == '__main__':
    main(*sys.argv[1:4])
