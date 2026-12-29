"""Song production: arrangement + sung ensemble vocals + mix -> finished stereo WAV.

usage: python3 produce.py <song_key> <out.wav>
Also writes <out>.json with the timing of every line (for lyric captions and lip sync)."""
import hashlib
import json
import os
import subprocess
import sys
import wave

import numpy as np
from pedalboard import (Compressor, Delay, Gain, HighShelfFilter, HighpassFilter, Limiter,
                        LowShelfFilter, Pedalboard, PeakFilter, Reverb)

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "..", "pilot"))
import arrange as A  # noqa: E402
import sing  # noqa: E402
from voices import ENSEMBLES, SINGERS  # noqa: E402

SR = 44100
CACHE = os.path.join(HERE, "..", "cache", "sing")
LEAD = 0.25


def sung(singer, lyric, melody, bpm, transpose, seed):
    kw = dict(SINGERS[singer])
    key = hashlib.md5(json.dumps([singer, lyric, melody, bpm, transpose, seed, kw, 3], ensure_ascii=False).encode()).hexdigest()
    path = os.path.join(CACHE, key + ".npy")
    if os.path.exists(path):
        return np.load(path)
    os.makedirs(CACHE, exist_ok=True)
    audio, _, _ = sing.sing_line(lyric, melody, bpm, transpose=transpose, lead_in=LEAD, seed=seed, **kw)
    audio = audio.astype(np.float32)
    np.save(path, audio)
    return audio


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2 if x.ndim == 2 else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def loudnorm(src, dst, I=-15, TP=-1.5):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", f"loudnorm=I={I}:TP={TP}:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rfind("{"):])
    af = (f"loudnorm=I={I}:TP={TP}:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
          f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-hide_banner", "-y", "-loglevel", "error", "-i", src, "-af", af, "-ar", str(SR), dst], check=True)


def vocal_chain(singer):
    low = singer in ("goliath", "bholu", "man1", "man2")
    return Pedalboard([
        HighpassFilter(70 if low else 110),
        PeakFilter(300, -2.5, 1.0),                     # mud
        PeakFilter(3200, 2.5, 0.9),                     # presence
        HighShelfFilter(9000, 2.0),                     # air
        Compressor(threshold_db=-20, ratio=3.0, attack_ms=6, release_ms=90),
    ])


def produce(song_key, out_wav, only_sections=None):
    from songs import SONGS
    song = SONGS[song_key]
    work = os.path.join(HERE, "..", "build", "songs", song_key)
    band, secs, spb = A.arrange(song, work)
    n = len(band)
    vox = np.zeros((n, 2), np.float32)
    lead_dry = np.zeros(n, np.float32)       # for ducking + lip-sync envelope
    timing = []
    for s in secs:
        sec = s["sec"]
        for li, ln in enumerate(s["lines"]):
            t_line = ln["start"] * spb
            members = ENSEMBLES[ln["singer"]]
            for mi, (singer, tr, gain, pan, dt) in enumerate(members):
                seed = int(hashlib.md5((ln["lyric"] + singer).encode()).hexdigest()[:6], 16) % 997
                a = sung(singer, ln["lyric"], ln["melody"], song["bpm"], s["tr"] + tr, seed)
                a = vocal_chain(singer)(a.astype(np.float32), SR)
                i0 = int((t_line - LEAD + dt) * SR)
                if i0 < 0:
                    a = a[-i0:]
                    i0 = 0
                j = min(n, i0 + len(a))
                seg = a[: j - i0] * gain
                vox[i0:j, 0] += seg * np.sqrt(0.5 * (1 - pan))
                vox[i0:j, 1] += seg * np.sqrt(0.5 * (1 + pan))
                if mi == 0:
                    lead_dry[i0:j] += a[: j - i0]
            timing.append(dict(section=sec["name"], singer=ln["singer"], lyric=ln["lyric"],
                               start=round(t_line, 3), end=round((ln["start"] + ln["beats"]) * spb, 3),
                               notes=[[round((ln["start"] + b) * spb, 3), round(d * spb, 3), p]
                                      for b, d, p in ln["notes"] if p is not None]))
    # vocal bus: plate-ish reverb + a tempo-synced slap for the lead
    style = song["style"]
    wet = {"pastoral": 0.30, "lullaby": 0.34, "anthem": 0.22, "villain": 0.18}.get(style, 0.16)
    bus = Pedalboard([Compressor(threshold_db=-16, ratio=2.2, attack_ms=10, release_ms=120),
                      Delay(delay_seconds=spb * 0.75, feedback=0.12, mix=0.07),
                      Reverb(room_size=0.62 if style in ("pastoral", "lullaby", "anthem") else 0.45,
                             damping=0.55, wet_level=wet, dry_level=0.9, width=0.9)])
    vox = bus(vox.T.copy(), SR).T
    # duck the band ~3 dB under the lead vocal (smoothed envelope)
    env = np.abs(lead_dry)
    win = int(0.08 * SR)
    c = np.cumsum(np.concatenate([[0], env]))
    env = (c[win:] - c[:-win]) / win
    env = np.concatenate([env, np.zeros(n - len(env))])
    env = np.clip(env / (np.percentile(env[env > 0], 90) + 1e-9), 0, 1)
    duck = 1.0 - 0.3 * env
    band_proc = Pedalboard([LowShelfFilter(120, 1.5), PeakFilter(2800, -2.0, 1.0)])(band.T.copy().astype(np.float32), SR).T
    # level match: vocals sit ~3 dB above the band
    rv = np.sqrt(np.mean(vox[np.abs(vox).sum(1) > 1e-3] ** 2)) + 1e-9
    rb = np.sqrt(np.mean(band_proc ** 2)) + 1e-9
    vox *= (rb * 1.25) / rv
    mix = band_proc * duck[:, None] + vox
    master = Pedalboard([Compressor(threshold_db=-14, ratio=2.0, attack_ms=20, release_ms=200),
                         Limiter(threshold_db=-2.0, release_ms=120)])
    mix = master(mix.T.copy().astype(np.float32), SR).T
    # trim the tail after the last sound
    nz = np.where(np.abs(mix).max(1) > 1e-3)[0]
    mix = mix[: min(len(mix), nz[-1] + int(0.5 * SR))] if len(nz) else mix
    fade = int(0.4 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
    tmp = out_wav + ".raw.wav"
    write_wav(tmp, mix / (np.abs(mix).max() + 1e-9) * 0.9)
    loudnorm(tmp, out_wav)
    os.remove(tmp)
    with open(os.path.splitext(out_wav)[0] + ".json", "w") as f:
        json.dump(dict(song=song_key, title=song["title"], bpm=song["bpm"], meter=song["meter"],
                       duration=round(len(mix) / SR, 3), lines=timing,
                       sections=[dict(name=s["sec"]["name"], start=round(s["start"] * spb, 3),
                                      end=round((s["start"] + s["beats"]) * spb, 3)) for s in secs]),
                  f, ensure_ascii=False, indent=1)
    return out_wav


if __name__ == "__main__":
    produce(sys.argv[1], sys.argv[2])
    print("done", sys.argv[2])
