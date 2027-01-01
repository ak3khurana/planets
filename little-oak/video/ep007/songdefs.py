"""Episode 7 sung pieces (read by lib/songs.py for the voices and ep007/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  market  Sammy's market-day song in the cold open: an original, unaccompanied tune in E, 3/4 (reprised in Ep 8)
  title   the series chant, exactly as in Episodes 1-2
  song    the memory verse, Proverbs 3:9, as a bouncy 4/4 folk tune in G major, 112 BPM

Sammy's market-day song (3/4, 92 BPM, in E). Each stressed syllable on a downbeat, the tune rising like the sun and
settling home: a warm-up "La, la, la" climbing the home chord (E-G#-B), "the SUN is UP" around the top, "LIT-tle
OAK'S BRIGHT" coming to rest on F# (an open half-close; the first coin drops), "the BEES are HUM-ming" again, and
"EV-ery-thing's RIGHT" walking down the scale A-G#-F# to the home note E (two more coins drop). Range E4-B4.

The memory-verse song (4/4, 112 BPM, G major; a banjo-and-glockenspiel folk band). The words fall in dactyls, so
each bar carries a stress on beats 1 and 3 and every line ends on a held note while a coin "clinks" into a jar:
  | HON-our the LORD with thy | SUB-stance! (clink) and with the | FIRST-fruits! (clink) of all thine | IN-crease! (clink) |
the same pattern three times (stressed note, held note, coin, three quick pickup notes climbing to the next stress).
The verse is sung twice (Sammy leads it alone, then Hazel joins in harmony; the first time ends open on A, the second
comes home to G). Sammy then sings the solo "give FIRST, save NEXT, spend WISE-ly!", and the kids echo it in unison;
the tag "PROV-erbs THREE, verse NINE!" has the same rhythm as the solo and climbs twice, ending open, then home.
Each line's last note is cut a little short, so there is a breath (and the coin clinks) between lines.
Every line starts in the middle of the voice (G4); the peak (D5) falls on the words that matter: LORD, increase,
wisely, three. Range F#4-D5 (where the cast sing in tune and in their own tone).
Form: intro 2 bars | verse x2 (8 bars) | solo + echo (4 bars) | tag x2 (4 bars) | ending 2 bars = 20 bars, 80 beats.
Voices, found by speech-recognition tests of the built song (tools/songcheck.py and variants): Sammy and Hazel sing,
single-tracked, in the tune's own octave. Adding Benny an octave down, Grandpa, or the double-track smeared the
words ("Honour the LORD" was heard as "I'm in the war"; 42-65% of words recognised); Sammy and Hazel alone: ~80%.
(Benny and Grandpa sway and clap along on screen.)
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── cold open: Sammy's market-day song, 92 BPM, 3/4, in E major ── (hold c01)
# (Sung in E, E4-B4, a third below the memory-verse song: in tests the child voice was far clearer there;
# "the sun is up" sung in G was heard as "Disa Nisa", in E as "the sun is up". Each line ends with a breath.)
MARKET_BPM = 92
MARKET_METER = 3
MOFF = 1           # one beat of hush before the first "La"
MARKET = [
    ('SAMMY', MOFF + 0, [('E4', 1, 'La,'), ('G#4', 1, 'la,'), ('B4', 2, 'la...')], 'La, la, la...'),
    ('SAMMY', MOFF + 5, [('G#4', 1, 'the'), ('B4', 2, 'sun'), ('A4', 1, 'is'), ('G#4', 1.5, 'up...')], 'the sun is up...'),
    ('SAMMY', MOFF + 12, [('F#4', 1.5, 'Lit'), ('G#4', .5, 'tle'), ('A4', 1, "Oak's"), ('F#4', 2.5, 'bright...')], "Little Oak's bright..."),
    ('SAMMY', MOFF + 20.5, [('G#4', .5, 'the'), ('B4', 2, 'bees'), ('A4', 1, 'are'), ('G#4', 1.5, 'hum'), ('F#4', 1, 'ming...')], 'the bees are humming...'),
    ('SAMMY', MOFF + 27, [('A4', 1, 'ev'), ('G#4', 1, 'ery'), ('F#4', 1, "thing's"), ('E4', 3, 'right...')], "everything's right..."),
]
MARKET_END = MOFF + 33
MARKET_LEN_BEATS = MOFF + 36          # the last note rings, then two coins drop
MARKET_CHORDS = [('E', 3)] + [('E', 3), ('E', 3), ('E', 3), ('A', 3), ('B', 3), ('B', 3),
                              ('E', 3), ('E', 3), ('A', 3), ('B', 3), ('E', 3), ('E', 3)]   # implied harmony (for the Ep 8 reprise)
# coin drops in the cold open (beats from the start of the piece): after "bright", and two after "right"
MARKET_CLINKS = [MOFF + 18.3, MOFF + 34.0, MOFF + 34.8]

# ── memory verse song ──
SONG_BPM = 112
SONG_METER = 4
OFF = 8            # two bars of banjo and glockenspiel intro
_A1 = [('G4', 1, 'Hon'), ('A4', .5, 'our'), ('B4', .5, 'the'), ('D5', 1, 'LORD'), ('C5', .5, 'with'), ('B4', .5, 'thy'),
       ('A4', 1, 'sub'), ('G4', 1, 'stance!')]
_A2 = [('G4', .5, 'and'), ('A4', .5, 'with'), ('B4', .5, 'the'), ('C5', 1, 'first'), ('A4', 1, 'fruits!')]
_A3 = [('F#4', .5, 'of'), ('A4', .5, 'all'), ('C5', .5, 'thine'), ('D5', 1, 'in'), ('A4', 1.5, 'crease!')]    # ends open, on A
_A3b = [('F#4', .5, 'of'), ('A4', .5, 'all'), ('C5', .5, 'thine'), ('B4', 1, 'in'), ('G4', 1.5, 'crease!')]   # comes home to G
_H1 = ['D4', 'F#4', 'G4', 'B4', 'A4', 'G4', 'E4', 'E4']
_H2 = ['D4', 'F#4', 'G4', 'E4', 'E4']
_H3 = ['D4', 'F#4', 'A4', 'G4', 'D4']
_S = [('G4', .5, 'Give'), ('B4', 1.5, 'first,'), ('A4', .5, 'save'), ('C5', 1.5, 'next,'), ('B4', .5, 'spend'),
      ('D5', 2, 'wise'), ('B4', .75, 'ly!')]
_T1 = [('B4', 1.5, 'Prov'), ('C5', .5, 'erbs'), ('D5', 1.5, 'three,'), ('B4', .5, 'verse'), ('A4', 2.5, 'nine!')]
_HT1 = ['G4', 'A4', 'B4', 'G4', 'F#4']
_T2 = [('B4', 1.5, 'Prov'), ('C5', .5, 'erbs'), ('D5', 1.5, 'three,'), ('B4', .5, 'verse'), ('G4', 4, 'nine!')]   # the same climb, landing home
_HT2 = ['G4', 'A4', 'B4', 'G4', 'D4']
SONG = [
    ('SAMMY', OFF + 0, _A1, 'Honour the LORD with thy substance!'),
    ('SAMMY', OFF + 6.5, _A2, 'And with the firstfruits!'),
    ('SAMMY', OFF + 10.5, _A3, 'Of all thine increase!'),
    ('ALL', OFF + 16, _A1, 'Honour the LORD with thy substance!', _H1),
    ('ALL', OFF + 22.5, _A2, 'And with the firstfruits!', _H2),
    ('ALL', OFF + 26.5, _A3b, 'Of all thine increase!', _H3),
    ('SAMMY', OFF + 31.5, _S, 'Give first, save next, spend wisely!'),
    ('ALL', OFF + 39.5, _S, 'Give first, save next, spend wisely!'),
    ('ALL', OFF + 48, _T1, 'Proverbs three, verse nine!', _HT1),
    ('ALL', OFF + 56, _T2, 'Proverbs three, verse nine!', _HT2),
]
SONG_END = OFF + 64            # last sung beat
SONG_LEN_BEATS = SONG_END + 8  # + a two-bar band tag
# the glockenspiel "clink" of a coin dropping into a jar (beats): on the held note after each line of the verse,
# once per word of the echo, and a little cascade at the end
SONG_CLINKS = [OFF + 6, OFF + 10, OFF + 14, OFF + 22, OFF + 26, OFF + 30, OFF + 41, OFF + 43, OFF + 45]
# one chord per entry (beats); bars of 4
SONG_CHORDS = ([('G', 4), ('D', 4)] +                                    # intro
               [('G', 4), ('Am7', 2), ('D', 2), ('C', 2), ('D7', 2), ('G', 1), ('D', 3)] +   # verse 1 (ends open)
               [('G', 4), ('Am7', 2), ('D', 2), ('C', 2), ('D7', 2), ('G', 4)] +             # verse 2 (home)
               [('G', 2), ('C', 2), ('D', 2), ('G', 2)] +                # Give first, save next, spend wisely! (Sammy)
               [('G', 2), ('C', 2), ('D', 2), ('G', 2)] +                # ...echo (everyone)
               [('G', 2), ('Bm', 2), ('D7', 4)] +                        # Proverbs three, verse nine! (open)
               [('G', 2), ('Em', 1), ('D', 1), ('G', 4)] +               # Proverbs three, verse nine! (home)
               [('C', 2), ('D', 2), ('G', 4)])                           # tag
# the chord list starts at beat 0; the first sung downbeat ("HON-") is beat OFF = bar 3

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('market', 'c01', MARKET, MARKET_BPM, MARKET_LEN_BEATS * 60 / MARKET_BPM + .4, {'SAMMY': 0}, False),
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0}, False),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('Hon', 'our'), ('sub', 'stance!'), ('first', 'fruits!'), ('in', 'crease!'), ('wise', 'ly!'), ('Prov', 'erbs'),
            ('hum', 'ming...'), ('ev', 'ery'), ('ery', "thing's")}
# (spellings chosen by speech-recognition tests of the sung lines: "Honour" said whole was heard as "I know",
#  "increase" as "new trees", "Proverbs" as "Call folks")
SYLS = {'honour': ['On', 'er'], 'increase': ['in', 'crease'], 'proverbs': ['Prov', 'verbs']}
SAY = {}
