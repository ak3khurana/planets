"""Episode 9 sung pieces (read by lib/songs.py for the voices and ep009/score.py for the accompaniment).

Each sung note: (note, dur_beats, syllable). A line: (role, start_beat, notes, caption[, harmony]).
The optional harmony is one note per syllable, sung by Hazel instead of the tune.

  title  the series chant, exactly as in Episodes 1-4
  song   the memory verse, Philippians 4:11, as a sunny calypso in G major (4/4, 104 BPM)

The calypso. Every stressed syllable lands on beat 1 or beat 3 and is the longest or highest note around it; the
light words are quick pickups. The bounce lives in the band (steel drum, tresillo bass, off-beat guitar, shaker);
the voices stay on the beat so the words come through:
  | NOT that I | SPEAK in re- | SPECT of | WANT,                      (everyone; climbs from G4 to D5, rests open on D7)
  for I have | LEARNED, I have | LEARNED!                             (the answer: the 7th on the first "learned"
                                                                      resolves to B4 on the second)
  in | WHAT-so- | EV-er | STATE I | AM,                              (up to the song's one top note, E5, on "EV")
  there- | WITH to be con- | TENT!                                    (walks down D7 to the tonic)
  a | LIT-tle or a LOT, | I'm | THANK-ful for what I've | GOT!      (Sammy alone, single-tracked: the kid-words line;
                                                                      "lot" arrives half a beat early, a calypso push)
  in whatsoever state I am, therewith to be content!                 (again; both times Hazel sings an alto harmony,
                                                                      which keeps the words clear)
  Phi- | LIP-pi-ans | FOUR, e- | LEV-en!   (asks: ends on A over D7)  then again, answering home on G
Shape: line 1 climbs out of the middle of the voice (G4) and rests on the dominant; line 3 holds the peak; every
line starts on G4, A4 or B4, never on a high note (a high first note blurred the words in Episode 2). Range F#4-E5.
Every line ends half a beat to a beat before the next one starts: a breath, which also keeps the words apart.
Tested with tools/songcheck.py on the series voices (Clara as Sammy): 35/50 words recognised (70 %), mean pitch
error under 5 cents. "Philippians" is respelled per syllable (fi-lip-pee-ins) because Sammy's sung "Phi-" was
heard as "From"; the recogniser writes "eleven" as a numeral, which its scoring does not count.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from songdefs import TITLE, TITLE_BPM, TITLE_CHORDS  # noqa: E402  (the series chant, shared)

# ── memory verse calypso ──
SONG_BPM = 104
SONG_METER = 4
OFF = 8            # two bars of steel drum; "Not" is the downbeat of bar 2 (beat 8)
_L1 = [('G4', 1, 'Not'), ('G4', .5, 'that'), ('A4', .5, 'I'), ('B4', 1, 'speak'), ('A4', .5, 'in'), ('B4', .5, 're'),
       ('D5', 1.5, 'spect'), ('C5', .5, 'of'), ('A4', 2, 'want,')]
_L2 = [('A4', .5, 'for'), ('A4', .5, 'I'), ('B4', .5, 'have'), ('C5', 1, 'learned,'), ('B4', .5, 'I'), ('A4', .5, 'have'),
       ('B4', 2.5, 'learned!')]
_L3 = [('G4', .5, 'in'), ('C5', 1.5, 'what'), ('C5', .5, 'so'), ('E5', 1, 'ev'), ('D5', 1, 'er'), ('D5', 1.5, 'state'),
       ('C5', .5, 'I'), ('B4', 1, 'am,')]   # a breath before "there-"
_L4 = [('A4', .5, 'there'), ('D5', 2, 'with'), ('C5', .5, 'to'), ('B4', .5, 'be'), ('A4', 1, 'con'), ('G4', 3, 'tent!')]
_S1 = [('A4', .5, 'a'), ('C5', 1.5, 'lit'), ('A4', 1, 'tle'), ('G4', .5, 'or'), ('A4', .5, 'a'), ('B4', 3, 'lot,')]
_S2 = [('B4', .5, "I'm"), ('D5', 1.5, 'thank'), ('C5', .5, 'ful'), ('B4', .5, 'for'), ('A4', .5, 'what'), ('F#4', 1, "I've"),
       ('G4', 2.5, 'got!')]
_T1 = [('G4', .5, 'Phi'), ('B4', 1, 'lip'), ('A4', .5, 'pi'), ('G4', .5, 'ans'), ('D5', 1.5, 'four,'), ('B4', .5, 'e'),
       ('C5', 1, 'lev'), ('A4', 2, 'en!')]
_T2 = [('G4', .5, 'Phi'), ('C5', 1, 'lip'), ('B4', .5, 'pi'), ('A4', .5, 'ans'), ('D5', 1.5, 'four,'), ('C5', .5, 'e'),
       ('B4', 1, 'lev'), ('G4', 3, 'en!')]
_H3 = ['D4', 'G4', 'G4', 'C5', 'B4', 'B4', 'A4', 'G4']          # alto under "in whatsoever state I am" (both times)
_H4 = ['F#4', 'A4', 'A4', 'G4', 'F#4', 'B4']                    # ... "therewith to be content!" (ends a third above)
_HT = ['D4', 'E4', 'G4', 'E4', 'A4', 'A4', 'G4', 'B4']          # ... the answering "Philippians four, eleven!"
SONG = [
    ('ALL', OFF + 0, _L1, 'Not that I speak in respect of want,'),
    ('ALL', OFF + 8.5, _L2, 'for I have learned, I have learned!'),
    ('ALL', OFF + 15.5, _L3, 'In whatsoever state I am,', _H3),
    ('ALL', OFF + 23.5, _L4, 'therewith to be content!', _H4),
    ('SAMMY', OFF + 31.5, _S1, 'A little or a lot,'),
    ('SAMMY', OFF + 39.5, _S2, "I'm thankful for what I've got!"),
    ('ALL', OFF + 47.5, _L3, 'In whatsoever state I am,', _H3),
    ('ALL', OFF + 55.5, _L4, 'therewith to be content!', _H4),
    ('ALL', OFF + 63.5, _T1, 'Philippians four, eleven!'),
    ('ALL', OFF + 71.5, _T2, 'Philippians four, eleven!', _HT),
]
SONG_END = OFF + 80            # the last sung note ends ("e-LEV-en!" held)
SONG_LEN_BEATS = SONG_END + 6  # + a bar and a half of steel-drum tag
# one chord per entry (beats); bars of 4
SONG_CHORDS = ([('G', 2), ('C', 2), ('D7', 4)] +                                  # intro: steel drum
               [('G', 4), ('D7', 4), ('Am7', 2), ('D7', 2), ('G', 4)] +           # Not that I speak... I have learned!
               [('C', 4), ('G', 4), ('D7', 4), ('G', 4)] +                        # in whatsoever... content!
               [('C', 4), ('G', 4), ('D7', 4), ('G', 4)] +                        # a little or a lot... (Sammy)
               [('C', 4), ('G', 4), ('D7', 4), ('G', 4)] +                        # in whatsoever... (harmony)
               [('G', 4), ('D7', 4), ('C', 2), ('D7', 2), ('G', 4)] +             # Philippians four, eleven! (asks, answers)
               [('C', 2), ('D7', 2), ('G', 2)])                                   # tag

# ── what lib/songs.py builds, and where ──
# (name, beat id, lines, bpm, length_s, parts {who: semitones}, double-tracked: True | False | 'group' = all but Sammy's solo)
PIECES = [
    ('title', 't00', TITLE, TITLE_BPM, 11.0, {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}, True),
    ('song', 'm00', SONG, SONG_BPM, SONG_LEN_BEATS * 60 / SONG_BPM + 1.0, {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12, 'GRANDPA': -12}, 'group'),
]
# words made of several sung syllables (for grouping) and how the TTS should say tricky words
SYL_CONT = {('re', 'spect'), ('what', 'so'), ('so', 'ev'), ('ev', 'er'), ('there', 'with'), ('con', 'tent!'), ('lit', 'tle'),
            ('thank', 'ful'), ('Phi', 'lip'), ('lip', 'pi'), ('pi', 'ans'), ('e', 'lev'), ('lev', 'en!')}
# (first guesses, to be confirmed by speech-recognition tests of the sung lines; Episode 4 found 'therewith' said whole
#  was heard as 'blue with'; 'content' as 'con tent' suits Sammy's voice)
SYLS = {'therewith': ['there', 'with'], 'content': ['con', 'tent'], 'whatsoever': ['what', 'so', 'ev', 'er'],
        'thankful': ['thank', 'full'], 'philippians': ['fi', 'lip', 'pee', 'ins']}
SAY = {}
