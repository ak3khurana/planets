"""Episode 2 sung pieces (read by lib/songs.py for the voices and ep002/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  notes  Sammy's "four clear, lovely notes" in the cold open (the shop freezes to listen)
  title  the series chant, exactly as in Episode 1
  la     Sammy's one-note "La—" (Can you divide a song?)
  song   the memory verse, Proverbs 16:16, as a lilting 3/4 waltz in D major

The waltz (96 BPM, 3 beats a bar). Every stressed syllable lands on a downbeat:
  How much | BET-ter is | IT to get | WIS-dom than | GOLD!
  And to | GET un-der- | STAND-ing, | RA-ther to be | CHO-sen than | SIL-ver!
  | WIS-dom's | BET-ter, | BET-ter than | GOLD!                       (Sammy, solo, unaccompanied by a double)
  | PROV-erbs six- | TEEN, six- | TEEN! | PROV-erbs six- | TEEN, six- | TEEN!
Shape: line 1 climbs out of the low tonic and rests on the dominant; line 2 rises to the song's peak
(E5 on "-STAND-") and floats down a scale to the tonic; Sammy's solo starts in the middle of his voice
(a high first note blurred the words) and climbs step by step to the high tonic on "gold"; the last line
bounces home, ending on the high tonic.
Range D4-E5 (where the cast sing in tune and in their own tone; compare Episode 1's C4-D5).
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── cold open: four clear notes, 90 BPM ── (hold c07 is 4.4 s)
NOTES_BPM = 90
NOTES = [('SAMMY', .5, [('A4', 1, 'La,'), ('D5', 1, 'la,'), ('C#5', 1, 'la,'), ('D5', 2.6, 'laaa...')], '♪ La, la, la, laaa... ♪')]
NOTES_CHORDS = [('D', 1), ('D', 1), ('A', 1), ('D', 3.5)]

# ── Seed Lab: "La—", 90 BPM ── (hold s27 is 1.5 s)
LA_BPM = 90
LA = [('SAMMY', .25, [('D5', 1.6, 'La—')], '♪ La— ♪')]

# ── memory verse waltz ──
SONG_BPM = 96
SONG_METER = 3
OFF = 3            # music-box intro; "How much" is the pickup on beats 2-3 of bar 3 (beats 7-8)
_L1 = [('D4', 1, 'How'), ('F#4', 1, 'much'), ('A4', 2, 'bet'), ('B4', 1, 'ter'), ('A4', 1, 'is'), ('F#4', 1, 'it'),
       ('D4', .5, 'to'), ('E4', .5, 'get'), ('B4', 2, 'wis'), ('A4', .5, 'dom'), ('G4', .5, 'than'), ('A4', 2, 'gold!')]
_L2 = [('A4', .5, 'And'), ('A4', .5, 'to'), ('B4', 1, 'get'), ('C#5', 1, 'un'), ('D5', 1, 'der'), ('E5', 2, 'stand'), ('C#5', 1, 'ing,'),
       ('D5', 1.5, 'ra'), ('C#5', .5, 'ther'), ('B4', .5, 'to'), ('A4', .5, 'be'), ('B4', 2, 'cho'), ('A4', .5, 'sen'), ('G4', .5, 'than'),
       ('E4', 2, 'sil'), ('D4', 4, 'ver!')]
_H2 = ['F#4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'A4', 'B4', 'A4', 'G4', 'F#4', 'G4', 'F#4', 'E4', 'G4', 'F#4']
_S3 = [('A4', 2, 'Wis'), ('F#4', 1, "dom's"), ('B4', 2, 'bet'), ('A4', 1, 'ter,'), ('G4', 1.5, 'bet'), ('A4', .5, 'ter'), ('C#5', 1, 'than'),
       ('D5', 3, 'gold!')]
_P1 = [('A4', 1.5, 'Prov'), ('B4', .5, 'erbs'), ('A4', 1, 'six'), ('F#4', 2, 'teen,'), ('G4', 1, 'six'), ('A4', 3, 'teen!')]
_H41 = ['F#4', 'G4', 'F#4', 'D4', 'E4', 'E4']
_P2 = [('D5', 1.5, 'Prov'), ('C#5', .5, 'erbs'), ('B4', 1, 'six'), ('A4', 2, 'teen,'), ('C#5', 1, 'six'), ('D5', 3.5, 'teen!')]
_H42 = ['B4', 'A4', 'G4', 'E4', 'A4', 'F#4']
SONG = [
    ('ALL', OFF + 4, _L1, 'How much better is it... to get wisdom than gold!'),
    ('ALL', OFF + 17, _L2, 'And to get understanding... rather to be chosen than silver!', _H2),
    ('SAMMY', OFF + 36, _S3, "Wisdom's better, better than gold!"),
    ('ALL', OFF + 48, _P1, 'Proverbs sixteen, sixteen!', _H41),
    ('ALL', OFF + 57, _P2, 'Proverbs sixteen, sixteen!', _H42),
]
SONG_END = OFF + 66            # last sung beat
SONG_LEN_BEATS = SONG_END + 6  # + a two-bar tag
# one chord per entry (beats); bars of 3
SONG_CHORDS = ([('D', 3), ('G', 3), ('D', 3)] +                     # intro: music box (3 bars; the pickup is in the third)
               [('D', 3), ('Bm7', 3), ('G', 3), ('A', 3)] +         # How much better is it to get wisdom than gold!
               [('G', 3), ('A7', 3), ('Bm', 3), ('G', 3), ('A7', 2), ('D', 1), ('D', 3)] +   # And to get understanding...
               [('D', 3), ('G', 3), ('Em', 2), ('A7', 1), ('D', 3)] +   # Wisdom's better, better than gold!
               [('D', 3), ('Bm', 3), ('A', 3), ('G', 3), ('A7', 3), ('D', 3)] +   # Proverbs sixteen, sixteen! (x2)
               [('G', 3), ('D', 3)])                                # tag
# the chord list starts at beat 0; the first sung downbeat ("BET-") is beat OFF + 6 = bar 3

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('notes', 'c07', NOTES, NOTES_BPM, 4.6, {'SAMMY': 0}, False),
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('la', 's27', LA, LA_BPM, 1.8, {'SAMMY': 0}, False),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12, 'GRANDPA': -12}, 'group'),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('bet', 'ter'), ('bet', 'ter,'), ('wis', 'dom'), ('Wis', "dom's"), ('un', 'der'), ('der', 'stand'), ('stand', 'ing,'),
            ('ra', 'ther'), ('cho', 'sen'), ('sil', 'ver!'), ('Prov', 'erbs'), ('six', 'teen,'), ('six', 'teen!')}
# (spellings chosen by speech-recognition tests of the sung lines: "silver" as said whole was heard as "so far")
SYLS = {'understanding': ['Un', 'der', 'Stand', 'ing'], 'silver': ['seel', 'ver']}
SAY = {'laaa': 'la'}
