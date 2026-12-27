# Skillful Praise: a drum course for the RockJam RJTTED02

A complete course for the RockJam RJTTED02 tabletop electronic drum kit. It takes a learner from their first stroke to expert playing in church, in concert, at home and on other occasions. It is written for a conservative Christian setting. Scripture is quoted from the King James Version. Throughout, the course teaches humility, service and respect for church leadership and convictions about drums in worship.

## What is here

| File | What it is |
|---|---|
| `dist/Skillful-Praise-RJTTED02-Drum-Course.pdf` | The course book, 141 pages, ready to print. It has bookmarks, a contents page with page numbers, notation for every exercise, and the workbook pages. |
| `dist/Skillful-Praise-RJTTED02-Drum-Course.docx` | The same book as an editable Word file, with native headings, lists, tables, checklists and fill-in workbook tables. |
| `dist/Skillful-Praise-App.html` | The web app in a single file. Copy it to any computer, tablet or phone and open it in a browser. |
| `app/` | The web app as separate source files (`index.html`, `style.css`, `js/`). |
| `tools/` | Scripts that rebuild the book, the Word file and the single-file app from the shared content. |

## The course

- **An introduction and 28 chapters in seven parts, arranged as six levels.** Level 0 is orientation, Levels 1 to 4 run from beginner to advanced, and Level 5 covers mastery and ministry. Each chapter has exercises, practice tips and a mastery checklist.
- **110 exercises in standard drum notation**, each with counting, sticking and a tempo range. Every exercise has an ID such as `L2-08`, and the same ID opens it in the app.
- **Rudiments.** All 40 Percussive Arts Society rudiments are listed, and 31 are written out.
- **Topics covered:**
  - grooves for worship
  - 3/4, 6/8, 9/8 and 12/8 hymn feels
  - styles
  - fills and phrasing
  - odd meters
  - linear playing
  - polyrhythm
  - time feel
  - charts and cues
  - playing with others
  - serving the congregation
  - seasons and special services
  - concerts
  - home and family
  - MIDI and recording
  - moving to a full kit
  - teaching and leading
- **Appendices:**
  - pattern index
  - rudiments
  - a tempo-and-feel reference for 28 public-domain hymns
  - hand signals
  - troubleshooting
  - glossary
  - a 52-week roadmap
  - level exams
  - workbook pages
  - Scripture for the musician

## The web app

Open `app/index.html` or `dist/Skillful-Praise-App.html` in Chrome, Edge, Firefox or Safari.

- **Course.** Every chapter, with playable exercises and a checklist that saves your progress.
- **Player.** Notation or grid view with a moving cursor. You can change the tempo, use a count-in, mute the parts you play yourself, and use a tempo ladder.
- **Metronome.** Simple, compound and odd meters, subdivisions, a gap click, a speed trainer, tap tempo and presets.
- **Rudiment trainer.** Plays right-hand notes in the right ear and left-hand notes in the left, and has a slow–fast–slow mode.
- **Kit & MIDI.** Tap the drawn kit, or play it from the keyboard (U, F, J, K, L, Space, V). Connect the RJTTED02 by USB MIDI in Chrome or Edge. You can learn MIDI notes from your pads and edit the pad layout.
- **Pad finder** (on the Kit & MIDI page). Works out which pad makes which sound on your own unit, so the player does not need to know drum names. A pad glows on the drawing and you hit that pad on your kit, then each pedal. The app identifies each sound in one of two ways:
  - **USB cable:** exactly, from the General MIDI note the pad sends.
  - **Listening:** through the microphone, by comparing brightness, ring length and pitch across the five pads.

  It also notices swapped pedals. Every drawing and lesson in the app then shows your own layout.
- **Timing lab.** Measures how early or late each stroke lands, in milliseconds. It shows an average, a spread, a histogram and a score, and can be calibrated.
- **Practice plan.** Builds a timed daily session for your level and goal: balanced, technique, a service or a concert.
- **Journal.** Logs minutes, focus, tempos, notes and prayer, and shows your streak and a 30-day chart. Backups can be downloaded, copied or restored.
- **Service planner.** For each song: meter, BPM, feel, a dynamic plan and the ending. It plays a count-in, opens the feel in the Player, and copies or prints the set list.
- **Quiz.** 40 questions, plus notation-reading questions that are generated fresh each time.
- **Reference.** Controls, connections, drum key, hymn tempos, occasions, rudiments, hand signals, troubleshooting, glossary and Scripture.

Progress, journal and plans are stored in that browser only. Use **Journal → Download backup** or **Copy backup** to keep a copy or move to another device.

Web MIDI and the microphone work in Chrome and Edge when the app file is opened directly. Embedded previews may block them.

## A note on the device

The course assumes the RJTTED02's published feature set:

- five velocity-sensitive pads. The maker's guide numbers them 1 open/close hi-hat, 2 snare, 3 low tom, 4 crash, 5 mid tom.
- a bass-drum (kick) pedal and an open/close hi-hat pedal. The hi-hat pad plays open unless the hi-hat pedal is pressed.
- 12 kits and 10 demo songs
- metronome, record and playback
- headphone output, AUX input, wired MIDI over the included USB-C cable, and wireless MIDI (it appears as "RockJam BT MIDI")
- a rechargeable battery

The text sources consulted do not say where each numbered pad sits on the unit. So the book draws the pads by position (upper left, centre and so on) and does not guess the sounds. The app's Pad finder reads the layout from your own kit. Button names can also vary between production runs; Chapter 2 shows how to check them. Keep the guide that came in the box.

RockJam is a trademark of its owner. This independent course is not affiliated with or endorsed by the manufacturer.

## Rebuilding

You need Node 18 or later, Playwright with Chromium, the `docx` npm package, and Python 3 with `pypdf`.

```bash
node tools/build-book.mjs     # PDF (also writes the cover used by the Word file)
node tools/build-docx.mjs     # Word
node tools/build-single.mjs   # one-file web app
```

All three read the same content, in `app/js/course-*.js`, `data-*.js` and `figures.js`. Change the text once and rebuild.

## Licences

- **Fonts in `book/fonts`:** Barlow, Barlow Condensed and Source Serif 4, from Google Fonts, under the SIL Open Font License 1.1.
- **Scripture:** King James Version.
- **Hymns:** public domain; only titles and tune names are given.
