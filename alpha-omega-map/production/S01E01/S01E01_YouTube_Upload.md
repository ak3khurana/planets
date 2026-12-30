# S1 E1 "Let There Be Light": YouTube Upload Sheet

Everything to paste into YouTube Studio for Episode 1. The channel-wide plan (release days, testing, KPIs) is in
`../YOUTUBE_LAUNCH_STRATEGY.md`.

## Files

| What | File |
|---|---|
| Video (upload this) | `studio/out/render/S01E01_Let_There_Be_Light_1080p.mp4`: 1920×1080, 24 fps, H.264, AAC, loudness-matched |
| Review copy (not for upload) | `studio/out/render/S01E01_Let_There_Be_Light_720p_review.mp4` |
| Captions | `S01E01_Let_There_Be_Light.en.srt` (English, with speaker names, song lyrics and sound captions) |
| Thumbnail A (launch) | `S01E01_Thumbnail_A_No_Sun.jpg` |
| Thumbnail B (test, days 8–14) | `S01E01_Thumbnail_B_Dragon.jpg` |
| Shorts | `Shorts/` (five, with their own sheet in `Shorts/README.md`) |
| Church and family kit | `S01E01_Church_and_Family_Kit.md` |

**Runtime:** 20:58. That includes the 8-second "Today on the Map" teaser and the 16-second end slate.

## Title

```
Let There Be Light! | Genesis 1 Creation Story for Kids | Alpha & Omega Map S1 E1
```
(81 characters. A phone shows "Let There Be Light! | Genesis 1 Creation Story…")

**Reserve title** (try it only if the thumbnail test is finished and CTR is still under 4%, and never alongside a
thumbnail change):
```
A Dragon at the Window?! Let There Be Light | Genesis 1 for Kids | Alpha & Omega Map S1 E1
```

## Description

```
The night of Eternity's big invention, every light in the city goes out, and a dragon is watching at the window. 🐉💡 Grace, Blessing and Eternity open an ancient Map and fall right into the very first day of creation, where God speaks into the dark: "Let there be light!"

📖 Bible passage: Genesis 1:1–5 (KJV)
✨ Memory verse: "In the beginning God created the heaven and the earth." Genesis 1:1 (KJV)

🔬 In the Light Lab: why there is no such thing as a dark-bulb (bring in one tiny light and the dark has to move!), how light races around the Earth seven and a half times in ONE second, how Isaac Newton's prism makes a rainbow, how a chameleon changes color (and turns plaid!), and what colors a puppy can really see. Then play the Selah Stop quiz!

🐶 Count the lies! Every time Truth the puppy growls, someone just told a lie. How many did you count?

👨‍👩‍👧‍👦 Free church and family kit (lesson plan, questions for every age, experiments, coloring page): [KIT LINK]

CHAPTERS
0:00 Cold open: a dragon in the window?!
1:10 Main titles
1:21 Act One: lights out
5:03 Into the Map: before the first day
7:28 The Margins: meet the Ark Crew
8:52 The Light Lab + Selah Stop quiz
12:09 Act Three: the path home
14:58 Act Four: let there be light
17:51 The Scarlet Thread
18:56 Memory Meadow: the Genesis 1:1 song
19:53 The morning after
20:43 Memory verse + next time

EVERY VERSE IN THIS EPISODE (KJV)
Genesis 1:1–6 · Psalm 56:3 · Psalm 119:105 · Psalm 139:12 · Ecclesiastes 4:9 · John 1:5 · John 1:29 · John 8:12 · Romans 3:23 · Romans 10:13 · Galatians 5:22 · James 4:7 · 1 John 1:5 · Revelation 22:5 · Revelation 22:13

🗺️ The Alpha & Omega Map takes families through the whole Bible, Genesis 1:1 to Revelation 22:21, one adventure at a time. Scripture quotations are from the King James Version. Original music and story © The Alpha & Omega Map. For ages 4–12 and the grown-ups who love them. New episodes every Saturday.

#BibleStoriesForKids #KidsBibleStory #ChristianCartoon
```

**Chapters:** the times above are computed from the finished parts. After the final render, run
`python3 audio/chapters.py out/render/order_r3_e1.txt` from `studio/` and paste its output if any time differs.

## Tags

```
bible stories for kids, creation story for kids, genesis 1 for kids, let there be light, genesis 1:1, day one of creation, kids bible cartoon, christian cartoons for kids, bible cartoon, sunday school, children's church, bible for kids, memory verse song, genesis 1:1 song, science for kids, light for kids, prism rainbow, chameleon, homeschool bible, christian kids show, alpha and omega map, selah the lamb
```
(About 450 characters, under YouTube's 500.)

## Settings

| Setting | Value |
|---|---|
| Audience | **Yes, it's made for kids** |
| Age restriction | No |
| Category | Education |
| Language / caption certification | English / none needed |
| Subtitles | Upload `S01E01_Let_There_Be_Light.en.srt` → "With timing" |
| Altered or synthetic content | No (animated and clearly not real) |
| Paid promotion | No |
| Licence | Standard YouTube licence |
| Allow embedding | Yes |
| Playlist | "Season 1: In the Beginning", position 1 |
| Visibility | Scheduled: launch Saturday, 7:00 a.m. Eastern (Episode 2 at 8:00 a.m.) |

## Shorts schedule (week of launch)

| Day, 3:30 p.m. Eastern | Short |
|---|---|
| Monday | `S01E01_Short1_Dragon_in_the_Window.mp4`: "A Dragon in the Window?! Count the Lies!" |
| Tuesday | `S01E01_Short2_Light_Before_the_Sun.mp4`: "Light Before the Sun?! (Genesis 1:3)" |
| Wednesday | `S01E01_Short3_The_Chameleon_Turned_Plaid.mp4`: "This Chameleon Turned PLAID!" |
| Thursday | `S01E01_Short4_Not_the_Boss_of_the_Dark.mp4`: "She Told the Dragon NO!" |
| Friday | `S01E01_Short5_Genesis_1_1_Song.mp4`: "Genesis 1:1 Song for Kids" |

Titles, descriptions and fact checks are in `Shorts/README.md`. Every Short: Made for Kids, Education, and Related
video set to this episode, if Studio offers it.

## Before you press Schedule

- [ ] Watched the 1080p file end to end.
- [ ] Captions uploaded and spot-checked at 1:30, 9:00 and 19:00.
- [ ] Chapters show on the progress bar.
- [ ] Thumbnail A set; the 160 px check passed (`S01E01_Thumbnail_A_No_Sun_160.png`).
- [ ] KJV quotations checked: the full list is in `S01E01_Proofread_v2.md`, section 5.

## Thumbnail test (A-B-A, see the strategy, section 6)

| Window | Thumbnail | Impressions (browse + suggested) | CTR | Avg. view duration |
|---|---|---|---|---|
| Days 1–7 | A: NO SUN?! | | | |
| Days 8–14 | B: DRAGON | | | |
| Days 15–21 | A: NO SUN?! | | | |
| **Decision** | | | | |
