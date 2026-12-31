# Virtue Valley — Season 1: *Good Roots*

> "Blessed is the man who doesn't walk in the counsel of the wicked... He will be like a tree planted by the streams of water, that produces its fruit in its season, whose leaf also does not wither." — Psalm 1:1, 3 (WEB)

**Twenty episodes, about 20 minutes each**, for children aged 4–10 and the grown-ups watching with them.

- Read first:
  - `docs/SEASONS_PLAN.md` (the "why" and the healthy-engagement rules);
  - `docs/series2/SERIES_2_BIBLE.md` §2 (the faith guardrails, which apply in full here).
- Script syntax: `docs/SCRIPT_FORMAT.md`, including §10 for VERSE, PARABLE, DIAGRAM and PRAYER.
- Header of every Season 1 script:
  ```
  SEASON: 1
  ENGINE: 4
  ```
  `SEASON: 1` makes the validator expect the faith segments and a ~20-minute length. Do **not** add a `SERIES:` line.

---

## 1. Premise & season loop

- **The Great Virtue Tree** stands at the heart of Virtue Valley. Once it bloomed with a **Golden Blossom**; over the years the blossom faded.
- Grandpa Barnaby keeps the tree and reads from his well-worn Bible ("the Good Book", "God's Word"). He explains:

> **Barnaby:** "A tree is only as strong as its roots. God grows good roots in us — honesty, kindness, courage — when we listen to Him and live what we learn. When twenty good roots are truly *lived* in this valley, twenty Virtue Fruits will glow... and on Harvest Night the Golden Blossom will bloom again."

- **Each episode:**
  - One friend meets a real, relatable test, usually makes a wrong turn, feels it, and is met by grace.
  - Barnaby tells a Bible story in his shadow-puppet theatre.
  - The friend makes a brave repair, and a new **Virtue Fruit** glows in the virtue's colour. The counter reads **"Virtue Fruits: N / 20."**
- **The glow is a picture, not magic** (never say magic, luck, wish, spell or fairy). God grows the root; the fruit is what everyone can see.
- **Barnaby's line**, used sparingly: *"Roots first, then fruits."*

---

## 2. The cast (new names for the five-season plan)

The names were chosen to be warm, easy for a 4-year-old to say and remember, distinct in their first letter and sound, and meaningful:
- **Gracie** = grace;
- **Lily** = "consider the lilies";
- **Ruby** = "far above rubies";
- **Barnaby** = "son of encouragement" (Acts 4:36);
- **Ezra** = the careful scribe;
- **Olive** = the olive branch of peace and the wise owl.

**Script speaker tags** (use these; the engine maps them onto the existing drawings):
`BARNABY  MAPLE  GRACIE  LILY  RUBY  SUNNY  DASH  EZRA  PIP  OLIVE  APPLEWOOD  NARRATOR  ALL  HOST`.

Directive ids are the same names in lower case: `@cast gracie 0.4 happy`, `@move barnaby 0.6`, `look=lily`.

| Name (tag) | Who | Age feel | Personality | Says |
|---|---|---|---|---|
| **Grandpa Barnaby** (`BARNABY`) | Water buffalo, keeper of the Virtue Tree, storyteller | 80 | Slow, warm, plain-spoken, gently funny; spectacles always end up on his head; carries the smooth **Story Stone**. **Never hums, never says "Hmm-hmm".** | "Roots first, then fruits." |
| **Mama Maple** (`MAPLE`) | Cow; runs the Milk & Honey Bakery; everyone's second mother | 40s | Nurturing and firm. She shows how a loving adult meets a mistake: **calm → curious → connected → repair**. | "Oh, my stars and butter!" |
| **Gracie** (`GRACIE`) | Goat kid | 7 | Bouncy, brave, climbs everything, big heart, feet faster than her thinking | "Leaping lettuce!" |
| **Lily** (`LILY`) | Lamb | 6 | Shy, gentle and observant; notices what others miss; quiet strength | "I noticed something..." |
| **Ruby** (`RUBY`) | Apple | 8 | Clever, confident, a natural leader who loves winning and being right | "Core-rect!" |
| **Sunny** (`SUNNY`) | Banana | 7 | Funny, laid-back and snack-loving; sleepy in the mornings; a soft centre | "That's bananas!" |
| **Dash** (`DASH`) | Carrot | 8 | The fastest runner; energetic, competitive and impatient; a good heart under the show-off | "Root-tastic!" |
| **Ezra** (`EZRA`) | Eggplant | 9 | A careful inventor with a notebook and round glasses; measures everything twice; calm and kind | "Measure twice, cut once!" |
| **Pip** (`PIP`) — **new** | A tiny yellow chick, the littlest friend | 4 | Copies the big kids, asks "Why?", takes everything literally, says the truest thing in the room without knowing it. He stands for the youngest viewer. | "Peep!" and "Me too! Me too!" |
| **Miss Olive** (`OLIVE`) — **new** | A tawny owl, teacher of the Little Acorn School in the Old Oak | 50s | Wise, warm, unhurried and a bit playful; asks rather than tells; owl puns used sparingly ("Who-who can tell me...?"). She hosts **Miss Olive's Chalkboard** (the DIAGRAM) and helps lead the quiz and the movement break. | "Let's think it through together." |
| **Mother Applewood** (`APPLEWOOD`) | The ancient apple tree, Ruby's mother | very old | Soft-spoken, deeply loving | "Every apple remembers its tree." |
| **Narrator** (`NARRATOR`) | A warm storyteller's voice | — | Speaks rarely: scene bridges and the wiggle-break invitation | — |
| **Host** (`HOST`) | The calm adult voice of the Grown-Ups' Corner | — | Speaks only in GROWNUPS | — |

### Roles in every episode
- **Each kid** gets at least a few lines in every episode. The focus friend gets the arc.
- **Pip:**
  - appears in every episode;
  - his innocent questions do real story work: he says the true thing, repeats a hurtful word so a big kid hears how it sounds, or copies what the big kids do, good or bad;
  - give him **short lines** (2–10 words);
  - he is never mocked.
- **Miss Olive:**
  - hosts the DIAGRAM;
  - appears in at least one story scene, where she asks a question that helps a friend think and does not lecture;
  - leads the movement break.
- **Barnaby:**
  - tells the PARABLE;
  - is the mentor in the story, but the **kids solve their own problem**.
- **Mama Maple:** the warm parent figure, the one a friend confesses to or comes home to.

### Speech rules (these make the voices sound natural)
- **Short, speakable sentences.**
  - Most lines 4–18 words; hard maximum 30.
  - Split a long thought across two lines with a beat between them.
- **Punctuation shapes the melody:**
  - commas for breath;
  - "..." for a real hesitation (no more than one per line);
  - "!" for joy, used sparingly;
  - "?" for real questions.
- **Spelling and wording for the voice engine:**
  - No ALL-CAPS words (use emotion tags instead).
  - No stretched spellings ("sooo", "b-a-a-ah", "nooo").
  - No sound effects written as words, except "Peep!" and simple ones like "Oh!" or "Whoa!".
- **Avoid homographs** that a speech engine can misread: read/lead/live/tear/wind/bow/close/content/present.
  - Rephrase instead (e.g. "she has read" → "she finished reading").
- **Numbers as words** ("twenty", not "20").
- **American spelling**, simple vocabulary. A new word is explained in the same breath.
- **Never mention liking, subscribing, sharing, the channel, screens or buttons.** The engine shows silent badges.

---

## 3. Settings available
- Settings: `meadow virtue_tree bakery garden river fair forest orchard cottage pond hilltop vine_arbor`.
  - Times: `dawn day sunset night`.
  - Weather: `clear cloudy rain storm`.
- Miss Olive's Little Acorn School meets under the Old Oak at the **forest** edge or in the **meadow**. There is no schoolhouse set.
- Use **4–6 different settings** per episode, and give each scene room to breathe. A good scene is 60–150 seconds long; don't hop.

---

## 4. The 20-minute anatomy (Season 1)

Each segment is listed with its length and spoken words.

1. **`COLD_OPEN`** (0:45–1:00, ~90–120 words): drop into the most dramatic moment of the episode (an open loop). No "hello"; it ends on an unanswered question.
2. *(auto: intro jingle and title)*
3. **`STORY` recap at `virtue_tree`** (0:50, ~90–110 words):
   - Barnaby and Pip at the tree. Pip counts the fruits ("N minus 1 of twenty!").
   - Today's root is named.
   - The **Big Question** is given: "Keep this question in your pocket..."
4. **Part 1: `STORY` chapters ×2–3** plus **`QUESTION` #1 (a choice)** (4:30, ~520–600 words):
   - the friends' world and the want;
   - the test;
   - the wrong turn and its first consequence.
5. **`STORY` "wiggle break"** (0:40–0:50, ~60–80 words):
   - **Inside the story world**: Miss Olive (or Barnaby) invites everyone, on screen and at home, to stand, stretch tall like a tree, wiggle, take one slow breath, and sit.
   - Use `@action` (stretch = `reach`, `wiggle`, `breathe`), `music=playful`, then calm.
   - It must connect to the plot; e.g. the friends need to "shake out the wiggles" before the big job.
6. **Part 2: `STORY` chapters ×2** plus **`QUESTION` #2 (think or predict)** (4:00, ~480–540 words):
   - the consequence grows;
   - the heavy feeling (shown, not told);
   - the mentor moment leads into the parable.
7. **`PARABLE`** (1:30–2:00, ~180–220 words):
   - Barnaby's shadow-puppet Bible story, told faithfully.
   - Afterwards a friend names the link in a STORY line: "I'm like Zacchaeus up in that tree!"
8. **`STORY` resolution** (2:00–2:30, ~250–300 words):
   - the brave choice and the repair;
   - grace from the one who was wronged;
   - joy, a laugh and a hug.
9. **`MANTRA`** (0:20): the episode's 6–10-word mantra, said together.
10. **`VERSE`** (1:10–1:25, auto): the memory-verse game. `TEXT:` must match the WEB exactly.
11. **`DIAGRAM`** (0:45–0:60, ~70–100 words): **Miss Olive's Chalkboard**, one diagram (path, seeds or chart). Miss Olive speaks most of the lines.
12. **`SEED`** at `virtue_tree` (0:35): `@fx seed_glow`; the new fruit glows; Pip counts "N of twenty!"
13. **`QUIZ`** (1:15): 3 questions (one about the Bible story).
14. **`PRAYER`** (0:25–0:35): a child's prayer in the focus friend's own words; everyone says "Amen."
15. **`MISSION`** (0:25): "When ___ happens, I will ___." One small, concrete action for this week.
16. **`GROWNUPS`** (0:45):
    - 2–3 POINTs grounded in research or Scripture;
    - 1–2 TALK questions;
    - HOST lines only.
17. **`TEASER`** (0:30–0:40):
    - a warm glimpse of next episode, with a gentle open question, not a cliffhanger panic;
    - then a calm goodbye.
18. **`OUTRO`**

**Targets:**
- 2,050–2,250 spoken words.
- The validator estimate should land between 19:30 and 21:00 (`python3 tools/validate.py scripts/s01/eNN_*.vvs`); it must show no errors.
- Exactly **two** `QUESTION` segments, one or two `DIAGRAM`s, and one each of VERSE, PARABLE, PRAYER, SEED, QUIZ, MISSION, GROWNUPS, TEASER, OUTRO and MANTRA.

### Pacing rules (healthy engagement)
- **Pauses:**
  - give a beat (`@pause 0.6–1.2`) after big moments;
  - give 3–4 s of real thinking time in QUESTIONs (the engine handles the countdown).
- **One clear action at a time.** Don't stack three moves, an emote and an effect in one second.
- **Effects:**
  - `@fx screen_shake` at most once per episode (gentle bump);
  - no `flash` or `lightning`, except in a storm scene that needs one;
  - sparkles, glows and hearts are fine.
- **Laughter:** at least one good laugh per chapter, from character comedy (Sunny's snacks, Barnaby's spectacles, Pip's literal mind, Dash running past the place he meant to stop).
- **Emotional arc:** every episode ends warm. No episode ends in fear.

---

## 5. Episode outlines, Episodes 1–5

These are the beats; the writer builds the scenes. Episodes 1–5 grow out of the earlier 10-minute scripts (`scripts/ep01_honesty.vvs` … `ep05_hard_work.vvs`). Keep the best moments from those, then deepen, add the new segments, and bring in Pip and Miss Olive.

### Ep 1 — Honesty — "The Cracked Honey Pot" — `scripts/s01/e01_honesty.vvs`
- **Focus:** Gracie (and Sunny, who is wrongly blamed).
- **Fruit colour:** honey gold.
- **Mantra:** *Tell the truth, set your heart free!*
- **Story:**
  - Gracie wants to prove she is big enough to help Mama Maple get ready for the Honey Cake Fair.
  - She climbs to the high shelf for Maple's treasured blue honey pot, which belonged to Maple's grandmother, and cracks it.
  - She hides it. Sleepy Sunny, honey on his nose from a stolen lick, gets the blame.
  - A heavy grey stone (`@fx stone` / `stone_grow`) follows Gracie everywhere, a picture of the weight of a hidden wrong.
  - Pip, Gracie's shadow, asks, "Gracie, why is your face sad when the cakes are happy?"
  - Miss Olive's class plays "Two Truths and a Tumble", and Gracie can't laugh.
- **Bible story:** **Zacchaeus** (Luke 19:1–10).
  - A man who had cheated people climbed a sycamore tree to see Jesus. Jesus called him by name and came to his house.
  - Zacchaeus told the truth and paid back four times what he took.
  - Gracie, who climbs everything: "I'm like Zacchaeus up in that tree. I have to climb down and make it right."
- **Resolution:**
  - Gracie tells Maple the truth and clears Sunny's name. The stone crumbles (`@fx stone_crumble`).
  - Maple: calm → curious → connected → repair.
  - They mend the pot together with golden honey-wax (`honeypot_golden`). "Mended things can be the most beautiful."
- **Verse:** Ephesians 4:25: "Therefore putting away falsehood, speak truth each one with his neighbor."
- **Chalkboard:** the **path** diagram. Left: hide the truth → heavy heart → trust breaks. Right: tell the truth → free heart → trust grows.
- **Mission:** "When I make a mistake, I will tell a grown-up the truth the very same day."
- **Grown-ups:**
  - Children confess more when the adult's first response is calm.
  - Praise the telling, then repair together.
  - Talk question: "What makes it hard to tell the truth?"
- **Teaser:** Ruby, a Riddle Race, and a rolled-up answer scroll...

### Ep 2 — Integrity — "Shiny on the Outside" — `scripts/s01/e02_integrity.vvs`
- **Focus:** Ruby (and Lily).
- **Fruit colour:** cornflower blue.
- **Mantra:** *Same inside, same outside — true all the way to the core!*
- **Story:**
  - Miss Olive's Riddle Race; the prize is ringing the Big Bell at the Fair.
  - Ruby promises to partner with slow, careful Lily instead of fast Dash.
  - Grandpa Barnaby guards the answer scroll, dozes off ("Oh dear! Did I nod off? Silly old Bo!" becomes "...Silly old Barnaby!"), and the scroll rolls to Ruby's feet.
  - One secret peek; they win. Pip cheers "Ruby is the smartest in the whole world!", and Ruby feels hollow.
  - Lily, who noticed something, does not accuse. She asks a quiet question.
  - (Keep the strongest beats of `scripts/ep02_integrity.vvs`.)
- **Bible story:** **Samuel anoints David** (1 Samuel 16:1–13).
  - Samuel thought tall Eliab must be the one. God said He looks at the heart.
  - The youngest, David, was out with the sheep.
  - Ruby: "Everyone saw my shiny outside. God saw my inside."
- **Resolution:**
  - Ruby owns up, though nobody saw, and gives back the bell-ringing.
  - The race is run again. Ruby and Lily come second, honestly, and it feels better than first.
  - Miss Olive lets Ruby and Lily ring the bell together "for the bravest answer of the day."
- **Verse:** 1 Samuel 16:7 (excerpt): "For man looks at the outward appearance, but the LORD looks at the heart."
- **Chalkboard:** the **is / is-not** chart. Integrity IS: the same when no one watches, keeping promises, owning up. It is NOT: looking good, winning at any cost, "nobody will know".
- **Mission:** "When no one is watching, I will do what I would do if everyone were watching."
- **Teaser:** Sunny wakes up... spotty?

### Ep 3 — Compassion — "Sunny's Brown Spots" — `scripts/s01/e03_compassion.vvs`
- **Focus:** Dash (who learns), Sunny (who is hurting), Lily (who models).
- **Fruit colour:** rose.
- **Mantra:** *I see you, I feel with you, I'm here for you.*
- **Story:**
  - Sunny wakes up covered in brown spots, which happens to every banana as it ripens.
  - Dash makes a joke ("Spotty Sunny!") that makes the others laugh, and Sunny hides in the river reeds.
  - **Pip copies the joke** to Sunny's face, delighted, because the big kids laughed. Dash hears how it sounds coming from the littlest, and his ears burn.
  - Lily sits quietly with Sunny without fixing anything.
  - Miss Olive explains kindly that brown spots mean a banana's starch is turning to sugar: "Your spots mean you're getting sweeter." It is true, and it is a gift.
  - Dash tries to make up for it with speed (bringing ten things at once) and learns that compassion slows down and **feels with**.
- **Bible story:** **The Good Samaritan** (Luke 10:30–37).
  - The priest and the Levite passed by. The Samaritan "had compassion", came near, bandaged his wounds and took care of him.
  - Dash: "I was the one who ran past. I want to be the one who stops."
- **Resolution:**
  - Dash sits down next to Sunny, says sorry with no excuses, and asks "What does it feel like?"
  - He teaches Pip the new words ("Sunny is sweet").
  - The friends make Sunny a "Sweetest in the Valley" ribbon.
- **Verse:** Romans 12:15: "Rejoice with those who rejoice. Weep with those who weep."
- **Chalkboard:** the **seeds** diagram, three seeds of compassion: **See** (notice), **Feel** (imagine), **Help** (come near).
- **Mission:** "When I see someone sad, I will sit next to them and ask, 'Do you want to talk?'"
- **Grown-ups:**
  - Empathy grows when children name feelings.
  - Model it by narrating others' feelings.
  - Talk question: "When did someone feel with you?"
- **Teaser:** secret kindnesses appear all over the valley... who is doing it?

### Ep 4 — Kindness — "The Secret Kindness Keeper" — `scripts/s01/e04_kindness.vvs`
- **Focus:** Gracie (detective), Pip (her "deputy"), Lily (the secret helper), Dash.
- **Fruit colour:** sage green.
- **Mantra:** *One kind deed makes ripples that travel far.*
- **Story:**
  - Small secret kindnesses appear all over the valley: Barnaby's lost spectacles placed on his chair, Maple's wood stacked, a mended kite.
  - Detective Gracie and Deputy Pip follow tiny white clues (`wool_thread`).
  - Meanwhile Dash hears a rumour of a "Kindness Badge" and starts doing loud kindnesses for credit. He narrates every good deed and checks if anyone saw.
  - The clues lead to shy Lily, who begs them not to tell.
- **Bible story:** **Ruth and Boaz** (Ruth 2).
  - Ruth gathers leftover grain to feed Naomi. Boaz quietly tells his workers to leave extra stalks for her to find.
  - Ruth doesn't know who is being kind. Boaz doesn't need her to.
  - Pip: "Boaz was a Secret Kindness Keeper!"
- **Resolution:**
  - There is no badge. Dash is disappointed, then tries one secret kindness and discovers the quiet joy of it.
  - Gracie keeps Lily's secret, and the detectives become secret keepers too.
  - Barnaby gently quotes Jesus: when you give, do it in secret, and your Father who sees in secret will reward you (Matthew 6:3–4, paraphrased).
- **Verse:** Ephesians 4:32: "And be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you."
- **Chalkboard:** the **path** diagram, Ripples. One kind deed → someone smiles → they pass it on → the whole valley glows.
- **Mission:** "This week I will do one secret kindness and tell no one."
- **Teaser:** the Harvest Garden Contest... and Sunny has a plan to grow everything by tomorrow.

### Ep 5 — Hard Work — "Sunny's Shortcut Garden" — `scripts/s01/e05_hard_work.vvs`
- **Focus:** Sunny (and Pip as the quiet contrast; Ezra the patient helper).
- **Fruit colour:** apricot.
- **Mantra:** *Little by little, day by day — hard work grows the sweetest fruit.*
- **Story:**
  - The Harvest Garden Contest is in two weeks. Sunny wants the blue ribbon without the waiting, and tries shortcuts.
    - Planting everything at once, too deep.
    - Flooding the plot so it grows "ten times faster", which turns it into mud soup.
    - Hiring Dash to "run" the watering.
  - Pip plants one seed and gives it a little water each morning, very seriously.
  - At the bakery, Mama Maple has Sunny churn butter. Cream only becomes butter if you keep going, and his arms ache, but it works.
  - Ezra helps Sunny make a chart of ten tiny minutes a day.
- **Bible story:** **The wise and foolish builders** (Matthew 7:24–27).
  - The wise man dug down deep and built on the rock, which was hard, slow work. The foolish man built fast on the sand.
  - The rain and the wind came. The house on the rock stood.
  - Sunny: "My garden was a sand house!"
- **Resolution:**
  - Sunny replants properly and keeps his ten tiny minutes a day.
  - On contest day his garden is small but healthy. He doesn't win the blue ribbon (Ezra's tomatoes do) but wins the "Faithful Gardener" ribbon, and Pip's single sunflower is the tallest thing in the valley.
  - Sunny: "The sweetest thing I grew was... me."
- **Verse:** Colossians 3:23: "And whatever you do, work heartily, as for the Lord, and not for men,"
- **Chalkboard:** the **seeds** diagram, three seeds of hard work: **Start** (begin even when it's small), **Stick** (keep going when it's boring), **Finish** (do it all the way).
- **Mission:** "Every day this week, I will finish one job all the way to the end, the first time I'm asked."
- **Teaser:** a hot-air balloon that leaves at nine o'clock sharp... and Dash, who is always "just one more minute."

---

## 6. Episodes 6–20 (loglines)

6. **Punctuality — "The Balloon Leaves at Nine."** Dash is "just one more minute" late to everything, until the balloon ride he dreamed of lifts off without him. *Bible story:* the ten bridesmaids and their lamps.
7. **Carefulness — "The Wobbly Bridge."** Ezra measures twice; Gracie and Sunny rush the bridge repair and it wobbles. *Bible story:* Nehemiah rebuilds the wall.
8. **Courage — "Lily and the Storm Lantern."** Shy Lily must carry the lantern through the storm to find Pip. *Bible story:* David and Goliath.
9. **Honoring Parents — "The Apple and the Old Tree."** Ruby is embarrassed by Mother Applewood's old ways. *Bible story:* Ruth stays with Naomi.
10. **Respecting Elders — "Grandpa Barnaby's Long Walk."** The friends learn to listen to the slow stories of the old. *Bible story:* young Samuel serves old Eli.
11. **Sharing — "One Basket of Berries."** Gracie finds the best berry bush and wants it all. *Bible story:* the boy's five loaves and two fish.
12. **Responsibility — "Pip's Big Job."** Pip is trusted to water Mama Maple's seedlings every morning, and the big kids learn from the littlest. *Bible story:* Joseph in charge of Pharaoh's grain.
13. **Listening & Obedience — "Stay on the Path."** Sunny and Dash ignore Barnaby's warning about the soft riverbank. *Bible story:* Jonah.
14. **Good Manners — "The Fair Tea Party."** Please, thank you, and the gift of noticing others. *Bible story:* Jesus and the ten lepers (manners of the heart).
15. **Teamwork — "The Great Wagon Race."** Ruby wants to steer, push and decide. *Bible story:* the body has many parts.
16. **Tidiness & Order — "The Lost Story Stone."** Gracie's messy nook swallows Barnaby's Story Stone. *Bible story:* creation, God bringing order out of chaos.
17. **Fairness — "Two Halves of the Last Cookie."** *Bible story:* Solomon's wise judgement.
18. **Perseverance — "The Kite That Wouldn't Fly."** Lily tries twenty-seven times. *Bible story:* Noah builds the ark.
19. **Helpfulness — "Hands for the Harvest."** *Bible story:* Dorcas (Tabitha) and her helping hands.
20. **Gratitude — "Harvest Night" (finale).** The twentieth fruit glows; the Golden Blossom blooms. *Bible story:* the one leper who came back to say thank you.
