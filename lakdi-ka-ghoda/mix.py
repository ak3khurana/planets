"""Mix all stems into the final master (BUILD/song_master.wav, -14 LUFS)."""
import json, os, math
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from pedalboard import (Pedalboard, Compressor, HighpassFilter, LowpassFilter, PeakFilter, HighShelfFilter,
                        LowShelfFilter, Reverb, Limiter, Chorus, Gain)

BUILD = os.environ.get("BUILD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build"))
ST = os.path.join(BUILD, "stems")
SR = 48000
song = json.load(open(os.path.join(BUILD, "song.json")))
OUT_DUR = song["duration"] + 3.0
N = int(OUT_DUR * SR)

# stem: (target active RMS dB, pan, hall send, room send, chain)
VOX_CHAIN = lambda: Pedalboard([HighpassFilter(110), PeakFilter(320, -2.5, 1.0), PeakFilter(2800, 3.0, 0.9),
                               HighShelfFilter(7500, 3.5, 0.7), Compressor(-22, 3.2, 4, 90)])
STEMS = {
    "vox_lead":    (-17.0, 0.0, 0.20, 0.0, VOX_CHAIN),
    "vox_double":  (-27.0, -0.45, 0.30, 0.0, VOX_CHAIN),
    "vox_harm":    (-25.5, 0.35, 0.32, 0.0, VOX_CHAIN),
    "vox_harmhi":  (-27.5, -0.30, 0.32, 0.0, VOX_CHAIN),
    "vox_low":     (-27.0, 0.12, 0.25, 0.0, VOX_CHAIN),
    "vox_spoken":  (-18.0, 0.0, 0.16, 0.0, VOX_CHAIN),
    "mus_bass":    (-24.5, 0.0, 0.03, 0.0, lambda: Pedalboard([LowpassFilter(2500), Compressor(-20, 3, 10, 120)])),
    "syn_dholak":  (-22.5, 0.0, 0.05, 0.25, lambda: Pedalboard([HighpassFilter(45), Compressor(-16, 2.5, 3, 80),
                                                                 PeakFilter(250, 2.0, 1.0)])),
    "syn_hooves":  (-30.0, 0.0, 0.08, 0.30, lambda: Pedalboard([HighpassFilter(90)])),
    "syn_ghungroo": (-33.0, 0.0, 0.10, 0.20, lambda: Pedalboard([HighpassFilter(2500)])),
    "mus_perc":    (-33.5, 0.2, 0.12, 0.20, lambda: Pedalboard([HighpassFilter(200)])),
    "mus_strings": (-28.0, 0.0, 0.30, 0.0, lambda: Pedalboard([HighpassFilter(70)])),
    "mus_harmonium": (-31.0, -0.25, 0.20, 0.0, lambda: Pedalboard([HighpassFilter(150), PeakFilter(2500, -2, 1)])),
    "mus_pizz":    (-29.0, 0.2, 0.22, 0.0, lambda: Pedalboard([HighpassFilter(120)])),
    "mus_flute":   (-26.5, -0.22, 0.30, 0.0, lambda: Pedalboard([HighpassFilter(250)])),
    "mus_sitar":   (-23.5, 0.18, 0.25, 0.0, lambda: Pedalboard([HighpassFilter(150)])),
    "mus_shehnai": (-24.0, -0.12, 0.28, 0.0, lambda: Pedalboard([HighpassFilter(200)])),
    "mus_santoor": (-30.0, 0.38, 0.30, 0.0, lambda: Pedalboard([HighpassFilter(200)])),
    "mus_brass":   (-25.0, 0.05, 0.28, 0.0, lambda: Pedalboard([HighpassFilter(90)])),
    "mus_horns":   (-29.0, -0.25, 0.32, 0.0, lambda: Pedalboard([HighpassFilter(80)])),
    "mus_choir":   (-30.5, 0.0, 0.40, 0.0, lambda: Pedalboard([HighpassFilter(150)])),
    "mus_bells":   (-31.0, 0.3, 0.35, 0.0, lambda: Pedalboard([])),
    "mus_celesta": (-26.5, -0.2, 0.40, 0.0, lambda: Pedalboard([])),
    "mus_harp":    (-29.0, 0.3, 0.35, 0.0, lambda: Pedalboard([])),
    "mus_timp":    (-26.0, 0.0, 0.30, 0.0, lambda: Pedalboard([HighpassFilter(35)])),
    "syn_sfx":     (-24.0, 0.0, 0.25, 0.0, lambda: Pedalboard([HighpassFilter(40)])),
}
MUSIC_DUCK = {k for k in STEMS if k.startswith("mus_") or k in ("syn_ghungroo",)}


def load(name):
    x, sr = sf.read(os.path.join(ST, name + ".wav"), dtype="float32", always_2d=True)
    assert sr == SR
    if x.shape[0] < N:
        x = np.pad(x, ((0, N - x.shape[0]), (0, 0)))
    return x[:N].T.copy()  # (ch, n)


def active_rms_db(x):
    m = x.mean(0)
    hop = SR // 10
    n = len(m) // hop
    r = np.sqrt((m[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    act = r > r.max() * 0.03
    return 20 * np.log10(np.sqrt((r[act] ** 2).mean()) + 1e-12)


def pan_mono(m, pan):
    gl = math.cos((pan + 1) * math.pi / 4) * math.sqrt(2)
    gr = math.sin((pan + 1) * math.pi / 4) * math.sqrt(2)
    return np.stack([m * gl, m * gr])


def limiter(x, ceiling_db=-1.3, win_ms=8.0):
    """look-ahead brickwall limiter (min-filter + smoothing), x: (ch, n)"""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    ceil = 10 ** (ceiling_db / 20)
    pk = np.abs(x).max(0)
    g = np.minimum(1.0, ceil / (pk + 1e-9))
    W = int(win_ms / 1000 * SR)
    g = minimum_filter1d(g, 2 * W + 1)
    g = uniform_filter1d(g, W)
    g = np.minimum(g, uniform_filter1d(minimum_filter1d(g, 4 * W + 1), 3 * W))  # gentler release
    return x * g, g


def main():
    mix = np.zeros((2, N), np.float32)
    hall = np.zeros((2, N), np.float32)
    room = np.zeros((2, N), np.float32)
    music = np.zeros((2, N), np.float32)
    lead_env = None
    vox_bus = np.zeros((2, N), np.float32)
    for name, (tgt, pan, hs, rs, chain) in STEMS.items():
        x = load(name)
        mono_src = name.startswith("vox_")
        if mono_src:
            x = x[:1]
        y = chain()(x, SR)
        g = 10 ** ((tgt - active_rms_db(y)) / 20)
        y = y * g
        if y.shape[0] == 1:
            y = pan_mono(y[0], pan)
        elif pan:
            bal = np.array([[1 - max(0, pan)], [1 + min(0, pan)]], np.float32)
            y = y * bal
        if name == "vox_lead":
            lead_env = np.abs(y.mean(0))
        if name.startswith("vox_"):
            vox_bus[:] += y
        if name in MUSIC_DUCK:
            music += y
        else:
            mix += y
        hall += y * hs
        room += y * rs
        print("%-14s gain %+5.1f dB" % (name, 20 * np.log10(g)))
    # ducking of music under the lead vocal (max ~3 dB)
    win = int(0.06 * SR)
    env = np.convolve(lead_env, np.ones(win) / win, mode="same")
    ref = np.percentile(env[env > 1e-4], 70)
    duck_db = -3.0 * np.clip(env / ref, 0, 1)
    # smooth gain (release)
    k = int(0.25 * SR)
    duck_db = np.convolve(duck_db, np.ones(k) / k, mode="same")
    music_d = music * (10 ** (duck_db / 20)).astype(np.float32)
    mix += music_d
    bed = mix - vox_bus
    for sct in song["sections"]:
        a, b = int(sct["t0"] * SR), int(sct["t1"] * SR)
        rv = 10 * np.log10(np.mean(vox_bus[:, a:b] ** 2) + 1e-12)
        rm = 10 * np.log10(np.mean(bed[:, a:b] ** 2) + 1e-12)
        print("   %-8s vox %6.1f  bed %6.1f  (vox-bed %+5.1f dB)" % (sct["name"], rv, rm, rv - rm))
    # reverbs (with pre-delay)
    pre = int(0.028 * SR)
    hall = np.pad(hall, ((0, 0), (pre, 0)))[:, :N]
    hall_out = Pedalboard([HighpassFilter(180), Reverb(room_size=0.84, damping=0.45, wet_level=1.0, dry_level=0.0,
                                                       width=1.0), LowpassFilter(9000)])(hall, SR)
    room_out = Pedalboard([Reverb(room_size=0.32, damping=0.6, wet_level=1.0, dry_level=0.0, width=0.8)])(room, SR)
    mix = mix + hall_out * 0.55 + room_out * 0.5
    # master bus
    master = Pedalboard([HighpassFilter(28), LowShelfFilter(90, 1.5, 0.7), HighShelfFilter(10000, 1.5, 0.7),
                         Compressor(-14, 2.0, 18, 160)])(mix.astype(np.float32), SR)
    # fade out tail
    t = np.arange(N) / SR
    fade = np.clip((OUT_DUR - t) / 2.5, 0, 1) ** 1.5
    master *= fade
    meter = pyln.Meter(SR)
    lufs = meter.integrated_loudness(master.T)
    master *= 10 ** ((-14.0 - lufs) / 20)
    master, g = limiter(master)
    print("limiter max reduction %.1f dB" % (-20 * np.log10(g.min())))
    print("LUFS before %.1f -> after %.1f, peak %.2f dBFS" % (lufs, meter.integrated_loudness(master.T),
                                                              20 * np.log10(np.abs(master).max())))
    sf.write(os.path.join(BUILD, "song_master.wav"), master.T, SR, subtype="PCM_24")


if __name__ == "__main__":
    main()
