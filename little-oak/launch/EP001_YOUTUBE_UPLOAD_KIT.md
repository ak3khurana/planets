# Little Oak · Episode 1 · YouTube Upload Kit

Everything needed to upload **Episode 1, "Who Owns the Garden?"** and its five teaser Shorts: copy-ready titles,
descriptions, chapters and settings, plus the release order. The channel-wide plan (schedule, retention and growth)
is in [`YOUTUBE_CHANNEL_STRATEGY.md`](YOUTUBE_CHANNEL_STRATEGY.md).

**Files** (made by the pipeline in `video/`; not stored in git):

| What | File | Notes |
|---|---|---|
| Full episode | `video/out/ep001.mp4` | 13:50, 1920×1080, 24 fps, H.264 + AAC 48 kHz, −16 LUFS, 12 chapter marks |
| Captions | `video/out/ep001.en.srt` | English, with speaker labels ([SAMMY], [GRANDPA MOSS] …) |
| Thumbnails | `video/out/ep001-thumbs/thumb-1…5.jpg` | 1280×720 JPEG, about 200 KB each |
| Shorts | `video/out/ep001-shorts/short-1…5.mp4` | 1080×1920, 24 fps, 39–42 s, −14 LUFS, captions burned in |

---

## 1. Before the first upload (once per channel)

1. **Audience.** In YouTube Studio → Settings → Channel → Advanced settings, set the channel to
   **"Yes, set this channel as made for kids."** Little Oak is directed at children, so this is required under US
   COPPA rules and YouTube's policy. It is not optional and not a growth choice.
   What it switches off (per YouTube Help, "Features impacted by Made for Kids"): comments, notifications,
   cards and end screens, Save to playlist and Watch Later, autoplay on Home, Super Chat, memberships, posts,
   and personalized ads. Every call to action therefore lives **inside the story** (the open loop to Ep 2, the
   Grown-Ups' Moment) and in **playlists**.
2. **Branding.**
   - Channel name **Little Oak**.
   - Handle `@LittleOak…` (take the closest available).
   - Profile picture: the oak-leaf badge.
   - Banner: the LITTLE OAK title with the cast.
   - Watermark: the **Virtue Valley** mark (a sun over two hills, with the name) is burned into the video
     files themselves: bottom-right of the episode and top-right of the picture in every Short (clear of the
     Shorts buttons and title). YouTube's own branding watermark is unavailable on made-for-kids videos, so
     do not add one in Studio. The source art is made by `video/watermark.cjs` (`build/brand/`).
3. **About section** (adults read this):
   > Little Oak is an animated series that helps children learn to work, give, save, spend, invest and build as
   > faithful stewards of what belongs to God. Every episode pairs a story with a Bible memory verse (KJV), a
   > family challenge and a free Steward's Seed Journal page for grown-ups to download. New episodes every
   > Thursday. Scripts are written and checked by people; characters are animated and voiced with
   > computer-generated voices. Educational content only, not individual financial advice.
4. **Playlists** (create them before launch day):
   - **Start Here**
   - **Season 1: Whose Money Is It?** (in order)
   - **Memory Verse Songs**
   - **Shorts: Little Oak Moments**
5. **Website link.** Put a link to the Seed Journal pages in the About section and every description. The site must
   not collect any child's data: no sign-up forms aimed at kids, no contests.

---

## 2. Episode 1: the upload form, field by field

### Title (≤ 60 characters; YouTube's Test & Compare tries up to 3)
| | Title | Characters |
|---|---|---|
| **A (use first)** | `Whose Money Is It REALLY? (Stewardship for Kids)` | 48 |
| B | `Sammy Shouted "MINE!"... Then Grandpa Said THIS` | 47 |
| C | `The One Question That Changes How Kids See Money` | 48 |

### Thumbnail
Upload **thumb-1-mine.jpg** as the main thumbnail. Then, in desktop YouTube Studio → *Test & compare*, add
**thumb-2-wait-what.jpg** and **thumb-3-painted-sticks.jpg**. YouTube picks the winner by **watch-time share**
and finishes within about two weeks. Keep **thumb-4** and **thumb-5** for a later refresh (week 3–4), or use them
when Ep 1 is featured in "Start Here."

| # | Text | Archetype | Moment it shows (honest promise) |
|---|---|---|---|
| 1 | MINE…? | Mystery | Sammy's "It's MINE!" (0:03) and Grandpa's question (3:14) |
| 2 | WAIT… WHAT?! | Shock | The BELONGS TO GOD tag lands on the coin (Seed Lab, ≈5:09) |
| 3 | PAINTED STICKS?! | Villain's trick | The Sparkle Swing snaps (≈8:08) |
| 4 | OWNER or STEWARD? | Choice | The Seed Lab chalkboard (≈4:40) |
| 5 | WHOSE WORLD? | Ring Window | The knothole opens on Eden (≈5:36) |

### Description (copy everything inside the box; replace the bracketed link)
```
🌱 Who Owns the Garden? | Little Oak, Episode 1

Sammy Sparrow has one shiny coin, and Felix Fox has a Sparkle Swing for sale. But Grandpa Moss has one question that changes everything: whose coin is it, really? A story about owners, stewards, and the very first job in history.

📖 Memory Verse: "The earth is the LORD's, and the fulness thereof; the world, and they that dwell therein." Psalm 24:1 (KJV)
🎯 Big Idea: God owns everything, and we are His stewards, trusted to take care of whatever He places in our hands.
👨‍👩‍👧 Family Steward Challenge: This week, when you pick up a toy, a book or a coin, ask: "Who does this really belong to? And how would God want me to take care of it?" Then make "Entrusted to Me" labels together.
📝 Free Steward's Seed Journal page (for grown-ups to print): [WEBSITE LINK]

⏱️ Chapters
0:00 Cold Open
0:57 Title Song
1:11 Act One: Three Little Pouches
3:44 The Seed Lab: Owner or Steward?
5:19 The Ring Window: The First Gardener
7:13 Act Two: The Sparkle Swing
9:15 The Owl's Deep Dive: Where "Economy" Comes From
11:21 Steward Challenge
11:51 Seed Recap
12:31 Memory Verse Song
12:58 Next Time & Grown-Ups' Moment

📚 Sources & further reading
Psalm 24:1 · Genesis 2:15 · 1 Chronicles 29:14 · 1 Corinthians 4:2 · Luke 16:1–2 · Matthew 10:29
Thaler, R. (1980). Toward a positive theory of consumer choice. Journal of Economic Behavior & Organization, 1(1).
Kahneman, D., Knetsch, J. L., & Thaler, R. H. (1990). Experimental tests of the endowment effect and the Coase theorem. Journal of Political Economy, 98(6).
Kuyper, A. (1880). Sphere Sovereignty (address at the founding of the Free University of Amsterdam).

Characters are animated and voiced with computer-generated voices. Story, songs and Bible content are written and checked by our team. Scripture quotations are from the King James Version.

This video is for educational purposes only and is not individual financial, tax, legal, or insurance advice. Rules and numbers vary by country and change over time; consult a qualified professional for your situation.

#BibleForKids #MoneyForKids #ChristianKids
```
Chapter rules checked:
- The first timestamp is 0:00.
- There are 11 chapters, in ascending order.
- Each chapter is at least 10 seconds long.

The 9-second end card is left out of the list on purpose: YouTube would reject it, and it then shows no chapters at all.

### Tags (low weight, but harmless; paste as one line)
```
Little Oak, stewardship for kids, Bible lessons for kids, money for kids, financial literacy for kids, Christian cartoon, Christian kids show, Psalm 24:1, memory verse song, Sunday school video, homeschool Bible, owner or steward, Sammy Sparrow, faith and money for kids
```

### Settings
| Field | Value | Why |
|---|---|---|
| Audience | **Yes, it's made for kids** | Required (see §1) |
| Age restriction | No | |
| Altered or synthetic content | **No** | YouTube requires the label for *realistic* altered or synthetic media. Clearly unrealistic content, such as animation, is exempt. The voices are disclosed in the description anyway, and YouTube may add its own note for AI audio. |
| Paid promotion | No | No sponsors or products in the episode |
| Category | **Education** | |
| Video language / caption language | English / English | |
| Captions | Upload **`ep001.en.srt`** (Subtitles → Add language → English → Upload file → With timing) | Accurate captions with speaker labels; better than auto-captions for songs |
| License | Standard YouTube License | |
| Allow embedding | On | Lets churches, schools and co-ops embed it |
| Playlists | Season 1; Start Here; Memory Verse Songs | |
| Visibility | **Schedule** (see §4) | A Premiere adds little here: live chat and reminders are off for made-for-kids videos. |

---

## 3. The five Shorts

All five are **1080×1920, 39–42 s, made for kids**. Each:
- opens on its hook within the first second;
- keeps the headline above the picture, inside the Shorts safe area;
- burns in big captions, with each word lighting up in its speaker's color;
- ends with a 4-second **FULL EPISODE** card showing thumbnail 1, under the sung "…in LITTLE OAK!" tag.

| # | File | Episode time | Hook (headline) | Ends on |
|---|---|---|---|---|
| 1 | `short-1-mine.mp4` | 0:03–0:39 | Would YOU spend your ONLY coin? | Grandpa calling "Sammy… wait for me…", then *Whose coin is it… REALLY?* |
| 2 | `short-2-whose-coin.mp4` | 3:01–3:37 | Did Grandpa GIVE it… or LEND it? | Felix's "possession is nine-tenths of the law", then *Is there a difference?* |
| 3 | `short-3-library-book.mp4` | 3:51–4:26 | Whistle in the mud vs. LIBRARY book | The THINK! pause, then *Whose problem? Whose book?* |
| 4 | `short-4-painted-sticks.mp4` | 7:40–8:19 | Would YOU say NO to Felix? | "Felix's Fast EXIT!", then *A faithful steward chooses well* |
| 5 | `short-5-psalm-24.mp4` | 11:54–12:06 + 12:32–12:57 | Who owns EVERYTHING? | The recap answer and the Psalm 24:1 song, then *Sing it with your family!* |

**Titles and descriptions** (each description ends with the same line):

1. **Title:** `He Found ONE Coin... Would You Spend It? 🪙`
   **Description:** `Sammy Sparrow has one shiny coin, and Felix Fox has a Sparkle Swing for sale... but whose coin is it, really? Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MoneyForKids`
2. **Title:** `Grandpa's ONE Question Stumped Sammy 🐢`
   **Description:** `Did Grandpa GIVE Sammy the coin... or give it to him to LOOK AFTER? (Plus Grandpa's 80-year comeback to Felix Fox.) Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MoneyForKids`
3. **Title:** `Whistle in the Mud vs. a LIBRARY Book 📚`
   **Description:** `If Benny drops his own whistle in the mud, whose problem is that? What about a library book? Think about it! Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #KidsLearning`
4. **Title:** `Would YOU Say NO to Felix? 🦊`
   **Description:** `One coin. One big choice. And the Sparkle Swing has a secret... Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MoneyForKids`
5. **Title:** `Who Owns EVERYTHING? 🎵 Psalm 24:1 Sing-Along`
   **Description:** `Learn Psalm 24:1 with Sammy, Hazel and Benny: "The earth is the LORD's, and the fulness thereof." Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MemoryVerse`

**Shorts settings:**
- Made for kids: **Yes**.
- Category: Education.
- Add each Short to the "Shorts: Little Oak Moments" playlist.
- **Related video:** in the Short's edit page, set it to Episode 1 if Studio offers it. This field can be unavailable on made-for-kids Shorts or on unverified channels; if it is missing, the on-screen FULL EPISODE card and the description line do the job.
- Test & Compare is not available for Shorts.

---

## 4. Release order: Shorts first, then the episode

The plan:
1. Three hook Shorts build curiosity without spoiling the ending.
2. The episode lands.
3. Two "payoff" Shorts (the climax and the song) follow, because they would spoil the episode beforehand.

| Day (example week) | Time (US Eastern) | Upload |
|---|---|---|
| Mon 4 Jan 2027 | 3:30 pm | Short 1: "He Found ONE Coin…" |
| Tue 5 Jan | 3:30 pm | Short 2: "Grandpa's ONE Question…" |
| Wed 6 Jan | 3:30 pm | Short 3: "Whistle vs. LIBRARY Book" |
| **Thu 7 Jan** | **3:00 pm** | **Episode 1: "Whose Money Is It REALLY?"** + start Test & Compare |
| Fri 8 Jan | 3:30 pm | Short 4: "Would YOU Say NO to Felix?" (spoils the climax, so it goes after) |
| Sun 10 Jan | 8:30 am | Short 5: Psalm 24:1 Sing-Along (Sunday morning, before church) |

How the times were chosen:
- **3:00–3:30 pm Eastern** is just before the after-school window across US time zones. That gives YouTube an hour or two to start showing the upload before evening family viewing.
- **Sunday morning** fits a memory-verse song.

After two weeks of data, switch to the hours that YouTube Studio → Analytics → Audience → "When your viewers are on YouTube" shows for your own channel.
Every following week repeats the pattern for the next episode; see the strategy document.

---

## 5. Launch-day checklist
- [ ] Channel set to Made for Kids; About, banner, avatar, playlists and website link in place
- [ ] `ep001.mp4` uploaded; title A; thumbnail 1; description pasted with the real website link
- [ ] Chapters appear on the progress bar after processing (if not, check the description timestamps)
- [ ] `ep001.en.srt` uploaded as English captions; spot-check 3 places (0:03, 5:19, 12:31)
- [ ] Settings: made for kids, Education, altered content = No, embedding on, playlists added
- [ ] Scheduled for Thursday 3:00 pm ET; Test & Compare set up with thumbnails 1/2/3
- [ ] Shorts 1–3 scheduled Mon/Tue/Wed; Shorts 4–5 scheduled Fri/Sun; related video set where offered
- [ ] Watch the published episode once on a phone and once on a TV (captions, loudness, chapters)
- [ ] 48 hours later: first look at the analytics (strategy §5); 2 weeks later: read the Test & Compare result

**Before publishing anything:** the series bible (§6) calls for a pastor or theologian and a credentialed finance
professional to sign off on every script. Record their names, if they agree, in the About section or the
description; human review is also the clearest signal under YouTube's monetization policies (strategy §7).

---
*Facts about YouTube features were checked against YouTube Help pages in December 2026: "Features impacted by
Made for Kids," "Disclosing use of altered or synthetic content," "A/B test titles & thumbnails," "Video chapters,"
"Add a related video to your Shorts." YouTube changes these often; re-check anything that matters on the day.*
