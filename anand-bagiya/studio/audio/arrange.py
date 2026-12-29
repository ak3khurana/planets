"""Arranger: song spec (melody + chords + style) -> orchestrated backing track.

Writes a multi-channel General MIDI file, renders it with FluidSynth through the MuseScore
General SoundFont, and layers synthesized Indian percussion (dholak/tabla strokes) on top.
Returns stereo float32 audio and a timing map of every sung line."""
import os
import re
import subprocess
import tempfile

import mido
import numpy as np

import drums as D

SR = 44100
SF = "/usr/share/sounds/sf3/MuseScore_General.sf3"
TPB = 480
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

# GM programs
PIANO, GLOCK, MUSICBOX, MARIMBA, XYLO, DULCIMER, REED, NYLON, STEEL, ABASS, FBASS = 0, 9, 10, 12, 13, 15, 20, 24, 25, 32, 33
CELLO, TREM, PIZZ, HARP, TIMP, STRINGS, SLOWSTR, CHOIR, TRUMPET, TUBA, HORN, BRASS = 42, 44, 45, 46, 47, 48, 49, 52, 56, 58, 60, 61
OBOE, BASSOON, CLARINET, FLUTE, PANFLUTE, SITAR, SHANAI, WOODBLK = 68, 70, 71, 73, 75, 104, 111, 115


def midi_of(name):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", name)
    return 12 * (int(m.group(3)) + 1) + NOTE[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]


def chord_notes(sym, transpose=0):
    """'Am', 'F#', 'A#', 'Bb', 'G7', 'Csus4' -> (root pitch class, [intervals])."""
    m = re.fullmatch(r"([A-G])([#b]?)(.*)", sym)
    root = (NOTE[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)] + transpose) % 12
    q = m.group(3)
    iv = {"": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11],
          "sus4": [0, 5, 7], "dim": [0, 3, 6]}[q]
    return root, iv


class Score:
    def __init__(self, bpm):
        self.bpm = bpm
        self.ev = {}       # channel -> list of (tick, msg)
        self.prog = {}

    def program(self, ch, prog, vol=100, pan=64, rev=40, cho=0):
        self.prog[ch] = (prog, vol, pan, rev, cho)

    def note(self, ch, beat, dur, pitch, vel):
        if pitch is None:
            return
        t0 = int(round(beat * TPB))
        t1 = int(round((beat + max(dur, 0.05)) * TPB))
        vel = int(max(1, min(127, vel)))
        pitch = int(max(0, min(127, pitch)))
        self.ev.setdefault(ch, []).append((t0, 1, pitch, vel))
        self.ev.setdefault(ch, []).append((t1, 0, pitch, 0))

    def save(self, path):
        mid = mido.MidiFile(ticks_per_beat=TPB)
        meta = mido.MidiTrack()
        meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(self.bpm), time=0))
        mid.tracks.append(meta)
        for ch, (prog, vol, pan, rev, cho) in sorted(self.prog.items()):
            tr = mido.MidiTrack()
            tr.append(mido.Message("program_change", channel=ch, program=prog, time=0))
            for cc, v in [(7, vol), (10, pan), (91, rev), (93, cho), (11, 127)]:
                tr.append(mido.Message("control_change", channel=ch, control=cc, value=v, time=0))
            evs = sorted(self.ev.get(ch, []), key=lambda e: (e[0], e[1]))
            last = 0
            for t, on, p, v in evs:
                msg = "note_on" if on else "note_off"
                tr.append(mido.Message(msg, channel=ch, note=p, velocity=v, time=t - last))
                last = t
            mid.tracks.append(tr)
        mid.save(path)


def render_midi(path_mid, seconds):
    out = path_mid[:-4] + ".wav"
    subprocess.run(["fluidsynth", "-ni", "-g", "0.9", "-r", str(SR), "-F", out, SF, path_mid],
                   check=True, capture_output=True)
    import wave
    with wave.open(out) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
        a = a.reshape(-1, w.getnchannels())
    n = int(seconds * SR)
    if len(a) < n:
        a = np.pad(a, ((0, n - len(a)), (0, 0)))
    return a[:n]


# ---------------------------------------------------------------------------------------------
def parse_mel(mel):
    """-> list of (beat_offset, dur, midi or None) for each note/rest, melisma expanded."""
    out, b = [], 0.0
    for tok in mel.split():
        if tok.startswith("r:"):
            d = float(tok[2:])
            out.append((b, d, None))
            b += d
            continue
        for p in tok.split("+"):
            n, d = p.split(":")
            out.append((b, float(d), midi_of(n)))
            b += float(d)
    return out


def layout(song):
    """Absolute timing of sections and lines (in beats)."""
    m = song["meter"]
    beat = 0.0
    secs = []
    for sec in song["sections"]:
        nb = len(sec["chords"]) * m
        lines = []
        if not sec.get("inst"):
            b = beat
            for singer, lyric, mel in sec["lines"]:
                notes = parse_mel(mel)
                L = sum(d for _, d, _ in notes)
                lines.append(dict(singer=singer, lyric=lyric, melody=mel, start=b, beats=L, notes=notes))
                b += L
        secs.append(dict(sec=sec, start=beat, beats=nb, lines=lines, tr=sec.get("transpose", 0)))
        beat += nb
    return secs, beat


def voicing(root, iv, prev, lo=55, hi=74):
    """Close-position triad near the previous voicing (smooth voice leading)."""
    cands = []
    pcs = [(root + i) % 12 for i in iv[:3]]
    for base in range(lo - 12, hi):
        if base % 12 not in pcs:
            continue
        v = [base]
        for pc in pcs:
            if pc == base % 12:
                continue
            n = base + ((pc - base) % 12)
            v.append(n)
        v = sorted(v)
        if v[0] >= lo and v[-1] <= hi:
            cands.append(v)
    if not cands:
        return [60 + p for p in sorted(pcs)]
    if prev is None:
        return min(cands, key=lambda v: abs(sum(v) / len(v) - 64))
    return min(cands, key=lambda v: sum(abs(a - b) for a, b in zip(v, prev)))


# ---------------------------------------------------------------------------------------------
STYLES = {
    # channel: (program, volume, pan)
    "theme":    {0: (FLUTE, 96, 64), 1: (NYLON, 92, 50), 2: (FBASS, 100, 64), 3: (GLOCK, 70, 80), 4: (STRINGS, 66, 64), 5: (BRASS, 74, 70), 6: (MARIMBA, 70, 40)},
    "pastoral": {0: (FLUTE, 92, 70), 1: (HARP, 96, 50), 2: (CELLO, 80, 64), 3: (DULCIMER, 70, 80), 4: (SLOWSTR, 70, 64), 5: (OBOE, 70, 60)},
    "villain":  {0: (BASSOON, 92, 70), 1: (BRASS, 96, 60), 2: (TUBA, 108, 64), 3: (TIMP, 104, 64), 4: (STRINGS, 74, 64), 5: (PIZZ, 92, 50), 6: (TRUMPET, 84, 80)},
    "playful":  {0: (XYLO, 90, 80), 1: (PIZZ, 100, 50), 2: (ABASS, 96, 64), 3: (MARIMBA, 86, 40), 4: (CLARINET, 80, 70)},
    "anthem":   {0: (HORN, 92, 60), 1: (BRASS, 98, 64), 2: (FBASS, 100, 64), 3: (TIMP, 100, 64), 4: (STRINGS, 96, 64), 5: (CHOIR, 74, 64), 6: (PIANO, 84, 50), 7: (TREM, 80, 64), 8: (GLOCK, 66, 80)},
    "lullaby":  {0: (MUSICBOX, 66, 70), 1: (REED, 72, 64), 2: (CELLO, 68, 64), 3: (DULCIMER, 76, 50), 4: (SLOWSTR, 68, 64), 5: (HARP, 80, 60), 6: (FLUTE, 74, 70)},
}


def arrange(song, out_dir):
    """Build and render the backing track. Returns (stereo audio, layout, seconds per beat)."""
    style = song["style"]
    bpm, meter = song["bpm"], song["meter"]
    spb = 60.0 / bpm
    secs, total = layout(song)
    S = Score(bpm)
    for ch, (prog, vol, pan) in STYLES[style].items():
        S.program(ch, prog, vol, pan, rev=50 if style in ("pastoral", "lullaby") else 36)
    perc = []  # (beat, name, gain)
    vocal_busy = np.zeros(int(total * 4) + 8, bool)  # 16th-note grid of vocal activity
    for s in secs:
        for ln in s["lines"]:
            for b, d, p in ln["notes"]:
                if p is not None:
                    vocal_busy[int((ln["start"] + b) * 4): int((ln["start"] + b + d) * 4) + 1] = True
    prev_v = None
    first_chorus = next((s for s in secs if s["lines"] and "chorus" in s["sec"]["name"]), None)
    for si, s in enumerate(secs):
        sec, tr = s["sec"], s["tr"]
        name = sec["name"]
        is_chorus = "chorus" in name or name in ("a2", "amen")
        soft = sec.get("soft", False)
        final = sec.get("final", False)
        energy = 0.65 if soft else (1.0 if final else (0.88 if is_chorus else 0.75))
        if sec.get("inst"):
            energy = 0.8
        for bi, csym in enumerate(sec["chords"]):
            b0 = s["start"] + bi * meter
            root, iv = chord_notes(csym, tr)
            v = voicing(root, iv, prev_v)
            prev_v = v
            bass = 36 + ((root - 36) % 12)
            if bass > 45:
                bass -= 12
            fifth = bass + 7
            vel = lambda x: x * energy
            if style == "theme":
                # nylon-guitar strum: D . D U . U D U with a 10 ms roll between strings
                for k, (off, dn) in enumerate([(0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1), (3.5, 0)]):
                    for j, n in enumerate(v if dn else v[::-1]):
                        S.note(1, b0 + off + j * 0.02, 0.45, n, vel(78 if off in (0, 3) else 62))
                S.note(2, b0, 0.9, bass, vel(100)); S.note(2, b0 + 1.5, 0.4, bass, vel(80))
                S.note(2, b0 + 2, 0.9, fifth, vel(92)); S.note(2, b0 + 3.5, 0.4, bass + 12, vel(76))
                if is_chorus or final:
                    for n in v:
                        S.note(4, b0, meter, n, vel(60))
                    S.note(5, b0, 0.35, v[-1] + 12, vel(70)) if bi % 2 == 0 else None
                for q in range(8):  # dholak keherwa + shaker
                    perc.append((b0 + q * 0.5, "shaker", 0.25 * energy))
                perc += [(b0, "dha", 0.9 * energy), (b0 + 1, "ta", 0.55 * energy), (b0 + 1.5, "ge", 0.5 * energy),
                         (b0 + 2, "dha", 0.7 * energy), (b0 + 2.5, "ge", 0.45 * energy), (b0 + 3, "ta", 0.6 * energy), (b0 + 3.5, "ge", 0.5 * energy)]
                if is_chorus:
                    perc += [(b0 + 1, "clap", 0.5), (b0 + 3, "clap", 0.5)]
            elif style == "pastoral":
                arp = [bass + 12, v[0], v[1], v[2], v[1], v[0]]
                for q in range(meter * 2):
                    S.note(1, b0 + q * 0.5, 1.2, arp[q % len(arp)], vel(64 if q % 2 else 74))
                S.note(2, b0, meter, bass, vel(70))
                if not soft:
                    S.note(3, b0 + 1, 0.5, v[2] + 12, vel(50)); S.note(3, b0 + 2, 0.5, v[1] + 12, vel(46))
                if is_chorus and not soft:
                    for n in v:
                        S.note(4, b0, meter, n, vel(54))
                if bi == 0 and is_chorus:
                    perc.append((b0, "triangle", 0.25))
            elif style == "villain":
                S.note(2, b0, 0.8, bass, vel(110)); S.note(2, b0 + 2, 0.8, fifth - 12 if fifth > 40 else fifth, vel(100))
                if name != "whisper":
                    for off in (1, 3):
                        for n in v:
                            S.note(1, b0 + off, 0.25, n, vel(84))
                    S.note(3, b0, 0.5, bass + 12, vel(96))
                    perc += [(b0, "kick", 0.8), (b0 + 2, "kick", 0.7), (b0 + 1, "snare", 0.5), (b0 + 3, "snare", 0.55),
                             (b0 + 3.5, "snare", 0.25)]
                    if is_chorus and bi == 0:
                        perc.append((b0, "cymbal", 0.6))
                else:  # tiptoe: pizzicato on the off-beats
                    for off in (0.5, 1.5, 2.5, 3.5):
                        S.note(5, b0 + off, 0.2, v[(int(off) % 3)] + 12, 70)
            elif style == "playful":
                for off in range(meter):
                    S.note(1, b0 + off, 0.2, v[off % 3] + (12 if off % 2 else 0), vel(78 if off == 0 else 64))
                S.note(2, b0, 0.5, bass, vel(96)); S.note(2, b0 + 2, 0.5, fifth, vel(86))
                S.note(3, b0 + 0.5, 0.25, v[0] + 12, vel(56)); S.note(3, b0 + 2.5, 0.25, v[2] + 12, vel(56))
                perc += [(b0 + 0.5, "woodblock", 0.3), (b0 + 1.5, "woodblock", 0.25), (b0 + 2.5, "woodblock", 0.3), (b0 + 3.5, "woodblock", 0.25),
                         (b0, "dha", 0.45), (b0 + 2, "ge", 0.4)]
            elif style == "anthem":
                quiet = name in ("bridge",) or (name == "verse1" and bi < 4) or soft
                action = name == "verse2"
                if action:
                    for n in v:
                        S.note(7, b0, meter, n - 12, vel(70))
                    S.note(2, b0, meter, bass, vel(80))
                    if bi % 2 == 1:
                        perc.append((b0, "drumroll", 0.35))
                elif quiet:
                    for off in range(meter):
                        for n in v:
                            S.note(6, b0 + off, 0.9, n, vel(62))
                    S.note(2, b0, meter, bass, vel(72))
                    for n in v:
                        S.note(4, b0, meter, n, vel(48))
                    if name == "bridge" and bi >= 6:
                        perc += [(b0 + q * 0.25, "snare", 0.08 + 0.05 * q) for q in range(16 if bi == 7 else 0)]
                else:
                    for q in range(meter * 2):  # driving string 8ths
                        S.note(4, b0 + q * 0.5, 0.45, v[0] if q % 2 == 0 else v[2], vel(72))
                        S.note(4, b0 + q * 0.5, 0.45, bass + 12, vel(66))
                    S.note(2, b0, 0.9, bass, vel(104)); S.note(2, b0 + 1.5, 0.4, bass, vel(84))
                    S.note(2, b0 + 2, 0.9, fifth, vel(96)); S.note(2, b0 + 3, 0.9, bass + 12, vel(84))
                    for off in range(meter):
                        for n in v:
                            S.note(6, b0 + off, 0.4, n, vel(60))
                    perc += [(b0, "dha", 0.8 * energy), (b0 + 1, "ta", 0.5 * energy), (b0 + 1.5, "ge", 0.5 * energy),
                             (b0 + 2, "dha", 0.7 * energy), (b0 + 3, "ta", 0.55 * energy), (b0 + 3.5, "ge", 0.5 * energy)]
                    if is_chorus:
                        for n in v:
                            S.note(1, b0, meter, n, vel(78))
                            S.note(5, b0, meter, n + 12, vel(66))
                        S.note(0, b0, meter, v[1] + 12, vel(70))
                        S.note(3, b0, 0.5, bass + 12, vel(96)); S.note(3, b0 + 2, 0.5, fifth, vel(84))
                        perc += [(b0, "kick", 0.7), (b0 + 2, "kick", 0.6), (b0 + 1, "clap", 0.45), (b0 + 3, "clap", 0.5)]
                        if bi == 0:
                            perc.append((b0, "cymbal", 0.7 if final else 0.5))
            elif style == "lullaby":
                for n in v:
                    S.note(1, b0, meter, n, vel(64))
                S.note(2, b0, meter, bass, vel(60))
                for q in range(meter * 2):
                    S.note(3, b0 + q * 0.5, 0.9, [v[0], v[1], v[2], v[1] + 12, v[2], v[1]][q], vel(52 if q else 60))
                if bi == 0 or is_chorus:
                    for j, n in enumerate(v):
                        S.note(5, b0 + j * 0.06, 2.0, n - 12, vel(54))
                if name in ("b3", "amen"):
                    for n in v:
                        S.note(4, b0, meter, n, vel(50))
        # melody doubling: glock/music box double the chorus vocal an octave up; bassoon doubles गोलियत
        for ln in s["lines"]:
            for b, d, p in ln["notes"]:
                if p is None:
                    continue
                pp = p + tr
                t = ln["start"] + b
                if style == "theme" and is_chorus:
                    S.note(3, t, min(d, 0.9), pp + 12, 54)
                elif style == "villain" and ln["singer"] == "goliath":
                    S.note(0, t, d * 0.9, pp - 12 if pp > 50 else pp, 70)
                elif style == "lullaby" and name in ("b2", "b3"):
                    S.note(0, t, d, pp + 12, 40)
                elif style == "anthem" and is_chorus and final:
                    S.note(8, t, min(d, 1.0), pp + 12, 44)
        # instrumental hooks
        if sec.get("inst"):
            hook = sec.get("hook", "")
            b0 = s["start"]
            nb = s["beats"]
            if hook == "chorus1" and first_chorus is not None:
                ch_lead = {"theme": 0, "pastoral": 0, "lullaby": 6}.get(style, 0)
                for ln in first_chorus["lines"][:1]:
                    for b, d, p in ln["notes"]:
                        if p is not None and b < nb:
                            S.note(ch_lead, b0 + b, min(d, nb - b), p + (12 if style == "lullaby" else 0), 84)
            elif hook == "fanfare":
                for b, n in [(0, 0), (0.5, 2), (1, 4), (1.5, 5), (2, 7), (3, 12), (6, 7), (6.5, 12)]:
                    S.note(1, b0 + b, 0.45 if b < 6 else 1.4, 60 + tr + n, 100)
                    S.note(0, b0 + b, 0.45 if b < 6 else 1.4, 48 + tr + n, 90)
                perc += [(b0 + 6, "cymbal", 0.6), (b0 + 7, "drumroll", 0.4)]
            elif hook == "fanfare_end":
                for n in (0, 4, 7, 12):
                    S.note(1, b0, 6, 60 + tr + n, 104)
                S.note(3, b0, 0.3, 36 + tr, 110)
                perc += [(b0, "cymbal", 0.8)]
            elif hook in ("stomp", "stomp_end"):
                for k in range(3 if hook == "stomp" else 2):
                    perc.append((b0 + k * 2, "stomp", 0.9))
            elif hook == "plink":
                for k, n in enumerate([79, 83, 86, 91, 86, 83, 79, 74]):
                    S.note(0, b0 + k * 0.5, 0.4, n, 80)
            elif hook == "tag":
                pass
        # counter-melody fills in vocal gaps (flute/oboe), not in instrumental or action sections
        if style in ("theme", "pastoral", "lullaby") and s["lines"]:
            fill_ch = {"theme": 0, "pastoral": 5 if "verse" in name else 0, "lullaby": 6}[style]
            grid = vocal_busy
            k = int(s["start"] * 4)
            end = int((s["start"] + s["beats"]) * 4)
            while k < end:
                if not grid[k]:
                    j = k
                    while j < end and not grid[j]:
                        j += 1
                    gap_beats = (j - k) / 4
                    if gap_beats >= 1.5:
                        bar = int((k / 4 - s["start"]) // meter)
                        root, iv = chord_notes(sec["chords"][min(bar, len(sec["chords"]) - 1)], tr)
                        pcs = [72 + ((root + i) % 12) for i in iv[:3]]
                        line = sorted(pcs, reverse=True)
                        nfill = min(4, int(gap_beats / 0.5) - 1)
                        for q in range(max(0, nfill)):
                            S.note(fill_ch, k / 4 + 0.25 + q * 0.5, 0.45, line[q % 3], 58)
                    k = j
                else:
                    k += 1
    seconds = total * spb + 2.5
    os.makedirs(out_dir, exist_ok=True)
    mid = os.path.join(out_dir, "band.mid")
    S.save(mid)
    band = render_midi(mid, seconds)
    # percussion layer
    pl = np.zeros((int(seconds * SR), 2), np.float32)
    cache = {}
    for b, nm, g in perc:
        if nm not in cache:
            cache[nm] = perc_sample(nm)
        x = cache[nm]
        i = int(b * spb * SR)
        j = min(len(pl), i + len(x))
        if j > i:
            pan = {"shaker": 0.3, "woodblock": -0.3, "clap": 0.0, "triangle": 0.4}.get(nm, 0.0)
            pl[i:j, 0] += x[: j - i] * g * (1 - pan) * 0.5
            pl[i:j, 1] += x[: j - i] * g * (1 + pan) * 0.5
    mix = band * 1.0 + pl * 0.55
    return mix, secs, spb


def perc_sample(name):
    if name == "stomp":
        k = D.kick(1.0)
        t = np.arange(int(0.9 * SR)) / SR
        boom = np.sin(2 * np.pi * (45 + 30 * np.exp(-t * 8)) * t) * np.exp(-t * 3.5)
        x = np.zeros(len(t))
        x[: len(k)] += k
        return (x + boom * 0.9).astype(np.float32)
    if name == "triangle":
        t = np.arange(int(1.5 * SR)) / SR
        return (np.sin(2 * np.pi * 2637 * t) * 0.3 + np.sin(2 * np.pi * 3951 * t) * 0.15) * np.exp(-t * 2.2)
    if name == "drumroll":
        x = D.sfx("drumroll")
        return x.mean(1) if x.ndim == 2 else x
    fn = {"dha": D.dha, "ge": D.ge, "ta": D.ta, "kick": D.kick, "snare": D.snare, "clap": D.clap,
          "shaker": D.shaker, "woodblock": D.woodblock, "cymbal": D.cymbal}[name]
    x = fn()
    return x if x.ndim == 1 else x.mean(1)
