# Skillful Hands — content schema (for curriculum writers)

The app is "Skillful Hands", a Christian piano academy for a **61-key keyboard** (keys C2 … C7;
middle C = C4, the third C from the left). Theme verses: Psalm 33:3 ("play skilfully") and
Psalm 78:72 ("guided them by the skilfulness of his hands"). The built-in teacher is called
**Teacher Asaph** (after Asaph, the chief musician David appointed, 1 Chronicles 16:5). The
teacher speaks every `say` line aloud with text-to-speech, and the app checks what the student
plays (on-screen keys, computer keyboard, or a real keyboard over USB-MIDI).

Audience: a child (about 7+) learning alone, but also teens and adults. There is **no human
teacher**: the content must teach completely from scratch to expert, anticipate every mistake,
explain every "why", and never assume knowledge that has not been taught yet.

## File format

Each level is one plain script file `data/levelN.js`:

```js
(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 3,
  title: 'First melodies',                 // sentence case
  subtitle: 'C position, both hands',      // short
  verse: { ref: 'Psalm 96:1 (KJV)', text: 'O sing unto the LORD a new song: sing unto the LORD, all the earth.' },
  intro: '<p>…what this level is about, why it matters, what you will be able to do…</p>',
  lessons: [ /* lesson objects, see below */ ]
});
```

Plain JS only (no modules, no imports). Use template literals for long HTML. Escape backticks.

## Lesson object

```js
{
  id: 'L3-2',                     // L{level}-{n}, unique
  title: 'Right hand C position',
  minutes: 15,                    // realistic time for the lesson incl. practice
  goals: ['Place the right hand in C position', '…'],          // 2–4 short items
  read: `<p>…</p>`,               // THE BOOK CHAPTER (HTML). 350–900 words. See "Book text".
  steps: [ /* step objects */ ],  // the spoken, interactive walkthrough, 6–14 steps
  practice: ['Daily for 5 days: …', '…'],                      // 2–5 concrete assignments
  check: ['I can …', '…'],        // 3–6 mastery self-checks ("I can …")
  devotion: { ref: 'John 15:5 (KJV)', text: '…exact verse…', thought: '2–4 sentences linking the musical idea to faith, warm and not preachy' }
}
```

### Book text (`read`)
Allowed HTML: `<p> <h3> <h4> <ul> <ol> <li> <strong> <em> <blockquote> <table> <tr> <th> <td> <br> <span class="key">C</span>`
and these boxes:
- `<div class="tip"><strong>Tip.</strong> …</div>` — expert trick most teachers never mention
- `<div class="warn"><strong>Watch out.</strong> …</div>` — common mistake + how to fix it
- `<div class="kid"><strong>For young players.</strong> …</div>` — a playful image or game for children
- `<div class="parent"><strong>For parents and helpers.</strong> …</div>` — how an adult can support without being a teacher
- `<div class="why"><strong>Why it works.</strong> …</div>` — the learning-science or physiology reason

Write with depth: precise instructions (where exactly, which finger, how it should feel, how it
should sound), the reason behind each habit, typical errors and their cures, and a small
self-test. Name keys like this: C, C♯, B♭ (use the real ♯ and ♭ characters in HTML/text).
Never contradict standard music theory. Use correct finger numbers (thumb = 1 … little finger = 5, both hands).

### Step object
```js
{ say: 'Spoken by the teacher. Natural speech, max ~350 characters.',
  text: 'Optional on-screen version (may use ♯ ♭ symbols). If omitted, `say` is shown.',
  kb: { show: ['C4','E4','G4'], fingers: { C4: 1, E4: 3, G4: 5 }, hand: 'R', labels: 'letter' },  // optional
  play: 'C4q D4q E4q F4q G4h',      // optional: the teacher plays this (song-token format below) before the task
  task: { … }                       // optional, see task types. Without a task the step is a "Next" step.
}
```
In `say`, write things as they should be spoken: "C sharp", "B flat", "middle C", "four-four time",
"finger three", "one and two and". Do not write symbols or digits that a speech engine would misread.
`kb.labels`: 'letter' | 'solfege' | 'sargam' | 'finger' | 'none'. `kb.hand`: 'R' | 'L'.

Note names: letter + optional `#` or `b` + octave number, e.g. `C4`, `F#4`, `Bb3`. Valid range C2–C7.

### Song-token format (used by `play`, `sequence`, `echo`, `rhythm`)
`<note><duration>` separated by spaces; `|` = barline (optional in short snippets).
Durations: `w` whole (4 beats), `h` half (2), `q` quarter (1), `e` eighth (½), `s` sixteenth (¼);
add `.` for dotted (e.g. `q.` = 1½, `h.` = 3). Rest: `R` + duration (`Rq`). Chord: `[C4E4G4]h`.
Optional finger: `/3` after the duration (`E4q/3`). Example: `C4q/1 D4q/2 E4h/3 | Rq G4q E4h`.
For `rhythm` patterns use durations only: `q q h | e e e e h`; rests `Rq`.

### Task types (exact field names)
| type | fields | what happens |
|---|---|---|
| `find` | `pc: 'C'` (pitch class, e.g. 'F#'), `count` (optional, default = all on the keyboard) | student presses every key of that name |
| `press` | `notes: ['C4','E4']`, `together: false` | press the listed keys (any order) or as one chord when `together: true` |
| `sequence` | `notes: 'C4 D4 E4'` (pitches only, no durations), `fingers: '1 2 3'` (optional), `hand: 'R'`, `reps: 1` | play in order; app waits for each correct key |
| `song` | `id`, `hand: 'R'|'L'|'both'`, `bars: [1, 8]` (optional) | wait-mode practice of a library song |
| `listen` | `notes: '…'` (song tokens) or `id` + optional `bars` | teacher demonstrates; student listens |
| `echo` | `notes: 'C4q D4q E4h'` | teacher plays, student plays it back by ear |
| `quiz` | `q`, `options: [..]`, `answer: 0`, `explain` | multiple choice; `explain` shown/spoken after answering |
| `rhythm` | `pattern: 'q q h | q q q q'`, `bpm: 72`, `time: '4/4'` | student taps the rhythm (any key / space bar) after a count-in |
| `metronome` | `bpm: 60`, `time: '4/4'`, `bars: 4` | student taps steady beats with the click |
| `ear` | `mode: 'highlow'|'stepskip'|'interval'|'chord'`, `count: 6`, `pool: [...]` (interval names `m2 M2 m3 M3 P4 TT P5 m6 M6 m7 M7 P8`, chord names `major minor diminished augmented dominant7`) | short ear-training drill |
| `read` | `clef: 'treble'|'bass'|'grand'`, `pool: ['C4','D4',…]`, `count: 8` | a note appears on the staff; student presses that key |
| `chord` | `chord: 'C'` (symbols: C Cm C7 Cmaj7 Cm7 Cdim Caug Csus4 Csus2 Cadd9 C6, slash C/E), `octave: 4`, `hand: 'R'|'L'` | play the chord (all notes together) |
| `progression` | `chords: 'C F G7 C'`, `hand: 'L'|'R'` | play each chord in turn |
| `scale` | `key: 'C'`, `scale: 'major'|'natural minor'|'harmonic minor'|'melodic minor'|'major pentatonic'|'chromatic'`, `hand: 'R'|'L'`, `octaves: 1`, `start: 'C4'` | play up and down with correct fingering (app shows fingers) |
| `check` | `items: ['…','…']` | self-checklist (posture etc.); all must be ticked |
| `taal` | `name: 'keherwa'|'dadra'|'rupak'|'teentaal'|'bhajani'|'chaal'`, `bpm: 90` | rhythm machine plays the taal; student taps sam (beat 1) |
| `free` | `prompt: '…'`, `seconds: 60` | timed free play / improvisation / prayerful playing |

## Library songs you may reference (`song` / `listen` tasks)
Only these ids are guaranteed to exist:

| id | title | key, time | notes |
|---|---|---|---|
| `hallelujah-steps` | Hallelujah Steps (original) | C, 4/4 | RH C position C4–G4 only, steps |
| `praise-him-low` | Praise Him Low (original) | C, 4/4 | LH C position C3–G3 only |
| `amen` | Amen (plagal cadence) | C, 4/4 | 2 chords F → C |
| `joyful-joyful` | Joyful, Joyful, We Adore Thee (Hymn to Joy) | C, 4/4 | bars 1–8 stay in C position E4–G4 / C4–G4; bar 12 dips to G3 |
| `jesus-loves-me` | Jesus Loves Me | C, 4/4 | range C4–C5, needs one position shift |
| `morning-prayer` | Morning Prayer (original) | C, 4/4 | hands together in C position, alternating hands |
| `still-waters` | Still Waters — Psalm 23 (original) | C, 4/4 | legato melody, LH whole-note chords C F G |
| `psalm-150-march` | Psalm 150 March (original) | G, 4/4 | G position both hands, staccato vs legato |
| `glory-waltz` | Glory Waltz (original) | F, 3/4 | LH waltz pattern (bass–chord–chord) |
| `joy-opening` | Joy to the World — opening line | C, 2/4 | descending C major scale C5→C4 |
| `doxology` | Doxology (Old Hundredth melody) | G, 4/4 | |
| `amazing-grace` | Amazing Grace (New Britain) | G, 3/4 | |
| `silent-night` | Silent Night | C, 6/8 | |
| `old-hundredth-satb` | Old Hundredth — 4-part (J. S. Bach harmonization) | 4-part SATB | expert hymn playing |
| `ein-feste-burg-satb` | A Mighty Fortress — 4-part (Bach) | 4-part SATB | expert |
| `nun-danket-satb` | Now Thank We All Our God — 4-part (Bach) | 4-part SATB | expert |
| `yeshu-mera-charwaha` | Yeshu Mera Charwaha (Hindi, Psalm 23, original melody) | C, Keherwa 4/4 | |
| `yehova-naa-kaapari` | Yehovaa Naa Kaapari (Telugu, Psalm 23, original melody, Mohanam) | C, 4/4 | |
| `yehovanu-nanna-kurubanu` | Yehovanu Nanna Kurubanu (Kannada, Psalm 23, original melody) | C, 4/4 | |
| `yahowah-mera-ayali` | Yahowah Mera Ayali (Punjabi, Psalm 23, original melody, chaal rhythm) | C, 4/4 | |

Every library song can also be practised with auto-generated left-hand accompaniment levels
(1 root note, 2 root+fifth, 3 block chords, 4 broken chords, 5 full style) — you may tell the
student to open a song in the **Studio** and pick an accompaniment level.

## App features you may mention
Studio (song practice: wait mode, tempo slider, loop, hands separate, accompaniment levels,
transpose, falling-notes view, lyrics), Ear trainer, Rhythm trainer + taal machine, Note-reading
trainer, Chord & scale dictionary, Transposer with Indian white/black ("safed/kali") scale
names, Practice journal with timer and streak, Metronome. Progress earns "talents" (Matthew 25).

## Voice and values
Warm, encouraging, precise, reverent, never preachy or sentimental. Music is offered to God
(Colossians 3:23) and serves the congregation. Celebrate effort, not talent. Scripture quotes
must be exact KJV (or WEB) text with the reference. Never mention copyrighted modern songs as
material to play. Sentence-case titles.
