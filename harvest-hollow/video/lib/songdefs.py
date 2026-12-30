"""Shared melody data for the sung pieces (used by music.py for accompaniment and songs.py for voices).

Each sung note: (beat, dur_beats, note, syllable, word_index). Beats count from the cue start.
Captions for the lyrics are written by songs.py from LYRICS.
"""

# ── Title chant: 120 BPM, 11.0 s = 22 beats ── (lyric lines appear at 1.0/3.0/5.0/7.0 s in shots_a.js)
TITLE_BPM = 120
TITLE = [
    # call (everyone)            # echo (kids)
    ('ALL', 2.0, [('G4', .75, 'Small'), ('D5', 1.0, 'seeds!')], 'Small seeds!'),
    ('KIDS', 4.0, [('G4', .75, 'Small'), ('D5', 1.0, 'seeds!')], '(Small seeds!)'),
    ('ALL', 6.0, [('A4', .5, 'Faith'), ('B4', .5, 'ful'), ('C5', 1.0, 'hands!')], 'Faithful hands!'),
    ('KIDS', 8.0, [('A4', .5, 'Faith'), ('B4', .5, 'ful'), ('C5', 1.0, 'hands!')], '(Faithful hands!)'),
    ('ALL', 10.0, [('D5', 1.0, 'God'), ('D5', .5, 'gives'), ('E5', .5, 'the'), ('D5', 2.0, 'growth...')], 'God gives the growth...'),
    ('ALL', 14.0, [('B4', .5, 'in'), ('G4', .5, 'Har'), ('B4', .5, 'vest'), ('D5', .5, 'Hol'), ('G5', 2.0, 'low!')], '...in HARVEST HOLLOW!'),
]
TITLE_CHORDS = [('G', 4), ('G', 2), ('Am', 2), ('Am', 2), ('G', 2), ('D', 2), ('Em', 2), ('C', 1), ('D', 1), ('G', 4)]

# ── Memory verse song: 100 BPM, 11 bars x 4 beats = 26.4 s ──
SONG_BPM = 100
SONG = [
    ('ALL', 4.0, [('G4', 1, 'The'), ('B4', 1, 'earth'), ('D5', .5, 'is'), ('D5', .5, 'the'), ('G5', 1.0, "LORD'S!")], "The earth is the LORD'S!"),
    ('KIDS', 8.0, [('G4', 1, 'The'), ('B4', 1, 'earth'), ('D5', .5, 'is'), ('D5', .5, 'the'), ('G5', 1.0, "LORD'S!")], "(The earth is the LORD'S!)"),
    ('ALL', 12.0, [('E5', .5, 'And'), ('D5', .5, 'the'), ('C5', 1, 'ful'), ('B4', 1, 'ness'), ('A4', .5, 'there'), ('D5', .5, 'of!')], 'And the fulness thereof!'),
    ('KIDS', 16.0, [('E5', .5, 'And'), ('D5', .5, 'the'), ('C5', 1, 'ful'), ('B4', 1, 'ness'), ('A4', .5, 'there'), ('D5', .5, 'of!')], '(And the fulness thereof!)'),
    ('ALL', 20.0, [('G4', 1, 'The'), ('B4', 1, 'world,'), ('D5', .5, 'and'), ('D5', .5, 'they'), ('E5', 1, 'that'), ('D5', 1, 'dwell'), ('B4', 1, 'there'), ('A4', 2, 'in,')], 'The world, and they that dwell therein,'),
    ('ALL', 28.0, [('C5', .5, 'ev'), ('B4', .5, 'ery'), ('A4', 1, 'one'), ('G4', .5, 'is'), ('A4', .5, 'His'), ('B4', .5, 'to'), ('G4', .5, 'love!')], 'every one is His to love!'),
    ('ALL', 32.0, [('D5', .5, 'Psalm'), ('D5', .5, 'twen'), ('E5', .5, 'ty'), ('D5', .5, 'four,'), ('B4', 1, 'verse'), ('G4', 1, 'one!')], 'Psalm twenty-four, verse one!'),
    ('ALL', 36.0, [('D5', .5, 'Psalm'), ('D5', .5, 'twen'), ('E5', .5, 'ty'), ('D5', .5, 'four,'), ('A4', 1, 'verse'), ('G4', 1.5, 'one!')], 'Psalm twenty-four, verse one!'),
]
SONG_CHORDS = [('G', 4),                          # intro bar (claps)
               ('G', 4), ('G', 4),                # The earth is the LORD'S! (echo)
               ('C', 2), ('D', 2), ('C', 2), ('D', 2),   # And the fulness thereof! (echo)
               ('G', 4), ('Em', 2), ('D', 2),     # The world, and they that dwell therein,
               ('Am', 2), ('D', 1), ('G', 1),     # every one is His to love!
               ('D', 2), ('G', 2), ('D', 2), ('D', 1), ('G', 1),  # Psalm twenty-four, verse one! x2
               ('G', 4)]                          # tag

# ── Pip's few clear notes at the end of Act Two: 90 BPM, 6.0 s = 9 beats ──
PIP_BPM = 90
PIPSONG = [  # a soft solo reprise of the title chant (a callback right after the prayer)
    ('PIP', .5, [('G4', .75, 'Small'), ('D5', 1.0, 'seeds,'), ('A4', .5, 'faith'), ('B4', .5, 'ful'), ('C5', 1.0, 'hands,'),
                 ('D5', 1.0, 'God'), ('D5', .5, 'gives'), ('E5', .5, 'the'), ('D5', 2.25, 'growth...')], '♪ Small seeds, faithful hands, God gives the growth... ♪'),
]

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n):
    """'C#4' -> 61"""
    k = NOTE[n[0]]; i = 1
    while i < len(n) and n[i] in '#b': k += 1 if n[i] == '#' else -1; i += 1
    return 12 * (int(n[i:]) + 1) + k
