"""Episode audio mix: dialogue + ducked score + SFX + ambience, loudness-normalised."""
import json
import os
import subprocess

import numpy as np

import music
import sfx

SR = 48000
DIALOGUE_RMS = 0.085
MUSIC_BED = 0.36       # music gain with no speech
MUSIC_DUCK = 0.13      # music gain under speech
DUCK_LEAD = 0.18       # seconds the duck starts before each line
JINGLE_BED = 1.15      # intro / outro jingle with no speech: up front, a few dB under dialogue
XFADE = 1.6

AMBIENCE = {("meadow", "day"): "birds", ("virtue_tree", "day"): "birds", ("virtue_tree", "dawn"): "birds",
            ("garden", "day"): "birds", ("orchard", "day"): "birds", ("hilltop", "day"): "wind", ("river", None): "water",
            ("pond", None): "water", ("bakery", None): "room", ("cottage", None): "room", ("forest", "day"): "birds"}


AMB_LEVEL = {"room": 0.011, "night": 0.012}


SPEECH_BAND_DB = 7.0
SPEECH_AMB_DB = 5.0          # v3: ambience dip under speech (full band)
SPEECH_FX_DB = 6.0           # v3: effects step out of the speech band under speech


def _v3(plan):
    try:
        return int(str(plan.ep.header.get("ENGINE", "0")).strip() or 0) >= 3
    except (AttributeError, ValueError):
        return False


def _place(buf, x, t, gain=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(buf) - i)
    if buf.ndim == 2 and x.ndim == 1:
        buf[i:i + n] += (x[:n] * gain)[:, None]
    else:
        buf[i:i + n] += x[:n] * gain


def _smooth(env, att, rel):
    out = np.empty_like(env)
    a_up = 1 - np.exp(-1 / (att * SR / 64))
    a_dn = 1 - np.exp(-1 / (rel * SR / 64))
    # work at 64-sample hop for speed
    hop = 64
    m = env[::hop]
    o = np.empty_like(m)
    v = 0.0
    for i, x in enumerate(m):
        v += (x - v) * (a_up if x > v else a_dn)
        o[i] = v
    out = np.repeat(o, hop)[:len(env)]
    if len(out) < len(env):
        out = np.pad(out, (0, len(env) - len(out)), mode="edge")
    return out


def deess(x, split=5000.0, thresh=0.15, att=0.0005, rel=0.03):
    """Split-band de-esser: the band above `split` Hz is turned down only while its fast envelope
    is above `thresh` (about the loudest 1 % of dialogue consonants); everything else is untouched.
    lf + hf sums back to the input exactly when no gain is applied."""
    from scipy.signal import butter, sosfiltfilt
    x = x.astype(np.float64)
    hf = sosfiltfilt(butter(4, split, "hp", fs=SR, output="sos"), x)
    lf = x - hf
    sq = hf * hf
    w = int(0.001 * SR)
    env = np.sqrt(np.convolve(sq, np.ones(w) / w, mode="same"))
    # peak-hold style smoothing: fast attack, slower release (64-sample hop as in _smooth)
    over = np.maximum(env / thresh, 1.0)
    g_target = 1.0 / over
    hop = 64
    m = g_target[::hop]
    a_dn = 1 - np.exp(-1 / max(1e-6, att * SR / hop))
    a_up = 1 - np.exp(-1 / (rel * SR / hop))
    o = np.empty_like(m)
    v = 1.0
    for i, t in enumerate(m):
        v += (t - v) * (a_dn if t < v else a_up)
        o[i] = v
    # interpolate the gain sample by sample: a stepped gain on a loud high band would itself click
    g = np.interp(np.arange(len(x)), np.arange(len(o)) * hop, o)
    return (lf + hf * g).astype(np.float32)


def build_audio(plan, out_wav):
    dur = plan.duration + 0.5
    n = int(dur * SR)
    dlg = np.zeros(n, np.float32)
    speech = np.zeros(n, np.float32)
    for sp in plan.segments:
        for le in sp.lines:
            a = le.clip.audio
            rms = np.sqrt(np.mean(a ** 2)) + 1e-9
            g = min(DIALOGUE_RMS / rms, 4.0)
            dl = getattr(le.mods, "delivery", None) if le.mods is not None else None
            g *= {"whisper": 0.62, "shout": 1.22}.get(dl, 1.0)
            x = a * g
            pk = np.abs(x).max()
            if pk > 0.95:
                x = x * (0.95 / pk)
            _place(dlg, x, le.start)
            i = int(le.start * SR)
            # look-ahead: the music starts ducking a beat before the first syllable, never on top of it
            speech[max(0, i - int(DUCK_LEAD * SR)):i + len(a)] = 1.0
    # de-ess: tame only the hardest consonant onsets ("t", "ch", "s") so they never tick on bright speakers
    dlg = deess(dlg)
    # a small shared "room" glues the cast together like one studio session
    try:
        import pedalboard as pb
        dlg = pb.Pedalboard([pb.Reverb(room_size=0.14, damping=0.72, wet_level=0.055, dry_level=1.0, width=0.5)])(
            dlg[None, :], SR)[0].astype(np.float32)
    except ImportError:
        pass
    # ---------------- music: global cue timeline
    cues = []
    for sp in plan.segments:
        for (t, cue) in sp.music:
            cues.append((t, cue))
    cues.sort(key=lambda c: c[0])
    merged = []
    for t, cue in cues:
        if merged and merged[-1][1] == cue:
            continue
        if merged and abs(merged[-1][0] - t) < 0.05:
            merged[-1] = (t, cue)
            continue
        merged.append((t, cue))
    mus = np.zeros((n, 2), np.float32)
    bed = np.full(n, MUSIC_BED, np.float32)

    def is_jingle(cue):
        return cue == "intro" or cue.startswith("outro@")

    for i, (t0, cue) in enumerate(merged):
        t1 = merged[i + 1][0] if i + 1 < len(merged) else dur
        if cue == "none":
            continue
        src = music.render_cue(cue)
        nxt_j = i + 1 < len(merged) and is_jingle(merged[i + 1][1])
        xf = 0.3 if nxt_j else XFADE          # get out of the way quickly for the jingle's first hit
        L = int((t1 - t0 + xf) * SR)
        if is_jingle(cue):                    # jingles play once, never loop
            loop = np.zeros((L, 2), np.float32)
            m = min(L, len(src))
            loop[:m] = src[:m]
            fi = int(0.01 * SR)
            a, b = int(t0 * SR), min(n, int(t1 * SR))
            bed[a:b] = JINGLE_BED
        else:
            reps = int(np.ceil(L / len(src))) + 1
            loop = np.concatenate([src] * reps, axis=0)[:L]
            fi = int(0.6 * SR) if i > 0 else int(0.05 * SR)
        fo = int(xf * SR)
        env = np.ones(L, np.float32)
        env[:fi] = np.linspace(0, 1, fi)
        env[-fo:] = np.linspace(1, 0, fo)
        _place(mus, loop * env[:, None], t0)
    # final fade out (short: the outro jingle ends on its own button)
    fo = int(1.0 * SR)
    mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
    duck = _smooth(speech, 0.06, 0.45)
    mg = bed - (bed - MUSIC_DUCK) * duck
    mus *= mg[:, None]
    if _v3(plan):
        # v3: while someone speaks, the music also steps out of the consonant band (about 1-4.5 kHz)
        # by a further SPEECH_BAND_DB, so every "s", "t" and "k" stays clear; bass and sparkle stay
        from scipy.signal import butter, sosfiltfilt
        sos = butter(2, (900.0, 4500.0), "bp", fs=SR, output="sos")
        gb = (10 ** (-SPEECH_BAND_DB / 20) - 1.0) * duck.astype(np.float32)
        for ch in range(mus.shape[1]):
            band = sosfiltfilt(sos, mus[:, ch]).astype(np.float32)
            mus[:, ch] += band * gb
            del band
    # soft knee on music peaks (jingle hits) so the global limiter never pulls the dialogue down
    k = 0.7
    ab = np.abs(mus)
    hot = ab > k
    mus[hot] = np.sign(mus[hot]) * (k + (1 - k) * np.tanh((ab[hot] - k) / (1 - k)))
    # ---------------- sfx
    fxb = np.zeros(n, np.float32)
    for sp in plan.segments:
        for (t, name) in sp.sfx:
            try:
                a = sfx.get(name)
            except ValueError:
                continue
            _place(fxb, a, t, sfx.GAIN.get(name, 0.6))
        # fx-driven sounds
        for (t, d) in sp.events:
            if d.name != "fx" or d.kw.get("quiet"):
                continue
            nm = {"lightning": "thunder", "splash": "splash", "stone": "gulp", "stone_crumble": "sparkle", "confetti": "tada",
                  "sparkles": "sparkle", "hearts": "chime", "bloom": "magic", "spots": "pop", "screen_shake": None,
                  "leaves_fall": "rustle", "timelapse": "whoosh", "lanterns": "chime", "ripple": "splash"}.get(d.args[0])
            if nm and not any(abs(t2 - t) < 0.3 and n2 == nm for (t2, n2) in sp.sfx):
                _place(fxb, sfx.get(nm), t, sfx.GAIN.get(nm, 0.5) * (0.5 if nm in ("splash",) and d.args[0] == "ripple" else 1.0))
        # transitions: a soft whoosh into each story chapter
        if sp.chapter:
            _place(fxb, sfx.get("whoosh"), sp.start + 0.15, 0.3)
            _place(fxb, sfx.get("chime"), sp.start + 0.45, 0.25)
        if sp.type == "QUESTION" or sp.type == "QUIZ":
            pass
        # option reveal pops on cards
        if sp.type == "QUESTION" and sp.card.get("options_at") is None:
            pass
    # ---------------- ambience
    amb = np.zeros(n, np.float32)
    for sp in plan.segments:
        if sp.type not in ("COLD_OPEN", "STORY", "SEED", "TEASER"):
            continue
        st, tm, wt = sp.params.get("setting", "meadow"), sp.params.get("time", "day"), sp.params.get("weather", "clear")
        kind = None
        if wt in ("rain", "storm"):
            kind = "rain"
        elif tm == "night" and st not in ("bakery", "cottage"):
            kind = "night"
        else:
            kind = AMBIENCE.get((st, tm)) or AMBIENCE.get((st, None))
        if not kind:
            continue
        d = sp.end - sp.start
        a = sfx.ambience(kind, d)
        rms = np.sqrt(np.mean(a ** 2)) + 1e-9
        a = a / rms * AMB_LEVEL.get(kind, 0.018)
        L = len(a)
        e = np.ones(L, np.float32)
        f = min(int(0.6 * SR), L // 2)
        e[:f] = np.linspace(0, 1, f)
        e[-f:] = np.linspace(1, 0, f)
        _place(amb, a * e, sp.start)
    if _v3(plan):
        # v3: birdsong and long effects (applause, birds, flourishes) sit right in the consonant band;
        # while someone speaks, ambience dips SPEECH_AMB_DB overall and both step out of 1-4.5 kHz
        from scipy.signal import butter, sosfiltfilt
        sos = butter(2, (900.0, 4500.0), "bp", fs=SR, output="sos")
        dk = duck.astype(np.float32)
        amb *= 1.0 + (10 ** (-SPEECH_AMB_DB / 20) - 1.0) * dk
        for x, db in ((amb, SPEECH_BAND_DB), (fxb, SPEECH_FX_DB)):
            x += sosfiltfilt(sos, x).astype(np.float32) * ((10 ** (-db / 20) - 1.0) * dk)
    mono = dlg + fxb + amb
    if os.environ.get("VV_STEMS"):  # QA: dump stems for click / level analysis
        d = os.environ["VV_STEMS"]
        os.makedirs(d, exist_ok=True)
        for nm, x in (("dlg", dlg), ("fx", fxb), ("amb", amb), ("mus", mus.mean(1))):
            np.save(os.path.join(d, nm + ".npy"), x.astype(np.float32))
        np.save(os.path.join(d, "mus2.npy"), mus.astype(np.float32))   # stereo music (Shorts re-cut it)
    mix = mus + mono[:, None]
    # gentle limiter
    pk = np.abs(mix).max()
    if pk > 0.98:
        mix *= 0.98 / pk
    raw = out_wav + ".f32"
    mix.astype(np.float32).tofile(raw)
    # loudness normalise to -14 LUFS (two-pass not needed for our consistent material)
    inp = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw]
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y"] + inp +
                       ["-af", "loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    js = r.stderr[r.stderr.rindex("{"): r.stderr.rindex("}") + 1]
    m = json.loads(js)
    af = ("loudnorm=I=-15:TP=-2.0:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:"
          "measured_thresh={input_thresh}:offset={target_offset}:linear=true").format(**m)
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + inp + ["-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", out_wav], check=True)
    os.remove(raw)
    return out_wav
