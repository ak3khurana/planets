"""Episode 8 sung pieces (read by lib/songs.py for the voices and ep008/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title   the series chant, exactly as in Episodes 1-7
  market  Act Two: Sammy's market-day melody from Episode 7 (the same notes, E major, 3/4, 92 BPM, without the
          opening "La, la, la"), sung softly with his back to the cake (rung two of the Waiting Ladder: do something
          else). Single voice. A gentle guitar joins underneath (score.py cue_market); the tune floats across the
          square and draws Ada and Barnaby to Benny's stand.
  song    the memory verse, Galatians 6:9, as a folk song in B-flat major, 4/4, 88 BPM, that gathers voices line
          by line like a harvest coming in: Sammy alone, then the three friends, then everyone with Grandpa, then
          everyone again in harmony (Hazel sings an alto line), and the instruments join the same way (see
          score.py cue_harvest; the fiddle echoes each line a bar later, a round in the band).

The folk song. Every stressed syllable lands on a strong beat (1 or 3); light words are quick pickups:
  And let us | NOT be | WEA-ry...                 (Sammy, solo)
  in | WELL | DO-ing...                           (Sammy, solo; a suspended chord: the music waits too)
  For in due | SEA-son, we shall | REAP!          (Sammy, Hazel, Benny)
  If we | FAINT NOT! If we | FAINT NOT!           (everyone)
  For in due | SEA-son, we shall | REAP!          (everyone, Hazel in harmony)
  If we | FAINT NOT! If we | FAINT NOT!           (everyone, Hazel in harmony)
  Ga- | LA-tians | SIX, | VERSE | NINE!           (twice: Sammy alone asks, ending open on the dominant;
                                                   everyone answers, home on the tonic, then a plagal "amen" tag)
(Tests: every extra unison voice blurred the short reference line, as Episode 5 found, so Sammy sings it alone
first, single-tracked; "If we faint not!" is two short lines so each sits on screen, and is heard, on its own.)
Shape (written below in E-flat, the key the script suggests, and sung a fourth lower, in B-flat: SONG_KEY): each line
starts on the tonic or the second and climbs by step; "not be WEA-ry" rises to the fifth and sighs down; "in WELL
DO-ing" leaps to the song's top note, the sixth, and holds "doing" on the fifth over a suspended chord; "SEA-son, we
shall REAP" climbs to the sixth and lands on the fifth over the tonic; "FAINT NOT!" twice, the second a step higher.
Sung range B-flat 3 to G4 (Hazel's alto down to F3; Benny and Grandpa an octave below). Speech-recognition tests of
the sung lines chose the key: Sammy's child voice is far clearer near its speaking pitch (as Episode 7 found for the
market song); in E-flat "we shall reap" was heard as "show me" and "Galatians" as "Generation", in B-flat both
were heard as sung.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── Act Two: Sammy's market-day melody, exactly as in Episode 7's cold open (ep007/songdefs.py MARKET) ── (hold b03)
MARKET_BPM = 92
MARKET_METER = 3
MOFF = 1           # a beat of guitar, then a bar; downbeats fall on beats 1, 4, 7, ...
MARKET = [
    ('SAMMY', MOFF + 2, [('G#4', 1, 'the'), ('B4', 2, 'sun'), ('A4', 1, 'is'), ('G#4', 2, 'up...')], 'The sun is up...'),
    ('SAMMY', MOFF + 9, [('F#4', 1.5, 'Lit'), ('G#4', .5, 'tle'), ('A4', 1, "Oak's"), ('F#4', 3, 'bright...')], "Little Oak's bright..."),
    ('SAMMY', MOFF + 17.5, [('G#4', .5, 'the'), ('B4', 2.5, 'bees'), ('A4', 1, 'are'), ('G#4', 2, 'hum'), ('F#4', .5, 'ming...')], 'the bees are humming...'),
    ('SAMMY', MOFF + 24, [('A4', 1, 'ev'), ('G#4', 1, 'ery'), ('F#4', 1, "thing's"), ('E4', 3.5, 'right...')], "everything's right..."),
]
MARKET_END = MOFF + 30.5
MARKET_LEN_BEATS = MOFF + 33
# bars of 3 from beat 1 (MOFF)
MARKET_CHORDS = ([('E', 1)] + [('E', 3)] +        # guitar lead-in
                 [('E', 3), ('E', 3)] +            # The sun is up...
                 [('F#m', 3), ('B', 3), ('B', 3)] + # Little Oak's bright...
                 [('E', 3), ('E', 3)] +            # the bees are humming...
                 [('A', 2), ('B', 1), ('E', 3), ('E', 3)])   # everything's right...

# ── memory verse folk song ──
SONG_BPM = 88
SONG_METER = 4
OFF = 8            # two bars of guitar and fiddle; "And let us" is a pickup on beats 3.5-4.5 of bar 2 (beats 6.5-7.5)
_A1 = [('Eb4', .5, 'And'), ('F4', .5, 'let'), ('G4', .5, 'us'), ('Bb4', 1.5, 'not'), ('Ab4', .5, 'be'), ('G4', 1, 'wea'), ('F4', 1.5, 'ry...')]
_A2 = [('Eb4', 1, 'in'), ('C5', 2, 'well'), ('Bb4', 4, 'doing...')]   # 'doing' held whole: split over a falling 5th it was heard as 'do it'
_B = [('Eb4', .5, 'For'), ('F4', .5, 'in'), ('G4', .5, 'due'), ('Bb4', 1.5, 'sea'), ('G4', .5, 'son,'), ('Ab4', 1, 'we'), ('C5', 1, 'shall'), ('Bb4', 2.5, 'reap!')]
_Ca = [('F4', .5, 'If'), ('G4', .5, 'we'), ('Bb4', .75, 'fai'), ('Bb4', .25, 'nt'), ('G4', 1.5, 'not!')]
_Cb = [('Ab4', .5, 'If'), ('Bb4', .5, 'we'), ('C5', .75, 'fai'), ('C5', .25, 'nt'), ('Bb4', 2.5, 'not!')]
_Cb2 = _Cb[:-1] + [('Bb4', 2, 'not!')]
_D1 = [('F4', .5, 'Ga'), ('Bb4', 1, 'la'), ('G4', 1, 'tians'), ('C5', 2, 'six,'), ('Bb4', 1, 'verse'), ('F4', 2, 'nine!')]
_D2 = [('F4', .5, 'Ga'), ('Bb4', 1, 'la'), ('G4', 1, 'tians'), ('Ab4', 2, 'six,'), ('F4', 1, 'verse'), ('Eb4', 4, 'nine!')]
_HB = ['Bb3', 'D4', 'Eb4', 'G4', 'Eb4', 'F4', 'Ab4', 'G4']          # Hazel's alto under the second "For in due season"
_HCa = ['D4', 'Eb4', 'G4', 'G4', 'Eb4']                                  # ... under the second "If we faint not" (twice)
_HCb = ['F4', 'G4', 'Ab4', 'Ab4', 'F4']
_HD = ['D4', 'G4', 'Eb4', 'Eb4', 'D4', 'G4']                        # ... under the last "Galatians six, verse nine"
SONG = [
    ('SAMMY', OFF - 1.5, _A1, 'And let us not be weary...'),
    ('SAMMY', OFF + 5, _A2, 'in well doing...'),
    ('KIDS', OFF + 14.5, _B, 'For in due season, we shall reap!'),
    ('ALL', OFF + 23, _Ca, 'If we faint not!'),
    ('ALL', OFF + 27, _Cb, 'If we faint not!'),
    ('ALL', OFF + 34.5, _B, 'For in due season, we shall reap!', _HB),
    ('ALL', OFF + 43, _Ca, 'If we faint not!', _HCa),
    ('ALL', OFF + 47, _Cb2, 'If we faint not!', _HCb),
    ('SAMMY', OFF + 51.5, _D1, 'Galatians six, verse nine!'),
    ('ALL', OFF + 59.5, _D2, 'Galatians six, verse nine!', _HD),
]
SONG_END = OFF + 69            # the last sung note ends ("nine!" held)
SONG_LEN_BEATS = SONG_END + 4  # + a plagal "amen" tag
# one chord per entry (beats from 0); bars of 4 (written in E-flat; transposed below)
SONG_CHORDS = ([('Eb', 4), ('Ab', 2), ('Bb', 2)] +              # intro: guitar and fiddle (the pickup is in bar 2)
               [('Eb', 4), ('Fm7', 2), ('Ab', 2), ('Bbsus4', 2), ('Bb', 2)] +   # And let us not be weary... in well doing...
               [('Ab', 2), ('Bb', 2)] +                         # the fiddle echoes "in well doing" (a round)
               [('Eb', 2), ('Ab', 2), ('Eb', 4)] +              # For in due season, we shall reap!
               [('Eb', 2), ('Cm', 2), ('Ab', 2), ('Bb7', 2)] +  # If we faint not! If we faint not!
               [('Cm', 2), ('Bb', 2)] +                         # breath; the fiddle echoes "faint not"
               [('Eb', 2), ('Ab', 2), ('Eb', 4)] +              # For in due season, we shall reap! (harmony)
               [('Eb', 2), ('Cm', 2), ('Ab', 2), ('Bb7', 2)] +  # If we faint not! If we faint not! (harmony)
               [('Eb', 2), ('Ab', 2), ('Bb', 4)] +              # Galatians six, verse nine! (asks)
               [('Eb', 2), ('Ab', 2), ('Bb7', 1), ('Eb', 3)] +  # Galatians six, verse nine! (answers)
               [('Ab', 2), ('Eb', 2), ('Eb', 1)])               # tag: plagal "amen"

# ── key: written in E-flat, sung a fourth lower in B-flat (see the docstring) ──
SONG_KEY = -5
_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']


def _tr(note, k=SONG_KEY):
    from songdefs import midi
    m = midi(note) + k
    return _NAMES[m % 12] + str(m // 12 - 1)


def _tr_chord(c, k=SONG_KEY):
    from songdefs import midi
    root, q = (c[:2], c[2:]) if len(c) > 1 and c[1] in '#b' else (c[:1], c[1:])
    return _NAMES[(midi(root + '4') + k) % 12] + q


SONG = [(r, at, [(_tr(n), d, s_) for n, d, s_ in notes], text, *[[_tr(h) for h in x] for x in rest])
        for r, at, notes, text, *rest in SONG]
SONG_CHORDS = [(_tr_chord(c), d) for c, d in SONG_CHORDS]

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('market', 'b03', MARKET, MARKET_BPM, MARKET_LEN_BEATS * 60 / MARKET_BPM + 1.0, {'SAMMY': 0}, False),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12, 'GRANDPA': -12}, 'group'),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('fai', 'nt'), ('Lit', 'tle'), ('hum', 'ming...'), ('ev', 'ery'), ('ery', "thing's"), ('wea', 'ry...'), ('do', 'ing...'),
            ('sea', 'son,'), ('Ga', 'la'), ('la', 'tians')}
SYLS = {'faint': ['Fay', 'nt']}   # said whole, 'faint' was often heard as 'think' or 'say'; split, mostly as 'faint'
# (tests: 'Galatians' is clearest said whole; as 'Ga lay shuns' it was heard as 'Generation')
SAY = {'due': 'dew'}   # 'in due season' ran together as 'indices'; 'in dew' keeps the two words apart
