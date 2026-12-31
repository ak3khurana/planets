"""Make the style-2 frame texture: engine/gouache.png (folk-modern look, see bible/ART_STYLE_V2.md).

usage: python3 tools/make_gouache.py [--out engine/gouache.png] [--w 1920] [--h 1080] [--seed 7]

The texture is multiplied over every frame (index.html: #grain, opacity .32), so it is a near-white warm cream with
small variations only. It is tileable in both directions (every layer is built on a torus: FFT-filtered noise, and
fibres and specks that wrap around the edges), so it can also be repeated on pages of other sizes.

Layers (all subtle; at opacity .32 the strongest is a few levels of 255):
  1. warm cream base (gouache paper)
  2. soft low-frequency mottling, two octaves (wavelengths ~120-600 px): uneven pigment
  3. watercolour blooms: thin darker rims where a slow noise field crosses a level (cauliflower edges)
  4. fine grain (blurred white noise): the printed tooth of the paper
  5. faint fibres: short curved hairs, a few darker and a few lighter
  6. sparse dark specks (risograph dust)
"""
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def band_noise(h, w, lo, hi, rng):
    """Gaussian noise band-passed to wavelengths between lo and hi px (periodic: tiles seamlessly). Unit std."""
    n = rng.standard_normal((h, w))
    F = np.fft.fft2(n)
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    f = np.sqrt(fx * fx + fy * fy) + 1e-9
    # smooth band: rises at 1/hi, falls after 1/lo
    band = np.exp(-((np.log(f) - np.log(2 / (lo + hi))) ** 2) / (2 * .55 ** 2))
    out = np.real(np.fft.ifft2(F * band))
    return out / (out.std() + 1e-9)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='engine/gouache.png')
    ap.add_argument('--w', type=int, default=1920)
    ap.add_argument('--h', type=int, default=1080)
    ap.add_argument('--seed', type=int, default=7)
    a = ap.parse_args()
    W, H = a.w, a.h
    rng = np.random.default_rng(a.seed)

    # 1. base: warm cream; channels multiply the frame (255 = no change)
    base = np.array([249.0, 244.0, 233.0])
    lum = np.zeros((H, W))

    # 2. mottling: two octaves of uneven pigment
    lum += 4.2 * band_noise(H, W, 260, 620, rng)
    lum += 2.6 * band_noise(H, W, 90, 200, rng)

    # 3. blooms: darker rims along level lines of a slow field (soft, broken by a second field)
    slow = band_noise(H, W, 300, 700, rng)
    brk = band_noise(H, W, 120, 260, rng)
    rim = np.exp(-((slow - .55) / .07) ** 2) * np.clip(brk * .8 + .4, 0, 1)
    rim += .6 * np.exp(-((slow + .8) / .06) ** 2) * np.clip(-brk * .8 + .3, 0, 1)
    lum -= 7.0 * rim
    # inside a bloom the pigment pools a little lighter
    lum += 1.2 * np.clip(slow - .55, 0, 1.5)

    # 4. fine grain: blurred white noise (the tooth of the paper)
    g = rng.standard_normal((H, W))
    gi = Image.fromarray(np.uint8(np.clip(128 + g * 40, 0, 255))).filter(ImageFilter.GaussianBlur(.6))
    g = (np.asarray(gi).astype(float) - 128) / 40
    lum += 4.0 * g

    # 5. fibres: drawn on a 3x3 tiled canvas and folded back so they wrap around the edges
    fib = Image.new('L', (W * 3, H * 3), 128)
    d = ImageDraw.Draw(fib)
    for i in range(int(W * H / 5200)):
        x, y = rng.uniform(W, 2 * W), rng.uniform(H, 2 * H)
        ang = rng.uniform(0, np.pi)
        L = rng.uniform(8, 38)
        bend = rng.uniform(-.28, .28)
        pts = []
        for k in range(8):
            u = k / 7 - .5
            aa = ang + bend * u * 2
            pts.append((x + np.cos(aa) * L * u, y + np.sin(aa) * L * u))
        dark = rng.random() < .72
        v = int(128 - rng.uniform(10, 26)) if dark else int(128 + rng.uniform(8, 18))
        d.line(pts, fill=v, width=1)
    fib = fib.filter(ImageFilter.GaussianBlur(.5))
    fa = np.asarray(fib).astype(float) - 128
    fold = np.zeros((H, W))
    for jy in range(3):
        for jx in range(3):
            fold += fa[jy * H:(jy + 1) * H, jx * W:(jx + 1) * W]
    lum += .55 * fold

    # 6. specks: sparse small dark dots (wrapping)
    sp = np.zeros((H, W))
    n = int(W * H / 2600)
    ys, xs = rng.integers(0, H, n), rng.integers(0, W, n)
    sp[ys, xs] = rng.uniform(.4, 1.0, n)
    spi = Image.fromarray(np.uint8(sp * 255)).filter(ImageFilter.GaussianBlur(.7))
    lum -= 26 * np.asarray(spi).astype(float) / 255 * 2.2

    # compose: darker = slightly warmer (pigment), like gouache on cream stock
    img = np.zeros((H, W, 3))
    img[..., 0] = base[0] + lum * 1.0
    img[..., 1] = base[1] + lum * 1.06
    img[..., 2] = base[2] + lum * 1.16
    img = np.clip(img, 0, 255)
    Image.fromarray(np.uint8(np.round(img))).save(a.out, optimize=True)
    m = img.mean((0, 1)); s = img.std((0, 1))
    print(f'{a.out}: {W}x{H}  mean {m.round(1)}  std {s.round(1)}  min {img.min():.0f}')


if __name__ == '__main__':
    main()
