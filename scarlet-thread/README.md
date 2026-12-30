# The Scarlet Thread

A story Bible and video series for children: one thread through all 144 stories, from Genesis to Revelation. It is **gold** in Eden, **scarlet** from the Fall to the cross, and **gold** again when all things are made new.

This folder holds the plan and a complete pilot of **Story 1 · In the Beginning** (Genesis 1:1–2:3): the chapter, ten original illustrations, and a narrated, animated episode.

| Start here | What it is |
|---|---|
| [`series-bible.md`](series-bible.md) | The whole plan: vision, doctrine and guardrails, the thread rules, chapter anatomy, art direction (including what we learned from the reference spreads), video format, YouTube, roadmap, review checklist, and decisions to make |
| [`scope-and-sequence.md`](scope-and-sequence.md) | All 144 stories in 12 movements, with passages and each story's line to Christ (generated from `series/sequence.json`) |
| [`stories/001-in-the-beginning.md`](stories/001-in-the-beginning.md) | The finished pilot chapter: Before We Read, the story, Look Closely, Follow the Thread, Treasure Words, Wonder & Talk, Pray, Deeper Roots |
| `art/001/*.svg`, `art/001/png/` | The ten scene masters (layered vector) and their 1920×1080 stills |
| `video/out/` | Captions (`.srt`). The episode MP4s are written here by the pipeline and kept out of git for size: a 1080p master and a 95 MB 1080p cut, plus the 720p cut used by the page |
| `video/001-youtube.md` | The upload title, description, chapters, tags, and three Shorts ideas |
| `site/index.html` | The presentation page (also on claude.ai as a private page) |

## The pipeline (all open source, all scriptable)

```bash
# 1. Draw: each scene is a Python generator using the shared kit (art/svgkit.py)
python3 art/scenes/s01_light.py                     # writes art/001/s01-light.svg

# 2. Render stills for the book/web, and depth layers for the film
node art/render.mjs still  art/001/png      art/001/s0*.svg
node art/render.mjs layers art/build/001    art/001/s0*.svg

# 3. Voice (scratch), captions and shot timeline from the script
cd video && python3 narrate.py 001-script.json build/001

# 4. Original temp score, ducked under the voice, then the final mix
python3 music.py build/001

# 5. Composite and encode (2.5D camera, thread draw-on, verses, cards)
node render-video.mjs build/001 out/001-in-the-beginning.mp4 --workers 3
node render-video.mjs build/001 /tmp/check --snap 15,77,333    # review stills

# 6. Rebuild the page
python3 site/build_site.py
```

Requirements: Python 3 with `numpy scipy edge-tts markdown`, Node 18+ with Playwright/Chromium, and ffmpeg. Fonts (Fraunces and Literata, SIL Open Font License) are in `video/fonts/`.

**What is temporary in the pilot.** The narration is a synthetic *scratch* voice, used only to time the animatic. The score is generated as a temp track. The illustrations are style frames. For release: a human narrator records the script (timings and captions follow the new audio automatically), a composer scores each movement, and commissioned illustrators paint the final layered masters to the rules in `series-bible.md` §6.

Scripture quotations are from the Berean Standard Bible (BSB), public domain.
