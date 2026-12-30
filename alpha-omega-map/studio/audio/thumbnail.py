"""YouTube thumbnail for S01E01, concept A ("NO SUN?!") from the brand kit.

The plate is a real frame of the episode (Act Two, 69.3 s, rendered by web/js/episode/s01e01_thumb.js with the
camera moved to frame Grace's face): every thumbnail must be true. This script grades it warmer, adds the words in
Luckiest Guy with a thick Night Blue outline, and puts the brand corner (a gold Map-edge holding a tiny scroll with
the episode number) in the bottom-left, leaving the bottom-right clear for YouTube's time badge.

Usage: python3 audio/thumbnail.py <plate.jpg> <out.jpg>
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = 'web/assets/fonts/LuckiestGuy-Regular.ttf'
NIGHT, GOLD, LIGHT_GOLD, SCARLET, PARCH = (29, 27, 58), (232, 197, 106), (255, 207, 63), (192, 22, 29), (243, 227, 189)
W, H = 1280, 720


def grade(im, x0=150):
    # crop toward Grace (drops Blessing's half-face at the left edge), keeping 16:9
    w = im.width - x0
    im = im.crop((x0, 0, im.width, round(w * 9 / 16)))
    a = np.asarray(im.convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
    # the light comes from everywhere at once: a warm gold bloom over the sky, strongest top-left, no sun disc
    bloom = np.exp(-(((xx - 0.18) / 0.55) ** 2 + ((yy - 0.15) / 0.45) ** 2))[..., None]
    a = a + bloom * np.array([0.10, 0.06, -0.04]) * 1.4
    # richer colour (the plate reads beige at thumbnail size), a touch more contrast
    lum = a.mean(axis=2, keepdims=True)
    a = lum + (a - lum) * 1.35
    a = (a - 0.5) * 1.08 + 0.5 + 0.02
    # gentle vignette to hold the eye on her face
    v = 1 - 0.28 * np.clip(((xx - 0.62) ** 2 / 0.35 + (yy - 0.45) ** 2 / 0.5), 0, 1)[..., None]
    return Image.fromarray((np.clip(a * v, 0, 1) * 255).astype(np.uint8))


def outlined(base, xy, text, size, fill, stroke, sw, rot=0):
    f = ImageFont.truetype(FONT, size)
    l, t, r, b = f.getbbox(text, stroke_width=sw)
    layer = Image.new('RGBA', (r - l + 40, b - t + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # drop shadow, then the outlined word with a vertical gold gradient
    sh = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((20 - l + 6, 20 - t + 9), text, font=f, fill=(10, 8, 30, 170), stroke_width=sw, stroke_fill=(10, 8, 30, 170))
    layer = Image.alpha_composite(layer, sh.filter(ImageFilter.GaussianBlur(5)))
    d = ImageDraw.Draw(layer)
    d.text((20 - l, 20 - t), text, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    mask = Image.new('L', layer.size, 0)
    ImageDraw.Draw(mask).text((20 - l, 20 - t), text, font=f, fill=255)
    g = np.linspace(0, 1, layer.size[1])[:, None]
    top, bot = np.array((255, 236, 140)), np.array(fill)
    grad = (top * (1 - g[..., None]) + bot * g[..., None]).repeat(layer.size[0], 1).astype(np.uint8)
    gl = Image.fromarray(grad).convert('RGBA'); gl.putalpha(mask)
    layer = Image.alpha_composite(layer, gl)
    if rot:
        layer = layer.rotate(rot, resample=Image.BICUBIC, expand=True)
    base.alpha_composite(layer, (int(xy[0]), int(xy[1])))


def brand_corner(base, num='1'):
    # a gold Map-edge across the bottom-left corner holding a tiny parchment scroll with "1"
    d = ImageDraw.Draw(base)
    d.polygon([(0, H), (0, H - 150), (150, H)], fill=GOLD + (255,), outline=NIGHT + (255,))
    d.line([(0, H - 150), (150, H)], fill=NIGHT + (255,), width=6)
    d.line([(0, H - 132), (132, H)], fill=(200, 160, 70, 255), width=3)
    x0, y0, w, h = 18, H - 82, 72, 56
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], 8, fill=PARCH + (255,), outline=NIGHT + (255,), width=4)
    for cx in (x0, x0 + w):
        d.rounded_rectangle([cx - 7, y0 - 6, cx + 7, y0 + h + 6], 6, fill=(150, 90, 45, 255), outline=NIGHT + (255,), width=3)
    f = ImageFont.truetype(FONT, 46)
    d.text((x0 + w / 2, y0 + h / 2 + 3), num, font=f, fill=SCARLET + (255,), anchor='mm')


def main(src, out):
    im = grade(Image.open(src)).convert('RGBA')
    outlined(im, (34, 26), 'NO', 190, LIGHT_GOLD, NIGHT, 16, rot=4)
    outlined(im, (40, 200), 'SUN?!', 190, LIGHT_GOLD, NIGHT, 16, rot=4)
    brand_corner(im)
    im.convert('RGB').save(out, quality=92)
    small = im.convert('RGB').resize((160, 90), Image.LANCZOS)
    small.save(out.replace('.jpg', '_160.png'))
    print('wrote', out)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
