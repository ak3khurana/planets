# Little Oak: series production standards

Every episode meets these before it ships. Each rule has a reason (mostly research on how children watch and
learn) and, where possible, a measurement in `tools/` that checks it.


## Cast rule (the creator's, non-negotiable)
The characters are only animals, birds, fruits and vegetables, as in Episode 1, and every story plot belongs to them. Biblical people may appear briefly in the Ring Window to make a point (as Adam does in Episode 1), never as the focus of the plot and never as speaking characters; most of the Ring Window is told through places, objects, animals and light, with Scripture on screen and Grandpa Moss telling it. Historical thinkers appear only as books, quills, dates and quotations. See `little-oak/bible/00_SERIES_BIBLE.md`, the Reverence Rule.

## 0. Fun and story: the Little Oak Fun Formula (the creator's, January 2027)
The creator's note after Episode 1: "the fun part is very low... joyful laughter... a surprise, shocking thing in the
first second, then a twist, then a great ending... twists, irony, paradox, excitement, longing for what comes next."
Fun is the reason a child presses play again; the lesson rides on it. Every episode's script is written to this
formula before any voice or shot is made.

1. **Shock open (0:00–0:05).** Frame one is already in the middle of something big, surprising and funny: a crash, a
   fall, an impossible sight, a thing where it should never be. No sunrise, no establishing pan. A character's
   gasp, yell or line lands inside the first two seconds, and the shock poses the episode's question.
2. **A laugh at least every 30 seconds** of story (Cold Open, Acts One and Two, the ending), and a chuckle inside
   every teaching segment (Seed Lab, Deep Dive, Challenge, Recap). The Ring Window stays reverent: wonder, not gags.
3. **One comic set-piece per act**: a chase, a chain reaction, a disguise, a contraption, a slapstick escalation of
   three. Staged in held, readable shots (see §1): the comedy comes from timing, reactions and anticipation, never
   from fast cutting.
4. **Rule of three and running gags.** Each episode has one gag told three times, the third time flipped; series
   gags return with a new punch each episode (Grandpa's "I know a shortcut", Hazel's "Not that I'm counting... I'm
   counting", Benny's BEAN-iant ideas, Felix's cart turning into a new getaway vehicle, Glitz and Glam's "Like it!
   Want it! Got it!", Professor Hoot's books).
5. **Joyful laughter on screen**: at least two moments where the friends laugh together, big, warm belly-laughs
   that invite the child to laugh along. We laugh with each other, never at anyone's pain or shame.
6. **Irony and paradox.** The lesson has a kid-sized paradox ("open wings hold more", "the slow one gets there
   first", "the more you give, the richer you are"), and the story proves it with an ironic turn: the trickster is
   caught by his own rule, the one who grabs loses, the one who lets go gains.
7. **A real twist at about two-thirds**, set up with clues a sharp child can spot on a second watch, that changes
   what the story was about. It must feel surprising and, in hindsight, inevitable.
8. **A great ending**: the emotional payoff, then a laugh, then a final button gag (often an after-the-credits tag
   with the trickster or a running gag paid off). The NEXT TIME teaser ends on a cliffhanger question so the child
   longs for the next episode.
9. **Clean fun.** No meanness, no potty humour, no put-downs, no scary peril; slapstick never hurts (soft landings,
   instant bounce-backs, stars and feathers, not pain). Elders are gently teased and always wise. The trickster is
   foiled by consequences and shown grace, not humiliated.
10. **Kid comedy toolbox**: double takes, squash-and-stretch takes, spit takes with hay or juice, literal-minded
    Benny, confidently wrong answers, a dramatic pause then an anticlimax, fourth-wall asides, tiny characters doing
    enormous things, size surprises, animal jokes (tortoise slow, squirrel nuts, bean puns, owl "whooo"), comic
    sound effects (boing, slide whistle, bonk, kazoo, squeak) on the exact frame.
- Episodes may run longer (up to about 17 minutes) to make room for the fun; the teaching segments keep their length.
- *Check:* the script's header lists its Shock Open, Twist, Great Ending, rule-of-three gag, the two laughter
  moments and its paradox; a read-through marks every laugh beat, and no stretch of story runs 30 s without one.

## 1. Pacing: calm and followable
- **Average shot length at least 4 s** over the episode (Episode 1: 6.9 s). No shot under 1.0 s except a deliberate
  gag; montages may cut every 1.5–2 s. No whip pans or snap zooms; cameras drift and ease.
- Hold the frame on key lines, reactions, and every lesson graphic until it has been read aloud.
- *Why:* nine minutes of a fast-paced cartoon measurably lowered four-year-olds' executive function right afterwards,
  compared with a slow-paced show or drawing (Lillard & Peterson, 2011, *Pediatrics* 128(4)). Formal features such as
  pace, cuts and sound effects steer children's attention (Wright & Huston, 1983, *American Psychologist* 38(7)), so
  they are used to point at what matters, not to keep the screen busy.
- *Check:* `node tools/pacing.cjs epNNN` (ASL, short shots, ASL per segment).

## 2. Colour: warm and calm, never neon
- Warm, medium-saturation palette on light, warm grounds. Saturated reds and magentas are small accents only.
- Every frame gets the series grade (`WARM_GRADE` in `engine/stage.js`). Style 2, the default since Season 1's
  restyle, uses saturation +5 %, contrast +6 % and a touch of warmth, which lifts the misty gouache plates while
  staying inside the colour limits below; style 1 (`?style=1`) keeps saturation trimmed 5 % and a touch of warmth.
- Limits per content frame: Hasler–Süsstrunk colourfulness M ≤ 70 (target 35–60), mean saturation ≤ .55, "neon"
  pixels (S > .85 and V > .75) under 1 %; the episode is warm on average (R − B > 0). Episode 1 measures M ≈ 51,
  saturation .41, neon .03 %.
- *Why:* in adults' ratings, saturation drives arousal and brightness drives pleasantness (Valdez & Mehrabian, 1994,
  *J. Exp. Psychol.: General* 123(4)), so light, warm, moderately saturated colour gives warmth without
  over-stimulation. Busy, highly decorated surroundings pull young children's attention away from learning (Fisher,
  Godwin & Seltman, 2014, *Psychological Science* 25(7)), so lesson graphics sit on calm grounds.
- *Check:* `python3 tools/visualqa.py out/epNNN.mp4 --report build/epNNN/visualqa.txt`.

## 3. Light safety
- No more than three flashes in any one-second period; no saturated-red flashes; no full-screen bright flashes
  (bursts are puffs, shakes and confetti instead). Follows WCAG 2.x SC 2.3.1 and the broadcast flash guidance
  (ITU-R BT.1702).
- *Check:* `python3 lib/flashcheck.py epNNN`.

## 4. Text on screen
- Big and few: body text ≥ 34 px, labels ≥ 28 px at 1080p; it fits its box (`fitSize`), with contrast ≥ 4.5:1
  (WCAG 1.4.3) on cream or deep-brown backing.
- Kept clear of the burned-in Virtue Valley watermark (bottom-right, x 1584–1884, y 982–1050).
- Words appear in sync with the voice that names them (Mayer's signalling and temporal-contiguity principles).

## 5. Voices
- **Human, not synthetic (January 2027, the owner: "robotic voice don't engage anybody").** Every character speaks
  through a local Qwen3-TTS voice-cloning engine from ONE designed reference take (`voices/<WHO>.wav`, described in
  `voices/cast.json`), so each voice is the same person in every episode while every line gets its own natural,
  acted reading. The old neural edge voices are only a fallback (`LO_TTS=edge`), never for a series character.
- **Accents:** everyone speaks General American, matching each other. The one exception is Professor Hoot, a British
  professor. Grandpa Moss is a warm, slow, deep-voiced American grandfather (no British accent).
- **Cast (reference voices, designed from text descriptions):** Sammy, a bright ten-year-old boy (the lead; about
  280 Hz); Benny, a deeper, jokey twelve-year-old (about 230 Hz); Hazel, a quick, crisp eleven-year-old girl (about
  400 Hz); Grandpa Moss, about 100 Hz and the slowest speaker; Felix, a fast, smooth showman; Professor Hoot (she), a
  warm British professor; Mrs. Turnip, a gentle, sing-song American shopkeeper. Guests get their own designed takes.
  The three kids must stay clearly apart in pitch and manner.
- **Writing for the voices:** one utterance per stretch of speech; a `{beat}` of 0.3 s or more is a real pause (the line
  splits there); shorter beats and `{r}`/`{p}` tweaks are ignored, because the voice phrases from punctuation far more
  naturally than a cut-in silence. Pace with commas, ellipses, question and exclamation marks. `{v:..}` still sets a
  piece's level.
- **Takes:** each utterance gets up to three takes; Whisper must hear the script (word match ≥ .85) or the best of the
  three is kept and listed as "check" in the tts output. Fix a listed line by rewording it, not by forcing it.
- **New character:** design candidates with the VoiceDesign model (see `tools/setup_voices.sh`), score them
  (Whisper match, UTMOS, pitch apart from the rest of the cast), add the chosen take to `voices/`.
- *Check:* `python3 tools/voicemos.py epNNN` (UTMOS) for outliers. UTMOS under-scores children's and very lively
  voices, so compare within a speaker, not against the adults.
- Leave room to think: viewer-response pauses (`P(...)`, 2 s) after direct questions, Blue's Clues style
  (Anderson et al., 2000, *Media Psychology* 2(2)).
- *Check:* `python3 lib/asr_check.py epNNN` (mean similarity ≥ .90; every line under .85 is listened to and either
  fixed with a `say=` spelling or confirmed as a transcription quirk).

## 6. Learning design (every episode)
- One big idea, at most three new words, a memory verse (KJV) sung as a song.
- Retrieval practice (the Seed Recap questions with pauses; Roediger & Karpicke, 2006, *Psychological Science*
  17(3)) and spaced review (a Seed from the Past from an earlier episode; Cepeda et al., 2006, *Psychological
  Bulletin* 132(3)).
- Dual coding: each key idea gets a consistent icon or diagram that returns whenever the idea does (Paivio's dual
  coding; Mayer, *Multimedia Learning*).
- Concreteness fading: a real object first, then a diagram, then the word.
- **Memory-verse songs must be intelligible**: the sung words are checked by speech recognition
  (`tools/songcheck.py`, aim ≥ 70 % of words recognised on the voices-only track, with every line readable on screen
  as karaoke lyrics) and pitch (mean error ≤ 20 cents).

## 7. Audience and calls to action
- **Grown-ups' reminder**: once per episode, at a calm scene change between 3:00 and 4:00 (the opening of the Seed
  Lab), a cream pill at the top of the frame for 7 s: "Grown-ups: if Little Oak is blessing your family, please…
  LIKE · SUBSCRIBE · SHARE". It is addressed to parents, never to children, as fits made-for-kids content
  (`EPISODE.style.cta` in the episode's shots_a.js; drawn by `FX.cta`). Shorts never show it.
- **NEXT TIME teaser**: every episode ends its story with a narrated teaser of about 10–14 s for the next episode:
  a banner, three or four glimpses of the next story, a line from one of its characters, and the next title.
- The Grown-Ups' Moment closes each episode with one sincere sentence for parents.

## 8. Sound
- Master at −16 LUFS integrated, true peak ≤ −1.5 dBTP (`lib/mix.py` report); speech sits 14–20 dB above the bed
  in every segment; Shorts at −14 LUFS.

## 9. Picture style
- **Sammy's silhouette (January 2027, the owner found the round sparrow too fat):** a big round head with a springy
  chestnut crown tuft, the red zigzag scarf, a small upright teardrop body with a cream bib, thin legs and a perky
  cocked tail. That shape must read at thumbnail size. Costumes and wraps drawn round him follow the teardrop
  (body about x −31..32, y −86..−27 in rig units), never the old 100 × 92 ball.
- Style 1 (Episodes 1–2 as first made): storybook, rounded, outlined. Style 2 (from the owner's art direction,
  December 2026): folk-modern, with flat geometric planes, planar shading, pattern as texture and a gouache surface.
  See `little-oak/bible/ART_STYLE_V2.md`. Switch with `?style=2` (or `STYLE_DEFAULT` in `engine/core.js`).
