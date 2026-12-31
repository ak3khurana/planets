"""Visual QA for a rendered episode: colour calm and warmth, measured on frames sampled from the MP4.

usage: python3 tools/visualqa.py out/ep002.mp4 [--every 2] [--report build/ep002/visualqa.txt]

Per sampled frame it measures
  colourfulness M   Hasler & Susstrunk (2003) metric on sRGB (0 not colourful, ~33 moderately, ~45 averagely,
                    ~59 quite, ~82 highly, ~109 extremely colourful)
  saturation        mean HSV saturation (0..1)
  neon %            share of pixels that are both highly saturated (S > .85) and bright (V > .75)
  warmth            mean R minus mean B (positive = warm)
and checks them against the series standard (STANDARDS.md, "Colour"): content frames should sit at M <= 70 (target
35-60), mean saturation <= .55, neon < 1 % of the frame, and the episode should be warm on average (R-B > 0).
Frames that break a limit are listed with their time so the shot can be found and fixed.
"""
import argparse, json, os, subprocess, sys
import numpy as np

LIMITS = dict(M=70.0, sat=.55, neon=1.0)


def frames(path, every, w=480, h=270):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps=1/{every},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = w * h * 3; i = 0
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield i * every, np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(float); i += 1


def measure(im):
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    rg = R - G; yb = .5 * (R + G) - B
    M = np.hypot(rg.std(), yb.std()) + .3 * np.hypot(rg.mean(), yb.mean())
    mx = im.max(-1); mn = im.min(-1)
    S = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0); V = mx / 255
    return dict(M=M, sat=S.mean(), neon=((S > .85) & (V > .75)).mean() * 100, warm=R.mean() - B.mean(), lum=(.2126 * R + .7152 * G + .0722 * B).mean())


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--every', type=float, default=2.0); ap.add_argument('--report')
    a = ap.parse_args()
    rows = [(t, measure(im)) for t, im in frames(a.video, a.every)]
    if not rows: sys.exit('no frames read')
    k = {key: np.array([r[key] for _, r in rows]) for key in rows[0][1]}
    bad = [(t, r) for t, r in rows if r['M'] > LIMITS['M'] or r['sat'] > LIMITS['sat'] or r['neon'] > LIMITS['neon']]
    out = [f'visual QA  {a.video}  ({len(rows)} frames, one every {a.every:g} s)',
           f'colourfulness M  mean {k["M"].mean():.1f}  median {np.median(k["M"]):.1f}  p95 {np.percentile(k["M"], 95):.1f}  max {k["M"].max():.1f}   (standard: target 35-60, limit {LIMITS["M"]:.0f})',
           f'saturation       mean {k["sat"].mean():.2f}  p95 {np.percentile(k["sat"], 95):.2f}   (limit {LIMITS["sat"]})',
           f'neon pixels      mean {k["neon"].mean():.2f}%  max {k["neon"].max():.2f}%   (limit {LIMITS["neon"]}%)',
           f'warmth R-B       mean {k["warm"].mean():.1f}  frames warm {np.mean(k["warm"] > 0) * 100:.0f}%   (standard: warm on average)',
           f'luma             mean {k["lum"].mean():.0f}/255',
           f'frames over a limit: {len(bad)} ({len(bad) / len(rows) * 100:.1f}%)']
    for t, r in bad[:40]:
        out.append(f'  {int(t // 60)}:{t % 60:04.1f}  M {r["M"]:.0f}  sat {r["sat"]:.2f}  neon {r["neon"]:.2f}%')
    verdict = 'PASS' if (len(bad) / len(rows) <= .02 and k['warm'].mean() > 0) else 'REVIEW'
    out.append(f'verdict: {verdict}  (pass = at most 2% of frames over a limit, and warm on average)')
    txt = '\n'.join(out); print(txt)
    if a.report:
        os.makedirs(os.path.dirname(a.report), exist_ok=True); open(a.report, 'w').write(txt + '\n')


if __name__ == '__main__':
    main()
