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
    ('ALL', 14.0, [('B4', .5, 'in'), ('D5', .5, 'Lit'), ('B4', 1.0, 'tle'), ('G5', 2.0, 'Oak!')], '...in LITTLE OAK!'),
]
TITLE_CHORDS = [('G', 4), ('G', 2), ('Am', 2), ('Am', 2), ('G', 2), ('D', 2), ('Em', 2), ('C', 1), ('D', 1), ('G', 4)]

# ── Memory verse song: 100 BPM, 11 bars x 4 beats = 26.4 s ──
# A lyrical hymn-style tune, written here in G major (D4-E5) and sung in F (C4-D5, see SONG_KEY below).
# Every stressed syllable lands on a strong beat (the EARTH is the LORD's / and the FUL-ness there-OF /
# EV-ery ONE is HIS to LOVE). Lines start in the same bars as before (the picture is timed to bars 1-9);
# unstressed first words are pickups. Call-and-echo first (bars 1-4), then one soaring phrase that rises to
# its top note and comes home to the tonic.
# Optional 5th field: an alto harmony line (one note per syllable) that Hazel sings instead of the tune.
SONG_BPM = 100
_EARTH = [('D4', .5, 'The'), ('G4', 1, 'earth'), ('A4', .5, 'is'), ('B4', .5, 'the'), ('D5', 1.5, "LORD'S!")]
_FULL = [('E5', .5, 'And'), ('D5', .5, 'the'), ('C5', 1, 'ful'), ('A4', .5, 'ness'), ('B4', .5, 'there'), ('A4', .5, 'of!')]
SONG = [
    ('ALL', 3.5, _EARTH, "The earth is the LORD’s!"),
    ('KIDS', 7.5, _EARTH, "(The earth is the LORD’s!)"),
    ('ALL', 12.0, _FULL, 'And the fulness thereof!'),
    ('KIDS', 16.0, _FULL, '(And the fulness thereof!)'),
    ('ALL', 19.5, [('D4', .5, 'The'), ('G4', 1.5, 'world,'), ('A4', .5, 'and'), ('B4', 1.5, 'they'), ('C5', .5, 'that'),
                   ('E5', 1, 'dwell'), ('D5', 1, 'there'), ('D5', 2, 'in,')], 'The world, and they that dwell therein,',
     ['D4', 'D4', 'D4', 'G4', 'A4', 'C5', 'A4', 'F#4']),
    ('ALL', 28.0, [('E5', .5, 'ev'), ('D5', .5, 'ery'), ('C5', .5, 'one'), ('B4', .5, 'is'), ('A4', .5, 'His'), ('B4', .5, 'to'),
                   ('G4', 1, 'love!')], 'every one is His to love!',
     ['C5', 'B4', 'A4', 'G4', 'F#4', 'G4', 'D4']),
    ('ALL', 32.0, [('B4', .5, 'Psalm'), ('C5', .5, 'twen'), ('D5', .5, 'ty'), ('E5', .5, 'four,'), ('D5', 1, 'verse'), ('A4', 1, 'one!')],
     'Psalm twenty-four, verse one!', ['G4', 'A4', 'B4', 'C5', 'F#4', 'F#4']),
    ('ALL', 36.0, [('B4', .5, 'Psalm'), ('C5', .5, 'twen'), ('D5', .5, 'ty'), ('E5', .5, 'four,'), ('A4', 1, 'verse'), ('G4', 2.5, 'one!')],
     'Psalm twenty-four, verse one!', ['G4', 'A4', 'B4', 'G4', 'F#4', 'B4']),
]
SONG_CHORDS = [('G', 4),                          # bar 0: intro (bells preview the tune)
               ('G', 2), ('C', 2),                # The earth is the LORD's!
               ('G', 2), ('D', 2),                # (echo)
               ('Am', 2), ('D', 2),               # And the fulness thereof!
               ('C', 2), ('D', 2),                # (echo)
               ('G', 2), ('Em', 2),               # The world, and they that
               ('C', 2), ('D', 2),                # dwell therein,
               ('C', 2), ('D', 1), ('G', 1),      # every one is His to love!
               ('G', 2), ('D', 2),                # Psalm twenty-four, verse one!
               ('Em', 2), ('D', 1), ('G', 1),     # Psalm twenty-four, verse one!
               ('G', 4)]                          # tag

# ── Sammy's few clear notes at the end of Act Two: 90 BPM, 6.0 s = 9 beats ──
PIP_BPM = 90
PIPSONG = [  # a soft solo reprise of the title chant (a callback right after the prayer)
    ('SAMMY', .5, [('G4', .75, 'Small'), ('D5', 1.0, 'seeds,'), ('A4', .5, 'faith'), ('B4', .5, 'ful'), ('C5', 1.0, 'hands,'),
                 ('D5', 1.0, 'God'), ('D5', .5, 'gives'), ('E5', .5, 'the'), ('D5', 2.25, 'growth...')], '♪ Small seeds, faithful hands, God gives the growth... ♪'),
]

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n):
    """'C#4' -> 61"""
    k = NOTE[n[0]]; i = 1
    while i < len(n) and n[i] in '#b': k += 1 if n[i] == '#' else -1; i += 1
    return 12 * (int(n[i:]) + 1) + k


# ── key of the memory-verse song ──
# Written in G above; sung a whole step lower, in F major (C4-D5). That sits closer to the cast's speaking
# pitch, so the sung voices keep their natural tone. The accompaniment follows automatically.
SONG_KEY = -2
_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']


def tr(note, k=None):
    """Transpose a note name into the song's key: tr('G4') -> 'F4'."""
    m = midi(note) + (SONG_KEY if k is None else k)
    return _NAMES[m % 12] + str(m // 12 - 1)


def tr_chord(c):
    root, q = (c[:2], c[2:]) if len(c) > 1 and c[1] in '#b' else (c[:1], c[1:])
    return _NAMES[(midi(root + '4') + SONG_KEY) % 12] + q


SONG = [(r, at, [(tr(n), d, s) for n, d, s in notes], text, *[[tr(h) for h in x] for x in rest])
        for r, at, notes, text, *rest in SONG]
SONG_CHORDS = [(tr_chord(c), d) for c, d in SONG_CHORDS]
