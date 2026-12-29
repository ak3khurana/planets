"""The six songs of 'छोटा दाऊद, बड़ा परमेश्वर' — lyrics, melodies and chords.

Format
  key     : the written key (the arranger voices chords in it)
  bpm, meter (beats per bar)
  sections: list of {name, chords: [one chord per bar], lines: [(singer, lyric, melody)], inst: bool}
  lyric   : spoken syllables separated by '-' inside words (Hindi schwa deletion respected:
            'परमेश्वर' is पर-मेश्-वर, 'नाम' is one syllable)
  melody  : one token per sung syllable — NOTE:beats, 'r:beats' rests, 'A4:0.5+B4:0.5' melisma
  Lines in a section run back to back; their beats must fill the section's bars exactly.
  Melodies are written at concert pitch for a child/female voice; low singers (गोलियत) are
  written an octave down. Singer names map to voices in studio/audio/voices.py.
"""

SONGS = {}

# ---------------------------------------------------------------------------------------------
# 1. आनंद बगिया — theme. Bright call-and-response, D major.
SONGS["theme"] = dict(
    title="आनंद बगिया", key="D", mode="major", bpm=116, meter=4, style="theme",
    sections=[
        dict(name="intro", inst=True, chords=["D", "Bm", "G", "A"], hook="chorus1"),
        dict(name="verse", chords=["D", "D", "G", "D", "G", "A"], lines=[
            ("chhotu", "शाम ढ-ले जब दीप ज-ले,", "A4:0.75 B4:0.25 A4:0.5 F#4:0.5 A4:0.75 B4:0.25 A4:1"),
            ("kids",   "दीप ज-ले!",              "D5:1 B4:0.5 A4:1 r:1.5"),
            ("chhotu", "ना-नी की क-हा-नी च-ले,", "A4:0.5 A4:0.5 B4:0.5 A4:0.5 F#4:0.75 E4:0.25 F#4:0.5 A4:0.5"),
            ("kids",   "क-हा-नी च-ले!",          "D5:0.5 D5:0.5 B4:0.5 A4:0.5 D5:1 r:1"),
            ("chhotu", "छो-टे ब-ड़े सब आ जा-ओ,", "G4:0.5 G4:0.5 B4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:0.5"),
            ("all",    "गीत ख़ु-शी के मिल-के गा-ओ!", "F#4:0.5 G4:0.25 A4:0.25 A4:0.5 B4:0.5 C#5:0.5 C#5:0.5 A4:1"),
        ]),
        dict(name="chorus", chords=["D", "Bm", "G", "A", "D", "Bm", "G", "A"], lines=[
            ("all", "आ-नंद ब-गि-या, आ-नंद ब-गि-या,", "A4:0.5 D5:1 C#5:0.5 B4:0.5 A4:1.5 A4:0.5 B4:1 A4:0.5 G4:0.5 F#4:1.5"),
            ("all", "गी-तों में बाइ-बल की ब-ति-याँ!", "G4:0.5 G4:0.5 G4:0.5 A4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:2 r:2"),
            ("all", "आ-नंद ब-गि-या, आ-नंद ब-गि-या,", "A4:0.5 D5:1 C#5:0.5 B4:0.5 A4:1.5 A4:0.5 B4:1 A4:0.5 G4:0.5 F#4:1.5"),
            ("all", "हर दिन उस-की न-ई ख़ु-शि-याँ!", "G4:0.5 G4:0.5 G4:0.5 A4:0.5 B4:0.5 A4:0.5 G4:0.5 E4:0.5 D4:2 r:2"),
        ]),
        dict(name="outro", inst=True, chords=["G", "A", "D", "D"], hook="tag"),
    ])

# ---------------------------------------------------------------------------------------------
# 2. मेरा चरवाहा — Psalm 23. Lilting 3/4 lullaby-hymn, G major. Chorus is the verse itself.
_c23 = [
    ("chhotu", "य-हो-वा मे-रा चर-वा-हा है,", "D4:1 G4:1 A4:1 B4:2 G4:1 A4:1 B4:1 C5:1 B4:3"),
    ("chhotu", "मु-झे कुछ घ-टी न हो-गी।",    "C5:1 C5:1 C5:1 B4:2 A4:1 G4:1 A4:2 G4:3"),
]
SONGS["charwaha"] = dict(
    title="मेरा चरवाहा", key="G", mode="major", bpm=88, meter=3, style="pastoral",
    sections=[
        dict(name="intro", inst=True, chords=["G", "C", "G", "D"], hook="chorus1"),
        dict(name="chorus", chords=["G", "G", "C", "G", "C", "G", "D", "G"], lines=_c23),
        dict(name="verse1", chords=["G", "Em", "C", "D", "G", "Em", "D", "G"], lines=[
            ("chhotu", "ह-री ह-री घास पे बि-ठा-ता,", "B4:1 B4:1 A4:1 G4:2 E4:1 D4:1 E4:1 G4:1 A4:3"),
            ("chhotu", "ठं-डे झर-ने तक ले जा-ता।",   "B4:1 B4:1 A4:1 G4:2 E4:1 D4:2 F#4:1 G4:3"),
        ]),
        dict(name="verse2", chords=["Em", "Em", "C", "D", "G", "Em", "D", "G"], lines=[
            ("chhotu", "अँ-धे-री घा-टी में च-लूँ जब,", "B4:1 B4:1 A4:1 G4:2 E4:1 D4:1 E4:1 G4:1 A4:3"),
            ("chhotu", "ना ड-रूँ मैं — तू साथ है तब!", "B4:1 C5:1 D5:1 B4:2 A4:1 G4:2 A4:1 G4:3"),
        ]),
        dict(name="chorus2", chords=["G", "G", "C", "G", "C", "G", "D", "G"], lines=_c23),
        dict(name="verse3", chords=["C", "G", "C", "D", "G", "Em", "D", "G"], soft=True, lines=[
            ("chhotu", "जै-से मैं तुम-को सँ-भा-लूँ,",   "B4:1 B4:1 A4:1 G4:2 E4:1 D4:2 G4:1 A4:3"),
            ("chhotu", "वै-से ही वो मु-झे सँ-भा-ले।",   "B4:1 B4:1 A4:1 G4:2 E4:1 D4:1 E4:1 F#4:1 G4:3"),
        ]),
        dict(name="chorus3", chords=["G", "G", "C", "G", "C", "G", "D", "G"], lines=_c23, final=True),
        dict(name="outro", inst=True, chords=["C", "G"], hook="tag"),
    ])

# ---------------------------------------------------------------------------------------------
# 3. मैं हूँ गोलियत — comic villain march, D minor. Written an octave down for गोलियत.
_cgol = [
    ("goliath", "मैं हूँ गो-लि-यत, गो-लि-यत, गो-लि-यत!", "A3:0.5 A3:0.5 D4:1 C4:0.5 A3:1.5 D4:0.5 C4:0.5 A3:1 D4:0.5 C4:0.5 A3:1"),
    ("army",    "किस-में है हिम्-मत? किस-में है हिम्-मत?", "F3:0.5 G3:0.5 A3:0.5 A#3:1 A3:1.5 G3:0.5 A3:0.5 A#3:0.5 C4:1 A3:1.5"),
    ("goliath", "भे-जो को-ई जो मुझ-से ल-ड़े,",          "D4:0.5 D4:0.5 C4:0.5 A3:0.5 A3:0.5 A#3:0.5 A3:0.5 G3:0.5 A3:3 r:1"),
    ("goliath", "को-ई न-हीं? हा हा हा! सब ड-रे!",       "D4:0.5 D4:0.5 C4:0.5 A3:1.5 D4:0.33 D4:0.33 D4:0.34 A3:1 E3:0.5 D3:1.5 r:1"),
]
SONGS["goliath"] = dict(
    title="मैं हूँ गोलियत", key="D", mode="minor", bpm=104, meter=4, style="villain",
    sections=[
        dict(name="intro", inst=True, chords=["Dm", "Dm", "Dm", "A"], hook="stomp"),
        dict(name="verse", chords=["Dm", "Dm", "Dm", "A", "Dm", "Gm", "Dm", "A"], lines=[
            ("goliath", "धम! धम! धम! मैं आ-या,",       "D3:1 D3:1 D3:1 F3:1 A3:2 G3:1 r:1"),
            ("goliath", "ध-र-ती को मैं-ने हि-ला-या!",   "A3:0.5 A3:0.5 A3:1 A#3:0.5 A3:0.5 G3:1 F3:0.5 E3:0.5 D3:2 r:1"),
            ("goliath", "पी-तल का टो-पा, भा-री क-वच,", "D3:1 F3:0.5 F3:0.5 A3:1 A3:1 A#3:0.5 A3:0.5 G3:0.5 A3:1.5 r:1"),
            ("goliath", "दे-खो मु-झे — डर जा-ओ सच!",    "D4:1 C4:1 A3:0.5 A3:1.5 G3:0.5 E3:0.5 C#3:1 D3:1 r:1"),
        ]),
        dict(name="chorus", chords=["Dm", "Dm", "A#", "C", "Gm", "A", "Dm", "A"], lines=_cgol),
        dict(name="whisper", chords=["Dm", "A", "Dm", "A"], lines=[
            ("soldiers", "हम तो छु-पे, हम तो छु-पे…", "F4:0.5 F4:0.5 E4:0.5 D4:1.5 r:1 F4:0.5 F4:0.5 E4:0.5 C#4:1.5 r:1"),
            ("soldiers", "चु-प! चु-प! चु-प!",          "D4:0.5 D4:0.5 r:0.5 D4:0.5 D4:0.5 r:0.5 D4:0.5 D4:0.5 r:4"),
        ]),
        dict(name="chorus2", chords=["Dm", "Dm", "A#", "C", "Gm", "A", "Dm", "A"], lines=_cgol, final=True),
        dict(name="outro", inst=True, chords=["Dm", "Dm"], hook="stomp_end"),
    ])

# ---------------------------------------------------------------------------------------------
# 4. पाँच कंकड़ — counting song at the brook. Playful, G major.
_k = [
    ("chhotu", "एक कं-कड़, दो कं-कड़,",   "G4:0.5 G4:0.5 B4:1 A4:0.5 A4:0.5 C5:1"),
    ("kids",   "एक! दो!",               "G4:1 A4:1 r:2"),
    ("chhotu", "तीन कं-कड़, चार!",        "B4:0.5 C5:0.5 D5:1 G4:1 r:1"),
    ("kids",   "तीन! चार!",             "B4:1 D5:1 r:2"),
    ("chhotu", "पाँच चिक-ने कं-कड़ ले-कर,", "D5:1 B4:0.5 B4:0.5 C5:0.5 A4:0.5 B4:0.5 G4:0.5"),
    ("chhotu", "दा-ऊद है तै-यार!",         "A4:0.5 B4:0.5 C5:1 D5:0.5 G4:1.5"),
    ("kids",   "पाँच!",                  "D5:1 r:7"),
]
SONGS["kankad"] = dict(
    title="पाँच कंकड़", key="G", mode="major", bpm=112, meter=4, style="playful",
    sections=[
        dict(name="intro", inst=True, chords=["G", "D"], hook="plink"),
        dict(name="a1", chords=["G", "G", "G", "G", "C", "D", "G", "G"], lines=_k),
        dict(name="a2", chords=["G", "G", "G", "G", "C", "D", "G", "G"], lines=_k, final=True),
    ])

# ---------------------------------------------------------------------------------------------
# 5. मेरा परमेश्वर बड़ा है — the anthem. C major, final choruses lifted to D major.
_chorus = [
    ("all", "ब-ड़ा है, ब-ड़ा है,",                "G4:0.5 A4:0.5 G4:2 r:1 E4:0.5 F4:0.5 E4:2 r:1"),
    ("all", "मे-रा पर-मेश्-वर ब-ड़ा है!",          "C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:1 A4:0.5 B4:0.5 C5:3 r:1"),
    ("all", "प-हा-ड़ों से ब-ड़ा, सा-गर से ब-ड़ा,",  "A4:0.5 A4:0.5 A4:0.5 G4:0.5 F4:0.5 A4:1.5 G4:0.5 G4:0.5 F4:0.5 E4:0.5 G4:2"),
    ("all", "हर दा-नव से ब-ड़ा है!",              "F4:0.5 A4:0.5 C5:0.5 B4:0.5 A4:0.5 B4:0.5 C5:3 r:2"),
]
_bridge = [
    ("chhotu", "छो-टा हूँ मैं, छो-टा स-ही,",       "E4:1 D4:0.5 C4:0.5 D4:2 E4:1 D4:0.5 C4:0.5 A3:2"),
    ("chhotu", "पर मे-रा प्र-भु छो-टा न-हीं!",     "A4:0.5 A4:0.5 A4:0.5 G4:0.5 F4:1 E4:1 F4:0.5 G4:0.5 G4:3"),
    ("all",    "डर भा-गे जब नाम लूँ उस-का,",       "A4:0.5 A4:1 G4:0.5 A4:0.5 C5:1 B4:0.5 A4:1 G4:1 r:2"),
    ("all",    "जीत उ-सी की, यु-द्ध उ-सी का!",      "C5:1 B4:0.5 C5:0.5 D5:1 D5:0.5 D5:0.5 B4:0.5 C5:0.5 D5:2 r:1"),
]
_CH = ["C", "Am", "F", "C", "F", "C", "Dm", "C"]
SONGS["anthem"] = dict(
    title="मेरा परमेश्वर बड़ा है", key="C", mode="major", bpm=120, meter=4, style="anthem",
    sections=[
        dict(name="intro", inst=True, chords=["C", "F", "G", "G"], hook="fanfare"),
        dict(name="verse1", chords=["C", "G", "C", "G", "Am", "F", "Dm", "G"], lines=[
            ("chhotu", "तू आ-ता है तल-वार ले-कर,",           "E4:0.5 G4:1 G4:0.5 G4:0.5 A4:0.5 G4:1 E4:1 D4:1 r:2"),
            ("chhotu", "भा-ला और ढाल हाथ में ले-कर,",         "E4:0.5 G4:0.5 G4:0.5 A4:1 G4:1 E4:0.5 E4:1 D4:1 r:2"),
            ("chhotu", "पर मैं आ-ता हूँ य-हो-वा के नाम से,",   "C5:0.5 C5:0.5 C5:0.5 B4:0.5 A4:1 A4:0.5 B4:0.5 C5:1 A4:0.5 G4:1 E4:1 r:0.5"),
            ("chhotu", "से-ना-ओं के पर-मेश्-वर के नाम से!",    "A4:0.5 A4:0.5 A4:0.5 G4:0.5 F4:0.5 F4:0.5 E4:0.5 D4:0.5 F4:1 G4:2 r:1"),
        ]),
        dict(name="chorus1", chords=_CH, lines=_chorus),
        dict(name="verse2", chords=["C", "C", "Am", "G", "C", "G", "F", "G"], lines=[
            ("chhotu", "घूँ घूँ घूँ घू-मा गो-फन,",        "G4:0.5 G4:0.5 G4:0.5 A4:0.5 G4:1 E4:0.5 G4:0.5 r:4"),
            ("chhotu", "सूँ सूँ सूँ उ-ड़ा पत्-थर,",       "A4:0.5 B4:0.5 C5:0.5 C5:0.5 D5:1 C5:0.5 A4:0.5 r:4"),
            ("chhotu", "टन्न! ल-गा मा-थे पर उस-के,",     "C5:1 G4:0.5 G4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 G4:1 r:3"),
            ("all",    "ध-ड़ाम! गि-रा वो ध-र-ती पर!",     "C4:0.5 C4:1.5 E4:0.5 D4:0.5 C4:0.5 E4:0.5 G4:0.5 F4:0.5 G4:1 r:2"),
        ]),
        dict(name="chorus2", chords=_CH, lines=_chorus),
        dict(name="bridge", chords=["Am", "Em", "F", "G", "Am", "Em", "F", "G"], lines=_bridge),
        dict(name="chorus3", chords=_CH, lines=_chorus, transpose=2),
        dict(name="chorus4", chords=_CH, lines=_chorus, transpose=2, final=True),
        dict(name="outro", inst=True, chords=["C", "C"], hook="fanfare_end", transpose=2),
    ])

# reprise at the festival: chorus, bridge, chorus (lifted)
SONGS["anthem_reprise"] = dict(
    title="मेरा परमेश्वर बड़ा है (रिप्राइज़)", key="C", mode="major", bpm=116, meter=4, style="anthem",
    sections=[
        dict(name="intro", inst=True, chords=["C", "G"], hook="soft"),
        dict(name="chorus1", chords=_CH, lines=[("chhotu", l, m) for _, l, m in _chorus], soft=True),
        dict(name="bridge", chords=["Am", "Em", "F", "G", "Am", "Em", "F", "G"], lines=_bridge),
        dict(name="chorus2", chords=_CH, lines=_chorus, transpose=2, final=True),
        dict(name="outro", inst=True, chords=["C", "C"], hook="fanfare_end", transpose=2),
    ])

# ---------------------------------------------------------------------------------------------
# 6. आशीष — Numbers 6:24–26, the closing blessing (same melody every episode). F major 3/4.
SONGS["aashish"] = dict(
    title="आशीष", key="F", mode="major", bpm=72, meter=3, style="lullaby",
    sections=[
        dict(name="intro", inst=True, chords=["F", "Bb", "F", "C"], hook="chorus1"),
        dict(name="b1", chords=["F", "Dm", "Bb", "C", "F", "Bb", "C", "F"], lines=[
            ("nani", "य-हो-वा तु-झे आ-शीष दे,",      "C4:1 F4:1 G4:1 A4:1 C5:2 A#4:2 A4:1 G4:3"),
            ("nani", "और ते-री रक्-षा क-रे;",          "A4:1 A#4:1 C5:1 D5:1.5 C5:1.5 G4:1 F4:2 r:3"),
        ]),
        dict(name="b2", chords=["F", "F", "Bb", "F", "Bb", "F", "C", "F"], lines=[
            ("nani", "य-हो-वा अप-ना मुख चम-का-ए,",    "C4:1 F4:1 G4:1 A4:2 G4:1 A4:1 C5:1 D5:1 C5:3"),
            ("nani", "और तुझ पर अ-नु-ग्रह क-रे;",      "D5:1 C5:1 A#4:1 A4:1 G4:1 A4:1 G4:1 F4:2 r:3"),
        ]),
        dict(name="b3", chords=["F", "F", "Bb", "F", "Gm", "C", "F", "F"], lines=[
            ("nani", "य-हो-वा अप-ना मुख ते-री ओर क-रे,", "C4:1 F4:1 G4:1 A4:1 A#4:1 C5:1 D5:1 D5:1 C5:1 A#4:1 A4:2"),
            ("nani", "और तु-झे शां-ति दे।",             "G4:1 A4:1 A#4:1 A4:2 G4:1 F4:6"),
        ]),
        dict(name="amen", chords=["F", "Dm", "Bb", "F"], final=True, lines=[
            ("all", "आ-मीन, आ-मीन।", "C5:2 A4:4 A#4:2 F4:4"),
        ]),
        dict(name="outro", inst=True, chords=["Bb", "F"], hook="tag"),
    ])
