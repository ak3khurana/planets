#!/usr/bin/env python3
"""Build lead sheets (LilyPond -> PDF/PNG) for every song, and a full arrangement
(MIDI -> FluidSynth -> WAV) of the main theme.

  python3 songs/build_songs.py            # from lantern-harbor/
Outputs go to songs/out/.
"""
import pathlib
import subprocess

import mido

from songbook import GULLS, RULES, SHORE, SONGS, THEME, VERSE

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
SF = "/usr/share/sounds/sf3/MuseScore_General.sf3"

SEMI = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
SHARP_NAMES = ["c", "cs", "d", "ds", "e", "f", "fs", "g", "gs", "a", "as", "b"]
FLAT_NAMES = ["c", "df", "d", "ef", "e", "f", "gf", "g", "af", "a", "bf", "b"]
LILY_DUR = {0.25: "16", 0.5: "8", 0.75: "8.", 1.0: "4", 1.5: "4.", 2.0: "2", 2.5: None, 3.0: "2.", 4.0: "1"}


def midi_of(p):
    letter, rest = p[0], p[1:]
    acc = 0
    while rest and rest[0] in "#b":
        acc += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    return 12 * (int(rest) + 1) + SEMI[letter] + acc


def parse_bar(bar):
    notes = []
    for tok in bar.split():
        syl, pitch, beats = tok.rsplit(":", 2)
        notes.append((syl, None if pitch == "r" else midi_of(pitch), float(beats)))
    return notes


def lily_pitch(m, flats=False):
    name = (FLAT_NAMES if flats else SHARP_NAMES)[m % 12]
    octave = m // 12 - 1
    return name + ("'" * (octave - 3) if octave >= 3 else "," * (3 - octave))


def lily_durs(beats):
    if beats in LILY_DUR and LILY_DUR[beats]:
        return [LILY_DUR[beats]]
    out, left = [], beats
    for b in (4.0, 3.0, 2.0, 1.5, 1.0, 0.5, 0.25):
        while left >= b - 1e-9:
            out.append(LILY_DUR[b])
            left -= b
    return out


def lily_notes(notes, flats=False):
    s = []
    for syl, m, beats in notes:
        ds = lily_durs(beats)
        if m is None:
            s += ["r" + d for d in ds]
        else:
            p = lily_pitch(m, flats)
            s.append(p + ds[0] + "".join(" ~ " + p + d for d in ds[1:]))
    return " ".join(s)


def lily_syllables(notes):
    out = []
    for syl, m, _ in notes:
        if m is None:
            continue
        text = syl[:-1] if syl.endswith("-") and len(syl) > 1 else syl
        text = text.replace('"', "")
        out.append('"%s"' % text + (" --" if syl.endswith("-") and len(syl) > 1 else ""))
    return out


def lily_chords(bars):
    """LilyPond chord syntax puts the duration before the quality: e4:m, not e:m4."""
    def one(c, d):
        root, _, q = c.partition(":")
        return root + d + (":" + q if q else "")
    s = []
    for bar in bars:
        s.append(" ".join(" ".join(one(c, d) for d in lily_durs(b)) for c, b in bar))
    return " | ".join(s)


def header(song):
    k, mode = song["key"]
    t = song["time"]
    tempo_unit = "4." if t == (6, 8) else "4"
    return k, mode, t, tempo_unit


def write_lily(song, melody_bars, lyric_lines, chord_bars, sections, key_changes=None, partial=None):
    k, mode, t, unit = header(song)
    mel = []
    for i, bar in enumerate(melody_bars):
        pre = ""
        if i in sections:
            pre += '\\sectionLabel \\markup \\bold "%s" ' % sections[i]
        if key_changes and i in key_changes:
            pre += "\\key %s \\major " % key_changes[i][0]
        mel.append(pre + lily_notes(parse_bar(bar), flats=k in ("f", "bf", "ef", "af", "df", "gf")))
    # flats persist after a key change
    if key_changes:
        mel = []
        flats = False
        for i, bar in enumerate(melody_bars):
            pre = ""
            if i in sections:
                pre += '\\sectionLabel \\markup \\bold "%s" ' % sections[i]
            if i in key_changes:
                pre += "\\key %s \\major " % key_changes[i][0]
                flats = key_changes[i][1]
            mel.append(pre + lily_notes(parse_bar(bar), flats))
    lyr = "\n".join("\\addlyrics { %s }" % " ".join(line) for line in lyric_lines)
    part = "\\partial %s " % partial if partial else ""
    swing = '\\mark \\markup \\small "swing the eighths"' if song.get("swing") else ""
    src = f"""\\version "2.24.3"
\\language "english"
\\header {{
  title = "{song['title']}"
  subtitle = "{song['subtitle']}"
  composer = "{song['credit']}"
  tagline = "Lantern Harbor · Soli Deo Gloria"
}}
\\paper {{ #(set-paper-size "letter") top-margin = 12 bottom-margin = 12 left-margin = 16 right-margin = 16
  ragged-last-bottom = ##t system-system-spacing.basic-distance = #16 }}
chordsPart = \\chordmode {{ {part}{lily_chords(chord_bars)} }}
melody = {{ \\clef treble \\key {k} \\{mode} \\time {t[0]}/{t[1]} \\tempo {unit} = {song['bpm']} {swing} {part}
  {" | ".join(mel)} \\bar "|." }}
\\score {{
  <<
    \\new ChordNames \\chordsPart
    \\new Staff {{ \\new Voice = "mel" \\melody }}
    {lyr.replace("\\addlyrics", "\\new Lyrics \\lyricsto \"mel\"")}
  >>
  \\layout {{ indent = 0 \\context {{ \\Score \\override SpacingSpanner.base-shortest-duration = #(ly:make-moment 1/16) }} }}
}}
"""
    path = OUT / f"{song['id']}.ly"
    path.write_text(src, encoding="utf-8")
    r = subprocess.run(["lilypond", "-dno-point-and-click", "--pdf", "--png", "-dresolution=120",
                        "-o", str(OUT / song["id"]), str(path)], capture_output=True, text=True)
    warn = [ln for ln in r.stderr.splitlines() if "warning" in ln.lower() or "error" in ln.lower()]
    print(f"{song['id']}: lilypond exit {r.returncode}, {len(warn)} warnings")
    for w in warn[:8]:
        print("   ", w)
    return r.returncode


def flat_bars(song):
    bars, sections = [], {}
    for label, sbars in song["sections"]:
        sections[len(bars)] = label
        bars += sbars
    return bars, sections


def build_lead_sheets():
    # simple songs: sections + one lyric line
    for song in (THEME, RULES, VERSE):
        bars, sections = flat_bars(song)
        notes = [n for b in bars for n in parse_bar(b)]
        partial = "4" if song.get("pickup") == 1.0 else None
        write_lily(song, bars, [lily_syllables(notes)], song["chords"], sections, partial=partial)
    # gulls: blocks laid out by form, rising keys
    bars, sections, keych, chords = [], {}, {}, []
    keys = [("c", False), ("df", True), ("d", False), ("ef", True)]
    prev_shift = 0
    for label, block, shift in GULLS["form"]:
        start = len(bars)
        sections[start] = label
        if shift != prev_shift:
            keych[start] = keys[shift]
            prev_shift = shift
        for bar in GULLS["blocks"][block]:
            notes = parse_bar(bar)
            tok = []
            for syl, m, b in notes:
                tok.append(f"{syl}:{'r' if m is None else 'M' + str(m + shift)}:{b}")
            bars.append(" ".join(tok))
        chords += [[(transpose_chord(c, shift), b) for c, b in bar] for bar in GULLS["block_chords"]["hook" if block == "hook" else "v"]]
    # re-encode 'M<midi>' pitches back into names for the parser
    fixed = []
    for bar in bars:
        toks = []
        for tok in bar.split():
            syl, p, b = tok.rsplit(":", 2)
            if p.startswith("M"):
                m = int(p[1:])
                p = SHARP_NAMES[m % 12].upper().replace("S", "#") + str(m // 12 - 1)
            toks.append(f"{syl}:{p}:{b}")
        fixed.append(" ".join(toks))
    notes = [n for b in fixed for n in parse_bar(b)]
    write_lily(GULLS, fixed, [lily_syllables(notes)], chords, sections, key_changes=keych)
    # shore: verse melody with three verses stacked, then the refrain with three endings
    v1 = [n for b in SHORE["melody"] for n in parse_bar(b)]
    syl1 = lily_syllables(v1)
    lines = [syl1]
    for v in SHORE["verses"][1:]:
        assert len(v) == len(syl1), (len(v), len(syl1))
        lines.append(['"%s"' % s.rstrip("-") + (" --" if s.endswith("-") else "") for s in v])
    ref = [n for b in SHORE["refrain"] for n in parse_bar(b)]
    rsyl = lily_syllables(ref)
    rlines = [rsyl]
    for alt in SHORE["refrain_alt"]:
        assert len(alt) == len(rsyl), (len(alt), len(rsyl))
        rlines.append(['"%s"' % s.rstrip("-") + (" --" if s.endswith("-") else "") for s in alt])
    bars = SHORE["melody"] + SHORE["refrain"]
    sections = {0: "Verses 1–3 · Captain Beacon", len(SHORE["melody"]): "Refrain · after each verse (1: Feed my lambs · 2: Tend my sheep · 3: Feed my sheep)"}
    # pad lyric lines so verse lines carry on into the refrain
    all_lines = [lines[i] + rlines[i] for i in range(3)]
    write_lily(SHORE, bars, all_lines, SHORE["chords"] + SHORE["refrain_chords"], sections)


def transpose_chord(c, shift):
    root, _, qual = c.partition(":")
    names = ["c", "cs", "d", "ef", "e", "f", "fs", "g", "af", "a", "bf", "b"]
    flats = {"c": 0, "cs": 1, "df": 1, "d": 2, "ds": 3, "ef": 3, "e": 4, "f": 5, "fs": 6, "gf": 6, "g": 7,
             "gs": 8, "af": 8, "a": 9, "as": 10, "bf": 10, "b": 11}
    n = names[(flats[root] + shift) % 12]
    if shift in (1, 3):
        n = ["c", "df", "d", "ef", "e", "f", "gf", "g", "af", "a", "bf", "b"][(flats[root] + shift) % 12]
    return n + (":" + qual if qual else "")


# ------------------------------------------------------------------ arrangement
CH_ROOT = {"c": 0, "cs": 1, "df": 1, "d": 2, "ef": 3, "e": 4, "f": 5, "fs": 6, "g": 7, "af": 8, "a": 9, "bf": 10, "b": 11}


def chord_tones(c):
    root, _, q = c.partition(":")
    r = CH_ROOT[root]
    third = 3 if q.startswith("m") else 4
    tones = [r, r + third, r + 7]
    if "7" in q:
        tones.append(r + 10)
    return r, tones


class Arr:
    def __init__(self, bpm, tpb=480):
        self.tpb = tpb
        self.bpm = bpm
        self.ev = []  # (tick, type, ch, a, b)

    def note(self, ch, pitch, start_beats, dur_beats, vel):
        t0 = int(round(start_beats * self.tpb))
        t1 = int(round((start_beats + dur_beats) * self.tpb))
        self.ev.append((t0, 1, ch, pitch, vel))
        self.ev.append((max(t0 + 1, t1 - 4), 0, ch, pitch, 0))

    def write(self, path, programs, volumes=None):
        mid = mido.MidiFile(ticks_per_beat=self.tpb)
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(self.bpm), time=0))
        for ch, prog in programs.items():
            if ch != 9:
                tr.append(mido.Message("program_change", channel=ch, program=prog, time=0))
            tr.append(mido.Message("control_change", channel=ch, control=7, value=(volumes or {}).get(ch, 100), time=0))
            tr.append(mido.Message("control_change", channel=ch, control=91, value=55 if ch != 9 else 30, time=0))
        last = 0
        for t, kind, ch, a, b in sorted(self.ev, key=lambda e: (e[0], e[1])):
            msg = mido.Message("note_on" if kind else "note_off", channel=ch, note=a, velocity=b, time=t - last)
            tr.append(msg)
            last = t
        mid.save(path)


def arrange_theme(tv=False):
    """Sea-shanty arrangement. tv=True: 2-bar intro + chorus + tag (about 32 s)."""
    bars, _ = flat_bars(THEME)
    pickup_bar = parse_bar(bars[0])
    verse = [parse_bar(b) for b in bars[1:9]]
    chorus = [parse_bar(b) for b in bars[9:]]
    ch_pickup = THEME["chords"][0]
    ch_verse = THEME["chords"][1:9]
    ch_chorus = THEME["chords"][9:]
    a = Arr(THEME["bpm"])
    LEAD_ACC, LEAD_CHOIR, ECHO, ACC, GTR, BASS, WHISTLE, TIMP = 0, 1, 2, 3, 4, 5, 6, 7
    DR = 9
    t = 0.0
    timeline = []  # (bar_start_beats, section, index)

    def drums(start, nbars, big=False, intro=False):
        for b in range(nbars):
            s = start + b * 4
            for beat in range(4):
                if beat in (0, 2):
                    a.note(DR, 36, s + beat, 0.5, 110 if big else 95)
                    if big:
                        a.note(DR, 41, s + beat, 0.5, 90)
                else:
                    a.note(DR, 39, s + beat, 0.5, 100 if big else 80)
                for half in (0, 0.5):
                    if not intro or beat % 2:
                        a.note(DR, 54, s + beat + half, 0.25, 70 if half else 50)

    def comp(start, chords_bars, strum=True, oompah=True, vel=78):
        for b, bar in enumerate(chords_bars):
            pos = start + b * 4
            for c, beats in bar:
                r, tones = chord_tones(c)
                bass_root = 36 + r if r < 7 else 24 + r + 12 - 12
                bass_root = 36 + (r % 12)
                if bass_root > 45:
                    bass_root -= 12
                # bass: root on the first beat of the chord, fifth halfway through
                a.note(BASS, bass_root, pos, min(beats, 2) * 0.9, 100)
                if beats >= 2:
                    a.note(BASS, bass_root + 7, pos + 2 if beats >= 4 else pos + beats / 2, 0.9, 90)
                # guitar strum: eighths, chord voiced around middle C
                voicing = sorted(48 + ((x - 0) % 12) + (12 if (x % 12) < 4 else 0) for x in tones)
                if strum:
                    for k in range(int(beats * 2)):
                        st = pos + k * 0.5
                        accent = 1.0 if k % 2 == 0 else 0.72
                        for j, n in enumerate(voicing + [voicing[0] + 12]):
                            a.note(GTR, n, st + j * 0.012, 0.45, int(vel * accent))
                if oompah:
                    for k in range(int(beats)):
                        if k % 2 == 1:
                            for n in voicing:
                                a.note(ACC, n + 12, pos + k, 0.4, 72)
                pos += beats

    def sing(start, bar_notes, chorus_mode=False, echo=False):
        pos = start
        for syl, m, beats in bar_notes:
            if m is not None:
                vel = 104 if echo else 92
                a.note(LEAD_ACC, m, pos, beats * 0.95, vel - 10)
                a.note(LEAD_CHOIR, m, pos, beats * 0.98, vel)
                if echo or chorus_mode:
                    a.note(ECHO, m - 12, pos, beats * 0.98, vel - 4)
            pos += beats

    intro_bars = 2 if tv else 4
    riff = ["D5:.5 C#5:.5 B4:.5 A4:.5 B4:1 A4:1", "F#4:.5 A4:.5 D5:1 C#5:.5 B4:.5 A4:1",
            "D5:.5 C#5:.5 B4:.5 A4:.5 G4:1 F#4:1", "E4:.5 F#4:.5 G4:.5 B4:.5 A4:2"]
    intro_chords = [[("d", 4)], [("d", 2), ("a", 2)], [("g", 4)], [("a", 4)]]
    for b in range(intro_bars):
        pos = t + b * 4
        rb = riff[b] if not tv else riff[[0, 3][b]]
        for tok in rb.split():
            p, beats = tok.split(":")
            a.note(WHISTLE, midi_of(p), pos, float(beats) * 0.95, 96)
            pos += float(beats)
    comp(t, intro_chords[:intro_bars] if not tv else [intro_chords[0], intro_chords[3]], strum=True, oompah=True, vel=70)
    drums(t, intro_bars, intro=True)
    timeline.append((t, "intro", 0))
    t += intro_bars * 4
    # pickup sits on the last beat of the intro
    if not tv:
        sing(t - 1, pickup_bar)
        for i, bar in enumerate(verse):
            timeline.append((t + i * 4, "verse", i))
            sing(t + i * 4, bar)
        comp(t, ch_verse)
        drums(t, len(verse))
        t += len(verse) * 4
    else:
        sing(t - 1, [("You're", midi_of("A4"), 0.5), ("the", midi_of("A4"), 0.5)])
    a.note(DR, 49, t, 2, 110)
    for i, bar in enumerate(chorus):
        timeline.append((t + i * 4, "chorus", i))
        echo = bar and bar[0][0].startswith("(")
        sing(t + i * 4, bar, chorus_mode=i >= 4, echo=echo)
    comp(t, ch_chorus, vel=86)
    drums(t, len(chorus), big=True)
    # timpani swell into the last line
    for k in range(8):
        a.note(TIMP, 38, t + 10 * 4 + 2 + k * 0.25, 0.25, 50 + k * 8)
    t += len(chorus) * 4
    # tag: final chord + crash
    a.note(DR, 49, t, 4, 120)
    a.note(DR, 36, t, 1, 120)
    for n in (50, 54, 57, 62):
        a.note(ACC, n + 12, t, 3, 90)
        a.note(LEAD_CHOIR, n + 12, t, 3, 80)
    a.note(BASS, 38, t, 3, 110)
    timeline.append((t, "tag", 0))
    t += 4
    name = "salt-and-light-tv" if tv else "salt-and-light-full"
    mid_path = OUT / f"{name}.mid"
    a.write(mid_path, {LEAD_ACC: 21, LEAD_CHOIR: 52, ECHO: 53, ACC: 21, GTR: 25, BASS: 32, WHISTLE: 78, TIMP: 47, DR: 0},
            volumes={LEAD_ACC: 70, LEAD_CHOIR: 112, ECHO: 96, ACC: 62, GTR: 84, BASS: 108, WHISTLE: 100, TIMP: 90, DR: 96})
    wav = OUT / f"{name}.wav"
    subprocess.run(["fluidsynth", "-ni", "-q", "-F", str(wav), "-r", "48000", "-g", "0.55", SF, str(mid_path)], check=True)
    final = OUT / f"{name}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af",
                    "aecho=0.8:0.6:60:0.12,loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", "48000", "-b:a", "192k", str(final)], check=True)
    sec_per_beat = 60.0 / THEME["bpm"]
    print(f"{name}: {t * sec_per_beat:.1f} s -> {final.name}")
    return [(round(b * sec_per_beat, 3), s, i) for b, s, i in timeline], sec_per_beat


if __name__ == "__main__":
    build_lead_sheets()
    arrange_theme(tv=False)
    tl, spb = arrange_theme(tv=True)
    import json
    (OUT / "salt-and-light-tv.timing.json").write_text(json.dumps({"sec_per_beat": spb, "sections": tl}))
