"""Arrange and render every song of the episode into stems + a timeline.

python3 arrange.py [song ...]   ->  build/music/<song>/{*.wav, song.json}
"""
import json, os, sys
import numpy as np
import soundfile as sf
from engine import *
from songs import SONGS, CH, parse_mel

OUT = os.path.join(BUILD, "music")


def P(name, prog, vol=100, drum=False):
    return Part(name, prog, 0, vol, drum)


def hook_notes(n_lines):
    keys = ["c1", "c2", "c3", "c4", "c1", "c2", "c5", "c8"][:n_lines]
    return [parse_mel(CH[k][3]) for k in keys]


def build_timeline(s):
    unit = 60.0 / s["bpm"]
    bar = unit * s["meter"]
    t = 0.0
    secs, lines = [], []
    for sec in s["form"]:
        off = sec.get("offset", s["offset"])
        chords = [chord(c, off) for c in sec["chords"].replace("|", " ").split()]
        secs.append(dict(name=sec["name"], t0=t, t1=t + sec["bars"] * bar, bars=sec["bars"], offset=off,
                         chords=chords, raw=sec))
        span = 3 if sec["name"] == "tag" else 2
        for i, ln in enumerate(sec["lines"]):
            lt = t + i * span * bar
            notes, tt, si = [], lt, 0
            for p, d in parse_mel(ln["mel"]):
                if p is not None:
                    notes.append(dict(t=tt, d=d * unit, p=p + off, syl=si))
                    si += 1
                tt += d * unit
            lines.append(dict(section=sec["name"], voice=ln["voice"], hi=ln["hi"], ro=ln["ro"], syl=ln["syl"],
                              t0=lt, t1=lt + span * bar, notes=notes))
        t += sec["bars"] * bar
    return unit, bar, secs, lines, t


# ------------------------------------------------------------------ styles --
def gallop(s, unit, bar, secs, lines, dur):
    parts = dict(bass=P("bass", 32, 110), harm=P("harmonium", 21, 72), pizz=P("pizz", 45, 92),
                 strings=P("strings", 48, 88), santoor=P("santoor", 15, 96), flute=P("flute", 73, 100),
                 shehnai=P("shehnai", 111, 84), glock=P("glock", 9, 70), brass=P("brass", 61, 92),
                 choir=P("choir", 52, 78), timp=P("timpani", 47, 100), harp=P("harp", 46, 80))
    perc = np.zeros((int((dur + 4) * SR), 2))
    for sec in secs:
        name, raw = sec["name"], sec["raw"]
        big = name.startswith("chorus") or raw.get("lift")
        lift = raw.get("lift", False)
        for b in range(sec["bars"]):
            t = sec["t0"] + b * bar
            c = sec["chords"][b]
            r = near(c["root"], 40)
            last_bar = b == sec["bars"] - 1
            if raw.get("ending"):
                if b == 0:
                    parts["bass"].add(t, bar * 1.8, r, 112)
                    parts["strings"].chord(t, bar * 1.9, voicing(c, 64, 4), 96)
                    parts["brass"].chord(t, bar * 1.2, voicing(c, 65, 3), 104)
                    parts["timp"].add(t, bar, near(c["root"], 45), 118)
                    parts["glock"].chord(t, 1.5, voicing(c, 84, 3), 80)
                    for k, st in enumerate(["dha", "dha", "dhin"]):
                        place(perc, t + k * 0.02, stroke(st, 1.0), 0.9, 0)
                    place(perc, t, reverse_cymbal(0.01), 0)  # no-op keep shape
                continue
            if raw.get("soft"):
                # sunset: harp + bansuri + warm pad, a gentle trot instead of the gallop
                parts["bass"].add(t, unit * 5.5, r, 78)
                parts["strings"].chord(t, bar * 0.99, voicing(c, 60, 4), 58)
                arp = sorted(voicing(c, 62, 4))
                for k, p in enumerate([arp[0], arp[1], arp[2], arp[3], arp[2], arp[1]]):
                    parts["harp"].add(t + k * unit, unit * 2.2, p, 74 if k in (0, 3) else 60)
                if b % 2 == 1 or last_bar:
                    parts["glock"].add(t + 3 * unit, 1.2, near(c["pcs"][0], 84), 36)
                place(perc, t + rng.normal(0, 0.003), stroke("dha", 0.5, 1.0), 0.6, -0.15)
                place(perc, t + 3 * unit + rng.normal(0, 0.003), stroke("na", 0.38, 1.0), 0.6, -0.15)
                for k, v in ((0, 0.45), (3, 0.35)):
                    place(perc, t + k * unit + rng.normal(0, 0.004), hoof(v, hi=False), 0.35, 0.25)
                continue
            # --- bass: 6/8 bounce root(1) fifth(4)
            parts["bass"].add(t, unit * 2.6, r, 104)
            parts["bass"].add(t + 3 * unit, unit * 2.2, r + 7 if r + 7 < 52 else r - 5, 96)
            if big and b % 2 == 1:
                parts["bass"].add(t + 5 * unit, unit * 0.9, r + 4 if not c["minor"] else r + 3, 86)
            # --- harmony
            if name in ("intro", "inter", "dance", "hook", "lead", "tail", "sing"):
                parts["harm"].chord(t + unit, unit * 1.6, voicing(c, 66), 70)
                parts["harm"].chord(t + 4 * unit, unit * 1.6, voicing(c, 66), 66)
            elif name.startswith("verse"):
                for k in (1, 2, 4, 5):
                    parts["harm"].chord(t + k * unit, unit * 0.8, voicing(c, 64), 64 if k in (1, 4) else 54)
                for k, v in ((0, 0), (3, 1)):
                    parts["pizz"].add(t + k * unit, unit, voicing(c, 60)[v], 86)
            else:
                parts["strings"].chord(t, bar * 0.98, voicing(c, 62, 4), 80 if not lift else 92)
                for k in (1, 2, 4, 5):
                    parts["harm"].chord(t + k * unit, unit * 0.8, voicing(c, 66), 58)
                if lift:
                    parts["brass"].chord(t, unit * 1.3, voicing(c, 67, 3), 96)
                    parts["brass"].chord(t + 3 * unit, unit * 0.9, voicing(c, 67, 3), 84)
                    parts["choir"].chord(t, bar, voicing(c, 67, 3), 70)
                if b % 4 == 0:
                    parts["glock"].chord(t, 0.8, [near(c["pcs"][0], 86), near(c["pcs"][1], 89)], 62)
            # --- santoor runs at the end of 4-bar groups / sections
            if (b % 4 == 3) or last_bar:
                notes = sorted(set(near(pc, 76) + o for pc in c["pcs"] for o in (0, 12)))
                for k in range(6):
                    parts["santoor"].add(t + k * unit * 0.5 + 3 * unit, unit * 0.9, notes[k % len(notes)], 80 + k * 3)
            # --- percussion: dholak dadra + hooves + ghungroo
            pat = ["dha", "dhin", "na", "dha", "tin", "na"]
            if name in ("lead",):
                pat = [None, None, "tr", None, "tr", "ka"]
            fill = (b % 4 == 3 and name != "intro") or last_bar
            for k in range(6):
                st = pat[k]
                if fill and k >= 3:
                    st = ["tr", "na", "dha"][k - 3]
                if st:
                    v = (1.0 if k in (0, 3) else 0.72) * (1.1 if big else 0.95)
                    place(perc, t + k * unit + rng.normal(0, 0.003), stroke(st, v, 1.0), 0.75, -0.15)
                if fill and k == 5:
                    place(perc, t + (k + 0.5) * unit, stroke("tr", 0.7), 0.55, -0.15)
            if name not in ("lead",):
                for k, v in ((0, 1.0), (2, 0.7), (3, 0.9), (5, 0.7)):
                    place(perc, t + k * unit + rng.normal(0, 0.004), hoof(v, hi=(k % 3 == 0)), 0.5, 0.25)
                for k in (1, 2, 4, 5):
                    place(perc, t + k * unit, jingle(0.8 if big else 0.55), 0.6, 0.5)
            if big:
                place(perc, t + 3 * unit, clap(0.9), 0.55, -0.35)
        # --- instrumental hook melodies
        if raw.get("hook") or name in ("lead", "tail"):
            nl = sec["bars"] // 2
            mels = hook_notes(nl)
            for i, mel in enumerate(mels):
                tt = sec["t0"] + i * 2 * bar
                for p, d in mel:
                    if p is not None:
                        inst = "shehnai" if (name == "dance" and i % 2 == 1) else "flute"
                        parts[inst].add(tt, d * unit * (1.3 if raw.get("soft") else 0.95), p + sec["offset"] + 12,
                                        72 if raw.get("soft") else 96)
                    tt += d * unit
        if name.startswith("chorus") and lift:
            # sparkle: glockenspiel doubling the chorus melody two octaves up, light
            for ln in [l for l in lines if l["section"] == name]:
                for n in ln["notes"][::2]:
                    parts["glock"].add(n["t"], min(0.5, n["d"]), n["p"] + 24, 44)
        if name == "build" or (raw.get("build")):
            for k in range(12):
                parts["timp"].add(sec["t0"] + k * unit * sec["bars"] * 6 / 12, unit, near(sec["chords"][0]["root"], 45), 60 + k * 5)
            place(perc, sec["t1"] - 2.2, reverse_cymbal(2.2, 0.9), 0.6, 0)
        # bansuri answer phrases after chorus lines (fill the held notes)
        if name.startswith("chorus") or raw.get("soft"):
            for ln in [l for l in lines if l["section"] == name]:
                last = ln["notes"][-1]
                gap0 = last["t"] + min(last["d"], unit * 1.5)
                c = [x for x in sec["chords"]][min(len(sec["chords"]) - 1, int((gap0 - sec["t0"]) / bar))]
                if ln["t1"] - gap0 > unit * 2.5:
                    ns = sorted(near(pc, 81) for pc in c["pcs"])
                    for k, p in enumerate([ns[2], ns[1], ns[0]]):
                        parts["flute"].add(gap0 + k * unit * 0.5, unit * 0.6, p, 70)
    return parts, perc


def electro(s, unit, bar, secs, lines, dur):
    parts = dict(bass=P("synbass", 38, 112), pad=P("pad", 89, 84), lead=P("lead", 80, 88),
                 arp=P("arp", 81, 70), drums=P("drums", 25, 112, drum=True), stab=P("stab", 62, 96))
    perc = np.zeros((int((dur + 4) * SR), 2))
    riff = [(0, 76), (1, 76), (2, 79), (3, 76), (5, 74), (6, 71), (7, 74)]
    for sec in secs:
        name = sec["name"]
        for b in range(sec["bars"]):
            t = sec["t0"] + b * bar
            c = sec["chords"][b]
            r = near(c["root"], 40)
            if sec["raw"].get("ending"):
                if b == 0:
                    parts["stab"].chord(t, 1.2, voicing(c, 64, 4), 110)
                    parts["drums"].add(t, 0.5, 49, 120)
                    parts["drums"].add(t, 0.5, 36, 127)
                    parts["bass"].add(t, 1.2, r, 120)
                    place(perc, t + 0.1, power_down(1.6), 0.8, 0)
                continue
            for k in range(8):
                parts["bass"].add(t + k * unit, unit * 0.7, r + (12 if k % 2 else 0), 104)
            parts["pad"].chord(t, bar, voicing(c, 62, 4), 70)
            for k in range(8):
                parts["drums"].add(t + k * unit, unit * 0.5, 42, 70 if k % 2 else 52)
            for k in (0, 2, 4, 6):
                parts["drums"].add(t + k * unit, unit, 36, 122)
            for k in (2, 6):
                parts["drums"].add(t + k * unit, unit, 39, 110)
                parts["drums"].add(t + k * unit, unit, 38, 92)
            if name in ("chorus",):
                parts["drums"].add(t + 7 * unit, unit, 46, 80)
                for k in range(8):
                    parts["arp"].add(t + k * unit, unit * 0.45, voicing(c, 74, 3)[k % 3] + (12 if k >= 4 else 0), 76)
                if b % 2 == 0:
                    parts["stab"].chord(t, unit * 0.8, voicing(c, 67, 3), 96)
            if name == "intro" or (name == "verse" and b % 2 == 1):
                for k, p in riff:
                    if name == "verse" and k < 5:
                        continue
                    parts["lead"].add(t + k * unit, unit * 0.8, p - (0 if name == "intro" else 0), 92)
            if name == "verse" and b % 2 == 1:
                place(perc, t + 6 * unit, beeps(3, 0.7), 0.4, 0.4)
            if b == sec["bars"] - 1 and name in ("intro", "verse"):
                place(perc, t, riser(bar), 0.6, 0)
                for k in range(4):
                    parts["drums"].add(t + (4 + k) * unit, unit * 0.5, 38, 70 + k * 12)
        if name == "intro":
            place(perc, sec["t0"], siren(bar * 2, 0.8), 0.45, -0.3)
    return parts, perc


def lament(s, unit, bar, secs, lines, dur):
    parts = dict(piano=P("piano", 0, 92), strings=P("strings", 49, 84), cello=P("cello", 42, 86),
                 harp=P("harp", 46, 70), flute=P("flute", 73, 70))
    perc = np.zeros((int((dur + 4) * SR), 2))
    for sec in secs:
        for b in range(sec["bars"]):
            t = sec["t0"] + b * bar
            c = sec["chords"][b]
            r = near(c["root"], 45)
            if sec["raw"].get("ending"):
                parts["strings"].chord(t, bar * 1.6, voicing(c, 60, 4), 70)
                parts["cello"].add(t, bar * 1.6, r - 12 if r > 40 else r, 76)
                parts["piano"].chord(t, bar * 1.5, voicing(c, 64, 3), 60)
                parts["harp"].add(t + unit * 2, 2.0, near(c["root"], 81), 50)
                continue
            vc = voicing(c, 62, 3)
            arp = [r - 12 + 12, vc[0], vc[1], vc[2], vc[1] + 12, vc[2], vc[1], vc[0]]
            for k in range(8):
                parts["piano"].add(t + k * unit, unit * 1.8, arp[k], 64 - (k % 2) * 8)
            parts["strings"].chord(t, bar * 0.99, voicing(c, 60, 3), 62)
            parts["cello"].add(t, bar * 0.99, r - 12 if r > 40 else r, 70)
        if sec["name"] == "intro":
            for k, p in enumerate([76, 74, 72, 71, 69]):
                parts["flute"].add(sec["t0"] + k * unit * 1.5, unit * 1.6, p, 70)
        for ln in [l for l in lines if l["section"] == sec["name"]]:
            last = ln["notes"][-1]
            g = last["t"] + last["d"] * 0.6
            if ln["t1"] - g > unit * 2:
                for k, p in enumerate([81, 79, 76]):
                    parts["harp"].add(g + k * unit * 0.66, unit, p, 46)
    return parts, perc


def lullaby(s, unit, bar, secs, lines, dur):
    parts = dict(harp=P("harp", 46, 92), organ=P("harmonium", 20, 66), strings=P("strings", 49, 82),
                 flute=P("flute", 73, 84), celesta=P("celesta", 8, 64), cello=P("cello", 42, 84),
                 choir=P("choir", 52, 64), santoor=P("santoor", 15, 70))
    perc = np.zeros((int((dur + 4) * SR), 2))
    for sec in secs:
        name, raw = sec["name"], sec["raw"]
        for b in range(sec["bars"]):
            t = sec["t0"] + b * bar
            c = sec["chords"][b]
            r = near(c["root"], 43)
            if raw.get("ending"):
                parts["strings"].chord(t, bar * (2.2 if b == 1 else 1), voicing(c, 62, 4), 70)
                parts["organ"].chord(t, bar * (2.2 if b == 1 else 1), voicing(c, 60, 3), 60)
                parts["cello"].add(t, bar * (2.2 if b == 1 else 1), r - 12 if r > 40 else r, 74)
                if b == 1:
                    for k, p in enumerate(sorted(near(pc, 79) for pc in c["pcs"]) + [near(c["root"], 86)]):
                        parts["celesta"].add(t + k * unit * 0.75, 2.5, p, 56)
                        parts["harp"].add(t + k * unit * 0.75, 2.5, p - 12, 60)
                else:
                    for k in range(6):
                        parts["harp"].add(t + k * unit, unit * 2, voicing(c, 64, 3)[k % 3] + (12 if k > 2 else 0), 60)
                continue
            vc = voicing(c, 62, 3)
            patt = [r - 12 + 24, vc[0], vc[1], vc[2], vc[1], vc[0] + 12]
            for k in range(6):
                parts["harp"].add(t + k * unit, unit * 2.2, patt[k], 66 - (0 if k in (0, 3) else 10))
            parts["organ"].chord(t, bar * 0.99, voicing(c, 60, 3), 52)
            parts["cello"].add(t, unit * 2.8, r - 12 if r > 40 else r, 70)
            parts["cello"].add(t + 3 * unit, unit * 2.8, (r - 12 if r > 40 else r) + 7, 62)
            if name.startswith("chorus"):
                parts["strings"].chord(t, bar * 0.99, voicing(c, 64, 4), 68 if name == "chorus" else 80)
            if name == "chorus2":
                parts["choir"].chord(t, bar, voicing(c, 64, 3), 56)
                parts["celesta"].add(t, 1.2, near(c["pcs"][1], 84), 50)
            place(perc, t, jingle(0.35), 0.35, 0.4)
        if name == "intro":
            # the Maker theme, softly on bansuri (chorus line 1)
            tt = sec["t0"]
            for p, d in parse_mel("D5/2 D5/1 E5/2 D5/1 | B4/2 A4/1 G4/2 A4/1"):
                parts["flute"].add(tt, d * unit * 0.95, p + sec["offset"], 74)
                tt += d * unit
        for ln in [l for l in lines if l["section"] == name]:
            last = ln["notes"][-1]
            g = last["t"] + min(last["d"], unit * 1.2)
            if ln["t1"] - g > unit * 1.8:
                c = sec["chords"][min(sec["bars"] - 1, int((g - sec["t0"]) / bar))]
                ns = sorted(near(pc, 79) for pc in c["pcs"])
                for k, p in enumerate([ns[1], ns[2], ns[2] + 2 if ns[2] + 2 < 90 else ns[0]]):
                    parts["flute"].add(g + k * unit * 0.6, unit * 0.7, p, 60)
    return parts, perc


STYLE = dict(gallop=gallop, electro=electro, lament=lament, lullaby=lullaby)


# ----------------------------------------------------------- synth extras --
def clap(v=1.0):
    L = int(0.25 * SR)
    n = rng.standard_normal(L)
    out = np.zeros(L)
    for k, d in enumerate([0, 0.008, 0.016]):
        s = int(d * SR)
        out[s:] += bp(n[: L - s], 900, 3500) * env_exp(L - s, 0.008 if k < 2 else 0.06)
    return out * v * 0.9


def riser(dur, v=1.0):
    L = int(dur * SR)
    t = np.arange(L) / SR
    n = rng.standard_normal(L)
    out = np.zeros(L)
    hop = 1024
    for i in range(0, L - 2 * hop, hop):
        c = 400 * (1 + 12 * (i / L) ** 2)
        seg = n[i:i + 2 * hop]
        out[i:i + 2 * hop] += bp(seg, c * 0.8, c * 1.25) * np.hanning(2 * hop)
    f = 200 + 1400 * (t / dur) ** 2
    out += 0.25 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return out * (t / dur) ** 2 * v / (np.abs(out).max() + 1e-9)


def beeps(n=3, v=1.0):
    seg = []
    for k in range(n):
        L = int(0.09 * SR)
        t = np.arange(L) / SR
        f = [1568, 2093, 2637][k % 3]
        seg.append(np.sign(np.sin(2 * np.pi * f * t)) * 0.3 * np.hanning(L))
        seg.append(np.zeros(int(0.05 * SR)))
    return np.concatenate(seg) * v


def siren(dur, v=1.0):
    L = int(dur * SR)
    t = np.arange(L) / SR
    f = 700 + 250 * np.sign(np.sin(2 * np.pi * 1.6 * t))
    k = np.hanning(801)
    k /= k.sum()
    f = np.convolve(f, k, mode="same")
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * np.minimum(1, t * 8) * np.minimum(1, (dur - t) * 4) * v * 0.5


def power_down(dur, v=1.0):
    L = int(dur * SR)
    t = np.arange(L) / SR
    f = 900 * np.exp(-t * 2.2) + 40
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4
    return lp(x, 3000) * np.exp(-t * 1.2) * v


# --------------------------------------------------------------- driver ----
def render_song(key):
    s = SONGS[key]
    unit, bar, secs, lines, dur = build_timeline(s)
    parts, perc = STYLE[s["style"]](s, unit, bar, secs, lines, dur)
    out = os.path.join(OUT, key)
    os.makedirs(out, exist_ok=True)
    stems = {}
    for name, part in parts.items():
        if not part.notes:
            continue
        w = render_part(part, out)
        stems[name] = os.path.basename(w)
    if np.abs(perc).max() > 0:
        sf.write(os.path.join(out, "perc.wav"), perc.astype(np.float32), SR, subtype="FLOAT")
        stems["perc"] = "perc.wav"
    beats = []
    sub = 3 if s["meter"] == 6 else 2
    for sec in secs:
        for b in range(sec["bars"]):
            for k in range(0, s["meter"], sub):
                beats.append(round(sec["t0"] + b * bar + k * unit, 4))
    meta = dict(key=key, title=s["title"], dur=dur, unit=unit, bar=bar, meter=s["meter"], style=s["style"],
                sections=[dict(name=x["name"], t0=x["t0"], t1=x["t1"], bars=x["bars"], offset=x["offset"]) for x in secs],
                lines=lines, beats=beats, stems=stems)
    json.dump(meta, open(os.path.join(out, "song.json"), "w"), ensure_ascii=False, indent=1)
    print(key, "dur %.2f" % dur, "stems", len(stems))
    return meta


if __name__ == "__main__":
    keys = sys.argv[1:] or list(SONGS.keys())
    for k in keys:
        render_song(k)
