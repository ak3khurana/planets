# The Alpha & Omega Map: Production Package

Everything a studio, voice director, composer and church partner needs to make and use **Season 1, Episode 1, "Let There Be Light"** (Genesis 1:1–5, about 17 minutes). The final pictures, voices and music are made by human artists, actors and musicians.

## Start here

| If you are... | Read |
|---|---|
| **The producer** | `PRODUCTION_GUIDE.md`, then everything else |
| **The director or storyboard artist** | `S01E01/S01E01_Let_There_Be_Light.pdf` (the script) and `S01E01/S01E01_Shot_List.md` |
| **A designer or modeler** | `series/DESIGN_BRIEFS.md` and `series/BRAND_KIT.md` |
| **The voice director or casting** | `series/CASTING.md` and `S01E01/S01E01_Let_There_Be_Light_Recording_Script.md` |
| **The composer** | `series/music/MUSIC_BRIEF.md`, plus the lead sheets and demos in that folder |
| **The editor** | `S01E01/S01E01_Let_There_Be_Light_Timing.md` and the shot list |
| **A pastor or teacher** | `S01E01/S01E01_Church_and_Family_Kit.md` |

`Production_Package.pdf` holds all the documents above, except the script, in one file to send to studios.

## What's in the folders

```
production/
├── README.md                     this page
├── PRODUCTION_GUIDE.md           order of work, faith-review gates, hiring a studio, specs, rights, YouTube, archive
├── Production_Package.pdf        all the briefs in one PDF, for sending
├── S01E01/
│   ├── S01E01_Let_There_Be_Light.fountain   the script: plain-text master copy (fountain.io)
│   ├── S01E01_Let_There_Be_Light.pdf        the script, industry format (34 pages)
│   ├── ..._Recording_Script.md / .csv       every spoken line, numbered, grouped by actor
│   ├── ..._Timing.md / .csv                 measured length of every line; section running times
│   ├── ..._Stats.md                         lines and words per character
│   ├── S01E01_Shot_List.md                  189 shots with sizes, action and seconds
│   └── S01E01_Church_and_Family_Kit.md      45-minute lesson, Lie Detector game, experiments, parent note
├── series/
│   ├── DESIGN_BRIEFS.md          look, lighting rules, color script, characters, props, sets
│   ├── CASTING.md                roles, voices, doubling plan, audition sides
│   ├── BRAND_KIT.md              name, logo brief, colors, fonts, watermark, end slate, thumbnails
│   └── music/                    theme and memory-verse songs: lead sheets (PDF), MIDI, demos, music brief
└── tools/
    ├── fountain_tools.py         script → PDF, recording script, stats
    ├── scratch_timing.py         measures every line's length (planning only)
    ├── build_package_pdf.py      the briefs → Production_Package.pdf
    └── fonts/                    Courier Prime (SIL Open Font License)
```

To rebuild the script documents after editing the `.fountain` file:

```
python3 tools/fountain_tools.py S01E01/S01E01_Let_There_Be_Light.fountain S01E01
python3 tools/scratch_timing.py S01E01/S01E01_Let_There_Be_Light.fountain S01E01
python3 tools/build_package_pdf.py
```

## How this episode changed from the Season 1 Episode Guide, and why

The guide (`docs/SEASON_01_EPISODE_GUIDE.md`) was written for a 30-minute pilot. This script replaces it for Episode 1.

| Change | Why |
|---|---|
| **Cut to about 17 minutes**, and one Selah Stop instead of two | The new length target is 15–20 minutes |
| **The cold open is now bright** (the lamp's countdown, rainbow and failure, then the whole city going dark), not a black screen with a voice | The pilot's dark opening was the first thing that failed. The hook now lands in 5 seconds. |
| **Drakon no longer grabs the Map inside Genesis 1,** and Grace's prayer no longer comes right before "Let there be light" | Children must never think a child's prayer caused creation, or that Satan was at work inside Day One. The kids witness Genesis 1:1–5 exactly as written. Drakon stays in the family's world and in the Map's Margins, where he "can't touch what God did; all he can do is lie about it." |
| **Grace speaks Psalm 139:12 and Genesis 1:5 at the climax** instead of Genesis 1:3 | Her verses are planted earlier (Psalm 56:3 from Mom; Psalm 139:12 from Selah) and pay off. God named the night, so He is its boss. Nobody "speaks light into being" except God. |
| **Four lies busted, with a scoreboard** | It makes the Lie Detector a game children play along with, and gives depth on how lies work. |
| **The power comes back in the morning,** by the repair crews, not straight after the prayer | Prayer isn't a light switch. The prayer thanks God; the morning brings the repair crews. |
| **Dad recognizes Grandpa's handwriting in the margin** | It launches Series Mystery #2 without answering it. |
| **Memory verse stays Genesis 1:1** (as in the guide) | The first verse of the Bible is the first memory verse of the series. |

## What is *not* in this package

- **Finished art, animation, voices or music.** Those are made by the people this package is for.
- **An animatic.** The storyboard artists draw it from the shot list after the actors record, which is the normal order. A reel made from code-drawn pictures and computer voices would mislead the team about the look and sound of the show.
- **Prices.** Ask three studios for quotes with this package (see `PRODUCTION_GUIDE.md`).

The earlier pilot video (`video/S1E1_Let_There_Be_Light.mp4`) and the code-drawn engine are superseded. They are kept only as a record.
