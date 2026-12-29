# Lantern Harbor: Channel and Brand

## 1. Names

| Layer | Name | Why |
|---|---|---|
| **Channel / studio / foundation** | **Lantern Harbor** | A harbor is a safe place, and a lantern shows the way home. The name holds the whole mission (Matthew 5:15–16) without sounding like a church notice-board. It's timeless (no tech, no slang), easy to say in any accent, and it translates cleanly (*Puerto de Faroles*, *Porto das Lanternas*, *दीपों का बंदरगाह*). |
| **Flagship series** | **Pinch & Lumi** | Two short names, one hard sound and one soft, like the characters. Kids can say both by age 3. It's a brand that can hold books, songs and toys. |
| **Theme / tagline** | **Salt and Light** · *Every little light has a place to glow.* | The theme song title and the promise to every child. |
| **Sign-off on every end card** | **Soli Deo Gloria** | "To God alone be the glory," the letters Bach wrote at the end of his manuscripts. It tells the audience, and the team, whom this is for. |

**Before launch (must do, not yet done):**
- a trademark search: USPTO, EUIPO, WIPO Global Brand Database, and the main target markets;
- domain names;
- handles on YouTube, Instagram, TikTok, Facebook, Spotify and Apple Music.

A quick web search found no children's channel called Lantern Harbor, but that is not a legal clearance. Backup names if it's taken: *Lamplight Harbor*, *Little Lamp Bay*, *Harbor Lights Kids*.

---

## 2. Visual identity

### Logo
- **Mark:** a lighthouse lens seen face-on (concentric rings, like a Fresnel lens), with a small clay lamp flame at its centre. It's simple enough to draw with a crayon and still reads at 16 × 16 pixels.
- **Wordmark:** "Lantern Harbor" in **Fredoka Bold** (rounded, friendly, legible for early readers), golden on deep night blue.
- **Series lockup:** "Pinch & Lumi" with the ampersand drawn as a tiny curl of salt.

Mock-ups are in `brand/` (generated from the look-dev renders).

### Colour palette

| Name | Hex | Use |
|---|---|---|
| Harbor Night | `#1C2350` | Backgrounds, night sky |
| Dusk Violet | `#6B4A8C` | Gradients, secondary |
| Lantern Gold | `#FFB340` | Logo, highlights, karaoke lyric fill |
| Flame Orange | `#FF7A1A` | Accents, buttons |
| Beacon Red | `#D7342B` | Captain Beacon, alerts |
| Salt White | `#F7F4EE` | Text on dark, Pinch |
| Clay | `#C9773E` | Lumi, warm neutrals |
| Sea Teal | `#1F6F78` | Water, calm |

**Signature look:** a deep blue night with warm golden light. In a feed full of daytime primary colours, a glowing night image stands out at a glance.

### Typography (all SIL Open Font License: free forever, safe to archive)
- **Fredoka Bold:** logo, titles, thumbnails.
- **Nunito ExtraBold / SemiBold:** on-screen lyrics, captions, UI.
- **Lora:** Scripture on screen (a calm serif sets God's word apart from the show's voice).

---

## 3. Watermark: where, how and why

**Why it must be burned in:** Lantern Harbor's videos will be set as **Made for Kids** on YouTube, as the law requires (COPPA in the US, and similar rules elsewhere). On Made-for-Kids videos YouTube turns off the channel branding watermark, info cards, end screens and comments. So the only watermark a Made-for-Kids video can carry is one drawn into the picture.

### The rule

| | Spec |
|---|---|
| **Mark** | The lens-and-flame icon only, with no words. It works in every language and never needs re-rendering for a dub. |
| **Position (16:9 episodes)** | **Top-right**, inside the 5% title-safe margin: centre at about 93% across, 9% down. |
| **Why top-right** | The bottom of the frame is busy: YouTube's progress bar and controls, the duration stamp on thumbnails, closed captions, and our own karaoke lyrics. Top-left is where YouTube shows the title in full screen. Top-right only collides with player icons while the controls are visible, which is briefly. |
| **Size** | 7% of frame height (76 px on 1080p). |
| **Opacity** | 70% white silhouette with a soft 30% dark outline, so it reads on bright scenes and dark ones. A gentle flame flicker every 30 seconds (two frames) tells viewers it's alive and makes it harder to crop out cleanly. |
| **When hidden** | During the main title, the end card (where the full logo appears), and the Story Light (that's Scripture, and nothing should sit on it). |
| **Vertical shorts (9:16)** | Top-left, 12% down from the top, clear of the Shorts UI on the right side and the caption/channel area at the bottom. |
| **Masters** | Every episode is also exported **clean** (no watermark): for the archive, for dubbing studios, and for broadcast partners who add their own logo. |

### Behind the watermark
- Register every episode and song with YouTube **Content ID** to catch re-uploads.
- Embed copyright and credits metadata in every file (XMP / Matroska tags).
- A watermark discourages casual copying. Content ID and the foundation's legal ownership are what actually protect the work.

---

## 4. Thumbnails

A thumbnail is a promise. It must show a real moment from the episode, never a fake one.

### The formula
1. **One face, one big emotion.** Pinch shocked, Lumi brave, Beacon laughing. Eyes are the biggest thing on screen. Children choose videos by faces.
2. **One glowing light.** Our brand signature: a warm light in a dark frame. Lumi's flame, Beacon's beam, the bottle's glow.
3. **Two to four words, maximum.** Fredoka Bold, Salt White or Lantern Gold, with a 6% dark outline. The words add what the picture can't: *"I TOLD HER SECRET"*, *"THE FOG IS ALIVE?!"*
4. **Rule of thirds.** Character on one side, words on the other. **Nothing important in the bottom-right corner**, because YouTube's duration stamp sits there.
5. **Test at 168 × 94 pixels** (phone list size) before publishing. If you can't read the emotion and the words, start again.
6. **Series consistency.** Same corner for the small Pinch & Lumi badge on every thumbnail (top-left), same font and same palette, so parents recognise the show in a crowded feed.

### Production
- Thumbnails are rendered from the episode's 3D scene with a dedicated thumbnail camera: closer than any shot in the episode, a stronger rim light, and 1280 × 720 or larger (YouTube's recommended size, under 2 MB).
- Make three versions of every thumbnail and run them through YouTube's **Test & Compare** (A/B testing). Keep notes on what wins, by audience and by country.
- Mock-ups for Episode 1 are in `brand/thumbnails/`.

### Titles
Pattern: **[story hook] | Pinch & Lumi | Bible Songs for Kids**
- *"I Told Her Secret… and the Fog Came | Pinch & Lumi | Bible Songs for Kids"*
- Lead with the story, end with what parents search for. No ALL CAPS titles, no "you won't believe."
- Keep the first 40 characters strong; mobile cuts the rest.

---

## 5. What we publish, where

The songs drive children's channels: single-song videos and long compilations get most of the views. Lantern Harbor publishes in five shapes, all cut from the same episodes:

| Shape | Length | Cadence | Purpose |
|---|---|---|---|
| **Full episode** | 11–15 min | Every 2 weeks | The story; the heart of the channel |
| **Song video** | 1–3 min | 1–2 per week | Each song as a stand-alone music video with karaoke lyrics; the re-watch engine |
| **Sing-along compilation** | 30–60 min | Monthly | For car rides and quiet time; what parents put on |
| **Short** | under 60 s | 3 per week | Choruses, Zip's Sparks, funny Gull moments; discovery |
| **Story Light** | 2–3 min | With each episode | The Bible story alone, for churches and classrooms |

**Platforms:**
- YouTube (and through it, YouTube Kids).
- Christian streaming services for families and churches, such as Minno and RightNow Media.
- Angel Studios (projects are put before its Guild of members for review).
- Spotify, Apple Music and Amazon Music for the soundtrack albums.
- An audio-drama podcast version.
- Picture books and the printed songbook.
- A free church and classroom curriculum (lesson plans, lead sheets, activity pages).

**Made-for-Kids consequences, planned for:**
- No comments, no personalised ads, no end screens or cards.
- So: every episode ends with an in-video "next time" teaser; series playlists set the viewing order; the channel page features the current season.
- Revenue from ads on Made-for-Kids videos is low. Most funding comes from the soundtrack, books, curriculum, licensing and donor support to the foundation (see the Thousand-Year Plan).

---

## 6. Languages
- Every episode carries **multi-language audio tracks** (YouTube supports several dubs on one video) and translated subtitles.
- Songs are re-written, not just translated, by native lyricists, keeping the melody and the meaning.
- Priority order (by size of Christian and children's audiences): Spanish, Portuguese, Hindi, Tagalog, Swahili, French, Indonesian, Korean, Mandarin, Arabic, Amharic, Yoruba.
- Scripture on screen uses a respected public-domain or licensed Bible in each language.

---

## 7. Brand voice
- **Warm, never saccharine.** Real stakes, real jokes.
- **Sure of God, humble about ourselves.**
- **Never mocking**, never cynical, never sarcastic toward a group of people.
- **Short words.** If a 6-year-old can't follow it, rewrite it.
