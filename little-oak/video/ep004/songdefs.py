"""Episode 4 sung pieces (read by lib/songs.py for the voices and ep004/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title  the series chant, exactly as in Episodes 1-3
  hum    Sammy in the yarn montage: he hums the song's "Food to eat and clothes to wear" tune, then sings it softly
         (single voice; it sets up Episode 7, where Mrs. Turnip hears him sing)
  song   the memory verse, 1 Timothy 6:8, as a 6/8 lullaby in G major

The lullaby (6/8, dotted quarter = 72; written in eighth notes, so one beat = one eighth = 216 BPM, six to a bar).
Two big beats a bar (eighths 1 and 4); every stressed syllable lands on one, the light words are quick pickups:
  And | HAV-ing | FOOD... and | RAI-ment...                    (everyone; "food" and "raiment" held, as the script's dots)
  | LET us be | THERE-with con- | TENT!                         (long stressed note, two quick pickups, three times)
  | FOOD to EAT and | CLOTHES to WEAR,                         (Sammy, solo: the kid-words line, rock-a-bye rhythm)
  | THANK You, GOD, for | EV-ery CARE!                         (everyone)
  And | HAV-ing ... con- | TENT!                                (the verse again, Hazel singing an alto harmony)
  | FIRST, Tim-o-thy | SIX, VERSE | EIGHT! |  (twice, three bars each; the comma after "First" keeps the TTS from
                                             running "First Timothy" together into one word, which cannot be aligned)
Shape: the verse's first line climbs gently from D4 to C5 and rests open on the dominant ("raiment" over D); the
second line leaps up to the song's top note, D5, on "THERE" and walks home to the tonic on "TENT". The kid-words line
starts mid-voice on G4 and arches up to D5 on "GOD" before settling on G4 for "care". The reference asks a question
the first time (up to D5 over D) and answers it the second time (home to G4). Range D4-D5; every line starts in the
middle of the voice (D4, G4 or B4), never on a high note.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── memory verse lullaby ──
SONG_BPM = 216     # eighth notes (dotted quarter = 72)
SONG_METER = 6     # eighths per bar
OFF = 12           # two bars of guitar and music box; "And" is a pickup on the third eighth of bar 3 (beat 14)
_L1 = [('D4', 1, 'And'), ('G4', 2, 'hav'), ('A4', 1, 'ing'), ('B4', 5, 'food'), ('A4', 1, 'and'), ('C5', 3, 'rai'), ('A4', 5, 'ment')]
_L2 = [('B4', 4, 'Let'), ('A4', 1, 'us'), ('G4', 1, 'be'), ('D5', 4, 'there'), ('C5', 1, 'with'), ('A4', 1, 'con'), ('G4', 6, 'tent!')]
_S = [('G4', 2, 'Food'), ('A4', 1, 'to'), ('B4', 2, 'eat'), ('G4', 1, 'and'), ('C5', 2, 'clothes'), ('B4', 1, 'to'), ('A4', 2.4, 'wear,')]
_A = [('B4', 2, 'thank'), ('C5', 1, 'You,'), ('D5', 2, 'God,'), ('B4', 1, 'for'), ('C5', 2, 'ev'), ('A4', 1, 'ery'), ('G4', 3, 'care!')]
_P1 = [('B4', 3, 'First,'), ('A4', 1, 'Tim'), ('G4', 1, 'o'), ('A4', 1, 'thy'), ('B4', 3, 'six,'), ('C5', 3, 'verse'), ('D5', 5, 'eight!')]
_P2 = [('B4', 3, 'First,'), ('A4', 1, 'Tim'), ('G4', 1, 'o'), ('A4', 1, 'thy'), ('B4', 3, 'six,'), ('A4', 3, 'verse'), ('G4', 7, 'eight!')]
_H1 = ['D4', 'D4', 'F#4', 'G4', 'F#4', 'A4', 'E4']           # alto under the verse's second time
_H2 = ['G4', 'F#4', 'D4', 'F#4', 'A4', 'F#4', 'D4']
_H3 = ['G4', 'F#4', 'E4', 'F#4', 'G4', 'A4', 'A4']
_H4 = ['G4', 'F#4', 'E4', 'F#4', 'G4', 'F#4', 'D4']
SONG = [
    ('ALL', OFF + 2, _L1, 'And having food... and raiment...'),
    ('ALL', OFF + 24, _L2, 'Let us be therewith content!'),
    ('SAMMY', OFF + 48, _S, 'Food to eat and clothes to wear,'),
    ('ALL', OFF + 60, _A, 'thank You, God, for every care!'),
    ('ALL', OFF + 74, _L1, 'And having food... and raiment...', _H1),
    ('ALL', OFF + 96, _L2, 'Let us be therewith content!', _H2),
    ('ALL', OFF + 120, _P1, 'First Timothy six, verse eight!', _H3),
    ('ALL', OFF + 138, _P2, 'First Timothy six, verse eight!', _H4),
]
SONG_END = OFF + 156           # the last sung note ends (eight! held)
SONG_LEN_BEATS = SONG_END + 12  # + a two-bar tag
# one chord per entry (eighth-note beats); bars of 6
SONG_CHORDS = ([('G', 6), ('C', 3), ('D', 3)] +                       # intro: guitar and music box
               [('G', 6), ('Em', 6), ('Am', 6), ('D', 6)] +            # And having food... and raiment...
               [('G', 6), ('D7', 6), ('G', 6), ('C', 3), ('D', 3)] +   # Let us be therewith content!
               [('G', 6), ('C', 3), ('D', 3)] +                        # Food to eat and clothes to wear,
               [('G', 6), ('D7', 3), ('G', 3)] +                       # thank You, God, for every care!
               [('G', 6), ('Em', 6), ('Am', 6), ('D', 6)] +            # (verse again, with harmony)
               [('G', 6), ('D7', 6), ('G', 6), ('C', 3), ('D', 3)] +
               [('G', 3), ('D', 3), ('Em', 3), ('Am', 3), ('D', 6)] +  # First Timothy six, verse eight! (asks)
               [('G', 3), ('D', 3), ('Em', 3), ('D', 3), ('G', 6)] +   # First Timothy six, verse eight! (answers)
               [('C', 6), ('G', 6)])                                   # tag: a soft plagal close

# ── Sammy's hum in the yarn montage (b13), same key and tempo as the song ──
HUM_BPM = SONG_BPM
_HUM_TUNE = [('G4', 2), ('A4', 1), ('B4', 2), ('G4', 1), ('C5', 2), ('B4', 1), ('A4', 3),
             ('B4', 2), ('C5', 1), ('D5', 2), ('B4', 1), ('C5', 2), ('A4', 1), ('G4', 2.5)]
HUM = [
    ('SAMMY', 6, [(n, d, 'Mmm') for n, d in _HUM_TUNE], '(Sammy hums softly)'),
    ('SAMMY', 30, _S[:-1] + [('A4', 3, 'wear,')] + _A[:-1] + [('G4', 6, 'care...')],
     'Food to eat and clothes to wear, thank You, God, for every care...'),
]
HUM_LEN_BEATS = 30 + 27 + 3
HUM_CHORDS = [('G', 6)] + [('G', 6), ('C', 3), ('D', 3), ('G', 6), ('D7', 3), ('G', 3)] * 2 + [('G', 6)]

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('hum', 'b13', HUM, HUM_BPM, HUM_LEN_BEATS * 60 / HUM_BPM + 1.0, {'SAMMY': 0}, False),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12, 'GRANDPA': -12}, 'group'),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('hav', 'ing'), ('rai', 'ment'), ('there', 'with'), ('con', 'tent!'), ('ev', 'ery'), ('Tim', 'o'), ('o', 'thy'),
            }
# (spellings chosen by speech-recognition tests of the sung lines: 'therewith' said whole was heard as 'blue with';
#  'to eat' as 'sheet', so 'to' is sung as a full 'too'; 'raiment' is clearest as two words)
SYLS = {'raiment': ['Ray', 'ment'], 'therewith': ['there', 'with'], 'content': ['kun', 'tent']}
SAY = {'to': 'too'}
