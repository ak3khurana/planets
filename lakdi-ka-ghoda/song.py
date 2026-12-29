"""
लकड़ी का घोड़ा (Lakdi Ka Ghoda) — an original Hindi children's song.
Lyrics, melody and arrangement data. Composition is written in D major and
transposed per section (verses/choruses in C, final chorus lifts to D).

Run:  python3 song.py  -> build/song.json
"""
import json, os, re, sys

BUILD = os.environ.get("BUILD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build"))

BPM_DOTTED = 96.0                 # dotted-quarter pulse (6/8 gallop)
EIGHTH = 60.0 / BPM_DOTTED / 3.0  # 0.208333 s
BAR = EIGHTH * 6                  # 1.25 s
LEAD_IN = 0.0                     # seconds before bar 0

NOTE_PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def pitch(name):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", name)
    pc = NOTE_PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + pc


def chord(sym):
    m = re.fullmatch(r"([A-G])([#b]?)(m?)(7?)", sym)
    root = NOTE_PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]
    return {"root": root % 12, "minor": bool(m.group(3)), "seventh": bool(m.group(4))}


# ----------------------------------------------------------------------------
# Lyrics. Words separated by spaces. A trailing '-' joins to the next word with
# a hyphen on screen, trailing ',' '!' '?' are kept for display.
# Each line: (hindi words, roman words, syllables per word, melody)
# melody: "PITCH/eighths" per syllable; '|' is only a visual bar marker.
# ----------------------------------------------------------------------------
L = lambda hi, ro, syl, mel: dict(hi=hi, ro=ro, syl=syl, mel=mel)

VERSE1 = [
    L("सुबह- सुबह जब सूरज जागा", "Subah- subah jab sooraj jaaga", "2 2 1 2 2",
      "D4/1 D4/1 F#4/1 A4/2 A4/1 | B4/2 A4/1 F#4/1 A4/2"),
    L("मेरा घोड़ा झट से भागा", "Mera ghoda jhat se bhaaga", "2 2 1 1 2",
      "B4/2 A4/1 G4/2 B4/1 | A4/2 G4/1 F#4/1 E4/2"),
    L("लकड़ी का है, रंग- बिरंगा", "Lakdi ka hai, rang- biranga", "2 1 1 1 3",
      "F#4/2 F#4/1 A4/1 A4/2 | B4/2 A4/1 F#4/1 D4/2"),
    L("दिल है उसका मस्त- मलंगा", "Dil hai uska mast- malanga", "1 1 2 1 3",
      "G4/2 G4/1 B4/1 A4/2 | E4/2 F#4/1 G4/1 A4/2"),
    L("ना चारा माँगे, ना पानी", "Na chaara maange, na paani", "1 2 2 1 2",
      "A4/1 A4/1 A4/1 B4/2 A4/1 | F#4/2 E4/1 D4/3"),
    L("सुनता है बस एक कहानी", "Sunta hai bas ek kahaani", "2 1 1 1 3",
      "G4/1 G4/1 A4/1 B4/2 A4/1 | C#5/2 B4/1 A4/3"),
    L("पीठ पे बैठा, थामी लगाम", "Peeth pe baitha, thaami lagaam", "1 1 2 2 2",
      "B4/2 A4/1 F#4/2 D4/1 | G4/2 A4/1 B4/1 D5/2"),
    L("चल पड़े हम, सुबह से शाम", "Chal pade hum, subah se shaam", "1 2 1 2 1 1",
      "C#5/2 B4/1 A4/2 E4/1 | E4/1 F#4/1 G4/1 A4/3"),
]

C1 = L("लकड़ी का घोड़ा, टगडम- टगडम", "Lakdi ka ghoda, tagdam- tagdam", "2 1 2 2 2",
       "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 G4/1 B4/2 G4/1")
CHORUS = [
    C1,
    L("हवा से बातें, छम- छम- छम", "Hawa se baatein, chham- chham- chham", "2 1 2 1 1 1",
      "A4/1 A4/1 B4/1 C#5/2 A4/1 | F#4/2 A4/1 D5/3"),
    L("नदिया- पर्बत, खेत- खलिहान", "Nadiya- parbat, khet- khalihaan", "3 2 1 3",
      "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 A4/1 G4/1 B4/2"),
    L("घोड़ा मेरा, मेरी जान", "Ghoda mera, meri jaan", "2 2 2 1",
      "E5/2 C#5/1 B4/2 A4/1 | B4/1 C#5/1 D5/4"),
    L("हिन- हिन करके, ता- धिन- ता", "Hin- hin karke, taa- dhin- taa", "1 1 2 1 1 1",
      "D5/1 D5/1 C#5/1 B4/3 | B4/2 A4/1 G4/3"),
    L("जैसे उड़ता बादल- सा", "Jaise udta baadal- sa", "2 2 2 1",
      "A4/2 F#4/1 A4/2 D5/1 | C#5/2 B4/1 A4/3"),
    C1,
    L("चल रे साथी, संग- संग हम", "Chal re saathi, sang- sang hum", "1 1 2 1 1 1",
      "E5/2 C#5/1 B4/2 A4/1 | B4/1 C#5/1 D5/4"),
]

VERSE2 = [
    L("सरसों के पीले खेत मिले", "Sarson ke peele khet mile", "2 1 2 1 2",
      "D4/1 D4/1 F#4/1 A4/2 A4/1 | B4/2 F#4/1 A4/3"),
    L("रस्ते में सौ फूल खिले", "Raste mein sau phool khile", "2 1 1 1 2",
      "B4/2 A4/1 G4/2 B4/1 | A4/2 F#4/1 E4/3"),
    L("नदिया बोली, “रुक जा भाई!”", "Nadiya boli, “ruk ja bhai!”", "3 2 1 1 2",
      "F#4/1 F#4/1 A4/1 A4/2 A4/1 | B4/2 A4/1 F#4/1 D4/2"),
    L("घोड़े ने इक छलाँग लगाई", "Ghode ne ik chhalaang lagaai", "2 1 1 2 3",
      "G4/2 G4/1 B4/1 A4/2 | E4/1 A4/2 B4/1 C#5/1 A4/1"),
    L("पहुँचे मेले, ढोल बजे", "Pahunche mele, dhol baje", "3 2 1 2",
      "A4/1 A4/1 A4/1 B4/2 A4/1 | F#4/2 E4/1 D4/3"),
    L("रंग- बिरंगे झूले सजे", "Rang- birange jhoole saje", "1 3 2 2",
      "G4/2 A4/1 B4/1 B4/2 | C#5/1 C#5/1 B4/1 A4/3"),
    L("“किसका है ये?” सबने पूछा", "“Kiska hai ye?” sabne poochha", "2 1 1 2 2",
      "F#4/2 F#4/1 A4/2 B4/1 | B4/2 A4/1 G4/1 G4/2"),
    L("“मेरा घोड़ा, सबसे ऊँचा!”", "“Mera ghoda, sabse ooncha!”", "2 2 2 2",
      "C#5/2 B4/1 A4/2 E4/1 | E4/1 F#4/1 G4/1 A4/3"),
]

BRIDGE = [
    L("रात हुई, चंदा मुस्काया", "Raat hui, chanda muskaaya", "1 2 2 3",
      "B4/2 A4/1 F#4/2 F#4/1 | B4/2 A4/1 B4/1 D5/2"),
    L("तारों ने इक दीप जलाया", "Taaron ne ik deep jalaaya", "2 1 1 1 3",
      "D5/2 C#5/1 B4/2 A4/1 | A4/2 B4/1 C#5/1 A4/2"),
    L("धीरे- धीरे घर को लौटे", "Dheere- dheere ghar ko laute", "2 2 1 1 2",
      "B4/2 A4/1 F#4/2 E4/1 | G4/2 A4/1 B4/1 G4/2"),
    L("सपनों के पंखों पे बैठे", "Sapnon ke pankhon pe baithe", "2 1 2 1 2",
      "G4/2 E4/1 G4/2 B4/1 | C#5/2 B4/1 A4/1 E4/2"),
]

TAG = [
    L("लकड़ी का घोड़ा, टगडम- टगडम", "Lakdi ka ghoda, tagdam- tagdam", "2 1 2 2 2",
      "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 G4/1 B4/2 G4/1"),
    L("चल रे साथी, संग- संग हम", "Chal re saathi, sang- sang hum", "1 1 2 1 1 1",
      "E5/2 C#5/1 B4/2 A4/1 | B4/1 C#5/1 D5/16"),
]

# Instrumental melodies (D-based), same "PITCH/eighths" format, 'r' = rest
INTRO_FLUTE = " ".join(l["mel"] for l in CHORUS[:4])
INTERLUDE_SITAR = ("F#5/1 E5/1 D5/1 B4/2 A4/1 | B4/1 D5/1 E5/1 D5/2 B4/1 | "
                   "C#5/1 E5/1 A5/2 G5/1 E5/1 | F#5/2 E5/1 D5/3")
INTERLUDE_SHEHNAI = ("B4/2 C#5/1 D5/2 E5/1 | F#5/2 E5/1 D5/1 B4/2 | "
                     "C#5/1 D5/1 E5/1 F#5/1 G5/1 A5/1 | A5/4 G5/1 E5/1")
OUTRO_CELESTA = " ".join(l["mel"] for l in CHORUS[:2]) + " | " + \
    "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 G4/1 B4/2 G4/1 | A4/2 C#5/1 E5/3 | D5/6"

CH_VERSE = "D D G A D Bm G A D D G A Bm G A A"
CH_CHORUS = "D G A D D G A D Bm G D A D G A D"
CH_INTER = "Bm G A D Bm G A A"
CH_BRIDGE = "Bm G D A Bm G Em A"
CH_BUILD = "A A"
CH_TAG = "D G A D"   # tag melody: lakdi.. (D G) chal re saathi (A) hum (D) - see below
CH_OUTRO = "D G D A G A D D"

# section name, bars, transpose offset, chords, vocal lines, lead voice, scene
SECTIONS = [
    ("intro",   8, -2, CH_CHORUS[:15].split()[:8] if False else "D G A D D G A D".split(), [], None, "dawn"),
    ("verse1", 16, -2, CH_VERSE.split(), VERSE1, "child", "village"),
    ("chorus1", 16, -2, CH_CHORUS.split(), CHORUS, "choir", "fields"),
    ("inter",   8, -2, CH_INTER.split(), [], None, "sky"),
    ("verse2", 16, -2, CH_VERSE.split(), VERSE2, "child", "river"),
    ("chorus2", 16, -2, CH_CHORUS.split(), CHORUS, "choir", "mela"),
    ("bridge",  8, -2, CH_BRIDGE.split(), BRIDGE, "papa", "night"),
    ("build",   2, 0, CH_BUILD.split(), [], None, "rise"),
    ("chorus3", 16, 0, CH_CHORUS.split(), CHORUS, "grand", "palace"),
    ("tag",     4, 0, "D G A D".split(), TAG, "grand", "palace"),
    ("outro",   8, 0, CH_OUTRO.split(), [], None, "home"),
]
# NB: tag is 2 lines: line 1 over 2 bars (D G), line 2 'chal re saathi' bar 3 (A) then hum held.
TAG_BARS = 6  # tag spans 6 bars (2 + 4) – override below

SPOKEN = [
    # (time in bars, voice, hindi, roman, kind)
    (4.0 - 0.28, "child", "चलो!", "Chalo!", "shout"),
    (89.0 - 0.1, "child", "चलो, उड़ चलें!", "Chalo, ud chalein!", "shout"),
]
OUTRO_SPOKEN = [
    (0.0 + 2.0, "child", "कल फिर चलेंगे…", "Kal phir chalenge…", "soft"),
    (0.0 + 4.6, "child", "टगडम… टगडम…", "Tagdam… tagdam…", "whisper"),
]


def parse_mel(mel):
    out = []
    for tok in mel.replace("|", " ").split():
        p, d = tok.split("/")
        out.append((None if p == "r" else pitch(p), float(d)))
    return out


def tokens(words):
    """split display words: returns list of (core, joiner) where joiner is text after."""
    toks = []
    for w in words.split(" "):
        m = re.fullmatch(r"([“\"]?)(.*?)([,!?…”\"]*)(-?)", w)
        pre, core, punct, hy = m.groups()
        toks.append(dict(pre=pre, core=core, post=punct + ("-" if hy else ""), hy=bool(hy)))
    return toks


def build():
    t_bar = lambda b: LEAD_IN + b * BAR
    song = dict(title_hi="लकड़ी का घोड़ा", title_ro="Lakdi Ka Ghoda", eighth=EIGHTH, bar=BAR,
                sections=[], bars=[], lines=[], spoken=[], instr=[])
    bar = 0
    sections = list(SECTIONS)
    # tag takes 6 bars: line1 (2 bars) + line2 (4 bars)
    for name, nbars, off, chords, lines, voice, scene in sections:
        if name == "tag":
            nbars = 6
            chords = "D G A D D D".split()
        start = bar
        song["sections"].append(dict(name=name, bar0=start, bars=nbars, t0=t_bar(start),
                                     t1=t_bar(start + nbars), offset=off, scene=scene, voice=voice))
        for i in range(nbars):
            c = chord(chords[i % len(chords)])
            c["root"] = (c["root"] + off) % 12
            song["bars"].append(dict(bar=start + i, t=t_bar(start + i), section=name, offset=off, chord=c,
                                     sym=chords[i % len(chords)]))
        # vocal lines
        lb = start
        for li, ln in enumerate(lines):
            mel = parse_mel(ln["mel"])
            syl = [int(x) for x in ln["syl"].split()]
            hi = tokens(ln["hi"]); ro = tokens(ln["ro"])
            assert len(hi) == len(syl) == len(ro), (name, li, ln["hi"], len(hi), len(syl), len(ro))
            assert sum(syl) == len([m for m in mel if m[0] is not None]), (name, li, ln["hi"], sum(syl), len(mel))
            notes = []
            e = 0.0
            for p, d in mel:
                if p is not None:
                    notes.append(dict(t=t_bar(lb) + e * EIGHTH, dur=d * EIGHTH, midi=p + off, eighths=d))
                e += d
            nb = int(round(e / 6.0))
            words = []
            k = 0
            for wi, (h, r, s) in enumerate(zip(hi, ro, syl)):
                words.append(dict(hi=h, ro=r, nsyl=s, syl0=k))
                k += s
            song["lines"].append(dict(section=name, index=li, voice=voice, t0=t_bar(lb), t1=t_bar(lb + nb),
                                      bars=nb, notes=notes, words=words,
                                      tts=" ".join(w["hi"]["core"] for w in words),
                                      text_hi=ln["hi"], text_ro=ln["ro"]))
            lb += nb
        bar += nbars
    song["total_bars"] = bar
    song["duration"] = t_bar(bar)
    sec = {s["name"]: s for s in song["sections"]}
    for b, v, hi, ro, kind in SPOKEN:
        song["spoken"].append(dict(t=t_bar(b), voice=v, tts=hi.replace("!", "!").replace("…", ","), text_hi=hi,
                                   text_ro=ro, kind=kind))
    for b, v, hi, ro, kind in OUTRO_SPOKEN:
        song["spoken"].append(dict(t=sec["outro"]["t0"] + b * BAR, voice=v, tts=hi.replace("…", ","),
                                   text_hi=hi, text_ro=ro, kind=kind))

    def instr(name, inst, sect, mel, bar_off=0, octave=0):
        s = sec[sect]
        e = 0.0
        notes = []
        for p, d in parse_mel(mel):
            if p is not None:
                notes.append(dict(t=t_bar(s["bar0"] + bar_off) + e * EIGHTH, dur=d * EIGHTH,
                                  midi=p + s["offset"] + 12 * octave))
            e += d
        song["instr"].append(dict(name=name, inst=inst, section=sect, notes=notes))

    instr("intro_flute", "bansuri", "intro", INTRO_FLUTE, 0, 0)
    instr("inter_sitar", "sitar", "inter", INTERLUDE_SITAR, 0, 0)
    instr("inter_shehnai", "shehnai", "inter", INTERLUDE_SHEHNAI, 4, 0)
    instr("outro_celesta", "celesta", "outro", OUTRO_CELESTA, 0, 1)
    os.makedirs(BUILD, exist_ok=True)
    with open(os.path.join(BUILD, "song.json"), "w") as f:
        json.dump(song, f, ensure_ascii=False, indent=1)
    return song


if __name__ == "__main__":
    s = build()
    print("bars", s["total_bars"], "duration %.2fs" % s["duration"], "lines", len(s["lines"]))
    for x in s["sections"]:
        print("  %-8s bar %3d  t=%6.2f-%6.2f  off=%+d  %s" % (x["name"], x["bar0"], x["t0"], x["t1"], x["offset"], x["scene"]))
