"""Automated photosensitive-epilepsy screen (an approximation of the ITU-R BT.1702 / Harding general-flash
and red-flash rules; not a certified test).

A transition is a luminance swing of at least 20 cd/m^2 (assuming a 200 cd/m^2 display) where the darker
state is below 160 cd/m^2, accumulated over monotonic runs so slow fades count once. A flash is a pair of
opposing transitions. The rule fails where more than 3 flashes fall in any 1-second window over at least a
quarter of the screen. Red flashes: swings of saturated red (R/(R+G+B) >= 0.8) counted the same way.
Also reports the largest frame-to-frame jump in mean luminance (hard cuts between bright and dark shots).

usage: python3 lib/flashcheck.py out/ep001.mp4
"""
import subprocess, sys
import numpy as np

GW, GH = 64, 36


def frames(path):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={GW}:{GH}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdout=subprocess.PIPE)
    n = GW * GH * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(GH * GW, 3).astype(np.float32) / 255


def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


class Tracker:
    """per-pixel monotonic-run transition detector"""
    def __init__(self, n, thresh, dark_max):
        self.ext = None; self.dirn = np.zeros(n, np.int8); self.th = thresh; self.dm = dark_max

    def step(self, v):
        if self.ext is None: self.ext = v.copy(); return np.zeros(len(v), bool)
        d = v - self.ext
        up = (d >= self.th) & (self.dirn <= 0) & (np.minimum(v, self.ext) < self.dm)
        dn = (d <= -self.th) & (self.dirn >= 0) & (np.minimum(v, self.ext) < self.dm)
        hit = up | dn
        self.dirn[up] = 1; self.dirn[dn] = -1
        # extend the running extreme in the current direction; reset on reversal
        self.ext = np.where(hit, v, np.where(self.dirn > 0, np.maximum(self.ext, v), np.where(self.dirn < 0, np.minimum(self.ext, v), self.ext)))
        # pixels with no direction yet: keep the first value until a transition happens
        return hit


def main(path, fps=24):
    n = GW * GH
    gen = Tracker(n, .10, .80)          # 20 and 160 cd/m^2 on a 200 cd/m^2 display
    red = Tracker(n, .10, 9.0)
    hist_g, hist_r, means = [], [], []
    for f in frames(path):
        L = lin(f) @ np.array([.2126, .7152, .0722], np.float32)
        s = f.sum(1) + 1e-6
        redness = np.where(f[:, 0] / s >= .8, (f[:, 0] - f[:, 1] - f[:, 2]) * 320 / 200, 0)
        hist_g.append(gen.step(L)); hist_r.append(red.step(redness)); means.append(L.mean())
    G = np.array(hist_g, np.int16); R = np.array(hist_r, np.int16)
    T = len(G)
    def worst(H):
        c = np.cumsum(np.vstack([np.zeros((1, n), np.int16), H]), 0)
        win = c[fps:] - c[:-fps]                          # transitions per pixel in every 1 s window
        flashes = win / 2.0
        area = (flashes > 3).mean(1)                       # fraction of screen over the limit
        i = int(np.argmax(area))
        near = [k for k in np.flatnonzero(area > .10) if area[max(0, k - fps):k].max(initial=0) <= area[k] >= area[k + 1:k + fps].max(initial=0)]
        for k in near: print(f'  near-miss: {area[k] * 100:.1f}% of screen over 3 flashes/s at {k / fps:.1f}s')
        return area.max(), i / fps, (win.max(1) / 2).max()
    ga, gt, gmax = worst(G); ra, rt, rmax = worst(R)
    m = np.array(means); jump = np.abs(np.diff(m)); j = int(np.argmax(jump))
    print(f'frames {T} ({T / fps:.1f}s)')
    print(f'general flash: worst area over limit {ga * 100:.1f}% at {gt:.1f}s; most flashes/s on any pixel {gmax:.1f}  -> {"PASS" if ga < .25 else "FAIL"}')
    print(f'red flash:     worst area over limit {ra * 100:.1f}% at {rt:.1f}s; most flashes/s on any pixel {rmax:.1f}  -> {"PASS" if ra < .25 else "FAIL"}')
    print(f'largest frame-to-frame mean-luminance jump {jump[j]:.3f} (rel.) at {(j + 1) / fps:.2f}s; frames with jump > .2: {(jump > .2).sum()}')
    return ga < .25 and ra < .25


if __name__ == '__main__':
    sys.exit(0 if main(sys.argv[1]) else 1)
