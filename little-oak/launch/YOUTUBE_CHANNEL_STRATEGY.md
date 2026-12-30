# Little Oak · YouTube Channel Strategy

How to release, keep viewers watching, and grow, for a made-for-kids channel carrying 120 episodes. Episode 1's
copy-ready upload fields are in [`EP001_YOUTUBE_UPLOAD_KIT.md`](EP001_YOUTUBE_UPLOAD_KIT.md). The series bible's
§3–5 (growth loops, compliance, description template) are the foundation; this turns them into a weekly plan.

---

## 1. The ground rules that shape everything

1. **The channel is made for kids.** That is the law (COPPA) and YouTube policy for content directed at
   children, so every growth idea below works *without*:
   - comments
   - notifications
   - end screens or cards
   - Save to playlist
   - Community posts
   - personalized ads
2. **Discovery comes from three places:**
   - **YouTube search** (parents typing "Bible lessons for kids," "money for kids")
   - **Browse and Suggested** (thumbnails, titles, watch time)
   - **the Shorts feed**

   Loyalty comes from **story** (open loops, recurring characters) and **playlists**.
3. **The audience that decides is the parent.** Kids choose what to click inside a session; parents choose
   which channels are allowed and which videos get shown at church, school or co-op. Speak to children in the
   episode and to grown-ups in the description, the About page and the Grown-Ups' Moment.
4. **Quality is the strategy.** YouTube's quality principles for kids' content reward videos that are
   age-appropriate, enriching and inspiring and that model good behavior. They limit "low-quality" signals such
   as heavy commercialism. Every Little Oak episode is a unique story with real teaching, which is also the best
   protection under the monetization rules (§7).

---

## 2. Release schedule

### Launch (Episode 1)
Shorts tease first, the episode lands mid-week, and payoff Shorts follow (details and times in the upload kit §4):

| Mon | Tue | Wed | **Thu** | Fri | Sun |
|---|---|---|---|---|---|
| Short 1 (hook) | Short 2 (hook) | Short 3 (hook) | **Episode 1, 3:00 pm ET** | Short 4 (climax) | Short 5 (verse song) |

### The weekly rhythm (every week after launch)
| Day | Upload | Source |
|---|---|---|
| Mon–Wed | 3 teaser Shorts for this week's episode (hooks, no spoilers) | This week's episode |
| **Thu 3:00 pm ET** | **New episode** (one per week, same day and time, always) | — |
| Fri | 1 payoff Short (the episode's best moment) | This week's episode |
| Sun 8:30 am ET | Memory Verse Song Short | This week's episode |

- **Five Shorts plus one episode a week.** Shorts are cheap to make with `shorts.cjs` + `lib/shorts.py`: pick
  segments, check the contact sheet, render.
- **Same day, same time.** Families build routines ("Little Oak Thursday"). Consistency matters more than
  frequency.
- **Monthly compilation** (last Saturday): a 30–60 minute marathon (e.g. "Episodes 1–4" or "All the Memory
  Verse Songs so far"). Long compilations are how kids' channels earn watch time on TVs.
- **Season finale weeks** (Ep 10, 20 …): add a "Season Marathon" upload the week after the finale.

With 120 episodes this weekly rhythm runs for about **2 years and 4 months**. Keep at least **4 finished episodes
in the bank** before launch day and never let the buffer drop under 3.

### Time of day
Start with **3:00–3:30 pm Eastern on weekdays** (just before after-school viewing across US time zones) and
**Sunday 8:30 am** for verse songs. After about four weeks, move to the peaks in Studio → Analytics → Audience
→ "When your viewers are on YouTube."

---

## 3. Shorts: how they feed the episodes

- **What a teaser Short does:** it earns a new viewer in 1 second and leaves them with a question only the
  episode answers.
- **The Episode 1 Shorts follow one pattern:**
  1. a hook headline on screen from frame 1;
  2. the moment itself, auto-framed on whoever is speaking;
  3. big word-by-word captions (many kids and parents watch muted);
  4. a cliffhanger line;
  5. a 4-second FULL EPISODE card with the sung "…in LITTLE OAK!" tag.
- **Length 35–45 s.** Long enough for a complete beat, short enough to be rewatched. Rewatches and "viewed vs.
  swiped away" drive the Shorts feed.
- **Never spoil before release.** Climaxes and answers go out *after* the episode.
- **Link Shorts to the episode.** Set the **related video** on each Short to the full episode where Studio
  offers it. It may be unavailable on made-for-kids Shorts; if so, the FULL EPISODE card and the description
  line carry the link.
- **Evergreen Shorts** to make from every episode:
  - the verse song
  - one "Think!" pause (Pause & Predict)
  - one funny moment (Felix, Benny)
  - one "Wonder Fact"

---

## 4. Retention: keeping kids watching

### What Episode 1 already does (keep doing it in every episode)
| Minute | Technique | In Episode 1 |
|---|---|---|
| 0:00–0:10 | **Thumbnail promise paid immediately** | "It's MINE! All MINE!" at 0:03 |
| 0:10–0:57 | **Curiosity gap** stated out loud | "…why Grandpa thinks it might not even be mine!" |
| every 60–90 s | **Pattern change**: new place, song, graphic or character | Title song, Seed Lab, Ring Window, magpies, Owl, recap, song |
| 3:00–5:00 | **Pause & Predict** (direct address) | "Whose problem? Whose book?" THINK! cloud |
| mid-episode | **Stakes return** | Felix's FREE Glitter Perch, "act FAST!" |
| end | **Open loop to the next episode** | "Tomorrow, Sammy tries to buy a seed cake with his favorite pebble…" |

### Read the retention graph every week (Studio → the video → Analytics → Engagement)
- **The first 30 seconds.** If many viewers leave before 0:30, the thumbnail and title promised something the
  opening didn't deliver fast enough. Fix the next episode's cold open, or change the thumbnail (Test & Compare).
- **Dips at segment changes.** A drop at a segment card means the transition is too long or the segment too
  slow. Keep cards under 3 seconds.
- **The Owl's Deep Dive (9:15–11:21 in Ep 1)** is pitched at older viewers. If young viewers leave there, the
  series bible already has the remedy: keep a short 45–60 s version in the kids' episode and move the full
  Deep Dive to a separate general-audience channel ("Little Oak Deep Dives") for teens and parents.
- **Bumps (rewatched sections)** show what kids love. Songs and Felix's tricks usually top the list; do more of
  whatever bumps.

### Starting benchmarks (beat your own numbers; these are not YouTube rules)
| Metric (Studio) | First target | Where |
|---|---|---|
| Average percentage viewed, full episode | 35–45 % | Engagement |
| Viewers still watching at 0:30 | 70 %+ | Engagement → "Key moments" |
| Impressions click-through rate | 4–8 % | Reach |
| Shorts "viewed" (vs. swiped away) | 70 %+ | Shorts analytics |
| Returning viewers | rising week on week | Audience |

---

## 5. Thumbnails and titles: testing as a habit

- Every episode ships with **five thumbnails** (`thumbs.cjs`; bible §1 rules: one face, one emotion, one object,
  ≤ 3 words, a saturated background, the LITTLE OAK · EP badge, honest).
- On upload: **Test & Compare** with 3 thumbnails (desktop Studio; up to 3 titles and thumbnails; YouTube picks
  the winner by watch-time share, usually within 2 weeks).
- **Record the winners** in a simple log (episode, winning thumbnail archetype, winning title formula). After
  10 episodes you'll know whether this audience prefers Shock, Mystery or Villain's Trick, and the rest of the
  series gets better for free.
- **Titles:** ≤ 60 characters, curiosity + clarity + one keyword. "for Kids" in about half of them; never all
  caps; never repeat the thumbnail text.

---

## 6. Growth: earning new families

1. **Search.** Put the keyword families actually type into the title or description (e.g. "money for kids,"
   "Bible lessons for kids," the verse reference). Every description follows the template: big idea, memory
   verse, challenge, chapters, sources.
2. **Playlists as the binge engine** (they replace end screens):
   - **Start Here** (Ep 1, 7, 37, 10, per the bible)
   - **Season playlists**
   - **Memory Verse Songs**
   - **topic playlists** (Saving, Giving, Work, Debt, Bible Heroes of Money)

   Keep the newest episode at the top of Start Here for the launch week.
3. **Church, school and co-op adoption.** This is the strongest growth loop for this series:
   - Offer the free Seed Journal pages on the website (no children's data collected).
   - Offer a one-page teacher guide per episode (Big Idea, verse, 3 discussion questions, the challenge).
   - Email children's ministry leaders and homeschool co-ops directly.

   One church showing an episode on Sunday brings dozens of families.
4. **Parents' channels** (outside YouTube): short posts in parenting and homeschool groups, church newsletters,
   and an adults-only email list for new episodes and journal pages.
5. **A second, general-audience channel** ("Little Oak Deep Dives") for parents and teens:
   - the full Owl's Deep Dives
   - "how we teach money at home" talks
   - behind the scenes

   It keeps comments, end screens and Community posts, so it is where the conversation with parents happens.
   Cross-mention it verbally and on the About page.
6. **YouTube Kids.** There is no application; eligible made-for-kids videos can appear in the YouTube Kids app
   through YouTube's own systems and review. High-quality, enriching episodes are the way in.

---

## 7. Monetization and policy (read before turning on ads)

- **Made-for-kids ads are contextual only** (no personalized ads), so ad revenue per view is lower than on
  general channels. The series bible's funding model (donors or a supporters' guild, disclosed in the
  description) is the dependable one.
- **YouTube's "inauthentic content" policy.** YouTube renamed its old "repetitious content" rule in July 2025.
  In July 2026 it clarified the rule into three cases that cannot earn money:
  1. generic, template-like or mass-produced videos;
  2. unsatisfying or off-putting content;
  3. AI personas posing as experts on sensitive topics such as health, law or **finance**.

  These categories come from press and secondary coverage; confirm the exact wording in YouTube Help ("Channel
  monetization policies") before applying. Little Oak is designed to sit clearly on the right side:
  - every episode is a unique, scripted story with its own lesson, songs and visuals, not a template;
  - the characters are obviously fictional cartoon animals teaching **general principles**, never individual
    advice; every description carries the educational disclaimer;
  - **people write and check the scripts.** Name the theology and finance reviewers (bible §6) in the About
    section and descriptions once they have signed off;
  - for the investing and careers episodes (101–120), keep the language general (how something works, what
    to ask a professional) and never recommend specific products.
- **Altered or synthetic content label:** not required for clearly unrealistic content such as animation. The
  computer-generated voices are disclosed in every description anyway, and YouTube may add its own note for AI
  audio. Disclosure does not reduce reach.
- **Music and Content ID:**
  - The score and songs are original, rendered with the MIT-licensed FluidR3 GM soundfont.
  - Scripture is from the KJV: public domain in most countries. In the UK it is under Crown letters patent,
    and Cambridge University Press permits brief quotation.
  - Nothing in the episodes should trigger Content ID claims. If one appears, dispute it with these facts.

---

## 8. The weekly operating rhythm (one page to pin up)

| When | Task |
|---|---|
| Mon | Shorts 1 publishes. Render next week's episode (`render.cjs`), thumbnails (`thumbs.cjs`), Shorts (`shorts.cjs` + `lib/shorts.py`) |
| Tue | Short 2 publishes. QA next week's files: watch once on a phone, read the text audit and flash check |
| Wed | Short 3 publishes. Schedule next week's uploads; prepare its description from the template |
| **Thu** | **Episode publishes, 3:00 pm ET.** Start Test & Compare. Check the first-hour impressions |
| Fri | Payoff Short publishes. Look at the 24-hour retention graph; note the first-30-second drop |
| Sat | (Last Saturday of the month: compilation.) Write the week's notes: winning thumbnail, retention dips, ideas |
| Sun | Verse Song Short publishes |

---
*Checked against YouTube Help and recent coverage in December 2026: "Features impacted by Made for Kids,"
"Disclosing use of altered or synthetic content," "A/B test titles & thumbnails," "Video chapters," "Add a related
video to your Shorts," "Channel monetization policies" (plus TechCrunch, 9 July 2025 and 20 July 2026). YouTube
changes features often, so re-check anything that matters before acting on it.*
