# Brand Kit: The Alpha & Omega Map

For the logo designer, the motion-graphics artist and whoever uploads to the channel.

## Name

- **Channel and series:** The Alpha & Omega Map
- **Handle:** @AlphaOmegaMap
- **Tagline:** *Genesis to Revelation. Follow the Light.*
- **What kids call it:** "the Map"

Check the YouTube handle, web domain and trademark (US and UK) before anything is printed. Fallback names: *Scarlet Thread Kids* or *Selah Kids*.

## Logo brief (for a professional designer)

**The idea:** a rolled scroll. The **Α** sits on the left roller and the **Ω** on the right. A single **scarlet thread** runs between them, and where it crosses the centre it forms a small, quiet cross. Beneath it is the wordmark "THE ALPHA & OMEGA MAP".

**Deliver:**
1. **Full logo:** scroll, letters and wordmark. For title cards and the channel banner.
2. **Monogram:** Α–scroll–Ω, no words. For the watermark, the channel icon and app icons. It must read at **32 pixels**.
3. **One-color versions:** white, and dark navy.
4. **Animated logo sting:** about 3 seconds; the scroll unrolls and the thread draws itself across. For the end of the title sequence and the end slate.

**Avoid:** clip-art crosses, glowing-halo clichés, and anything that resembles another ministry's or channel's mark.

## Colors

| Name | Hex | Use |
|---|---|---|
| Map Gold | `#E8C56A` | The scroll, highlights, buttons |
| Parchment | `#F3E3BD` | Backgrounds, cards |
| Scarlet Thread | `#C0161D` | The thread, the BUSTED stamp, accents |
| Night Blue | `#1D1B3A` | Text, outlines, dark backgrounds |
| Light Gold | `#FFCF3F` | Big titles, numbers |
| Sky | `#7EC8F2` | Friendly backgrounds |
| Truth Red | `#E8343B` | LIE DETECTED only |
| Busted Green | `#1F9D55` | BUSTED and correct answers only |

## Typography

All are free for commercial use under the Open Font License (from Google Fonts), so the brand never depends on a paid license.

| Font | Use |
|---|---|
| **Luckiest Guy** | Big fun titles, stamps (LIE DETECTED, BUSTED), scoreboard, quiz header |
| **Fredoka** | Everyday on-screen text, fact cards, quiz answers |
| **Lora** (semibold) | **Scripture only**: verse cards and the memory verse. Scripture always looks different from everything else. |
| **Baloo 2** | Labels, small caps, references |

The font files are in `alpha-omega-map/assets/fonts/` in the repository.

## Watermark (burned into every video)

A Bible channel for children must be marked **"Made for Kids"** on YouTube. That switches off YouTube's own channel-watermark feature, end screens and cards, so the mark has to be part of the video itself.

| Setting | Value |
|---|---|
| Mark | The monogram (no words) |
| Position | Top-right corner, inset 4% of frame width from the top and right edges |
| Size | 6% of frame height (65 px on a 1080p master; 130 px on 4K) |
| Look | White with a soft drop shadow, at 65% opacity |
| Hidden during | The title sequence (the full logo is on screen) and the end slate |
| Never over | A face, a verse card or a quiz answer. Layouts keep the top-right zone clear. |

## End slate (burned in, 16–20 seconds)

1. The memory verse card (Lora on parchment) and the reference (first 5 s).
2. "Next time on the Map..." with about 8 seconds of the next episode's own footage playing in the card's window, or an illustration when that episode isn't animated yet.
3. The full logo with the tagline, the take-home mission and the Map Clue, over the theme chorus instrumental.

## Thumbnails

**Specs:** 1280×720 pixels, JPG or PNG, under 2 MB.

**The six rules:**
1. **One hero face,** with one big, honest emotion (awe, surprise, courage), filling at least a third of the frame height.
2. **One impossible image** from the episode.
3. **One sign of the stakes** (Drakon's eye, the closing door, a storm).
4. **Three words at most,** in Luckiest Guy with a thick Night Blue outline. The picture must work for children who can't read yet.
5. **Brand corner:** a gold Map-edge in the bottom-left corner holding the episode number on a tiny scroll ("1"). Keep the bottom-right clear, because YouTube puts the video length there.
6. **It must be true.** Everything in a thumbnail really happens in the episode. A show about a puppy who growls at lies can't use a thumbnail that lies.

**Test:** shrink it to 160 pixels wide. A 5-year-old should still be able to say what's happening.

### Episode 1 thumbnail concepts

A ("NO SUN?!") and B ("DRAGON?!") are made; Episode 2 has "100 ELEPHANTS?!" and "RAINING INSIDE?!". YouTube's Test & Compare doesn't run on Made-for-Kids videos, so the two are tested by hand, A-B-A over three weeks (`YOUTUBE_LAUNCH_STRATEGY.md`, section 6).

| | Layout | Words |
|---|---|---|
| **A: "No sun?!"** | Grace's face (right third), lit gold from the front, mouth open in awe. Behind her (left two-thirds), a world flooding with sourceless golden light over a liquid-gold ocean. No sun anywhere. | NO SUN?! |
| **B: "Did I break it?"** | Eternity (left half) holding the sparking, smoking Sunrise Lamp, eyes wide. Through the window behind him, the city goes dark in a row of dominoes. | DID I BREAK IT? |
| **C: "Lie detected"** | Truth the puppy (bottom left), ears flat and growling. Filling the right half, one huge acid-gold eye in a rain-streaked window. The red LIE DETECTED stamp, tilted. | LIE DETECTED |

## Titles and descriptions

- **Title pattern:** `Let There Be Light! | Genesis 1 Creation Story for Kids | Alpha & Omega Map S1 E1`. The words parents search for go in the first 45 characters, because that's what a phone shows; the show name goes last.
- **Description:** start with a one-sentence hook, then list the memory verse (KJV), the Bible passage, the science topics, the free church and family kit link, and the music credits.
- **Chapters** (timestamps in the description help parents and teachers): generated from the finished cut by `studio/audio/chapters.py`. The ready-to-paste titles, descriptions, tags and chapters for each episode are in `S01E0x/S01E0x_YouTube_Upload.md`.
