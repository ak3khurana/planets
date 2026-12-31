# Virtue Valley — The Five-Season Plan

> **Content rule (client decision, binding; supersedes anything below):** Virtue Valley is a virtue and character-building cartoon with the **animal and fruit friends only**, like the first ten Virtue Valley episodes. No Bible characters, Bible stories, scripture, memory verses or prayer, and no mention of God, Jesus, the Bible, church, heaven or angels: those are separate videos. The storybook art style stays (backgrounds and characters), at the bright, vivid level of the earlier episodes. Season themes after Season 1 will be re-planned as virtue themes in the same spirit. The Bible picture-book engine (engine/picturebook.py) is not used by Virtue Valley.

*Supersedes `docs/SERIES_PLAN.md` (the old 25 × 10 plan) and the 10-minute Series 1.*

**5 seasons × 20 virtues = 100 episodes, about 20 minutes each.**

For children aged 4–10 **and** the grown-ups watching with them, across the English-speaking world (US-first). It is a godly, conservative, high-quality alternative: it teaches virtue, character, righteousness and the love of Christ, and it uses what research says helps children learn. It never uses what makes them compulsive.

---

## 1. What the show is for

- Children watch **with** a parent. They leave **calmer, kinder and wiser** than they came, not wound up and wanting more.
- Every episode has three parts:
  - one virtue, lived in a story;
  - one Bible story told faithfully;
  - one memory verse, one small action for the week, and a word for the grown-ups.
- **Grace first.** God loves the friends before they are good. Mistakes are repaired, never shamed (guilt, not shame).
- **Joy is the goal, not arousal.** Joy here means warmth, laughter, belonging, wonder and the deep gladness of doing right.

---

## 2. Healthy engagement: what we do and what we refuse

| We do (evidence) | We refuse (the "hyper" playbook) |
|---|---|
| **One long, coherent story** with a clear problem, a wrong turn, a mentor, a repair and a warm ending. Narrative transport is how children learn moral meaning. | Disconnected sensory segments built to keep eyes on the screen. |
| **Calm pacing.** We hold shots for 4–8 s, use few hard cuts, and let the camera move slowly. Lillard & Peterson (2011) found that 9 min of a fast-paced cartoon impaired 4-year-olds' executive function; a slow-paced show did not. | Cuts every 1–2 s, constant zooms, whip pans, rapid flashing. |
| **Warm, natural colour.** We use moderate saturation and good brightness. Valdez & Mehrabian (1994) found that saturation drives arousal, while brightness drives pleasantness. | Neon, fully saturated primaries, high-contrast strobing. |
| **Open questions and pauses.** "What would YOU do?" with 3–4 s of real thinking time. Children answer aloud, and co-viewing talk is what makes screen time teach. | Hooks that never resolve and autoplay cliffhangers built to pull the next click. |
| **Retrieval and spacing:** a recap, a memory-verse game, a quiz and next week's recall. | Repetition purely for stickiness ("again! again!" loops). |
| **A movement break** halfway through (Mahar et al., 2006, classroom energizers). Children stand, stretch, breathe and sit down calmer. | Sitting still for 20 minutes of overstimulation. |
| **Implementation intentions:** "When ___ happens, I will ___." Each mission is one small, concrete action for this week. | Vague exhortation. |
| **"Be a helper" identity language** (Bryan, Master & Walton, 2014). After a setback, it switches to "helpers make mistakes and fix them" (Foster-Hanson et al., 2020). | Labels that shame ("bad girl", "liar"). |
| **A calm wind-down:** prayer, a quiet outro and a gentle "see you next time". | An ending engineered to keep watching. |
| **Like / Subscribe as small silent badges only.** Nobody on screen ever asks a child to tap anything. | Characters begging children to like, subscribe or press buttons. |

---

## 3. The look (all seasons, `ENGINE: 4`)

The seasons are drawn like a printed children's picture-book: flat cut-paper shapes with a fine printed speckle, folk motifs and patterned buildings. They stay at **the brightness and colour of the earlier episodes** (the client's note: "Keep brightness as per previous level").

- **Brightness target.** Measured as the mean HSV over a 640-px frame with the cast in it, an outdoor day scene sits at V ≥ 0.80 and S 0.42–0.46. That is Ep02's level (V 0.82–0.83, S 0.43–0.44) and no higher. Sunset, night and the interiors keep the same relation to their V3 versions. Check new sets the same way before they ship.
- **Sky:** a clean bright blue fading to near-white at the horizon. The sun is a big mottled disc with a soft halo, never spiky rays. Clouds are flat cut-paper shapes. Sunsets are saffron and rose; nights are deep blue with warm stars and a crescent moon.
- **Land:** stacked flat bands in distinct fresh tones (sage-green, clear green, honey, terracotta). Each band has a soft darker mottle and a row of little spikes along its top only. Folk trees stand along the crests (striped cones, firs, round lollipop trees with radial motifs), and little villages sit on the far bands. The actors' strip in the middle stays calm.
- **Texture:** a fine "riso" speckle inside each shape, never a dirty overlay. There is no warm grade, no desaturation, no vignette and no haze.
- **Buildings and rooms** carry folk patterns: scallops, triangle and key trim, arched windows, flower friezes and folk curtains.
- **Characters** keep exactly their original bright colours and clean eyes. A very faint printed mottle (overlay) sits on their fills only.
- **A very light paper grain** over the finished frame.
- **Motion:**
  - slow and readable;
  - a held pose after every action;
  - effects are soft (glows, sparkles that drift);
  - no screen shake stronger than a gentle bump, and no strobing.
- **Thumbnails:**
  - as bright as the Ep01–05 thumbnails;
  - one face showing one honest emotion;
  - 2–3 words of text.

### How the engine does it (`ENGINE: 4`; scripts with `ENGINE: 3` or no header render exactly as before)

- **One switch.** `render.set_look(v4)` turns the look on for every module. It sets `render.V4`, `settings.V4` and `cards.V4` and clears the cached sets and stills. `Renderer` calls it from the script's `ENGINE` header, and the look is part of the scene-cache key. Tools that paint outside a `Renderer` can call it too (the thumbnails do).
  - With the storybook sets (`settings.STORYBOOK`, on by default) no colour grade is installed. The older `art.warm_grade` is only used with `VV_STORYBOOK=0`.
  - The V4 vignette is empty.
  - The final encode adds no `eq=saturation` in V4. The frames are already at the earlier episodes' encoded level.
- **The sets** come from `engine/folk_sets.py` (`settings.build` hands V4 over to `folk_sets.build`). It covers all 12 settings (meadow, virtue_tree, bakery, garden, river, fair, forest, orchard, cottage, pond, hilltop, vine_arbor) × dawn/day/sunset/night × the weathers. Every anchor the stage uses is kept: fruit slots, blossom, vine, beam, tables, shelves, surfaces and lights.
  - `PAL` holds the per-time sky, sun, cloud and band colours, and the near colours are module constants.
  - Weather mixes the sky toward grey and dims through `WEATHER_GRADE_V4`.
  - The low hedge band in the foreground replaces the old corner mounds.
  - With `VV_STORYBOOK=0`, the earlier V4 "natural hills" sets in `settings.py` come back.
- **Shared helpers** live in `engine/texture.py`, which the PARABLE picture-book module (`engine/picturebook.py`) uses too:
  - noise tiles (`noise`: kinds `riso`, `sponge`, `grain`, `cloud`, `paper`);
  - `tex_fill`, `band`, `spray`, `spray_band`;
  - torn-paper edges (`torn_band`, `paper_edge`);
  - motifs (`tri_tree`, `striped_cone`, `lollipop_tree`, `fern`, `star_flower`, `circle_flower`, `tulip`, `scallops`, `tri_border`, `key_border`, `arch_path`, `dome`, `sun_disc`, `folk_cloud`, `folk_star` …);
  - `print_image` (layer print);
  - `print_char` (character print);
  - `draw_paper_grain`.
  - All seeds are stable (`zlib.crc32`), never `hash()`.
- **Character print.** `texture.print_char` draws a cached 512-px mottle tile in overlay mode. It is clipped to the character's own pixels, and overlay leaves whites (the eyes) and blacks (the outlines) untouched.
  - Strength is `CAST_STRENGTH` = 0.18.
  - It costs +0.9 to +3.8 ms per character per frame, from Ruby to Bo.
  - `render.draw_actor` and `cards.draw_char` use it in V4.
- **Paper grain.** `texture.draw_paper_grain` at `PAPER_STRENGTH` = 0.22 costs about 0.8–0.9 ms a frame. It is drawn once over the finished frame.
- **Cards.** `cards.soft()` maps the old neon UI colours to moderate ones. It covers the quiz, verse game, diagrams, prayer, CTA, logo and teaser. The title card fades in on a cream glow instead of a white flash, and reminder glints are dimmer.
- **Calm motion.**
  - `@fx flash` becomes a warm glow (peak alpha 0.32, slow 0.45 s decay).
  - `@fx screen_shake` becomes a single gentle vertical bump (5 px, eased out over 0.8 s).
  - Lightning is one soft brightening with no flicker.
  - There are no punch-ins and no comic KA-BOOM.
  - A cut to a new framing happens only when a line starts and the current shot has been held for `MIN_SHOT_V4` (4 s); otherwise the framing is kept while the speaker is in it. Moves ease with time constants of 1.0–1.4 s, and action-beat cuts are at least 2.5 s apart.
  - Time-lapse light breathes less.
- **Thumbnails.**
  - `tools/make_thumbnails.py` builds five-season episodes (`SEASON:`) from their `THUMB_*` header. Each gets the storybook set, a clean bright sun disc with a halo behind the hero, a saffron folk starburst flower behind the story object, printed characters and the paper grain.
  - There is no darkened edge, and saturation is ≤ 1.03 (`SEASON_SAT`). Measured: V 0.80–0.83 and S 0.38–0.47, against the Ep02 thumbnail's 0.77/0.46.
  - `tools/make_thumb_options.py --script FILE` makes three header-driven options for a five-season episode: as written, golden hour and close-up.
  - Older episodes keep their saturated look, pixel for pixel.

## 4. The sound

- **Voices:**
  - natural, warm, melodic and American-English first;
  - clear diction for children all over the world;
  - no robotic pitch-shifting.
- **Music:**
  - acoustic and orchestral: warm strings, woodwinds, piano, gentle percussion;
  - ducked well under speech, with no wall-to-wall loudness;
  - mixed to −15 LUFS, never compressed to a shout.

---

## 5. The five seasons

| Season | Title | Theme | Hub & counter | Finale |
|---|---|---|---|---|
| **1** | **Good Roots** | Everyday character: the roots every good life grows from. | The Great Virtue Tree; "Virtue Fruits N/20". | Harvest Night: the Golden Blossom blooms. |
| **2** | **The Fruit of the Spirit** | Heart virtues that God grows in us. | The Spirit Vine; "Spirit Fruits N/20". | "I am the vine; you are the branches." |
| **3** | **Walking with God** | Knowing, trusting, worshipping and obeying God. | The Lantern Path; "Lanterns N/20". | The whole path lit to the hilltop sunrise. |
| **4** | **Love One Another** | Loving one another as Christ loved us. | The Friendship Quilt; "Quilt squares N/20". | The quilt is wrapped around the whole valley. |
| **5** | **Strong & Steadfast** | Becoming a person of godly character for life. | The House on the Rock; "Stones N/20". | The house stands through the storm. |

### Season 1 — Good Roots
Episodes 1–20:
1. Honesty
2. Integrity
3. Compassion
4. Kindness
5. Hard Work
6. Punctuality
7. Carefulness
8. Courage
9. Honoring Parents
10. Respecting Elders
11. Sharing
12. Responsibility
13. Listening & Obedience
14. Good Manners
15. Teamwork
16. Tidiness & Order
17. Fairness
18. Perseverance
19. Helpfulness
20. Gratitude (Harvest Night)

### Season 2 — The Fruit of the Spirit
Episodes 1–20:
1. Love
2. Joy
3. Peace
4. Patience
5. Kindness of Heart
6. Goodness
7. Faithfulness
8. Gentleness
9. Self-Control
10. Mercy
11. Forgiveness
12. Humility
13. Contentment
14. Hope
15. Generosity
16. Hospitality
17. Encouragement
18. Purity
19. Sincerity
20. Abiding in the Vine

### Season 3 — Walking with God
Episodes 1–20:
1. Faith & Trust
2. Prayer
3. Reverence
4. Worship & Praise
5. Wisdom
6. Loving God's Word
7. Obeying God
8. Holiness
9. Righteousness
10. Repentance
11. Rest & the Sabbath
12. Stewardship
13. Servanthood
14. Bearing Witness
15. Discernment
16. The Fear of the Lord
17. Steadfastness
18. Surrender
19. Godliness
20. Loving God with All Your Heart

### Season 4 — Love One Another
Episodes 1–20:
1. Peacemaking
2. Bearing One Another's Burdens
3. True Friendship
4. Welcoming the Stranger
5. Good Sportsmanship
6. Honoring Others Above Yourself
7. Justice for the Weak
8. Neighborliness
9. Comforting the Sad
10. Listening Ears
11. Making Amends
12. Kind Words
13. Graciousness
14. Unity
15. Forbearance
16. Respect for Everyone
17. Protecting Little Ones
18. Truth Spoken in Love
19. Laying Down Your Life
20. Loving Your Enemies

### Season 5 — Strong & Steadfast
Episodes 1–20:
1. Diligence
2. Self-Discipline
3. Moderation
4. Prudence
5. Resilience
6. Moral Courage
7. Servant Leadership
8. Faithful in Little Things
9. Humble in Winning
10. Gracious in Losing
11. Honor
12. Trustworthiness
13. Initiative
14. Thrift & Saving
15. Cleanliness & Care of the Body
16. Accountability
17. Gentle Strength
18. Using Time Wisely
19. Using Your Gifts
20. Godly Character (finale)

Each season gets its own bible (`docs/season1/SEASON_1_BIBLE.md`, …) with outlines before it is written.

---

## 6. Production pipeline per episode

1. **Outline:** fill in the bible template (virtue, Bible story, verse, mission, the Big Question).
2. **Script** (`scripts/s01/eNN_*.vvs`, header `SEASON: 1`, `ENGINE: 4`).
   - Validate with `python3 tools/validate.py`: 2,000–2,300 spoken words, estimate 19:00–21:30.
3. **Review pass:**
   - story logic and continuity;
   - theology against the faith guardrails;
   - verse checked against the WEB (`tools/bible.py`);
   - a word-by-word proofread;
   - ASR on every line.
4. **Previews:** contact sheets at every scene change.
5. **Render**, then QA:
   - frames;
   - loudness;
   - speech-to-background clarity;
   - subtitles;
   - reminder badges.
6. **Thumbnails** (5 options) and the **YouTube kit**.
