# S1E1 "Let There Be Light": delivery notes

**Files** (written to `studio/out/render/`, which is not committed because the files are too large for git):

| File | Use |
|---|---|
| `fin_<part>.mp4` | Masters, one per part, all at 1080p24. They join in the order given in `order.txt`. `final.py` rebuilds both copies below from them. |
| `S01E01_Let_There_Be_Light_1080p.mp4` | Upload copy. 1080p24, crf 21, 12 Mb/s cap. |
| `S01E01_Let_There_Be_Light_720p_review.mp4` | Review copy for phones and sharing. 720p, 3 Mb/s cap. |
| `S01E01_Let_There_Be_Light.en.srt` | Closed captions, English (in this folder). Upload them to YouTube as **English** subtitles. |
| `S01E01_Thumbnail_A_No_Sun.jpg` | Thumbnail, concept A from the brand kit (in this folder). |
| `S01E01_QC_Before_After.jpg` | The ten Act Three shots and Grace's scared face, before and after the last fix pass (in this folder). |

**Sound:** every part is matched to **-16 LUFS**, and the joined mix is peak-limited to **-1.9 dBFS**. Measured on the finished 1080p master (21:55): **-16.1 LUFS integrated, true peak -2.0 dBTP, loudness range 7.5 LU** (the master's audio got one extra oversampled limiter pass, because AAC encoding had pushed the true peak to -0.4 dBTP). This came after a check found the parts ranging from -26 LUFS (the main titles) to -14.7 LUFS, with peaks up to -0.2 dBFS. YouTube plays everything at about -14 LUFS, so the episode will sound even, with headroom to spare.

**Runtime:** 21:54. This is about two minutes over the 15–20 minute target. See "Trimming to 20:00" below.

---

## Chapters (paste into the YouTube description)

```
0:00 Cold open: the storm
1:01 Main titles
1:34 Episode 1: Let There Be Light
1:39 Act One: lights out
5:27 Into the Map
5:38 Act Two: before the first day
7:50 The Margins: meet the Ark Crew
9:19 The Light Lab + Selah Stop quiz
12:48 Act Three: the path home
15:39 Act Four: let there be light
18:40 The Scarlet Thread
19:47 Memory Meadow: the Genesis 1:1 song
20:44 The morning after
21:34 Memory verse + next time
```

---

## YouTube description (Made for Kids)

```
The lights go out in a thunderstorm, and Grace is scared of the dark. A glowing
scroll pulls the family into the Alpha & Omega Map, all the way back to the very
first words of the Bible: "In the beginning God created the heaven and the earth."

Join Grace, her puppy Truth, Blessing, Eternity, Mom and Dad, and Selah the lamb
as they watch God speak light into the darkness. Along the way they meet a
brand-new friend, build a light in the Light Lab, and learn the Memory Meadow song.

Bible passage: Genesis 1:1-5
Memory verse: "In the beginning God created the heaven and the earth." (Genesis 1:1, KJV)
Big idea: God's light is stronger than any darkness, and Jesus is the Light of the world (John 8:12).

Play along: every time Truth the puppy growls, someone is telling a lie. Count them!

Next time: Day Two, the waters above and the waters below. Read ahead with your
family: Genesis 1:6-8.

Scripture quotations are from the King James Version (public domain).

[chapters]

[credits: see below]
```

Mark the video **Made for Kids**. That turns off YouTube's end screens, cards and channel watermark. The episode already includes its own watermark and end slate, so nothing is lost.

---

## Basics checks done on this cut

| Check | Result |
|---|---|
| Loudness, part to part | Fixed. The titles were 10 dB quiet, and the song and cards 3–4 dB quiet. Every part now sits at -16 LUFS. |
| Peaks | Fixed. A limiter holds peaks at -1.9 dBFS, so nothing distorts after AAC or YouTube encoding. |
| Dead air (more than 1.2 s quieter than -42 dB) | One gap, found in Act Three: 4.9 s in Eternity's silent "he decides" beat. The beat stays, but now a low wind, his heartbeat, Truth's whimper and the hug fill it. The other two gaps are song and title tails, which is fine. |
| Black or near-black frames | None. The darkest moment averages 31/255 luma: dark, never black. |
| Every part's length matches its timeline | Yes, all 16 parts, to the frame. |
| Captions | 352 cues: speaker names when the speaker changes, at most two rows of 42 characters, `[Truth growls]` for every lie detected, and the song lyrics. |
| Thumbnail | It passes the 160-pixel test, it shows a true moment (Act Two, 1:09), and the brand corner sits bottom-left with the bottom-right left clear. |
| Single-frame glitches (a scan of every frame for luma spikes) | Three found and repaired in `final.py`. The cold open had a hand flash at frame 639 and a black two-thirds at 1016. Act Three's first frame was unfaded. |
| Shot by shot (387 shots on 13 contact sheets) | Ten shots were broken, and each was fixed in the scene code and re-rendered. See the list below. |
| Faces match the moment | One bug fixed. Act Three asked five times for a "scared" face that did not exist, so Grace wore a mild smile through her most frightening moments. Now she looks scared. Act Three re-rendered. |
| On-screen text fits | The BUSTED stamp clipped its long lie lines. It now wraps at the colon (Light Lab and Act Three). |

**The ten shots fixed in the shot-by-shot check**

The scene's cameras are placed automatically from where people stand when each shot begins. These ten broke because someone moved into the shot afterwards, or a creature stood between the camera and its subject.

| Where | What was wrong | Now |
|---|---|---|
| 2:19 Act One | Mom walked through Grace's close-up camera | An overhead of the prayer circle as Mom crosses |
| 4:15 and 4:25 Act One | Eternity's back filled two Map shots | The cameras swing 36° around the Map |
| 5:21 Act One | The camera sat inside Blessing's head | A placed camera |
| 5:25 Act One | "OPEN THE MAP!" was blocked | An overhead pushing down onto the Map |
| 14:05 Act Three | Eternity looks at the door, and the frame was only Drakon's legs | Over his shoulder: Drakon and the raptors stand between him and the glowing door |
| 14:07 Act Three | Pride's arm crossed Grace's face | Eternity's point of view, looking down at his scared little sister with Truth pressed to her |
| 14:38 Act Three | Drakon's "God" close-up showed only the underside of his snout | Low and in front, his gold eyes looking down at Grace, and at us |
| 15:54 Act Four | The camera for Grace's line sat inside Blessing in the heap | From Mom's side of the heap |
| 16:28 Act Four | A dark band from the bench shelf crossed Blessing's close-up | A camera placed beside the lamp |
| 18:33 Act Four | Dad's "Light. 1958." was all hair and ceiling | The map's view from inside the chest, up into his awed face |

Judged fine and kept: the lamp flickers at 0:48, the page flurry at 5:31, the wipe at 1:20, the white flash at the Lab door (9:23), the colour burst when the lamp lights (16:30), and the eye in the hedge at the end of the tag.

## The Waymarker cards (new in this cut)

These bumpers come from the "Pen and Flame" tavern-sign reference. The reference works because it is a real, crafted object hanging in its own world, with an iconic silhouette on top and a soft, out-of-focus background. Our version:

- **The board is a piece of the Map.** It is a carved wooden board between two scroll rollers. The letters are cut into the wood and gilded.
- **The Lamb stands over the sign** in iron, where the reference has its dragon. That is the series in one picture: the Lamb wins.
- **The scarlet thread** is wound round the right-hand chain. It is the series' running symbol.
- **The sign lives in each segment's own world.** It hangs in the Margins, the Light Lab or Memory Meadow, with a depth-of-field blur behind it, so it never looks like a flat graphic.
- **It moves like a kids' show.** The sign swings in on its chains, the rider board wobbles, the iron lamb hops with a "baa", a glint crosses the gold, and the kids shout the segment's name.

There are four cards:

| Card | Board | Rider board | Shout |
|---|---|---|---|
| Episode title | LET THERE BE LIGHT | EPISODE 1 · GENESIS 1:1-5 | "Episode one... Let there be light!" |
| The Margins | THE MARGINS | MEET THE ARK CREW | "The Margins!" |
| The Light Lab | THE LIGHT LAB | HOW DOES LIGHT WORK? | "The Light Lab!" |
| Memory Meadow | MEMORY MEADOW | SING IT: GENESIS 1:1 | "Memory Meadow!" |

The sign is one reusable 3D object (`studio/web/js/waymarker.js` with `episode/bumper.js`). A new segment card for any later episode needs only a few lines of code.

---

## Trimming to 20:00 (recommended before upload)

Cuts that keep the story and the teaching intact:

1. **Light Lab (3:29 now):** cut the "light is fast" globe beat (lines 122–124: the race round the globe, the sun's 8 minutes 20 seconds, the internet riding on light). That saves about 30 s. The candle box, the prism, Kami's colours and the quiz all stay.
2. **Light Lab:** shorten "what Truth sees" (lines 133–135). That saves about 15 s.
3. **Act One (3:48 now):** tighten the workbench scene after Dad goes next door. Keep Eternity taking the dead lamp to the bench, because Act Four pays it off. That saves about 30 s.
4. **The Margins (1:29 now):** merge two Ark Crew entrances (Joey's overshoot and Dusty refusing to move). That saves about 15 s.
5. **Act Three (2:51 now):** trim the run between "the ink spills" and Eternity stepping in front. That saves about 15 s.

Together these bring the runtime to about 20:00. Each cut is a few lines in the matching `studio/web/js/episode/s01e01_*.js` file, followed by a re-render of that part only. Once the real cast is recorded, recheck the runtime: child actors usually read slower than the placeholder voices.

---

## Before public release

1. **Voices are placeholders.** They are neural text-to-speech voices that lock timing and performance for the animators. Replace them with the cast's recorded lines from the recording script, `S01E01_Let_There_Be_Light_Recording_Script.md`. The timing sheet gives every line's start time.
2. **Replace or relicense eight share-alike sound effects.** These are CC BY-SA: rain_loop, thunder_crack, thunder_far, dog_bark, dog_bark2, spark_pop, whoosh and footsteps_wood. Putting a CC BY-SA sound into a video makes the video an adaptation, so either replace them with CC0 or licensed library sounds (recommended), or release the episode under CC BY-SA. Details are in `studio/audio/sfx/CREDITS.md`.
3. **Check the name and handle.** Clear the channel name, YouTube handle and trademark before upload (see `../series/BRAND_KIT.md`).

---

## Credits block (required attribution; paste into the description)

```
Sound effects via Wikimedia Commons:
- Dog growl: Faragó T, Pongrácz P, Miklósi Á, Huber L, Virányi Z, Range F (2010),
  PLoS ONE, doi:10.1371/journal.pone.0015175, CC BY 2.5
- Snare roll: Kevin MacLeod (incompetech.com), Licensed under Creative Commons:
  By Attribution 3.0
- Wind: luc de bruijn, CC BY 3.0
- Heartbeat: HerbertBoland, CC BY 3.0
- Rain, thunder, dog barks, spark, whoosh, footsteps: Shirleen.Kay, Jud McCranie,
  Amuzujoe, Amada44, Subhashish Panigrahi, Rushenb, Hippocampuz, CC BY-SA 3.0/4.0
  (delete this line once those sounds are replaced)
- Public-domain and CC0 sounds: PDSounds.org contributors, Knites, Darklanlan

Music and stingers:
- Original score rendered with the FluidR3_GM SoundFont by Frank Wen (MIT licence)
- Instrument samples from the FluidR3_GM SoundFont by Frank Wen
  (via gleitz/midi-js-soundfonts), CC BY 3.0
- "Amazing Grace" (public domain) piano arrangement rendered with Salamander Grand
  Piano V3 samples by Alexander Holm, CC BY 3.0

Scripture: King James Version (public domain).
```

The full source list is in `studio/audio/sfx/CREDITS.md` and `assets/CREDITS.md`.
