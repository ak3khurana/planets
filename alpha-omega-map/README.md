# The Alpha & Omega Map

*An original Bible-based animated family series, from Genesis 1:1 to Revelation 22:21.*

> "I am Alpha and Omega, the beginning and the end, the first and the last." — Revelation 22:13 (KJV)

A family of five (**Dad**, **Mom**, **Eternity** (14), **Blessing** (10), **Grace** (6) and her puppy **Truth**)
discovers Grandpa's living map of the whole Bible. **Selah the Lamb** guides them waypoint by waypoint through
2,500 episodes (50 seasons × 50 episodes) while **Drakon the Great Dragon** (Revelation 12:9) and his raptors
**Doubt**, **Fear** and **Pride** try to steal the Map. Every episode has Bible truth, real science, two
**Selah Stop** quizzes, a **Scarlet Thread** moment that points to Jesus, and a **Memory Verse** with Eb the elephant.

## What's here

| Path | What it is |
|---|---|
| `video/S1E1_Let_There_Be_Light.mp4` | **The finished pilot episode, 30:15**, 1280×720, with English subtitles (toggle them in your player) |
| `episodes/s01e01/script.py` | **Pilot, "Let There Be Light" (Genesis 1:1–5)**: the full ~30-minute screenplay, written in a small screenplay language that drives voices, animation and on-screen Scripture |
| `episodes/s01e01/SCRIPT.md` | The same pilot as a readable screenplay with timecodes |
| `docs/SERIES_BIBLE.md` | Characters, world, rules, format, theology and science guardrails, style guide, theme song |
| `docs/SEASON_MAP.md` | All 50 seasons (2,500 episodes) from Genesis 1:1 to Revelation 22:21 |
| `docs/SEASON_01_EPISODE_GUIDE.md` | All 50 episodes of Season 1 (Genesis 1–11) with hooks, twists, quizzes and memory verses |
| `engine/` | The production pipeline: voices, original music and sound effects, character art, scenes, renderer |
| `tools/kjv.py` | Exact King James Version lookup, used to check every quoted verse |
| `tools/screenplay.py` | Turns a compiled episode into `SCRIPT.md` |

## Build an episode

```bash
pip install skia-python edge-tts scipy numpy pillow   # plus ffmpeg and libEGL (apt: libegl1)
python3 build.py episodes/s01e01                       # voices -> timeline -> soundtrack -> 30-min MP4
python3 build.py episodes/s01e01 --stills 75 660 1466  # quick PNG previews at given seconds
```

Output: `build/S1E1/S1E1_Let_There_Be_Light.mp4` (1280×720, 24 fps, AAC audio, English soft subtitles).
The voices are cached in `build/tts/`, so rebuilding is fast after the first run.

## How it is made

- **Scripture:** narrated and on-screen verses are pulled word-for-word from the KJV (public domain) with
  `engine/bible.py`, and shown with karaoke-style highlighting. Biblical events follow the text; the family's
  adventure is the fictional frame story, and Drakon appears inside Bible events only where Scripture puts Satan.
- **Voices:** neural text-to-speech (edge-tts), a distinct voice for each character, with effects for Drakon,
  the raptors and Selah. Lip-sync is driven by each line's loudness.
- **Music & sound:** a fully original score (title theme, villain, wonder, lab, quiz, Scarlet Thread…) and all sound
  effects are synthesized in `engine/audio.py`, so there are no licensing issues.
- **Animation:** every character, background and effect is drawn in code with Skia (`engine/art.py`,
  `engine/render.py`): blinking, expressions, gestures, camera moves, lighting and darkness, quizzes, banners.

## Writing the next episode

Copy `episodes/s01e01/script.py`, then write the scenes with `scene()`, `say()`, `sfx()`, `set()`, `quiz()`,
`banner()` and `tag()` (see `engine/dsl.py`). Use `KJV("Genesis 1:6-8")` for every quote, and set `verse=` on a line
to put the verse on screen.

## Honest scope

The full series is 1,250 hours of animation. This repository has the complete plan for all 2,500 episodes, a
detailed Season 1 guide, and one fully produced 30-minute pilot made with a code-drawn, cartoon pipeline. A
broadcast-quality version (hand-animated or 3D, with professional voice actors) would use the same scripts,
characters and season plan with a human animation studio.
