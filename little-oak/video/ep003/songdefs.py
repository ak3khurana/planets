"""Episode 3 sung pieces (read by lib/songs.py for the voices and ep003/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title  the series chant, exactly as in Episodes 1-2
  song   the memory verse, Matthew 6:24 (the whole verse), as a gospel-folk two-step in F major

The two-step (108 BPM, 4/4; walking bass on 1 and 3, hand-claps on 2 and 4). Every stressed syllable lands on a
strong beat (1 or 3); unstressed words are pickups:
  No | MAN can SERVE TWO | MAS-ters!                         (everyone)       | (No | MAN! No | MAN!)  (the kids' echo)
  For | EI-ther he will HATE the | ONE, and LOVE the | OTH-er,
  or | ELSE he will HOLD to the | ONE, and de-SPISE the | OTH-er.
  Ye | CAN-not SERVE | GOD and MAM- | mon!                    (the peak: D5 on "GOD")
  | ON-ly GOD is a | GOOD BOSS!                                 (Sammy, solo: the episode's kid-words line)
  | MAT-thew SIX, | TWEN-ty-FOUR! | MAT-thew SIX, | TWEN-ty-FOUR!
Shape: the hook is a rising fourth (C4 up to F4: "No MAN", "Ye CAN-"), so the two Jesus-lines that frame the song start
alike. The two middle lines are a matched pair (same rhythm, same contour) with a little word-painting: "HATE" sits
over D minor and "de-SPISE" on B-flat over G minor (darker chords), "LOVE" rises to C5 in the bright tonic; the first of the pair comes home to
F, the second stays open on G so the climax can answer it. The climax climbs to the song's top note on "GOD" (over the
warm IV chord) and walks down to the tonic on a short, punchy "MAM-mon!" (the band hits with it, stop-time). Sammy's
solo starts in the middle of his voice. The tag bounces; its second time ends on a long low tonic.
Range C4-D5, mostly F4-C5 (Episode 1 sang C4-D5, Episode 2 D4-E5).
Voices: Sammy leads, Hazel sings with him and takes a harmony (mostly a third or sixth below) on the two middle lines,
the climax and the tags, and Benny doubles an octave down. Grandpa sits this one out: with four voices the long Scripture
lines smeared (ASR 70%); with three they read clearly (85%). Each line's final note is shortened a little to leave a
breath, so every closing consonant ("mas-TERS", "good BOSS") is heard.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── memory verse two-step ──
SONG_BPM = 108
SONG_METER = 4
OFF = 8            # two bars of walking bass and claps; "No" is the pickup on beat 4 of bar 2 (beat 7)
_A = [('C4', .5, 'No'), ('F4', 1.5, 'man'), ('G4', .5, 'can'), ('A4', 1, 'serve'), ('C5', 1, 'two'), ('A4', 1, 'mas'), ('G4', 1.5, 'ters!')]
_E = [('C4', .5, 'No'), ('F4', 1.5, 'man!'), ('F4', .5, 'No'), ('A4', 2, 'man!')]
_B1 = [('C4', .5, 'For'), ('F4', .5, 'ei'), ('F4', .5, 'ther'), ('G4', .5, 'he'), ('A4', .5, 'will'), ('A4', 1.5, 'hate'), ('G4', .5, 'the'),
       ('G4', 1.5, 'one,'), ('A4', .5, 'and'), ('C5', 1.5, 'love'), ('A4', .5, 'the'), ('G4', 1, 'oth'), ('F4', 1.5, 'er,')]
_B2 = [('C4', .5, 'or'), ('F4', 1, 'else'), ('G4', .5, 'he'), ('A4', .5, 'will'), ('Bb4', 1, 'hold'), ('A4', .5, 'to'), ('G4', .5, 'the'),
       ('A4', 1, 'one,'), ('G4', .5, 'and'), ('F4', .5, 'de'), ('Bb4', 1.5, 'spise'), ('A4', .5, 'the'), ('Bb4', 1, 'oth'), ('G4', 1.5, 'er.')]
_C = [('C4', .5, 'Yee'), ('F4', 1.5, 'can'), ('G4', .5, 'not'), ('A4', 2, 'serve'), ('D5', 1.5, 'God'), ('C5', .5, 'end'), ('A4', 1, 'mam'),
      ('F4', 1, 'mon!')]
_S = [('A4', 1, 'On'), ('G4', 1, 'ly'), ('C5', 1, 'God'), ('Bb4', .5, 'is'), ('A4', .5, 'a'), ('A4', 1, 'good'), ('F4', 2.5, 'Boss!')]
_T1 = [('A4', 1, 'Mat'), ('F4', 1, 'thew'), ('C5', 2, 'six,'), ('Bb4', 1, 'twen'), ('A4', 1, 'ty'), ('G4', 1.5, 'four!')]
_T2 = [('A4', 1, 'Mat'), ('F4', 1, 'thew'), ('C5', 2, 'six,'), ('Bb4', 1, 'twen'), ('G4', 1, 'ty'), ('F4', 4, 'four!')]
# Hazel's alto harmony (one note per syllable), mostly a third below the tune, in the chord
_H1 = ['A3', 'C4', 'C4', 'E4', 'F4', 'F4', 'E4', 'E4', 'F4', 'A4', 'F4', 'E4', 'C4']
_H2 = ['Bb3', 'C4', 'E4', 'F4', 'G4', 'F4', 'D4', 'F4', 'E4', 'C4', 'G4', 'F4', 'G4', 'E4']
_HC = ['Bb3', 'C4', 'D4', 'Eb4', 'Bb4', 'A4', 'E4', 'C4']          # the blue E-flat under "serve" leans into the IV chord
_HT1 = ['F4', 'C4', 'A4', 'F4', 'F4', 'E4']
_HT2 = ['F4', 'C4', 'A4', 'F4', 'E4', 'A3']
SONG = [
    ('ALL', OFF - .5, _A, 'No man can serve two masters!'),
    ('KIDS', OFF + 7.5, _E, '(No man! No man!)'),
    ('ALL', OFF + 15.5, _B1, 'For either he will hate the one, and love the other;', _H1),
    ('ALL', OFF + 27.5, _B2, 'or else he will hold to the one, and despise the other.', _H2),
    ('ALL', OFF + 39.5, _C, 'Ye cannot serve God and mammon!', _HC),
    ('SAMMY', OFF + 52, _S, 'Only God is a good Boss!'),
    ('ALL', OFF + 60, _T1, 'Matthew six, twenty-four!', _HT1),
    ('ALL', OFF + 68, _T2, 'Matthew six, twenty-four!', _HT2),
]
SONG_END = OFF + 76            # last sung beat
SONG_LEN_BEATS = SONG_END + 8  # + a two-bar tag
# one chord per entry (beats); bars of 4, from beat 0
SONG_CHORDS = ([('F', 4), ('C7', 4)] +                                   # intro: walking bass, claps (the pickup is in bar 2)
               [('F', 4), ('Dm', 1), ('C', 3)] +                        # No man can serve two masters!
               [('F', 4)] + [('Bb', 2), ('C7', 2)] +                    # (No man! No man!)  + fill
               [('F', 2), ('Dm', 2), ('C7', 2), ('F', 2), ('C7', 1), ('F', 2), ('F7', 1)] +   # For either he will hate the one, and love the other (home to F)
               [('F', 2), ('Gm', 2), ('F', 2), ('Gm', 2), ('C7', 4)] +   # or else he will hold to the one, and despise the other (open on C)
               [('F', 2), ('F7', 2), ('Bb', 2), ('C6', 1), ('F', 3)] +   # Ye cannot serve God and mammon!  (IV under "GOD"; band hits on "MAM-mon!")
               [('Bb', 1), ('C7', 1)] +                                 #   turnaround into the solo
               [('F', 2), ('Bb', 2), ('C6', 1), ('F', 3)] +              # Only God is a good Boss!
               [('F', 2), ('F7', 2), ('Bb', 2), ('C7', 2)] +             # Matthew six, twenty-four!
               [('F', 2), ('F7', 2), ('Bb', 1), ('C7', 1), ('F', 2)] +   # Matthew six, twenty-four!
               [('F', 2), ('Bb', 1), ('C7', 1), ('F', 4)])               # tag
# the first sung downbeat ("MAN") is beat OFF = bar 2 (0-based)

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12}, 'group'),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('mas', 'ters!'), ('ei', 'ther'), ('oth', 'er,'), ('oth', 'er.'), ('de', 'spise'), ('can', 'not'), ('mam', 'mon!'),
            ('On', 'ly'), ('Mat', 'thew'), ('twen', 'ty'), ('ty', 'four!')}
SYLS = {'mammon': ['mam', 'mon']}
# Spellings chosen by speech-recognition tests of the sung lines (the captions keep the KJV words): KJV "Ye" is sung "Yee"
# (it was heard as "He"); the short "and" before "mammon" is sung "end" (as "and" it was heard as "in"), and "mammon" is given
# to the voice as two words (said whole, Sammy's "mammon" was heard as "manon").
SAY = {}
# diphthongs and vowel+nasal syllables: hold the front of the vowel ("No" held on its glide sounded like "Now")
FRONT = {'no', 'hate', 'hold'}
