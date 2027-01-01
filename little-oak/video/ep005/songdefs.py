"""Episode 5 sung pieces (read by lib/songs.py for the voices and ep005/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title  the series chant, exactly as in Episodes 1 and 2
  song   the memory verse, Philippians 4:19, as a calm, steady march in C major (4/4, 104 BPM)

The march, sung leader-and-chorus: Sammy calls a line (single voice, so every word is clear) and the whole
cast answers or joins; everyone sings the long line and the final tag. Every stressed syllable lands on a strong
beat (1 or 3); unstressed first words are pickups:
  SAMMY   but my | GOD - shall sup- | PLY!                      the call: broad quarter notes, calm and secure
  ALL        (my | GOD - shall sup- | PLY!)                     the echo: the same tune answering lower, to E4
  SAMMY   | ALL your | NEED, | ALL your | NEED!                  two rising steps: quarter, quarter, half (twice)
  ALL     ac- | COR-ding to His | RICH-es in | GLO- ry by | CHRIST JE- | SUS!   climbs to the song's peak (E5 on
                                                                the open vowel of "GLO-") and broadens home
  SAMMY   phi- | LIP-pi-ans | FOUR, nine- | TEEN!               the reference: down to the dominant (open)
  ALL     phi- | LIP-pi-ans | FOUR, nine- | TEEN!               the same opening, then "four, nine-teen" climbs
                                                                by step home to the tonic
Shape: every line starts in the middle of the voice (G4 or E4; a high first note blurred the words in Episode 2),
the tune moves mostly by step, one note per syllable. Range E4-E5 for Sammy; the others sing an octave below
(Hazel and Benny) and two octaves below (Grandpa), as in the title chant, so only the lead sits in the tune's
octave. Form: 2-bar intro | call (2) | echo (2) | "All your need" (2) | the long line (4) | tag (2) | tag (2) |
2-bar ending = 18 bars, 72 beats, 41.5 s.
Arrangement found by speech-recognition tests (tools/songcheck.py): every extra unison voice and the double-track
blurred the short lines ("my God shall" became "my gosh"), while Sammy alone read clearly; so the short lines are
his, single-tracked, and the ensemble takes the long line (heard word-perfect) and the finale.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── memory verse march ──
SONG_BPM = 104
SONG_METER = 4
OFF = 8            # 2-bar intro (fiddle and snare); "But my" is the pickup on beat 4 of bar 2 (beats 7-7.5)
_CALL = [('G4', .5, 'But'), ('A4', .5, 'my'), ('C5', 2, 'God'), ('B4', 1, 'shall'), ('A4', 1, 'sup'), ('G4', 3, 'ply!')]
_ECHO = [('G4', .5, 'My'), ('C5', 2, 'God'), ('B4', 1, 'shall'), ('G4', 1, 'sup'), ('E4', 3, 'ply!')]
_NEED = [('E4', 1, 'All'), ('F4', 1, 'your'), ('G4', 2, 'need,'), ('A4', 1, 'all'), ('B4', 1, 'your'), ('C5', 1.5, 'need!')]
_LONG = [('G4', .5, 'Ac'), ('A4', .5, 'cor'), ('A4', .5, 'ding'), ('B4', .5, 'to'), ('C5', .5, 'His'), ('D5', 1, 'rich'), ('C5', .5, 'es'),
         ('B4', .5, 'in'), ('E5', 2, 'glo'), ('D5', 1.5, 'ry'), ('C5', .5, 'by'), ('D5', 2, 'Christ'), ('B4', 2, 'Je'), ('C5', 3, 'sus!')]
_H_LONG = ['E4', 'E4', 'E4', 'G4', 'A4', 'B4', 'A4', 'G4', 'C5', 'B4', 'A4', 'F4', 'G4', 'E4']
_TAG1 = [('G4', .5, 'Phi'), ('A4', 1, 'lip'), ('A4', .5, 'pi'), ('G4', .5, 'ans'), ('E4', 1, 'four,'), ('F4', 1, 'nine'), ('G4', 3, 'teen!')]
_TAG2 = [('G4', .5, 'Phi'), ('A4', 1, 'lip'), ('A4', .5, 'pi'), ('G4', .5, 'ans'), ('A4', 1, 'four,'), ('B4', 1, 'nine'), ('C5', 4, 'teen!')]
_H_TAG2 = ['D4', 'F4', 'F4', 'E4', 'F4', 'G4', 'E4']
SONG = [
    ('SAMMY', OFF - 1, _CALL, 'But my God shall supply!'),
    ('ALL', OFF + 7.5, _ECHO, '(My God shall supply!)'),
    ('SAMMY', OFF + 16, _NEED, 'All your need, all your need!'),
    ('ALL', OFF + 23.5, _LONG, 'According to His riches in glory... by Christ Jesus!', _H_LONG),
    ('SAMMY', OFF + 39.5, _TAG1, 'Philippians four, nineteen!'),
    ('ALL', OFF + 47.5, _TAG2, 'Philippians four, nineteen!', _H_TAG2),
]
SONG_END = OFF + 56            # the last sung note ("teen!") ends here
SONG_LEN_BEATS = SONG_END + 8  # + a two-bar ending
# one chord per entry (beats); bars of 4. The list starts at beat 0.
SONG_CHORDS = ([('C', 4), ('G7', 4)] +                              # intro (2 bars; the pickup is in the second)
               [('C', 2), ('G', 2), ('C', 4)] +                     # But my God shall supply!
               [('Am', 2), ('G', 2), ('C', 4)] +                    # (My God shall supply!)
               [('C', 2), ('G', 2), ('F', 1), ('G', 1), ('C', 2)] +  # All your need, all your need!
               [('Am', 2), ('G', 2), ('C', 2), ('G', 2), ('Dm', 2), ('G', 2), ('C', 4)] +   # According to His riches...
               [('F', 2), ('C', 2), ('G', 4)] +                     # Philippians four, nineteen! (half cadence)
               [('F', 3), ('G', 1), ('C', 4)] +                     # Philippians four, nineteen! (home)
               [('F', 2), ('G', 2), ('C', 4)])                      # ending

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but solo lines)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, False),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('sup', 'ply!'), ('Ac', 'cor'), ('cor', 'ding'), ('rich', 'es'), ('glo', 'ry'), ('Je', 'sus!'),
            ('Phi', 'lip'), ('lip', 'pi'), ('pi', 'ans'), ('nine', 'teen!')}
# (spellings chosen by speech-recognition tests of the sung lines: "supply" said whole was heard as "some ply",
#  "riches" as "scriptures"; "Philippians" is clearest said whole, on a tune that starts low)
SYLS = {'supply': ['suh', 'ply'], 'riches': ['rich', 'iz']}
SAY = {'your': 'yur'}   # "your" sung whole was heard as "you"
