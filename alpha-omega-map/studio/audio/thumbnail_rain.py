"""YouTube thumbnail B for S01E02 ("RAINING INSIDE?!"), the one tested against "100 ELEPHANTS?!".

The plate is the cold open's first moment as it plays (web/js/episode/s01e02_thumb2.js at 1.05 s, 2560x1440): a
drop falling from the gym ceiling in extreme slow motion, the whole fair upside-down inside it, and Eternity watching
it come. The camera is only moved aside so the drop hangs beside his face. Everything here happens in the episode:
the gym ceiling really is raining on the science fair. This script grades it, adds a few more drips falling from
the ceiling behind him, the words, and the brand corner.

Usage: python3 audio/thumbnail_rain.py <plate.jpg> <out.jpg>
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from thumbnail import NIGHT, LIGHT_GOLD, W, H, outlined, brand_corner

rng = np.random.default_rng(7)


def grade(im):
    # a 3% crop off the right and bottom (drops a hand poking in at the right edge)
    im = im.crop((0, 0, round(im.width * 0.97), round(im.height * 0.97)))
    a = np.asarray(im.convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    # his face and shirt keep their natural colour; the gym, which reads beige at thumbnail size, gets richer and
    # takes a cool, rainy cast
    face = np.exp(-(((xx - 0.52) / 0.2) ** 2 + ((yy - 0.66) / 0.36) ** 2))[..., None]
    lum = a.mean(axis=2, keepdims=True)
    a = lum + (a - lum) * (1.3 * (1 - face) + 0.98 * face)
    a = (a - 0.5) * 1.08 + 0.5
    a = a * (1 - 0.16 * (1 - face) * np.array([1.0, 0.5, -0.15]))
    v = 1 - 0.3 * np.clip(((xx - 0.48) ** 2 / 0.4 + (yy - 0.6) ** 2 / 0.6), 0, 1)[..., None]
    return Image.fromarray((np.clip(a * v, 0, 1) * 255).astype(np.uint8))


def drip(size):
    """a small falling drop: a teardrop of light with a darker rim and a bright glint"""
    w, h = size, int(size * 1.45)
    m = Image.new('L', (w * 4, h * 4), 0); d = ImageDraw.Draw(m)
    d.ellipse([0, h * 4 - w * 4, w * 4, h * 4], fill=255)
    d.polygon([(w * 2, 0), (w * 0.35, h * 4 - w * 2.2), (w * 3.65, h * 4 - w * 2.2)], fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    body = Image.new('RGBA', (w, h), (205, 232, 255, 0)); body.putalpha(m.point(lambda v: int(v * 0.72)))
    rim = m.filter(ImageFilter.FIND_EDGES).point(lambda v: min(255, v * 2))
    edge = Image.new('RGBA', (w, h), (60, 90, 130, 0)); edge.putalpha(rim.point(lambda v: int(v * 0.5)))
    body.alpha_composite(edge)
    gd = ImageDraw.Draw(body)
    gd.ellipse([w * 0.28, h * 0.52, w * 0.48, h * 0.68], fill=(255, 255, 255, 235))
    return body


def main(src, out):
    base = grade(Image.open(src)).convert('RGBA')
    # three drips falling from the ceiling behind him, at the right, a little motion blur on each
    for x, y, s in [(1015, 190, 36), (1140, 305, 28), (925, 370, 22)]:
        dr = drip(s)
        trail = dr.resize((s, int(dr.height * 1.8))).filter(ImageFilter.GaussianBlur(3))
        trail.putalpha(trail.getchannel('A').point(lambda v: int(v * 0.35)))
        base.alpha_composite(trail, (x, y - int(dr.height * 0.8)))
        base.alpha_composite(dr, (x, y))
    outlined(base, (20, 0), 'RAINING', 140, LIGHT_GOLD, NIGHT, 16, rot=4)
    outlined(base, (600, 22), 'INSIDE?!', 124, LIGHT_GOLD, NIGHT, 15, rot=3)
    brand_corner(base, '2')
    base.convert('RGB').save(out, quality=92)
    base.convert('RGB').resize((160, 90), Image.LANCZOS).save(out.replace('.jpg', '_160.png'))
    print('wrote', out)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
