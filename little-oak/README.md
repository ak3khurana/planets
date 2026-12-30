# Little Oak
### 120 animated episodes teaching biblical financial literacy to children, teens & families
*Small seeds. Faithful hands. God gives the growth.*

> "Moreover it is required in stewards, that a man be found faithful." — 1 Corinthians 4:2

A complete, production-ready English script package for a 120-episode animated series of 10+ minutes per episode.
- **Episodes 1–100** teach the whole of financial literacy from a Christ-honoring, conservative, scholarly foundation: stewardship, money, work, budgeting, saving, banking, interest and compounding, debt, investing, entrepreneurship and business models, insurance, fraud, economics, and life planning.
- **Episodes 101–120** explore 20 careers in finance as callings to serve God and neighbor.

Every episode works on three levels at once: 🌱 **Sprouts** (4–7), 🌿 **Saplings** (8–12), and 🌳 **Oaks** (teens & adults).

---

## Start here
| If you want to... | Open |
|---|---|
| Understand the vision, world, and characters | [`bible/00_SERIES_BIBLE.md`](bible/00_SERIES_BIBLE.md) |
| See the quality bar | [`episodes/s01-whose-money-is-it/ep001-who-owns-the-garden.md`](episodes/s01-whose-money-is-it/ep001-who-owns-the-garden.md) |
| See every episode at a glance | [`EPISODE_INDEX.md`](EPISODE_INDEX.md) |
| See the full 120-episode plan | [`bible/04_CURRICULUM_MAP.md`](bible/04_CURRICULUM_MAP.md) |
| Learn the science behind the engagement | [`bible/01_SCIENCE_AND_CRAFT_PLAYBOOK.md`](bible/01_SCIENCE_AND_CRAFT_PLAYBOOK.md) |
| Check theology, worldview, and fact standards | [`bible/02_THEOLOGY_WORLDVIEW_AND_ACCURACY.md`](bible/02_THEOLOGY_WORLDVIEW_AND_ACCURACY.md) |
| Write or edit a script | [`bible/03_EPISODE_FORMAT_AND_SCRIPT_SPEC.md`](bible/03_EPISODE_FORMAT_AND_SCRIPT_SPEC.md) |
| Plan thumbnails, titles, growth, and YouTube compliance | [`bible/05_THUMBNAILS_TITLES_GROWTH_AND_COMPLIANCE.md`](bible/05_THUMBNAILS_TITLES_GROWTH_AND_COMPLIANCE.md) |
| Take it from scripts to videos to other languages | [`PRODUCTION_ROADMAP.md`](PRODUCTION_ROADMAP.md) |
| Use it at home | [`companion/STEWARDS_SEED_JOURNAL.md`](companion/STEWARDS_SEED_JOURNAL.md) |
| Upload to YouTube and grow the channel | [`launch/EP001_YOUTUBE_UPLOAD_KIT.md`](launch/EP001_YOUTUBE_UPLOAD_KIT.md), [`launch/YOUTUBE_CHANNEL_STRATEGY.md`](launch/YOUTUBE_CHANNEL_STRATEGY.md) |

## Folder map
```
little-oak/
├── README.md                  ← you are here
├── EPISODE_INDEX.md           ← every episode: title, big idea, verse, word count (generated)
├── PRODUCTION_ROADMAP.md      ← revision rounds, pipeline, release, localization, impact
├── bible/                     ← the six documents that keep 120 episodes consistent
├── episodes/sNN-*/epNNN-*.md  ← the 120 scripts, one folder per season
├── companion/                 ← Steward's Seed Journal (generated family workbook)
├── site/                      ← browsable website of the whole series (generated)
├── video/                     ← the animation pipeline; Episode 1 is produced (see video/README.md)
├── launch/                    ← YouTube upload kit for Episode 1 and the channel strategy
└── tools/
    ├── validate.py            ← checks every script against the format spec
    ├── build_site.py          ← regenerates site/ and EPISODE_INDEX.md
    └── build_journal.py       ← regenerates the Seed Journal
```

## Each script contains
1. **Episode Card:** big idea, KJV memory verse plus a kid-words version, virtue and biblical hero, learning objectives by tier, vocabulary, a "Wonder Fact" from creation, scholarly anchors, the learning-science techniques used, and spiral callbacks
2. **Thumbnail & Title Pack:** three A/B titles, two thumbnail concepts, the hook line, and the exact timecode where the thumbnail's promise is paid off
3. **Timecoded Script:** Cold Open → Title Sting → Act One → The Seed Lab → The Ring Window (Scripture) → Act Two → The Owl's Deep Dive (scholarly layer) → Steward Challenge → Seed Recap (retrieval quiz) → Memory Verse Song → Open Loop & Grown-ups' Moment
4. **Production Notes:** animation, music, pacing and accessibility, accuracy flags, localization
5. **Family Discussion Guide:** questions for each age, an activity, and a prayer
6. **Sources & Further Reading**

## Tools
```bash
python3 little-oak/tools/validate.py          # check all scripts
pip install markdown                              # once
python3 little-oak/tools/build_journal.py     # rebuild the family journal
python3 little-oak/tools/build_site.py        # rebuild the website and episode index
```

## Status
**Version 1: first complete English draft.** All 120 scripts are written and pass both checks:
- `tools/validate.py`: 120/120 pass, 195,855 spoken words in total. Every episode has all 11 segments and at least one source card.
- `tools/check_scripture.py`: 276 cited KJV quotations match. Another 359 uncited KJV-style quotes, plus every line spoken by a Bible figure, were found verbatim in the KJV.

**Round 2 fact-check (Dec 2026):** 302 factual claims were checked against sources. 234 were confirmed, 39 corrected, and 17 softened. Eight items still need a book, an official page, or a reviewer's sign-off. See [`FACT_CHECK_QUEUE.md`](FACT_CHECK_QUEUE.md) and the per-season reports in [`factcheck/`](factcheck/).

**Episode 1 finalized (Dec 2026, review round 2):** *Who Owns the Garden?* is animated end to end: 13:51 at 1080p24 with character voices, three songs, an original score, captions and chapters. Round 2 made these changes:
- the series was renamed **Little Oak**;
- Grandpa Moss got a new British voice;
- every text box now fits its words;
- Felix's neck was fixed;
- the main characters got simpler names (Sammy Sparrow, Felix Fox, Professor Hoot).

**Episode 1, review round 3 (Dec 2026):** every video file (the episode and all five Shorts) now carries a **Virtue Valley** watermark. The memory-verse song was rewritten to be far more melodious: a new hymn-like tune with harmony in F major, a warm band arrangement (guitar, harp, strings, choir "oohs", flute and glockenspiel), and a re-engineered singing voice that sings each syllable cleanly in tune. The characters' mouths now follow the singing, and the karaoke line lights each word as it is sung.

Launch assets come with it: five thumbnails, five vertical teaser Shorts, an upload kit and a channel strategy (see [`launch/`](launch/)). Every part is generated from code in [`video/`](video/), and [`video/README.md`](video/README.md) explains how to rebuild it. The quality checks are in [`video/ep001/QA.md`](video/ep001/QA.md). The voices are synthetic text-to-speech, and the songs are those voices re-pitched onto the melodies. A human cast and composer would replace both before public release.

Before animation, the scripts go through expert review (theology, finance, child development), table reads, and kid testing. See [`PRODUCTION_ROADMAP.md`](PRODUCTION_ROADMAP.md). Items tagged `[VERIFY AT PRODUCTION]` must be re-checked at recording time, and items tagged `[LOCALIZE]` must be adapted for each language and region.

*This series is educational. It is not individual financial, tax, legal, or insurance advice.*

*Soli Deo Gloria.*
