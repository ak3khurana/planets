"""Episode 10 sung pieces (read by lib/songs.py for the voices and ep010/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title  the series chant, exactly as in Episodes 1-5
  song   the memory verse, Matthew 25:21, as a gospel-choir finale: 4/4, 96 BPM, in F major, then a key change up
         to G for the climax (the script's "joyful key change")

The anthem. Every stressed syllable lands on a strong beat (or on the gospel backbeat for "DONE"), the light words are
quick pickups, and almost every syllable has one note:
  WELL DONE, thou | GOOD and FAITH-ful | SER-vant!                         (a shout of praise, held on DONE)
  FAITH-ful O-ver a | FEW THINGS, | RU-ler O-ver | MA-ny!                 (one phrase: climbs step by step to C,
                                                                           then walks back down home to F)
  EN-ter thou IN-to the | JOY... of thy | LORD!                            (the verse's peak, D5, held on JOY)
  MAT-thew TWEN-ty | FIVE, TWEN-ty | ONE!                                  (the reference, home to F)
  -- one bar of organ lift: D7, and up a whole step to G --
  WELL DONE, thou GOOD and FAITHful SERvant!   EN-ter thou IN-to the JOY of thy LORD!   (Hazel sings an alto harmony)
  MAT-thew TWEN-ty FIVE, TWEN-ty ONE? (asks, up on the dominant)   MAT-thew TWEN-ty FIVE, TWEN-ty ONE! (answers, home)
Shape: each line starts in the middle of the voice (A4, F4 or C5; B4 or G4 after the lift), never on a high note;
the first verse peaks at D5 on GOOD and JOY and comes home to F; after the key change the same tune sits a step higher
(top E5) with a harmony. Range F4-D5 in F, G4-E5 in G, as Episodes 2 and 4 (D4-E5).
Voices (chosen by speech-recognition tests, tools/songcheck.py and tools/linetest.py): Sammy sings the first verse
alone, single-tracked (his new voice reads word-perfect there); after the lift Hazel (in unison, then an alto harmony)
and Benny (an octave down) join him, double-tracked. Grandpa sits this one out, as in Episode 3: with a fourth voice
the long Scripture lines smeared. Lines from the script, in order: Well done, thou good and faithful servant! / Faithful over a few
things, ruler over many! / Enter thou into the joy of thy lord! / Matthew twenty-five, twenty-one!
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── memory verse anthem ──
SONG_BPM = 96
SONG_METER = 4
OFF = 8            # two bars of organ, piano and handclaps; "Well" lands on the downbeat of bar 3 (beat 8)
LIFT = OFF + 52    # one bar of organ lift (D7) before the key change
V2 = OFF + 56      # the second verse, in G

# first verse, F major
_W1 = [('A4', 1, 'Well'), ('C5', 2, 'done,'), ('A4', 1, 'thou'), ('D5', 1.5, 'good'), ('C5', .5, 'and'), ('A4', 1, 'faith'),
       ('F4', 1, 'ful'), ('A4', 1.5, 'ser'), ('G4', 2, 'vant!')]
# "Faithful over a few things, ruler over many!" is one sung phrase (two bars each), so the voice says it as one sentence:
# "o-ver" gets time (as two quick 16ths it was heard as "of"), and "ruler" starts mid-voice on C5 (from D5 it blurred)
_F1 = [('F4', 1, 'Faith'), ('F4', 1, 'ful'), ('G4', .75, 'o'), ('A4', .75, 'ver'), ('Bb4', .5, 'a'), ('C5', 1, 'few'), ('C5', 3, 'things,'),
       ('C5', 1.5, 'ru'), ('Bb4', .5, 'ler'), ('A4', 1, 'o'), ('G4', 1, 'ver'), ('G4', 1.5, 'ma'), ('F4', 2, 'ny!')]
# (the voice is given "thow" and "thigh" here: sung as "thou" / "thy" they were heard as "to you" / "the")
_J1 = [('A4', 1, 'En'), ('A4', .5, 'ter'), ('Bb4', .5, 'thow'), ('C5', 1, 'in'), ('Bb4', .5, 'to'), ('A4', .5, 'the'), ('D5', 3, 'joy'),
       ('C5', .5, 'of'), ('Bb4', .5, 'thigh'), ('C5', 3, 'lord!')]
_M1 = [('C5', 1.5, 'Mat'), ('A4', .5, 'thew'), ('Bb4', 1, 'twen'), ('G4', 1, 'ty'), ('A4', 2, 'five,'), ('Bb4', 1, 'twen'), ('G4', 1, 'ty'),
       ('F4', 3, 'one!')]


def _up(notes, k=2):
    """the same tune k semitones higher (note names spelled in sharps for G major)."""
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    from songdefs import midi
    out = []
    for nm, d, s in notes:
        m = midi(nm) + k
        out.append((f'{names[m % 12]}{m // 12 - 1}', d, s))
    return out


# second verse, G major (a whole step up), with Hazel's alto harmony
_W2 = _up(_W1)                                                         # B4 D5 B4 | E5 D5 B4 G4 | B4 A4
_HW2 = ['G4', 'B4', 'G4', 'C5', 'B4', 'G4', 'D4', 'G4', 'F#4']         # (G4 -> F#4 on "servant": a little 4-3 sigh)
_J2 = _up(_J1)                                                         # B4 B4 C5 D5 C5 B4 | E5 D5 C5 | D5
_HJ2 = ['G4', 'G4', 'A4', 'B4', 'A4', 'G4', 'C5', 'B4', 'A4', 'A4']
_M2 = [('D5', 1.5, 'Mat'), ('B4', .5, 'thew'), ('C5', 1, 'twen'), ('A4', 1, 'ty'), ('B4', 2, 'five,'), ('C5', 1, 'twen'), ('B4', 1, 'ty'),
       ('A4', 3, 'one!')]                                              # asks: rests on the dominant
_HM2 = ['B4', 'G4', 'A4', 'F#4', 'G4', 'A4', 'G4', 'F#4']
_M3 = _up(_M1)                                                         # answers: D5 B4 C5 A4 B4 C5 A4 G4 (home)
_M3[-1] = ('G4', 4, 'one!')
_HM3 = ['B4', 'G4', 'A4', 'F#4', 'G4', 'A4', 'F#4', 'D4']

SONG = [   # the first verse is Sammy's solo (single-tracked, the clearest voice); everyone joins after the key change
    ('SAMMY', OFF + 0, _W1, 'Well done, thou good and faithful servant!'),
    ('SAMMY', OFF + 12, _F1, 'Faithful over a few things, ruler over many!'),
    ('SAMMY', OFF + 28, _J1, 'Enter thou into the joy of thy lord!'),
    ('SAMMY', OFF + 40, _M1, 'Matthew twenty-five, twenty-one!'),
    ('ALL', V2 + 0, _W2, 'Well done, thou good and faithful servant!', _HW2),
    ('ALL', V2 + 12, _J2, 'Enter thou into the joy of thy lord!', _HJ2),
    ('ALL', V2 + 24, _M2, 'Matthew twenty-five, twenty-one!', _HM2),
    ('ALL', V2 + 36, _M3, 'Matthew twenty-five, twenty-one!', _HM3),
]
SONG_END = V2 + 40             # the last sung note ends ("one!" held)
SONG_LEN_BEATS = SONG_END + 6  # + a short tag (plagal C -> G, everyone holds)
# one chord per entry (beats); bars of 4
SONG_CHORDS = ([('F', 4), ('Bb', 2), ('C7', 2)] +                       # intro: organ, piano, handclaps
               [('F', 4), ('Bb', 2), ('F', 2), ('C', 4)] +               # Well done, thou good and faithful servant!
               [('Bb', 2), ('Gm', 2), ('F', 4)] +                        # Faithful over a few things,
               [('Bb', 2), ('C7', 2), ('C', 2), ('F', 2)] +              # ruler over many!
               [('F', 2), ('Am', 2), ('Bb', 4), ('C', 2), ('C7', 2)] +   # Enter thou into the joy of thy lord!
               [('F', 2), ('C7', 2), ('Dm', 2), ('Gm', 1), ('C7', 1), ('F', 4)] +   # Matthew twenty-five, twenty-one!
               [('D7', 4)] +                                              # the lift: up a whole step
               [('G', 4), ('C', 2), ('G', 2), ('D', 4)] +                # Well done... (in G)
               [('G', 2), ('Bm', 2), ('C', 4), ('D', 2), ('D7', 2)] +    # Enter thou into the joy of thy lord!
               [('G', 2), ('D7', 2), ('Em', 2), ('Am7', 2), ('D', 4)] +  # Matthew twenty-five, twenty-one? (asks)
               [('G', 2), ('D7', 2), ('Em', 2), ('Am7', 1), ('D7', 1), ('G', 4)] +  # ...twenty-one! (answers)
               [('C', 2), ('G', 4)])                                      # tag: a plagal close, everyone holds G

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12}, 'group'),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('faith', 'ful'), ('Faith', 'ful'), ('ser', 'vant!'), ('o', 'ver'), ('ru', 'ler'), ('ma', 'ny!'), ('En', 'ter'),
            ('in', 'to'), ('Mat', 'thew'), ('twen', 'ty'), ('ty', 'five,'), ('ty', 'one!')}
SYLS = {'twentyfive': ['twen', 'tee', 'five'], 'twentyone': ['twen', 'tee', 'one']}
SAY = {'twentyfive': 'twenty-five', 'twentyone': 'twenty-one', 'many': 'menny'}   # ("many" sung whole was heard as "men")
