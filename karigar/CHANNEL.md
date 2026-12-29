# कारीगर के खिलौने — *The Maker's Toys*

> **हम उसकी कारीगरी हैं।** — "We are His workmanship." (Ephesians 2:10)
> "मैं अद्भुत रीति से रचा गया हूँ।" — "I am fearfully and wonderfully made." (Psalm 139:14)

## Mission
Hindi story-songs for children aged 2 to 8. They are joyful, singable and well made, and they point to the Maker.
- The chief end of man is to glorify God and to enjoy Him forever.
- Every episode leaves a child **delighted** (enjoy) and **rooted** (glorify). One truth per song, never preached at: it is *shown* through the story and *sung* in the chorus.

## World
A village toy workshop in the Channapatna tradition: lacquered, lathe-turned wooden toys made by **दादा** (Dada), the old craftsman. The toys come alive at night.
The craft is the metaphor. Every toy is made with care and loved by its maker, so each one has worth because of *who made it*, not because of what it does.

| Character | Who | Voice / role |
|---|---|---|
| **चंदू** Chandu | wooden horse on wheels | bold, galloping, a little proud; learns humility and gratitude |
| **गोलू** Golu | round elephant, drum on his back | gentle and funny, says "धीरे भाई!"; the rhythm of the band |
| **मिट्ठू** Mitthu | green parrot | quick, repeats lines; the echo in call-and-response |
| **मुन्नी** Munni | peg doll with pigtails | kind and brave; the dance partner |
| **दादा** Dada | the maker | warm and few-worded; his lines carry the truth |

## Format (lessons taken from the best of the genre)
- **Songs of 3 to 4 minutes** are the core unit. Every 4 to 5 songs, they are stitched into a **15 to 20 minute compilation**.
- **Hook in the first 8 seconds**: music, a character and motion before any title.
- **Repetition with variation**: the chorus returns 4 times. Each time adds something: a new place, a new instrument, a key lift for the last chorus.
- **Call-and-response**: a character sings, the choir answers, and kids join in.
- **Karaoke lyrics**: the current word is highlighted in yellow. This teaches Devanagari reading.
- **A story arc inside the song**: a desire, a journey, a fall or moment of pride, the maker's love, then celebration.
- **Comedy and heart**: character bits like Golu's sweat or Mitthu's echoes keep the energy up. One quiet "heart" verse gives the song its meaning.
- **Sound effects in sync with the picture**: hooves, chimes, whooshes and fireworks. The music never stops dead.

## Watermark and branding
- **Mark**: a lathe-ring badge (red, yellow, green and blue lacquer rings) with **का** in the centre. The file is `channel/watermark_150.png` (150×150, transparent).
- **Placement**:
  - top-right corner, a 40 px safe margin at 1080p, about 72 px tall;
  - about 75% opacity, with the channel name beside it;
  - shown from the end of the title card until 1.5 s before the end card;
  - hidden on the title and end cards, where the full logo appears instead.
- **Why top-right**: the karaoke band is at the bottom. YouTube also places its own UI at the bottom-right.
- **End card**: the cast waves, then the logo, then "फिर मिलेंगे!", then the verse. Leave 20 s of end-screen space when the songs are compiled.

## Thumbnails (`thumbnail_*.jpg`, 1280×720)
1. **One hero, big and close**, mid-action, with a huge expressive face: open mouth, big eyes.
2. **A 2 to 4 word title** in the brand's Baloo 2 lettering, with a yellow-to-orange gradient, a thick brown outline and a slight tilt. Keep it in the top-left third.
3. **A red pill subtitle** under the title: a short Hindi phrase that kids and parents search for.
4. **Bright and warm**, with saturation and a soft vignette. There is no dark background, and no clutter.
5. **Badge in the bottom-right corner** for brand recall.
6. **It must read at phone size**. Check it at 320×180 before publishing.
7. **Make it from the same engine and characters as the video**. No bait: the thumbnail shows a real moment from the episode.

## Production standards
- **Song**: an original melody and lyrics. Covers only of public-domain or licensed songs.
  - The vocal is pitch-accurate, with a melodic, legato line.
  - Each character has a distinct timbre. A choir joins on the choruses.
- **Mix**: −14 LUFS integrated, true-peak ≤ −1 dBFS. The vocal sits 3 to 5 dB above the band. Sound effects stay under the vocal.
- **Picture**: 1080p, 30 or 60 fps, H.264 High, AAC at 192 kbps or more.
- **Review before release**: watch the full contact sheets, listen on phone speakers and on headphones, and check that every lyric is in sync.

## A legacy for decades to 1,000 years
Formats die and platforms fade. Truth sung well outlives them both. So:
- **Source in plain text, in git**:
  - lyrics and melodies (`music/songs.py`);
  - arrangements (`music/arrange.py`);
  - direction (`anim/video.js`);
  - sets and cast (`blender/*.py`).
  Anyone can re-render the whole channel from text.
- **Open formats**: WAV/FLAC stems, PNG plates and JSON anchors. Keep a printable score and lyric sheet for each song: paper lasts.
- **Archive copies**: a master in lossless FFV1/MKV plus FLAC. Keep mirrors in three places (git host, cloud cold storage, offline drive). Refresh every 5 years.
- **Many languages**: the music and picture are separate from the lyrics. That makes Marathi, Tamil, Bengali, Nepali and English dubs a lyrics-and-vocals job, not a re-animation.
- **Songs worth singing without the video**: a mother should be able to sing it at bedtime in 2080 with no screen at all. That is the real test.

## Episode log
| # | Title | Truth | Status |
|---|---|---|---|
| 1 | **टगडम-टगडम!** — चंदू, लकड़ी का घोड़ा | I am made with love; my worth comes from my Maker (Ps 139:14) | released v1 |
| 2 | गोलू का ढोल *(planned)* | Give thanks in everything: the drum of gratitude (1 Thess 5:18) | — |
| 3 | मिट्ठू की बात *(planned)* | Words that build up (Eph 4:29) | — |
| 4 | मुन्नी का दीया *(planned)* | Let your light shine (Matt 5:16) | — |
