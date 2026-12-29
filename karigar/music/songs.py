"""Songs of Episode 1 — lyrics, syllables, melodies, chords, form.

Melody tokens: "PITCH/n" (n subdivision units) per syllable, "R/n" a rest.
Pitches are written in a reference key; `offset` transposes (semitones).
Syllable counts per word let the singer map TTS words onto notes.
A line: (voice, hindi, roman, syllables-per-word, melody)
"""
import re

NOTE_PC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def pitch(name):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", name)
    pc = NOTE_PC[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + pc


def parse_mel(mel):
    out = []
    for tok in mel.replace("|", " ").split():
        p, d = tok.split("/")
        out.append((None if p == "R" else pitch(p), float(d)))
    return out


L = lambda v, hi, ro, syl, mel: dict(voice=v, hi=hi, ro=ro, syl=syl, mel=mel)

# ===================================================================== CHORUS
# The signature hook of the series (reference key D, 6/8 eighth units).
CH = dict(
    c1=("लकड़ी का घोड़ा, टगडम- टगडम", "Lakdi ka ghoda, tagdam- tagdam", "2 1 2 2 2",
        "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 G4/1 B4/2 G4/1"),
    c2=("हवा से बातें, छम- छम- छम", "Hawa se baatein, chham- chham- chham", "2 1 2 1 1 1",
        "A4/1 A4/1 B4/1 C#5/2 A4/1 | F#4/2 A4/1 D5/3"),
    c3=("नदिया- पर्बत, खेत- खलिहान", "Nadiya- parbat, khet- khalihaan", "3 2 1 3",
        "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 A4/1 G4/1 B4/2"),
    c4=("घोड़ा मेरा, मेरी जान", "Ghoda mera, meri jaan", "2 2 2 1",
        "E5/2 C#5/1 B4/2 A4/1 | B4/1 C#5/1 D5/4"),
    c4b=("देखूँगा मैं सारा जहान", "Dekhoonga main saara jahaan", "3 1 2 2",
         "E5/1 E5/2 C#5/1 B4/1 A4/1 | B4/1 C#5/1 D5/4"),
    c5=("हिन- हिन करके, ता- धिन- ता", "Hin- hin karke, taa- dhin- taa", "1 1 2 1 1 1",
        "D5/1 D5/1 C#5/1 B4/3 | B4/2 A4/1 G4/3"),
    c6=("जैसे उड़ता बादल- सा", "Jaise udta baadal- sa", "2 2 2 1",
        "A4/2 F#4/1 A4/2 D5/1 | C#5/2 B4/1 A4/3"),
    c8=("चल रे साथी, संग- संग हम", "Chal re saathi, sang- sang hum", "1 1 2 1 1 1",
        "E5/2 C#5/1 B4/2 A4/1 | B4/1 C#5/1 D5/4"),
    c8b=("बनाने वाले का प्यार हरदम", "Banaane waale ka pyaar hardam", "3 2 1 1 2",
         "E5/1 E5/1 C#5/1 B4/2 A4/1 | B4/1 C#5/1 E5/2 D5/2"),
)
CH_CHORDS = "D D G A | D Bm G A | D D G D | Em A D D"   # one chord per bar, 16 bars
CH_CHORDS_B = "D D G A | D Bm G A | D D G D | Em A D D"


def chorus(voice, last="c8", line4="c4"):
    keys = ["c1", "c2", "c3", line4, "c5", "c6", "c1", last]
    return [L(voice, *CH[k]) for k in keys]


SONGS = {}

# ===================================================================== JINGLE
SONGS["jingle"] = dict(
    title="कारीगर के खिलौने", bpm=96 * 3, unit=1, meter=6, offset=0, style="gallop",
    form=[
        dict(name="lead", bars=2, chords="D G", lines=[]),
        dict(name="sing", bars=2, chords="D A", lines=[
            L("CHOIR", "का- री- गर के खि- लौ- ने!", "Kaa- ri- gar ke khi- lau- ne!", "1 1 1 1 1 1 1",
              "A4/1 B4/1 D5/2 D5/1 E5/1 | F#5/2 D5/4")]),
        dict(name="tail", bars=3, chords="G A D", lines=[]),
    ])

# ===================================================================== TAGDAM
SONGS["tagdam"] = dict(
    title="टगडम-टगडम", bpm=96 * 3, unit=1, meter=6, offset=-2, style="gallop",
    form=[
        dict(name="intro", bars=4, chords="D G A D", lines=[], hook=True),
        dict(name="verse1", bars=16, chords="D D G A | D Bm G A | D D G A | D G A A", lines=[
            L("CHANDU", "चाँद ने खिड़की से झाँका", "Chaand ne khidki se jhaanka", "1 1 2 1 2",
              "D4/2 F#4/1 A4/2 A4/1 | B4/2 A4/1 F#4/3"),
            L("CHANDU", "जागा लकड़ी का बाँका", "Jaaga lakdi ka baanka", "2 2 1 2",
              "G4/2 B4/1 A4/2 F#4/1 | E4/2 F#4/1 D4/3"),
            L("CHANDU", "पहिए मेरे गोल- गोल", "Pahiye mere gol- gol", "3 2 1 1",
              "D4/1 F#4/1 A4/1 B4/2 A4/1 | D5/3 A4/3"),
            L("CHANDU", "रंग हैं मेरे अनमोल", "Rang hain mere anmol", "1 1 2 2",
              "B4/2 A4/1 G4/2 F#4/1 | E4/1 D4/5"),
            L("GOLU", "गोलू बोला, “आओ यार!”", "Golu bola, “aao yaar!”", "2 2 2 1",
              "A4/1 B4/1 A4/2 F#4/2 | A4/2 B4/1 D5/3"),
            L("MITTHU", "मिट्ठू गाए बारंबार", "Mitthu gaaye baarambaar", "2 2 3",
              "D5/2 C#5/1 B4/2 A4/1 | B4/2 A4/1 E4/3"),
            L("CHOIR", "मेज़ पे मेला, रात सुहानी", "Mez pe mela, raat suhaani", "1 1 2 1 3",
              "F#4/1 A4/1 B4/2 A4/1 | D5/2 C#5/1 B4/2 A4/2"),
            L("CHOIR", "शुरू हुई अपनी कहानी", "Shuru hui apni kahaani", "2 2 2 3",
              "B4/1 B4/1 A4/1 G4/1 F#4/1 E4/1 | F#4/1 G4/2 A4/3"),
        ]),
        dict(name="chorus", bars=16, chords=CH_CHORDS, lines=chorus("CHOIR", line4="c4b")),
        dict(name="dance", bars=4, chords="D G A D", lines=[], hook=True),
        dict(name="verse2", bars=8, chords="D D G A | D G A A", lines=[
            L("CHANDU", "लट्टू नाचे, फिरकी घूमे", "Lattu naache, phirki ghoome", "2 2 2 2",
              "D4/1 F#4/1 A4/2 A4/1 | B4/1 A4/1 F#4/2 A4/3"),
            L("CHANDU", "गुड़िया रानी झूला झूमे", "Gudiya raani jhoola jhoome", "3 2 2 2",
              "G4/1 G4/1 B4/1 A4/2 F#4/1 | E4/1 F#4/1 G4/1 A4/3"),
            L("CHOIR", "ढम- ढम ढोलक, छन- छन घुँघरू", "Dham- dham dholak, chhan- chhan ghunghroo", "1 1 2 1 1 2",
              "D5/1 D5/1 B4/2 A4/1 | B4/1 B4/1 A4/2 F#4/3"),
            L("CHOIR", "नाचें सारे, मैं भी शुरू!", "Naachen saare, main bhi shuru!", "2 2 1 1 2",
              "E4/1 F#4/1 G4/2 A4/1 B4/1 | C#5/1 D5/1 D5/4"),
        ]),
        dict(name="chorus2", bars=16, chords=CH_CHORDS, lines=chorus("CHOIR", line4="c4b"), lift=True),
        dict(name="end", bars=2, chords="D D", lines=[], ending=True),
    ])

# ====================================================================== TURBO
SONGS["turbo"] = dict(
    title="टर्बो-टर्बो", bpm=124 * 2, unit=1, meter=8, offset=0, style="electro",
    form=[
        dict(name="intro", bars=4, chords="Em C D Em", lines=[]),
        dict(name="verse", bars=8, chords="Em Em C C | D D Em Em", lines=[
            L("TURBO", "वूँ- वूँ! रास्ता दो, टर्बो आया", "Voon- voon! Raasta do, Turbo aaya", "1 1 2 1 2 2",
              "E5/2 D5/2 B4/1 B4/1 D5/2 | E5/1 E5/1 G5/2 E5/4"),
            L("TURBO", "चम- चम लाइटें, सबको भाया", "Cham- cham laaiten, sabko bhaaya", "1 1 3 2 2",
              "E5/1 E5/1 D5/1 B4/1 D5/2 R/2 | E5/1 D5/1 G5/2 E5/4"),
            L("TURBO", "बटन दबाओ, फ़र्राटा भरूँ", "Batan dabaao, farraata bharoon", "2 3 3 2",
              "B4/1 B4/1 D5/1 D5/1 E5/2 R/2 | E5/1 D5/1 B4/1 A4/1 B4/4"),
            L("TURBO", "किसी से भी ना मैं डरूँ!", "Kisi se bhi na main daroon!", "2 1 1 1 1 2",
              "E5/1 E5/1 D5/1 B4/1 D5/2 E5/2 | G5/2 E5/6"),
        ]),
        dict(name="chorus", bars=8, chords="Em C D Em | Em C D B", lines=[
            L("TURBO", "टर्बो- टर्बो, चमचम- चमचम", "Turbo- turbo, chamcham- chamcham", "2 2 2 2",
              "E5/1 E5/1 G5/1 E5/1 R/4 | D5/1 D5/1 B4/1 D5/1 R/4"),
            L("TURBO", "बीप- बीप- बीप, धमधम- धमधम", "Beep- beep- beep, dhamdham- dhamdham", "1 1 1 2 2",
              "B5/1 B5/1 B5/2 R/4 | E4/1 E4/1 G4/1 A4/1 R/4"),
            L("TURBO", "मेरे आगे सारे कम", "Mere aage saare kam", "2 2 2 1",
              "E5/1 D5/1 B4/2 D5/2 R/2 | E5/2 G5/2 E5/4"),
            L("TURBO", "टर्बो- टर्बो, चमचम- चमचम!", "Turbo- turbo, chamcham- chamcham!", "2 2 2 2",
              "E5/1 E5/1 G5/1 E5/1 R/4 | D5/1 D5/1 B4/1 E5/5"),
        ]),
        dict(name="end", bars=2, chords="Em Em", lines=[], ending=True),
    ])

# ===================================================================== LAMENT
SONGS["lament"] = dict(
    title="मैं तो बस लकड़ी का हूँ", bpm=72 * 2, unit=1, meter=8, offset=0, style="lament",
    form=[
        dict(name="intro", bars=2, chords="Am F", lines=[]),
        dict(name="verse", bars=8, chords="Am Am F E | Dm Am E Am", lines=[
            L("CHANDU", "मैं तो बस लकड़ी का हूँ", "Main to bas lakdi ka hoon", "1 1 1 2 1 1",
              "E4/2 E4/1 A4/1 C5/2 B4/2 | A4/2 G4/6"),
            L("CHANDU", "ना चमकूँ, ना दौड़ूँ", "Na chamkoon, na daudoon", "1 2 1 2",
              "A4/2 C5/2 B4/4 | G4/2 A4/2 E4/4"),
            L("CHANDU", "किसको चाहिए ऐसा घोड़ा", "Kisko chaahiye aisa ghoda", "2 3 2 2",
              "A4/1 A4/1 C5/2 B4/1 A4/1 G4/2 | A4/2 F4/2 E4/4"),
            L("CHANDU", "जो ख़ुद से चल ना पाए थोड़ा", "Jo khud se chal na paaye thoda", "1 1 1 1 1 2 2",
              "E4/1 A4/1 A4/1 C5/2 B4/1 A4/2 G4/2 | G#4/2 A4/4"),
        ]),
        dict(name="end", bars=1, chords="Am", lines=[], ending=True),
    ])

# ====================================================================== MAKER
SONGS["maker"] = dict(
    title="तू अनमोल है", bpm=54 * 3, unit=1, meter=6, offset=0, style="lullaby",
    form=[
        dict(name="intro", bars=2, chords="G C", lines=[]),
        dict(name="verse1", bars=8, chords="G D Em C | G D C D", lines=[
            L("DADA", "तेरी हर इक धारी मैंने", "Teri har ik dhaari maine", "2 1 1 2 2",
              "D4/1 G4/1 A4/1 B4/1 B4/2 | A4/1 G4/2 A4/3"),
            L("DADA", "रंगी अपने हाथों से", "Rangi apne haathon se", "2 2 2 1",
              "B4/2 A4/1 G4/2 E4/1 | D4/2 E4/1 G4/3"),
            L("DADA", "तेरा हर इक पहिया मैंने", "Tera har ik pahiya maine", "2 1 1 3 2",
              "D4/1 G4/1 A4/1 B4/1 C5/1 B4/1 | A4/1 G4/2 A4/3"),
            L("DADA", "घुमाया बड़े प्यार से", "Ghumaaya bade pyaar se", "3 2 1 1",
              "B4/1 D5/2 B4/1 A4/1 G4/1 | A4/3 G4/3"),
        ]),
        dict(name="chorus", bars=8, chords="C D G Em | C D G G", lines=[
            L("DADA", "तू अनमोल है, तू मेरा है", "Tu anmol hai, tu mera hai", "1 2 1 1 2 1",
              "D5/2 D5/1 E5/2 D5/1 | B4/2 A4/1 G4/2 A4/1"),
            L("DADA", "मैंने गढ़ा, तू मेरा है", "Maine gadha, tu mera hai", "2 2 1 2 1",
              "G4/1 A4/1 B4/2 D5/2 | E5/2 D5/1 B4/2 A4/1"),
            L("DADA", "ना चमक से, ना रफ़्तार से", "Na chamak se, na raftaar se", "1 2 1 1 2 1",
              "D5/1 D5/1 E5/2 D5/1 B4/1 | C5/1 B4/2 A4/3"),
            L("DADA", "तेरा मोल है मेरे प्यार से", "Tera mol hai mere pyaar se", "2 1 1 2 1 1",
              "G4/1 A4/1 B4/2 A4/1 G4/1 | F#4/1 A4/2 G4/3"),
        ]),
        dict(name="verse2", bars=8, chords="G D Em C | G D C D", lines=[
            L("CHANDU", "टूटा पहिया, बिखरा रंग", "Toota pahiya, bikhra rang", "2 3 2 1",
              "B4/2 A4/1 G4/1 A4/1 B4/1 | D5/2 B4/1 A4/3"),
            L("CHANDU", "फिर भी आप रहे मेरे संग", "Phir bhi aap rahe mere sang", "1 1 1 2 2 1",
              "G4/1 A4/1 B4/2 A4/1 G4/1 | E4/1 F#4/1 G4/4"),
            L("DADA", "टूटे को मैं जोड़ूँगा", "Toote ko main jodoonga", "2 1 1 3",
              "D5/2 B4/1 A4/2 G4/1 | A4/1 B4/2 A4/3"),
            L("DADA", "तुझको कभी ना छोड़ूँगा", "Tujhko kabhi na chhodoonga", "2 2 1 3",
              "D5/1 D5/1 E5/1 D5/1 B4/2 | A4/1 B4/2 G4/3"),
        ]),
        dict(name="chorus2", bars=8, chords="C D G Em | C D G G", duet=True, lines=[
            L("DUET", "तू अनमोल है, तू मेरा है", "Tu anmol hai, tu mera hai", "1 2 1 1 2 1",
              "D5/2 D5/1 E5/2 D5/1 | B4/2 A4/1 G4/2 A4/1"),
            L("DUET", "मैंने गढ़ा, तू मेरा है", "Maine gadha, tu mera hai", "2 2 1 2 1",
              "G4/1 A4/1 B4/2 D5/2 | E5/2 D5/1 B4/2 A4/1"),
            L("DUET", "ना चमक से, ना रफ़्तार से", "Na chamak se, na raftaar se", "1 2 1 1 2 1",
              "D5/1 D5/1 E5/2 D5/1 B4/1 | C5/1 B4/2 A4/3"),
            L("DUET", "तेरा मोल है मेरे प्यार से", "Tera mol hai mere pyaar se", "2 1 1 2 1 1",
              "G4/1 A4/1 B4/2 A4/1 G4/1 | F#4/1 A4/2 G4/3"),
        ]),
        dict(name="end", bars=2, chords="C G", lines=[], ending=True),
    ])

# ===================================================================== FINALE
SONGS["finale"] = dict(
    title="लकड़ी का घोड़ा", bpm=96 * 3, unit=1, meter=6, offset=-2, style="gallop",
    form=[
        dict(name="intro", bars=4, chords="D G A D", lines=[], hook=True),
        dict(name="verse", bars=8, chords="D D G A | D G A A", lines=[
            L("MUNNI", "पीली सरसों, नीला अंबर", "Peeli sarson, neela ambar", "2 2 2 2",
              "D4/1 F#4/1 A4/2 A4/1 | B4/1 A4/1 F#4/2 A4/3"),
            L("MUNNI", "घोड़ा मेरा, सबसे सुंदर", "Ghoda mera, sabse sundar", "2 2 2 2",
              "G4/1 B4/1 A4/2 F#4/1 | E4/1 F#4/1 G4/2 A4/3"),
            L("MUNNI", "डोरी थामी, साथ चले हम", "Dori thaami, saath chale hum", "2 2 1 2 1",
              "F#4/1 A4/1 B4/2 A4/1 | D5/1 C#5/1 B4/2 A4/3"),
            L("MUNNI", "संग- संग गाएँ, टगडम- टगडम", "Sang- sang gaayen, tagdam- tagdam", "1 1 2 2 2",
              "B4/1 B4/1 A4/2 G4/1 | F#4/1 E4/1 F#4/2 A4/3"),
        ]),
        dict(name="chorus", bars=16, chords=CH_CHORDS, lines=chorus("CHOIR")),
        dict(name="build", bars=2, chords="A A", lines=[], build=True),
        dict(name="chorus2", bars=16, chords=CH_CHORDS, lines=chorus("GRAND", last="c8b"), offset=0, lift=True),
        dict(name="tag", bars=3, chords="G A D", offset=0, lines=[
            L("GRAND", "बनाने वाले का प्यार हरदम!", "Banaane waale ka pyaar hardam!", "3 2 1 1 2",
              "E5/1 E5/1 C#5/1 B4/2 A4/1 | B4/1 C#5/1 E5/1 D5/9")]),
        dict(name="end", bars=2, chords="D D", lines=[], offset=0, ending=True),
    ])

# ====================================================================== OUTRO
SONGS["outro"] = dict(
    title="outro", bpm=96 * 3, unit=1, meter=6, offset=0, style="gallop",
    form=[dict(name="hook", bars=8, chords="D G A D | D G A D", lines=[], hook=True),
          dict(name="end", bars=2, chords="D D", lines=[], ending=True)])


# ====================================================================== GHODA
# The stand-alone music video: one full song, a whole day in Chandu's life.
# Night: the moon wakes him -> morning ride past fields and river -> the fair
# -> sunset: he remembers the hands that made him -> home, all singing.
V1_MEL = [l["mel"] for l in SONGS["tagdam"]["form"][1]["lines"]]
FAIR = SONGS["tagdam"]["form"][4]["lines"]


def verse(lines):
    return [L(v, hi, ro, syl, V1_MEL[i]) for i, (v, hi, ro, syl) in enumerate(lines)]


SONGS["ghoda"] = dict(
    title="टगडम-टगडम", bpm=96 * 3, unit=1, meter=6, offset=-2, style="gallop",
    form=[
        dict(name="intro", bars=8, chords="D G A D | D G A D", lines=[], hook=True),
        dict(name="verse1", bars=16, chords="D D G A | D Bm G A | D D G A | D G A A",
             lines=SONGS["tagdam"]["form"][1]["lines"]),
        dict(name="chorus1", bars=16, chords=CH_CHORDS, lines=chorus("CHOIR", line4="c4b")),
        dict(name="inter", bars=4, chords="D G A D", lines=[], hook=True),
        dict(name="verse2", bars=16, chords="D D G A | D Bm G A | D D G A | D G A A", lines=verse([
            ("CHANDU", "सूरज निकला, कुकड़ूँ- कूँ", "Suraj nikla, kukdoon- koon", "2 2 2 1"),
            ("CHANDU", "पीली सरसों, हरी दूब", "Peeli sarson, hari doob", "2 2 2 1"),
            ("CHANDU", "नदी गाए कल- कल- कल", "Nadi gaaye kal- kal- kal", "2 2 1 1 1"),
            ("CHANDU", "मैं भी गाऊँ संग- संग", "Main bhi gaaoon sang- sang", "1 1 2 1 1"),
            ("GOLU", "गोलू बोला, “धीरे भाई!”", "Golu bola, “dheere bhai!”", "2 2 2 1"),
            ("MITTHU", "मिट्ठू बोले, “धीरे भाई!”", "Mitthu bole, “dheere bhai!”", "2 2 2 1"),
            ("CHOIR", "हँसते- गाते, रस्ते- रस्ते", "Hanste- gaate, raste- raste", "2 2 2 2"),
            ("CHOIR", "मेले की ओर चले सब साथी", "Mele ki or chale sab saathi", "2 1 1 2 1 2"),
        ])),
        dict(name="chorus2", bars=16, chords=CH_CHORDS, lines=chorus("CHOIR")),
        dict(name="dance", bars=4, chords="D G A D", lines=[], hook=True),
        dict(name="verse3", bars=8, chords="D D G A | D G A A", lines=FAIR),
        dict(name="chorus3", bars=16, chords=CH_CHORDS, lines=chorus("CHOIR", line4="c4b")),
        dict(name="sunset", bars=4, chords="G A D D", lines=[], hook=True, soft=True),
        dict(name="verse4", bars=16, chords="D D G A | D Bm G A | D D G A | D G A A", soft=True, lines=verse([
            ("CHANDU", "सूरज ढलका, शाम हुई", "Suraj dhalka, shaam hui", "2 2 1 2"),
            ("CHANDU", "थक के बैठा, चुप- चुप मैं", "Thak ke baitha, chup- chup main", "1 1 2 1 1 1"),
            ("CHANDU", "याद आए दादा के हाथ", "Yaad aaye daada ke haath", "1 2 2 1 1"),
            ("CHANDU", "रंग भरे जो रात- रात", "Rang bhare jo raat- raat", "1 2 1 1 1"),
            ("GOLU", "गोलू बोला, “सुन रे यार,", "Golu bola, “sun re yaar,", "2 2 1 1 1"),
            ("DADA", "रचने वाला करे प्यार”", "Rachne waala kare pyaar”", "2 2 2 1"),
            ("CHOIR", "तुम भी अनमोल, हम भी अनमोल", "Tum bhi anmol, hum bhi anmol", "1 1 2 1 1 2"),
            ("CHOIR", "प्यार से रचे गए हम सारे", "Pyaar se rache gaye hum saare", "1 1 2 2 1 2"),
        ])),
        dict(name="build", bars=2, chords="A A", lines=[], build=True),
        dict(name="chorus4", bars=16, chords=CH_CHORDS, lines=chorus("GRAND", last="c8b"), offset=0, lift=True),
        dict(name="tag", bars=3, chords="G A D", offset=0, lines=[
            L("GRAND", "लकड़ी का घोड़ा, टगडम- टगडम!", "Lakdi ka ghoda, tagdam- tagdam!", "2 1 2 2 2",
              "F#4/1 F#4/1 A4/1 D5/2 A4/1 | B4/2 C#5/1 E5/2 D5/7")]),
        dict(name="end", bars=2, chords="D D", lines=[], offset=0, ending=True),
    ])


def check():
    """Validate syllable counts and bar lengths."""
    bad = 0
    for k, s in SONGS.items():
        for sec in s["form"]:
            nl = len(sec["lines"])
            for ln in sec["lines"]:
                mel = parse_mel(ln["mel"])
                nsyl = sum(int(x) for x in ln["syl"].split())
                nnotes = sum(1 for p, d in mel if p is not None)
                words = ln["hi"].split()
                if nsyl != nnotes or len(words) != len(ln["syl"].split()) or len(ln["ro"].split()) != len(words):
                    print("MISMATCH", k, sec["name"], ln["hi"], nsyl, nnotes, len(words), len(ln["ro"].split()))
                    bad += 1
                tot = sum(d for p, d in mel)
                if abs(tot - 2 * s["meter"]) > 1e-6 and sec["name"] != "tag":
                    print("LENGTH", k, sec["name"], ln["hi"], tot)
                    bad += 1
            if nl and nl * 2 != sec["bars"] and sec["name"] != "tag":
                print("BARS", k, sec["name"], nl, sec["bars"])
                bad += 1
            nch = len(sec["chords"].replace("|", " ").split())
            if nch != sec["bars"]:
                print("CHORDS", k, sec["name"], nch, sec["bars"])
                bad += 1
    print("check done, problems:", bad)


def duration(key):
    s = SONGS[key]
    unit = 60.0 / s["bpm"]
    return sum(sec["bars"] for sec in s["form"]) * s["meter"] * unit


if __name__ == "__main__":
    check()
    for k in SONGS:
        print(k, round(duration(k), 2), "s")
