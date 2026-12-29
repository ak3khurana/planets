# Lantern Harbor · *Pinch & Lumi*

**A musical, 3D-animated Bible series for children (and the grown-ups beside them), built on Matthew 5:13–16.**
*Every little light has a place to glow.*

A blurting glass salt shaker and a shy clay oil lamp live in a harbor town where every character is a light or a seasoning. Each episode runs 11–15 minutes and tells its story through 2–4 original songs. Captain Beacon, the lighthouse, paints a Bible story onto the fog with his beam. Five seasons, 50 episodes each, every one about God.

This folder replaces the earlier `salt-and-light/` 2D pilot with a new direction: songs first, 3D object characters, ≤15-minute episodes, and a plan for the channel, the brand and the long term.

## Read in this order

| | File | What's in it |
|---|---|---|
| 1 | [`episodes/s01e01-the-rumor-fog/script.md`](episodes/s01e01-the-rumor-fog/script.md) | **Start here.** The full musical script of Episode 1 (15:00), with songs, voice and animation direction. |
| 2 | [`01_CREATIVE_BIBLE.md`](01_CREATIVE_BIBLE.md) | The world, characters (with speaking and singing voices), format, story rules, music rules, look, theology guard-rails. |
| 3 | [`04_SEASON_PLAN.md`](04_SEASON_PLAN.md) and [`seasons/`](seasons/) | Five seasons: arcs, Bible spines, mysteries, and all 250 episodes. |
| 4 | [`02_CHANNEL_AND_BRAND.md`](02_CHANNEL_AND_BRAND.md) | Channel name, logo, watermark placement, thumbnail system, titles, platforms, languages. |
| 5 | [`03_THOUSAND_YEAR_PLAN.md`](03_THOUSAND_YEAR_PLAN.md) | How the work can serve God's glory for generations: ownership, songs given to the church, the archive. |
| 6 | [`05_PRODUCTION_PLAN.md`](05_PRODUCTION_PLAN.md) | An honest account of what's done, what isn't, and three ways to make the pilot. |

## What's here

```
songs/
  songbook.py            the five Episode 1 songs: melody, rhythm, lyrics, chords (single source of truth)
  build_songs.py         engraves lead sheets with LilyPond and renders the theme demo (MIDI -> FluidSynth -> MP3)
  out/                   lead sheets (PDF, PNG, .ly), theme song demo (MP3, MIDI), timing map
lookdev/
  harbor.py              the 3D harbor, Pinch, Lumi and Captain Beacon, built in code for Blender
  render_still.py        key art and thumbnail stills
  anim_title.py          the animated 31-second main title, choreographed to the music
  composite_title.py     adds sing-along lyrics, the watermark and the logo, and muxes the audio
  renders/               look-development stills
brand/
  make_brand.py          logo mark, lockups, watermark, placement guide, thumbnails
  logo-*.png/jpg, watermark*.png/jpg, thumbnails/
video/
  salt-and-light-song-video.mp4   the animated theme song (song-video version, with watermark)
```

## Rebuilding

Requirements: Blender 4.x, LilyPond 2.24, FluidSynth and the MuseScore General SoundFont, ffmpeg, Python 3 with `mido` and Pillow.

```sh
python3 songs/build_songs.py                                   # lead sheets + theme demo
blender -b --factory-startup -P lookdev/render_still.py -- hero renders/hero.png 1920 1080 48
blender -b --factory-startup -P lookdev/anim_title.py -- frames/ 1280 720 8   # ~763 frames; can run in parallel
python3 lookdev/composite_title.py frames/ video/salt-and-light-song-video.mp4
python3 brand/make_brand.py <a title frame.png> <stills dir>
```

## Status, honestly

This is a **development package**: the bible, scripts, songs, designs and plans that a studio, a funder or a platform needs before production starts. The 3D renders and the animated title prove the world, the characters and the light. They are not finished broadcast animation. Songs need real singers, and character acting needs animators. See [`05_PRODUCTION_PLAN.md`](05_PRODUCTION_PLAN.md).

Scripture quoted on screen and in memory songs is from the World English Bible (public domain).

*Soli Deo Gloria.*
