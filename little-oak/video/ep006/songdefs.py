"""Episode 6 sung pieces (read by lib/songs.py for the voices and ep006/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title  the series chant, exactly as in Episodes 1-5
  song   the memory verse, Joshua 24:15 (portion), as a stomp-and-clap anthem in D major (4/4, 96 BPM)
  hum    Sammy, softly, to himself while wiping the counter: "La, la la la..." on the song's opening tune

The anthem. Every stressed syllable lands on a strong beat (1 or 3); the stomps and claps fill the gaps:
  | CHOOSE you this | DAY!  -  | (STOMP) (STOMP)  -  - |       Sammy leads alone, so the words are heard clearly first:
  | WHOM ye will    | SERVE! - | (CLAP)  (CLAP)   -  - |       call climbs A4 A4 B4 to D5; answer falls B4 A4 G4 to E4
  | CHOOSE you this | DAY!  -  | (STOMP) (STOMP)  -  - |       then everyone joins for the call again
  | WHOM ye will    | SERVE! - | (CLAP)  (CLAP) but as | for   answer home to F#4 (closed), then the pickup
  | ME - and my | HOUSE - - we will | SERVE - the LORD! | - - - - |   the hymn line: broad half notes, a descent
                                                       D5 C#5 B4 A4, then a climb G A B C# to the high tonic on
                                                       "LORD", held over a plagal (G to D) "amen" cadence
  | JOSH-u-a TWEN-ty | FOUR, fif-TEEN! |               Sammy alone (single-tracked, so the reference is clear)
  | JOSH-u-a TWEN-ty | FOUR, fif-TEEN! - - |           everyone, climbing by step F# G A B C# to the high D
Shape: every line starts in the middle of the voice (A4, B4 or F#4; a high first note blurred the words in Episode 2)
and moves mostly by step, one note per syllable. Range E4-D5 (Benny and Grandpa an octave below). Hazel sings a
harmony a third or sixth below on the hymn line and the last tag.
Form: 2-bar stomp-clap intro | call/answer x2 (8 bars) | hymn line (4) | tag, tag (4) | 2-bar button = 20 bars,
80 beats, 50 s. The band builds: stomps, claps and guitar first; bass and brass in the second pass; organ, strings
and timpani for the hymn line; everyone for the tags; a final stomp-stomp-CLAP.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── memory verse anthem ──
SONG_BPM = 96
SONG_METER = 4
OFF = 8            # 2-bar intro (stomp, stomp, clap groove); "Choose" lands on the downbeat of bar 3 (beat 8)
_CALL = [('A4', 1, 'Choose'), ('A4', .5, 'you'), ('B4', .5, 'this'), ('D5', 2, 'day!')]
_ANS1 = [('B4', 1, 'Whom'), ('A4', .5, 'ye'), ('G4', .5, 'will'), ('E4', 2, 'serve!')]
_ANS2 = [('B4', 1, 'Whom'), ('A4', .5, 'ye'), ('G4', .5, 'will'), ('F#4', 2, 'serve!')]
_HYMN = [('A4', .5, 'But'), ('A4', .5, 'as'), ('B4', 1, 'for'), ('D5', 2, 'me'), ('C#5', 1, 'and'), ('B4', 1, 'my'),
         ('A4', 3, 'house,'), ('G4', .5, 'we'), ('A4', .5, 'will'), ('B4', 1.5, 'serve'), ('C#5', .5, 'the'), ('D5', 5, 'LORD!')]
_H_HYMN = ['F#4', 'F#4', 'G4', 'A4', 'A4', 'G4', 'F#4', 'E4', 'E4', 'G4', 'A4', 'A4']
_TAG1 = [('A4', 1, 'Josh'), ('B4', .5, 'u'), ('A4', .5, 'a'), ('F#4', 1, 'twen'), ('G4', 1, 'ty'), ('A4', 1.5, 'four,'),
         ('B4', .5, 'fif'), ('A4', 1.5, 'teen!')]
_TAG2 = [('F#4', 1, 'Josh'), ('G4', .5, 'u'), ('A4', .5, 'a'), ('B4', 1, 'twen'), ('C#5', 1, 'ty'), ('D5', 1.5, 'four,'),
         ('C#5', .5, 'fif'), ('D5', 4, 'teen!')]
_H_TAG2 = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'A4', 'A4']
SONG = [
    ('SAMMY', OFF + 0, _CALL, 'Choose you this day!'),
    ('SAMMY', OFF + 8, _ANS1, 'Whom ye will serve!'),
    ('ALL', OFF + 16, _CALL, 'Choose you this day!'),
    ('ALL', OFF + 24, _ANS2, 'Whom ye will serve!'),
    ('ALL', OFF + 30, _HYMN, 'But as for me and my house, we will serve the LORD!', _H_HYMN),
    ('SAMMY', OFF + 48, _TAG1, 'Joshua twenty-four, fifteen!'),
    ('ALL', OFF + 56, _TAG2, 'Joshua twenty-four, fifteen!', _H_TAG2),
]
STOMPS = [OFF + 4, OFF + 5, OFF + 20, OFF + 21]           # (stomp, stomp) after each "Choose you this day!"
CLAPS = [OFF + 12, OFF + 13, OFF + 28, OFF + 29]          # (clap, clap) after each "Whom ye will serve!"
SONG_END = OFF + 66            # last sung beat ("teen!" held to here)
SONG_LEN_BEATS = SONG_END + 6  # + the button: stomp, stomp, CLAP! and the ring-out
# one chord per entry (beats); bars of 4
SONG_CHORDS = ([('D', 4), ('G', 2), ('A', 2)] +                                   # intro groove (bars 0-1)
               [('D', 4), ('D', 2), ('D7', 2), ('G', 2), ('A', 2), ('A', 2), ('A7', 2)] +   # call / stomps / answer (open) / claps
               [('D', 4), ('D', 2), ('D7', 2), ('G', 2), ('D', 2), ('D', 2), ('A7', 2)] +   # call / stomps / answer (home) / claps + pickup
               [('D', 2), ('A', 2), ('D', 2), ('Bm', 1), ('A7', 1), ('G', 1.5), ('A', .5), ('D', 2), ('G', 2), ('D', 2)] +   # hymn line
               [('D', 2), ('Bm', 2), ('A', 4)] +                                  # tag 1 (Sammy)
               [('D', 2), ('G', 1), ('A', 1), ('Bm', 2), ('G', 2)] +              # tag 2 (everyone), plagal under "teen"
               [('D', 4), ('D', 4)])                                              # button

# ── Sammy's soft "la la" at the stand (e00), 88 BPM ──
HUM_BPM = 88
HUM = [('SAMMY', 1, [('A4', 1, 'La,'), ('A4', .5, 'la'), ('B4', .5, 'la'), ('D5', 1.5, 'la...'),
                     ('B4', 1, 'la,'), ('A4', .5, 'la'), ('G4', .5, 'la'), ('F#4', 2, 'laaa...')], '♪ La, la la la... la, la la laaa... ♪')]
HUM_CHORDS = [('D', 1), ('D', 2.5), ('G', 1.5), ('D', 4)]

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12, 'GRANDPA': -12}, 'group'),
    ('hum', 'e00', HUM, HUM_BPM, 7.4, {'SAMMY': 0}, False),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('Josh', 'u'), ('u', 'a'), ('fif', 'teen!')}
SYLS = {'joshua': ['Josh', 'you', 'uh'], 'fifteen': ['fif', 'teen']}
SAY = {'laaa': 'la', 'choose': 'Chooze'}   # (speech-recognition tests: "Choose" sung whole was heard as "Juicy"/"To see")
