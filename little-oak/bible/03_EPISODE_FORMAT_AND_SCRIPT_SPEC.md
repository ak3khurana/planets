# EPISODE FORMAT & SCRIPT SPECIFICATION
### The exact structure every script follows (checked by `tools/validate.py`)

---

## 1. File naming & location
```
little-oak/episodes/sNN-<season-slug>/epNNN-<short-slug>.md
e.g. little-oak/episodes/s01-whose-money-is-it/ep001-who-owns-the-garden.md
```
Season folder slugs:
```
s01-whose-money-is-it      s02-work-is-worship       s03-count-the-cost
s04-store-up-for-winter    s05-the-foxs-trap         s06-plant-a-forest
s07-build-something-good   s08-protect-the-harvest   s09-how-nations-flourish
s10-faithful-stewards      s11-called-to-serve-1     s12-called-to-serve-2
```

## 2. Length requirements
- **Runtime:** 10:30–12:00 (never under 10:00).
- **Spoken words in the SCRIPT section: minimum 1,400; target 1,500–1,800.** Lively animated dialogue runs about 150–165 words per minute; with music, songs, visual-only beats, and pauses, 1,500–1,800 words lands at about 10:30–12:00. (Ep 001 = 1,714 words.)
- **Whole file:** typically 2,800–4,000 words, including the card, thumbnail pack, production notes, family guide, and sources.

## 3. Line formatting inside the SCRIPT (strict, because the validator counts spoken words)
- **Dialogue:** `**CHARACTER NAME:** spoken words`
  - Parenthetical delivery notes go in italics in parentheses and are **not** counted: `**SAMMY:** *(gasping)* Wait... WHAT?!`
  - Names in ALL CAPS: `**SAMMY:**`, `**HAZEL:**`, `**BENNY:**`, `**GRANDPA MOSS:**`, `**PROFESSOR HOOT:**`, `**FELIX:**`, `**BEA:**`, `**ADA:**`, `**BARNABY:**`, `**MRS. TURNIP:**`, `**MAYOR RUTABAGA:**`, `**GLITZ:**`, `**GLAM:**`, `**DR. HARE:**`, `**SHERIFF GOOSE:**`, `**PASTOR HERON:**`, `**WEXLEY:**`, `**NARRATOR:**` (rarely), `**ALL:**`. Bible and history figures never speak as characters: in the Ring Window, Grandpa Moss tells the story and Scripture is read; a Biblical person may appear briefly to make a point, never as the focus of the plot (the cast is only animals, birds, fruits and vegetables).
  - Sung lines use the same format with *(singing)*: `**ALL:** *(singing)* Small seeds! Faithful hands!`
- **Directions** (not counted), each on its own line in square brackets:
  - `[VISUAL: ...]` describes the shot and action
  - `[SFX: ...]` sound effects
  - `[MUSIC: ...]` music cues
  - `[ON-SCREEN TEXT: ...]` text graphics (kept short)
  - `[SOURCE CARD: Author, *Title*, Year]` in the Owl's Deep Dive
  - `[PAUSE: 3 sec. Viewer response beat]` participation pauses
- **Inline review markers** may sit at the end of a dialogue line and are **never read aloud**. They are stripped from the recording script:
  - `[LOCALIZE]` (or `[LOCALIZE: note]`) marks a line to adapt for each country or language.
  - `[VERIFY AT PRODUCTION]` marks a time-sensitive fact (a rate, limit, law, or current statistic) to recheck in the week of recording.
- Segment headers inside the script are level-3 headings with timecodes, **exactly** in this form:
  `### [0:00] COLD OPEN`

## 4. The template (copy this structure exactly; all `##` headings are required)

```markdown
# EP 001 — Who Owns the Garden?
**Season 1: Whose Money Is It?** · Episode 1 of 120 · Target runtime 10:45

## EPISODE CARD
- **Big Idea (one sentence):** ...
- **Memory Verse (KJV):** "..." — Book C:V
- **Kid-Words Version:** ...
- **Virtue Spotlight:** ... (and the biblical hero who models it)
- **Learning Objectives:**
  - 🌱 **Sprouts (4–7):** ...
  - 🌿 **Saplings (8–12):** ...
  - 🌳 **Oaks (13+ & adults):** ...
- **New Vocabulary (max 3):** word: kid-friendly definition; ...
- **Wonder Fact (God's creation):** ...
- **Scholarly Anchors:** thinkers, books, studies referenced
- **Learning-Science Techniques Used (≥6, from Playbook Part A/B):** A1 Retrieval practice (Seed Recap), A13 Prediction (Pause & Predict: ...), ...
- **Craft Principles Used (≥3, from Playbook Part C):** ...
- **Spiral Callbacks:** Ep ___ (what), Ep ___ (what)
- **Season Arc Beat:** what moves forward in the season's story

## THUMBNAIL & TITLE PACK
- **Title A (primary):** ... (≤ 60 characters, curiosity + keyword "for Kids" where natural)
- **Title B (A/B test):** ...
- **Title C (A/B test):** ...
- **Thumbnail Concept 1:** character, expression, object, background color, text (≤ 3 words)
- **Thumbnail Concept 2:** ...
- **Thumbnail Promise → Payoff:** what the thumbnail promises, and the exact timecode where the episode delivers it (must be in the first 60 seconds)
- **Hook Line (first 5 seconds):** "..."

## SCRIPT

### [0:00] COLD OPEN
### [0:45] TITLE STING
### [0:55] ACT ONE: <subtitle>
### [3:15] THE SEED LAB: <subtitle>
### [4:45] THE RING WINDOW: <subtitle>
### [6:15] ACT TWO: <subtitle>
### [8:00] THE OWL'S DEEP DIVE: <subtitle>
### [9:00] STEWARD CHALLENGE
### [9:30] SEED RECAP
### [10:00] MEMORY VERSE SONG
### [10:20] OPEN LOOP & GROWN-UPS' MOMENT
### [10:45] END

## PRODUCTION NOTES
- **Animation & Art:** key setpieces, Ring Window art style, Seed Lab visuals
- **Music & Sound:** cues, leitmotifs, song melody notes
- **Pacing & Accessibility:** ...
- **Accuracy & Sensitivity Notes:** facts to double-check, sensitive topics, [VERIFY AT PRODUCTION] items
- **Localization Notes:** currency, regional product names, idioms that need adapting
- **Description-Box Disclaimer:** standard educational disclaimer

## FAMILY DISCUSSION GUIDE (Steward's Seed Journal page)
- **🌱 Sprouts ask:** 2 questions
- **🌿 Saplings ask:** 2 questions
- **🌳 Oaks ask:** 2 questions
- **Family Activity:** a 10–20 minute hands-on activity
- **Family Prayer:** a short prayer (2–4 sentences)

## SOURCES & FURTHER READING
- Scripture references used
- Books, studies, and historical sources (only real, verifiable ones)
```

Timecodes may shift by ±30 seconds to serve the story, but all segments must appear in this order. **Career episodes (101–120)** use the same headings, with the content variations in Section 6.

## 5. Segment-by-segment rules

### COLD OPEN (0:00–0:45)
- The first line (within 5 seconds) is a hook: a surprising action, a question, or a high-stakes moment.
- It must deliver the **thumbnail's promise** within the first 60 seconds.
- It ends on a question or a cliffhanger that the episode answers.
- Often it is a moment *from later in the episode* ("flash-forward"), or a mystery.

### TITLE STING (10 sec)
- Always the same sting lyric (see Series Bible). Can include one visual gag that varies by episode.

### ACT ONE: THE PROBLEM (~2:20)
- Use the Pixar story spine. A character **wants** something, and a money dilemma stands in the way.
- Include the **spiral callback** naturally (a reference to an earlier lesson).
- Include humor: at least one kid-level gag and one adult-level line.
- End by raising the question the Seed Lab will explore.

### THE SEED LAB (~1:30)
- Concrete objects first (acorns, jars, seeds, blocks), then an animated diagram, then numbers.
- **PAUSE & PREDICT:** a character asks viewers to predict, followed by `[PAUSE: 3 sec]`. Name the common misconception, then reveal the truth.
- Introduce the vocabulary word(s) with a visual definition.

### THE RING WINDOW (~1:30)
- Grandpa Moss: "Mm-hmm. Let's count the rings..." The knothole glows.
- A Bible event (or real history) told vividly and accurately, in a reverent tone.
- Connect it explicitly to the kids' dilemma. The Bible story should *illuminate the answer*.
- Display the memory verse (KJV) plus Grandpa's kid-words restatement.
- **Virtue spotlight:** name the virtue (faithfulness, diligence, honesty, patience, generosity, contentment, courage, prudence, humility, gratitude, self-control, justice...).

### ACT TWO: THE CHOICE (~1:45)
- The character makes a choice using the lesson, and the consequence plays out.
- Stakes escalate, then resolve. Show emotion and growth.
- Felix (or the season's tempter) often makes a final temptation here, which visibly fails or is resisted.
- Resolution includes a moment of gratitude, prayer, or generosity where natural.

### THE OWL'S DEEP DIVE 🌳 (~1:00)
- Opening line, varied each time: "Whooo's ready to go deeper?" Signal: "Sprouts, this part's for the big kids and grown-ups, but stay for a surprise!"
- Deliver **one rich scholarly layer**: an economic thinker or idea, a research study, real-world data, a historical episode, or a **"Myth or Fact?"** segment.
- **At least one `[SOURCE CARD: ...]`.**
- Include one real-world application for teens and adults (with `[LOCALIZE]` where needed).
- End with a one-line "surprise" for Sprouts (a fun fact, a joke, or a silly owl moment).

### STEWARD CHALLENGE (~0:30)
- One concrete action this week, in "**When** ___, **I will** ___" form.
- Family-friendly, free or nearly free, safe, and done *with a grown-up*.
- Mention the Steward's Seed Journal page.

### SEED RECAP (~0:30)
- Three quick retrieval questions about *this* episode, each followed by `[PAUSE: 2 sec]` and then the answer.
- One **"Seed from the Past"** question from an earlier episode (spaced retrieval). For Ep 1, use a "Seed for the Future" teaser question instead.

### MEMORY VERSE SONG (~0:20)
- The memory verse (or a faithful portion) set to a simple, repeatable melody. Write the lyrics as sung dialogue. Describe the melody feel in Production Notes.

### OPEN LOOP & GROWN-UPS' MOMENT (~0:25)
- A teaser of the *next* episode's problem (an honest preview; the next episode must pay it off).
- Grown-ups' Moment, said by Grandpa Moss or Professor Hoot **to parents**: "Grown-ups, if Little Oak is helping your family, subscribing and sharing it with another family is a wonderful way to plant a seed." Vary the wording each episode. Never ask children to like, comment, or subscribe.
- A closing catchphrase: "Little by little, faithful and true!"

## 6. Career episodes (101–120): content variations
Same headings, with this content inside them:
- **COLD OPEN:** "Mystery Job!" Clues about the profession; viewers guess.
- **ACT ONE:** The kids arrive at Little Oak College's Career Day to shadow the guest professional; a real problem arises.
- **SEED LAB:** "Tools of the Trade": a hands-on demo of a core skill (e.g., a balance sheet with blocks, a risk table with dice).
- **RING WINDOW:** A biblical figure who did similar work or modeled the needed virtue (e.g., Daniel's integrity in government, Ezra's careful accounting of temple silver, Joseph's administration), plus optionally the profession's real history.
- **ACT TWO:** An **ethics test**: the professional (or a kid) faces a temptation to cut corners and chooses integrity.
- **OWL'S DEEP DIVE:** "Path to the Profession": education, certifications (exact names: CPA, CA, ACCA, CFA, CFP, FRM, FSA/FIA, etc.), key skills, a day in the life, how the field serves people, and future trends. Pay: describe *how* pay works and point to official sources (US BLS *Occupational Outlook Handbook*, UK National Careers Service, etc.) instead of quoting salary numbers that change. Mark any figures `[VERIFY AT PRODUCTION]`.
- **STEWARD CHALLENGE:** Try a mini version of the job (e.g., audit the family grocery receipt).
- Each career episode also includes a **"Calling Check"** inside Act Two or the Deep Dive: questions to discern whether this calling might fit you (gifts, interests, values).
