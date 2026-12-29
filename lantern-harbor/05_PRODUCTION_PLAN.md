# Lantern Harbor: Production Plan

## 1. Where things honestly stand

**What exists now, made in this workspace:**

| Done | Where |
|---|---|
| The concept, world, characters and story rules | `01_CREATIVE_BIBLE.md` |
| The channel name, logo direction, watermark and thumbnail system | `02_CHANNEL_AND_BRAND.md`, `brand/` |
| The thousand-year plan | `03_THOUSAND_YEAR_PLAN.md` |
| Five seasons, with arcs and 50-episode slates | `04_SEASON_PLAN.md`, `seasons/` |
| Episode 1's full musical script (15:00) | `episodes/s01e01-the-rumor-fog/script.md` |
| Five original songs as engraved lead sheets (PDF/PNG) and LilyPond source | `songs/out/`, `songs/songbook.py` |
| An instrumental demo of the theme song (full and TV edit) | `songs/out/salt-and-light-*.mp3` |
| A 3D harbor world, three characters, and an animated 31-second title sequence | `lookdev/` |

**What this is:** a professional development package, the materials a studio, a funder or a streaming platform asks to see before green-lighting a series: bible, scripts, songs, look development, plan.

**What this is not:** finished Disney-level animation. To be direct:
- Character animation at that level is done by skilled human animators working shot by shot, over months, with powerful render machines. Writing code that moves models gives stiff, limited motion. The look-dev here shows the world, the characters and the light, but the acting and the polish need animators.
- **Singing needs real singers.** Synthetic singing voices are not good enough for a musical, and I cannot hear audio, so I can't judge or direct a vocal performance by ear. The demo tracks carry the melody on instruments and choir pads.
- Voice acting needs actors, especially for the reprises, which must sound fragile and true.

The good news: every hour spent on story, songs and design before animation saves ten hours of animation. The expensive part should start only when the story is right, and the story is now ready to test.

---

## 2. Three ways to make the pilot

Cost figures are rough planning ranges from public sources, not quotes. Get three real quotes before committing.

### Route A: Hire a small animation studio (recommended for the pilot)
- A studio with 3D children's-series experience produces *The Rumor Fog* from the script, songs and designs here.
- **Real singers and voice actors** are recorded first; animation follows the voice performance (that is how studio animation is done).
- **Indicative cost:** published estimates for broadcast animated series run from about $150,000 to $300,000 for a full TV episode, and much more for premium 3D. A 15-minute pilot by a smaller studio, outside the US or Europe, can come in lower. A song-led series can also cut costs by re-using sets and characters.
- **Time:** about 4–8 months for a first episode, including design, rigging, animatic, animation and sound.
- **Best for:** reaching the quality bar the show is aiming for. Also the strongest pitch for Angel Studios, Christian streamers and donors.

### Route B: An open-source in-house studio (Blender)
- A small team (character modeller/rigger, two or three animators, a lighting/compositing artist) works in Blender, building on the harbor and characters already modelled here.
- **I keep doing:** writing, song composition and lead sheets, story layout, camera blocking, render setup, translation preparation, and production documents.
- **Cost:** mostly salaries or freelance fees, plus cloud GPU rendering.
- **Best for:** owning every file and keeping the thousand-year archive fully open.

### Route C: AI-assisted video generation
- Generate shots with a video model (for example Google's Veo family, available through an API), using the character renders here as reference images. Generate music demos with an AI music model and replace the vocals with real singers.
- **Indicative cost:** video models bill per second of finished output, roughly $0.05–$0.60 per second depending on the model and resolution at the time of writing. Expect to generate many takes per usable shot, so budget several thousand dollars of generation per 15-minute episode, plus an editor's time.
- **Risks:**
  - **Character consistency:** the same character can look different from shot to shot.
  - **Copyright:** purely AI-generated footage currently can't be copyrighted in the US, which conflicts with the thousand-year ownership plan unless humans author and substantially edit the work.
  - **Control:** it's hard to get exact acting, timing and choreography for songs.
  - **Disclosure:** each platform has its own rules for labelling AI content.
- **Best for:** fast animatics and pitch trailers. **Not recommended** as the main method for the series.

### Recommendation
1. **Now:** record the five songs with real singers and a small band (session singers can be hired by the song). The songs are the product, and they're ready.
2. **Next:** make a **full animatic** of *The Rumor Fog*: storyboard frames timed to the recorded songs and scratch voices. This is cheap and shows whether the story works. I can build much of it here.
3. **Then:** take the animatic, songs and this package to studios for quotes, and to funders (Angel Studios' Guild, Christian foundations, church partners, crowdfunding).
4. **Produce the pilot with Route A,** using Route B's open files so the archive stays open.

---

## 3. Pipeline (for any route)

| Step | Output | Owner |
|---|---|---|
| 1. Script | Locked script with song placements | Writer + theologian + child-development review |
| 2. Songs | Lead sheets, then demo, then final recording with real singers | Composer, music director, vocalists |
| 3. Voice record | All dialogue, recorded to picture-free script | Voice director + actors |
| 4. Storyboard + animatic | Every shot drawn, timed to the real audio | Story artists |
| 5. Design + build | Final character models and rigs (facial controls for singing), sets, props | Modellers, riggers |
| 6. Layout | Cameras and blocking for every shot | Layout artist (I can pre-build these in Blender) |
| 7. Animation | Character acting, lip-sync, song choreography | Animators |
| 8. Lighting + render | Final images | Lighting artists, render farm |
| 9. Compositing | Story Light painted style, Zip's chalk, fog letters, watermark, lyrics | Compositor |
| 10. Sound + mix | Effects, score, final mix at streaming loudness (-14 to -16 LUFS) | Sound designer, mixer |
| 11. Masters | With and without watermark; with and without burned-in lyrics; stems | Post-production |
| 12. Localisation | Dubs, re-written song lyrics, subtitles | Native-language teams |

---

## 4. What I can build next, in this workspace

- **The Episode 1 animatic:** every shot blocked in the 3D harbor, rendered as quick frames, cut to the songs and scratch dialogue, so the whole 15 minutes can be watched and judged before any expensive animation.
- **Scripts for episodes 2–10**, in the same musical format.
- **More songs and lead sheets:** the full Season 1 songbook.
- **Character turnarounds and expression sheets** for the studio.
- **Pitch deck** for funders and studios.
- **The church curriculum** for Episode 1: lesson plan, discussion questions, activity sheet.

---

## 5. Checks before anything is released

- A theologian reviews every script and every lyric.
- A child-development specialist reviews every script; subject experts review the sensitive seasons (cultural consultants for Season 2, medical for Season 3, addiction recovery for Season 4, environmental science for Season 5).
- Every Scripture quotation is checked word for word against the source translation.
- Every Zip's Spark fact is checked by a scientist.
- A trademark search on the names, and a music clearance check that every melody is original.
- COPPA and Made-for-Kids compliance on every platform.
